import { describe, expect, it } from 'vitest';
import type { ElementoOsm } from './cgbvp';
import { abre24Horas, veterinariasDeOverpass } from './veterinariasOsm';

const area = (iso: string): ElementoOsm => ({ type: 'area', id: 1, tags: { 'ISO3166-2': iso } });
const vet = (id: number, tags: Record<string, string>, pos: Partial<ElementoOsm> = { lat: -12.0, lon: -77.0 }): ElementoOsm => ({
  type: 'node',
  id,
  tags: { amenity: 'veterinary', ...tags },
  ...pos
});

describe('veterinariasDeOverpass', () => {
  it('asigna el departamento del área que viene antes', () => {
    const { lugares } = veterinariasDeOverpass([
      area('PE-LMA'),
      vet(1, { name: 'Clínica Veterinaria Los Olivos', phone: '+51 1 5281234', 'addr:street': 'Av. Carlos Izaguirre', 'addr:housenumber': '120', opening_hours: '24/7' }),
      area('PE-ARE'),
      vet(2, { name: 'VETERINARIA SAN FRANCISCO' }, { center: { lat: -16.4, lon: -71.5 } })
    ]);
    expect(lugares).toHaveLength(2);
    expect(lugares[0]).toMatchObject({
      id: 'lima-osmn1',
      type: 'veterinaria',
      dept: 'Lima',
      address: 'Av. Carlos Izaguirre 120',
      open24: true,
      fuente: 'osm'
    });
    expect(lugares[0].phone).not.toBe('');
    expect(lugares[1]).toMatchObject({ id: 'arequipa-osmn2', name: 'Veterinaria San Francisco', dept: 'Arequipa', lat: -16.4, open24: false });
  });

  it('descarta los que no tienen nombre o caen fuera de un departamento, y no repite', () => {
    const r = veterinariasDeOverpass([vet(1, { name: 'Sin área' }), area('PE-LIM'), vet(2, {}), vet(3, { name: 'A' }), area('PE-LMA'), vet(3, { name: 'A' })]);
    expect(r.lugares.map((p) => p.id)).toEqual(['lima-osmn3']);
    expect(r.descartados).toBe(2);
  });
});

describe('abre24Horas', () => {
  it('solo reconoce 24/7', () => {
    expect(abre24Horas('24/7')).toBe(true);
    expect(abre24Horas('Mo-Su 00:00-24:00')).toBe(false);
    expect(abre24Horas(undefined)).toBe(false);
  });
});
