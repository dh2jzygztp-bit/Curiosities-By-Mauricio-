# Orca vs Great White (Farallon Islands, 1997)

A 49.7 s short made with [Mauricio New Plantels](../Mauricio-New-Plantels/) and its sea pack (`sea.js`). On October 4, 1997, off San Francisco, whale-watchers saw a female orca ram a great white, flip it upside down and eat only its liver. After that, the great whites left the islands for the rest of the season.

Mauricio narrates and is in the story. He is on the whale-watching boat, bets his sandwich on the shark, drops it and gets grossed out by the liver.

## Files

- `video.js`: the 29 shots. Each one is a `custom` shot drawn with `SEA.*` (orca, shark, sets) and Mauricio's bust rig.
- `voice.mp3`: ElevenLabs take A (Adam, radio announcer). Long pauses were shortened with crossfades and the take was sped up 5% to 49.7 s.
- `voice_env.js`: mouth envelope from `tools/voice.py`.
- `music.mp3`: 51 s cut of "Volatile Reaction" by Kevin MacLeod, starting at 0:10.5. The cut is placed so the track's big hit lands on "She doesn't wait".
- `out/orca-vs-shark_with_music.mp4`: **the video to upload** (voice + SFX + music). The build also writes `out/orca-vs-shark.mp4` without music; that file is not committed.

## Rebuild

```bash
cd ../Mauricio-New-Plantels
```
```bash
node tools/build.js ../orca-vs-shark/video.js --music ../orca-vs-shark/music.mp3 --music-start 0 --music-vol 0.22
```

## Music credit (required: put it in the video description)

```
Music: "Volatile Reaction" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/
```
