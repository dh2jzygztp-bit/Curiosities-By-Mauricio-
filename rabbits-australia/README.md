# 24 Rabbits Became 200 Million in Australia

A 55-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, in the "El Comandante" style (see [`el-comandante/README.md`](../el-comandante/README.md)) and the "Goldfish" story structure: a small everyday action with a huge, visible consequence. In 1859 a farmer released 24 rabbits "just for fun". Mauricio narrates it, and acts in it: the neighbors call him years later and the whole hill moves under his boots.

**Status: finished.** The video is `out/rabbits-australia_with_music.mp4`. A render also writes `out/rabbits-australia.mp4`, the same video without music. That file isn't committed.

## Files

- `video.js`: the video. 41 shots, the captions with exact word timings, the music and the transitions.
- `base.js`: shared helpers copied from the Goldfish short (2.5D layers, camera, banners, tags, the `S` shot helpers). It also holds `NP.SAFE = {z:.9, y:110}`, which pulls every world camera back a little and tilts it down, so the action sits inside the Shorts safe zone (see below).
- `chars.js`: the props and cast for this story: the rabbit (side view, with a heart-shaped patch so it's "the same little rabbit"), small rabbits and swarms, the crate, a wombat, the virus and vial, flying cash, the rabbit-proof fence, a handset, dust and hearts, plus Mauricio's outback hat and helmet and the farmer and neighbor guests.
- `sets.js`: the sets: the 1859 farm, the red outback (green, bare or dusk), the burrow cutaway and a paper backdrop.
- `shots1.js`, `shots2.js`: the shot templates, timed to the voice. `S.hookScene` (the farmer opens the crate and 24 rabbits burst out) is the first shot and the very last frames, so the reel loops.
- `voice.mp3`, `voice_env.js`: the ElevenLabs take ("Adam – Radio Announcer", stability 50, similarity 75, v4), with the pauses tightened and sped up 1.225× so the video is 55 s. `voice_take_original.mp3` is the untouched take (69.5 s). This take speaks slowly (about 2.4 words per second), which is why it needs more speed-up than the 1.07–1.09× used in other videos. To redo it from the kit folder, run `python3 tools/tighten.py ../rabbits-australia/voice_take_original.mp3 ../rabbits-australia/words_raw.json ../rabbits-australia/voice.mp3 --tempo 1.225 --keep "right?=0.30" "wrong.=0.34" "boots.=0.30" "problem.=0.30" "twist?=0.30" "back.=0.26" "thing.=0.20"`.
- `narration_elevenlabs.txt`: the script that was pasted into ElevenLabs, with the emotion tags.
- `words.json`, `captions.txt`, `caps.json`: the word timings of `voice.mp3`, the caption lines, and the captions built by `tools/caps.py`.
- `youtube.txt`: the title, description (with the music credit and 5 hashtags) and a pinned comment.
- `thumbnail.jpg`: the YouTube thumbnail (1080×1920). `thumb.js` + `thumbnail.js` draw Mauricio's layer with the kit, and `thumbnail/` holds the picture, the scripts and the layers (see "Thumbnail" below).

## How it's made

- **Hook in the first frame:** the farmer is already moving at frame 0, standing by a closed crate marked "24 RABBITS". The voice says "He let twenty-four rabbits loose…" and the lid flies open on a crash zoom.
- **Mauricio** is drawn with `mauricio.js` from the kit, full-body or bust, never inside a circle. He wears a clean felt outback hat (`RB.hat` in `chars.js`: dented crown, dark band, wide brim with the tips curled up a little), answers the neighbor's phone call, stands on the burrows' grass, wears a helmet for "war" and ends up asking the viewer the final question.
- **The hat sits above his brows,** so every expression of the rig stays readable, and nothing hangs in front of his face. The first version had corks dangling from the brim across the eyes, which looked like dirt on the character, and an arched brim that hid the brows. It was redrawn after the user said the hat "looks weird and dirties the character". It was checked on all 12 main expressions, in bust and full body.
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes, irises and slides. Depth comes from parallax layers and camera moves.
- **Fast pacing:** 41 shots in 55 s, about one every 1.3 s.
- **Made for the YouTube Shorts screen:** the player draws its own interface over the video (the top bar above y 190, the title and subscribe area below y 1500, and the like/comment/share buttons at x > 950 for y 900–1500, all of this approximate for a 1080×1920 canvas). So the captions sit at `capY` 1250 (two shots differ: `rb_boots` 1020, so the rabbits at his boots stay visible, and `rb_burrow` 1330, below the tunnel), with `captionStyle: {size: 76, maxW: 860}` so long chunks stay out of the button column. Faces, feet and the key objects sit between y 250 and 1480: `NP.SAFE` in `base.js` moves every world camera, and the busts, the crate, the YES/NO card, the "321" shot, the burrow and a few more shots were laid out again by hand. The first version had the captions at y 1750–1860, hidden by the Shorts interface. `tools/safezone.py` in the kit draws these zones over `tools/stills.js` frames.
- **Kid-safe:** no blood and no deaths on screen. "It killed most of them" is shown with a falling counter and an emptier field.
- **It loops:** no fade at the start or end. The last 0.38 s (`rb_loop`) is the first frame again.
- **It ends on a question,** not on "like and subscribe": "Be honest: would YOU have opened that box?" The card has YES and NO buttons, to invite a comment.
- **Music:** "Scheming Weasel (faster version)" by Kevin MacLeod, ducked under the voice. The credit is in `youtube.txt`.

## What the video claims, and how sure we are

- **24 rabbits, Christmas Day 1859, Barwon Park, Thomas Austin:** the classic account (Cambridge, Smithsonian). Some sources (National Geographic, the National Museum of Australia) say 13.
- **About 200 million rabbits today, all descended from his:** UNSW/PNAS 2022 for the descent. The 200 million figure has no clear primary source.
- **600 million at the peak, in the late 1940s:** a single source (National Museum of Australia).
- **Up to A$200 million a year to agriculture:** ABARES / PestSmart, at the high end of the range.
- **321 threatened species affected:** a single source (invasives.org.au).
- **The rabbit-proof fence, about 2,000 miles (3,256 km), 1901–1907:** Australian Geographic and Wikipedia. Rabbits had already crossed it before it was finished.
- **Myxomatosis in 1950 killed most rabbits, and the survivors' offspring resisted it:** widely reported, but we didn't check a primary source.
- **A doe can get pregnant the same day she gives birth:** a well-known rabbit biology fact, not checked against a primary source.
- "His neighbors called me" is a storytelling device: Mauricio is a character, not a witness.

## Thumbnail

The user brought a cartoon picture (red banner "24 RABBITS = 200 MILLION", a farm, four rabbits, an open crate) with a different character in the middle, and asked to **change only the character for Mauricio**. Everything else in `thumbnail.jpg` is the user's picture, pixel for pixel.

- Mauricio is the **toon Mauricio** of the kit (`MAU.tallFull`, drawn in the style of the user's picture: huge eyes with tall pupils, giant grin, wide sleeves, noodle forearms, long legs, big boots; the user asked "mejora a mauricio, hazlo con el mismo estilo de animacion de la primera miniatura"), with the white head, green jacket with the "?" pin, orange trousers, white gloves and the outback hat. His face is wide eyes + the big laugh, arms spread and up, legs nearly straight so the right boot lands in front of the crate. `thumb.js` is the shot template (`rb_thumb`) and `thumbnail.js` the one-shot video that renders it. Pose and size are constants at the top of `thumb.js` (feet `x:540, y:1812`, scale `1.43`: the hat stops just under the red banner and the gloves stay inside the frame; `hatY:-12` lifts the hat so the eyebrows show under the brim). `thumbnail/before_after.jpg` puts the user's picture, the first Mauricio thumbnail (classic) and this one side by side.
- The old character was painted out of the picture by `thumbnail/clean_background.py` (a one-off made for this picture: mask by colour inside a hand-made region of interest, OpenCV inpainting for hills and grass, a fitted colour model for the open sky, the banner's black edge rebuilt from its own profile, and the crate's bottom-left corner redrawn where the old boot covered it). The result is `thumbnail/background_clean.png`, so Mauricio can be re-posed or resized without redoing that work.
- `thumbnail/original.jpg` is the picture as the user sent it. `thumbnail/mauricio.png` is Mauricio's layer on a transparent background. `thumbnail/compose.py` pastes it on the clean picture and adds a soft shadow under each shoe.

To change his pose or size, edit the constants in `thumb.js` (or pass `'{"s":1.3,"x":520}'` as the 3rd argument of `render_mau.js`), then, from the kit folder:

```bash
cd ../Mauricio-New-Plantels
```

```bash
node ../rabbits-australia/thumbnail/render_mau.js ../rabbits-australia/thumbnail.js ../rabbits-australia/thumbnail/mauricio.png
```

```bash
python3 ../rabbits-australia/thumbnail/compose.py
```

`clean_background.py` needs numpy, scipy, opencv-python(-headless) and Pillow, and only has to be run again if `original.jpg` changes.

## Render

From the kit folder:

```bash
cd ../Mauricio-New-Plantels
```

```bash
node tools/build.js ../rabbits-australia/video.js
```

That takes about 6 minutes and writes `out/rabbits-australia_with_music.mp4` (and the no-music copy).

To see every shot as a contact sheet first:

```bash
node tools/stills.js ../rabbits-australia/video.js ../rabbits-australia/out/stills
```
