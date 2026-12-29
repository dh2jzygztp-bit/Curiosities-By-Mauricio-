# Curiosities By Mauricio

**Read `ESTADO.md` first:** which videos are made and published, what the channel's results taught us, and what is pending.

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

## In every video (the user's fixed rules)

1. **Frame 0 is already the disaster**, not the moment before it.
2. **The first sentence is about "you"** and something happens to you.
3. **Nothing stands still:** one shot per sentence, acted out, and no question at the end.
4. **The topic comes first:** something that can happen to you, built on a mistake everybody makes.
5. **There is always an open question** (29 Dec 2026). Every question gets its answer, and before that answer the next question is already open. The last answer comes in the last sentence and causes the first one again. Write the chain in `questions.txt`, next to `narration.txt`; `tools/script.py` checks it.

**And the opening has to be as simple as possible, clear at a glance:** one character, one action, and the place where it happens, on a plain background. No signs, sparks, speed lines or extra characters in the first second. If a small, silent picture of frame 0 needs the sentence to be understood, take something out.

Details and data: `RETENCION.md`, sections 8 and 12.
