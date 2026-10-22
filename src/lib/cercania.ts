import { RADIO_CERCA_KM, type Rectangulo } from './celdas';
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

/**
 * Lugares dentro de la zona, del más cercano al centro de la zona al más lejano. Sin duplicados.
 * `d` sigue siendo la distancia desde `usuario`: es la que importa para llegar.
 */
export function lugaresEnZona(zona: Rectangulo, usuario: LatLon, lugares: Place[]): NearPlace[] {
  const centro = { lat: (zona.sur + zona.norte) / 2, lon: (zona.oeste + zona.este) / 2 };
  const vistos = new Set<string>();
  const out: { p: NearPlace; dCentro: number }[] = [];
  for (const p of lugares) {
    if (vistos.has(p.id)) continue;
    vistos.add(p.id);
    if (p.lat < zona.sur || p.lat > zona.norte || p.lon < zona.oeste || p.lon > zona.este) continue;
    out.push({ p: { ...p, d: hav(usuario, p) }, dCentro: hav(centro, p) });
  }
  return out.sort((a, b) => a.dCentro - b.dCentro).map((x) => x.p);
}
