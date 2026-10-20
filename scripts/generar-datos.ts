/**
 * Genera public/datos desde la fuente elegida en DATOS_FUENTE (en .env o en el entorno):
 *   ejemplo    (por defecto) lugares inventados de lib/directorioEjemplo.ts
 *   renipress  establecimientos de salud reales de SUSALUD; antes: npm run datos:descargar
 *
 * Corre solo antes de `npm run dev` y `npm run build`. El formato lo fija publicar().
 */
import { generarDirectorioEjemplo } from '../src/lib/directorioEjemplo';
import type { Place } from '../src/lib/types';
import { cargarRenipress } from './fuentes/renipress';
import { publicar } from './publicar';

try {
  process.loadEnvFile();
} catch {
  // Sin .env: se usan las variables del entorno o los valores por defecto.
}

const FUENTES: Record<string, () => Place[]> = {
  ejemplo: generarDirectorioEjemplo,
  renipress: cargarRenipress
};

const fuente = (process.env.DATOS_FUENTE || 'ejemplo').trim();
const cargar = FUENTES[fuente];
if (!cargar) {
  console.error(`DATOS_FUENTE="${fuente}" no existe. Usa: ${Object.keys(FUENTES).join(', ')}.`);
  process.exit(1);
}

const indice = publicar(cargar());
const total = indice.departamentos.reduce((s, d) => s + d.total, 0);
console.log(`Datos (${fuente}): ${total} lugares, ${indice.departamentos.length} departamentos, ${indice.celdas.length} celdas → public/datos`);
