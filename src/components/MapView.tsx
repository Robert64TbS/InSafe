'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { Canvas, LayerGroup, Map as LeafletMap, Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Rectangulo } from '@/lib/celdas';
import { telOf } from '@/lib/format';
import { hrefFicha } from '@/lib/ids';
import type { LatLon } from '@/lib/types';
import { BuscarIcon, CrosshairIcon, MapPinnedIcon, MaximizeIcon, MinimizeIcon } from './Icons';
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

/** Lugar encontrado que no está en la lista: se dibuja como punto y al tocarlo abre una ventana para llamar. */
export interface PuntoMapa {
  id: string;
  lat: number;
  lon: number;
  name: string;
  /** Variable CSS del color de relleno, p. ej. '--type-hospital'. */
  colorVar: string;
  /** Línea bajo el nombre en la ventana, p. ej. "Hospital · 1,2 km". */
  detalle: string;
  /** Vacío si no hay teléfono registrado. */
  telefono: string;
}

interface Props {
  markers: MapMarker[];
  /** Puntos sin número debajo de los marcadores. */
  puntos?: PuntoMapa[];
  user: LatLon | null;
  /** El mapa reajusta el encuadre solo cuando esta clave cambia. Con null no se mueve solo: la vista la eligió el usuario. */
  fitKey: string | null;
  onSelect?: (id: string) => void;
  /** Si está, al mover el mapa aparece "Buscar en esta zona", que entrega la zona visible. */
  onBuscarZona?: (zona: Rectangulo) => void;
  label: string;
  style?: CSSProperties;
}

/** Con menos zoom, la zona es tan grande que los lugares más cercanos a su centro no dicen nada útil. */
const ZOOM_MIN_ZONA = 11;
/** Teclas con las que Leaflet mueve o acerca el mapa cuando tiene el foco. */
const TECLAS_MAPA = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', '+', '-', '=', '_']);

type Leaflet = typeof import('leaflet');

// Pantalla completa nativa: el navegador gestiona el foco, la tecla Esc y qué queda visible.
// No existe en iPhone (solo para video), así que el botón se oculta cuando no está disponible.
const noSubscribe = () => () => {};
const subscribeFullscreen = (cb: () => void) => {
  document.addEventListener('fullscreenchange', cb);
  return () => document.removeEventListener('fullscreenchange', cb);
};

// Proveedor de teselas configurable (ver .env.example). Por defecto, CARTO Voyager (a color: calles, parques y agua se distinguen).
const TILE_URL = process.env.NEXT_PUBLIC_TILE_URL || 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const TILE_ATTRIBUTION = process.env.NEXT_PUBLIC_TILE_ATTRIBUTION || '© OpenStreetMap © CARTO';

// Leaflet crea el elemento del marcador cuando el mapa ya tiene vista (puede ser después de addTo): se etiqueta al aparecer.
const etiquetar = (m: Marker, etiqueta: string) => m.on('add', () => m.getElement()?.setAttribute('aria-label', etiqueta));

// Leaflet inserta un tooltip de texto como HTML: los nombres vienen de fuentes externas, así que van como nodo de texto.
const textoTooltip = (texto: string) => {
  const s = document.createElement('span');
  s.textContent = texto;
  return s;
};

// Los puntos van en canvas (aguanta miles), que no entiende variables CSS: los colores se leen de los tokens
// y se vuelven a leer cuando cambia el tema.
const leerToken = (nombre: string) => getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
const subscribeTema = (cb: () => void) => {
  const observador = new MutationObserver(cb);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const oscuro = window.matchMedia('(prefers-color-scheme: dark)');
  oscuro.addEventListener('change', cb);
  return () => {
    observador.disconnect();
    oscuro.removeEventListener('change', cb);
  };
};

// Contenido de la ventana de un punto. Se arma con nodos (no HTML) porque los nombres vienen de fuentes externas.
function ventanaPunto(p: PuntoMapa, irA: (href: string) => void) {
  const crear = <K extends keyof HTMLElementTagNameMap>(tag: K, clase: string, texto?: string) => {
    const el = document.createElement(tag);
    el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  };
  const raiz = crear('div', 'punto-ventana');
  raiz.append(crear('p', 'punto-nombre', p.name), crear('p', 'meta muted', p.detalle));
  const acciones = crear('div', 'punto-acciones');
  if (p.telefono) {
    const llamar = crear('a', 'b b-sm b-dark', `Llamar ${p.telefono}`);
    llamar.href = telOf(p.telefono);
    llamar.append(crear('span', 'sr-only', ` a ${p.name}`));
    acciones.append(llamar);
  } else {
    acciones.append(crear('span', 'muted meta', 'Sin teléfono registrado'));
  }
  const ficha = crear('a', 'b b-sm b-line', 'Ver ficha');
  ficha.href = hrefFicha(p.id);
  ficha.append(crear('span', 'sr-only', ` de ${p.name}`));
  // Navegación de la app (sin recargar la página), salvo que se pida abrir en otra pestaña.
  ficha.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    irA(ficha.getAttribute('href') ?? '');
  });
  acciones.append(ficha);
  raiz.append(acciones);
  return raiz;
}

const reducirMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// En pantallas táctiles el mapa se mueve con dos dedos: con uno, el gesto sigue siendo el scroll de la página.
const esTactil = () => window.matchMedia('(pointer: coarse)').matches;

const SIN_PUNTOS: PuntoMapa[] = [];

export function MapView({ markers, puntos = SIN_PUNTOS, user, fitKey, onSelect, onBuscarZona, label, style }: Props) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const puntosRef = useRef<LayerGroup | null>(null);
  const lienzoRef = useRef<Canvas | null>(null);
  const router = useRouter();
  const routerRef = useRef(router);
  const colorTexto = useSyncExternalStore(subscribeTema, () => leerToken('--color-text'), () => '');
  const libRef = useRef<Leaflet | null>(null);
  const fittedRef = useRef<string | null>(null);
  const onSelectRef = useRef(onSelect);
  const boxRef = useRef<HTMLDivElement>(null);
  const tactilRef = useRef(false);
  // Leaflet no dice quién movió el mapa: se marca al tocarlo o usar el teclado sobre él, y al moverlo por código.
  // Otros movimientos (el mapa cambia de tamaño, p. ej. al ocultarse la barra del navegador) no cambian el botón.
  const movidoPorRef = useRef<'usuario' | 'codigo' | null>(null);
  const [ready, setReady] = useState(false);
  const [avisoDosDedos, setAvisoDosDedos] = useState(false);
  const [zonaMovida, setZonaMovida] = useState<'no' | 'buscar' | 'acercar'>('no');
  const { locate, status } = useLocation();
  const canFullscreen = useSyncExternalStore(noSubscribe, () => document.fullscreenEnabled, () => false);
  const isFullscreen = useSyncExternalStore(subscribeFullscreen, () => !!document.fullscreenElement, () => false);

  useEffect(() => {
    onSelectRef.current = onSelect;
    routerRef.current = router;
  }, [onSelect, router]);

  // Crear el mapa una sola vez (Leaflet necesita `window`, por eso se importa aquí).
  useEffect(() => {
    let cancelled = false;
    let ocultarAviso: ReturnType<typeof setTimeout> | undefined;
    const el = elRef.current;
    // Un dedo sobre el mapa no lo mueve (deja hacer scroll); se avisa cómo moverlo. Dos dedos: mover y hacer zoom.
    const alTocar = (e: TouchEvent) => {
      if (!tactilRef.current || mapRef.current?.dragging.enabled()) return;
      clearTimeout(ocultarAviso);
      if (e.touches.length > 1) return setAvisoDosDedos(false);
      setAvisoDosDedos(true);
      ocultarAviso = setTimeout(() => setAvisoDosDedos(false), 1500);
    };
    // Gestos que mueven el mapa (arrastrar se detecta con 'dragstart' de Leaflet). Tocar un marcador no cuenta.
    const marcarUsuario = () => {
      movidoPorRef.current = 'usuario';
    };
    const alInteractuar = (e: Event) => {
      const esZoom = e.target instanceof Element && !!e.target.closest('.leaflet-control-zoom');
      // `TouchEvent` no existe en todos los navegadores de escritorio: se mira la propiedad.
      const pellizco = 'touches' in e && (e as TouchEvent).touches.length > 1;
      const tecla = e instanceof KeyboardEvent && TECLAS_MAPA.has(e.key);
      if (tecla || esZoom || pellizco) marcarUsuario();
    };
    el?.addEventListener('touchstart', alTocar, { passive: true });
    el?.addEventListener('touchstart', alInteractuar, { passive: true });
    el?.addEventListener('pointerdown', alInteractuar);
    el?.addEventListener('keydown', alInteractuar);
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !elRef.current || mapRef.current) return;
      libRef.current = L;
      const tactil = esTactil();
      const quieto = reducirMovimiento();
      tactilRef.current = tactil;
      const map = L.map(elRef.current, {
        scrollWheelZoom: false,
        dragging: !tactil,
        zoomAnimation: !quieto,
        fadeAnimation: !quieto,
        markerZoomAnimation: !quieto
      });
      L.tileLayer(TILE_URL, { subdomains: 'abcd', maxZoom: 19, attribution: TILE_ATTRIBUTION }).addTo(map);
      // `tolerance` agranda la zona que responde al toque alrededor de cada punto (el punto mide 12 px).
      lienzoRef.current = L.canvas({ padding: 0.5, tolerance: 10 });
      puntosRef.current = L.layerGroup().addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      map.on('dragstart dblclick', marcarUsuario);
      map.on('moveend', () => {
        const por = movidoPorRef.current;
        movidoPorRef.current = null;
        if (por === 'usuario') setZonaMovida(map.getZoom() >= ZOOM_MIN_ZONA ? 'buscar' : 'acercar');
        else if (por === 'codigo') setZonaMovida('no');
      });
      mapRef.current = map;
      setTimeout(() => mapRef.current?.invalidateSize(), 200);
      setReady(true);
    })();
    return () => {
      cancelled = true;
      clearTimeout(ocultarAviso);
      el?.removeEventListener('touchstart', alTocar);
      el?.removeEventListener('touchstart', alInteractuar);
      el?.removeEventListener('pointerdown', alInteractuar);
      el?.removeEventListener('keydown', alInteractuar);
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
      puntosRef.current = null;
      lienzoRef.current = null;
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
        html: `<div style="width:32px;height:32px;display:grid;place-items:center;box-sizing:border-box;background:${k.sel ? 'var(--color-text)' : (k.color?.bg ?? 'var(--color-text)')};color:${k.sel ? 'var(--color-bg)' : (k.color?.fg ?? 'var(--color-bg)')};border:2px solid var(--color-text);border-radius:var(--radius-sm);${k.sel ? 'box-shadow:0 0 0 2px var(--color-bg),0 0 0 4px var(--color-text);' : ''}font:700 14px/1 var(--font-body),sans-serif">${k.n}</div>`
      });
      const id = k.id;
      // Solo los marcadores que hacen algo al pulsarlos entran en el orden de tabulación.
      const mk = L.marker([k.lat, k.lon], { icon, zIndexOffset: k.sel ? 1000 : 0, keyboard: !!id });
      // Sin esto, un lector de pantalla solo anuncia el número ("1, botón").
      etiquetar(mk, id ? `${k.name}, número ${k.n} de la lista. ${k.sel ? 'Resaltado' : 'Resaltar en la lista'}` : k.name);
      mk.addTo(layer).bindTooltip(textoTooltip(k.name), { direction: 'top', offset: [0, -14] });
      if (id) mk.on('click', () => onSelectRef.current?.(id));
      pts.push([k.lat, k.lon]);
    });
    if (user) {
      const icon = L.divIcon({
        className: '',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
        // Círculo (los lugares son cuadrados): se distingue por forma, no por color.
        html: '<div style="width:20px;height:20px;box-sizing:border-box;border-radius:50%;background:var(--color-text);border:3px solid var(--color-bg);box-shadow:0 0 0 2px var(--color-text)"></div>'
      });
      const yo = L.marker([user.lat, user.lon], { icon, zIndexOffset: 2000, keyboard: false });
      etiquetar(yo, 'Tu ubicación');
      yo.addTo(layer).bindTooltip('Tú estás aquí', { direction: 'top', offset: [0, -10] });
      pts.push([user.lat, user.lon]);
    }
    // Sin clave se olvida el último encuadre: al volver a la misma clave, el mapa se reajusta otra vez.
    if (fitKey === null) fittedRef.current = null;
    else if (fittedRef.current !== fitKey && pts.length) {
      fittedRef.current = fitKey;
      movidoPorRef.current = 'codigo';
      const animate = !reducirMovimiento();
      if (pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 16, animate });
      else map.setView(pts[0], 16, { animate });
    }
  }, [ready, markers, user, fitKey]);

  // Dibujar los puntos cuando cambian o cambia el tema (el borde usa el color de texto del tema).
  useEffect(() => {
    const L = libRef.current,
      capa = puntosRef.current,
      lienzo = lienzoRef.current;
    if (!ready || !L || !capa || !lienzo) return;
    capa.clearLayers();
    const colores = new Map<string, string>();
    const relleno = (v: string) => colores.get(v) ?? colores.set(v, leerToken(v)).get(v) ?? '';
    const irA = (href: string) => routerRef.current.push(href);
    for (const p of puntos) {
      L.circleMarker([p.lat, p.lon], {
        renderer: lienzo,
        radius: 6,
        weight: 1.5,
        color: colorTexto,
        fillColor: relleno(p.colorVar),
        fillOpacity: 1,
        bubblingMouseEvents: false
      })
        // El margen deja la ventana fuera de los controles (zoom a la izquierda, "Buscar en esta zona" arriba).
        .bindPopup(() => ventanaPunto(p, irA), { autoPan: !reducirMovimiento(), autoPanPaddingTopLeft: [64, 64], autoPanPaddingBottomRight: [16, 16], maxWidth: 260 })
        .addTo(capa);
    }
  }, [ready, puntos, colorTexto]);

  // Al entrar o salir de pantalla completa el contenedor cambia de tamaño: Leaflet necesita recalcularlo.
  // En pantalla completa no hay página que desplazar, así que en táctil se puede mover el mapa con un dedo.
  useEffect(() => {
    const map = mapRef.current;
    if (map && tactilRef.current) {
      if (isFullscreen) map.dragging.enable();
      else map.dragging.disable();
    }
    const t = setTimeout(() => mapRef.current?.invalidateSize(), 100);
    return () => clearTimeout(t);
  }, [isFullscreen]);

  const canFit = markers.length + (user ? 1 : 0) > 1;

  const locateMe = () => {
    locate();
    const map = mapRef.current;
    if (!map || !user) return;
    movidoPorRef.current = 'codigo';
    const zoom = Math.max(map.getZoom(), 15);
    if (reducirMovimiento()) map.setView([user.lat, user.lon], zoom, { animate: false });
    else map.flyTo([user.lat, user.lon], zoom);
  };
  const fitAll = () => {
    const map = mapRef.current;
    if (!map) return;
    const pts: [number, number][] = markers.map((k) => [k.lat, k.lon]);
    if (user) pts.push([user.lat, user.lon]);
    movidoPorRef.current = 'codigo';
    if (pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 16, animate: !reducirMovimiento() });
  };
  const buscarZona = () => {
    const map = mapRef.current;
    if (!map || !onBuscarZona) return;
    const b = map.getBounds();
    onBuscarZona({ sur: b.getSouth(), oeste: b.getWest(), norte: b.getNorth(), este: b.getEast() });
    setZonaMovida('no');
    // El botón desaparece: el foco vuelve al mapa para no perderse en la página.
    elRef.current?.focus();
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
        {onBuscarZona && zonaMovida === 'buscar' && (
          <button type="button" className="b b-sm b-dark map-buscar" onClick={buscarZona}>
            <BuscarIcon size={16} aria-hidden />
            <span>Buscar en esta zona</span>
          </button>
        )}
        {onBuscarZona && zonaMovida === 'acercar' && (
          <p role="status" className="map-buscar map-buscar-aviso">
            Acerca el mapa para buscar aquí
          </p>
        )}
        <div className="map-aviso" data-visible={avisoDosDedos} aria-hidden>
          Usa dos dedos para mover el mapa
        </div>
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
