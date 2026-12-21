@AGENTS.md

# InSafe · reglas del proyecto

Directorio de emergencias del Perú (ver `README.md`). La persona que lo usa puede estar asustada, apurada, de noche y con una sola mano en el celular. Cada decisión de diseño y de código se mide contra eso: **que encuentre ayuda y llame lo antes posible**.

`AGENTS.md` lo reescribe `next dev`: no agregues reglas ahí, van en este archivo.

## Identidad visual

Base "Modernist" suavizada: estructura clara y sobria, sin la dureza del original.

Estas reglas describen el **estado objetivo**. El código actual todavía tiene esquinas rectas, bordes negros de 2 px, Archivo 800 y estilos en línea. Al tocar un componente, adáptalo; no hagas migraciones masivas sin pedirlo.

### Color

- **Rojo = urgencia, y nada más.** `--color-action` / `--color-accent` solo en: llamar (106 y teléfonos de las fichas), números de emergencia, avisos críticos y la marca (logo).
- **Acciones normales en tono oscuro** (`--color-text`, `#201e1d`): enlaces, pestaña o filtro activo, botón primario no urgente, marcador seleccionado en el mapa, anillo de foco. La interfaz es casi monocromática para que el rojo destaque.
- Neutros de las rampas `--color-neutral-*` para fondos, bordes y textos secundarios.
- **Colores por tipo de lugar** (`--type-*` en `globals.css`, `lib/typeColors.ts`): se mantienen, pero:
  - Nunca comunican solo con color: siempre van con número, texto o ícono.
  - Ninguno puede confundirse con el rojo de urgencia.
  - El texto encima debe pasar 4,5:1.
- Nunca uses colores hexadecimales sueltos en componentes: usa tokens. Si falta uno, agrégalo en `globals.css` con un comentario de para qué sirve.

### Forma

- Radio sutil: **4–6 px** en botones, campos, chips, tarjetas, avisos y mapa. Usa los tokens `--radius-*` de `modernist.css` (4, 5 y 6 px).
- Bordes de **1 px** en gris (`--color-divider` o `--color-neutral-300`). El borde de 2 px oscuro queda solo para separar encabezados de sección o el bloque más importante de una pantalla.
- Sombras (`--shadow-*`) solo para elementos flotantes: menú móvil, controles del mapa, tooltips. Las tarjetas usan borde, no sombra.

### Tipografía

- Archivo (vía `next/font` en `layout.tsx`). Títulos y botones en **700**, cuerpo en **400**, énfasis en 600. No uses 800 en código nuevo.
- Escala de `globals.css`: `--text-label` (13 px), `--text-meta` (14 px), `--text-body` (16 px), más las clases `.h-hero`, `.h-page`, `.h-section`, `.lead`. Nada por debajo de 13 px.
- Prosa con un ancho máximo de `--measure` (65ch).

### Modo oscuro

- Obligatorio, con interruptor: **por defecto sigue `prefers-color-scheme`**, y el usuario puede forzar claro u oscuro.
- Implementación: `data-theme="light|dark"` en `<html>`. Los tokens se redefinen bajo `@media (prefers-color-scheme: dark)` con `:root:not([data-theme="light"])` y también bajo `:root[data-theme="dark"]`. La preferencia manual se guarda en `localStorage` (con try/catch) y se aplica antes del primer pintado, para evitar el destello.
- Todo color sale de tokens, así el tema funciona solo. Revisa siempre ambos temas, incluidos los marcadores y las teselas del mapa (en oscuro usa un estilo de basemap oscuro o atenúa las teselas).

### Movimiento

- Mínimo: solo transiciones de hover y foco de **≤150 ms**.
- Todo movimiento (scroll suave, `flyTo` del mapa) solo bajo `prefers-reduced-motion: no-preference` (ver `lib/scroll.ts`).
- Nada que retrase mostrar un resultado o un botón de llamar.

### Diseño adaptable

- **Móvil primero.** Base 360–390 px, luego 768 px (tablet) y 1200 px (escritorio, `.container`).
- Sin scroll horizontal en ninguna pantalla. Usa `minmax(min(100%, X), 1fr)` en las grillas y `overflow-wrap: anywhere` en nombres largos.
- Botón de llamar alcanzable con el pulgar; el 106 siempre visible en la cabecera.

## Accesibilidad (WCAG 2.1 AA, obligatorio)

- Contraste ≥ 4,5:1 en texto normal y ≥ 3:1 en texto grande, íconos y bordes de controles. Compruébalo en ambos temas.
- Objetivos táctiles de **44 × 44 px** como mínimo.
- Foco visible siempre (`:focus-visible`). Nunca quites el outline sin reemplazarlo.
- Todo se usa con teclado. Orden lógico de foco; nada de `div` con `onClick`: usa `button` o `a`.
- HTML semántico: un `h1` por página, jerarquía de títulos sin saltos, `nav`/`main`/`aside`, listas reales.
- Enlaces que abren otra pestaña o llaman lo anuncian con `.sr-only` ("se abre en otra pestaña", "a {nombre}").
- Estados dinámicos con `role="status"` / `aria-live` (ubicación, número de resultados); botones conmutables con `aria-pressed` o `aria-expanded`.
- El mapa nunca es la única forma de ver la información: la lista con los mismos lugares va siempre al lado.
- `lang="es-PE"` en el documento.

## Textos de la interfaz

- Español del Perú, **tuteo**, tono **calmado y directo**: frases cortas, el verbo primero ("Llama al 106", "Comparte tu ubicación"). Nada de alarmismo ni signos de exclamación.
- Botones que dicen lo que hacen ("Llamar 106", "Ver en el mapa"), no "Aceptar" o "Clic aquí".
- Mensajes de error y vacíos que digan qué hacer después ("Prueba con menos palabras…").
- Números y formatos locales: decimales con coma (`1,2 km`), cantidades enteras con coma de miles (`13,815`, con `miles()`), teléfonos como `(01) 418-2200`, horas `8:00 a. m.`.
- Las guías médicas llevan siempre la nota de contenido referencial hasta que un profesional las valide.

## Código

### Idioma

- **Todo en español** en el código nuevo: variables, funciones, componentes, tipos, archivos nuevos, comentarios y textos.
- El código existente en inglés (`MapView`, `buildNear`, `Place`…) se mantiene. No lo renombres salvo que se pida; al mezclar, conserva el nombre existente.
- Palabras técnicas sin traducción natural se quedan como están (`props`, `hook`, `fetch`).

### Estilos

- **Clases con nombre en `globals.css`** construidas con tokens. No agregues `style={{…}}` nuevos; al editar un componente, mueve sus estilos en línea a clases.
- Excepción: valores realmente dinámicos (un color que llega por prop, una posición calculada) pueden ir en línea o como variable CSS (`style={{ '--x': valor }}`).
- Reutiliza las clases existentes antes de crear una: `.b` + tamaño (`.b-sm/md/lg/xl`) + variante (`.b-red` solo urgencia, `.b-dark`, `.b-line`, `.b-text`), `.chip`, `.chip-red`, `.grid-rule`, `.eyebrow`, `.muted`, `.meta`, `.prose`, `.split`, `.container`.
- Nombres de clase nuevos en español y en kebab-case (`.tarjeta-lugar`, `.aviso-critico`).
- `modernist.css` guarda los tokens base del sistema; `globals.css`, los tokens y clases propios de InSafe.

### Next.js y estructura

- Lee la guía de `node_modules/next/dist/docs/` antes de usar una API de Next (es la versión 16; ver `AGENTS.md`).
- **Server Components por defecto.** `'use client'` solo si el componente usa estado, efectos, `window`/`navigator`, la ubicación o el mapa. Mantén las islas cliente lo más pequeñas posible.
- **El sitio es una exportación estática** (`output: 'export'`, carpeta `out/`). No hay servidor en producción, así que están prohibidos:
  - `searchParams` en páginas de servidor;
  - rutas dinámicas sin `generateStaticParams`;
  - Server Actions, route handlers con `Request`, `cookies()`, `headers()`, redirects y rewrites.
  - Lo que depende de la URL se lee en un componente de cliente con `useSearchParams()`, envuelto en `<Suspense>`.
- Los filtros y la página actual van en la URL, no en el estado local.
- **Datos:**
  - Se leen de `/datos/*.json` con `lib/datos.ts`, nunca importando un listado al bundle.
  - En componentes, usa `useCarga` / `useCercanos` (`src/hooks/useDatos.ts`) y muestra los cuatro estados con `EstadoCarga`: cargando, error, sin conexión y vacío.
  - Nunca inventes datos que no tenemos (horarios, turnos, verificaciones): muestra que falta el dato.
- Enlaces a fichas: `hrefFicha(id)` y `prefetch={false}` en listas.
- Dónde va cada cosa:
  - `src/app/`: rutas y metadatos (`metadata` en cada página).
  - `src/components/`: interfaz.
  - `src/hooks/`: hooks de React que no son de un solo componente.
  - `src/lib/`: lógica pura y tipada, sin JSX ni React; cada módulo con su `*.test.ts`.
  - `src/data/content.ts`: textos y banderas de entorno.
  - `scripts/`: generación de datos y pasos de build (corren en Node, no van al navegador).
- Los tipos de dominio viven en `lib/types.ts`. El formato publicado (`indice.json`, `departamentos/`, `celdas/`) lo fija `publicar()` en `scripts/publicar.ts`: toda fuente de datos (`scripts/fuentes/`) debe reutilizarlo, no reescribirlo.
- Leaflet solo dentro de `MapView` (importación dinámica). No lo importes en otros componentes.
- La ubicación se lee con `useLocation()` / `useAutoLocate()`. No llames a `navigator.geolocation` directamente.
- TypeScript estricto: sin `any` y sin `@ts-ignore`. Si un `eslint-disable` es inevitable, explica el motivo en un comentario.

## Datos y privacidad

- **La ubicación del usuario no sale del navegador**: no se envía a servidores, analítica ni URL propias. Las distancias se calculan en el cliente. Única excepción: el lugar de "Ver en el mapa" y "Abrir en Waze" (coordenadas del lugar, no del usuario).
- Nunca pongas datos personales en parámetros de URL.
- Mientras los datos sean de ejemplo, los avisos (`SHOW_DATA_NOTICE`) se quedan, y ninguna ficha muestra "verificado".
- Las variables `NEXT_PUBLIC_*` llegan al navegador: ahí no van secretos. Las claves privadas irán en variables sin ese prefijo y solo en código de servidor. Nunca subas `.env`; documenta cada variable nueva en `.env.example` y en el README.
- Sin rastreadores ni scripts de terceros sin aprobarlo antes.
- El formulario de `/registrar` pide solo los datos necesarios, con su consentimiento explícito.

## Flujo de trabajo

- Antes de dar algo por terminado: `npm run lint`, `npm test` y `npm run build` sin errores.
- Si cambia la interfaz, revísala en el navegador a 375 px y a escritorio, en tema claro y oscuro. Las rutas que leen datos se prueban sobre el build (`npm run preview`), que es lo que corre en producción.
- Lógica nueva en `src/lib/`: con test.
- Nunca trabajes directo en `main`: usa una rama por cambio (`feat/…`, `fix/…`, `docs/…`, `estilo/…`).
- Commits en español, en imperativo y cortos ("Agrega modo oscuro con interruptor"). Un cambio lógico por commit.
- Actualiza el `README.md` cuando cambien las rutas, las variables de entorno o los comandos; `docs/arquitectura.md` y `docs/datos.md`, cuando cambien la arquitectura o los datos.
- Si una regla de este archivo choca con lo que se pide, avisa antes de romperla.
