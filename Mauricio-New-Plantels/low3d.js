// low3d.js: a small 3D renderer for the 2D canvas, in the "toon 3D" look of the @CapaOcultaYT shorts
// (3D models with two flat tones, a dark outline, halftone dots in the shadows and a blue fog under water).
//
//   const cam = L3.cam([0, 1, -6], [0, .5, 0], 40);          // position, point looked at, vertical field of view (degrees)
//   L3.sea(c, cam, env, t);                                  // water, sea floor and far ridges, row by row
//   L3.render(c, [{parts:[{mesh, M}], line:4}], cam, env);   // meshes, sorted back to front, with outlines
//
// Meshes are {v:[x,y,z, ...], f:[[i,j,k,(l)], ...], c:[[r,g,b] per face] | col:[r,g,b], two:bool}. M is a 3x4 matrix (L3.M).
// Units are metres; y is up. The camera looks along +z in its own space. Used by dunk3d-art.js.
(function(){
'use strict';
const W = 1080, H = 1920;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a)*k;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scl = (a, s) => [a[0]*s, a[1]*s, a[2]*s];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = len(a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
const vmix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function rgb(h){ if (Array.isArray(h)) return h; h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
const css = (c, a) => a == null || a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
function rng(seed){ let s = (seed*9301 + 49297) % 233280; return () => (s = (s*9301 + 49297) % 233280)/233280; }
function hash(i, j = 0){ const s = Math.sin(i*127.1 + j*311.7)*43758.5453; return s - Math.floor(s); }

// ---------- 3x4 matrices, row-major: [r00 r01 r02 tx, r10 r11 r12 ty, r20 r21 r22 tz]
const M = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  mul(A, B){ const r = new Array(12);
    for (let i = 0; i < 3; i++){ const a0 = A[i*4], a1 = A[i*4 + 1], a2 = A[i*4 + 2];
      r[i*4] = a0*B[0] + a1*B[4] + a2*B[8]; r[i*4 + 1] = a0*B[1] + a1*B[5] + a2*B[9]; r[i*4 + 2] = a0*B[2] + a1*B[6] + a2*B[10];
      r[i*4 + 3] = a0*B[3] + a1*B[7] + a2*B[11] + A[i*4 + 3]; }
    return r; },
  T: (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z],
  S: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0],
  RX: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; },
  RY: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; },
  RZ: a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; },
  chain(...ms){ return ms.reduce((a, b) => M.mul(a, b)); },   // M.chain(T, R, S): S is applied first
  ap: (A, x, y, z) => [A[0]*x + A[1]*y + A[2]*z + A[3], A[4]*x + A[5]*y + A[6]*z + A[7], A[8]*x + A[9]*y + A[10]*z + A[11]],
  apN: (A, x, y, z) => [A[0]*x + A[1]*y + A[2]*z, A[4]*x + A[5]*y + A[6]*z, A[8]*x + A[9]*y + A[10]*z],
};

// ---------- camera
// cam(position, look-at point, vertical fov in degrees, {roll}) -> {e, r, u, f, F, cx, cy, near}. Roll is applied by the caller
// as a 2D rotation of the whole frame (see L3.rollFrame), which keeps the row-by-row sea exact.
function cam(e, look, fov = 40, o = {}){
  const f = norm(sub(look, e)); let r = cross([0, 1, 0], f); if (len(r) < 1e-6) r = [1, 0, 0]; r = norm(r); const u = cross(f, r);
  return {e, f, r, u, F: (H/2)/Math.tan(fov*Math.PI/360), cx: W/2 + (o.dx || 0), cy: H/2 + (o.dy || 0), near: o.near || .03, roll: o.roll || 0, fov};
}
const toCam = (C, p) => { const d = [p[0] - C.e[0], p[1] - C.e[1], p[2] - C.e[2]]; return [dot(d, C.r), dot(d, C.u), dot(d, C.f)]; };
const projC = (C, q) => [C.cx + q[0]*C.F/q[2], C.cy - q[1]*C.F/q[2], q[2]];
const proj = (C, p) => projC(C, toCam(C, p));
function rollFrame(c, C){ if (!C.roll) return; c.translate(W/2, H/2); c.rotate(C.roll); c.translate(-W/2, -H/2); }

// camera keys: [t, pos, look, fov, ease('io'|'o'|'i'|'l'), cut(true = jump here)]. Returns {p, l, fov}
const EASE = {io: k => k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2, o: k => 1 - Math.pow(1 - k, 3), i: k => k*k*k, l: k => k,
  oo: k => 1 - Math.pow(1 - k, 5)};
function keys(t, K){
  if (t <= K[0][0]) return {p: K[0][1], l: K[0][2], fov: K[0][3]};
  for (let i = 0; i < K.length - 1; i++){ const a = K[i], b = K[i + 1];
    if (t < b[0]){ if (b[5]) return {p: a[1], l: a[2], fov: a[3]};
      const k = (EASE[b[4] || 'io'])((t - a[0])/(b[0] - a[0]));
      return {p: vmix(a[1], b[1], k), l: vmix(a[2], b[2], k), fov: lerp(a[3], b[3], k)}; } }
  const z = K[K.length - 1]; return {p: z[1], l: z[2], fov: z[3]};
}

// ---------- mesh builders
// loft(nu, nv, fn): rings along u (0..1, nu+1 rings) of nv points around (v = 0..1, closed). fn(u, v) -> [x, y, z].
// Faces carry fu = [u, v] at their centre (for colouring). Rings of radius 0 close the ends.
function loft(nu, nv, fn, o = {}){
  const v = [], f = [], fu = [], vs = o.v0 ?? 0, ve = o.v1 ?? 1, closed = o.open ? 0 : 1;
  const nvv = closed ? nv : nv + 1;
  for (let i = 0; i <= nu; i++) for (let j = 0; j < nvv; j++){ const p = fn(i/nu, lerp(vs, ve, j/nv)); v.push(p[0], p[1], p[2]); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){
    const j2 = closed ? (j + 1) % nv : j + 1, a = i*nvv + j, b = (i + 1)*nvv + j, cc = (i + 1)*nvv + j2, d = i*nvv + j2;
    f.push(o.flip ? [a, d, cc, b] : [a, b, cc, d]); fu.push([(i + .5)/nu, lerp(vs, ve, (j + .5)/nv)]);
  }
  return {v, f, fu, nu, nv: nvv};
}
function poly(pts){ const v = []; for (const p of pts) v.push(p[0], p[1], p[2]); return {v, f: [pts.map((_, i) => i)], two: true}; }
function box(w, h, d){ const x = w/2, y = h/2, z = d/2;
  const v = [-x, -y, -z, x, -y, -z, x, y, -z, -x, y, -z, -x, -y, z, x, -y, z, x, y, z, -x, y, z];
  return {v, f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4]]}; }
function cyl(r0, r1, h, n = 10, o = {}){ // along +y from 0 to h; caps
  const m = loft(1, n, (u, vv) => { const a = vv*Math.PI*2, r = lerp(r0, r1, u); return [Math.cos(a)*r, u*h, Math.sin(a)*r]; });
  if (!o.noCap){ const b = [], t = []; for (let j = 0; j < n; j++){ b.push(j); t.push(n + j); } m.f.push(b, t.reverse()); m.fu.push([0, 0], [1, 0]); }
  return m; }
function sphere(r, nu = 8, nv = 12, fn){ return loft(nu, nv, (u, vv) => { const th = u*Math.PI, ph = vv*Math.PI*2;
  let p = [Math.sin(th)*Math.cos(ph)*r, -Math.cos(th)*r, Math.sin(th)*Math.sin(ph)*r]; if (fn) p = fn(p, u, vv); return p; }); }
// vertex normals (averaged face normals), for the outline hull
function vnormals(m){
  const n = new Float64Array(m.v.length);
  for (const fc of m.f){ const nn = newell(fc.map(i => [m.v[i*3], m.v[i*3 + 1], m.v[i*3 + 2]]));
    for (const i of fc){ n[i*3] += nn[0]; n[i*3 + 1] += nn[1]; n[i*3 + 2] += nn[2]; } }
  for (let i = 0; i < n.length; i += 3){ const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
function newell(P){ let x = 0, y = 0, z = 0;
  for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length]; x += (a[1] - b[1])*(a[2] + b[2]); y += (a[2] - b[2])*(a[0] + b[0]); z += (a[0] - b[0])*(a[1] + b[1]); }
  return [x, y, z]; }

// ---------- halftone dots (screen space), for the shadow side
let DOTS = null;
function dots(c){ if (DOTS) return DOTS; const cv = document.createElement('canvas'); cv.width = cv.height = 12; const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.beginPath(); g.arc(3, 3, 1.9, 0, Math.PI*2); g.arc(9, 9, 1.9, 0, Math.PI*2); g.fill(); DOTS = c.createPattern(cv, 'repeat'); return DOTS; }

// ---------- environment defaults (under water)
const ENV = {
  light: norm([.35, 1, .55]),      // direction towards the light (world)
  th: .12,                          // toon threshold
  shadowK: .66, shadowTint: rgb('#1d3e66'), dotA: .16,
  fog: rgb('#3f7aa6'), fogD: 14, fogMax: .92,
  deep: rgb('#164f80'), up: rgb('#4c95c0'), surf: rgb('#9fd9ee'),
  sand: rgb('#7aa0ad'), sandFar: rgb('#557a8e'),
  groundY: 0, surfY: null,
  line: rgb('#14263a'),
};
const fogK = (env, z) => clamp(1 - Math.exp(-Math.max(0, z)/env.fogD))*env.fogMax;

function shade(env, base, lam, z, o = {}){
  const lit = lam > (o.th ?? env.th);
  let col = lit ? (lam > .82 && o.hi !== false ? vmix(base, [255, 255, 255], .06) : base) : vmix(scl(base, env.shadowK), env.shadowTint, .18);
  if (o.emit) col = vmix(col, o.emit, o.emitK ?? .6);
  const fk = fogK(env, z); return {col: vmix(col, env.fog, fk), lit, fk};
}

// ---------- clipping against the near plane (camera space)
function clipNear(P, near){
  let inside = 0; for (const p of P) if (p[2] >= near) inside++;
  if (inside === P.length) return P; if (!inside) return null;
  const out = [];
  for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], ai = a[2] >= near, bi = b[2] >= near;
    if (ai) out.push(a);
    if (ai !== bi){ const k = (near - a[2])/(b[2] - a[2]); out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), near]); } }
  return out.length >= 3 ? out : null;
}

// ---------- render a list of objects
// obj: {parts:[{mesh, M, col?, emit?, emitK?, alpha?}], line: outline px (0 = none), lineCol, z: sort override,
//       zb: sort bias (m), draw: custom fn(c, cam, env) for sprites (with z or at: world point)}
function render(c, objs, C, env = ENV, o = {}){
  const Lc = [dot(env.light, C.r), dot(env.light, C.u), dot(env.light, C.f)];
  const items = objs.filter(Boolean).map(ob => {
    let z = ob.z;
    if (z == null){ const at = ob.at || (ob.parts && ob.parts[0] ? [ob.parts[0].M[3], ob.parts[0].M[7], ob.parts[0].M[11]] : [0, 0, 0]); z = toCam(C, at)[2]; }
    return {ob, z: z + (ob.zb || 0)};
  }).sort((a, b) => b.z - a.z);
  const pat = dots(c);
  for (const {ob} of items){
    if (ob.draw){ ob.draw(c, C, env); continue; }
    drawObj(c, ob, C, env, Lc, pat);
  }
}

function drawObj(c, ob, C, env, Lc, pat){
  const back = [], hull = [], front = [], line = ob.line ?? 0, lineCol = ob.lineCol ? rgb(ob.lineCol) : env.line;
  let zc = 0, nz = 0;
  const parts = ob.parts.map(pt => {
    const m = pt.mesh, A = pt.M, n = m.v.length/3, Q = new Array(n);
    for (let i = 0; i < n; i++){ const w = M.ap(A, m.v[i*3], m.v[i*3 + 1], m.v[i*3 + 2]); Q[i] = toCam(C, w); if (!m.two){ zc += Q[i][2]; nz++; } }
    return {pt, m, Q};
  });
  zc = nz ? zc/nz : (parts[0] ? parts[0].Q[0][2] : 0);
  for (const {pt, m, Q} of parts){
    const base = pt.col ? rgb(pt.col) : m.col ? rgb(m.col) : [200, 200, 200];
    const hullOn = line > 0 && !m.two && !pt.noLine;
    let NV = null, QH = null;
    if (hullOn){ NV = m._vn || (m._vn = vnormals(m)); QH = new Array(Q.length);
      for (let i = 0; i < Q.length; i++){ const nw = M.apN(pt.M, NV[i*3], NV[i*3 + 1], NV[i*3 + 2]), nc = norm([dot(nw, C.r), dot(nw, C.u), dot(nw, C.f)]), q = Q[i], w = line*Math.max(q[2], C.near)/C.F*(pt.lineMul || 1);
        QH[i] = [q[0] + nc[0]*w, q[1] + nc[1]*w, q[2] + nc[2]*w]; } }
    for (let fi = 0; fi < m.f.length; fi++){
      const fc = m.f[fi]; let P = fc.map(i => Q[i]);
      const nn = newell(P), nl = len(nn); if (nl < 1e-12) continue;
      const nrm = [nn[0]/nl, nn[1]/nl, nn[2]/nl];
      let cz = 0, cx = 0, cy = 0; for (const p of P){ cx += p[0]; cy += p[1]; cz += p[2]; } cx /= P.length; cy /= P.length; cz /= P.length;
      const facing = nrm[0]*cx + nrm[1]*cy + nrm[2]*cz < 0;
      if (hullOn){ const PH = fc.map(i => QH[i]), nh = newell(PH); let hx = 0, hy = 0, hz = 0; for (const p of PH){ hx += p[0]; hy += p[1]; hz += p[2]; }
        if (nh[0]*hx + nh[1]*hy + nh[2]*hz > 0){ const fk = fogK(env, hz/PH.length); hull.push({P: PH, z: hz/PH.length, fill: css(vmix(lineCol, env.fog, fk*.92), pt.alpha), seam: true}); } }
      if (!facing && !m.two) continue;
      const nf = facing ? nrm : [-nrm[0], -nrm[1], -nrm[2]];
      if (m.cull && !facing) continue;
      const lam = -(nf[0]*Lc[0] + nf[1]*Lc[1] + nf[2]*Lc[2]) * -1;
      const fcol = m.c && !pt.mono ? (m.c[fi] ? rgb(m.c[fi]) : base) : base;
      const sh = shade(env, fcol, lam, cz, {emit: pt.emit && rgb(pt.emit), emitK: pt.emitK, th: pt.th, hi: pt.hi});
      const it = {P, z: cz - (m.bias ? m.bias[fi] || 0 : 0) - (pt.bias || 0), fill: css(sh.col, pt.alpha), dots: !sh.lit && !pt.noDots ? (1 - sh.fk)*env.dotA : 0, seam: !m.two || pt.seam,
        stroke: (m.two || pt.stroke) && line > 0 && !pt.noLine ? css(vmix(lineCol, env.fog, sh.fk*.92), pt.alpha) : null, lw: line*(pt.lineMul || 1)};
      if (m.two && cz > zc + (pt.behindEps ?? .02) && !pt.front) back.push(it); else front.push(it);
    }
  }
  const draw = L => { L.sort((a, b) => b.z - a.z); for (const it of L) face(c, C, it, pat); };
  draw(back); draw(hull); draw(front);
}

function face(c, C, it, pat){
  const P = clipNear(it.P, C.near); if (!P) return;
  const S = P.map(q => projC(C, q));
  let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
  for (const s of S){ if (s[0] < minx) minx = s[0]; if (s[0] > maxx) maxx = s[0]; if (s[1] < miny) miny = s[1]; if (s[1] > maxy) maxy = s[1]; }
  if (maxx < -600 || minx > W + 600 || maxy < -600 || miny > H + 600) return;
  c.beginPath(); c.moveTo(S[0][0], S[0][1]); for (let i = 1; i < S.length; i++) c.lineTo(S[i][0], S[i][1]); c.closePath();
  c.fillStyle = it.fill; c.fill();
  if (it.seam){ c.strokeStyle = it.fill; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke(); }
  if (it.dots > .005){ c.save(); c.globalAlpha *= it.dots; c.fillStyle = pat; c.fill(); c.restore(); }
  if (it.stroke){ c.strokeStyle = it.stroke; c.lineWidth = it.lw; c.lineJoin = 'round'; c.stroke(); }
}

// ---------- the sea, row by row: water above, sea floor below (fogged by depth), optional surface, far ridges
// env.groundY: floor height; env.surfY: surface height (null = none). o.ridges: [{R, h, seed, col?}] around o.center.
function sea(c, C, env = ENV, t = 0, o = {}){
  const step = 4, y0 = -500, y1 = H + 500, x0 = -500, x1 = W + 500;
  for (let y = y0; y < y1; y += step){
    const dy = (C.cy - (y + step/2))/C.F;  // camera-space ray (0, dy, 1)
    const dwy = C.u[1]*dy + C.f[1];           // world y of the ray (no roll)
    let col;
    if (dwy < -1e-4 && C.e[1] > env.groundY){ const tz = (env.groundY - C.e[1])/dwy;  // z depth of the hit
      const far = clamp(tz/60), base = vmix(env.sand, env.sandFar, far);
      col = vmix(base, env.fog, fogK(env, tz));
    } else if (env.surfY != null && dwy > 1e-4 && C.e[1] < env.surfY){ const tz = (env.surfY - C.e[1])/dwy;
      col = vmix(env.surf, env.up, clamp(fogK(env, tz)*1.05));
    } else { const el = clamp(dwy*1.6 + .35); col = vmix(env.deep, env.up, el); col = vmix(col, env.fog, .35*(1 - Math.abs(dwy))); }
    c.fillStyle = css(col); c.fillRect(x0, y, x1 - x0, step + 1);
  }
  if (o.ridges) for (const R of o.ridges) ridge(c, C, env, R, o.center || [0, 0, 0]);
}
function ridge(c, C, env, R, ctr){
  const n = 90, pts = [];
  for (let i = 0; i <= n; i++){ const a = i/n*Math.PI*2, r = R.R*(1 + .12*Math.sin(a*3 + R.seed));
    const h = R.h*(.55 + .45*Math.sin(a*5 + R.seed*2) + .25*Math.sin(a*11 + R.seed*5) + .15*Math.sin(a*23 + R.seed));
    pts.push([ctr[0] + Math.cos(a)*r, env.groundY + Math.max(0, h), ctr[2] + Math.sin(a)*r], [ctr[0] + Math.cos(a)*r, env.groundY - .01, ctr[2] + Math.sin(a)*r]); }
  const col = R.col ? rgb(R.col) : vmix(env.sandFar, env.fog, .2);
  for (let i = 0; i < n; i++){ const q = [pts[i*2], pts[i*2 + 2], pts[i*2 + 3], pts[i*2 + 1]].map(p => toCam(C, p));
    if (q.some(p => p[2] < 1)) continue; const z = (q[0][2] + q[1][2])/2;
    const S = q.map(p => projC(C, p)); if (Math.max(...S.map(s => s[0])) < -400 || Math.min(...S.map(s => s[0])) > W + 400) continue;
    c.beginPath(); c.moveTo(S[0][0], S[0][1]); for (let k = 1; k < 4; k++) c.lineTo(S[k][0], S[k][1]); c.closePath();
    c.fillStyle = css(vmix(col, env.fog, fogK(env, z)*.85)); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 1.5; c.stroke(); }
}

// caustic network on a horizontal plane (the floor, or the surface seen from below)
function caustics(c, C, env, t, o = {}){
  const s = o.cell || .9, n = o.n || 26, cx = Math.round((o.center ? o.center[0] : C.e[0])/s), cz = Math.round((o.center ? o.center[2] : C.e[2])/s), y = o.y ?? env.groundY + .002;
  const P = (i, j) => { const ii = i + cx, jj = j + cz;
    return [ii*s + (hash(ii, jj) - .5)*s*.8 + Math.sin(t*1.1 + ii*.7 + jj*1.3)*s*.18, y, jj*s + (hash(jj, ii + 7) - .5)*s*.8 + Math.cos(t*.9 + jj*.8 + ii*1.1)*s*.18]; };
  const buckets = new Map(), base = o.col ? rgb(o.col) : [215, 240, 250];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++){
    const a = P(i, j);
    for (const b of [P(i + 1, j), P(i, j + 1)]){
      const qa = toCam(C, a), qb = toCam(C, b); if (qa[2] < C.near*4 || qb[2] < C.near*4) continue;
      const z = (qa[2] + qb[2])/2, al = (1 - fogK(env, z))*(o.a ?? .35); if (al < .02) continue;
      const sa = projC(C, qa), sb = projC(C, qb);
      if ((sa[0] < -50 && sb[0] < -50) || (sa[0] > W + 50 && sb[0] > W + 50) || (sa[1] < -50 && sb[1] < -50) || (sa[1] > H + 50 && sb[1] > H + 50)) continue;
      const w = clamp(s*.035*C.F/z, .6, 6), key = Math.round(al*10) + '|' + Math.round(w*2);
      let B = buckets.get(key); if (!B){ B = {al: Math.round(al*10)/10, w: Math.round(w*2)/2, segs: []}; buckets.set(key, B); }
      const mx = (sa[0] + sb[0])/2 + (sb[1] - sa[1])*.18*Math.sin(t*1.7 + i*1.3 + j*.7), my = (sa[1] + sb[1])/2 - (sb[0] - sa[0])*.18*Math.sin(t*1.7 + i*1.3 + j*.7);
      B.segs.push(sa, [mx, my], sb);
    } }
  c.save(); c.lineCap = 'round';
  for (const B of buckets.values()){ c.strokeStyle = css(base, B.al); c.lineWidth = B.w; c.beginPath();
    for (let k = 0; k < B.segs.length; k += 3){ c.moveTo(B.segs[k][0], B.segs[k][1]); c.quadraticCurveTo(B.segs[k + 1][0], B.segs[k + 1][1], B.segs[k + 2][0], B.segs[k + 2][1]); } c.stroke(); }
  c.restore();
}

// a flat decal on the floor (sand patch, shadow): ellipse in world space
function decal(c, C, env, x, z, rx, rz, col, a = 1, rot = 0){
  const pts = []; for (let i = 0; i < 20; i++){ const k = i/20*Math.PI*2, ex = Math.cos(k)*rx, ez = Math.sin(k)*rz;
    const q = toCam(C, [x + ex*Math.cos(rot) - ez*Math.sin(rot), env.groundY + .003, z + ex*Math.sin(rot) + ez*Math.cos(rot)]); if (q[2] < C.near) return; pts.push(q); }
  const zz = pts.reduce((s, p) => s + p[2], 0)/pts.length; const S = pts.map(q => projC(C, q));
  c.save(); c.globalAlpha *= a*(1 - fogK(env, zz)); c.fillStyle = css(rgb(col)); c.beginPath(); S.forEach((s, i) => i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1])); c.closePath(); c.fill(); c.restore();
}

window.L3 = {W, H, M, rgb, css, vmix, clamp, lerp, sub, add, scl, dot, cross, len, norm, rng, hash, EASE,
  cam, toCam, projC, proj, rollFrame, keys, loft, poly, box, cyl, sphere, vnormals, newell, ENV, fogK, shade, render, drawObj, face, sea, ridge, caustics, decal};
})();
