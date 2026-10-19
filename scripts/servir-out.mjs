// Sirve la carpeta out/ (el sitio exportado) como lo haría un hosting estático:
// /directorio → directorio.html, rutas inexistentes → 404.html. Solo para probar en local.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const RAIZ = resolve('out');
const PUERTO = Number(process.env.PORT) || 4173;
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
};

if (!existsSync(RAIZ)) {
  console.error('No existe out/. Ejecuta primero: npm run build');
  process.exit(1);
}

const esArchivo = (ruta) => existsSync(ruta) && statSync(ruta).isFile();

function buscar(urlPath) {
  const limpia = normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, '');
  const base = join(RAIZ, limpia);
  if (!base.startsWith(RAIZ)) return null; // nada fuera de out/
  for (const candidato of [base, base + '.html', join(base, 'index.html')]) {
    if (esArchivo(candidato)) return candidato;
  }
  return null;
}

createServer((req, res) => {
  const ruta = buscar(new URL(req.url ?? '/', 'http://localhost').pathname);
  const archivo = ruta ?? join(RAIZ, '404.html');
  res.writeHead(ruta ? 200 : 404, { 'Content-Type': TIPOS[extname(archivo)] ?? 'application/octet-stream' });
  createReadStream(archivo).pipe(res);
}).listen(PUERTO, () => console.log(`Sitio estático en http://localhost:${PUERTO}`));
