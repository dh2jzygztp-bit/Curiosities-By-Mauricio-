# The Great Emu War (1932)

A short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit. In 1932 Australia sent soldiers with machine guns against about 20,000 emus, and the emus won.

**Status: script ready, voiceover still needed.** The shots and timings in `video.js` are the same as the kit's showreel (`../Mauricio-New-Plantels/out/showreel.mp4`), without the "TEMPLATE" labels. Until there is a voice, captions come from each shot's `say` text.

## Files

- `video.js`: the video (15 shots, about 44 s).
- `narration.txt`: the lines to record, one per shot.

## Finish it

1. Record `narration.txt` in ElevenLabs and save it here as `voice.mp3`.
2. From the kit folder, make the mouth envelope and get the phrase timings:
   ```bash
   cd ../Mauricio-New-Plantels
   ```
   ```bash
   python3 tools/voice.py ../emu-war/voice.mp3 ../emu-war/voice_env.js
   ```
3. In `video.js`, uncomment `voice`, `env` and `captions`, and paste in the printed `captions:` list. Add the words, using `*stars*` for red keywords. Then change the shot `dur` values so each shot starts on its phrase.
4. Preview: open `player.html?v=../emu-war/video.js`.
5. Render to `out/emu-war.mp4`:
   ```bash
   node tools/build.js ../emu-war/video.js
   ```
