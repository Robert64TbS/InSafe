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
    <div className="grid-rule grilla-guias">
      {guides.map((g, i) => {
        const on = open === i;
        return (
          <div key={g.slug} className="guia-item">
            <button
              type="button"
              aria-expanded={on}
              aria-controls={`${uid}-${i}`}
              onClick={() => setOpen(on ? null : i)}
              className="guia-boton"
            >
              <span className="guia-encabezado">
                <span className="guia-titulo">{g.title}</span>
                <span className="muted meta">{g.sub}</span>
              </span>
              <span aria-hidden className="guia-signo">{on ? '–' : '+'}</span>
            </button>
            <div id={`${uid}-${i}`} hidden={!on}>
              <ol className="guia-pasos">
                {g.steps.map((s, k) => (
                  <li key={k}>{s}</li>
                ))}
              </ol>
              <Link href={g.href} className="b b-text guia-enlace">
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
    <div style={{ flex: '3 1 560px', minWidth: 0, borderTop: 'var(--borde)' }}>
      {FAQS.map(([q, a], i) => {
        const on = open === i;
        return (
          <div key={q} style={{ borderBottom: 'var(--borde)' }}>
            <h3 style={{ margin: 0, fontSize: 'inherit', letterSpacing: 'normal', lineHeight: 'inherit' }}>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`${uid}-${i}`}
                onClick={() => setOpen(on ? null : i)}
                className="hover-ink"
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', minHeight: 60, padding: '14px 0', border: 0, background: 'transparent', color: 'inherit', font: 'inherit', fontWeight: 700, fontSize: 17, textAlign: 'left', cursor: 'pointer' }}
              >
                <span>{q}</span>
                <span aria-hidden style={{ fontSize: 22, color: 'var(--color-text)' }}>{on ? '–' : '+'}</span>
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
