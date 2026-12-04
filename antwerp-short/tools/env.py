"""Builds voice_env.js (mouth opening per frame, 30 fps) and caps.js (1–2 word reel captions)
from voice.mp3 and tools/words.json (faster-whisper word timestamps).
Usage: python3 tools/env.py"""
import json, re, subprocess
import numpy as np

SR, FPS = 48000, 30
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'voice.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32).astype(np.float64)
hop = SR // FPS
n = len(a) // hop
rms = np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2)) for i in range(n)])
floor = np.percentile(rms, 30) * 1.2
top = np.percentile(rms, 96)
env = np.clip((rms - floor) / (top - floor), 0, 1) ** .8
open('voice_env.js', 'w').write('window.VOICE_ENV=' + json.dumps([round(float(x), 3) for x in env]) + ';\n')

W = json.load(open('tools/words.json'))
# merge split tokens ("half" + "-eaten")
M = []
for s, e, w in W:
    if w.startswith('-') and M:
        M[-1][1] = e; M[-1][2] += w
    else:
        M.append([s, e, w])
RED = {'sandwich', 'dna', 'never', 'panicked', 'caught', 'police', 'empty', 'found'}
YEL = {'10', 'ten', '2003', '100', 'million', 'hairspray', 'camera', 'code', 'diamonds', 'diamond', 'gold', 'jewels',
       'dollars', 'years', 'heist', 'antwerp', 'vault', 'notarbartolo', 'salami', 'forest', 'trash', 'two', 'tiny'}
def col(w):
    k = re.sub(r'[^a-z0-9-]', '', w.lower())
    return 'r' if k in RED else 'y' if k in YEL else 'w'
groups, cur = [], []
for i, (s, e, w) in enumerate(M):
    cur.append([round(s, 2), round(e, 2), w, col(w)])
    nxt = M[i+1] if i + 1 < len(M) else None
    gap = (nxt[0] - e) if nxt else 9
    if len(cur) >= 2 or re.search(r'[.,?!]$', w) or gap > .3 or len(w) > 8 or (nxt and len(nxt[2]) > 8):
        groups.append(cur); cur = []
if cur: groups.append(cur)
open('caps.js', 'w').write('const CAPS=' + json.dumps(groups) + ';\n')
print(len(env), 'frames,', len(groups), 'caption groups; last word ends', M[-1][1])
