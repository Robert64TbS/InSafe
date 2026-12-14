'use client';

import { useEffect } from 'react';

/** Registra public/sw.js (copias sin conexión). En desarrollo no: cachearía el código mientras se edita. */
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const registrar = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
    if (document.readyState === 'complete') registrar();
    else window.addEventListener('load', registrar, { once: true });
  }, []);
  return null;
}
