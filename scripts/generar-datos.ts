/**
 * Genera public/datos desde las fuentes de DATOS_FUENTE (en .env o en el entorno), separadas por comas:
 *   ejemplo    (por defecto) lugares inventados de lib/directorioEjemplo.ts
 *   renipress  establecimientos de salud reales de SUSALUD; si no hay CSV local, lo descarga
 *   cgbvp      compañías de bomberos del CGBVP con coordenadas de OpenStreetMap; si no hay descarga, la hace
 *   pnp        comisarías básicas y de Familia del MININTER con teléfonos de OpenStreetMap; ídem
 *   veterinarias  veterinarias de OpenStreetMap; ídem
 *   registro      lugares cargados a mano en datos-fuentes/registro/ (ver src/lib/registro.ts)
 * Ejemplo: DATOS_FUENTE=renipress,cgbvp,pnp,veterinarias
 *
 * Después aplica las correcciones manuales de datos-fuentes/correcciones.json.
 *
 * Corre solo antes de `npm run dev` y `npm run build`. El formato lo fija publicar().
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { aplicarCorrecciones, type Correccion } from '../src/lib/correcciones';
import { generarDirectorioEjemplo } from '../src/lib/directorioEjemplo';
import type { FuenteDato, Place } from '../src/lib/types';
import { cargarBomberos } from './fuentes/cgbvp';
import { cargarComisarias } from './fuentes/pnp';
import { cargarRegistro } from './fuentes/registro';
import { cargarRenipress } from './fuentes/renipress';
import { cargarVeterinarias } from './fuentes/veterinarias';
import { publicar, type CargaFuente } from './publicar';

try {
  process.loadEnvFile();
} catch {
  // Sin .env: se usan las variables del entorno o los valores por defecto.
}

const FUENTES: Record<string, () => CargaFuente | Promise<CargaFuente>> = {
  ejemplo: () => ({ lugares: generarDirectorioEjemplo(), fecha: null }),
  renipress: cargarRenipress,
  cgbvp: cargarBomberos,
  pnp: cargarComisarias,
  veterinarias: cargarVeterinarias,
  registro: cargarRegistro
};

const ARCHIVO_CORRECCIONES = join(process.cwd(), 'datos-fuentes', 'correcciones.json');

/** Aplica datos-fuentes/correcciones.json (ver src/lib/correcciones.ts). Avisa de las que no encuentran su lugar. */
function corregir(lugares: Place[]): Place[] {
  if (!existsSync(ARCHIVO_CORRECCIONES)) return lugares;
  const { correcciones } = JSON.parse(readFileSync(ARCHIVO_CORRECCIONES, 'utf8')) as { correcciones: Correccion[] };
  const sinMotivo = correcciones.filter((c) => !c.motivo?.trim());
  if (sinMotivo.length) throw new Error(`correcciones.json: falta el motivo en ${sinMotivo.map((c) => c.id).join(', ')}.`);
  const r = aplicarCorrecciones(lugares, correcciones);
  console.log(`Correcciones: ${correcciones.length - r.sinLugar.length} aplicadas, ${lugares.length - r.lugares.length} lugares ocultos.`);
  // Con datos de ejemplo los ids reales no existen: el aviso solo sirve con fuentes reales.
  if (r.sinLugar.length && lugares.some((p) => p.fuente !== 'ejemplo')) {
    console.log(`  sin lugar (revisa el id): ${r.sinLugar.map((c) => c.id).join(', ')}`);
  }
  return r.lugares;
}

async function main() {
  const fuentes = [...new Set((process.env.DATOS_FUENTE || 'ejemplo').split(',').map((f) => f.trim()).filter(Boolean))];
  const desconocidas = fuentes.filter((f) => !FUENTES[f]);
  if (desconocidas.length) throw new Error(`DATOS_FUENTE: "${desconocidas.join('", "')}" no existe. Usa: ${Object.keys(FUENTES).join(', ')}.`);

  // Una por una: cada fuente escribe su propio resumen en la consola.
  const lugares: Place[] = [];
  // La fecha va por FuenteDato (la de cada lugar), que no siempre se llama como la fuente: veterinarias → osm.
  const fechas: Partial<Record<FuenteDato, string | null>> = {};
  for (const f of fuentes) {
    const carga = await FUENTES[f]();
    lugares.push(...carga.lugares);
    for (const fuente of new Set(carga.lugares.map((p) => p.fuente))) fechas[fuente] = carga.fecha;
  }

  const indice = publicar(corregir(lugares), fechas);
  const total = indice.departamentos.reduce((s, d) => s + d.total, 0);
  console.log(`Datos (${fuentes.join(' + ')}): ${total} lugares, ${indice.departamentos.length} departamentos, ${indice.celdas.length} celdas → public/datos`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
