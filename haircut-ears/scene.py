#!/usr/bin/env python3
"""The haircut Short in Blender (Mauricio in 3D, ink outline).

    python3 scene.py SHOT OUT_DIR [--size 720x1280] [--spp 8] [--fps 15] [--part 0/2] [--at 0,1.2]

It writes OUT_DIR/SHOT_0000.jpg, … (--at: only those seconds), which video.js shows with {tpl:'seq', pics:'frames/SHOT_', n:…}. --part i/n makes every n-th frame, so several can run at once.
"""
import sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'Mauricio-New-Plantels', 'blender3d'))
from mau3d import *
YELLOW, TEAL = '#F2B632', '#1F8A97'
ease = lambda a, b, t: float(ss(a, b, t))
def key(t, *K):   # value at time t from (time, value) pairs, eased
    for (a, x), (b, y) in zip(K, K[1:]):
        if t < b: return x if t <= a else lerp(np.asarray(x, 'f8'), np.asarray(y, 'f8'), ease(a, b, t)) if np.ndim(x) else lerp(x, y, ease(a, b, t))
    return K[-1][1]

# ---------------------------------------------------------------- the barbershop
def lights(k=1.):
    world('#E4ECFF', .56*k); light('key', (-4.5, -6, 9.5), (0, 0, 4.6), 330*k, 3.4, '#FFF3E0'); light('fill', (6, -5, 5), (0, 0, 4), 130*k, 5, '#CFE0FF'); light('rim', (3.5, 4.0, 8.5), (0, 0, 4.8), 420*k, 2.2); light('rim2', (-4, 4, 6), (0, 0, 4.8), 160*k, 2, '#FFE2B8'); light('wall', (0, -3, 16), (0, 6, 5), 1500, 9)
    only([bpy.data.objects['wall']], [o for o in bpy.data.objects if o.type == 'MESH' and o.name != 'cyc']); only([bpy.data.objects[q] for q in ('rim', 'rim2')], [bpy.data.objects['cyc']])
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
    for s in (-1, 1): c = cr([(s*.02, -.265), (s*.17, -.225), (s*.36, -.275), (s*.52, -.29), (s*.63, -.20), (s*.60, -.115)], 6); G.append(tube(b.S(c[:, 0], c[:, 1], .075), np.interp(np.linspace(0, 1, len(c)), [0, .18, .5, .8, 1], [.085, .118, .088, .048, .014])*w, 16, flat=.72, up=(0, -1, 0)))
    b.part('tache', *join(*G), b.hairm, ink=.018)
def barber():
    b = Mau('bar', skin='#E0A06C', blush='#E8705C', hair='#3A2418', brow='#3A2418', jacket='#FFFFFF', jacketd='#C9352C', shirt='#C9352C', pants='#2B3346', badge=False); b.haircut('bald', 0); k = b.skin.node_tree.nodes['Principled BSDF'].inputs; k['Roughness'].default_value = .24; k['Coat Weight'].default_value = .55; return b
# the clippers (blade towards +z) and the barber's arm that holds them, both in the coordinates of the head they shave
def clippers(name='clip', par=None):
    e = empty(name, par); body, met = mat('clipb', '#2A2E38', .32, .5, coat=.5), mat('metal', '#D3DBE5', .2, .8)
    put(name+'.body', *loft([sq(a, b, z, 3.2, 40) for z, a, b in ((-.62, .10, .09), (-.58, .135, .115), (-.30, .15, .125), (.0, .165, .13), (.26, .185, .135), (.34, .18, .125), (.37, .15, .10))]), body, e, ink=.022); put(name+'.head', *loft([sq(a, b, z, 4, 40, 0, .02) for z, a, b in ((.33, .165, .085), (.40, .205, .080), (.50, .220, .060), (.52, .215, .045))]), met, e, ink=.020)
    put(name+'.teeth', *join(*[tube([(x, .02, .50), (x, .015, .64)], [.019, .011], 8) for x in np.linspace(-.19, .19, 9)]), met, e, ink=.012); put(name+'.sw', *ball((0, -.13, .02), (.045, .04, .10), 24, 14), mat('clipr', '#E5342B', .35, .5, coat=.4), e, ink=.012); return e
def place(o, B, p, k=1.): M = Matrix(B.tolist()).to_4x4(); M.translation = V(p); o.matrix_local = M@Matrix.Scale(k, 4)
class Arm:
    def __init__(self, H):
        self.H = H; self.c = clippers(par=H); self.h = empty('bhand', H); self.tan = mat('bskin', '#E0A06C', .5, .35, coat=.1); self.tan2 = mat('bskin2', '#C07E4C', .6, .3)   # the forearm is next to the lamp
        put('bfist', *cached('hand.fist', lambda: hand('fist')), self.tan, self.h, ink=.018)
    def at(self, tip, d, F=(.10, -.80, -.42), K=1.10):   # tip of the blade, where it points, and the fingers
        d = n1(np.asarray(d, 'f8')); y = A(.1, .75, .6); y = n1(y-d*(y@d)); place(self.c, np.stack([np.cross(y, d), y, d], 1), tip-d*.64*K, K); F = np.asarray(F, 'f8'); F = n1(F-d*(F@d)); B = np.stack([d, np.cross(F, d), F], 1); w = tip-d*.95*K-B@(A(0, -.17, .40)*1.12); place(self.h, B, w, 1.12)
        q = cr([w+F*.10, w-F*.25+A(-.05, 0, .06), w+A(-.52, .71, .71), w+A(-.72, .95, .96)], 8); put('barm', *tube(q, np.interp(np.linspace(0, 1, len(q)), [0, .4, 1], [.135, .175, .20]), 24), self.tan2, self.H, ink=.022); put('bsleeve', *tube(np.linspace(w+A(-.50, .68, .68), w+A(-1.6, 1.98, 2.02), 9), np.linspace(.275, .34, 9), 26), mat('bwhite', '#FFFFFF', .7, .2), self.H, ink=.022)
def tuft(name, p, rot, s, m):   # a little bunch of cut hair
    if bpy.data.objects.get(name) is None:
        u = np.linspace(-1, 1, 11); put(name, *join(*[tube(np.stack([u*n+dx, .1*(k % 2)+0*u, .55*n*(1-u*u)+(k-1.5)*.24], 1), .135*np.sqrt(np.clip(1-abs(u)**2.4, .02, 1)), 12) for k, (n, dx) in enumerate(((.72, -.10), (1.0, .02), (.86, .12), (.60, .05)))]), m, None, ink=.062)
    o = bpy.data.objects[name]; o.location = p; o.rotation_mode = 'XYZ'; o.rotation_euler = rot; o.scale = (s,)*3
def star(name, p, s):   # a glint
    if bpy.data.objects.get(name) is None: a = np.arange(16)*math.pi/8; r = np.where(np.arange(16) % 4 == 0, 1, np.where(np.arange(16) % 4 == 2, .20, .17)); q = np.stack([r*np.cos(a), 0*a, r*np.sin(a)], 1); put(name, np.concatenate([q, [(0, 0, 0)]]), np.stack([np.arange(16), (np.arange(16)+1) % 16, np.full(16, 16)], 1), flat('glint', '#FFFFFF', 1.3))
    o = bpy.data.objects[name]; o.location = p; o.scale = (max(s, 1e-3),)*3; o.hide_render = s < .02

# ---------------------------------------------------------------- shots: name → (seconds, make, pose at t)
def bald_make():
    cyc(YELLOW, 6, 0); m = Mau(); m.haircut((-.02, .30, -.42), .66); cape(m); chair(); g = Arm(m.H); G = dict(m=m, g=g, key=None); v, f = cached('quiff-rest', lambda: quiff((.36, .37, -9))); G['fall'] = put('fall', v, f, m.hairm, None, ink=.022); lights(); return G
def bald(G, t):   # 1. You cleaned your ears... and now you're bald.
    m, g = G['m'], G['g']; x = round(key(t, (0, -.02), (.75, .36))/.03)*.03; gone = t >= .80; do = 'bald' if gone else (x, x+.32, -.42) if x < .30 else (x, x+.01, -9)
    if do != G['key']: m.haircut(do, .66); G['key'] = do
    sh = math.sin(t*55)*(1 if t < .8 else 0); scr = t < 1.15
    if scr: m.pose('scream', turn=12+sh*1.2, nod=-9+sh*.5, tilt=3, look=(-.75+1.1*ease(.1, .8, t), 1.15), face=dict(hairup=0, sweat=0, jaw=.55+.10*math.sin(t*30)*(t < .8)), t=t)
    else: k = ease(1.15, 1.35, t); m.pose('sad', turn=12-10*k, nod=-9-3*k, tilt=3, look=(-.15, .85), face=dict(up=(.08, .08), upt=(-8, -8), pup=.86), blink=float(1.74 < t < 1.86), t=t)
    under(m); up = ease(.86, 1.25, t); buzz = A(0, 0, .012*math.sin(t*190)) if t < .8 else 0; g.at(A(.10+(x+.02), -.50, 1.17-.20*max(0, x-.05)**1.2)+A(-.9, .4, 1.7)*up+buzz, (.86, .02, -.40))
    q = t-.80; o = G['fall']; o.hide_render = o.children[0].hide_render = not gone; M = m.H.matrix_world if gone else None
    if gone: bpy.context.view_layer.update(); M = m.H.matrix_world.copy(); o.matrix_world = Matrix.Translation((2.7*q, -.9*q, 1.5*q-5.6*q*q))@M@Matrix.Translation((.6, -.4, 1.1))@Euler((0, 3.4*q, .4*q)).to_matrix().to_4x4()@Matrix.Translation((-.6, .4, -1.1))
    for i, (p, v, r) in enumerate((((-1.42, -1.0, 5.2), -.10, 1.0), ((1.62, -.9, 5.35), .10, -.9), ((-.80, -1.34, 4.0), .05, .2), ((.62, -1.42, 3.72), -.05, -.4), ((1.5, -1.2, 7.4), .12, -.2))): z = p[2]-.75-1.45*t-.25*math.sin(t*3+i); tuft('tuft%d' % i, (p[0]+v*t+.10*math.sin(t*5+i), p[1], z), (0, r+.9*math.sin(t*4+i*2), 0), .27, m.hairm)
    star('glint', (-.52, -1.55, 6.02), .55*math.sin(math.pi*clamp((t-1.45)/.55))); camera((0, -13.2, 7.6), (0, 0, 4.92), 72+9*ease(0, .5, t)+3*ease(.5, 2.3, t))   # quick push in: hook.js asks for motion in the first half second
def same_make(): cyc(YELLOW, 6, 0); b = barber(); lights(); return dict(b=b)
def same(G, t):   # 27. "I asked: same as mine?"   He taps his head, says it and laughs
    b = G['b']; tap = max(0, math.sin(t*2*math.pi*2.2))*(t < .95); say = .25+.75*abs(math.sin(t*10.5)) if t < 1.05 else 1.; ha = math.sin(t*2*math.pi*5)*ease(1.0, 1.15, t)
    b.pose('happy', turn=10, nod=-3+3*ha, tilt=-9-2*ha, t=t, face=dict(bot=lip(FACES['happy'], say)), lean=1.2*ha, r=dict(p=(1.42+.09*tap, -.62, 5.98+.05*tap), hand='point', fwd=(-.95, .18, -.02), palm=(0, -.9, -.45), elbow=(1, .1, -.2), reach=1.5), l=dict(p=(-.95, -.55, 2.35), hand='fist', fwd=(.7, -.6, .2), palm=(0, .4, -1), elbow=(-1, .5, 0))); moustache(b, 1+.05*say)
    star('glint', (-.62, -1.35, 6.30), .6*math.sin(math.pi*clamp((t-.10)/.5))); camera((0, -13.2, 6.4), (0, 0, 4.55), 76+3*ease(0, 1.6, t))
def lip(f, k): return [[x, a[1]+(z-a[1])*k if 0 < i < len(f['bot'])-1 else z] for i, ((x, z), a) in enumerate(zip(f['bot'], f['top']))]   # the lower edge of the mouth, k of the way open
def nod_make(): cyc(YELLOW, 6, 0); m = Mau(); cape(m); chair(); g = Arm(m.H); lights(); return dict(m=m, g=g)
def nod(G, t):   # 28. And you nodded... because this morning...   He says yes to something he did not hear; the clippers come in; cut to frame 0
    m, g = G['m'], G['g']; k = ease(1.05, 1.3, t); q = (1-k)*math.sin(t*2*math.pi*1.9); see = ease(1.25, 1.45, t)
    if t < 1.12: m.pose('happy', turn=12, nod=-4-11*q, tilt=3, t=t)
    else: m.pose('nervous', turn=12-8*see, nod=-4-3*see, tilt=3, look=(-.9*see, 1.0*see), face=dict(sweat=0), t=t)
    under(m); a = ease(.95, 1.65, t); g.at(A(-.62, -.62, 1.10)*a+A(-2.3, .2, 3.0)*(1-a)+A(0, 0, .012*math.sin(t*190)), (.86, .02, -.40)); camera((0, -13.2, 7.6), (0, 0, 4.92), 72)
SHOTS = {'bald': (2.3, bald_make, bald), 'same': (1.6, same_make, same), 'nod': (1.8, nod_make, nod)}

if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: a[a.index(k)+1] if k in a else d; name, out = a[0], a[1]; w, h = map(int, opt('--size', '720x1280').split('x')); fps = float(opt('--fps', '15')); i, n = map(int, opt('--part', '0/1').split('/')); D, make, pose = SHOTS[name]
    os.makedirs(out, exist_ok=True); S = reset('CYCLES', w, h, int(opt('--spp', '8'))); S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 96; S.render.threads_mode = 'FIXED'; S.render.threads = max(1, 4//n); G = make(); T = [(round(float(x)*fps), float(x)) for x in opt('--at', '').split(',') if x] or [(k, k/fps) for k in range(math.ceil(D*fps-1e-6))]
    for k, t in T[i::n]: q = time.time(); pose(G, t); r = render(os.path.join(out, '%s_%04d.jpg' % (name, k))); print('%s %.2f  %.1f s (render %.1f)' % (name, t, time.time()-q, r), flush=True)
