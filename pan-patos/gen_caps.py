"""Builds src/caps.js (caption chunks with real timings) from words.json + the narration text. Red words = HOT."""
import json, re
w = json.load(open('words.json'))
txt = re.sub(r'\[[^\]]*\]', '', open('narration_elevenlabs.txt').read()).split()
HOT = {'bread','wrong','hundreds','fly','junk','nutrition','twisted','angel','rots','algae','soup','rats','trash','weirdest','candy','peas','oats','corn','keep','sandwich','green'}
chunks, cur = [], []
for (a, b, _), tk in zip(w, txt):
    cur.append((a, b, tk))
    if re.search(r'[.,?!:;]$', tk) or len(cur) >= 4: chunks.append(cur); cur = []
if cur: chunks.append(cur)
out = []
for i, ch in enumerate(chunks):
    st, en = ch[0][0], ch[-1][1]
    words = [('*%s*' % tk) if re.sub(r'[^a-z]', '', tk.lower()) in HOT else tk for _, _, tk in ch]
    out.append([round(st, 2), round(en + .12, 2), ' '.join(words)])
open('src/caps.js', 'w').write('const CAPS_LIST = ' + json.dumps(out) + ';\n')
print(len(out), 'caption chunks')
