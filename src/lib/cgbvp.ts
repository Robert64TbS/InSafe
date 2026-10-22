/**
 * Convierte las compañías de bomberos del CGBVP al formato Place de InSafe.
 *
 * - Datos de contacto (nombre, dirección, teléfonos): API del portal del CGBVP
 *   (portal.bomberosperu.gob.pe/api/Comandancia y /api/Compania/{comandancia}). No trae coordenadas.
 * - Coordenadas: estaciones `amenity=fire_station` de OpenStreetMap (licencia ODbL), unidas por el
 *   número de compañía, que es único en todo el país.
 *
 * Una compañía sin coordenadas no se publica: se informa para ubicarla a mano.
 */
import { ALL_DEPTS } from '@/data/content';
import { hav, normalize } from './format';
import { idLugar } from './ids';
import { normalizarTelefono } from './telefono';
import type { LatLon, Place } from './types';

/** Comandancia tal como la da la API. */
export interface ComandanciaCgbvp {
  codidenest: string;
  nombre: string;
}

/** Compañía tal como la da la API, con el nombre de su comandancia añadido al descargarla. */
export interface CompaniaCgbvp {
  codidenest: string;
  nombre: string;
  direccion: string;
  telefonos: string;
  comandancia: string;
}

/** Elemento de Overpass: un nodo trae lat/lon; una vía o relación, `center` (con `out center`). */
export interface ElementoOsm {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: LatLon;
  tags?: Record<string, string>;
}

export interface EstacionOsm extends LatLon {
  /** "node/123", para buscarla en openstreetmap.org. */
  ref: string;
  nombre: string;
}

export type MotivoFalta = 'sin-numero' | 'sin-ubicacion-osm' | 'ubicacion-ambigua' | 'departamento-desconocido';

export type ResultadoCompania = { lugar: Place } | { falta: MotivoFalta };

/**
 * Número de compañía en un nombre: "Roma Nº2", "Bagua Nº 97", "N° 222", "Nro. 76", "N 15", "B-221".
 * Exige el prefijo: un número suelto puede ser parte de la dirección.
 */
export function numeroCompania(nombre: string): number | null {
  const m = /(?:\bN(?:ro)?\s*[º°o]?\.?|\bB-?)\s*(\d{1,3})\b/i.exec(nombre);
  return m ? Number(m[1]) : null;
}

/** Compañías que su comandancia atiende en otro departamento (la comandancia no siempre coincide). */
const DEPARTAMENTO_POR_NUMERO: Record<number, string> = {
  17: 'Pasco', // Salvadora Cosmopolita, en Cerro de Pasco, de la comandancia Huánuco
  47: 'Pasco', // Oxapampa, de la comandancia Junín Oriente
  204: 'Pasco', // Villa Rica, de la comandancia Junín Oriente
  85: 'Loreto' // Yurimaguas, de la comandancia San Martín
};

/** "XXIV Comandancia Departamental Lima Sur" → "Lima"; "X … Junin Centro" → "Junín". */
export function departamentoDeComandancia(comandancia: string): string | null {
  const resto = normalize(comandancia.replace(/^.*departamental\s*-?\s*/i, ''))
    .replace(/\s+(centro|oriente|sur|norte|este)$/, '')
    .trim();
  return ALL_DEPTS.find((d) => normalize(d) === resto) ?? null;
}

/** "Roma Nº2" → "Compañía de Bomberos Roma N.° 2". Quita el número repetido ("Trabuco Nº Nº180"). */
export function nombreCompania(nombre: string, numero: number): string {
  const sinNumero = nombre
    .replace(/\s*\bN(?:ro)?\.?\s*[º°]\s*\d{0,3}/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return `Compañía de Bomberos ${sinNumero} N.° ${numero}`;
}

/** Distrito o ciudad al final de la dirección ("Jr. Junin No. 560 - Cercado de Lima"), o "" si no lo hay. */
export function ciudadDeDireccion(direccion: string): string {
  const partes = direccion.split(/\s+-\s*/);
  const ultima = partes.length > 1 ? partes[partes.length - 1].trim() : '';
  return ultima && ultima.length <= 40 && !/\d/.test(ultima) ? ultima : '';
}

export function estacionesDeOverpass(elementos: ElementoOsm[]): EstacionOsm[] {
  const out: EstacionOsm[] = [];
  for (const e of elementos) {
    const pos = e.lat !== undefined && e.lon !== undefined ? { lat: e.lat, lon: e.lon } : e.center;
    if (pos) out.push({ ...pos, ref: `${e.type}/${e.id}`, nombre: e.tags?.name ?? '' });
  }
  return out;
}

/** Estaciones de OSM por número de compañía. Las que no tienen número en el nombre no se pueden unir. */
export function indexarEstaciones(estaciones: EstacionOsm[]): Map<number, EstacionOsm[]> {
  const indice = new Map<number, EstacionOsm[]>();
  for (const e of estaciones) {
    const n = numeroCompania(e.nombre);
    if (n === null) continue;
    const grupo = indice.get(n);
    if (grupo) grupo.push(e);
    else indice.set(n, [e]);
  }
  return indice;
}

/** Dos estaciones con el mismo número a más de esta distancia: no se sabe cuál es la buena. */
const MAX_KM_MISMO_NUMERO = 0.5;

/** Palabras que no distinguen una compañía de otra. */
const PALABRAS_COMUNES = new Set(['compania', 'bomberos', 'bombero', 'estacion', 'salvadora', 'salvador']);
const palabras = (s: string) =>
  normalize(s)
    .split(/[^a-z]+/)
    .filter((p) => p.length >= 4 && !PALABRAS_COMUNES.has(p));

/**
 * Coordenadas para un número: la estación de OSM, o el motivo por el que no se pueden usar.
 * `nombre` (el de la API) desempata cuando OSM tiene dos estaciones lejanas con el mismo número.
 */
export function ubicarCompania(numero: number, indice: Map<number, EstacionOsm[]>, nombre = ''): LatLon | MotivoFalta {
  let candidatas = indice.get(numero);
  if (!candidatas) return 'sin-ubicacion-osm';
  if (candidatas.some((c) => hav(c, candidatas![0]) > MAX_KM_MISMO_NUMERO)) {
    // Se queda la única cuyo nombre comparte una palabra con el de la API ("Callao Nº 15" para "Callao Nº15").
    const claves = palabras(nombre);
    const conNombre = candidatas.filter((c) => palabras(c.nombre).some((p) => claves.includes(p)));
    if (conNombre.length !== 1) return 'ubicacion-ambigua';
    candidatas = conNombre;
  }
  // Repetidas y juntas (el edificio y un punto, por ejemplo): vale la primera.
  return { lat: candidatas[0].lat, lon: candidatas[0].lon };
}

export function convertirCompania(c: CompaniaCgbvp, indice: Map<number, EstacionOsm[]>): ResultadoCompania {
  const numero = numeroCompania(c.nombre);
  if (numero === null) return { falta: 'sin-numero' };
  const dept = DEPARTAMENTO_POR_NUMERO[numero] ?? departamentoDeComandancia(c.comandancia);
  if (!dept) return { falta: 'departamento-desconocido' };
  const pos = ubicarCompania(numero, indice, c.nombre);
  if (typeof pos === 'string') return { falta: pos };

  const direccion = c.direccion.replace(/\s+/g, ' ').trim();
  return {
    lugar: {
      id: idLugar(dept, `b${numero}`),
      type: 'bomberos',
      name: nombreCompania(c.nombre, numero),
      // La API no dice el horario de atención: no se inventa (ver docs/problemas-datos.md).
      open24: false,
      dept,
      city: ciudadDeDireccion(direccion),
      address: direccion,
      phone: normalizarTelefono(c.telefonos ?? '', dept),
      lat: pos.lat,
      lon: pos.lon,
      verified: '',
      fuente: 'cgbvp'
    }
  };
}
