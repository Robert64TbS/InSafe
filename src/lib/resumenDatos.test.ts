import { describe, expect, it } from 'vitest';
import { diaEnLima, fechaLegible, porcentaje, resumirLugares } from './resumenDatos';
import type { Place } from './types';

const lugar = (cambios: Partial<Place>): Place => ({
  id: 'lima-1',
  type: 'hospital',
  name: 'Lugar',
  open24: false,
  dept: 'Lima',
  city: 'Lima',
  address: '',
  phone: '',
  lat: -12,
  lon: -77,
  verified: '',
  fuente: 'renipress',
  ...cambios
});

describe('resumirLugares', () => {
  const lugares = [
    lugar({ id: 'a', phone: '(01) 418-2200', open24: true }),
    lugar({ id: 'b', type: 'posta' }),
    lugar({ id: 'c', type: 'veterinaria', fuente: 'osm', phone: '999 888 777' })
  ];

  it('cuenta por fuente cuántos hay, con teléfono y 24 horas', () => {
    const { resumenFuentes } = resumirLugares(lugares, { renipress: '2026-11-30' });
    expect(resumenFuentes.renipress).toEqual({ total: 2, conTelefono: 1, atiende24: 1, fecha: '2026-11-30' });
    expect(resumenFuentes.osm).toEqual({ total: 1, conTelefono: 1, atiende24: 0, fecha: null });
  });

  it('cuenta por tipo y no inventa tipos que no hay', () => {
    const { resumenTipos } = resumirLugares(lugares);
    expect(resumenTipos.hospital).toEqual({ total: 1, conTelefono: 1, atiende24: 1 });
    expect(resumenTipos.posta).toEqual({ total: 1, conTelefono: 0, atiende24: 0 });
    expect(resumenTipos.comisaria).toBeUndefined();
  });
});

describe('porcentaje', () => {
  it('redondea al entero y no divide entre cero', () => {
    expect(porcentaje(112, 1028)).toBe(11);
    expect(porcentaje(0, 0)).toBe(0);
  });
});

describe('fechaLegible', () => {
  it('pasa la fecha ISO al formato local', () => {
    expect(fechaLegible('2026-11-30')).toBe('30/11/2026');
    expect(fechaLegible('2026-12-14T15:26:06.543Z')).toBe('14/12/2026');
  });
});

describe('diaEnLima', () => {
  it('usa el día de Lima, no el de UTC', () => {
    expect(diaEnLima('2026-12-15T02:00:00.000Z')).toBe('14/12/2026');
    expect(diaEnLima('2026-12-14T15:26:06.543Z')).toBe('14/12/2026');
  });
});
