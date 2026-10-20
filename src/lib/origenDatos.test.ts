import { describe, expect, it } from 'vitest';
import { origenDatos } from './origenDatos';

describe('origenDatos', () => {
  it('es real solo si ninguna fuente es de ejemplo', () => {
    expect(origenDatos(['renipress'])).toBe('real');
    expect(origenDatos(['renipress', 'osm'])).toBe('real');
    expect(origenDatos(['renipress', 'ejemplo'])).toBe('ejemplo');
  });

  it('sin dato de fuentes asume ejemplo', () => {
    expect(origenDatos(undefined)).toBe('ejemplo');
    expect(origenDatos([])).toBe('ejemplo');
  });
});
