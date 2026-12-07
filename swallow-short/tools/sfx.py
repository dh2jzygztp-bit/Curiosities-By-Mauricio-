"""Procedural sound design + light music bed mixed under the ElevenLabs voiceover (no external samples).
Usage: python3 tools/sfx.py voice.mp3 out/mix.wav"""
import subprocess, sys, wave
import numpy as np
SR = 44100; DUR = 62.3; N = int(SR*DUR); rng = np.random.default_rng(7)
vp, op = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg','-v','error','-i',vp,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64); voice = np.zeros(N); voice[:min(N,len(v))] = v[:N]
duck = np.zeros(N); hit = np.zeros(N); amb = np.zeros(N)
def T(n): return np.arange(n)/SR
def add(buf, t, sig, g=1.0):
    i = int(t*SR)
    if i >= N or i < 0: return
    j = min(N, i+len(sig)); buf[i:j] += sig[:j-i]*g
def filt(x, lo=None, hi=None, o=4):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR) + 1e-9
    if hi: X *= 1/np.sqrt(1+(f/hi)**(2*o))
    if lo: X *= 1/np.sqrt(1+(lo/f)**(2*o))
    return np.fft.irfft(X, len(x))
def noise(s): return rng.standard_normal(int(s*SR))
def fade(x, fi=.05, fo=.05):
    n = len(x); a = np.ones(n); i = int(fi*SR); o = int(fo*SR)
    if i: a[:i] = np.linspace(0,1,i)
    if o: a[-o:] = np.minimum(a[-o:], np.linspace(1,0,o))
    return x*a
def norm(x): return x/(np.max(np.abs(x))+1e-9)
def boom(L=2.0, lp=260, sub=45):
    t = T(int(L*SR)); n = norm(filt(np.cumsum(noise(L)), hi=lp)); n -= n.mean()
    return norm(n*(1-np.exp(-t/.006))*np.exp(-t/.5) + .8*np.sin(2*np.pi*(sub+30*np.exp(-t/.1))*t)*np.exp(-t/.7))
def whoosh(L=.6, lo=300, hi=3000):
    t = T(int(L*SR)); env = np.sin(np.pi*t/L)**2
    return norm(filt(noise(L), lo=lo, hi=hi))*env
def click():
    t = T(int(.03*SR)); return filt(noise(.03), lo=2500)*np.exp(-t/.004)*.6 + np.sin(2*np.pi*1800*t)*np.exp(-t/.006)*.3
def pop():
    t = T(int(.18*SR)); f = 900*np.exp(-t/.03)+180; ph = 2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/.05) + filt(noise(.18), lo=1500)*np.exp(-t/.008)*.6
def pluck(f, L=1.2, dec=.28):
    t = T(int(L*SR)); env = (1-np.exp(-t/.003))*np.exp(-t/dec)
    return sum(np.sin(2*np.pi*f*k*t)*a for k,a in [(1,1),(2,.5),(3,.25),(4,.12)])*env
def note(f, L=2.2, dec=.9):
    t = T(int(L*SR)); env = (1-np.exp(-t/.004))*np.exp(-t/dec)
    return sum(np.sin(2*np.pi*f*k*t)*a for k,a in [(1,1),(2,.35),(3,.12)])*env
def metal(f=520, L=1.4):
    t = T(int(L*SR)); return sum(np.sin(2*np.pi*f*r*t)*np.exp(-t/(.5/r)) for r in [1,1.58,2.33,3.1])*(1-np.exp(-t/.002))
def sine(f, L, dec=.3):
    t = T(int(L*SR)); return np.sin(2*np.pi*f*t)*np.exp(-t/dec)*(1-np.exp(-t/.002))
def sweep(f0, f1, L):
    t = T(int(L*SR)); f = f0 + (f1-f0)*t/L; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/L)
def chime(f): return note(f, 1.6)*.6 + sine(f*2.01, 1.6, .25)*.3
def gulp(g=1.0):
    L = .32; t = T(int(L*SR)); f = 340*np.exp(-t/.07)+95; s = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.09)*(1-np.exp(-t/.004))
    return norm(s + .35*filt(noise(L), lo=200, hi=1200)*np.exp(-t/.03))*g
def squish():
    L = .35; t = T(int(L*SR)); w = filt(noise(L), lo=150, hi=2200)*np.exp(-t/.08)
    return norm(w*(1+.8*np.sin(2*np.pi*28*t)))
def thud(): return boom(.5, 180, 50)
def boing(f0=180, f1=520, L=.45):
    t = T(int(L*SR)); f = f0 + (f1-f0)*(1-np.exp(-t/.08)); f = f*(1+.06*np.sin(2*np.pi*14*t))
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.18)
def cough():
    L = .4; t = T(int(L*SR)); env = (1-np.exp(-t/.004))*np.exp(-t/.09)
    return norm(filt(noise(L), lo=250, hi=3500)*env + .6*np.sin(2*np.pi*(130+60*np.exp(-t/.05))*t)*env)
def heartbeat(t0, t1, bpm=70, g=.25):
    t = t0
    while t < t1: add(amb, t, thud(), g); add(amb, t+.22, thud(), g*.7); t += 60/bpm
def ticks(t0, t1, dt, g=.12, buf=None):
    t = t0
    while t < t1: add(buf if buf is not None else hit, t, click(), g); t += dt
def beeps(t0, t1, g=.12):
    t = t0; k = 0
    while t < t1:
        L = .11; tt = T(int(L*SR)); f = 1320 if k % 2 == 0 else 990
        add(hit, t, np.sign(np.sin(2*np.pi*f*tt))*fade(np.ones(len(tt)), .005, .02)*.5, g); t += .16; k += 1
def shimmer(t0, n=7, base=1046.5, dt=.05, g=.06):
    for i, m in enumerate([1, 1.25, 1.5, 2, 2.5, 3, 4][:n]): add(hit, t0+i*dt, sine(base*m, .7, .25), g)
def liquid(L):
    t = T(int(L*SR)); out = np.zeros(len(t))
    for k in range(int(L*22)):
        i = int(rng.uniform(0, L-.08)*SR); f0 = rng.uniform(500, 1400); tt = T(int(.07*SR)); f = f0*(1+1.6*tt/.07)
        b = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt/.02); out[i:i+len(b)] += b*rng.uniform(.3, 1)
    return norm(out + .3*norm(filt(noise(L), lo=200, hi=900)))
def bed(L, lo, hi): return norm(filt(noise(L), lo=lo, hi=hi))

# ---------------- music bed: A minor pop pulse, 100 BPM, drops out for the "not breathing" freeze ----------------
A3, C4, D4, E4, F3, G3, B3, C5, E5, G4, A4 = 220, 261.6, 293.7, 329.6, 174.6, 196, 246.9, 523.3, 659.3, 392, 440
beat = .6; prog_ = [[A3, C4, E4, A4], [F3, A3, C4, F3*2], [C4, E4, G4, C5], [G3, B3, D4, G4]]
def music(t0, t1, g=.05, kick=True):
    t = t0; bar = 0
    while t < t1 - .05:
        ch = prog_[bar % 4]
        for k in range(8):
            tk = t + k*beat/2
            if tk >= t1: break
            add(duck, tk, pluck(ch[[0, 2, 1, 3, 2, 1, 3, 2][k]]*2, .7, .18), g)
        add(duck, t, note(ch[0]/2, 2.4, .8), g*1.4)
        if kick:
            for k in range(4):
                tk = t + k*beat
                if tk < t1: add(duck, tk, boom(.35, 120, 48), g*2.2)
        t += beat*4; bar += 1
music(0.0, 35.25, .045); music(38.3, 49.3, .045)
# golden voice section: warm major pad + chimes
for i, ch in enumerate([[C4, E4, G4], [F3*2, A4, C5], [G3*2, B3*2, D4*2], [C4, E4, G4]]):
    for f in ch: add(duck, 49.3+i*1.36, note(f, 2.6, 1.6), .05)
music(54.7, 62.3, .05)

# ---------------- KITCHEN (0–15.5) ----------------
add(amb, 0, fade(bed(15.5, 40, 160)*.4 + .2*np.sin(2*np.pi*60*T(int(15.5*SR))), .2, .4), .05)    # fridge hum
ticks(0.0, 15.4, 1.0, .03, amb)                                                                     # wall clock
add(hit, 0.0, boom(1.6, 300, 46), .55); add(hit, 0.02, pop(), .3)                                   # WHY? stamp
for tg in [0.55, 1.25, 1.95, 2.6]: add(hit, tg, gulp(), .38)                                         # big gulps
add(hit, 2.8, whoosh(.45), .12)
add(hit, 3.02, sweep(400, 1800, .35), .1); add(hit, 3.1, pluck(1318, .8), .1); shimmer(3.15, 5, 1318, .04, .04)   # X-ray lens opens
add(hit, 4.9, gulp(), .3); add(hit, 5.68, metal(900, .5), .13); add(hit, 5.68, click(), .45)                       # flap clack
add(hit, 5.88, sweep(2400, 600, .6), .08); shimmer(5.9, 7, 1568, .03, .05)                          # air freezes
add(hit, 6.9, whoosh(.3, 600, 5000), .1)
add(hit, 7.1, whoosh(.4), .14)
add(hit, 7.32, boom(1.0, 400, 55), .45)
tt, dt = 7.3, .14
while tt < 8.8: add(hit, tt, click(), .2); add(hit, tt, gulp(.5), .12); tt += dt; dt = max(.045, dt*.9)  # tally clicks + gulps
add(hit, 8.4, pop(), .3); add(hit, 8.42, boom(.6, 500, 60), .25)
add(hit, 9.12, whoosh(.35, 400, 6000), .22)                                                        # whip pan
add(hit, 9.62, pop(), .25); shimmer(9.65, 5, 1046.5, .05, .04)
for tg in np.arange(9.8, 11.3, .42): add(hit, tg, squish(), .05)                                   # baby suckling
add(hit, 11.42, sine(880, .5, .2), .05)
add(hit, 13.75, metal(1400, .9), .07); shimmer(13.75, 7, 1568, .03, .07)                           # pin twist sparkle
add(hit, 13.8, sweep(1400, 200, .4), .12)                                                         # shrink
add(hit, 14.15, boing(220, 700), .2)                                                              # jump
add(hit, 14.6, whoosh(.85, 300, 5000), .25)                                                       # dive
add(hit, 15.3, gulp(), .45); add(hit, 15.35, boom(.8, 200, 40), .3)

# ---------------- THROAT (15.5–25.4) ----------------
add(amb, 15.45, fade(bed(9.95, 30, 260), .4, .3), .14); heartbeat(15.6, 25.3, 72, .22)
add(hit, 15.6, whoosh(1.1, 200, 2000), .2)                                                        # slide
add(hit, 16.5, squish(), .25); add(hit, 16.55, pop(), .12)                                        # lands
for td in [16.1, 18.3, 21.6, 23.9]: add(hit, td, sine(1600, .12, .03), .03); add(hit, td, sine(900, .2, .05), .05)   # drips
add(hit, 17.45, whoosh(1.4, 150, 1800), .2)                                                       # crane down
add(amb, 17.6, fade(liquid(3.0), .3, .5), .05)
add(hit, 19.6, sine(988, .9, .4), .1); add(hit, 19.72, sine(659, .9, .4), .1)                     # split
add(hit, 20.95, pop(), .3); add(hit, 21.0, boing(300, 600, .3), .1)                                # LUNGS sign
add(hit, 22.1, pop(), .3); add(hit, 22.15, boing(250, 500, .3), .1)                                # STOMACH sign
add(hit, 23.2, sweep(2200, 700, .7), .06)                                                          # crumb falls
add(hit, 23.83, pop(), .3); add(hit, 23.83, boing(500, 900, .25), .12)                            # bonk!
add(hit, 24.3, sweep(900, 200, .3), .08)
beeps(24.35, 25.2, .1)                                                                             # alarm
add(hit, 24.72, cough(), .7); add(hit, 24.72, boom(.9, 300, 50), .45); add(hit, 24.74, whoosh(.6, 400, 6000), .3)

# ---------------- THE MACHINE (25.4–38.3) ----------------
add(hit, 25.32, whoosh(.5, 300, 4000), .2)
add(amb, 25.4, fade(bed(12.9, 60, 400), .3, .4), .03)
add(hit, 26.9, click(), .3); add(hit, 26.92, sine(1760, .25, .08), .08)                           # timer appears
ticks(27.5, 35.3, .25, .07)                                                                         # stopwatch ticking
add(hit, 27.45, squish(), .15)
add(hit, 28.6, sweep(160, 70, .8), .25); add(hit, 29.3, thud(), .3)                                # palate seals
add(hit, 30.8, boing(150, 420, .5), .25); add(hit, 31.25, thud(), .2)                              # voice box jumps
add(hit, 33.3, metal(700, .9), .25); add(hit, 33.3, click(), .9); add(hit, 33.32, boom(.7, 400, 70), .4)   # CLACK
add(hit, 34.2, whoosh(.9, 150, 1500), .25); add(hit, 34.3, gulp(), .3)                            # slurp down
add(hit, 35.3, sweep(3000, 500, .9), .07); shimmer(35.32, 7, 1760, .03, .05)                      # freeze
heartbeat(35.4, 38.0, 58, .3)
add(hit, 36.6, boom(.9, 400, 55), .35)                                                             # NO AIR stamp
add(hit, 37.95, whoosh(.6, 500, 6000), .2); add(hit, 38.0, filt(noise(.5), lo=400, hi=5000)*np.exp(-T(int(.5*SR))/.15), .1)   # gasp of air

# ---------------- LAB (38.3–49.3) ----------------
add(hit, 38.22, whoosh(.5, 300, 5000), .2); add(hit, 38.3, sine(2093, .4, .1), .06)
add(amb, 38.3, fade(bed(11.0, 80, 600), .3, .3), .02)
add(hit, 38.5, boom(.8, 400, 55), .3)
add(hit, 40.9, sweep(500, 1100, .2), .08); add(hit, 41.0, click(), .9); add(hit, 41.02, metal(1200, .6), .1); shimmer(41.05, 5, 1318, .04, .05)   # docks
add(amb, 43.3, fade(liquid(2.9), .3, .4), .07)                                                     # milk flow
add(hit, 46.4, sweep(300, 120, 1.6), .12)                                                         # growing
add(hit, 47.55, pop(), .35); add(hit, 47.6, boing(500, 200, .35), .12)                            # unplug
add(hit, 48.6, boom(.7, 400, 55), .3)

# ---------------- VOICE (49.3–54.7) ----------------
add(hit, 49.22, whoosh(.5, 300, 5000), .2); shimmer(49.3, 7, 1046.5, .05, .06)
add(amb, 49.3, fade(bed(5.4, 40, 300), .3, .3), .08)
for i, tv in enumerate(np.arange(49.6, 54.4, .62)): add(hit, tv, sine([523, 659, 784, 880, 988][i % 5], .5, .2), .025)   # rising rings
add(hit, 53.9, metal(330, 1.6), .32); add(hit, 53.92, metal(495, 1.2), .15); add(hit, 53.9, thud(), .25)   # CLANG

# ---------------- KITCHEN ENDING (54.7–62.3) ----------------
add(amb, 54.7, fade(bed(7.6, 40, 160)*.4, .2, .4), .05)
add(hit, 54.78, cough(), .7); add(hit, 54.8, boing(200, 800, .5), .2); add(hit, 54.78, whoosh(.5, 400, 6000), .2)
add(hit, 55.38, thud(), .4); add(hit, 55.4, squish(), .12)
add(hit, 56.35, pop(), .3); add(hit, 57.85, pop(), .3); add(hit, 58.05, sine(1046, .3, .1), .05)
add(hit, 59.15, pop(), .3); add(hit, 59.6, click(), .8); shimmer(59.62, 7, 1046.5, .03, .06)       # subscribe press
add(hit, 61.4, gulp(), .4); add(hit, 61.45, sine(300, .4, .2), .05)

# ---------------- mix ----------------
env = np.abs(voice); k = int(.08*SR); env = np.convolve(env, np.ones(k)/k, mode='same')
vo = np.clip(env/.05, 0, 1)
mix = voice + duck*(1-.55*vo)*.9 + amb*(1-.3*vo) + hit*.8*(1-.3*vo)
mix = np.tanh(mix*1.1)/1.1; mix = mix/np.max(np.abs(mix))*.93
end = int((DUR-.35)*SR); mix[end:] *= np.linspace(1, 0, N-end)
pcm = (mix*32767).astype(np.int16)
with wave.open(op, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', op, f'{len(pcm)/SR:.2f}s')
