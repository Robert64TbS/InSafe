'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { LatLon } from '@/lib/types';
import { CrosshairIcon, MapPinnedIcon, MaximizeIcon, MinimizeIcon } from './Icons';
import { useLocation } from './LocationProvider';

export interface MapMarker {
  id: string | null;
  n: number | string;
  lat: number;
  lon: number;
  name: string;
  sel: boolean;
  /** Fondo y texto del marcador cuando no está seleccionado (por tipo de lugar). */
  color?: { bg: string; fg: string };
}

interface Props {
  markers: MapMarker[];
  user: LatLon | null;
  /** El mapa reajusta el encuadre solo cuando esta clave cambia. */
  fitKey: string;
  onSelect?: (id: string) => void;
  label: string;
  style?: CSSProperties;
}

type Leaflet = typeof import('leaflet');

// Pantalla completa nativa: el navegador gestiona el foco, la tecla Esc y qué queda visible.
// No existe en iPhone (solo para video), así que el botón se oculta cuando no está disponible.
const noSubscribe = () => () => {};
const subscribeFullscreen = (cb: () => void) => {
  document.addEventListener('fullscreenchange', cb);
  return () => document.removeEventListener('fullscreenchange', cb);
};

// Proveedor de teselas configurable (ver .env.example). Por defecto, CARTO light.
const TILE_URL = process.env.NEXT_PUBLIC_TILE_URL || 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const TILE_ATTRIBUTION = process.env.NEXT_PUBLIC_TILE_ATTRIBUTION || '© OpenStreetMap © CARTO';

export function MapView({ markers, user, fitKey, onSelect, label, style }: Props) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const libRef = useRef<Leaflet | null>(null);
  const fittedRef = useRef<string | null>(null);
  const onSelectRef = useRef(onSelect);
  const boxRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const { locate, status } = useLocation();
  const canFullscreen = useSyncExternalStore(noSubscribe, () => document.fullscreenEnabled, () => false);
  const isFullscreen = useSyncExternalStore(subscribeFullscreen, () => !!document.fullscreenElement, () => false);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Crear el mapa una sola vez (Leaflet necesita `window`, por eso se importa aquí).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !elRef.current || mapRef.current) return;
      libRef.current = L;
      const map = L.map(elRef.current, { scrollWheelZoom: false });
      L.tileLayer(TILE_URL, { subdomains: 'abcd', maxZoom: 19, attribution: TILE_ATTRIBUTION }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setTimeout(() => mapRef.current?.invalidateSize(), 200);
      setReady(true);
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
      fittedRef.current = null;
      setReady(false);
    };
  }, []);

  // Dibujar marcadores cuando cambian los datos.
  useEffect(() => {
    const L = libRef.current,
      map = mapRef.current,
      layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;
    layer.clearLayers();
    const pts: [number, number][] = [];
    markers.forEach((k) => {
      const icon = L.divIcon({
        className: '',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        html: `<div style="width:32px;height:32px;display:grid;place-items:center;box-sizing:border-box;background:${k.sel ? 'var(--color-action)' : (k.color?.bg ?? 'var(--color-text)')};color:${k.sel ? 'var(--color-bg)' : (k.color?.fg ?? 'var(--color-bg)')};border:2px solid var(--color-text);font:800 14px/1 var(--font-body),sans-serif">${k.n}</div>`
      });
      const mk = L.marker([k.lat, k.lon], { icon, zIndexOffset: k.sel ? 1000 : 0 }).addTo(layer);
      mk.bindTooltip(k.name, { direction: 'top', offset: [0, -14] });
      const id = k.id;
      if (id) mk.on('click', () => onSelectRef.current?.(id));
      pts.push([k.lat, k.lon]);
    });
    if (user) {
      const icon = L.divIcon({
        className: '',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
        html: '<div style="width:20px;height:20px;box-sizing:border-box;background:var(--color-accent);border:3px solid var(--color-bg);box-shadow:0 0 0 2px var(--color-accent)"></div>'
      });
      L.marker([user.lat, user.lon], { icon, zIndexOffset: 2000 }).bindTooltip('Tú estás aquí', { direction: 'top', offset: [0, -10] }).addTo(layer);
      pts.push([user.lat, user.lon]);
    }
    if (fittedRef.current !== fitKey && pts.length) {
      fittedRef.current = fitKey;
      if (pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 16 });
      else map.setView(pts[0], 16);
    }
  }, [ready, markers, user, fitKey]);

  // Al entrar o salir de pantalla completa el contenedor cambia de tamaño: Leaflet necesita recalcularlo.
  useEffect(() => {
    const t = setTimeout(() => mapRef.current?.invalidateSize(), 100);
    return () => clearTimeout(t);
  }, [isFullscreen]);

  const canFit = markers.length + (user ? 1 : 0) > 1;

  const locateMe = () => {
    locate();
    const map = mapRef.current;
    if (map && user) map.flyTo([user.lat, user.lon], Math.max(map.getZoom(), 15));
  };
  const fitAll = () => {
    const map = mapRef.current;
    if (!map) return;
    const pts: [number, number][] = markers.map((k) => [k.lat, k.lon]);
    if (user) pts.push([user.lat, user.lon]);
    if (pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 16 });
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else boxRef.current?.requestFullscreen().catch(() => {});
  };

  return (
    // El contenedor exterior conserva el espacio en la página; el interior (.map-box) es el que pasa a pantalla completa.
    <div style={{ position: 'relative', width: '100%', ...style }}>
      <div ref={boxRef} className="map-box">
        <div ref={elRef} role="region" aria-label={label} className="map-canvas" />
        <div className="map-ctl">
          {user && (
            <button
              type="button"
              className="map-btn"
              onClick={locateMe}
              disabled={status === 'loading'}
              aria-label="Centrar el mapa en mi ubicación"
              title={status === 'loading' ? 'Buscando tu ubicación…' : 'Mi ubicación'}
            >
              <CrosshairIcon />
            </button>
          )}
          {canFit && (
            <button type="button" className="map-btn" onClick={fitAll} aria-label="Ver todos los lugares en el mapa" title="Ver todos los lugares">
              <MapPinnedIcon />
            </button>
          )}
          {canFullscreen && (
            <button
              type="button"
              className="map-btn"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Ver el mapa en pantalla completa'}
              title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            >
              {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
