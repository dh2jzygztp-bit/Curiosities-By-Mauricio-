#!/usr/bin/env python3
"""The scab Short in Blender (Mauricio in 3D, ink outline). How to run it: Mauricio-New-Plantels/blender3d/stage.py. The things and places are in props.py; the times come from words.json."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True; sys.path[:0] = [HERE, os.path.join(HERE, '..', 'Mauricio-New-Plantels', 'blender3d')]
from props import *
import inspect
HERE = os.path.dirname(os.path.abspath(__file__)); words(HERE, 28)

# ---------------------------------------------------------------- light
def day(k=1.):
    world('#E4ECFF', .56*k); light('key', (-4.5, -6, 8), (0, 0, 2.6), 330*k, 3.4, '#FFF3E0'); light('fill', (6, -5, 4), (0, 0, 2), 150*k, 5, '#CFE0FF'); light('rim', (3.5, 1.6, 7), (0, 0, 3), 260*k, 2.2); light('wall', (0, -3, 14), (0, 3.4, 3), 700, 9); walls()
def walls():
    M = [o for o in bpy.data.objects if o.type == 'MESH']; only([bpy.data.objects['wall']], [o for o in M if o.name != 'cyc']); only([bpy.data.objects['rim']], [o for o in M if o.name.split('#')[0] in ('cyc', 'board', 'board2', 'post-1', 'post1')])
# ---------------------------------------------------------------- pulling the sheet: everything that he, his leg, the glue and the sheet do for a given pull; the sheet is simulated with the same numbers
W, H, NW, NH, GA, GB = 3.7, 4.6, 62, 76, 3.42, .28   # the sheet, its points, and where the glue is on it
_a, _b = np.meshgrid(np.linspace(0, W, NW), np.linspace(0, H, NH), indexing='ij')
def patch(ca, cb, r): i, j = np.nonzero((_a-ca)**2+(_b-cb)**2 < r*r); return i, j, (_a[i, j]-ca)[:, None], (_b[i, j]-cb)[:, None]
PG, PR, PL = patch(GA, GB, .20), patch(GA-.58, .16, .11), patch(GA-1.16, .20, .15)
def over_wrists(X, m, hands):   # where a wrist came through the sheet, the sheet goes in front of it and the cloth around follows
    from scipy.spatial import cKDTree
    bpy.context.view_layer.update(); X = X.astype('f8'); x, y, z = X[..., 0], X[..., 1].copy(), X[..., 2]; need = 0*y; free = np.ones(z.shape, bool)
    for s, h in zip('rl', hands):
        P = []
        for k in ('cuff'+s, 'sleeve'+s, 'h%s.fist' % s): o = bpy.data.objects[m.n+'.'+k]; v = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('co', v); M = np.array(o.matrix_world); P.append(v.reshape(-1, 3)@M[:3, :3].T+M[:3, 3])
        P = np.concatenate(P); P = P[P[:, 2] < h[2]-.10]; free &= ~((abs(x-h[0]) < .40) & (z > h[2]-.05))
        d, i = cKDTree(P[:, [0, 2]]).query(np.stack([x, z], -1).reshape(-1, 2), k=16, distance_upper_bound=.085); g = y-np.where(np.isfinite(d), P[np.minimum(i, len(P)-1), 1], np.inf).min(1).reshape(y.shape); need = np.maximum(need, np.where(g > 0, g+.06*ss(0, .05, g), 0))
    if not (need*free).any(): return X
    need *= free; q = need.copy()
    for _ in range(90): e = np.pad(q, 1, mode='edge'); q = np.maximum(need, .985*(e[:-2, 1:-1]+e[2:, 1:-1]+e[1:-1, :-2]+e[1:-1, 2:])/4)*free
    X[..., 1] = y-q; return X
class Tug:
    """pull(t): 0 = the glue touches the knee, 1 = a strong pull. slip: the second at which the sheet gets out of his hands"""
    LEG = (48, 8, 1.62, 1.50)
    def __init__(self, pull, slip=99., T=1., name='tug', d=(-.80, -.25, .42)): self.pull, self.slip, self.T, self.name, self.d = pull, slip, T, name, n1(A(*d)); self.L = Leg(*self.LEG); q, n, _ = self.L.rings(); self.q0, self.n0 = q[0, 0], n[0, 0]
    def pose(self, t):   # numbers only, so the simulation can ask for them thousands of times
        s = self.pull(t); back = spring(t-self.slip, 2.2, 7.) if t > self.slip else 0.; f = s*(1-ease(self.slip, self.slip+.07, t)); body = dict(bend=3+13*f+19*back, lean=-7*f+3*back, twist=0.); lift = 13*f+8*knock(t-self.slip, 2.4, 5); B = np.array((Euler((0, 0, R(-6))).to_matrix()@Euler((R(-lift), 0, 0)).to_matrix())); hip = A(.40, -.08, .505); g0 = hip+B@self.q0; q = 1-ease(self.slip, self.slip+.075, t); l = (.34+.82*s)*q; n = n1(B@self.n0); G = g0+self.d*l+n*.05*(1-q); m = n1(lerp(-n, n1(-self.d*.85+A(0, -.75, .05)), q)) if q < 1 else n1(-self.d*.85+A(0, -.75, .05)); ea = n1(A(1, 0, -.12)-m*(m@A(1, 0, -.12))); eb = np.cross(m, ea); eb = eb if eb[2] < 0 else -eb; return dict(s=s, f=f, body=body, lift=lift, B=B, hip=hip, g0=g0, G=G, l=l, back=back, n=n, m=m, ea=ea, eb=eb)
    def hands(self, p): return p['G']+A(-.50, .10, .15), p['G']+A(-1.04, .18, .24)
    def pins(self, t):
        k = clamp((t+.9)/.6); k = k*k*(3-2*k); p = self.pose(max(t, 0)); st = lambda P: P*k+(1-k)*A(P[0], P[1]-.1, .9); a, b = PG[2:]; out = [(PG[0], PG[1], st(p['G'])+a*p['ea']*.92+b*p['eb']*.92)]
        if t < self.slip: out += [(q[0], q[1], st(h)+A(0, -.13, -.02)+q[2]*A(.80, .05, -.1)+q[3]*A(.05, -.88, -.42)) for q, h in zip((PR, PL), self.hands(p))]
        return out
    def hits(self, t): p = self.pose(max(t, 0)); w = lambda x: p['hip']+p['B']@x; return [('floor', 0.), ('capsule', A(-.42, -.1, .36), A(-.75, -3.3, .26), .30), ('capsule', p['hip'], w(self.L.K), .33), ('capsule', w(self.L.K), w(self.L.F), .25), ('capsule', A(0, 0, .4), A(0, .25*p['f'], 1.9), .62)]+([o for h, sd in zip(self.hands(p), (1, -1)) for w_ in [h+A(-.03, -.09, -.44)] for o in (('ball', w_, .24), ('ball', w_+A(0, .04, .20), .25), ('capsule', w_, A(sd*.78, .02+.3*p['f'], 1.85), .15))] if t < self.slip else [])   # his wrists push the sheet from behind
    def sheet(self):
        x = np.stack([_a-GA, -(_b-GB)-.9, 0*_a+.75], -1); k = inspect.getsource(Tug)+inspect.getsource(self.pull)+repr((self.slip, SEN[0], [round(float(self.pull(q)), 3) for q in np.linspace(0, self.T, 24)])); return sim(self.name, x, self.pins, self.hits, T=self.T, settle=1.5, sub=12, key=k)
    def make(self, night=False):
        bed(night); pillows(); s = self.S = Sitter(self.L); self.P = self.sheet(); self.T0 = self.T; return self
    def show(self, t, face, bare='glue', arms=None, body=None, strings=True, stretch=False, hush=None, **k):   # face: what goes to Mau.pose; arms, body: others than those of the pull; stretch: his arms give like rubber
        S, p = self.S, self.pose(t); S.body(**(body or p['body'])); S.legat(1, tuple(p['hip']), -6, p['lift']); n = p['n']; d = self.d; wound(self.L, 'wound', S.e[1], D=S.local(d)*.10*p['s']*(p['f'] > 0), kind=bare, lam=.22); g = p['g0']+d*.10*p['f']; X = self.P[min(len(self.P)-1, round(t*60))]
        if strings: goo('goo', g+n*.01, p['G']+p['m']*.02, n+d*.8 if p['l'] > .2 else n, p['m'], t=t, **k)
        R_, L_ = self.hands(p); up = A(-.9, .1, .25); F = A(-.2, .5, .8)
        if arms: arms = arms(S, p) if callable(arms) else arms
        elif t < self.slip: arms = dict(l=S.hand(L_, up, F, 'l', reach=1.1, stretch=stretch), r=S.hand(R_, up, F, 'r', reach=1.1, stretch=stretch))
        else: q = p['back']; arms = dict(l=dict(p=lerp(A(-1.25, -1.35, 2.9), A(-1.75, -.3, 4.2), q), hand='open', fwd=(-.3, -.1, 1), palm=(.2, -1, 0), elbow=(-1, .2, -.4)), r=dict(p=lerp(A(.35, -1.55, 2.55), A(1.75, -.3, 4.2), q), hand='open', fwd=(.3, -.1, 1), palm=(-.2, -1, 0), elbow=(1, .2, -.4)))
        S.m.pose(t=t, **dict(arms, **S.k, **face)); sheet(over_wrists(X, S.m, self.hands(p)) if t < self.slip and self.T0 else X, W, H, hush=hush); return p

# ---------------------------------------------------------------- shots: make() builds, pose(G, t) places everything for second t of the shot
SLIP = on(1, 'bed')-.02
def pull1(t): return key(t, (-.10, .50), (.13, .92), (.32, .58), (.56, 1.05), (.80, .72), (1.40, .80), (1.66, .70), (1.86, 1.04), (2.00, .82), (2.16, 1.24), (2.34, 1.0), (2.52, 1.44), (2.63, 1.30), (SLIP, 1.62))+.016*math.sin(t*57)   # one heave per word: you're, glued, your, bed
def hook_make(): return dict(T=Tug(pull1, SLIP, cut(2)+.05, 'hook').make())
REST = cut(2)   # the second of that pull in which the sheet hangs still from his knee
def hook(G, t):   # 1. You picked your scab... and now you're glued to your bed.   Both hands pull and the sheet does not let go of his knee; at "bed" it slips and he flies into the headboard
    T = G['T']; j = math.sin(t*57); inn = ease(.70, .98, t)*(1-ease(1.40, 1.70, t)); hit = t-SLIP
    if hit < 0: face = dict(expr='scream' if t < 1.2 else 'pain', turn=2+1.2*j, nod=-13+4*ease(1.7, 2.6, t), tilt=4-4*ease(1.7, 2.6, t), look=(.12, -.78) if t < 1.2 else (.10, -.55), face=dict(hairup=0, sweat=0, **({} if t < 1.2 else dict(eyes=['squeeze', 'open']))))
    else: face = dict(expr='shock' if hit < .20 else 'dizzy', turn=2, nod=-13+20*spring(hit, 2.4, 6), tilt=4*knock(hit, 3, 4), look=(0, .1), face=dict(hairup=0))
    z = [0.]*9; z[2], z[5] = ease(1.08, 1.20, t)*(t > 1.08), ease(1.30, 1.42, t)*(t > 1.30); p = T.show(t, face, snapped=z); q = max(0, hit-.09); sh = .10*math.exp(-9*q)*(hit > .09); s = A(sh*math.sin(q*95), 0, sh*math.cos(q*83)); camera(A(-.10, -8.4, 4.5)+s, A(-.24, 0, 1.98)+s*1.6, 41+3.0*ease(0, .5, t)+1.5*ease(1.7, 2.7, t)-3*ease(SLIP, SLIP+.12, t)); zoom(inn, 2.0, lerp(p['g0'], p['G'], .45), (.5, .43))
# ---------------------------------------------------------------- his room: he sits on the bed with his knee up
def night(k=1.):   # moon from the left, lamp from the right; the faces stay clear
    world('#8EA4F0', .52*k); light('key', (-4.5, -6, 8), (0, 0, 2.6), 235*k, 3.4, '#C9D6FF'); light('lamp', (4.6, -3.2, 4.2), (0, -.4, 2.4), 150*k, 1.6, '#FFC37A'); light('rim', (3.5, 1.6, 7), (0, 0, 3), 200*k, 2.2, '#9DB6FF'); light('wall', (0, -3, 14), (0, 3.4, 3), 330, 9, '#A9BCFF'); walls()
class Room:
    HIP = A(.40, -.08, .505)
    def __init__(self, dark=True, cover=True, hw=None):
        bed(dark); pillows(); self.S = Sitter(Leg(*Tug.LEG)); q, n, _ = self.S.L.rings(); self.q0, self.n0 = q[0, 0], n[0, 0]; self.dark = dark
        if cover: self.cover()
    def cover(self):   # the sheet over his other leg
        n, m = 56, 66; a, b = np.meshgrid(np.linspace(0, 3.0, n), np.linspace(0, 4.4, m), indexing='ij'); x = np.stack([a-3.05, -b-.42, .92+0*a], -1); hits = lambda t: [('floor', 0.), ('capsule', A(-.42, -.1, .36), A(-.75, -3.4, .26), .32), ('capsule', A(0, 0, .4), A(0, 0, 1.9), .64)]
        P = sim('cover', x, lambda t: [], hits, T=0., settle=2.2, sub=10, drag=1.2, key='c1'); sheet(P[-1], 3.0, 4.4, 'cover')
    def sit(self, lift=1., turn=-6., **body): S = self.S; S.body(**body); self.B = S.legat(1, tuple(self.HIP), turn, lift); self.g = S.world(self.q0); self.n = self.B@self.n0; return S
    def face(self, t, l=None, r=None, kind='raw', **face): S = self.S; wound(S.L, 'wound', S.e[1], kind=kind); S.m.pose(t=t, l=l, r=r, **S.k, **face)
    def stick(self, b, s=.185, out=.12, peel=0., side=-1, roll=0., p=None, M=None, **k):   # the scab on the wound; peel: how far its corner is open (side −1: the viewer's left)
        M = facing(self.n, roll=roll) if M is None else M; p = self.g+self.n*out if p is None else p; p, M = hinge(p, M, (-side*1.30*s, .45*s, 0), -side*peel, (0, 0, 1)) if peel else (p, M); b.at(p, s, M, **k); return p, M
REST_L = dict(p=(-1.08, -.42, 2.05), hand='relax', fwd=(.1, -.9, -.45), palm=(.3, -.2, -1)); REST_R = dict(p=(1.10, -.40, 2.05), hand='relax', fwd=(.05, -.9, -.45), palm=(-.3, -.2, -1))   # both hands on the mattress
KNEE = lambda k=0.: camera((-.25, -5.1+.5*k, 3.35-.10*k), (.06, -.4, 2.42), 31)   # near and wide: the knee big, his face behind it

def itch_make(): G = dict(R=Room(), b=scab()); return G
def itch(G, t):   # 2. Last night, your knee itched.   He nods off; the scab wakes up, tickles the knee and laughs
    Q = G['R']; a = at(2, 'knee'); w = ease(a-.05, a+.25, t); j = math.sin(t*44)*w; u = ease(.42, .62, t); k = math.sin(t*31)*u; d = ease(.10, .80, t)*(1-ease(a-.04, a+.06, t)); Q.sit(lift=1+1.6*j, turn=-6+1.5*j, bend=2-6*w-3*d, lean=1.5*j)
    Q.face(t, REST_L, REST_R, 'glue', expr='tired' if t < .40 else 'sleep' if t < a-.02 else 'oops', face=dict(zzz=0), turn=3-5*d, nod=2+5*w+13*d, tilt=-3+2*j+9*d, look=(.05, -.2-.55*w)); q = A(.20*k, 0, .14*k)
    Q.stick(G['b'], s=.185*(1+.12*spring(t-.40, 3, 8)*(t > .40)), roll=5*k+9*(1-u), arms=((-1.25, -.05, -1.05)+q, (1.25, -.05, -1.05)-q), legs=0, expr='sleep' if t < .40 else 'evil' if t < a else 'laugh', look=(.1, .6) if t < a else (0, 0), t=t); KNEE(ease(0, 1.6, t)); zoom(ease(at(2, 'itched')-.14, at(2, 'itched')+.18, t), 2.05, Q.g+A(0, 0, .12), (.5, .44))
def finger_in(Q, k, push=0., far=(-1.5, -1.0, .9), j=0.):   # his index finger comes to the corner of the scab: k = 0 outside, 1 there
    e = facing(Q.n); c = Q.g+Q.n*(.085+.02*push)+e@A(-.285+.07*push, 0, .02+j); tip = lerp(c+A(*far), c, k); return Q.S.poke(tip, lerp(A(.75, -.10, -.75), A(.96, .16, -.22), k), A(-.1, -.95, -.35), 'l', reach=1.12, elbow=(-1, .1, -.25))
def lift_make(): Q = Room(); G = dict(R=Q, b=scab()); nail(Q.S.m.arms['l']); return G
def lift(G, t):   # 3. So you lifted one corner.
    Q = G['R']; a, c = at(3, 'lifted'), at(3, 'one'); k = ease(0, a+.10, t); up = ease(a+.05, c+.30, t); Q.sit(lift=1, bend=-4, lean=1); pe = 6*ease(a+.02, a+.22, t)+27*ease(c-.05, c+.32, t)+1.5*math.sin(t*50)*up
    Q.face(t, finger_in(Q, k, up), REST_R, 'raw', expr='smug' if t < a else 'think', turn=2, nod=9, tilt=5, look=(-.05, -.72))
    Q.stick(G['b'], peel=pe, legs=0, arms=((-1.2, -.35, -.55), (1.2, -.3, -.5)), expr='sleep' if t < a+.06 else 'suspicious' if t < c else 'shock', look=(-.8, .25), t=t); KNEE(.5+.5*ease(0, 1.4, t)); zoom(ease(c-.12, c+.22, t), 2.15, Q.g+A(-.10, 0, .05), (.5, .45))
def one_make(): return dict(R=Room(), b=scab())
def one(G, t):   # 4. Just one.   He swears it with one finger up; the scab, with its corner open, does not believe him
    Q = G['R']; a = at(4, 'one'); k = snap(t, .0); S = Q.sit(lift=1, bend=-3); h = lerp(A(-.95, -1.05, 2.4), A(-1.02, -1.45, 3.12), k); Q.face(t, S.wrist(h+A(0, 0, .05*knock(t-a, 5, 9)), (.05, -.05, 1), (.35, -1, 0), 'point', elbow=(-1, .1, -.8), reach=1.1), REST_R, 'raw', expr='determined', turn=-2, nod=-2+5*knock(t-a, 4, 8), tilt=-3, look=(0, 0)); Q.stick(G['b'], peel=31+4*knock(t-a, 4, 7), legs=0, arms=((-1.2, -.35, -.55), (1.2, -.3, -.5)), expr='shock' if t < a-.05 else 'suspicious', look=(-.75, .75), t=t); camera((-.15, -7.4, 3.9), (-.22, 0, 2.95), 47); zoom(snap(t, a-.05), 1.20, (-.25, -1.2, 2.55), (.5, .45))
def off_make(): G = dict(R=Room(), b=scab()); return G
def off(G, t):   # 5. It all came off.   It jumps off the knee, straight at us
    Q = G['R']; a, c = at(5, 'all'), at(5, 'off'); k = clamp((t-a)/(c+.10-a)); f = t-a; Q.sit(lift=1+5*knock(f, 4, 7), bend=-3+7*spring(f, 3, 8), lean=2)
    Q.face(t, None if t < a else dict(p=(-1.0, -1.1, 3.35), hand='open', fwd=(-.2, -.3, 1), palm=(.2, -1, 0), elbow=(-1, .2, -.5)), REST_R if t < a else dict(p=(1.15, -.95, 3.3), hand='open', fwd=(.2, -.3, 1), palm=(-.2, -1, 0), elbow=(1, .2, -.5)), 'raw', expr='think' if t < a else 'shock', turn=2, nod=8 if t < a else 3, look=(0, -.72) if t < a+.1 else (.0, -.60)); M0 = facing(Q.n); p0 = Q.g+Q.n*.12
    if f < 0: p, M = hinge(p0, M0, (.24, .08, 0), 31+9*ease(a-.16, a, t), (0, 0, 1)); Q.stick(G['b'], p=p, M=M, legs=0, expr='shock', look=(-.6, .2), t=t)
    else: q = k**1.15; p = lerp(p0+A(-.05, -.1, .05), A(.42, -4.35, 2.92), q)+A(.10*math.sin(math.pi*q), 0, .30*math.sin(math.pi*q)); fl = math.sin(t*46)*.25; G['b'].at(p, .185*(1+.25*q), rot(-22+30*q, 0, 0)@rot(0, 60*q, 0), arms=((-1.45, -.1, .75+fl), (1.45, -.1, .75-fl)), legs=((-.55, -.3, -1.4+fl), (.55, -.3, -1.4-fl)), expr='scream', look=(0, 0), t=t)
    KNEE(1); zoom(ease(c-.02, c+.26, t), 2.0, Q.g+A(0, 0, .05), (.5, .46))
def bled_make(): return dict(R=Room(), b=drop())
def bled(G, t):   # 6. It bled a little.   Somebody looks out of the hole
    Q = G['R']; a, c = at(6, 'bled'), at(6, 'little'); k = snap(t, .06)*.80+.20*snap(t, c-.03); Q.sit(lift=1, bend=-3); Q.face(t, REST_L, REST_R, 'raw', expr='oops', turn=3, nod=8, look=(0, -.72)); lk = key(t, (.22, -.9), (.36, .9), (c-.02, .9), (c+.06, 0)); u = n1(Q.n*.55+A(0, 0, .85))
    G['b'].at(Q.g-Q.n*.13+u*(-.10+.30*k), .150, facing(n1(Q.n+A(0, -.6, .1)), roll=4*math.sin(t*14)), sq=(1, 1, .92+.10*math.sin(t*17)*(1-k)), legs=0, arms=((-1.15, -.75, -.45), (1.15, -.75, -.45)) if t < c else ((-1.15, -.75, -.45), (1.40, -.45, .85+.25*math.sin(t*24))), expr='innocent' if t < c else 'happy', look=(lk, .1), t=t); KNEE(1); zoom(.55*ease(0, .2, t)+.45*ease(c-.12, c+.20, t), 2.6, Q.g+A(0, 0, .16), (.5, .45))
# ---------------------------------------------------------------- he falls asleep and pulls the sheet over the open knee
class Bedtime:
    W, H, n, m, T = 3.9, 4.8, 62, 76, 2.6
    def __init__(self, dark=True): self.R = Room(dark, cover=False); self.a, self.b = np.meshgrid(np.linspace(0, self.W, self.n), np.linspace(0, self.H, self.m), indexing='ij'); self.P = self.sheet()
    def pose(self, t): k = ease(0, .62, t); s = .02*math.sin(2*math.pi*(t-.7)/1.5)*ease(.7, 1.0, t); return dict(k=k, bend=-4+20*k+26*s, breath=s)
    def edge(self, t): p = self.pose(t); k = p['k']; return A(.05, key(k, (0, -2.75), (1, -.72)), lerp(.72, 1.66, k)+1.05*math.sin(math.pi*min(1, k*1.05))*(1-k*.2)+p['breath']*1.2)
    def grip(self, t): e = self.edge(t); return e+A(-.98, 0, 0), e+A(.98, .0, 0)
    def pins(self, t):
        t = max(t, 0); L_, R_ = self.grip(t); q = ease(.06, .74, t); g = np.arange(self.n); out = [(g, np.full(self.n, self.m-1), np.stack([self.a[:, 0]-self.W/2+.05, np.full(self.n, lerp(-7.45, -4.75, q)), np.full(self.n, .04+.25*math.sin(math.pi*q))], 1))]
        for h, u in ((L_, self.W/2-.98), (R_, self.W/2+.98)): i, j = np.nonzero((self.a-u)**2+(self.b-.12)**2 < .17**2); out.append((i, j, h+(self.a[i, j]-u)[:, None]*A(.95, 0, 0)+(self.b[i, j]-.12)[:, None]*A(0, -.75, -.55)))
        return out
    def hits(self, t): S = self.R; B = np.array((Euler((0, 0, R(-6))).to_matrix()@Euler((R(-1), 0, 0)).to_matrix())); w = lambda x: S.HIP+B@x; L = S.S.L; be = self.pose(max(t, 0))['bend']; return [('floor', 0.), ('capsule', A(-.42, -.1, .36), A(-.75, -3.3, .26), .33), ('capsule', S.HIP, w(L.K), .34), ('capsule', w(L.K), w(L.F), .27), ('ball', w(L.K), .30), ('capsule', w(L.F), w(L.F+A(0, -.55, -.06)), .15), ('capsule', A(0, 0, .4), A(0, 1.55*math.sin(R(be)), .3+1.55*math.cos(R(be))), .64)]
    def sheet(self): x = np.stack([self.a-self.W/2+.05, -self.b-2.70, 0*self.a+.72], -1); return sim('bedtime', x, self.pins, self.hits, T=self.T, settle=.8, sub=12, drag=3.2, key=inspect.getsource(Bedtime))
    def show(self, t, **face):
        Q = self.R; S = Q.sit(lift=1, bend=self.pose(t)['bend']); L_, R_ = self.grip(t); sheet(self.P[min(len(self.P)-1, round(t*60))], self.W, self.H); up, F = A(1, 0, 0), A(0, -.75, -.30); Q.face(t, S.hand(L_, up, F, 'l', reach=1.15), S.hand(R_, up, F, 'r', reach=1.15), 'raw', **face); show(bpy.data.objects['leg-1.s'], t < .80); return Q
def zzz(name, p, k, s=.30): o = text(name, 'Z', p, s*(.6+.6*k), (90, 0, -12), None, flat('zz', '#FFFFFF')); o.hide_render = not 0 < k < 1
def asleep_make(): return dict(B=Bedtime())
def asleep(G, t):   # 7. You fell asleep.
    a = at(7, 'asleep'); k = ease(0, .5, t); Q = G['B'].show(t, expr='tired' if t < a-.10 else 'sleep', face=dict(zzz=0), turn=-4*k, nod=2-13*k, tilt=11*k, look=(0, -.3)); camera((-.05, -7.0, 4.2), (.05, -.2, 2.2), 40); zoom(ease(a+.02, a+.40, t), 1.75, Q.g+A(0, 0, .15), (.5, .47))
def snore_make(): G = dict(B=Bedtime()); return G
def snore(G, t):   # 17a. While you snored,   the sheet lies on the wound
    u = 1.0+t; Q = G['B'].show(u, expr='sleep', face=dict(zzz=0), turn=-4, nod=-11-3*math.sin(u*4.2), tilt=11, talk=.4+.4*math.sin(u*4.2)); [zzz('z%d' % i, A(-1.0-.16*i-.25*k, -.7, 4.45+.45*i+.35*k), k, .34+.12*i) for i in range(3) for k in [clamp((t-.05-.16*i)/.95)]]; camera((-.05, -7.0, 4.2), (.05, -.2, 2.35), 41+2*ease(0, .9, t)); zoom(ease(at(17, 'snored')+.15, at(17, 'snored')+.5, t), 1.6, Q.g+A(0, 0, .15), (.5, .47))
def back_make(): return dict(R=Room(), b=scab())
def back(G, t):   # 26. Tonight the crust is back and it itches.   It comes up behind the knee like the sun, lies down on the wound and starts again
    Q = G['R']; a, b, c = at(26, 'crust'), at(26, 'back'), at(26, 'itches'); up = snap(t, a-.10); on_ = ease(b-.02, b+.16, t); w = ease(c-.06, c+.12, t); j = math.sin(t*44)*w; h = math.sin(t*10.5)*(1-ease(a-.24, a-.08, t)); s = math.sin(t*27)*ease(b+.14, b+.24, t)*(1-ease(c-.16, c-.05, t)); Q.sit(lift=1+1.6*j+1.2*s+4*knock(t-b-.16, 4, 8), bend=2-6*ease(b, b+.2, t), lean=1.5*j+2.2*h)
    Q.face(t, REST_L, REST_R, 'pink' if on_ < .8 else 'glue', expr='calm' if t < a else 'shock' if t < b+.20 else 'nervous' if t < c-.05 else 'oops', turn=3, nod=3+4*ease(a, a+.2, t)+2*abs(h), tilt=-3+2*j+5*h+7*ease(b+.16, c-.10, t), look=(0, 0) if t < a else (.05, -.72)); M0 = facing(Q.n); p0 = Q.g+Q.n*.12; q0 = Q.g+A(.02, .42, .02); k = math.sin(t*31)*w; q = A(.20*k, 0, .14*k); wv = .30*math.sin(t*20)
    p = lerp(q0+A(0, 0, -.42+.62*up), p0, on_)+A(0, -.25, .40)*math.sin(math.pi*on_); arms = ((-1.3, -.1, -.3), (1.42, -.1, .95+wv)) if on_ < .5 else ((-1.25, -.05, -1.05)+q, (1.25, -.05, -1.05)-q); G['b'].at(p+A(.035*s, 0, 0), .185*(.5+.5*min(1, up)), facing(n1(lerp(A(0, -1, .1), Q.n, on_)), roll=5*k+13*s), arms=arms, legs=0, expr='happy' if t < c-.05 else 'laugh', look=(0, .2), t=t); KNEE(.4+.4*ease(0, 2.2, t)); zoom(ease(c-.12, c+.22, t), 2.05, Q.g+A(0, 0, .12), (.5, .44))
def again_make(): Q = Room(); nail(Q.S.m.arms['l']); return dict(R=Q, b=scab())
def again(G, t):   # 28. So you lift just one corner.   … and the video starts again
    Q = G['R']; a, c = at(28, 'lift'), at(28, 'corner'); k = ease(0, a+.35, t); up = ease(c-.10, c+.35, t); Q.sit(lift=1, bend=-4, lean=1); pe = 5*ease(a+.40, a+.60, t)+30*up+1.5*math.sin(t*50)*up
    Q.face(t, finger_in(Q, k, up, j=.012*math.sin(t*37)*(1-up)), REST_R, 'raw', expr='smug' if t < c else 'evil', turn=2, nod=9, tilt=5, look=(-.05, -.72)); Q.stick(G['b'], peel=pe, legs=0, expr='smug' if t < a+.4 else 'suspicious' if t < c else 'shock', look=(-.8, .25), t=t); KNEE(.4+.6*ease(0, 2.2, t)); zoom(.35*ease(0, 1.4, t)+.65*ease(c-.12, c+.45, t), 2.35, Q.g+A(-.08, 0, .05), (.5, .45))
# ---------------------------------------------------------------- the next morning
def glueblob(G, p, s, up, t, hands=None, sq=(1, 1, 1), **face):   # the glue as a character on the knee; hands: a point of the bed that both hands hold
    M = facing(n1(A(-.06, -1, .16)), up); k = 1.13*s; q = None if hands is None else M.T@(np.asarray(hands, 'f8')-p)/k; arms = ((-1.25, -.35, -.35), (1.25, -.35, -.35)) if q is None else (q+A(-.14, 0, .10), q+A(.14, 0, -.10)); G['g'].at(p, s, M, sq=sq, arms=arms, legs=0, t=t, **face); return M
def pullh(t): return key(t, (0, .22), (.42, .20), (.60, .50), (.80, .30), (1.0, .62), (1.22, .40), (1.6, .75))+.02*math.sin(t*50)
def holds_make(): T = Tug(pullh, 99., 1.6, 'holds').make(); g = glueman(); return dict(T=T, g=g)
def holds(G, t):   # 12. Yours is holding a bed sheet.   The glue, on his knee, with the sheet in its hands
    T = G['T']; a = at(12, 'holding'); p = T.show(t, dict(expr='pain', turn=2, nod=6, tilt=3, look=(.1, -.7), face=dict(eyes=['open', 'open'])), strings=False); c = p['g0']+A(.02, -.10, .10); s = pullh(t); glueblob(G, c, .235, (.25*s, 0, 1), t, p['G']+p['m']*.03+A(.10, -.02, -.04), sq=(1-.05*s, 1, 1+.08*s), expr='determined' if t < a-.05 else 'rage', look=(-.9, .35)); camera((-.05, -5.0, 3.2), (-.10, -.4, 2.36), 31); zoom(ease(a-.14, a+.22, t), 1.95, c+A(-.12, 0, .06), (.5, .46))
def clock(name='clock', par=None, col='#FF4A3D'):   # an alarm clock: middle at the origin, it looks to −y; radius .62
    e = empty(name, par); B = frame((0, -1, 0)); c, br, w = mat('clockb', col, .25, .5, coat=.7), mat('brass', '#F2C14E', .22, .7, coat=.6), mat('dial', '#FFFDF4', .5, .2)
    v, f = lathe(corners([(.02, -.22), (.52, -.22), (.64, -.10), (.64, .16), (.60, .24), (.52, .24), (.50, .16), (.02, .16)], .05), 72); put(name+'.b', v@B.T, f, c, e, ink=.026); v, f = lathe([(.01, .15), (.515, .15), (.515, .18), (.01, .18)], 64); put(name+'.d', v@B.T, f, w, e); G = [tube([(math.sin(k)*r0, -.185, math.cos(k)*r0), (math.sin(k)*.455, -.185, math.cos(k)*.455)], .017 if i % 3 else .026, 8) for i, k in enumerate(np.arange(12)*math.pi/6) for r0 in [.40 if i % 3 else .36]]; put(name+'.t', *join(*G), flat('ink1', INK), e)
    for s in (-1, 1):
        d = n1(A(s*.62, 0, 1)); v, f = lathe([(.02, .02), (.25, .02), (.27, .05), (.262, .10), (.235, .155), (.19, .20), (.13, .232), (.06, .248), (.01, .25)], 48); put(name+'.bell%d' % s, v@frame(d, (0, 1, 0)).T+d*.72, f, br, e, ink=.022); put(name+'.st%d' % s, *tube([d*.60, d*.75], .045, 12), br, e, ink=.012); put(name+'.f%d' % s, *tube([A(s*.34, 0, -.48), A(s*.50, 0, -.80)], [.075, .055], 14, cap=5), br, e, ink=.018)
    h = empty(name+'.ham', e, (0, 0, .62)); put(name+'.h', *join(tube([(0, 0, 0), (0, 0, .30)], .035, 10), ball((0, 0, .34), (.11, .08, .075), 24, 16)), br, h, ink=.016); hh, mm = empty(name+'.hh', e, (0, -.20, 0)), empty(name+'.mm', e, (0, -.215, 0)); put(name+'.h1', *tube([(0, 0, -.05), (0, 0, .25)], [.034, .026], 10), flat('ink1', INK), hh); put(name+'.h2', *tube([(0, 0, -.06), (0, 0, .38)], [.026, .018], 10), flat('ink1', INK), mm); put(name+'.hub', *ball((0, -.215, 0), .045, 20, 12), c, e); return e
def ring(name, p, B, k=1., t=0., on=1., hh=8.0, mm=12.):   # hh, mm: hours, minutes; on: how much it rings
    j = on*math.sin(t*88); place(bpy.data.objects[name], np.asarray(p, 'f8')+A(.025*on*math.sin(t*71), 0, .02*on*math.sin(t*97))*k, B@rot(0, 5*j, 0), k); E = bpy.data.objects; E[name+'.ham'].rotation_mode = E[name+'.hh'].rotation_mode = E[name+'.mm'].rotation_mode = 'XYZ'; E[name+'.ham'].rotation_euler = (0, R(24*j), 0); E[name+'.hh'].rotation_euler = (0, R(hh*30+mm*.5), 0); E[name+'.mm'].rotation_euler = (0, R(mm*6), 0)
def late_make(): clock(); return dict(T=Tug(pull1, SLIP, REST+.05, 'hook').make())
def late(G, t):   # 13. And you're late.   The alarm clock jumps in front of his nose
    a = at(13, 'late'); k = snap(t, .02); p = G['T'].show(REST, dict(expr='wow' if t < a-.04 else 'scream', turn=3*math.sin(t*50)*(t > a), nod=2, look=(.25, -.25), face=dict(sweat=0)), body=dict(bend=2), arms=dict(l=dict(p=(-1.25, -.75, 3.35), hand='open', fwd=(-.25, -.2, 1), palm=(.1, -1, 0), elbow=(-1, .2, -.5)), r=dict(p=(1.35, -.75, 3.35), hand='open', fwd=(.25, -.2, 1), palm=(-.1, -1, 0), elbow=(1, .2, -.5)))); c = lerp(A(.30, -2.6, .9), A(.34, -2.35, 2.50), k)+A(0, 0, .10*abs(math.sin(t*19))*(t > .3))+A(-.05, -1.8, .30)*(1-ease(.02, .20, t)); ring('clock', c, rot(0, 0, 0), .80, t, 1., 8, 47); camera((0, -7.6, 3.6), (.05, 0, 2.62), 42); zoom(snap(t, a-.05), 1.45, lerp(c, A(0, -.8, 3.4), .45), (.5, .42))
def pull2(t): return key(t, (0, -.12), (.30, -.10), (.48, .30), (.80, .25), (1.02, .80), (1.12, .72), (1.45, 1.62))+.02*math.sin(t*55)*(t > .4)
def pull_make(): return dict(T=Tug(pull2, 99., 1.55, 'pull').make())
def pull(G, t):   # 14. So you grab it and pull...   Seen from the other side of the leg
    T = G['T']; a, c = at(14, 'grab'), at(14, 'pull'); k = ease(a-.18, a+.02, t); p = T.pose(t); R_, L_ = T.hands(p); up, F = A(-.9, .1, .25), A(-.2, .5, .8)
    def arms(S, p):
        h = [S.hand(L_, up, F, 'l', reach=1.15, stretch=True), S.hand(R_, up, F, 'r', reach=1.15, stretch=True)]
        if k < 1: o = [S.hand(L_+A(-.5, -.1, .9)*(1-k), up, F, 'l', reach=1.15, stretch=True), S.hand(R_+A(.2, -.1, 1.0)*(1-k), up, F, 'r', reach=1.15, stretch=True)]; h = [{**q, 'hand': 'claw' if k < .7 else 'fist'} for q in o]
        return dict(l=h[0], r=h[1])
    T.show(t, dict(expr='determined' if t < a+.1 else 'pain' if t < c else 'scream', turn=6, nod=-4 if t < c else -9, tilt=3, look=(-.1, -.6), face=dict(hairup=0, sweat=1)), arms=arms); camera((4.9, -6.6, 3.5), (-.12, -.35, 2.25), 45); zoom(ease(c-.10, c+.24, t), 1.24, lerp(p['g0'], p['G'], .5)+A(.45, 0, .55), (.5, .43))
def footie(name, p, d, s, k, wag=0.):   # a little foot in a striped sock that comes out of the glue; the toes look to the viewer's right
    F = frame(n1(np.asarray(d, 'f8')), (0, -1, 0)); F = np.stack([F[:, 0]*np.sign(F[0, 0] or 1), F[:, 1]*np.sign(F[0, 0] or 1), F[:, 2]], 1); P = cr([(0, 0, -.3), (0, 0, .35*k), (.06*wag, 0, .95*k)], 14); v, f = tube(P, .20, 24, cap=4); u = np.linalg.norm(v[:, None]-P[None], axis=2).argmin(1)/(len(P)-1); col = np.where((((u*6.4) % 1) > .5)[:, None], C0('#4FA8F0'), C0('#FFFFFF')); put(name+'.s', v*s@F.T+np.asarray(p), f, mat('sock', '#FFFFFF', .8, .2, sheen=.3, attr='Col'), None, ink=.010, col=col); v, f = ball((0, 0, 0), (.44, .25, .22), 30, 20); put(name+'.f', (v@np.array(Matrix.Rotation(R(16*wag), 3, 'Y')).T+A(.20+.06*wag, -.02, 1.05*k))*s@F.T+np.asarray(p), f, mat('sockf', '#FFFFFF', .7, .2, sheen=.3), None, ink=.010)
def stop_make(): return dict(T=Tug(pull2, 99., 1.55, 'pull').make())
def stop(G, t):   # 15. Stop!   Everything freezes, and a foot kicks inside the glue
    T = G['T']; p = T.show(1.45, dict(expr='shock', turn=4, nod=-7, look=(.05, -.7)), body=dict(bend=11, lean=-5), stretch=True); k = snap(t, .34); m = p['g0']+T.d*.08+p['n']*.05+A(0, 0, -.06); footie('foot', m, A(.16, -.72, -.60), .30, max(.02, k), .9*math.sin(t*34)*k); camera((-.05, -7.4, 4.0), (-.10, 0, 2.1), 40); zoom(snap(t, -.01), 3.3, m+A(-.10, 0, .06), (.5, .45))
def still(G, t, face, **k): return G['T'].show(REST, face, **k)   # the sheet hangs from his knee
def soak_make(): jug(); return dict(T=Tug(pull1, SLIP, REST+.05, 'hook').make())
def pour(t, tip, end, a, k=1.):   # the jug tilts and the water falls from its spout on `end`
    q = ease(a-.22, a, t); B = rot(0, -8-68*q, -14); place(bpy.data.objects['jug'], tip-B@A(-1.55, 0, .70)*k, B, k); f = ease(a, a+.12, t); o = 'stream'
    if f <= 0: tip = tip+A(0, 0, 9); f = .01
    e = lerp(tip, end, f); stream(o, [tip, lerp(tip, e, .3)+A(-.06, 0, .06), lerp(tip, e, .7)+A(-.05, 0, .06), e], .085*k*2, .075*k*2, t); splash('splash', end if f > .95 else end+A(0, 0, -9), t, r=.045)
def soak(G, t):   # 20. So soak it.
    a = at(20, 'soak'); p = G['T'].pose(REST); end = p['g0']+A(.0, -.10, .10); tip = p['g0']+A(.10, -.12, 1.15); B = rot(0, -8-68*ease(a-.22, a, t), -14); h = tip-B@A(-1.55, 0, .70)*.62
    still(G, t, dict(expr='determined' if t < a else 'calm', turn=4, nod=8, tilt=-3, look=(.1, -.7)), hush=((.445, -1.435, 1.965), .085), body=dict(bend=-2, lean=2), arms=lambda S, p: dict(l=REST_L, r=S.hand(h, B@A(0, 0, 1), A(-.9, -.35, 0), 'r', reach=1.25))); pour(t, tip, end, a, .62); KNEE(.2); zoom(ease(at(20, 'it')-.12, at(20, 'it')+.2, t), 1.65, p['g0']+A(.05, 0, .25), (.5, .45))
def soften_make(): jug(); return dict(T=Tug(pull1, SLIP, REST+.05, 'hook').make(), g=glueman())
def soften(G, t):   # 21a. Warm water softens the glue   … and it lets go
    T = G['T']; a, c = at(21, 'softens'), at(21, 'glue'); k = ease(a-.05, c+.05, t); f = ease(c-.05, c+.40, t); p = T.pose(REST); m = p['g0']+A(.02, -.10, .10-.06*k); e = m+A(.03, 0, .26-.08*k); tip = p['g0']+A(.12+.03*math.sin(t*9), -.12, 1.17+.02*math.sin(t*13)); B = rot(0, -76, -14); h = tip-B@A(-1.55, 0, .70)*.62
    still(G, t, dict(expr='wow', turn=4, nod=8+4*math.sin(t*10)*(1-k), tilt=-3+4*math.sin(t*8)*(1-k), look=(.1, -.7)), strings=False, body=dict(bend=-2, lean=2), arms=lambda S, p: dict(l=REST_L, r=S.hand(h, B@A(0, 0, 1), A(-.9, -.35, 0), 'r', reach=1.25)))
    glueblob(G, m, .235, (.10*math.sin(t*5), 0, 1), t, p['g0']+A(-.24-.10*f, -.16, .10-.12*k-.25*f) if f < .5 else None, sq=(1+.16*k, 1, 1-.26*k), expr='rage' if t < .22 else 'shock' if t < .42 else 'calm' if t < c else 'innocent', look=(0, .3))
    pour(t, tip, e, -1, .62); steam('steam', m+A(0, .12, .30), t, k, s=.62); camera((-.05, -5.0, 3.2), (.06, -.4, 2.36), 31+1.8*clamp(t/a)); zoom(ease(a-.10, a+.30, t), 1.8, m+A(0, 0, .10), (.5, .46))
class Flag(Tug):   # the corner comes off the knee and he waves the sheet
    def __init__(self): super().__init__(pull1, SLIP, REST+.05, 'hook'); self.T2 = .90
    def hold(self, t): p0 = super().pose(REST); k = ease(.10, .46, t); return lerp(p0['G'], A(-1.42, -.80, 3.72), k)+A(-.25, -.75, .1)*math.sin(math.pi*k)+A(.10*math.sin(t*15), 0, .06*math.sin(t*21))*ease(.4, .55, t)
    def pins2(self, t): g = self.hold(max(t, 0)); a, b = PG[2:]; return [(PG[0], PG[1], g+a*A(.55, -.30, -.2)+b*A(.05, -.15, -.95))]
    def make(self): super().make(); x = np.stack([_a-GA, -(_b-GB)-.9, 0*_a+.75], -1); self.F = sim('flag', self.P[-1].astype('f8'), self.pins2, lambda t: self.hits(REST)[:1]+self.hits(REST)[4:], T=self.T2, settle=0., sub=12, rest=x, drag=1.2, key=inspect.getsource(Flag)+repr(SEN[0])); return self
def free_make(): return dict(T=Flag().make())
def free(G, t):   # 21b. and you're free!
    T = G['T']; a = at(21, 'free'); S = T.S; k = ease(.10, .46, t); b = abs(math.sin(t*13))*ease(.35, .5, t); S.body(bend=2+7*k, lean=-2*k); B = S.legat(1, (.40, -.08, .505+.10*b), -6, 1+24*k+6*b); wound(S.L, 'wound', S.e[1], kind='pink'); g = T.hold(t); sheet(T.F[min(len(T.F)-1, round(t*60))], W, H)
    S.m.pose(t=t, **S.k, expr='wow' if t < .16 else 'laugh', turn=-3, nod=6-14*k+3*b, tilt=-5*k, look=(-.4, .3), l=S.hand(g, (-.2, 0, 1), (.5, -.6, .3), 'l', reach=1.2), r=S.wrist(lerp(A(1.1, -.6, 2.0), A(1.55, -.55, 3.72+.10*b), k), (.15, -.1, 1), (-.2, -1, 0), 'fist', elbow=(1, .1, -.4), reach=1.1)); camera((0, -8.0, 3.9), (.02, 0, 2.62), 38.5); zoom(snap(t, a-.05), 1.16, (0, 0, 3.1), (.5, .42))
JAR = A(.86, -1.50, 1.42)
def jarhand(S, up=0.): p = JAR+A(0, 0, up); place(bpy.data.objects['jar'], p, rot(0, 0, 4), .62); return S.wrist(p+A(.12, .52, -.12), (-.10, -1, .06), (0, .05, 1), 'cup', reach=1.12)   # the jar stands on his palm
def grease_make(): Q = Room(dark=False); nail(Q.S.m.arms['l']); jar(); return dict(R=Q)
def grease(G, t):   # 22. Now grease it with petroleum jelly.
    Q = G['R']; a, b, c = at(22, 'grease'), at(22, 'it'), at(22, 'jelly'); S = Q.sit(lift=1, bend=-4, lean=1); k = ease(a-.04, b+.06, t); w = (t-b)*9; on_ = ease(b, b+.12, t); s = .10*on_; z = ease(c-.02, c+.26, t); q0 = JAR+A(0, 0, .56); q1 = Q.g+Q.n*.10+facing(Q.n)@A(s*math.cos(w)*1.2, 0, s*math.sin(w)); tip = lerp(q0, q1, k)+A(0, -.15, .35)*math.sin(math.pi*k)+A(-.75, -.25, .30)*z
    Q.face(t, S.poke(tip, lerp(A(.75, -.35, -.55), A(.86, .30, -.40), k), A(-.1, -.8, -.6), 'l', reach=1.32, elbow=(-1, .1, -.1)), jarhand(S), 'pink', expr='think' if t < b else 'happy', turn=3, nod=9, tilt=4, look=(.35*(1-k), -.72)); r = .05+.20*ease(b, c+.1, t); smear('smear', S.L, S.e[1], r if t > b-.02 else 0., .032); o = put('dab', *ball(tip+n1(lerp(A(.75, -.35, -.55), Q.n*-1, k))*.02, .085*(1-.55*on_)*ease(-.05, .08, t)+1e-3, 24, 16), jelly(), None, ink=.010)
    KNEE(.3+.5*ease(0, 1.6, t)); zoom(ease(c-.14, c+.2, t), 1.95, Q.g+A(0, 0, .06), (.5, .45)); glint(Q.g+A(-.10, -.32, .15), t, c+.02, .40, .34)
def late2_make(): Q = Room(dark=False); clock(); jar(); return dict(R=Q)
def late2(G, t):   # 24. But you're late.   It lands on his hair
    Q = G['R']; a = at(24, 'late'); k = clamp(t/.20); h = knock(t-.20, 3.2, 9); S = Q.sit(lift=1, bend=-1-4*h); r = jarhand(S, .55-.12*h); tip = A(-1.02, -1.25, 3.05); Q.face(t, S.poke(tip, (.12, -.1, 1), (.3, -1, 0), 'l', elbow=(-1, .1, -.8)), {**r}, 'pink', expr='happy' if t < .18 else 'shock', turn=2, nod=1+10*h, look=(0, .1) if t < .18 else (.05, .8)); put('dab', *ball(tip, .085, 24, 16), jelly(), None, ink=.010)
    c = A(.06, -.62, lerp(8.4, 5.74, k*k)-.16*h+.10*abs(math.sin((t-.2)*17))*(t > .2)); ring('clock', c, rot(4, 0, 0), .80, t, 1., 8, 58); camera((0, -8.4, 3.9), (.05, 0, 3.55), 38); zoom(snap(t, a-.05), 1.28, (.05, 0, 4.55), (.5, .42))
def skip_make():
    cyc(WALL, 3.5, -4); m = Mau('mau', shirt=SK, jacketd='#FFFFFF', pants='#FF9A3C', badge=False); jar(); o = put('desk', *box(5.0, 1.5, .10, 9, .05, 5, 72), mat('wood', '#C9794A', .62, .25), ink=.026); o.location = (0, -4.6, -.10); o = put('deskf', *box(4.8, 1.35, 1.6, 9, .05, 3, 72), mat('wood2', '#A2572F', .62, .25), ink=.02); o.location = (0, -4.6, -1.8); return dict(m=m)
def skip(G, t):   # 25. You skip that part.   He runs off and the jar stays there
    m = G['m']; c = at(25, 'part'); k = clamp((t-.02)/.62); x = lerp(.35, -5.6, k**1.6); s = math.sin(t*30); b = abs(math.cos(t*30)); m.root.location = (x, -1.2, -3.35+.16*b); sw = lambda q, sd: dict(p=(sd*.95, -.75*q-.15, 2.55+.35*max(0, q)), hand='fist', fwd=(0, -1, .5+.4*q), palm=(-sd, 0, 0), elbow=(sd*.3, .8, -.9)); m.pose('nervous' if t < .12 else 'oops', turn=-16, twist=-24, lean=-13, nod=2, look=(-.7, 0), t=t, l=sw(s, -1), r=sw(-s, 1)); j = knock(t-.18, 5, 7); place(bpy.data.objects['jar'], (.12, -4.75, .0), rot(0, 5*j, 0), 1.0); camera((.05, -9.6, 1.55), (.02, -2, 1.05), 44); zoom(ease(c-.14, c+.2, t), 1.75, (.12, -4.75, .45), (.5, .45)); glint((.55, -5.35, .78), t, c+.06, .28, .40)
# ---------------------------------------------------------------- very close: what happens in the hole, under the sheet
FLOOR = lambda x, y: (float(hill(x, y)), 0.)
def macroday(k=1., top=4.2):   # the lamps stay under the sheet
    world('#FFF4EA', .74*k); light('key', (-6, -10, top), (0, 0, 1.2), 820*k, 4, '#FFF0DC'); light('fill', (7, -9, top*.8), (0, 0, 1), 420*k, 5, '#DCE8FF'); light('back', (0, 4, top*.95), (0, -1, 1), 200*k, 3, '#CFE4FF')
def macronight(k=1.):   # blue under the sheet; what shines is the glue and the lamp of the helmet
    world('#5C7BE0', .42*k); light('key', (-6, -9, 11), (0, 0, 1), 520*k, 5, '#AFC4FF'); light('fill', (7, -8, 4), (0, 0, 1), 330*k, 6, '#FFD9A0'); light('back', (2, 6, 8), (0, 0, 1), 520*k, 4, '#9DB8FF')
def feet(p, s): return A(p[0], p[1], hill(p[0], p[1])+1.72*s)   # where the middle of a ball goes so that it stands on the skin
def awake_make(): soil(); leghairs(); sky(); return dict(b=drop(hat=True), lit=awakelight, was=[None])
def awakelight(): macronight(); light('lamp', (0, -2.2, 2.9), (0, -9, 2.4), 260, .5, '#FFF0B0')
def awake(G, t):   # 8. Your blood didn't.   Two eyes in the dark; click: the lamp of the helmet
    a = at(8, "didn't"); on_ = t >= a; p = feet((0, -.9), 1.02)+A(0, 0, .22+.10*spring(t-a, 3, 9)); G['b'].at(p, 1.02, (0, 0, 3*knock(t-a, 4, 8)), arms=((-1.35, -.3, -.5), (1.35, -.3, -.5)) if not on_ else ((-1.2, -.55, -.35), (1.05, -.70, .78-.55*ease(a+.12, a+.34, t))), expr='sleep' if not on_ else 'wow' if t < a+.10 else 'determined', t=t)
    S = 1.02*1.13; k = snap(t, .14)*(1-wink(t, (.42, .47)))
    for i, s in enumerate((-1, 1)):   # in the dark only the eyes can be seen
        e = p+A(s*.352*S, -1.06*S, .10*S); o = put('eyeb%d' % i, *ball(e, (.31*S, .03, .33*S*max(k, .02)), 40, 24), flat('eyew', '#FFFFFF', 1.), None); q = put('eyep%d' % i, *ball(e+A(.10*S*math.sin((t-.2)*9), -.04, 0), (.12*S, .02, .12*S*max(k, .02)), 30, 18), flat('ink1', INK), None); show(o, not on_ and k > .06); show(q, not on_ and k > .06)
    for n, e in (('key', 520), ('fill', 330), ('back', 520), ('lamp', 260)):
        if n in bpy.data.objects: bpy.data.objects[n].data.energy = e if on_ else .6 if n != 'lamp' else 1e-4
    world('#5C7BE0', .42 if on_ else .012); show(bpy.data.objects['drop.helmet.g'], on_)
    if G['was'][0] not in (None, on_): import fast; fast.forget()   # the light changes all at once
    G['was'][0] = on_; camera((0, -11.2, 3.2), (0, 0, 1.55), 45+4*ease(0, .5, t)); zoom(snap(t, a-.02), 1.45, p+A(0, -.6, .35), (.5, .43))
def stir_make(): soil(); leghairs(); sky(); pot(); clock(); return dict(b=drop(hat=True), lit=lambda: (macronight(1.15), light('glow', (-.75, -4.3, 2.6), (.6, -3.2, 2.2), 90, 1.0, '#FFB84A')))
def stir(G, t):   # 9a. It stayed up all night   … stirring, while the hands of the clock fly
    a = at(9, 'up'); w = t*9.5; c = A(-.80, -3.1, hill(-.8, -3.1)-.05); place(bpy.data.objects['pot'], c, rot(0, 1.5*math.sin(w), 0), 1.05); f = A(c[0]+.42*math.cos(w), c[1]+.30*math.sin(w), c[2]+.75); g = A(.42+.13*math.cos(w), -3.55+.10*math.sin(w), 2.62); u = n1(g-f); put('paddle', *join(tube([f, g+u*.45], [.085, .075], 16, cap=5), box(.05, .20, .34, 5, .03, 3)), mat('wood', '#C9794A', .62, .25), None, ink=.022); bubbles('bub', c+A(0, 0, 1.03), .8, t)
    p = feet((1.22, -3.2), .80); s = .80*1.13; h = lambda q: (q-p)/s; G['b'].at(p+A(.05*math.cos(w), 0, 0), .80, (0, 4*math.cos(w), -8), arms=(h(g), h(g-u*.42)), ground=FLOOR, expr='determined' if t < a else 'tired' if t < a+.35 else 'deadpan', look=(-.6, -.1), t=t); ring('clock', A(-.15, -2.2, 5.05), rot(6, 0, 0), 1.75, t, 0., 11+t*5.6, 60*t*5.6); camera((.18, -12.4, 4.3), (.24, 0, 2.05), 44); zoom(ease(at(9, 'night')-.14, at(9, 'night')+.2, t), 1.38, A(.62, -3, 2.55), (.5, .44))
def pour_make(): soil(); leghairs(); sky(9.); pot(); return dict(b=drop(hat=True), lit=lambda: (macronight(1.15), light('glow', (0, -3.6, 3.2), (0, 0, 0), 70, 1.2, '#FFB84A')))
def pourglue(G, t):   # 9b. making glue to plug the hole.
    a, c = at(9, 'glue'), at(9, 'hole'); k = ease(a-.28, a+.05, t); o = A(-2.15, .35, hill(-2.15, .35)+.42+.95*ease(a-.36, a-.05, t)); B = rot(0, 8+82*k, 0); place(bpy.data.objects['pot'], o, B, .92); lipp = o+B@A(.98, 0, 1.24)*.92; f = ease(a-.05, a+.12, t); lv = lerp(-1.75, .02, ease(a+.05, c+.10, t)); end = A(-.35, .10, lv); bot = lerp(lipp, end, f); run_ = 1-ease(c-.02, c+.22, t); show(bpy.data.objects['pot.g'], k < .5)
    stream('stream', [lipp-A(.10, 0, .05), lerp(lipp, bot, .22)+A(.16, 0, .10), lerp(lipp, bot, .6)+A(.12, 0, .05), bot], max(.24*f*run_, .004), max(.17*f*run_, .004), t, amber()); show(bpy.data.objects['stream'], f*run_ > .04); fluid('lake', lv, t); p = feet((-3.15, .75), .82)+A(.10*k, 0, .06*math.sin(t*20)*k); s = .82*1.13; h = lambda q: (q-p)/s; G['b'].at(p, .82, (0, 14*k, 16), arms=(h(o+B@A(-.95, -.35, .75)*.92), h(o+B@A(-.80, -.60, .35)*.92)), ground=FLOOR, expr='determined' if t < c-.05 else 'happy', look=(.7, -.4), t=t)
    camera((-.80, -10.8, 6.6), (-1.0, .3, .62), 44); zoom(ease(c-.14, c+.22, t), 1.45, A(-.35, -.2, .35), (.5, .44)); glint(A(.75, -1.6, .92), t, c+.10, .32, .75)
def eyes_make(): cyc('#0C1236', 6, -6); return dict(lit=lambda: world('#26337A', .8))
def eyes(G, t):   # 16. Something else is stuck in there.   Eyes open in the dark, one pair after another
    P = [(-.36, 3.02, .50, .08), (.62, 3.72, .40, at(16, 'else')), (.58, 2.42, .46, at(16, 'stuck')-.04), (-.62, 1.96, .38, at(16, 'in')-.02)]; b = at(16, 'there')
    for i, (x, z, r, a) in enumerate(P):
        k = snap(t, a)*(1-wink(t, (b-.02+.02*i, b+.05+.02*i)))*(t > a); lk = A(math.sin(t*7+i*1.7), 0, .35*math.cos(t*5+i))*(t < b)
        for s in (-1, 1): e = A(x+s*r*.60, 0, z+.03*math.sin(t*9+i)); o = put('e%d%d' % (i, s), *ball(e, (r*.50, .05, r*.56*max(k, .02)), 44, 26), flat('eyew', '#FFFFFF', 1.), None, ink=.020); q = put('p%d%d' % (i, s), *ball(e+A(.17*r*lk[0], -.07, .15*r*lk[2]), (r*.23, .02, r*.23*max(min(k, 1), .02)), 30, 18), flat('ink1', INK), None); w = put('w%d%d' % (i, s), *ball(e+A(.17*r*lk[0]+.08*r, -.10, .15*r*lk[2]+.10*r), (r*.07, .02, r*.07*max(min(k, 1), .02)), 16, 10), flat('eyew', '#FFFFFF', 1.), None); [show(y, k > .04) for y in (o, q, w)]
    camera((0, -10, 2.2), (0, 0, 2.15), 62+5*ease(0, .6, t)); zoom(ease(at(16, 'in')-.10, b+.10, t), 1.22, (0, 0, 2.85), (.5, .43))
SOCKS = ('#4FA8F0', '#FF7A3C', '#7ED957', '#B06BE8')
def walk(c, x, y, s, ph, ground, up=.62, **k):   # on tiptoe: one long step after the other
    st = math.sin(ph); L_ = lambda q: ((-.36 if q > 0 else .36), -.10-.42*max(0, math.sin(ph if q > 0 else ph+math.pi)), -1.50+up*max(0, math.sin(ph if q > 0 else ph+math.pi))); c.at(A(x, y, ground(x, y)+1.74*s+.07*s*abs(st)), s, k.pop('rot', (0, 5*st, 16)), legs=(L_(1), L_(-1)), arms=k.pop('arms', ((-1.0, -.72, .15+.12*st), (1.0, -.72, .15-.12*st))), **k)
def tiptoe_make(): soil(raw=.8); leghairs(); sky(); return dict(c=[Cell('c%d' % i, sock=SOCKS[i]) for i in range(4)], lit=lambda: (macronight(1.7), light('moon', (-3, -7, 9), (0, 0, 0), 420, 3, '#E4ECFF'), light('glow', (.6, -1.2, .5), (0, 0, 3), 26, 1.6, '#FFC05A')))
def tiptoe(G, t):   # 17b. new skin was tiptoeing across the hole.
    fluid('lake', .02, 0.); a = at(17, 'tiptoeing'); x0 = lerp(-1.3, 2.75, t/2.37); g = lambda x, y: max(hill(x, y), .06 if math.hypot(x, y) < RH*1.02 else -9)
    for i, c in enumerate(G['c']): sh = i == 0 and .20 < t < 1.55; walk(c, x0-1.72*i, -.55+.12*(i % 2), .66, t*11+i*1.3, g, expr=('innocent', 'nervous', 'oops', 'suspicious')[i], look=(.55*math.cos(t*4+i), 0), blink=wink(t+i*.31, (.9, .96)), t=t, **(dict(arms=((-1.0, -.72, .05), (.05, -1.26, -.66))) if sh else {})); c.shh(sh)
    camera((x0*.8-.85, -11.4, 3.4), (x0*.8-.95, 0, 1.15), 47); zoom(ease(a-.12, a+.24, t), 1.42, A(x0-.62, -.6, 1.10), (.5, .46))
def stuck_make(): soil(raw=.9, pink=.25); leghairs(); return dict(c=[Cell('c%d' % i, sock=SOCKS[i]) for i in range(3)], lit=macroday)
HANG = [(-1.18, -.9, .70), (.30, -1.3, .86), (1.55, -.5, .66)]
def hang(G, t, up, faces, swing=1., glue=True):   # the new skin hangs from the sheet by its hair; up: how high the sheet is
    zs = 4.55+up; o = sky(zs/1.10, 9., sag=0., t=0.); W = np.zeros(len(o.data.vertices)*3); o.data.vertices.foreach_get('co', W); W = W.reshape(-1, 3); W = W[W[:, 2] > zs-1.2]
    for i, (c, (x, y, s)) in enumerate(zip(G['c'], HANG)):
        w = math.sin(t*9+i*2.1)*swing; d2 = (W[:, 0]-x)**2+(W[:, 1]-y)**2; q4 = np.argsort(d2)[:4]; top = A(x, y, np.average(W[q4, 2], weights=1/(d2[q4]+1e-4))-.015); p = A(x+.10*w, y, zs-1.25-1.13*s-.10*(i % 2)); f = math.sin(t*26+i*2); c.at(p, s, (0, 7*w, -4*w), sq=(.96, .96, 1.08), legs=((-.42, -.15-.25*f, -1.50+.12*f), (.42, -.15+.25*f, -1.50-.12*f)), arms=((-1.30, -.25, .55+.25*f), (1.30, -.25, .55-.25*f)), t=t, **faces[i])
        if glue: goo('goo%d' % i, p+A(0, 0, 1.13*s*1.02), top, (0, 0, 1), (0, 0, -1), ra=.34*s, rb=.50*s, n=4, thick=.30*s, thin=.11*s, sag=.0, seed=i+2, t=t)
def stuck(G, t):   # 18. Now it's glued to the sheet too.   The sheet goes up a little and the new skin hangs from it
    a, c = at(18, 'glued'), at(18, 'too'); up = -1.15*(1-snap(t, a-.05))+.10*math.sin(t*8); F = [dict(expr='nervous' if t < a else e, look=l) for e, l in (('oops', (.6, -.2)), ('shock' if t < c else 'cry', (0, -.6) if t < c else (0, 0)), ('scream', (-.5, -.3)))]; hang(G, t, up, F); camera((0, -11.6, 2.6), (.15, 0, 2.05), 45); zoom(ease(c-.12, c+.22, t), 1.62, A(.30, -1.3, 2.85), (.5, .44))
def rip_make(): soil(); leghairs(); return dict(c=[Cell('c%d' % i, sock=SOCKS[i]) for i in range(3)], b=drop(hat=True), lit=macroday)
def rip(G, t):   # 19. Rip it and you start over.   All of them fly away with the sheet; the drop looks out of the empty hole
    a, b, c = at(19, 'rip'), at(19, 'start'), at(19, 'over'); f = clamp((t-a-.10)/.42); up = 16*f**2.2; hang(G, t, .10*math.sin(t*8)*(1-f)-.12*math.sin(math.pi*clamp((t-a+.02)/.12))+up, [dict(expr='scream', look=(0, -.4))]*3); k = snap(t, b-.22); s = 1.0; p = A(0, -.6, hill(0, -.6)+1.72*s+.28-3.7*(1-k)); sg = ease(c+.02, c+.24, t)
    G['b'].at(p-A(0, 0, .10*sg), s, (4*sg, 0, 3*math.sin(t*3)), sq=(1+.03*sg, 1, 1-.04*sg), arms=((-1.35, -.3, -.55-.20*sg), (1.35, -.3, -.55-.20*sg)), expr='shock' if t < b+.10 else 'deadpan' if t < c else 'tired', look=(0, .8) if t < b+.10 else (0, .1), t=t); camera((0, -11.6, 3.0), (.10, 0, 1.75), 45); zoom(ease(c-.14, c+.2, t), 1.55, p+A(0, -.6, .30), (.5, .44))
def race_make(): return dict(c=[Cell('c%d' % i, sock=SOCKS[i]) for i in range(2)], s=scab(), lit=macroday, x=(leghairs(), sky()))
def race(G, t):   # 23. Skin heals faster without a crust.   On the jelly the new skin slides, and the crust flies out of the way
    a, b, c = at(23, 'heals'), at(23, 'without'), at(23, 'crust'); q = ease(a, c+.30, t); soil(dent=.42, raw=.75, pink=.15+.72*q, shiny=1.); hit = c-.06; u = t-hit; k = clamp((t+.05)/(hit+.05)); j = math.sin(t*30)
    x = -2.75+.05*math.sin(t*19)+1.70*ease(a-.02, hit, t)**1.5 if u < 0 else lerp(-1.05, -.72, ease(0, .25, u)); y = lambda x: float(hill(x, -1.0, .42))
    for i, (g, sd) in enumerate(zip(G['c'], (1, -1))): X = x*sd; g.at(A(X, -1.0-.2*i, y(X)+1.56*.80), .80, (0, 15*sd*(1-ease(0, .2, u)) if u > 0 else 15*sd+2*j, 24*sd*(1-ease(0, .2, u)) if u > 0 else 24*sd), legs=((-.40, -.15-.40*j, -1.36+.10*abs(j)), (.40, -.15+.40*j, -1.36+.10*abs(j))) if u < 0 else ((-.38, -.1, -1.40), (.38, -.1, -1.40)), arms=((-1.15, -.55, .30+.1*j), (1.15, -.55, .30-.1*j)) if u < 0 else (((-1.25, -.3, -.2), (1.02, -.75, .55)) if sd > 0 else ((-1.02, -.75, .55), (1.25, -.3, -.2))), expr='happy' if u < 0 else 'laugh', look=(.4*sd, 0), t=t)
    s = 1.02; p0 = A(0, .55, y(0)+1.62*s+.05)
    if u < 0: G['s'].at(p0+A(0, 0, .13*abs(math.sin(t*11))*(t < b)), s, (0, 5*math.sin(t*11), 0), arms=((-1.25, -.55, -.50), (1.25, -.55, -.50)), expr='angry' if t < b else 'suspicious' if t < c-.22 else 'shock', look=(.8*math.sin(t*5), 0) if t < c-.22 else (0, 0), t=t)
    else: G['s'].at(p0+A(1.6*u, 1.2*u, 8.6*u-4.*u*u), s, (0, 420*u, 0), arms=((-1.45, -.1, .7), (1.45, -.1, .7)), legs=((-.6, -.3, -1.35), (.6, -.3, -1.35)), expr='scream', t=t)
    camera((0, -12.0, 5.0), (0, 0, 1.30), 47); zoom(ease(c-.20, c+.12, t), 1.32, A(0, -.8, 1.75), (.5, .45))
def under_make():
    cyc('#5B1712', 5.5, -3); s = mat('lid', '#8A2C1F', .85, .2, bump=.25, bscale=(3, 3, 3)); v, f = cached('crust3', crust); put('lid', v@rot(90, 0, 0).T*A(3.6, 3.0, 1.5)+A(0, .2, 4.15), f, s, None, ink=.05); return dict(c=[Cell('c%d' % i, sock=SOCKS[i]) for i in range(4)], x=soil(dent=.30, raw=.7, pink=.88), lit=lambda: (world('#FFD0C8', .50), light('key', (-4, -10, 3.6), (0, 0, 1.4), 640, 4, '#FFE9DC'), light('fill', (6, -9, 3.2), (0, 0, 1.4), 330, 5, '#FFD0DA'), light('glow', (0, 2.0, 2.4), (0, -1, 1), 90, 1.6, '#FFB0A0')))
def under(G, t):   # 27. That's your skin healing.   Under the crust the new skin meets in the middle
    c = at(27, 'healing'); k = ease(.0, c-.04, t); h = snap(t, c-.04); soil(dent=.30, raw=.7, pink=.72+.38*k)   # the last bit of the hole closes as they meet
    for i, (g, sd, off, q) in enumerate(zip(G['c'], (-1, 1, -1, 1), (0, 0, 1.55, 1.62), (-1.35, -1.45, -.9, -1.0))): x = sd*(lerp(2.2, .72, k)+off); s = .70; w = abs(math.sin(t*15+i))*(1-k); inn = i < 2; g.at(A(x, q, float(hill(x, q, .30))+1.70*s+.08*w), s*(1+.05*h*inn), (0, sd*(-9*h*inn+3*math.sin(t*15+i)*(1-k)), -sd*16*(1-h*inn*.5)), arms=(((-1.2, -.5, -.1), (1.25, -.65, .15)) if sd < 0 else ((-1.25, -.65, .15), (1.2, -.5, -.1))) if inn else ((-1.1, -.6, .45*k), (1.1, -.6, .45*k)), expr=('happy', 'laugh')[i % 2] if t < c-.05 else ('love' if inn else 'happy'), look=(-sd*.5, 0), t=t)
    camera((0, -11.0, 2.9), (0, 0, 1.75), 45); zoom(ease(c-.14, c+.2, t), 1.45, A(0, -1.4, 1.55), (.5, .45))
# ---------------------------------------------------------------- real glue
def real_make(): cyc('#58C9BE', 3.2, 0); bottle(); return dict(b=drop(hat=True), lit=lambda: (world('#EAFBFF', .66), light('key', (-6, -9, 10), (0, 0, 2), 900, 4, '#FFF3E0'), light('fill', (7, -8, 5), (0, 0, 2), 420, 6, '#DCE8FF'), light('rim', (4, 2, 8), (0, 0, 2.5), 360, 2.5)))
def real(G, t):   # 10. Real glue.   A bottle as big as a house lands next to the drop
    a = at(10, 'glue'); h = .13; k = clamp(t/h); u = t-h; z = 7*(1-k*k); sq_ = 1-.13*knock(u, 3.6, 7) if u > 0 else 1.06; place(bpy.data.objects['bottle'], (.52, 0, z), rot(0, 3.0*knock(u, 2.6, 5), 8), (1.05/math.sqrt(sq_), 1.05/math.sqrt(sq_), 1.05*sq_)); s = .70; hop = .50*max(0, math.sin(math.pi*clamp(u/.30)))*(u > 0); p = A(-1.04, -1.15, 1.72*s+hop); up = ease(a-.05, a+.15, t)
    G['b'].at(p, s, (0, -4*up, 14), sq=(1+.05*knock(u-.3, 4, 9), 1, 1-.05*knock(u-.3, 4, 9)), arms=((-1.25, -.45, -.30), (1.38, .10, .35+.35*up)), expr='shock' if t < a-.05 else 'smug', look=(.8, .5) if t < a-.05 else (0, 0), t=t); camera((0, -13.5, 4.2), (-.06, 0, 2.02), 53+1.5*ease(0, 1, t)); zoom(ease(a-.10, a+.22, t), 1.26, A(-.13, -.6, 1.95), (.5, .45))
def lifted_make():
    cyc('#BFE6EA', 3.6, -2); L_, S_ = lady(), surgeon(); return dict(l=L_, s=S_, H0=L_.H.matrix_local.copy())
def lifted(G, t):   # 11. Surgeons use the same stuff in face-lifts.   Two dabs of glue, and up goes her face
    L_, S_ = G['l'], G['s']; a, b, c = at(11, 'use'), at(11, 'stuff'), at(11, 'facelifts'); k = -.55*ease(b-.06, c-.05, t)+(1.55*snap(t, c-.02) if t > c-.02 else 0.); Zl = -1.0; S_.root.location = (0, .95, -.10); L_.root.location = (0, -.55, Zl)
    face = dict(expr='sad' if t < a else 'suspicious' if t < b else 'nervous' if k < .6 and t < c+.2 else 'shock' if t < c+.30 else 'starstruck', look=(0, .1) if t < a-.12 else (-.75, .1) if t < b-.34 else (.75, .1) if t < b else (0, 0), tilt=6*knock(t-a+.02, 2.4, 6)-6*knock(t-b+.16, 2.4, 6), face=dict(sweat=0)); HL, HR = [dict(p=(s*.62, -.70, 1.72), hand='relax', fwd=(-s*.7, -.7, 0), palm=(0, .2, -1)) for s in (-1, 1)]; L_.pose(t=t, nod=2-4*k, bend=7*ease(c-.14, c, t), l=HL, r=HR, **face); [show(o, face['expr'] != 'shock') for o in bpy.data.objects if o.name.startswith((L_.n+'.lapel', L_.n+'.collar', L_.n+'.vee'))]; UP = Matrix.Translation((0, -.10*k, -1.7))@Matrix.Diagonal((1-.10*k, 1, 1+.32*k, 1))@Matrix.Translation((0, 0, 1.7)); L_.H.matrix_local = G['H0']@UP   # her chin stays where it is
    M = np.array(L_.headM()@UP); tp = [(M@np.append(A(s*.80, -.62, .28), 1))[:3]+A(0, -.55, Zl) for s in (-1, 1)]; d1, d2 = ease(a-.05, a+.12, t), ease(b-.30, b-.12, t)
    for i, (s, q, d) in enumerate(zip((-1, 1), tp, (d1, d2))): n_ = n1(A(s*.8, -.62, .28)); o = put('dab%d' % i, *spot(q, n_, .17*d+.001, .07, 3+i), amber(), None, ink=.012); show(o, d > .02)
    tgt = [q+n1(A(s*.8, -.5, .28))*.10 for s, q in zip((-1, 1), tp)]; far = [A(-1.55, -.75, 3.4), A(1.55, -.75, 3.4)]; ks = (ease(.05, a, t), ease(.30, b-.18, t)); arm = lambda i, s: poke(lerp(far[i], tgt[i], ks[i])-A(0, .95, -.10), A(-s*.72, -.45, -.52), A(-s*.3, .3, -.9), 'lr'[i], reach=1.25+.5*k, elbow=(s*1, .1, .1)); S_.pose('determined' if t < c else 'happy', t=t, nod=13, look=(0, -.6), l=arm(0, -1), r=arm(1, 1))
    camera((0, -10.4, 4.5), (0, 0, 3.95), 46+1.6*ease(0, c, t)); zoom(ease(c-.12, c+.2, t), 1.27, A(0, -.6, 3.75), (.5, .44))
LIST = [('hook', 0, hook_make, hook), ('itch', cut(2), itch_make, itch), ('lift', cut(3), lift_make, lift), ('one', cut(4), one_make, one), ('off', cut(5), off_make, off), ('bled', cut(6), bled_make, bled), ('asleep', cut(7), asleep_make, asleep), ('awake', cut(8), awake_make, awake),
        ('stir', cut(9), stir_make, stir), ('pour', cut(9, 'making'), pour_make, pourglue), ('real', cut(10), real_make, real), ('lifted', cut(11), lifted_make, lifted), ('holds', cut(12), holds_make, holds), ('late', cut(13), late_make, late), ('pull', cut(14), pull_make, pull), ('stop', cut(15), stop_make, stop),
        ('eyes', cut(16), eyes_make, eyes), ('snore', cut(17), snore_make, snore), ('tiptoe', cut(17, 'new'), tiptoe_make, tiptoe), ('stuck', cut(18), stuck_make, stuck), ('rip', cut(19), rip_make, rip), ('soak', cut(20), soak_make, soak), ('soften', cut(21), soften_make, soften), ('free', cut(21, 'and'), free_make, free),
        ('grease', cut(22), grease_make, grease), ('race', cut(23), race_make, race), ('late2', cut(24), late2_make, late2), ('skip', cut(25), skip_make, skip), ('back', cut(26), back_make, back), ('under', cut(27), under_make, under), ('again', cut(28), again_make, again)]
TOTAL = 46.08
NIGHT = {'itch', 'lift', 'one', 'off', 'bled', 'asleep', 'snore', 'back', 'again'}
def lights(): night() if sys.argv[1] in NIGHT else day()
def cover(G, t):   # the cover: the first picture, lower down, with room for the words (python3 scene.py cover cover3d --fast --size 1080x1920 --spp 24 --at 0)
    hook(G, .60); camera(A(-.12, -9.0, 4.6), A(-.30, 0, 3.36), 44)
if __name__ == '__main__': run(LIST, TOTAL, lights, extra=[('cover', 0., .06, hook_make, cover)], here=HERE)
