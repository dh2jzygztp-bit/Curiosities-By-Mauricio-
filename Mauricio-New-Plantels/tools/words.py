"""Word-by-word timings of a voiceover, for captions that land on the exact word.

    pip install faster-whisper
    python3 tools/words.py ../my-video/voice.mp3 ../my-video/words.json [--model small.en]

Writes [[start, end, "word"], ...] in seconds. Feed it to tools/caps.py, and to
tools/tighten.py if you want to shorten the pauses first (then run this again on
the tightened voice, because every time after a cut moves).
"""
import argparse, json, subprocess
import numpy as np


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('audio')
    ap.add_argument('out', help='words.json to write')
    ap.add_argument('--model', default='small.en', help='faster-whisper model (small.en is accurate enough and runs on CPU)')
    a = ap.parse_args()
    from faster_whisper import WhisperModel
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.audio, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32)
    model = WhisperModel(a.model, device='cpu', compute_type='int8')
    segs, _ = model.transcribe(audio, word_timestamps=True, beam_size=5, vad_filter=False)
    words = [[round(w.start, 3), round(w.end, 3), w.word.strip()] for s in segs for w in s.words]
    json.dump(words, open(a.out, 'w'))
    print(f'{len(words)} words, {words[-1][1] if words else 0:.2f} s -> {a.out}')
    print(' '.join(w[2] for w in words))


if __name__ == '__main__':
    main()
