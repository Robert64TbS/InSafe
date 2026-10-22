/**
 * Descarga las comisarías básicas y de Familia del MININTER y las estaciones de policía de OpenStreetMap
 * a datos-crudos/pnp/. Cada corrida deja un archivo con la fecha. `npm run datos` también descarga si no hay ninguno.
 */
import { descargarComisarias } from './fuentes/pnp';

descargarComisarias().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
