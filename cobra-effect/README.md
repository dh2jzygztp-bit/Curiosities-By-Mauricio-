# The Cobra Effect

A 51-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, in the "El Comandante" style (see [`el-comandante/README.md`](../el-comandante/README.md) and [`el-comandante/formula-goldfish.md`](../el-comandante/formula-goldfish.md)).

In British India, an officer pays one rupee for every dead cobra. It works: ten, a hundred, a thousand. Then Mauricio, a local man, has an idea: why hunt cobras when you can breed them? Soon there are baskets, backyards and farms of cobras, and the British pay for all of them. When the officer finds out, he shouts "No more money!". The cobras are now worthless, so everyone lets them go, and the plan leaves more cobras than before. The twist: nobody can prove the India story happened, but in 1902 French Hanoi paid for rat tails, and people started farming rats.

**Status: finished.** The video is `out/cobra-effect_with_music.mp4`. A render also writes `out/cobra-effect.mp4`, the same video without music. That file isn't committed. The thumbnail is `thumbnail.jpg` ("MORE COBRAS", drawn by `thumbnail.js` + `thumb.js`), and the title, description and pinned comment are in `youtube.txt`.

## Files

- `video.js`: the video. It has 42 shots, the captions with exact word times, the music and the transitions.
- `base.js`: shared helpers copied from `../goldfish/base.js` (2.5D layers, camera, banners, the `S` shot helpers with local sound-effect times).
- `chars.js`: the cast and props.
  - **The Indian cobra** (`CE.cobra`, *Naja naja*): brown and black-olive body with a pale belly, scale texture and a sheen. Its hood spreads, and the view can be:
    - **front:** pale throat with the dark throat bands, belly scales and the two dark spots under the hood.
    - **back:** the pale "spectacle" marking (two rings joined by a curved band).
  - The cobra's head has amber eyes, angry brow scales, a flicking forked tongue, open jaws with fangs and glowing eyes for night shots. The body is one smooth tube that sways, so coils pass cleanly over each other.
  - **Other snakes and animals:**
    - `CE.snake`: a cobra slithering along the ground.
    - `CE.deadCobra`: a kid-safe cartoon "dead" cobra (limp, X eyes, tongue out, no blood).
    - `CE.rat`: a cute-creepy rat with a long pink tail. `CE.ratTail` is just the tail.
  - **People** (CAST.ball with realistic skin tones, each with the same tone in every shot, and everyone has hair):
    - the British officer: pith helmet, red coat with brass buttons, epaulettes, Sam Browne belt, big handlebar mustache, and sideburns and hair under the helmet.
    - the French official: kepi, white colonial uniform, mustache.
    - eight Indian villagers with turbans, scarves and kurtas or kameez.
    - three Hanoi locals in non la hats.
  - **Props:** money bag, coins, snake-charmer baskets, ledger, Mauricio's orange scarf.
- `sets.js`: four sets in parallax layers, each seen from several angles, with something always moving:
  - **the British office:** desk, ledger, coins, lamp, a ceiling fan, a Union flag, a map of India, and a window onto the bazaar with kites and birds.
  - **the Delhi bazaar:** Mughal domes and minarets, havelis with laundry lines, bunting, kites, birds, striped stalls with spice mounds, fruit and pots, a cow, a walking crowd and dust.
  - **Mauricio's backyard:**
    - a hut, a neem tree, palms, a temple and a mud wall
    - by day, or at night with the moon, stars, fireflies and a lantern
    - it grows from a few baskets into the "MAURICIO'S COBRA FARM", with bamboo pens full of cobras
  - **Hanoi, 1902:** French colonial shophouses with green shutters, red tile roofs, iron balconies, the cathedral towers, red lanterns, a tricolour, a rickshaw and a crowd.
- `shots1.js`, `shots2.js`: the 42 shot templates, timed to the voice.
  - `S.hookScene` is the hook. At frame 0, the officer's bag of coins is already falling. It hits the desk at 0.12 s, and coins burst out. A cobra rears up in front of the desk, facing you, and flares its hood. The camera crash-zooms into its open jaws. "1 RUPEE PER DEAD COBRA" is on screen from frame 0.
  - The last shot, `ce_loop`, is the same scene a breath earlier (the officer raising the bag), so the reel loops.
  - Each shot's sound effects are given in seconds from the start of that shot (see `S.T` in `base.js`).
- `voice.mp3`, `voice_env.js`: ElevenLabs take B, with the pauses tightened and sped up 1.06× (50.8 s).
  - `voice_take_a.mp3` and `voice_take_b.mp3` are the untouched takes ("Adam – Radio Announcer", v4).
  - **Why take B:** the two takes have almost the same pitch range. Take B's first line is louder (−17.6 vs −17.9 LUFS) and higher-pitched (more shouting energy). It is also shorter, and its "BREED them" is clearer.
  - To redo the voice from the kit folder, run `python3 tools/tighten.py ../cobra-effect/voice_take_b.mp3 ../cobra-effect/words_take_b.json ../cobra-effect/voice.mp3 --tempo 1.06 --sentence .22 --comma .12 --keep "history!=0.24" "then—=0.30" "out.=0.30" "do?=0.42" "cobras—=0.40" "twist—=0.36" "tails—=0.20"`.
  - In `words_take_b.json`, a few words carry a "—" so that `--keep` can hold the dramatic pauses: after "But then", before "left MORE cobras", after "the twist" and after "rat tails". "We let them go" keeps its pause through "do?".
  - The take says the script in `narration.txt` word for word, without the emotion tags. It doesn't say "Now you know", so the video ends on "RATS".
- `align.py`, `words.json`, `words_take_a.json`, `words_take_b.json`: the word timings.
  - The Whisper model that `tools/words.py` uses could not be downloaded here, because the network blocked it. The timings come from a forced alignment of the known script with pocketsphinx (`align.py`).
  - They were checked against the silences in the audio (`ffmpeg silencedetect`). The phrase starts match within about 0.05 s.
- `captions.txt`, `caps.json`: the caption lines (1–3 words, keywords in red) and the captions built by `tools/caps.py`.
- `narration.txt`: the script that was pasted into ElevenLabs, with the emotion tags.

## How it's made

- **Hook in the first two seconds:**
  - At frame 0 there's already action: the bag is falling, and the cobra is half risen with its hood starting to spread.
  - The rule is written on screen and spoken loud from the first word. The only sound effect under the first line is a soft thud.
  - The crash zoom lands on the cobra's open jaws and fangs before 1 s.
  - The next shot flips to a low angle behind the cobra's hood, where you see the spectacle marking, and punches in on "WORST".
- **Lots of zooms and camera changes:** 42 shots in 51 s, about one every 1.2 s. There are punch zooms or crash zooms on DEAD, BED, THOUSAND, BREED, FARMS, ALL, MONEY, THOUSANDS, EVERYWHERE, MORE and RATS, a slow push-in or pan in every shot, and whips, flashes and irises between them.
- **Mauricio** is drawn with `mauricio.js` from the kit, full-body or half-body, never inside a circle. He keeps his white head and hair and wears an orange scarf as the local schemer:
  - he's starstruck by the money and rubs his hands at "He'll pay me"
  - a cobra pops out of his bed
  - he has the lightbulb idea, then fails to hunt a cobra with a stick
  - he hatches baby cobras, carries baskets on his head and shows off his cobra farm
  - money rains on him at "ALL of them"
  - he panics when the cobras run free, and cries at "MORE"
  - he winks at the twist, shrugs at "nobody can prove it" and grins among the rats
- **Scary cobras:** they're dark olive-brown with scales, slit pupils, a heavy brow and long fangs. They're big in the frame and seen from low angles, come at the camera with jaws wide open, flick their tongues, sway, and glow-eyed at night. In groups, each one has its own pose (`CE.cobraVar`), so they never look like smiling copies. People react with fear.
- **Captions** have extra space between words (`captionStyle.gap`, a small backward-compatible option added to the kit's `fx.js`).
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes and irises, never `zoom` or `swirl`.
- **Captions** sit in the safe zone (never below `capY: 1450`) and are placed so they don't cover faces.
- **Kid-safe:** the "dead" cobras are cartoon ones with X eyes, a stick hit is a comic "BONK!", and there's no blood.
- **The sound:**
  - The music plays from the first frame to the last, with no drop-outs and at its normal speed. It dips gently under the voice.
  - The sound effects are few and soft (whooshes, pops, hits, stamps, a ding, a sting; only the kinds CLAUDE.md allows), timed per shot and spread across the whole video. You can check this in `out/cobra-effect_events.json`.
  - Final mix: −14.0 LUFS, true peak −1.9 dBFS (measured on one channel), no silent gaps, 50.8 s.

## Facts checked

- The "cobra effect" is the name economists use for an incentive that makes the problem worse. The term was coined by the German economist Horst Siebert (*Der Kobra-Effekt*, 2001).
- The story is told about a bounty on dead cobras in British-ruled Delhi. No historian has found a primary record of it, so the video says "nobody can prove it happened".
- The documented case is Hanoi, 1902. The French colonial government paid a bounty for each rat tail. People cut off the tails, let the rats go to breed, and even farmed rats (Michael G. Vann, *The Great Hanoi Rat Hunt*, 2019).

## Render

From the kit folder:

```bash
cd ../Mauricio-New-Plantels
```

```bash
node tools/build.js ../cobra-effect/video.js
```

To preview in a browser, open `player.html?v=../cobra-effect/video.js`.

## Credits

Music: "Scheming Weasel (faster version)" by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

Keep this credit in the description when you upload.
