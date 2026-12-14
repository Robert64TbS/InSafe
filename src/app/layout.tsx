import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { BarraInferior } from '@/components/BarraInferior';
import { Footer } from '@/components/Footer';
import { LocationProvider } from '@/components/LocationProvider';
import { RegistrarSW } from '@/components/RegistrarSW';
import { SCRIPT_TEMA } from '@/lib/tema';

const archivo = Archivo({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-archivo', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'InSafe · Directorio de emergencias del Perú', template: '%s · InSafe' },
  description:
    'Encuentra hospitales, clínicas, postas, bomberos, comisarías y veterinarias cerca de ti en el Perú, con teléfono y ubicación en el mapa.',
  applicationName: 'InSafe',
  openGraph: { siteName: 'InSafe', locale: 'es_PE', type: 'website' }
};

// Color de la barra del navegador móvil, igual al fondo de cada tema (--color-bg).
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Necesario para que env(safe-area-inset-*) tenga valor: la barra inferior esquiva la zona del gesto de inicio.
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f2f2' },
    { media: '(prefers-color-scheme: dark)', color: '#181716' }
  ]
};

const fontVars = {
  ['--font-heading' as string]: 'var(--font-archivo), system-ui, sans-serif',
  ['--font-body' as string]: 'var(--font-archivo), system-ui, sans-serif'
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // suppressHydrationWarning: el script de tema puede poner data-theme antes de que React hidrate.
    <html lang="es-PE" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body style={fontVars}>
        <LocationProvider>
          <div style={{ minHeight: '100vh' }}>
            <Header />
            <main>{children}</main>
            <Footer />
            <BarraInferior />
          </div>
        </LocationProvider>
        <RegistrarSW />
      </body>
    </html>
  );
}
