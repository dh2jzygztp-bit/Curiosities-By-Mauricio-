# b3.py — small Blender kit for the channel's 3D videos (no graphics card needed).
#   shapes from distance fields (strand, ball, smooth unions → mesh), tubes, balls, slabs, ink outline, lights, camera, render.
#   Units: 1 = radius of Mauricio's head. x right (as the viewer sees it), y away from the viewer, z up. Characters look at -y.
import bpy, math, time, os
import numpy as np
from mathutils import Vector as V, Matrix, Euler
import mathutils.geometry as MG
A = lambda *a: np.array(a, 'f8')
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x, 'f8')-a)/(b-a), 0, 1))
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
lerp = lambda a, b, u: a+(b-a)*u

# ---------------------------------------------------------------- scene
def reset(engine='CYCLES', w=720, h=1280, spp=8, soft_bounces=2):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils
    addon_utils.enable('cycles')
    S = bpy.context.scene; r = S.render; r.engine = engine; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.image_settings.file_format = 'PNG'; r.use_persistent_data = True
    S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
    if engine == 'CYCLES':
        c = S.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST'; c.denoising_prefilter = 'FAST'
        c.max_bounces = 4; c.diffuse_bounces = soft_bounces; c.glossy_bounces = 1; c.transmission_bounces = 2; c.transparent_max_bounces = 10; c.caustics_reflective = c.caustics_refractive = False; c.use_auto_tile = False; c.seed = 1
    else: S.eevee.taa_render_samples = spp
    MATS.clear(); return S
def rgb(h, k=1.): return tuple((lambda c: (c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4)*k)(int(h[i:i+2], 16)/255) for i in (1, 3, 5))+(1.,)
MATS = {}
def mat(name, col='#FFFFFF', rough=.5, spec=.5, coat=0., sss=0., sheen=0., attr=None, emit=0., bump=0., bscale=(8, 8, 8), coatr=.03):   # coatr: how blurred the lamps are in the coat (.03 = like in a mirror, .2 = soft)
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; s = lambda k, v: setattr(b.inputs[k], 'default_value', v)
    s('Base Color', rgb(col)); s('Roughness', rough); s('Specular IOR Level', spec); s('Coat Weight', coat); s('Coat Roughness', coatr); s('Sheen Weight', sheen)
    if sss: s('Subsurface Weight', sss); s('Subsurface Radius', (1, .45, .35)); s('Subsurface Scale', .12)
    if emit: s('Emission Color', rgb(col)); s('Emission Strength', emit)
    if attr: a = n.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr; n.links.new(a.outputs['Color'], b.inputs['Base Color'])
    if bump:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1; t.inputs['Detail'].default_value = 3; q = n.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .05
        c = n.nodes.new('ShaderNodeTexCoord'); g = n.nodes.new('ShaderNodeMapping'); g.inputs['Scale'].default_value = bscale; n.links.new(c.outputs['Object'], g.inputs[0]); n.links.new(g.outputs[0], t.inputs['Vector']); n.links.new(t.outputs[0], q.inputs['Height']); n.links.new(q.outputs[0], b.inputs['Normal'])
    MATS[name] = m; return m
def flat(name, col, k=1.):   # a colour that no light changes
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); e = n.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = rgb(col, k); o = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0], o.inputs[0]); MATS[name] = m; return m
def inkmat():   # only the far side of the shell is drawn
    if '#ink' in MATS: return MATS['#ink']
    m = bpy.data.materials.new('ink'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); o, e, t, g, x = (n.nodes.new('ShaderNode'+k) for k in ('OutputMaterial', 'Emission', 'BsdfTransparent', 'NewGeometry', 'MixShader')); e.inputs['Color'].default_value = rgb('#1A1014')
    n.links.new(g.outputs['Backfacing'], x.inputs[0]); n.links.new(e.outputs[0], x.inputs[1]); n.links.new(t.outputs[0], x.inputs[2]); n.links.new(x.outputs[0], o.inputs[0]); m.use_backface_culling = True; MATS['#ink'] = m; return m

# ---------------------------------------------------------------- objects from numpy
def empty(name, parent=None, p=(0, 0, 0)):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o); o.location = p; o.rotation_mode = 'QUATERNION'
    if parent: o.parent = parent
    return o
def fill(me, v, f, col=None, smooth=True):   # f: n×3 or n×4 array, or a list of arrays (any mix)
    me.clear_geometry(); fs = [np.asarray(k, 'i4') for k in (f if isinstance(f, list) else [f])]; fs = [k for k in fs if len(k)]; loops = np.concatenate([k.ravel() for k in fs]); n = np.concatenate([np.full(len(k), k.shape[1], 'i4') for k in fs])
    me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, 'f4').ravel()); me.loops.add(len(loops)); me.loops.foreach_set('vertex_index', loops); me.polygons.add(len(n)); me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(n)[:-1]]).astype('i4')); me.polygons.foreach_set('use_smooth', np.full(len(n), smooth))
    me.update(calc_edges=True); me.validate()
    if col is not None: paint(me, col)
def paint(me, col):   # one colour per vertex (linear rgb), stored per corner so a boolean keeps it
    a = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); c = np.ones((len(vi), 4), 'f4'); c[:, :3] = np.asarray(col, 'f4')[:, :3][vi] if np.ndim(col) == 2 else np.asarray(col, 'f4')[:3]; a.data.foreach_set('color', c.ravel())
def normals(v, f):
    n = np.zeros_like(v);
    for k in (f if isinstance(f, list) else [f]):
        k = np.asarray(k)
        if not len(k): continue
        q = np.cross(v[k[:, 2]]-v[k[:, 0]], (v[k[:, 3]] if k.shape[1] == 4 else v[k[:, 1]])-(v[k[:, 1]] if k.shape[1] == 4 else v[k[:, 0]])); q = q if k.shape[1] == 4 else -q
        for i in range(k.shape[1]): np.add.at(n, k[:, i], q)
    return n/(np.linalg.norm(n, axis=1, keepdims=True)+1e-12)
def outward(v, f):   # every face of every closed piece of a shape looks out (the outline needs it; join() may mix pieces that look in and pieces that look out)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    f = [np.asarray(k) for k in f if len(k)]; e = np.concatenate([k[:, [i, i+1]] for k in f for i in range(k.shape[1]-1)]); n, l = connected_components(coo_matrix((np.ones(len(e), 'i1'), (e[:, 0], e[:, 1])), (len(v),)*2), directed=False)
    t = np.concatenate([k if k.shape[1] == 3 else np.concatenate([k[:, [0, 1, 2]], k[:, [0, 2, 3]]]) for k in f]); c = np.stack([np.bincount(l, v[:, i], n) for i in range(3)], 1)/np.bincount(l, minlength=n)[:, None]; w = v-c[l]
    flip = np.bincount(l[t[:, 0]], np.einsum('ij,ij->i', w[t[:, 0]], np.cross(w[t[:, 1]], w[t[:, 2]])), n) < 0; return [np.where(flip[l[k[:, 0]]][:, None], k[:, ::-1], k) for k in f]
def crease(v, f, w, r):   # widths for put(…, ink=…): w where the shape is open, nothing where two parts of it face each other closer than r (a pit in the palm, the inside of an elbow); there the outline would come out as a black speck
    from scipy.spatial import cKDTree
    v = np.asarray(v, 'f8'); n = normals(v, outward(v, f if isinstance(f, list) else [f])); T = cKDTree(v); q = np.min([T.query(v+n*k)[0]/k for k in np.linspace(.3, 1, 4)*r], 0); return list(w*ss(.35, .92, q))
def put(name, v, f, m, parent=None, ink=0., col=None, smooth=True, keep=None):
    """creates the object or, if it exists, gives it the new shape. ink = width of its outline"""
    v = np.asarray(v, 'f8'); o = bpy.data.objects.get(name)
    if o is None:
        o = bpy.data.objects.new(name, bpy.data.meshes.new(name)); bpy.context.scene.collection.objects.link(o); o.data.materials.append(m)
        if parent: o.parent = parent
    if ink: f = outward(v, f if isinstance(f, list) else [f])
    fill(o.data, v, f, col, smooth)
    if o.data.materials[0] is not m: o.data.materials[0] = m
    if ink:
        h = bpy.data.objects.get(name+'#ink')
        if h is None:
            h = bpy.data.objects.new(name+'#ink', bpy.data.meshes.new(name+'#ink')); bpy.context.scene.collection.objects.link(h); h.data.materials.append(inkmat()); h.parent = o
            for k in ('diffuse', 'glossy', 'shadow', 'transmission', 'volume_scatter'): setattr(h, 'visible_'+k, False)
        n = normals(v, f); fs = f if isinstance(f, list) else [f]; w = ink if np.isscalar(ink) else np.asarray(ink)[:, None]; fill(h.data, v+n*w, [np.asarray(k)[:, ::-1] for k in fs if len(k)])
    return o
def show(o, on):
    o.hide_render = not on
    for k in o.children_recursive: k.hide_render = not on

# ---------------------------------------------------------------- simple shapes → (vertices, faces)
def ball(c=(0, 0, 0), r=1., seg=40, rings=24, rot=None):
    r = np.ones(3)*r; th = np.linspace(0, math.pi, rings+1)[1:-1]; ph = np.arange(seg)*2*math.pi/seg; v = [[0, 0, 1]]+[[math.sin(t)*math.cos(p), math.sin(t)*math.sin(p), math.cos(t)] for t in th for p in ph]+[[0, 0, -1]]; v = np.array(v)*r
    if rot is not None: v = v@np.array(rot).T
    j = np.arange(seg); k = (j+1) % seg; q = np.concatenate([np.stack([1+i*seg+j, 1+(i+1)*seg+j, 1+(i+1)*seg+k, 1+i*seg+k], 1) for i in range(rings-2)]); e = 1+(rings-2)*seg; N = len(v)-1
    return v+np.asarray(c, 'f8'), [q, np.stack([np.zeros(seg, int), 1+j, 1+k], 1), np.stack([np.full(seg, N), e+k, e+j], 1)]
def cr(P, n=8, closed=False):   # smooth curve through the points (any number of columns)
    P = np.asarray(P, 'f8'); L = len(P); out = []
    for i in range(L if closed else L-1):
        g = (lambda k: P[k % L]) if closed else (lambda k: P[clampi(k, L)]); a, b, c, d = g(i-1), g(i), g(i+1), g(i+2)
        for t in np.arange(n)/n: out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return np.array(out)
def clampi(k, L): return max(0, min(L-1, k))
def tube(P, r, seg=16, closed=False, flat=1., up=None, cap=5, tidy=False):   # r: number or one per point; flat: thickness across `up`; tidy: inside a tight bend the rings would cross each other: there they meet in one crease (elbows)
    P = np.asarray(P, 'f8'); n = len(P); r = np.ones(n)*r; T = (np.roll(P, -1, 0)-np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-12
    u = np.asarray(up if up is not None else ((0, 0, 1) if abs(T[0][2]) < .9 else (0, 1, 0)), 'f8'); F = []
    for i in range(n):
        u = (np.asarray(up, 'f8') if up is not None and np.ndim(up) == 1 else np.asarray(up[i], 'f8') if up is not None else u); u = u-T[i]*(u@T[i]); u /= np.linalg.norm(u)+1e-12; F.append((u, np.cross(T[i], u)))
    if not closed and cap:   # round ends
        a = np.linspace(0, math.pi/2, cap+1)[1:]; pre = [(P[0]-T[0]*r[0]*math.sin(k)*.98, r[0]*max(.02, math.cos(k)), F[0]) for k in a[::-1]]; post = [(P[-1]+T[-1]*r[-1]*math.sin(k)*.98, r[-1]*max(.02, math.cos(k)), F[-1]) for k in a]
        S = pre+[(P[i], r[i], F[i]) for i in range(n)]+post
    else: S = [(P[i], r[i], F[i]) for i in range(n)]
    an = np.arange(seg)*2*math.pi/seg; v = np.concatenate([c+k*(np.cos(an)[:, None]*w+np.sin(an)[:, None]*u0*flat) for c, k, (u0, w) in S]); m = len(S)
    if tidy and not closed:
        t = np.concatenate([np.repeat(T[:1], cap, 0), T, np.repeat(T[-1:], cap, 0)]); G = v.reshape(m, seg, 3); back = ((G[1:]-G[:-1])*(t[1:]+t[:-1])[:, None]).sum(2) < 0
        for q in np.flatnonzero(back.any(0)):
            B = []
            for i in range(m):
                B.append((G[i, q].copy(), t[i], 1))
                while len(B) > 1 and (B[-1][0]-B[-2][0])@(B[-1][1]+B[-2][1]) < 0: (p1, t1, n1_), (p0, t0, n0_) = B.pop(), B.pop(); k = n0_+n1_; B.append(((p0*n0_+p1*n1_)/k, (t0*n0_+t1*n1_)/k, k))
            G[:, q] = np.concatenate([np.repeat(b[0][None], b[2], 0) for b in B])
    j = np.arange(seg); k = (j+1) % seg; R = range(m if closed else m-1)
    q = np.concatenate([np.stack([i*seg+j, i*seg+k, ((i+1) % m)*seg+k, ((i+1) % m)*seg+j], 1) for i in R]); fs = [q]
    if not closed: fs += [np.stack([np.full(seg-2, 0), np.arange(2, seg), np.arange(1, seg-1)], 1), np.stack([np.full(seg-2, (m-1)*seg), (m-1)*seg+np.arange(1, seg-1), (m-1)*seg+np.arange(2, seg)], 1)]
    return v, fs
def loft(rings):   # rings: list of n×3 arrays (closed sections, counter-clockwise seen from above, bottom to top), capped
    n = len(rings[0]); v = np.concatenate(rings); j = np.arange(n); k = (j+1) % n; q = np.concatenate([np.stack([i*n+j, i*n+k, (i+1)*n+k, (i+1)*n+j], 1) for i in range(len(rings)-1)]); m = len(v); v = np.concatenate([v, [rings[0].mean(0)], [rings[-1].mean(0)]]); L = (len(rings)-1)*n
    return v, [q, np.stack([np.full(n, m), k, j], 1), np.stack([np.full(n, m+1), L+j, L+k], 1)]
def sq(rx, ry, z, e=2.6, n=48, cx=0., cy=0.):   # rounded-rectangle section
    a = np.arange(n)*2*math.pi/n; c, s = np.cos(a), np.sin(a); return np.stack([cx+rx*np.sign(c)*abs(c)**(2/e), cy+ry*np.sign(s)*abs(s)**(2/e), np.full(n, z)], 1)
def slab(poly, front, th, step=.09, lift=0.):   # a flat piece cut to the outline `poly` (x, z) and laid on the surface y = front(x, z), th thick
    poly = np.asarray(poly, 'f8'); n = len(poly); lo, hi = poly.min(0), poly.max(0); G = np.array([(x, z) for x in np.arange(lo[0]+step/2, hi[0], step) for z in np.arange(lo[1]+step/2, hi[1], step)]).reshape(-1, 2)
    if len(G): G = G[inside(poly, G) & (edge(poly, G) > step*.45)]
    P = np.concatenate([poly, G]); r = MG.delaunay_2d_cdt([V(p) for p in P], [], [list(range(n))], 1, 1e-6); P = np.array([tuple(p) for p in r[0]]); t = np.array([list(k) for k in r[2]]); a = P[t]; e1, e2 = a[:, 1]-a[:, 0], a[:, 2]-a[:, 0]; w = e1[:, 0]*e2[:, 1]-e1[:, 1]*e2[:, 0]; t = np.where((w > 0)[:, None], t, t[:, ::-1])
    y = np.array([front(x, z) for x, z in P])-lift; N = len(P); f = np.stack([P[:, 0], y-th, P[:, 1]], 1); b = np.stack([P[:, 0], y+.02, P[:, 1]], 1)
    ed = {};
    for q in t:
        for i in range(3): e = (q[i], q[(i+1) % 3]); ed[e] = 1
    rim = np.array([(a, b) for a, b in ed if (b, a) not in ed]); return np.concatenate([f, b]), [t, t[:, ::-1]+N, np.stack([rim[:, 1], rim[:, 0], rim[:, 0]+N, rim[:, 1]+N], 1)]
def dense(poly, step=.05):   # the same outline with more points, so that a piece cut to it follows a curved surface
    P = np.asarray(poly, 'f8'); return np.concatenate([np.linspace(a, b, max(1, int(np.linalg.norm(b-a)/step))+1)[:-1] for a, b in zip(P, np.roll(P, -1, 0))])
def piping(poly, front, y=0., r=.0115, step=.05):   # an ink line of even width round a flat piece (the outline shell of a thin slab breaks up: most of it stays under the cloth): put(…, flat('ink1', INK), the piece)
    G = []
    for a, b in zip(np.asarray(poly, 'f8'), np.roll(np.asarray(poly, 'f8'), -1, 0)): q = np.linspace(a, b, max(2, int(np.linalg.norm(b-a)/step)+2)); G.append(tube([(u, front(u, w)-y, w) for u, w in q], r, 10, cap=3))
    return join(*G)
def inside(poly, P):
    x, y = P[:, 0], P[:, 1]; c = np.zeros(len(P), bool); q = np.roll(poly, 1, 0)
    for (x1, y1), (x2, y2) in zip(poly, q): c ^= ((y1 > y) != (y2 > y)) & (x < (x2-x1)*(y-y1)/((y2-y1) if y2 != y1 else 1e-12)+x1)
    return c
def edge(poly, P):
    d = np.full(len(P), 1e9); q = np.roll(poly, -1, 0)
    for a, b in zip(poly, q): e = b-a; h = np.clip(((P-a)@e)/(e@e+1e-12), 0, 1); d = np.minimum(d, np.linalg.norm(P-a-h[:, None]*e, axis=1))
    return d
def join(*M):
    v, f, k = [], [], 0
    for a, b in M: v.append(np.asarray(a)); f += [np.asarray(q)+k for q in (b if isinstance(b, list) else [b]) if len(q)]; k += len(a)
    return np.concatenate(v), f

# ---------------------------------------------------------------- soft shapes from distance fields
smin = lambda a, b, k: (lambda h: b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k, 0, 1)) if k > 0 else np.minimum(a, b)
smax = lambda a, b, k: -smin(-a, -b, k)
def d_ball(P, c, r, rot=None):
    q = P-np.asarray(c, 'f4')
    if rot is not None: q = q@np.asarray(rot, 'f4')
    r = np.ones(3, 'f4')*np.asarray(r, 'f4'); k = np.sqrt(((q/r)**2).sum(-1)); return (k-1)*r.min() if np.ptp(r) > 1e-6 else (k-1)*r[0]
def d_strand(P, pts, n=6, squash=None):   # pts: rows x, y, z, radius; squash (axis, k): thinner along that axis
    S = cr(np.asarray(pts, 'f8'), n).astype('f4'); Q = P
    if squash is not None: ax = np.asarray(squash[0], 'f4'); ax = ax/np.linalg.norm(ax); f = lambda X: X+ax*((X@ax)[..., None]*(1/squash[1]-1)); c = S[:, :3].mean(0); Q = f(P-c); S = S.copy(); S[:, :3] = f(S[:, :3]-c)
    d = np.full(P.shape[:-1], 1e9, 'f4')
    for a, b in zip(S[:-1], S[1:]):
        e = b[:3]-a[:3]; pa = Q-a[:3]; h = np.clip((pa@e)/(e@e+1e-9), 0, 1); q = pa-h[..., None]*e; d = np.minimum(d, np.sqrt((q*q).sum(-1))-(a[3]+(b[3]-a[3])*h))
    return d*(squash[1] if squash is not None and squash[1] < 1 else 1)
def field(fn, lo, hi, cell, smooth=1):
    """mesh of fn(P) < 0 inside the box lo..hi"""
    from skimage.measure import marching_cubes
    ax = [np.arange(a, b+cell, cell, 'f4') for a, b in zip(lo, hi)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d = fn(P).astype('f4'); v, f, _, _ = marching_cubes(d, 0, spacing=(cell,)*3); v = v+np.array([a[0] for a in ax]); f = f[:, ::-1] if vol(v, f) < 0 else f
    for _ in range(smooth): v = relax(v, f)
    return v.astype('f8'), f
def vol(v, f): a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; return np.einsum('ij,ij->i', a, np.cross(b, c)).sum()
def relax(v, f, k=.5):
    s = np.zeros_like(v); n = np.zeros(len(v))
    for i, j in ((0, 1), (1, 2), (2, 0)): np.add.at(s, f[:, i], v[f[:, j]]); np.add.at(s, f[:, j], v[f[:, i]]); np.add.at(n, f[:, i], 1); np.add.at(n, f[:, j], 1)
    return v+k*(s/n[:, None]-v)

# ---------------------------------------------------------------- lights, camera, render
def light(name, p, to, power, size, col='#FFFFFF', kind='AREA'):
    l = bpy.data.lights.new(name, kind); l.energy = power; l.color = rgb(col)[:3]
    if kind == 'AREA': l.size = size
    if kind == 'SUN': l.angle = size
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = p; o.rotation_euler = (V(to)-V(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def only(lights, skip):   # these lights do not touch the objects in `skip` (a backdrop, for example)
    c = bpy.data.collections.new('lit'); [c.objects.link(o) for o in skip]; 
    for l in lights:
        l.light_linking.receiver_collection = c
        for k in c.collection_objects: k.light_linking.link_state = 'EXCLUDE'
def world(col, k):
    S = bpy.context.scene; w = S.world or bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = rgb(col); b.inputs[1].default_value = k
def camera(p, to, lens=60, roll=0.):
    S = bpy.context.scene; o = S.camera
    if o is None: c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); S.collection.objects.link(o); S.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36
    o.data.lens = lens; o.location = p; q = (V(to)-V(p)).to_track_quat('-Z', 'Y'); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q@Euler((0, 0, roll)).to_quaternion(); return o
def cyc(col='#F2C14E', y=4., z=0., rough=.9):   # plain backdrop: floor and wall in one curve
    P = [(-12, z)]+[(y-3+3*math.sin(a), z+3-3*math.cos(a)) for a in np.linspace(0, math.pi/2, 14)]+[(y, 30)]; n = len(P); v = np.array([(x, a, b) for x in (-40, 40) for a, b in P]); i = np.arange(n-1); return put('cyc', v, np.stack([i, i+1, i+1+n, i+n], 1)[:, ::-1], mat('cyc', col, rough, .1))
def render(path): t = time.time(); bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True); return time.time()-t
