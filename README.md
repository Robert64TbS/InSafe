# InSafe · frontend (Next.js)

Directorio de emergencias del Perú: hospitales, clínicas, policlínicos, postas, bomberos, comisarías, farmacias y veterinarias cerca del usuario, con llamada y ruta en un toque, números de emergencia y guías de primeros auxilios. Pensado para celular y sin registro. Proyecto de **bien público**.

Es la migración del prototipo `../Sitio InSafe.dc.html` a Next.js 16 (App Router, React 19, TypeScript). El HTML original se conserva como referencia de diseño.

> **Estado:** sitio 100 % estático, listo para recibir datos reales. Hoy los lugares son **datos de ejemplo** generados por un script, y los formularios de registro y de reporte **no envían nada**. No hay backend todavía.

## Cómo correrlo

```bash
npm install
cp .env.example .env   # y completa los valores
npm run dev            # http://localhost:3000 (genera antes los datos de ejemplo)
npm test               # tests de la lógica (Vitest)
npm run build          # exporta el sitio a out/
npm run preview        # sirve out/ en http://localhost:4173, como lo haría el hosting
```

`npm run build` encadena tres pasos:

1. **`prebuild`:** genera los datos en `public/datos/`.
2. **`next build`:** exporta el sitio a `out/`.
3. **`postbuild`:** ajusta los nombres de los archivos de navegación de Next (ver [scripts/ajustar-export.mjs](scripts/ajustar-export.mjs)).

La carpeta `out/` se puede publicar tal cual en cualquier hosting de archivos estáticos (Cloudflare, GitHub Pages, Netlify…).

## Variables de entorno

Todas son `NEXT_PUBLIC_*`: Next las **incrusta en el bundle del navegador al compilar**. Si cambias una, reinicia `npm run dev` o vuelve a hacer `npm run build`.

| Variable | Uso | Por defecto |
| --- | --- | --- |
| `NEXT_PUBLIC_TILE_URL` | Plantilla de teselas del mapa (`{z}/{x}/{y}`, opcional `{s}` y `{r}`) | CARTO `light_all` |
| `NEXT_PUBLIC_TILE_ATTRIBUTION` | Texto de atribución en la esquina del mapa | `© OpenStreetMap © CARTO` |
| `NEXT_PUBLIC_AVISO_DATOS` | Muestra los avisos "datos de ejemplo". Ponla en `false` solo con datos reales | `true` |
| `NEXT_PUBLIC_MEDIA_PLACEHOLDERS` | Muestra los recuadros "video / ilustración en preparación" en las guías | `false` |

## Rutas

Todas las páginas son archivos estáticos. Las que dependen de la URL o de la ubicación leen los datos en el navegador.

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio: números de emergencia, *Cerca de ti* (mapa), mascotas, farmacias cerca, guías y FAQ (`/#cerca`, `/#auxilios`, `/#faq`) |
| `/directorio?q=&depto=&tipo=&h24=1&pagina=` | Directorio nacional. Los filtros viven en la URL y se aplican en el navegador |
| `/institucion?id=<departamento>-<código>` | Ficha de una institución |
| `/reportar?id=…` | Reportar un dato incorrecto de una ficha (envío simulado) |
| `/mascotas` | Veterinarias cercanas con mapa y guías para mascotas |
| `/primeros-auxilios`, `/primeros-auxilios/[slug]` | Listado y guía paso a paso (qué hacer, cuándo llamar, qué evitar) |
| `/registrar` | Formulario de alta / sugerencia de institución (envío simulado) |
| `/privacidad`, `/aviso-legal` | Borradores legales |

## Arquitectura

```
scripts/           Generación de datos y utilidades de build (se ejecutan con npm, no van al navegador)
public/datos/      Datos publicados (generados; no se versionan)
src/
├─ app/            Rutas (App Router). layout.tsx monta Header, Footer, BarraInferior y <LocationProvider>
├─ components/     UI. Los que usan ubicación, mapa, datos o estado llevan 'use client'
├─ hooks/          useCarga / useCercanos: carga de datos con estados (cargando, listo, error)
├─ lib/            Lógica pura y tipada: datos, celdas, cercanía, filtros, ids, formato, detalle de ficha
└─ data/content.ts Textos: números, guías, FAQ, departamentos, banderas de entorno
```

### Datos

No hay servidor ni base de datos que consultar: los lugares se publican como archivos JSON y el navegador descarga solo lo que necesita.

```
public/datos/
├─ indice.json                    departamentos (con totales), celdas que existen, fecha de generación
├─ departamentos/<slug>.json      lugares de un departamento → directorio y fichas
└─ celdas/<fila>_<columna>.json   lugares de una celda de 0,25° (~28 km) → "Cerca de ti"
```

- **"Cerca de ti":** el navegador pide solo las celdas que tocan un radio de 25 km alrededor de la persona (`lib/celdas.ts`). Luego ordena por distancia en el propio teléfono (`lib/cercania.ts`). **La ubicación nunca se envía a ningún servidor.**
- **Directorio:**
  - Con un departamento elegido, se descarga solo su archivo.
  - "Todo el Perú" descarga todos. Con datos reales (decenas de miles de lugares) conviene sumar un índice de búsqueda liviano o [Pagefind](https://pagefind.app).
- **Fichas:** el id `<slug del departamento>-<código>` indica qué archivo leer (`lib/ids.ts`). No hay una página por institución: el plan gratuito de los hostings estáticos limita la cantidad de archivos.
- **Estados:** cargando, error (con reintento y los números de emergencia a la vista), sin conexión y "sin lugares registrados cerca" (`components/EstadoCarga.tsx`).
- **Esquema:** `Place` en `lib/types.ts`. `fuente` indica el origen del dato (`ejemplo`, `renipress`, `osm`, `pnp`, `cgbvp`, `registro`).

**Datos de ejemplo.** [scripts/generar-datos-ejemplo.ts](scripts/generar-datos-ejemplo.ts) usa `lib/directorioEjemplo.ts`: 132 lugares inventados alrededor de 12 capitales, con semilla fija. Lejos de esas capitales, "Cerca de ti" muestra el estado vacío. **Para conectar datos reales** (Fase 2), el pipeline reemplaza `generarDirectorioEjemplo()` y llama a la misma función `publicar()`; la interfaz no cambia.

### Ubicación (`components/LocationProvider.tsx`)

Contexto global montado en el layout, así que la posición se conserva al navegar entre páginas.

- Estados: `default` (Lima Centro de ejemplo) → `loading` → `ok` (con precisión en metros) o `denied` (vuelve a Lima).
- `useAutoLocate()` pide la ubicación **una sola vez por visita**, y solo en las páginas que la necesitan. Si el permiso ya está denegado no vuelve a preguntar.
- `locate()` fuerza una nueva lectura (botones "Usar / Actualizar mi ubicación").

### Mapa (`components/MapView.tsx`)

Envoltorio de **Leaflet** usado en tres lugares: *Cerca de ti*, mascotas y fichas.

- Leaflet se importa de forma dinámica dentro de un `useEffect`, porque necesita `window`. El mapa se crea una vez y se destruye al desmontar.
- Marcadores `divIcon` numerados y coloreados por tipo (`lib/typeColors.ts`), con nombre accesible; el seleccionado se resalta. "Tú estás aquí" es un círculo.
- **`fitKey`**: el encuadre automático (`fitBounds`) solo se recalcula cuando esta clave cambia (categoría, posición o carga de datos), así el mapa no "salta" al seleccionar un marcador.
- Controles propios: centrar en mi ubicación, ver todos y pantalla completa nativa (se oculta en iPhone, que no la soporta).
- En pantallas táctiles el mapa se mueve con dos dedos, para no atrapar el scroll de la página. Respeta "reducir movimiento".
- **"Cómo llegar"** no usa el mapa: abre Google Maps con `destination=lat,lon` (`routeUrl`). **"Llamar"** usa `tel:`.

**Teselas.** Vienen de `NEXT_PUBLIC_TILE_URL`; hoy, CARTO Basemaps (estilo *Voyager*).

- La URL completa, con su `?key=`, llega a cada navegador. Si la clave es privada, restríngela por dominio en el panel del proveedor.
- Los basemaps públicos de CARTO son gratuitos para uso no comercial, que es el caso de InSafe. Hay que revisar los límites de volumen antes del lanzamiento.

## Flujo de navegación

```mermaid
flowchart TD
    H["/ Inicio"] -->|"Ver lo que hay cerca<br/>(pide ubicación)"| C["#cerca · mapa + lista"]
    H --> D["/directorio"]
    H --> M["/mascotas"]
    H --> PA["/primeros-auxilios"]
    H --> R["/registrar"]
    C -->|"pestañas por tipo<br/>tocar marcador ↔ fila"| C
    C --> F["/institucion?id=…"]
    M --> F
    D -->|"filtros en la URL<br/>búsqueda sin tildes · paginación"| D
    D --> F
    F -->|"También cerca (mismo depto)"| F
    F -->|Reportar un dato incorrecto| RP["/reportar?id=…"]
    F -->|Llamar| TEL["tel:"]
    F -->|Cómo llegar| GM["Google Maps"]
    PA --> G["/primeros-auxilios/[slug]"] -->|"Llamar 106 / veterinarias"| TEL
```

- La cabecera siempre muestra el botón **Llamar 106**. En móvil la navegación es la barra inferior.
- En *Cerca de ti*, al tocar un marcador se resalta su fila y viceversa. La lista muestra 5 resultados y se puede expandir; "Todos" excluye las veterinarias, que tienen su propia sección.

## Estilos

- `src/app/modernist.css`: tokens del sistema de diseño Modernist (colores, tipografía, espaciado).
- `src/app/globals.css`: clases propias (`.b-*` botones, `.chip`, `.grid-rule`, `.map-*`…).
- Tipografía Archivo vía `next/font`.
- **Tema claro/oscuro:**
  - Sigue a `prefers-color-scheme` y se puede forzar con el selector de la cabecera (`components/SelectorTema.tsx`).
  - La preferencia se guarda en `localStorage` (`insafe-tema`), y un script en `<head>` (`lib/tema.ts`) la aplica antes del primer pintado.
  - Los valores oscuros están en `modernist.css`. En oscuro, las teselas del mapa se invierten con un filtro CSS.
- **Navegación móvil** (< 720 px):
  - Barra fija abajo (`components/BarraInferior.tsx`) con Cerca, Directorio, Auxilios y «Más».
  - «Más» abre una hoja (diálogo) con Mascotas, Registrar, páginas legales y el tema.
  - La cabecera móvil queda solo con el logo y «Llamar 106». En escritorio la navegación sigue en la cabecera.
- Las reglas de diseño (rojo solo para urgencias, bordes, radios, accesibilidad) están en `CLAUDE.md`.

## Hoja de ruta

- **Fase 1 (hecha):** frontend estático listo para datos reales.
- **Fase 2:** pipeline de datos en GitHub Actions (fuentes oficiales pedidas por transparencia, OpenStreetMap, registros aprobados) → `public/datos` → despliegue.
- **Fase 3:** backend mínimo para `/registrar` y `/reportar` (Cloudflare Worker + D1 + Turnstile) y moderación con Cloudflare Access.
- **Fase 4:** textos legales definitivos, validación profesional de las guías, `NEXT_PUBLIC_AVISO_DATOS=false` y modo sin conexión (PWA).
