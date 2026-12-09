"""Sound for a Mauricio New Plantels video: procedural SFX on the timeline's cues, the voiceover,
and (optionally) a music track ducked under the voice.

  python3 tools/mix.py --events out/NAME_events.json --total 44.0 --out out/NAME_mix.wav
        [--voice voice.mp3] [--music song.mp3 --music-start 12 --music-vol 0.22 --out-music out/NAME_mix_music.wav]
        [--bed clock --bed-vol 0.3]   (synthesized bed under everything, so the video is never silent)
        [--bed-with-music]            (keep the bed in the music mix too; by default the song replaces it there)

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
def crack():
    t = T(0.25); click = filt(noise(0.25), lo=1800, hi=9000) * env(len(t), 0.0003, 0.012)
    thump = np.sin(2 * np.pi * (180 + 90 * np.exp(-t / 0.02)) * t) * env(len(t), 0.001, 0.05)
    wet = filt(noise(0.25), lo=300, hi=2500) * env(len(t), 0.02, 0.07) * 0.5
    return norm(click * 0.9 + thump * 0.6 + wet) * 0.8
def sizzle(length=2.6):
    t = T(length); n = filt(noise(length), lo=2500, hi=9000)
    crackle = np.zeros(len(t))
    for _ in range(int(length * 70)):
        i = int(rng.random() * (len(t) - 400)); crackle[i:i + 300] += rng.standard_normal(300) * np.exp(-np.arange(300) / 40) * rng.random()
    return norm(n * (0.35 + 0.15 * np.sin(2 * np.pi * 7 * t)) + filt(crackle, lo=1500) * 0.9) * np.minimum(1, t / 0.08) * np.minimum(1, (length - t) / 0.5) * 0.6
def wind(length=3.0):
    t = T(length); n = filt(noise(length), lo=120, hi=900, order=2)
    return norm(n) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.45 * t)) * np.minimum(1, t / 0.4) * np.minimum(1, (length - t) / 0.7) * 0.35
def splash(length=0.9):
    t = T(length); n = filt(noise(length), lo=400, hi=7000)
    bub = np.sin(2*np.pi*np.cumsum(300 + 900*np.exp(-t/0.12))/SR) * np.exp(-t/0.08) * 0.35
    return norm(n*np.exp(-t/0.2) + bub) * np.minimum(1, t/0.004) * 0.8
def chomp():
    t = T(0.25); return norm(filt(noise(0.25), lo=200, hi=2500)*env(len(t), 0.002, 0.07) + np.sin(2*np.pi*140*t)*env(len(t), 0.001, 0.05)) * 0.75
def riser(length=1.2):
    t = T(length); f = 200 + 1800*(t/length)**2
    return norm(np.sin(2*np.pi*np.cumsum(f)/SR)*0.5 + filt(noise(length), lo=1500)*0.5*(t/length)) * (t/length)**1.5 * 0.5
def flip():
    # a date changing: a fast roll of mechanical clicks that rises in pitch, landing on a bell
    out = np.zeros(int(0.32 * SR) + int(1.6 * SR))
    for k in range(8):
        tt = T(0.03); f = 1700 + k * 160; i = int(k * 0.038 * SR)
        out[i:i + len(tt)] += np.sin(2 * np.pi * f * tt) * env(len(tt), 0.0004, 0.006) * 0.55
    d = ding(); i = int(0.31 * SR); out[i:i + len(d)] += d * 0.75
    return out * 0.9
def cash():
    # register "ka-ching": a metallic clack, then two bright bells
    t = T(1.0); clack = filt(noise(1.0), lo=2500, hi=9000) * env(len(t), 0.0004, 0.02)
    bell = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(2093, 1, .35), (2637, .8, .3), (4186, .25, .15)])
    b2 = np.zeros(len(t)); i = int(0.07 * SR); b2[i:] = bell[:len(t) - i]
    return norm(clack * 0.8 + b2 * 0.7) * 0.6
def swish():
    return whoosh(0.24) * 0.8
SFX = {'flip': flip, 'cash': cash, 'swish': swish, 'splash': splash, 'chomp': chomp, 'riser': riser, 'crack': crack, 'sizzle': sizzle, 'wind': wind, 'whoosh': whoosh, 'pop': pop, 'tick': tick, 'hit': hit, 'boom': boom, 'stamp': stamp, 'ding': ding, 'alarm': alarm, 'rumble': rumble}


def bed_clock(total, bpm=120):
    """A synthesized 'time is running' bed (no samples, no rights needed): clock tick/tock on every beat,
    a soft kick every two beats, a plucked bass line and a low pad. Continuous, so the video never goes silent."""
    N = int(total * SR); out = np.zeros(N); beat = 60 / bpm
    tk = T(0.05); tick_s = np.sin(2 * np.pi * 2600 * tk) * env(len(tk), 0.0004, 0.007); tock_s = np.sin(2 * np.pi * 1700 * tk) * env(len(tk), 0.0004, 0.009)
    kt = T(0.35); kick = np.sin(2 * np.pi * np.cumsum(48 + 90 * np.exp(-kt / 0.03)) / SR) * env(len(kt), 0.002, 0.11)
    bass_notes = [55.0, 55.0, 65.41, 73.42, 55.0, 55.0, 82.41, 73.42]; bt = T(beat)
    n_beats = int(total / beat) + 1
    for b in range(n_beats):
        i = int(b * beat * SR)
        def put(x, g):
            j = min(N, i + len(x));
            if i < N: out[i:j] += x[:j - i] * g
        put(tick_s if b % 2 == 0 else tock_s, 0.5)
        if b % 2 == 0: put(kick, 0.55)
        f = bass_notes[b % len(bass_notes)]
        put((np.sin(2 * np.pi * f * bt) + 0.35 * np.sin(4 * np.pi * f * bt)) * env(len(bt), 0.004, 0.22), 0.45)
    t = np.arange(N) / SR
    pad = sum(np.sin(2 * np.pi * f * t + ph) for f, ph in [(110, 0), (130.81, 1), (164.81, 2)]) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t))
    out += filt(pad, hi=900) * 0.06
    edge = np.minimum(1, np.arange(N) / (0.02 * SR)) * np.minimum(1, (N - np.arange(N)) / (0.02 * SR))
    return norm(out) * edge
BEDS = {'clock': bed_clock}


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
    ap.add_argument('--bed-with-music', action='store_true')
    ap.add_argument('--bed', choices=sorted(BEDS)); ap.add_argument('--bed-vol', type=float, default=0.3)
    a = ap.parse_args()
    N = int(a.total * SR)
    voice = np.zeros(N)
    if a.voice:
        v = decode(a.voice); voice[:min(N, len(v))] = v[:N]
    sfx = np.zeros(N)
    cache = {}
    for t, kind, gain in json.load(open(a.events)):
        if kind not in SFX: continue
        if kind not in cache: cache[kind] = SFX[kind]()
        s = cache[kind]; i = int(t * SR); j = min(N, i + len(s))
        if i < N: sfx[i:j] += s[:j - i] * gain
    # SFX sit a little lower when someone is talking
    duck_v = np.clip(follower(voice) / 0.05, 0, 1) if a.voice else np.zeros(N)
    clean = voice + sfx * a.sfx_vol * (1 - 0.35 * duck_v)
    base = clean                                   # voice + SFX
    if a.bed:  # a synthesized bed under everything, ducked under the voice (part of the clean mix: it needs no rights)
        duck_b = (1 - 0.5 * np.clip(follower(voice, 0.03, 0.4) / 0.04, 0, 1)) if a.voice else 1.0
        clean = clean + BEDS[a.bed](a.total) * a.bed_vol * duck_b
    write(a.out, clean * 0.9 / max(1.0, np.max(np.abs(clean))))
    if a.music:
        m = decode(a.music, a.music_start, a.total); mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
        mus = norm(mus) * 0.9
        fade = np.minimum(1, np.arange(N) / (0.4 * SR)) * np.minimum(1, (N - np.arange(N)) / (1.2 * SR))
        duck = 1 - 0.55 * np.clip(follower(voice, 0.03, 0.4) / 0.04, 0, 1) if a.voice else np.ones(N)
        full = (clean if a.bed_with_music else base) + mus * a.music_vol * fade * duck
        write(a.out_music or a.out.replace('.wav', '_music.wav'), full * 0.9 / max(1.0, np.max(np.abs(full))))


if __name__ == '__main__':
    main()
