/**
 * Descarga el CSV mensual más reciente de RENIPRESS (SUSALUD) a datos-crudos/renipress/.
 * Si ya está descargado, no hace nada. `npm run datos` también lo descarga si no hay ninguno.
 */
import { descargarRenipress } from './fuentes/renipress';

descargarRenipress().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
