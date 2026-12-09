# Why Can Goldfish REMEMBER You for Months?

A short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, the sequel to *Why Do Goldfish Get HUGE in Lakes?* (the channel's best video). A boy taps on his goldfish's glass every morning, sure it forgets him in three seconds. Mauricio is in the story as a character (full body in `scene`, `narrator:false`, never the corner badge) and tells it in first person: a calm voice, but at the fast pace of the goldfish short (about 3 words a second, short sentences).

**Status: rendered.** `out/goldfish-memory.mp4` (1080×1920, 30 fps, 49.5 s, voice + sound effects, no music). It loops: the last 0.3 s replay the finger's run-up to the first tap, so the last frame is the same picture as frame 0 (no fade at either end). Rebuild from the kit folder with `node tools/build.js ../goldfish-memory/video.js`.

## Files

- `video.js`: the 33 shots, cut on the real phrase timings of `voice.mp3`, with the captions.
- `voice.mp3`: the voiceover (see *Voice take* below). `voice_env.js`: Mauricio's mouth envelope, from `tools/voice.py`.
- `out/goldfish-memory.mp4`: the finished short.
- `narration.txt`: the script with ElevenLabs voice tags, ready to paste. Tags used: `[curious]` `[calm]` `[upbeat]` `[surprised]` `[pause]`. No `[energetic]`, no whispers. Numbers are written as words. Only four `[pause]` tags: after "Wrong.", before "But there is a problem", before the twist "And it remembered who did it." and before the final twist ("Two weeks later"). The second "Every single morning." sits on its own line so the voice lands it as a punch. No ellipses either, since ElevenLabs reads them as pauses and too many make the voice choppy.

## Voice take

Two ElevenLabs takes (Adam, Radio Announcer) came back at about 62 s each, over the 45–55 s target. Both were clean (no clipping, peaks about −1.4 dB). Take `…05_32_48_Adam_-_Radio_Announcer_pvc_s50_sim75_v4.mp3` was chosen because "Tap, tap, tap." is one clean phrase (the other take splits it), there is a real pause after "Wrong.", and the phrases are separated more clearly.

It was trimmed by 0.10 s at the start and sped up **1.25×** in one pass with formant-preserving time-stretch (`rubberband`), so the voice keeps its pitch:

```bash
ffmpeg -ss 0.10 -i take.mp3 -af "rubberband=tempo=1.25:pitchq=quality:formant=preserved" -ar 44100 -ac 1 st.wav
```

Then, to reach "Wrong." sooner, every silence longer than 0.25 s that starts in the first 8 s was cut down to 0.25 s (the middle of the silence is removed, with 12 ms crossfades). Five silences were shortened, 0.58 s in all. Pauses after 8 s are untouched. The file ends with a 0.12 s fade-out and is encoded at 192 kb/s.

Result: 49.09 s, 162 words, 3.30 words a second (a natural pace; the limit is 3.3). "Wrong." starts at 6.82 s, "Goldfish don't forget" at 16.05 s. Mauricio's mouth envelope was rebuilt with `python3 tools/voice.py ../goldfish-memory/voice.mp3 ../goldfish-memory/voice_env.js`.

## Real timings (from `voice.mp3`)

| time | beat | line |
|---|---|---|
| 0.03 | Hook (punch zooms on the finger hitting the glass at 0.0 and 0.60; tap hits at 1.33, 1.51, 1.68) | He tapped on the glass. Tap, tap, tap. Every single morning. |
| 3.57 | The myth, in the boy's words | "Relax, it forgets me in three seconds." |
| 5.93 / 6.82 | False happy ending, then WRONG! | Harmless, right? Wrong. |
| 7.64 | Open loop: Mauricio comes over, the fish shoots behind the castle (11.38) | One day, I came over for breakfast… Hiding. From him. |
| **14.42** | **Problem 1** (hit on "problem" at 15.14; "Goldfish don't forget" at 16.05) | But there is a problem. Goldfish don't forget in three seconds. They remember for months… lever for food, only at the hour it worked. |
| 23.32 | Weirdest fact (hit on "drive" at 25.23) | In Israel, they even taught goldfish to drive. A fish tank on wheels! |
| **27.35** | **Problem 2** (hit on "problem" at 28.23) | But there is another problem. Water carries sound better than air… banging on your bedroom wall (bangs at 32.62, 33.16, 33.83). Every single morning. |
| 36.18 | The twist (hit on "remembered" at 36.68) | And it remembered who did it. |
| **37.79** | **Resolution** (STOP! at 38.58) | So I told him: stop tapping. Feed it instead. Same time, every morning. Two weeks later… Not hiding. Waiting for him (hit at 46.39). |
| 47.45–48.88 | Question for the comments | What does your fish remember about you? |
| 49.17–49.47 | Loop | The finger flies back in and hits the glass: the last frame is frame 0. |

## Captions

Every caption sits on the same line, `captionStyle:{y:1560}`, at the default size (no per-shot `capY`). Three fish were lifted so the line stays clear of them (the water half of shot 20, shots 14 and 24). The line still crosses the fish's lower body or fins in shots 17 (the fish in the parked car), 22–23 (the fish in bed, on the blanket edge) and 24 (belly and fin, under the glare); no face is covered.

## Shots

1. 0.00 Extreme close-up, side cut-away of the tank: the boy's finger smacks the glass, the fish flinches, sound rings run through the water. Frame 0 is already mid-impact (no fade-in); punch zoom + shake + glass knock on each tap.
2. 1.25 Reveal: the boy in pajamas tapping the tank on his dresser; a punch on each "tap".
3. 2.08 The calendar tears off a day on every tap.
4. 3.47 The boy says it to camera; a 0:03 stopwatch pops on "three seconds".
5. 5.83 Mauricio (full body, in the room) shrugs: "Harmless, right?"
6. 6.75 Flash: the fish glares at us, WRONG! stamp.
7. 7.56 Mauricio walks into the kitchen at breakfast.
8. 9.48 The boy walks up to the tank; the fish sees him.
9. 11.08 ZIP: the fish darts behind its castle.
10. 12.57 Only its trembling eye peeks out.
11. 13.34 The boy at the glass, innocent; an arrow points at him.
12. 14.31 PROBLEM: Mauricio panics on the alarm background.
13. 15.95 The 0:03 stopwatch gets crossed out.
14. 17.94 The fish remembers the boy's face while the months fly off the calendar: MONTHS!
15. 19.38 Lab tank: the fish pushes a lever, pellets drop.
16. 21.84 DING at 8:00: push, food.
17. 23.22 ISRAEL: the fish-driven tank on wheels rolls onto the target.
18. 25.72 Close-up of the car racing past.
19. 27.26 ANOTHER PROBLEM: Mauricio screams.
20. 28.91 Split screen: the same tap makes weak rings in air and huge rings in water.
21. 30.83 The finger winds up and taps again (from the fish's side).
22. 31.83 The fish in its little bed; the wall shakes: BANG, BANG, BANG.
23. 34.51 No sleep: bags under its eyes, days tearing off, more bangs.
24. 36.09 The glare and a WANTED: THE TAPPER poster.
25. 37.70 Mauricio talks to the boy.
26. 38.49 STOP!
27. 39.56 The boy sprinkles flakes; the fish rushes up.
28. 40.60 DING at 8:00 and a tick on every day.
29. 42.25 2 WEEKS LATER: the boy walks in with the food.
30. 43.86 The fish swims straight to the front glass.
31. 45.46 The castle is empty.
32. 46.30 Face to face through the glass: hearts.
33. 47.36 Mauricio asks you the question, then (49.17) the loop: the finger's run-up to the first tap, ending on frame 0.
