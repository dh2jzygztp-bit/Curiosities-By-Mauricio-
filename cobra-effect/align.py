# Forced alignment of a known script with pocketsphinx (pip install pocketsphinx), used because the
# Whisper model download (tools/words.py) was blocked. Writes words.json in the tools/words.py format.
#   python3 align.py voice.mp3 narration.txt words.json
# forced alignment of a known script -> words.json [[start,end,word]] (words.py format)
import sys, re, json, subprocess
from pocketsphinx import Decoder
audio, txtf, out = sys.argv[1:4]
txt = open(txtf).read()
txt = re.sub(r'\[[^\]]*\]', ' ', txt).replace('"', ' ').replace('...', ' ')
toks = txt.split()
spoken = []   # (display token, [spoken words])
SPECIAL = {'1902': ['nineteen', 'oh', 'two'], '1902,': ['nineteen', 'oh', 'two']}
for t in toks:
    if t in SPECIAL: spoken.append((t, SPECIAL[t])); continue
    w = re.sub(r"[^a-z']", '', t.lower())
    if w: spoken.append((t, [w]))
flat = [w for _, ws in spoken for w in ws]
raw = subprocess.run(['ffmpeg','-v','error','-i',audio,'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
d = Decoder(samprate=16000, bestpath=False)
d.set_align_text(' '.join(flat))
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [s for s in d.seg() if not s.word.startswith('<') and not s.word.startswith('[') and s.word != '<sil>']
segs = [(re.sub(r'\(\d+\)$', '', s.word), s.start_frame/100, (s.end_frame+1)/100) for s in segs]
assert len(segs) == len(flat), (len(segs), len(flat))
res, i = [], 0
for disp, ws in spoken:
    st, en = segs[i][1], segs[i + len(ws) - 1][2]; i += len(ws)
    res.append([round(st, 3), round(en, 3), disp])
json.dump(res, open(out, 'w'))
print(len(res), 'words', res[-1][1])
for r in res: print('%.2f-%.2f %s' % tuple(r), end=' | ')
print()
