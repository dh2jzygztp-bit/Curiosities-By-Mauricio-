#!/usr/bin/env python3
"""How much happens in every sentence of a finished video.

    python3 tools/pace.py ../VIDEO/out/VIDEO.mp4 ../VIDEO/words.json ../VIDEO/narration.txt [--story 9]

For each sentence of the narration: when it starts, how long it lasts, how many cuts it has, how much
the picture moves and which half second is the stillest one. The captions and the progress bar are left out,
so a caption changing over a still drawing does not count as movement.
--story N  the number of the last sentence of the story (the last problem solved); everything after it is "tail".
"""
import sys, json, re, subprocess
import numpy as np

args = [a for k, a in enumerate(sys.argv) if k and not a.startswith('--') and sys.argv[k-1] != '--story']
mp4, words, narr = args[:3]
story = int(sys.argv[sys.argv.index('--story') + 1]) if '--story' in sys.argv else None
size = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', mp4], capture_output=True, text=True, check=True).stdout.strip().split(',')
WIDE = int(size[0]) > int(size[1])                                          # a long horizontal video
FPS, W, H = (15, 192, 108) if WIDE else (15, 108, 192)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-an', '-vf', f'fps={FPS},scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
keep = np.ones(H, bool); keep[slice(93, 105) if WIDE else slice(132, 148)] = False; keep[184:] = False   # captions (y ~1330-1470, or ~986 in a wide one) and progress bar
d = np.abs(np.diff(v[:, keep], axis=0)).mean((1, 2)); d = np.concatenate([[d[0]], d])
TOTAL = len(v) / FPS

W_ = json.load(open(words))
text = re.sub(r'\[[^\]]*\]', ' ', open(narr).read()).replace('…', '... ')
sents = [s for s in re.split(r'(?<=[.?!])\s+(?=[A-Z])', re.sub(r'\s+', ' ', text).strip()) if s]
i, rows = 0, []
for s in sents:
    n = len([q for q in s.split() if re.search(r'\w', q)])
    a = W_[i][0]; i = min(i + n, len(W_)); rows.append([a, s, n])
if i != len(W_): print(f'(words: {len(W_)} timed, {i} in the text)')
cut = lambda k: d[k] > 22 and d[k] > 2.2 * np.median(d[max(0, k - 5):k + 6])
print(f'{mp4.split("/")[-1]}  {TOTAL:.1f} s  {len(sents)} sentences')
print(' #  start  secs  cuts  move  stillest 0.5 s')
still = []
for q, (a, s, n) in enumerate(rows):
    a = 0 if q == 0 else a; b = rows[q + 1][0] if q + 1 < len(rows) else TOTAL
    k0, k1 = int(a * FPS), max(int(a * FPS) + 1, int(b * FPS)); seg = d[k0:k1]
    w = 7; roll = np.array([d[k:k + w].mean() for k in range(k0, max(k0 + 1, k1 - w))]); m = int(roll.argmin())
    cuts = sum(cut(k) for k in range(max(1, k0), k1)); flag = ' <- still' if roll.min() < 1.2 else ''
    if flag: still.append(q + 1)
    print(f'{q+1:2d}  {a:5.1f}  {b-a:4.1f}  {cuts:4d}  {seg.mean():4.1f}  {roll.min():4.1f} at {(k0+m)/FPS:5.1f}{flag}   {s[:78]}')
print(f'mean movement {d.mean():.1f} | half seconds with almost nothing moving: {100*np.mean([d[k:k+7].mean()<1.2 for k in range(len(d)-7)]):.0f} %')
if story: a = rows[story][0] if story < len(rows) else W_[-1][1]; print(f'story ends at {a:.1f} s; tail {TOTAL-a:.1f} s = {100*(TOTAL-a)/TOTAL:.0f} % of the video')
if still: print('still sentences:', still)
