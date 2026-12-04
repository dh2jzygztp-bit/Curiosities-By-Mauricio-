'use strict';
// ============================================================
//  Tiny 3D engine for a "2D characters in a 3D world" look.
//  Real perspective camera (lookAt + roll + zoom), near-plane
//  clipping, convex meshes with flat shading, billboards and a
//  painter's queue. No blur anywhere: depth comes from scale,
//  parallax, occlusion and a light atmospheric tint.
// ============================================================
const W = 1080, H = 1920;
const NEAR = 0.25;
const V3 = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  len:a=>Math.hypot(a[0],a[1],a[2]), norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
};
let CAM = null;
function camLook(from, to, o = {}){
  const f = V3.norm(V3.sub(to, from));
  let r = V3.cross(f, [0,1,0]);
  if (V3.len(r) < 1e-4) r = V3.cross(f, [0,0,1]);
  r = V3.norm(r); const u = V3.cross(r, f);
  CAM = {p:from, f, r, u, F:1000*(o.zoom||1), roll:o.roll||0, fog:o.fog||null};
  return CAM;
}
// orbit helper: target, distance, yaw angle (around Y), elevation angle
function camOrbit(target, dist, yaw, elev, o = {}){
  const from = [target[0]+Math.cos(yaw)*Math.cos(elev)*dist, target[1]+Math.sin(elev)*dist, target[2]+Math.sin(yaw)*Math.cos(elev)*dist];
  return camLook(from, target, o);
}
function toCam(p){ const d = V3.sub(p, CAM.p); return [V3.dot(d,CAM.r), V3.dot(d,CAM.u), V3.dot(d,CAM.f)]; }
function projC(q){ const s = CAM.F/q[2]; return {x:W/2 + q[0]*s, y:H/2 - q[1]*s, s, z:q[2]}; }
function proj(p){ const q = toCam(p); if (q[2] < NEAR) return null; return projC(q); }
function clipNear(qs){
  const out = [];
  for (let i = 0; i < qs.length; i++){
    const a = qs[i], b = qs[(i+1)%qs.length];
    const ia = a[2] >= NEAR, ib = b[2] >= NEAR;
    if (ia) out.push(a);
    if (ia !== ib){ const t = (NEAR - a[2])/(b[2]-a[2]); out.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, NEAR]); }
  }
  return out;
}
function polyPath(c, pts3){
  const qs = clipNear(pts3.map(toCam)); if (qs.length < 3) return false;
  c.beginPath(); qs.forEach((q,i)=>{ const p = projC(q); i ? c.lineTo(p.x,p.y) : c.moveTo(p.x,p.y); }); c.closePath(); return true;
}
function poly3(c, pts3, fill, stroke, lw){
  if (!polyPath(c, pts3)) return;
  if (fill){ c.fillStyle = fill; c.fill(); }
  if (stroke){ c.strokeStyle = stroke; c.lineWidth = lw||3; c.lineJoin='round'; c.stroke(); }
}
function line3(c, a, b, wWorld, col, minW = 1){
  let qa = toCam(a), qb = toCam(b);
  const NL = Math.max(NEAR, Math.min(3, wWorld*20));   // thick lines are not drawn right at the lens
  if (qa[2] < NL && qb[2] < NL) return;
  if (qa[2] < NL){ const t=(NL-qa[2])/(qb[2]-qa[2]); qa=[qa[0]+(qb[0]-qa[0])*t,qa[1]+(qb[1]-qa[1])*t,NL]; }
  if (qb[2] < NL){ const t=(NL-qb[2])/(qa[2]-qb[2]); qb=[qb[0]+(qa[0]-qb[0])*t,qb[1]+(qa[1]-qb[1])*t,NL]; }
  // split long receding lines so the width follows perspective along the line
  const zr = Math.max(qa[2], qb[2]) / Math.min(qa[2], qb[2]);
  const n = zr > 1.35 ? Math.min(40, Math.ceil(Math.log(zr)/Math.log(1.25))) : 1;
  c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 0; i < n; i++){
    const a = i/n, b = (i+1)/n;
    const p0 = projC([qa[0]+(qb[0]-qa[0])*a, qa[1]+(qb[1]-qa[1])*a, qa[2]+(qb[2]-qa[2])*a]);
    const p1 = projC([qa[0]+(qb[0]-qa[0])*b, qa[1]+(qb[1]-qa[1])*b, qa[2]+(qb[2]-qa[2])*b]);
    c.beginPath(); c.moveTo(p0.x,p0.y); c.lineTo(p1.x,p1.y);
    c.lineWidth = Math.max(minW, wWorld*(p0.s+p1.s)/2); c.stroke();
  }
}
function polyline3(c, pts, wWorld, col){
  for (let i = 0; i < pts.length-1; i++) line3(c, pts[i], pts[i+1], wWorld, col);
}
// ---------- colors ----------
function hex2rgb(h){ if (h[0] === 'r'){ const m = h.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]]; } h = h.replace('#',''); if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; }
function mixc(a, b, t){ const A = typeof a==='string'?hex2rgb(a):a, B = typeof b==='string'?hex2rgb(b):b; return `rgb(${Math.round(A[0]+(B[0]-A[0])*t)},${Math.round(A[1]+(B[1]-A[1])*t)},${Math.round(A[2]+(B[2]-A[2])*t)})`; }
function shade(col, k){ return k >= 0 ? mixc(col, '#FFFFFF', k) : mixc(col, '#000000', -k); }
function fogK(z){ const f = CAM.fog; if (!f) return 0; return clamp((z - f.near)/(f.far - f.near)) * (f.max ?? 1); }
function fogc(col, z){ const k = fogK(z); return k > 0 ? mixc(col, CAM.fog.col, k) : col; }

// ---------- painter queue ----------
let Q = [];
function qpush(z, fn){ Q.push({z, fn}); }
function qflush(c){ Q.sort((a,b)=>b.z-a.z); for (const d of Q) d.fn(c); Q = []; }

// ---------- meshes ----------
const LIGHT = V3.norm([-0.45, 0.85, -0.3]);
// mesh: verts (world), faces: [[i,j,k,...], color]; outline toggles black cartoon edges
function meshDraw(c, V, F, o = {}){
  const cen = V.reduce((a,v)=>V3.add(a,v),[0,0,0]).map(x=>x/V.length);
  const qs = V.map(toCam);
  const faces = [];
  for (const [idx, col] of F){
    const a = V[idx[0]], b = V[idx[1]], d = V[idx[2]];
    let n = V3.norm(V3.cross(V3.sub(b,a), V3.sub(d,a)));
    const fc = idx.reduce((s,i)=>V3.add(s,V[i]),[0,0,0]).map(x=>x/idx.length);
    if (V3.dot(n, V3.sub(fc, cen)) < 0) n = V3.mul(n,-1);
    if (!o.twoSided && V3.dot(n, V3.sub(fc, CAM.p)) >= 0) continue;
    const z = idx.reduce((s,i)=>s+qs[i][2],0)/idx.length;
    const lk = V3.dot(n, LIGHT);
    faces.push({idx, col, z, lk});
  }
  faces.sort((a,b)=>b.z-a.z);
  for (const f of faces){
    const pq = clipNear(f.idx.map(i=>qs[i])); if (pq.length < 3) continue;
    c.beginPath(); pq.forEach((q,i)=>{const p=projC(q); i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);}); c.closePath();
    const base = o.flat ? f.col : shade(f.col, f.lk > 0 ? f.lk*0.18 : f.lk*0.38);
    c.fillStyle = fogc(base, f.z); c.fill();
    if (o.outline !== false){ c.lineJoin='round'; c.lineWidth = Math.max(1.2, (o.lw||0.06)*CAM.F/Math.max(f.z,1)); c.strokeStyle = fogc(o.oc||'#1a1a1a', f.z); c.stroke(); }
  }
}
// transform helpers: rotate around Y then translate; optional tilt (around local X then Z)
function xf(p, pos, yaw = 0, tiltX = 0, tiltZ = 0){
  let [x,y,z] = p;
  if (tiltZ){ const c0=Math.cos(tiltZ), s0=Math.sin(tiltZ); [x,y] = [x*c0 - y*s0, x*s0 + y*c0]; }
  if (tiltX){ const c0=Math.cos(tiltX), s0=Math.sin(tiltX); [y,z] = [y*c0 - z*s0, y*s0 + z*c0]; }
  if (yaw){ const c0=Math.cos(yaw), s0=Math.sin(yaw); [x,z] = [x*c0 + z*s0, -x*s0 + z*c0]; }
  return [x+pos[0], y+pos[1], z+pos[2]];
}
function boxV(w, h, d, y0 = 0){ const a=w/2, b=d/2; return [[-a,y0,-b],[a,y0,-b],[a,y0,b],[-a,y0,b],[-a,y0+h,-b],[a,y0+h,-b],[a,y0+h,b],[-a,y0+h,b]]; }
function boxF(top, side, front){ front = front || side; return [[[4,5,6,7],top],[[0,1,2,3],side],[[0,1,5,4],front],[[2,3,7,6],front],[[1,2,6,5],side],[[3,0,4,7],side]]; }
function box3(c, pos, size, cols, o = {}){
  const V = boxV(size[0], size[1], size[2], o.y0||0).map(p=>xf(p, pos, o.yaw||0, o.tiltX||0, o.tiltZ||0));
  meshDraw(c, V, boxF(cols[0], cols[1], cols[2]), o);
}
function prismRoof(c, pos, w, h, d, col, gable, o = {}){
  const a=w/2, b=d/2; const L = [[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[0,h,-b],[0,h,b]].map(p=>xf(p,pos,o.yaw||0));
  meshDraw(c, L, [[[0,3,5,4],col],[[1,2,5,4],col],[[0,1,4],gable],[[3,2,5],gable]], o);
}
function boxCenterZ(pos){ const q = toCam(pos); return q[2]; }

// ---------- billboards: 100 drawing units == 1 world unit ----------
function bb(c, p, fn, o = {}){
  const pp = proj(p); if (!pp) return null;
  const k = pp.s/100; if (k*100 < (o.minPx||0.4)) return null;
  c.save(); c.translate(pp.x, pp.y); c.scale(k, k); fn(c, pp); c.restore(); return pp;
}
// toon character standing at p (feet), height ~1.8 world units
const TOON_H = 545;
function bbToon(c, p, spec, pose = {}, hWorld = 1.8){
  const pp = proj(p); if (!pp) return null;
  const s = pp.s*hWorld/TOON_H; if (s < 0.01) return null;
  toon(c, spec, pp.x, pp.y, s, pose); return pp;
}

// ---------- sky ----------
function horizonY(){
  const h = [CAM.f[0], 0, CAM.f[2]]; const l = Math.hypot(h[0],h[2]); if (l < 1e-3) return -1e5*Math.sign(CAM.f[1]||1);
  const d = [h[0]/l, 0, h[2]/l]; const yy = V3.dot(d, CAM.u), zz = V3.dot(d, CAM.f);
  if (zz <= 1e-3) return CAM.f[1] > 0 ? 1e5 : -1e5;
  return H/2 - CAM.F*yy/zz;
}
function withRoll(c, fn){
  c.save(); if (CAM.roll){ c.translate(W/2,H/2); c.rotate(CAM.roll); c.translate(-W/2,-H/2); }
  fn(c); c.restore();
}
