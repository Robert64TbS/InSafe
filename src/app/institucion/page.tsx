import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EstadoCarga } from '@/components/EstadoCarga';
import { FichaInstitucion } from '@/components/FichaInstitucion';
import { Section } from '@/components/Section';

export const metadata: Metadata = {
  title: 'Institución',
  description: 'Dirección, teléfono, horario y cómo llegar a hospitales, clínicas, postas, bomberos, comisarías, farmacias y veterinarias del Perú.'
};

// La ficha depende de ?id=, que solo se conoce en el navegador: el sitio se publica como archivos estáticos.
export default function InstitucionPage() {
  return (
    <Section>
      <Suspense fallback={<EstadoCarga estado="cargando" que="la ficha" />}>
        <FichaInstitucion />
      </Suspense>
    </Section>
  );
}
