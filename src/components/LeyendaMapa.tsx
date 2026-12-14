import type { CSSProperties } from 'react';
import { TYPES } from '@/data/content';
import { TYPE_COLOR } from '@/lib/typeColors';
import type { PlaceType } from '@/lib/types';
import { IconoTipo } from './Icons';

/**
 * Qué significa cada forma y color del mapa. El mapa no es la única forma de ver los lugares: la lista dice lo mismo.
 * Cuadrado con número: lugar de la lista. Círculo con ícono: otro lugar cercano, fuera de la lista.
 */
export function LeyendaMapa({ tipos, hayPuntos }: { tipos: PlaceType[]; hayPuntos: boolean }) {
  return (
    <div className="leyenda-mapa meta">
      <p className="sr-only">El mapa muestra los mismos lugares que la lista, con el mismo número.</p>
      <ul aria-label="Leyenda del mapa">
        <li>
          <span aria-hidden className="leyenda-yo" />
          Tú
        </li>
        {tipos.map((t) => (
          <li key={t}>
            <span aria-hidden className="leyenda-tipo" style={{ '--tipo-bg': TYPE_COLOR[t].bg, '--tipo-fg': TYPE_COLOR[t].fg } as CSSProperties}>
              <IconoTipo tipo={t} size={12} />
            </span>
            {TYPES[t]}
          </li>
        ))}
        {hayPuntos && (
          <li>
            <span aria-hidden className="leyenda-punto" />
            Sin número: fuera de la lista
          </li>
        )}
      </ul>
      <p className="muted">Toca un número o un círculo para llamar o ver el lugar en Google Maps.</p>
    </div>
  );
}
