import { describe, expect, it } from 'vitest';
import { LISTA_INICIAL, LISTA_MAXIMA, partirLista, textoVerMas } from './listaCercana';

const lugares = Array.from({ length: 250 }, (_, i) => i + 1);

describe('partirLista', () => {
  it('numera solo los primeros y deja el resto como puntos', () => {
    const { numerados, puntos } = partirLista(lugares, false);
    expect(numerados).toHaveLength(LISTA_INICIAL);
    expect(puntos).toHaveLength(250 - LISTA_INICIAL);
    expect(puntos[0]).toBe(LISTA_INICIAL + 1);
  });

  it('al ampliar, nunca numera más de LISTA_MAXIMA', () => {
    const { numerados, puntos } = partirLista(lugares, true);
    expect(numerados).toHaveLength(LISTA_MAXIMA);
    expect(numerados.at(-1)).toBe(LISTA_MAXIMA);
    expect(puntos).toHaveLength(250 - LISTA_MAXIMA);
  });

  it('con pocos lugares no deja puntos', () => {
    expect(partirLista([1, 2, 3], true)).toEqual({ numerados: [1, 2, 3], puntos: [] });
  });
});

describe('textoVerMas', () => {
  it('no ofrece ampliar si todo cabe', () => {
    expect(textoVerMas(LISTA_INICIAL, false)).toBeNull();
  });

  it('dice cuántos se van a ver', () => {
    expect(textoVerMas(12, false)).toBe('Ver los 12 resultados');
    expect(textoVerMas(250, false)).toBe(`Ver los ${LISTA_MAXIMA} más cercanos`);
    expect(textoVerMas(250, true)).toBe('Ver menos');
  });
});
