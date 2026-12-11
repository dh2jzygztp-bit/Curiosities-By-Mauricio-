# He Dumped a Tiny Koi Into a Lake… and It Grew HUGE

A 52-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, in the "El Comandante" style (see [`el-comandante/README.md`](../el-comandante/README.md)) and the "Goldfish" story structure: a small everyday action ("he set a tiny pet koi free") with a huge, visible consequence (a giant, creepy koi that eats the lake). The narrator is Mauricio, who also acts inside every scene.

**Status: finished.** The video is `out/koi-giant_with_music.mp4`. A render also writes `out/koi-giant.mp4`, the same video without music. Those files aren't committed.

## Files

- `video.js`: the video. 44 shots (about 1.2 s each), the captions with exact word timings, the music and the transitions.
- `base.js`: shared helpers (2.5D layers, camera, banners, tags, the `S` shot helpers, the toon-Mauricio wrappers). It also holds `NP.SAFE = {z:.9, y:110}`, which pulls every world camera back a little and tilts it down, so the action sits inside the Shorts safe zone.
- `koi.js`: the koi sprite (`P.koi`): the small orange-and-white baby, the **giant** (black body with red and green patches, yellow slit eyes, a mouth full of teeth, long black whiskers, a pink heart patch so it is "the same little koi"), a carp and the garden koi Hanako.
- `chars.js`: the cast (14 guests: the kid owner, the old owner, granny, grandpa, two bowfishers, a drone pilot, the keeper, a girl, two workers, an official and two joggers), the props (hanging scale, bowling pins, Great Lakes map, cash tower, siren, cake, bag with the koi…) and Mauricio's hats (bucket, snorkel mask, chef, camo, hard hat, party).
- `sets.js`: the sets: the lake (dusk, fog, gold, seasons, ice, dock), the underwater scene, the park, the Japanese garden and a paper backdrop.
- `shots1.js`, `shots2.js`, `shots3.js`: the 44 shot templates, timed to the voice. `kj_hook` (the kid throws the koi on a crash zoom) is the first shot and `kj_loop` is the wind-up just before it, so the reel loops.
- `voice.mp3`, `voice_env.js`: the ElevenLabs take (take A) sped up 1.225× (51.6 s). `voice_take_original.mp3` and `voice_take_b_alt.mp3` are the untouched takes.
- `narration_elevenlabs.txt`: the script that was pasted into ElevenLabs, with the emotion tags.
- `words.json`, `words_raw.json`, `captions.txt`, `caps.json`: the word timings of `voice.mp3` and the caption lines.
- `youtube.txt`: the title, description (with the music credit and 5 hashtags) and a pinned comment.
- `thumbnail.jpg`: the YouTube thumbnail ("GIANT KOI", 1080×1920). `thumb.js` + `thumbnail.js` draw it with the kit.

## How it's made

- **Hook in the first frame:** the kid and Mauricio are already moving at frame 0; the voice says "He dumped his tiny pet koi into a lake" while the camera crash-zooms on the thrown fish.
- **More characters:** almost every shot has a guest who reacts (neighbors, workers, hunters, a scientist, a keeper), so the scenes feel full.
- **A different, creepy koi:** it is drawn small and cute in the hook and in "set it free", and the same fish returns as the giant, with teeth and yellow eyes, so the contrast is the hook. A red ring on the pink heart proves it is the same koi.
- **Mauricio** is the toon Mauricio of the kit (`style:'tall'`), full-body or bust, never inside a circle.
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes, irises and slides. Depth comes from parallax layers and camera moves.
- **Made for the YouTube Shorts screen:** captions at `capY: 1250` (`size: 76`, `maxW: 860`), faces and action between y ≈ 250 and ≈ 1480, key objects left of x = 950. `Mauricio-New-Plantels/tools/safezone.py` was used to check every shot.
- **Kid-safe:** no blood and no deaths on screen. The hunters are only shown tired.
- **It ends on a question,** not on "like and subscribe": "Be honest: would YOU have set it free? Tell me below."
- **Music:** "Sneaky Snitch" by Kevin MacLeod, ducked under the voice. The credit is in `youtube.txt`.

## What the video claims, and how sure we are

- **Dumped pet koi can grow to about 24 pounds:** the biggest ones on record. Most dumped koi stay much smaller. We didn't keep a primary source for the exact weight.
- **One female can lay hundreds of thousands of eggs (400,000):** an estimate for a big carp-type female.
- **They stir the mud and rip out plants:** known bottom-feeding behavior of carp.
- **Nearly 100,000 pet goldfish netted in one Minnesota county in one fall:** these were goldfish, koi's close relatives, not koi.
- **"Michigan declared WAR" with bowfishers, drones and years of hunting:** a figure of speech for the states' invasive-carp control programs, not a formal declaration. Check before repeating it as a fact.
- **$70 million a year and up to $18 billion:** estimates for invasive carp ("koi's wild cousins"), not for koi themselves; the $18 billion is the estimated cost of keeping carp out of the Great Lakes.
- **Hanako lived 226 years:** a famous claim based on counting scale rings; her age is disputed.
- "The neighbors called me" is a storytelling device: Mauricio is a character, not a witness.

## Rebuild

From the kit folder:

```bash
cd ../Mauricio-New-Plantels
```

```bash
node tools/stills.js ../koi-giant/video.js /tmp/koi-stills
```

```bash
node tools/build.js ../koi-giant/video.js
```

The thumbnail:

```bash
node tools/stills.js ../koi-giant/thumbnail.js ../koi-giant/out/thumb 0.5
```
