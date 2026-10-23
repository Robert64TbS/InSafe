'use client';

import Form from 'next/form';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType, SVGProps } from 'react';
import { AuxiliosIcon, BuscarIcon, HuellaIcon, PhoneIcon, UbicacionIcon } from './Icons';
import { SelectorTema } from './SelectorTema';

type Icono = ComponentType<{ size?: number } & SVGProps<SVGSVGElement>>;

// Solo lo que sirve para encontrar ayuda. "Registrar institución" (si está activo) vive en el pie y en la hoja "Más".
// Los íconos son los mismos de la barra inferior, para que escritorio y móvil se reconozcan igual.
const NAV: { label: string; href: string; icono: Icono; active: (p: string) => boolean }[] = [
  { label: 'Cerca de ti', href: '/#cerca', icono: UbicacionIcon, active: (p) => p === '/' },
  { label: 'Directorio', href: '/directorio', icono: BuscarIcon, active: (p) => p.startsWith('/directorio') || p.startsWith('/institucion') },
  { label: 'Mascotas', href: '/mascotas', icono: HuellaIcon, active: (p) => p.startsWith('/mascotas') },
  { label: 'Primeros auxilios', href: '/primeros-auxilios', icono: AuxiliosIcon, active: (p) => p.startsWith('/primeros-auxilios') }
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="cabecera">
      <div className="container cabecera-fila">
        <Link href="/" className="marca">
          <span aria-hidden className="marca-cuadro" />
          <span>InSafe</span>
        </Link>
        {/* Atajo al directorio en escritorio ancho. En móvil ya está la pestaña Directorio de la barra inferior,
            y dentro del directorio sobra: ahí está su propio buscador. */}
        {!pathname.startsWith('/directorio') && (
          <Form action="/directorio" role="search" className="buscador-cabecera">
            <label htmlFor="buscar-cabecera" className="sr-only">
              Buscar en el directorio
            </label>
            <input id="buscar-cabecera" name="q" type="search" placeholder="Hospital, comisaría, posta…" className="buscador-cabecera-campo" />
            <button type="submit" className="buscador-cabecera-boton" aria-label="Buscar">
              <BuscarIcon size={18} />
            </button>
          </Form>
        )}
        {/* En móvil esta navegación se oculta: la reemplaza <BarraInferior />. */}
        <nav aria-label="Principal" className="site-nav">
          {NAV.map(({ label, href, icono: Icono, active }) => (
            <Link key={href} href={href} aria-current={active(pathname) ? 'page' : undefined} className="link-ink tap site-nav-enlace">
              <Icono size={16} />
              {label}
            </Link>
          ))}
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
