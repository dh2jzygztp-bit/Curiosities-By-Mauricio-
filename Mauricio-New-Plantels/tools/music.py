"""Original background music for Curiosities videos: chill lo-fi electronic, ~117 BPM.

Everything is synthesized here (electric piano, pad, sub bass, drum machine, glitchy synthetic
"vocal" chops, bell arpeggio, vinyl noise). No samples and no existing melody are used, so the
track is ours and safe for YouTube / TikTok / Instagram.

  python3 tools/music.py                         # music/curiosidad_loop.mp3, 32 bars, seamless loop
  python3 tools/music.py --seconds 150 --fade    # a 150 s version that ends with a fade
  python3 tools/music.py --out ../my-video/music.mp3 --seed 7

Then mix it under the voice:
  node tools/build.js ../my-video/video.js --music music/curiosidad_loop.mp3 --music-vol 0.22
"""
import argparse, os, subprocess, tempfile, wave
import numpy as np

SR = 44100
BPM = 117.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
SWING = 0.12          # late 16ths, as a fraction of a 16th
BARS_PER_CYCLE = 32

# Original progression in D minor, two bars each: Dm9 - Bbmaj9 - Gm9 - A7sus4.
CHORDS = [
    dict(keys=[50, 53, 57, 60, 64], pad=[38, 50, 57, 64], bass=38, arp=[62, 65, 69, 72, 74]),
    dict(keys=[46, 50, 53, 57, 60], pad=[34, 46, 53, 62], bass=34, arp=[62, 65, 69, 70, 74]),
    dict(keys=[50, 53, 55, 57, 58], pad=[43, 50, 58, 62], bass=43, arp=[62, 65, 67, 70, 74]),
    dict(keys=[52, 55, 57, 62, 64], pad=[45, 52, 57, 62], bass=45, arp=[64, 67, 69, 72, 76]),
]


def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(n): return np.arange(n) / SR


def fft_filter(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: X *= 1 / np.sqrt(1 + (lo / f) ** (2 * order))
    return np.fft.irfft(X, len(x))


def fft_convolve(x, ir):
    n = len(x) + len(ir) - 1; nf = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[:len(x)]


class Bus:
    def __init__(self, n): self.L = np.zeros(n); self.R = np.zeros(n)

    def add(self, sig, t0, gain=1.0, pan=0.0):
        i = int(round(t0 * SR))
        if i >= len(self.L): return
        sig = sig[:len(self.L) - i]
        a = (pan + 1) * np.pi / 4
        self.L[i:i + len(sig)] += sig * gain * np.cos(a)
        self.R[i:i + len(sig)] += sig * gain * np.sin(a)

    def apply(self, fn):
        self.L = fn(self.L); self.R = fn(self.R)


# ---------------------------------------------------------------- instruments

def epiano(m, dur, vel):
    f = hz(m); n = int((dur + 1.6) * SR); t = tt(n)
    idx = 0.25 + 1.5 * vel * np.exp(-t / 0.3)
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    y += 0.10 * vel * np.sin(2 * np.pi * f * 14 * t) * np.exp(-t / 0.04)
    amp = (1 - np.exp(-t / 0.002)) * np.exp(-t / 1.4)
    amp *= np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.12))
    return y * amp * vel


def pad_note(m, dur, rng):
    f = hz(m); n = int((dur + 1.2) * SR); t = tt(n); y = np.zeros(n)
    for d in (-0.09, 0.0, 0.08):
        ph = rng.random()
        y += 2 * ((f * 2 ** (d / 12) * t + ph) % 1.0) - 1
    amp = np.clip(t / 0.7, 0, 1) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.45))
    return y * amp / 3


def bass_note(m, dur):
    f = hz(m); n = int((dur + 0.08) * SR); t = tt(n)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) + 0.08 * np.sin(6 * np.pi * f * t)
    amp = (1 - np.exp(-t / 0.004)) * np.where(t < dur, np.exp(-t / 1.8), 0.0)
    amp[t >= dur] = np.exp(-dur / 1.8) * np.exp(-(t[t >= dur] - dur) / 0.02)
    return np.tanh(1.4 * y * amp)


def kick():
    t = tt(int(0.45 * SR))
    f = 46 + 90 * np.exp(-t / 0.035)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28)
    y *= 1 - np.exp(-t / 0.0015)                      # no instant jump at the start
    click = fft_filter(np.random.default_rng(5).standard_normal(len(t)), lo=1500, hi=5000)
    y += 0.08 * click / np.max(np.abs(click)) * np.exp(-t / 0.004) * (1 - np.exp(-t / 0.0005))
    return np.tanh(1.6 * y)


def snare(rng):
    t = tt(int(0.3 * SR))
    nz = fft_filter(rng.standard_normal(len(t)), lo=1400, hi=6500) * np.exp(-t / 0.11)
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.06)
    return (0.8 * nz / (np.max(np.abs(nz)) + 1e-9) + 0.5 * tone) * (1 - np.exp(-t / 0.001))


def hat(rng, open_=False):
    d = 0.32 if open_ else 0.06
    t = tt(int(d * SR))
    nz = fft_filter(rng.standard_normal(len(t)), lo=7000, hi=14000)
    return nz / (np.max(np.abs(nz)) + 1e-9) * np.exp(-t / (0.12 if open_ else 0.022)) * (1 - np.exp(-t / 0.0007))


VOWELS = {'a': [(780, 90, 1.0), (1150, 110, 0.6), (2800, 160, 0.25)],
          'o': [(460, 70, 1.0), (820, 90, 0.55), (2700, 150, 0.2)],
          'e': [(420, 70, 1.0), (2000, 120, 0.5), (2700, 160, 0.3)]}


def chop(m, dur, vowel, rng):
    """A short synthetic sung syllable: pulse source through vowel formants, gated."""
    f = hz(m); n = int((dur + 0.05) * SR); t = tt(n)
    ph = np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t))) / SR
    src = 2 * (ph % 1.0) - 1 + 0.03 * rng.standard_normal(n)
    X = np.fft.rfft(src); fr = np.fft.rfftfreq(n, 1 / SR); H = np.zeros_like(fr)
    for fc, bw, g in VOWELS[vowel]:
        H += g * np.exp(-0.5 * ((fr - fc) / bw) ** 2)
    y = np.fft.irfft(X * H, n)
    amp = np.clip(t / 0.006, 0, 1) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.012))
    return y * amp / (np.max(np.abs(y)) + 1e-9)


def bell(m, dur):
    f = hz(m); t = tt(int((dur + 0.6) * SR))
    y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / 0.15)
    return y * (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.45)


# ---------------------------------------------------------------- arrangement

def section(b):
    b %= BARS_PER_CYCLE
    if b < 4: return 'intro'
    if b < 12: return 'A'
    if b < 20: return 'B'
    if b < 28: return 'C'
    return 'outro'


def at16(bar, i):
    """Time of 16th note i (0..15) in bar, with swing on the off-16ths."""
    return bar * BAR + i * S16 + (SWING * S16 if i % 2 else 0.0)


def render(bars, seed):
    rng = np.random.default_rng(seed)
    length = bars * BAR; n = int((length + 4.0) * SR)
    keys, pad, bass, drums, vox, arp = (Bus(n) for _ in range(6))
    k_sample, s_sample = kick(), snare(rng)
    hats = [hat(rng) for _ in range(4)]; ohat = hat(rng, True)
    kick_times = []

    for b in range(bars):
        sec = section(b); ch = CHORDS[(b // 2) % 4]; first = b % 2 == 0

        # electric piano: syncopated 3+3+2 eighth-note stabs, slightly strummed
        for k, (i16, v) in enumerate([(0, 0.9), (6, 0.7), (12, 0.75)]):
            if sec == 'intro' and b % 4 == 0 and k == 2: continue
            dur = (6 if i16 < 12 else 4) * S16 * 0.9
            for j, m in enumerate(ch['keys']):
                vel = v * (0.85 + 0.15 * rng.random())
                keys.add(epiano(m, dur, vel), at16(b, i16) + j * 0.006, 0.22, pan=-0.5 + j * 0.25)

        # pad: one long chord every two bars
        if first:
            for j, m in enumerate(ch['pad']):
                pad.add(pad_note(m, 2 * BAR, rng), b * BAR, 0.11, pan=(-0.6, 0.6)[j % 2])

        # sub bass, locked to the kick
        if sec != 'intro' or b >= 2:
            for i16, d in [(0, 5), (6, 3), (10, 5)]:
                if sec in ('intro', 'outro') and i16 != 0: continue
                bass.add(bass_note(ch['bass'], d * S16 * 0.95), at16(b, i16), 0.26)

        # drums
        if sec in ('A', 'B', 'C'):
            for i16 in (0, 6, 10) if b % 4 != 3 else (0, 6, 10, 14):
                drums.add(k_sample, at16(b, i16), 0.6); kick_times.append(at16(b, i16))
            for i16 in (4, 12):
                drums.add(s_sample, at16(b, i16), 0.42, pan=0.05)
            if sec != 'A' and b % 2 == 1:
                drums.add(s_sample, at16(b, 15), 0.12, pan=0.1)   # ghost
        if sec != 'intro' or b >= 2:
            for i16 in range(0, 16, 2 if sec in ('intro', 'outro', 'A') else 1):
                g = 0.2 if i16 % 4 == 2 else (0.11 if i16 % 2 == 0 else 0.06)
                if sec in ('intro', 'outro'): g *= 0.6
                drums.add(hats[i16 % 4], at16(b, i16), g, pan=0.35)
            if sec == 'C' and b % 2 == 1:
                drums.add(ohat, at16(b, 14), 0.12, pan=0.35)

        # synthetic vocal chops: stuttered syllables on chord tones
        if sec in ('B', 'C'):
            pat = [(0, 0, 'a'), (1, 0, 'a'), (3, 2, 'o'), (6, 1, 'a'), (7, 1, 'e'), (10, 3, 'o'), (14, 2, 'a')]
            if sec == 'C':
                pat = [(0, 2, 'o'), (2, 2, 'o'), (3, 3, 'a'), (8, 1, 'e'), (9, 1, 'e'), (11, 4, 'a'), (14, 3, 'o')]
            for i16, deg, vw in pat:
                m = ch['arp'][deg] - 12
                vox.add(chop(m, S16 * 0.8, vw, rng), at16(b, i16), 0.13, pan=rng.uniform(-0.4, 0.4))

        # bell arpeggio (8th notes) in the second half
        if sec in ('B', 'C', 'outro') and not (sec == 'outro' and b % BARS_PER_CYCLE >= 30):
            seq = [0, 2, 4, 3, 1, 3, 2, 4]
            for e, deg in enumerate(seq):
                if sec == 'outro' and e % 2: continue
                arp.add(bell(ch['arp'][deg] + 12, 2 * S16), at16(b, 2 * e), 0.05, pan=(0.5, -0.5)[e % 2])

    # sidechain: pump keys, pad and bass with the kick
    duck = np.ones(n); dl = int(0.35 * SR); shape = 1 - 0.45 * np.exp(-tt(dl) / 0.09)
    for kt in kick_times:
        i = int(kt * SR); seg = duck[i:i + dl]; seg *= shape[:len(seg)]
    for bus in (keys, pad, bass): bus.apply(lambda x: x * duck)

    # tone shaping
    keys.apply(lambda x: fft_filter(x, lo=90, hi=5200))
    pad.apply(lambda x: fft_filter(x, lo=120, hi=1300, order=3))
    vox.apply(lambda x: fft_filter(x, lo=250, hi=5000))
    trem = 1 + 0.12 * np.sin(2 * np.pi * (BPM / 60 / 2) * tt(n))
    keys.L *= trem; keys.R *= 2 - trem

    # dotted-8th ping-pong delay on chops and bells
    dly = int(3 * S16 * SR)
    for bus in (vox, arp):
        L, R = bus.L.copy(), bus.R.copy()
        for k in range(1, 5):
            g = 0.38 ** k; s = dly * k
            if k % 2: bus.L[s:] += R[:-s] * g; bus.R[s:] += L[:-s] * g
            else: bus.L[s:] += L[:-s] * g; bus.R[s:] += R[:-s] * g

    # reverb send
    ir_n = int(2.4 * SR); ti = tt(ir_n)
    irL = fft_filter(rng.standard_normal(ir_n), hi=6000) * np.exp(-ti / 0.55)
    irR = fft_filter(rng.standard_normal(ir_n), hi=6000) * np.exp(-ti / 0.55)
    irL /= np.sqrt(np.sum(irL ** 2)); irR /= np.sqrt(np.sum(irR ** 2))
    sendL = 0.35 * keys.L + 0.5 * pad.L + 0.6 * vox.L + 0.6 * arp.L + 0.08 * drums.L
    sendR = 0.35 * keys.R + 0.5 * pad.R + 0.6 * vox.R + 0.6 * arp.R + 0.08 * drums.R
    revL = fft_convolve(fft_filter(sendL, lo=200), irL) * 0.5
    revR = fft_convolve(fft_filter(sendR, lo=200), irR) * 0.5

    L = keys.L + pad.L + bass.L + drums.L + vox.L + arp.L + revL
    R = keys.R + pad.R + bass.R + drums.R + vox.R + arp.R + revR

    # lo-fi: vinyl hiss and crackle, gentle top roll-off, soft saturation
    hiss = fft_filter(rng.standard_normal(n), lo=1500, hi=9000) * 0.004
    crack = np.zeros(n); pos = rng.integers(0, n, int(length * 6))
    crack[pos] = rng.uniform(0.02, 0.08, len(pos)) * rng.choice([-1, 1], len(pos))
    crack = fft_filter(crack, lo=1000, hi=8000)
    L += hiss + crack; R += np.roll(hiss, 997) + crack
    L = fft_filter(L, hi=11500); R = fft_filter(R, hi=11500)
    peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
    L = np.tanh(1.3 * L / peak) / np.tanh(1.3); R = np.tanh(1.3 * R / peak) / np.tanh(1.3)
    return L, R, int(length * SR)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'music', 'curiosidad_loop.mp3'))
    ap.add_argument('--seconds', type=float, help='length; rounded up to whole bars (default: 32 bars, ~66 s)')
    ap.add_argument('--fade', action='store_true', help='end with a fade-out instead of looping seamlessly')
    ap.add_argument('--seed', type=int, default=3)
    a = ap.parse_args()

    bars = BARS_PER_CYCLE if not a.seconds else int(np.ceil(a.seconds / BAR))
    L, R, N = render(bars, a.seed)
    if a.fade:
        fl = int(min(4.0, N / SR / 4) * SR); f = np.linspace(1, 0, fl) ** 2
        L, R = L[:N], R[:N]; L[-fl:] *= f; R[-fl:] *= f
    else:   # wrap the tail (reverb, delays) onto the start so the loop is seamless
        tail = len(L) - N
        L[:tail] += L[N:]; R[:tail] += R[N:]; L, R = L[:N], R[:N]
    pk = max(np.max(np.abs(L)), np.max(np.abs(R))); L *= 0.97 / pk; R *= 0.97 / pk

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, 'm.wav')
        st = np.stack([L, R], 1); st = (np.clip(st, -1, 1) * 32767).astype(np.int16)
        with wave.open(wav, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
        if a.out.endswith('.wav'):
            os.replace(wav, a.out)
        else:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9',
                            '-ar', str(SR), '-b:a', '256k', a.out], check=True)
    print(f'{a.out}: {bars} bars, {N / SR:.1f} s, {BPM:g} BPM, {"fade" if a.fade else "seamless loop"}')


if __name__ == '__main__':
    main()
