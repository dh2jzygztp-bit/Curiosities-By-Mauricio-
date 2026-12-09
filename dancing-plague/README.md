# The Dancing Plague (Strasbourg, 1518)

A short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit. In July 1518 a woman started dancing in a street in Strasbourg and could not stop. Within weeks hundreds joined, and the city's cure was… more dancing.

**Status: finished.** `out/dancing-plague.mp4` (1080×1920, 30 fps, 45.8 s, voice + sound effects, no music).

## Files

- `video.js`: the video, 27 shots. Every cut, punch hit and caption word sits on a word of the voice (the times in the file are the voice's own).
  It opens mid-punch on the full crowd ("400 COULDN'T STOP DANCING"), then zoom-cuts to the one woman. Shots change with zoom cuts (no whips, no black bars). The last shot pulls back out to the same crowd, set and camera move as frame 0, so the end loops into the start.
- `narration.txt`: the script as recorded (the `[tags]` are ElevenLabs directions, not spoken).
- `voice.mp3`: the voiceover. `voice_env.js`: its loudness, for Mauricio's mouth.
- `publish.md`: titles, description and the facts to keep careful.
- `thumbnail.jpg` (1080×1920 Shorts cover) and `thumbnail_16x9.jpg` (1280×720): "CAN'T STOP" over Troffea dancing in red shoes on the torch-lit night square. Drawn with the kit by `thumbnail.js` (`node ../dancing-plague/thumbnail.js` from the kit folder).

The townsfolk (Troffea, the musicians, the mayor and council, the doctor, the crowds) are in the kit's `cast.js`; the street, the council hall and the road to the shrine are the kit's `sets.js`.

## Re-render

```bash
cd ../Mauricio-New-Plantels
```
```bash
node tools/build.js ../dancing-plague/video.js
```

Word timings came from `python3 tools/align.py ../dancing-plague/voice.mp3 ../dancing-plague/narration.txt`.
