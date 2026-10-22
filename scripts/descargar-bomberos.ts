/**
 * Descarga las compañías del CGBVP y las estaciones de bomberos de OpenStreetMap a datos-crudos/cgbvp/.
 * Cada corrida deja un archivo con la fecha. `npm run datos` también descarga si no hay ninguno.
 */
import { descargarBomberos } from './fuentes/cgbvp';

descargarBomberos().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
