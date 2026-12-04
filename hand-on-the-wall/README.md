# The Hand That Wrote on the Wall (Daniel 5, 539 BC)

A short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit. At King Belshazzar's feast a hand with no arm writes on the wall, and only Daniel can read it. For centuries critics said Belshazzar never existed, until clay cylinders found at Ur in 1854 named him as the king's eldest son.

**Status: finished.** Two versions, both 69 s, 1080×1920 at 30 fps:

- `out/hand-on-the-wall_with_music.mp4`: voice, sound effects and **"Sneaky Snitch" by Kevin MacLeod** as background music. Upload this one.
- `out/hand-on-the-wall.mp4`: voice and sound effects only, with no music (for adding a song inside the app instead).

## Music credit (put it in the description)

"Sneaky Snitch" is free to use in monetized videos under Creative Commons Attribution 4.0, **as long as the description carries this credit**:

```
"Sneaky Snitch" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/
```

The track is in `music/sneaky-snitch.mp3` (credit in `music/CREDITS.txt`). It plays from its start, about 10–15 dB under the voice, ducks when the voice speaks, and fades out at the end.

## Files

- `make_video.py`: builds `video.js`. Every shot, beat, camera move and sound cue is written in voice time (seconds of `voice.mp3`), and the captions come from the word timings in `words.json`.
- `video.js`: the generated video (32 shots, 43 caption lines). To change something, edit `make_video.py` and run it again.
- `voice.mp3`: the ElevenLabs voiceover. `voice_env.js`: its mouth envelope (from `tools/voice.py`).
- `words.json`: word-by-word timings of the voice: `[start, end, word]`.
- `music/`: the background track and its credit.
- `YOUTUBE.md`: title, description (with the music credit), tags and pinned comment for publishing. `thumbnail/thumbnail.jpg`: the cover (made by `thumbnail/thumb.js`).
- `GUION.md`: the script (English for ElevenLabs, Spanish reference), the first shot plan and the sources. `voz_en.txt` and `voz_es.txt`: the plain script.

## How it is built

- **No blur anywhere.** The script sets `noBlur:true`, so whip transitions use speed streaks and zoom/swirl transitions use no ghost copies.
- **Camera moves inside the shots.** Story scenes have `cam` keyframes: the camera tilts from the party up to the wall, follows the hand while it writes MENE, then snaps wide; it drops to the king's knocking knees, and pans along the Persian army.
- **Mauricio is always on screen.** He is the full-screen narrator in the talk/react/think/map/title/nope/versus/board/year/frame/outro shots, and a corner badge (with his own reactions, `narrBeats`) in the story scenes. In the dig at Ur he is there in full body.
- **Sound:** the kit's automatic whooshes, pops and impacts, plus a party murmur and lyre, a low drone, scratching while the hand writes, knocking knees, the cup clinking on the floor, wind and marching, the crown's thud, and sparkles for the cylinder.

## Change it and render again

```bash
python3 make_video.py
```

```bash
cd ../Mauricio-New-Plantels
```

```bash
node tools/stills.js ../hand-on-the-wall/video.js out/stills
```

```bash
node tools/build.js ../hand-on-the-wall/video.js --music ../hand-on-the-wall/music/sneaky-snitch.mp3 --music-vol 0.5
```

This writes both versions: `out/hand-on-the-wall.mp4` (no music) and `out/hand-on-the-wall_with_music.mp4`.

Preview in Chrome: `../Mauricio-New-Plantels/player.html?v=../hand-on-the-wall/video.js`.
