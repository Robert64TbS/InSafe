/**
 * Convierte las comisarías de la PNP al formato Place de InSafe.
 *
 * - Comisarías básicas y de Familia: servicio ArcGIS del MININTER ("Ubica tu Comisaría",
 *   seguridadciudadana.mininter.gob.pe/…/policia_nacional_peru/MapServer, capas 5 y 7). Trae nombre,
 *   ubicación y coordenadas, pero no dirección ni teléfono.
 * - Teléfonos: estaciones `amenity=police` de OpenStreetMap (ODbL) que estén casi en el mismo punto.
 *
 * Fuente que hay que citar: "MININTER – PNP, Equipo Especial de Gestión del PP 0030", con la fecha.
 */
import { ALL_DEPTS } from '@/data/content';
import { hav, normalize } from './format';
import { idLugar } from './ids';
import { normalizarTelefono } from './telefono';
import type { LatLon, Place } from './types';

/** Punto de una capa ArcGIS pedida con outSR=4326: x es la longitud e y la latitud. */
interface GeometriaArcgis {
  x: number;
  y: number;
}

/** Capa 5, "Comisarias Basicas" (solo los campos que se usan). */
export interface ComisariaBasica {
  attributes: { departamento: string; distrito: string; comisaria: string; cod_cpnp: string | null; cod_uni: string | null };
  geometry: GeometriaArcgis | null;
}

/** Capa 7, "Comisarias Familia". */
export interface ComisariaFamilia {
  attributes: { nombdep: string; nombdist: string; comisaria_familia: string; cod_uni: string | null };
  geometry: GeometriaArcgis | null;
}

/** Estación de policía de OSM con teléfono. */
export interface TelefonoOsm extends LatLon {
  nombre: string;
  telefono: string;
}

export type MotivoDescarte = 'sin-coordenadas' | 'sin-codigo' | 'departamento-desconocido';

export type ResultadoComisaria = { lugar: Place } | { descarte: MotivoDescarte };

/** "SAN MARTIN" → "San Martín", con los nombres de ALL_DEPTS. */
export function departamentoPnp(nombre: string): string | null {
  const n = normalize(nombre).trim();
  return ALL_DEPTS.find((d) => normalize(d) === n) ?? null;
}

const MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en', 'a']);

/** Al inicio de un texto que va detrás de otro, solo estas siguen en minúscula ("… de Familia", pero "… La Legua"). */
const MINUSCULAS_AL_INICIO = new Set(['de', 'del']);

/**
 * "UNIDAD VECINAL MIRONES ALTO" → "Unidad Vecinal Mirones Alto"; "21 DE ABRIL" → "21 de Abril". Sin tocar tildes.
 * Con `enMedio`, el texto va detrás de otro: "de" y "del" iniciales quedan en minúscula.
 */
export function capitalizar(texto: string, enMedio = false): string {
  return texto
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((p, i) => ((i > 0 ? MINUSCULAS : enMedio ? MINUSCULAS_AL_INICIO : null)?.has(p) ? p : p.replace(/(^|[-(/])(\p{L})/gu, (_, sep: string, l: string) => sep + l.toUpperCase())))
    .join(' ');
}

/** "CPNP 21 DE ABRIL" → "Comisaría PNP 21 de Abril"; "CPNP DE FAMILIA IQUITOS" → "Comisaría PNP de Familia Iquitos". */
export function nombreComisaria(nombre: string): string {
  const resto = capitalizar(nombre.replace(/^\s*C\.?\s*P\.?\s*N\.?\s*P\.?\s*/i, ''), true);
  return `Comisaría PNP ${resto}`;
}

/** No son comisarías aunque OSM las marque como policía. */
const NO_ES_COMISARIA = /serenazgo|municipal|turis|tourist|naval|antidrog|fiscal|bomber|penal|penitenci/i;

/** Hasta esta distancia, la estación de OSM es la misma comisaría: casi todas coinciden a pocos metros. */
const MAX_KM_TELEFONO = 0.05;

export function telefonosDeOverpass(elementos: { lat?: number; lon?: number; center?: LatLon; tags?: Record<string, string> }[]): TelefonoOsm[] {
  const out: TelefonoOsm[] = [];
  for (const e of elementos) {
    const pos = e.lat !== undefined && e.lon !== undefined ? { lat: e.lat, lon: e.lon } : e.center;
    const telefono = e.tags?.phone ?? e.tags?.['contact:phone'] ?? '';
    const nombre = e.tags?.name ?? '';
    if (pos && telefono && !NO_ES_COMISARIA.test(nombre)) out.push({ ...pos, nombre, telefono });
  }
  return out;
}

/** Teléfono de la estación de OSM más cercana a `pos`, si está a menos de 50 m; "" si no hay. */
export function telefonoCercano(pos: LatLon, telefonos: TelefonoOsm[]): string {
  let mejor: TelefonoOsm | null = null;
  let distancia = MAX_KM_TELEFONO;
  for (const t of telefonos) {
    const d = hav(pos, t);
    if (d <= distancia) {
      mejor = t;
      distancia = d;
    }
  }
  return mejor?.telefono ?? '';
}

interface Comun {
  codigo: string | null;
  nombre: string;
  departamento: string;
  distrito: string;
  geometry: GeometriaArcgis | null;
}

function convertir(c: Comun, telefonos: TelefonoOsm[]): ResultadoComisaria {
  if (!c.geometry || !Number.isFinite(c.geometry.x) || !Number.isFinite(c.geometry.y)) return { descarte: 'sin-coordenadas' };
  if (!c.codigo) return { descarte: 'sin-codigo' };
  const dept = departamentoPnp(c.departamento);
  if (!dept) return { descarte: 'departamento-desconocido' };
  const pos = { lat: c.geometry.y, lon: c.geometry.x };
  return {
    lugar: {
      id: idLugar(dept, c.codigo),
      type: 'comisaria',
      name: nombreComisaria(c.nombre),
      // La fuente no dice el horario: no se inventa (ver docs/problemas-datos.md).
      open24: false,
      dept,
      city: capitalizar(c.distrito),
      address: '',
      phone: normalizarTelefono(telefonoCercano(pos, telefonos), dept),
      ...pos,
      verified: '',
      fuente: 'pnp'
    }
  };
}

/** Básicas: el id usa el código de comisaría ("lima-c1234"). */
export function convertirBasica(c: ComisariaBasica, telefonos: TelefonoOsm[]): ResultadoComisaria {
  const a = c.attributes;
  return convertir({ codigo: a.cod_cpnp?.trim() ? `c${a.cod_cpnp.trim()}` : null, nombre: a.comisaria, departamento: a.departamento, distrito: a.distrito, geometry: c.geometry }, telefonos);
}

/** De Familia: no tienen código de comisaría; el id usa el código de unidad ("lima-f224490"). */
export function convertirFamilia(c: ComisariaFamilia, telefonos: TelefonoOsm[]): ResultadoComisaria {
  const a = c.attributes;
  return convertir({ codigo: a.cod_uni?.trim() ? `f${a.cod_uni.trim()}` : null, nombre: a.comisaria_familia, departamento: a.nombdep, distrito: a.nombdist, geometry: c.geometry }, telefonos);
}
