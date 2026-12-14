# InSafe · frontend (Next.js)

Directorio de emergencias del Perú: hospitales, clínicas, policlínicos, postas, bomberos, comisarías y veterinarias cerca del usuario, con llamada y ruta en un toque, números de emergencia y guías de primeros auxilios. Pensado para celular y sin registro. Proyecto de **bien público**.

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
npm run datos:descargar  # baja el CSV más reciente de RENIPRESS a datos-crudos/ (para DATOS_FUENTE=renipress)
npm run datos:bomberos   # baja las compañías del CGBVP y las estaciones de OSM a datos-crudos/ (para cgbvp)
npm run datos:comisarias # baja las comisarías del MININTER (solo desde el Perú) a datos-fuentes/pnp/; sube ese archivo
npm run datos:veterinarias # baja las veterinarias de OpenStreetMap a datos-crudos/veterinarias/
npm run datos:geocodificar # completa con Nominatim las coordenadas que faltan en datos-fuentes/registro/
npm run datos          # vuelve a generar public/datos/ desde la fuente elegida
```

`npm run build` encadena tres pasos:

1. **`prebuild`:** genera los datos en `public/datos/` desde `DATOS_FUENTE` (ver [Datos](#datos)).
2. **`next build`:** exporta el sitio a `out/`.
3. **`postbuild`:** ajusta los nombres de los archivos de navegación de Next (ver [scripts/ajustar-export.mjs](scripts/ajustar-export.mjs)).

La carpeta `out/` se puede publicar tal cual en cualquier hosting de archivos estáticos (Cloudflare, GitHub Pages, Netlify…).

## Variables de entorno

Las `NEXT_PUBLIC_*` las **incrusta Next en el bundle del navegador al compilar**: ahí no van secretos. Si cambias una, reinicia `npm run dev` o vuelve a hacer `npm run build`.

| Variable | Uso | Por defecto |
| --- | --- | --- |
| `DATOS_FUENTE` | Qué lugares publica `npm run datos`: `ejemplo`, `renipress`, `cgbvp`, `pnp`, `veterinarias` o `registro`, o varias separadas por comas (`renipress,cgbvp,pnp,veterinarias,registro`). Solo la leen los scripts, no llega al navegador | `ejemplo` |
| `NEXT_PUBLIC_TILE_URL` | Plantilla de teselas del mapa (`{z}/{x}/{y}`, opcional `{s}` y `{r}`) | CARTO `voyager` |
| `NEXT_PUBLIC_TILE_ATTRIBUTION` | Texto de atribución en la esquina del mapa | `© OpenStreetMap © CARTO` |
| `NEXT_PUBLIC_AVISO_DATOS` | Muestra el aviso "datos sin verificar" con datos reales. Con datos de ejemplo el aviso sale siempre. Ponla en `false` solo con datos revisados | `true` |
| `NEXT_PUBLIC_REGISTRO_INSTITUCIONES` | Activa el registro de instituciones: el formulario de `/registrar` y sus enlaces en el inicio, el pie y el menú «Más». En `false`, la página solo dice que aún no está disponible | `false` |
| `NEXT_PUBLIC_REPORTE_DATOS` | Activa «Reportar un dato incorrecto»: el enlace de cada ficha, el formulario de `/reportar` y las menciones en la FAQ y en la política de privacidad. En `false`, la página solo dice que aún no está disponible. Déjala así mientras el envío sea simulado | `false` |
| `NEXT_PUBLIC_MEDIA_PLACEHOLDERS` | Muestra los recuadros "video / ilustración en preparación" en las guías | `false` |

## Rutas

Todas las páginas son archivos estáticos. Las que dependen de la URL o de la ubicación leen los datos en el navegador.

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio: números de emergencia, *Cerca de ti* (mapa), mascotas, guías y FAQ (`/#cerca`, `/#auxilios`, `/#faq`) |
| `/directorio?q=&depto=&tipo=&h24=1&pagina=` | Directorio nacional. Los filtros viven en la URL y se aplican en el navegador |
| `/institucion?id=<departamento>-<código>` | Ficha de una institución |
| `/reportar?id=…` | Reportar un dato incorrecto de una ficha (envío simulado). Solo con `NEXT_PUBLIC_REPORTE_DATOS=true`; si no, avisa que aún no está disponible |
| `/mascotas` | Veterinarias cercanas con mapa y guías para mascotas |
| `/primeros-auxilios`, `/primeros-auxilios/[slug]` | Listado y guía paso a paso (qué hacer, cuándo llamar, qué evitar) |
| `/registrar` | Formulario de alta / sugerencia de institución (envío simulado). Solo con `NEXT_PUBLIC_REGISTRO_INSTITUCIONES=true`; si no, avisa que aún no está disponible |
| `/sobre-los-datos` | De dónde sale cada lugar: cifras por tipo y por fuente (de `indice.json`), fecha de cada fuente y límites conocidos |
| `/privacidad`, `/aviso-legal` | Borradores legales |

## Arquitectura

```
scripts/           Generación de datos y utilidades de build (se ejecutan con npm, no van al navegador)
├─ fuentes/        Lectura de cada fuente de datos real (hoy, RENIPRESS)
datos-crudos/      Descargas de las fuentes y listas de revisión (no se versionan)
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
├─ indice.json                    departamentos (con totales), celdas que existen, fecha de generación,
│                                  y cifras por fuente y por tipo (resumenFuentes, resumenTipos)
├─ departamentos/<slug>.json      lugares de un departamento → directorio y fichas
├─ celdas/<fila>_<columna>.json   lugares de una celda de 0,25° (~28 km) → "Cerca de ti"
└─ distritos.json                 punto central de cada ciudad o distrito → elegir zona sin GPS
```

- **"Cerca de ti":** el navegador pide solo las celdas que tocan un radio de 25 km alrededor de la persona (`lib/celdas.ts`). Luego ordena por distancia en el propio teléfono (`lib/cercania.ts`). **La ubicación nunca se envía a ningún servidor.**
- **Directorio:**
  - Con un departamento elegido, se descarga solo su archivo.
  - "Todo el Perú" descarga todos. Con datos reales (decenas de miles de lugares) conviene sumar un índice de búsqueda liviano o [Pagefind](https://pagefind.app).
- **Fichas:** el id `<slug del departamento>-<código>` indica qué archivo leer (`lib/ids.ts`). No hay una página por institución: el plan gratuito de los hostings estáticos limita la cantidad de archivos.
- **Estados:** cargando, error (con reintento y los números de emergencia a la vista), sin conexión y "sin lugares registrados cerca" (`components/EstadoCarga.tsx`).
- **Esquema:** `Place` en `lib/types.ts`. `fuente` indica el origen del dato (`ejemplo`, `renipress`, `osm`, `pnp`, `cgbvp`, `registro`).

**Generación.** [scripts/generar-datos.ts](scripts/generar-datos.ts) carga los lugares de las fuentes que dice `DATOS_FUENTE` (una o varias, separadas por comas), los junta y los pasa a `publicar()` ([scripts/publicar.ts](scripts/publicar.ts)), que fija el formato de arriba. Cada fuente nueva solo tiene que devolver `Place[]`; la interfaz no cambia.

- **`ejemplo`** (por defecto): `lib/directorioEjemplo.ts`, 132 lugares inventados alrededor de 12 capitales, con semilla fija. Lejos de esas capitales, "Cerca de ti" muestra el estado vacío.
- **`renipress`**: hospitales, clínicas, policlínicos y postas reales del [RENIPRESS de SUSALUD](https://www.datosabiertos.gob.pe/dataset/registro-nacional-de-entidades-prestadoras-de-servicios-de-salud-renipress) (CSV mensual, licencia ODC-BY: hay que citar "Fuente: SUSALUD, RENIPRESS").
  1. `npm run datos:descargar` baja el CSV más reciente a `datos-crudos/renipress/` (ignorada por git). Si no hay ninguno, `npm run datos` lo descarga solo: así funciona el build de Vercel, que parte del repo sin esa carpeta.
  2. Con `DATOS_FUENTE=renipress` en `.env`, `npm run datos` (o `dev` / `build`) lo convierte con `lib/renipress.ts`:
     - Solo establecimientos **activos** a los que se puede acudir o llamar en una emergencia, con coordenadas dentro del Perú. Se descartan (`fuera-de-alcance`) consultorios, laboratorios, odontología, ópticas, etc.
     - Tipo según la clasificación: postas → `posta`; centros de salud y policlínicos → `policlinico`; centros con camas, hospitales e institutos públicos → `hospital`; privados → `clinica`; traslado de pacientes y atención prehospitalaria → `ambulancia`.
     - Respaldo con la **categoría del MINSA** (I-1 e I-2 → `posta`, I-3 → `policlinico`, I-4 → `hospital`, II y III → `hospital` o `clinica`). Solo se usa en dos casos, porque los consultorios también tienen categorías I-1 a I-3:
       - la clasificación vacía, en un establecimiento de salud cuyo nombre no indica consultorio, dentista, óptica o laboratorio;
       - los centros médicos especializados de nivel II o III.
     - Las ambulancias no entran en "Todos" de *Cerca de ti*: tienen su pestaña, con la nota de que pueden cobrar y de que el 106 es gratis. Ni la fila ni la ficha muestran "Ver en el mapa".
     - `open24` solo si el horario dice "24 horas": el resto del campo suele ser el horario de consulta, no el de emergencia.
     - Teléfonos normalizados (`lib/telefono.ts`); si ninguno se reconoce, queda vacío.
     - `soloPersonal`: sanidades de las FF. AA., de la PNP y del INPE.
     - `ubicacionAproximada`: 3 o más lugares con las mismas coordenadas (suele ser el centro de la ciudad).
  3. Deja en `datos-crudos/revision/renipress-<fecha>.csv` los lugares para revisar a mano: coordenadas compartidas, sin teléfono o sanidades.
- **`cgbvp`**: compañías de bomberos del CGBVP ([scripts/fuentes/cgbvp.ts](scripts/fuentes/cgbvp.ts), [lib/cgbvp.ts](src/lib/cgbvp.ts)).
  1. `npm run datos:bomberos` descarga a `datos-crudos/cgbvp/bomberos-<fecha>.json`:
     - nombre, dirección y teléfonos de la API del [portal del CGBVP](https://portal.bomberosperu.gob.pe/comandancias-departamentales/) (`/api/Comandancia` y `/api/Compania/{comandancia}`). No está documentada y pide `Referer` y `User-Agent` de navegador; si cambia de forma, el script falla en vez de publicar datos vacíos;
     - las estaciones `amenity=fire_station` del Perú desde Overpass (OpenStreetMap, licencia **ODbL**: el pie de página cita "© colaboradores de OpenStreetMap").
     
     Las dos fuentes fallan a ratos: cada pedido se reintenta 4 veces. Si no hay ninguna descarga, `npm run datos` la hace sola (así funciona el build de Vercel).
  2. La API no trae coordenadas: se toman de OSM uniendo por **número de compañía** ("Roma Nº2" ↔ "Compañía de Bomberos Roma Nº 2"). Si OSM tiene dos estaciones lejanas con el mismo número, desempata el nombre.
  3. El departamento sale de la comandancia, con las excepciones de `DEPARTAMENTO_POR_NUMERO` (compañías de Pasco y Loreto que atienden comandancias vecinas). El id es `<departamento>-b<número>`.
  4. Las compañías sin coordenadas **no se publican**; quedan en `datos-crudos/revision/cgbvp-<fecha>.csv` y en [docs/problemas-datos.md](docs/problemas-datos.md).
  5. `open24` queda en `false`: la API no dice el horario y no se inventa.
- **`pnp`**: comisarías básicas y de Familia ([scripts/fuentes/pnp.ts](scripts/fuentes/pnp.ts), [lib/pnp.ts](src/lib/pnp.ts)).
  1. `npm run datos:comisarias` descarga y guarda una copia reducida en **`datos-fuentes/pnp/comisarias-<fecha>.json`, que sí se sube al repositorio** (borra la anterior). El servidor del MININTER no responde fuera del Perú, así que el build de Vercel no puede descargarlo: solo lee esa copia. **Para actualizar las comisarías, corre el comando desde el Perú y sube el archivo nuevo.** Descarga:
     - las capas 5 ("Comisarías Básicas", 1332) y 7 ("Comisarías Familia", 45) del servicio ArcGIS del MININTER que usa [Ubica tu Comisaría](https://aplicaciones.mininter.gob.pe/ubicatucomisaria/) (`seguridadciudadana.mininter.gob.pe/…/policia_nacional_peru/MapServer`), en páginas de 1000 y en lat/lon. Es la misma base que el reporte de las 1332 comisarías básicas del MININTER. Cita: "MININTER – PNP, Equipo Especial de Gestión del PP 0030" (en el pie de página);
     - las estaciones `amenity=police` del Perú desde Overpass (OSM, ODbL).
  2. Departamento, distrito y coordenadas vienen de la capa. El nombre pasa de "CPNP 21 DE ABRIL" a "Comisaría PNP 21 de Abril". El id es `<departamento>-c<código de comisaría>` (básicas) o `<departamento>-f<código de unidad>` (Familia).
  3. La capa no trae dirección ni teléfono. El teléfono sale de una estación de policía de OSM a menos de 50 m (sin serenazgo, policía municipal ni de turismo); hoy son 83 de 1377. La ficha sin teléfono ofrece el **105**.
  4. Deja en `datos-crudos/revision/pnp-<fecha>.csv` las descartadas y las que no tienen teléfono.

- **`veterinarias`**: veterinarias de OpenStreetMap ([scripts/fuentes/veterinarias.ts](scripts/fuentes/veterinarias.ts), [lib/veterinariasOsm.ts](src/lib/veterinariasOsm.ts)).
  1. `npm run datos:veterinarias` descarga a `datos-crudos/veterinarias/veterinarias-<fecha>.json` los `amenity=veterinary` del Perú desde Overpass (OSM, ODbL), agrupados por departamento (`ISO3166-2`, PE-LMA cuenta como Lima). Si no hay descarga, `npm run datos` la hace sola.
  2. Se publican las que tienen nombre, coordenadas y departamento. `open24` solo con `opening_hours=24/7`. El id es `<departamento>-osm<n|w|r><id de OSM>`.
  3. OSM no tiene todas las veterinarias: mientras el índice no traiga ninguna (`tipos.veterinaria`), la sección Mascotas no promete veterinarias y ofrece buscarlas en Google Maps.

- **`registro`**: lugares cargados a mano en [`datos-fuentes/registro/`](datos-fuentes/registro/) ([scripts/fuentes/registro.ts](scripts/fuentes/registro.ts), [lib/registro.ts](src/lib/registro.ts)), para lo que ninguna fuente pública trae bien. Hoy: [veterinarias 24 h de Lima](datos-fuentes/registro/veterinarias-24h-lima.json).
  1. Cada lugar lleva los campos de `Place` más `estado` (`confirmado`: web oficial y otra fuente coinciden; `oficial`: solo la web oficial; `sin_verificar`), `fuentes` (url, dato y fecha) y `notas`. Los archivos se suben al repositorio: son la única copia.
  2. Se publican los `confirmado` u `oficial` que tienen coordenadas. Las coordenadas se completan con `npm run datos:geocodificar` (Nominatim, un pedido por segundo); si no llega al número de puerta, marca `revisarUbicacion` y el lugar no se publica hasta que revises el punto en el mapa y quites la marca. Nunca las pongas a ojo.
  3. El id es `<departamento>-<código sin guiones>`. `pendientes` y `descartadas` son la lista de trabajo: no se publican hasta pasarlas a `lugares` con su fuente.

**Correcciones manuales.** Después de juntar las fuentes, `npm run datos` aplica [`datos-fuentes/correcciones.json`](datos-fuentes/correcciones.json) (`lib/correcciones.ts`): por id de lugar se puede ocultar un lugar o cambiar su tipo, nombre, `open24`, teléfono o dirección, siempre con un `motivo`. El script avisa de los ids que ya no existen. Úsalo para lo que la fuente tiene mal y no se arregla con una regla general (por ejemplo, un hospital que sí atiende 24 h o un teléfono que ya no contesta).

**Distritos.** `publicar()` también escribe `public/datos/distritos.json`: el punto central (mediana) de los lugares de cada ciudad o distrito, sin los de ubicación aproximada (`lib/distritos.ts`). Sirve para elegir la zona a mano cuando no hay permiso de ubicación y para decir el distrito más cercano sin mandar la ubicación a ningún servidor. El índice trae además `tipos`, la cantidad de lugares de cada tipo.

Cuando un lugar no tiene teléfono, la ficha ofrece el número nacional de su tipo (`numeroAlternativo` en `lib/detail.ts`): 105 para comisarías, 116 para bomberos y 106 para lo demás.

La interfaz todavía no muestra `soloPersonal` ni `ubicacionAproximada`. Mientras los datos no estén revisados, `NEXT_PUBLIC_AVISO_DATOS` se queda en `true`.

Los problemas encontrados en los datos publicados se anotan en [`docs/problemas-datos.md`](docs/problemas-datos.md) para resolverlos después.

**Datos reales en la interfaz.**

- Cada fuente de `scripts/fuentes/` devuelve sus lugares y la fecha de sus datos (`CargaFuente`); `publicar()` guarda en `indice.json` cuántos lugares aporta cada una, cuántos tienen teléfono o atienden 24 horas, y esa fecha. Lo leen `/sobre-los-datos` y la fila «Fuente» de cada ficha.
- `publicar()` guarda en `indice.json` las `fuentes` publicadas. Con eso, `components/AvisoDatos.tsx` elige el texto: "datos de ejemplo" o "datos sin verificar" (textos en `AVISOS_DATOS` de `content.ts`).
- Un lugar sin teléfono muestra "Sin teléfono registrado" en vez del botón de llamar. Su ficha ofrece "Llamar 106".
- La ficha solo muestra datos que trae la fuente: ya no hay seguros ni servicios fijos por tipo.
- En *Cerca de ti*, el mapa muestra los mismos lugares que la lista: 5, o hasta 30 al expandirla. Para ver más, se va al directorio.

### Actualización mensual de los datos

Los datos solo cambian con un deploy nuevo, porque se descargan durante el build. [`.github/workflows/actualizar-datos.yml`](.github/workflows/actualizar-datos.yml) lo pide a Vercel el **día 5 de cada mes** (SUSALUD publica RENIPRESS a inicios de mes), y también se puede lanzar a mano desde la pestaña *Actions* → *Actualizar datos* → *Run workflow*.

- Configuración, una sola vez:
  1. En Vercel: *Settings → Git → Deploy Hooks*, crea un hook para la rama `main`.
  2. En GitHub: *Settings → Secrets and variables → Actions*, guarda su URL como secreto `VERCEL_DEPLOY_HOOK`. La URL permite lanzar deploys: no la pongas en el código ni en `.env`.
- Se actualizan las fuentes que el build descarga solo: RENIPRESS, bomberos y veterinarias. Si una fuente falla, el build falla y sigue publicada la versión anterior.
- **No se actualizan solas:**
  - las comisarías: corre `npm run datos:comisarias` desde el Perú y sube el archivo. Cada 3 a 6 meses basta;
  - el registro de InSafe, que se edita a mano.

### Ubicación (`components/LocationProvider.tsx`)

Contexto global montado en el layout, así que la posición se conserva al navegar entre páginas.

- Estados: `default` (Lima Centro de referencia) → `loading` → `ok` (con precisión en metros) o `denied` (vuelve a Lima o al distrito elegido). `zona`: el usuario eligió su distrito a mano.
- `elegirZona(distrito)` usa el centro del distrito (`distritos.json`) y lo guarda en `localStorage` (`insafe-zona`), solo en el navegador. En la siguiente visita se usa ese distrito y el GPS solo se pide si el permiso ya está dado.
- `useAutoLocate()` pide la ubicación **una sola vez por visita**, y solo en las páginas que la necesitan. Si el permiso ya está denegado no vuelve a preguntar.
- `locate()` fuerza una nueva lectura (botones "Usar / Actualizar mi ubicación").
- `esUbicacionReal(status)`: solo con GPS se muestran minutos a pie y en auto (aprox., con un factor de 1,35 por calles) y el directorio ordena por cercanía.
- `components/EstadoUbicacion.tsx` junta el estado y sus acciones: usar el GPS, elegir distrito, ayuda si el permiso está bloqueado y "Compartir mi ubicación" (coordenadas y distrito más cercano, calculado en el navegador, para dictarlas al 106 o enviarlas).

### Mapa (`components/MapView.tsx`)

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

### Uso sin conexión (`public/sw.js`)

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
    H --> R["/registrar"]
    C -->|"pestañas por tipo<br/>tocar marcador ↔ fila"| C
    C --> F["/institucion?id=…"]
    M --> F
    D -->|"filtros en la URL<br/>búsqueda sin tildes · paginación"| D
    D --> F
    F -->|"También cerca (mismo depto)"| F
    F -->|Reportar un dato incorrecto| RP["/reportar?id=…"]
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
