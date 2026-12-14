/**
 * Completa las coordenadas de los lugares del registro manual (datos-fuentes/registro/*.json) que
 * todavía no las tienen, buscando su dirección en Nominatim (OpenStreetMap, licencia ODbL).
 *
 * No toca los que ya tienen coordenadas. Si Nominatim no llega al número de puerta, deja el lugar con
 * `revisarUbicacion: true` y no se publica: mira el punto en el mapa, corrígelo si hace falta y quita la marca.
 * Nominatim pide como máximo un pedido por segundo y un User-Agent que identifique la aplicación.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { textoParaGeocodificar, type ArchivoRegistro } from '../src/lib/registro';
import { archivosRegistro } from './fuentes/registro';

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = 'InSafe/0.1 (directorio de emergencias del Peru)';
/** Tipos de resultado que llegan al edificio; cualquier otro (calle, barrio) se marca para revisar. */
const PRECISOS = new Set(['house', 'building', 'amenity', 'shop', 'office', 'office;building']);

interface ResultadoNominatim {
  lat: string;
  lon: string;
  display_name: string;
  addresstype?: string;
  type?: string;
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
const hoy = () => new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Lima' });

async function buscar(texto: string): Promise<ResultadoNominatim | null> {
  const url = `${NOMINATIM}?${new URLSearchParams({ q: texto, format: 'jsonv2', limit: '1', countrycodes: 'pe' })}`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'es' }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`Nominatim respondió HTTP ${res.status}`);
  const lista = (await res.json()) as ResultadoNominatim[];
  return lista[0] ?? null;
}

async function main() {
  let encontrados = 0;
  let sinResultado = 0;
  for (const ruta of archivosRegistro()) {
    const archivo = JSON.parse(readFileSync(ruta, 'utf8')) as ArchivoRegistro;
    let cambios = 0;
    for (const l of archivo.lugares) {
      if (l.lat !== null && l.lon !== null) continue;
      const texto = textoParaGeocodificar(l);
      const r = await buscar(texto);
      await esperar(1100);
      if (!r) {
        sinResultado++;
        console.log(`  ✗ ${l.id}: sin resultado para "${texto}"`);
        continue;
      }
      l.lat = Number(Number(r.lat).toFixed(6));
      l.lon = Number(Number(r.lon).toFixed(6));
      const preciso = PRECISOS.has(r.addresstype ?? '') || PRECISOS.has(r.type ?? '');
      if (preciso) delete l.revisarUbicacion;
      else l.revisarUbicacion = true;
      l.fuentes.push({ url: 'https://nominatim.openstreetmap.org', dato: `coordenadas de "${r.display_name}"`, fecha: hoy() });
      cambios++;
      encontrados++;
      console.log(`  ${preciso ? '✓' : '?'} ${l.id}: ${r.display_name}${preciso ? '' : '  ← revisa el punto en el mapa'}`);
    }
    if (cambios) writeFileSync(ruta, `${JSON.stringify(archivo, null, 2)}\n`);
    console.log(`${basename(ruta)}: ${cambios} lugares geocodificados.`);
  }
  console.log(`Listo: ${encontrados} con coordenadas, ${sinResultado} sin resultado (complétalos a mano).`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
