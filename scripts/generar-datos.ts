/**
 * Genera public/datos desde las fuentes de DATOS_FUENTE (en .env o en el entorno), separadas por comas:
 *   ejemplo    (por defecto) lugares inventados de lib/directorioEjemplo.ts
 *   renipress  establecimientos de salud reales de SUSALUD; si no hay CSV local, lo descarga
 *   cgbvp      compañías de bomberos del CGBVP con coordenadas de OpenStreetMap; si no hay descarga, la hace
 *   pnp        comisarías básicas y de Familia del MININTER con teléfonos de OpenStreetMap; ídem
 * Ejemplo: DATOS_FUENTE=renipress,cgbvp,pnp
 *
 * Corre solo antes de `npm run dev` y `npm run build`. El formato lo fija publicar().
 */
import { generarDirectorioEjemplo } from '../src/lib/directorioEjemplo';
import type { Place } from '../src/lib/types';
import { cargarBomberos } from './fuentes/cgbvp';
import { cargarComisarias } from './fuentes/pnp';
import { cargarRenipress } from './fuentes/renipress';
import { publicar } from './publicar';

try {
  process.loadEnvFile();
} catch {
  // Sin .env: se usan las variables del entorno o los valores por defecto.
}

const FUENTES: Record<string, () => Place[] | Promise<Place[]>> = {
  ejemplo: generarDirectorioEjemplo,
  renipress: cargarRenipress,
  cgbvp: cargarBomberos,
  pnp: cargarComisarias
};

async function main() {
  const fuentes = [...new Set((process.env.DATOS_FUENTE || 'ejemplo').split(',').map((f) => f.trim()).filter(Boolean))];
  const desconocidas = fuentes.filter((f) => !FUENTES[f]);
  if (desconocidas.length) throw new Error(`DATOS_FUENTE: "${desconocidas.join('", "')}" no existe. Usa: ${Object.keys(FUENTES).join(', ')}.`);

  // Una por una: cada fuente escribe su propio resumen en la consola.
  const lugares: Place[] = [];
  for (const f of fuentes) lugares.push(...(await FUENTES[f]()));

  const indice = publicar(lugares);
  const total = indice.departamentos.reduce((s, d) => s + d.total, 0);
  console.log(`Datos (${fuentes.join(' + ')}): ${total} lugares, ${indice.departamentos.length} departamentos, ${indice.celdas.length} celdas → public/datos`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
