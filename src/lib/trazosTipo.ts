import type { PlaceType } from './types';

/**
 * Trazos del ícono de cada tipo de lugar (Lucide, caja de 24 × 24, solo contorno), como datos de `<path d>`.
 * Una sola fuente para el SVG de la interfaz (`IconoTipo`) y para los puntos del mapa, que se dibujan en
 * canvas con `Path2D`: por eso los círculos y rectángulos van convertidos a trazos.
 */

/** Círculo como trazo: dos medias vueltas desde el borde izquierdo. */
export function trazoCirculo(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

/** Rectángulo de esquinas redondeadas como trazo. */
export function trazoRectangulo(x: number, y: number, ancho: number, alto: number, rx: number): string {
  const r = Math.min(rx, ancho / 2, alto / 2);
  return (
    `M${x + r} ${y}h${ancho - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${alto - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}` +
    `h${-(ancho - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(alto - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
  );
}

export const TRAZOS_TIPO: Record<PlaceType, readonly string[]> = {
  hospital: [
    'M12 6v4M14 14h-4M14 18h-4M14 8h-4',
    'M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2',
    'M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18'
  ],
  clinica: [
    'M11 2v2M5 2v2',
    'M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1',
    'M8 15a6 6 0 0 0 12 0v-3',
    trazoCirculo(20, 10, 2)
  ],
  policlinico: [
    'M12 11v4M14 13h-4',
    'M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M18 6v14M6 6v14',
    trazoRectangulo(2, 6, 20, 14, 2)
  ],
  posta: ['M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z', 'M12 10v6M9 13h6'],
  bomberos: [
    'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z'
  ],
  comisaria: [
    'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'
  ],
  veterinaria: [
    trazoCirculo(11, 4, 2),
    trazoCirculo(18, 8, 2),
    trazoCirculo(20, 16, 2),
    'M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z'
  ],
  ambulancia: [
    'M10 10H6M8 8v4M9 18h6',
    'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2',
    'M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14',
    trazoCirculo(17, 18, 2),
    trazoCirculo(7, 18, 2)
  ]
};
