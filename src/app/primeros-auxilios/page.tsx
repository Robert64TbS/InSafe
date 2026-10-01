import type { Metadata } from 'next';
import { AuxList } from '@/components/AuxList';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Section } from '@/components/Section';
import { ALL_GUIDES } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Primeros auxilios',
  description: 'Guías paso a paso para personas y mascotas mientras llega la ayuda. En una emergencia, llama al 106.'
};

export default function PrimerosAuxiliosPage() {
  return (
    <Section>
      <Breadcrumbs items={[{ label: 'Primeros auxilios' }]} />
      <div className="split" style={{ gap: '24px 64px', marginBottom: 32 }}>
        <h1 className="h-hero">Primeros auxilios</h1>
        <div>
          <p className="lead" style={{ margin: '0 0 16px', maxWidth: 480 }}>
            Guías paso a paso para usar mientras llega la ayuda. No reemplazan una capacitación.
          </p>
          <a href="tel:106" className="b b-lg b-red">En una emergencia, llama al 106</a>
        </div>
      </div>
      <AuxList guides={ALL_GUIDES} />
    </Section>
  );
}
