# Mauricio New Plantels: reusable animated shots for Curiosities By Mauricio

A library of **ready-made Mauricio shots** for vertical shorts (1080×1920, 30 fps). The style is fast 2D cut-out animation: big faces, snappy pose swaps, punch zooms, whip transitions and word-by-word captions with red keywords.

You write a video as a list of shots, and the kit animates, captions, adds sound effects and renders it to MP4.

- **Watch it:** `out/showreel.mp4` is a 44 s short about the Great Emu War (1932) that uses the first 14 templates (`scene` is not in it yet). A small "TEMPLATE · name" chip at the top tells you which one you're seeing.
- **Look up the character:** `docs/sheet_expr.png` (27 expressions), `docs/sheet_poses.png` (22 arm poses), `docs/sheet_hands.png` (7 hand gestures), `docs/sheet_full.png` (full-body Mauricio), and the toon Mauricio (see *The toon Mauricio* below): `docs/sheet_tall.png` (12 full-body poses), `docs/sheet_toon_arms.png` (16 more arm presets), `docs/sheet_toon_faces.png` (27 expressions) and `docs/sheet_toon_busts.png` (close-ups, 22 poses).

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
- `capY:560`: move the captions of this shot up or down (the default is 1230), so they don't cover a face. For a YouTube Short keep them between about 1100 and 1380: the Shorts player covers the top bar (y < 190), the title/channel/subscribe area (y > 1500) and the button column (x > 950, y 900–1500), so a caption near the bottom edge is hidden. `captionStyle: {size:76, maxW:860}` keeps long chunks out of the button column. Check with `tools/safezone.py`.
- `hits:[0.8]` adds a punch zoom, shake and impact sound at 0.8 s. `push:0.1` sets the slow camera push-in.
- `cam:[[0, 1.3, 0, 300], [1.2, 1, 0, 0], [2, 1.6, -100, 500, 0, 'snap']]`: camera moves inside the shot (see *Camera moves* below).
- `bg`: `'sunburst'` or `{type:'dots', color:'#C92A2A'}`. Types: `sunburst dots paper night ocean alarm dark blur wall sky solid gradient image` (`{type:'image', src:'pics/x.jpg', blur:8}`), plus `sub` (inside a submarine: pipes, gauges, porthole; add `alarm:true` for red alert or `hot:true` for heat) and `deep` (underwater with light rays and bubbles).

### Video-wide options

These go at the top level of `VIDEO({...})`, next to `shots` (see `../no-pain/video.js` for a full example):

- `include:['sets.js', 'shots.js']`: your own scripts, loaded in order before the video. Use them to add templates (`TPL.name = {dur, draw(c, lt, s, X), sfx(s)}`).
- `noBlur:true`: no blur anywhere. Transitions stay sharp. A `whip` then butts the two shots together with an ink seam (add `noBlurWhip:'streaks'` for white speed streaks instead, as in `../hand-on-the-wall/`). `zoom` and `swirl` drop their ghost copies. See *Camera moves and no blur* below.
- `fade:false`: no black fade in or out (use it for videos that loop). `vignette:.2` and `grain:.03` change those overlays; `0` turns them off.
- `cutSfx:false`: no automatic whoosh on transitions, for when your shots place their own sounds. Each shot can also have `sfx:[[t, 'pop', gain]]`, with `t` in seconds from the shot start.
- `music:{src:'music/song.mp3', start:1.6, vol:.2, tempo:1.08, duck:.5, cuts:[[8.1, 8.8]]}`: `build.js` mixes this in when you don't pass `--music`. The song starts `start` seconds in and plays at `tempo` speed. It dips under the voice by `duck` and stops for each `cuts` window (times in the video).
- Captions can carry exact word times: `'What@0.00 would@0.26 *YOUR*@0.42'`.

## The 18 templates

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
| `board` | full-body Mauricio with a pointer at a chalkboard | `lines:[…]`, `bigLine`, `underline`, `style:'tall'` |
| `versus` | top vs bottom with a VS burst | `a:{label, icon, color, img}`, `b:{…}`, `bg` (behind the panels as they slide in) |
| `year` | a big number rolls up (year, count, death toll) | `from`, `to`, `label`, `icon`, `prefix`, `suffix`, `plain` |
| `frame` | a framed painting/photo on a wall, Mauricio reacts | `img` (your picture), `icon`, `label` |
| `outro` | question to the audience with answer buttons | `question`, `options:[['YES','#2FB344'],['NO','#E03131']]`, `cta` |
| `scene` | a story stage: other characters, moving props, name banner, stamp, with Mauricio narrating from a corner badge | `cast`, `props`, `name`, `word`, `stamp`, `tint`, `cam`, `narrBeats`, `narrator:false` |
| `hero` | the toon Mauricio full body in the middle, like a thumbnail: arms wide, big word above | `beats:[[t, expr, armL, armR]]`, `scale`, `word`, `name`, `over` (a hat) |
| `walk` | the toon Mauricio walks over a scrolling countryside (or crosses the frame) | `dir`, `speed`, `ground`, `hills`, `deco:'trees'/'cacti'`, `from`/`to`, `beats` |
| `present` | the toon Mauricio on one side points at a big picture / icon / text card | `side`, `img`, `icon`, `text`, `aim`, `cardFill`, `beats` |

Most templates also take `mau:false` (hide Mauricio), `scale`, `headY` and `mauX`. Sticker icons in `talk` take `iconScale`.

## Story scenes (`scene` + cast)

`scene` is for showing the story itself rather than Mauricio explaining it. The other characters come from `cast.js`: `arkhipov`, `captain`, `politruk` (commissar), `sailor`, `sailor2`, and `mauricio` (the new full-body Mauricio).

```js
{tpl:'scene', dur:3, bg:{type:'sub', alarm:true}, name:'THE CAPTAIN', capY:1480,
 cast:[{who:'captain', x:540, y:1760, s:1.6, expr:'angry', shout:true, armR:'pointHi', armL:'fist'}],
 props:[{icon:'torpedo', x:-500, y:600, to:[540, 600], at:1.5, moveAt:1.5, moveDur:.5, sfx:'whoosh'}]}
```

- **cast:** `who`, `x`, `y` (where the feet are), `s` (size), `expr`, `armL`/`armR`, and `beats:[[time, expr, armL, armR]]` for changes. Also:
  - `shout` (bigger mouth), `look:[x,y]` (eye direction), `sweat`, `shake`, `tilt`, `flip`, `dim`, `style:'tall'` (for `who:'mauricio'`: the toon rig, arms from `MAU.TALL_ARMS`)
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

## The toon Mauricio (`style:'tall'`, `mauricio-tall.js`)

A second look for the same Mauricio, drawn in the style of the cartoon on the first *rabbits-australia* thumbnail (the user's reference picture, original in `../rabbits-australia/thumbnail/original.jpg`): a **big round head** with **huge white eyes and tall black oval pupils**, short thick floating eyebrows and a **giant open grin** (white teeth band, dark mouth, pink tongue); **one thick outline** and flat colours everywhere; a short open green field jacket (notched lapels, two flap pockets, the "?" pin) over a cream shirt, with **wide sleeves and rolled cuffs**, then **thin black noodle forearms** and long-fingered white gloves; **very long thin orange trousers** and **big round boots**. It is still Mauricio (white head, dark tuft, green jacket, orange trousers, white gloves), and all 27 expressions work. See `docs/sheet_tall.png`, `docs/sheet_toon_arms.png`, `docs/sheet_toon_faces.png`, `docs/sheet_toon_busts.png` and watch `out/tall-demo.mp4` (`videos/tall-demo.js`).

**Use it for new videos.** The classic chunky Mauricio stays the default only so that the finished videos keep rendering exactly as before.

- **Switch it on:** `VIDEO({style:'tall'})` (`'toon'` means the same) makes **every** Mauricio the toon one: the full-body ones (`board`, `scene` cast, `hero`, `walk`, `present`) **and the close-ups** (`talk`, `react`, `think`, `nope`, `menacing`, `panic`, `outro`, `versus`, `frame`, and the narrator badge in `scene`). A single shot, or a `scene` cast member (`{who:'mauricio', style:'tall', …}`), can choose its own with `style:'tall'` or `style:'classic'`. `s` / `scale` means the same in both styles (the **same head size** on screen), so the toon body simply grows downwards: it is about 20 % taller.
- **New shots:** `hero`, `walk` and `present` (table above). All three take `beats:[[time, expr, armL, armR], …]`: the arms swing from one preset to the next with a small overshoot. Other common keys: `scale`, `x`/`y` (where his feet are), `word`, `name`, `bg`, `props`, `fg`, `hits`, `over` (a hat or glasses: `(c, t) => {…}` drawn in head coordinates, radius 100).
- **Close-ups:** the same pose names as the classic bust (`MAU.POSES`: `idle point pointUp pointOut chin wave shrug facepalm cheeks stop thumbs peace fists present mouth temple hold claws scheme…`). The arm is solved with the toon rig, so a pointing arm shows the wide sleeve and then the thin noodle forearm.
- **Arms** (`armL` / `armR`, full body): a preset name or `[shoulder angle, elbow bend, 'glove', inFrontOfTheHead]`. Presets (`MAU.TALL_ARMS`): `down relax low bow hips fist thumb chin cheek cheeks mouth point pointHi fwd out wide vee up wave cheer cheerL hooray shrug hug clap beg hold cross`. Gloves: open fist point thumb peace chin claw. `MAU.tallReach(x, y, 'down'/'out'/'up'/'in')` returns the arm that puts the wrist on a point (feet at 0,0, x outwards), for grabbing a prop or pointing at something. `present` uses it to aim his finger at the card.
- **Legs and body:** `legL`/`legR` (swing the leg out; 0 is already a slight outward stance), `kneeL`/`kneeR` (0..1 lift the foot), `walk` (phase in radians; use `X.t*9`: the free arms swing and the body bobs), `hop`, `lean`, `tilt`, `flip`, `pointer`, `hold(c, {AL, AR})` (a prop in his hands), `shake`, `noShadow`.
- **In your own code:** `MAU.tallFull(c, x, y, s, params)` draws him full body (`s = 1` is about 800 px from the soles to the top of the head; multiply `s` by `MAU.TALL_K` (.84) to get the same head size as `MAU.mauFull`). `MAU.tallBust(c, x, y, s, params)` is the close-up, with the same arguments as `MAU.mauBust` (and `MAU.mauBust(…, {style:'tall'})` calls it). `MAU.toonHead(c, params)` draws just the head (same params as `MAU.mauHead`, including `hair`, `hairBack` and `over`) and `MAU.toonHand(c, x, y, s, rot, gesture)` a glove.
- **A hat:** `over` is drawn in head space after the face. The eyebrows sit between y = -72 and -45, so lift a brim a little (about 12 units) or the brows hide under it; `../rabbits-australia/thumb.js` shows it with the outback hat.
- **Walking scenery:** `walk` draws grass, hills and trees (or a desert with `ground:'#E2B65C', hills:'#F0D18A', deco:'cacti'`). For a real set, give `walk` your own `bg` and `deco:'none'`.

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
- `mauricio-tall.js`: the toon Mauricio: `MAU.toonHead` (face, 27 expressions), `MAU.toonHand`, `MAU.tallFull` (full body), `MAU.tallBust` (close-up), `MAU.TALL_ARMS`, `MAU.tallReach`, `MAU.tallMixArm`. `tools/sheet.html?m=tall`, `tall2`, `toonexpr` and `toonbust` redraw the four `docs/sheet_*` pictures of it (render each with the size written in `sheet.html`).
- `fx.js`: backgrounds, camera helpers, overlays (speed lines, burst, stamp, banner, big word, arrow, menacing symbols), icons and captions.
- `cast.js`: the story characters used by `scene`: Arkhipov, captain, commissar, sailors, and the Babylon robe cast.
- `sets.js`: story backgrounds (palace, plaster, cityNight, desert, mideast) and their props/icons.
- `templates.js`: the 15 shot templates. Add your own here: each one is a single `draw(c, lt, s, X)` function.
- `templates-tall.js`: `hero`, `walk` and `present`, the three full-body shots for the toon Mauricio.
- `player.html`: the timeline, transitions and caption timing, plus the preview player.
- `tools/build.js`: render to MP4. `tools/mix.py`: sound effects and music. `tools/voice.py`: voice envelope and phrase timings. `tools/stills.js`: still frames and contact sheets. `tools/safezone.py`: draws the YouTube Shorts safe zone (top bar, bottom title area, button column) and the caption box over those stills, to check that no caption, face or key object is covered.
- Voice and captions, in this order (see `../no-pain/` for a worked example):
  1. `tools/words.py`: word-by-word timings of a voice (needs `pip install faster-whisper`).
  2. `tools/tighten.py`: shortens the gaps between words, keeps the pauses you name, and can speed it up with `--tempo`. Run `words.py` again afterwards.
  3. `tools/caps.py`: turns `words.json` and a text file with one caption per line into the `captions` list, each word on its exact time.
- `music/`: the only music tracks the videos use, all by Kevin MacLeod under CC BY 4.0. `music/CREDITS.md` lists them and has the credit to paste into the description.
