"""Audio-driven lip sync for the toon characters (no transcript needed).

Usage: python3 tools/lipsync.py voice.mp3 voice_mouth.js [--lead 0.035] [--phrases out/phrases.json]

For each 1/60 s frame it measures loudness and the spectral balance of the voice
and picks a mouth shape (viseme), then smooths the shape parameters so the lips
move like a person's instead of flapping open/closed:

  X  rest (silence)            M  lips pressed (B/M/P: short dips between syllables)
  A  open "a"                  E  wide "e/i" (bright, front vowels)
  O  round "o"                 U  small round "u/w"
  S  teeth together (s/z/ch/f sibilants)

Output: window.VOICE_MOUTH = {fps, f:[[w,h,c,r,tT,tB], ...]} read by toon.js
(w half-width, h height, c corner offset, r roundness, tT/tB teeth bands)
and window.VOICE_ENV (0..1 loudness at 30 fps) for head bob / backwards compat.
It also prints the phrase boundaries (pauses) to time scenes and captions.
"""
import argparse, json, subprocess
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('audio'); ap.add_argument('out')
ap.add_argument('--lead', type=float, default=0.035, help='seconds the mouth anticipates the sound')
ap.add_argument('--phrases', default=None)
ap.add_argument('--min-pause', type=float, default=0.18)
a = ap.parse_args()

SR, FPS = 22050, 60
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.audio, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
hop, win, nfft = SR // FPS, int(0.04 * SR), 1024
n = len(x) // hop + 1
xp = np.pad(x, (win // 2, win))
hann = np.hanning(win)
freqs = np.fft.rfftfreq(nfft, 1 / SR)
band = lambda lo, hi: (freqs >= lo) & (freqs < hi)
B_LOW, B_F1, B_F2, B_HI = band(80, 300), band(300, 1000), band(1000, 2600), band(3800, 9000)

db = np.zeros(n); f1 = np.zeros(n); f2 = np.zeros(n); hi = np.zeros(n); lo = np.zeros(n)
for i in range(n):
    seg = xp[i * hop:i * hop + win]
    if len(seg) < win: seg = np.pad(seg, (0, win - len(seg)))
    P = np.abs(np.fft.rfft(seg * hann, nfft)) ** 2
    tot = P.sum() + 1e-12
    db[i] = 10 * np.log10(tot / win + 1e-12)
    lo[i], f1[i], f2[i], hi[i] = (P[B_LOW].sum() / tot, P[B_F1].sum() / tot, P[B_F2].sum() / tot, P[B_HI].sum() / tot)

ref = np.percentile(db, 95)
silent = db < ref - 32
openness = np.clip((db - (ref - 30)) / 24, 0, 1) ** 0.8
front = f2 / (f1 + f2 + 1e-9)

# --- viseme per frame ---
vis = np.array(['A'] * n, dtype='<U1')
# thresholds adapt to the voice (deep or bright voices both get a natural mix of shapes)
voiced = ~silent
fr_hi, fr_lo = np.percentile(front[voiced], 68), np.percentile(front[voiced], 22)
hi_th = max(0.12, np.percentile(hi[voiced], 86))
for i in range(n):
    if silent[i]: vis[i] = 'X'
    elif hi[i] > hi_th and openness[i] < 0.85: vis[i] = 'S'
    elif front[i] > fr_hi: vis[i] = 'E'
    elif front[i] < fr_lo: vis[i] = 'O' if openness[i] > 0.4 else 'U'
    else: vis[i] = 'A'
# lip closures: short loudness dips between two voiced peaks (b, m, p, and syllable breaks)
for i in range(3, n - 3):
    if silent[i]: continue
    l, r = db[i - 3:i].max(), db[i + 1:i + 4].max()
    if db[i] < min(l, r) - 8 and db[i] <= db[i - 1] and db[i] <= db[i + 1]:
        vis[i] = 'M'
# remove 1-frame flickers (a shape must hold at least 2 frames = 33 ms)
for i in range(1, n - 1):
    if vis[i] != vis[i - 1] and vis[i] != vis[i + 1] and vis[i] != 'M': vis[i] = vis[i - 1]

#         w    h   c    r    tT   tB
SHAPE = {'X': (20, 0, 0, .6, 0, 0), 'M': (17, 0, 1, .6, 0, 0),
         'A': (22, 30, 0, .75, .22, 0), 'E': (28, 17, -2, .5, .34, .14),
         'O': (16, 25, 1, 1.0, .08, 0), 'U': (11, 12, 1, 1.0, 0, 0),
         'S': (25, 8, -1, .5, .5, .45)}
tgt = np.zeros((n, 6))
for i in range(n):
    s = np.array(SHAPE[vis[i]], dtype=float)
    if vis[i] not in 'XM': s[1] *= 0.35 + 0.65 * openness[i]
    tgt[i] = s

# --- smoothing: fast attack, softer release, very fast closures (coarticulation) ---
out = np.zeros_like(tgt); cur = tgt[0].copy()
for i in range(n):
    t = tgt[i]
    k = np.where(t > cur, 0.6, 0.38)
    if vis[i] == 'M': k[1] = 0.8
    cur = cur + (t - cur) * k
    out[i] = cur
lead = int(round(a.lead * FPS))
if lead > 0: out = np.vstack([out[lead:], np.repeat(out[-1:], lead, 0)])

env30 = openness[::2] * (~silent[::2])
with open(a.out, 'w') as fh:
    fh.write('window.VOICE_MOUTH={fps:%d,f:%s};\n' % (FPS, json.dumps([[round(v, 1) for v in row] for row in out], separators=(',', ':'))))
    fh.write('window.VOICE_ENV=%s;\n' % json.dumps([round(float(v), 3) for v in env30], separators=(',', ':')))

# --- phrase boundaries (for scene cuts and captions) ---
phrases, start, gap = [], None, 0
minp = int(a.min_pause * FPS)
for i in range(n):
    if not silent[i]:
        if start is None: start = i
        gap = 0
    elif start is not None:
        gap += 1
        if gap >= minp: phrases.append([round(start / FPS, 2), round((i - gap + 1) / FPS, 2)]); start, gap = None, 0
if start is not None: phrases.append([round(start / FPS, 2), round((n - gap) / FPS, 2)])
counts = {v: int((vis == v).sum()) for v in SHAPE}
print(f'{n / FPS:.2f}s  frames={n}  visemes={counts}')
for p in phrases: print(f'  phrase {p[0]:6.2f} -> {p[1]:6.2f}')
if a.phrases:
    with open(a.phrases, 'w') as fh: json.dump(phrases, fh)
