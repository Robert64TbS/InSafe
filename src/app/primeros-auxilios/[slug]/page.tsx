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
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '40px 56px', alignItems: 'flex-start' }}>
        <div style={{ flex: '3 1 560px', minWidth: 0 }}>
          <h1 className="h-page" style={{ margin: '0 0 12px' }}>{g.title}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px', marginBottom: 28 }}>
            <span className="chip">{g.catLabel}</span>
            <p style={{ fontSize: 18, margin: 0, color: 'var(--color-neutral-800)' }}>{g.sub}</p>
          </div>
          {SHOW_MEDIA_PLACEHOLDERS && (
            <div className="ph" style={{ aspectRatio: '16/9', border: '2px solid var(--color-text)', marginBottom: 8 }}>
              <span>Video en preparación · {g.title}</span>
            </div>
          )}
          <h2 style={{ fontSize: 'clamp(26px,3vw,36px)', letterSpacing: '-0.02em', margin: '40px 0 20px' }}>Paso a paso</h2>
          <ol style={{ listStyle: 'none', margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: 24, borderTop: '2px solid var(--color-text)', padding: '20px 0 0' }}>
            {g.steps.map((text, i) => (
              <li key={i} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {SHOW_MEDIA_PLACEHOLDERS && (
                  <div className="ph" style={{ aspectRatio: '4/3' }}>
                    <span>Ilustración en preparación · paso {i + 1}</span>
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '40px minmax(0,1fr)', gap: 8 }}>
                  <span aria-hidden style={{ fontWeight: 800, fontSize: 28, lineHeight: 1, color: 'var(--color-accent)' }}>{i + 1}</span>
                  <span style={{ fontSize: 'var(--text-body)', lineHeight: 1.5 }}>{text}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <aside aria-label="Cuándo pedir ayuda" className="sticky-md" style={{ flex: '1 1 280px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ border: '2px solid var(--color-accent)', padding: 20 }}>
            <h2 style={{ fontWeight: 800, fontSize: 19, margin: '0 0 8px', letterSpacing: 'normal' }}>{pet ? 'Ve al veterinario si…' : 'Llama al 106 si…'}</h2>
            <p style={{ margin: '0 0 16px', fontSize: 'var(--text-body)' }}>{g.call}</p>
            {pet ? (
              <Link href="/mascotas" className="b b-lg b-red" style={{ display: 'flex' }}>Ver veterinarias cerca</Link>
            ) : (
              <a href="tel:106" className="b b-lg b-red" style={{ display: 'flex' }}>Llamar al 106</a>
            )}
          </div>
          <div style={{ borderTop: '2px solid var(--color-text)', paddingTop: 16 }}>
            <h2 style={{ fontWeight: 800, fontSize: 17, margin: '0 0 10px', letterSpacing: 'normal' }}>Evita</h2>
            <ul style={{ margin: 0, padding: '0 0 0 18px', fontSize: 'var(--text-body)', lineHeight: 1.5, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {g.dont.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
          <p className="muted meta" style={{ margin: 0, borderTop: '1px solid var(--color-divider)', paddingTop: 14 }}>
            Contenido referencial: todavía no lo ha validado {pet ? 'un médico veterinario' : 'un profesional de la salud'}. No reemplaza una capacitación ni la atención profesional.
          </p>
        </aside>
      </div>
      <nav aria-label="Otras guías" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginTop: 48, borderTop: '2px solid var(--color-divider)', paddingTop: 16 }}>
        <Link href={prev.href} className="link-ink" style={{ display: 'flex', flexDirection: 'column', gap: 2, minHeight: 44 }}>
          <span className="muted meta">← Anterior</span>
          <span style={{ fontWeight: 800, fontSize: 'var(--text-body)' }}>{prev.title}</span>
        </Link>
        <Link href={next.href} className="link-ink" style={{ display: 'flex', flexDirection: 'column', gap: 2, minHeight: 44, textAlign: 'right' }}>
          <span className="muted meta">Siguiente →</span>
          <span style={{ fontWeight: 800, fontSize: 'var(--text-body)' }}>{next.title}</span>
        </Link>
      </nav>
    </Section>
  );
}
