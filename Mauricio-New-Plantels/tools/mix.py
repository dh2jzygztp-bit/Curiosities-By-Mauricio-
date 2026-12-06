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
def fades(x, a=0.25, b=0.4):
    n = len(x); i = np.arange(n); return x * np.minimum(1, i / (a * SR)) * np.minimum(1, (n - i) / (b * SR))
def murmur(length=2.5):
    """Party murmur: many band-passed 'voices' with syllable-rate wobble, a laugh now and then."""
    t = T(length); out = np.zeros(len(t))
    for v in range(9):
        fc = rng.uniform(350, 1300); syl = rng.uniform(3, 6)
        voice = filt(noise(length), lo=fc * 0.6, hi=fc * 1.5, order=2)
        wob = np.clip(np.sin(2 * np.pi * syl * t + rng.uniform(0, 6)) + rng.uniform(-.2, .5), 0, None)
        out += norm(voice) * wob * rng.uniform(.5, 1)
    for _ in range(int(length * 1.2)):  # short 'ha-ha' bursts
        i = int(rng.uniform(0, max(.1, length - .5)) * SR); n = int(.42 * SR); tt = np.arange(n) / SR
        ha = filt(noise(.42), lo=700, hi=2600, order=2) * (np.sin(2 * np.pi * 7 * tt) > 0) * np.exp(-tt / .25)
        out[i:i + n] += norm(ha)[:len(out) - i] * 0.8
    return fades(norm(out) * 0.45)
def pluck(f, length=1.4):
    t = T(length); s = sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t / (d / h ** .5)) for h, a, d in [(1, 1, .7), (2, .5, .5), (3, .3, .35), (4, .15, .25)])
    return s * env(len(t), 0.002, 3)
def lyre(length=2.4):
    """Ancient lyre arpeggio on a Hijaz-like scale (D Eb F# G A Bb)."""
    scale = [293.7, 311.1, 370.0, 392.0, 440.0, 466.2, 587.3]; seq = [0, 2, 4, 6, 4, 3, 2, 1, 0, 2, 4, 5, 4, 2]
    out = np.zeros(int((length + 1.4) * SR)); step = 0.19
    for i, k in enumerate(seq):
        if i * step > length - .1: break
        j = int(i * step * SR); p = pluck(scale[k]); out[j:j + len(p)] += p * (1 if i % 4 == 0 else .7)
    return fades(norm(out[:int(length * SR)]) * 0.5, .01, .5)
def drone(length=4.0):
    """Ominous low drone with a slow swell and an eerie high shimmer."""
    t = T(length)
    low = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(55, 1), (55.6, .8), (82.4, .5), (110.3, .25)])
    air = filt(noise(length), lo=60, hi=260) * .6
    shim = (np.sin(2 * np.pi * 1318 * t) + np.sin(2 * np.pi * 1324 * t)) * .05 * (0.5 + 0.5 * np.sin(2 * np.pi * .7 * t))
    sw = np.minimum(1, t / min(1.2, length * .3)) * np.minimum(1, (length - t) / min(.8, length * .3))
    return norm(low + air + shim) * sw * 0.55
def scrape(length=1.5):
    """Something scraping letters into plaster: gritty noise strokes."""
    t = T(length); n = filt(noise(length), lo=1400, hi=6500, order=2)
    strokes = np.clip(np.sin(2 * np.pi * 5.5 * t + 2 * np.sin(2 * np.pi * 1.3 * t)), 0, None) ** .6
    grit = (rng.random(len(t)) > .985) * rng.standard_normal(len(t)) * 3
    return fades(norm(n * strokes + filt(grit, lo=2000) * strokes) * 0.5, .03, .1)
def knock():
    t = T(0.18); b = np.sin(2 * np.pi * 190 * t) * np.exp(-t / .035) + .5 * np.sin(2 * np.pi * 410 * t) * np.exp(-t / .02)
    return norm(b + .4 * filt(noise(.18), lo=1500) * np.exp(-t / .004)) * 0.7
def cup():
    """A metal cup hitting the floor and bouncing."""
    out = np.zeros(int(1.4 * SR))
    for k, (dt, g) in enumerate([(0, 1), (.22, .55), (.38, .3), (.5, .15)]):
        t = T(0.8); s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(2150, 1, .35), (3420, .6, .22), (5230, .35, .15), (1290, .4, .3)])
        s += filt(noise(.8), lo=3000) * np.exp(-t / .004) * .8
        j = int(dt * SR); out[j:j + len(s)] += s * g
    return norm(out) * 0.5
def thud():
    t = T(1.0); body = np.sin(2 * np.pi * np.cumsum(45 + 90 * np.exp(-t / .03)) / SR) * env(len(t), .001, .2)
    ring = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(880, .4, .5), (1460, .3, .35), (2210, .2, .25)])
    return norm(body + ring + .5 * filt(noise(1.0), lo=800) * np.exp(-t / .01)) * 0.8
def twinkle():
    out = np.zeros(int(1.0 * SR))
    for i, f in enumerate([2093, 2637, 3136, 3951, 4186, 5274]):
        t = T(.5); s = np.sin(2 * np.pi * f * t) * env(len(t), .001, .12); j = int(i * .05 * SR); out[j:j + len(s)] += s * (1 - i * .08)
    return norm(out) * 0.35
def gasp():
    t = T(0.6); n = filt(noise(.6), lo=500, hi=3200, order=2)
    return norm(n * np.minimum(1, t / .07) * np.exp(-np.maximum(0, t - .07) / .2)) * 0.5
def wind(length=2.0):
    t = T(length); n = noise(length); out = np.zeros_like(n); hop = 2048
    for i in range(0, len(n), hop):
        seg = n[i:i + hop * 2]
        if len(seg) < 256: break
        fc = 400 + 300 * np.sin(2 * np.pi * .6 * i / SR)
        out[i:i + len(seg)] += filt(seg, lo=fc * .6, hi=fc * 1.4, order=2) * np.hanning(len(seg))
    return fades(norm(out) * 0.45, .3, .4)
def march(length=1.6):
    """Soldiers marching: alternating boot thuds with a metal jingle."""
    out = np.zeros(int((length + .3) * SR)); k = 0; tt = 0.0
    while tt < length:
        t = T(.25); b = np.sin(2 * np.pi * (70 + 40 * (k % 2)) * t) * np.exp(-t / .05) + .6 * filt(noise(.25), lo=300, hi=2000) * np.exp(-t / .02)
        j = int(tt * SR); out[j:j + len(b)] += b
        t2 = T(.2); jn = filt(noise(.2), lo=5000) * np.exp(-t2 / .03) * .3; out[j:j + len(jn)] += jn
        tt += .28; k += 1
    return fades(norm(out[:int(length * SR)]) * 0.6, .05, .3)
def scratch():
    # vinyl record scratch: a fast back-and-forth pitch slide on filtered noise + a saw tone
    t = T(0.55); x = np.sin(2 * np.pi * 7.5 * t) * np.exp(-t / 0.35)
    f = 500 + 1400 * np.abs(x)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    nz = filt(noise(0.55), lo=800, hi=6000)
    return norm(0.6 * saw * np.abs(x) + 0.5 * nz * np.abs(x)) * np.minimum(1, (0.55 - t) / 0.08) * 0.6
def bonk():
    t = T(0.35); f = 520 * np.exp(-t / 0.05) + 260
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 2.7) / SR)
    return norm(s * env(len(t), 0.001, 0.07) + 0.3 * filt(noise(0.35), lo=900) * env(len(t), 0.0005, 0.01)) * 0.7
def zap():
    t = T(0.4); f = 1800 * np.exp(-t / 0.12) + 200
    sq = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(t)) > 0.15)
    return filt(sq, hi=5000) * env(len(t), 0.001, 0.12) * 0.3
def piano(note=196.0, length=2.4):
    t = T(length); s = sum(a * np.sin(2 * np.pi * note * k * t) * np.exp(-t / (1.4 / k)) for k, a in [(1, 1), (2, .45), (3, .22), (4, .12), (5, .06)])
    return norm(s) * env(len(t), 0.004, 4) * 0.5
def sizzle(length=1.2):
    t = T(length); crackle = (rng.random(len(t)) > 0.9965) * rng.standard_normal(len(t)) * 3
    return norm(filt(noise(length), lo=2500, hi=9000) * 0.6 + filt(crackle, lo=1200)) * np.sin(np.pi * t / length) ** .5 * 0.32
def clink():
    t = T(0.6); s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(2650, 1, .18), (4170, .6, .12), (5900, .3, .08)])
    s2 = np.roll(s, int(0.07 * SR)) * 0.6; s2[:int(0.07 * SR)] = 0
    return norm(s + s2) * 0.4
def sparkle():
    out = np.zeros(int(0.9 * SR))
    for i, f in enumerate([1568, 2093, 2637, 3136, 4186]):
        t = T(0.5); n = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12); j = int(i * 0.07 * SR)
        out[j:j + len(n)] += n[:len(out) - j]
    return norm(out) * 0.3
def heart():
    out = np.zeros(int(0.8 * SR))
    for j in (0, int(0.2 * SR)):
        t = T(0.25); b = np.sin(2 * np.pi * (45 + 40 * np.exp(-t / 0.03)) * t) * env(len(t), 0.002, 0.07); out[j:j + len(b)] += b
    return norm(out) * 0.8
def snap():
    t = T(0.12); return norm(filt(noise(0.12), lo=1200, hi=7000) * env(len(t), 0.0003, 0.012) + 0.6 * np.sin(2 * np.pi * 1600 * t) * env(len(t), 0.0003, 0.02)) * 0.6
def chain():
    out = np.zeros(int(0.7 * SR))
    for k in range(7):
        j = int((k * 0.08 + rng.random() * 0.03) * SR); c = clink() * (0.7 - k * 0.07); out[j:j + len(c)] += c[:len(out) - j]
    return norm(out) * 0.45
def boing():
    t = T(0.6); f = 220 + 140 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.25) * 0.45
def fall():
    t = T(0.9); f = 1500 * np.exp(-t / 0.45) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.6) * 0.3
def crowd(length=1.8):
    # an "ooooh" from a crowd: many detuned voiced vowels with a swell
    t = T(length); s = np.zeros_like(t)
    for k in range(14):
        f0 = 140 + rng.random() * 120; vib = 1 + 0.01 * np.sin(2 * np.pi * (4 + rng.random()) * t)
        ph = 2 * np.pi * np.cumsum(f0 * vib * (1 - 0.06 * t / length)) / SR
        s += sum(np.sin(ph * h) / h for h in (1, 2, 3))
    s = filt(s, lo=200, hi=1100) + 0.15 * filt(noise(length), lo=300, hi=1500)
    return norm(s) * np.sin(np.pi * np.clip(t / length, 0, 1)) ** 0.7 * 0.5
def pills():
    out = np.zeros(int(0.5 * SR))
    for k in range(10):
        j = int(rng.random() * 0.4 * SR); t = T(0.03); c = filt(noise(0.03), lo=2500, hi=8000) * env(len(t), 0.0003, 0.006); out[j:j + len(c)] += c
    return norm(out) * 0.4
def sting():
    # a short dramatic orchestral-ish hit: low string chord + timpani
    t = T(1.4); s = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 5 * t) * .3) for f in (98, 146.8, 196, 233))
    return norm(norm(s) * env(len(t), 0.01, 0.5) + 0.7 * boom()[:len(t)]) * 0.7
def splash():
    # liquid splash: a wet noise burst + a few bubbly blips
    t = T(0.7); s = filt(noise(0.7), lo=400, hi=5000) * env(len(t), 0.002, 0.12)
    for k in range(6):
        j = int((0.03 + k * 0.05 + rng.random() * 0.03) * SR); tt = T(0.08); f = 500 + rng.random() * 900
        b = np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * tt / 0.08)) / SR) * env(len(tt), 0.001, 0.02); s[j:j + len(b)] += 0.5 * b[:len(s) - j]
    return norm(s) * 0.55
def ring(length=1.2):
    # ears ringing after a blast (soft high tone)
    t = T(length); return np.sin(2 * np.pi * 3900 * t) * np.sin(np.pi * t / length) ** 2 * 0.12
SFX = {'whoosh': whoosh, 'pop': pop, 'tick': tick, 'hit': hit, 'boom': boom, 'stamp': stamp, 'ding': ding, 'alarm': alarm, 'rumble': rumble,
       # no-pain set
       'scratch': scratch, 'bonk': bonk, 'zap': zap, 'piano': piano, 'sizzle': sizzle, 'clink': clink, 'sparkle': sparkle, 'heart': heart,
       'snap': snap, 'chain': chain, 'boing': boing, 'fall': fall, 'crowd': crowd, 'pills': pills, 'sting': sting,
       # yamaguchi
       'splash': splash, 'ring': ring,
       # Hand on the Wall set (murmur/scrape/cup/twinkle were called crowd/scratch/clink/sparkle there before the merge)
       'murmur': murmur, 'lyre': lyre, 'drone': drone, 'scrape': scrape, 'knock': knock, 'cup': cup, 'thud': thud,
       'twinkle': twinkle, 'gasp': gasp, 'wind': wind, 'march': march}


def decode(path, start=0.0, length=None, tempo=1.0):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path]
    if tempo and abs(tempo - 1) > 1e-3: cmd += ['-af', f'atempo={tempo}']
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
    ap.add_argument('--music-tempo', type=float, default=1.0, help='speed the song up/down (pitch kept)')
    ap.add_argument('--music-duck', type=float, default=0.55, help='how much the song dips under the voice (0..1)')
    ap.add_argument('--music-cuts', help='JSON [[a, b], ...]: the song drops out from a to b (quick fade out, fades back in)')
    ap.add_argument('--music-fade-in', type=float, default=0.4, help='seconds the song fades in at the start')
    ap.add_argument('--music-fade-out', type=float, default=1.2, help='seconds the song fades out at the end')
    ap.add_argument('--duck-attack', type=float, default=0.03, help='how fast the song dips when the voice starts (s)')
    ap.add_argument('--duck-release', type=float, default=0.4, help='how slowly the song comes back between phrases (s)')
    a = ap.parse_args()
    N = int(a.total * SR)
    voice = np.zeros(N)
    if a.voice:
        v = decode(a.voice); voice[:min(N, len(v))] = v[:N]
    sfx = np.zeros(N)
    cache = {}
    for ev in json.load(open(a.events)):  # [t, kind, gain] or [t, kind, gain, seconds] for effects with a length
        t, kind, gain = ev[:3]; dur = ev[3] if len(ev) > 3 else None
        if kind not in SFX: continue
        key = (kind, dur)
        if key not in cache: cache[key] = SFX[kind](dur) if dur else SFX[kind]()
        s = cache[key]; i = int(t * SR); j = min(N, i + len(s))
        if i < N: sfx[i:j] += s[:j - i] * gain
    # SFX sit a little lower when someone is talking
    duck_v = np.clip(follower(voice) / 0.05, 0, 1) if a.voice else np.zeros(N)
    clean = voice + sfx * a.sfx_vol * (1 - 0.35 * duck_v)
    write(a.out, clean * 0.9 / max(1.0, np.max(np.abs(clean))))
    if a.music:
        m = decode(a.music, a.music_start, a.total, a.music_tempo); mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
        mus = norm(mus) * 0.9
        fade = np.minimum(1, np.arange(N) / (max(a.music_fade_in, 0.005) * SR)) * np.minimum(1, (N - np.arange(N)) / (max(a.music_fade_out, 0.005) * SR))
        if a.music_cuts:
            tt = np.arange(N) / SR
            for cut in json.loads(a.music_cuts):
                c0, c1 = cut[0], cut[1]
                g = np.clip((c0 - tt) / 0.06, 0, 1) + np.clip((tt - c1) / 0.25, 0, 1)
                fade *= np.clip(g, 0, 1)
        duck = 1 - a.music_duck * np.clip(follower(voice, a.duck_attack, a.duck_release) / 0.04, 0, 1) if a.voice else np.ones(N)
        full = clean + mus * a.music_vol * fade * duck
        write(a.out_music or a.out.replace('.wav', '_music.wav'), full * 0.9 / max(1.0, np.max(np.abs(full))))


if __name__ == '__main__':
    main()
