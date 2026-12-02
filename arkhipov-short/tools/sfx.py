"""Synthesize the sound design and mix it under the ElevenLabs voiceover.
Usage: python3 tools/sfx.py voice.mp3 out/mix.wav
All effects are generated procedurally (no external samples)."""
import subprocess, sys, wave
import numpy as np

SR = 44100
DUR = 63.5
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
def add(buf, t, sig, gain=1.0):
    i = int(t * SR)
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
# typewriter (date typed between 7.3 and 9.5) + stamp at 10.3
for i in range(16):
    add(hit_bus, 7.3 + i * (2.2 / 16) + rng.uniform(-0.02, 0.02), click(), 0.5)
add(hit_bus, 10.3, boom(0.9, 400, 70), 0.45)
# underwater bed + sonar
bed = filt(noise(36), hi=180); bed = norm(bed)
t = T(len(bed)); bed = bed * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t))
drone = sum(np.sin(2 * np.pi * f * t + p) * a for f, a, p in [(55, 1, 0), (82.4, .5, 1), (110, .3, 2), (58.3, .4, 3)])
bed = fade(bed * 0.5 + drone * 0.5 * (0.4 + 0.6 * t / t[-1]), 1.5, 0.08)
add(duck_bus, 11.8, bed[: int((46.77 - 11.8) * SR)], 0.16)
for tp in [12.55, 15.55]:
    add(hit_bus, tp, ping(), 0.22)
# heat: heavy breathing + creaks
br_t = T(int(4.2 * SR)); breath = filt(noise(4.2), lo=300, hi=1400) * np.sin(np.pi * ((br_t / 1.4) % 1)) ** 2
add(duck_bus, 18.2, fade(breath, .3, .3), 0.09)
for tc in [19.0, 20.7]:
    tt = T(int(0.9 * SR)); creak = np.sin(2 * np.pi * (90 + 40 * np.sin(2 * np.pi * 3 * tt)) * tt) * np.exp(-tt / 0.4)
    add(hit_bus, tc, filt(creak + 0.2 * noise(0.9) * np.exp(-tt / .3), hi=900), 0.12)
# depth charges
for tb in [23.45, 24.6, 25.75, 26.9]:
    add(hit_bus, tb, boom(), 0.62)
# soft distant signal pops
for tp in [29.2, 30.0, 30.8]:
    add(hit_bus, tp, boom(1.0, 150, 50), 0.14)
# alarm in torpedo room
al_t = T(int(5.6 * SR)); f = np.where((al_t * 2).astype(int) % 2 == 0, 660, 880)
alarm = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(3 * 2 * np.pi * np.cumsum(f) / SR)
add(duck_bus, 34.0, fade(alarm, .2, .4), 0.05)
ws_t = T(int(2.2 * SR)); whoosh = filt(noise(2.2), lo=80, hi=700) * (ws_t / 2.2) ** 2
add(hit_bus, 34.4, whoosh, 0.18)
add(hit_bus, 36.5, boom(0.8, 700, 90), 0.35)
add(hit_bus, 37.5, braam(41, 2.6), 0.25)
# officers: confirmation beeps + hesitant third
add(hit_bus, 43.15, beep(988), 0.16)
add(hit_bus, 43.47, beep(988), 0.16)
add(hit_bus, 44.3, beep(440, .25), 0.12)
# NO. — impact then silence
add(hit_bus, 46.77, boom(2.6, 300, 40), 0.75)
add(hit_bus, 46.77, braam(36.7, 3.0), 0.35)
# dawn: waves + splash
wv_t = T(int(4.3 * SR)); waves = filt(noise(4.3), hi=900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * wv_t)) ** 2
add(duck_bus, 47.5, fade(waves, .8, .6), 0.10)
add(hit_bus, 48.2, filt(noise(1.4), lo=500) * np.exp(-T(int(1.4 * SR)) / .35), 0.08)
# harbor rain
add(duck_bus, 51.2, fade(filt(noise(6.5), lo=2000, hi=9000), 1.0, 0.8), 0.035)
add(hit_bus, 54.45, filt(noise(0.5), lo=900) * np.exp(-T(int(0.5 * SR)) / .12), 0.12)   # newspaper swish
add(hit_bus, 55.45, boom(0.6, 500, 90), 0.25)                                          # stamp
# piano: A minor -> F -> C -> G -> Am, from dawn to the end
A3, C4, E4, F3, A4, G3, B3, D4, G4 = 220, 261.6, 329.6, 174.6, 440, 196, 246.9, 293.7, 392
chords = [[A3, C4, E4], [F3, A3, C4], [C4, E4, G4], [G3, B3, D4], [A3, C4, E4], [F3, A3, C4], [A3, C4, E4]]
tn = 47.9
for ch in chords:
    for k, fq in enumerate(ch + [ch[1] * 2]):
        add(duck_bus, tn + k * 0.27, note(fq), 0.05)
    tn += 2.15
# final heartbeat under the question
for tb in [57.9, 58.75, 59.6, 60.45, 61.3, 62.15]:
    add(hit_bus, tb, heartbeat(), 0.35)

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
