import json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("onnx/model.onnx", "voices.npz")
VOICE = "bm_george"
# (tts text, caption text, speed)
P = [
 ("Did you know one man defeated a thousand soldiers...", "Did you know one man beat 1,000 soldiers...", 1.0),
 ("with a donkey's bone?", "with a DONKEY'S bone?", 0.95),
 ("And what beat him... was a haircut.", "And what beat him... was a HAIRCUT.", 0.95),
 ("Three thousand years ago, the Philistines ruled Israel.", "3,000 years ago, the Philistines ruled Israel.", 1.0),
 ("Then, Samson was born,", "Then Samson was born", 0.95),
 ("with one rule: never cut his hair.", "with one rule: never cut his hair.", 0.95),
 ("That was his strength.", "That was his STRENGTH.", 0.92),
 ("He tore a lion apart, with his bare hands.", "He tore a LION apart with his bare hands.", 1.0),
 ("And when the Philistines surrounded him, he grabbed a donkey's jawbone...", "When the Philistines surrounded him, he grabbed a donkey's jawbone...", 1.0),
 ("and a thousand men fell.", "and 1,000 MEN fell.", 0.88),
 ("They couldn't beat him, so they went to the woman he loved:", "They couldn't beat him, so they went to the woman he loved:", 1.0),
 ("Delilah.", "DELILAH.", 0.9),
 ("Each Philistine lord promised her eleven hundred pieces of silver.", "Each Philistine lord promised her 1,100 silver coins.", 1.0),
 ("Three times, she asked his secret.", "3 times she asked his secret.", 0.98),
 ("Three times, he lied.", "3 times he LIED.", 0.95),
 ("The fourth time... he told the truth.", "The 4th time... he told the TRUTH.", 0.9),
 ("While he slept, they cut his hair.", "While he slept, they cut his hair.", 0.95),
 ("They blinded him, and chained him in Gaza.", "They blinded him and chained him in Gaza.", 0.95),
 ("But his hair... began to grow back.", "But his hair... began to GROW back.", 0.9),
 ("At their god's feast, three thousand Philistines mocked him.", "At their god's feast, 3,000 Philistines mocked him.", 1.0),
 ("Samson touched the temple's two pillars...", "Samson touched the temple's 2 pillars...", 0.92),
 ("and pushed, with all his strength!", "and PUSHED with all his strength!", 1.05),
 ("The temple collapsed.", "The temple COLLAPSED.", 0.9),
 ("And in death, he defeated more enemies than in his whole life.", "In death, he defeated more enemies than in his whole life.", 0.95),
 ("Now you tell me:", "Now you tell me:", 0.95),
 ("what really brought him down...", "what really brought him down...", 0.95),
 ("his hair... or trusting the wrong person?", "his HAIR... or trusting the WRONG person?", 0.92),
]
OLD = [[0.00,2.85],[3.10,4.25],[4.80,7.45],[7.88,11.10],[11.50,13.15],[13.37,15.95],[16.46,17.80],[18.20,20.45],[20.80,24.40],[24.80,26.45],[26.70,30.30],[30.65,31.30],[31.70,35.10],[35.44,37.40],[37.70,39.10],[40.00,41.95],[42.56,44.90],[45.24,47.62],[47.94,50.50],[50.92,54.40],[54.54,57.40],[57.86,59.95],[60.34,61.70],[62.10,65.40],[65.80,66.70],[67.10,68.60],[68.78,71.95]]
def trim(a, sr, th=0.01):
    idx = np.where(np.abs(a) > th)[0]
    return a[max(0, idx[0]-int(.02*sr)): idx[-1]+int(.06*sr)] if len(idx) else a
out = []; caps = []; t = 0.05; sr = 24000
for i, (txt, cap, sp) in enumerate(P):
    a, sr = k.create(txt, voice=VOICE, speed=sp*1.1, lang="en-gb")
    a = trim(np.asarray(a, dtype=np.float32), sr)
    if i: t += max(0.28, min(0.9, OLD[i][0] - OLD[i-1][1]))
    caps.append([round(t, 2), round(t + len(a)/sr, 2), cap])
    out.append((t, a)); t += len(a)/sr
total = t + 0.5
buf = np.zeros(int(total*sr), dtype=np.float32)
for t0, a in out: i = int(t0*sr); buf[i:i+len(a)] += a
buf = buf / np.max(np.abs(buf)) * 0.89
sf.write("voice_en.wav", buf, sr)
json.dump({"caps": caps, "old": OLD, "total": round(total, 2)}, open("timing.json", "w"))
print(round(total, 2)); [print(c) for c in caps]
