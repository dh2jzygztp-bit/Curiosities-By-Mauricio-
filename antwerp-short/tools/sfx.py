"""Procedural sound design mixed under the ElevenLabs voiceover (no external samples).
Usage: python3 tools/sfx.py voice.mp3 out/mix.wav"""
import subprocess, sys, wave
import numpy as np
SR = 44100; DUR = 73.3; N = int(SR*DUR); rng = np.random.default_rng(11)
vp, op = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg','-v','error','-i',vp,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
v = np.frombuffer(raw, np.float32).astype(np.float64); voice = np.zeros(N); voice[:min(N,len(v))] = v[:N]
duck = np.zeros(N); hit = np.zeros(N)
def T(n): return np.arange(n)/SR
def add(buf, t, sig, g=1.0):
    i = int(t*SR)
    if i >= N: return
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
def whoosh(L=.6, up=True):
    t = T(int(L*SR)); env = np.sin(np.pi*t/L)**2
    return norm(filt(noise(L), lo=300, hi=3000))*env
def click():
    t = T(int(.03*SR)); return filt(noise(.03), lo=2500)*np.exp(-t/.004)*.6 + np.sin(2*np.pi*1800*t)*np.exp(-t/.006)*.3
def pop():
    t = T(int(.18*SR)); f = 900*np.exp(-t/.03)+180; ph = 2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/.05) + filt(noise(.18), lo=1500)*np.exp(-t/.008)*.6
def pluck(f, L=1.2):
    t = T(int(L*SR)); env = (1-np.exp(-t/.003))*np.exp(-t/.28)
    return sum(np.sin(2*np.pi*f*k*t)*a for k,a in [(1,1),(2,.5),(3,.25),(4,.12)])*env
def note(f, L=2.2):
    t = T(int(L*SR)); env = (1-np.exp(-t/.004))*np.exp(-t/.9)
    return sum(np.sin(2*np.pi*f*k*t)*a for k,a in [(1,1),(2,.35),(3,.12)])*env
def chirp():
    t = T(int(.12*SR)); f = 3200+1800*np.sin(np.pi*t/.12); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/.12)**2
def metal(f=520, L=1.4):
    t = T(int(L*SR)); return sum(np.sin(2*np.pi*f*r*t)*np.exp(-t/(.5/r)) for r in [1,1.58,2.33,3.1])*(1-np.exp(-t/.002))
def drone(L, f=55):
    t = T(int(L*SR)); return sum(np.sin(2*np.pi*ff*t+p)*a for ff,a,p in [(f,1,0),(f*1.5,.4,1),(f*2,.3,2),(f*1.01,.5,3)])
def roar(L, lo=60, hi=900): return norm(filt(noise(L), lo=lo, hi=hi))
def braam(f=55, L=3.0):
    t = T(int(L*SR)); env = (1-np.exp(-t/.05))*np.exp(-t/1.2)
    return norm(filt(sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,16)), hi=600))*env


def sine(f, L, dec=.3):
    t = T(int(L*SR)); return np.sin(2*np.pi*f*t)*np.exp(-t/dec)*(1-np.exp(-t/.002))
def sweep(f0, f1, L):
    t = T(int(L*SR)); f = f0 + (f1-f0)*t/L; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/L)
def crunch(L=.45):
    out = np.zeros(int(L*SR))
    for k in range(9):
        i = int(rng.uniform(0, L-.05)*SR); n = filt(noise(.05), lo=1200, hi=7000)*np.exp(-T(int(.05*SR))/.012)
        out[i:i+len(n)] += n[:len(out)-i]*rng.uniform(.5, 1)
    return norm(out)
def chime(f): return note(f, 1.6)*.6 + sine(f*2.01, 1.6, .25)*.3
def footsteps(t0, t1, dt, g=.12, lp=900):
    t = t0
    while t < t1:
        s = filt(noise(.08), lo=80, hi=lp)*np.exp(-T(int(.08*SR))/.02); add(hit, t, norm(s), g); t += dt
def siren(L, a=650, b=900):
    t = T(int(L*SR)); f = np.where((t*2.2) % 1 < .5, a, b); return np.sin(2*np.pi*np.cumsum(f)/SR)
def ticks(t0, t1, dt, g=.18):
    t = t0
    while t < t1: add(hit, t, click(), g); t += dt

# cut whooshes
for tw in [2.08, 4.86, 8.32, 10.38, 14.36, 17.22, 20.66, 22.56, 25.0, 26.7, 29.7, 33.02, 34.7, 35.86, 37.3, 38.88, 41.48, 43.64, 46.88, 50.62, 52.28, 53.62, 55.66, 58.8, 60.9, 64.86, 66.88, 69.36]:
    add(hit, tw-.22, whoosh(.45), .15)
# ---- HOOK: braam + 10 layers popping and getting crossed out ----
add(hit, 0, braam(55, 2.4), .45); add(hit, .52, boom(1.2, 300, 50), .5)
for i in range(10): add(hit, .52+i*.13, pop(), .22)
for i in range(10): add(hit, 1.32+i*.07, norm(filt(noise(.06), lo=2000, hi=6000))*np.exp(-T(int(.06*SR))/.02), .14)
add(hit, 2.0, boom(.8, 500, 70), .35)
# sandwich macro: forest birds, the bite
for tb in [2.3, 2.9, 3.5, 4.3]: add(duck, tb, chirp(), .05)
add(hit, 3.08, boom(.9, 500, 60), .42); add(hit, 3.82, crunch(.5), .55); add(hit, 3.86, boom(.4, 800, 90), .2)
# diamond: shimmer
for i, f in enumerate([2093, 2637, 3136, 2637, 3520, 4186]): add(duck, 4.95+i*.5, chime(f), .05)
add(hit, 6.78, boom(.9, 500, 60), .4)
# Antwerp: city ambience, tram bell, stamp
add(duck, 8.32, fade(filt(noise(2.1), lo=150, hi=1500), .2, .3), .05)
add(hit, 8.5, metal(1250, .8), .08); add(hit, 8.75, metal(1250, .8), .07)
add(hit, 8.88, boom(1.0, 450, 55), .5)
# dive underground
add(hit, 10.4, fade(sweep(900, 120, 1.6), .05, .2), .12); add(hit, 10.45, whoosh(1.4), .2)
add(duck, 11.0, fade(drone(4.0, 41.2), .5, .6), .06); add(hit, 12.38, boom(1.1, 350, 45), .45)
# sensors
L = 2.8; t = T(int(L*SR)); add(duck, 14.44, fade(np.sin(2*np.pi*120*t)*.5 + np.sin(2*np.pi*240*t)*.2, .05, .3), .05); add(hit, 14.44, sine(1800, .25, .06), .15)
for k in range(3): add(hit, 15.56+k*.45, sine(1150, 1.0, .35), .12/(k+1))
L = 1.0; t = T(int(L*SR)); add(hit, 16.36, fade(norm(filt(np.sign(np.sin(2*np.pi*100*t)), hi=1200))*(1-np.exp(-t/.05)), .02, .2), .1)
# dial clicks + counter roll
ticks(17.3, 20.6, .11, .16); ticks(18.32, 19.4, .035, .12); add(hit, 19.4, chime(1568), .2)
# pizzicato suspense (A minor walk) 20.6 - 43.6
A3, C4, E4, G3, B3, D4, F3, Gs3 = 220, 261.6, 329.6, 196, 246.9, 293.7, 174.6, 207.7
bars = [[A3, C4, E4, C4], [G3, B3, D4, B3], [F3, A3, C4, A3], [E4/2*2, Gs3, B3, Gs3]]
tn = 20.66; bi = 0
while tn < 43.4:
    for k in range(4): add(duck, tn+k*.27, pluck(bars[bi%4][k], .5), .06)
    add(duck, tn, pluck(bars[bi%4][0]/2, .9), .05)
    tn += 1.08; bi += 1
for tq in [20.74, 21.5, 21.9]: add(hit, tq, pop(), .25)
# office clock + fast forward
ticks(22.6, 24.6, .5, .14); ticks(24.6, 25.0, .05, .12)
for i in range(16): add(hit, 25.0+i*.058, whoosh(.18), .06)
add(hit, 25.7, boom(1.0, 450, 55), .45)
# lobby: murmur, footsteps, turnstile, ding
add(duck, 26.7, fade(filt(noise(3.0), lo=200, hi=900), .2, .3), .05)
footsteps(26.8, 29.6, .42, .1); 
add(hit, 27.15, click(), .3); add(hit, 28.2, chime(1318), .08); add(hit, 28.48, boom(.8, 500, 60), .3)
# tiny camera: tiptoe plucks + click
for i in range(6): add(hit, 29.8+i*.28, pluck(880 if i%2 else 988, .25), .05)
add(hit, 31.6, click(), .5); add(hit, 31.62, pop(), .2)
# CCTV: hum + code beeps
L = 1.7; t = T(int(L*SR)); add(duck, 33.02, fade(np.sin(2*np.pi*60*t)*.6 + filt(noise(L), lo=3000)*.1, .02, .1), .05)
for tb, f in [(33.2, 1200), (33.6, 1350), (33.86, 1100), (34.25, 1450)]: add(hit, tb, sine(f, .18, .08), .2)
# night: wind, footsteps, door creak
add(duck, 34.7, fade(norm(filt(noise(2.6), lo=100, hi=500)), .3, .3), .08)
footsteps(34.8, 37.2, .3, .09, 700); add(hit, 35.9, fade(sweep(140, 90, .7), .05, .2), .12)
# hairspray
add(hit, 37.36, boom(.8, 500, 60), .35); add(hit, 37.5, fade(norm(filt(noise(.8), lo=3500, hi=11000)), .03, .15), .2)
add(hit, 38.25, fade(sweep(900, 200, .25), .01, .05), .14)
# metal plate clack, field dies, door opens
add(hit, 39.26, metal(700, .6), .25); add(hit, 39.26, click(), .6); add(hit, 39.28, boom(.4, 900, 100), .25)
L = .7; t = T(int(L*SR)); add(hit, 39.3, norm(filt(np.sign(np.sin(2*np.pi*100*t)), hi=1200))*np.exp(-t/.2), .07)
L = 1.4; t = T(int(L*SR)); add(hit, 40.55, fade(norm(filt(noise(L), lo=40, hi=300))*(1-np.exp(-t/.4)) + .5*np.sin(2*np.pi*(60-20*t/L)*t), .1, .3), .3)
add(hit, 40.7, braam(41.2, 2.2), .25)
# wink
add(hit, 42.3, chime(2637), .12); add(hit, 41.7, note(110, 1.5), .06)
# boxes: drawers + counter
for i in range(26): add(hit, 43.7+i*.095, metal(400+(i%5)*90, .3)*.4, .07); add(hit, 43.7+i*.095, click(), .05)
ticks(44.42, 45.9, .05, .1); add(hit, 45.88, boom(.9, 500, 60), .4)
# loot: shimmer, gold clinks, jewels, ka-ching
for i in range(5): add(hit, 46.94+i*.08, chime(3136+i*200), .05)
for i in range(4): add(hit, 47.58+i*.07, metal(1800+i*120, .4), .06)
for i in range(5): add(hit, 48.02+i*.06, chime(2349+i*150), .05)
ticks(48.9, 50.1, .04, .1); add(hit, 50.1, metal(2100, .9)*.6 + metal(2600, .9)*.4, .14); add(hit, 50.12, boom(.6, 600, 80), .3)
# highway: road roar, passing truck
L = 3.0; t = T(int(L*SR)); add(duck, 50.62, fade(norm(filt(noise(L), lo=60, hi=700))*(.7+.3*np.sin(2*np.pi*.6*t)), .3, .3), .12)
add(hit, 51.2, fade(norm(filt(noise(1.2), lo=100, hi=1600))*np.sin(np.pi*T(int(1.2*SR))/1.2), .05, .05), .1)
# panic: heartbeat + muffled alarm + stamp
for i in range(5):
    add(hit, 52.3+i*.33, boom(.25, 150, 50), .35); add(hit, 52.42+i*.33, boom(.2, 150, 55), .22)
L = 1.3; t = T(int(L*SR)); add(hit, 52.32, fade(filt(np.sin(2*np.pi*(700+250*np.sin(2*np.pi*3*t))*t), hi=900), .1, .2), .06)
add(hit, 52.76, boom(1.0, 450, 55), .45)
# forest: brakes, bag thuds, birds
add(hit, 53.9, fade(sweep(2600, 1700, .5)*.5 + filt(noise(.5), lo=1500, hi=5000)[:len(sweep(2600, 1700, .5))]*.4, .02, .1), .1)
for i in range(4): add(hit, 54.45+i*.22, boom(.3, 350, 70), .25)
for tb in [54.0, 54.9, 55.9, 56.6, 57.2, 58.9, 59.7, 60.4]: add(duck, tb, chirp(), .05); add(duck, tb+.14, chirp(), .04)
# farmer: footsteps, steam whistle, phone, siren
footsteps(55.7, 56.5, .25, .1, 700)
L = .8; t = T(int(L*SR)); add(hit, 55.95, fade(np.sin(2*np.pi*(2100+80*np.sin(2*np.pi*12*t))*t), .05, .2), .06)
for i in range(2): add(hit, 57.4+i*.22, sine(1400, .15, .08), .15)
add(hit, 57.86, fade(siren(3.0), .2, .6), .07)
# papers
for i in range(9): add(hit, 59.3+i*.08, whoosh(.2), .06)
add(hit, 59.25, fade(norm(filt(noise(.35), lo=800, hi=5000)), .01, .1), .12)
# evidence: magnifier + DNA shimmer
add(hit, 61.5, whoosh(.6), .12)
for i, f in enumerate([523, 659, 784, 1047, 1319, 1568, 2093]): add(hit, 63.32+i*.07, sine(f, .6, .2), .07)
# cell slam + stamp
add(hit, 65.33, metal(220, 1.6), .3); add(hit, 65.33, boom(1.4, 350, 45), .6); add(hit, 65.82, boom(.9, 500, 60), .4)
# sad ending notes, poof
for i, f in enumerate([659.3, 587.3, 523.3, 440]): add(duck, 66.9+i*.55, note(f, 1.8), .06)
add(hit, 67.68, boom(1.0, 450, 50), .45)
for i in range(6): add(hit, 68.46+i*.04, sine(3000-i*300, .3, .1), .05)
# outro: question pops + playful plucks
for i in range(6): add(hit, 69.6+i*.28, pop(), .2)
C,E,G,F,A,B,D = 261.6,329.6,392,349.2,440,493.9,293.7
tn = 69.4
for ch in [[A,C*2,E*2],[F,A,C*2],[C,E,G],[G,B,D*2]]:
    for k in range(4): add(duck, tn+k*.24, pluck(ch[k%3]), .05)
    tn += .98
# ---- mix ----
env = np.abs(voice); k = int(.08*SR); env = np.convolve(env, np.ones(k)/k, mode='same')
d = 1 - .6*np.clip(env/.05, 0, 1)
mix = voice + duck*d*.85 + hit*.8*(1-.35*np.clip(env/.05, 0, 1))
mix = np.tanh(mix); mix = mix/np.max(np.abs(mix))*.93
pcm = (mix*32767).astype(np.int16)
with wave.open(op, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', op, f'{len(pcm)/SR:.2f}s')
