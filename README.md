# InSafe

**Directorio de emergencias del Perú.** Encuentra hospitales, clínicas, policlínicos, postas, ambulancias, bomberos, comisarías y veterinarias cerca de ti, y llama con un toque. Gratis, sin registro y pensado para el celular.

![InSafe en escritorio: mapa con los lugares cercanos y la lista con botones para llamar](docs/capturas/cerca-escritorio.webp)

> [!IMPORTANT]
> InSafe está en **versión de prueba**. Los lugares vienen de registros públicos y **no están verificados uno por uno**: pueden estar desactualizados. En una emergencia en el Perú, llama al **106** (SAMU), **116** (bomberos) o **105** (policía).

## Qué hace

- **Números de emergencia a un toque.** El 106 está siempre visible en la cabecera.
- **Cerca de ti.** Mapa y lista con los lugares a menos de 25 km, del más cercano al más lejano, con filtros por tipo y por atención las 24 horas. Si no quieres compartir tu ubicación, eliges tu distrito.
- **Buscar en esta zona.** Mueve el mapa y busca en otra parte de la ciudad o del país.
- **Directorio nacional.** Búsqueda por nombre o dirección, sin importar las tildes, con filtros por departamento, tipo y 24 horas.
- **Ficha de cada lugar.** Teléfono, dirección, horario si la fuente lo trae, enlaces a Google Maps y Waze, y de dónde salió el dato.
- **Primeros auxilios.** 12 guías paso a paso: 8 para personas y 4 para mascotas.
- **Mascotas.** Veterinarias cercanas en su propio mapa.
- **Compartir mi ubicación.** Muestra tus coordenadas para dictarlas al 106 o enviarlas.
- **Con mala señal.** Se instala como app y guarda lo que ya visitaste. Sin conexión, los números de emergencia siguen a la vista.
- **Tema claro y oscuro**, y uso con teclado y lector de pantalla (objetivo: WCAG 2.1 AA).

## Capturas

| Inicio | Cerca de ti | Directorio | Ficha |
| :---: | :---: | :---: | :---: |
| <img src="docs/capturas/inicio-movil.webp" width="200" alt="Inicio en celular, con los números de emergencia 106, 116, 105 y 117"> | <img src="docs/capturas/cerca-movil.webp" width="200" alt="Mapa en celular con los lugares cercanos numerados y la lista debajo"> | <img src="docs/capturas/directorio-movil.webp" width="200" alt="Directorio en celular y tema oscuro, con filtros por departamento, tipo y 24 horas"> | <img src="docs/capturas/ficha-movil.webp" width="200" alt="Ficha de un hospital en celular, con el botón para llamar, la dirección y el horario"> |

![Directorio nacional en escritorio y tema oscuro](docs/capturas/directorio-escritorio.webp)

Las capturas usan una ubicación simulada.

## De dónde salen los datos

Al 21/12/2026 se publican **13,815 lugares en 25 departamentos**:

| Fuente | Qué aporta | Lugares | Con teléfono |
| --- | --- | ---: | ---: |
| [RENIPRESS (SUSALUD)](https://www.datosabiertos.gob.pe/dataset/registro-nacional-de-entidades-prestadoras-de-servicios-de-salud-renipress) | Hospitales, clínicas, policlínicos, postas y ambulancias | 11,670 | 10,531 |
| MININTER – PNP, PP 0030 | Comisarías básicas y de Familia | 1,377 | 83 |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Veterinarias. También ubica a los bomberos y completa teléfonos de comisarías | 563 | 66 |
| [CGBVP](https://portal.bomberosperu.gob.pe/comandancias-departamentales/) | Compañías de bomberos | 203 | 175 |
| Registro propio | Veterinarias de 24 horas revisadas en su web oficial | 2 | 2 |

Las cifras al día de cada publicación están en la página `/sobre-los-datos` del sitio. Cómo se descarga y convierte cada fuente: [docs/datos.md](docs/datos.md).

**Límites conocidos**

- Casi ninguna comisaría tiene teléfono, porque la fuente no lo publica: la ficha ofrece el 105.
- Algunos lugares tienen mal la ubicación o el departamento en la fuente original.
- Si la fuente no dice el horario, la ficha lo dice; no se inventa.
- Las guías de primeros auxilios son referenciales: todavía no las valida un profesional.

La lista completa está en [docs/problemas-datos.md](docs/problemas-datos.md).

## Privacidad

- **Tu ubicación no se envía a los servidores de InSafe.** El navegador descarga los lugares de tu zona y calcula las distancias en tu propio equipo.
- Para dibujar el mapa, el navegador pide las imágenes de la zona que ves a CARTO, el proveedor del mapa.
- Sin cuentas ni formularios activos.
- El distrito que elijas y el tema se guardan solo en tu navegador.

## Tecnología

Next.js 16 (App Router), React 19, TypeScript y Leaflet. El sitio es una **exportación estática**: no hay servidor ni base de datos, y los lugares se publican como archivos JSON que el navegador descarga por zonas. Detalle en [docs/arquitectura.md](docs/arquitectura.md).

## Cómo correrlo

Necesitas Node.js 22.12 o superior de la rama 22, o Node.js 24, y npm.

```bash
git clone https://github.com/Robert64TbS/InSafe.git
cd InSafe
npm install
cp .env.example .env
npm run dev            # http://localhost:3000
```

Con `.env.example` tal cual verás **datos de ejemplo**, inventados. Para usar los reales, pon esto en tu `.env` y vuelve a correr `npm run dev`; la primera vez descarga las fuentes y necesita internet:

```bash
DATOS_FUENTE=renipress,cgbvp,pnp,veterinarias,registro
```

### Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Genera los datos y abre el sitio en modo desarrollo |
| `npm run build` | Genera los datos y exporta el sitio a `out/` |
| `npm run preview` | Sirve `out/` en http://localhost:4173, como en producción |
| `npm run lint` · `npm test` | Revisa el código y corre los tests |
| `npm run datos` | Vuelve a generar `public/datos/` desde `DATOS_FUENTE` |
| `npm run datos:descargar` | Baja el CSV más reciente de RENIPRESS |
| `npm run datos:bomberos` | Baja las compañías del CGBVP y sus ubicaciones de OSM |
| `npm run datos:comisarias` | Baja las comisarías del MININTER (solo funciona desde el Perú) |
| `npm run datos:veterinarias` | Baja las veterinarias de OpenStreetMap |
| `npm run datos:geocodificar` | Completa con Nominatim las coordenadas que faltan en el registro propio |

La carpeta `out/` se puede publicar en cualquier hosting de archivos estáticos.

### Variables de entorno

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

## Hoja de ruta

- [x] Sitio estático con datos reales de fuentes públicas
- [x] Actualización mensual automática de los datos (excepto comisarías y registro propio)
- [x] Instalable y con soporte sin conexión
- [ ] Verificar los datos y corregir los problemas conocidos
- [ ] Validar las guías de primeros auxilios con un profesional
- [ ] Recibir registros de instituciones y reportes de datos incorrectos (hoy los formularios están apagados porque no envían nada)
- [ ] Textos legales definitivos

## Créditos

- Establecimientos de salud: SUSALUD, RENIPRESS (ODC-BY).
- Comisarías: MININTER – PNP, Equipo Especial de Gestión del PP 0030.
- Bomberos: Cuerpo General de Bomberos Voluntarios del Perú (CGBVP).
- Mapa y datos © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) · Teselas © [CARTO](https://carto.com/attributions).

Los datos conservan la licencia de su fuente. El código todavía no tiene una licencia definida.

Un proyecto de [InsCode](https://inscode.pe).
