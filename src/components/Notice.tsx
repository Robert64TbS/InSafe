import type { CSSProperties, ReactNode } from 'react';

/** Aviso tintado con el acento. `alert` lo anuncia de inmediato a lectores de pantalla (errores). */
export function Notice({ children, alert, style, id, tabIndex }: { children: ReactNode; alert?: boolean; style?: CSSProperties; id?: string; tabIndex?: number }) {
  return (
    <div id={id} tabIndex={tabIndex} role={alert ? 'alert' : undefined} className="notice" style={style}>
      {children}
    </div>
  );
}
