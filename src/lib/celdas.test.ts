import { describe, expect, it } from 'vitest';
import { celdasAlrededor, claveCelda, TAM_CELDA } from './celdas';

const LIMA = { lat: -12.0464, lon: -77.0428 };

describe('claveCelda', () => {
  it('ubica un punto en la celda que lo contiene, también con coordenadas negativas', () => {
    expect(claveCelda(LIMA.lat, LIMA.lon)).toBe('-49_-309');
    expect(claveCelda(0, 0)).toBe('0_0');
    expect(claveCelda(-0.01, -0.01)).toBe('-1_-1');
  });
});

describe('celdasAlrededor', () => {
  it('incluye la celda propia y no repite claves', () => {
    const claves = celdasAlrededor(LIMA, 25);
    expect(claves).toContain(claveCelda(LIMA.lat, LIMA.lon));
    expect(new Set(claves).size).toBe(claves.length);
  });

  it('cubre cualquier punto dentro del radio, en todas las direcciones', () => {
    const radioKm = 25;
    const claves = new Set(celdasAlrededor(LIMA, radioKm));
    const grados = radioKm / 111.32;
    for (const [dLat, dLon] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7]]) {
      const lat = LIMA.lat + dLat * grados * 0.99;
      const lon = LIMA.lon + (dLon * grados * 0.99) / Math.cos((LIMA.lat * Math.PI) / 180);
      expect(claves.has(claveCelda(lat, lon)), `${dLat},${dLon}`).toBe(true);
    }
  });

  it('con un radio menor que la celda pide como mucho 4 celdas', () => {
    expect(celdasAlrededor(LIMA, (TAM_CELDA * 111) / 4).length).toBeLessThanOrEqual(4);
  });
});
