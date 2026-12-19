# Pez dorado → Dunkleosteus (guion, 18 dic 2026)

"If your goldfish had to survive in a prehistoric sea, it would turn into Dunkleosteus."

Es el formato de `FORMATO_CAPAOCULTA.md`, en unos 60 s.

## Por qué este tema

- **El pez dorado es nuestro mejor tema:** el goldfish tuvo 40K vistas y la memoria del goldfish 3,6K. Es la mascota del espectador.
- **Nadie espera el final:** un pez de 10 cm que acaba como un monstruo acorazado de 4 m sin dientes. A @CapaOcultaYT le funcionan los finales que nadie espera (cigüeña → quetzalcoatlus, 669K). Los obvios rinden 10 veces menos (elefante → mamut, 28K). Nuestro gato → dientes de sable era de los obvios.
- **Un dato del espectador en medio:** su pez dorado tampoco tiene dientes en la boca. Los tiene en la garganta.

## Duración: unos 60 s, no 80

El usuario dudó de los 80 s (18 dic): la estructura larga no nos ha funcionado antes. Los 80–94 s solo se apoyan en otro canal, con mucho público. Nuestros datos van con videos de ~55 s: los tres que pasaron la prueba se vieron al ~80 %, y el goldfish hizo 0:43 de 0:55. Con 60 s, la meta de 0:45 es un 75 % visto, como el goldfish.

Por eso son 4 problemas en vez de 6, y la parte real dura unos 10 s.

## Guion para ElevenLabs (voz Liam)

El texto exacto está en `narration.txt`: 206 palabras, unos 65 s en bruto y unos 60 s después de ajustar las pausas.

Si Liam pronuncia mal "Dunkleosteus" (se dice *dunk-ul-OSS-tee-us*), escríbelo así en ElevenLabs: "Dunkel-OSS-tee-us". Los subtítulos se escriben bien de todas formas.

| Segundos (aprox.) | Frase | Qué se ve | Qué duda queda abierta |
|---|---|---|---|
| 0–4,4 | [excited] "If your goldfish had to survive in a prehistoric sea, it would turn into Dunkleosteus." | 0–0,5 s: el último plano (el Dunkleosteus con la boca abierta y el tiburón que se va) con rebobinado ◄◄. Luego el pez dorado cae en el mar prehistórico, en primer plano. En "turn into", el fantasma verde gigante | ¿Cómo un pez de pecera acaba siendo eso? |
| 4,4–13,7 | [playful] "Problem one: your goldfish is ten centimeters, and the sharks here grow to two meters. It's a snack. So it grows forty times longer, up to four meters. Its growth spurt." | Tiburones *Cladoselache* alrededor; "10 CM" frente a "2 M"; el pez crece a saltos dentro del fantasma; "×40" | ¿Y siendo grande, qué? |
| 13,7–22,7 | [dramatic] "But big and slow is easy to bite. It's a pool float in a shark tank. So its head grows a shell of bone, up to five centimeters thick. Its helmet." | Un círculo con un flotador de piscina; los tiburones muerden; placas de hueso que cubren la cabeza; "5 CM" | |
| 22,7–31 | [amazed] "But all that bone is heavy, and it can't chase anything. It's like sprinting in a suit of armor. So it opens its mouth in a fiftieth of a second, sucking prey right in. Its vacuum." | Un círculo con un caballero con armadura que corre; la boca se abre de golpe y el agua arrastra a un pez; "1/50 S" | |
| 31–42,5 | [surprised] "But the fish here wear armor too, and your goldfish has no teeth in its mouth. It's like opening a can with your lips. So its jaw bones turn into blades that sharpen themselves with every bite. Its scissors." | Rayos X de la boca del pez dorado: no hay dientes (los de la garganta, marcados); un círculo con una lata; las mandíbulas se convierten en cuchillas que chocan y brillan | ¿Existió de verdad? |
| 42,5–53 | [curious] "What if I told you this was real? In 1965, a highway dig in Cleveland cut into the rock where it's buried, and a twenty-two-year-old had to save the fossils before the road covered them." | "¿?"; "1965 · CLEVELAND"; excavadoras; un chico que corre con los huesos; el asfalto que avanza | |
| 53–60 | [dramatic] "Now that shark tries a bite... and gives up." [excited] "And so, fix by fix, your goldfish turned into Dunkleosteus." | El tiburón del principio muerde el casco, rebota y se va. Cada arreglo brilla en verde, uno tras otro. Corte al fotograma 0: el mismo plano | Bucle: "If your goldfish…" |

**Cómo sigue la fórmula** (ver `FORMATO_CAPAOCULTA.md`):

- Solo se dice "Problem one". Después, cada arreglo crea el problema siguiente:
  - pequeño → crece
  - grande y lento → casco
  - el casco pesa → aspiradora
  - las presas también llevan armadura y no tiene dientes → tijeras
- Cada arreglo lleva una comparación cotidiana y un número, y acaba en un apodo en mayúsculas: ITS GROWTH SPURT, ITS HELMET, ITS VACUUM, ITS SCISSORS.
- Lo real va en el último cuarto, como una historia con una persona y una carrera contra el tiempo.
- El enemigo del principio vuelve al final y pierde.
- La última frase ("…your goldfish turned into Dunkleosteus") empalma con la primera ("If your goldfish…").

**Etiquetas de voz:** [excited], [playful], [dramatic], [amazed], [surprised], [curious]. Ninguna es [serious] ni [calm] (regla 7 de `RETENCION.md`).

## Los primeros segundos (para las metas de 80 % y 0:45)

- **0–0,5 s:** el último plano del video, el Dunkleosteus en acción. Encima, el rebobinado: ◄◄ y rayas de VHS, con el silbido del `drop`. Así el fotograma 0 enseña lo mejor del video, como en los Shorts de @CapaOcultaYT.
- **0,5–0,75 s:** el pez dorado cae al mar prehistórico (algo que cae, con el silbido).
- **0,75 s:** el golpe del `drop` en el chapuzón. El pez queda **grande y en el centro**, no pequeño en una esquina como el gato.
- **"turn into" (~3 s):** el fantasma verde del Dunkleosteus detrás. Ya no sale de la pantalla.

## Subtítulos y sonido

- **Subtítulos:**
  - 2–4 palabras a la vez, arriba (`captionStyle` sin `one:true`, con `y` cerca de 300), como en sus Shorts.
  - Las palabras del problema van en rojo (`*palabra*`).
  - Los apodos van en mayúsculas grandes: hay que añadir ese estilo al kit.
  - Sin casillas numeradas.
- **Sonido:** `drop` en el fotograma 0, música desde el principio y un cambio de música en "What if I told you this was real?" (táctica 12).

## Escenas y sonido (hecho en la v1, 19 dic)

- **Voz:** la de Liam que mandó el usuario, con las pausas recortadas, 0,15 s de silencio después de "goldfish" para el chapuzón y un 3 % más rápida: 59,9 s. Los tiempos de cada palabra están en `words.json`.
- **Escenas:** 15 escenas en `Mauricio-New-Plantels/dunk-art.js` (`sOpen` … `sRecap`), más `sLoop` y `sThumb`. En `video.js` se reparten en 30 planos. Un solo mar devónico y **un solo pez** (`fish`) que se transforma de verdad: en cada problema cambia una parte del mismo dibujo (largo, placas del casco, boca, cuchillas), siempre grande y en el centro.
- **Fotograma 0:** el último plano (el Dunkleosteus con la boca abierta y el tiburón asustado que se va) con el rebobinado VHS (`FX.vhsRewind`). A los 0,5 s el pez dorado cae al agua y el golpe del `drop` suena en el chapuzón (0,95 s). Prueba del gancho: luz 137, contraste 52, movimiento 66 (el gato: 175 / 59 / 28).
- **El fantasma verde** aparece en "turn into" (~2,8 s) detrás del pez y no sale de la pantalla hasta que el pez lo llena.
- **Comparaciones en círculo:** flotador de piscina, caballero con armadura que corre, lata y labios. Rayos X de la boca: sin dientes, con los de la garganta marcados.
- **Números en pantalla:** 10 CM, 2 M, ×40, 4 M, 5 CM, 1/50 S, 1965, 22.
- **Subtítulos:** 2–4 palabras arriba, con las palabras del problema en rojo. Los apodos (ITS GROWTH SPURT, ITS HELMET, ITS VACUUM, ITS SCISSORS) salen grandes en amarillo, y "Dunkleosteus" en verde las dos veces.
- **Parte real:** fósil en la roca, la obra de la I-71 en Cleveland con excavadora, apisonadora y el chico de 22 años que corre con los huesos.
- **Final:** el tiburón del principio muerde el casco, rebota y huye. Los cuatro arreglos brillan uno tras otro, el pez vuelve a ser dorado un instante y se transforma de golpe. El último fotograma es el plano del fotograma 0 (bucle).
- **Sin Mauricio:** a propósito. El formato de `FORMATO_CAPAOCULTA.md` es un solo mundo con un solo personaje, y la regla 2 (`ESTADO.md`) dice que Mauricio no sale antes del segundo 10.
- **Música:** *Volatile Reaction* (Kevin MacLeod, CC BY 4.0) durante los cuatro problemas, hasta 43,6 s. *Heroic Age* (Kevin MacLeod, CC BY 4.0) entra en "What if I told you this was real?" (43,75 s). Las pistas recortadas están en `music_a.mp3` y `music_b.mp3`; el crédito va en `upload.md`.
- **Nivel de la música:** *Volatile Reaction* sube unos 5 dB desde el segundo 28, así que `music_a.mp3` está igualada (el volumen baja poco a poco ahí). Con 0,34 y 0,36 la música queda unos 12–15 dB por debajo de la voz, como en el gato.

Render:

```bash
cd Mauricio-New-Plantels && node tools/build.js ../goldfish-dunkleosteus/video.js --music ../goldfish-dunkleosteus/music_a.mp3 --music-vol 0.34 --music-end 43.6 --music2 ../goldfish-dunkleosteus/music_b.mp3 --music2-at 43.75 --music2-vol 0.36
```

## v2 (19 dic): rehecho en 3D con el estilo de CapaOculta

El usuario vio la v1 y pidió: el Dunkleosteus no da miedo ni intriga, el medio (25–49 s) se siente lento y vacío, el estilo no se parece al de @CapaOcultaYT y falta música que se oiga. Se mantiene la misma voz (`voice.mp3`), los mismos tiempos de palabra y la misma estructura.

- **Estilo:** sus Shorts no son dibujos planos, son modelos 3D con sombreado de dibujo: dos tonos planos, contorno oscuro fino, puntos de trama en las sombras, niebla azul con la distancia, rocas y esponjas de colores pastel y líneas de luz en el fondo. Para eso se hizo `Mauricio-New-Plantels/low3d.js` (un motor 3D pequeño sobre el canvas) y los peces en 3D de `dunk3d-art.js`. Las escenas están en `dunk3d-scenes.js` (`d3Open` … `d3Loop`, `d3Thumb`).
- **Cámaras de cine:** primeros planos de la mandíbula, ángulos bajos, acercamientos, la boca que viene hacia la cámara, cortes secos en los golpes de la voz, sacudidas y zooms de golpe en cada mordisco, placa o chasquido.
- **Dunkleosteus amenazante:** casco casi negro con placas y juntas marcadas, ojo amarillo pequeño bajo una ceja ósea que baja hacia delante (cara de enfado), boca roja oscura que se abre de golpe y cuchillas de hueso. Siempre visto de tres cuartos o desde abajo, más grande que todo lo demás.
- **El medio, con más acción:** se hunde y golpea el fondo con una nube de arena (24,5 s); un banco de peces pasa rápido delante (24,8 s); chasquido de la boca con destello y cronómetro "1/50 S"; vista lateral con las presas absorbidas y líneas de corriente; peces acorazados que brillan y un CLANK; primer plano de las cuchillas que brillan en verde, cuatro mordiscos con chispas y un pez acorazado cortado en dos (42,9 s); el Dunkleosteus sale de la oscuridad con "? ?" y se vuelve fósil en "real".
- **Parte real en 3D:** 1965, la zanja en el suelo con las capas de roca, la excavadora amarilla, Cleveland al fondo, el fósil que asoma en la pared, el chico de 22 años que corre con una placa, y el asfalto con la apisonadora que tapa la zanja.
- **Subtítulos como los suyos:** en minúsculas tal como se dicen, con la letra redondeada Baloo 2 (`fonts/Baloo2-ExtraBold.ttf`), blancos con borde oscuro y sombra, arriba; cada palabra salta cuando se dice y al final se van una a una. Palabras del problema en rojo; apodos grandes en mayúsculas blancas; "Dunkleosteus" en verde. Es `captionStyle:{capa:true, lower:true, …}` en el kit.
- **Fotograma 0:** el plano final (Dunkleosteus de tres cuartos con la boca abierta y el tiburón que huye arriba) rebobinándose. Gancho: luz 125, contraste 51, movimiento 34.
- **Música que se oye:** medido en sus tres Shorts, su música va unos 5–6 dB por debajo de la voz (la nuestra iba 10–15 dB por debajo). Ahora va unos 6 dB por debajo en todo el video. `music_a.mp3` es *Volatile Reaction* entera con el volumen igualado (+5 dB al principio, −3,5 dB al final, porque la canción crece); *Heroic Age* desde 43,75 s.

Render:

```bash
cd Mauricio-New-Plantels && node tools/build.js ../goldfish-dunkleosteus/video.js --music ../goldfish-dunkleosteus/music_a.mp3 --music-vol 0.75 --music-end 43.6 --music2 ../goldfish-dunkleosteus/music_b.mp3 --music2-at 43.75 --music2-vol 0.9
```

La v1 (dibujos 2D de `dunk-art.js`) está en el historial de git (commit 295b91e).

## v3 (19 dic): pausa + "This is its ___" y cambios parte por parte

El usuario pidió dos cosas:

1. **Que el guion use las pausas con énfasis de @CapaOcultaYT.** Resuelven una duda y al instante abren otra.
2. **Que en el 3D se vea cambiar cada parte del cuerpo,** como en la v1 en 2D.

Medido en sus tres Shorts: `FORMATO_CAPAOCULTA.md`, secciones 7 y 8.

**Guion para ElevenLabs (voz Liam):** `narration_v3.txt`, 210 palabras, unos 61–63 s.

- **Cada arreglo acaba en puntos suspensivos y luego el apodo en mayúsculas:** "…This is its SHIELD." Los puntos suspensivos hacen la pausa y las mayúsculas, el énfasis.
- **El problema siguiente empieza con "but" en la misma frase:** "This is its VACUUM, but its prey wears armor too…"
- **Nuevo, a mitad del video:** "It already looks half Dunkleosteus", con una barra de progreso al 50 %, como en los suyos.
- **El tercer arreglo es nuevo y es un cambio que se ve:** "its neck grows a hinge: the head lifts, the jaw drops". El Dunkleosteus levantaba el cráneo sobre una articulación del cuello mientras bajaba la mandíbula (Anderson y Westneat 2009). "Arthrodira", su grupo, quiere decir "cuello articulado".
- **Apodos:** GROWTH SPURT, SHIELD (antes "helmet"), VACUUM, SCISSORS.
- **En la edición:** cada pausa antes de "This is its…" queda en ~0,2 s. El plan era alargar el apodo un 10–15 % si Liam lo decía rápido, pero no hizo falta (ver "Voz y render de la v3").

| Arreglo | La voz dice el cambio | La parte que cambia en 3D (en verde lima mientras cambia) | Número | Después del apodo |
|---|---|---|---|---|
| 1 | "So it stretches, forty times longer, up to four meters" | Todo el cuerpo: se alarga a saltos y pasa de redondo a torpedo | Contador 10 CM → 4 M con una regla a lo largo | Pasa por encima de los tiburones |
| 2 | "So bone plates cover its head, five centimeters thick" | Primer plano de la cabeza: las placas salen una a una | 5 CM | Barra "half" al 50 %; el tiburón muerde y rebota |
| 3 | "its neck grows a hinge: the head lifts, the jaw drops" | La junta del cuello; la cabeza sube y la mandíbula baja | 1/50 S | Las presas entran en la boca |
| 4 | "its jaw bones become blades that sharpen with every bite" | Los bordes de la boca: salen las cuchillas | — | Corta en dos un pez acorazado |

**Datos nuevos:** la bisagra del cuello (articulación cráneo-torácica) está en Anderson y Westneat 2009, el mismo artículo de los 20 ms. "Its prey wears armor too": en el Devónico muchos peces eran acorazados (placodermos). "Raced to save the fossils before the road buried them": el museo de Cleveland sacó los fósiles de la roca de la obra antes de que la taparan.

### Voz y render de la v3

- **La toma de Liam** (`voice_v3_raw.mp3`) dura 68,4 s y dice el guion palabra por palabra (comprobado con Whisper). Los tiempos de cada palabra están en `words_v3.json`; se sacaron con alineación forzada.
- **Liam ya dice los apodos despacio:** de 3,2 a 5,3 sílabas por segundo, contra 5,3 de media. Por eso no se alargó ninguno.
- **`voice_v3.mp3` es la toma editada**, de 61,4 s. Se le recortaron las pausas largas, y luego todo se aceleró a 1,05× sin cambiar el tono:
  - 0,21 s de pausa antes de cada "This is its…", como en las referencias.
  - Después del apodo, el "but" llega casi pegado (0,01–0,06 s).
  - Hay 0,25 s antes de "What if I told you…".
  - Las demás pausas quedan en 0,16 s como máximo.
- **`gen_v3.js` monta `video_v3.js` a partir de las palabras:** `node gen_v3.js words_v3.json video_v3.js`.
  - Las escenas nuevas de los arreglos están en `Mauricio-New-Plantels/dunk3d-v3.js`.
  - Los tramos que no cambian reutilizan las escenas de la v2: un "time warp" las estira para que caigan en las palabras nuevas.
- **Video:** 62,3 s, 13 planos, 74 subtítulos y 203 efectos de sonido.
- **Gancho:** luz 125, contraste 51, movimiento 34: "Gancho OK". `hook_v3.png` es el fotograma 0.
- **Música:**
  - *Volatile Reaction* suena hasta "These are its scissors" (46,8 s), y *Heroic Age* entra en "What if I told you" (46,95 s).
  - `music_a_v3.mp3` es como `music_a.mp3`, con la misma curva de volumen, pero dura 50 s en vez de 45, porque la v3 es más larga.
  - Medido por tramos, la música queda entre 5,7 y 7,3 dB por debajo de la voz.
  - El audio final mide −15 LUFS, con picos de −2 dBTP.

```bash
cd Mauricio-New-Plantels && node tools/build.js ../goldfish-dunkleosteus/video_v3.js --name goldfish-dunkleosteus_v3 --workers 4 --music ../goldfish-dunkleosteus/music_a_v3.mp3 --music-vol 0.82 --music-end 46.8 --music2 ../goldfish-dunkleosteus/music_b.mp3 --music2-at 46.95 --music2-vol 0.84
```

El render tarda unos 6,5 min y deja `out/goldfish-dunkleosteus_v3_with_music.mp4`. La v2 sigue en `out/goldfish-dunkleosteus_with_music.mp4`.

## Datos verificados y matices

- **Es un "¿y si…?".** El pez dorado no desciende del Dunkleosteus ni es pariente cercano. El Dunkleosteus era un placodermo, un grupo de peces acorazados que se extinguió hace unos 359 millones de años. Va en la descripción.
- **"Ten centimeters":** un pez dorado de pecera mide unos 5–15 cm.
- **"The sharks here grow to two meters":** *Cladoselache*, de la misma roca de Cleveland (Cleveland Shale). El esqueleto más grande mide unos 2 m, pero muchos son más pequeños.
- **"Forty times longer, up to four meters":** Engelman (2023) calcula unos 3,4 m para un adulto típico y unos 4,1 m para el más grande. Las cifras antiguas de 6–10 m no se sostienen. 4 m / 10 cm = 40×.
- **"A shell of bone, up to five centimeters thick":**
  - Las placas de la cabeza llegan a 5 cm según la UCMP (Berkeley), y a unos 7,6 cm en algún punto según el museo de Cleveland.
  - La armadura cubría la cabeza y la parte delantera del cuerpo; la cola no tenía.
- **"A fiftieth of a second, sucking prey right in":**
  - Según el modelo de Anderson y Westneat (Paleobiology, 2009), abría la boca en unos 20 ms (1/50 s).
  - Que eso **aspirara** a la presa es una deducción: abren así de rápido los peces que se alimentan por succión. No está observado.
- **"Your goldfish has no teeth in its mouth":** es verdad. Los ciprínidos (carpas, peces dorados) no tienen dientes en las mandíbulas; tienen dientes faríngeos en la garganta.
- **"Blades that sharpen themselves with every bite":** el Dunkleosteus no tenía dientes, sino placas de hueso en las mandíbulas. Al rozar entre sí se afilaban, y seguían creciendo a medida que se gastaban (AMNH, UCMP).
- **"The fish here wear armor too":** en el Devónico había muchos peces acorazados (otros placodermos).
- **"In 1965, a highway dig in Cleveland… a twenty-two-year-old":**
  - Fue la autopista I-71: algunas fuentes dicen que la obra empezó en 1966.
  - El Museo de Historia Natural de Cleveland rescató los fósiles de la roca antes de que la cubrieran. Puso al frente a Bill Hlavin, de 22 años (Cleveland Magazine).
  - Hoy ese museo tiene la colección de Dunkleosteus más grande del mundo.
  - No se sabe qué ejemplares concretos salieron de esa obra. Por eso el guion dice "the fossils" de "the rock where it's buried", no "its skull".
- **"Now that shark tries a bite… and gives up":** es una escena dramatizada. El museo de Cleveland atribuye unas marcas paralelas de mordisco en una placa de cráneo a un *Cladoselache*, pero con un "probablemente".
- **Lo que no usamos:**
  - La fuerza del mordisco en newtons: las cifras de 2007–2009 usaban tamaños de 6–10 m, y un estudio de 2025 dice que hay que recalcularla.
  - Los "vómitos" de huesos: solo encontré fuentes secundarias.
  - La historia de 1867: Jay Terrell, dueño de un hotel, encontró los primeros fósiles en los acantilados del lago Erie, y casi todos se quemaron en un incendio en 1873. Es buena, pero no cabe en 60 s; puede ir en la descripción.
  - El nombre: viene de David Dunkle, conservador del museo de Cleveland (1956), y "terrelli", de Jay Terrell.

## Título y miniatura

- **Elegidos para la v1:** el título "What if your goldfish had to survive in a prehistoric sea?" y el borrador `thumbnail_v1.png` (ver `upload.md`).

Ideas de antes del video:


- **Título:** "What if your goldfish lived 360 million years ago?" o "Your goldfish, if it had to survive a prehistoric sea".
- **Miniatura:** el pez dorado delante del fantasma verde del Dunkleosteus con la boca abierta, y "NO TEETH" o "×40".

## Fuentes

- Engelman 2023 (*Diversity*), tamaño: https://mdpi.com/1424-2818/15/3/318 ; nota de prensa: https://case.edu/news/chunky-dunk-clevelands-prehistoric-sea-monster-may-have-been-shorter-stouter-once-believed
- Anderson y Westneat 2009 (*Paleobiology*), apertura en 20 ms: https://ui.adsabs.harvard.edu/abs/2009Pbio...35..251A
- Anderson y Westneat 2007 (*Biology Letters*), mordisco y succión: https://pmc.ncbi.nlm.nih.gov/articles/PMC2373817
- UCMP Berkeley, placodermos (placas de 5 cm, bordes que se afilan solos): https://ucmp.berkeley.edu/vertebrates/basalfish/placodermi.html
- AMNH, Dunkleosteus (cuchillas que se afilan solas): https://www.amnh.org/exhibitions/permanent-exhibitions/fossil-halls/hall-of-vertebrate-origins/dunkleosteus
- Case Western 2025, sin dientes y mordisco por recalcular: https://case.edu/news/clevelands-famous-sea-monster-gets-scientific-update
- Museo de Cleveland, mordiscos en las placas: https://dev.cmnh.org/dunkjaws
- Cleveland Magazine, la autopista de 1965: https://clevelandmagazine.com/articles/1965-a-historic-discovery-is-made-under-a-highway/
- Ohio Geological Survey, Jay Terrell (1867) y el nombre: https://dam.assets.ohio.gov/image/upload/ohiodnr.gov/documents/geology/GF35_Dunkleosteus_Peter_2025.pdf
- *Cladoselache*, tamaño: https://wikipedia.com/wiki/Cladoselache
- Dientes faríngeos del pez dorado: https://en.wikipedia.org/wiki/Pharyngeal_teeth ; https://mdc.mo.gov/magazines/conservationist/1998-07/tale-teeth
