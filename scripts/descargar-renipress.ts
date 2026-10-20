/**
 * Descarga el CSV mensual más reciente de RENIPRESS (SUSALUD) desde la Plataforma Nacional de
 * Datos Abiertos a datos-crudos/renipress/. Si ya está descargado, no hace nada.
 * Licencia de los datos: Open Data Commons Attribution (ODC-BY). Cita "Fuente: SUSALUD, RENIPRESS".
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CARPETA_RENIPRESS, fechaDeArchivo } from './fuentes/renipress';

const PAGINA = 'https://www.datosabiertos.gob.pe/dataset/registro-nacional-de-entidades-prestadoras-de-servicios-de-salud-renipress';
const BASE_ARCHIVOS = 'https://www.datosabiertos.gob.pe/sites/default/files/';

async function main() {
  const html = await (await fetch(PAGINA)).text();
  const nombres = [...new Set(html.match(/RENIPRESS_\d{2}-\d{2}-\d{4}\.csv/gi) ?? [])];
  const ultimo = nombres
    .map((nombre) => ({ nombre, fecha: fechaDeArchivo(nombre) ?? '' }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  if (!ultimo) throw new Error(`No encontré ningún CSV de RENIPRESS en ${PAGINA}`);

  const destino = join(CARPETA_RENIPRESS, ultimo.nombre);
  if (existsSync(destino)) {
    console.log(`Ya está descargado: ${destino}`);
    return;
  }

  const res = await fetch(BASE_ARCHIVOS + ultimo.nombre);
  if (!res.ok) throw new Error(`No se pudo descargar ${ultimo.nombre}: HTTP ${res.status}`);
  const texto = await res.text();
  if (!texto.replace(/^﻿/, '').startsWith('INSTITUCION;COD_IPRESS;')) {
    throw new Error(`${ultimo.nombre} no tiene la cabecera esperada de RENIPRESS; revisa el archivo antes de usarlo.`);
  }
  mkdirSync(CARPETA_RENIPRESS, { recursive: true });
  writeFileSync(destino, texto);
  console.log(`Descargado ${ultimo.nombre} (${(texto.length / 1e6).toFixed(1)} MB) → ${destino}`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
