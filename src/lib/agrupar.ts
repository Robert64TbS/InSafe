/**
 * Agrupa marcadores que se tapan en pantalla. Recibe posiciones en píxeles (las da el mapa para el zoom
 * actual) y junta en un grupo los que quedan a menos de `radioPx` del primero del grupo.
 * El orden de entrada se respeta: el grupo toma la posición de su primer elemento (el más cercano en la lista).
 */
export interface PuntoPantalla {
  x: number;
  y: number;
}

export function agruparEnPantalla<T extends PuntoPantalla>(items: T[], radioPx = 30): T[][] {
  const grupos: T[][] = [];
  const r2 = radioPx * radioPx;
  for (const it of items) {
    const grupo = grupos.find(([cabeza]) => (cabeza.x - it.x) ** 2 + (cabeza.y - it.y) ** 2 < r2);
    if (grupo) grupo.push(it);
    else grupos.push([it]);
  }
  return grupos;
}

/**
 * Texto de un marcador de grupo: "1–3" si los números son seguidos, "1, 4" si no (más de dos: "1, 4 +2").
 * Las marcas que no son número (el "+" del lugar de la ficha) van primero.
 */
export function textoGrupo(marcas: (number | string)[]): string {
  const otras = marcas.filter((m): m is string => typeof m === 'string');
  const nums = marcas.filter((m): m is number => typeof m === 'number').sort((a, b) => a - b);
  const ns: (number | string)[] = [...otras, ...nums];
  if (ns.length === 1) return String(ns[0]);
  const seguidos = !otras.length && nums.every((n, i) => i === 0 || n === nums[i - 1] + 1);
  if (seguidos) return `${nums[0]}–${nums[nums.length - 1]}`;
  if (ns.length <= 2) return ns.join(', ');
  return `${ns[0]}, ${ns[1]} +${ns.length - 2}`;
}

/**
 * Ancho en píxeles del recuadro de un marcador según su texto ("7", "12", "1–3", "4, 9 +2"): mínimo 32 px.
 * Leaflet necesita el tamaño al crear el ícono para centrarlo en su punto; si el texto lo desbordara,
 * el recuadro quedaría corrido y apretado. 16 px de relleno y borde, y unos 9 px por carácter (14 px en 700).
 */
export function anchoMarcador(texto: string): number {
  return Math.max(32, 16 + texto.length * 9);
}
