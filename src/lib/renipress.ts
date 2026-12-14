/**
 * Convierte el registro RENIPRESS de SUSALUD (CSV mensual de datosabiertos.gob.pe) al formato
 * Place de InSafe. Solo se quedan los establecimientos activos a los que se puede acudir o llamar
 * en una emergencia (postas, centros de salud, policlínicos, hospitales, clínicas, institutos y
 * servicios de ambulancia) con coordenadas dentro del Perú.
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
  | 'TIPO_ESTABLECIMIENTO'
  | 'CATEGORIA'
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
  'TIPO_ESTABLECIMIENTO',
  'CATEGORIA',
  'DEPARTAMENTO',
  'DISTRITO',
  'DIRECCION',
  'TELEFONO',
  'HORARIO',
  'ESTADO',
  'NORTE',
  'ESTE'
];

/** "fuera-de-alcance": consultorios, odontología, laboratorios, ópticas…: no son lugares para una emergencia. */
export type MotivoDescarte = 'no-activo' | 'fuera-de-alcance' | 'sin-coordenadas' | 'departamento-desconocido';

export type ResultadoFila = { lugar: Place } | { descarte: MotivoDescarte };

type TipoProvisional = PlaceType | 'hospital-o-clinica';

/** Tipo de InSafe según la clasificación; la institución (privada o no) separa hospital de clínica. */
const TIPO_POR_CLASIFICACION: Record<string, TipoProvisional> = {
  'PUESTOS DE SALUD O POSTAS DE SALUD': 'posta',
  'CENTROS DE SALUD O CENTROS MEDICOS': 'policlinico',
  POLICLINICOS: 'policlinico',
  'CENTROS DE SALUD CON CAMAS DE INTERNAMIENTO': 'hospital',
  'HOSPITALES O CLINICAS DE ATENCION GENERAL': 'hospital-o-clinica',
  'HOSPITALES O CLINICAS DE ATENCION ESPECIALIZADA': 'hospital-o-clinica',
  'INSTITUTOS DE SALUD ESPECIALIZADOS': 'hospital-o-clinica',
  'SERVICIO DE TRASLADO DE PACIENTES': 'ambulancia',
  'ATENCION PRE HOSPITALARIA': 'ambulancia'
};

/**
 * Tipo según la categoría del MINSA (NTS 021-MINSA): I-1 e I-2 puestos de salud, I-3 centros de
 * salud y policlínicos, I-4 centros con internamiento, II y III hospitales, clínicas e institutos.
 */
export function tipoPorCategoria(categoria: string): TipoProvisional | null {
  const c = categoria.trim().toUpperCase();
  if (c === 'I-1' || c === 'I-2') return 'posta';
  if (c === 'I-3') return 'policlinico';
  if (c === 'I-4') return 'hospital';
  if (/^III?-(1|2|E)$/.test(c)) return 'hospital-o-clinica';
  return null;
}

/** Orden de preferencia cuando la clasificación trae varias separadas por comas. */
const PRIORIDAD: PlaceType[] = ['hospital', 'clinica', 'policlinico', 'posta', 'ambulancia'];

/** Nombres que delatan un consultorio, aunque la clasificación venga vacía. */
const NOMBRE_DE_CONSULTORIO = /CONSULTORIO|CONSULTURIO|DENT|ODONT|OPTIC|LABORATORIO/;

/**
 * Nombres de lugares que no atienden emergencias aunque su clasificación sea de hospital o instituto:
 * medicina legal (la morgue), centros de imágenes, laboratorios y bancos de sangre. Se descartan siempre.
 */
const NOMBRE_SIN_EMERGENCIA = /MEDICINA LEGAL|CIENCIAS FORENSES|IMAGENES|DIAGNOSTICO POR IMAGEN|RESONANCIA MAGNETICA|TOMOGRAFIA|LABORATORIO|BANCO DE SANGRE/;

type DatosTipo = Pick<FilaRenipress, 'CLASIFICACION' | 'INSTITUCION' | 'CATEGORIA' | 'TIPO_ESTABLECIMIENTO' | 'NOMBRE'>;

/**
 * Tipo de InSafe de un registro, o null si no es un lugar para una emergencia.
 * Primero se usa la clasificación. La categoría del MINSA solo rescata dos casos, porque los
 * consultorios también son I-1 a I-3: la clasificación vacía en un establecimiento de salud que
 * no se llama consultorio, y los centros médicos especializados de nivel II o III.
 */
export function tipoRenipress(f: DatosTipo): PlaceType | null {
  if (NOMBRE_SIN_EMERGENCIA.test(normalize(f.NOMBRE).toUpperCase())) return null;
  const partes = f.CLASIFICACION.split(',').map((c) => c.trim().toUpperCase()).filter(Boolean);
  const provisionales: TipoProvisional[] = partes.map((c) => TIPO_POR_CLASIFICACION[c]).filter((t) => t !== undefined);

  if (provisionales.length === 0) {
    const porCategoria = tipoPorCategoria(f.CATEGORIA);
    const vacia = partes.length === 0;
    const esEstablecimiento = f.TIPO_ESTABLECIMIENTO.trim().toUpperCase().startsWith('ESTABLECIMIENTO DE SALUD');
    if (vacia && esEstablecimiento && !NOMBRE_DE_CONSULTORIO.test(f.NOMBRE.toUpperCase()) && porCategoria) {
      provisionales.push(porCategoria);
    } else if (partes.includes('CENTROS MEDICOS ESPECIALIZADOS') && porCategoria === 'hospital-o-clinica') {
      provisionales.push(porCategoria);
    }
  }

  const privado = f.INSTITUCION.trim().toUpperCase() === 'PRIVADO';
  const tipos = provisionales.map((t) => (t === 'hospital-o-clinica' ? (privado ? 'clinica' : 'hospital') : t));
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
const SIGLAS = new Set(['MINSA', 'SAMU', 'SISOL', 'PNP', 'FAP', 'INPE', 'CLAS', 'SAC', 'S.A.C.', 'EIRL', 'E.I.R.L.', 'SRL', 'S.R.L.', 'S/N', 'EP', 'IPRESS', 'DIRESA']);
const ROMANO = /^(I{1,3}|IV|V|VI{0,3}|IX|X{1,3})$/;

/**
 * Tildes que la fuente suele omitir (escribe todo en mayúsculas y sin tildes). Solo palabras que en
 * español siempre llevan tilde, para no cambiar el sentido de ninguna.
 */
const CON_TILDE: Record<string, string> = Object.fromEntries(
  [
    'Pediátricas', 'Pediátrico', 'Pediátrica', 'Neurológicas', 'Neurológico', 'Oftalmología', 'Oftalmológico', 'Psiquiátrico',
    'Quirúrgico', 'Quirúrgica', 'Médico', 'Médica', 'Médicas', 'Médicos', 'Clínica', 'Clínicas', 'Policlínico', 'Policlínica',
    'Imágenes', 'Diagnóstico', 'Atención', 'Odontológico', 'Oncológico', 'Cardiológico', 'Traumatológico', 'Ginecológico', 'Técnico',
    'Región', 'Nación', 'Perú', 'Bartolomé', 'Hipólito', 'Leguía', 'Belén', 'Rímac', 'Camaná', 'Huánuco',
    'Junín', 'Apurímac', 'Áncash', 'Martín', 'José', 'María', 'Jesús', 'Ramón', 'Simón', 'Andrés', 'Tomás', 'Nicolás',
    'Sebastián', 'Agustín', 'Julián', 'Cristóbal', 'Jirón', 'Kilómetro', 'Ávila', 'Pérez', 'González', 'Rodríguez',
    'Fernández', 'Sánchez', 'Gutiérrez', 'Hernández', 'Martínez', 'Ramírez', 'Velásquez', 'Vásquez', 'Díaz', 'Chávez',
    'Álvarez', 'Cáceres', 'Bolívar', 'Túpac', 'Mariátegui'
  ].map((p) => [normalize(p), p])
);

/** Letra tras la que empieza una palabra con mayúscula: inicio, guion, apóstrofo, paréntesis o comillas. */
const INICIO_PALABRA = /(^|[-–'(“"«])(\p{L})/gu;

function palabraTitulo(p: string, primera: boolean): string {
  if (SIGLAS.has(p) || ROMANO.test(p) || /^([A-ZÑ]\.){2,}$/.test(p) || /\d/.test(p)) return p;
  // Signos pegados a la palabra ("–ESSALUD", "\"AUGUSTO"): se miran aparte para reconocer siglas y tildes.
  const [, antes, nucleo, despues] = /^([^\p{L}]*)(.*?)([^\p{L}.]*)$/u.exec(p) ?? ['', '', p, ''];
  if (nucleo !== p && nucleo) return antes + palabraTitulo(nucleo, primera && !antes) + despues;
  if (p === 'ESSALUD') return 'EsSalud';
  const min = p.toLocaleLowerCase('es-PE');
  if (!primera && MINUSCULAS.has(min)) return min;
  const tilde = CON_TILDE[normalize(min)];
  if (tilde) return tilde;
  return min.replace(INICIO_PALABRA, (_, a: string, b: string) => a + b.toLocaleUpperCase('es-PE'));
}

/** "HOSPITAL HIPOLITO UNANUE DE TACNA" → "Hospital Hipólito Unanue de Tacna". Respeta siglas y números romanos. */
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
  const type = tipoRenipress(f);
  if (!type) return { descarte: 'fuera-de-alcance' };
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
