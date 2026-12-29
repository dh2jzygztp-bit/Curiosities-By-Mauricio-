#!/usr/bin/env python3
"""Provisional times, to draw the video before the voice exists: narration.txt -> words.json (and a silent-ish voice_env.js).

    python3 body-lights/make-times.py            it stops if there is already a real voice (voice.mp3): tools/take.py writes the real words.json

The pace is the one of the finished voice of ../eight-bugs-night (1558 words in 481 s): the length of each word by its letters,
and the pauses after a comma, a full stop, "..." and a paragraph.
"""
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)) + '/'
if os.path.exists(D + 'voice.mp3') and '--force' not in sys.argv: sys.exit('voice.mp3 exists: the real times come from tools/take.py')
LEN = {1: .05, 2: .08, 3: .12, 4: .17, 5: .21, 6: .26, 7: .30, 8: .35, 9: .41, 10: .46}
W, t = [], .07
for par in open(D + 'narration.txt').read().split('\n\n'):
    for w in re.sub(r'\[[^\]]*\]', ' ', par).split():
        n = len(re.sub(r'\W', '', w)); d = LEN.get(min(n, 10), .05) + .06*w.count('-')
        end = '...' if w.endswith('...') else w[-1] if w[-1] in '.,:!?' else ''
        W.append([t, t + d, w]); t += d + {'': .07, ',': .2, ':': .3, '.': .42, '...': .5, '?': .46, '!': .42}[end]
    t += .22
k = len(W)/3.24/t
W = [[round(a*k, 3), round(b*k, 3), w] for a, b, w in W]
json.dump(W, open(D + 'words.json', 'w'), ensure_ascii=False, separators=(',', ':'))
F = 30; E = [0]*int(W[-1][1]*F + 90)                          # the mouth: open while a word sounds
for a, b, w in W:
    for i in range(int(a*F), int(b*F) + 1): E[i] = max(E[i], [55, 85, 70, 95][(i*7 + len(w)) % 4])
print(len(W), 'words,', f'{W[-1][1]:.1f} s')
if '--env' in sys.argv: print(E[:40])
