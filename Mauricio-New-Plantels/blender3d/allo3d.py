# python allo3d.py out.png BLENDER_EEVEE 720 1280 6 t1,t2,…   (cel-shaded Allosaurus in Blender; the shots are in shots_test.py)
import bpy, bmesh, sys, time, math, random
from mathutils import Vector as V, Matrix, Euler
a = sys.argv[1:]; OUT, ENG, RW, RH, SPP = a[0], a[1], int(a[2]), int(a[3]), int(a[4]); T = [float(x) for x in a[5].split(',')] if len(a) > 5 else [0]
t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
if ENG == 'CYCLES':
    import addon_utils; addon_utils.enable('cycles')
S = bpy.context.scene; C = S.collection
def rgb(h, k=1): return tuple(((int(h[i:i+2], 16)/255)**2.2)*k for i in (1, 3, 5)) + (1,)
def obj(name, me, mat=None, parent=None):
    o = bpy.data.objects.new(name, me); C.objects.link(o)
    if mat: me.materials.append(mat)
    if parent: o.parent = parent
    return o
def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); return m, n
def toon(n, col, amb=.42):   # two tones with cast shadows
    o = n.nodes.new('ShaderNodeOutputMaterial'); e = n.nodes.new('ShaderNodeEmission'); link = lambda soc: n.links.new(col, soc) if not isinstance(col, tuple) else setattr(soc, 'default_value', col)
    if ENG == 'CYCLES':
        b = n.nodes.new('ShaderNodeBsdfToon'); b.inputs['Size'].default_value = .82; b.inputs['Smooth'].default_value = .06; e.inputs['Strength'].default_value = amb; s = n.nodes.new('ShaderNodeAddShader'); link(b.inputs['Color']); link(e.inputs['Color']); n.links.new(b.outputs[0], s.inputs[0]); n.links.new(e.outputs[0], s.inputs[1]); n.links.new(s.outputs[0], o.inputs['Surface']); return
    b = n.nodes.new('ShaderNodeBsdfDiffuse'); b.inputs['Color'].default_value = (1, 1, 1, 1); r = n.nodes.new('ShaderNodeShaderToRGB'); q = n.nodes.new('ShaderNodeValToRGB'); E = q.color_ramp.elements
    sh = (.40+amb*.2, .42+amb*.2, .62+amb*.2, 1); E[0].color = sh; E[0].position = .30; E[1].color = (1, 1, 1, 1); E[1].position = .325; h1 = E.new(.90); h1.color = (1, 1, 1, 1); h2 = E.new(.915); h2.color = (1.22, 1.2, 1.12, 1)
    m = n.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; link(m.inputs[6]); n.links.new(b.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], q.inputs[0]); n.links.new(q.outputs[0], m.inputs[7]); haze(n, m.outputs[2], e); n.links.new(e.outputs[0], o.inputs['Surface'])
def haze(n, soc, e):
    cd = n.nodes.new('ShaderNodeCameraData'); mr = n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 14; mr.inputs[2].default_value = 62; mr.inputs[4].default_value = .8; f = n.nodes.new('ShaderNodeMix'); f.data_type = 'RGBA'; f.inputs[7].default_value = rgb('#BFE6EA'); n.links.new(cd.outputs['View Z Depth'], mr.inputs[0]); n.links.new(mr.outputs[0], f.inputs[0]); n.links.new(soc, f.inputs[6]) if not isinstance(soc, tuple) else setattr(f.inputs[6], 'default_value', soc); n.links.new(f.outputs[2], e.inputs['Color'])
def flat(name, h, amb=.42): m, n = nodes(name); toon(n, rgb(h), amb); return m
def ink():   # inverted hull: only the far side of the slightly bigger shell is drawn
    m, n = nodes('ink'); e = n.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = rgb('#171233'); o = n.nodes.new('ShaderNodeOutputMaterial'); m.use_backface_culling = True; m.use_backface_culling_shadow = True
    if ENG == 'CYCLES':
        g = n.nodes.new('ShaderNodeNewGeometry'); mx = n.nodes.new('ShaderNodeMixShader'); tr = n.nodes.new('ShaderNodeBsdfTransparent'); n.links.new(g.outputs['Backfacing'], mx.inputs[0]); n.links.new(e.outputs[0], mx.inputs[1]); n.links.new(tr.outputs[0], mx.inputs[2]); n.links.new(mx.outputs[0], o.inputs['Surface'])
    else: haze(n, rgb('#171233'), e); n.links.new(e.outputs[0], o.inputs['Surface'])
    return m
INK = ink()
def outline(o, w):
    o.data.materials.append(INK); s = o.modifiers.new('ink', 'SOLIDIFY'); s.thickness = w; s.offset = 1; s.use_flip_normals = True; s.use_rim = False; s.material_offset = 50
def skin():   # painted on the rest pose (attributes), so nothing slides when the body bends
    m, n = nodes('skin'); at = lambda k: (lambda q: (setattr(q, 'attribute_name', k), q)[1])(n.nodes.new('ShaderNodeAttribute')); P, Q = at('rest'), at('restn'); sx = n.nodes.new('ShaderNodeSeparateXYZ'); n.links.new(Q.outputs['Vector'], sx.inputs[0]); M = lambda op, a, b: (lambda q: ([setattr(q, 'operation', op)], [n.links.new(v, q.inputs[k]) if not isinstance(v, (int, float)) else setattr(q.inputs[k], 'default_value', v) for k, v in enumerate((a, b))], q.outputs[0])[2])(n.nodes.new('ShaderNodeMath'))
    r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].position = 0; e[0].color = rgb('#E4E2F0'); e[1].position = .27; e[1].color = rgb('#6C86D6'); q = e.new(.41); q.color = rgb('#2F62E0'); q = e.new(.8); q.color = rgb('#1F4CCB')
    up = M('MULTIPLY_ADD', sx.outputs['Z'], .5); up.node.inputs[2].default_value = .5; n.links.new(up, r.inputs[0])
    vo = n.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 2.7; vo.inputs['Randomness'].default_value = .8; n.links.new(P.outputs['Vector'], vo.inputs['Vector']); sc = n.nodes.new('ShaderNodeSeparateColor'); n.links.new(vo.outputs['Color'], sc.inputs[0]); rad = M('MULTIPLY_ADD', sc.outputs[0], .2); rad.node.inputs[2].default_value = .26
    sp = M('MULTIPLY', M('LESS_THAN', vo.outputs['Distance'], rad), M('GREATER_THAN', up, .47)); mx = n.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; n.links.new(sp, mx.inputs[0]); n.links.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = rgb('#15307F'); toon(n, mx.outputs[2]); return m
import numpy as np
def rest(o, it=26):   # store rest position + smoothed normal
    me = o.data; N = len(me.vertices); p = np.empty(N*3, 'f'); me.vertices.foreach_get('co', p); nn = np.empty(N*3, 'f'); me.vertices.foreach_get('normal', nn); p = p.reshape(-1, 3); nn = nn.reshape(-1, 3).copy(); ed = np.empty(len(me.edges)*2, 'i'); me.edges.foreach_get('vertices', ed); ed = ed.reshape(-1, 2); dg = np.bincount(ed.ravel(), minlength=N)[:, None] + 1
    for _ in range(it):
        a = nn.copy(); np.add.at(a, ed[:, 0], nn[ed[:, 1]]); np.add.at(a, ed[:, 1], nn[ed[:, 0]]); nn = a/dg
    nn /= np.linalg.norm(nn, axis=1, keepdims=True)+1e-6
    for k, v in (('rest', p), ('restn', nn)): at = me.attributes.new(k, 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', v.astype('f').ravel())
    return p.copy()
# bending: a chain of joints from the hips to the tail tip and to the skull; each vertex blends the two nearest joints
JT = [(-5.6, 3.55), (-4.4, 3.2), (-3.1, 2.95), (-1.9, 2.85), (-.8, 2.95), (.2, 2.95), (1.3, 2.95), (2.1, 3.3), (2.45, 3.95), (2.85, 4.42)]; HIP = 5
def frames(pitch, yaw, root):   # pitch/yaw per joint in degrees → 4×4 per joint
    G = [None]*len(JT); G[HIP] = root @ Matrix.Translation((JT[HIP][0], 0, JT[HIP][1]))
    for rng, st in ((range(HIP+1, len(JT)), -1), (range(HIP-1, -1, -1), 1)):
        for i in rng: k = i+st; d = V((JT[i][0]-JT[k][0], 0, JT[i][1]-JT[k][1])); G[i] = G[k] @ Matrix.Translation(d) @ Euler((0, math.radians(pitch[i]), math.radians(yaw[i]))).to_matrix().to_4x4()
    return [G[i] @ Matrix.Translation((-JT[i][0], 0, -JT[i][1])) for i in range(len(JT))]
def weights(p):
    X = np.array(JT); best = np.full(len(p), 1e9); W = np.zeros((len(p), len(JT)), 'f'); xz = p[:, [0, 2]]
    for i in range(len(JT)-1):
        a, b = X[i], X[i+1]; d = b-a; u = np.clip(((xz-a)@d)/(d@d), 0, 1); q = np.linalg.norm(xz-(a+u[:, None]*d), axis=1); m = q < best-1e-6; best[m] = q[m]; W[m] = 0; us = u*u*(3-2*u); W[m, i] = (1-us)[m]; W[m, i+1] = us[m]
    leg = np.clip((2.35-p[:, 2])/.5, 0, 1)*(p[:, 0] < 1.6)*(p[:, 0] > -1.6); arm = (p[:, 2] < 2.6)*(p[:, 0] >= 1.6); W *= (1-leg)[:, None]; W[:, HIP] += leg; W[arm] = 0; W[arm, 6] = 1; return W
SKINNED = []
def bind(o): p = rest(o); SKINNED.append((o, np.c_[p, np.ones(len(p))], weights(p)))
def pose(pitch, yaw, root):
    G = frames(pitch, yaw, root); A = np.array([[list(q) for q in g] for g in G])
    for o, p, W in SKINNED: v = np.einsum('vj,jab,vb->va', W, A, p)[:, :3].astype('f'); o.data.vertices.foreach_set('co', v.ravel()); o.data.update()
    return G
BRW = flat('brow', '#1B3FB0'); SK, RED, MOU, TNG, TOO, CLAW, YEL, BLK, WHT = skin(), flat('crest', '#EE3344'), flat('mouth', '#6A1230', .6), flat('tongue', '#F0647E'), flat('tooth', '#FFFBEA', .6), flat('claw', '#3E3A52'), flat('iris', '#FFC92E', .85), flat('pupil', '#0B0916', .5), flat('glint', '#FFFFFF', 1.2)
def chain(bm, pts, n=10):   # pts: (x, y, z, rx, ry, rz) — dense ellipsoids along a line, fused later by a voxel remesh
    for p, q in zip(pts, pts[1:]):
        for i in range(n):
            u = i/n; u = u*u*(3-2*u) if False else u; c = [p[k]*(1-u) + q[k]*u for k in range(6)]
            bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=Matrix.Translation(c[:3]) @ Matrix.Diagonal((c[3], c[4], c[5], 1)))
    c = pts[-1]; bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=Matrix.Translation(c[:3]) @ Matrix.Diagonal((c[3], c[4], c[5], 1)))
def spline(P, k=6):
    out = []; n = len(P); g = lambda i: P[max(0, min(n-1, i))]
    for i in range(n-1):
        for j in range(k):
            u = j/k; a0, b, c, d = g(i-1), g(i), g(i+1), g(i+2); out.append(tuple(.5*((2*b[m]) + (-a0[m]+c[m])*u + (2*a0[m]-5*b[m]+4*c[m]-d[m])*u*u + (-a0[m]+3*b[m]-3*c[m]+d[m])*u**3) for m in range(len(b))))
    return out + [tuple(P[-1])]
def fuse(name, bm, vox, smooth, mat):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = obj(name, me); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .5
    dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = m2; m2.materials.clear(); m2.materials.append(mat); m2.polygons.foreach_set('use_smooth', [True]*len(m2.polygons)); return o
def cone(name, p, d, r, l, mat, parent=None, bend=0, w=.012):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=12, radius1=r, radius2=r*.06, depth=l, cap_ends=True, matrix=Matrix.Translation((0, 0, l/2)))
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > l*.5], cuts=4)
    for v in bm.verts: v.co.x += bend*(v.co.z/l)**2
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = obj(name, me, mat, parent); o.location = p; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = V((0, 0, 1)).rotation_difference(V(d)); outline(o, w); return o
# ---------- body
bm = bmesh.new(); f = lambda x, z, h, w: (x, 0, z, max(h*.8, .05), w, h)
chain(bm, spline([f(-5.6, 3.55, .05, .05), f(-4.4, 3.2, .15, .13), f(-3.1, 2.95, .3, .25), f(-1.9, 2.85, .5, .42), f(-.8, 2.95, .78, .62), f(.2, 2.95, .92, .72), f(1.1, 2.9, .92, .72), f(1.85, 3.08, .74, .6), f(2.3, 3.55, .55, .45), f(2.55, 4.1, .47, .38), f(2.8, 4.5, .48, .38)], 5), 2)
FEET = []
for s, dx in ((1, .35), (-1, -.55)):
    y = s*.62; hip = (.05, y*.85, 2.75); kn = (.75+dx*.6, y*1.05, 1.75); an = (-.15+dx, y, .85); ft = (.2+dx, y, .2)
    chain(bm, [(*hip, .72, .38, .8), (*kn, .4, .3, .42)], 10); chain(bm, [(*kn, .38, .28, .4), (*an, .19, .17, .22)], 10); chain(bm, [(*an, .18, .16, .2), (*ft, .2, .22, .16)], 8)
    for k in (-1, 0, 1): e = (ft[0]+.62-.1*abs(k), y+k*.27, .1); chain(bm, [(*ft, .16, .13, .13), (*e, .11, .09, .1)], 6); FEET.append(e)
    sh = (2.0, s*.52, 2.75); el = (1.75, s*.72, 2.15); wr = (2.4, s*.66, 1.95); chain(bm, [(*sh, .28, .2, .3), (*el, .17, .14, .17)], 7); chain(bm, [(*el, .16, .13, .16), (*wr, .11, .1, .11)], 7)
    for k in (-1, 0, 1): e = (wr[0]+.28, wr[1]+k*.13, wr[2]-.16+.05*k); chain(bm, [(*wr, .07, .06, .07), (*e, .05, .045, .05)], 4); FEET.append((*e, 'h'))
BODY = fuse('body', bm, .042, 14, SK); bind(BODY); outline(BODY, .035); BITS = []
for e in FEET:
    if len(e) == 4: BITS.append(cone('hc', e[:3], (.7, 0, -1), .05, .34, CLAW, None, .06))
    else: BITS.append(cone('fc', (e[0]+.04, e[1], e[2]), (1, 0, -.12), .085, .32, CLAW, None, -.05))
for i in range(17): # back spikes
    u = i/16; P = spline([(-4.6, 3.4), (-3.1, 3.27), (-1.9, 3.38), (-.8, 3.72), (.2, 3.86), (1.0, 3.82), (1.65, 3.8), (2.0, 4.1), (2.28, 4.5)], 8); q = P[int(u*(len(P)-1))]; BITS.append(cone('sp', (q[0], 0, q[1]-.08), (-.45, 0, 1), .13, .3+.2*math.sin(u*3.1), BRW, None, -.05))
bpy.context.view_layer.update()
for o in BITS: o.data.transform(o.matrix_world); o.matrix_world = Matrix(); bind(o)
# ---------- head (its own pivot at the jaw joint)
HEAD = bpy.data.objects.new('HEAD', None); C.objects.link(HEAD); HEAD.location = (2.85, 0, 4.42); HEAD.rotation_euler = (0, math.radians(-4), 0)
def half(name, pts, zcut, keep_up, tilt=0):
    bm = bmesh.new(); chain(bm, spline(pts, 4), 3); o = fuse(name, bm, .04, 5, SK); bm = bmesh.new(); bm.from_mesh(o.data)
    g = bm.verts[:] + bm.edges[:] + bm.faces[:]; r = bmesh.ops.bisect_plane(bm, geom=g, plane_co=(0, 0, zcut), plane_no=(tilt, 0, 1), clear_inner=keep_up, clear_outer=not keep_up)
    ed = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]; fl = bmesh.ops.contextual_create(bm, geom=ed)['faces']
    for q in fl: q.material_index = 1; q.smooth = False
    bm.to_mesh(o.data); bm.free(); rest(o, 8); o.data.materials.append(MOU); o.parent = HEAD; outline(o, .03); return o
h = lambda x, z, H, w: (x, 0, z, H*.8, w, H)
UP = half('upper', [h(-.38, .12, .5, .4), h(.15, .3, .58, .46), h(.75, .26, .5, .36), h(1.35, .16, .4, .27), h(1.85, .08, .3, .22), h(2.02, .04, .22, .18)], -.03, True)
JAW = bpy.data.objects.new('JAWP', None); C.objects.link(JAW); JAW.parent = HEAD; JAW.location = (-.12, 0, -.05)
LO = half('lower', [h(-.12, -.02, .3, .36), h(.5, -.02, .28, .3), h(1.15, 0, .24, .22), h(1.75, .02, .2, .17), h(1.98, .04, .15, .14)], .06, False); LO.parent = JAW
def edgeW(x, P):
    P = spline(P, 8); return min(P, key=lambda p: abs(p[0]-x))[1]
WU = [(-.38, .4), (.15, .45), (.75, .35), (1.35, .265), (1.85, .2), (2.1, .08)]; WL = [(-.12, .35), (.5, .29), (1.15, .215), (1.75, .16), (2.02, .08)]
random.seed(4)
for s in (1, -1):
    for i in range(12): x = .35 + i*.148; cone('tu', (x, s*(edgeW(x, WU)-.075), .06), (-.12, s*.05, -1), .052, (.2+.12*math.sin(i*1.9+1))*(1 if i < 11 else .8), TOO, HEAD, -.05, .009)
    for i in range(10): x = .55 + i*.14; cone('tl', (x, s*(edgeW(x, WL)-.065), .0), (-.12, s*.04, 1), .044, .17+.05*math.sin(i*2.3), TOO, JAW, -.03, .009)
    # crest: a tall horn plate over each eye and a low ridge to the snout
    bm = bmesh.new(); chain(bm, [(.22, s*.3, .72, .2, .07, .2), (.14, s*.33, 1.12, .1, .05, .16)], 8); chain(bm, spline([(.3, s*.27, .72, .16, .07, .14), (.85, s*.22, .62, .16, .06, .12), (1.5, s*.15, .42, .14, .05, .08)], 5), 3); c = fuse('crest', bm, .03, 4, RED); c.parent = HEAD; outline(c, .025)
    for nm, r, p, m in (('ring', .19, (.42, s*.36, .42), BLK), ('iris', .165, (.435, s*.4, .42), YEL), ('gl', .034, (.5, s*.545, .49), WHT)):
        me = bpy.data.meshes.new(nm); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=r); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = obj(nm, me, m, HEAD); o.location = p
    me = bpy.data.meshes.new('pu'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1); bm.to_mesh(me); bm.free(); o = obj('pu', me, BLK, HEAD); o.location = (.46, s*.528, .42); o.scale = (.036, .045, .115)
    bm = bmesh.new(); chain(bm, [(.12, s*.44, .7, .08, .09, .06), (.72, s*.44, .47, .07, .09, .055)], 8); b = fuse('brow', bm, .025, 3, BRW); b.parent = HEAD; outline(b, .02)
bm = bmesh.new(); chain(bm, [(-.05, 0, -.06, .34, .3, .24), (.12, 0, -.06, .26, .26, .2)], 4); ck = fuse('cheek', bm, .03, 3, MOU); ck.parent = HEAD
bm = bmesh.new(); chain(bm, spline([(.05, 0, .1, .12, .16, .05), (.8, 0, .1, .12, .13, .05), (1.4, 0, .15, .1, .09, .04)], 4), 3); tg = fuse('tongue', bm, .03, 3, TNG); tg.parent = JAW; outline(tg, .015)
# ---------- place
def plane(name, sz, mat, z=0): me = bpy.data.meshes.new(name); me.from_pydata([(-sz, -sz, z), (sz, -sz, z), (sz, sz, z), (-sz, sz, z)], [], [(0, 1, 2, 3)]); return obj(name, me, mat)
plane('ground', 120, flat('grass', '#8CC63F', .5)); GRN, TRK = flat('pine', '#2E8B62', .5), flat('trunk', '#7A4A2E', .5)
random.seed(11)
for i in range(46):
    x = random.uniform(-17, 19); y = random.uniform(7, 30); k = random.uniform(.8, 1.5)*(1+y*.02); bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=10, radius1=.22*k, radius2=.18*k, depth=2*k, cap_ends=True, matrix=Matrix.Translation((0, 0, k))); me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); o = obj('trunk', me, TRK); o.location = (x, y, 0)
    bm = bmesh.new()
    for j in range(4): bmesh.ops.create_cone(bm, segments=14, radius1=(1.55-.32*j)*k, radius2=.1*k, depth=1.7*k, cap_ends=True, matrix=Matrix.Translation((0, 0, (2.2+j*1.05)*k)))
    me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); o = obj('pine', me, GRN); o.location = (x, y, 0); outline(o, .05)
for i in range(70):
    x, y = random.uniform(-9, 9), random.uniform(-5, 6)
    if abs(y) < 1.2: continue
    for k in (-1, 0, 1): cone('g', (x+k*.09, y, 0), (k*.5, 0, 1), .05, random.uniform(.22, .4), GRN, None, 0, .008)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[1].default_value = 0 if 'Background' in W.node_tree.nodes else 0
def emis(name, h):
    m, n = nodes(name); e = n.nodes.new('ShaderNodeEmission'); o = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0], o.inputs['Surface'])
    if isinstance(h, str): e.inputs['Color'].default_value = rgb(h)
    else:
        g = n.nodes.new('ShaderNodeNewGeometry'); sx = n.nodes.new('ShaderNodeSeparateXYZ'); mr = n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = 85; r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = rgb(h[0]); r.color_ramp.elements[1].color = rgb(h[2]); q = r.color_ramp.elements.new(.35); q.color = rgb(h[1]); n.links.new(g.outputs['Position'], sx.inputs[0]); n.links.new(sx.outputs['Z'], mr.inputs[0]); n.links.new(mr.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], e.inputs['Color'])
    return m
def ball(name, mat, p, sc, seg=32):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg//2, radius=1); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); o = obj(name, me, mat); o.location = p; o.scale = sc; o.visible_shadow = False; return o
ball('sky', emis('sky', ('#D8F1E6', '#7CC9E0', '#2F86C6')), (0, 0, 0), (110, 110, 110), 64); ball('halo', emis('halo', '#CFECE2'), (-22, 82, 44), (11, .1, 11)); ball('sun', emis('sun2', '#FFF6D6'), (-22, 81, 44), (6.8, .1, 6.8))
CL = emis('cloud', '#F6FCFF')
for cx, cz, k in ((-48, 34, 1.2), (8, 52, 1), (30, 33, 1.3), (62, 47, 1.1), (-80, 50, 1.2)):
    for dx, dz, q in ((-5, 0, 2.6), (0, 1.2, 3.6), (5, 0, 2.8), (0, -.8, 2.4)): ball('c', CL, (cx+dx*k, 85, cz+dz*k), (q*1.7*k, .2, q*k), 24)
HL = flat('hill', '#6DBE7C', .5); VO = flat('volc', '#7F93B8', .5)
for x, y, rx, rz in ((-34, 58, 26, 7), (6, 66, 32, 9), (44, 60, 28, 8), (80, 40, 24, 8), (-75, 45, 26, 8)): ball('hill', HL, (x, y, -1), (rx, 9, rz))
for x, y, k in ((21, 74, 1), (62, 60, .8)): bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=40, radius1=22*k, radius2=4*k, depth=26*k, cap_ends=True, matrix=Matrix.Translation((x, y, 13*k))); me = bpy.data.meshes.new('v'); bm.to_mesh(me); bm.free(); obj('volc', me, VO)
L = bpy.data.lights.new('sun', 'SUN'); L.energy = math.pi; L.angle = .004; s = bpy.data.objects.new('sun', L); C.objects.link(s); s.rotation_euler = Euler((math.radians(50), math.radians(-24), math.radians(-16)))
cam = bpy.data.cameras.new('c'); cam.lens = 40; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; co = bpy.data.objects.new('c', cam); C.objects.link(co); S.camera = co
def look(p, q): co.location = p; co.rotation_euler = (V(q)-V(p)).to_track_quat('-Z', 'Y').to_euler()
S.render.engine = ENG; S.render.resolution_x = RW; S.render.resolution_y = RH; S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'
if ENG == 'CYCLES': S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = SPP < 64; S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 0; S.cycles.transparent_max_bounces = 12; S.render.use_persistent_data = True
else: S.eevee.taa_render_samples = SPP
if ENG != 'CYCLES': S.eevee.use_raytracing = False; S.eevee.shadow_ray_count = 1; S.eevee.shadow_step_count = 2
print('build %.1fs' % (time.time()-t0), 'polys', sum(len(o.data.polygons) for o in S.objects if o.type == 'MESH'), flush=True)
import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots_test.py')).read())
