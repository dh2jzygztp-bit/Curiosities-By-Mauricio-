# Curiosities By Mauricio

## Use the new Mauricio templates for every video

- Make every new video with **`Mauricio-New-Plantels/`** (the "New Plantels" kit). That covers the new Mauricio rig (`mauricio.js`), the shot templates (`templates.js`), the story cast (`cast.js`), captions, sound effects and `tools/build.js`.
- Do **not** use the old templates or the old Mauricio drawing:
  - `short-template/`
  - `PLANTILLA_SHORT_MAURICIO.md`
  - `PLANTILLA.md`
  - any `toon.js` copy of Mauricio
- If an old video needs Mauricio, draw him with `MAU.mauBust` / `MAU.mauFull` from `Mauricio-New-Plantels/mauricio.js`. See `arkhipov-short/index.html` for an example.
- There are **two animation types**. Pick one per video:
  - **New Plantels** (`Mauricio-New-Plantels/`): fast cartoon explainer, Mauricio talking to camera, word-by-word captions.
  - **Diorama Plantels** (`Mauricio-Diorama-Plantels/`): calm "world" explainer, Mauricio as a character inside one continuous world (with his own actions and outfits), slow camera, 2–3 word headlines at the top, info tags. It runs on the New Plantels engine; a video turns it on with `use:['../Mauricio-Diorama-Plantels/diorama.js']`. Follow `Mauricio-Diorama-Plantels/README.md`.
- Put each video in its own folder next to the kit (for example `emu-war/`), with a `video.js`. Follow `Mauricio-New-Plantels/README.md`.
- Don't re-render a finished video unless the user asks for it.
