import Link from 'next/link';
import type { CSSProperties } from 'react';
import { TYPES } from '@/data/content';
import { carMin, fmt, telOf, urlEnMapa, walkMin } from '@/lib/format';
import { hrefFicha } from '@/lib/ids';
import { TYPE_COLOR } from '@/lib/typeColors';
import type { NearPlace } from '@/lib/types';
import { IconoTipo, PhoneIcon } from './Icons';

interface Props {
  place: NearPlace;
  n: number;
  selected: boolean;
  onPick: () => void;
  /** En la lista de mascotas el botón de llamada muestra "Llamar <número>" y no hay tipo ni "Ver ficha". */
  variant?: 'general' | 'vet';
  /**
   * La distancia se mide desde la ubicación real del usuario. Si es Lima Centro o un distrito elegido,
   * los minutos no dirían nada (no es donde está) y no se muestran.
   */
  desdeUbicacionReal?: boolean;
}

export function PlaceRow({ place: p, n, selected, onPick, variant = 'general', desdeUbicacionReal = true }: Props) {
  const vet = variant === 'vet';
  // A una ambulancia se la llama: ni "ver en el mapa" ni tiempo a pie.
  const ambulancia = p.type === 'ambulancia';
  const color = TYPE_COLOR[p.type];
  return (
    <div
      // Clic con mouse en cualquier parte de la fila; el control accesible por teclado es el botón numerado.
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a,button')) return;
        onPick();
      }}
      className="fila-lugar"
      data-sel={selected}
    >
      <button type="button" aria-pressed={selected} aria-label={`${selected ? 'Quitar resaltado de' : 'Resaltar en el mapa'}: ${p.name}`} onClick={onPick} className="fila-lugar-num">
        <span style={{ '--mk-bg': selected ? 'var(--color-text)' : color.bg, '--mk-fg': selected ? 'var(--color-bg)' : color.fg } as CSSProperties}>{n}</span>
      </button>
      <div className="fila-lugar-cuerpo">
        <div className="fila-lugar-cabeza">
          <Link href={hrefFicha(p.id)} prefetch={false} className="link-ink tap-coarse fila-lugar-nombre">
            {p.name}
          </Link>
          <span className="fila-lugar-dist">{desdeUbicacionReal ? fmt(p.d) : `a ${fmt(p.d)}`}</span>
        </div>
        <div className="fila-lugar-chips">
          {!vet && (
            <span className="chip chip-tipo">
              <IconoTipo tipo={p.type} />
              {TYPES[p.type]}
            </span>
          )}
          {p.open24 && <span className="chip-red">Atiende 24 horas</span>}
          {!ambulancia && desdeUbicacionReal && (
            <span className="muted meta">
              aprox. {walkMin(p.d)} min a pie · {carMin(p.d)} min en auto
            </span>
          )}
        </div>
        <div className="muted meta fila-lugar-dir">{p.address}</div>
        <div className="fila-lugar-acciones">
          {p.phone ? (
            <a href={telOf(p.phone)} className="b b-sm b-dark">
              {!vet && <PhoneIcon size={14} />}
              <span>{vet ? `Llamar ${p.phone}` : p.phone}</span>
              {!vet && <span className="sr-only">{`, llamar a ${p.name}`}</span>}
            </a>
          ) : (
            <span className="muted meta sin-telefono">Sin teléfono registrado</span>
          )}
          {!ambulancia && (
            <a href={urlEnMapa(p)} target="_blank" rel="noopener noreferrer" className="b b-sm b-line">
              Ver en el mapa<span className="sr-only"> {p.name} en Google Maps (se abre en otra pestaña)</span>
            </a>
          )}
          {!vet && (
            <Link href={hrefFicha(p.id)} prefetch={false} className="b b-sm b-text fila-lugar-ficha">
              Ver ficha<span className="sr-only"> de {p.name}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
