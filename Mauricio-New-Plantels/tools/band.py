#!/usr/bin/env python3
"""A little band of real, recorded instruments for music made to follow ONE video, second by second.
No copyright: the notes are ours and the sounds are the free MuseScore General set (MIT, parts CC0 / public domain).

  apt-get install -y --no-install-recommends fluidsynth musescore-general-soundfont        (once per machine)

  from band import Band
  b = Band(49.9)                                                                           (seconds)
  b.line('pizz', at=.36, step=.222, notes='A2 . E3 A3 . C4 B3 .', vel=80)                  one word per step
        a note · a chord (C4+E4) · . rest · _ the note before goes on · ! at the end louder · ? softer
  b.hit('timp', 0, 'A2', vel=100, sec=.6)                                                  one note or chord at a second
  b.run('harp', 16.4, 17.5, 'C6', 'C4', scale='major')                                     a glissando
  b.save('music.wav', mix={'pizz': (0, .3)}, ear=[(20.2, None), (20.3, 350), (41.4, 350), (41.46, None)], stops=[(20.9, 22.9)])
        mix    instrument: (louder or softer in dB, how much room 0-1)
        ear    a filter over the whole band: (second, highest pitch in Hz that gets through; None = everything): a plugged ear, under water
        stops  dead silence between those seconds
        ride   the hand on the volume: (second, dB) (…), a straight line between them

Then: node tools/build.js ../VIDEO/video.js --music ../VIDEO/music.wav --music-vol .5 --music-fade 0,0
An example with every trick: ../haircut-ears/score.py
A finished song cut to follow a video (cut(), at the end of this file's helpers): ../haircut-ears/song.py
"""
import os, re, struct, subprocess, tempfile, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np

SR = 44100
FONT = next((f for f in ('/usr/share/sounds/sf3/MuseScore_General_Full.sf3', '/usr/share/sounds/sf3/MuseScore_General.sf3') if os.path.exists(f)), None)
GM = dict(celesta=8, glock=9, box=10, vibes=11, marimba=12, xylo=13, bells=14, accordion=21, nylon=24, muted=28, bass=32, cello=42, contrabass=43, trem=44, pizz=45, harp=46,
          timp=47, strings=48, choir=52, oohs=53, trumpet=56, trombone=57, tuba=58, wah=59, horn=60, oboe=68, bassoon=70, clarinet=71, piccolo=72, flute=73, whistle=78, banjo=105)
KIT = dict(kick=36, stick=37, snare=38, clap=39, hat=42, tamb=54, splash=55, shaker=70, claves=75, block=76, lowblock=77, tri=81)      # played with b.hit('snare', t)
MADE = ('pluck', 'sub', 'snap', 'tick')                                                                                              # made here with numpy
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def midi(n):
    k = re.fullmatch(r'([A-G])([#b]?)(-?\d)', n)
    if not k: raise ValueError(f'"{n}" is not a note (A2, C#4, Bb3)')
    return 'C D EF G A B'.index(k[1]) + {'#': 1, 'b': -1, '': 0}[k[2]] + 12 * (int(k[3]) + 1)


def band_pass(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: X *= 1 / np.sqrt(1 + (lo / f) ** (2 * order))
    return np.fft.irfft(X, len(x))


def finish(x, total, out, ear=(), stops=(), ride=(), soft=1.35):   # the filter, the hand on the volume and the silences; then the file
    N = int(total * SR); x = np.concatenate([x, np.zeros(max(0, N - len(x)))])[:N]
    if ear:   # the filter moves: done on short pieces of the sound
        W, H = 2048, 512; win = np.sin(np.pi * (np.arange(W) + .5) / W); y = np.zeros(N + 2 * W); p = np.concatenate([np.zeros(W), x, np.zeros(W)]); f = np.fft.rfftfreq(W, 1 / SR); K = [t for t, _ in ear]; V = [np.log(c or 18000) for _, c in ear]; z = np.zeros(len(p) + W); norm = np.zeros(len(p) + W)
        for i in range(0, len(p) - W, H):
            c = np.exp(np.interp((i + W / 2 - W) / SR, K, V)); g = np.ones(len(f)) if c > 15000 else 1 / np.sqrt(1 + (f / c) ** 5) * (1 + .5 * np.exp(-((f - c * .8) / (c * .35)) ** 2)) * min(1.9, (15000 / c) ** .22); z[i:i + W] += np.fft.irfft(np.fft.rfft(p[i:i + W] * win) * g, W) * win; norm[i:i + W] += win ** 2
        x = (z / np.maximum(norm, 1e-6))[W:W + N]
    n = np.arange(N) / SR
    if ride: x *= 10 ** (np.interp(n, [t for t, _ in ride], [d for _, d in ride]) / 20)
    for a, b in stops: x *= np.clip(np.maximum((a - n) / .05, (n - b) / .004), 0, 1)
    x = band_pass(np.concatenate([x, np.zeros(SR)]), 45)[:N]; pk = np.abs(x).max(); x = (np.tanh(x / pk * soft) / np.tanh(soft) if soft else x / pk) * .92      # a soft ceiling: the loudest hits come down a little
    with wave.open(out, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    return x

def cut(song, total, parts, out, bright=0, speed=1., **k):
    """A finished song (one the user has a licence for) cut to follow the video. parts = [(from, to, second of the song), …], in seconds of the video;
    ear, stops and ride as in save(); bright = dB more above 350 Hz, so that a phone plays the tune and not only the bass.
    speed = 1.01: the whole song 1 % faster, so that one of its beats falls exactly on a moment of the video. Not for a song that another video already uses: it has to sound the same (at 2 % the user
    heard the difference at once).
    Choose the seconds with tools/look_song.py. Example: ../haircut-ears/song.py"""
    s = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', song, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype('f8'); x = np.zeros(int(total * SR))
    if speed != 1: s = np.interp(np.arange(int(len(s) / speed)) * speed, np.arange(len(s)), s)
    for a, b, p in parts:
        p /= speed; i, n = int(a * SR), int((min(b, total) - a) * SR); q = s[int(p * SR):int(p * SR) + n].copy(); n = len(q); f = min(n // 2, int(.012 * SR)); q[-f:] *= np.linspace(1, 0, f)
        if p > 0: q[:f // 4] *= np.linspace(0, 1, f // 4)
        x[i:i + n] += q
    if bright: X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9; x = np.fft.irfft(X * 10 ** (bright / 20 / (1 + (350 / f) ** 3)), len(x))
    return finish(x, total, out, soft=0, **k)


class Band:
    def __init__(self, total, seed=7):
        self.total, self.rng, self.ev = total, np.random.default_rng(seed), {}

    # ------------------------------------------------------------ writing
    def add(self, inst, t, note, vel, sec, human=1.):
        if inst not in GM and inst not in KIT and inst not in MADE: raise ValueError(f'no "{inst}" in the band')
        t = max(0, t + human * np.clip(self.rng.normal(0, .0035), -.008, .008)); vel = int(np.clip(vel + human * self.rng.normal(0, 3), 8, 127))
        self.ev.setdefault(inst, []).append([t, note, vel, sec])

    def line(self, inst, at, step, notes, vel=80, gate=.9, up=0, human=1.):
        last = []
        for i, w in enumerate(notes.split()):
            if w == '.': last = []; continue
            if w == '_':
                for e in last: e[3] += step
                continue
            v = vel + (16 if w.endswith('!') else -16 if w.endswith('?') else 0); w = w.rstrip('!?'); last = []
            for n in w.split('+'):
                self.add(inst, at + i * step, midi(n) + up if inst not in KIT else 0, v, step * gate, human); last.append(self.ev[inst][-1])
        return at + len(notes.split()) * step

    def hit(self, inst, t, notes='C4', vel=95, sec=.4, roll=0., human=.4):
        for i, n in enumerate(notes.split('+')): self.add(inst, t + i * roll, midi(n) if inst not in KIT else 0, vel, sec, human)

    def run(self, inst, a, b, lo, hi, scale='major', vel=70, swell=0, sec=.5):   # from one note to another, up or down
        S = dict(major=(0, 2, 4, 5, 7, 9, 11), minor=(0, 2, 3, 5, 7, 8, 11), dim=(0, 3, 6, 9), chrom=range(12))[scale]; p, q = midi(lo), midi(hi); r = min(p, q)
        N = [m for m in range(min(p, q), max(p, q) + 1) if (m - r) % 12 in S]; N = N if p < q else N[::-1]
        for i, m in enumerate(N): self.add(inst, a + (b - a) * i / max(1, len(N) - 1), m, vel + swell * i / len(N), sec, .6)

    # ------------------------------------------------------------ playing
    def _font(self, inst, E, tmp):   # one instrument → its own sound file (so that each one can have its place in the mix)
        drum = inst in KIT; ch = 9 if drum else 0; T = lambda s: int(round(s * 1920)); M = []
        for t, m, v, sec in E: m = KIT[inst] if drum else m; M += [(T(t), 1, bytes([0x90 | ch, m, v])), (T(t + max(.03, sec)), 0, bytes([0x80 | ch, m, 0]))]
        M.sort(); out = b'' if drum else bytes([0, 0xC0, GM[inst]]); now = 0
        def var(n):
            s = [n & 127]; n >>= 7
            while n: s.append(n & 127 | 128); n >>= 7
            return bytes(s[::-1])
        for t, _, b in M: out += var(t - now) + b; now = t
        out += var(T(1.5)) + b'\xff\x2f\0'; f = os.path.join(tmp, inst)
        open(f + '.mid', 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 960) + b'MTrk' + struct.pack('>I', len(out)) + out)
        subprocess.run(['fluidsynth', '-ni', '-q', '-r', str(SR), '-g', '.7', '-o', 'synth.reverb.active=0', '-o', 'synth.chorus.active=0', '-o', 'synth.dynamic-sample-loading=1', '-T', 'wav', '-O', 's16', '-F', f + '.wav', FONT, f + '.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with wave.open(f + '.wav') as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype('f8').reshape(-1, w.getnchannels()).mean(1) / 32768
        return x

    def _made(self, inst, E, N):
        x = np.zeros(N + 2 * SR)
        for t, m, v, sec in E:
            i = int(t * SR); g = (v / 100) ** 1.6
            if inst == 'pluck':   # a muted plucked string: the high part of the sound dies first
                n = int(min(.55, sec + .25) * SR); T = np.arange(n) / SR; f = hz(m); y = sum(np.sin(2 * np.pi * f * k * T + k * k * .9) / k ** .85 * np.exp(-T * (5.5 + 3.1 * k)) for k in range(1, 15) if f * k < 7000)
                y *= np.clip(T / .0015, 0, 1) * np.clip((n / SR - T) / .05, 0, 1) * .30
            elif inst == 'sub': n = int((sec + .08) * SR); T = np.arange(n) / SR; y = np.sin(2 * np.pi * hz(m) * T) * np.clip(T / .012, 0, 1) * np.clip((n / SR - T) / .06, 0, 1) * np.exp(-T * 1.6) * .5
            elif inst == 'snap':   # fingers
                n = int(.16 * SR); T = np.arange(n) / SR; z = band_pass(np.random.default_rng(int(m) + i % 97).standard_normal(n), 1300, 3600); y = z / np.abs(z).max() * (np.exp(-T / .012) + .22 * np.exp(-T / .05)) * .5 + np.sin(2 * np.pi * 1750 * T) * np.exp(-T / .009) * .35
            else: n = int(.05 * SR); T = np.arange(n) / SR; z = band_pass(np.random.default_rng(i % 991).standard_normal(n), 5200, 11000); y = z / np.abs(z).max() * np.exp(-T / .013) * np.clip(T / .004, 0, 1) * .30
            x[i:i + n] += (y * g)[:max(0, len(x) - i)]
        return x

    def save(self, out, mix={}, ear=(), stops=(), ride=(), room=1.25, stems=None):
        if FONT is None: raise SystemExit('No instruments: apt-get install -y --no-install-recommends fluidsynth musescore-general-soundfont')
        N = int(self.total * SR); dry = np.zeros(N + 2 * SR); wet = np.zeros(N + 2 * SR)
        with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(3) as X:
            jobs = {k: X.submit(self._font, k, E, tmp) for k, E in self.ev.items() if k not in MADE}; S = {k: jobs[k].result() if k in jobs else self._made(k, E, N) for k, E in self.ev.items()}
        for k, x in S.items():
            db, r = mix.get(k, (0, .25)); y = np.zeros(N + 2 * SR); n = min(len(x), len(y)); y[:n] = x[:n]; y *= 10 ** (db / 20); dry += y; wet += y * r
            if stems is not None: stems[k] = y[:N]
        T = np.arange(int(room * 1.4 * SR)) / SR; rng = np.random.default_rng(3); ir = band_pass(rng.standard_normal(len(T)) * np.exp(-6.9 * T / room) * np.clip(T / .012, 0, 1), 260, 5200); ir /= np.sqrt((ir ** 2).sum()); L = 1 << int(np.ceil(np.log2(len(wet) + len(ir))))
        x = (dry + np.fft.irfft(np.fft.rfft(wet, L) * np.fft.rfft(ir, L), L)[:len(dry)])[:N]
        return finish(x, self.total, out, ear, stops, ride)
