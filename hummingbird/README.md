# What if you were a hummingbird?

A 49-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, in the "El Comandante" style (see [`el-comandante/README.md`](../el-comandante/README.md)). Mauricio finds a hummingbird hanging upside down from his feeder at dawn, cold and stiff. She isn't dead: she's asleep on purpose. Her heart beats 1,200 times a minute, so at night, with no flowers, she shuts down (torpor) to keep from starving. One in the Andes got as cold as a fridge. At sunrise she shivers back to life and zips past his nose to breakfast.

**Status: finished.** The video is `out/hummingbird_with_music.mp4`. A render also writes `out/hummingbird.mp4`, the same video without music. That file isn't committed.

## Files

- `video.js`: the video. It has 38 shots, the captions with exact word timings, the music and the transitions.
- `base.js`: shared helpers copied from `../goldfish/base.js` (2.5D layers, camera, banners, tags, the `S` shot helpers with local sound-effect times).
- `chars.js`: the cast and props:
  - **The hummingbird** (`P.hb`): side view, many expressions (happy, wow, sleep, cold, tired, determined, love, dizzy, shock), flying with buzzing ghost wings, a glowing heart that beats at any speed, an x-ray "tiny engine", frost, fluffed-up feathers, shivering, and feet that grip, tuck or hang. `P.hbHang` hangs her upside down from a perch, tilted so she reads at a glance.
  - **The feeder** on its shepherd's hook, red trumpet flowers, bee balm, daisies and a red bush whose flowers fold up at night.
  - **Mauricio's gear:** coffee mug, nightcap, winter beanie, stethoscope and a hummingbird costume (beak and wings).
  - **Props:** heart monitor, ENERGY gauge, fridge, gold medal, burgers, power button, spinning clock, snowflakes, pollen, hearts, Zzz and "GRRR".
- `sets.js`: the sets, each in parallax layers with something always moving:
  - Mauricio's garden (day, dawn, golden sunrise, a day-to-night time-lapse, night with fireflies and his lit window, frost)
  - his kitchen (a bird zips past the window)
  - the Andes (peaks, a condor, snow)
  - a paper backdrop for graphics
- `shots1.js`, `shots2.js`: the 38 shot templates, timed to the voice.
  - `S.hook` is the first second. She darts across the garden into a red flower, and the camera crash-zooms onto her as she drinks. On "down" it cuts to her hanging upside down from the feeder at dawn.
  - The last shot, `hb_loop`, is her dart a breath before the first frame, so the reel loops.
  - Each shot's sound effects are given in seconds from the start of that shot (see `S.T` in `base.js`).
- `voice.mp3`, `voice_env.js`: ElevenLabs take A, with the pauses tightened (48.8 s).
  - `voice_take_a.mp3` and `voice_take_b.mp3` are the untouched takes. Take A was picked: more pitch movement and it gets to the hook faster.
- `narration_elevenlabs.txt`: the script that was pasted into ElevenLabs, with the emotion tags.
- `words.json`, `captions.txt`, `caps.json`: the word timings of `voice.mp3`, the caption lines, and the captions built by `tools/caps.py`.
  - Whisper heard "for my feeder". The caption shows "from".
- `youtube.txt`: the short title (*Why Do Hummingbirds Almost DIE Every Night?*, with two backups), the description for YouTube (with the music credit and 5 hashtags), and the comment to pin.
- `thumbnail.jpg`, `thumbnail.js`, `thumb.js`: the YouTube thumbnail (1080×1920), "FROZEN ALIVE" (FROZEN in yellow, ALIVE in neon green). The hummingbird hangs belly-up from an icy branch like a dead bird, eyes shut and frosted, but a red heart still glows and beats inside her. The monitor has dropped to 50 BPM, and Mauricio, horrified, points at her. Yellow and green palette: a yellow-hot halo behind her fading to deep green.

## How it's made

- **Hook in the first frame:** the bird is already flying at frame 0, wings buzzing, and darts into a red flower with a crash zoom, pollen and sparkles inside the first second.
- **Mauricio** is drawn with `mauricio.js` from the kit, full-body or half-body, never inside a circle. He acts in the scenes:
  - he walks out with his morning coffee and finds her; he pokes her ("TOK!") and she swings stiff
  - he cries over "poor little hummingbird", then gets suspicious and shocked on "Wrong"
  - he listens to her heart with a stethoscope, gets dizzy watching her visit a thousand flowers, and gets showered with 300 burgers
  - in his nightcap he panics as her energy runs out and watches her heart drop to 50
  - "If you were her": POOF, he turns into a hummingbird hanging upside down from a branch, shivering and starving
  - in a beanie he holds the fridge door in the Andes and claps for her world record
  - she zips past his nose and his head whips round; he laughs as she dives into breakfast
  - he presents her hanging at the feeder, the frame flips upside down, and he whispers "shhh" as he tucks a leaf over her
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes and an iris. Depth comes from parallax layers and camera moves (crash zooms, cranes, rolls, a 180° flip).
- **Full, lively sets:** clouds, birds, butterflies, a bee, a windmill, fireflies, a gnome, a bird bath, swaying flowers, snow, a condor.
- **Fast pacing:** 38 shots in 49 s, about one every 1.3 s.
- **Kid-safe:** nobody gets hurt. "Dead?" is a question, and she's only asleep.
- **It loops:** no fade at the start or end.
- **The sound:**
  - The music ("Sneaky Snitch") plays from the first frame to the last, with no drop-outs and at its normal speed. It dips gently under the voice.
  - Only a few soft sound effects (whooshes, pops, twinkles, hearts, a ding, a stamp, a piano note), spread across the whole video.

## Facts checked

- Hummingbird hearts beat over 1,200 times a minute when active, and drop to about 50 in torpor, the deep nightly sleep that saves energy.
- A hummingbird visits roughly a thousand or more flowers a day. Its human-equivalent energy use is often compared to hundreds of burgers a day.
- At night, without food, a hummingbird could starve within hours, so it lowers its heart rate and body temperature. Hummingbirds in torpor often hang upside down.
- In a 2020 study in the Peruvian Andes, a black metaltail cooled to 3.26°C (about 38°F), the lowest body temperature ever recorded in a bird.
- To come out of torpor at dawn, a hummingbird shivers its flight muscles until it warms up, which takes a few minutes.

## Rebuild

From `Mauricio-New-Plantels/`:

```bash
node tools/build.js ../hummingbird/video.js
```
