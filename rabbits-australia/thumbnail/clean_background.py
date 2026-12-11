#!/usr/bin/env python3
"""Take the cartoon picture the character came in (original.jpg) and paint the old character out of it.

  python3 clean_background.py            ->  background_clean.png   (everything but the old character, 1080x1920)

One-off script made for THIS picture: every coordinate below was measured on original.jpg.
It needs numpy, scipy, opencv-python(-headless) and Pillow.  Steps:
  1. mask      the old character = every pixel that is not sky / cloud / grass / barn red, inside a hand-made region of
               interest (so the rabbits, the fence, the crate, the barn and the banner are never touched)
  2. fill      OpenCV inpainting (Telea) for hills and grass, a fitted colour model for the open sky, the red banner's black
               edge rebuilt from its own profile, and the crate's bottom-left corner redrawn where the old boot covered it
"""
import os
import numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ref8 = cv2.cvtColor(cv2.imread(os.path.join(HERE, 'original.jpg')), cv2.COLOR_BGR2RGB)
ref = ref8.astype(float); refi = ref8.astype(int)
R, G, B = refi[..., 0], refi[..., 1], refi[..., 2]
H, W = R.shape
yy, xx = np.mgrid[0:H, 0:W]
yb = 627 - 0.1635 * xx                 # lower edge of the red banner (its black outline ends here)

# ------------------------------------------------------------------ geometry measured on the picture
xp = 612 + 0.055 * (yy - 1480)                                    # crate: left edge of its front face
xp_fill = xp + np.clip((yy - 1615) / 25.0, 0, 1) * 3              # (+3 px where the old boot outline merged with it)
yc = 1684 + 0.4902 * (xx - 630)                                   # crate: bottom outline, centre line
yc_fill = yc - 1
window = (xx >= 626) & (xx <= 775) & (yy >= 1690) & (yy <= 1822)  # the part of the crate hidden by the old boot toe

# ------------------------------------------------------------------ 1. mask of the old character
sky = (B > 190) & (R < 165) & (G > 130) & (B > R + 55)
cloud = refi.min(-1) > 212
green = (G > R + 10) & (G > B + 18)
red = (R > 150) & (G < 100) & (B < 100)
nonbg = ~(sky | cloud | green | red)
roi = np.zeros((H, W), bool)
for x0, y0, x1, y1 in [(170, 500, 810, 1015),    # hat, head, neck
                       (15, 890, 1005, 1110),    # arms and gloves
                       (250, 990, 800, 1345),    # torso
                       (280, 1320, 665, 1655),   # legs
                       (215, 1610, 790, 1880)]:  # boots
    roi[y0:y1, x0:x1] = True
excl = yy <= yb + 1.5                                             # the banner
for x0, y0, x1, y1 in [(0, 1100, 262, 1320),     # fence
                       (205, 1170, 392, 1485),   # rabbit, middle left
                       (30, 1320, 300, 1665),    # rabbit, bottom left
                       (692, 1160, 1080, 1480),  # rabbits, right
                       (1000, 880, 1080, 1110)]: # barn
    excl[y0:y1, x0:x1] = True
excl |= (xx >= xp) & (yy >= 1440) & (yy < 1692) & (xx >= 612)     # the crate face (its left outline stays)
excl |= (xx >= 626) & (yy >= 1692) & ~window
cand = nonbg & roi & ~excl
cand &= ~((np.abs(R - G) < 10) & (np.abs(G - B) < 10) & (R > 70) & (R < 200))                      # grey rabbit fur
cand &= ~(window & (R > 132) & (R < 190) & (G > 84) & (G < 128) & (B > 38) & (B < 90) & (R - B > 60))  # crate planks
cand &= ~((xx >= 895) & (yy < 1000) & (refi.max(-1) >= 48))       # barn: only the pure-black glove counts
cand = cv2.morphologyEx(cand.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
lab, n = ndi.label(cand, structure=np.ones((3, 3)))
keep = set()
for x, y in [(490, 790), (500, 1150), (330, 1740), (600, 1700), (120, 1010), (900, 1000), (440, 1450), (570, 1520)]:
    sub = lab[max(0, y - 12):y + 13, max(0, x - 12):x + 13]
    keep |= set(np.unique(sub[sub > 0]).tolist())
mask = ndi.binary_fill_holes(np.isin(lab, list(keep)))
hole = cv2.dilate(mask.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
protect = ((xx >= xp_fill) & (yy >= 1440) & (yy < 1692) & (xx >= 612)) | ((xx >= 626) & (yy >= 1692) & (yy <= yc_fill + 5) & ~window)
hole &= ~protect
bandzone = (xx >= 372) & (xx <= 655) & (yy >= yb - 34) & (yy <= yb + 1.5)   # where the hat top overlapped the banner
hole |= bandzone

# ------------------------------------------------------------------ sky colour model (smooth surface fitted to clean sky pixels)
hole15 = cv2.dilate(mask.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0
pure_sky = (B > 235) & (R < 120) & (G > 160) & (G < 215) & ~hole15 & (yy > yb + 25) & (yy < 960)
pure_sky = cv2.erode(pure_sky.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
sy, sx = np.where(pure_sky)
pick = np.random.RandomState(1).choice(len(sy), 60000, replace=False)
def basis(x, y):
    X, Y = x / 1080., y / 1920.
    return np.stack([np.ones_like(X), X, Y, X * X, X * Y, Y * Y, X ** 3, Y ** 3, X * X * Y, X * Y * Y], -1)
Ab = basis(sx[pick].astype(float), sy[pick].astype(float))
coef = [np.linalg.lstsq(Ab, ref[sy[pick], sx[pick], c], rcond=None)[0] for c in range(3)]
Af = basis(xx.astype(float), yy.astype(float))
SKY = np.stack([Af @ coef[c] for c in range(3)], -1)

# ------------------------------------------------------------------ 2. fill
GR = np.array([118, 188, 66], np.uint8)
tmp = ref8.copy(); tmp[(xx >= 612) & (yy >= 1440)] = GR           # crate painted flat grass, so it does not bleed into the grass
base = cv2.inpaint(tmp, (hole | window).astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA).astype(float)
out = np.where(hole[..., None], base, ref)
# open sky behind the head and hat -> the colour model, feathered at its lower edge
Lsky = np.where(xx < 345, 922, np.where(xx < 640, 962, 925)).astype(float)
skyzone = hole & (yy < Lsky) & (yy > yb + 1) & (xx < 790)
f = np.clip((Lsky - yy) / 14.0, 0, 1)[..., None]
out = np.where(skyzone[..., None], SKY * f + base * (1 - f), out)
# banner: the black edge under the hat top, from the real profile measured on both sides of it
def profile(x0, x1):
    return np.array([np.median(np.array([ref[int(round(yb[0, x] + d)), x] for x in range(x0, x1)]), 0) for d in range(-34, 4)])
PL, PR = profile(310, 366), profile(662, 720)
w = np.clip((xx - 372) / (655 - 372.0), 0, 1)
d = yy - yb
di = np.clip(np.round(d + 34).astype(int), 0, 37)
band = PL[di] * (1 - w)[..., None] + PR[di] * w[..., None]
band = np.where((d > 1.0)[..., None], SKY, band)
out = np.where(bandzone[..., None], band, out)
# crate: bottom-left corner under the old toe (wood, then the black bottom edge; grass below it)
BLK = np.array([8, 6, 6.])
wood_col = np.zeros((W, 3))
for x in range(626, 776):
    seg = ref[1650:1690, x]
    ok = (seg[:, 0] > 135) & (seg[:, 0] < 185) & (seg[:, 1] > 85) & (seg[:, 1] < 125) & (seg[:, 2] > 40) & (seg[:, 2] < 85)
    wood_col[x] = np.median(seg[ok], 0) if ok.sum() > 5 else np.array([160, 106, 63.])
wood_col = cv2.GaussianBlur(wood_col.reshape(1, W, 3), (0, 0), 6).reshape(W, 3)
dist = yy - yc_fill
a_blk = np.clip(3.8 + 0.5 - np.abs(dist), 0, 1)
wood_a = np.clip(-dist - 3.8 + 0.5, 0, 1)
cl_a = np.clip(wood_a + a_blk, 0, 1)[..., None]
crate_layer = wood_col[xx] * wood_a[..., None] + BLK * a_blk[..., None]
out = np.where((window & (xx >= 626) & hole)[..., None], crate_layer * cl_a + out * (1 - cl_a), out)
# crate: left edge between the leg and the corner (thin outline, wood to its right, grass to its left)
xe = 619 + 0.071 * (yy - 1560)
samples = []
for y in range(1566, 1612):
    xe_y = 619 + 0.071 * (y - 1560)
    seg = ref[y, int(xe_y + 5):int(xe_y + 9)]
    ok = (seg[:, 0] > 120) & (seg[:, 0] < 190) & (seg[:, 2] < 90)
    if ok.any(): samples.append(np.median(seg[ok], 0))
EDGE_WOOD = np.median(np.array(samples), 0)
ablk = np.clip(3.6 + 0.5 - np.abs(xx - xe), 0, 1)
aw = np.clip(xx - xe - 3.6 + 0.5, 0, 1)
ea = np.clip(aw + ablk, 0, 1)[..., None]
edge_new = (EDGE_WOOD * aw[..., None] + BLK * ablk[..., None]) * ea + out * (1 - ea)
out = np.where(((yy >= 1618) & (yy <= 1692) & (xx >= 612) & (xx <= 642))[..., None], edge_new, out)
# left hill under the old arm: flat hill colour row by row (no tree-blob remnant)
HR = np.zeros((H, 3))
for y in range(985, 1150): HR[y] = np.median(ref[y, 0:40], 0)
HR = cv2.GaussianBlur(HR.reshape(H, 1, 3), (0, 0), 2.5).reshape(H, 3)
zl = hole & (xx < 345) & (yy >= 994) & (yy <= 1145)
wgt = np.clip((yy - 994) / 5.0, 0, 1)[..., None] * np.clip((345 - xx) / 25.0, 0, 1)[..., None]
out = np.where(zl[..., None], HR[yy] * wgt + out * (1 - wgt), out)

Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(os.path.join(HERE, 'background_clean.png'), optimize=True)
print('background_clean.png written;', int(hole.sum()), 'pixels repainted')
