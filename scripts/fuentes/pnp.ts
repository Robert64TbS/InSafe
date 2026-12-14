/**
 * Comisarías básicas y de Familia de la PNP, con teléfonos de OpenStreetMap (ver src/lib/pnp.ts).
 *
 * El servidor del MININTER no responde fuera del Perú: el build de Vercel no puede descargarlo. Por eso
 * `npm run datos:comisarias` (corrido desde el Perú) guarda una copia reducida en datos-fuentes/pnp/,
 * que SÍ se sube al repositorio, y el build solo la lee. Para actualizar los datos: correr ese comando
 * y subir el archivo nuevo. Deja en datos-crudos/revision/ las descartadas y las que no tienen teléfono.
 *
 * Fuentes:
 * - Servicio ArcGIS del MININTER (el que usa "Ubica tu Comisaría"). Cita: "MININTER – PNP, Equipo
 *   Especial de Gestión del PP 0030", con la fecha de la descarga.
 * - Overpass (OpenStreetMap). Licencia ODbL: hay que citar "© colaboradores de OpenStreetMap".
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  convertirBasica,
  convertirFamilia,
  telefonosDeOverpass,
  type ComisariaBasica,
  type ComisariaFamilia,
  type MotivoDescarte,
  type ResultadoComisaria
} from '../../src/lib/pnp';
import type { LatLon, Place } from '../../src/lib/types';
import { celdaCsv, consultarOverpass, descargaMasReciente, pedirJson } from './red';
import type { CargaFuente } from '../publicar';

/** En el repositorio (no en datos-crudos/, que git ignora): el build no puede descargarla. */
const CARPETA_PNP = join(process.cwd(), 'datos-fuentes', 'pnp');
const CARPETA_REVISION = join(process.cwd(), 'datos-crudos', 'revision');

const SERVICIO = 'https://seguridadciudadana.mininter.gob.pe/arcgis/rest/services/servicios_ogc/policia_nacional_peru/MapServer';
const CAPA_BASICAS = 5;
const CAPA_FAMILIA = 7;
/** El servicio devuelve como mucho 1000 registros por pedido: se pide por páginas. */
const POR_PAGINA = 1000;

type ElementoOsm = { lat?: number; lon?: number; center?: LatLon; tags?: Record<string, string> };

/** Lo que se guarda en datos-crudos/pnp/comisarias-<fecha>.json. */
interface DescargaComisarias {
  fecha: string;
  basicas: ComisariaBasica[];
  familia: ComisariaFamilia[];
  osm: ElementoOsm[];
}

interface RespuestaArcgis<T> {
  features?: T[];
  exceededTransferLimit?: boolean;
  error?: { message: string };
}

/** Todos los registros de una capa, en coordenadas WGS84 (lat/lon). */
async function descargarCapa<T>(capa: number, campos: string[]): Promise<T[]> {
  const todos: T[] = [];
  for (let desde = 0; ; desde += POR_PAGINA) {
    const params = new URLSearchParams({
      where: '1=1',
      outFields: campos.join(','),
      outSR: '4326',
      orderByFields: 'objectid',
      resultOffset: String(desde),
      resultRecordCount: String(POR_PAGINA),
      f: 'json'
    });
    const r = await pedirJson<RespuestaArcgis<T>>(`${SERVICIO}/${capa}/query?${params}`);
    if (r.error || !Array.isArray(r.features)) {
      throw new Error(`La capa ${capa} del MININTER cambió o respondió con error: ${r.error?.message ?? 'sin features'}. Revisa el servicio antes de publicar.`);
    }
    todos.push(...r.features);
    if (!r.exceededTransferLimit && r.features.length < POR_PAGINA) return todos;
  }
}

function comprobarCampos(lista: { attributes: object }[], campos: string[], que: string) {
  const faltan = lista.length ? campos.filter((c) => !(c in lista[0].attributes)) : campos;
  if (lista.length === 0 || faltan.length > 0) throw new Error(`La capa de ${que} del MININTER cambió de forma. Faltan: ${faltan.join(', ') || 'datos'}.`);
}

const CAMPOS_BASICAS = ['departamento', 'distrito', 'comisaria', 'cod_cpnp', 'cod_uni'];
const CAMPOS_FAMILIA = ['nombdep', 'nombdist', 'comisaria_familia', 'cod_uni'];

/** De OSM solo hacen falta las estaciones con teléfono, y de ellas posición, nombre y teléfono. */
function reducirOsm(elementos: ElementoOsm[]): ElementoOsm[] {
  return elementos
    .filter((e) => e.tags?.phone || e.tags?.['contact:phone'])
    .map((e) => {
      const tags: Record<string, string> = {};
      for (const k of ['name', 'phone', 'contact:phone']) if (e.tags?.[k]) tags[k] = e.tags[k];
      return e.lat !== undefined ? { lat: e.lat, lon: e.lon, tags } : { center: e.center, tags };
    });
}

/** Un registro por línea: el archivo se sube a git y así los cambios entre descargas se leen en el diff. */
const lineas = (lista: unknown[]) => `[\n${lista.map((x) => JSON.stringify(x)).join(',\n')}\n]`;

/**
 * Descarga las dos capas y las estaciones de policía de OSM y deja una copia reducida en
 * datos-fuentes/pnp/ (borra las anteriores). Devuelve la ruta.
 */
export async function descargarComisarias(): Promise<string> {
  const basicas = await descargarCapa<ComisariaBasica>(CAPA_BASICAS, CAMPOS_BASICAS);
  comprobarCampos(basicas, CAMPOS_BASICAS, 'comisarías básicas');
  const familia = await descargarCapa<ComisariaFamilia>(CAPA_FAMILIA, CAMPOS_FAMILIA);
  comprobarCampos(familia, CAMPOS_FAMILIA, 'comisarías de Familia');
  const osm = reducirOsm(await consultarOverpass<ElementoOsm>('police'));

  const fecha = new Date().toISOString().slice(0, 10);
  mkdirSync(CARPETA_PNP, { recursive: true });
  for (const viejo of readdirSync(CARPETA_PNP)) if (/^comisarias-.*\.json$/.test(viejo)) rmSync(join(CARPETA_PNP, viejo));
  const ruta = join(CARPETA_PNP, `comisarias-${fecha}.json`);
  writeFileSync(
    ruta,
    `{"fecha":${JSON.stringify(fecha)},\n"basicas":${lineas(basicas)},\n"familia":${lineas(familia)},\n"osm":${lineas(osm)}}\n`
  );
  console.log(`Descargado: ${basicas.length} comisarías básicas, ${familia.length} de Familia, ${osm.length} estaciones de OSM con teléfono → ${ruta}`);
  console.log('Sube este archivo al repositorio: el build de Vercel no puede descargarlo.');
  return ruta;
}

const MOTIVOS: Record<MotivoDescarte, string> = {
  'sin-coordenadas': 'sin coordenadas',
  'sin-codigo': 'sin código',
  'departamento-desconocido': 'departamento desconocido'
};

function escribirRevision(fecha: string, descartes: { nombre: string; motivo: MotivoDescarte }[], sinTelefono: Place[]) {
  const filas = [
    ...descartes.map((d) => ['', d.nombre, '', '', `descartada: ${MOTIVOS[d.motivo]}`]),
    ...sinTelefono.map((p) => [p.id, p.name, p.dept, p.city, 'sin teléfono (no hay una estación con teléfono en OSM a menos de 50 m)'])
  ].map((f) => f.map(celdaCsv).join(';'));
  mkdirSync(CARPETA_REVISION, { recursive: true });
  const ruta = join(CARPETA_REVISION, `pnp-${fecha}.csv`);
  writeFileSync(ruta, '﻿' + ['id;nombre;departamento;distrito;motivo', ...filas].join('\r\n'));
  return ruta;
}

export async function cargarComisarias(): Promise<CargaFuente> {
  let ruta = descargaMasReciente(CARPETA_PNP, 'comisarias');
  if (!ruta) {
    console.log(`No hay ninguna copia en ${CARPETA_PNP}: descargando del MININTER y de OpenStreetMap…`);
    try {
      ruta = await descargarComisarias();
    } catch (e) {
      throw new Error(
        `${e instanceof Error ? e.message : e}\nEl servidor del MININTER solo responde desde el Perú. Corre \`npm run datos:comisarias\` en tu computadora y sube el archivo de datos-fuentes/pnp/.`
      );
    }
  }
  const { fecha, basicas, familia, osm } = JSON.parse(readFileSync(ruta, 'utf8')) as DescargaComisarias;
  const telefonos = telefonosDeOverpass(osm);

  const lugares: Place[] = [];
  const descartes: { nombre: string; motivo: MotivoDescarte }[] = [];
  const anotar = (nombre: string, r: ResultadoComisaria) => {
    if ('lugar' in r) lugares.push(r.lugar);
    else descartes.push({ nombre, motivo: r.descarte });
  };
  for (const c of basicas) anotar(c.attributes.comisaria, convertirBasica(c, telefonos));
  for (const c of familia) anotar(c.attributes.comisaria_familia, convertirFamilia(c, telefonos));
  const sinTelefono = lugares.filter((p) => !p.phone);
  const revision = escribirRevision(fecha, descartes, sinTelefono);

  console.log(`PNP ${fecha}: ${basicas.length} comisarías básicas y ${familia.length} de Familia; ${telefonos.length} teléfonos en OSM.`);
  console.log(`  publicadas: ${lugares.length} (con teléfono: ${lugares.length - sinTelefono.length})`);
  if (descartes.length) console.log(`  descartadas: ${descartes.length}`);
  console.log(`  para revisar: ${descartes.length + sinTelefono.length} → ${revision}`);
  return { lugares, fecha };
}
