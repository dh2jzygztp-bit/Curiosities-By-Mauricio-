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

## Fast path: read this first, so the user doesn't have to re-explain

- **Read `el-comandante/flujo-rapido.md` at the start of any new video.** Ready-to-paste prompts for a new session are in `el-comandante/prompts.md`. It has the whole agreed workflow (script → 2 voice takes → words/tighten/caps → shot plan → code → stills for approval → render → audio check → deliver), the exact commands and settings, and every preference the user already stated. Apply it without asking again. The newest complete example is `caracoles/`.
- **Save tokens:**
  - Reply in Spanish, short.
  - Run renders and stills in the background.
  - Review with small contact sheets.
  - Don't re-explain rules.
- **Never render the full video until the user approves the stills.**
- **The main character (snail, fish, etc.) is never covered or cut off:**
  - nothing in front of it: no hands, flashlight beams, leaves, pots, Mauricio's bust or captions
  - never cut by the frame edge
  - before sending stills, check one frame per second.
- **Captions stay between y=250 and y=1500.** The Shorts UI covers the bottom.

## Before choosing a topic or writing a script

- Read **`el-comandante/formula-goldfish.md`**. *Goldfish* got 33K views while the other videos got 900–1,500. That file explains why and gives the rules and checklist for every new video: an everyday topic, a small action with a huge visible consequence, a before/after thumbnail, a first frame with action, under 60 s, and a loop.

## "El Comandante": the style for viral Shorts

- **"El Comandante"** is the YouTube channel *Comandante Porqué*, the model for these videos. When the user says "el comandante", "estilo comandante" or asks for a viral Short, **read `el-comandante/README.md` first.** It has:
  - the hook formulas, backed by view data;
  - the user's rules for every video: Mauricio narrates **and** acts in the scenes and is never in a circle, no blur, a new shot every 1–2 s, wide sets with no empty space, English, and a "Now you know" ending that loops;
  - the ElevenLabs v4 script format;
  - the production steps, and how to title, thumbnail, describe and schedule the upload.
- **Topic ideas** are in `el-comandante/ideas.md`. A finished example is `no-pain/`.
- **Music:** only the Kevin MacLeod tracks in `Mauricio-New-Plantels/music/`. `CREDITS.md` there has the credit for the description.

## Sound: rules for every video

The user had two videos come out with broken audio (*Yamaguchi* and the first *Laika* render). Follow these rules so it doesn't happen again:
- **Sound-effect times are local.** In a shot's `sfx()` (in `S.T`, or `TPL.name.sfx`), every time is in seconds from **the start of that shot**, not video time. `laika/base.js` is the correct `S.T`. Don't copy `S.T` from `yamaguchi/base.js`: it expects global times, while that video's shots give local ones.
- **Before the full render, open `out/NAME_events.json`** and check that the effects are spread across the whole video. `tools/build.js` stops on its own if most of them land in the first 2.5 s.
- **Music from the first frame to the last:** no `cuts` and no `tempo` in `music`, because drop-outs sound like a bug and speeding it up distorts it. Use gentle ducking: `duck: .35, duckAttack: .15, duckRelease: .9, fadeIn: .02, fadeOut: .35`.
- **Few, soft sound effects:** whoosh, pop, stamp, hit, boom, rumble, piano, twinkle, sparkle, ding, heart, sting. Don't use noisy ones: crowd, murmur, wind, drone, alarm, scratch, sizzle, scrape, march, chain, gasp, tick, snap, clink.
- **A clear start:** the voice can be heard from the first second, with no loud effects over the first sentence.
- **Check the final file:** about -14 LUFS (`ffmpeg -i out/NAME_with_music.mp4 -af ebur128=peak=true -f null -`), true peak below -1 dBFS, and no silent gaps. When you measure peaks yourself, read one channel of the stereo track. Mixing it down with `-ac 1` adds about +3 dB and shows clipping that isn't there.
- **Don't try to get around YouTube's bot check** to download videos or captions.
- **Keep `el-comandante/` up to date:** when a video is finished or the user states a new preference, add it there.

## Voiceover scripts (ElevenLabs)

- The first line of every short must be **super active**: start with a high-energy tag like `[shouting, super energetic]` or `[excited]`.
- **Never** open a short with `[whispering]`, `[whispers]` or any calm or quiet tag. Whispers are fine later in the video, never at the start.
