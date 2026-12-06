"""Procedural sound design mixed under the ElevenLabs voiceover (no external samples).
Usage: python3 tools/sfx.py voice.mp3 out/mix.wav"""
import subprocess, sys, wave
import numpy as np
SR = 44100; DUR = 69.6; N = int(SR*DUR); rng = np.random.default_rng(11)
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

# ---- HOOK: drill grind + braam ----
L = 1.95; t = T(int(L*SR)); grind = roar(L, 80, 1600)*(0.6+0.4*np.sin(2*np.pi*18*t)) + .4*np.sin(2*np.pi*(70+20*np.sin(2*np.pi*3*t))*t)
add(hit, 0, fade(grind, .02, .1), .32); add(hit, 0, braam(), .4)
for tw in [1.95, 3.62, 9.1, 13.55, 15.05, 17.3, 23.55, 26.55, 32.26, 37.0, 38.4, 40.3, 43.75, 45.4, 52.7, 56.25, 57.55, 59.4, 63.35]:
    add(hit, tw-.25, whoosh(.5), .16)
# whirlpool flash-forward
L = 3.5; t = T(int(L*SR)); add(duck, 3.62, fade(roar(L,50,700)*(t/L), .2, .3), .35)
add(hit, 5.62, boom(1.2, 400, 60), .45)
# map: typing + stamp + pin
for i in range(11): add(hit, 7.12+i*.045, click(), .45)
add(hit, 7.7, pop(), .3); add(hit, 8.15, boom(.9, 500, 70), .5)
# calm lake: water lapping, birds, ukulele-ish plucks (C F G C)
L = 8.2; t = T(int(L*SR)); lap = norm(filt(noise(L), lo=200, hi=1200))*(.5+.5*np.sin(2*np.pi*.4*t))**3
add(duck, 9.1, fade(lap, .5, .6), .08)
for tb in [9.6, 10.4, 12.2, 13.0, 14.7, 16.1, 16.4, 18.2]: add(duck, tb, chirp(), .05); add(duck, tb+.15, chirp(), .04)
C,E,G,F,A,B,D = 261.6,329.6,392,349.2,440,493.9,293.7
prog_ = [[C,E,G],[F,A,C*2],[G,B,D*2],[C,E,G],[F,A,C*2],[G,B,D*2],[C,E,G]]
tn = 9.1
for ch in prog_:
    for k in range(4): add(duck, tn+k*.25, pluck(ch[k%3]*(1 if k<3 else 2)), .05)
    tn += 1.4
# suspense + plunge
add(duck, 18.9, fade(drone(4.5, 55), 1.0, .5), .05)
add(hit, 19.95, boom(1.0, 900, 80), .3); add(hit, 20.0, fade(roar(1.2, 300, 4000), .01, .8), .25)
# underground: drone, deep whoosh
add(duck, 20.25, fade(drone(16, 41.2), .6, 1.0), .07)
add(hit, 20.4, whoosh(1.5), .2)
# drilling down + stuck
L = 2.7; t = T(int(L*SR)); f = 90 + 60*t/L; dr = np.sin(2*np.pi*np.cumsum(f)/SR)*.6 + roar(L, 200, 2500)*.5*(0.6+.4*np.sin(2*np.pi*22*t))
add(hit, 23.55, fade(dr, .1, .05), .22)
add(hit, 26.2, metal(), .25); add(hit, 26.2, boom(.6, 600, 90), .35)
# crack
add(hit, 28.6, fade(filt(noise(.25), lo=800)*np.exp(-T(int(.25*SR))/.04), .001, .05), .6); add(hit, 28.62, boom(1.6, 350, 50), .6)
# bit through + rocks + water burst
for tr in [29.4, 29.7, 30.0, 30.3, 30.7]: add(hit, tr, boom(.4, 900, 120), .18)
L = 8.2; t = T(int(L*SR)); add(duck, 30.4, fade(roar(L, 80, 2200)*np.minimum(1, t/2.5), .3, .6), .22)
add(hit, 36.25, boom(1.0, 400, 60), .45)
# whirlpool roar 34–49
L = 15; t = T(int(L*SR)); add(duck, 34.1, fade(roar(L, 40, 600)*(.6+.4*np.sin(2*np.pi*.3*t)), 1.0, 1.5), .3)
for tg in [38.22, 40.0]: add(hit, tg, boom(1.4, 300, 45), .6); add(hit, tg, braam(41.2, 2.0), .22)
for tc in [40.8, 41.6, 42.5, 43.1]: add(hit, tc, metal(180+tc*3, .9), .1); add(hit, tc, boom(.5, 500, 70), .1)
add(hit, 44.0, whoosh(1.4), .22)
add(hit, 48.74, boom(.9, 500, 60), .4)
# waterfall
L = 3.6; add(duck, 49.3, fade(roar(L, 150, 5000), .3, .4), .22)
# victory music (miners alive)
tn = 52.8
for ch in [[C,E,G],[G,B,D*2],[A,C*2,E*2],[F,A,C*2],[C,E,G]]:
    for k in range(3): add(duck, tn+k*.12, note(ch[k]), .045)
    tn += .95
add(hit, 54.24, pluck(C*2, 1.5)+pluck(G*2, 1.5), .08); add(hit, 56.9, pluck(E*2)+pluck(C*4), .08)
# tension tick before the twist
for i in range(5): add(hit, 57.7+i*.4, click(), .25)
# cork pops
for tp in [60.5, 60.85, 61.15, 61.46, 61.8, 62.1, 62.4, 62.7, 63.0]: add(hit, tp, pop(), .45)
# outro: playful plucks
tn = 63.4
for ch in [[A,C*2,E*2],[F,A,C*2],[C,E,G],[G,B,D*2]]*1:
    for k in range(4): add(duck, tn+k*.3, pluck(ch[k%3]), .05)
    tn += 1.5
# ---- mix ----
env = np.abs(voice); k = int(.08*SR); env = np.convolve(env, np.ones(k)/k, mode='same')
d = 1 - .6*np.clip(env/.05, 0, 1)
mix = voice + duck*d + hit*(1-.35*np.clip(env/.05, 0, 1))
mix = np.tanh(mix); mix = mix/np.max(np.abs(mix))*.93
pcm = (mix*32767).astype(np.int16)
with wave.open(op, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', op, f'{len(pcm)/SR:.2f}s')
