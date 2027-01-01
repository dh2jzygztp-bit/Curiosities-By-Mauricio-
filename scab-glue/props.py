"""Things and places of the scab Short, in Blender: Mauricio in pyjamas with a leg that bends, the bed, the sheet, the scab, the blood with its hard hat, the glue, the new skin in socks…
scene.py uses them. Units and axes: Mauricio-New-Plantels/blender3d/README.md
"""
from stage import *
from cloth import *

# ---------------------------------------------------------------- a bare leg that bends: hip at the origin, knee up, foot flat; it lies in the plane x = 0 and looks to −y like him
SK, SK2, RED, REDD, AMBER, AMBERD, PINK, PINKD, CRUST, CRUSTD, SHEET, SHEETD = '#FBF6F2', '#F2B8AC', '#E5262E', '#9E1420', '#FFB21E', '#E8850C', '#FFA9BC', '#F27E9A', '#8E3B20', '#5A2212', '#4FA8F0', '#FFFFFF'
class Leg:
    """a: how high the thigh points (degrees), b: how much the shin leans forward from the vertical (+ = the foot nearer to the viewer)"""
    def __init__(self, a=48., b=8., la=1.55, lb=1.42):
        self.K = K = A(0, -la*math.cos(R(a)), la*math.sin(R(a))); self.F = F = K+lb*A(0, -math.sin(R(b)), -math.cos(R(b))); self.key = 'leg%.1f,%.1f,%.2f,%.2f' % (a, b, la, lb); t, s = n1(K), n1(F-K); back = n1(np.cross(A(1, 0, 0), s)); back = back if back[1] > 0 else -back; up = n1(np.cross(t, A(1, 0, 0))); up = up if up[2] > 0 else -up
        self.thigh = [tuple(p)+(r,) for p, r in ((K*-.10, .34), (K*.25, .345), (K*.60, .31), (K*.88, .262), (K*.985, .245))]; self.shin = [tuple(p)+(r,) for p, r in ((K*.99-back*.0, .240), (K+s*lb*.14+back*.015, .225), (K+s*lb*.34+back*.055, .232), (K+s*lb*.58+back*.03, .192), (K+s*lb*.82, .148), (F, .142))]
        self.pat = K+n1(n1(t)*.6-n1(s)*.35)*.055-back*.04; self.heel = F+A(0, .085, -.085); f = self.f0 = F+A(0, 0, -.10); self.foot = [[(-.045, .02, .0, .125), (-.075, -.22, -.03, .108), (-.085, -.44, -.062, .092)], [(.045, .02, .0, .125), (.070, -.20, -.035, .102), (.095, -.38, -.070, .082)]]; self.toes = [(-.142, -.61, .092), (-.034, -.645, .066), (.050, -.615, .062), (.124, -.565, .057), (.188, -.50, .052)]
        self.n = n1(-back*.80+t*.42); self.out = back   # where the wound looks
    def f(self, P):
        K, f0 = self.K, self.f0; d = smin(d_strand(P, self.thigh, 6), d_strand(P, self.shin, 6), .07); d = smin(d, d_ball(P, self.pat, (.205, .20, .215)), .10); d = smin(d, d_ball(P, self.heel, (.135, .15, .120)), .06)
        for q in self.foot: d = smin(d, d_strand(P, [tuple(A(*k[:3])+f0)+(k[3],) for k in q], 5), .07)
        for x, y, r in self.toes: d = smin(d, d_strand(P, [tuple(A(x*.9, y+.15, -.080+r*.2)+f0)+(r*.80,), tuple(A(x, y, -.105+r*.35)+f0)+(r,)], 4), .010)
        return smax(d, (f0[2]-.150)-P[..., 2], .03)
    def mesh(self): lo = np.minimum(self.K, self.F)-A(.45, 1.0, .40); hi = np.maximum(np.maximum(self.K, self.F), 0)+A(.45, .45, .42); return cached(self.key+'.%.4f' % float(self.f(np.array([[.1, -.3, .2], [.2, -.9, .3], [.05, -.5, .6]], 'f4')).sum()), lambda: field(self.f, lo, hi, .021, 2))
    def grad(self, p, e=.004): return np.stack([self.f((p+q).astype('f4')).astype('f8')-self.f((p-q).astype('f4')).astype('f8') for q in np.eye(3)*e], -1)/(2*e)
    def rings(self, Rm=.62, nr=78, na=144, at=None):   # rings around the wound that lie on the skin: nr × na × 3, their normals, and their distance to the middle. at: another middle (a point near the skin)
        def make():
            p = (self.pat if at is None else np.asarray(at, 'f8'))+self.n*.24
            for _ in range(30): g = self.grad(p[None])[0]; p = p-g*float(self.f(p[None].astype('f4'))[0])/(g@g+1e-9)*.8
            n = n1(self.grad(p[None])[0]); u = n1(np.cross(A(0, 0, 1), n)); w = np.cross(n, u); a = np.arange(na)*2*math.pi/na; T = np.cos(a)[:, None]*u+np.sin(a)[:, None]*w; q = np.tile(p, (na, 1)); Q, N = [q], [np.tile(n, (na, 1))]; s = Rm/(nr-1)
            for _ in range(nr-1):
                q = q+T*s
                for _ in range(3): g = self.grad(q); q = q-g*(self.f(q.astype('f4')).astype('f8')/((g*g).sum(1)+1e-9))[:, None]
                g = self.grad(q); g /= np.linalg.norm(g, axis=1, keepdims=True); T = T-g*(T*g).sum(1, keepdims=True); T /= np.linalg.norm(T, axis=1, keepdims=True); Q.append(q); N.append(g)
            Q, N = np.array(Q), np.array(N); k = np.array([.15, .7, .15])
            for _ in range(10):   # the rays bunch up on the far side of a round knee: a little order
                M = Q.copy(); M[1:-1] = (Q[:-2]+Q[2:]+np.roll(Q, 1, 1)[1:-1]+np.roll(Q, -1, 1)[1:-1])/4; M = M-N*((M-Q)*N).sum(-1, keepdims=True); Q[1:-1] = lerp(Q[1:-1], M[1:-1], .5)
            return np.concatenate([Q.reshape(-1, 3), N.reshape(-1, 3)]), np.zeros((1, 3), 'i4')
        v, _ = cached(self.key+'rings%s' % ((Rm, nr, na, None if at is None else tuple(np.round(at, 3))),)+'%.4f' % float(self.f(np.array([[.1, -.3, .2], [.2, -.9, .3], [.05, -.5, .6]], 'f4')).sum()), make); k = nr*na; return v[:k].reshape(nr, na, 3), v[k:].reshape(nr, na, 3), np.linspace(0, Rm, nr)

def skinmat(): return mat('skin', SK, .42, .35, coat=.12, attr='Col')
def wound(L, name='wound', par=None, D=None, r0=.15, lam=.15, kind='raw', dent=0., puff=0., th=.05, t=0., wob=0.):   # the skin of the knee around the wound. D: how far (a vector, in the leg's own directions) the glued spot is pulled away: the skin follows like chewing gum, and on the far side it slides over the knee without sinking into it (or the leg shows through, with a torn edge). kind: what is in the middle: 'raw' (a red hole), 'glue' (a dry clot), 'pink' (new skin), 'none'
    Q, N, r = L.rings(); w = np.where(r < r0, 1, np.exp(-(np.maximum(r, r0)-r0)/lam))*(1-ss(.74*r[-1], .97*r[-1], r)); a = np.arange(Q.shape[1])*2*math.pi/Q.shape[1]; P = Q.copy(); k = r[:, None]
    if D is not None:
        D = np.asarray(D, 'f8'); l = np.linalg.norm(D); go = w[:, None, None]*D; P = P+go-N*np.minimum(0, (go*N).sum(-1, keepdims=True))*ss(.22, .42, r)[:, None, None]; fold = .018*min(1, l)*np.sin(9*a+1.3)[None]*(ss(.02, .12, r-r0)*(1-ss(.30, .52, r)))[:, None]; P = P+N*fold[..., None]
        if wob: P = P+N*(wob*np.sin(r*30-t*60)*(1-ss(.4, .6, r))*ss(.02, .1, r-r0))[:, None, None]
    P = P+N*(puff*np.exp(-((r-.19)/.055)**2)-dent*(1-ss(.10, .185, r)))[:, None, None]
    P = P-N*(.008*np.clip((r-.86*r[-1])/(.14*r[-1]), 0, 1)**3)[:, None, None]; e = .012*np.sin(5*a+.6)+.010*np.sin(8*a+2.1); q = k+e[None]; col = np.tile(C0(SK), (*Q.shape[:2], 1)); lay = lambda c, m: col*(1-m[..., None])+C0(c)*m[..., None]
    if kind != 'none':
        col = lay('#F7A79B', .75*(1-ss(.17, .36, q)))
        if D is not None: col = lay('#F28E80', .55*np.minimum(1, l/.9)*(w[:, None]*(1-w[:, None])*4)*np.ones_like(q))
        if kind == 'raw': col = lay('#C81E26', 1-ss(.150, .172, q)); col = lay('#8E0F1A', .85*(1-ss(.02, .13, q)))
        elif kind == 'glue': col = lay('#D8323A', 1-ss(.225, .250, q)); col = lay('#A81E28', .8*(1-ss(.10, .21, q)))
        elif kind == 'pink': col = lay('#FF9DB0', .9*(1-ss(.12, .175, q)))
    nr, na = Q.shape[:2]; I = np.arange(nr*na).reshape(nr, na); J = np.roll(I, -1, 1); f = np.stack([I[:-1], I[1:], J[1:], J[:-1]], -1).reshape(-1, 4); s_ = 1 if np.einsum('i,i', np.cross(Q[1, na//4]-Q[0, 0], Q[1, na//2]-Q[0, 0]), N[0, 0]) > 0 else -1; f = f if s_ > 0 else f[:, ::-1]; n = nr*na; B = P-N*th*(1-w[:, None, None]*.0); v = np.concatenate([P.reshape(-1, 3), B.reshape(-1, 3)]); rim = np.stack([I[-1], I[-1]+n, J[-1]+n, J[-1]], 1); rim = rim if s_ > 0 else rim[:, ::-1]
    put(name, v, [f, f[:, ::-1]+n, rim], skinmat(), par, ink=list(np.concatenate([np.repeat(.022*(1-ss(.55, .605, r)), na), np.zeros(n)])), col=np.concatenate([col.reshape(-1, 3)]*2)); return P[0].mean(0)
def under_wound(L, v, f, k0=.52):   # the leg without the skin that wound() draws: they overlap in a narrow ring, so no seam is seen
    from scipy.spatial import cKDTree
    Q, N, r = L.rings(); d, i = cKDTree(Q.reshape(-1, 3)).query(v); hide = (r[i//Q.shape[1]] < k0) & (d < .05); f = f[~hide[f].all(1)]; use = np.unique(f); m = np.full(len(v), -1); m[use] = np.arange(len(use)); return v[use], m[f]
def shorts(name, L, par, m, k=.52):   # one leg of the pyjama shorts around the thigh
    t = n1(L.K); u = A(1, 0, 0); w = np.cross(t, u); n = np.linalg.norm(L.K); a = np.arange(64)*2*math.pi/64; R_ = [(-.12, .30), (-.06, .40), (.10, .425), (.30, .415), (k-.06, .425), (k-.015, .435), (k, .430), (k+.004, .405), (k-.03, .385), (k-.14, .375), (k-.15, .20)]; P = cr([(z, r) for z, r in R_], 4)
    put(name, *loft([t*z*n+(u*np.cos(a)[:, None]+w*np.sin(a)[:, None])*(r*(1+.018*np.sin(5*a+z*7))[:, None]) for z, r in P]), m, par, ink=.022)

# ---------------------------------------------------------------- the bed: the mattress has its top at z = 0, its head at y = +1.4; the viewer looks from its foot
WALL, WALLN = '#FFC98A', '#33407E'
def bed(night=False, y1=2.2, y0=-6.4, hw=2.75):
    cyc(WALLN if night else WALL, y1+1.3, -1.9); wood, wood2 = mat('wood', '#C9794A', .62, .25), mat('wood2', '#A2572F', .62, .25)
    o = put('mattress', *box(hw, (y1-y0)/2, .46, 9, .16, 6, 96), mat('mattress', '#FFF3DE', .85, .15, sheen=.2), ink=.028); o.location = (0, (y1+y0)/2, -.46)
    P = lambda k: [(-hw-.12+k, -1.5), (-hw-.12+k, 2.10-k), (-hw*.80, 2.62-k), (-hw*.4, 2.92-k), (0, 3.02-k), (hw*.4, 2.92-k), (hw*.80, 2.62-k), (hw+.12-k, 2.10-k), (hw+.12-k, -1.5)]; c = lambda k: np.concatenate([[P(k)[0]], cr(P(k)[1:-1], 6), [P(k)[-1]]])
    put('board', *slab(c(0), lambda x, z: y1+.36, .30, .22), wood2, ink=.028); put('board2', *slab(c(.24), lambda x, z: y1+.36, .345, .22), wood, ink=.012)
    for s in (-1, 1): put('post%d' % s, *lathe(corners([(.02, -1.6), (.17, -1.6), (.17, 2.45), (.11, 2.52), (.13, 2.60), (.22, 2.74), (.20, 2.92), (.10, 3.02), (.01, 3.04)], .05), 40), wood2, ink=.026).location = (s*(hw+.16), y1+.22, 0)
def pillows(y1=2.2):   # two, leaning on the headboard
    for q, x, z, a in (('pillow1', -1.46, .72, 7), ('pillow2', 1.46, .74, -8)): pillow(q, (x, y1-.50, z), rot(58)@turn_z(a), 1.12)
def pillow(name='pillow', p=(0, 1.62, .55), B=None, k=1., col='#F4F7FF'):   # lies in its own x–y plane: fat in the middle, with four pointed ears
    n = 72; a = np.linspace(-1, 1, n); a = np.sign(a)*(1-(1-abs(a))**1.35); X, Y = np.meshgrid(a, a, indexing='ij'); b = lambda q: np.clip(1-q*q, 0, 1); e = (b(X)*b(Y))**.40; x, y = X*1.12*(1-.13*b(Y)*abs(X)**2), Y*.80*(1-.13*b(X)*abs(Y)**2); rr = np.hypot(np.maximum(abs(X)-.80, 0), np.maximum(abs(Y)-.74, 0)); g_ = np.minimum(1, .2/np.maximum(rr, .2)); x, y = x*(.965+.035*g_), y*(.955+.045*g_); wr = .016*np.sin(9*np.arctan2(Y, X)+2*X)*(ss(.35, .85, np.maximum(abs(X), abs(Y)))); z = (.44+wr)*e
    v = np.concatenate([np.stack([x, y, z+.012], -1).reshape(-1, 3), np.stack([x, y, -z*.8-.012], -1).reshape(-1, 3)]); I = np.arange(n*n).reshape(n, n); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); E = np.concatenate([I[0], I[1:, -1], I[-1, -2::-1], I[-2:0:-1, 0]]); g = np.roll(E, -1)
    return place(put(name, v, [q, q[:, ::-1]+n*n, np.stack([E, g, g+n*n, E+n*n], 1)], mat('pillow', col, .8, .15, sheen=.3), ink=.026), p, B, k)
def table(x=3.75, y=.6, z=.35):   # the night table, with a lamp
    o = put('table', *box(.72, .62, .07, 7, .05, 5), mat('wood', '#C9794A', .62, .25), ink=.026); o.location = (x, y, z); o = put('tablef', *box(.60, .52, .9, 7, .04, 3), mat('wood2', '#A2572F', .62, .25), ink=.024); o.location = (x, y, z-.95)

# ---------------------------------------------------------------- Mauricio in pyjamas, sitting on the bed
class Sitter:
    """m = the Mauricio; legs[1] = the bent one (the viewer's right), with the wound. Z: how far he sinks"""
    Z = -1.50
    def __init__(self, L=None, other=None, Z=None, jacket='#4FB07A', jacketd='#FFFFFF', pants='#FF9A3C'):
        self.Z = self.Z if Z is None else Z; m = self.m = Mau('mau', jacket=jacket, jacketd=jacketd, shirt=SK, pants=pants, badge=False); n = m.n; self.L = L or Leg(); self.O = other
        for k in ('.leg', '.shoe', '.sole'):
            for s in (-1, 1): show(bpy.data.objects[n+k+str(s)], False)
        for k in ('.band', '.pocket', '.pocket.line'):
            if bpy.data.objects.get(n+k): show(bpy.data.objects[n+k], False)
        put(n+'.nape', *loft([sq(.30, .325, 3.80, 2.3), sq(.283, .288, 3.862, 2.1), sq(.270, .272, 3.93, 2.)]), mat('neck'+m.K, m.pal['skin'], .42, .35, coat=.12), m.torso, None)   # bare neck down to the pyjamas
        put(n+'.bib', *slab(dense([(-.275, 3.862), (0, 3.862), (.275, 3.862), (.20, 3.56), (-.20, 3.56)]), lambda x, z: m.front(x, min(z, 3.80))-.008, .012, .05), m.shirt, m.torso, None)   # skin under the points of the collar, where a bit of green showed
        P = m.pants; put('hipsm', *ball((0, .02, 1.70), (.70, .53, .36), 56, 34), P, m.root, ink=.022); self.e = {}
        if other is None: put('leg-1.s', *tube(cr([(-.34, .0, 1.80), (-.52, -.75, 1.86), (-.68, -1.6, 1.84)], 8), [.36]*17, 48), P, m.root, ink=.022)   # the other leg goes under the sheet
        for s, l in ((1, self.L), (-1, other)):
            if l is None: continue
            e = self.e[s] = empty('leg%d' % s, m.root); v, f = l.mesh()
            if s < 0: v, f = v*A(-1, 1, 1), f[:, ::-1]
            else: v, f = under_wound(l, v, f)
            put('leg%d.m' % s, v, f, skinmat(), e, ink=.022, col=np.tile(C0(SK), (len(v), 1))); shorts('leg%d.s' % s, l, e, P)
    def legat(self, s=1, hip=(.40, -.08, .505), turn=0., lift=0., roll=0.):   # hip in the coordinates of the bed; turn: to the viewer's right; lift: the whole leg goes up around the hip
        B = np.array((Euler((0, 0, R(turn))).to_matrix()@Euler((R(-lift), 0, 0)).to_matrix()@Euler((0, R(roll), 0)).to_matrix())); self.B = B if s > 0 else getattr(self, 'B', B); self.hip = np.asarray(hip, 'f8') if s > 0 else self.hip; place(self.e[s], np.asarray(hip, 'f8')-A(0, 0, self.Z), B); return B
    def body(self, x=0., y=0., bend=0., lean=0., twist=0.):   # where he sits; returns bed → the body's own coordinates (for hands that hold something of the bed)
        self.m.root.location = (x, y, self.Z); M = Matrix.Translation((x, y, self.Z))@Matrix.Translation((0, 0, 1.8))@Euler((R(-bend), R(lean), R(twist)), 'YXZ').to_quaternion().to_matrix().to_4x4()@Matrix.Translation((0, 0, -1.8)); self.k = dict(bend=bend, lean=lean, twist=twist); self.inv = np.array(M.inverted()); return self.inv
    def hand(self, p, up, F, sd, hand='fist', **k):   # a hand whose grip is at p (bed), round something that goes along `up`, with the fingers to F
        q = lambda d: (self.inv@np.append(np.asarray(d, 'f8'), 0))[:3]; return grab((self.inv@np.append(np.asarray(p, 'f8'), 1))[:3], q(up), q(F), sd, hand, **k)
    def poke(self, tip, F, N, sd, **k): q = lambda d, w=0: (self.inv@np.append(np.asarray(d, 'f8'), w))[:3]; return poke(q(tip, 1), q(F), q(N), sd, **k)
    def wrist(self, p, F, N, hand='relax', **k): q = lambda d, w=0: (self.inv@np.append(np.asarray(d, 'f8'), w))[:3]; return dict(p=q(p, 1), hand=hand, fwd=q(F), palm=q(N), **k)   # any other hand, its wrist at p
    def world(self, p): return self.hip+self.B@np.asarray(p, 'f8')   # a point of the bent leg → bed
    def local(self, d): return self.B.T@np.asarray(d, 'f8')   # a direction of the bed → the leg's

# ---------------------------------------------------------------- glue: strings between two spots, like melted cheese
def goo(name, a, b, na, nb, ra=.17, rb=.20, n=9, thick=.058, thin=.020, sag=.10, seed=1, m=None, par=None, t=0., snapped=None):
    """from the spot a (normal na, radius ra) to the spot b (nb, rb). thin: the middle of the strings. snapped: for each string, how far its two halves have gone back (0 = whole)"""
    a, b, na, nb = (np.asarray(q, 'f8') for q in (a, b, na, nb)); na, nb = n1(na), n1(nb); g = np.random.default_rng(seed); l = np.linalg.norm(b-a); Fa = frame(na, (0, .3, 1)); ub = n1(Fa[:, 0]-nb*(Fa[:, 0]@nb)); vb = np.cross(nb, ub); vb = vb if vb@Fa[:, 1] >= 0 else -vb; Fb = np.stack([ub, vb, nb], 1); G = []; k = np.arange(n); an = k*2.399963+.4; q = np.sqrt((k+.4)/n)*.80
    for i in range(n):
        p = a+Fa@A(math.cos(an[i])*q[i]*ra, math.sin(an[i])*q[i]*ra, 0); w = b+Fb@A(math.cos(an[i])*q[i]*rb, math.sin(an[i])*q[i]*rb, 0); h = min(.45*l, .35); sg = sag*l*(.4+.9*g.random()); c = [p-na*.03, p+na*h*.30, lerp(p+na*h*.5, w+nb*h*.5, .5)-A(0, 0, sg)+A(0, 0, .012*math.sin(t*50+i*2)), w+nb*h*.30, w-nb*.03]; C = cr(c, 9); u = np.linspace(-1, 1, len(C)); mid = max(thin*(1-.45*min(1, l/2)), .010); r = (mid+(thick*(.75+.5*g.random())-mid)*np.abs(u)**(2.2+2.2*min(1, l))); z = 0 if snapped is None else snapped[i]
        if z <= 0: G.append(tube(C, r, 12, cap=3))
        else: e = np.linspace(0, 1, 40)*(1-.86*min(1, z)); L = np.linspace(0, 1, len(C)); f = lambda x: np.stack([np.interp(x, L, C[:, o]) for o in range(3)], 1); s_ = np.linspace(0, 1, 40); G += [tube(f(e*.5), np.interp(s_, [0, .8, 1], [r[0], .026, .034]), 12, cap=3), tube(f(1-e*.5), np.interp(s_, [0, .8, 1], [r[-1], .026, .034]), 12, cap=3)]
    G += [spot(a, na, ra*1.12, .060, seed), spot(b, nb, rb*1.08, .060, seed+5)]; return put(name, *join(*G), m or amber(), par, ink=.016)
def amber(): return mat('amber', AMBER, .16, .6, coat=.8, emit=.10)
def spot(p, n, r, h=.04, seed=1, seg=48):   # a flat drop on a surface, with an uneven edge
    a = np.arange(seg)*2*math.pi/seg; g = np.random.default_rng(seed).uniform(0, 6.28, 3); e = r*(1+.10*np.sin(3*a+g[0])+.07*np.sin(5*a+g[1])+.04*np.sin(8*a+g[2])); k = np.linspace(0, math.pi/2, 7); v, f = loft([np.stack([e*np.cos(a)*.98, e*np.sin(a)*.98, np.full(seg, -h*.8)], 1)]+[np.stack([e*(1-.55*(1-math.cos(q))**1.2)*np.cos(a), e*(1-.55*(1-math.cos(q))**1.2)*np.sin(a), np.full(seg, h*math.sin(q))], 1) for q in k]); return v@frame(n, (0, .3, 1)).T+np.asarray(p), f
# ---------------------------------------------------------------- the sheet
def stripes(uv, W, H):   # its colours: blue with pairs of white lines
    x, y = uv[:, 0]*W, uv[:, 1]*H; k = np.maximum(*[np.exp(-((((x+o) % .62)-.31)/.034)**4) for o in (0, .13)]); hem = ss(.13, .11, np.minimum(y, H-y)); return mix(mix(np.tile(C0(SHEET), (len(uv), 1)), C0('#FFFFFF'), k[:, None]*.92), C0('#FFFFFF'), hem[:, None])
def sheet(X, W, H, name='sheet', up=3, th=.034, ink=.018, flip=False, hush=None):   # hush: (point, radius) where the cloth has a tiny fold: no outline there
    v, f = cloth(X, th, up, flip); n, m = X.shape[:2]; ink = ink if hush is None else list(ink*ss(.7*hush[1], hush[1], np.linalg.norm(v-A(*hush[0]), axis=1))); return put(name, v, f, mat('sheet', SHEET, .82, .15, sheen=.35, attr='Col'), None, ink=ink, col=stripes(cloth_uv(n, m, up), W, H))

# ---------------------------------------------------------------- the characters: little balls with all the faces
def poly(n, r0, r1, seed): g = np.random.default_rng(seed); a = (np.arange(n)+g.uniform(-.28, .28, n))*2*math.pi/n; r = g.uniform(r0, r1, n); return np.stack([r*np.cos(a), r*np.sin(a)], 1)
def crust():   # a plate of dried blood: two layers with a broken edge
    a, b = poly(12, 1.24, 1.46, 3), poly(10, 1.02, 1.16, 8)
    def f(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; q = np.stack([x.ravel(), z.ravel()], 1).astype('f8'); w = lambda p: (np.where(inside(p, q), -1, 1)*edge(p, q)).reshape(x.shape); n = .030*np.sin(5.1*x+1.3*z+.7)*np.sin(4.3*z-1.1*x+2.)+.016*np.sin(11*x+2)*np.sin(12*z+1); return smin(smax(w(a)+n, np.abs(y-.30-.05*np.sin(3*x+z))-.20, .07), smax(w(b)-n, np.abs(y-.06)-.20, .07), .05)
    return field(f, A(-1.65, -.35, -1.65), A(1.65, .75, 1.65), .034, 2)
def scab(name='scab', **k):   # it looks to −y; its flat back is at y = +.5
    b = Blob(name, '#B4432B', limb='#6E1F17', blush='#E0643F', brow='#2E0C08', rough=.72, coat=.10, arm=.105, leg=.105, **k); v, f = cached('crust3', crust); b.add('crust', v, f, mat('crust', '#8A2C1F', .80, .25), ink=.030); G = []
    for q in (((-.62, .60), (-.52, .74), (-.56, .84), (-.44, .96)), ((.70, .52), (.62, .66), (.70, .76), (.60, .88)), ((.16, .93), (.10, .82), (.18, .74))):   # cracks
        G.append(tube([b.m.S(x*.80, z*.92, .002) for x, z in q], [.006, .020, .018, .006][:len(q)], 8, cap=2))
    b.add('cracks', *join(*G), flat('crack', '#3A100B'), ink=0); return b
def nail(par, kind='point', g=.05, name='nail'):   # of the index finger
    from mau3d import FING, HANDS, finger
    (x, L, w), a, q = FING[0], HANDS[kind][0][0], HANDS[kind][1][0]; P = finger(x, L, w, a, q); p, o = A(*P[-1][:3]), A(*P[-2][:3]); u = n1(p-o); b = p+u*w*.15; back = n1(A(0, 1, 0)-u*(A(0, 1, 0)@u)); s = np.cross(u, back); M = np.stack([s, back, u], 1); z0, z1 = -.104, .072+g; k = .5-.5*np.cos(np.linspace(0, math.pi, 40)); z = z0+(z1-z0)*k; W = w*.80*np.minimum(np.sqrt(np.clip(1-(1-np.clip((z-z0)/.075, 0, 1))**2.6, .002, 1)), np.sqrt(np.clip(1-np.clip(1-(z1-z)/.07, 0, 1)**2.2, .002, 1)))
    v, f = tube(np.stack([0*z, 0*z, z], 1), W, 36, flat=.30, up=(0, 1, 0), cap=0); d = ss(.030, .042, v[:, 2]+.9*np.abs(v[:, 0])**1.6)[:, None]; return put(name, v@M.T+b+back*w*.80, f, mat('nail', '#FFFFFF', .22, .5, coat=.7, attr='Col'), par, ink=.010, col=mix(C0('#FF9A8B'), C0('#FFF3E2'), d))
def tip(b): b.add('tip', *lathe([(.02, .30), (.86, .36), (.80, .62), (.62, .92), (.42, 1.20), (.24, 1.46), (.10, 1.66), (.01, 1.76)], 48), joint=(1.02, 1.16))
def helmet(par=None, name='helmet', p=(0, .06, .50), tilt=-9, on=True):   # yellow, with a lamp in front
    e = empty(name, par, p); e.rotation_mode = 'XYZ'; e.rotation_euler[0] = R(tilt); y = mat('hat', '#FFC21A', .28, .5, coat=.7)
    v, f = lathe(np.concatenate([[(.02, .02), (1.00, .02)], cr([(1.02, .08), (.985, .28), (.83, .54), (.56, .73), (.25, .815), (.01, .83)], 6)]), 72); put(name+'.d', v, f, y, e, ink=.026); a = np.arange(72)*2*math.pi/72; ex = lambda k: A(1.16+.20*np.maximum(0, -np.sin(a))**2)[0]
    rim = [np.stack([(r_+(ex(0)-1.16)*(r_ > 1))*np.cos(a), (r_+(ex(0)-1.16)*(r_ > 1))*np.sin(a), np.full(72, z)], 1) for r_, z in ((.90, -.02), (1.14, -.03), (1.17, .01), (1.14, .06), (.90, .10))]; put(name+'.r', *loft(rim), y, e, ink=.024); put(name+'.k', *tube([(0, math.cos(q)*1.02*-1, .08+math.sin(q)*.80) for q in np.linspace(.55, 2.7, 24)], .085, 16), y, e, ink=.016)
    B = frame((0, -1, .12)); v, f = lathe([(.02, -.10), (.25, -.10), (.27, .12), (.24, .16), (.02, .16)], 40); put(name+'.l', v@B.T+A(0, -1.00, .36), f, mat('lampb', '#4A4F5C', .4, .4, coat=.4), e, ink=.022); v, f = lathe([(.01, .15), (.20, .15), (.19, .20), (.12, .235), (.01, .25)], 36); put(name+'.g', v@B.T+A(0, -1.00, .36), f, mat('lampon', '#FFF6C2', .2, .5, emit=2.2) if on else mat('lampoff', '#C9CED8', .2, .6), e, ink=.010); return e
def drop(name='drop', hat=False, on=True, **k):   # blood
    b = Blob(name, '#E3202B', limb='#B5121C', blush='#FF7A70', brow='#4A0408', rough=.16, coat=.9, **k); helmet(b.m.H, name+'.helmet', on=on) if hat else tip(b); return b
def glueman(name='glue', **k):   # hardened blood: the same amber as the strings; its feet melt into a puddle
    b = Blob(name, AMBER, limb='#FFA814', blush='#FF7A1E', brow='#7A3A06', rough=.14, coat=.9, arm=.10, **k); s = b.m.skin.node_tree.nodes['Principled BSDF'].inputs; s['Emission Color'].default_value = rgb(AMBER); s['Emission Strength'].default_value = .08; a = np.arange(96)*2*math.pi/96; w = 1+.10*np.sin(3*a+.4)+.07*np.sin(5*a+2)+.05*np.sin(8*a)
    b.add('skirt', *loft([np.stack([r*(1+(w-1)*k_)*np.cos(a), r*(1+(w-1)*k_)*np.sin(a), np.full(96, z)], 1) for r, z, k_ in ((.60, -1.12, 1), (1.34, -1.12, 1), (1.42, -1.05, 1), (1.34, -.97, 1), (1.14, -.86, .7), (.98, -.66, .35), (.86, -.46, .1), (.70, -.40, 0))]), joint=(1.0, 1.10)); G = []
    b.add('curl', *tube(cr([(0, .05, .90), (.02, .02, 1.12), (.12, 0, 1.30), (.30, 0, 1.34), (.36, 0, 1.22)], 8), np.interp(np.arange(33), [0, 8, 20, 32], [.34, .22, .12, .045]), 20), joint=(1.0, 1.12)); return b
class Cell(Blob):   # new skin: soft, pink, in striped socks so as not to wake you up
    def __init__(self, name='cell', sock='#4FA8F0', **k): super().__init__(name, PINK, limb='#FF93AC', blush='#FF5C86', brow='#A0385A', rough=.48, coat=.15, foot='#FFFFFF', arm=.080, leg=.10, **k); self.sock = sock
    def at(self, p, s=1., rot=(0, 0, 0), sq=(1, 1, 1), arms=None, legs=None, limbs=True, ground=None, **face):
        super().at(p, s, rot, sq, arms, legs, limbs, ground, **face); n = self.n
        for i in (0, 1):
            k = bpy.data.objects.get(n+'.leg%d' % i); hide = k is None or k.hide_render
            if hide:
                if bpy.data.objects.get(n+'.sock%d' % i): show(bpy.data.objects[n+'.sock%d' % i], False)
                continue
            v = np.zeros(len(k.data.vertices)*3, 'f4'); k.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); q = legs[i] if legs else ((-.40, -.10, -1.42), (.40, -.10, -1.42))[i]; f = bpy.data.objects[n+'.foot%d' % i]; w = np.zeros(len(f.data.vertices)*3, 'f4'); f.data.vertices.foreach_get('co', w); w = w.reshape(-1, 3); foot = w.mean(0); a = A((-1, 1)[i]*.36, 0, -.88); e = foot+A(0, .08, .02); P = cr([lerp(a, e, .30), lerp(a, e, .62), e], 14); u = np.linspace(0, 1, len(P)); r = self.rl*np.where(u < .16, 1.72, 1.46); V_, F = tube(P, r, 18); j = np.repeat(u, 18); j = np.concatenate([j, np.full(len(V_)-len(j), 1.)]) if len(V_) > len(j) else j[:len(V_)]
            d = np.linalg.norm(V_[:, None]-P[None], axis=2).argmin(1)/(len(P)-1); st = ((d*6.2) % 1 > .5) & (d > .16); col = np.where(st[:, None], C0(self.sock), C0('#FFFFFF')); o = put(n+'.sock%d' % i, V_, F, mat('sock', '#FFFFFF', .8, .2, sheen=.3, attr='Col'), self.m.H, ink=.016, col=col); show(o, True)
        return self
    def shh(self, on=True): o = put(self.n+'.shh', *tube([(.02, -1.30, -.62), (.0, -1.27, -.44), (.0, -1.20, -.26)], [.085, .075, .065], 14, cap=5), self.limb, self.m.H, ink=.020); show(o, on)   # one finger on its mouth: with arms=(…, (.05, -1.26, -.66))

# ---------------------------------------------------------------- very close: the skin of the knee as a hill with a hole in the middle, and the sheet as its sky
RH = 2.35   # the hole
def hill(x, y, dent=1.): r = math.hypot(x, y) if np.isscalar(x) else np.hypot(x, y); return -.020*r*r+.20*np.exp(-((r-RH-.10)/.42)**2)-dent*1.05*(1-ss(.62*RH, RH, r))
def soil(name='soil', dent=1., R1=12., raw=1., pink=0., shiny=0., glue=0.):   # dent: how deep the hole is; raw: how red; pink: how far the new skin has grown (0…1); shiny: jelly on it
    k = np.linspace(0, 1, 110); r = np.concatenate([[.0005], np.interp(k, [0, .55, 1], [.12, RH*1.35, R1])]); a = np.arange(168)*2*math.pi/168; X, Y = np.outer(r, np.cos(a)), np.outer(r, np.sin(a)); w = r[:, None]+(.10*np.sin(5*a+.6)+.07*np.sin(8*a+2.1))[None]*ss(.2, 1.5, r)[:, None]; Z = hill(X, Y, dent)+.02*np.sin(3.1*X+Y)*np.sin(2.7*Y-.6*X)*ss(RH, RH*1.5, r)[:, None]
    c = np.tile(C0('#F6D3C6'), (*X.shape, 1)); lay = lambda h, m: c*(1-m[..., None])+C0(h)*m[..., None]; c = lay('#F2A091', .85*(1-ss(RH*.98, RH*1.42, w))); c = lay('#C8262C', raw*(1-ss(RH*.86, RH*.98, w))); c = lay('#8A121B', raw*.8*(1-ss(.2, RH*.75, w)))
    if pink: c = lay('#FF9DB4', ss(RH*(1-pink)-.12, RH*(1-pink)+.12, w)*(1-ss(RH*.96, RH*1.10, w)))
    n = X.size; I = np.arange(n).reshape(X.shape); J = np.roll(I, -1, 1); V_ = np.stack([X, Y, Z], -1).reshape(-1, 3); f = np.stack([I[:-1], I[1:], J[1:], J[:-1]], -1).reshape(-1, 4); return put(name, V_, f, mat('soil'+('w' if shiny else ''), '#FFFFFF', .12 if shiny else .62, .4, coat=.9 if shiny else 0., attr='Col'), None, col=c.reshape(-1, 3))
def leghairs(P=((-3.9, 2.6, 2.6, .5), (4.3, 3.2, 3.0, -.6), (-5.6, 6.0, 3.6, .8), (6.4, 7.0, 3.8, -.7), (1.2, 7.6, 3.2, .4), (-1.9, 5.4, 2.3, -.35)), sway=0.):   # bent like trees: x, y, height, lean
    G, H_ = [], []
    for x, y, h, l in P: z = float(hill(x, y)); G.append(tube(cr([(x, y, z-.3), (x+l*.12*h, y, z+h*.42), (x+l*(.42+sway)*h, y-.1, z+h*.80), (x+l*(.80+sway*2)*h, y-.2, z+h*.98)], 9), np.interp(np.arange(28), [0, 27], [.15, .03]), 14)); H_.append(lathe([(.16, z-.12), (.44, z-.02), (.36, z+.10), (.19, z+.13), (.16, z-.1)], 28)); H_[-1] = (H_[-1][0]+A(x, y, 0), H_[-1][1])
    put('leghairs', *join(*G), mat('leghair', '#3A2A22', .5, .3, coat=.2), None, ink=.030); put('pores', *join(*H_), mat('pore', '#EDB4A4', .6, .3), None)
def sky(z=5.2, y=9., sag=0., lift=0., t=0., name='sky', wide=15.):   # the sheet, seen from under it: it comes down behind and goes up over us
    n, m = 70, 90; u = np.linspace(-1, 1, n); s = np.linspace(0, 1, m); P = cr([(y, -7), (y, -2), (y*.98, z*.55), (y*.80, z*.93), (y*.4, z*1.06), (-1.5, z*1.12), (-7, z*1.16), (-13, z*1.2)], 13)[:, :2]; L = np.linspace(0, 1, len(P)); yy, zz = np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1]); X = u[:, None]*wide*np.ones(m); w = .34*np.sin(X*.92+.5+s*2.2)+.16*np.sin(X*1.9+s*5+t*.6); over = ss(.35, .62, s); Y = yy+w*(1-over); Z = zz+w*over*.8+lift-sag*np.exp(-(X/3.2)**2-((yy-0)/3.5)**2)
    V_ = np.stack([X, Y*np.ones_like(X), Z*np.ones_like(X)], -1); st = np.maximum(*[np.exp(-(((((X+o) % 5.2)-2.6)/.30))**4) for o in (0, 1.05)]); I = np.arange(n*m).reshape(n, m); f = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); return put(name, V_.reshape(-1, 3), f, mat('sky', SHEET, .85, .15, attr='Col'), None, col=mix(np.tile(C0('#3F97E4'), (n*m, 1)), C0('#EAF4FF'), .85*st.reshape(-1)[:, None]))

# ---------------------------------------------------------------- water, jelly, and what holds them
def water(): return mat('water', '#7FCBFF', .06, .8, coat=1.)
def jug(name='jug', par=None):   # a pitcher: the middle of its handle is at the origin, it stands along z, the spout looks to −x
    e = empty(name, par); c = mat('jug', '#FF6A5E', .25, .5, coat=.7); n = 72; a = np.arange(n)*2*math.pi/n; sp = np.exp(-((((a-math.pi)+math.pi) % (2*math.pi)-math.pi)/.42)**2); R_ = []
    for r, z, k in ((.02, -.78, 0), (.42, -.78, 0), (.50, -.70, 0), (.56, -.40, 0), (.54, -.05, 0), (.42, .30, 0), (.38, .48, .25), (.43, .66, 1), (.38, .665, 1), (.33, .48, .25), (.36, .28, 0), (.46, -.05, 0), (.46, -.60, 0), (.02, -.66, 0)): w = r+k*.20*sp; R_.append(np.stack([w*np.cos(a)-.98, w*np.sin(a), np.full(n, z)+k*.05*sp], 1))
    put(name+'.b', *loft(R_), c, e, ink=.024); put(name+'.h', *tube(cr([(-.60, 0, .42), (-.25, 0, .46), (.0, 0, .22), (-.02, 0, -.12), (-.22, 0, -.36), (-.50, 0, -.36)], 8), .070, 18), c, e, ink=.020); o = put(name+'.w', *lathe([(.02, .10), (.375, .10), (.37, .13), (.01, .14)], 60), water(), e); o.location = (-.98, 0, 0); return e
def stream(name, P, r0, r1, t, m=None, seg=22):   # falling water along the points P: ripples run down it
    q = cr(P, 14); u = np.linspace(0, 1, len(q)); return put(name, *tube(q, lerp(r0, r1, u)*(1+.035*np.sin(u*17-t*42)+.02*np.sin(u*31-t*61)), seg, cap=4), m or water(), None, ink=.012)
def splash(name, p, t, n=16, r=.05, v=1.6, up=2.2, T=.42, seed=2, g=9.):   # drops that jump from p all the time
    k = np.random.default_rng(seed); a, s, h, f = k.uniform(0, 6.283, n), k.uniform(.4, 1., n), k.uniform(.6, 1.1, n), k.uniform(0, 1, n); u = ((t/T+f) % 1)*T; P = np.asarray(p)+np.stack([np.cos(a)*s*v*u, np.sin(a)*s*v*u, h*up*u-g*u*u/2], 1); q = r*(1-(u/T)**3)*k.uniform(.6, 1.1, n)*np.minimum(1, u/.05); drops(name, P, np.stack([q, q, q*1.2], 1).clip(1e-4), water(), ink=.008, seg=(14, 9))
def jelly(): return mat('jelly', '#FFF5CC', .06, .7, coat=1., emit=.10)
def jar(name='jar', par=None, dip=0.):   # petroleum jelly: middle of its base at the origin
    e = empty(name, par); w = mat('jar', '#FFFFFF', .25, .5, coat=.6); put(name+'.b', *lathe(corners([(.02, .0), (.50, .0), (.54, .06), (.54, .60), (.49, .66), (.49, .78), (.42, .78), (.42, .66), (.02, .64)], .045), 72), w, e, ink=.026)
    a = np.arange(72)*2*math.pi/72; put(name+'.l', *loft([np.stack([r*np.cos(a), r*np.sin(a), np.full(72, z)], 1) for r, z in ((.50, .10), (.549, .10), (.549, .55), (.50, .55))]), mat('jarl', '#12A594', .35, .4, coat=.4), e); g = lambda x, y: .74+.10*np.exp(-((x/.30)**2+(y/.30)**2))*(1-dip)+.03*np.sin(7*x+1)*np.cos(6*y)-.10*dip*np.exp(-((x/.16)**2+(y/.16)**2)); put(name+'.j', *loft([np.stack([r*np.cos(a), r*np.sin(a), g(r*np.cos(a), r*np.sin(a))*(r > 0)+(.60 if r > .43 else 0)*0], 1) for r in (.445, .43, .36, .27, .18, .09, .01)][::1]), jelly(), e, ink=.010)
    text(name+'.t', 'JELLY', (0, -.556, .325), .30, (90, 0, 0), e, flat('white', '#FFFFFF'), extrude=.006); return e
def smear(name, L, par, r, h=.03, seed=4, m=None):   # a layer of jelly that follows the skin around the wound
    Q, N, k = L.rings(); na = Q.shape[1]; a = np.arange(na)*2*math.pi/na; g = np.random.default_rng(seed).uniform(0, 6.28, 3); e = max(r, .02)*(1+.10*np.sin(3*a+g[0])+.07*np.sin(5*a+g[1])+.04*np.sin(8*a+g[2])); u = np.sin(np.linspace(0, math.pi/2, 26)); at_ = lambda X, q: (lambda i, w: X[i, np.arange(na)]*(1-w[:, None])+X[np.minimum(i+1, len(k)-1), np.arange(na)]*w[:, None])(np.clip((q/k[1]).astype(int), 0, len(k)-1), q/k[1]-np.clip((q/k[1]).astype(int), 0, len(k)-1))
    P = [at_(Q, x*e)+at_(N, x*e)*(h*math.sqrt(max(0, 1-x**8))*(1+.30*x*x*np.sin(4*a+5*x))[:, None]) for x in u[1:]]+[at_(Q, x*e)-at_(N, x*e)*.03 for x in u[:0:-1]]; o = put(name, *loft(P), m or jelly(), par, ink=.010); show(o, r > .03); return o
def steam(name, p, t, k=1., n=3, s=1.):   # three soft curls that rise
    G = []
    for i in range(n): u = (t*.8+i/n) % 1; z = np.linspace(0, 1, 18); q = np.stack([(i-(n-1)/2)*.34+.09*np.sin(z*6.5+t*5+i*2), 0*z, u*.55+z*.62], 1)*s+np.asarray(p); G.append(tube(q, .042*s*np.sin(z*math.pi).clip(.02)**.8*math.sin(math.pi*u)*k+1e-4, 10, cap=2))
    return put(name, *join(*G), flat('steam', '#FFFFFF', .95), None)

# ---------------------------------------------------------------- things of the night shift
def pot(name='pot', par=None):   # middle of its base at the origin; radius 1, height 1.25
    e = empty(name, par); k = mat('iron', '#3E4456', .35, .6, coat=.4); put(name+'.b', *lathe([(.02, .0), (.42, .0)]+[(.42+.58*math.sin(u), .62-.62*math.cos(u)) for u in np.linspace(.08, math.pi/2, 16)]+[tuple(q) for q in corners([(1.0, .66), (.97, .86), (.885, 1.04), (.86, 1.14), (1.0, 1.18), (1.0, 1.27), (.80, 1.27), (.78, 1.06), (.86, .7), (.02, .5)], .06)], 96), k, e, ink=.030)
    put(name+'.g', *lathe([(.02, .90), (.835, .90), (.83, .96), (.50, .99), (.01, 1.0)], 64), amber(), e); [put(name+'.r%d' % s, *tube(np.stack([s*(.93+.15*np.sin(q)), .16*np.cos(q), .86+.0*q], 1), .05, 12, cap=3), k, e, ink=.018) for s in (-1, 1) for q in [np.linspace(-.35, math.pi+.35, 16)]]; return e
def bubbles(name, p, R0, t, n=5, r=.13):   # they rise in the pot and burst
    g = np.random.default_rng(3); a, d, f = g.uniform(0, 6.28, n), g.uniform(.1, .75, n)*R0, np.arange(n)/n; u = (t*1.7+f) % 1; drops(name, np.stack([p[0]+np.cos(a)*d, p[1]+np.sin(a)*d, np.full(n, p[2])], 1), np.stack([r*u**.7*(u < .9)+1e-4]*3, 1), amber(), ink=.012)
def lake(): return mat('lake', AMBER, .42, .35, coat=.10, emit=.10, coatr=.25)
def fluid(name, z, t, R0=RH*1.10, m=None):   # what has been poured into the hole, up to the height z
    k = np.linspace(0, 1, 26); a = np.arange(96)*2*math.pi/96; r = k*R0; X, Y = np.outer(r, np.cos(a)), np.outer(r, np.sin(a)); Z = z+.035*np.sin(2.6*X+t*5)*np.cos(2.2*Y-t*4)*(1-k[:, None])+.05*(1-k[:, None]**2); P = [np.stack([X[i], Y[i], Z[i]], 1) for i in range(25, -1, -1)]; B = [np.stack([X[25]*q, Y[25]*q, np.full(96, z-.5)], 1) for q in (.05, 1.)]; return put(name, *loft(B+P), m or lake(), None)
def bottle(name='bottle', par=None):   # white glue, as at school: middle of its base at the origin, 4.1 high
    e = empty(name, par); w, o = mat('white', '#FFFFFF', .30, .5, coat=.5), mat('nozzle', '#FF8A1E', .28, .5, coat=.7); n = 96
    body = [sq(1.02*k, .62*k, z, 3.0, n) for k, z in [(.90, .0), (.955, .02), (.985, .055), (1.0, .11)]+[(.44+.56*math.cos(u), 2.26+.60*math.sin(u)) for u in np.linspace(0, math.pi/2, 15)]+[(.42, 3.02)]]; put(name+'.b', *loft(body), w, e, ink=.030); lab = [sq(1.02*1.012, .62*1.02, z, 3.0, n) for z in (.62, .64, 1.94, 1.96)]; put(name+'.l', *loft(lab), mat('label', '#2F7DE1', .45, .3, coat=.3), e); v, f = lathe(corners([(.02, 2.94), (.50, 2.94), (.50, 3.22), (.40, 3.28), (.30, 3.46), (.16, 3.98), (.10, 4.06), (.02, 4.07)], .04), 60); put(name+'.n', v, f, o, e, ink=.026); a = np.arange(20)*2*math.pi/20
    put(name+'.k', *join(*[tube([(.495*math.cos(q), .495*math.sin(q), 2.98), (.495*math.cos(q), .495*math.sin(q), 3.18)], .022, 8) for q in a]), o, e); text(name+'.t', 'GLUE', (0, -.655, 1.29), .74, (90, 0, 0), e, flat('white1', '#FFFFFF'), extrude=.008); return e

def lady(name='lady'):   # a grandmother with a bun
    m = Mau(name, skin='#F2C9AE', blush='#F08A78', hair='#CFC8DE', brow='#8D84A6', jacket='#C65BA8', jacketd='#F6D9EE', shirt='#FFF6EC', pants='#6B5BA8', badge=False); v, f = cached('bunhair', bunhair); put(name+'.hair', v, f, m.hairm, m.H, ink=.022); a = np.arange(40)*2*math.pi/40; G = [ball((s*1.06, -.12, -.42), .085, 20, 14) for s in (-1, 1)]; put(name+'.pearls', *join(*G), mat('pearl', '#FFFFFF', .15, .7, coat=.8), m.H, ink=.014); return m
def bunhair():   # a parting, two side locks and a bun
    from mau3d import cap
    L = [[(.10, -.70, .80, .20), (-.45, -.72, .78, .22), (-.86, -.40, .48, .19), (-1.02, -.10, .02, .12), (-.98, .0, -.40, .03)], [(.05, -.70, .82, .18), (.55, -.68, .74, .21), (.90, -.36, .42, .18), (1.02, -.08, -.02, .12), (.98, .02, -.40, .03)], [(-.5, .2, .9, .3), (0, .15, 1.08, .32), (.5, .2, .9, .3)], [(-.55, .75, .45, .28), (0, .95, .35, .32), (.55, .75, .45, .28)], [(-.4, .90, -.1, .22), (0, 1.0, -.2, .24), (.4, .90, -.1, .22)]]
    g = cap(L); return field(lambda P: smin(g(P), d_ball(P, (.0, .30, 1.42), (.46, .44, .40)), .06), (-1.35, -1.2, -.85), (1.35, 1.45, 1.95), .032, 2)
def surgeon(name='sur'):   # green cap, mask and gown
    m = Mau(name, skin='#C98A5E', blush='#D9604F', hair='#3A2418', brow='#2A1810', jacket='#2FB3A6', jacketd='#2FB3A6', shirt='#C98A5E', pants='#2FB3A6', badge=False); m.haircut('bald', 0); g = mat('gown', '#2FB3A6', .75, .2, sheen=.2)
    put(name+'.cap', *lathe(np.concatenate([[(.02, .40), (1.05, .40)], cr([(1.10, .46), (1.12, .60), (1.02, .88), (.78, 1.12), (.42, 1.26), (.01, 1.30)], 6)]), 72), g, m.H, ink=.024); put(name+'.capr', *lathe(corners([(.98, .36), (1.09, .36), (1.12, .42), (1.12, .52), (1.09, .58), (.98, .58)], .02), 72), mat('gown2', '#25998E', .75, .2, sheen=.2), m.H, ink=.014)
    n, k = 40, 24; u, w = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, k), indexing='ij'); U = u*(.60+.16*w-.10*(w > .9)*0); Z = lerp(-.80, -.10, w)+.10*(1-u*u)*w-.05*(1-u*u)*(1-w); P = np.stack([U, -np.sqrt(np.clip(1-U*U-Z*Z*.92, .02, 1)), Z], -1); d = P/np.linalg.norm(P, axis=-1, keepdims=True); O = P+d*(.10+.07*np.sqrt(np.clip(1-u*u, 0, 1))*np.sin(math.pi*w)[..., None][..., 0])[..., None]+A(0, -.02, 0)+d*(.012*np.sin(w*math.pi*6))[..., None]; I = np.arange(n*k).reshape(n, k); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); E = np.concatenate([I[0], I[1:, -1], I[-1, -2::-1], I[-2:0:-1, 0]]); e = np.roll(E, -1); put(name+'.mask', np.concatenate([O.reshape(-1, 3), (P*.96).reshape(-1, 3)]), [q, q[:, ::-1]+n*k, np.stack([E, e, e+n*k, E+n*k], 1)], mat('maskm', '#EAF7F5', .8, .15), m.H, ink=.018)
    [put(name+'.str%d%d' % (s, i), *tube(cr([(s*.72, -.68, z), (s*1.0, -.20, z+.10), (s*1.08, .25, z+.30)], 8), .022, 10), mat('maskm', '#EAF7F5', .8, .15), m.H, ink=.010) for s in (-1, 1) for i, z in enumerate((-.16, -.52))]; return m
