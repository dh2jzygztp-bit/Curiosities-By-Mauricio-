# Wilhelm Gustloff short: publishing kit

## Title (pick one)
1. The Worst Shipwreck in History Wasn't the Titanic 🚢
2. 9,000 Died. Almost No One Knows This Ship.
3. 6x Deadlier Than the Titanic… and Forgotten

## Description
The worst shipwreck in history wasn't the Titanic.

In January 1945, the Wilhelm Gustloff, a ship built for under 2,000 people, left port with more than 10,000 refugees aboard, many of them children. That night, a submarine fired three torpedoes. In under an hour, the ship vanished into the freezing Baltic Sea.

About 9,000 people died, almost six times more than on the Titanic. So why has almost no one heard of it?

What else do you think history forgot? Tell me in the comments 👇

Narrated by Mauricio · Curiosities by Mauricio

#history #shipwreck #titanic #wilhelmgustloff #ww2 #historyfacts #curiosities #shorts

## Pinned comment
Did you know about the Wilhelm Gustloff before this video? 👀 Which forgotten story should Mauricio tell next?

## Pipeline (how this short was made)
1. **Voice:** write the script (hook → story with its twists → closing question) and record or generate the narration as an mp3.
2. **Transcribe:** `core/transcribe.py` gets every word with its timing.
3. **Plan:** `plan.md` lists the characters (Mauricio and his faces, refugees, ship, submarine), the sets (harbor by day, the Baltic at dusk) and the camera.
4. **Build the world:** `world-cartoon.ts` draws Mauricio, builds the 3D harbor, ship and sea, and poses everything over time. Mauricio's mouth follows the voice.
5. **World test:** `node core/world.ts videos/gustloff` makes test pictures. Check them and fix what looks wrong.
6. **Scenes:** `scenes.json` cuts the audio into 15 scenes with their titles and sound cues. `core/scenes.ts` checks the timing.
7. **Storyboard:** `node core/storyboard.ts videos/gustloff` gives one picture per scene for a last check.
8. **Render:** `node core/render.ts videos/gustloff` makes `final.mp4` with music and sound effects (about 70 min on the cloud machine, minutes on a computer with a graphics card).
9. **Review:** read `report.md` (size, length, loudness, scene changes, text), watch the video, then ask for changes by panel number.
10. **Publish:** upload `final.mp4` with the title, description and pinned comment above.
