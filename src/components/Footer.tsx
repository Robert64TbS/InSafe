import Link from 'next/link';

const label = { fontSize: 'var(--text-label)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-neutral-700)', marginBottom: 4 } as const;
const col = { display: 'flex', flexDirection: 'column', fontSize: 'var(--text-meta)' } as const;

export function Footer() {
  return (
    <footer style={{ borderTop: '2px solid var(--color-divider)' }}>
      <div className="container" style={{ paddingTop: 'clamp(32px,5vw,48px)', paddingBottom: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,180px),1fr))', gap: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 18 }}>
            <span style={{ width: 16, height: 16, background: 'var(--color-accent)', display: 'block' }} />
            <span>InSafe</span>
          </div>
          <span className="muted meta" style={{ maxWidth: 240 }}>Directorio de servicios de emergencia del Perú.</span>
        </div>
        <div style={col}>
          <span style={label}>Explorar</span>
          <Link href="/#cerca" className="link-ink tap-coarse">Cerca de ti</Link>
          <Link href="/directorio" className="link-ink tap-coarse">Directorio nacional</Link>
          <Link href="/mascotas" className="link-ink tap-coarse">Mascotas</Link>
          <Link href="/primeros-auxilios" className="link-ink tap-coarse">Primeros auxilios</Link>
        </div>
        <div style={col}>
          <span style={label}>Instituciones</span>
          <Link href="/registrar" className="link-ink tap-coarse">Registrar institución</Link>
          <Link href="/#faq" className="link-ink tap-coarse">Preguntas frecuentes</Link>
        </div>
        <div style={col}>
          <span style={label}>Legal</span>
          <Link href="/privacidad" className="link-ink tap-coarse">Política de privacidad</Link>
          <Link href="/aviso-legal" className="link-ink tap-coarse">Aviso legal</Link>
        </div>
      </div>
      <div className="container muted meta" style={{ paddingTop: 16, paddingBottom: 32, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, borderTop: '1px solid var(--color-divider)' }}>
        <span>InSafe · Versión de prueba</span>
        <span>Mapa © colaboradores de OpenStreetMap · © CARTO</span>
      </div>
    </footer>
  );
}
