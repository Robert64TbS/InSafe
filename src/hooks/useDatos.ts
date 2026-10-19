'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLocation } from '@/components/LocationProvider';
import { ordenarPorDistancia } from '@/lib/cercania';
import { cargarAlrededor, ErrorDatos, type TipoErrorDatos } from '@/lib/datos';
import type { NearPlace } from '@/lib/types';

export type EstadoCarga<T> =
  | { estado: 'cargando' }
  | { estado: 'listo'; datos: T }
  | { estado: 'error'; tipo: TipoErrorDatos };

interface Resultado<T> {
  clave: string;
  valor: EstadoCarga<T>;
}

/**
 * Carga asíncrona atada a una clave: cuando la clave cambia se vuelve a cargar.
 * "cargando" no se guarda: se deduce de que el último resultado es de otra clave.
 */
export function useCarga<T>(clave: string | null, cargar: () => Promise<T>) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<Resultado<T> | null>(null);
  const claveIntento = clave === null ? null : `${clave}#${intento}`;

  useEffect(() => {
    if (claveIntento === null) return;
    let vigente = true;
    cargar().then(
      (datos) => vigente && setResultado({ clave: claveIntento, valor: { estado: 'listo', datos } }),
      (e: unknown) =>
        vigente &&
        setResultado({
          clave: claveIntento,
          valor: { estado: 'error', tipo: e instanceof ErrorDatos ? e.tipo : typeof navigator !== 'undefined' && !navigator.onLine ? 'sin-conexion' : 'servidor' }
        })
    );
    return () => {
      vigente = false;
    };
    // `cargar` cambia en cada render; la clave ya identifica qué hay que cargar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveIntento]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  const valor: EstadoCarga<T> = resultado && resultado.clave === claveIntento ? resultado.valor : { estado: 'cargando' };
  return [valor, reintentar] as const;
}

/** Lugares dentro del radio de búsqueda alrededor de la ubicación actual, del más cercano al más lejano. */
export function useCercanos() {
  const { pos } = useLocation();
  const clave = `${pos.lat.toFixed(4)},${pos.lon.toFixed(4)}`;
  return useCarga<NearPlace[]>(clave, () => cargarAlrededor(pos).then((l) => ordenarPorDistancia(pos, l)));
}
