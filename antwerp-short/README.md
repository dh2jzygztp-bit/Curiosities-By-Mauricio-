# The Thieves Who Beat 10 Layers of Security… and Lost to a Sandwich

YouTube Short (1080×1920, 30 fps, ~73 s) about the 2003 Antwerp Diamond Centre heist. Mauricio narrates
*from inside the story*, as in the Wilhelm Gustloff short: he walks, points, reacts and talks with lip sync in every shot
(on the street, in the vault, inside the getaway car and in the forest), not in a corner badge.
It uses 2D toon characters inside 3D sets, with no blur anywhere. The pacing follows the reels from
@RicksClips3000:
- a hook with sound and image in the first 3 seconds;
- one-word captions in the centre of the frame;
- big titles and stamps;
- many camera moves, orbits and rolls;
- a closing question for the viewer.

**Final video:** `out/antwerp_heist_short.mp4`

## Structure
| File | Contents |
|---|---|
| `engine.js` | Perspective camera (lookAt, orbit, roll, zoom), near-plane clipping, shaded meshes, billboards and a painter's queue |
| `common.js` | Text, stamps, easing, shake, glow |
| `toon.js`, `chars.js` | Toon characters and the cast: Notarbartolo, the four thieves in beanies, guards, the farmer, the police officer and pedestrians. Nobody is bald. |
| `kit.js` | Props: trees, bushes, ferns, cars, bags, diamonds, gold, light pools, light shafts and light cones |
| `street.js` | Antwerp street by day and by night: stepped gables, shops, the Diamond Centre, tram, pedestrians, pigeons and the cathedral |
| `rooms.js` | Lobby, office, vault antechamber (round door, sensors, lasers), vault with safe-deposit boxes, prison cell |
| `outdoor.js` | E19 motorway at dawn, and the forest with the trash bags |
| `scenes2d.js` | 2D inserts: sandwich macro (hook and evidence), building cross-section, close-up wink, calendar |
| `index.html` | The 28 shots, the timeline, Mauricio inside every scene (`mau()`), captions and titles. `window.renderAt(t)` is deterministic. |
| `tools/env.py` | Builds `voice_env.js` (lip sync) and `caps.js` (captions) from `voice.mp3` and `tools/words.json` |
| `tools/sfx.py` | Procedural sound design (numpy) mixed under the voice |
| `tools/render.js`, `build.sh` | Parallel render and final mix (loudnorm −14 LUFS) |

## Build
```bash
bash build.sh
```

## Preview
Open `index.html` in a browser and click to play it with the audio. Add `?t=12.5` to the URL to see a single frame.
