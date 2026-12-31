#!/usr/bin/env python3
"""song.py SONG.wav [OUT.wav] : "Hide and Sneak" (The Fly Guy Five, Epidemic Sound) cut to follow the scab Short.
The song is paid music: it comes from the user's own Epidemic Sound account and never goes into this repository (it is public).
The same cut as ../haircut-ears/song.py, because the user wants to hear the same music (31 Dec: "recordemos usar la misma musica", "inicia con
otros tonos, usa epidemic sound lo mismo que hicimos"): the same pieces of the song in the same order, at its own speed, and the same volume
in the opening. Only the seconds of the silences are this video's.

   0.00-22.26  the song from its first note, and louder in the first three seconds. "Stop!" cuts it before its 27th beat
  22.26-24.63  silence: "Stop! Something else is stuck in there."
  24.63-29.60  six beats from 1:03.6, a little dull: the new skin on tiptoe. The next one has to start at 29.60, and what comes instead is "Rip it"
  29.60-31.07  silence: "Rip it, and you start over"
  31.07-37.96  the song from 1:20: its rest falls on "softens the glue" and its biggest moment (1:22.7) on "and you're free!"
  37.96-39.78  silence: the alarm clock, and he skips it
  39.78-46.08  the last bars before its theme comes back (0:50), dull because it is night again: the video starts again and so does the
               theme, on the beat

  python3 song.py "ES_Hide and Sneak - The Fly Guy Five.wav" /tmp/song_cut.wav
  node ../Mauricio-New-Plantels/tools/build.js video.js --name scab-glue --best --crf 16 --music /tmp/song_cut.wav --music-vol 0.95 --music-fade 0,0
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../Mauricio-New-Plantels/tools'))
from band import cut
TOTAL, STOP, FREE = 46.08, 22.26, 33.455
PARTS = [(0, STOP + .02, 0), (24.63, 29.62, 63.61), (31.07, 37.96, 82.755 - (FREE - 31.07)), (39.78, TOTAL, 56.955 - (TOTAL + .41 - 39.78))]
EAR = [(0, None), (24.6, None), (24.63, 1800), (29.6, 1800), (31.0, 900), (33.30, 900), (33.44, None), (39.5, None), (39.78, 700), (43.6, 700), (44.6, 2500), (TOTAL, None)]
STOPS = [(STOP, 24.64), (29.60, 31.08), (37.94, 39.79)]
OPEN = [(0, 11), (3.15, 11), (3.69, 7), (4.74, 7), (4.84, 4), (5.13, 4), (5.31, 7), (8.77, 6), (16.65, 5), (16.90, 3), (STOP, 3)]   # the haircut's
RIDE = OPEN + [(24.63, 2), (25.95, 2), (26.08, -2.5), (26.45, -2.5), (26.6, 1), (27.9, 0), (29.6, 0), (31.07, -2.5), (31.5, -4.5), (33.35, -4.5), (33.44, 2.5), (34.2, 2), (37.15, .5), (37.25, -2), (37.42, -2), (37.55, .5), (37.9, .5), (39.78, -6), (43.9, -5), (44.7, 1), (45.4, 5), (TOTAL, 5)]   # dull is also softer, so that "free" is the loudest moment of the song after the opening
if __name__ == '__main__':
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'song_cut.wav'); cut(sys.argv[1], TOTAL, PARTS, out, bright=4, ear=EAR, stops=STOPS, ride=RIDE); print(out)
