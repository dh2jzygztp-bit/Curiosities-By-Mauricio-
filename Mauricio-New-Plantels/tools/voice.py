"""Prepare a voiceover for a Mauricio New Plantels video.

  python3 tools/voice.py videos/NAME_voice.mp3 videos/NAME_env.js

1. Writes NAME_env.js: the voice loudness per video frame (30 fps), so Mauricio's mouth
   moves with the real voice. Point the video script at it with  env: 'videos/NAME_env.js'.
2. Prints the phrases it hears (start/end seconds, split at pauses) as a ready-to-edit
   `captions:` list, so caption words land exactly on the voice.
"""
import subprocess, sys
import numpy as np

SR, FPS = 16000, 30
src, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
hop = SR // FPS
n = len(x) // hop
rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1))
ref = np.percentile(rms[rms > 1e-4], 95) if np.any(rms > 1e-4) else 1
env = np.clip(rms / ref, 0, 1) ** 0.7
env[env < 0.08] = 0
with open(out, 'w') as f:
    f.write('window.VOICE_ENV=[' + ','.join(f'{v:.2f}' for v in env) + '];\n')
print(f'wrote {out}: {n} frames, {n / FPS:.2f} s')

# phrases: speech separated by >= 0.28 s of quiet
quiet = env < 0.1
phrases, start, gap = [], None, 0
for i, q in enumerate(quiet):
    if not q:
        if start is None: start = i
        gap = 0
    elif start is not None:
        gap += 1
        if gap >= int(0.28 * FPS):
            phrases.append((start / FPS, (i - gap + 1) / FPS)); start = None; gap = 0
if start is not None: phrases.append((start / FPS, n / FPS))
print('\ncaptions: [')
for a, b in phrases:
    print(f"  [{a:.2f}, {b:.2f}, 'TEXT OF THIS PHRASE'],")
print('],')
print(f'\ntotal duration: {len(x) / SR:.2f} s  (make the shot durations add up to this)')
