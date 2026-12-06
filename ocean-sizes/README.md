# Ocean sizes: from a 1.5 cm seahorse to the blue whale

A 2D vertical short of **48–55 s** made with the [Mauricio New Plantels](../Mauricio-New-Plantels/) kit and the rules in [`../el-comandante/formula-goldfish.md`](../el-comandante/formula-goldfish.md). Mauricio is a **scuba diver inside the story**, never in a circle. He goes deeper and deeper and meets six creatures, each one bigger than the last. The video ends by offering a part 2 about prehistoric ocean giants.

**Status:** script ready (`narration_elevenlabs.txt`), waiting for the voiceover. A shorter older draft is on the branch `claude/lucid-meitner-ggb4gu`; this one replaces it.

## Script

`narration_elevenlabs.txt` is ready to paste into ElevenLabs v4. It has 177 spoken words. *Goldfish* had 181 words and came out at 54 s after the voice was tightened and sped up 1.09×, so this one should land at about **50–54 s**.

- Voice: **"Adam – Radio Announcer"** (stability 74, similarity 85, v4), the *Goldfish* voice. Make 2 takes and keep the one with the most energy that is also the shortest.
- Tighten the pauses with `tools/tighten.py`, but keep the `[pause]` before the whale (about 0.4 s) and a short beat after "Wrong." (about 0.3 s).

### Why it follows the Goldfish formula

| Rule | In this script |
|---|---|
| About the viewer | Each size is compared to **you**: your fingernail, a ten-year-old, your head, your finger, your hand. |
| Small → huge, visible | 1.5 cm → 30 m. The whole video **is** the before/after. |
| Breaks a common belief | "Biggest in the ocean, right? **Wrong.**" (the shark), and "the biggest animal eats tiny krill". |
| First 2 seconds | Shouted promise + countdown ("Six creatures… number six is the biggest animal that ever lived"). The viewer stays to see number six. |
| No slack | Every line is a new creature, a number or a twist. The countdown ("Number one… number six") is an open loop until the end. |
| Family friendly | Nobody dies, nothing gets eaten on screen. |
| Comments | "Like for part two" + pinned comment question. |

### Facts checked

- Pygmy seahorse: about 1.5–2 cm (*Hippocampus satomiae*, *H. bargibanti*).
- Green sea turtle: shell about 1 m (up to 1.2 m). 1 m ÷ 1.5 cm ≈ 67 seahorses ("like seventy").
- King (Chinook) salmon: the record is about 1.5 m. An average ten-year-old is about 1.4 m.
- Great white shark: up to about 6 m, with about 300 teeth in several rows.
- Giant squid: up to about 12–13 m. Its eye is about 27 cm, the biggest of any animal (bigger than a head).
- Blue whale: up to about 30 m, the biggest animal known to have ever lived. Tongue about 2.7 t (an elephant). Eats up to about 4 t of krill a day; krill are about 5 cm.
- Part 2 teaser: megalodon hunted whales, and its teeth were up to about 18 cm (a hand).

## Shot plan (to build after the voice)

The times are rough; they will follow `words.json`. One main world, **the ocean going down**, seen from many angles: the bright reef → open blue water → twilight → total darkness → the whale's light. Mauricio wears a mask, a snorkel, fins and an air tank, **with his hair visible** under the mask strap.

| ≈ time | Voice | What we see |
|---|---|---|
| 0.0–1.0 | "Six ocean creatures." | **Frame 0 is action:** a huge dark shape (the whale) sweeps right past Mauricio, he spins in the current, crash zoom. Six silhouettes slam in as a row from small to huge. |
| 1.0–3.0 | "Each one bigger… biggest animal that ever lived." | The row of six silhouettes; the last one is so big it goes off screen. A "#6 ?" tag on it. Mauricio gulps. |
| 3–6 | Number one: pygmy seahorse | Bright coral reef. Mauricio with a magnifying glass, a giant fingernail next to it for scale, "1.5 cm" tag. |
| 6–9 | Number two: sea turtle | The turtle glides past. A line of seventy tiny seahorses pops in next to it. "1 m". |
| 9–12 | Number three: king salmon | A silver salmon with its hooked jaw rushes by. A kid's silhouette next to it. "1.5 m". |
| 12–14 | "Every fish around me disappeared." | The reef fish scatter in a burst. Silence, Mauricio looks around. |
| 14–17 | Number four: great white | The shark comes out of the blue, mouth open, rows of teeth. Mauricio hides behind a rock. "6 m". |
| 17–19 | "Biggest in the ocean, right? Wrong." | The shark poses like a king (crown) → red "WRONG!" stamp. |
| 19–23 | Darkness, the eye, number five: giant squid | Total darkness, Mauricio's lamp. A giant eye opens. The tentacles uncoil; a school bus silhouette next to it. "12 m". |
| 23–26 | "The wall behind me started to move." [pause] | Mauricio leans on a blue "wall". It moves. Slow pull-back. |
| 26–31 | Number six: blue whale + tongue | Huge pull-back: the whole whale with Mauricio as a dot. An elephant on a scale next to the tongue. "30 m". |
| 31–37 | The twist: krill | The mouth opens and swallows a cloud of krill. One krill next to a finger. "4 TONS / DAY". |
| 37–42 | Part 2 teaser | The water turns dark red, a megalodon silhouette crosses with a tooth bigger than Mauricio's hand. |
| 42–end | "Like for part two!" | Mauricio points at a big LIKE button with "PART 2". The last frame matches frame 0 for the loop. |

## Creature design (scary, done carefully)

Real proportions and colors, drawn in the kit's cartoon style (thick dark outline, big readable eyes). The first two are cute on purpose so the fear grows from there.

| Creature | How it really looks | How to make it scary |
|---|---|---|
| **Pygmy seahorse** | Pink or orange with round knobs (tubercles) like the coral it lives on, curled tail, short snout | Cute. Big eyes, a little wink. |
| **Green sea turtle** | Brown-olive shell with big plates, pale skin with scales, flippers, beak | Calm and strong. Slow, wise eyes. |
| **King salmon** | Silver body, blue-green back with black spots, males get a hooked jaw (kype) and teeth | The hooked jaw open, a mean stare. |
| **Great white shark** | Grey on top, white belly with a sharp line, black eyes, triangular serrated teeth in rows | Mouth open with all the rows of teeth, eyes rolling back, scars on the snout, fast swim. |
| **Giant squid** | Reddish, 8 thick arms + 2 very long tentacles with suckers ringed with sharp teeth, an eye like a plate | Comes out of total darkness, glowing eye, tentacles that uncoil toward the camera. |
| **Blue whale** | Mottled blue-grey, long body, pleats under the throat, a tiny dorsal fin, baleen instead of teeth | Pure scale: its eye fills the screen, a slow wall of skin, a deep rumble, Mauricio as a tiny dot. |
| **Megalodon (teaser)** | Like a huge great white, a thicker jaw | Just a silhouette and a giant tooth: keep it for part 2. |

## Rules to keep

- Nobody bald: Mauricio keeps his hair under the mask strap; any other person (the kid silhouette) has hair.
- No blur (`noBlur: true`); depth comes from 2.5D layers, particles, bubbles and light rays.
- Music from Kevin MacLeod in `Mauricio-New-Plantels/music/`, with no cuts, credited in the description.
- Short sound effects, spread out across the video (check `out/NAME_events.json`).

## Title, thumbnail and pinned comment (ideas)

- Title: **How BIG Are Ocean Creatures Compared to YOU?** Backups: *From 1.5 cm to 30 METERS: Ocean Size Comparison* / *Number 6 Is the Biggest Animal EVER*.
- Thumbnail: the tiny seahorse on Mauricio's fingertip → red arrow → the blue whale's giant eye filling the background. 2 words: **TINY → TITAN**.
- Pinned comment: *Which one would scare YOU the most? 🦑🦈🐋* + "Like for part 2: the prehistoric ocean giants!"
