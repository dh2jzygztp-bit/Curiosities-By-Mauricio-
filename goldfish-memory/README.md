# Why Can Goldfish REMEMBER You for Months?

A short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, the sequel to *Why Do Goldfish Get HUGE in Lakes?* (the channel's best video). A boy taps on his goldfish's glass every morning, sure it forgets him in three seconds. Mauricio is in the story as a character (full body in `scene`, `narrator:false`, never the corner badge) and tells it in first person: a calm voice, but at the fast pace of the goldfish short (about 3 words a second, short sentences).

**Status: rendered.** `out/goldfish-memory.mp4` (1080×1920, 30 fps, 51.8 s, voice + sound effects, no music). Rebuild from the kit folder with `node tools/build.js ../goldfish-memory/video.js`.

## Files

- `video.js`: the 33 shots, cut on the real phrase timings of `voice.mp3`, with the captions.
- `voice.mp3`: the voiceover (see *Voice take* below). `voice_env.js`: Mauricio's mouth envelope, from `tools/voice.py`.
- `out/goldfish-memory.mp4`: the finished short.
- `narration.txt`: the script with ElevenLabs voice tags, ready to paste. Tags used: `[curious]` `[calm]` `[upbeat]` `[surprised]` `[pause]`. No `[energetic]`, no whispers. Numbers are written as words. Only four `[pause]` tags: after "Wrong.", before "But there is a problem", before the twist "And it remembered who did it." and before the final twist ("Two weeks later"). The second "Every single morning." sits on its own line so the voice lands it as a punch. No ellipses either, since ElevenLabs reads them as pauses and too many make the voice choppy.

## Voice take

Two ElevenLabs takes (Adam, Radio Announcer) came back at about 62 s each, over the 45–55 s target. Both were clean (no clipping, peaks about −1.4 dB). Take `…05_32_48_Adam_-_Radio_Announcer_pvc_s50_sim75_v4.mp3` was chosen because "Tap, tap, tap." is one clean phrase (the other take splits it), there is a real pause after "Wrong.", and the phrases are separated more clearly. It was trimmed by 0.10 s at the start and sped up 1.2× with formant-preserving time-stretch (`rubberband`), so the voice keeps its pitch:

```bash
ffmpeg -ss 0.10 -i take.mp3 -af "rubberband=tempo=1.2:pitchq=quality:formant=preserved,afade=t=out:st=51.45:d=0.12" -ar 44100 -ac 1 -b:a 192k voice.mp3
```

Result: 51.77 s, speech starts at 0.03 s, peak −2.0 dBFS.

## Real timings (from `voice.mp3`)

| time | beat | line |
|---|---|---|
| 0.03 | Hook (punch zooms on the finger hitting the glass at 0.0 and 0.62; tap hits at 1.49, 1.67, 1.85) | He tapped on the glass. Tap, tap, tap. Every single morning. |
| 4.03 | The myth, in the boy's words | "Relax, it forgets me in three seconds." |
| 6.49 / 7.47 | False happy ending, then WRONG! | Harmless, right? Wrong. |
| 8.57 | Open loop: Mauricio comes over, the fish shoots behind the castle (12.46) | One day, I came over for breakfast… Hiding. From him. |
| **15.63** | **Problem 1** (hit on "problem" at 16.38) | But there is a problem. Goldfish don't forget in three seconds. They remember for months… lever for food, only at the hour it worked. |
| 24.90 | Weirdest fact (hit on "drive" at 26.89) | In Israel, they even taught goldfish to drive. A fish tank on wheels! |
| **29.10** | **Problem 2** (hit on "problem" at 30.02) | But there is another problem. Water carries sound better than air… banging on your bedroom wall (bangs at 34.59, 35.15, 35.85). Every single morning. |
| 38.30 | The twist (hit on "remembered" at 38.82) | And it remembered who did it. |
| **39.97** | **Resolution** (STOP! at 40.80) | So I told him: stop tapping. Feed it instead. Same time, every morning. Two weeks later… Not hiding. Waiting for him (hit at 48.93). |
| 50.03–51.77 | Question for the comments | What does your fish remember about you? |

## Shots

1. 0.00 Extreme close-up, side cut-away of the tank: the boy's finger smacks the glass, the fish flinches, sound rings run through the water. Frame 0 is already mid-impact (no fade-in); punch zoom + shake + glass knock on each tap.
2. 1.40 Reveal: the boy in pajamas tapping the tank on his dresser; a punch on each "tap".
3. 2.42 The calendar tears off a day on every tap.
4. 3.92 The boy says it to camera; a 0:03 stopwatch pops on "three seconds".
5. 6.38 Mauricio (full body, in the room) shrugs: "Harmless, right?"
6. 7.40 Flash: the fish glares at us, WRONG! stamp.
7. 8.48 Mauricio walks into the kitchen at breakfast.
8. 10.48 The boy walks up to the tank; the fish sees him.
9. 12.15 ZIP: the fish darts behind its castle.
10. 13.70 Only its trembling eye peeks out.
11. 14.50 The boy at the glass, innocent; an arrow points at him.
12. 15.52 PROBLEM: Mauricio panics on the alarm background.
13. 17.22 The 0:03 stopwatch gets crossed out.
14. 19.30 The fish remembers the boy's face while the months fly off the calendar: MONTHS!
15. 20.80 Lab tank: the fish pushes a lever, pellets drop.
16. 23.36 DING at 8:00: push, food.
17. 24.80 ISRAEL: the fish-driven tank on wheels rolls onto the target.
18. 27.40 Close-up of the car racing past.
19. 29.00 ANOTHER PROBLEM: Mauricio screams.
20. 30.72 Split screen: the same tap makes weak rings in air and huge rings in water.
21. 32.72 The finger winds up and taps again (from the fish's side).
22. 33.76 The fish in its little bed; the wall shakes: BANG, BANG, BANG.
23. 36.56 No sleep: bags under its eyes, days tearing off, more bangs.
24. 38.20 The glare and a WANTED: THE TAPPER poster.
25. 39.88 Mauricio talks to the boy.
26. 40.70 STOP!
27. 41.82 The boy sprinkles flakes; the fish rushes up.
28. 42.90 DING at 8:00 and a tick on every day.
29. 44.62 2 WEEKS LATER: the boy walks in with the food.
30. 46.30 The fish swims straight to the front glass.
31. 47.96 The castle is empty.
32. 48.84 Face to face through the glass: hearts.
33. 49.94 Mauricio asks you the question.
