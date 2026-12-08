"""Word-level timings for a voiceover (forced alignment, offline).

    pip install pocketsphinx
    python3 tools/align.py ../my-video/voice.mp3 ../my-video/narration.txt

Prints one line per spoken word: start, end, word (seconds). [tags] like [upbeat] in the
narration are skipped. Use the start times for cuts, hits and the 4th element of a
caption line: [start, end, 'text', [start of each word]].
Numbers must be written as words in the narration ("fifteen eighteen").
"""
import re, subprocess, sys
from pocketsphinx import Decoder

src, script = sys.argv[1], sys.argv[2]
txt = re.sub(r'\[[^\]]*\]', ' ', open(script).read())
words = re.findall(r"[a-z']+", txt.lower())
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
d = Decoder(samprate=16000, bestpath=False)
missing = [w for w in words if d.lookup_word(w) is None]
if missing: print('not in the dictionary (spell them differently):', missing, file=sys.stderr)
d.set_align_text(' '.join(words))
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
for s in d.seg():
    if s.word not in ('<s>', '</s>', '<sil>'): print(f"{s.start_frame / 100:6.2f} {(s.end_frame + 1) / 100:6.2f} {s.word}")
