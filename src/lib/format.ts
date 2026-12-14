import type { LatLon } from "./types";

export function hav(a: LatLon, b: LatLon): number {
  const R = 6371,
    rr = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rr,
    dLon = (b.lon - a.lon) * rr;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rr) * Math.cos(b.lat * rr) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const fmt = (d: number): string =>
  d < 1
    ? Math.round(d * 100) * 10 + " m"
    : d.toFixed(1).replace(".", ",") + " km";

/**
 * Números grandes al estilo de la RAE: con espacio fino cada tres cifras desde las cinco ("13 228") y sin
 * separador en las de cuatro ("1500"). El punto o la coma se confundirían con la coma decimal de "1,2 km".
 */
export const miles = (n: number): string => {
  const s = String(Math.round(n));
  return s.replace(/^-/, '').length < 5 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
};

/**
 * Abre Google Maps con el lugar marcado, no con la ruta: quien está apurado ve primero dónde queda, y el botón
 * "Indicaciones" de Google está a un toque. Por coordenadas y no por nombre, para que no muestre otro local
 * con un nombre parecido. Solo viajan las coordenadas del lugar, nunca las de la persona.
 */
export const urlEnMapa = (p: LatLon): string =>
  `https://www.google.com/maps/search/?api=1&query=${p.lat.toFixed(5)},${p.lon.toFixed(5)}`;

/** Abre la ruta en Waze (muy usado en Lima para manejar). */
export const wazeUrl = (p: LatLon): string => `https://waze.com/ul?ll=${p.lat.toFixed(5)},${p.lon.toFixed(5)}&navigate=yes`;

export const telOf = (p: string): string => "tel:" + p.replace(/[^0-9]/g, "");

/**
 * La distancia es en línea recta; por calles suele ser un tercio más larga. Los minutos son una estimación
 * (a pie 4,8 km/h; en auto 18 km/h, tráfico de ciudad) y se muestran como "aprox.".
 */
export const FACTOR_DESVIO = 1.35;
export const walkMin = (d: number) => Math.max(1, Math.round((d * FACTOR_DESVIO * 1000) / 80));
export const carMin = (d: number) => Math.max(1, Math.round((d * FACTOR_DESVIO * 1000) / 300));

/** Minúsculas y sin tildes, para búsquedas que no distingan acentos. */
export const normalize = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
