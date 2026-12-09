# Guía "Fórmula Goldfish": estructura medida + prompt para repetirla

Sale de analizar los dos videos con más vistas del canal, parte por parte:

| Video | Vistas | Duración | Se quedaron viendo | % medio visto | CTR |
|---|---|---|---|---|---|
| *Why Do Goldfish Get HUGE in Lakes?* | 36,405 | 55 s | 76.0% | 80.5% | 6.11% |
| *Why Do Blue Eyes Have ZERO Blue in Them* | 8,059 | 51 s | 76.4% | 82.3% | 1.44% |

(Datos de YouTube Studio, 11 nov – 9 dic 2026.) Los videos, guiones y tiempos salen de la rama `origin/claude/gifted-allen-cff38r` (carpetas `goldfish/` y `blue-eyes/`).

Lo que **no** sé: la curva de retención segundo a segundo. Todo lo de abajo viene del guion, los tiempos palabra por palabra, la lista de planos y los fotogramas, comparados con los totales de Studio.

---

## 1. La estructura: 10 bloques

Los dos videos siguen la misma secuencia. Estos son sus tiempos reales.

| # | Bloque | Qué hace | *Goldfish* (54.4 s) | *Blue Eyes* (50.3 s) | Regla general (50–55 s) |
|---|---|---|---|---|---|
| 1 | **ACCIÓN** | Frase 1 con pronombre y acción. Fotograma 0 ya en movimiento. Zoom al héroe. | 0–2.95 s: "She dumped her tiny goldfish into a lake." | 0–3.95 s: "She was born with bright blue eyes, like two tiny pieces of sky." | 0–4 s. 2 planos. La palabra "tiny"/"small" promete el contraste. |
| 2 | **EXPECTATIVA** | Se construye un final feliz. | 2.95–5.38 s: "Set it free. Happy ending, right?" | 3.95–4.72 s: "Perfect, right?" | 1–2.5 s. Colores cálidos, pausas de 0.3–0.5 s. |
| 3 | **RUPTURA** | Se rompe la expectativa. Es el mayor golpe del video. | **5.38–6.15 s: "Wrong."** (plano de 0.77 s, 0.58 s de silencio antes, todo en gris + sello rojo) | 4.72–6.28 s: "One year later, they were brown." | Entre **5 y 6.5 s**, después de la ventana de 3 s. Plano de ~0.8 s con silencio antes. |
| 4 | **HISTORIA Y REVELACIÓN** | Mauricio vive la historia en primera persona. La revelación se retrasa con suspenso. | 6.15–15.4 s. Suspenso (silueta con ojo) y **revelación a los 13.8 s**: "Now the size of a football." | 6.28–11.18 s: el papá llama asustado, "Nope. Same baby." | Revelación o respuesta a la pregunta entre **13 y 15 s**, con un objeto de comparación conocido. |
| 5 | **PREGUNTA** | Segundo gancho. | 15.4–16.0 s: "How?" (plano de 0.6 s) | 19.36–22.4 s: "But here's the crazy part. Blue eyes have no blue in them." | Un gancho entre los **15 y los 20 s**. |
| 6 | **EXPLICACIÓN** | Una analogía cotidiana, con imágenes. Dato nuevo cada 1.5–2 s. | 16.0–24.35 s: "In a tank…", "all-you-can-eat buffet" | 11.18–19.36 s (melanina) y 22.4–30.9 s (luz que rebota, "like the sky") | Máximo ~8 s seguidos de explicación, y siempre con una imagen nueva por plano. |
| 7 | **ESCALADA** | De uno a miles. Enumeraciones con una imagen por palabra. | 24.35–36.1 s: "And it wasn't alone…", huevos, "Plants, bugs, other fish's eggs", sopa verde | 30.9–44.6 s: de **una** persona a **millones** en 4 planos | ~10–12 s. Cada plano sube la escala. |
| 8 | **PRUEBA REAL** | Lugar y fecha reales con una autoridad. | 36.1–41.95 s: Minnesota, una ciudad "begged people" | 36.98–41.0 s: "Scientists think…" | ~5 s. |
| 9 | **GIRO** | Segundo gancho anunciado, absurdo y apto para niños. | **41.95–47.95 s: "And the weirdest twist?"** el pez borracho | (el giro es el ancestro único, dentro del bloque 7) | Entre los **40 y los 48 s**. |
| 10 | **CIERRE + BUCLE** | Qué hacer, la moral, y la frase que cierra el círculo. | 47.95–54.4 s: "Give it to a pet store. Never a lake. … keep the bowl." | 44.62–50.3 s: "So her dad relaxed… But I'll never forget the day." | ~6 s. **El último plano es el instante justo antes del fotograma 0.** |

Los "problemas" (ganchos intermedios) están, en *Goldfish*, a los **15.4** ("How?"), **24.4** ("And it wasn't alone"), **28.95** ("They eat everything") y **42** ("weirdest twist"). Es el mismo ritmo que la idea de poner "But there's a problem" a ~0:15 y "another problem" a ~0:29, pero aquí cada uno es una pregunta o una escalada, no la frase fija.

---

## 2. Medidas que son idénticas en los dos videos

**Formato y ritmo**
- 1080×1920 vertical, 30 fps, 50–55 s.
- 38–40 planos. Media de 1.26–1.43 s por plano; el más corto 0.4 s y el más largo 2.7 s.
- Palabras por segundo: ~3 (170–180 palabras en total).
- Pausa más larga: ≤0.8 s. Nunca hay aire muerto.
- Transiciones: `cut` ~45% (18), `whip` ~30% (11–12), `flash` 10–17% (4–7), `iris` ~8% (3–4), `slide` 0–1. El `iris` va en saltos de lugar o tiempo ("A few years later", "In a tank", "Minnesota"); el `flash` en revelaciones y cambios de ánimo.
- `noBlur: true`, `fade: false`, `cutSfx: false`, `vignette .16–.18`, `grain .03`.
- Cámara en movimiento en **todos** los planos (zooms, empujes, whips). El plano 1 es un *crash zoom* de ~0.5 s que sigue al héroe.

**Subtítulos**
- `captionStyle: {size: 80, maxW: 920}`; 1–4 palabras por línea, mayúsculas blancas con contorno negro, la **palabra clave en rojo** (`*palabra*` en `captions.txt`), cada palabra en su tiempo exacto (`tools/caps.py`).
- Los videos originales pusieron `capY` entre 1500 y 1780. La regla posterior (lección de *Ocean sizes*) es **`capY` ≤ 1450**, porque la interfaz de Shorts tapa la parte de abajo. Usa la regla nueva.
- Un solo texto grande en pantalla a la vez (banner o sello) además del subtítulo.

**Audio**
- Voz: ElevenLabs v4 **"Adam – Radio Announcer"**, estabilidad 74, similitud 85. Se generan 2 tomas y se elige la más corta con más variación de tono. Se acelera con `tools/tighten.py` (*Goldfish*: `--tempo 1.09 --sentence .22 --comma .12 --keep "right?=0.28" "wrong.=0.34" …`; *Blue Eyes*: ~1.2×).
- Música: solo Kevin MacLeod (`Mauricio-New-Plantels/music/`), de principio a fin, sin cortes ni cambio de velocidad: `vol: .19, duck: .35, duckAttack: .15, duckRelease: .9, fadeIn: .02, fadeOut: .35`. *Goldfish*: "Sneaky Snitch". *Blue Eyes*: "Investigations".
- Efectos: pocos y suaves (whoosh, pop, splash, sello, corazón, nota de piano), repartidos por todo el video, en segundos **desde el inicio de cada plano**. Revisar `out/NAME_events.json`.
- Mezcla final: ~-14 LUFS, pico real por debajo de -1 dBFS.

**Personajes y mundo**
- **Mauricio** con `mauricio.js`, de cuerpo entero o medio cuerpo, **nunca en un círculo**. Es el narrador y también vive la historia (pescador, doctor), y mueve los labios con la voz cuando sale.
- Invitados con tono de piel realista y fijo en todos los planos (`skinTone`); Mauricio conserva su cabeza blanca.
- **Un mundo principal** con 5–7 sets en capas con parallax, cada uno con algo siempre en movimiento (nubes, patos, libélulas, burbujas, gente al fondo). Sin huecos vacíos, ni siquiera en las escenas oscuras.
- Sin muertes, sin sangre. Los giros peligrosos se muestran como humor ("HIC!").

**Fotograma 0 y bucle**
- Una sola función dibuja el plano 1 y el último plano (el impulso justo antes), con un parámetro de tiempo `u` negativo antes de la acción. Así el video repite sin corte.
- El héroe ocupa buena parte del encuadre y contrasta con el fondo (pez naranja sobre agua azul; ojo azul brillante sobre crema).

**Miniatura** (1080×1920, `tools/stills.js`)
- *Goldfish*: dos palabras en amarillo `#FFE14D` con contorno negro grueso ("MONSTER FISH"), el pez pequeño en su pecera → flecha roja → el pez gigante con la boca abierta en agua verde tóxica, siluetas amenazantes al fondo y Mauricio en shock.
- *Blue Eyes*: "ZERO BLUE" blanco con contorno negro, halo naranja, tres ojos (BROWN, GREEN arriba y un BLUE gigante abajo con "?") y flecha roja.
- Se tiene que entender **sin leer**: antes → después.

**Publicación** (`youtube.txt`)
- Título: pregunta con palabras de todos los días y **una** en MAYÚSCULAS ("Why Do Goldfish Get HUGE in Lakes?").
- Descripción: línea 1 = el gancho en una frase con suspenso; luego los datos; "Now you know. 🧠"; crédito de la música; 5 hashtags.
- Comentario fijado: pregunta de sí/no + un dato curioso.

---

## 3. Lo que sale idéntico y lo que no

- **Sale igual:** estructura de 10 bloques con sus tiempos, número y duración de planos, transiciones, cámara, estilo de subtítulos, música y mezcla, forma de la miniatura, formato de la publicación.
- **No puede salir igual:** los dibujos y el guion de cada tema (otro animal, otro mundo, otra revelación) y la voz, porque la genera el usuario en ElevenLabs y me manda el MP3.
- **Cómo mantenerlo parecido:** el prompt exige copiar la estructura de bloques y las medidas anteriores, y revisar al final una lista de comprobación.

---

## 4. El prompt (cópialo y rellena los {huecos})

```text
Hazme un Short de Curiosities By Mauricio con la FÓRMULA GOLDFISH. Debe salir idéntico en estructura, ritmo, tiempos, cámara, estilo y calidad a los videos goldfish/ y blue-eyes/. No inventes otra estructura ni cambies las medidas.

DATOS (los relleno yo):
- Carpeta: {slug}
- Título: Why Do {X} Get HUGE in {Y}?  (una palabra en MAYÚSCULAS, palabras de todos los días)
- Protagonista: {she / he / they, quién es}
- Acción pequeña y cotidiana (frase 1): {…}
- Creencia popular que se rompe ("right? → Wrong."): {…}
- Revelación visual y objeto de comparación: {…, "the size of a football"}
- Mundo principal (un solo lugar, 5-7 sets): {…}
- Giro raro ("And the weirdest twist?"), absurdo y apto para niños: {…}
- Dato real con lugar y año: {…}
- Qué hacer ("Give it to a pet store. Never a lake."): {…}
- Pregunta de sí/no para el comentario fijado: {…}
- Música (solo Kevin MacLeod): {Sneaky Snitch / Investigations / …}

PASO 0 — Preparar
Comprueba que existen goldfish/, blue-eyes/ y Mauricio-New-Plantels/ con tools/caps.py, tighten.py, words.py, build.js. Si faltan, trae la rama origin/claude/gifted-allen-cff38r (git merge). Usa SOLO Mauricio-New-Plantels (mauricio.js, cast.js, templates.js), nunca las plantillas viejas. Lee goldfish/video.js, shots1.js y base.js como molde. No vuelvas a renderizar videos ya terminados.

PASO 1 — Guion (para ElevenLabs v4, voz "Adam – Radio Announcer", estab. 74, simil. 85)
Escríbelo en inglés, con una etiqueta de emoción [entre corchetes] antes de cada idea, 165-180 palabras, y guárdalo en {slug}/narration_elevenlabs.txt. Sigue estos 10 bloques con estos tiempos (50-55 s tras acelerar la voz):
 1. ACCIÓN 0-3 s: frase 1 con pronombre + acción + la palabra "tiny"/"small". [intrigued]
 2. EXPECTATIVA 3-5.4 s: "...Happy ending, right?" [mischievous]
 3. RUPTURA 5.4-6.2 s: "Wrong." [serious]  (plano de 0.8 s, silencio antes)
 4. HISTORIA 6.2-15 s: Mauricio en primera persona ("A few years later, I...") con suspenso; REVELACIÓN a los 13-15 s con objeto de comparación. [dramatic] [nervous] [surprised]
 5. PREGUNTA ~15.4 s: "How?" o "But here's the crazy part." [curious]
 6. EXPLICACIÓN 16-24 s: una analogía cotidiana ("all-you-can-eat buffet"). [curious] [excited]
 7. ESCALADA 24-36 s: "And it wasn't alone." de uno a miles; una enumeración con una imagen por palabra. [amazed] [dramatic]
 8. PRUEBA REAL 36-42 s: lugar y año reales y una autoridad. [serious]
 9. GIRO 42-48 s: "And the weirdest twist?" [surprised]
10. CIERRE 48-54 s: qué hacer, la moral, y una frase que vuelva al inicio. [hopeful] [playful] [confident]
Prohibido: "Did you know", "This sounds made up", empezar susurrando o gritando, "..." y etiquetas lentas como [whispers]; solo un [pause] como máximo; números en palabras; muerte o sangre.
Antes de seguir, enséñame: la tabla de 10 bloques con sus segundos, el guion con su recuento de palabras y la idea de miniatura (antes → después). Luego PÍDEME las 2 tomas de ElevenLabs (MP3) y espera.

PASO 2 — Voz y subtítulos (cuando te pase los MP3)
Elige la toma más corta con más variación de tono. Haz words.py → tighten.py (--tempo 1.09 --sentence .22 --comma .12 --keep "right?=0.28" "wrong.=0.34" y las pausas dramáticas) → words.py otra vez. Crea captions.txt con 1-4 palabras por línea y *rojo* en las palabras clave, y genera caps.json con caps.py. capY ≤ 1450 (zona segura de Shorts), un solo banner o sello grande a la vez.

PASO 3 — Planos
Haz 38-40 planos de 1.2-1.5 s de media (mínimo 0.4 s, máximo 2.7 s) que sumen la duración exacta de la voz. Mezcla de transiciones: ~45% cut, ~30% whip, 10-17% flash, ~8% iris (iris en saltos de lugar o tiempo, flash en revelaciones), 0-1 slide. noBlur: true, fade: false, cutSfx: false, vignette .16-.18, grain .03, captionStyle {size:80, maxW:920}. Cámara en movimiento en TODOS los planos.
 - Plano 1 = ACCIÓN en el fotograma 0 + crash zoom al héroe (~0.5 s); el último plano es el instante justo antes (misma función con u negativo) para que haga bucle. Sin negro ni fundido.
 - El héroe grande en el encuadre y con contraste fuerte con el fondo (colores complementarios; nada verde sobre verde).
 - Plano de RUPTURA: todo en gris + sello rojo "WRONG." (o equivalente).
 - Revelación con comparación visual y un golpe (rayos o flash) con ~0.6 s de silencio antes.
 - Mauricio con mauricio.js, cuerpo entero o medio cuerpo, NUNCA en un círculo; vive la historia y mueve los labios con la voz. Invitados con tono de piel realista y fijo.
 - Un mundo principal con 5-7 sets en capas (parallax), todos llenos y con movimiento continuo, sin huecos ni escenas negras vacías. Apto para niños.
 - Efectos de sonido pocos y suaves, en segundos desde el inicio de cada plano, repartidos por todo el video.
 - Música Kevin MacLeod de principio a fin, sin cortes ni cambio de velocidad: vol .19, duck .35, duckAttack .15, duckRelease .9, fadeIn .02, fadeOut .35. Crédito en la descripción.

PASO 4 — Revisar ANTES de renderizar (y corregir)
 - Hoja de contactos con tools/stills.js: sin subtítulos tapando caras, sin huecos, héroe grande en los primeros 2 s.
 - {slug}/out/*_events.json: los efectos repartidos por todo el video, no amontonados al inicio.
 - Cuenta: planos, duración media, transiciones, palabras por segundo, pausa más larga (≤0.8 s). Compáralos con goldfish y blue-eyes y dime si me salgo.
Luego renderiza (node tools/build.js ../{slug}/video.js, ~8 min) y comprueba el audio: ~-14 LUFS, pico < -1 dBFS.

PASO 5 — Miniatura y publicación
Miniatura 1080×1920 con tools/stills.js: 2 palabras en un solo color (amarillo #FFE14D con contorno negro grueso, o blanco con contorno negro), el "antes" pequeño → flecha roja → el "después" gigante, colores saturados, siluetas amenazantes al fondo y Mauricio en shock. Debe entenderse sin leer.
Escribe youtube.txt: TÍTULO, descripción (línea 1 = el gancho con suspenso, los datos, "Now you know. 🧠", crédito de música, 5 hashtags) y COMENTARIO FIJADO (pregunta de sí/no + un dato curioso).

ENTREGA: carpeta {slug}/ con video.js, base.js, chars.js, sets.js, shots1.js, shots2.js, narration_elevenlabs.txt, captions.txt, caps.json, words.json, voice.mp3, thumbnail.jpg y youtube.txt, más out/{slug}_with_music.mp4. Haz commit en la rama de la sesión.
```

---

## 5. Antes de usar el prompt

1. Las carpetas `goldfish/`, `blue-eyes/` y las herramientas más nuevas del kit **no están en la rama de esta sesión**: están en `origin/claude/gifted-allen-cff38r` (la rama más completa: contiene a `confident-gauss-etyj26` y `relaxed-wozniak-eli6uo`, que también tienen esos videos). También trae `el-comandante/`, con las reglas de producción. El paso 0 del prompt las trae con un `git merge`.
2. Elige el tema con los 4 criterios de `el-comandante/formula-goldfish.md` (cotidiano, acción pequeña → consecuencia enorme, creencia popular, antes/después dibujable) y **diseña la miniatura primero**: *Blue Eyes* tuvo el mismo gancho que *Goldfish* y 9 veces menos impresiones por su miniatura.
