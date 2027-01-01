"""Sound for a Mauricio New Plantels video: procedural SFX on the timeline's cues, the voiceover,
and (optionally) a music track ducked under the voice.

  python3 tools/mix.py --events out/NAME_events.json --total 44.0 --out out/NAME_mix.wav
        [--voice voice.mp3] [--music song.mp3 --music-start 12 --music-vol 0.22 --out-music out/NAME_mix_music.wav]
        [--music2 other.mp3 --music2-at 22.9 --music2-start 0 --music2-vol 0.22] [--music-end 22.7]

--music2 switches songs at a given second of the video (for the mood change at the twist):
the first song fades out over 0.25 s just before --music2-at (or before --music-end, to leave a gap
with no music for a hit) and the second fades in from --music2-at.
--music-gaps 26.1-27.1,44.1-49.2 silences the song in those seconds (a dead stop, a whisper at the end).
--music-fade .4,1.2 seconds to come in and to go out (0,0 for music written for the video: tools/band.py).

With words.json next to the voice, it also lists the words that the effects or the song cover, in the band where
speech is understood and that a phone plays: lower or move the sounds it names until the list is empty.

Writes the clean mix (voice + SFX, for adding a song inside TikTok / Shorts / Reels) and, when
--music is given, a second mix with the song under the voice (for previews, or songs you have
the rights to). No samples are used: every effect is synthesized here.
"""
import argparse, json, os, subprocess, wave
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


# ---- horror / nature sound design (all synthesized, no samples, no music)
def _place(out, s, t):
    i = int(t * SR); j = min(len(out), i + len(s))
    if i < len(out): out[i:j] += s[:j - i]
def fall(length=0.9):
    """a clump of dirt: a trickle of grains, small stones, then a dull thud on the ground"""
    out = np.zeros(int(length * SR)); r = np.random.default_rng(3)
    for _ in range(46):
        t0 = r.uniform(0, 0.5) ** 1.4; g = filt(noise(0.03), lo=1800, hi=7000) * env(int(0.03 * SR), 0.0003, 0.006)
        _place(out, g * r.uniform(0.15, 0.6), t0)
    for _ in range(5):
        t0 = r.uniform(0.25, 0.55); tt = T(0.08); g = np.sin(2 * np.pi * r.uniform(700, 1400) * tt) * env(len(tt), 0.0005, 0.012) + 0.6 * filt(noise(0.08), lo=900, hi=4000) * env(len(tt), 0.0005, 0.01)
        _place(out, g * 0.5, t0)
    tt = T(0.5); thud = np.sin(2 * np.pi * np.cumsum(55 + 70 * np.exp(-tt / 0.03)) / SR) * env(len(tt), 0.002, 0.12) + 0.5 * filt(noise(0.5), hi=400) * env(len(tt), 0.001, 0.08)
    _place(out, thud * 1.1, 0.42)
    return norm(out) * 0.85
def buzz(length=1.2):
    """wasp wings: a rough buzz around 180 Hz, wobbling in pitch and loudness"""
    t = T(length); f = 175 + 18 * np.sin(2 * np.pi * 5.5 * t) + 8 * np.sin(2 * np.pi * 13 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR; saw = sum(np.sin(k * ph) / k for k in range(1, 14))
    am = 0.7 + 0.3 * np.sin(2 * np.pi * 31 * t)
    x = filt(saw * am, lo=120, hi=2600) + 0.15 * filt(noise(length), lo=300, hi=2000)
    fade = np.minimum(1, t / 0.12) * np.minimum(1, (length - t) / 0.2)
    return norm(x) * fade * 0.55
def sting():
    """a needle going in: a sharp hiss, a click and a short piercing whine falling away"""
    t = T(0.6); f = 3200 * np.exp(-t / 0.12) + 600
    whine = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.16)
    hiss = filt(noise(0.6), lo=3000) * env(len(t), 0.001, 0.05)
    tt = T(0.6); body = np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-tt / 0.02)) / SR) * env(len(tt), 0.001, 0.07)
    return norm(0.5 * whine + 0.8 * hiss + 0.9 * body) * 0.8
def heart(length=2.0, rate=1.25):
    """a slow, heavy heartbeat (lub-dub) for as long as asked"""
    out = np.zeros(int(length * SR)); tt = T(0.35)
    def thump(f0, a): return np.sin(2 * np.pi * np.cumsum(f0 + 40 * np.exp(-tt / 0.02)) / SR) * env(len(tt), 0.004, 0.09) * a
    k = 0.0
    while k < length:
        _place(out, thump(48, 1.0), k); _place(out, thump(42, 0.7), k + 0.22); k += 1 / rate
    return norm(filt(out, hi=220)) * 0.9
def crunch():
    """a snip of chitin: a fast run of dry cracks"""
    out = np.zeros(int(0.35 * SR)); r = np.random.default_rng(5)
    for k in range(9):
        g = filt(noise(0.02), lo=1200, hi=9000) * env(int(0.02 * SR), 0.0002, 0.004)
        _place(out, g * r.uniform(0.4, 1.0), k * 0.012 + r.uniform(0, 0.01))
    tt = T(0.2); _place(out, np.sin(2 * np.pi * 180 * tt) * env(len(tt), 0.001, 0.03) * 0.5, 0)
    return norm(out) * 0.8
def squish(length=0.7):
    """wet, slow sucking: low bubbling noise"""
    t = T(length); x = filt(noise(length), lo=150, hi=900) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t) ** 2)
    blips = sum(np.sin(2 * np.pi * np.cumsum(np.full(len(t), f) * (1 + 0.6 * t)) / SR) * np.exp(-((t - c) / 0.03) ** 2) for f, c in [(260, .1), (340, .28), (220, .45), (300, .6)])
    return norm(x * env(len(t), 0.05, length * 0.6) + 0.5 * blips) * 0.6
def splash(length=0.8):
    """something falls into water: a thump, a burst of spray and a few drops"""
    t = T(length); r = np.random.default_rng(21); f = 150 * np.exp(-t * 9) + 55
    out = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.003, 0.09) * 0.8
    out = out + norm(filt(noise(length), lo=500, hi=6500)) * env(len(t), 0.012, 0.17) * 1.1 + norm(filt(noise(length), lo=200, hi=1400)) * env(len(t), 0.03, 0.22) * 0.7
    for _ in range(7):
        tt = T(0.05); f0 = r.uniform(700, 1700)
        _place(out, np.sin(2 * np.pi * np.cumsum(f0 * (1 + 9 * tt)) / SR) * env(len(tt), 0.002, 0.014) * r.uniform(0.12, 0.3), r.uniform(0.18, length - 0.12))
    return norm(out) * 0.7
def scrape(length=1.0):
    """pebbles dragged and dropped one by one"""
    out = np.zeros(int(length * SR)); r = np.random.default_rng(9)
    for k in range(int(length * 9)):
        t0 = k / 9 + r.uniform(0, 0.05); tt = T(0.12)
        g = filt(noise(0.12), lo=700, hi=3500) * env(len(tt), 0.001, 0.02) + np.sin(2 * np.pi * r.uniform(500, 900) * tt) * env(len(tt), 0.0005, 0.015) * 0.6
        _place(out, g * r.uniform(0.4, 1.0), t0)
    return norm(out) * 0.6
def kick():
    """a hard leg strike: a snap plus a punch"""
    t = T(0.5); body = np.sin(2 * np.pi * np.cumsum(70 + 160 * np.exp(-t / 0.025)) / SR) * env(len(t), 0.001, 0.12)
    snap = filt(noise(0.5), lo=900, hi=6000) * env(len(t), 0.0003, 0.025)
    return norm(body + 0.9 * snap) * 0.95
def rewind(length=0.35):
    """a tape running backwards: chattering squeals over hiss, cut dead at the end"""
    t = T(length); u = t / length; f = 900 + 1500 * u + 420 * np.sin(2 * np.pi * 19 * t)
    sq = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t))
    x = filt(sq, lo=600, hi=3800, order=2) + 0.5 * filt(noise(length), lo=1500, hi=7000)
    return norm(x) * np.minimum(1, t / 0.01) * np.minimum(1, (length - t) / 0.008) * 0.4
def creep(length=1.5):
    """a rising dread: noise and two clashing tones climbing to a cut"""
    t = T(length); u = t / length
    f1 = 80 * 2 ** (2.5 * u); f2 = f1 * 1.06
    tones = np.sin(2 * np.pi * np.cumsum(f1) / SR) + np.sin(2 * np.pi * np.cumsum(f2) / SR)
    air = np.zeros_like(t); hop = 2048
    n = noise(length)
    for i in range(0, len(n), hop):
        seg = n[i:i + hop * 2]
        if len(seg) < 64: break
        fc = 400 + 4000 * (i / len(n)) ** 2; air[i:i + len(seg)] += filt(seg, lo=fc * 0.6, hi=fc * 1.5, order=2) * np.hanning(len(seg))
    return norm(0.5 * tones + air) * u ** 2 * np.minimum(1, (length - t) / 0.02) * 0.6
def night(length=10.0):
    """night ambience under everything: low wind and far-off insects, no melody"""
    t = T(length); wind = filt(noise(length), hi=260) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + 1) * np.sin(2 * np.pi * 0.11 * t))
    out = norm(wind) * 0.5; r = np.random.default_rng(21)
    for v in range(3):  # three far crickets, each chirping in bursts at its own pitch and pace
        f0, rate = r.uniform(4200, 5600), r.uniform(1.1, 1.8); k = r.uniform(0, 1)
        while k < length:
            tt = T(0.16); ch = np.sin(2 * np.pi * f0 * tt) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 55 * tt))) * env(len(tt), 0.01, 0.08)
            _place(out, ch * 0.05 * r.uniform(0.5, 1), k); k += 1 / rate + r.uniform(-0.1, 0.1)
    fade = np.minimum(1, t / 0.05) * np.minimum(1, (length - t) / 0.3)
    return out * fade
def drone(length=4.0):
    """a low, dark bed for the scenes under the ground: two beating low tones and rumble"""
    t = T(length); x = np.sin(2 * np.pi * 46 * t) + 0.8 * np.sin(2 * np.pi * 48.5 * t) + 0.6 * norm(filt(noise(length), hi=140))
    return norm(x) * np.minimum(1, t / 0.6) * np.minimum(1, (length - t) / 0.6) * 0.55

def intro(hit_at=0.26):
    """the opening sting, on frame 0: a whoosh rushes in and slams into a deep impact (at hit_at, on the crash zoom),
    then an eerie, clashing ring dies away. Loud and clear from the first frame, like the whoosh that opens the El Comandante shorts."""
    L = 2.2; out = np.zeros(int(L * SR)); n = noise(hit_at + 0.02)
    rise = np.zeros_like(n); hop = 256
    for i in range(0, len(n), hop):
        seg = n[i:i + hop * 2]
        if len(seg) < 64: break
        k = i / len(n); fc = 500 + 5500 * k ** 1.3
        rise[i:i + len(seg)] += filt(seg, lo=fc * 0.5, hi=fc * 1.6, order=2) * np.hanning(len(seg))
    tr = np.arange(len(rise)) / SR; rise = norm(rise) * (0.7 + 0.3 * (tr / hit_at)) * np.minimum(1, tr / 0.006) * np.minimum(1, (hit_at + 0.02 - tr) / 0.01)
    _place(out, rise * 0.9, 0)
    t0 = T(0.25); _place(out, np.sin(2 * np.pi * np.cumsum(45 + 50 * np.exp(-t0 / 0.03)) / SR) * env(len(t0), 0.003, 0.1) * 0.8, 0)  # a low whoomp on frame 0
    t = T(L - hit_at); f = 38 + 90 * np.exp(-t / 0.05)
    sub = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(t), 0.002, 0.55)
    crack = filt(noise(L - hit_at), lo=1200) * env(len(t), 0.0004, 0.03)
    thump = filt(noise(L - hit_at), lo=80, hi=600) * env(len(t), 0.001, 0.09)
    ring = sum(a * np.sin(2 * np.pi * fr * t) for fr, a in [(311.1, 1), (329.6, .9), (466.2, .5), (622.3, .25)]) * env(len(t), 0.01, 0.6) * (0.75 + 0.25 * np.sin(2 * np.pi * 6 * t))
    _place(out, 1.0 * sub + 0.7 * crack + 0.6 * thump + 0.13 * ring, hit_at)
    return norm(out) * 0.95

def drop(hit_at=0.75):
    """the opener for frame 0: something heavy falls. A deep falling whistle (a tone diving from 1,700 Hz down to
    260 Hz, with the rush of air and a low roar that grows as it comes) is loud from the very first frame, then it
    lands at hit_at with a heavy crash: a deep saturated thud, a crack, a crunchy body, a second smaller thud as it
    settles, debris bouncing and a long low rumble. Put it at 0 s and land the falling thing on screen at hit_at
    (the length field of the cue)."""
    r = np.random.default_rng(5); L = hit_at + 2.6; out = np.zeros(int(L * SR))
    tw = T(hit_at); k = tw / hit_at
    f = 1700 * (260 / 1700) ** (k ** 1.25) * (1 + 0.015 * np.sin(2 * np.pi * 6 * tw))   # the dive
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    air = np.zeros_like(tw); n = noise(hit_at); hop = 256
    for i in range(0, len(n), hop):
        seg = n[i:i + hop * 2]
        if len(seg) < 64: break
        fc = f[min(i, len(f) - 1)]
        air[i:i + len(seg)] += filt(seg, lo=fc * 0.5, hi=fc * 1.8, order=2) * np.hanning(len(seg))
    roar = norm(filt(noise(hit_at), lo=40, hi=220)) * k ** 2          # the weight coming down
    swell = (0.6 + 0.4 * k ** 1.5) * np.minimum(1, tw / 0.004) * np.minimum(1, (hit_at - tw) / 0.006)
    _place(out, (0.3 * tone + 0.22 * norm(air) + 0.3 * roar) * swell, 0)
    t = T(L - hit_at)
    sub = np.tanh(2.8 * np.sin(2 * np.pi * np.cumsum(28 + 110 * np.exp(-t / 0.06)) / SR)) * env(len(t), 0.0015, 0.9)
    crack = filt(noise(L - hit_at), lo=1800) * env(len(t), 0.0003, 0.035)
    punch = np.tanh(4 * np.sin(2 * np.pi * np.cumsum(62 + 210 * np.exp(-t / 0.035)) / SR)) * env(len(t), 0.001, 0.16)  # what a phone speaker plays
    body = norm(filt(noise(L - hit_at), lo=120, hi=3200)) * env(len(t), 0.001, 0.22)
    rum = norm(filt(noise(L - hit_at), hi=110)) * env(len(t), 0.03, 1.2)
    crash = norm(0.75 * sub + 0.8 * punch + 0.9 * crack + 1.5 * body + 0.4 * rum)
    _place(out, np.tanh(2.2 * crash) / np.tanh(2.2) * 1.15, hit_at)   # driven hard, so it is dense and loud
    t2 = T(0.6)                                                        # it settles: a second, smaller thud
    settle = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-t2 / 0.03)) / SR)) * env(len(t2), 0.001, 0.12) \
        + 0.8 * norm(filt(noise(0.6), lo=120, hi=2000)) * env(len(t2), 0.001, 0.08)
    _place(out, settle * 0.45, hit_at + 0.32)
    for _ in range(18):   # bits of debris bouncing after the crash
        t0 = hit_at + 0.06 + r.uniform(0, 0.95) ** 1.5; d = int(0.05 * SR); tt = np.arange(d) / SR
        g = np.sin(2 * np.pi * r.uniform(400, 1400) * tt) * env(d, 0.0004, 0.012) + 0.7 * filt(noise(0.05), lo=800, hi=4500) * env(d, 0.0003, 0.009)
        _place(out, g * r.uniform(0.1, 0.28), t0)
    return norm(out) * 0.95

# ---- the ear video (roach): small legs, a hair dryer, a drum kit...
def _swell(t, length, a=0.02, r=0.06): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, length - t) / r)
def skitter(length=0.6):
    """six little legs running: a fast patter of dry taps over a papery rustle"""
    t = T(length); r = np.random.default_rng(31); out = 0.05 * norm(filt(noise(length), lo=2500, hi=9000)) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t)); k = 0.0
    while k < length - 0.02:
        tt = T(0.02); f = r.uniform(1700, 4600)
        g = np.sin(2 * np.pi * f * tt) * env(len(tt), 0.0003, 0.0035) + 0.7 * filt(noise(0.02), lo=2200) * env(len(tt), 0.0002, 0.0035) + 0.5 * np.sin(2 * np.pi * f * 0.31 * tt) * env(len(tt), 0.0003, 0.005)
        _place(out, g * r.uniform(0.35, 1), k); k += r.uniform(0.016, 0.031)
    return norm(out) * _swell(t, length, 0.004, 0.03) * 0.6
def drums():
    """a one-second drum solo: bass drum, snare, a run of toms and a crash at both ends"""
    L = 2.3; out = np.zeros(int(L * SR)); tb = T(0.5); r = np.random.default_rng(4)
    bass = np.sin(2 * np.pi * np.cumsum(48 + 130 * np.exp(-tb / 0.03)) / SR) * env(len(tb), 0.001, 0.13) + 0.35 * filt(noise(0.5), lo=1500) * env(len(tb), 0.0003, 0.008)
    snare = norm(filt(noise(0.5), lo=900, hi=9000)) * env(len(tb), 0.0005, 0.08) + 0.6 * np.sin(2 * np.pi * 195 * tb) * env(len(tb), 0.0005, 0.06)
    tom = lambda f: np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-tb / 0.03))) / SR) * env(len(tb), 0.001, 0.11)
    tc = T(1.4); crash = (norm(filt(noise(1.4), lo=3500)) + 0.25 * sum(np.sin(2 * np.pi * f * tc + i) for i, f in enumerate([3170, 4230, 5390, 6410, 7730]))) * env(len(tc), 0.001, 0.42)
    for k in (0, 0.42, 0.84, 1.2): _place(out, bass * 1.0, k)
    for k in (0.24, 0.6, 1.02): _place(out, snare * 0.75, k)
    for i in range(10): _place(out, tom([210, 175, 140, 110][(i // 3) % 4]) * r.uniform(0.32, 0.5), i * 0.1208 + 0.06)
    _place(out, crash * 0.42, 0); _place(out, crash * 0.5, 1.2)
    return norm(np.tanh(1.4 * out)) * 0.95
def dryer(length=2.0):
    """a hair dryer: a motor that spins up under a wide rush of air"""
    t = T(length); f = 210 * np.minimum(1, 0.4 + 0.6 * t / 0.25) * (1 + 0.012 * np.sin(2 * np.pi * 3.1 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    motor = sum(np.sin(k * ph) / k ** 0.7 for k in (1, 2, 3, 5, 8, 13)); air = norm(filt(noise(length), lo=400, hi=6500, order=2))
    return norm(air + 0.22 * motor) * _swell(t, length, 0.12, 0.08) * 0.42
def sizzle(length=1.2):
    """something frying: a steady hiss full of spits and crackles"""
    t = T(length); r = np.random.default_rng(12); out = norm(filt(noise(length), lo=3500, hi=12000)) * (0.22 + 0.1 * np.sin(2 * np.pi * 6.3 * t + 1))
    for _ in range(int(length * 70)):
        tt = T(0.012); _place(out, filt(noise(0.012), lo=1800) * env(len(tt), 0.0002, 0.0022) * r.uniform(0.1, 0.55), r.uniform(0, max(0.01, length - 0.02)))
    return norm(out) * _swell(t, length, 0.03, 0.08) * 0.5
def glug(length=1.2):
    """a thick liquid poured in: rising bubbles over a soft pour"""
    t = T(length); r = np.random.default_rng(17); out = norm(filt(noise(length), lo=250, hi=1600)) * 0.16; k = 0.02
    while k < length - 0.1:
        d = r.uniform(0.05, 0.1); tt = T(d); f0 = r.uniform(190, 360); f = f0 * (1 + 1.5 * (tt / d) ** 1.4)
        _place(out, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 0.7 * r.uniform(0.5, 1), k); k += r.uniform(0.06, 0.13)
    return norm(out) * _swell(t, length, 0.01, 0.06) * 0.7
def plip():
    """one drop of water"""
    t = T(0.3); f = 520 + 1500 * np.minimum(1, t / 0.055) ** 2
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.035) + 0.3 * np.sin(2 * np.pi * 2900 * t) * env(len(t), 0.0005, 0.01)) * 0.7
def spray(length=0.8):
    """an aerosol: pssst"""
    t = T(length); return norm(filt(noise(length), lo=2600, hi=11500)) * _swell(t, length, 0.012, 0.09) * 0.42
def snore(length=1.4):
    """a deep breath in that rattles, and a long breath out"""
    t = T(length); u = t / length; r1 = np.clip(np.sin(np.pi * u / 0.52), 0, 1) * (u < 0.52); r2 = np.clip(np.sin(np.pi * (u - 0.6) / 0.4), 0, 1) * (u > 0.6)
    pulse = np.maximum(0, np.sin(2 * np.pi * np.cumsum(34 + 10 * u) / SR)) ** 3; rasp = norm(filt(noise(length), lo=140, hi=1100)) * (0.15 + pulse)
    return norm(rasp * r1 + 0.28 * norm(filt(noise(length), lo=700, hi=2800)) * r2) * 0.6
def shing():
    """a blade leaves its sheath: a scrape that turns into a bright ring"""
    t = T(1.1); sc = filt(noise(1.1), lo=3000, hi=9000) * np.minimum(1, t / 0.09) * np.exp(-np.maximum(0, t - 0.09) / 0.05)
    ring = sum(a * np.sin(2 * np.pi * f * t + i) for i, (f, a) in enumerate([(2093, .7), (3322, 1), (4751, .7), (6270, .5), (7919, .3)])) * np.minimum(1, t / 0.05) * np.exp(-t / 0.28)
    return norm(norm(sc) + 0.6 * norm(ring)) * 0.6
def horn(length=0.7):
    """a train horn, far too close"""
    t = T(length); bend = 1 - 0.03 * np.exp(-t / 0.05); x = sum(np.sign(np.sin(2 * np.pi * np.cumsum(f * bend) / SR)) * a for f, a in [(277.2, 1), (329.6, .9), (415.3, .9), (554.4, .5)])
    return norm(filt(x, lo=180, hi=2600, order=2) + 0.1 * filt(noise(length), lo=900, hi=5000)) * _swell(t, length, 0.03, 0.12) * 0.6

# ---- the bug-bite video: a mosquito by the ear, a spring, ten little heads, a music box, a camera...
def whine(length=1.0):
    """a mosquito by the ear: a thin, nasal tone that wanders in pitch"""
    t = T(length); f = 620 + 48 * np.sin(2 * np.pi * 1.3 * t) + 20 * np.sin(2 * np.pi * 5.1 * t + 1); ph = 2 * np.pi * np.cumsum(f) / SR
    x = filt(sum(np.sin(k * ph) / k ** 1.1 for k in range(1, 9)), lo=450, hi=5200, order=2)
    return norm(x) * (0.75 + 0.25 * np.sin(2 * np.pi * 7.3 * t)) * _swell(t, length, 0.08, 0.12) * 0.36
def boing():
    """a spring: a low twang whose pitch bounces"""
    t = T(0.6); f = (165 + 150 * t) * (1 + 0.5 * np.exp(-t / 0.2) * np.sin(2 * np.pi * 12 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return norm(sum(np.sin(k * ph) / k for k in (1, 2, 3, 4, 5))) * env(len(t), 0.002, 0.17) * 0.6
def moles(length=0.6):
    """ten little pops, one after the other, that climb a scale"""
    out = np.zeros(int((length + 0.2) * SR))
    for i, st in enumerate((0, 2, 4, 7, 9, 12, 14, 16, 19, 24)):
        tt = T(0.14); f = 392 * 2 ** (st / 12) * (1 + 1.1 * np.exp(-tt / 0.016)); _place(out, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.001, 0.042) * (0.8 + 0.02 * i), i * length / 10)
    return norm(out) * 0.6
def musicbox(length=2.2):
    """a cradle song on a little music box (a melody of our own)"""
    out = np.zeros(int(length * SR)); step = 0.21
    for i, st in enumerate((7, 4, 7, None, 9, 7, 4, None, 5, 2, 5, None, 7, 4, 0, None)):
        k = i * step
        if st is None or k > length - 0.1: continue
        tt = T(min(1.1, length - k)); f = 1046.5 * 2 ** (st / 12)
        _place(out, (np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.3) + 0.35 * np.sin(2 * np.pi * f * 3.01 * tt) * np.exp(-tt / 0.07) + 0.3 * np.sin(2 * np.pi * f * 0.5 * tt) * np.exp(-tt / 0.35)) * np.minimum(1, tt / 0.001), k)
    return norm(out) * _swell(T(length), length, 0.004, 0.12)[:len(out)] * 0.5
def shutter():
    """an old camera: click, the mirror, clack, and the flash charging again"""
    out = np.zeros(int(0.75 * SR))
    for k, a, f0 in ((0, 1.0, 1500), (0.07, 0.8, 950)):
        tt = T(0.05); _place(out, (filt(noise(0.05), lo=900, hi=8000) * env(len(tt), 0.0003, 0.008) + 0.6 * np.sin(2 * np.pi * f0 * tt) * env(len(tt), 0.0004, 0.01)) * a, k)
    tt = T(0.6); f = 1900 + 2600 * (tt / 0.6) ** 0.7; _place(out, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.6) * 0.05, 0.12)
    return norm(out) * 0.75
def tada(length=0.9):
    """two brass chords: ta-daaa"""
    out = np.zeros(int(length * SR))
    def brass(L, fs):
        tt = T(L); x = sum(sum(np.sin(2 * np.pi * f * k * tt + k) / k ** (1.1 + 0.8 * np.exp(-tt / 0.05)) for k in range(1, 9)) for f in fs); return norm(x) * _swell(tt, L, 0.012, 0.09)
    _place(out, brass(0.11, (392, 523.3, 659.3)) * 0.75, 0); _place(out, brass(max(0.2, length - 0.14), (523.3, 659.3, 784, 1046.5)), 0.14)
    return norm(filt(out, lo=200, hi=5200, order=2)) * 0.5
def toot(length=0.36):
    """a rude little bubble"""
    t = T(length); u = t / length; f = 128 - 34 * u + 9 * np.sin(2 * np.pi * 23 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = filt(np.maximum(0, np.sin(ph)) ** 5 * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t)), lo=110, hi=1500, order=2)
    return norm(x) * _swell(t, length, 0.012, 0.06) * 0.6
def fart(length=0.8):
    """a big one, through a mouth: loose lips that flap, a lot of air, and the pitch sags at the end"""
    t = T(length); u = t / length; f = 92 + 26 * np.sin(2 * np.pi * (2.1 * u + .1)) - 30 * u ** 2 + 10 * np.sin(2 * np.pi * 9.5 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    flap = np.maximum(0, np.sin(ph)) ** 6 * (0.7 + 0.3 * np.sin(2 * np.pi * 27 * t + 1)); air = noise(length)[:len(t)]
    x = 0.12 * norm(filt(flap, lo=80, hi=320, order=2)) + norm(filt(flap, lo=330, hi=1500, order=2)) + 0.5 * norm(filt(flap * air, lo=600, hi=2600, order=2))   # most of it over 300 Hz, so that a phone plays it
    return norm(np.tanh(1.6 * norm(x))) * _swell(t, length, 0.006, min(0.09, length * .3)) * 0.8
def gasp(length=0.36):
    """ten small chests fill with air at the same time"""
    t = T(length); r = np.random.default_rng(8); out = np.zeros(len(t))
    for _ in range(7):
        L = length * r.uniform(0.6, 0.85); tt = T(L); fc = r.uniform(1200, 2600); g = norm(filt(noise(L), lo=fc * 0.75, hi=fc * 1.5, order=3)) * np.sin(np.pi * tt / L) ** 0.8
        ph = 2 * np.pi * np.cumsum(r.uniform(560, 900) * (1 + 0.5 * tt / L)) / SR; _place(out, g + 0.18 * np.sin(ph) * np.sin(np.pi * tt / L), r.uniform(0, length - L))
    return norm(out) * _swell(t, length, 0.01, 0.04) * 0.55

# ---- the chicken video: a hen, a chick, a T. rex, velcro, coins, a cash register, an audience
def _voice(f, length, forms, bright=1.0, rough=0.0, seed=3):
    """a throat: a buzzing tone (f = pitch in Hz, one value per sample) through resonances [(Hz, width, gain)]"""
    n = len(f); r = np.random.default_rng(seed); ph = 2 * np.pi * np.cumsum(f * (1 + rough * filt(r.standard_normal(n), hi=60))) / SR
    x = sum(np.sin(k * ph) / k ** (1.35 / bright) for k in range(1, 26)); X = np.fft.rfft(x); q = np.fft.rfftfreq(n, 1 / SR); G = 0.06 + sum(g * np.exp(-0.5 * ((q - fc) / w) ** 2) for fc, w, g in forms)
    return norm(np.fft.irfft(X * G * (q < 9000), n))
def roar(length=1.1):
    """a T. rex, far too close: a torn, low scream that falls"""
    t = T(length); u = t / length; f = (58 + 62 * np.exp(-((u - 0.22) / 0.2) ** 2)) * (1 - 0.25 * u)
    low = _voice(f, length, [(260, 130, 1), (620, 200, .8), (1350, 380, .5), (2500, 600, .22)], bright=1.3, rough=0.5, seed=5)
    hi = _voice(f * 3.02 * (1 + 0.02 * np.sin(2 * np.pi * 19 * t)), length, [(700, 260, 1), (1700, 500, .7), (3200, 700, .3)], bright=1.2, rough=0.35, seed=9)
    air = norm(filt(noise(length), lo=220, hi=3600, order=2)); trem = 0.62 + 0.38 * np.sin(2 * np.pi * np.cumsum(31 - 9 * u) / SR)
    return norm(np.tanh(2.6 * (low + 0.55 * hi + 0.42 * air) * trem)) * _swell(t, length, 0.035, min(0.3, length * 0.4)) * 0.85
def growl(length=0.6):
    """the same T. rex, swallowed: a rumble from inside a belly"""
    t = T(length); f = 52 + 14 * np.sin(np.pi * t / length)
    return norm(filt(_voice(f, length, [(150, 80, 1), (330, 120, .5)], bright=1.1, rough=0.4, seed=12), hi=520, order=3) * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * t))) * _swell(t, length, 0.05, 0.15) * 0.7
def _hen(d, f0, f1, f2, seed=2):
    tt = T(d); u = tt / d; f = np.where(u < .35, f0 + (f1 - f0) * (u / .35) ** .7, f1 + (f2 - f1) * ((u - .35) / .65)); return _voice(f, d, [(1050, 300, 1), (1900, 420, .8), (3100, 600, .4)], bright=1.25, rough=0.12, seed=seed) * np.minimum(1, tt / 0.006) * np.clip((d - tt) / min(0.05, d * .5), 0, 1) ** .8
def cluck():
    """bok"""
    return _hen(0.095, 430, 760, 380) * 0.62
def bagawk(length=0.8):
    """bok bok ba-GAWK"""
    out = np.zeros(int((length + 0.05) * SR)); k = max(0.3, length * 0.55)
    for i in range(2): _place(out, _hen(0.085, 400, 640, 380, 2 + i) * 0.6, i * (length - k) / 2)
    tt = T(k); u = tt / k; f = np.where(u < .18, 480 + 700 * (u / .18), 1180 - 330 * ((u - .18) / .82) + 26 * np.sin(2 * np.pi * 17 * tt))
    _place(out, _voice(f, k, [(1150, 330, 1), (2300, 480, .9), (3600, 700, .45)], bright=1.35, rough=0.16, seed=7) * _swell(tt, k, 0.012, 0.1), length - k)
    return norm(out)[:int(length * SR)] * 0.66
def peep():
    """a two-day-old chick"""
    d = 0.13; tt = T(d); u = tt / d; f = 2900 + 1900 * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 0.8; ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.22 * np.sin(2 * ph)) * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.6 * 0.42
def velcro(length=0.34):
    """rrrrip"""
    t = T(length); u = t / length; rate = 70 + 190 * u ** 1.3; g = np.maximum(0, np.sin(2 * np.pi * np.cumsum(rate) / SR)) ** 6
    return norm(filt(noise(length), lo=1500, hi=10500) * (0.12 + g)) * _swell(t, length, 0.006, 0.02) * 0.62
def _clink(d, k=1.0): tt = T(d); return sum(a * np.sin(2 * np.pi * f * k * tt + i) for i, (f, a) in enumerate([(3120, 1), (5230, .8), (7480, .45), (9100, .25)])) * env(len(tt), 0.0006, d * .3)
def coin():
    """one coin on a table: it jumps, it jumps less, it lies down"""
    out = np.zeros(int(1.0 * SR)); k, gap, g = 0.0, 0.2, 1.0
    for i in range(9): _place(out, _clink(0.3, 1 + .02 * (i % 3)) * g, k); k += gap; gap *= 0.68; g *= 0.74
    return norm(out) * 0.5
def kaching():
    """a cash register: click, bell, drawer"""
    out = np.zeros(int(0.95 * SR)); tt = T(0.05); _place(out, filt(noise(0.05), lo=900, hi=7000) * env(len(tt), 0.0004, 0.01) * 0.8, 0); tb = T(0.8)
    for k, g in ((0.07, 1.0), (0.17, .8)): _place(out, sum(a * np.sin(2 * np.pi * f * tb + i) for i, (f, a) in enumerate([(2093, 1), (4186, .6), (5274, .5), (6272, .3)])) * env(len(tb), 0.001, 0.2) * g * .5, k)
    td = T(0.12); _place(out, norm(filt(noise(0.12), lo=200, hi=2600)) * env(len(td), 0.002, 0.04) * 0.7, 0.26)
    return norm(out) * 0.62
def applause(length=1.6):
    """a full theatre"""
    t = T(length); r = np.random.default_rng(21); out = 0.12 * norm(filt(noise(length), lo=700, hi=5200))
    for _ in range(int(length * 150)): tt = T(0.03); fc = r.uniform(900, 2300); _place(out, filt(noise(0.03), lo=fc * .7, hi=fc * 1.6, order=2) * env(len(tt), 0.0004, 0.007) * r.uniform(0.2, 1), r.uniform(0, max(0.01, length - 0.04)))
    return norm(out) * _swell(t, length, 0.1, min(0.4, length * .35)) * 0.5

# ---- the puppy video: wolves, a puppy that howls, a dishwasher, noses, a tongue, a window, a cow, a floorboard
def howl(length=1.2):
    """a wolf, from its hill: it climbs, it holds, it falls"""
    t = T(length); u = t / length; f = np.interp(u, [0, .12, .3, .72, 1], [300, 420, 610, 570, 380]) * (1 + 0.014 * np.sin(2 * np.pi * 5.4 * t) * np.clip((u - .25) / .2, 0, 1))
    return norm(_voice(f, length, [(600, 190, 1), (1230, 260, .42), (2300, 500, .12)], bright=0.8, rough=0.05, seed=31) + 0.04 * norm(filt(noise(length), lo=500, hi=2600))) * _swell(t, length, 0.07, min(0.3, length * .3)) * 0.6
def awoo(length=0.6):
    """an eight-week-old puppy tries to do the same: high, shaky, and its voice cracks"""
    t = T(length); u = t / length; f = np.interp(u, [0, .1, .28, .32, .8, 1], [520, 700, 1080, 960, 1040, 700]) * (1 + 0.03 * np.sin(2 * np.pi * 8.5 * t) * np.clip((u - .3) / .2, 0, 1))
    return norm(_voice(f, length, [(1050, 260, 1), (2150, 420, .5), (3300, 600, .2)], bright=0.95, rough=0.09, seed=37)) * _swell(t, length, 0.03, min(0.14, length * .3)) * 0.55
def yap():
    """one small bark"""
    d = 0.14; tt = T(d); u = tt / d; f = 480 + 560 * np.sin(np.pi * np.minimum(1, u * 1.25)) ** 0.8
    return norm(_voice(f, d, [(950, 280, 1), (1900, 420, .8), (3000, 600, .35)], bright=1.3, rough=0.14, seed=41) + 0.18 * norm(filt(noise(d), lo=900, hi=5000))) * np.minimum(1, tt / 0.005) * np.clip((d - tt) / 0.06, 0, 1) * 0.58
def beep():
    """a dishwasher that has finished"""
    d = 0.2; tt = T(d); return (np.sin(2 * np.pi * 1568 * tt) + 0.25 * np.sin(2 * np.pi * 3136 * tt)) * _swell(tt, d, 0.006, 0.03) * 0.4
def sniff(length=0.4):
    """a wet nose, working: short breaths in, each one climbs"""
    out = np.zeros(int((length + 0.05) * SR)); k = max(1, round(length / 0.13)); d = length / k
    for i in range(k):
        tt = T(d * .86); u = tt / tt[-1]; lo = norm(filt(noise(len(tt) / SR + 1 / SR)[:len(tt)], lo=1100, hi=2600, order=3)); hi = norm(filt(noise(len(tt) / SR + 1 / SR)[:len(tt)], lo=2600, hi=6500, order=3))
        _place(out, (lo * (1 - u) + hi * u) * np.sin(np.pi * u) ** 0.7 * (0.75 + 0.25 * (i % 2)), i * d)
    return norm(out)[:int(length * SR)] * 0.5
def lick(length=0.34):
    """a very big tongue, from the chin to the ears"""
    t = T(length); u = t / length; x = np.zeros(len(t)); hop = 512; nz = noise(length + 0.05)
    for i in range(0, len(t), hop):
        seg = nz[i:i + hop * 2][:len(t) - i]
        if len(seg) < 64: break
        fc = 420 + 2100 * (i / len(t)) ** 1.6; x[i:i + len(seg)] += filt(seg, lo=fc * .6, hi=fc * 1.5, order=3) * np.hanning(len(seg))
    f = 170 + 420 * u ** 2; wet = np.maximum(0, np.sin(2 * np.pi * np.cumsum(38 + 40 * u) / SR)) ** 4
    return norm(norm(x) * (0.45 + 0.55 * wet) + 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * wet) * _swell(t, length, 0.02, 0.05) * 0.62
def glass():
    """a window goes: the crack, and the pieces on the floor"""
    L = 0.95; out = np.zeros(int(L * SR)); r = np.random.default_rng(17); tt = T(0.3); _place(out, norm(filt(noise(0.3), lo=1800, hi=12000)) * env(len(tt), 0.0008, 0.06), 0)
    for i in range(34):
        k = 0.6 * r.random() ** 1.7; tq = T(0.3); f = r.uniform(2300, 8800); _place(out, (np.sin(2 * np.pi * f * tq) + .5 * np.sin(2 * np.pi * f * 1.47 * tq + 1)) * env(len(tq), 0.0005, r.uniform(.02, .09)) * r.uniform(.15, .55) * (1 - k), k)
    return norm(out) * 0.6
def moo(length=0.6):
    """a cow that got the message too"""
    t = T(length); u = t / length; f = np.interp(u, [0, .25, .7, 1], [118, 158, 146, 104])
    return norm(_voice(f, length, [(320, 120, 1), (760, 170, .55), (1500, 300, .16)], bright=1.05, rough=0.06, seed=43)) * _swell(t, length, 0.05, 0.12) * 0.62
def creak(length=0.42):
    """a floorboard at night: it holds on, it lets go, it holds on"""
    t = T(length); u = t / length; g = np.maximum(0, np.sin(2 * np.pi * np.cumsum(46 + 78 * np.sin(np.pi * u) ** 1.4 + 14 * np.sin(2 * np.pi * 6 * t)) / SR)) ** 9
    x = filt(g * (1 + .3 * noise(length)[:len(t)]), lo=280, hi=2600, order=2) + 0.6 * filt(g, lo=760, hi=1150, order=3)
    return norm(x) * _swell(t, length, 0.02, 0.09) * 0.6

# ---- the haircut video: hair clippers
def clippers(length=1.0):
    """hair clippers: a hard hum full of harmonics that sinks when they bite into the hair, the crackle of the cut, and free again at the end"""
    t = T(length); u = t / length; r = np.random.default_rng(51); load = np.interp(u, [0, .12, .82, .9, 1], [.6, 1, 1, .1, 0]); f = 124 - 16 * load + 1.5 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR; hum = filt(sum(np.sin(k * ph + k * k) / k ** .75 for k in range(1, 34)) * (0.82 + 0.18 * np.sin(ph / 2)), lo=180, hi=5200, order=2)
    grains = (r.random(len(t)) < 420 * load / SR) * r.standard_normal(len(t)); cut = filt(np.convolve(grains, np.exp(-np.arange(90) / 22.0))[:len(t)], lo=1800, hi=9000)
    return norm(norm(hum) + 0.45 * norm(cut)) * _swell(t, length, 0.008, 0.06) * 0.5

def mumble(length=1.3):
    """somebody talks to you and your ears are plugged: only the tune of a question gets through, no words"""
    t = T(length); u = t / length; n = max(2, round(length * 4.4)); o = np.abs(np.sin(np.pi * n * u)) ** .7 * (1 - .35 * (np.floor(n * u) % 3 == 1)); f = (118 + 16 * np.sin(2 * np.pi * 1.3 * t) + 9 * np.sin(2 * np.pi * 3.1 * t + 1)) * (1 + .42 * np.clip((u - .74) / .26, 0, 1) ** 1.5)
    ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k ** .9 for k in range(1, 16)); x = filt(s, lo=90, hi=300, order=2) * (.35 + .65 * o) + .9 * filt(s, lo=300, hi=620, order=2) * o ** 2
    return norm(filt(x, hi=700, order=2)) * _swell(t, length, 0.03, 0.08) * 0.6

def squeak(length=0.34):
    """a rubber toy when it is squeezed: the squeak going in and, lower and with more air, coming out"""
    t = T(length); u = t / length; r = np.random.default_rng(61); inn = u < .58; f = np.where(inn, np.interp(u, [0, .10, .30, .58], [620, 1500, 1680, 1560]), np.interp(u, [.58, .70, 1], [1050, 1180, 820])) * (1 + .012 * np.sin(2 * np.pi * 38 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph + k) / k ** .8 for k in range(1, 7)); a = np.interp(u, [0, .05, .45, .56, .60, .68, .92, 1], [0, 1, .9, 0, 0, .55, .25, 0]); air = filt(r.standard_normal(len(t)), lo=1500, hi=8000)
    return norm(norm(filt(s, lo=500, hi=9000, order=2)) + .25 * norm(air) * np.where(inn, .6, 1.3)) * a * 0.5

def kiss():
    """a big wet kiss: the lips hold on, squeak as they let go, and the pop"""
    d, r = .36, np.random.default_rng(62); t = T(d); a = .17; f = np.interp(t, [0, a * .6, a], [520, 1150, 2500]) * (1 + .05 * np.sin(2 * np.pi * 47 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    suck = (np.sin(ph) + .5 * np.sin(2 * ph + 1) + .3 * np.sin(3 * ph)) * np.interp(t, [0, .03, a - .01, a + .004], [0, .35, .8, 0]) * (.65 + .35 * np.sin(2 * np.pi * 61 * t) ** 2); wet = filt(r.standard_normal(len(t)), lo=900, hi=5200) * np.interp(t, [0, .04, a, a + .01], [0, .25, .45, 0])
    q = np.maximum(0, t - a); p = np.sin(2 * np.pi * np.cumsum(np.interp(q, [0, .05], [900, 260])) / SR) * np.exp(-q / .022) * (t >= a); cl = filt(r.standard_normal(len(t)), lo=1200, hi=7000) * np.exp(-q / .006) * (t >= a)
    return norm(.55 * suck + .6 * wet + 1.1 * p + .7 * cl) * 0.6

def zipper(length=0.4):
    """a zip that closes: its teeth, one after another, faster and higher, and the little stop at the end"""
    t = T(length + .08); x = np.zeros(len(t)); r = np.random.default_rng(63); n = max(12, int(length * 105))
    for i in range(n):
        u = (i / n) ** .82; j = int(u * length * SR); g = T(.014); f = 1500 + 2300 * u; x[j:j + len(g)] += ((np.sin(2 * np.pi * f * g) + .6 * np.sin(2 * np.pi * f * 2.3 * g + 1)) * np.exp(-g / .0032) + r.standard_normal(len(g)) * .5 * np.exp(-g / .002))[:len(x) - j] * (.55 + .45 * u) * r.uniform(.8, 1)
    j = int(length * SR); g = T(.07); x[j:j + len(g)] += (np.sin(2 * np.pi * 2100 * g) * np.exp(-g / .012) + r.standard_normal(len(g)) * np.exp(-g / .004))[:len(x) - j] * 1.5
    return norm(filt(x, lo=900, hi=11000, order=2)) * 0.5

def scratch(length=0.5):
    """nails scratching fur: short soft strokes, there and back"""
    t = T(length); r = np.random.default_rng(64); n = max(2, round(length * 10.8)); k = np.floor(t / length * n); o = np.sin(np.pi * ((t / length * n) % 1)) ** .8; gr = (r.random(len(t)) < .05) * r.standard_normal(len(t)); a = filt(r.standard_normal(len(t)) + 6 * gr, lo=1700, hi=8200, order=2); b = filt(r.standard_normal(len(t)) + 6 * gr, lo=900, hi=4200, order=2)
    return norm(norm(a) * (k % 2 == 0) + norm(b) * .85 * (k % 2 == 1)) * o * _swell(t, length, .01, .04) * 0.5

SFX = {'rewind': rewind, 'whoosh': whoosh, 'pop': pop, 'tick': tick, 'hit': hit, 'boom': boom, 'stamp': stamp, 'ding': ding, 'alarm': alarm, 'rumble': rumble, 'intro': intro,
       'fall': fall, 'buzz': buzz, 'sting': sting, 'heart': heart, 'crunch': crunch, 'squish': squish, 'splash': splash, 'scrape': scrape, 'kick': kick,
       'creep': creep, 'night': night, 'drone': drone, 'drop': drop,
       'skitter': skitter, 'drums': drums, 'dryer': dryer, 'sizzle': sizzle, 'glug': glug, 'plip': plip, 'spray': spray, 'snore': snore, 'shing': shing, 'horn': horn,
       'whine': whine, 'boing': boing, 'moles': moles, 'musicbox': musicbox, 'shutter': shutter, 'tada': tada, 'toot': toot, 'fart': fart, 'gasp': gasp,
       'roar': roar, 'growl': growl, 'cluck': cluck, 'bagawk': bagawk, 'peep': peep, 'velcro': velcro, 'coin': coin, 'kaching': kaching, 'applause': applause,
       'howl': howl, 'awoo': awoo, 'yap': yap, 'beep': beep, 'sniff': sniff, 'lick': lick, 'glass': glass, 'moo': moo, 'creak': creak, 'clippers': clippers, 'mumble': mumble, 'squeak': squeak, 'kiss': kiss, 'zip': zipper, 'scratch': scratch}
NODUCK = {'intro', 'drop'}   # sounds that must cut through the voice
LENGTHED = {'drop', 'whoosh', 'alarm', 'rumble', 'fall', 'buzz', 'heart', 'squish', 'scrape', 'creep', 'night', 'drone', 'rewind',
            'skitter', 'dryer', 'sizzle', 'glug', 'spray', 'snore', 'horn', 'whine', 'moles', 'musicbox', 'tada', 'toot', 'fart', 'gasp',
            'roar', 'growl', 'bagawk', 'velcro', 'applause', 'howl', 'awoo', 'sniff', 'lick', 'moo', 'creak', 'clippers', 'mumble', 'squeak', 'zip', 'scratch'}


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


def covered(voice_path, voice, layers, floor=3):
    """Print the words of words.json that stand less than `floor` dB over each layer (500-4000 Hz)."""
    path = os.path.join(os.path.dirname(os.path.abspath(voice_path)), 'words.json')
    if not os.path.exists(path): return
    level = lambda x, i, j: 10 * np.log10(np.mean(x[i:j] ** 2) + 1e-9)
    v = filt(voice, 500, 4000)
    for name, rest in layers:
        r = filt(rest, 500, 4000); low = []
        for s, e, text, *_ in json.load(open(path)):
            i, j = int(max(0, s - .02) * SR), min(len(v), int((e + .04) * SR)); d = level(v, i, j) - level(r, i, j) if j > i else 99
            if d < floor: low.append((d, f'{text} {s:.1f}s ({d:.0f})'))
        print(f'words covered by {name}:', ', '.join(t for _, t in sorted(low)) or 'none')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--events', required=True); ap.add_argument('--total', type=float, required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--voice')
    ap.add_argument('--sfx-vol', type=float, default=0.5)
    ap.add_argument('--music'); ap.add_argument('--music-start', type=float, default=0.0)
    ap.add_argument('--music-vol', type=float, default=0.22); ap.add_argument('--out-music')
    ap.add_argument('--music2'); ap.add_argument('--music2-at', type=float); ap.add_argument('--music2-start', type=float, default=0.0)
    ap.add_argument('--music2-vol', type=float); ap.add_argument('--music-end', type=float); ap.add_argument('--music-gaps', default=''); ap.add_argument('--music-muffle', default=''); ap.add_argument('--music-fade', default='.4,1.2')
    a = ap.parse_args()
    N = int(a.total * SR)
    voice = np.zeros(N)
    if a.voice:
        v = decode(a.voice); voice[:min(N, len(v))] = v[:N]
    sfx = np.zeros(N); free = np.zeros(N)
    cache = {}
    for e in json.load(open(a.events)):
        t, kind, gain = e[:3]; ln = e[3] if len(e) > 3 and kind in LENGTHED else None
        if kind not in SFX: continue
        key = (kind, ln)
        if key not in cache: cache[key] = SFX[kind](ln) if ln else SFX[kind]()
        s = cache[key]; i = int(t * SR); j = min(N, i + len(s))
        if i < N: (free if kind in NODUCK else sfx)[i:j] += s[:j - i] * gain
    # SFX sit a little lower when someone is talking, and lower still where speech is understood (500-4000 Hz)
    duck_v = np.clip(follower(voice) / 0.05, 0, 1) if a.voice else np.zeros(N)
    clean = voice + (sfx * (1 - 0.35 * duck_v) - filt(sfx, 500, 4000) * 0.28 * duck_v) * a.sfx_vol + free * a.sfx_vol
    write(a.out, clean * 0.9 / max(1.0, np.max(np.abs(clean))))
    if a.music:
        m = decode(a.music, a.music_start, a.total); mus = np.zeros(N); mus[:min(N, len(m))] = m[:N]
        mus = norm(mus) * 0.9 * a.music_vol
        if a.music2 and a.music2_at is not None:
            i2 = int(a.music2_at * SR); n = np.arange(N); i1 = int((a.music_end if a.music_end is not None else a.music2_at) * SR)
            mus *= np.clip((i1 - n) / (0.25 * SR), 0, 1)            # first song out just before the switch
            m2 = decode(a.music2, a.music2_start, a.total - a.music2_at); s2 = np.zeros(N); L = min(N - i2, len(m2))
            if L > 0: s2[i2:i2 + L] = norm(m2[:L]) * 0.9
            s2 *= np.clip((n - i2) / (0.3 * SR), 0, 1) * (a.music2_vol if a.music2_vol is not None else a.music_vol)
            mus = mus + s2
        for part in filter(None, a.music_muffle.split(',')):   # heard with plugged ears: only the low notes get through
            p, q = (float(x) * SR for x in part.split('-')); n = np.arange(N); k = np.clip(np.minimum((n - p) / (.18 * SR), (q - n) / (.03 * SR)), 0, 1); low = filt(mus, hi=260, order=2); low *= .8 * np.sqrt(np.mean(mus ** 2) / (np.mean(low ** 2) + 1e-12)); mus = mus * (1 - k) + low * k
        fi, fo = (max(.002, float(x)) for x in a.music_fade.split(',')); fade = np.minimum(1, np.arange(N) / (fi * SR)) * np.minimum(1, (N - np.arange(N)) / (fo * SR))
        for gap in filter(None, a.music_gaps.split(',')):
            p, q = (float(x) * SR for x in gap.split('-')); n = np.arange(N)
            fade = fade * np.clip(np.maximum((p - n) / (.1 * SR), (n - q) / (.06 * SR)), 0, 1)     # out in .1 s before it, in again in .06 s
        duck = 1 - 0.55 * np.clip(follower(voice, 0.03, 0.4) / 0.04, 0, 1) if a.voice else np.ones(N)
        full = clean + (mus * duck - filt(mus, 500, 4000) * 0.35 * (1 - duck)) * fade
        write(a.out_music or a.out.replace('.wav', '_music.wav'), full * 0.9 / max(1.0, np.max(np.abs(full))))
    if a.voice: covered(a.voice, voice, [('the effects', clean - voice)] + ([('effects + song', full - voice)] if a.music else []))


if __name__ == '__main__':
    main()
