# Mauricio Kit: reusable animated shots for Curiosities By Mauricio

A library of **ready-made Mauricio shots** for vertical shorts (1080×1920, 30 fps). The style is fast 2D cut-out animation: big faces, snappy pose swaps, punch zooms, whip transitions and word-by-word captions with red keywords.

You write a video as a list of shots, and the kit animates, captions, adds sound effects and renders it to MP4.

- **Watch it:** `out/showreel.mp4` is a 44 s short about the Great Emu War (1932) that uses every template. A small "TEMPLATE · name" chip at the top tells you which one you're seeing.
- **Look up the character:** `docs/sheet_expr.png` (27 expressions), `docs/sheet_poses.png` (22 arm poses), `docs/sheet_hands.png` (7 hand gestures), `docs/sheet_full.png` (full-body Mauricio).

## Make a new video

1. Copy `videos/_template.js` to `videos/my_video.js` and edit the shots.
2. Preview: open `player.html?v=videos/my_video.js` in Chrome. Click or press Space to play/pause, use ←/→ to jump, or drag across the frame to scrub.
3. Render:
   ```bash
   node tools/build.js videos/my_video.js
   ```
   This writes `out/my_video.mp4` (voice + sound effects, **no music**).

A shot looks like this:

```js
{tpl:'talk', dur:3, in:'whip', bg:'sunburst',
 beats:[[0, 'talk', 'idle'], [1.2, 'wow', 'pointUp'], [2.3, 'smug', 'thumbs']],
 say:'Yes, really. About *20,000* giant emus.'}
```

- `tpl`: which template (see below). `dur`: seconds (each template has a default).
- `in`: transition into the shot: `cut` (default) `flash` `whip` `zoom` `swirl` `slide` `blur` `iris`.
- `beats`: `[time, expression, pose]` changes during the shot. Mauricio snaps into each one with a little overshoot, cut-out style.
- `say`: the caption. Words pop in one by one, and `*stars*` make a word red.
- `hits:[0.8]` adds a punch zoom, shake and impact sound at 0.8 s. `push:0.1` sets the slow camera push-in.
- `bg`: `'sunburst'` or `{type:'dots', color:'#C92A2A'}`. Types: `sunburst dots paper night ocean alarm dark blur wall sky solid gradient image` (`{type:'image', src:'pics/x.jpg', blur:8}`).

## The 14 templates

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

Most templates also take `mau:false` (hide Mauricio), `scale`, `headY` and `mauX`.

**Expressions (`expr`):** neutral talk happy laugh wow shock scream cry sad angry rage smug evil think suspicious nervous oops deadpan dead dizzy starstruck love wink confused disgust determined calm

**Bust poses (`pose`):** idle chin point pointUp pointOut pointLeft pointCam wave shrug facepalm cheeks stop thumbs peace fists present presentLeft mouth temple hold claws scheme

**Icons (`icon`):** skull crown clock bomb bulb money fire globe book question warning check cross flag trophy ship emu soldier. Your own pictures go in through `img`.

## Voiceover

```bash
python3 tools/voice.py videos/my_video_voice.mp3 videos/my_video_env.js
```

This makes Mauricio's mouth follow the real voice, and prints the phrase timings as a `captions:` list you can paste in and fill with the words. Then add `voice:` and `env:` to the script and make the shot durations add up to the voice length.

## Music

By default **the MP4 has no music**, on purpose. A popular song baked into the file gets claimed by YouTube Content ID and muted or blocked on TikTok and Instagram. Upload the clean MP4 and add the song inside the app (Shorts "Add sound", TikTok "Add sound", Reels "Add audio") at about 10–20% volume. On YouTube, keep Shorts with a claimed song under 60 seconds.

To hear how it will sound, or for a track you have the rights to, mix one in:

```bash
node tools/build.js videos/my_video.js --music song.mp3 --music-start 30 --music-vol 0.22
```

That also writes `out/my_video_with_music.mp4`, where the song is ducked under the voice automatically.

## Requirements

Node with Playwright (Chromium), ffmpeg, and Python 3 with numpy. A 45 s short takes about 3 minutes to render on 4 cores.

## Files

- `mauricio.js`: the character. `mauBust` (close-up), `mauFull` (full body), `mauHead`, `hand`, plus the `EXPR`, `POSES` and `GEST` tables.
- `fx.js`: backgrounds, camera helpers, overlays (speed lines, burst, stamp, banner, big word, arrow, menacing symbols), icons and captions.
- `templates.js`: the 14 shot templates. Add your own here: each one is a single `draw(c, lt, s, X)` function.
- `player.html`: the timeline, transitions and caption timing, plus the preview player.
- `tools/build.js`: render to MP4. `tools/mix.py`: sound effects and music. `tools/voice.py`: voice envelope and phrase timings. `tools/stills.js`: still frames and contact sheets.
