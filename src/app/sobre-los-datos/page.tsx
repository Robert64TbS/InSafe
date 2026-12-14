import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CifrasDatos } from '@/components/CifrasDatos';
import { Section } from '@/components/Section';
import { REPORTES_ACTIVO } from '@/data/content';

export const metadata: Metadata = {
  title: 'Sobre los datos',
  description: 'De dónde salen los lugares del directorio, cuántos hay y qué tan completos están.'
};

/** Límites de los datos que ya conocemos. Se dicen con calma: sirven para decidir cuándo llamar antes de ir. */
const LIMITES = [
  'Todavía no verificamos los lugares uno por uno: se publican tal como los da cada fuente.',
  'Solo sabemos que un lugar atiende las 24 horas cuando la fuente lo dice. Si no lo dice, la ficha muestra «Sin horario registrado».',
  'Algunas ubicaciones son aproximadas: la fuente pone varios lugares en el mismo punto, casi siempre el centro de la ciudad.',
  'Las comisarías casi nunca tienen teléfono, porque el MININTER no lo publica. Para la policía, llama al 105.',
  'Los datos se vuelven a generar cada vez que se publica el sitio. La fecha de cada fuente está arriba.'
];

export default function SobreLosDatosPage() {
  return (
    <Section>
      <Breadcrumbs items={[{ label: 'Sobre los datos' }]} />
      <div className="datos">
        <h1 className="h-page datos-titulo">Sobre los datos</h1>
        <p className="lead datos-lead">De dónde sale cada lugar del directorio, cuántos hay y qué tan completos están. Antes de ir a un lugar, llama para confirmar.</p>
        <CifrasDatos />
        <section aria-labelledby="limites-titulo" className="datos-bloque">
          <h2 id="limites-titulo" className="h-section datos-subtitulo">
            Límites que conocemos
          </h2>
          <ul className="prose datos-limites">
            {LIMITES.map((l) => (
              <li key={l}>{l}</li>
            ))}
            {REPORTES_ACTIVO && <li>Si encuentras un dato equivocado, avísanos desde la ficha del lugar con «Reportar un dato incorrecto».</li>}
          </ul>
        </section>
      </div>
    </Section>
  );
}
