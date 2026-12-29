#!/usr/bin/env python3
"""Turn a raw ElevenLabs take into voice.mp3 + words.json (when every word starts and ends).

    python3 tools/take.py TAKE.mp3 ../VIDEO --dry                    only measures: run it on both takes and choose
    python3 tools/take.py TAKE.mp3 ../VIDEO [--tempo 1.05] [--comma .16] [--stop .3] [--start .47] [--level 5]

The voice itself is never changed: long pauses get shorter and, with --tempo, it plays a little faster.
1. Finds every word of ../VIDEO/narration.txt in the take and says which ones it does not hear well.
2. Shortens the pauses longer than --comma (inside a sentence) or --stop (after . ? ! and "..."). If the take opens with a
   breath, it says so: --start SECONDS begins there, so the first word lands with the first picture.
   --level 5 turns up the whispered sentences until none is more than 5 dB under the normal ones (only the volume).
   ../VIDEO/pauses.json (optional) sets some pauses by hand, longer or shorter, when the picture needs them:
   [["is your eardrum.", 0.2], ["But wait.", 0.9], ...] = the words before the pause, in the order they are said, and its seconds.
3. Writes ../VIDEO/voice.mp3, finds the words again in it → ../VIDEO/words.json, and runs tools/voice.py → voice_env.js.
Then: node gen.js in the video's folder.

Needs numpy and onnxruntime (pip install numpy onnxruntime). The word finder (95 MB) downloads once from
https://huggingface.co/Xenova/wav2vec2-base-960h to ~/.cache/mauricio-w2v, or use --model FOLDER.
"""
import sys, os, json, re, subprocess, urllib.request, hashlib
import numpy as np
import onnxruntime as ort

args = sys.argv[1:]
FLAGS = {'--start': '0', '--tempo': '1', '--comma': '.16', '--stop': '.3', '--level': '0', '--model': os.path.expanduser('~/.cache/mauricio-w2v')}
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

def listen(x, step=40, side=2):
    """The letters heard in every 20 ms. A long take goes in pieces of 40 s that overlap 2 s, or it would not fit in memory."""
    run = lambda v: net.run(None, {net.get_inputs()[0].name: v[None]})[0][0]
    if len(x) < 100 * 16000: return run(x)
    out = []
    for a in range(0, len(x), step * 16000):
        p, q = max(0, a - side * 16000), min(len(x), a + (step + side) * 16000); y = run(x[p:q]); k0 = (a - p) // 320
        out.append(y[k0:] if q == len(x) else y[k0:k0 + step * 50])
        if q == len(x): break
    return np.concatenate(out)

def find(f):
    """[start, end, word, score] of every word in a file; score 0 = clear, under -4 = not heard. Kept next to the model, so --dry and the real run listen once."""
    kept = os.path.join(MODEL, 'heard-' + hashlib.md5(open(f, 'rb').read() + ' '.join(WORDS).encode()).hexdigest() + '.json')
    if os.path.exists(kept): return json.load(open(kept))
    raw, x = load(f, 16000), load(f, 16000, *LEVEL)
    x = (x - x.mean()) / (x.std() + 1e-7)
    L = listen(x)
    L = L - L.max(1, keepdims=True)
    T, own = [], []
    for i, w in enumerate(WORDS):
        if i: T.append(vocab['|']); own.append(-1)
        for ch in re.sub(r"[^A-Z']", '', w.upper()): T.append(vocab[ch]); own.append(i)
    N, M, B = len(L), len(T), vocab['<pad>']
    # a letter nobody pronounces (the t of "it.") must not land in the middle of a pause
    db = np.array([20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-6) for v in np.array_split(raw, N)]); mute = db < np.percentile(db, 95) - 28
    P = L[:, T] - np.outer(mute, [k >= 0 for k in own]).astype(np.float32) * 8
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
    # the first word of a sentence, not heard well and stuck to the end of the one before: it goes after the pause, where there is sound
    for p, w, n in zip(out, out[1:], out[2:]):
        if w[3] >= -4 or not re.search(r'[.?!]$', p[2]): continue
        runs, s0 = [], None
        for f in range(p[1], n[0] + 1):
            if f < n[0] and mute[f]: s0 = f if s0 is None else s0
            elif s0 is not None: runs.append((s0, f)); s0 = None
        if not runs: continue
        a, b = max(runs, key=lambda r: r[1] - r[0])
        if b - a >= 4 and n[0] - b >= 2 and w[0] < b: w[0] = b; w[1] = max(b + 2, min([r[0] for r in runs if r[0] > b] + [n[0]]))
    out = [[w[0] * k, w[1] * k, *w[2:]] for w in out]
    # soft starts (w, y, vowels) are heard late: after a pause, a word starts where its sound starts
    e = np.array([20 * np.log10(np.sqrt((raw[i:i + 160] ** 2).mean()) + 1e-6) for i in range(0, len(raw) - 160, 160)]); floor = np.percentile(e, 95) - 22
    for p, w in zip(out, out[1:]):
        f = int(w[0] * 100); low = max(int(p[1] * 100) + 2, f - 20)
        while f > low and e[min(f, len(e)) - 1] > floor: f -= 1
        if f > low: w[0] = min(w[0], f / 100)
    out = [[round(w[0], 3), round(w[1], 3), *w[2:]] for w in out]; json.dump(out, open(kept, 'w'))
    return out

W = find(take); x = load(take, SR)
BY_HAND = {}   # index of the word before the pause → seconds
f = os.path.join(video, 'pauses.json')
if os.path.exists(f):
    same = lambda w: re.sub(r'[^a-z0-9]', '', w.lower()); i = 0
    for words, secs in json.load(open(f)):
        q = [same(w) for w in words.split()]
        while i + len(q) <= len(W) and [same(w[2]) for w in W[i:i + len(q)]] != q: i += 1
        if i + len(q) > len(W): sys.exit(f'pauses.json: "{words}" is not in the narration, or it comes before the previous one')
        i += len(q); BY_HAND[i - 1] = float(secs)
weak = [(w[2], w[3]) for w in W if w[3] < -4]
print(f'{len(W)} words, {len(x) / SR:.2f} s raw. Not clear: ' + (', '.join(f'{w} ({s})' for w, s in weak) if weak else 'none'))

if float(opt('--level')):   # one volume per sentence, changing only in the pauses
    ends = [i for i, w in enumerate(W) if re.search(r'[.?!]$', w[2])]; sent = [(p + 1, q) for p, q in zip([-1] + ends, ends)]
    db = np.array([20 * np.log10(np.sqrt((x[int(W[a][0] * SR):int(W[b][1] * SR)] ** 2).mean()) + 1e-6) for a, b in sent]); up = np.clip(np.median(db) - float(opt('--level')) - db, 0, 9)
    at, g = [0], [up[0]]
    for (a, b), u in zip(sent, up): at += [max(at[-1], W[a][0] - .06), W[b][1] + .06]; g += [u, u]
    x = x * 10 ** (np.interp(np.arange(len(x)) / SR, at, g) / 20).astype(np.float32); print(f'{(up > .5).sum()} quiet sentences turned up, the most {up.max():.1f} dB')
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
more = []   # (second of the take, seconds of silence to add there)
for i, (p, q) in enumerate(zip(W, W[1:])):
    if q[0] - p[1] < .2 and i not in BY_HAND: continue
    a, b = quiet(p[1], q[0]) if q[0] - p[1] > .03 else ((p[1] + q[0]) / 2,) * 2
    if b <= a: a = b = (p[1] + q[0]) / 2
    goal = BY_HAND.get(i, STOP if re.search(r'[.?!]$', p[2]) else COMMA); m = (a + b) / 2
    if i in BY_HAND and goal > b - a + .02: more.append((m, goal - (b - a)))
    elif b - a > goal + (0 if i in BY_HAND else .03):
        h = (b - a - goal) / 2; cuts.append((m - h, m + h)); big.append((p[2], round(b - a, 2)))
end = min(len(x) / SR, W[-1][1] + .35); keep = []; p = 0
for a, b in cuts: keep.append((p, a)); p = b
keep = [s for s in keep + [(p, end)] if s[1] > s[0] + .01]
for at, secs in more:   # an added silence is a kept piece too: (None, seconds)
    k = next(k for k, (a, b) in enumerate(keep) if a is not None and a <= at <= b); a, b = keep[k]; keep[k:k + 1] = [(a, at), (None, secs), (at, b)]
fade = int(.008 * SR); y = np.zeros(0, np.float32)
for a, b in keep:
    z = np.zeros(int(b * SR), np.float32) if a is None else x[int(a * SR):int(b * SR)].copy()
    if len(y):   # an 8 ms crossfade, so the joint does not click
        r = np.linspace(0, 1, fade); y[-fade:] = y[-fade:] * r[::-1] + z[:fade] * r; z = z[fade:]
    y = np.concatenate([y, z])
y[:fade] *= np.linspace(0, 1, fade)
print(f'pauses shortened: {len(big)}  ' + ' '.join(f'{w}({s})' for w, s in big) + (f'  by hand: {len(BY_HAND)}, silence added: {sum(s for _, s in more):.1f} s' if BY_HAND else ''))
print(f'{len(y) / SR:.2f} s without them → {len(y) / SR / TEMPO:.2f} s at --tempo {TEMPO:g}')
if '--dry' in args: sys.exit()

out = os.path.join(video, 'voice.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', f'atempo={TEMPO},alimiter=limit=0.97:level=false',
    '-c:a', 'libmp3lame', '-b:a', '192k', out], input=y.astype(np.float32).tobytes(), check=True)
# the times of the take, moved by what was cut and sped up; the words found in the new file only check them
def moved(t):
    done = 0
    for a, b in keep:
        if a is None: done += b - fade / SR; continue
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
