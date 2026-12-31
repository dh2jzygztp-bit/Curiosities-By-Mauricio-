"""Things and places of the haircut Short, in Blender: the wax ball (with the 32 faces of Mauricio), the ear canal, the swab, the bathroom, the doctor…
scene.py uses them. Units and axes: Mauricio-New-Plantels/blender3d/README.md
"""
from mau3d import *
C0 = lambda h: np.array(rgb(h)[:3])
def mix(a, b, k): return a*(1-k)+b*k
def turn_z(a): return np.array(Matrix.Rotation(R(a), 3, 'Z'))
def frame(d, up=(0, 0, 1)):   # columns x, y, z of a piece whose +z looks to d
    z = n1(np.asarray(d, 'f8')); x = np.cross(np.asarray(up, 'f8'), z); x = n1(x) if np.linalg.norm(x) > 1e-3 else A(1, 0, 0); return np.stack([x, np.cross(z, x), z], 1)
def place(o, p, B=None, k=1.):
    M = Matrix((np.eye(3) if B is None else np.asarray(B)).tolist()).to_4x4(); M.translation = V(p); k = (k,)*3 if np.isscalar(k) else k; o.rotation_mode = 'QUATERNION'; o.matrix_local = M@Matrix.Diagonal((*k, 1)); return o
def lathe(P, seg=40):   # P: rows (radius, z) from bottom to top → around the z axis
    a = np.arange(seg)*2*math.pi/seg; return loft([np.stack([r*np.cos(a), r*np.sin(a), np.full(seg, z)], 1) for r, z in P])
def box(sx, sy, sz, e=6, k=.05, n=1):   # k: how much its edges are cut; n: in how many steps (1: one flat cut, 6: round)
    a = np.linspace(0, math.pi/2, n+1); q = [(k*(1-math.sin(w)), k*(1-math.cos(w))) for w in a]; return loft([sq(sx-i, sy-i, -sz+j, e, 40) for i, j in q]+[sq(sx-i, sy-i, sz-j, e, 40) for i, j in q[::-1]])
def soft(P, r=.07, n=6):   # the same profile (lathe) with round corners
    P = [A(*q) for q in P]; Q = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]): u, w = a-b, c-b; u, w = u*min(.45, r/np.linalg.norm(u)), w*min(.45, r/np.linalg.norm(w)); Q += [b+u*(1-k)**2+w*k*k for k in np.linspace(0, 1, n)]
    return Q+[P[-1]]

# ---------------------------------------------------------------- the wax: a ball with arms, legs and every face of faces.js
WAX, WAXD = '#FFC637', '#D98A18'
class Wax:
    def __init__(self, n='wax', par=None, limbs=True):
        m = self.m = Mau(n, body=False, skin=WAX, blush='#E2762A', hair=WAX, brow='#5B340E', badge=False); m.haircut('bald', 0); self.n = n; self.limbs = limbs
        for s in (-1, 1): show(bpy.data.objects[n+'.ear%d' % s], False)
        k = m.skin.node_tree.nodes['Principled BSDF'].inputs; k['Roughness'].default_value = .30; k['Coat Weight'].default_value = .45; self.limb = mat('waxlimb', '#F0A41E', .32, .4, coat=.4); self.lump = mat('waxlump', WAX, .30, .4, coat=.45)
        if par: m.root.parent = par
        G = [((-.62, .10, .74), (.40, .36, .30)), ((.02, .16, .98), (.46, .40, .34)), ((.60, .10, .76), (.34, .32, .28)), ((.96, .12, .10), (.24, .30, .34)), ((-.95, .14, -.06), (.26, .30, .38)), ((.70, .16, -.66), (.30, .34, .28)), ((-.66, .16, -.72), (.32, .34, .28))]
        def make():
            f = lambda P: __import__('functools').reduce(lambda d, q: smin(d, d_ball(P, *q), .16), G, d_ball(P, (0, .10, 0), .955)); return field(f, (-1.35, -1.0, -1.25), (1.35, 1.25, 1.5), .035, 2)
        v, f = cached('waxlumps'+repr(G), make); put(n+'.lumps', v, f, self.lump, m.H, ink=list(.026*ss(1.005, 1.075, np.linalg.norm(v, axis=1))))   # no outline where a lump comes out of the ball: it drew a hair
    def at(self, p, s=1., rot=(0, 0, 0), sq=(1, 1, 1), arms=None, legs=None, limbs=True, ground=None, **face):
        """ground = floor_: the feet follow a floor that is not flat. p = middle of the ball, s = its size (radius 1.13·s), rot = degrees around x, y, z, sq = squash along x, y, z. arms / legs: end points (left, right) in units of the ball; face: expr, look, talk… (Mau.pose)"""
        m, n = self.m, self.n; limbs = limbs and self.limbs; m.pose(**face); m.root.matrix_local = Matrix.Translation(V(p))@Euler([R(k) for k in rot], 'XYZ').to_matrix().to_4x4()@Matrix.Diagonal((sq[0]*s, sq[1]*s, sq[2]*s, 1))@Matrix.Translation((0, 0, -3.95-1.13))
        for k in ('arm0', 'arm1', 'hand0', 'hand1', 'leg0', 'leg1', 'foot0', 'foot1'):
            o = bpy.data.objects.get(n+'.'+k)
            if o: show(o, limbs)
        if not limbs: return self
        arms = arms or ((-1.42, -.15, -.42), (1.42, -.15, -.42)); legs = legs or ((-.40, -.10, -1.42), (.40, -.10, -1.42)); lean = [0, 0]
        if ground:
            c, d, u = math.cos(R(rot[2])), math.sin(R(rot[2])), 1.13*s; G = [ground(p[0]+u*(c*q[0]-d*q[1]), p[1]+u*(d*q[0]+c*q[1])) for q in legs]; legs = [(q[0], q[1], (g[0]-p[2])/u+.11) for q, g in zip(legs, G)]; lean = [-g[1]*c for g in G]
        for i, (sd, q) in enumerate(zip((-1, 1), arms)):
            a = A(sd*.93, -.12, -.22); q = np.asarray(q, 'f8'); mid = (a+q)/2+A(sd*.10, .04, -.16); put(n+'.arm%d' % i, *tube(cr([a, mid, q], 7), .085, 14), self.limb, m.H, ink=.022); put(n+'.hand%d' % i, *ball(q, (.17, .15, .16), 26, 18), self.limb, m.H, ink=.022)
        for i, (sd, q) in enumerate(zip((-1, 1), legs)):
            a = A(sd*.36, 0, -.88); q = np.asarray(q, 'f8'); put(n+'.leg%d' % i, *tube(cr([a, (a+q)/2+A(sd*.03, -.05, 0), q], 6), .09, 14), self.limb, m.H, ink=.022); put(n+'.foot%d' % i, *ball(q+A(sd*.03, -.10, -.02), (.19, .27, .12), 26, 18, rot=np.array(Euler((0, R(lean[i]), 0)).to_matrix())), self.limb, m.H, ink=.022)
        return self
    def show(self, on):
        for o in self.m.root.children_recursive:
            if not on: o.hide_render = True
def suitcase(name='bag', par=None):   # handle at the origin, the case hangs below
    e = empty(name, par); put(name+'.b', *box(.44, .17, .30, 7, .07), mat('bag', '#9C4A2B', .45, .4, coat=.25), e, ink=.024); o = bpy.data.objects[name+'.b']; o.location = (0, 0, -.42)
    for x in (-.24, .24): p = put(name+'.s%d' % (x > 0), *box(.045, .183, .312, 7, .02), mat('bagstrap', '#F2C14E', .5, .3), e, ink=.010); p.location = (x, 0, -.42)
    put(name+'.h', *tube(cr([(-.15, 0, -.12), (-.13, 0, .0), (.13, 0, .0), (.15, 0, -.12)], 6), .034, 12), mat('bagstrap', '#F2C14E', .5, .3), e, ink=.014); return e
def bowler(name='hat', par=None):   # brim at z = 0
    e = empty(name, par); m = mat('hat', '#3B2A4A', .6, .3, sheen=.3); put(name+'.top', *lathe(cr([(.40, 0), (.44, .10), (.45, .26), (.38, .42), (.20, .50), (.03, .52)], 7), 72), m, e, ink=.024); put(name+'.brim', *lathe(cr([(.40, -.02), (.60, -.02), (.66, .02), (.60, .06), (.40, .06)], 5), 72), m, e, ink=.022); put(name+'.band', *lathe([(.452, .06), (.462, .07), (.468, .15), (.458, .16)], 72), mat('hatband', '#F2553D', .5, .3), e); return e

# ---------------------------------------------------------------- the ear canal: it runs along y, the way out is towards the camera (−y) and the eardrum is at y = YD
TR, YD = 1.6, 7.2
def canal(crawl=0., y0=-4.2, y1=YD+.1, half=False, name='canal'):   # crawl: how far the skin has moved outwards. half: only the far side, for the view from the side
    ny, na = 260, 160 if half else 256; y = np.linspace(y0, y1, ny)[:, None]; a = (np.linspace(math.pi/2, 3*math.pi/2, na) if half else np.arange(na)*2*math.pi/na)[None]; ph = (y+crawl)*3.3
    r = TR*(1+.034*np.sin(ph+.5*np.sin(2*a))+.022*np.sin(3*a+y*.7))*(1+.75*ss(-1.6, y0, y)**2); X = (r*np.cos(a), y+0*a, r*np.sin(a)); v = np.stack(X, -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(ny-1), np.arange(na-(1 if half else 0)), indexing='ij'); k = (j+1) % na; f = np.stack([i*na+j, i*na+k, (i+1)*na+k, (i+1)*na+j], -1).reshape(-1, 4)
    b = (.5+.5*np.sin(ph+.5*np.sin(2*a))).reshape(-1, 1); d = np.repeat(ss(-1, YD, y), na, 1).reshape(-1, 1); col = mix(mix(C0('#D9605A'), C0('#F6A79B'), b), mix(C0('#B8403F'), C0('#E07A70'), b), d); return put(name, v, f, mat('canal', '#F09A8E', .46, .4, coat=.16, coatr=.2, attr='Col'), None, col=col)
def floor_(x, y, crawl=0.):   # height of the ear's floor under a point, and how much it leans there (degrees)
    a = math.atan2(-math.sqrt(max(.1, TR*TR-x*x)), x); r = TR*(1+.034*math.sin((y+crawl)*3.3+.5*math.sin(2*a))+.022*math.sin(3*a+y*.7)); return -math.sqrt(max(.01, r*r-x*x)), math.degrees(math.asin(max(-1, min(1, x/r))))
def cutaway(x0=0., y0=-4.5, y1=13., H=7.):   # seen from +x (camera to the right of the canal, looking to −x): two slabs of flesh and, between them, the far half of the canal
    y = np.linspace(y0, y1, 150); ph = y*3.3; r = TR*(1+.034*np.sin(ph)+.022*0); G = []
    for s in (-1, 1): f = np.array([(x0, q, s*k) for q, k in zip(y, r)]+[(x0, q, s*H) for q in y]); n = len(y); i = np.arange(n-1); G.append((f, np.stack([i, i+1, n+i+1, n+i], 1)))
    put('flesh', *join(*G), mat('flesh', '#F5B5A4', .7, .2), None, smooth=False); fat = np.random.default_rng(8); D = []
    for k in range(46): s = fat.choice((-1, 1)); q, z = fat.uniform(y0, y1), s*fat.uniform(TR+.55, H*.62); D.append(ball((x0+.01, q, z), A(.03, fat.uniform(.10, .26), fat.uniform(.08, .2)), 18, 10))
    put('fat', *join(*D), mat('fat', '#FBD3BE', .7, .2), None)
    for s in (-1, 1): put('cutline%d' % s, *tube(np.stack([np.full(150, x0+.01), y, s*r], 1), .035, 10), mat('cutline', '#C9473F', .5, .3), None); put('cutline2%d' % s, *tube(np.stack([np.full(150, x0), y, s*(r+.30)], 1), .05, 10), mat('cutline2', '#EE8F80', .6, .2), None)
def bones():   # what is behind the eardrum in the view from the side: a dark red room with its three little bones
    put('room', np.array([(-2.4, YD-.2, -9.), (-2.4, 16, -9.), (-2.4, 16, 9.), (-2.4, YD-.2, 9.)]), np.array([(0, 1, 2, 3)]), mat('room', '#7A2430', .8, .2)); m = mat('bone', '#FFF3DC', .4, .4, coat=.3)
    put('b1', *join(ball((-.5, YD+.92, .55), (.24, .26, .30), 26, 18), tube(cr([(-.45, YD+.88, .40), (-.34, YD+.76, .0), (-.28, YD+.70, -.35)], 6), np.linspace(.14, .07, 13), 14)), m, ink=.02); put('b2', *join(ball((-.6, YD+1.50, .62), (.24, .25, .24), 26, 18), tube(cr([(-.6, YD+1.55, .5), (-.6, YD+1.68, .1), (-.6, YD+1.86, -.18)], 6), np.linspace(.14, .07, 13), 14)), m, ink=.02)
    a = np.linspace(-.2, math.pi+.2, 17); put('b3', *join(tube(np.stack([-.6+0*a, YD+2.26+.30*np.sin(a), -.22+.24*np.cos(a)], 1), .06, 12), ball((-.6, YD+2.06, -.20), .10, 18, 12)), m, ink=.018)
def hairs(par=None):   # a few curly hairs near the way out
    G = []
    for a, y, ln, c in ((62, -1.7, .62, .5), (98, -2.3, .85, -.6), (128, -1.5, .5, .4), (246, -2.0, .72, .7), (284, -2.6, .9, -.5), (312, -1.6, .5, -.6)):
        a = R(a); r = TR*(1+.75*ss(-1.6, -4.2, y)**2); u, w = -A(math.cos(a), 0, math.sin(a)), A(-math.sin(a), 0, math.cos(a)); b = -u*r; G.append(tube(cr([b-u*.05, b+u*ln*.35+w*c*ln*.10, b+u*ln*.70+w*c*ln*.42, b+u*ln*.78+w*c*ln*.95], 7), np.linspace(.034, .007, 22), 8))
    return put('hairs', *join(*G), mat('earhair', '#4A241C', .5, .4), par)
def drum(wob=0., t=0., y=YD, name='drum', par=None, half=False):   # the eardrum: a thin skin, pulled in at the middle. wob = how much it trembles. half: cut in two, for the view from the side
    if half:
        q = np.linspace(-1, 1, 41); w = np.abs(q); z = .50*(1-w**2)**1.2+wob*.20*np.sin(w*7-t*38)*(1-w**4); m = mat('drumcut', '#FFFFFF', .20, .5, coat=.8); put(name+'.cut', *tube(np.stack([0*q-.02, y+z, q*TR*1.0], 1), .085, 14), m, par, ink=.030)
        put(name+'.ends', *join(*[ball((-.02, y, s*TR*1.02), (.20, .24, .20), 24, 16) for s in (-1, 1)]), mat('drumrim', '#E8857A', .35, .4, coat=.3), par, ink=.022); return
    nr, na = 26, 72; q = np.linspace(0, 1, nr)[:, None]; a = (np.arange(na)*2*math.pi/na)[None]; r = q*TR*1.02; z = .34*(1-q**1.5)+wob*.16*np.sin(q*7-t*38)*(1-q**4)+0*a; v = np.stack([r*np.cos(a), y+z, r*np.sin(a)], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(nr-1), np.arange(na), indexing='ij'); k = (j+1) % na; f = np.stack([i*na+j, (i+1)*na+j, (i+1)*na+k, i*na+k], -1).reshape(-1, 4); c = mix(C0('#FFF1E2'), C0('#F3B9A6'), np.repeat(q**2.2, na, 1).reshape(-1, 1)); put(name, v, f, mat('drum', '#FBE3D2', .22, .5, coat=.7, attr='Col'), par, col=c)
    b = np.arange(80)*2*math.pi/80; put(name+'.rim', *tube(np.stack([TR*.99*np.cos(b), np.full(80, y-.03), TR*.99*np.sin(b)], 1), .10, 14, closed=True), mat('drumrim', '#E8857A', .35, .4, coat=.3), par, ink=.018)
    l = np.linspace(0, 1, 40); put(name+'.bone', *tube(np.stack([.10*(1-l), y+.34*(1-((1-l)*.92)**1.5)-.06+wob*.16*np.sin((1-l)*6.44-t*38)*(1-((1-l)*.92)**4), TR*.92*(1-l)], 1), np.interp(l, [0, 1], [.10, .065]), 14), mat('drumbone', '#FFFAF0', .3, .4, coat=.4), par, ink=.012)
def earlight(k=1.):   # from the way out, next to the camera, and a warm one behind the ball
    world('#FFF0E8', .62*k); light('key', (-2.4, -12.5, 3.4), (0, 1.8, -.1), 1500*k, 2., '#FFF8EC'); light('fill', (2.6, -11.5, -1.), (0, 2, 0), 560*k, 2.6, '#FFEDE6'); light('back', (.5, 5.6, 1.20), (0, 1.8, .2), 60*k, .8, '#FFE2C0'); light('deep', (-.5, 4.4, .9), (0, YD, -.1), 70*k, .8, '#FFF1E2')

# ---------------------------------------------------------------- the swab: its tip is at the origin and it looks to +z, the stick goes down
def swab(name='swab', wax=0., L=3.4, par=None, crumbs=0):
    """wax: 0 = clean … 1 = yellow all over. crumbs: how many bits of wax are stuck on it"""
    e = empty(name, par); P = cr([(-.80, .075), (-.74, .095), (-.60, .150), (-.42, .190), (-.24, .196)], 8); u = np.linspace(0, math.pi/2, 22)[1:]; z = np.concatenate([P[:, 0], -.24+.24*np.sin(u)]); r = np.concatenate([P[:, 1], .196*np.cos(u)+.004]); a = np.arange(72)*2*math.pi/72
    X = [np.stack([q*(1+.055*np.sin(3*a+h*13))*np.cos(a), q*(1+.055*np.sin(3*a+h*13))*np.sin(a), np.full(72, h)], 1) for q, h in zip(r, z)]; v, f = loft(X); g = np.sin(v[:, 0]*17+2)*np.sin(v[:, 1]*15+1)*.5+np.sin(v[:, 2]*11+v[:, 0]*9)*.5; k = np.clip((v[:, 2]+.80*wax+.05*g+(wax-.55)*.5)*7*wax, 0, 1)[:, None] if wax else 0*v[:, :1]; col = mix(C0('#FFFFFF'), mix(C0('#F2B01E'), C0('#C97A0E'), np.clip(g, 0, 1)[:, None]*.6), k)
    put(name+'.tip', v, f, mat('cotton', '#FFFFFF', .85, .15, sheen=.4, attr='Col', bump=.26, bscale=(38, 38, 38)), e, ink=.016, col=col); put(name+'.stick', *tube([(0, 0, h) for h in np.linspace(-.74, -L, 6)], .062, 18), mat('stick', '#43AEF2', .45, .3, coat=.12), e, ink=.016)
    if crumbs: on = lambda b, h, q: np.interp(h, z, r)*(1+.055*math.sin(3*b+h*13))+.044*q; put(name+'.crumbs', *join(*[ball((on(b, h, q)*math.cos(b), on(b, h, q)*math.sin(b), h), A(.05, .045, .04)*q, 26, 18) for b, h, q in zip(R(1)*np.array([-95, -60, -120, -30, -150, -80, -100])[:crumbs], (-.10, -.24, -.32, -.40, -.18, -.46, -.20), (1.0, .75, .62, .5, .55, .48, .42))]), mat('waxlump', WAX, .30, .4, coat=.45), e, ink=.010)
    return e
def aim(o, tip, d, k=1., spin=0.): B = frame(d, (0, 1, .01) if abs(n1(np.asarray(d, 'f8'))[2]) > .95 else (0, 0, 1)); return place(o, tip, B@turn_z(spin), k)

# ---------------------------------------------------------------- the bathroom (seen from its mirror)
def bath(tile=1.45, y=5.):
    put('cyc', np.array([(-14, y, -6), (14, y, -6), (14, y, 18), (-14, y, 18)]), np.array([(0, 1, 2, 3)]), mat('cyc', '#8AD9CB', .9, .1)); g = flat('grout', '#6CC3B4')
    G = [box(.022, .02, 12, 4, .001) for _ in range(19)]; H = [box(14, .02, .022, 4, .001) for _ in range(16)]; put('grout1', *join(*[(v+A((k-9)*tile+.3, y-.01, 6), f) for k, (v, f) in enumerate(G)], *[(v+A(0, y-.01, -4+k*tile), f) for k, (v, f) in enumerate(H)]), g, smooth=False)
    w = mat('shelf', '#FFFFFF', .4, .4, coat=.3)
    for s in (-1, 1): o = put('shelf%d' % s, *box(1.15, .42, .07, 7, .055, 6), w, ink=.03); o.location = (s*2.35, y-.5, 7.65)
    for n, x, h, r, c, q in (('b1', -2.75, .95, .27, '#F2705B', .12), ('b2', -2.05, .70, .24, '#5C7CF2', .10), ('b3', 1.95, .55, .30, '#FFD257', .16)):
        put(n, *lathe(soft([(.01, 0), (r*.9, 0), (r, .06), (r, h*.72), (q, h*.86), (q, h), (q*1.25, h), (q*1.25, h+.16), (.01, h+.17)], .08), 64), mat(n, c, .35, .45, coat=.4), ink=.028).location = (x, y-.55, 7.72)
    pot = put('pot', *lathe(soft([(.01, 0), (.20, 0), (.27, .34), (.30, .34), (.30, .42), (.22, .42), (.20, .36), (.01, .36)], .03), 64), mat('pot', '#E98B4E', .6, .3), ink=.028); pot.location = (2.75, y-.55, 7.72); put('plant', *join(*[tube(cr([(0, 0, .4), (math.sin(a)*.18, -.05, .4+h*.6), (math.sin(a)*.42, -.08, .4+h)], 6), np.linspace(.09, .02, 13), 10, flat=.5) for a, h in ((-1.3, .45), (-.6, .8), (0, .95), (.6, .75), (1.3, .42))]), mat('plant', '#3FA35B', .5, .4), pot, ink=.026)
def counter(z=2.17, jar=(1.32, -1.7)):
    m = mat('sink', '#FFFFFF', .25, .5, coat=.5); o = put('counter', *box(5, 1.15, .16, 9, .06), m, ink=.03, smooth=False); o.location = (0, -1.9, z-.16); o = put('front', *box(5, .5, 1.2, 9, .06), mat('cabinet', '#F4C27A', .5, .3), ink=.03); o.location = (0, -2.2, z-1.5)
    e = empty('jar', None, (jar[0], jar[1], z)); put('jar.b', *lathe(soft([(.30, 0), (.36, .05), (.37, .62), (.40, .66), (.40, .74), (.33, .74), (.32, .30), (.02, .28)], .03), 72), mat('jar', '#FF7B5E', .35, .45, coat=.4), e, ink=.026); put('jar.w', *lathe([(.362, .20), (.375, .21), (.378, .46), (.367, .47)], 72), mat('jarw', '#FFFFFF', .5, .3), e)
    g = np.random.default_rng(5); T, C = [], []
    for k in range(9): a = k*2.4; r = .205*math.sqrt((k+.3)/9); p = A(r*math.cos(a), r*math.sin(a), 0); q = p*1.5+A(0, 0, .98+g.uniform(-.06, .1)); T.append(tube([p+A(0, 0, .3), q], .036, 10)); u = n1(q-p); C.append(ball(q+u*.09, (.100, .100, .165), 26, 18, frame(u)))
    put('jar.s', *join(*T), mat('stick', '#43AEF2', .45, .3, coat=.12), e, ink=.012); put('jar.c', *join(*C), mat('cottonw', '#FFFFFF', .85, .15, sheen=.4), e, ink=.016); return e

# ---------------------------------------------------------------- water, foam, music
def shower(name='shower', par=None):   # held like the clippers: the handle goes down −z, and the water comes out towards −y
    e = empty(name, par); c = mat('chrome2', '#C9D6E4', .15, .9, coat=.6); put(name+'.h', *tube(cr([(0, 0, -1.0), (0, 0, -.2), (0, -.02, .35), (0, -.10, .62)], 6), np.linspace(.11, .13, 19), 20), mat('grip', '#F7FAFC', .3, .5, coat=.5), e, ink=.022); v, f = lathe([(.14, .30), (.30, .22), (.42, .06), (.43, .0), (.38, -.03), (.02, -.04)][::-1]); B = frame((0, .92, .38)); put(name+'.d', v@B.T+A(0, -.22, .74), f, c, e, ink=.022); return e
def drops(name, P, r, m=None, ink=.010, seg=(22, 14)):   # many small drops: rows (x, y, z), radii (one or three per drop)
    v0, f0 = ball((0, 0, 0), 1, *seg); G = [(v0*np.asarray(q)+np.asarray(p), f0) for p, q in zip(P, r)]; return put(name, *join(*G), m or mat('water', '#66C2FF', .08, .7, coat=1), None, ink=ink)
def foam(par, pts, name='foam', g=1.):   # rows x, y, z, radius
    B = [ball(p[:3], p[3]*g, 40, 26) for p in pts]; return put(name, *join(*B), mat('foam', '#FFFFFF', .5, .4, coat=.2, sheen=.3), par, ink=[w for p, b in zip(pts, B) for w in [min(.024, .11*p[3]*g)]*len(b[0])])   # a small bubble has a thin outline
def note(name, col='#6A55E8', two=False):
    e = empty(name); m = mat('note'+col, col, .3, .5, coat=.5); B = np.array(Matrix.Rotation(R(24), 3, 'Y')); X = (0, .78) if two else (0,); G = [ball((x, 0, .10*(x > 0)), A(.235, .13, .165), 28, 18, B.T) for x in X]+[tube([(x+.20, 0, .02+.10*(x > 0)), (x+.20, 0, .92+.10*(x > 0))], .045, 10) for x in X]
    G += [tube([(.20, 0, .90), (.98, 0, 1.0)], .09, 10, flat=.7, up=(0, -1, 0)), tube([(.20, 0, .70), (.98, 0, .80)], .06, 10, flat=.7, up=(0, -1, 0))] if two else [tube(cr([(.20, 0, .94), (.32, 0, .74), (.52, 0, .60), (.50, 0, .34)], 7), np.linspace(.085, .02, 22), 10)]
    put(name+'.b', *join(*G), m, e, ink=.030); return e
def pool(z, t, y0=-4.2, y1=YD, name='pool'):   # water lying in the canal, up to height z
    x, y = np.linspace(-1, 1, 24), np.linspace(y0, y1, 90); X, Y = np.meshgrid(x, y, indexing='ij'); hw = np.sqrt(np.clip((TR*(1+.75*ss(-1.6, -4.2, Y)**2)*1.03)**2-z*z, 0, None)); Z = z+.030*np.sin(Y*1.5+t*5)+.012*np.sin(X*4+Y*1.1-t*4); v = np.stack([X*hw, Y, Z], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(23), np.arange(89), indexing='ij'); f = np.stack([i*90+j, (i+1)*90+j, (i+1)*90+j+1, i*90+j+1], -1).reshape(-1, 4)
    return put(name, v, f, mat('water2', '#5CC0FF', .34, .22, emit=.40), None)

# ---------------------------------------------------------------- one-shot things
def deadend(name='sign', par=None):   # foot at the origin
    e = empty(name, par); put(name+'.pole', *tube([(0, 0, 0), (0, 0, 1.2)], .05, 12), mat('pole', '#8B95A3', .3, .7), e, ink=.018); a = .62; k = .10; q = [(a-k, k), (k, a-k), (-k, a-k), (-a+k, k), (-a+k, -k), (-k, -a+k), (k, -a+k), (a-k, -k)][::-1]
    put(name+'.edge', *slab([(x*1.12, z*1.12+1.55) for x, z in q], lambda x, z: -.05, .05, .09), flat('ink1', INK), e, ink=.012); put(name+'.face', *slab([(x, z+1.55) for x, z in q], lambda x, z: -.10, .03, .09), mat('signy', '#FFD21F', .4, .4), e)
    for i, w in enumerate(('DEAD', 'END')): c = bpy.data.curves.new(name+w, 'FONT'); c.body = w; c.font = bpy.data.fonts.load(FONT); c.extrude = .012; c.align_x = c.align_y = 'CENTER'; c.size = .34; o = bpy.data.objects.new(name+w, c); bpy.context.scene.collection.objects.link(o); o.parent = e; o.location = (0, -.142, 1.70-.27*i); o.rotation_euler = (R(90), 0, 0); c.materials.append(flat('ink1', INK))
    return e
def cannon(name='cannon'):   # the barrel turns around the origin of `name`.b and shoots to +z
    e = empty(name); b = empty(name+'.b', e, (0, 0, 1.15)); iron = mat('iron', '#3A4152', .38, .6, coat=.35); wood = mat('wood', '#B9703A', .55, .3); P = [(.02, -1.32), (.13, -1.30), (.16, -1.20), (.12, -1.08), (.34, -1.02), (.60, -.92), (.66, -.80), (.70, -.78), (.70, -.64), (.64, -.62), (.60, .10), (.64, .12), (.64, .26), (.58, .28), (.54, 1.18), (.58, 1.24), (.68, 1.30), (.70, 1.42), (.66, 1.50), (.50, 1.52), (.48, 1.40), (.48, .4), (.02, .38)]
    put(name+'.barrel', *lathe(soft(P), 96), iron, b, ink=.030); a = np.arange(64)*2*math.pi/64
    for i, y in enumerate((-.86, .86)):
        w = empty(name+'.w%d' % i, e, (.0, y, .85)); put(name+'.tire%d' % i, *tube(np.stack([.80*np.cos(a), 0*a, .80*np.sin(a)], 1), .10, 14, closed=True, up=(0, 1, 0)), wood, w, ink=.026); put(name+'.spk%d' % i, *join(*[tube([(0, 0, 0), (.76*math.cos(k), 0, .76*math.sin(k))], .055, 10) for k in np.arange(8)*math.pi/4+.2]), wood, w, ink=.018); put(name+'.hub%d' % i, *ball((0, -.10 if y < 0 else .10, 0), (.17, .10, .17), 40, 26), mat('brass', '#F2C14E', .25, .7, coat=.5), w, ink=.018)
    o = put(name+'.bed', *box(1.05, .42, .16, 8, .06), wood, e, ink=.026); o.location = (.55, 0, .80); o.rotation_euler = (0, R(20), 0); return e, b
def bunhair():   # the doctor's hair: a parting, two side locks and a bun
    L = [[(.10, -.70, .80, .20), (-.45, -.72, .78, .22), (-.86, -.40, .48, .19), (-1.02, -.10, .02, .12), (-.98, .0, -.40, .03)], [(.05, -.70, .82, .18), (.55, -.68, .74, .21), (.90, -.36, .42, .18), (1.02, -.08, -.02, .12), (.98, .02, -.40, .03)], [(-.5, .2, .9, .3), (0, .15, 1.08, .32), (.5, .2, .9, .3)], [(-.55, .75, .45, .28), (0, .95, .35, .32), (.55, .75, .45, .28)], [(-.4, .90, -.1, .22), (0, 1.0, -.2, .24), (.4, .90, -.1, .22)]]
    g = cap(L); return field(lambda P: smin(g(P), d_ball(P, (.0, .30, 1.42), (.46, .44, .40)), .06), (-1.35, -1.2, -.85), (1.35, 1.45, 1.95), .032, 2)
def doctor():
    d = Mau('doc', skin='#C98A5E', blush='#D9604F', hair='#5A2D1E', brow='#3A1C12', jacket='#FFFFFF', jacketd='#DCE8F4', shirt='#7FD0E8', pants='#33415C', badge=False); v, f = cached('bunhair', bunhair); put('doc.hair', v, f, d.hairm, d.H, ink=.022); a = np.arange(64)*2*math.pi/64; r = lambda k: 1+.10*max(0, math.cos(k-math.pi*1.5))
    put('doc.strap', *tube(np.stack([1.10*np.cos(a), 1.10*np.sin(a), .66+.0*a-.10*np.sin(a)], 1), .055, 12, closed=True), mat('band', '#2B3040', .5, .3), d.H, ink=.014); v, f = lathe([(.02, .05), (.20, .02), (.30, -.05), (.32, -.07), (.30, -.10), (.02, -.09)][::-1]); put('doc.mirror', v@frame((0, -1, .38)).T+A(.0, -1.13, .80), f, mat('mirror', '#DDE8F3', .06, 1., coat=.8), d.H, ink=.020); return d
def vacuum(name='vac', par=None):   # the tip of the nozzle is at the origin and looks to +z; the hand goes round z ≈ −1.1
    e = empty(name, par); put(name+'.n', *tube([(0, 0, -.72), (0, 0, -.40), (0, 0, -.02)], [.085, .060, .050], 16), mat('chrome2', '#C9D6E4', .15, .9, coat=.6), e, ink=.016); put(name+'.b', *lathe([(.10, -1.72), (.20, -1.66), (.23, -1.45), (.23, -.98), (.17, -.80), (.10, -.70)]), mat('vacb', '#F0433A', .3, .5, coat=.6), e, ink=.022); return e
def hose(P, r=.15, name='hose'):   # a ribbed hose through the points P
    q = cr(P, 26); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]); n = int(L[-1]/.022); s = np.linspace(0, L[-1], n); c = np.stack([np.interp(s, L, q[:, k]) for k in range(3)], 1); return put(name, *tube(c, r*(1+.16*np.sin(s*46)), 18), mat('hose', '#8D99AB', .45, .4, coat=.3), None, ink=.022)
def nails(g, name='nails', par=None, sd=1):   # the nails of hand('open') seen from its back, g = how far they have grown: a pink bed and a pale edge, one piece, that bends a little towards the palm
    G, C = [], []; cu, sp, th = HANDS['open']
    for (x, L, w), a, q in zip(FING, cu, sp):
        P = finger(x, L, w, a, q); p, o = A(*P[-1][:3]), A(*P[-2][:3]); u = n1(p-o); b = p+u*w*.15; back = n1(A(0, 1, 0)-u*(A(0, 1, 0)@u)); s = np.cross(u, back); M = np.stack([s, back, u], 1)
        z0, z1 = -.104, .072+g; k = .5-.5*np.cos(np.linspace(0, math.pi, 46)); z = z0+(z1-z0)*k; W = w*.80*np.minimum(np.sqrt(np.clip(1-(1-np.clip((z-z0)/.075, 0, 1))**2.6, .002, 1)), (1-.30*np.clip((z-.05)/.42, 0, 1)**1.5)*np.sqrt(np.clip(1-np.clip(1-(z1-z)/(.05+.10*min(g, .3)), 0, 1)**2.2, .002, 1)))
        v, f = tube(np.stack([0*z, -.42*np.clip(z-.05, 0, 9)**2, z], 1), W, 40, flat=.30, up=(0, 1, 0), cap=0); d = ss(.030, .042, v[:, 2]+.9*np.abs(v[:, 0])**1.6)[:, None]; C.append(mix(C0('#FF9A8B'), C0('#FFF3E2'), d)); G.append((v@M.T+b+back*w*.80, f))
    put(name, *join(*G), mat('nail', '#FFFFFF', .22, .5, coat=.7, attr='Col'), par, ink=.010, col=np.concatenate(C))
