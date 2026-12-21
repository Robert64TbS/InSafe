import Link from 'next/link';
import { REGISTRO_ACTIVO } from '@/data/content';

export function Footer() {
  return (
    <footer className="pie">
      <div className="container pie-columnas">
        <div className="pie-marca">
          <div className="pie-logo">
            <span aria-hidden className="pie-logo-cuadro" />
            <span>InSafe</span>
          </div>
          <span className="muted meta pie-descripcion">Directorio de servicios de emergencia del Perú.</span>
        </div>
        <div className="pie-columna pie-explorar">
          <span className="pie-rotulo">Explorar</span>
          <Link href="/#cerca" className="link-ink tap-coarse">Cerca de ti</Link>
          <Link href="/directorio" className="link-ink tap-coarse">Directorio nacional</Link>
          <Link href="/mascotas" className="link-ink tap-coarse">Mascotas</Link>
          <Link href="/primeros-auxilios" className="link-ink tap-coarse">Primeros auxilios</Link>
        </div>
        <div className="pie-columna">
          <span className="pie-rotulo">{REGISTRO_ACTIVO ? 'Instituciones' : 'Ayuda'}</span>
          {REGISTRO_ACTIVO && <Link href="/registrar" className="link-ink tap-coarse">Registrar institución</Link>}
          <Link href="/#faq" className="link-ink tap-coarse">Preguntas frecuentes</Link>
          <Link href="/sobre-los-datos" className="link-ink tap-coarse">Sobre los datos</Link>
        </div>
        <div className="pie-columna">
          <span className="pie-rotulo">Legal</span>
          <Link href="/privacidad" className="link-ink tap-coarse">Política de privacidad</Link>
          <Link href="/aviso-legal" className="link-ink tap-coarse">Aviso legal</Link>
        </div>
      </div>
      <div className="container muted meta pie-final">
        <span>
          InSafe · Versión de prueba · Un proyecto de{' '}
          <a href="https://inscode.pe" target="_blank" rel="noopener noreferrer" className="link-ink">
            InsCode<span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        </span>
        {/* OSM (ODbL) y el MININTER piden citar la fuente donde se usan sus datos. */}
        <span>Comisarías: MININTER – PNP, PP 0030 · Mapa, bomberos y teléfonos de comisarías © colaboradores de OpenStreetMap (ODbL) · © CARTO</span>
      </div>
    </footer>
  );
}
