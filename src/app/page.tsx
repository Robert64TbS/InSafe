import Link from 'next/link';
import { Faq, GuideAccordion } from '@/components/Accordions';
import { ArrowIcon } from '@/components/Icons';
import { Pharmacies, PetsTeaser } from '@/components/HomeNearbyBlocks';
import { LocateAndGoButton } from '@/components/LocateAndGoButton';
import { NearYou } from '@/components/NearYou';
import { Section } from '@/components/Section';
import { NUMBERS } from '@/data/content';
import { ALL_GUIDES } from '@/lib/guides';

const STEPS = [
  ['01', 'Comparte tu ubicación', 'Solo se usa en tu teléfono para calcular distancias. No la guardamos.'],
  ['02', 'Elige lo que necesitas', 'Hospital, clínica, posta, bomberos, comisaría, farmacia o veterinaria. Lo más cercano aparece primero.'],
  ['03', 'Llama o ve directo', 'Con un toque llamas o abres la ruta en tu app de mapas.']
];

export default function HomePage() {
  const mainGuides = ALL_GUIDES.filter((g) => g.cat === 'personas').slice(0, 4);
  return (
    <>
      <Section pad="none" innerStyle={{ paddingTop: 'clamp(32px,6vw,72px)', paddingBottom: 'clamp(32px,6vw,72px)', gap: 'clamp(32px,5vw,64px)' }}>
        <div className="split" style={{ gap: 'clamp(32px,5vw,64px)' }}>
          <div>
            <p className="eyebrow" style={{ margin: '0 0 20px' }}>Perú · Directorio de emergencias</p>
            <h1 className="h-hero" style={{ lineHeight: 1.02, marginBottom: 24 }}>Ayuda cerca de ti, cuando más la necesitas.</h1>
            <p className="lead" style={{ maxWidth: 520, margin: '0 0 32px' }}>
              Encuentra hospitales, clínicas, postas, bomberos, comisarías y veterinarias a pocos minutos de donde estás. Sin registrarte, desde tu celular.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <LocateAndGoButton />
              <Link href="/directorio" className="b b-lg b-line">Buscar en el directorio</Link>
            </div>
          </div>
          <div>
            <div className="muted meta" style={{ letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>Toca para llamar · gratuito</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', borderTop: '2px solid var(--color-text)', borderLeft: '2px solid var(--color-text)' }}>
              {NUMBERS.map(([num, label, sub]) => (
                <a key={num} href={'tel:' + num} className="num-card" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '18px 18px 16px', borderRight: '2px solid var(--color-text)', borderBottom: '2px solid var(--color-text)', minHeight: 132 }}>
                  <span style={{ fontWeight: 800, fontSize: 'clamp(40px,4.4vw,60px)', lineHeight: 1, letterSpacing: '-0.03em' }}>{num}</span>
                  <span style={{ fontWeight: 800, fontSize: 'var(--text-body)', marginTop: 'auto' }}>{label}</span>
                  <span className="num-sub">{sub}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <NearYou />
      <PetsTeaser />
      <Pharmacies />

      <Section pad="section">
        <h2 className="h-section" style={{ margin: '0 0 28px' }}>Cómo funciona</h2>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', borderTop: '2px solid var(--color-text)' }}>
          {STEPS.map(([n, title, text]) => (
            <li key={n} style={{ padding: '20px 24px 8px 0' }}>
              <div aria-hidden style={{ fontWeight: 800, fontSize: 44, color: 'var(--color-accent)', lineHeight: 1, marginBottom: 16 }}>{n}</div>
              <div style={{ fontWeight: 800, fontSize: 19, marginBottom: 6 }}>{title}</div>
              <p className="prose" style={{ margin: 0, color: 'var(--color-neutral-800)' }}>{text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="auxilios" pad="section">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginBottom: 24 }}>
          <h2 className="h-section" style={{ margin: 0 }}>Primeros auxilios</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 24px' }}>
            <span className="muted meta prose">Guías breves mientras llega la ayuda. En una emergencia, llama primero al 106.</span>
            <Link href="/primeros-auxilios" className="tap" style={{ fontWeight: 800, fontSize: 'var(--text-meta)' }}>Ver todas las guías</Link>
          </div>
        </div>
        <GuideAccordion guides={mainGuides} />
      </Section>

      <Section id="faq" pad="section" innerStyle={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px' }}>
        <h2 className="h-section" style={{ flex: '1 1 280px', margin: 0 }}>Preguntas frecuentes</h2>
        <Faq />
      </Section>

      <Section pad="none" last style={{ background: 'var(--color-action)', color: 'var(--color-bg)' }} innerStyle={{ paddingTop: 'clamp(48px,7vw,96px)', paddingBottom: 'clamp(48px,7vw,96px)' }}>
        <div className="split" style={{ gap: 32 }}>
          <h2 style={{ fontSize: 'clamp(36px,5.5vw,72px)', lineHeight: 1, letterSpacing: '-0.03em', margin: 0, textWrap: 'balance' }}>¿Tu institución no aparece? Regístrala gratis.</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
            <p style={{ fontSize: 17, margin: 0, maxWidth: 440 }}>Hospitales, clínicas, postas, compañías de bomberos, comisarías, farmacias y veterinarias de todo el Perú.</p>
            <Link href="/registrar" className="b b-xl b-ink">
              <span>Enviar solicitud de registro</span>
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
