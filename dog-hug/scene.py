#!/usr/bin/env python3
"""The dog-hug Short in Blender (Mauricio and his dachshund in 3D, ink outline). How to run it: Mauricio-New-Plantels/blender3d/stage.py. The things and places are in props.py, the dog in the kit (dog3d.py); the times come from words.json."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True; sys.path[:0] = [HERE, os.path.join(HERE, '..', 'Mauricio-New-Plantels', 'blender3d')]
from props import *
HERE = os.path.dirname(os.path.abspath(__file__)); words(HERE, 31)

# ---------------------------------------------------------------- light
def day(k=1.):
    world('#E4ECFF', .56*k); light('key', (-4.5, -6, 8), (0, 0, 3.4), 330*k, 3.4, '#FFF3E0'); light('fill', (6, -5, 4), (0, 0, 2.6), 150*k, 5, '#CFE0FF'); light('rim', (3.5, 1.6, 8), (0, 0, 4), 260*k, 2.2); light('wall', (0, -3, 14), (0, 3.4, 3), 700, 9); walls()
def walls():
    M = [o for o in bpy.data.objects if o.type == 'MESH']; only([bpy.data.objects['wall']], [o for o in M if o.name != 'cyc']); only([bpy.data.objects['rim']], [o for o in M if o.name.split('#')[0] in ('cyc', 'base')])

# ---------------------------------------------------------------- the dog hanging from your lip
def hands(t=0., p=(1.52, -1.15, 3.35), k=.05, f=9.):   # the two hands still open at both sides, as in a hug with nobody inside
    G = {}
    for sd, s, q in (('l', -1, 0.), ('r', 1, 1.3)): G[sd] = dict(p=(s*(p[0]+k*math.sin(t*f+q)), p[1], p[2]+k*math.cos(t*f*1.1+q)), hand='open', fwd=(-s*.20, -.55, .85), palm=(-s*.95, -.25, .1), elbow=(s, .3, -.6))
    return G
class Hang:
    def __init__(self, s=.50): self.m = Mau('mau'); self.d = Dog(s=s)
    def pose(self, t, L=1., sw=0., fw=.42, yaw=0., body=0., face={}, dog={}, arms=None, **kw):
        """L: how long the lip is; sw: degrees the dog swings to the side; fw: how much he hangs in front of the chest; body: extra swing of his rump; yaw: he turns around the lip"""
        m, d = self.m, self.d; fc = dict(dict(top=MOUTH_TOP, bot=MOUTH_BOT, teeth=.10, low=.13, tongue=1, jaw=.62, hairup=0, dread=0, sweat=0, tint=None, uvula=0), **face.get('face', {})); m.pose(t=t, **(hands(t) if arms is None else arms), **dict(dict(expr='scream'), **{k: v for k, v in face.items() if k != 'face'}), face=fc, **kw); Mh = headW(m); I = np.linalg.inv(Mh); lipline(m)
        B = world_(Mh, m.S(0, -.66, .02)); w = R(sw); g = n1(A(math.sin(w), -fw, -math.cos(w))); E = B+g*L; self.E, self.B = E, B; up = turn_z(yaw)@A(0, -1, .0); nd = n1(-g*.9+A(0, -.42, 0)); H = nose_to(nd, up); self.H = H; bite = A(0, -1.66, -.64); p = E-H@bite*d.s; flap(m, world_(I, E-g*.02+H@A(0, 0, .0)), world_(I, H[:, 0], 0), t=t)
        d.head(p, H, jaw=9, teeth=1, fang=1, **dict(dict(expr='deadpan', look=(-1.3, .2), ears=dict(g=(0, 0, -1)), face=dict(lo=[0, 0], up=[.34, .34], eyex=.20)), **dog)); w2 = R(sw+body); dn = n1(A(math.sin(w2), .10, -math.cos(w2))); a = d.hp((0, .30, -.25)); b = d.hp((0, 1.05, -.45)); side = n1(np.cross(dn, H[:, 2])); belly = n1(-H[:, 2]+A(0, 0, .0)); w3 = R(sw+body*1.8); dn3 = n1(A(math.sin(w3), .05, -math.cos(w3)))
        P = [a, b, b+dn*.34, b+dn*.68, b+dn*.68+dn3*.34, b+dn*.68+dn3*.66]; d.body(P, belly=belly); f = []
        for i, (u, o, l) in enumerate(((.27, 1, .42), (.27, -1, .42), (.90, 1, .08), (.90, -1, .08))): c, tt, bb, r = d.at(u); sd = np.cross(tt, bb)*o; f.append(c+sd*(r*.62)+bb*(.50 if i < 2 else .74)+dn*l)
        d.legs(f, toes=[n1(dn*.8+d.at(.3)[2]*.6)]*2+[n1(dn*.75+d.at(.9)[2]*.5)]*2, bend=[d.at(.27)[2]*.08]*2+[d.at(.9)[2]*.06-dn*.16]*2); d.tail(n1(-d.at(.95)[2]*.9+dn*.25+A(0, 0, .35)), wag=18*math.sin(t*11), L=.75); return self
def hook_make(): room(); return dict(H=Hang())
def hook(G, t):   # 1. You hugged your dog... and now he's hanging from your lip.
    w = 2*math.pi/1.55; d = math.exp(-.28*t); sw = 21*math.cos(w*t+.35)*d; v = -21*math.sin(w*t+.35)*d; h = at(1, 'hanging'); L = .98+.16*math.cos(2*w*t+.7)*d+.34*knock(t-h, 2.1, 3.2); m = G['H'].m
    G['H'].pose(t, L=L, sw=sw, body=-.38*v*.6, yaw=-56+sw*.5, face=dict(turn=sw*.22, nod=-3-5*(L-1), tilt=-sw*.10, look=(sw/21*.5, -.95)), bend=4+5*(L-.9), twist=sw*.12, dog=dict(ears=dict(g=(-v*.014, 0, -1)))); camera((0, -9.2, 1.9), (.10*sw/21, -.4, 3.28), key(t, (0, 40.5), (.5, 44), (2.2, 45))); H = G['H']; zoom(ease(off(1, 'from')-.12, on(1, 'lip')+.14, t), 1.95, lerp(H.B, H.E, .75), (.5, .42))

# ---------------------------------------------------------------- you with the dog in your arms, like a teddy bear; he looks at us
def inbody(m): bpy.context.view_layer.update(); return np.array(m.torso.matrix_world)   # body → world
def squash(q, mid=.50):   # how thick he is when he is squeezed by q (0 … 1): thin where the arms are, fat at both ends
    return lambda u: 1-.44*q*math.exp(-((u-mid)/.15)**2)+q*(.20*math.exp(-((u-.20)/.10)**2)+.32*math.exp(-((u-.88)/.15)**2))
class Hug:
    def __init__(self, s=.56, **k): self.m = Mau('mau'); self.d = Dog(s=s, **k)
    def pose(self, t, q=.35, hc=(0, -1.06, 3.60), nose=(0, -1, -.06), up=(0, 0, 1), roll=0., stiff=0., paws=None, feet=None, arms=None, tail=None, dog={}, face={}, sq=(1, 1, 1), kick=0., hang=0., **body):
        """everything in the coordinates of your body, so he goes where you go. q: how hard you squeeze; hc: middle of his skull; nose: where it points; stiff: 0 a rag … 1 a board; arms: l and r other than those of the hug; kick: his legs swing (degrees)"""
        m, d = self.m, self.d; AR = dict(l=dict(p=(.10, -1.50+.13*q, 2.50), hand='relax', fwd=(1, .42, -.10), palm=(.35, 1, 0), elbow=(-1, -.35, -.6), reach=1.16), r=dict(p=(-.10, -1.56+.13*q, 2.10), hand='relax', fwd=(-1, .42, .10), palm=(-.35, 1, 0), elbow=(1, -.35, -.6), reach=1.20)); m.pose(t=t, **dict(AR, **(arms or {})), **dict(dict(expr='happy', nod=-9), **face), **body); M = self.M = inbody(m); W = lambda *p: world_(M, p); D = lambda *v: world_(M, v, 0)
        H = nose_to(D(*nose), D(*up), roll); d.head(W(*hc), H, sq=sq, **dict(dict(expr='neutral'), **dog)); x = hc[0]; w = math.sin(R(kick)); a = d.hp((0, .30, -.35)); P = [a, W(x*.55, -.96, 3.06), W(x*.15, -.95, 2.66), W(0, -.92, 2.24), W(.10*w, -.93, 1.80-.05*hang), W(.30*w, -1.00, 1.42-.10*hang)]; d.body(P, belly=D(0, -1, 0), squeeze=squash(q) if q else None); e = stiff
        F = [lerp(A(-.42, -1.72, 2.74), A(-1.16, -1.34, 2.96), e), lerp(A(.42, -1.72, 2.74), A(1.16, -1.34, 2.96), e), lerp(A(-.38+.45*w, -1.30, .95-.08*hang), A(-1.02, -1.28, 1.16), e), lerp(A(.38+.45*w, -1.30, .95-.08*hang), A(1.02, -1.28, 1.16), e)]; F = [W(*(p if p is not None else f)) for p, f in zip((paws or (None, None))+(feet or (None, None)), F)]
        T = [lerp(A(0, -.45, -.9), A(-1, 0, .1), e), lerp(A(0, -.45, -.9), A(1, 0, .1), e), lerp(A(0, -.8, -.45), A(-1, 0, -.35), e), lerp(A(0, -.8, -.45), A(1, 0, -.35), e)]; d.legs(F, toes=np.array([D(*q_) for q_ in T])); d.tail(D(*(tail or (.75, .10, -.25))), wag=0. if stiff > .5 else 14*math.sin(t*10), L=.85); return self
def hug_make(**k): room(**dict(dict(sofa=0., clock=(1.95, 6.45), photo=(-1.95, 6.2)), **k)); return dict(H=Hug())
def squeeze(G, t):   # 4. You squeeze him tight.
    a, b = at(4, 'squeeze'), at(4, 'tight'); q = .25+.35*ease(a-.02, a+.14, t)+.45*ease(b-.02, b+.14, t)+.02*math.sin(t*50)*(t > b); e = ease(a, a+.12, t); g = ease(b, b+.10, t); w = math.sin(t*7)*(1-g)
    G['H'].pose(t, q=q, face=dict(expr='happy', nod=-9-3*g, tilt=3*w), lean=1.5*w, dog=dict(expr='wow' if t > a else 'neutral', face=dict(ring=[1+.10*e+.30*g]*2, pup=1-.5*g, up=[0, 0]), look=(0, .1), jaw=5+9*e+12*g, tongue=(.25, .15+.25*g) if t > b else None, ears=dict(lift=6+22*e+30*g)), sq=(1+.09*g, 1, 1+.10*g), kick=10*w); camera((0, -9.4, 3.1), (0, -.5, 3.55), 46); zoom(ease(b-.04, b+.22, t), 1.35, world_(G['H'].M, (0, -1.2, 3.15)), (.5, .47))

def blink(G, t):   # 5. He starts blinking.
    b = at(5, 'blinking'); w = math.sin(t*6); k = wink(t, *[(b+i*.155, b+i*.155+.05) for i in range(5)])
    G['H'].pose(t, q=.45, face=dict(expr='happy', nod=-9, tilt=3*w), lean=1.5*w, kick=8*w, blink=0, dog=dict(expr='neutral', blink=k, look=(0, key(t, (.02, .1), (.16, .9), (b-.16, .9), (b-.04, 0))), face=dict(ring=[1.16]*2, up=[0, 0]), ears=dict(lift=4+10*k))); camera((.9, -8.6, 3.5), (0, -.9, 3.72), 72); zoom(ease(b-.10, b+.14, t), 1.55, G['H'].d.hp((0, -.7, .15)), (.5, .44))
def ears(G, t):   # 7. His ears go flat.
    a, b = at(7, 'ears'), at(7, 'flat'); u = ease(a-.10, a+.10, t); f = snap(t, b-.03); w = math.sin(t*6)
    G['H'].pose(t, q=.45, face=dict(expr='happy', nod=-9, tilt=3*w), lean=1.5*w, kick=8*w, dog=dict(expr='nervous' if t > b else 'neutral', look=(0, .5*(1-f)), smile=-f, face=dict(ring=[1.12]*2, sweat=0), ears=dict(lift=8+104*u, g=(0, 1, -.30), k=min(1.08, f))), sq=(1, 1, 1-.05*knock(t-b, 3, 9))); camera((7.2, -5.2, 4.1), (.15, -1.0, 3.85), 72); zoom(ease(b-.05, b+.18, t), 1.28, G['H'].d.hp((.45, -.45, .25)), (.5, .46))
def away(G, t):   # 9. He looks the other way.
    a, b = at(9, 'looks'), at(9, 'other'); f = ease(a, at(9, 'way')+.02, t); m = G['H'].m; c = ease(0, .8, t); k = 62*f
    G['H'].pose(t, q=.40, hc=(.22*f, -1.10, 3.60-.12*f), nose=(math.sin(R(k)), -math.cos(R(k)), .02), face=dict(expr='happy', nod=-10-4*c, tilt=-5, turn=2, face=NOMOUTH), lean=2*c, dog=dict(expr='nervous', look=(-1.6*f, .25), smile=-1, face=dict(ring=[1.15]*2, sweat=0), ears=dict(back=.9, lift=0))); kisser(m, (-.06*f, -1.30-.14*c-.05*math.sin(t*13), -.47)); camera((2.6, -8.4, 3.7), (.10, -.9, 3.90), 66); zoom(ease(b-.02, at(9, 'way')+.12, t), 1.30, G['H'].d.hp((0, -.45, .25)), (.5, .47))
# ---------------------------------------------------------------- face to face, seen from the side: he holds him in front of him, hanging from his hands
class Hold:
    C, s = A(0, -2.80, 4.42), .50
    def __init__(self): self.m = Mau('mau'); self.d = Dog(s=self.s)
    def pose(self, t, yaw=0., up=.05, arms={}, face={}, dog={}, sw=0., kick=0., dy=0., squash_=1., **body):   # yaw: 0 he looks at us, 90 at you
        m, d = self.m, self.d; C = self.C+A(0, dy, 0); AR = dict(l=dict(p=(-.44, -2.20, 3.42), hand='relax', fwd=(.35, -.9, .25), palm=(.95, .2, 0), elbow=(-.6, .2, -1), stretch=True), r=dict(p=(.44, -2.20, 3.42), hand='relax', fwd=(-.35, -.9, .25), palm=(-.95, .2, 0), elbow=(.6, .2, -1), stretch=True)); AR.update(arms); m.pose(t=t, **AR, **dict(dict(expr='happy', turn=-22), **face), **body)
        n = A(-math.cos(R(yaw)), math.sin(R(yaw)), up); H = nose_to(n, (0, 0, 1)); d.head(C, H, sq=(1, squash_, 1), **dict(dict(expr='nervous', face=dict(sweat=0, ring=[1.15]*2)), **dog)); w = math.sin(R(sw)); a = d.hp((0, .25, -.35)); N = C+A(0, -.14, -.60); d.body([a, N, N+A(0, -.04+.10*w, -.38), N+A(0, -.06+.22*w, -.82), N+A(0, -.02+.42*w, -1.26), N+A(0, .06+.60*w, -1.62)], belly=(0, 1, .0)); k = math.sin(R(kick)); F = []
        for u, o, l, g in ((.27, 1, .50, .34), (.27, -1, .50, .34), (.90, 1, .50, .20), (.90, -1, .50, .20)): c, tt, bb, r = d.at(u); F.append(c+A(-o*r*.72, g+.25*k*o, -l))
        d.legs(F, toes=[n1(A(0, .55, -.8))]*4, bend=[A(0, .10, 0)]*2+[A(0, .14, 0)]*2); d.tail(A(0, -.9, .1), wag=10*math.sin(t*9), L=.8); return self
def kiss_make(): room(sofa=2.1, photo=(.9, 6.3), side=-90.); return dict(H=Hold())
def kiss(G, t):   # 11. So you turn his face back... and kiss his nose.
    H = G['H']; m, d = H.m, H.d; a, b, c, e = at(11, 'turn'), at(11, 'back'), at(11, 'kiss'), at(11, 'nose'); y = 82*ease(a+.05, b+.12, t); g = ease(a-.16, a+.05, t)*(1-ease(b+.16, b+.36, t)); k = ease(c-.20, c+.04, t); off_ = ease(e+.20, e+.28, t); k2 = k*(1-off_); n = A(-math.cos(R(y)), math.sin(R(y)), .05); tip = H.C+n*2.02*H.s+A(0, 0, -.30*H.s); p0 = A(-.44, -2.20, 3.42); w = tip+A(-.16, .62, -.34); arm = dict(l=dict(p=lerp(p0, w, g), hand='pinch' if g > .3 else 'relax', fwd=lerp(A(.35, -.9, .25), A(.20, -.85, .45), g), palm=lerp(A(.95, .2, 0), A(.5, -.1, -.85), g), elbow=(-.7, .1, -1), stretch=True))
    H.pose(t, yaw=y, arms=arm, squash_=1-.10*k2*ease(c-.02, c+.06, t), face=dict(expr='happy', turn=-22+4*k, nod=-4-5*k, face=NOMOUTH if k > .02 else {}), bend=2+9*k2, kick=10*math.sin(t*5), dog=dict(look=(1.5*(1-y/82)*1+.2, .1) if y < 70 else (0, .1), smile=-1, expr='shock' if k2 > .9 else 'nervous', ears=dict(back=.9, lift=10*k2), face=dict(sweat=0, hairup=0, dread=0, ring=[1.15+.15*k2]*2)))
    nokiss(k > .02)
    if k > .02: I = np.linalg.inv(headW(m)); q = world_(I, d.hp((0, -2.20, -.20))); s0 = m.S(0, -.47, .20); kisser(m, lerp(s0, q, k2), k=1-.5*off_)
    camera((-9.4, -4.4, 3.9), (0, -1.45, 3.75), 46); zoom(ease(c-.10, e+.05, t), 1.50, A(0, -1.60, 4.50), (.5, .44))
def stiff(G, t):   # 12. He stops moving.
    a = at(12, 'stops'); e = snap(t, a); w = math.sin(t*5.2); j = t > a; G['H'].pose(t, q=.35, stiff=min(1.06, e), face=dict(expr='happy', nod=-9, tilt=4*w), lean=4*w, kick=18*math.sin(t*8)*(1-min(1, e)), nose=(.10*math.sin(t*6)*(1-min(1, e)), -1, -.04), dog=dict(expr='shock' if j else 'neutral', look=(0, 0), face=dict(ring=[1+.22*min(1, e)]*2, pup=.40 if j else 1, hairup=0, dread=0, up=[0, 0]), smile=-.3*j, ears=dict(lift=8+62*min(1.1, e)))); camera((0, -9.4, 3.1), (0, -.5, 3.35), 45); zoom(ease(a-.02, at(12, 'moving')+.10, t), 1.28, world_(G['H'].M, (0, -1.1, 3.3)), (.5, .47))
def aww(G, t):   # 13. Aww, he loves it!
    a = at(13, 'loves'); m = G['H'].m; w = math.sin(t*9); e = ease(a-.05, a+.12, t); G['H'].pose(t, q=.45, stiff=1., hc=(.10, -1.16, 3.62), face=dict(expr='love', nod=-16, tilt=7*w, turn=3*w), lean=2*w, dog=dict(expr='shock', look=(0, 0), smile=-.3, face=dict(ring=[1.2]*2, pup=.36, hairup=0, dread=0, sweat=1, up=[0, 0]), ears=dict(lift=70))); camera((-1.2, -8.8, 3.9), (0, -.8, 4.20), 66); zoom(e, 1.3, world_(G['H'].M, (0, -1.1, 4.25)), (.5, .44))

def dim(k, base={}):   # the lights go down to k of what they were
    for n in ('key', 'fill', 'rim', 'wall'): l = bpy.data.lights[n]; base.setdefault((id(l), n), l.energy); l.energy = base[(id(l), n)]*k
    w = bpy.context.scene.world.node_tree.nodes['Background'].inputs[1]; base.setdefault('w', w.default_value); w.default_value = base['w']*(.35+.65*k)
def warning(G, t):   # 14. That was his last warning.
    a, b = at(14, 'last'), at(14, 'warning'); e = ease(a-.05, a+.16, t); f = ease(b-.05, b+.25, t); w = math.sin(t*5); d = G['H'].d; G['H'].pose(t, q=.45, stiff=1., hc=(.10, -1.16, 3.62), face=dict(expr='happy', nod=-14, tilt=5*w), lean=1.5*w, dog=dict(expr='deadpan' if f > .5 else 'neutral', look=(0, .1+.92*e), face=dict(ring=[1.18]*2, pup=.68, up=[.02+.30*f]*2, upt=[16*f]*2, lo=[.10*f]*2), smile=-.6, ears=dict(lift=60))); camera((0, -9.0, 3.9), (0, -.8, 4.05), key(t, (0, 84), (1.45, 150)))
    zoom(1., 1.02, lerp(d.hp((0, -.9, .25)), d.hp((0, -.9, .42)), e), (.5, .50))
# ---------------------------------------------------------------- the dog inside: what he would say
class Inner:
    def __init__(self, col='#FFCB45', s=.62): cyc(col, 3.0, 0.); self.d = Dog(s=s)
    def pose(self, t, arms=((-.66, -.62, 1.95), (.66, -.62, 1.95)), toes=None, hc=(0, -.34, 3.35), nose=(0, -1, -.04), up=(0, 0, 1), roll=0., feet=((-.36, -.22, .13), (.36, -.22, .13)), hip=(0, 0), sq=(1, 1, 1), low=0., bow=0., bk=1., wag=14., bend=None, **dog):   # arms: his two front paws
        d = self.d; h = A(hip[0], hip[1], 0); z = A(0, 0, -low); d.head(A(*hc)+h*.5+z, nose_to(nose, up, roll), sq=sq, **dict(dict(expr='neutral'), **dog)); a = d.hp((0, .30, -.35)); N = A(hc[0]*.7, hc[1]+.20, hc[2]-.62)+h*.5+z; d.body([a, N, A(0, -.06, 2.28)+h*.8+z, A(0, 0, 1.72)+h+z*.9, A(0, .03, 1.22)+h+z*.8, A(0, .02, .86)+h+z*.5], belly=(0, -1, 0), collar=0); d.legs([A(*p)+(z if i < 2 else 0) for i, p in enumerate(tuple(arms)+tuple(feet))], at=(.25, .93), toes=toes if toes is not None else [(-.3, -.5, -.6), (.3, -.5, -.6), (0, -1, 0), (0, -1, 0)], bend=bend); d.tail((.8, .25, .35), wag=wag*math.sin(t*9)); bowtie(d, k=bk, spin=bow); return self
def excuse_make(): return dict(I=Inner())
def excuse(G, t):   # 6. In dog language, that's "excuse me."
    a, b = at(6, 'language'), at(6, 'excuse'); g = ease(a-.20, a+.02, t)*(1-ease(at(6, "that's"), at(6, "that's")+.20, t)); e = snap(t, b-.06); q = A(-.66, -.62, 1.95); p = lerp(lerp(q, A(-.34, -.95, 2.30+.03*math.sin(t*26)), g), A(-.74, -.98, 2.72), min(1.1, e)); n = .07*ease(b-.05, b+.10, t)*(1+.5*math.sin((t-b)*7)); k = min(1, e)
    G['I'].pose(t, arms=(p, (.60, -.66, 1.85)), toes=[lerp(A(-.3, -.5, -.6), lerp(A(.6, -.3, .5), A(-.15, -.35, 1), k), max(g, k)), (.2, -.6, -.5), (0, -1, 0), (0, -1, 0)], bend=[A(-.20*max(g, k), 0, -.22*max(g, k)), None, None, None], nose=(.05, -1, -.02-n), roll=6*k, bow=10*math.sin(t*26)*g, expr='calm' if t > b-.05 else 'neutral', blink=wink(t, (.12, .16), (.36, .40), (b-.10, b-.03)), look=(0, 0), jaw=(2+19*loud(t))*(t > b-.03), fang=0, smile=1, ears=dict(lift=6+10*k)); camera((0, -8.6, 2.5), (0, 0, 2.35), 55); zoom(ease(b-.06, b+.16, t), 1.45, G['I'].d.hp((0, -.8, -.40)), (.5, .44))
def beg_make(): return dict(I=Inner('#FFA04A'))
def beg(G, t):   # 8. Please let go.
    a = at(8, 'please'); k = .02*math.sin(t*34); u = .5+.5*math.sin(t*11); z = 2.34+.07*u; G['I'].pose(t, arms=((-.15+k, -1.02, z), (.15+k, -1.02, z)), toes=[(.10, -.30, 1), (-.10, -.30, 1), (0, -1, 0), (0, -1, 0)], bend=[A(-.34, .05, -.26), A(.34, .05, -.26), None, None], low=.34, hc=(0, -.42, 3.38), nose=(0, -1, .10), roll=9*ease(a, a+.2, t), expr='sad', look=(0, .30), face=dict(pup=1.55, ring=[1.22]*2, up=[.10, .10]), jaw=2+17*loud(t), fang=0, smile=-1, ears=dict(back=.65, lift=-4)); camera((0, -8.6, 2.9), (0, 0, 2.15), 57); zoom(ease(at(8, 'let')-.05, at(8, 'go')+.05, t), 1.42, G['I'].d.hp((0, -.8, -.20)), (.5, .45))
def letgo_make(): return dict(I=Inner('#EE4B3A'))
def letgo(G, t):   # 10. LET GO!
    a, b = at(10, 'let'), at(10, 'go'); e = ease(a-.02, a+.07, t)*(.62+.38*ease(b-.04, b+.06, t))-.20*pulse(t, [b-.07], .05); s = .035*math.sin(t*88)*e; G['I'].pose(t, arms=((-.98+s, -.50, 1.72), (.98+s, -.50, 1.72)), toes=[(-.2, -.3, -1), (.2, -.3, -1), (0, -1, 0), (0, -1, 0)], hc=(s, -.34-.30*e, 3.35-.04*e), nose=(0, -1, .16*e), sq=(1+.03*e, 1, 1+.05*e), expr='rage', look=(0, 0), face=dict(ring=[1.15]*2, pup=.45, sweat=0), jaw=2+46*e, fang=.8, smile=-1, tongue=None, ears=dict(back=.35, lift=8+78*e+8*math.sin(t*60)*e), bow=14*math.sin(t*70)*e); camera((0, -8.6, 2.7), (0, 0, 2.75), key(t, (0, 62), (a+.3, 74))); zoom(ease(b-.05, b+.22, t), 1.9, G['I'].d.hp((0, -1.5, -.75)), (.5, .46))
# ---------------------------------------------------------------- he hangs: nearer, everything backwards, and what for
def growl0(G, t):   # 2. He didn't even growl.
    a, b = at(2, "didn't"), at(2, 'growl'); n = 15*math.sin((t-a)*21)*ease(a-.04, a+.03, t)*(1-ease(b-.12, b, t)); H = G['H']; H.pose(t, L=.98+.02*math.sin(t*9), sw=3*math.sin(t*3), yaw=-62+n, face=dict(turn=1, nod=-4, look=(0, -.95)), dog=dict(look=(-1.3, .2), blink=wink(t, (.06, .10), (b+.16, b+.30)), face=dict(lo=[0, 0], up=[.30]*2, eyex=.20))); camera((-.5, -9.2, 2.5), (0, -.9, 3.05), 78); zoom(ease(b-.05, b+.20, t), 1.55, H.d.hp((-.2, -.95, .25)), (.5, .44))
def over(G, t):   # 15. All that... over a hug?
    a, b = at(15, 'over'), at(15, 'hug'); H = G['H']; e = snap(t, a-.05); v = loud(t); sh = lambda s: dict(p=(s*(1.40+.28*min(1.1, e)), -.75, 2.75+.35*min(1.1, e)), hand='open', fwd=(s*.75, -.25, .55), palm=(0, -.55, .85), elbow=(s*.6, .5, -1)); T = [[x, z+.03*v*(1-abs(x)/.345)] for x, z in MOUTH_TOP]
    H.pose(t, L=.98+.03*v, sw=7*math.sin(t*3.4+.5), yaw=-62, arms=dict(l=sh(-1), r=sh(1)), face=dict(expr='huh', turn=-5, tilt=7*min(1, e), nod=-2, look=(-.25+.2*min(1, e), lerp(-.8, 0, ease(a-.1, a+.08, t))), face=dict(top=T, ring=[1.18, 1.05], up=[0, .20], pup=.62)), dog=dict(look=(-1.3, .2))); camera((3.4, -8.6, 2.7), (0, -.5, 3.40), 45); zoom(ease(b-.10, b+.16, t), 1.42, world_(headW(H.m), (0, -.9, -.1)), (.5, .36))

def hang_make(**k): room(**k); return dict(H=Hang())
def hide(*names): [show(bpy.data.objects[n], False) for n in names if n in bpy.data.objects]
def rewind_make(): room(clock=(1.75, 6.05)); return dict(H=Hang(), U=Hug(s=.50))
def rewind(G, t):   # 3. Rewind twenty seconds.   Everything goes backwards: the lip, the dog, the clock
    H, U = G['H'], G['U']; a, b, c = .16, .56, .84; u = ease(a, b, t); w = 2*math.pi/1.55; v = .9-t*1.5; hands_of(-31*ease(.10, 1.2, t))
    if t < b:
        sw = 15*math.cos(w*v)*(1-u); H.pose(t, L=.98-.93*u, sw=sw, yaw=-58-122*u, fw=.42-.1*u, face=dict(turn=sw*.2, nod=-3, look=(sw/21*.5, -.95)), bend=4*(1-u), twist=sw*.12)
    else:
        hide('flap', 'topline', 'palate')
        k = ease(b, c, t); h = hands(t); q = math.sin(t*7)*ease(c, c+.2, t); e = ease(c-.1, c+.1, t); U.pose(t, q=.10+.25*k, hc=lerp(A(0, -1.45, 3.42), A(0, -1.06, 3.60), k), nose=lerp(A(0, -.30, 1), A(0, -1, -.06), k), up=lerp(A(0, 1, .3), A(0, 0, 1), k), arms={sd: dict(p=lerp(h[sd]['p'], dict(l=A(.10, -1.45, 2.50), r=A(-.10, -1.51, 2.10))[sd], k), hand='relax' if k > .4 else 'open', fwd=lerp(A(*h[sd]['fwd']), dict(l=A(1, .42, -.10), r=A(-1, .42, .10))[sd], k), palm=lerp(A(*h[sd]['palm']), dict(l=A(.35, 1, 0), r=A(-.35, 1, 0))[sd], k), elbow=(-1 if sd == 'l' else 1, -.2, -.6), reach=1.2) for sd in 'lr'}, face=dict(expr='happy', nod=-9*k, tilt=3*q), lean=1.5*q, kick=9*q, dog=dict(expr='neutral', ears=dict(lift=8+40*(1-k)), face=dict(ring=[1.1]*2)))
    camera((0, -9.2, 2.4), (.10, -.4, 3.62), 42); zoom(ease(at(3, 'twenty')-.06, at(3, 'twenty')+.22, t), 1.22, A(.35, -.6, 4.25), (.5, .46))

def hang_make(**k): room(**k); return dict(H=Hang())
LIST = [('hook', 0., hook_make, hook), ('growl0', cut(2), hang_make, growl0), ('rewind', cut(3), rewind_make, rewind), ('squeeze', cut(4), hug_make, squeeze), ('blink', cut(5), hug_make, blink), ('excuse', cut(6), excuse_make, excuse), ('ears', cut(7), hug_make, ears), ('beg', cut(8), beg_make, beg), ('away', cut(9), hug_make, away), ('letgo', cut(10), letgo_make, letgo), ('kiss', cut(11), kiss_make, kiss), ('stiff', cut(12), hug_make, stiff), ('aww', cut(13), hug_make, aww), ('warning', cut(14), hug_make, warning), ('over', cut(15), lambda: hang_make(sofa=0.), over)]
TOTAL = 46.17
if __name__ == '__main__': run(LIST, TOTAL, day, here=HERE)
