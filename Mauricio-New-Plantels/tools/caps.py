"""Turn word timings into the captions list for video.js, each word on its exact time.

Write the captions in a text file, one on-screen caption per line (1-4 words):

    What would *YOUR* life
    be like if you
    a 10-year-old|tenyearold#3 *boy*

- `*word*` shows the word in red.
- `shown|spoken` shows one thing but is timed like the spoken word.
- `#3` at the end of a token: it covers 3 transcript words (when whisper split it).

    python3 tools/caps.py ../my-video/words.json ../my-video/captions.txt > caps.json

Paste the printed list into video.js as `captions: [...]`. The script stops with
an error if the text and the transcript don't line up, so every word is checked.
"""
import argparse, json, re


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('words', help='words.json (tools/words.py)')
    ap.add_argument('captions', help='text file, one caption per line')
    a = ap.parse_args()
    W = json.load(open(a.words))
    lines = [l.strip() for l in open(a.captions, encoding='utf-8') if l.strip()]
    i, out = 0, []
    for line in lines:
        toks = []
        for tk in line.split():
            m = re.match(r'^(.*?)#(\d+)$', tk)
            tk, n = (m.group(1), int(m.group(2))) if m else (tk, 1)
            if i + n > len(W):
                raise SystemExit(f'the text has more words than the transcript (at "{tk}" in: {line})')
            toks.append((tk, W[i][0], W[i + n - 1][1])); i += n
        out.append([round(toks[0][1], 2), round(toks[-1][2], 2), ' '.join(f'{t}@{s:.2f}' for t, s, _ in toks)])
    if i != len(W):
        raise SystemExit(f'the transcript has {len(W) - i} words left over after the text: {" ".join(w[2] for w in W[i:i + 8])}')
    print('[\n' + ',\n'.join('  ' + json.dumps(c) for c in out) + '\n]')


if __name__ == '__main__':
    main()
