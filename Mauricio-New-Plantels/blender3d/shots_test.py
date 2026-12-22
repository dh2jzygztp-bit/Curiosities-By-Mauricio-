
def ez(u): u = max(0, min(1, u)); return u*u*(3-2*u)
def out(u): u = max(0, min(1, u)); return 1-(1-u)**3
def lerp(a, b, u): return tuple(x*(1-u)+y*u for x, y in zip(a, b))
A, B = 1.38, 2.55   # shot cuts (s): GUILLOTINE | and that really happened | this is ALLOSAURUS
def shot(t):
    n = len(JT); pit = [0]*n; yaw = [0]*n; br = math.sin(t*3.1); root = Matrix.Translation((0, 0, .03*br))
    for i in range(HIP-1, -1, -1): yaw[i] = 9*math.sin(t*2.6 - (HIP-i)*.55); pit[i] = 2.5*math.sin(t*2.1 - i*.5)
    if t < A:   # the jaws open wide, seen from the front corner
        g = out((t-.5)/.22); w = ez((t-.25)/.25)*(1-g); jaw = 5+58*g+2.5*g*math.sin(t*40); pit[7], pit[8] = 6*w-7*g, 8*w-9*g; yaw[8] = -14; hp = 6*w-16*g; hy = -16; cam = lerp((7.9, -6.0, 3.5), (6.9, -4.7, 3.7), ez(t/A)); tgt = (3.55, -.35, 4.28-.12*g); lens = 42
    elif t < B:   # turns its head and stares
        u = ez((t-A)/.55); v = (t-A)/(B-A); jaw = 3+2*math.sin(t*3); pit[7] = 7; pit[8] = 9; yaw[8] = -7*u; hp = 9-3*u; hy = -4-9*u; cam = lerp((6.6, -5.7, 3.5), (5.5, -4.3, 3.7), ez(v)); tgt = lerp((3.75, -.2, 3.8), (3.75, -.25, 3.9), v); lens = 44
    else:   # the whole animal, orbit, roar on the name
        v = t-B; g = out((v-.42)/.2)*(1-ez((v-1.35)/.3)); w = ez((v-.1)/.3)*(1-out((v-.42)/.2)); jaw = 6+46*g+2*g*math.sin(t*42); pit[6] = -4*g+3*w; pit[7] = 7*w-10*g; pit[8] = 8*w-10*g; hp = 5*w-12*g; hy = -10; yaw[8] = -10; an = math.radians(-64+22*ez(v/1.7)); R = 15; cam = (.6+R*math.cos(an), R*math.sin(an), 1.7); tgt = (1.0, 0, 3.1); lens = 37
    G = pose(pit, yaw, root); HEAD.matrix_world = G[-1] @ Matrix.Translation((JT[-1][0], 0, JT[-1][1])) @ Euler((0, math.radians(hp), math.radians(hy))).to_matrix().to_4x4(); JAW.rotation_euler = (0, math.radians(jaw), 0); cam_ = V(cam)
    k = 0
    for t0_ in ((.5, B+.42)): d = t-t0_; k += math.exp(-d*7) if 0 <= d < .7 else 0
    cam_ += V((0, .03*math.sin(t*61)*k, .05*math.sin(t*53)*k)); co.data.lens = lens; look(cam_, tgt)
for i, t in enumerate(T):
    f = OUT if len(T) == 1 else OUT.replace('.png', '_%04d.png' % round(t*15))
    shot(t); S.render.filepath = f; t1 = time.time(); bpy.ops.render.render(write_still=True); print('frame %.1fs' % (time.time()-t1), flush=True)
