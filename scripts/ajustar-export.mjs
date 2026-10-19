// Después de `next build` (output: 'export').
//
// La exportación de Next 16 guarda los datos de navegación por segmento en carpetas
// (`directorio/__next.directorio/__PAGE__.txt`), pero el navegador los pide con puntos
// (`directorio/__next.directorio.__PAGE__.txt`). En un hosting estático eso da 404 en cada
// precarga: la navegación sigue funcionando (cae al archivo completo), pero con peticiones de más.
// Este paso copia cada archivo a su nombre con puntos. Si Next corrige la diferencia, deja de hacer falta.
import { copyFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const RAIZ = 'out';
let copias = 0;

function recorrer(dir) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (!statSync(ruta).isDirectory()) continue;
    if (nombre === '_next') continue;
    if (nombre.startsWith('__next.')) aplanar(ruta, dir);
    else recorrer(ruta);
  }
}

// out/x/__next.a/b/__PAGE__.txt → out/x/__next.a.b.__PAGE__.txt
function aplanar(carpeta, padre) {
  const pila = [carpeta];
  while (pila.length) {
    const actual = pila.pop();
    for (const nombre of readdirSync(actual)) {
      const ruta = join(actual, nombre);
      if (statSync(ruta).isDirectory()) {
        pila.push(ruta);
        continue;
      }
      const destino = join(padre, relative(padre, ruta).split(sep).join('.'));
      if (!existsSync(destino)) {
        copyFileSync(ruta, destino);
        copias++;
      }
    }
  }
}

if (!existsSync(RAIZ)) {
  console.error('No existe out/: ¿falló next build?');
  process.exit(1);
}
recorrer(RAIZ);
console.log(`Exportación ajustada: ${copias} archivos de navegación con nombre plano.`);
