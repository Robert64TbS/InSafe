import type { MetadataRoute } from 'next';

// Con output: 'export' el manifiesto se genera una vez en el build (out/manifest.webmanifest).
export const dynamic = 'force-static';

/** Permite instalar InSafe en el celular como una app. Colores = tokens --color-bg y --color-accent. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'InSafe: emergencias cerca de ti',
    short_name: 'InSafe',
    description: 'Hospitales, clínicas, postas, bomberos, comisarías y veterinarias cerca de ti en el Perú, con teléfono y ubicación en el mapa.',
    lang: 'es-PE',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f3f2f2',
    theme_color: '#f3f2f2',
    icons: [
      { src: '/iconos/icono-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/iconos/icono-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/iconos/icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    shortcuts: [
      { name: 'Cerca de ti', url: '/#cerca' },
      { name: 'Primeros auxilios', url: '/primeros-auxilios' }
    ]
  };
}
