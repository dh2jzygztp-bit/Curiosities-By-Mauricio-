# Plantilla — Shorts de "Curiosities By Mauricio"

Vertical 1080×1920, 30 fps, 45–65 s. Mauricio narra; **la voz de ElevenLabs controla todo**: boca, cara, cabeceos y subtítulos.

## Flujo (4 pasos)
1. Copia esta carpeta: `cp -r short-template mi-nuevo-short`.
2. Escribe `script_elevenlabs.txt` siguiendo las **reglas de guion** de abajo y pégalo en ElevenLabs.
3. Descarga el audio como `voice.mp3` en la carpeta.
4. Ejecuta `./build.sh stills 2 10 30` para revisar fotogramas y `./build.sh` para el vídeo final (`out/short.mp4`).

No hay que cronometrar nada a mano. `tools/voice_sync.py` analiza la voz y genera `voice_sync.js` con:

| Qué | Cómo |
|---|---|
| **Visemas por fotograma** (`open / wide / round / teeth`) | Volumen, contraste de sílabas, color de vocal (formantes) y siseo (s, sh, f). Formas: reposo, M/B/P, AH, EE, OH, OO, S/SH, EH, UH (ver `tools/mouthtest.html`). |
| **Boca 1 fotograma adelantada** | Así lo hacen los animadores: una boca que llega tarde parece doblada. |
| **Cierre entre sílabas** | Los labios se juntan en las caídas de energía (m/b/p), así la boca no "aletea". |
| **Cara de Mauricio** | Sale de la etiqueta de cada línea (`TAG_EXPR` en `index.html`): `[curious]`→huh, `[surprised]`→wow, `[serious]`→determined, `[whispers]`→trust, `[excited]`→blown… |
| **Cabeceos** | En sílabas acentuadas tras una pausa. |
| **Subtítulos** | Cada frase del guion se alinea con el audio (programación dinámica sobre pausas). Las palabras se reparten solo en los fotogramas con voz, y los años se muestran en cifras ("sixteen forty-seven" → **1647**). |
| **Parpadeo** | Irregular (2–5 s) y con dobles parpadeos ocasionales, no cada 3,7 s exactos. |
| **Cierre** | Mauricio a pantalla completa desde la frase *"Now you tell me…"*. |

`lipsync_demo.mp4` es una demo del cierre con la voz del short de Arkhipov.

## Reglas de guion para ElevenLabs (las que mejor resultado dan)
```
[curious] Did you know <HECHO IMPOSIBLE>... [pause] <remate corto>?      ← gancho (≤ 3 s)
[mischievously] <3 frases de 1–3 palabras para golpear>.
[calm] <Contexto: cuándo y dónde, en una frase>.
[serious] <El problema / la tensión>.
[dramatic] <La decisión o el giro principal>.
[pause] [whispers] <Frase puente: "But ... had other plans.">
[excited] <El clímax visual: lo más loco que pasó>!
[amazed] <La consecuencia>.
[calm] <Cómo terminó>... [happy] <cierre emocional>.
[mischievously] But here's the twist... [pause] <dato final inesperado>.
[curious] Now you tell me... [pause] <pregunta de sí/no al espectador>?
```
- **Una idea por frase, una etiqueta por idea.** Etiqueta nueva = cambio de cara de Mauricio.
- **Números en palabras** (*sixteen forty-seven*, *thirteen years*); los subtítulos los convierten a cifras solos.
- `...` y `[pause]` crean pausas reales y el alineador las usa para sincronizar. Pon una en cada frase larga.
- No uses `[Energetic]`. Etiquetas que funcionan bien: `[curious] [mischievously] [calm] [serious] [dramatic] [surprised] [whispers] [excited] [amazed] [happy] [sad] [laughs]`.
- Para que la palabra se vea en rojo en el subtítulo, escríbela en MAYÚSCULAS (*said NO*).
- 160–180 palabras ≈ 60 s. Termina siempre con **"Now you tell me…"** porque es la firma de la serie.

### Ajustes de ElevenLabs
La misma voz británica en toda la serie. Stability **Creative/Natural** (con "Robust" se ignoran las etiquetas), Similarity 0,75, Style 0,2–0,35, Speaker boost activado y MP3 44,1 kHz. Genera 3–4 tomas y elige la del mejor gancho.

## Adaptar el arte
En `index.html`, sustituye `scenePlaceholder` por las escenas reales. Cada línea del guion ya tiene sus tiempos en `LINES[i].s / .e`, y `layer(c, cam, depth, draw)` da el efecto 2D-en-3D (profundidad, parallax, zoom de cámara). Para mover a Mauricio en cualquier escena: `toon(c, 'mauricio', x, y, escala, mauPose(t, {...}))`.

Requisitos: `python3` + `numpy`, `node` + `playwright`, `ffmpeg`.
