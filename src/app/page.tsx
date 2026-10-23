import Link from 'next/link';
import { Faq, GuideAccordion } from '@/components/Accordions';
import { ArrowIcon } from '@/components/Icons';
import { PetsTeaser } from '@/components/HomeNearbyBlocks';
import { LocateAndGoButton } from '@/components/LocateAndGoButton';
import { NearYou } from '@/components/NearYou';
import { Section } from '@/components/Section';
import { NUMBERS, REGISTRO_ACTIVO } from '@/data/content';
import { ALL_GUIDES } from '@/lib/guides';

const STEPS = [
  ['01', 'Comparte tu ubicación', 'Solo se usa en tu teléfono para calcular distancias. No la guardamos.'],
  ['02', 'Elige lo que necesitas', 'Hospital, clínica, posta, bomberos, comisaría o veterinaria. Lo más cercano aparece primero.'],
  ['03', 'Llama o ve directo', 'Con un toque llamas o abres la ruta en tu app de mapas.']
];

export default function HomePage() {
  const mainGuides = ALL_GUIDES.filter((g) => g.cat === 'personas').slice(0, 4);
  return (
    <>
      <Section pad="none" innerClassName="portada">
        <div className="split">
          <div>
            <p className="eyebrow">Perú · Directorio de emergencias</p>
            <h1 className="h-hero">Ayuda cerca de ti, cuando más la necesitas.</h1>
            <p className="lead">
              Encuentra hospitales, clínicas, postas, bomberos, comisarías y veterinarias a pocos minutos de donde estás. Sin registrarte, desde tu celular.
            </p>
            <div className="fila">
              <LocateAndGoButton />
              <Link href="/directorio" className="b b-lg b-line">Buscar en el directorio</Link>
            </div>
          </div>
          <div>
            <p className="rotulo">Toca para llamar · gratuito</p>
            <div className="grilla-numeros">
              {NUMBERS.map(([num, label, sub]) => (
                <a key={num} href={'tel:' + num} className="num-card">
                  <span className="num-numero">{num}</span>
                  <span className="num-nombre">{label}</span>
                  <span className="num-sub">{sub}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <NearYou />
      <PetsTeaser />

      <Section pad="section">
        <h2 className="h-section">Cómo funciona</h2>
        <ol className="lista-plana pasos regla-arriba">
          {STEPS.map(([n, title, text]) => (
            <li key={n} className="paso">
              <span aria-hidden className="paso-numero">{n}</span>
              <div className="paso-titulo">{title}</div>
              <p className="prose paso-texto">{text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="auxilios" pad="section">
        <div className="fila-entre" style={{ marginBottom: 24 }}>
          <h2 className="h-section" style={{ margin: 0 }}>Primeros auxilios</h2>
          <div className="fila" style={{ gap: '0 24px' }}>
            <span className="muted meta prose">Guías breves mientras llega la ayuda. En una emergencia, llama primero al 106.</span>
            <Link href="/primeros-auxilios" className="tap meta" style={{ fontWeight: 700 }}>Ver todas las guías</Link>
          </div>
        </div>
        <GuideAccordion guides={mainGuides} />
      </Section>

      <Section id="faq" pad="section" last={!REGISTRO_ACTIVO} innerStyle={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px' }}>
        <h2 className="h-section" style={{ flex: '1 1 280px', margin: 0 }}>Preguntas frecuentes</h2>
        <Faq />
      </Section>

      {REGISTRO_ACTIVO && (
        <Section pad="none" last className="banda-invertida">
          <div className="split">
            <h2 className="titulo-banda">¿Tu institución no aparece? Regístrala gratis.</h2>
            <div className="banda-acciones">
              <p>Hospitales, clínicas, postas, compañías de bomberos, comisarías y veterinarias de todo el Perú.</p>
              <Link href="/registrar" className="b b-xl b-inverso">
                <span>Enviar solicitud de registro</span>
                <ArrowIcon />
              </Link>
            </div>
          </div>
        </Section>
      )}
    </>
  );
}
