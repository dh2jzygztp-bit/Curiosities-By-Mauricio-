# Mauricio New Plantels: reusable animated shots for Curiosities By Mauricio

A library of **ready-made Mauricio shots** for vertical shorts (1080×1920, 30 fps). The style is fast 2D cut-out animation: big faces, snappy pose swaps, punch zooms, whip transitions and word-by-word captions with red keywords.

You write a video as a list of shots, and the kit animates, captions, adds sound effects and renders it to MP4.

- **Watch it:** `out/showreel.mp4` is a 44 s short about the Great Emu War (1932) that uses the first 14 templates (`scene` is not in it yet). A small "TEMPLATE · name" chip at the top tells you which one you're seeing.
- **Look up the character:** `docs/sheet_expr.png` (32 expressions; the same faces in 3D: `docs/sheet_expr_3d.jpg`), `docs/sheet_poses.png` (22 arm poses), `docs/sheet_hands.png` (7 hand gestures), `docs/sheet_full.png` (full-body Mauricio).

## Make a new video

Each video gets its own folder next to this kit, like `../emu-war/`:

```
Curiosities-By-Mauricio-/
  Mauricio-New-Plantels/     ← this kit (shared by every video)
  emu-war/                   ← video.js, narration.txt, voice.mp3, voice_env.js, out/emu-war.mp4
  my-new-video/
```

0. Check that people want the topic right now, before writing a word (free, no credits; how to read it in `../RETENCION.md`, section 9):
   ```bash
   python3 tools/demand.py "never give a stray cat a blanket" "tick on your skin"
   ```
   Before choosing, measure the finalists properly: about ten wordings of ONE topic, this week, small channels only (`../RETENCION.md`, section 13). A good topic has about 1 in 4 small channels over 10,000 views and the middle one at double its usual:
   ```bash
   python3 tools/demand.py --week --channels "bug in your ear" "roach in your ear" "spider in your ear"
   ```
   Look at what the other videos on that topic already say, and leave it out (also free; it reads titles and descriptions, it cannot hear the voices):
   ```bash
   python3 tools/others.py "tick on your skin" "how to remove a tick" --words tick
   ```
   Once the script is written, run it again with `--script ../my-new-video/narration.txt`: it lists the sentences that sound like theirs. No run of 5 words or more may be the same. With `--save FILE.json` the first time, every correction is checked in a second with `--load FILE.json`.

   Then check the script before recording the voice (rules in `../RETENCION.md`, section 8). `N` is the last sentence in which something still happens:
   ```bash
   python3 tools/script.py ../my-new-video/narration.txt --story N      # also needs questions.txt: the chain of questions (fixed rule 5 in ../CLAUDE.md)
   ```
   When the user asks for a length, add `--seconds 46` (within 1.5 s, at the voice speed used since the haircut Short: 150 words = 46 s).

   For a long video (8 to 9 minutes) use `--long` instead of `--story N`. Example: `../eight-bugs-night/`.
1. Make the folder and copy `videos/_template.js` into it as `video.js`. Edit the shots.
2. Preview: open `player.html?v=../my-new-video/video.js` in Chrome. Click or press Space to play/pause, use ←/→ to jump, or drag across the frame to scrub.
3. Render from this folder:
   ```bash
   node tools/build.js ../my-new-video/video.js
   ```
   This writes `../my-new-video/out/my-new-video.mp4` (voice + sound effects, **no music**). The file is named after the folder.
4. Check the pace of the result, sentence by sentence (it marks the ones where the picture stays still, and how long the video goes on after the story ends). It needs numpy and ffmpeg:
   ```bash
   python3 tools/pace.py ../my-new-video/out/my-new-video.mp4 ../my-new-video/words.json ../my-new-video/narration.txt --story N
   ```
5. Check that every word still comes through with the effects and the song on top. A transcriber listens to the result and this lists what it writes differently from the script (it needs `pip install faster-whisper`). `tools/mix.py` only measures loudness and can miss a covered word:
   ```bash
   python3 tools/hear.py ../my-new-video/out/my-new-video_with_music.mp4 ../my-new-video/narration.txt
   ```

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
- `say`: the caption. Words pop in one by one, and `*stars*` make a word red. Write `1962|nineteensixtytwo` to show "1962" but time it like the spoken words. `T.~rex` is one caption word with a space in it, so "T." and "rex" show up together.
- `capY:560`: move the captions of this shot up or down (the default is 1230, mid-screen), so they don't cover a face.
- `hits:[0.8]` adds a punch zoom, shake and impact sound at 0.8 s. `push:0.1` sets the slow camera push-in.
- `sfx:[[0.5, 'sting', 1], [1.2, 'heart', .7, 2.0]]` on a shot places sound effects by hand (time in the shot, kind, gain, and a length for the long ones). The same list on the video (`sfx:` next to `shots`) takes absolute times; `noCutSfx:true` removes the automatic tick on every cut. Kinds: whoosh, pop, tick, hit, boom, stamp, ding, alarm, rumble, intro (the opening sting for frame 0: a whoosh into a deep hit at 0.26 s, never ducked under the voice), drop (the other opener for frame 0: a loud, deep falling whistle, then a heavy crash and a long rumble, about 3 s in all; the crash comes at the second given as its length, default 0.75; never ducked, and loud on a phone speaker too; land the falling thing on screen on that frame), and for dark or nature videos fall (dirt falling plus a thud), buzz (insect wings), sting, heart (heartbeat), crunch, squish, splash (something falls into water), scrape (pebbles), kick, creep (rising dread), night (wind and far crickets, for the whole video) and drone (low bed). For small animals and gags: skitter (little legs running), dryer (hair dryer), sizzle (frying), glug (thick liquid), plip (one drop), spray (aerosol), snore, shing (a blade is drawn), horn (train) and drums (a drum solo: hits at 0, .24, .42, .6, .84, 1.02 and 1.2 s), whine (a mosquito by the ear), boing (a spring), moles (ten pops that climb a scale, for ten things that appear one after the other), musicbox (a cradle song of our own), shutter (an old camera), tada (two brass chords), toot (a rude bubble), fart (a big one, through a mouth: loud on a phone too) and gasp (small chests filling with air), clippers (hair clippers biting into the hair) and mumble (somebody talks to you and your ears are plugged: the tune of a question, no words). Animals: roar, growl, cluck, bagawk, peep, howl (a wolf on its hill), awoo (a puppy trying to do the same), yap, moo, sniff (a wet nose working) and lick (a very big tongue). Things: beep (a dishwasher), glass (a window breaks), creak (a floorboard at night), velcro, coin, kaching, applause and rewind. Hands and lips (from the dog-hug Short): squeak (a rubber toy being squeezed), kiss (a big wet one: the lips let go at .17 s), zip (a zip that closes) and scratch (nails on fur). Example: `../jewel-wasp/video.js`.
- `progressBar:true` on the video (next to `shots`) draws a thin orange-to-yellow bar along the bottom that fills up with the video, so viewers see how much is left. It sits 28 px above the bottom edge; `progressBar:{y:1850, h:12, margin:40, from:'#FF6A00', to:'#FFD23A'}` moves or recolours it.
- `progressCircle:true` is a small circle to use instead of the bar. It is one sequence from the first frame to the last: one bouncing ball, two hands that turn like a clock, and the balls multiply each time the hands meet. Near the end it turns red and bulges, and it bursts in the last 0.7 s. It sits at the bottom right, clear of the Shorts buttons (x > 880) and the channel name (y > 1645), so keep animals and big words out of x 540–870, y 1320–1650. Options: `{x:705, y:1486, r:125, max:110, burst:.7, pinches:[seconds the hands meet]}`. It adds no sounds: put `[TOTAL - .7, 'pop', 1]` in the video's `sfx`.
- `captionStyle:{y:330, size:84, maxW:940}` on the video moves and sizes all the captions (here: 2–4 words at a time, near the top, as in the @CapaOcultaYT format of `../FORMATO_CAPAOCULTA.md`). A `captions:` entry can also be an object with exact word times, `{w:[[12.4, 12.7, 'Its'], [12.7, 13.3, 'helmet']], big:true, color:'#7CFF6B'}`: `big:true` shows that chunk as a big title (a nickname such as "ITS HELMET"), placed with `bigY` and `bigSize` and coloured with `bigColor` in `captionStyle`, or with `color` on the entry. Example: `../goldfish-dunkleosteus/video.js`.
- `captionStyle:{capa:true, lower:true, font:'"Baloo 2"', weight:800, y:300, size:88, maxW:900, bigY:320, bigSize:150, bigColor:'#FFFFFF', hot:'#FF4A3D'}` is the caption look of the @CapaOcultaYT shorts: the words as said (all lower case with `lower`), in the rounded Baloo 2 font (`fonts/Baloo2-ExtraBold.ttf`, OFL licence), white with a dark outline and a soft shadow, red for `*hot*` words. Each word pops up as it is said, and the words fade out one by one at the end of the chunk. Nicknames (`big:true`) are big white upper case. Example: `../goldfish-dunkleosteus/video.js`.
- `FX.vhsRewind(c, t, k)` draws a VHS rewind (sliding torn bands, tracking lines, scanlines and a ◄◄ sign) over what is already drawn, for openings that show the last shot first and rewind it. Used in `dunk-art.js` (`sOpen`).
- `bg`: `'sunburst'` or `{type:'dots', color:'#C92A2A'}`. Types: `sunburst dots paper night ocean alarm dark blur wall sky solid gradient image` (`{type:'image', src:'pics/x.jpg', blur:8}`), plus `sub` (inside a submarine: pipes, gauges, porthole; add `alarm:true` for red alert or `hot:true` for heat) and `deep` (underwater with light rays and bubbles).

## The 16 templates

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
| `seq` | pictures drawn elsewhere (Blender), one after another; the last one stays | `pics` (`'frames/bald_'`, the start of the file names), `n` (how many), `fps` (15), `from`, `ext`. For the whole video: `vignette:.1, grain:0`, because 3D pictures bring their own light |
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

**Expressions (`expr`):** neutral talk happy laugh wow shock scream cry sad angry rage smug evil think suspicious nervous oops deadpan dead dizzy starstruck love wink confused disgust determined calm huh pain sleep tired innocent

**Bust poses (`pose`):** idle chin point pointUp pointOut pointLeft pointCam wave shrug facepalm cheeks stop thumbs peace fists present presentLeft mouth temple hold claws scheme

**Icons (`icon`):** skull crown clock bomb bulb money fire globe book question warning check cross flag trophy ship emu soldier sub torpedo nuke mushroom thermometer (`iconOpt:{level:.9}`) calendar (`iconOpt:{month:'OCT', day:27}`) ear radio (`{dead:true}`). Your own pictures go in through `img`.

## Long horizontal videos (1920×1080)

First used in `../eight-bugs-night/` (8:03, 181 shots), then in `../body-lights/` (8:23, 160 shots, the calmer one). Copy the `gen.js` of the second as a start. What is different from a Short:

- **Size:** `size:[1920, 1080]` in `video.js`. The player, `build.js`, `stills.js` and `hook.js` read it (`tools/size.js`). A video that says nothing is still 1080×1920.
- **Shots:** they all use one template, `night` (`night2d-kit.js`). A shot names its scene and carries its own words: `{tpl:'night', art:'h0Lip', dur:1.7, w:[[0.04, 0.2, 'word'], …]}`. The scene asks for the words (`k.w('kick')` = when "kick" starts, `k.e('kick')` = when it ends) and brings its own sounds, so nothing is timed by hand. If a scene asks for a word that is not said, it stops with the name of the scene.
- **`gen.js`** has one line per shot, `['a5Kick', 'but ice']`: the scene and the first words of its sentence. It finds them in `words.json` and writes `video.js`, the captions, the clock and `music.json`.
  ```bash
  node ../eight-bugs-night/gen.js --until "Midnight"
  ```
  writes only the first part (`part.js`), to look at it before the rest is drawn.
- **`overlay:'name'`** on the video draws one scene over every shot, under the captions (here, the clock and the 1/8 counter). Keep the important things out of the two upper corners and above y 900.
- **Voice:** `take.py` reads takes of any length. `--level 5` turns up the whispered sentences (only their volume). A `pauses.json` next to the narration sets some pauses by hand, longer or shorter: `[["Seven to go.", 0.9], …]`.
- **Music:** `tools/music.py` plays our own tunes from `music.json` (one per part of the video, silent where the joke needs it). Nobody can claim them.
  ```bash
  python3 tools/music.py ../eight-bugs-night/music.json /tmp/night.wav
  ```
- **Render:** with `--cache DIR`, `build.js` draws one-second pieces and later draws only the missing ones. A video of more than 3 minutes is packed tighter (`-preset slow -tune animation -crf 26`): 8 minutes weigh about 110 MB. `--crf 23` makes it bigger and a little finer. Packing the whole picture takes a quarter of an hour, so for a small fix add `--patch OLD.mp4` (a finished build of the same length): `--cache DIR --only 51-54,210-212 --patch OLD.mp4` draws and packs only those stretches and copies the rest without touching it.
- **Does anything stand still?** `tools/pace.py` also reads horizontal videos: look at the sentences it marks as still before calling it finished.

## Voiceover

With two takes from ElevenLabs, measure both and prepare the better one (it needs `numpy` and `onnxruntime`; the word finder, 95 MB, downloads itself the first time):

```bash
python3 tools/take.py TAKE.mp3 ../my-new-video --dry
```

```bash
python3 tools/take.py TAKE.mp3 ../my-new-video --tempo 1.05
```

`--dry` says how long it would be and which words of `narration.txt` it does not hear clearly. Without it, `take.py` shortens the long pauses, writes `voice.mp3`, `words.json` (when every word starts and ends; a video's `gen.js` hangs everything on it) and `voice_env.js`. If the take opens with a breath, `take.py` says so and gives the `--start SECONDS` that skips it, so the first word lands on the first picture. It never changes the voice itself.

If you already have the final `voice.mp3` and only need the mouth:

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

That also writes `my-new-video_with_music.mp4`, where the song is ducked under the voice automatically. `--music-gaps 26.1-27.1` silences it for a moment, and `--music-muffle 20.3-41.5` plays it as heard through a wall (a plugged ear, under water) until the second it opens again.

### Music written for one video (`tools/band.py`)

A little band of real, recorded instruments (plucked strings, marimba, celesta, clarinet, tuba, choir…) that follows the script second by second: one note per step, a dead stop for the joke, a filter while the ears are plugged. The notes are ours and the sounds are free (MuseScore General, MIT / CC0), so nobody can claim it. `../haircut-ears/score.py` is the example: copy it, keep the parts that fit, and change the seconds.

```bash
apt-get install -y --no-install-recommends fluidsynth musescore-general-soundfont
python3 ../haircut-ears/score.py
node tools/build.js ../haircut-ears/video.js --music ../haircut-ears/music.wav --music-vol 0.5 --music-fade 0,0
```

- **Style** (what the big 3D curiosity channels use, 30 Dec 2026): short plucked notes, about 3 per second, that die in 0.1–0.2 s; minor, with a bass that goes down one step per bar; nothing long in the middle, where the voice is. `--music-vol 0.5` leaves it about 14 dB under the voice.
- **The end asks for the beginning:** the last bar leaves a famous tag unfinished ("shave and a haircut…") and its answer ("two bits") is on frame 0.
- **"Royalty free" is not "free":** Epidemic Sound's songs (the ones Zack D. Films uses, such as "Hide and Sneak") need a subscription. Since 30 Dec 2026 the user has one, with its connector: search and download there, only what the user asks for. The song, and any video that carries it, stay out of this repository, which is public. The channel has to be connected in Epidemic before publishing.

### A finished song, cut to follow the video (`cut()` in `tools/band.py`)

```bash
python3 tools/look_song.py SONG.wav /tmp/song.png            # the whole song: its tempo, its rests, and where it comes in big
python3 tools/look_song.py SONG.wav /tmp/zoom.png 80-85      # the exact second of every hit
python3 ../haircut-ears/song.py SONG.wav /tmp/song_cut.wav   # the example: pieces, silences, a filter, the hand on the volume
```

- **Put the song's own rest just before the surprise, and its biggest entry on the surprise.** Join two pieces only inside a silence of the video, and start each one on a hit.
- **To stop it dead, stop one beat early:** play whole bars and cut where the next one had to start. The silence lands on the word.
- **The first three seconds are for the voice and the song** (the user, 30 Dec: "quita el sonido inicial, quiero que esa música se escuche desde el principio"): no effect over them, and the song about 11 dB under the voice there, 14–15 in the rest. `bright=4` lifts the tune for phones, which do not play the bass.
- **A song that another video already uses is cut the same way:** from the same note, at its own speed, with the same volume in the opening. In `../scab-glue/` it first came in at its theme (0:56.7) and ran 2 % faster, and the user heard it in three seconds (31 Dec: "es la misma? porque se escucha diferente").

To change the music at the twist (rule 6 of `../RETENCION.md`), add a second song and the second of the video where it comes in. The first song fades out just before that second, and the second song fades in from there. `--music-end` stops the first song earlier, to leave a hit with no music between the two:

```bash
node tools/build.js ../my-new-video/video.js --music light.mp3 --music-vol 0.2 --music2 dark.mp3 --music2-at 22.9 --music2-start 4 --music2-vol 0.22
```

`--music-gaps 26.1-27.1,44.1-49.2` silences the song in those seconds: a dead stop ("Then it stops."), or a whisper at the end.

While it mixes, `build.js` prints **"words covered by the effects"** (it needs `words.json` next to the voice). A ding, a pop or a crunch right on a word hides it: move the sound to the end of the word (`a.word_e` in a `gen.js`) or lower it until the list is empty or only has words that do not matter.

## Requirements

Node with Playwright (Chromium), ffmpeg, and Python 3 with numpy. A 45 s short takes about 3 minutes to render on 4 cores; the 8-minute video, about half an hour.

## Files

- `faces.js`: **one table with Mauricio's 32 faces**, used by the drawn Mauricio (`mauricio.js`) and by the Blender one (`blender3d/mau3d.py`). Change a face there and it changes in both. A page that draws him has to load it before `mauricio.js`; without it he keeps his old faces. A face added in a video (`MAU.EXPR.name = {eyes, brow, mouth…}`) still works.
- `blender3d/`: **Mauricio in real 3D, made with Blender** (its own `README.md`: how to install it, how to pose him, how long it takes). `stage.py` is what every 3D Short shares (word times, ball characters with all the faces, zoom, command line) and `cloth.py` makes real cloth. `../haircut-ears/` is the first video made with it; `../scab-glue/scene.py` is the one to copy for the next.
- `mauricio.js`: Mauricio (new style). `mauBust` (close-up; `hem: 520` ends the jacket there, for a seated body), `mauFull` (full body), `mauHead`, `hand`, `hairPath` (his hair, to put it on another head), plus the `EXPR`, `POSES` and `GEST` tables.
- `fx.js`: backgrounds, camera helpers, overlays (speed lines, burst, stamp, banner, big word, arrow, menacing symbols), icons and captions.
- `cast.js`: the story characters (Arkhipov, captain, commissar, sailors) used by `scene`.
- `templates.js`: the 16 shot templates (`seq` shows pictures drawn elsewhere, one after another: that is how the Blender shots get into a video). Add your own here: each one is a single `draw(c, lt, s, X)` function.
- `player.html`: the timeline, transitions and caption timing, plus the preview player.
- `low3d.js`: a small 3D renderer on the 2D canvas in the "toon 3D" look of @CapaOcultaYT: meshes with two flat tones, a dark outline, halftone dots in the shadows and blue depth fog, a sea drawn row by row (water, sea floor, far ridges, optional surface), caustic lines, camera keys with cuts (`L3.cam`, `L3.keys`, `L3.render`, `L3.sea`). Use it for a video with real cameras (close-ups, low angles, push-ins) instead of flat 2D drawings.
- `dunk3d-art.js`: 3D fish built with `low3d.js` (goldfish, Dunkleosteus, shark, minnow, armoured fish; one builder with an opening jaw, armour plates, blades, eyes and fins, and a goldfish → Dunkleosteus morph), a Devonian reef, bubbles, light rays and the green "ghost" of the final form. `dunk3d-scenes.js`: the scenes of `../goldfish-dunkleosteus/` v2 (`d3Open` … `d3Loop`, `d3Thumb`), with punch zooms, shakes, measuring lines and number labels in Baloo 2.
- **Showing the part that changes (v3).** As in the @CapaOcultaYT shorts, the part changes while the voice says it, painted lime.
  - `buildFish` / `fishObj` / `morphObj` take `hl: {body, head, plates:[5], neck, jaw, blades}`, each 0..1. This paints that part lime.
  - They also take `lift` (0..1): the skull tips up on a neck joint. With `liftGape`, it lifts as the mouth opens.
- **`dunk3d-v3.js`:** the scenes of v3.
  - New scenes for the four fixes: `v3Grow`, `v3GrowL`, `v3Plates`, `v3Shield`, `v3Hinge`, `v3VacL`, `v3Blades`, `v3Scis`.
    - A live length counter on a ruler.
    - The plates pop one by one.
    - The neck hinge.
    - A "half" progress bar with the ghost of the final form.
  - `v3Old` replays the v2 scenes on a new voice through a time warp.
  - Times come from `window.DV3T`, which `../goldfish-dunkleosteus/gen_v3.js` writes from `words.json`.
- **`toon3d.js` (`T3`): the real 3D engine (WebGL, three.js in `vendor/`).** Toon shading with two flat tones, ink outline, halftone shadows, real shadows and fog. `T3.Blob` makes soft organic bodies (animals) from a few bones, so a body can stretch or grow a part smoothly. About 0.1 s per frame, no Blender needed. Use it for a video that is all 3D.
- **`basilo3d-art.js` (`B3D`), `basilo3d-sets.js` (`SET3`), `basilo3d-scenes.js`:** the dog → Basilosaurus and the great white, the places (living room, beach with a balance, bowling lane, water surface, underwater, dining table, boxing ring, desert dig) and the 24 scenes `b3Open` … `b3Stare` of `../dog-basilosaurus/`. `bubble(c, t, x, y, R, from, to, src, art)` shows an "it's like…" comparison in a circle while the animal stays on screen.
- **`quetz3d-art.js` (`Q3D`), `quetz3d-sets.js` (`SETQ`), `quetz3d-scenes.js`:** the hen → Quetzalcoatlus (`Q3D.Chick`, one body with `{size, wing, quad, beak}` from 0 to 1), the T. rex and the baby dinosaur (`Q3D.Rex`), a giraffe, a small plane and a person (`Q3D.Guy`); the forest clearing, the sky above the forest, Texas and four comparisons for the circles; and the 25 scenes `q3Open` … `q3Hen` of `../chicken-quetzalcoatlus/`. The camera, circle and timing helpers are shared as `window.B3S` (from `basilo3d-scenes.js`).
- **`cathunt-art.js` (`CH`): the 2D kit for every "What if your cat had to hunt ___?" video.** `CH.cat(c, x, y, s, {m: {wild, legs, bulk, fang, saw, tail, snout}})` draws the house cat and morphs it (ready for Homotherium with the `HOMO` palette), `CH.heldCat(t, stare)` the cat Mauricio holds up, `CH.ghost` the green ghost of the final form, `CH.slots` the four numbered boxes, plus `num`, `tag`, `puff`, `cloud`, `dust`, `ring`, `sparks`, `cracks`, `rays`, `confetti`. `CH.inked(c, fn, {w})` gives any drawing the thick contour: never use partial transparency inside it (it turns into a dark halo).
- **`trex2d-art.js` (`TX`), `trex2d-scenes.js`:** cat → T. rex (`TX.rex`, morph `{j, teeth, arms, hand, col, ears, wh}`; `col` goes from the orange cat to the red `REX` palette), the triceratops (`TX.trike`), Nanotyrannus (`TX.NANO` palette), both skeletons, a red-tailed hawk, and the scenes `tc…` that read the word times in `window.TRX`. Used in `../trex-cat/`, whose `gen.js` writes `video.js`.
- **`tylo2d-art.js` (`TY`), `tylo2d-sets.js` (`TYS`), `tylo2d-scenes.js`:** the bearded dragon → Tylosaurus and everything wet. `TY.liz(c, x, y, L, st, o)` morphs with `st = {head, pad, fin, blk, col, body, beard}` (0–1; keep `col` at 0 until the reveal, the colours in between are muddy), `TY.lizPts` gives its points (snout, top, belly, tail…), `TY.plesio` the green plesiosaur with a free neck (`head:[x, y]`, `hdir`, `nd` to look back, `headS` for a bigger head). `TYS`: `sea`, `split`/`splitF` (half above, half below water), `floodB`/`floodF` (flooded room), `splash`, `bubbles`, `weed`, `fish`, `duck`, `bus`, `house`, `street`, `kansas`, `museum`, `club`, `poolCart`, `rope`, `person` (fossil hunter, two scientists), skeletons with palate teeth, `maw` (the open mouth from the front), `frontT` (the monster from the front, with paddles and bib), `sticker`, `crown`, `tub` and `heldSkull` for Mauricio. In the scenes file, `jaws(c, k, t)` is a transition: giant teeth shut over the screen and open on the next shot. The scenes `ly…` read the word times in `window.TYX`. Used in `../lizard-tylosaurus/`, whose `gen.js` writes `video.js`.
- **`roach2d-art.js` (`RO`), `roach2d-sets.js` (`ROS`), `roach2d-scenes.js`:** something inside your body. `RO.roach(c, x, y, L, o)` is the cockroach from the side (`ph` walks, `rot`, `toast` cooks it, `eye`, `mouth`, `ant`, `over` for a helmet), `RO.roachF(c, x, y, s, o)` the same one from the front with free hands (`hands:[[x, y], …]`, `mids`, `hat:'night'`, `over`; `part:'body'` or `'arms'` to put a hole between the two), `RO.legsOut` the six legs kicking out of a hole. `RO.headT(c, x, y, s, o)` is Mauricio's head turned to show his ear, `RO.ear` the ear alone, `RO.headPt` tells where the ear hole is. `ROS`: `canal` (inside the ear from the side, with `dark` and `heat`), `tunnel` (the same from the front), `swab`, `tub`, `dryer`/`dryerAt` (held by the handle), `bust` (doctors, 80s doctors, intern), `clinic`, `eighties`, `hall`, `bedTop`, `pillow`, `night` (`day: 1` for the morning), `drumKit`, `globe` + `pin`, `jar`, `oil`, `numb` (spray), `shoe`, `score`, `platter`, `forceps`, `page` (calendar), `cheese`, `smell`, `spray` (drops; `r0` = how far from the centre they start) and `bam`. The scenes `er…` read the word times in `window.ERX`. Used in `../ear-roach/`, whose `gen.js` writes `video.js`.
- **`bite2d-art.js` (`BI`), `bite2d-sets.js` (`BIS`), `bite2d-scenes.js`:** something living under your skin. `BI.grub(c, P, R, o)` is the baby larva: `P` = the points of its spine from the head to the tail (`BI.up`, `BI.down` make them), `hands`, `hook` (how far its hooks are out), `blue` (no air), `neck` (it gets thin at the rim of a hole), `hat:'bonnet'|'goggles'`, `bib`, `binky`, `dia` (diaper), `faceRot: Math.PI` when it hangs upside down, `held(g, i, p)` for what it holds, and `part:'body'|'arms'` to put a finger between the two. `BI.fly` is its mother with a ski mask and pearls, `BI.mosq` the mosquito (`eggs`, `hatch`, `full` of blood, `tie`, `ant` = length of the antennae, `skip` = far legs left out; `eye`: n, angry, half, wide, happy, shut, x; `mouth`: `grin` with fangs, `smile`, or any of `RO.mouth`). Its face is always the same one: two equal eyes, thick eyebrows, the snout between them and the needle coming out of the snout; `probeA` and `probe` are the needle's angle and length. To make it bite an exact point use `pose()` and `stand()` in `bite2d-scenes.js`. `BI.nerd` is the invented scientist. `BIS`: `mound` + `inHole` + `lip` (the bump like a volcano, and what comes out of it), `arm` (a bare forearm with bumps `b:[[x, h, w, open]]`; draw what sits on it in `over(g, Y)`), `under` (a cut through the skin: pore, fat, the cave, `sq` squeezes it, `lift` pulls the skin up, `alarm`), `jungle`, `palm`, `hideout`, `nineties`, `stage`, `nursery`, `person` (patients and the bacon chef), `bacon`, `clock`, `cradle`, `camera`, `balloon`, `siren`, `thermo`; and, inside an `inked()`, `glueG`, `creamG`, `sackG`, `caseG`, `bookG`, `peanut`, `chart`, `plungerG`, `vacuumG`, `tongsG`, `thumbG`. The scenes `mb…` read the word times in `window.MBX`. Used in `../mosquito-bite/`, whose `gen.js` writes `video.js`.
- **`night2d-*.js`: a night in a bedroom, horizontal, with eight bugs.** Used in `../eight-bugs-night/`.
  - `night2d-kit.js` (`NK`, scenes in `NS`): `scene(name, draw, sounds)`, the camera `view(c, u, [[u, x, y, zoom, curve]], {sh, p, rot}, fn)`, backgrounds that ignore the camera (`flat`, `rays`, `vig`, `dark`, `spot`, `flash`), big words (`big`, `small`, `card`), the "MISTAKE #n" stamp, the `meter` (how likely tonight) and the flip clock.
  - `night2d-art.js` (`NA`): the characters. `spider` (hanging, standing, running), `spiderTop` (from above), `bedbug`, `mite`, `kiss` (kissing bug, `full` 0–1), `tick` (`full`, helmet), `guy` (any person: skin, hair cut, clothes), `head2` (Mauricio asleep, from above). The mosquito, the fly and the larva come from `bite2d-*`, the cockroach from `roach2d-*`.
  - `night2d-sets.js` (`NT`): `bed` (the bedroom from the side, with the web in the corner and the wrapped bugs), `top` (you from above), `skin` (a pore landscape), rooms, streets and props.
  - `night2d-scenes-a.js` … `-e.js`: the 181 scenes, hour by hour. What several hours share (`cast`, the hour `card`, `mistake`, `tally`, `confetti`, `tv`…) is in `NX`.
- **`stray2d-art.js` (`ST2`), `stray2d-sets.js` (`STS`), `stray2d-scenes.js`:** a stray cat, your blanket and winter. Used in `../cat-blanket/`.
  - The same tuxedo cat in two bodies: `ST2.stray` (sitting, front view, `wrap: 1` = your blanket round her) and `ST2.doll` (on her hind legs, to act: `hands`, `held`, `belly`, `sw: 1` = your sweater). Same face options in both: `eye`, `look`, `mouth`, `milk`, `snow`, `cold`, `icicles`.
  - The blanket is a character: `bf: {mood, open, look}` is its face, `wet`, `fat`, `ic` and `fl` (each 0–1) soak it, swell it, freeze it and dry it. Also spread out (`sheet`), folded (`bundle`) or frozen into a pizza (`pizza`).
  - `ST2.ice(c, x, y, s, fn)` puts anything in a block of ice, `ST2.kit` is a kitten stuck by the tail (`taut: 1` = the tail stretches like a rubber band), `ST2.fluffy` a long-haired cat (`fr` frozen, `puff` blow-dried).
  - `STS` has the places (`night`, `mont`, `rink`, `room`, `couch`, `house`, `clinicS`) and the props (`card` = a review with stars, `phone`, `washer`, `loo`, `thermo`, `digi`, `bale`, `pileS`, `monthP`…). The full list is at the top of each file. Word times come from `window.STX`, written by `../cat-blanket/gen.js`.
- **`chick2d-art.js` (`CK`), `chick2d-sets.js` (`CKS`), `chick2d-scenes.js`:** a hen that walks like a T. rex, the red T. rex and a chick. Used in `../chicken-tail/`.
  - The hen: `CK.faceF` (huge face, front view: `gape` opens the beak, `inside` / `out` draw what is in her throat or comes out of it), `CK.henS` (side view: `post` 0 = a normal hen → 1 = T. rex walk, `tail`, `vest`, `wing`) and `CK.henF` (standing, front view, `wings` left and right). Eyes: `eye`, `look`, `blink`.
  - The red T. rex: `CK.rexF` (head from the front, `jaw`) and `rexB` in the scenes file (whole body on a catwalk). `CK.tailD` is the red tail on its own (`wood: 1` = a plain stick). Also `chick` (with its velcro jacket), `shell`, `dog` (on two legs, with a suitcase), `nug` and `nugRex` (nuggets).
  - `CKS` has the places (`kitchen`, `dino`, `pawn`, `bath`, `runway`, `street`, `freezer`) and the props (`fridge`, `glassW`, `bill`, `heap`, `jk` = a tiny jacket, `micro`, `cleaver`, `coin`…). The full list is at the top of each file. Word times come from `window.CKX`, written by `../chicken-tail/gen.js`.
- **`pup2d-art.js` (`PU`), `pup2d-sets.js` (`PUS`), `pup2d-scenes.js`:** a white puppy, a pack of wolves and the people they meet. Used in `../puppy-wolves/`.
  - The puppy: `PU.pup` (sitting, front view: `eye`, `look`, `mouth`, `ears`, `fluff` = hair on end; `k: 'cub'` / `'zoo'` = a wolf pup, the second one with a yellow ZOO shirt), `PU.howl` (side view, `a` = how high he points, `open`; `howlAt` = where his mouth is), `PU.gum` (stretched between two points), `PU.nap` (asleep, `wake` opens one eye).
  - The wolves: `PU.wolfH` (head, front view), `PU.wolfB` (bust with arms, `glasses: 1` = the lawyer), `PU.wolf` (whole body, side view, `run: 1`), `PU.snout` (a head that comes in from any edge of the screen to sniff), `PU.fainted`. Seven coats in `PU.PAL`: loba, dark, brown, rust, cream, silver, black.
  - `PUS` has the places (`kit` = your kitchen, `room`, `stairs`, `street`, `hills`, `den`, `denIn`, `wood`, `alaska`), the bed seen from above (`bedT`, `pillowT`, `mauP`, `blankT`), Mauricio in his pajamas (`mauW`), two scientists with a bush for a hat (`sci`) and the props (`dish` = a dishwasher with a face, `sock`, `photo`, `paper`, `watch`…). The full list is at the top of each file. Word times come from `window.PWX`, written by `../puppy-wolves/gen.js`.
- **`fart2d-art.js` (`FA`), `fart2d-sets.js` (`FS`), `fart2d-scenes.js`:** Mauricio at the dentist and the experts who look at him. Used in `../fart-dentist/`. **The calm style the user asked for on 29 Dec:** one action per shot, on the word that names it; the main thing big and in front; the place drawn, but still and in soft colours. Copy this one when a video should not be over-stimulating.
  - Mauricio's face for close-ups, with far more acting than `MAU.mauHead`: `FA.mHead` (head only) and `FA.mau` (bust). `gape` 0..1 opens the mouth like a garage, `puff` fills the cheeks, `hold` turns him purple, `sick` green; `eye: 'pop'` makes the eyes come out. `FA.legs` twists his legs into a knot and `FA.bellyG` pops the button of his trousers.
  - The others, all through `FA.per(c, x, y, s, who, o)`: `dentist` (`blown` = her hair on end), `doctor`, `surgeon`, `copilot`, `emperor`, `guest`, `loud`, `lady`. Also `FA.skunk`, `FA.puffy` (a white cloud with legs), and `FA.gas` / `FA.jet` for clouds made of balls.
  - `FS` has the places (`clinic`, `office`, `ceil` = looking up from the chair, `wait`, `belly`, `route` = a tall picture from the belly to the mouth, `cabin`, `cockpit`, `feast`) and the props (`xray`, `bagV`, `meter`, `clip`, `journal`, `scroll`, `steel` = a chained door, `exitS`…). `FS.still(c, key, fn)` paints a place once and keeps it: faster, and it cannot move by mistake. The full list is at the top of each file. Word times come from `window.FDX`, written by `../fart-dentist/gen.js`.
- **`lights2d-*.js`: your body and its warning lights, horizontal, in the calm style.** Used in `../body-lights/` (8:23, 160 shots, the second long video). **The best start for the next long video:** `night2d-kit.js` for the camera and the words, the faces of `fart2d-art.js`, one action per sentence, few sounds.
  - **Count the hands.** A loose `arm(…)` drawn next to a whole character gives that character a third hand. Move the character's own hand (`R` / `L`), or hide it with `R: 0` (Grandma) and draw one arm; `LP.phoneG(g, {hold: 1})` draws the fingers around the phone.
  - **Calm is not frozen.** `tools/pace.py` on the finished video, and then one small action in every shot that stands still for more than a second and a half: a water drop that pulls, fingers that do a wave, a counter that runs through its digits.
  - `lights2d-art.js` (`LA`): `you` (Mauricio from the chest up: `sh` = how low his sunglasses hang, `yel` yellow eyes, `or` / `orange` orange face and hands), `whole` (his whole body), `granny` (Grandma in her armchair with her tin), `grandpaG`, `beams` (light that escapes from behind the sunglasses), `onHead` (draws on his face, whatever the pose).
  - `lights2d-props.js` (`LP`): the cookie tin, the blood pressure machine with its cuff, plug and gauge, the click counter, a magnifier (`lens`, with another scene inside), the five steps (`stairsG`), the scoreboard, a giant nail, a phone, a calendar… and things with a face (`faceG`): sock, beet, carrot, heart, liver, floaters. Each one is drawn round its own middle: `LP.at(c, x, y, size, turn, g => LP.tinG(g, {open: 1}))`.
  - `lights2d-sets.js` (`LS`): `plain(c, k)` (one colour for each level), `mirror(c, fn)` (the bathroom; `fn` draws what the glass shows), `home`, `hall`, `hosp`, `field`, `street`, `stage(c, k)`, `cine` (the white of your eye as a cinema), `office44`, `studio`…
  - `lights2d-scenes-1.js` … `-5.js`: the hook and level 1, then one file per level. What they share (`push` = the slow camera of a calm shot, `arm`, `gran`, `ladder`, `board`, `lit` = adds light) is in `LC`.
  - Level 5 also draws `../body-lights/level5-art.js` (`EVIL`, the skull under a torn face) and `../body-lights/arm-art.js` (`ARM`, the vein about to burst): the same drawings as the thumbnails, so they live with the video.
  - The bars in the upper left corner (which level you are on) are the overlay `lightHud`, fed by `LBX` in `video.js`. `hide` turns them off where they would spoil a picture.
- **Never call `inked()` inside another `inked()`:** they share one hidden canvas and the outer drawing disappears. Draw the prop before or after, or with plain lines.
- **Scene names are shared by all art files, and the last file loaded wins.** Give the scenes of a new video their own prefix. Known clash: `dunk-art.js` overrides several scenes of `smilo-art.js`, so re-rendering `../sabertooth-cat/` today would show fish scenes.
  - `Pup.set({len, fin, tf, nose, bite, hl}, …)`: each part goes 0..1 from dog to Basilosaurus; `hl` paints a part lime while it changes.
  - `fit(points, az, el, fov, box)` finds the camera that fits those points inside a box of the screen, so the animal is never cut off. `hull('all' | 'front' | 'head' | 'tail')` gives the points.
  - Word times come from `window.DOGT`, written by `../dog-basilosaurus/gen.js` from `words.json`.
- `tools/build.js`: render to MP4, already at -14 LUFS (under 4 minutes for 49 s of flat drawings). After a small fix there is no need to draw everything again: render once with `--cache DIR` (a folder outside the repository) and then `--cache DIR --only 32-34,43-45` draws only from 32 to 34 and from 43 to 45 (the end is not included: for the last second of a 49.5 s Short, `49-50`); it prints the seconds it draws. `tools/mix.py`: sound effects and music. `tools/take.py`: raw take → `voice.mp3` + word times. `tools/voice.py`: voice envelope and phrase timings. `tools/stills.js`: still frames and contact sheets. `tools/hook.js`: checks the first second (frame 0 bright, with contrast, already moving) in a few seconds; run it before `build.js`. It is the bare minimum, not a verdict on the hook: 12 of our 14 Shorts with data pass it, and they kept from 49.7 % to 82.3 % of the people. What the best ones have in common is in `../RETENCION.md`, section 11. `tools/demand.py`: how much a topic is lifting small channels right now, from public YouTube pages. `tools/others.py`: what the other videos on a topic say, and which sentences of our script sound like theirs. `tools/script.py`: checks the script before the voice is recorded (length, first line about the viewer, no question at the end, nothing left over after the story). `tools/pace.py`: measures how much the picture moves in each sentence of a finished video.
