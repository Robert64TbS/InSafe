import type { FuenteDato } from './types';

/** "ejemplo": hay lugares inventados; "real": todo viene de fuentes públicas (aunque sin verificar). */
export type OrigenDatos = 'ejemplo' | 'real';

/** Ante la duda (índice viejo sin `fuentes`), se asume ejemplo: el aviso más prudente. */
export function origenDatos(fuentes: readonly FuenteDato[] | undefined): OrigenDatos {
  return !fuentes || fuentes.length === 0 || fuentes.includes('ejemplo') ? 'ejemplo' : 'real';
}
