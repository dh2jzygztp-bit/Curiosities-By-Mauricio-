"""Shorten the pauses of a voiceover, keeping the words untouched, and move an align.py result with it.

  python3 tools/tighten.py voice_raw.mp3 align.json voice.mp3 voice_align.json [--max .22] [--after 12:.45] [--tail .35]

--max S     every pause longer than S (+20 ms) becomes S long (the middle of the pause is cut, 8 ms cross-fades).
--after U:S the pause right after unit U (1-based, as align.py numbers them) becomes S long, longer or shorter
            (e.g. the beat after "Nope." / "Wrong."). Several: --after 12:.45,20:.3
--tail S    silence kept after the last word.
The new align json has every unit, word and gap time moved to the new audio, so captions and cuts can be built from it
(tools/caps.py) without aligning again.
"""
import json, subprocess, sys
import numpy as np

args = sys.argv[1:]
def opt(name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
MAX = float(opt('--max', .22)); TAIL = float(opt('--tail', .35))
after = {int(k): float(v) for k, v in (p.split(':') for p in opt('--after', '').split(',') if p)}
src, aj, out, oj = args[:4]
SR = 44100
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
d = json.load(open(aj)); U = d['units']

# the pause after unit k = the gap between its end and the next unit's start
fixed = {}
for k, s in after.items():
    if 1 <= k < len(U): fixed[(U[k - 1]['end'], U[k]['start'])] = s
edits = []                                         # (old_start, old_end, new_len) for every pause we change
for a, b in d['gaps']:
    want = None
    for (ea, sb), s in fixed.items():
        if abs(a - ea) < .03 and abs(b - sb) < .03: want = s
    if want is None and b - a > MAX + .02: want = MAX
    if want is not None and abs((b - a) - want) > .005: edits.append((a, b, want))
for (ea, sb), s in fixed.items():                  # a beat the gap list missed (pause shorter than 90 ms)
    if not any(abs(e[0] - ea) < .03 for e in edits) and sb - ea < s: edits.append((ea, sb, s))
edits.sort()

XF = int(.008 * SR)
end_old = min(U[-1]['end'] + TAIL, len(x) / SR)
keep, shift, acc, t = [], [], 0.0, 0.0             # keep: old-time spans / ('sil', seconds); shift: (c0, c1, delta after c1)
for a, b, want in edits:
    m, L = (a + b) / 2, b - a
    if want < L:
        c0, c1 = m - (L - want) / 2, m + (L - want) / 2
        keep.append((t, c0)); t = c1; acc -= c1 - c0; shift.append((c0, c1, acc))
    else:
        keep.append((t, m)); keep.append(('sil', want - L)); t = m; acc += want - L; shift.append((m, m, acc))
keep.append((t, end_old))
parts = []
for k, sp in enumerate(keep):
    if sp[0] == 'sil': parts.append(np.zeros(int(round(sp[1] * SR)))); continue
    seg = x[int(round(sp[0] * SR)):int(round(sp[1] * SR))].copy()
    if len(seg) > 2 * XF:
        r = np.linspace(0, 1, XF)
        if k > 0: seg[:XF] *= r                    # fade in after a cut
        if k < len(keep) - 1: seg[-XF:] *= r[::-1] # fade out before a cut
    parts.append(seg)
y = np.clip(np.concatenate(parts), -1, 1).astype(np.float32)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', out],
               input=y.tobytes(), check=True)

def mv(t):                                         # old time -> new time
    dlt = 0.0
    for c0, c1, ac in shift:
        if t >= c1: dlt = ac
        elif t > c0: return round(c0 + dlt, 3)     # inside a removed span (never speech)
        else: break
    return round(t + dlt, 3)
for u in U:
    u['start'], u['end'] = mv(u['start']), mv(u['end'])
    for w in u['words']: w['start'], w['end'] = mv(w['start']), mv(w['end'])
d['gaps'] = [[mv(a), mv(b)] for a, b in d['gaps']]
d['total'] = round(len(y) / SR, 3)
json.dump(d, open(oj, 'w'), indent=1)
print(f'{src}: {len(x)/SR:.2f} s -> {out}: {len(y)/SR:.2f} s, {len(edits)} pauses changed')
for k, u in enumerate(U):
    nxt = U[k + 1]['start'] - u['end'] if k + 1 < len(U) else 0
    print(f"{k+1:2d} [{u['start']:6.2f} - {u['end']:6.2f}] then {nxt:4.2f}s  {u['text'][:60]}")
