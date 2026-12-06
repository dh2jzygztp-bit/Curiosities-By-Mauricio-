# He launched a dog into space with no way back

A 65-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, in the "El Comandante" style (see [`el-comandante/README.md`](../el-comandante/README.md)). Mauricio narrates and acts out the story of Laika, the Moscow stray who became the first animal to orbit the Earth in 1957, on a ship built in four weeks with no way home.

**Status: finished.** The video is `out/laika_with_music.mp4`. A render also writes `out/laika.mp4`, the same video without music. That file isn't committed.

## Files

- `video.js`: the video. It has 45 shots, the captions with exact word timings, the music and the transitions.
- `base.js`: shared helpers copied from `yamaguchi/` (2.5D layers, camera, banners, tags, file cards, the `S` shot helpers).
- `chars.js`: the cast for this story and its props:
  - **People:** Khrushchev with medals, scientists, engineers, the scientist's kids, a TV anchor, Oleg Gazenko, Yuri Gagarin, reporters and Muscovites in ushankas. Mauricio's ushanka and space helmet are drawn on his head with `p.over`.
  - **Laika:** side view (trot, wag, sniff, shiver, harness, helmet) and a front face.
  - **Props:** the R-7 rocket, flame and smoke, Sputnik 2, the Earth, the launch button and fist, calendar, clock, paper cards, the newspaper, TV, thermometer, centrifuge, cage, the Vostok capsule, podium, press cameras and the subscribe button.
- `sets.js`: the sets:
  - the launch pad (dawn, night and day)
  - the bunker with a window onto the pad
  - space
  - a snowy Moscow street with onion domes, the Kremlin, a tram and steam from the manholes
  - the training lab
  - Khrushchev's office
  - the workshop
  - the scientist's flat
  - mission control
  - the inside of the capsule
  - the 1998 press room
  - Gagarin's landing field
  - a Moscow rooftop at night
- `shots1.js`, `shots2.js`: the 45 shot templates, timed to the voice.
  - `S.hook` is the first second: Mauricio, dressed as a cosmonaut, slams the LAUNCH button at the pad. Then a crash zoom flies up to Laika in the rocket window as the engines light.
  - The last shot, `lk_loop`, is the moment just before, so the reel loops.
  - Each shot's sound effects are given in seconds from the start of that shot (see `S.T` in `base.js`).
- `voice.mp3`, `voice_env.js`: ElevenLabs take B, with the pauses tightened and sped up 1.07×. There's an extra 0.42 s of silence before "Laika died".
  - `voice_take_a.mp3` and `voice_take_b.mp3` are the untouched takes.
  - To redo the voice from the kit folder, run `python3 tools/tighten.py ../laika/voice_take_b.mp3 ../laika/words_take_b.json ../laika/voice.mp3 --tempo 1.07 --keep "back?=0.24" "right?=0.28" "wrong.=0.34" "home.=0.34" "overheated.=0.62" "hours.=0.42" "twist?=0.36" "death.=0.36" "know.=0.24"`. Then add the silence back at 44.32 s.
- `narration_elevenlabs.txt`, `GUION.md`: the script that was pasted into ElevenLabs, with the emotion tags, and the scene-by-scene plan with the checked facts.
- `words.json`, `captions.txt`, `caps.json`: the word timings of `voice.mp3`, the caption lines, and the captions built by `tools/caps.py`.
- `youtube.txt`: the title, the description for YouTube (with the music credit and 5 hashtags), and the comment to pin.
- `thumbnail.jpg`: the thumbnail (1080×1920), "NO RETURN".
  - It shows Laika as a little cosmonaut, with a tear, in a bright halo. The R-7 blasts away from a big Earth, and the dashed way home is crossed out with a red X. Mauricio, in a cosmonaut helmet, is shocked in front. Deep blue space against orange fire keeps the contrast high.
  - It's drawn by `thumb.js` and set up in `thumbnail.js`.
  - To render it again from the kit folder, run `node tools/stills.js ../laika/thumbnail.js ../laika/out/thumb 0.5`.

## How it's made

- **Hook in the first frame:** the shot is already moving at frame 0. On "He launched", astronaut Mauricio slams LAUNCH. On "a dog", the camera crash-zooms up to Laika in the rocket window. On "into space", the R-7 lifts off.
- **Mauricio** is drawn with `mauricio.js` from the kit, full-body or half-body, never inside a circle. He acts in every scene:
  - a cosmonaut who presses LAUNCH at the pad
  - a shivering passer-by who gives Laika a sausage
  - a lab worker who gets dizzy on the centrifuge
  - a sweating engineer hammering the ship
  - a guest at the scientist's flat
  - the man who takes his hat off when the capsule light goes out
  - a reporter in 1998
  - a fan cheering Gagarin
  - a watcher on the rooftop saying hi to the stars
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes and irises. Depth comes from parallax layers and camera moves.
- **Full, lively sets:** every set has background, middle and foreground layers with motion in them. That means snow, steam, trams, walkers, blinking consoles, smoke, birds and stars.
- **Fast pacing:** 45 shots in 65 s, about one every 1.4 s.
- **Kid-safe:** Laika's death is never shown. The capsule's light goes out, a single piano note plays, and Mauricio takes his hat off.
- **It loops:** no fade at the start or end.
- **The sound:**
  - The music plays from the first frame to the last, with no drop-outs and at its normal speed. It dips gently under the voice, with a slow attack and release so it never pumps.
  - There are only a few soft sound effects (whooshes, pops, stamps, the launch rumble, a piano note). The noisy ones (crowds, wind, alarms, record scratch) were taken out.
  - The loudness is -14 LUFS with one fixed gain, and the true peak is -1.7 dBFS. The start is as clear as the rest, and nothing clips.

## Render

From the kit folder:

```bash
cd ../Mauricio-New-Plantels
```

```bash
node tools/build.js ../laika/video.js
```

To preview in a browser, open `player.html?v=../laika/video.js`.

## Credits

Music: "Investigations" by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

This credit is already in `youtube.txt`. Keep it in the description when you upload.
