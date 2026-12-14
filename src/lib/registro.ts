/**
 * Lugares cargados a mano (datos-fuentes/registro/*.json): los que ninguna fuente pública trae bien,
 * como las veterinarias 24 h de Lima, revisados en la web de cada institución.
 *
 * Cada archivo guarda, además de los campos de Place, de dónde salió cada dato y en qué estado
 * quedó la revisión. Solo se publican los revisados (`confirmado` u `oficial`) que ya tienen
 * coordenadas confiables: se completan con `npm run datos:geocodificar`, nunca a ojo, y las que no
 * llegaron al número de puerta esperan a que alguien revise el punto y quite `revisarUbicacion`.
 */
import { departamentoDeId, slugDepartamento } from './ids';
import type { Place } from './types';

/**
 * - confirmado: la web de la institución y otra fuente coinciden.
 * - oficial: sacado de la web de la institución, sin segunda fuente que coincida.
 * - sin_verificar: solo aparece en directorios o artículos; no se publica.
 */
export type EstadoRegistro = 'confirmado' | 'oficial' | 'sin_verificar';

export interface FuenteRegistro {
  url: string;
  /** Qué dato se tomó de ahí. */
  dato: string;
  /** dd/mm/aaaa */
  fecha: string;
}

export interface LugarRegistro extends Omit<Place, 'lat' | 'lon' | 'fuente'> {
  /** null mientras no se geocodifique. */
  lat: number | null;
  lon: number | null;
  fuente?: 'registro';
  estado: EstadoRegistro;
  fuentes: FuenteRegistro[];
  notas?: string;
  /** Otros números que publica la institución. InSafe muestra solo `phone`. */
  telefonosExtra?: string[];
  /** La geocodificación no llegó al número de puerta: no se publica hasta revisar el punto y quitar esta marca. */
  revisarUbicacion?: true;
}

export interface ArchivoRegistro {
  lugares: LugarRegistro[];
}

export interface ResultadoRegistro {
  lugares: Place[];
  /** Ids revisados que aún no tienen coordenadas. */
  sinUbicacion: string[];
  /** Ids con coordenadas por revisar (`revisarUbicacion`). */
  porRevisar: string[];
  /** Ids que se dejan fuera por no estar revisados. */
  sinVerificar: string[];
}

const PUBLICABLES: ReadonlySet<EstadoRegistro> = new Set(['confirmado', 'oficial']);

/** Convierte los lugares del registro al formato publicado. Falla si un id no calza con su departamento. */
export function lugaresDeRegistro(entrada: LugarRegistro[]): ResultadoRegistro {
  const lugares: Place[] = [];
  const sinUbicacion: string[] = [];
  const sinVerificar: string[] = [];
  const porRevisar: string[] = [];
  const vistos = new Set<string>();
  for (const l of entrada) {
    if (departamentoDeId(l.id) !== slugDepartamento(l.dept)) {
      throw new Error(`registro: el id "${l.id}" debe empezar con "${slugDepartamento(l.dept)}-" (departamento ${l.dept}).`);
    }
    if (vistos.has(l.id)) throw new Error(`registro: el id "${l.id}" está repetido.`);
    vistos.add(l.id);
    if (!PUBLICABLES.has(l.estado)) {
      sinVerificar.push(l.id);
      continue;
    }
    if (l.lat === null || l.lon === null) {
      sinUbicacion.push(l.id);
      continue;
    }
    if (l.revisarUbicacion) {
      porRevisar.push(l.id);
      continue;
    }
    lugares.push({
      id: l.id,
      type: l.type,
      name: l.name,
      open24: l.open24,
      dept: l.dept,
      city: l.city,
      address: l.address,
      phone: l.phone,
      lat: l.lat,
      lon: l.lon,
      verified: l.verified,
      fuente: 'registro'
    });
  }
  return { lugares, sinUbicacion, porRevisar, sinVerificar };
}

/** Texto para buscar el lugar en Nominatim: dirección, distrito, departamento y país. */
export function textoParaGeocodificar(l: Pick<LugarRegistro, 'address' | 'city' | 'dept'>): string {
  return [l.address, l.city, l.dept, 'Perú'].filter((p) => p.trim()).join(', ');
}
