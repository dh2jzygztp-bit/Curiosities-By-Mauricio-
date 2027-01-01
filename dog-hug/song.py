#!/usr/bin/env python3
"""song.py SONG.wav [OUT.wav] : "Hide and Sneak" (The Fly Guy Five, Epidemic Sound) cut to follow the dog-hug Short.
The song is paid music: it comes from the user's own Epidemic Sound account and never goes into this repository (it is public).
The same cut as ../haircut-ears/song.py and ../scab-glue/song.py (31 Dec: "recordemos usar la misma musica", "usa epidemic sound lo mismo que
hicimos"): the same pieces of the song in the same order, at its own speed, and the same volume in the opening. Only the silences are this video's.

   0.00-17.77  the song from its first note, and louder in the first three seconds. The dog freezes ("He stops...") right before its next bass note
  17.77-19.14  silence: "He stops moving"
  19.14-20.29  the song goes on as if nothing had happened: "Aww, he loves it!"
  20.29-21.80  silence: "That was his last warning"
  21.80-32.84  from 1:03.6, with a beat on "means" and another one on "boss". His growl ("He did") cuts it
  32.84-36.20  silence: last week
  36.20-41.47  the song from 1:20.8: its little upbeat falls on "Now you know", its rest on "this time, one" and its biggest moment (1:22.7) on "scratch"
  41.47-43.56  silence: his paw stops you. "Scratches. He means scratches"
  43.56-46.17  the last bars before its theme comes back (0:54): the video starts again and so does the theme, on the beat

  python3 song.py "ES_Hide and Sneak - The Fly Guy Five.wav" /tmp/song_cut.wav
  node ../Mauricio-New-Plantels/tools/build.js video.js --name dog-hug --best --crf 16 --music /tmp/song_cut.wav --music-vol 0.95 --music-fade 0,0
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../Mauricio-New-Plantels/tools'))
from band import cut
TOTAL, FREEZE, AWW, LAST, HUG, DID, KNOW, SCRATCH, PAW, SOFT = 46.17, 17.77, 19.14, 20.29, 21.80, 32.84, 36.20, 38.13, 41.47, 43.56
PARTS = [(0, LAST + .02, 0), (HUG, DID + .02, 63.61), (KNOW, PAW + .02, 82.755 - (SCRATCH - KNOW)), (SOFT, TOTAL, 56.955 - (TOTAL + .41 - SOFT))]
STOPS = [(FREEZE, AWW), (LAST, HUG + .01), (DID, KNOW + .01), (PAW, SOFT + .01)]
OPEN = [(0, 11), (3.15, 11), (3.69, 7), (4.74, 7), (4.84, 4), (5.13, 4), (5.31, 7), (8.77, 6), (16.65, 5), (16.90, 3)]   # the haircut's
RIDE = OPEN + [(LAST, 3), (HUG, 3), (22.7, 2), (DID, 2), (KNOW, 1), (37.3, 0), (38.05, -1), (SCRATCH - .01, -1), (SCRATCH, 2.5), (38.5, 2), (38.62, 0), (PAW, 0), (SOFT, 1), (44.7, 2), (45.5, 5), (TOTAL, 5)]
if __name__ == '__main__':
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'song_cut.wav'); cut(sys.argv[1], TOTAL, PARTS, out, bright=4, stops=STOPS, ride=RIDE); print(out)
