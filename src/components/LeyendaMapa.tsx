import type { CSSProperties } from 'react';
import { TYPE_COLOR } from '@/lib/typeColors';
import type { PlaceType } from '@/lib/types';
import { IconoTipo } from './Icons';

/**
 * Cómo usar el mapa y qué significa cada forma. Los colores por tipo no se repiten aquí: ya están en los filtros.
 * Cuadrado con número: lugar de la lista. Círculo con ícono: otro lugar cercano, fuera de la lista.
 * Las dos muestras usan el color del mismo `tipo`, para que se note que lo que cambia es la forma.
 */
export function LeyendaMapa({ tipo, hayPuntos }: { tipo: PlaceType; hayPuntos: boolean }) {
  return (
    <div className="leyenda-mapa meta" style={{ '--tipo-bg': TYPE_COLOR[tipo].bg, '--tipo-fg': TYPE_COLOR[tipo].fg } as CSSProperties}>
      <p className="sr-only">El mapa muestra los mismos lugares que la lista, con el mismo número.</p>
      <p>Toca un lugar del mapa para llamar.</p>
      <ul aria-label="Leyenda del mapa" className="muted">
        <li>
          <span aria-hidden className="leyenda-yo" />
          Tú
        </li>
        <li>
          <span aria-hidden className="leyenda-numero">1</span>
          En la lista
        </li>
        {hayPuntos && (
          <li>
            <span aria-hidden className="leyenda-punto">
              <IconoTipo tipo={tipo} size={12} />
            </span>
            Otros cercanos
          </li>
        )}
      </ul>
    </div>
  );
}
