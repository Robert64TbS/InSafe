/**
 * Lee el CSV de RENIPRESS más reciente de datos-crudos/renipress/, lo convierte con
 * src/lib/renipress.ts y deja en datos-crudos/revision/ la lista de lugares que conviene revisar
 * a mano (coordenadas compartidas, sin teléfono usable, sanidades).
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

export const CARPETA_RENIPRESS = join(process.cwd(), 'datos-crudos', 'renipress');
const CARPETA_REVISION = join(process.cwd(), 'datos-crudos', 'revision');

/** "RENIPRESS_30-09-2026.csv" → "2026-09-30", para ordenar por fecha. */
export function fechaDeArchivo(nombre: string): string | null {
  const m = /^RENIPRESS_(\d{2})-(\d{2})-(\d{4})\.csv$/i.exec(nombre);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

function archivoMasReciente(): { ruta: string; fecha: string } {
  const candidatos = existsSync(CARPETA_RENIPRESS)
    ? readdirSync(CARPETA_RENIPRESS)
        .map((nombre) => ({ nombre, fecha: fechaDeArchivo(nombre) }))
        .filter((a): a is { nombre: string; fecha: string } => a.fecha !== null)
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
    : [];
  if (candidatos.length === 0) {
    throw new Error(`No hay ningún RENIPRESS_dd-mm-aaaa.csv en ${CARPETA_RENIPRESS}. Descárgalo con: npm run datos:descargar`);
  }
  return { ruta: join(CARPETA_RENIPRESS, candidatos[0].nombre), fecha: candidatos[0].fecha };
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

export function cargarRenipress(): Place[] {
  const { ruta, fecha } = archivoMasReciente();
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
  return lugares;
}
