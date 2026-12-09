# You Are Warren Buffett (3D, Rick style) — v2

A ~46 s Short in the 3D "Rick" style (flat 2D billboards inside real Three.js worlds, camera always moving, 1–3-word captions), same look as `tortuga-estanque-v2`.
**Only Buffett is on screen**, at 6, 8, 11, 14, 35, 45 → 62, 55, 66, 70, 80, 88, 90, 95 and 96 (`../Mauricio-New-Plantels/buffett.js`), in worlds made for him (`life` template, `../Mauricio-New-Plantels/life.js`).

**Status: final render with the ElevenLabs voice (Adam – Radio Announcer, second take), the clock bed and the sound effects, at −14 LUFS.** Cuts and captions follow the real word times.

## What changed in v2 (from the review of v1)
| problem in v1 | fix in v2 |
|---|---|
| long silences (19 pauses > 0.35 s, the longest 2.7 s), −16.1 LUFS | a synthesized "clock" bed (tick/tock, kick, bass, pad) under the whole video, a sound on every cut, a **flip** on every date and **cash** on every money moment; gaps between lines 0.22 s (0.30 after "Nope."); two-pass normalisation to −14 LUFS |
| weak hook ("You are Warren Buffett. It's 1930.") and Buffett at ~12 % of the frame | opens on the surprise: **"99% of your wealth comes after you turn 50."** with a hard zoom from full body to a close-up, then the gold bars; the name comes right after |
| "WARREN BUFFETT" cut at the edges, bills over the letters | stage text always fits the frame (`screen.fit`), bills fall only at the sides, close-ups show a short word (`$158B`, low angle so it stays in frame). Every on-screen text was checked frame by frame: the mill sign hangs in front of the roof gables, the museum plaque is smaller and sits on the portrait frame, and the cameras keep each sign whole |
| slow: 18 cuts in 52 s | **36 shots in ~46 s** (a cut every ~1.3 s, the longest 2.3 s for the fade at his death); zoom punches |
| flat character vs 3D world | contact shadow + cast shadow on the ground; medium shots and close-ups so he fills the frame |

## Shots (line → shots)
1. "99% of your wealth comes after you turn 50." → stage hard zoom + giant 99% · gold bars by age, AFTER AGE 50
2. "You are Warren Buffett." → stage, name in lights
3. "It's 1930." → the screen flips to 1930 and he de-ages to 8 · "You're born in Omaha, Nebraska." → sepia street
4. "At eleven, you buy your first stock." → ticker board CITIES SERVICE $38 · the kid with his certificate
5. "You deliver newspapers and save every dollar." → paperboy on his bike, coins
6. "In 1965 you buy a dying textile mill: Berkshire Hathaway." → year roll 1941→1965 · low angle on the mill · crane to the sign
7. "And it makes you billions." → vault, BILLIONS · close-up in the money rain
8. "Your secret? Patience. Buy great companies and hold forever." → snowy hill, the $ snowball grows while he ages 45 → 62
9. "A mansion?" → the mansion · **"Nope."** dark red shot, giant word
10. "The same house since 1958." → his modest house
11. "Breakfast? A three-dollar McDonald's." → menu (no logos) · Buffett with breakfast
12. "And you promise to give away almost everything." → globe, hearts and coins
13. "At the end of 2025, you hand Berkshire to Greg Abel." → year roll 1965→2025 · he tosses the keys out of frame
14. "In December 2026, you pass away at 96." → sunset, calendar, he waves and fades
15. "The Oracle of Omaha. Worth 158 billion dollars." → museum of his portraits, $158 BILLION
16. "Rich is a number. What will you be remembered for?" → stage; the last frame is frame 0 → loop

## Files
- `video.js`: the video.
- `narration.txt`: the lines to record.
- `GUION_ELEVENLABS.md`: the text to paste into ElevenLabs (audio tags, numbers written out, voice settings), in the same format as `tortuga-estanque-v2`.
- `voice_raw.mp3`: the ElevenLabs take as it came. `voice.mp3`: the same take with every pause cut to 0.22 s (0.45 s after "Nope."), 49.3 s.
- `units.txt`, `align.json`: the script and the real time of every line and word; `voice_env.js`: the voice loudness per frame (his mouth).
- `out/buffett-3d.mp4`: the final video (voice + clock bed + sound effects), for adding a song inside the app.
- `out/buffett-3d_with_music.mp4`: **the one to upload**: voice + sound effects + "Monkeys Spinning Monkeys" (Kevin MacLeod) ducked under the voice, in place of the clock bed. `audio/monkeys-spinning-monkeys.mp3` is the song.

- `PUBLICAR.md`: title, description and thumbnails to upload. `thumb.js` renders the thumbnail frames from the stage (Buffett pointing at "99% / AFTER 50" in lights), `thumb_compose.js` finishes them → `out/thumbnail_vertical_1080x1920.png`, `out/thumbnail_horizontal_1280x720.png`.

Put this credit in the description (CC BY 4.0 requires it):
```
Music: "Monkeys Spinning Monkeys" by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/
```

## Change the voice
To use another take, save it as `voice_raw.mp3` and run, from `../Mauricio-New-Plantels`:
```bash
python3 tools/align.py ../buffett-3d/voice_raw.mp3 ../buffett-3d/units.txt /tmp/align_raw.json
```
Check the printed table: a line far too fast or too slow for its words means a wrong boundary; add `--force U:T` (line U starts near T s) and run it again. In this take, "ninety-six." ends without a real pause, so the command used `--force 18:42.15,19:44.2`. Then:
```bash
python3 tools/tighten.py ../buffett-3d/voice_raw.mp3 /tmp/align_raw.json ../buffett-3d/voice.mp3 ../buffett-3d/align.json --max .22 --after 12:.45
```
```bash
python3 tools/caps.py ../buffett-3d/align.json --big 12
```
```bash
python3 tools/voice.py ../buffett-3d/voice.mp3 ../buffett-3d/voice_env.js
```
Paste the printed captions into `WORDCAPS` and each line's `[start, end]` from `align.json` into `REAL` in `video.js`, then check and build:
```bash
node tools/qa.js ../buffett-3d/video.js 0.2
```
```bash
node tools/build.js ../buffett-3d/video.js --workers 4
```
To change only the song or its volume (`music`, `musicStart`, `musicVol` in `video.js`), remake just the sound on the existing frames (a few seconds):
```bash
node tools/build.js ../buffett-3d/video.js --audio-only
```

Facts: Berkshire Hathaway announced his death on 1 Dec 2026, at 96 (the narration says "December 2026", without the day). The other numbers are the same as in `../buffett/README.md`. Check them again before publishing.
