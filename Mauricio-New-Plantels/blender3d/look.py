#!/usr/bin/env python3
"""Two sheets to look at the shots of a scene file (like haircut-ears/scene.py) before the long render.

    python3 look.py SCENE.py OUT.png SHOT[:t1,t2,…] …  [--size 270x480] [--spp 5] [--cols 12]    three small pictures of each shot (or the seconds given), 4 shots at a time
    python3 look.py --strip FRAMES_DIR OUT.png SHOT …                                             every picture that is already in FRAMES_DIR, one after the other: to see the movement
"""
import sys, os, subprocess, glob, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
a = sys.argv[1:]; opt = lambda k, d: a[a.index(k)+1] if k in a else d; pos = [x for i, x in enumerate(a) if not x.startswith('--') and not (i and a[i-1] in ('--size', '--spp', '--cols'))]
def label(D, x, y, t): D.text((x+4, y+3), t, fill='white', stroke_width=2, stroke_fill='black')
if '--strip' in a:
    d, out, S = pos[0], pos[1], pos[2:]; W, H, C = 108, 192, 24; R = [(s, f[i:i+C], i) for s in S for f in [sorted(q for q in glob.glob('%s/%s_*.jpg' % (d, s)) if '.part.' not in q)] for i in range(0, len(f), C)]
    Z = Image.new('RGB', (W*C, H*len(R)), '#222'); D = ImageDraw.Draw(Z)
    for r, (s, f, i) in enumerate(R): [Z.paste(Image.open(x).convert('RGB').resize((W, H), Image.LANCZOS), (c*W, r*H)) for c, x in enumerate(f)]; label(D, 0, r*H, '%s %d' % (s, i))
    Z.save(out); sys.exit()
scene, out, S = os.path.abspath(pos[0]), pos[1], pos[2:]; W, H = map(int, opt('--size', '270x480').split('x')); C = int(opt('--cols', '12')); env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1'); tmp = tempfile.mkdtemp()
L = {q[0]: (float(q[2]), int(q[-1])) for q in (l.split() for l in subprocess.run([sys.executable, scene, '--list'], capture_output=True, text=True, env=env, check=True).stdout.splitlines()) if len(q) == 5 and q[3] == 's'}
J = [(n, [float(x) for x in t.split(',')] if t else [0, L[n][0]*.5, L[n][0]*.93]) for n, _, t in (s.partition(':') for s in S)]
def run(j):
    n, T = j; d = os.path.join(tmp, n); r = subprocess.run([sys.executable, scene, n, d, '--size', '%dx%d' % (W, H), '--spp', opt('--spp', '5'), '--threads', '1', '--at', ','.join('%.3f' % x for x in T)], capture_output=True, text=True, env=env)
    if r.returncode: print('ERROR %s: %s' % (n, ' | '.join((r.stdout+r.stderr).strip().splitlines()[-3:])))
    f = sorted(glob.glob(d+'/*.jpg')); return [(n, x) for x in f]
with ThreadPoolExecutor(4) as X: P = [q for r in X.map(run, J) for q in r]
Z = Image.new('RGB', (W*min(C, len(P)), H*-(-len(P)//C))); D = ImageDraw.Draw(Z)
for i, (n, f) in enumerate(P): Z.paste(Image.open(f), (i % C*W, i//C*H)); label(D, i % C*W, i//C*H, '%s %d' % (n, int(f[-8:-4])))
Z.save(out); print(out, Z.size)
