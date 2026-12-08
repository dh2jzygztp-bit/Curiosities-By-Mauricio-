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
