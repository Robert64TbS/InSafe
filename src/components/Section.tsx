import type { CSSProperties, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  id?: string;
  /** Margen vertical interno: "section" para bloques del inicio, "page" para páginas interiores, "none" si lo define el hijo. */
  pad?: 'section' | 'page' | 'none';
  /** Estilo del contenedor interno (columnas, rejillas, espaciados propios). */
  innerStyle?: CSSProperties;
  /** Estilo de la banda completa (fondo, borde). */
  style?: CSSProperties;
  /** Quita la regla inferior de 2 px (para la última banda de la página). */
  last?: boolean;
}

/** Banda de página: regla de 2 px abajo, contenedor de 1280 px y margen lateral fluido. */
export function Section({ children, id, pad = 'page', innerStyle, style, last }: Props) {
  const padClass = pad === 'section' ? 'pad-section' : pad === 'page' ? 'pad-page' : '';
  return (
    <section id={id} className={`${last ? '' : 'section'} ${id ? 'anchor' : ''}`.trim() || undefined} style={style}>
      <div className={`container ${padClass}`.trim()} style={innerStyle}>
        {children}
      </div>
    </section>
  );
}
