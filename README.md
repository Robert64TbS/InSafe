# InSafe

Directorio web de servicios de emergencia del Perú. Usa la ubicación del usuario para mostrar hospitales, clínicas, policlínicos, postas médicas, bomberos, comisarías, farmacias y veterinarias cercanas, con su teléfono y cómo llegar.

> Estado: **propuesta de diseño / prototipo navegable**. Los datos de instituciones son de ejemplo.

## Cómo verlo

Abre `Sitio InSafe.dc.html` en un navegador (servido desde un servidor local, por ejemplo `npx serve .`, para que la geolocalización y los mapas funcionen). La navegación entre páginas usa rutas con hash (`#/directorio`, `#/mascotas`, etc.).

## Páginas

| Ruta | Contenido |
| --- | --- |
| `#/` | Inicio: números de emergencia, Cerca de ti (mapa + lista), mascotas, farmacias de turno, cómo funciona, primeros auxilios (4 principales), preguntas frecuentes |
| `#/directorio` | Directorio nacional con búsqueda, filtros (departamento, tipo, 24 h) y paginación |
| `#/institucion/:id` | Ficha de institución: datos, mapa, instituciones cercanas |
| `#/mascotas` | Veterinarias cercanas y guías para mascotas |
| `#/primeros-auxilios` | Listado de guías (personas y mascotas) |
| `#/primeros-auxilios/:slug` | Guía con video, ilustración por paso, cuándo llamar y qué evitar |
| `#/registrar` | Formulario de solicitud de registro de instituciones |
| `#/privacidad` · `#/aviso-legal` | Borradores legales (Ley N.° 29733) |

## Proceso seguido

1. **Idea y alcance**: directorio ciudadano de emergencias para Perú, cercano y tranquilizador, para celular y escritorio.
2. **Propuesta de landing** (`Landing Emergencias.dc.html`): tres direcciones visuales (A Directorio, B Mapa primero, C Póster). Se eligió **A**.
3. **Sitio multipágina** (`Sitio InSafe.dc.html`): se agregaron directorio nacional paginado, fichas, mascotas/veterinarias, formulario de registro, páginas legales y páginas propias para cada guía de primeros auxilios.
4. **Mapa**: Leaflet + teselas de CARTO (sobre datos de OpenStreetMap), gratuito y sin API key. "Cómo llegar" abre Google Maps con la ruta.
5. **Nombre**: InSafe.

## Tecnología

- Diseño en un único archivo Design Component (`.dc.html`), con estilos inline y tokens del sistema de diseño **Modernist** (`_ds/…/styles.css`): Archivo, rojo `#ec3013`, esquinas rectas, reglas de 2 px.
- Mapa: [Leaflet 1.9.4](https://leafletjs.com) + CARTO light.
- Geolocalización: API del navegador; si se niega, usa Lima Centro.

## Siguientes pasos

- [ ] Base de datos real: RENIPRESS (SUSALUD), MINSA, CGBVP, PNP, farmacias (DIGEMID) y veterinarias.
- [ ] Backend para solicitudes de registro y flujo de verificación.
- [ ] Validar números de emergencia (106, 116, 105, 117, 113, 100) con fuentes oficiales.
- [ ] Validar guías de primeros auxilios con un profesional de salud; producir videos e ilustraciones.
- [ ] Revisión legal de Política de privacidad y Aviso legal; completar datos entre corchetes.
- [ ] Modo sin conexión (PWA) para los números de emergencia.
