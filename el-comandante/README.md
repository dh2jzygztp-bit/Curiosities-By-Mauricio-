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
- **Rápido:** un plano nuevo cada 1–2 segundos, con muchos cambios de cámara. *No Pain* tiene 50 planos en 70 s, uno cada 1.4 s.
- **Duración:** 60 s o más está bien. "Más rápido" significa acelerar la voz, los cortes y la música, no recortar la historia.
- **Sin blur en ningún sitio** (`noBlur: true`). La profundidad viene de las capas 2.5D y los movimientos de cámara.
- **Espacios amplios pero llenos:** sin huecos vacíos y todo vivo. Gente al fondo, partículas, pájaros, cometas, vapor, etc.
- **Caras de Mauricio bien hechas y naturales.** Calidad antes que cantidad de escenas. Las animaciones del cuerpo humano tienen que estar bien hechas.
- **Mauricio toon (`style:'tall'`)** (el usuario pidió primero: "agarra el estilo de personaje y crea plantillas de mauricio con esa animación en 2D nuevas" y después: "mejora a mauricio, hazlo con el mismo estilo de animacion de la primera miniatura"). Es el Mauricio de los videos nuevos: dibujado como el personaje de la primera miniatura de *rabbits-australia* (ojos enormes con pupilas ovaladas, sonrisa gigante con dientes y lengua, línea gruesa y colores planos, mangas anchas con puños doblados, antebrazos finos como fideos, guantes de dedos largos, piernas largas y botas redondas). Es el mismo Mauricio (cabeza blanca, mechón oscuro, chaqueta verde con el "?", pantalón naranja, guantes blancos), con las 27 expresiones, así que las reglas de arriba valen igual. Se activa con `VIDEO({style:'tall'})` (ya viene puesto en `videos/_template.js`) y entonces **todos** los Mauricios, también los primeros planos (`talk`, `react`, `think`, `nope`…), salen así; también hay tomas propias: `hero`, `walk`, `present`. Los detalles y las poses están en el README del kit ("The toon Mauricio") y en `docs/sheet_tall.png`, `docs/sheet_toon_arms.png`, `docs/sheet_toon_faces.png`, `docs/sheet_toon_busts.png`; la demo es `Mauricio-New-Plantels/out/tall-demo.mp4`. La miniatura de *rabbits-australia* ya usa este Mauricio. Con sombrero, sube el ala unas 12 unidades para que se vean las cejas.
- **Los accesorios de Mauricio se ven limpios** (lo pidió el usuario con *rabbits-australia*: "el sombrero de Mauricio se ve muy raro, ensucia al personaje"). Un sombrero, un casco o cualquier cosa que se dibuje en la cabeza (`over` en `mauHead`) no puede tapar los ojos ni las cejas, ni llevar cosas colgando delante de la cara. Tiene que verse bien en el busto grande (escala 2) y con las expresiones extremas (`wow`, `shock`, `angry`, `laugh`…). Antes de usarlo, dibuja la cabeza con las 12 expresiones y revísalo.
- **Zona segura de YouTube Shorts** (la pidió el usuario con *rabbits-australia*: "los subtítulos están muy abajo, recuerda que el formato es un Short"). El lienzo es de 1080×1920, pero la app de Shorts dibuja su interfaz encima: la barra de arriba (y < ~190), el título, el canal y el botón de suscribirse abajo (y > ~1500) y los botones de like, comentarios y compartir a la derecha (x > ~950, entre y 900 y 1500). Esos números son una aproximación; la interfaz cambia con las versiones de la app. Por eso:
  - **Subtítulos:** `capY` ≈ **1250** (nunca por debajo de ~1380) y `captionStyle: {size: 76, maxW: 860}`, para que las frases largas no lleguen a la columna de botones.
  - **Caras, pies y acción** entre y ≈ 250 y ≈ 1480. En los bustos, el centro de la cabeza en y ≈ 900–1050, para que la barbilla quede por encima del subtítulo.
  - **Objetos clave** (la caja, los números, los botones SÍ/NO) por encima de y ≈ 1500 y fuera de x > 950. **Banners y números grandes** a partir de y ≈ 260.
  - **Si un plano pide otro `capY`** para no tapar algo (por ejemplo, los conejos a los pies de Mauricio), cámbialo solo en ese plano. En *rabbits-australia* fueron 1020 y 1330.
  - **En el código:** `rabbits-australia/base.js` tiene `NP.SAFE = {z: .9, y: 110}`, que aleja y baja un poco todas las cámaras del mundo (`NP.camAt`), para que Mauricio y la acción queden en esa franja.
  - **Para comprobarlo:** `tools/safezone.py` (en el kit) dibuja las zonas rojas y la caja del subtítulo sobre los fotogramas de `tools/stills.js`.
- **Más personajes y un gancho más fuerte** (lo pidió el usuario con *koi-giant*: "añadele mas personajes, mejora el gancho, mejora al pez koi que se vea diferente y tenebroso"). Mauricio no está solo en el plano: casi cada escena tiene invitados que reaccionan (vecinos, trabajadores, cazadores, un científico, un guardián…), cada uno con su cara y su gesto. El gancho abre con un zoom brusco sobre lo que lanza el niño y con las caras de Mauricio y del niño visibles en el primer fotograma. **Un animal que es la amenaza se dibuja distinto de la versión linda** (el koi gigante: cuerpo negro con manchas, ojos amarillos, dientes y bigotes negros) y se muestra primero lindo y pequeño para que el contraste sea el gancho. Los contadores animados llegan a su cifra final **antes** de que acabe el plano.
- **El final** dice "Now you know", y el último plano es igual al primero para que el reel se repita en bucle.
- **Variante del final, para conseguir comentarios** (la pidió el usuario con *rabbits-australia*): en vez de "Now you know" (y sin "like and subscribe"), el video cierra con **una pregunta concreta que invita a comentar**, por ejemplo "Be honest: would YOU have opened that box?". Que sea barata de contestar y que no suene a petición. El último plano sigue siendo igual al primero, para el bucle.
- **La música** sale solo de las pistas de Kevin MacLeod en `Mauricio-New-Plantels/music/`, con el crédito en la descripción.
- **Apto para menores:** sin sangre, los cuchillos como truco de magia y la muerte nunca se muestra.

---

## 3. Estilo visual del Comandante

Esto sale de los 6 fotogramas que estudiamos:

- **Personajes:** cabezas redondas blancas, contorno oscuro grueso, ojos grandes y simples, guantes blancos de dibujo animado, y una sonrisa pícara con los párpados medio caídos. Los invitados de `cast.js` siguen este estilo. **Mauricio conserva su propio diseño** para que el canal sea reconocible.
- **2.5D:** escenarios muy detallados, paleta cálida, rayos de luz suaves y movimientos de cámara lentos con parallax. Ellos desenfocan el fondo; **nosotros no** (regla del usuario).
- **Texto:**
  - **Banner superior:** caja crema con mayúsculas rojas gruesas, para lugares, edades y títulos. En el kit es `P.cbanner` (`no-pain/props.js`).
  - **Subtítulos:** 1–3 palabras a la vez, mayúsculas blancas con contorno negro y la **palabra clave en rojo** (`*palabra*`). Van en el tercio de abajo pero **dentro de la zona segura de Shorts** (`capY` ≈ 1250 de 1920; la mitad exacta de la pantalla es 960), nunca pegados al borde de abajo, donde los tapa el título del Short.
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
- **La voz:** ElevenLabs **"Jarnathan – Confident and Versatile"**. Según el nombre del archivo, los ajustes fueron estabilidad 50, similitud 75 y v4.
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
   - Cada plano pone sus propios efectos de sonido.
4. **Las transiciones:** usa `cut`, `whip`, `flash`, `slide` e `iris`. Sin blur, evita `zoom` y `swirl`, porque dejan imágenes fantasma.
5. **La música:**
   - Ajustes: `tempo: 1.08`, `vol: .2`, `duck: .5`.
   - Se corta en los golpes de la historia: "Wrong." (con un rayado de disco), "Nothing.", "He didn't survive." (con una nota de piano) y justo antes del giro.
6. **Revisar antes de renderizar:** `tools/stills.js` hace una hoja de contactos de todos los planos. Corrige los subtítulos que tapen caras, las etiquetas mal puestas y cualquier hueco vacío. Después pasa los fotogramas por `tools/safezone.py`: ningún subtítulo, cara u objeto clave debe quedar en las zonas rojas que tapa la interfaz de Shorts.
7. **El render:** `node tools/build.js ../VIDEO/video.js` tarda unos 7 minutos para 70 s y escribe `out/VIDEO_with_music.mp4`.

---

## 6. Publicar

- **El título:** corto, con la persona o la historia: *The Boy Who Felt No Pain*. Otra opción, como hace Comandante, es usar el gancho hablado como título.
- **La miniatura** (1080×1920):
  - Solo **2 palabras, en un solo color**: amarillo `#FFE14D` con contorno negro grueso.
  - Debajo va la escena más fuerte (el niño riéndose sobre las brasas) con Mauricio en shock delante.
  - Se dibuja con el kit, igual que el video (`no-pain/thumb.js`). El título y la miniatura dicen lo mismo con palabras distintas.
  - **Si el usuario trae su propia imagen para la miniatura** (pasó con *rabbits-australia*: un banner rojo con "24 RABBITS = 200 MILLION" y otro personaje en medio), se respeta tal cual y **solo se cambia al personaje por Mauricio**, con el mismo sombrero y la misma cara que en el video. Se limpia el fondo donde estaba el personaje viejo y se dibuja a Mauricio con el kit encima. El ejemplo, con todos los pasos y scripts, está en `rabbits-australia/thumbnail/` (`clean_background.py`, `render_mau.js`, `compose.py`) y `rabbits-australia/thumb.js`.
- **La descripción:**
  - Lleva el gancho, 2–3 frases de la historia y "Now you know."
  - Después, el **crédito de la música**.
  - Al final, **exactamente 5 hashtags**. Los 3 primeros aparecen encima del título.
  - Ejemplo: `no-pain/youtube.txt`.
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
| `yamaguchi/` | Tsutomu Yamaguchi, que sobrevivió a Hiroshima y a Nagasaki y vivió hasta los 93 | "What would YOU do if you survived an atomic bomb, and then a second one hit?" | **Terminado:** `out/yamaguchi_with_music.mp4`, `thumbnail.jpg` ("BOMBED TWICE"), `youtube.txt`. Toma B, música "Investigations", 52 planos en 71 s. El derrame del té es el gancho, el segundo destello y el final, así el bucle es perfecto. |
| `rabbits-australia/` | 24 conejos soltados en Australia en 1859 que se volvieron cientos de millones (estructura "Goldfish": una acción pequeña con una consecuencia enorme) | "He let 24 rabbits loose on his farm… just for fun." | **Terminado:** `out/rabbits-australia_with_music.mp4`, `youtube.txt`. Toma "Adam – Radio Announcer" a 1.225× (55 s), música "Scheming Weasel (faster)", 41 planos en 55 s. El plano del gancho (el granjero abre la caja) es también el último, así el bucle es perfecto. **Cierra con una pregunta para comentar**, no con "Now you know". **Subtítulos y acción dentro de la zona segura de Shorts** (`capY` 1250). |
| `koi-giant/` | Un koi mascota soltado en un lago que se vuelve gigante (estructura "Goldfish": una acción pequeña con una consecuencia enorme) | "He dumped his tiny pet koi into a lake." | **Terminado:** `out/koi-giant_with_music.mp4`, `thumbnail.jpg` ("GIANT KOI"), `youtube.txt`. Voz de ElevenLabs a 1.225× (51.6 s), música "Sneaky Snitch", 44 planos en 52 s (uno cada 1.2 s). Tiene su propio paquete en la carpeta (`base.js`, `koi.js`, `chars.js`, `sets.js`, `shots1-3.js`): un koi tenebroso, 14 invitados y a Mauricio con 6 sombreros. El plano del gancho (el niño lanza el koi) es también el último, así el bucle es perfecto. Cierra con una pregunta para comentar. **Subtítulos y acción dentro de la zona segura de Shorts** (`capY` 1250). |

Los siguientes temas están en `ideas.md`.
