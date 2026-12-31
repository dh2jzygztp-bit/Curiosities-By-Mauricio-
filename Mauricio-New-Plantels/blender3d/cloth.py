"""cloth.py: a sheet that falls, folds and gets pulled like a real one (small-step position based dynamics on a grid, numpy only). About 3 s of computing per second of video for 70 × 70 points; the result is kept on disk.

    P = sim('hook', X0, pins, hits, T=3.4)          frames × n × m × 3
        X0      n × m × 3, where the sheet starts (its lengths are those of X0, or of rest=…)
        pins(t) list of (indices i, indices j, positions k × 3): points that are held (a fist, glue); those points go exactly there
        hits(t) list of things it cannot go through: ('floor', z) · ('capsule', a, b, r) · ('ball', c, r) · ('box', lo, hi) (only its top and sides)
        settle  seconds that it falls before the first picture: pins and hits are asked for t < 0 then
    v, f = cloth(P[k], th=.03, up=3)                the picture k as a closed piece `th` thick, with up² times more points → put(name, v, f, m, ink=.018, col=…)
    uv = cloth_uv(n, m, up)                         where each of those points is on the sheet (0…1, 0…1): for its stripes
"""
from b3 import *
import hashlib
CACHE = os.environ.get('B3_CACHE', '/tmp/b3-cache')
def _groups(n, m):   # pairs of points joined by a thread, in groups in which no point appears twice
    I = np.arange(n*m).reshape(n, m); G = []
    def two(a, b, axis, step, kind):
        s = np.arange(a.shape[axis])//step % 2
        for k in (0, 1): q = np.take(a, np.flatnonzero(s == k), axis).ravel(), np.take(b, np.flatnonzero(s == k), axis).ravel(); G.append((*q, kind)) if len(q[0]) else None
    two(I[:-1], I[1:], 0, 1, 0); two(I[:, :-1], I[:, 1:], 1, 1, 0); two(I[:-1, :-1], I[1:, 1:], 0, 1, 1); two(I[:-1, 1:], I[1:, :-1], 0, 1, 1); two(I[:-2], I[2:], 0, 2, 2); two(I[:, :-2], I[:, 2:], 1, 2, 2); return G
def sim(name, X0, pins=lambda t: [], hits=lambda t: [], T=1., fps=60, sub=16, settle=.6, rest=None, g=-9.8, stiff=(1., .35, .05), drag=.6, rub=.5, th=.03, key='', slow=1., wind=None, fat=.07):
    """stiff: threads, diagonals, bending (0…1 per step). drag: air. rub: friction on what it touches. slow: gravity feels weaker (big soft cloth). fat: how far apart two layers of the sheet stay when it folds over itself (0: it can go through itself). key: anything the result depends on besides X0 (it is part of the name on disk)"""
    n, m = X0.shape[:2]; h = hashlib.md5(X0.astype('f4').tobytes()+repr((name, T, fps, sub, settle, g, stiff, drag, rub, th, key, slow, fat)).encode()+(rest.astype('f4').tobytes() if rest is not None else b'')+open(os.path.abspath(__file__), 'rb').read()).hexdigest(); f = os.path.join(CACHE, 'cloth-%s-%s.npy' % (name, h[:12])); os.makedirs(CACHE, exist_ok=True)
    if os.path.exists(f): return np.load(f)
    x = X0.reshape(-1, 3).astype('f8').copy(); r = (X0 if rest is None else rest).reshape(-1, 3).astype('f8'); v = np.zeros_like(x); G = [(a, b, np.linalg.norm(r[a]-r[b], axis=1), stiff[k]) for a, b, k in _groups(n, m)]; dt = 1/fps/sub; out = []; F = round(T*fps)+1; S = round(settle*fps); id_ = lambda i, j: np.asarray(i)*m+np.asarray(j)
    pair = None; tick = 0
    for k in range(-S, F):
        for s in range(sub):
            t = (k-1+(s+1)/sub)/fps; held = pins(t); C = hits(t); v[:, 2] += g*slow*dt; v *= math.exp(-drag*dt)
            if wind is not None: v += wind(t, x)*dt
            p = x+v*dt; w = np.ones(len(x))
            for i, j, q in held: a = id_(i, j); p[a] = q; w[a] = 0.
            for a, b, L, c in G:
                d = p[a]-p[b]; l = np.sqrt((d*d).sum(1))+1e-9; wa, wb = w[a], w[b]; e = c*(l-L)/(l*np.maximum(wa+wb, 1e-9)); d *= e[:, None]; p[a] -= d*wa[:, None]; p[b] += d*wb[:, None]
            if fat: pair, tick = _apart(p, w, r, m, fat, pair, tick)
            free = w > 0
            for q in C:
                if q[0] == 'floor': o = q[1]+th-p[:, 2]; hit = (o > 0) & free; N = np.array([[0., 0, 1]]); dep = o[hit][:, None]
                elif q[0] == 'capsule':
                    a, b, R0 = np.asarray(q[1], 'f8'), np.asarray(q[2], 'f8'), q[3]+th; e = b-a; u = np.clip((p-a)@e/(e@e+1e-12), 0, 1); d = p-a-u[:, None]*e; l = np.sqrt((d*d).sum(1))+1e-9; hit = (l < R0) & free; N = d[hit]/l[hit][:, None]; dep = (R0-l[hit])[:, None]
                elif q[0] == 'ball': d = p-np.asarray(q[1], 'f8'); R0 = q[2]+th; l = np.sqrt((d*d).sum(1))+1e-9; hit = (l < R0) & free; N = d[hit]/l[hit][:, None]; dep = (R0-l[hit])[:, None]
                else:   # box
                    lo, hi = np.asarray(q[1], 'f8')-th, np.asarray(q[2], 'f8')+th; hit = (p > lo).all(1) & (p < hi).all(1) & free; y = p[hit]; o = np.stack([hi[2]-y[:, 2], hi[0]-y[:, 0], y[:, 0]-lo[0], hi[1]-y[:, 1], y[:, 1]-lo[1]], 1); c = o.argmin(1); N = np.array([(0., 0, 1), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0)])[c]; dep = o[np.arange(len(c)), c][:, None]
                if not hit.any(): continue
                p[hit] += N*dep; mv = p[hit]-x[hit]; tg = mv-N*(mv*N).sum(1, keepdims=True); p[hit] -= tg*rub
            v = (p-x)/dt; x = p
        if k >= 0: out.append(x.reshape(n, m, 3).astype('f4').copy())
    out = np.array(out); q = f+'.%d.npy' % os.getpid(); np.save(q, out); os.replace(q, f); return out
def _apart(p, w, r, m, fat, pair, tick):   # points of two layers that touch push each other away; the list of pairs that could touch is made again every four steps
    if tick % 4 == 0:
        from scipy.spatial import cKDTree
        q = cKDTree(p).query_pairs(fat*1.5, output_type='ndarray'); a, b = q[:, 0], q[:, 1]; far = (abs(a//m-b//m) > 2) | (abs(a % m-b % m) > 2); a, b = a[far], b[far]; k = (np.linalg.norm(r[a]-r[b], axis=1) > fat*1.7) & (w[a]+w[b] > 0); pair = a[k], b[k]
    a, b = pair
    if len(a):
        d = p[a]-p[b]; l = np.sqrt((d*d).sum(1))+1e-9; k = l < fat
        if k.any():
            a, b, d, l = a[k], b[k], d[k], l[k]; wa, wb = w[a], w[b]; d *= ((fat-l)/(l*np.maximum(wa+wb, 1e-9)))[:, None]; i = np.concatenate([a, b]); c = np.concatenate([d*wa[:, None], -d*wb[:, None]]); u, j = np.unique(i, return_inverse=True); n = np.bincount(j); p[u] += np.stack([np.bincount(j, c[:, o]) for o in range(3)], 1)/n[:, None]
    return pair, tick+1
def cloth_uv(n, m, up=3): a, b = np.meshgrid(np.linspace(0, 1, (n-1)*up+1), np.linspace(0, 1, (m-1)*up+1), indexing='ij'); return np.concatenate([np.stack([a, b], -1).reshape(-1, 2)]*2)
def _finer(X, up):   # a smooth surface through the same points
    if up == 1: return X
    from scipy.interpolate import CubicSpline
    for ax in (0, 1): n = X.shape[ax]; X = CubicSpline(np.arange(n), X, axis=ax)(np.linspace(0, n-1, (n-1)*up+1))
    return X
def cloth(X, th=.03, up=3, flip=False):
    X = _finer(np.asarray(X, 'f8'), up); n, m = X.shape[:2]; du, dw = np.gradient(X, axis=0), np.gradient(X, axis=1); N = np.cross(du, dw); N /= np.linalg.norm(N, axis=-1, keepdims=True)+1e-12; N = -N if flip else N; P = X.reshape(-1, 3); N = N.reshape(-1, 3); I = np.arange(n*m).reshape(n, m); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); q = q[:, ::-1] if flip else q
    e = np.concatenate([I[0], I[1:, -1], I[-1, -2::-1], I[-2:0:-1, 0]]); k = np.roll(e, -1); s = np.stack([e, k, k+n*m, e+n*m], 1); s = s[:, ::-1] if flip else s; return np.concatenate([P+N*th/2, P-N*th/2]), [q, q[:, ::-1]+n*m, s]
