import type { CSSProperties } from 'react';
import { TYPES } from '@/data/content';
import { TYPE_COLOR } from '@/lib/typeColors';
import type { PlaceType } from '@/lib/types';
import { IconoTipo } from './Icons';

/**
 * Etiqueta con el tipo de lugar. Solo el ícono lleva el color del tipo, el mismo de los filtros y del mapa:
 * pintar la etiqueta entera competiría con el botón de llamar. El nombre va siempre escrito.
 */
export function EtiquetaTipo({ tipo }: { tipo: PlaceType }) {
  return (
    <span className="chip chip-tipo" style={{ '--tipo-bg': TYPE_COLOR[tipo].bg, '--tipo-fg': TYPE_COLOR[tipo].fg } as CSSProperties}>
      <span aria-hidden className="chip-tipo-icono">
        <IconoTipo tipo={tipo} size={12} />
      </span>
      {TYPES[tipo]}
    </span>
  );
}
