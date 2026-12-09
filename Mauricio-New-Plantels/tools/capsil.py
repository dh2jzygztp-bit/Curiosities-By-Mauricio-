"""Shorten the long silences at the start of a voiceover (the "ESTILO GOLDFISH" silence caps).

  python3 tools/capsil.py st.wav capped.wav [--until 8] [--keep 0.25] [--db -40] [--min 0.2]

Every silence (quieter than --db for at least --min seconds) that starts before --until seconds and is
longer than --keep is cut down to --keep: the middle of the silence is removed, with 12 ms crossfades,
so the breath before and after each phrase stays. Later silences are left alone. Prints each cut and
the new length. Output: mono 16-bit WAV at the input's rate (encode it to MP3 afterwards).
"""
import argparse, re, subprocess, wave
import numpy as np

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('out')
    ap.add_argument('--until', type=float, default=8.0); ap.add_argument('--keep', type=float, default=0.25)
    ap.add_argument('--db', type=float, default=-40.0); ap.add_argument('--min', type=float, default=0.2)
    ap.add_argument('--sr', type=int, default=44100)
    a = ap.parse_args()
    log = subprocess.run(['ffmpeg', '-v', 'info', '-i', a.src, '-af', f'silencedetect=noise={a.db}dB:d={a.min}', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', a.src, '-f', 'f32le', '-ac', '1', '-ar', str(a.sr), '-'],
                                     capture_output=True).stdout, dtype=np.float32).astype(np.float64)
    cuts = [(s + a.keep/2, e - a.keep/2) for s, e in zip(starts, ends) if s < a.until and e - s > a.keep]
    xf = int(.012*a.sr); segs = []; pos = 0
    for c0, c1 in cuts:
        segs.append(x[pos:int(c0*a.sr) + xf]); pos = int(c1*a.sr)
    segs.append(x[pos:])
    y = segs[0]
    for seg in segs[1:]:
        r = np.linspace(0, 1, xf); y = np.concatenate([y[:-xf], y[-xf:]*(1 - r) + seg[:xf]*r, seg[xf:]])
    w = wave.open(a.out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sr)
    w.writeframes((np.clip(y, -1, 1)*32767).astype(np.int16).tobytes()); w.close()
    for c0, c1 in cuts: print(f'cut {c0:.3f}-{c1:.3f} s ({c1 - c0:.3f} s)')
    print(f'removed {sum(c1 - c0 for c0, c1 in cuts):.3f} s; {len(x)/a.sr:.3f} s -> {len(y)/a.sr:.3f} s')

if __name__ == '__main__':
    main()
