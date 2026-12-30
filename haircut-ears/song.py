#!/usr/bin/env python3
"""song.py SONG.wav [OUT.wav] : "Hide and Sneak" (The Fly Guy Five, Epidemic Sound) cut to follow the haircut Short.
The song is paid music: it comes from the user's own Epidemic Sound account and never goes into this repository (it is public).

  0.00-20.8   the song from its first note, and louder in the first three seconds, with no other sound over it (the user wants to hear it
              from the first instant), until the ear plugs (the sound goes dull at 20.2)
  20.8-22.9   silence: he asks, you cannot hear
  22.9-29.5   two whole bars from 1:03.6, dull. The next one has to start at 29.54, and what comes instead is "Don't."
  30.2-46.4   the song from 1:11.4. Inside the ear it opens a little, and closes again with the doctor.
              Its own rest falls on the vacuum, and its biggest moment (1:22.7) on the pop (41.465), with everything open
  46.4-48.2   silence: "I asked: same as mine?"
  48.2-49.9   the last chord before its theme comes back (0:55), on "nodded": the video starts again and so does the theme, on the beat

  python3 song.py "ES_Hide and Sneak - The Fly Guy Five.wav" /tmp/song_cut.wav
  node ../Mauricio-New-Plantels/tools/build.js video.js --name haircut-ears --crf 18 --music /tmp/song_cut.wav --music-vol 0.95 --music-fade 0,0
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../Mauricio-New-Plantels/tools'))
from band import cut
POP = 41.465
PARTS = [(0, 20.86, 0), (22.90, 29.56, 63.61), (30.15, 46.46, 82.735 - (POP - 30.15)), (48.15, 49.9, 56.955 - (49.9 + .41 - 48.15))]
EAR = [(0, None), (20.16, None), (20.32, 330), (30.10, 420), (30.25, 1500), (33.0, 1500), (33.2, 2300), (38.8, 2300), (39.9, 420), (41.36, 420), (POP - .01, 420), (POP, None), (50, None)]
STOPS = [(20.82, 22.915), (29.49, 30.17), (46.44, 48.20)]
RIDE = [(0, 11), (2.9, 11), (3.4, 7), (4.4, 7), (4.5, 4), (4.75, 4), (4.9, 7), (8, 6), (15.3, 5), (15.5, 3), (20.1, 3), (20.3, 0), (20.8, -1), (22.93, -2), (30.1, -2), (30.2, -2), (33.0, -3), (34.6, -4), (38.4, -4.5), (39.8, -4), (40.5, -5), (41.40, -7), (POP - .01, -7), (POP, 4), (41.98, 4), (42.06, -1), (42.55, 0), (42.8, 3), (43.0, 2),
        (44.9, 2), (45.0, .5), (45.4, 2), (46.4, 3), (48.07, 3), (48.14, .5), (48.4, 1), (48.5, 4), (50, 4)]   # dull is also softer, so that the pop is the loudest moment of the song
if __name__ == '__main__':
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'song_cut.wav'); cut(sys.argv[1], 49.9, PARTS, out, bright=4, ear=EAR, stops=STOPS, ride=RIDE); print(out)
