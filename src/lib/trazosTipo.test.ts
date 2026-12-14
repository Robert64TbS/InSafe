import { describe, expect, it } from 'vitest';
import { TRAZOS_TIPO, trazoCirculo, trazoRectangulo } from './trazosTipo';

describe('trazoCirculo', () => {
  it('dibuja el círculo con dos arcos desde el borde izquierdo', () => {
    expect(trazoCirculo(11, 4, 2)).toBe('M9 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0');
  });
});

describe('trazoRectangulo', () => {
  it('cierra el contorno y vuelve al punto de partida', () => {
    const d = trazoRectangulo(2, 6, 20, 14, 2);
    expect(d.startsWith('M4 6h16')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
  });

  it('no deja que el radio supere la mitad del lado', () => {
    expect(trazoRectangulo(0, 0, 4, 4, 10)).toBe(trazoRectangulo(0, 0, 4, 4, 2));
  });
});

describe('TRAZOS_TIPO', () => {
  it('tiene al menos un trazo por tipo, cada uno empezando con un movimiento', () => {
    for (const trazos of Object.values(TRAZOS_TIPO)) {
      expect(trazos.length).toBeGreaterThan(0);
      for (const d of trazos) expect(d).toMatch(/^M/);
    }
  });
});
