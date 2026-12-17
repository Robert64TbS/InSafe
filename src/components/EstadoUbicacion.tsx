'use client';

import { useId, useMemo, useState, type CSSProperties } from 'react';
import { useCarga } from '@/hooks/useDatos';
import { cargarDistritos } from '@/lib/datos';
import { buscarDistritos, distritoMasCercano } from '@/lib/distritos';
import { EstadoCarga } from './EstadoCarga';
import { BuscarIcon, LocateIcon } from './Icons';
import { useLocation, useLocationLabels } from './LocationProvider';

/**
 * Estado de la ubicación con sus acciones: usar el GPS, elegir el distrito a mano (si no hay permiso o
 * el usuario no quiere darlo) y, con GPS, compartir la ubicación para dictarla al 106 o mandarla.
 * Todo se calcula en el navegador: la ubicación no sale de aquí salvo que el usuario la comparta.
 * Usar el GPS o elegir un distrito se marca como pedido, para que la página baje a los resultados
 * (`useIrAResultados`).
 */
export function EstadoUbicacion({ botonPrincipal = 'b-line' }: { botonPrincipal?: 'b-line' | 'b-dark' }) {
  const { status, locate: ubicar, zona, elegirZona, marcarPedidoUbicacion } = useLocation();
  const locate = () => {
    ubicar();
    marcarPedidoUbicacion();
  };
  const { label, color, locateLabel } = useLocationLabels();
  const [panel, setPanel] = useState<'no' | 'zona' | 'compartir'>('no');
  const alternar = (p: 'zona' | 'compartir') => setPanel((a) => (a === p ? 'no' : p));
  const idPanel = useId();

  return (
    <div className="ubicacion">
      <div className="ubicacion-fila">
        <p role="status" className="meta ubicacion-estado" style={{ '--punto': color } as CSSProperties}>
          <span aria-hidden className="ubicacion-punto" />
          <span>{label}</span>
        </p>
        <div className="fila ubicacion-acciones">
          <button type="button" onClick={locate} disabled={status === 'loading'} className={`b b-md ${botonPrincipal}`}>
            <LocateIcon size={16} />
            <span>{locateLabel}</span>
          </button>
          {status === 'ok' ? (
            <button type="button" className="b b-md b-text" aria-expanded={panel === 'compartir'} aria-controls={idPanel} onClick={() => alternar('compartir')}>
              Compartir mi ubicación
            </button>
          ) : (
            status !== 'loading' && (
              <button type="button" className="b b-md b-text" aria-expanded={panel === 'zona'} aria-controls={idPanel} onClick={() => alternar('zona')}>
                {zona ? 'Cambiar distrito' : 'Elegir mi distrito'}
              </button>
            )
          )}
        </div>
      </div>
      {status === 'denied' && panel === 'no' && (
        <details className="ubicacion-ayuda meta">
          <summary>¿Cómo activo la ubicación?</summary>
          <ol>
            <li>Toca el candado o el ícono de ajustes junto a la dirección de la página.</li>
            <li>En «Permisos» o «Ubicación», elige «Permitir».</li>
            <li>Si sigue bloqueada, revisa que la ubicación del celular esté encendida (Ajustes › Ubicación).</li>
            <li>Vuelve aquí y toca «Usar mi ubicación».</li>
          </ol>
        </details>
      )}
      <div id={idPanel}>
        {panel === 'zona' && (
          <ElegirZona
            onElegido={() => {
              setPanel('no');
              marcarPedidoUbicacion();
            }}
          />
        )}
        {panel === 'compartir' && status === 'ok' && <CompartirUbicacion />}
      </div>
      {zona && status === 'zona' && panel === 'no' && (
        <button type="button" className="b b-sm b-text ubicacion-olvidar" onClick={() => elegirZona(null)}>
          Olvidar {zona.nombre}
        </button>
      )}
    </div>
  );
}

function ElegirZona({ onElegido }: { onElegido: () => void }) {
  const { elegirZona } = useLocation();
  const [texto, setTexto] = useState('');
  const [carga, reintentar] = useCarga('distritos', cargarDistritos);
  const idCampo = useId();
  const resultados = useMemo(() => (carga.estado === 'listo' && texto.trim().length >= 2 ? buscarDistritos(carga.datos, texto) : []), [carga, texto]);

  return (
    <div className="ubicacion-panel">
      <label htmlFor={idCampo} className="f-label">
        Escribe tu distrito o ciudad
      </label>
      <p className="muted meta ubicacion-nota">Lo guardamos solo en este navegador, para mostrarte lo más cercano sin usar el GPS.</p>
      <div className="ubicacion-buscar">
        <BuscarIcon size={18} aria-hidden />
        <input
          id={idCampo}
          className="f-input"
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Ej.: Miraflores, Arequipa, Juliaca"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
      </div>
      {carga.estado !== 'listo' ? (
        <EstadoCarga estado={carga.estado} tipoError={carga.estado === 'error' ? carga.tipo : undefined} onReintentar={reintentar} que="la lista de distritos" filas={2} />
      ) : (
        texto.trim().length >= 2 && (
          <ul className="ubicacion-resultados" aria-live="polite">
            {resultados.length === 0 && <li className="muted meta">No encontramos ese distrito. Prueba con el nombre de la ciudad.</li>}
            {resultados.map((d) => (
              <li key={`${d.dept}|${d.nombre}`}>
                <button
                  type="button"
                  className="ubicacion-opcion"
                  onClick={() => {
                    elegirZona(d);
                    onElegido();
                  }}
                >
                  <strong>{d.nombre}</strong>
                  <span className="muted">{d.dept}</span>
                </button>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}

const coord = (n: number) => n.toFixed(5);

function CompartirUbicacion() {
  const { pos, acc } = useLocation();
  const [carga] = useCarga('distritos', cargarDistritos);
  const [copiado, setCopiado] = useState(false);
  const cerca = carga.estado === 'listo' ? distritoMasCercano(carga.datos, pos) : null;
  const coordenadas = `${coord(pos.lat)}, ${coord(pos.lon)}`;
  const enlace = `https://www.google.com/maps?q=${coord(pos.lat)},${coord(pos.lon)}`;
  const texto = `Estoy aquí: ${coordenadas}${cerca ? ` (cerca de ${cerca.nombre}, ${cerca.dept})` : ''}. ${enlace}`;
  const puedeCompartir = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const compartir = () => navigator.share({ title: 'Mi ubicación', text: texto }).catch(() => {});
  const copiar = () =>
    navigator.clipboard?.writeText(texto).then(
      () => setCopiado(true),
      () => setCopiado(false)
    );

  return (
    <div className="ubicacion-panel">
      <p className="ubicacion-coordenadas">{coordenadas}</p>
      <p className="meta">
        {cerca ? `Cerca de ${cerca.nombre}, ${cerca.dept}. ` : ''}
        {acc ? `Precisión ±${acc} m. ` : ''}
        Díctalo si te piden tu ubicación en el 106, 105 o 116.
      </p>
      <div className="fila">
        {puedeCompartir ? (
          <button type="button" className="b b-md b-dark" onClick={compartir}>
            Enviar mi ubicación
          </button>
        ) : (
          <a className="b b-md b-dark" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer">
            Enviar por WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        )}
        <button type="button" className="b b-md b-line" onClick={copiar}>
          {copiado ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      <p className="muted meta ubicacion-nota">Solo se envía si tú lo compartes. InSafe no guarda tu ubicación.</p>
    </div>
  );
}
