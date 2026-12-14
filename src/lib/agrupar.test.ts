import { describe, expect, it } from 'vitest';
import { agruparEnPantalla, anchoMarcador, textoGrupo } from './agrupar';

describe('agruparEnPantalla', () => {
  it('junta los que se tapan y deja solos los lejanos', () => {
    const g = agruparEnPantalla([
      { n: 1, x: 0, y: 0 },
      { n: 2, x: 100, y: 0 },
      { n: 3, x: 10, y: 10 },
      { n: 4, x: 105, y: 5 }
    ]);
    expect(g.map((x) => x.map((i) => i.n))).toEqual([[1, 3], [2, 4]]);
  });

  it('a 30 px exactos ya no se tapan', () => {
    expect(agruparEnPantalla([{ x: 0, y: 0 }, { x: 30, y: 0 }])).toHaveLength(2);
  });
});

describe('textoGrupo', () => {
  it('rango para números seguidos', () => expect(textoGrupo([3, 1, 2])).toBe('1–3'));
  it('lista corta para dos sueltos', () => expect(textoGrupo([4, 1])).toBe('1, 4'));
  it('resume más de dos sueltos', () => expect(textoGrupo([1, 4, 7, 9])).toBe('1, 4 +2'));
  it('uno solo', () => expect(textoGrupo([5])).toBe('5'));
  it('la marca de la ficha va primero', () => expect(textoGrupo([2, '+'])).toBe('+, 2'));
});

describe('anchoMarcador', () => {
  it('deja 32 px para una o dos cifras', () => {
    expect(anchoMarcador('7')).toBe(32);
    expect(anchoMarcador('30')).toBe(34);
  });

  it('crece con el texto para que tres cifras o un grupo no queden apretados', () => {
    expect(anchoMarcador('250')).toBe(43);
    expect(anchoMarcador('12–15')).toBeGreaterThan(anchoMarcador('250'));
  });
});
