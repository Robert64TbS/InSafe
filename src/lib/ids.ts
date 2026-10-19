import { normalize } from './format';

/** "Áncash" → "ancash", "Madre de Dios" → "madre-de-dios". */
export function slugDepartamento(nombre: string): string {
  return normalize(nombre)
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function idLugar(nombreDepartamento: string, codigo: string | number): string {
  return `${slugDepartamento(nombreDepartamento)}-${codigo}`;
}

/** Slug del departamento al que pertenece un id, o null si el id no tiene la forma esperada. */
export function departamentoDeId(id: string): string | null {
  const i = id.lastIndexOf('-');
  if (i <= 0 || i === id.length - 1) return null;
  const slug = id.slice(0, i);
  return /^[a-z0-9-]+$/.test(slug) ? slug : null;
}

export const hrefFicha = (id: string) => `/institucion?id=${encodeURIComponent(id)}`;
