import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sitio 100 % estático (carpeta out/): se publica gratis en cualquier hosting de archivos.
  // Sin servidor: nada de searchParams en páginas de servidor, rutas dinámicas sin generateStaticParams,
  // Server Actions, cookies ni headers. Ver node_modules/next/dist/docs/01-app/02-guides/static-exports.md.
  output: "export",
};

export default nextConfig;
