import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Section } from '@/components/Section';
import { SHOW_MEDIA_PLACEHOLDERS } from '@/data/content';
import { ALL_GUIDES } from '@/lib/guides';

export function generateStaticParams() {
  return ALL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<'/primeros-auxilios/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const g = ALL_GUIDES.find((x) => x.slug === slug);
  if (!g) return { title: 'Primeros auxilios' };
  return { title: `${g.title} · Primeros auxilios`, description: `${g.sub}. ${g.steps[0]}` };
}

export default async function GuiaPage({ params }: PageProps<'/primeros-auxilios/[slug]'>) {
  const { slug } = await params;
  const gi = ALL_GUIDES.findIndex((g) => g.slug === slug);
  if (gi < 0) notFound();
  const g = ALL_GUIDES[gi];
  const prev = ALL_GUIDES[(gi - 1 + ALL_GUIDES.length) % ALL_GUIDES.length];
  const next = ALL_GUIDES[(gi + 1) % ALL_GUIDES.length];
  const pet = g.cat === 'mascotas';

  return (
    <Section>
      <Breadcrumbs items={[{ label: 'Primeros auxilios', href: '/primeros-auxilios' }, { label: g.title }]} />
      <div className="guia">
        <div className="guia-principal">
          <h1 className="h-page">{g.title}</h1>
          <div className="guia-subtitulo">
            <span className="chip">{g.catLabel}</span>
            <p>{g.sub}</p>
          </div>
          {SHOW_MEDIA_PLACEHOLDERS && (
            <div className="ph guia-video">
              <span>Video en preparación · {g.title}</span>
            </div>
          )}
          <h2 className="h-guia">Paso a paso</h2>
          <ol className="lista-plana pasos-guia regla-arriba">
            {g.steps.map((text, i) => (
              <li key={i} className="paso-guia">
                {SHOW_MEDIA_PLACEHOLDERS && (
                  <div className="ph">
                    <span>Ilustración en preparación · paso {i + 1}</span>
                  </div>
                )}
                <div className="paso-guia-texto">
                  <span aria-hidden className="paso-numero">{i + 1}</span>
                  <span>{text}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <aside aria-label="Cuándo pedir ayuda" className="guia-lateral sticky-md">
          <div className="caja-urgencia">
            <h2 className="h-bloque">{pet ? 'Ve al veterinario si…' : 'Llama al 106 si…'}</h2>
            <p>{g.call}</p>
            {pet ? (
              <Link href="/mascotas" className="b b-lg b-red">Ver veterinarias cerca</Link>
            ) : (
              <a href="tel:106" className="b b-lg b-red">Llamar al 106</a>
            )}
          </div>
          <div className="regla-arriba" style={{ paddingTop: 16 }}>
            <h2 className="h-bloque">Evita</h2>
            <ul className="lista-evita">
              {g.dont.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
          <p className="muted meta nota-referencial">
            Contenido referencial: todavía no lo ha validado {pet ? 'un médico veterinario' : 'un profesional de la salud'}. No reemplaza una capacitación ni la atención profesional.
          </p>
        </aside>
      </div>
      <nav aria-label="Otras guías" className="nav-guias">
        <Link href={prev.href} className="link-ink">
          <span className="muted meta">← Anterior</span>
          <span className="nav-guias-titulo">{prev.title}</span>
        </Link>
        <Link href={next.href} className="link-ink">
          <span className="muted meta">Siguiente →</span>
          <span className="nav-guias-titulo">{next.title}</span>
        </Link>
      </nav>
    </Section>
  );
}
