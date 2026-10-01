'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { PhoneIcon } from './Icons';

const NAV: { label: string; href: string; active: (p: string) => boolean }[] = [
  { label: 'Cerca de ti', href: '/#cerca', active: (p) => p === '/' },
  { label: 'Directorio', href: '/directorio', active: (p) => p.startsWith('/directorio') || p.startsWith('/institucion') },
  { label: 'Mascotas', href: '/mascotas', active: (p) => p.startsWith('/mascotas') },
  { label: 'Primeros auxilios', href: '/primeros-auxilios', active: (p) => p.startsWith('/primeros-auxilios') },
  { label: 'Registrar', href: '/registrar', active: (p) => p.startsWith('/registrar') }
];

export function Header() {
  const pathname = usePathname();
  // El menú móvil se recuerda junto con la ruta donde se abrió: al navegar deja de coincidir y se cierra solo.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 1000, background: 'var(--color-bg)', borderBottom: '2px solid var(--color-divider)' }}>
      <div className="container" style={{ paddingTop: 12, paddingBottom: 12, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 24px' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 'auto', textDecoration: 'none', color: 'var(--color-text)', fontWeight: 800, fontSize: 19, letterSpacing: '-0.01em' }}>
          <span style={{ width: 18, height: 18, background: 'var(--color-accent)', display: 'block' }} />
          <span>InSafe</span>
        </Link>
        <button
          type="button"
          className="b b-md b-line nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpenAt(open ? null : pathname)}
        >
          {open ? 'Cerrar' : 'Menú'}
        </button>
        <nav id="site-nav" aria-label="Principal" className="site-nav" data-open={open}>
          {NAV.map((n) => {
            const on = n.active(pathname);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? 'page' : undefined}
                className="link-ink tap"
                style={{ color: on ? 'var(--color-accent-700)' : undefined, fontWeight: on ? 800 : 400 }}
              >
                {n.label}
              </Link>
            );
          })}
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
