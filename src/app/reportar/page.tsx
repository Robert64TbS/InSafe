import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { FormularioReporte } from '@/components/FormularioReporte';
import { Section } from '@/components/Section';

export const metadata: Metadata = {
  title: 'Reportar un dato incorrecto',
  description: 'Avísanos si un teléfono, dirección u horario del directorio no es correcto.'
};

export default function ReportarPage() {
  return (
    <Section>
      <Breadcrumbs items={[{ label: 'Directorio', href: '/directorio' }, { label: 'Reportar un dato incorrecto' }]} />
      <div style={{ maxWidth: 640 }}>
        <h1 className="h-page" style={{ marginBottom: 12 }}>Reportar un dato incorrecto</h1>
        <p className="lead" style={{ margin: '0 0 28px' }}>Un teléfono equivocado puede costar minutos en una emergencia. Gracias por avisarnos.</p>
        <Suspense fallback={null}>
          <FormularioReporte />
        </Suspense>
      </div>
    </Section>
  );
}
