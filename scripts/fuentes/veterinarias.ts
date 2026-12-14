/**
 * Veterinarias de OpenStreetMap (ver src/lib/veterinariasOsm.ts).
 *
 * Usa la descarga más reciente de datos-crudos/veterinarias/; si no hay ninguna (por ejemplo, en el
 * build de Vercel), descarga una. Fuente: Overpass (OpenStreetMap), licencia ODbL.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ElementoOsm } from '../../src/lib/cgbvp';
import { CONSULTA_VETERINARIAS, veterinariasDeOverpass } from '../../src/lib/veterinariasOsm';
import { consultarOverpassQL, descargaMasReciente } from './red';
import type { CargaFuente } from '../publicar';

const CARPETA = join(process.cwd(), 'datos-crudos', 'veterinarias');

interface DescargaVeterinarias {
  fecha: string;
  osm: ElementoOsm[];
}

/** Descarga las veterinarias del Perú a datos-crudos/veterinarias/. Devuelve la ruta del archivo. */
export async function descargarVeterinarias(): Promise<string> {
  const osm = await consultarOverpassQL<ElementoOsm>(CONSULTA_VETERINARIAS);
  const areas = osm.filter((e) => e.type === 'area').length;
  // Sin áreas la consulta no encontró los departamentos: mejor fallar que publicar cero veterinarias.
  if (areas === 0 || osm.length === areas) throw new Error('Overpass no devolvió departamentos o veterinarias del Perú. Revisa la consulta antes de publicar.');
  const fecha = new Date().toISOString().slice(0, 10);
  mkdirSync(CARPETA, { recursive: true });
  const ruta = join(CARPETA, `veterinarias-${fecha}.json`);
  writeFileSync(ruta, JSON.stringify({ fecha, osm } satisfies DescargaVeterinarias));
  console.log(`Descargado: ${osm.length - areas} veterinarias de OSM en ${areas} departamentos → ${ruta}`);
  return ruta;
}

export async function cargarVeterinarias(): Promise<CargaFuente> {
  let ruta = descargaMasReciente(CARPETA, 'veterinarias');
  if (!ruta) {
    console.log(`No hay ninguna descarga en ${CARPETA}: descargando de OpenStreetMap…`);
    ruta = await descargarVeterinarias();
  }
  const { fecha, osm } = JSON.parse(readFileSync(ruta, 'utf8')) as DescargaVeterinarias;
  const { lugares, descartados } = veterinariasDeOverpass(osm);
  console.log(`Veterinarias OSM ${fecha}: ${lugares.length} publicadas (sin teléfono: ${lugares.filter((p) => !p.phone).length}), ${descartados} sin nombre o sin departamento.`);
  return { lugares, fecha };
}
