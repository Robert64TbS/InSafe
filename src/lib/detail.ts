import { FUENTES_DATOS, TYPES } from '@/data/content';
import { fmt, hav, telOf, urlEnMapa } from './format';
import { hrefFicha } from './ids';
import type { Place, PlaceType } from './types';

export interface Detail {
  place: Place;
  typeLabel: string;
  /** Enlace tel: del lugar, o "" si la fuente no trae un teléfono usable. */
  tel: string;
  /** Google Maps con el lugar marcado. */
  enMapa: string;
  /**
   * Número nacional que se ofrece si el lugar no tiene teléfono: el que atiende ese tipo de emergencia.
   * null para las veterinarias: no hay un número nacional para mascotas.
   */
  alternativa: NumeroNacional | null;
  /** Filas de datos. `clave` marca las que la ficha completa (la fuente lleva fecha y enlace). */
  rows: { k: string; v: string; clave?: 'fuente' }[];
}

export interface NumeroNacional {
  numero: string;
  quien: string;
}

/**
 * 105 para la policía, 116 para los bomberos y el 106 del SAMU para los lugares de salud.
 * Las veterinarias no tienen uno: el 106 es para personas y ofrecerlo con una mascota confunde.
 */
export function numeroAlternativo(type: PlaceType): NumeroNacional | null {
  if (type === 'veterinaria') return null;
  if (type === 'comisaria') return { numero: '105', quien: 'Central de emergencias de la PNP' };
  if (type === 'bomberos') return { numero: '116', quien: 'Central de emergencias de los bomberos' };
  return { numero: '106', quien: 'ambulancia SAMU' };
}

/**
 * De dónde sale el lugar, para la fila "Fuente". Dice también cuando un dato viene de otra fuente:
 * la ubicación de los bomberos y el teléfono de las comisarías salen de OpenStreetMap.
 */
export function textoFuente(p: Pick<Place, 'fuente' | 'phone'>): string {
  const nombre = FUENTES_DATOS[p.fuente].nombre;
  if (p.fuente === 'cgbvp') return `${nombre}; ubicación de OpenStreetMap`;
  if (p.fuente === 'pnp' && p.phone) return `${nombre}; teléfono de OpenStreetMap`;
  return nombre;
}

/** "Distrito, Departamento", o solo el departamento: algunas fuentes (CGBVP, OSM) no traen el distrito. */
export function textoUbicacion(p: Pick<Place, 'city' | 'dept'>): string {
  return [p.city, p.dept].map((t) => t.trim()).filter(Boolean).join(', ');
}

// Solo datos que trae la fuente: ni seguros ni servicios, que ninguna fuente publica todavía.
export function buildDetail(p: Place): Detail {
  return {
    place: p,
    typeLabel: TYPES[p.type],
    tel: p.phone ? telOf(p.phone) : '',
    enMapa: urlEnMapa(p),
    alternativa: numeroAlternativo(p.type),
    rows: [
      // Las comisarías del MININTER no traen dirección.
      { k: 'Dirección', v: p.address || 'Sin dirección registrada' },
      { k: 'Ubicación', v: textoUbicacion(p) },
      // No se inventa un horario: si no atiende 24 horas, el dato real aún no lo tenemos.
      { k: 'Horario', v: p.open24 ? 'Lunes a domingo, 24 horas' : 'Sin horario registrado. Llama antes de ir.' },
      { k: 'Teléfono', v: p.phone || 'Sin teléfono registrado' },
      { k: 'Fuente', v: textoFuente(p), clave: 'fuente' },
      { k: 'Verificado', v: p.fuente === 'ejemplo' ? 'Sin verificar (dato de ejemplo)' : p.verified || 'Sin verificar' }
    ]
  };
}

export interface NearbyItem {
  id: string;
  type: PlaceType;
  lat: number;
  lon: number;
  name: string;
  typeLabel: string;
  dist: string;
  href: string;
}

/** Los 4 lugares más cercanos a `p`, del más cercano al más lejano. Llevan posición y tipo para el mapa de la ficha. */
export function nearbyOf(p: Place, pool: Place[]): NearbyItem[] {
  return pool
    .filter((x) => x.id !== p.id)
    .map((x) => ({ ...x, dd: hav(p, x) }))
    .sort((a, b) => a.dd - b.dd)
    .slice(0, 4)
    .map((x) => ({ id: x.id, type: x.type, lat: x.lat, lon: x.lon, name: x.name, typeLabel: TYPES[x.type], dist: fmt(x.dd), href: hrefFicha(x.id) }));
}
