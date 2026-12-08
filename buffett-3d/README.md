# You Are Warren Buffett (3D, Rick style)

A 52.8 s short in the 3D "Rick" style: flat 2D billboard characters inside real Three.js worlds, with a camera that is always moving and 1–3-word captions. It is the same look as `tortuga-estanque-v2`.

- **Only Buffett is on screen.** He appears at 6, 8, 11, 14, 35, 45 → 62, 55, 66, 70, 80, 88, 90, 95 and 96, drawn with `../Mauricio-New-Plantels/buffett.js`.
- **The worlds are made just for him.** They come from the new `life` template, `../Mauricio-New-Plantels/life.js`: Omaha street, ticker room, textile mill, money vault, diner, snowy hill, globe, boardroom, museum and stage.
- **It is told in the second person**, from "You are Warren Buffett" to "What will you be remembered for?".

**Status: video rendered with sound effects; the voiceover is still needed.** Shot times are estimated for a voice at about 2.4 words per second.

## Shots
| # | time | line | world |
|---|---|---|---|
| 1 | 0.0 | You are Warren Buffett. It's 1930. | stage: push-in, money raining, the screen flips to 1930 and he de-ages from 66 to 8 (hook, no fade) |
| 2 | 3.2 | You are born in Omaha, Nebraska. | sepia street, crane down to the kid (6) |
| 3 | 6.0 | At eleven, you buy your first stock. | ticker room: CITIES SERVICE $38, stock certificate |
| 4 | 8.9 | You deliver newspapers and save every dollar. | dawn, paperboy (14) on a bike, coins |
| 5 | 12.1 | In 1965 you take over a dying textile mill: Berkshire Hathaway. | mill at dusk, crane up to the sign |
| 6 | 16.6 | And it makes you billions. | REVEAL: vault, coin mountains, BILLIONS |
| 7 | 19.0 | 99% of your wealth comes after you turn 50. | stage with 3D bars by age |
| 8 | 22.6 | Your secret? Patience… hold forever. | snowy hill, the $ snowball grows while he ages from 45 to 62 |
| 9–10 | 27.0 | A mansion? **Nope.** | mansion, then a hard cut to a dark red shot with the giant word |
| 11 | 29.6 | The same house since 1958. | his modest house |
| 12 | 32.3 | Breakfast? A three-dollar McDonald's. | diner (menu without logos) |
| 13 | 35.0 | And you promise to give away almost everything. | globe, hearts and coins |
| 14 | 38.0 | At the end of 2025, you hand Berkshire to Greg Abel. | boardroom, he tosses the keys out of frame |
| 15 | 41.6 | On December 1st, 2026, you pass away at 96. | sunset at his house; he waves and fades |
| 16 | 45.6 | The Oracle of Omaha. Worth 158 billion dollars. | museum of his portraits; the kid looks up; $158 BILLION |
| 17 | 49.0 | Rich is a number. What will you be remembered for? | back on the stage; the last frame is frame 0, so the video loops |

## Files
- `video.js`: the video.
- `narration.txt`: the lines to record.
- `out/buffett-3d.mp4`: the render, with sound effects and no voice.

## Finish it
1. Record `narration.txt` (for example with ElevenLabs) and save it as `voice.mp3` in this folder.
2. From `../Mauricio-New-Plantels`, run `tools/align.py` and then `tools/caps.py` to get the word times and captions. Paste the captions into `video.js` and move the cut times in `A` so that each cut lands about 0.08 s before the first word of its line.
3. Uncomment `voice` and `env` in `video.js`, then run:
```bash
cd ../Mauricio-New-Plantels && node tools/review.js ../buffett-3d/video.js out/rev && node tools/qa.js ../buffett-3d/video.js 0.2
```
```bash
cd ../Mauricio-New-Plantels && node tools/build.js ../buffett-3d/video.js --workers 4
```

The facts are the same as in `../buffett/README.md`. Check the numbers again before publishing.
