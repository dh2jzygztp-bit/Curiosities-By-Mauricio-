"""Word timestamps for voice.mp3 with faster-whisper -> tools/words.json  [[start, end, word], ...]"""
import json, sys, subprocess
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else 'small.en', device='cpu', compute_type='int8')
raw = subprocess.run(['ffmpeg','-v','error','-i','voice.mp3','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True).stdout
audio = np.frombuffer(raw, np.float32)
segs, _ = m.transcribe(audio, word_timestamps=True, beam_size=5, vad_filter=False)
W = []
for s in segs:
    for w in s.words:
        W.append([round(w.start, 3), round(w.end, 3), w.word.strip()])
json.dump(W, open('tools/words.json', 'w'))
print(len(W), 'words; last ends', W[-1][1])
print(' '.join(w[2] for w in W))
