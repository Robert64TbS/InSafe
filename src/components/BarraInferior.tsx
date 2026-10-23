'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type SVGProps } from 'react';
import { AuxiliosIcon, BuscarIcon, CerrarIcon, DocumentoIcon, HuellaIcon, MasIcon, MenuIcon, SiguienteIcon, UbicacionIcon } from './Icons';
import { REGISTRO_ACTIVO } from '@/data/content';
import { SelectorTemaOpciones } from './SelectorTema';

type Icono = ComponentType<{ size?: number } & SVGProps<SVGSVGElement>>;

const PESTANAS: { texto: string; href: string; icono: Icono; activa: (p: string) => boolean }[] = [
  { texto: 'Cerca', href: '/#cerca', icono: UbicacionIcon, activa: (p) => p === '/' },
  { texto: 'Directorio', href: '/directorio', icono: BuscarIcon, activa: (p) => p.startsWith('/directorio') || p.startsWith('/institucion') },
  { texto: 'Auxilios', href: '/primeros-auxilios', icono: AuxiliosIcon, activa: (p) => p.startsWith('/primeros-auxilios') }
];

const EN_MAS: { texto: string; href: string; icono: Icono }[] = [
  { texto: 'Mascotas', href: '/mascotas', icono: HuellaIcon },
  ...(REGISTRO_ACTIVO ? [{ texto: 'Registrar institución', href: '/registrar', icono: MasIcon }] : []),
  { texto: 'Privacidad', href: '/privacidad', icono: DocumentoIcon },
  { texto: 'Aviso legal', href: '/aviso-legal', icono: DocumentoIcon }
];

/**
 * Navegación principal en móvil (< 720 px): barra fija abajo, al alcance del pulgar.
 * Las secciones secundarias y el tema viven en la hoja "Más". En escritorio no se muestra.
 */
export function BarraInferior() {
  const pathname = usePathname();
  // La hoja se recuerda con la ruta donde se abrió: al navegar deja de coincidir y se cierra sola.
  const [abiertaEn, setAbiertaEn] = useState<string | null>(null);
  const abierta = abiertaEn === pathname;
  const botonMas = useRef<HTMLButtonElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const masActiva = EN_MAS.some((e) => pathname.startsWith(e.href));

  const cerrar = (devolverFoco: boolean) => {
    setAbiertaEn(null);
    if (devolverFoco) botonMas.current?.focus();
  };

  // Al abrir: foco dentro de la hoja y la página de fondo sin scroll.
  useEffect(() => {
    if (!abierta) return;
    hoja.current?.querySelector<HTMLElement>('a, button')?.focus();
    const raiz = document.documentElement;
    const antes = raiz.style.overflow;
    raiz.style.overflow = 'hidden';
    return () => {
      raiz.style.overflow = antes;
    };
  }, [abierta]);

  // Esc cierra; Tab no sale de la hoja mientras está abierta.
  const alTeclear = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      cerrar(true);
      return;
    }
    if (e.key !== 'Tab' || !hoja.current) return;
    const enfocables = hoja.current.querySelectorAll<HTMLElement>('a, button');
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero.focus();
    }
  };

  return (
    <>
      <nav aria-label="Principal" className="barra-inferior">
        {PESTANAS.map(({ texto, href, icono: Icono, activa }) => (
          <Link key={href} href={href} className="pestana" aria-current={activa(pathname) ? 'page' : undefined}>
            <span className="pestana-icono">
              <Icono />
            </span>
            {texto}
          </Link>
        ))}
        <button
          ref={botonMas}
          type="button"
          className="pestana"
          aria-expanded={abierta}
          aria-controls="hoja-mas"
          aria-haspopup="dialog"
          aria-current={masActiva ? 'page' : undefined}
          onClick={() => (abierta ? cerrar(true) : setAbiertaEn(pathname))}
        >
          <span className="pestana-icono">
            <MenuIcon />
          </span>
          Más
        </button>
      </nav>

      {abierta && (
        <>
          <div className="hoja-velo" onClick={() => cerrar(true)} aria-hidden />
          <div ref={hoja} id="hoja-mas" className="hoja" role="dialog" aria-modal="true" aria-labelledby="hoja-mas-titulo" onKeyDown={alTeclear}>
            <div className="hoja-asa" aria-hidden />
            <div className="hoja-cabecera">
              <h2 id="hoja-mas-titulo" className="h-bloque">Más</h2>
              <button type="button" className="hoja-cerrar" onClick={() => cerrar(true)} aria-label="Cerrar">
                <CerrarIcon />
              </button>
            </div>
            <ul className="lista-plana hoja-lista">
              {EN_MAS.map(({ texto, href, icono: Icono }) => (
                <li key={href}>
                  {/* Cerrar también al tocar la página actual: ahí la ruta no cambia. */}
                  <Link href={href} className="hoja-item" aria-current={pathname.startsWith(href) ? 'page' : undefined} onClick={() => cerrar(false)}>
                    <Icono />
                    <span>{texto}</span>
                    <SiguienteIcon className="hoja-item-flecha" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hoja-tema">
              <span className="muted meta">Tema</span>
              <SelectorTemaOpciones />
            </div>
          </div>
        </>
      )}
    </>
  );
}
