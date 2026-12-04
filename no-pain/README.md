# What if you couldn't feel pain?

A 70-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit. Mauricio narrates the story of a boy in Pakistan who couldn't feel pain (CIPA), the broken gene (SCN9A) that caused it, and the non-addictive painkiller that came out of it in 2025.

**Status: finished.** The video is `out/no-pain_with_music.mp4`. A render also writes `out/no-pain.mp4`, the same video without music. That file isn't committed.

## Files

- `video.js`: the video. It has 50 shots, 76 captions with exact word timings, the music and the transitions.
- `sets.js`: the 2.5D sets: night kitchen, Pakistan street, Mauricio's den, living room, rooftop and lab. Each set is drawn in parallax layers (`NP.layer`) so the camera can move through it.
- `props.js`: props, body diagrams (skin, nerve gates, X-ray, DNA) and Comandante-style graphics (cream banner, tags, stamps).
- `shots1.js`, `shots2.js`: the 50 shot templates, timed to the voice.
- `voice.mp3`, `voice_env.js`: ElevenLabs take B, with the pauses tightened and sped up 1.07×. `voice_take_b_original.mp3` is the untouched take. To redo it from the kit folder, run `python3 tools/tighten.py ../no-pain/voice_take_b_original.mp3 words_B.json ../no-pain/voice.mp3 --tempo 1.07 --keep "right?=0.34" "wrong.=0.30" "nothing.=0.42" "survive.=0.70" "cause.=0.34" "twist?=0.30" "ouch!=0.28" "friends.=0.30" "toe,=0.16"`, where `words_B.json` comes from `tools/words.py` on the original take.
- `music/run-amok.mp3`: the background track.
- `narration_elevenlabs.txt`: the script that was pasted into ElevenLabs, with the emotion tags.
- `words.json`, `captions.txt`: the word timings of `voice.mp3` and the caption lines. `tools/caps.py` turns them into the `captions` in `video.js`.
- `youtube.txt`: the title and description for YouTube, with the music credit and 5 hashtags.
- `thumbnail.jpg`: the thumbnail (1080×1920). It's drawn by `thumb.js` and set up in `thumbnail.js`. To render it again from the kit folder, run `node tools/stills.js ../no-pain/thumbnail.js ../no-pain/out/thumb 0.5`.

## How it's made

- **Mauricio** is drawn with `mauricio.js` from the kit, full-body or half-body, never inside a circle. The other characters come from the kit's `cast.js`.
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes, slides and irises. Depth comes from parallax layers and camera moves, not blur.
- **Fast pacing:** there's a new shot about every 1.4 s, each with its own camera move and sound effects.
- **It loops:** there's no fade at the start or end, and the last shot matches the first, so the reel loops.
- **The music** is sped up to 1.08× and ducked under the voice. It stops for a moment on four story beats: "Wrong.", "Nothing.", "He didn't survive." and before "the weirdest twist".

## Render

From the kit folder:

```bash
cd ../Mauricio-New-Plantels
```

```bash
node tools/build.js ../no-pain/video.js
```

To preview in a browser, open `player.html?v=../no-pain/video.js`.

## Credits

Music: "Run Amok" by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

This credit is already in `youtube.txt`. Keep it in the description when you upload.
