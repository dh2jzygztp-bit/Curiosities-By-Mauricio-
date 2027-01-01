"""Things and places of the dog-hug Short, in Blender: the lip that stretches like chewing gum, the living room, the inner dog with his bow tie…
scene.py uses them. Units and axes: Mauricio-New-Plantels/blender3d/README.md. The dog is in the kit: blender3d/dog3d.py
"""
from dog3d import *

LIP, GUM, WALL = '#F58C98', '#D9485C', '#8CCBEF'
# ---------------------------------------------------------------- the lower lip, stretched like chewing gum
MOUTH_TOP = [(-.345, -.400), (-.25, -.300), (-.10, -.255), (0, -.25), (.10, -.255), (.25, -.300), (.345, -.400)]
MOUTH_BOT = [(-.345, -.400), (-.350, -.480), (-.305, -.575), (-.15, -.610), (0, -.617), (.15, -.610), (.305, -.575), (.350, -.480), (.345, -.400)]
LIP_EDGE = [(-.335, -.525), (-.300, -.575), (-.15, -.605), (0, -.612), (.15, -.605), (.300, -.575), (.335, -.525)]   # the part of that edge that gets pulled
def headW(m): bpy.context.view_layer.update(); return np.array(m.H.matrix_world)   # head → world
def flap(m, E, ex=(1, 0, 0), w=.15, th=.046, name='flap', na=33, nv=44, sag=0., wave=0., t=0., edge=LIP_EDGE):
    """from the lower edge of the mouth (MOUTH_BOT) to the point E; ex: the direction along which its end is pinched; both in head coordinates. Call it after m.pose"""
    a = np.sin(np.linspace(-1, 1, na)*math.pi/2)*.999; B = cr(edge, 8); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(B, axis=0), axis=1))]; q = (a+1)/2*l[-1]; x, z = np.interp(q, l, B[:, 0]), np.interp(q, l, B[:, 1]); T = m.S(x, z+.045*(1-abs(a)**3), .004)+(A(0, .05, 0)*(1-abs(a[:, None])**3)); T1 = m.S(x, z, .030); E, ex = np.asarray(E, 'f8'), n1(np.asarray(ex, 'f8')); ex = ex if ex[0] > 0 else -ex; L = np.linalg.norm(E-T[na//2]); v = np.linspace(0, 1, nv)
    dn = n1(E-T[na//2]); N0 = m.S(x, z, 1.)-m.S(x, z, 0.); N0 /= np.linalg.norm(N0, axis=1, keepdims=True); F = T1+N0*.13+dn*min(.30, .30*L)*(1-abs(a[:, None])*.5); G = E+ex*(a[:, None]*w)-dn*.30*L+A(0, -sag, 0); H_ = E+ex*(a[:, None]*w); u = v[:, None, None]; C = (1-u)**3*T+3*u*(1-u)**2*F+3*u*u*(1-u)*G+u**3*H_   # one curve per thread of the gum
    mid = C[:, na//2:na//2+1]; nar = 1-.34*np.sin(np.pi*v)**1.3*min(1, L/.9); C = mid+(C-mid)*nar[:, None, None]
    if wave: C = C+A(0, 1, 0)*(wave*np.sin(v*9-t*40)*np.sin(np.pi*v))[:, None, None]
    Tv = np.gradient(C, axis=0); Ta = np.gradient(C, axis=1); N = np.cross(Ta, Tv); N /= np.linalg.norm(N, axis=-1, keepdims=True)+1e-9; N = N if (N[nv//2, na//2]@A(0, -1, 0)) > 0 else -N; h = th*(1-.25*np.sin(np.pi*v)*min(1, L/1.2)+.25*ss(.8, 1, v))[:, None]*np.maximum(.0, 1-abs(a)**7)**.5; h = h*np.interp(v, [0, .06, 1], [.5, 1, 1])[:, None]
    R_ = np.concatenate([C+N*h[..., None], (C-N*h[..., None])[:, -2:0:-1]], 1); k = np.concatenate([a, a[-2:0:-1]]); W = np.linalg.norm(C[:, -1]-C[:, 0], axis=1)/2; rim = np.stack([ss(1-.060/w_, 1-.028/w_, abs(k)) for w_ in W]); c = mix(np.tile(C0(GUM), (nv, len(k), 1)), C0(LIP), ss(.0, .16, v)[:, None, None]*np.ones((1, len(k), 1))); c = mix(c, C0('#FBD3CC'), (.55*np.sin(np.pi*v)**2)[:, None, None]*min(1, L/1.5)); c = mix(c, C0('#FBE3DC'), rim[..., None]); c[:, na:] = C0(SKIN)
    f = loft(list(R_)); col = np.concatenate([c.reshape(-1, 3), c[0].mean(0)[None], c[-1].mean(0)[None]]); return put(name, *f, mat('lipm', '#FFFFFF', .20, .5, coat=.55, coatr=.08, attr='Col'), m.H, ink=list(np.r_[np.repeat(np.maximum(.003, .022*ss(.02, .10, v)), len(k)), .003, .022]), col=col)
def lipline(m):   # with the lower lip gone, only the upper edge of the mouth and its corners have their line; and a smooth roof for the mouth
    q = m.S(0, -.25); put('palate', *ball(q+A(0, .33, -.030), A(.30, .25, .045), 30, 18), mat('palate', '#4A121C', .6, .2), m.H); show(bpy.data.objects[m.n+'.lip'], False); c = np.concatenate([cr([(-.335, -.525), (-.352, -.47), (-.345, -.400)], 6)[:-1], cr(MOUTH_TOP, 8), cr([(.345, -.400), (.352, -.47), (.335, -.525)], 6)[1:]]); return put('topline', *tube(m.S(c[:, 0], c[:, 1], .011), .027, 14), m.black, m.H)
# ---------------------------------------------------------------- the living room: a wall, a wooden floor and, when they are asked for, a sofa, a clock, a picture and a plant
def plane(name, P, m): return put(name, np.array(P, 'f8'), np.array([[0, 1, 2, 3]]), m)
def room(y=2.7, wall=WALL, sofa=None, clock=None, photo=None, pot=None, side=0.):   # side: degrees that the whole room turns around the character (−90: its wall is behind him when the camera looks from his right)
    plane('cyc', [(-90, y, -1), (90, y, -1), (90, y, 60), (-90, y, 60)], mat('cyc', wall, .9, .1)); plane('floor', [(-90, -60, 0), (90, -60, 0), (90, y, 0), (-90, y, 0)], mat('floor', '#E3A868', .55, .25)); o = put('base', *box(90, .06, .21, 30, .03, 2, 8), mat('basem', '#FFFFFF', .5, .3), None, ink=.022); o.location = (0, y-.05, .21)
    if sofa is not None: couch(sofa, y)
    if clock is not None: wallclock(clock, y)
    if photo is not None: picture(photo, y)
    if pot is not None: plant(pot, y)
    if side:
        E = empty_('room', None); E.rotation_mode = 'XYZ'; E.rotation_euler = (0, 0, R(side))
        for o in list(bpy.data.objects):
            if o.parent is None and (o.name.split('#')[0].rstrip('0123456789') in ('cyc', 'floor', 'base', 'couch', 'cush', 'clock', 'photo', 'plant')): o.parent = E
def couch(x=0., y=2.7, w=2.3, col='#5F97D2', cush='#F6EBD3'):   # against the wall
    m, c = mat('couch', col, .85, .15, sheen=.3), mat('cushion', cush, .85, .15, sheen=.3); q = y-.14
    for k, (sx, sy, sz, px, py, pz) in enumerate(((w+.34, .62, .30, 0, q-.66, .46), (w+.20, .22, .74, 0, q-.22, 1.28), (.24, .66, .56, -w-.20, q-.66, .80), (.24, .66, .56, w+.20, q-.66, .80))): o = put('couch%d' % k, *box(sx, sy, sz, 5, .10, 5, 56), m, None, ink=.024); o.location = (x+px, py, pz)
    for k, s in enumerate((-1, 1)): o = put('cush%d' % k, *box(w/2-.03, .55, .17, 6, .09, 5, 56), c, None, ink=.022); o.location = (x+s*w/2, q-.74, .90)
def wallclock(p, y=2.7, h=(10.15, 2.), r=.50):   # p = (x, z); hands(h, m) turns its hands
    o = put('clock', *lathe(corners([(.01, -.05), (r, -.05), (r, .09), (r-.085, .09), (r-.085, .04), (.01, .04)], .02, 4), 64), mat('clockm', '#F3B63A', .4, .4, coat=.3), None, ink=.022); q = put('dial', *lathe([(.01, .035), (r-.07, .035), (r-.07, .045), (.01, .045)], 64), mat('dialm', '#FFFFFF', .5, .3), o); o.location = (p[0], y-.10, p[1]); o.rotation_mode = 'XYZ'; o.rotation_euler = (R(90), 0, 0); G = []
    for i in range(12): a = R(30*i); k = .06 if i % 3 else .10; G.append(tube([(math.sin(a)*(r-.13-k), math.cos(a)*(r-.13-k), .05), (math.sin(a)*(r-.13), math.cos(a)*(r-.13), .05)], .013 if i % 3 else .020, 8, cap=2))
    put('ticks', *join(*G), flat('ink1', INK), o); hands_of(0.)
def hands_of(a):   # the hour hand goes a degrees, the minute hand twelve times that
    o = bpy.data.objects['clock']
    for n, L, w, b, z in (('hour', .20, .030, 300+a, .075), ('minute', .31, .022, 60+12*a, .09)): c = R(b); put(n, *tube([(-math.sin(c)*.05, -math.cos(c)*.05, z), (math.sin(c)*.10, math.cos(c)*.10, z), (math.sin(c)*L, math.cos(c)*L, z)], w, 10, cap=3), flat('ink1', INK), o)
    put('pivot', *ball((0, 0, .10), .04, 16, 10), flat('ink1', INK), o)
def picture(p, y=2.7, w=.52, h=.62):   # a frame with a paw print
    o = put('photo', *box(w, h, .05, 30, .03, 2, 8), mat('photom', '#B9713A', .5, .35), None, ink=.022); o.location = (p[0], y-.06, p[1]); o.rotation_mode = 'XYZ'; o.rotation_euler = (R(90), 0, 0); c = put('paper', *box(w-.10, h-.10, .012, 30, .008, 1, 8), mat('paperm', '#FFF8EA', .7, .2), o); c.location = (0, 0, .052); G = [ball((0, -.10, .066), (.165, .135, .012), 30, 10)]+[ball((x, z, .066), (.062, .082, .012), 24, 10) for x, z in ((-.19, .05), (-.07, .15), (.07, .15), (.19, .05))]; put('paw', *join(*G), mat('pawprint', '#5A3A2B', .7, .2), o)
def plant(p, y=2.7, n=9, s=1.):   # p = (x, distance from the wall)
    o = empty_('plant', None); o.location = (p[0], y-p[1], 0); put('potv', *lathe(corners([(.02, 0), (.30, 0), (.40, .62), (.45, .62), (.45, .74), (.36, .74), (.35, .66), (.02, .66)], .03, 4), 48), mat('potm', '#F2704E', .5, .3, coat=.2), o, ink=.022); G = []; g = np.random.default_rng(4)
    for i in range(n): a = 2*math.pi*i/n+g.uniform(-.2, .2); L = (.95+.50*g.random())*s; u = .30+.35*g.random(); d = A(math.cos(a)*u, math.sin(a)*u*.7, 1); P = cr([(0, 0, .60), A(0, 0, .62)+d*L*.45, A(0, 0, .62)+d*L*.85+A(math.cos(a), math.sin(a)*.7, 0)*.12, A(0, 0, .55)+d*L*.98+A(math.cos(a), math.sin(a)*.7, 0)*.34], 7); G.append(tube(P, np.interp(np.linspace(0, 1, len(P)), [0, .3, .6, .85, 1], [.03, .09, .16, .11, .01]), 16, flat=.16, up=n1(A(-math.cos(a), -math.sin(a), .8)), cap=4))
    put('leaves', *join(*G), mat('leafm', '#3FA65E', .55, .3, coat=.1), o, ink=.018)
# ---------------------------------------------------------------- lips that reach out to kiss, like a plunger
def kisser(m, tip, k=1., r=.21, name='kiss', dr=None):
    """two big lips ready for a kiss, on a short and wide snout that grows from his mouth to the point `tip` (head coordinates; keep it near: under .45). Call it after m.pose(face=dict(NOMOUTH)); k: how puckered"""
    a = m.S(0, -.47, -.10); tip = np.asarray(tip, 'f8'); d = n1(tip-a) if dr is None else n1(np.asarray(dr, 'f8')); L = np.linalg.norm(tip-a); show(bpy.data.objects[m.n+'.lip'], False); P = cr([a-n1(a)*.05, a+n1(a*A(1, 1, .4))*min(.14, L*.3), tip-d*min(.20, L*.4), tip-d*.08], 9); u = np.linspace(0, 1, len(P)); o = put(name, *tube(P, np.interp(u, [0, .3, .7, 1], [1.75, 1.25, .92, .86])*r, 40, cap=5), m.skin, m.H, ink=np.repeat(.022*ss(.16, .42, np.concatenate([np.zeros(5), u, np.ones(5)])), 40).tolist(), col=mix(np.tile(C0(SKIN), ((len(P)+10)*40, 1)), C0('#F9A3A0'), np.repeat(ss(.45, 1.05, np.concatenate([np.zeros(5), u, np.ones(5)])), 40)[:, None]))
    B = frame(d, (0, 0, 1)); w = np.arange(96)*2*math.pi/96; c, q = np.cos(w), np.sin(w); g = abs(q)**.7; bow = np.exp(-(c/.26)**2)*(q > 0); ring = np.stack([r*.78*c*(.9+.1*k), r*(.50*q-.07*bow), r*(.26*g-.04*bow)], 1)@B.T+tip+d*.01; put(name+'.ring', *tube(ring, r*(.22+.24*g-.04*bow), 26, closed=True, up=d), mat('kissm', '#F4707F', .22, .5, coat=.5, coatr=.08), m.H, ink=.020); v, f = ball((0, 0, 0), A(r*.56, r*.28, r*.16), 24, 12); put(name+'.hole', v@B.T+tip+d*r*.20, f, mat('kissh', '#7A1C2A', .5, .3), m.H); return o
NOMOUTH = dict(top=None, bot=None, line=[(-.02, -.47), (0, -.47), (.02, -.47)], cheek=[1, 1], teeth=0, tongue=0, low=0, jaw=0)
def nokiss(on=False, name='kiss'): [show(bpy.data.objects[q], on) for q in (name, name+'.ring', name+'.hole') if q in bpy.data.objects]
# ---------------------------------------------------------------- the dog inside: what he would say if he could, with a bow tie
def bowtie(d, k=1., spin=0., u=.17, col='#2F55D4', name='bow'):
    c, t, b, r = d.at(u); s = np.cross(t, b); q = c+b*(r*1.0+.05); w = s*math.cos(R(spin))+t*math.sin(R(spin)); G = []
    for g in (-1, 1): G.append(tube(cr([q+w*g*.02*k, q+w*g*.14*k, q+w*g*.30*k, q+w*g*.42*k+b*.02], 6), np.interp(np.linspace(0, 1, 19), [0, .25, .8, 1], [.055, .10, .215, .19])*k, 30, flat=.42, up=b, cap=6))
    m = mat('bowm', col, .5, .3, coat=.15, sheen=.2); put(name, *join(*G), m, None, ink=.022); v, f = ball((0, 0, 0), A(.10, .09, .115)*k, 26, 16); put(name+'.knot', v@np.stack([w, -b, np.cross(w, -b)], 1).T+q+b*.045, f, m, None, ink=.020)
ENV = [float(x) for x in re.search(r'VOICE_ENV=\[([^\]]*)', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice_env.js')).read()).group(1).split(',')]   # how loud the voice is, 30 times per second
def loud(t): x = (NOW[0]+t)*30; i = int(x); return lerp(ENV[min(i, len(ENV)-1)], ENV[min(i+1, len(ENV)-1)], x-i)   # at second t of the shot
# ---------------------------------------------------------------- an ape with your hair and your jacket, and his friend
FUR, FACE = '#54423D', '#D9A987'
def hood():   # the fur of his head: a thick skin all around it with a hole like a heart for the face
    def f(P):
        r = np.sqrt((P*P).sum(-1))+1e-6; D = P/r[..., None]; x, z = abs(D[..., 0]), D[..., 2]; h = np.minimum((np.hypot((x-.33)/.40, (z-.16)/.40)-1)*.40, (np.hypot(x/.62, (z+.46)/.45)-1)*.45); h = np.where(D[..., 1] < .1, h, .5); d = smax(np.maximum(r-1.10, .90-r), -h, .07)
        for s in (-1, 1):
            for q in ([(s*.84, -.42, -.10, .16), (s*1.02, -.52, -.30, .11), (s*1.13, -.60, -.50, .02)], [(s*.72, -.52, -.42, .16), (s*.88, -.66, -.64, .10), (s*.94, -.74, -.84, .02)], [(s*.38, -.55, -.78, .15), (s*.43, -.66, -.92, .08), (s*.44, -.70, -1.02, .02)]): d = smin(d, d_strand(P, q, 5), .05)
        return d
    return field(f, (-1.3, -1.25, -1.35), (1.3, 1.25, 1.25), .030, 2)
class Ape(Mau):
    def __init__(self, n='ape', **pal): v, f = cached('hood4', hood); self.hr = np.linalg.norm(v, axis=1); self.hn, self.hf = v/self.hr[:, None], f; self.bald = pal.pop('bald', False); super().__init__(n, **dict(dict(skin=FACE, blush='#E0775F', brow='#1D1310'), **pal))
    def deform(self, p): q = super().deform(p); w = np.exp(-((abs(p[..., 0])/.64)**2+((p[..., 2]+.50)/.42)**2)**1.7)*(p[..., 1] < 0); return q+w[..., None]*A(0, -.30, 0)   # the muzzle
    def pose(self, *a, **k):
        o = super().pose(*a, **k)
        for i in (0, 1): bpy.data.objects[self.n+'.brow%d' % i].location = (0, -.115, .02)   # on top of the fur
        return o
    def extras(self, f):
        super().extras(f); put(self.n+'.hood', super().deform(self.hn)*self.hr[:, None], self.hf, mat('furm', FUR, .8, .15, sheen=.5), self.H, ink=.024)
        for s in (-1, 1): self.part('nos%d' % s, *ball(self.S(s*.095, -.235, .0), A(.042, .030, .034), 20, 12), self.black)
def bare(m):   # an ape without clothes
    for k in ('lapel-1', 'lapel1', 'collar-1', 'collar1', 'vee', 'band', 'zip', 'button0', 'button1', 'pocket', 'pin', 'q', 'sole-1', 'sole1'): show(bpy.data.objects[m.n+'.'+k], False)
    bpy.data.objects[m.n+'.throat'].data.materials[0] = mat('furm', FUR, .8, .15, sheen=.5); a = np.arange(40)*2*math.pi/40; P = np.stack([.50*np.cos(a), 2.78+.62*np.sin(a)], 1); put(m.n+'.chest.line', *piping(P, m.front, .020), m.black, put(m.n+'.chest', *slab(dense(P), m.front, .030, .07), mat('apechest', FACE, .55, .3, coat=.05), m.torso))
    for s_ in (-1, 1): bpy.data.objects[m.n+'.shoe%d' % s_].data.materials[0] = mat('apefoot', FACE, .5, .3)
def torsoM(root=(0, 0, 0), lean=0., bend=0., twist=0., yaw=0.): return np.array(Matrix.Translation(V(root))@Matrix.Rotation(R(yaw), 4, 'Z')@Matrix.Translation((0, 0, 1.8))@Euler((R(-bend), R(lean), R(twist)), 'YXZ').to_matrix().to_4x4()@Matrix.Translation((0, 0, -1.8)))   # body → world for a character at `root`, before posing it
def leaf(name, p, d, L=3., w=.62, up=(0, -1, .2), col='#3E9A4C', bow=.35):   # a big leaf that grows from p towards d and bends down at its tip
    p, d = A(*p), n1(A(*d)); P = cr([p, p+d*L*.35, p+d*L*.72-A(0, 0, bow*.35), p+d*L-A(0, 0, bow)], 9); u = np.linspace(0, 1, len(P)); return put(name, *tube(P, np.interp(u, [0, .10, .35, .65, .9, 1], [.05, .10, w, w*.86, w*.34, .02]), 26, flat=.10, up=up, cap=5), mat('leaf'+col, col, .6, .3, coat=.1), None, ink=.024)
def jungle():   # a plain green place with a few big leaves that hang from above and grow at both sides
    cyc('#B9DD97', 3.4, 0.)
    for i, (p, d, L, w, c) in enumerate((((-3.9, 2.0, 9.3), (.42, -.1, -.75), 3.6, .74, '#2E7D43'), ((-1.9, 2.4, 9.9), (-.10, -.1, -1), 2.7, .60, '#469A4F'), ((3.9, 2.0, 9.4), (-.42, -.1, -.75), 3.8, .76, '#2E7D43'), ((1.9, 2.4, 9.9), (.16, -.1, -1), 2.4, .56, '#469A4F'), ((-3.2, .9, 0), (.10, -.25, 1), 2.6, .55, '#469A4F'), ((3.3, .9, 0), (-.10, -.25, 1), 2.6, .55, '#469A4F'))): leaf('leaf%d' % i, p, d, L, w, col=c, bow=.35 if i > 3 else -.15)
# ---------------------------------------------------------------- the boss
def crown(par, p=(0, 0, 0), r=.60, n=7, name='crown', rot_=(0, 0, 0)):   # its base is at p
    k = n*12; a = np.arange(k)*2*math.pi/k; u = (a*n/(2*math.pi)) % 1; h = .24+.36*(1-abs(2*u-1))**1.15; O = empty_(name, par); O.location = p; O.rotation_mode = 'XYZ'; O.rotation_euler = [R(x) for x in rot_]; S_ = lambda q, z: np.stack([q*(1+.30*z)*np.cos(a), q*(1+.30*z)*np.sin(a), z], 1); g = mat('goldm', '#FFC524', .22, .6, coat=.6); G = [S_(r, 0*h), S_(r, h*.5), S_(r, h), S_(r-.06, h), S_(r-.06, h*.5), S_(r-.06, 0*h)]; v = np.concatenate(G); j = np.arange(k); l = (j+1) % k; f = [np.stack([m*k+j, m*k+l, ((m+1) % 6)*k+l, ((m+1) % 6)*k+j], 1) for m in range(6)]; put(name+'.b', v, f, g, O, ink=.022, smooth=False); c = np.stack([(r+.01)*np.cos(a), (r+.01)*np.sin(a), 0*a+.05], 1); put(name+'.rim', *tube(c, .060, 14, closed=True), g, O, ink=.020); T = [(2*math.pi*(i+.5)/n) for i in range(n)]
    put(name+'.tips', *join(*[ball((r*1.18*math.cos(w), r*1.18*math.sin(w), .63), .075, 20, 12) for w in T]), g, O, ink=.018); put(name+'.gems', *join(*[ball(((r+.05)*math.cos(w), (r+.05)*math.sin(w), .20), (.055, .055, .075), 18, 12) for w in T]), mat('ruby', '#E5243B', .12, .6, coat=.8), O, ink=.012); return O
def plate(C, h):   # a sheet with thickness from a grid of points C (rows × columns × 3)
    Tv, Ta = np.gradient(C, axis=0), np.gradient(C, axis=1); N = np.cross(Ta, Tv); N /= np.linalg.norm(N, axis=-1, keepdims=True)+1e-9; return loft(list(np.concatenate([C+N*h, (C-N*h)[:, ::-1]], 1)))
def robe(m):   # a red cape with a collar of white fur
    u, v = np.linspace(-1, 1, 41), np.linspace(0, 1, 30); U, W_ = np.meshgrid(u, v); C = np.stack([U*(.84+.80*W_), .46+.42*W_-.42*abs(U)**2.5*(1-.3*W_)+.07*np.sin(U*15)*W_, 3.66-3.52*W_], -1); put(m.n+'.cape', *plate(C[::-1], .035), mat('cape', '#C9182F', .7, .25, sheen=.4), m.torso, ink=.022); a = np.linspace(R(-80), R(260), 72); fr = .5-.5*np.sin(a); O_ = lambda w: A(.92*math.cos(w), .02+.66*math.sin(w)-.06*(.5-.5*math.sin(w)), 3.56-.26*(.5-.5*math.sin(w))**2); c = np.array([O_(w) for w in a]); put(m.n+'.ermine', *tube(c, .225, 24, cap=7), mat('ermine', '#FFFDF6', .9, .1, sheen=.5), m.torso, ink=.022); put(m.n+'.clasp', *ball(O_(R(-90))+A(0, -.16, 0), (.15, .11, .15), 28, 18), mat('goldm', '#FFC524', .22, .6, coat=.6), m.torso, ink=.022); G = []
    for i, w in enumerate(np.linspace(R(-70), R(250), 34)): q = (.55, -.25, .95, .15, -.55)[i % 5]; n_ = n1(A(math.cos(w)*math.cos(q), math.sin(w)*math.cos(q)*1.2, math.sin(q))); G.append(ball(O_(w)+n_*.212, (.030, .030, .065), 14, 10))
    put(m.n+'.spots', *join(*G), m.black, m.torso)
# ---------------------------------------------------------------- your lip after the bite: fat and with a plaster
def fatlip(m, k=1., open_=0., px=-.07):   # call it after m.pose with a mouth of one line
    show(bpy.data.objects[m.n+'.lip'], False); G = [[(-.26, -.45), (-.13, -.43-.01*k), (0, -.44), (.13, -.43-.01*k), (.26, -.45)], [(-.25, -.50-.03*k-open_), (-.13, -.54-.06*k-open_), (0, -.55-.07*k-open_), (.13, -.54-.06*k-open_), (.25, -.50-.03*k-open_)]]; M = mat('kissm', '#F4707F', .22, .5, coat=.5, coatr=.08)
    for nm, c, w in (('up', G[0], .075), ('lo', G[1], .075+.085*k)): c = cr(c, 8); q = m.S(c[:, 0], c[:, 1], .05+.05*k*(nm == 'lo')); u = np.linspace(0, 1, len(q)); put('fat.'+nm, *tube(q, w*np.interp(u, [0, .18, .5, .82, 1], [.45, .85, 1, .85, .45]), 26, cap=7), M, m.H, ink=.024)
    v0 = -.515-.06*k-open_; n_ = n1(np.array(m.S(px, v0, .5))-np.array(m.S(px, v0, 0.))); q = np.array(m.S(px, v0, .05+.05*k))+n_*(.095+.095*k); P = mat('plaster', '#F0C08E', .7, .2)   # the plaster, like a cross on the fat part
    for i, w in enumerate((38, -38)): B = frame(n_, (math.sin(R(w)), 0, math.cos(R(w)))); x = np.linspace(-.17, .17, 15); c = q+np.outer(x, B[:, 1])-np.outer(x*x*1.9, n_)+n_*(.010+.014*i); put('fat.pl%d' % i, *tube(c, .060, 16, flat=.28, up=n_, cap=4), P, m.H, ink=.014)
# ---------------------------------------------------------------- you on your knees, and the dog sitting
DOWN = -1.42   # how much lower you are on your knees
def kneel(m):
    for s in (-1, 1):
        for k in ('leg', 'shoe', 'sole'): show(bpy.data.objects[m.n+'.%s%d' % (k, s)], False)
        P = cr([(s*.34, .06, 2.02), (s*.40, -.45, 1.90), (s*.45, -.92, 1.72)], 8); put(m.n+'.thigh%d' % s, *tube(P, np.linspace(.31, .27, len(P)), 40, cap=9), m.pants, m.root, ink=.022); P = cr([(s*.45, -.86, 1.66), (s*.45, -.20, 1.63), (s*.44, .42, 1.62)], 7); put(m.n+'.shin%d' % s, *tube(P, np.linspace(.235, .20, len(P)), 36, cap=8), m.pants, m.root, ink=.022); put(m.n+'.foot%d' % s, *ball((s*.44, .66, 1.58), (.22, .36, .17), 30, 20), m.shoe, m.root, ink=.020)
def sit(d, at=(0, 0), yaw=0., hc=(0, -.62, 2.20), nose=(0, -1, -.04), up=(0, 0, 1), roll=0., low=0., paws=((-.24, -.64, .13), (.24, -.64, .13)), toes=((0, -1, 0), (0, -1, 0)), pbend=(None, None), tail=(.55, 1, .25), wag=0., lean=0., collar=.085, squeeze=None, kick=0., **dog):   # in his own axes: he looks to −y, and yaw turns him; low: pressed down; lean: to his side; kick: 0 … 1, his back leg (the one on the right) in the air
    T = turn_z(yaw); W = lambda *p: T@A(*p)+A(at[0], at[1], 0); z = -low; d.head(W(hc[0]+lean, hc[1], hc[2]+z), nose_to(T@n1(A(*nose)), T@A(*up), roll), **dict(dict(expr='neutral'), **dog)); a = d.hp((0, .30, -.35)); N = T.T@(a-A(at[0], at[1], 0)); d.body([a, W(N[0]*.9, N[1]*.55-.20, N[2]-.34), W(lean*.6, -.36, 1.34+z*.75), W(lean*.3, -.16, .93+z*.4), W(0, .22, .56), W(0, .58, .42)], belly=[T@n1(A(*q)) for q in ((0, -1, -.1), (0, -1, -.1), (0, -1, -.2), (0, -.85, -.5), (0, -.45, -.9), (0, -.2, -1))], collar=collar, squeeze=squeeze)
    d.legs([W(*p) if p is not None else None for p in paws]+[W(-.52, -.44, .13), W(.52+.12*kick, -.44-.12*kick, .13+.34*kick)], toes=[T@A(*q) for q in toes]+[T@n1(A(-.25, -1, 0)), T@n1(A(.25, -1, 0))], bend=[T@A(*q) if q is not None else None for q in pbend]+[T@A(-.30, -.10, .34), T@A(.30, -.10, .34)]); d.tail(T@A(*tail), wag=wag); return d
# ---------------------------------------------------------------- the calendar, and the zip on his mouth
def calendar(t, a=0., y=2.7, p=(0, 4.4), step=.05, fall=.13):   # at second a seven leaves start to come down, one after another: 14 → 7
    O = empty_('cal', None); O.location = (p[0], y-.08, p[1]); W, H = .86, 1.10; new = 'cal.back' not in bpy.data.objects
    if new:
        pap, red = mat('calpap', '#FFFDF5', .7, .2), mat('calred', '#E5342B', .5, .3); F = lambda n_, sx, sz, d, m, par, z=0., yy=0., ink=.020: [setattr(o, 'rotation_euler', (R(90), 0, 0)) or setattr(o, 'location', (0, yy, z)) for o in [put(n_, *box(sx, sz, d, 20, .02, 2, 6), m, par, ink=ink)]]; F('cal.back', W+.10, H+.20, .03, mat('calb', '#8A5A3C', .6, .3), O, .02, .03)
        for i in range(8): Q = empty_('cal.q%d' % i, O); Q.location = (0, -.02-.012*i, H); Q.rotation_mode = 'XYZ'; F('cal.p%d' % i, W, H, .006, pap, Q, -H, -.02, ink=.020); F('cal.h%d' % i, W, .24, .005, red, Q, -.24, -.030, .0); text('cal.t%d' % i, str(14-i), (0, -.040, -H-.22), 1.35, par=Q, extrude=.003)
        put('cal.rings', *join(*[tube([(x+.02*math.cos(w), -.07+.13*math.sin(w), H+.02+.11*math.cos(w)) for w in np.linspace(0, 2*math.pi, 20)[:-1]], .020, 8, closed=True) for x in np.linspace(-W+.14, W-.14, 9)]), mat('steel', '#C9CED6', .25, .6, coat=.3), O, ink=.010)
    k = [1.]+[clamp((t-a-step*i)/fall) for i in range(7)]
    for i in range(8): Q = bpy.data.objects['cal.q%d' % i]; Q.rotation_euler = (R(-176*(1-k[i]**1.5)-9*math.sin(math.pi*clamp((t-a-step*(i-1)-fall)/.16))*(i == 7)), 0, 0); show(Q, k[i] > 0 and not any(q >= 1 for q in k[i+1:]))
    return O
MOUTHLINE = [(.0, -2.16, -.42), (.0, -2.13, -.50), (.07, -2.10, -.565), (.17, -2.02, -.585), (.26, -1.84, -.565), (.33, -1.52, -.585), (.40, -1.16, -.600), (.50, -.90, -.545), (.60, -.74, -.455)]
def zipper(d, k, n=32):   # along the line of his mouth, closed up to k (0 … 1); gives the point where the slider is (in the world)
    c = cr([(-x, y, z) for x, y, z in MOUTHLINE[2:]][::-1]+[(0, -2.14, -.560)]+[(x, y, z) for x, y, z in MOUTHLINE[2:]], 10); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]; at_ = lambda u: np.array([np.interp(u*l[-1], l, c[:, j]) for j in range(3)]); G, W, N = [], [], d.m.sn; g = mat('zipm', '#FFC93A', .22, .6, coat=.6)
    def B_(u): t = n1(at_(min(1, u+.02))-at_(max(0, u-.02))); o = n1(np.cross(t, A(0, 0, 1))); o = o if o@(at_(u)-A(0, -1.0, -.56)) > 0 else -o; return np.stack([t, o, np.cross(o, t)], 1)
    l2 = np.r_[0, np.cumsum(np.hypot(np.diff(c[:, 0]), .30*np.diff(c[:, 1])))]; V_ = np.interp((np.arange(n)+.5)/n*l2[-1], l2, l)/l[-1]; U = np.linspace(0, 1, 70)*max(k, .02); put('zip.tape', *tube(np.array([at_(u)+B_(u)[:, 1]*.035 for u in U]), .155, 20, flat=.20, up=np.array([B_(u)[:, 1] for u in U]), cap=5), mat('ziptape', '#39415C', .8, .1, sheen=.3), N, ink=.022)
    for i, u in enumerate(V_): B = B_(u); on_ = u <= k-.01; v, f = box(.018, .040, .062, 4, .010, 2, 16); G.append((v@B.T*(1 if on_ else 1e-4)+at_(u)+B[:, 1]*(.075 if on_ else 0)+B[:, 2]*(.030 if i % 2 else -.030)*on_, f)); W += [.014*on_]*len(v)
    put('zip.teeth', *join(*G), g, N, ink=W); B, p = B_(k), at_(k); v, f = box(.095, .085, .150, 4, .03, 2, 24); put('zip.slider', *join((v@B.T+p+B[:, 1]*.10, f), tube(np.array([(0, .19, -.06), (0, .23, -.24), (0, .21, -.44)])@B.T+p, [.030, .050, .072], 14, cap=5)), g, N, ink=.022); return d.hp(p+B[:, 1]*.14)
# ---------------------------------------------------------------- his bowl
def bowl(p, k=1., name='bowl', tilt=0.):   # empty; p: the middle of its base
    O = empty_(name, None); place(O, p, rot(x=tilt), k); put(name+'.b', *lathe(corners([(.02, 0), (.56, 0), (.48, .36), (.40, .36), (.36, .10), (.02, .10)], .05, 5), 56), mat('bowlm', '#E5342B', .3, .5, coat=.5), O, ink=.026); G = [tube([(-.13, 0, 0), (.13, 0, 0)], .045, 12, cap=4)]+[ball((sx*.16, 0, sz*.045), .060, 16, 10) for sx in (-1, 1) for sz in (-1, 1)]; v, f = join(*G); a = v[:, 0]/.545; put(name+'.bone', np.stack([.535*np.sin(a), -.535*np.cos(a)+v[:, 1]*.6+.22*v[:, 2], v[:, 2]+.18], 1), f, mat('bone', '#FFFDF5', .5, .3), O, ink=.012); return O
