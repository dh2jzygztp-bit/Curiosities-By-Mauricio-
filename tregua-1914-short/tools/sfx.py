"""Banda sonora del short (villancicos de dominio publico + efectos), sincronizada a timeline.json.
Uso: python3 tools/sfx.py voice.mp3 out/mix.wav
Todo procedural: caja de musica, armonio, cascabeles, viento, artilleria, latidos..."""
import json, subprocess, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(1914)
voice_path, out_path = sys.argv[1], sys.argv[2]
TL = json.load(open('timeline.json', encoding='utf-8'))
WORDS = TL['words']
def WT(w, occ=0, end=False):
    k = 0
    for s, e, d, _ in WORDS:
        n = ''.join(ch for ch in d.lower() if ch.isalnum() or ch == "'")
        if n == w:
            if k == occ: return e if end else s
            k += 1
    raise KeyError(w)
DUR = 57.0
N = int(SR * DUR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice_path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
music, sfx, amb = np.zeros(N), np.zeros(N), np.zeros(N)

def T(n): return np.arange(n) / SR
def add(buf, t, sig, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(sig) <= 0: return
    a, b = max(0, -i), min(len(sig), len(buf) - i)
    buf[i + a:i + b] += sig[a:b] * g
def onepole(x, fc):
    # vectorized-ish one-pole lowpass via FFT filter (smooth response)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 2), len(x))
def band(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); H = np.ones_like(f)
    if lo: H *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: H *= 1 / np.sqrt(1 + (f / hi) ** 4)
    return np.fft.irfft(X * H, len(x))
def fade(x, fi=.05, fo=.05):
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
def noise(sec): return rng.standard_normal(int(sec * SR))
NOTE = {'C': -9, 'C#': -8, 'D': -7, 'E': -5, 'F': -4, 'F#': -3, 'G': -2, 'A': 0, 'B': 2}
def hz(n): return 440 * 2 ** ((NOTE[n[:-1]] + 12 * (int(n[-1]) - 4)) / 12)

# ---------- instruments ----------
def musicbox(f, length=2.4):
    t = T(int(length * SR))
    s = np.sin(2*np.pi*f*t) * np.exp(-t/.9) + .25*np.sin(2*np.pi*2*f*t) * np.exp(-t/.35) + .06*np.sin(2*np.pi*3*f*t) * np.exp(-t/.12)
    return fade(s, .003, .3)
def harmonium(f, length):
    t = T(int(length * SR)); s = np.zeros_like(t)
    for k, a in [(1, 1), (2, .45), (3, .25), (4, .12), (5, .06)]:
        s += a * np.sin(2*np.pi*f*k*t*(1 + .0015*np.sin(2*np.pi*5*t)))
    env = np.minimum(1, t / .09) * np.minimum(1, (length - t) / .12).clip(0)
    return s * env * .5
def pad(freqs, length):
    t = T(int(length * SR)); s = np.zeros_like(t)
    for f in freqs:
        for d in (-.003, .003): s += np.sin(2*np.pi*f*(1+d)*t)
    return fade(s / (2*len(freqs)), min(.8, length/3), min(1.0, length/3))
def bell(f, length=1.6):
    t = T(int(length * SR))
    return (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*2.76*f*t)*np.exp(-t/.2)) * np.exp(-t/.6)
def jingle(length=.3):
    t = T(int(length * SR)); return sum(np.sin(2*np.pi*f*t) for f in (3520, 4186, 5274)) / 3 * np.exp(-t/.06)
def thump(f0=90, f1=40, dec=.12, length=.4):
    t = T(int(length * SR)); f = f1 + (f0 - f1) * np.exp(-t / .03)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t/dec)
def boom(length=2.6, lp=120, g=1.0):
    t = T(int(length * SR)); return (band(noise(length), hi=lp) * 2.2 * np.exp(-t/.5) + thump(58, 30, .6, length)) * g
def crack():
    t = T(int(.25 * SR)); return band(noise(.25), lo=700, hi=3500) * np.exp(-t/.012) * .6 + thump(180, 70, .05, .25) * .7
def whistle(length=.35):
    t = T(int(length*SR)); f = 2900 + 120*np.sign(np.sin(2*np.pi*28*t))
    return np.sin(2*np.pi*np.cumsum(f)/SR) * fade(np.ones_like(t), .02, .05)
def shell_whistle(length=.7):
    t = T(int(length*SR)); f = np.linspace(1400, 500, len(t))
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.linspace(.2, 1, len(t))
def heartbeat():
    return np.concatenate([thump(60, 38, .14, .25), np.zeros(int(.1*SR)), thump(55, 36, .16, .4) * .8])
def hit(f=48, length=1.4):
    t = T(int(length*SR)); fr = f + 60*np.exp(-t/.04)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * np.exp(-t/.35) + .25*np.sin(2*np.pi*np.cumsum(fr*2)/SR) * np.exp(-t/.12)
def riser(length=.7, f0=180, f1=900):
    t = T(int(length*SR)); f = f0 * (f1/f0) ** (t/length)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * (t/length)**2 * .6
def cheer(length=2.4):
    t = T(int(length * SR)); n = band(noise(length), lo=400, hi=2800)
    return n * np.sin(np.pi*t/length)**1.5 * (1 + .3*np.sin(2*np.pi*6*t))
def typekey(): t = T(int(.06*SR)); return band(noise(.06), lo=1500) * np.exp(-t/.008)
def flap(): t = T(int(.25*SR)); return band(noise(.25), lo=300, hi=3000) * np.sin(np.pi*t/.25)

def play(inst, melody, t0, beat, gain, chords=None, octave=1.0):
    t = t0
    for n, b in melody:
        if n != 'R':
            sig = inst(hz(n)*octave, max(b*beat*1.05, .5)) if inst is harmonium else inst(hz(n)*octave)
            add(music, t, sig, gain)
        t += b * beat
    return t

# ---------- melodies (public domain) ----------
SILENT_A = [('G4',1.5),('A4',.5),('G4',1),('E4',3),('G4',1.5),('A4',.5),('G4',1),('E4',3)]
SILENT_END = [('D5',2),('D5',1),('F5',1.5),('D5',.5),('B4',1),('C5',3),('E5',3)]
ADESTE = [('G4',1),('G4',2),('D4',1),('G4',2),('A4',2),('D4',3)]
TANNEN = ([('D4',1),('G4',.75),('G4',.25),('G4',1.5),('A4',.5),('B4',.75),('B4',.25),('B4',1.5),('B4',.5),
           ('A4',.5),('B4',.5),('C5',1),('F#4',1),('A4',1),('G4',1)])
CH = {'C':['C3','G3','E4'],'G':['G2','D3','B3'],'D':['D3','A3','F#4'],'Am':['A2','E3','C4'],'F':['F2','C3','A3'],'G7':['G2','F3','B3']}

# ================= TIMELINE =================
# HOOK: impact on frame 1, punch on "made up", riser into a big hit + bell chord on "happened"
add(sfx, 0.0, hit(42, 1.8), .95); add(sfx, 0.0, boom(2.4, 110), .5)
add(sfx, WT('made') - .02, hit(55, 1.0), .7)
add(sfx, WT('but') - .1, riser(WT('happened') - WT('but') + .05, 160, 720), .22)
tH = WT('happened')
add(sfx, tH - .02, hit(40, 2.2), 1.0)
for n in ['C5', 'E5', 'G5', 'C6']: add(music, tH, bell(hz(n), 2.6), .07)
add(amb, 0.0, fade(band(noise(DUR), lo=60, hi=260) * (0.6 + 0.4*np.sin(2*np.pi*.11*T(N)))**2, 1, 1), .12)  # soft low wind
# WAR: rifle cracks and distant MG until "stopped shooting"
tStop = WT('stopped'); t0 = 3.4
shots = [t0 + .1 + i*.21 + ((i*37) % 7)*.02 for i in range(40)]
for i, st in enumerate([s for s in shots if s < tStop][::2]): add(sfx, st, crack(), .22 if i % 3 else .3)
for tb in [4.4, 6.0]: add(sfx, tb, boom(2.0, 110), .3)
tB = WT('play'); add(sfx, tB + .05, thump(160, 60, .08), .9); add(sfx, tB + .35, thump(150, 60, .06), .5)
add(sfx, WT('football', end=True) - .05, whistle(.22), .10); add(sfx, WT('football', end=True) + .25, whistle(.45), .10)
# MAP: typewriter + bell
for i in range(17): add(sfx, 9.0 + i*.085, typekey(), .1)
add(sfx, 10.5, bell(hz('C6'), .8), .06)
add(music, 9.0, pad([hz('A2'), hz('E3'), hz('C4')], 3.4), .05)
# NO MAN'S LAND: whoosh on the whip pan, then silence
tG = WT('germans'); add(sfx, tG - .3, band(noise(.6), lo=200, hi=1200) * np.sin(np.pi*T(int(.6*SR))/.6)**2, .08)
add(music, 12.5, pad([hz('F2'), hz('C3'), hz('A3')], 3.0), .035); add(music, 15.3, pad([hz('E2'), hz('B2'), hz('G3')], 3.2), .03)
# CANDLES: soft bells per candle (C major), Silent Night music box
tC = WT('candles'); tTr = WT('trees', end=True)
for i, n in enumerate(['G5', 'C6', 'E6', 'G5', 'C6', 'E6']): add(music, tC - .15 + i*(tTr - tC + .4)/6, bell(hz(n), 1.2), .05)
beat = .66; sn0 = WT('suddenly') + .55
add(music, sn0, pad([hz('C3'), hz('G3'), hz('E4')], beat*12 + 1.2), .05)
play(musicbox, SILENT_A, sn0, beat, .16)                       # "Silent night, holy night" ends ~sn0+7.9
# BRITISH ANSWER: O Come, All Ye Faithful (harmonium) — starts after the music box phrase ends
oc0 = max(sn0 + beat*12 + .05, WT('carols') - .3); ob = .5
add(music, oc0, pad([hz('G2'), hz('D3'), hz('B3')], ob*8 + .8), .045)
add(music, oc0 + ob*8, pad([hz('D3'), hz('A3'), hz('F#3')], ob*4 + 1.2), .045)
play(harmonium, ADESTE, oc0, ob, .07)
# DAWN: birds of morning (two soft chirps), sun bell
for tt in [29.6, 30.9, 31.3]:
    t_ = T(int(.12*SR)); add(amb, tt, np.sin(2*np.pi*np.cumsum(np.linspace(3200, 4200, len(t_)))/SR) * np.sin(np.pi*t_/.12), .03)
for k in range(4): add(sfx, WT('climbs') + .3 + k*.45, thump(70, 45, .06), .3)   # boots in the mud
# NOBODY SHOOTS: silence + heartbeat
for tb in [WT('nobody') - .05, WT('nobody') + .75]: add(sfx, tb, heartbeat(), .55)
for k in range(3): add(sfx, WT('shoots') + .1 + k*.25, thump(220, 120, .03, .15), .2)   # rifles lowered
# HANDSHAKE -> MATCH: O Tannenbaum, jaunty, with sleigh bells; ends on "two"
t_end = WT('two', 1, end=True); tt0 = WT('shake') + .1
bt = (t_end - tt0) / 25.0
song = TANNEN + TANNEN[1:] + [('G4', 1)]
play(musicbox, song, tt0, bt, .13)
chords = ['G', 'G', 'D', 'G', 'G', 'G', 'D', 'G', 'G']
for k, ch in enumerate(chords):
    add(music, tt0 + bt*(1 + 3*k), pad([hz(n) for n in CH[ch]], bt*3 + .2), .04)
for k in range(25): add(music, tt0 + k*bt, jingle(), .012 if k % 3 else .02)
for kt in [WT('matches') + .2, WT('mud') + .2, WT('goalposts'), WT('say'), WT('won')]: add(sfx, kt, thump(170, 60, .08), .55)
for k, n in enumerate(['G4', 'B4', 'D5', 'G5']): add(music, WT('three') + k*.09, bell(hz(n), 1.4), .045)
add(music, t_end - .02, bell(hz('G5'), 1.4) + bell(hz('B5'), 1.4) + bell(hz('D6'), 1.4), .05)
# BANNED: stamp + boom; WAR RETURNS: distant artillery, calendar flips; Silent Night ending (open, on E)
add(sfx, WT('banned') + .02, thump(90, 40, .1, .5), 1.0)
add(sfx, WT('banned') + .02, hit(45, 1.6), .6)
tw = WT('war', 1)
for tb in [tw - .2, tw + .9, tw + 2.1]: add(sfx, tb, boom(2.2, 100), .3)
for k in range(4): add(sfx, WT('four') - .9 + k*.45, flap(), .06)
sad0 = WT('it', 1) + .7; sb = .72
add(music, sad0, pad([hz('G2'), hz('D3'), hz('B3')], sb*6), .04)
add(music, sad0 + sb*6, pad([hz('C3'), hz('G3'), hz('E4')], sb*12 + 3), .045)
play(musicbox, SILENT_END, sad0, sb, .13)
add(music, WT('rifle', end=True) + .1, bell(hz('E5'), 2.5), .06)

# ================= MIX =================
# small room reverb on the music (FFT convolution)
ir_t = T(int(1.8 * SR)); ir = band(noise(1.8), hi=2500) * np.exp(-ir_t / .4); ir[0] = 6.0; ir /= np.sqrt(np.sum(ir**2))
L = 1 << int(np.ceil(np.log2(N + len(ir))))
music = np.fft.irfft(np.fft.rfft(music, L) * np.fft.rfft(ir, L), L)[:N] * .5 + music * .7
env = np.convolve(np.abs(voice), np.ones(int(.08*SR)) / int(.08*SR), mode='same')
vk = np.clip(env / .04, 0, 1)
duck = np.convolve(1 - .55*vk, np.ones(int(.15*SR)) / int(.15*SR), mode='same')
mix = voice + music*duck + sfx*(1 - .3*vk) + amb*.6*duck
mix = band(mix, lo=35)
pk = np.max(np.abs(mix)); mix = mix / pk * .9
with wave.open(out_path, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', out_path, f'{len(mix)/SR:.2f}s')
