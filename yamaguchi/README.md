# What if you survived two atomic bombs?

A 71-second vertical short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, in the "El Comandante" style (see [`el-comandante/README.md`](../el-comandante/README.md)). Mauricio narrates and acts out the story of Tsutomu Yamaguchi, the engineer who was in Hiroshima on August 6, 1945, went home to Nagasaki, and was three kilometers from the second bomb too. He lived to 93.

**Status: finished.** The video is `out/yamaguchi_with_music.mp4`. A render also writes `out/yamaguchi.mp4`, the same video without music. That file isn't committed.

## Files

- `video.js`: the video. It has 52 shots, the captions with exact word timings, the music and the transitions.
- `base.js`: shared helpers copied from `no-pain/` (2.5D layers, camera, banners, tags, the `S` shot helpers).
- `chars.js`: the cast for this story (Yamaguchi young, bandaged and old; the boss; office workers; townspeople) and the props: tea cup, splash, mushroom cloud, clock, calendar, ruler, B-29, dust wall, cranes, portrait.
- `sets.js`: the sets: Nagasaki office (window, desks, fans, coworkers, shipyard outside), Hiroshima street, sky, night train, rails, peace hall, paper backdrop, Mauricio's lab.
- `hook.js`: the opening and the ending. A bomb breaks out of the clouds (low angle), a giant cartoon fireball goes off over the rooftops, Yamaguchi bursts out of the dust alive, then the camera tilts up to a second, bigger bomb. The last shot ("Now you know!") is under the same sky and runs straight into frame 1.
- `shots1.js`, `shots2.js`: the other shot templates, timed to the voice. `S.spill` is the moment the window turns white in Nagasaki and Yamaguchi pours his tea down his shirt.
- `voice.mp3`, `voice_env.js`: ElevenLabs take B, with the pauses tightened and sped up 1.07×. `voice_take_b.mp3` is the untouched take. To redo it from the kit folder, run `python3 tools/tighten.py ../yamaguchi/voice_take_b.mp3 ../yamaguchi/words_take_b.json ../yamaguchi/voice.mp3 --tempo 1.07 --keep "hit?=0.22" "right?=0.30" "wrong.=0.32" "nagasaki.=0.42" "then,=0.55" "survived.=0.50" "him.=0.35" "pop!=0.22" "crazy!=0.30"`.
- `narration_elevenlabs.txt`: the script that was pasted into ElevenLabs, with the emotion tags.
- `words.json`, `captions.txt`, `caps.json`: the word timings of `voice.mp3` (with hand fixes for names and "POP!"), the caption lines, and the captions built by `tools/caps.py`.
- `youtube.txt`: the title and description for YouTube, with the music credit and 5 hashtags.
- `thumbnail.jpg`: the thumbnail (1080×1920), "BOMBED TWICE". It uses orange-and-blue contrast so it stands out in the Shorts feed: a deep blue sky with light rays, two glowing orange mushroom clouds, Yamaguchi bandaged and cheering in a bright halo with a red arrow pointing at him, and Mauricio shocked in front. It's drawn by `thumb.js` and set up in `thumbnail.js`. To render it again from the kit folder, run `node tools/stills.js ../yamaguchi/thumbnail.js ../yamaguchi/out/thumb 0.5`.

## How it's made

- **Hook in the first frame:** frame 1 already shows a bomb breaking out of the clouds over Yamaguchi and Mauricio. In under 3 seconds it explodes over the city and Yamaguchi climbs out of the dust alive. At "a second one" the camera tilts up to a second, bigger bomb.
- **Mauricio** is drawn with `mauricio.js` from the kit, full-body or half-body, never inside a circle. He walks with Yamaguchi in Hiroshima, explains the blast and the eardrums in his lab, rides the train and is in the office when the second flash comes.
- **No blur anywhere** (`noBlur: true`). Shots change with cuts, whips, flashes and irises. Depth comes from parallax layers and camera moves.
- **Fast pacing:** 54 shots in 71 s, about one every 1.3 s.
- **Kid-safe:** no blood and no deaths on screen. The injuries are bandages, and the blast is a cartoon "wall of air".
- **It loops:** no fade at the start or end. The last shot ("Now you know!") is the same low-angle sky, and the bomb comes out of the clouds again, so it runs straight into frame 1.
- **Clean sound at the start:** the first 3 seconds have only one low boom under the voice. Sound cues in `shots*.js` and `hook.js` are in seconds from the start of their shot.
- **The music** is sped up to 1.08× and ducked under the voice. It stops on five beats: "Wrong.", the Hiroshima flash, "Home was Nagasaki.", the second flash, and "Him."
- **New sound effects** in `tools/mix.py`: `splash` (the tea) and `ring` (the ear ringing after the blast).

## Render

From the kit folder:

```bash
cd ../Mauricio-New-Plantels
```

```bash
node tools/build.js ../yamaguchi/video.js
```

To preview in a browser, open `player.html?v=../yamaguchi/video.js`.

## Credits

Music: "Investigations" by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/

This credit is already in `youtube.txt`. Keep it in the description when you upload.
