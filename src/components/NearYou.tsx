'use client';

import Link from 'next/link';
import { useMemo, useState, type CSSProperties } from 'react';
import { NOTA_AMBULANCIAS, TYPES } from '@/data/content';
import { fmt } from '@/lib/format';
import { useCercanos, useEnZona } from '@/hooks/useDatos';
import { RADIO_CERCA_KM, type Rectangulo } from '@/lib/celdas';
import { TYPE_COLOR } from '@/lib/typeColors';
import type { PlaceType } from '@/lib/types';
import { AvisoDatos } from './AvisoDatos';
import { EstadoCarga } from './EstadoCarga';
import { EstadoUbicacion } from './EstadoUbicacion';
import { IconoTipo, LocateIcon } from './Icons';
import { esUbicacionReal, useAutoLocate, useLocation } from './LocationProvider';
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
  const { pos, locate, status, zona: zonaElegidaUsuario } = useLocation();
  useAutoLocate();
  const real = esUbicacionReal(status);
  const desde = real ? 'ti' : status === 'zona' && zonaElegidaUsuario ? zonaElegidaUsuario.nombre : 'Lima Centro';
  const [cat, setCat] = useState<string>('todos');
  const [solo24, setSolo24] = useState(false);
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
  const todosCerca = useMemo(() => (carga.estado === 'listo' ? carga.datos : []), [carga]);
  const near = useMemo(() => (solo24 ? todosCerca.filter((p) => p.open24) : todosCerca), [todosCerca, solo24]);
  const nearTodos = useMemo(() => near.filter((p) => !FUERA_DE_TODOS.has(p.type)), [near]);
  const filtered = useMemo(() => (cat === 'todos' ? nearTodos : near.filter((p) => p.type === cat)), [near, nearTodos, cat]);
  const shown = useMemo(() => filtered.slice(0, showAll ? LISTA_MAXIMA : LISTA_INICIAL), [filtered, showAll]);

  // Los de la lista van con número; el resto de los encontrados, como puntos (pueden ser más de mil en 25 km).
  const markers = useMemo<MapMarker[]>(
    () =>
      shown.map((p, i) => ({
        id: p.id,
        n: i + 1,
        lat: p.lat,
        lon: p.lon,
        name: p.name,
        sel: sel === p.id,
        color: TYPE_COLOR[p.type],
        detalle: `${TYPES[p.type]} · ${real ? '' : 'a '}${fmt(p.d)}${p.open24 ? ' · Atiende 24 horas' : ''}`,
        telefono: p.phone,
        ruta: p.type !== 'ambulancia'
      })),
    [shown, sel, real]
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

  const hayLugares = carga.estado === 'listo' && todosCerca.length > 0;
  // Mientras se busca la ubicación, la lista de Lima Centro no es la definitiva: no se dice "no hay nada".
  const buscandoUbicacion = status === 'loading' && !zona;
  const aviso = buscandoUbicacion ? null : carga.estado === 'error' ? (
      <EstadoCarga estado="error" tipoError={carga.tipo} onReintentar={reintentar} que="los lugares cercanos" />
    ) : carga.estado === 'listo' && todosCerca.length === 0 ? (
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
              <p className="estado-titulo">{`No tenemos lugares registrados a menos de ${RADIO_CERCA_KM} km de ${desde}.`}</p>
              <p className="muted prose">
                {real ? 'Busca por departamento en el directorio o, en una emergencia, llama al 106.' : 'Comparte tu ubicación para buscar cerca de ti, elige tu distrito o busca por departamento en el directorio.'}
              </p>
              <div className="fila">
                {!real && (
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
      <div className="cerca-cabeza">
        <h2 className="h-section">Cerca de ti</h2>
        <p className="muted meta cerca-radio">{`Lugares a menos de ${RADIO_CERCA_KM} km, del más cercano al más lejano.`}</p>
        <EstadoUbicacion />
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
      {aviso && <div className="regla-arriba cerca-aviso">{aviso}</div>}
      {hayLugares && (
        <div className="cerca-filtros">
          <div role="group" aria-label="Tipo de lugar" className="segmentos segmentos-fila">
            {TABS.map(([k, text]) => {
              const on = cat === k;
              const count = k === 'todos' ? nearTodos.length : near.filter((p) => p.type === k).length;
              // Un tipo sin lugares cerca no lleva a nada: se oculta (salvo que sea el elegido).
              if (count === 0 && !on && k !== 'todos') return null;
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
          <button
            type="button"
            aria-pressed={solo24}
            onClick={() => {
              setSolo24(!solo24);
              setSel(null);
              setShowAll(false);
            }}
            className="b b-md b-line filtro-24"
          >
            Solo 24 horas
          </button>
        </div>
      )}
      {hayLugares && cat === 'ambulancia' && <p className="prose nota-ambulancias">{NOTA_AMBULANCIAS}</p>}
      <div className="cerca-rejilla">
        <div className="cerca-mapa">
          <MapView
            label="Mapa de lugares cercanos"
            markers={markers}
            puntos={puntos}
            user={pos}
            fitKey={zona ? null : `home|${cat}|${showAll}|${pos.lat}|${pos.lon}|${carga.estado}`}
            onSelect={(id) => setSel((s) => (s === id ? null : id))}
            onBuscarZona={cambiarZona}
            style={{ aspectRatio: '1/1' }}
          />
          {hayLugares && <LeyendaMapa tipos={[...new Set(shown.map((p) => p.type))]} hayPuntos={puntos.length > 0} />}
        </div>
        <div className={hayLugares || carga.estado === 'cargando' ? 'regla-arriba' : undefined}>
          {(carga.estado === 'cargando' || buscandoUbicacion) && <EstadoCarga estado="cargando" que="los lugares cercanos" filas={5} />}
          {hayLugares && filtered.length === 0 && (
            <EstadoCarga
              estado="vacio"
              que="los lugares cercanos"
              vacio={
                <p className="estado-titulo">
                  {`No hay ${cat === 'todos' ? 'lugares' : (TABS.find(([k]) => k === cat)?.[1] ?? 'lugares').toLowerCase()}${solo24 ? ' que atiendan las 24 horas' : ''} registrados ${donde}.`}
                </p>
              }
            />
          )}
          {!buscandoUbicacion &&
            shown.map((p, i) => <PlaceRow key={p.id} place={p} n={i + 1} selected={sel === p.id} desdeUbicacionReal={real} onPick={() => setSel(sel === p.id ? null : p.id)} />)}
          {filtered.length > LISTA_INICIAL && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              aria-expanded={showAll}
              className="b b-text cerca-ver-mas"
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

/** Qué significa cada color del mapa. El mapa no es la única forma de ver los lugares: la lista dice lo mismo. */
function LeyendaMapa({ tipos, hayPuntos }: { tipos: PlaceType[]; hayPuntos: boolean }) {
  return (
    <div className="leyenda-mapa meta">
      <p className="sr-only">El mapa muestra los mismos lugares que la lista, con el mismo número.</p>
      <ul aria-label="Leyenda del mapa">
        <li>
          <span aria-hidden className="leyenda-yo" />
          Tú
        </li>
        {tipos.map((t) => (
          <li key={t}>
            <span aria-hidden className="leyenda-tipo" style={{ '--tipo-bg': TYPE_COLOR[t].bg, '--tipo-fg': TYPE_COLOR[t].fg } as CSSProperties}>
              <IconoTipo tipo={t} size={12} />
            </span>
            {TYPES[t]}
          </li>
        ))}
        {hayPuntos && (
          <li>
            <span aria-hidden className="leyenda-punto" />
            Otros lugares cercanos
          </li>
        )}
      </ul>
      <p className="muted">Toca un número o un punto para ver cómo llamar o llegar.</p>
    </div>
  );
}
