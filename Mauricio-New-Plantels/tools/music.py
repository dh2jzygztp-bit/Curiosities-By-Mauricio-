#!/usr/bin/env python3
"""Background music for a long video: our own little tunes, played by instruments made here with numpy (no samples, no copyright).

  python3 tools/music.py ../VIDEO/music.json OUT.wav

music.json: {"total": 483.2, "sections": [[start, "sneak", key, level], ...], "stops": [[from, to], ...]}
  sections  each one plays its tune from its start until the next one. key = semitones up or down (0 = as written), level = loudness (1)
  stops     the music is silent there (a stamp, a joke that needs silence)
Tunes: tense (a heartbeat, a clock and a held note) · hush (only the clock) · sneak (plucked strings and finger snaps, on tiptoe) · tango · oompah
(tuba and marimba, tourists on holiday) · lullaby (music box) · vampire (an organ waltz) · spy (a running bass) · cowboy (twangy guitar) · tender
(music box and strings, slow) · sunrise (bells and plucks).
The file is as long as the video, so build.js takes it with --music OUT.wav --music-start 0.
"""
import json, sys, wave
from functools import lru_cache
import numpy as np

SR = 44100
rng = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda sec: np.arange(int(sec * SR)) / SR


def filt(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: X *= 1 / np.sqrt(1 + (lo / f) ** (2 * order))
    return np.fft.irfft(X, len(x))
def fit(x, a=.002, r=.02):
    n = len(x); i = np.arange(n) / SR; return x * np.clip(i / a, 0, 1) * np.clip((n / SR - i) / r, 0, 1)
def pk(x, v=1.): return x / (np.max(np.abs(x)) + 1e-9) * v


# ---------------------------------------------------------------- instruments: (midi note, seconds) → sound
def string(m, sec, damp, soft, seed=0, pick=.5):
    """a plucked string (Karplus-Strong): damp = how fast it dies, soft = how dull the pluck is"""
    f = hz(m); per = SR / f; L = int(per); g = np.random.default_rng(seed + int(m) * 7)
    e = filt(g.standard_normal(L * 4), hi=soft)[L:2 * L]; e = e - np.roll(e, int(L * pick) or 1); y = np.zeros(int(sec * SR * 1.02) + 2 * L); y[:L] = e
    gain = np.exp(-damp / f)
    for i in range(L, len(y) - L, L):
        b = y[i - L:i]; p = np.concatenate(([y[i - L - 1] if i > L else b[-1]], b[:-1])); y[i:i + L] = gain * .5 * (b + p)
    x = np.arange(int(sec * SR)) * (L + .5) / per          # retune: the loop is a whole number of samples
    return np.interp(x, np.arange(len(y)), y)
@lru_cache(None)
def pizz(m, sec=.5): return pk(fit(filt(string(m, sec, 9, 2600, 1), lo=110), .001, .12))
@lru_cache(None)
def bass(m, sec=.7):
    t = T(sec); x = pk(string(m, sec, 5, 900, 2)) * .8 + np.sin(2 * np.pi * hz(m) * t) * np.exp(-t / .3) * .7
    return pk(fit(filt(x, hi=1400), .003, .1))
@lru_cache(None)
def guitar(m, sec=.9):
    t = T(sec); v = string(m, sec, 3.2, 5200, 3, .22); w = np.interp(np.clip(t + .0006 * np.sin(2 * np.pi * 5.4 * t) * np.clip(t / .25, 0, 1), 0, sec), t, v); return pk(fit(filt(w, lo=160), .001, .15))
def bells(m, sec, parts):
    t = T(sec); return pk(fit(sum(a * np.sin(2 * np.pi * hz(m) * r * t) * np.exp(-t / d) for r, a, d in parts), .001, .08))
@lru_cache(None)
def marimba(m, sec=.6): return bells(m, sec, [(1, 1, .22), (3.93, .28, .05), (9.2, .1, .018)])
@lru_cache(None)
def box(m, sec=1.6): return bells(m, sec, [(1, 1, .7), (2.003, .35, .4), (5.42, .22, .12), (8.9, .08, .05)])
@lru_cache(None)
def glock(m, sec=1.2): return bells(m, sec, [(1, 1, .45), (2.76, .4, .2), (5.4, .2, .08)])
def tone(m, sec, amps, vib=0, a=.03, r=.08, cents=(0,)):
    t = T(sec); out = 0
    for c in cents:
        ph = 2 * np.pi * hz(m + c / 100) * t + vib * np.sin(2 * np.pi * 5.6 * t) * np.clip(t / .3, 0, 1); out = out + sum(k * np.sin((i + 1) * ph + i * c) for i, k in enumerate(amps) if hz(m) * (i + 1) < 9000)
    return pk(fit(out, a, r))
@lru_cache(None)
def organ(m, sec): return tone(m, sec, (1, .7, .55, .4, 0, .3, 0, .22), .06, .012, .06, (0, 5))
@lru_cache(None)
def reed(m, sec): return filt(tone(m, sec, tuple(1 / (i + 1) ** .8 for i in range(14)), .1, .03, .06, (-7, 7)), hi=2600)
@lru_cache(None)
def tuba(m, sec): return filt(tone(m, sec, (1, .6, .35, .18, .08), 0, .022, .07), hi=900)
@lru_cache(None)
def clar(m, sec): return tone(m, sec, (1, .04, .5, .04, .3, .03, .14), .12, .02, .05)
@lru_cache(None)
def strings(m, sec, a=.35, r=.5): return pk(fit(filt(tone(m, sec, tuple(1 / (i + 1) for i in range(12)), .15, .01, .01, (-11, -4, 5, 12)), hi=1500), min(a, sec / 3), min(r, sec / 2)))
@lru_cache(None)
def shiver(m, sec):
    t = T(sec); return strings(m, sec, .5, .3) * (.55 + .45 * np.abs(np.sin(np.pi * 11.5 * t))) * (.35 + .65 * t / sec)


def nz(sec, seed=0): return np.random.default_rng(seed).standard_normal(int(sec * SR))
def ev(n, d, a=.0008): t = np.arange(n) / SR; return (1 - np.exp(-t / a)) * np.exp(-t / d)
@lru_cache(None)
def snap(k=0): x = filt(nz(.16, 5 + k), lo=1300, hi=3800, order=3); n = len(x); y = x * ev(n, .016); i = int(.011 * SR); y[i:] += .7 * x[:n - i] * ev(n - i, .02); return pk(y)
@lru_cache(None)
def shaker(k=0): x = filt(nz(.09, 9 + k), lo=5200, order=3); return pk(x * np.sin(np.pi * np.arange(len(x)) / len(x)) ** 1.6)
@lru_cache(None)
def brush(k=0): x = filt(nz(.2, 14 + k), lo=900, hi=6500); return pk(x * ev(len(x), .05, .004))
@lru_cache(None)
def castanet(k=0): x = filt(nz(.05, 20 + k), lo=1900, hi=4200, order=4); return pk(x * ev(len(x), .007))
@lru_cache(None)
def kick(): t = T(.3); return pk(np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-t / .03)) / SR) * ev(len(t), .1, .003))
@lru_cache(None)
def heart(): k = kick(); y = np.zeros(int(.62 * SR)); y[:len(k)] += k; i = int(.24 * SR); y[i:i + len(k)] += .65 * k; return y
@lru_cache(None)
def tick(hi=1): t = T(.06); f = 2100 if hi else 1500; return pk(np.sin(2 * np.pi * f * t) * ev(len(t), .007) + .4 * filt(nz(.06, 30 + hi), lo=2500) * ev(len(t), .002))
@lru_cache(None)
def triangle(): return bells(96, .7, [(1, 1, .3), (1.51, .6, .2), (2.7, .5, .12)])


# ---------------------------------------------------------------- the tunes. Each one: beats per minute, beats in a bar, chords, and what every bar plays
m3, M3, D7 = (0, 3, 7), (0, 4, 7), (0, 4, 7, 10)
class Bar:
    def __init__(s, S, i, t, beat, sw, root, chord, nxt, end): s.S, s.i, s.t, s.b, s.sw, s.root, s.chord, s.nxt, s.end = S, i, t, beat, sw, root, chord, nxt, end
    def at(s, q): f = q % 1; f = f * (s.sw / .5) if f <= .5 else s.sw + (f - .5) * (1 - s.sw) / .5; return s.t + (int(q // 1) + f) * s.b
    def play(s, q, x, v):
        t = s.at(q)
        if t < s.end - .1: s.S.add(t, x, v)
    def chordal(s, q, fn, v, base=60, **k):       # the chord, close to one place of the keyboard
        for n in s.chord: m = s.root + n; m += 12 * round((base - m) / 12); s.play(q, fn(m, **k), v)
low = lambda m, a=33, b=45: m - 12 * int(np.ceil((m - b) / 12)) if m > b else m + 12 * int(np.ceil((a - m) / 12)) if m < a else m
def riff(b, fn, notes, v, up, **k):
    for q, n, *d in notes: b.play(q, fn(b.S.key + up + n, *(x * b.b for x in d), **k) if d else fn(b.S.key + up + n, **k), v)


def sneak(b):
    i, r = b.i, low(b.root); nx = low(b.nxt); b.play(0, bass(r), .85); b.play(1.5, bass(r + 7 if r + 7 < 50 else r - 5), .45); b.play(2, bass(r), .7); b.play(3, bass(nx - 1 if i % 2 else nx + 1), .6)
    for q in (1, 3): b.chordal(q, pizz, .3, 62, sec=.32); b.play(q, snap(i % 2), .42)
    for q in (0, .5, 1, 1.5, 2, 2.5, 3, 3.5): b.play(q, tick(q % 1 == 0), .1)
    A = [[(0, 12), (1.5, 15), (2, 14), (2.5, 15), (3.5, 19)], [(0, 18), (.5, 19), (2, 12)], [], [(2, 7), (2.5, 8), (3, 9), (3.5, 10)], [(0, 19), (.5, 18), (1, 17), (1.5, 15), (2, 14), (2.5, 12)], [(0, 12), (.5, 14), (3, 8)], [], [(1, 14), (1.5, 11), (2, 8), (3, 7)]]
    riff(b, marimba, A[i % 8], .5, 57)
def tango(b):
    i, r = b.i, low(b.root); [b.play(q, bass(r + n), v) for q, n, v in ((0, 0, .9), (1.5, 0, .5), (2, 7 if r < 40 else -5, .75), (3, 0, .6))]
    for q in (1, 2, 3): b.chordal(q, pizz, .3, 62, sec=.26)
    for q, v in ((0, .3), (1.5, .2), (2, .3), (3, .3)) + (((3.5, .2), (3.75, .2)) if i % 2 else ()): b.play(q, castanet(int(q * 2) % 3), v)
    A = [[(0, 12, 1.4), (1.5, 14, .45), (2, 15, .9), (3, 14, .9)], [(0, 11, 1.8), (2.5, 7, .4), (3, 8, .8)], [(0, 14, 1.4), (1.5, 15, .45), (2, 17, .9), (3, 15, .9)], [(0, 12, 2.4)], [(0, 17, 1.4), (1.5, 19, .45), (2, 20, .9), (3, 17, .9)], [(0, 15, 1.9), (2.5, 12, .4), (3, 14, .8)], [(0, 14, .9), (1, 11, .9), (2, 8, .9), (3, 7, .9)], [(0, 12, 1.6)]]
    riff(b, reed, A[i % 8], .3, 57)
def oompah(b):
    i, r = b.i, low(b.root, 31, 43); b.play(0, tuba(r, b.b * .55), .8); b.play(2, tuba(r + 7 if r < 38 else r - 5, b.b * .55), .7)
    for q in (1, 3): b.chordal(q, pizz, .32, 64, sec=.24); b.play(q, brush(i % 2), .2)
    for q in (0, .5, 1, 1.5, 2, 2.5, 3, 3.5): b.play(q, shaker(int(q * 2) % 3), .1)
    A = [[(0, 7), (.5, 9), (1, 7), (1.5, 4), (2, 12), (3, 7)], [(0, 4), (.5, 5), (1, 7), (2, 4), (3, 0)], [(0, 5), (.5, 7), (1, 5), (1.5, 2), (2, 11), (3, 5)], [(0, 2), (1, 5), (2, 7)], [(0, 9), (.5, 11), (1, 9), (1.5, 5), (2, 14), (3, 9)], [(0, 7), (.5, 9), (1, 11), (2, 5), (3, 2)], [(0, 12), (.5, 11), (1, 9), (1.5, 7), (2, 4), (3, 7)], [(0, 0), (2, 12)]]
    riff(b, marimba, A[i % 8], .42, 67)
def lullaby(b):
    i = b.i; b.play(0, bass(low(b.root)), .5)
    for q in (1, 2): b.chordal(q, pizz, .2, 62, sec=.4)
    A = [[(0, 16), (1, 19), (2, 16)], [(0, 21), (2, 19)], [(0, 17), (1, 16), (2, 14)], [(0, 19)], [(0, 16), (1, 19), (2, 24)], [(0, 21), (2, 16)], [(0, 14), (1, 17), (2, 11)], [(0, 12)]]
    riff(b, box, A[i % 8], .42, 60); b.play(0, strings(low(b.root, 48, 60), b.b * 3.2), .1)
def vampire(b):
    i, r = b.i, low(b.root, 36, 47); b.play(0, organ(r, b.b * .9), .5)
    for q in (1, 2): b.chordal(q, organ, .15, 62, sec=round(b.b * .42, 3))
    A = [[(0, 12, 1.8), (2, 14, .8)], [(0, 15, 1.8), (2, 19, .8)], [(0, 18, 1.8), (2, 17, .8)], [(0, 14, 2.6)], [(0, 20, 1.8), (2, 17, .8)], [(0, 19, 1.8), (2, 15, .8)], [(0, 14, .9), (1, 17, .9), (2, 11, .9)], [(0, 12, 2.4)]]
    riff(b, organ, A[i % 8], .24, 60); b.play(0, tick(1), .12)
def spy(b):
    i, r = b.i, low(b.root, 38, 49)
    for q, n in ((0, 0), (.5, 0), (1, 3), (1.5, 0), (2, 5), (2.5, 6), (3, 7 if i % 2 else 5), (3.5, 6 if i % 2 else 3)): b.play(q, bass(r + n, .3), .62)
    for q in np.arange(0, 4, .25): b.play(q, shaker(int(q * 4) % 3), .14 if q % 1 else .2)
    for q in (1, 3): b.play(q, snap(0), .3)
    if i % 4 == 2: riff(b, guitar, [(0, 19), (1.5, 18), (3, 15)], .34, 52)
    if i % 4 == 0: b.chordal(0, strings, .12, 57, sec=round(b.b * 7.6, 3))
def cowboy(b):
    i, r = b.i, low(b.root, 38, 49); b.play(0, bass(r, .5), .8); b.play(2, bass(r - 5, .5), .7)
    for q in (1, 3): b.chordal(q, guitar, .24, 62, sec=.22); b.play(q, brush(1), .24)
    for q in (0, .5, .75, 1, 1.5, 1.75, 2, 2.5, 2.75, 3, 3.5, 3.75): b.play(q, castanet(2), .13 if q % 1 else .2)
    A = [[(0, 12), (.5, 14), (1, 16), (2, 19)], [(0, 16), (1, 14), (2, 12)], [(0, 21), (.5, 19), (1, 17), (2, 12)], [(2.5, 7), (3, 9), (3.5, 10)], [(0, 12), (1, 16), (1.5, 14), (2, 12)], [(0, 11), (1, 14), (2, 17)], [(0, 16), (.5, 14), (1, 12), (2, 7)], [(2, 11), (3, 14)]]
    riff(b, guitar, A[i % 8], .5, 52)
def tender(b):
    i = b.i; b.chordal(0, strings, .16, 60, sec=round(b.b * 4.3, 3)); b.play(0, bass(low(b.root), 1.2), .45); n = [0, 7, 12, 16 if b.chord[1] == 4 else 15]
    for q, j in ((0, 0), (1, 1), (2, 2), (3, 1)): b.play(q, pizz(low(b.root, 48, 59) + n[j], .6), .22)
    A = [[(0, 16), (2, 19)], [(0, 21), (2, 19), (3, 17)], [(0, 16), (2, 12)], [(0, 14)], [(0, 17), (2, 21)], [(0, 19), (2, 16)], [(0, 14), (1, 16), (2, 17)], [(0, 12)]]
    riff(b, box, A[i % 8], .36, 60)
def sunrise(b):
    i, r = b.i, low(b.root); b.play(0, bass(r), .75); b.play(2.5, bass(r + 7 if r < 40 else r - 5), .5); b.play(0, kick(), .3); b.play(2, kick(), .25)
    for q in (0, .5, 1.5, 2, 3, 3.5): b.chordal(q, pizz, .2 if q % 1 else .28, 65, sec=.3)
    for q in np.arange(0, 4, .5): b.play(q, shaker(int(q * 2) % 3), .13)
    for q in (1, 3): b.play(q, snap(0), .34)
    A = [[(0, 12), (.5, 16), (1, 19), (2.5, 16)], [(0, 14), (.5, 11), (1, 7)], [(0, 16), (.5, 19), (1, 21), (2.5, 19)], [(0, 17), (1, 16), (2, 14)], [(0, 24), (1, 19), (1.5, 16)], [(0, 14), (2, 19)], [(0, 21), (.5, 19), (1, 16), (2, 12)], [(0, 14), (1, 16), (2, 17)]]
    riff(b, glock, A[i % 8], .3, 67)
def tense(b):
    if b.i % 2 == 0: b.play(0, strings(low(b.S.key + 45, 33, 44), b.b * 9, .8, .8), .34); b.play(0, shiver(b.S.key + 64 + (b.i // 2) % 2, round(b.b * 8.4, 3)), .1)
    for q in (0, 2): b.play(q, heart(), .55)
    for q in range(4): b.play(q, tick(q % 2 == 0), .22)
def hush(b):
    for q in range(4): b.play(q, tick(q % 2 == 0), .26)
    if b.i % 2 == 0: b.play(0, strings(low(b.S.key + 45, 45, 56), b.b * 8, 1, 1), .1)


MIN, MAJ = [(0, m3), (0, m3), (5, m3), (0, m3), (8, M3), (5, m3), (7, D7), (7, D7)], [(0, M3), (0, M3), (7, D7), (7, D7), (2, m3), (7, D7), (0, M3), (0, M3)]
TUNES = {   # name: (function, beats per minute, beats in a bar, swing, root of the key, chords)
    'sneak': (sneak, 112, 4, .64, 57, MIN), 'tango': (tango, 116, 4, .5, 50, [(0, m3), (7, D7), (7, D7), (0, m3), (5, m3), (0, m3), (7, D7), (0, m3)]),
    'oompah': (oompah, 124, 4, .5, 55, MAJ), 'lullaby': (lullaby, 96, 3, .5, 60, [(0, M3), (9, m3), (5, M3), (7, M3), (0, M3), (9, m3), (7, D7), (0, M3)]),
    'vampire': (vampire, 126, 3, .5, 48, [(0, m3), (0, m3), (7, D7), (7, D7), (5, m3), (0, m3), (7, D7), (0, m3)]), 'spy': (spy, 126, 4, .5, 52, [(0, m3), (0, m3), (0, m3), (0, m3), (5, m3), (5, m3), (0, m3), (7, D7)]),
    'cowboy': (cowboy, 132, 4, .5, 52, [(0, M3), (0, M3), (5, M3), (0, M3), (0, M3), (7, D7), (0, M3), (7, D7)]), 'tender': (tender, 80, 4, .5, 53, [(0, M3), (5, M3), (9, m3), (7, M3), (5, M3), (0, M3), (7, D7), (0, M3)]),
    'sunrise': (sunrise, 116, 4, .54, 55, [(0, M3), (7, M3), (9, m3), (5, M3), (0, M3), (7, M3), (5, M3), (7, M3)]), 'tense': (tense, 104, 4, .5, 57, [(0, m3)]), 'hush': (hush, 104, 4, .5, 57, [(0, m3)])}


class Song:
    def __init__(s, total): s.N = int((total + 3) * SR); s.x = np.zeros(s.N); s.key = 0; s.lv = 1
    def add(s, t, x, v):
        i = int(t * SR); j = min(s.N, i + len(x))
        if 0 <= i < j: s.x[i:j] += x[:j - i] * v * s.lv
    def section(s, t0, t1, name, key=0, lv=1.):
        fn, bpm, beats, sw, root, ch = TUNES[name]; s.lv = lv; beat = 60 / bpm; i, t = 0, t0
        # riff() writes from a fixed place of the keyboard: 57 is not the key note of the tango (D) or of tender (F), so they go up 5
        while t < t1 - .1:
            r, q = ch[i % len(ch)]; n = ch[(i + 1) % len(ch)][0]; b = Bar(s, i, t, beat, sw, root + key + r, q, root + key + n, t1); s.key = key + (5 if name in ('tango', 'tender') else 0); fn(b); i += 1; t += beats * beat


def reverb(x, sec=1.3, mix=.2):
    n = int(sec * SR); t = np.arange(n) / SR; ir = filt(np.random.default_rng(8).standard_normal(n) * np.exp(-t / (sec / 5.5)), lo=250, hi=5200); ir[:int(.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2)); B = 1 << 17; F = np.fft.rfft(ir, B); hop = B - n; out = np.zeros(len(x) + n + B)
    for i in range(0, len(x), hop): out[i:i + B] += np.fft.irfft(np.fft.rfft(x[i:i + hop], B) * F, B)
    return x + mix * out[:len(x)]


def main():
    if len(sys.argv) != 3: sys.exit(__doc__)
    P = json.load(open(sys.argv[1])); total = P['total']; S = Song(total); L = P['sections']
    for j, (t0, name, *o) in enumerate(L): S.section(t0, L[j + 1][0] if j + 1 < len(L) else total, name, *(o or [0]))
    x = reverb(S.x); n = np.arange(len(x)) / SR
    for a, b in P.get('stops', []): x *= np.clip(np.maximum((a - n) / .04, (n - b) / .12), 0, 1)
    # even out the loudness (slowly) and round the peaks
    h = SR // 10; e = np.sqrt(np.add.reduceat(x ** 2, np.arange(0, len(x), h)) / h); k = np.ones(60) / 60; e = np.convolve(np.pad(e, 30, 'edge'), k, 'same')[30:-30]
    g = np.clip(np.median(e[e > 1e-4]) / np.maximum(e, 1e-4), .5, 1.8); x *= np.interp(np.arange(len(x)), np.arange(len(g)) * h + h / 2, g); x = np.tanh(x / (np.percentile(np.abs(x), 99.9) + 1e-9) * 1.1) * .8; x[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR)); x = x[:int(total * SR)]
    with wave.open(sys.argv[2], 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    print(f'{sys.argv[2]}: {total:.1f} s, {len(L)} pieces')


if __name__ == '__main__': main()
