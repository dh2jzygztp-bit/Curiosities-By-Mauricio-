# The Man Who Said NO — 2.5D animated short

Vertical (1080×1920, 30 fps, ~63 s) 2.5D parallax animation about Vasili Arkhipov and the B-59 submarine (27 Oct 1962), synced to the ElevenLabs voiceover in `voice.mp3`.

- `index.html` — the whole animation: 12 parallax scenes drawn on canvas, depth blur, camera moves, burned-in word-by-word captions. Open it in a browser (after a build, so `out/mix.wav` exists) and click to preview with sound.
- `tools/sfx.py` — procedural sound design (heartbeat, sonar, depth charges, alarm, waves, rain, piano) mixed under the voice with ducking.
- `tools/render.js` — deterministic frame renderer (Playwright + ffmpeg).
- `build.sh` — full build → `out/arkhipov_short_2.5D.mp4` (loudness-normalized to −14 LUFS).

Scene timings follow the narration's phrase boundaries (pauses detected in the audio); see `SCENES` and `CAP_SRC` in `index.html` to retime.
- `tools/lipsync.py` — audio-driven viseme lip sync: `python3 tools/lipsync.py voice.mp3 voice_env.js --phrases out/phrases.json` writes `VOICE_MOUTH` (mouth shapes at 60 fps) + `VOICE_ENV` and prints the phrase boundaries for `SCENES`/`CAP_SRC`. Preview shapes in `tools/visemetest.html`.
