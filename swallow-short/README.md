# Why can't you breathe and swallow at the same time? — 3D short

Vertical short (1080×1920, 30 fps, 62.3 s) for **Curiosities By Mauricio**, animated to the ElevenLabs voiceover in `voice.mp3`.
Mauricio is the on-screen guide in every set; the characters are Rick-style 2D toons (black outlines) living as camera-facing
cards inside real-time 3D sets rendered with Three.js.

## Sets
| Time | Set | What happens |
|---|---|---|
| 0 – 15.5 | Night kitchen | YOU chugs water, X-ray lens on the throat, 600× a day, the newborn breathing while drinking, Mauricio shrinks and dives into YOU's mouth |
| 15.5 – 25.4 | Inside the throat (giant scale) | Slide down the tongue, crane down the shaft to the fork, LUNGS / STOMACH signs, a crumb goes the wrong way → alarm + cough |
| 25.4 – 38.3 | "The Swallow Machine" (sagittal cut-away on a museum plinth) | Mauricio rides the bolus: soft palate seals, voice box jumps, epiglottis flips, the air freezes for 0.8 s |
| 38.3 – 49.3 | The Body Lab | Giant newborn model: the voice box docks behind the nose like a snorkel, milk flows around it, then it morphs to adult and drops |
| 49.3 – 54.7 | Throat, golden light | Sound rings and vowels rise from the voice box; Mauricio drops the SAFETY shield and keeps the mic |
| 54.7 – 62.3 | Kitchen | Cough! Mauricio pops out, asks the question (poll cards), Subscribe, "next time we go even deeper" |

## Build
```bash
./build.sh            # sound design mix → 4 parallel render workers → loudness-normalised MP4 in out/
```
Requirements: Node + Playwright (Chromium), ffmpeg, Python 3 with numpy.

Useful tools:
- `node tools/sheet.js out/sheet.png 1.5 7.6 20.2 …` — contact sheet of any timestamps (fast visual review).
- `node tools/shot.js "index.html?t=12.0" out/frame.png` — single full-resolution frame.
- `python3 tools/transcribe.py` → `tools/caps.py` → `caps.js` (word-timed captions); `tools/lipsync.py` → `voice_mouth.js` (visemes).

## Code map
- `js/main.js` – renderer, camera helpers, deterministic `renderAt(t)`.
- `js/shots.js` – the shot list (every cut sits in a pause of the narration).
- `js/kitchen.js`, `js/throat.js`, `js/studio.js`, `js/lab.js` – the sets; `js/section.js` – the morphable anatomical cut-away.
- `js/toon3d.js` + `toon.js` – Mauricio and the cast, lip sync, blinks, brows, eye darts, expression track per ElevenLabs tag.
- `js/hud.js` – captions, labels, stamps, timer, poll cards, subscribe button. `tools/sfx.py` – procedural SFX + music bed.
