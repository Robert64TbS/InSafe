import { describe, expect, it } from 'vitest';
import { buscarDistritos, calcularDistritos, distritoMasCercano } from './distritos';
import type { Place } from './types';

const lugar = (city: string, lat: number, lon: number, cambios: Partial<Place> = {}): Place => ({
  id: `lima-${city}-${lat}`.replace(/[^a-z0-9-]/gi, ''),
  type: 'posta',
  name: 'x',
  open24: false,
  dept: 'Lima',
  city,
  address: '',
  phone: '',
  lat,
  lon,
  verified: '',
  fuente: 'ejemplo',
  ...cambios
});

describe('calcularDistritos', () => {
  it('usa la mediana de las coordenadas, que ignora un lugar mal ubicado', () => {
    const d = calcularDistritos([lugar('Los Olivos', -11.99, -77.07), lugar('Los Olivos', -11.98, -77.06), lugar('Los Olivos', -15, -70)]);
    expect(d).toEqual([{ nombre: 'Los Olivos', dept: 'Lima', lat: -11.99, lon: -77.06 }]);
  });

  it('separa distritos del mismo nombre en departamentos distintos y salta los de ubicación aproximada', () => {
    const d = calcularDistritos([
      lugar('Miraflores', -12.12, -77.03),
      lugar('Miraflores', -16.39, -71.52, { dept: 'Arequipa' }),
      lugar('Breña', -12.06, -77.05, { ubicacionAproximada: true })
    ]);
    expect(d.map((x) => `${x.nombre}, ${x.dept}`)).toEqual(['Miraflores, Arequipa', 'Miraflores, Lima']);
  });
});

describe('buscarDistritos', () => {
  const distritos = [
    { nombre: 'Los Olivos', dept: 'Lima', lat: 0, lon: 0 },
    { nombre: 'San Martín de Porres', dept: 'Lima', lat: 0, lon: 0 },
    { nombre: 'Olmos', dept: 'Lambayeque', lat: 0, lon: 0 }
  ];
  it('no distingue tildes y pone primero los que empiezan por el texto', () => {
    expect(buscarDistritos(distritos, 'ol').map((d) => d.nombre)).toEqual(['Olmos', 'Los Olivos']);
    expect(buscarDistritos(distritos, 'martin').map((d) => d.nombre)).toEqual(['San Martín de Porres']);
  });
  it('busca también por departamento', () => {
    expect(buscarDistritos(distritos, 'olmos, lamb').map((d) => d.nombre)).toEqual(['Olmos']);
  });
  it('sin texto no devuelve nada', () => {
    expect(buscarDistritos(distritos, '  ')).toEqual([]);
  });
});

describe('distritoMasCercano', () => {
  const distritos = [
    { nombre: 'Los Olivos', dept: 'Lima', lat: -11.99, lon: -77.07 },
    { nombre: 'Miraflores', dept: 'Lima', lat: -12.12, lon: -77.03 }
  ];
  it('elige el centro más cercano', () => {
    expect(distritoMasCercano(distritos, { lat: -12.0, lon: -77.06 })?.nombre).toBe('Los Olivos');
  });
  it('devuelve null si todo está lejos', () => {
    expect(distritoMasCercano(distritos, { lat: -16.4, lon: -71.5 })).toBeNull();
  });
});
