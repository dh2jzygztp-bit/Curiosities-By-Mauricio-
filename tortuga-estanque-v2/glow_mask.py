"""Soft glow around the giant turtle of thumbnail version B (the turtle stays crisp; the glow is only OUTSIDE it).
  python3 glow_mask.py base.png silhouette.png out_glow.png [mask.png]
base.png       = render of _thumbB2_base.js
silhouette.png = render of _thumbB2sil_base.js  (identical scene/camera, but the turtle is a flat-colour silhouette and no grade/bloom)
The mask is the flat silhouette colour (the reflection under the waterline is not flat, so it is left out)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); s = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
# dominant colour of the silhouette = most frequent colour in the middle band where the turtle is
cols, cnt = np.unique(s.reshape(-1, 3), axis=0, return_counts=True)
order = np.argsort(-cnt)[:12]
cand = [tuple(cols[i]) for i in order]
# the silhouette fill is the most frequent colour that is NOT part of a large natural area: choose the one whose pixels form a compact blob in the lower half
best = None
for c in cand:
    m = (np.abs(s - np.array(c)).max(axis=2) <= 3)
    ys, xs = np.nonzero(m)
    if len(ys) < 5000: continue
    fill = len(ys) / ((ys.max() - ys.min() + 1) * (xs.max() - xs.min() + 1))
    if best is None or fill > best[0]: best = (fill, c, m)
fill, c, m = best; print('silhouette colour', c, 'fill', round(fill, 2), 'pixels', int(m.sum()))
mask = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(3))   # + the outline ring
if len(sys.argv) > 4: mask.save(sys.argv[4])
mk = np.asarray(mask).astype(float) / 255
g1 = np.asarray(mask.filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.GaussianBlur(60))).astype(float) / 255
g2 = np.asarray(mask.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(18))).astype(float) / 255
g = np.clip(g1 * 1.15 + g2 * .85, 0, 1) * (1 - np.asarray(mask.filter(ImageFilter.GaussianBlur(1.0))).astype(float) / 255)
col = np.array([255, 216, 80], float)
out = 255 - (255 - a) * (1 - g[..., None] * col / 255)                                      # screen blend
Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(sys.argv[3]); print('→', sys.argv[3])
