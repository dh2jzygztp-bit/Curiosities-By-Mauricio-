# Why do blue eyes have no blue in them?

A 50-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, in the "El Comandante" style (see [`el-comandante/README.md`](../el-comandante/README.md)). A baby girl is born with bright sky-blue eyes. A year later they are brown, and her dad calls Doctor Mauricio in a panic: "Did the hospital swap my baby?" Mauricio explains melanin, shrinks into the iris to show why blue eyes have no blue pigment (the warm colours sink into the dark back layer and only blue bounces out, like the sky), then travels back thousands of years to the first blue-eyed baby.

**Status: finished.** The video is `out/blue-eyes_with_music.mp4`. A render also writes `out/blue-eyes.mp4` (no music), which isn't committed.

## Files

- `video.js`: the video. 40 shots, the captions with exact word timings, the music and the transitions.
- `base.js`: shared helpers copied from `../hummingbird/base.js` (2.5D layers, camera, banners, tags, the `S` shot helpers with local sound-effect times).
- `chars.js`: the cast and props:
  - **The hero eye** (`BE.bigEye`): almond lids, lashes, a detailed iris (collarette, fibres, crypts, limbal ring), pupil, reflections, clouds drifting inside the iris, glow, blink, melanin flecks. `BE.irisCol(k)` blends sky blue (0) to deep brown (1).
  - **Coloured irises** for every guest (`BE.eyeOver`): the parents and the crowds have blue eyes, the cave people brown.
  - **People:** the swaddled baby (`BE.baby`), the same girl at one (`BE.SP.toddler`), dad, mom, nurse, two scientists and six cave people.
  - **Skin tones** (the user asked for realistic faces): every guest has a natural skin tone instead of the white cartoon head, with a little blush, small ears and neck in a slightly darker shade, and hands and bare arms in the same tone. `BE.SKIN` gives each character one fixed tone used in every shot (the girl `#EEC8AA` as a baby, at one and in the photos; mom light, dad light-medium, the nurse and one scientist dark brown, the cave people medium to dark brown, the first blue-eyed baby medium brown). Crowds, the family tree and the giant family photo cycle through `BE.TONES` (`#F6D7C3 #EBC1A0 #D9A27A #B97A57 #8D5A3B #5E3A26`), always the same tone for the same face. The macro shots of her face (the hook, "pieces of sky", the magnifier) use her skin too (`BE.skinFill`). Mauricio keeps his own white head from `mauricio.js`.
  - **Mauricio's gear:** head mirror, stethoscope, lab coat (bust), red phone, diving mask, fur headband.
  - **Props:** crib, mobile, balloons, bunting, birthday cake, photo frame, camera flash, eye cross-section, melanin granules, a melanocyte "factory", light beams, a DNA helix with an OFF/ON switch, the pigment scanner and readout, mini heads for crowds and the family tree, mammoths, campfire.
- `sets.js`: 7 sets in parallax layers, each with something moving:
  - the maternity room (window onto the city, balloons, a nurse walking past, heart monitor, sunbeam)
  - the living room on her first birthday (bunting, balloons, a sleeping cat, a swaying tree outside)
  - Doctor Mauricio's office (eye chart, eye poster, fish tank, the computer showing an eye)
  - inside the iris (drifting stroma fibres over the dark pigment layer, melanin granules)
  - a Comandante paper backdrop for graphics
  - a hill under a big blue sky (kites, birds, a town)
  - a prehistoric camp at sunset (cave with paintings, fire, hide tents, mammoths)
- `shots1.js`, `shots2.js`: the 40 shot templates, timed to the voice.
  - `S.hook` is the first 1.3 s. Her eyes open in the crib with a twinkle and the camera crash-zooms into her right eye until the glowing iris fills the screen.
  - The last shot, `be_loop`, is the crib a breath before the first frame (eyes still shut), so the reel loops: "…I'll never forget the day" → "She was born with bright blue eyes."
  - Each shot's sound effects are given in seconds from the start of that shot (see `S.T` in `base.js`).
- `voice.mp3`, `voice_env.js`: the user's ElevenLabs take A ("Adam – Radio Announcer", v4, stability 74, similarity 85), sped up about 1.2× (50.1 s). Each phrase is placed on the shot timeline, so the cuts land on the words.
  - `voice_take_a.mp3` and `voice_take_b.mp3` are the user's two untouched takes; `words_take_a.json` and `words_take_b.json` are their word timings.
  - Take A was picked:
    - It is 1.1 s shorter (64.8 s against 65.9 s).
    - Its pitch moves more (16.5 semitones of range against 15.9), so it sounds livelier.
    - The pause before "Then one person…" is just as punchy (0.48 s against 0.50 s).
    - It says the whole script cleanly; Whisper heard "swat" in take B.
  - `place_voice.py` rebuilds `voice.mp3` from `voice_take_a.mp3`, `words_take_a.json` and the earlier timeline in `timeline_words.json`: each phrase goes at 1.2× (up to 1.34× where a phrase must fit before the next cut).
- `narration_elevenlabs.txt`: the script as recorded, with the emotion tags.
- `words.json`, `captions.txt`, `caps.json`: the word timings of `voice.mp3`, the caption lines, and the captions built by `tools/caps.py`.
- `youtube.txt`: the title (*Why Do Blue Eyes Have ZERO Blue in Them?*), 2 backup titles, the description (opens with the hook and ends "Now you know.") with the music credit and 5 hashtags, and the pinned comment.
- `thumbnail.jpg`, `thumbnail.js`, `thumb.js`: the thumbnail (1080×1920), redone in orange at the user's request: an orange halo that turns burnt orange at the edges, three glossy eyes compared (BROWN and GREEN on top, a big glowing BLUE one below with a red "?" and a red arrow), Mauricio in doctor gear shocked and pointing at the blue eye, and "ZERO BLUE" in white with a thick black outline. (The first, all-blue version with the "BLUE PIGMENT 0%" scanner is in git history.) `BE.bigEye` takes `C` to override the iris colours (used for the green eye). Re-render it from the kit folder with `node tools/stills.js ../blue-eyes/thumbnail.js ../blue-eyes/out/thumb 0.5`.

## How it's made

- **Hook in the first frame:** the shot is already moving at frame 0. Her eyes open with a twinkle, the crash zoom starts at 0.06 s, a white flash at 0.6 s swaps to the macro eye, and by "blue" (1.2 s) the glowing iris fills the screen.
- **Mauricio** is drawn with `mauricio.js` from the kit, full-body or half-body, never inside a circle. He acts in the scenes:
  - as the family doctor, he lifts the newborn up in the maternity room and gives a smug thumbs-up on "Perfect, right?"
  - he answers the hopping red phone, and listens in a diagonal split screen while dad panics
  - he wags his finger ("NOPE!"), points from her baby photo to her ("SAME BABY") and checks her eye with a magnifier
  - he floats inside the iris in a diving mask, gets buried by a melanin avalanche, and gets "BOING!"-ed by the bouncing blue light
  - he carries her on his shoulders under the blue sky, spins back in time ("POOF!"), joins the cave camp and flips the DNA switch
  - he pats dad's shoulder, winks at you in the beat before the last line, and looks lovingly at her newborn photo as the camera dives into it
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes, slides and irises. Depth comes from parallax layers and camera moves; the camera moves in every shot.
- **Fast pacing:** 40 shots in 50.3 s, about one every 1.25 s.
- **Kid-safe:** the "swap" is shown as dad's imagination inside a dream frame.
- **It loops:** no fade at the start or end.
- **The sound:** "Investigations" plays from the first frame to the last with no cuts or speed change, dipping gently under the voice. A few soft sound effects are spread across the whole video.

## Facts checked

- Eye colour comes from the amount of melanin in the front layer of the iris (the stroma). Babies often have little of it at birth, and many light-eyed babies' eyes darken over the first year or so.
- Blue irises contain no blue pigment. With little melanin in the stroma, longer wavelengths pass through to the dark pigment layer at the back and are absorbed, while shorter (blue) wavelengths are scattered back out. It's often compared to the scattering that makes the sky blue.
- A 2008 University of Copenhagen study (Eiberg et al.) traced blue eyes to one change near the OCA2 gene (in HERC2) and proposed a single common ancestor. Its 6,000–10,000-year date is debated (ancient DNA shows blue-eyed people even earlier), so the script says only "thousands of years ago" and "scientists think".
- Roughly 8–10% of people worldwide have blue eyes: hundreds of millions.
