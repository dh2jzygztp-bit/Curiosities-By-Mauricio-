# Why Can Goldfish REMEMBER You for Months?

A short made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit, the sequel to *Why Do Goldfish Get HUGE in Lakes?* (the channel's best video). A boy taps on his goldfish's glass every morning, sure it forgets him in three seconds. Mauricio is in the story as a character (full body in `scene`, `narrator:false`, never the corner badge) and tells it in first person: a calm voice, but at the fast pace of the goldfish short (about 3 words a second, short sentences).

**Status: script ready, voiceover still needed.** `video.js` comes next.

## Files

- `narration.txt`: the script with ElevenLabs voice tags, ready to paste. Tags used: `[curious]` `[calm]` `[upbeat]` `[surprised]` `[pause]`. No `[energetic]`, no whispers. Numbers are written as words. Only four `[pause]` tags: after "Wrong.", before "But there is a problem", before the twist "And it remembered who did it." and before the final twist ("Two weeks later"). The second "Every single morning." sits on its own line so the voice lands it as a punch. No ellipses either, since ElevenLabs reads them as pauses and too many make the voice choppy.

## Timing (162 words, about 53 s at the goldfish short's pace)

The goldfish short reads 165 words in about 54 s (3.06 words a second, 7 words a sentence). This script is paced the same way.

| time | beat | line |
|---|---|---|
| 0:00 | Hook: zoom on the boy's finger tapping the glass | He tapped on the glass. Tap, tap, tap. Every single morning. |
| 0:04 | The myth, in his words | "Relax, it forgets me in three seconds." |
| 0:06 | False happy ending, then the reversal | Harmless, right? Wrong. |
| 0:08 | Open loop: Mauricio comes over, the fish hides from the boy | One day, I came over for breakfast… Hiding. From him. |
| **0:15** | **Problem 1** | But there is a problem. Goldfish don't forget in three seconds… a lever for food, only at the hour it worked. |
| 0:25 | Weirdest fact, placed where the goldfish short lost viewers | In Israel, they even taught goldfish to drive. A fish tank on wheels! |
| **0:29** | **Problem 2** | But there is another problem. Water carries sound… someone banging on your bedroom wall. |
| 0:37 | Answers the open loop | And it remembered who did it. |
| **0:40** | **Resolution** | So I told him: stop tapping. Feed it instead… the fish swam straight to the glass. Not hiding. Waiting for him. |
| 0:51 | Question for the comments (loops back to the tap) | What does your fish remember about you? |

These times are estimates at the goldfish short's speed. The shots will be cut to the real phrase timings from `voice.mp3`. If the audio runs over 55 s, raise the speed a little in ElevenLabs instead of cutting lines.

## Shot plan for `video.js`

1. Extreme close-up: the finger taps the glass three times (`hits` on each tap), the fish's eye flinches.
2. The boy in pajamas taps again while a calendar flips the mornings.
3. The boy grins in a "3 SECONDS" bubble.
4. Mauricio (full body) shrugs: "Harmless, right?"
5. `nope` with a WRONG! stamp.
6. Kitchen: Mauricio at breakfast; the boy walks to the tank and the fish shoots behind its castle.
7. Problem 1: Mauricio *uhoh*, word PROBLEM.
8. `versus`: 3 SECONDS against MONTHS.
9. The goldfish pushes a lever under a clock, and a pellet drops.
10. The fish drives a tank on wheels across the floor (big `hits` moment).
11. Problem 2: Mauricio *ohno*, word ANOTHER PROBLEM.
12. Sound waves ripple through the water. The fish is in bed, the wall shakes: BANG, BANG.
13. The fish glares at the boy with menacing symbols.
14. Mauricio tells the boy to stop. The boy feeds the fish under a clock.
15. Two weeks later: the boy walks in, the fish swims to the glass, a heart pops up.
16. `outro`: "What does your fish remember about you?"

New things the kit needs: a boy character in `cast.js`, and goldfish, fish tank, lever and wheeled-tank props.
