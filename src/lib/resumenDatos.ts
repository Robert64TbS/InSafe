import type { CifrasLugares, FuenteDato, IndiceDatos, Place, PlaceType } from './types';

const sumar = (c: CifrasLugares | undefined, p: Place): CifrasLugares => ({
  total: (c?.total ?? 0) + 1,
  conTelefono: (c?.conTelefono ?? 0) + (p.phone ? 1 : 0),
  atiende24: (c?.atiende24 ?? 0) + (p.open24 ? 1 : 0)
});

/**
 * Cifras de los lugares publicados por fuente y por tipo, para el índice. Solo cuenta lo que hay:
 * la fecha de cada fuente la da quien la cargó (`fechas`), y si no la dio queda en null.
 */
export function resumirLugares(
  lugares: readonly Place[],
  fechas: Partial<Record<FuenteDato, string | null>> = {}
): Required<Pick<IndiceDatos, 'resumenFuentes' | 'resumenTipos'>> {
  const porFuente: Partial<Record<FuenteDato, CifrasLugares>> = {};
  const porTipo: Partial<Record<PlaceType, CifrasLugares>> = {};
  for (const p of lugares) {
    porFuente[p.fuente] = sumar(porFuente[p.fuente], p);
    porTipo[p.type] = sumar(porTipo[p.type], p);
  }
  const resumenFuentes: IndiceDatos['resumenFuentes'] = {};
  for (const [f, c] of Object.entries(porFuente) as [FuenteDato, CifrasLugares][]) {
    resumenFuentes[f] = { ...c, fecha: fechas[f] ?? null };
  }
  return { resumenFuentes, resumenTipos: porTipo };
}

/** "2026-11-30" → "30/11/2026". Devuelve el texto tal cual si no tiene esa forma. */
export function fechaLegible(fecha: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(fecha);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : fecha;
}

/** Día de un instante ISO en hora de Lima ("2026-12-15T02:00:00Z" → "14/12/2026"): la generación queda en UTC. */
export function diaEnLima(iso: string): string {
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Lima' }).format(new Date(iso));
}

/** Porcentaje entero de una parte, para textos como "11 % tiene teléfono". 0 si no hay total. */
export function porcentaje(parte: number, total: number): number {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}
