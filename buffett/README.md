# You Are Warren Buffett (1930–2026)

A ~51 s short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, told in the second person: it opens with "You are Warren Buffett" and puts the viewer in his shoes until the end.

**Status: script ready, voiceover still needed.** Until there is a voice, captions come from each shot's `say` text.

Facts used (Buffett died 1 Dec 2026 at 96, announced by Berkshire Hathaway; Bloomberg put his fortune at about $158B): born 1930 in Omaha, first stock at 11, took control of Berkshire Hathaway in 1965, same house since 1958, about 99% of his wealth after age 50, Giving Pledge, stepped down as CEO at the end of 2025 (Greg Abel). Re-check the numbers before publishing.

## Files
- `video.js`: the video (15 shots, about 51.6 s).
- `narration.txt`: the lines to record, one per shot.

## Finish it
Same steps as `../emu-war/README.md`: record `narration.txt` as `voice.mp3`, run `tools/voice.py` from the kit folder, paste the captions and adjust shot durations, then
```bash
node tools/build.js ../buffett/video.js
```
