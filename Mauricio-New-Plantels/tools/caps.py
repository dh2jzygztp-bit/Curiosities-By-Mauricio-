"""Turn tools/align.py output into a `captions:` list (1-3 word chunks, REAL word times).

  python3 tools/caps.py align.json [--big 4,7]      # --big = 1-based unit numbers shown as ONE big centred red word ('!Word')

Chunks follow the same rules as buildRicksCaps in world.js (flush at , . ! ? / 3 words / 13 chars), so every chunk is shown
exactly while its words are spoken. Paste the printed lines into the video's `captions: [ ... ]`.
"""
import json, re, sys
a = sys.argv[1:]
big = set()
if '--big' in a:
    i = a.index('--big'); big = {int(x) for x in a[i + 1].split(',')}; del a[i:i + 2]
d = json.load(open(a[0]))
for ui, u in enumerate(d['units'], 1):
    if ui in big:
        print(f"    [{u['start']:.2f}, {u['end']:.2f}, '!{u['text'].rstrip('.!?')}.'],"); continue
    cur = []
    def flush():
        global cur
        if cur:
            t = ' '.join(w['w'] for w in cur).replace("'", "\\'")
            print(f"    [{cur[0]['start']:.2f}, {cur[-1]['end']:.2f}, '{t}'],"); cur = []
    for w in u['words']:
        cur.append(w); strong = bool(re.search(r'[.!?,…]$', w['w'])); chars = len(' '.join(x['w'] for x in cur))
        if strong or len(cur) >= 3 or chars >= 13: flush()
    flush()
