import { PAGE_SIZE } from '@/data/content';
import { miles, normalize } from './format';
import type { Place, PlaceType } from './types';

export interface FiltrosDirectorio {
  q: string;
  depto: string;
  tipo: string;
  h24: boolean;
  pagina: number;
}

const uno = (v: string | null | undefined) => v ?? '';

/** Lee los filtros desde la URL (`?q=&depto=&tipo=&h24=1&pagina=`). */
export function leerFiltros(sp: { get(nombre: string): string | null }): FiltrosDirectorio {
  return {
    q: uno(sp.get('q')),
    depto: uno(sp.get('depto')),
    tipo: uno(sp.get('tipo')),
    h24: sp.get('h24') === '1',
    pagina: Math.max(1, parseInt(uno(sp.get('pagina')), 10) || 1)
  };
}

export function hrefDirectorio(f: Partial<FiltrosDirectorio>): string {
  const p = new URLSearchParams();
  if (f.q?.trim()) p.set('q', f.q.trim());
  if (f.depto) p.set('depto', f.depto);
  if (f.tipo) p.set('tipo', f.tipo);
  if (f.h24) p.set('h24', '1');
  if (f.pagina && f.pagina > 1) p.set('pagina', String(f.pagina));
  const s = p.toString();
  return s ? `/directorio?${s}` : '/directorio';
}

/** Distancia de edición (Levenshtein) acotada: corta en cuanto supera `max`. */
export function distanciaEdicion(a: string, b: string, max = 1): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let previa = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const fila = [i];
    let minimo = i;
    for (let j = 1; j <= b.length; j++) {
      fila[j] = Math.min(previa[j] + 1, fila[j - 1] + 1, previa[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      minimo = Math.min(minimo, fila[j]);
    }
    if (minimo > max) return max + 1;
    previa = fila;
  }
  return previa[b.length];
}

/** Palabras de 5 letras o más admiten un error de tipeo ("hosptal", "clinca"), contra una palabra o su inicio. */
const LARGO_MIN_TOLERANTE = 5;
const coincideConError = (token: string, palabras: string[]) =>
  token.length >= LARGO_MIN_TOLERANTE &&
  palabras.some((w) => distanciaEdicion(token, w) <= 1 || (w.length > token.length && distanciaEdicion(token, w.slice(0, token.length)) <= 1));

/**
 * Filtra sin distinguir tildes ni mayúsculas; busca en nombre, dirección, ciudad y departamento. Cada palabra
 * de la búsqueda tiene que aparecer. Si así no hay ningún resultado, se acepta un error de tipeo por palabra.
 */
export function filtrarLugares(lugares: Place[], f: Pick<FiltrosDirectorio, 'q' | 'depto' | 'tipo' | 'h24'>): Place[] {
  const tokens = normalize(f.q.trim()).split(/\s+/).filter(Boolean);
  const candidatos = lugares.filter((p) => (!f.depto || p.dept === f.depto) && (!f.tipo || p.type === (f.tipo as PlaceType)) && (!f.h24 || p.open24));
  if (!tokens.length) return candidatos;
  const textos = candidatos.map((p) => normalize(`${p.name} ${p.address} ${p.city} ${p.dept}`));
  const exactos = candidatos.filter((_, i) => tokens.every((t) => textos[i].includes(t)));
  if (exactos.length) return exactos;
  return candidatos.filter((_, i) => {
    const palabras = textos[i].split(/[^a-z0-9ñ]+/).filter(Boolean);
    return tokens.every((t) => textos[i].includes(t) || coincideConError(t, palabras));
  });
}

export interface Pagina<T> {
  filas: T[];
  /** Índice base 0 de la página mostrada (ya acotado al rango válido). */
  actual: number;
  total: number;
  desde: number;
  hasta: number;
}

export function paginar<T>(items: T[], pagina: number, tam = PAGE_SIZE): Pagina<T> {
  const total = Math.max(1, Math.ceil(items.length / tam));
  const actual = Math.min(Math.max(1, pagina), total) - 1;
  const filas = items.slice(actual * tam, actual * tam + tam);
  return { filas, actual, total, desde: items.length ? actual * tam + 1 : 0, hasta: actual * tam + filas.length };
}

export interface BotonPagina {
  texto: string;
  /** Página destino (base 0); undefined = no se puede pulsar (extremos o "…"). */
  pagina?: number;
}

/** ← 1 … 4 5 6 … 20 →  Con 7 páginas o menos se muestran todas. */
export function botonesPaginacion(actual: number, total: number): BotonPagina[] {
  const btns: BotonPagina[] = [{ texto: '←', pagina: actual > 0 ? actual - 1 : undefined }];
  for (let i = 0; i < total; i++) {
    if (total > 7 && i > 0 && i < total - 1 && Math.abs(i - actual) > 1) {
      if (btns[btns.length - 1].texto !== '…') btns.push({ texto: '…' });
      continue;
    }
    btns.push({ texto: miles(i + 1), pagina: i });
  }
  btns.push({ texto: '→', pagina: actual < total - 1 ? actual + 1 : undefined });
  return btns;
}
