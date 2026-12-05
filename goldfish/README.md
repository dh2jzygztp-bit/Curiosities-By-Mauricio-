# What happens if you dump your goldfish in a lake?

A 54-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, in the "El Comandante" style (see [`el-comandante/README.md`](../el-comandante/README.md)). A girl sets her tiny goldfish free in a lake. A few years later, Mauricio goes fishing there and pulls out the same fish, now the size of a football. Then he explains why goldfish grow so big in the wild and why they become a plague.

**Status: finished.** The video is `out/goldfish_with_music.mp4`. A render also writes `out/goldfish.mp4`, the same video without music. That file isn't committed.

## Files

- `video.js`: the video. It has 38 shots, the captions with exact word timings, the music and the transitions.
- `base.js`: shared helpers copied from `../laika/base.js` (2.5D layers, camera, banners, tags, the `S` shot helpers with local sound-effect times).
- `chars.js`: the cast and props:
  - **The goldfish** (`P.fish`): any size, many expressions (happy, wow, chomp, evil, tipsy, sad, smug, love), a white heart-shaped spot on its side, a bib, lashes for the egg-laying female, and a dark silhouette with a glowing eye.
  - **People:** the girl, two city workers, the city official, the pet-store clerk and two joggers.
  - **Mauricio's gear:** bucket hat, snorkel mask, winter beanie and fishing rod.
  - **Props:** the fishbowl, football, eggs, water plants, bug, bluegill, the park sign, the phone post, the O₂ meter, the "HIC!" bubble, tape measure, aquariums, ladle, ripples and the splash.
- `sets.js`: the sets, each in parallax layers with something always moving:
  - the lake with the wooden dock (summer, golden hour, a seasons time-lapse, green soup and frozen)
  - under the lake (light rays, weeds, rocks, minnows, mud clouds, ice on top)
  - the girl's bedroom (a window onto the lake and a sleeping cat)
  - the pet store (a wall of aquariums, a parakeet and a puppy)
  - a Minnesota city park pond (skyline, water tower, joggers, geese)
  - a paper backdrop for graphics
  - Mauricio's red rowboat
- `shots1.js`, `shots2.js`: the 38 shot templates, timed to the voice.
  - `S.hook` is the first second. The girl swings the bowl and the goldfish shoots out, and a crash zoom rides up with it into the sky. The next shot is wide: it falls into the lake with a big splash on "lake".
  - The last shot, `gf_loop`, is her wind-up a breath before the first frame, so the reel loops.
  - Each shot's sound effects are given in seconds from the start of that shot (see `S.T` in `base.js`).
- `voice.mp3`, `voice_env.js`: ElevenLabs take A, with the pauses tightened and sped up 1.09× (54.0 s).
  - `voice_take_a.mp3` and `voice_take_b.mp3` are the untouched takes ("Adam – Radio Announcer", stability 74, similarity 85, v4). Take A was picked: it's shorter, with more pitch movement and punchier pauses on "right?" and "Wrong.".
  - Neither take says the last line, "Now you know", so the video ends on "keep the bowl".
  - To redo the voice from the kit folder, run `python3 tools/tighten.py ../goldfish/voice_take_a.mp3 ../goldfish/words_take_a.json ../goldfish/voice.mp3 --tempo 1.09 --sentence .22 --comma .12 --keep "right?=0.28" "wrong.=0.34" "line.=0.52" "football.=0.30" "twist?=0.30" "how?=0.22"`.
- `narration_elevenlabs.txt`: the script that was pasted into ElevenLabs, with the emotion tags.
- `words.json`, `captions.txt`, `caps.json`: the word timings of `voice.mp3`, the caption lines, and the captions built by `tools/caps.py`.
  - Whisper heard "Plants" twice. `words.json` was fixed by hand: one "Plants" at 30.76 s and "bugs" at 31.44 s.
- `youtube.txt`: the short title (*Why Do Goldfish Get HUGE in Lakes?*), the description for YouTube (with the music credit and 5 hashtags), and the comment to pin.
- `thumbnail.jpg`, `thumbnail.js`, `thumb.js`: the YouTube thumbnail (1080×1920), "MONSTER FISH" in yellow. It shows the tiny goldfish in its bowl, a red arrow, and the same fish (white heart spot) grown into a giant with open jaws in toxic green water, with dark goldfish shapes lurking behind and Mauricio shocked in front. To re-render it from the kit folder, run `node tools/stills.js ../goldfish/thumbnail.js ../goldfish/out/thumb 0.5`.

## How it's made

- **Hook in the first frame:** the shot is already moving at frame 0, with the girl mid-swing. At 0.06 s the goldfish leaves the bowl with a spray of water. Then the camera crash-zooms onto it in mid-air ("her tiny goldfish"), and it splashes into the lake on "lake".
- **Mauricio** is drawn with `mauricio.js` from the kit, full-body or half-body, never inside a circle. He acts in the scenes:
  - he gives a thumbs-up on the dock at the "happy ending", and his grin drops on "Wrong."
  - he goes fishing in his rowboat, gets yanked by the giant fish, and holds it up, stunned
  - he snorkels through the underwater buffet and measures the fish as it grows
  - he tastes the green soup with a ladle
  - he stretches his arms wide for "this big" in Minnesota, and points at you under the park sign
  - he shivers on the frozen dock, with his face pressed to the ice above the tipsy fish
  - he gives a thumbs-up in the pet store, then hands the bowl back to the girl: "keep the bowl"
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes and irises. Depth comes from parallax layers and camera moves.
- **Full, lively sets:** clouds, birds, ducks and ducklings, a sailboat, dragonflies, a croaking frog, swaying reeds, glints on the water, weeds, bubbles, minnows, a sleeping cat, joggers and geese.
- **Fast pacing:** 38 shots in 54 s, about one every 1.4 s.
- **Kid-safe:** nothing gets hurt. The alcohol twist is shown as rosy cheeks and "HIC!" bubbles.
- **It loops:** no fade at the start or end.
- **The sound:**
  - The music plays from the first frame to the last, with no drop-outs and at its normal speed. It dips gently under the voice, with a slow attack and release so it never pumps.
  - There are only a few soft sound effects (whooshes, pops, splashes, stamps, a heart, a piano note), spread across the whole video.

## Facts checked

- Goldfish are a kind of carp. In ponds and lakes they keep growing, far past their size in a bowl.
- In July 2021, the city of Burnsville, Minnesota, found goldfish "the size of a football" in Keller Lake and asked people on social media not to release pet goldfish.
- Goldfish stir up the bottom while they feed, which clouds the water and feeds algae blooms. They eat plants, insects and the eggs of other fish.
- Goldfish and crucian carp survive months without oxygen under ice by turning lactic acid into alcohol, which leaves through their gills (University of Oslo and University of Liverpool, *Scientific Reports*, 2017).

## Render

From the kit folder:

```bash
cd ../Mauricio-New-Plantels
```

```bash
node tools/build.js ../goldfish/video.js
```

To preview in a browser, open `player.html?v=../goldfish/video.js`.

## Credits

Music: "Sneaky Snitch" by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

This credit is already in `youtube.txt`. Keep it in the description when you upload.
