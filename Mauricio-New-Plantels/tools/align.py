"""Align a known script to a TTS voiceover WITHOUT a speech recogniser (no model download needed).

  python3 tools/align.py voice.mp3 units.txt out.json [--tempo 1.15 --save sped.mp3] [--force 18:42.2,19:44.2]

units.txt  = one script unit (sentence / caption phrase) per line, in order.
             {SHOWN|SPOKEN} = a word shown one way and said another, e.g. {1930.|nineteen thirty.} or {99%|Ninety-nine percent}:
             syllables come from SPOKEN, the output word (and so the caption) is SHOWN.
--tempo X  = first time-compress the voice by X (ffmpeg atempo) and align on the result (use --save to keep it).
--force U:T = unit U (1-based) starts at the pause nearest T seconds. Use it when the printed table is wrong somewhere
             (a unit far too fast or too slow for its syllables): find the real start by ear or from the pitch, then re-run.

How: the voice envelope gives the silences (gaps). Dynamic programming picks, for every unit, the gap where it ends so that the
SPEECH time between two chosen gaps best matches the unit's syllable count x a global seconds-per-syllable rate (re-estimated
a few times). Words inside a unit are then spread over its speech time by syllables (comma pauses are skipped naturally).
Accuracy: units ~ +-0.05 s, words ~ +-0.12 s. Good enough for captions and cuts; not a phoneme aligner.

out.json = {"total": s, "rate": s/syllable, "units": [{"text","start","end","words":[{"w","start","end"}]}], "gaps": [[start,end]...]}
"""
import json, re, subprocess, sys
import numpy as np

SR = 16000
args = [a for a in sys.argv[1:]]
def opt(name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
tempo = float(opt('--tempo', 1.0)); save = opt('--save')
force = {int(k) - 1: float(v) for k, v in (p.split(':') for p in opt('--force', '').split(',') if p)}
src, units_file, out = args[:3]
if tempo != 1.0:
    dst = save or '/tmp/_aligned_tmp.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'atempo={tempo}', '-c:a', 'libmp3lame', '-q:a', '2', dst], check=True)
    src = dst
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
HOP = SR // 100                                   # 10 ms
n = len(x) // HOP
rms = np.sqrt(np.mean(x[:n * HOP].reshape(n, HOP) ** 2, axis=1))
ref = np.percentile(rms[rms > 1e-4], 90)
sp = rms > ref * 0.035                            # speech mask (10 ms frames)
# close tiny dropouts (<40 ms) inside words, then find gaps >= 90 ms
MING = 9
gaps, i = [], 0
while i < n:
    if not sp[i]:
        j = i
        while j < n and not sp[j]: j += 1
        if j - i >= MING and i > 0 and j < n: gaps.append((i, j))
        i = j
    else: i += 1
first = int(np.argmax(sp)); last = n - int(np.argmax(sp[::-1]))
gaps = [g for g in gaps if g[0] > first and g[1] < last]
M = len(gaps)
cum = np.concatenate([[0], np.cumsum(sp)])        # speech frames prefix sum
def speech_between(a, b): return (cum[b] - cum[a]) / 100.0

def syl(w):
    w = re.sub(r"[^a-z']", '', w.lower())
    if not w: return 0
    k = len(re.findall(r'[aeiouy]+', w))
    if w.endswith('e') and not w.endswith(('le', 'ee', 'ie')) and k > 1: k -= 1
    if w.endswith('ed') and not w.endswith(('ted', 'ded')) and k > 1: k -= 1
    return max(1, k)
units = [l.strip() for l in open(units_file, encoding='utf-8') if l.strip()]
def tokens(u):                                     # -> [(shown, spoken)]; {SHOWN|SPOKEN} groups stay one caption word
    return [tuple(t[1:-1].split('|', 1)) if t.startswith('{') else (t, t) for t in re.findall(r'\{[^}]*\}|\S+', u)]
words = [tokens(u) for u in units]
units = [' '.join(sh for sh, _ in ws) for ws in words]
def tsyl(tok): return sum(syl(w) for w in tok[1].split())
ns = np.array([sum(tsyl(t) for t in ws) for ws in words], dtype=float)
U = len(units)
# boundaries: B[0] = start of speech, B[1..M] = gap k (cut at its middle), B[M+1] = end of speech
pos = [first] + [(g[0] + g[1]) // 2 for g in gaps] + [last]
glen = [0] + [(g[1] - g[0]) / 100.0 for g in gaps] + [0]
fstart = {u: 1 + int(np.argmin([abs(p / 100.0 - t) for p in pos[1:M + 1]])) for u, t in force.items() if 0 < u < len(units) and M}
r = speech_between(first, last) / ns.sum()
for it in range(4):
    INF = 1e18
    dp = np.full((U + 1, M + 2), INF); bk = np.zeros((U + 1, M + 2), dtype=int); dp[0][0] = 0
    for u in range(1, U + 1):
        pred = ns[u - 1] * r
        for b in range(1, M + 2):
            if u < U and b == M + 1: continue
            if u == U and b != M + 1: continue
            best, arg = INF, 0
            for a in range(0, b):
                if dp[u - 1][a] >= INF: continue
                if (u - 1) in fstart and a != fstart[u - 1]: continue
                if u in fstart and b != fstart[u]: continue
                s = speech_between(pos[a], pos[b])
                c = dp[u - 1][a] + ((s - pred) / (pred + .25)) ** 2 - .6 * min(glen[b], .5) * (u < U)
                if c < best: best, arg = c, a
            dp[u][b], bk[u][b] = best, arg
    cuts = [M + 1]
    for u in range(U, 0, -1): cuts.append(bk[u][cuts[-1]])
    cuts = cuts[::-1]                              # B indices: cuts[0]=0 ... cuts[U]=M+1
    tot_s = sum(speech_between(pos[cuts[u]], pos[cuts[u + 1]]) for u in range(U))
    r = tot_s / ns.sum()

res = []
for u in range(U):
    a, b = pos[cuts[u]], pos[cuts[u + 1]]
    # unit start/end = first/last speech frame inside [a, b)
    idx = np.nonzero(sp[a:b])[0]
    s0, s1 = (a + idx[0]) / 100.0, (a + idx[-1] + 1) / 100.0
    # words spread by syllables over the unit's SPEECH time
    st, en = int(round(s0 * 100)), int(round(s1 * 100)); sp_total = speech_between(st, en)
    wl = np.array([tsyl(w) + .35 for w in words[u]]); wl = wl / wl.sum()
    edges = np.concatenate([[0], np.cumsum(wl)]) * sp_total
    def at(sec_speech):                            # speech-time offset -> absolute time
        target = cum[st] + sec_speech * 100.0
        f = int(np.searchsorted(cum, target, side='left')); return min(max(f, st), en) / 100.0
    ws = [{'w': words[u][k][0], 'start': round(at(edges[k]), 3), 'end': round(at(edges[k + 1]), 3)} for k in range(len(words[u]))]
    res.append({'text': units[u], 'start': round(s0, 3), 'end': round(s1, 3), 'words': ws})
json.dump({'total': round(n / 100.0, 3), 'rate': round(r, 4), 'units': res, 'gaps': [[a / 100.0, b / 100.0] for a, b in gaps]}, open(out, 'w'), indent=1)
print(f'{src}: {n/100:.2f} s, {M} gaps, {r*1000:.0f} ms/syllable')
for k, u in enumerate(res):
    print(f"{k+1:2d} [{u['start']:6.2f} - {u['end']:6.2f}] {u['end']-u['start']:4.2f}s  {u['text'][:60]}")
