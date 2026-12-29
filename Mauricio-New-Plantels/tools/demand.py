#!/usr/bin/env python3
"""How much do people want a topic right now? Free: it only reads public YouTube pages, no vidIQ credits.

    python3 tools/demand.py "never give a stray cat a blanket" "tick on your skin"

For each search it lists the Shorts of the last two months and, next to each one, the LIFT: its views divided by
the usual views (median) of the channel that made it. A big channel gets millions with anything, so look at the
small ones: if several channels of our size get x5 or more, the topic is pulling, not the channel.

Caveats: it is the first page of the public search, which favours what already worked and changes a little from one
run to the next. Use it to compare topics with each other, not as a forecast. If YouTube answers with its "are you a
robot" page the script says NO DATA: stop there and try later.
"""
import json, re, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor

WORKERS = 3          # few at a time: these are somebody else's pages
RECENT = 62          # days
SMALL = 50_000       # subscribers: "a channel that could be us"
UNIT = {None: 1, ' thousand': 1e3, ' million': 1e6, 'K': 1e3, 'M': 1e6}
AGE = {'minute': 1 / 1440, 'hour': 1 / 24, 'day': 1, 'week': 7, 'month': 30.4, 'year': 365}


def page(url):
    cmd = ['curl', '-s', '-m', '30', '-A', 'Mozilla/5.0', '-H', 'Accept-Language: en-US,en', url]
    return subprocess.run(cmd, capture_output=True, text=True, errors='ignore').stdout


def shorts(html):
    """[(id, 'Title, 1.2 thousand views, 3 days ago')] or None if the page has no data."""
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', html)
    if not m:
        return None
    found = {}

    def walk(o):
        if isinstance(o, dict):
            s = o.get('shortsLockupViewModel')
            if s:
                found[s.get('entityId', '')[-11:]] = s.get('accessibilityText', '')
            for x in o.values():
                walk(x)
        elif isinstance(o, list):
            for x in o:
                walk(x)
    walk(json.loads(m[1]))
    return list(found.items())


def parse(label):
    v = re.search(r', ([\d.,]+)( thousand| million)? views?\b', label)
    a = re.search(r'(\d+) (minute|hour|day|week|month|year)s? ago', label)
    views = int(float(v[1].replace(',', '')) * UNIT[v[2]]) if v else 0
    return views, int(a[1]) * AGE[a[2]] if a else 1e9, label[:v.start()] if v else label


def handle(video):
    try:
        d = json.loads(page(f'https://www.youtube.com/oembed?url=https://www.youtube.com/shorts/{video}&format=json'))
        return d['author_url'].split('@')[-1]
    except (ValueError, KeyError):
        return None


def channel(name):
    html = page(f'https://www.youtube.com/@{urllib.parse.quote(name)}/shorts')
    rows = shorts(html)
    if not rows:
        return name, None
    views = sorted(parse(label)[0] for _, label in rows)
    s = re.search(r'"accessibilityLabel":"([\d.,]+)( thousand| million|K|M)? subscribers', html)
    return name, (int(float(s[1].replace(',', '')) * UNIT[s[2]]) if s else 0, len(views), max(views[len(views) // 2], 1))


def main(topics):
    with ThreadPoolExecutor(WORKERS) as ex:
        url = 'https://www.youtube.com/results?search_query='
        for topic, html in zip(topics, ex.map(page, [url + urllib.parse.quote_plus(t) for t in topics])):
            rows = shorts(html)
            if rows is None:
                print(f'\n{topic}: NO DATA (YouTube did not serve the page; try later)')
                continue
            recent = sorted(((*parse(label), video) for video, label in rows if parse(label)[1] <= RECENT), reverse=True)
            top = recent[:8]
            names = list(ex.map(handle, [r[3] for r in top]))
            info = dict(ex.map(channel, dict.fromkeys(n for n in names if n)))
            lines, small, pulled = [], 0, 0
            for (views, days, title, _), name in zip(top, names):
                c = info.get(name)
                if not c:
                    continue
                subs, count, median = c
                lift = views / median
                if subs < SMALL:
                    small += 1
                    pulled += lift >= 5 or (count <= 3 and views >= 10_000)
                lines.append(f'  {views:>12,}  {days:3.0f} d  x{lift:<7.1f} usual {median:>9,}  {subs:>10,} subs  {title[:60]}')
            over = sum(r[0] >= 20_000 for r in recent)
            print(f'\n{topic}: {len(recent)} recent Shorts, {over} over 20K; '
                  f'{pulled} of {small} small channels got at least x5')
            print('\n'.join(lines))


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
