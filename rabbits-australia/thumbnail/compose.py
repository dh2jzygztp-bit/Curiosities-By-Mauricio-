#!/usr/bin/env python3
"""background_clean.png + mauricio.png  ->  ../thumbnail.jpg   (1080x1920)
Adds a soft shadow under each shoe so Mauricio stands on the grass instead of floating over it."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
bg = Image.open(os.path.join(HERE, 'background_clean.png')).convert('RGBA')
mau = Image.open(os.path.join(HERE, 'mauricio.png')).convert('RGBA')

# the two shoes = the two clusters of opaque pixels in the lowest rows
alpha = np.asarray(mau)[..., 3]
ys, xs = np.where(alpha > 200)
ybot = ys.max()
low = xs[ys > ybot - 45]
low.sort()
cut = np.argmax(np.diff(low)) + 1                       # biggest gap between the feet
shadow = Image.new('RGBA', bg.size, (0, 0, 0, 0))
d = ImageDraw.Draw(shadow)
for part in (low[:cut], low[cut:]):
    cx, rx = (part.min() + part.max()) / 2, (part.max() - part.min()) / 2 + 20
    cy = ys[(ys > ybot - 45) & (xs >= part.min()) & (xs <= part.max())].max() - 8
    d.ellipse((cx - rx, cy - 24, cx + rx, cy + 24), fill=(24, 70, 24, 110))
shadow = shadow.filter(ImageFilter.GaussianBlur(3))

out = Image.alpha_composite(Image.alpha_composite(bg, shadow), mau).convert('RGB')
dest = os.path.normpath(os.path.join(HERE, '..', 'thumbnail.jpg'))
out.save(dest, quality=95, subsampling=0)
print('wrote', dest)
