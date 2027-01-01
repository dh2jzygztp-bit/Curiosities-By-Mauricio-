# mau3d.py — Mauricio in 3D for Blender. The faces come from ../faces.js (the same table the drawn Mauricio uses).
#   m = Mau()                                   builds him (feet at z = 0, head centre at z = 4.95, looking at -y)
#   m.pose(expr='scream', look=(0, 0), blink=0, talk=0, turn=0, nod=0, tilt=0, …)      changes him; call it before every frame
from b3 import *
import json, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); R = math.radians
def load_faces():
    s = open(os.path.join(HERE, '..', 'faces.js'), encoding='utf8').read(); i = s.index('FACES = {')+8; return json.loads(s[i:s.rindex('}')+1])
FACES = load_faces()
SHUT = ('arc', 'sleep', 'squeeze', 'x', 'line')
DEF = dict(eyes=['open', 'open'], ring=[1, 1], up=[.1, .1], upt=[0, 0], lo=[0, 0], pup=1, look=[0, 0], brow=[[0, .03, 0], [0, .03, 0]], jaw=0, cheek=[0, 0], blush=.55, teeth=0, low=0, tongue=0)
SKIN, SKIN2, INK, HAIR, HAIRL, MOUTH, MOUTHD, TONGUE = '#FBF6F2', '#F2A79C', '#1A1014', '#2C1A11', '#6B4327', '#8C2430', '#3A0A12', '#EE7F7C'
n1 = lambda v: v/(np.linalg.norm(v)+1e-12)
FONT = os.path.join(HERE, '..', 'fonts', 'Baloo2-ExtraBold.ttf')
CACHE = os.environ.get('B3_CACHE', '/tmp/b3-cache')
def cached(key, make):   # soft shapes take seconds to build: keep them on disk
    import inspect
    os.makedirs(CACHE, exist_ok=True); p = os.path.join(CACHE, hashlib.md5((key+inspect.getsource(make)+(inspect.getsource(quiff)+inspect.getsource(cap) if 'quiff' in key else '')+(inspect.getsource(hand)+inspect.getsource(finger)+repr((HANDS, FING)) if 'hand' in key else '')).encode()).hexdigest()+'.npz')
    if os.path.exists(p): z = np.load(p); return z['v'], z['f']
    v, f = make(); q = p+'.%d.npz' % os.getpid(); np.savez(q, v=v, f=f); os.replace(q, p); return v, f   # written apart: four processes may ask for it at once

# ---------------------------------------------------------------- hair and ears
def quiff(cut=None, loose=0):   # one big wave to the right, like in the drawings, made of thick locks. cut = (x0, x1, yc): shaved where x < x0, and where x0 < x < x1 up to depth yc. loose = the piece that falls off: hollow under like a wig, and round where it was cut (.2 = how round)
    L = [[(-.86, -.34, .60, .17), (-.58, -.64, .93, .24), (.0, -.74, 1.14, .30), (.58, -.64, 1.25, .27), (1.05, -.50, 1.20, .16), (1.31, -.43, 1.02, .06), (1.36, -.42, .88, .015)],
         [(-.93, -.18, .50, .16), (-.72, -.40, .88, .28), (-.18, -.45, 1.18, .33), (.42, -.36, 1.33, .29), (.86, -.24, 1.46, .17), (1.12, -.18, 1.55, .07), (1.26, -.14, 1.64, .015)],
         [(-.80, .25, .62, .24), (-.42, .10, 1.06, .32), (.12, .05, 1.26, .33), (.58, .10, 1.20, .25), (.84, .18, .98, .14)],
         [(-.46, -.76, .74, .06), (-.10, -.84, .87, .12), (.30, -.80, .96, .12), (.62, -.68, 1.0, .06)],
         [(-.98, .05, .30, .12), (-.98, -.10, .10, .10), (-.94, -.20, -.12, .02)], [(.72, -.52, .72, .16), (.92, -.32, .46, .13), (.98, -.20, .16, .08), (.95, -.20, -.10, .02)],
         [(-.55, .75, .55, .26), (-.62, .92, .10, .22), (-.50, .98, -.30, .10), (-.46, 1.02, -.52, .02)], [(.0, .85, .55, .28), (.0, 1.04, .05, .24), (.02, 1.02, -.38, .12), (.04, 1.04, -.62, .02)], [(.55, .75, .55, .26), (.64, .92, .10, .22), (.52, .98, -.32, .10), (.5, 1.02, -.55, .02)]]
    g = cap(L)
    if cut: x0, x1, yc = cut; f0 = g; g = lambda P: smax(f0(P), -np.minimum(P[..., 0]-x0, np.maximum(np.maximum(x0-.02-P[..., 0], P[..., 0]-x1), P[..., 1]-yc)), loose or .035)
    if loose: f1 = g; g = lambda P: smax(f1(P), .78-np.sqrt((P*P).sum(-1)), .08)
    return field(g, (-1.35, -1.35, -.85), (1.6, 1.4, 1.85), .03, 2)
def spikes():   # the same hair standing on end
    L = []
    for az, el, ln, w, bend in ((-78, 40, .50, .20, -.10), (-52, 56, .72, .24, -.12), (-22, 62, .88, .25, -.05), (12, 64, .98, .26, .06), (44, 58, .84, .25, .14), (74, 42, .56, .21, .10), (-100, 62, .72, .24, -.12), (-20, 86, 1.0, .27, .02), (98, 62, .76, .25, .14), (150, 58, .84, .27, .05), (-150, 58, .80, .27, -.05), (120, 26, .5, .22, .05), (-120, 26, .5, .22, -.05), (180, 24, .55, .25, 0)):
        a, e = R(az), R(el); d = A(math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)); t = A(bend, 0, .10); L.append([tuple(d*.86+t*0)+(w,), tuple(d*(1.0+ln*.30)+t*.25)+(w*.80,), tuple(d*(1.0+ln*.66)+t*.7)+(w*.42,), tuple(d*(1.0+ln)+t*1.3)+(.012,)])
    return field(cap(L), (-1.8, -1.6, -.85), (1.8, 1.7, 2.3), .032, 2)
def hairline(P):   # degrees above the hairline, and the distance to the centre
    r = np.sqrt((P*P).sum(-1))+1e-6; el = np.degrees(np.arcsin(np.clip(P[..., 2]/r, -1, 1))); az = np.degrees(np.arctan2(P[..., 0], -P[..., 1]))   # az 0 = front, 90 = his left side
    return el-np.interp(az, [-180, -125, -105, -88, -70, -48, -20, 0, 22, 45, 68, 88, 105, 125, 180], [-34, -30, 0, 20, 14, 28, 41, 44, 44, 38, 22, 20, 0, -30, -34]), r
def cap(L):
    def f(P):
        up, r = hairline(P); th = -.06+.17*ss(0, 22, up); d = np.maximum(r-1-th, (-3-up)*.017*r)
        for q in L: d = smin(d, d_strand(P, q, 6), .035)
        return d
    return f
def ear():   # his left ear (on the viewer's right): a = towards the back, b = up, w = outwards
    def f(P):
        a, b = P[..., 0], P[..., 1]; d = d_ball(P, (.0, .0, 0), (.25, .37, .065)); d = smin(d, d_strand(P, [(-.17, .05, .02, .045), (-.14, .22, .04, .058), (.02, .345, .05, .062), (.18, .27, .055, .062), (.245, .06, .05, .06), (.20, -.13, .04, .055), (.08, -.27, .03, .055)], 7), .03)
        d = smin(d, d_ball(P, (.0, -.315, .03), (.105, .11, .062)), .05); d = smin(d, d_strand(P, [(-.02, .20, .03, .03), (.10, .12, .045, .036), (.115, -.03, .05, .036), (.05, -.16, .045, .036), (-.05, -.19, .04, .034)], 6), .035)
        d = smax(d, -d_ball(P, (-.02, -.02, .13), (.115, .145, .135)), .03); d = smin(d, d_ball(P, (-.155, -.05, .055), (.05, .07, .045)), .03); d = smax(d, -d_strand(P, [(-.05, -.03, .10, .052), (-.09, -.03, -.02, .05), (-.16, -.03, -.16, .045)], 4), .015)
        return d
    return field(f, (-.36, -.50, -.20), (.38, .48, .26), .0125, 2)
def ear_col(v):
    a, b, w = v[:, 0], v[:, 1], v[:, 2]; s, p, k = (np.array(rgb(c)[:3]) for c in (SKIN, '#F19A92', '#4A1016')); m = np.exp(-(((a+.01)/.15)**2+((b+.01)/.19)**2)**2)*ss(.12, .02, w-.0)[...]; c = s*(1-m[:, None]*.85)+p*m[:, None]*.85
    h = np.exp(-(((a+.075)/.062)**2+((b+.03)/.062)**2)**3)*ss(.075, .035, w); return c*(1-h[:, None])+k*h[:, None]

def soft(P, n=112, r=.017):   # a closed outline with even steps and its corners rounded off (always n points: the renderer remembers its light)
    Q = np.concatenate([P, P[:1]]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; u = np.arange(n)*d[-1]/n; q = np.stack([np.interp(u, d, Q[:, k]) for k in (0, 1)], 1); f = np.fft.fftfreq(n, d[-1]/n)
    return np.real(np.fft.ifft(np.fft.fft(q, axis=0)*np.exp(-2*(math.pi*f*r)**2)[:, None], axis=0))

# ---------------------------------------------------------------- hands: wrist at the origin, fingers to +z, palm to -y, thumb to +x
FING = [(.150, .30, .064), (.050, .345, .066), (-.052, .32, .064), (-.148, .25, .058)]   # index … little: x, length, radius
def finger(x, L, w, a, spread=0.):
    P = [A(x, 0, .30), A(x, 0, .42)]; k = 0
    for l, d in zip((.42, .33, .25), a): k += R(d); s = R(spread); P.append(P[-1]+A(math.sin(s)*math.cos(k), -math.sin(k), math.cos(s)*math.cos(k))*L*l)
    return [tuple(q)+(w*(1.06-.05*i),) for i, q in enumerate(P)]
F0, F1, FR = (4, 6, 4), (82, 98, 62), (24, 30, 20)
HANDS = {   # curl of index, middle, ring, little · spread · thumb
 'open':   ([F0, F0, F0, F0], (13, 4, -6, -16), [(.13, -.02, .12, .085), (.27, -.05, .24, .076), (.40, -.07, .38, .062)]),
 'relax':  ([(16, 22, 16), FR, (30, 34, 22), (34, 38, 24)], (5, 1, -2, -6), [(.13, -.03, .12, .085), (.23, -.09, .27, .074), (.25, -.14, .41, .060)]),
 'fist':   ([F1]*4, (0, 0, 0, 0), [(.15, -.05, .12, .085), (.17, -.20, .24, .078), (.03, -.27, .29, .066)]),
 'point':  ([(0, 2, 2), F1, F1, F1], (0, 0, 0, 0), [(.15, -.05, .12, .085), (.16, -.20, .24, .078), (.02, -.27, .29, .066)]),
 'pinch':  ([(48, 40, 22), (52, 48, 30), (60, 58, 34), (66, 66, 38)], (3, 0, -2, -4), [(.14, -.05, .10, .085), (.22, -.18, .22, .074), (.17, -.32, .385, .058)]),
 'cup':    ([(12, 18, 16), (12, 20, 18), (13, 21, 18), (15, 22, 18)], (2, 0, -1, -3), [(.13, -.04, .12, .085), (.24, -.09, .26, .074), (.27, -.13, .40, .060)]),
 'claw':   ([(14, 46, 38)]*3+[(18, 48, 38)], (15, 5, -7, -18), [(.13, -.04, .12, .085), (.29, -.10, .22, .076), (.38, -.20, .33, .060)]),
 'thumb':  ([F1]*4, (0, 0, 0, 0), [(.14, -.04, .16, .085), (.29, -.05, .24, .078), (.46, -.05, .27, .066)]),
 'peace':  ([F0, F0, F1, F1], (12, -10, 0, 0), [(.15, -.05, .12, .085), (.12, -.20, .24, .078), (-.04, -.27, .29, .066)]),
}
def hand(kind, cell=.0145, smooth=2):
    cu, sp, th = HANDS[kind]
    def f(P):
        d = d_ball(P, (0, 0, .235), (.215, .112, .235)); d = smin(d, d_strand(P, [(0, 0, -.03, .112), (0, 0, .05, .116), (0, 0, .14, .13)], 4), .06)
        for (x, L, w), a, q in zip(FING, cu, sp):
            F = finger(x, L, w, a, q); d = smin(d, d_strand(P, F, 5), .018)
            if sum(a) > 180: c = np.mean([k[:3] for k in F[1:]], 0); d = smin(d, d_strand(P, [(x-.03, c[1], c[2], .052), (x+.002, c[1], c[2], .052)], 3), .02)   # a finger rolled up leaves a hole in the middle, and there the outline is a black dot
        return smin(d, d_strand(P, th, 6), .035)
    return field(f, (-.42, -.50, -.24), (.60, .24, .92), cell, smooth)
def ik(a, b, la, lb, hint):   # elbow between shoulder a and wrist b
    d = b-a; L = np.linalg.norm(d); m = min(L, (la+lb)*.999); u = d/(L+1e-9); b = a+u*m; x = (la*la-lb*lb+m*m)/(2*m); h = math.sqrt(max(0, la*la-x*x)); w = np.asarray(hint, 'f8'); w = n1(w-u*(w@u)); return a+u*x+w*h, b
GREEN, GREEND, ORANGE = '#2F8A5B', '#1F5F40', '#F28C28'
SEC = np.array([(1.72, .66, .42), (1.74, .76, .50), (1.86, .79, .53), (2.30, .75, .51), (2.85, .75, .52), (3.20, .81, .52), (3.46, .83, .48), (3.62, .74, .43), (3.74, .57, .37), (3.82, .38, .30), (3.86, .24, .20)])   # z, half width, half depth of the jacket
REST = {'l': dict(p=(-1.02, -.10, 1.80), hand='relax', fwd=(-.05, -.12, -1), palm=(.9, -.25, 0)), 'r': dict(p=(1.02, -.10, 1.80), hand='relax', fwd=(.05, -.12, -1), palm=(-.9, -.25, 0))}

class Mau:
    def __init__(self, n='mau', body=True, **pal):   # pal: skin, blush, hair, brow, jacket, jacketd, shirt, pants … for other characters
        self.pal = P = dict(dict(skin=SKIN, blush='#F58F86', hair=HAIR, brow='#20120C', jacket=GREEN, jacketd=GREEND, shirt='#FFFFFF', pants=ORANGE, badge=True), **pal); K = self.K = '' if not pal else '.'+n; self.do = None; self.n = n; self.root = empty(n); self.torso = empty(n+'.torso', self.root); self.neck = empty(n+'.neck', self.torso, (0, 0, 3.95)); self.H = empty(n+'.head', self.neck, (0, 0, 1.0)); self.neck.scale = (1.13,)*3
        self.skin = mat('skin'+K, SKIN, .42, .35, coat=.12, attr='Col'); self.white = mat('eyewhite', '#FFFFFF', .12, .6, coat=.5); self.water = mat('water', '#66C2FF', .08, .7, coat=1); self.black = flat('ink1', INK); self.pupil = flat('pupil', '#120B0D'); self.shine = flat('shine', '#FFFFFF', 1.15); self.hairm = mat('hair'+K, P['hair'], .50, .40, bump=.35, bscale=(1.1, 13, 13)); self.browm = mat('brow'+K, P['brow'], .6, .3); self.toothm = mat('tooth', '#FFFFFF', .22, .5, coat=.4); self.tongm = mat('tongue', TONGUE, .35, .5, coat=.3)
        self.ball = ball((0, 0, 0), 1, 112, 76); v, f = cached('quiff', quiff); self.hair = put(n+'.hair', v, f, self.hairm, self.H, ink=.022); v, f = cached('spikes', spikes); self.hair2 = put(n+'.hairup', v, f, self.hairm, self.H, ink=.022)
        v, f = cached('ear', ear); c = ear_col(v)*(np.array(rgb(P['skin'])[:3])/np.array(rgb(SKIN)[:3]))
        th = np.arctan2(v[:, 1]+.02, v[:, 0]); ro = np.hypot(v[:, 0], v[:, 1]+.02); kb = ((th+math.pi)/(2*math.pi)*72).astype(int) % 72; mx = np.zeros(72); np.maximum.at(mx, kb, ro); edge = .02*ss(.76, .92, ro/np.maximum(mx, 1e-6)[kb])
        for s in (-1, 1):
            al = R(38); X, B, W = A(math.sin(al)*s, math.cos(al), 0), A(0, 0, 1), A(math.cos(al)*s, -math.sin(al), 0); q = v*1.08; w = A(s*1.02, .06, -.03)+q[:, :1]*X+q[:, 1:2]*(B+X*.10)+q[:, 2:]*W; put(n+'.ear%d' % s, w, f if s > 0 else f[:, ::-1], self.skin, self.H, ink=list(edge), col=c)
        self.f = None; self.arms = {}
        if body: self.build()
        cut = put(n+'.cut', *ball((0, 0, 9), .01), self.black, self.H); cut.hide_render = True; cut.display_type = 'WIRE'; self.cut = cut
        self.pose()
    # ---- the body: jacket with lapels, shirt, pin, pocket, trousers, shoes
    def front(self, x, z): rx, ry = np.interp(z, SEC[:, 0], SEC[:, 1]), np.interp(z, SEC[:, 0], SEC[:, 2]); return -ry*max(0, 1-min(1, abs(x)/rx)**2.7)**(1/2.7)
    def build(self):
        n, T = self.n, self.torso; K, C = self.K, self.pal; self.green = mat('jacket'+K, C['jacket'], .72, .25, sheen=.25); self.greend = mat('jacketd'+K, C['jacketd'], .72, .25, sheen=.2); self.shirt = mat('shirt'+K, C['shirt'], .7, .2); self.pants = mat('pants'+K, C['pants'], .75, .2, sheen=.2); self.shoe = mat('shoe', '#17141A', .28, .5, coat=.4); self.lime = mat('lime', '#B9E93A', .45, .35)
        z = cr(SEC, 5); put(n+'.jacket', *loft([sq(q[1], q[2], q[0], 2.7) for q in z]), self.green, T, ink=.024); put(n+'.throat', *tube([(0, .02, 3.55), (0, .02, 3.9), (0, .02, 4.3)], [.29, .27, .27], 28), mat('neck'+self.K, self.pal['skin'], .42, .35, coat=.12), T, ink=.022); a = np.arange(40)*2*math.pi/40; put(n+'.band', *tube(np.stack([.285*np.cos(a), .02+.285*np.sin(a), 3.86+.05*np.sin(a)], 1), .062, 14, closed=True), self.shirt, T, ink=.014)
        fr = self.front; flatp = lambda k, P, fn, th, step, m: put(n+k+'.line', *piping(P, fn, th*.8), self.black, put(n+k, *slab(dense(P), fn, th, step), m, T)); V0 = [(-.23, 3.856), (0, 3.856), (.23, 3.856), (.14, 3.34), (0, 2.80), (-.14, 3.34)]; put(n+'.vee', *slab(dense(V0), fr, .012, .07), self.shirt, T)
        for s in (-1, 1):
            m = lambda P: [(x*s, z) for x, z in P][::s]; flatp('.lapel%d' % s, m([(.23, 3.86), (.40, 3.80), (.60, 3.50), (.44, 3.44), (.51, 3.33), (.03, 2.70), (-.01, 2.80), (.13, 3.34)]), fr, .050, .07, self.greend); flatp('.collar%d' % s, m([(.02, 3.70), (.24, 3.92), (.33, 3.78), (.17, 3.54)]), lambda x, z: fr(x, min(z, 3.80))-.045, .040, .06, self.shirt)
        c = np.array([(0, fr(0, z)-.006, z) for z in np.linspace(2.72, 1.76, 9)]); put(n+'.zip', *tube(c, .013, 8), self.black, T)
        for i, z in enumerate((2.55, 2.20)): put(n+'.button%d' % i, *ball((.10, fr(.10, z)-.012, z), (.045, .022, .045), 20, 12), self.greend, T, ink=.010)
        rr = lambda x0, x1, z0, z1, k=.035: [(x1-k, z0), (x1, z0+k), (x1, z1-k), (x1-k, z1), (x0+k, z1), (x0, z1-k), (x0, z0+k), (x0+k, z0)]; flatp('.pocket', rr(.36, .68, 2.98, 3.16), fr, .035, .06, self.lime)
        a = np.arange(28)*2*math.pi/28; q = [(-.50+.155*math.cos(k), 3.08+.155*math.sin(k)) for k in a]; flatp('.pin', q, fr, .045, .06, self.lime); c = bpy.data.curves.new(n+'.q', 'FONT'); c.body = '?'; c.font = bpy.data.fonts.load(FONT); c.extrude = .012; c.align_x = c.align_y = 'CENTER'; c.size = .27; o = bpy.data.objects.new(n+'.q', c); bpy.context.scene.collection.objects.link(o); o.parent = T; o.location = (-.50, fr(-.50, 3.08)-.062, 3.085); o.rotation_euler = (R(90), 0, R(-9)); c.materials.append(self.black)
        for s in (-1, 1):
            P = cr([(s*.36, .02, 1.95), (s*.37, 0, 1.45), (s*.38, -.02, .95), (s*.385, 0, .30)], 6); put(n+'.leg%d' % s, *tube(P, np.linspace(.295, .235, len(P)), 60), self.pants, self.root, ink=.022); v, f = ball((0, 0, 0), 1, 36, 24); v = v*A(.255, .43, .19); v[:, 2] = np.maximum(v[:, 2], -.115); put(n+'.shoe%d' % s, v+A(s*.41, -.16, .118), f, self.shoe, self.root, ink=.020); put(n+'.sole%d' % s, *loft([sq(.27, .445, z, 2.2, 36, s*.41, -.16) for z in (0, .012, .05, .062)]), mat('sole', '#F3EFE8', .6), self.root, ink=.012)
        if not C['badge']: [show(bpy.data.objects[n+k], False) for k in ('.pin', '.q')]; bpy.data.objects[n+'.pocket'].data.materials[0] = self.greend
        for sd in 'lr':
            for k in HANDS: v, f = cached('hand.'+k, lambda k=k: hand(k)); v = v*A(1, 1, 1) if sd == 'l' else v*A(-1, 1, 1); o = put(n+'.h%s.%s' % (sd, k), v, f if sd == 'l' else f[:, ::-1], mat('neck'+self.K, self.pal['skin'], .42, .35, coat=.12), T, ink=crease(v, f, .018, .024)); o.rotation_mode = 'QUATERNION'
            self.arms[sd] = empty(n+'.hold%s' % sd, T)
    def headM(self):   # head → body coordinates for the current pose
        return Matrix.Translation(self.neck.location)@self.neck.rotation_quaternion.to_matrix().to_4x4()@Matrix.Scale(self.neck.scale[0], 4)@Matrix.Translation(self.H.location)
    def arm(self, sd, p, hand='relax', fwd=(0, 0, 1), palm=(0, -1, 0), elbow=None, on=None, size=1., reach=1., stretch=False):
        """p = wrist. on='head': p, fwd and palm are given in the head's own coordinates (0,0,0 = middle of the head), so the hand moves with it. reach > 1 = a longer arm; stretch = it gives like rubber until the hand gets to p"""
        s = -1 if sd == 'l' else 1; p, F, N = (np.asarray(k, 'f8') for k in (p, fwd, palm))
        if on == 'head': M = self.headM(); q = M.to_3x3(); p = np.array(M@V(p)); F = np.array(q@V(F)); N = np.array(q@V(N))
        sh = A(s*.78, .02, 3.40); hint = A(s*.75, .25, -.70) if elbow is None else np.asarray(elbow, 'f8'); reach = max(reach, np.linalg.norm(p-sh)/1.77) if stretch else reach; e, w = ik(sh, p, .92*reach, .86*reach, hint); F = n1(F); N = n1(N-F*(N@F)); X = np.cross(-N, F)   # columns x (thumb side for l), y = -palm, z = fingers. A bent wrist goes a little forward: its end would come out of the cuff
        c = cr([sh-n1(e-sh)*.12, sh+(e-sh)*.18, sh+(e-sh)*.72, e+(w-e)*.02+n1((sh+w)/2-e)*.02, e+(w-e)*.32, w-n1(w-e)*.02], 14); t = np.linspace(0, 1, len(c)); s = tube(c, np.interp(t, [0, .2, .55, 1], [.225, .235, .205, .195]), 60, cap=8, tidy=True); put(self.n+'.sleeve'+sd, *s, self.green, self.torso, ink=crease(*s, .022, .06))
        d = n1(w-e); put(self.n+'.cuff'+sd, *tube([w-d*.10, w-d*.02, w+d*.055], [.204, .212, .204], 60, cap=5), self.greend, self.torso, ink=.016); Mx = Matrix(np.stack([X, -N, F], 1).tolist()).to_4x4(); Mx.translation = V(w+d*.09+F*.085*(1-d@F)); k = size*1.02; self.wrist = w
        for h in HANDS: o = bpy.data.objects[self.n+'.h%s.%s' % (sd, h)]; show(o, h == hand); o.matrix_local = Mx@Matrix.Scale(k, 4)
        self.arms[sd].matrix_local = Mx@Matrix.Scale(k, 4)
    def haircut(self, do=None, stubble=.16):   # None = his hair · 'bald' · (x0, x1, yc) = half shaved (see quiff)
        self.do = do; self.stubble = stubble
        if do != 'bald': v, f = cached('quiff%s' % (do,), lambda: quiff(do)); put(self.n+'.hair', v, f, self.hairm, self.H, ink=.022)
    # ---- the shape of the head for the current face
    def deform(self, p):
        f = self.f; j = f['jaw']; x, y, z = p[..., 0], p[..., 1], p[..., 2]; low = ss(-.02, -.88, z); q = p.copy(); q[..., 2] = z-.40*j*low; q[..., 0] = x*(1+.035*np.exp(-((z+.28)/.35)**2)-.08*j*low); q[..., 1] = y*(1-.04*j*low)
        for i, s in enumerate((-1, 1)):
            k = f['cheek'][i]
            if k: c = n1(A(s*.62, -.74, -.24)); w = np.exp(-((p-c)**2).sum(-1)/.045); q = q+(p*.05+A(0, 0, .02))*w[..., None]*k
            if f['eyes'][i] in SHUT and f['eyes'][i] != 'x': c = n1(A(s*.352, -.925, .085)); q = q+p*(.05*np.exp(-((p-c)**2).sum(-1)/.032))[..., None]
        return q
    def S(self, u, v, lift=0.):   # point of the face (u, v) → place in 3D, `lift` above the skin
        u, v = np.asarray(u, 'f8'), np.asarray(v, 'f8'); p = np.stack([u, -np.sqrt(np.clip(1-u*u-v*v, .0009, 1)), v], -1); return self.deform(p)+p*np.asarray(lift)[..., None]
    def keep(self, v, m=.94):   # pushes points back inside the head
        j = self.f['jaw']; zz = np.linspace(-1, 1, 400); low = ss(-.02, -.88, zz); z = np.interp(v[:, 2], (zz-.40*j*low), zz); lo = ss(-.02, -.88, z); w = np.stack([v[:, 0]/(1-.08*j*lo), v[:, 1]/(1-.04*j*lo), z], 1); d = np.linalg.norm(w, axis=1, keepdims=True); return self.deform(w*np.minimum(1, m/d))
    def line(self, name, uv, r, m=None, lift=.004, n=8, ends=True):
        c = cr(uv, n); q = self.S(c[:, 0], c[:, 1], lift); t = np.linspace(0, 1, len(q)); rr = r*(1-.45*(2*abs(t-.5))**4) if ends else r; return self.part(name, *tube(q, rr, 12), m or self.black)
    def part(self, name, v, f, m, **k): self.used.add(self.n+'.'+name); o = put(self.n+'.'+name, v, f, m, self.H, **k); show(o, True); return o
    # ---- one eye
    def rim(self, c, re, R0, e, W, U, h):   # where the skin of this face meets the eyeball: a raised cheek covers a little of the eye, and its line goes with it
        a = np.arange(96)*2*math.pi/96; dr = np.outer(np.cos(a), W)+np.outer(np.sin(a), U); rr = R0*np.linspace(1.14, .60, 28)[:, None]; E = c+e*np.sqrt(re*re-rr*rr)[..., None]+dr*rr[..., None]; l = np.linalg.norm(E, axis=-1, keepdims=True); g = l[..., 0]-np.linalg.norm(self.deform(E/l), axis=-1)
        k = np.maximum(1, (g > 0).argmax(0)); j = np.arange(96); g0, g1 = g[k-1, j], g[k, j]; r = rr[k-1, 0]+(rr[k, 0]-rr[k-1, 0])*np.clip(-g0/(g1-g0+1e-9), 0, 1); p = e*h+dr*(r*1.035)[:, None]; l = np.linalg.norm(p, axis=1, keepdims=True); return self.deform(p/l)*l
    def eye(self, i, s, f, blink):
        kind = f['eyes'][i]; R0 = .272*f['ring'][i]; re = R0*1.27; e = n1(A(s*(.352+f.get('eyex', 0)+.10*max(0, f['ring'][i]-1.1)), -.925, .085+f.get('eyez', 0))); h = math.sqrt(1-R0*R0); c = e*(h-math.sqrt(re*re-R0*R0)); W = n1(np.cross(A(0, 0, 1), e)); U = np.cross(e, W); on = lambda a, b, r: c+(lambda d: d/np.linalg.norm(d, axis=-1, keepdims=True))(e+np.multiply.outer(np.asarray(a, 'f8'), W)+np.multiply.outer(np.asarray(b, 'f8'), U))*r
        T = lambda k: 'eye%d.%s' % (i, k); lw = getattr(self, 'lw', 1.)   # lw: how much thicker its lines are (a small head next to a big one)
        if kind in SHUT:
            t = np.linspace(-1, 1, 17); x0, z0 = s*(.352+f.get('eyex', 0)), .085+f.get('eyez', 0); ln = lambda nm, a, b, w: self.part(T(nm), *tube(self.S(x0+np.asarray(a), z0+np.asarray(b), .008), w, 12), self.black)
            if kind == 'arc': ln('l1', t*.20, .125*(1-t*t)-.05, .034*lw*(1-.5*abs(t)**5))
            elif kind == 'x': [ln('l%d' % k, t*.13, k*t*.13, .034*lw) for k in (-1, 1)]
            elif kind == 'squeeze': [ln('l%d' % k, s*(-.12+.28*np.linspace(0, 1, 9)), k*np.linspace(0, 1, 9)*.14, .034*lw) for k in (-1, 1)]
            else: ln('l1', t*.21, -.075*(1-t*t)+.02, .032*lw*(1-.5*abs(t)**5))
            return
        self.part(T('ball'), *ball(c, re, 72, 48), self.white); self.part(T('ring'), *tube(self.rim(c, re, R0, e, W, U, h), .024*lw, 14, closed=True, up=e), self.black)
        g = n1(e*.62+A(0, -1, 0)*.38+W*f['look'][0]*.50+U*f['look'][1]*.46); gw = n1(np.cross(A(0, 0, 1), g)); gu = np.cross(g, gw); at = lambda a, b, r: c+(lambda d: d/np.linalg.norm(d, axis=-1, keepdims=True))(g+np.multiply.outer(np.asarray(a, 'f8'), gw)+np.multiply.outer(np.asarray(b, 'f8'), gu))*r
        def disc(o, rad, r, seg=36, rings=5): th = np.arange(seg)*2*math.pi/seg; k = np.linspace(0, 1, rings+1)[1:]; v = np.concatenate([at(o[0], o[1], r)[None]]+[at(o[0]+rad*q*np.cos(th), o[1]+rad*q*np.sin(th), r) for q in k]); j = np.arange(seg); l = (j+1) % seg; return v, [np.stack([np.zeros(seg, int), 1+j, 1+l], 1)]+[np.stack([1+m*seg+j, 1+(m+1)*seg+j, 1+(m+1)*seg+l, 1+m*seg+l], 1) for m in range(rings-1)]
        def shape(o, P, r):   # a filled outline on the eye
            P = np.asarray(P); n = len(P); v = np.concatenate([at(o[0], o[1], r)[None]]+[at(o[0]+P[:, 0]*q, o[1]+P[:, 1]*q, r) for q in (.17, .33, .5, .67, .83, 1)]); j = np.arange(n); l = (j+1) % n; return v, [np.stack([np.zeros(n, int), 1+j, 1+l], 1)]+[np.stack([1+m*n+j, 1+(m+1)*n+j, 1+(m+1)*n+l, 1+m*n+l], 1) for m in range(5)]
        if kind == 'open':
            p = .43*f['pup']*(1 if f['pup'] > .9 else .97)/f['ring'][i]**.5; self.part(T('pupil'), *disc((0, 0), p, re*1.006), self.pupil); self.part(T('shine'), *disc((-p*.36, p*.40), max(.065, p*.30), re*1.016, 20, 3), self.shine)
            if f.get('shine') or f['pup'] > .95: self.part(T('shine2'), *disc((p*.38, -p*.40), p*.15, re*1.016, 16, 2), self.shine)
        elif kind == 'star': q = np.array([(math.cos(math.pi/2+k*math.pi/5)*(.62 if k % 2 == 0 else .29), math.sin(math.pi/2+k*math.pi/5)*(.62 if k % 2 == 0 else .29)) for k in range(10)]); self.part(T('sym'), *shape((0, 0), dense(q, .06), re*1.008), mat('gold', '#FFC21A', .3, coat=.5)); q = np.asarray(dense(q, .06)); self.part(T('symo'), *tube(at(q[:, 0], q[:, 1], re*1.012), .017, 8, closed=True, up=g), self.black)
        elif kind == 'heart': t = np.linspace(0, 2*math.pi, 41)[:-1]; q = np.stack([16*np.sin(t)**3, 13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t)], 1)*.034+A(0, .05); self.part(T('sym'), *shape((0, .02), q, re*1.008), mat('heart', '#F0364C', .25, coat=.6)); self.part(T('symo'), *tube(at(q[:, 0], q[:, 1]+.02, re*1.012), .017, 8, closed=True, up=g), self.black)
        elif kind == 'spiral': t = np.linspace(.06, 1, 70); q = t*.60; w = t*5.2*math.pi+f.get('t', 0)*6; self.part(T('sym'), *tube(at(q*np.cos(w), q*np.sin(w), re*1.006), .022, 8), self.black)
        # lids: shells that turn over the eyeball
        rl = re*1.05; under = lerp(-56, 6, max(f['lo'][i], blink*.42)) > lerp(56, -44, max(f['up'][i], blink))-2; nb, na = 88, 25
        for nm, shut, tilt, sg in (('up', max(f['up'][i], blink), f['upt'][i]*(1-blink), 1), ('lo', max(f['lo'][i], blink*.42), f['upt'][i]*-.0, -1)):
            if shut < .03: continue
            rl = re*(1.05 if sg > 0 or not under else 1.034)
            th = R(lerp(56, -44, shut)) if sg > 0 else R(lerp(-56, 6, shut)); ti = R(tilt); Ut = U*math.cos(ti)-s*W*math.sin(ti); Wt = np.cross(Ut, e); ax = (Ut*math.cos(th)-e*math.sin(th))*sg; ed = e*math.cos(th)+Ut*math.sin(th); sd = np.cross(ax, ed); al = np.linspace(0, math.pi/2, na); be = np.arange(nb)*2*math.pi/nb
            rg = [np.array([c+(ax*math.cos(k)+(ed*math.cos(b)+sd*math.sin(b))*math.sin(k))*rl for b in be]) for k in al[1:]]+[np.array([c+(ed*math.cos(b)+sd*math.sin(b))*re*.97 for b in be])]; v = np.concatenate([[c+ax*rl]]+rg); j = np.arange(nb); l = (j+1) % nb; F = [np.stack([np.zeros(nb, int), 1+j, 1+l], 1)]+[np.stack([1+m*nb+j, 1+(m+1)*nb+j, 1+(m+1)*nb+l, 1+m*nb+l], 1) for m in range(len(rg)-1)]
            self.part(T(nm), v, F, self.lid0)
            if sg < 0 and under: continue
            bm = math.acos(clamp(math.cos(math.asin(min(1, R0*1.00/re)))/max(.05, math.cos(th)), .02, .999)); b = np.linspace(-bm, bm, 41); self.part(T(nm+'e'), *tube(np.array([c+(ed*math.cos(k)+sd*math.sin(k))*rl*1.004 for k in b]), (.024 if sg > 0 else .013)*lw*(1-.45*abs(b/bm)**4), 10), self.black)
    # ---- mouth
    def mouth(self, f, talk):
        lin, top, bot = f.get('line'), f.get('top'), f.get('bot'); T = FACES['talk']
        if talk > .06 and not top:   # a closed mouth that speaks: opens around its own line
            l = cr(lin, 6); u = np.linspace(0, 1, len(l)); o = np.sin(u*math.pi)**.7; top = np.stack([l[:, 0]*(1-.12*talk), l[:, 1]+.05*talk*o], 1); bot = np.stack([l[:, 0]*(1-.12*talk), l[:, 1]-.27*talk*o], 1); f = dict(f, teeth=.07*min(1, talk*1.6), tongue=.6*talk)
        elif top is not None:
            top, bot = cr(top, 7), cr(bot, 7)
            if talk is not None and f.get('speaks'): k = .35+.65*talk; m = top.copy(); bot = m+(np.array([np.interp(top[:, 0], bot[:, 0], bot[:, 1])]).T*A(0, 1)+top*A(1, 0)-m)*k
        if top is None:
            self.line('lip', lin, .027); e = [lin[0], lin[-1]]; lift = .004
            if f['cheek'][0] > .15 or f['cheek'][1] > .15:   # little marks at the corners of a smile
                for i, s in enumerate((-1, 1)):
                    if f['cheek'][i] > .15: p = e[i]; self.line('dim%d' % i, [(p[0]-.035, p[1]+.03), (p[0]+s*.008, p[1]+.004), (p[0]+.03, p[1]-.035)] if s > 0 else [(p[0]+.035, p[1]+.03), (p[0]+s*.008, p[1]+.004), (p[0]-.03, p[1]-.035)], .018)
            if f.get('lip'): m = lin[len(lin)//2]; self.line('chin', [(-.07, m[1]-.13), (0, m[1]-.11), (.07, m[1]-.13)], .016)
        else:
            P = np.concatenate([top, bot[::-1][1:-1]]); n = len(P); q = self.S(P[:, 0], P[:, 1]); c = q.mean(0); back = c+(q-c)*A(.86, 1, .86); a, b = q-A(0, .30, 0), back*A(1, 0, 1)+A(0, min(q[:, 1].mean()+.46, -.40), 0); mid = q+A(0, .03, 0); v = np.concatenate([a, mid, b, [a.mean(0)], [b.mean(0)]]); j = np.arange(n); k = (j+1) % n; F = [np.stack([j, k, n+k, n+j], 1), np.stack([n+j, n+k, 2*n+k, 2*n+j], 1), np.stack([np.full(n, 3*n), k, j], 1), np.stack([np.full(n, 3*n+1), 2*n+j, 2*n+k], 1)]
            tri = np.concatenate([F[0][:, [0, 1, 2]], F[0][:, [0, 2, 3]], F[1][:, [0, 1, 2]], F[1][:, [0, 2, 3]], F[2], F[3]]); F = [x[:, ::-1] for x in F] if vol(v, tri) < 0 else F; col = np.concatenate([np.tile(rgb(MOUTH)[:3], (2*n, 1)), np.tile(rgb(MOUTHD)[:3], (n, 1)), [rgb(MOUTH)[:3]], [rgb(MOUTHD)[:3]]])
            put(self.n+'.cut', v, F, self.black, self.H, col=col); self.cut.hide_render = True; self.open = True; L = soft(P); self.part('lip', *tube(self.S(L[:, 0], L[:, 1], .011), .027, 14, closed=True), self.black)
            g_ = b.mean(0); self.part('gorge', np.concatenate([g_+(b-g_)*.99-A(0, .012, 0), [g_-A(0, .012, 0)]]), np.stack([j, k, np.full(n, n)], 1), flat('gorge', '#2B070D')); u0, u1 = top[0, 0], top[-1, 0]; vt = lambda u: np.interp(u, top[:, 0], top[:, 1]); vb = lambda u: np.interp(u, bot[:, 0], bot[:, 1])
            def row(name, us, a, b, dy, hy=.05):   # one tooth per gap of us, from height a(u) to b(u)
                G = []
                for x0, x1 in zip(us[:-1], us[1:]):
                    x = (x0+x1)/2; hi, lo = a(x), b(x)
                    if hi-lo < .03: continue
                    p, g = ball((0, 0, 0), 1, 20, 14); p = p/((abs(p)**6).sum(1, keepdims=True)**(1/6)); uu, vv = x+p[:, 0]*(x1-x0)*.497, (hi+lo)/2+p[:, 2]*(hi-lo)/2; G.append((self.S(uu, vv)+np.stack([0*uu, dy+p[:, 1]*hy, 0*uu], 1), g))
                if G: self.part(name, *join(*G), self.toothm)
            wd = u1-u0
            if f.get('grit'):
                k = max(5, round(wd/.125)); us = np.linspace(u0+.015, u1-.015, k+1); md = lambda u: vt(u)*.52+vb(u)*.48; row('t1', us, lambda u: vt(u)+.02, lambda u: md(u)+.004, .06); row('t2', us, lambda u: md(u)-.004, lambda u: vb(u)-.02, .075)
            else:
                k = max(4, 2*round(wd/.34)); us = np.linspace(u0+.05*wd, u1-.05*wd, k+1); hh = lambda u: 1-.45*(2*abs((u-(u0+u1)/2)/wd))**2
                if f['teeth']: row('t1', us, lambda u: vt(u)+.04, lambda u: vt(u)-f['teeth']*hh(u), .075)
                if f['low']: us = np.linspace(u0+.14*wd, u1-.14*wd, k+1); row('t2', us, lambda u: vb(u)+f['low']*hh(u), lambda u: vb(u)-.05, .085)
                if f['tongue']:
                    x = (u0+u1)/2; hg = vt(x)-vb(x); w = wd*.30; p, g = ball((0, 0, 0), 1, 32, 20); p = p*A(w, .24, min(.17, hg*.33)*(.5+.6*f['tongue'])); p[:, 2] -= .03*np.exp(-(p[:, 0]/.05)**2)*(p[:, 2] > 0); self.part('tongue', self.keep(p+self.S(x, vb(x)+hg*.13)+A(0, .24, .02)), g, self.tongm)
                if f.get('uvula'): x = (u0+u1)/2; self.part('uvula', *tube(self.S(x, vt(x)-.06)+np.array([(0, .40, .05), (0, .40, -.10), (0, .40, -.17)]), [.03, .045, .06], 12), self.tongm)
        if f.get('tongueout'):
            u, L = f['tongueout']; y = np.interp(u, [p[0] for p in (bot if top is not None else lin)], [p[1] for p in (bot if top is not None else lin)]); k = .03 if top is not None else -.03; q = [self.S(u, y+k)+A(0, .20, 0), self.S(u, y+k/2)+A(0, .04, 0), self.S(u, y-.035, .06), self.S(u, y-L*.6, .085), self.S(u, y-L, .07)]; self.part('tout', *tube(cr(q, 6), np.interp(np.linspace(0, 1, 25), [0, .35, .8, 1], [.07, .10, .118, .092]), 28, flat=.42, up=(0, -1, .25), cap=9), self.tongm, ink=.014)
    # ---- sweat, tears and the like
    def drop(self, name, p, size, tip=(0, 0, 1), m=None):   # a glossy drop whose point looks to `tip`
        t = np.linspace(0, math.pi, 15)[1:-1]; a = np.arange(20)*2*math.pi/20; ring = [np.stack([np.cos(a)*math.sin(k)*math.sin(k/2)**1.6*.78, np.sin(a)*math.sin(k)*math.sin(k/2)**1.6*.78, np.full(20, math.cos(k)+.0)], 1) for k in t]; v = np.concatenate([[(0, 0, 1.25)]]+ring+[[(0, 0, -1)]]); j = np.arange(20); k = (j+1) % 20
        F = [np.stack([0*j, 1+j, 1+k], 1), np.stack([0*j+len(v)-1, 1+(len(t)-1)*20+k, 1+(len(t)-1)*20+j], 1), np.concatenate([np.stack([1+i*20+j, 1+(i+1)*20+j, 1+(i+1)*20+k, 1+i*20+k], 1) for i in range(len(t)-1)])]; z = n1(np.asarray(tip, 'f8')); x = n1(np.cross(z, A(0, 1, .01))); y = np.cross(z, x); self.part(name, v@np.stack([x, y, z])*size+np.asarray(p), F, m or self.water, ink=.014)
    def extras(self, f):
        t = f.get('t', 0)
        if f.get('sweat'): k = (t*.9) % 1; self.drop('sw0', self.S(.70, .50-.30*k, .10), .105*(1-.3*k)); self.drop('sw1', self.S(-.80, .30-.25*((k+.5) % 1), .10), .075)
        if f.get('joy'): self.drop('sw0', self.S(-.60, .16, .12)+A(-.05, 0, .02), .10, (.8, 0, .45)); self.drop('sw1', self.S(.66, .18, .12)+A(.05, 0, .02), .10, (-.8, 0, .45))
        if f.get('welling'):
            for i, s in enumerate((-1, 1)): self.drop('sw%d' % i, self.S(s*.44, -.20, .035), .085)
        if f.get('tears'):
            for i, s in enumerate((-1, 1)):
                c = cr([(s*.36, -.12), (s*.45, -.30), (s*.50, -.52), (s*.47, -.74)], 8); q = self.S(c[:, 0], c[:, 1], .035); k = np.linspace(0, 1, len(q)); w = (.088+.020*np.sin(k*11-t*14))*np.interp(k, [0, .12, .9, 1], [.60, 1, 1.1, .9]); self.part('tear%d' % i, *tube(q, w, 24, flat=.55, up=(0, -1, .15), cap=7), self.water, ink=.017); self.part('glint%d' % i, *tube(q[3:-9]+A(-.030, -.045, 0), .012, 10), self.shine); self.drop('sw%d' % i, self.S(s*.93, -.02, .22)+A(s*.10, 0, .10*math.sin(t*9+i)), .10, (-s*.8, 0, .5))
        if f.get('vein'):
            def side(uv):   # the same mark on his other temple (vein='l'), laid flat on the skin: for a head turned to the viewer's right
                az, el = R(-60), R(47); n = A(math.sin(az)*math.cos(el), -math.cos(az)*math.cos(el), math.sin(el)); u = A(math.cos(az), math.sin(az), 0); w = np.cross(u, n); w = w if w[2] > 0 else -w; q = n+np.outer(uv[0], u)+np.outer(uv[1], w); q /= np.linalg.norm(q, axis=1, keepdims=True); return q[:, 0], q[:, 2]
            arms = [np.array([[math.cos(a+b)*d for b, d in ((-.55, .155), (-.34, .066), (.34, .066), (.55, .155))], [math.sin(a+b)*d for b, d in ((-.55, .155), (-.34, .066), (.34, .066), (.55, .155))]]) for a in (R(45), R(135), R(225), R(315))]
            for k, q in enumerate(arms): self.part('vein%d' % k, *tube(self.S(*(side(1.25*q) if f['vein'] == 'l' else A(.60, .52)[:, None]+q), .04), .030, 12), mat('vein', '#E5342B', .35, coat=.4), ink=.010)
        if f.get('qmark'): self.sign('?', (-1.20, -.35, .98), .72, -8)
        if f.get('zzz'): self.sign('Z', (1.40, -.40, .42), .40, 12, '#7CC8FF'); self.sign('Z', (1.62, -.30, .80), .58, 12, '#7CC8FF', '2')
        if f.get('bags'): [self.line('bag%d' % i, [(s*.21, -.235), (s*.35, -.30), (s*.51, -.225)], .014) for i, s in enumerate((-1, 1))]
    def sign(self, ch, p, size, rot, col='#FFC928', k=''):   # a letter in relief floating next to the head
        nm = self.n+'.sign'+ch+k; o = bpy.data.objects.get(nm)
        if o is None:
            c = bpy.data.curves.new(nm, 'FONT'); c.body = ch; c.font = bpy.data.fonts.load(FONT); c.extrude = .10; c.bevel_depth = .035; c.bevel_resolution = 3; c.align_x = c.align_y = 'CENTER'; o = bpy.data.objects.new(nm, c); bpy.context.scene.collection.objects.link(o); o.parent = self.H; c.materials.append(mat('sign'+col, col, .3, coat=.5))
            k = o.copy(); k.data = c.copy(); k.name = nm+'#'; k.data.materials.clear(); k.data.materials.append(self.black); k.data.offset = .10; k.data.bevel_depth = 0; k.data.extrude = .02; bpy.context.scene.collection.objects.link(k); k.parent = o; k.location = (0, 0, -.12); k.scale = (1, 1, 1)
        o.data.body = ch; o.children[0].data.body = ch; o.location = p; o.scale = (size,)*3; o.rotation_euler = (R(90), R(rot), 0); self.used.add(nm); show(o, True)
    # ---- everything
    def pose(self, expr='neutral', talk=0., look=None, blink=0., turn=0., nod=0., tilt=0., face=None, l=None, r=None, lean=0., bend=0., twist=0., **more):
        f = dict(DEF, **FACES[expr]); f.update(face or {}); f.update({k: v for k, v in more.items() if k in ('t',)}); self.f = f
        if look is not None: f['look'] = look
        if talk and f['jaw'] < .3: f['jaw'] = max(f['jaw'], .22*talk)
        self.used = set(); self.open = False; tn = f.get('tint') or ('dread' if f.get('dread') else None); tint = {'red': '#F0584A', 'green': '#A9D383', 'dark': '#6D63A0', 'dread': '#8F8BE0'}.get(tn); base = np.array(rgb(self.pal['skin'])[:3]); p, g = self.ball; v = self.deform(p); z = p[:, 2]; col = np.tile(base, (len(p), 1))
        if self.do: k = ss(-5, 7, hairline(p)[0])[:, None]*self.stubble; col = col*(1-k)+np.array(rgb(self.pal['hair'])[:3])*k
        if tint: tk = {'red': lambda z: ss(-.75, .6, z)*.92, 'green': lambda z: ss(.75, -.5, z)*.9, 'dark': lambda z: ss(-.9, .5, z), 'dread': lambda z: ss(.10, .75, z)*.75}[tn]; k = tk(z)[:, None]; col = col*(1-k)+np.array(rgb(tint)[:3])*k
        self.lid0 = mat('lid'+self.K, self.pal['skin'], .42, .35, coat=.12) if not tint or tn == 'dread' else mat('lid.'+tn, {'red': '#F28E80', 'green': '#DDEBC8', 'dark': '#8A80B6'}[tn], .42, .35)
        for i, s in enumerate((-1, 1)): c = n1(A(s*.60, -.72, -.235)); w = np.exp(-(((p-c)@n1(np.cross(A(0, 0, 1), c))/.17)**2+((p-c)[:, 2]/.115)**2)**1.4)[:, None]*min(.95, f['blush']*.85)*(p[:, 1] < 0)[:, None]; col = col*(1-w)+np.array(rgb(self.pal['blush'])[:3])*w
        for i, s in enumerate((-1, 1)): self.eye(i, s, f, blink)
        self.mouth(f, talk); self.extras(f)
        o = put(self.n+'.skull', v, g, self.skin, self.H, ink=.024, col=col)
        if not o.modifiers: b = o.modifiers.new('mouth', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = self.cut; b.solver = 'EXACT'
        o.modifiers[0].show_render = o.modifiers[0].show_viewport = self.open
        for i, s in enumerate((-1, 1)):
            b = [k*.86 if k > 0 else k for k in f['brow'][i]]; c = cr([(s*.13, .455+b[0]), (s*.25, .50+(b[0]+b[1])/2), (s*.38, .495+b[1]), (s*.52, .43+(b[1]+b[2])/2), (s*.62, .37+b[2])], 6); q = self.S(c[:, 0], c[:, 1], .062); t = np.linspace(0, 1, len(q)); self.part('brow%d' % i, *tube(q, np.interp(t, [0, .12, .4, 1], [.040, .058, .056, .022]), 14, flat=.62, up=(0, -1, 0)), self.browm, ink=.014)
        for k in list(bpy.data.objects):
            if k.name.startswith(self.n+'.') and k.parent == self.H and '#' not in k.name and k.name not in self.used and k.name.split('.')[1] in ('eye0', 'eye1', 'lip', 'dim0', 'dim1', 'chin', 't1', 't2', 'tongue', 'uvula', 'gorge', 'tout', 'brow0', 'brow1', 'sw0', 'sw1', 'tear0', 'tear1', 'glint0', 'glint1', 'vein0', 'vein1', 'vein2', 'vein3', 'sign?', 'signZ', 'signZ2', 'bag0', 'bag1'): show(k, False)
        lift = max(max(b) for b in f['brow']); self.hair.rotation_euler = (R(-34*max(0, lift-.12)), 0, 0); self.hair.location = (0, .10*max(0, lift-.12), .35*max(0, lift-.12)); up = f.get('hairup', 0) > .4 and not self.do; show(self.hair, not up and self.do != 'bald'); show(self.hair2, up)
        if self.do: self.hair.rotation_euler = (0, 0, 0); self.hair.location = (0, 0, 0)
        self.neck.rotation_quaternion = Euler((R(-nod), R(tilt), R(turn)), 'YXZ').to_quaternion()
        self.torso.location = (0, 0, 1.8); self.torso.rotation_quaternion = Euler((R(-bend), R(lean), R(twist)), 'YXZ').to_quaternion(); self.torso.matrix_parent_inverse = Matrix.Translation((0, 0, 0)); PIV = Matrix.Translation((0, 0, 1.8))@self.torso.rotation_quaternion.to_matrix().to_4x4()@Matrix.Translation((0, 0, -1.8)); self.torso.location = PIV.translation
        for sd, a in (('l', l), ('r', r)):
            if self.arms: self.arm(sd, **dict(REST[sd], **(ARMS[a][sd] if isinstance(a, str) else a or {})))
# ready-made arms; p in body coordinates, or in head coordinates with on='head'
def both(p, hand, fwd, palm, **k): m = lambda q: (-q[0], q[1], q[2]); return {'r': dict(p=p, hand=hand, fwd=fwd, palm=palm, **k), 'l': dict(p=m(p), hand=hand, fwd=m(fwd), palm=m(palm), **{a: (m(b) if a == 'elbow' else b) for a, b in k.items()})}
ARMS = {'down': REST, 'cheeks': both((1.02, -.62, -.92), 'claw', (-.10, -.05, 1), (-.80, .62, .05), on='head', elbow=(1, .1, -.7)), 'up': both((1.75, -.2, 4.7), 'open', (.25, 0, 1), (0, -1, 0), elbow=(1, .2, -.4)),
 'shrug': both((1.75, -.55, 3.0), 'open', (.75, -.25, .55), (0, -.55, .85), elbow=(.6, .5, -1)), 'cup': both((1.52, -.16, -.50), 'cup', (-.12, -.10, 1), (-.45, -.90, 0), on='head', elbow=(1, .2, -.6)), 'hips': both((1.02, -.18, 2.15), 'fist', (-.75, -.45, -.4), (0, .4, -1), elbow=(1, .5, 0))}
