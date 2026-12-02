"""Musica navidena + efectos + mezcla con ducking, en los tiempos REALES de la voz.

Uso:
  python3 tools/voice_sync.py voice.mp3 voz_en.txt     # primero (crea timeline.json)
  python3 tools/carols.py voice.mp3 out/mix.wav

Villancicos de dominio publico, sintetizados aqui (sin samples, sin copyright de grabacion):
  - "Stille Nacht / Noche de paz" (Gruber, 1818): la cancion que cantaron los alemanes en 1914.
  - "O Tannenbaum" (popular aleman): version alegre para el partido.
Los cues van por indice de frase del guion (ver PLANTILLA.md), asi sirven para ES y EN.
"""
import json, subprocess, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(1914)
voice_path, out_path = sys.argv[1], sys.argv[2]
TL = json.load(open('timeline.json', encoding='utf-8'))
SEG = TL['segments']
S = lambda i: SEG[i]['s']           # inicio de la frase i
E = lambda i: SEG[i]['e']           # fin de la frase i
DUR = TL['total'] + 1.2
N = int(SR * DUR)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice_path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
music, sfx = np.zeros(N), np.zeros(N)


def T(n): return np.arange(n) / SR
def add(buf, t, sig, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(sig) <= 0: return
    a, b = max(0, -i), min(len(sig), len(buf) - i)
    buf[i + a:i + b] += sig[a:b] * g
def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for k in range(len(x)): acc = (1 - a) * x[k] + a * acc; y[k] = acc
    return y
def fade(x, fi=.05, fo=.05):
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
def noise(sec): return rng.standard_normal(int(sec * SR))

NOTE = {'C': -9, 'D': -7, 'E': -5, 'F': -4, 'F#': -3, 'G': -2, 'A': 0, 'B': 2}
def hz(n):  # 'G4', 'F#5'
    name, octv = n[:-1], int(n[-1])
    return 440 * 2 ** ((NOTE[name] + 12 * (octv - 4)) / 12)

def musicbox(f, length=2.2):
    t = T(int(length * SR)); env = np.exp(-t / 0.7)
    s = np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / .25) \
        + .18 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / .08)
    return fade(s * env, .002, .2)
def pad(freqs, length):
    t = T(int(length * SR))
    s = sum(np.sin(2 * np.pi * f * t + .3 * np.sin(2 * np.pi * 4.5 * t)) for f in freqs) / len(freqs)
    return fade(s, min(.6, length / 3), min(.8, length / 3))
def bells(length=.25):
    t = T(int(length * SR)); n = noise(length)
    n = n - lowpass(n, 5000)
    return n * np.exp(-t / .05)
def thump(f0=90, f1=40, dec=.12, length=.4):
    t = T(int(length * SR)); f = f1 + (f0 - f1) * np.exp(-t / .03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec)
def boom(length=2.5, lp=180):
    t = T(int(length * SR))
    return lowpass(noise(length), lp) * np.exp(-t / .6) * 6 + thump(55, 30, .5, length) * .6
def cheer(length=2.0):
    t = T(int(length * SR)); n = noise(length)
    n = lowpass(n, 2500) - lowpass(n, 400)
    return n * np.sin(np.pi * t / length) ** 2 * (1 + .3 * np.sin(2 * np.pi * 7 * t))

# --- melodias (nota, pulsos) ---
SILENT = [('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 3), ('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 3),
          ('D5', 2), ('D5', 1), ('B4', 3), ('C5', 2), ('C5', 1), ('G4', 3),
          ('A4', 2), ('A4', 1), ('C5', 1.5), ('B4', .5), ('A4', 1), ('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 3)]
SILENT_END = [('D5', 2), ('D5', 1), ('F5', 1.5), ('D5', .5), ('B4', 1), ('C5', 3), ('E5', 3),
              ('C5', 1), ('G4', 1), ('E4', 1), ('G4', 1.5), ('F4', .5), ('D4', 1), ('C4', 4)]
TANNEN = [('D4', 1), ('G4', .75), ('G4', .25), ('G4', 1.5), ('A4', .5), ('B4', .75), ('B4', .25), ('B4', 2),
          ('B4', .5), ('A4', .5), ('B4', .5), ('C5', 1), ('F#4', 1), ('A4', 1), ('G4', 2)] * 2
CHORD = {'C': ['C3', 'E3', 'G3'], 'G': ['G2', 'B2', 'D3'], 'F': ['F2', 'A2', 'C3'], 'D': ['D3', 'F#3', 'A3']}

def play(melody, t0, bpm, t_end=None, gain=.10, octave=1.0):
    beat, t = 60 / bpm, t0
    for n, b in melody:
        if t_end is not None and t >= t_end: break
        add(music, t, musicbox(hz(n) * octave), gain)
        t += b * beat
    return t

# ================= CUES (indice de frase -> evento) =================
# 0 gancho | 1 "para jugar al futbol" | 2 Nochebuena 1914 | 3 trincheras | 4 velas | 5 Noche de paz
# 6 britanicos responden | 7 amanecer | 8 nadie dispara | 9 balon | 10 partidos 3-2 | 11 generales | 12 pregunta
wind = lowpass(noise(DUR), 500) * .6
wind *= (.6 + .4 * np.sin(2 * np.pi * .13 * T(len(wind)))) ** 2
add(sfx, 0, fade(wind[:int((S(4)) * SR)], .3, 2.0), .5)                 # viento helado hasta las velas
for tb in [0.15, 1.6, 4.2]: add(sfx, tb, boom(), .55)                     # artilleria lejana en el gancho
add(sfx, E(1) - .35, thump(160, 60, .08), .9)                             # "futbol": patada al balon
add(music, S(2), pad([hz('A2'), hz('E3')], S(4) - S(2) + .5), .05)          # dron frio, Nochebuena
end_sn = play(SILENT, S(4) - .2, 72, t_end=E(6) + .2, gain=.11)           # Noche de paz (caja de musica)
add(music, S(5), pad([hz('C3'), hz('E3'), hz('G3')], E(6) - S(5) + .6), .06)  # "coro" cuando cantan
add(music, S(6), pad([hz('F2'), hz('C3'), hz('A3')], E(6) - S(6) + .6), .05)  # respuesta britanica
add(sfx, S(7), fade(lowpass(noise(E(7) - S(7)), 800), .4, .4) * .25, .4)  # amanecer: barro / pasos
for k in range(4): add(sfx, S(7) + .9 + k * .55, thump(70, 45, .06), .35)
add(sfx, S(8) - .1, thump(55, 35, .35, 1.0), .7)                          # latido: "nadie dispara"
add(sfx, S(8) + .8, thump(55, 35, .35, 1.0), .55)
t = play(TANNEN, S(9) + .1, 132, t_end=E(10) + .3, gain=.12)              # O Tannenbaum alegre
bt, i = S(9) + .1, 0
while bt < E(10):                                                         # cascabeles + bajo
    add(music, bt, bells(), .05)
    if i % 2 == 0:
        ch = CHORD[['G', 'D', 'G', 'C'][(i // 4) % 4]]
        add(music, bt, pad([hz(n) for n in ch], .9), .05)
    bt += 60 / 132; i += 1
for tk in np.arange(S(10) + .2, E(10) - .5, 1.3): add(sfx, tk, thump(160, 60, .08), .6)  # patadas
add(sfx, E(10) - .6, cheer(2.2), .35)                                     # "tres a dos": ovacion
add(sfx, S(11) - .05, boom(3.0, 140), .9)                                 # corte seco: vuelve la guerra
play(SILENT_END, S(11) + 1.0, 60, gain=.10, octave=1.0)                   # final lento hasta la pregunta

# ================= MEZCLA =================
env = np.convolve(np.abs(voice), np.ones(int(.08 * SR)) / int(.08 * SR), mode='same')
duck = 1 - .6 * np.clip(env / .05, 0, 1)
mix = voice + music * duck + sfx * (1 - .35 * np.clip(env / .05, 0, 1))
mix = np.tanh(mix); mix = mix / np.max(np.abs(mix)) * .93
with wave.open(out_path, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', out_path, f'{len(mix) / SR:.2f}s')
