/*
 * Service worker de InSafe (lo registra components/RegistrarSW.tsx solo en producción).
 * Objetivo: que con mala señal o sin conexión se puedan ver los números de emergencia, primeros
 * auxilios y los lugares ya consultados.
 * - Páginas y /datos: primero la red (datos al día); si falla, la copia guardada.
 * - /_next/static: primero la copia (los nombres llevan hash y no cambian).
 * - Teselas del mapa y otros dominios: no se tocan (las guarda el navegador según el proveedor).
 * Nada sale de aquí: las copias quedan en el teléfono del usuario.
 */
const VERSION = 'insafe-v1';
const PAGINAS = `${VERSION}-paginas`;
const ESTATICOS = `${VERSION}-estaticos`;
const DATOS = `${VERSION}-datos`;
const PRECARGA = ['/', '/primeros-auxilios', '/mascotas', '/manifest.webmanifest'];
const MAX_DATOS = 80;

const SIN_CONEXION = `<!doctype html><html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sin conexión · InSafe</title>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:0;padding:24px;background:#f3f2f2;color:#201e1d}h1{font-size:24px;margin:0 0 8px}a{display:block;margin:12px 0;padding:14px 16px;border-radius:5px;background:#201e1d;color:#f3f2f2;text-decoration:none;font-weight:700;font-size:18px}a.u{background:#ae1800}@media(prefers-color-scheme:dark){body{background:#181716;color:#f3f2f2}a{background:#f3f2f2;color:#181716}a.u{background:#ff563c;color:#181716}}</style></head>
<body><h1>Sin conexión</h1><p>No pudimos cargar esta página. Las llamadas de emergencia funcionan sin internet y sin saldo:</p>
<a class="u" href="tel:106">106 · SAMU, emergencias médicas</a><a href="tel:116">116 · Bomberos</a><a href="tel:105">105 · Policía</a>
<p>Cuando vuelva la señal, recarga la página.</p></body></html>`;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(PAGINAS)
      .then((c) => Promise.allSettled(PRECARGA.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function recortar(nombre, max) {
  const cache = await caches.open(nombre);
  const claves = await cache.keys();
  for (const k of claves.slice(0, Math.max(0, claves.length - max))) await cache.delete(k);
}

async function redPrimero(req, nombre, max) {
  const cache = await caches.open(nombre);
  try {
    const res = await fetch(req);
    if (res.ok) {
      await cache.put(req, res.clone());
      if (max) recortar(nombre, max);
    }
    return res;
  } catch (err) {
    const guardada = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (guardada) return guardada;
    if (req.mode === 'navigate') {
      return new Response(SIN_CONEXION, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    throw err;
  }
}

async function cachePrimero(req) {
  const cache = await caches.open(ESTATICOS);
  const guardada = await cache.match(req);
  if (guardada) return guardada;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/_next/static/')) return e.respondWith(cachePrimero(req));
  if (url.pathname.startsWith('/datos/')) return e.respondWith(redPrimero(req, DATOS, MAX_DATOS));
  if (req.mode === 'navigate') return e.respondWith(redPrimero(req, PAGINAS, 40));
});
