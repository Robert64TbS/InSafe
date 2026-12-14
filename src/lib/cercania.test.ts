import { describe, expect, it } from 'vitest';
import { lugaresEnZona, ordenarPorDistancia } from './cercania';
import { generarDirectorioEjemplo } from './directorioEjemplo';
import { carMin, fmt, hav, miles, walkMin } from './format';
import { departamentoDeId, slugDepartamento } from './ids';
import type { Place } from './types';

const POS = { lat: -12.0464, lon: -77.0428 };
const enKm = (id: string, kmNorte: number): Place => ({
  id,
  type: 'veterinaria',
  name: id,
  open24: false,
  dept: 'Lima',
  city: 'Lima',
  address: '',
  phone: '',
  verified: '',
  fuente: 'ejemplo',
  lat: POS.lat + kmNorte / 110.574,
  lon: POS.lon
});

describe('hav y fmt', () => {
  it('mide distancias en km y las escribe al estilo peruano', () => {
    expect(hav(POS, POS)).toBe(0);
    expect(hav({ lat: 0, lon: 0 }, { lat: 1, lon: 0 })).toBeCloseTo(111.19, 1);
    expect(fmt(0.39)).toBe('390 m');
    expect(fmt(1.53)).toBe('1,5 km');
  });

  it('agrupa las cifras grandes con espacio fino', () => {
    expect(miles(13228)).toBe('13\u202f228');
    expect(miles(1500)).toBe('1500');
    expect(miles(1234567)).toBe('1\u202f234\u202f567');
  });

  it('estima los minutos por calles, no en línea recta', () => {
    // 1 km en línea recta ≈ 1,35 km por calles: 17 min a pie (80 m/min) y 5 en auto (300 m/min).
    expect(walkMin(1)).toBe(17);
    expect(carMin(1)).toBe(5);
    expect(walkMin(0.01)).toBe(1);
  });
});

describe('ordenarPorDistancia', () => {
  it('ordena del más cercano al más lejano y descarta lo que queda fuera del radio', () => {
    const r = ordenarPorDistancia(POS, [enKm('lejos', 30), enKm('medio', 5), enKm('cerca', 1)], 25);
    expect(r.map((p) => p.id)).toEqual(['cerca', 'medio']);
    expect(r[0].d).toBeCloseTo(1, 1);
  });

  it('no repite un lugar que llega desde dos celdas', () => {
    const p = enKm('repetido', 2);
    expect(ordenarPorDistancia(POS, [p, p])).toHaveLength(1);
  });
});

describe('lugaresEnZona', () => {
  // Zona de unos 20 km de alto, centrada 50 km al norte del usuario.
  const grados = 1 / 110.574;
  const zona = { sur: POS.lat + 40 * grados, norte: POS.lat + 60 * grados, oeste: POS.lon - 0.1, este: POS.lon + 0.1 };

  it('deja solo los de la zona, ordenados desde su centro, sin duplicados', () => {
    const lugares = [enKm('lejos-del-centro', 42), enKm('centro', 50), enKm('fuera', 70), enKm('cerca-del-usuario', 1), enKm('centro', 50)];
    expect(lugaresEnZona(zona, POS, lugares).map((p) => p.id)).toEqual(['centro', 'lejos-del-centro']);
  });

  it('mide la distancia desde el usuario, no desde el centro de la zona', () => {
    const [p] = lugaresEnZona(zona, POS, [enKm('centro', 50)]);
    expect(p.d).toBeCloseTo(50, 0);
  });
});

describe('datos de ejemplo', () => {
  it('cada id es único y apunta al archivo de su departamento (la ficha depende de esto)', () => {
    const lugares = generarDirectorioEjemplo();
    expect(new Set(lugares.map((p) => p.id)).size).toBe(lugares.length);
    for (const p of lugares) expect(departamentoDeId(p.id), p.id).toBe(slugDepartamento(p.dept));
  });
});
