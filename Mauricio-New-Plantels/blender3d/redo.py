#!/usr/bin/env python3
"""Draws some pictures of a finished shot again and swaps them once they are all there (if it stops halfway, nothing has changed).

    python3 redo.py ../../scab-glue/scene.py ../../scab-glue/frames "stop 0-26" "stop 27-53" pull [--jobs 4] [--size 1080x1920] [--fps 60] [--old FOLDER]

"stop 0-26" = pictures 0 to 26 of that shot; a name alone = the whole shot. A long shot cut into pieces is ready sooner: each piece warms up on ten
pictures that it does not keep, so the light joins with the rest. --old: where the pictures that are taken out go (without it they are deleted).
"""
import sys, os, subprocess, shutil, tempfile
from concurrent.futures import ThreadPoolExecutor
a = sys.argv[1:]; opt = lambda k, d: a[a.index(k)+1] if k in a else d; pos = [x for i, x in enumerate(a) if not x.startswith('--') and not (i and a[i-1].startswith('--'))]
scene, out = map(os.path.abspath, pos[:2]); fps = int(opt('--fps', '60')); old = opt('--old', ''); env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1', FAST_THREADS='1')
N = {q[0]: int(q[-1]) for q in (l.split() for l in subprocess.run([sys.executable, scene, '--list', '--fps', str(fps), '--look'], capture_output=True, text=True, env=env, check=True).stdout.splitlines()) if len(q) == 5 and q[3] == 's'}
if old: os.makedirs(old, exist_ok=True)
def run(p):
    s, _, r = p.partition(' '); i, j = map(int, r.split('-')) if r else (0, N[s]-1); D = tempfile.mkdtemp(prefix='redo-'); P = ['%s_%04d.jpg' % (s, k) for k in range(i, j+1)]
    q = subprocess.run([sys.executable, scene, s, D, '--fast', '--fps', str(fps), '--size', opt('--size', '1080x1920'), '--spp', '1', '--threads', '1', '--only', '%.5f,%.5f' % (max(0, i/fps-1e-4), j/fps+1e-4)], capture_output=True, text=True, env=env); miss = [f for f in P if not os.path.exists(os.path.join(D, f))]
    if miss: print('ERROR %s: %d pictures missing (%s)' % (p, len(miss), ' | '.join((q.stdout+q.stderr).strip().splitlines()[-2:])), flush=True)
    else:
        for f in P:
            if old and os.path.exists(os.path.join(out, f)): shutil.move(os.path.join(out, f), os.path.join(old, f))
            shutil.move(os.path.join(D, f), os.path.join(out, f))
        print('swapped %s %d-%d' % (s, i, j), flush=True)
    shutil.rmtree(D, ignore_errors=True)
with ThreadPoolExecutor(int(opt('--jobs', '4'))) as X: list(X.map(run, pos[2:]))
