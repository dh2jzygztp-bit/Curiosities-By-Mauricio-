# ESTILO GOLDFISH

La receta para **cada video nuevo** del canal. Se hace con el kit [`Mauricio-New-Plantels/`](Mauricio-New-Plantels/). La implementación de referencia es [`goldfish-memory/`](goldfish-memory/) (*Why Can Goldfish REMEMBER You for Months?*), un video que el usuario aprobó tal cual. Si dudas en algo, copia lo que hace ese video.

## 1. Por qué este estilo

- *Why Do Goldfish Get HUGE in Lakes?* tiene **35.6K vistas**. La mediana de los demás shorts es de **~1.3K**: 17 de los primeros 19 se quedaron en 900–1.550 vistas, el lote de prueba que YouTube enseña a cada short.
- El goldfish retuvo el **82 %** del video visto y trajo 113 suscriptores. El **26 %** de sus vistas vino de búsqueda.
- El otro short que despegó (*Why Do Blue Eyes Have ZERO Blue in Them*, 8K vistas, 83 % visto) sigue la misma receta.
- Ningún short de más de 1:00 pasó de 1.550 vistas: retuvieron un 60 % de media, contra un 76 % de los cortos.
- Copiar el guion del goldfish para tortugas no copió su éxito. **El tema y el título pesan más que el guion.**

## 2. Tema y título

- **Tema:** una cosa cotidiana más una creencia que casi todo el mundo tiene y que es falsa (por ejemplo, "los peces de colores olvidan en 3 segundos"). Dos pruebas: ¿tu abuela creería lo contrario? ¿Alguien escribiría la pregunta en YouTube?
- **Título:** `Why Do/Can [cosa cotidiana] [UNA PALABRA EN MAYÚSCULAS] …?`. Sin emojis ni hashtags, con la gramática correcta. Ejemplos: *Why Do Goldfish Get HUGE in Lakes?* y *Why Can Goldfish REMEMBER You for Months?*
- **No respondas la pregunta del título antes de 0:15.** *Why Can't You Breathe and Swallow at the Same Time?* la respondió en 0:02 y solo retuvo un 47 % del video visto.

## 3. Guion: beats y tiempos

Duración: **48–50 s** (nunca más de 55 s). La voz lleva unas **160–165 palabras**. Los tiempos de la última columna son los reales de `goldfish-memory`.

| tiempo objetivo | beat | ejemplo (goldfish-memory) | real |
|---|---|---|---|
| 0–3 s | **Gancho:** una persona haciendo algo; el zoom va a la acción | "He tapped on the glass. Tap, tap, tap. Every single morning." | 0.03 |
| ~3–6 s | El mito, dicho por un personaje | "Relax, it forgets me in three seconds." | 3.57 |
| ~6–7 s | Falso final feliz y **"Wrong."** | "Harmless, right? Wrong." | 6.82 |
| 7–14 s | Bucle abierto: Mauricio dentro de la historia ve algo raro | "One day, I came over for breakfast… Hiding. From him." | 7.64 |
| **~15 s** | **"But there is a problem."** y el dato que rompe el mito | "Goldfish don't forget in three seconds. They remember for months." | 14.42 / 16.05 |
| ~23 s | El dato más raro | "In Israel, they even taught goldfish to drive." | 23.32 |
| **~29 s** | **"But there is another problem."** y el porqué | "Water carries sound better than air…" | 27.35 |
| [pause] | **El giro** que responde el misterio del principio | "And it remembered who did it." | 36.18 |
| **~40 s** | **Resolución**, con Mauricio actuando en la historia | "So I told him: stop tapping. Feed it instead…" | 37.79 |
| final | Vuelta a la persona del inicio, y luego **una pregunta para los comentarios**. Nunca "Subscribe". | "What does your fish remember about you?" | 47.45 |
| últimos 0.3 s | **Loop:** vuelve al frame 0 | el dedo vuelve a golpear el cristal | 49.17 |

- Explica cada cosa en 2–3 frases cortas con una imagen. Nada de listas.
- Mauricio cuenta la historia en primera persona ("I came over", "So I told him").

## 4. Voz (ElevenLabs)

- **Voz:** Adam, *Radio Announcer*. El nombre de la toma usada indica estabilidad 50 y similitud 75. Pide **dos tomas** y quédate con la más limpia: frases enteras ("Tap, tap, tap." de una vez) y una pausa real después de "Wrong.".
- **Tags permitidos:** `[curious]` `[calm]` `[upbeat]` `[surprised]` `[pause]`. Nada de `[energetic]` ni de susurros.
- **Como mucho 4 `[pause]`,** siempre en estos sitios:
  1. después de "Wrong.";
  2. antes de "But there is a problem";
  3. antes del giro ("And it remembered who did it.");
  4. antes del giro final ("Two weeks later").

  Más pausas cortan la voz y la gente se va.
- **Sin puntos suspensivos**, porque ElevenLabs los lee como pausas.
- **Números en palabras** ("three seconds", no "3 seconds").
- **Cada frase-golpe en su propia línea,** para que la voz la remate (por ejemplo, la segunda "Every single morning.").
- **Ritmo:** **3.2–3.3 palabras por segundo** de voz final, nunca más de 3.3. Al usuario le gusta la voz natural.
- El guion de referencia es [`goldfish-memory/narration.txt`](goldfish-memory/narration.txt).

### Velocidad y pausas: los comandos exactos

La toma sale en unos 62 s. Primero se recorta 0.10 s al principio y se acelera **1.25× en una sola pasada**, con `rubberband`, que conserva el tono y los formantes. Luego, cada silencio de más de 0.25 s que empieza en los **primeros 8 s** se deja en **0.25 s**: se quita el centro del silencio con fundidos de 12 ms. Las pausas a partir de 8 s no se tocan. Desde la carpeta del kit:

```bash
ffmpeg -ss 0.10 -i toma.mp3 -af "rubberband=tempo=1.25:pitchq=quality:formant=preserved" -ar 44100 -ac 1 ../mi-video/st.wav
```

```bash
python3 tools/capsil.py ../mi-video/st.wav ../mi-video/capped.wav --until 8 --keep 0.25
```

```bash
L=$(ffprobe -v error -show_entries format=duration -of csv=p=0 ../mi-video/capped.wav); ffmpeg -i ../mi-video/capped.wav -af "afade=t=out:st=$(python3 -c "print($L-0.12)"):d=0.12" -ar 44100 -ac 1 -b:a 192k ../mi-video/voice.mp3
```

```bash
python3 tools/voice.py ../mi-video/voice.mp3 ../mi-video/voice_env.js
```

En goldfish-memory, `capsil.py` acortó 5 silencios (0.58 s en total): 49.68 s → 49.09 s, 162 palabras, **3.30 palabras/s**. `voice.py` genera la boca de Mauricio y los tiempos de cada frase. Pon los cortes de plano y los golpes en esos tiempos reales. Después, borra `st.wav` y `capped.wav`.

## 5. Animación (parámetros del kit)

Todo va en `mi-video/video.js` con el template `scene`. Los cortes se definen en un array `CUTS` con los tiempos reales de la voz, y los tiempos de cada palabra se escriben como `const w = 12.34 - at(i)`.

- **Frame 0 en pleno impacto, sin fundido de entrada:** `fadeIn:false`. Plano 1 de goldfish-memory (primer plano extremo del dedo contra el cristal):
  - el primer toque va en `-.03`, así que en el frame 0 el dedo ya toca;
  - `zoom:[[0, 1.32], [.48, 1.24], [.58, 1.48, 'snap'], [1.4, 1.44]]`;
  - `hits:[[0, 1.45], [.595, 1.3]], hitZoom:.2, hitShake:34, hitSound:'none'`;
  - `sfx:[[0, 'knock', 1.2], [0, 'hit', .55], …]`;
  - el `TAP!` aparece con `sfxWord(…, {pre:.1})`, así que ya se ve en el frame 0.
- **Zoom fuerte con golpes en los primeros 2 s:** 2 golpes y un `'snap'` en el plano 1, y otros 3 golpes ("Tap, tap, tap") en el plano 2: `hits:taps.map(t => [t, 1.15]), hitZoom:.16, hitShake:26`.
- **Un zoom cada 1.5–3 s:** 33 planos en 49.5 s (de 0.77 a 2.69 s, 1.50 s de media). Cada plano lleva un empuje lento (`zoom:[[0, 1.0], [dur, 1.12]]`) o un snap en la palabra clave: `zoom:[[0, 1.05], [w, 1.1], [w + .08, 1.24, 'snap'], [dur, 1.3]]`. goldfish-memory tiene 13 snaps.
- **Golpes en las palabras clave:** `hits:[[w, 1.0–1.6]]`, `hitZoom:.16–.2`, `hitShake:26–36`, `hitSound:'none'`, más un `sfx` explícito: `knock`, `hit`, `pop`, `stamp`, `boom`, `ding`, `whoosh`, `bang`, `zip` o `bubble`. Los 33 planos tienen `hits`.
- **Sellos:** "Wrong." lleva `in:'flash'`, `stamp:'WRONG!'`, `stampAt:.06`, `stampY:500` y `stampSize:200`, y queda **≥ 0.5 s** en pantalla (0.75 s). Los dos *problem* llevan `bg:{type:'alarm'}`, un sello `PROBLEM` / `ANOTHER PROBLEM` en la palabra y `boom`.
- **Mauricio de cuerpo entero dentro de la historia:** `tpl:'scene', narrator:false, push:0`, con `cast:[{who:'mauricio', …}]` o `MAU.mauFull(...)`. **Nunca** va en la insignia redonda. El resto del reparto se dibuja con `CAST.toon(c, 'boy', …)`, y los peces y objetos con `FISH.*`.
- **Fondos detallados y llenos:**
  - `kidroom`, con `shelfX`, `posterX` y `poster2X` (pon `poster2X:1150` para que el póster no quede detrás de una cabeza);
  - `kitchen`, `lab`, `bedroom` y `aquarium`;
  - además: pantallas partidas, `menacing`, `sparkles` y `speedLines`.

  Nunca un fondo plano detrás de un personaje.
- **Sujetos nítidos:** sin desenfoque. Usa las transiciones `cut`, `flash` o `slide`, no `blur`, `zoom` ni `whip`. Las estelas de velocidad son trazos nítidos (`streaks`) y el sello va en su propia capa.
- **Subtítulos:** `captionStyle:{y:1560}` en `VIDEO`, **sin `capY` en ningún plano** y con el tamaño por defecto (todos iguales).
  - Cada trozo lleva 2–5 palabras, con la palabra clave entre `*asteriscos*` (sale en rojo).
  - El primero empieza en 0.03, para que el frame 0 salga limpio.
  - Si la línea 1560 tapa una cara, sube al personaje; no muevas el subtítulo.
- **Final en loop, sin fundido de salida:** `fadeIn:false, fadeOut:false, loop:0.3`.
  - Los últimos 0.3 s repiten la entrada del frame 0, así que el último frame es idéntico al primero.
  - `total` = fin de la voz + una pausa corta del plano final (~0.3 s) + 0.3 s de loop. Si falta duración, la pausa extra va **antes** de esos 0.3 s.
  - El último plano es la pregunta, con el pez esperando en la pecera.
- El viñeteado (.35) y el grano (.045) los pone el reproductor.
- Render, desde la carpeta del kit: `node tools/build.js ../mi-video/video.js` → `mi-video/out/mi-video.mp4`. Revisa un fotograma por plano con `node tools/stills.js ../mi-video/video.js /tmp/stills`.

## 6. Audio

- `build.js` mezcla la voz y los efectos (`tools/mix.py`) y aplica `loudnorm=I=-14:TP=-1.5:LRA=11`.
- Objetivo: **−14 LUFS** integrados y **true peak ≈ −1.2 dBTP**; en goldfish-memory se midió −14.2 LUFS y −1.2 dBTP (el AAC sube un poco el pico).
- Sin música en el MP4 que se sube: la canción se añade en la app.
- Mide el pico en los canales originales. Con `-ac 1` sale unos 3 dB alto (o usa `pan=mono|c0=c0`).

## 7. Checklist de verificación (antes de entregar)

| # | qué | objetivo | goldfish-memory |
|---|---|---|---|
| 1 | Inicio de "Wrong." | ≈ 7 s | 6.82 s |
| 2 | Inicio de la frase que rompe el mito, tras "But there is a problem" | ≤ 16 s ("problem" ≈ 15 s) | 16.05 s |
| 3 | Duración total (ffprobe) | 48–50 s | 49.50 s |
| 4 | Frame 0 contra el último frame | idénticos en el render; en el MP4, SSIM ≈ 0.97 y PSNR ≈ 37 dB (ruido del códec); sin fundido final | 0.966 / 36.8 dB |
| + | Volumen | ≈ −14 LUFS, true peak ≈ −1.2 dBTP | −14.2 / −1.2 |
| + | Palabras por segundo | ≤ 3.3 | 3.30 |
| + | Subtítulos | todos a y 1560 y del mismo tamaño (`grep capY video.js` no devuelve nada); en la hoja de stills ninguno tapa una cara | ok |

Los inicios de frase se leen en los tiempos que imprime `voice.py`, o en la envolvente de `voice.mp3`. Comandos:

```bash
ffprobe -v error -show_entries format=duration -of csv=p=0 out/mi-video.mp4
```

```bash
ffmpeg -i out/mi-video.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E "I:|Peak:"
```

```bash
N=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 out/mi-video.mp4); ffmpeg -v error -i out/mi-video.mp4 -vf "select=eq(n\,0)" -vframes 1 first.png; ffmpeg -v error -i out/mi-video.mp4 -vf "select=eq(n\,$((N-1)))" -vframes 1 last.png
```

```bash
ffmpeg -i first.png -i last.png -lavfi "[0][1]ssim;[0][1]psnr" -f null - 2>&1 | grep -E "SSIM|PSNR"
```

## 8. Miniatura

**Qué hace funcionar la del goldfish** (*MONSTER FISH*):

- **Un solo sujeto enorme:** el pez ocupa ~70 % del ancho, centrado, con una emoción extrema (ojos furiosos y dientes). Se lee a 180 px.
- **Texto de 2 palabras en 2 líneas, gigante:** ~30 % de la altura, arriba, amarillo con contorno negro grueso y sombra.
- **Contraste de color:** pez naranja sobre un estallido radial verde brillante (colores complementarios), centro claro y bordes oscuros, con líneas de velocidad que apuntan al pez.
- **La historia abajo, en pequeño:** Mauricio asustado con la mano levantada y una pecera diminuta con una flecha roja. Cuenta "pequeño → monstruo" sin palabras.

**Reglas:**

- Dos PNG dibujados con el kit a nitidez completa (nunca un fotograma del MP4): `thumb_1080x1920.png` (Shorts) y `thumb_1280x720.png`, cada uno de **menos de 2 MB**.
- **2–4 palabras:** el mito tachado (blanco con contorno negro y una raya roja) y, debajo, enorme, el momento clave del video en amarillo `#FFE14D` con contorno negro grueso y sombra. En goldfish-memory: "~~3 SECONDS?~~ **WRONG!**".
- **El texto nunca repite una palabra del título.** "MONTHS!" quedó descartado porque el título ya dice "…for Months?".
- **Todo el texto queda a ≥ 60 px de cada borde.** Se mide sobre los píxeles de cada línea, con contorno, sombra y raya incluidos. `thumb.js` centra el bloque y lo mide solo (`window.THUMB_MARGINS`; `render.js` imprime los márgenes). En goldfish-memory, el margen mínimo es de 65 px en 1080×1920 y de 60 px en 1280×720.
- **Cara del sujeto enorme y con emoción** (el pez con `expr:'glare'` mirando a cámara), con un estallido de luz detrás (rayos, brillo y `speedLines`). Oscurece un poco el agua detrás del texto.
- **Fondo lleno y detallado** (el fondo `aquarium` con plantas y piedras) y **dos detalles de historia** abajo: Mauricio con `expr:'shock', pose:'stop'` y un objeto (el cartel *WANTED: THE TAPPER*).
- **Prueba a tamaño móvil:** reduce a 180×320 y a 320×180 y compara con la original. El texto grande tiene que leerse.
- Código: [`goldfish-memory/thumbnail/thumb.js`](goldfish-memory/thumbnail/thumb.js). Render: `node ../goldfish-memory/thumbnail/render.js` desde la carpeta del kit.

## 9. Título, descripción y hashtags

Ejemplo final (no lo edites): [`goldfish-memory/youtube.txt`](goldfish-memory/youtube.txt).

- **Título:** la fórmula de la sección 2.
- **Descripción:**
  - YouTube la lee para la búsqueda, así que **repite la palabra clave principal al menos 2 veces** (en goldfish-memory, *memory*: "a 3-second memory" y "Goldfish actually have a memory that lasts for months.").
  - Línea 1: el mito y el misterio en forma de pregunta.
  - Párrafo 2: los datos, con la palabra clave.
  - Después: la pregunta para los comentarios y las fuentes.
- **Hashtags:** YouTube enseña los tres primeros encima del título. Van primero el **hashtag del tema** (`#goldfish`), luego **dos de nicho** (`#fishfacts #animalfacts`) y **`#shorts` al final**.

Plantilla:

```
TITLE
Why Do/Can [Everyday Thing] [ONE WORD IN CAPS] …?

DESCRIPTION
Everyone says [the myth, with the KEYWORD]. So why [the mystery from the hook]? [one emoji]

[Subject] actually [the truth, with the KEYWORD again]. [Fact 1]. [Weirdest fact]. [The "problem" in one line].

[The question from the end of the video] Tell me in the comments 👇

Sources:
• [Study / institution]
• [Study / institution, year]

#[topic] #[niche1] #[niche2] #shorts
```

## 10. Implementación de referencia: `goldfish-memory/`

- `narration.txt`: guion con tags.
- `voice.mp3`, `voice_env.js`: voz a 1.25× con los silencios recortados, y la boca de Mauricio.
- `video.js`: 33 planos con `CUTS`, golpes, sellos, `captionStyle:{y:1560}` y `loop:0.3`.
- `README.md`: toma, tiempos reales y lista de planos.
- `out/goldfish-memory.mp4`: el video aprobado.
- `thumbnail/`: miniaturas y su código.
- `youtube.txt`: título, descripción y hashtags.

Para un video nuevo, crea `mi-video/` junto al kit con la misma estructura y sigue este documento de principio a fin.
