/**
 * Cuántos lugares van numerados en la lista (y en el mapa) de "Cerca de ti" y de Mascotas.
 * Más allá de unas decenas, un número ya no ayuda: nadie baja hasta el lugar 250 en una emergencia.
 * El resto se dibuja en el mapa como punto, con el ícono de su tipo, y se busca en el directorio.
 */
export const LISTA_INICIAL = 5;
export const LISTA_MAXIMA = 30;

/** Separa los lugares que van numerados en la lista de los que van solo como punto en el mapa. */
export function partirLista<T>(lugares: readonly T[], expandida: boolean): { numerados: T[]; puntos: T[] } {
  const corte = expandida ? LISTA_MAXIMA : LISTA_INICIAL;
  return { numerados: lugares.slice(0, corte), puntos: lugares.slice(corte) };
}

/** Texto del botón que amplía o reduce la lista; null si no hay nada más que mostrar. */
export function textoVerMas(total: number, expandida: boolean): string | null {
  if (total <= LISTA_INICIAL) return null;
  if (expandida) return 'Ver menos';
  return total > LISTA_MAXIMA ? `Ver los ${LISTA_MAXIMA} más cercanos` : `Ver los ${total} resultados`;
}
