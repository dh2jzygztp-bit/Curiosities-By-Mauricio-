#!/usr/bin/env python3
"""Voice -> lip-sync + caption timing for Curiosities By Mauricio shorts.

    python3 tools/voice_sync.py voice.mp3 script_elevenlabs.txt voice_sync.js

Writes window.VOICE = {
  fps, dur,
  open[], wide[], round[], teeth[]   per-frame mouth parameters (0..1)
  nod[]                              per-frame emphasis (syllable onsets) for head motion
  phrases: [[start, end], ...]       detected speech phrases
  lines:   [{s, e, text, tag}]       script lines (ElevenLabs tags stripped) aligned to the audio
}

How it works (numpy only, no ML): 50 ms analysis windows every frame.
  open  <- loudness (dB, normalised to this voice's own range), with closures forced
           where the energy dips sharply between syllables (M/B/P sounds).
  wide  <- high vowel brightness (2nd formant region) -> "ee / eh" shapes.
  round <- dark vowel (energy concentrated low)       -> "oo / oh" shapes.
  teeth <- hiss energy 4-9 kHz (s, sh, f, th, ch)     -> teeth visible, mouth narrow.
Then smoothed with a fast attack / slower release and shifted ~1 frame EARLY, because
animators lead the sound slightly: the eye reads a mouth that arrives late as "dubbed".
"""
import json, re, subprocess, sys
import numpy as np

FPS = 30
SR = 16000
LEAD_FRAMES = 1          # mouth leads audio by this many frames
MIN_PAUSE = 0.16         # seconds of silence that split two phrases


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def smooth(x, attack, release):
    y = np.zeros_like(x); v = 0.0
    for i, s in enumerate(x):
        k = attack if s > v else release
        v += (s - v) * k; y[i] = v
    return y


def norm(x, lo_p, hi_p, mask):
    ref = x[mask] if mask.any() else x
    lo, hi = np.percentile(ref, lo_p), np.percentile(ref, hi_p)
    return np.clip((x - lo) / max(hi - lo, 1e-9), 0, 1)


def analyse(sig):
    hop = SR // FPS; win = int(SR * 0.05)
    n = int(np.ceil(len(sig) / hop))
    pad = np.pad(sig, (win // 2, win + hop))
    w = np.hanning(win)
    freqs = np.fft.rfftfreq(win, 1 / SR)
    band = lambda a, b: (freqs >= a) & (freqs < b)
    B_LOW, B_F1, B_F2, B_HISS = band(80, 300), band(300, 1000), band(1000, 3000), band(4000, 8000)
    rms = np.zeros(n); f1 = np.zeros(n); f2 = np.zeros(n); hiss = np.zeros(n); low = np.zeros(n)
    for i in range(n):
        seg = pad[i * hop: i * hop + win]
        if len(seg) < win: break
        p = np.abs(np.fft.rfft(seg * w)) ** 2
        tot = p.sum() + 1e-12
        rms[i] = np.sqrt(np.mean(seg ** 2))
        low[i] = p[B_LOW].sum() / tot; f1[i] = p[B_F1].sum() / tot
        f2[i] = p[B_F2].sum() / tot; hiss[i] = p[B_HISS].sum() / tot
    db = 20 * np.log10(rms + 1e-7)
    floor = np.percentile(db, 8)
    voiced = db > floor + 12
    loud = norm(db, 10, 97, voiced)
    loud[~voiced] = 0

    # --- mouth opening: loudness, minus hiss (fricatives are loud-ish but the jaw is nearly shut)
    is_hiss = (hiss > 0.35) & voiced
    # syllable contrast: how far above the nearby valleys we are (jaw closes between syllables)
    valley = np.array([loud[max(0, i - 4):i + 5].min() for i in range(n)])
    peak = np.array([loud[max(0, i - 4):i + 5].max() for i in range(n)])
    syl = np.clip((loud - valley) / (peak - valley + 0.15), 0, 1)
    open_ = (0.45 * loud ** 1.6 + 0.55 * syl * loud) * (1 - 0.65 * np.clip((hiss - 0.2) / 0.4, 0, 1))
    # closures: a frame much quieter than the syllables on both sides -> lips together (m/b/p)
    for i in range(2, n - 2):
        if voiced[i] and loud[i] < 0.55 * min(loud[i - 2:i].max(), loud[i + 1:i + 3].max()):
            open_[i] *= 0.25

    # --- vowel colour (only meaningful while the mouth is open)
    bright = f2 / (f1 + f2 + 1e-9)
    wide = norm(bright, 25, 92, voiced & (loud > .3))
    rnd = norm((low + f1) / (low + f1 + f2 + hiss + 1e-9), 40, 97, voiced & (loud > .3))
    rnd = np.clip(rnd - wide * 0.5, 0, 1)
    teeth = np.clip((hiss - 0.25) / 0.35, 0, 1) * voiced + np.clip(wide - 0.55, 0, 1) * (open_ > .15)

    # --- smoothing (fast attack, slower release) + lead
    open_s = smooth(open_, .75, .45)
    wide_s = smooth(wide * (open_ > .05), .5, .3)
    rnd_s = smooth(rnd * (open_ > .05), .5, .3)
    teeth_s = smooth(np.clip(teeth, 0, 1), .7, .4)
    shift = lambda a: np.concatenate([a[LEAD_FRAMES:], np.zeros(LEAD_FRAMES)])
    open_s, wide_s, rnd_s, teeth_s = map(shift, (open_s, wide_s, rnd_s, teeth_s))

    # --- emphasis / nods: strong onsets after a gap
    d = np.diff(loud, prepend=0)
    nod = np.zeros(n)
    for i in np.where((d > 0.45) & (loud > 0.75))[0]:
        if loud[max(0, i - 6):i].max(initial=0) < 0.5:
            nod[i:i + 8] = np.maximum(nod[i:i + 8], np.sin(np.linspace(0, np.pi, 8))[:min(8, n - i)])

    # --- phrases
    phrases = []; start = None; gap = 0
    for i in range(n):
        if voiced[i]:
            if start is None: start = i
            gap = 0
        elif start is not None:
            gap += 1
            if gap / FPS >= MIN_PAUSE:
                phrases.append([start / FPS, (i - gap + 1) / FPS]); start = None
    if start is not None: phrases.append([start / FPS, n / FPS])
    phrases = [p for p in phrases if p[1] - p[0] > 0.12]
    return dict(voiced=voiced, loud=loud, open=open_s, wide=wide_s, round=rnd_s, teeth=teeth_s, nod=nod, phrases=phrases, dur=len(sig) / SR)


UNITS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = {'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90}
TENS_PL = {k[:-1] + 'ies': v for k, v in TENS.items()}   # forties -> 40


def _num(w):
    w = w.lower()
    if w in UNITS: return UNITS.index(w)
    if w in TENS: return TENS[w]
    if '-' in w:
        a, b = w.split('-', 1)
        if a in TENS and b in UNITS[1:10]: return TENS[a] + UNITS.index(b)
    return None


def caption_digits(text):
    """Voice needs words, captions read better with digits:
    'sixteen forty-seven' -> 1647, 'the sixteen forties' -> 1640s, 'thirteen years' -> 13 years."""
    words = text.split(' '); out = []; i = 0
    strip = lambda w: re.sub(r'[^A-Za-z-]', '', w)
    tail = lambda w: re.sub(r'^[A-Za-z-]+', '', w)
    while i < len(words):
        a = strip(words[i]); b = strip(words[i + 1]) if i + 1 < len(words) else ''
        na = _num(a)
        if na is not None and 10 <= na <= 20 and b:
            if b.lower() in TENS_PL:
                out.append(f'{na}{TENS_PL[b.lower()]}s' + tail(words[i + 1])); i += 2; continue
            nb = _num(b)
            if nb is not None and 10 <= nb <= 99 or b.lower() == 'hundred':
                out.append(f'{na}{nb:02d}' + tail(words[i + 1]) if b.lower() != 'hundred' else f'{na}00' + tail(words[i + 1])); i += 2; continue
        if na is not None and na >= 2 and a.lower() == a and strip(words[i]) == words[i].rstrip('.,!?:;…'):
            out.append(str(na) + tail(words[i])); i += 1; continue
        out.append(words[i]); i += 1
    return ' '.join(out)


def script_lines(path):
    """One caption line per sentence; remember the last emotion tag before it."""
    txt = open(path, encoding='utf-8').read()
    out = []; tag = ''
    for tok in re.split(r'(\[[^\]]*\])', txt):
        if tok.startswith('['):
            t = tok[1:-1].strip().lower()
            if t not in ('pause', 'short pause', 'long pause'): tag = t
            continue
        for sent in re.split(r'(?<=[.!?])\s+|(?<=\.\.\.)\s+|\n+', tok):
            s = sent.strip()
            if re.search(r'[A-Za-z]', s): out.append({'text': s, 'tag': tag})
    return out


def boundaries(voiced, loud):
    """Candidate cut points between script lines: every silence (strong when long) and
    every deep energy valley inside speech (weak). Returns [(time, strength 0..1)]."""
    n = len(voiced); cand = []; i = 0
    while i < n:
        if not voiced[i]:
            j = i
            while j < n and not voiced[j]: j += 1
            cand.append(((i + j) / 2 / FPS, min((j - i) / FPS / 0.3, 1.0))); i = j
        else: i += 1
    for i in range(3, n - 3):
        if voiced[i] and loud[i] < 0.2 and loud[i] == loud[i - 3:i + 4].min():
            cand.append((i / FPS, 0.1))
    return sorted(cand)


def align(lines, voiced, loud):
    """Choose one cut point between each pair of script lines (dynamic programming):
    cuts should sit on long pauses, and each line's duration should match its share of
    characters. Works even when the voice joins two sentences or pauses mid-sentence."""
    L = len(lines)
    vi = np.where(voiced)[0]
    if L == 0 or len(vi) == 0: return []
    t0, t1 = vi[0] / FPS, (vi[-1] + 1) / FPS
    cand = [(t0, 1.0)] + [c for c in boundaries(voiced, loud) if t0 < c[0] < t1] + [(t1, 1.0)]
    B = len(cand); T = np.array([c[0] for c in cand]); S = np.array([c[1] for c in cand])
    w = np.array([len(l['text']) + 6 for l in lines], float); w = w / w.sum() * (t1 - t0)
    INF = 1e18; cost = np.full((L + 1, B), INF); back = np.zeros((L + 1, B), int); cost[0][0] = 0
    for i in range(1, L + 1):
        for j in range(i, B - (L - i)):
            if i == L and j != B - 1: continue
            ks = np.arange(i - 1, j); ks = ks[cost[i - 1][ks] < INF]
            if not len(ks): continue
            d = T[j] - T[ks]
            c = cost[i - 1][ks] + np.log((d + .3) / (w[i - 1] + .3)) ** 2 * 4 + (1 - S[j]) * 1.5
            m = int(np.argmin(c)); cost[i][j] = c[m]; back[i][j] = ks[m]
    res = []; j = B - 1
    for i in range(L, 0, -1):
        k = back[i][j]; res.append([T[k], T[j]]); j = k
    res = res[::-1]
    # trim each line to actual speech inside it
    out = []
    for s, e in res:
        idx = vi[(vi >= s * FPS) & (vi < e * FPS)]
        out.append([idx[0] / FPS, (idx[-1] + 1) / FPS] if len(idx) else [s, e])
    return out


def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    audio, out = sys.argv[1], sys.argv[-1]
    script = sys.argv[2] if len(sys.argv) > 3 else None
    a = analyse(load(audio))
    lines = []
    if script:
        sl = script_lines(script)
        for l, (s, e) in zip(sl, align(sl, a['voiced'], a['loud'])):
            lines.append({'s': round(s, 2), 'e': round(e, 2), 'text': l['text'], 'cap': caption_digits(l['text']), 'tag': l['tag']})
    r = lambda x: [round(float(v), 2) for v in x]
    data = {'fps': FPS, 'dur': round(a['dur'], 3), 'open': r(a['open']), 'wide': r(a['wide']), 'round': r(a['round']),
            'teeth': r(a['teeth']), 'nod': r(a['nod']), 'phrases': [[round(s, 2), round(e, 2)] for s, e in a['phrases']],
            'lines': lines}
    with open(out, 'w') as f:
        f.write('window.VOICE=' + json.dumps(data, separators=(',', ':')) + ';\n')
    print(f'{out}: {a["dur"]:.2f}s, {len(a["phrases"])} phrases, {len(lines)} script lines')
    for l in lines: print(f'  {l["s"]:6.2f}-{l["e"]:6.2f}  [{l["tag"]}] {l["cap"]}')


if __name__ == '__main__':
    main()
