#!/usr/bin/env python3
"""How much do people want a topic right now? Free: it only reads public YouTube pages, no vidIQ credits.

    python3 tools/demand.py "never give a stray cat a blanket" "tick on your skin"

For each search it lists the Shorts of the last two months and, next to each one, the LIFT: its views divided by
the usual views (median) of the channel that made it. A big channel gets millions with anything, so look at the
small ones: if several channels of our size get x5 or more, the topic is pulling, not the channel.

Caveats: it is the first page of the public search, which favours what already worked and changes a little from one
run to the next. Use it to compare topics with each other, not as a forecast. If YouTube answers with its "are you a
robot" page the script says NO DATA: stop there and try later.

THE FAIRER TEST, do this one before writing a script:

    python3 tools/demand.py --week "swallow gum" "cotton swab ear" "hold your poop"       # quick look: one topic each
    python3 tools/demand.py --week --channels "cotton swab ear" "earwax" "never clean your ears" "stop cleaning your ears"
                                                                 # ONE topic said in many ways, each Short counted once

The normal first page mostly shows winners, so a dead topic can look alive. --week asks only for the last seven days and
counts everything at least a day old, the ones that went nowhere too. Give the second form about ten wordings: with
three, the same topic swung from 7 % to 22 % on the same evening.

How to read it: the search still shows winners first, so x5 comes out at 21-31 % for every topic and tells you nothing.
What does tell topics apart is how many small channels pass 10,000 and what the middle one gets. On 29 Dec 2026:
an ear with a bug or a cotton swab in it, 34 % and about x2; holding in poop, 17 % and x2.8; a held-in fart, 10 % and
x1.5; swallowed gum, 9 % and x1.0. Take a topic near the top of that list, or another one.
"""
import json, re, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor

WORKERS = 3          # few at a time: these are somebody else's pages
RECENT = 62          # days
SMALL = 50_000       # subscribers: "a channel that could be us"
OURS = (500, 3000)   # usual views of a channel like ours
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


FILLER = set("""a an the of in on to do does did is are it its if and or with for from at by be your you my i we they he
she this that these those what why how when who which happens happen never should not dont cant wont never stop ever really
actually after before up out off into over under""".split())


def on_topic(title, topic):
    """At least half of the topic's real words are in the title (first four letters; ear and ears count as the same)."""
    root = lambda w: w[:-1] if len(w) == 4 and w.endswith('s') else w[:4]
    words = lambda t: {root(w) for w in re.findall(r"[a-z]+", t.lower().replace("'", '')) if w not in FILLER}
    want = words(topic)
    return len(want & words(title)) * 2 >= len(want)


def week(topics, lifts):
    """What really happened to everything uploaded in the last seven days. With lifts, the topics are wordings of ONE."""
    url, this_week, every = 'https://www.youtube.com/results?search_query=', '&sp=EgIIAw%253D%253D', {}
    with ThreadPoolExecutor(WORKERS) as ex:
        print(f'{"topic":52s} Shorts   median  >10,000   best')
        for topic, html in zip(topics, ex.map(page, [url + urllib.parse.quote_plus(t) + this_week for t in topics])):
            rows = shorts(html)
            if rows is None:
                print(f'{topic[:51]:52s} NO DATA (YouTube did not serve the page; try later)')
                continue
            found = sorted(((*parse(label), video) for video, label in rows), reverse=True)
            served, found = len(found), [r for r in found if 1 <= r[1] <= 8 and on_topic(r[2], topic)]
            if not found:
                print(f'{topic[:51]:52s} {0:4d}   none is a day old and on topic ({served} on the page): try other words')
                continue
            every.update({r[3]: r for r in found})
            print(f'{topic[:51]:52s} {len(found):4d} {found[len(found) // 2][0]:>9,} '
                  f'{sum(r[0] >= 10_000 for r in found):4d} of {len(found):<3d}  '
                  + ' · '.join(f'{r[0]:,}' for r in found[:4]))
        if not lifts or not every:
            return
        found = sorted(every.values(), reverse=True)
        names = list(ex.map(handle, [r[3] for r in found]))
        info = dict(ex.map(channel, dict.fromkeys(n for n in names if n)))
    print(f'\nAll of them together, {len(found)} different Shorts, each against the usual views of its own channel:')
    small = []
    for (views, days, title, _), name in zip(found, names):
        c = info.get(name)
        if c:
            if c[0] < SMALL:
                small.append((views, views / c[2], c[2]))
            print(f'  {views:>10,} {days:3.0f} d  x{views / c[2]:<6.1f} usual {c[2]:>8,}  {c[0]:>9,} subs  {title[:62]}')
    for label, group in ((f'channels under {SMALL:,} subscribers', small),
                         (f'and with {OURS[0]:,} to {OURS[1]:,} usual views, like us', [r for r in small if OURS[0] <= r[2] <= OURS[1]])):
        if group:
            over, middle = sum(r[0] >= 10_000 for r in group), sorted(r[1] for r in group)[len(group) // 2]
            print(f'-> {label}: {over} of {len(group)} over 10,000 ({100 * over / len(group):.0f} %), the middle one got x{middle:.1f}')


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
            if not recent:
                print(f'\n{topic}: no recent Shorts on that page; try other words, or --week')
                continue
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
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    if '--week' in sys.argv:
        week(args, '--channels' in sys.argv)
    else:
        main(args)
