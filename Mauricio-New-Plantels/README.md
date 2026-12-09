# Mauricio New Plantels: reusable animated shots for Curiosities By Mauricio

A library of **ready-made Mauricio shots** for vertical shorts (1080×1920, 30 fps). The style is fast 2D cut-out animation: big faces, snappy pose swaps, punch zooms, whip transitions and word-by-word captions with red keywords.

You write a video as a list of shots, and the kit animates, captions, adds sound effects and renders it to MP4.

- **Watch it:** `out/showreel.mp4` is a 44 s short about the Great Emu War (1932) that uses the first 14 templates (`scene` is not in it yet). A small "TEMPLATE · name" chip at the top tells you which one you're seeing.
- **Look up the character:** `docs/sheet_expr.png` (27 expressions), `docs/sheet_poses.png` (22 arm poses), `docs/sheet_hands.png` (7 hand gestures), `docs/sheet_full.png` (full-body Mauricio).

## Make a new video

Each video gets its own folder next to this kit, like `../emu-war/`:

```
Curiosities-By-Mauricio-/
  Mauricio-New-Plantels/     ← this kit (shared by every video)
  emu-war/                   ← video.js, narration.txt, voice.mp3, voice_env.js, out/emu-war.mp4
  my-new-video/
```

1. Make the folder and copy `videos/_template.js` into it as `video.js`. Edit the shots.
2. Preview: open `player.html?v=../my-new-video/video.js` in Chrome. Click or press Space to play/pause, use ←/→ to jump, or drag across the frame to scrub.
3. Render from this folder:
   ```bash
   node tools/build.js ../my-new-video/video.js
   ```
   This writes `../my-new-video/out/my-new-video.mp4` (voice + sound effects, **no music**). The file is named after the folder.

Paths inside a video script (`voice`, `env`, `img`) are relative to that script's folder. Scripts inside `videos/` still work and render to `out/`.

A shot looks like this:

```js
{tpl:'talk', dur:3, in:'whip', bg:'sunburst',
 beats:[[0, 'talk', 'idle'], [1.2, 'wow', 'pointUp'], [2.3, 'smug', 'thumbs']],
 say:'Yes, really. About *20,000* giant emus.'}
```

- `tpl`: which template (see below). `dur`: seconds (each template has a default).
- `in`: transition into the shot: `cut` (default) `flash` `whip` `zoom` `swirl` `slide` `blur` `iris`.
- `beats`: `[time, expression, pose]` changes during the shot. Mauricio snaps into each one with a little overshoot, cut-out style.
- `say`: the caption. Words pop in one by one, and `*stars*` make a word red. Write `1962|nineteensixtytwo` to show "1962" but time it like the spoken words.
- `capY:560`: move the captions of this shot up or down (the default is 1230, mid-screen), so they don't cover a face.
- `hits:[0.8]` adds a punch zoom, shake and impact sound at 0.8 s. `push:0.1` sets the slow camera push-in.
- `cam:[[0, 1.3, 0, 300], [1.2, 1, 0, 0], [2, 1.6, -100, 500, 0, 'snap']]`: camera moves inside the shot (see *Camera moves* below).
- `bg`: `'sunburst'` or `{type:'dots', color:'#C92A2A'}`. Types: `sunburst dots paper night ocean alarm dark blur wall sky solid gradient image` (`{type:'image', src:'pics/x.jpg', blur:8}`), plus `sub` (inside a submarine: pipes, gauges, porthole; add `alarm:true` for red alert or `hot:true` for heat) and `deep` (underwater with light rays and bubbles).

### Video-wide options

These go at the top level of `VIDEO({...})`, next to `shots` (see `../no-pain/video.js` for a full example):

- `include:['sets.js', 'shots.js']`: your own scripts, loaded in order before the video. Use them to add templates (`TPL.name = {dur, draw(c, lt, s, X), sfx(s)}`).
- `noBlur:true`: no blur anywhere. Transitions stay sharp. A `whip` then butts the two shots together with an ink seam (add `noBlurWhip:'streaks'` for white speed streaks instead, as in `../hand-on-the-wall/`). `zoom` and `swirl` drop their ghost copies. See *Camera moves and no blur* below.
- `fade:false`: no black fade in or out (use it for videos that loop). `vignette:.2` and `grain:.03` change those overlays; `0` turns them off.
- `cutSfx:false`: no automatic whoosh on transitions, for when your shots place their own sounds. Each shot can also have `sfx:[[t, 'pop', gain]]`, with `t` in seconds from the shot start. Template `sfx(s)` functions use the same convention: seconds from the shot start, never global video time. `build.js` stops before rendering if most of the sound effects land in the first 2.5 s, because that means the times were given in the wrong convention.
- `music:{src:'music/song.mp3', start:1.6, vol:.2, tempo:1.08, duck:.5, cuts:[[8.1, 8.8]]}`: `build.js` mixes this in when you don't pass `--music`. The song starts `start` seconds in and plays at `tempo` speed. It dips under the voice by `duck` and stops for each `cuts` window (times in the video).
  - Optional: `fadeIn` and `fadeOut` (seconds, default 0.4 and 1.2), and `duckAttack` and `duckRelease` (seconds, default 0.03 and 0.4). Slower values, such as `duckAttack:.15, duckRelease:.9`, stop the music from pumping between phrases.
  - The final mix is measured, raised to about -14 LUFS with one fixed gain (so the level never swells at the start), and then a fast limiter at -2 dBFS catches the loudest peaks.
- Captions can carry exact word times: `'What@0.00 would@0.26 *YOUR*@0.42'`.

## The 15 templates

| template | what it is | main parameters |
|---|---|---|
| `talk` | Mauricio talking to camera (medium close-up) | `beats`, `side:'left'/'right'`, `icon` sticker, `word` |
| `react` | extreme close-up reaction: punch zoom, speed lines, big word | `expr` (shock, scream, cry, laugh…), `word` |
| `think` | chin pose and a thought cloud | `icon`, `text`, `img`, `cross:1.5` (red line through it) |
| `chart` | bars grow and count up, Mauricio points | `title`, `bars:[{label, value, color, unit, icon}]`, `highlight` (crown) |
| `map` | stylised map: pins drop, route arrow draws, an icon travels | `title`, `pins:[[x,y,'LABEL',color]]`, `route:[[x,y]…]`, `traveler` (`travelerScale`), `region:[x,y,r]`, `img` (a real map), `waves:false`/`lands:false` (for a drawn map background like `mideast`) |
| `title` | stat slam: stacked banners hit one by one | `lines:['TITANIC','DEATH TOLL:','1500']` (a final number turns yellow), `img` |
| `nope` | a claim card gets a stamp, Mauricio wags his finger | `claim`, `icon`, `img`, `stamp:'WRONG!'` |
| `menacing` | dark, evil grin, floating menacing symbols | `word`, `expr` |
| `panic` | alarm lights, screaming, flying warning icons | `word`, `flyIcon` |
| `board` | full-body Mauricio with a pointer at a chalkboard | `lines:[…]`, `bigLine`, `underline` |
| `versus` | top vs bottom with a VS burst | `a:{label, icon, color, img}`, `b:{…}`, `bg` (behind the panels as they slide in) |
| `year` | a big number rolls up (year, count, death toll) | `from`, `to`, `label`, `icon`, `prefix`, `suffix`, `plain` |
| `frame` | a framed painting/photo on a wall, Mauricio reacts | `img` (your picture), `icon`, `label` |
| `outro` | question to the audience with answer buttons | `question`, `options:[['YES','#2FB344'],['NO','#E03131']]`, `cta` |
| `scene` | a story stage: other characters, moving props, name banner, stamp, with Mauricio narrating from a corner badge | `cast`, `props`, `name`, `word`, `stamp`, `tint`, `cam`, `narrBeats`, `narrator:false` |

Most templates also take `mau:false` (hide Mauricio), `scale`, `headY` and `mauX`. Sticker icons in `talk` take `iconScale`.

## Story scenes (`scene` + cast)

`scene` is for showing the story itself rather than Mauricio explaining it. The other characters come from `cast.js`: `arkhipov`, `captain`, `politruk` (commissar), `sailor`, `sailor2`, and `mauricio` (the new full-body Mauricio).

```js
{tpl:'scene', dur:3, bg:{type:'sub', alarm:true}, name:'THE CAPTAIN', capY:1480,
 cast:[{who:'captain', x:540, y:1760, s:1.6, expr:'angry', shout:true, armR:'pointHi', armL:'fist'}],
 props:[{icon:'torpedo', x:-500, y:600, to:[540, 600], at:1.5, moveAt:1.5, moveDur:.5, sfx:'whoosh'}]}
```

- **cast:** `who`, `x`, `y` (where the feet are), `s` (size), `expr`, `armL`/`armR`, and `beats:[[time, expr, armL, armR]]` for changes. Also:
  - `shout` (bigger mouth), `look:[x,y]` (eye direction), `sweat`, `shake`, `tilt`, `flip`, `dim`
  - `at` (pop in at this time), `to:[x,y]` with `moveAt`/`moveDur` to walk
  - `label:'ARKHIPOV'` (name tag), `badge:{icon:'check', at:1.2}` (an icon pops above the head)
  - Cast expressions: neutral happy talk wow think blown nope haha uhoh ohno trust huh determined angry sad relief no calm. Arms: down relax hips book point pointHi fwd wipe fist up wave chin.
- **props:** an `icon` or `text` at `x, y`, with:
  - `s` (size), `at` (pops in), `to:[x,y]` + `moveAt` + `moveDur` + `ease:'in'` (falls/slides), `bob`, `wobble`, `rot`, `flip`
  - `glow:'rgba(…)'`, `circle`, `back:true` (behind the cast), `opt` (icon options), `sfx:'whoosh'` (sound when it pops in at `at`; the default is a pop)
  - text props: `size`, `font:'title'`, `color`, `maxW` (shrink to fit a width), `strokeK` (outline thickness), `shadow`, `ls` (letter spacing). Put an `icon:'shade'` prop behind big text to darken a busy set.
- **on top:** `name` (banner: `nameAt`, `nameY`, `nameSize`), `word` (`wordAt`, `wordY`), `stamp` (`stampAt`, `stampX`, `stampY`, `stampSize`), and `tint:'rgba(0,0,0,.3)'`. With `cam` (or `hud:true`) these stay fixed on screen while the camera moves. `fg:[…]` are props drawn over the tint, and `flash:[0.6]` gives a warm light flash.
- **narrator:** Mauricio's corner badge is on by default. `narr:'happy'` changes his expression, `narrBeats:[[0, 'wow'], [1.2, 'scream']]` changes it during the shot (with a little bump), `narrX`/`narrY`/`narrR` move and size him, and `narrator:false` hides him.
- **writing:** a prop `{write:'MENE', x, y, size:250, at, writeAt, dur:1.9}` writes the word letter by letter with a glowing ghost hand (`hand:false` hides it, `handScale`, `handStay`, `color`, `ls` letter spacing).

## Babylon sets and the robe cast (`sets.js`)

Full-frame backgrounds that over-fill the frame and keep moving (flames, dust, cloth), so wide shots never feel empty:

- `palace`: Babylonian banquet hall. Options: `crowd:true` (back-row guests), `writing:['MENE','MENE','TEKEL','UPHARSIN']` (glowing on the plaster, `writeSize`, `px`/`py`), `throne:true`, `plaster:false`, `lamps`, `dark:0..1`, `fear:true` (red pulse).
- `plaster`: close-up of the plaster wall by the lampstand (`writing`, `dark`, `fear`).
- `cityNight`: Babylon at night with the Ishtar Gate (`army:true` for Persian torches). `desert`: sunset at the ruins of Ur with a dig site. `mideast`: drawn map of the Middle East (use with `map`, `waves:false`, `lands:false`).
- Icons: `ghosthand cup scales cylinder table spear torch shovel scroll tablet throne podium char ({who, expr, bg}) crowd lampstand aura handicon`.

Robe characters in `cast.js`: `belshazzar nabonidus daniel noble1 noble2 noble3 lady1 lady2 magus1 magus2 persian1 persian2 explorer`. Extra cast options: `hold:'cup'` (also spear, torch, scroll, cylinder, shovel; `holdL`, `holdS`, `holdRot`), `armsFront` (arms over the head, e.g. drinking), `knock` (knees knocking), `walking`, `lean`, `bob`/`bobSpeed`, `sway`. Extra expressions: `scared terror horror proud merry wise stern`.

## Camera moves and no blur

- `cam:[[time, zoom, x, y, rot, 'snap'?], …]` on any shot: `x`, `y` are where the centre of the frame looks (offset from the middle, in frame pixels), `zoom` ≥ 1. The camera glides between keys; a key marked `'snap'` cuts to the new angle with a small punch.
- `noBlur:true` at the top of the video script turns off the blur in transitions: whips butt the shots together with an ink seam (or use white speed streaks with `noBlurWhip:'streaks'`), and zoom/swirl/blur transitions drop their blur and ghost copies. The `blur` background (the default of `title`) and `title` with `img` are still blurred, so give `title` shots another `bg` and don't use `img` there.
- `sfx:[[time, kind, gain, seconds?], …]` at the top of the script adds sound cues on top of the automatic ones. Kinds (all in `tools/mix.py`):
  - basics: `whoosh pop tick hit boom stamp ding alarm rumble`
  - cartoon set (from `no-pain/`): `scratch` (record scratch) `bonk zap piano sizzle clink` (glass) `sparkle heart snap chain boing fall crowd` ("ooooh") `pills sting`
  - from `yamaguchi/`: `splash ring` (ears ringing after a blast; takes `seconds`)
  - story set (from `hand-on-the-wall/`): `murmur` (party crowd) `lyre drone scrape` (writing on plaster) `knock cup` (metal cup falling) `thud twinkle gasp wind march`
  - `murmur lyre drone scrape wind march` take a length in `seconds`.

**Expressions (`expr`):** neutral talk happy laugh wow shock scream cry sad angry rage smug evil think suspicious nervous oops deadpan dead dizzy starstruck love wink confused disgust determined calm

**Bust poses (`pose`):** idle chin point pointUp pointOut pointLeft pointCam wave shrug facepalm cheeks stop thumbs peace fists present presentLeft mouth temple hold claws scheme

**Icons (`icon`):** skull crown clock bomb bulb money fire globe book question warning check cross flag trophy ship emu soldier sub torpedo nuke mushroom thermometer (`iconOpt:{level:.9}`) calendar (`iconOpt:{month:'OCT', day:27}`) ear radio (`{dead:true}`). Your own pictures go in through `img`.

## Voiceover

```bash
python3 tools/voice.py ../my-new-video/voice.mp3 ../my-new-video/voice_env.js
```

This makes Mauricio's mouth follow the real voice, and prints the phrase timings as a `captions:` list you can paste in and fill with the words. Then add `voice:'voice.mp3'` and `env:'voice_env.js'` to the script, and make the shot durations add up to the voice length (or set `total:` to the exact length).

## Music

By default **the MP4 has no music**, on purpose. A popular song baked into the file gets claimed by YouTube Content ID and muted or blocked on TikTok and Instagram. Upload the clean MP4 and add the song inside the app (Shorts "Add sound", TikTok "Add sound", Reels "Add audio") at about 10–20% volume. On YouTube, keep Shorts with a claimed song under 60 seconds.

To hear how it will sound, or for a track you have the rights to, mix one in:

```bash
node tools/build.js ../my-new-video/video.js --music song.mp3 --music-start 30 --music-vol 0.22
```

That also writes `my-new-video_with_music.mp4`, where the song is ducked under the voice automatically.

## Requirements

Node with Playwright (Chromium), ffmpeg, and Python 3 with numpy. A 45 s short takes about 3 minutes to render on 4 cores.

## Files

- `mauricio.js`: Mauricio (new style). `mauBust` (close-up), `mauFull` (full body), `mauHead`, `hand`, plus the `EXPR`, `POSES` and `GEST` tables.
- `fx.js`: backgrounds, camera helpers, overlays (speed lines, burst, stamp, banner, big word, arrow, menacing symbols), icons and captions.
- `cast.js`: the story characters used by `scene`: Arkhipov, captain, commissar, sailors, and the Babylon robe cast. `CAST.ball` guests take `skinTone:'#D9A27A'` (in the species or in `p`) for a realistic skin tone on the face, ears, neck, hands and bare arms; left out, they keep the white head.
- Skin tones: `MAU.skinTone(hex)` gives `{skin, shade, ear, cheek}`, `MAU.withSkin(tone, fn)` draws with that tone, and `MAU.mauHead` takes `skin` and `ears`. Mauricio himself never uses them.
- `sets.js`: story backgrounds (palace, plaster, cityNight, desert, mideast) and their props/icons.
- `templates.js`: the 15 shot templates. Add your own here: each one is a single `draw(c, lt, s, X)` function.
- `player.html`: the timeline, transitions and caption timing, plus the preview player.
- `tools/build.js`: render to MP4. `tools/mix.py`: sound effects and music. `tools/voice.py`: voice envelope and phrase timings. `tools/stills.js`: still frames and contact sheets.
- Voice and captions, in this order (see `../no-pain/` for a worked example):
  1. `tools/words.py`: word-by-word timings of a voice (needs `pip install faster-whisper`).
  2. `tools/tighten.py`: shortens the gaps between words, keeps the pauses you name, and can speed it up with `--tempo`. Run `words.py` again afterwards.
  3. `tools/caps.py`: turns `words.json` and a text file with one caption per line into the `captions` list, each word on its exact time.
- `music/`: the only music tracks the videos use, all by Kevin MacLeod under CC BY 4.0. `music/CREDITS.md` lists them and has the credit to paste into the description.
