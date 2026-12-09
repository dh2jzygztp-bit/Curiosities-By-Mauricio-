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
- `bg`: `'sunburst'` or `{type:'dots', color:'#C92A2A'}`. Types: `sunburst dots paper night ocean alarm dark blur wall sky solid gradient image` (`{type:'image', src:'pics/x.jpg', blur:8}`), plus `sub` (inside a submarine: pipes, gauges, porthole; add `alarm:true` for red alert or `hot:true` for heat) and `deep` (underwater with light rays and bubbles).

## 3D "Rick" style (`pond` template) — the style for new story videos

Flat 2D characters inside a real 3D world (pond with reflective rippling water, dock, lush trees; a TV/pet-shop room; a globe), constant camera motion, 1–3-word captions, drawn animals (turtles, frogs, fish, eggs). First used in `../tortuga-estanque/`.

- **Read first:** [`docs/ESTILO-3D-RICK.md`](docs/ESTILO-3D-RICK.md) (parameters, golden rules, pre-render checklist) and `../investigacion/lecciones-aprendidas.md` (why each rule exists).
- **Start:** copy `videos/_template-3d.js` to `../my-video/video.js`.
- **Check before every render:** `node tools/review.js ../my-video/video.js out/rev` (contact sheets: start / middle / end of every shot) and `node tools/qa.js ../my-video/video.js 0.2` (must say `QA PASS`).
- **Built-in safety net:** the hero turtle and the sides of Mauricio/cast never leave the frame (the camera backs off/pans automatically); `fit:false` on a thing turns it off.

### `life` — a 3D biography world (first used for Warren Buffett, `../buffett-3d/`)

Same look and camera language as `pond` (cam keys, `punch`, `shake`, `big`, `tint`, `grade`, `flash`, `tags`, `count`, hero-safe framing, `qa.js`), with nine worlds for telling one person's life. `s.scene` picks one:

| scene | what is there | options |
|---|---|---|
| `street` | Omaha street: road, sidewalk, lawns, picket fences, a row of houses, THE modest house at x 0, a white mansion with a gold gate at x −34, street sign, lamps | `time:'day'\|'dawn'\|'sepia'\|'sunset'`, `sign:['OMAHA','NEBRASKA']` |
| `office` | 1940s stock room with an animated ticker board, or a boardroom with a long table and a city at sunset | `room:'ticker'\|'board'`, `tickerHi`, `ticker`, `tape` |
| `mill` | brick textile mill at dusk, chimneys with smoke, flickering BERKSHIRE HATHAWAY sign | `smoke` |
| `vault` | round vault door, coin mountains, cash stacks, falling bills | `rain` (0–1) |
| `diner` | checkered floor, counter, stools, menu board with the price circled (no logos) | `menu:[[item, price], ...]` |
| `hill` | snowy slope with pines and a growing $ snowball | `ball:{at, dur, r0, r1, z0, z1, x}` |
| `globe` | space, the Earth, a round platform | |
| `gallery` | museum hall, gold-framed portraits of the person at several ages, plaque | |
| `stage` | dark stage, spotlight, LED screen, 3D bars by age, falling bills | `screen:{lines, seq:[[t, lines]], size}`, `bars:{at, step}`, `rain` |

Things: `{t:'buf', x, z, age, ageTo, ageAt, ageDur, beats, hold, bike, cane, walk, to, toDur, flip, op, opTo, opAt, opDur, hi:true}` is Buffett (from `buffett.js`: `BUF.full`, ages 6 → 96, outfits and hair change with age). Props: `coin bill heart cert paper burger key cal sign spark`. `count:{at, dur, from, to, prefix, suffix, raw}` draws a rolling number.

## The 15 templates

| template | what it is | main parameters |
|---|---|---|
| `talk` | Mauricio talking to camera (medium close-up) | `beats`, `side:'left'/'right'`, `icon` sticker, `word` |
| `react` | extreme close-up reaction: punch zoom, speed lines, big word | `expr` (shock, scream, cry, laugh…), `word` |
| `think` | chin pose and a thought cloud | `icon`, `text`, `img`, `cross:1.5` (red line through it) |
| `chart` | bars grow and count up, Mauricio points | `title`, `bars:[{label, value, color, unit, icon}]`, `highlight` (crown) |
| `map` | stylised map: pins drop, route arrow draws, an icon travels | `title`, `pins:[[x,y,'LABEL']]`, `route:[[x,y]…]`, `traveler`, `region:[x,y,r]`, `img` (a real map) |
| `title` | stat slam: stacked banners hit one by one | `lines:['TITANIC','DEATH TOLL:','1500']` (a final number turns yellow), `img` |
| `nope` | a claim card gets a stamp, Mauricio wags his finger | `claim`, `icon`, `img`, `stamp:'WRONG!'` |
| `menacing` | dark, evil grin, floating menacing symbols | `word`, `expr` |
| `panic` | alarm lights, screaming, flying warning icons | `word`, `flyIcon` |
| `board` | full-body Mauricio with a pointer at a chalkboard | `lines:[…]`, `bigLine`, `underline` |
| `versus` | top vs bottom with a VS burst | `a:{label, icon, color, img}`, `b:{…}` |
| `year` | a big number rolls up (year, count, death toll) | `from`, `to`, `label`, `icon`, `prefix`, `suffix`, `plain` |
| `frame` | a framed painting/photo on a wall, Mauricio reacts | `img` (your picture), `icon`, `label` |
| `outro` | question to the audience with answer buttons | `question`, `options:[['YES','#2FB344'],['NO','#E03131']]`, `cta` |
| `scene` | a story stage: other characters, moving props, name banner, stamp, with Mauricio narrating from a corner badge | `cast`, `props`, `name`, `word`, `stamp`, `tint`, `narrator:false` |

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
- **on top:** `name` (banner: `nameAt`, `nameY`, `nameSize`), `word` (`wordAt`, `wordY`), `stamp` (`stampAt`, `stampX`, `stampY`, `stampSize`), and `tint:'rgba(0,0,0,.3)'`.
- **narrator:** Mauricio's corner badge is on by default. `narr:'happy'` changes his expression, `narrX`/`narrY` move him, and `narrator:false` hides him.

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

**Never silent: the synthesized bed.** `VIDEO({bed:'clock', bedVol:.3, ...})` (or `--bed clock`) puts a "time is running" bed under the whole video: clock tick/tock on every beat, a soft kick, a plucked bass line and a low pad, all synthesized in `tools/mix.py` (no samples, so no rights issue and no Content ID). It is ducked under the voice and stays in the clean MP4. `--bed none` turns it off for one render.

Sound effects you can cue in `sfx:[[time, name, gain]]`: `whoosh swish pop tick hit boom stamp ding flip cash riser rumble wind alarm crack sizzle splash chomp`. `flip` (a click roll landing on a bell) is for every date or year change, `cash` (a register "ka-ching") for money moments. Every render is normalised to **−14 LUFS** in two measured passes.

## Requirements

Node with Playwright (Chromium), ffmpeg, and Python 3 with numpy. A 45 s short takes about 3 minutes to render on 4 cores.

## Files

- `mauricio.js`: Mauricio (new style). `mauBust` (close-up), `mauFull` (full body), `mauHead`, `hand`, plus the `EXPR`, `POSES` and `GEST` tables.
- `fx.js`: backgrounds, camera helpers, overlays (speed lines, burst, stamp, banner, big word, arrow, menacing symbols), icons and captions.
- `cast.js`: the story characters (Arkhipov, captain, commissar, sailors) used by `scene`.
- `buffett.js`: Warren Buffett, full body, at any age (`BUF.full(c, x, feetY, s, {age, expr, armL, armR, hold, bike, cane, walk})`, `BUF.portrait`).
- `pond.js` + `world.js`: the 3D "Rick" pond template. `life.js`: the 3D biography template (`TPL.life`).
- `templates.js`: the 15 shot templates. Add your own here: each one is a single `draw(c, lt, s, X)` function.
- `player.html`: the timeline, transitions and caption timing, plus the preview player.
- `tools/build.js`: render to MP4. `tools/mix.py`: sound effects and music. `tools/voice.py`: voice envelope and phrase timings. `tools/align.py` + `tools/caps.py`: per-word voice timings and ready-made captions from a known script (no speech recogniser needed). In the script, `{1930.|nineteen thirty.}` shows `1930.` in the captions while the voice says the words; `--force U:T` makes unit U start at the pause nearest T s when the printed table is wrong somewhere. `tools/tighten.py`: cuts every pause of the voice to 0.22 s (or the length you give, e.g. `--after 12:.45` for the beat after "Nope.") and moves the align.py times with it. `tools/thumb.js`: thumbnail PNG from a one-shot video script. `tools/stills.js`: still frames and contact sheets (`--nocap`: without captions, for thumbnails). In the `life` stage, `screen.scale` and `screen.colors` set each line's size and colour (e.g. a big gold "99%" over a smaller white "AFTER 50").
