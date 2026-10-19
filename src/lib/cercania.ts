import { RADIO_CERCA_KM } from './celdas';
import { hav } from './format';
import type { LatLon, NearPlace, Place } from './types';

/** Lugares dentro del radio, del más cercano al más lejano. Sin duplicados (un lugar puede venir de dos celdas). */
export function ordenarPorDistancia(pos: LatLon, lugares: Place[], radioKm = RADIO_CERCA_KM): NearPlace[] {
  const vistos = new Set<string>();
  const out: NearPlace[] = [];
  for (const p of lugares) {
    if (vistos.has(p.id)) continue;
    vistos.add(p.id);
    const d = hav(pos, p);
    if (d <= radioKm) out.push({ ...p, d });
  }
  return out.sort((a, b) => a.d - b.d);
}
