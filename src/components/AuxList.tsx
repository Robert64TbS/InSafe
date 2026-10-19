'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SHOW_MEDIA_PLACEHOLDERS } from '@/data/content';
import type { Guide } from '@/lib/guides';

const TABS = [
  ['todas', 'Todas'],
  ['personas', 'Personas'],
  ['mascotas', 'Mascotas']
] as const;

export function AuxList({ guides }: { guides: Guide[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('todas');
  const cards = guides.filter((g) => tab === 'todas' || g.cat === tab);
  return (
    <>
      <div role="group" aria-label="Tipo de guía" className="segmentos" style={{ marginBottom: 24 }}>
        {TABS.map(([k, label]) => {
          const on = tab === k;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => setTab(k)}
              className="segmento"
            >
              <span>{label}</span>
              <span className="segmento-cuenta">{k === 'todas' ? guides.length : guides.filter((g) => g.cat === k).length}</span>
            </button>
          );
        })}
      </div>
      <div className="grid-rule" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,270px),1fr))' }}>
        {cards.map((c) => (
          <Link key={c.slug} href={c.href} className="hover-neutral" style={{ display: 'flex', flexDirection: 'column', textDecoration: 'none', color: 'var(--color-text)' }}>
            {SHOW_MEDIA_PLACEHOLDERS && (
              <div className="ph" style={{ aspectRatio: '16/9' }}>
                <span>Video en preparación</span>
              </div>
            )}
            <span style={{ padding: '18px 18px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="eyebrow">{c.catLabel}</span>
              <span style={{ fontWeight: 700, fontSize: 19, lineHeight: 1.2 }}>{c.title}</span>
              <span className="muted meta">{c.sub}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
