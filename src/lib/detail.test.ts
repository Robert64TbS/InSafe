import { describe, expect, it } from 'vitest';
import { buildDetail } from './detail';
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

  it('no inventa servicios ni horarios', () => {
    expect(fila(lugar(), 'Servicios')).toBeUndefined();
    expect(fila(lugar({ open24: false }), 'Horario')).toBe('Sin horario registrado. Llama antes de ir.');
  });

  it('nunca marca como verificado un dato de ejemplo', () => {
    expect(fila(lugar({ fuente: 'ejemplo', verified: '01/01/2026' }), 'Verificado')).toBe('Sin verificar (dato de ejemplo)');
    expect(fila(lugar(), 'Verificado')).toBe('Sin verificar');
  });
});
