'use strict';
// ============================================================
//  Mini 2.5D engine: flat toon sprites (billboards) + simple 3D boxes in a
//  real perspective world. Camera: orbit around a target (yaw, pitch, dist, roll).
//  No blur anywhere: depth comes from perspective, parallax, overlap and haze colour.
// ============================================================
const W = 1080, H = 1920, TAU = Math.PI * 2;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp = (a,b,t)=>a+(b-a)*t;
const ease = t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const easeIO = t=>{t=clamp(t);return t*t*(3-2*t)};
const easeOut = t=>1-Math.pow(1-clamp(t),3);
const easeIn = t=>Math.pow(clamp(t),3);
const easeBack = t=>{t=clamp(t);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
const prog = (t,a,b)=>clamp((t-a)/(b-a));
const win = (t,a,b,fi=.25,fo=.25)=>Math.min(prog(t,a,a+fi),1-prog(t,b-fo,b));
function mixHex(a,b,k){const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);const r=Math.round(lerp(pa>>16,pb>>16,k)),g=Math.round(lerp(pa>>8&255,pb>>8&255,k)),bl=Math.round(lerp(pa&255,pb&255,k));return '#'+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1);}
function shade(hex,k){return k<1?mixHex(hex,'#000000',1-k):mixHex(hex,'#ffffff',k-1);}

// ---------- camera ----------
// keys: [[t, {tx,ty,tz,dist,yaw,pitch,roll,f}], ...]  eased between keys
function camPath(t, keys){
  if (t <= keys[0][0]) return {...keys[0][1]};
  for (let i = 0; i < keys.length-1; i++){
    const [t0,a] = keys[i], [t1,b] = keys[i+1];
    if (t < t1){ const k = (b.lin ? clamp : (b.snap ? easeOut : ease))((t-t0)/(t1-t0)); const o = {}; for (const key in a) o[key] = typeof a[key] === 'number' ? lerp(a[key], b[key] ?? a[key], k) : a[key]; for (const key in b) if (!(key in o)) o[key] = b[key]; return o; }
  }
  return {...keys[keys.length-1][1]};
}
function makeCam(o){
  const yaw = o.yaw||0, pitch = o.pitch||0, d = o.dist||2000;
  const fx = Math.sin(yaw)*Math.cos(pitch), fy = -Math.sin(pitch), fz = Math.cos(yaw)*Math.cos(pitch);
  const tx = o.tx||0, ty = o.ty??300, tz = o.tz||0;
  return {x:tx-fx*d, y:ty-fy*d, z:tz-fz*d, yaw, pitch, roll:o.roll||0, f:o.f||1100,
    cy:Math.cos(yaw), sy:Math.sin(yaw), cp:Math.cos(pitch), sp:Math.sin(pitch), shx:o.shx||0, shy:o.shy||0};
}
function proj(cam, x, y, z){
  const dx = x-cam.x, dy = y-cam.y, dz = z-cam.z;
  const x1 = dx*cam.cy - dz*cam.sy, z1 = dx*cam.sy + dz*cam.cy;
  const y2 = dy*cam.cp + z1*cam.sp, z2 = -dy*cam.sp + z1*cam.cp;
  return {x: W/2 + cam.f*x1/z2, y: H/2 - cam.f*y2/z2, z: z2, s: cam.f/z2};
}

// ---------- scene graph (rebuilt every frame, painter-sorted) ----------
let Q = [];
function sprite(x, y, z, draw, o = {}){ Q.push({kind:'spr', x, y, z, draw, o}); }
function actor(key, x, z, p = {}, o = {}){ sprite(x, o.y||0, z, (c, s) => toon(c, key, 0, 0, s*(o.size||1), {...p, noShadow:true}), {...o, shadow:o.shadow ?? 95*(o.size||1)}); }
function box(x, y, z, w, h, d, col, o = {}){ Q.push({kind:'box', x, y, z, w, h, d, col, o}); }
function flat(x, z, draw, o = {}){ Q.push({kind:'flat', x, z, draw, o}); }

function boxFaces(b){
  const {x,y,z,w,h,d} = b, hw = w/2, hd = d/2, rot = b.o.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot);
  const ry = b.o.ry || 0, cy = Math.cos(ry), sy = Math.sin(ry);
  // local corners around the box's bottom centre; rot tilts around z (sideways), ry turns around y
  const P = (lx, ly, lz) => { let px = lx*cr - ly*sr, py = lx*sr + ly*cr; const qx = px*cy + lz*sy, qz = -px*sy + lz*cy; return [x+qx, y+py, z+qz]; };
  const c = [P(-hw,0,-hd),P(hw,0,-hd),P(hw,0,hd),P(-hw,0,hd),P(-hw,h,-hd),P(hw,h,-hd),P(hw,h,hd),P(-hw,h,hd)];
  return [
    {v:[c[4],c[5],c[6],c[7]], n:'top', k:1.12},
    {v:[c[0],c[1],c[5],c[4]], n:'front', k:.96},   // -z
    {v:[c[2],c[3],c[7],c[6]], n:'back', k:.8},     // +z
    {v:[c[3],c[0],c[4],c[7]], n:'left', k:.72},    // -x
    {v:[c[1],c[2],c[6],c[5]], n:'right', k:.86},   // +x
    {v:[c[3],c[2],c[1],c[0]], n:'bottom', k:.6},
  ];
}
function camSpace(cam, x, y, z){ const dx = x-cam.x, dy = y-cam.y, dz = z-cam.z; const x1 = dx*cam.cy - dz*cam.sy, z1 = dx*cam.sy + dz*cam.cy; return [x1, dy*cam.cp + z1*cam.sp, -dy*cam.sp + z1*cam.cp]; }
const NEAR = 30;
function clipNear(V){ const out = []; for (let i = 0; i < V.length; i++){ const a = V[i], b = V[(i+1)%V.length]; const ain = a[2] >= NEAR, bin = b[2] >= NEAR; if (ain) out.push(a); if (ain !== bin){ const k = (NEAR - a[2])/(b[2] - a[2]); out.push([a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, NEAR]); } } return out; }
function drawBox(c, cam, b){
  const faces = boxFaces(b);
  const vis = [];
  for (const f of faces){
    const Cs = f.v.map(v => camSpace(cam, v[0], v[1], v[2]));
    // facing test in camera space: normal . (point -> camera) > 0
    const [a0, a1, a2] = [Cs[0], Cs[1], Cs[2]];
    const ux = a1[0]-a0[0], uy = a1[1]-a0[1], uz = a1[2]-a0[2], vx = a2[0]-a0[0], vy = a2[1]-a0[1], vz = a2[2]-a0[2];
    const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
    if (nx*a0[0] + ny*a0[1] + nz*a0[2] >= 0) continue;
    const clipped = Cs.some(q => q[2] < NEAR) ? clipNear(Cs) : Cs;
    if (clipped.length < 3) continue;
    const toS = q => ({x: W/2 + cam.f*q[0]/q[2], y: H/2 - cam.f*q[1]/q[2], z: q[2]});
    const P = clipped.map(toS);
    vis.push({f, P, full: clipped === Cs, z: Cs.reduce((s,q)=>s+q[2],0)/4});
  }
  vis.sort((a,b)=>b.z-a.z);
  for (const {f, P, full} of vis){
    const col = (b.o.cols && b.o.cols[f.n]) || b.col;
    c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)); c.closePath();
    c.fillStyle = shade(col, f.k*(b.o.light||1)); c.fill();
    if (b.o.deco && full) b.o.deco(c, f.n, (u, v) => bil(P, u, v), P);
    c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)); c.closePath();
    c.lineWidth = b.o.lw ?? 4; c.strokeStyle = OUTLINE; c.lineJoin = 'round'; c.stroke();
  }
}
// bilinear point on a projected quad (u along bottom edge, v up)
function bil(P, u, v){ const a = P[0], b = P[1], cc = P[2], d = P[3]; const x0 = lerp(a.x,b.x,u), y0 = lerp(a.y,b.y,u), x1 = lerp(d.x,cc.x,u), y1 = lerp(d.y,cc.y,u); return [lerp(x0,x1,v), lerp(y0,y1,v)]; }
function quadOn(c, Pf, u0, v0, u1, v1, col, stroke = true){ const p = [Pf(u0,v0),Pf(u1,v0),Pf(u1,v1),Pf(u0,v1)]; c.beginPath(); p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])); c.closePath(); c.fillStyle = col; c.fill(); if (stroke){ c.lineWidth = 3; c.strokeStyle = OUTLINE; c.stroke(); } }

function render3D(c, cam, env){
  c.save();
  c.translate(W/2 + cam.shx, H/2 + cam.shy); c.rotate(cam.roll); c.translate(-W/2, -H/2);
  // sky
  const hy = H/2 - cam.f*Math.tan(cam.pitch);
  const g = c.createLinearGradient(0, hy-1600, 0, hy); env.sky.forEach(([o,col])=>g.addColorStop(o,col));
  c.fillStyle = g; c.fillRect(-900, -900, W+1800, H+1800);
  if (env.sun){ const s = proj(cam, cam.x + Math.sin(env.sun.a)*1e6, cam.y + env.sun.h*1e6, cam.z + Math.cos(env.sun.a)*1e6); if (s.z > 0){ c.fillStyle = env.sun.halo; c.beginPath(); c.arc(s.x, s.y, env.sun.r*1.7, 0, TAU); c.fill(); c.fillStyle = env.sun.col; c.beginPath(); c.arc(s.x, s.y, env.sun.r, 0, TAU); c.fill(); if (env.sun.moon){ c.fillStyle = env.sky[0][1]; c.beginPath(); c.arc(s.x + env.sun.r*.45, s.y - env.sun.r*.2, env.sun.r*.85, 0, TAU); c.fill(); } } }
  if (env.stars) for (const st of env.stars){ const s = proj(cam, cam.x + Math.sin(st.a)*1e6, cam.y + st.h*1e6, cam.z + Math.cos(st.a)*1e6); if (s.z > 0 && s.y < hy){ c.fillStyle = `rgba(255,255,230,${.5+.5*Math.sin(env.t*2+st.p)})`; c.fillRect(s.x, s.y, st.r, st.r); } }
  if (env.clouds) for (const cl of env.clouds){ const a = cl.a + env.t*.004; const s = proj(cam, cam.x + Math.sin(a)*1e5, cam.y + cl.h*1e5, cam.z + Math.cos(a)*1e5); if (s.z > 0){ c.fillStyle = env.cloudCol || 'rgba(255,255,255,.85)'; for (const [dx,dy,r] of cl.puffs){ c.beginPath(); c.arc(s.x+dx*s.s*1e5/1100, s.y+dy*s.s*1e5/1100, r*s.s*1e5/1100, 0, TAU); c.fill(); } } }
  // panoramic hill rings (far -> near)
  for (const ring of env.hills || []){
    c.beginPath(); let started = false;
    for (let i = 0; i <= 120; i++){
      const a = cam.yaw - 1.5 + i/120*3.0;
      const hgt = ring.h(a);
      const p = proj(cam, cam.x + Math.sin(a)*ring.r, hgt, cam.z + Math.cos(a)*ring.r);
      if (p.z <= 0) continue;
      if (!started){ const b = proj(cam, cam.x + Math.sin(a)*ring.r, -ring.r*.02, cam.z + Math.cos(a)*ring.r); c.moveTo(b.x, Math.max(b.y, hy+2)); started = true; }
      c.lineTo(p.x, p.y);
    }
    const aE = cam.yaw + 1.5, e = proj(cam, cam.x + Math.sin(aE)*ring.r, 0, cam.z + Math.cos(aE)*ring.r);
    c.lineTo(e.x, hy + 40); c.lineTo(-900, hy + 40); c.closePath();
    c.fillStyle = ring.col; c.fill(); c.lineWidth = 3; c.strokeStyle = ring.line || 'rgba(0,0,0,.25)'; c.stroke();
  }
  // ground
  if (env.ground){ const gg = c.createLinearGradient(0, hy, 0, H+300); env.ground.forEach(([o,col])=>gg.addColorStop(o,col)); c.fillStyle = gg; c.fillRect(-900, hy, W+1800, H+1800); }
  if (env.floor) env.floor(c, cam);
  // ground decals
  for (const d of env.decals || []){
    const p = proj(cam, d.x, 0, d.z); if (p.z < 60 || p.z > 30000) continue;
    const a = proj(cam, d.x, 0, d.z + d.r), b = proj(cam, d.x, 0, d.z - d.r);
    if (a.z < 30 || b.z < 30) continue;
    const rx = d.r*p.s, ry = Math.max(1, Math.abs(a.y - b.y)/2);
    if (p.x < -rx-200 || p.x > W+rx+200 || p.y < hy-5 || p.y > H+600) continue;
    c.fillStyle = d.col; c.beginPath(); c.ellipse(p.x, p.y, rx, ry, 0, 0, TAU); c.fill();
    if (d.hi){ c.fillStyle = d.hi; c.beginPath(); c.ellipse(p.x - rx*.15, p.y - ry*.25, rx*.55, ry*.45, 0, 0, TAU); c.fill(); }
  }
  // shadows of sprites (flat on the ground, before the objects)
  for (const it of Q){
    if (it.kind === 'flat'){ const p = proj(cam, it.x, 0, it.z); if (p.z > 40) { c.save(); c.translate(p.x, p.y); it.draw(c, p.s, cam); c.restore(); } continue; }
    if (it.kind !== 'spr' || !it.o.shadow) continue;
    const p = proj(cam, it.x, 0, it.z); if (p.z < 40) continue;
    const a = proj(cam, it.x, 0, it.z + it.o.shadow*.35), b = proj(cam, it.x, 0, it.z - it.o.shadow*.35);
    c.fillStyle = env.shadow || 'rgba(60,30,10,.28)'; c.beginPath(); c.ellipse(p.x, p.y, it.o.shadow*p.s, Math.max(2, Math.abs(a.y-b.y)/2), 0, 0, TAU); c.fill();
  }
  // painter sort
  const items = [];
  for (const it of Q){
    if (it.kind === 'flat') continue;
    if (it.kind === 'spr'){ const p = proj(cam, it.x, it.y, it.z); if (p.z < 40) continue; items.push({it, p, z: p.z - (it.o.bias||0)}); }
    else { const p = proj(cam, it.x, it.y + it.h/2, it.z); items.push({it, p, z: p.z - (it.o.bias||0)}); }
  }
  items.sort((a,b)=>b.z-a.z);
  for (const {it, p} of items){
    if (it.kind === 'box'){ drawBox(c, cam, it); continue; }
    if (p.x < -1200 || p.x > W+1200 || p.y < -1400 || p.y > H+2200) continue;
    c.save(); c.translate(p.x, p.y); if (it.o.rot) c.rotate(it.o.rot); if (it.o.alpha !== undefined) c.globalAlpha = it.o.alpha;
    it.draw(c, p.s, cam, p); c.restore();
  }
  // world-anchored labels
  for (const it of Q) if (it.kind === 'spr' && it.o.label){ const p = proj(cam, it.x, it.y + it.o.label.h, it.z); if (p.z > 40) it.o.label.draw(c, p.x, p.y); }
  if (env.over) env.over(c, cam);
  c.restore();
  Q = [];
}

// ---------- reusable world props (all drawn in local px, feet at 0,0, scale s) ----------
function palm(c, s, h = 1, sway = 0){
  c.save(); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  const top = -620*h, bend = 60*h;
  c.strokeStyle = OUTLINE; c.lineWidth = 46; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(bend, top/2, bend*.6, top); c.stroke();
  c.strokeStyle = '#9A6B3E'; c.lineWidth = 36; c.stroke();
  c.strokeStyle = '#7A5230'; c.lineWidth = 5; for (let i = 1; i < 10; i++){ const k = i/10; const x = lerp(0, bend*.6, k) + Math.sin(k*3)*bend*.4, y = top*k; c.beginPath(); c.moveTo(x-16, y+6); c.lineTo(x+16, y); c.stroke(); }
  for (let i = 0; i < 7; i++){
    const a = -Math.PI/2 + (i-3)*.5 + Math.sin(sway + i)*.06;
    const ex = bend*.6 + Math.cos(a)*300, ey = top + Math.sin(a)*120 + 110 + Math.abs(i-3)*20;
    const mx = bend*.6 + Math.cos(a)*170, my = top + Math.sin(a)*200 - 30;
    c.beginPath(); c.moveTo(bend*.6, top); c.quadraticCurveTo(mx, my, ex, ey); c.quadraticCurveTo(mx*.98 + 10, my + 50, bend*.6, top + 12); c.closePath();
    c.fillStyle = i%2 ? '#3E8E4A' : '#4FA65A'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUTLINE; c.stroke();
  }
  c.fillStyle = '#6B4423'; for (const dx of [-14, 12, 0]){ c.beginPath(); c.arc(bend*.6 + dx, top + 24 + (dx ? 0 : 14), 15, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke(); }
  c.restore();
}
function rock(c, s, col = '#B08A62', seed = 1){
  const R = mulberry32(seed); c.save(); c.scale(s, s); c.beginPath(); const n = 9, pts = [];
  for (let i = 0; i < n; i++){ const a = Math.PI + i/(n-1)*Math.PI; const r = 110*(.75 + R()*.35); pts.push([Math.cos(a)*r*1.3, Math.sin(a)*r]); }
  c.moveTo(-150, 0); pts.forEach(p=>c.lineTo(p[0], p[1])); c.lineTo(150, 0); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = OUTLINE; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-30, -60, 50, 22, -.3, 0, TAU); c.fill();
  c.restore();
}
function bush(c, s, col = '#5E9B4A'){ c.save(); c.scale(s, s); for (const [dx,dy,r] of [[-50,-40,50],[40,-44,54],[0,-80,60]]){ c.beginPath(); c.arc(dx,dy,r,0,TAU); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = OUTLINE; c.stroke(); } c.fillStyle = shade(col,1.2); c.beginPath(); c.arc(-10,-100,22,0,TAU); c.fill(); c.restore(); }
function jar(c, s, col = '#C26A3A'){ c.save(); c.scale(s, s); c.beginPath(); c.moveTo(-26,-150); c.lineTo(26,-150); c.quadraticCurveTo(30,-120,60,-90); c.quadraticCurveTo(80,-20,30,0); c.lineTo(-30,0); c.quadraticCurveTo(-80,-20,-60,-90); c.quadraticCurveTo(-30,-120,-26,-150); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = OUTLINE; c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-60,-70); c.quadraticCurveTo(0,-56,60,-70); c.stroke(); c.restore(); }
function tentDraw(c, s, col = '#D8C8A0', stripe = '#B5432F'){ c.save(); c.scale(s, s);
  c.beginPath(); c.moveTo(-260, 0); c.lineTo(0, -330); c.lineTo(260, 0); c.closePath(); c.fillStyle = col; c.fill();
  c.save(); c.clip(); c.fillStyle = stripe; for (let i = -3; i <= 3; i++){ c.beginPath(); c.moveTo(i*80-18, 0); c.lineTo(0, -330); c.lineTo(i*80+18, 0); c.closePath(); c.fill(); } c.restore();
  c.lineWidth = 6; c.strokeStyle = OUTLINE; c.beginPath(); c.moveTo(-260, 0); c.lineTo(0, -330); c.lineTo(260, 0); c.closePath(); c.stroke();
  c.fillStyle = '#3A2416'; c.beginPath(); c.moveTo(-50, 0); c.lineTo(0, -120); c.lineTo(50, 0); c.closePath(); c.fill(); c.stroke();
  ln(c, [[0,-330],[0,-420]], 6, OUTLINE); c.fillStyle = stripe; c.beginPath(); c.moveTo(0,-420); c.lineTo(70,-400); c.lineTo(0,-380); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
  c.restore(); }
function column(c, s, h = 900, col = '#E6D2A8', crack = 0, wTop = 1){
  c.save(); c.scale(s, s); c.lineWidth = 6; c.strokeStyle = OUTLINE;
  c.fillStyle = col; c.beginPath(); c.rect(-110, -60, 220, 60); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-74, -60); c.lineTo(-66*wTop, -h+80); c.lineTo(66*wTop, -h+80); c.lineTo(74, -60); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 5; for (const x of [-36, 0, 36]){ c.beginPath(); c.moveTo(x, -70); c.lineTo(x*wTop, -h+90); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-60, -h+90, 22, h-160);
  c.strokeStyle = OUTLINE; c.lineWidth = 6; c.fillStyle = col; c.beginPath(); c.rect(-120, -h, 240, 80); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-120, -h+80); c.quadraticCurveTo(-140, -h+40, -120, -h+20); c.stroke(); c.beginPath(); c.moveTo(120, -h+80); c.quadraticCurveTo(140, -h+40, 120, -h+20); c.stroke();
  if (crack > 0){ c.lineWidth = 5; c.strokeStyle = OUTLINE; const R = mulberry32(7); c.beginPath(); let x = 0, y = -h*.15; c.moveTo(x, y); for (let i = 0; i < 9*crack; i++){ x += (R()-.5)*60; y -= h*.08; c.lineTo(clamp(x,-60,60), y); } c.stroke();
    c.beginPath(); x = -20; y = -h*.6; c.moveTo(x, y); for (let i = 0; i < 5*crack; i++){ x += (R()-.3)*50; y += 50; c.lineTo(clamp(x,-60,60), y); } c.stroke(); }
  c.restore();
}
function dust(c, s, k, col = '#D9C7A3', seed = 3){ const R = mulberry32(seed); c.save(); c.scale(s, s); c.globalAlpha *= 1 - k*.9; for (let i = 0; i < 9; i++){ const a = R()*TAU, d = 60 + R()*160*(.4 + k); const r = (50 + R()*70)*(.5 + k*1.4); c.fillStyle = i%2 ? col : shade(col, 1.08); c.beginPath(); c.arc(Math.cos(a)*d, -r*.6 - Math.abs(Math.sin(a))*d*.6, r, 0, TAU); c.fill(); } c.restore(); }
function vine(c, s){ c.save(); c.scale(s, s); ln(c, [[-200,-260],[200,-260]], 6, '#6B4423'); for (const x of [-200, 200]) limb(c, [[x,0],[x,-280]], 10, '#8A5A2E');
  for (let i = 0; i < 7; i++){ const x = -170 + i*57; c.fillStyle = i%2 ? '#4FA65A' : '#3E8E4A'; c.beginPath(); c.arc(x, -250 + (i%3)*12, 46, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = OUTLINE; c.stroke(); if (i%2){ c.fillStyle = '#6A2C7A'; for (const [dx,dy] of [[0,30],[-10,46],[10,46],[0,62]]){ c.beginPath(); c.arc(x+dx, -250+dy, 9, 0, TAU); c.fill(); c.lineWidth = 2; c.stroke(); } } }
  c.restore(); }
function lantern(c, s, t){ c.save(); c.scale(s, s); limb(c, [[0,0],[0,-420]], 10, '#4A3020'); ln(c, [[0,-420],[60,-420],[60,-390]], 6, OUTLINE);
  const fl = .85 + .15*Math.sin(t*13);
  c.fillStyle = `rgba(255,200,90,${.22*fl})`; c.beginPath(); c.arc(60, -350, 110, 0, TAU); c.fill();
  c.fillStyle = '#FFD45A'; c.beginPath(); c.rect(36, -390, 48, 66); c.fill(); c.lineWidth = 5; c.strokeStyle = OUTLINE; c.stroke(); c.beginPath(); c.moveTo(30, -390); c.lineTo(60, -412); c.lineTo(90, -390); c.closePath(); c.fillStyle = '#4A3020'; c.fill(); c.stroke();
  c.restore(); }
function goat(c, s, t = 0){ c.save(); c.scale(s, s); c.lineWidth = 5; c.strokeStyle = OUTLINE;
  for (const [x, a] of [[-50, .1], [-30, -.1], [40, .12], [60, -.1]]) limb(c, [[x, -70], [x + Math.sin(t*6 + x)*8, -6]], 12, '#E8E0D0');
  c.fillStyle = '#F2EDE2'; c.beginPath(); c.ellipse(0, -100, 90, 46, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(96, -150, 34, 30, .3, 0, TAU); c.fill(); c.stroke(); ln(c, [[92,-176],[80,-210],[60,-214]], 6, OUTLINE);
  c.fillStyle = OUTLINE; c.beginPath(); c.arc(106, -156, 5, 0, TAU); c.fill(); c.restore(); }
