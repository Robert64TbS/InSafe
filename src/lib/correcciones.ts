/**
 * Correcciones manuales sobre los datos importados (datos-fuentes/correcciones.json).
 *
 * Las fuentes se vuelven a descargar en cada build, así que un dato corregido a mano en la fuente
 * se perdería. Las correcciones se aplican encima, al publicar: lo que llega por "Reportar un dato
 * incorrecto" y se confirma va aquí, con el motivo, y sobrevive a la siguiente importación.
 */
import type { Place, PlaceType } from './types';

export interface Correccion {
  /** Id del lugar, como sale en la URL de su ficha (`/institucion?id=…`). */
  id: string;
  /** Por qué se corrige y de dónde salió el dato bueno. Obligatorio: es el registro de la decisión. */
  motivo: string;
  /** true: el lugar no se publica (no atiende emergencias, cerró, está duplicado…). */
  ocultar?: boolean;
  type?: PlaceType;
  name?: string;
  open24?: boolean;
  phone?: string;
  address?: string;
}

export interface ResultadoCorrecciones {
  lugares: Place[];
  /** Correcciones cuyo id no existe en los datos: el lugar cambió de código o ya no está. */
  sinLugar: Correccion[];
}

const CAMPOS = ['type', 'name', 'open24', 'phone', 'address'] as const;

export function aplicarCorrecciones(lugares: Place[], correcciones: Correccion[]): ResultadoCorrecciones {
  const porId = new Map(correcciones.map((c) => [c.id, c]));
  const usadas = new Set<string>();
  const out: Place[] = [];
  for (const p of lugares) {
    const c = porId.get(p.id);
    if (!c) {
      out.push(p);
      continue;
    }
    usadas.add(c.id);
    if (c.ocultar) continue;
    const corregido: Place = { ...p };
    for (const campo of CAMPOS) {
      if (c[campo] !== undefined) Object.assign(corregido, { [campo]: c[campo] });
    }
    out.push(corregido);
  }
  return { lugares: out, sinLugar: correcciones.filter((c) => !usadas.has(c.id)) };
}
