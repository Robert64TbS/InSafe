/**
 * Descargas compartidas por las fuentes: pedidos JSON con reintentos y consultas a Overpass (OpenStreetMap).
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const TIEMPO_MAXIMO_MS = 3 * 60 * 1000;
const INTENTOS = 4;

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Las fuentes públicas fallan a ratos (502, cortes de conexión): se reintenta con espera creciente. */
export async function pedirJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  let ultimo: unknown;
  for (let i = 1; i <= INTENTOS; i++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as T;
    } catch (e) {
      ultimo = e;
      if (i < INTENTOS) {
        console.log(`  ${url}: falló el intento ${i} (${e instanceof Error ? e.message : e}); reintentando…`);
        await esperar(5000 * i);
      }
    }
  }
  throw new Error(`No se pudo descargar ${url} tras ${INTENTOS} intentos: ${ultimo instanceof Error ? ultimo.message : ultimo}`);
}

const OVERPASS = 'https://overpass-api.de/api/interpreter';
// Overpass pide identificarse y rechaza (406) un User-Agent que imita a un navegador.
const USER_AGENT_OVERPASS = 'InSafe/0.1 (directorio de emergencias del Peru)';

/** Resultado de una consulta de Overpass escrita a mano (ver la de veterinarias en src/lib/veterinariasOsm.ts). */
export async function consultarOverpassQL<T>(consulta: string): Promise<T[]> {
  const res = await pedirJson<{ elements: T[] }>(OVERPASS, {
    method: 'POST',
    headers: { 'User-Agent': USER_AGENT_OVERPASS, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(consulta)}`
  });
  if (!Array.isArray(res.elements)) throw new Error('Overpass respondió sin la lista "elements".');
  return res.elements;
}

/** Elementos de OSM del Perú con `amenity=<valor>` (nodos con lat/lon; vías y relaciones con `center`). */
export async function consultarOverpass<T>(amenity: string): Promise<T[]> {
  const consulta = `[out:json][timeout:120];area["ISO3166-1"="PE"][admin_level=2]->.pe;nwr["amenity"="${amenity}"](area.pe);out tags center;`;
  const elementos = await consultarOverpassQL<T>(consulta);
  if (elementos.length === 0) throw new Error(`Overpass no devolvió ningún amenity=${amenity}.`);
  return elementos;
}

/** La descarga más reciente "<prefijo>-AAAA-MM-DD.json" de una carpeta, o null si no hay ninguna. */
export function descargaMasReciente(carpeta: string, prefijo: string): string | null {
  const patron = new RegExp(`^${prefijo}-\\d{4}-\\d{2}-\\d{2}\\.json$`);
  const archivos = existsSync(carpeta) ? readdirSync(carpeta).filter((n) => patron.test(n)).sort() : [];
  return archivos.length ? join(carpeta, archivos[archivos.length - 1]) : null;
}

export const celdaCsv = (v: string) => (/[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
