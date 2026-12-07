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
def explosion():
    t = T(3.2)
    f = 28 + 90 * np.exp(-t / 0.12)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.9)
    roar = filt(noise(3.2), hi=900) * env(len(t), 0.004, 0.7)
    crack = filt(noise(3.2), lo=2000) * env(len(t), 0.0003, 0.05)
    deb = np.zeros_like(t); r = np.random.default_rng(5)
    for k in range(28):
        i = int((0.25 + r.random() * 1.8) * SR); n = int(0.03 * SR)
        if i + n < len(t): deb[i:i + n] += filt(noise(0.03), lo=1500 + r.random() * 3000) * env(n, 0.0005, 0.01) * (0.3 + 0.5 * r.random()) * np.exp(-i / SR / 1.2)
    return norm(1.0 * sub + 0.7 * norm(roar) + 0.6 * norm(crack) + 0.25 * deb) * 0.95
def hiss(length=1.6):
    t = T(length); return filt(noise(length), lo=3000, hi=9000) * np.minimum(1, t / 0.25) * np.minimum(1, (length - t) / 0.3) * 0.22
def gallop(length=2.4):
    t = T(length); out = np.zeros_like(t)
    for b in np.arange(0, length - 0.1, 0.36):
        for o, a in [(0, 1), (0.07, .7), (0.14, .85)]:
            i = int((b + o) * SR); tt = T(0.09)
            if i + len(tt) < len(t): out[i:i + len(tt)] += (np.sin(2 * np.pi * 180 * tt) * 0.6 + filt(noise(0.09), lo=500, hi=2500) * 0.6) * env(len(tt), 0.001, 0.025) * a
    return norm(out) * 0.6
def heartbeat():
    t = T(0.9); out = np.zeros_like(t)
    for o, a in [(0, 1), (0.22, .7)]:
        i = int(o * SR); tt = T(0.25); out[i:i + len(tt)] += np.sin(2 * np.pi * (48 + 30 * np.exp(-tt / 0.03)) * tt) * env(len(tt), 0.004, 0.07) * a
    return norm(out) * 0.85
def buzz(length=0.9):
    t = T(length); s = np.sign(np.sin(2 * np.pi * 120 * t)) * 0.5 + np.sin(2 * np.pi * 240 * t) * 0.3
    return filt(s, hi=2500) * np.minimum(1, t / 0.02) * np.minimum(1, (length - t) / 0.15) * 0.25
def screech(length=1.1):
    t = T(length); f = 2100 + 250 * np.sin(2 * np.pi * 7 * t) - 500 * t
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * filt(noise(length), lo=1500, hi=5000)
    return norm(s) * np.minimum(1, t / 0.04) * np.minimum(1, (length - t) / 0.35) * 0.32
def riser(length=2.2):
    t = T(length); f = 120 * (8 ** (t / length))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + filt(noise(length), lo=800, hi=6000) * 0.5 * (t / length)
    return s * (t / length) ** 2 * 0.4
def clank():
    t = T(0.7); s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(420, 1, .25), (1130, .6, .12), (2270, .3, .08)])
    return norm(s + 0.4 * filt(noise(0.7), lo=2000) * env(len(t), 0.0005, 0.01)) * 0.5
def rewind(length=0.8):
    t = T(length); f = 2400 - 1800 * (t / length)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + filt(noise(length), lo=2000) * 0.3
    return filt(s, hi=6000) * np.sin(np.pi * t / length) * 0.35
SFX = {'whoosh': whoosh, 'pop': pop, 'tick': tick, 'hit': hit, 'boom': boom, 'stamp': stamp, 'ding': ding, 'alarm': alarm, 'rumble': rumble,
       'explosion': explosion, 'hiss': hiss, 'gallop': gallop, 'heartbeat': heartbeat, 'buzz': buzz, 'screech': screech, 'riser': riser, 'clank': clank, 'rewind': rewind}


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
    dips = []
    for ev in json.load(open(a.events)):
        t, kind, gain = ev[0], ev[1], ev[2]
        if kind.startswith('musicdip:'): dips.append((t, float(kind.split(':')[1]), gain)); continue
        if kind not in SFX: continue
        if kind not in cache: cache[kind] = SFX[kind]()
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
        for t0, dur, lvl in dips:  # dip the music (e.g. a silent beat before a big hit), 0.12 s ramps
            i0, i1 = int(t0 * SR), int((t0 + dur) * SR); idx = np.arange(N)
            g = np.clip(np.minimum((idx - i0) / (0.12 * SR) + 1, (i1 - idx) / (0.12 * SR) + 1), 0, 1)
            fade = fade * (1 - (1 - lvl) * g)
        full = clean + mus * a.music_vol * fade * duck
        write(a.out_music or a.out.replace('.wav', '_music.wav'), full * 0.9 / max(1.0, np.max(np.abs(full))))


if __name__ == '__main__':
    main()
