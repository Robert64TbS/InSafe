'use client';

import Link from 'next/link';
import { useMemo, useState, type CSSProperties } from 'react';
import { NOTA_AMBULANCIAS, REPORTES_ACTIVO } from '@/data/content';
import { useCarga } from '@/hooks/useDatos';
import { cargarIndice } from '@/lib/datos';
import type { Detail, NearbyItem } from '@/lib/detail';
import { wazeUrl } from '@/lib/format';
import { fechaLegible } from '@/lib/resumenDatos';
import { TYPE_COLOR } from '@/lib/typeColors';
import type { LatLon } from '@/lib/types';
import { AvisoDatos } from './AvisoDatos';
import { IconoTipo, PhoneIcon } from './Icons';
import { MapView, type MapMarker } from './MapView';
import { BuscarVeterinariasMaps } from './PetsExplorer';

interface Props {
  det: Detail;
  nearby: NearbyItem[];
  /** Posición del usuario, solo para fichas de lugares cercanos (ids "n…"). */
  user?: LatLon | null;
}

export function InstitutionView({ det, nearby, user = null }: Props) {
  const { place: p } = det;
  const ambulancia = p.type === 'ambulancia';
  // La fecha de los datos de la fuente está en el índice (ya en caché si se llegó desde el directorio o el mapa).
  const [indice] = useCarga('indice', cargarIndice);
  const fechaFuente = indice.estado === 'listo' ? (indice.datos.resumenFuentes?.[p.fuente]?.fecha ?? null) : null;
  // Lugar de "También cerca" resaltado al tocar su número en el mapa.
  const [sel, setSel] = useState<string | null>(null);
  // El lugar de la ficha va en oscuro con "+"; los cercanos, con el número y el color de su tipo, como en "Cerca de ti".
  const markers = useMemo<MapMarker[]>(
    () => [
      { id: null, n: '+', lat: p.lat, lon: p.lon, name: p.name, sel: true },
      ...nearby.map((x, i) => ({
        id: x.id,
        n: i + 1,
        lat: x.lat,
        lon: x.lon,
        name: x.name,
        sel: sel === x.id,
        color: TYPE_COLOR[x.type],
        detalle: `${x.typeLabel} · a ${x.dist} de aquí`,
        ruta: x.type !== 'ambulancia'
      }))
    ],
    [p.lat, p.lon, p.name, nearby, sel]
  );
  return (
    <div className="ficha-rejilla">
      <div>
        <AvisoDatos donde="ficha" origen={p.fuente === 'ejemplo' ? 'ejemplo' : 'real'} numeroEmergencia={det.alternativa?.numero} />
        <h1 className="ficha-titulo">{p.name}</h1>
        <div className="ficha-chips">
          <span className="chip chip-tipo">
            <IconoTipo tipo={p.type} />
            {det.typeLabel}
          </span>
          {p.open24 && <span className="chip-red">Atiende 24 horas</span>}
        </div>
        {ambulancia && <p className="prose nota-ambulancias">{NOTA_AMBULANCIAS}</p>}
        {!det.tel && (
          <p className="muted ficha-sin-telefono">
            {det.alternativa
              ? `Este lugar no tiene teléfono registrado. En una emergencia, llama al ${det.alternativa.numero}.`
              : 'Este lugar no tiene teléfono registrado y puede haber cerrado. Busca otra veterinaria abierta en Google Maps.'}
          </p>
        )}
        <div className="ficha-acciones">
          {det.tel ? (
            <a href={det.tel} className="b b-xl b-red">
              <PhoneIcon size={18} />
              <span>Llamar {p.phone}</span>
            </a>
          ) : det.alternativa ? (
            <a href={`tel:${det.alternativa.numero}`} className="b b-xl b-red">
              <PhoneIcon size={18} />
              <span>Llamar {det.alternativa.numero}</span>
              <span className="sr-only">{` (${det.alternativa.quien})`}</span>
            </a>
          ) : (
            // Sin teléfono ni número nacional (veterinarias): buscar no es llamar, así que va en oscuro, no en rojo.
            <BuscarVeterinariasMaps clase="b b-xl b-dark" />
          )}
          {!ambulancia && (
            <a href={det.enMapa} target="_blank" rel="noopener noreferrer" className="b b-xl b-line">
              Ver en el mapa<span className="sr-only"> de Google Maps (se abre en otra pestaña)</span>
            </a>
          )}
          {!ambulancia && (
            <a href={wazeUrl(p)} target="_blank" rel="noopener noreferrer" className="b b-xl b-text">
              Abrir en Waze<span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          )}
        </div>
        <dl className="ficha-datos">
          {det.rows.map((r) => (
            <div key={r.k} className="ficha-dato">
              <dt className="muted">{r.k}</dt>
              <dd>
                {r.v}
                {r.clave === 'fuente' && (
                  <>
                    {fechaFuente && <span className="muted">{` · datos al ${fechaLegible(fechaFuente)}`}</span>}
                    <Link href="/sobre-los-datos" className="tap-coarse ficha-fuente-enlace">
                      De dónde vienen los datos
                    </Link>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="muted meta prose ficha-nota">
          Información referencial. Si no es una emergencia, llama antes de ir para confirmar horarios y servicios.
        </p>
        {REPORTES_ACTIVO && (
          <p className="meta ficha-reportar">
            <Link href={`/reportar?id=${encodeURIComponent(p.id)}`} className="tap-coarse">
              Reportar un dato incorrecto
            </Link>
          </p>
        )}
      </div>
      <div>
        <MapView
          label={`Mapa de ${p.name}`}
          markers={markers}
          user={user}
          fitKey={`det|${p.id}`}
          onSelect={(id) => setSel((s) => (s === id ? null : id))}
          style={{ height: 'clamp(320px,50vw,520px)' }}
        />
        {nearby.length > 0 && (
          <div className="cerca-ficha">
            <h2 className="cerca-ficha-titulo">También cerca</h2>
            <ol className="cerca-ficha-lista">
              {nearby.map((n, i) => {
                const resaltado = sel === n.id;
                const color = TYPE_COLOR[n.type];
                return (
                  <li key={n.id}>
                    <Link href={n.href} prefetch={false} className="hover-ink cerca-ficha-fila" data-resaltado={resaltado}>
                      <span
                        aria-hidden
                        className="num-lugar"
                        style={{ '--num-bg': resaltado ? 'var(--color-text)' : color.bg, '--num-fg': resaltado ? 'var(--color-bg)' : color.fg } as CSSProperties}
                      >
                        {i + 1}
                      </span>
                      <span className="cerca-ficha-texto">
                        <span className="cerca-ficha-nombre">{n.name}</span>
                        <span className="muted meta cerca-ficha-tipo">
                          <IconoTipo tipo={n.type} />
                          {n.typeLabel}
                        </span>
                      </span>
                      <span className="cerca-ficha-dist">{n.dist}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
