# Music library (Kevin MacLeod, CC BY 4.0)

These are the only music tracks the videos use. They're all by Kevin MacLeod from incompetech.com, under Creative Commons Attribution 4.0. Any video that uses one must put its credit in the YouTube description.

| File | Track | Length | Mood | Used in |
|---|---|---|---|---|
| `run-amok.mp3` | Run Amok | 1:47 | frantic, comic chase | `no-pain` |
| `sneaky-snitch.mp3` | Sneaky Snitch | 2:17 | sneaky, playful plucked strings | `goldfish`, `hummingbird`, `caracoles` |
| `investigations.mp3` | Investigations | 1:34 | curious, quirky mystery | `yamaguchi` |
| `scheming-weasel-faster.mp3` | Scheming Weasel (faster version) | 1:29 | sneaky, comic villain | |
| `monkeys-spinning-monkeys.mp3` | Monkeys Spinning Monkeys | 2:05 | silly, bouncy, happy | |
| `fluffing-a-duck.mp3` | Fluffing a Duck | 1:07 | goofy, comic | |
| `hyperfun.mp3` | Hyperfun | 3:53 | upbeat, energetic | |
| `pixel-peeker-polka-faster.mp3` | Pixel Peeker Polka (faster) | 3:22 | fast, quirky polka | |

## Use one in a video

In `video.js` (paths are relative to the video's folder):

```js
music: {src:'../Mauricio-New-Plantels/music/sneaky-snitch.mp3', start:0, vol:.2, tempo:1.08, duck:.5,
        cuts:[[8.1, 8.8]]},   // optional: the song drops out on big story beats
```

`build.js` mixes it under the voice and writes `out/NAME_with_music.mp4`. See the "Video-wide options" section of the kit README.

## Credit to paste in the description

Change the track name to the one you used:

```
Music: "Sneaky Snitch" by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/
```
