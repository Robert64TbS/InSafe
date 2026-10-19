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

/** Titular con botón de ubicación y estado actual. */
export function PetsHero() {
  const { locate } = useLocation();
  const { label, color, locateLabel } = useLocationLabels();
  return (
    <div className="split" style={{ gap: '24px 64px', marginBottom: 'clamp(28px,4vw,48px)' }}>
      <h1 className="h-hero">Emergencias para tu mascota</h1>
      <div>
        <p className="lead" style={{ margin: '0 0 20px', maxWidth: 480 }}>Veterinarias cerca de ti, cuáles atienden las 24 horas y qué hacer mientras llegas.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 16px' }}>
          <button type="button" onClick={locate} className="b b-lg b-red">
            <LocateIcon />
            <span>{locateLabel}</span>
          </button>
          <span role="status" className="meta" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 10, height: 10, background: color, display: 'block', flex: 'none' }} />
            <span>{label}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/** Mapa y lista de veterinarias cercanas. */
export function VetsNearby() {
  const { pos } = useLocation();
  useAutoLocate();
  const [sel, setSel] = useState<string | null>(null);
  const [carga, reintentar] = useCercanos();
  const vets = useMemo(() => (carga.estado === 'listo' ? carga.datos.filter((p) => p.type === 'veterinaria') : []), [carga]);
  const markers = useMemo<MapMarker[]>(
    () => vets.map((p, i) => ({ id: p.id, n: i + 1, lat: p.lat, lon: p.lon, name: p.name, sel: sel === p.id, color: TYPE_COLOR[p.type] })),
    [vets, sel]
  );
  const toggle = (id: string) => setSel((s) => (s === id ? null : id));
  return (
    <>
      {SHOW_DATA_NOTICE && (
        <Notice style={{ marginBottom: 20 }}>Versión de prueba: las veterinarias, direcciones y teléfonos son datos de ejemplo. No llames a estos números.</Notice>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: 24, alignItems: 'start' }}>
        <MapView label="Mapa de veterinarias cercanas" markers={markers} user={pos} fitKey={`pet|${pos.lat}|${pos.lon}|${carga.estado}`} onSelect={toggle} style={{ aspectRatio: '1/1', maxHeight: 560 }} />
        <div className="regla-arriba">
          {carga.estado !== 'listo' && (
            <EstadoCarga estado={carga.estado} tipoError={carga.estado === 'error' ? carga.tipo : undefined} onReintentar={reintentar} que="las veterinarias cercanas" />
          )}
          {carga.estado === 'listo' && vets.length === 0 && (
            <EstadoCarga
              estado="vacio"
              que="las veterinarias cercanas"
              vacio={<p className="estado-titulo">{`No tenemos veterinarias registradas a menos de ${RADIO_CERCA_KM} km.`}</p>}
            />
          )}
          {vets.map((p, i) => (
            <PlaceRow key={p.id} place={p} n={i + 1} variant="vet" selected={sel === p.id} onPick={() => toggle(p.id)} />
          ))}
          <Link href="/directorio?tipo=veterinaria" className="b b-text" style={{ display: 'flex', minHeight: 48, padding: '8px 4px', borderBottom: 'var(--borde)', fontSize: 'var(--text-meta)' }}>
            Buscar veterinarias en todo el Perú
          </Link>
        </div>
      </div>
    </>
  );
}
