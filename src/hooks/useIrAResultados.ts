'use client';

import { useEffect, useRef } from 'react';
import { useLocation } from '@/components/LocationProvider';
import { scrollBehavior } from '@/lib/scroll';

/**
 * Lleva a los resultados (mapa y lista) cuando el usuario usa el GPS o elige su distrito en
 * `EstadoUbicacion`. Espera a que terminen de cargar: antes, los avisos y filtros todavía cambian de
 * alto y el desplazamiento quedaría corto. Si no hubo permiso, no se mueve: la ayuda está arriba.
 * Devuelve la referencia del bloque al que se baja.
 */
export function useIrAResultados(cargando: boolean) {
  const { pedidosUbicacion, status } = useLocation();
  // Empieza en el valor actual: un pedido hecho en otra página no hace bajar al entrar en esta.
  const atendido = useRef(pedidosUbicacion);
  const destino = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pedidosUbicacion === atendido.current || status === 'loading' || cargando) return;
    atendido.current = pedidosUbicacion;
    if (status === 'ok' || status === 'zona') destino.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  }, [pedidosUbicacion, status, cargando]);

  return destino;
}
