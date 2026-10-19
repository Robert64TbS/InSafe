'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { SHOW_DATA_NOTICE } from '@/data/content';
import { useCercanos } from '@/hooks/useDatos';
import { RADIO_CERCA_KM } from '@/lib/celdas';
import { TYPE_COLOR } from '@/lib/typeColors';
import { EstadoCarga } from './EstadoCarga';
import { LocateIcon } from './Icons';
import { useAutoLocate, useLocation, useLocationLabels } from './LocationProvider';
import { MapView, type MapMarker } from './MapView';
import { Notice } from './Notice';
import { PlaceRow } from './PlaceRow';
import { Section } from './Section';

const TABS = [
  ['todos', 'Todos'],
  ['hospital', 'Hospitales'],
  ['clinica', 'Clínicas'],
  ['policlinico', 'Policlínicos'],
  ['posta', 'Postas'],
  ['bomberos', 'Bomberos'],
  ['comisaria', 'Comisarías'],
  ['farmacia', 'Farmacias'],
  ['veterinaria', 'Veterinarias']
] as const;

export function NearYou() {
  const { pos, locate, status } = useLocation();
  const { label, color, locateLabel } = useLocationLabels();
  useAutoLocate();
  const [cat, setCat] = useState<string>('todos');
  const [sel, setSel] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const [carga, reintentar] = useCercanos();
  const near = useMemo(() => (carga.estado === 'listo' ? carga.datos : []), [carga]);
  const nearNoVet = useMemo(() => near.filter((p) => p.type !== 'veterinaria'), [near]);
  const filtered = cat === 'todos' ? nearNoVet : near.filter((p) => p.type === cat);
  const shown = showAll ? filtered : filtered.slice(0, 5);

  const markers = useMemo<MapMarker[]>(
    () => filtered.map((p, i) => ({ id: p.id, n: i + 1, lat: p.lat, lon: p.lon, name: p.name, sel: sel === p.id, color: TYPE_COLOR[p.type] })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [near, cat, sel]
  );

  const hayLugares = carga.estado === 'listo' && near.length > 0;
  const aviso =
    carga.estado === 'error' ? (
      <EstadoCarga estado="error" tipoError={carga.tipo} onReintentar={reintentar} que="los lugares cercanos" />
    ) : carga.estado === 'listo' && near.length === 0 ? (
      <EstadoCarga
        estado="vacio"
        que="los lugares cercanos"
        vacio={
          <>
            <p className="estado-titulo">{`No tenemos lugares registrados a menos de ${RADIO_CERCA_KM} km de ${status === 'ok' ? 'ti' : 'Lima Centro'}.`}</p>
            <p className="muted prose">
              {status === 'ok' ? 'Busca por departamento en el directorio o, en una emergencia, llama al 106.' : 'Comparte tu ubicación para buscar cerca de ti, o busca por departamento en el directorio.'}
            </p>
            <div className="fila">
              {status !== 'ok' && (
                <button type="button" onClick={locate} className="b b-md b-dark">
                  <LocateIcon size={16} />
                  <span>Usar mi ubicación</span>
                </button>
              )}
              <Link href="/directorio" className="b b-md b-line">Buscar en el directorio</Link>
            </div>
          </>
        }
      />
    ) : null;

  return (
    <Section id="cerca" pad="section">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 20 }}>
        <div>
          <h2 className="h-section">Cerca de ti</h2>
          <div role="status" className="meta" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 10, height: 10, background: color, display: 'block', flex: 'none' }} />
            <span>{label}</span>
          </div>
        </div>
        <button type="button" onClick={locate} className="b b-md b-line">
          <LocateIcon size={16} />
          <span>{locateLabel}</span>
        </button>
      </div>
      {SHOW_DATA_NOTICE && (
        <Notice style={{ marginBottom: 20 }}>
          Versión de prueba: el mapa es real, pero los lugares, direcciones y teléfonos son datos de ejemplo. No llames a estos números ni te guíes por estos lugares.
        </Notice>
      )}
      {/* Sin lugares cerca o con error, el aviso va antes del mapa: en móvil, después quedaría fuera de la vista. */}
      {aviso && <div className="regla-arriba" style={{ marginBottom: 24 }}>{aviso}</div>}
      {hayLugares && (
        <div role="group" aria-label="Tipo de lugar" className="segmentos" style={{ marginBottom: 24 }}>
          {TABS.map(([k, text]) => {
            const on = cat === k;
            const count = k === 'todos' ? nearNoVet.length : near.filter((p) => p.type === k).length;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setCat(k);
                  setSel(null);
                  setShowAll(false);
                }}
                className="segmento"
              >
                {k !== 'todos' && <span aria-hidden className="segmento-color" style={{ background: `var(--type-${k})` }} />}
                <span>{text}</span>
                <span className="segmento-cuenta">{count}</span>
              </button>
            );
          })}
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: 24, alignItems: 'start' }}>
        <div>
          <MapView
            label="Mapa de lugares cercanos"
            markers={markers}
            user={pos}
            fitKey={`home|${cat}|${pos.lat}|${pos.lon}|${carga.estado}`}
            onSelect={(id) => setSel((s) => (s === id ? null : id))}
            style={{ aspectRatio: '1/1', maxHeight: 640 }}
          />
          {hayLugares && <div className="muted meta" style={{ marginTop: 10 }}>Toca un número en el mapa para resaltarlo en la lista.</div>}
        </div>
        <div className={hayLugares || carga.estado === 'cargando' ? 'regla-arriba' : undefined}>
          {carga.estado === 'cargando' && <EstadoCarga estado="cargando" que="los lugares cercanos" filas={5} />}
          {hayLugares && filtered.length === 0 && (
            <EstadoCarga
              estado="vacio"
              que="los lugares cercanos"
              vacio={<p className="estado-titulo">{`No hay ${(TABS.find(([k]) => k === cat)?.[1] ?? 'lugares').toLowerCase()} registrados a menos de ${RADIO_CERCA_KM} km.`}</p>}
            />
          )}
          {shown.map((p, i) => (
            <PlaceRow key={p.id} place={p} n={i + 1} selected={sel === p.id} onPick={() => setSel(sel === p.id ? null : p.id)} />
          ))}
          {filtered.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="b b-text"
              style={{ width: '100%', minHeight: 48, padding: '8px 12px', borderBottom: 'var(--borde)', fontSize: 'var(--text-meta)', textAlign: 'left' }}
            >
              {showAll ? 'Ver menos' : `Ver los ${filtered.length} resultados`}
            </button>
          )}
        </div>
      </div>
    </Section>
  );
}
