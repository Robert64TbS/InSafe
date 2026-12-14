import { describe, expect, it } from 'vitest';
import { buildDetail, nearbyOf, textoFuente, textoUbicacion } from './detail';
import type { Place } from './types';

const lugar = (cambios: Partial<Place> = {}): Place => ({
  id: 'tacna-00002864',
  type: 'hospital',
  name: 'Hospital Hipolito Unanue de Tacna',
  open24: true,
  dept: 'Tacna',
  city: 'Tacna',
  address: 'Calle Federico Barreto S/N',
  phone: '(052) 583-730',
  lat: -18.0066,
  lon: -70.2463,
  verified: '',
  fuente: 'renipress',
  ...cambios
});

const fila = (p: Place, k: string) => buildDetail(p).rows.find((r) => r.k === k)?.v;

describe('buildDetail', () => {
  it('arma el enlace tel: con el teléfono de la fuente', () => {
    expect(buildDetail(lugar()).tel).toBe('tel:052583730');
    expect(fila(lugar(), 'Teléfono')).toBe('(052) 583-730');
  });

  it('sin teléfono no arma enlace y dice que falta el dato', () => {
    const p = lugar({ phone: '' });
    expect(buildDetail(p).tel).toBe('');
    expect(fila(p, 'Teléfono')).toBe('Sin teléfono registrado');
  });

  it('sin teléfono ofrece el número nacional que corresponde al tipo de lugar', () => {
    expect(buildDetail(lugar({ type: 'comisaria', phone: '' })).alternativa?.numero).toBe('105');
    expect(buildDetail(lugar({ type: 'bomberos', phone: '' })).alternativa?.numero).toBe('116');
    expect(buildDetail(lugar({ type: 'posta', phone: '' })).alternativa?.numero).toBe('106');
  });

  it('no ofrece el 106 ni otro número nacional para una veterinaria', () => {
    expect(buildDetail(lugar({ type: 'veterinaria', phone: '' })).alternativa).toBeNull();
  });

  it('dice que falta la dirección en vez de dejarla en blanco', () => {
    expect(fila(lugar({ address: '' }), 'Dirección')).toBe('Sin dirección registrada');
  });

  it('sin distrito muestra solo el departamento', () => {
    expect(fila(lugar(), 'Ubicación')).toBe('Tacna, Tacna');
    expect(fila(lugar({ city: '' }), 'Ubicación')).toBe('Tacna');
  });

  it('no inventa servicios ni horarios', () => {
    expect(fila(lugar(), 'Servicios')).toBeUndefined();
    expect(fila(lugar({ open24: false }), 'Horario')).toBe('Sin horario registrado. Llama antes de ir.');
  });

  it('nunca marca como verificado un dato de ejemplo', () => {
    expect(fila(lugar({ fuente: 'ejemplo', verified: '01/01/2026' }), 'Verificado')).toBe('Sin verificar (dato de ejemplo)');
    expect(fila(lugar(), 'Verificado')).toBe('Sin verificar');
  });
});

describe('nearbyOf', () => {
  // 0,001° de latitud son unos 110 m.
  const a = (id: string, dLat: number, cambios: Partial<Place> = {}) => lugar({ id, lat: -18.0066 + dLat, ...cambios });

  it('da los 4 más cercanos, sin el propio lugar, con lo que necesita el mapa', () => {
    const pool = [lugar(), a('lejos', 0.05), a('c1', 0.001, { type: 'veterinaria' }), a('c3', 0.003), a('c2', 0.002), a('c4', 0.004)];
    const cerca = nearbyOf(lugar(), pool);
    expect(cerca.map((x) => x.id)).toEqual(['c1', 'c2', 'c3', 'c4']);
    expect(cerca[0]).toMatchObject({ type: 'veterinaria', typeLabel: 'Veterinaria', lon: -70.2463, href: '/institucion?id=c1' });
    expect(cerca[0].lat).toBeCloseTo(-18.0056, 6);
    expect(cerca[0].dist).toBe('110 m');
  });
});

describe('textoUbicacion', () => {
  it('une distrito y departamento', () => {
    expect(textoUbicacion(lugar())).toBe('Tacna, Tacna');
  });

  it('muestra solo el departamento si falta el distrito, sin coma suelta', () => {
    expect(textoUbicacion(lugar({ city: '' }))).toBe('Tacna');
    expect(textoUbicacion(lugar({ city: '   ' }))).toBe('Tacna');
  });
});

describe('textoFuente', () => {
  it('nombra la fuente del lugar', () => {
    expect(textoFuente({ fuente: 'renipress', phone: '' })).toBe('RENIPRESS (SUSALUD)');
  });

  it('dice cuando un dato viene de OpenStreetMap', () => {
    expect(textoFuente({ fuente: 'cgbvp', phone: '' })).toMatch(/ubicación de OpenStreetMap$/);
    expect(textoFuente({ fuente: 'pnp', phone: '(01) 418-2200' })).toMatch(/teléfono de OpenStreetMap$/);
    expect(textoFuente({ fuente: 'pnp', phone: '' })).not.toMatch(/OpenStreetMap/);
  });
});
