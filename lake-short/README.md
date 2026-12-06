# The Drill That Swallowed a Lake — 2D characters in a 3D world

Vertical short (1080×1920, 30 fps, ~69.6 s) about Lake Peigneur (Louisiana, 20 Nov 1980), synced word-by-word to the ElevenLabs voiceover in `voice.mp3`. Narrated by Mauricio (badge during the story, full body for the closing question).

- `engine.js` — tiny 3D engine: perspective camera (orbits, cranes, rolls, dives), near-plane clipping, flat-shaded meshes, billboards, painter's queue. No blur.
- `world.js` — the lake world: trees, fields, island, salt-mine headframe, rig (3D lattice derrick), 11 barges, tugboat, fisherman, whirlpool funnel and draining crater.
- `mine.js` — room-and-pillar salt mine interior (drill punches through the roof, water floods in).
- `scenes2d.js` — macro drill hook, parchment map of Louisiana, cross-section of the salt dome.
- `toon.js` + `chars.js` — toon characters; every character wears a hard hat, miner helmet, cap or bucket hat (nobody is bald).
- `index.html` — 27 shots, captions (`caps.js`, from Whisper word timestamps), titles, stamps, narrator.
- `tools/sfx.py` — procedural sound design ducked under the voice. `build.sh` → `out/lake_peigneur_short.mp4`.
