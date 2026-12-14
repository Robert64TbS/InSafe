/**
 * Lugares cargados a mano en datos-fuentes/registro/*.json (ver src/lib/registro.ts).
 *
 * Esos archivos SÍ se suben al repositorio: son la única copia. Para agregar un lugar, sigue el
 * formato de datos-fuentes/registro/veterinarias-24h-lima.json, anota de dónde salió cada dato y
 * después corre `npm run datos:geocodificar` para completar las coordenadas.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lugaresDeRegistro, type ArchivoRegistro, type LugarRegistro } from '../../src/lib/registro';
import type { CargaFuente } from '../publicar';

export const CARPETA_REGISTRO = join(process.cwd(), 'datos-fuentes', 'registro');

/** Rutas de los archivos del registro, en orden alfabético. */
export function archivosRegistro(): string[] {
  if (!existsSync(CARPETA_REGISTRO)) return [];
  return readdirSync(CARPETA_REGISTRO)
    .filter((n) => n.endsWith('.json'))
    .sort()
    .map((n) => join(CARPETA_REGISTRO, n));
}

export function cargarRegistro(): CargaFuente {
  const entrada: LugarRegistro[] = [];
  for (const ruta of archivosRegistro()) {
    entrada.push(...(JSON.parse(readFileSync(ruta, 'utf8')) as ArchivoRegistro).lugares);
  }
  const r = lugaresDeRegistro(entrada);
  console.log(`Registro manual: ${r.lugares.length} publicados, ${r.sinVerificar.length} sin verificar (no se publican).`);
  if (r.sinUbicacion.length) {
    console.log(`  sin coordenadas, no se publican hasta correr npm run datos:geocodificar: ${r.sinUbicacion.join(', ')}`);
  }
  if (r.porRevisar.length) {
    console.log(`  coordenadas por revisar en el mapa (quita revisarUbicacion para publicarlos): ${r.porRevisar.join(', ')}`);
  }
  // Cada lugar del registro anota sus propias fuentes y fechas: no hay una sola fecha.
  return { lugares: r.lugares, fecha: null };
}
