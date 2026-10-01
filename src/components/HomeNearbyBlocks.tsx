'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { SHIFTS } from '@/data/content';
import { fmt, routeUrl, telOf } from '@/lib/format';
import { buildNear } from '@/lib/near';
import { ArrowIcon } from './Icons';
import { useLocation } from './LocationProvider';
import { Section } from './Section';

/** Bloque "Mascotas" del inicio: tres veterinarias más cercanas. */
export function PetsTeaser() {
  const { pos } = useLocation();
  const vets = useMemo(() => buildNear(pos).filter((p) => p.type === 'veterinaria').slice(0, 3), [pos]);
  return (
    <Section pad="section" style={{ background: 'var(--color-surface)' }} innerStyle={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px', alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 300px' }}>
        <h2 className="h-section" style={{ margin: '0 0 12px', textWrap: 'balance' }}>¿Tu mascota tiene una emergencia?</h2>
        <p className="prose" style={{ margin: '0 0 20px', maxWidth: 400, color: 'var(--color-neutral-800)' }}>
          Veterinarias cercanas, cuáles atienden de noche y qué hacer mientras llegas.
        </p>
        <Link href="/mascotas" className="b b-lg b-dark">
          <span>Ver veterinarias cerca</span>
          <ArrowIcon />
        </Link>
      </div>
      <div className="grid-rule" style={{ flex: '2 1 520px', minWidth: 0, gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,200px),1fr))' }}>
        {vets.map((v) => (
          <Link key={v.id} href={'/institucion/' + v.id} className="hover-neutral" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 6, minHeight: 150, textDecoration: 'none', color: 'var(--color-text)' }}>
            <span className="eyebrow">{v.open24 ? 'Atiende 24 horas' : 'Veterinaria'}</span>
            <span style={{ fontWeight: 800, fontSize: 18, lineHeight: 1.2 }}>{v.name}</span>
            <span className="muted meta" style={{ marginTop: 'auto' }}>
              {fmt(v.d)} · {v.address}
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}

/** Bloque "Farmacias de turno" del inicio. */
export function Pharmacies() {
  const { pos } = useLocation();
  const list = useMemo(() => buildNear(pos).filter((p) => p.type === 'farmacia'), [pos]);
  return (
    <Section pad="section" innerStyle={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px' }}>
      <div style={{ flex: '1 1 280px' }}>
        <h2 className="h-section" style={{ margin: '0 0 12px' }}>Farmacias de turno</h2>
        <p className="prose" style={{ margin: 0, maxWidth: 360, color: 'var(--color-neutral-800)' }}>
          Boticas y farmacias abiertas ahora cerca de ti, ordenadas por distancia.
        </p>
      </div>
      <div className="grid-rule" style={{ flex: '3 1 560px', minWidth: 0, gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))' }}>
        {list.map((f, i) => (
          <div key={f.id} style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 6, minHeight: 170 }}>
            <span className="eyebrow">{SHIFTS[i] || SHIFTS[2]}</span>
            <span style={{ fontWeight: 800, fontSize: 18, lineHeight: 1.2 }}>{f.name}</span>
            <span className="muted meta">
              {f.address} · {fmt(f.d)}
            </span>
            <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10 }}>
              <a href={telOf(f.phone)} className="b b-sm b-dark">
                Llamar<span className="sr-only"> a {f.name}</span>
              </a>
              <a href={routeUrl(f)} target="_blank" rel="noopener noreferrer" className="b b-sm b-line">
                Cómo llegar<span className="sr-only"> a {f.name} (se abre en otra pestaña)</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
