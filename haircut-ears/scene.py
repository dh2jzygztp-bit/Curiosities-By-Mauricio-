#!/usr/bin/env python3
"""The haircut Short in Blender (Mauricio in 3D, ink outline).

    python3 scene.py SHOT OUT_DIR --fast --size 1080x1920 --fps 60      our own renderer (blender3d/fast.py): the final pictures, a whole shot in order
    python3 scene.py SHOT OUT_DIR [--size 720x1280] [--spp 8] [--fps 15] [--part 0/2] [--threads 2] [--at 0,1.2]      Cycles
    (--only 1.2,1.6 in either: that piece of the shot)
    python3 scene.py --list [--fps 60]         the shots in order: name, start, seconds, pictures (and shots.json, for gen.js)

It writes OUT_DIR/SHOT_0000.jpg, … (--at: only those seconds), which video.js shows with {tpl:'seq', pics:'frames/SHOT_', n:…}. --part i/n makes every n-th frame, so several can run at once; pictures that are already there are skipped.
The times come from words.json (when each word is said): at(5, 'perfect') = the second of the shot in which sentence 5 says "perfect". The things and places are in props.py.
"""
import sys, os, time, json, re
HERE = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True; sys.path[:0] = [HERE, os.path.join(HERE, '..', 'Mauricio-New-Plantels', 'blender3d')]
from props import *
HERE = os.path.dirname(os.path.abspath(__file__))   # mau3d has a HERE of its own
YELLOW, TEAL = '#F2B632', '#1F8A97'
ease = lambda a, b, t: float(ss(a, b, t))
def key(t, *K):   # value at time t from (time, value) pairs, eased
    for (a, x), (b, y) in zip(K, K[1:]):
        if t < b: return x if t <= a else lerp(np.asarray(x, 'f8'), np.asarray(y, 'f8'), ease(a, b, t)) if np.ndim(x) else lerp(x, y, ease(a, b, t))
    return K[-1][1]
def spring(t, f=3.2, d=7.): return 0. if t <= 0 else 1-math.exp(-d*t)*math.cos(2*math.pi*f*t)   # 0 → 1 with a bounce
def knock(t, f=5., d=9.): return 0. if t <= 0 else math.exp(-d*t)*math.sin(2*math.pi*f*t)   # a shake that dies away
SEN = [[]]   # the 28 sentences: [(start, end, word), …]
for a, b, x in json.load(open(os.path.join(HERE, 'words.json'), encoding='utf8')):
    SEN[-1].append((a, b, re.sub(r"[^a-z']", '', x.lower().replace('\u2019', "'"))))
    if x[-1] in '.?!' and not x.endswith('...'): SEN.append([])
SEN = [q for q in SEN if q]; assert len(SEN) == 28, len(SEN)
word = lambda n, x: next(q for q in SEN[n-1] if q[2] == x)
on, off, T0 = (lambda n, x: word(n, x)[0]), (lambda n, x: word(n, x)[1]), (lambda n: SEN[n-1][0][0])
def wink(t, *k): return float(max(min(ss(a-.045, a+.005, t), 1-ss(b-.01, b+.07, t)) for a, b in k))   # a blink: from … to; the lid falls in .05 s and rises in .08
NOW = [0.]; at = lambda n, x: on(n, x)-NOW[0]; end = lambda n, x: off(n, x)-NOW[0]

# ---------------------------------------------------------------- the barbershop
def lights(k=1.):
    world('#E4ECFF', .56*k); light('key', (-4.5, -6, 9.5), (0, 0, 4.6), 330*k, 3.4, '#FFF3E0'); light('fill', (6, -5, 5), (0, 0, 4), 130*k, 5, '#CFE0FF'); light('rim', (3.5, 4.0, 8.5), (0, 0, 4.8), 420*k, 2.2); light('rim2', (-4, 4, 6), (0, 0, 4.8), 160*k, 2, '#FFE2B8'); light('wall', (0, -3, 16), (0, 6, 5), 1500, 9)
    only([bpy.data.objects['wall']], [o for o in bpy.data.objects if o.type == 'MESH' and o.name != 'cyc']); only([bpy.data.objects[q] for q in ('rim', 'rim2')], [o for o in bpy.data.objects if o.name in ('cyc', 'shelf-1', 'shelf1', 'b1', 'b2', 'b3', 'pot', 'plant')])   # the lamps behind him nearly touch the bathroom's shelves: there they burn, and the wall beside them glitters
def rr(hw, z0, z1, k, n=10): return [(sx*(hw-k)+k*math.cos(t), (z1-k if up else z0+k)+k*math.sin(t)) for sx, up, a0 in ((1, 0, -90), (1, 1, 0), (-1, 1, 90), (-1, 0, 180)) for t in np.radians(np.linspace(a0, a0+90, n))]
def chair():
    put('back', *slab(rr(1.42, .8, 4.30, .55), lambda x, z: 1.55, .42, .16), mat('leather', '#C9352C', .38, .5, coat=.35), None, ink=.026); put('backrim', *tube(np.array([(x, 1.42, z) for x, z in rr(1.44, .8, 4.32, .57)]), .075, 12, closed=True, up=(0, 1, 0)), mat('chrome', '#D4DBE4', .18, .9, coat=.6), None, ink=.016)
def cape(m):
    a = np.arange(120)*2*math.pi/120; g = [np.stack([rx*w*np.cos(a), ry*w*np.sin(a), np.full(120, z)], 1) for z, rx, ry, k in ((3.90, .40, .40, 0), (3.84, .47, .46, 0), (3.72, .74, .62, .01), (3.50, 1.06, .80, .035), (3.10, 1.30, 1.0, .06), (2.40, 1.44, 1.16, .085), (1.50, 1.56, 1.28, .11), (.60, 1.66, 1.38, .13)) for w in (1+k*np.cos(a*9+.6)+k*.5*np.cos(a*5+2),)]
    put('cape', *loft(list(cr(np.array(g).reshape(len(g), -1), 6).reshape(-1, 120, 3)[::-1])), mat('cape', TEAL, .62, .3, sheen=.3), m.torso, ink=.024); q = np.arange(48)*2*math.pi/48; put('capeneck', *tube(np.stack([.43*np.cos(q), .43*np.sin(q), 3.90+0*q], 1), .078, 16, closed=True), mat('capeband', '#FFFFFF', .6, .3), m.torso, ink=.016); under(m)
def under(m):   # nothing of the suit shows through the cape
    for o in bpy.data.objects:
        if o.name.startswith(m.n+'.') and any(k in o.name for k in ('.jacket', '.lapel', '.collar', '.vee', '.pin', '.pocket', '.zip', '.button', '.q', '.sleeve', '.cuff', '.hl.', '.hr.')): o.hide_render = True
def moustache(b, w=1.):
    G = [ball(b.S(np.array([0.]), np.array([-.262]), .075)[0], (.085, .062, .072), 20, 14)]
    for s in (-1, 1): c = cr([(s*.02, -.265), (s*.17, -.225), (s*.36, -.275), (s*.52, -.29), (s*.63, -.20), (s*.60, -.115)], 6); G.append(tube(b.S(c[:, 0], c[:, 1], .125), np.interp(np.linspace(0, 1, len(c)), [0, .18, .5, .8, 1], [.085, .118, .088, .048, .014])*w, 16, flat=.72, up=(0, -1, 0)))
    b.part('tache', *join(*G), b.hairm, ink=.018)
def barber():
    b = Mau('bar', skin='#E0A06C', blush='#E8705C', hair='#3A2418', brow='#3A2418', jacket='#FFFFFF', jacketd='#C9352C', shirt='#C9352C', pants='#2B3346', badge=False); b.haircut('bald', 0); k = b.skin.node_tree.nodes['Principled BSDF'].inputs; k['Roughness'].default_value = .24; k['Coat Weight'].default_value = .35; return b
# the clippers (blade towards +z) and the barber's arm that holds them, both in the coordinates of the head they shave
def clippers(name='clip', par=None):
    e = empty(name, par); body, met = mat('clipb', '#2A2E38', .32, .5, coat=.5), mat('metal', '#D3DBE5', .2, .8)
    put(name+'.body', *loft([sq(a, b, z, 3.2, 40) for z, a, b in ((-.62, .10, .09), (-.58, .135, .115), (-.30, .15, .125), (.0, .165, .13), (.26, .185, .135), (.34, .18, .125), (.37, .15, .10))]), body, e, ink=.022); put(name+'.head', *loft([sq(a, b, z, 4, 40, 0, .02) for z, a, b in ((.33, .165, .085), (.40, .205, .080), (.50, .220, .060), (.52, .215, .045))]), met, e, ink=.020)
    put(name+'.teeth', *join(*[tube([(x, .02, .50), (x, .015, .64)], [.019, .011], 8) for x in np.linspace(-.19, .19, 9)]), met, e, ink=.012); put(name+'.sw', *ball((0, -.13, .02), (.045, .04, .10), 24, 14), mat('clipr', '#E5342B', .35, .5, coat=.4), e, ink=.012); return e
class Arm:
    def __init__(self, H, tool=None):
        self.H = H; self.c = (tool or clippers)(par=H); self.h = empty('bhand', H); self.tan = mat('bskin', '#E0A06C', .5, .35, coat=.1); self.tan2 = mat('bskin2', '#C07E4C', .6, .3)   # the forearm is next to the lamp
        h = cached('hand.fist', lambda: hand('fist')); put('bfist', *h, self.tan, self.h, ink=crease(*h, .018, .024))
    def at(self, tip, d, F=(.10, -.80, -.42), K=1.10):   # tip of the blade, where it points, and the fingers
        d = n1(np.asarray(d, 'f8')); y = A(.1, .75, .6); y = n1(y-d*(y@d)); place(self.c, tip-d*.64*K, np.stack([np.cross(y, d), y, d], 1), K); F = np.asarray(F, 'f8'); F = n1(F-d*(F@d)); B = np.stack([d, np.cross(F, d), F], 1); w = tip-d*.95*K-B@(A(0, -.17, .40)*1.12); place(self.h, w, B, 1.12)
        q = cr([w+F*.10, w-F*.25+A(-.05, 0, .06), w+A(-.52, .71, .71), w+A(-.72, .95, .96)], 8); put('barm', *tube(q, np.interp(np.linspace(0, 1, len(q)), [0, .4, 1], [.135, .175, .20]), 24), self.tan2, self.H, ink=.022); put('bsleeve', *tube(np.linspace(w+A(-.50, .68, .68), w+A(-1.6, 1.98, 2.02), 9), np.linspace(.275, .34, 9), 26), mat('bwhite', '#FFFFFF', .7, .2), self.H, ink=.022)
def tuft(name, p, rot, s, m):   # a little bunch of cut hair
    if bpy.data.objects.get(name) is None:
        u = np.linspace(-1, 1, 11); put(name, *join(*[tube(np.stack([u*n+dx, .1*(k % 2)+0*u, .55*n*(1-u*u)+(k-1.5)*.24], 1), .135*np.sqrt(np.clip(1-abs(u)**2.4, .02, 1)), 12) for k, (n, dx) in enumerate(((.72, -.10), (1.0, .02), (.86, .12), (.60, .05)))]), m, None, ink=.062)
    o = bpy.data.objects[name]; o.location = p; o.rotation_mode = 'XYZ'; o.rotation_euler = rot; o.scale = (s,)*3
def star(name, p, s):   # a glint
    if bpy.data.objects.get(name) is None: k = np.arange(14)[:, None]/14; c = -.15; Q = (1-k)**2*A(1, 0)+2*k*(1-k)*A(c, c)+k*k*A(0, 1); q = np.concatenate([Q@np.array(m) for m in ([[1, 0], [0, 1]], [[0, 1], [-1, 0]], [[-1, 0], [0, -1]], [[0, -1], [1, 0]])]); n = len(q); put(name, np.concatenate([np.stack([q[:, 0], 0*q[:, 0], q[:, 1]], 1), [(0, 0, 0)]]), np.stack([np.arange(n), (np.arange(n)+1) % n, np.full(n, n)], 1), flat('glint', '#FFFFFF', 1.3))   # four points joined by curves
    o = bpy.data.objects[name]; o.location = p; o.scale = (max(s*.8, 1e-3),)*3; o.hide_render = s < .02

# ---------------------------------------------------------------- helpers for the shots
FRONT = lambda lens=72, z=4.92, h=7.6, x=0., d=13.2: camera((x, -d, h), (x, 0, z), lens)
def zoom(k, z, p=None, at=(.5, .43)):   # goes at the end of a pose, after camera(): k (0…1) = how much of it is done, z = how many times bigger, p = the point of the world that ends at `at` (part of the width, part of the height; the captions are at .73)
    if abs(k) < 1e-4: return
    o = bpy.context.scene.camera; L0 = o.data.lens; o.data.lens = L0*z**k
    if p is None: return
    q = o.rotation_quaternion; F, U_, X = (np.array(q@V(v)) for v in ((0, 0, -1), (0, 1, 0), (1, 0, 0))); c = np.array(o.location); p = np.asarray(p, 'f8'); d = (p-c)@F; h = 36/(L0*z)*d; end = p-X*((at[0]-.5)*h*9/16)+U_*((at[1]-.5)*h); w = (1-z**-k)/(1-1/z)   # one point of the picture stays still, as with a real lens
    o.rotation_quaternion = V(lerp(c+F*d, end, w)-c).to_track_quat('-Z', 'Y')
snap = lambda t, a: spring(t-a, 2.4, 10.)   # a quick one that goes a little too far and comes back
def EAR(m, out=.22): bpy.context.view_layer.update(); return np.array(m.H.matrix_world@V(EH+EW*out))   # his left ear, where it is now
def headM(turn=0., nod=0., tilt=0., x=0.): return np.array(Matrix.Translation((x, 0, 3.95))@Euler((R(-nod), R(tilt), R(turn)), 'YXZ').to_matrix().to_4x4()@Matrix.Scale(1.13, 4)@Matrix.Translation((0, 0, 1.0)))   # head → world, the same sum as Mau.pose
def world_(M, p, w=1): q = M@np.append(np.asarray(p, 'f8'), w); return q[:3] if w else n1(q[:3])
EX, EW, EZ = A(.616, .788, 0), A(.788, -.616, 0), A(0, 0, 1)   # his left ear (the viewer's right) in the coordinates of the head: towards the back, out of it, up
EH = A(1.02, .06, -.03)+1.08*(-.012*EX-.03*EZ+.02*EW)   # its hole
def hole(m): v, f = ball((0, 0, 0), (.066, .080, .014), 30, 14); put('hole', v@np.stack([EX, EZ, EW])+EH-EW*.012, f, flat('hole', '#4A0F14'), m.H)   # painted dark, so it is seen from the front
def plug(w, out=.05, s=.15, **face): w.at(EH+EW*out, s, rot=(0, 0, 52), limbs=False, **face)   # the wax looking out of the ear
def grab(grip, up=(0, 0, 1), F=(-.15, -1, 0), sd='r', hand='fist', **k):   # a fist round a stick that points to `up` (or a thumb up)
    up, F = n1(np.asarray(up, 'f8')), n1(np.asarray(F, 'f8')); F = n1(F-up*(F@up)); N = np.cross(F, up) if sd == 'r' else np.cross(up, F); return dict(p=np.asarray(grip, 'f8')-F*.42-N*.14, hand=hand, fwd=F, palm=N, **k)
def lip(f, k): return [[x, a[1]+(z-a[1])*k if 0 < i < len(f['bot'])-1 else z] for i, ((x, z), a) in enumerate(zip(f['bot'], f['top']))]   # the lower edge of the mouth, k of the way open
def glint(p, t, a, d=.45, s=.55, side=False): star('glint', p, s*math.sin(math.pi*clamp((t-a)/d))); bpy.data.objects['glint'].rotation_euler[2] = R(90)*side
def pulse(t, T, w=.07): return max(math.exp(-((t-q)/w)**2) for q in T)
def salon(bald=False, bg=YELLOW): cyc(bg, 6, 0); m = Mau(); m.haircut('bald', .66) if bald else None; cape(m); chair(); return m
def stride(m, a):   # stiff angry steps
    for s in (-1, 1):
        for k in ('leg', 'shoe', 'sole'): o = bpy.data.objects['%s.%s%d' % (m.n, k, s)]; o.rotation_mode = 'QUATERNION'; o.matrix_local = Matrix.Translation((0, 0, 1.9+max(0, math.cos(a)*s)*.16))@Matrix.Rotation(R(27)*math.sin(a)*s, 4, 'X')@Matrix.Translation((0, 0, -1.9))
def tunes(t, M, n=(('na', 0.), ('nb', .5)), speed=.95):   # notes that fly into his ear
    for nm, o in n:
        e = bpy.data.objects.get(nm) or note(nm, '#6A55E8' if nm == 'na' else '#F0508A', nm == 'nb'); u = (t*speed+o) % 1; P = [A(2.05, -1.2, 7.35), A(1.35, -1.5, 6.75), A(1.80, -1.4, 5.95), world_(M, EH+EW*.22)]; q = cr(P, 20); k = u*(len(q)-1); i = int(k); p = lerp(q[i], q[min(i+1, len(q)-1)], k-i); s = .66*ease(0, .16, u)*(1-.86*ease(.66, 1, u)); place(e, p, np.array(Matrix.Rotation(R(16*math.sin(t*8+o*6)), 3, 'Y')), max(s, .001))

# ---------------------------------------------------------------- shots: make() builds, pose(G, t) places everything for second t of the shot
def bald_make():
    cyc(YELLOW, 6, 0); m = Mau(); m.haircut((-.02, .30, -.42), .66); cape(m); chair(); g = Arm(m.H); G = dict(m=m, g=g, key=None, w=Wax(par=m.H, limbs=False)); v, f = cached('quiff-rest', lambda: quiff((.36, .37, -9), .2)); G['fall'] = put('fall', v, f, m.hairm, None, ink=.022); return G
WAXED = 1.06   # when the wax pops out of the ear
def bald(G, t):   # 1. You cleaned your ears... and now you're bald.   On "ears" we go to the ear: the wax leans out and laughs. Out again on "now": the hair comes off; and in on "bald"
    m, g = G['m'], G['g']; c = at(1, 'now')+.10; x = round(key(t, (0, -.02), (.50, .16), (.80, .17), (1.35, .34), (c-.05, .36))/.03)*.03; gone = t >= c; do = 'bald' if gone else (x, x+.32, -.42) if x < .30 else (x, x+.01, -9)
    if do != G['key']: m.haircut(do, .66); G['key'] = do
    inn = ease(.80, 1.12, t)*(1-ease(c-.22, c+.06, t)); sh = math.sin(t*55)*(t < c)*(1-.75*inn)
    if t < c+.33: m.pose('scream', turn=12+sh*1.6-7*ease(.62, .82, t)-11*ease(1.02, 1.24, t), nod=-9+sh*.6, tilt=3, look=key(t, (.0, (-.75, 1.15)), (.60, (-.45, 1.15)), (.74, (.05, -.05)), (1.10, (.05, -.05)), (1.20, (.95, -.05)), (c-.28, (.95, -.05)), (c-.14, (.30, 1.15))), face=dict(hairup=0, sweat=0, jaw=.55+.10*math.sin(t*30)*(t < c)), t=t)
    else: k = ease(c+.33, c+.53, t); m.pose('sad', turn=-6+4*k, nod=-9-3*k, tilt=3, look=(-.15, .85), face=dict(up=(.08, .08), upt=(-8, -8), pup=.86), blink=wink(t, (2.96, 3.08)), t=t)
    u = spring(t-WAXED, 2.6, 6.5); G['w'].at(EH+EW*lerp(-.16, .17, u)+A(0, -.06*u, 0) if t > WAXED else A(0, 0, -60), lerp(.14, .235, u), rot=(0, 5*math.sin(t*21), 24), limbs=False, expr='laugh', t=t)
    under(m); up = ease(c+.06, c+.45, t); buzz = A(0, 0, .012*math.sin(t*190)) if t < c else 0; g.at(A(.10+(x+.02), -.50, 1.17-.20*max(0, x-.05)**1.2)+A(-.9, .4, 1.7)*up+buzz, (.86, .02, -.40))
    q = t-c; o = G['fall']; o.hide_render = o.children[0].hide_render = not gone
    if gone: bpy.context.view_layer.update(); M = m.H.matrix_world.copy(); o.matrix_world = Matrix.Translation((2.7*q, -.9*q, 1.5*q-5.6*q*q))@M@Matrix.Translation((.6, -.4, 1.1))@Euler((0, 3.4*q, .4*q)).to_matrix().to_4x4()@Matrix.Translation((-.6, .4, -1.1))
    for i, (p, v, r) in enumerate((((-1.42, -1.0, 5.2), -.10, 1.0), ((1.62, -.9, 5.35), .10, -.9), ((-.80, -1.34, 4.0), .05, .2), ((.62, -1.42, 3.72), -.05, -.4), ((1.5, -1.2, 7.4), .12, -.2), ((-1.5, -1.1, 9.6), .02, .5), ((1.45, -1.0, 10.4), .03, -.7))): z = 1.2+(p[2]-.75-1.2-1.45*t)%8.6-.25*math.sin(t*3+i); tuft('tuft%d' % i, (p[0]+v*t+.10*math.sin(t*5+i), p[1], z), (0, r+.9*math.sin(t*4+i*2), 0), .27, m.hairm)
    glint((-.52, -1.55, 6.02), t, at(1, 'bald')-.03, .5); camera((0, -13.2, 7.6), (0, 0, 4.92), 72+7*ease(0, .5, t)-5*ease(c-.2, c+.06, t)+2*ease(c+.1, 3.2, t)); zoom(inn, 2.1, EAR(m), (.55, .43)); zoom(snap(t, at(1, 'bald')-.03), 1.17, (0, -1, 5.55), (.5, .40))   # a quick push in at once: hook.js asks for motion in the first half second

def peek_make(): bath(); m = Mau(); hole(m); return dict(m=m, w=Wax(par=m.H, limbs=False))
def peek(G, t):   # 2. You didn't want the barber to see what's in there.   In front of the mirror he pulls his ear, and the wax looks out
    m, w = G['m'], G['w']; k = ease(.06, .40, t)+.10*math.sin(t*8)*(t > .4); o = ease(at(2, "what's")-.05, at(2, 'in')+.06, t); m.pose('nervous' if t < at(2, 'in') else 'disgust', turn=-36-3*k, nod=-2, tilt=-3*k, look=(.95, .05), blink=wink(t, (.62, .74)), t=t, r=dict(on='head', p=(1.40+.12*k, .56, -.62), hand='pinch', fwd=(-.36, -.16, .92), palm=(-.86, -.50, 0), elbow=(1, .1, -.7), reach=1.3))
    c = Matrix.Translation(V(EH-EW*.05)); bpy.data.objects['mau.ear1'].matrix_local = c@Matrix.Scale(1+.20*k, 4)@c.inverted(); plug(w, lerp(-.22, .10, o), .18, expr='innocent', look=(-.5+1.2*ease(at(2, 'there'), at(2, 'there')+.15, t), .3)); camera((.34, -13.2, 6.0), (.34, 0, 5.02), 90+3*ease(0, 1.2, t)); zoom(ease(at(2, 'see')-.06, at(2, 'there')+.02, t), 2.0, EAR(m, .1), (.52, .43))

def sword_make(): bath(); counter(); return dict(m=Mau(), s=swab(L=2.5))
def sword(G, t):   # 3. So you grabbed a cotton swab.   Out of the jar, like a sword
    m, a = G['m'], at(3, 'grabbed'); k = ease(a-.10, a+.34, t); up = n1(A(.04-.26*k, 0, 1)); q = key(t, (a-.10, (1.30, -1.74, 3.30)), (a+.34, (1.30, -1.32, 4.02))); m.pose('smug' if t < a+.10 else 'evil', turn=12+4*k, nod=-9+9*k, tilt=-4, look=(.7, -.75+1.3*k), t=t, r=grab(q, up, reach=1.2)); tip = q+up*1.72; aim(G['s'], tip, up, .92); glint(tip+A(.02, -.5, .02), t, at(3, 'swab')-.04, .40, .60); camera((0, -13.2, 6.7), (0, 0, 4.46), 66+2*ease(0, 1.3, t)); zoom(ease(at(3, 'cotton'), at(3, 'swab')+.10, t), 1.5, (.42, -1.2, 5.30), (.5, .40))

def yellow_make(): bath(); return dict(m=Mau(), s=swab(wax=.95, L=2.6))
def yellow(G, t):   # 4. It came out yellow.   Out of the ear and in front of his nose
    m = G['m']; o = ease(.08, .46, t); tn = lerp(-24, 12, o); M = headM(tn, -3, 2); h, n = world_(M, EH), world_(M, EW, 0); tip = lerp(h-n*.20, A(.86, -2.7, 4.92), o)+A(0, -.9, 0)*math.sin(o*math.pi); d = n1(lerp(-n, A(-.12, 0, 1), o)); m.pose('pain' if t < .20 else 'wow', turn=tn, nod=-3, tilt=2, look=(.75*o, -.05), t=t, r=grab(tip-d*1.75, d, reach=1.7)); aim(G['s'], tip, d, 1+.45*o); glint(tip+A(-.12, -.6, -.2), t, at(4, 'yellow')+.10, .40, .4); FRONT(86, 4.95, 5.9, x=.22); zoom(snap(t, at(4, 'yellow')-.05), 1.65, (.62, -2.7, 4.98), (.5, .42))

def perfect_make(): bath(); return dict(m=Mau())
def perfect(G, t):   # 5. Perfect.
    k = spring(t-.01, 3.2, 8); G['m'].pose('happy', turn=6, nod=-2-3*k, tilt=-7*k, t=t, r=grab((1.12, -1.35, 3.92+.32*k), (.05, 0, 1), (-1, -.30, 0), hand='thumb', reach=1.2)); glint((.10, -1.75, 4.62), t, .22, .42, .6); FRONT(80, 4.9, 6.2); zoom(ease(.0, .34, t), 1.22, (.22, -1, 4.85), (.5, .43))

def crumbs_make():
    bath(); m = Mau(); hole(m); v, f = cached('quiff', quiff); put(m.n+'.hair', v, f, m.hairm, m.H, ink=list(.022*ss(1.01, 1.08, np.linalg.norm(v, axis=1)))); one = put('crumb', *ball((0, 0, 0), (.045, .04, .038), 26, 18), mat('waxlump', WAX, .30, .4, coat=.45), ink=.010)
    def lit(k=1.): lights(k); bpy.data.objects['rim'].data.energy *= .35   # so close, the shine on the hair looks like foil
    return dict(m=m, s=swab(wax=.42, crumbs=7, L=2.6), one=one, lit=lit)
def crumbs(G, t):   # 6. But that was just the crumbs.   Three bits on the cotton; one falls, and we go into the ear
    M = headM(-52, 0, 0); G['m'].pose('calm', turn=-52, t=t); h, n = world_(M, EH), world_(M, EW, 0); dn = ease(at(6, 'crumbs')+.10, at(6, 'crumbs')+.42, t); q = h+n*1.75+A(-.02, 0, .24+.02*math.sin(t*7)-1.5*dn); aim(G['s'], q, (.10, 0, 1), .85, 25*math.sin(t*2.2)); f = t-at(6, 'just'); place(G['one'], q+A(.10, -.20, -.18-(0 if f < 0 else 3.2*f*f))); k = ease(at(6, 'crumbs')+.16, 1.52, t); d = 3.6*(.24/3.6)**k; r = n1(lerp(n, world_(M, EW*.90+EX*.44, 0), ease(0, .5, k))); c = h+world_(M, EX, 0)*.020*k; camera(c+r*d+A(0, 0, .16*(1-k)), c+A(0, 0, .04*(1-k)), 50+34*k); bpy.context.scene.camera.data.clip_start = .01

def canal_make(*k): canal(); hairs(); drum(); G = dict(w=Wax(), lit=earlight); G.update({q: {'s': lambda: swab(L=5.), 'bag': suitcase, 'hat': bowler, 'sign': deadend}[q]() for q in k}); return G
def near_make(pose, *k, deep=True):   # like canal_make, for the shots in which the ball comes close to the lamps, where it would burn: the ball and its things get a key and a fill of their own, and near(y) turns them down as they come. deep=False: the two lamps at the bottom do not touch them either
    canal(); hairs(); drum(); BG = {o.name for o in bpy.data.objects}; G = canal_make(*k); BG |= {o.name for o in bpy.data.objects if o.name.startswith('sign')}
    def lit(k=1.):
        earlight(k); pose(G, 0.); O = bpy.data.objects; M = [o for o in O if o.type == 'MESH' and '#ink' not in o.name]; light('key2', (-2.4, -12.5, 3.4), (0, 1.8, -.1), 1500*k, 2., '#FFF8EC'); light('fill2', (2.6, -11.5, -1.), (0, 2, 0), 560*k, 2.6, '#FFEDE6')
        only([O['key'], O['fill']], [o for o in M if o.name not in BG]); only([O['key2'], O['fill2']], [o for o in M if o.name in BG])
        if not deep: only([O['back'], O['deep']], [o for o in M if o.name not in BG])
    G['lit'] = lit; return G
def near(y, top=1., up=1.):   # as bright as it would be at y = 2.4, also nearer (and with a higher top, further in); up = more light
    for q, a, e in (('key2', -12.5, 1500), ('fill2', -11.5, 560)):
        o = bpy.data.objects.get(q)
        if o: o.data.energy = up*e*min(top, ((y-a)/(2.4-a))**2)
FLOOR = -1.55
def rod(c): return n1(A(c[0]-1.02, 7., c[2]+.82))   # which way a swab with its tip at c points: its stick comes from the ear's mouth, low on the right, without going through the wall
def stand(s): return FLOOR+1.72*s   # height of the ball's middle when it stands
def rest(G, t):   # 7. The rest went the other way.   The swab pushes the ball in, and it brakes with its heels
    k = ease(-.10, 1.36, t); y = lerp(-2.6, 3.7, k); s = .72; p = A(.05*math.sin(t*23), y, stand(s)+.12+.05*abs(math.sin(t*19))); f = math.sin(t*26); near(y-.3); G['w'].at(p, s, rot=(-14, 0, 5*math.sin(t*21)), expr='scream', face=dict(sweat=1), t=t, arms=((-1.35, -.45, .55+.25*f), (1.35, -.35, .55-.25*f)), legs=((-.55, -.75, -1.22), (.55, -.75, -1.22))); c = p+A(.80, -.74, -.42)*s*1.05; aim(G['s'], c, rod(c), 1.75, t*300); camera((0, -7.6, .55), (0, 4, -.25), 60); zoom(ease(at(7, 'went')-.05, at(7, 'way')+.10, t), 1.75, p, (.47, .43))

def dead(G, t):   # 8. Your ear is a dead end.   It rolls to the bottom, bumps into the eardrum and reads the sign
    b = .50; s = .66; dr = knock(t-b, 6, 4.5)
    if t < b+.06: y = key(t, (-.2, -1.6), (b, 6.35)); G['w'].at((0, y, FLOOR+1.13*s+.10), s, rot=(-R(1)**-1*(y-6.35)/(1.13*s), 0, 0), limbs=False, expr='scream', t=t, sq=(1+.2*(t > b), 1-.3*(t > b), 1+.1*(t > b)))
    else: u = ease(b+.06, b+.26, t); L = ease(at(8, 'dead')-.10, at(8, 'dead')+.12, t)*(1-ease(at(8, 'end')+.02, at(8, 'end')+.18, t)); e = ease(at(8, 'end')+.02, at(8, 'end')+.18, t); G['w'].at((-.38*u, lerp(6.2, 5.0, u), stand(s)), s, rot=(0, 0, 42*L), ground=floor_, expr='dizzy' if t < at(8, 'dead')-.06 else 'huh' if e < .5 else 'oops', look=(.8*L, .5*L), t=t, arms=None if e < .3 else ((-1.55, -.3, .10), (1.55, -.3, .10)))
    y = min(y, 6.) if t < b+.06 else 5.; near(y, 2, lerp(1, 1.8, clamp((y-2.4)/3))); drum(wob=dr, t=t); place(G['sign'], (.92, 6.0, FLOOR+.12), np.array(Matrix.Rotation(R(4+7*dr), 3, 'Y')), 1.12); camera((0, -4.4, .55), (0, 6, -.12), 60+2*ease(0, 1.5, t)); zoom(ease(at(8, 'dead')-.12, at(8, 'dead')+.20, t), 1.26, (.20, 5.6, .08), (.5, .43))

def pack(G, t):   # 9. Every twist packed the wax in…   Three blows, one on each word
    H = [at(9, x)+.04 for x in ('twist', 'packed', 'in')]; P = pulse(t, H, .075); s = .92; pre = max((ease(h-.24, h-.10, t)*(1-ease(h-.10, h, t)) for h in H)); q = A(0, 5.75+.30*P, stand(s)*.0-.28); near(5.75, 2, 1.8); G['w'].at(q, s, sq=(1+.20*P, 1-.34*P, 1+.16*P), expr='pain' if P > .15 else 'oops', t=t, arms=((-1.22, -.2, .45+.3*P), (1.22, -.2, .45+.3*P)), legs=((-.5, -.55, -1.15), (.5, -.55, -1.15)), ground=floor_); c = q+A(.60, -.86, -.42)*s*(1-.30*P); d = rod(c); aim(G['s'], c-d*(.95*(1-P)*.55+.5*pre), d, 2.1, t*430); drum(wob=sum(knock(t-h, 6, 6) for h in H), t=t); camera((0, -4.4, .55), (0, 6, -.12), 60); zoom(sum(snap(t, h-.03) for h in H)/3, 1.75, (0, 5.75, -.18), (.5, .43))   # one step closer with every blow

def boom_make(): cyc('#58B7F0', 6, 0); e, b = cannon(); b.rotation_mode = 'XYZ'; b.rotation_euler = (0, R(-50), 0); return dict(e=e, w=Wax(), s=swab(L=3.6))
def boom(G, t):   # 9. …like loading a cannon.   The same swab, now as the rod of a cannon
    H = [at(9, 'loading')+.10, at(9, 'cannon')+.02, at(9, 'cannon')+.42]; P = pulse(t, H, .08); d = A(-math.sin(R(50)), 0, math.cos(R(50))); G['e'].location = (.62+.12*P, 0, 0); G['e'].rotation_mode = 'XYZ'; G['e'].rotation_euler = (0, R(3.5*P), 0); o = A(.62+.12*P, 0, 1.15); u = key(t, (0, 2.35), (H[0], 1.62), (H[1], 1.40), (H[2], 1.30)); q = o+d*u; G['w'].at(q, .41, rot=(0, 0, -34), limbs=False, sq=(1+.10*P, 1+.10*P, 1-.16*P), expr='pain' if P > .3 else 'oops', t=t, look=(-.6, .7)); aim(G['s'], q+d*(.50+.42*(1-P))+A(0, .12, 0), -d, 1.75, t*200); camera((-.22, -14, 4.5), (-.22, 0, 2.05), 64+2*ease(0, 1.2, t)); zoom(ease(at(9, 'cannon')-.10, at(9, 'cannon')+.26, t), 1.7, q, (.5, .42))

def hear_make(): m = salon(); return dict(m=m, w=Wax(par=m.H, limbs=False))
def hear(G, t):   # 10. You could still hear…   Two notes still get past the wax
    m = G['m']; b = math.sin(t*2*math.pi*2.0); k = dict(turn=-16, nod=-3-4*abs(b), tilt=5*b); m.pose('happy', t=t, **k); under(m); plug(G['w'], -.02, .105, expr='smug', look=(.3, .2)); tunes(t+.25, headM(**k)); FRONT(62+2*ease(0, .5, t), 5.1, x=.58); zoom(ease(at(10, 'hear')-.14, at(10, 'hear')+.22, t), 1.8, EAR(m), (.5, .45))

def wash_make():
    m = salon(); g = Arm(m.H, shower); G = dict(m=m, g=g); r = np.random.default_rng(2); G['foam'] = [(x, y, z, q) for x, y, z, q in ((-.55, -.70, 1.18, .30), (-.10, -.86, 1.34, .34), (.38, -.82, 1.42, .30), (.78, -.66, 1.42, .25), (-.30, -.50, 1.52, .34), (.18, -.48, 1.66, .38), (.60, -.40, 1.66, .30), (-.78, -.40, 1.05, .26), (1.08, -.52, 1.32, .20), (.02, -.10, 1.72, .36), (-.42, -.95, 1.06, .20), (.14, -1.05, 1.18, .20), (.62, -.98, 1.22, .18), (-.86, -.12, 1.10, .28))]; return G
def wash(G, t):   # 10. …until he washed your hair.
    m = G['m']; a = ease(-.10, .24, t); k = dict(turn=6, nod=-10+2*math.sin(t*9), tilt=3*math.sin(t*7)); m.pose('pain', t=t, face=dict(eyes=['squeeze', 'squeeze'], sweat=0), **k); under(m); c = A(-.42, -.62, 2.42)+A(-1.5, .3, 1.1)*(1-a)+A(.18*math.sin(t*8), 0, .05*math.sin(t*11)); G['g'].at(c, (.90, .02, -.28)); g = clamp(ease(.10, .75, t)); foam(m.H, [(x, y, z, q*(.25+.75*g)*(1+.05*math.sin(t*9+i))) for i, (x, y, z, q) in enumerate(G['foam'])]); M = headM(**k); P, S_ = [], []
    for j in range(11):
        an = j*2.4; o = c+A(.10+.24*math.cos(an)*math.sqrt(j/11), -.18, -.20+.16*math.sin(an)*math.sqrt(j/11)); e = A(-.05+.95*math.cos(an)*math.sqrt(j/11)+.28, -.78-.12*math.sin(an), 1.30)
        for i in range(5): u = (i/5+t*3.1+j*.13) % 1; P.append(world_(M, lerp(o, e, u)+A(0, -.16*math.sin(u*math.pi), 0))); S_.append((.034, .034, .115))
    for j, (x, w0) in enumerate(((-1.02, .0), (-.62, .35), (1.05, .6), (.72, .2), (-.90, .8), (.96, .9))):   # it runs down his face
        for i in range(3): u = (i/3+t*1.5+w0) % 1; P.append(world_(M, A(x*(1+.10*u), -.72-.2*math.sin(u*3), .95-2.0*u))); S_.append((.05, .045, .085))
    drops('drops', P, S_); FRONT(70+2*ease(.4, 1.3, t), 5.0); zoom(1-ease(.06, .46, t), 1.75, world_(M, A(.12, -.7, 1.95)), (.5, .43))

def swell_make():
    G = canal_make()
    def lit(k=1.): earlight(k); only([bpy.data.objects[q] for q in ('key', 'fill', 'back', 'deep')], [bpy.data.objects['pool']])   # no lamps mirrored in the water
    G['lit'] = lit; return G
def swell(G, t):   # 11. The wax drank the water, swelled, and plugged your ear.
    a, b, c = at(11, 'drank'), at(11, 'swelled'), at(11, 'plugged'); fill_, sip = ease(-.25, .30, t), ease(a, b-.10, t); o = pool(lerp(-1.62, -.62, fill_)-1.05*sip, t); show(o, sip < .985); s = .60+.12*sip+.36*spring(t-b, 2.6, 6)+.32*spring(t-c, 2.8, 6.5); k = clamp((s-.72)/.66); drink = t < b-.04; q = A(0, 2.5, lerp(stand(s), 0, k)); v = .02*math.sin(t*34)*(a < t < b)
    G['w'].at(q, s, sq=(1+v+.05*knock(t-b, 3, 4), 1, 1-v-.05*knock(t-b, 3, 4)), limbs=k < .75, expr='wow' if drink else 'shock' if t < c else 'oops', face=dict(eyes=['arc', 'arc']) if a < t < b-.04 else {}, t=t, arms=((-.52, -1.28, -.34), (.62, -1.26, -.42)) if drink else ((-1.45, -.2, .25), (1.45, -.2, .25)))
    if drink: m0 = q+A(0, -1.00*s, -.62*s); put('straw', *tube(cr([m0+A(0, .08, 0), m0+A(.03, -.32, .02), m0+A(.10, -.62, -.40), m0+A(.14, -.70, -1.0)], 7), .055, 14), mat('straw', '#FF4F6D', .35, .45, coat=.4), None, ink=.016)
    elif bpy.data.objects.get('straw'): show(bpy.data.objects['straw'], False)
    camera((0, -7.0, .75), (0, 4, -.30), 60); zoom(ease(a-.14, a+.22, t)*(1-ease(b+.10, c-.10, t)), 1.45, (0, 2.5, -.32), (.5, .43)); zoom(snap(t, c-.02), 1.12, (0, 1.5, -.25), (.5, .43))   # close while it drinks; back as it swells, so that it is the wax that fills the picture

def ask_make():   # so close, a varnished chin would mirror his own collar
    cyc(YELLOW, 6, 0); b = barber(); k = b.skin.node_tree.nodes['Principled BSDF'].inputs; k['Coat Weight'].default_value = 0; k['Roughness'].default_value = .5; k['Specular IOR Level'].default_value = .2; return dict(b=b, c=clippers('clip'))
def ask(G, t):   # 12. Right then, he asked you a question.   Very close: only his moustache moves, and nothing is heard
    b = G['b']; a = at(12, 'he')-.10; say = (.15+.85*abs(math.sin((t-a)*8.2)))*ease(a, a+.12, t); up = n1(A(.10, -.15, 1)); g = A(.86, -1.75, 3.22+.05*math.sin(t*5)); b.pose('talk', turn=-4+3*math.sin(t*2.6), nod=-9+3*math.sin(t*4.1), tilt=5*math.sin(t*2.2+.6), look=(.0, -.15), t=t, blink=wink(t, (.42, .54), (1.62, 1.74)), face=dict(bot=lip(FACES['talk'], .4+.9*say), brow=[[.10, .16, .06], [.10, .16, .06]]), r=grab(g, up, (-.35, -1, 0), reach=1.2)); moustache(b, 1+.07*say); place(G['c'], g+up*.15, frame(up, (0, 1, 0))@turn_z(180), .95); camera((0, -13, 3.5), (0, 0, 4.16), 168+8*ease(0, 2.1, t)); zoom(ease(a, at(12, 'question')+.10, t), 1.24, (0, -1, 4.22), (.5, .45))

def huh_make(): return hear_make()
def huh(G, t):   # 13. So you did what everybody does.   A blank stare, eyes to one side, eyes to the other
    m = G['m']; a, b = at(13, 'what'), at(13, 'everybody'); m.pose('huh', turn=-13+4*ease(a, b, t), nod=-3, tilt=5*ease(.05, .30, t), look=key(t, (.0, (0, .1)), (.14, (0, .1)), (.26, (-.95, .35)), (b-.02, (-.95, .35)), (b+.12, (.95, .2)), (at(13, 'does')+.0, (.95, .2)), (at(13, 'does')+.12, (0, .05))), blink=wink(t, (.10, .20), (at(13, 'does')+.16, at(13, 'does')+.27)), t=t); under(m); plug(G['w'], .07, .165, expr='smug', look=(.3, .1)); FRONT(80+3*ease(0, 1.4, t), 5.0); zoom(ease(at(13, 'what')-.04, at(13, 'does'), t), 1.32, (0, -1, 5.12), (.5, .42))

def smile_make(): m = salon(); return dict(m=m, w=Wax(par=m.H, limbs=False), g=Arm(m.H))
def smile(G, t):   # 14. You smiled... and you nodded.   Close on the smile; it opens, he nods, the wax laughs and the clippers come in. The last shot is this one again
    m = G['m']; a, b = at(14, 'smiled'), at(14, 'nodded'); q = ease(b-.16, b-.04, t)*math.sin((t-b+.10)*2*math.pi*2.0); u = knock(t-a+.03, 2.3, 3.2)*(1-ease(b-.2, b-.05, t)); l = ease(a+.12, b-.10, t)*(1-ease(b-.12, b+.10, t)); m.pose('huh' if t < a-.03 else 'happy', turn=-6 if t < a else lerp(-6, 8, ease(a, a+.2, t))-22*l, nod=-4-11*q+7*u, tilt=3+5*u-8*l, look=(0, .05), t=t); under(m); plug(G['w'], .06+.05*l*abs(math.sin(t*13)), .15+.02*l, expr='smug' if t < a+.2 else 'laugh'); k = ease(b-.02, b+.44, t); G['g'].at(A(-.62, -.62, 1.10)*k+A(-2.5, .2, 3.1)*(1-k)+A(0, 0, .012*math.sin(t*190)), (.86, .02, -.40)); FRONT(72+2*ease(0, 1.6, t), 4.95); zoom(1-ease(at(14, 'and')-.04, b-.06, t), 1.75, world_(headM(-6), A(.02, -1, -.10)), (.5, .43))

def home_make(): bath(); m = Mau(); m.haircut('bald', .66); return dict(m=m, w=Wax(par=m.H, limbs=False))
def home(G, t):   # 15. Now you're home, bald, still plugged…   A hand strokes the bald head, and the ear in the mirror
    m = G['m']; a, b = at(15, 'bald'), at(15, 'still'); h = ease(a-.40, a-.04, t)*(1-ease(b-.12, b+.22, t)); k = ease(b-.02, b+.30, t); tn, nd, tl = lerp(3+9*math.sin(t*8.5)*(1-ease(a-.40, a-.10, t)), -36, k), -5-6*h, 3*(1-k); l = None
    if 0 < h:
        M = headM(tn, nd, tl); q = math.sin((t-a)*9); c = n1(A(-.53+.11*q, -.50, .74)); u = A(1, -.05, .25); u = n1(u-c*(u@c)); W = lambda v: world_(M, v, 0); sw = math.sin(math.pi*h)   # the palm lies on the skull (c = where) and slides over it
        l = dict(p=lerp(A(-1.02, -.10, 1.80), world_(M, c*1.17-u*.34), h)+A(-.75, -.35, 0)*sw, hand='relax', fwd=n1(lerp(A(-.05, -.12, -1), W(u), h)+A(-.5, -.3, 0)*sw), palm=n1(lerp(A(.9, -.25, 0), W(-c), h)), elbow=lerp(A(-.75, .25, -.70), A(-1, -.75, -.1), h), reach=1+.5*h)
    m.pose('sad', turn=tn, nod=nd, tilt=tl, look=(.9*k, .55*(1-k)), blink=wink(t, (.24, .36), (1.92, 2.03)), face=dict(up=(.08, .08), upt=(-8, -8)), t=t, l=l)
    q = abs(math.sin((t-b-.40)*2*math.pi*2.9))*ease(b+.38, b+.46, t); G['w'].at(EH+EW*.08+A(0, 0, .013*q), .165, rot=(0, 7*math.sin((t-b-.40)*2*math.pi*2.9)*ease(b+.38, b+.46, t), 52), sq=(1+.05*q, 1, 1-.09*q), limbs=False, expr='smug' if t < b+.4 else 'laugh', look=(.2, .1)); glint((.30, -1.35, 6.12), t, a, .45, .6); camera((0, -13.2, 7.0), (0, 0, 4.92), 72+2*ease(0, .9, t)); zoom(ease(a-.16, a+.14, t)*(1-ease(b-.02, b+.32, t)), 1.34, (0, -1, 5.75), (.5, .38)); zoom(ease(b+.02, b+.42, t), 1.95+.26*ease(b+.36, b+1.25, t), EAR(m, .14), (.52, .43))   # it shakes with laughter while the camera goes on

def reach_make(): bath(); counter(); m = Mau(); m.haircut('bald', .66); return dict(m=m, w=Wax(par=m.H, limbs=False), s=swab(L=2.5))
def reach(G, t):   # 15. …reaching for another swab.
    m = G['m']; a, b = at(15, 'another'), at(15, 'swab'); q = key(t, (0, (2.35, -1.2, 4.25)), (a+.02, (1.36, -1.72, 3.62)), (b+.02, (1.36, -1.72, 3.50)), (b+.40, (1.42, -1.50, 4.10))); k = ease(b, b+.35, t); wig = .05*math.sin(t*30)*(1-ease(a-.1, a, t)); m.pose('determined' if t < b else 'evil', turn=14, nod=-10+5*k, tilt=-3, look=(.85, -.95+.7*k), t=t, r=dict(p=q+A(wig, 0, .42), hand='claw' if t < b-.02 else 'pinch', fwd=(-.10, -.12, -1), palm=(-.35, -.95, 0) if t < b-.02 else (-.5, -.85, 0), elbow=(1, .3, .1), reach=1.45)); plug(G['w'], .06, .15, expr='oops'); show(G['s'], t > b-.02); show(bpy.data.objects['swab.tip'], False); aim(G['s'], q+A(-.02, -.22, .32), (-.10, -.10, 1), .60); camera((.62, -13.2, 6.3), (.62, 0, 4.06), 80+3*ease(0, 1.5, t)); zoom(ease(a+.04, b+.12, t), 1.5, (1.18, -1.6, 4.35), (.52, .42))

def dont_make(): bath(); m = Mau(); m.haircut('bald', .66); return dict(m=m, w=Wax(par=m.H), s=swab(L=2.6))
def dont(G, t):   # 16. Don't.   It stops a finger away from the ear
    M = headM(-52); G['m'].pose('calm', turn=-52, t=t); h, n = world_(M, EH), world_(M, EW, 0); G['w'].at(EH+EW*.14, .175, rot=(0, 0, 52), expr='scream', t=t, arms=((-1.35, -.55, .55+.08*math.sin(t*40)), (1.35, -.55, .55-.08*math.sin(t*40)))); d = n1(A(-.62, .55, .42)); q = h+n*.42+A(.30, -.10, -.16)-d*.55*(1-ease(-.08, .06, t))+A(.006, 0, .004)*math.sin(t*60); aim(G['s'], q, d, .72); k = ease(0, .16, t); camera(h+n*(4.7-1.9*k)+A(.10, 0, .10), h+A(.08, 0, .02), 50+2*ease(.16, .65, t))

SIDE = lambda y, z=0., d=13.5, lens=62, dy=-.5, h=.8: camera((d, y+dy, z+h), (0, y, z), lens)
def sidelight(k=1.): world('#FFF0E8', .60*k); light('key', (9, -1, 7), (0, 5.5, 0), 950*k, 3, '#FFF8EC'); light('fill', (9, 11, -3), (0, 7, 0), 330*k, 4, '#FFE8E0'); light('room', (1.6, YD+1.6, 1.2), (-1, YD+1.2, 0), 26*k, 1., '#FFC9A8')
def behind_make(): canal(half=True); cutaway(); drum(half=True); bones(); return dict(w=Wax(), lit=sidelight)
def behind(G, t):   # 17. Behind that plug is your eardrum.   The ear cut in two: the plug and, right behind it, the eardrum
    a = at(17, 'eardrum'); o = at(17, 'plug')+.10; k = ease(o, a+.02, t); e = 1-ease(o-.22, o, t); q = math.sin(t*2*math.pi*4.6)*e; G['w'].at((-.15, 5.56+.024*math.sin(t*2*math.pi*9.5)*e, -.225), 1.19, rot=(0, 0, lerp(58, 74, k)), sq=(1, 1+.025*q, 1-.025*q), limbs=False, expr='oops', look=(lerp(-.2, .95, k)-.65*ease(.03, .10, t)*(1-ease(.31, .38, t)), 0), blink=wink(t, (.30, .40)), t=t); drum(wob=.7*knock(t-a-.02, 6, 4), t=t, half=True); glint((1.0, YD+.30, .95), t, a+.04, .45, .8, side=True); SIDE(lerp(4.9, 6.75, k), 0, lens=64-7*max(0, 1-t/o)**2); zoom(ease(a-.12, a+.24, t), 1.55, (.2, YD-.15, .06), (.52, .43))
def paper_make(): canal(half=True); cutaway(); drum(); bones(); return dict(w=Wax(), lit=sidelight)
def paper(G, t):   # 18. Thin as paper.   One touch and it flaps
    a = at(18, 'paper'); q = pulse(t, (at(18, 'thin')+.10, a+.02), .08); G['w'].at((-.62, 5.45, -.26), .78, rot=(0, 0, 100), ground=floor_, expr='wow' if t < a else 'oops', look=(-.6, .3), t=t, arms=((-1.05, -.6, -.5), (.0, -2.62-.30*q, .52)), legs=((-.40, -.10, -1.42), (.40, -.10, -1.42))); drum(wob=1.5*math.exp(-3.*max(0, t-at(18, 'thin')-.10))*(t > at(18, 'thin')+.10)+1.9*math.exp(-2.4*max(0, t-a-.02))*(t > a+.02), t=t); camera((10.2, 1.7, 1.5), (-.1, 6.30, .05), 62+2*ease(0, 1.2, t)); zoom(ease(a-.14, a+.16, t), 1.5, (0, YD-.62, .08), (.5, .43))

def walk(G, y, t, s=.62, wave=0., expr='happy', step=True, **k):   # the wax with its hat and its suitcase
    a = t*2*math.pi*1.9*step; f = lambda q: (.16*math.sin(a+q), max(0, math.cos(a+q))*.22); (l1, h1), (l2, h2) = f(0), f(math.pi); bob = .06*abs(math.sin(a)); w = G['w']; w.at((.05*math.sin(a), y, stand(s)+bob), s, rot=(0, 4*math.sin(a), 0), expr=expr, t=t, arms=((-1.25, -.35, .62+.10*math.sin(t*15)) if wave else (-1.36, -.2-l1, -.42), (1.16, -.74, -.16+.05*math.sin(a))), legs=((-.40, -.10-2*l1, -1.42+h1), (.40, -.10-2*l2, -1.42+h2)), **k); G['bag'].parent = G['hat'].parent = w.m.H; place(G['bag'], (1.10, -.82, -.26+.05*math.sin(a)), np.array(Matrix.Rotation(R(5*math.sin(a)), 3, 'Y')), .92); place(G['hat'], (.05, .02, .97), np.array(Matrix.Rotation(R(-7), 3, 'Y')), 1.05)
def leaving(G, t):   # 19. And that wax was already leaving.   With a hat and a suitcase, on its own two feet
    y = lerp(4.4, .9, t/1.82); walk(G, y, t, wave=t > at(19, 'already')-.05); camera((0, -7.6, .45), (0, 4, -.48), 70); zoom(ease(at(19, 'leaving')-.10, at(19, 'leaving')+.24, t), 1.32, (.24, y, -.38), (.5, .44))
def crawl(G, t):   # 20. The skin in there crawls outward…   It stops walking: the floor takes it
    a = at(20, 'crawls')-.12; g = .95*max(0, t-a)+.55*ease(a-.2, a, t)*0; go = ease(a, a+.25, t); y = 2.6-1.45*(max(0, t-a)); canal(crawl=1.45*max(0, t-a)); walk(G, y, t if t < a else a, expr='happy' if t < a-.1 else 'wow' if t < at(20, 'outward')+.10 else 'starstruck', step=t < a-.1, look=(0, -.95) if a-.1 < t < at(20, 'outward')+.10 else None); camera((0, -7.4, .65), (0, 3.6, -.58), 68); o = at(20, 'outward'); zoom(ease(a-.02, a+.30, t)*(1-ease(o-.04, o+.26, t)), 1.8, (.05, y, FLOOR+.42), (.5, .45)); zoom(ease(o+.02, o+.34, t), 1.2, (0, y, -.45), (.5, .43))   # down to its feet, to see the floor carry it
def nails_make(): cyc('#8C7BF2', 6, 0); e = empty('hh'); h = cached('hand.open.fine2', lambda: hand('open', .006, 9)); put('hh.h', *h, mat('neck', SKIN, .42, .35, coat=.12), e, ink=list(.013*(1-(1-ss(.13, .19, abs(h[0][:, 0])))*(1-ss(.50, .57, h[0][:, 2]))))); put('hh.s', *tube([(0, 0, -1.3), (0, 0, -.6), (0, 0, -.36)], [.235, .215, .205], 64), mat('jacket', GREEN, .72, .25, sheen=.25), e, ink=.020); put('hh.c', *lathe(cr([(.205, -.30), (.221, -.27), (.226, -.16), (.224, -.03), (.212, .012), (.192, .016), (.176, -.01), (.170, -.10)], 8), 96), mat('jacketd', GREEND, .72, .25, sheen=.2), e, ink=.014); return dict(e=e)
def nails_(G, t):   # 20. …as fast as your nails grow…
    g = .36*ease(.10, at(20, 'grow')+.20, t); nails(g, par=G['e']); place(G['e'], (.10, 0, 2.62), np.array(Euler((0, R(5+7*math.sin(t*6)), R(180-8))).to_matrix()), 3.9); camera((0, -14, 4.6), (0, 0, 4.42), 64+2*ease(0, 1.3, t)); zoom(ease(at(20, 'nails')-.12, at(20, 'nails')+.24, t), 1.75, (.25, -.4, 6.35), (.5, .43))
def along(G, t):   # 20. …taking it along.   Sitting on its suitcase, almost out
    y = -.4-1.05*t; near(y); canal(crawl=2+1.05*t); s = .66; w = G['w']; w.at((0, y, FLOOR+1.72*s-.02), s, expr='calm', face=dict(eyes=['arc', 'arc']), t=t, rot=(6, 3*math.sin(t*6), 0), arms=((-.95, .15, .80), (.95, .15, .80)), legs=((-.42, -1.05, -1.02), (.42, -1.05, -1.02+.05*math.sin(t*9)))); G['bag'].parent = G['hat'].parent = w.m.H; place(G['bag'], (0, .05, -.98), None, 1.5); place(G['hat'], (.05, -.18, .92), np.array(Euler((R(24), 0, 0)).to_matrix()), 1.05); camera((0, -7.6, .55), (0, 4, -.25), 57); zoom(ease(at(20, 'along')-.10, at(20, 'along')+.24, t), 1.3, (0, y, -.35), (.5, .44))
def push(G, t):   # 21. You kept pushing it back.   The swab again
    h = at(21, 'pushing')-.10; k = ease(h, at(21, 'back')+.10, t); s = .66; y = lerp(-1.3, 4.6, k); near(y); f = math.sin(t*26); w = G['w']; hit = pulse(t, (h+.02,), .07); w.at((0, y, stand(s)+.10*(k > 0)), s, sq=(1+.15*hit, 1-.25*hit, 1+.1*hit), rot=(-16*ease(h, h+.1, t), 0, 4*f*(k > 0)), expr='calm' if t < h-.12 else 'shock' if t < h+.04 else 'scream', t=t, arms=((-1.35, -.45, .55+.2*f), (1.35, -.35, .55-.2*f)) if t > h else None, legs=((-.55, -.75, -1.22), (.55, -.75, -1.22)) if t > h else None)
    p = A(0, y, stand(s)); c = p+A(.80, -.74, -.42)*s*1.05; d = rod(c); come = ease(h-.30, h, t); aim(G['s'], c-d*2.6*(1-come), d, 1.75, t*300); u = max(0, t-h); G['hat'].parent = None; place(G['hat'], (-1.5*u, lerp(-1.3, .4, ease(h, h+.7, t)), stand(s)+.72+3.4*u-5.2*u*u), np.array(Euler((R(14), R(-250*u), 0)).to_matrix()), .74); G['bag'].parent = None; z = max(FLOOR+.62, stand(s)-.40+1.2*u-3.6*u*u); place(G['bag'], (.86+.35*u, -1.35+.9*u, z), np.array(Matrix.Rotation(R(-60*min(u, .7)), 3, 'Y')), .72); camera((0, -7.6, .55), (0, 4, -.25), 56); zoom(.35*snap(t, h)+.65*ease(h+.34, at(21, 'back')+.16, t), 1.9, (0, y, -.30), (.5, .43))

OFFICE = '#BCD3FA'
def office(): cyc(OFFICE, 6, 0); m = Mau(); m.haircut('bald', .66); return m
def doc_make():
    m = office(); d = doctor(); f = put('cross', *join(box(.62, .06, .20, 9, .03), box(.20, .062, .62, 9, .03)), mat('cross', '#F2554A', .5, .3), ink=.03); f.location = (-1.45, 5.6, 6.55); return dict(m=m, d=d, w=Wax(par=m.H, limbs=False), v=vacuum())
def doc(G, t):   # 22. So a doctor vacuums it out.   He sits; she stands behind his ear with a tiny vacuum
    m, d = G['m'], G['d']; a = at(22, 'vacuums'); on_ = ease(a-.08, a+.06, t); j = .02*math.sin(t*70)*on_; X, Y, Z = -.92, 1.52, -1.55; m.root.location = (X, -.5, Z); d.root.location = (Y, .7, .25); m.pose('nervous' if t < a else 'pain', turn=-14, tilt=-4+3*j, look=(.95, .25), t=t); M = headM(-14, 0, -4+3*j, X); h, n = world_(M, EH)+A(0, -.5, Z), world_(M, EW, 0); pull = ease(a, at(22, 'out')+.15, t); far = 1-ease(.02, a-.10, t); q = h+n*(.34-.05*on_)+A(j, 0, j)+A(.62, -.10, .55)*far+A(0, 0, .05*math.sin(t*16))*(1-on_); dr = n1(-n+A(0, .10, -.42)); G['v'].rotation_mode = 'QUATERNION'; aim(G['v'], q, dr, 1.05); g = q-dr*1.25*1.05; b = q-dr*1.72*1.05; hose([b+dr*.12, b-dr*.35, b-dr*.55+A(.25, -.1, -.45), (2.35, -1.2, 2.1), (1.9, -1.1, .4), (2.2, -1.0, -1.0)], .13)
    d.pose('determined' if t < a else 'smug', turn=-24, nod=-14, tilt=6, look=(-.8, -.75), t=t, l=dict(p=(-.55, -.62, 2.75), hand='relax', fwd=(-.8, -.5, .1), palm=(0, 0, -1), elbow=(-1, .4, -.3)), r=grab(g-A(Y, .7, .25), dr, (-.25, .15, -1), reach=1.2)); G['w'].at(EH+EW*(.06+.10*pull), .16, rot=(0, 0, 52), limbs=False, sq=(1-.10*pull+j, 1+.45*pull, 1-.10*pull-j), expr='smug' if t < a-.05 else 'scream', t=t); camera((.12, -15.4, 5.6), (.12, 0, 4.30), 72+2*ease(0, 1.5, t)); zoom(ease(a-.12, a+.24, t), 2.1, h+n*.16, (.5, .43))
def pop_make(): m = office(); hole(m); return dict(m=m, w=Wax(par=None))
def pop(G, t):   # 23. Pop.   It shoots out of the ear
    M = headM(-52); G['m'].pose('calm', turn=-52, t=t); h, n = world_(M, EH), world_(M, EW, 0); a = .07; u = clamp((t-a)/.42); s = .17 if t < a else lerp(.19, .46, u); q = h+n*(.16+.05*(t/a)) if t < a else h+n*(.3+1.75*u)+A(.10*u, 0, .62*u-.75*u*u); f = math.sin(t*40); G['w'].at(q, s, rot=(0, 0, 0) if t < a else (18*u, 150*u*0+14*f*u, 0), limbs=t >= a, sq=(.86, 1.3, .86) if t < a else (1, 1, 1), expr='pain' if t < a else 'wow' if u < .35 else 'starstruck', t=t, arms=((-1.35, -.2, .75), (1.35, -.2, .75)), legs=((-.62, -.35, -1.25), (.62, -.35, -1.25))); camera(h+n*4.5+A(0, 0, .15), h+A(0, 0, .10), 50); zoom(1-ease(a-.02, a+.17, t), 1.6, h+n*.1, (.5, .45))
def again_make(): m = office(); return dict(m=m)
def again(G, t):   # 24. You can hear again.
    m = G['m']; a = at(24, 'hear'); k = dict(turn=-16, nod=-3-4*abs(math.sin(t*13))*(t > a), tilt=4*math.sin(t*13)*(t > a)); m.pose('wow' if t < a-.04 else 'starstruck', look=(.6, .3), t=t, **k); tunes(t+.30, headM(**k), speed=1.2); FRONT(62+2*ease(0, 1, t), 5.1, 6.6, x=.58); zoom(ease(a-.10, a+.22, t), 1.3, (.42, -1, 5.12), (.5, .43))

def march_make(): cyc(YELLOW, 6, 0); m = Mau(); m.haircut('bald', .66); b = barber(); b.root.location = (3.50, -.6, 0); return dict(m=m, b=b, c=clippers('clip'))
def march(G, t):   # 25. You march back, and ask the barber why.   Of the barber, only his arm with the clippers
    m, b = G['m'], G['b']; a = at(25, 'ask'); stop = at(25, 'and')+.10; k = min(t, stop); go = ease(0, 1, t/stop); x = lerp(-2.75, -1.05, clamp(t/stop)); w = 1-ease(stop-.10, stop+.06, t); p = 2*math.pi*2.1*k; m.root.location = (x, 0, .07*abs(math.sin(p))*w); stride(m, p) if w > .02 else stride(m, 0); q = ease(a-.10, a+.12, t); talk = .56+.44*abs(math.sin((t-a)*11)); s = math.sin(p)*w
    jab = q*abs(math.sin((t-a)*8.5)); m.pose('angry' if t < a else 'rage', turn=38, twist=16, nod=2+3*q-7*jab, lean=5*w+4*jab, look=(.6, .5), t=t, face=dict(bot=lip(FACES['rage'], talk), vein='l') if t >= a else dict(vein='l'), r=dict(p=lerp(A(1.02, -.35-.75*s, 2.15), A(1.12+.20*jab, -1.25, 3.86+.16*jab), q), hand='fist' if q < .4 else 'point', fwd=lerp(A(.1, -.4, -1), A(.92, -.25, .35), q), palm=(-.9, -.2, -.1) if q < .4 else (0, .2, -1), elbow=(1, .4, -.4)), l=dict(p=(-1.02, -.35+.75*s, 2.15), hand='fist', fwd=(-.1, -.4, -1), palm=(.9, -.2, 0), elbow=(-1, .4, -.3))); up = n1(A(-.12, -.10, 1)); g = A(-1.98, -.85, 3.62); b.pose('neutral', turn=-30, l=grab(g, up, (-.9, -.5, 0), sd='l', reach=1.25)); place(G['c'], g+A(3.50, -.6, 0)+up*.15, frame(up, (0, 1, 0))@turn_z(160), .95); camera((-.10, -17, 5.4), (-.10, 0, 3.75), 78+2*ease(0, 2, t)); zoom(ease(at(25, 'barber')-.02, at(25, 'why')+.06, t), 1.9, (x+.25, -1, 5.0), (.5, .43))

GRIN = dict(top=[[-.44, -.29], [-.25, -.32], [0, -.33], [.25, -.32], [.44, -.29]], bot=[[-.44, -.29], [-.36, -.52], [0, -.70], [.36, -.52], [.44, -.29]])   # his laugh, with the corners under the moustache
def tapping(b, t, laugh=0., say=1., up=1., tap=0.):   # the barber with a finger on his bald head; up = how far the arm is there
    b.pose('happy', turn=10, nod=-3+3*laugh, tilt=-9*up-2*laugh, t=t, face=dict(top=GRIN['top'], bot=lip(GRIN, say)), lean=1.2*laugh, r=dict(p=lerp(A(1.35, -.95, 3.2), A(1.42+.09*tap, -.62, 5.98+.05*tap), up), hand='point', fwd=lerp(A(-.35, -.25, 1), A(-.95, .18, -.02), up), palm=lerp(A(-.3, -.95, 0), A(0, -.9, -.45), up), elbow=(1, .1, -.2), reach=1.5), l=dict(p=(-.95, -.55, 2.35), hand='fist', fwd=(.7, -.6, .2), palm=(0, .4, -1), elbow=(-1, .5, 0))); moustache(b, 1+.05*say)
def points_make(): cyc(YELLOW, 6, 0); return dict(b=barber())
def points(G, t):   # 26. He points at his own bald head.   From the moustache up: there is no hair there
    a, c = at(26, 'points'), at(26, 'bald'); up = ease(a-.05, c-.10, t); tapping(G['b'], t, say=.35, up=up, tap=1.8*max(0, math.sin((t-c)*2*math.pi*2.2))*(t > c)); k = .90*ease(at(26, 'his')-.10, c+.02, t)+.10*ease(c-.05, 1.56, t); glint((-.55, -1.45, 5.92), t, c+.02, .5, .75); camera((0, -13-.2*k, lerp(3.5, 6.4, k)), (0, 0, lerp(4.16, 4.55, k)), lerp(138, 76, k))
def same_make(): return points_make()
def same(G, t):   # 27. "I asked: same as mine?"   He taps his head, says it and laughs
    e = end(27, 'mine'); say = .25+.75*abs(math.sin(t*10.5)) if t < e else 1.; tapping(G['b'], t, laugh=math.sin(t*2*math.pi*5)*ease(e, e+.12, t), say=say, tap=max(0, math.sin(t*2*math.pi*2.2))*(t < e)); camera((0, -13.2, 6.4), (0, 0, 4.55), 76+2*ease(0, 1.0, t)); zoom(ease(at(27, 'as')-.04, at(27, 'mine')+.16, t), 1.45, (.30, -.7, 5.50), (.5, .40))
def nod_make(): m = salon(); return dict(m=m, g=Arm(m.H), w=Wax(par=m.H, limbs=False))
def nod(G, t):   # 28. And you nodded... because this morning...   He says yes to something he did not hear; the clippers come in; cut to frame 0
    m, g = G['m'], G['g']; k = ease(1.10, 1.35, t); q = (1-k)*math.sin(t*2*math.pi*1.9); see = ease(1.32, 1.52, t)
    if t < 1.18: m.pose('happy', turn=12, nod=-4-11*q, tilt=3, t=t)
    else: m.pose('nervous', turn=12-8*see, nod=-4-3*see, tilt=3, look=(-.9*see, 1.0*see), face=dict(sweat=0), t=t)
    under(m); plug(G['w'], .06, .15, expr='smug'); a = ease(1.02, 1.76, t); g.at(A(-.62, -.62, 1.10)*a+A(-2.3, .2, 3.0)*(1-a)+A(0, 0, .012*math.sin(t*190)), (.86, .02, -.40)); FRONT(72); zoom(ease(.0, .5, t)*(1-ease(.98, 1.46, t)), 1.42, (0, -1, 4.95), (.5, .43))   # and it ends as frame 0 begins

cover_make = bald_make
def cover(G, t):   # the cover: frame 0 lower down, with room for the words, and the wax laughing in his ear
    m = G['m']; m.haircut((.12, .44, -.42), .66); m.pose('scream', turn=-10, nod=-7, tilt=4, look=(-.35, .95), face=dict(hairup=0, sweat=0, jaw=.62), t=0.); under(m); G['g'].at(A(.24, -.50, 1.15), (.86, .02, -.40)); G['w'].at(EH+EW*.17+A(0, -.06, 0), .235, rot=(0, 0, 24), limbs=False, expr='laugh'); show(G['fall'], False); G['fall'].children[0].hide_render = True
    for i, (x, y, z, r) in enumerate(((-1.35, -1.0, 4.3, 1.0), (1.55, -.9, 6.9, -.9), (-.75, -1.34, 3.2, .2), (.62, -1.42, 2.9, -.4), (1.62, -1.0, 3.5, -.6), (-1.55, -1.1, 6.0, .5))): tuft('tuft%d' % i, (x, y, z), (0, r, 0), .30, m.hairm)
    glint((0, 0, -9), 0, 0); camera((0, -13.2, 7.7), (0, 0, 5.98), 74)

cut = lambda n, x=None: round((on(n, x) if x else T0(n))-.04, 3)
LIST = [('bald', 0, bald_make, bald), ('peek', cut(2), peek_make, peek), ('sword', cut(3), sword_make, sword), ('yellow', cut(4), yellow_make, yellow), ('perfect', cut(5), perfect_make, perfect), ('crumbs', cut(6), crumbs_make, crumbs), ('rest', cut(7), lambda: near_make(rest, 's'), rest), ('dead', cut(8), lambda: near_make(dead, 'sign', deep=False), dead),
  ('pack', cut(9), lambda: near_make(pack, 's', deep=False), pack), ('boom', cut(9, 'like'), boom_make, boom), ('hear', cut(10), hear_make, hear), ('wash', cut(10, 'until'), wash_make, wash), ('swell', cut(11), swell_make, swell), ('ask', cut(12), ask_make, ask), ('huh', cut(13), huh_make, huh), ('smile', cut(14), smile_make, smile), ('home', cut(15), home_make, home), ('reach', cut(15, 'reaching'), reach_make, reach),
  ('dont', cut(16), dont_make, dont), ('behind', cut(17), behind_make, behind), ('paper', cut(18), paper_make, paper), ('leaving', cut(19), lambda: canal_make('bag', 'hat'), leaving), ('crawl', cut(20), lambda: canal_make('bag', 'hat'), crawl), ('nails', cut(20, 'as'), nails_make, nails_), ('along', cut(20, 'taking'), lambda: near_make(along, 'bag', 'hat'), along), ('push', cut(21), lambda: near_make(push, 's', 'bag', 'hat'), push),
  ('doc', cut(22), doc_make, doc), ('pop', cut(23), pop_make, pop), ('again', cut(24), again_make, again), ('march', cut(25), march_make, march), ('points', cut(26), points_make, points), ('same', cut(27), same_make, same), ('nod', cut(28), nod_make, nod)]
TOTAL = 54.1; SHOTS = {n: (s, (LIST[i+1][1] if i+1 < len(LIST) else TOTAL)-s, m, p) for i, (n, s, m, p) in enumerate(LIST)}; EXTRA = {'cover': (0., .06, cover_make, cover)}

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: a[a.index(k)+1] if k in a else d; fps = float(opt('--fps', '15')); count = lambda D: math.ceil(D*fps-1e-6)
    if '--list' in a: [print('%-8s %6.2f  %4.2f s  %3d' % (n, s, D, count(D))) for n, (s, D, _, _) in SHOTS.items()]; print('total %.2f s, %d pictures' % (TOTAL, sum(count(q[1]) for q in SHOTS.values()))); '--look' in a or json.dump(dict(total=TOTAL, fps=fps, shots=[[n, q[0], count(q[1])] for n, q in SHOTS.items()]), open(os.path.join(HERE, 'shots.json'), 'w')); sys.exit()
    name, out = a[0], a[1]; w, h = map(int, opt('--size', '720x1280').split('x')); i, n = map(int, opt('--part', '0/1').split('/')); NOW[0], D, make, pose = {**SHOTS, **EXTRA}[name]
    os.makedirs(out, exist_ok=True); AT = [(round(float(x)*fps), float(x)) for x in opt('--at', '').split(',') if x]; path = lambda k: os.path.join(out, '%s_%04d.jpg' % (name, k)); quick = '--fast' in a
    T = AT or [(k, k/fps) for k in range(count(D))]; O = [float(x) for x in opt('--only', '0,%f' % D).split(',')]; T = T if AT else [q for q in T if O[0]-1e-6 <= q[1] <= O[1]+1e-6]; T = T if quick else [q for q in T[i::n] if AT or not os.path.exists(path(q[0]))]
    if quick and not AT: miss = [k for k, _ in T if not os.path.exists(path(k))]; T = [(k, k/fps) for k in range(max(0, miss[0]-10), miss[-1]+1)] if miss else []; first = miss[0] if miss else 0   # it remembers the light of the pictures before: ten of them come first when it goes on with a shot
    if not T: sys.exit()
    S = reset('CYCLES', w, h, int(opt('--spp', '8'))); S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 96; S.render.threads_mode = 'FIXED'; S.render.threads = int(opt('--threads', max(1, 4//n))); G = make()
    for t in (D*.98, D*.5, D*.25, 0): pose(G, t)   # so every thing exists before the lights are told what to light
    G.get('lit', lights)()
    if quick: import fast; from PIL import Image; fast.setup(w, h, spp=int(opt('--spp', '1'))); fast.forget()
    for j, (k, t) in enumerate(T):
        q = time.time(); pose(G, t); f = path(k)
        if quick:
            if AT: fast.forget()
            im, r = fast.draw()
            if AT or k >= first and not os.path.exists(f): Image.fromarray(im).save(f+'.part', 'JPEG', quality=int(opt('--jpg', '97')), subsampling=0); os.replace(f+'.part', f)
        else: render(f+'.part.jpg'); os.replace(f+'.part.jpg', f)
        if not quick or j % 30 == 0: print('%s %.2f  %.1f s' % (name, t, time.time()-q), flush=True)
