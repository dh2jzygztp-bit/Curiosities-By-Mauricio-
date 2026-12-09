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
- `hits:[0.8]` adds a punch zoom, shake and impact sound at 0.8 s. A hit can carry a strength, `hits:[[0.8, 1.4]]`. `hitSound:'knock'` changes its sound (`'none'` for silent camera hits). `push:0.1` sets the slow camera push-in.
- `sfx:[[0.5, 'knock', 1.2]]`: extra sound effects at shot times (`[time, kind, gain]`). `cutSound:false` (or a kind) changes the tick on the cut into the shot.
- Sound effects (all synthesized in `tools/mix.py`): `whoosh pop tick hit boom stamp ding alarm rumble knock` (a finger on aquarium glass) `bubble bang` (a fist on a wall) `zip` (something darting away).
- Video options: `fadeIn:false` starts on frame 0 with no fade from black (use it for hooks that start mid-action); `fadeOut:false` keeps the last frame instead of fading out (better for loops). `loop:0.3` (seconds) makes a seamless loop: the last 0.3 s replay the run-up to frame 0 of shot 1 (shot 1 drawn at negative local time, no captions), so the very last frame is identical to frame 0; a soft `tick` marks the cut into it (`loopSound` changes it). Use it with `fadeIn:false, fadeOut:false`, and put any extra hold on the last shot before those 0.3 s. `captionStyle:{y:1560}` puts every caption on one line; a shot's `capY` overrides it.
- `bg`: `'sunburst'` or `{type:'dots', color:'#C92A2A'}`. Types: `sunburst dots paper night ocean alarm dark blur wall sky solid gradient image` (`{type:'image', src:'pics/x.jpg', blur:8}`), plus `sub` (inside a submarine: pipes, gauges, porthole; add `alarm:true` for red alert or `hot:true` for heat) and `deep` (underwater with light rays and bubbles).
- Detailed home and lab backgrounds (made for the goldfish shorts, full of things to look at):
  - `kitchen`: breakfast kitchen with a window, cabinets, wall clock, tiled backsplash, fridge with drawings, toaster, kettle, fruit bowl and a breakfast table (`floor`, `tiles:[colour, colour]`, `tableX`, `tableY`, `table:false`).
  - `kidroom`: a kid's bedroom with starry wallpaper, bunting, window, toy shelves, dino and space posters, rug and toy box (`floor`, `wall`, `windowX`, `shelfX`, `posterX`, `poster2X`, `toyX`). Move `poster2X` away (e.g. 1150) when someone's head would sit in front of the planet poster.
  - `lab`: a science lab in Israel: flag, whiteboard, monitors, beakers, microscope, lab floor (`floor`, `target:[x, y]` draws a target on the floor).
  - `bedroom`: a cosy bedroom wall; `bangs:[times]` (absolute seconds) make the picture frames jump and crack the wall.
  - `aquarium`: full-frame underwater tank: light rays, plants, rocks, gravel, bubbles (`floor`).

## Write it so it works (from the channel's numbers)

Every new video follows **[ESTILO_GOLDFISH.md](../ESTILO_GOLDFISH.md)** (in Spanish). It holds the whole recipe: topic and title formula, script beats with target times, ElevenLabs rules, the 1.25× voice speed-up with the silence caps (`tools/capsil.py`), the animation parameters, captions at y 1560, the loop, audio levels, the checklist, the thumbnail, and the title, description and hashtags. It is not repeated here. The reason: *Why Do Goldfish Get HUGE in Lakes?* got 35.6K views, against a median of about 1.3K for the channel's other shorts. `../goldfish-memory/` is the reference implementation.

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

`scene` is for showing the story itself rather than Mauricio explaining it. The other characters come from `cast.js`: `arkhipov`, `captain`, `politruk` (commissar), `sailor`, `sailor2`, `boy` (an 8-year-old in starry pajamas and slippers, big head, bedhead hair), and `mauricio` (the new full-body Mauricio). To put Mauricio in the story as a character, use `who:'mauricio'` and `narrator:false`.

```js
{tpl:'scene', dur:3, bg:{type:'sub', alarm:true}, name:'THE CAPTAIN', capY:1480,
 cast:[{who:'captain', x:540, y:1760, s:1.6, expr:'angry', shout:true, armR:'pointHi', armL:'fist'}],
 props:[{icon:'torpedo', x:-500, y:600, to:[540, 600], at:1.5, moveAt:1.5, moveDur:.5, sfx:'whoosh'}]}
```

- **cast:** `who`, `x`, `y` (where the feet are), `s` (size), `expr`, `armL`/`armR`, and `beats:[[time, expr, armL, armR]]` for changes. Also:
  - `shout` (bigger mouth), `look:[x,y]` (eye direction), `sweat`, `shake`, `tilt`, `flip`, `dim`
  - `at` (pop in at this time), `to:[x,y]` with `moveAt`/`moveDur` to walk
  - `label:'ARKHIPOV'` (name tag), `badge:{icon:'check', at:1.2}` (an icon pops above the head)
  - Cast expressions: neutral happy talk wow think blown nope haha uhoh ohno trust huh determined angry sad relief no calm mischief guilty sleepy. Arms: down relax hips book point pointHi fwd wipe fist up wave chin tap tapHi sprinkle (or your own angles, `[upper, fore]` in radians). Arms that start with `point` or `tap` show an index finger.
  - Walking: anyone moving with `to` swings their legs while they move (`walk:true` walks in place, `walkSpeed`, `ease:'linear'` for a steady walk). `holdR(c, x, y, angle)` draws a prop in the boy's right hand.
- **props:** an `icon` or `text` at `x, y`, with:
  - `s` (size), `at` (pops in), `to:[x,y]` + `moveAt` + `moveDur` + `ease:'in'` (falls/slides), `bob`, `wobble`, `rot`, `flip`
  - `glow:'rgba(…)'`, `circle`, `back:true` (behind the cast), `opt` (icon options), `sfx:'whoosh'` (sound when it pops in at `at`; the default is a pop)
- **on top:** `name` (banner: `nameAt`, `nameY`, `nameSize`), `word` (`wordAt`, `wordY`), `stamp` (`stampAt`, `stampX`, `stampY`, `stampSize`), and `tint:'rgba(0,0,0,.3)'`.
- **narrator:** Mauricio's corner badge is on by default. `narr:'happy'` changes his expression, `narrX`/`narrY` move him, and `narrator:false` hides him.
- **camera:** `zoom` (a number, or keyframes `[[t, z], [t, z, 'snap']]`), `focus` (the zoom pivot `[x, y]`, or keyframes `[[t, x, y]]` to pan), `push`, `hits` (with strengths), `hitZoom` (punch size, .12) and `hitShake` (pixels, 24). A punch zoom on the action in the first two seconds: `zoom:[[0, 1.3], [.6, 1.5, 'snap']], focus:[x, y], hits:[[0, 1.4], [.6, 1.3]], hitZoom:.2`.
- **your own drawing:** `under(c, lt, X, s)` runs after the background, `mid` between the cast and the front props, `over` on top (all inside the camera), and `top` after the camera (screen space). `bg` can also be a function. `X.t` is the global time, `X.talk(lt)` the voice's mouth level and `X.blink(lt)` a blink.

## Pets & home props (`fish.js`)

Crisp vector drawings in the kit's style (thick outline, flat colours, no blur), all pure functions of time:

- `FISH.goldfish(c, x, y, s, o)`: a goldfish, `(x, y)` = body centre, facing right (`flip:true` faces left). `o`: `t`, `expr` (`normal wow scared flinch glare happy love tired smug determined`), `swim` (tail speed 0..2), `look:[x, y]`, `squash`, `tilt`, `mouth` (`o open smile smirk frown wavy grit`), `bubbles`.
- `FISH.tank(c, x, y, w, h, o, inner)`: an aquarium standing on `(x, y)` (bottom centre) with gravel, plants, a little castle, bubbler, light rays and glass highlights. `inner(c, g)` draws the fish inside the water (`g = {L, R, T, B, wy, gTop}`). `o`: `castle:{x:.7, s:.55}` or `false`, `castleFront:true` (the fish hides behind it), `bubblerX`, `ripples:[[t0, x, y]]` (sound rings, global seconds), `lid:false`, `front(c, g)`.
- Props: `castle`, `dresser(c, x, y, w, h)` (top surface at y), `hand(c, x, y, s, rot)` (a big kid hand pointing along +x, fingertip at about x + 290·s), `foodCan`, `flakes(c, t, x, y, t0, {n, fall, spread})`, `lever(c, x, y, s, k)`, `clock(c, x, y, r, hours, {rim})`, `fishCar` (the Israeli fish-driven tank on wheels; `{t, spin}`, `inner` draws the driver), `israelFlag`, `bedBack`/`bedFront` (draw the fish between them), `rings` (sound rings), `stopwatch(c, x, y, s, '0:03')`, `poster(c, x, y, s, k, face)` (WANTED: THE TAPPER).
- They are also scene icons: `{icon:'goldfish', opt:{expr:'happy'}}`, `castle`, `foodcan`, `lever`, `stopwatch`, `fishcar`.

See `../goldfish-memory/video.js` for a full short built with them (hook zooms, side cut-away of the glass, sound rings, split screen).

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
- `cast.js`: the story characters (Arkhipov, captain, commissar, sailors, the boy) used by `scene`.
- `fish.js`: the goldfish, aquarium and home props (see *Pets & home props* above).
- `templates.js`: the 15 shot templates. Add your own here: each one is a single `draw(c, lt, s, X)` function.
- `player.html`: the timeline, transitions and caption timing, plus the preview player.
- `tools/build.js`: render to MP4. `tools/mix.py`: sound effects and music. `tools/voice.py`: voice envelope and phrase timings. `tools/capsil.py`: caps the early silences of a sped-up take (see ESTILO_GOLDFISH.md). `tools/stills.js`: still frames and contact sheets.
