# Problemas conocidos en los datos

Problemas encontrados en los datos publicados (`public/datos/`), para revisarlos más adelante.
Cada entrada dice qué pasa, un ejemplo, cuántos casos hay (si se midió) y una idea de cómo resolverlo.
Al resolver uno, márcalo como resuelto con la fecha y el commit, o bórralo.

## Pendientes

### 1. Lugares de provincia ubicados en el centro de Lima

- **Qué pasa:** algunos lugares de otros departamentos tienen coordenadas en Lima Metropolitana. Casi todos
  caen exactamente en la Plaza de Armas de Lima (`-12.046374, -77.0427934`), que parece ser el valor que
  usa la fuente cuando no tiene la ubicación real.
- **Por qué importa:** "Lima Centro" es también la posición por defecto cuando el usuario no comparte su
  ubicación, así que estos lugares salen entre los más cercanos y en el mapa. Alguien en Lima podría
  llamar a un policlínico de Puno.
- **Ejemplos:**
  - `puno-00037824` Policlinico Sanafe (Juliaca, dirección "Huancane"), en `-12.0467, -77.0415`.
  - `ica-00020082` Establecimiento Penitenciario de Ica, en la Plaza de Armas de Lima.
  - `cajamarca-00024529` Policlínico Peruano Cubano (Jaén), en la Plaza de Armas de Lima.
- **Cuántos:** 10 de 11 648 al 22/10/2026 (Ica 3, La Libertad 2, Áncash 1, Cajamarca 1, Huánuco 1,
  Junín 1, Puno 1). Algunos están marcados con `ubicacionAproximada`; otros no (p. ej. `huanuco-00038984`
  Hospital de Llata, en `-11.8223, -77.1200`).
- **Idea:** al publicar (`scripts/publicar.ts` o `lib/renipress.ts`), comprobar que las coordenadas caigan
  dentro del departamento del registro (con un rectángulo por departamento basta). Si no, dejar el lugar
  sin coordenadas: que salga en el directorio pero no en "Cerca de ti" ni en el mapa.

### 2. La marca `ubicacionAproximada` no se usa en la interfaz

- **Qué pasa:** `lib/renipress.ts` marca con `ubicacionAproximada` los lugares cuyas coordenadas se repiten
  en muchos registros (el centro del distrito o de la ciudad, no el lugar real). La interfaz no la mira.
- **Por qué importa:** la distancia, "Cómo llegar" y la posición en el mapa de esos lugares pueden estar
  lejos de la realidad, y nada lo advierte.
- **Cuántos:** 328 de 11 648 al 22/10/2026. La coordenada más repetida (`-5.1782884, -80.6548882`, Piura)
  la comparten 25 lugares.
- **Idea:** en la ficha y en las filas de la lista, mostrar "Ubicación aproximada" junto a la distancia, y
  en el mapa dibujarlos de otra forma (por ejemplo, sin relleno). Valorar si deben quedar fuera de
  "Cerca de ti".

### 3. Nombres y direcciones sin tildes ni formato uniforme

- **Qué pasa:** los nombres vienen tal cual de RENIPRESS: sin tildes ("Policlinico", "Imagenes Medicas"),
  a veces en mayúsculas, y direcciones abreviadas ("1ER 2DO 3ER y 5TO Piso").
- **Por qué importa:** se lee peor y la búsqueda por nombre depende de `normalize()` para no fallar.
- **Idea:** no corregir a mano. Si se hace algo, que sea una normalización conservadora en el script de
  publicación (espacios, mayúsculas sostenidas), sin inventar tildes.
