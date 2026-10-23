import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { RegisterForm } from '@/components/RegisterForm';
import { Section } from '@/components/Section';
import { REGISTRO_ACTIVO } from '@/data/content';

export const metadata: Metadata = {
  title: 'Registrar institución',
  description: 'Si representas a una institución o conoces una que falta, envíanos sus datos. Publicar es gratuito.',
  // Con el registro apagado la página solo dice que no está disponible: no tiene sentido que la indexen.
  ...(REGISTRO_ACTIVO ? {} : { robots: { index: false } })
};

const STEPS = [
  ['01', 'Envías la solicitud', 'Con los datos de atención y de contacto.'],
  ['02', 'Verificamos', 'Contrastamos con registros oficiales y llamamos al teléfono indicado.'],
  ['03', 'Publicamos', 'Te avisamos por correo cuando la ficha esté en línea.']
];

export default function RegistrarPage() {
  if (!REGISTRO_ACTIVO) {
    return (
      <Section>
        <Breadcrumbs items={[{ label: 'Registrar institución' }]} />
        <h1 className="h-page registro-titulo">El registro de instituciones aún no está disponible</h1>
        <p className="prose registro-texto">
          Por ahora no recibimos solicitudes. Si un lugar del directorio tiene un dato equivocado, avísanos desde su ficha con «Reportar un dato incorrecto».
        </p>
        <Link href="/directorio" className="b b-lg b-dark">
          Ir al directorio
        </Link>
      </Section>
    );
  }

  return (
    <Section>
      <Breadcrumbs items={[{ label: 'Registrar institución' }]} />
      <div className="registro">
        <div className="sticky-md registro-intro">
          <h1 className="h-page registro-titulo">Registra una institución</h1>
          <p className="prose registro-texto">Si representas a una institución o conoces una que falta, envíanos sus datos. Publicar es gratuito.</p>
          <ol className="registro-pasos">
            {STEPS.map(([n, title, text]) => (
              <li key={n} className="registro-paso">
                <span aria-hidden className="registro-paso-numero">{n}</span>
                <span>
                  <strong className="registro-paso-titulo">{title}</strong>
                  <span className="muted meta">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="registro-formulario">
          <RegisterForm />
        </div>
      </div>
    </Section>
  );
}
