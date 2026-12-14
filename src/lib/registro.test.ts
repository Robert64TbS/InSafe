import { describe, expect, it } from 'vitest';
import { lugaresDeRegistro, textoParaGeocodificar, type LugarRegistro } from './registro';

const lugar = (id: string, cambios: Partial<LugarRegistro> = {}): LugarRegistro => ({
  id,
  type: 'veterinaria',
  name: 'Veterinaria de prueba',
  open24: true,
  dept: 'Lima',
  city: 'Santiago de Surco',
  address: 'Av. Siempre Viva 123',
  phone: '(01) 418-2200',
  lat: -12.1,
  lon: -77.0,
  verified: '',
  estado: 'oficial',
  fuentes: [{ url: 'https://ejemplo.pe', dato: 'dirección y teléfono', fecha: '14/12/2026' }],
  notas: 'Nota de trabajo',
  telefonosExtra: ['987 654 321'],
  ...cambios
});

describe('lugaresDeRegistro', () => {
  it('publica solo los revisados que tienen coordenadas, sin los campos de trabajo', () => {
    const r = lugaresDeRegistro([
      lugar('lima-vet1', { estado: 'confirmado' }),
      lugar('lima-vet2'),
      lugar('lima-vet3', { estado: 'sin_verificar' }),
      lugar('lima-vet4', { lat: null, lon: null }),
      lugar('lima-vet5', { revisarUbicacion: true })
    ]);
    expect(r.lugares.map((p) => p.id)).toEqual(['lima-vet1', 'lima-vet2']);
    expect(r.lugares[0]).toEqual({
      id: 'lima-vet1',
      type: 'veterinaria',
      name: 'Veterinaria de prueba',
      open24: true,
      dept: 'Lima',
      city: 'Santiago de Surco',
      address: 'Av. Siempre Viva 123',
      phone: '(01) 418-2200',
      lat: -12.1,
      lon: -77.0,
      verified: '',
      fuente: 'registro'
    });
    expect(r.sinVerificar).toEqual(['lima-vet3']);
    expect(r.sinUbicacion).toEqual(['lima-vet4']);
    expect(r.porRevisar).toEqual(['lima-vet5']);
  });

  it('falla si el id no empieza con el departamento', () => {
    expect(() => lugaresDeRegistro([lugar('callao-vet1')])).toThrow(/lima-/);
    expect(() => lugaresDeRegistro([lugar('lima-vet-24')])).toThrow();
  });

  it('falla si un id se repite', () => {
    expect(() => lugaresDeRegistro([lugar('lima-vet1'), lugar('lima-vet1')])).toThrow(/repetido/);
  });
});

describe('textoParaGeocodificar', () => {
  it('junta dirección, distrito, departamento y país, sin partes vacías', () => {
    expect(textoParaGeocodificar({ address: 'Av. Aviación 3001', city: 'San Borja', dept: 'Lima' })).toBe('Av. Aviación 3001, San Borja, Lima, Perú');
    expect(textoParaGeocodificar({ address: 'Av. Perú 3315', city: '', dept: 'Lima' })).toBe('Av. Perú 3315, Lima, Perú');
  });
});
