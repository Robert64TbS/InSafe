'use client';

import { AVISOS_DATOS, SHOW_DATA_NOTICE, type LugarAviso } from '@/data/content';
import { useCarga } from '@/hooks/useDatos';
import { cargarIndice } from '@/lib/datos';
import { origenDatos, type OrigenDatos } from '@/lib/origenDatos';
import { Notice } from './Notice';

interface Props {
  donde: LugarAviso;
  /** Origen ya conocido (en la ficha, el del propio lugar). Si falta, se lee de indice.json. */
  origen?: OrigenDatos;
  /** Número nacional para una emergencia de este tipo de lugar; se agrega al aviso de datos reales. */
  numeroEmergencia?: string;
}

/**
 * Aviso de que los datos son de ejemplo o están sin verificar. Sale mientras SHOW_DATA_NOTICE;
 * los datos de ejemplo lo muestran siempre.
 */
export function AvisoDatos({ donde, origen, numeroEmergencia }: Props) {
  const [indice] = useCarga(origen ? null : 'indice', cargarIndice);
  const o = origen ?? (indice.estado === 'listo' ? origenDatos(indice.datos.fuentes) : null);
  // Hasta saber el origen no se muestra nada: un aviso equivocado confunde más que uno tardío.
  if (!o || (!SHOW_DATA_NOTICE && o !== 'ejemplo')) return null;
  const texto = AVISOS_DATOS[o][donde];
  return <Notice className="aviso-datos">{o === 'real' && numeroEmergencia ? `${texto} En una emergencia, llama al ${numeroEmergencia}.` : texto}</Notice>;
}
