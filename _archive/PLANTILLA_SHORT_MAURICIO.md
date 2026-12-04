# Plantilla — Short de 60 s con Mauricio (2D en mundo 3D / 2.5D)

Úsala para cada nuevo episodio. Rellena los `{…}` y respeta los tiempos.

## 1. Estructura del guion (≈ 170–185 palabras habladas = 60 s)

| Bloque | Tiempo | Palabras | Función | Etiqueta sugerida |
|---|---|---|---|---|
| 1. Gancho | 0–5 s | 15–20 | Dato imposible + contradicción ("…y lo venció **X**") | `[curious]` → `[mischievously]` / `[surprised]` |
| 2. Contexto | 5–12 s | 20–25 | Cuándo, dónde, quién, cuál es la regla del juego | `[calm]` |
| 3. Escalada | 12–22 s | 25–30 | Dos o tres hazañas, cada vez más grandes | `[impressed]` → `[whispers]` en el remate |
| 4. Giro 1 | 22–32 s | 30–35 | Aparece el conflicto / la traición | `[suspicious]`, `[playful]`, `[sighs]` |
| 5. Caída | 32–40 s | 15–20 | Lo pierde todo | `[sad]` |
| 6. Giro 2 | 40–43 s | 5–8 | "Pero…" — la semilla del final | `[pause] [mysterious]` |
| 7. Clímax | 43–55 s | 35–40 | La acción final + consecuencia | `[serious]` → `[whispers]` → `[shouting]` → `[solemn]` |
| 8. Pregunta | 55–60 s | 12–18 | "Ahora dime tú:" + pregunta de dos opciones | `[curious]` |

Fórmula de la pregunta final: **"Ahora dime tú: ¿{opción A}… o {opción B}?"** — dos opciones cortas hacen que la gente comente.

## 2. Reglas para ElevenLabs (modelo v3 / v4 con etiquetas)

- Una etiqueta de emoción en inglés **entre cada idea**: `[curious]`, `[calm]`, `[surprised]`, `[impressed]`, `[suspicious]`, `[playful]`, `[mischievously]`, `[sad]`, `[serious]`, `[solemn]`, `[mysterious]`, `[whispers]`, `[sighs]`, `[shouting]`, `[pause]`, `[upbeat]`, `[warm]`.
- **No usar `[Energetic]`.**
- Todos los números **en palabras** (`tres mil`, `mil cien`, `trescientas`). Años: "mil novecientos sesenta y dos".
- Puntos suspensivos `...` = micro-pausa natural; `[pause]` = pausa marcada (≈ 0,3–0,4 s). Usa `[pause]` antes de cada giro: el script de bocas lo detecta como corte de frase.
- Máximo **una** `[shouting]` por short (el clímax). Gritar más satura y las bocas se ven exageradas.
- Frases de 6–14 palabras. Una idea = una frase = una escena.
- Ajustes de voz recomendados: Stability **Natural** (ni Creative ni Robust), Speaker boost activado, idioma español. Genera 3 tomas y quédate con la que mejor respete las pausas.
- Exporta MP3 44,1 kHz y guárdalo como `voice.mp3` dentro de la carpeta del short.

## 3. Mauricio como narrador (según la hoja de modelo v1)

- Aparece en el **círculo de narrador** (abajo a la izquierda, borde lima `#A3E635`, etiqueta "MAURICIO") leyendo el libro, y a **pantalla completa** en el gancho y en la pregunta final con el puntero (pose *Professor*).
- Reglas fijas: contorno negro 4–5 px, cabeza ≈ 1/3 de la altura, el pelo nunca cambia de forma, ceja derecha un poco más alta, pin y bolsillo en el pecho izquierdo, puntero agarrado por el extremo con punta negra.

### Etiqueta de voz → expresión de Mauricio (`toon.js`)

| Etiqueta | Expresión | Pose |
|---|---|---|
| `[curious]` | `huh` / `think` | Explaining / Professor |
| `[surprised]`, `[impressed]` | `wow` | Whoa! |
| `[mischievously]`, `[playful]` | `trust` | Tap the board |
| `[calm]` | `talk` | Presenting (libro) |
| `[suspicious]` | `think` | Thinking |
| `[sighs]`, `[sad]` | `ohno` / `sad` | No idea! |
| `[mysterious]`, `[whispers]` | `uhoh` | Thinking |
| `[serious]` | `determined` | Explaining |
| `[shouting]` | `blown` | Whoa! |
| `[solemn]` | `calm` | Presenting |

Ponlas en la tabla `NARR` de `index.html` con el segundo exacto que da `lipsync.py` (paso 5).

## 4. Bocas naturales (lip sync por visemas)

`toon.js` ya no abre y cierra la boca como una caja: dibuja labios paramétricos con 7 formas y las funde entre sí.

| Visema | Sonidos | Forma |
|---|---|---|
| X | silencio | boca de la expresión (sonrisa, línea…) |
| M | m, b, p, cortes de sílaba | labios apretados |
| A | a | abierta, dientes de arriba, lengua |
| E | e, i | ancha, dientes arriba y abajo |
| O | o | redonda |
| U | u, w | pequeña y redonda |
| S | s, z, ch, f | dientes juntos |

Además:
- La expresión **tiñe** la boca al hablar (comisuras arriba si está feliz, abajo si está triste, más grande si grita).
- La boca se adelanta **35 ms** al audio (`--lead`): así el ojo la percibe sincronizada.
- Ataque rápido / cierre suave + mínimo 2 fotogramas por forma = sin "aleteo".
- Parpadeo irregular (2,2–5,5 s, a veces doble) en vez de cada 3,7 s exactos.

## 5. Acoplar la voz (pipeline)

```bash
python3 tools/lipsync.py voice.mp3 voice_env.js --phrases out/phrases.json
```

Genera `window.VOICE_MOUTH` (bocas a 60 fps) y `window.VOICE_ENV` (volumen, para el balanceo de cabeza) e imprime los cortes de frase:

```
phrase   0.13 ->   0.80
phrase   1.00 ->   4.02
...
```

1. Copia esos tiempos a `CAP_SRC` (subtítulos) — una línea por frase.
2. Pon cada cambio de escena de `SCENES` en el **inicio de la pausa** entre frases (nunca a mitad de palabra).
3. Pon cada cambio de expresión de `NARR` ~0,1 s **antes** de que empiece la frase.
4. Ajusta `TOTAL` y `FRAMES` (= TOTAL × 30) en `index.html` y `build.sh` a la duración del audio.
5. `bash build.sh` → MP4 1080×1920, 30 fps, −14 LUFS.

Si las bocas se ven atrasadas, sube `--lead` a `0.05`; si se adelantan, bájalo a `0.02`.

## 6. Plano por plano (rellenar)

| # | Tiempo | Texto | Etiqueta | Fondo 3D / parallax | Personajes | Mauricio | SFX |
|---|---|---|---|---|---|---|---|
| 1 | 0–5 | {gancho} | [curious] | | | pantalla completa, `wow` | golpe grave |
| … | | | | | | | |
| 8 | 55–60 | Ahora dime tú… | [curious] | | | pantalla completa, `huh` → `trust` | piano |

## 7. Referencia externa: viral-claude-shorts

Repositorio: https://github.com/hans1801/viral-claude-shorts (público, **sin licencia**: úsalo como referencia, no copies su código en este repo).

Qué es: un pipeline que convierte el audio de una narración en un vídeo vertical 9:16 animado y sincronizado, renderizado en local con código TypeScript.

| Paso | Qué hace | Archivo |
|---|---|---|
| 1. Transcribir | cada palabra con su tiempo (faster-whisper, local) | `core/transcribe.py` |
| 2. Analizar | frases, pausas, números | `core/analyze.ts` |
| 3. Mundo | personajes, decorados y planos de cámara, probados sin escenas | `world-cartoon.ts` → `world.png` |
| 4. Escenas | corta el audio en `scenes.json` apuntando a **palabras**, no a segundos | `core/scenes.ts` |
| 5. Storyboard | un fotograma por escena para revisar | `core/storyboard.ts` |
| 6. Render | vídeo final | `core/render.ts` |
| 7. Revisión | sincronía, volumen, textos, cortes | `core/review.ts` |

Estilos: Flat 2D, 3D y **2.5D cartoon** (personajes planos en un mundo 3D pintado, línea de tinta, desenfoque de lente). El 2.5D cartoon es el más parecido a Curiosities By Mauricio; ver `styles/2.5d_cartoon/USAGE.md` en el repo.

Ideas para aplicar aquí:
- **Tiempos por palabra:** transcribir `voice.mp3` con faster-whisper y anclar subtítulos y cortes de `SCENES` a palabras exactas, en vez de repartir el tiempo de cada frase como hace ahora `CAP_SRC`.
- **Mundo antes que escenas:** diseñar y probar primero los personajes (Sansón, Dalila, filisteo) y decorados en una hoja aparte, y luego montar las escenas sobre el audio.
- **Storyboard previo:** renderizar un fotograma por escena (como `tools/stills.js`) antes del render completo.
- **Revisión final:** comprobar sincronía, −14 LUFS y que ningún corte caiga a mitad de palabra.

Para consultarlo en local:

```bash
git clone --depth 1 https://github.com/hans1801/viral-claude-shorts
```
