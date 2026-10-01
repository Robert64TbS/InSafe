import { SEGUROS, SERVICIOS, SHOW_DATA_NOTICE, TYPES } from '@/data/content';
import { fmt, hav, routeUrl, telOf } from './format';
import type { Place } from './types';

export interface Detail {
  place: Place;
  typeLabel: string;
  seguros: string[];
  tel: string;
  route: string;
  rows: { k: string; v: string }[];
}

export function buildDetail(p: Place): Detail {
  return {
    place: p,
    typeLabel: TYPES[p.type],
    seguros: SEGUROS[p.type],
    tel: telOf(p.phone),
    route: routeUrl(p),
    rows: [
      { k: 'Dirección', v: p.address },
      { k: 'Ubicación', v: `${p.city}, ${p.dept}` },
      { k: 'Horario', v: p.open24 ? 'Lunes a domingo, 24 horas' : 'Lunes a sábado, 8:00 a. m. – 8:00 p. m.' },
      { k: 'Teléfono', v: p.phone },
      { k: 'Servicios', v: SERVICIOS[p.type] },
      // Mientras los datos sean de ejemplo no hay verificación real que mostrar.
      { k: 'Verificado', v: SHOW_DATA_NOTICE ? 'Sin verificar (dato de ejemplo)' : p.verified }
    ]
  };
}

export interface NearbyItem {
  name: string;
  typeLabel: string;
  dist: string;
  href: string;
}

export function nearbyOf(p: Place, pool: Place[]): NearbyItem[] {
  return pool
    .filter((x) => x.id !== p.id)
    .map((x) => ({ ...x, dd: hav(p, x) }))
    .sort((a, b) => a.dd - b.dd)
    .slice(0, 4)
    .map((x) => ({ name: x.name, typeLabel: TYPES[x.type], dist: fmt(x.dd), href: '/institucion/' + x.id }));
}
