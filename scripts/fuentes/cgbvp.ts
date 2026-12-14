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
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
import { celdaCsv, consultarOverpass, descargaMasReciente, pedirJson } from './red';
import type { CargaFuente } from '../publicar';

const CARPETA_CGBVP = join(process.cwd(), 'datos-crudos', 'cgbvp');
const CARPETA_REVISION = join(process.cwd(), 'datos-crudos', 'revision');

const API = 'https://portal.bomberosperu.gob.pe/api';
const CABECERAS_API = {
  // Sin estas cabeceras la API responde 403.
  Referer: 'https://portal.bomberosperu.gob.pe/comandancias-departamentales/',
  'User-Agent': 'Mozilla/5.0 (compatible; InSafe/0.1; directorio de emergencias)',
  Accept: 'application/json'
};
/** Lo que se guarda en datos-crudos/cgbvp/bomberos-<fecha>.json. */
interface DescargaBomberos {
  fecha: string;
  comandancias: ComandanciaCgbvp[];
  companias: CompaniaCgbvp[];
  osm: ElementoOsm[];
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

  const osm = await consultarOverpass<ElementoOsm>('fire_station');

  const fecha = new Date().toISOString().slice(0, 10);
  const datos: DescargaBomberos = { fecha, comandancias, companias, osm };
  mkdirSync(CARPETA_CGBVP, { recursive: true });
  const ruta = join(CARPETA_CGBVP, `bomberos-${fecha}.json`);
  writeFileSync(ruta, JSON.stringify(datos));
  console.log(`Descargado: ${comandancias.length} comandancias, ${companias.length} compañías, ${osm.length} estaciones de OSM → ${ruta}`);
  return ruta;
}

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

export async function cargarBomberos(): Promise<CargaFuente> {
  let ruta = descargaMasReciente(CARPETA_CGBVP, 'bomberos');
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
  return { lugares, fecha };
}
