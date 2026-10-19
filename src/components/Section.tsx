import type { CSSProperties, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  id?: string;
  /** Margen vertical interno: "section" para bloques del inicio, "page" para páginas interiores, "none" si lo define el hijo. */
  pad?: 'section' | 'page' | 'none';
  /** Clase de la banda completa (fondo, variante). Preferible a `style`. */
  className?: string;
  /** Clase del contenedor interno (columnas, rejillas). Preferible a `innerStyle`. */
  innerClassName?: string;
  /** Estilo del contenedor interno (columnas, rejillas, espaciados propios). */
  innerStyle?: CSSProperties;
  /** Estilo de la banda completa (fondo, borde). */
  style?: CSSProperties;
  /** Quita la regla inferior (para la última banda de la página). */
  last?: boolean;
}

const clases = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ') || undefined;

/** Banda de página: regla inferior de 1 px, contenedor de 1280 px y margen lateral fluido. */
export function Section({ children, id, pad = 'page', className, innerClassName, innerStyle, style, last }: Props) {
  const padClass = pad === 'section' ? 'pad-section' : pad === 'page' ? 'pad-page' : undefined;
  return (
    <section id={id} className={clases(!last && 'section', id && 'anchor', className)} style={style}>
      <div className={clases('container', padClass, innerClassName)} style={innerStyle}>
        {children}
      </div>
    </section>
  );
}
