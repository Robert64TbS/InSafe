/**
 * Convierte el registro RENIPRESS de SUSALUD (CSV mensual de datosabiertos.gob.pe) al formato
 * Place de InSafe. Solo se quedan los establecimientos activos que atienden a pacientes
 * (postas, centros de salud, policlínicos, hospitales, clínicas e institutos) con coordenadas
 * dentro del Perú.
 */
import { ALL_DEPTS } from '@/data/content';
import { normalize } from './format';
import { idLugar } from './ids';
import { normalizarTelefono } from './telefono';
import type { Place, PlaceType } from './types';

/** Columnas que se leen. Ojo: en el CSV, NORTE es la latitud y ESTE la longitud. */
export type FilaRenipress = Record<
  | 'INSTITUCION'
  | 'COD_IPRESS'
  | 'NOMBRE'
  | 'CLASIFICACION'
  | 'DEPARTAMENTO'
  | 'DISTRITO'
  | 'DIRECCION'
  | 'TELEFONO'
  | 'HORARIO'
  | 'ESTADO'
  | 'NORTE'
  | 'ESTE',
  string
>;

export const COLUMNAS_RENIPRESS: (keyof FilaRenipress)[] = [
  'INSTITUCION',
  'COD_IPRESS',
  'NOMBRE',
  'CLASIFICACION',
  'DEPARTAMENTO',
  'DISTRITO',
  'DIRECCION',
  'TELEFONO',
  'HORARIO',
  'ESTADO',
  'NORTE',
  'ESTE'
];

export type MotivoDescarte = 'no-activo' | 'no-atiende-pacientes' | 'sin-coordenadas' | 'departamento-desconocido';

export type ResultadoFila = { lugar: Place } | { descarte: MotivoDescarte };

/** Tipo de InSafe según la clasificación; el valor "privado" separa hospital de clínica. */
const TIPO_POR_CLASIFICACION: Record<string, PlaceType | 'hospital-o-clinica'> = {
  'PUESTOS DE SALUD O POSTAS DE SALUD': 'posta',
  'CENTROS DE SALUD O CENTROS MEDICOS': 'policlinico',
  POLICLINICOS: 'policlinico',
  'CENTROS DE SALUD CON CAMAS DE INTERNAMIENTO': 'hospital',
  'HOSPITALES O CLINICAS DE ATENCION GENERAL': 'hospital-o-clinica',
  'HOSPITALES O CLINICAS DE ATENCION ESPECIALIZADA': 'hospital-o-clinica',
  'INSTITUTOS DE SALUD ESPECIALIZADOS': 'hospital-o-clinica'
};

/** Orden de preferencia cuando la clasificación trae varias separadas por comas. */
const PRIORIDAD: PlaceType[] = ['hospital', 'clinica', 'policlinico', 'posta'];

export function tipoRenipress(clasificacion: string, institucion: string): PlaceType | null {
  const tipos = clasificacion
    .split(',')
    .map((c) => TIPO_POR_CLASIFICACION[c.trim().toUpperCase()])
    .filter((t) => t !== undefined)
    .map((t) => (t === 'hospital-o-clinica' ? (institucion.trim().toUpperCase() === 'PRIVADO' ? 'clinica' : 'hospital') : t));
  if (tipos.length === 0) return null;
  return PRIORIDAD.find((t) => tipos.includes(t)) ?? null;
}

/**
 * true solo si el horario dice explícitamente que atiende las 24 horas
 * ("24 HORAS", "24HRS", "00:00 - 24:00"). Cualquier otro horario no se usa: en RENIPRESS suele ser
 * el de consulta externa, no el de emergencia.
 */
export function es24Horas(horario: string): boolean {
  const h = normalize(horario).replace(/\s+/g, ' ').trim();
  return /\b24 ?(:00 ?)?h/.test(h) || /\blas 24\b/.test(h) || /^24$/.test(h) || /^0?0:00 ?- ?24:00$/.test(h);
}

const SANIDADES = /SANIDAD|INPE/;

const MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en', 'a', 'o', 'u', 'con', 'para', 'por']);
const SIGLAS = new Set(['MINSA', 'PNP', 'FAP', 'INPE', 'CLAS', 'SAC', 'S.A.C.', 'EIRL', 'E.I.R.L.', 'SRL', 'S.R.L.', 'S/N', 'EP', 'IPRESS', 'DIRESA']);
const ROMANO = /^(I{1,3}|IV|V|VI{0,3}|IX|X{1,3})$/;

function palabraTitulo(p: string, primera: boolean): string {
  if (SIGLAS.has(p) || ROMANO.test(p) || /^([A-ZÑ]\.){2,}$/.test(p) || /\d/.test(p)) return p;
  if (p === 'ESSALUD') return 'EsSalud';
  const min = p.toLocaleLowerCase('es-PE');
  if (!primera && MINUSCULAS.has(min)) return min;
  return min.replace(/(^|[-'(])(\p{L})/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase('es-PE'));
}

/** "HOSPITAL HIPOLITO UNANUE DE TACNA" → "Hospital Hipolito Unanue de Tacna". Respeta siglas y números romanos. */
export function enTitulo(texto: string): string {
  return texto
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p, i) => palabraTitulo(p.toLocaleUpperCase('es-PE'), i === 0))
    .join(' ');
}

const DEPARTAMENTOS = new Map(ALL_DEPTS.map((d) => [normalize(d), d]));

const numero = (s: string) => (s.trim() === '' ? NaN : Number(s.replace(',', '.')));
const dentroDelPeru = (lat: number, lon: number) => lat >= -18.5 && lat <= 0.1 && lon >= -81.5 && lon <= -68.5;

export function convertirFila(f: FilaRenipress): ResultadoFila {
  if (f.ESTADO.trim().toUpperCase() !== 'ACTIVO') return { descarte: 'no-activo' };
  const type = tipoRenipress(f.CLASIFICACION, f.INSTITUCION);
  if (!type) return { descarte: 'no-atiende-pacientes' };
  const lat = numero(f.NORTE);
  const lon = numero(f.ESTE);
  if (!dentroDelPeru(lat, lon)) return { descarte: 'sin-coordenadas' };
  const dept = DEPARTAMENTOS.get(normalize(f.DEPARTAMENTO).trim());
  if (!dept) return { descarte: 'departamento-desconocido' };

  const lugar: Place = {
    id: idLugar(dept, f.COD_IPRESS.trim()),
    type,
    name: enTitulo(f.NOMBRE),
    open24: es24Horas(f.HORARIO),
    dept,
    city: enTitulo(f.DISTRITO),
    address: enTitulo(f.DIRECCION),
    phone: normalizarTelefono(f.TELEFONO, dept),
    lat,
    lon,
    verified: '',
    fuente: 'renipress'
  };
  if (SANIDADES.test(f.INSTITUCION.toUpperCase())) lugar.soloPersonal = true;
  return { lugar };
}

/** Lugares que comparten exactamente las mismas coordenadas a partir de este número. */
export const MIN_REPETIDAS = 3;

/**
 * Marca con ubicacionAproximada los lugares cuyas coordenadas (redondeadas a ~1 m) se repiten en
 * MIN_REPETIDAS o más registros: suele ser el centro de la ciudad puesto a falta del dato real.
 * Devuelve los lugares marcados.
 */
export function marcarUbicacionesRepetidas(lugares: Place[]): Place[] {
  const clave = (p: Place) => `${p.lat.toFixed(5)},${p.lon.toFixed(5)}`;
  const cuenta = new Map<string, number>();
  for (const p of lugares) cuenta.set(clave(p), (cuenta.get(clave(p)) ?? 0) + 1);
  const marcados = lugares.filter((p) => (cuenta.get(clave(p)) ?? 0) >= MIN_REPETIDAS);
  for (const p of marcados) p.ubicacionAproximada = true;
  return marcados;
}
