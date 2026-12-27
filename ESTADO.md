# Estado del canal y próximos pasos (actualizado 27 dic 2026)

Nota para retomar en una sesión nueva: qué se hizo, dónde está, qué se aprendió y qué falta.
Todo esto está en la rama principal del repositorio (`claude/eloquent-gates-y8wkqp`), que se puso al día con `claude/charming-ptolemy-lnpxa0` el 17 dic 2026.

## Cómo trabajamos

- Responder siempre en español.
- El usuario graba las voces en ElevenLabs (voz Liam) a partir del guion; Claude no cambia ni imita la voz.
- No usar herramientas de vidIQ que cuesten créditos sin preguntar (quedan pocos).
- Cada video: carpeta propia con `video.js`, hecho con `Mauricio-New-Plantels/` (ver `CLAUDE.md`). Las miniaturas se hacen con el arte del propio video (`tools/thumb.js`).
- Antes de renderizar: `node tools/hook.js ../VIDEO/video.js` tiene que decir "Gancho OK".
- **Duración: entre 46 y 51 segundos** (decisión del usuario, 22 dic 2026), como el gato, que es el que mejor funcionó: 81,3 % se quedaron y 80,2 % reproducido. Caben unos 4 problemas con sus arreglos, así que el guion para ElevenLabs tiene que ser más corto que el del periquito (68 s).

## Videos

| Carpeta | Estado | Dónde está lo importante |
|---|---|---|
| `fernandina-tortoise/` | Terminado | `guion.md` |
| `burmese-python/` | Publicado. Curva de retención analizada (61,2 % se quedaron; la gran caída es entre los segundos 4 y 9) | `guion.md`, sección "Resultados: curva de retención" |
| `octopus-mother/` | v3 publicado ("Why this octopus eats her own arms", miniatura del usuario "HER BRAIN KILLS HER"). Métricas de las primeras 3 h anotadas | `guion.md`, sección "Resultados"; `upload.md` |
| `jewel-wasp/` | Publicado con el título "She Walks A Roach Like A Dog Before Burying It Alive" (no el de `upload.md`). 721 vistas el 18 dic. Video de terror, sin música, solo efectos; miniatura del usuario "ZOMBIE ROACH" | `out/jewel-wasp.mp4`, `thumbnail.jpg`, `upload.md`, `guion.md` |
| `toxoplasma-rat/` | v1 publicado el 18 dic ("Why this rat walks straight up to a cat", miniatura del usuario "ZOMBIE RAT"), el primero con las reglas de `RETENCION.md`. A las ~5 h: 537 vistas interesadas, 0:34 de 0:50 (~69 % visto), ~50 % se quedaron para mirar (leído de la barra) | `guion.md`, sección "Resultados"; `upload.md` |
| `goldfish-dunkleosteus/` | **v3 terminado el 19 dic, listo para subir** (`out/goldfish-dunkleosteus_v3_with_music.mp4`, 62,3 s). En la v3, cada arreglo acaba con una pausa de ~0,2 s y el apodo ("…This is its SHIELD"), y el problema siguiente llega enseguida con "but". A mitad del video sale "It already looks half Dunkleosteus" con una barra al 50 %. En 3D, cada parte se pone verde lima mientras cambia (`dunk3d-v3.js`). El tercer arreglo es nuevo: la bisagra del cuello. Lo medido en las referencias está en `FORMATO_CAPAOCULTA.md`, secciones 7–8. Gancho: luz 125, contraste 51, movimiento 34. La v2, de 59,9 s, también está lista: "What if your goldfish had to survive in a prehistoric sea?", formato de `FORMATO_CAPAOCULTA.md`, 4 problemas. La v2 está rehecha en 3D con sombreado de dibujo (`low3d.js`, `dunk3d-art.js`, `dunk3d-scenes.js`) porque el usuario dijo que la v1 no se parecía al estilo de CapaOculta, que el Dunkleosteus no daba miedo y que 25–49 s se sentía vacío. Subtítulos en minúsculas con Baloo 2 (`captionStyle.capa`). Música unos 6 dB bajo la voz, como en las referencias. Gancho: luz 125, contraste 51, movimiento 34 | `upload.md`, `guion.md` (secciones "v2" y "v3"), `out/goldfish-dunkleosteus_v3_with_music.mp4` (v3), `out/goldfish-dunkleosteus_with_music.mp4` (v2) |
| `parakeet-terror-bird/` | **v2 (2D) aprobado por el usuario el 20 dic ("Subirlo así")** (`out/parakeet-terror-bird_v2_with_music.mp4`, 67,2 s). Lleva las 5 casillas de problemas arriba (se encienden en cada problema y se marcan con check en cada apodo) y la canción del propio usuario (`music_user.mp3`) unos 6 dB por debajo de la voz. La v1 en 3D se descartó: el usuario dijo que "no se entendía nada" (gancho confuso en los primeros 6 s, animales irreconocibles). La v2 usa la misma voz y los mismos tiempos, dibujada en 2D plano como el dientes de sable (`terror2d-art.js`, `terror2d-scenes.js`, `gen.js --v2`): gancho simple (el periquito cae y aterriza; el ave del terror ya formada cae a su lado), un protagonista por toma. **v1 terminado el 19 dic, listo para subir** (`out/parakeet-terror-bird_with_music.mp4`, 67,2 s). "What if your parakeet had to survive in prehistoric South America?": 5 problemas y 5 apodos (GROWTH SPURT, STILTS, MEAT HOOK, HATCHET, BONE BREAKER), "You already have sixty percent of your terror bird" con barra al 60 %. Pedidos del usuario: la transformación en naranja (no verde), modelos y ambiente más realistas (periquito frentinaranja de sus fotos; ave del terror marrón con cuello claro y pico gris), barra de progreso más ancha y más arriba (`progressBar: {h: 22, y: 1822}`). En 3D: `terror3d-art.js` (modelos) y `terror3d-scenes.js` (escenas, encuadre automático según el tamaño del ave). Dura 67 s y no 56 s porque Liam lee más despacio (la voz ya va a 1,10×). Gancho: luz 155, contraste 57, movimiento 49 | `upload.md`, `guion.md`, `gen.js` (genera `video.js` desde `words.json`) |
| `gecko-allosaurus/` | **Terminado el 22 dic; el usuario lo está subiendo a YouTube ese mismo día** (`out/gecko-allosaurus_with_music.mp4`, 49,2 s, −14 LUFS). Tema del usuario (Allosaurus); la mascota (gecko) la propuso Claude. Estructura del gato (mascota en casa, algo enorme cae a los 0,75 s, 4 problemas, misma frase final) con lo visual del periquito (casillas, brillo naranja, apodos, música del usuario). Arranque: el gecko muerde la pata del estegosaurio y este ni lo nota; el Allosaurus lo embiste (2,6 s); zoom caótico a la boca en "this" (idea del usuario) y rebobinado VHS. El usuario pidió el arranque un poco más lento: se alargaron dos pausas de la voz (+0,44 s). Gancho: luz 154, contraste 56, movimiento 31. 2D con `allo2d-art.js` y `allo2d-scenes.js` | `upload.md` (título, descripción, render), `thumbnail.jpg`, `gen.js` → `video.js`, `guion.md` |
| `sabertooth-cat/` | v1 publicado el 18 dic hacia las 18:30 (miniatura del usuario "60x BIGGER CAT"). A las ~3,7 h: 629 vistas interesadas, **70,2 % se quedaron para mirar** (el mejor desde el goldfish), 0:35 de 0:50 (~70 % visto). "What if your cat had to hunt bison?": formato de los ejemplos de @CapaOcultaYT (tu animal → en qué se convertiría, problema por problema) para arreglar los segundos 4–9. Empieza con el sonido nuevo `drop` (un bisonte cae en el salón; v2 aprobada por el usuario). Gancho: luz 175, contraste 59, movimiento 28 | `guion.md`, sección "Resultados"; `upload.md` |
| `dog-basilosaurus/` | **Publicado el 27 dic** con la miniatura WRONG DOG; primeras horas: 1.100 vistas, 65 % se quedaron, 0:37 de 0:48,6 (el gato a las 3,7 h: 629, 70,2 %) (`out/dog-basilosaurus_with_music.mp4`, 48,6 s). "What if your dog had to hunt sharks?", tema elegido por el usuario. **Todo en 3D** (pedido del usuario: "lo quiero en 3d solamente"), con motor propio (`toon3d.js` y `basilo3d-*.js` en el kit). El nombre de la forma final va en la primera frase; el giro guardado es que era una ballena. Circulito de progreso (`progressCircle: true`) en vez de la barra. Voz: segunda toma de ElevenLabs. Arranque pedido por el usuario: el perro ya mordiendo al tiburón, con zoom de golpe a los dientes. Comparaciones en un círculo con el perro siempre en pantalla y pañuelo azul (el rojo se parecía demasiado al perro de Capa Oculta). Gancho: luz 153, contraste 53, movimiento 51. Miniatura elegida: "WRONG DOG" (el primer fotograma). Al subirlo, comparar "se quedaron para mirar" con el gecko: cambian a la vez el 3D, el nombre al principio y el circulito | `upload.md` (título, descripción, comentario), `thumbnail.jpg`, `gen.js` → `video.js`, `guion.md` |
| `chicken-quetzalcoatlus/` | **Publicado el 27 dic a las 20:38 UTC** (`zkA_m1ZmkMc`), con la canción de Radiohead puesta en Shorts. Primeros 32 min: 44 vistas, **35 % se quedaron** (dato del usuario; muestra muy pequeña) (`out/chicken-quetzalcoatlus.mp4`, 49,3 s, 3D). Se entrega sin música: el usuario pone la canción desde Shorts. Barra naranja como la del gecko; persecución en los segundos 4–7, donde el gecko perdía gente. Gancho OK: luz 166, contraste 50, movimiento 45 | `upload.md`, `guion.md`, `gen.js`; escenas en `Mauricio-New-Plantels/quetz3d-*.js` |
| `trex-cat/` | **Siguiente video. Guion escrito el 27 dic, a la espera de la voz.** "What if your cat had to hunt a triceratops?" (pedido del usuario: dinosaurios también) | `narration.txt`, `guion.md` |
| `homotherium-cat/` | **Guion escrito el 27 dic, a la espera de la voz; va después de `trex-cat/`.** "What if your cat had to hunt mammoths?" | `narration.txt`, `guion.md` (la receta fija y los datos) |

## Vistas públicas el 22 dic 2026 (leídas de la página del canal, sin gastar créditos)

| Short | Publicado | Vistas | Me gusta |
|---|---|---|---|
| "What if your cat had to hunt bison?" (`sabertooth-cat/`) | 18 dic | **3.715** | ~69 |
| "Why this octopus eats her own arms" (`octopus-mother/`) | 17 dic | 1.465 | ~18 |
| "Why this rat walks straight up to a cat" (`toxoplasma-rat/`) | 18 dic | 1.208 | ~13 |
| "From Parakeet to TERROR BIRD" (`parakeet-terror-bird/` v2) | 20 dic | 1.111 | ~15 |
| "She Walks A Roach Like A Dog Before Burying It Alive" (`jewel-wasp/`) | 17 dic | 1.054 | ~17 |
| "From GOLDFISH to Dunkleosteus" (`goldfish-dunkleosteus/` v3, 3D) | 19 dic | **364** | ~10 |

- **Actualización del 27 dic (página pública):** gato 3.766, **gecko 3.386** (publicado el 22 dic), periquito 1.140, pez dorado 378. Los dos "What if your ___ had to hunt ___?" son los que más suben. Studio del gecko (27 dic): 80,3 % se quedaron, 0:33, 66,6 % visto.
- **Estudio completo (27 dic, `FORMATO_CAPAOCULTA.md`, sección 11):** de nuestros 39 Shorts, los 6 que llegan a 2.000 vistas tratan de la mascota o el cuerpo del espectador. CapaOculta tiene 16.300 suscriptores: pasó de ~5K a ~200K por video al empezar con este formato el 7 de diciembre.
- **Barra de progreso (27 dic, usuario):** la naranja (`progressBar: true`), no la bolita (`progressCircle`).
- El gato (2D, "What if your…" en el título) es el único que pasó claramente la barrera de ~1.000.
- El pez dorado en 3D se quedó muy por debajo.
- El periquito y el pez dorado se subieron con títulos "From X to Y" en lugar del "What if your…" de `upload.md`.
- Datos de Studio vía vidIQ (22 dic, 10 créditos; quedan 14). La API de YouTube va 2–3 días atrasada: del periquito todavía no hay nada (la curva de retención salió vacía) y del pez dorado solo cuenta 49 vistas.
  - Gato: 2.453 vistas contadas, 1.399 vistas interesadas (57 %), 0:38 de media (74,8 % visto), 4 suscriptores.
  - Pez dorado (muestra pequeña): 49 vistas, 28 interesadas (57 %), 0:47 de media (74,9 % visto).
  - Para el periquito, mejor pedir capturas de Studio al usuario: son gratis y están al día.
- **Capturas de Studio del usuario (22 dic):**
  - Gato (0:51): **81,3 % se quedaron para mirar**, 0:40 de media, **80,2 % reproducido**. Cumple la meta del 80 %. La curva empieza en ~145 % (repeticiones), baja a ~95 % hacia los 7 s, se mantiene en ~75 % hasta los 34 s y cae al final.
  - Periquito (1:08): **66,4 % se quedaron para mirar**, 0:48 de media (pasa la meta de 0:45), 70,6 % reproducido. La curva todavía no se dibuja (pocos datos a los 2 días).
  - Diferencia clave: con el periquito, un 15 % más de gente desliza al principio. Su fotograma 0 es solo un pájaro cayendo en el cielo: no hay casa ni mascota ni sorpresa hasta que llega el ave del terror a los 4,2 s. En el gato, el gato está en casa y el bisonte cae al salón a los 0,75 s. Además el periquito dura 17 s más.
  - Para el próximo: la mascota en casa y la sorpresa en el primer segundo; unos 50 s con 4 problemas; 2D plano con casillas; título "What if your…".

## Diagnóstico del canal (27 dic, 40 videos; el usuario pidió "la cruda verdad")

1. **Un solo hit:** *Why Do Goldfish Get HUGE in Lakes?* (43K). En su primera semana dio 112 suscriptores (Studio, 1–7 dic); el canal tiene 110. Los demás casi no han traído.
2. **Mediana ~1.300 vistas.** Lo único que se ha repetido por encima es la fórmula del gato: gato 3,7K (81,3 % se quedaron) y gecko 3,3K (80,3 %). Los dos en 2D, en el salón, con un gigante que cae del techo.
3. **Cada vez que se cambia esa fórmula, baja:** pez en 3D (379 vistas), periquito sin casa (66,4 %), perro en 3D con otro arranque (65 %, primeras horas), gallina en un bosque (35 % a los 32 min). Ojo: son pocos videos y se cambiaron varias cosas a la vez, así que no se sabe cuál pesa más.
4. **El 3D no ha ganado nunca al 2D en este canal.** Tampoco está probado que sea la causa.
5. **La fórmula del gato parece tener techo:** retuvo como el pez dorado (81,3/80,2 % contra 75,4/82 %) y se paró en 3,7K. El pez dorado es verdad, le puede pasar al espectador y tiene una acción pequeña con una consecuencia enorme; la miniatura tuvo 6 % de clics (los demás, ~1 %). Los otros temas de invasión (conejos, caracol, cobras, tortugas) se quedaron en 1,3–2K, así que el tema solo tampoco basta.
6. **Varios al día no perjudica (corregido el 27 dic; lo señaló el usuario).** Antes aquí decía "máximo 1 al día", sin pruebas. El pez dorado (43K) salió el 5 dic con otros 3 videos, y el gato (3,7K) el 18 dic, el mismo día que la rata (1,2K). CapaOculta sube casi 3 al día. Lo que importa es que cada uno siga la receta.
7. **No juzgar en la primera hora:** el gato se quedó parado en 631 vistas la primera noche y 4 días después tenía 3.700.

**Decisión del usuario (27 dic): "Solo fórmula del gato".** Todos los próximos videos copian la receta de `sabertooth-cat/` (2D, salón, gigante que cae a los 0,75 s, "it would turn into this", 4 problemas, historia real, bucle, ~49 s, barra naranja, la música de siempre) y solo cambian el animal, la presa y la historia. Sin serpientes ni tortugas. Se pueden subir 2 o 3 al día. No juzgar antes de 48 h. Lista de temas en `homotherium-cat/guion.md`.

## Reglas aprendidas (las que más pesan)

- **Nuevo (18 dic 2026): `FORMATO_CAPAOCULTA.md`.** Es el formato "¿Y si tu X…?" medido en 3 Shorts de @CapaOcultaYT con 210K–669K vistas. Cambios para el próximo video: el fotograma 0 es el plano final, con rebobinado; cada arreglo crea el problema siguiente, sin casillas; cada arreglo lleva un apodo; lo real va al final, como una historia con personas; y la última frase empalma con la primera. Duración: ahora de 46 a 51 s (ver "Cómo trabajamos"; antes eran unos 60 s). Ellos hacen 85–94 s, pero la estructura larga no nos ha funcionado.

- **Lo más importante ahora: `RETENCION.md` (18 dic 2026).** 29 de 33 Shorts se quedan en la prueba de ~1.000 vistas; solo pasan los que se ven al 80 % o más, y todos los que pasaron tratan de algo del espectador. Ahí están las 18 tácticas del video de Learn By Leo y las 9 reglas nuevas del guion: tema del espectador, antagonista antes del segundo 10, una duda abierta siempre, no contar el final antes del último tercio, escalada hacia el espectador, cambio de música en el giro, más energía en la voz, 48–55 s y de todo en los primeros 30 s.
- **Nuevo (19 dic 2026): el estilo de CapaOculta es 3D con sombreado de dibujo, no 2D plano.** Modelos con dos tonos, contorno, trama en las sombras y niebla azul; cámaras de cine (primeros planos, ángulos bajos, cortes en los golpes). En el kit: `low3d.js` y, como ejemplo completo, `dunk3d-scenes.js`. Su música va unos 5–6 dB por debajo de la voz (medido en sus 3 Shorts); la nuestra iba 10–15 dB por debajo y no se oía.
- Las reglas del estilo ilustrado y los datos reales del canal: `Mauricio-New-Plantels/ESTILO_ILUSTRADO.md`.
- Las 4 reglas que salieron de la curva de la pitón (`burmese-python/guion.md`):
  1. La segunda frase sigue la imagen y la historia del gancho.
  2. Mauricio no aparece antes del segundo 10.
  3. Nunca dos frases seguidas que solo expliquen.
  4. Lo que más retiene va al principio.
- Zoom fuerte en cada tramo donde la gente se va: 4–9, 9–15, 15–22, 22–29, 29–35, 35–42, 42–49 s.
- El último fotograma igual al primero (bucle).
- Barra de progreso naranja y amarilla abajo en todo el video, para que se vea cuánto falta (idea del usuario, 18 dic 2026): `progressBar:true` en el `video.js`.
- Fotograma 0 con luz ≥ 110, contraste ≥ 50 y ya en movimiento (`tools/hook.js`).
- Golpe de sonido en el fotograma 0, como el whoosh de los videos de El Comandante. En `tools/mix.py` existe el sonido `intro` (no se tapa con la voz); para videos de terror hay además fall, buzz, sting, heart, crunch, squish, scrape, kick, creep, night y drone (ver `Mauricio-New-Plantels/README.md`).

## Pendiente

- `dog-basilosaurus/`: el 29 dic, pedir "se quedaron", duración media y curva, y compararlas con el gato.
- `chicken-quetzalcoatlus/`: volver a mirar "se quedaron" a las 24 y 48 h (el gato pasó de 70,2 % a las 3,7 h a 81,3 %). Si sigue bajo, el sospechoso es el arranque: ver `chicken-quetzalcoatlus/guion.md`, "Resultados".
- **3D con Blender para TikTok (idea del usuario, 22 dic):** la prueba de 4,3 s está en `Mauricio-New-Plantels/blender3d/prueba_3d.mp4` (Allosaurus del video del gecko, con la misma voz y música). Falta su visto bueno para rehacer el video del gecko entero en 3D, con la misma duración. Después, tema nuevo. Por arreglar en el modelo: la mancha de la punta del hocico parece una nariz de perro.
- **Regla nueva (27 dic): los segundos 4 a 7 son donde se va la gente**, en el gecko (−28 puntos), la avispa, el pulpo y la pitón. Ahí iba siempre el "problem one" con un dato quieto. En ese hueco, poner acción o peligro (en la gallina, el T. rex la persigue y le tira tres mordiscos). Curva completa en `gecko-allosaurus/guion.md`. El gecko acabó con 80,3 % se quedaron, 0:33 y 66,6 % visto.
- `parakeet-terror-bird/`: se sube la v2 (2D). Cuando el usuario lo suba, anotar las métricas en `guion.md` y compararlas con el pez dorado. Mirar si la gente aguanta los 67 s (el más largo de los recientes) y si la curva cae en la parte real (50,9 s). Lección de la v1: el 3D con muchos cortes y cámaras raras no se entendía; para transformaciones, mejor 2D plano con el animal de perfil y entero.
- `goldfish-dunkleosteus/`: cuando el usuario lo suba, anotar las métricas (vistas, duración promedio, % que se quedaron) en `guion.md` y compararlas con el gato. Metas: 0:45 de duración promedio y 80 % que se quedan. Cuando Studio tenga la curva, mirar si la gente aguanta hasta la parte real (46,95 s en la v3; 43,75 s en la v2) y si se va en la excavación. El 19 dic el usuario decidió subir la v3 tal cual (sin mejorar la escena de 1965). En la v3, mirar si la curva se aplana después de cada "This is its…" y en la barra del 50 % (24 s).
- Cuando el usuario mande la curva de retención del pulpo: analizarla igual que la de la pitón y anotarla en `octopus-mother/guion.md`.
- Avispa, pulpo y pitón: métricas finales y curvas anotadas el 18 dic en `RETENCION.md` (sección "Dónde se va la gente"). Los tres pierden ~30 puntos entre los segundos 4 y 9. El estilo oscuro de terror (avispa) no retuvo mejor: 55,3 % se quedaron, 56,8 % visto.
- `sabertooth-cat/`: cuando Studio la tenga (hasta 2 días), pedir la curva de retención y mirar el tramo de 4 a 9 s, que es lo que este video intenta arreglar. La parte vista (~70 %) no mejoró respecto a la rata: buscar dónde está ahora la caída más grande. Hipótesis: la historia acaba en el segundo 32 (las 4 casillas en ✓) y el video sigue 18 s más; si la curva cae justo ahí, se confirma. Metas del usuario (18 dic): 0:45 de duración promedio y 80 % que se quedan para mirar (ver `RETENCION.md`, sección 7). El sonido de arranque `drop` v2 está aprobado por el usuario y se usa para empezar los videos. Con este arranque, 70,2 % se quedaron.
- `toxoplasma-rat/`: pedir el % exacto de "se quedaron para mirar" y, cuando Studio la tenga (hasta 2 días), la curva de retención. Mirar si la caída grande está en los segundos 0–2 (fotograma 0) o entre el 4 y el 30. Anotarlo en `guion.md` y en `RETENCION.md`.
- `tools/mix.py` ya mezcla dos pistas de música (`--music2`, `--music2-at`, `--music-end`).
