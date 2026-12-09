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

## Thumbnails (miniaturas): rules learned on the caracoles-miami short

Reference: `caracoles-miami/` (`miniatura.png` is the chosen one; `thumb_shots.js`, `README.md`). All text on thumbnails is in English. Shorts use 1080×1920.

**Look: the "goldfish" thumbnail style** (goldfish thumbnail: `goldfish/thumbnail.js` on the video branches; also the Historias Bestiales Shorts we studied).
- One subject, one text, one alarm colour. If an element needs explaining, remove it.
- Text at the top: two giant words/lines in yellow `#FFE14D`, thick black outline and black drop shadow, tilted about -0.045 rad (`fitSize` + `text` from `fx.js`). Short, with a number if there is one.
- The subject is a big character with an exaggerated face, tilted up towards the viewer (about -0.46 rad) so it fills the middle of the frame, with its tail near the bottom-left and its teeth towards the right. No dead bands above or below it.
- Background: one light-green radial field only (bright in the middle, dark at the edges: `#DDEB8A` → `#7DBE5A` → `#1F5C3A` → `#06140C`). No other colour band, no small decorative copies of the subject, no speed lines, no flecks, no rays, no vignette.
- Stakes: a saturated red halo right behind the head and shell of the subject (tight, radius about 470 px, strongest at the centre, never over the subject), red instead of pink for marks like the heart. No warning triangles or sticker-style symbols.
- Don't give the subject a second focus (a jar, Mauricio, a poster). They cancel each other. A good idea for the video can be a bad idea for the image.
- Mouths and parts must be attached to the character's own drawing, never floating shapes.

**Process**
- Build it from the finished video's own cast and sets (look at the rendered video first), not from invented characters. In caracoles the girl, the heart snail and the inspector Mauricio live in `chars.js`/`sets.js` on the video's branch.
- Add thumbnail shot templates (`sn_thumbA`...) in their own file and render a still: `node tools/stills.js ../<video>/thumb_video.js out/thumb 0.5`. If the cast code is on another branch, work in a scratch `git worktree` of it and keep only the sources and a `.patch` in the video folder.
- Measure instead of guessing: render once with and once without the subject, diff the two images and read the bounding box (see the `NOSNAIL` flag and `window.SNP` in `thumb_shots.js`).
- Tried and NOT chosen on caracoles: a dark-green background with a red glow behind the whole snail and a red rim light, a dark-red shadow at the bottom edge, a steeper tilt with the snail edge to edge, and a jar with a red arrow. The user preferred the simple light-green version. Don't rebuild the look from a long brief of another tool; start from `miniatura.png` and change one thing at a time.
- When two requests conflict (for example "+15% bigger" and "10% margins"), do the arithmetic, pick the version that keeps the explicit numbers, and tell the user.
- The vidIQ thumbnail scorer costs credits. Use the notes it gave before: composition too busy, no clear focal point, low energy, small stakes → alert colours (red/yellow), dramatic light.
