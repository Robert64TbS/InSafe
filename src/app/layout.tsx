import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { LocationProvider } from '@/components/LocationProvider';

const archivo = Archivo({ subsets: ['latin'], weight: ['400', '600', '800'], variable: '--font-archivo', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'InSafe · Directorio de emergencias del Perú', template: '%s · InSafe' },
  description:
    'Encuentra hospitales, clínicas, postas, bomberos, comisarías, farmacias y veterinarias cerca de ti en el Perú, con teléfono y cómo llegar.',
  applicationName: 'InSafe',
  openGraph: { siteName: 'InSafe', locale: 'es_PE', type: 'website' }
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

const fontVars = {
  ['--font-heading' as string]: 'var(--font-archivo), system-ui, sans-serif',
  ['--font-body' as string]: 'var(--font-archivo), system-ui, sans-serif'
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es-PE" className={archivo.variable}>
      <body style={fontVars}>
        <LocationProvider>
          <div style={{ minHeight: '100vh' }}>
            <Header />
            <main>{children}</main>
            <Footer />
          </div>
        </LocationProvider>
      </body>
    </html>
  );
}
