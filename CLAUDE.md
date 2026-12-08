# Curiosities By Mauricio

## Use the new Mauricio templates for every video

- Make every new video with **`Mauricio-New-Plantels/`** (the "New Plantels" kit). That covers the new Mauricio rig (`mauricio.js`), the shot templates (`templates.js`), the story cast (`cast.js`), captions, sound effects and `tools/build.js`.
- Do **not** use the old templates or the old Mauricio drawing:
  - `short-template/`
  - `PLANTILLA_SHORT_MAURICIO.md`
  - `PLANTILLA.md`
  - any `toon.js` copy of Mauricio
- If an old video needs Mauricio, draw him with `MAU.mauBust` / `MAU.mauFull` from `Mauricio-New-Plantels/mauricio.js`. See `arkhipov-short/index.html` for an example.
- Put each video in its own folder next to the kit (for example `emu-war/`), with a `video.js`. Follow `Mauricio-New-Plantels/README.md`.
- Don't re-render a finished video unless the user asks for it.

## Rules learned from real mistakes (read `investigacion/lecciones-aprendidas.md` before every video)

- The hero (e.g. the turtle) is **always fully in frame, sharp and never cropped** — not by the screen edge, a macro crop (`z_`) or a transition. Run `node Mauricio-New-Plantels/tools/qa.js <video.js> 0.1` and get `QA PASS` before rendering.
- **Never transition during an action** (splash, impact, bite). Leave ≥ 0.85 s of aftermath before the cut; cuts only on impacts, short (~0.2 s) fades on calm beats.
- Water must have reflections, waves and ripple rings; the environment must be lush, diverse and sharp; no flat grey/white surfaces.
- Before a full render: stills of every shot (start/middle/end) must be reviewed by eye. Mirror docs to the `animacion-estilo-rick` repo.

## 3D "Rick" style (the pond template) — default for new story videos

- Start from `Mauricio-New-Plantels/videos/_template-3d.js` and read `Mauricio-New-Plantels/docs/ESTILO-3D-RICK.md` **before** writing shots.
- Before any full render: `node Mauricio-New-Plantels/tools/review.js <video.js> out/rev` (look at every tile) and `node Mauricio-New-Plantels/tools/qa.js <video.js> 0.2` (`QA PASS`). A full render takes ~15 min, so a missed framing error costs a re-render.
- After the render: check frames at ±0.07 s around every cut and every action, and loudness (≈ −14 LUFS, peak < −1 dBFS).
- Hero ≥ ~12 % of the frame width in every shot; subjects close together (visible width ≈ 0.2 × camera distance); water hero at z ≤ 7.6 when the camera is behind the dock.
- When the user gives new feedback, add it to `investigacion/lecciones-aprendidas.md` and to this file, and mirror to the `animacion-estilo-rick` repo.

## Retention rules (v2 brief — apply to every new Short; details in `investigacion/lecciones-aprendidas.md` §8)

- Frame 0 is the action already running (hero in the air / mid-motion), ONE shot with no cuts in the first 3 s, never a black frame.
- Every "twist" word gets a hard cut + hit + pause; a REVEAL shot (huge/surprising thing + giant word + camera opening) around 12–15 s; the weirdest fact at the END; last shot = frame 0 so the Short loops; 50–55 s total.
- Mauricio narrates in the first person; guests (e.g. the girl) are separate `cast` characters.
- Captions at the bottom (y 1520), white with black border, key words RED (`captionStyle.red`); keep the hero above ~75 % of the frame height.
- Props: 1000 drawing units = 1.6 m × `s`; the whole composition of a shot must fit in ≈ 0.43 × camera distance (only the hero is auto-protected). A moving camera must not pass next to another character.
- Always run `tools/review.js` (all tiles) + `tools/qa.js ... 0.2` before the render; scripts call `window.warmUp()` so the first frame of a worker is clean.
- **Voz real = alinear, no estimar**: `python3 Mauricio-New-Plantels/tools/align.py voice.mp3 units.txt align.json [--tempo 1.15 --save sped.mp3]` (tiempos por frase y palabra sin reconocedor de voz) + `tools/caps.py align.json --big N` (lista `captions` con tiempos reales). Cortes = inicio de palabra − ~0,08 s. Voz de 60 s → `atempo` ×1,15; pausas con silencio insertado.
- **Correcciones de la v2 (detalle en lecciones §9)**: la revelación lleva objeto de comparación + nativas pequeñas visibles; el estanque lleno dura ~2,5 s con tortugas grandes en primer plano (`fit:false`) y cámara quieta tras el golpe; Mauricio sale en pantalla al decir "I" (cámara del lado del agua); "Wrong." = plano oscuro/rojizo + palabra roja grande + pausa quieta; el último plano es EXACTAMENTE el fotograma 0.
- **Cambios finales v2 (detalle en lecciones §10)**: el arranque es un plano CERRADO que sigue al héroe en el aire (35–40 % del ancho, sin cortes 0–3 s) con empujón de zoom + splash grande en la palabra clave y zoom-out lento después; un galápago `s:1` mide ≈ 1,26 m (revelación ≈ 60 % del ancho: `s≈1.3`, cámara ≈ 6,7 m, plato pegado y entero). La comprobación "con audífonos" se hace con NÚMEROS (`mix.py`: alineación de captions/HUGE con la voz, huecos de voz, música/efectos en la banda 300–3400 Hz) y se le pide al usuario confirmar por oído. **Las miniaturas se hacen con fotogramas reales del video** (`_nocap.js` + `thumb_compose.js`: Anton #FFD21F, paneles ANTES/DESPUÉS, flecha roja, Mauricio shock del kit), nunca con dibujos aparte; revisar a tamaño de feed.
