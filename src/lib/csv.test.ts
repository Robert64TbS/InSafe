import { describe, expect, it } from 'vitest';
import { filasConCabecera, parsearCsv } from './csv';

describe('parsearCsv', () => {
  it('separa por el separador indicado y acepta CRLF y BOM', () => {
    expect(parsearCsv('﻿a;b\r\n1;2\r\n', ';')).toEqual([
      ['a', 'b'],
      ['1', '2']
    ]);
  });

  it('respeta separadores, saltos de línea y comillas dobles dentro de comillas', () => {
    expect(parsearCsv('x;"Jr. Lima; 2.º piso";"dice ""hola""\nfin"', ';')).toEqual([
      ['x', 'Jr. Lima; 2.º piso', 'dice "hola"\nfin']
    ]);
  });

  it('conserva campos vacíos', () => {
    expect(parsearCsv('a;;c\n', ';')).toEqual([['a', '', 'c']]);
  });
});

describe('filasConCabecera', () => {
  it('arma objetos, recorta espacios y cuenta las filas que no cuadran', () => {
    const r = filasConCabecera([['A ', 'B'], [' 1', '2 '], ['solo'], ['']]);
    expect(r.registros).toEqual([{ A: '1', B: '2' }]);
    expect(r.descuadradas).toBe(1);
  });
});
