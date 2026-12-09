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
- `in`: transition into the shot: `cut` (default) `flash` `whip` `zoom` `zoomcut` `swirl` `slide` `blur` `iris`. `zoomcut` punches into the old shot and lands on the new one already zooming out: a fast cut with no gap and no blur.
- `beats`: `[time, expression, pose]` changes during the shot. Mauricio snaps into each one with a little overshoot, cut-out style.
- `say`: the caption. Words pop in one by one, and `*stars*` make a word red. Write `1962|nineteensixtytwo` to show "1962" but time it like the spoken words.
- `capY:560`: move the captions of this shot up or down (the default is 1230, mid-screen), so they don't cover a face.
- `hits:[0.8]` adds a punch zoom, shake and impact sound at 0.8 s. `push:0.1` sets the slow camera push-in.
- `bg`: `'sunburst'` or `{type:'dots', color:'#C92A2A'}`. Types: `sunburst dots paper night ocean alarm dark blur wall sky solid gradient image` (`{type:'image', src:'pics/x.jpg', blur:8}`), plus `sub` (inside a submarine: pipes, gauges, porthole; add `alarm:true` for red alert or `hot:true` for heat) and `deep` (underwater with light rays and bubbles). The story sets `street`, `hall` and `road` are in `sets.js` (see *Story sets* below).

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
| `outro` | question to the audience with answer buttons | `question`, `options:[['YES','#2FB344'],['NO','#E03131']]`, `cta`; timing/placement: `qAt` `qY` `optAt` `optGap` `optY` `ctaAt` `ctaY` `ctaSize` |
| `scene` | a story stage: other characters, moving props, name banner, stamp, with Mauricio narrating from a corner badge | `cast`, `props`, `name`, `word`, `stamp`, `tint`, `narrator:false` |

Most templates also take `mau:false` (hide Mauricio), `scale`, `headY` and `mauX`. Sticker icons in `talk` take `iconScale`.

## Story scenes (`scene` + cast)

`scene` is for showing the story itself rather than Mauricio explaining it. The other characters come from `cast.js`: `arkhipov`, `captain`, `politruk` (commissar), `sailor`, `sailor2`, and `mauricio` (the new full-body Mauricio).

Medieval / early-modern townsfolk (all with hair or hats, period clothes): `troffea` (a dancing woman, braid and coif), `townsman`, `townswoman`, `baker`, `drummer`, `fifer`, `trumpeter` (they play with `play:true`), `mayor` (robe, fur, gold chain), `councilor`, `councilor2`, `doctor` (glasses, scholar's cap). `CAST.folkRandom(seed)` makes a new random townsperson; crowds use it.

```js
{tpl:'scene', dur:3, bg:{type:'sub', alarm:true}, name:'THE CAPTAIN', capY:1480,
 cast:[{who:'captain', x:540, y:1760, s:1.6, expr:'angry', shout:true, armR:'pointHi', armL:'fist'}],
 props:[{icon:'torpedo', x:-500, y:600, to:[540, 600], at:1.5, moveAt:1.5, moveDur:.5, sfx:'whoosh'}]}
```

- **cast:** `who`, `x`, `y` (where the feet are), `s` (size), `expr`, `armL`/`armR`, and `beats:[[time, expr, armL, armR]]` for changes. Also:
  - `shout` (bigger mouth), `look:[x,y]` (eye direction), `sweat`, `shake`, `tilt`, `flip`, `dim`
  - `at` (pop in at this time), `to:[x,y]` with `moveAt`/`moveDur` to walk
  - `label:'ARKHIPOV'` (name tag), `badge:{icon:'check', at:1.2}` (an icon pops above the head)
  - `dance:'wild'|'jig'|'twirl'|'sway'|'flail'|'stomp'|'tired'` (a looping dance; `ph` phase, `sp` speed, `amp`, `danceAt`/`danceEnd`, `keepArms`). Mauricio dances too.
  - `walk:1.6` (steps per second), `fall:[at, dur]` + `fallDir:1|-1` (1 = head lands to the left; mirrored with `flip`) + `stars` (collapses, with a thud), `redShoes`, `hold:'torch'|'bowl'|'book'|'stick'` (`holdL` for the other hand), `play` / `playEnd` (musicians), `depth` (parallax layer), `popSfx:false`
  - Cast expressions: neutral happy talk wow think blown nope haha uhoh ohno trust huh determined angry sad relief no calm manic dizzy tired scared shock smug scheme play joy. Arms: down relax hips book point pointHi fwd wipe fist up wave chin.
- **props:** an `icon` or `text` at `x, y`, with:
  - `s` (size), `at` (pops in), `to:[x,y]` + `moveAt` + `moveDur` + `ease:'in'` (falls/slides), `bob`, `wobble`, `rot`, `flip`
  - `glow:'rgba(…)'`, `circle`, `back:true` (behind the cast), `opt` (icon options), `sfx:'whoosh'` (sound when it pops in at `at`; the default is a pop, `sfx:false` is silent)
  - `nope:true` + `nopeAt` (a red "no" slash lands on it), `sparkle:true`, `depth`, `is` (icon size inside the circle). A prop with only `sparkle` draws just sparkles.
- **crowd:** `crowd:{seed, rows:[{y, s, n, x:[x0, x1]}], dance:true|false|'tired', at:[t0, t1] (they pop in one by one), styles, exprs, expr, look, skip:[[x, y, r]] (keep a spot clear), redShoes, sweat}`. Every member has their own clothes, dance and phase.
- **walkers:** `walkers:{n, seed, path (default FX.ROAD_PATH), u0, gap, speed, dancers}`: a procession walking along a path.
- **counter:** `counter:{from, to, at, dur, label, x, y, size, plain, kicks}`: a number that rolls up (with a riser sound; `sfx:false` for none).
- **camera:** `cam:[[t, fx, fy, zoom, rot, ease], ...]` keyframes (ease `io` `out` `in` `back` `lin`; a keyframe may sit before 0 so the shot opens mid-move), `pan:[dx, dy]`, `push`, `sway`, `shake`, `hits` (with `hitZoom`, `hitShake`). Story sets have parallax: far layers move less than near ones.
- **crowd speed:** `crowd:{..., sp:1.25}` makes the whole crowd dance faster.
- **speed lines:** `speedLines:{at, end, x, y, inner, color, alpha, n}`: radial motion lines (for a cover frame that already feels in motion).
- **choice:** `choice:{options, at, gap, y, s, dx, cta, ctaY, ctaSize, ctaAt}`: the outro's YES/NO buttons on top of a scene, smaller and wherever you want them.
- **loop:** `tShift:-total` on the last shot runs its clock so it ends at 0. Give it the same set, crowd and camera as shot 1 and the end flows straight back into the first frame.
- **on top:** `name` (banner: `nameAt`, `nameY`, `nameSize`), `word` (`wordAt`, `wordY`, `wordSize`), `stamp` (`stampAt`, `stampX`, `stampY`, `stampSize`, `stampRot`), `tint:'rgba(0,0,0,.3)'`, `vignette`, `flashAt`.
- **narrator:** Mauricio's corner badge is on by default. `narr:'happy'` changes his expression, `narrX`/`narrY` move him, and `narrator:false` hides him.

**Expressions (`expr`):** neutral talk happy laugh wow shock scream cry sad angry rage smug evil think suspicious nervous oops deadpan dead dizzy starstruck love wink confused disgust determined calm

**Bust poses (`pose`):** idle chin point pointUp pointOut pointLeft pointCam wave shrug facepalm cheeks stop thumbs peace fists present presentLeft mouth temple hold claws scheme

**Icons (`icon`):** skull crown clock bomb bulb money fire globe book question warning check cross flag trophy ship emu soldier sub torpedo nuke mushroom thermometer (`iconOpt:{level:.9}`) calendar (`iconOpt:{month:'OCT', day:27}`) ear radio (`{dead:true}`), and from `sets.js`: note drum party bread (`{mold:true}`) shoe (`{color}`) brain (`{storm:true}`) scroll (`{text:'MORE\nDANCING!'}`) chapel shield candle storm. Your own pictures go in through `img`.

## Story sets (`sets.js`)

Full, layered cartoon backgrounds for `scene` (and any template's `bg`). No blur: depth comes from parallax, so when the camera moves, far layers move less.

- `street`: a medieval town street (Strasbourg): half-timbered houses with people in the windows, the cathedral spire, cobbles, a pennant garland in front.
  `light:'day'|'dusk'|'night'|'grey'`, `seed` (which houses), `onlookers:0..1`, `spire` (x, `null` = none), `garland:false`, `empty:true` (empty shop goods),
  `props:[['stall', x, {goods:'bread'|'veg'|'cloth'|'empty'}], ['barrels', x], ['barrel', x], ['crates', x], ['well', x], ['cart', x], ['banner', x]]`,
  `stage:{x, y, w, at}` (a wooden stage that slams up at `at`), `fg:[['barrel', x], ['crates', x], ['torch', x]]` (in front of everyone).
- `hall`: a guild/council hall: gothic windows, banners, chandelier, tiled floor, and the council table in front (`tableY`, `cloth`, `items`; `front:false` hides it).
- `road`: the countryside: mountains, the city far away, a winding road up to a chapel on a hill (`glow:true`). `FX.ROAD_PATH` is the road, for `walkers`.

## Video options

Besides `shots`: `voice`, `env`, `total` (exact length), `captions`, and
- `crisp:true` (transitions without blur), `fadeIn` / `fadeOut` (seconds, default .25 / .35; 0 = none; use 0 for a looping ending),
- `captionStyle:{size, numScale}`: caption size, and how much bigger words with digits are (`numScale:1.45` makes years and numbers stand out),
- `crf` (x264 quality of the final file, default 20; higher = smaller), `tune` (for example `'animation'`). `build.js --keep` keeps the rendered segments.
- `cutSfx` (sound on plain cuts, default `'tick'`; `false` = silent), `sfxVol` (default .5), `sfxDuck` (how much effects dip under the voice, default .35).
- Per shot: `sfx:[[time, 'stomp', gain], ...]` for extra sounds, `sfxIn` (gain of the transition sound). Sounds: whoosh pop tick hit boom stamp ding alarm rumble stomp thud riser crowd.

## Voiceover

```bash
python3 tools/voice.py ../my-new-video/voice.mp3 ../my-new-video/voice_env.js
```

This makes Mauricio's mouth follow the real voice, and prints the phrase timings as a `captions:` list you can paste in and fill with the words. Then add `voice:'voice.mp3'` and `env:'voice_env.js'` to the script, and make the shot durations add up to the voice length (or set `total:` to the exact length).

For cuts and hits exactly on the words, get the time of every word:

```bash
python3 tools/align.py ../my-new-video/voice.mp3 ../my-new-video/narration.txt
```

(needs `pip install pocketsphinx`). A caption line can then carry those times as a 4th element, `[start, end, 'text', [start of each word]]`, and each word pops in when it is said. `../dancing-plague/video.js` is built this way.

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
- `cast.js`: the story characters (Arkhipov, captain, commissar, sailors, the medieval townsfolk) and their dances, used by `scene`.
- `sets.js`: the story sets (`street`, `hall`, `road`) and their icons.
- `templates.js`: the 15 shot templates. Add your own here: each one is a single `draw(c, lt, s, X)` function.
- `player.html`: the timeline, transitions and caption timing, plus the preview player.
- `tools/build.js`: render to MP4. `tools/mix.py`: sound effects and music. `tools/voice.py`: voice envelope and phrase timings. `tools/align.py`: word timings. `tools/stills.js`: still frames and contact sheets.
