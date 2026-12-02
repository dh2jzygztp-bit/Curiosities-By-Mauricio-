# Wilhelm Gustloff (1945): plan

**Idea:** the worst shipwreck in history wasn't the Titanic: about 9,000 died on the Wilhelm Gustloff (six times more), and almost no one knows it.
**Style:** 2.5d_cartoon, 57.4 s, English narration (ElevenLabs voice), narrated on screen by Mauricio.

## Cast
- **Mauricio** (the user's own host, from his model sheet): drawn in code in the 600 x 1000 design space (`glMauricio`).
  White round head about a third of his height, dark brown swoosh hair (#1E1612, highlight #3A2B22) whose shape never
  changes, big round eyes with a highlight, the right brow a bit higher, pink cheeks (#F28B82), green jacket (#2F7D55)
  with darker lapels, lime "?" pin and a pocket on the chest, orange pants (#F28C28), black sneakers, black outline
  (#111111). Joints: neck, shoulders, elbows and the hands at the end of each two-part arm; hips and feet.
  - **Expressions:** smile, talk, wow ("Wait… what?!"), nope, haha, uhoh, ohno, huh, hmm, trust (wink), mind (blown).
  - **Arm poses:** rest, explain (finger up), pointer (the professor pointer, held at the end, black tip), hello,
    shrug ("No idea!"), whoa (hands on head), point (presenting to the side).
  - **Mouth (lip sync):** opening driven by the loudness of the voice, frame by frame (`GL_ENV`, measured from the
    audio), and the shape picked from the letter being said (`WORDS`): open "a", wide "e/i", round "o/u/w", closed
    "m/b/p", teeth on the lip for "f/v". Upper teeth and tongue appear when the mouth opens enough; the expression
    keeps its smile or frown under the speech. Closed and silent: the expression's own mouth. Blinks on his own.
- **Refugees:** library outfits (townsfolk, parents, kids), walking side views; a stream along the pier and up the
  gangway; a crowd that fills the deck.
- **Wilhelm Gustloff:** one movable 3D ship (group): grey hull with a pointed bow, plank deck, white two-level
  superstructure, bridge, buff funnel with black top, two masts, lifeboats, rows of windows and portholes on the
  near side. States: **dark** (windows off), **lights** (windows glow, in three quick waves), **at sea** (slow drift),
  **sinking** (bow down, list, goes under in ~3.8 s, a time-lapse of "less than an hour").
- **Submarine:** dark grey-green hull mostly under water, conning tower and periscope. States: hidden, surfaced
  (rises in 0.75 s), dives.
- **Torpedoes:** three, each a grey cylinder with a white wake card; hit the hull one after another with splash,
  burst and smoke.
- **Board:** an easel with a board on the pier (golden scenes): comparison bars (1 ship vs 6), a "?", a gold medal
  and a crossed-out speech bubble.

## Sets
- **Harbor 1945 (day):** stone pier 1.2 m above the sea, bollards, crates, a sloped gangway up to the ship, houses at
  the sides; the ship docked behind Mauricio. Later the same pier at **golden hour** with the sea empty.
- **Open Baltic (golden, dusk):** the ship 500 m away from the pier, two small ships far away (the "other ships"),
  the submarine, then floating debris and rings where it sank.

## Camera (one rail, `glCam`)
hook close-up push-in -> crane back to reveal the ship -> high view of the pier -> low follow of the crowd -> cut:
Mauricio with the pointer -> pull back to the packed deck -> push in on the kids on the gangway -> cut: the ship at
sea at dusk -> cut: Mauricio "uh-oh" -> cut: behind the periscope (torpedoes) -> cut: the sinking -> crane up over the
empty sea -> cut: Mauricio at the board -> push in ("why?") -> back to the board -> close-up and final pull back to
the sunset sea.

## Visual language
Lights = warm glowing windows. Torpedo hit = splash + burst + smoke. Board pictures pop in (0.3 s). Numbers live in
the titles.

## Sound
96 BPM, D minor. Curve: curious hook -> tense harbor -> sad children -> tense night -> energetic torpedoes -> dark
sinking -> sad stat -> epic comparison -> curious question -> calm explanation -> curious closing question.
Ambience: wind everywhere, crowd on the pier. SFX: scratch on "wasn't", whoosh on the reveal, pop on the lights,
thump on the submarine, zip at the launch, impact at the hits, shimmer on "victory".
