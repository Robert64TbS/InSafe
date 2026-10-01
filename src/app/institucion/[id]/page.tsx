import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { InstitutionView } from '@/components/InstitutionView';
import { NearInstitution } from '@/components/NearInstitution';
import { Section } from '@/components/Section';
import { TYPES } from '@/data/content';
import { buildDetail, nearbyOf } from '@/lib/detail';
import { DIRECTORY } from '@/lib/directory';

export function generateStaticParams() {
  return DIRECTORY.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<'/institucion/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const p = DIRECTORY.find((x) => x.id === id);
  if (!p) return { title: 'Institución' };
  return {
    title: p.name,
    description: `${TYPES[p.type]} en ${p.city}, ${p.dept}. ${p.address}. Teléfono ${p.phone}.`
  };
}

export default async function InstitucionPage({ params }: PageProps<'/institucion/[id]'>) {
  const { id } = await params;
  const content = (() => {
    // Los ids "n…" son lugares de ejemplo generados alrededor de la ubicación del usuario.
    if (id.startsWith('n')) return <NearInstitution id={id} />;
    const p = DIRECTORY.find((x) => x.id === id);
    if (!p) notFound();
    return (
      <>
        <Breadcrumbs items={[{ label: 'Directorio', href: '/directorio' }, { label: p.name }]} />
        <InstitutionView det={buildDetail(p)} nearby={nearbyOf(p, DIRECTORY.filter((x) => x.dept === p.dept))} />
      </>
    );
  })();

  return <Section>{content}</Section>;
}
