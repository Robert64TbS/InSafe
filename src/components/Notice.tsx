import type { CSSProperties, ReactNode } from 'react';

/** Aviso tintado con el acento. `alert` lo anuncia de inmediato a lectores de pantalla (errores). */
export function Notice({ children, alert, style, id, tabIndex, className }: { children: ReactNode; alert?: boolean; style?: CSSProperties; id?: string; tabIndex?: number; className?: string }) {
  return (
    <div id={id} tabIndex={tabIndex} role={alert ? 'alert' : undefined} className={className ? `notice ${className}` : 'notice'} style={style}>
      {children}
    </div>
  );
}
