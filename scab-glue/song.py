#!/usr/bin/env python3
"""song.py SONG.wav [OUT.wav] : "Hide and Sneak" (The Fly Guy Five, Epidemic Sound) cut to follow the scab Short.
The song is paid music: it comes from the user's own Epidemic Sound account and never goes into this repository (it is public).
It is played 2 % faster, so that its 27th beat falls on "Stop!".

   0.00-22.26  the song from the moment its theme comes back (0:56.7, the biggest entrance it has); and ends on its 27th beat
  22.26-24.63  silence: "Stop! Something else is stuck in there."
  24.63-29.62  the very first bars (0:00), the quietest ones: the new skin on tiptoe
  29.62-31.07  silence: "Rip it, and you start over"
  31.07-37.96  the song from 1:20: its rest falls on "softens the glue" and its biggest moment (1:22.7) on "and you're free!"
  37.96-39.78  silence: the alarm clock, and he skips it
  39.78-46.08  the end of the part before the theme (0:50), dull because it is night again. It ends exactly where the first piece begins: when
               the video starts again the song simply goes on

  python3 song.py "ES_Hide and Sneak - The Fly Guy Five.wav" /tmp/song_cut.wav
  node ../Mauricio-New-Plantels/tools/build.js video.js --name scab-glue --best --crf 16 --music /tmp/song_cut.wav --music-vol 0.95 --music-fade 0,0
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../Mauricio-New-Plantels/tools'))
from band import cut
TOTAL, STOP, FREE, THEME = 46.08, 22.26, 33.455, 56.70   # the song's own seconds: its theme comes in with a hit at 56.71, its biggest hit is at 82.76, and it has a beat every .8329 (56.955, 57.788 …)
SPEED = (56.955 + 27 * .8329 - THEME) / STOP; at = lambda sec, moment, t: sec - (moment - t) * SPEED   # the second of the song to play at t so that `sec` falls on `moment`
PARTS = [(0, STOP + .02, THEME), (24.63, 29.62, 0), (31.07, 37.96, at(82.755, FREE, 31.07)), (39.78, TOTAL, at(THEME, TOTAL, 39.78))]
EAR = [(0, None), (24.6, None), (24.63, 1800), (29.6, 1800), (31.0, 900), (33.30, 900), (33.44, None), (39.5, None), (39.78, 700), (43.6, 700), (44.6, 2500), (TOTAL, None)]
STOPS = [(STOP, 24.64), (29.60, 31.08), (37.94, 39.79)]
RIDE = [(0, 9), (2.2, 8), (3.0, 7), (3.5, 1), (15, .5), (18.4, -1), (19.5, -3), (STOP, -3), (24.63, 0), (29.6, 0), (31.07, -6), (33.35, -7), (33.44, 0), (34.2, -1), (37.9, -3), (39.78, -10), (43.9, -10), (44.7, -3), (45.4, 2), (TOTAL, 2)]   # dull is also softer, so that "free" is the loudest moment of the song after the opening
if __name__ == '__main__':
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'song_cut.wav'); cut(sys.argv[1], TOTAL, PARTS, out, bright=4, speed=SPEED, ear=EAR, stops=STOPS, ride=RIDE); print(out, 'speed %.4f' % SPEED)
