'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { FAQS } from '@/data/content';
import type { Guide } from '@/lib/guides';

/** Guías de primeros auxilios: una abierta a la vez. */
export function GuideAccordion({ guides }: { guides: Guide[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const uid = useId();
  return (
    <div className="grid-rule" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', alignItems: 'start' }}>
      {guides.map((g, i) => {
        const on = open === i;
        return (
          <div key={g.slug} style={{ height: '100%' }}>
            <button
              type="button"
              aria-expanded={on}
              aria-controls={`${uid}-${i}`}
              onClick={() => setOpen(on ? null : i)}
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, padding: 20, border: 0, background: on ? 'var(--color-neutral-200)' : 'var(--color-bg)', color: 'var(--color-text)', font: 'inherit', textAlign: 'left', cursor: 'pointer' }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontWeight: 800, fontSize: 19 }}>{g.title}</span>
                <span className="muted meta">{g.sub}</span>
              </span>
              <span aria-hidden style={{ fontWeight: 800, fontSize: 22, lineHeight: 1, color: 'var(--color-accent)' }}>{on ? '–' : '+'}</span>
            </button>
            <div id={`${uid}-${i}`} hidden={!on}>
              <ol style={{ margin: 0, padding: '0 20px 20px 40px', fontSize: 'var(--text-body)', lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {g.steps.map((s, k) => (
                  <li key={k}>{s}</li>
                ))}
              </ol>
              <Link href={g.href} className="b b-text" style={{ minHeight: 44, margin: '0 20px 16px', padding: '8px 0', fontSize: 'var(--text-meta)' }}>
                Ver guía completa
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Preguntas frecuentes del inicio: una abierta a la vez, la primera por defecto. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  return (
    <div style={{ flex: '3 1 560px', minWidth: 0, borderTop: '2px solid var(--color-text)' }}>
      {FAQS.map(([q, a], i) => {
        const on = open === i;
        return (
          <div key={q} style={{ borderBottom: '1px solid var(--color-divider)' }}>
            <h3 style={{ margin: 0, fontSize: 'inherit', letterSpacing: 'normal', lineHeight: 'inherit' }}>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`${uid}-${i}`}
                onClick={() => setOpen(on ? null : i)}
                className="hover-red"
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', minHeight: 60, padding: '14px 0', border: 0, background: 'transparent', color: 'inherit', font: 'inherit', fontWeight: 800, fontSize: 17, textAlign: 'left', cursor: 'pointer' }}
              >
                <span>{q}</span>
                <span aria-hidden style={{ fontSize: 22, color: 'var(--color-accent)' }}>{on ? '–' : '+'}</span>
              </button>
            </h3>
            <p id={`${uid}-${i}`} hidden={!on} className="prose" style={{ margin: '0 0 18px', color: 'var(--color-neutral-800)' }}>
              {a}
            </p>
          </div>
        );
      })}
    </div>
  );
}
