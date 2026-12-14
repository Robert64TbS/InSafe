/**
 * Descarga las veterinarias del Perú de OpenStreetMap a datos-crudos/veterinarias/.
 * Cada corrida deja un archivo con la fecha. `npm run datos` también descarga si no hay ninguno.
 */
import { descargarVeterinarias } from './fuentes/veterinarias';

descargarVeterinarias().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
