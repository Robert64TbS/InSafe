'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LIMA } from '@/data/content';
import type { LatLon } from '@/lib/types';

export type LocStatus = 'default' | 'loading' | 'ok' | 'denied';

interface LocationState {
  pos: LatLon;
  acc: number | null;
  status: LocStatus;
  locate: () => void;
  requestOnce: () => void;
}

const Ctx = createContext<LocationState | null>(null);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [pos, setPos] = useState<LatLon>(LIMA);
  const [acc, setAcc] = useState<number | null>(null);
  const [status, setStatus] = useState<LocStatus>('default');

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('denied');
      return;
    }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lon: p.coords.longitude });
        setAcc(Math.round(p.coords.accuracy));
        setStatus('ok');
      },
      () => {
        setPos(LIMA);
        setStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  // Pide la ubicación una sola vez por visita. Si el permiso ya está denegado no vuelve a preguntar:
  // lo marca como denegado sin mostrar nada, para no insistir al usuario en cada página.
  const asked = useRef(false);
  const requestOnce = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    if (!navigator.permissions?.query) {
      locate();
      return;
    }
    navigator.permissions.query({ name: 'geolocation' }).then(
      (r) => (r.state === 'denied' ? setStatus('denied') : locate()),
      () => locate()
    );
  }, [locate]);

  const value = useMemo(() => ({ pos, acc, status, locate, requestOnce }), [pos, acc, status, locate, requestOnce]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Pide la ubicación al montar la página (una vez por visita). Úsalo solo en páginas que dependen de ella. */
export function useAutoLocate() {
  const { requestOnce } = useLocation();
  useEffect(() => {
    requestOnce();
  }, [requestOnce]);
}

export function useLocation(): LocationState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLocation debe usarse dentro de <LocationProvider>');
  return v;
}

const STATUS_TEXT = (acc: number | null): Record<LocStatus, [string, string]> => ({
  default: ['Mostrando Lima Centro como ejemplo', 'var(--color-neutral-600)'],
  loading: ['Buscando tu ubicación…', 'var(--color-neutral-500)'],
  ok: [`Tu ubicación actual${acc ? ` (precisión ±${acc} m)` : ''}`, 'var(--color-text)'],
  denied: ['No pudimos acceder a tu ubicación. Mostramos Lima Centro.', 'var(--color-neutral-700)']
});

export function useLocationLabels() {
  const { status, acc } = useLocation();
  const [label, color] = STATUS_TEXT(acc)[status];
  const locateLabel = status === 'ok' ? 'Actualizar ubicación' : status === 'loading' ? 'Buscando…' : 'Usar mi ubicación';
  return { label, color, locateLabel };
}
