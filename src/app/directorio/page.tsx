import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Directorio } from '@/components/Directorio';
import { EstadoCarga } from '@/components/EstadoCarga';
import { Section } from '@/components/Section';

export const metadata: Metadata = {
  title: 'Directorio nacional',
  description: 'Busca hospitales, clínicas, postas, bomberos, comisarías, farmacias y veterinarias por nombre, departamento y tipo en todo el Perú.'
};

// Los filtros viven en la URL (?q=&depto=&tipo=&h24=1&pagina=) y se aplican en el navegador:
// el sitio se publica como archivos estáticos, sin servidor que los lea.
export default function DirectorioPage() {
  return (
    <Section>
      <Breadcrumbs items={[{ label: 'Directorio' }]} />
      <Suspense
        fallback={
          <>
            <h1 className="h-page" style={{ marginBottom: 28 }}>Directorio nacional</h1>
            <EstadoCarga estado="cargando" que="el directorio" filas={6} />
          </>
        }
      >
        <Directorio />
      </Suspense>
    </Section>
  );
}
