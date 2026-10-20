'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { NOTA_AMBULANCIAS } from '@/data/content';
import type { Detail, NearbyItem } from '@/lib/detail';
import type { LatLon } from '@/lib/types';
import { AvisoDatos } from './AvisoDatos';
import { PhoneIcon } from './Icons';
import { MapView, type MapMarker } from './MapView';

interface Props {
  det: Detail;
  nearby: NearbyItem[];
  /** Posición del usuario, solo para fichas de lugares cercanos (ids "n…"). */
  user?: LatLon | null;
}

export function InstitutionView({ det, nearby, user = null }: Props) {
  const { place: p } = det;
  const ambulancia = p.type === 'ambulancia';
  const markers = useMemo<MapMarker[]>(() => [{ id: null, n: '+', lat: p.lat, lon: p.lon, name: p.name, sel: true }], [p.lat, p.lon, p.name]);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '32px 48px', alignItems: 'start' }}>
      <div>
        <AvisoDatos donde="ficha" origen={p.fuente === 'ejemplo' ? 'ejemplo' : 'real'} />
        <h1 style={{ fontSize: 'clamp(34px,4.6vw,56px)', lineHeight: 1.02, letterSpacing: '-0.03em', margin: '0 0 16px', textWrap: 'balance', overflowWrap: 'anywhere' }}>{p.name}</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
          <span className="chip">{det.typeLabel}</span>
          {p.open24 && <span className="chip-red">Atiende 24 horas</span>}
        </div>
        {ambulancia && <p className="prose nota-ambulancias">{NOTA_AMBULANCIAS}</p>}
        {!det.tel && <p className="muted ficha-sin-telefono">Este lugar no tiene teléfono registrado. En una emergencia, llama al 106.</p>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 32 }}>
          {det.tel ? (
            <a href={det.tel} className="b b-xl b-red">
              <PhoneIcon size={18} />
              <span>Llamar {p.phone}</span>
            </a>
          ) : (
            <a href="tel:106" className="b b-xl b-red">
              <PhoneIcon size={18} />
              <span>Llamar 106</span>
              <span className="sr-only"> (ambulancia SAMU)</span>
            </a>
          )}
          {!ambulancia && (
            <a href={det.route} target="_blank" rel="noopener noreferrer" className="b b-xl b-line">
              Cómo llegar<span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          )}
        </div>
        <dl style={{ margin: 0, borderTop: 'var(--borde)' }}>
          {det.rows.map((r) => (
            <div key={r.k} style={{ display: 'grid', gridTemplateColumns: 'minmax(110px,160px) minmax(0,1fr)', gap: 16, padding: '14px 0', borderBottom: 'var(--borde)', fontSize: 'var(--text-body)' }}>
              <dt className="muted" style={{ fontSize: 'var(--text-label)', letterSpacing: '0.06em', textTransform: 'uppercase', paddingTop: 3 }}>{r.k}</dt>
              <dd style={{ margin: 0 }}>{r.v}</dd>
            </div>
          ))}
        </dl>
        <p className="muted meta prose" style={{ margin: '16px 0 0' }}>
          Información referencial. Si no es una emergencia, llama antes de ir para confirmar horarios y servicios.
        </p>
        <p className="meta" style={{ margin: '8px 0 0' }}>
          <Link href={`/reportar?id=${encodeURIComponent(p.id)}`} className="tap-coarse">
            Reportar un dato incorrecto
          </Link>
        </p>
      </div>
      <div>
        <MapView label={`Mapa de ${p.name}`} markers={markers} user={user} fitKey={`det|${p.id}`} style={{ height: 'clamp(320px,50vw,520px)' }} />
        {nearby.length > 0 && (
          <div style={{ marginTop: 32 }}>
            <h2 style={{ fontWeight: 700, fontSize: 19, margin: '0 0 12px', letterSpacing: 'normal' }}>También cerca</h2>
            <div style={{ borderTop: 'var(--borde)' }}>
              {nearby.map((n) => (
                <Link key={n.href} href={n.href} prefetch={false} className="hover-ink" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '14px 0', minHeight: 44, borderBottom: 'var(--borde)', textDecoration: 'none', color: 'var(--color-text)' }}>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontWeight: 700, fontSize: 'var(--text-body)' }}>{n.name}</span>
                    <span className="muted meta">{n.typeLabel}</span>
                  </span>
                  <span style={{ fontWeight: 700, fontSize: 'var(--text-meta)', whiteSpace: 'nowrap' }}>{n.dist}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
