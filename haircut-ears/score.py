#!/usr/bin/env python3
"""The music of "Never Clean Your Ears Before a Haircut": written for this video, second by second.   python3 score.py [OUT.wav]
Style asked for by the user: "de dato que no sabías" (plucked strings, mystery, a wink), like the big 3D curiosity channels. Our own notes; the barbershop tag
("shave and a haircut… two bits", 1899) is in the public domain.

  0.00  two hits: the "two bits" that the end of the video leaves hanging (it only resolves when the Short starts again)
  0.36  the mystery: the bass goes down one step per bar, a question on top
 14.58  the cannon: three blows      15.44  a happy whistle, until the water falls
 17.64  the wax swells: everything climbs, and the ear closes (20.25)       20.80–22.92  nothing: you hear nothing
 22.96  dull, as if through the plug: you smile and nod · home, bald       29.60  "Don't.": a dead stop
 33.16  inside the ear with the wax: its travelling song, one note per step 38.87  the swab: it all slides back
 41.46  POP: the ear opens and the whistle is back                          43.11  "shave and a haircut…" as you march in
 45.83  "…two bits": a heavenly choir for a bald head                       46.40  silence for the joke
 48.11  "shave and a haircut…" again, and no answer
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'Mauricio-New-Plantels', 'tools'))
from band import Band

b = Band(49.9); L, H, R = b.line, b.hit, b.run

# ---------------------------------------------------------------- two bits: the tense chord on frame 0, home on .36
for t, low, top, v in ((0, 'E2+B2', 'G#4+D5+B4', 112), (.36, 'A2+E3', 'A4+E5+C5', 118)): H('pizz', t, low+'+'+top, v, .3); H('marimba', t, top, v-24, .3); H('timp', t, low[:2], v-22, .5); H('sub', t, low[:2], 100, .3); H('bassoon', t, low[:2].replace('2', '3'), v-30, .16)

# ---------------------------------------------------------------- the mystery, eight bars that end on the first blow of the cannon
q = (14.58-.36)/64; BAR = 8*q                                       # an eighth note
OST = ['A2 . E3 A3 . C4 B3 .', 'G#2 . E3 G#3 . B3 C4 .', 'G2 . E3 G3 . C4 B3 .', 'F#2 . D3 F#3 F2 . C3 F3', 'C3 . G3 C4 B2 . F3 B3', 'D3 . A3 D4 . F4 E4 .', 'F2 . C3 F3 . A3 D#4 .', 'E2 . B2 E3 G#3 B3 D4 F4!']
TOP = ['. . . E5 . D#5 E5 .', '. C5! . . A4 . . .', '. . . E5 . D#5 E5 F5', '. D5 . . C5 . B4 .', 'E5+G5 . C6 . . F5 . D5', 'A4 . D5 . F5 . E5 .', '. D#5 . F5 . D#5! . .', '. B4 . D5 . E5 F5 G#5!']
for i, (o, m) in enumerate(zip(OST, TOP)):
    t = .36+i*BAR; o1 = o if i else '. . E3 A3 . C4 B3 .'
    L('pluck', t, q, o1, 92); L('pizz', t, q, o1, 66, gate=.7); L('pizz', t, q, m, 84, gate=.8); L('celesta', t, q, m, 46 if i % 2 else 52, gate=1.2, up=12)
    for k in (2, 6): H('snap', t+k*q, vel=74 if i < 6 else 84)
    for k in range(8): H('tick', t+k*q, vel=(58, 40, 50, 66)[k % 4]*(.8 if i == 0 else 1))
    for k in ((0, 3) if i else (3,)): H('sub', t+k*q, o.split()[0] if k == 0 else 'A2', 78, .22)
    if i in (3, 5): L('clarinet', t+4*q, q, 'A3 . G#3 .' if i == 3 else 'F4 E4 D4 .', 58, gate=.55)
    if i in (2, 6): L('bassoon', t, q, '. . . . E3 . D#3 .' if i == 2 else 'F3 . . . D#3 . . .', 62, gate=.5)
R('timp', 13.85, 14.50, 'E2', 'E2'); [H('timp', 13.75+.075*k, 'E2', 34+5*k, .1) for k in range(11)]

# ---------------------------------------------------------------- the cannon: three blows, each one higher
for t, low, ch, v in ((14.58, 'E2', 'G#3+D4+F4', 100), (14.88, 'F2', 'A3+D#4+G4', 106), (15.28, 'E2', 'B3+F4+G#4', 116)): H('pizz', t, low+'+'+ch, v, .16); H('trombone', t, ch, v-30, .11); H('timp', t, low, v, .25); H('sub', t, low, 105, .2); H('snare', t, vel=v-42)

# ---------------------------------------------------------------- you could still hear: a whistle · then the water
HAPPY = 'E5 G5 C6 _ B5 G5'
L('whistle', 15.44, .165, HAPPY, 78, gate=.95); L('celesta', 15.44, .165, HAPPY, 52); L('pizz', 15.44, .165, 'C4 . E4+G4 . C4 .', 70, gate=.6)
R('harp', 16.43, 17.40, 'D6', 'D4', 'dim', 78, -26); R('celesta', 16.50, 17.30, 'F6', 'B4', 'dim', 44, -14); H('trem', 16.45, 'B3+D4+F4', 40, 1.15); L('pluck', 16.45, .20, 'B2 . F3 . B2 .', 82)

# ---------------------------------------------------------------- it drinks, swells, plugs: every beat one step higher and faster
for t, u, ch, v in ((17.64, 18.09, 'A3+C4+D#4', 44), (18.09, 18.62, 'A#3+C#4+E4', 54), (18.62, 18.97, 'B3+D4+F4', 64), (18.97, 19.52, 'C4+D#4+F#4', 76), (19.52, 19.90, 'C#4+E4+G4', 88)): H('trem', t, ch, v, u-t+.02); H('bassoon', t, ch.split('+')[0].replace('4', '3').replace('3', '2'), v+12, u-t)
t, k = 17.64, 0
while t < 19.84:
    p = (t-17.64)/2.2; n = ('A3', 'C4', 'D#4', 'F#4')[k % 4]; H('pluck', t, n, 66+44*p, .1, human=.2); (H('marimba', t, n.replace('4', '5').replace('3', '4'), 40+46*p, .1) if p > .3 else None); b.ev['pluck'][-1][1] += int(6*p); t += .235-.135*p; k += 1
for c, g in (('timp', 104), ('pizz', 112), ('tuba', 100)): H(c, 19.89, 'E2' if c != 'pizz' else 'E2+B2+E3+G#3', g, .3)
H('sub', 19.89, 'E2', 110, .35); L('pluck', 20.12, .11, 'D4 C4 G#3 E3 B2', 96)

# ---------------------------------------------------------------- dull, through the plug: what everybody does · a smile · two nods
for t, n, v in ((22.96, 'A2', 88), (23.26, 'E3', 74), (23.40, 'G#3', 92), (23.60, 'A3', 92), (23.90, 'E3', 78), (24.14, 'D#3', 74), (24.41, 'C3', 92), (24.86, 'G3', 72), (25.19, 'G2', 84), (25.47, 'G#2', 94)): H('pizz', t, n, v+8, .2); H('pluck', t, n, v+6, .2); H('bassoon', t, n.replace('2', '3'), v-14, .14)
H('celesta', 24.44, 'C5+E5+G5+C6', 74, .8, roll=.045); H('vibes', 24.44, 'E4+G4', 66, .7)
# home, bald, still plugged: the question again, slow and low · reaching for another swab: it climbs
L('bassoon', 25.95, .31, 'E4 _ D#4 E4 _ C4 _', 92, gate=.95); L('clarinet', 25.95, .31, 'C4 _ B3 C4 _ A3 _', 70, gate=.95); L('pizz', 25.95, .31, 'A2 . E3 . A2 . E3', 92, gate=.7); L('pluck', 25.95, .31, 'A2 . E3 . A2 . E3', 86)
L('pluck', 28.12, .166, 'E3 F3 E3 F#3 E3 G3 E3 G#3 E3', 92); L('pizz', 28.12, .166, 'E3 F3 E3 F#3 E3 G3 E3 G#3 E3', 84, gate=.6); H('trem', 28.12, 'B3+D4', 62, 1.45); H('trem', 28.80, 'F4', 74, .78)
H('timp', 29.63, 'E2', 118, .5); H('pizz', 29.63, 'E2+B2+F3+B3', 122, .2); H('sub', 29.63, 'E2', 115, .3)

# ---------------------------------------------------------------- the eardrum: a heartbeat and one held, very thin note
for t in (30.24, 31.12, 32.00): H('timp', t, 'E2', 74, .2); H('timp', t+.21, 'E2', 56, .2); H('sub', t, 'E2', 100, .12); H('sub', t+.21, 'E2', 80, .12)
H('trem', 30.22, 'B4+C5', 52, 1.75); H('trem', 31.95, 'B4+C5+F5', 60, 1.0); H('harp', 31.38, 'E4+A#4+E5', 84, 1., roll=.05); H('celesta', 31.40, 'E6', 60, .8); L('pizz', 32.47, .055, 'F5 E5 F5 E5 D#5 E5', 78, gate=.5)

# ---------------------------------------------------------------- the travelling song: hat, suitcase, one note per step (a step = .263 s, like its feet)
s = .5/1.9; t = 33.16
SONG = 'C5 _ E5 C5 D5 _ B4 G4 A4 C5 F5 A5 G5 _ E5 C5 D5 E5 D5 B4'
L('clarinet', t, s, SONG, 90, gate=.82); L('whistle', t, s, SONG, 62, gate=.82); L('celesta', t+8*s, s, ' '.join(SONG.split()[8:]), 50, gate=1.1)
OOM, PAH = 'C3 G2 G2 D3 F2 C3 C3 G2 G2 B2', 'E4+G4 E4+G4 F4+B4 F4+B4 A3+F4 A3+C4 E4+G4 E4+G4 F4+B4 D4+F4'
L('tuba', t, 2*s, OOM, 74, gate=.42); L('pizz', t, 2*s, OOM, 90, gate=.5); L('sub', t, 2*s, OOM, 84, gate=.4); L('pizz', t+s, 2*s, PAH, 74, gate=.4); L('nylon', t+s, 2*s, PAH, 66, gate=.4)
for k in range(8, 20): H('tick', t+k*s, vel=60 if k % 2 else 46)
for k in range(9, 20, 2): H('lowblock' if k % 4 == 1 else 'block', t+k*s, vel=54)
# the swab again: the last note never comes, everything slides back
H('timp', 38.87, 'F2', 104, .3); H('pizz', 38.87, 'F2+B3+D4+G#4', 108, .2); R('trem', 38.92, 39.66, 'B4', 'B3', 'chrom', 82, -20, .12); R('bassoon', 38.92, 39.72, 'B3', 'B2', 'chrom', 88, -10, .09); L('pluck', 39.46, .14, 'F3 E3 . B2', 86)

# ---------------------------------------------------------------- the tiny vacuum: up, up, up …
R('pluck', 40.54, 41.36, 'E3', 'G5', 'chrom', 48, 30, .03); R('trem', 40.54, 41.36, 'E4', 'G5', 'chrom', 56, 44, .08); R('harp', 40.80, 41.38, 'G3', 'G5', 'major', 62, 30, .3); [H('timp', 40.60+.08*k, 'G2', 34+6*k, .1) for k in range(10)]
# … POP: everything opens, and the whistle is back
H('pizz', 41.47, 'C3+G3+C4+E4+G4', 120, .3); H('timp', 41.47, 'C3', 104, .4); H('sub', 41.47, 'C3', 105, .3); H('glock', 41.47, 'C6+E6+G6', 78, 1., roll=.03); H('tri', 41.47, vel=78, sec=1.); R('harp', 41.50, 41.95, 'C4', 'C6', 'major', 84, 0); H('strings', 41.47, 'C4+E4+G4+C5', 60, 1.45)
L('whistle', 42.02, .165, 'E5 G5 C6 _ B5 C6', 86, gate=.95); L('celesta', 42.02, .165, 'E5 G5 C6 _ B5 C6', 70); L('flute', 42.02, .165, 'E5 G5 C6 _ B5 C6', 64); L('pizz', 42.02, .165, 'G2 . B3+D4+F4 . G2 .', 92, gate=.6)

# ---------------------------------------------------------------- shave and a haircut… as you march in · two bits: the bald head
m = .476; t = 43.11
for a, n, ch, w in ((0, 'C5', 'C3+E4+G4', 1), (1, 'G4', 'G2+D4', 1), (1.5, 'G4', 'G3+D4', .5), (2, 'A4', 'F2+C4+F4', 1), (3, 'G4', 'G2+B3+F4', 1)):
    for ins, v, g in (('clarinet', 104, .6), ('trumpet', 78, .4), ('piccolo', 72, .6), ('pizz', 110, .6), ('xylo', 96, .5)): H(ins, t+a*m, n.replace('4', '5').replace('C5', 'C6') if ins == 'xylo' else n, v, w*m*g)
    H('block', t+a*m, vel=88)
    H('tuba', t+a*m, ch.split('+')[0], 86, .18); H('pizz', t+a*m, ch, 86, .2); H('sub', t+a*m, ch.split('+')[0], 86, .16)
for k in range(8): H('snare', t+k*m/2, vel=(66, 40, 52, 46)[k % 4]);
for k in (1.75, 3.5, 3.625, 3.75, 3.875): H('snare', t+k*m, vel=44)
H('pizz', 45.38, 'G2+D3+F4+B4', 104, .2); H('trumpet', 45.38, 'B4', 82, .16); H('clarinet', 45.38, 'B4', 104, .2); H('xylo', 45.38, 'B5', 98, .2); H('block', 45.38, vel=90); H('tuba', 45.38, 'G2', 88, .16); H('timp', 45.38, 'G2', 84, .2)
H('pizz', 45.85, 'C3+G3+C4+E4+C5', 108, .3); H('timp', 45.85, 'C3', 88, .3); H('choir', 45.83, 'C4+E4+G4+C5+E5', 104, .62); H('oohs', 45.83, 'G4+C5+E5', 80, .62); R('harp', 45.80, 46.35, 'C4', 'E6', 'major', 88, 0); H('glock', 45.88, 'E6+G6+C7', 80, .8, roll=.05); H('tri', 45.86, vel=70, sec=.6)

# ---------------------------------------------------------------- shave and a haircut… and nobody answers
z = .36; t = 48.11
for a, n, ch in ((0, 'C5', 'C3+G3+E4'), (1, 'G4', 'G2+D4'), (1.5, 'G4', 'G2+D4'), (2, 'A4', 'F2+C4+F4'), (3, 'G4', 'G2+B3+F4')):
    H('pizz', t+a*z, n, 114, .2); H('xylo', t+a*z, n.replace('4', '5').replace('C5', 'C6'), 100, .2); H('clarinet', t+a*z, n, 92, .16); H('pizz', t+a*z, ch, 84, .2); H('pluck', t+a*z, ch.split('+')[0], 90, .2); H('block', t+a*z, vel=88); H('sub', t+a*z, ch.split('+')[0], 78, .16)

MIX = dict(pluck=(0, .16), pizz=(1.5, .24), celesta=(-3, .5), marimba=(-2, .3), snap=(-9, .35), tick=(-15, .1), sub=(-9, 0), clarinet=(-6, .3), bassoon=(-5, .25), timp=(-3, .3), trombone=(-7, .3), snare=(-9, .25), whistle=(-8, .45), harp=(-1, .45), trem=(-3, .4), tuba=(-6, .2),
           vibes=(-5, .4), nylon=(-5, .2), block=(-10, .3), lowblock=(-10, .3), glock=(-8, .5), tri=(-14, .4), strings=(-7, .5), flute=(-9, .4), trumpet=(-10, .35), piccolo=(-12, .35), choir=(0, .7), oohs=(-3, .7), xylo=(-3, .3))
EAR = [(0, None), (20.16, None), (20.32, 330), (30.10, 420), (30.25, 1500), (33.0, 1500), (33.2, 2300), (38.8, 2300), (39.9, 420), (40.5, 420), (41.36, 1500), (41.455, 1500), (41.465, None), (50, None)]
RIDE = [(0, 1), (8.02, 1), (8.10, -3), (8.30, -3), (8.42, 1), (15.40, 1), (15.44, 5), (17.6, 4), (17.7, 0), (19.3, -4), (19.8, -5), (20.8, -3), (22.95, -3), (28.1, -2), (28.2, -6), (29.6, -7), (30.2, 1), (33.0, 1), (33.1, 2), (38.8, 2), (38.9, 0), (40.5, -2), (41.0, -5), (41.4, -7), (41.46, 0), (41.9, 1), (42.0, 5), (43.0, 5), (43.1, 6), (45.7, 5), (45.8, 2), (48.0, 0), (48.30, 1), (48.42, 4), (50, 4)]   # by the numbers: every shot about as loud as the one before, unless the story says otherwise
STOPS = [(20.80, 22.93), (29.95, 30.20), (41.405, 41.462), (46.42, 48.08), (49.58, 50)]
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'music.wav'); b.save(out, MIX, EAR, STOPS, RIDE); print(out, sum(map(len, b.ev.values())), 'notes,', len(b.ev), 'instruments')
