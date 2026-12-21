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

### 3. Compañías de bomberos sin coordenadas (no se publican)

- **Qué pasa:** la API del CGBVP no trae coordenadas; se toman de OpenStreetMap uniendo por número de
  compañía (`scripts/fuentes/cgbvp.ts`). Las que no tienen en OSM una estación con su número no se publican,
  así que no salen ni en el directorio ni en el mapa.
- **Cuántas:** 44 de 247 al 22/10/2026 (se publican 203). La lista completa, con dirección y teléfono, la
  regenera `npm run datos` en `datos-crudos/revision/cgbvp-<fecha>.csv`.
- **Idea:**
  - Agregar el número a las estaciones que ya están en OSM sin él. Al menos estas parecen ser las
    mismas: "Estacion de Bomberos Nauta" (175), "Compañía de Bomberos, SALVADORA REQUENA 196" (196) y
    "Bomberos Villa Rica" (204). Editar OSM es lo mejor: lo aprovecha cualquiera.
  - Para las demás, ubicarlas con la dirección (varias no la tienen) o pedir las coordenadas al CGBVP.
  - Mientras tanto, se podrían publicar en el directorio sin mapa, pero `Place` exige coordenadas: habría
    que hacerlas opcionales en toda la app.

| N.° | Compañía | Comandancia | Dirección | Teléfonos |
| --- | --- | --- | --- | --- |
| 240 | La Unión | Piura | — | — |
| 245 | Nuevo Chao | La Libertad | Av. Las Flores S/N Centro Poblado Nuevo Chao | — |
| 235 | Virgen del Tránsito | Ica | — | — |
| 187 | Cap. Rafael Glave Chávez | Arequipa | Calle Alto de la Alianza N° 503. Miraflores | (054) 498430 |
| 213 | Cerro Verde | Arequipa | Asociación de vivienda los Rosales Mz A lote 3-4 Cerro Verde | — |
| 241 | Jacobo Hunter | Arequipa | — | — |
| 217 | La Yarada Los Palos | Tacna | Distrito de La Yarada Los Palos, provincia de Tacna | — |
| 226 | Ilabaya | Tacna | — | — |
| 95 | Echarati Teniente Carlos Vidal Bergeot | Cusco | Concejo Distrital de Echarati | 084-282673 |
| 109 | Urcos | Cusco | Urb. Tambillo s/n | 084-307105 |
| 122 | Calca | Cusco | Av. San Martín S/N | 084-202312 |
| 126 | Espinar | Cusco | Jr. Cusco No. 703 | 084-301041 |
| 132 | Paucartambo | Cusco | Prolog. Av. Enrique Yabar s/n | 084-250349 |
| 208 | Kimbiri | Cusco | Av. Circunvalación con Calle Proyectada N° 03, Kimbiri, La Convención | — |
| 243 | Salvadora Pichari - VRAEM | Cusco | Av. Andrés Avelino Cáceres Nº 1272 | — |
| 210 | Santa Rosa de Sacco – La Oroya | Junín Centro | Carretera Central 493 La Oroya | (064) 392929 |
| 231 | Heroica Concepción | Junín Centro | Av. Leopoldo Pando S/N - Concepción | (064) 404122 |
| 93 | San Juan Bautista | Loreto | Calle San Pedro y San Pablo S/N | 065-532-735 |
| 94 | San Antonio | Loreto | Av. Grau N°1620 | 930544580 |
| 175 | Nauta | Loreto | Calle Tacna 702 | 065-411213 |
| 196 | Salvadora Requena | Loreto | Prolongación San Antonio S/N | 065-412802 |
| 229 | Salvadora Contamana | Loreto | Carretera Contamana - Aguas Calientes Km 0 | — |
| 242 | Salvadora San Lorenzo | Loreto | Calle Tacna Mz 71, Lt 2 | — |
| 54 | San Ramón | Junín Oriente | Jr. Chanchamayo 294 - Ciudad de San Ramón | 064-331333 |
| 197 | María Parado de Bellido - Unión Perené | Junín Oriente | Ca. Simón Bolívar S/N - CMP María Parado de Bellido | — |
| 203 | San Martín de Pangoa - VRAEM | Junín Oriente | Av. España S/N - San Martín de Pangoa - Satipo | — |
| 204 | Villa Rica | Junín Oriente (en Pasco) | Av. Capitán Soto y Prolongación Jr. Pozuzo, Villa Rica - Oxapampa | 063-337301 |
| 141 | Laberinto | Madre de Dios | Calle Colorado y Amigos | — |
| 228 | Iberia | Madre de Dios | — | — |
| 85 | Salvadora Yurimaguas | San Martín (en Loreto) | Calle 28 de Julio No. 820 | 065-351783 |
| 113 | Teniente Eleazar Blanco | San Martín | Jr. Augusto B. Leguía 1era Cdra. Bellavista | 042-544399 |
| 219 | Tnte. CBP Alonso Salas Chanduvi | San Martín | Jr. Esteban Delgado cruce c/ Sara Anita - Tocache | — |
| 167 | Chalhuanca | Apurímac | Plaza Simón Bolívar s/n - Chalhuanca | — |
| 246 | Anco Huallo | Apurímac | — | — |
| 212 | Macusani | Puno | Av. González Prada S/N - Barrio Jorge Chávez - Macusani | — |
| 239 | Azángaro | Puno | Jr. Lima N° 1075 Barrio Cultural Puente - Azángaro | — |
| 238 | Internacional Carumas | Moquegua | Carumas, Mariscal Nieto | — |
| 218 | Salvadora Utcubamba | Amazonas | — | — |
| 244 | Cieneguilla | Lima Sur | — | — |
| 216 | San Jerónimo Sayán | Lima Norte | Pasaje Sánchez Cerro Mz. D Lote 8 - Sayán | — |
| 223 | San Miguel Arcángel | Ayacucho | — | — |
| 234 | Señor de la Ascensión | Ayacucho | Distrito de Puquio | — |
| 237 | Salvadora Virgen de las Nieves | Ayacucho | Distrito de Coracora, provincia de Parinacochas | — |
| 206 | Churcampa | Huancavelica | Calles Ricardo Palma y Real, Barrio de Pumaccasa, Churcampa | — |

### 4. Horario de las compañías de bomberos

- **Qué pasa:** la API del CGBVP no dice si la compañía atiende las 24 horas, así que se publica
  `open24: false` y la ficha dice "Sin horario registrado. Llama antes de ir.", como pide la regla de no
  inventar datos.
- **Por qué importa:** en la práctica las compañías atienden emergencias todo el día (y el 116 siempre),
  y el texto puede confundir.
- **Idea:** confirmarlo con el CGBVP; si es así, marcar `open24: true` en `lib/cgbvp.ts`. Otra opción es
  un texto propio para bomberos ("Para una emergencia, llama al 116").

### 5. Departamento de las compañías de bomberos

- **Qué pasa:** la API no dice el departamento. Se deduce de la comandancia, pero algunas comandancias
  atienden compañías de otro departamento. Las conocidas se corrigen a mano en `DEPARTAMENTO_POR_NUMERO`
  (`lib/cgbvp.ts`): Cosmopolita N.° 17 y Oxapampa N.° 47 → Pasco, Yurimaguas N.° 85 → Loreto, Villa Rica
  N.° 204 → Pasco.
- **Cómo se revisó:** el 22/10/2026 se comparó cada compañía con el establecimiento de RENIPRESS más
  cercano; solo las de Pasco no coincidían.
- **Idea:** repetir esa comparación si el CGBVP agrega compañías, o sacar el departamento de las
  coordenadas con los límites de OSM.

### 6. Establecimientos de RENIPRESS con un departamento que no es el de sus coordenadas

- **Qué pasa:** además del caso 1 (coordenadas por defecto en Lima), hay registros con el departamento mal
  puesto y las coordenadas bien.
- **Ejemplos:**
  - "Centro Medico Bracamonte" figura en Lima pero está en Casma (Áncash), a 400 m de la compañía de
    bomberos de Casma.
  - Al cruzar con las comisarías del MININTER (que traen el código INEI del distrito): "Puesto de Salud
    Huacapampa" figura en Lambayeque y está junto a la comisaría de Huacapampa (Cajamarca); "Dr. Soriano"
    figura en La Libertad y está junto a la comisaría Conde de la Vega (Lima); "Nuevo Chirimoto" figura en
    Amazonas y está junto a la comisaría de Nuevo Chirimoto (San Martín, en el límite entre ambos).
- **Idea:** la misma comprobación por departamento del caso 1 los encontraría.

### 7. Comisarías sin teléfono ni dirección

- **Qué pasa:** la capa del MININTER (`scripts/fuentes/pnp.ts`) trae nombre, distrito y coordenadas de las
  1332 comisarías básicas y las 45 de Familia, pero no dirección ni teléfono. El teléfono se toma de una
  estación de policía de OpenStreetMap a menos de 50 m, cuando la hay.
- **Cuántas:** al 22/10/2026 se publican 1377; solo 83 tienen teléfono y ninguna tiene dirección. La lista
  de las que no tienen teléfono la regenera `npm run datos` en `datos-crudos/revision/pnp-<fecha>.csv`.
- **Mientras tanto:** la ficha dice "Sin dirección registrada" y ofrece llamar al 105 (Central de
  emergencias de la PNP).
- **Idea:** pedir al MININTER el directorio telefónico de comisarías (hay prontuarios de la PNP que
  circulan en PDF y Excel, pero no en una fuente oficial reutilizable), o agregar los teléfonos a OSM.

### 8. Horario de las comisarías

- Igual que con los bomberos (punto 4): la fuente no dice el horario, así que se publica `open24: false`.
  En la práctica, las comisarías básicas atienden las 24 horas. Si se confirma, marcarlo en `lib/pnp.ts`.

### 9. Nombres y direcciones sin tildes ni formato uniforme

- **Qué pasa:** los nombres vienen tal cual de RENIPRESS: sin tildes ("Policlinico", "Imagenes Medicas"),
  a veces en mayúsculas, y direcciones abreviadas ("1ER 2DO 3ER y 5TO Piso"). En el CGBVP pasa lo mismo
  con varias compañías nuevas ("SANTA MARIA DE HUACHIPA", "EL TAMBO"). El MININTER publica todo en
  mayúsculas y sin tildes: `lib/pnp.ts` lo pasa a "Comisaría PNP Mariscal Caceres", sin inventar tildes.
- **Por qué importa:** se lee peor y la búsqueda por nombre depende de `normalize()` para no fallar.
- **Idea:** no corregir a mano. Si se hace algo, que sea una normalización conservadora en el script de
  publicación (espacios, mayúsculas sostenidas), sin inventar tildes.
- **En parte resuelto (14/12/2026):** `lib/renipress.ts` pone tilde solo a palabras que siempre la llevan
  (`CON_TILDE`: Clínica, Policlínico, Médico, Imágenes, Perú, Hipólito, Huánuco…), respeta las siglas
  después de comillas, guiones y paréntesis ("–EsSalud", "(SAMU)") y no toca palabras ambiguas
  que no están en la lista. Faltan direcciones y CGBVP/PNP.

### 10. Lugares que no atienden emergencias

- **Qué pasa:** RENIPRESS clasifica como hospital o instituto algunos lugares a los que no se va en una
  emergencia: Medicina Legal, institutos de imágenes, laboratorios, bancos de sangre.
- **Resuelto (14/12/2026):** `tipoRenipress` los descarta por nombre (`NOMBRE_SIN_EMERGENCIA`). Para casos
  sueltos (un hospital que sí es 24 h, un teléfono que ya no contesta) está
  `datos-fuentes/correcciones.json`; hay que llenarlo a mano con lo que se verifique.

### 11. Veterinarias 24 h del registro manual sin ubicación precisa

- **Qué pasa:** `npm run datos:geocodificar` (14/12/2026) ubicó en Nominatim solo 2 de las 13 veterinarias
  de `datos-fuentes/registro/veterinarias-24h-lima.json`. 7 quedaron con `revisarUbicacion: true` porque
  Nominatim solo llegó a la avenida (rondon, vetivet, heyvetreducto, heyvetelpolo, medvetlince,
  caverosurco, gavetpuentepiedra) y 4 no dieron resultado porque la dirección es una referencia
  (cimevet, gavetcarabayllo, vetfom, aristocatsjl). Solo se publican 2.
- **Ojo:** `lima-vet24gavetlosolivos` se publicó, pero el punto cayó en "BBVA Perú, Av. Carlos Alberto
  Izaguirre": puede ser un edificio vecino y no la clínica (Av. Carlos Izaguirre 1036).
- **Por qué importa:** son justo las que atienden de noche; sin coordenadas no aparecen en "Cerca de ti".
- **Idea:** poner las coordenadas a mano mirando el mapa (o la ficha de Google/OSM del local), quitar
  `revisarUbicacion` y dejar la fuente anotada.

### 12. Lugares sin distrito

- **Qué pasa:** 596 lugares publicados (14/12/2026) tienen `city` vacío: 148 compañías de bomberos del
  CGBVP y 448 veterinarias de OSM. Ejemplo: `amazonas-b97` (Compañía de Bomberos Bagua N.° 97).
- **Ya corregido en la interfaz:** el directorio mostraba ", Lima" con la coma suelta; ahora usa
  `textoUbicacion()` (`lib/detail.ts`) y muestra solo el departamento.
- **Por qué importa:** sin distrito no salen en la lista de distritos para elegir sin GPS ni al buscar
  por distrito.
- **Idea:** completar el distrito desde las coordenadas (cruce con los centroides de `distritos.json`
  o con la capa de límites del INEI) en el script de publicación, sin inventarlo si cae en el borde.

### 13. Veterinarias de OSM sin teléfono ni fecha de revisión

- **Qué pasa:** de las 1028 veterinarias de la descarga de OSM (14/12/2026), solo 112 (11 %) tienen
  teléfono, 90 tienen horario y 16 tienen `check_date`. No hay forma de saber cuáles siguen abiertas.
- **Por qué importa:** en una emergencia, una veterinaria sin teléfono o ya cerrada hace perder tiempo.
- **Descartado:** copiar veterinarias, estrellas u opiniones de Google Maps (sus condiciones lo prohíben,
  y las estrellas no dicen si atiende de noche). Google se queda como enlace de búsqueda.
- **Ideas (pendientes, 14/12/2026):** numerar en Mascotas primero las que tienen teléfono; sumar
  veterinarias verificadas al registro manual (con fuente: llamada o web oficial); en las fichas sin
  teléfono, avisar que pueden haber cerrado y enlazar a Google Maps; más adelante, "avisar que cerró".

### 14. Lugares de Lima con coordenadas en otro distrito

- **Qué pasa:** el caso 1 trata de provincias ubicadas en Lima; también pasa entre distritos de Lima.
- **Ejemplo:** `lima-00017099` Oftalmologos Contreras tiene dirección en San Isidro (Av. Javier Prado Este
  1010) y coordenadas en el Cercado (`-12.04699842, -77.03290322`). Sale como el lugar más cercano a la
  Plaza Mayor.
- **Cuántos:** sin medir (visto el 21/12/2026 al preparar las capturas del README).
- **Idea:** comparar cada lugar con el centro de su distrito (`distritos.json`) y revisar los que queden
  demasiado lejos. La comprobación por departamento del caso 1 no los encuentra.
