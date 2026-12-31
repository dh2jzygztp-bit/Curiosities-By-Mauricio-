# Never Clean Your Ears Before a Haircut (Short en 3D, con Blender)

**Por qué este tema:** es un error que hace casi todo el mundo, y de los que medimos el 30 dic es el que mejor va en canales como el nuestro: 7 de 20 pasaron de 10.000 (`../ESTADO.md`, "Evaluación del canal"). Con "stop cleaning your ears" pasan 3 de 5; con "cotton swab eardrum", 5 de 11.

**Es el primero de los cinco Shorts en 3D con contorno** (el usuario eligió "Hisopo en 3D" el 30 dic y pidió hacerlo con Blender). Si ninguno de los cinco pasa de 5.000 vistas a los tres días, la idea era mala y se cambia.

**Estado (31 dic, 03:00 UTC):** terminado: voz a la velocidad de Zack D. Films, los 33 planos con su zoom, la canción cortada y todo a 60 cuadros por segundo. Se entrega por el chat; falta subirlo.

**La historia en una frase:** te limpias los oídos para que el barbero no vea la cera, el hisopo la empuja, el agua del lavado la hincha, te quedas sordo justo cuando te pregunta algo, dices que sí con la cabeza… y sales calvo.

## La cadena de preguntas (`../RETENCION.md`, sección 12)

| Pregunta | Se abre | Se responde |
|---|---|---|
| 1. ¿Cómo puede dejarte calvo limpiarte los oídos? | "You cleaned your ears... and now you're bald." (0) | "You smiled... and you nodded." (26,4) |
| 2. ¿Adónde se fue el resto de la cera? | "But that was just the crumbs." (8,9) | "Every twist packed the wax in…" (13,8) |
| 3. ¿Qué pasó cuando te lavaron el pelo? | "You could still hear... until he washed your hair." (16,9) | "The wax drank the water, swelled…" (19,3) |
| 4. ¿Qué te preguntó el barbero? | "Right then, he asked you a question." (22,7) | "I asked: same as mine?" (50,4) |
| 5. ¿Por qué le dijiste que sí? | "You smiled... and you nodded." (26,4) | "And you nodded... because this morning..." (52,2) |
| 6. Si no es con otro hisopo, ¿cómo se destapa? | "…reaching for another swab." (30,4) | "So a doctor vacuums it out." (43,3) |
| 7. ¿Cómo iba a salir sola la cera? | "And that wax was already leaving." (35,9) | "The skin in there crawls outward…" (37,7) |
| 8. ¿Por qué te dejó justo así? | "You march back, and ask the barber why." (46,7) | "I asked: same as mine?" (50,4) |

(Segundos con la voz del usuario.)

`questions.txt` guarda la cadena y `python3 tools/script.py ../haircut-ears/narration.txt --story 27` la comprueba.

## Guion para ElevenLabs

Está en `narration.txt` (177 palabras; 54,1 s con la voz).

## Las reglas (`../RETENCION.md`, sección 8)

| Regla | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | La máquina ya te ha rapado media cabeza |
| 2. La primera frase habla de ti y te pasa algo | "You cleaned your ears... and now you're bald." |
| 3. Un plano por frase, sin pregunta final | 28 frases, todas se pueden actuar; acaba en bucle |
| 4. El tema | Limpiarse los oídos con un hisopo: lo hace casi todo el mundo |
| 5. La cadena de preguntas | Ocho, sin un solo hueco |
| El inicio más simple | Una persona, una máquina, un fondo liso |

**El giro:** el barbero es calvo. Su cabeza no sale en pantalla antes del segundo 48: hasta entonces, solo manos, bata y bigote.

## Lo que cuentan los demás, y qué hacemos nosotros

Leídos sus títulos y descripciones (las voces no se oyen desde aquí). Ninguno une el hisopo con la barbería.

| Idea | En el nuestro |
|---|---|
| "Empuja la cera más adentro" | Una sola frase, y con imagen propia: se carga como un cañón |
| "La piel es una cinta transportadora" y "masticar ayuda" | Sin cinta ni masticar: la piel "se arrastra, tan rápido como te crecen las uñas" |
| "Un golpe rompe el tímpano" | No se rompe nada; solo se dice qué hay detrás del tapón |
| Los 34 niños al día, el aceite de oliva, el inventor del bastoncillo, el tapón de la ballena | Fuera |
| El algodón que se queda dentro | Fuera |

**Comprobación (30 dic):** contra 19 videos del tema, ni una frase de 5 palabras seguidas en común.

## Los planos (33, con los tiempos de la voz)

Estilo tranquilo: cada plano sigue su frase con una sola acción, lo principal grande y delante, el fondo con detalles pero quieto. El nombre es el de `scene.py`. La cera es un personaje: una bola amarilla con las 32 caras de Mauricio, que asoma en tu oreja cada vez que se ve.

| Segundo | Plano | Frase | Qué pasa en pantalla |
|---|---|---|---|
| 0,0 | `bald` | You cleaned your ears... and now you're bald. | Fotograma 0: media cabeza rapada y la máquina comiéndose el tupé; en "ears" nos miras; en "bald" cae el resto, brilla la calva, te quedas con los ojos aguados y la cera se asoma a reírse |
| 3,2 | `peek` | You didn't want the barber to see what's in there. | Ante el espejo, te asomas a mirarte la oreja y ahí está la cera, que te saluda |
| 5,4 | `sword` | So you grabbed a cotton swab. | Sacas el hisopo del bote como una espada |
| 6,9 | `yellow` | It came out yellow. | La punta amarilla, enorme, delante de tu cara |
| 8,0 | `perfect` | Perfect. | Sonrisa de anuncio y pulgar arriba |
| 8,9 | `crumbs` | But that was just the crumbs. | Unas miguitas en el algodón, se cae una, y la cámara entra en la oreja |
| 10,4 | `rest` | The rest went the other way. | Dentro, la bola de cera rueda hacia el fondo |
| 12,0 | `dead` | Your ear is a dead end. | Un callejón con su señal; el fondo es el tímpano |
| 13,7 | `pack`, `boom` | Every twist packed the wax in, / like loading a cannon. | El hisopo la aplasta con tres golpes; luego, el mismo gesto cargando un cañón |
| 16,8 | `hear`, `wash` | You could still hear... / until he washed your hair. | Llevas la cabeza con la música; cae el agua |
| 19,3 | `swell` | The wax drank the water, swelled, and plugged your ear. | Se bebe el charco con pajita, se hincha y se queda encajada |
| 22,6 | `ask` | Right then, he asked you a question. | Solo el bigote moviéndose; la voz suena a "wah wah" y no se ve que es calvo |
| 24,8 | `huh` | So you did what everybody does. | Ojos a un lado, ojos al otro |
| 26,3 | `smile` | You smiled... and you nodded. | Sonríes y dices que sí |
| 28,0 | `home`, `reach` | Now you're home, bald, still plugged, / reaching for another swab. | En el baño, calvo; la mano va al bote |
| 32,1 | `dont` | Don't. | La mano se congela |
| 32,7 | `behind` | Behind that plug is your eardrum. | El oído cortado de lado: la bola y, detrás, el tímpano |
| 34,6 | `paper` | Thin as paper. | Tiembla como una hoja |
| 35,9 | `leaving` | And that wax was already leaving. | La bola sale andando con maleta y bombín |
| 37,7 | `crawl`, `nails`, `along` | The skin in there crawls outward, / as fast as your nails grow, / taking it along. | El suelo la lleva hacia la luz; a una mano le crecen las uñas |
| 41,8 | `push` | You kept pushing it back. | Llega el hisopo y la manda al fondo |
| 43,2 | `doc` | So a doctor vacuums it out. | Una doctora con una aspiradora diminuta |
| 45,0 | `pop` | Pop. | La bola sale volando |
| 45,6 | `again` | You can hear again. | Vuelve la música; te brillan los ojos |
| 46,7 | `march` | You march back, and ask the barber why. | Entras calvo y rojo de furia; del barbero solo se ve la mano |
| 48,8 | `points` | He points at his own bald head. | Es calvo, y le brilla la cabeza |
| 50,4 | `same` | "I asked: same as mine?" | Dos calvos, uno al lado del otro |
| 52,2 | `nod` | And you nodded... because this morning... | Tú diciendo que sí, con todo tu pelo; se enciende la máquina |
| (bucle) | | | Media cabeza rapada: el fotograma 0 |

## Datos

Casi todas las páginas se han leído solo en los resúmenes del buscador (30 dic).

- **El hisopo empuja:** es "más un desatascador que un cepillo" ([Houston Methodist](https://www.houstonmethodist.org/blog/articles/2026/jul/better-ways-to-clean-your-ears-than-using-cotton-swabs/)) y la cera acaba apretada contra el tímpano ([Harvard Health](https://www.health.harvard.edu/a_to_z/wax-blockage-of-the-ear-canal-a-to-z)).
- **El agua la hincha y tapa el oído: el dato más flojo.** Lo dicen empresas de audífonos ([Miracle-Ear](https://www.miracle-ear.com/hearing-diseases/ear-conditions/water-in-ear), [Amplifon](https://www.amplifon.com/ca/diseases-and-hearing-loss/ear-conditions/water-in-ear)); no encontramos un estudio médico que lo mida.
- **"You could still hear":** con el oído medio tapado (40–80 %) se pierden solo 10–17 dB en los agudos ([Roeser y otros, 2005](https://www.thieme-connect.com/products/ejournals/abstract/10.3766/jaaa.16.9.10)). Por eso no dice "lo oías todo".
- **El tímpano, fino como el papel:** 0,04–0,12 mm en el centro, y una hoja tiene más o menos 0,1 mm (medidas citadas en el estudio de [Van der Jeught y otros, 2013](https://link.springer.com/doi/10.1007/s10162-013-0394-z) y los que lo siguen).
- **La piel se arrastra hacia fuera** entre 0,04 y 0,2 mm al día ([Journal of Laryngology & Otology](https://www.cambridge.org/core/product/7C3A88C73C6905D65EE87282CCD76B14)); las uñas crecen 0,10–0,12 mm al día ([PubMed](https://pubmed.ncbi.nlm.nih.gov/19744178/)).
- **La aspiradora:** se llama microsucción y dura 15–20 minutos ([Bupa](https://www.bupa.co.uk/health/payg/gp-services/earwax-removal/microsuction), [Nuffield Health](https://www.nuffieldhealth.com/hospitals/chester/treatments/microsuction-earwax-removal)).
- **Se vuelve a oír:** casi siempre del todo ([MedlinePlus](https://medlineplus.gov/ency/article/000979.htm)); mejora el 83 % ([UCL](https://discovery.ucl.ac.uk/10164454/1/90.full.pdf)).
- **La barbería es inventada:** no es una noticia; es la historia con la que se cuentan los datos.

## Cómo se hizo en 3D

- **Voz:** la primera de las dos tomas (`voice_raw.mp3`), con `python3 tools/take.py ../haircut-ears/voice_raw.mp3 ../haircut-ears --level 5 --comma .16 --stop .30 --tempo 1.0` y las tres pausas de `pauses.json` (el oído tapado, la pregunta del barbero, "same as mine?").
- **La velocidad, como la de Zack D. Films** (el usuario lo pidió el 30 dic): sus Shorts van a 4,06 sílabas por segundo (de 3,45 a 4,41; 7 medidos por el sonido) y el nuestro iba a 4,71. Con la toma sin acelerar y pausas un poco más largas queda en **4,35**, como los suyos más largos. Más lento pasaría de 55 s. Los suyos duran 34 s normalmente (de 25 a 54) y tienen unas 93 palabras; este tiene 177.
- **Planos:** `scene.py` los 33, uno por nombre, cada uno con un zoom claro en la palabra fuerte; `props.py`, las cosas y los lugares. Los momentos salen de `words.json`, así que con otra toma se ajustan solos.
- **Montaje:** `gen.js` escribe `video.js` (planos, subtítulos y sonidos).

```bash
cd Mauricio-New-Plantels
python3 blender3d/render.py ../haircut-ears/scene.py ../haircut-ears/frames --fast
python3 ../haircut-ears/scene.py --list --fps 60
node ../haircut-ears/gen.js
python3 ../haircut-ears/song.py "ES_Hide and Sneak - The Fly Guy Five.wav" /tmp/song_cut.wav
node tools/build.js ../haircut-ears/video.js --name haircut-ears --best --crf 16 --music /tmp/song_cut.wav --music-vol 0.95 --music-fade 0,0 --out /tmp/haircut
```

Son 3.262 dibujos (60 por segundo, 1080×1920) con nuestro dibujante rápido (`blender3d/fast.py`): entre 0,3 y 0,5 dibujos por segundo con los cuatro procesadores, o sea de dos a tres horas de una vez (con las correcciones fueron cuatro).

**Revisión a tamaño real (31 dic):** se abrieron imágenes de los 33 planos casi a su tamaño y se corrigió lo que se veía mal: contornos que faltaban, gotas y cañón con esquinas, pies hundidos en la piel, y dos momentos de medio segundo casi quietos ("plugged" y "Behind that plug"), que ahora se ríen y tiemblan. `tools/pace.py` marca esos momentos con "still": conviene pasarlo antes de dar un video por terminado. El video con la canción se guarda fuera del repositorio.

**Dos músicas (30 dic):** el usuario pidió "una música interesante, así como de dato que no sabías" y luego "usa hide and sneak".

- **La nuestra** (`score.py`, hecha para este video segundo a segundo; receta en el README del kit, "Music written for one video"): misterio punteado como el de los grandes canales en 3D, y al final la barbería de los dibujos ("shave and a haircut") se queda sin su respuesta, que es el golpe del fotograma 0. Nadie la puede reclamar. Sus tiempos son los de la voz de antes (49,9 s): si se vuelve a usar, hay que pasarlos a los de `words.json`.
- **"Hide and Sneak", la elegida** (The Fly Guy Five, Epidemic Sound, 2:01, 72 BPM; una de las que usa Zack D. Films). El usuario activó su plan y conectó el conector el 30 dic, y se bajó de su cuenta (`DownloadRecording`, id `b197b8d9-37f2-4d19-a8cb-da99233434b0`, WAV). **Es de pago: ni la canción ni un video que la lleve se suben al repositorio, que es público.** Antes de publicar, el canal tiene que estar conectado en Epidemic.

`song.py` la corta para que cada momento caiga en su sitio:

- **Suena sola desde el primer instante** (el usuario: "quita el sonido inicial, quiero que esa música se escuche desde el principio"), más fuerte los tres primeros segundos y sin ningún efecto encima.
- Se ahoga cuando se tapa el oído (22,0) y calla mientras pregunta el barbero (22,5–25,3).
- Dos compases enteros apagados, y donde tenía que venir el siguiente golpe viene "Don't." (32,0).
- El parón que hace la propia canción cae en la aspiradora, y su momento más grande (1:22,7), en el "Pop" (45,0), con todo abierto.
- Calla en "I asked: same as mine?"; el último acorde cae en "nodded" y, al repetirse el video, su tema vuelve a empezar en el pulso justo.

**Miniatura:** `cover` en `scene.py` y las palabras en `cover.js` (los dos comandos están escritos ahí).

Cómo instalar Blender, qué trae el Mauricio en 3D y los tiempos: `../Mauricio-New-Plantels/blender3d/README.md`.
