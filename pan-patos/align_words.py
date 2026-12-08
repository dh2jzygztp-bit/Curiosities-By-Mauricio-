"""Word timings for a voice take, by forced alignment of the known script (pocketsphinx).
   python3 align_words.py voice.mp3 narration_elevenlabs.txt words.json
Prints the mean per-word log-likelihood score so two takes can be compared."""
import json, re, subprocess, sys
from pocketsphinx import Decoder
src, txt, out = sys.argv[1:4]
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
text = re.sub(r'\[[^\]]*\]', ' ', open(txt).read())
words = re.findall(r"[A-Za-z']+", text)
d = Decoder(samprate=16000, loglevel='FATAL')
d.set_align_text(' '.join(w.lower() for w in words))
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [(s.word, s.start_frame/100, s.end_frame/100) for s in d.seg() if s.word not in ('<s>','</s>','<sil>','[NOISE]','[SPEECH]','<unk>') and not s.word.startswith('++')]
print('script words', len(words), 'aligned', len(segs))
res = []
for (w,a,b), orig in zip(segs, words): res.append([round(a,2), round(b,2), orig])
json.dump(res, open(out,'w'))
print('first', res[:6]); print('last', res[-4:])
