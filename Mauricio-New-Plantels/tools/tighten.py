"""Make a voiceover faster: shorten the silences between words and speed it up.

ElevenLabs leaves long gaps between sentences. This cuts every gap down to a
target length (with 8 ms crossfades, so there are no clicks), keeps the
dramatic pauses you name a bit longer, and can speed the result up without
changing the pitch.

    python3 tools/words.py voice_raw.mp3 words_raw.json
    python3 tools/tighten.py voice_raw.mp3 words_raw.json voice.mp3 --tempo 1.07 \\
        --keep "wrong.=0.30" "nothing.=0.42" "survive.=0.70"

Then run tools/words.py on the new voice.mp3 to get its timings.
"""
import argparse, json, os, subprocess, tempfile, wave
import numpy as np

SR = 44100


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('voice')
    ap.add_argument('words', help='words.json of this voice (tools/words.py)')
    ap.add_argument('out', help='.mp3 or .wav to write')
    ap.add_argument('--keep', nargs='*', default=[], help='word=seconds: the pause after this word (lowercase, with its punctuation)')
    ap.add_argument('--sentence', type=float, default=.26, help='pause after . ? ! (s)')
    ap.add_argument('--comma', type=float, default=.14, help='pause after , ; : (s)')
    ap.add_argument('--word', type=float, default=.06, help='pause between other words (s)')
    ap.add_argument('--tempo', type=float, default=1.0, help='speed-up, pitch kept (1.07 = 7%% faster)')
    ap.add_argument('--silence-db', type=float, default=-42, help='below this level counts as silence')
    a = ap.parse_args()

    keep = {k.rsplit('=', 1)[0].lower(): float(k.rsplit('=', 1)[1]) for k in a.keep}
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', a.voice, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                                     capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)
    W = json.load(open(a.words))
    hop = int(SR * .005); n = len(x) // hop
    db = 20 * np.log10(np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1)) + 1e-9)
    quiet = db < a.silence_db

    cuts = []
    for i in range(len(W) - 1):
        end, nxt, w = W[i][1], W[i + 1][0], W[i][2].lower()
        tgt = keep.get(w, a.sentence if w[-1] in '.?!' else (a.comma if w[-1] in ',;:' else a.word))
        lo, hi = max(0, int((end - .06) * SR / hop)), min(n, int((nxt + .06) * SR / hop))
        best, run = (0, 0), None          # longest silent stretch between the two words
        for f in range(lo, hi):
            if quiet[f]:
                run = f if run is None else run
            else:
                if run is not None and f - run > best[1] - best[0]: best = (run, f)
                run = None
        if run is not None and hi - run > best[1] - best[0]: best = (run, hi)
        L = (best[1] - best[0]) * hop / SR
        if L > tgt + .03:
            mid, rem = (best[0] + best[1]) / 2 * hop, (L - tgt) * SR
            cuts.append((int(mid - rem / 2), int(mid + rem / 2)))

    fade = int(SR * .008); parts, pos = [], 0
    for s, e in cuts:
        parts.append(x[pos:s]); pos = e
    parts.append(x[pos:])
    y = parts[0]
    for seg in parts[1:]:
        r = np.linspace(0, 1, fade)
        y = np.concatenate([y[:-fade], y[-fade:] * (1 - r) + seg[:fade] * r, seg[fade:]])

    tmp = tempfile.NamedTemporaryFile(suffix='.wav', delete=False).name
    with wave.open(tmp, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    af = ['-af', f'atempo={a.tempo}'] if abs(a.tempo - 1) > 1e-3 else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, *af, *(['-b:a', '192k'] if a.out.endswith('.mp3') else []), a.out], check=True)
    os.unlink(tmp)
    print(f'{len(cuts)} gaps shortened, {sum(e - s for s, e in cuts) / SR:.2f} s removed: '
          f'{len(x) / SR:.2f} s -> {len(y) / SR / a.tempo:.2f} s (tempo {a.tempo}) -> {a.out}')


if __name__ == '__main__':
    main()
