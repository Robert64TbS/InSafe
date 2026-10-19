/** Preferencia de tema: "sistema" sigue a prefers-color-scheme; "claro" y "oscuro" lo fuerzan. */
export type PreferenciaTema = 'sistema' | 'claro' | 'oscuro';

export const CLAVE_TEMA = 'insafe-tema';

/** Valor de data-theme en <html> para cada preferencia (sin atributo = sigue al sistema). */
const ATRIBUTO: Record<PreferenciaTema, 'light' | 'dark' | null> = { sistema: null, claro: 'light', oscuro: 'dark' };

/**
 * Se ejecuta en <head> antes del primer pintado, para que un tema forzado no destelle al cargar.
 * Debe ser autónomo (no puede importar nada) y tolerar que localStorage no exista o falle.
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem(${JSON.stringify(CLAVE_TEMA)});if(t==='claro')document.documentElement.setAttribute('data-theme','light');else if(t==='oscuro')document.documentElement.setAttribute('data-theme','dark')}catch(e){}})()`;

export function leerPreferenciaTema(): PreferenciaTema {
  try {
    const v = localStorage.getItem(CLAVE_TEMA);
    return v === 'claro' || v === 'oscuro' ? v : 'sistema';
  } catch {
    return 'sistema';
  }
}

export function aplicarPreferenciaTema(p: PreferenciaTema) {
  const attr = ATRIBUTO[p];
  if (attr) document.documentElement.setAttribute('data-theme', attr);
  else document.documentElement.removeAttribute('data-theme');
  try {
    if (p === 'sistema') localStorage.removeItem(CLAVE_TEMA);
    else localStorage.setItem(CLAVE_TEMA, p);
  } catch {
    // Sin almacenamiento (modo privado, bloqueado): el tema se aplica solo en esta visita.
  }
}
