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

export const routeUrl = (p: LatLon): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${p.lat.toFixed(5)},${p.lon.toFixed(5)}`;

export const telOf = (p: string): string => "tel:" + p.replace(/[^0-9]/g, "");

export const walkMin = (d: number) => Math.max(1, Math.round((d * 1000) / 80));
export const carMin = (d: number) => Math.max(1, Math.round((d * 1000) / 300));

/** Minúsculas y sin tildes, para búsquedas que no distingan acentos. */
export const normalize = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
