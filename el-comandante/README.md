# El Comandante: cómo hacemos Shorts virales

**"El Comandante"** es **Comandante Porqué** ([@ComandantePorqué](https://www.youtube.com/@ComandantePorqu%C3%A9/shorts)), un canal de YouTube en español de Shorts animados de historia. Es el modelo de **ganchos, ritmo y estilo** para los videos de *Curiosities by Mauricio*. Cuando el usuario dice "el comandante", "estilo comandante" o "como los videos del comandante", se refiere a este canal y a todo lo de esta carpeta.

El segundo referente es **Pigeon's Clip** ([@PigeonsClip](https://www.youtube.com/@PigeonsClip/shorts)), Shorts de historia en inglés.

| Archivo | Qué tiene |
|---|---|
| `README.md` (este) | Reglas, fórmulas de gancho, estilo, guion, producción y publicación |
| `datos-shorts.md` | Todos los Shorts de los dos canales con sus vistas (diciembre de 2026) |
| `ideas.md` | Temas pendientes, ya investigados |

**Límites de la investigación:**
- No pudimos ver los videos ni leer sus subtítulos, porque YouTube bloquea la descarga con su control de bots. **No intentes saltarte ese control.**
- Lo que sabemos sale de los títulos y vistas de todos sus Shorts, más las miniaturas y primeros fotogramas de 6 de los más vistos.
- Las etiquetas de emoción del guion son nuestra mejor suposición. No están copiadas de su narrador.

---

## 1. Fórmulas de gancho (lo que dicen los datos)

En diciembre de 2026, Comandante tenía 10.6K suscriptores y 38 Shorts, y Pigeon's Clip 2.4K y 14 Shorts. Son canales pequeños con videos de millones de vistas, así que **lo que hizo los éxitos fue el gancho, no la audiencia**.

1. **"¿Por qué…?" funciona solo si hay una persona dentro.**
   - En Comandante, los títulos "¿Por qué…?" tienen una mediana de 148K vistas, frente a 82K del resto.
   - En Pigeon's Clip, los "Why" sobre objetos sin personas fracasaron: barcos, 36K; aviones, 14K.
2. **Alguien que hace lo contrario de lo esperado es la palanca más fuerte.**
   - Cuando Hitler ayuda, salva o premia a un enemigo, la mediana es de unos 339K, frente a 106K del resto. Es una agrupación aproximada por palabras clave, pero la diferencia es grande.
   - Su mayor éxito: "¿Por qué Hitler premió al espía español que lo engañó?", con 2.3M.
3. **Una acción pequeña junto a un peligro enorme.** "He Spilled Tea on Japan's Deadliest Samurai" tiene 2.7M: sientes la tensión antes de que pase nada.
4. **"Tú" + qué pasaría si.** "¿Cómo sería **tu** vida si Hitler hubiera ganado la guerra?" tiene 788K. *No Pain* usa esta fórmula.
5. **Los títulos que no son pregunta fracasan.** "El ladrón inglés que ENGAÑÓ a los nazis" tiene 82K, y los demás así tienen menos.
6. **El título es el gancho hablado.** Lo que se dice en el segundo 0 es el título del video.

**Antes de elegir un tema,** comprueba que ese tema ya tenga Shorts virales: busca outliers de 500K+ vistas en canales pequeños. Un tema "fresco" donde los mejores videos tienen 1K vistas no tiene demanda. Eso pasó con la idea del punto ciego del ojo, y la descartamos.

---

## 2. Reglas del usuario para cada video

Lo que pidió el usuario para *No Pain*, en sus palabras:

> "recuerda hacer varios cambios de camara y que no haya blur, pero este bien animada y las caras de Mauricio bien hechas, todo natural, recuerda hacerlo en un espacio amplio pero que no se sienta vacio recuerda no dejar huecos ni espacios, que se sienta vivo toda la animacion. basate en los videos Mas virales del comandante, Animacion rapida con cambios rapidos y con buena calidad, musica con licencia only de las que tengas descargadas de Kevin MacLeod"

Convertido en reglas:

- **El kit:** usa `Mauricio-New-Plantels/` (ver `CLAUDE.md`).
- **Mauricio** es el narrador **y** un personaje dentro de las escenas, no solo una voz. **Nunca va en un círculo** ni en una insignia de esquina.
- **Todo en inglés:** voz, subtítulos, título y descripción.
- **Los primeros 3 segundos retienen.** El fotograma 1 ya se mueve, sin fundido de entrada. El gancho se dice y se ve desde el inicio.
- **Un golpe visual fuerte en los primeros 3 segundos**, ligado al tema. En *Laika* el usuario pidió quitar el derrame de té: ahora Mauricio, vestido de cosmonauta, pulsa LAUNCH y la cámara hace un zoom rápido hasta Laika en el cohete.
- **Audio limpio** (pedido para *Laika*):
  - La música suena sin cortes de principio a fin y a su velocidad normal. No uses `cuts` ni `tempo` en `music`, porque los cortes suenan a error y acelerar la música la distorsiona.
  - La música baja suave bajo la voz: `duck: .35, duckAttack: .15, duckRelease: .9`.
  - Pon pocos efectos y suaves. Nada de ruidos raros: multitud, viento, alarma, rayado de disco.
  - La voz tiene que oírse clara desde el primer segundo, sin efectos fuertes encima de la primera frase.
  - **Ojo con el tiempo de los efectos:** en `S.T` de `base.js` cada efecto va en segundos desde el inicio de su plano. Antes de renderizar, revisa `out/NAME_events.json`. Si todos los efectos caen en los primeros 2 segundos, están mal y suenan como un ruido al empezar.
- **Rápido:** un plano nuevo cada 1–2 segundos, con muchos cambios de cámara. *No Pain* tiene 50 planos en 70 s, uno cada 1.4 s.
- **Duración:** 60 s o más está bien. "Más rápido" significa acelerar la voz, los cortes y la música, no recortar la historia.
- **Sin blur en ningún sitio** (`noBlur: true`). La profundidad viene de las capas 2.5D y los movimientos de cámara.
- **Espacios amplios pero llenos:** sin huecos vacíos y todo vivo. Gente al fondo, partículas, pájaros, cometas, vapor, etc.
- **Caras de Mauricio bien hechas y naturales.** Calidad antes que cantidad de escenas. Las animaciones del cuerpo humano tienen que estar bien hechas.
- **Pocos escenarios, mucha calidad** (pedido para *Laika*): unos 9 sets bien hechos, cada uno con 3–5 ángulos de cámara, en lugar de un set nuevo en cada plano.
- **El cierre** puede terminar con «Now you know. Subscribe!» cuando el usuario lo pida (lo pidió para *Laika*).
- **Un ZOOM fuerte en los 2–3 primeros segundos** (pedido para *Goldfish*): los 2 primeros segundos son los más importantes. En *Goldfish*, la niña lanza la pecera en el fotograma 1 y la cámara hace un zoom rápido que sube con el pez por el aire; en el plano siguiente cae al lago con un gran chapoteo.
- **Si la primera frase es tranquila, el gancho igual va con acción** (pedido para *Hummingbird*): la voz abre con «She was hanging upside down», pero el primer segundo muestra al colibrí volando a toda velocidad hacia una flor roja con un ZOOM, y en «down» corta a la escena tranquila. Movimientos de cámara en todos los planos.
- **El guion puede abrir con la historia** en vez de con una pregunta: «She dumped her tiny goldfish into a lake.» (pedido para *Goldfish*, con un pronombre como *she*, *he* o *they*).
- **Elegir la toma:** cuando el usuario manda varias tomas, elige tú la que tenga más energía y variación de tono y sea más corta.
- **El final** dice "Now you know", y el último plano es igual al primero para que el reel se repita en bucle.
- **La música** sale solo de las pistas de Kevin MacLeod en `Mauricio-New-Plantels/music/`, con el crédito en la descripción.
- **Caras con tonos de piel realistas** (pedido para *Blue eyes*: «¿podrías mejorar las caras de las personas a un color más realista?»): los personajes invitados (familia, enfermeras, científicos, gente de la Edad de Piedra, multitudes) no llevan la cabeza blanca de caricatura. Cada uno tiene un tono de piel natural y variado (claro, medio, bronceado, moreno, marrón oscuro; por ejemplo `#F6D7C3 #EBC1A0 #D9A27A #B97A57 #8D5A3B #5E3A26`), con un poco de rubor en las mejillas, una sombra algo más oscura en orejas y cuello, y manos y brazos del mismo tono. Cada personaje mantiene **el mismo tono en todos los planos**. Se pasa con `skinTone` en `CAST.ball` (o `skin`/`ears` en `MAU.mauHead`). **Mauricio no cambia:** conserva su cabeza blanca de `mauricio.js`.
- **Apto para menores:** sin sangre, los cuchillos como truco de magia y la muerte nunca se muestra.
- **Subtítulos en la zona segura** (lección de *Ocean sizes*): en Shorts, el título, el canal y la barra de música tapan la parte de abajo de la pantalla. Ningún subtítulo por debajo de `capY: 1450` (en *Ocean sizes* quedaron varios entre 1600 y 1850). Si un subtítulo tapa una cara, mueve la cámara o el personaje, no bajes el subtítulo.
- **Los animales grandes dan miedo de verdad** (lección de *Ocean sizes*): el calamar gigante quedó más simpático que aterrador. Los depredadores se muestran grandes en el encuadre (que se salgan de la pantalla), desde abajo o muy cerca, con ojos brillantes, dientes o ventosas y que avancen hacia la cámara. Nunca pequeños en medio de un fondo vacío.
- **Las escenas oscuras también van llenas** (lección de *Ocean sizes*): en las tomas del fondo del mar (oscuridad, linterna) no puede haber medio encuadre negro y vacío. Llénalas con partículas, nieve marina, medusas brillantes, siluetas al fondo y el haz de la linterna.
- **Muchos ZOOMS y cambios de cámara pertinentes en todo el video** (pedido para *The Cobra Effect*): zooms de golpe en las palabras clave, empujes, *whips* y un plano o ángulo nuevo cada 1–1.5 s, para mantener la retención. Nunca abras susurrando: la primera frase siempre va súper activa. Puedes acelerar (voz, cortes) a tu criterio.

---

## 3. Estilo visual del Comandante

Esto sale de los 6 fotogramas que estudiamos:

- **Personajes:** cabezas redondas blancas, contorno oscuro grueso, ojos grandes y simples, guantes blancos de dibujo animado, y una sonrisa pícara con los párpados medio caídos. Los invitados de `cast.js` siguen este estilo. **Mauricio conserva su propio diseño** para que el canal sea reconocible.
- **2.5D:** escenarios muy detallados, paleta cálida, rayos de luz suaves y movimientos de cámara lentos con parallax. Ellos desenfocan el fondo; **nosotros no** (regla del usuario).
- **Texto:**
  - **Banner superior:** caja crema con mayúsculas rojas gruesas, para lugares, edades y títulos. En el kit es `P.cbanner` (`no-pain/props.js`).
  - **Subtítulos:** en el centro de la pantalla, 1–3 palabras a la vez, mayúsculas blancas con contorno negro y la **palabra clave en rojo** (`*palabra*`).
- **Tarjetas de papel** con barra roja arriba, como su documento "URGENTE". En el kit es `P.fileCard`.
- **Símbolos de emoción:** gotas de sudor, venas de enfado y nubes de polvo.

---

## 4. Guion para ElevenLabs v4

- **El idioma y las etiquetas:** el guion va en inglés, con una etiqueta de emoción en inglés entre corchetes antes de cada idea. En *No Pain* usamos estas, en este orden:
  - `[intrigued]` para el gancho y `[mischievous]` para la expectativa.
  - `[serious]` para el "Wrong.".
  - `[dramatic]`, `[amazed]`, `[surprised]`, `[curious]`, `[excited]`, `[nervous]` y `[sad]` a lo largo de la historia.
  - `[hopeful]` y `[playful]` cerca del final, y `[confident]` para el cierre.
- **Números en palabras:** "ten-year-old", "twenty twenty-five".
- **Nada de "…" ni de etiquetas lentas** como `[whispers]`, porque ElevenLabs se arrastra con ellas. Usa **un solo `[pause]`**, antes del momento más duro ("He didn't survive.").
- **La estructura que funcionó:**
  1. Gancho con "you" (pregunta).
  2. La expectativa ("Superpower, right?") y el giro ("Wrong.").
  3. La historia de una persona real.
  4. La explicación con el cuerpo humano.
  5. El peligro y el final triste.
  6. El descubrimiento científico, y un giro extra ("And the weirdest twist?").
  7. Lo que pasa hoy (la esperanza).
  8. Una vuelta al gancho ("next time you stub your toe, say thank you") y "Now you know."
- **Largo:** unas 215 palabras dan unos 70 s, después de acelerar la voz.
- **La voz:** ElevenLabs **"Jarnathan – Confident and Versatile"**. Según el nombre del archivo, los ajustes fueron estabilidad 50, similitud 75 y v4. Para *Goldfish* el usuario usó **"Adam – Radio Announcer"** (estabilidad 74, similitud 85, v4).
- **Elegir la toma:** genera 2 tomas y quédate con la que tenga más variación de tono, una pausa antes de la revelación y menos duración.
- **Ejemplo completo:** `no-pain/narration_elevenlabs.txt`.

---

## 5. Producción paso a paso (como se hizo *No Pain*)

Todos los comandos se ejecutan desde `Mauricio-New-Plantels/`. Los detalles están en el README del kit.

1. **La voz:**
   1. `tools/words.py` saca los tiempos palabra por palabra.
   2. `tools/tighten.py --tempo 1.07 --keep "wrong.=0.30" …` acorta las pausas, conserva las dramáticas y acelera la voz un 7 %.
   3. Vuelve a correr `tools/words.py` sobre la voz nueva.
2. **Los subtítulos:** escribe `captions.txt` con 1–4 palabras por línea y `*rojo*` para las palabras clave. Luego `tools/caps.py` crea la lista `captions` de `video.js`, cada palabra en su tiempo exacto.
3. **Los planos:**
   - Hay una plantilla por plano, en archivos propios del video (`include:`), con los tiempos globales de la voz.
   - Los escenarios se hacen con capas (`NP.layer`) y una cámara con keyframes (`NP.camAt`).
   - Cada plano pone sus propios efectos de sonido, en segundos **desde el inicio de ese plano** (no en tiempo del video). Usa el `S.T` de `laika/base.js`.
4. **Las transiciones:** usa `cut`, `whip`, `flash`, `slide` e `iris`. Sin blur, evita `zoom` y `swirl`, porque dejan imágenes fantasma.
5. **La música** (regla desde *Laika*):
   - Suena de principio a fin, sin cortes y a su velocidad normal. No uses `cuts` ni `tempo`.
   - Ajustes: `vol: .19, duck: .35, duckAttack: .15, duckRelease: .9, fadeIn: .02, fadeOut: .35`.
   - Los golpes de la historia se marcan con la imagen, la voz y un efecto suave (una nota de piano, un sello), no parando la música.
   - *No Pain* y *Yamaguchi* se hicieron con cortes y `tempo: 1.08`. Ya no se hace así.
6. **Revisar antes de renderizar:**
   - `tools/stills.js` hace una hoja de contactos de todos los planos. Corrige los subtítulos que tapen caras, las etiquetas mal puestas y cualquier hueco vacío.
   - Revisa `out/VIDEO_events.json`: los efectos tienen que estar repartidos por todo el video. Si se amontonan en los primeros 2.5 s, `build.js` se detiene solo.
7. **El render:** `node tools/build.js ../VIDEO/video.js` tarda unos 8 minutos para 65 s y escribe `out/VIDEO_with_music.mp4`.
8. **Revisar el audio final:** `ffmpeg -i out/VIDEO_with_music.mp4 -af ebur128=peak=true -f null -` tiene que dar unos -14 LUFS y un pico real por debajo de -1 dBFS. Escucha también que la voz se oiga clara desde el primer segundo y que no haya ruidos raros.

---

## 6. Publicar

- **El título:** corto, con la persona o la historia: *The Boy Who Felt No Pain*. Otra opción, como hace Comandante, es usar el gancho hablado como título.
- **La miniatura** (1080×1920):
  - Solo **2 palabras, en un solo color**: amarillo `#FFE14D` con contorno negro grueso.
  - Debajo va la escena más fuerte (el niño riéndose sobre las brasas) con Mauricio en shock delante.
  - Se dibuja con el kit, igual que el video (`no-pain/thumb.js`). El título y la miniatura dicen lo mismo con palabras distintas.
- **La descripción:**
  - Lleva el gancho, 2–3 frases de la historia y "Now you know."
  - Después, el **crédito de la música**.
  - Al final, **exactamente 5 hashtags**. Los 3 primeros aparecen encima del título.
  - Ejemplo: `no-pain/youtube.txt`.
- **El comentario fijado** (pedido para *Laika*): una pregunta de sí o no que divida opiniones, por ejemplo *Would YOU have pressed the LAUNCH button? 🚀🐶 Yes or no? 👇*, más un dato curioso comprobado. Va al final de `youtube.txt`.
- **Miniatura que invite a hacer clic:** una cara grande con emoción (Laika con una lágrima), un elemento que cuente la historia de un vistazo (el camino a casa tachado con una X roja) y Mauricio en shock delante. Usa fondo oscuro con un halo brillante detrás de la cara y contraste azul con naranja.
- **Miniatura que no se pueda saltar** (pedido para *Hummingbird*): una paradoja en 2 palabras (*FROZEN ALIVE*) y una imagen que parezca lo peor (el colibrí boca arriba como muerto) con una pista de que no lo es (un corazón rojo que aún late dentro). Mauricio horrorizado la señala. Para *Hummingbird* el usuario pidió **amarillo y verde**: halo amarillo detrás del personaje que pasa a verde oscuro en los bordes, la primera palabra en amarillo y la segunda en verde neón, siempre con contorno negro grueso.
- **Miniatura naranja que compara** (pedido para *Blue eyes*): el usuario pidió una miniatura **de color naranja** que **compare los ojos verdes con los azules y los marrones**. Halo naranja brillante en el centro que pasa a naranja quemado y casi negro en los bordes. Tres ojos grandes y brillantes, cada uno con su etiqueta de color (BROWN, GREEN, BLUE): los dos normales arriba y el protagonista abajo, más grande y con brillo, con un «?» rojo y una flecha roja. Mauricio en shock lo señala. Las 2 palabras van en blanco con contorno negro grueso, que se lee mejor que el amarillo sobre naranja. Cuando el tema sea una comparación, pon las opciones lado a lado y destaca la sorprendente.
- **El título siempre como pregunta** con una palabra en mayúsculas que asuste: *Why Do Hummingbirds Almost DIE Every Night?* Guarda 2 títulos de reserva en `youtube.txt`.
- **Primera línea de la descripción = mini historia con suspenso** (se ve antes de «más»): *I found her hanging upside down from my feeder. Frozen. Not moving. Then her heart started beating again…*
- **Comentario fijado fácil de contestar** que te ponga en la escena (*Be honest: would YOU have thought she was dead? Yes or no?*) y un dato que te compare con el animal (*slower than YOUR heart is beating right now*).
- **La hora:** el público es de EE. UU., así que se piensa en la hora del Este (ET).
  - Entre semana, publica a las **14:00–16:00 ET**, para que YouTube pruebe el video antes del pico de las 17:00–21:00.
  - El fin de semana, a las **10:00–12:00 ET**. Viernes, sábado y domingo van bien para curiosidades.

  | Dónde | 14:00–16:00 ET es… |
  |---|---|
  | México (CDMX) | 13:00–15:00 |
  | Colombia, Perú, Ecuador | 14:00–16:00 |
  | Venezuela, Bolivia | 15:00–17:00 |
  | Argentina, Chile, Uruguay | 16:00–18:00 |
  | España | 20:00–22:00 |

- **Si arranca lento, no lo borres ni lo vuelvas a subir.** Los Shorts pueden despegar al 2.º o 3.er día. Con datos del canal, mira **YouTube Studio → Estadísticas → Audiencia → "Cuándo están tus usuarios en YouTube"**.
- **Nunca añadas una canción de tendencia en la app.** Los Shorts de más de 1 minuto con un reclamo de copyright se bloquean.

---

## 7. Videos hechos

| Carpeta | Tema | Gancho | Estado |
|---|---|---|---|
| `no-pain/` | Un niño en Pakistán que no sentía dolor (CIPA, gen SCN9A, analgésico de 2025) | "What would YOUR life be like if you couldn't feel pain?" | **Terminado:** `out/no-pain_with_music.mp4`, `thumbnail.jpg`, `youtube.txt` |
| `yamaguchi/` | Tsutomu Yamaguchi, que sobrevivió a Hiroshima y a Nagasaki y vivió hasta los 93 | "What would YOU do if you survived an atomic bomb, and then a second one hit?" | **Terminado:** `out/yamaguchi_with_music.mp4`, `thumbnail.jpg` ("BOMBED TWICE"), `youtube.txt`. Toma B, música "Investigations", 52 planos en 71 s. El derrame del té es el gancho, el segundo destello y el final, así el bucle es perfecto. **Ojo:** en este render todos los efectos de sonido suenan juntos en los 2 primeros segundos (el mismo error que tuvo *Laika*). Si se vuelve a renderizar, hay que corregirlo. |
| `laika/` | Laika, la perra que la URSS mandó al espacio sin forma de volver (1957) | "He launched a dog into space, with no way back?" | **Terminado:** `out/laika_with_music.mp4`, `thumbnail.jpg` ("NO RETURN"), `youtube.txt`. Toma B, música "Investigations" sin cortes, 45 planos en 65 s. En el primer segundo, Mauricio cosmonauta pulsa LAUNCH y la cámara hace zoom hasta Laika en la ventanilla del cohete. El último plano es justo antes, así que el video vuelve al principio sin corte. La muerte de Laika no se muestra: se apaga la luz de la cápsula y Mauricio se quita el gorro. |
| `goldfish/` | Qué pasa si tiras tu pez dorado a un lago: crece hasta el tamaño de un balón y se vuelve plaga (Burnsville, Minnesota, 2021; el alcohol bajo el hielo) | "She dumped her tiny goldfish into a lake." | **Terminado:** `out/goldfish_with_music.mp4`, `thumbnail.jpg` ("MONSTER FISH"), `youtube.txt` (título corto *Why Do Goldfish Get HUGE in Lakes?*). Miniatura con colores saturados: pez naranja gigante con fauces y dientes sobre agua verde neón, la pecera pequeña con una flecha roja hacia él, siluetas oscuras de peces con ojos brillantes y Mauricio en shock. Toma A de "Adam – Radio Announcer", música "Sneaky Snitch" sin cortes, 38 planos en 54 s. Gancho: la niña lanza la pecera y un zoom sube con el pez; chapoteo en "lake". Mauricio es el pescador que saca al pez gigante. El último plano es el impulso de la niña justo antes del primero, así el video vuelve al principio. Ninguna toma dijo «Now you know», así que termina en «keep the bowl». |
| `hummingbird/` | Qué pasaría si fueras un colibrí: corazón a 1.200 latidos por minuto, cada noche entra en letargo (torpor) para no morir de hambre; récord en los Andes a 3 °C | "She was hanging upside down from my feeder." | **Terminado:** `out/hummingbird_with_music.mp4`, `thumbnail.jpg` ("FROZEN ALIVE", amarillo y verde), `youtube.txt` (título *Why Do Hummingbirds Almost DIE Every Night?*). Toma A, música "Sneaky Snitch" sin cortes, 38 planos en 49 s. El gancho es el colibrí entrando como un rayo en una flor roja con zoom de choque en el primer segundo; corta en "down" al colibrí colgando del comedero. Mauricio se convierte en colibrí (¡POOF!) en "If you were her". El último plano repite el vuelo hacia la flor para el bucle. |
| `blue-eyes/` | Los ojos azules no tienen azul: una bebé nace con ojos celestes y al año son marrones; la melanina, la luz que rebota como en el cielo y el único antepasado de ojos azules | "She was born with bright blue eyes, like two tiny pieces of sky." | **Terminado:** `out/blue-eyes_with_music.mp4`, `thumbnail.jpg` ("ZERO BLUE", rehecha en naranja: compara ojos marrones, verdes y azules; el azul grande con «?» rojo y Mauricio señalándolo), `youtube.txt` (título *Why Do Blue Eyes Have ZERO Blue in Them?*). Toma A del usuario de "Adam – Radio Announcer" (más corta y con más variación de tono que la B), música "Investigations" sin cortes, 40 planos en 50 s, sin blur. Re-renderizado con tonos de piel realistas y variados en todos los invitados (Mauricio sigue igual). Gancho: la bebé abre los ojos en la cuna y un zoom fuerte entra en su iris brillante. Mauricio es el doctor de la familia: contesta el teléfono, examina sus ojos con lupa, bucea dentro del iris y vuelve a la Edad de Piedra. El último plano es la cuna justo antes del primero, así el video vuelve al principio. Las tomas no dicen «Zero» ni «Now you know»: el sello ZERO y el guiño de Mauricio quedan en silencio. |
| `ocean-sizes/` | Seis criaturas del océano, cada una más grande: caballito de mar pigmeo (1,5 cm), tortuga verde, salmón real, tiburón blanco, calamar gigante y ballena azul (30 m, la lengua pesa como un elefante y come krill); adelanto del megalodón para la parte 2 | "Six ocean creatures. Each one bigger than the last." | **Terminado:** `out/ocean-sizes_with_music.mp4`. Miniatura `thumbnail.jpg` («TINY TITAN» en amarillo) y `youtube.txt` (título *How BIG Do Ocean Creatures Get?*). Toma B de "Adam – Radio Announcer" acelerada 1,22× (con `--silence-db -30`), música "Hyperfun" sin cortes, 48 planos en 53 s, sin blur. Gancho: la sombra de la ballena pasa rozando a Mauricio buzo, zoom de choque y aparecen las seis siluetas de pequeña a enorme, la última se sale de la pantalla con «#6 ?». Mauricio es el buzo que baja del arrecife a la oscuridad (con linterna) y compara cada tamaño: uña, fila de caballitos, un niño, un autobús escolar, un elefante en una báscula, un dedo con krill. El último plano repite la pasada de la ballena justo antes del primero, así el video vuelve al principio. |
| `cobra-effect/` | El efecto cobra: en la India británica pagaban una rupia por cobra muerta, la gente empezó a criarlas, el pago se canceló y soltaron miles; giro: Hanói, 1902, colas de rata | "This officer is about to make the WORST deal in history!" | **Terminado:** `out/cobra-effect_with_music.mp4`, miniatura `thumbnail.jpg` («MORE COBRAS»: una cobra + moneda → flecha roja → enjambre, cobra gigante atacando y Mauricio en shock) y `youtube.txt` (título «Why Paying for Dead Cobras Made MORE Cobras»). Pulido: cobras que dan miedo (pupilas rasgadas, colmillos largos, boca abierta, poses distintas en grupo), más espacio entre palabras en los subtítulos, plano de archivo «NO PROOF» con Mauricio entero, vista aérea de patios con cestas y cobras, solo efectos permitidos; −14,0 LUFS, pico −1,9 dBFS. Toma B de "Adam – Radio Announcer" (primera frase más fuerte y aguda, más corta), pausas recortadas y 1,06× (50,8 s), música "Scheming Weasel (faster)" sin cortes, 42 planos en 51 s, sin blur. Gancho: el oficial deja caer la bolsa de monedas sobre el escritorio mientras una cobra se alza delante con zoom de choque, y «1 RUPEE PER DEAD COBRA» en pantalla desde el fotograma 0. Mauricio es el vecino listo que cría cobras, cobra el dinero, entra en pánico cuando las sueltan y se encoge de hombros en el giro. El último plano es el instante antes del primero (bucle). Los tiempos de palabra salieron de una alineación forzada con pocketsphinx (`align.py`) porque la descarga del modelo de Whisper estaba bloqueada. |
| `caracoles/` | Caracol gigante africano en Miami: una niña suelta un caracolito en 1966 y 7 años después son 18.000; Florida gasta 10 años y 1 millón; vuelven en 2011 (168.000 caracoles, 23 millones) | "She left one TINY pet snail in her garden." | **Terminado:** `out/caracoles_with_music.mp4`. Toma B de ElevenLabs acelerada ×1.18 (54,7 s), música "Sneaky Snitch" sin cortes, 41 planos con los mismos tiempos que *Goldfish* (THE END en 4,0 s, WRONG en 4,9 s, revelación en 14,8 s). Gancho: la niña lanza el frasco y zoom de choque al caracol en el aire; el último plano repite el lanzamiento para el bucle. Mauricio narra y actúa como inspector de caracoles (uniforme caqui). En el guion es UN caracol; la historia real fueron tres (va en la descripción). `youtube.txt` listo; falta la miniatura. |

Los siguientes temas están en `ideas.md`.
