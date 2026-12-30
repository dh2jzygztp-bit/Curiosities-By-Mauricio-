#!/usr/bin/env python3
"""Look at a finished song before cutting it to a video (band.py, cut()): where it breathes and where it comes in big.

  python3 tools/look_song.py SONG.wav OUT.png                 the whole song, 30 s per row. It prints the tempo and the best places for a "pop"
  python3 tools/look_song.py SONG.wav OUT.png 80-85 27.5-32   those seconds from close up, and the exact second of every hit

A "place" is a hit after a rest: put the rest on the moment before the surprise and the hit on the surprise itself.
Yellow = the second of the song. The song stays out of the repository (it is public) unless its licence is free.
"""
import subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

R, H = 24000, 120                                          # 5 ms steps
if len(sys.argv) < 3: raise SystemExit(__doc__)
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype('f8'); T = len(x) / R
n = len(x) // H; E = 10 * np.log10(1e-10 + (x[:n * H].reshape(n, H) ** 2).mean(1))                       # loudness every 5 ms

def hits(a, b, jump=7):                                    # the level jumps in 10 ms
    o = []
    for i in range(max(6, int(a * 200)), min(n - 3, int(b * 200))):
        if E[i:i + 3].max() - E[i - 6:i].mean() > jump and E[i:i + 3].max() > E.max() - 32 and (not o or i / 200 - o[-1] > .09): o.append(i / 200)
    return o

def tempo():
    f = np.maximum(0, np.diff(np.convolve(E, np.ones(4) / 4, 'same'))); f -= f.mean(); best = (0, 0)
    for bpm in np.arange(60, 180, .25):
        lag = 60 / bpm * 200; s = sum(np.dot(f[:-int(round(lag * k))], f[int(round(lag * k)):]) for k in (1, 2, 4)); best = max(best, (s, bpm))
    return best[1]

def picture(rows, out, W=1500, hh=170):
    N = 4096 if rows[0][1] - rows[0][0] > 12 else 2048; fr = np.geomspace(60, 9000, hh); F = np.fft.rfftfreq(N, 1 / R); w = np.hanning(N); I = Image.new('RGB', (W, len(rows) * (hh + 22)), '#111'); d = ImageDraw.Draw(I); p = np.concatenate([np.zeros(N), x, np.zeros(N)])
    for r, (a, b) in enumerate(rows):
        c = (np.linspace(a, b, W, endpoint=False) * R).astype(int) + N; S = np.stack([np.interp(fr, F, np.abs(np.fft.rfft(p[q - N // 2:q + N // 2] * w))) if q + N // 2 < len(p) else np.zeros(hh) for q in c])
        L = 20 * np.log10(S + 1e-3); L = np.clip((L - L.max() + 65) / 65, 0, 1); y = r * (hh + 22); I.paste(Image.fromarray((np.stack([L ** 1.2 * 255, L ** 2 * 210, L ** .7 * 150], -1)).astype('u1').transpose(1, 0, 2)[::-1]), (0, y))
        step = next(s for s in (.1, .2, .5, 1, 2) if (b - a) / s <= 32); t = np.ceil(a / step) * step
        while t < b: X = int((t - a) / (b - a) * W); d.line([(X, y + hh), (X, y + hh + 6)], fill='#FFD24A'); d.text((X + 2, y + hh + 5), '%g' % round(t, 2), fill='#FFD24A'); t += step
    I.save(out)

if len(sys.argv) > 3:
    Q = [tuple(map(float, q.split('-'))) for q in sys.argv[3:]]
    for a, b in Q: print('%g-%g:' % (a, b), ' '.join('%.3f' % t for t in hits(a, b)))
    picture(Q, sys.argv[2])
else:
    B = tempo(); print('%.1f s, about %.1f beats a minute (it can be the double or the half): one beat = %.3f s' % (T, B, 60 / B))
    S = np.convolve(E, np.ones(20) / 20, 'same'); P = []   # a hit after a rest: how much louder the second that follows is than the 0.3 s before
    for t in hits(1, T - 1): i = int(t * 200); P.append((10 * np.log10(np.mean(10 ** (E[i:i + 200] / 10))) - S[max(0, i - 60):i - 6].min(), t))
    P.sort(reverse=True); K = []
    for g, t in P:
        if all(abs(t - u) > 3 for _, u in K): K.append((g, t))
        if len(K) == 8: break
    print('best places for a surprise (second of the song, how much it jumps):', '  '.join('%d:%05.2f +%.0f dB' % (t // 60, t % 60, g) for g, t in sorted(K, key=lambda k: k[1])))
    picture([(a, a + 30) for a in np.arange(0, max(T - 5, 1), 30)], sys.argv[2])
