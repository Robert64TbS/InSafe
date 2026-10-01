import type { Metadata } from 'next';
import { GuideAccordion } from '@/components/Accordions';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PetsHero, VetsNearby } from '@/components/PetsExplorer';
import { Section } from '@/components/Section';
import { ALL_GUIDES } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Emergencias para tu mascota',
  description: 'Veterinarias cerca de ti, cuáles atienden las 24 horas y qué hacer mientras llegas.'
};

export default function MascotasPage() {
  const petGuides = ALL_GUIDES.filter((g) => g.cat === 'mascotas');
  return (
    <>
      <Section>
        <Breadcrumbs items={[{ label: 'Mascotas' }]} />
        <PetsHero />
        <VetsNearby />
      </Section>
      <Section pad="section">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginBottom: 24 }}>
          <h2 className="h-section" style={{ margin: 0 }}>Mientras llegas al veterinario</h2>
          <span className="muted meta prose">Orientación básica. No reemplaza la atención de un médico veterinario.</span>
        </div>
        <GuideAccordion guides={petGuides} />
      </Section>
    </>
  );
}
