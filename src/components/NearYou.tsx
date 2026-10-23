'use client';

import Link from 'next/link';
import { useMemo, useState, type CSSProperties } from 'react';
import { NOTA_AMBULANCIAS, TYPES } from '@/data/content';
import { fmt } from '@/lib/format';
import { useCercanos, useEnZona } from '@/hooks/useDatos';
import { RADIO_CERCA_KM, type Rectangulo } from '@/lib/celdas';
import { TYPE_COLOR } from '@/lib/typeColors';
import { AvisoDatos } from './AvisoDatos';
import { EstadoCarga } from './EstadoCarga';
import { IconoTipo, LocateIcon } from './Icons';
import { useAutoLocate, useLocation, useLocationLabels } from './LocationProvider';
import { MapView, type MapMarker, type PuntoMapa } from './MapView';
import { PlaceRow } from './PlaceRow';
import { Section } from './Section';

const TABS = [
  ['todos', 'Todos'],
  ['hospital', 'Hospitales'],
  ['clinica', 'Clínicas'],
  ['policlinico', 'Policlínicos'],
  ['posta', 'Postas'],
  ['ambulancia', 'Ambulancias'],
  ['bomberos', 'Bomberos'],
  ['comisaria', 'Comisarías'],
  ['veterinaria', 'Veterinarias']
] as const;

/** Lugares en la lista (y en el mapa) al empezar y como máximo al expandirla. El resto, en el directorio. */
const LISTA_INICIAL = 5;
const LISTA_MAXIMA = 30;

/** Fuera de "Todos": las veterinarias tienen su sección, y a una ambulancia se la llama, no se va. */
const FUERA_DE_TODOS = new Set(['veterinaria', 'ambulancia']);

export function NearYou() {
  const { pos, locate, status } = useLocation();
  const { label, color, locateLabel } = useLocationLabels();
  useAutoLocate();
  const [cat, setCat] = useState<string>('todos');
  const [sel, setSel] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  // Zona del mapa elegida con "Buscar en esta zona". Vale solo para la ubicación desde la que se eligió:
  // si la ubicación cambia, se vuelve a buscar cerca de ti.
  const [zonaElegida, setZonaElegida] = useState<{ zona: Rectangulo; desde: string } | null>(null);
  const clavePos = `${pos.lat},${pos.lon}`;
  const zona = zonaElegida?.desde === clavePos ? zonaElegida.zona : null;

  const cerca = useCercanos();
  const enZona = useEnZona(zona);
  const [carga, reintentar] = zona ? enZona : cerca;
  const donde = zona ? 'en esta zona del mapa' : `a menos de ${RADIO_CERCA_KM} km`;

  const cambiarZona = (z: Rectangulo | null) => {
    setZonaElegida(z && { zona: z, desde: clavePos });
    setSel(null);
    setShowAll(false);
  };
  const near = useMemo(() => (carga.estado === 'listo' ? carga.datos : []), [carga]);
  const nearTodos = useMemo(() => near.filter((p) => !FUERA_DE_TODOS.has(p.type)), [near]);
  const filtered = useMemo(() => (cat === 'todos' ? nearTodos : near.filter((p) => p.type === cat)), [near, nearTodos, cat]);
  const shown = useMemo(() => filtered.slice(0, showAll ? LISTA_MAXIMA : LISTA_INICIAL), [filtered, showAll]);

  // Los de la lista van con número; el resto de los encontrados, como puntos (pueden ser más de mil en 25 km).
  const markers = useMemo<MapMarker[]>(
    () => shown.map((p, i) => ({ id: p.id, n: i + 1, lat: p.lat, lon: p.lon, name: p.name, sel: sel === p.id, color: TYPE_COLOR[p.type] })),
    [shown, sel]
  );
  const puntos = useMemo<PuntoMapa[]>(
    () =>
      filtered.slice(shown.length).map((p) => ({
        id: p.id,
        lat: p.lat,
        lon: p.lon,
        name: p.name,
        colorVar: `--type-${p.type}`,
        detalle: `${TYPES[p.type]} · ${fmt(p.d)}`,
        telefono: p.phone
      })),
    [filtered, shown.length]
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
          zona ? (
            <>
              <p className="estado-titulo">No tenemos lugares registrados en esta zona del mapa.</p>
              <p className="muted prose">Mueve o aleja el mapa y vuelve a buscar. En una emergencia, llama al 106.</p>
              <div className="fila">
                <button type="button" onClick={() => cambiarZona(null)} className="b b-md b-dark">
                  <LocateIcon size={16} />
                  <span>Volver a cerca de mí</span>
                </button>
              </div>
            </>
          ) : (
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
          )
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
      <AvisoDatos donde="cerca" />
      {zona && (
        <div className="aviso-zona">
          <p role="status" className="meta">
            {/* Sin número: el de "Todos" no cuenta veterinarias ni ambulancias, y dos cifras distintas confundirían. */}
            {carga.estado === 'listo'
              ? near.length > 0
                ? 'Mostrando lugares de esta zona del mapa, del centro hacia afuera.'
                : 'No hay lugares registrados en esta zona del mapa.'
              : carga.estado === 'cargando'
                ? 'Buscando lugares en esta zona del mapa…'
                : 'No se pudo buscar en esta zona del mapa.'}
          </p>
          <button type="button" onClick={() => cambiarZona(null)} className="b b-sm b-line">
            <LocateIcon size={16} />
            <span>Volver a cerca de mí</span>
          </button>
        </div>
      )}
      {/* Sin lugares cerca o con error, el aviso va antes del mapa: en móvil, después quedaría fuera de la vista. */}
      {aviso && <div className="regla-arriba" style={{ marginBottom: 24 }}>{aviso}</div>}
      {hayLugares && (
        <div role="group" aria-label="Tipo de lugar" className="segmentos" style={{ marginBottom: 24 }}>
          {TABS.map(([k, text]) => {
            const on = cat === k;
            const count = k === 'todos' ? nearTodos.length : near.filter((p) => p.type === k).length;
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
                {k !== 'todos' && (
                  <span aria-hidden className="segmento-tipo" style={{ '--tipo-bg': TYPE_COLOR[k].bg, '--tipo-fg': TYPE_COLOR[k].fg } as CSSProperties}>
                    <IconoTipo tipo={k} />
                  </span>
                )}
                <span>{text}</span>
                <span className="segmento-cuenta">{count}</span>
              </button>
            );
          })}
        </div>
      )}
      {hayLugares && cat === 'ambulancia' && <p className="prose nota-ambulancias">{NOTA_AMBULANCIAS}</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: 24, alignItems: 'start' }}>
        <div>
          <MapView
            label="Mapa de lugares cercanos"
            markers={markers}
            puntos={puntos}
            user={pos}
            fitKey={zona ? null : `home|${cat}|${showAll}|${pos.lat}|${pos.lon}|${carga.estado}`}
            onSelect={(id) => setSel((s) => (s === id ? null : id))}
            onBuscarZona={cambiarZona}
            style={{ aspectRatio: '1/1', maxHeight: 640 }}
          />
          {hayLugares && <div className="muted meta" style={{ marginTop: 10 }}>Toca un número para resaltarlo en la lista, o un punto para ver cómo llamar.</div>}
        </div>
        <div className={hayLugares || carga.estado === 'cargando' ? 'regla-arriba' : undefined}>
          {carga.estado === 'cargando' && <EstadoCarga estado="cargando" que="los lugares cercanos" filas={5} />}
          {hayLugares && filtered.length === 0 && (
            <EstadoCarga
              estado="vacio"
              que="los lugares cercanos"
              vacio={<p className="estado-titulo">{`No hay ${(TABS.find(([k]) => k === cat)?.[1] ?? 'lugares').toLowerCase()} registrados ${donde}.`}</p>}
            />
          )}
          {shown.map((p, i) => (
            <PlaceRow key={p.id} place={p} n={i + 1} selected={sel === p.id} onPick={() => setSel(sel === p.id ? null : p.id)} />
          ))}
          {filtered.length > LISTA_INICIAL && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              aria-expanded={showAll}
              className="b b-text"
              style={{ width: '100%', minHeight: 48, padding: '8px 12px', borderBottom: 'var(--borde)', fontSize: 'var(--text-meta)', textAlign: 'left' }}
            >
              {showAll ? 'Ver menos' : filtered.length > LISTA_MAXIMA ? `Ver los ${LISTA_MAXIMA} más cercanos` : `Ver los ${filtered.length} resultados`}
            </button>
          )}
          {showAll && filtered.length > LISTA_MAXIMA && (
            <p className="muted meta cerca-mas">
              {zona
                ? `Hay ${filtered.length} lugares ${donde}. Para ver otros, acerca el mapa y vuelve a buscar, o `
                : `Hay ${filtered.length} lugares ${donde}. Para ver todos, `}
              <Link href="/directorio">busca en el directorio</Link>.
            </p>
          )}
        </div>
      </div>
    </Section>
  );
}
