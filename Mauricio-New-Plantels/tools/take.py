#!/usr/bin/env python3
"""Turn a raw ElevenLabs take into voice.mp3 + words.json (when every word starts and ends).

    python3 tools/take.py TAKE.mp3 ../VIDEO --dry                    only measures: run it on both takes and choose
    python3 tools/take.py TAKE.mp3 ../VIDEO [--tempo 1.05] [--comma .16] [--stop .3] [--start .47]

The voice itself is never changed: long pauses get shorter and, with --tempo, it plays a little faster.
1. Finds every word of ../VIDEO/narration.txt in the take and says which ones it does not hear well.
2. Shortens the pauses longer than --comma (inside a sentence) or --stop (after . ? ! and "..."). If the take opens with a
   breath, it says so: --start SECONDS begins there, so the first word lands with the first picture.
3. Writes ../VIDEO/voice.mp3, finds the words again in it → ../VIDEO/words.json, and runs tools/voice.py → voice_env.js.
Then: node gen.js in the video's folder.

Needs numpy and onnxruntime (pip install numpy onnxruntime). The word finder (95 MB) downloads once from
https://huggingface.co/Xenova/wav2vec2-base-960h to ~/.cache/mauricio-w2v, or use --model FOLDER.
"""
import sys, os, json, re, subprocess, urllib.request
import numpy as np
import onnxruntime as ort

args = sys.argv[1:]
FLAGS = {'--start': '0', '--tempo': '1', '--comma': '.16', '--stop': '.3', '--model': os.path.expanduser('~/.cache/mauricio-w2v')}
opt = lambda k: args[args.index(k) + 1] if k in args else FLAGS[k]
files = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] not in FLAGS)]
if len(files) != 2:
    sys.exit(__doc__)
take, video = files
TEMPO, COMMA, STOP, MODEL = float(opt('--tempo')), float(opt('--comma')), float(opt('--stop')), opt('--model')
SR = 44100

os.makedirs(MODEL, exist_ok=True)
for name, src in (('vocab.json', 'vocab.json'), ('model_quantized.onnx', 'onnx/model_quantized.onnx')):
    f = os.path.join(MODEL, name)
    if not os.path.exists(f):
        print('downloading', name)
        urllib.request.urlretrieve('https://huggingface.co/Xenova/wav2vec2-base-960h/resolve/main/' + src, f + '.part')
        os.replace(f + '.part', f)
vocab = json.load(open(os.path.join(MODEL, 'vocab.json')))
so = ort.SessionOptions(); so.intra_op_num_threads = 4
net = ort.InferenceSession(os.path.join(MODEL, 'model_quantized.onnx'), so)

def load(f, sr, *af):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, *af, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
LEVEL = ('-af', 'highpass=f=60,dynaudnorm=f=250:g=5:m=60:p=0.9')   # only to listen: quiet or whispered words come up to the level of the rest

# the words as they are written, with their punctuation (the captions need it) and without the [tags]
text = re.sub(r'\[[^\]]*\]', ' ', open(os.path.join(video, 'narration.txt')).read()).replace('…', '... ')
WORDS = [re.sub(r'[“”"]', '', w) for w in text.split() if re.search(r'[A-Za-z]', w)]

def find(f):
    """[start, end, word, score] of every word in a file; score 0 = clear, under -4 = not heard."""
    raw, x = load(f, 16000), load(f, 16000, *LEVEL)
    x = (x - x.mean()) / (x.std() + 1e-7)
    L = net.run(None, {net.get_inputs()[0].name: x[None]})[0][0]
    L = L - L.max(1, keepdims=True)
    T, own = [], []
    for i, w in enumerate(WORDS):
        if i: T.append(vocab['|']); own.append(-1)
        for ch in re.sub(r"[^A-Z']", '', w.upper()): T.append(vocab[ch]); own.append(i)
    N, M, B = len(L), len(T), vocab['<pad>']
    # a letter nobody pronounces (the t of "it.") must not land in the middle of a pause
    db = np.array([20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-6) for v in np.array_split(raw, N)]); mute = db < np.percentile(db, 95) - 28
    P = L[:, T] - 8 * np.outer(mute, [k >= 0 for k in own])
    D = np.full(M + 1, -1e9); D[0] = 0; back = np.zeros((N + 1, M + 1), np.int8)
    for t in range(1, N + 1):
        stay = D + L[t - 1, B]; stay[1:] = np.maximum(stay[1:], D[1:] + P[t - 1])
        move = np.full(M + 1, -1e9); move[1:] = D[:-1] + P[t - 1]
        back[t] = move > stay; D = np.maximum(stay, move)
    frames = [[] for _ in T]; j, f = M, N
    while f > 0 and j > 0:
        if back[f, j]: frames[j - 1].append(f - 1); j -= 1
        elif P[f - 1, j - 1] > L[f - 1, B]: frames[j - 1].append(f - 1)
        f -= 1
    k = len(x) / 16000 / N; out = []
    for i, w in enumerate(WORDS):
        idx = [m for m in range(M) if own[m] == i]; q = [v for m in idx for v in frames[m]]
        score = float(np.mean([max(L[v, T[m]] for v in frames[m]) for m in idx if frames[m]])) if q else -99
        out.append([min(q), max(q) + 1, w, round(score, 1)] if q else [0, 0, w, -99])
    # a word with a stop or a comma ends where its pause starts; one that was not heard well goes before that pause
    for p, w, n in zip(out, out[1:], out[2:] + [[N, N]]):
        if not re.search(r'[.,:?!]$', w[2]): continue
        run, best, lost = 0, (0, 0), w[3] < -4
        for f in range(p[1], n[0]) if lost else range(w[0], w[1]):
            run = run + 1 if mute[f] else 0
            if run > best[1] - best[0]: best = (f + 1 - run, f + 1)
        if best[1] - best[0] >= 6 and w[1] > best[0]:
            w[1] = max(best[0], p[1] + 2); w[0] = max(p[1], min(w[0], w[1] - 5))
    out = [[w[0] * k, w[1] * k, *w[2:]] for w in out]
    # soft starts (w, y, vowels) are heard late: after a pause, a word starts where its sound starts
    e = np.array([20 * np.log10(np.sqrt((raw[i:i + 160] ** 2).mean()) + 1e-6) for i in range(0, len(raw) - 160, 160)]); floor = np.percentile(e, 95) - 22
    for p, w in zip(out, out[1:]):
        f = int(w[0] * 100); low = max(int(p[1] * 100) + 2, f - 20)
        while f > low and e[min(f, len(e)) - 1] > floor: f -= 1
        if f > low: w[0] = min(w[0], f / 100)
    return [[round(w[0], 3), round(w[1], 3), *w[2:]] for w in out]

W = find(take); x = load(take, SR)
weak = [(w[2], w[3]) for w in W if w[3] < -4]
print(f'{len(W)} words, {len(x) / SR:.2f} s raw. Not clear: ' + (', '.join(f'{w} ({s})' for w, s in weak) if weak else 'none'))

# pauses: the quietest stretch between two words, shortened from its middle
hop = SR // 100
E = np.array([20 * np.log10(np.sqrt((x[k:k + hop] ** 2).mean()) + 1e-6) for k in range(0, len(x) - hop, hop)])
def quiet(a, b):
    best, s = (0, 0), None
    for k in range(int(a * 100), min(int(b * 100), len(E) - 1) + 1):
        if k < int(b * 100) and E[k] < -30: s = k if s is None else s
        else:
            if s is not None and k - s > best[1] - best[0]: best = (s, k)
            s = None
    return best[0] / 100, best[1] / 100
a, b = quiet(0, W[0][0]); begin = float(opt('--start')) or max(0, b - .05); cuts = [(0, begin)]; big = []
if W[0][0] - begin > .2: print(f'{W[0][0] - begin:.2f} s of breath or noise before "{W[0][2]}": --start {W[0][0] - .07:.2f} skips it')
for p, q in zip(W, W[1:]):
    if q[0] - p[1] < .2: continue
    a, b = quiet(p[1], q[0]); goal = STOP if re.search(r'[.?!]$', p[2]) else COMMA
    if b - a > goal + .03:
        m, h = (a + b) / 2, (b - a - goal) / 2; cuts.append((m - h, m + h)); big.append((p[2], round(b - a, 2)))
end = min(len(x) / SR, W[-1][1] + .35); keep = []; p = 0
for a, b in cuts: keep.append((p, a)); p = b
keep = [s for s in keep + [(p, end)] if s[1] > s[0] + .01]
fade = int(.008 * SR); y = np.zeros(0, np.float32)
for a, b in keep:
    z = x[int(a * SR):int(b * SR)].copy()
    if len(y):   # an 8 ms crossfade, so the joint does not click
        r = np.linspace(0, 1, fade); y[-fade:] = y[-fade:] * r[::-1] + z[:fade] * r; z = z[fade:]
    y = np.concatenate([y, z])
y[:fade] *= np.linspace(0, 1, fade)
print(f'pauses shortened: {len(big)}  ' + ' '.join(f'{w}({s})' for w, s in big))
print(f'{len(y) / SR:.2f} s without them → {len(y) / SR / TEMPO:.2f} s at --tempo {TEMPO:g}')
if '--dry' in args: sys.exit()

out = os.path.join(video, 'voice.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', f'atempo={TEMPO},alimiter=limit=0.97:level=false',
    '-c:a', 'libmp3lame', '-b:a', '192k', out], input=y.astype(np.float32).tobytes(), check=True)
# the times of the take, moved by what was cut and sped up; the words found in the new file only check them
def moved(t):
    done = 0
    for a, b in keep:
        if t < b: return (done + max(0, t - a)) / TEMPO
        done += b - a - fade / SR   # every joint overlaps by one crossfade
    return done / TEMPO
V = [[round(moved(w[0]), 3), round(moved(w[1]), 3), w[2], w[3]] for w in W]
off = [(round(abs(p[0] - q[0]), 2), p[2]) for p, q in zip(V, find(out))]
print(f'the two clocks differ {np.median([d for d, _ in off]):.2f} s; the most: ' + ', '.join(f'{w} ({d})' for d, w in sorted(off, reverse=True)[:3]))
W = V
with open(os.path.join(video, 'words.json'), 'w') as f:
    f.write('[\n' + ',\n'.join('  ' + json.dumps(w[:3]) for w in W) + '\n]\n')
subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice.py'), out, os.path.join(video, 'voice_env.js')], check=True, stdout=subprocess.DEVNULL)
print(f'→ {out}, words.json, voice_env.js. Last word ends at {W[-1][1]:.2f} s')
