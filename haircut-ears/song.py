#!/usr/bin/env python3
"""song.py SONG.wav [OUT.wav] : "Hide and Sneak" (The Fly Guy Five, Epidemic Sound) cut to follow the haircut Short.
The song is paid music: it comes from the user's own Epidemic Sound account and never goes into this repository (it is public).

  0.00-22.5   the song from its first note, and louder in the first three seconds, with no other sound over it (the user wants to hear it
              from the first instant), until the ear plugs (the sound goes dull at 22.0); it stops on its 27th beat
  22.5-25.3   silence: he asks, you cannot hear
  25.3-32.0   two whole bars from 1:03.6, dull. The next one has to start at 32.01, and what comes instead is "Don't."
  32.7-50.4   the song from 1:10.4. Inside the ear it opens a little, and closes again with the doctor.
              Its own rest falls on the vacuum, and its biggest moment (1:22.7) on the pop (45.0), with everything open
  50.4-52.2   silence: "I asked: same as mine?"
  52.2-54.1   the last chord before its theme comes back (0:55), on "nodded": the video starts again and so does the theme, on the beat

  python3 song.py "ES_Hide and Sneak - The Fly Guy Five.wav" /tmp/song_cut.wav
  node ../Mauricio-New-Plantels/tools/build.js video.js --name haircut-ears --best --crf 16 --music /tmp/song_cut.wav --music-vol 0.95 --music-fade 0,0
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../Mauricio-New-Plantels/tools'))
from band import cut
TOTAL, POP, BEAT = 54.1, 45.0, .8329
PARTS = [(0, 27 * BEAT + .02, 0), (32.01 - 8 * BEAT, 32.03, 63.61), (32.69, 50.42, 82.735 - (POP - 32.69)), (52.24, TOTAL, 56.955 - (TOTAL + .41 - 52.24))]
EAR = [(0, None), (21.92, None), (22.08, 330), (32.63, 420), (32.80, 1500), (35.80, 1500), (36.02, 2300), (42.04, 2300), (43.25, 420), (44.88, 420), (POP - .01, 420), (POP, None), (TOTAL, None)]
STOPS = [(27 * BEAT - .02, 32.01 - 8 * BEAT + .015), (31.95, 32.71), (50.40, 52.29)]
RIDE = [(0, 11), (3.15, 11), (3.69, 7), (4.74, 7), (4.84, 4), (5.13, 4), (5.31, 7), (8.77, 6), (16.65, 5), (16.90, 3), (21.85, 3), (22.05, 0), (22.45, -1), (25.35, -2), (32.6, -2), (35.80, -3), (37.51, -4), (41.58, -4.5), (43.13, -4), (43.89, -5), (44.93, -7), (POP - .01, -7), (POP, 4), (45.51, 4), (45.60, -1), (46.14, 0), (46.41, 3), (46.67, 2),
        (48.70, 2), (48.83, .5), (49.25, 2), (50.35, 3), (52.15, 3), (52.24, .5), (52.50, 1), (52.61, 4), (TOTAL, 4)]   # dull is also softer, so that the pop is the loudest moment of the song
if __name__ == '__main__':
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'song_cut.wav'); cut(sys.argv[1], TOTAL, PARTS, out, bright=4, ear=EAR, stops=STOPS, ride=RIDE); print(out)
