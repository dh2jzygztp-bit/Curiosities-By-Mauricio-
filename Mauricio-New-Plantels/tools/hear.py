#!/usr/bin/env python3
"""Do all the words still come through with the effects and the song on top? A transcriber listens to the finished video,
and this lists what it writes differently from the script.

    python3 tools/hear.py ../VIDEO/out/VIDEO_with_music.mp4 ../VIDEO/narration.txt

"ten" -> "10" is fine. A word that turns into another one is covered: run it on ../VIDEO/voice.mp3 as well, and if the word is
right there, lower the sound on top of it or stop the song for that word (tools/build.js --music-gaps). tools/mix.py only
measures loudness, so it can miss these: in chicken-tail/ it did not list "Zimbabwean", and the song was hiding it.
Rare names sit on the edge and can come out right or wrong with a tiny change: trust this for the everyday words, and make sure
a rare name is also written in the captions.

Needs: pip install faster-whisper (the "small" model, about 480 MB, downloads once). About 30 s for a Short.
"""
import sys, re, subprocess, difflib
import numpy as np

if len(sys.argv) != 3:
    sys.exit(__doc__)
from faster_whisper import WhisperModel

audio = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
model = WhisperModel('small', device='cpu', compute_type='int8')
segs, _ = model.transcribe(np.frombuffer(audio, np.float32), language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
heard = [w for s in segs for w in s.words]
split = lambda q: [p for p in (re.sub(r"[^a-z0-9']", '', p) for p in q.lower().replace('-', ' ').split()) if p]
# the script without its voice tags ([nervous], [whispers]...)
want = split(re.sub(r'\[[^\]]*\]', ' ', open(sys.argv[2], encoding='utf8').read()))
got = [(p, w.start) for w in heard for p in split(w.word)]
print(f'{len(want)} words in the script, {len(got)} heard')
diff = [(want[a:b], [g[0] for g in got[c:d]], got[min(c, len(got) - 1)][1]) for tag, a, b, c, d in difflib.SequenceMatcher(None, want, [g[0] for g in got], autojunk=False).get_opcodes() if tag != 'equal']
for w, g, t in diff:
    print(f"  {t:5.1f} s  {' '.join(w) or '-'}  ->  {' '.join(g) or '(nothing)'}")
if not diff:
    print('  all of them the same')
