"""Procedural sound design + music for "England Banned Christmas", mixed under the voice.
Usage: python3 tools/sfx.py voice.mp3 out/mix.wav      (no external samples; carols are public domain)"""
import subprocess, sys, wave
import numpy as np

SR = 44100
voice_path, out_path = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice_path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
DUR = len(v) / SR + 0.7
N = int(SR * DUR)
voice = np.zeros(N); voice[:len(v)] = v
rng = np.random.default_rng(1647)
bed = np.zeros(N); hits = np.zeros(N); music = np.zeros(N)


def T(n): return np.arange(n) / SR
def add(buf, t, sig, g=1.0):
    i = int(t * SR)
    if i >= N or i + len(sig) < 0: return
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig)); buf[i:j] += sig[:j - i] * g
def filt(x, lo=None, hi=None, order=3):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: X *= 1 / np.sqrt(1 + (lo / f) ** (2 * order))
    return np.fft.irfft(X, len(x))
def noise(s): return rng.standard_normal(int(s * SR))
def fade(x, fi=.02, fo=.05):
    a = np.ones(len(x)); i, o = int(fi * SR), int(fo * SR)
    if i: a[:i] = np.linspace(0, 1, i)
    if o: a[-o:] = np.minimum(a[-o:], np.linspace(1, 0, o))
    return x * a
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
def env(n, a=.004, d=.3): t = T(n); return (1 - np.exp(-t / a)) * np.exp(-t / d)
NOTE = {n: 440 * 2 ** ((i - 9) / 12) for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def hz(n):  # 'E4', 'F#5'
    return NOTE[n[:-1]] * 2 ** (int(n[-1]) - 4)

# ---------- instruments ----------
def musicbox(f, L=1.2):
    t = T(int(L * SR)); e = env(len(t), .002, .45)
    return (np.sin(2*np.pi*f*t) + .45*np.sin(2*np.pi*f*3.01*t)*np.exp(-t/.12) + .25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.05)) * e
def pluck(f, L=.6):  # Karplus-Strong
    n = int(L * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = .5 * (buf[i % p] + buf[(i + 1) % p]) * .996
    return out
def fiddle(f, L=.25):
    t = T(int(L * SR)); vib = 1 + .006 * np.sin(2*np.pi*6*t)
    ph = 2*np.pi*np.cumsum(f*vib)/SR; s = sum(np.sin(k*ph)/k for k in range(1, 9))
    return filt(s, hi=3500) * fade(np.ones(len(t)), .02, .05) * .6
def brass(f, L=.5):
    t = T(int(L * SR)); a = np.clip(t/.04, 0, 1); ph = 2*np.pi*f*t
    s = sum(np.sin(k*ph)*(1/k)*(1 if k < 4 else .6) for k in range(1, 10))
    return filt(s, hi=2200) * a * fade(np.ones(len(t)), .0, .08)
def bell(f, L=3.0):
    t = T(int(L * SR))
    return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/(d)) for r, a, d in [(1, 1, 1.2), (2.0, .6, .8), (2.76, .5, .6), (5.4, .3, .25), (.5, .4, 1.6)])
def jingle(L=.35):
    t = T(int(L * SR)); s = np.zeros(len(t))
    for k in range(5):
        f = rng.uniform(3500, 7500); d = int(rng.uniform(0, .05) * SR)
        s[d:] += np.sin(2*np.pi*f*t[:len(t)-d]) * np.exp(-t[:len(t)-d]/.06)
    return s * .4 + filt(noise(L), lo=5000) * env(len(t), .001, .04) * .3
def thump(f0=90, f1=40, dec=.18, L=.6):
    t = T(int(L * SR)); f = f1 + (f0 - f1)*np.exp(-t/.04)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t/dec) * (1 - np.exp(-t/.002))
def boom(L=1.8, lp=300, sub=45):
    t = T(int(L * SR)); n = norm(filt(np.cumsum(noise(L)), hi=lp)); n -= n.mean()
    return norm(n * (1 - np.exp(-t/.005)) * np.exp(-t/.45) + .9*np.sin(2*np.pi*(sub + 30*np.exp(-t/.1))*t)*np.exp(-t/.6))
def whoosh(L=.4, up=True):
    t = T(int(L * SR)); e = (t/L)**2 if up else (1 - t/L)**2
    return filt(noise(L), lo=300, hi=4000) * e
def braam(f=55, L=3.0):
    t = T(int(L * SR)); s = sum(np.sin(2*np.pi*f*k*t)/k for k in range(1, 16)) + .5*sum(np.sin(2*np.pi*f*1.5*k*t)/k for k in range(1, 8))
    return norm(filt(s, hi=700)) * (1 - np.exp(-t/.04)) * np.exp(-t/1.2)
def glass(L=1.4):
    t = T(int(L * SR)); s = filt(noise(L), lo=2500)[:len(t)] * np.exp(-t/.08) * .8
    for k in range(26):
        d = int(rng.uniform(0, .6) * SR); f = rng.uniform(2500, 9000); m = len(t) - d
        s[d:] += np.sin(2*np.pi*f*t[:m]) * np.exp(-t[:m]/rng.uniform(.03, .12)) * rng.uniform(.1, .4)
    return s
def crowd(L, intensity=1.0, seed_shift=0):
    t = T(int(L * SR)); s = np.zeros(len(t))
    for f0, g in [(350, 1), (700, .7), (1200, .5), (2400, .25)]:
        s += filt(noise(L), lo=f0*.6, hi=f0*1.6) * g * (0.6 + .4*np.sin(2*np.pi*rng.uniform(.3, 1.2)*t + rng.uniform(0, 6)))
    for k in range(int(10 * L * intensity)):  # individual shouts
        st = rng.uniform(0, L - .5); d = rng.uniform(.25, .6); n = int(d*SR); tt = T(n)
        f = rng.uniform(160, 420) * (1 + .3*np.sin(np.pi*tt/d)); ph = 2*np.pi*np.cumsum(f)/SR
        v = sum(np.sin(k2*ph)/k2 for k2 in range(1, 8)); v = filt(v, lo=200, hi=2500) * np.sin(np.pi*tt/d)**.5
        i = int(st*SR); m = min(n, len(s) - i); s[i:i+m] += v[:m] * .5
    return norm(s) * intensity
def wind(L):
    t = T(int(L * SR)); g = .5 + .5*np.sin(2*np.pi*.13*t) * np.sin(2*np.pi*.07*t + 1)
    return filt(noise(L), lo=150, hi=900) * g
def tick(): t = T(int(.03*SR)); return filt(noise(.03), lo=3000) * np.exp(-t/.004)
def page(): t = T(int(.25*SR)); return filt(noise(.25), lo=1500, hi=7000) * np.sin(np.pi*t/.25)**2 * .6
def drum(L=.25):
    t = T(int(L*SR)); return (filt(noise(L), lo=200, hi=3000) * np.exp(-t/.06) + np.sin(2*np.pi*(180*np.exp(-t/.05) + 90)*t) * np.exp(-t/.1)) * .7
def chop(): t = T(int(.3*SR)); return filt(noise(.3), lo=300, hi=3000) * np.exp(-t/.03) + thump(140, 70, .06, .3) * .6
def pipes(notes, start, beat=.22, g=.08):  # bagpipe: drone + chanter
    L = len(notes) * beat + .5; t = T(int(L*SR))
    drone = sum(np.sin(2*np.pi*f*k*t)/k for f in (hz('A2'), hz('A3')) for k in range(1, 12))
    add(bed, start, fade(filt(drone, hi=2500), .3, .4), g * .22)
    for i, n in enumerate(notes):
        if n: add(music, start + i*beat, fade(filt(sum(np.sin(2*np.pi*hz(n)*k*T(int(beat*SR)))/k**.7 for k in range(1, 14)), hi=4000), .005, .02), g)

def melody(inst, seq, start, beat, g, buf=None, dur=1.0):
    buf = music if buf is None else buf; t0 = start
    for n, b in seq:
        if n: add(buf, t0, inst(hz(n), max(.3, b*beat*dur*2.2)), g)
        t0 += b * beat
    return t0

# ---------- melodies (public domain) ----------
GOD_REST = [('E4', 1), ('E4', 1), ('B4', 1), ('B4', 1), ('A4', 1), ('G4', 1), ('F#4', 1), ('E4', 1), ('D4', 1), ('E4', 1), ('F#4', 1), ('G4', 1), ('A4', 1), ('B4', 2)]
DECK = [('G4', 1.5), ('F4', .5), ('E4', 1), ('D4', 1), ('C4', 1), ('D4', 1), ('E4', 1), ('C4', 1), ('D4', .5), ('E4', .5), ('F4', .5), ('D4', .5), ('E4', 1.5), ('D4', .5), ('C4', 1), ('B3', 1), ('C4', 2)]
WE_WISH = [('D4', 1), ('G4', 1), ('G4', .5), ('A4', .5), ('G4', .5), ('F#4', .5), ('E4', 1), ('E4', 1), ('E4', 1), ('A4', 1), ('A4', .5), ('B4', .5), ('A4', .5), ('G4', .5), ('F#4', 1), ('D4', 1), ('D4', 1),
           ('B4', 1), ('B4', .5), ('C5', .5), ('B4', .5), ('A4', .5), ('G4', 1), ('E4', 1), ('D4', .5), ('D4', .5), ('E4', 1), ('A4', 1), ('F#4', 1), ('G4', 2)]
SILENT = [('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 3), ('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 3), ('D5', 2), ('D5', 1), ('B4', 3), ('C5', 2), ('C5', 1), ('G4', 3)]
JINGLE = [('E4', 1), ('E4', 1), ('E4', 2), ('E4', 1), ('E4', 1), ('E4', 2), ('E4', 1), ('G4', 1), ('C4', 1.5), ('D4', .5), ('E4', 4),
          ('F4', 1), ('F4', 1), ('F4', 1.5), ('F4', .5), ('F4', 1), ('E4', 1), ('E4', 1), ('E4', .5), ('E4', .5), ('E4', 1), ('D4', 1), ('D4', 1), ('E4', 1), ('D4', 2), ('G4', 2)]
JINGLE_END = [('E4', 1), ('E4', 1), ('E4', 2), ('E4', 1), ('E4', 1), ('E4', 2), ('E4', 1), ('G4', 1), ('C4', 1.5), ('D4', .5), ('E4', 4),
          ('F4', 1), ('F4', 1), ('F4', 1.5), ('F4', .5), ('F4', 1), ('E4', 1), ('E4', 1), ('E4', .5), ('E4', .5), ('G4', 1), ('G4', 1), ('F4', 1), ('D4', 1), ('C4', 4)]
JOY = [('C5', 1.5), ('B4', .5), ('A4', 1.5), ('G4', .5), ('F4', 1), ('E4', 1), ('D4', 1), ('C4', 2.5), ('G4', .5), ('A4', 1.5), ('A4', .5), ('B4', 1.5), ('B4', .5), ('C5', 3)]
AULD = [('E4', 1), ('A4', 1.5), ('A4', .5), ('A4', 1), ('C#5', 1), ('B4', 1.5), ('A4', .5), ('B4', 1), ('C#5', 1), ('A4', 1.5), ('A4', .5), ('C#5', 1), ('E5', 1), ('F#5', 3),
        ('F#5', 1), ('E5', 1.5), ('C#5', .5), ('C#5', 1), ('A4', 1), ('B4', 1.5), ('A4', .5), ('B4', 1), ('C#5', 1), ('A4', 1.5), ('F#4', .5), ('F#4', 1), ('E4', 1), ('A4', 3)]
def tr(seq, semis):  # transpose
    names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']; out = []
    for n, b in seq:
        if not n: out.append((n, b)); continue
        i = names.index(n[:-1]) + int(n[-1])*12 + semis; out.append((names[i % 12] + str(i//12), b))
    return out
def minor_g(seq):  # G major -> G minor (B->Bb, E->Eb), keeps the tune recognisable but sad
    return [((n.replace('B', 'A#') if n and n[0] == 'B' else n.replace('E', 'D#') if n and n[0] == 'E' else n), b) for n, b in seq]
def glock(f, L=.8):
    t = T(int(L*SR)); return (np.sin(2*np.pi*f*2*t) + .3*np.sin(2*np.pi*f*5.9*t)*np.exp(-t/.05)) * env(len(t), .001, .3)
def strings(f, L=1.0):
    t = T(int(L*SR)); vib = 1 + .004*np.sin(2*np.pi*5.5*t); ph = 2*np.pi*np.cumsum(f*vib)/SR
    s2 = sum(np.sin(k*ph)/k for k in range(1, 10)); return filt(s2, hi=2200) * fade(np.ones(len(t)), min(.12, L*.3), min(.2, L*.4)) * .5
def pad(root, start, L, g, third=4):  # soft sustained chord under a carol
    t = T(int(L*SR)); f0 = hz(root)
    s2 = sum(np.sin(2*np.pi*f*t + k) * a for k, (f, a) in enumerate([(f0/2, .6), (f0, .5), (f0*2**(third/12), .35), (f0*1.5, .4)]))
    add(music, start, fade(s2*(.8 + .2*np.sin(2*np.pi*.25*t)), .6, .8), g)
def sleigh(start, L, beat, g):
    k = 0
    while k*beat < L: add(hits, start + k*beat, jingle(), g*(1 if k % 2 == 0 else .6)); k += 1
JIG = [('D5', 1), ('A4', 1), ('F#4', 1), ('A4', 1), ('D5', 1), ('F#5', 1), ('E5', 1), ('C#5', 1), ('A4', 1), ('C#5', 1), ('E5', 1), ('A5', 1)]

# ================= TIMELINE (seconds match index.html beats) =================
STAMP, MEANT = 1.93, 3.75
# HOOK: carol on music box + sleigh bells + crowd humming, then the stamp kills it
melody(musicbox, WE_WISH[:9], 0.0, .2, .26); melody(glock, WE_WISH[:9], 0.0, .2, .08)
pad('G3', 0, 2.0, .05)
sleigh(0.0, 1.9, .2, .1)
add(bed, 0, fade(crowd(2.0, .6), .1, .1), .05)
add(bed, 0, fade(filt(noise(2.0), lo=2000, hi=6000) * .3, .1, .1), .05)  # fire crackle
for k in range(25): add(hits, rng.uniform(0, 1.9), filt(noise(.02), lo=1500) * np.exp(-T(int(.02*SR))/.003), .25)
# tape-stop of the music: render a slowing carol tail
tt = T(int(.45*SR)); f = hz('D4') * np.exp(-tt*3.5); add(music, STAMP - .25, np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt/.25), .25)
add(hits, STAMP, boom(1.4, 500, 55), .95)
add(hits, STAMP, thump(70, 35, .25, .9), .8)
add(hits, STAMP - .12, whoosh(.14), .4)
# lanterns snuffed one by one + wind takes over
for i in range(13): add(hits, STAMP + .04 + i*.045, filt(noise(.08), lo=600, hi=3000) * np.exp(-T(int(.08*SR))/.02), .18)
add(bed, STAMP + .2, fade(wind(4.6), .6, .3), .22)
add(hits, MEANT - .45, whoosh(.45), .35)
add(hits, MEANT, braam(41, 2.4), .55)
add(hits, MEANT, thump(60, 32, .3, .8), .6)
# NO FEASTS / CHURCH / DECORATIONS / NOTHING
add(hits, 4.95, whoosh(.25), .5); add(hits, 5.05, filt(noise(.3), lo=400, hi=3000) * np.exp(-T(int(.3*SR))/.06), .35)  # platter yank
for w in (5.5, 6.55, 7.85): add(hits, w, whoosh(.24, True), .55)
add(hits, 6.0, boom(.9, 900, 70), .7); add(hits, 6.2, thump(200, 90, .05, .3), .5); add(hits, 6.42, thump(220, 100, .05, .3), .5)  # door slam + planks nailed
add(hits, 7.0, filt(noise(.35), lo=700, hi=5000) * np.exp(-T(int(.35*SR))/.1), .45)  # rip
add(hits, 8.22, filt(noise(.3), lo=300, hi=1500) * np.exp(-T(int(.3*SR))/.08), .35)  # candle pinch
add(hits, 8.22, braam(36.7, 1.6), .25)
# 1640s: war drums, distant cannons, wind
for k in range(18): add(hits, 9.1 + k*.25, drum(), .16 if k % 4 else .24)
for tb in (11.3, 12.6, 13.0): add(hits, tb, boom(2.0, 220, 40), .4)
add(bed, 9.0, fade(wind(4.6), .3, .4), .15)
# Parliament: murmur + low strings drone
add(bed, 13.55, fade(crowd(3.6, .35), .4, .4), .07)
t3 = T(int(3.6*SR)); add(music, 13.55, fade(filt(sum(np.sin(2*np.pi*f*k*t3)/k for f in (hz('E2'), hz('B2')) for k in range(1, 8)), hi=900), .6, .5), .07)
add(hits, 16.25, thump(160, 80, .06, .3), .25)
# tavern: jig + crowd, clink
melody(fiddle, DECK, 17.1, .15, .13); melody(fiddle, tr(DECK, -12), 17.1, .15, .06)
sleigh(17.1, 2.7, .3, .07)
add(bed, 17.1, fade(crowd(2.8, .8), .1, .1), .12)
for k in range(8): add(hits, 17.1 + k*.32, thump(110, 60, .05, .2), .25)  # foot stomps
add(hits, 17.8, sum(np.sin(2*np.pi*f*T(int(.6*SR)))*np.exp(-T(int(.6*SR))/.15) for f in (2400, 3150, 4200)), .2)
# worst of all: record stop, then pages
tt = T(int(.35*SR)); f = 600*np.exp(-tt*6); add(hits, 19.82, np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/.2)*.5 + filt(noise(.35), lo=1500)[:len(tt)]*np.exp(-tt/.1)*.3, .45)
for ft in (20.35, 20.75, 21.1, 21.45): add(hits, ft, page(), .5)
add(hits, 22.0, pluck(hz('C5')), .3); add(hits, 22.15, pluck(hz('A4')), .3)   # "huh?" pluck
# 1647: gavel, scroll, seal, BANNED
add(hits, 23.4, thump(240, 110, .06, .4), .8); add(hits, 23.4, filt(noise(.1), lo=1500)*np.exp(-T(int(.1*SR))/.01), .3)
add(hits, 23.5, filt(noise(.7), lo=800, hi=4000) * np.sin(np.pi*T(int(.7*SR))/.7), .3)
add(hits, 24.3, thump(120, 60, .1, .4), .6)
add(hits, 25.45, whoosh(.12), .4); add(hits, 25.55, boom(2.2, 400, 45), 1.0); add(hits, 25.55, braam(32.7, 2.6), .45)
# churches shut / shops open / working day
add(hits, 26.5, whoosh(.4), .3)
add(hits, 27.1, boom(.8, 900, 80), .55)
for k in range(7): add(hits, 27.3 + k*.05, filt(noise(.05), lo=2500)*np.exp(-T(int(.05*SR))/.01), .25)  # chain
add(hits, 27.62, thump(300, 200, .03, .2), .4)   # padlock click
for k in range(10): add(hits, 27.95 + k*.065, filt(noise(.04), lo=800, hi=4000)*np.exp(-T(int(.04*SR))/.01), .3)  # shutter ratchet
add(hits, 29.6, page(), .6)
for k in range(9): add(hits, 29.7 + k*.5, tick(), .35)   # clock
add(bed, 26.5, fade(wind(6), .4, .5), .12)
for k in range(8): add(hits, 30.4 + k*.45, filt(noise(.3), lo=1500, hi=6000)*np.sin(np.pi*T(int(.3*SR))/.3)**2, .12)  # sweeping
# night whisper: almost silence, soft bell, heartbeat-like pulse
add(bed, 32.4, fade(wind(2.4), .3, .3), .1)
melody(musicbox, SILENT[:4], 32.5, .36, .13); pad('C4', 32.4, 2.4, .025)
add(hits, 33.5, filt(noise(.3), lo=500, hi=3000)*np.exp(-T(int(.3*SR))/.08), .2)  # wreath rustle
# RIOT: crowd roar builds, glass, hammer, kick
add(bed, 34.7, fade(crowd(7.7, 1.0), .6, .4), .16)
for k in range(30): add(hits, 34.7 + k*.25, drum(.2), .22)
add(hits, 37.13, glass(), .8); add(hits, 37.1, thump(150, 70, .06, .3), .5)
for k in range(3): add(hits, 38.8 + k*.16, thump(400, 220, .02, .15), .35)
add(hits, 40.55, thump(110, 55, .08, .35), .8); add(hits, 40.6, whoosh(.55, True), .55); add(hits, 41.12, whoosh(.3, False), .5)
add(hits, 41.15, boom(.8, 600, 80), .35)
# whole city: chant + Canterbury bells
add(bed, 42.4, fade(crowd(2.5, 1.0), .2, .4), .2)
for k, n in enumerate(['C6', 'B5', 'A5', 'G5', 'F5', 'E5', 'D5', 'C5', 'G5', 'E5', 'C5']): add(music, 42.45 + k*.21, bell(hz(n)/2, 2.0), .06)
# map: pins pop, drums for Kent
for tb in (44.9, 46.2, 46.63, 47.37): add(hits, tb, thump(180, 90, .08, .4), .45); add(hits, tb, filt(noise(.4), lo=2000)*np.exp(-T(int(.4*SR))/.1), .1)
add(hits, 49.1, braam(49, 2.6), .45)
for k in range(12): add(hits, 49.2 + k*.24, drum(), .3 if k % 2 else .45)
add(hits, 50.3, sum(np.sin(2*np.pi*f*T(int(.8*SR)))*np.exp(-T(int(.8*SR))/.2) for f in (1800, 2650, 3900)), .2)  # sword clang
add(bed, 44.85, fade(wind(7.2), .3, .3), .08)
# 13 years: calendar flips, then fanfare, then Christmas returns (Deck the Hall)
for k in range(19): add(hits, 52.3 + k*.145, page(), .25)
fan = [('C4', .5), ('E4', .5), ('G4', .5), ('C5', 1.5), ('G4', .5), ('C5', 2.0)]
melody(brass, fan, 55.2, .2, .22, dur=.6)
add(hits, 56.4, crowd(1.5, .6), .07)
for i in range(13): add(hits, 57.8 + i*.06, sum(np.sin(2*np.pi*f*T(int(.15*SR)))*np.exp(-T(int(.15*SR))/.05) for f in (1800 + i*60,)), .05)  # lights "pling"
add(hits, 57.8, whoosh(.5, False), .15)
melody(brass, JOY, 56.4, .21, .1, dur=.8); melody(glock, JOY, 56.4, .21, .07); pad('C4', 56.4, 3.2, .05)
sleigh(57.8, 1.6, .21, .1)
for k in range(8): add(hits, 57.8 + k*.2, jingle(), .1)
add(bed, 57.8, fade(crowd(1.8, 1.0), .1, .4), .1)
# twist: mischievous pizzicato, then bagpipes in Scotland, axe chops, 1958 stamp
for k, n in enumerate(['E4', 'G4', 'B4', None, 'A4', 'F#4', 'D#4']):
    if n: add(music, 59.5 + k*.16, pluck(hz(n)), .4)
add(hits, 60.9, whoosh(.45), .45)
auld_notes = []
for n, b in AULD:
    auld_notes += [n] + [n]*(int(b*2) - 1) if b >= 1 else [n]
pipes(auld_notes[:34], 61.2, .14, .045)
for k in range(7): add(hits, 61.4 + (k + .7)/2.2, chop(), .28)
add(bed, 61.2, fade(wind(4.5), .3, .3), .05)
add(hits, 65.2, whoosh(.12), .4); add(hits, 65.3, boom(1.6, 450, 55), .85)
add(hits, 65.45, pluck(hz('E3'), 1.0), .4)
# outro: soft carol + bells under the question
melody(musicbox, WE_WISH, 66.1, .185, .2); melody(glock, WE_WISH, 66.1, .185, .06); pad('G3', 66.1, 5.3, .04)
sleigh(66.1, 5.0, .37, .07)
for k in range(4): add(hits, 66.1 + k*1.2, jingle(.5), .15)
add(hits, 69.5, thump(80, 40, .2, .6), .5)

# ---- carol bed through the ban (minor, slow) ----
melody(musicbox, GOD_REST, 4.65, .3, .13); pad('E3', 4.62, 4.4, .035, third=3)
melody(brass, tr(GOD_REST, -12), 9.1, .3, .07, dur=.9); pad('E3', 9.05, 4.5, .04, third=3)
melody(strings, tr(GOD_REST, -12), 13.6, .25, .07, dur=1.1); pad('E3', 13.55, 3.5, .03, third=3)
pad('E3', 19.85, 2.7, .03, third=3)
melody(strings, tr(GOD_REST[:8], -12), 22.6, .28, .06, dur=1.1); pad('E3', 22.6, 3.9, .04, third=3)
melody(musicbox, minor_g(WE_WISH[:17]), 26.6, .34, .14); pad('G3', 26.5, 5.9, .035, third=3)
# ---- riot: Jingle Bells, fast, fiddle + brass + sleigh bells ----
melody(fiddle, JINGLE + JINGLE_END, 34.8, .145, .12); melody(brass, tr(JINGLE + JINGLE_END, -12), 34.8, .145, .05, dur=.5)
sleigh(34.8, 7.5, .29, .08); pad('C3', 34.7, 7.7, .03)
# ---- map: God Rest Ye as a war march ----
melody(brass, tr(GOD_REST + GOD_REST, -12), 44.9, .24, .07, dur=.9); pad('E3', 44.85, 7.2, .035, third=3)
# ---- years passing: Silent Night, faint ----
melody(musicbox, SILENT[4:10], 52.2, .26, .12)

# ================= MIX =================
e = np.convolve(np.abs(voice), np.ones(int(.08*SR))/int(.08*SR), mode='same'); vk = np.clip(e/.05, 0, 1)
mix = voice*1.0 + bed*(1 - .75*vk) + music*(1 - .72*vk) + hits*(1 - .35*vk)
acc = bed*(1 - .75*vk) + music*(1 - .72*vk) + hits*(1 - .35*vk)
if '--report' in sys.argv:
    for a0, b0, nm in [(0, 1.9, 'hook'), (4.6, 9, 'nofeast'), (9, 13.5, 'war'), (17.1, 19.8, 'tavern'), (26.5, 32.4, 'street'), (32.4, 34.7, 'silent'), (34.7, 42.4, 'riot'), (44.9, 52, 'map'), (56.4, 59.4, 'joy'), (61.2, 66, 'auld'), (66.1, 70.7, 'outro')]:
        i0, i1 = int(a0*SR), int(b0*SR); m = vk[i0:i1] > .5
        db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
        print(f'{nm:8s} voice {db(voice[i0:i1][m]):6.1f}  bed-under-voice {db(acc[i0:i1][m]):6.1f}  bed-in-gaps {db(acc[i0:i1][~m]) if (~m).any() else 0:6.1f}')
mix = np.tanh(mix*1.05); mix = mix/np.max(np.abs(mix))*.93
pcm = (mix*32767).astype(np.int16)
with wave.open(out_path, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out_path, f'{len(pcm)/SR:.2f}s')
