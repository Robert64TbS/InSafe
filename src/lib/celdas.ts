import type { LatLon } from './types';

/**
 * Los lugares se publican partidos en celdas de una cuadrícula de latitud/longitud,
 * para que el teléfono descargue solo los de su zona. 0,25° son unos 28 km en el Perú.
 */
export const TAM_CELDA = 0.25;

/** Radio de búsqueda de "Cerca de ti", en km. */
export const RADIO_CERCA_KM = 25;

const KM_POR_GRADO_LAT = 110.574;

export function claveCelda(lat: number, lon: number, tam = TAM_CELDA): string {
  return `${Math.floor(lat / tam)}_${Math.floor(lon / tam)}`;
}

/** Todas las celdas que toca el cuadrado de lado 2·radio alrededor de `pos`. */
export function celdasAlrededor(pos: LatLon, radioKm = RADIO_CERCA_KM, tam = TAM_CELDA): string[] {
  const dLat = radioKm / KM_POR_GRADO_LAT;
  const dLon = radioKm / (111.32 * Math.max(Math.cos((pos.lat * Math.PI) / 180), 0.01));
  const filaMin = Math.floor((pos.lat - dLat) / tam);
  const filaMax = Math.floor((pos.lat + dLat) / tam);
  const colMin = Math.floor((pos.lon - dLon) / tam);
  const colMax = Math.floor((pos.lon + dLon) / tam);
  const claves: string[] = [];
  for (let f = filaMin; f <= filaMax; f++) {
    for (let c = colMin; c <= colMax; c++) claves.push(`${f}_${c}`);
  }
  return claves;
}

/** Rectángulo de latitud/longitud, como la zona visible del mapa. */
export interface Rectangulo {
  sur: number;
  oeste: number;
  norte: number;
  este: number;
}

/** Todas las celdas que toca el rectángulo. */
export function celdasEnRectangulo(r: Rectangulo, tam = TAM_CELDA): string[] {
  const claves: string[] = [];
  for (let f = Math.floor(r.sur / tam); f <= Math.floor(r.norte / tam); f++) {
    for (let c = Math.floor(r.oeste / tam); c <= Math.floor(r.este / tam); c++) claves.push(`${f}_${c}`);
  }
  return claves;
}
