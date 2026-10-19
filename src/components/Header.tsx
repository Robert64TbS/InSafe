'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PhoneIcon } from './Icons';
import { SelectorTema } from './SelectorTema';

const NAV: { label: string; href: string; active: (p: string) => boolean }[] = [
  { label: 'Cerca de ti', href: '/#cerca', active: (p) => p === '/' },
  { label: 'Directorio', href: '/directorio', active: (p) => p.startsWith('/directorio') || p.startsWith('/institucion') },
  { label: 'Mascotas', href: '/mascotas', active: (p) => p.startsWith('/mascotas') },
  { label: 'Primeros auxilios', href: '/primeros-auxilios', active: (p) => p.startsWith('/primeros-auxilios') },
  { label: 'Registrar', href: '/registrar', active: (p) => p.startsWith('/registrar') }
];

export function Header() {
  const pathname = usePathname();

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 1000, background: 'var(--color-bg)', borderBottom: 'var(--borde)' }}>
      <div className="container" style={{ paddingTop: 12, paddingBottom: 12, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 24px' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, marginRight: 'auto', textDecoration: 'none', color: 'var(--color-text)', fontWeight: 700, fontSize: 19, letterSpacing: '-0.01em' }}>
          <span style={{ width: 18, height: 18, background: 'var(--color-accent)', borderRadius: 'var(--radius-sm)', display: 'block' }} />
          <span>InSafe</span>
        </Link>
        {/* En móvil esta navegación se oculta: la reemplaza <BarraInferior />. */}
        <nav aria-label="Principal" className="site-nav">
          {NAV.map((n) => {
            const on = n.active(pathname);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? 'page' : undefined}
                className="link-ink tap"
              >
                {n.label}
              </Link>
            );
          })}
          <SelectorTema />
        </nav>
        <a href="tel:106" className="b b-md b-red">
          <PhoneIcon />
          <span className="call-long">Ambulancia 106</span>
          <span className="call-short">Llamar 106</span>
        </a>
      </div>
    </header>
  );
}
