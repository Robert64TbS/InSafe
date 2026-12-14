/**
 * Convierte las veterinarias de OpenStreetMap (`amenity=veterinary`) al formato Place de InSafe.
 *
 * La consulta a Overpass recorre los departamentos del Perú (áreas con `ISO3166-2` = "PE-…") e
 * imprime cada área seguida de sus veterinarias: así cada lugar llega con su departamento sin
 * tener que cruzar coordenadas con límites. Licencia ODbL: hay que citar "© colaboradores de OpenStreetMap".
 */
import type { ElementoOsm } from './cgbvp';
import { enTitulo } from './renipress';
import { idLugar } from './ids';
import { normalizarTelefono } from './telefono';
import type { Place } from './types';

/** Consulta de Overpass: cada departamento (área) y, debajo, sus veterinarias. */
export const CONSULTA_VETERINARIAS = `[out:json][timeout:180];
area["ISO3166-2"~"^PE-"]->.deps;
foreach.deps->.d(
  .d out tags;
  nwr["amenity"="veterinary"](area.d);
  out tags center;
);`;

/** Códigos ISO 3166-2:PE. Lima Metropolitana (LMA) y la región Lima (LIM) son el mismo departamento en InSafe. */
export const DEPARTAMENTO_POR_ISO: Record<string, string> = {
  'PE-AMA': 'Amazonas',
  'PE-ANC': 'Áncash',
  'PE-APU': 'Apurímac',
  'PE-ARE': 'Arequipa',
  'PE-AYA': 'Ayacucho',
  'PE-CAJ': 'Cajamarca',
  'PE-CAL': 'Callao',
  'PE-CUS': 'Cusco',
  'PE-HUV': 'Huancavelica',
  'PE-HUC': 'Huánuco',
  'PE-ICA': 'Ica',
  'PE-JUN': 'Junín',
  'PE-LAL': 'La Libertad',
  'PE-LAM': 'Lambayeque',
  'PE-LIM': 'Lima',
  'PE-LMA': 'Lima',
  'PE-LOR': 'Loreto',
  'PE-MDD': 'Madre de Dios',
  'PE-MOQ': 'Moquegua',
  'PE-PAS': 'Pasco',
  'PE-PIU': 'Piura',
  'PE-PUN': 'Puno',
  'PE-SAM': 'San Martín',
  'PE-TAC': 'Tacna',
  'PE-TUM': 'Tumbes',
  'PE-UCA': 'Ucayali'
};

/** true si el horario de OSM dice que abre siempre ("24/7"). Cualquier otro horario no se interpreta. */
export const abre24Horas = (opening?: string) => !!opening && /^\s*24\s*\/\s*7\s*$/.test(opening);

function direccion(t: Record<string, string>): string {
  if (t['addr:full']) return t['addr:full'];
  const calle = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' ');
  return calle;
}

export interface ResultadoVeterinarias {
  lugares: Place[];
  /** Elementos que no se publican: sin nombre, sin coordenadas o en un área que no es un departamento. */
  descartados: number;
}

/**
 * Recorre la salida de Overpass en orden: un elemento `area` fija el departamento de los que vienen
 * después. Un lugar que cae en dos áreas (Lima y Lima Metropolitana) se publica una sola vez.
 */
export function veterinariasDeOverpass(elementos: ElementoOsm[]): ResultadoVeterinarias {
  const lugares: Place[] = [];
  const vistos = new Set<string>();
  let dept: string | null = null;
  let descartados = 0;
  for (const e of elementos) {
    if (e.type === 'area') {
      dept = DEPARTAMENTO_POR_ISO[e.tags?.['ISO3166-2'] ?? ''] ?? null;
      continue;
    }
    const ref = `${e.type[0]}${e.id}`;
    if (vistos.has(ref)) continue;
    vistos.add(ref);
    const t = e.tags ?? {};
    const pos = e.lat !== undefined && e.lon !== undefined ? { lat: e.lat, lon: e.lon } : e.center;
    const nombre = (t.name ?? '').trim();
    if (!dept || !pos || !nombre) {
      descartados++;
      continue;
    }
    const telefono = t.phone ?? t['contact:phone'] ?? t['contact:mobile'] ?? '';
    lugares.push({
      id: idLugar(dept, `osm${ref}`),
      type: 'veterinaria',
      // Los nombres de OSM los escriben personas: solo se pasan a tipo título si vienen en mayúsculas.
      name: nombre === nombre.toUpperCase() ? enTitulo(nombre) : nombre,
      open24: abre24Horas(t.opening_hours),
      dept,
      city: t['addr:district'] ?? t['addr:city'] ?? '',
      address: direccion(t),
      phone: telefono ? normalizarTelefono(telefono, dept) : '',
      lat: pos.lat,
      lon: pos.lon,
      verified: '',
      fuente: 'osm'
    });
  }
  return { lugares, descartados };
}
