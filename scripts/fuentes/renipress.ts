/**
 * Lee el CSV de RENIPRESS más reciente de datos-crudos/renipress/, lo convierte con
 * src/lib/renipress.ts y deja en datos-crudos/revision/ la lista de lugares que conviene revisar
 * a mano (coordenadas compartidas, sin teléfono usable, sanidades).
 *
 * Si no hay ningún CSV local (por ejemplo, en el build de Vercel, que parte del repo sin
 * datos-crudos/), descarga el más reciente de la Plataforma Nacional de Datos Abiertos.
 * Licencia de los datos: Open Data Commons Attribution (ODC-BY). Cita "Fuente: SUSALUD, RENIPRESS".
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { filasConCabecera, parsearCsv } from '../../src/lib/csv';
import {
  COLUMNAS_RENIPRESS,
  convertirFila,
  marcarUbicacionesRepetidas,
  type FilaRenipress,
  type MotivoDescarte
} from '../../src/lib/renipress';
import type { Place } from '../../src/lib/types';
import type { CargaFuente } from '../publicar';

export const CARPETA_RENIPRESS = join(process.cwd(), 'datos-crudos', 'renipress');
const CARPETA_REVISION = join(process.cwd(), 'datos-crudos', 'revision');

/** "RENIPRESS_30-09-2026.csv" → "2026-09-30", para ordenar por fecha. */
export function fechaDeArchivo(nombre: string): string | null {
  const m = /^RENIPRESS_(\d{2})-(\d{2})-(\d{4})\.csv$/i.exec(nombre);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

const PAGINA = 'https://www.datosabiertos.gob.pe/dataset/registro-nacional-de-entidades-prestadoras-de-servicios-de-salud-renipress';
const BASE_ARCHIVOS = 'https://www.datosabiertos.gob.pe/sites/default/files/';
/** El portal a veces responde lento: mejor un build fallido (queda el despliegue anterior) que uno colgado. */
const TIEMPO_MAXIMO_MS = 3 * 60 * 1000;

/** Descarga el CSV más reciente del portal si aún no está en datos-crudos/renipress/. Devuelve su ruta. */
export async function descargarRenipress(): Promise<string> {
  const pagina = await fetch(PAGINA, { signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS) });
  if (!pagina.ok) throw new Error(`No se pudo abrir ${PAGINA}: HTTP ${pagina.status}`);
  const nombres = [...new Set((await pagina.text()).match(/RENIPRESS_\d{2}-\d{2}-\d{4}\.csv/gi) ?? [])];
  const ultimo = nombres
    .map((nombre) => ({ nombre, fecha: fechaDeArchivo(nombre) ?? '' }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  if (!ultimo) throw new Error(`No encontré ningún CSV de RENIPRESS en ${PAGINA}`);

  const destino = join(CARPETA_RENIPRESS, ultimo.nombre);
  if (existsSync(destino)) {
    console.log(`Ya está descargado: ${destino}`);
    return destino;
  }

  const res = await fetch(BASE_ARCHIVOS + ultimo.nombre, { signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS) });
  if (!res.ok) throw new Error(`No se pudo descargar ${ultimo.nombre}: HTTP ${res.status}`);
  const texto = await res.text();
  if (!texto.replace(/^﻿/, '').startsWith('INSTITUCION;COD_IPRESS;')) {
    throw new Error(`${ultimo.nombre} no tiene la cabecera esperada de RENIPRESS; revisa el archivo antes de usarlo.`);
  }
  mkdirSync(CARPETA_RENIPRESS, { recursive: true });
  writeFileSync(destino, texto);
  console.log(`Descargado ${ultimo.nombre} (${(texto.length / 1e6).toFixed(1)} MB) → ${destino}`);
  return destino;
}

function archivoMasReciente(): { ruta: string; fecha: string } | null {
  const candidatos = existsSync(CARPETA_RENIPRESS)
    ? readdirSync(CARPETA_RENIPRESS)
        .map((nombre) => ({ nombre, fecha: fechaDeArchivo(nombre) }))
        .filter((a): a is { nombre: string; fecha: string } => a.fecha !== null)
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
    : [];
  return candidatos.length ? { ruta: join(CARPETA_RENIPRESS, candidatos[0].nombre), fecha: candidatos[0].fecha } : null;
}

const celdaCsv = (v: string) => (/[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

function escribirRevision(fecha: string, lugares: Place[]) {
  const motivos = (p: Place) =>
    [p.ubicacionAproximada && 'coordenadas compartidas', !p.phone && 'sin teléfono usable', p.soloPersonal && 'atiende a su personal']
      .filter(Boolean)
      .join(', ');
  const filas = lugares
    .map((p) => ({ p, m: motivos(p) }))
    .filter((x) => x.m)
    .map(({ p, m }) => [p.id, p.name, p.type, p.dept, p.city, p.address, p.phone, `${p.lat},${p.lon}`, m].map(celdaCsv).join(';'));
  mkdirSync(CARPETA_REVISION, { recursive: true });
  const ruta = join(CARPETA_REVISION, `renipress-${fecha}.csv`);
  writeFileSync(ruta, '﻿' + ['id;nombre;tipo;departamento;distrito;direccion;telefono;coordenadas;motivo', ...filas].join('\r\n'));
  return { ruta, total: filas.length };
}

export async function cargarRenipress(): Promise<CargaFuente> {
  let local = archivoMasReciente();
  if (!local) {
    console.log(`No hay ningún RENIPRESS_dd-mm-aaaa.csv en ${CARPETA_RENIPRESS}: descargando el más reciente…`);
    await descargarRenipress();
    local = archivoMasReciente();
    if (!local) throw new Error(`La descarga no dejó ningún CSV de RENIPRESS en ${CARPETA_RENIPRESS}`);
  }
  const { ruta, fecha } = local;
  const { registros, descuadradas } = filasConCabecera(parsearCsv(readFileSync(ruta, 'utf8'), ';'));
  const faltan = COLUMNAS_RENIPRESS.filter((c) => registros.length > 0 && !(c in registros[0]));
  if (faltan.length > 0) throw new Error(`El CSV de RENIPRESS cambió de formato. Faltan columnas: ${faltan.join(', ')}`);

  const lugares: Place[] = [];
  const descartes = new Map<MotivoDescarte, number>();
  for (const r of registros) {
    const res = convertirFila(r as FilaRenipress);
    if ('lugar' in res) lugares.push(res.lugar);
    else descartes.set(res.descarte, (descartes.get(res.descarte) ?? 0) + 1);
  }
  const aproximados = marcarUbicacionesRepetidas(lugares);
  const revision = escribirRevision(fecha, lugares);

  console.log(`RENIPRESS ${fecha}: ${registros.length} registros leídos${descuadradas ? `, ${descuadradas} filas mal formadas` : ''}.`);
  for (const [motivo, n] of descartes) console.log(`  descartados (${motivo}): ${n}`);
  console.log(`  publicados: ${lugares.length} (24 horas: ${lugares.filter((p) => p.open24).length}, sin teléfono: ${lugares.filter((p) => !p.phone).length})`);
  console.log(`  ubicación aproximada: ${aproximados.length} · atienden a su personal: ${lugares.filter((p) => p.soloPersonal).length}`);
  console.log(`  para revisar: ${revision.total} → ${revision.ruta}`);
  return { lugares, fecha };
}
