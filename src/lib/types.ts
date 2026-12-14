export type PlaceType =
  | 'hospital'
  | 'clinica'
  | 'policlinico'
  | 'posta'
  | 'bomberos'
  | 'comisaria'
  | 'veterinaria'
  | 'ambulancia';

export interface LatLon {
  lat: number;
  lon: number;
}

/** De dónde viene un lugar. "ejemplo" son datos generados para la versión de prueba. */
export type FuenteDato = 'ejemplo' | 'renipress' | 'osm' | 'pnp' | 'cgbvp' | 'registro';

export interface Place extends LatLon {
  /** "<slug del departamento>-<código>": el prefijo dice qué archivo de departamento lo contiene. */
  id: string;
  type: PlaceType;
  name: string;
  open24: boolean;
  dept: string;
  city: string;
  address: string;
  phone: string;
  /** Fecha de la última verificación (dd/mm/aaaa), o "" si nunca se verificó. */
  verified: string;
  fuente: FuenteDato;
  /** Sanidad de las FF. AA., de la PNP o del INPE: atiende sobre todo a su personal. */
  soloPersonal?: true;
  /** La fuente comparte estas coordenadas con varios lugares: probablemente es el centro de la ciudad. */
  ubicacionAproximada?: true;
}

export interface NearPlace extends Place {
  d: number;
}

/** Índice de los datos publicados (public/datos/indice.json). */
export interface IndiceDatos {
  version: 1;
  /** Fecha ISO de generación. */
  generado: string;
  /** Tamaño de celda en grados (ver lib/celdas.ts). */
  tamCelda: number;
  departamentos: { slug: string; nombre: string; total: number }[];
  /** Celdas que tienen al menos un lugar; las demás no existen como archivo. */
  celdas: string[];
  /** Fuentes de los lugares publicados. Falta en índices anteriores: se tratan como de ejemplo. */
  fuentes?: FuenteDato[];
  /** Lugares publicados de cada tipo. Un tipo sin lugares no aparece. Falta en índices anteriores. */
  tipos?: Partial<Record<PlaceType, number>>;
}

/** Contenido de public/datos/departamentos/<slug>.json y public/datos/celdas/<clave>.json. */
export interface ArchivoLugares {
  lugares: Place[];
}
