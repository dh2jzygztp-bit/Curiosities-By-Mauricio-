"""Synthesize the sound design and mix it under the ElevenLabs voiceover.
Usage: python3 tools/sfx.py voice.mp3 out/mix.wav
All effects are generated procedurally (no external samples)."""
import subprocess, sys, wave
import numpy as np

SR = 44100
import json as _j
_TM = _j.load(open('timing.json'))
DUR = _TM['total'] + 0.3
N = int(SR * DUR)
rng = np.random.default_rng(7)

voice_path, out_path = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice_path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]

duck_bus = np.zeros(N)   # beds: ducked under the voice
hit_bus = np.zeros(N)    # punctual hits: not ducked


def T(n): return np.arange(n) / SR
_K = [[0.0, 0.0]] + [p for c, o in zip(_TM['caps'], _TM['old']) for p in ([o[0], c[0]], [o[1], c[1]])] + [[72.1, _TM['total']]]
def W(t):
    # map a cue authored on the original timeline to the English narration's time
    for (a0, b0), (a1, b1) in zip(_K, _K[1:]):
        if t <= a1: return b0 + (b1 - b0) * min(1, max(0, (t - a0) / max(1e-6, a1 - a0)))
    return _TM['total']
def add(buf, t, sig, gain=1.0):
    i = int(W(t) * SR)
    if i >= N: return
    j = min(N, i + len(sig)); buf[i:j] += sig[:j - i] * gain
def filt(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: X *= 1 / np.sqrt(1 + (lo / f) ** (2 * order))
    return np.fft.irfft(X, len(x))
def noise(sec): return rng.standard_normal(int(sec * SR))
def fade(x, fi=0.05, fo=0.05):
    n = len(x); a = np.ones(n)
    i = int(fi * SR); o = int(fo * SR)
    if i: a[:i] = np.linspace(0, 1, i)
    if o: a[-o:] = np.minimum(a[-o:], np.linspace(1, 0, o))
    return x * a
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)

# --- building blocks ---
def thump(f0=60, f1=38, dec=0.16, length=0.5):
    t = T(int(length * SR)); f = f1 + (f0 - f1) * np.exp(-t / 0.05)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / dec) * (1 - np.exp(-t / 0.003))
def heartbeat():
    s = np.zeros(int(0.8 * SR)); a = thump(); b = thump(55, 36, 0.13) * 0.7
    s[:len(a)] += a; k = int(0.22 * SR); s[k:k + len(b)] += b[:len(s) - k]
    return s
def boom(length=2.2, lp=260, sub=45):
    t = T(int(length * SR))
    n = filt(np.cumsum(noise(length)), hi=lp); n = norm(n - np.mean(n))
    env = (1 - np.exp(-t / 0.006)) * np.exp(-t / 0.55)
    s = n * env + 0.8 * np.sin(2 * np.pi * (sub + 30 * np.exp(-t / 0.1)) * t) * np.exp(-t / 0.7)
    ring = (np.sin(2 * np.pi * 310 * t) + 0.6 * np.sin(2 * np.pi * 463 * t) + 0.4 * np.sin(2 * np.pi * 701 * t)) * np.exp(-t / 0.9) * 0.08
    return norm(s + ring)
def ping(f=1180, length=2.6):
    t = T(int(length * SR)); s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.45) * (1 - np.exp(-t / 0.004))
    out = s.copy()
    for d, g in [(0.33, 0.35), (0.66, 0.15), (1.0, 0.06)]:
        k = int(d * SR); out[k:] += s[:len(s) - k] * g
    return out
def click():
    t = T(int(0.03 * SR)); return filt(noise(0.03), lo=2500) * np.exp(-t / 0.004) * 0.6 + np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.006) * 0.3
def beep(f=988, length=0.18):
    t = T(int(length * SR)); return fade(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t), 0.005, 0.06)
def note(f, length=2.4):
    t = T(int(length * SR)); env = (1 - np.exp(-t / 0.004)) * np.exp(-t / 0.9)
    return sum(np.sin(2 * np.pi * f * k * t) * a for k, a in [(1, 1), (2, 0.35), (3, 0.12), (4, 0.05)]) * env
def braam(f=55, length=3.5):
    t = T(int(length * SR)); env = (1 - np.exp(-t / 0.05)) * np.exp(-t / 1.4)
    saw = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 18))
    saw += sum(np.sin(2 * np.pi * f * 1.5 * k * t) / k for k in range(1, 10)) * 0.5
    return norm(filt(saw, hi=600)) * env

# ---------------- timeline ----------------
add(hit_bus, 0.0, braam(), 0.42)
for tb in [0.15, 1.05, 1.95, 2.8, 3.6, 4.4, 5.15, 5.9, 6.6]:
    add(hit_bus, tb, heartbeat(), 0.55)
# ===== Samson cues (times from the narration's word timestamps) =====
def bed(sec, lo=None, hi=None): return norm(filt(noise(sec), lo=lo, hi=hi))
def wind(sec):
    t = T(int(sec * SR)); return bed(sec, 150, 900) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * t + 1) * np.sin(2 * np.pi * 0.07 * t))
def snip():
    return click() * 1.2
def roar(length=1.2):
    t = T(int(length * SR)); f = 90 + 40 * np.sin(2 * np.pi * 7 * t)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + filt(noise(length), lo=120, hi=1600) * 0.8
    return norm(np.tanh(tone * 3) * np.exp(-((t - length * .35) / (length * .35)) ** 2))
def whoosh(sec=.6):
    t = T(int(sec * SR)); return filt(noise(sec), lo=200, hi=2500) * np.sin(np.pi * t / sec) ** 2
def coin():
    t = T(int(0.25 * SR)); f = rng.uniform(2500, 4200)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t / 0.06)
def crickets(sec):
    t = T(int(sec * SR)); chirp = (np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > .3)) * ((t * 1.7) % 1 < .35)
    return chirp * 0.5
def babble(sec):
    t = T(int(sec * SR)); x = filt(noise(sec), lo=250, hi=2200)
    return norm(x * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.7 * t + 1))))
def pad(freqs, sec, att=1.2, rel=1.5):
    t = T(int(sec * SR)); env = np.minimum(1, t / att) * np.minimum(1, (sec - t) / rel)
    x = sum(np.sin(2 * np.pi * f * t + k) * (0.6 if k else 1) + 0.25 * np.sin(2 * np.pi * f * 2.003 * t) for k, f in enumerate(freqs))
    return x * env * (0.85 + 0.15 * np.sin(2 * np.pi * 0.2 * t))
def hit(gain_dark=260, sub=48, l=1.6): return boom(l, gain_dark, sub)
# --- music bed: slow pads that change chord with each act (no loops) ---
D2, F2, A2, C3, D3, E3, F3, G3, A3, Bb2, C4 = 73.4, 87.3, 110, 130.8, 146.8, 164.8, 174.6, 196, 220, 116.5, 261.6
for t0, sec, ch in [(0.0, 7.7, [D2, A2, D3]), (7.6, 11.0, [F2, C3, A3]), (18.0, 8.6, [D2, A2, F3]), (26.5, 8.8, [Bb2, F3, D3]),
                    (35.2, 7.2, [G3/2, D3, Bb2]), (42.3, 8.4, [D2, F3, A2]), (50.7, 9.6, [A2, E3, C4/2]), (60.2, 5.5, [D2, A2, D3]), (65.6, 6.5, [F2, C3, A3])]:
    add(duck_bus, t0, pad(ch, sec), 0.045)
# hook
add(hit_bus, 0.05, braam(41.2, 3.5), 0.28)
add(hit_bus, 1.68, hit(300, 55, 1.4), 0.5)
add(hit_bus, 3.38, click(), 0.5)
add(hit_bus, 4.9, whoosh(.5), 0.22)
add(hit_bus, 6.5, snip(), 0.7); add(hit_bus, 6.62, snip(), 0.6)
add(duck_bus, 0.0, fade(wind(7.6), .5, .4), 0.07)
# valley + village
add(duck_bus, 7.6, fade(wind(10.4), .4, .5), 0.06)
add(hit_bus, 7.7, whoosh(.9), 0.15)
for i, fq in enumerate([392, 494, 587, 784, 988]): add(duck_bus, 12.4 + i * 0.16, note(fq, 1.6), 0.05)
add(hit_bus, 14.35, boom(0.7, 600, 90), 0.2)
add(hit_bus, 16.5, hit(260, 45), 0.5)
# lion
add(hit_bus, 18.25, roar(1.1), 0.4); add(hit_bus, 18.35, whoosh(.8), 0.22)
add(hit_bus, 19.15, hit(320, 50, 1.8), 0.7)
# surrounded
add(duck_bus, 20.7, fade(wind(5.9), .3, .5), 0.06)
add(hit_bus, 22.75, whoosh(.5), 0.3); add(hit_bus, 23.0, braam(46, 2.2), 0.2)
add(hit_bus, 24.85, hit(300, 45, 2.2), 0.75)
add(hit_bus, 25.3, filt(noise(1.2), hi=500) * np.exp(-T(int(1.2 * SR)) / .4), 0.25)
# Delilah + silver
for i, fq in enumerate([523, 659, 784, 1047]): add(duck_bus, 28.9 + i * 0.2, note(fq, 2.0), 0.045)
for i in range(10): add(hit_bus, 33.35 + i * 0.11 + rng.uniform(0, .05), coin(), 0.12)
# three times
for k, tp in enumerate([35.5, 36.2, 36.9]): add(hit_bus, tp, beep([660, 784, 988][k], .12), 0.15)
add(hit_bus, 37.75, boom(0.5, 500, 100), 0.3)
add(hit_bus, 40.0, whoosh(1.2), 0.12)
add(hit_bus, 41.45, braam(41.2, 2.4), 0.22)
# haircut
add(hit_bus, 43.8, snip(), 0.7); add(hit_bus, 44.15, snip(), 0.55)
# prison
t_ = T(int(5.6 * SR)); drone = sum(np.sin(2 * np.pi * f * t_ + p) * a for f, a, p in [(55, 1, 0), (82.4, .5, 1), (58.3, .4, 2)])
add(duck_bus, 45.1, fade(drone * 0.5 + bed(5.6, None, 200) * 0.5, .4, .4), 0.1)
add(hit_bus, 45.4, click(), 0.3)
add(hit_bus, 47.9, braam(36.7, 3.2), 0.28)
for i, fq in enumerate([440, 554, 659, 880, 1109]): add(duck_bus, 48.6 + i * 0.25, note(fq, 1.6), 0.045)
# temple
add(duck_bus, 50.7, fade(babble(7.0), .5, .8), 0.09)
add(hit_bus, 52.4, boom(0.8, 500, 80), 0.25)
add(hit_bus, 55.5, whoosh(1.4), 0.12)
add(hit_bus, 57.9, hit(260, 40, 2.4), 0.7); add(hit_bus, 57.9, braam(32.7, 3.0), 0.32)
add(duck_bus, 57.9, fade(bed(2.5, None, 120), .3, .1), 0.22)
for tb in [60.3, 61.1]: add(hit_bus, tb, hit(220, 38, 2.6), 0.65)
add(duck_bus, 60.3, fade(bed(4.0, 60, 500), .1, 2.5), 0.18)
# piano to the end
A3, C4, E4, F3, G4, G3, B3, D4 = 220, 261.6, 329.6, 174.6, 392, 196, 246.9, 293.7
tn = 62.8
for ch in [[A3, C4, E4], [F3, A3, C4], [C4, E4, G4], [G3, B3, D4], [A3, C4, E4]]:
    for k, fq in enumerate(ch + [ch[1] * 2]): add(duck_bus, tn + k * 0.27, note(fq), 0.05)
    tn += 1.9

# ---------------- mix ----------------
env = np.abs(voice); k = int(0.08 * SR)
env = np.convolve(env, np.ones(k) / k, mode='same')
duck = 1 - 0.55 * np.clip(env / 0.05, 0, 1)
mix = voice * 1.0 + duck_bus * duck + hit_bus * (1 - 0.35 * np.clip(env / 0.05, 0, 1))
mix = np.tanh(mix)
mix = mix / np.max(np.abs(mix)) * 0.93
pcm = (mix * 32767).astype(np.int16)
with wave.open(out_path, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out_path, f'{len(pcm)/SR:.2f}s')
