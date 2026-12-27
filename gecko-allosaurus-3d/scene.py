# "Gecko → Allosaurus" in 3D (Blender). Same voice, words and times as gecko-allosaurus/ (2D).
#   python scene.py OUTDIR WxH samples t1,t2,…      one JPG per time: f_<ms>.jpg, plus a_<ms>.json with screen points for the kit's labels
#   python scene.py OUTDIR WxH samples plan:k/n     every frame of the video (30 per second in the opening, 15 in the rest), share k of n (open: only the opening, rest: only the rest, back: the rest from the end); skips the ones already done
#   python scene.py OUTDIR WxH samples hd:a:b       60 pictures per second at full quality: frames a to b-1 of the video (0 = second 0, -22 = the first of the loop); saved at 1080x1920
import sys, os, json, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'Mauricio-New-Plantels', 'blender3d'))
from lib3d import *
from bpy_extras.object_utils import world_to_camera_view
ALT = json.load(open(os.path.join(HERE, 'alt.json'))); A = lambda k: ALT[k]
OUT, SIZE, SPP, WHAT = sys.argv[1], [int(v) for v in sys.argv[2].split('x')], int(sys.argv[3]), sys.argv[4]
CH = .56; tC = A('this0'); LAND = .75; tR = A('it0')-.03; TOTAL = ALT['total']
FAST = [round(i/30, 4) for i in range(-11, int((tC+CH)*30)+1)]; SLOW = [round(i/15, 4) for i in range(math.ceil(A('p1')*15-.5), int(TOTAL*15)+1)]
if WHAT[:5] in ('plan:', 'open:', 'rest:', 'back:'): k, n = [int(v) for v in WHAT[5:].split('/')]; TS_ = [t for t in {'p': FAST+SLOW, 'o': FAST, 'r': SLOW, 'b': SLOW[::-1]}[WHAT[0]][k::n] if not os.path.exists('%s/f_%06d.jpg' % (OUT, round(t*1000)+1000))]
elif WHAT[:3] == 'hd:': a, b = [int(v) for v in WHAT[3:].split(':')]; TS_ = [t for t in (round(i/60, 4) for i in range(a, b)) if (t <= tC+CH+.04 or t >= A('p1')-.02) and not os.path.exists('%s/f_%06d.jpg' % (OUT, round(t*1000)+1000))]
else: TS_ = [float(v) for v in WHAT.split(',')]
if not TS_: print('nothing to do'); sys.exit()
os.makedirs(OUT, exist_ok=True); T0 = time.time(); S = init(*SIZE, SPP); HD = WHAT[:3] == 'hd:'
if HD: from PIL import Image; S.render.image_settings.quality = 98

# ---------------------------------------------------------------- animals
YEL = ('#FBF0D8', '#F9D98A', '#F6B93B', '#F0A62A', '#6B3B1A'); GRN = ('#E8F5DC', '#8FDDB4', '#3FBF8C', '#2FA97A', '#15694F'); BLU = ('#E4E2F0', '#6C86D6', '#2F62E0', '#1F4CCB', '#15307F'); BRN = ('#EAD9BE', '#B98A58', '#8F5B34', '#7A4A28', '#4A2A16')
shots = [('Open', -9), ('P1', A('p1')), ('Scale', A('a1')-.06), ('Grow', A('so1')), ('Giant', A('lab1')), ('Belly', A('but1')), ('Truck', A('its1')), ('Stand', A('so2')), ('Seesaw', A('lab2')), ('Half', A('thats')), ('Tiny', A('but2')), ('Steak', A('its2')), ('Blades', A('so3')), ('Tooth', A('and3')), ('Knives', A('lab3')), ('Weak', A('but3')), ('Axe', A('its3')), ('Jaw', A('so4')), ('Rex', A('than')-.05), ('Slam', A('and4')), ('Guil', A('lab4')), ('Hit', A('but4')), ('Real', A('and5')), ('Name', A('this5')-.04), ('Found', A('sci')), ('Hole', A('hole')-.12), ('Spike', A('and6')), ('Heal', A('the7')), ('Run', A('it8')-.04), ('Stare', A('so9'))]
name_at = lambda t: [n for n, s in shots if t >= s][-1]; json.dump(shots, open(os.path.join(HERE, 'cuts.json'), 'w')); NEED = {name_at(t) for t in TS_}; need = lambda *n: bool(NEED & set(n))
coll('cam'); L = bpy.data.lights.new('sun', 'SUN'); L.energy = math.pi; L.angle = .004; SUN = bpy.data.objects.new('sun', L); CUR[0].objects.link(SUN); SUN.rotation_euler = Euler((rad(50), rad(-24), rad(-16)))
cam = bpy.data.cameras.new('c'); cam.sensor_height = 36; cam.sensor_fit = 'VERTICAL'; cam.clip_end = 400; cam.clip_start = .03; CO = bpy.data.objects.new('c', cam); CUR[0].objects.link(CO); S.camera = CO; PUFF = Puffs()
coll('gecko'); gsk = Skin([YEL, GRN], 3.4, (.2, .2), (-1.9, 5.2, '#FBF3E2')); GK = Gecko('gecko', gsk)
coll('allo'); bsk, hsk = Skin([GRN, BLU]), Skin([GRN, BLU]); AL = Theropod('allo', bsk, hsk)
if need('Open', 'P1', 'Scale', 'Grow', 'Weak', 'Hit', 'Run'): coll('stego'); ST = Stego('stego')
if need('Rex'): coll('rex'); rsk = Skin([BRN]); RX = Theropod('rex', rsk, rsk, 'rex', None, .6)

# ---------------------------------------------------------------- places
def sky(cols, r=170): return ball('sky', (0, 0, 0), r, emis(cols), None, 0, 48, False)
if need('P1', 'Scale', 'Grow', 'Giant', 'Belly', 'Stand', 'Seesaw', 'Half', 'Tiny', 'Blades', 'Knives', 'Weak', 'Jaw', 'Slam', 'Guil', 'Hit', 'Real', 'Name', 'Run'):
    coll('jura'); plane('ground', -200, 200, -200, 200, 0, flat('#8CC63F', .5)); sky([(0, '#D8F1E6'), (45, '#7CC9E0'), (130, '#2F86C6')]); ball('halo', (-34, 126, 66), (15, .1, 15), emis('#CFECE2'), None, 0, 40, False); ball('sun', (-34, 125, 66), (9.5, .1, 9.5), emis('#FFF6D6'), None, 0, 40, False); CL = emis('#F6FCFF')
    for cx, cz, k in ((-70, 50, 1.7), (12, 74, 1.4), (44, 47, 1.8), (92, 66, 1.5), (-118, 70, 1.6), (-20, 40, 1.1)):
        for dx, dz, q in ((-5, 0, 2.6), (0, 1.2, 3.6), (5, 0, 2.8), (0, -.8, 2.4)): ball('c', (cx+dx*k, 128, cz+dz*k), (q*1.7*k, .2, q*k), CL, None, 0, 24, False)
    HL = flat('#6DBE7C', .5)
    for x, y, a, b in ((-50, 88, 40, 11), (8, 98, 48, 14), (66, 90, 42, 12), (118, 60, 36, 12), (-112, 68, 40, 12)): ball('hill', (x, y, -1), (a, 12, b), HL)
    for x, y, k in ((30, 112, 1.5), (92, 90, 1.2)): cyl('volc', (x, y, 0), (x, y, 26*k), 22*k, flat('#7F93B8', .5), 4*k, 40)
    GRN_, TRK = flat('#2E8B62', .5), flat('#7A4A2E', .5); random.seed(11); bt, bp = bmesh.new(), bmesh.new()
    for i in range(74):
        x, y, k = random.uniform(-42, 46), random.uniform(8, 44), random.uniform(.8, 1.5); k *= 1+y*.018; bmesh.ops.create_cone(bt, segments=10, radius1=.22*k, radius2=.18*k, depth=2*k, cap_ends=True, matrix=Matrix.Translation((x, y, k)))
        for j in range(4): bmesh.ops.create_cone(bp, segments=14, radius1=(1.55-.32*j)*k, radius2=.1*k, depth=1.7*k, cap_ends=True, matrix=Matrix.Translation((x, y, (2.2+j*1.05)*k)))
    frombm('trunks', bt, TRK, None, False); outline(frombm('pines', bp, GRN_, None, False), .06); B = Bits()
    for i in range(150):
        x, y = random.uniform(-26, 30), random.uniform(-7, 7)
        if abs(y) > 1.6 and not (abs(x) < 3.5 and -4 < y < 1.6): [B.cone((x+k*.09, y, 0), (k*.5, 0, 1), .05, random.uniform(.22, .4)) for k in (-1, 0, 1)]
    B.done('grass', GRN_, None, .008); CRACK = Bits()
if need('Open', 'Stare'):
    coll('room'); plane('floor', -70, 70, -60, 9, 0, flat('#C67B3E', .55)); STR = flat('#A8622E', .5); [plane('board', -40, 40, y, y+.05, .004, STR) for y in np.arange(-24, 9, 1.35)]; random.seed(3)
    for y in np.arange(-24, 9, 1.35): [plane('joint', x, x+.05, y, y+1.35, .005, STR) for x in np.arange(-26+random.uniform(0, 6), 26, 7.5)]
    wall('wall', -70, 70, 0, 70, 9, flat('#FFF1D2', .75)); [wall('stripe', x, x+1.0, 0, 70, 8.98, flat('#FBDDB0', .75)) for x in np.arange(-60, 60, 2.4)]; box('base', (0, 8.9, .35), (140, .2, .7), flat('#FFFFFF', .7), .06)
    box('wf', (3.6, 8.9, 9.2), (5.6, .3, 6.2), flat('#FFFFFF', .8), .1, None, .05); wall('glass', 1.15, 6.05, 6.45, 11.95, 8.7, emis([(6.4, '#D9F3FF'), (12, '#6EC3EE')])); ball('wh', (2.5, 8.68, 6.4), (1.3, .02, .75), emis('#77C66A')); ball('wh', (4.95, 8.67, 6.4), (1.05, .02, .6), emis('#5DB45E')); box('sill', (3.6, 8.6, 6.0), (6.4, .6, .75), flat('#FFFFFF', .8), .08, None, .05); [ball('wc', (3.4+a, 8.66, 10.4+b), (r*1.5, .02, r), emis('#FFFFFF')) for a, b, r in ((-.6, 0, .36), (0, .15, .5), (.65, 0, .4))]; box('m1', (3.6, 8.62, 9.2), (.22, .2, 5.6), flat('#FFFFFF', .8), .03); box('m2', (3.6, 8.62, 9.2), (5.1, .2, .22), flat('#FFFFFF', .8), .03)
    SF, SD = flat('#2FA8A0', .55), flat('#23857F', .55); box('sofa', (-7.4, 6.9, 1.4), (7.0, 2.6, 1.5), SF, .4, None, .05); box('back', (-7.4, 7.9, 2.9), (7.0, 1.1, 3.2), SD, .45, None, .05); [box('arm', (-7.4+q*3.5, 6.8, 1.9), (1.1, 2.8, 2.3), SF, .45, None, .05) for q in (-1, 1)]; box('cush', (-5.6, 6.4, 2.9), (1.7, .7, 1.6), flat('#FFC83A', .6), .3, None, .04, (-14, 8, 0))
    for r, h, c in ((5.6, .06, '#D8362E'), (5.05, .075, '#F8E3BE'), (4.75, .09, '#E5453A')): q = cyl('rug', (0, 0, 0), (0, 0, h), r, flat(c, .55), None, 72); q.scale = (1, .52, 1); q.location = (-.2, -2.9, h/2)
    FLC = empty('cracks'); bm = bmesh.new()
    for p in ([(0, 0), (-.9, .2), (-1.7, -.2), (-3, .1)], [(0, 0), (.9, -.3), (1.9, 0), (3.1, -.4)], [(0, 0), (-.4, -.7), (-1.3, -1.1)], [(0, 0), (.4, .7), (1.4, 1.0)], [(0, 0), (.6, -.9), (.3, -1.6)], [(0, 0), (-.7, .8), (-1.8, 1.1)]):
        for (a, b), (c, d) in zip(p, p[1:]): q = V((c-a, d-b, 0)); s_ = V((-q.y, q.x, 0)).normalized()*.055; bm.faces.new([bm.verts.new(V((x, y, .012))+w) for x, y, w in ((a, b, -s_), (c, d, -s_), (c, d, s_), (a, b, s_))])
    CK = frombm('crack', bm, emis('#5A2A12'), None, False)
    coll('shadow'); SHM = emis('#2A1B4A');
if need('Truck', 'Steak', 'Axe', 'Scale', 'Rex'):
    def studio(name, cols, ground): coll(name); plane('sg', -150, 150, -150, 150, 0, flat(ground, .55, False)); sky(cols, 150)
if need('Scale'):
    studio('scale', [(0, '#FFF1C9'), (60, '#FFC765'), (130, '#F59A3C')], '#F3B65A'); GO, GD = flat('#F2B632', .55), flat('#C98A1E', .55); box('foot', (0, 0, .25), (3.4, 2.2, .5), GD, .15, None, .04); cyl('post', (0, 0, .4), (0, 0, 6.6), .24, GO, .17, 28, None, .035); ball('knob', (0, 0, 6.75), .36, GO, None, .035); BEAM = empty('beam', (0, 0, 6.4)); box('bar', (0, 0, 0), (6.3, .34, .34), GO, .1, BEAM, .035); PANS = []
    for sg in (-1, 1):
        E = empty('pan', (sg*2.95, 0, 6.4)); PANS.append(E); q = cyl('dish', (0, 0, -3.95), (0, 0, -3.6), 1.2, GD, 2.15, 48, E, .04); [cyl('rope', (0, 0, 0), (2.0*math.cos(a), 2.0*math.sin(a), -3.6), .035, GD, None, 8, E) for a in (rad(35), rad(145), rad(270))]
    RH = empty('rhino'); rhino('rhino', RH)
if need('Truck'):
    studio('truck', [(0, '#FFE9B8'), (50, '#FFB65C'), (120, '#FF8A3C')], '#6C7386'); [plane('dash', x, x+2.2, -1.9, -1.55, .01, flat('#FFFFFF', .7)) for x in np.arange(-120, 120, 4.4)]; plane('walk', -150, 150, 4, 60, .02, flat('#8CC63F', .5)); TR = empty('truck'); RD = flat('#E8402F', .5); box('load', (-1.1, 0, 3.05), (5.2, 2.5, 3.0), RD, .14, TR, .05); [box('rib', (-3.2+i*1.05, -1.27, 3.05), (.16, .08, 2.5), flat('#C22F22', .5), .02, TR) for i in range(5)]; box('chass', (0, 0, 1.4), (7.6, 2.1, .4), flat('#3E4256', .5), .08, TR, .04); BL = flat('#2F7BE0', .5); box('cab', (2.75, 0, 2.35), (2.1, 2.4, 2.1), BL, .3, TR, .05); box('nose', (3.7, 0, 1.85), (1.0, 2.3, 1.1), BL, .25, TR, .04); box('win', (3.05, -1.2, 2.75), (1.1, .06, .75), flat('#CDEFFF', .8), .02, TR); box('win2', (3.79, 0, 2.8), (.08, 1.9, .75), flat('#CDEFFF', .8), .02, TR); ball('lamp', (4.2, -.75, 1.85), (.1, .22, .22), flat('#FFF3B0', .9), TR); SK_ = []
    for x in (-2.5, 2.6):
        for y in (-.95, .95):
            E = empty('skate', (x, y, 0), TR); SK_.append(E); box('boot', (0, 0, .78), (1.35, .6, .5), flat('#FF7FB0', .55), .18, E, .035); box('leg', (-.3, 0, 1.15), (.68, .56, .7), flat('#FF7FB0', .55), .18, E, .035); box('sole', (0, 0, .48), (1.45, .62, .14), flat('#FFFFFF', .6), .04, E, .025)
            [cyl('w', (dx, dy-.09, .2), (dx, dy+.09, .2), .2, flat('#35D06A', .6), None, 20, E, .02) for dx in (-.48, .48) for dy in (-.24, .24)]
if need('Steak'):
    studio('steak', [(0, '#FFE3C2'), (50, '#FFB98A'), (120, '#F07E5C')], '#C98350'); cyl('plate', (0, 0, 0), (0, 0, .3), 3.1, flat('#FFFFFF', .7), 3.9, 64, None, .05); cyl('dish', (0, 0, .3), (0, 0, .32), 3.2, flat('#DDE6F2', .7), None, 64); bm = bmesh.new(); chain(bm, spline([(-1.75, .1, .6, 1.0, 1.25, .36), (-.7, .35, .6, 1.4, 1.75, .4), (.5, .2, .6, 1.5, 1.8, .4), (1.5, -.25, .6, 1.15, 1.35, .38), (2.15, -.95, .58, .6, .7, .32)], 6), 2); q = fuse('fat', bm, .05, 6, flat('#F7D9B8', .6)); outline(q, .05); bm = bmesh.new(); chain(bm, spline([(-1.65, .1, .76, .82, 1.02, .34), (-.7, .32, .78, 1.2, 1.5, .38), (.5, .18, .78, 1.3, 1.56, .38), (1.45, -.25, .76, .95, 1.1, .36), (2.0, -.85, .74, .42, .5, .28)], 6), 2); fuse('meat', bm, .05, 6, flat('#A8432F', .5)); bm = bmesh.new(); chain(bm, [(-1.9, .55, 1.12, .2, .2, .12), (-.6, .62, 1.17, .16, .16, .12), (.9, .5, 1.17, .16, .16, .12), (1.7, .3, 1.1, .2, .2, .12)], 10); chain(bm, [(-.1, .6, 1.17, .16, .16, .12), (-.25, -.9, 1.13, .2, .2, .12)], 8); fuse('tbone', bm, .035, 4, flat('#FFF6E2', .75)); bm = bmesh.new()
    for x, y in ((-1.7, -.55), (-1.15, -.75), (.55, -.85), (1.1, -.8), (1.65, -.85)): chain(bm, [(x-.16, y-.38, 1.13, .08, .08, .06), (x+.16, y+.42, 1.17, .08, .08, .06)], 7)
    fuse('grill', bm, .03, 2, flat('#5A2018', .5)); WD = flat('#F0CE93', .6); PK = empty('pick'); cyl('p1', (0, 0, 0), (0, 0, 1.7), .035, WD, .1, 14, PK, .02); PK2 = empty('pick2'); cyl('p2', (0, 0, 0), (0, 0, 2.5), .1, WD, .085, 14, PK2, .02)
if need('Axe'):
    studio('axe', [(0, '#E3F6D4'), (50, '#9ED8A0'), (120, '#4FA878')], '#79B84C'); cyl('stump', (0, 0, 0), (0, 0, 1.7), 1.9, flat('#8A5A34', .5), 1.7, 40, None, .05); [cyl('ring', (0, 0, 1.7), (0, 0, 1.7+h), r, flat(c, .6), None, 48) for r, h, c in ((1.62, .02, '#E8BE86'), (1.15, .03, '#C99257'), (1.05, .04, '#E8BE86'), (.6, .05, '#C99257'), (.5, .06, '#E8BE86'))]; AX = empty('axe', (0, 0, 1.72)); bm = bmesh.new(); chain(bm, spline([(0, 0, .3, .13, .1, .16), (.05, 0, 1.6, .12, .09, .16), (-.02, 0, 3.0, .12, .09, .16), (.1, 0, 4.1, .16, .11, .2)], 5), 5); outline(fuse('handle', bm, .035, 4, flat('#D08A44', .55), AX), .03); bm = bmesh.new(); vs = []
    for y in (-1, 1): vs.append([bm.verts.new(p) for p in ((-.42, y*.2, .75), (.42, y*.2, .75), (.5, y*.16, .35), (.95, y*.02, -.12), (-.95, y*.02, -.12), (-.5, y*.16, .35))])
    bm.faces.new(vs[0]); bm.faces.new(vs[1][::-1]); [bm.faces.new((vs[0][i], vs[1][i], vs[1][(i+1) % 6], vs[0][(i+1) % 6])) for i in range(6)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); outline(frombm('blade', bm, flat('#B9C6D8', .6), AX, False), .035)
if need('Rex'): studio('versus', [(0, '#FFE1A8'), (40, '#FFB04A'), (110, '#F0702E')], '#D9803A')
if need('Found', 'Hole', 'Spike', 'Heal'):
    coll('dig'); plane('dg', -200, 200, -200, 200, 0, flat('#D98A4A', .55)); sky([(0, '#FCEBCB'), (40, '#BFE3E6'), (130, '#6FB7D6')]); MS = [flat(c, .55) for c in ('#C8723A', '#D9874A', '#B8622F')]; random.seed(5)
    for i, (x, y, w, h) in enumerate(((-34, 60, 30, 17), (24, 66, 34, 22), (62, 58, 26, 14), (-74, 66, 32, 20))): [box('mesa', (x, y, h*(q+.5)/3), (w*(1-.09*q), 14, h/3), MS[(i+q) % 3], .8) for q in range(3)]
    for i in range(16): x, y = random.uniform(-14, 14), random.uniform(3, 16); r = random.uniform(.2, .8); ball('rock', (x, y, r*.4), (r*1.3, r, r*.8), MS[i % 3], None, .04, 12)
    BN = empty('bone'); bc = flat('#F0E2BE', .6); bm = bmesh.new(); chain(bm, [(-1.5, 0, 0, .62, .62, .78), (-.6, 0, -.05, .7, .55, .58), (.6, 0, -.05, .7, .55, .58), (1.5, 0, 0, .62, .62, .78)], 5); chain(bm, spline([(.1, 0, .6, .75, .3, .5), (.45, 0, 1.5, .55, .22, .5), (.95, 0, 2.5, .42, .2, .4), (1.15, 0, 3.0, .45, .24, .28)], 4), 3); chain(bm, [(-.9, 0, .7, .3, .28, .3), (-1.7, 0, 1.15, .24, .22, .2)], 6); o = fuse('vert', bm, .045, 6, bc, None); ct = cyl('cut', (-.05, -3, .12), (-.05, 3, .12), .46, bc, None, 18); md = o.modifiers.new('b', 'BOOLEAN'); md.object = ct; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'
    m2 = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = m2; bpy.data.objects.remove(ct); m2.materials.clear(); m2.materials.append(bc); o.parent = BN; outline(o, .045); q = cyl('dark', (-.05, .3, .12), (-.05, .32, .12), .6, flat('#3A1D12', .5), None, 24, BN); random.seed(2)
    bm = bmesh.new(); [ell(bm, (-.05+.6*math.cos(a), -.5, .12+.6*math.sin(a)), (.17+.02*math.sin(a*5), .14, .17+.02*math.cos(a*4)), 2) for a in np.linspace(0, math.tau, 40, False)]; HR = empty('heal', (0, 0, 0), BN); outline(fuse('ring', bm, .03, 5, flat('#FFF9E6', .8), HR), .03); RR = empty('redring', (-.05, -.78, .12), BN); bpy.ops.mesh.primitive_torus_add(major_radius=1.02, minor_radius=.06, major_segments=64, minor_segments=10); tor = bpy.context.object; [c.objects.unlink(tor) for c in list(tor.users_collection)]; CUR[0].objects.link(tor); tor.data.materials.append(emis('#FF2A1E')); tor.parent = RR; tor.rotation_euler = (rad(90), 0, 0); tor.location = (0, 0, 0); tor.visible_shadow = False
    PKE = empty('thago'); bm = bmesh.new(); chain(bm, spline([(0, 0, 0, .06, .06, .1), (.12, 0, 1.2, .2, .2, .3), (.1, 0, 2.8, .33, .33, .4), (-.1, 0, 4.4, .42, .42, .5)], 6), 3); outline(fuse('spike', bm, .045, 6, flat('#E9D3A2', .6), PKE), .04)
    mp = [picture(os.path.join(HERE, f)) for f in ('mauricio.png', 'mauricio_wow.png')]; MAU = []
    for m in mp: me = bpy.data.meshes.new('mau'); me.from_pydata([(-3.4, 0, 0), (3.4, 0, 0), (3.4, 0, 6.8*1.25), (-3.4, 0, 6.8*1.25)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; MAU.append(obj('mau', me, m))
if need('Tooth'):
    coll('macro'); plane('mg', -50, 50, 3, 3.01, -50, flat(MOU)); wall('throat', -40, 40, -30, 30, 2.6, flat('#4A0A22', .6)); GUM = flat('#F0647E', .6); bm = bmesh.new(); chain(bm, spline([(-9, 0, 2.6, 1.1, .9, .75), (-3, 0, 2.45, 1.1, .9, .75), (3, 0, 2.5, 1.1, .9, .75), (9, 0, 2.6, 1.1, .9, .75)], 5), 3); outline(fuse('gum', bm, .09, 5, GUM), .05); box('lip', (0, .1, 5.6), (30, 2.0, 5.6), flat('#3FBF8C', .5), .5, None, .06); [ball('sp', (x, -.92, z), (r, .1, r*.8), flat('#15694F', .5)) for x, z, r in ((-3.6, 4.4, .45), (-1.9, 5.3, .6), (.4, 4.3, .35), (1.8, 5.4, .55), (3.9, 4.5, .5), (-.5, 6.2, .4))]
    def fang(name, par):   # a big blade-like tooth with a saw edge
        bm = bmesh.new(); n = 26
        rows = [[bm.verts.new(p) for p in ((-.62*w+c, 0, z), (-.1*w+c, -.34*w, z), (.62*w+c+(.05 if i % 2 else 0), 0, z), (-.1*w+c, .34*w, z))] for i in range(n+1) for u in (i/n,) for w, c, z in (((1-u**1.7)*.98+.02, -.95*u*u, -3.7*u),)]
        for a, b in zip(rows, rows[1:]): [bm.faces.new((a[j], a[(j+1) % 4], b[(j+1) % 4], b[j])) for j in range(4)]
        bm.faces.new(rows[0]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return outline(frombm(name, bm, flat(TOO, .62), par, False), .045)
    FG = []
    for i, x in enumerate((-4.6, -2.3, 0, 2.3, 4.6)): E = empty('fg', (x, -.15, 2.2)); fang('f', E); E.scale = (.95, .95, .9+.1*(i % 2)); FG.append(E)
    NEW = empty('new', (0, -.15, 2.2)); nt = fang('n', NEW)
if need('Slam'): coll('log'); LG_ = [empty('l1'), empty('l2')]; [(cyl('lg', (0, 0, 0), (q*2.0, 0, 0), .62, flat('#8A5A34', .5), None, 32, E, .05), cyl('le', (q*2.0, 0, 0), (q*2.03, 0, 0), .5, flat('#E8BE86', .6), None, 32, E), cyl('le2', (-q*.02, 0, 0), (0, 0, 0), .5, flat('#F2CF9C', .6), None, 32, E)) for q, E in ((-1, LG_[0]), (1, LG_[1]))]
if need('Seesaw'): coll('see'); SEE = empty('see'); PL = empty('plank', (0, 0, 0), SEE); box('pl', (0, 0, 0), (7.4, .7, .26), flat('#FFC22E', .65), .08, PL, .05); q = cyl('ful', (0, -.5, -.72), (0, .5, -.72), .72, flat('#FF6A2A', .6), None, 3, SEE, .05)
if need('Belly'): coll('drag'); RS = box('red', (0, -.55, .05), (4.2, 1.2, .05), emis('#FF3B2A'), 0); RS.visible_shadow = False
print('build %.1fs' % (time.time()-T0), sorted(NEED), flush=True)

# ---------------------------------------------------------------- moving things
cl = lambda v, a=0, b=1: max(a, min(b, v)); tin = lambda t, a, b: cl((t-a)/((b-a) or 1e-6)); ez = lambda u: (lambda q: q*q*(3-2*q))(cl(u)); out = lambda u: 1-(1-cl(u))**3; inn = lambda u: cl(u)**3; lerp = lambda a, b, u: a+(b-a)*u; bump = lambda t, a, d: math.sin(cl((t-a)/d)*math.pi)
back = lambda u: (lambda q: 1+2.7*(q-1)**3+1.7*(q-1)**2)(cl(u)); L3 = lambda a, b, u: tuple(lerp(x, y, u) for x, y in zip(a, b)); ANCH = {}
def view(tgt, d, az=0, el=6, lens=40, up=0, roll=0, shake=0, t=0):   # az: 0 = side view, + = towards its face; up: moves the subject down in the picture
    a, e = rad(az), rad(el); p = V(tgt)+V((math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)))*d; cam.lens = lens; cam.shift_y = up; R = (V(tgt)-p).to_track_quat('-Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(rad(roll), 4, 'Z')
    if shake: p += R.to_3x3() @ V((math.sin(t*97)*shake, math.cos(t*83)*shake, 0))
    CO.matrix_world = Matrix.Translation(p) @ R
def kick(t, *hits): return sum(k*math.exp(-9*(t-a)) for a, k in hits if 0 <= t-a < .7)
def full(t, root, bp={}, by={}, **k): bsk.mix(1); hsk.mix(1); bsk.glow(0); hsk.glow(0); AL.pose(t, root, bp, by, **k)
def roar(t, a, b, j0=6, j1=46): g = out((t-a)/.2)*(1-ez((t-b)/.3)); w = ez((t-a+.32)/.3)*(1-out((t-a)/.2)); return g, w, j0+(j1-j0)*g+2*g*math.sin(t*42)
pulse = lambda t, a, b: tin(t, a, a+.2)*(1-tin(t, b, b+.4))*(.62+.14*math.sin(t*10))

def open_(t, base=False):   # the living room: also the last frames of the video (base), so that the loop joins
    T_ = .32; u = 1 if t >= LAND else ((t+T_)**2-T_**2)/((LAND+T_)**2-T_**2) if t > -.3 else 0; z = 7.6*(1-u) if t >= 0 else 7.6+(-t)*13; tI = tR+.07; d = max(0, t-tI); tJ = A('stego0'); tB = tJ+.2; tF = tR-.36; vis = {'room', 'gecko'}; sx, sy, sk = -.2, 2.6, .74
    if not base and d < .55:
        vis.add('stego'); ST.pose(max(t, 0), place((sx+d*40, sy+.3, z+(12*d-13*d*d if d else 0)), sk, 0, (-16*(1-u) if t < LAND else -5*bump(t, LAND, .2))+d*210, 0, (0, 0, 2.4)), {8: 14*tin(t, 1.0, 1.3), 6: 4+8*bump(t, LAND, .25)}, {7: -10*tin(t, 1.0, 1.3)})
    CK.location = (sx, sy, 0); q = .001 if (t < LAND or base) else 1.25*out((t-LAND)/.07)*(1.35 if t > tI else 1); CK.scale = (q, q, 1)
    # gecko: looks up, jumps at the crash, crouches, leaps and bites the leg; the kick sends it back to the rug
    g0 = V((-.4, -2.9, .09)); hunt = ez(tin(t, .95, 1.2))*(1-tin(t, tJ-.04, tJ+.05)); lp = ez(tin(t, tJ-.04, tB)); bk = tin(t, tF, tR+.04); on = 0 if base else lp if t < tF else 1-bk; sc = .62; bite = tB < t < tF; tug = .5+.5*math.sin(t*19)
    B0 = Euler((0, rad(-17), rad(20))).to_matrix() @ V((3.45*sc, 0, 1.15*sc)); leg = V((.72, 1.62, 1.5))-B0; p = g0.lerp(leg, on); p.z += (1.1*bump(t, tJ-.04, .24)+(2.6*math.sin(bk*math.pi) if t >= tF else 0)+.55*bump(t, LAND, .28) if not base else 0); p.x -= .35*hunt
    if bite: p += V((-.12, -.12, 0))*tug
    ppt = 0 if base else -17*on+5*hunt-(360*bk if t >= tF else 0); jw = 3+(0 if base else 34*bump(t, tJ-.02, .26)+(13+7*math.sin(t*38) if bite else 0)+20*tin(t, LAND, LAND+.05)*(1-tin(t, 1.0, 1.15))); up_ = 0 if base else -26*tin(t, .1, .5)*(1-tin(t, LAND+.15, 1.0)); gsk.mix(0); gsk.glow(0)
    GK.pose(max(t, 0), place(p, sc, 20*on, ppt, 0, (0, 0, .9) if t >= tF else (0, 0, 0)), {7: up_*.6, 6: up_*.5, 5: 8*hunt, 4: -4*hunt}, {0: 0, 5: 5*math.sin(t*19)*bite, 4: -4*math.sin(t*19)*bite, 7: 0 if base else -8*hunt}, .8*bite, 1+1.2*hunt, jaw=jw, eye=1+.12*tin(t, LAND, LAND+.06)*(1-tin(t, 1.0, 1.2)) if not base else 1, wide=lerp(1.35, .8, max(hunt, on)) if not base else 1.35, look=(.3, .5 if t < LAND and not base else 0))
    ANCH['gecko'] = GK.rig.at(7, (.9, 0, .9)); ANCH['stego'] = V((3.4*sk+.2, sy, 3.4*sk))
    # the Allosaurus, already formed, rams it out of the room
    if t > tR-.05 and not base:
        vis.add('allo'); u = out(tin(t, tR-.05, tR+.38)); g = lerp(.5, 1.05, ez(tin(t, tC, tC+.26))); mv = 1-tin(t, tR+.2, tR+.42); jw = (58*g if t >= tC else 8+30*(1-ez(tin(t, tR+.25, tR+.5)))+4*math.sin(t*3)); yw = -34*ez(tin(t, tR+.35, tC+.05)); full(t, place((lerp(-13, -.9, u), 1.6, .1*abs(math.sin(t*20))*mv), .84, lerp(0, -20, ez(tin(t, tR+.3, tC))), 7*mv), {7: 8*mv, 8: 6*mv, 6: 0}, {8: yw*.35, 7: yw*.25}, legs=(t*20, mv) if mv else None, jaw=jw, pitch=(10*mv-(16*g if t >= tC else 0)), yaw=yw*.5)
    PUFF.set(t, [] if base else [(LAND, (sx, sy-1.2, 0), 5.4, .75), (LAND+.01, (sx, sy-1, 0), 3.4, .95), (tI, (-.4, 1.2, 0), 6, .85), (tI+.03, (1.5, 1.2, 1.4), 4, .7)], 9); show(vis | {'cam'})
    sh = 0 if base else .42*kick(t, (LAND, .55), (tI, .8)); wideV = ((-.1, 0, 3.0), 18.2, 7, 11, 40, .0)
    if t < tC or base:
        K = [(-9, *wideV[:5]), (LAND, (-.1, 0, 2.9), 17.6, 7, 11, 40), (.95, (-.1, 0, 2.9), 17.2, 7, 11, 40), (1.2, (.4, -1.6, 1.7), 11.4, 14, 9, 40), (tJ-.04, (.5, -1.4, 1.7), 11.2, 15, 9, 40), (tJ+.2, (.5, .9, 1.9), 11.4, -4, 8, 40), (tF, (.5, .9, 1.9), 10.2, -6, 8, 40), (tR-.02, (.1, 0, 2.9), 17, 10, 9, 40), (tR+.3, (.2, 0, 3.0), 17, 12, 7, 40), (tC, (.4, 0, 3.0), 16, 14, 6, 40)]
        if base: k0 = K[0]; view(*k0[1:]); return
        i = 1
        while i < len(K)-1 and t > K[i][0]: i += 1
        a, b = K[i-1], K[i]; u = ez(tin(t, a[0], b[0])) if a[0] > -5 else 0 if t < 0 else ez(t/LAND); view(L3(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u), lerp(a[4], b[4], u), 40, 0, 0, sh, t)
    else:   # "THIS": one single move, from the whole room straight into its mouth (the user's request)
        x = (t-tC)/CH; u = .35*x*x+.65*x**3*(4-3*x) if x < 1 else 1; H = AL.head.H; bpy.context.view_layer.update(); W = AL.rig.M @ H.matrix_local; J = W @ V((.35, 0, -.16)); F = (W.to_3x3() @ V((1, 0, 0))).normalized(); az = math.degrees(math.atan2(F.x, -F.y)); d0, d1 = 16, .55; d = math.exp(lerp(math.log(d0), math.log(d1), u)); k = (d-d1)/(d0-d1); w = ez(min(1, u*1.25)); view(J+(V((.4, 0, 3.0))-J)*k, d, lerp(14, az, w), lerp(6, -12, w), 40)

def grown(t):   # 0 → 1 in five jumps
    v = 0; ks = [0, .3, .52, .7, .86, 1]
    for i, w in enumerate(('grows', 'thirty', 'thousand', 'times', 'heavier')):
        if t >= A(w): v = lerp(ks[i], ks[i+1], min(1.08, back((t-A(w))/.26)))
    return v
def giant(t, x=0, y=0, sc=1, **k): GK.pose(t, place((x, y, 0), sc), **k)
def dino(t, root, stage, bp={}, by={}, **k):   # stage: teeth, crest, eye…
    d = dict(teeth=.32, crest=0, brow=0, eye=1.2, wide=1.7); d.update(stage); d.update(k); AL.pose(t, root, bp, by, **d)
def teeth(t):
    v = .32
    for a, b in (('grows3', .55), ('jagged', .8), ('blades', 1)):
        if t >= A(a): v = lerp({'grows3': .32, 'jagged': .55, 'blades': .8}[a], b, min(1.15, back((t-A(a))/.26)))
    return v
def spikes(v): AL.sp.o.hide_render = v < .02
JU = {'cam', 'jura'}

def shot(t):
    n = name_at(t); ANCH.clear(); PUFF.set(0, []); SUN.data.energy = math.pi; spikes(1 if n in ('Open', 'Rex', 'Slam', 'Guil', 'Hit', 'Real', 'Name', 'Run', 'Hole', 'Stare') or (n == 'Jaw' and t > A('wider')) else 0); bsk.mix(1); hsk.mix(1); bsk.glow(0); hsk.glow(0); gsk.glow(0); gsk.mix(0)
    if n == 'Open': open_(t); return
    if n == 'P1':   # a tiny gecko, and a foot like a tree trunk comes down beside it
        s = A('p1'); one = A('one')+.05; u = tin(t, one-.2, one); show(JU | {'gecko', 'stego'}); giant(t, -.35, -1.3, .1, jaw=3+18*tin(t, one, one+.05), bp={7: -14*tin(t, one, one+.1), 6: -8*tin(t, one, one+.1)}, eye=1+.15*tin(t, one, one+.05), wide=lerp(1.4, .7, tin(t, one, one+.1)), look=(.4, .5)); ST.pose(t, place((-1.15, .95, 2.6*(1-inn(u))), 1, 0), {8: 26, 7: 12, 6: 6}, {8: -22, 7: -12}); PUFF.set(t, [(one, (.4, .3, 0), 1.6, .24)], 14); view((-.1, -.9, .72+.3*ez((t-s)/.7)), lerp(2.75, 3.3, ez((t-s)/.7)), 26, 1.5, 30, .06, 0, .05*kick(t, (one, 1)), t); return
    if n == 'Scale':
        a, b = A('stego1')+.12, A('rhino')+.1; tl = 11*back((t-a)/.45)*(t > a)-11*(min(1.12, back((t-b)/.5)) if t > b else 0)+(1.4*math.sin(t*3) if t > a else 0); show({'cam', 'scale', 'stego'}); BEAM.rotation_euler = (0, rad(-tl), 0); P = []
        for E, sg in zip(PANS, (-1, 1)): p = V((sg*2.95*math.cos(rad(tl)), 0, 6.4+sg*2.95*math.sin(rad(tl)))); E.location = p; P.append(p+V((0, 0, -3.58)))
        fs = 14*(1-inn(tin(t, a-.34, a))); fr = 24*(1-inn(tin(t, b-.3, b))); ST.pose(t, place(P[0]+V((.1, 0, fs)), .38, 0)); RH.matrix_world = place(P[1]+V((-.1, 0, fr)), .5, 180); PUFF.set(t, [(a, P[0], 1.7, .28), (b, P[1], 1.7, .28)], 12); ANCH['mid'] = V((0, 0, 7.9)); ANCH['pan2'] = P[1]+V((0, 0, 1.6)); view((0, 0, 4.2), 23-1.7*ez((t-A('a1'))/2.2), -10+16*ez((t-A('a1'))/2.2), 5, 40, .02, 0, .14*kick(t, (a, .6), (b, .9)), t); return
    if n == 'Grow':   # among the trees, next to a Stegosaurus; the camera has to back off
        g = grown(t); sc = .13*(1/.13)**g; gsk.glow(.75*pulse(t, A('so1')+.2, A('lab1')+.3)*(g > 0)); show(JU | {'gecko', 'stego'}); giant(t, -.6*g, 0, sc, jaw=3+16*abs(math.sin(g*9))*(g < 1), bp={7: -6*g}, look=(.2, .2)); ST.pose(t, place((3.2, 6.5, 0), 1.0, 180), {8: 6}); c_ = ez(grown(t-.2)) if t-.2 < A('grows') else grown(t-.2); d = max(1.9, 1.9*(21.0/1.9)**min(1, max(c_, 0))); view((.3*(1-c_)-.5*c_, 0, .13+2.3*c_+.6*(g-c_)), d, 30-8*c_, 5, 40, .0, 0, .03*d*kick(t, *[(A(w), .25) for w in ('thirty', 'thousand', 'times', 'heavier')]), t); PUFF.set(t, [(A(w), (0, -.4, 0), 2.2*k, .35*k) for w, k in (('thousand', .5), ('times', .8), ('heavier', 1.3))], 12); ANCH['g'] = V((0, 0, 3*sc)); return
    if n == 'Giant':
        g, w, j = roar(t, A('giant'), A('mode')+.2, 4, 40); m = ez(tin(t, A('lab1'), A('lab1')+.5)); gsk.mix(m); gsk.glow(.7*(1-tin(t, A('lab1')+.25, A('lab1')+.6))); show(JU | {'gecko'}); giant(t, 0, 0, 1, jaw=j, bp={7: 6*w-10*g, 6: 4*w-10*g, 5: -5*g}, by={7: -10, 6: -6}, look=(-.2, 0)); view((1.2, 0, 1.55), 11.5-1.6*ez((t-A('lab1'))/1.3), 46+8*ez((t-A('lab1'))/1.4), 3, 40, .02, 0, .1*kick(t, (A('giant'), .9)), t); PUFF.set(t, [(A('giant'), (0, 0, 0), 4, .5)], 12); return
    if n == 'Belly':   # drags itself along: the belly leaves a red, glowing groove
        gsk.mix(1); x = (t-A('but1'))*1.7; show(JU | {'gecko', 'drag'}); giant(t, x, 0, 1, walk=1, jaw=10, bp={5: 3, 7: 4+3*math.sin(t*12)}, look=(0, -.6), blink=.35); GK.rig.root.matrix_world = place((x, 0, -.16+.05*math.sin(t*13)), 1, 3*math.sin(t*13)); r = tin(t, A('belly'), A('belly')+.15); RS.scale = (max(.001, r), 1, 1); RS.location = (x-.2, -.62, .05); k = int((t-A('belly'))/.16); PUFF.set(t, [(A('belly')+i*.16, (1.7*(A('belly')+i*.16-A('but1'))-1.8, -.9, 0), 1.0, .32) for i in range(max(0, k-3), k+1)], 7) if t > A('belly') else None; view((x+.35, 0, 1.0), lerp(17, 13.2, ez((t-A('belly')+.15)/.35)), 14, lerp(6, 2.5, ez((t-A('belly')+.15)/.35)), 40, .05, 0, .02*(t > A('drags')), t); return
    if n == 'Truck':
        s = A('its1'); u = (t-s); x = -9*(1-out(u/.55))+.5*u; wob = 5*math.sin(t*9)*tin(t, A('roller')-.1, A('roller')+.2); show({'cam', 'truck'}); TR.matrix_world = place((x+.35*math.sin(t*5), .2*math.sin(t*7), .05*abs(math.sin(t*14))), 1, 3*math.sin(t*4.4), .5*wob, wob, (0, 0, 0)); [setattr(E, 'rotation_euler', (0, 0, rad(16*math.sin(t*9+i*1.7)*tin(t, A('roller')-.1, A('skates'))))) for i, E in enumerate(SK_)]; z = ez(tin(t, A('roller')-.12, A('roller')+.25)); view(L3((.3, 0, 2.5), (1.6, 0, 1.5), z), lerp(19.5, 12, z), lerp(26, 36, u/1.6), lerp(5, 3, z), 40, .02, 0, .03*z, t); PUFF.set(t, [(A('roller')+i*.2, (x-2.6, -1, 0), .9, .22) for i in range(6)], 5); return
    if n in ('Stand', 'Seesaw', 'Half'):   # up on two legs, the tail grows as a counterweight, then the body turns blue
        sw = A('two')+.1; hs = 0; tl = lerp(.42, 1, min(1.12, back((t-A('tail')+.22)/.4))) if t > A('tail')-.22 else .42; m = ez(tin(t, A('lab2'), A('lab2')+.5)); glow = .7*pulse(t, A('so2'), A('lab2')+.15)
        if t < sw: gsk.mix(1); gsk.glow(glow); u = ez(tin(t, A('stands'), sw)); show(JU | {'gecko'}); GK.pose(t, place((0, 0, .5*u), 1, 0, -40*u, 0, (-1.2, 0, .3)), {7: 22*u, 6: 12*u}, jaw=6, look=(0, -.4)); PUFF.set(t, [(A('stands'), (-1, 0, 0), 2.4, .4)], 12); view((0, 0, 1.6+1.0*u), 14.5, 22, 5, 40, .03); return
        r = back((t-sw)/.4); bal = 0; pit = {}
        if n == 'Stand': bal = 9*math.sin((t-A('balance'))*5.2)*tin(t, A('balance')-.1, A('balance')+.1); lean = lerp(-38, 0, min(1.1, r)); z0 = -.9*(1-min(1, r))
        else: lean = 0; z0 = 0; bal = (9 if n == 'Seesaw' else 2)*math.sin((t-A('lab2'))*4.6+.6)
        bsk.mix(m); hsk.mix(0); bsk.glow(glow*(1-m)); show(JU | {'allo'} | ({'see'} if n == 'Seesaw' and t > A('lab2')+.12 else set())); dino(t, place((0, 0, z0), 1, 0, lean+bal, 0, (.2, 0, 2.9)), {}, {8: -bal*.6, 7: -bal*.4}, jaw=6+8*bump(t, sw, .5), tail=tl, look=(0, -.3 if n == 'Stand' else 0))
        PUFF.set(t, [(sw, (0, 0, 0), 3.4, .6), (A('legs')+.2, (0, -.4, 0), 2.6, .35)], 14)
        if n == 'Stand': z = ez(tin(t, A('giant2')-.1, A('tail')+.1))*(1-ez(tin(t, A('balance')-.05, A('balance')+.35))); g2 = ez(tin(t, A('giant2')-.15, A('tail'))); view(L3((lerp(1.5, .1, g2), 0, 3.0), (-1.5, 0, 3.1), z), lerp(lerp(17.5, 22, g2), 17, z), lerp(34, -38, z), 5, 40, .02, 0, .12*kick(t, (sw, .5), (A('legs')+.2, .5)), t)
        elif n == 'Seesaw': SEE.matrix_world = Matrix.Translation((.2, -.2, 6.7+.4*(1-back((t-A('lab2')-.12)/.3)))) @ Matrix.Scale(max(.001, back((t-A('lab2')-.12)/.3)), 4); PL.rotation_euler = (0, rad(bal*1.5), 0); view((-.1, 0, 4.0), 22.5, 26, 4, 40, .0)
        else: u = ez((t-A('thats'))/1.2); view((-.1, 0, 3.4), 20.5, 26+30*u, 6, 40, .03)
        return
    if n == 'Tiny': u = ez((t-A('but2'))/.9); hsk.mix(0); show(JU | {'allo'}); j = 28+8*math.sin(t*3); dino(t, place(), {}, {8: 4}, {8: -8}, jaw=4+j*tin(t, A('teeth')-.25, A('teeth')), look=(.2, 0)); view(L3((3.7, 0, 4.2), (4.1, 0, 4.25), u), lerp(8.4, 6.4, u), 30, 0, 40, .03); bpy.context.view_layer.update(); ANCH['mouth'] = AL.rig.M @ AL.head.H.matrix_local @ V((1.15, -.3, -.3)); return
    if n == 'Steak':
        sn = A('toothpick')+.18; w = math.sin(t*15)*(t < sn)*tin(t, A('cutting')-.05, A('cutting')+.15); inU = back((t-A('its2')-.05)/.35); show({'cam', 'steak'}); b = (.75+.4*w, -.2, 1.1+2.4*(1-inU)); PK.matrix_world = place(b, 1.15, 0, 24+4*w); T2 = PK.matrix_world @ V((0, 0, 1.68)); d = max(0, t-sn); PK2.matrix_world = Matrix.Translation(T2+V((2.6*d, -.6*d, 4.6*d-9*d*d))) @ Euler((0, rad(24+4*w+(560*d)), 0)).to_matrix().to_4x4() @ Matrix.Scale(1.15, 4); view((.1, 0, .8), 14.2-1.7*ez((t-A('its2'))/1.6), -16+20*ez((t-A('its2'))/1.7), 40, 40, .02, 0, .1*kick(t, (sn, .5)), t); ANCH['snap'] = T2; return
    if n == 'Blades': v = teeth(t); u = ez((t-A('so3'))/1.4); hsk.mix(0); hsk.glow(.55*pulse(t, A('so3')+.05, A('and3')+.3)); show(JU | {'allo'}); dino(t, place(), {}, {8: 4}, {8: -8}, jaw=34+5*math.sin(t*4), teeth=v, eye=1.12, wide=lerp(1.7, 1.2, u), look=(.2, 0)); view(L3((4.0, 0, 4.2), (4.3, 0, 4.25), u), lerp(7.0, 5.6, u), lerp(24, 44, u), 0, 40, .03, 0, .05*kick(t, *[(A(w), .35) for w in ('grows3', 'jagged', 'blades')]), t); return
    if n == 'Tooth':
        b, g0, g1 = A('broken'), A('grow3')-.04, A('back3')+.16; d = max(0, t-b); show({'cam', 'macro'}); E = FG[2]; E.location = (-1.2*d, -.15-1.0*d, 2.2-1.2*d-16*d*d); E.rotation_euler = (rad(60*d), rad(-190*d), 0); q = max(.001, back((t-g0)/(g1-g0))) if t > g0 else .001; NEW.scale = (.95*min(1, q*1.3), .95*min(1, q*1.3), .95*q); nt.active_material = nt.data.materials[0]; view((0, 0, 1.0), 13.4-1.2*ez((t-A('and3'))/1.4), -14+20*ez((t-A('and3'))/1.4), 0, 40, .0, 0, .16*kick(t, (b, .7)), t); ANCH['tooth'] = V((0, 0, .4)); return
    if n == 'Knives': g, w, j = roar(t, A('steakK'), A('knives')+.2, 8, 48); m = ez(tin(t, A('lab3'), A('lab3')+.5)); hsk.mix(m); hsk.glow(.6*(1-m)); sn = A('knives')+.36; j = j if t < sn-.07 else 2; show(JU | {'allo'}); dino(t, place(), {}, {8: 6*w-9*g, 7: 5*w-7*g}, {8: -14}, jaw=j, pitch=5*w-10*g+8*tin(t, sn-.07, sn), yaw=-14, teeth=1, eye=1.05, brow=out((t-A('steakK')+.1)/.15), wide=1); u = ez((t-A('lab3'))/1.3); view((3.5, -.3, 4.25), lerp(9.8, 8.6, u), lerp(38, 56, u), 0, 40, .03, 0, .09*kick(t, (A('steakK'), .6), (sn, .8)), t); return
    if n == 'Weak': tb = A('bite'); ch = 13+13*abs(math.sin((t-tb)*12)) if t > tb-.06 else 44; show(JU | {'allo', 'stego'}); u = ez(tin(t, tb-.3, tb)); dino(t, place((-3.6+.9*u, -.1, 0), 1, 0, 10*u, 0, (.2, 0, 2.9)), dict(teeth=1, eye=1, brow=1, wide=1), {6: 6*u, 7: 14*u, 8: 14*u}, jaw=ch, pitch=2+5*math.sin((t-tb)*12)*(t > tb)); ST.pose(t, place((4.0, .75, 0), 1.0, 0), {8: 8*math.sin(t*2), 7: -10}, {8: 26*ez(tin(t, tb+.2, A('weak'))), 7: 20*ez(tin(t, tb+.2, A('weak'))), 6: 10}); view(L3((.5, 0, 2.7), (1.3, 0, 2.8), u), lerp(20.5, 17, u), 12, 6, 40, .04); return
    if n == 'Axe': sg = A('swing'); show({'cam', 'axe'}); w = 1.5*math.sin((t-sg)*30)*(t > sg)*math.exp(-6*max(0, t-sg)); AX.rotation_euler = (0, rad(9+w), 0); z = back((t-A('its3')-.02)/.3); AX.location = (0, 0, 1.78+2.5*(1-z)); view((0, 0, 2.7), 13.8-1.4*ez((t-A('its3'))/1.5), -20+34*ez((t-A('its3'))/1.6), 7, 40, .02); return
    if n == 'Jaw': o1, o2 = back((t-A('open'))/.24)*(t > A('open')), back((t-A('wider'))/.26)*(t > A('wider')); cr = o2; j = 6+24*o1+34*o2; hsk.glow(.6*pulse(t, A('so4'), A('than')-.2)*(o1 < 1 or 1)); show(JU | {'allo'}); dino(t, place(), dict(teeth=1, eye=1, brow=1, wide=1), {8: -3-5*o2, 7: -4*o2}, {8: -8}, jaw=j, crest=cr, pitch=-4-13*o2, yaw=-6); u = ez((t-A('so4'))/1.2); view(L3((3.6, 0, 4.25), (3.7, 0, 4.35), u), lerp(9.0, 9.6, u), lerp(24, 40, u), 0, 40, .03, 0, .1*kick(t, (A('open'), .4), (A('wider')+.05, .8)), t); ANCH['jaw'] = AL.rig.at(9, (1.9, 0, 0)); return
    if n == 'Rex':   # face to face: the Allosaurus opens wider
        a = A('than')-.05; g = back((t-a-.02)/.28); r = back((t-A('tee')+.05)/.3)*(t > A('tee')-.05); show({'cam', 'versus', 'allo', 'rex'}); full(t, place((-5.15+.5*g, 0, 0)), {8: -4, 7: -4}, {8: -6}, sway=.4, jaw=10+54*g+1.5*math.sin(t*40), pitch=-20*g+2, yaw=-8); RX.pose(t, place((4.75-.4*g, .1, .1), .98, 180), {8: 4, 7: 2}, {8: 6}, sway=.4, jaw=6+30*r+1.2*math.sin(t*37), pitch=-9*r+2, yaw=8, teeth=1, crest=0); ANCH['al'] = V((-1.9, 0, 6.6)); ANCH['rx'] = V((2.0, 0, 6.5)); view((-.1, 0, 4.2), 13.6-.6*ez((t-a)/.9), -3+6*ez((t-a)/.9), 0, 40, .0, 0, .08*kick(t, (a+.1, .5), (A('tee'), .5)), t); return
    if n == 'Slam':
        dn = A('down')+.02; sl = A('slams'); up = ez(tin(t, A('and4'), sl))*(1-inn(tin(t, sl+.05, dn))); dw = inn(tin(t, sl+.05, dn)); d = max(0, t-dn); rb = bump(t, dn+.02, .5); show(JU | {'allo', 'log'}); full(t, place((0, 0, -.05*dw), 1, 0, -20*up+34*dw-3*rb, 0, (.2, 0, 2.75)), {6: -5*up+8*dw, 7: -8*up+13*dw, 8: -9*up+14*dw}, sway=.6, jaw=20+34*up+8*dw*(d == 0), pitch=-16*up+8*dw)
        for q, E in zip((-1, 1), LG_): E.matrix_world = Matrix.Translation((4.75+q*(7.5*d-7*d*d), .15, .62+max(0, 3.2*d-9*d*d))) @ Euler((0, rad(q*(-30*min(1, d*9)+26*ez(tin(d, .2, .45)))), 0)).to_matrix().to_4x4()
        PUFF.set(t, [(dn, (4.6, -.3, 0), 3.2, .6), (dn+.02, (4.6, -.3, .4), 2.2, .5)], 14); ANCH['log'] = V((4.7, 0, 3.4)); ANCH['hit'] = V((4.6, -.4, .8)); view(L3((1.9, 0, 3.4), (2.6, 0, 2.6), dw), lerp(18.5, 17.2, dw), 15, 5, 40, .03, 0, .4*kick(t, (dn, 1)), t); return
    if n == 'Guil':
        a = A('guillotine'); s = A('lab4'); g = out((t-a+.02)/.18); w = ez((t-s-.1)/.25)*(1-g); sn = a+.56; c_ = tin(t, sn-.06, sn); show(JU | {'allo'}); full(t, place((0, 0, .03*math.sin(t*3)), 1), {7: 6*w-7*g+8*c_, 8: 8*w-9*g+8*c_}, {8: -14}, jaw=(5+58*g+2.5*g*math.sin(t*40))*(1-.97*c_), pitch=6*w-16*g+14*c_, yaw=-16); u = ez((t-s)/1.3); view((3.45, -.35, 4.15), lerp(8.4, 7.2, u), lerp(48, 40, u), -3, 42, .02, 0, .12*kick(t, (a, .6), (sn, 1)), t); return
    if n == 'Hit':   # the tail with the spikes swings round
        h = A('back4')+.04; ww = ez(tin(t, A('stego4'), A('hits')))*(1-tin(t, h-.2, h)); sw = inn(tin(t, h-.22, h)); d = max(0, t-h); rc = out(d/.35); yT = -20*ww+30*sw-16*ez(d/.5); show(JU | {'allo', 'stego'}); ST.pose(t, place((-4.7, 0, 0), 1, 180+10*ww-14*sw), {3: -5*sw, 2: -6*sw, 1: -8*sw, 8: 4}, {3: yT, 2: yT, 1: yT}, sway=.4); full(t, place((5.6+1.5*rc-.9*tin(t, A('but4'), h-.2)*(1-rc), .1, .5*bump(t, h, .3)), 1, 180, -17*rc, 0, (.2, 0, 2.9)), {7: 8*(1-rc)-8*rc, 8: 8*(1-rc)-8*rc}, sway=.7, jaw=14+42*rc, pitch=-14*rc, brow=1-.0*rc); PUFF.set(t, [(h, (1.4, -.6, 1.6), 2.4, .5)], 14); ANCH['hit'] = V((1.2, -.6, 1.4)); view(L3((.4, 0, 2.7), (1.4, 0, 2.9), rc), lerp(23.5, 21, tin(t, A('but4'), h)), -8+10*tin(t, A('but4'), h), 6, 40, .03, 0, .34*kick(t, (h, 1)), t); return
    if n == 'Real': a = A('and5'); b = A('this5')-.04; u = ez((t-a)/.55); v = (t-a)/(b-a); full(t, place((0, 0, .03*math.sin(t*3)), 1), {7: 7, 8: 9}, {8: -7*u}, jaw=3+2*math.sin(t*3), pitch=9-3*u, yaw=-4-9*u, blink=bump(t, A('that5')+.05, .2)); show(JU | {'allo'}); view(L3((3.75, -.2, 3.95), (3.75, -.25, 4.0), v), lerp(6.9, 5.2, ez(v)), 24, -3, 42, .05, 0, .06*kick(t, (A('really'), .6)), t); return
    if n == 'Name': a = A('allo'); g, w, j = roar(t, a, a+.75); s = A('this5'); full(t, place((0, 0, .03*math.sin(t*3)), 1), {6: -4*g+3*w, 7: 7*w-10*g, 8: 8*w-10*g}, {8: -10}, jaw=j, pitch=5*w-12*g, yaw=-10); show(JU | {'allo'}); an = 26+20*ez((t-s)/1.4); view((.8, 0, 2.9), 17.5, an, 4, 40, .05, 0, .1*kick(t, (a, .8)), t); return
    if n in ('Found', 'Hole', 'Spike', 'Heal'):
        f = A('found'); show({'cam', 'dig'} | ({'allo'} if n == 'Hole' and t > A('tail6')-.05 else set())); bone = lambda p, s=1, yaw=0, r=0: setattr(BN, 'matrix_world', Matrix.Translation(p) @ Euler((0, rad(r), rad(yaw))).to_matrix().to_4x4() @ Matrix.Scale(s, 4)); RR.scale = (.001,)*3; HR.scale = (.001,)*3; PKE.matrix_world = place((0, 0, -60)); [setattr(m, 'location', (0, 0, -90)) for m in MAU]
        if n == 'Found': m = MAU[1 if t > f else 0]; b_ = bump(t, f, .25); m.location = (0, 0, -.2+.25*b_); u = back((t-f+.15)/.3)*(t > f-.15); bone((.3, -1.2, -2.5+4.3*u), .85, 8*math.sin(t*2), -5+2*math.sin(t*3)); view((0, 0, 4.3), 15.4-1.5*ez((t-A('sci'))/.9), -3, 0, 40, .03); return
        if n == 'Hole': r = back((t-A('hole'))/.25)*(t > A('hole')); z = ez(tin(t, A('tail6')-.15, A('tail6')+.15)); bone((0, 0, 3.0+.35*z), 1-.12*z, -4+4*math.sin(t*1.6), 2); RR.scale = (max(.001, r*(1+.05*math.sin(t*9))),)*3
        if n == 'Hole':
            if t > A('tail6')-.05: full(t, place((.4, -1.6, .02), .34*min(1.05, max(.01, back((t-A('tail6')+.05)/.25)))), jaw=8); ANCH['tail'] = AL.rig.at(2)
            view((.1, 0, 3.4-.75*z), lerp(10.6, 13, z), lerp(-6, 4, z), 2, 40, .0); return
        if n == 'Spike': fi = A('fits')+.08; u = lerp(.0, .42, ez(tin(t, A('stego6')-.15, A('spike')+.1))); k = inn(tin(t, A('fits')-.12, fi)); bone((0, 0, 3.0), 1, 0, 0); q = lerp(lerp(6.5, 1.9, u/.42), 0, k); D = V((.62, -.68, .38)).normalized(); tip = V((-.05, -.15, 3.12))+D*q; PKE.matrix_world = Matrix.Translation(tip) @ V((0, 0, 1)).rotation_difference(D).to_matrix().to_4x4() @ Matrix.Scale(1.0, 4); ANCH['fit'] = V((1.1, 0, 5.6)); PUFF.set(t, [(fi, (-.1, -.8, 3.0), 1.4, .22)], 12); view((.45, 0, 3.5), lerp(12.6, 11.4, ez((t-A('and6'))/1.4)), 10, 4, 40, .0, 0, .14*kick(t, (fi, .8)), t); return
        r = back((t-A('healing')+.1)/.45)*(t > A('healing')-.1); bone((0, 0, 3.0), 1, -5+3*math.sin(t*1.5), 0); q = max(.001, .6+.4*r) if r else .001; HR.scale = (q, 1, q); HR.location = ((1-q)*-.05, 0, (1-q)*.12); ANCH['hole'] = V((-.05, 0, 3.12)); view((-.05, 0, 3.35), lerp(9.0, 7.2, ez((t-A('the7'))/1.0)), -8+8*ez((t-A('the7'))/1.1), 2, 40, .0); return
    if n == 'Run':
        s = A('it8')-.04; x = (t-s)*9.5; show(JU | {'allo', 'stego'}); full(t, place((x, 0, .16*abs(math.sin(t*15))), 1, 0, 8, 0, (.2, 0, 2.9)), {7: 6, 8: 6}, {0: 6*math.sin(t*15)}, legs=(t*15, 1), jaw=26+8*math.sin(t*15), pitch=-6, look=(-.6, .2)); ST.pose(t, place((-6.4, 1.6, 0), .95, 0), {8: -8}, {}); k = int((t-s)/.1); PUFF.set(t, [(s+i*.1, (9.5*i*.1-1.2, -.2, 0), 1.6, .45) for i in range(max(0, k-5), k+1)], 5); view((x*.94+1.3, 0, 2.9), 19.5, 26, 4, 40, .03, 0, .05, t); ANCH['tail'] = AL.rig.at(2); return
    # Stare: it looks at you; its shadow is an Allosaurus. Then the first frame again (loop)
    rm = A('remember')-.1
    if t >= rm: open_(0, True); k = ez(tin(t, rm, TOTAL-.12)); a = (L3((-.2, -2.2, 1.0), (-.1, 0, 3.0), k), lerp(9.0, 18.2, k), lerp(20, 7, k), lerp(8, 11, k)); view(*a, 40); return
    st, lk = A('stares'), A('like')-.12; dk = ez(tin(t, lk, lk+.25)); show({'cam', 'room', 'gecko'} | ({'allo'} if t > lk else set())); CK.scale = (.001, .001, 1); SUN.data.energy = lerp(math.pi, .9, dk); u = ez((t-A('so9'))/.9); z = out(tin(t, st-.05, st+.2)); gsk.mix(0); q = tin(t, st, st+.08); GK.pose(t, place((-.95, -2.9, .09), .62, -26), {7: -3-2*z, 6: -5*z, 5: -5*z}, {7: -5-7*z, 6: -6*z, 5: -4*z}, sway=.8*(1-z), jaw=2, eye=1+.18*q, wide=lerp(1.6, .6, q), blink=bump(t, A('next')+.05, .2), roll=7*math.sin(t*2.2)*(1-z), look=(0, 0))
    if t > lk:   # the "shadow": a flat, dark Allosaurus against the wall
        g = ez(tin(t, A('that9')-.05, A('that9')+.25)); j = 6+44*g; sh = Matrix.Translation((-3.6, 7.95, -.5)) @ Matrix.Diagonal((1.5, .02, 1.5, 1)); full(t, sh, {8: -8*g, 7: -6*g}, jaw=j, pitch=-10*g, crest=1)
    view(L3(L3((-.1, -3.0, 1.75), (.45, -3.4, 1.6), z), (.2, -2.0, 3.7), dk), lerp(lerp(9.6, 5.6, z), 13.0, dk), 0, lerp(9, 4, dk), 40, .0, 0, .05*kick(t, (st, .5)), t)

def paint_shadow(on):   # in the "like that" shot the Allosaurus is only a silhouette
    for o in COLS['allo'].objects:
        if o.type != 'MESH': continue
        o.visible_shadow = not on
        if 'mats' not in o: o['mats'] = [m.name for m in o.data.materials]
        for i, m in enumerate(o['mats']): o.material_slots[i].material = SHM if on else bpy.data.materials[m]
for o in bpy.data.objects:   # painted lines: a hair above the surface, they must not draw a dotted shadow around themselves
    if o.name.split('.')[0] in ('stripe', 'board', 'joint', 'dash', 'cracks'): o.visible_shadow = False
last = False
for t in TS_:
    k = round(t*1000)+1000
    if WHAT[4:5] == ':' and os.path.exists('%s/f_%06d.jpg' % (OUT, k)): continue   # another process made it
    sil = name_at(t) == 'Stare' and A('like')-.12 < t < A('remember')-.1
    if sil != last: paint_shadow(sil); last = sil
    shot(t); FN = '%s/f_%06d.jpg' % (OUT, k); TMP = '%s/tmp_%d.jpg' % (OUT, os.getpid()); S.render.filepath = TMP if HD else FN; t1 = time.time(); bpy.ops.render.render(write_still=True); P = {}
    for n, p in ANCH.items(): q = world_to_camera_view(S, CO, V(p)); P[n] = [round(q.x*1080), round((1-q.y)*1920)]
    if P: json.dump(P, open('%s/a_%06d.json' % (OUT, k), 'w'))
    if HD: Image.open(TMP).resize((1080, 1920), Image.LANCZOS).save(TMP+'.s', 'JPEG', quality=96, subsampling=0); os.replace(TMP+'.s', FN); os.remove(TMP)   # one sharp sample at 1.5x, reduced: cleaner edges than several soft ones, and the shadows are drawn once
    print('t %.3f %s %.1fs' % (t, name_at(t), time.time()-t1), flush=True)
