'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { Canvas, CircleMarker, CircleMarkerOptions, LatLngExpression, LayerGroup, Map as LeafletMap, Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Link from 'next/link';
import { agruparEnPantalla, anchoMarcador, textoGrupo } from '@/lib/agrupar';
import type { Rectangulo } from '@/lib/celdas';
import { telOf, urlEnMapa } from '@/lib/format';
import { hrefFicha } from '@/lib/ids';
import { TRAZOS_TIPO } from '@/lib/trazosTipo';
import type { LatLon, PlaceType } from '@/lib/types';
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
  /** Para la tarjeta que se abre al tocar el marcador: "Hospital · 1,2 km". */
  detalle?: string;
  /** Vacío o ausente si no hay teléfono registrado. */
  telefono?: string;
  /** Mostrar "Ver en el mapa" (Google Maps) en la tarjeta (no para ambulancias). */
  ruta?: boolean;
}

/** Lugar encontrado que no está en la lista: se dibuja como punto y al tocarlo abre una ventana para llamar. */
export interface PuntoMapa {
  id: string;
  lat: number;
  lon: number;
  name: string;
  /** Da el color de relleno (`--type-*`) y el ícono que se dibuja dentro del círculo. */
  tipo: PlaceType;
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

/** Radio del círculo de un punto y lado de su ícono, en píxeles: el ícono se lee sin tapar el mapa. */
const RADIO_PUNTO = 10;
const LADO_ICONO = 12;

// Los trazos del ícono como Path2D, uno por tipo: se arman la primera vez que se dibuja ese tipo.
const trazosLienzo = new Map<PlaceType, Path2D[]>();
function dibujarIconoTipo(ctx: CanvasRenderingContext2D, tipo: PlaceType, x: number, y: number, color: string) {
  let trazos = trazosLienzo.get(tipo);
  if (!trazos) trazosLienzo.set(tipo, (trazos = TRAZOS_TIPO[tipo].map((d) => new Path2D(d))));
  const escala = LADO_ICONO / 24;
  ctx.save();
  ctx.translate(x - LADO_ICONO / 2, y - LADO_ICONO / 2);
  ctx.scale(escala, escala);
  ctx.strokeStyle = color;
  // 2,5 en la caja de 24 equivale a 1,25 px: el trazo de 2 de Lucide quedaría demasiado fino a este tamaño.
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const t of trazos) ctx.stroke(t);
  ctx.restore();
}

/**
 * Piezas internas de Leaflet que usa el punto con ícono. El lienzo de Leaflet no ofrece otra forma de dibujar
 * encima de un círculo, y un marcador HTML por punto no aguanta los miles que puede haber en 25 km.
 */
interface PuntoInterno {
  _point: { x: number; y: number };
  _renderer: { _ctx: CanvasRenderingContext2D; _drawing: boolean; _updateCircle(capa: unknown): void };
  options: { tipo: PlaceType; colorIcono: string };
}
type OpcionesPunto = CircleMarkerOptions & PuntoInterno['options'];

// La clase se arma una vez, cuando Leaflet ya está cargado (se importa dinámicamente).
let crearPuntoConIcono: ((lugar: LatLngExpression, opciones: OpcionesPunto) => CircleMarker) | null = null;
function puntoConIcono(L: Leaflet, lugar: LatLngExpression, opciones: OpcionesPunto): CircleMarker {
  if (!crearPuntoConIcono) {
    // Los tipos de Leaflet no describen el constructor de una clase hecha con extend: se declara aquí.
    const Clase = L.CircleMarker.extend({
      _updatePath(this: PuntoInterno) {
        const r = this._renderer;
        r._updateCircle(this);
        if (r._drawing) dibujarIconoTipo(r._ctx, this.options.tipo, this._point.x, this._point.y, this.options.colorIcono);
      }
    });
    const Constructor = Clase as unknown as new (lugar: LatLngExpression, opciones: OpcionesPunto) => CircleMarker;
    crearPuntoConIcono = (l, o) => new Constructor(l, o);
  }
  return crearPuntoConIcono(lugar, opciones);
}

const reducirMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// En pantallas táctiles el mapa se mueve con dos dedos: con uno, el gesto sigue siendo el scroll de la página.
const esTactil = () => window.matchMedia('(pointer: coarse)').matches;

const SIN_PUNTOS: PuntoMapa[] = [];
/** Dos marcadores a menos de esta distancia en pantalla se dibujan como uno solo ("1–3"). */
const RADIO_GRUPO_PX = 30;
const ZOOM_MAX = 19;

const estiloMarcador = (sel: boolean, color?: { bg: string; fg: string }) =>
  `--mk-bg:${sel ? 'var(--color-text)' : (color?.bg ?? 'var(--color-text)')};--mk-fg:${sel ? 'var(--color-bg)' : (color?.fg ?? 'var(--color-bg)')}`;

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
  const [zoom, setZoom] = useState<number | null>(null);
  // Marcador tocado en el mapa: su tarjeta (llamar, ver en Google Maps) se ve mientras siga resaltado.
  const [tarjeta, setTarjeta] = useState<string | null>(null);
  // Grupo de marcadores en el mismo sitio: la tarjeta lista sus lugares para elegir uno.
  const [grupo, setGrupo] = useState<string[] | null>(null);
  const abrirTarjetaRef = useRef((id: string) => {
    setGrupo(null);
    setTarjeta(id);
  });
  const abrirGrupoRef = useRef((ids: string[]) => {
    setTarjeta(null);
    setGrupo(ids);
  });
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
        zoomControl: false,
        scrollWheelZoom: false,
        dragging: !tactil,
        zoomAnimation: !quieto,
        fadeAnimation: !quieto,
        markerZoomAnimation: !quieto
      });
      L.control.zoom({ zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(map);
      L.tileLayer(TILE_URL, { subdomains: 'abcd', maxZoom: ZOOM_MAX, attribution: TILE_ATTRIBUTION }).addTo(map);
      // `tolerance` agranda la zona que responde al toque alrededor de cada punto (el punto mide 20 px): llega a 44 px.
      lienzoRef.current = L.canvas({ padding: 0.5, tolerance: 12 });
      puntosRef.current = L.layerGroup().addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      map.on('dragstart dblclick', marcarUsuario);
      map.on('zoomend', () => setZoom(map.getZoom()));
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

  // Dibujar marcadores cuando cambian los datos o el zoom (los que se tapan se agrupan de nuevo).
  useEffect(() => {
    const L = libRef.current,
      map = mapRef.current,
      layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;
    layer.clearLayers();
    const pts: [number, number][] = markers.map((k) => [k.lat, k.lon]);
    if (user) pts.push([user.lat, user.lon]);
    // Sin clave se olvida el último encuadre: al volver a la misma clave, el mapa se reajusta otra vez.
    if (fitKey === null) fittedRef.current = null;
    else if (fittedRef.current !== fitKey && pts.length) {
      fittedRef.current = fitKey;
      movidoPorRef.current = 'codigo';
      const animate = !reducirMovimiento();
      if (pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 16, animate });
      else map.setView(pts[0], 16, { animate });
    }

    // Antes del primer encuadre el mapa no tiene vista y no se puede saber qué se tapa.
    const conVista = typeof map.getZoom() === 'number';
    const grupos = conVista
      ? agruparEnPantalla(
          markers.map((k) => ({ k, ...map.latLngToContainerPoint([k.lat, k.lon]) })),
          RADIO_GRUPO_PX
        ).map((g) => g.map((x) => x.k))
      : markers.map((k) => [k]);

    for (const g of grupos) {
      const k = g[0];
      if (g.length === 1) {
        const ancho = anchoMarcador(String(k.n));
        const icon = L.divIcon({
          className: '',
          iconSize: [ancho, 32],
          iconAnchor: [ancho / 2, 16],
          html: `<div class="mk${k.sel ? ' mk-sel' : ''}" style="${estiloMarcador(k.sel, k.color)}">${k.n}</div>`
        });
        const id = k.id;
        // Solo los marcadores que hacen algo al pulsarlos entran en el orden de tabulación.
        const mk = L.marker([k.lat, k.lon], { icon, zIndexOffset: k.sel ? 1000 : 0, keyboard: !!id, interactive: !!id });
        // Sin esto, un lector de pantalla solo anuncia el número ("1, botón").
        etiquetar(mk, id ? `${k.name}, número ${k.n} de la lista. ${k.sel ? 'Resaltado' : 'Resaltar y ver cómo llamar'}` : k.name);
        mk.addTo(layer);
        // En táctil el nombre sale en la tarjeta; el tooltip solo ayuda con mouse.
        if (!tactilRef.current) mk.bindTooltip(textoTooltip(k.name), { direction: 'top', offset: [0, -14] });
        if (id)
          mk.on('click', () => {
            if (!k.sel) onSelectRef.current?.(id);
            abrirTarjetaRef.current(id);
          });
        continue;
      }
      const sel = g.some((x) => x.sel);
      const texto = textoGrupo(g.map((x) => x.n));
      const ancho = anchoMarcador(texto);
      const icon = L.divIcon({
        className: '',
        iconSize: [ancho, 32],
        iconAnchor: [ancho / 2, 16],
        html: `<div class="mk mk-grupo${sel ? ' mk-sel' : ''}" style="${estiloMarcador(sel, k.color)}">${texto}</div>`
      });
      const ids = g.map((x) => x.id).filter((x): x is string => !!x);
      const mk = L.marker([k.lat, k.lon], { icon, zIndexOffset: sel ? 1000 : 500, keyboard: true });
      etiquetar(mk, `Lugares ${texto} de la lista, muy juntos en el mapa. Acercar para separarlos`);
      mk.addTo(layer);
      if (!tactilRef.current) mk.bindTooltip(textoTooltip(g.map((x) => `${x.n}. ${x.name}`).join(' · ')), { direction: 'top', offset: [0, -14] });
      mk.on('click', () => {
        const zona = L.latLngBounds(g.map((x) => [x.lat, x.lon] as [number, number]));
        // En el mismo edificio (o ya sin más zoom) acercar no los separa: se elige de una lista.
        const juntos = map.getZoom() >= ZOOM_MAX - 1 || zona.getNorthEast().distanceTo(zona.getSouthWest()) < 15;
        if (juntos) return abrirGrupoRef.current(ids);
        movidoPorRef.current = 'codigo';
        map.fitBounds(zona, { padding: [80, 80], maxZoom: ZOOM_MAX - 1, animate: !reducirMovimiento() });
      });
    }

    if (user) {
      const icon = L.divIcon({
        className: '',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
        // Círculo (los lugares son cuadrados): se distingue por forma, no por color.
        html: '<div class="mk-yo"></div>'
      });
      // No se puede tocar: decía "Tú estás aquí" en un tooltip que repetía la etiqueta y tapaba los lugares.
      const yo = L.marker([user.lat, user.lon], { icon, zIndexOffset: 2000, keyboard: false, interactive: false });
      etiquetar(yo, 'Tu ubicación');
      yo.addTo(layer);
    }
  }, [ready, markers, user, fitKey, zoom]);

  // Al resaltar un lugar desde la lista, si quedó fuera de la vista el mapa se mueve hasta él.
  const selId = markers.find((k) => k.sel)?.id ?? null;
  useEffect(() => {
    const map = mapRef.current;
    const k = markers.find((m) => m.id === selId);
    if (!ready || !map || !k || typeof map.getZoom() !== 'number') return;
    if (map.getBounds().pad(-0.15).contains([k.lat, k.lon])) return;
    movidoPorRef.current = 'codigo';
    map.panTo([k.lat, k.lon], { animate: !reducirMovimiento() });
    // Solo cuando cambia el resaltado, no cada vez que cambian los marcadores.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, selId]);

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
    const colorIcono = leerToken('--type-fg');
    for (const p of puntos) {
      puntoConIcono(L, [p.lat, p.lon], {
        renderer: lienzo,
        radius: RADIO_PUNTO,
        weight: 1.5,
        color: colorTexto,
        fillColor: relleno(`--type-${p.tipo}`),
        fillOpacity: 1,
        bubblingMouseEvents: false,
        tipo: p.tipo,
        colorIcono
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
  const tarjetaMk = markers.find((k) => k.id === tarjeta && k.sel) ?? null;
  const grupoMks = grupo ? markers.filter((k) => k.id && grupo.includes(k.id)) : [];
  const cerrarTarjetas = () => {
    setTarjeta(null);
    setGrupo(null);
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
            <button type="button" className="map-btn" onClick={fitAll} aria-label="Ajustar el mapa a la lista" title="Ajustar el mapa a la lista">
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
        {tarjetaMk && (
          <section className="map-tarjeta" aria-label={tarjetaMk.name} aria-live="polite" onKeyDown={(e) => e.key === 'Escape' && cerrarTarjetas()}>
            <button type="button" className="map-tarjeta-cerrar" onClick={cerrarTarjetas} aria-label="Cerrar">
              ×
            </button>
            <p className="map-tarjeta-nombre">
              <span className="map-tarjeta-n">{tarjetaMk.n}</span>
              {tarjetaMk.name}
            </p>
            {tarjetaMk.detalle && <p className="meta muted map-tarjeta-detalle">{tarjetaMk.detalle}</p>}
            <div className="map-tarjeta-acciones">
              {tarjetaMk.telefono ? (
                <a href={telOf(tarjetaMk.telefono)} className="b b-sm b-dark">
                  {`Llamar ${tarjetaMk.telefono}`}
                  <span className="sr-only">{` a ${tarjetaMk.name}`}</span>
                </a>
              ) : (
                <span className="muted meta">Sin teléfono registrado</span>
              )}
              {tarjetaMk.ruta && (
                <a href={urlEnMapa(tarjetaMk)} target="_blank" rel="noopener noreferrer" className="b b-sm b-line">
                  Ver en el mapa<span className="sr-only">{` ${tarjetaMk.name} en Google Maps (se abre en otra pestaña)`}</span>
                </a>
              )}
              {tarjetaMk.id && (
                <Link href={hrefFicha(tarjetaMk.id)} prefetch={false} className="b b-sm b-text">
                  Ver ficha<span className="sr-only">{` de ${tarjetaMk.name}`}</span>
                </Link>
              )}
            </div>
          </section>
        )}
        {grupoMks.length > 0 && (
          <section className="map-tarjeta" aria-label="Lugares en el mismo sitio" aria-live="polite" onKeyDown={(e) => e.key === 'Escape' && cerrarTarjetas()}>
            <button type="button" className="map-tarjeta-cerrar" onClick={cerrarTarjetas} aria-label="Cerrar">
              ×
            </button>
            <p className="map-tarjeta-nombre">En el mismo sitio</p>
            <ul className="map-tarjeta-lista">
              {grupoMks.map((k) => (
                <li key={k.id}>
                  <button
                    type="button"
                    className="map-tarjeta-opcion"
                    onClick={() => {
                      const id = k.id as string;
                      if (!k.sel) onSelect?.(id);
                      abrirTarjetaRef.current(id);
                    }}
                  >
                    <span className="map-tarjeta-n">{k.n}</span>
                    <span>{k.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {isFullscreen && (
          <a href="tel:106" className="b b-sm b-red map-106">
            Llamar al 106<span className="sr-only"> (SAMU, emergencias médicas)</span>
          </a>
        )}
      </div>
    </div>
  );
}
