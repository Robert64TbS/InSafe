# InSafe · frontend (Next.js)

Migración del prototipo `../Sitio InSafe.dc.html` a Next.js (App Router, TypeScript). El HTML original se conserva como referencia de diseño.

## Cómo correrlo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Variables opcionales en `.env.example` (aviso de datos de ejemplo y proveedor de teselas del mapa).

## Rutas

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio (`/#cerca`, `/#auxilios`, `/#faq` son anclas) |
| `/directorio?q=&depto=&tipo=&h24=1&pagina=` | Directorio; los filtros viven en la URL y se resuelven en servidor |
| `/institucion/[id]` | Ficha. `d…` = directorio (estático); `n…` = lugar de ejemplo cercano, se arma en el navegador |
| `/mascotas` | Veterinarias cercanas y guías |
| `/primeros-auxilios`, `/primeros-auxilios/[slug]` | Listado y guías |
| `/registrar` | Formulario (el envío todavía es simulado) |
| `/privacidad`, `/aviso-legal` | Borradores legales |

## Estructura

- `src/data/content.ts`: textos y datos de ejemplo (números, guías, FAQ, departamentos).
- `src/lib/`: directorio generado con semilla, cálculo de cercanía, formato y detalle.
- `src/components/`: UI. `LocationProvider` guarda la ubicación para toda la app; `MapView` encapsula Leaflet.
- `src/app/modernist.css`: tokens del sistema de diseño Modernist. `globals.css` define las clases propias (`.b-*` botones, `.chip`, `.grid-rule`…).
