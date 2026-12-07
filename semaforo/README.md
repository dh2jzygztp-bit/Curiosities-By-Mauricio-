# Why are traffic lights red, yellow and green?

An 89.5 s vertical short (1080×1920, 30 fps) made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit. Mauricio narrates from inside each scene. The structure follows the reference video: a question hook, a headline at the top with coloured keywords, typewriter data labels and one diorama-style world with camera moves.

## Files

- `video.js`: the 27 shots. Every time is absolute (seconds in `voice.mp3`), word-synced to the voice: cuts, punch zooms, shakes, headlines, labels and sound effects.
- `shots.js`: the 27 scene templates (`sf_*`), drawn in 2.5D parallax layers.
- `people.js`: the cast. The 1868 London policeman, engineer John Peake Knight, Detroit officer William Potts, black carriage horses, the red-eyed crow, the hansom cab, and Mauricio with soot and smoking (but intact) hair.
- `props.js`: the 1868 gas signal and its cross-section, railway signals and lanterns, a steam locomotive, 1914 and 1920 signals, cars, an amber bulb, the modern traffic light, Big Ben, Victorian streets, a calendar and speed signs.
- `world.js`: the camera and parallax, the headline and label overlays, the explosion, fog and gas.
- `voice.mp3`: the ElevenLabs take (Adam, second take, the one without clicks). `voice_env.js` is Mauricio's mouth envelope.
- `music.mp3`: the background song.
- `narration.txt` / `narration_es.txt` / `guion.md`: the script.

## Render

```bash
cd ../Mauricio-New-Plantels
```
```bash
node tools/build.js ../semaforo/video.js --music ../semaforo/music.mp3 --music-vol 0.2
```

This writes `out/semaforo.mp4` (voice + SFX) and `out/semaforo_with_music.mp4` (with the song ducked under the voice).
