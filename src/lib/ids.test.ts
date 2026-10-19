import { describe, expect, it } from 'vitest';
import { departamentoDeId, hrefFicha, idLugar, slugDepartamento } from './ids';

describe('slugDepartamento', () => {
  it('quita tildes, pasa a minúsculas y une palabras con guiones', () => {
    expect(slugDepartamento('Áncash')).toBe('ancash');
    expect(slugDepartamento('Madre de Dios')).toBe('madre-de-dios');
    expect(slugDepartamento('San Martín')).toBe('san-martin');
    expect(slugDepartamento('Junín')).toBe('junin');
  });
});

describe('departamentoDeId', () => {
  it('devuelve el departamento aunque el slug tenga guiones', () => {
    expect(departamentoDeId('la-libertad-12')).toBe('la-libertad');
    expect(departamentoDeId(idLugar('Madre de Dios', 'A0001'))).toBe('madre-de-dios');
  });

  it('rechaza ids mal formados', () => {
    for (const id of ['', 'lima', 'lima-', '-3', 'Lima-3', '../secreto-1', 'lima/x-1']) {
      expect(departamentoDeId(id), id).toBeNull();
    }
  });
});

describe('hrefFicha', () => {
  it('codifica el id en la URL', () => {
    expect(hrefFicha('lima-12')).toBe('/institucion?id=lima-12');
    expect(hrefFicha('a&b-1')).toBe('/institucion?id=a%26b-1');
  });
});
