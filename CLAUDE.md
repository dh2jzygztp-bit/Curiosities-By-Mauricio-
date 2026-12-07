# Curiosities By Mauricio

## Use the new Mauricio templates for every video

- Make every new video with **`Mauricio-New-Plantels/`** (the "New Plantels" kit). That covers the new Mauricio rig (`mauricio.js`), the shot templates (`templates.js`), the story cast (`cast.js`), captions, sound effects and `tools/build.js`.
- Do **not** use the old templates or the old Mauricio drawing:
  - anything in `_archive/` (`_archive/short-template/`, `_archive/PLANTILLA_SHORT_MAURICIO.md`, `_archive/hello-cartoon/`)
  - any `PLANTILLA.md` (for example `tregua-1914-short/PLANTILLA.md`)
  - any `toon.js` copy of Mauricio
- If an old video needs Mauricio, draw him with `MAU.mauBust` / `MAU.mauFull` from `Mauricio-New-Plantels/mauricio.js`. See `arkhipov-short/index.html` for an example.
- Put each video in its own folder next to the kit (for example `emu-war/`), with a `video.js`. Follow `Mauricio-New-Plantels/README.md`.
- Don't re-render a finished video unless the user asks for it.
- `README.md` lists every video in order. When you start or finish a video, add or update its row there.

## "El Comandante": the style for viral Shorts

- **"El Comandante"** is the YouTube channel *Comandante Porqué*, the model for these videos. When the user says "el comandante", "estilo comandante" or asks for a viral Short, **read `el-comandante/README.md` first.** It has:
  - the hook formulas, backed by view data;
  - the user's rules for every video: Mauricio narrates **and** acts in the scenes and is never in a circle, no blur, a new shot every 1–2 s, wide sets with no empty space, English, and a "Now you know" ending that loops;
  - the ElevenLabs v4 script format;
  - the production steps, and how to title, thumbnail, describe and schedule the upload.
- **Topic ideas** are in `el-comandante/ideas.md`. A finished example is `no-pain/`.
- **Music:** only the Kevin MacLeod tracks in `Mauricio-New-Plantels/music/`. `CREDITS.md` there has the credit for the description.
- **Don't try to get around YouTube's bot check** to download videos or captions.
- **Keep `el-comandante/` up to date:** when a video is finished or the user states a new preference, add it there.

## Voiceover scripts (ElevenLabs)

- The first line of every short must be **super active**: start with a high-energy tag like `[shouting, super energetic]` or `[excited]`.
- **Never** open a short with `[whispering]`, `[whispers]` or any calm or quiet tag. Whispers are fine later in the video, never at the start.
