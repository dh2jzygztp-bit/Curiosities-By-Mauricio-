"""fast.py: draws the current Blender scene with our own small path tracer (fast3d/) instead of Cycles: the same figures, lights, materials and outline, about 8 times faster, for 60 fps at 1080x1920.

    import fast; fast.setup(1080, 1920); fast.forget()      at the start of each shot
    pose(…); picture, times = fast.draw()                    in order, picture after picture (uint8, height x width x 3)

Every picture remembers the light of the ones before it (that is why they have to be drawn in order, a whole shot in one process): one sample per
pixel is enough and nothing trembles. The first three pictures of a shot take more samples, because they have nothing to remember.
It knows what b3.py uses: Principled (colour, roughness, specular, coat, sheen, bump), emission, square area lamps with light linking, a plain world and the #ink shells.
Needs: apt-get install -y ispc libembree-dev patchelf g++   (it builds itself the first time, in $B3_CACHE/fast3d)
"""
import bpy, numpy as np, ctypes as C, os, sys, time, math, glob, subprocess, hashlib, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); CACHE = os.environ.get('B3_CACHE', '/tmp/b3-cache'); P = C.c_void_p
class Mat(C.Structure): _fields_ = [('col', C.c_float*3)]+[(k, C.c_float) for k in ('rough', 'ior', 'coat', 'sheen', 'emit', 'bump', 'coatr')]+[('bsc', C.c_float*3), ('flat', C.c_int), ('vcol', C.c_int), ('Es', C.c_float*33)]
class Light(C.Structure): _fields_ = [(k, C.c_float*3) for k in 'cuvnL']+[(k, C.c_float) for k in ('hu', 'hv', 'area')]
class Obj(C.Structure): _fields_ = [('inv', C.c_float*12), ('skip', C.c_uint), ('col0', C.c_int)]
class In(C.Structure): _fields_ = [(k, C.c_int) for k in 'W H L bounces seed nv nt nvi nti nm nl no quality denoise'.split()]+[(k, P) for k in 'V T TN TC TO TM VI TI mats lights objs bn'.split()]+[(k, C.c_float*3) for k in ('cam', 'cx', 'cy', 'cz', 'world', 'ink')]+[('foot', C.c_float), ('frame', C.c_int), ('keep', C.c_int), ('VP', P), ('gid', P), ('BX', P), ('nb', C.c_int), ('react', C.c_int)]
so = None; CFG = {}; PAST = {}; GID = {}; LATE = {}; FRAME = [0, 0]   # pictures and samples since the shot started
def noise(n=128, seed=3):   # void and cluster: a square of blue noise that repeats without seams
    f = os.path.join(CACHE, 'blue%d.npy' % n)
    if os.path.exists(f): return np.load(f)
    r = np.random.default_rng(seed); d = np.minimum(np.arange(n), n-np.arange(n)); g = np.exp(-(d[:, None]**2+d[None]**2)/(2*1.5**2)); N = n*n; on = np.zeros((n, n), bool); on.flat[r.permutation(N)[:N//10]] = True; E = np.real(np.fft.ifft2(np.fft.fft2(on.astype(float))*np.fft.fft2(g))); sh = lambda p: np.roll(np.roll(g, p[0], 0), p[1], 1); at = lambda k: (k//n, k % n)
    while True:
        a = at(np.where(on, E, -1).argmax()); on[a] = False; E -= sh(a); b = at(np.where(on, 9e9, E).argmin()); on[b] = True; E += sh(b)
        if a == b: break
    R = np.zeros((n, n)); o2, E2, k = on.copy(), E.copy(), int(on.sum())
    for i in range(k-1, -1, -1): a = at(np.where(o2, E2, -1).argmax()); o2[a] = False; E2 -= sh(a); R[a] = i
    for i in range(k, N): b = at(np.where(on, 9e9, E).argmin()); on[b] = True; E += sh(b); R[b] = i
    R = ((R+.5)/N).astype('f4'); os.makedirs(os.path.dirname(f), exist_ok=True); np.save(f, R); return R
def forget(): PAST.clear(); LATE.clear(); FRAME[:] = [0, 0]   # a new shot starts: nothing before it
def changed(new, m=.30):   # boxes round the things that have just appeared, gone or become another: there the light of the last picture is no use (things that change in every picture, such as falling drops, do not count)
    B = []
    if not PAST: return B
    for k in new.keys()|PAST.keys():
        a, b = PAST.get(k), new.get(k)
        if a and b and len(a[0]) == len(b[0]) and len(a[1]) == len(b[1]): continue
        l = LATE.get(k, -99); LATE[k] = FRAME[0]
        if FRAME[0]-l > 3: v = np.concatenate([q[0] for q in (a, b) if q]); lo, hi = v.min(0), v.max(0); e = min(m, .5*float(np.linalg.norm(hi-lo))); B.append(np.concatenate([lo-e, hi+e]))
    return B
def library():   # built the first time, and again when its source changes: each version in a folder of its own, so that it never changes under a process that is using it
    src = [os.path.join(HERE, 'fast3d', x) for x in ('build.sh', 'fast3d.cpp', 'fast3d.ispc', 'split.py')]; d = os.path.join(CACHE, 'fast3d-'+hashlib.md5(b''.join(open(x, 'rb').read() for x in src)).hexdigest()[:10])
    if not os.path.exists(d):
        q = d+'.%d' % os.getpid(); r = subprocess.run(['bash', src[0], q], capture_output=True, text=True); assert r.returncode == 0, r.stdout+r.stderr
        try: os.rename(q, d)
        except OSError: shutil.rmtree(q)   # another process was quicker
    return os.path.join(d, 'fast3d.so')
def setup(w, h, spp=1, denoise=4, quality=1, bounces=2, oidn=True, keep=16, react=1):   # denoise: 4 fast, 5 balanced, 6 high, -1 none
    global so, BN
    if so is None: so = C.CDLL(library()); so.fr_buf.restype = C.POINTER(C.c_float); so.fr_buf.argtypes = [C.c_int]; assert [so.fr_sizes(k) for k in range(4)] == [C.sizeof(k) for k in (In, Mat, Light, Obj)], [so.fr_sizes(k) for k in range(4)]+[C.sizeof(k) for k in (In, Mat, Light, Obj)]; r = so.fr_open(next(iter(sum((glob.glob(os.path.join(p, 'bpy', 'lib', 'libOpenImageDenoise.so.2')) for p in sys.path), [])), 'libOpenImageDenoise.so.2').encode() if oidn else b''); assert r == 0, r; BN = np.ascontiguousarray(noise())
    CFG.update(w=w, h=h, spp=spp, denoise=denoise, quality=quality, bounces=bounces, keep=keep, react=react)
MT = {}
def material(m):   # Blender material → Mat (read once: the numbers do not change during a shot)
    k = m.name
    if k in MT: return MT[k]
    q = Mat(); n = m.node_tree.nodes; b = n.get('Principled BSDF')
    if b is None: e = next(x for x in n if x.type == 'EMISSION'); c = e.inputs['Color'].default_value; s = e.inputs['Strength'].default_value; q.col[:] = [c[i]*s for i in range(3)]; q.flat = 1
    else:
        g = lambda s: b.inputs[s].default_value; c = g('Base Color'); q.col[:] = c[:3]; q.rough = g('Roughness'); f0 = min(.99, .04*2*g('Specular IOR Level')); r = math.sqrt(f0); q.ior = (1+r)/(1-r); q.coat = g('Coat Weight'); q.coatr = g('Coat Roughness'); q.sheen = g('Sheen Weight'); q.emit = g('Emission Strength') if max(g('Emission Color')[:3]) > 0 else 0; q.vcol = int(b.inputs['Base Color'].is_linked)
        if b.inputs['Normal'].is_linked: u = b.inputs['Normal'].links[0].from_node; q.bump = u.inputs['Strength'].default_value; q.bsc[:] = [x for x in next(x for x in n if x.type == 'MAPPING').inputs['Scale'].default_value]
        so.fr_lut(C.byref(q))
    MT[k] = q; return q
def grab(o, me, M):   # one object in world coordinates
    n = len(me.vertices); v = np.empty(n*3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)@M[:3, :3].T+M[:3, 3]; me.calc_loop_triangles(); L = me.loop_triangles; k = len(L); t = np.empty(k*3, 'i4'); L.foreach_get('vertices', t); return v.astype('f4'), t.reshape(-1, 3), L, k
def uncut(o, v, t, n, M, d):   # beside a hole cut in a skin (the mouth), its normals are mixed with those of the wall of the hole and give black slivers: there, the flat one
    if not any(m.type == 'BOOLEAN' and m.show_render for m in o.modifiers): return n
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; g = np.cross(b-a, c-a)*(1 if d > 0 else -1); l = np.linalg.norm(g, axis=1, keepdims=True); g = g/(l+1e-20); r = (a+b+c)/3-M[:3, 3]; skin = ((g*r).sum(1) > .5*np.linalg.norm(r, axis=1)) & (l[:, 0] > 1e-12)
    g = np.repeat(g, 3, 0); bad = np.repeat(skin, 3) & ((n*g).sum(1) < .97); n[bad] = g[bad]; return n
def gather():
    t0 = time.time(); S = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); t1 = time.time(); cam = S.camera; CM = np.array(cam.matrix_world); org = CM[:3, 3]; V, T, TN, TC, TO, TM, VI, TI, OB, ML, VP, GI, NEW = [], [], [], [], [], [], [], [], [], {}, [], [], {}; nv = nvi = nt = nc = 0; W, H = CFG['w'], CFG['h']
    lamps = [o for o in S.objects if o.type == 'LIGHT' and not o.hide_render]; skip = {}
    for i, l in enumerate(lamps):
        c = l.light_linking.receiver_collection
        if c:
            for x in c.all_objects: skip[x.name] = skip.get(x.name, 0)|1 << i
    for o in S.objects:
        if o.hide_render or o.type not in ('MESH', 'FONT'): continue
        e = o.evaluated_get(dg); me = e.data if o.type == 'MESH' else e.to_mesh(); M = np.array(o.matrix_world); ink = o.name.endswith('#ink')
        if not len(me.polygons): continue
        v, t, L, k = grab(o, me, M); d = np.linalg.det(M[:3, :3])
        if ink:   # only the far side of the outline shell
            a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; q = ((org-a)*np.cross(b-a, c-a)).sum(1)*(1 if d > 0 else -1) > 0; t = t[q]
            if len(t): VI.append(v); TI.append(t+nvi); nvi += len(v)
            continue
        j = np.empty(k*3, 'i4'); L.foreach_get('loops', j); n = np.empty(len(me.loops)*3, 'f4'); me.corner_normals.foreach_get('vector', n); n = n.reshape(-1, 3)[j]@np.linalg.inv(M[:3, :3]).astype('f4'); n /= np.linalg.norm(n, axis=1, keepdims=True)+1e-12; n = uncut(o, v, t, n, M, d); mi = np.empty(k, 'i4'); L.foreach_get('material_index', mi); ms = [material(x) if x else None for x in me.materials] or [None]; gi = []
        for x, y in zip(me.materials, ms): gi.append(ML.setdefault(x.name, (len(ML), y))[0] if x else 0)
        tm = np.array(gi, 'i4')[np.minimum(mi, len(gi)-1)]; ob = Obj(); ob.inv[:] = np.linalg.inv(M)[:3].ravel(); ob.skip = skip.get(o.name, 0); ob.col0 = -1; a = me.color_attributes.get('Col')
        if a is not None and any(y and y.vcol for y in ms): c = np.empty(len(a.data)*4, 'f4'); a.data.foreach_get('color', c); c = c.reshape(-1, 4)[:, :3]; ob.col0 = nt-nc; TC.append(c[j] if a.domain == 'CORNER' else c[t.ravel()]); nc += k
        b4 = PAST.get(o.name); VP.append(v if b4 is None else b4[0] if len(b4[0]) == len(v) and len(b4[1]) == len(t) and np.array_equal(b4[1], t) else (v@(Q := b4[2]@np.linalg.inv(M))[:3, :3].T+Q[:3, 3]).astype('f4')); GI.append(GID.setdefault(o.name, len(GID)) if b4 is not None or not PAST else -2-len(GI)); NEW[o.name] = (v, t, M); V.append(v); T.append(t+nv); TN.append(n); TO.append(np.full(k, len(OB), 'i4')); TM.append(tm); OB.append(ob); nv += len(v); nt += k
        if o.type == 'FONT': e.to_mesh_clear()
    z = lambda L, s, t: np.ascontiguousarray(np.concatenate(L+[np.zeros(s, t)]), dtype=t) if L else np.zeros(s, t)   # one row more: the ray tracer reads 16 bytes at a time
    I = In(); L = max(CFG['spp'], 8 >> FRAME[0]) if CFG['keep'] else CFG['spp']; I.W, I.H, I.L, I.bounces, I.seed, I.quality, I.denoise = W, H, L, CFG['bounces'], FRAME[1], CFG['quality'], CFG['denoise']; keep = dict(V=z(V, (1, 3), 'f4'), T=z(T, (1, 3), 'i4'), TN=z(TN, (3, 3), 'f4'), TC=z(TC, (3, 3), 'f4'), TO=z(TO, (1,), 'i4'), TM=z(TM, (1,), 'i4'), VI=z(VI, (1, 3), 'f4'), TI=z(TI, (1, 3), 'i4'), bn=BN, VP=z(VP, (1, 3), 'f4'), gid=z([np.array(GI, 'i4')], (1,), 'i4')); BX = changed(NEW); keep['BX'] = np.ascontiguousarray(np.array(BX+[[0]*6], 'f4')); I.nb = len(BX); I.react = CFG['react']; PAST.clear(); PAST.update(NEW); I.frame = FRAME[0]; I.keep = CFG['keep']; FRAME[0] += 1; FRAME[1] += L; I.nv, I.nt, I.nvi, I.nti = nv, nt, nvi, sum(len(x) for x in TI)
    for k, x in keep.items(): setattr(I, k, x.ctypes.data)
    mats = (Mat*max(1, len(ML)))(*[m for _, m in ML.values()]); obs = (Obj*len(OB))(*OB); ls = (Light*max(1, len(lamps)))(); I.nm, I.no, I.nl = len(ML), len(OB), len(lamps)
    for l, q in zip(lamps, ls):
        M = np.array(l.matrix_world); R = M[:3, :3]/np.linalg.norm(M[:3, :3], axis=0); s = l.data.size; q.c[:] = M[:3, 3]; q.u[:] = R[:, 0]; q.v[:] = R[:, 1]; q.n[:] = -R[:, 2]; q.hu = q.hv = s/2; q.area = s*s; q.L[:] = [x*l.data.energy/(math.pi*s*s) for x in l.data.color]
    I.mats, I.objs, I.lights = C.addressof(mats), C.addressof(obs), C.addressof(ls); w = S.world.node_tree.nodes['Background'].inputs; I.world[:] = [x*w[1].default_value for x in w[0].default_value[:3]]; I.ink[:] = [((int(h, 16)/255+.055)/1.055)**2.4 for h in ('1A', '10', '14')]
    k = cam.data.sensor_height/2/cam.data.lens; f = 2*k/H; I.foot = f; I.cam[:] = org; I.cx[:] = CM[:3, 0]*f; I.cy[:] = CM[:3, 1]*f; I.cz[:] = -CM[:3, 2]; return I, (keep, mats, obs, ls), (t1-t0, time.time()-t1)
def draw():
    I, keep, ts = gather(); out = np.empty((I.H, I.W, 3), 'u1'); tm = (C.c_double*9)(); r = so.fr_render(C.byref(I), out.ctypes.data_as(P), tm); assert r == 0; return out, dict(update=ts[0], gather=ts[1], **dict(zip(('tree', 'look', 'edges', 'light', 'rest', 'clean', 'save', 'points', 'edge'), tm)))
def buf(k): return np.ctypeslib.as_array(so.fr_buf(k), (CFG['h'], CFG['w'], 3) if k < 4 else (CFG['h'], CFG['w'])).copy()   # 0 light, 1 colour, 2 normals, 3 cleaned, 4 pictures remembered, 5 how much of the new light was taken
