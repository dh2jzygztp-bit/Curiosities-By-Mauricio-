"""dog3d.py: a dachshund for the 3D Shorts. A long body that bends, hangs, gets squeezed or goes stiff, ears that move, and the eyes and brows of ../faces.js (the same 32 faces as Mauricio). The example is ../../dog-hug/.

    d = Dog()                                                builds him
    d.head(p, M, expr='calm', look=(0, 0), ears=…, jaw=…)    his head: p = middle of the skull, M = 3×3 matrix (columns: his left as we see it, backwards, up): see nose_to()
    d.body(P, belly=(0, -1, 0))                              his spine, from the neck to the rump: points in the world; belly: where his tummy looks (one direction, or one per point)
    d.legs([…4 feet…])                                       front left and right, back left and right (as we see them when he looks at us)
    d.tail(direction, wag)

Head units: 1 = radius of his skull; d.s = how big that is in the world. His nose looks to −y, z is up. He has no blush and no brows of hair: his brows are the two tan spots.
"""
from stage import *
COAT, TAN, PAW, NOSE = '#9C5129', '#F8C88C', '#F8C88C', '#1D1418'
TH = 20.   # his eyes look up that much from the line of the muzzle
D2M, M2D = rot(x=TH), rot(x=-TH)   # his own directions → those of the head of Mau (where the eyes, the brows and the tears have their place), and back

# ---------------------------------------------------------------- the head
MUZ = [(0, -.40, -.30, .52), (0, -.95, -.35, .43), (0, -1.45, -.35, .355), (0, -1.84, -.32, .295)]
def under(y): return -.66-.10*(np.asarray(y)+1.2)   # height of the line of the mouth
def d_head(P):   # skull and muzzle, in his own directions
    y, z = P[..., 1], P[..., 2]; d = d_ball(P, (0, .05, .02), (.97, 1.01, .97)); d = smin(d, d_strand(P, MUZ, 6), .15)
    for s in (-1, 1): d = smin(d, d_ball(P, (s*.40, -.66, -.44), (.36, .44, .33)), .14)
    return smax(d, (under(y)-z)*(1-ss(-.55, -.15, y)).astype('f4')-3*ss(-.55, -.15, y).astype('f4'), .05)
def d_jaw(P): y, z = P[..., 1], P[..., 2]; d = d_strand(P, [(0, -.42, -.70, .30), (0, -.95, -.74, .27), (0, -1.38, -.70, .225), (0, -1.62, -.655, .18)], 6); return smax(d, z-(under(y)+.005), .03)
def proj(P, f=d_head, n=6, e=.004):   # the nearest points of a surface
    P = np.asarray(P, 'f8').copy()
    for _ in range(n): g = np.stack([f((P+q).astype('f4')).astype('f8')-f((P-q).astype('f4')).astype('f8') for q in np.eye(3)*e], -1)/(2*e); P -= g*(f(P.astype('f4')).astype('f8')/((g*g).sum(-1)+1e-9))[..., None]
    return P, g/(np.linalg.norm(g, axis=-1, keepdims=True)+1e-9)
NAZ, NEL = 480, 241
def reach_():   # how far the surface of the head is from the middle of the skull in each direction (those of the head of Mau)
    az, el = np.meshgrid(np.linspace(-math.pi, math.pi, NAZ+1), np.linspace(-math.pi/2, math.pi/2, NEL), indexing='ij'); d = np.stack([np.sin(az)*np.cos(el), -np.cos(az)*np.cos(el), np.sin(el)], -1)@M2D.T; r = np.full(az.shape, 2.7); a = np.full(az.shape, .3)
    for k in np.linspace(2.7, .5, 90): hit = d_head((d*k).astype('f4')) < 0; a = np.where((a < .31) & hit, k, a)   # the first step that is inside, coming from outside
    b = a+2.2/89
    for _ in range(14): m = (a+b)/2; q = d_head((d*m[..., None]).astype('f4')) < 0; a, b = np.where(q, m, a), np.where(q, b, m)
    return np.stack([a, a, a], -1).reshape(-1, 3), np.zeros((1, 3), 'i4')

class Snout(Mau):   # the head: the eyes, the brows, the sweat and the tears are those of Mau; the skull, the muzzle and the mouth, his own
    def __init__(self, n, s, coat, tan): self.lw = .85/s; self.col = None; self.coat, self.tan = coat, tan; super().__init__(n, body=False, skin=coat, blush=coat, hair=coat, brow=tan, badge=False)
    def pose(self, expr='neutral', look=None, blink=0., t=0., face=None, **_):
        n, H = self.n, self.H
        if self.col is None:   # the first time: the meshes
            self.tab = cached('doghead.r5', reach_)[0][:, 0].reshape(NAZ+1, NEL); v, fc = cached('doghead5', lambda: field(d_head, A(-1.15, -2.3, -1.15), A(1.15, 1.2, 1.15), .030, 2)); self.v0 = v@D2M.T; self.fc = fc; y, z, x = v[:, 1], v[:, 2], abs(v[:, 0])
            m = np.maximum(ss(-.70, -.98, y+.30*np.maximum(0, z+.12)), ss(-.38, -.62, y)*ss(-.22, -.42, z)*ss(-.05, .1, .78-x)); top = np.exp(-(x/.15)**4)*ss(-.26, -.10, z)*ss(-1.62, -1.25, y); self.col = mix(np.tile(C0(self.coat), (len(v), 1)), C0(self.tan), (m*(1-.0*top))[:, None]); in_ = ss(.03, .0, z-under(y))*ss(-.50, -.62, y)*ss(.26, .20, x)*ss(-1.72, -1.60, y); self.col = mix(self.col, C0('#7E2130'), in_[:, None]); self.sn = empty(n+'.sn', H); self.sn.rotation_mode = 'QUATERNION'; self.sn.rotation_quaternion = Matrix(D2M.tolist()).to_quaternion()
            for k in ('.hair', '.hairup', '.ear-1', '.ear1', '.cut'): show(bpy.data.objects[n+k], False)
        f = dict(DEF, **FACES[expr]); f.update(dict(blush=0, dread=0, hairup=0, joy=0, eyex=.07)); f.update(face or {}); f['t'] = t; self.f = f; self.used = set(); self.open = False
        if look is not None: f['look'] = look
        f['look'] = (f['look'][0], f['look'][1]-.42); tn = f.get('tint'); self.lid0 = mat(n+'.lid', self.coat, .55, .3, coat=.05)
        for i, s in enumerate((-1, 1)): self.eye(i, s, f, blink)
        self.extras(f); put(n+'.skull', self.v0, self.fc, mat(n+'.skin', self.coat, .55, .3, coat=.05, sheen=.15, attr='Col'), H, ink=.026*self.lw/.85, col=self.col)
        for i, s in enumerate((-1, 1)):   # the two tan spots: they move like brows
            b = [k*.86 if k > 0 else k for k in f['brow'][i]]; c = cr([(s*.21, .47+b[0]), (s*.33, .52+(b[0]+b[1])/2), (s*.47, .50+b[1]), (s*.58, .43+(b[1]+b[2])/2)], 6); q = self.S(c[:, 0], c[:, 1], .030); u = np.linspace(0, 1, len(q)); self.part('brow%d' % i, *tube(q, np.interp(u, [0, .25, .6, 1], [.075, .098, .088, .050]), 16, flat=.55, up=q.mean(0)), self.browm, ink=.012*self.lw)
        for k in list(bpy.data.objects):
            if k.name.startswith(n+'.') and k.parent == H and '#' not in k.name and k.name not in self.used and k.name.split('.')[1] in ('eye0', 'eye1', 'sw0', 'sw1', 'tear0', 'tear1', 'glint0', 'glint1', 'vein0', 'vein1', 'vein2', 'vein3', 'sign?', 'signZ', 'signZ2', 'bag0', 'bag1'): show(k, False)
    def deform(self, p):   # place of a point of the unit ball on his real head
        p = np.asarray(p, 'f8'); l = np.linalg.norm(p, axis=-1)+1e-9; a = (np.arctan2(p[..., 0], -p[..., 1])+math.pi)/(2*math.pi)*NAZ; b = (np.arcsin(np.clip(p[..., 2]/l, -1, 1))+math.pi/2)/math.pi*(NEL-1); i, j = np.clip(a.astype(int), 0, NAZ-1), np.clip(b.astype(int), 0, NEL-2); u, w = a-i, b-j; T = self.tab; r = (T[i, j]*(1-u)+T[i+1, j]*u)*(1-w)+(T[i, j+1]*(1-u)+T[i+1, j+1]*u)*w; return p*r[..., None]

def nose_to(d, up=(0, 0, 1), roll=0.):   # 3×3 matrix for Dog.head: his nose points to d and the top of his head looks to `up`
    return facing(d, up, roll)
class Dog:
    def __init__(self, n='dog', s=.60, coat=COAT, tan=TAN, collar='#E5342B', seg=56):
        self.n, self.s, self.seg = n, s, seg; self.m = Snout(n, s, coat, tan); self.ink = .026; self.fur = mat(n+'.fur', coat, .62, .25, sheen=.25, attr='Col'); self.coat, self.tan = C0(coat), C0(tan); self.earm = mat(n+'.earm', '#FFFFFF', .62, .25, sheen=.25, attr='Col'); self.ec = C0(coat)*.62
        self.nosem = mat('dognose', NOSE, .34, .35, coat=.25, coatr=.12); self.red = mat(n+'.collar', collar, .45, .3, coat=.2); self.gold = mat('tag', '#FFC933', .25, .6, coat=.6); self.mouthm = mat('dogmouth', '#9A2A3A', .45, .3, coat=.2)
        v, f = cached('dogjaw3', lambda: field(d_jaw, A(-.45, -2.0, -1.15), A(.45, .05, -.30), .020, 2)); up = ss(-.035, -.005, v[:, 2]-under(v[:, 1])); self.jv, self.jf = v-A(0, -.45, -.66), f; self.jc = mix(np.tile(self.tan, (len(v), 1)), C0('#9A2A3A'), up[:, None])
    # ---- head
    def head(self, p, M, s=None, sq=(1, 1, 1), expr='neutral', ears=None, jaw=0., smile=0., teeth=0., tongue=None, line=True, nose=True, fang=.5, **face):
        """p: middle of the skull in the world; jaw: degrees that the mouth is open; smile: 1 … −1; teeth: how much of them shows with the mouth closed (a growl); fang: how big they are (0 none, .5 a good dog, 1 one that bites); tongue: None = inside, (side, length) = hanging out; ears: dict(l=…, r=…) or one for both, see ear()"""
        m = self.m; s = s or self.s; self.p, self.M, self.k = np.asarray(p, 'f8'), np.asarray(M, 'f8'), s; m.pose(expr=expr, **face); B = Matrix((self.M@M2D@np.diag(sq)).tolist()).to_4x4(); m.root.matrix_local = Matrix.Translation(V(self.p))@B@Matrix.Diagonal((s/1.13,)*3+(1,))@Matrix.Translation((0, 0, -3.95-1.13)); iw = self.ink/s; n, N = self.n, m.sn
        put(n+'.nose', *ball((0, -2.07, -.20), A(.215, .165, .165), 40, 26), self.nosem, N, ink=iw*.8); a = np.linspace(.4, 1, 8)
        E = ears or {}; E = E if 'l' in E or 'r' in E else dict(l=E, r=E)
        for i, sd in enumerate('lr'): self.ear(i, **E.get(sd, {}))
        # the line of the closed mouth: under the nose, two arches and back along the cheeks
        k = smile; side = [(.0, -2.16, -.40), (.0, -2.13, -.50), (.07, -2.10, -.565), (.17, -2.02, -.585), (.26, -1.84, -.565), (.33, -1.52, -.585), (.40, -1.16, -.600+.04*k), (.50, -.90, -.545+.10*k), (.60, -.74, -.455+.17*k)]; G = []
        for sg in (-1, 1): q, nn = proj(cr([(x*sg, y, z) for x, y, z in side], 5)); u = np.linspace(0, 1, len(q)); G.append(tube(q+nn*.006, .026*m.lw*np.interp(u, [0, .1, .85, 1], [.8, 1, 1, .55]), 10, cap=3))
        o = put(n+'.line', *join(*G), m.black, N); show(o, line)
        # the lower jaw turns around its hinge
        J = empty_(n+'.jaw', N); J.location = (0, -.45, -.66); J.rotation_mode = 'XYZ'; J.rotation_euler = (R(jaw), 0, 0); put(n+'.jawb', self.jv, self.jf, mat(n+'.jawm', '#FFFFFF', .55, .3, coat=.05, sheen=.15, attr='Col'), J, ink=iw, col=self.jc); op = jaw > 4
        T = [];   # teeth: fangs and little ones along both edges
        for sg in (-1, 1):
            for x, y, l, r in ((.20, -1.80, .25, .075), (.075, -1.93, .11, .062), (.275, -1.55, .13, .075), (.315, -1.30, .13, .078), (.35, -1.05, .12, .075))[:5 if fang > .9 else 3 if fang > .7 else 2]: T.append(cone((sg*x, y, float(under(y))+.06), (sg*x*.97, y-.02, float(under(y))+.05-l*fang-.04), r*(.5+.5*fang)))
        o = put(n+'.up', *join(*T), m.toothm, N, ink=iw*.35); show(o, (op or teeth > 0) and fang > 0); T = []
        for sg in (-1, 1):
            for x, y, l, r in ((.15, -1.60, .19, .062), (.055, -1.67, .09, .050), (.20, -1.38, .10, .066), (.23, -1.15, .10, .068))[:4 if fang > .9 else 3 if fang > .7 else 2]: z = float(under(y)); T.append(cone((sg*x, y+.45, z-.05+.66), (sg*x, y+.43, z+l*fang+.66), r*(.5+.5*fang)))
        o = put(n+'.lo', *join(*T), m.toothm, J, ink=iw*.35); show(o, op and fang > 0)
        g = [(0, -.05, .02), (0, -.35, .07), (0, -.75, .06), (0, -1.02, .05)]; w = [.14, .17, .165, .13]
        if tongue: x, l = tongue; g = [(0, -.35, .05), (0, -.80, .05), (x*.5, -1.14, .04), (x, -1.30, -.02), (x*1.05, -1.36, -.02-l*.5), (x*1.05, -1.34, -.02-l)]; w = [.14, .17, .165, .16, .165, .12]
        c = cr(g, 6); o = put(n+'.tongue', *tube(c, np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(w)), w), 24, flat=.42, up=(0, .3, 1) if not tongue else np.linspace((0, .2, 1), (0, -1, .25), len(c)), cap=7), m.tongm, J, ink=iw*.6); show(o, op or bool(tongue)); show(bpy.data.objects[n+'.nose'], nose); return self
    def hp(self, q): return self.p+self.M@(np.asarray(q, 'f8')*self.k)   # a point of the head, in his own directions → the world
    def ear(self, i, lift=0., back=0., sway=0., curl=0., size=1., g=None, k=1.):
        """lift: degrees it goes up (0 hangs, 80 straight to the side, 150 up); back: 0 … 1 pinned back against the neck; sway: degrees that the tip lags to the side; curl: degrees the tip bends. g: instead of all that, the direction of the world in which it falls (for a head that is not level: he hangs, he looks up, or his ears go flat: g = backwards); k: how much of g, the rest is as without it"""
        s = (-1, 1)[i]; n = 7; L = .255*size; b = A(s*.70, .12-.10*back, .60-.06*back); o = A(s*math.cos(R(78*back)), math.sin(R(78*back)), 0); a = [118, 62, 20, 6, 0, -4, -6]; P = [b-o*.10]; q = b.copy(); up = []
        for j in range(n): u = j/(n-1); w = R(a[j]*(1-.45*back)+lift*(1-.10*u)+sway*s*u*u+curl*u*u+14*back); q = q+(o*math.sin(w)+A(0, 0, -math.cos(w)))*L; P.append(q.copy()); up.append(o*math.cos(w)+A(0, 0, math.sin(w)))
        if g is not None:
            G, o, c = n1(self.M.T@np.asarray(g, 'f8')), n1(A(s*.95, .15, .30)), A(0, .05, .02); b = A(s*.70, .12, .60); q = b*1.; Q = [b-o*.14]; un = []
            for j in range(n):
                w = (.45, .80, .97, 1, 1, 1, 1)[j]; e = n1(o*(1-w)+G*w); p = q+e*L
                for _ in range(3): r = np.linalg.norm(p-c); p = c+(p-c)*max(1, 1.10/r); p = q+n1(p-q)*L   # it does not go into the skull
                e = n1(p-q); q = p; Q.append(q.copy()); m = n1(q-c); m = m-e*(m@e); un.append(n1(m+o*.25))
            P = [lerp(x, y, k) for x, y in zip(P, Q)]; up = [n1(lerp(x, y, k)) for x, y in zip(up, un)]
        C = cr(P, 5); up = np.array([up[0]]+up); up = np.stack([np.interp(np.linspace(0, 1, len(C)), np.linspace(0, 1, n+1), up[:, j]) for j in range(3)], 1); u = np.linspace(0, 1, len(C)); r = np.interp(u, [0, .12, .35, .62, .82, .94, 1], [.13, .20, .30, .36, .33, .22, .10])*size; r = np.convolve(np.pad(r, 2, 'edge'), np.ones(5)/5, 'valid'); v, f = tube(C, r, 32, flat=.24, up=up, cap=6); col = np.tile(self.ec, (len(v), 1))
        put(self.n+'.dear%d' % i, v, f, self.earm, self.m.sn, ink=self.ink/self.k, col=col)
    # ---- body
    def body(self, P, belly=(0, -1, 0), r=1., squeeze=None, n=72, collar=.085, rad=None):
        """P: points from the neck to the rump (the first inside his head). squeeze: f(u) → how thick he is at u (0 neck … 1 rump)"""
        P = np.asarray(P, 'f8'); c = cr(P, 14); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; u = np.linspace(0, 1, n); C = np.stack([np.interp(u*l[-1], l, c[:, j]) for j in range(3)], 1); self.len = l[-1]
        b = np.asarray(belly, 'f8'); b = np.tile(b, (n, 1)) if b.ndim == 1 else np.stack([np.interp(u, np.linspace(0, 1, len(b)), b[:, j]) for j in range(3)], 1); k = self.s/.60; rr = np.interp(u, *zip(*(rad or BODY)))*k*r; rr = np.convolve(np.pad(rr, 4, 'edge'), np.ones(9)/9, 'valid')
        if squeeze: rr = rr*np.array([squeeze(x) for x in u])
        T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-12; b = b-T*(b*T).sum(1, keepdims=True); b /= np.linalg.norm(b, axis=1, keepdims=True)+1e-12; self.C, self.T, self.b, self.rr, self.u = C, T, b, rr, u; self.side = np.cross(T, b); cap = 9; v, f = tube(C, rr, self.seg, up=b, cap=cap)
        an = np.arange(self.seg)*2*math.pi/self.seg; U = np.concatenate([np.zeros(cap), u, np.ones(cap)]); bl = np.sin(an)[None]; m = np.maximum(ss(.30, .62, bl)*(ss(.02, .07, U)*ss(.40, .30, U))[:, None], ss(.72, .90, bl)*ss(.30, .36, U)[:, None]*ss(1.0, .95, U)[:, None]); col = mix(np.tile(self.coat, (len(U)*self.seg, 1)), self.tan, m.reshape(-1)[:, None]); put(self.n+'.body', v, f, self.fur, None, ink=self.ink, col=col)
        if collar: i = collar*(n-1); c0, t0, b0, r0 = self.at(collar); s0 = np.cross(t0, b0); a = np.arange(48)*2*math.pi/48; put(self.n+'.ring', *tube(c0+(np.cos(a)[:, None]*s0+np.sin(a)[:, None]*b0)*r0*1.05, .058*k, 14, closed=True, up=t0), self.red, None, ink=.016); q = c0+b0*(r0*1.05+.10*k)+t0*.09*k; v, f = lathe(corners([(.005, -.022), (.115, -.022), (.115, .022), (.005, .022)], .012), 30); M = frame(b0, -t0); put(self.n+'.tag', (v*k)@M.T+q, f, self.gold, None, ink=.014)
        return self
    def at(self, u):   # middle, direction, belly and thickness of the body at u
        g = lambda X: np.array([np.interp(u, self.u, X[:, j]) for j in range(3)]); return g(self.C), n1(g(self.T)), n1(g(self.b)), float(np.interp(u, self.u, self.rr))
    def skin(self, u, a=0.): c, t, b, r = self.at(u); s = np.cross(t, b); return c+(b*math.cos(R(a))+s*math.sin(R(a)))*r, b*math.cos(R(a))+s*math.sin(R(a))   # a point of his skin: a = 0 the tummy, 90 his side
    def legs(self, F, at=(.27, .90), bend=None, toes=None, thick=1., out=.52, low=.42):
        """F: the four paws in the world (None = no leg). bend: how the knee goes (a vector each). toes: where the paws point"""
        k = self.s/.60*thick
        for i, p in enumerate(F):
            nm = self.n+'.leg%d' % i; o = bpy.data.objects.get(nm)
            if p is None:
                if o: [show(bpy.data.objects[self.n+'.%s%d' % (x, i)], False) for x in ('leg', 'paw', 'toe', 'pad')]
                continue
            back = i > 1; c, t, b, r = self.at(at[back]); s = np.cross(t, b)*(1 if i % 2 == 0 else -1); h = c+s*r*out+b*r*low; p = np.asarray(p, 'f8'); e = np.asarray(bend[i], 'f8') if bend is not None and bend[i] is not None else t*(.10 if back else -.06); mid = lerp(h, p, .52)+e; C = cr([h-(mid-h)*.05, lerp(h, mid, .55)+e*.12, mid, lerp(mid, p, .6), p], 7); u = np.linspace(0, 1, len(C)); rr = np.interp(u, [0, .3, .62, 1], [.235, .205, .145, .125] if back else [.20, .18, .145, .125])*k; v, f = tube(C, rr, 26, cap=5); cap = 5; U = np.repeat(np.concatenate([np.zeros(cap), u, np.ones(cap)]), 26); col = mix(np.tile(self.coat, (len(v), 1)), self.tan, ss(.42, .62, U)[:, None]); d = np.linalg.norm(v-c-t*((v-c)@t)[:, None], axis=1); ink = self.ink*ss(r*.72, r*1.02, d)
            show(put(nm, v, f, self.fur, None, ink=list(ink), col=col), True); w = n1(np.asarray(toes[i] if toes is not None and np.ndim(toes) == 2 else toes if toes is not None else -t, 'f8')); z = n1(C[-2]-C[-1]); w = n1(w-z*(w@z)*.85); x = n1(np.cross(w, z)); z = np.cross(x, w); M = np.stack([x, -w, z], 1); v, f = ball((0, 0, 0), A(.165, .225, .125)*k, 30, 20); q = p+w*.07*k; show(put(self.n+'.paw%d' % i, v@M.T+q, f, mat(self.n+'.pawm', '#FFFFFF', .6, .25, sheen=.25, attr='Col'), None, ink=self.ink, col=np.tile(self.tan, (len(v), 1))), True); G = []
            for x0 in (-.055, .055): a = np.linspace(.15, 1.05, 8); G.append(tube(np.stack([0*a+x0*k, -.226*k*np.cos(a)*math.sqrt(1-(x0/.165)**2), .126*k*np.sin(a)*math.sqrt(1-(x0/.165)**2)], 1)@M.T+q, .011*k, 8, cap=2))
            show(put(self.n+'.toe%d' % i, *join(*G), self.m.black, None), True); G = [ball((0, .03*k, -.112*k), A(.078, .066, .026)*k, 20, 10)]+[ball((x0*k, y0*k, -.098*k), A(.030, .040, .020)*k, 16, 8) for x0, y0 in ((-.098, -.075), (-.036, -.130), (.036, -.130), (.098, -.075))]; v, f = join(*G); show(put(self.n+'.pad%d' % i, v@M.T+q, f, mat('dogpad', '#8A5248', .6, .3), None), True)   # the pads under it
        return self
    def tail(self, d=None, wag=0., L=.95, curl=.35):
        """d: where it points; wag: degrees to the side"""
        c, t, b, r = self.at(1.); k = self.s/.60; s = np.cross(t, b); d = n1(np.asarray(d if d is not None else t*.6-b*.8, 'f8')); w = R(wag); d = d*math.cos(w)+s*math.sin(w); q = c+t*r*.55-b*r*.35; P = cr([q-d*.15, q+d*L*.28*k, q+d*L*.62*k+s*math.sin(w)*.12, q+n1(d+s*math.sin(w)*.6-b*curl)*L*k], 8); put(self.n+'.tailb', *tube(P, np.interp(np.linspace(0, 1, len(P)), [0, .5, 1], [.115, .085, .035])*k, 18, cap=5), mat(self.n+'.tailm', '#%02X%02X%02X' % tuple(int(round(255*(12.92*x if x <= .0031308 else 1.055*x**(1/2.4)-.055))) for x in self.coat), .62, .25, sheen=.25), None, ink=self.ink); return self
    def show(self, on):
        for o in list(bpy.data.objects):
            if o.name.startswith(self.n+'.') and not on: o.hide_render = True
BODY = ((0, .27), (.07, .27), (.16, .33), (.26, .435), (.40, .42), (.58, .385), (.76, .41), (.90, .425), (.97, .36), (1, .30))   # thickness of the body, from the neck to the rump (for s = .60)
def empty_(name, parent): return bpy.data.objects.get(name) or empty(name, parent)
def cone(a, b, r, seg=14):   # a tooth from a to b
    a, b = A(*a), A(*b); k = np.linspace(0, 1, 7); return tube(a+(b-a)*k[:, None], r*np.sqrt(np.clip(1-k**1.7, .004, 1)), seg, cap=2)
