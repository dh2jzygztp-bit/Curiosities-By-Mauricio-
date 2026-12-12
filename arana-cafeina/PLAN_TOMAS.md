# PLAN DE TOMAS (v3) — They Gave a Spider Caffeine… (lo que se renderizó)

Estado: **v3 = v2 con el gancho nuevo** (solo cambia el plano 1, 0–3,96 s). Sigue siendo 60 fps con la MISMA voz (`voice.mp3`, 54,36 s), los mismos subtítulos alineados y los mismos 34 cortes. Todo con el kit `Mauricio-New-Plantels` (escena `web`, ver `docs/ESTILO-3D-RICK.md` §12–§14). Código: `video.js` (`_v2.js` = la v2 intacta, solo para comparar).

## Qué cambió en la v3 (solo el gancho)
Motivo: con las estadísticas de YouTube Studio el eslabón más débil era el gancho (la v2 abría con la fórmula de «te lo insinúo» y sin ninguna persona con cara). Cambios, y nada más:
- **Mauricio con cara en el primer segundo**: asoma desde abajo a los 0,4 s (cara centrada, ojos a y≈1150 px, sobre el subtítulo que va en y 1520) y mira a la araña; se agacha a 1,5–1,85 s.
- **Una gota de cafeína cae sobre la araña**: un cuentagotas cuelga sobre ella, la gota ámbar crece (0,26–0,66 s), cae y la alcanza JUSTO en la palabra «caffeine» (0,93 s: el mismo `ding` y el mismo empujón de zoom que la v2, ahora con destello suave, salpicadura y chispas); la araña pasa a modo hiperactivo (ojos muy abiertos, vibra) y la cámara se lanza sobre ella a 1,5–2,25 s.
- **Intacto a propósito**: el FOTOGRAMA 0 (idéntico píxel a píxel a la v2: el bucle apunta a él), la voz, los subtítulos, los 33 cortes, las preguntas de los s 29/35/45 y la última toma (bucle). Los fotogramas 238–3261 del master son una copia bit a bit de la v2 y el audio es el mismo flujo.
- Se renderizó solo el rango 0–237 (`tools/rerender.js`, ≈3 min) y se empalmó en el master (`tools/splice.sh … 0 3.96667 …`; el corte cae en un fotograma clave).

## Qué cambió respecto a la v1 (lo que pediste)
- **60 fps de verdad** (`VIDEO({fps:60})`): cada fotograma es un instante distinto del tiempo y no hay fotogramas duplicados (medido sobre el archivo final: 0 repetidos en 3.162 pares; tabla «Medidas del master» abajo).
- **La araña radiactiva (neón) está EN PANTALLA EN LAS 34 TOMAS**, grande, con halo y un color por droga (cafeína verde ácido, marihuana cian, speed naranja, sedante violeta, LSD dorado; los mismos colores que las placas de la pared del laboratorio). Nueva pose «confundida» (ojos desiguales, «?», gota de sudor).
- **Mauricio sale en 20 de las 34 tomas** (19 en la v2 + el plano 1 de la v3; el resto son tomas de la araña a pantalla completa o de la pared de marcos), con gorra «?».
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
| 1 | 0,00 → 3,96 (3,96 s) | patio tóxico (verde y morado) | Mauricio (0,4 → 1,85 s) | **FOTOGRAMA 0 (idéntico a la v2):** la araña neón tejiendo su red brillante, con granos de café, gotas, vapor y esporas ya en el aire. **v3:** la cámara se abre, Mauricio asoma con cara bajo un cuentagotas, cae una gota ámbar sobre la araña en «caffeine» (destello + chispas + zoom) y la araña se vuelve hiperactiva; Mauricio se agacha y la cámara se lanza sobre ella. UNA toma sin cortes de 3,96 s. | ding, whoosh (los mismos de la v2: el audio no se tocó) |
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

### Medidas de la v3 (sobre el archivo empalmado, no estimadas)
| qué | resultado |
|---|---|
| Formato | 1080×1920, **60 fps** constantes, **3.262 fotogramas** (igual que la v2), 54,37 s; H.264 High, AAC 192 kbit/s; master 67,8 MB (el plano nuevo va a crf 20 y pesa 12,4 MB; los otros 3.024 fotogramas no se recomprimieron) |
| Qué es idéntico a la v2 | los fotogramas 238–3261 (3.024; contando desde 0) son **idénticos bit a bit** (md5 por fotograma) y el audio decodificado tiene el MISMO md5; ninguna decodificación completa da errores |
| Cuadro 0 | los PNG de `video.js` y de `_v2.js` en t = 0 son idénticos (diferencia máxima 0). Decodificados desde los dos masters difieren 2,7 de media solo por el ruido de compresión (cada master se aleja 3,1–3,5 del PNG) |
| Cortes | los 33 cortes caen a 0–16,7 ms de lo previsto (el primero, el empalme de 3,967 s, a +6,7 ms); sin fotogramas negros |
| Suavidad | **0 fotogramas repetidos** en 3.162 pares; diferencia media pares/impares 3,274 / 3,295; racha más larga de idénticos: 0 |
| Bucle | último fotograma frente al fotograma 0: 2,46 (v2: 2,49); un paso normal de un fotograma al inicio es 3,43 |
| Volumen / sincronía | no cambian (mismo audio): −15,1 LUFS, LRA 3,5 LU, pico real −1,4 dBFS; desfase voz↔mezcla 0,0 ms |
| QA del plano | `qa.js` sobre 0–3,96 s = QA PASS (héroe siempre entero); `probe.js`: auto-encuadre activo en 11/40 muestras (v2: 23/40) y nunca con Mauricio en pantalla |
| Kit | los cambios (`dropAt/dropGrow/dropBig` del cuentagotas, `fin` en `fly`) son opt-in: fotogramas de 30,8 / 35,0 / 46,0 / 46,3 / 50,0 s idénticos píxel a píxel entre el kit anterior + `_v2.js` y el kit nuevo + `video.js` |
| Render | 238 fotogramas, 4 workers ≈ 3 min (`tools/rerender.js … 0 238`) |
| Preview | `out/arana-cafeina_preview.mp4` (720×1280, 60 fps, crf 26, AAC 128 kbit/s, 18,5 MB; 3.262 fotogramas) |

Lo que NO se pudo comprobar desde la nube: oír de verdad la mezcla (sincronía percibida y volumen real en el móvil), verla a tamaño de móvil (180×320), cómo la recomprime YouTube a 60 fps y, sobre todo, **si el gancho nuevo mejora la retención**: eso solo lo dicen las estadísticas de YouTube Studio tras publicarlo (comparar el % que ve los primeros 3 s y el «vistos vs. se desliza» con los de la v2).

## Cómo se reconstruye
**Solo el gancho (v3)**: `cd Mauricio-New-Plantels && node tools/rerender.js ../arana-cafeina/video.js 0 238 /tmp/patch.mp4 --workers 4` y `bash tools/splice.sh ../arana-cafeina/out/arana-cafeina.mp4 /tmp/patch.mp4 0 3.96667 /tmp/arana-cafeina_v3.mp4` (el audio sale del master anterior; el corte 3,967 s es un fotograma clave). Para comparar contra la v2: `_v2.js` (renderizar los mismos tiempos con `tools/stills.js … --png`).

**Todo el video**:
1. `cd Mauricio-New-Plantels && node tools/review.js ../arana-cafeina/video.js /tmp/rev` (mirar TODAS las hojas, ≥2 rondas) → `node tools/qa.js ../arana-cafeina/video.js 0.2` (QA PASS) → `node tools/probe.js ../arana-cafeina/video.js .3` (ninguna toma con Mauricio con el auto-encuadre activo; solo las tomas 1 y 3, con la araña sola, lo usan).
2. Render: `node tools/build.js ../arana-cafeina/video.js --workers 4` (3262 fotogramas a 60 fps, en segundo plano).
3. Miniaturas: `_thumb.js` + `thumbs.py` (ver `DESCRIPCION_YOUTUBE.md`).
