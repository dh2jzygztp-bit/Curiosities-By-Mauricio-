#!/usr/bin/env python3
"""What do the other videos on this topic say, and does our script sound like them? Free: public YouTube pages only.

    python3 tools/others.py "tick on your skin" "how to remove a tick" --script ../VIDEO/narration.txt --words tick,skin

Run it BEFORE writing the script (to see which ideas everybody repeats, and leave them out) and again once it is
written: with --script it counts the runs of 4 or more words in a row that our script shares with their titles and
descriptions. Runs of 5 or more: rewrite that sentence.

--words keeps only the titles that contain one of those words (a search always brings strangers).
--save FILE.json keeps everything it read. --load A.json,B.json compares with what was saved instead of downloading it
again: a corrected sentence is checked in a second (no topics needed). It reads titles and descriptions; it cannot hear the voices.
"""
import argparse, json, re, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from demand import WORKERS, page, parse, shorts


def tokens(s):
    return re.findall(r"[a-z0-9']+", re.sub(r'\[[^\]]*\]', ' ', s.lower().replace('’', "'")))


def runs(ours, theirs, least=4):
    """the longest runs of words that are in both, in our order"""
    pad, found, i = ' ' + ' '.join(theirs) + ' ', [], 0
    while i < len(ours):
        n = 0
        while i + n < len(ours) and ' ' + ' '.join(ours[i:i + n + 1]) + ' ' in pad:
            n += 1
        if n >= least:
            found.append(' '.join(ours[i:i + n]))
        i += max(n, 1)
    return found


def read(row):
    views, days, title, video = row
    out = {'id': video, 'views': views, 'days': round(days, 1), 'title': title, 'by': '', 'text': ''}
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', page('https://www.youtube.com/shorts/' + video))

    def walk(o):
        if isinstance(o, dict):
            d, h = o.get('descriptionBodyText'), o.get('videoDescriptionHeaderRenderer')
            if d and not out['text']:
                out['text'] = ''.join(r.get('text', '') for r in d.get('runs', [])) or d.get('simpleText', '')
            if h and not out['by']:
                out['by'] = h.get('channel', {}).get('simpleText', '')
            for x in o.values():
                walk(x)
        elif isinstance(o, list):
            for x in o:
                walk(x)
    if m:
        walk(json.loads(m[1]))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('topics', nargs='*'); ap.add_argument('--script'); ap.add_argument('--words', default='')
    ap.add_argument('--days', type=float, default=120); ap.add_argument('--top', type=int, default=30); ap.add_argument('--save')
    ap.add_argument('--load', default=''); a = ap.parse_args()
    if not a.topics and not a.load:
        ap.error('write the topics, or --load what was saved')
    keep = re.compile('|'.join(re.escape(w.strip()) for w in a.words.split(',') if w.strip()) or '.', re.I)
    with ThreadPoolExecutor(WORKERS) as ex:
        url, seen = 'https://www.youtube.com/results?search_query=', {}
        for topic, html in zip(a.topics, ex.map(page, [url + urllib.parse.quote_plus(t) for t in a.topics])):
            rows = shorts(html)
            if rows is None:
                print(f'{topic}: NO DATA (YouTube did not serve the page; try later)')
            for video, label in rows or []:
                seen.setdefault(video, (*parse(label), video))
        pick = [] if a.load else sorted((r for r in seen.values() if r[1] <= a.days and keep.search(r[2])), reverse=True)[:a.top]
        videos = list(ex.map(read, pick))
    if a.load:
        saved = {v['id']: v for f in a.load.split(',') for v in json.load(open(f.strip(), encoding='utf8'))}
        videos = sorted(saved.values(), key=lambda v: -v['views'])
    ours, shared = tokens(open(a.script, encoding='utf8').read()) if a.script else [], []
    for v in videos:
        same = runs(ours, tokens(v['title'] + ' . ' + v['text']))
        shared += [(len(s.split()), s, v['by']) for s in same]
        print(f"\n{v['views']:>11,}  {v['days']:4.0f} d  {v['by'] or '?'}  |  {v['title']}\n     {' '.join(v['text'].split())[:700] or '(no description)'}")
        for s in same:
            print(f'     SAME WORDS AS OURS: "{s}"')
    print(f"\n{len(videos)} videos, {sum(bool(v['text']) for v in videos)} with a description")
    if a.script:
        long = sorted({(n, s) for n, s, _ in shared if n >= 5}, reverse=True)
        print(f"shared runs: {len({s for n, s, _ in shared if n == 4})} of 4 words, {len(long)} of 5 or more" + (': REWRITE ' + '; '.join(f'"{s}"' for _, s in long) if long else '. OK'))
    if a.save:
        json.dump(videos, open(a.save, 'w', encoding='utf8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
