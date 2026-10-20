/**
 * Lector de CSV mínimo (RFC 4180): campos entre comillas con separadores, saltos de línea y
 * comillas dobles ("") adentro. Acepta CRLF y quita el BOM inicial.
 */
export function parsearCsv(texto: string, separador = ','): string[][] {
  const s = texto.replace(/^﻿/, '');
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = '';
  let entreComillas = false;

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (entreComillas) {
      if (c !== '"') campo += c;
      else if (s[i + 1] === '"') {
        campo += '"';
        i++;
      } else entreComillas = false;
    } else if (c === '"') entreComillas = true;
    else if (c === separador) {
      fila.push(campo);
      campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      fila.push(campo);
      filas.push(fila);
      fila = [];
      campo = '';
    } else campo += c;
  }
  if (campo !== '' || fila.length > 0) {
    fila.push(campo);
    filas.push(fila);
  }
  return filas;
}

/** Convierte las filas en objetos usando la primera como cabecera. Descarta las que no cuadran. */
export function filasConCabecera(filas: string[][]): { registros: Record<string, string>[]; descuadradas: number } {
  const [cabecera, ...resto] = filas;
  if (!cabecera) return { registros: [], descuadradas: 0 };
  const registros: Record<string, string>[] = [];
  let descuadradas = 0;
  for (const f of resto) {
    if (f.length === 1 && f[0].trim() === '') continue;
    if (f.length !== cabecera.length) {
      descuadradas++;
      continue;
    }
    registros.push(Object.fromEntries(cabecera.map((c, i) => [c.trim(), f[i].trim()])));
  }
  return { registros, descuadradas };
}
