import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { RegisterForm } from '@/components/RegisterForm';
import { Section } from '@/components/Section';

export const metadata: Metadata = {
  title: 'Registrar institución',
  description: 'Si representas a una institución o conoces una que falta, envíanos sus datos. Publicar es gratuito.'
};

const STEPS = [
  ['01', 'Envías la solicitud', 'Con los datos de atención y de contacto.'],
  ['02', 'Verificamos', 'Contrastamos con registros oficiales y llamamos al teléfono indicado.'],
  ['03', 'Publicamos', 'Te avisamos por correo cuando la ficha esté en línea.']
];

export default function RegistrarPage() {
  return (
    <Section>
      <Breadcrumbs items={[{ label: 'Registrar institución' }]} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '40px 64px', alignItems: 'flex-start' }}>
        <div className="sticky-md" style={{ flex: '1 1 320px' }}>
          <h1 className="h-page" style={{ margin: '0 0 16px', textWrap: 'balance' }}>Registra una institución</h1>
          <p className="prose" style={{ margin: '0 0 32px', maxWidth: 440, color: 'var(--color-neutral-800)' }}>
            Si representas a una institución o conoces una que falta, envíanos sus datos. Publicar es gratuito.
          </p>
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: '2px solid var(--color-text)' }}>
            {STEPS.map(([n, title, text]) => (
              <li key={n} style={{ display: 'grid', gridTemplateColumns: '48px minmax(0,1fr)', gap: 12, padding: '16px 0', borderBottom: '1px solid var(--color-divider)' }}>
                <span aria-hidden style={{ fontWeight: 800, fontSize: 24, color: 'var(--color-accent)' }}>{n}</span>
                <span>
                  <strong style={{ display: 'block', fontSize: 'var(--text-body)', marginBottom: 2 }}>{title}</strong>
                  <span className="muted meta">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div style={{ flex: '2 1 520px', minWidth: 0 }}>
          <RegisterForm />
        </div>
      </div>
    </Section>
  );
}
