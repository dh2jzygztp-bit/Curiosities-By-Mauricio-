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
    f = loft(list(R_)); col = np.concatenate([c.reshape(-1, 3), c[0].mean(0)[None], c[-1].mean(0)[None]]); return put(name, *f, mat('lipm', '#FFFFFF', .20, .5, coat=.55, coatr=.08, attr='Col'), m.H, ink=list(np.r_[np.repeat(.022*ss(.02, .10, v), len(k)), 0, .022]), col=col)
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
def kisser(m, tip, k=1., r=.16, name='kiss', dr=None):
    """from his mouth to the point `tip` (head coordinates). Call it after m.pose(face=dict(NOMOUTH)); k: how puckered"""
    a = m.S(0, -.47, -.10); tip = np.asarray(tip, 'f8'); d = n1(tip-a) if dr is None else n1(np.asarray(dr, 'f8')); L = np.linalg.norm(tip-a); show(bpy.data.objects[m.n+'.lip'], False); P = cr([a-n1(a)*.05, a+n1(a*A(1, 1, .4))*min(.16, L*.3), tip-d*min(.22, L*.4), tip-d*.03], 9); u = np.linspace(0, 1, len(P)); o = put(name, *tube(P, np.interp(u, [0, .2, .55, .85, 1], [.27, .19, .125, .115, .135])*r/.16, 36, cap=5), m.skin, m.H, ink=.022, col=mix(np.tile(C0(SKIN), ((len(P)+10)*36, 1)), C0('#F9A3A0'), np.repeat(ss(.55, 1.05, np.concatenate([np.zeros(5), u, np.ones(5)])), 36)[:, None]))
    B = frame(d, (0, 0, 1)); w = np.arange(84)*2*math.pi/84; q = np.cos(w*2); rr = r*(.50+.05*np.cos(7*w)*k+.05*q); ring = np.stack([rr*np.cos(w)*1.12, rr*np.sin(w)*.92, .035*r/.16*np.cos(7*w)*k], 1)@B.T+tip+d*.02; put(name+'.ring', *tube(ring, r*(.60+.05*np.cos(7*w)*k), 20, closed=True, up=d), mat('kissm', '#F4707F', .22, .5, coat=.5, coatr=.08), m.H, ink=.020); v, f = ball((0, 0, 0), A(r*.24, r*.18, r*.30), 24, 12); put(name+'.hole', v@B.T+tip+d*r*.05, f, mat('kissh', '#7A1C2A', .5, .3), m.H); return o
NOMOUTH = dict(top=None, bot=None, line=[(-.02, -.47), (0, -.47), (.02, -.47)], cheek=[1, 1], teeth=0, tongue=0, low=0, jaw=0)
def nokiss(on=False, name='kiss'): [show(bpy.data.objects[q], on) for q in (name, name+'.ring', name+'.hole') if q in bpy.data.objects]
# ---------------------------------------------------------------- the dog inside: what he would say if he could, with a bow tie
def bowtie(d, k=1., spin=0., u=.17, col='#2F55D4', name='bow'):
    c, t, b, r = d.at(u); s = np.cross(t, b); q = c+b*(r*1.0+.05); w = s*math.cos(R(spin))+t*math.sin(R(spin)); G = []
    for g in (-1, 1): G.append(tube(cr([q+w*g*.02*k, q+w*g*.14*k, q+w*g*.30*k, q+w*g*.42*k+b*.02], 6), np.interp(np.linspace(0, 1, 19), [0, .25, .8, 1], [.055, .10, .215, .19])*k, 30, flat=.42, up=b, cap=6))
    m = mat('bowm', col, .5, .3, coat=.15, sheen=.2); put(name, *join(*G), m, None, ink=.022); v, f = ball((0, 0, 0), A(.10, .09, .115)*k, 26, 16); put(name+'.knot', v@np.stack([w, -b, np.cross(w, -b)], 1).T+q+b*.045, f, m, None, ink=.020)
ENV = [float(x) for x in re.search(r'VOICE_ENV=\[([^\]]*)', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice_env.js')).read()).group(1).split(',')]   # how loud the voice is, 30 times per second
def loud(t): x = (NOW[0]+t)*30; i = int(x); return lerp(ENV[min(i, len(ENV)-1)], ENV[min(i+1, len(ENV)-1)], x-i)   # at second t of the shot
