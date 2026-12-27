# lib3d.py: cel-shaded 3D for Blender (bpy, EEVEE): materials, outlines, bendable animals and small props. Used by gecko-allosaurus-3d/scene.py.
# Axes: x = forward (to the right of the picture), y = away from the camera, z = up. Pitch > 0 = nose down.
import bpy, bmesh, math, random, numpy as np
from mathutils import Vector as V, Matrix, Euler
rad = math.radians
CUR = [None]; COLS = {}

def init(w, h, spp):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    S.render.engine = 'BLENDER_EEVEE'; S.render.resolution_x, S.render.resolution_y = w, h; S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 95
    S.eevee.taa_render_samples = spp; S.eevee.use_raytracing = False; S.eevee.shadow_ray_count = 1; S.eevee.shadow_step_count = 2
    W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[1].default_value = 0
    return S
def coll(name): c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); COLS[name] = c; CUR[0] = c; return c
def show(names):
    for k, c in COLS.items(): v = k not in names; c.hide_render = v; c.hide_viewport = v

# ---------------------------------------------------------------- materials
def rgb(h, k=1): return tuple(((int(h[i:i+2], 16)/255)**2.2)*k for i in (1, 3, 5)) + (1,)
def mat(name): m = bpy.data.materials.new(name); m.use_nodes = True; m.node_tree.nodes.clear(); return m, m.node_tree
def link(n, v, soc):
    if hasattr(v, 'node') or isinstance(v, bpy.types.NodeSocket): n.links.new(v, soc)
    else: soc.default_value = v
def mixrgb(n, f, a, b, mode='MIX'):
    m = n.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = mode; link(n, f, m.inputs[0]); link(n, a, m.inputs[6]); link(n, b, m.inputs[7]); return m.outputs[2]
def haze(n, col):
    cd = n.nodes.new('ShaderNodeCameraData'); mr = n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 22; mr.inputs[2].default_value = 78; mr.inputs[4].default_value = .8; n.links.new(cd.outputs['View Z Depth'], mr.inputs[0]); return mixrgb(n, mr.outputs[0], col, rgb('#BFE6EA'))
def output(n, col): e = n.nodes.new('ShaderNodeEmission'); link(n, col, e.inputs['Color']); o = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0], o.inputs['Surface'])
def toon(n, col, amb=.42, hl=1.2, hz=True):   # shadow / light / highlight, with real cast shadows
    b = n.nodes.new('ShaderNodeBsdfDiffuse'); b.inputs['Color'].default_value = (1, 1, 1, 1); r = n.nodes.new('ShaderNodeShaderToRGB'); q = n.nodes.new('ShaderNodeValToRGB'); E = q.color_ramp.elements
    E[0].color = (.40+amb*.2, .42+amb*.2, .62+amb*.2, 1); E[0].position = .30; E[1].color = (1, 1, 1, 1); E[1].position = .325; a = E.new(.90); a.color = (1, 1, 1, 1); a = E.new(.915); a.color = (hl, hl*.985, hl*.93, 1)
    n.links.new(b.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], q.inputs[0]); c = mixrgb(n, 1.0, col, q.outputs[0], 'MULTIPLY'); output(n, haze(n, c) if hz else c)
FL = {}
def flat(h, amb=.42, hz=True):
    if (h, amb, hz) not in FL: m, n = mat('f'+h); toon(n, rgb(h), amb, 1.2 if hz else 1, hz); FL[h, amb, hz] = m
    return FL[h, amb, hz]
def emis(h):   # one colour, or a vertical gradient (h = [(z, colour), …])
    m, n = mat('e')
    if isinstance(h, str): output(n, rgb(h)); return m
    g = n.nodes.new('ShaderNodeNewGeometry'); sx = n.nodes.new('ShaderNodeSeparateXYZ'); mr = n.nodes.new('ShaderNodeMapRange'); z0, z1 = h[0][0], h[-1][0]; mr.inputs[1].default_value = z0; mr.inputs[2].default_value = z1; r = n.nodes.new('ShaderNodeValToRGB'); E = r.color_ramp.elements; E[0].color = rgb(h[0][1]); E[1].color = rgb(h[-1][1])
    for z, c in h[1:-1]: E.new((z-z0)/(z1-z0)).color = rgb(c)
    n.links.new(g.outputs['Position'], sx.inputs[0]); n.links.new(sx.outputs['Z'], mr.inputs[0]); n.links.new(mr.outputs[0], r.inputs[0]); output(n, r.outputs[0]); return m
def picture(path):   # an image with transparency, unlit
    m, n = mat('pic'); m.surface_render_method = 'BLENDED'; t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); t.extension = 'CLIP'; e = n.nodes.new('ShaderNodeEmission'); tr = n.nodes.new('ShaderNodeBsdfTransparent'); x = n.nodes.new('ShaderNodeMixShader'); o = n.nodes.new('ShaderNodeOutputMaterial')
    n.links.new(t.outputs[0], e.inputs[0]); n.links.new(t.outputs[1], x.inputs[0]); n.links.new(tr.outputs[0], x.inputs[1]); n.links.new(e.outputs[0], x.inputs[2]); n.links.new(x.outputs[0], o.inputs[0]); return m
_ink = [None]
def ink():
    if not _ink[0]: m, n = mat('ink'); output(n, haze(n, rgb('#171233'))); m.use_backface_culling = True; m.use_backface_culling_shadow = True; _ink[0] = m
    return _ink[0]
def outline(o, w):
    o.data.materials.append(ink()); s = o.modifiers.new('ink', 'SOLIDIFY'); s.thickness = w; s.offset = 1; s.use_flip_normals = True; s.use_rim = False; s.material_offset = 50; return o
class Skin:   # painted on the rest pose: belly, low, side, back, spot; mixes from palette 0 to 1 (mix) and glows orange while it changes (glow)
    def __init__(s, pals, scale=2.7, spot=(.26, .2), bands=None):
        m, n = mat('skin'); s.mat = m; N = n.nodes; at = lambda k: (lambda q: (setattr(q, 'attribute_name', k), q)[1])(N.new('ShaderNodeAttribute')); P, Q = at('rest'), at('restn')
        def ma(op, a, b, c=None): q = N.new('ShaderNodeMath'); q.operation = op; [link(n, v, q.inputs[i]) for i, v in enumerate((a, b, c)) if v is not None]; return q.outputs[0]
        sx = N.new('ShaderNodeSeparateXYZ'); n.links.new(Q.outputs['Vector'], sx.inputs[0]); up = ma('MULTIPLY_ADD', sx.outputs['Z'], .5, .5); px = N.new('ShaderNodeSeparateXYZ'); n.links.new(P.outputs['Vector'], px.inputs[0])
        vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = scale; vo.inputs['Randomness'].default_value = .8; n.links.new(P.outputs['Vector'], vo.inputs['Vector']); sc = N.new('ShaderNodeSeparateColor'); n.links.new(vo.outputs['Color'], sc.inputs[0])
        dot = ma('MULTIPLY', ma('LESS_THAN', vo.outputs['Distance'], ma('MULTIPLY_ADD', sc.outputs[0], spot[1], spot[0])), ma('GREATER_THAN', up, .47)); cols = []
        no = at('nospot'); dot = ma('MULTIPLY', dot, ma('SUBTRACT', 1.0, no.outputs['Fac']))
        for k, p in enumerate(pals):
            r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].position = 0; e[0].color = rgb(p[0]); e[1].position = .27; e[1].color = rgb(p[1]); e.new(.41).color = rgb(p[2]); e.new(.8).color = rgb(p[3]); n.links.new(up, r.inputs[0]); c = mixrgb(n, dot, r.outputs[0], rgb(p[4]))
            if bands and k == 0: c = mixrgb(n, ma('MULTIPLY', ma('LESS_THAN', px.outputs['X'], bands[0]), ma('GREATER_THAN', ma('SINE', ma('MULTIPLY', px.outputs['X'], bands[1]), None), .1)), c, rgb(bands[2]))
            cols.append(c)
        s.mx = N.new('ShaderNodeValue'); s.gl = N.new('ShaderNodeValue'); s.mix(0); s.glow(0); c = cols[0] if len(cols) == 1 else mixrgb(n, s.mx.outputs[0], cols[0], cols[1]); lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5; edge = ma('MULTIPLY', ma('GREATER_THAN', lw.outputs['Facing'], .62), ma('MINIMUM', ma('MULTIPLY', s.gl.outputs[0], 1.6), 1.0)); hot = mixrgb(n, ma('MULTIPLY', s.gl.outputs[0], .55), c, rgb('#FFFFFF', 1.6), 'SOFT_LIGHT'); toon(n, mixrgb(n, edge, hot, rgb('#FFD23C', 1.35)))   # glowing: the same colour, brighter, with a golden rim
    def mix(s, v): s.mx.outputs[0].default_value = v
    def glow(s, v): s.gl.outputs[0].default_value = v

# ---------------------------------------------------------------- meshes
def obj(name, me, mt=None, parent=None):
    o = bpy.data.objects.new(name, me); CUR[0].objects.link(o)
    if mt: me.materials.append(mt)
    if parent: o.parent = parent
    return o
def empty(name, p=(0, 0, 0), parent=None): o = bpy.data.objects.new(name, None); CUR[0].objects.link(o); o.location = p; o.parent = parent; return o
def smooth(me): me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
def frombm(name, bm, mt=None, parent=None, sm=True): me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); (smooth(me) if sm else None); return obj(name, me, mt, parent)
def ell(bm, c, r, sub=3): bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1, matrix=Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)))
def chain(bm, pts, n=10):   # (x, y, z, rx, ry, rz): dense ellipsoids along a line, fused later
    for p, q in zip(pts, pts[1:]):
        for i in range(n): u = i/n; c = [p[k]*(1-u)+q[k]*u for k in range(6)]; ell(bm, c[:3], c[3:])
    ell(bm, pts[-1][:3], pts[-1][3:])
def spline(P, k=6):
    out = []; n = len(P); g = lambda i: P[max(0, min(n-1, i))]
    for i in range(n-1):
        for j in range(k): u = j/k; a, b, c, d = g(i-1), g(i), g(i+1), g(i+2); out.append(tuple(.5*(2*b[m]+(-a[m]+c[m])*u+(2*a[m]-5*b[m]+4*c[m]-d[m])*u*u+(-a[m]+3*b[m]-3*c[m]+d[m])*u**3) for m in range(len(b))))
    return out + [tuple(P[-1])]
def fuse(name, bm, vox, it, mt, parent=None):
    o = frombm(name, bm); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = it; s.factor = .5
    m2 = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = m2; m2.materials.clear(); m2.materials.append(mt); smooth(m2); o.parent = parent; return o
def rest(o, it=26, nospot=None):   # remember the rest position and a softened normal for the paint
    me = o.data; N = len(me.vertices); p = np.empty(N*3, 'f'); me.vertices.foreach_get('co', p); nn = np.empty(N*3, 'f'); me.vertices.foreach_get('normal', nn); p = p.reshape(-1, 3); nn = nn.reshape(-1, 3).copy(); ed = np.empty(len(me.edges)*2, 'i'); me.edges.foreach_get('vertices', ed); ed = ed.reshape(-1, 2); dg = np.bincount(ed.ravel(), minlength=N)[:, None]+1
    for _ in range(it): a = nn.copy(); np.add.at(a, ed[:, 0], nn[ed[:, 1]]); np.add.at(a, ed[:, 1], nn[ed[:, 0]]); nn = a/dg
    nn /= np.linalg.norm(nn, axis=1, keepdims=True)+1e-6
    for k, v in (('rest', p), ('restn', nn)): me.attributes.new(k, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', v.astype('f').ravel())
    if nospot: me.attributes.new('nospot', 'FLOAT', 'POINT').data.foreach_set('value', nospot(p).astype('f'))
    return p.copy()
class Bits:   # many small cones in one mesh; each keeps its base point so it can grow from it
    def __init__(s): s.bm = bmesh.new(); s.base = []
    def cone(s, p, d, r, l, bend=0, flatten=1):
        t = bmesh.new(); bmesh.ops.create_cone(t, segments=10, radius1=r, radius2=r*.06, depth=l, cap_ends=True, matrix=Matrix.Translation((0, 0, l/2))); bmesh.ops.subdivide_edges(t, edges=[e for e in t.edges if abs(e.verts[0].co.z-e.verts[1].co.z) > l*.5], cuts=3)
        q = V((0, 0, 1)).rotation_difference(V(d)).to_matrix()
        for v in t.verts: v.co.x += bend*(v.co.z/l)**2; v.co.y *= flatten; v.co = q @ v.co + V(p)
        me = bpy.data.meshes.new('t'); t.to_mesh(me); t.free(); s.bm.from_mesh(me); s.base += [p]*len(me.vertices); bpy.data.meshes.remove(me)
    def done(s, name, mt, parent=None, w=.012): o = frombm(name, s.bm, mt, parent); s.o = o; s.co = np.array([v.co[:] for v in o.data.vertices]); s.base = np.array(s.base); outline(o, w); s.ids = np.unique(s.base, axis=0, return_inverse=True)[1].ravel(); return s
    def grow(s, k):   # k: one number, or a function (base points) → sizes
        q = k if np.isscalar(k) else k(s.base)[:, None]; s.o.data.vertices.foreach_set('co', (s.base+(s.co-s.base)*q).astype('f').ravel()); s.o.data.update()
def box(name, c, sz, mt, bev=0, parent=None, w=0, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*sz, 1)))
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:]+bm.verts[:], offset=bev, segments=4, profile=.5, affect='EDGES')
    o = frombm(name, bm, mt, parent, bev > 0); o.location = c
    if rot: o.rotation_euler = [rad(v) for v in rot]
    if w: outline(o, w)
    return o
def cyl(name, p, q, r, mt, r2=None, seg=28, parent=None, w=0):
    p, q = V(p), V(q); bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=(q-p).length, cap_ends=True); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = len(f.vertices) == 4
    o = obj(name, me, mt, parent); o.location = (p+q)/2; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = V((0, 0, 1)).rotation_difference(q-p); (outline(o, w) if w else None); return o
def ball(name, c, r, mt, parent=None, w=0, seg=32, shadow=True):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg//2, radius=1); o = frombm(name, bm, mt, parent); o.location = c; o.scale = (r, r, r) if np.isscalar(r) else r; o.visible_shadow = shadow; (outline(o, w) if w else None); return o
def plane(name, x0, x1, y0, y1, z, mt): me = bpy.data.meshes.new(name); me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)]); return obj(name, me, mt)
def wall(name, x0, x1, z0, z1, y, mt): me = bpy.data.meshes.new(name); me.from_pydata([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], [], [(0, 1, 2, 3)]); return obj(name, me, mt)

# ---------------------------------------------------------------- bendable animals
class Rig:
    def __init__(s, name, joints, parents): s.J = [V(j) for j in joints]; s.P = parents; s.skins = []; s.root = empty(name+'_root'); s.order = sorted(range(len(joints)), key=lambda i: s.depth(i))
    def depth(s, i): return 0 if s.P[i] is None else 1+s.depth(s.P[i])
    def bind(s, o, W, it=26, nospot=None): p = rest(o, it, nospot); s.skins.append((o, np.c_[p, np.ones(len(p))], W(p))); o.parent = s.root
    def pose(s, rot={}, root=None, stretch={}):   # rot: joint → (pitch, yaw, roll) in degrees
        G = [None]*len(s.J)
        for i in s.order:
            p, y, r = (tuple(rot.get(i, ()))+(0, 0, 0))[:3]; R = Euler((rad(r), rad(p), rad(y))).to_matrix().to_4x4(); k = s.P[i]
            G[i] = (Matrix.Translation(s.J[i]) if k is None else G[k] @ Matrix.Translation((s.J[i]-s.J[k])*stretch.get(i, 1))) @ R
        s.G = G; A = np.array([[list(q) for q in (g @ Matrix.Translation(-s.J[i]))] for i, g in enumerate(G)])
        for o, p, W in s.skins: v = np.einsum('vj,jab,vb->va', W, A, p, optimize=True)[:, :3].astype('f'); o.data.vertices.foreach_set('co', v.ravel()); o.data.update()
        if root is not None: s.root.matrix_world = root
        s.M = s.root.matrix_world.copy() if root is None else root.copy()
    def at(s, i, d=(0, 0, 0)): return s.M @ (s.G[i] @ V(d))
def along(p, X, W, idx, soft=True, axes=(0, 2)):   # blend each point between the two nearest joints of a chain
    best = np.full(len(p), 1e9); q = p[:, axes]
    for i in range(len(X)-1):
        a, b = X[i], X[i+1]; d = b-a; u = np.clip(((q-a) @ d)/(d @ d), 0, 1); D = np.linalg.norm(q-(a+u[:, None]*d), axis=1); m = D < best-1e-6; best[m] = D[m]; W[m] = 0; us = u*u*(3-2*u) if soft else np.clip((u-.72)/.28, 0, 1); W[m, idx[i]] = (1-us)[m]; W[m, idx[i+1]] = us[m]
    return W
def place(p=(0, 0, 0), s=1, yaw=0, pitch=0, roll=0, about=(0, 0, 0)): a = V(about); return Matrix.Translation(V(p)) @ Matrix.Translation(a*s) @ Euler((rad(roll), rad(pitch), rad(yaw))).to_matrix().to_4x4() @ Matrix.Scale(s, 4) @ Matrix.Translation(-a)

CLAW, MOU, TNG, TOO = '#3E3A52', '#6A1230', '#F0647E', '#FFFBEA'
class Head:   # a skull with a hinged jaw; kind: 'allo' | 'gecko' | 'rex'
    def __init__(s, rig, joint, kind, skin, off=(0, 0, 0)):
        s.rig, s.j, s.off = rig, joint, off; s.H = empty('HEAD', parent=rig.root); s.JAW = empty('JAW', (-.12, 0, -.05), s.H); g = kind == 'gecko'; rx = kind == 'rex'; h = lambda x, z, Hh, w: (x, 0, z, max(Hh, w)*.8 if g else Hh*.8, w, Hh); mou = flat(MOU, .6)
        U = [h(-.4, .1, .42, .5), h(.1, .2, .5, .66), h(.65, .17, .43, .6), h(1.2, .1, .34, .46), h(1.6, .05, .24, .3)] if g else [h(-.38, .12, .5, .4), h(.15, .3, .58, .46), h(.75, .26, .5, .36), h(1.35, .16, .4, .27), h(1.85, .08, .3, .22), h(2.02, .04, .22, .18)]
        L = [h(-.1, 0, .22, .45), h(.5, .02, .22, .54), h(1.1, .04, .2, .42), h(1.55, .05, .15, .27)] if g else [h(-.12, -.02, .3, .36), h(.5, -.02, .28, .3), h(1.15, 0, .24, .22), h(1.75, .02, .2, .17), h(1.98, .04, .15, .14)]
        if rx: U = [(x, 0, z*1.1, a*1.1, w*1.35, H*1.25) for x, _, z, a, w, H in U]; L = [(x, 0, z-.05, a*1.1, w*1.35, H*1.35) for x, _, z, a, w, H in L]
        tip = 1.45 if g else 1.75; s.half(U, -.03, True, skin, s.H, mou, lambda p: (p[:, 0] > tip)*1.); s.half(L, .06, False, skin, s.JAW, mou, lambda p: np.ones(len(p)))
        edge = lambda x, P: min(spline([(q[0], q[4]) for q in P]+[(P[-1][0]+.12, P[-1][4]*.45)], 8), key=lambda p: abs(p[0]-x))[1]; s.U = Bits(); s.D = Bits(); random.seed(4); tl = 1.25 if rx else 1
        for sg in (1, -1):
            if g: [s.U.cone((.45+i*.13, sg*(edge(.45+i*.13, U)-.07), .03), (0, 0, -1), .03, .09) for i in range(9)]
            else:
                for i in range(12): x = .35+i*.148; s.U.cone((x, sg*(edge(x, U)-.075), .06), (-.12, sg*.05, -1), .056*tl, (.24+.13*math.sin(i*1.9+1))*tl, -.05)
                for i in range(10): x = .55+i*.14; s.D.cone((x, sg*(edge(x, L)-.065), .02), (-.12, sg*.04, 1), .046*tl, (.18+.05*math.sin(i*2.3))*tl, -.03)
        s.U.done('tu', flat(TOO, .6), s.H, .009); (s.D.done('tl', flat(TOO, .6), s.JAW, .009) if not g else None)
        bm = bmesh.new(); chain(bm, [(-.05, 0, -.06, .34, .3, .24), (.12, 0, -.06, .26, .26, .2)], 4); fuse('cheek', bm, .03, 3, mou, s.H)
        k = .8 if g else 1; bm = bmesh.new(); chain(bm, spline([(.05, 0, .1, .12, .16*(1.5 if g else 1), .05), (.8*k, 0, .1, .12, .13*(1.6 if g else 1), .05), (1.4*k, 0, .15, .1, .09, .04)], 4), 3); outline(fuse('tongue', bm, .03, 3, flat(TNG), s.JAW), .015)
        s.eyes = []; s.brows = []; s.pup = []; e = (.33, .5, .42) if g else (.42, .36*(1.3 if rx else 1), .42*(1.2 if rx else 1)); R = 1.55 if g else 1
        for sg in (1, -1):
            E = empty('eye', (e[0], sg*e[1], e[2]), s.H); E.scale = (R,)*3; s.eyes.append(E); ball('ring', (0, 0, 0), .19, flat('#0B0916', .5), E, 0, 24); ball('iris', (.015, sg*.04, 0), .165, flat('#FFB92E' if g else '#FFC92E', .85), E, 0, 24); P = empty('pup', (0, 0, 0), E); s.pup.append((P, sg)); ball('pu', (.035, sg*.168, 0), (.06, .045, .115) if g else (.036, .045, .115), flat('#0B0916', .5), P, 0, 20); ball('gl', (.085, sg*.185, .07), .034, flat('#FFFFFF', 1.2), E, 0, 12)
            if not g: bm = bmesh.new(); chain(bm, [(.12, sg*.44, .7, .08, .09, .06), (.72, sg*.44, .47, .07, .09, .055)], 8); b = fuse('brow', bm, .025, 3, flat('#5A2F16' if rx else '#1B3FB0'), s.H); outline(b, .02); b.location.y = sg*(.1 if rx else 0); b.location.z = .1 if rx else 0; s.brows.append(b)
            if g or 1: ball('nos', ((1.62, sg*.16, .16) if g else (2.02, sg*.13*(1.3 if rx else 1), .13)), (.045, .03, .03), flat('#0B0916', .5), s.H, 0, 10)
        s.CR = empty('crest', (.35, 0, .55), s.H)
        if kind == 'allo':
            for sg in (1, -1): bm = bmesh.new(); chain(bm, [(-.13, sg*.3, .17, .2, .07, .2), (-.21, sg*.33, .57, .1, .05, .16)], 8); chain(bm, spline([(-.05, sg*.27, .17, .16, .07, .14), (.5, sg*.22, .07, .16, .06, .12), (1.15, sg*.15, -.13, .14, .05, .08)], 5), 3); outline(fuse('crest', bm, .03, 4, flat('#EE3344'), s.CR), .025)
    def half(s, pts, z, up, skin, par, mou, ns):
        bm = bmesh.new(); chain(bm, spline(pts, 4), 3); o = fuse('half', bm, .04, 5, skin.mat); bm = bmesh.new(); bm.from_mesh(o.data); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_inner=up, clear_outer=not up)
        for q in bmesh.ops.contextual_create(bm, geom=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)])['faces']: q.material_index = 1; q.smooth = False
        bm.to_mesh(o.data); bm.free(); rest(o, 8, ns); o.data.materials.append(mou); o.parent = par; outline(o, .03)
    def set(s, jaw=5, pitch=0, yaw=0, roll=0, teeth=1, crest=1, eye=1, brow=1, look=(0, 0), wide=1, blink=0):
        s.H.matrix_local = s.rig.G[s.j] @ Matrix.Translation(s.off) @ Euler((rad(roll), rad(pitch), rad(yaw))).to_matrix().to_4x4(); s.JAW.rotation_euler = (0, rad(jaw), 0)
        if teeth is not None: s.U.grow(teeth); (s.D.grow(teeth) if hasattr(s.D, 'o') else None)
        s.CR.scale = (max(.001, crest),)*3 if crest else (.001,)*3; g = 1.55 if not s.brows else 1
        for E in s.eyes: E.scale = (g*eye, g*eye, g*eye*max(.08, 1-blink))
        for b in s.brows: b.scale = (max(.001, brow),)*3; b.hide_render = brow < .05
        for P, sg in s.pup: P.rotation_euler = (rad(-sg*look[1]*30), 0, rad(-sg*look[0]*28)); P.scale = (wide, 1, 1)

SP = [(-5.6, 3.55), (-4.4, 3.2), (-3.1, 2.95), (-1.9, 2.85), (-.8, 2.95), (.2, 2.95), (1.3, 2.95), (2.1, 3.3), (2.45, 3.95), (2.85, 4.42)]
class Theropod:   # the Allosaurus body: spine joints 0–9 (5 = hips, 9 = skull), left leg 10–12, right leg 13–15
    def __init__(s, name, skin, hskin, kind='allo', spikes='#1B3FB0', arm=1):
        s.skin, s.hskin = skin, hskin; legs = {}; J = [(x, 0, z) for x, z in SP]; P = [1, 2, 3, 4, 5, None, 5, 6, 7, 8]; f = lambda x, z, h, w: (x, 0, z, max(h*.8, .05), w, h); bm = bmesh.new()
        chain(bm, spline([f(-5.6, 3.55, .05, .05), f(-4.4, 3.2, .15, .13), f(-3.1, 2.95, .3, .25), f(-1.9, 2.85, .5, .42), f(-.8, 2.95, .78, .62), f(.2, 2.95, .92, .72), f(1.1, 2.9, .92, .72), f(1.85, 3.08, .74, .6), f(2.3, 3.55, .55, .45), f(2.55, 4.1, .47, .38), f(2.8, 4.5, .48, .38)], 5), 2); C = Bits()
        for sg, dx in ((1, .35), (-1, -.55)):
            y = sg*.62; hip = (.05, y*.85, 2.75); kn = (.75+dx*.6, y*1.05, 1.75); an = (-.15+dx, y, .85); ft = (.2+dx, y, .2); legs[sg] = [hip, kn, an, ft]; J += [hip, kn, an]; b = len(J)-3; P += [5, b, b+1]
            chain(bm, [(*hip, .72, .38, .8), (*kn, .4, .3, .42)], 10); chain(bm, [(*kn, .38, .28, .4), (*an, .19, .17, .22)], 10); chain(bm, [(*an, .18, .16, .2), (*ft, .2, .22, .16)], 8)
            for k in (-1, 0, 1): e = (ft[0]+.62-.1*abs(k), y+k*.27, .1); chain(bm, [(*ft, .16, .13, .13), (*e, .11, .09, .1)], 6); C.cone((e[0]+.04, e[1], e[2]), (1, 0, -.12), .085, .32, -.05)
            sh = V((2.0, sg*.52, 2.75)); q = lambda v: tuple(sh+(V(v)-sh)*arm); el = q((1.75, sg*.72, 2.15)); wr = q((2.4, sg*.66, 1.95)); chain(bm, [(*sh, .28, .2, .3), (*el, .17, .14, .17)], 7); chain(bm, [(*el, .16, .13, .16), (*wr, .11, .1, .11)], 7)
            for k in (-1, 0, 1): e = (wr[0]+.28*arm, wr[1]+k*.13*arm, wr[2]-(.16-.05*k)*arm); chain(bm, [(*wr, .07, .06, .07), (*e, .05, .045, .05)], 4); C.cone(e, (.7, 0, -1), .05, .34*arm, .06)
        s.rig = R = Rig(name, J, P); X = np.array(SP)
        def W(p):
            w = along(p, X, np.zeros((len(p), 16), 'f'), list(range(10))); lg = np.clip((2.35-p[:, 2])/.45, 0, 1)*np.clip((np.abs(p[:, 1])-.16)/.2, 0, 1)*(p[:, 0] < 1.62)*(p[:, 0] > -1.7); arm_ = (p[:, 2] < 2.6)*(p[:, 0] >= 1.62)
            for sg, b in ((1, 10), (-1, 13)):
                m = (p[:, 1]*sg > 0)*(lg > 0); q = along(p[m], np.array(legs[sg]), np.zeros((m.sum(), 17), 'f'), [b, b+1, b+2, 16], False, (0, 1, 2)); q[:, b+2] += q[:, 16]; w[m] = w[m]*(1-lg[m])[:, None]+q[:, :16]*lg[m][:, None]
            w[arm_] = 0; w[arm_, 6] = 1; return w
        s.body = fuse(name, bm, .042, 14, skin.mat); R.bind(s.body, W); outline(s.body, .035); C.done('claw', flat(CLAW), None, .012); R.bind(C.o, W, 0); s.sp = Bits(); PP = spline([(-4.6, 3.4), (-3.1, 3.27), (-1.9, 3.38), (-.8, 3.72), (.2, 3.86), (1.0, 3.82), (1.65, 3.8), (2.0, 4.1), (2.28, 4.5)], 8)
        if spikes:
            for i in range(17): u = i/16; q = PP[int(u*(len(PP)-1))]; s.sp.cone((q[0], 0, q[1]-.08), (-.45, 0, 1), .13, .3+.2*math.sin(u*3.1), -.05)
            s.sp.done('spk', flat(spikes)); R.bind(s.sp.o, W, 0)
        s.head = Head(R, 9, kind, hskin)
    def pose(s, t, root, bp={}, by={}, legs=None, sway=1, tail=1, **hd):   # legs: None = standing, or (phase, amount) of a run
        rot = {i: [bp.get(i, 0), by.get(i, 0), 0] for i in range(10)}
        for i in range(4, -1, -1): rot[i][1] += sway*9*math.sin(t*2.6-(5-i)*.55); rot[i][0] += sway*2.5*math.sin(t*2.1-i*.5)
        if legs:
            for b, ph in ((10, 0), (13, math.pi)): a = legs[0]+ph; q = legs[1]; c = -14 if b == 10 else 8; rot[b] = (q*(38*math.sin(a)+c), 0, 0); rot[b+1] = (q*(26+30*math.sin(a+1.7)), 0, 0); rot[b+2] = (q*(-22-26*math.sin(a+1.2)), 0, 0)
        s.rig.pose(rot, root, {i: tail for i in range(5)}); s.head.set(**hd)

GS = [(-5.3, .42), (-4.1, .5), (-2.9, .6), (-1.8, .78), (-.9, .92), (1.0, .95), (1.9, 1.08), (2.35, 1.2)]
class Gecko:   # leopard gecko: spine 0–7 (4 = hips, 7 = skull), legs 8–11
    def __init__(s, name, skin):
        s.skin = skin; f = lambda x, z, h, w: (x, 0, z, max(h, w)*.8, w, h); bm = bmesh.new(); C = []
        chain(bm, spline([f(-5.3, .42, .07, .07), f(-4.1, .5, .26, .28), f(-2.9, .6, .4, .46), f(-1.8, .72, .4, .44), f(-.9, .9, .56, .68), f(.1, .92, .64, .84), f(1.0, .95, .58, .74), f(1.75, 1.05, .45, .5), f(2.3, 1.22, .46, .5)], 5), 2); LG = [(1.05, .5, .85, 1.3, 1.3, .95, 1.75, 1.65), (-.95, .45, .82, -.45, 1.35, .95, -.8, 1.8)]; J = [(x, 0, z) for x, z in GS]; P = [1, 2, 3, 4, None, 4, 5, 6]; s.ft = []
        for a in LG:
            for sg in (1, -1):
                sh = (a[0], sg*a[1], a[2]); el = (a[3], sg*a[4], a[5]); ft = (a[6], sg*a[7], .13); chain(bm, [(*sh, .3, .25, .3), (*el, .19, .19, .2)], 8); chain(bm, [(*el, .18, .18, .19), (*ft, .16, .16, .12)], 8); J.append(sh); P.append(5 if a is LG[0] else 4)
                for k in range(5): an = rad(-20+sg*(k*32-20)+(0 if a is LG[0] else 0)); e = (ft[0]+.42*math.cos(an), ft[1]+.42*math.sin(an), .09); chain(bm, [(*ft, .1, .1, .09), (*e, .085, .085, .075)], 5)
        s.rig = R = Rig(name, J, P); X = np.array(GS)
        def W(p):
            w = along(p, X, np.zeros((len(p), 12), 'f'), list(range(8))); lg = np.clip((np.abs(p[:, 1])-.62)/.3, 0, 1)*(p[:, 0] > -1.6)
            for k, (x0, sg) in enumerate(((1, 1), (1, -1), (0, 1), (0, -1))): m = (p[:, 1]*sg > 0)*((p[:, 0] > .3) == bool(x0)); q = lg*m; w *= (1-q)[:, None]; w[:, 8+k] += q
            return w
        s.body = fuse(name, bm, .045, 8, skin.mat); R.bind(s.body, W); outline(s.body, .035); s.head = Head(R, 7, 'gecko', skin, (.12, 0, .02))
    def pose(s, t, root, bp={}, by={}, walk=0, sway=1, **hd):
        rot = {i: [bp.get(i, 0), by.get(i, 0), 0] for i in range(8)}
        for i in range(3, -1, -1): rot[i][1] += sway*7*math.sin(t*2.8-(4-i)*.7)
        for k, ph in enumerate((0, math.pi, math.pi, 0)): sg = 1 if k % 2 == 0 else -1; a = t*13+ph; rot[8+k] = (0, sg*walk*26*math.sin(a), sg*walk*-10*max(0, math.cos(a)))
        if walk: rot[5][1] += walk*6*math.sin(t*13); rot[4][1] -= walk*3*math.sin(t*13)
        s.rig.pose(rot, root); s.head.set(**hd)

TS = [(-5.4, 1.75), (-4.3, 1.75), (-3.1, 2.05), (-2.0, 2.5), (-.9, 2.85), (1.0, 2.55), (2.1, 2.0), (3.0, 1.75), (3.6, 1.65)]
class Stego:   # Stegosaurus: spine 0–8 (4 = hips, 8 = head)
    def __init__(s, name):
        s.skin = Skin([('#D8E6A8', '#8CBF56', '#5FA83E', '#4A9234', '#2F6E2A')], 1.7, (.16, .16)); f = lambda x, z, h, w: (x, 0, z, max(h*.8, .06), w, h); bm = bmesh.new()
        chain(bm, spline([f(-5.4, 1.75, .12, .12), f(-4.3, 1.75, .24, .24), f(-3.1, 2.05, .45, .42), f(-2.0, 2.5, .8, .68), f(-.9, 2.85, 1.12, .92), f(.2, 2.8, 1.15, .98), f(1.2, 2.45, .98, .85), f(2.1, 2.0, .58, .5), f(2.9, 1.75, .36, .32), f(3.6, 1.68, .33, .29), f(4.15, 1.52, .22, .21), f(4.45, 1.42, .14, .16)], 5), 2)
        for x, y, r, z in ((-.9, .62, .46, 2.3), (1.45, .6, .36, 1.9)):
            for sg in (1, -1): chain(bm, [(x, sg*y, z, r*1.2, r*.85, .7), (x+.1, sg*y*1.05, .9, r*.72, r*.66, .4), (x+.05, sg*y*1.05, .28, r*.82, r*.8, .28)], 8)
        s.rig = R = Rig(name, [(x, 0, z) for x, z in TS], [1, 2, 3, 4, None, 4, 5, 6, 7]); X = np.array(TS)
        def W(p): w = along(p, X, np.zeros((len(p), 9), 'f'), list(range(9))); lg = np.clip((1.7-p[:, 2])/.4, 0, 1)*(p[:, 0] > -1.6)*(p[:, 0] < 2.15); w *= (1-lg)[:, None]; w[:, 4] += lg*(p[:, 0] < .3); w[:, 5] += lg*(p[:, 0] >= .3); return w
        s.body = fuse(name, bm, .05, 10, s.skin.mat); R.bind(s.body, W); outline(s.body, .04); top = spline([(-4.6, 1.9), (-3.9, 2.05), (-3.1, 2.42), (-2.0, 3.2), (-.9, 3.88), (.2, 3.86), (1.2, 3.38), (2.0, 2.55), (2.7, 2.08), (3.3, 1.98)], 6); bm = bmesh.new()
        for i in range(16):
            u = i/15; q = top[int(u*(len(top)-1))]; k = .32+.98*math.sin(max(.02, min(1, u*1.02))*math.pi)**.9; sg = 1 if i % 2 else -1; pr = [(-.36, -.1), (-.52, .5), (-.12, 1.12), (.08, 1.2), (.46, .55), (.34, -.1)]; vs = [[bm.verts.new((q[0]+a*k, sg*(.17+.1*b*k)+d*(.09 if .2 < b < .9 else .045), q[1]-.12+b*k)) for a, b in pr] for d in (1, -1)]
            bm.faces.new(vs[1]); bm.faces.new(vs[0][::-1]); [bm.faces.new((vs[0][j], vs[0][(j+1) % 6], vs[1][(j+1) % 6], vs[1][j])) for j in range(6)]
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.03, segments=2, affect='EDGES'); o = frombm('plates', bm, flat('#F58A2A'), None, True); R.bind(o, W, 0); outline(o, .03); C = Bits()
        for x, z in ((-4.5, 1.85), (-5.1, 1.85)):
            for sg in (1, -1): C.cone((x, sg*.12, z), (-.5, sg*.75, .75), .12, 1.05, -.06)
        C.done('thag', flat('#F3EBD2'), None, .018); R.bind(C.o, W, 0); s.H = empty('sh', parent=R.root)
        for sg in (1, -1): ball('sr', (.05, sg*.23, .12), .11, flat('#0B0916', .5), s.H, 0, 20); ball('si', (.06, sg*.26, .12), .092, flat('#FFFFFF', .9), s.H, 0, 20); ball('sp', (.09, sg*.335, .11), (.045, .02, .045), flat('#0B0916', .5), s.H, 0, 12); ball('sn', (.82, sg*.09, -.13), .025, flat('#0B0916', .5), s.H, 0, 8)
    def pose(s, t, root, bp={}, by={}, sway=1):
        rot = {i: [bp.get(i, 0), by.get(i, 0), 0] for i in range(9)}
        for i in range(3, -1, -1): rot[i][1] += sway*6*math.sin(t*2.2-(4-i)*.6)
        rot[6][0] += sway*2*math.sin(t*2.4); s.rig.pose(rot, root); s.H.matrix_local = s.rig.G[8].copy()

def rhino(name, parent):
    sk = Skin([('#C9CAD6', '#A9ACBC', '#8E92A6', '#7F8398', '#8A8EA2')], 1.5); f = lambda x, z, h, w: (x, 0, z, max(h, w)*.8, w, h); bm = bmesh.new(); chain(bm, spline([f(-2.4, 2.0, .7, .6), f(-1.6, 2.05, 1.05, .95), f(-.4, 1.95, 1.1, 1.05), f(.8, 2.1, 1.08, .95), f(1.7, 2.05, .8, .66), f(2.4, 1.6, .58, .46), f(3.1, 1.2, .44, .38), f(3.5, 1.05, .36, .34)], 5), 2)
    for x, y in ((-1.7, .55), (1.0, .55)):
        for sg in (1, -1): chain(bm, [(x, sg*y, 1.5, .45, .4, .5), (x, sg*y*1.1, .3, .34, .34, .3)], 8)
    for sg in (1, -1): chain(bm, [(1.95, sg*.42, 2.5, .13, .09, .14), (1.85, sg*.55, 2.85, .1, .07, .13)], 5)
    chain(bm, [(-2.95, 0, 2.2, .08, .07, .1), (-3.25, 0, 1.3, .06, .06, .1)], 8); o = fuse(name, bm, .05, 8, sk.mat, parent); rest(o); outline(o, .045); B = Bits(); B.cone((3.5, 0, 1.3), (.28, 0, 1), .2, 1.05, -.16); B.cone((2.85, 0, 1.62), (.12, 0, 1), .16, .5, -.05); B.done('horn', flat('#F1E6CC'), parent, .02)
    for sg in (1, -1): ball('re', (2.72, sg*.4, 1.72), .085, flat('#0B0916', .5), parent, 0, 14); ball('rg', (2.76, sg*.47, 1.76), .025, flat('#FFFFFF', 1.2), parent, 0, 8)
    return o
class Puffs:   # cartoon dust: puffs(t, [(time, position, spread, size)])
    def __init__(s, n=30, col='#F6EBD3'): random.seed(9); s.o = [ball('puff', (0, 0, -50), .01, emis(col), None, 0, 14, False) for _ in range(n)]; s.r = [(random.uniform(0, 6.28), random.uniform(.55, 1), random.uniform(.25, 1), random.uniform(.6, 1)) for _ in range(n)]
    def set(s, t, evs, per=10):
        k = 0
        for t0, p, sp, sz in evs:
            u = (t-t0)/.55
            if not 0 <= u < 1: continue
            for i in range(per):
                if k >= len(s.o): break
                a, r, h, z = s.r[(k*7) % len(s.r)]; e = 1-(1-u)**2.2; s.o[k].location = (p[0]+sp*r*e*math.cos(a), p[1]+sp*r*e*math.sin(a)*.6, p[2]+sz*.3+sp*.35*h*e); v = max(.001, sz*z*math.sin(math.pi*min(1, u*.8+.2))); s.o[k].scale = (v, v, v); k += 1
        for q in s.o[k:]: q.location = (0, 0, -50); q.scale = (.001,)*3
