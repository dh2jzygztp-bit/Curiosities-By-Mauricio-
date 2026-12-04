"""tools/words.json (faster-whisper word timestamps) -> caps.js: reel captions, 1–2 words, keyword colours.
Also writes words.js (window.WORDS) so shots can be anchored to words. Usage: python3 tools/caps.py"""
import json, re
W = json.load(open('tools/words.json'))
# whisper sometimes returns zero-length words right after a pause: give them a believable start
for i, w in enumerate(W):
    if w[1] - w[0] < .08:
        prev = W[i-1][1] if i else 0
        w[0] = round(max(prev + .05, w[0] - .3), 3)
YEL = {'why','air','600','day','newborns','drink','inside','throat','tunnel','splits','lungs','stomach','second','machine',
       'soft','palate','nose','voice','box','epiglottis','trap','door','snorkel','milk','neck','talk','safety','subscribe','deeper','swallow','high'}
RED = {'choke','breathing','never','cuts','away'}
PAIRS = {('soft','palate'),('voice','box'),('trap','door'),('600','times')}
key = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
col = lambda w: 'r' if key(w) in RED else 'y' if key(w) in YEL else 'w'
groups, cur = [], []
for i, (s, e, w) in enumerate(W):
    cur.append([round(s, 2), round(e, 2), w, col(w)])
    nxt = W[i+1] if i + 1 < len(W) else None
    pair = nxt and (key(w), key(nxt[2])) in PAIRS
    if not pair and (len(cur) >= 2 or re.search(r'[.,?!]$', w) or (nxt and nxt[0] - e > .3) or len(w) > 8 or (nxt and len(nxt[2]) > 8)):
        groups.append(cur); cur = []
if cur: groups.append(cur)
open('caps.js', 'w').write('window.CAPS=' + json.dumps(groups) + ';\nwindow.WORDS=' + json.dumps(W) + ';\n')
print(len(groups), 'caption groups')
