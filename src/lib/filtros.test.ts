import { describe, expect, it } from 'vitest';
import { botonesPaginacion, distanciaEdicion, filtrarLugares, hrefDirectorio, leerFiltros, paginar } from './filtros';
import type { Place } from './types';

const lugar = (id: string, extra: Partial<Place>): Place => ({
  id,
  type: 'hospital',
  name: 'Lugar',
  open24: false,
  dept: 'Lima',
  city: 'Lima',
  address: 'Av. Grau 100',
  phone: '(01) 111-1111',
  verified: '',
  fuente: 'ejemplo',
  lat: 0,
  lon: 0,
  ...extra
});

const LUGARES = [
  lugar('lima-1', { name: 'Hospital Regional', open24: true }),
  lugar('lima-2', { name: 'Clínica Santa María', type: 'clinica' }),
  lugar('ancash-3', { name: 'Posta Médica', type: 'posta', dept: 'Áncash', address: 'Jr. Áncash 20' })
];
const SIN_FILTROS = { q: '', depto: '', tipo: '', h24: false };

describe('filtrarLugares', () => {
  it('sin filtros devuelve todo', () => {
    expect(filtrarLugares(LUGARES, SIN_FILTROS)).toHaveLength(3);
  });

  it('busca sin distinguir tildes ni mayúsculas, en nombre y dirección', () => {
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, q: 'clinica' }).map((p) => p.id)).toEqual(['lima-2']);
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, q: 'ANCASH' }).map((p) => p.id)).toEqual(['ancash-3']);
  });

  it('busca cada palabra por separado, también en ciudad y departamento', () => {
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, q: 'posta ancash' }).map((p) => p.id)).toEqual(['ancash-3']);
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, q: 'santa clinica' }).map((p) => p.id)).toEqual(['lima-2']);
  });

  it('acepta un error de tipeo solo si no hay coincidencias exactas', () => {
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, q: 'hosptal' }).map((p) => p.id)).toEqual(['lima-1']);
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, q: 'clinca' }).map((p) => p.id)).toEqual(['lima-2']);
    // Palabras de menos de 5 letras no se corrigen: "grao" no trae "Grau".
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, q: 'grao' })).toEqual([]);
  });

  it('combina departamento, tipo y 24 horas', () => {
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, depto: 'Lima', h24: true }).map((p) => p.id)).toEqual(['lima-1']);
    expect(filtrarLugares(LUGARES, { ...SIN_FILTROS, tipo: 'posta' }).map((p) => p.id)).toEqual(['ancash-3']);
  });
});

describe('paginar', () => {
  const items = Array.from({ length: 23 }, (_, i) => i);

  it('corta la página pedida e informa el rango', () => {
    expect(paginar(items, 3, 10)).toMatchObject({ filas: [20, 21, 22], actual: 2, total: 3, desde: 21, hasta: 23 });
  });

  it('acota páginas fuera de rango', () => {
    expect(paginar(items, 99, 10).actual).toBe(2);
    expect(paginar(items, -5, 10).actual).toBe(0);
    expect(paginar([], 1, 10)).toMatchObject({ filas: [], total: 1, desde: 0, hasta: 0 });
  });
});

describe('botonesPaginacion', () => {
  it('con pocas páginas las muestra todas', () => {
    expect(botonesPaginacion(0, 3).map((b) => b.texto)).toEqual(['←', '1', '2', '3', '→']);
    expect(botonesPaginacion(0, 3)[0].pagina).toBeUndefined();
  });

  it('con muchas páginas resume con puntos suspensivos alrededor de la actual', () => {
    expect(botonesPaginacion(9, 20).map((b) => b.texto)).toEqual(['←', '1', '…', '9', '10', '11', '…', '20', '→']);
    expect(botonesPaginacion(19, 20).at(-1)?.pagina).toBeUndefined();
  });

  it('desde mil, escribe las páginas con coma de miles', () => {
    expect(botonesPaginacion(1381, 1382).map((b) => b.texto)).toEqual(['←', '1', '…', '1,381', '1,382', '→']);
  });
});

describe('leerFiltros y hrefDirectorio', () => {
  it('leen y escriben los mismos parámetros de URL', () => {
    const f = leerFiltros(new URLSearchParams('q=hospital&depto=Lima&tipo=clinica&h24=1&pagina=3'));
    expect(f).toEqual({ q: 'hospital', depto: 'Lima', tipo: 'clinica', h24: true, pagina: 3 });
    expect(hrefDirectorio(f)).toBe('/directorio?q=hospital&depto=Lima&tipo=clinica&h24=1&pagina=3');
  });

  it('usa valores por defecto con parámetros vacíos o inválidos', () => {
    expect(leerFiltros(new URLSearchParams('pagina=abc&h24=si'))).toEqual({ q: '', depto: '', tipo: '', h24: false, pagina: 1 });
    expect(hrefDirectorio({ q: '  ', pagina: 1 })).toBe('/directorio');
  });
});

describe('distanciaEdicion', () => {
  it('cuenta cambios, inserciones y borrados, y corta al pasar el máximo', () => {
    expect(distanciaEdicion('hospital', 'hospital')).toBe(0);
    expect(distanciaEdicion('hosptal', 'hospital')).toBe(1);
    expect(distanciaEdicion('clinca', 'clinica')).toBe(1);
    expect(distanciaEdicion('posta', 'pasto', 1)).toBe(2);
  });
});
