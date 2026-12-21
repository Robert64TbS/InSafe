# Arquitectura de InSafe

Detalle técnico de la interfaz. Los datos se explican en [datos.md](datos.md) y la presentación del proyecto, en el [README](../README.md).

## Carpetas

```
scripts/           Generación de datos y utilidades de build (se ejecutan con npm, no van al navegador)
├─ fuentes/        Lectura de cada fuente real: RENIPRESS, CGBVP, PNP, veterinarias de OSM y registro propio
datos-crudos/      Descargas de las fuentes y listas de revisión (no se versionan)
datos-fuentes/     Datos que sí se versionan: comisarías, registro propio y correcciones
public/datos/      Datos publicados (generados; no se versionan)
src/
├─ app/            Rutas (App Router). layout.tsx monta Header, Footer, BarraInferior y <LocationProvider>
├─ components/     UI. Los que usan ubicación, mapa, datos o estado llevan 'use client'
├─ hooks/          useCarga / useCercanos: carga de datos con estados (cargando, listo, error)
├─ lib/            Lógica pura y tipada: datos, celdas, cercanía, filtros, ids, formato, detalle de ficha
└─ data/content.ts Textos: números, guías, FAQ, departamentos, banderas de entorno
```

## Ubicación (`components/LocationProvider.tsx`)

Contexto global montado en el layout, así que la posición se conserva al navegar entre páginas.

- Estados: `default` (Lima Centro de referencia) → `loading` → `ok` (con precisión en metros) o `denied` (vuelve a Lima o al distrito elegido). `zona`: el usuario eligió su distrito a mano.
- `elegirZona(distrito)` usa el centro del distrito (`distritos.json`) y lo guarda en `localStorage` (`insafe-zona`), solo en el navegador. En la siguiente visita se usa ese distrito y el GPS solo se pide si el permiso ya está dado.
- `useAutoLocate()` pide la ubicación **una sola vez por visita**, y solo en las páginas que la necesitan. Si el permiso ya está denegado no vuelve a preguntar.
- `locate()` fuerza una nueva lectura (botones "Usar / Actualizar mi ubicación").
- `esUbicacionReal(status)`: solo con GPS se muestran minutos a pie y en auto (aprox., con un factor de 1,35 por calles) y el directorio ordena por cercanía.
- `components/EstadoUbicacion.tsx` junta el estado y sus acciones: usar el GPS, elegir distrito, ayuda si el permiso está bloqueado y "Compartir mi ubicación" (coordenadas y distrito más cercano, calculado en el navegador, para dictarlas al 106 o enviarlas).

## Mapa (`components/MapView.tsx`)

Envoltorio de **Leaflet** usado en tres lugares: *Cerca de ti*, mascotas y fichas.

- Leaflet se importa de forma dinámica dentro de un `useEffect`, porque necesita `window`. El mapa se crea una vez y se destruye al desmontar.
- Marcadores `divIcon` numerados y coloreados por tipo (`lib/typeColors.ts`), con nombre accesible; el seleccionado se resalta. Tu ubicación es un círculo que no se puede tocar.
- Los marcadores que se tapan en pantalla (a menos de 30 px) se agrupan en uno ("1–3", `lib/agrupar.ts`) y se recalculan al hacer zoom. Tocar el grupo acerca el mapa; si están en el mismo sitio, muestra la lista para elegir.
- Tocar un marcador abre una **tarjeta** dentro del mapa (también en pantalla completa) con "Llamar", "Ver en el mapa" y "Ver ficha". En pantalla completa hay además un botón para llamar al 106.
- Al resaltar un lugar desde la lista, el mapa se mueve hasta él si quedó fuera de la vista. En escritorio, el mapa de *Cerca de ti* queda fijo al bajar por la lista.
- **Puntos** (`puntos`): el resto de los lugares encontrados, sin número, dibujados en canvas (aguanta miles). Al tocarlos abren una ventana con "Llamar" y "Ver ficha". No entran en el orden de tabulación: con teclado o lector de pantalla se usa la lista.
- **`fitKey`**: el encuadre automático (`fitBounds`) solo se recalcula cuando esta clave cambia (categoría, posición o carga de datos), así el mapa no "salta" al seleccionar un marcador.
- Controles propios: centrar en mi ubicación, ver todos y pantalla completa nativa (se oculta en iPhone, que no la soporta).
- **"Buscar en esta zona"** (`onBuscarZona`): al mover o alejar el mapa a mano aparece el botón; pide las celdas de la zona visible (`cargarEnZona`) y la lista pasa a mostrar los lugares desde el centro del mapa, con la distancia desde ti. Con zoom menor que 11 pide acercar el mapa. "Volver a cerca de mí" regresa al radio de 25 km.
- En pantallas táctiles el mapa se mueve con dos dedos, para no atrapar el scroll de la página. Respeta "reducir movimiento".
- **"Ver en el mapa"** abre Google Maps con el lugar marcado (`query=lat,lon`, `urlEnMapa`), no la ruta: se ve primero dónde queda, y "Indicaciones" está a un toque. Por coordenadas y no por nombre, para no caer en otro local parecido. La ficha ofrece también Waze (`wazeUrl`). **"Llamar"** usa `tel:`.

## Uso sin conexión (`public/sw.js`)

`app/manifest.ts` permite instalar InSafe como app (íconos en `public/iconos/`). `components/RegistrarSW.tsx` registra el service worker solo en producción:

- páginas y `/datos`: primero la red; sin conexión, la copia guardada. Si una página no está guardada, muestra los números 106, 116 y 105;
- `/_next/static`: primero la copia (los nombres llevan hash);
- teselas y otros dominios: no se tocan.

Para publicar un cambio en el propio service worker, sube `VERSION` en `public/sw.js`.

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
    H --> R["/registrar (apagado por defecto)"]
    C -->|"pestañas por tipo<br/>tocar marcador ↔ fila"| C
    C --> F["/institucion?id=…"]
    M --> F
    D -->|"filtros en la URL<br/>búsqueda sin tildes · paginación"| D
    D --> F
    F -->|"También cerca (mismo depto)"| F
    F -->|Reportar un dato incorrecto| RP["/reportar?id=… (apagado por defecto)"]
    F -->|Llamar| TEL["tel:"]
    F -->|Ver en el mapa| GM["Google Maps"]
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
  - Los valores oscuros están en `modernist.css`. En oscuro, las teselas del mapa se atenúan con un filtro CSS.
- **Navegación móvil** (< 720 px):
  - Barra fija abajo (`components/BarraInferior.tsx`) con Cerca, Directorio, Auxilios y «Más».
  - «Más» abre una hoja (diálogo) con Mascotas, las páginas legales, el tema y, si está activo, el registro de instituciones.
  - La cabecera móvil queda solo con el logo y «Llamar 106». En escritorio la navegación sigue en la cabecera.
- Las reglas de diseño (rojo solo para urgencias, bordes, radios, accesibilidad) están en `CLAUDE.md`.
