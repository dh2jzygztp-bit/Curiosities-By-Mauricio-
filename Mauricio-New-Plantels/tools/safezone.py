#!/usr/bin/env python3
"""Check a short against the YouTube Shorts safe zone.

The Shorts player draws its own interface over the 1080x1920 video:
  - top bar              y < 190                (search, camera, menu)
  - title / channel / subscribe / music ticker    y > 1500
  - like / comment / share buttons                x > 950, y 900..1500
Captions, faces, banners and the important action have to stay out of those red zones.

Usage (run from Mauricio-New-Plantels/):
  node tools/stills.js ../VIDEO/video.js /tmp/stills            # one frame per shot (or pass seconds)
  python3 tools/safezone.py /tmp/stills /tmp/safe [--cap 1250] [--shot 8:1020 --shot 24:1330] [--only 3,15,19]

It writes /tmp/safe/safe_1.jpg ... : 8 frames per sheet, the red zones shaded, and a blue box where a
2-line caption sits (capY +- 90). Shot numbers are 1-based, in the same order as `shots:` in video.js.
Use --pairs when the stills come in start/end pairs of every shot (2 files per shot).
"""
import argparse, glob, os
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--cap', type=int, default=1250, help='default caption height (capY)')
ap.add_argument('--shot', action='append', default=[], help='N:Y, capY of shot N when it differs (repeatable)')
ap.add_argument('--only', default='', help='comma list of 1-based shots to draw')
ap.add_argument('--pairs', action='store_true', help='stills come as start/end pairs')
a = ap.parse_args()

caps = {int(k): int(v) for k, v in (s.split(':') for s in a.shot)}
only = {int(x) for x in a.only.split(',') if x}
files = sorted(glob.glob(os.path.join(a.src, 't*.jpg')))
os.makedirs(a.out, exist_ok=True)
SC = 0.36
cells = []
for n, f in enumerate(files):
    shot = n // 2 + 1 if a.pairs else n + 1
    if only and shot not in only:
        continue
    im = Image.open(f).convert('RGBA')
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    d.rectangle([0, 1500, 1080, 1920], fill=(255, 0, 0, 90))       # title / channel / scrim
    d.rectangle([950, 900, 1080, 1500], fill=(255, 0, 0, 90))      # like / comment / share
    d.rectangle([0, 0, 1080, 190], fill=(255, 0, 0, 70))           # top bar
    cy = caps.get(shot, a.cap)
    d.rectangle([60, cy - 90, 1020, cy + 90], outline=(0, 120, 255, 255), width=6)   # 2-line caption block
    im = Image.alpha_composite(im, ov).convert('RGB').resize((int(1080 * SC), int(1920 * SC)))
    ImageDraw.Draw(im).text((6, 4), f'{shot}' + (('a' if n % 2 == 0 else 'b') if a.pairs else ''), fill=(255, 255, 0))
    cells.append(im)

per = 8
for k in range(0, len(cells), per):
    grp = cells[k:k + per]; w, h = grp[0].size
    sheet = Image.new('RGB', (w * 4, h * 2), (20, 20, 20))
    for j, c in enumerate(grp):
        sheet.paste(c, ((j % 4) * w, (j // 4) * h))
    sheet.save(os.path.join(a.out, f'safe_{k // per + 1}.jpg'), quality=85)
print(len(cells), 'frames ->', a.out)
