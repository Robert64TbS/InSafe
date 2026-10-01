import Link from 'next/link';
import { Section } from '@/components/Section';

export default function NotFound() {
  return (
    <Section>
      <h1 className="h-hero" style={{ marginBottom: 16 }}>No encontramos esta página</h1>
      <p className="lead" style={{ margin: '0 0 24px', maxWidth: 480 }}>
        Puede que el enlace haya cambiado. Si es una emergencia, llama al 106 (ambulancia), 116 (bomberos) o 105 (policía).
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <Link href="/" className="b b-lg b-red">Ir al inicio</Link>
        <Link href="/directorio" className="b b-lg b-line">Buscar en el directorio</Link>
      </div>
    </Section>
  );
}
