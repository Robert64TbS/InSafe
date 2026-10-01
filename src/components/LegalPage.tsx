import Link from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumbs } from './Breadcrumbs';
import { Notice } from './Notice';
import { Section } from './Section';

interface Props {
  title: string;
  crumb: string;
  otherHref: string;
  otherLabel: string;
  children: ReactNode;
}

export function LegalPage({ title, crumb, otherHref, otherLabel, children }: Props) {
  return (
    <Section pad="none" innerStyle={{ paddingTop: 'clamp(24px,4vw,40px)', paddingBottom: 'clamp(40px,6vw,72px)' }}>
      <Breadcrumbs items={[{ label: crumb }]} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 64px', alignItems: 'flex-start' }}>
        <div className="sticky-md" style={{ flex: '1 1 280px' }}>
          <h1 style={{ fontSize: 'clamp(36px,5vw,60px)', lineHeight: 1, letterSpacing: '-0.03em', margin: '0 0 16px' }}>{title}</h1>
          <div className="muted meta" style={{ marginBottom: 16 }}>Última actualización: 1 de octubre de 2026</div>
          <Notice style={{ maxWidth: 340 }}>
            Borrador referencial. Debe revisarlo un abogado antes de publicarse. Los textos entre corchetes son datos por completar.
          </Notice>
          <Link href={otherHref} className="tap" style={{ marginTop: 12, fontWeight: 800, fontSize: 'var(--text-meta)' }}>{otherLabel}</Link>
        </div>
        <div className="legal-body" style={{ flex: '2 1 560px', minWidth: 0, fontSize: 'var(--text-body)', lineHeight: 1.6, borderTop: '2px solid var(--color-text)' }}>{children}</div>
      </div>
    </Section>
  );
}

export const H = ({ children }: { children: ReactNode }) => (
  <h2 style={{ fontSize: 20, margin: '24px 0 8px', letterSpacing: 'normal', lineHeight: 1.12, maxWidth: 'var(--measure)' }}>{children}</h2>
);
export const P = ({ children, last }: { children: ReactNode; last?: boolean }) => (
  <p className="prose" style={{ margin: last ? 0 : '0 0 12px' }}>{children}</p>
);
