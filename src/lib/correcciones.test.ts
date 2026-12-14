import { describe, expect, it } from 'vitest';
import { aplicarCorrecciones } from './correcciones';
import type { Place } from './types';

const lugar = (id: string, cambios: Partial<Place> = {}): Place => ({
  id,
  type: 'hospital',
  name: 'Hospital de prueba',
  open24: false,
  dept: 'Lima',
  city: 'Lima',
  address: 'Av. Siempre Viva 123',
  phone: '(01) 418-2200',
  lat: -12.05,
  lon: -77.03,
  verified: '',
  fuente: 'renipress',
  ...cambios
});

describe('aplicarCorrecciones', () => {
  it('cambia solo los campos indicados', () => {
    const { lugares } = aplicarCorrecciones([lugar('lima-1'), lugar('lima-2')], [{ id: 'lima-1', motivo: 'Confirmado por teléfono', open24: true }]);
    expect(lugares[0]).toMatchObject({ id: 'lima-1', open24: true, name: 'Hospital de prueba' });
    expect(lugares[1].open24).toBe(false);
  });

  it('oculta los lugares marcados', () => {
    const { lugares } = aplicarCorrecciones([lugar('lima-1'), lugar('lima-2')], [{ id: 'lima-2', motivo: 'No atiende emergencias', ocultar: true }]);
    expect(lugares.map((p) => p.id)).toEqual(['lima-1']);
  });

  it('informa las correcciones que no encuentran su lugar', () => {
    const { sinLugar } = aplicarCorrecciones([lugar('lima-1')], [{ id: 'lima-9', motivo: 'x', phone: '106' }]);
    expect(sinLugar.map((c) => c.id)).toEqual(['lima-9']);
  });

  it('no modifica los lugares originales', () => {
    const original = lugar('lima-1');
    aplicarCorrecciones([original], [{ id: 'lima-1', motivo: 'x', name: 'Otro' }]);
    expect(original.name).toBe('Hospital de prueba');
  });
});
