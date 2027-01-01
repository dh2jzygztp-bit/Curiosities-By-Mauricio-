"""stage.py: what the scene file of every 3D Short shares: shapes, little ball characters with all the faces, movement curves, the times of the spoken words, the zoom, grips and the command line. scab-glue/ is the example (haircut-ears/ was made before this file and has its own copy).

    from stage import *
    words(HERE, 28)                        reads words.json of that folder; it must have 28 sentences
    at(5, 'perfect')                       the second of the shot in which sentence 5 says "perfect" (on(…): the second of the video; off, end: when the word ends; T0(n): when sentence n starts)
    def NAME_make(): …; return G           builds everything
    def NAME(G, t): …                      puts it in its place for second t of the shot; the last thing is camera(…) and zoom(…)
    run([(name, second it starts, NAME_make, NAME), …], total, lights, here=HERE)      the command line

    python3 scene.py SHOT OUT_DIR --fast --size 1080x1920 --fps 60      our own renderer (fast.py): the final pictures, a whole shot in order
    python3 scene.py SHOT OUT_DIR [--size 720x1280] [--spp 8] [--fps 15] [--part 0/2] [--threads 2] [--at 0,1.2]      Cycles
    (--only 1.2,1.6 in either: that piece of the shot)
    python3 scene.py --list [--fps 60]     the shots in order: name, start, seconds, pictures (and shots.json, for gen.js)
"""
from mau3d import *
import sys, re
ease = lambda a, b, t: float(ss(a, b, t))
C0 = lambda h: np.array(rgb(h)[:3])
def mix(a, b, k): return a*(1-k)+b*k
def turn_z(a): return np.array(Matrix.Rotation(R(a), 3, 'Z'))
def rot(x=0., y=0., z=0.): return np.array(Euler((R(x), R(y), R(z)), 'XYZ').to_matrix())
def frame(d, up=(0, 0, 1)):   # columns x, y, z of a piece whose +z looks to d
    z = n1(np.asarray(d, 'f8')); x = np.cross(np.asarray(up, 'f8'), z); x = n1(x) if np.linalg.norm(x) > 1e-3 else A(1, 0, 0); return np.stack([x, np.cross(z, x), z], 1)
def place(o, p, B=None, k=1.):
    M = Matrix((np.eye(3) if B is None else np.asarray(B)).tolist()).to_4x4(); M.translation = V(p); k = (k,)*3 if np.isscalar(k) else k; o.rotation_mode = 'QUATERNION'; o.matrix_local = M@Matrix.Diagonal((*k, 1)); return o
def lathe(P, seg=40):   # P: rows (radius, z) from bottom to top → around the z axis
    a = np.arange(seg)*2*math.pi/seg; return loft([np.stack([r*np.cos(a), r*np.sin(a), np.full(seg, z)], 1) for r, z in P])
def box(sx, sy, sz, e=6, k=.05, n=1, seg=40):   # k: how much its edges are cut; n: in how many steps (1: one flat cut, 6: round)
    a = np.linspace(0, math.pi/2, n+1); q = [(k*(1-math.sin(w)), k*(1-math.cos(w))) for w in a]; return loft([sq(sx-i, sy-i, -sz+j, e, seg) for i, j in q]+[sq(sx-i, sy-i, sz-j, e, seg) for i, j in q[::-1]])
def corners(P, r=.07, n=6):   # the same profile (for lathe) with round corners
    P = [A(*q) for q in P]; Q = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]): u, w = a-b, c-b; u, w = u*min(.45, r/np.linalg.norm(u)), w*min(.45, r/np.linalg.norm(w)); Q += [b+u*(1-k)**2+w*k*k for k in np.linspace(0, 1, n)]
    return Q+[P[-1]]
def drops(name, P, r, m=None, ink=.010, seg=(22, 14)):   # many small drops: rows (x, y, z), radii (one or three per drop)
    v0, f0 = ball((0, 0, 0), 1, *seg); G = [(v0*np.asarray(q)+np.asarray(p), f0) for p, q in zip(P, r)]; return put(name, *join(*G), m or mat('water', '#66C2FF', .08, .7, coat=1), None, ink=ink)
def text(name, s, p, size, rot=(90, 0, 0), par=None, m=None, extrude=.012):
    o = bpy.data.objects.get(name)
    if o is None: c = bpy.data.curves.new(name, 'FONT'); c.font = bpy.data.fonts.load(FONT); c.extrude = extrude; c.align_x = c.align_y = 'CENTER'; o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.parent = par; c.materials.append(m or flat('ink1', INK))
    o.data.body = s; o.data.size = size; o.location = p; o.rotation_mode = 'XYZ'; o.rotation_euler = [R(k) for k in rot]; return o

# ---------------------------------------------------------------- a ball with arms, legs and every face of faces.js
class Blob:
    def __init__(self, n, skin, limb=None, blush='#E2762A', brow='#4A1A10', par=None, limbs=True, rough=.30, coat=.45, foot=None, arm=.085, leg=.09):
        """skin: its colour; limb: that of its arms and legs; foot: that of its feet (socks)"""
        m = self.m = Mau(n, body=False, skin=skin, blush=blush, hair=skin, brow=brow, badge=False); m.haircut('bald', 0); self.n = n; self.limbs = limbs; self.ra, self.rl = arm, leg
        for s in (-1, 1): show(bpy.data.objects[n+'.ear%d' % s], False)
        k = m.skin.node_tree.nodes['Principled BSDF'].inputs; k['Roughness'].default_value = rough; k['Coat Weight'].default_value = coat; self.limb = mat(n+'.limb', limb or skin, rough, .4, coat=coat); self.footm = mat(n+'.footm', foot, .7, .2, sheen=.3) if foot else self.limb; self.body = mat(n+'.body', skin, rough, .4, coat=coat)
        if par: m.root.parent = par
    def add(self, name, v, f, m=None, joint=None, ink=.026, **k):   # a piece that goes with it (head coordinates: a ball of radius 1). joint = (r0, r1): no outline nearer to the middle than r0 (where it comes out of the ball the outline would draw a hair)
        return put(self.n+'.'+name, v, f, m or self.body, self.m.H, ink=list(ink*ss(*joint, np.linalg.norm(v, axis=1))) if joint else ink, **k)
    def at(self, p, s=1., rot=(0, 0, 0), sq=(1, 1, 1), arms=None, legs=None, limbs=True, ground=None, **face):
        """p = middle of the ball, s = its size (radius 1.13·s), rot = degrees around x, y, z (or a 3×3 matrix: see facing), sq = squash along x, y, z. arms / legs: end points (left, right) in units of the ball; ground(x, y) → (height, slope): the feet follow a floor that is not flat; face: expr, look, talk… (Mau.pose)"""
        m, n = self.m, self.n; limbs = limbs and self.limbs; face['face'] = {**dict(dread=0, tint=None), **(face.get('face') or {})}; m.pose(**face); m.root.matrix_local = Matrix.Translation(V(p))@(Matrix(np.asarray(rot).tolist()) if np.ndim(rot) == 2 else Euler([R(k) for k in rot], 'XYZ').to_matrix()).to_4x4()@Matrix.Diagonal((sq[0]*s, sq[1]*s, sq[2]*s, 1))@Matrix.Translation((0, 0, -3.95-1.13))
        for k in ('arm0', 'arm1', 'hand0', 'hand1', 'leg0', 'leg1', 'foot0', 'foot1'):
            o = bpy.data.objects.get(n+'.'+k)
            if o: show(o, limbs and (legs != 0 or k[:3] not in ('leg', 'foo')))
        if not limbs: return self
        arms = arms or ((-1.42, -.15, -.42), (1.42, -.15, -.42)); lean = [0, 0]; ra, rl = self.ra, self.rl
        for i, (sd, q) in enumerate(zip((-1, 1), arms)):
            a = A(sd*.93, -.12, -.22); q = np.asarray(q, 'f8'); mid = (a+q)/2+A(sd*.10, .04, -.16); put(n+'.arm%d' % i, *tube(cr([a, mid, q], 7), ra, 14), self.limb, m.H, ink=.022); put(n+'.hand%d' % i, *ball(q, A(.17, .15, .16)*ra/.085, 26, 18), self.limb, m.H, ink=.022)
        if legs == 0: return self   # legs=0: arms only
        legs = legs or ((-.40, -.10, -1.42), (.40, -.10, -1.42))
        if ground:
            c, d, u = math.cos(R(rot[2])), math.sin(R(rot[2])), 1.13*s; G = [ground(p[0]+u*(c*q[0]-d*q[1]), p[1]+u*(d*q[0]+c*q[1])) for q in legs]; legs = [(q[0], q[1], (g[0]-p[2])/u+.11) for q, g in zip(legs, G)]; lean = [-g[1]*c for g in G]
        for i, (sd, q) in enumerate(zip((-1, 1), legs)):
            a = A(sd*.36, 0, -.88); q = np.asarray(q, 'f8'); put(n+'.leg%d' % i, *tube(cr([a, (a+q)/2+A(sd*.03, -.05, 0), q], 6), rl, 14), self.limb, m.H, ink=.022); put(n+'.foot%d' % i, *ball(q+A(sd*.03, -.10, -.02), A(.19, .27, .12)*rl/.09, 26, 18, rot=np.array(Euler((0, R(lean[i]), 0)).to_matrix())), self.footm, m.H, ink=.022)
        return self
    def show(self, on):
        for o in self.m.root.children_recursive:
            if not on: o.hide_render = True

def facing(n, up=(0, 0, 1), roll=0.):   # 3×3 matrix for Blob.at(rot=…): its face looks to n
    y = -n1(np.asarray(n, 'f8')); x = n1(np.cross(y, np.asarray(up, 'f8'))); return np.stack([x, y, np.cross(x, y)], 1)@rot(0, roll, 0)
def hinge(p, M, q, a, axis=(0, 0, 1)):   # the piece at p with matrix M turns a degrees around the axis (its own directions) that goes through its own point q → new p, new M
    N = M@np.array(Matrix.Rotation(R(a), 3, V(axis))); return np.asarray(p, 'f8')+M@np.asarray(q, 'f8')-N@np.asarray(q, 'f8'), N

# ---------------------------------------------------------------- movement
def key(t, *K):   # value at time t from (time, value) pairs, eased
    for (a, x), (b, y) in zip(K, K[1:]):
        if t < b: return x if t <= a else lerp(np.asarray(x, 'f8'), np.asarray(y, 'f8'), ease(a, b, t)) if np.ndim(x) else lerp(x, y, ease(a, b, t))
    return K[-1][1]
def spring(t, f=3.2, d=7.): return 0. if t <= 0 else 1-math.exp(-d*t)*math.cos(2*math.pi*f*t)   # 0 → 1 with a bounce
def knock(t, f=5., d=9.): return 0. if t <= 0 else math.exp(-d*t)*math.sin(2*math.pi*f*t)   # a shake that dies away
def pulse(t, T, w=.07): return max(math.exp(-((t-q)/w)**2) for q in T)
snap = lambda t, a: spring(t-a, 2.4, 10.)   # a quick one that goes a little too far and comes back
def wink(t, *k): return float(max(min(ss(a-.045, a+.005, t), 1-ss(b-.01, b+.07, t)) for a, b in k))   # a blink: from … to; the lid falls in .05 s and rises in .08

# ---------------------------------------------------------------- when each word is said
SEN, NOW = [], [0.]
def words(here, n):   # "..." ends a sentence only when the next word has a capital letter ("and pull... Stop!")
    W = json.load(open(os.path.join(here, 'words.json'), encoding='utf8')); SEN[:] = [[]]
    for i, (a, b, x) in enumerate(W):
        SEN[-1].append((a, b, re.sub(r"[^a-z']", '', x.lower().replace('\u2019', "'"))))
        if x[-1] in '.?!' and (not x.endswith('...') or i+1 < len(W) and W[i+1][2][0].isupper()): SEN.append([])
    SEN[:] = [q for q in SEN if q]; assert len(SEN) == n, '%d sentences expected, not %d' % (n, len(SEN))
word = lambda n, x: next(q for q in SEN[n-1] if q[2] == x)
on, off, T0 = (lambda n, x: word(n, x)[0]), (lambda n, x: word(n, x)[1]), (lambda n: SEN[n-1][0][0])
at, end = (lambda n, x: on(n, x)-NOW[0]), (lambda n, x: off(n, x)-NOW[0])
cut = lambda n, x=None: round((on(n, x) if x else T0(n))-.04, 3)   # a shot starts a little before its first word

# ---------------------------------------------------------------- camera, hands, glints
def zoom(k, z, p=None, at=(.5, .43)):   # goes at the end of a pose, after camera(): k (0…1) = how much of it is done, z = how many times bigger, p = the point of the world that ends at `at` (part of the width, part of the height; the captions are at .73)
    if abs(k) < 1e-4: return
    o = bpy.context.scene.camera; L0 = o.data.lens; o.data.lens = L0*z**k
    if p is None: return
    q = o.rotation_quaternion; F, U_, X = (np.array(q@V(v)) for v in ((0, 0, -1), (0, 1, 0), (1, 0, 0))); c = np.array(o.location); p = np.asarray(p, 'f8'); d = (p-c)@F; h = 36/(L0*z)*d; end = p-X*((at[0]-.5)*h*9/16)+U_*((at[1]-.5)*h); w = (1-z**-k)/(1-1/z)   # one point of the picture stays still, as with a real lens
    o.rotation_quaternion = V(lerp(c+F*d, end, w)-c).to_track_quat('-Z', 'Y')
def creep(t, t1, main, k=.24): q = k*min(1, max(0, t/t1)); return q+(1-q)*main   # for the k of zoom(): a slow approach from the first picture up to the second t1, and then the strong zoom `main` takes over
def world_(M, p, w=1): q = np.array(M)@np.append(np.asarray(p, 'f8'), w); return q[:3] if w else n1(q[:3])
def grab(grip, up=(0, 0, 1), F=(-.15, -1, 0), sd='r', hand='fist', **k):   # a fist round a stick that points to `up` (or a thumb up)
    up, F = n1(np.asarray(up, 'f8')), n1(np.asarray(F, 'f8')); F = n1(F-up*(F@up)); N = np.cross(F, up) if sd == 'r' else np.cross(up, F); return dict(p=np.asarray(grip, 'f8')-F*.42-N*.14, hand=hand, fwd=F, palm=N, **k)
def poke(tip, F=(0, 0, -1), N=(0, -1, 0), sd='r', **k):   # a pointing finger whose tip is at `tip`: F = where it points, N = where its palm looks
    F, N = n1(np.asarray(F, 'f8')), n1(np.asarray(N, 'f8')); N = n1(N-F*(N@F)); return dict(p=np.asarray(tip, 'f8')-F*.80-np.cross(-N, F)*.153, hand='point', fwd=F, palm=N, **k)
def lip(f, k): return [[x, a[1]+(z-a[1])*k if 0 < i < len(f['bot'])-1 else z] for i, ((x, z), a) in enumerate(zip(f['bot'], f['top']))]   # the lower edge of the mouth, k of the way open
def star(name, p, s):   # a glint
    if bpy.data.objects.get(name) is None: k = np.arange(14)[:, None]/14; c = -.15; Q = (1-k)**2*A(1, 0)+2*k*(1-k)*A(c, c)+k*k*A(0, 1); q = np.concatenate([Q@np.array(m) for m in ([[1, 0], [0, 1]], [[0, 1], [-1, 0]], [[-1, 0], [0, -1]], [[0, -1], [1, 0]])]); n = len(q); put(name, np.concatenate([np.stack([q[:, 0], 0*q[:, 0], q[:, 1]], 1), [(0, 0, 0)]]), np.stack([np.arange(n), (np.arange(n)+1) % n, np.full(n, n)], 1), flat('glint', '#FFFFFF', 1.3))   # four points joined by curves
    o = bpy.data.objects[name]; o.location = p; o.scale = (max(s*.8, 1e-3),)*3; o.hide_render = s < .02
def glint(p, t, a, d=.45, s=.55, side=False): star('glint', p, s*math.sin(math.pi*clamp((t-a)/d))); bpy.data.objects['glint'].rotation_euler[2] = R(90)*side

# ---------------------------------------------------------------- the command line
def run(LIST, TOTAL, lights, extra=(), here='.'):
    S0 = {n: (s, (LIST[i+1][1] if i+1 < len(LIST) else TOTAL)-s, m, p) for i, (n, s, m, p) in enumerate(LIST)}; X0 = {n: (s, d, m, p) for n, s, d, m, p in extra}   # extra: (name, start, seconds, make, pose): pictures that are not in the video, such as the cover
    a = sys.argv[1:]; opt = lambda k, d: a[a.index(k)+1] if k in a else d; fps = float(opt('--fps', '15')); count = lambda D: math.ceil(D*fps-1e-6)
    if '--list' in a: [print('%-8s %6.2f  %4.2f s  %3d' % (n, s, D, count(D))) for n, (s, D, _, _) in S0.items()]; print('total %.2f s, %d pictures' % (TOTAL, sum(count(q[1]) for q in S0.values()))); '--look' in a or json.dump(dict(total=TOTAL, fps=fps, shots=[[n, q[0], count(q[1])] for n, q in S0.items()]), open(os.path.join(here, 'shots.json'), 'w')); sys.exit()
    name, out = a[0], a[1]; w, h = map(int, opt('--size', '720x1280').split('x')); i, n = map(int, opt('--part', '0/1').split('/')); NOW[0], D, make, pose = {**S0, **X0}[name]
    os.makedirs(out, exist_ok=True); AT = [(round(float(x)*fps), float(x)) for x in opt('--at', '').split(',') if x]; path = lambda k: os.path.join(out, '%s_%04d.jpg' % (name, k)); quick = '--fast' in a
    T = AT or [(k, k/fps) for k in range(count(D))]; O = [float(x) for x in opt('--only', '0,%f' % D).split(',')]; T = T if AT else [q for q in T if O[0]-1e-6 <= q[1] <= O[1]+1e-6]; T = T if quick else [q for q in T[i::n] if AT or not os.path.exists(path(q[0]))]
    if quick and not AT: miss = [k for k, _ in T if not os.path.exists(path(k))]; T = [(k, k/fps) for k in range(max(0, miss[0]-10), miss[-1]+1)] if miss else []; first = miss[0] if miss else 0   # it remembers the light of the pictures before: ten of them come first when it goes on with a shot
    if not T: sys.exit()
    S = reset('CYCLES', w, h, int(opt('--spp', '8'))); S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 96; S.render.threads_mode = 'FIXED'; S.render.threads = int(opt('--threads', max(1, 4//n))); G = make()
    for t in (D*.98, D*.5, D*.25, 0): pose(G, t)   # so every thing exists before the lights are told what to light
    (G.get('lit') or lights)()
    if quick: import fast; from PIL import Image; fast.setup(w, h, spp=int(opt('--spp', '1'))); fast.forget()
    for j, (k, t) in enumerate(T):
        q = time.time(); pose(G, t); f = path(k); q1 = time.time()
        if quick:
            if AT: fast.forget()
            im, r = fast.draw()
            if AT or k >= first and not os.path.exists(f): Image.fromarray(im).save(f+'.part', 'JPEG', quality=int(opt('--jpg', '97')), subsampling=0); os.replace(f+'.part', f)
        else: render(f+'.part.jpg'); os.replace(f+'.part.jpg', f)
        if not quick or j % 30 == 0: print('%s %.2f  %.1f s (pose %.1f)' % (name, t, time.time()-q, q1-q), flush=True)
