/**
 * Compañías de bomberos del CGBVP con coordenadas de OpenStreetMap (ver src/lib/cgbvp.ts).
 *
 * Usa la descarga más reciente de datos-crudos/cgbvp/; si no hay ninguna (por ejemplo, en el build
 * de Vercel), descarga una. Deja en datos-crudos/revision/ las compañías que no se pudieron ubicar.
 *
 * Fuentes:
 * - API del portal del CGBVP. No está documentada: si cambia de forma, el script falla con un
 *   mensaje claro en vez de publicar datos vacíos. Pide Referer y User-Agent de navegador.
 * - Overpass (OpenStreetMap). Licencia ODbL: hay que citar "© colaboradores de OpenStreetMap".
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  convertirCompania,
  estacionesDeOverpass,
  indexarEstaciones,
  numeroCompania,
  type ComandanciaCgbvp,
  type CompaniaCgbvp,
  type ElementoOsm,
  type MotivoFalta
} from '../../src/lib/cgbvp';
import type { Place } from '../../src/lib/types';

const CARPETA_CGBVP = join(process.cwd(), 'datos-crudos', 'cgbvp');
const CARPETA_REVISION = join(process.cwd(), 'datos-crudos', 'revision');

const API = 'https://portal.bomberosperu.gob.pe/api';
const CABECERAS_API = {
  // Sin estas cabeceras la API responde 403.
  Referer: 'https://portal.bomberosperu.gob.pe/comandancias-departamentales/',
  'User-Agent': 'Mozilla/5.0 (compatible; InSafe/0.1; directorio de emergencias)',
  Accept: 'application/json'
};
const OVERPASS = 'https://overpass-api.de/api/interpreter';
// Overpass pide identificarse y rechaza (406) un User-Agent que imita a un navegador.
const USER_AGENT_OVERPASS = 'InSafe/0.1 (directorio de emergencias del Peru)';
const CONSULTA_OVERPASS =
  '[out:json][timeout:120];area["ISO3166-1"="PE"][admin_level=2]->.pe;nwr["amenity"="fire_station"](area.pe);out tags center;';
const TIEMPO_MAXIMO_MS = 3 * 60 * 1000;
const INTENTOS = 4;

/** Lo que se guarda en datos-crudos/cgbvp/bomberos-<fecha>.json. */
interface DescargaBomberos {
  fecha: string;
  comandancias: ComandanciaCgbvp[];
  companias: CompaniaCgbvp[];
  osm: ElementoOsm[];
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Las dos fuentes fallan a ratos (502, cortes de conexión): se reintenta con espera creciente. */
async function pedirJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  let ultimo: unknown;
  for (let i = 1; i <= INTENTOS; i++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as T;
    } catch (e) {
      ultimo = e;
      if (i < INTENTOS) {
        console.log(`  ${url}: falló el intento ${i} (${e instanceof Error ? e.message : e}); reintentando…`);
        await esperar(5000 * i);
      }
    }
  }
  throw new Error(`No se pudo descargar ${url} tras ${INTENTOS} intentos: ${ultimo instanceof Error ? ultimo.message : ultimo}`);
}

function comprobarForma(lista: unknown, campos: string[], que: string): void {
  const primero = Array.isArray(lista) ? (lista[0] as Record<string, unknown> | undefined) : undefined;
  const faltan = primero ? campos.filter((c) => !(c in primero)) : campos;
  if (!Array.isArray(lista) || lista.length === 0 || faltan.length > 0) {
    throw new Error(`La API del CGBVP cambió de forma (${que}). Faltan: ${faltan.join(', ') || 'datos'}. Revisa el portal antes de publicar.`);
  }
}

/** Descarga compañías y estaciones a datos-crudos/cgbvp/. Devuelve la ruta del archivo. */
export async function descargarBomberos(): Promise<string> {
  const comandancias = await pedirJson<ComandanciaCgbvp[]>(`${API}/Comandancia`, { headers: CABECERAS_API });
  comprobarForma(comandancias, ['codidenest', 'nombre'], 'comandancias');

  const companias: CompaniaCgbvp[] = [];
  for (const c of comandancias) {
    const lista = await pedirJson<Omit<CompaniaCgbvp, 'comandancia'>[]>(`${API}/Compania/${c.codidenest}`, { headers: CABECERAS_API });
    // Una comandancia sin compañías es posible; una lista con otra forma, no.
    if (lista.length > 0) comprobarForma(lista, ['codidenest', 'nombre', 'direccion', 'telefonos'], `compañías de ${c.nombre}`);
    for (const x of lista) companias.push({ ...x, comandancia: c.nombre });
  }

  const overpass = await pedirJson<{ elements: ElementoOsm[] }>(OVERPASS, {
    method: 'POST',
    headers: { 'User-Agent': USER_AGENT_OVERPASS, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(CONSULTA_OVERPASS)}`
  });
  if (!Array.isArray(overpass.elements) || overpass.elements.length === 0) throw new Error('Overpass no devolvió estaciones de bomberos.');

  const fecha = new Date().toISOString().slice(0, 10);
  const datos: DescargaBomberos = { fecha, comandancias, companias, osm: overpass.elements };
  mkdirSync(CARPETA_CGBVP, { recursive: true });
  const ruta = join(CARPETA_CGBVP, `bomberos-${fecha}.json`);
  writeFileSync(ruta, JSON.stringify(datos));
  console.log(`Descargado: ${comandancias.length} comandancias, ${companias.length} compañías, ${overpass.elements.length} estaciones de OSM → ${ruta}`);
  return ruta;
}

function archivoMasReciente(): string | null {
  const archivos = existsSync(CARPETA_CGBVP)
    ? readdirSync(CARPETA_CGBVP)
        .filter((n) => /^bomberos-\d{4}-\d{2}-\d{2}\.json$/.test(n))
        .sort()
    : [];
  return archivos.length ? join(CARPETA_CGBVP, archivos[archivos.length - 1]) : null;
}

const celdaCsv = (v: string) => (/[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

const MOTIVOS: Record<MotivoFalta, string> = {
  'sin-numero': 'el nombre no trae número de compañía',
  'sin-ubicacion-osm': 'no está en OpenStreetMap con su número',
  'ubicacion-ambigua': 'dos estaciones lejanas con el mismo número en OpenStreetMap',
  'departamento-desconocido': 'comandancia sin departamento conocido'
};

function escribirRevision(fecha: string, faltan: { c: CompaniaCgbvp; motivo: MotivoFalta }[]) {
  const filas = faltan.map(({ c, motivo }) =>
    [String(numeroCompania(c.nombre) ?? ''), c.nombre, c.comandancia, c.direccion, c.telefonos, MOTIVOS[motivo]].map((v) => celdaCsv(v ?? '')).join(';')
  );
  mkdirSync(CARPETA_REVISION, { recursive: true });
  const ruta = join(CARPETA_REVISION, `cgbvp-${fecha}.csv`);
  writeFileSync(ruta, '﻿' + ['numero;nombre;comandancia;direccion;telefonos;motivo', ...filas].join('\r\n'));
  return ruta;
}

export async function cargarBomberos(): Promise<Place[]> {
  let ruta = archivoMasReciente();
  if (!ruta) {
    console.log(`No hay ninguna descarga en ${CARPETA_CGBVP}: descargando del CGBVP y de OpenStreetMap…`);
    ruta = await descargarBomberos();
  }
  const { fecha, companias, osm } = JSON.parse(readFileSync(ruta, 'utf8')) as DescargaBomberos;
  const indice = indexarEstaciones(estacionesDeOverpass(osm));

  const lugares: Place[] = [];
  const faltan: { c: CompaniaCgbvp; motivo: MotivoFalta }[] = [];
  for (const c of companias) {
    const r = convertirCompania(c, indice);
    if ('lugar' in r) lugares.push(r.lugar);
    else faltan.push({ c, motivo: r.falta });
  }
  const revision = escribirRevision(fecha, faltan);

  console.log(`CGBVP ${fecha}: ${companias.length} compañías, ${osm.length} estaciones en OSM.`);
  console.log(`  publicadas: ${lugares.length} (sin teléfono: ${lugares.filter((p) => !p.phone).length})`);
  console.log(`  sin publicar (sin coordenadas): ${faltan.length} → ${revision}`);
  return lugares;
}
