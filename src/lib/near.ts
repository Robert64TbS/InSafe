import { SAMPLE } from "@/data/content";
import { hav } from "./format";
import type { LatLon, NearPlace } from "./types";

/** Lugares de ejemplo generados alrededor de `pos`, ordenados por distancia. */
export function buildNear(pos: LatLon): NearPlace[] {
  const kmLat = 1 / 110.574,
    kmLon = 1 / (111.32 * Math.cos((pos.lat * Math.PI) / 180));
  return SAMPLE.map(([type, name, dx, dy, open24, phone, address], i) => {
    const lat = pos.lat + dy * kmLat,
      lon = pos.lon + dx * kmLon;
    return {
      id: "n" + i,
      type,
      name,
      open24,
      phone,
      address,
      lat,
      lon,
      d: hav(pos, { lat, lon }),
      dept: "Lima",
      city: "Lima",
      verified: "15/09/2026",
    };
  }).sort((a, b) => a.d - b.d);
}
