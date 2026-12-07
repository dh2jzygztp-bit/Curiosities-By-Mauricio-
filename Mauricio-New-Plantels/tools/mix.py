"""Sound for a Mauricio New Plantels video: procedural SFX on the timeline's cues, the voiceover,
and (optionally) a music track ducked under the voice.

  python3 tools/mix.py --events out/NAME_events.json --total 44.0 --out out/NAME_mix.wav
        [--voice voice.mp3] [--music song.mp3 --music-start 12 --music-vol 0.22 --out-music out/NAME_mix_music.wav]

Writes the clean mix (voice + SFX, for adding a song inside TikTok / Shorts / Reels) and, when
--music is given, a second mix with the song under the voice (for previews, or songs you have
the rights to). No samples are used: every effect is synthesized here.
"""
import argparse, json, subprocess, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(11)


def T(sec): return np.arange(int(sec * SR)) / SR
def noise(sec): return rng.standard_normal(int(sec * SR))
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
def filt(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: X *= 1 / np.sqrt(1 + (lo / f) ** (2 * order))
    return np.fft.irfft(X, len(x))
def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return (1 - np.exp(-t / a)) * np.exp(-t / d)


def whoosh(length=0.45):
    t = T(length); n = noise(length)
    # band-passed noise whose centre sweeps up then down, with a swell envelope
    out = np.zeros_like(n); hop = 512
    for i in range(0, len(n), hop):
        seg = n[i:i + hop * 2]
        if len(seg) < 64: break
        k = i / len(n); fc = 300 + 2600 * np.sin(np.pi * k) ** 1.5
        out[i:i + len(seg)] += filt(seg, lo=fc * 0.5, hi=fc * 1.6, order=2) * np.hanning(len(seg))
    sw = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 2
    return norm(out * sw) * 0.55
def pop():
    t = T(0.12); f = 900 * np.exp(-t / 0.03) + 380
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.035) * 0.6
def tick():
    t = T(0.04); return np.sin(2 * np.pi * 2400 * t) * env(len(t), 0.0005, 0.008) * 0.4
def hit():
    t = T(0.6); f = 40 + 110 * np.exp(-t / 0.04)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.18)
    crack = filt(noise(0.6), lo=1500) * env(len(t), 0.0005, 0.03)
    return norm(body + 0.5 * crack) * 0.8
def boom():
    t = T(1.8); f = 32 + 70 * np.exp(-t / 0.08)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.003, 0.6)
    rum = filt(noise(1.8), hi=180) * env(len(t), 0.01, 0.5)
    return norm(body + 0.8 * norm(rum) * 0.6) * 0.9
def stamp():
    t = T(0.5); thud = np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.02)) * t) * env(len(t), 0.001, 0.09)
    slap = filt(noise(0.5), lo=600, hi=5000) * env(len(t), 0.0005, 0.04)
    return norm(thud + 0.7 * slap) * 0.85
def ding():
    t = T(1.6); s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(1320, 1, .6), (2640, .4, .3), (3960, .2, .2), (1980, .3, .45)])
    return norm(s) * env(len(t), 0.002, 5) * 0.45
def alarm(length=2.0):
    t = T(length); f = np.where((t * 2.5) % 1 < 0.5, 880, 660)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5
    return filt(s, hi=3000) * np.minimum(1, t / 0.05) * np.minimum(1, (length - t) / 0.2) * 0.22
def rumble(length=2.0):
    t = T(length); return norm(filt(noise(length), hi=120)) * np.sin(np.pi * t / length) * 0.7
# ---- softer, story sounds (used by the Diorama pack)
def snip():      # scissors: two quick metallic clicks with a ring
    out = np.zeros(int(0.32 * SR))
    for t0, f in ((0.0, 4200), (0.09, 3600)):
        t = T(0.2); c = filt(noise(0.2), lo=2500, hi=9000) * env(len(t), 0.0003, 0.012) + np.sin(2 * np.pi * f * t) * env(len(t), 0.0005, 0.05) * 0.5
        i = int(t0 * SR); out[i:i + len(t)] += c[:len(out) - i]
    return norm(out) * 0.6
def crack():     # glass breaking: sharp crack + bright tinkles
    t = T(1.2); x = filt(noise(1.2), lo=1800) * env(len(t), 0.0005, 0.06)
    for k in range(9):
        t0 = 0.03 + k * 0.07 + rng.random() * 0.05; f = 2500 + rng.random() * 4000; tt = T(0.4); i = int(t0 * SR)
        x[i:i + len(tt)] += (np.sin(2 * np.pi * f * tt) * env(len(tt), 0.0005, 0.08) * 0.35)[:len(x) - i]
    return norm(x) * 0.75
def chop():      # knife into a crunchy onion
    t = T(0.35); thunk = np.sin(2 * np.pi * (90 + 120 * np.exp(-t / 0.015)) * t) * env(len(t), 0.001, 0.06)
    crunch = filt(noise(0.35), lo=900, hi=6000) * env(len(t), 0.001, 0.05)
    return norm(thunk + 0.9 * crunch) * 0.75
def hiss():      # gas escaping: soft airy noise that swells and fades
    t = T(1.6); x = filt(noise(1.6), lo=2500, hi=9000)
    return norm(x) * np.sin(np.pi * t / 1.6) ** 1.5 * 0.35
def sparkle():   # little chime run
    out = np.zeros(int(1.0 * SR))
    for k, f in enumerate((1568, 1976, 2349, 3136)):
        t = T(0.7); i = int(k * 0.06 * SR); out[i:i + len(t)] += (np.sin(2 * np.pi * f * t) * env(len(t), 0.001, 0.25))[:len(out) - i]
    return norm(out) * 0.4
def creak():     # fridge door: low, slow rubbery creak
    t = T(0.7); f = 180 + 60 * np.sin(2 * np.pi * 1.3 * t) + 40 * t
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5
    return filt(s, lo=150, hi=1800) * np.sin(np.pi * t / 0.7) ** 2 * 0.3
def sniff():     # three short inhales
    out = np.zeros(int(0.7 * SR))
    for k in range(3):
        t = T(0.14); x = filt(noise(0.14), lo=1500, hi=6000) * np.sin(np.pi * t / 0.14) ** 2; i = int(k * 0.2 * SR); out[i:i + len(t)] += x[:len(out) - i]
    return norm(out) * 0.35
def thud():      # soft heartbeat
    out = np.zeros(int(0.6 * SR))
    for t0, g in ((0, 1), (0.2, 0.7)):
        t = T(0.3); x = np.sin(2 * np.pi * np.cumsum(45 + 40 * np.exp(-t / 0.03)) / SR) * env(len(t), 0.003, 0.08); i = int(t0 * SR); out[i:i + len(t)] += g * x[:len(out) - i]
    return norm(out) * 0.8
def riser():     # tension riser into a hit
    t = T(1.2); x = np.zeros(len(t)); hop = 512; n = noise(1.2)
    for i in range(0, len(n), hop):
        seg = n[i:i + hop * 2]
        if len(seg) < 64: break
        fc = 300 + 5000 * (i / len(n)) ** 2; x[i:i + len(seg)] += filt(seg, lo=fc * 0.6, hi=fc * 1.5, order=2) * np.hanning(len(seg))
    return norm(x) * (t / 1.2) ** 2 * 0.45
def splash():    # water / tears
    t = T(0.5); x = filt(noise(0.5), lo=600, hi=4000) * env(len(t), 0.002, 0.1)
    drip = np.sin(2 * np.pi * np.cumsum(700 + 900 * np.exp(-t / 0.02)) / SR) * env(len(t), 0.001, 0.05)
    return norm(x * 0.6 + drip) * 0.5


SFX = {'whoosh': whoosh, 'pop': pop, 'tick': tick, 'hit': hit, 'boom': boom, 'stamp': stamp, 'ding': ding, 'alarm': alarm, 'rumble': rumble,
       'snip': snip, 'crack': crack, 'chop': chop, 'hiss': hiss, 'sparkle': sparkle, 'creak': creak, 'sniff': sniff, 'thud': thud, 'riser': riser, 'splash': splash}


def clean_edges(s, ms=4):
    """fade the first/last few ms so no effect ever starts or stops with a click."""
    s = s.copy(); k = min(len(s) // 4, int(ms / 1000 * SR))
    if k > 0: s[:k] *= np.linspace(0, 1, k); s[-k:] *= np.linspace(1, 0, k)
    return s


def decode(path, start=0.0, length=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path]
    if length: cmd += ['-t', str(length)]
    cmd += ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)


def write(path, x):
    x = np.clip(x, -1, 1); st = np.repeat((x * 32767).astype(np.int16)[:, None], 2, axis=1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())


def follower(x, attack=0.02, release=0.35, hop=256):
    """Smoothed loudness of x (for ducking the music under the voice)."""
    n = len(x); frames = max(1, n // hop)
    rms = np.sqrt(np.mean(x[:frames * hop].reshape(frames, hop) ** 2, axis=1) + 1e-12)
    out = np.zeros(frames); a = np.exp(-hop / (attack * SR)); r = np.exp(-hop / (release * SR)); v = 0
    for i, e in enumerate(rms):
        v = a * v + (1 - a) * e if e > v else r * v + (1 - r) * e
        out[i] = v
    return np.interp(np.arange(n), np.arange(frames) * hop, out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--events', required=True); ap.add_argument('--total', type=float, required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--voice')
    ap.add_argument('--sfx-vol', type=float, default=0.5)
    ap.add_argument('--music'); ap.add_argument('--music-start', type=float, default=0.0)
    ap.add_argument('--music-vol', type=float, default=0.22); ap.add_argument('--out-music')
    a = ap.parse_args()
    N = int(a.total * SR)
    voice = np.zeros(N)
    if a.voice:
        v = decode(a.voice); voice[:min(N, len(v))] = v[:N]
    sfx = np.zeros(N)
    cache = {}
    for t, kind, gain in json.load(open(a.events)):
        if kind not in SFX: continue
        if kind not in cache: cache[kind] = clean_edges(SFX[kind]())
        s = cache[kind]; i = int(t * SR); j = min(N, i + len(s))
        if i < N: sfx[i:j] += s[:j - i] * gain
    # SFX sit a little lower when someone is talking
    duck_v = np.clip(follower(voice) / 0.05, 0, 1) if a.voice else np.zeros(N)
    clean = voice + sfx * a.sfx_vol * (1 - 0.35 * duck_v)
    write(a.out, clean * 0.9 / max(1.0, np.max(np.abs(clean))))
    if a.music:
        m = decode(a.music, a.music_start, a.total); mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
        mus = norm(mus) * 0.9
        fade = np.minimum(1, np.arange(N) / (0.4 * SR)) * np.minimum(1, (N - np.arange(N)) / (1.2 * SR))
        duck = 1 - 0.55 * np.clip(follower(voice, 0.03, 0.4) / 0.04, 0, 1) if a.voice else np.ones(N)
        full = clean + mus * a.music_vol * fade * duck
        write(a.out_music or a.out.replace('.wav', '_music.wav'), full * 0.9 / max(1.0, np.max(np.abs(full))))


if __name__ == '__main__':
    main()
