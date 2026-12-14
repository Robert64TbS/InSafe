import { celdasAlrededor, celdasEnRectangulo, type Rectangulo } from './celdas';
import type { ArchivoDistritos, Distrito } from './distritos';
import type { ArchivoLugares, IndiceDatos, LatLon, Place } from './types';

/**
 * Lectura de los datos publicados en /datos (archivos estáticos generados por scripts/).
 * Solo se usa en el navegador. Cada archivo se pide una vez por visita: las promesas quedan en caché.
 */
const BASE = '/datos';

export type TipoErrorDatos = 'sin-conexion' | 'no-encontrado' | 'servidor';

export class ErrorDatos extends Error {
  constructor(
    public tipo: TipoErrorDatos,
    mensaje: string
  ) {
    super(mensaje);
    this.name = 'ErrorDatos';
  }
}

const cache = new Map<string, Promise<unknown>>();

async function pedir<T>(ruta: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + ruta);
  } catch {
    throw new ErrorDatos('sin-conexion', `No se pudo descargar ${ruta}`);
  }
  if (res.status === 404) throw new ErrorDatos('no-encontrado', `No existe ${ruta}`);
  if (!res.ok) throw new ErrorDatos('servidor', `Error ${res.status} al descargar ${ruta}`);
  return (await res.json()) as T;
}

function conCache<T>(ruta: string): Promise<T> {
  const enCache = cache.get(ruta);
  if (enCache) return enCache as Promise<T>;
  const p = pedir<T>(ruta);
  cache.set(ruta, p);
  // Un fallo no queda guardado: "Reintentar" vuelve a pedir el archivo.
  p.catch(() => cache.delete(ruta));
  return p;
}

export const cargarIndice = () => conCache<IndiceDatos>('/indice.json');

/** Centro de cada distrito (para elegir la zona sin GPS). Se descarga solo cuando hace falta. */
export const cargarDistritos = async (): Promise<Distrito[]> => (await conCache<ArchivoDistritos>('/distritos.json')).distritos;

export async function cargarDepartamento(slug: string): Promise<Place[]> {
  return (await conCache<ArchivoLugares>(`/departamentos/${slug}.json`)).lugares;
}

export async function cargarTodo(): Promise<Place[]> {
  const indice = await cargarIndice();
  const partes = await Promise.all(indice.departamentos.map((d) => cargarDepartamento(d.slug)));
  return partes.flat();
}

/** Lugares de las celdas alrededor de `pos`. Las celdas sin lugares no existen y no se piden. */
export async function cargarAlrededor(pos: LatLon, radioKm?: number): Promise<Place[]> {
  const indice = await cargarIndice();
  return cargarCeldas(indice, celdasAlrededor(pos, radioKm, indice.tamCelda));
}

/** Lugares de las celdas que toca la zona (la parte visible del mapa). Pueden quedar algunos fuera: se filtran después. */
export async function cargarEnZona(zona: Rectangulo): Promise<Place[]> {
  const indice = await cargarIndice();
  return cargarCeldas(indice, celdasEnRectangulo(zona, indice.tamCelda));
}

async function cargarCeldas(indice: IndiceDatos, claves: string[]): Promise<Place[]> {
  const existentes = new Set(indice.celdas);
  const partes = await Promise.all(claves.filter((c) => existentes.has(c)).map((c) => conCache<ArchivoLugares>(`/celdas/${c}.json`)));
  return partes.flatMap((p) => p.lugares);
}
