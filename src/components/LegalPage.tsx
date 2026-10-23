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
    <Section pad="none" innerClassName="legal">
      <Breadcrumbs items={[{ label: crumb }]} />
      <div className="legal-columnas">
        <div className="sticky-md legal-lateral">
          <h1 className="legal-titulo">{title}</h1>
          <div className="muted meta legal-fecha">Última actualización: 23 de octubre de 2026</div>
          <Notice className="legal-borrador">
            Borrador referencial. Debe revisarlo un abogado antes de publicarse. Los textos entre corchetes son datos por completar.
          </Notice>
          <Link href={otherHref} className="tap legal-otro">{otherLabel}</Link>
        </div>
        <div className="legal-body">{children}</div>
      </div>
    </Section>
  );
}

export const H = ({ children }: { children: ReactNode }) => <h2 className="legal-h">{children}</h2>;
export const P = ({ children, last }: { children: ReactNode; last?: boolean }) => (
  <p className={last ? 'prose legal-p legal-p-ultimo' : 'prose legal-p'}>{children}</p>
);
