# PLAN DE TOMAS (v2) — They Gave a Spider Caffeine… (lo que se renderizó)

Estado: **v2 renderizada a 60 fps** con la MISMA voz (`voice.mp3`, 54,36 s), los mismos subtítulos alineados y los mismos 34 cortes que la v1. Todo con el kit `Mauricio-New-Plantels` (escena `web`, ver `docs/ESTILO-3D-RICK.md` §12 y §13). Código: `video.js`.

## Qué cambió respecto a la v1 (lo que pediste)
- **60 fps de verdad** (`VIDEO({fps:60})`): cada fotograma es un instante distinto del tiempo y no hay fotogramas duplicados (medido sobre el archivo final: 0 repetidos en 3.162 pares; tabla «Medidas del master» abajo).
- **La araña radiactiva (neón) está EN PANTALLA EN LAS 34 TOMAS**, grande, con halo y un color por droga (cafeína verde ácido, marihuana cian, speed naranja, sedante violeta, LSD dorado; los mismos colores que las placas de la pared del laboratorio). Nueva pose «confundida» (ojos desiguales, «?», gota de sudor).
- **Mauricio sale en 19 de las 34 tomas** (el resto son tomas de la araña a pantalla completa o de la pared de marcos), con gorra «?».
- **Mucho más detalle**: patio de residuos tóxicos (barriles RADIOACTIVE, charcos que pulsan, setas luminosas, valla, silueta de central nuclear con vapor, tuberías que gotean) y laboratorio tóxico (tanques con burbujas, rayas de peligro, estantes, consola, balizas), con luz de color por toma (verde/morado, rojo en los giros, dorado), partículas (esporas, granos de café, pastillas, chispas, vapor) y atmósfera (rayos de luz, bokeh).
- **Referencias**: los vídeos con más vistas de `investigacion/referencias/rick_01..06` (personaje grande en cada plano, dioramas 3D densos y saturados, ángulos bajos, color fuerte, subtítulos palabra a palabra).
- **Bucle perfecto**: la última toma es el fotograma 0 (la diferencia entre el último y el primer fotograma es la de un fotograma de movimiento).

## Reglas que no se negocian (resumen)
- Cámara siempre en movimiento (≥2 claves por toma), 1 toma por frase. Nada de cortar durante un golpe.
- Héroe entero y nítido (`tools/qa.js` = **QA PASS**; `tools/probe.js`: el auto-encuadre solo actúa en las tomas 1 y 3, con la araña sola a pantalla completa, donde mantiene a la araña entera; en ninguna toma con Mauricio), nada entre la lente y el héroe, cámara DENTRO del decorado, fondo distinto toma a toma.
- Mauricio en primera persona (rig `MAU` del kit, gorra con «?»); `calhoun` = científico. Datos por superposiciones. Sin música en el master.
- Cada giro = corte duro + `hit`/`boom` + palabra roja gigante. Las barras del `rank` son ILUSTRATIVAS (solo se enseña lo respaldado: cafeína peor que speed); nada de cifras inventadas.

## Tomas
| # | s (inicio → fin, duración) | dónde | Mauricio | qué se ve | sfx |
|---|---|---|---|---|---|
| 1 | 0,00 → 3,96 (3,96 s) | patio tóxico (verde y morado) | — | **FOTOGRAMA 0:** la araña neón tejiendo una red brillante en el patio tóxico, con granos de café, gotas, vapor y esporas ya en el aire. UNA toma sin cortes de 3,96 s; empujón de zoom en «caffeine». | ding, whoosh |
| 2 | 3,96 → 4,67 (0,71 s) | patio tóxico DORADO | — | «More energy.»: patio dorado, la araña vibra, chispas. | riser |
| 3 | 4,67 → 5,54 (0,87 s) | patio tóxico (verde y morado) | — | «More focus.»: la cara, ojos muy abiertos, fija. | tick |
| 4 | 5,54 → 7,00 (1,46 s) | patio tóxico DORADO | Mauricio | «A better web, right?»: dorado, rueda perfecta, la araña neón grande y feliz; Mauricio con cara de listillo a su lado. | ding |
| 5 | 7,00 → 8,21 (1,21 s) | patio tóxico ROJO | Mauricio | **«Wrong.»**: CORTE DURO al patio rojo, la red dorada se rompe, golpe + boom + destello + temblor, palabra roja gigante (subtítulo) sobre la acción; Mauricio en shock. | boom, hit |
| 6 | 8,21 → 9,81 (1,60 s) | laboratorio tóxico | — | «NASA, nineteen ninety-five.»: el laboratorio tóxico, cartel + contador de año, empuje de cámara; cuatro arañas neón en la pared (la pared va alta para que el subtítulo quede libre). | tick, whoosh |
| 7 | 9,81 → 11,61 (1,80 s) | laboratorio tóxico | — | «They wanted a cheap toxin test.»: dinero + calavera + vial alrededor de una vitrina iluminada con la araña. | pop |
| 8 | 11,61 → 14,22 (2,61 s) | patio tóxico (verde y morado) | — | «The more toxic the drug, the more broken the web.»: la red se rompe mientras se llena el medidor de toxicidad; la araña se confunde. | riser, twang |
| 9 | 14,22 → 15,43 (1,21 s) | laboratorio tóxico | Mauricio | «Their lab called me.»: Mauricio con el teléfono sonando; una vitrina con la araña a su lado. | ring |
| 10 | 15,43 → 16,72 (1,29 s) | laboratorio tóxico | Mauricio | «I stepped inside.»: plano abierto, Mauricio entra por la izquierda, una vitrina con la araña a la derecha. | whoosh |
| 11 | 16,72 → 17,76 (1,04 s) | laboratorio tóxico | — | «Four drugs.»: cuatro viales aparecen en fila bajo la araña de pruebas. | pop |
| 12 | 17,76 → 19,17 (1,41 s) | laboratorio tóxico | — | **REVELACIÓN «Four ruined webs.»**: toda la pared en los dos tercios superiores (el subtítulo queda libre), una araña neón en cada red arruinada, contador gigante 4. | hit, riser |
| 13 | 19,17 → 19,92 (0,75 s) | laboratorio tóxico | Mauricio | «How bad?»: Mauricio cerca, preocupado, con una red arruinada y su araña detrás. | riser |
| 14 | 19,92 → 21,78 (1,86 s) | patio tóxico (verde y morado) | Mauricio | «She spins a perfect wheel.»: la red perfecta arriba, la araña grande y feliz, Mauricio mirando hacia arriba con asombro. | ding |
| 15 | 21,78 → 23,79 (2,01 s) | patio tóxico (verde y morado) | Mauricio | «On marijuana, she quit halfway.»: media red, una araña cian bosteza y se aleja; Mauricio se encoge de hombros. | squeak |
| 16 | 23,79 → 26,01 (2,22 s) | patio tóxico DORADO | Mauricio | «On speed, she left giant holes.»: una araña naranja vibra en una red llena de agujeros, pastillas; Mauricio señala. | pop |
| 17 | 26,01 → 27,96 (1,95 s) | patio tóxico (verde y morado) | Mauricio | «On a sedative, she fell asleep!»: pocos hilos, una araña violeta dormida, zzz; Mauricio se ríe. | snore |
| 18 | 27,96 → 29,99 (2,03 s) | laboratorio tóxico | Mauricio | **P1** «But was caffeine worse than speed?»: el ranking con «?», Mauricio pensando y las dos arañas rivales. | riser |
| 19 | 29,99 → 32,26 (2,27 s) | patio tóxico ROJO | Mauricio | **«Yes!»**: CORTE DURO, patio rojo, la red de cafeína en ruinas, golpe + destello, sello WORST; la palabra gigante queda sobre la acción. | boom, hit, stamp |
| 20 | 32,26 → 34,03 (1,77 s) | laboratorio tóxico | — | «just a few random threads.»: primer plano del marco CAFFEINE, su araña confundida entre el enredo (los otros tres marcos solo asoman por los bordes). | twang |
| 21 | 34,03 → 35,56 (1,53 s) | laboratorio tóxico | Mauricio | **P2** «So why drug a spider?»: Mauricio perplejo con un cuentagotas; la vitrina de la araña detrás. | riser |
| 22 | 35,56 → 36,90 (1,34 s) | laboratorio 1948 (sepia) | — | «Nineteen forty-eight.»: el laboratorio de 1948, reloj, contador de año, la araña en su marco. | tick |
| 23 | 36,90 → 39,23 (2,33 s) | laboratorio 1948 (sepia) | científico | «Peter Witt wanted spiders to weave by day.»: el científico, el reloj marca las 4 AM, la araña sobre su red. | tick |
| 24 | 39,23 → 40,23 (1,00 s) | laboratorio 1948 (sepia) | científico | «It failed.»: sello FAILED, la red arruinada, la araña mareada. | hit, stamp |
| 25 | 40,23 → 41,23 (1,00 s) | laboratorio tóxico de noche | Mauricio | «I went back.»: el laboratorio de noche (solo brillan los tanques), Mauricio vuelve por la derecha, la araña cansada en su vitrina. | wind |
| 26 | 41,23 → 42,17 (0,94 s) | laboratorio tóxico de noche | — | **«Silence.»**: el laboratorio de noche, lento, SIN efectos de sonido; la araña cansada sola en su vitrina. | — |
| 27 | 42,17 → 43,47 (1,30 s) | patio tóxico (verde y morado) | — | «She kept trying.»: la araña teje sola, cansada (cámara que la sigue). | tick |
| 28 | 43,47 → 44,80 (1,33 s) | laboratorio tóxico | Mauricio | **P3** «Did any drug help her?»: los cuatro viales + Mauricio pensando, la vitrina de la araña arriba. | riser |
| 29 | 44,80 → 45,41 (0,61 s) | patio tóxico DORADO | Mauricio | **«Yes!»**: CORTE DURO, destello dorado, la araña eufórica, Mauricio celebra (la palabra gigante queda sobre ellos). | ding, hit |
| 30 | 45,41 → 46,75 (1,34 s) | patio tóxico DORADO | Mauricio | «A tiny dose of LSD…»: un cuentagotas sobre la araña dorada, cae una gota; Mauricio mira. | pop |
| 31 | 46,75 → 48,61 (1,86 s) | patio tóxico DORADO | Mauricio | «…made her web more perfect.»: la red se cura y brilla, chispas, Mauricio asombrado. | ding, riser |
| 32 | 48,61 → 50,66 (2,05 s) | patio tóxico (verde y morado) | Mauricio | «Good thing Charlotte never tried espresso.»: la araña vibrando suave, un espresso, granos de café, Mauricio con su café. | buzz |
| 33 | 50,66 → 52,39 (1,73 s) | laboratorio tóxico | Mauricio | «How many coffees did you drink today?»: Mauricio con un café, la araña (ya feliz) detrás. | ding |
| 34 | 52,39 → 54,36 (1,97 s) | patio tóxico (verde y morado) | — | **BUCLE**: EXACTAMENTE el fotograma 0 (misma cámara, red, rumbo de la araña y partículas; `ambClock:-dur` hace que su último fotograma vea t = 0) bajo «Comment below, and like for more!». | — |

Las tres preguntas ancla (por petición del dueño): **s 29 / 35 / 45** → P1 cubre 27,96–29,72 (s 29), P2 cubre 34,03–35,12 (s 35) y P3 43,47–44,58 + «Yes!» 44,80 (s 45).

## Medidas del master (hechas sobre el archivo renderizado, no estimadas)
| qué | resultado |
|---|---|
| Formato | 1080×1920, **60 fps** constantes, 3.262 fotogramas, 54,37 s; H.264 crf 22 (63,97 MB) + AAC 192 kbit/s |
| Cortes | los 33 cortes caen a 0–1 fotograma de lo previsto (el peor, 16,7 ms); ningún fotograma negro (luminancia mínima 61/255); el primer fotograma de cada toma se revisó en una hoja de contacto |
| Suavidad | **0 fotogramas repetidos** en 3.162 pares comparados; diferencia media de posiciones pares/impares 3,318 / 3,311 (un 30 fps duplicado a 60 daría ≈ 0 en uno de los dos grupos); racha más larga de fotogramas idénticos: 0 |
| Bucle | último fotograma frente al fotograma 0: 2,49 (un fotograma de movimiento normal: 2,75) |
| Volumen | −15,1 LUFS integrados (LRA 3,5 LU), pico real −1,4 dBFS. La meta era ≈ −14 LUFS y pico < −1 dBFS: el pico cumple; el volumen queda ~1 LU por debajo de la meta (la v1 midió −15,0) y no se tocó |
| Voz ↔ mezcla | desfase 0,0 ms (correlación cruzada), misma duración (54,315 s) |
| QA / cámara | `tools/qa.js ../arana-cafeina/video.js 0.2` = QA PASS; `tools/probe.js … .3` en las 34 tomas: auto-encuadre activo solo en las tomas 1 y 3 (araña sola) |
| Videos viejos | los fotogramas de `ratones-universo-25` (37) y de `tortuga-estanque-v2` (25) son idénticos byte a byte antes y después de los cambios del kit |
| Render | 1.945 s (≈ 32 min) con 4 workers |
| Archivos | `out/arana-cafeina_preview.mp4` (720×1280, 60 fps, 18,1 MB) va al repo; el master (64 MB) no se sube a git |

Lo que NO se pudo comprobar desde la nube: oír de verdad la mezcla (sincronía percibida y volumen real en el móvil), verla a tamaño de móvil (180×320) y cómo la recomprime YouTube a 60 fps.

## Cómo se reconstruye
1. `cd Mauricio-New-Plantels && node tools/review.js ../arana-cafeina/video.js /tmp/rev` (mirar TODAS las hojas, ≥2 rondas) → `node tools/qa.js ../arana-cafeina/video.js 0.2` (QA PASS) → `node tools/probe.js ../arana-cafeina/video.js .3` (ninguna toma con Mauricio con el auto-encuadre activo; solo las tomas 1 y 3, con la araña sola, lo usan).
2. Render: `node tools/build.js ../arana-cafeina/video.js --workers 4` (3262 fotogramas a 60 fps, en segundo plano).
3. Miniaturas: `_thumb.js` + `thumbs.py` (ver `DESCRIPCION_YOUTUBE.md`).
