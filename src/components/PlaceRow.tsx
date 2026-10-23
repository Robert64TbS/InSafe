import Link from 'next/link';
import { TYPES } from '@/data/content';
import { carMin, fmt, routeUrl, telOf, walkMin } from '@/lib/format';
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
}

export function PlaceRow({ place: p, n, selected, onPick, variant = 'general' }: Props) {
  const vet = variant === 'vet';
  // A una ambulancia se la llama: ni "cómo llegar" ni tiempo a pie.
  const ambulancia = p.type === 'ambulancia';
  return (
    <div
      // Clic con mouse en cualquier parte de la fila; el control accesible por teclado es el botón numerado.
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a,button')) return;
        onPick();
      }}
      style={{ display: 'grid', gridTemplateColumns: '44px minmax(0,1fr)', gap: 10, padding: '12px 12px 16px 0', borderBottom: 'var(--borde)', background: selected ? 'var(--color-neutral-100)' : 'transparent', cursor: 'pointer' }}
    >
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${selected ? 'Quitar de' : 'Resaltar en'} el mapa: ${p.name}`}
        onClick={onPick}
        style={{ width: 44, height: 44, padding: 0, border: 0, background: 'transparent', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
      >
        <span style={{ width: 32, height: 32, boxSizing: 'border-box', border: '2px solid var(--color-text)', borderRadius: 'var(--radius-sm)', display: 'grid', placeItems: 'center', background: selected ? 'var(--color-text)' : TYPE_COLOR[p.type].bg, color: selected ? 'var(--color-bg)' : TYPE_COLOR[p.type].fg, fontWeight: 700, fontSize: 'var(--text-meta)' }}>{n}</span>
      </button>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '4px 12px', paddingTop: 8 }}>
          <Link href={hrefFicha(p.id)} prefetch={false} className="link-ink tap-coarse" style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.25, overflowWrap: 'anywhere' }}>
            {p.name}
          </Link>
          <span style={{ fontWeight: 700, fontSize: 'var(--text-body)', whiteSpace: 'nowrap' }}>{fmt(p.d)}</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 6px', margin: '6px 0' }}>
          {!vet && (
            <span className="chip chip-tipo">
              <IconoTipo tipo={p.type} />
              {TYPES[p.type]}
            </span>
          )}
          {p.open24 && <span className="chip-red">Atiende 24 horas</span>}
          {!ambulancia && (
            <span className="muted meta">
              {walkMin(p.d)} min a pie · {carMin(p.d)} min en auto
            </span>
          )}
        </div>
        <div className="muted meta" style={{ marginBottom: 10 }}>{p.address}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {p.phone ? (
            <a href={telOf(p.phone)} className="b b-sm b-dark">
              {!vet && <PhoneIcon size={14} />}
              <span>{vet ? `Llamar ${p.phone}` : p.phone}</span>
            </a>
          ) : (
            <span className="muted meta sin-telefono">Sin teléfono registrado</span>
          )}
          {!ambulancia && (
            <a href={routeUrl(p)} target="_blank" rel="noopener noreferrer" className="b b-sm b-line">
              Cómo llegar<span className="sr-only"> a {p.name} (se abre en otra pestaña)</span>
            </a>
          )}
          {!vet && (
            <Link href={hrefFicha(p.id)} prefetch={false} className="b b-sm b-text" style={{ padding: '8px' }}>
              Ver ficha<span className="sr-only"> de {p.name}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
