'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LIMA } from '@/data/content';
import type { Distrito } from '@/lib/distritos';
import type { LatLon } from '@/lib/types';

/** `zona`: el usuario eligió su distrito a mano (sin GPS). Se recuerda en este navegador. */
export type LocStatus = 'default' | 'loading' | 'ok' | 'denied' | 'zona';

interface LocationState {
  pos: LatLon;
  acc: number | null;
  status: LocStatus;
  /** Distrito elegido a mano, si hay. */
  zona: Distrito | null;
  locate: () => void;
  requestOnce: () => void;
  /** Usa el centro de un distrito como ubicación (o lo olvida, con null). */
  elegirZona: (d: Distrito | null) => void;
  /** Cuántas veces el usuario pidió ubicarse desde `EstadoUbicacion` (GPS o distrito). Ver `useIrAResultados`. */
  pedidosUbicacion: number;
  marcarPedidoUbicacion: () => void;
}

const Ctx = createContext<LocationState | null>(null);

/** Clave de localStorage del distrito elegido. Solo se guarda en el navegador, nunca se envía. */
const CLAVE_ZONA = 'insafe-zona';

function leerZonaGuardada(): Distrito | null {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE_ZONA) ?? 'null') as Distrito | null;
    return d && typeof d.lat === 'number' && typeof d.lon === 'number' && typeof d.nombre === 'string' ? d : null;
  } catch {
    return null;
  }
}

function guardarZona(d: Distrito | null) {
  try {
    if (d) localStorage.setItem(CLAVE_ZONA, JSON.stringify({ nombre: d.nombre, dept: d.dept, lat: d.lat, lon: d.lon }));
    else localStorage.removeItem(CLAVE_ZONA);
  } catch {
    // Sin almacenamiento: la zona vale solo en esta visita.
  }
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [pos, setPos] = useState<LatLon>(LIMA);
  const [acc, setAcc] = useState<number | null>(null);
  const [status, setStatus] = useState<LocStatus>('default');
  const [zona, setZona] = useState<Distrito | null>(null);
  const zonaRef = useRef<Distrito | null>(null);
  const [pedidosUbicacion, setPedidosUbicacion] = useState(0);
  const marcarPedidoUbicacion = useCallback(() => setPedidosUbicacion((n) => n + 1), []);

  const usarZona = useCallback((d: Distrito) => {
    zonaRef.current = d;
    setZona(d);
    setPos({ lat: d.lat, lon: d.lon });
    setAcc(null);
    setStatus('zona');
  }, []);

  const locate = useCallback(() => {
    // Si no hay GPS o el permiso falla, se vuelve al distrito elegido (si hay) y si no, a Lima Centro.
    const sinGps = () => {
      if (zonaRef.current) return usarZona(zonaRef.current);
      setPos(LIMA);
      setStatus('denied');
    };
    if (!navigator.geolocation) return sinGps();
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lon: p.coords.longitude });
        setAcc(Math.round(p.coords.accuracy));
        setStatus('ok');
      },
      sinGps,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [usarZona]);

  const elegirZona = useCallback(
    (d: Distrito | null) => {
      guardarZona(d);
      if (d) return usarZona(d);
      zonaRef.current = null;
      setZona(null);
      setPos(LIMA);
      setAcc(null);
      setStatus('default');
    },
    [usarZona]
  );

  // Pide la ubicación una sola vez por visita. Si el permiso ya está denegado no vuelve a preguntar:
  // lo marca como denegado sin mostrar nada, para no insistir al usuario en cada página.
  // Si eligió su distrito en otra visita, se usa ese y solo se pide el GPS si el permiso ya está dado.
  const asked = useRef(false);
  const requestOnce = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    const guardada = leerZonaGuardada();
    if (guardada) usarZona(guardada);
    if (!navigator.permissions?.query) {
      if (!guardada) locate();
      return;
    }
    navigator.permissions.query({ name: 'geolocation' }).then(
      (r) => {
        if (r.state === 'granted') locate();
        else if (r.state === 'prompt' && !guardada) locate();
        else if (r.state === 'denied' && !guardada) setStatus('denied');
      },
      () => !guardada && locate()
    );
  }, [locate, usarZona]);

  const value = useMemo(
    () => ({ pos, acc, status, zona, locate, requestOnce, elegirZona, pedidosUbicacion, marcarPedidoUbicacion }),
    [pos, acc, status, zona, locate, requestOnce, elegirZona, pedidosUbicacion, marcarPedidoUbicacion]
  );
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

/** Hay una posición real del usuario (GPS), no una de referencia: se pueden dar tiempos y "cerca de ti". */
export const esUbicacionReal = (status: LocStatus) => status === 'ok';

function textoEstado(status: LocStatus, acc: number | null, zona: Distrito | null): [string, string] {
  switch (status) {
    case 'default':
      return ['Mostrando Lima Centro (referencia)', 'var(--color-neutral-600)'];
    case 'loading':
      return ['Buscando tu ubicación…', 'var(--color-neutral-500)'];
    case 'ok':
      return [`Tu ubicación actual${acc ? ` (precisión ±${acc} m)` : ''}`, 'var(--color-text)'];
    case 'zona':
      return [`Mostrando cerca de ${zona?.nombre ?? 'tu distrito'} (elegido por ti)`, 'var(--color-neutral-800)'];
    case 'denied':
      return ['Sin permiso de ubicación: mostramos Lima Centro (referencia)', 'var(--color-neutral-700)'];
  }
}

export function useLocationLabels() {
  const { status, acc, zona } = useLocation();
  const [label, color] = textoEstado(status, acc, zona);
  const locateLabel = status === 'ok' ? 'Actualizar ubicación' : status === 'loading' ? 'Buscando…' : 'Usar mi ubicación';
  return { label, color, locateLabel };
}
