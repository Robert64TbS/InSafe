import type { ReactNode } from 'react';
import type { TipoErrorDatos } from '@/lib/datos';

interface Props {
  estado: 'cargando' | 'error' | 'vacio';
  tipoError?: TipoErrorDatos;
  onReintentar?: () => void;
  /** Qué se está cargando, en minúsculas: "lugares cercanos", "el directorio"… */
  que: string;
  /** Contenido del estado vacío (mensaje y salida). */
  vacio?: ReactNode;
  /** Filas de esqueleto mientras carga. */
  filas?: number;
}

/**
 * Estados de una lista que depende de datos descargados. En una emergencia, cualquier fallo
 * recuerda que los números de emergencia funcionan sin internet.
 */
export function EstadoCarga({ estado, tipoError, onReintentar, que, vacio, filas = 3 }: Props) {
  if (estado === 'cargando') {
    return (
      <div role="status" className="estado-carga">
        <span className="sr-only">{`Cargando ${que}…`}</span>
        {Array.from({ length: filas }, (_, i) => (
          <div key={i} className="esqueleto-fila" aria-hidden>
            <span className="esqueleto esqueleto-num" />
            <span className="esqueleto-textos">
              <span className="esqueleto esqueleto-linea" />
              <span className="esqueleto esqueleto-linea esqueleto-corta" />
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (estado === 'vacio') return <div className="estado-vacio">{vacio}</div>;

  const sinConexion = tipoError === 'sin-conexion';
  return (
    <div role="alert" className="estado-error">
      <p className="estado-titulo">{sinConexion ? 'No hay conexión a internet.' : `No pudimos cargar ${que}.`}</p>
      <p className="prose">
        Los números de emergencia funcionan sin internet: <a href="tel:106">106 ambulancia</a>, <a href="tel:116">116 bomberos</a> y{' '}
        <a href="tel:105">105 policía</a>.
      </p>
      {onReintentar && (
        <button type="button" className="b b-md b-line" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
