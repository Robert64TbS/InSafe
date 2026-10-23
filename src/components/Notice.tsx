import type { CSSProperties, ReactNode } from 'react';
import { AlertaIcon } from './Icons';

/** Aviso tintado con el acento. `alert` lo anuncia de inmediato a lectores de pantalla (errores). */
export function Notice({ children, alert, style, id, tabIndex, className }: { children: ReactNode; alert?: boolean; style?: CSSProperties; id?: string; tabIndex?: number; className?: string }) {
  return (
    <div id={id} tabIndex={tabIndex} role={alert ? 'alert' : undefined} className={className ? `notice notice-con-icono ${className}` : 'notice notice-con-icono'} style={style}>
      <AlertaIcon />
      <div>{children}</div>
    </div>
  );
}
