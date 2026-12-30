#!/usr/bin/env python3
"""Renders the shots of a scene file (one like haircut-ears/scene.py), several at a time. If it stops, run it again: the pictures that are already there are skipped.

    python3 render.py ../../haircut-ears/scene.py FRAMES [SHOT …] --fast [--size 1080x1920] [--fps 60] [--jobs 4]      the final pictures, with our own renderer (fast.py)
    python3 render.py ../../haircut-ears/scene.py FRAMES [SHOT …] [--jobs 4] [--size 720x1280] [--spp 8] [--chunk 12]      Cycles, 15 pictures a second

The scene file has to understand:  --list  (one line per shot: name, start, seconds, "s", pictures)  and  SHOT OUT --size --spp --threads --part i/n
--fast: a whole shot in one process, in order (each picture remembers the light of the one before), the longest shots first. Cycles: --chunk = about how many pictures each process makes.
Four processes of one thread are faster than one of four: building the shapes only uses one core.
"""
import sys, os, subprocess, time, glob
from concurrent.futures import ThreadPoolExecutor
a = [x for x in sys.argv[1:] if x != '--fast']; fast = '--fast' in sys.argv; opt = lambda k, d: a[a.index(k)+1] if k in a else d; pos = [x for i, x in enumerate(a) if not x.startswith('--') and not (i and a[i-1].startswith('--'))]
scene, out, only = os.path.abspath(pos[0]), os.path.abspath(pos[1]), pos[2:]; jobs, chunk = int(opt('--jobs', '4')), int(opt('--chunk', '12')); env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1', FAST_THREADS='1'); fps = opt('--fps', '60' if fast else '15')
L = [(q[0], int(q[-1])) for q in (l.split() for l in subprocess.run([sys.executable, scene, '--list', '--fps', fps, '--look'], capture_output=True, text=True, env=env, check=True).stdout.splitlines()) if len(q) == 5 and q[3] == 's']
if only: L = sorted([q for q in L if q[0] in only], key=lambda q: only.index(q[0]))
have = lambda s: len([f for f in glob.glob(os.path.join(out, s+'_*.jpg')) if '.part.' not in f]); total = sum(n for _, n in L); t0 = time.time(); first = sum(have(s) for s, _ in L); left = {}
Q = []
for s, n in L:
    if have(s) < n: k = 1 if fast else max(1, round(n/chunk)); left[s] = k; Q += [(s, i, k) for i in range(k)]
if fast: n = dict(L); Q.sort(key=lambda q: have(q[0])-n[q[0]])
def run(q):
    s, i, k = q; r = subprocess.run([sys.executable, scene, s, out, '--fps', fps, '--size', opt('--size', '1080x1920' if fast else '720x1280'), '--spp', opt('--spp', '1' if fast else '8'), *(['--fast'] if fast else []), '--threads', str(max(1, (os.cpu_count() or 4)//jobs)), '--part', '%d/%d' % (i, k)], capture_output=True, text=True, env=env); left[s] -= 1
    if r.returncode: print('ERROR %s %d/%d: %s' % (s, i, k, ' | '.join((r.stdout+r.stderr).strip().splitlines()[-3:])), flush=True)
    if not left[s]: d = sum(have(x) for x, _ in L); el = time.time()-t0; print('%-10s ready   %d of %d pictures   %.0f min, about %.0f min left' % (s, d, total, el/60, el/max(1, d-first)*(total-d)/60), flush=True)
with ThreadPoolExecutor(jobs) as X: list(X.map(run, Q))
print('done: %d of %d pictures' % (sum(have(s) for s, _ in L), total), flush=True)
