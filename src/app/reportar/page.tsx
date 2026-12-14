import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { FormularioReporte } from '@/components/FormularioReporte';
import { Section } from '@/components/Section';
import { REPORTES_ACTIVO } from '@/data/content';

export const metadata: Metadata = {
  title: 'Reportar un dato incorrecto',
  description: 'Avísanos si un teléfono, dirección u horario del directorio no es correcto.',
  // Con los reportes apagados la página solo dice que no está disponible: no tiene sentido que la indexen.
  ...(REPORTES_ACTIVO ? {} : { robots: { index: false } })
};

export default function ReportarPage() {
  const migas = <Breadcrumbs items={[{ label: 'Directorio', href: '/directorio' }, { label: 'Reportar un dato incorrecto' }]} />;
  if (!REPORTES_ACTIVO) {
    return (
      <Section>
        {migas}
        <div className="reporte">
          <h1 className="h-page reporte-titulo">Los reportes de datos aún no están disponibles</h1>
          <p className="lead reporte-texto">Por ahora no recibimos avisos de datos incorrectos. Si vas a ir a un lugar, llama antes para confirmar.</p>
          <Link href="/directorio" className="b b-lg b-dark">
            Ir al directorio
          </Link>
        </div>
      </Section>
    );
  }

  return (
    <Section>
      {migas}
      <div className="reporte">
        <h1 className="h-page reporte-titulo">Reportar un dato incorrecto</h1>
        <p className="lead reporte-texto">Un teléfono equivocado puede costar minutos en una emergencia. Gracias por avisarnos.</p>
        <Suspense fallback={null}>
          <FormularioReporte />
        </Suspense>
      </div>
    </Section>
  );
}
