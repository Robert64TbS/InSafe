# Contexto del proyecto InSafe

- **Qué es**: directorio web de servicios de emergencia del **Perú** (hospitales, clínicas, policlínicos, postas, bomberos, comisarías, farmacias, veterinarias) que usa la ubicación del usuario para mostrar lo cercano.
- **Idioma**: todo el contenido en español de Perú. Tono cercano y tranquilizador, frases claras.
- **Archivo principal**: `Sitio InSafe.dc.html` (sitio multipágina con rutas hash). `Landing Emergencias.dc.html` es la propuesta inicial con 3 variantes; el usuario eligió la **A (Directorio)**.
- **Sistema de diseño**: Modernist (`_ds/modernist-eca27b03-…/styles.css`). Archivo, acento rojo `#ec3013`, sin esquinas redondeadas, reglas de 2 px, todo alineado a la izquierda. Usar `var(--color-*)`; texto rojo pequeño con `--color-accent-700`.
- **Mapa**: Leaflet + teselas CARTO light (las teselas de tile.openstreetmap.org bloquean el embebido). "Cómo llegar" → Google Maps. No usar Google Maps JS (costo por carga).
- **Datos**: todos de ejemplo. `DIRECTORY` (132 instituciones en 12 departamentos, generadas con semilla) y `SAMPLE` (lugares generados alrededor de la ubicación). Mantener el aviso "datos de ejemplo" (prop `avisoDatos`).
- **Primeros auxilios**: 4 guías principales en Inicio; página `#/primeros-auxilios` con 12 guías (8 personas, 4 mascotas) y página por guía con marcadores de video e ilustraciones. Contenido pendiente de validación profesional.
- **Legal**: borradores de Política de privacidad (Ley N.° 29733) y Aviso legal con datos entre corchetes por completar; requieren revisión de abogado.
- **Pendientes**: ver "Siguientes pasos" en `README.md`.
- **Preferencias del usuario**: respuestas concisas y directas.
