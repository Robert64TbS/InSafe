/**
 * Publica una lista de lugares en public/datos con el formato que lee la app:
 *   indice.json                     departamentos, celdas existentes y fecha de generación
 *   departamentos/<slug>.json       lugares de un departamento (directorio y fichas)
 *   celdas/<fila>_<columna>.json    lugares de una celda del mapa ("Cerca de ti")
 *   distritos.json                  centro de cada distrito, para elegir la ubicación a mano
 *
 * Toda fuente de datos (ejemplo, RENIPRESS, las que vengan) pasa por aquí: el formato publicado
 * se cambia en este archivo y en ningún otro.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { claveCelda, TAM_CELDA } from '../src/lib/celdas';
import { calcularDistritos, type ArchivoDistritos } from '../src/lib/distritos';
import { slugDepartamento } from '../src/lib/ids';
import type { ArchivoLugares, IndiceDatos, Place } from '../src/lib/types';

const SALIDA = join(process.cwd(), 'public', 'datos');

function agrupar(lugares: Place[], clave: (p: Place) => string): Map<string, Place[]> {
  const grupos = new Map<string, Place[]>();
  for (const p of lugares) {
    const k = clave(p);
    const g = grupos.get(k);
    if (g) g.push(p);
    else grupos.set(k, [p]);
  }
  return grupos;
}

function escribir(ruta: string, datos: unknown) {
  writeFileSync(join(SALIDA, ruta), JSON.stringify(datos));
}

export function publicar(lugares: Place[]) {
  const ids = new Set<string>();
  for (const p of lugares) {
    if (ids.has(p.id)) throw new Error(`Id repetido: ${p.id}`);
    ids.add(p.id);
  }

  rmSync(SALIDA, { recursive: true, force: true });
  mkdirSync(join(SALIDA, 'departamentos'), { recursive: true });
  mkdirSync(join(SALIDA, 'celdas'), { recursive: true });

  const porDepto = agrupar(lugares, (p) => p.dept);
  for (const [nombre, grupo] of porDepto) {
    escribir(join('departamentos', `${slugDepartamento(nombre)}.json`), { lugares: grupo } satisfies ArchivoLugares);
  }

  const porCelda = agrupar(lugares, (p) => claveCelda(p.lat, p.lon));
  for (const [clave, grupo] of porCelda) {
    escribir(join('celdas', `${clave}.json`), { lugares: grupo } satisfies ArchivoLugares);
  }

  escribir('distritos.json', { distritos: calcularDistritos(lugares) } satisfies ArchivoDistritos);

  const tipos: IndiceDatos['tipos'] = {};
  for (const p of lugares) tipos[p.type] = (tipos[p.type] ?? 0) + 1;

  const indice: IndiceDatos = {
    version: 1,
    generado: new Date().toISOString(),
    tamCelda: TAM_CELDA,
    departamentos: [...porDepto]
      .map(([nombre, grupo]) => ({ slug: slugDepartamento(nombre), nombre, total: grupo.length }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    celdas: [...porCelda.keys()].sort(),
    fuentes: [...new Set(lugares.map((p) => p.fuente))].sort(),
    tipos
  };
  escribir('indice.json', indice);
  return indice;
}
