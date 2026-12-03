'use strict';
// ============================================================
//  Scene kit: lighting tricks (pools, shafts, gradients),
//  drawing on 3D planes, queued props and characters.
//  Everything stays sharp: no canvas blur filters anywhere.
// ============================================================

// affine map of a w×h drawing onto the 3D parallelogram o, o+u, o+v
function onPlane(c, o, u, v, w, h, fn){
  const a = proj(o), b = proj(V3.add(o, u)), d = proj(V3.add(o, v)); if (!a || !b || !d) return false;
  c.save(); c.transform((b.x-a.x)/w, (b.y-a.y)/w, (d.x-a.x)/h, (d.y-a.y)/h, a.x, a.y); fn(c); c.restore(); return true;
}
// polygon filled with a linear gradient running between two 3D points
function polyG(c, pts, a3, b3, stops, stroke, lw){
  if (!polyPath(c, pts)) return;
  const A = proj(a3), B = proj(b3);
  if (A && B){ const g = c.createLinearGradient(A.x, A.y, B.x, B.y); for (const [o, col] of stops) g.addColorStop(o, col); c.fillStyle = g; }
  else c.fillStyle = stops[0][1];
  c.fill(); if (stroke){ c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
}
// soft light pool on a horizontal surface (radial gradient clipped to a 3D disc)
function pool(c, cen, r, col, k = 1){
  const pts = []; for (let i = 0; i < 20; i++){ const a = i/20*TAU; pts.push([cen[0]+Math.cos(a)*r, cen[1], cen[2]+Math.sin(a)*r]); }
  const A = proj(cen); if (!A || !polyPath(c, pts)) return;
  let Rx = 1, Ry = 1; for (const p of pts){ const q = proj(p); if (q){ Rx = Math.max(Rx, Math.abs(q.x-A.x)); Ry = Math.max(Ry, Math.abs(q.y-A.y)); } }
  c.save(); c.globalAlpha *= k; c.translate(A.x, A.y); c.scale(1, Ry/Rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, Rx); g.addColorStop(0, col); g.addColorStop(1, transp(col));
  c.fillStyle = g; c.fill(); c.restore();
}
// light shaft / beam: quad from a source edge to a floor edge, fading out
function shaft(c, a0, a1, b1, b0, col, k = 1){
  if (!polyPath(c, [a0, a1, b1, b0])) return;
  const A = proj(V3.lerp(a0, a1, .5)), B = proj(V3.lerp(b0, b1, .5)); if (!A || !B) return;
  const g = c.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, col); g.addColorStop(1, transp(col));
  c.save(); c.globalAlpha *= k; c.fillStyle = g; c.fill(); c.restore();
}
// cone of light from an apex towards a target, radius at the target
function cone(c, apex, target, r, col, k = 1){
  const d = V3.norm(V3.sub(target, apex)); let s = V3.cross(d, [0,1,0]); if (V3.len(s) < .01) s = V3.cross(d, [1,0,0]); s = V3.norm(s); const u = V3.cross(s, d);
  const pts = [apex]; const N = 14; let best = null;
  // silhouette of the cone: apex + far rim (draw as fan of thin triangles for robustness)
  c.save(); c.globalAlpha *= k;
  const A = proj(apex), B = proj(target); if (!A || !B){ c.restore(); return; }
  const g = c.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, col); g.addColorStop(1, transp(col)); c.fillStyle = g;
  const rim = []; for (let i = 0; i < N; i++){ const a = i/N*TAU; rim.push(V3.add(target, V3.add(V3.mul(s, Math.cos(a)*r), V3.mul(u, Math.sin(a)*r)))); }
  // hull in screen space
  const P = [A]; for (const p of rim){ const q = proj(p); if (q) P.push(q); }
  const H = hull2(P); if (H.length > 2){ c.beginPath(); H.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)); c.closePath(); c.fill(); }
  c.restore();
}
function hull2(P){ const p = P.slice().sort((a,b)=>a.x-b.x||a.y-b.y); if (p.length < 3) return p; const cr=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x); const lo=[],up=[]; for(const q of p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q);} for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q);} up.pop();lo.pop();return lo.concat(up); }

// ---------- queued drawing ----------
const depth = p => toCam(p)[2];
function qBox(pos, size, cols, o = {}){ const z = depth([pos[0], pos[1]+(o.y0||0)+size[1]/2, pos[2]]); if (z < NEAR - 1 - Math.max(size[0], size[2])) return; qpush(z + (o.zb||0), c=>box3(c, pos, size, cols, o)); }
function qToon(p, who, pose = {}, h = 1.8, zb = 0){ const z = depth(V3.add(p, [0, h*.5, 0])); if (z < NEAR) return; qpush(z + zb, c=>bbToon(c, p, who, pose, h)); }
function qBB(p, fn, zb = 0, o){ const z = depth(p); if (z < NEAR) return; qpush(z + zb, c=>bb(c, p, fn, o)); }
function qFn(p, fn, zb = 0){ const z = depth(p); if (z < NEAR - 2) return; qpush(z + zb, fn); }

// ---------- meshes ----------
function cylV(r, h, n = 16, y0 = 0, r2){ const V = []; r2 = r2 ?? r; for (let i = 0; i < n; i++){ const a = i/n*TAU; V.push([Math.cos(a)*r, y0, Math.sin(a)*r]); } for (let i = 0; i < n; i++){ const a = i/n*TAU; V.push([Math.cos(a)*r2, y0+h, Math.sin(a)*r2]); } return V; }
function cylF(n, side, top, bot){ const F = []; for (let i = 0; i < n; i++){ const j = (i+1)%n; F.push([[i, j, n+j, n+i], side]); } F.push([[...Array(n).keys()].map(i=>n+i), top]); F.push([[...Array(n).keys()].reverse(), bot||side]); return F; }
function cyl3(c, pos, r, h, cols, o = {}){ const n = o.n || 16; const V = cylV(r, h, n, 0, o.r2).map(p=>xf(o.axis === 'z' ? [p[0], p[2], p[1]] : o.axis === 'x' ? [p[1], p[0], p[2]] : p, pos, o.yaw||0, o.tiltX||0, o.tiltZ||0)); meshDraw(c, V, cylF(n, cols[0], cols[1], cols[2]), o); }
function qCyl(pos, r, h, cols, o = {}){ const cen = o.axis ? pos : [pos[0], pos[1]+h/2, pos[2]]; const z = depth(cen); if (z < NEAR - 1 - Math.max(r, h)) return; qpush(z + (o.zb||0), c=>cyl3(c, pos, r, h, cols, o)); }

// ---------- billboards / props ----------
function drawTree(c, seed, s = 1, o = {}){ // round deciduous tree, ~5 world units tall at s=1
  const R = mulberry32(seed|0); c.save(); c.scale(s, s);
  c.lineJoin = 'round'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 10;
  c.fillStyle = o.trunk || '#6B4A2E'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-16, -240); c.lineTo(16, -240); c.lineTo(26, 0); c.closePath(); c.fill(); c.stroke();
  const base = o.leaf || '#4E9A3A', lit = shadeHex(base.length===7?base:'#4E9A3A', .18), dk = shadeHex(base.length===7?base:'#4E9A3A', -.2);
  const blobs = []; for (let i = 0; i < 7; i++){ const a = -Math.PI/2 + (R()-.5)*2.6; const d = 60 + R()*90; blobs.push([Math.cos(a)*d*1.1, -330 + Math.sin(a)*d*.7 - 40, 90 + R()*50]); }
  for (const [x, y, r] of blobs){ c.fillStyle = dk; c.beginPath(); c.arc(x, y + 14, r, 0, TAU); c.fill(); c.stroke(); }
  for (const [x, y, r] of blobs){ c.fillStyle = base; c.beginPath(); c.arc(x, y, r*.92, 0, TAU); c.fill(); }
  for (const [x, y, r] of blobs){ c.fillStyle = lit; c.beginPath(); c.arc(x - r*.25, y - r*.3, r*.42, 0, TAU); c.fill(); }
  c.restore();
}
function drawPine(c, seed, s = 1, o = {}){ // conifer, ~7 world units tall at s=1
  const R = mulberry32(seed|0); c.save(); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = '#142014'; c.lineWidth = 9;
  c.fillStyle = '#5A3E26'; c.beginPath(); c.rect(-16, -120, 32, 120); c.fill(); c.stroke();
  const col = o.col || '#2F6B3A', lit = o.lit || '#3F8A48';
  for (let k = 0; k < 4; k++){ const y = -110 - k*140, w = 230 - k*46 + R()*20; c.fillStyle = col; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(-w*.4, y-30, 0, y - 230); c.quadraticCurveTo(w*.4, y-30, w, y); c.quadraticCurveTo(0, y+30, -w, y); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = lit; c.beginPath(); c.moveTo(-w*.55, y-14); c.quadraticCurveTo(-w*.3, y-40, 0, y-200); c.quadraticCurveTo(-w*.1, y-60, -w*.55, y-14); c.fill(); }
  c.restore();
}
function drawBush(c, seed, s = 1, col = '#3F8A3A'){ const R = mulberry32(seed|0); c.save(); c.scale(s, s); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8;
  const b = []; for (let i = 0; i < 5; i++) b.push([(i-2)*38 + R()*14, -40 - R()*40, 46 + R()*20]);
  for (const [x,y,r] of b){ c.fillStyle = shadeHex(col, -.2); c.beginPath(); c.arc(x, y+8, r, 0, TAU); c.fill(); c.stroke(); }
  for (const [x,y,r] of b){ c.fillStyle = col; c.beginPath(); c.arc(x, y, r*.9, 0, TAU); c.fill(); c.fillStyle = shadeHex(col, .2); c.beginPath(); c.arc(x-r*.3, y-r*.3, r*.35, 0, TAU); c.fill(); }
  c.restore(); }
function drawFern(c, seed, s = 1, t = 0){ const R = mulberry32(seed|0); c.save(); c.scale(s, s); c.lineCap = 'round';
  for (let i = 0; i < 7; i++){ const a = -Math.PI/2 + (i-3)*.32 + Math.sin(t*1.3 + seed + i)*.03; const L = 90 + R()*50; const ex = Math.cos(a)*L, ey = Math.sin(a)*L;
    c.strokeStyle = '#1F4A22'; c.lineWidth = 10; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(ex*.5, ey*.7, ex, ey); c.stroke();
    c.strokeStyle = i%2 ? '#4E9A3A' : '#5DB043'; c.lineWidth = 6; c.stroke();
    for (let k = 1; k < 7; k++){ const f = k/7; const px = ex*f*.98, py = ey*f*(.7+.3*f); const l = (1-f)*26 + 6; for (const sd of [-1,1]){ c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a+sd*1.2)*l, py + Math.sin(a+sd*1.2)*l); c.stroke(); } } }
  c.restore(); }
function drawLamp(c, on = 0){ // street lamp head drawn at the top of a pole (billboard units)
  c.strokeStyle = '#111'; c.lineWidth = 6; c.fillStyle = '#2B2F33';
  c.beginPath(); c.moveTo(-34, 0); c.lineTo(34, 0); c.lineTo(22, -26); c.lineTo(-22, -26); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = on ? '#FFE9A8' : '#DDE6EA'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(18, 34); c.lineTo(-18, 34); c.closePath(); c.fill(); c.stroke();
  if (on){ glow(c, 0, 20, 160, 'rgba(255,220,140,.55)'); }
}
function drawPigeon(c, t, ph){ const peck = Math.max(0, Math.sin(t*5 + ph))**6; c.save(); c.strokeStyle = '#111'; c.lineWidth = 5;
  c.fillStyle = '#8A8F99'; c.beginPath(); c.ellipse(0, -18, 24, 15, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#6E7380'; c.beginPath(); c.ellipse(-6, -20, 16, 9, -.3, 0, TAU); c.fill();
  c.save(); c.translate(20, -30 + peck*18); c.fillStyle = '#5E8F7A'; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E8A33C'; c.beginPath(); c.moveTo(8, -2); c.lineTo(18, 2); c.lineTo(8, 4); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(3, -3, 2.5, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = '#D9534F'; c.lineWidth = 4; c.beginPath(); c.moveTo(-4, -4); c.lineTo(-6, 4); c.moveTo(6, -4); c.lineTo(8, 4); c.stroke(); c.restore(); }
function drawBird(c, t, ph){ const f = Math.sin(t*9 + ph); c.strokeStyle = '#222'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-70, -f*30); c.quadraticCurveTo(-30, -24, 0, 0); c.quadraticCurveTo(30, -24, 70, -f*30); c.stroke(); }
function drawCloud(c, seed){ const R = mulberry32(seed|0); c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(120,150,180,.35)'; c.lineWidth = 6;
  const b = []; for (let i = 0; i < 6; i++) b.push([(i-2.5)*70 + R()*30, -R()*50, 60 + R()*40]);
  c.beginPath(); for (const [x,y,r] of b){ c.moveTo(x+r, y); c.arc(x, y, r, 0, TAU); } c.fill(); c.fillStyle = 'rgba(200,220,240,.6)'; c.fillRect(-220, 10, 440, 30); }
function drawBag(c, col = '#1E1E1E', tie = true, s = 1){ // garbage bag (billboard, 100 units ≈ 1 m)
  c.save(); c.scale(s, s); c.strokeStyle = '#000'; c.lineWidth = 5; c.fillStyle = col;
  c.beginPath(); c.moveTo(-40, 0); c.bezierCurveTo(-58, -40, -46, -82, -12, -88); c.lineTo(-8, -100); c.lineTo(8, -100); c.lineTo(12, -88); c.bezierCurveTo(46, -82, 58, -40, 40, 0); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-26, -20); c.quadraticCurveTo(-36, -50, -18, -74); c.stroke();
  if (tie){ c.strokeStyle = '#000'; c.lineWidth = 4; c.fillStyle = col; c.beginPath(); c.moveTo(-6, -100); c.quadraticCurveTo(-22, -116, -16, -122); c.quadraticCurveTo(-4, -112, 0, -104); c.quadraticCurveTo(4, -112, 16, -122); c.quadraticCurveTo(22, -116, 6, -100); c.closePath(); c.fill(); c.stroke(); }
  c.restore(); }
function drawDiamond(c, r, t = 0, col = '#BFEFFF'){ // 2D brilliant-cut gem, centred
  c.save(); c.lineJoin = 'round'; c.strokeStyle = '#1B3A4B'; c.lineWidth = Math.max(2, r*.06);
  const top = -r*.35, gird = 0, bot = r*.95, w = r, tw = r*.55;
  c.fillStyle = col; c.beginPath(); c.moveTo(-tw, top); c.lineTo(tw, top); c.lineTo(w, gird); c.lineTo(0, bot); c.lineTo(-w, gird); c.closePath(); c.fill();
  const f = (pts, a)=>{ c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); c.fill(); };
  f([[-tw,top],[0,top],[-w*.45,gird]], .55); f([[0,top],[tw,top],[w*.45,gird]], .2); f([[-w,gird],[-w*.45,gird],[0,bot]], .35); f([[w*.45,gird],[w,gird],[0,bot]], .08);
  c.fillStyle = 'rgba(40,120,170,.25)'; c.beginPath(); c.moveTo(-w*.45, gird); c.lineTo(w*.45, gird); c.lineTo(0, bot); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-tw, top); c.lineTo(tw, top); c.lineTo(w, gird); c.lineTo(0, bot); c.lineTo(-w, gird); c.closePath(); c.stroke();
  c.lineWidth = Math.max(1, r*.03); c.beginPath(); c.moveTo(-w, gird); c.lineTo(w, gird); c.moveTo(-tw, top); c.lineTo(-w*.45, gird); c.lineTo(0, top); c.lineTo(w*.45, gird); c.lineTo(tw, top); c.moveTo(-w*.45, gird); c.lineTo(0, bot); c.lineTo(w*.45, gird); c.stroke();
  const tw2 = Math.max(0, Math.sin(t*4))**8; if (tw2 > .02) sparkle(c, -w*.3, top + r*.1, r*.7*tw2);
  c.restore(); }
function sparkle(c, x, y, s, col = '#FFFFFF'){ if (s <= .5) return; c.save(); c.translate(x, y); c.fillStyle = col; c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s*.12, -s*.12, s, 0); c.quadraticCurveTo(s*.12, s*.12, 0, s); c.quadraticCurveTo(-s*.12, s*.12, -s, 0); c.quadraticCurveTo(-s*.12, -s*.12, 0, -s); c.fill(); c.restore(); }
function drawGoldBar(c, s = 1){ c.save(); c.scale(s, s); c.strokeStyle = '#4A3000'; c.lineWidth = 4; c.lineJoin = 'round';
  c.fillStyle = '#C99A1A'; c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, 0); c.lineTo(38, -26); c.lineTo(-38, -26); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#F2C94C'; c.beginPath(); c.moveTo(-38, -26); c.lineTo(38, -26); c.lineTo(30, -36); c.lineTo(-30, -36); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-30, -22, 18, 4); c.restore(); }
function drawNecklace(c, s = 1, t = 0){ c.save(); c.scale(s, s); c.strokeStyle = '#E8C55A'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -10, 60, 26, 0, 0, Math.PI); c.stroke();
  const cols = ['#E63946','#2A9D8F','#BFEFFF','#9B5DE5','#F4D35E']; for (let i = 0; i < 7; i++){ const a = i/6*Math.PI; c.fillStyle = cols[i%5]; c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.arc(Math.cos(a)*60, -10 + Math.sin(a)*26, 8, 0, TAU); c.fill(); c.stroke(); }
  c.restore(); }
function drawSandwichSmall(c, s = 1){ c.save(); c.scale(s, s); c.strokeStyle = '#3A2410'; c.lineWidth = 4;
  c.fillStyle = '#E8B86A'; rrect(c, -50, -34, 100, 20, 10); c.fill(); c.stroke();
  c.fillStyle = '#C0392B'; c.beginPath(); c.ellipse(-20, -14, 22, 7, 0, 0, TAU); c.ellipse(16, -14, 22, 7, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#7CB342'; c.beginPath(); c.moveTo(-50, -12); for (let x = -50; x <= 50; x += 10) c.lineTo(x, -12 + (x/10%2 ? 5 : -3)); c.lineTo(50, -8); c.closePath(); c.fill();
  c.fillStyle = '#E8B86A'; rrect(c, -50, -10, 100, 16, 8); c.fill(); c.stroke();
  c.fillStyle = '#5A3A1A'; c.beginPath(); c.arc(50, -18, 18, Math.PI*.5, Math.PI*1.5); c.fill(); c.restore(); }
// a little sedan as a mesh (body + cabin + wheels); faces +x by default (yaw rotates)
function drawCar(c, pos, yaw, col, o = {}){
  const L = o.len || 4.6, Wd = 1.8; const cen = depth(V3.add(pos, [0, .6, 0]));
  const wheels = [[L*.32, Wd*.47], [-L*.32, Wd*.47], [L*.32, -Wd*.47], [-L*.32, -Wd*.47]].map(([dx, dz])=>{ const wp = xf([dx, .33, dz], pos, yaw); return {wp, z:depth(wp)}; });
  const wheel = w=>{ const q = proj(w.wp); if (!q) return; const r = .34*q.s; c.fillStyle = '#141414'; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.fill(); c.fillStyle = '#9AA3AB'; c.beginPath(); c.arc(q.x, q.y, r*.45, 0, TAU); c.fill(); c.strokeStyle = '#141414'; c.lineWidth = Math.max(1, r*.12); const a = (o.spin||0); c.beginPath(); c.moveTo(q.x + Math.cos(a)*r*.4, q.y + Math.sin(a)*r*.4); c.lineTo(q.x - Math.cos(a)*r*.4, q.y - Math.sin(a)*r*.4); c.stroke(); };
  for (const w of wheels) if (w.z > cen) wheel(w);
  if (o.inside) o.inside(c);
  box3(c, pos, [L, .75, Wd], [shade(col,.08), col, shade(col,-.12)], {y0:.32, yaw, lw:.05});
  const glass = o.night ? '#1C2A44' : '#9FD3F0';
  if (o.inside){ const P = (x, y, z)=>xf([x, y, z], pos, yaw); const a = L*.26, b = Wd*.45, y0 = 1.07, y1 = 1.62;
    box3(c, xf([-.25, 0, 0], pos, yaw), [L*.52, .07, Wd*.9], [shade(col,.1), col, col], {y0:y1-.07, yaw, lw:.04});
    for (const [x, z] of [[a-.25, b], [-a-.25, b], [a-.25, -b], [-a-.25, -b], [-.25, b], [-.25, -b]]) line3(c, P(x, y0, z), P(x + (x > -.25 ? -.12 : .05), y1, z), .07, shade(col, -.2)); }
  else box3(c, xf([-.25, 0, 0], pos, yaw), [L*.52, .55, Wd*.9], [shade(col,.1), glass, glass], {y0:1.07, yaw, lw:.05});
  for (const w of wheels) if (w.z <= cen) wheel(w);
  const hl = proj(xf([L/2+.01, .75, 0], pos, yaw)); if (hl && o.lights){ glow(c, hl.x, hl.y, hl.s*1.6, 'rgba(255,240,200,.7)'); }
  const tl = proj(xf([-L/2-.01, .8, Wd*.35], pos, yaw)); if (tl && o.brake){ c.fillStyle = '#FF2020'; c.fillRect(tl.x - .1*tl.s, tl.y - .05*tl.s, .2*tl.s, .1*tl.s); glow(c, tl.x, tl.y, tl.s*.8, 'rgba(255,40,40,.6)'); }
}
