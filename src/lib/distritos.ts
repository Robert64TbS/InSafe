/**
 * Distritos para elegir la ubicación a mano cuando no hay GPS, y para decir "cerca de qué distrito"
 * estás. Se calculan al publicar a partir de los propios lugares (no hace falta otra fuente): el
 * centro de un distrito es la mediana de las coordenadas de sus lugares, que aguanta bien los pocos
 * mal ubicados.
 */
import { hav, normalize } from './format';
import type { LatLon, Place } from './types';

export interface Distrito extends LatLon {
  nombre: string;
  dept: string;
}

/** Contenido de public/datos/distritos.json. */
export interface ArchivoDistritos {
  distritos: Distrito[];
}

function mediana(valores: number[]): number {
  const v = [...valores].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

const redondear = (n: number) => Math.round(n * 1e4) / 1e4;

/** Un distrito por par departamento + distrito, con al menos `minLugares` lugares bien ubicados. */
export function calcularDistritos(lugares: Place[], minLugares = 1): Distrito[] {
  const grupos = new Map<string, { nombre: string; dept: string; lat: number[]; lon: number[] }>();
  for (const p of lugares) {
    // Los lugares con coordenadas repetidas (centro de la ciudad) no dicen dónde está el distrito.
    if (!p.city.trim() || p.ubicacionAproximada) continue;
    const clave = `${p.dept}|${normalize(p.city)}`;
    const g = grupos.get(clave) ?? { nombre: p.city.trim(), dept: p.dept, lat: [], lon: [] };
    g.lat.push(p.lat);
    g.lon.push(p.lon);
    grupos.set(clave, g);
  }
  return [...grupos.values()]
    .filter((g) => g.lat.length >= minLugares)
    .map((g) => ({ nombre: g.nombre, dept: g.dept, lat: redondear(mediana(g.lat)), lon: redondear(mediana(g.lon)) }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.dept.localeCompare(b.dept, 'es'));
}

/**
 * Distritos cuyo nombre (o "distrito, departamento") contiene lo escrito, sin distinguir tildes.
 * Primero los que empiezan por el texto.
 */
export function buscarDistritos(distritos: Distrito[], texto: string, max = 8): Distrito[] {
  const q = normalize(texto).trim().replace(/\s+/g, ' ');
  if (!q) return [];
  const conNombre = distritos.map((d) => ({ d, n: normalize(d.nombre), completo: normalize(`${d.nombre}, ${d.dept}`) }));
  const empiezan = conNombre.filter((x) => x.n.startsWith(q));
  const contienen = conNombre.filter((x) => !x.n.startsWith(q) && x.completo.includes(q));
  return [...empiezan, ...contienen].slice(0, max).map((x) => x.d);
}

/** Distrito cuyo centro está más cerca de `pos`, o null si no hay ninguno a menos de `maxKm`. */
export function distritoMasCercano(distritos: Distrito[], pos: LatLon, maxKm = 15): Distrito | null {
  let mejor: Distrito | null = null;
  let dMejor = Infinity;
  for (const d of distritos) {
    const dist = hav(pos, d);
    if (dist < dMejor) {
      dMejor = dist;
      mejor = d;
    }
  }
  return dMejor <= maxKm ? mejor : null;
}
