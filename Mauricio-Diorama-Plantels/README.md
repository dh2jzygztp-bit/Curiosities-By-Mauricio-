# Mauricio Diorama Plantels: calm "world" explainers

The second animation type for Curiosities By Mauricio.

| | **New Plantels** (`../Mauricio-New-Plantels/`) | **Diorama Plantels** (this folder) |
|---|---|---|
| Feel | fast cartoon explainer, punchy | calm, slow, curious |
| Mauricio | talking to camera (bust), big reactions | a character **inside** the story, full body, walking around |
| Places | a new background every shot | **one continuous world** (a kitchen, the inside of a cell, an eye…) |
| Camera | punch zooms, whips, shakes | slow drift and push-in, dives *into* things |
| Text | word-by-word captions, mid-screen | a **2–3 word headline** at the top, one red word |
| Extras | stickers, stamps, menacing symbols | info **tags** (`JAPAN · 2002`), hand-drawn **rings**, flowing dashed **arrows** |
| Voice | energetic | calm, short phrases, small pauses |
| Length | 45–60 s | 60–90 s |

It runs on the same engine: Mauricio's rig (`mauricio.js`), the player, the renderer (`tools/build.js`), the voice tool and the sound mixer all come from `../Mauricio-New-Plantels/`. This folder only adds the templates in `diorama.js`.

- **Watch it:** `demo/out/mauricio-sheet.mp4` (Mauricio's 18 actions and 5 outfits, one by one) and `demo/out/demo.mp4` (about 22 s, one shot per template).
- **Look up Mauricio:** `docs/sheet_actions.jpg` (18 actions) and `docs/sheet_outfits.jpg` (5 outfits).
- **Files:** `diorama.js` (templates, worlds, objects, tags, headline) and `mauricio-dio.js` (Mauricio's actions and outfits; `diorama.js` loads it by itself).

## Make a diorama video

1. Make a folder next to the kits, for example `../onion-tears/`, and copy `videos/_template.js` into it as `video.js`.
2. Put the video's own characters (the onion, the gas…) in `characters.js` in that folder, using `DIO.art('name', fn)`. See "Your own characters" below.
3. Preview: open `../Mauricio-New-Plantels/player.html?v=../onion-tears/video.js` in Chrome.
4. Render from `../Mauricio-New-Plantels/`:
   ```bash
   node tools/build.js ../onion-tears/video.js
   ```
   This writes `../onion-tears/out/onion-tears.mp4`.

A video script turns this pack on with three settings:

```js
VIDEO({
  use: ['../Mauricio-Diorama-Plantels/diorama.js', 'characters.js'],  // this pack, then the video's own characters
  headlines: true,   // top headline per shot instead of word-by-word captions
  quietCuts: true,   // no "tick" sound on plain cuts
  voice: 'voice.mp3', env: 'voice_env.js',
  shots: [ ... ],
});
```

## The 4 templates

| template | what it is | main parameters |
|---|---|---|
| `world` | one place with a slow camera: Mauricio, characters, objects, tags, rings, arrows, headline | `set`, `cam`, `cast`, `tags`, `rings`, `arrows`, `head` |
| `dive` | the camera flies **into** a point of world `a` and comes out inside world `b` (kitchen → inside the onion) | `a:{…world}`, `b:{…world}`, `x`, `y` (the point), `at` (when), `depth` |
| `split` | two worlds stacked to compare (dull vs sharp knife), each with a label and ✓ / ✗ | `a:{…world, label, mark:'cross'}`, `b:{…, mark:'check'}`, `zoom` |
| `evidence` | the "proof": a journal or document slides onto a table, with tags and an optional stamp | `doc:{title, sub, by}`, `tags`, `stamp` |

### Parameters every template understands

- **`head`**: the headline, `"DON'T *CUT IT*"`. Stars make the red word. `|` forces a line break. Use `heads:[[0, 'FIRST'], [1.8, 'SECOND *ONE*']]` to change it during a shot. `headY` moves it (default 250).
- **`set`**: the world's background. `{type:'kitchen'}` (night by default, `night:false` for day, `counter:` height), `table` (tiles seen from above), `cells` (plant cells under a microscope; `color`, `wall`), `field` (grass and sky), `dark`, `paper`, `solid`. Any New Plantels background works too (`{type:'sky'}`, `{type:'deep'}`…).
- **`cam`**: `{from:[x, y, zoom], to:[x, y, zoom]}`, where `(x, y)` is the world point in the centre of the screen. Without `to` the camera pushes in 6 %. `sway` (px) is the gentle hand-held drift. The world is 1080×1920, with more room around it for the camera.
- **`cast`**: everything that lives in the world, drawn in order (`z` changes the order). Each entry is `{art:'name', x, y, s, …}` with:
  - `at` (pops in at this time) or `at` + `fade` (fades in over that many seconds), `out` (fades out)
  - `to:[x, y]` + `moveAt` + `moveDur` (moves; Mauricio walks while moving), or `path:[[x,y], …]` for a curved route
  - `rot`, `rotTo` + `rotAt` (turns), `spin`, `flip`, `bob` (floats), `wobble`, `grow:[from, to]` + `growAt`, `alpha`
  - `sfx` (a sound when it appears), `sfxMove` (a sound when it starts moving)
- **`tags`**: `{text:'JAPAN · 2002', x, y, to:[px, py], at}`. A black label with a line to what it points at.
- **`rings`**: `{x, y, r, at}` (or `rx`/`ry` for an oval). A red hand-drawn circle that draws itself.
- **`arrows`**: `{pts:[[x,y], …], at}`. A yellow dashed arrow that draws itself, with dashes that keep flowing (`flow:false` stops them).
- **`stamp`**: a big stamp (`stampAt`, `stampX`, `stampY`, `stampColor`).
- **`tint`**: a colour over the whole frame. **`spot:[x, y, r]`**: darkens everything except a soft circle.
- **`sfx:[[time, 'whoosh', gain], …]`**: extra sound cues for a world.

### Mauricio in the world

Mauricio is a character inside the story, never a corner badge. He has his own animations (`act`) and outfits (`outfit`):

```js
{art:'mauricio', x:250, y:1300, s:1.05, act:'tiptoe', outfit:'chef', to:[600, 1300], moveAt:.5, moveDur:1.5}
{art:'mauricio', x:540, y:1300, acts:[[0, 'walk'], [1.6, 'shh'], [3.2, 'cry']]}   // changes action over time, arms blend smoothly
```

| action | what he does |
|---|---|
| `idle` | stands and breathes |
| `talk` | calm narrator: a new gentle hand gesture every ~1.4 s (`period`) |
| `walk` | walk cycle with swinging arms (use with `to`) |
| `tiptoe` | sneaks on his toes, hands up like paws, eyes darting |
| `run` | flees screaming, arms flailing, speed lines |
| `shh` | finger on his lips, soft "shh" waves |
| `point` | points (`high:true` points up) |
| `present` | opens both arms, "look at this" |
| `think` | hand on chin, thought dots |
| `sniff` | sniffs the air, scent lines float into his nose |
| `nose` | covers his nose, green face, shakes |
| `cry` | sobs, wipes his eye, tears fall, a puddle grows (`puddle:false`) |
| `shiver` | hugs himself, shakes, blue face, cold breath, snow (`snow:false`) |
| `startle` | jumps with fright, sweat flies, then stays nervous |
| `shrink` | shrinks with sparkles (`shrinkTo:.3`, `shrinkDur:1.2`): use it before a `dive` |
| `wave` | waves hello |
| `sigh` | shoulders drop, breath puff |
| `chop` | chops with a knife (any action can hold something: `hold:'knife'`) |

Outfits: `classic` (green jacket) · `lab` (white coat, goggles on his forehead, pen) · `chef` (chef's jacket, hat, red scarf) · `pajamas` (nightcap) · `winter` (red coat, scarf, earmuffs). His hair always shows.

- `y` is where his feet are. At `s:1` he is about 560 px tall. Use `s:.4` when he is tiny.
- His mouth follows the voice automatically (`talk:false` keeps it closed). He walks while he moves (`walk:false` slides him).
- You can override any part of an action: `expr:'wow'`, `armL:'up'`, `armR:[2.3, .4, 'open']`, `look:[.5, 0]`, `tilt`, `lean`. The old `beats:[[t, expr, armL, armR]]` still work.
- Expressions are the 27 from New Plantels. Arms: `down relax hips point pointHi fwd up wave chin fist thumb shrug cheer`, or an array `[shoulder, elbow, gesture, handAngle]`. `DIO.reach(side, x, y, gesture)` builds an arm whose hand lands on a point.
- Add your own action with `DIO.ACT.name = (lt, t, a) => ({expr, armL, armR, dy, lean, tilt, walk, shake, front(c)})`, and your own outfit with `DIO.OUTFIT.name = {jacket:'#…', pants:'#…', head:'goggles'}`.

### Objects included

`knife` (`dull`, `sharp`) · `board` · `fridge` (`openAt`, `closeAt`, `frost`) · `paper` (`title`, `sub`, `by`) · `puff` (gas or smoke cloud; `color`, `seed`) · `drop` (tear) · `eye` (`look`, `redAt`, `wetAt`, `iris`, `lid`) · `icon` (any New Plantels icon) · `text` · `image` (your own picture).

## Your own characters

Each video draws its own characters in its own `characters.js`, loaded after this pack:

```js
DIO.art('onion', (c, a, t, lt) => {
  // draw at the origin: (0,0) is the character's feet / base. a = the cast entry, t = video time, lt = shot time
  c.fillStyle = '#B5679A'; c.beginPath(); c.ellipse(0, -160, 150, 160, 0, 0, Math.PI*2); c.fill();
  // …eyes, a grin, hair (nobody is bald) and an expression from a.expr
});
```

Then use it like anything else: `{art:'onion', x:640, y:1220, s:.8, expr:'grin', at:.4}`. Draw with the house style: black outlines (`MAU.OL`), flat colours, simple shapes, and expressions driven by `a.expr` and `t`.

## How to write for this style

These rules come from analysing a calm explainer that keeps people watching for its full 2:30.

1. **The first line is a contradiction or a warning**, never a fact: "Shhh… don't cut it yet."
2. **Show what is at stake in the first 10 s**: a number, a date or a place, with a tag.
3. **Open a question and pay it off much later**: show an object (the fridge) and explain it at the end.
4. **Rule out the obvious answer first**: "Is it the smell? No."
5. **Ask a mini-question every 10–15 s.** Let the viewer guess wrong, then correct them.
6. **Explain with something from home** (a cup of tea, a glass of water, a fridge).
7. **One idea per phrase, one headline per phrase.** A new headline about every 3–4 s, and the picture shows exactly what the words say.
8. **Make the end match the start**, so the loop feels seamless.
