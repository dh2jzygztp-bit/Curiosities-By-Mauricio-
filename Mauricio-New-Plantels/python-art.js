'use strict';
// =====================================================================
//  PYTHON ART: the Burmese python of the Everglades and the scenes of its Short.
//  Illustrated-documentary look of a Historias Bestiales Short (REFERENCIA_HB.md, ESTILO_ILUSTRADO.md):
//  soft realistic animals (no comic outline), warm key light from the top-right, depth of field,
//  numbers are the only text in the picture. Its own identity, so it looks like no other short of the channel:
//   - bright Everglades midday: gold-green sawgrass, sky-blue water, tree islands, big summer clouds
//   - a glowing X-ray lens that opens and closes the story: the deer inside the snake (the last frame is frame 0)
//   - anatomical crash zooms: the deer's skeleton inside, the skull and the jaw that doesn't unhinge,
//     the chin that splits, the gape wider than the head, the heart that grows, the transmitter, the robot rabbit
//  Scenes read the absolute time `t` of the voice (../burmese-python/words.json), so beats land on words.
//  The voice never names the place: the picture shows the swamp, the description says where it is.
// =====================================================================
(function(){
const {W, H, TAU, rng} = FX;
const {lg, texPat, grain} = ANI.H;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => { u = clamp(u); return u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2; };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const easeIn = u => Math.pow(clamp(u), 3);
const backOut = u => { const s = 1.70158; u = clamp(u) - 1; return 1 + (s + 1)*u*u*u + s*u*u; };
const lerp = (a, b, u) => a + (b - a)*u;
const seg = (t, a, b) => ease((t - a)/(b - a));            // eased 0..1 between two moments of the voice
const tin = (t, a, d = .32) => clamp((t - a)/d);           // linear 0..1 from a moment, over d seconds
const bump = (t, a, d = .3) => Math.sin(clamp((t - a)/d)*Math.PI);   // 0 → 1 → 0 over d seconds
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, u) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v)*clamp(u)).toString(16).padStart(2, '0')).join(''); };
const mixRGB = (a, b, u) => { const A = a.split(',').map(Number), B = b.split(',').map(Number); return A.map((v, i) => Math.round(v + (B[i] - v)*clamp(u))).join(','); };
const S = {};
const MP = (mp, t) => mp || {t, expr:'talk', pose:'idle', talk:0, blink:0};
const poly = (c, pts) => { pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };

// soft fill: texture + a faint dark edge, no comic outline
let TOON = 0; // ink width for the comic thumbnail; 0 in the video
const F = c => { c.fill(); c.save(); c.fillStyle = texPat(c); c.globalAlpha *= .2; c.fill(); c.restore();
  c.save(); c.lineJoin = 'round'; c.strokeStyle = TOON ? '#000' : 'rgba(30,20,12,.22)'; c.lineWidth = TOON || 2; c.stroke(); c.restore(); };
function capsule(c, a, b, r0, r1, sub){ // tapered segment with round ends
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), d = Math.asin(clamp((r0 - r1)/L, -1, 1));
  if (!sub) c.beginPath(); else c.moveTo(a[0] + Math.cos(ang + Math.PI/2 + d)*r0, a[1] + Math.sin(ang + Math.PI/2 + d)*r0);
  c.arc(a[0], a[1], r0, ang + Math.PI/2 + d, ang - Math.PI/2 - d); c.arc(b[0], b[1], r1, ang - Math.PI/2 - d, ang + Math.PI/2 + d); c.closePath(); }

// ------------------------------------------------------------ camera, layers, numbers, Mauricio, effects
const camera = (c, cx, cy, z) => { c.translate(W/2, H/2); c.scale(z, z); c.translate(-cx, -cy); };
// camera keyframes [[t, cx, cy, zoom, curve]]: curve 'o' easeOut, 'b' backOut (crash zoom), 'i' easeIn, 'l' linear, default ease.
// zoom is interpolated in log space, so a zoom from 1 to 4 feels as fast at the end as at the start.
function kf(t, K){
  if (t <= K[0][0]) return K[0].slice(1, 4);
  for (let i = 1; i < K.length; i++){ const a = K[i - 1], b = K[i]; if (t <= b[0]){ const u = (t - a[0])/((b[0] - a[0]) || 1);
    const f = b[4] === 'o' ? easeOut(u) : b[4] === 'b' ? backOut(u) : b[4] === 'i' ? easeIn(u) : b[4] === 'l' ? clamp(u) : ease(u);
    return [lerp(a[1], b[1], f), lerp(a[2], b[2], f), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), f))]; } }
  return K[K.length - 1].slice(1, 4);
}
function cam(c, t, K, roll = 0){ const [x, y, z] = kf(t, K); c.translate(W/2, H/2); if (roll) c.rotate(roll); c.scale(z, z); c.translate(-x, -y); return z; }
const pool = {};
function off(name){
  if (!pool[name]){ const cv = document.createElement('canvas'); cv.width = W; cv.height = H; pool[name] = cv; }
  const g = pool[name].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  g.shadowBlur = 0; g.shadowColor = 'rgba(0,0,0,0)'; g.setLineDash([]); g.clearRect(0, 0, W, H); return g;
}
function layer(c, draw, o = {}){ // draw off-screen with the same transform, then composite blurred (depth of field)
  const name = o.name || 'layer', g = off(name); g.setTransform(c.getTransform()); draw(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const f = [o.blur ? `blur(${o.blur}px)` : '', o.filter || ''].join(' ').trim(); if (f) c.filter = f;
  c.globalAlpha *= o.alpha ?? 1; c.drawImage(pool[name], 0, 0); c.restore();
}
function num(c, txt, x, y, size, col = 'gold', u = 1, o = {}){
  const a = clamp(u*2.2)*(o.a ?? 1); if (u <= 0 || a <= 0) return;
  const sc = .55 + .45*backOut(u);
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot);
  const font = sz => `900 ${sz}px "Inter Display", Inter, sans-serif`;
  c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle';
  const sx = .88, mw = o.maxW || 980, w = c.measureText(txt).width*sx; if (w > mw){ size *= mw/w; c.font = font(size); }
  c.scale(sx, 1); c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,10,20,.55)'; c.shadowBlur = size*.22; c.shadowOffsetY = size*.05;
  c.strokeStyle = 'rgba(10,12,18,.92)'; c.lineWidth = size*.075; c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(0,0,0,0)';
  const pal = col === 'gold' ? [[0, '#FFF1B8'], [.45, '#FFCB45'], [1, '#E3901A']] : col === 'blue' ? [[0, '#F2FBFF'], [1, '#7FCDEF']] : col === 'red' ? [[0, '#FFD2C8'], [1, '#E8473A']] : [[0, '#FFFFFF'], [1, '#D3E4EC']];
  c.fillStyle = lg(c, 0, -size*.42, 0, size*.42, pal); c.fillText(txt, 0, 0);
  c.restore();
}
let MC = null;
function mauIn(c, x, y, sc, mp, o = {}){ // Mauricio lit like the scene: a warm key from the top-right, a light cool shade
  if (!MC){ MC = document.createElement('canvas'); MC.width = 1300; MC.height = 1500; }
  const g = MC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1300, 1500); g.save();
  MAU.mauBust(g, 650, 600, sc, {...mp, headY:0, prop:o.prop});
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(1300, 0, 0, 1500); gr.addColorStop(0, 'rgba(255,228,180,.14)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,70,90,.22)');
  g.fillStyle = gr; g.fillRect(0, 0, 1300, 1500);
  g.restore();
  c.save(); c.shadowColor = 'rgba(255,214,150,.85)'; c.shadowOffsetX = 5; c.shadowOffsetY = -4; c.shadowBlur = 0;
  c.drawImage(MC, x - 650, y - 600); c.restore();
}
function speed(c, cx, cy, a, seed = 3){ if (a <= 0) return; const r = rng(seed); c.save(); c.globalAlpha = clamp(a); c.lineCap = 'round';
  for (let i = 0; i < 54; i++){ const ang = r()*TAU, r0 = 260 + r()*260, r1 = r0 + 320 + r()*560; c.strokeStyle = i % 3 ? 'rgba(255,255,255,.85)' : 'rgba(255,214,120,.8)'; c.lineWidth = 3 + r()*8;
    c.beginPath(); c.moveTo(cx + Math.cos(ang)*r0, cy + Math.sin(ang)*r0); c.lineTo(cx + Math.cos(ang)*r1, cy + Math.sin(ang)*r1); c.stroke(); } c.restore(); }
function flash(c, t, t0, a = .55, d = .28, col = '255,250,235'){ if (t < t0) return; const k = a*(1 - (t - t0)/d); if (k <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${k})`; c.fillRect(0, 0, W, H); c.restore(); }
function grey(c, a){ if (a <= .01) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = `grayscale(${clamp(a)}) brightness(${1 - .1*a})`; c.drawImage(c.canvas, 0, 0); c.restore(); }
function shade(c, a, col = '6,12,20'){ if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${a})`; c.fillRect(0, 0, W, H); c.restore(); }
function ringAt(c, x, y, t, t0, R = 320, col = '255,205,90', d = .55){ const u = (t - t0)/d; if (u < 0 || u > 1) return;
  c.save(); c.strokeStyle = `rgba(${col},${.9*(1 - u)})`; c.lineWidth = 16*(1 - u) + 2; c.shadowColor = `rgba(${col},.9)`; c.shadowBlur = 24; c.beginPath(); c.arc(x, y, R*easeOut(u) + 20, 0, TAU); c.stroke(); c.restore(); }
function spark(c, x, y, R, a){ c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,236,170,${a})`; c.beginPath();
  for (let i = 0; i < 8; i++){ const rr = i % 2 ? R*.22 : R, an = i*Math.PI/4; c.lineTo(x + Math.cos(an)*rr, y + Math.sin(an)*rr); } c.closePath(); c.fill(); c.restore(); }
function sparkles(c, x, y, t, t0, n = 14, spread = 260, seed = 3){ const u = (t - t0)/.9; if (u < 0 || u > 1) return; const r = rng(seed);
  for (let i = 0; i < n; i++){ const a = r()*TAU, d = spread*(.3 + r()*.7)*easeOut(u); spark(c, x + Math.cos(a)*d, y + Math.sin(a)*d, (10 + r()*16)*(1 - u*.6), .9*(1 - u)); } }
function motes(c, t, n = 20, seed = 5, col = '255,232,190'){ const r = rng(seed); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const x = ((r()*W + Math.sin(t*.5 + i)*40 + t*(8 + r()*14)) % W + W) % W, y = ((r()*H - t*(10 + r()*24)) % H + H) % H, R = 2 + r()*5;
    c.fillStyle = `rgba(${col},${.12 + .3*r()})`; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); } c.restore(); }
const END = (c, t, o = {}) => { motes(c, t, o.n ?? 20, 5, o.col); grain(c); };

// ------------------------------------------------------------ geometry
const LD = [.5, -.866];                                   // toward the key light (top-right), screen space
function spline(pts, n){ const out = [], m = pts.length;   // Catmull-Rom through the control points
  for (let i = 0; i <= n; i++){ const f = i/n*(m - 1), k = Math.min(m - 2, Math.floor(f)), u = f - k;
    const p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(m - 1, k + 2)];
    const cr = j => .5*((2*p1[j]) + (-p0[j] + p2[j])*u + (2*p0[j] - 5*p1[j] + 4*p2[j] - p3[j])*u*u + (-p0[j] + 3*p1[j] - 3*p2[j] + p3[j])*u*u*u);
    out.push([cr(0), cr(1)]); }
  return out; }
const hsh = (a, b, n) => { const v = Math.sin(a*127.1 + b*311.7 + n*74.7)*43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------ the python (seen from above / three-quarter, head first)
//  o: pts (control points, head first), R (body radius), n (samples), bulge [{u, a, w}], seed, head:{s, open, tongue, look},
//     t, alpha, xr (0..1 the whole body turns to X-ray), noHead, shadow, pal
const PY = {base:'#CDAA6C', base2:'#A9864F', blot:'#5B3A20', blot2:'#3A2413', edge:'#1B110A', cream:'#EBDDB4'};
function pyGeo(o){
  const P = spline(o.pts, o.n || 150), L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const tot = L[L.length - 1] || 1, R = o.R || 60, G = [], tail = o.tail ?? .58;
  for (let i = 0; i < P.length; i++){
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, tx = dx/l, ty = dy/l, u = L[i]/tot;
    let r = R*(u < .05 ? .82 + .18*u/.05 : 1)*(u > tail ? Math.max(.05, 1 - Math.pow((u - tail)/(1 - tail), 1.25)*.95) : 1);
    for (const q of (o.bulge || [])) r += R*q.a*Math.exp(-Math.pow((u - q.u)/q.w, 2))*(q.lump ? 1 + q.lump*Math.sin((u - q.u)/q.w*7) : 1);
    G.push({x: P[i][0], y: P[i][1], tx, ty, nx: -ty, ny: tx, u, s: L[i], r});
  }
  return {G, tot, R};
}
function at(G, s){ let i = 1; while (i < G.length - 1 && G[i].s < s) i++; const a = G[i - 1], b = G[i], f = clamp((s - a.s)/((b.s - a.s) || 1));
  return {x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), tx: lerp(a.tx, b.tx, f), ty: lerp(a.ty, b.ty, f), nx: lerp(a.nx, b.nx, f), ny: lerp(a.ny, b.ny, f), r: lerp(a.r, b.r, f), u: lerp(a.u, b.u, f)}; }
function bodyPath(c, G, grow = 0){ c.beginPath(); G.forEach((p, i) => { const r = p.r + grow; i ? c.lineTo(p.x + p.nx*r, p.y + p.ny*r) : c.moveTo(p.x + p.nx*r, p.y + p.ny*r); });
  const e = G[G.length - 1], aE = Math.atan2(e.ny, e.nx); c.arc(e.x, e.y, e.r + grow, aE, aE - Math.PI, true);
  for (let i = G.length - 1; i >= 0; i--){ const p = G[i], r = p.r + grow; c.lineTo(p.x - p.nx*r, p.y - p.ny*r); }
  const h = G[0], aH = Math.atan2(h.ny, h.nx); c.arc(h.x, h.y, h.r + grow, aH + Math.PI, aH, true); c.closePath(); }
// a band along the body, offset toward the light: centre and half-width in units of the local radius
function band(c, G, cen, hw, col, blur, i0 = 0){ c.save(); if (blur) c.filter = `blur(${blur}px)`; c.fillStyle = col; c.beginPath();
  for (let i = i0; i < G.length; i++){ const p = G[i], d = LD[0]*p.nx + LD[1]*p.ny, o = (cen*d + hw)*p.r; i > i0 ? c.lineTo(p.x + p.nx*o, p.y + p.ny*o) : c.moveTo(p.x + p.nx*o, p.y + p.ny*o); }
  for (let i = G.length - 1; i >= i0; i--){ const p = G[i], d = LD[0]*p.nx + LD[1]*p.ny, o = (cen*d - hw)*p.r; c.lineTo(p.x + p.nx*o, p.y + p.ny*o); }
  c.closePath(); c.fill(); c.restore(); }
let SCALES = null;
function scalePat(c){ if (!SCALES){ const cv = document.createElement('canvas'); cv.width = 36; cv.height = 32; const g = cv.getContext('2d');
    for (const [x, y] of [[0, 0], [18, 16], [36, 0], [0, 32], [36, 32]]){ g.beginPath(); g.moveTo(x, y - 15); g.quadraticCurveTo(x + 15, y - 2, x, y + 15); g.quadraticCurveTo(x - 15, y - 2, x, y - 15);
      g.fillStyle = 'rgba(255,255,255,.07)'; g.fill(); g.strokeStyle = 'rgba(20,12,6,.22)'; g.lineWidth = 2; g.stroke(); }
    SCALES = c.createPattern(cv, 'repeat'); } return SCALES; }
function blotch(c, p, a, b, off, seed, fill, edge, ew){ // irregular blotch in the local frame of a body point
  const cx = p.x + p.nx*off, cy = p.y + p.ny*off; c.beginPath();
  for (let j = 0; j <= 22; j++){ const an = j/22*TAU, rr = 1 + .14*Math.sin(an*3 + seed*7) + .08*Math.sin(an*5 + seed*3.1), ex = Math.cos(an)*a*rr, ey = Math.sin(an)*b*rr;
    const x = cx + p.tx*ex + p.nx*ey, y = cy + p.ty*ex + p.ny*ey; j ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.closePath(); c.fillStyle = fill; c.fill(); if (edge){ c.strokeStyle = edge; c.lineWidth = ew; c.stroke(); } }
function python(c, o = {}){
  const {G, tot, R} = o.geo || pyGeo(o), pal = o.pal || PY, r = rng(o.seed || 7);
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.shadow !== false){ c.save(); c.filter = `blur(${R*.35}px)`; c.translate(R*.18, R*.42); bodyPath(c, G); c.fillStyle = 'rgba(20,24,10,.38)'; c.fill(); c.restore(); }
  bodyPath(c, G); c.fillStyle = pal.base; c.fill();
  c.save(); bodyPath(c, G); c.clip();
  band(c, G, -.5, .55, pal.base2, R*.2);                                  // the shade side is a bit darker
  const sp = R*1.3; let k = 0;
  for (let s = sp*.55; s < tot - R*.3; s += sp*(.86 + r()*.28), k++){ const p = at(G, s); if (p.r < R*.16) break;
    const q = at(G, s + sp*.5);
    for (const sd of [-1, 1]) blotch(c, q, sp*.17, q.r*.2, sd*q.r*.86, k + sd, pal.blot, pal.edge, R*.05);
    blotch(c, p, sp*.36*(.9 + r()*.2), p.r*.66, (r() - .5)*p.r*.12, k, pal.blot, pal.edge, R*.075);
    blotch(c, p, sp*.18, p.r*.3, 0, k + 3, 'rgba(120,82,44,.55)'); }
  for (let s = sp*.3; s < tot - R*.3; s += sp*.5){ const p = at(G, s); if (p.r < R*.2) break; for (const sd of [-1, 1]){ c.fillStyle = 'rgba(240,226,186,.55)'; c.beginPath(); c.arc(p.x + p.nx*sd*p.r*.86, p.y + p.ny*sd*p.r*.86, p.r*.07, 0, TAU); c.fill(); } }
  c.save(); c.globalAlpha *= .55; c.fillStyle = scalePat(c); bodyPath(c, G); c.fill(); c.restore();
  c.save(); c.globalAlpha *= .22; c.fillStyle = texPat(c); bodyPath(c, G); c.fill(); c.restore();
  band(c, G, -.62, .42, 'rgba(26,16,6,.42)', R*.22);                       // shadow side
  band(c, G, .42, .2, 'rgba(255,240,206,.34)', R*.12);                     // key light
  band(c, G, .5, .06, 'rgba(196,236,255,.42)', R*.04);                     // glossy, faintly iridescent sheen
  bodyPath(c, G); c.strokeStyle = 'rgba(28,16,6,.4)'; c.lineWidth = R*.38; c.stroke();   // rounded edges
  c.restore();
  bodyPath(c, G); c.strokeStyle = 'rgba(24,14,6,.45)'; c.lineWidth = 2.5; c.stroke();
  if (!o.noHead){ const h = G[0], hs = o.head?.s ?? R/52; headTop(c, h.x - h.tx*R*.25, h.y - h.ty*R*.25, Math.atan2(-h.ty, -h.tx), hs, {...(o.head || {}), t: o.t}); }
  c.restore();
  if (o.xr > 0) pyX(c, {G, tot, R}, o, o.xr);
  return {G, tot, R};
}
// head seen from above, snout toward +x; the back of the head (x = -60) matches a neck of radius about 52*s
function eyeTop(c, x, y, sd, o = {}){ c.save(); c.translate(x, y);
  c.fillStyle = '#2A1A0C'; c.beginPath(); c.ellipse(0, 0, 19, 13, sd*.25, 0, TAU); c.fill();
  const g = c.createRadialGradient(-4, -3*sd, 1, 0, 0, 15); g.addColorStop(0, '#E9B45A'); g.addColorStop(.6, '#A8661E'); g.addColorStop(1, '#4E2A0C'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 15, 10.5, sd*.25, 0, TAU); c.fill();
  c.fillStyle = '#0A0603'; c.beginPath(); c.ellipse((o.look || 0)*4, 0, 2.6, 9, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(5, -4, 4, 2.4, -.5, 0, TAU); c.fill();
  c.restore(); }
function tongue(c, x, y, f, t, s = 1){ if (f <= 0) return; const L = 120*f*s, w = Math.sin(t*38)*10*f*s; c.save(); c.lineCap = 'round';
  c.strokeStyle = '#2A1424'; c.lineWidth = 9*s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L*.5, y + w, x + L*.8, y + w*.4); c.stroke();
  c.lineWidth = 6*s; c.beginPath(); c.moveTo(x + L*.78, y + w*.4); c.lineTo(x + L, y + w*.4 - 22*f*s); c.moveTo(x + L*.78, y + w*.4); c.lineTo(x + L, y + w*.4 + 22*f*s); c.stroke();
  c.strokeStyle = 'rgba(180,140,190,.5)'; c.lineWidth = 2*s; c.beginPath(); c.moveTo(x + 6, y - 2); c.quadraticCurveTo(x + L*.5, y + w - 3, x + L*.78, y + w*.4 - 2); c.stroke(); c.restore(); }
function headShape(c){ c.beginPath(); c.moveTo(-64, -44); c.bezierCurveTo(-22, -60, 50, -62, 112, -40); c.quadraticCurveTo(168, -24, 170, 0); c.quadraticCurveTo(168, 24, 112, 40);
  c.bezierCurveTo(50, 62, -22, 60, -64, 44); c.quadraticCurveTo(-74, 0, -64, -44); c.closePath(); }
function headTop(c, x, y, ang, s, o = {}){
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const t = o.t || 0, la = -ang, lx = Math.cos(la)*LD[0] - Math.sin(la)*LD[1], ly = Math.sin(la)*LD[0] + Math.cos(la)*LD[1];   // light in head space
  c.save(); c.filter = 'blur(10px)'; headShape(c); c.fillStyle = 'rgba(20,24,10,.35)'; c.translate(10, 22); c.fill(); c.restore();
  headShape(c); c.fillStyle = lg(c, -62, 0, 172, 0, [[0, PY.base2], [.6, PY.base], [1, '#D9BC84']]); c.fill();
  c.save(); headShape(c); c.clip();
  c.fillStyle = '#6E4828'; c.beginPath(); c.moveTo(150, 0); c.quadraticCurveTo(104, -9, 44, -20); c.quadraticCurveTo(-16, -30, -80, -26); c.lineTo(-80, 26); c.quadraticCurveTo(-16, 30, 44, 20); c.quadraticCurveTo(104, 9, 150, 0); c.closePath();
  c.fill(); c.strokeStyle = PY.edge; c.lineWidth = 3.5; c.stroke();
  c.fillStyle = 'rgba(150,108,62,.55)'; c.beginPath(); c.ellipse(30, 0, 64, 8, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(60,36,16,.55)'; c.lineWidth = 5; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(62, sd*50); c.quadraticCurveTo(10, sd*48, -66, sd*40); c.stroke(); }
  c.save(); c.globalAlpha = .5; c.fillStyle = scalePat(c); c.fillRect(-90, -80, 280, 160); c.restore();
  c.save(); c.globalAlpha = .2; c.fillStyle = texPat(c); c.fillRect(-90, -80, 280, 160); c.restore();
  c.strokeStyle = 'rgba(238,222,176,.7)'; c.lineWidth = 12; headShape(c); c.stroke();
  const sh = c.createLinearGradient(-lx*80, -ly*80, lx*80, ly*80); sh.addColorStop(0, 'rgba(26,16,6,.45)'); sh.addColorStop(.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(255,242,210,.32)'); c.fillStyle = sh; c.fillRect(-90, -80, 280, 160);
  c.restore();
  headShape(c); c.strokeStyle = 'rgba(24,14,6,.5)'; c.lineWidth = 3; c.stroke();
  for (const sd of [-1, 1]){ c.fillStyle = '#21140B'; c.beginPath(); c.ellipse(152, sd*13, 6, 3.4, sd*.5, 0, TAU); c.fill(); }
  for (const sd of [-1, 1]) eyeTop(c, 74, sd*45, sd, o);
  tongue(c, 172, 0, o.tongue ?? Math.max(0, Math.sin(t*2.2))*.9, t);
  c.restore(); }

// the X-ray of the python: glowing outline, the spine and hundreds of ribs (they splay around a meal)
const XC = {edge:'150,215,255', fill:'#0B2236', bone:'225,242,255', core:'90,160,220'};
function pyX(c, geo, o, a, T = XC){
  const {G, R} = geo, g = off('pyx'); g.setTransform(c.getTransform()); const B = v => `rgba(${T.bone},${v})`;
  g.save(); g.shadowColor = `rgba(${T.edge},1)`; g.shadowBlur = 26; g.strokeStyle = `rgba(${T.edge},.95)`; g.lineWidth = R*.1; bodyPath(g, G); g.stroke(); g.restore();
  bodyPath(g, G); g.fillStyle = T.fill; g.fill();
  g.save(); bodyPath(g, G); g.clip();
  g.lineCap = 'round';
  for (let i = 2; i < G.length - 1; i += 1){ const p = G[i]; if (p.r < R*.12) break; const L = p.r*.9, back = -p.r*.22;
    g.strokeStyle = B(o.ribA ?? .5); g.lineWidth = R*.06;
    for (const sd of [-1, 1]){ g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(p.x + p.nx*sd*L*.6 + p.tx*back*.2, p.y + p.ny*sd*L*.6 + p.ty*back*.2, p.x + p.nx*sd*L + p.tx*back, p.y + p.ny*sd*L + p.ty*back); g.stroke(); } }
  g.strokeStyle = B(.9); g.lineWidth = R*.16; g.beginPath(); G.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke();
  g.fillStyle = B(1); for (let i = 1; i < G.length - 1; i += 2){ const p = G[i]; if (p.r < R*.1) break; g.beginPath(); g.ellipse(p.x, p.y, R*.12, R*.09, Math.atan2(p.ty, p.tx), 0, TAU); g.fill(); }
  if (o.inside) o.inside(g);
  g.restore();
  if (!o.noHead){ const h = G[0], s = o.head?.s ?? R/52; g.save(); g.translate(h.x - h.tx*R*.25, h.y - h.ty*R*.25); g.rotate(Math.atan2(-h.ty, -h.tx)); g.scale(s, s);
    g.shadowColor = `rgba(${T.edge},1)`; g.shadowBlur = 20; g.strokeStyle = `rgba(${T.edge},.95)`; g.lineWidth = 7; headShape(g); g.stroke(); g.shadowBlur = 0; g.fillStyle = T.fill; headShape(g); g.fill();
    skullTop(g, B); g.restore(); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= a; c.drawImage(pool.pyx, 0, 0); c.restore();
}
function skullTop(g, B){ g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = B(.85); g.lineWidth = 7;
  g.beginPath(); g.moveTo(-50, 0); g.bezierCurveTo(-40, -36, 40, -34, 80, -22); g.quadraticCurveTo(150, -14, 160, 0); g.quadraticCurveTo(150, 14, 80, 22); g.bezierCurveTo(40, 34, -40, 36, -50, 0); g.stroke();
  for (const sd of [-1, 1]){ g.beginPath(); g.arc(78, sd*40, 17, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-40, sd*30); g.quadraticCurveTo(60, sd*62, 158, sd*14); g.stroke(); } }

// ------------------------------------------------------------ the deer (white-tailed, side view facing right, hooves at y = 0, about 400 tall)
const DC = {coat:'#B07843', coat2:'#80522A', belly:'#F1E7D4', dark:'#2A1A0E', hoof:'#2B2320'};
function deerLegs(o){ const w = o.walk || 0, wa = o.wa || 0, sw = k => Math.sin(w + k)*.32*wa, lie = o.lie || 0;
  const leg = (hx, hy, k, back) => { if (lie){ const s2 = back ? -1 : 1; return [[hx, hy], [hx + s2*70, hy + 70], [hx + s2*130, hy + 80]]; }
    const a = sw(k), kx = hx + Math.sin(a)*95 + (back ? -22 : 8), ky = hy + Math.cos(a)*95, fx = kx + Math.sin(a*.4)*92 + (back ? 26 : 2), fy = ky + 92; return [[hx, hy], [kx, ky], [fx, fy]]; };
  const y0 = lie ? 120 : 0;
  return {far: [leg(95, -186 + y0, Math.PI, false), leg(-118, -196 + y0, 0, true)], near: [leg(116, -186 + y0, 0, false), leg(-100, -196 + y0, Math.PI, true)], y0}; }
function deerLeg(c, L, col, dk){ const [a, b, f] = L; capsule(c, a, b, 20, 12); c.fillStyle = col; F(c); capsule(c, b, f, 12, 8); c.fillStyle = col; F(c);
  c.fillStyle = dk ? '#1E1612' : DC.hoof; c.beginPath(); c.ellipse(f[0] + 5, f[1] - 4, 12, 8, 0, 0, TAU); c.fill(); }
function deer(c, o = {}){
  const s = o.s || 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(o.flip ? -s : s, s); if (o.rot) c.rotate(o.rot); if (o.alpha != null) c.globalAlpha *= o.alpha;
  const Lg = deerLegs(o), y0 = Lg.y0, t = o.t || 0;
  if (o.shadow !== false && !o.lie){ c.save(); c.filter = 'blur(12px)'; c.fillStyle = 'rgba(20,24,10,.35)'; c.beginPath(); c.ellipse(0, 4, 200, 26, 0, 0, TAU); c.fill(); c.restore(); }
  for (const L of Lg.far) deerLeg(c, L, DC.coat2, true);
  // neck and head
  const hb = Math.sin(t*1.7)*4, nk = [[96, -236 + y0], [168, -338 + y0 + hb]];
  capsule(c, nk[0], nk[1], 50, 30); c.fillStyle = lg(c, 90, -340, 180, -230, [[0, DC.coat], [1, DC.coat2]]); F(c);
  c.fillStyle = 'rgba(241,231,212,.9)'; c.beginPath(); c.ellipse(150, -300 + y0 + hb, 14, 30, -.5, 0, TAU); c.fill();
  // body: chest to rump, white belly
  c.beginPath(); c.moveTo(-180, -250 + y0); c.bezierCurveTo(-176, -300 + y0, -60, -296 + y0, 40, -286 + y0); c.bezierCurveTo(120, -282 + y0, 150, -250 + y0, 146, -206 + y0);
  c.bezierCurveTo(140, -168 + y0, 90, -152 + y0, 20, -158 + y0); c.bezierCurveTo(-60, -160 + y0, -150, -160 + y0, -176, -200 + y0); c.closePath();
  c.fillStyle = lg(c, 0, -296 + y0, 0, -154 + y0, [[0, DC.coat2], [.25, DC.coat], [.72, DC.coat], [.88, '#D8C3A2'], [1, DC.belly]]); F(c);
  c.save(); c.clip(); c.fillStyle = 'rgba(255,236,200,.18)'; c.beginPath(); c.ellipse(-10, -286 + y0, 170, 30, 0, 0, TAU); c.fill(); c.restore();
  // tail: brown on top, a white flag underneath
  c.fillStyle = DC.belly; c.beginPath(); c.ellipse(-188, -258 + y0, 16, 30, .5, 0, TAU); c.fill(); c.fillStyle = DC.coat2; c.beginPath(); c.ellipse(-184, -266 + y0, 9, 22, .5, 0, TAU); c.fill();
  // head
  c.save(); c.translate(176, -350 + y0 + hb); c.rotate(.42);
  c.fillStyle = lg(c, -20, -30, 60, 30, [[0, DC.coat], [1, DC.coat2]]); c.beginPath(); c.moveTo(-34, -22); c.bezierCurveTo(0, -38, 44, -26, 74, -6); c.quadraticCurveTo(84, 6, 74, 16); c.bezierCurveTo(40, 26, 0, 30, -30, 22); c.quadraticCurveTo(-44, 0, -34, -22); c.closePath(); F(c);
  c.fillStyle = DC.dark; c.beginPath(); c.ellipse(76, 5, 11, 9, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(241,231,212,.85)'; c.beginPath(); c.ellipse(52, 14, 16, 6, .1, 0, TAU); c.fill(); c.beginPath(); c.ellipse(6, -14, 12, 5, -.2, 0, TAU); c.fill();
  c.fillStyle = '#120A05'; c.beginPath(); c.ellipse(10, -6, 8, 7, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(13, -9, 2.4, 0, TAU); c.fill();
  for (const [ex, ey, ea] of [[-26, -26, -1.9], [-14, -30, -1.55]]){ c.save(); c.translate(ex, ey); c.rotate(ea + Math.sin(t*3 + ex)*.05); c.fillStyle = DC.coat; c.beginPath(); c.ellipse(0, -30, 14, 34, 0, 0, TAU); F(c); c.fillStyle = 'rgba(240,210,190,.6)'; c.beginPath(); c.ellipse(0, -30, 7, 24, 0, 0, TAU); c.fill(); c.restore(); }
  c.restore();
  for (const L of Lg.near) deerLeg(c, L, DC.coat, false);
  c.restore(); }
// its skeleton in the same coordinates (drawn on an X-ray layer)
function deerBones(g, o = {}){
  const s = o.s || 1, B = o.B || (v => `rgba(${XC.bone},${v})`); g.save(); g.translate(o.x || 0, o.y || 0); g.scale(o.flip ? -s : s, s); if (o.rot) g.rotate(o.rot);
  const Lg = deerLegs(o), y0 = Lg.y0; g.lineCap = 'round'; g.lineJoin = 'round';
  const sp = [[-182, -244], [-120, -262], [-40, -270], [40, -268], [104, -258], [130, -288], [160, -330], [176, -352]].map(([x, y]) => [x, y + y0]);
  g.strokeStyle = B(.92); g.lineWidth = 12; g.beginPath(); sp.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.fillStyle = B(1); for (let i = 0; i < 16; i++){ const f = i/15, k = Math.min(6, Math.floor(f*7)), u = f*7 - k, a = sp[k], b = sp[k + 1]; g.beginPath(); g.arc(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 8, 0, TAU); g.fill(); }
  g.strokeStyle = B(.7); g.lineWidth = 7; for (let i = 0; i < 9; i++){ const x = -70 + i*20; g.beginPath(); g.moveTo(x, -268 + y0); g.bezierCurveTo(x + 30, -236 + y0, x + 26, -190 + y0, x + 6, -168 + y0); g.stroke(); }
  g.lineWidth = 8; g.beginPath(); g.ellipse(-150, -232 + y0, 40, 26, .3, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(80, -270 + y0); g.lineTo(122, -196 + y0); g.lineTo(70, -210 + y0); g.closePath(); g.stroke();
  for (const L of [...Lg.far, ...Lg.near]){ g.strokeStyle = B(.85); g.lineWidth = 9; g.beginPath(); g.moveTo(L[0][0], L[0][1]); g.lineTo(L[1][0], L[1][1]); g.lineTo(L[2][0], L[2][1]); g.stroke();
    g.fillStyle = B(1); for (const p of L){ g.beginPath(); g.arc(p[0], p[1], 9, 0, TAU); g.fill(); } }
  g.save(); g.translate(176, -350 + y0); g.rotate(.42); g.strokeStyle = B(.95); g.lineWidth = 7;
  g.beginPath(); g.moveTo(-30, -18); g.bezierCurveTo(0, -34, 44, -22, 76, -4); g.lineTo(72, 10); g.bezierCurveTo(40, 20, 0, 24, -28, 18); g.closePath(); g.stroke();
  g.beginPath(); g.arc(8, -6, 11, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-20, 22); g.quadraticCurveTo(30, 34, 70, 16); g.stroke(); g.restore();
  g.restore(); }

// ------------------------------------------------------------ the Everglades from the ground: sky, river of grass, sloughs, tree islands
function sky(c, hz, o = {}){
  c.fillStyle = lg(c, 0, hz - 1500, 0, hz, [[0, o.c0 || '#2F8FD6'], [.55, o.c1 || '#7CC4EE'], [1, o.c2 || '#DDF0F4']]); c.fillRect(-2500, hz - 4000, W + 5000, 4040);
  const sx = o.sx ?? 900, sy = o.sy ?? 120, s = c.createRadialGradient(sx, sy, 0, sx, sy, 1100);
  s.addColorStop(0, `rgba(255,246,218,${o.sun ?? .9})`); s.addColorStop(.2, `rgba(255,236,190,${.4*(o.sun ?? .9)})`); s.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = s; c.fillRect(-2500, hz - 4000, W + 5000, 4040);
  if (o.clouds !== false){ const r = rng(o.cseed || 21), t = o.t || 0;
    for (let i = 0; i < 7; i++){ const x = ((r()*2200 + t*(5 + r()*6)) % 2200) - 560, y = hz - 120 - Math.pow(r(), 1.4)*900, w = (170 + r()*240)*(1 - (hz - y)/2400);
      for (let k = 0; k < 6; k++){ const px = x + (k - 2.5)*w*.34, py = y - Math.sin(k/5*Math.PI)*w*.32 - (k % 2)*w*.08, R = w*(.3 + .1*Math.sin(k*2.3 + i));
        const g = c.createRadialGradient(px - R*.2, py - R*.3, R*.05, px, py, R); g.addColorStop(0, `rgba(255,255,255,${.95*(o.cloudA ?? 1)})`); g.addColorStop(.65, `rgba(244,248,252,${.7*(o.cloudA ?? 1)})`); g.addColorStop(1, 'rgba(225,236,246,0)');
        c.fillStyle = g; c.fillRect(px - R, py - R, R*2, R*2); }
      c.fillStyle = lg(c, 0, y, 0, y + w*.25, [[0, `rgba(190,206,226,${.35*(o.cloudA ?? 1)})`], [1, 'rgba(190,206,226,0)']]); c.beginPath(); c.ellipse(x, y + w*.08, w*.9, w*.16, 0, 0, TAU); c.fill(); } }
}
function hammock(c, x, y, w, h, seed){ const r = rng(seed); c.save();
  for (let i = 0; i < 9; i++){ const px = x + (r() - .5)*w, R = h*(.45 + r()*.6), py = y - R*.55; const g = c.createRadialGradient(px + R*.3, py - R*.4, 2, px, py, R);
    g.addColorStop(0, '#7E9A4C'); g.addColorStop(.6, '#4C6A32'); g.addColorStop(1, '#30472A'); c.fillStyle = g; c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill(); }
  if (r() > .4){ const px = x + (r() - .5)*w*.6, ph = h*2.1; c.strokeStyle = '#4A4436'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, y); c.quadraticCurveTo(px + 6, y - ph*.6, px + 4, y - ph); c.stroke();
    c.fillStyle = '#3F5A2E'; for (let k = 0; k < 6; k++){ const a = k/6*TAU; c.beginPath(); c.ellipse(px + 4 + Math.cos(a)*14, y - ph + Math.sin(a)*5, 18, 4, a, 0, TAU); c.fill(); } }
  c.restore(); }
function blades(c, x, y, sc, seed, t, cols){ const r = rng(seed); c.lineCap = 'round';
  for (let k = 0; k < 6; k++){ const bx = x + (r() - .5)*44*sc, L = (60 + r()*70)*sc, lean = ((r() - .5)*34 + Math.sin(t*1.5 + x*.013 + k)*7)*sc;
    c.strokeStyle = cols[k % 3]; c.lineWidth = (2.2 + r()*2.4)*sc + .6; c.beginPath(); c.moveTo(bx, y); c.quadraticCurveTo(bx + lean*.2, y - L*.6, bx + lean, y - L); c.stroke(); } }
const GRC = ['#D2CB74', '#A7B04F', '#728337'];
function glades(c, hz, t, o = {}){
  const D = o.depth || 1200, r = rng(o.seed || 3);
  layer(c, g => { for (let i = 0; i < 11; i++){ const x = -500 + r()*(W + 1000); hammock(g, x, hz + 6, 140 + r()*320, 26 + r()*44, i + 40 + (o.seed || 3)); } }, {blur: 2.2, name: 'hm'});
  c.fillStyle = lg(c, 0, hz, 0, hz + D, [[0, '#BDC184'], [.12, '#AAB062'], [.5, '#8A963F'], [1, '#5E6C2B']]); c.fillRect(-2500, hz, W + 5000, 4000);
  const r2 = rng((o.seed || 3) + 9);
  for (let i = 0; i < (o.water ?? 8); i++){ const d = r2(), y = hz + 14 + Math.pow(d, 1.4)*D, sc = .1 + d*1.6, x = -500 + r2()*(W + 1000), w = (220 + r2()*460)*sc, h = (10 + r2()*12)*sc;
    c.fillStyle = lg(c, 0, y - h, 0, y + h, [[0, '#CFEAF2'], [1, '#78BBD2']]); c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5 + sc*1.5; for (let k = 0; k < 3; k++){ const lx = x + (r2() - .5)*w*1.2, ly = y + (r2() - .5)*h*.8, lw = (30 + r2()*60)*sc, f = .5 + .5*Math.sin(t*2.5 + i + k); c.globalAlpha = f; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + lw, ly); c.stroke(); } c.globalAlpha = 1; }
  const n = o.tufts ?? 170, r3 = rng((o.seed || 3) + 17);
  for (let i = 0; i < n; i++){ const d = Math.pow(i/n, .8), y = hz + 8 + Math.pow(d, 1.6)*D + r3()*12, sc = .12 + d*1.5, x = -300 + r3()*(W + 600); if (o.skip && o.skip(x, y)) continue; blades(c, x, y, sc, i*13 + 5, t, GRC); }
  c.fillStyle = lg(c, 0, hz, 0, hz + 200, [[0, `rgba(232,240,236,${o.haze ?? .5})`], [1, 'rgba(232,240,236,0)']]); c.fillRect(-2500, hz, W + 5000, 200);
}
function fgGrass(c, t, o = {}){ const r = rng(o.seed || 91), y0 = o.y ?? H + 40, n = o.n ?? 26; // big blurred blades in the very front
  layer(c, g => { for (let i = 0; i < n; i++){ const x = -100 + r()*(W + 200), sc = 2.4 + r()*1.6; blades(g, x, y0, sc, i*7 + 3, t, ['#A9AE52', '#7C8C36', '#56662A']); } }, {blur: o.blur ?? 7, name: 'fg'}); }

// ------------------------------------------------------------ the Everglades from the air (cached: it never changes), world box x -700..1780, y -900..2820
let AER = null; const AX = -700, AY = -900, AW = 2480, AH = 3720;
function aerialBase(){ if (AER) return AER; AER = document.createElement('canvas'); AER.width = AW; AER.height = AH; const g = AER.getContext('2d'); g.translate(-AX, -AY);
  g.fillStyle = '#A3A85C'; g.fillRect(AX, AY, AW, AH);
  const r = rng(301);
  for (let i = 0; i < 9000; i++){ const x = AX + r()*AW, y = AY + r()*AH, L = 8 + r()*22; g.strokeStyle = ['#B8B86A', '#8E9A48', '#C9C47E', '#7C8A3C'][i % 4]; g.globalAlpha = .45; g.lineWidth = 2 + r()*2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L*.25, y + L); g.stroke(); }
  g.globalAlpha = 1;
  for (let i = 0; i < 9; i++){ let x = AX + r()*AW, y = AY - 100; const pts = [[x, y]]; for (let k = 0; k < 14; k++){ x += (r() - .5)*260 - 40; y += 300; pts.push([x, y]); }
    const w = 30 + r()*70; g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#6E8C4E'; g.lineWidth = w + 26; smooth(g, pts); g.stroke(); g.strokeStyle = '#5FA6BE'; g.lineWidth = w; smooth(g, pts); g.stroke(); g.strokeStyle = 'rgba(190,232,244,.6)'; g.lineWidth = w*.35; g.save(); g.translate(-w*.15, -6); smooth(g, pts); g.stroke(); g.restore(); }
  for (let i = 0; i < 26; i++){ const x = AX + r()*AW, y = AY + r()*AH, L = 120 + r()*320, wd = L*(.28 + r()*.12), a = Math.PI/2 + .25 + (r() - .5)*.3;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(40,50,24,.35)'; g.beginPath(); g.ellipse(14, 18, L*.6, wd*.55, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-L*.35, 0); g.bezierCurveTo(-L*.35, -wd*.6, L*.2, -wd*.5, L*.65, 0); g.bezierCurveTo(L*.2, wd*.5, -L*.35, wd*.6, -L*.35, 0); g.closePath(); g.fillStyle = '#3F5C2E'; g.fill();
    for (let k = 0; k < 18; k++){ const px = -L*.3 + r()*L*.8, py = (r() - .5)*wd*.7*(1 - Math.max(0, (px - L*.2)/(L*.5))), R = 10 + r()*16, gr = g.createRadialGradient(px - R*.3, py - R*.3, 1, px, py, R);
      gr.addColorStop(0, '#8DAA58'); gr.addColorStop(.7, '#4E6E34'); gr.addColorStop(1, 'rgba(48,70,36,0)'); g.fillStyle = gr; g.beginPath(); g.arc(px, py, R, 0, TAU); g.fill(); } g.restore(); }
  return AER; }
function smooth(c, pts){ c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0])/2, (pts[i][1] + pts[i + 1][1])/2); c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); }
function aerial(c, t){ c.drawImage(aerialBase(), AX, AY);
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,240,200,.06)'; c.fillRect(AX, AY, AW, AH); c.restore();
  const r = rng(77); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++){ const x = AX + r()*AW, y = AY + r()*AH, f = Math.sin(t*3 + i); if (f < .6) continue; c.fillRect(x, y, 18, 2); } }
// a small python seen from above (crowds of them in the aerial shots)
function miniPy(c, x, y, ang, len, t, seed, a = 1){ if (a <= 0) return; const r = rng(seed), ph = r()*TAU, sp = 3 + r()*2, w = len*.07;
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha *= clamp(a); c.lineCap = 'round'; c.lineJoin = 'round';
  const N = 26, P = []; for (let i = 0; i <= N; i++){ const f = i/N, X = -f*len, Y = Math.sin(f*6.5 + ph - t*sp)*len*.065*(.3 + f); P.push([X, Y, w*(f < .08 ? .8 + 2.5*f : f < .62 ? 1 : 1 - (f - .62)/.38*.88)]); }
  const strip = (dx, dy, k, col) => { for (let i = 0; i < N; i++){ const [x0, y0, w0] = P[i], [x1, y1] = P[i + 1]; c.strokeStyle = col; c.lineWidth = w0*2*k; c.beginPath(); c.moveTo(x0 + dx, y0 + dy); c.lineTo(x1 + dx, y1 + dy); c.stroke(); } };
  strip(4, 6, 1.15, 'rgba(26,30,12,.32)');                       // shadow
  strip(0, 0, 1.12, PY.edge);                                     // outline
  strip(0, 0, 1, PY.base);
  for (let i = 2; i < N - 3; i += 2){ const [x0, y0, w0] = P[i], [x1, y1] = P[i + 1], an = Math.atan2(y1 - y0, x1 - x0);   // saddle blotches
    c.save(); c.translate((x0 + x1)/2, (y0 + y1)/2); c.rotate(an); c.fillStyle = PY.blot; c.beginPath(); c.ellipse(0, (i % 4 ? -.12 : .12)*w0, w0*.62, w0*.6, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(150,104,58,.7)'; c.beginPath(); c.ellipse(0, (i % 4 ? -.12 : .12)*w0, w0*.28, w0*.26, 0, 0, TAU); c.fill(); c.restore(); }
  c.strokeStyle = 'rgba(255,242,214,.45)'; c.lineWidth = w*.42; c.beginPath(); P.slice(1, 18).forEach(([X, Y, w0], i) => i ? c.lineTo(X, Y - w0*.45) : c.moveTo(X, Y - w0*.45)); c.stroke();
  c.fillStyle = PY.edge; c.beginPath(); c.ellipse(w*.5, P[0][1], w*1.75, w*1.12, 0, 0, TAU); c.fill();
  c.fillStyle = PY.base2; c.beginPath(); c.ellipse(w*.5, P[0][1], w*1.6, w*1.0, 0, 0, TAU); c.fill(); c.fillStyle = PY.blot; c.beginPath(); c.ellipse(w*.75, P[0][1], w*1.05, w*.36, 0, 0, TAU); c.fill();
  c.restore(); }
// the X-ray lens: a glass circle that shows the inside (drawX gets an off-screen context with the same transform)
function lens(c, cx, cy, R, drawX, o = {}){ if (R <= 2) return;
  const g = off('lens'); g.setTransform(c.getTransform()); g.fillStyle = '#06182A'; g.beginPath(); g.arc(cx, cy, R*1.02, 0, TAU); g.fill();
  g.save(); g.strokeStyle = 'rgba(120,190,255,.07)'; g.lineWidth = 2; for (let x = cx - R; x < cx + R; x += 40){ g.beginPath(); g.moveTo(x, cy - R); g.lineTo(x, cy + R); g.stroke(); } for (let y = cy - R; y < cy + R; y += 40){ g.beginPath(); g.moveTo(cx - R, y); g.lineTo(cx + R, y); g.stroke(); } g.restore();
  drawX(g);
  g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pool.lens, 0, 0); c.restore();
  c.save(); c.shadowColor = 'rgba(140,220,255,.9)'; c.shadowBlur = 30; c.strokeStyle = 'rgba(200,240,255,.95)'; c.lineWidth = Math.max(6, R*.035); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.restore();
  c.save(); c.strokeStyle = o.rim || 'rgba(255,205,90,.95)'; c.lineWidth = Math.max(8, R*.05); c.beginPath(); c.arc(cx, cy, R + Math.max(8, R*.05)*.9, 0, TAU); c.stroke(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(cx - R*.35, cy - R*.45, R*.4, R*.16, -.6, 0, TAU); c.fill(); c.restore(); }

// ===================================================================== SCENES (times are the voice's, words.json)
// 0–1.74 "This snake swallowed a deer…" Frame 0: bright Everglades midday, the python across the frame with a huge bulge,
// the X-ray lens already on it shows the deer inside (tools/hook.js). Crash zoom into the lens, the deer's bones glow on "deer".
const HKP = [[830, 1730], [630, 1670], [410, 1570], [285, 1410], [330, 1210], [470, 1065], [640, 1012], [800, 1000], [915, 880], [845, 740], [650, 672], [500, 622], [640, 570], [880, 548], [1160, 540]];
const HK_C = [640, 1012];
const HK_U = (() => { const {G} = pyGeo({pts: HKP, R: 60, n: 170, tail: .62}); let best = 0, bd = 1e9; for (const p of G){ const d = Math.hypot(p.x - HK_C[0], p.y - HK_C[1]); if (d < bd){ bd = d; best = p.u; } } return best; })();
const HK_BU = [{u: HK_U, a: 2.9, w: .072, lump: .07}];
let HKG = null; const hkGeo = () => HKG || (HKG = pyGeo({pts: HKP, R: 60, bulge: HK_BU, n: 170, tail: .62}));
function hkLens(){ const {G} = hkGeo(); let p = G[0], bd = 1e9; for (const q of G){ const d = Math.abs(q.u - HK_U); if (d < bd){ bd = d; p = q; } } return [p.x, p.y, Math.atan2(p.ty, p.tx)]; }
function hookWorld(c, t, e = 0){ const HZ = 560;
  layer(c, g => { sky(g, HZ, {t, sy: 110}); glades(g, HZ, t, {seed: 5, depth: 700, tufts: 70, water: 6}); }, {blur: 1.5 + 8*e, name: 'hkbg'});
  c.save(); c.fillStyle = lg(c, 0, 700, 0, H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(40,50,16,.22)']]); c.fillRect(-500, 700, W + 1000, H); c.restore();
  const r = rng(8); for (let i = 0; i < 30; i++){ const x = -60 + r()*(W + 120), y = 760 + r()*1250; if (Math.hypot(x - 640, y - 1012) < 300 || Math.hypot(x - 820, y - 1730) < 200) continue; blades(c, x, y, .8 + (y - 760)/700, i*5 + 1, t, GRC); }
  python(c, {geo: hkGeo(), t, seed: 4, head: {s: 1.2, tongue: Math.max(0, Math.sin(t*3.1 + .6))}});
  fgGrass(c, t, {y: H + 70, n: 14, blur: 8});
}
function hookXAligned(g, t, glow = 1){ const geo = hkGeo(), [lx, ly, la] = hkLens(), s = .6;
  pyX(g, geo, {ribA: .22, inside: q => { q.save(); q.translate(lx, ly); q.rotate(la); q.shadowColor = 'rgba(255,200,110,.9)'; q.shadowBlur = 18;
    deerBones(q, {x: -20*s, y: 70*s, s, lie: 1, B: v => `rgba(255,232,170,${clamp(v*glow)})`}); q.restore(); }, head: {s: 1.2}}, 1);
}
const hookZ = e => Math.exp(lerp(Math.log(1.1), Math.log(3.3), e));
function hookFrame(c, t, z, e, glow = .85){ const [lx, ly] = hkLens(); const R = 158;
  c.save(); camera(c, lerp(560, lx, e), lerp(1010, ly, e), z);
  hookWorld(c, t, e);
  lens(c, lx, ly, R, g => hookXAligned(g, t, glow));
  c.restore(); }
S.pHook = (c, t) => {
  if (t < 1.74){
    const u = clamp(t/1.45), e = 1 - Math.pow(1 - u, 3.6), z = hookZ(e)*(1 + .06*seg(t, 1.45, 1.74));
    hookFrame(c, t, z, e, .7 + .6*bump(t, 1.5, .5) + .3*tin(t, 1.5, .2));
    speed(c, 540, 980, .42*(1 - clamp(t/.6)) + .5*bump(t, .9, .6), 2);
    flash(c, t, 1.52, .35, .25, '200,236,255');
  } else heavier(c, t);
  END(c, t);
};
// 1.74–3.44 "…heavier than itself." a brass balance in the marsh: the coiled python on one pan, the fawn on the other; the fawn's pan drops
function coilPts(cx, cy, n = 30){ const P = []; for (let k = 0; k <= n; k++){ const a = -k*.4 + 1.2, rr = 175 - k*4.4; P.push([cx + Math.cos(a)*rr, cy + Math.sin(a)*rr*.66]); } return P; }
function pan(c, x, y, w){ c.fillStyle = lg(c, x - w, 0, x + w, 0, [[0, '#8A5A1C'], [.45, '#F3C766'], [.6, '#FFE6A0'], [1, '#9A6620']]); c.beginPath(); c.ellipse(x, y, w, w*.2, 0, 0, Math.PI); c.lineTo(x - w, y); c.fill();
  c.fillStyle = lg(c, 0, y - w*.2, 0, y + w*.2, [[0, '#7A4E18'], [1, '#C8963E']]); c.beginPath(); c.ellipse(x, y, w, w*.16, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,236,170,.8)'; c.lineWidth = 3; c.stroke(); }
function heavier(c, t){
  const tip = backOut(clamp((t - 2.0)/.55)), wob = Math.sin((t - 1.74)*9)*.03*(1 - clamp((t - 1.74)/.3)), th = .25*tip + wob, PX = 540, PY = 700, A = 290;
  c.save(); cam(c, t, [[1.74, 540, 1000, 1.24], [2.1, 540, 1010, 1.0, 'o'], [2.5, 540, 1030, 1.05, 'b'], [3.44, 540, 1030, 1.08, 'l']]);
  layer(c, g => { sky(g, 1080, {t, sy: 160}); glades(g, 1080, t, {seed: 12, depth: 900, tufts: 60}); }, {blur: 6, name: 'balbg'});
  c.fillStyle = lg(c, 0, 1500, 0, 1640, [[0, '#9A6A22'], [1, '#5A3A12']]); c.beginPath(); c.ellipse(PX, 1560, 190, 40, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, PX - 30, 0, PX + 30, 0, [[0, '#8A5A1C'], [.5, '#F6D27A'], [1, '#8A5A1C']]); c.fillRect(PX - 22, PY, 44, 870);
  const ends = [-1, 1].map(sd => [PX + sd*A*Math.cos(th), PY + sd*A*Math.sin(th)]);
  ends.forEach(([ex, ey], i) => { const py = ey + 360, w = 225; c.strokeStyle = 'rgba(70,46,14,.9)'; c.lineWidth = 4; c.beginPath(); for (const dx of [-w*.92, 0, w*.92]){ c.moveTo(ex, ey); c.lineTo(ex + dx, py); } c.stroke();
    pan(c, ex, py, w);
    if (i === 0){ const P = coilPts(ex - 10, py - 70); python(c, {pts: P, R: 25, n: 170, seed: 3, t, tail: .7, head: {s: .5, tongue: Math.max(0, Math.sin(t*3))}}); }
    else { deer(c, {x: ex + 10, y: py + 4, s: .66, lie: 1, t}); sparkles(c, ex, py - 120, t, 2.35, 10, 180, 4); } });
  c.save(); c.translate(PX, PY); c.rotate(th); c.fillStyle = lg(c, 0, -14, 0, 14, [[0, '#FFE7A2'], [.5, '#D89C3A'], [1, '#7A4E18']]); c.beginPath(); c.roundRect(-A - 20, -13, 2*A + 40, 26, 12); c.fill(); c.restore();
  c.fillStyle = lg(c, PX - 40, PY - 40, PX + 40, PY + 40, [[0, '#FFF0B8'], [1, '#A8701E']]); c.beginPath(); c.arc(PX, PY, 34, 0, TAU); c.fill();
  c.restore();
  speed(c, 540, 1000, .6*bump(t, 1.74, .3), 3);
  flash(c, t, 2.3, .3, .25);
}
// last shot: the camera comes back out of the lens and lands exactly on frame 0 (loop)
S.pLoop = (c, t, lt, k, s, X) => { const d = (X && X.d) || 1, u = clamp(lt/d), e = 1 - easeOut(u), tt = t - (s.loopAt || 0);
  const z = hookZ(e); hookFrame(c, tt, z, e, .7); speed(c, 540, 980, .42*easeIn(u), 2); END(c, tt); };

// ------------------------------------------------------------ shared bits for the scenes
function slither(x, y, ang, len, t, n = 9, amp = .1, sp = 3){ const P = [];
  for (let i = 0; i < n; i++){ const f = i/(n - 1), lx = -f*len, ly = Math.sin(f*6 - t*sp)*len*amp*(.35 + f*.65); P.push([x + Math.cos(ang)*lx - Math.sin(ang)*ly, y + Math.sin(ang)*lx + Math.cos(ang)*ly]); }
  return P; }
// a body that follows a guide path: its head is at arc length sH, the rest trails behind
function follow(GP, sH, len, n = 10){ const L = [0]; for (let i = 1; i < GP.length; i++) L.push(L[i - 1] + Math.hypot(GP[i][0] - GP[i - 1][0], GP[i][1] - GP[i - 1][1]));
  const pt = s => { s = clamp(s, 0, L[L.length - 1]); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = (s - L[i - 1])/((L[i] - L[i - 1]) || 1); return [lerp(GP[i - 1][0], GP[i][0], f), lerp(GP[i - 1][1], GP[i][1], f)]; };
  const P = []; for (let i = 0; i < n; i++) P.push(pt(sH - i*len/(n - 1))); return P; }
const CROWD = (() => { const r = rng(55), A = []; for (let i = 0; i < 120; i++){ const x = -160 + r()*1400, y = -280 + r()*2520; A.push({x, y, ang: r()*TAU, len: 120 + r()*110, seed: i*7 + 3, d: Math.hypot(x - 540, y - 960)}); }
  return A.sort((a, b) => a.d - b.d); })();
function crowd(c, t, t0, t1, o = {}){ CROWD.forEach((p, i) => { if (o.only && !o.only(p, i)) return; const ap = t0 + (t1 - t0)*Math.pow(i/CROWD.length, .8), u = tin(t, ap, .25); if (u <= 0) return;
  const a = (o.a ? o.a(p, i, t) : 1)*clamp(u*2); if (a <= 0) return; const sc = .6 + .4*backOut(u), mv = (t - ap)*14;
  miniPy(c, p.x + Math.cos(p.ang)*mv, p.y + Math.sin(p.ang)*mv, p.ang, p.len*sc*(o.sc ? o.sc(p, i, t) : 1), t, p.seed, a); }); }
function xBg(c, t){ c.fillStyle = lg(c, 0, -500, 0, H + 500, [[0, '#0F3854'], [1, '#04121E']]); c.fillRect(-2000, -2000, W + 4000, H + 4000);
  c.save(); c.strokeStyle = 'rgba(120,200,255,.07)'; c.lineWidth = 2; for (let x = -1800; x < W + 1800; x += 60){ c.beginPath(); c.moveTo(x, -2000); c.lineTo(x, H + 2000); c.stroke(); } for (let y = -1800; y < H + 1800; y += 60){ c.beginPath(); c.moveTo(-2000, y); c.lineTo(W + 2000, y); c.stroke(); } c.restore();
  const g = c.createRadialGradient(540, 860, 40, 540, 860, 1000); g.addColorStop(0, 'rgba(90,170,230,.28)'); g.addColorStop(1, 'rgba(90,170,230,0)'); c.fillStyle = g; c.fillRect(-2000, -2000, W + 4000, H + 4000); }
function glowPath(c, path, w, col = XC.bone, a = 1, blur = 18){ c.save(); c.shadowColor = `rgba(${XC.edge},.85)`; c.shadowBlur = blur; c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; path(); c.stroke(); c.restore(); }
function teeth(c, x0, y0, x1, y1, n, len, dir, col){ c.save(); c.fillStyle = col; for (let i = 0; i < n; i++){ const f = (i + .5)/n, x = lerp(x0, x1, f), y = lerp(y0, y1, f), L = len*(.7 + .3*Math.sin(i*1.7));
    c.beginPath(); c.moveTo(x - L*.28, y); c.quadraticCurveTo(x - L*.1, y + dir*L*.7, x - L*.45, y + dir*L); c.quadraticCurveTo(x + L*.05, y + dir*L*.55, x + L*.28, y); c.closePath(); c.fill(); } c.restore(); }
function redX(c, x, y, R, u){ if (u <= 0) return; const r = R*backOut(u); c.save(); c.lineCap = 'round'; c.globalAlpha *= clamp(u*2);
  for (const [w, col] of [[60, 'rgba(10,12,18,.9)'], [40, '#E8473A']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); } c.restore(); }
function dashRing(c, x, y, rx, ry, a, col = '255,205,90', w = 7, t = 0){ if (a <= 0) return; c.save(); c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = w; c.setLineDash([22, 16]); c.lineDashOffset = -t*40; c.shadowColor = `rgba(${col},.8)`; c.shadowBlur = 12; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke(); c.restore(); }

// 3.44–6.55 "…and right now, tens of thousands of them are on the loose." from one snake, the camera pulls up over the river of grass
// while more and more of them appear; the count rolls up to 10,000+
S.pLoose = (c, t) => {
  c.save(); cam(c, t, [[3.44, 540, 960, 2.2], [3.62, 540, 960, 2.05, 'l'], [5.7, 540, 960, .86, 'o'], [6.55, 540, 960, .82, 'l']]);
  aerial(c, t);
  crowd(c, t, 3.9, 5.84);
  python(c, {pts: slither(560 + (t - 3.44)*24, 950, -.3, 380, t, 9, .09, 3.4), R: 15, n: 80, t, seed: 9, tail: .55, head: {s: .3, tongue: Math.max(0, Math.sin(t*4))}});
  c.restore();
  const cu = tin(t, 4.76, .95); if (cu > 0){ const v = Math.round(10000*easeOut(cu)); num(c, v.toLocaleString('en-US') + (t > 5.84 ? '+' : ''), 540, 400, 220, 'gold', tin(t, 4.76, .25)); }
  speed(c, 540, 960, .55*bump(t, 3.44, .4), 11);
  flash(c, t, 5.84, .3, .25);
  END(c, t, {n: 10});
};

// 6.55–8.85 "But how does a whole deer fit inside?" Mauricio wonders: a full-grown deer next to the python's small head;
// a ghost of the deer slides to the mouth and gets squashed; crash zoom onto the mouth on "inside"
S.pFit = (c, t, lt, k, s, X, mp) => {
  const HZ = 600, wd = seg(t, 7.2, 7.5), fit = seg(t, 7.74, 8.15);
  c.save(); cam(c, t, [[6.55, 540, 880, 1.14], [6.9, 540, 880, 1.0, 'o'], [7.95, 540, 880, 1.03, 'l'], [8.25, 470, 1000, 1.85, 'b'], [8.85, 470, 1000, 1.95, 'l']]);
  layer(c, g => { sky(g, HZ, {t}); glades(g, HZ, t, {seed: 21, depth: 900, tufts: 70}); }, {blur: 3.5, name: 'fitbg'});
  const r = rng(31); for (let i = 0; i < 18; i++){ const x = r()*W, y = 900 + r()*500; if (Math.abs(y - 1060) < 60 && x < 560) continue; blades(c, x, y, .9 + (y - 900)/500, i*3 + 2, t, GRC); }
  deer(c, {x: 780, y: 1010, s: .82, t, flip: true});
  python(c, {pts: [[420, 1062], [260, 1092], [100, 1060], [-70, 1092], [-260, 1062]], R: 34, n: 90, t, seed: 12, head: {s: .72, tongue: Math.max(0, Math.sin(t*3.3))}});
  // the deer's size as a gold box; on "fit inside" the box (and a ghost of the deer) is squeezed into the mouth
  const DB = [600, 690, 360, 330], MB = [418, 1018, 112, 92], fe = easeIn(fit), sq = fit >= 1 ? Math.sin((t - 8.15)*30)*Math.exp(-(t - 8.15)*6)*.12 : 0;
  const bx = lerp(DB[0], MB[0], fe), by = lerp(DB[1], MB[1], fe), bw = lerp(DB[2], MB[2], fe)*(1 + sq), bh = lerp(DB[3], MB[3], fe)*(1 - sq);
  if (fit > 0){ c.save(); c.beginPath(); c.rect(bx, by, bw, bh); c.clip(); c.translate(bx, by); c.scale(bw/DB[2], bh/DB[3]); c.translate(-DB[0], -DB[1]);
    c.globalAlpha = .75; deer(c, {x: 780, y: 1010, s: .82, t, flip: true, shadow: false}); c.restore(); }
  if (wd > 0){ c.save(); c.globalAlpha = .95*wd; c.strokeStyle = fit >= 1 ? '#FF8A5A' : 'rgba(255,205,90,.95)'; c.lineWidth = 6; c.setLineDash([20, 14]); c.lineDashOffset = -t*40; c.shadowColor = 'rgba(255,205,90,.8)'; c.shadowBlur = 10; c.strokeRect(bx, by, bw, bh); c.restore(); }
  dashRing(c, 470, 1062, 70, 52, .9*seg(t, 7.0, 7.3), '255,205,90', 6, t);
  c.restore();
  num(c, '?', 540, 370, 300, 'gold', tin(t, 6.62, .3), {rot: Math.sin(t*2)*.08});
  mauIn(c, 245, 1590, 1.0, MP(mp, t));
  END(c, t);
};

// the python's skull in X-ray, side view, snout to the right, (0, 0) about the middle; jaw = [dx, dy, rot] moves the lower jaw (the myth)
const HINGE = [-300, 70];
function skullSide(c, x, y, s, o = {}){ c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.fillStyle = 'rgba(120,200,255,.07)'; c.beginPath(); c.moveTo(-1400, -150); c.bezierCurveTo(-600, -150, -340, -130, -330, -120); c.bezierCurveTo(-120, -170, 160, -130, 270, -56); c.quadraticCurveTo(330, -14, 310, 38); c.bezierCurveTo(220, 120, -120, 150, -340, 128); c.bezierCurveTo(-600, 150, -900, 170, -1400, 170); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(150,215,255,.32)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-1400, -150); c.bezierCurveTo(-600, -150, -360, -128, -330, -120); c.moveTo(-340, 128); c.bezierCurveTo(-600, 150, -900, 170, -1400, 170); c.stroke(); c.restore();
  for (let k = 0; k < 16; k++){ const vx = -330 - k*62, vy = -6 + Math.sin(k*.5)*4; glowPath(c, () => { c.beginPath(); c.roundRect(vx - 26, vy - 20, 50, 40, 12); }, 6, XC.bone, .75, 10);
    if (k > 1) glowPath(c, () => { c.beginPath(); c.moveTo(vx, vy + 20); c.quadraticCurveTo(vx + 22, vy + 90, vx + 6, vy + 140); c.moveTo(vx, vy - 20); c.quadraticCurveTo(vx + 18, vy - 80, vx + 4, vy - 118); }, 5, XC.bone, .42, 8); }
  c.save(); c.strokeStyle = 'rgba(150,215,255,.32)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-330, -120); c.bezierCurveTo(-120, -170, 160, -130, 270, -56); c.quadraticCurveTo(330, -14, 310, 38); c.bezierCurveTo(220, 120, -120, 150, -340, 128); c.stroke(); c.restore();
  glowPath(c, () => { c.beginPath(); c.moveTo(-270, -40); c.bezierCurveTo(-250, -116, -60, -128, 40, -90); c.quadraticCurveTo(84, -72, 64, -30); c.bezierCurveTo(-40, -2, -210, 8, -270, -40); c.closePath(); }, 11);
  glowPath(c, () => { c.beginPath(); c.arc(100, -42, 46, 0, TAU); }, 8, XC.bone, .8);
  glowPath(c, () => { c.beginPath(); c.moveTo(56, -86); c.quadraticCurveTo(180, -84, 262, -42); c.quadraticCurveTo(290, -24, 280, -4); }, 10);
  glowPath(c, () => { c.beginPath(); c.moveTo(-60, 22); c.quadraticCurveTo(120, 10, 276, -2); }, 12);
  teeth(c, -40, 22, 266, 0, 13, 26, 1, `rgba(${XC.bone},.95)`);
  glowPath(c, () => { c.beginPath(); c.moveTo(-250, 26); c.lineTo(60, 30); }, 7, XC.bone, .6);
  glowPath(c, () => { c.beginPath(); c.moveTo(-150, -86); c.lineTo(-262, -66); }, 9);
  glowPath(c, () => { c.beginPath(); c.moveTo(-262, -66); c.lineTo(HINGE[0], HINGE[1]); }, 13, o.hingeHi ? '255,214,120' : XC.bone);
  const [dx, dy, rot] = o.jaw || [0, 0, 0], hi = o.jawHi || 0, col = hi > 0 ? mixRGB(XC.bone, '255,200,90', hi) : XC.bone;
  c.save(); c.translate(HINGE[0] + dx, HINGE[1] + dy); c.rotate(rot); c.translate(-HINGE[0], -HINGE[1]); if (o.ghost) c.globalAlpha *= o.ghost;
  glowPath(c, () => { c.beginPath(); c.moveTo(HINGE[0], HINGE[1]); c.bezierCurveTo(-180, 96, 100, 84, 268, 44); }, 15, col);
  teeth(c, -170, 86, 250, 50, 12, 24, -1, `rgba(${col},.95)`);
  c.fillStyle = `rgba(${col},1)`; c.beginPath(); c.arc(HINGE[0], HINGE[1], 14, 0, TAU); c.fill();
  c.restore();
  c.restore(); }
// 8.85–10.36 "Its jaw doesn't unhinge." X-ray of the skull: the lower jaw lights up, pops off its hinge like in the myth, a red X, it snaps back
S.pMyth = (c, t) => {
  const off2 = seg(t, 9.34, 9.66)*(1 - backOut(clamp((t - 9.86)/.22))), hi = seg(t, 9.0, 9.2);
  c.save(); cam(c, t, [[8.85, 360, 900, 2.6], [9.2, 520, 900, 1.08, 'o'], [10.36, 520, 900, 1.16, 'l']]);
  xBg(c, t);
  skullSide(c, 540, 880, 1.3, {jaw: [-30*off2, 150*off2, .42*off2], jawHi: hi, ghost: 1 - .35*off2, hingeHi: off2 > .1});
  c.restore();
  redX(c, 540, 860, 190, tin(t, 9.72, .2));
  speed(c, 540, 900, .7*bump(t, 8.85, .35), 13);
  flash(c, t, 8.87, .5, .25, '200,236,255');
  END(c, t, {n: 8, col: '170,220,255'});
};

// the lower jaw seen from below, snout up: two halves joined at the chin by stretchy skin; sp 0..1 spreads them apart
function jawBelow(c, x, y, s, sp, t, o = {}){ c.save(); c.translate(x, y); c.scale(s, s);
  const tipX = 14 + 170*sp, tipY = -330 + 24*sp, HX = 190 + 30*sp, HY = 330;
  c.save(); c.strokeStyle = 'rgba(150,215,255,.3)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-HX - 60, HY + 80); c.bezierCurveTo(-HX - 60, -40, -tipX - 80, tipY - 70, 0, tipY - 96 - 20*sp); c.bezierCurveTo(tipX + 80, tipY - 70, HX + 60, -40, HX + 60, HY + 80); c.stroke(); c.restore();
  c.save(); c.setLineDash([12, 14]); c.strokeStyle = 'rgba(150,215,255,.35)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-120, 300); c.bezierCurveTo(-110, 0, -60, -250, 0, -300); c.bezierCurveTo(60, -250, 110, 0, 120, 300); c.stroke(); c.restore();
  const st = o.stretch ?? sp;
  if (sp > .02){ const g = c.createLinearGradient(0, tipY - 20, 0, tipY + 260); g.addColorStop(0, `rgba(255,120,170,${.7*st + .1})`); g.addColorStop(1, 'rgba(255,120,170,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-tipX, tipY); c.quadraticCurveTo(0, tipY - 26 + 40*sp, tipX, tipY); c.lineTo(tipX*.7 + HX*.3*.4, tipY + 260); c.lineTo(-(tipX*.7 + HX*.3*.4), tipY + 260); c.closePath(); c.fill();
    c.save(); c.shadowColor = 'rgba(255,130,190,.9)'; c.shadowBlur = 16; c.strokeStyle = `rgba(255,190,220,${.4 + .5*st})`; c.lineWidth = 5; c.lineJoin = 'round';
    for (let k = 0; k < 6; k++){ const yy = tipY + 18 + k*38, xx = lerp(tipX, tipX*.75, k/6), n = 9; c.beginPath(); for (let i = 0; i <= n; i++){ const f = i/n, px = lerp(-xx, xx, f), py = yy + (i % 2 ? 1 : -1)*(10 - 6*st) + Math.sin(t*6 + k)*2; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    c.restore(); }
  for (const sd of [-1, 1]){ const col = o.hi ? mixRGB(XC.bone, '255,205,110', o.hi) : XC.bone;
    glowPath(c, () => { c.beginPath(); c.moveTo(sd*HX, HY); c.bezierCurveTo(sd*(HX - 10), 60, sd*(tipX + 60), tipY + 120, sd*tipX, tipY); }, 22, col);
    c.save(); c.translate(sd*tipX, tipY); c.fillStyle = `rgba(${col},1)`; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); c.restore();
    c.fillStyle = `rgba(${col},1)`; c.beginPath(); c.arc(sd*HX, HY, 18, 0, TAU); c.fill();
    for (let i = 0; i < 9; i++){ const f = (i + .5)/9, q = 1 - f, bx = q*q*q*sd*HX + 3*q*q*f*sd*(HX - 10) + 3*q*f*f*sd*(tipX + 60) + f*f*f*sd*tipX, by = q*q*q*HY + 3*q*q*f*60 + 3*q*f*f*(tipY + 120) + f*f*f*tipY;
      c.fillStyle = `rgba(${col},.9)`; c.beginPath(); c.moveTo(bx - sd*6, by - 8); c.lineTo(bx - sd*30, by - 18); c.lineTo(bx - sd*6, by + 8); c.closePath(); c.fill(); } }
  c.restore(); }
// 10.36–13.94 "Its chin splits in two, held together by stretchy skin." from below: crash zoom onto the chin, the halves spread, the skin glows and stretches
S.pChin = (c, t) => {
  const sp = seg(t, 10.96, 11.7), st = .3*sp + .7*seg(t, 12.7, 13.3);
  c.save(); cam(c, t, [[10.36, 540, 1100, 1.0], [10.66, 540, 600, 2.3, 'b'], [10.96, 540, 610, 2.35, 'l'], [11.8, 540, 820, 1.15, 'o'], [12.7, 540, 830, 1.2, 'l'], [13.05, 540, 680, 1.75, 'b'], [13.94, 540, 690, 1.82, 'l']]);
  xBg(c, t);
  jawBelow(c, 540, 920, 1.25, sp, t, {hi: bump(t, 10.6, .5), stretch: st});
  if (sp > 0 && sp < 1){ c.save(); c.globalAlpha = bump(t, 10.96, .8); for (const sd of [-1, 1]){ c.strokeStyle = 'rgba(255,205,90,.95)'; c.lineWidth = 12; c.lineCap = 'round'; const x0 = 540 + sd*80, x1 = 540 + sd*330; c.beginPath(); c.moveTo(x0, 420); c.lineTo(x1, 420); c.moveTo(x1 - sd*36, 392); c.lineTo(x1, 420); c.lineTo(x1 - sd*36, 448); c.stroke(); } c.restore(); }
  c.restore();
  speed(c, 540, 700, .6*bump(t, 10.6, .3) + .5*bump(t, 13.0, .3), 15);
  flash(c, t, 10.64, .35, .22, '200,236,255'); flash(c, t, 13.0, .35, .25, '255,200,230');
  END(c, t, {n: 8, col: '170,220,255'});
};

// the head from the front, eyes on the camera; open 0..1 drops the jaw, wide 0..1 stretches the gape past the width of the head
function headFrontOld(c, x, y, s, o = {}){ const op = o.open || 0, wd = o.wide || 0, t = o.t || 0, mw = 150 + 125*wd, mh = 26 + 330*op;
  c.save(); c.translate(x, y); c.scale(s, s);
  const jaw = () => { c.beginPath(); c.moveTo(-mw - 22, -4); c.bezierCurveTo(-mw - 22, mh*.75 + 46, -mw*.5, mh + 66, 0, mh + 68); c.bezierCurveTo(mw*.5, mh + 66, mw + 22, mh*.75 + 46, mw + 22, -4); c.closePath(); };
  c.save(); c.filter = 'blur(16px)'; c.fillStyle = 'rgba(20,24,10,.35)'; c.beginPath(); c.ellipse(20, mh + 120, mw + 80, 50, 0, 0, TAU); c.fill(); c.restore();
  jaw(); c.fillStyle = lg(c, 0, 0, 0, mh + 70, [[0, PY.base], [.7, '#E6D2A0'], [1, '#F0E4C0']]); c.fill();
  c.save(); jaw(); c.clip(); c.globalAlpha = .5; c.fillStyle = scalePat(c); c.fillRect(-400, -50, 800, mh + 160); c.globalAlpha = .2; c.fillStyle = texPat(c); c.fillRect(-400, -50, 800, mh + 160); c.restore();
  jaw(); c.strokeStyle = 'rgba(24,14,6,.45)'; c.lineWidth = 3; c.stroke();
  const mouth = () => { c.beginPath(); c.moveTo(-mw, 0); c.bezierCurveTo(-mw, mh*.82, -mw*.45, mh, 0, mh); c.bezierCurveTo(mw*.45, mh, mw, mh*.82, mw, 0); c.closePath(); };
  if (op > .02){ mouth(); const g = c.createRadialGradient(0, mh*.55, 10, 0, mh*.5, mw); g.addColorStop(0, '#5A1622'); g.addColorStop(.6, '#B8445A'); g.addColorStop(1, '#E89AA6'); c.fillStyle = g; c.fill();
    c.save(); mouth(); c.clip();
    c.fillStyle = '#F2B8C0'; c.beginPath(); c.ellipse(0, mh*.78, 34, 22*op + 4, 0, 0, TAU); c.fill(); c.fillStyle = '#5A1622'; c.beginPath(); c.ellipse(0, mh*.78, 12, 8*op + 2, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,220,226,.35)'; c.lineWidth = 4; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(sd*mw*.35, 10); c.quadraticCurveTo(sd*mw*.2, mh*.5, sd*30, mh*.7); c.stroke(); }
    c.restore();
    for (const sd of [-1, 1]){ const pts = []; for (let i = 0; i < 10; i++){ const f = (i + .5)/10, q = 1 - f; pts.push([q*q*q*sd*mw + 3*q*q*f*sd*mw + 3*q*f*f*sd*mw*.45, q*q*q*0 + 3*q*q*f*mh*.82 + 3*q*f*f*mh + f*f*f*mh]); }
      c.fillStyle = '#FFF8EE'; for (const [px, py] of pts){ const L = 18; c.beginPath(); c.moveTo(px - 6, py); c.lineTo(px - sd*4 - 2, py - L); c.lineTo(px + 6, py); c.closePath(); c.fill(); } } }
  // stretched skin at the corners of the mouth when the gape is wider than the head
  if (wd > .02){ for (const sd of [-1, 1]){ c.fillStyle = `rgba(236,196,186,${.9})`; c.beginPath(); c.moveTo(sd*150, -30); c.quadraticCurveTo(sd*(150 + (mw - 150)*.6), -46, sd*(mw + 22), -4); c.lineTo(sd*(mw + 10), 30); c.quadraticCurveTo(sd*160, 26, sd*140, 14); c.closePath(); c.fill();
    c.fillStyle = 'rgba(120,80,50,.5)'; for (let k = 0; k < 6; k++){ const f = (k + .5)/6; c.beginPath(); c.ellipse(sd*lerp(160, mw + 6, f), -18 + 30*f*.5, 6, 4, 0, 0, TAU); c.fill(); } } }
  const top = () => { c.beginPath(); c.moveTo(-168, 6); c.bezierCurveTo(-184, -126, -116, -226, 0, -232); c.bezierCurveTo(116, -226, 184, -126, 168, 6); c.quadraticCurveTo(0, 26 + 6*op, -168, 6); c.closePath(); };
  c.save(); c.filter = 'blur(10px)'; c.fillStyle = 'rgba(30,20,10,.3)'; c.translate(0, 18); top(); c.fill(); c.restore();
  top(); c.fillStyle = lg(c, 0, -232, 0, 20, [[0, PY.base2], [.5, PY.base], [1, '#DDC18A']]); c.fill();
  c.save(); top(); c.clip();
  c.fillStyle = '#6E4828'; c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(-20, -90, -56, -170); c.quadraticCurveTo(-60, -240, 0, -250); c.quadraticCurveTo(60, -240, 56, -170); c.quadraticCurveTo(20, -90, 0, -12); c.closePath(); c.fill(); c.strokeStyle = PY.edge; c.lineWidth = 4; c.stroke();
  for (const sd of [-1, 1]){ c.fillStyle = 'rgba(60,36,16,.6)'; c.beginPath(); c.moveTo(sd*112, -60); c.quadraticCurveTo(sd*150, -20, sd*170, 10); c.lineTo(sd*176, -20); c.quadraticCurveTo(sd*160, -60, sd*130, -84); c.closePath(); c.fill(); }
  c.globalAlpha = .5; c.fillStyle = scalePat(c); c.fillRect(-200, -260, 400, 300); c.globalAlpha = .22; c.fillStyle = texPat(c); c.fillRect(-200, -260, 400, 300); c.globalAlpha = 1;
  const sh = c.createLinearGradient(-180, 0, 180, 0); sh.addColorStop(0, 'rgba(26,16,6,.35)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(255,242,210,.25)'); c.fillStyle = sh; c.fillRect(-200, -260, 400, 300);
  c.strokeStyle = 'rgba(238,222,176,.8)'; c.lineWidth = 14; c.beginPath(); c.moveTo(-168, 6); c.quadraticCurveTo(0, 26 + 6*op, 168, 6); c.stroke();
  c.restore();
  top(); c.strokeStyle = 'rgba(24,14,6,.5)'; c.lineWidth = 3; c.stroke();
  for (const sd of [-1, 1]) for (let k = 0; k < 4; k++){ c.fillStyle = '#2A1A0E'; c.beginPath(); c.ellipse(sd*(60 + k*26), 4 + k*1.5, 7, 3.5, 0, 0, TAU); c.fill(); }
  for (const sd of [-1, 1]){ c.fillStyle = '#21140B'; c.beginPath(); c.ellipse(sd*30, -36, 9, 6, sd*.5, 0, TAU); c.fill(); }
  if (op > .02){ teeth(c, -150, 8, 150, 8, 14, 22, 1, '#FFF8EE'); }
  for (const sd of [-1, 1]){ c.save(); c.translate(sd*138, -104);
    c.fillStyle = '#2A1A0C'; c.beginPath(); c.ellipse(0, 0, 36, 28, sd*.2, 0, TAU); c.fill();
    const g = c.createRadialGradient(-6, -8, 2, 0, 0, 30); g.addColorStop(0, '#F0C066'); g.addColorStop(.55, '#B06A1E'); g.addColorStop(1, '#4E2A0C'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 30, 23, sd*.2, 0, TAU); c.fill();
    c.fillStyle = '#0A0603'; c.beginPath(); c.ellipse(-sd*2, 0, 4.5, 20, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(9, -9, 7, 4, -.5, 0, TAU); c.fill(); c.restore(); }
  tongue(c, 0, mh*.4 + 20, op > .1 ? 0 : (o.tongue || 0), t, 1);
  c.restore(); }
// 13.94–16.54 "So its mouth opens wider than its own head." face to face: the jaw drops, the gape passes the gold lines of the head's width
S.pGape = (c, t) => {
  const op = seg(t, 14.2, 14.75), wd = seg(t, 14.8, 15.55), over = seg(t, 15.2, 15.5), X0 = 540, Y0 = 640, SC = 1.12;
  c.save(); cam(c, t, [[13.94, 540, 900, 1.5], [14.25, 540, 860, 1.05, 'o'], [14.84, 540, 860, 1.08, 'l'], [15.05, 540, 880, 1.0, 'b'], [15.8, 540, 880, .97, 'l'], [16.0, 540, 900, 1.07, 'b'], [16.54, 540, 900, 1.1, 'l']]);
  layer(c, g => { sky(g, 760, {t}); glades(g, 760, t, {seed: 33, depth: 900, tufts: 60}); }, {blur: 7, name: 'gpbg'});
  python(c, {pts: [[560, 820], [470, 1060], [560, 1330], [860, 1450], [1240, 1400]], R: 120, n: 90, t, seed: 17, noHead: true, tail: .9});
  headFrontOld(c, X0, Y0, SC, {open: op, wide: wd, t, tongue: Math.max(0, Math.sin(t*3))*(1 - op)});
  for (const sd of [-1, 1]){ const x = X0 + sd*172*SC, a = seg(t, 14.5, 14.7); if (a <= 0) continue; c.save(); c.globalAlpha = a; c.strokeStyle = over > 0 ? `rgba(255,${Math.round(205 - 120*over)},${Math.round(90 - 30*over)},.95)` : 'rgba(255,205,90,.95)'; c.lineWidth = 7; c.setLineDash([24, 16]); c.lineDashOffset = -t*50;
    c.shadowColor = 'rgba(255,205,90,.8)'; c.shadowBlur = 14; c.beginPath(); c.moveTo(x, Y0 - 330); c.lineTo(x, Y0 + 520); c.stroke(); c.setLineDash([]); c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, Y0 - 330); c.lineTo(x - sd*40, Y0 - 330); c.stroke(); c.restore(); }
  c.restore();
  speed(c, 540, 800, .55*bump(t, 13.94, .35) + .6*bump(t, 15.76, .35), 17);
  flash(c, t, 15.78, .3, .25);
  END(c, t);
};

// ------------------------------------------------------------ marsh ground seen from above (cached; drawn at x -500.., y -600..)
const GTB = {};
function groundBase(seed){ if (GTB[seed]) return GTB[seed]; const cv = document.createElement('canvas'); cv.width = 2080; cv.height = 3120; const g = cv.getContext('2d'), r = rng(seed); g.translate(500, 600);
  g.fillStyle = lg(g, 0, -600, 0, 2520, [[0, '#8E9446'], [.5, '#7C843A'], [1, '#6A7632']]); g.fillRect(-500, -600, 2080, 3120);
  for (let i = 0; i < 90; i++){ const x = -500 + r()*2080, y = -600 + r()*3120, R = 60 + r()*220; const gr = g.createRadialGradient(x, y, 0, x, y, R); const mud = r() > .5;
    gr.addColorStop(0, mud ? 'rgba(122,98,58,.35)' : 'rgba(170,176,86,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, R*2, R*2); }
  for (let i = 0; i < 9; i++){ const x = -400 + r()*1900, y = -500 + r()*2900, w = 120 + r()*260, h = 50 + r()*110, a = r()*TAU;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(70,60,30,.5)'; g.beginPath(); g.ellipse(0, 0, w + 14, h + 12, 0, 0, TAU); g.fill();
    g.fillStyle = lg(g, -w, -h, w, h, [[0, '#9CCFE0'], [1, '#4E8FAA']]); g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(w*.3, -h*.35, w*.35, h*.12, 0, 0, TAU); g.fill(); g.restore(); }
  for (let i = 0; i < 520; i++){ const x = -500 + r()*2080, y = -600 + r()*3120, n = 7 + Math.floor(r()*6), L = 26 + r()*40, col = GRC[Math.floor(r()*3)];
    g.strokeStyle = 'rgba(40,44,18,.35)'; g.lineWidth = 3; g.lineCap = 'round'; for (let k = 0; k < n; k++){ const a = k/n*TAU + r()*.5, l = L*(.6 + r()*.5); g.beginPath(); g.moveTo(x + 4, y + 6); g.lineTo(x + 4 + Math.cos(a)*l, y + 6 + Math.sin(a)*l); g.stroke(); }
    g.strokeStyle = col; g.lineWidth = 2.6; for (let k = 0; k < n; k++){ const a = k/n*TAU + r()*.5, l = L*(.6 + r()*.5); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .3)*l*.5, y + Math.sin(a + .3)*l*.5, x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }
  g.globalAlpha = .25; g.fillStyle = texPat(g); g.fillRect(-500, -600, 2080, 3120);
  return GTB[seed] = cv; }
function groundTop(c, seed, o = {}){ c.save(); if (o.blur) c.filter = `blur(${o.blur}px)`; c.drawImage(groundBase(seed), -500, -600); c.restore();
  const sx = o.sx ?? 1, g = c.createLinearGradient(-500*sx, -600, 1580, 2520); g.addColorStop(0, 'rgba(255,240,200,.16)'); g.addColorStop(1, 'rgba(20,30,20,.18)'); c.fillStyle = g; c.fillRect(-500, -600, 2080, 3120); }

// 16.54–21.44 "They caught a fifteen-footer swallowing a full-grown deer. Seventy-seven pounds." seen from above:
// a gold tape runs the length of the snake (15), crash zoom to the mouth closed around the deer's hips, the X-ray lens shows the rest inside, a 77 weight slams
const CM = [600, 560], CDS = 1.25;
const CPTS = [[600, 560], [440, 556], [300, 570], [190, 650], [170, 800], [290, 920], [520, 980], [760, 1040], [900, 1180], [860, 1360], [640, 1460], [380, 1520], [200, 1640], [120, 1790]];
let CGEO = null; const cGeo = () => CGEO || (CGEO = pyGeo({pts: CPTS, R: 56, n: 160, tail: .66, bulge: [{u: .03, a: .95, w: .04}, {u: .09, a: .7, w: .05}]}));
function caughtDeer(c, t, clipOut){ const X = CM[0] - 36*CDS, Y = CM[1] + 105*CDS; c.save(); if (clipOut){ c.beginPath(); c.rect(CM[0] - 4, -2000, 3000, 6000); c.clip(); }
  deer(c, {x: X, y: Y, s: CDS, flip: true, lie: 1, t: 0, shadow: false}); c.restore(); }
function caughtWorld(c, t){ groundTop(c, 61);
  c.save(); c.filter = 'blur(10px)'; c.fillStyle = 'rgba(20,24,10,.3)'; c.beginPath(); c.ellipse(CM[0] + 170, CM[1] + 22, 240, 90, 0, 0, TAU); c.fill(); c.restore();
  caughtDeer(c, t, true);
  python(c, {geo: cGeo(), t, seed: 6, noHead: true});
  // the head is stretched right over the deer's body: a blunt band of skin with the eyes on the sides
  const G = cGeo().G, h = G[0], rr = h.r + 4; c.save(); c.translate(h.x, h.y); c.rotate(Math.atan2(-h.ty, -h.tx));
  c.fillStyle = lg(c, -30, -rr, 10, rr, [[0, PY.base2], [.5, PY.base], [1, '#7E6236']]); c.beginPath(); c.moveTo(-40, -rr); c.quadraticCurveTo(14, -rr*.96, 14, 0); c.quadraticCurveTo(14, rr*.96, -40, rr); c.closePath(); c.fill();
  c.fillStyle = '#6E4828'; c.beginPath(); c.moveTo(-40, -10); c.quadraticCurveTo(-4, -6, 8, 0); c.quadraticCurveTo(-4, 6, -40, 10); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(238,222,176,.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-2, -rr*.98); c.quadraticCurveTo(16, 0, -2, rr*.98); c.stroke();
  for (const sd of [-1, 1]) eyeTop(c, -18, sd*(rr - 12), sd, {look: 0});
  c.restore(); }
function caughtX(g, t, glow){ const geo = cGeo(); pyX(g, geo, {ribA: .2, inside: q => { q.save(); q.shadowColor = 'rgba(255,200,110,.9)'; q.shadowBlur = 16;
  deerBones(q, {x: CM[0] - 36*CDS, y: CM[1] + 105*CDS, s: CDS, flip: true, lie: 1, B: v => `rgba(255,232,170,${clamp(v*glow)})`}); q.restore(); }, noHead: true}, 1); }
function kettle(c, x, y, s, txt, u){ if (u <= 0) return; c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.filter = 'blur(8px)'; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 150, 150, 26, 0, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = lg(c, -90, -200, 90, -60, [[0, '#4A4E56'], [.5, '#B8BEC8'], [1, '#3A3E46']]); c.lineWidth = 34; c.beginPath(); c.arc(0, -70, 92, Math.PI*1.08, Math.PI*1.92); c.stroke();
  const gr = c.createRadialGradient(-50, -30, 10, 0, 20, 170); gr.addColorStop(0, '#9CA2AC'); gr.addColorStop(.5, '#4E535C'); gr.addColorStop(1, '#1C1F24'); c.fillStyle = gr; c.beginPath(); c.arc(0, 30, 140, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-60, -40, 50, 24, -.6, 0, TAU); c.fill(); c.restore();
  num(c, txt, x, y + 30*s, 150*s, 'gold', u); }
S.pCaught = (c, t) => {
  const G = cGeo().G, tot = cGeo().tot, mu = seg(t, 16.95, 17.85), lu = seg(t, 18.3, 18.7), z = kf(t, [[16.54, 540, 1060, .98], [16.8, 540, 1060, .9, 'o'], [17.86, 540, 1060, .92, 'l'], [18.16, 610, 600, 1.75, 'b'], [19.7, 610, 600, 1.82, 'l'], [19.95, 610, 600, 1.7, 'b'], [21.44, 610, 600, 1.76, 'l']]);
  c.save(); camera(c, z[0], z[1], z[2]);
  caughtWorld(c, t);
  if (mu > 0){ const sH = tot*(1 - mu); c.save(); c.strokeStyle = 'rgba(255,205,90,.95)'; c.lineWidth = 9; c.lineCap = 'round'; c.shadowColor = 'rgba(255,205,90,.9)'; c.shadowBlur = 14;
    c.beginPath(); let first = true; for (let i = G.length - 1; i >= 0; i--){ if (G[i].s < sH) break; first ? c.moveTo(G[i].x, G[i].y) : c.lineTo(G[i].x, G[i].y); first = false; } c.stroke();
    for (let k = 0; k <= 15; k++){ const s = tot*(1 - k/15); if (s < sH - 1) break; const p = at(G, s), L = k % 5 ? 26 : 48; c.lineWidth = k % 5 ? 5 : 8; c.beginPath(); c.moveTo(p.x - p.nx*L, p.y - p.ny*L); c.lineTo(p.x + p.nx*L, p.y + p.ny*L); c.stroke(); }
    c.restore(); }
  if (lu > 0){ const p = at(G, tot*.075), R = 140*backOut(lu); lens(c, p.x, p.y, R, g => caughtX(g, t, .8 + .6*bump(t, 18.94, .5))); }
  c.restore();
  num(c, String(Math.round(15*mu)), 540, 300, 230, 'gold', tin(t, 16.95, .2)*(1 - seg(t, 17.86, 18.0)));
  const ku = tin(t, 19.6, .18); if (ku > 0){ const dy = (1 - clamp((t - 19.6)/.16))*-700; kettle(c, 790, 1520 + dy, .95, '77', ku); }
  speed(c, 540, 900, .6*bump(t, 17.86, .35), 21); flash(c, t, 19.78, .3, .25);
  END(c, t);
};

// the snake's heart, seen from above, local size about 120 x 170 at s = 1
function pyHeart(c, x, y, s, beat){ c.save(); c.translate(x, y); c.scale(s*(1 + .05*beat), s*(1 + .07*beat));
  c.save(); c.shadowColor = 'rgba(255,90,110,.95)'; c.shadowBlur = 40; c.lineCap = 'round';
  c.strokeStyle = '#C93A52'; c.lineWidth = 20; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(sd*16, -70); c.bezierCurveTo(sd*20, -130, sd*70, -150, sd*84, -110); c.stroke(); c.beginPath(); c.moveTo(sd*8, -70); c.quadraticCurveTo(sd*14, -140, sd*30, -190); c.stroke(); }
  c.strokeStyle = '#6E8CE0'; c.lineWidth = 16; c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(-4, -130, 0, -200); c.stroke();
  for (const sd of [-1, 1]){ const g = c.createRadialGradient(sd*30 - 8, -66, 4, sd*30, -56, 46); g.addColorStop(0, '#FFB0B8'); g.addColorStop(1, '#A8243E'); c.fillStyle = g; c.beginPath(); c.ellipse(sd*32, -54, 42, 34, sd*.3, 0, TAU); c.fill(); }
  const gr = c.createRadialGradient(-20, -10, 6, 0, 10, 110); gr.addColorStop(0, '#FFB2B8'); gr.addColorStop(.45, '#E8455C'); gr.addColorStop(1, '#8E1730'); c.fillStyle = gr;
  c.beginPath(); c.moveTo(-64, -30); c.bezierCurveTo(-30, -48, 30, -48, 64, -30); c.bezierCurveTo(74, 20, 40, 80, 0, 126); c.bezierCurveTo(-40, 80, -74, 20, -64, -30); c.closePath(); c.fill(); c.restore();
  c.strokeStyle = 'rgba(255,210,214,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-6, -30); c.quadraticCurveTo(-22, 40, 2, 112); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-30, -6, 18, 10, -.6, 0, TAU); c.fill(); c.ellipse(-40, -66, 10, 6, -.6, 0, TAU); c.fill();
  c.restore(); }
// 21.44–25.23 "In three days, its heart grows forty percent bigger to digest it." the same snake, the deer now all inside:
// days and nights flash past (1, 2, 3), crash zoom into the X-ray lens on the heart, it swells 40 %, then the lens slides to the meal, which melts away
const HPTS = [[540, 640], [550, 860], [575, 1080], [600, 1300], [625, 1500], [560, 1680], [400, 1800], [420, 1980], [650, 2080], [900, 2140]];
let HGEO = null; const hGeo = () => HGEO || (HGEO = pyGeo({pts: HPTS, R: 46, n: 150, tail: .66, bulge: [{u: .37, a: 1.6, w: .075, lump: .06}]}));
S.pHeart = (c, t) => {
  const geo = hGeo(), {G, tot} = geo, day = clamp((t - 21.44)/.78), hpS = tot*.13, mlS = tot*.37, hp = at(G, hpS), ml = at(G, mlS), slide = seg(t, 24.0, 24.5);
  const grow = seg(t, 22.86, 23.7), dig = seg(t, 24.3, 25.1), lx = lerp(hp.x, ml.x, slide), ly = lerp(hp.y, ml.y, slide);
  const K = [[21.44, 600, 1000, .9], [21.6, 600, 1000, .84, 'o'], [22.4, 600, 1000, .86, 'l'], [22.62, hp.x, hp.y, 2.5, 'b'], [24.0, hp.x, hp.y, 2.6, 'l'], [24.5, ml.x, ml.y, 2.0, 'o'], [25.23, ml.x, ml.y, 2.1, 'l']];
  c.save(); cam(c, t, K);
  groundTop(c, 73);
  const bu = 1 - .25*dig; python(c, {pts: HPTS, R: 46, n: 150, tail: .66, bulge: [{u: .37, a: 1.6*bu, w: .075, lump: .06}], t, seed: 8, head: {s: .9, tongue: Math.max(0, Math.sin(t*3))}});
  const lu = seg(t, 22.5, 22.75); if (lu > 0) lens(c, lx, ly, 150*backOut(lu), g => {
    pyX(g, geo, {ribA: .16, inside: q => { q.save(); q.translate(ml.x, ml.y); q.rotate(Math.atan2(ml.ty, ml.tx)); q.globalAlpha = 1 - .85*dig; q.shadowColor = 'rgba(255,200,110,.9)'; q.shadowBlur = 16;
      deerBones(q, {x: 0, y: 105*.62, s: .62, lie: 1, B: v => `rgba(255,232,170,${v})`}); q.restore();
      if (dig > 0){ const r = rng(5); q.save(); q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++){ const a = r()*TAU, d = r()*120, ph = (t*1.6 + r()) % 1; q.fillStyle = `rgba(190,255,140,${.5*dig*(1 - ph)})`; q.beginPath(); q.arc(ml.x + Math.cos(a)*d, ml.y + Math.sin(a)*d - ph*40, 5 + 10*ph, 0, TAU); q.fill(); } q.restore(); } }}, 1);
    const sc = .62*(1 + .4*grow), beat = Math.pow(Math.max(0, Math.sin(t*Math.PI*2.4)), 6);
    if (grow > 0){ g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.setLineDash([12, 10]); g.translate(hp.x, hp.y); g.rotate(Math.atan2(hp.ty, hp.tx) - Math.PI/2); g.beginPath(); g.ellipse(0, 20*.62, 82*.62, 130*.62, 0, 0, TAU); g.stroke(); g.restore(); }
    g.save(); g.translate(hp.x, hp.y); g.rotate(Math.atan2(hp.ty, hp.tx) - Math.PI/2); pyHeart(g, 0, 0, sc, beat); g.restore(); }, {rim: 'rgba(255,140,150,.95)'});
  // night falls three times
  if (day < 1) shade(c, .55*Math.max(0, Math.sin(day*Math.PI*3))*(1 - day*.3), '8,14,40');
  c.restore();
  for (let k = 0; k < 3; k++){ const tk = 21.5 + k*.24; num(c, String(k + 1), 540, 330, 260, 'gold', tin(t, tk, .14)*(t < tk + .24 || k === 2 ? 1 : 0)*(1 - seg(t, 22.45, 22.6))); }
  num(c, '+40%', 540, 360, 220, 'gold', tin(t, 23.06, .25)*(1 - seg(t, 24.0, 24.2)));
  speed(c, 540, 960, .6*bump(t, 22.6, .35), 23); flash(c, t, 22.62, .35, .25, '255,190,200'); flash(c, t, 23.1, .25, .2);
  END(c, t, {n: 10});
};

// ------------------------------------------------------------ a small globe (orthographic), rough coastlines in lon/lat
const LAND = [
  [[-168,66],[-162,70],[-156,71],[-140,70],[-128,70],[-115,68],[-95,72],[-85,70],[-80,63],[-90,58],[-82,52],[-78,58],[-70,60],[-64,60],[-60,55],[-56,52],[-66,45],[-70,43],[-74,40],[-76,37],[-76,35],[-81,31],[-80.5,27],[-80,25.2],[-81.2,25.2],[-82.7,28],[-84,30],[-89,30],[-94,29.5],[-97,26],[-97.5,22],[-96,19],[-91,18.5],[-90.5,21],[-87,21.5],[-88,16],[-83.5,15],[-83,10],[-79.5,9],[-77.5,8],[-80,7.5],[-85,10],[-87.5,13],[-92,14.5],[-97,16],[-105,20],[-106,23],[-112,29],[-114.5,31],[-112,26],[-110,23],[-112.5,24.5],[-115,28],[-117,32.5],[-120.5,34.5],[-124,40],[-124.5,46],[-123,49],[-127,51],[-131,55],[-136,58],[-141,60],[-147,61],[-152,59],[-158,57],[-164,55],[-162,58],[-166,60],[-165,64]],
  [[-73,78],[-60,82],[-30,83],[-20,80],[-20,72],[-30,68],[-40,65],[-44,60],[-50,62],[-54,67],[-58,74],[-68,76]],
  [[-77.5,8],[-72,12],[-63,10.5],[-58,6],[-51,4],[-50,0],[-44,-2.5],[-35,-5.5],[-35,-9],[-39,-15],[-41,-22],[-48,-26],[-53,-34],[-58,-38.5],[-62,-41],[-65,-45],[-68,-50],[-69,-55],[-72,-53],[-75,-48],[-73.5,-40],[-71.5,-30],[-70.5,-18],[-76,-14],[-81,-6],[-80.5,-1],[-78.5,2]],
  [[-17,21],[-16.5,15],[-17,14.5],[-12,8],[-7.5,4.5],[-2,5],[4,6.3],[9,4],[9.5,1],[11.8,-5],[13.5,-11],[12,-17],[15,-27],[18,-33],[20,-35],[25.5,-34],[31,-29],[35,-24],[35.5,-19],[40.5,-15],[40,-10],[39.5,-5],[42,-.5],[48,5],[51,11.5],[43.5,11.5],[39.5,15],[35,23],[32.5,30],[29,31],[20,31],[19,30.3],[11,33],[10,37],[3,36.8],[-2,35],[-6,35.8],[-9.5,30],[-13,27.5]],
  [[44,-25],[47,-25],[50.5,-15],[49.5,-12],[46,-16],[43.5,-22]],
  [[-9.5,37],[-9,43],[-2,43.5],[-1.5,46],[-4.5,48],[2,51],[5,53.5],[8.5,55],[8,57.5],[10.5,57.5],[12.5,55.5],[14,54],[21,55],[23.5,60],[29.5,60],[22,60.5],[21,64],[25,65.8],[21.5,66],[17,69],[25,71],[33,69.5],[41,67],[44,68.5],[52,68.5],[60,69.5],[68,72.5],[73,72],[80,73],[90,75.5],[100,78],[112,74],[128,73],[140,72],[160,70],[170,70],[180,68.5],[180,65],[178,64.5],[172,62],[163,60],[162,55],[156,51],[156,57],[163,62],[160,61.5],[154,59],[143,59],[137,54],[141,52],[140.5,48],[133,43],[129.5,41],[129,35.2],[126.5,34.5],[126,37.5],[125,39.5],[121.5,39],[122,40.5],[118,39],[119,37.2],[122.5,37],[120.5,33],[121.8,31],[122,29],[119.5,25.5],[116.5,22.8],[110.5,21],[110,20.2],[108.5,21.6],[106.5,20],[105.7,18.5],[108.5,15.5],[109.2,11.5],[105,8.6],[104.8,10.5],[103,11],[100.5,13.5],[100,12],[99.2,9.5],[100.5,7],[103.4,3.5],[103.5,1.3],[101,2.8],[98.3,8],[98.5,10],[97.7,16.5],[94.3,16],[94.2,18.8],[92.3,21],[91.8,22.5],[90.3,21.8],[88,21.6],[86.9,20.8],[85,19.3],[80.3,15.8],[80.2,13],[79.8,10.3],[77.5,8],[76.5,9],[74.5,14.5],[72.8,19.2],[72.6,21.3],[70,22.5],[68.6,23.6],[66.6,25.4],[61.5,25.2],[57.3,25.8],[56.2,27.2],[51.5,27.9],[48.8,30],[47.8,29.4],[50.2,26.3],[51.6,24.5],[54.5,24.2],[56.4,26.4],[59.8,22.4],[57.8,19],[55,17],[52.2,15.6],[45,13],[43.3,13],[39,21],[35,28],[34.3,31.3],[35.5,33.9],[36,36.5],[30,36.5],[27,37],[26.2,39.4],[29,41],[28,41.6],[28,45],[30.7,46.5],[33.5,44.5],[36.5,45.2],[39,47],[38,44.5],[41.5,41.5],[36,41.6],[31,41],[28.5,41],[26,40.8],[23,40],[24,38],[21.5,37.5],[19.5,40],[19.5,42],[13.5,45.5],[12.3,44.5],[16,41],[18.5,40],[16,38],[15.7,40],[12.5,41.8],[10,44],[8,44],[6,43],[3.2,43.2],[3.2,42],[.5,40.5],[0,39],[-.7,37.6],[-2.2,36.7],[-5.5,36],[-7,37.2]],
  [[-5.7,50],[1.5,51.2],[1.7,52.7],[0,53.5],[-1.6,55.6],[-2,57.7],[-3,58.6],[-5,58.6],[-6.2,56.5],[-5,55],[-3,54],[-4.5,53.3],[-5.2,51.7]], [[-10,51.6],[-6,52],[-6,54.5],[-8,55.2],[-10,54]],
  [[-24,65.5],[-22,66.4],[-16,66.5],[-13.6,65],[-18.7,63.4],[-22.7,63.9]],
  [[130,31],[131.5,33.5],[135,34],[139.8,35],[141,38.5],[141.5,41.5],[140,40],[139.5,38],[136.8,37.2],[133,35.5],[130.8,34.3]], [[140,41.8],[141.8,42.6],[145.5,43.3],[142,45.4]],
  [[95.3,5.6],[98,4],[103.8,-1],[106,-3],[106,-5.8],[102.3,-4],[100.3,-1],[98.6,1.8]], [[105.2,-6.8],[108,-6.3],[111,-6.4],[114.5,-7.7],[114.4,-8.7],[110.5,-8.2],[106.5,-7.4]],
  [[109,1.5],[110.5,-2.9],[114.5,-4],[116.5,-2],[118,1],[119,5],[117,7],[115.5,5],[113,3.2],[111,1.8]], [[119,-5.5],[120.5,-2.5],[120,.7],[125,1.5],[121.5,-1],[123,-4.5],[121,-4],[120.4,-5.6]],
  [[131,-1],[134,-.8],[138,-1.5],[141,-2.6],[145.5,-4.5],[147.5,-6],[150,-10.5],[146,-8.2],[143.5,-9],[141,-9.2],[138,-8.3],[137.5,-5.3],[134,-4],[132,-2.6]],
  [[120,18.5],[122.3,18.5],[122,16],[124,13],[121.5,13.8],[120.6,14.5],[119.8,16]], [[122,8],[126,9.5],[126.5,6.3],[125,5.6],[122,7]],
  [[114,-22],[114.2,-26],[115,-34],[118,-35],[123.5,-34],[126,-32.2],[131,-31.5],[134.2,-32.8],[137.7,-35.6],[138.5,-34.5],[140,-38],[146.3,-39],[150,-37.5],[151.2,-34],[153.5,-28.5],[153,-25],[150.8,-22.6],[149,-20.5],[146.3,-19],[145.4,-15],[143.6,-14],[142.5,-10.7],[141.6,-12.8],[141.5,-15.5],[140,-17.6],[136.5,-15.8],[135.7,-12.2],[132.6,-11.6],[130.2,-12.7],[129.4,-15],[127,-13.8],[125,-15.5],[122.3,-17.5],[121,-19.6],[117.5,-20.7]],
  [[172.7,-34.5],[174.5,-36.8],[178.5,-37.6],[177,-39.5],[175,-41.5],[172.6,-40.6],[171.5,-42],[168,-46.3],[166.5,-46],[168.4,-44],[170.8,-42.7],[172.5,-41],[174,-39.4],[174.8,-37]],
  [[79.8,9.8],[81.2,8.5],[81.8,7],[80.5,6],[79.8,7.5]], [[-85,21.9],[-82,23.2],[-77.5,21.8],[-74.2,20.2],[-77.7,19.9],[-80.5,22],[-84,21.5]], [[-74.4,18.4],[-72.8,19.9],[-69,19.7],[-68.4,18.5],[-71.4,17.6]]];
const LAKES = [[[47,45],[53,47],[54,44],[53,40],[54,37],[49,37.5],[49.5,40.5],[47,42.5]]];
const RANGE = [[[90.5,26],[94,27.5],[98,28],[101,26],[105,23.5],[108,22],[106,17],[109,12],[105.5,8.8],[103,10.5],[100,13],[98.8,10],[97.6,16.5],[94.5,16],[92.5,21],[89.5,22]], [[105.2,-6.8],[108,-6.3],[111,-6.4],[114.5,-7.7],[114.4,-8.7],[110.5,-8.2],[106.5,-7.4]]];
const D2R = Math.PI/180;
function proj(lon, lat, l0, p0, R){ const l = (lon - l0)*D2R, p = lat*D2R, q = p0*D2R, cc = Math.sin(q)*Math.sin(p) + Math.cos(q)*Math.cos(p)*Math.cos(l);
  let x = R*Math.cos(p)*Math.sin(l), y = -R*(Math.cos(q)*Math.sin(p) - Math.sin(q)*Math.cos(p)*Math.cos(l)); if (cc < 0){ const m = Math.hypot(x, y) || 1; x = x/m*R; y = y/m*R; } return [x, y, cc]; }
function globe(c, cx, cy, R, l0, p0, o = {}){ c.save(); c.translate(cx, cy);
  const at0 = c.createRadialGradient(0, 0, R*.9, 0, 0, R*1.18); at0.addColorStop(0, 'rgba(120,200,255,.5)'); at0.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = at0; c.beginPath(); c.arc(0, 0, R*1.18, 0, TAU); c.fill();
  const oc = c.createRadialGradient(R*.35, -R*.4, R*.1, 0, 0, R); oc.addColorStop(0, '#3D8FD0'); oc.addColorStop(.7, '#1A5592'); oc.addColorStop(1, '#0E2F5E'); c.fillStyle = oc; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
  const shape = (P, step = 1) => { c.beginPath(); let vis = 0; P.forEach(([lo, la], i) => { const [x, y, cc] = proj(lo, la, l0, p0, R); if (cc > 0) vis++; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); return vis; };
  for (const P of LAND){ if (!shape(P)) continue; c.fillStyle = lg(c, R*.6, -R*.6, -R*.6, R*.6, [[0, '#D8CF92'], [.5, '#8FA654'], [1, '#4E6E32']]); c.fill(); c.strokeStyle = 'rgba(255,255,230,.45)'; c.lineWidth = 2; c.stroke(); }
  for (const P of LAKES){ if (!shape(P)) continue; c.fillStyle = '#1F5E9A'; c.fill(); }
  if (o.range > 0) for (const P of RANGE){ if (!shape(P)) continue; c.save(); c.globalAlpha = o.range; c.fillStyle = 'rgba(255,200,80,.85)'; c.shadowColor = 'rgba(255,200,80,1)'; c.shadowBlur = 24; c.fill(); c.restore(); }
  c.strokeStyle = 'rgba(200,230,255,.12)'; c.lineWidth = 1.5; for (let la = -60; la <= 60; la += 30){ c.beginPath(); for (let lo = -180; lo <= 180; lo += 5){ const [x, y, cc] = proj(lo, la, l0, p0, R); if (cc > 0) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  for (let lo = -180; lo < 180; lo += 30){ c.beginPath(); for (let la = -85; la <= 85; la += 5){ const [x, y, cc] = proj(lo, la, l0, p0, R); if (cc > 0) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  if (o.trail){ const [f0, f1] = o.trail; c.save(); c.strokeStyle = 'rgba(255,220,120,.95)'; c.lineWidth = 7; c.setLineDash([4, 14]); c.lineCap = 'round'; c.shadowColor = 'rgba(255,200,80,.9)'; c.shadowBlur = 10; c.beginPath();
    for (let f = f0; f <= f1 + 1e-6; f += .01){ const lo = lerp(97, 279.1, f), la = lerp(20, 25.9, f) + 28*Math.sin(Math.PI*f), [x, y, cc] = proj(lo, la, l0, p0, R); if (cc > .05) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); c.restore(); }
  const sh = c.createRadialGradient(R*.45, -R*.5, R*.2, 0, 0, R*1.05); sh.addColorStop(0, 'rgba(255,250,230,.25)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,6,20,.6)'); c.fillStyle = sh; c.fillRect(-R, -R, 2*R, 2*R);
  c.restore();
  c.strokeStyle = 'rgba(170,220,255,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
  c.restore(); }
function stars(c, t, n = 160, seed = 9){ const r = rng(seed); for (let i = 0; i < n; i++){ const x = r()*W, y = r()*H, s = .6 + r()*2.2, tw = .5 + .5*Math.sin(t*3 + i); c.fillStyle = `rgba(255,255,255,${(.25 + .6*r())*tw})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } }
function pin(c, x, y, s, u){ if (u <= 0) return; const dy = (1 - easeOut(clamp(u*1.4)))*-260; c.save(); c.translate(x, y + dy); c.scale(s, s); c.globalAlpha *= clamp(u*3);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, 6, 20, 7, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(-12, -96, 4, 0, -84, 46); g.addColorStop(0, '#FF9A8A'); g.addColorStop(1, '#C42A22'); c.fillStyle = g;
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-14, -30, -44, -52, -44, -84); c.arc(0, -84, 44, Math.PI, 0); c.bezierCurveTo(44, -52, 14, -30, 0, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,8,6,.6)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#FFF3E8'; c.beginPath(); c.arc(0, -84, 16, 0, TAU); c.fill(); c.restore(); }
// 25.23–26.90 "But none of these pythons should be here." the globe from their home (glowing gold) spins halfway round to the swamp; a red pin on "here"
S.pHere = (c, t) => {
  const sp = easeInOut(seg(t, 25.3, 26.45)), l0 = lerp(100, 279.1 + 0, sp), p0 = lerp(16, 27, sp), z = kf(t, [[25.23, 540, 960, 1.25], [25.45, 540, 960, 1.0, 'o'], [26.5, 540, 960, 1.02, 'l'], [26.66, 540, 900, 1.5, 'b'], [26.9, 540, 900, 1.55, 'l']]);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#06122A'], [1, '#0B2142']]); c.fillRect(0, 0, W, H); stars(c, t);
  c.save(); camera(c, z[0], z[1], z[2]);
  const R = 430, CY = 960; globe(c, 540, CY, R, l0, p0, {range: 1 - .5*sp, trail: sp > 0 ? [0, sp] : null});
  const [fx, fy, fc] = proj(-80.9, 25.9, l0, p0, R); if (fc > 0){ ringAt(c, 540 + fx, CY + fy, t, 26.64, 200, '255,90,70', .6); pin(c, 540 + fx, CY + fy, 1.1, tin(t, 26.5, .2)); }
  c.restore();
  flash(c, t, 26.62, .3, .22, '255,210,200');
  END(c, t, {n: 6, col: '170,210,255'});
};
const easeInOut = u => u < .5 ? 4*u*u*u : 1 - Math.pow(-2*u + 2, 3)/2;

// ------------------------------------------------------------ an 80s den: wood panels, a CRT, shag carpet, a terrarium under a heat lamp
const TB = [300, 1000, 500, 300];       // terrarium box x, y, w, h
const TPATH = [[700, 1270], [610, 1280], [500, 1266], [400, 1240], [372, 1190], [420, 1150], [530, 1140], [640, 1110], [700, 1060], [760, 990], [830, 1000], [850, 1080], [856, 1200], [850, 1300], [840, 1420], [790, 1560], [700, 1700], [560, 1780], [380, 1800], [150, 1790], [-150, 1790]];
function den(c, t){
  c.fillStyle = lg(c, 0, 0, 0, 1500, [[0, '#5E3A1E'], [1, '#3E2410']]); c.fillRect(-400, -400, W + 800, 1900);
  for (let x = -400; x < W + 400; x += 64){ c.fillStyle = (x/64) % 2 ? 'rgba(255,210,150,.06)' : 'rgba(0,0,0,.08)'; c.fillRect(x, -400, 64, 1900); c.fillStyle = 'rgba(20,10,4,.45)'; c.fillRect(x, -400, 3, 1900); }
  // window onto the marsh
  c.save(); c.beginPath(); c.rect(610, 330, 400, 420); c.clip(); sky(c, 600, {t, sy: 200}); glades(c, 600, t, {seed: 44, depth: 300, tufts: 40, water: 4}); c.restore();
  c.strokeStyle = '#2E1A0A'; c.lineWidth = 26; c.strokeRect(610, 330, 400, 420); c.lineWidth = 12; c.beginPath(); c.moveTo(810, 330); c.lineTo(810, 750); c.moveTo(610, 540); c.lineTo(1010, 540); c.stroke();
  c.fillStyle = 'rgba(255,236,190,.08)'; c.beginPath(); c.moveTo(610, 750); c.lineTo(1010, 750); c.lineTo(1300, 1500); c.lineTo(400, 1500); c.closePath(); c.fill();
  // carpet
  c.fillStyle = lg(c, 0, 1480, 0, 2000, [[0, '#B5652A'], [1, '#7A3C16']]); c.fillRect(-400, 1480, W + 800, 800);
  const r = rng(12); c.lineCap = 'round'; for (let i = 0; i < 500; i++){ const x = -100 + r()*(W + 200), y = 1490 + Math.pow(r(), .8)*560, l = 8 + (y - 1480)*.03; c.strokeStyle = r() > .5 ? 'rgba(220,140,70,.5)' : 'rgba(90,40,14,.5)'; c.lineWidth = 2 + (y - 1480)*.006; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5)*6, y - l); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-400, 1480, W + 800, 10);
  // CRT on a stand, left
  c.fillStyle = '#3A2612'; c.fillRect(-30, 1240, 260, 260); c.fillStyle = '#5A3C1E'; c.fillRect(-30, 1240, 260, 20);
  c.fillStyle = lg(c, 0, 930, 0, 1240, [[0, '#6E4A26'], [1, '#4A3016']]); c.beginPath(); c.roundRect(-40, 930, 280, 310, 18); c.fill();
  const sc = c.createRadialGradient(80, 1060, 10, 80, 1070, 150); sc.addColorStop(0, '#BFE6FF'); sc.addColorStop(.6, '#5C8FB8'); sc.addColorStop(1, '#203448'); c.fillStyle = sc; c.beginPath(); c.roundRect(-10, 970, 190, 190, 30); c.fill();
  c.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 972; y < 1160; y += 6) c.fillRect(-10, y + (t*60 % 6), 190, 2);
  c.strokeStyle = '#1A1208'; c.lineWidth = 5; c.beginPath(); c.moveTo(110, 930); c.lineTo(40, 800); c.moveTo(120, 930); c.lineTo(210, 790); c.stroke();
  c.fillStyle = '#C8A060'; for (const [x, y] of [[205, 1000], [205, 1050]]){ c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(150,210,255,.08)'; c.beginPath(); c.moveTo(180, 980); c.lineTo(600, 900); c.lineTo(600, 1400); c.lineTo(180, 1150); c.closePath(); c.fill();
  // table
  c.fillStyle = lg(c, 0, 1300, 0, 1340, [[0, '#8A5A2E'], [1, '#5A3816']]); c.fillRect(250, 1300, 600, 40); c.fillStyle = '#4A2E12'; c.fillRect(280, 1340, 30, 180); c.fillRect(790, 1340, 30, 180);
}
function lamp(c, t, on){ const x = 560, y = 860; c.strokeStyle = '#2A2A2E'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, 600); c.lineTo(x, y - 50); c.stroke();
  c.fillStyle = lg(c, x - 80, 0, x + 80, 0, [[0, '#6A6E76'], [.5, '#D8DCE2'], [1, '#5A5E66']]); c.beginPath(); c.moveTo(x - 30, y - 60); c.lineTo(x + 30, y - 60); c.lineTo(x + 86, y); c.lineTo(x - 86, y); c.closePath(); c.fill();
  const g = c.createRadialGradient(x, y + 10, 4, x, y + 140, 420); g.addColorStop(0, `rgba(255,170,80,${.55*on})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 86, y); c.lineTo(x + 86, y); c.lineTo(x + 330, 1300); c.lineTo(x - 330, 1300); c.closePath(); c.fill();
  c.fillStyle = `rgba(255,214,150,${on})`; c.beginPath(); c.ellipse(x, y, 80, 14, 0, 0, TAU); c.fill(); }
// 26.90–29.78 "In the eighties, a few pet pythons escaped…" the den, "1980s", push in on the terrarium, the lid pops and the young python pours out
S.pPets = (c, t) => {
  const [X, Y, Wd, Hd] = TB, esc = seg(t, 29.0, 29.78), lid = seg(t, 28.96, 29.25), len = 760, sH = len + 30 + 1050*easeIn(esc) + 30*Math.sin(t*1.3)*(1 - esc);
  const GP = TPATH, P = follow(GP, sH, len, 16), body = {pts: P, R: 22, n: 120, t, seed: 14, tail: .6, head: {s: .42, tongue: Math.max(0, Math.sin(t*3.4))}};
  c.save(); cam(c, t, [[26.9, 540, 1080, 1.3], [27.14, 540, 1080, 1.0, 'o'], [28.3, 540, 1080, 1.02, 'l'], [28.62, 560, 1140, 1.55, 'b'], [29.0, 560, 1140, 1.6, 'l'], [29.4, 600, 1260, 1.25, 'o'], [29.78, 600, 1300, 1.2, 'l']]);
  den(c, t);
  // terrarium: back glass, sand, branch, the snake, front glass
  c.fillStyle = 'rgba(150,200,190,.18)'; c.fillRect(X, Y, Wd, Hd); c.fillStyle = lg(c, 0, Y + Hd - 70, 0, Y + Hd, [[0, '#C9A86A'], [1, '#8E6E3E']]); c.fillRect(X, Y + Hd - 70, Wd, 70);
  c.strokeStyle = '#5A3E22'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + 40, Y + Hd - 50); c.quadraticCurveTo(X + 200, Y + 120, X + 430, Y + 90); c.stroke();
  c.fillStyle = '#7A8A9A'; c.beginPath(); c.ellipse(X + 410, Y + Hd - 40, 60, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#9FD0E8'; c.beginPath(); c.ellipse(X + 410, Y + Hd - 44, 48, 9, 0, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.rect(X, Y - 300, Wd, Hd + 300); c.clip(); python(c, body); c.restore();
  c.fillStyle = 'rgba(200,240,255,.12)'; c.fillRect(X, Y, Wd, Hd); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(X + 60, Y); c.lineTo(X + 130, Y); c.lineTo(X + 40, Y + Hd); c.lineTo(X - 30 + 60, Y + Hd); c.closePath(); c.fill();
  c.strokeStyle = '#2A2A2E'; c.lineWidth = 10; c.strokeRect(X, Y, Wd, Hd);
  // the mesh lid flips up and away
  c.save(); const lx = X + Wd*.5, ly = Y; c.translate(lx + 420*lid, ly - 520*lid + 900*lid*lid); c.rotate(-2.4*lid); c.fillStyle = '#3A3A40'; c.fillRect(-Wd/2 - 8, -16, Wd + 16, 18);
  c.strokeStyle = 'rgba(200,200,210,.4)'; c.lineWidth = 2; for (let i = -Wd/2; i < Wd/2; i += 14){ c.beginPath(); c.moveTo(i, -14); c.lineTo(i, 0); c.stroke(); } c.restore();
  c.save(); c.beginPath(); c.rect(-2000, -2000, 6000, 6000); c.rect(X, Y - 300, Wd, Hd + 300); c.clip('evenodd'); python(c, {...body, shadow: true}); c.restore();
  lamp(c, t, 1);
  c.restore();
  num(c, '1980s', 540, 360, 210, 'gold', tin(t, 27.45, .25)*(1 - seg(t, 28.3, 28.5)));
  speed(c, 540, 1100, .5*bump(t, 26.9, .3) + .5*bump(t, 28.62, .3) + .6*bump(t, 29.05, .3), 25);
  flash(c, t, 27.52, .25, .2); flash(c, t, 29.08, .3, .22);
  END(c, t, {n: 14, col: '255,220,170'});
};

// a cardboard box on its side, open toward +x
function box(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.filter = 'blur(10px)'; c.fillStyle = 'rgba(20,24,10,.4)'; c.beginPath(); c.ellipse(20, 6, 230, 30, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = '#2A1A0C'; c.beginPath(); c.moveTo(60, -230); c.lineTo(200, -260); c.lineTo(200, -20); c.lineTo(60, 0); c.closePath(); c.fill();
  c.fillStyle = lg(c, -200, 0, 60, 0, [[0, '#9A6E3E'], [1, '#C89A5E']]); c.fillRect(-200, -230, 260, 230);
  c.fillStyle = lg(c, 0, -280, 0, -230, [[0, '#D8AE72'], [1, '#B08450']]); c.beginPath(); c.moveTo(-200, -230); c.lineTo(-60, -260); c.lineTo(200, -260); c.lineTo(60, -230); c.closePath(); c.fill();
  c.fillStyle = '#B88A52'; c.beginPath(); c.moveTo(60, -230); c.lineTo(150, -330); c.lineTo(250, -350); c.lineTo(200, -260); c.closePath(); c.fill();
  c.fillStyle = '#A27644'; c.beginPath(); c.moveTo(60, 0); c.lineTo(190, 40); c.lineTo(290, 20); c.lineTo(200, -20); c.closePath(); c.fill();
  c.fillStyle = 'rgba(230,214,170,.85)'; c.fillRect(-200, -132, 260, 30);
  c.strokeStyle = 'rgba(60,36,14,.5)'; c.lineWidth = 3; c.strokeRect(-200, -230, 260, 230);
  c.restore(); }
// 29.78–31.68 "…or were set free, into the wild." a box tipped over at the water's edge; the snake slides out and swims off;
// on "into the wild" the camera pulls far back over the endless marsh
const FPATH = [[-150, 1236], [100, 1236], [300, 1236], [470, 1236], [520, 1236], [600, 1250], [700, 1290], [790, 1350], [860, 1430], [900, 1530], [920, 1640], [960, 1760], [1040, 1860], [1150, 1940]];
const WATER = [[820, 1180], [2400, 1170], [2400, 2900], [300, 2900], [520, 1900], [700, 1500], [770, 1320]];
const wpath = c => { c.beginPath(); WATER.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
S.pFree = (c, t) => {
  const HZ = 820, out = seg(t, 29.85, 31.6), sH = 640 + 900*easeOut(out), P = follow(FPATH, sH, 520, 14);
  c.save(); cam(c, t, [[29.78, 640, 1280, 1.6], [30.0, 640, 1280, 1.45, 'o'], [30.6, 680, 1300, 1.5, 'l'], [30.95, 700, 1260, .86, 'o'], [31.68, 700, 1250, .82, 'l']]);
  layer(c, g => { sky(g, HZ, {t, sy: 220}); glades(g, HZ, t, {seed: 19, depth: 600, tufts: 120, water: 7}); }, {blur: 2.5, name: 'frbg'});
  c.fillStyle = lg(c, 0, 1160, 0, 2200, [[0, '#7E9656'], [1, '#4A6232']]); c.fillRect(-1500, 1160, 4200, 2000);
  c.save(); wpath(c); c.fillStyle = lg(c, 0, 1170, 0, 2400, [[0, '#A6D6E4'], [.4, '#5E9EB8'], [1, '#2E6A86']]); c.fill(); c.strokeStyle = 'rgba(60,50,30,.5)'; c.lineWidth = 8; c.stroke(); c.restore();
  c.save(); wpath(c); c.clip(); c.fillStyle = 'rgba(255,255,255,.28)'; for (let k = 0; k < 22; k++){ const x = 700 + (k*197) % 1600 + Math.sin(t + k)*20, y = 1220 + ((k*131) % 1400); c.beginPath(); c.ellipse(x, y, 70, 6, 0, 0, TAU); c.fill(); } c.restore();
  const r = rng(4); for (let i = 0; i < 40; i++){ const x = -600 + r()*1500, y = 1180 + r()*900; if (x > 760 - (y - 1250)*.35 || (Math.abs(y - 1245) < 60 && x > 300 && x < 760)) continue; blades(c, x, y, 1.2 + (y - 1160)/400, i*9 + 2, t, GRC); }
  box(c, 420, 1250, .8);
  // the snake: dry on the bank, darker and half sunk once in the water; the part still in the box is hidden
  c.save(); c.beginPath(); c.rect(470, -3000, 6000, 8000); c.clip();
  c.save(); c.beginPath(); c.rect(-3000, -3000, 8000, 8000); wpath(c); c.clip('evenodd'); python(c, {pts: P, R: 26, n: 110, t, seed: 21, tail: .6, head: {s: .5}}); c.restore();
  c.save(); wpath(c); c.clip(); c.globalAlpha = .78; python(c, {pts: P, R: 26, n: 110, t, seed: 21, tail: .6, shadow: false, head: {s: .5}}); c.restore();
  c.restore();
  const h = P[0]; c.save(); wpath(c); c.clip(); for (let k = 0; k < 4; k++){ const ph = (t*1.4 + k*.25) % 1; c.strokeStyle = `rgba(255,255,255,${.6*(1 - ph)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(h[0], h[1], 34 + ph*130, 10 + ph*40, Math.atan2(P[0][1] - P[1][1], P[0][0] - P[1][0]), Math.PI*.6, Math.PI*1.4); c.stroke(); } c.restore();
  c.restore();
  speed(c, 540, 1000, .5*bump(t, 29.78, .3) + .6*bump(t, 30.66, .4), 27); flash(c, t, 30.68, .25, .22);
  END(c, t, {n: 12});
};

// ------------------------------------------------------------ prey: marsh rabbit, egret, raccoon (side views facing +x, feet at y = 0)
const RB = {fur: '#8A6A48', fur2: '#5E4630', belly: '#C9B08C', ear: '#D9A890'};
function rabbitShape(c){ c.beginPath(); c.ellipse(-12, -62, 78, 56, 0, 0, TAU); c.moveTo(14, -48); c.ellipse(-44, -52, 52, 46, 0, 0, TAU); c.moveTo(102, -104); c.ellipse(62, -104, 42, 33, -.15, 0, TAU);
  c.moveTo(48, -132); c.ellipse(36, -160, 14, 40, -.55, 0, TAU); c.moveTo(60, -132); c.ellipse(54, -162, 13, 38, -.25, 0, TAU); }
function rabbit(c, o = {}){ const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(o.flip ? -s : s, s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.shadow !== false){ c.save(); c.filter = 'blur(8px)'; c.fillStyle = 'rgba(20,24,10,.35)'; c.beginPath(); c.ellipse(0, 2, 100, 14, 0, 0, TAU); c.fill(); c.restore(); }
  const hy = o.look ? Math.sin(t*o.look)*4 : 0;
  c.save(); c.translate(36, -150 + hy); c.rotate(-.55 + Math.sin(t*2.3)*.04); c.fillStyle = RB.fur2; c.beginPath(); c.ellipse(0, -10, 14, 40, 0, 0, TAU); c.fill(); c.fillStyle = RB.ear; c.beginPath(); c.ellipse(1, -8, 7, 30, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = lg(c, 0, -118, 0, 0, [[0, RB.fur], [.75, RB.fur2], [1, '#4A3624']]); c.beginPath(); c.ellipse(-12, -62, 78, 56, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(-44, -52, 52, 46, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(201,176,140,.8)'; c.beginPath(); c.ellipse(20, -30, 40, 22, .2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(40,26,14,.25)'; c.beginPath(); c.ellipse(-50, -40, 40, 34, 0, 0, TAU); c.fill();
  c.save(); c.translate(0, hy); c.fillStyle = lg(c, 30, -140, 100, -70, [[0, RB.fur], [1, RB.fur2]]); c.beginPath(); c.ellipse(62, -104, 42, 33, -.15, 0, TAU); c.fill();
  c.save(); c.translate(54, -162); c.rotate(-.25 + Math.sin(t*2.7)*.05); c.fillStyle = RB.fur; c.beginPath(); c.ellipse(0, 0, 13, 38, 0, 0, TAU); c.fill(); c.fillStyle = RB.ear; c.beginPath(); c.ellipse(1, 2, 6, 28, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = '#120A05'; c.beginPath(); c.arc(76, -112, 8, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(79, -115, 2.6, 0, TAU); c.fill();
  c.fillStyle = '#3A2418'; c.beginPath(); c.ellipse(101, -100, 6, 5, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = '#B8A890'; c.beginPath(); c.arc(-90, -76, 12, 0, TAU); c.fill();
  c.fillStyle = RB.fur2; c.beginPath(); c.ellipse(62, -6, 18, 8, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-22, -5, 34, 9, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,240,214,.25)'; c.lineWidth = 2; for (let i = 0; i < 14; i++){ const a = -2.6 + i*.16; c.beginPath(); c.moveTo(-12 + Math.cos(a)*74, -62 + Math.sin(a)*52); c.lineTo(-12 + Math.cos(a)*82, -62 + Math.sin(a)*58); c.stroke(); }
  c.restore(); }
function egret(c, o = {}){ const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(o.flip ? -s : s, s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  c.strokeStyle = '#1C1A18'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -150); c.lineTo(-14, 0); c.moveTo(10, -150); c.lineTo(20, -76); c.lineTo(8, 0); c.stroke();
  c.fillStyle = lg(c, 0, -230, 0, -130, [[0, '#FFFFFF'], [1, '#D8DEE4']]); c.beginPath(); c.ellipse(0, -180, 72, 40, -.25, 0, TAU); c.fill();
  c.strokeStyle = '#F4F6F8'; c.lineWidth = 18; c.beginPath(); c.moveTo(50, -200); c.bezierCurveTo(90, -230, 40, -280, 70, -320); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(78, -326, 20, 15, 0, 0, TAU); c.fill();
  c.fillStyle = '#F2C230'; c.beginPath(); c.moveTo(92, -332); c.lineTo(150, -322); c.lineTo(92, -318); c.closePath(); c.fill();
  c.fillStyle = '#120A05'; c.beginPath(); c.arc(84, -330, 3.5, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; for (let i = 0; i < 6; i++){ c.beginPath(); c.moveTo(-40, -176 + i*4); c.quadraticCurveTo(-90, -170 + i*6, -120, -150 + i*8 + Math.sin(t*3 + i)*4); c.stroke(); }
  c.restore(); }
function raccoon(c, o = {}){ const s = o.s || 1, t = o.t || 0; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(o.flip ? -s : s, s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.shadow !== false){ c.save(); c.filter = 'blur(8px)'; c.fillStyle = 'rgba(20,24,10,.35)'; c.beginPath(); c.ellipse(0, 2, 120, 14, 0, 0, TAU); c.fill(); c.restore(); }
  c.save(); c.translate(-90, -70); c.rotate(-.5 + Math.sin(t*3)*.08); for (let k = 0; k < 6; k++){ c.fillStyle = k % 2 ? '#2A2624' : '#9A948C'; c.beginPath(); c.ellipse(-k*18, -k*8, 22 - k*1.2, 18 - k, -.3, 0, TAU); c.fill(); } c.restore();
  c.fillStyle = '#3A3634'; for (const x of [-60, -20, 40, 70]){ c.beginPath(); c.roundRect(x - 10, -50, 20, 50, 8); c.fill(); }
  c.fillStyle = lg(c, 0, -130, 0, -30, [[0, '#8E8880'], [1, '#5E5852']]); c.beginPath(); c.ellipse(0, -76, 96, 52, 0, 0, TAU); c.fill();
  c.save(); c.translate(98, -96); c.fillStyle = '#8E8880'; c.beginPath(); c.ellipse(0, 0, 46, 38, 0, 0, TAU); c.fill();
  c.fillStyle = '#5E5852'; c.beginPath(); c.moveTo(-30, -26); c.lineTo(-20, -58); c.lineTo(0, -32); c.closePath(); c.fill();
  c.fillStyle = '#F2EEE8'; c.beginPath(); c.ellipse(26, 10, 26, 16, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(6, -20, 26, 9, 0, 0, TAU); c.fill();
  c.fillStyle = '#1A1614'; c.beginPath(); c.ellipse(10, -4, 30, 13, .1, 0, TAU); c.fill(); c.fillStyle = '#F8F4EE'; c.beginPath(); c.arc(16, -6, 4, 0, TAU); c.fill();
  c.fillStyle = '#120E0C'; c.beginPath(); c.arc(50, 6, 7, 0, TAU); c.fill(); c.restore();
  c.restore(); }
function raccoonFace(c, x, y, s, o = {}){ c.save(); c.translate(x, y); c.scale(s, s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  for (const sd of [-1, 1]){ c.fillStyle = '#5E5852'; c.beginPath(); c.moveTo(sd*16, -34); c.quadraticCurveTo(sd*30, -66, sd*44, -40); c.closePath(); c.fill(); c.fillStyle = '#E8DED2'; c.beginPath(); c.moveTo(sd*22, -38); c.quadraticCurveTo(sd*31, -56, sd*39, -40); c.closePath(); c.fill(); }
  c.fillStyle = lg(c, 0, -40, 0, 40, [[0, '#A8A29A'], [1, '#6E6862']]); c.beginPath(); c.ellipse(0, 0, 48, 40, 0, 0, TAU); c.fill();
  c.fillStyle = '#F2EEE8'; c.beginPath(); c.ellipse(0, -18, 40, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 18, 24, 17, 0, 0, TAU); c.fill();
  c.fillStyle = '#1A1614'; c.beginPath(); c.moveTo(-46, -4); c.quadraticCurveTo(-30, -16, -6, -6); c.quadraticCurveTo(0, 0, 6, -6); c.quadraticCurveTo(30, -16, 46, -4); c.quadraticCurveTo(30, 14, 8, 6); c.quadraticCurveTo(0, 10, -8, 6); c.quadraticCurveTo(-30, 14, -46, -4); c.fill();
  const lk = o.look || 0; for (const sd of [-1, 1]){ c.fillStyle = '#F8F4EE'; c.beginPath(); c.arc(sd*20 + lk*4, -3, 5, 0, TAU); c.fill(); }
  c.fillStyle = '#120E0C'; c.beginPath(); c.ellipse(0, 12, 9, 6, 0, 0, TAU); c.fill();
  c.restore(); }
function bokehBg(c, t, c0, c1, seed = 3, col = '255,236,190'){ c.fillStyle = lg(c, 0, 0, 0, H, [[0, c0], [1, c1]]); c.fillRect(0, 0, W, H);
  const r = rng(seed); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++){ const x = r()*W + Math.sin(t*.4 + i)*20, y = r()*H, R = 40 + r()*120, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${col},${.06 + r()*.08})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, 2*R, 2*R); } c.restore(); }

// 31.68–33.28 "And they never stopped eating." a rabbit, an egret, a raccoon: each is gulped, a lump runs down the body and the snake gets bigger
const EATS = [{t: 31.68, d: .32, f: rabbit, s: 1.35}, {t: 31.98, d: .32, f: egret, s: .95}, {t: 32.24, d: .32, f: raccoon, s: 1.15}];
S.pEat = (c, t) => {
  const HZ = 640, MX = 690, MY = 1150, k = EATS.filter(e => t > e.t + e.d).length, R = 34 + 5*k + 5*seg(t, 32.56, 32.9);
  c.save(); cam(c, t, [[31.68, 640, 1080, 1.7], [31.9, 640, 1080, 1.5, 'o'], [32.48, 660, 1090, 1.55, 'l'], [32.62, MX + 20, MY - 30, 2.2, 'b'], [33.28, MX + 20, MY - 30, 2.3, 'l']]);
  layer(c, g => { sky(g, HZ, {t, sy: 150}); glades(g, HZ, t, {seed: 27, depth: 700, tufts: 90}); }, {blur: 4, name: 'eatbg'});
  const r = rng(6); for (let i = 0; i < 22; i++){ const x = r()*W, y = 1000 + r()*700; if (Math.abs(y - MY) < 80) continue; blades(c, x, y, 1 + (y - 1000)/500, i*7 + 3, t, GRC); }
  const bul = EATS.map(e => { const u = seg(t, e.t + e.d, e.t + e.d + 1.2); return u > 0 && u < 1 ? {u: .04 + .5*u, a: 1.1*(1 - .5*u), w: .05} : null; }).filter(Boolean);
  for (const e of EATS){ const u = seg(t, e.t, e.t + e.d); if (u <= 0 || u >= 1) continue; const x = lerp(MX + 460, MX + 70, easeOut(u)), y = MY + 30 - 80*Math.sin(u*Math.PI), sc = e.s*(1 - .85*seg(u, .55, 1));
    c.save(); c.globalAlpha = 1 - seg(u, .85, 1); e.f(c, {x, y, s: sc, flip: true, t}); c.restore(); }
  const gulp = Math.max(...EATS.map(e => bump(t, e.t + e.d, .25)));
  python(c, {pts: [[MX, MY], [520, MY + 20], [340, MY - 10], [160, MY + 20], [-40, MY], [-260, MY + 20]], R, n: 120, t, seed: 31, tail: .9, bulge: bul, head: {s: R/52*(1 + .25*gulp), tongue: (1 - gulp)*Math.max(0, Math.sin(t*4))}});
  c.restore();
  speed(c, 600, 1100, .5*bump(t, 32.56, .35), 29); flash(c, t, 32.56, .25, .2);
  END(c, t);
};

// 33.28–35.81 "Raccoon sightings dropped ninety-nine percent." 100 raccoons; on "dropped" all but one vanish, -99% slams, then we close in on the last one
const SURV = [6, 5];
S.pRaccoon = (c, t) => {
  bokehBg(c, t, '#16303A', '#0A1A20', 7, '190,230,255');
  const zz = kf(t, [[33.28, 540, 760, 1.15], [33.5, 540, 760, 1.0, 'o'], [34.6, 540, 760, 1.0, 'l'], [35.3, 108 + SURV[0]*96, 300 + SURV[1]*96, 2.6, 'o'], [35.81, 108 + SURV[0]*96, 300 + SURV[1]*96, 2.7, 'l']]);
  c.save(); camera(c, zz[0], zz[1], zz[2]);
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++){ const x = 108 + i*96, y = 300 + j*96, d = Math.hypot(i - 4.5, j - 4.5)/6.4, ap = tin(t, 33.28 + d*.26, .14), sv = i === SURV[0] && j === SURV[1];
    const gone = sv ? 0 : seg(t, 33.9 + ((i*7 + j*3) % 10)/10*.34, 33.9 + ((i*7 + j*3) % 10)/10*.34 + .12); if (ap <= 0) continue;
    if (gone < 1) raccoonFace(c, x, y, .82*backOut(ap)*(1 - gone), {look: sv ? Math.sin(t*5) : 0});
    if (gone > 0 && gone < 1){ c.strokeStyle = `rgba(255,255,255,${.7*(1 - gone)})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 20 + 40*gone, 0, TAU); c.stroke(); } }
  const sx = 108 + SURV[0]*96, sy = 300 + SURV[1]*96; if (t > 34.3){ c.save(); c.strokeStyle = 'rgba(255,205,90,.9)'; c.lineWidth = 5; c.setLineDash([12, 10]); c.lineDashOffset = -t*30; c.beginPath(); c.arc(sx, sy, 58, 0, TAU); c.stroke(); c.restore(); }
  if (t > 35.0){ c.fillStyle = 'rgba(140,210,255,.9)'; c.beginPath(); c.ellipse(sx + 42, sy - 34 + ((t*40) % 18), 6, 9, 0, 0, TAU); c.fill(); }
  c.restore();
  num(c, '-99%', 540, 1480, 260, 'red', tin(t, 34.26, .22)*(1 - seg(t, 35.2, 35.4)));
  speed(c, 540, 900, .5*bump(t, 34.28, .3), 31); flash(c, t, 34.28, .25, .2, '255,200,190');
  END(c, t, {n: 8, col: '190,230,255'});
};

// 35.81–38.68 "And rabbits? Scientists couldn't find a single one." a night survey on a marsh road: a ghost rabbit with "?",
// the spotlight sweeps empty grass, and a big 0
function nightMarsh(c, t, HZ){ c.fillStyle = lg(c, 0, -400, 0, HZ, [[0, '#050B1C'], [.7, '#14284A'], [1, '#2E4C6A']]); c.fillRect(-800, -800, W + 1600, HZ + 800); stars(c, t, 120, 4);
  const r = rng(13); c.fillStyle = '#0C1820'; for (let i = 0; i < 9; i++){ const x = -300 + r()*(W + 600), w = 120 + r()*260; for (let k = 0; k < 7; k++){ c.beginPath(); c.arc(x + (k - 3)*w*.15, HZ - 10 - Math.sin(k/6*Math.PI)*w*.22, w*.16, 0, TAU); c.fill(); } }
  c.fillStyle = lg(c, 0, HZ, 0, H + 600, [[0, '#1A2A26'], [1, '#0C1612']]); c.fillRect(-800, HZ, W + 1600, H + 1200); }
function litGrass(c, t, HZ, seed){ const r = rng(seed); for (let i = 0; i < 260; i++){ const d = Math.pow(r(), .7), y = HZ + 10 + d*1100, x = -300 + r()*(W + 600); blades(c, x, y, .25 + d*1.6, i*5 + 1, t, ['#C9C48A', '#9AA05A', '#6C7A3E']); } }
S.pRabbit = (c, t) => {
  const HZ = 760, sw = seg(t, 36.7, 37.62), bx = 600 + 30*Math.sin(t*2) + 400*Math.sin(easeInOut(sw)*TAU*.75), by = 1180 + 40*Math.sin(sw*7), BR = 210;
  c.save(); cam(c, t, [[35.81, 540, 1000, 1.25], [36.05, 540, 1000, 1.0, 'o'], [37.6, 540, 1000, 1.03, 'l'], [37.76, 540, 900, 1.6, 'b'], [38.68, 540, 900, 1.66, 'l']]);
  nightMarsh(c, t, HZ);
  { const mg = c.createRadialGradient(850, 330, 10, 850, 330, 260); mg.addColorStop(0, 'rgba(220,232,255,.5)'); mg.addColorStop(1, 'rgba(220,232,255,0)'); c.fillStyle = mg; c.fillRect(590, 70, 520, 520); c.fillStyle = '#EEF2FA'; c.beginPath(); c.arc(850, 330, 46, 0, TAU); c.fill(); c.fillStyle = 'rgba(180,190,210,.5)'; c.beginPath(); c.arc(838, 320, 9, 0, TAU); c.arc(866, 344, 6, 0, TAU); c.fill(); }
  c.fillStyle = '#202426'; c.beginPath(); c.moveTo(510, HZ); c.lineTo(570, HZ); c.lineTo(900, H + 300); c.lineTo(180, H + 300); c.closePath(); c.fill();
  c.strokeStyle = '#D8B840'; c.lineWidth = 6; c.setLineDash([40, 50]); c.lineDashOffset = t*400; c.beginPath(); c.moveTo(540, HZ); c.lineTo(540, H + 300); c.stroke(); c.setLineDash([]);
  for (const sd of [-1, 1]){ const g = c.createRadialGradient(540 + sd*240, H + 200, 20, 540 + sd*60, 1100, 900); g.addColorStop(0, 'rgba(255,246,210,.35)'); g.addColorStop(1, 'rgba(255,246,210,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(540 + sd*320, H + 300); c.lineTo(540 + sd*20, HZ + 40); c.lineTo(540 + sd*200, HZ + 40); c.closePath(); c.fill(); }
  // the spotlight: inside it the grass is lit
  c.save(); c.beginPath(); c.ellipse(bx, by, BR*1.25, BR*.8, 0, 0, TAU); c.clip(); c.fillStyle = '#4E6A40'; c.fillRect(bx - 400, by - 300, 800, 600); litGrass(c, t, HZ, 8);
  const gr = c.createRadialGradient(bx, by, 10, bx, by, BR*1.25); gr.addColorStop(0, 'rgba(255,250,220,.35)'); gr.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = gr; c.fillRect(bx - 400, by - 300, 800, 600); c.restore();
  c.fillStyle = 'rgba(255,250,220,.06)'; c.beginPath(); c.moveTo(560, H + 300); c.lineTo(bx - BR*.9, by); c.lineTo(bx + BR*.9, by); c.closePath(); c.fill();
  const ga = tin(t, 35.98, .25)*(1 - seg(t, 36.6, 36.9)); if (ga > 0){ c.save(); c.translate(bx - 20, by + 90); c.scale(1.15, 1.15); c.globalAlpha = ga*(.75 + .25*Math.sin(t*8)); c.shadowColor = 'rgba(255,205,90,1)'; c.shadowBlur = 30; c.fillStyle = 'rgba(255,205,90,.35)'; rabbitShape(c); c.fill();
    c.setLineDash([10, 9]); c.strokeStyle = 'rgba(255,220,120,.95)'; c.lineWidth = 4; rabbitShape(c); c.stroke(); c.restore(); }
  c.restore();
  c.fillStyle = lg(c, 0, 1700, 0, H, [[0, '#1A1E22'], [1, '#08090A']]); c.beginPath(); c.moveTo(-20, H); c.lineTo(-20, 1780); c.quadraticCurveTo(540, 1660, 1100, 1780); c.lineTo(1100, H); c.closePath(); c.fill(); c.strokeStyle = 'rgba(200,220,255,.25)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, 1780); c.quadraticCurveTo(540, 1660, 1100, 1780); c.stroke();
  if (ga > 0) num(c, '?', 540, 470, 260, 'gold', ga, {rot: Math.sin(t*2)*.1});
  num(c, '0', 540, 470, 380, 'gold', tin(t, 37.71, .22));
  speed(c, 540, 900, .6*bump(t, 37.71, .35), 33); flash(c, t, 37.73, .3, .22);
  END(c, t, {n: 10, col: '200,220,255'});
};

// 38.68–40.37 "So humans got creative." Mauricio has an idea: a lightbulb pops over his pointing hand
function bulb(c, x, y, s, on, t){ c.save(); c.translate(x, y); c.scale(s, s);
  if (on > 0){ const g = c.createRadialGradient(0, 0, 10, 0, 0, 300); g.addColorStop(0, `rgba(255,236,150,${.7*on})`); g.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = g; c.fillRect(-300, -300, 600, 600);
    c.strokeStyle = `rgba(255,220,120,${on})`; c.lineWidth = 10; c.lineCap = 'round'; for (let k = 0; k < 8; k++){ const a = -Math.PI/2 + (k - 3.5)*.36, r0 = 120 + 10*Math.sin(t*12 + k); c.beginPath(); c.moveTo(Math.cos(a)*r0, Math.sin(a)*r0); c.lineTo(Math.cos(a)*(r0 + 50*on), Math.sin(a)*(r0 + 50*on)); c.stroke(); } }
  const gg = c.createRadialGradient(-20, -30, 6, 0, -10, 90); gg.addColorStop(0, on > 0 ? '#FFFBE0' : '#E8EEF2'); gg.addColorStop(1, on > 0 ? '#FFC845' : '#9AA8B2'); c.fillStyle = gg;
  c.beginPath(); c.arc(0, -10, 80, Math.PI*.8, Math.PI*.2); c.quadraticCurveTo(46, 50, 36, 80); c.lineTo(-36, 80); c.quadraticCurveTo(-46, 50, -62, 37); c.closePath(); c.fill(); c.strokeStyle = 'rgba(23,18,15,.9)'; c.lineWidth = 7; c.stroke();
  c.fillStyle = '#8A949C'; c.beginPath(); c.roundRect(-38, 80, 76, 48, 10); c.fill(); c.stroke(); c.strokeStyle = 'rgba(40,46,52,.6)'; c.lineWidth = 5; for (const yy of [96, 112]){ c.beginPath(); c.moveTo(-36, yy); c.lineTo(36, yy); c.stroke(); }
  c.strokeStyle = on > 0 ? '#FF9A20' : '#7A6A50'; c.lineWidth = 5; c.beginPath(); c.moveTo(-16, 78); c.lineTo(-12, 10); c.quadraticCurveTo(0, -10, 12, 10); c.lineTo(16, 78); c.stroke();
  c.restore(); }
S.pCreative = (c, t, lt, k, s, X, mp) => {
  bokehBg(c, t, '#2C5A4A', '#10261E', 11);
  c.save(); cam(c, t, [[38.68, 540, 960, 1.12], [38.9, 540, 960, 1.0, 'o'], [39.45, 540, 960, 1.02, 'l'], [39.6, 600, 820, 1.18, 'b'], [40.37, 600, 820, 1.2, 'l']]);
  c.fillStyle = 'rgba(255,240,200,.08)'; c.beginPath(); c.arc(540, 960, 520, 0, TAU); c.fill();
  mauIn(c, 500, 960, 1.45, MP(mp, t));
  const bu = tin(t, 39.3, .25); if (bu > 0) bulb(c, 820, 520, .95*backOut(bu), seg(t, 39.5, 39.6), t);
  c.restore();
  sparkles(c, 820, 520, t, 39.52, 16, 300, 5); flash(c, t, 39.52, .3, .22, '255,240,190');
  END(c, t, {n: 14});
};

// 40.37–41.93 "Hunters get paid by the foot." the snake stretched on the dock beside a tape; a gold mark runs the tape, a coin pops at each foot,
// the pay counts up from $50 to $325 (fifty up to four feet, plus twenty-five for each foot after)
function dock(c){ c.fillStyle = '#7A5634'; c.fillRect(-600, -600, W + 1200, H + 1200); const r = rng(17);
  for (let x = -600; x < W + 600; x += 120){ const g = c.createLinearGradient(x, 0, x + 120, 0); g.addColorStop(0, '#8E6640'); g.addColorStop(.5, '#A87C50'); g.addColorStop(1, '#7E5A36'); c.fillStyle = g; c.fillRect(x + 3, -600, 114, H + 1200);
    c.strokeStyle = 'rgba(60,36,16,.35)'; c.lineWidth = 2; for (let k = 0; k < 5; k++){ const xx = x + 14 + r()*90; c.beginPath(); c.moveTo(xx, -600); c.bezierCurveTo(xx + 10, 400, xx - 10, 1200, xx + 6, H + 600); c.stroke(); }
    c.fillStyle = 'rgba(30,18,8,.6)'; c.fillRect(x, -600, 4, H + 1200); for (let y = -500; y < H + 600; y += 640){ c.fillStyle = '#3A3A3C'; c.beginPath(); c.arc(x + 20, y, 6, 0, TAU); c.arc(x + 100, y, 6, 0, TAU); c.fill(); } }
  c.globalAlpha = .2; c.fillStyle = texPat(c); c.fillRect(-600, -600, W + 1200, H + 1200); c.globalAlpha = 1; }
function coin(c, x, y, s, a){ if (a <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= clamp(a);
  const g = c.createRadialGradient(-10, -12, 4, 0, 0, 40); g.addColorStop(0, '#FFF3B8'); g.addColorStop(.5, '#F2B83A'); g.addColorStop(1, '#A8701E'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(120,70,10,.8)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.stroke(); c.restore(); }
const FT0 = 1640, FTPX = 92;     // tail end of the tape and px per foot (15 ft = 1380 px)
S.pFoot = (c, t) => {
  const run = seg(t, 40.45, 41.28), ft = 15*run, my = FT0 - ft*FTPX, pay = ft < 5 ? 50 : 50 + 25*Math.min(11, Math.floor(ft - 4));
  const K = [[40.37, 540, 1500, 1.5], [40.55, 540, 1460, 1.4, 'o'], [41.25, 540, 500, 1.4, 'l'], [41.42, 540, 980, .98, 'o'], [41.93, 540, 980, 1.0, 'l']];
  c.save(); cam(c, t, K);
  dock(c);
  c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(676, FT0 - 15*FTPX - 46, 104, 15*FTPX + 92); c.fillStyle = lg(c, 670, 0, 770, 0, [[0, '#F7D84A'], [1, '#E2B82A']]); c.fillRect(670, FT0 - 15*FTPX - 40, 100, 15*FTPX + 80);
  c.fillStyle = '#1A1408'; c.font = '800 34px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let k = 0; k <= 15; k++){ const y = FT0 - k*FTPX; c.fillRect(670, y - 2, 40, 4); if (k) c.fillText(String(k), 740, y); for (let q = 1; q < 4 && k < 15; q++) c.fillRect(670, y - q*FTPX/4 - 1, 18, 2); } c.restore();
  python(c, {pts: [[540, FT0 - 15*FTPX + 30], [560, FT0 - 11*FTPX], [530, FT0 - 7*FTPX], [556, FT0 - 3*FTPX], [544, FT0]], R: 40, n: 120, t, seed: 41, tail: .55, head: {s: .78, tongue: Math.max(0, Math.sin(t*3.6))}});
  if (run > 0){ c.save(); c.strokeStyle = 'rgba(255,205,90,.95)'; c.lineWidth = 10; c.shadowColor = 'rgba(255,205,90,.9)'; c.shadowBlur = 18; c.beginPath(); c.moveTo(660, my); c.lineTo(790, my); c.stroke(); c.restore(); }
  for (let k = 5; k <= 15; k++){ const tk = 40.45 + (k/15)*.83, u = (t - tk)/.5; if (u < 0) continue; const y = FT0 - k*FTPX; coin(c, 850 + 30*u, y - 70*easeOut(clamp(u)), .9, 1 - seg(u, .7, 1)); }
  c.restore();
  num(c, '$' + Math.round(pay), 270, 640, 190, 'gold', tin(t, 40.5, .2), {rot: -.04});
  speed(c, 540, 900, .5*bump(t, 41.3, .35), 35); flash(c, t, 41.3, .3, .22);
  END(c, t);
};

// 41.93–45.54 "Scientists turn male pythons into spies that lead them to females." X-ray of a male: a radio tag inside;
// on "spies" it pings; then from the air his signal leads to a big coiled female, gold ring on "females"
function tag(g, x, y, ang, s, t){ g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.save(); g.shadowColor = 'rgba(120,255,200,.95)'; g.shadowBlur = 24; g.fillStyle = lg(g, -60, -18, 60, 18, [[0, '#9CF2D0'], [.5, '#E8FFF6'], [1, '#6ED8B0']]); g.beginPath(); g.roundRect(-60, -18, 120, 36, 18); g.fill(); g.restore();
  g.fillStyle = 'rgba(10,40,30,.6)'; g.fillRect(-30, -10, 22, 20); g.fillRect(4, -10, 30, 20);
  g.strokeStyle = 'rgba(160,255,220,.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 0); for (let i = 0; i <= 40; i++){ const xx = 60 + i*9; g.lineTo(xx, Math.sin(i*.5 + t*4)*6); } g.stroke(); g.restore(); }
function radio(c, x, y, t, t0, n = 3, R = 320, col = '120,255,200'){ for (let k = 0; k < n; k++){ const u = (t - t0 - k*.18)/.9; if (u < 0 || u > 1) continue; c.save(); c.strokeStyle = `rgba(${col},${.9*(1 - u)})`; c.lineWidth = 8*(1 - u) + 2; c.shadowColor = `rgba(${col},.9)`; c.shadowBlur = 14;
  for (const a0 of [-.6, Math.PI - .6]){ c.beginPath(); c.arc(x, y, 40 + R*u, a0, a0 + 1.2); c.stroke(); } c.restore(); } }
const SPTS = [[760, 700], [640, 860], [560, 1060], [600, 1270], [480, 1460], [300, 1560], [140, 1720]];
let SGEO = null; const sGeo = () => SGEO || (SGEO = pyGeo({pts: SPTS, R: 40, n: 120, tail: .62}));
S.pSpy = (c, t) => {
  if (t < 43.95){ const {G, tot} = sGeo(), p = at(G, tot*.3), lu = seg(t, 42.05, 42.3), ang = Math.atan2(p.ty, p.tx);
    c.save(); cam(c, t, [[41.93, 540, 1100, .95], [42.1, 540, 1100, .9, 'o'], [42.2, p.x, p.y, 2.1, 'b'], [43.4, p.x, p.y, 2.2, 'l'], [43.62, p.x, p.y, 1.8, 'b'], [43.95, p.x, p.y, 1.85, 'l']]);
    groundTop(c, 83);
    python(c, {geo: sGeo(), t, seed: 18, head: {s: .78, tongue: Math.max(0, Math.sin(t*3))}});
    if (lu > 0) lens(c, p.x, p.y, 150*backOut(lu), g => { pyX(g, sGeo(), {ribA: .2}, 1); tag(g, p.x, p.y, ang, .7, t); }, {rim: 'rgba(120,255,200,.95)'});
    radio(c, p.x, p.y, t, 43.5, 3, 360);
    c.restore();
    speed(c, 540, 960, .55*bump(t, 42.15, .35) + .4*bump(t, 43.55, .3), 37); flash(c, t, 43.55, .25, .2, '200,255,230');
  } else {
    const FX0 = 730, FY0 = 640, mx = lerp(330, 640, easeInOut(seg(t, 44.0, 44.7))), my = lerp(1400, 780, easeInOut(seg(t, 44.0, 44.7)));
    c.save(); cam(c, t, [[43.95, 520, 1060, .95], [44.6, 560, 960, 1.0, 'l'], [44.8, FX0 - 40, FY0 + 60, 1.7, 'b'], [45.54, FX0 - 40, FY0 + 60, 1.78, 'l']]);
    aerial(c, t);
    c.save(); c.strokeStyle = 'rgba(120,255,200,.95)'; c.lineWidth = 6; c.setLineDash([3, 16]); c.lineCap = 'round'; c.beginPath(); c.moveTo(330, 1400); c.quadraticCurveTo(300, 1000, mx, my); c.stroke(); c.restore();
    python(c, {pts: coilPts(FX0, FY0, 30), R: 30, n: 160, seed: 5, t, tail: .7, head: {s: .6, tongue: Math.max(0, Math.sin(t*3))}});
    miniPy(c, mx, my, -1.1, 190, t, 3);
    radio(c, mx, my, t, 44.0, 3, 220); radio(c, mx, my, t, 44.6, 3, 220);
    ringAt(c, FX0, FY0, t, 44.72, 300); if (t > 44.72){ c.save(); c.strokeStyle = 'rgba(255,205,90,.95)'; c.lineWidth = 8; c.shadowColor = 'rgba(255,205,90,.9)'; c.shadowBlur = 16; c.beginPath(); c.arc(FX0, FY0, 230*backOut(clamp((t - 44.72)/.3)), 0, TAU); c.stroke(); c.restore(); }
    c.restore();
    speed(c, 540, 900, .4*bump(t, 43.95, .3) + .5*bump(t, 44.74, .3), 39); flash(c, t, 44.74, .25, .2);
  }
  END(c, t);
};

// 45.54–48.39 "And now, they're testing robot rabbits as bait." a pen in the marsh with a rabbit, a camera on a pole; on "robot" the X-ray shows
// a motor, gears, a battery and a little heater inside it; on "bait" a python slides in toward the pen and the camera flashes
function gear(c, x, y, R, n, a, col){ c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); for (let i = 0; i < n*2; i++){ const r = i % 2 ? R : R*1.25, aa = i/(n*2)*TAU; c.lineTo(Math.cos(aa)*r, Math.sin(aa)*r); } c.closePath(); c.fill();
  c.fillStyle = '#0B2438'; c.beginPath(); c.arc(0, 0, R*.35, 0, TAU); c.fill(); c.restore(); }
function robotGuts(g, x, y, s, t, heat){ g.save(); g.translate(x, y); g.scale(-s, s);
  g.save(); g.globalAlpha = .5; g.fillStyle = 'rgba(160,220,255,.25)'; rabbitShape(g); g.fill(); g.strokeStyle = 'rgba(160,220,255,.8)'; g.lineWidth = 4; rabbitShape(g); g.stroke(); g.restore();
  g.shadowColor = 'rgba(150,215,255,.9)'; g.shadowBlur = 14;
  gear(g, -40, -64, 26, 10, t*3, 'rgba(200,236,255,.95)'); gear(g, 4, -86, 16, 8, -t*4.6, 'rgba(200,236,255,.9)'); gear(g, 60, -104, 13, 7, t*5, 'rgba(200,236,255,.85)');
  g.fillStyle = 'rgba(170,230,140,.95)'; g.beginPath(); g.roundRect(-92, -86, 34, 54, 6); g.fill(); g.fillStyle = 'rgba(40,80,30,.9)'; g.fillRect(-84, -80, 18, 10);
  g.strokeStyle = `rgba(255,${Math.round(120 - 40*heat)},70,${.6 + .4*heat})`; g.shadowColor = 'rgba(255,90,60,.95)'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 8; i++){ const xx = -20 + i*10; g.lineTo(xx, -32 + (i % 2 ? -10 : 10)); } g.stroke();
  g.strokeStyle = 'rgba(200,236,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-58, -60); g.lineTo(-40, -64); g.moveTo(-58, -40); g.quadraticCurveTo(-30, -20, -20, -32); g.stroke();
  g.restore(); }
function pen(c, x0, y0, w, h, front){ c.save(); c.strokeStyle = 'rgba(200,206,210,.55)'; c.lineWidth = 2; const dy = 70;
  if (!front){ for (let i = 0; i <= w; i += 22){ c.beginPath(); c.moveTo(x0 + i + 40, y0 - dy); c.lineTo(x0 + i + 40, y0 + h - dy); c.stroke(); } }
  else { for (let i = 0; i <= w; i += 22){ c.beginPath(); c.moveTo(x0 + i, y0); c.lineTo(x0 + i, y0 + h); c.stroke(); } for (let j = 0; j <= h; j += 22){ c.beginPath(); c.moveTo(x0, y0 + j); c.lineTo(x0 + w, y0 + j); c.stroke(); }
    c.strokeStyle = '#6E7478'; c.lineWidth = 6; c.strokeRect(x0, y0, w, h); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + 40, y0 - dy); c.lineTo(x0 + w + 40, y0 - dy); c.lineTo(x0 + w, y0); c.moveTo(x0 + w + 40, y0 - dy); c.lineTo(x0 + w + 40, y0 + h - dy); c.lineTo(x0 + w, y0 + h); c.stroke(); }
  c.restore(); }
S.pRobot = (c, t) => {
  const HZ = 640, RX = 640, RY = 1210, lu = seg(t, 46.5, 46.75), look = t > 47.0 ? Math.sin((t - 47)*9)*.12 : 0, ap = seg(t, 47.3, 48.3);
  c.save(); cam(c, t, [[45.54, 600, 1040, 1.15], [45.75, 600, 1040, 1.0, 'o'], [46.5, 620, 1060, 1.03, 'l'], [46.66, RX, RY - 90, 2.05, 'b'], [47.4, RX, RY - 90, 2.1, 'l'], [47.72, 560, 1080, 1.05, 'o'], [48.39, 560, 1080, 1.08, 'l']]);
  layer(c, g => { sky(g, HZ, {t, sy: 160}); glades(g, HZ, t, {seed: 51, depth: 800, tufts: 100}); }, {blur: 4, name: 'robg'});
  const r = rng(2); for (let i = 0; i < 26; i++){ const x = -100 + r()*(W + 200), y = 1000 + r()*700; if (x > 440 && x < 900 && y < 1330) continue; blades(c, x, y, 1 + (y - 1000)/450, i*11 + 4, t, GRC); }
  // camera pole with a solar panel and a red light
  c.fillStyle = '#4A4E52'; c.fillRect(950, 620, 12, 640); c.fillStyle = '#2A3E5A'; c.save(); c.translate(956, 640); c.rotate(-.25); c.fillRect(-70, -40, 140, 70); c.strokeStyle = 'rgba(180,210,255,.5)'; c.lineWidth = 2; for (let i = -70; i < 70; i += 35){ c.beginPath(); c.moveTo(i, -40); c.lineTo(i, 30); c.stroke(); } c.restore();
  c.fillStyle = '#2A2C2E'; c.beginPath(); c.roundRect(890, 720, 90, 60, 10); c.fill(); c.fillStyle = '#0E1012'; c.beginPath(); c.arc(900, 750, 20, 0, TAU); c.fill(); c.fillStyle = 'rgba(120,160,200,.6)'; c.beginPath(); c.arc(896, 746, 7, 0, TAU); c.fill();
  const led = Math.sin(t*8) > 0 ? 1 : .2; c.fillStyle = `rgba(255,50,40,${led})`; c.shadowColor = 'rgba(255,60,40,1)'; c.shadowBlur = 20*led; c.beginPath(); c.arc(966, 734, 7, 0, TAU); c.fill(); c.shadowBlur = 0;
  pen(c, 440, 1090, 400, 170, false);
  c.save(); c.translate(RX, RY); c.rotate(look); rabbit(c, {x: 0, y: 0, s: 1.1, t, flip: true}); c.restore();
  pen(c, 440, 1090, 400, 170, true);
  if (lu > 0) lens(c, RX - 10, RY - 80, 150*backOut(lu)*(1 - seg(t, 47.5, 47.72)), g => robotGuts(g, RX, RY, 1.1, t, bump(t, 47.06, .6)), {rim: 'rgba(150,215,255,.95)'});
  if (ap > 0){ const P = follow([[-500, 1420], [-200, 1400], [100, 1430], [300, 1380], [420, 1300]], 300 + 560*easeOut(ap), 640, 12); python(c, {pts: P, R: 30, n: 100, t, seed: 44, tail: .6, head: {s: .58, tongue: Math.max(0, Math.sin(t*4))}}); }
  c.restore();
  flash(c, t, 47.74, .5, .3, '255,255,255');
  speed(c, 540, 900, .55*bump(t, 46.62, .35), 41);
  END(c, t);
};

// 48.39–51.40 "Over twenty-three thousand caught, and it's still not enough." from the air: the count rolls to 23,000+ while snakes are taken out,
// then on "still not enough" more pop up everywhere
S.pCount = (c, t) => {
  c.save(); cam(c, t, [[48.39, 540, 960, 1.4], [48.62, 540, 960, 1.0, 'b'], [50.1, 540, 960, 1.05, 'l'], [50.7, 540, 960, .8, 'o'], [51.4, 540, 960, .78, 'l']]);
  aerial(c, t);
  crowd(c, t, 47.0, 47.2, {only: (p, i) => i % 2 === 0, a: (p, i, tt) => 1 - seg(tt, 48.65 + (i % 37)/37*1.0, 48.75 + (i % 37)/37*1.0)});
  CROWD.forEach((p, i) => { if (i % 2) return; const tr = 48.65 + (i % 37)/37*1.0; ringAt(c, p.x, p.y, t, tr, 90, '255,205,90', .4); });
  crowd(c, t, 50.2, 50.9, {only: (p, i) => i % 2 === 1});
  crowd(c, t, 50.4, 51.1, {only: (p, i) => i % 2 === 0, sc: () => .8});
  c.restore();
  const cu = seg(t, 48.6, 49.6), v = Math.round(23000*easeOut(cu)); num(c, v.toLocaleString('en-US') + (t > 49.6 ? '+' : ''), 540, 360, 210, t > 50.6 ? 'red' : 'gold', tin(t, 48.6, .2));
  speed(c, 540, 960, .55*bump(t, 48.62, .3) + .6*bump(t, 50.69, .35), 43); flash(c, t, 50.69, .25, .2, '255,210,200');
  END(c, t, {n: 10});
};

// 51.40–52.95 "Would you hunt one, knowing it can swallow a deer whole?" dusk in the marsh, Mauricio with a flashlight; the beam finds two eyes in the grass
function torchProp(c){ c.save(); c.translate(150, 300); c.rotate(-.55); c.fillStyle = lg(c, 0, -22, 0, 22, [[0, '#5A5E66'], [.5, '#C8CCD4'], [1, '#3A3E46']]); c.beginPath(); c.roundRect(-30, -20, 150, 40, 10); c.fill();
  c.fillStyle = '#2A2C30'; c.beginPath(); c.moveTo(120, -30); c.lineTo(170, -40); c.lineTo(170, 40); c.lineTo(120, 30); c.closePath(); c.fill(); c.fillStyle = '#FFF6D0'; c.beginPath(); c.ellipse(170, 0, 10, 38, 0, 0, TAU); c.fill();
  c.strokeStyle = '#17120F'; c.lineWidth = 6; c.beginPath(); c.roundRect(-30, -20, 150, 40, 10); c.stroke(); c.restore(); }
S.pAsk = (c, t, lt, k, s, X, mp) => {
  const HZ = 760, MXs = 300, MYs = 1120, sc = 1.15, ex = 820, ey = 1120, eyes = seg(t, 51.85, 52.1);
  c.save(); cam(c, t, [[51.4, 560, 1000, 1.2], [51.6, 560, 1000, 1.0, 'o'], [52.4, 560, 1000, 1.03, 'l'], [52.75, 640, 1060, 1.22, 'b'], [52.95, 640, 1060, 1.25, 'l']]);
  c.fillStyle = lg(c, 0, -400, 0, HZ, [[0, '#1C2A4E'], [.6, '#6A4A6E'], [1, '#E8946A']]); c.fillRect(-600, -600, W + 1200, HZ + 600);
  const sg = c.createRadialGradient(300, HZ, 10, 300, HZ, 600); sg.addColorStop(0, 'rgba(255,190,120,.8)'); sg.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = sg; c.fillRect(-600, HZ - 600, 1800, 600);
  const r = rng(29); c.fillStyle = '#1E2420'; for (let i = 0; i < 9; i++){ const x = -300 + r()*(W + 600), w = 120 + r()*260; for (let q = 0; q < 7; q++){ c.beginPath(); c.arc(x + (q - 3)*w*.15, HZ - 8 - Math.sin(q/6*Math.PI)*w*.22, w*.16, 0, TAU); c.fill(); } }
  c.fillStyle = lg(c, 0, HZ, 0, H + 400, [[0, '#3E4A30'], [1, '#141C12']]); c.fillRect(-600, HZ, W + 1200, H + 800);
  const r2 = rng(30); for (let i = 0; i < 70; i++){ const d = Math.pow(r2(), .8), y = HZ + 10 + d*1000, x = -200 + r2()*(W + 400); blades(c, x, y, .3 + d*1.5, i*3 + 7, t, ['#4A5636', '#38422A', '#2A321E']); }
  // the beam from the torch to the eyes, and the grass it lights
  const lx = MXs + (150 + 170*Math.cos(-.55))*sc, ly = MYs + (300 + 170*Math.sin(-.55))*sc, aim = Math.atan2(ey - ly, ex - lx);
  c.save(); c.globalCompositeOperation = 'lighter'; const bg = c.createRadialGradient(lx, ly, 10, lx, ly, 700); bg.addColorStop(0, 'rgba(255,246,200,.5)'); bg.addColorStop(1, 'rgba(255,246,200,0)'); c.fillStyle = bg;
  c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(aim - .2)*900, ly + Math.sin(aim - .2)*900); c.lineTo(lx + Math.cos(aim + .2)*900, ly + Math.sin(aim + .2)*900); c.closePath(); c.fill(); c.restore();
  c.save(); c.beginPath(); c.ellipse(ex, ey + 20, 190, 110, 0, 0, TAU); c.clip(); const r3 = rng(31); for (let i = 0; i < 26; i++){ blades(c, ex - 200 + r3()*400, ey - 30 + r3()*170, 1.3, i*5 + 3, t, ['#C9C48A', '#9AA05A', '#6C7A3E']); } c.restore();
  if (eyes > 0){ c.save(); c.globalAlpha = eyes; c.fillStyle = '#2A2016'; c.beginPath(); c.ellipse(ex, ey + 10, 70, 36, 0, 0, TAU); c.fill();
    for (const sd of [-1, 1]){ const gx = ex + sd*40, gy = ey - 4, gg = c.createRadialGradient(gx, gy, 1, gx, gy, 30); gg.addColorStop(0, 'rgba(255,240,170,1)'); gg.addColorStop(.3, 'rgba(255,190,60,.9)'); gg.addColorStop(1, 'rgba(255,190,60,0)'); c.fillStyle = gg; c.fillRect(gx - 30, gy - 30, 60, 60);
      c.fillStyle = '#100A04'; c.beginPath(); c.ellipse(gx, gy, 2.5, 9, 0, 0, TAU); c.fill(); } c.restore(); }
  mauIn(c, MXs, MYs, sc, MP(mp, t), {prop: torchProp});
  c.restore();
  num(c, '?', 760, 420, 260, 'gold', tin(t, 51.6, .25), {rot: Math.sin(t*2)*.1});
  speed(c, 640, 1000, .45*bump(t, 51.4, .3) + .4*bump(t, 52.75, .3), 45);
  END(c, t, {n: 16, col: '255,220,170'});
};

// ===================================================================== v2 (feedback): the hook shows the deer going down whole, in daylight, no X-ray;
// 9–27 s are low-key: a warm key light, rim light, fog, rays and big projected shadows; the python is huge and menacing
// ------------------------------------------------------------ light and shadow
// the silhouette of draw() (drawn with the same transform), filled dark, then projected in screen pixels:
// scaled by sx/sy and skewed by kx about anchor, moved by dx/dy, blurred; o.clip(c) limits it (scene coordinates)
function shadowOf(c, draw, o = {}){ const nm = o.name || 'shd', g = off(nm); g.setTransform(c.getTransform()); draw(g);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = o.col || 'rgb(10,8,5)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  c.save(); if (o.clip){ c.beginPath(); o.clip(c); c.clip(); }
  c.setTransform(1, 0, 0, 1, 0, 0); if (o.blur) c.filter = `blur(${o.blur}px)`; c.globalAlpha *= o.a ?? .5;
  const [ax, ay] = o.anchor || [W/2, H/2]; c.translate(ax + (o.dx || 0), ay + (o.dy || 0)); c.transform(o.sx ?? 1, 0, o.kx ?? 0, o.sy ?? 1, 0, 0); c.translate(-ax, -ay);
  c.drawImage(pool[nm], 0, 0); c.restore(); }
// rim light: the shape minus itself moved away from the light leaves a lit crescent on the edge that faces the light
function rimLit(c, path, dx, dy, col, o = {}){ const g = off('rim'); g.setTransform(c.getTransform()); path(g); g.fillStyle = col; g.fill();
  g.globalCompositeOperation = 'destination-out'; if (o.blur) g.filter = `blur(${o.blur}px)`; g.translate(dx, dy); path(g); g.fillStyle = '#000'; g.fill();
  if (o.cut){ g.filter = 'none'; g.setTransform(c.getTransform()); o.cut(g); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = o.op || 'source-over'; c.globalAlpha *= o.a ?? 1; if (o.soft) c.filter = `blur(${o.soft}px)`; c.drawImage(pool.rim, 0, 0); c.restore(); }
// low-key grade: multiply the whole frame by a warm pool of light at (x, y) that falls off into a cold dark
function lowKey(c, x, y, R, o = {}){ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply';
  const g = c.createRadialGradient(x, y, R*.04, x, y, R); g.addColorStop(0, o.c0 || 'rgb(255,238,212)'); g.addColorStop(o.m ?? .42, o.c1 || 'rgb(200,150,112)'); g.addColorStop(1, o.c2 || 'rgb(26,32,48)');
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
function rays(c, x, y, a0, a1, n, len, t, o = {}){ const r = rng(o.seed || 3), col = o.col || '255,214,150', A = o.a ?? .12; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const an = lerp(a0, a1, (i + r())/n) + Math.sin(t*.5 + i*1.7)*.012, w = .008 + r()*.028, L = len*(.6 + r()*.4), k = A*(.4 + r()*.8)*(.75 + .25*Math.sin(t*1.3 + i));
    const g = c.createLinearGradient(x, y, x + Math.cos(an)*L, y + Math.sin(an)*L); g.addColorStop(0, `rgba(${col},${k})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an - w)*L, y + Math.sin(an - w)*L); c.lineTo(x + Math.cos(an + w)*L, y + Math.sin(an + w)*L); c.closePath(); c.fill(); } c.restore(); }
function fog(c, t, y, h, o = {}){ const r = rng(o.seed || 4), n = o.n || 10, col = o.col || '150,170,190', A = o.a ?? .2; c.save(); if (o.op) c.globalCompositeOperation = o.op;
  for (let i = 0; i < n; i++){ const w = 320 + r()*520, sp = 10 + r()*22, x = ((r()*1900 + t*sp) % 1900) - 410, yy = y + (r() - .5)*h, hh = 50 + r()*110, k = A*(.5 + .5*r());
    c.save(); c.translate(x, yy); c.scale(1, hh/w); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(${col},${k})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore(); }
  c.restore(); }
function reeds(c, y0, t, o = {}){ const r = rng(o.seed || 31), n = o.n || 50, Hh = o.h || 700, Wd = o.w || 7; c.save(); c.lineCap = 'round'; c.strokeStyle = c.fillStyle = o.col || '#10140F';
  for (let i = 0; i < n; i++){ const x = -120 + r()*(W + 240), L = Hh*(.45 + r()*.65), lean = (r() - .5)*90 + Math.sin(t*.9 + i)*10, w = Wd*(.5 + r()*.9), yb = y0 + r()*80, cat = r() > .55, lf = (r() - .5);
    c.lineWidth = w; c.beginPath(); c.moveTo(x, yb); c.quadraticCurveTo(x + lean*.25, yb - L*.55, x + lean, yb - L); c.stroke();
    if (cat){ c.save(); c.translate(x + lean*.93, yb - L*.92); c.rotate(Math.atan2(lean, L)*.6); c.beginPath(); c.ellipse(0, 0, w*1.4, w*5.5, 0, 0, TAU); c.fill(); c.restore(); }
    else { c.lineWidth = w*.7; c.beginPath(); c.moveTo(x + lean*.4, yb - L*.5); c.quadraticCurveTo(x + lean*.4 + 60*lf, yb - L*.7, x + lean*.4 + 130*lf, yb - L*.6); c.stroke(); } }
  c.restore(); }
// a python body with no thinner neck at its start (it joins a head drawn separately)
function geoN(o){ const geo = pyGeo(o); geo.G.forEach(p => { if (p.u < .05) p.r += geo.R*(.18 - .18*p.u/.05); }); return geo; }
// recurved teeth along a polyline: they point to one side (sgn 1: +normal) and hook back toward the polyline's start
function teethAlong(c, P, n, L, sgn, o = {}){ const sg = []; let tot = 0; for (let i = 1; i < P.length; i++){ const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); sg.push(l); tot += l; }
  const ptAt = d => { let i = 0; while (i < sg.length - 1 && d > sg[i]){ d -= sg[i]; i++; } const l = sg[i] || 1, f = clamp(d/l), a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), (b[0] - a[0])/l, (b[1] - a[1])/l]; };
  c.save(); for (let k = 0; k < n; k++){ const f = (k + .5)/n, [x, y, tx, ty] = ptAt(f*tot), nx = -ty*sgn, ny = tx*sgn, Lk = L*(o.taper ? lerp(.55, 1, f) : 1)*(.85 + .3*hsh(k, n, 3)), w = Lk*.42;
    c.beginPath(); c.moveTo(x - tx*w*.5, y - ty*w*.5); c.quadraticCurveTo(x + nx*Lk*.6 + tx*w*.15, y + ny*Lk*.6 + ty*w*.15, x + nx*Lk - tx*Lk*.42, y + ny*Lk - ty*Lk*.42);
    c.quadraticCurveTo(x + nx*Lk*.45 + tx*w*.7, y + ny*Lk*.45 + ty*w*.7, x + tx*w*.5, y + ty*w*.5); c.closePath();
    c.fillStyle = o.col || lg(c, x, y, x + nx*Lk, y + ny*Lk, [[0, '#D9CBB0'], [1, '#FFFBF0']]); c.fill(); if (o.edge !== false){ c.strokeStyle = o.edge || 'rgba(80,52,34,.5)'; c.lineWidth = Math.max(.8, Lk*.06); c.stroke(); } }
  c.restore(); }
const rotP = (p, h, a) => { const dx = p[0] - h[0], dy = p[1] - h[1], cs = Math.cos(a), sn = Math.sin(a); return [h[0] + dx*cs - dy*sn, h[1] + dx*sn + dy*cs]; };

// ------------------------------------------------------------ the python's eye, side on: amber, a slit pupil, the brow scale jutting over it (a frown)
function eyeSide(c, x, y, R, o = {}){ c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(24,13,5,.92)'; c.beginPath(); c.ellipse(-1, 1, R*1.3, R*1.17, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(-R*.2, R*.15, R*.06, 0, 0, R); g.addColorStop(0, '#FFE39A'); g.addColorStop(.45, '#E09A34'); g.addColorStop(.82, '#874512'); g.addColorStop(1, '#2E1604');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
  c.strokeStyle = 'rgba(110,54,12,.35)'; c.lineWidth = Math.max(1, R*.07); for (let i = 0; i < 20; i++){ const a = i/20*TAU + .1; c.beginPath(); c.moveTo(Math.cos(a)*R*.3, Math.sin(a)*R*.3); c.lineTo(Math.cos(a)*R*.96, Math.sin(a)*R*.96); c.stroke(); }
  c.fillStyle = '#040201'; c.beginPath(); c.ellipse((o.look || 0)*R*.22, 0, R*(.14 + .14*(o.dilate || 0)), R*.9, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, 0, -R, 0, R*.15, [[0, 'rgba(14,8,3,.95)'], [1, 'rgba(14,8,3,0)']]); c.fillRect(-R, -R, 2*R, R*1.15);
  c.restore();
  c.fillStyle = o.browCol || '#3A230E'; c.beginPath(); c.moveTo(-R*1.5, -R*1.12); c.lineTo(R*1.75, -R*1.12); c.lineTo(R*1.6, -R*.36); c.quadraticCurveTo(R*.3, -R*.6, -R*1.45, -R*1.0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,226,170,.42)'; c.lineWidth = Math.max(1.5, R*.09); c.beginPath(); c.moveTo(-R*1.3, -R*1.1); c.quadraticCurveTo(R*.3, -R*.74, R*1.5, -R*.52); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.ellipse(R*.42, -R*.1, R*.2, R*.12, -.4, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-R*.4, R*.5, R*.12, R*.07, -.4, 0, TAU); c.fill();
  if (o.glint > 0) spark(c, R*.42, -R*.1, R*2.6*o.glint, .9*clamp(o.glint));
  c.restore(); }

// ------------------------------------------------------------ the python's head in profile, snout toward +x, s = 1 is about 450 long, (0, 0) mid-head;
// the neck joins at x = -176 with a radius of about 44. o: ja (jaw drop, rad), up (snout lift), jawOff [dx, dy, rot] (the myth), t, tongue, glint,
// look, xr (X-ray), jawGlow, rimOnly (+ rim colour, rimD offset), flip, rot
const HSH = [-104, 22];
function hsUpper(c){ c.beginPath(); c.moveTo(-178, -44); c.bezierCurveTo(-100, -74, 36, -80, 142, -62); c.bezierCurveTo(206, -52, 250, -34, 268, -10);
  c.quadraticCurveTo(278, 6, 258, 15); c.bezierCurveTo(170, 21, 20, 26, -86, 25); c.quadraticCurveTo(-138, 25, -178, 36); c.closePath(); }
function hsLower(c){ c.beginPath(); c.moveTo(-170, 18); c.bezierCurveTo(-50, 22, 120, 22, 232, 17); c.quadraticCurveTo(252, 18, 250, 31);
  c.quadraticCurveTo(246, 45, 218, 47); c.bezierCurveTo(120, 55, -20, 64, -124, 62); c.quadraticCurveTo(-168, 58, -178, 42); c.closePath(); }
const HS_UL = [[-96, 25], [-30, 25.5], [40, 24], [110, 22], [170, 19.5], [222, 17], [250, 15]];
const HS_LL = [[-96, 21], [-30, 22], [40, 22], [110, 21], [170, 20], [222, 18], [246, 20]];
function hsUpperArt(c, o){ const t = o.t || 0;
  hsUpper(c); c.fillStyle = lg(c, 0, -80, 0, 26, [[0, '#5E3C1E'], [.3, '#9C7446'], [.62, '#C4A26C'], [.84, '#DCC696'], [1, '#EADCB4']]); c.fill();
  c.save(); hsUpper(c); c.clip();
  c.fillStyle = lg(c, 0, -84, 0, -30, [[0, '#1A0F07'], [1, '#4A2C14']]); c.beginPath(); c.moveTo(272, -14); c.bezierCurveTo(214, -30, 150, -46, 60, -50); c.bezierCurveTo(-20, -52, -110, -46, -190, -34); c.lineTo(-190, -100); c.lineTo(290, -100); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(236,212,156,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(272, -8); c.bezierCurveTo(214, -24, 150, -40, 60, -44); c.bezierCurveTo(-20, -46, -110, -40, -190, -28); c.stroke();
  c.save(); c.filter = 'blur(1.5px)'; c.fillStyle = '#43280F'; c.beginPath(); c.moveTo(252, -20); c.bezierCurveTo(190, -34, 130, -48, 92, -49); c.bezierCurveTo(40, -47, -40, -22, -190, -10);
  c.lineTo(-190, 24); c.bezierCurveTo(-90, 18, 10, -4, 92, -13); c.bezierCurveTo(140, -15, 200, -13, 252, -7); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(76, -16); c.lineTo(114, -16); c.lineTo(97, 22); c.closePath(); c.fill(); c.restore();
  c.save(); c.globalAlpha = .4; c.scale(.6, .6); c.fillStyle = scalePat(c); c.fillRect(-340, -160, 820, 300); c.restore();
  c.save(); c.globalAlpha = .18; c.fillStyle = texPat(c); c.fillRect(-200, -90, 500, 130); c.restore();
  c.strokeStyle = 'rgba(70,46,22,.5)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-70, 8); c.bezierCurveTo(40, 4, 160, -2, 252, -4); c.stroke();
  for (let i = 0; i < 12; i++){ const x = 246 - i*27; c.strokeStyle = 'rgba(70,46,22,.5)'; c.beginPath(); c.moveTo(x, -3 + i); c.lineTo(x - 3, 22); c.stroke();
    if (i < 5){ c.fillStyle = 'rgba(36,20,10,.85)'; c.beginPath(); c.ellipse(x - 14, 12 + i*.5, 4.5, 6.5, .2, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,240,210,.35)'; c.beginPath(); c.ellipse(x - 12.5, 10, 1.6, 2.4, .2, 0, TAU); c.fill(); }
    else if (i % 2){ c.fillStyle = 'rgba(90,60,30,.3)'; c.fillRect(x - 20, 0, 10, 20); } }
  c.strokeStyle = 'rgba(60,38,18,.35)'; c.lineWidth = 2; for (const [sx, sy, sr] of [[226, -30, 22], [190, -46, 26], [148, -58, 28]]){ c.beginPath(); c.arc(sx, sy, sr, Math.PI*.95, Math.PI*1.85); c.stroke(); }
  c.fillStyle = lg(c, 250, -90, -160, 40, [[0, 'rgba(255,238,206,.4)'], [.42, 'rgba(0,0,0,0)'], [1, 'rgba(14,8,3,.66)']]); c.fillRect(-200, -100, 500, 140);
  { const hg = c.createRadialGradient(95, -30, 14, 95, -30, 64); hg.addColorStop(0, 'rgba(10,5,2,.5)'); hg.addColorStop(1, 'rgba(10,5,2,0)'); c.fillStyle = hg; c.fillRect(20, -100, 150, 140); }
  c.save(); c.filter = 'blur(3px)'; c.strokeStyle = 'rgba(30,16,6,.35)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-170, 32); c.bezierCurveTo(-80, 24, 120, 22, 258, 15); c.stroke(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(4px)'; c.fillStyle = 'rgba(255,248,230,.26)'; c.beginPath(); c.ellipse(70, -70, 120, 6, -.04, 0, TAU); c.fill(); c.beginPath(); c.ellipse(226, -37, 30, 5, .45, 0, TAU); c.fill(); c.restore();
  c.restore();
  hsUpper(c); c.strokeStyle = 'rgba(20,12,6,.6)'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#1A0F07'; c.beginPath(); c.ellipse(240, -14, 7.5, 5.5, -.3, 0, TAU); c.fill(); c.strokeStyle = 'rgba(240,220,180,.45)'; c.lineWidth = 2; c.beginPath(); c.ellipse(240, -14, 10, 8, -.3, Math.PI*1.1, Math.PI*1.9); c.stroke();
  eyeSide(c, 95, -30, 19, {browCol: '#2A1809', ...o});
  if (o.tongue > 0) tongue(c, 264, 18, o.tongue, t, 1.15);
}
function hsLowerArt(c, o){ const jg = o.jawGlow || 0;
  hsLower(c); c.fillStyle = lg(c, 0, 16, 0, 66, [[0, '#F1E5C4'], [.55, '#DECB9E'], [1, '#9C845A']]); c.fill();
  c.save(); hsLower(c); c.clip();
  c.save(); c.filter = 'blur(1.5px)'; c.fillStyle = '#4A2C12'; c.beginPath(); c.moveTo(-190, 14); c.bezierCurveTo(-140, 16, -90, 24, -60, 40); c.lineTo(-90, 70); c.lineTo(-190, 70); c.closePath(); c.fill(); c.restore();
  c.strokeStyle = 'rgba(80,54,26,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-60, 44); c.bezierCurveTo(40, 40, 150, 34, 236, 30); c.stroke();
  for (let i = 0; i < 12; i++){ const x = 238 - i*27; c.beginPath(); c.moveTo(x, 18); c.lineTo(x - 4, 36 + i*.9); c.stroke();
    if (i > 5 && i < 11){ c.fillStyle = 'rgba(40,24,12,.75)'; c.beginPath(); c.ellipse(x - 14, 31, 4, 5.5, 0, 0, TAU); c.fill(); }
    else if (i % 2 === 0){ c.fillStyle = 'rgba(96,64,32,.3)'; c.fillRect(x - 21, 20, 11, 16); } }
  c.save(); c.globalAlpha = .35; c.scale(.6, .6); c.fillStyle = scalePat(c); c.fillRect(-340, 0, 820, 140); c.restore();
  c.fillStyle = lg(c, 0, 18, 0, 64, [[0, 'rgba(0,0,0,0)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,4,.5)']]); c.fillRect(-200, 10, 470, 60);
  if (jg > 0){ c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,180,60,${.5*jg})`; c.fillRect(-200, 10, 470, 60); c.restore(); }
  c.restore();
  hsLower(c); c.strokeStyle = 'rgba(20,12,6,.55)'; c.lineWidth = 2.5; c.stroke();
  if (jg > 0){ c.save(); c.shadowColor = 'rgba(255,200,80,1)'; c.shadowBlur = 30*jg; c.strokeStyle = `rgba(255,214,110,${jg})`; c.lineWidth = 5; hsLower(c); c.stroke(); c.restore(); }
}
function hsX(c, o, jawT, upT){ const B = v => `rgba(${XC.bone},${v})`, jg = o.jawGlow || 0, J = v => `rgba(${mixRGB(XC.bone, '255,200,90', jg)},${v})`;
  c.save(); c.shadowColor = `rgba(${XC.edge},1)`; c.shadowBlur = 24; c.strokeStyle = `rgba(${XC.edge},.95)`; c.lineWidth = 5; c.fillStyle = XC.fill;
  c.save(); jawT(c); hsLower(c); c.fill(); c.stroke(); c.restore(); c.save(); upT(c); hsUpper(c); c.fill(); c.stroke(); c.restore(); c.restore();
  c.lineJoin = c.lineCap = 'round';
  c.save(); upT(c); c.shadowColor = `rgba(${XC.edge},.9)`; c.shadowBlur = 14;
  const bone = (fn, a = .9) => { c.beginPath(); fn(); c.fillStyle = lg(c, 0, -70, 0, 30, [[0, B(a)], [1, B(a*.6)]]); c.fill(); };
  bone(() => { c.moveTo(-160, -40); c.bezierCurveTo(-140, -70, -20, -72, 44, -60); c.lineTo(66, -44); c.bezierCurveTo(30, -18, -60, -10, -122, -12); c.quadraticCurveTo(-160, -16, -160, -40); });
  bone(() => { c.moveTo(60, -62); c.bezierCurveTo(150, -62, 230, -40, 262, -10); c.quadraticCurveTo(268, 2, 254, 6); c.bezierCurveTo(220, -6, 160, -26, 116, -40); c.closePath(); }, .82);
  c.strokeStyle = B(.95); c.lineWidth = 8; c.beginPath(); c.arc(95, -30, 24, 0, TAU); c.stroke();
  c.lineWidth = 12; c.beginPath(); c.moveTo(-150, -46); c.lineTo(-104, 22); c.stroke();
  c.lineWidth = 8; c.beginPath(); c.moveTo(-150, -46); c.lineTo(-122, -64); c.stroke();
  c.lineWidth = 9; c.beginPath(); c.moveTo(-30, 10); c.bezierCurveTo(60, 8, 160, 6, 238, 8); c.stroke();
  c.globalAlpha = .55; c.lineWidth = 6; c.beginPath(); c.moveTo(-120, -2); c.bezierCurveTo(-40, -4, 60, -6, 160, -6); c.stroke(); c.globalAlpha = 1;
  c.shadowBlur = 0; teethAlong(c, [[-30, 12], [80, 11], [180, 9], [238, 10]], 14, 13, 1, {col: B(.95), edge: false, taper: true});
  c.fillStyle = 'rgba(255,214,140,.9)'; c.beginPath(); c.arc(95, -30, 5, 0, TAU); c.fill();
  c.restore();
  c.save(); jawT(c); c.shadowColor = jg > 0 ? 'rgba(255,190,70,1)' : `rgba(${XC.edge},.9)`; c.shadowBlur = 14 + 26*jg;
  c.beginPath(); c.moveTo(-122, 14); c.bezierCurveTo(-40, 22, 120, 24, 238, 22); c.quadraticCurveTo(248, 30, 236, 38); c.bezierCurveTo(120, 42, -20, 52, -116, 50); c.quadraticCurveTo(-136, 34, -122, 14); c.closePath();
  c.fillStyle = J(.92); c.fill(); c.beginPath(); c.arc(-110, 26, 13, 0, TAU); c.fillStyle = J(1); c.fill();
  c.shadowBlur = 0; teethAlong(c, [[-20, 22], [100, 23], [236, 22]], 12, 12, -1, {col: J(.95), edge: false, taper: true});
  c.restore(); }
function headSide(c, x, y, s, o = {}){
  const ja = o.ja || 0, up = o.up || 0, t = o.t || 0, jo = o.jawOff || [0, 0, 0], jA = ja + (jo[2] || 0);
  const jawT = q => { q.translate(HSH[0] + jo[0], HSH[1] + jo[1]); q.rotate(jA); q.translate(-HSH[0], -HSH[1]); };
  const upT = q => { q.translate(HSH[0], HSH[1]); q.rotate(-up); q.translate(-HSH[0], -HSH[1]); };
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s*(o.sy || 1));
  if (o.rimOnly){ const col = o.rim || 'rgba(255,196,120,.9)', [dx, dy] = o.rimD || [-7, 9];
    c.save(); jawT(c); rimLit(c, hsLower, dx, dy, col, {op: 'lighter', blur: 3}); c.restore();
    c.save(); upT(c); rimLit(c, hsUpper, dx, dy, col, {op: 'lighter', blur: 3}); c.restore(); c.restore(); return; }
  if (o.sil){ c.save(); jawT(c); hsLower(c); c.fill(); c.restore(); c.save(); upT(c); hsUpper(c); c.fill(); c.restore(); c.restore(); return; }
  if (o.xr){ hsX(c, o, jawT, upT); c.restore(); return; }
  if (!o.noMouth && (jA > .03 || up > .03 || Math.hypot(jo[0], jo[1]) > 2)){
    const J = p => { const q = rotP(p, HSH, jA); return [q[0] + jo[0], q[1] + jo[1]]; }, UL = HS_UL.map(p => rotP(p, HSH, -up)), LL = HS_LL.map(J);
    c.beginPath(); UL.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = LL.length - 1; i >= 0; i--) c.lineTo(LL[i][0], LL[i][1]); c.closePath();
    const mg = c.createRadialGradient(HSH[0] + 10, HSH[1], 6, HSH[0] + 60, HSH[1], 360); mg.addColorStop(0, '#2E0A12'); mg.addColorStop(.3, '#8E3346'); mg.addColorStop(.75, '#D98A8E'); mg.addColorStop(1, '#F2C0B6');
    c.fillStyle = mg; c.fill();
    c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,236,236,.3)'; c.lineWidth = 3;
    for (const f of [.3, .55]){ c.beginPath(); UL.forEach(([px, py], i) => { const q = LL[i], X = lerp(px, q[0], f), Y = lerp(py, q[1], f); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); } c.restore();
    if (jA + up > .35){ const g2 = clamp((jA + up - .35)/.6);
      c.save(); c.clip(); c.globalAlpha = g2;
      c.beginPath(); UL.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = UL.length - 1; i >= 0; i--){ const q = LL[i], f = .22*(i/(UL.length - 1)); c.lineTo(lerp(UL[i][0], q[0], f), lerp(UL[i][1], q[1], f)); } c.closePath();
      c.fillStyle = 'rgba(244,190,190,.75)'; c.fill();
      teethAlong(c, UL.slice(2).map((p, i) => { const q = LL[i + 2]; return [lerp(p[0], q[0], .12), lerp(p[1], q[1], .12)]; }), 9, 11, 1, {});
      const tp = i => { const p = LL[i], q = UL[i]; return [lerp(p[0], q[0], .12), lerp(p[1], q[1], .12)]; };
      c.strokeStyle = '#C9707E'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); for (let i = 1; i < LL.length - 1; i++){ const [px, py] = tp(i); i > 1 ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
      c.strokeStyle = 'rgba(255,220,226,.6)'; c.lineWidth = 5; c.stroke();
      const [gx, gy] = tp(LL.length - 2); c.fillStyle = '#F4CDD2'; c.beginPath(); c.ellipse(gx, gy, 16, 10, Math.atan2(LL[5][1] - LL[4][1], LL[5][0] - LL[4][0]), 0, TAU); c.fill();
      c.fillStyle = '#5A1424'; c.beginPath(); c.ellipse(gx, gy, 9, 2.6, Math.atan2(LL[5][1] - LL[4][1], LL[5][0] - LL[4][0]), 0, TAU); c.fill();
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,240,240,.4)'; c.lineWidth = 2.5;
      for (const k of [2, 4]){ const a = UL[k], b = LL[k]; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(lerp(a[0], b[0], .5) - 20, lerp(a[1], b[1], .5) + Math.sin(t*3 + k)*8, b[0], b[1]); c.stroke(); }
      c.restore(); }
    teethAlong(c, UL.slice(1), 13, 15, 1, {taper: true}); teethAlong(c, LL.slice(1), 12, 13, -1, {taper: true}); }
  c.save(); jawT(c); hsLowerArt(c, o); c.restore();
  c.save(); upT(c); hsUpperArt(c, o); c.restore();
  c.restore(); }

// ------------------------------------------------------------ the swallow: the python's jaws stretched round a whole deer's chest; the deer's body, its four legs
// and its tail are still outside. Local frame: the deer's axis is y = 0 and x grows toward its tail; the jaws make a "<" from the corner of the mouth
// (-150, -26) up to the snout (94, -112) and down to the chin (62, 112); the snake's stretched neck holds the deer's head and shoulders (x < 0).
const SW = {x: 540, y: 940, s: .95, rot: -.12};
function swT(c){ c.translate(SW.x, SW.y); c.rotate(SW.rot); c.scale(SW.s, SW.s); }
const swW = (lx, ly) => { const cs = Math.cos(SW.rot), sn = Math.sin(SW.rot); return [SW.x + (lx*cs - ly*sn)*SW.s, SW.y + (lx*sn + ly*cs)*SW.s]; };
function swBody(c){ c.beginPath(); c.moveTo(-200, -98); c.lineTo(-20, -96); c.bezierCurveTo(60, -94, 150, -96, 210, -104); c.bezierCurveTo(272, -112, 342, -84, 350, -20);
  c.bezierCurveTo(354, 34, 324, 86, 268, 106); c.bezierCurveTo(226, 118, 196, 104, 180, 80); c.bezierCurveTo(150, 86, 110, 98, 60, 100); c.bezierCurveTo(30, 102, 0, 100, -20, 98); c.lineTo(-200, 98); c.closePath(); }
const SW_LEGS = [  // [points, radii, near]: far foreleg, far hind leg, near foreleg, near hind leg
  [[[62, 70], [58, 178], [44, 266], [40, 288]], [22, 14, 10, 8.5], false], [[[246, 40], [350, 128], [430, 214], [448, 230]], [30, 17, 11, 9], false],
  [[[30, 84], [4, 192], [-26, 282], [-34, 304]], [25, 15, 10.5, 9], true], [[[200, 70], [306, 178], [362, 282], [378, 306]], [38, 20, 12.5, 10], true]];
function swLeg(c, L, R, near, sil){ const d = [L[2][0] - L[0][0], L[2][1] - L[0][1]], l = Math.hypot(d[0], d[1]), dx = d[0]/l, dy = d[1]/l, nx = dy, ny = -dx;
  const shape = q => { q.beginPath(); for (let i = 0; i < L.length - 1; i++) capsule(q, L[i], L[i + 1], R[i], R[i + 1], true); };
  shape(c); if (sil){ c.fill(); } else {
    c.fillStyle = lg(c, L[0][0], L[0][1], L[3][0], L[3][1], near ? [[0, '#B47C48'], [.45, '#A06A3A'], [.8, '#7E5634'], [1, '#5E4028']] : [[0, '#7A5230'], [1, '#46301C']]); c.fill();
    c.save(); shape(c); c.clip(); c.filter = 'blur(2px)';
    c.strokeStyle = near ? 'rgba(246,238,224,.6)' : 'rgba(200,180,160,.22)'; c.lineWidth = 8; c.beginPath(); for (let i = 0; i < L.length; i++){ const X = L[i][0] - nx*R[i]*.75, Y = L[i][1] - ny*R[i]*.75; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
    c.strokeStyle = 'rgba(30,16,6,.35)'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < L.length; i++){ const X = L[i][0] + nx*R[i]*.8, Y = L[i][1] + ny*R[i]*.8; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
    c.restore();
    if (near) rimLit(c, shape, -4, 6, 'rgba(255,228,180,.75)', {blur: 1.5}); }
  if (R[0] > 28){ c.beginPath(); c.ellipse(L[1][0] + nx*15, L[1][1] + ny*15, 12, 16, Math.atan2(dy, dx), 0, TAU); if (!sil) c.fillStyle = near ? '#9A6638' : '#6E4A2A'; c.fill(); }   // the point of the hock
  const [fx, fy] = L[3], a = Math.atan2(L[3][1] - L[2][1], L[3][0] - L[2][0]), hr = R[3];
  c.save(); c.translate(fx, fy); c.rotate(a); if (!sil) c.fillStyle = near ? '#2A211C' : '#1B1512';
  c.beginPath(); c.moveTo(-6, -hr - 1); c.lineTo(22, -hr*.6); c.quadraticCurveTo(36, 0, 22, hr*.7); c.lineTo(-6, hr + 1); c.closePath(); c.fill();
  if (!sil){ c.strokeStyle = 'rgba(255,240,220,.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, 0); c.lineTo(30, 0); c.stroke(); }
  c.beginPath(); c.ellipse(-32, hr + 3, 6, 4, 0, 0, TAU); c.fill(); c.restore(); }
function swDeer(c, t, o = {}){ const sil = o.sil;
  for (const [L, R, near] of SW_LEGS) if (!near) swLeg(c, L, R, near, sil);
  for (const [L, R, near] of SW_LEGS) if (near) swLeg(c, L, R, near, sil);
  swBody(c); if (sil) c.fill(); else {
    c.fillStyle = lg(c, 0, -114, 0, 110, [[0, '#6A3F1E'], [.16, '#94602F'], [.45, '#B47B44'], [.72, '#C89A66'], [.86, '#E6D6BA'], [1, '#F4ECDC']]); c.fill();
    c.save(); swBody(c); c.clip();
    const r = rng(41); c.lineCap = 'round'; for (let i = 0; i < 260; i++){ const x = -40 + r()*396, y = -112 + r()*214, L = 10 + r()*16; c.strokeStyle = r() > .5 ? 'rgba(60,34,14,.17)' : 'rgba(255,236,200,.13)'; c.lineWidth = 2 + r()*2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y + L*.25); c.stroke(); }
    let g = c.createRadialGradient(276, -26, 10, 266, -10, 124); g.addColorStop(0, 'rgba(255,232,196,.32)'); g.addColorStop(1, 'rgba(255,232,196,0)'); c.fillStyle = g; c.fillRect(120, -150, 270, 270);
    c.save(); c.filter = 'blur(3px)'; c.strokeStyle = 'rgba(56,30,12,.38)'; c.lineWidth = 9; c.beginPath(); c.moveTo(198, -104); c.bezierCurveTo(172, -30, 172, 40, 150, 104); c.stroke();
    c.strokeStyle = 'rgba(56,30,12,.22)'; c.lineWidth = 7; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(10 + i*32, -60); c.quadraticCurveTo(26 + i*32, 10, 14 + i*32, 80); c.stroke(); } c.restore();   // the ribs under the skin
    g = c.createRadialGradient(356, -30, 4, 346, -20, 74); g.addColorStop(0, 'rgba(250,246,236,.95)'); g.addColorStop(1, 'rgba(250,246,236,0)'); c.fillStyle = g; c.fillRect(270, -110, 110, 170);
    c.fillStyle = lg(c, 300, -150, 100, 150, [[0, 'rgba(255,240,210,.35)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,4,.45)']]); c.fillRect(-340, -150, 730, 300);
    c.save(); c.globalAlpha = .2; c.fillStyle = texPat(c); c.fillRect(-340, -150, 730, 300); c.restore();
    c.restore();
    swBody(c); c.strokeStyle = 'rgba(30,16,6,.35)'; c.lineWidth = 2.5; c.stroke();
    rimLit(c, swBody, -6, 9, 'rgba(255,232,190,.85)', {blur: 2}); }
  c.save(); c.translate(340, -66); c.rotate(.95);
  if (sil){ c.beginPath(); c.ellipse(4, -28, 19, 40, 0, 0, TAU); c.fill(); }
  else { c.fillStyle = '#F6F1E6'; c.beginPath(); c.ellipse(4, -28, 19, 40, 0, 0, TAU); c.fill(); c.fillStyle = '#8A5A2E'; c.beginPath(); c.ellipse(-6, -30, 10, 34, 0, 0, TAU); c.fill(); }
  c.restore(); }
// the snake: one long body, its start stretched round the deer's head and shoulders (radius profile), the upper jaw a hood on the deer's back,
// the lower jaw bowed round its chest
function swHood(c){ c.beginPath(); c.moveTo(-150, -26); c.bezierCurveTo(-134, -62, -114, -90, -86, -96); c.bezierCurveTo(-30, -98, 30, -98, 64, -96);
  c.quadraticCurveTo(94, -96, 98, -116); c.bezierCurveTo(98, -152, 58, -190, 0, -206); c.bezierCurveTo(-70, -222, -160, -224, -228, -206);
  c.bezierCurveTo(-270, -192, -294, -152, -288, -112); c.bezierCurveTo(-278, -76, -216, -48, -150, -26); c.closePath(); }
function swJaw(c){ c.beginPath(); c.moveTo(-150, -26); c.quadraticCurveTo(-80, 74, 56, 104); c.quadraticCurveTo(70, 108, 62, 124); c.quadraticCurveTo(-104, 126, -196, -8); c.quadraticCurveTo(-180, -32, -150, -26); c.closePath(); }
const SW_UPL = [[-150, -26], [-130, -64], [-100, -90], [-60, -96], [0, -97], [64, -96]];
const SW_LOL = (() => { const P = []; for (let i = 0; i <= 8; i++){ const u = i/8; P.push([(1 - u)*(1 - u)*-150 + 2*u*(1 - u)*-80 + u*u*56, (1 - u)*(1 - u)*-26 + 2*u*(1 - u)*74 + u*u*104]); } return P; })();
function swLips(c){ c.moveTo(94, -3000); c.lineTo(94, -112); SW_UPL.slice().reverse().forEach(([x, y]) => c.lineTo(x, y)); SW_LOL.forEach(([x, y]) => c.lineTo(x, y));
  c.lineTo(62, 330); c.lineTo(3000, 330); c.lineTo(3000, 3000); c.lineTo(-3000, 3000); c.lineTo(-3000, -3000); c.closePath(); }
const SW_PROF = [[60, 96], [0, 96], [-90, 106], [-170, 90], [-230, 72], [-300, 78], [-360, 62], [-420, 56]];
let SWG = null; function swGeo(){ if (SWG) return SWG;
  const loc = [[60, 0], [-60, 0], [-180, 8], [-300, 60], [-380, 170], [-382, 300], [-270, 420], [-20, 468], [230, 482], [372, 530], [392, 626], [250, 692], [0, 704], [-200, 664], [-300, 604]];
  const geo = geoN({pts: loc.map(([x, y]) => swW(x, y)), R: 56*SW.s, n: 220, tail: .62, bulge: [{u: .5, a: .22, w: .2}]});
  const prof = x => { for (let i = 1; i < SW_PROF.length; i++){ const a = SW_PROF[i - 1], b = SW_PROF[i]; if (x >= b[0]) return lerp(a[1], b[1], ease((a[0] - x)/(a[0] - b[0]))); } return 0; };
  geo.G.forEach(p => { const x = 60 - p.s/SW.s; if (x > -420) p.r = Math.max(p.r, prof(x)*SW.s); });
  return SWG = geo; }
function swHoodArt(c, t, o = {}){
  swHood(c); c.fillStyle = lg(c, 0, -220, 0, -40, [[0, '#6E4826'], [.35, '#B08652'], [.7, '#D2B47C'], [1, '#E9D8AC']]); c.fill();
  c.save(); swHood(c); c.clip();
  c.fillStyle = lg(c, 0, -226, 0, -150, [[0, '#1E1208'], [1, '#4E3017']]); c.beginPath(); c.moveTo(106, -134); c.bezierCurveTo(40, -162, -40, -184, -130, -188); c.bezierCurveTo(-190, -188, -240, -178, -300, -158); c.lineTo(-300, -240); c.lineTo(112, -240); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(236,212,156,.65)'; c.lineWidth = 7; c.beginPath(); c.moveTo(106, -126); c.bezierCurveTo(40, -154, -40, -176, -130, -180); c.bezierCurveTo(-190, -180, -240, -170, -300, -150); c.stroke();
  c.save(); c.filter = 'blur(1.2px)'; c.fillStyle = '#40260E'; c.beginPath(); c.moveTo(100, -126); c.bezierCurveTo(56, -138, 14, -168, -36, -174); c.bezierCurveTo(-100, -170, -172, -126, -258, -86);
  c.lineTo(-220, -44); c.bezierCurveTo(-160, -84, -90, -134, -36, -132); c.bezierCurveTo(10, -132, 52, -116, 100, -110); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-56, -134); c.lineTo(-16, -134); c.lineTo(-32, -106); c.closePath(); c.fill(); c.restore();
  c.save(); c.globalAlpha = .4; c.scale(.6, .6); c.fillStyle = scalePat(c); c.fillRect(-500, -400, 700, 380); c.restore();
  c.save(); c.globalAlpha = .18; c.fillStyle = texPat(c); c.fillRect(-300, -240, 410, 230); c.restore();
  c.strokeStyle = 'rgba(70,46,22,.5)'; c.lineWidth = 2; c.beginPath(); SW_UPL.forEach(([x, y], i) => { const X = x + 8, Y = y - 15; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke();
  for (let i = 1; i < 11; i++){ const f = i/11, k = Math.min(SW_UPL.length - 2, Math.floor(f*(SW_UPL.length - 1))), u = f*(SW_UPL.length - 1) - k, x = lerp(SW_UPL[k][0], SW_UPL[k + 1][0], u), y = lerp(SW_UPL[k][1], SW_UPL[k + 1][1], u);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y - 16); c.stroke(); if (i > 6){ c.fillStyle = 'rgba(36,20,10,.85)'; c.beginPath(); c.ellipse(x + 10, y - 7, 4.5, 6.5, 0, 0, TAU); c.fill(); } }
  c.strokeStyle = 'rgba(60,38,18,.35)'; c.lineWidth = 2; for (const [sx, sy, sr] of [[62, -154, 28], [16, -178, 30]]){ c.beginPath(); c.arc(sx, sy, sr, Math.PI*.95, Math.PI*1.9); c.stroke(); }
  c.fillStyle = lg(c, 96, -226, -210, -40, [[0, 'rgba(255,240,210,.45)'], [.45, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,4,.6)']]); c.fillRect(-300, -240, 410, 230);
  let hg = c.createRadialGradient(-212, -124, 4, -216, -116, 80); hg.addColorStop(0, 'rgba(255,236,200,.3)'); hg.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = hg; c.fillRect(-300, -200, 180, 170);
  hg = c.createRadialGradient(-36, -152, 18, -36, -152, 52); hg.addColorStop(0, 'rgba(10,5,2,.5)'); hg.addColorStop(1, 'rgba(10,5,2,0)'); c.fillStyle = hg; c.fillRect(-90, -206, 108, 108);
  c.save(); c.filter = 'blur(3px)'; c.strokeStyle = 'rgba(24,12,4,.4)'; c.lineWidth = 10; c.beginPath(); SW_UPL.forEach(([x, y], i) => { const X = x + 4, Y = y - 6; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(4px)'; c.fillStyle = 'rgba(255,248,230,.3)'; c.beginPath(); c.ellipse(-70, -212, 130, 7, -.03, 0, TAU); c.fill(); c.beginPath(); c.ellipse(64, -164, 30, 6, .55, 0, TAU); c.fill(); c.restore();
  c.restore();
  swHood(c); c.strokeStyle = 'rgba(20,12,6,.6)'; c.lineWidth = 2.5; c.stroke();
  rimLit(c, swHood, -5, 8, 'rgba(255,236,200,.9)', {blur: 1.5});
  c.fillStyle = '#1A0F07'; c.beginPath(); c.ellipse(84, -134, 8, 5.5, -.5, 0, TAU); c.fill();
  eyeSide(c, -36, -152, 21, o); }
function swJawArt(c){
  swJaw(c); c.fillStyle = lg(c, -150, -26, -110, 90, [[0, '#6E4A28'], [.35, '#CDB487'], [1, '#E9DAB2']]); c.fill();
  c.save(); swJaw(c); c.clip();
  c.strokeStyle = 'rgba(90,60,30,.5)'; c.lineWidth = 2; c.beginPath(); SW_LOL.forEach(([x, y], i) => { const X = x - 15, Y = y + 13; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke();
  for (let i = 1; i < SW_LOL.length; i++){ const [x, y] = SW_LOL[i]; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 24, y + 19); c.stroke();
    if (i < 4){ c.fillStyle = 'rgba(36,20,10,.8)'; c.beginPath(); c.ellipse(x - 17, y + 7, 4.5, 6, .6, 0, TAU); c.fill(); } else if (i % 2){ c.fillStyle = 'rgba(96,64,32,.34)'; c.beginPath(); c.ellipse(x - 12, y + 9, 9, 5.5, .6, 0, TAU); c.fill(); } }
  c.save(); c.globalAlpha = .35; c.scale(.6, .6); c.fillStyle = scalePat(c); c.fillRect(-360, -80, 520, 360); c.restore();
  c.save(); c.filter = 'blur(1.5px)'; c.fillStyle = '#4A2C12'; c.beginPath(); c.moveTo(-200, -12); c.quadraticCurveTo(-170, -30, -150, -24); c.quadraticCurveTo(-140, 10, -120, 40); c.lineTo(-170, 30); c.closePath(); c.fill(); c.restore();
  c.save(); c.filter = 'blur(4px)'; c.strokeStyle = 'rgba(30,16,6,.45)'; c.lineWidth = 14; c.beginPath(); c.moveTo(-190, -6); c.quadraticCurveTo(-104, 124, 60, 124); c.stroke(); c.restore();
  c.fillStyle = lg(c, 30, -40, -130, 130, [[0, 'rgba(255,240,210,.25)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,4,.5)']]); c.fillRect(-210, -60, 300, 210);
  c.restore();
  swJaw(c); c.strokeStyle = 'rgba(24,14,6,.55)'; c.lineWidth = 2.5; c.stroke(); }
function swSnake(c, t, o = {}){
  const m = c.getTransform();
  c.save(); c.filter = 'blur(7px)'; c.strokeStyle = 'rgba(30,14,6,.55)'; c.lineWidth = 20; c.lineJoin = 'round'; c.beginPath();   // where the lips press into the fur
  SW_UPL.slice().reverse().forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); SW_LOL.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); c.restore();
  c.save(); c.beginPath(); swLips(c); c.clip(); c.resetTransform(); c.setTransform(o.world); python(c, {geo: swGeo(), t, seed: 6, noHead: true, shadow: false}); c.restore();
  c.setTransform(m);
  teethAlong(c, SW_UPL.slice(1), 10, 14, 1, {taper: true}); teethAlong(c, SW_LOL, 9, 13, -1, {taper: true});
  c.fillStyle = lg(c, -150, -26, -112, -26, [[0, '#5E2A2C'], [1, '#A86A68']]); c.beginPath(); c.moveTo(-152, -26); c.quadraticCurveTo(-132, -40, -118, -44); c.quadraticCurveTo(-126, -24, -116, -8); c.quadraticCurveTo(-134, -16, -152, -26); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,20,20,.5)'; c.lineWidth = 1.5; for (let k = 0; k < 4; k++){ c.beginPath(); c.moveTo(-148, -26); c.lineTo(-122 + k*2, -40 + k*10); c.stroke(); }
  swJawArt(c); swHoodArt(c, t, o); }
function swSil(g, t, slide){ g.fillStyle = '#000'; bodyPath(g, swGeo().G); g.fill(); g.save(); swT(g); g.save(); g.translate(slide, 0); swDeer(g, t, {sil: true}); g.restore();
  swHood(g); g.fill(); swJaw(g); g.fill(); g.restore(); }
function swWorld(c, t, e, o = {}){ const HZ = 640;
  layer(c, g => { if (o.night){ g.fillStyle = lg(g, 0, HZ - 1500, 0, HZ, [[0, '#0A1430'], [1, '#2C3E66']]); g.fillRect(-2500, HZ - 4000, W + 5000, 4040); stars(g, t, 120, 4); }
    else sky(g, HZ, {t, sy: 120, sx: 960}); glades(g, HZ, t, {seed: 5, depth: 760, tufts: 60, water: 5}); }, {blur: 3 + 9*e, name: 'swbg'});
  c.save(); c.filter = 'blur(22px)'; c.fillStyle = 'rgba(96,80,44,.6)'; c.beginPath(); c.ellipse(540, 1200, 700, 430, -.08, 0, TAU); c.fill(); c.restore();
  const r = rng(8); c.lineCap = 'round';
  for (let i = 0; i < 110; i++){ const x = r()*W, y = 820 + r()*1100, L = 20 + r()*44, a = r()*TAU; c.strokeStyle = r() > .5 ? 'rgba(176,166,96,.32)' : 'rgba(70,60,30,.28)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a)*L, y + Math.sin(a)*L*.4); c.stroke(); }
  for (let i = 0; i < 16; i++){ const x = -60 + r()*(W + 120), y = 760 + r()*500; blades(c, x, y, .9 + (y - 700)/650, i*5 + 2, t, GRC); } }
// the whole picture in world coordinates; frame 0 looks at it from (520, 1060)
function swallowScene(c, t, o = {}){ const e = o.e || 0, z = o.z || 1, slide = -10*clamp(t/2, -1, 1);
  if (!o.noWorld) swWorld(c, t, e, o);
  shadowOf(c, g => swSil(g, t, slide), {dx: -28*z, dy: 26*z, blur: 3 + 2*z, a: o.night ? .55 : .44, ...(o.shd || {})});
  const world = c.getTransform();
  c.save(); swT(c); c.save(); c.translate(slide, 0); swDeer(c, t); c.restore(); swSnake(c, t, {...o, world}); c.restore();
  if (!o.noWorld) fgGrass(c, t, {y: H + 160, n: 9, blur: 10}); }

// ===================================================================== 0–1.74 "This snake swallowed a deer…" frame 0: bright midday, the python with its jaws
// stretched round a whole deer (body, four legs and tail still outside); crash zoom onto the jaws and the eye, a glint on "deer"; then the balance
const swZ = e => Math.exp(lerp(Math.log(1.22), Math.log(3.0), e));
function swFrame(c, t, e, k = 1, o = {}){ const z = swZ(e)*k; c.save(); camera(c, lerp(520, 505, e), lerp(1060, 870, e), z); swallowScene(c, t, {...o, e, z}); c.restore(); }
S.pHook = (c, t) => {
  if (t < 1.74){ const u = clamp(t/1.5), e = 1 - Math.pow(1 - u, 2.6);
    swFrame(c, t, e, 1 + .07*seg(t, 1.45, 1.74), {glint: bump(t, 1.5, .5)});
    speed(c, 520, 880, .5*bump(t, .85, .6), 2);
    flash(c, t, 1.52, .3, .25);
  } else heavier(c, t);
  END(c, t);
};
// last shot: the camera comes back out and lands exactly on frame 0 (loop)
S.pLoop = (c, t, lt, k, s, X) => { const d = (X && X.d) || 1, u = clamp(lt/d), e = 1 - easeOut(u), tt = t - (s.loopAt || 0);
  swFrame(c, tt, e); speed(c, 520, 880, .5*bump(u, .3, .5), 2); END(c, tt); };

// ===================================================================== 8.85–10.36 "Its jaw doesn't unhinge." Low-key: a huge python head in profile, its shadow
// thrown big on the fog behind; an X-ray scan crosses it, the lower jaw glows gold, pops off its hinge like in the myth, a red X, it snaps back
const MY = {x: 420, y: 850, s: 2.3, sy: 1.14};
let MYG = null; const myGeo = () => MYG || (MYG = geoN({pts: [[MY.x - 168*MY.s, MY.y - 2*MY.s*MY.sy], [-60, MY.y + 36], [-340, MY.y + 190]], R: 45*MY.s, n: 40, tail: 1}));
function myPop(t){ return t < 9.38 ? 0 : t < 9.62 ? easeOut((t - 9.38)/.24) : t < 9.86 ? 1 : 1 - backOut(clamp((t - 9.86)/.2)); }
function myHeadO(t){ const p = myPop(t); return {t, sy: MY.sy, noMouth: true, jawOff: [-26*p, 118*p, .4*p], jawGlow: clamp(tin(t, 9.06, .2)*(1 - tin(t, 10.1, .3))), tongue: bump(t, 8.86, .45), glint: bump(t, 8.92, .45) + .8*bump(t, 9.95, .35), look: .4}; }
function mySnake(c, t, sil){ if (sil){ c.fillStyle = '#000'; bodyPath(c, myGeo().G); c.fill(); headSide(c, MY.x, MY.y, MY.s, {...myHeadO(t), sil: true}); return; }
  python(c, {geo: myGeo(), t, seed: 12, noHead: true, shadow: false}); headSide(c, MY.x, MY.y, MY.s, myHeadO(t)); }
S.pMyth = (c, t) => {
  const z = kf(t, [[8.85, 540, 960, 1.0], [9.34, 540, 950, 1.05, 'l'], [9.5, 520, 1060, 1.26, 'b'], [9.95, 520, 1060, 1.3, 'l'], [10.16, 540, 980, 1.08, 'o'], [10.36, 540, 970, 1.1, 'l']]);
  const shake = bump(t, 9.44, .22)*12 + bump(t, 9.92, .16)*9, CX = z[0] + Math.sin(t*61)*shake, CY = z[1] + Math.cos(t*47)*shake*.5;
  // a wall of lit mist behind the head: the key light from the top right throws its shadow on it, down-left and far bigger
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#120E0C'], [.3, '#2E2219'], [.62, '#5A3E29'], [.85, '#2C2017'], [1, '#100C0A']]); c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter'; const wp = c.createRadialGradient(700, 1060, 30, 640, 1100, 980); wp.addColorStop(0, 'rgba(255,184,112,.5)'); wp.addColorStop(.45, 'rgba(214,132,76,.22)'); wp.addColorStop(1, 'rgba(200,120,70,0)');
  c.fillStyle = wp; c.fillRect(0, 0, W, H); c.restore();
  c.save(); camera(c, CX, CY, z[2]);
  fog(c, t, 1150, 900, {a: .22, col: '236,190,140', n: 10, seed: 8});
  layer(c, g => reeds(g, 1760, t, {n: 26, h: 900, w: 9, col: '#0C0907', seed: 33}), {blur: 4, name: 'myreeds'});
  c.restore();
  // the shadow lands on the mist: it opens its jaw too when the myth pops it
  c.save(); camera(c, CX, CY, z[2]); shadowOf(c, g => mySnake(g, t, true), {anchor: [560, 860], sx: 1.42, sy: 1.42, dx: -130, dy: 380, blur: 5, a: .86, col: 'rgb(8,5,4)'}); c.restore();
  c.save(); camera(c, CX, CY, z[2]); mySnake(c, t); c.restore();
  lowKey(c, 900, 520, 1700, {m: .5, c1: 'rgb(214,160,118)', c2: 'rgb(40,36,48)'});
  c.save(); camera(c, CX, CY, z[2]);
  rimLit(c, q => bodyPath(q, myGeo().G), -8, 12, 'rgba(255,196,128,.7)', {op: 'lighter', blur: 3, cut: g => { g.fillStyle = '#000'; headSide(g, MY.x, MY.y, MY.s, {...myHeadO(t), sil: true}); }});
  headSide(c, MY.x, MY.y, MY.s, {...myHeadO(t), rimOnly: true, rim: 'rgba(255,214,150,.75)', rimD: [-3.5, 5]});
  c.restore();
  // the X-ray scan sweeps across: left of the bright line, the skull glows inside the head; the shadow stays
  const sx = lerp(-80, 1200, ease(seg(t, 8.98, 9.36))), xa = 1 - tin(t, 10.06, .26);
  if (t > 8.98 && xa > 0){ c.save(); c.beginPath(); c.rect(0, 0, sx, H); c.clip(); c.globalAlpha = xa; camera(c, CX, CY, z[2]);
    const hg = c.createRadialGradient(MY.x + 60*MY.s, MY.y + 40, 40, MY.x + 60*MY.s, MY.y + 40, 820); hg.addColorStop(0, 'rgba(6,22,40,.72)'); hg.addColorStop(.6, 'rgba(6,22,40,.42)'); hg.addColorStop(1, 'rgba(6,22,40,0)'); c.fillStyle = hg; c.fillRect(-400, -200, 2000, 2400);
    pyX(c, myGeo(), {noHead: true, ribA: .45}, 1); headSide(c, MY.x, MY.y, MY.s, {...myHeadO(t), xr: 1});
    const p = myPop(t); if (p > .05){ c.save(); c.translate(MY.x, MY.y); c.scale(MY.s, MY.s*MY.sy); c.setLineDash([12, 9]); c.lineDashOffset = -t*60; c.strokeStyle = `rgba(255,205,90,${.9*p})`; c.lineWidth = 3; hsLower(c); c.stroke(); c.restore(); }
    c.restore();
    if (sx < 1180){ c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(c, sx - 40, 0, sx + 8, 0, [[0, 'rgba(120,210,255,0)'], [.8, 'rgba(160,226,255,.55)'], [1, 'rgba(230,248,255,.95)']]); c.fillRect(sx - 40, 0, 48, H); c.restore(); } }
  const hz = (wx, wy) => [(wx - CX)*z[2] + W/2, (wy - CY)*z[2] + H/2];
  const [hx, hy] = hz(MY.x - 104*MY.s, MY.y + 22*MY.s*MY.sy); ringAt(c, hx, hy, t, 9.1, 180, '255,205,90', .5); ringAt(c, hx, hy, t, 9.95, 240, '255,205,90', .5);
  const [jx, jy] = hz(MY.x + 40*MY.s, MY.y + 230*MY.s*MY.sy); redX(c, jx, jy, 150, tin(t, 9.72, .2)*(1 - tin(t, 9.9, .12)));
  rays(c, W + 80, -60, 1.95, 2.6, 18, 2300, t, {a: .08, seed: 6});
  flash(c, t, 9.9, .25, .2, '255,236,200');
  END(c, t, {n: 14, col: '255,214,170'});
};

// ===================================================================== 10.36–13.94 "Its chin splits in two, held together by stretchy skin." from below: the head
// looms down out of the dark, belly plates trailing up into it; crash zoom onto the chin; X-ray: two separate jaw bones; they spread apart and the
// stretchy skin between them glows and bounces. Local frame: snout down (+y), s = 1 is about 340 wide.
function hbOut(c){ c.beginPath(); c.moveTo(0, 268); c.bezierCurveTo(64, 268, 116, 220, 140, 146); c.bezierCurveTo(162, 76, 172, -6, 166, -70); c.bezierCurveTo(160, -128, 142, -164, 122, -200);
  c.lineTo(-122, -200); c.bezierCurveTo(-142, -164, -160, -128, -166, -70); c.bezierCurveTo(-172, -6, -162, 76, -140, 146); c.bezierCurveTo(-116, 220, -64, 268, 0, 268); c.closePath(); }
function hbHalf(c){ c.beginPath(); c.moveTo(4, 252); c.bezierCurveTo(56, 250, 104, 206, 126, 140); c.bezierCurveTo(148, 72, 156, -6, 152, -66); c.bezierCurveTo(148, -104, 140, -126, 128, -146);
  c.lineTo(96, -146); c.bezierCurveTo(84, -70, 64, 20, 40, 110); c.bezierCurveTo(28, 160, 14, 212, 4, 238); c.closePath(); }
const HB_IN = [[4, 238], [14, 212], [28, 160], [40, 110], [56, 50], [70, -10], [84, -70], [92, -116], [96, -146]];
const hbX = (p, sp) => { const a = -.34*sp, q = rotP(p, [140, -140], a); return [q[0] + 26*sp, q[1] - 4*sp]; };
function hbSide(c, sp, fn){ for (const sd of [1, -1]){ c.save(); c.scale(sd, 1); c.translate(26*sp, -4*sp); c.translate(140, -140); c.rotate(-.34*sp); c.translate(-140, 140); fn(sd); c.restore(); } }
function headBelly(c, x, y, s, o = {}){ const sp = o.sp || 0, t = o.t || 0, gl = o.glow || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  hbOut(c); c.fillStyle = lg(c, -170, 0, 170, 0, [[0, '#3A2A18'], [.3, '#B39668'], [.7, '#D8C190'], [1, '#6E5434']]); c.fill();
  c.save(); hbOut(c); c.clip(); c.save(); c.globalAlpha = .4; c.scale(.6, .6); c.fillStyle = scalePat(c); c.fillRect(-300, -360, 600, 840); c.restore();
  c.strokeStyle = 'rgba(70,46,22,.5)'; c.lineWidth = 2; for (let i = 0; i < 12; i++){ const u = i/11, yy = lerp(250, -150, u), xx = lerp(20, 160, Math.sqrt(u)); for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(sd*(xx - 6), yy); c.lineTo(sd*(xx + 14), yy - 8); c.stroke(); } } c.restore();
  for (const sd of [-1, 1]){ c.save(); c.translate(sd*164, 70); c.scale(sd, 1); c.fillStyle = '#20120A'; c.beginPath(); c.ellipse(0, 0, 16, 26, -.2, 0, TAU); c.fill();
    const eg = c.createRadialGradient(-4, 6, 2, 0, 0, 20); eg.addColorStop(0, '#FFD982'); eg.addColorStop(.6, '#C47A26'); eg.addColorStop(1, '#3A1C06'); c.fillStyle = eg; c.beginPath(); c.ellipse(2, 2, 11, 20, -.2, 0, TAU); c.fill();
    c.fillStyle = '#050302'; c.beginPath(); c.ellipse(3, 2, 2.6, 16, -.2, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(6, -8, 3, 0, TAU); c.fill(); c.restore(); }
  // the skin between the two halves: pale when shut, pink and stretched when they spread
  const R = HB_IN.map(p => hbX(p, sp)), L = HB_IN.map(p => { const q = hbX(p, sp); return [-q[0], q[1]]; });
  c.beginPath(); R.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.lineTo(R[R.length - 1][0], -210); c.lineTo(L[L.length - 1][0], -210); for (let i = L.length - 1; i >= 0; i--) c.lineTo(L[i][0], L[i][1]); c.closePath();
  const pk = clamp(sp); c.fillStyle = lg(c, 0, 260, 0, -200, [[0, `rgb(${mixRGB('214,198,168', '232,140,150', pk)})`], [1, `rgb(${mixRGB('190,172,140', '200,110,128', pk)})`]]); c.fill();
  c.save(); c.clip(); c.strokeStyle = `rgba(150,60,80,${.2 + .4*pk})`; c.lineWidth = 2.5; for (let k = -6; k <= 6; k++){ c.beginPath(); c.moveTo(k*4, 250); c.quadraticCurveTo(k*20*(.4 + sp), 60, k*34*(.3 + sp), -200); c.stroke(); }
  c.save(); c.globalCompositeOperation = 'source-over'; c.filter = 'blur(10px)'; c.strokeStyle = `rgba(60,10,24,${.25 + .35*pk})`; c.lineWidth = 26; for (const P of [R, L]){ c.beginPath(); P.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); } c.restore();
  if (gl > 0){ c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,120,150,${.45*gl})`; c.fillRect(-400, -260, 800, 560); c.strokeStyle = `rgba(255,200,210,${.6*gl})`; c.lineWidth = 3;
    for (let k = -4; k <= 4; k++){ c.beginPath(); c.moveTo(k*6, 240); c.quadraticCurveTo(k*26*(.4 + sp), 60 + Math.sin(t*12 + k)*8, k*40*(.3 + sp), -200); c.stroke(); } }
  c.restore();
  // the two halves of the lower jaw, each with its labials, chin shields and throat scales
  hbSide(c, sp, sd => {
    hbHalf(c); c.fillStyle = lg(c, 0, 0, 160, 0, [[0, sd > 0 ? '#E6D7B0' : '#BFAE86'], [.7, sd > 0 ? '#F3E8C8' : '#A8946C'], [1, sd > 0 ? '#C4AC7C' : '#6E5A3A']]); c.fill();
    c.save(); hbHalf(c); c.clip();
    c.strokeStyle = 'rgba(90,62,32,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 226); c.bezierCurveTo(70, 220, 110, 180, 124, 120); c.bezierCurveTo(138, 60, 136, -40, 128, -130); c.stroke();
    for (let i = 0; i < 12; i++){ const u = i/11, yy = lerp(244, -130, u), xx = lerp(16, 150, Math.pow(u, .5)); c.beginPath(); c.moveTo(xx - 22, yy + 8); c.lineTo(xx + 8, yy - 6); c.stroke();
      if (i > 6){ c.fillStyle = 'rgba(40,24,12,.75)'; c.beginPath(); c.ellipse(xx - 4, yy - 2, 4, 6, -.4, 0, TAU); c.fill(); } else if (i % 2){ c.fillStyle = 'rgba(96,64,32,.3)'; c.beginPath(); c.ellipse(xx - 6, yy, 7, 9, -.4, 0, TAU); c.fill(); } }
    c.save(); c.globalAlpha = .35; c.scale(.6, .6); c.fillStyle = scalePat(c); c.fillRect(0, -260, 280, 700); c.restore();
    c.restore();
    c.save(); hbHalf(c); c.clip();
    c.fillStyle = lg(c, 30, 0, 156, 0, [[0, 'rgba(0,0,0,0)'], [.55, 'rgba(0,0,0,0)'], [1, 'rgba(14,8,2,.6)']]); c.fillRect(0, -160, 170, 420);
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(6px)'; c.strokeStyle = sd > 0 ? 'rgba(255,236,196,.38)' : 'rgba(255,220,170,.16)'; c.lineWidth = 16; c.beginPath(); c.moveTo(34, 222); c.bezierCurveTo(80, 200, 108, 150, 118, 90); c.bezierCurveTo(128, 30, 128, -60, 120, -130); c.stroke(); c.restore();
    c.restore();
    hbHalf(c); c.strokeStyle = 'rgba(30,18,8,.55)'; c.lineWidth = 2.5; c.stroke();
    // chin shields and the small throat scales ride on their half
    c.fillStyle = 'rgba(240,230,204,.96)'; c.strokeStyle = 'rgba(90,64,36,.6)'; c.lineWidth = 2;
    for (const [x0, y0, x1, y1] of [[6, 236, 34, 150], [8, 140, 52, 40]]){ c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1 + 6, (y0 + y1)/2, x1, y1); c.lineTo(x0 + 2, y1 + 6); c.closePath(); c.fill(); c.stroke(); }
    for (let yy = 30; yy > -140; yy -= 19){ const xin = lerp(64, 96, (30 - yy)/176); for (let xx = 8; xx < xin - 8; xx += 17){ c.beginPath(); c.ellipse(xx + ((yy/19) % 2 ? 8 : 0)*.5, yy, 7.5, 8.5, 0, 0, TAU); c.fill(); c.stroke(); } }
  });
  c.restore(); }
function hbX2(c, x, y, s, sp, t){ // X-ray: the skull fixed, the two jaw bones riding on their halves, the elastic band between the tips
  c.save(); c.translate(x, y); c.scale(s, s); const B = v => `rgba(${XC.bone},${v})`;
  c.save(); c.shadowColor = `rgba(${XC.edge},1)`; c.shadowBlur = 24; hbOut(c); c.fillStyle = 'rgba(11,34,54,.62)'; c.fill(); c.strokeStyle = `rgba(${XC.edge},.95)`; c.lineWidth = 5; c.stroke(); c.restore();
  c.save(); hbOut(c); c.clip(); const xg = c.createRadialGradient(0, 40, 10, 0, 40, 260); xg.addColorStop(0, 'rgba(120,200,255,.22)'); xg.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = xg; c.fillRect(-200, -220, 400, 500); c.restore();
  c.lineCap = c.lineJoin = 'round'; c.shadowColor = `rgba(${XC.edge},.9)`; c.shadowBlur = 12;
  c.strokeStyle = B(.35); c.lineWidth = 7; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(sd*150, -120); c.bezierCurveTo(sd*160, 0, sd*130, 160, sd*30, 252); c.stroke(); }   // the upper jaw bones, behind
  c.lineWidth = 5; c.beginPath(); c.moveTo(-90, -196); c.quadraticCurveTo(0, -150, 90, -196); c.stroke();
  const tips = [];
  hbSide(c, sp, sd => { c.strokeStyle = B(.95); c.lineWidth = 16; c.beginPath(); c.moveTo(140, -140); c.bezierCurveTo(132, -40, 110, 120, 12, 238); c.stroke();
    c.lineWidth = 12; c.beginPath(); c.moveTo(140, -140); c.lineTo(158, -200); c.stroke();
    c.fillStyle = B(1); c.beginPath(); c.arc(140, -140, 14, 0, TAU); c.fill();
    for (let i = 0; i < 12; i++){ const u = i/11, px = lerp(130, 30, Math.pow(u, 1.4)), py = lerp(-90, 224, u); c.beginPath(); c.arc(px + 12, py, 4.5, 0, TAU); c.fill(); }
    const m = c.getTransform(); tips.push(m.transformPoint(new DOMPoint(12, 238))); });
  if (tips.length === 2){ c.save(); c.resetTransform(); const [a, b] = tips, mx = (a.x + b.x)/2, my = Math.max(a.y, b.y) + 10*s + 14*s*clamp(sp);
    c.strokeStyle = 'rgba(255,140,170,.95)'; c.shadowColor = 'rgba(255,120,160,1)'; c.shadowBlur = 20; c.lineWidth = 10*s;
    for (const k of [0, 1]){ c.beginPath(); c.moveTo(a.x, a.y - k*18*s); c.quadraticCurveTo(mx, my - k*30*s + Math.sin(t*14)*4*s*clamp(sp), b.x, b.y - k*18*s); c.stroke(); c.lineWidth = 5*s; }
    c.restore(); }
  c.restore(); }
function hbColumn(c, t){ // the throat and belly plates, trailing up into the dark (local frame of the head)
  let y = -176, h = 40, w = 128; const xo = yy => 50*Math.sin((-yy - 176)/520);
  c.save(); c.beginPath(); for (let yy = -176; yy > -2200; yy -= 40){ const ww = 128*Math.pow(.9994, -yy - 176) + 44; c.lineTo(xo(yy) + ww, yy); } for (let yy = -2200; yy <= -176; yy += 40){ const ww = 128*Math.pow(.9994, -yy - 176) + 44; c.lineTo(xo(yy) - ww, yy); } c.closePath();
  c.fillStyle = lg(c, -180, 0, 180, 0, [[0, '#2A1C10'], [.5, '#9C7A4C'], [1, '#C9A46A']]); c.fill(); c.clip();
  const r = rng(7); for (let yy = -220; yy > -2200; yy -= 90){ for (const sd of [-1, 1]){ const ww = 128*Math.pow(.9994, -yy - 176); blotch(c, {x: xo(yy) + sd*(ww + 26), y: yy, tx: 0, ty: 1, nx: 1, ny: 0}, 34, 24, 0, yy + sd, PY.blot, PY.edge, 4); } }
  c.restore();
  for (let i = 0; i < 60 && y > -2200; i++){ const ww = w*Math.pow(.9994, -y - 176), y1 = y - h, ww1 = w*Math.pow(.9994, -y1 - 176);
    c.beginPath(); c.moveTo(xo(y) - ww, y + 4); c.quadraticCurveTo(xo(y), y + h*.32, xo(y) + ww, y + 4); c.lineTo(xo(y1) + ww1, y1); c.lineTo(xo(y1) - ww1, y1); c.closePath();
    c.fillStyle = lg(c, xo(y) - ww, 0, xo(y) + ww, 0, [[0, '#3E3022'], [.45, '#CDBA90'], [.8, '#F2E6C2'], [1, '#9C8660']]); c.fill();
    c.strokeStyle = 'rgba(40,28,14,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(xo(y) - ww, y + 4); c.quadraticCurveTo(xo(y), y + h*.32, xo(y) + ww, y + 4); c.stroke();
    y = y1; h *= .985; }
  c.fillStyle = lg(c, 0, -500, 0, -1500, [[0, 'rgba(6,8,10,0)'], [1, 'rgba(6,8,10,.96)']]); c.fillRect(-600, -2300, 1200, 1800); }
S.pChin = (c, t) => {
  const hu = easeOut(seg(t, 10.36, 10.8)), hx = 540, hy = lerp(560, 760, hu), s = lerp(.95, 1.25, hu);
  const sp = t < 11.0 ? 0 : t < 12.76 ? backOut(clamp((t - 11.0)/.6)) : 1 + .32*easeOut(seg(t, 12.76, 13.02)) + (t > 13.02 ? .1*Math.sin((t - 13.02)*15)*Math.exp(-(t - 13.02)*4) : 0);
  const z = kf(t, [[10.36, 540, 900, 1.0], [10.62, 540, 940, 1.03, 'l'], [10.9, 540, 1000, 1.34, 'b'], [12.0, 540, 990, 1.38, 'l'], [12.3, 540, 960, 1.16, 'o'], [12.76, 540, 960, 1.18, 'l'], [13.02, 540, 990, 1.36, 'b'], [13.94, 540, 990, 1.4, 'l']]);
  const xr = clamp(tin(t, 10.92, .18)*(1 - tin(t, 12.0, .24))), gl = bump(t, 12.76, .9);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#05070A'], [.5, '#10161A'], [1, '#0C1012']]); c.fillRect(0, 0, W, H);
  rays(c, 540, -120, 1.2, 1.94, 18, 2300, t, {a: .07, seed: 11, col: '255,220,170'});
  c.save(); camera(c, z[0], z[1], z[2]);
  fog(c, t, 1500, 700, {a: .14, col: '190,170,150', n: 8, seed: 3});
  c.save(); c.translate(hx, hy); c.scale(s, s); hbColumn(c, t); c.restore();
  headBelly(c, hx, hy, s, {sp, t, glow: gl});
  c.restore();
  lowKey(c, 820, 700, 1500, {m: .5, c2: 'rgb(30,30,44)'});
  c.save(); camera(c, z[0], z[1], z[2]);
  rimLit(c, q => { q.save(); q.translate(hx, hy); q.scale(s, s); hbOut(q); q.restore(); }, -12, 0, 'rgba(255,196,130,.8)', {op: 'lighter', blur: 4});
  if (xr > 0) layer(c, g => hbX2(g, hx, hy, s, sp, t), {alpha: xr, name: 'chinx'});
  c.restore();
  const cx = (hx - z[0])*z[2] + W/2, cy = (hy + 250*s - z[1])*z[2] + H/2;
  ringAt(c, cx, cy, t, 10.64, 200, '255,205,90', .5); ringAt(c, cx, cy - 120, t, 12.1, 260, '255,150,180', .6);
  sparkles(c, cx, cy - 100, t, 12.8, 14, 260, 6);
  speed(c, cx, cy, .5*bump(t, 10.66, .3), 13);
  END(c, t, {n: 12, col: '255,214,170'});
};

// ===================================================================== 13.94–16.54 "So its mouth opens wider than its own head." face to face in the dark,
// lit from below: the jaws part, the palate and its rows of teeth show, the lower jaw spreads past the gold lines of the head's width, it strikes;
// its shadow opens huge on the fog behind
function hfUL(op){ const up = -150*op; return [-172, -140, -100, -50, 0, 50, 100, 140, 172].map(x => [x, 30 + 12*(1 - Math.pow(x/172, 2)) + up*(1 - .9*Math.pow(x/172, 2))]); }
function hfLL(op, wd){ const dn = 310*op, wx = 1 + .72*wd; return [-166, -134, -96, -48, 0, 48, 96, 134, 166].map(x => [x*wx, 34 + 20*(1 - Math.pow(x/166, 2)) + dn*(1 - .85*Math.pow(x/166, 2))]); }
function hfHead(c, op){ const UL = hfUL(op), dy = -112*op; c.beginPath(); c.moveTo(UL[0][0], UL[0][1]);
  c.bezierCurveTo(-184, -30 + dy, -162, -100 + dy, -114, -136 + dy); c.bezierCurveTo(-70, -166 + dy, 70, -166 + dy, 114, -136 + dy); c.bezierCurveTo(162, -100 + dy, 184, -30 + dy, UL[8][0], UL[8][1]);
  for (let i = 7; i >= 0; i--) c.lineTo(UL[i][0], UL[i][1]); c.closePath(); }
function hfJaw(c, op, wd){ const LL = hfLL(op, wd), wx = 1 + .72*wd, dn = 310*op; c.beginPath(); LL.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  const B = [150, 110, 56, 0, -56, -110, -150].map(x => [x*wx, 52 + 64*(1 - Math.pow(x/150, 2)) + dn*(1 - .85*Math.pow(x/150, 2)) + 16*op]); B.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); }
function headFront(c, x, y, s, o = {}){ const op = o.open || 0, wd = o.wide || 0, t = o.t || 0, dy = -112*op, UL = hfUL(op), LL = hfLL(op, wd);
  c.save(); c.translate(x, y); c.scale(s, s);
  if (o.sil){ hfHead(c, op); c.fill(); hfJaw(c, op, wd); c.fill(); if (op > .02){ c.beginPath(); UL.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = LL.length - 1; i >= 0; i--) c.lineTo(LL[i][0], LL[i][1]); c.closePath(); c.fill(); } c.restore(); return; }
  if (op > .02){ // the mouth: throat, palate with its tooth rows, the floor with the tongue sheath, saliva, the stretched corners
    const top = UL[4][1], bot = LL[4][1], mid = lerp(top, bot, .5);
    c.beginPath(); UL.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = LL.length - 1; i >= 0; i--) c.lineTo(LL[i][0], LL[i][1]); c.closePath();
    const mg = c.createRadialGradient(0, mid, 8, 0, mid, 300*(.4 + op)); mg.addColorStop(0, '#1A0408'); mg.addColorStop(.25, '#5E1424'); mg.addColorStop(.6, '#B5485C'); mg.addColorStop(1, '#EBA0A4'); c.fillStyle = mg; c.fill();
    c.save(); c.clip();
    c.beginPath(); UL.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = UL.length - 1; i >= 0; i--){ const [px, py] = UL[i], f = 1 - Math.pow(px/172, 2); c.lineTo(px*.78, py + (bot - top)*.34*f + 6); } c.closePath();
    c.fillStyle = lg(c, 0, top, 0, top + (bot - top)*.36, [[0, '#F0B4B4'], [1, '#C46676']]); c.fill();
    c.strokeStyle = 'rgba(140,50,70,.45)'; c.lineWidth = 3; for (let k = 1; k < 5; k++){ c.beginPath(); for (let i = 0; i < UL.length; i++){ const [px, py] = UL[i], f = 1 - Math.pow(px/172, 2); const X = px*lerp(1, .8, k/5), Y = py + (bot - top)*.3*f*k/5 + 4; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); }
    for (const sd of [-1, 1]) teethAlong(c, [[sd*26, top + 22], [sd*58, top + (bot - top)*.16], [sd*92, top + (bot - top)*.3]], 7, 16, sd > 0 ? 1 : -1, {});
    c.beginPath(); LL.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = LL.length - 1; i >= 0; i--){ const [px, py] = LL[i], f = 1 - Math.pow(px/(166*(1 + .72*wd)), 2); c.lineTo(px*.8, py - (bot - top)*.28*f - 4); } c.closePath();
    c.fillStyle = lg(c, 0, bot, 0, bot - (bot - top)*.3, [[0, '#E79CA2'], [1, '#A2405A']]); c.fill();
    c.fillStyle = lg(c, -30, 0, 30, 0, [[0, '#B4506A'], [.5, '#F2A6B4'], [1, '#B4506A']]); c.beginPath(); c.moveTo(-26, bot - 8); c.quadraticCurveTo(-30, lerp(bot, mid, .7), 0, lerp(bot, mid, .75)); c.quadraticCurveTo(30, lerp(bot, mid, .7), 26, bot - 8); c.closePath(); c.fill();
    c.fillStyle = '#F6D2D6'; c.beginPath(); c.ellipse(0, bot - 30, 16, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#5A1424'; c.beginPath(); c.ellipse(0, bot - 30, 3, 9, 0, 0, TAU); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,240,240,.55)'; c.lineWidth = 3; for (const [px, k] of [[-80, .5], [30, .6], [110, .45]]){ const y0 = top + 20, y1 = bot - 14; c.globalAlpha = k*clamp(1.6 - op);
      c.beginPath(); c.moveTo(px, y0); c.quadraticCurveTo(px + 8, lerp(y0, y1, .5) + 30*op + Math.sin(t*3 + px)*6, px*(1 + .72*wd)*.95, y1); c.stroke(); } c.restore();
    c.restore();
    teethAlong(c, UL.slice(4).reverse(), 7, 20, -1, {taper: true}); teethAlong(c, UL.slice(0, 5), 7, 20, 1, {taper: true});
    teethAlong(c, LL.slice(4), 7, 17, -1, {}); teethAlong(c, LL.slice(0, 5).reverse(), 7, 17, 1, {});
    for (const sd of [-1, 1]){ const a = UL[sd > 0 ? 8 : 0], b = LL[sd > 0 ? 8 : 0], cxp = sd*(Math.max(Math.abs(a[0]), Math.abs(b[0])) + 22);
      c.beginPath(); c.moveTo(a[0], a[1] - 4); c.quadraticCurveTo(cxp, lerp(a[1], b[1], .5), b[0], b[1] + 4); c.quadraticCurveTo(sd*(Math.abs(b[0]) - 40), lerp(a[1], b[1], .5), a[0] - sd*18, a[1] + 8); c.closePath();
      c.fillStyle = lg(c, a[0] - sd*20, 0, cxp, 0, [[0, '#9A4A56'], [.6, '#5E2630'], [1, '#2A1014']]); c.fill(); c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(4px)'; c.strokeStyle = 'rgba(255,190,190,.32)'; c.lineWidth = 8; c.beginPath(); c.moveTo(a[0], a[1] + 6); c.quadraticCurveTo(cxp - sd*26, lerp(a[1], b[1], .5), b[0], b[1]); c.stroke(); c.restore(); c.strokeStyle = 'rgba(30,8,12,.6)'; c.lineWidth = 2.5;
      for (let k = 1; k < 5; k++){ c.beginPath(); c.moveTo(lerp(a[0], b[0], k/5), lerp(a[1], b[1], k/5)); c.lineTo(cxp - sd*10, lerp(a[1], b[1], .5)); c.stroke(); } } }
  // the lower jaw (its front), wider when the gape stretches
  hfJaw(c, op, wd); c.fillStyle = lg(c, 0, LL[4][1], 0, LL[4][1] + 90, [[0, '#EEE2C0'], [.6, '#CDB78A'], [1, '#6A5436']]); c.fill();
  c.save(); hfJaw(c, op, wd); c.clip(); c.strokeStyle = 'rgba(90,60,30,.5)'; c.lineWidth = 2.5;
  for (let i = 1; i < LL.length - 1; i++){ const [px, py] = LL[i]; c.beginPath(); c.moveTo(px, py); c.lineTo(px*.94, py + 40); c.stroke(); if (Math.abs(i - 4) > 1 && i % 2){ c.fillStyle = 'rgba(96,64,32,.32)'; c.fillRect(px - 10, py + 6, 18, 24); } }
  c.fillStyle = 'rgba(255,246,226,.5)'; c.beginPath(); c.ellipse(0, LL[4][1] + 34, 26, 18, 0, 0, TAU); c.fill();
  c.restore(); hfJaw(c, op, wd); c.strokeStyle = 'rgba(24,14,6,.6)'; c.lineWidth = 3; c.stroke();
  // the head itself
  hfHead(c, op); c.fillStyle = lg(c, 0, -166 + dy, 0, 56, [[0, '#5E3E22'], [.45, '#B08A56'], [.8, '#D9C08C'], [1, '#EFE2BE']]); c.fill();
  c.save(); hfHead(c, op); c.clip(); c.translate(0, dy);
  c.fillStyle = lg(c, 0, -160, 0, -20, [[0, '#1E1208'], [1, '#4A2C14']]); c.beginPath(); c.moveTo(-120, -150); c.lineTo(120, -150); c.quadraticCurveTo(70, -100, 26, -46); c.quadraticCurveTo(0, -16, -26, -46); c.quadraticCurveTo(-70, -100, -120, -150); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(236,212,156,.6)'; c.lineWidth = 7; c.beginPath(); c.moveTo(-132, -142); c.quadraticCurveTo(-76, -92, -30, -38); c.moveTo(132, -142); c.quadraticCurveTo(76, -92, 30, -38); c.stroke();
  c.fillStyle = '#3E240E'; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(sd*34, -26); c.quadraticCurveTo(sd*90, -70, sd*150, -84); c.lineTo(sd*190, -30); c.lineTo(sd*186, 26); c.quadraticCurveTo(sd*130, -20, sd*40, -6); c.closePath(); c.fill(); }
  c.save(); c.globalAlpha = .4; c.scale(.6, .6); c.fillStyle = scalePat(c); c.fillRect(-340, -300, 680, 420); c.restore();
  c.strokeStyle = 'rgba(70,46,22,.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-14, 34); c.lineTo(-22, -4); c.lineTo(0, -16); c.lineTo(22, -4); c.lineTo(14, 34); c.stroke();
  c.fillStyle = 'rgba(36,20,10,.85)'; for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(sd*10, 22, 3, 8, 0, 0, TAU); c.fill(); }
  c.restore();
  // upper labials along the lip, with their heat pits
  c.strokeStyle = 'rgba(70,46,22,.55)'; c.lineWidth = 2.5; for (let i = 1; i < UL.length - 1; i++){ const [px, py] = UL[i]; c.beginPath(); c.moveTo(px, py); c.lineTo(px*.97, py - 26); c.stroke();
    if (i !== 4){ c.fillStyle = 'rgba(36,20,10,.85)'; c.beginPath(); c.ellipse(px*.98 + (px > 0 ? -14 : 14), py - 12, 4, 7, 0, 0, TAU); c.fill(); } }
  c.save(); hfHead(c, op); c.clip(); c.fillStyle = lg(c, 0, -170 + dy, 0, 60, [[0, 'rgba(0,0,0,.5)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,214,160,.18)']]); c.fillRect(-200, -200 + dy, 400, 300);
  c.globalCompositeOperation = 'lighter'; c.filter = 'blur(5px)'; c.fillStyle = 'rgba(255,246,226,.25)'; c.beginPath(); c.ellipse(60, -128 + dy, 70, 10, -.2, 0, TAU); c.fill(); c.restore();
  hfHead(c, op); c.strokeStyle = 'rgba(20,12,6,.7)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#140A04'; for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(sd*30, -48 + dy, 8, 5, sd*.5, 0, TAU); c.fill(); }
  for (const sd of [-1, 1]){ c.save(); c.translate(sd*134, -62 + dy); c.scale(sd, 1); eyeSide(c, 0, 0, 26, {glint: o.glint, look: -.3}); c.restore(); }
  c.restore(); }
function gpNeck(c, hx, hy, s, t){ const w0 = 150*s, w1 = 280*s, y0 = hy - 40*s, y1 = H + 260, xo = y => 26*Math.sin((y - y0)/300 + t*.8)*s, wy = y => lerp(w0, w1, Math.pow(clamp((y - y0)/(y1 - y0)), .8));
  c.save(); c.beginPath(); for (let y = y0; y <= y1; y += 30) c.lineTo(hx + xo(y) - wy(y), y); for (let y = y1; y >= y0; y -= 30) c.lineTo(hx + xo(y) + wy(y), y); c.closePath();
  c.fillStyle = lg(c, hx - w1, 0, hx + w1, 0, [[0, '#120C06'], [.25, '#5C4224'], [.55, '#7E603A'], [.85, '#4A341C'], [1, '#100A05']]); c.fill(); c.clip();
  for (let k = 0; k < 7; k++){ const y = y0 + 150*s + k*200*s, ww = wy(y); for (const sd of [-1, 1]){ const x = hx + xo(y) + sd*ww*.9;
    blotch(c, {x, y: y + (sd > 0 ? 90*s : 0), tx: 0, ty: 1, nx: 1, ny: 0}, 92*s, 64*s, 0, k*2 + sd, PY.blot, PY.edge, 6*s); } }
  for (let y = y0 + 40*s, i = 0; y < y1; i++){ const h = 44*s*(1 + .012*i), ww = wy(y)*.6, x = hx + xo(y);
    c.beginPath(); c.moveTo(x - ww, y); c.quadraticCurveTo(x, y + h*.4, x + ww, y); c.lineTo(x + ww, y + h); c.quadraticCurveTo(x, y + h*1.4, x - ww, y + h); c.closePath();
    c.fillStyle = lg(c, x - ww, 0, x + ww, 0, [[0, '#6A5634'], [.3, '#CDB98C'], [.62, '#EBDDB6'], [1, '#8A7448']]); c.fill();
    c.strokeStyle = 'rgba(40,26,12,.75)'; c.lineWidth = 3*s; c.beginPath(); c.moveTo(x - ww, y + h); c.quadraticCurveTo(x, y + h*1.4, x + ww, y + h); c.stroke(); y += h; }
  c.fillStyle = lg(c, 0, y0, 0, y0 + 900, [[0, 'rgba(0,0,0,.45)'], [.12, 'rgba(0,0,0,0)'], [.5, 'rgba(6,6,8,.35)'], [1, 'rgba(6,6,8,.92)']]); c.fillRect(hx - w1 - 80, y0, 2*w1 + 160, y1 - y0);
  c.restore(); }
S.pGape = (c, t) => {
  const op = clamp(backOut(clamp((t - 14.42)/.5))), wd = .62*easeOut(seg(t, 14.8, 15.25)) + .38*backOut(clamp((t - 15.56)/.26)), strike = backOut(clamp((t - 15.76)/.2))*(1 - .4*seg(t, 16.0, 16.5));
  const s = lerp(1.36, 1.44, seg(t, 13.94, 15.7))*(1 + .2*strike), hx = 540, hy = 780 - 96*op + 24*strike, breathe = Math.sin(t*3)*3;
  const z = kf(t, [[13.94, 540, 960, 1.0], [14.84, 540, 960, 1.04, 'l'], [14.92, 540, 960, 1.0, 'b'], [16.54, 540, 960, 1.03, 'l']]), shake = bump(t, 14.86, .18)*9 + bump(t, 15.8, .2)*14;
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#070A0D'], [.55, '#12181A'], [1, '#0A0E0E']]); c.fillRect(0, 0, W, H);
  c.save(); camera(c, z[0] + Math.sin(t*58)*shake, z[1] + Math.cos(t*47)*shake*.6, z[2]);
  c.save(); c.globalCompositeOperation = 'lighter'; const wp = c.createRadialGradient(540, 620, 20, 540, 640, 900); wp.addColorStop(0, 'rgba(255,170,100,.42)'); wp.addColorStop(.5, 'rgba(190,110,70,.15)'); wp.addColorStop(1, 'rgba(190,110,70,0)'); c.fillStyle = wp; c.fillRect(-600, -400, 2200, 2400); c.restore();
  fog(c, t, 560, 700, {a: .2, col: '210,176,140', n: 10, seed: 21});
  layer(c, g => { reeds(g, 1700, t, {n: 16, h: 1500, w: 11, col: '#080A09', seed: 41}); }, {blur: 6, name: 'gpreeds'});
  shadowOf(c, g => { g.fillStyle = '#000'; headFront(g, hx, hy + breathe, s, {open: op, wide: wd, sil: true}); }, {anchor: [540, 2100], sx: 1.75, sy: 1.75, dx: 0, dy: -60, blur: 10, a: .8, col: 'rgb(4,3,4)'});
  // its neck behind the head: the throat faces us, cream belly plates down the middle, the dark saddles on its flanks
  gpNeck(c, hx, hy, s, t);
  headFront(c, hx, hy + breathe, s, {open: op, wide: wd, t, glint: bump(t, 13.98, .5) + .7*bump(t, 15.8, .4)});
  c.restore();
  lowKey(c, 600, 1500, 1500, {m: .5, c2: 'rgb(22,26,38)'});
  c.save(); camera(c, z[0] + Math.sin(t*58)*shake, z[1] + Math.cos(t*47)*shake*.6, z[2]);
  rimLit(c, q => { q.save(); q.translate(hx, hy + breathe); q.scale(s, s); hfHead(q, op); q.restore(); }, -6, -10, 'rgba(255,190,120,.75)', {op: 'lighter', blur: 3});
  c.restore();
  // the gold lines: the head's own width; the gape passes them
  const la = tin(t, 15.0, .2), hw = 182*s*z[2];
  if (la > 0){ const pass = wd > .72; c.save(); c.setLineDash([26, 18]); c.lineDashOffset = -t*80; c.lineWidth = 7; c.strokeStyle = pass ? `rgba(255,120,90,${la})` : `rgba(255,205,90,${la})`; c.shadowColor = 'rgba(255,200,90,.9)'; c.shadowBlur = 14;
    for (const sd of [-1, 1]){ const X = W/2 + (hx - z[0])*z[2] + sd*hw; c.beginPath(); c.moveTo(X, 300); c.lineTo(X, 1650); c.stroke(); } c.restore();
    for (const sd of [-1, 1]){ const X = W/2 + (hx - z[0])*z[2] + sd*hw; c.save(); c.globalAlpha = la; c.fillStyle = '#FFD45A'; c.beginPath(); c.moveTo(X, 300); c.lineTo(X - sd*26, 274); c.lineTo(X - sd*26, 326); c.closePath(); c.fill(); c.restore(); } }
  speed(c, 540, 900, .7*bump(t, 15.78, .3), 8); flash(c, t, 15.79, .3, .22, '255,226,200');
  END(c, t, {n: 12, col: '255,214,170'});
};

// ===================================================================== 16.54–21.44 "They caught a 15-footer swallowing a full-grown deer. 77 pounds."
// night, the same python with its jaws round the deer; on "caught" the hunters' lights snap on and their long shadows fall across it; a gold tape
// runs its length (15); crash zoom on the jaws; X-ray lens: the deer's skull and neck deep in its throat; a 77 weight drops in, its shadow closing in
const CA_L = [[-260, 2160, 520, 980, 16.70], [1360, 2120, 640, 1020, 16.80], [560, 2460, 560, 900, 16.90]];   // source x, y, aim x, y, on
const CA_P = [[130, 1900, 0, 1.25], [990, 1880, 1, 1.15], [660, 2010, 2, 1.3]];                                 // a hunter: feet x, y, light, size
function caOn(t, t0){ if (t < t0) return 0; const u = t - t0; return clamp(u/.04)*(u < .26 ? (hsh(Math.floor(u*36), 5, 9) > .35 ? 1 : .45) : 1); }
function caPerson(g, x, y, a, L, w, t, k){ g.save(); g.translate(x, y); g.rotate(a + Math.PI/2 + .03*Math.sin(t*1.3 + k)); g.scale(w, L/1000);
  g.beginPath(); g.moveTo(-50, 0); g.lineTo(-16, 0); g.lineTo(0, -400); g.lineTo(16, 0); g.lineTo(50, 0); g.lineTo(44, -480); g.lineTo(48, -600); g.lineTo(76, -760); g.lineTo(24, -800);
  g.lineTo(-24, -800); g.lineTo(-76, -760); g.lineTo(-48, -600); g.lineTo(-44, -480); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(0, -880, 42, 76, 0, 0, TAU); g.fill();
  g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.moveTo(70, -740); g.lineTo(120 + 20*k, -560); g.stroke();
  if (k !== 1){ g.lineWidth = 9; g.beginPath(); g.moveTo(-70, -740); g.lineTo(-120, -620); g.lineTo(-150, -1180); g.lineTo(-110, -1230); g.stroke(); }
  g.restore(); }
function caMask(c, t){ const m = off('camask'); m.setTransform(c.getTransform()); m.filter = 'blur(26px)';
  for (const [sx, sy, ax, ay, t0] of CA_L){ const k = caOn(t, t0); if (k <= 0) continue; const a = Math.atan2(ay - sy, ax - sx), D = Math.hypot(ax - sx, ay - sy)*1.5, sp = .28;
    const g = m.createRadialGradient(sx, sy, 0, sx, sy, D); g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(.6, `rgba(255,255,255,${.9*k})`); g.addColorStop(.82, `rgba(255,255,255,${.4*k})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    m.fillStyle = g; m.beginPath(); m.moveTo(sx, sy); m.arc(sx, sy, D, a - sp, a + sp); m.closePath(); m.fill(); }
  m.filter = 'blur(7px)'; m.globalCompositeOperation = 'destination-out'; m.fillStyle = m.strokeStyle = 'rgba(0,0,0,.88)';
  for (const [px, py, li, w] of CA_P){ const L = CA_L[li], k = caOn(t, L[4]); if (k <= 0) continue; caPerson(m, px, py, Math.atan2(py - L[1], px - L[0]), 1080, w, t, li); }
  m.filter = 'none'; m.globalCompositeOperation = 'destination-in'; m.fillStyle = lg(m, 0, 470, 0, 940, [[0, 'rgba(0,0,0,.12)'], [.5, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,1)']]); m.fillRect(-1500, 0, 4000, 3000);
  return m; }
function caBeams(c, t){ c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(16px)';
  for (const [sx, sy, ax, ay, t0] of CA_L){ const k = caOn(t, t0); if (k <= 0) continue; const a = Math.atan2(ay - sy, ax - sx), D = Math.hypot(ax - sx, ay - sy)*1.9;
    for (const [sp, al] of [[.3, .026], [.16, .036], [.06, .05]]){ const g = c.createRadialGradient(sx, sy, 0, sx, sy, D); g.addColorStop(0, `rgba(255,236,206,${al*k})`); g.addColorStop(1, 'rgba(255,236,206,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(sx, sy); c.arc(sx, sy, D, a - sp, a + sp); c.closePath(); c.fill(); }
    c.filter = 'none'; const r = rng(Math.round(sx)); for (let i = 0; i < 26; i++){ const d = 300 + r()*D*.8, an = a + (r() - .5)*.6, x = sx + Math.cos(an)*d + Math.sin(t*.7 + i)*14, y = sy + Math.sin(an)*d - ((t*20 + r()*200) % 200);
      c.fillStyle = `rgba(255,240,214,${(.15 + .3*r())*k})`; c.beginPath(); c.arc(x, y, 1.5 + r()*3, 0, TAU); c.fill(); } c.filter = 'blur(16px)'; }
  c.restore(); }
// X-ray of the swallow, in the group's local frame: the deer's bones (gold), its skull and neck deep in the throat, and the snake's head
function caBonesOut(g, B){ g.lineCap = g.lineJoin = 'round';
  for (const [L] of SW_LEGS){ g.strokeStyle = B(.85); g.lineWidth = 11; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.fillStyle = B(1); for (const [x, y] of L.slice(0, 3)){ g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); } }
  g.strokeStyle = B(.9); g.lineWidth = 12; g.beginPath(); g.moveTo(30, -50); g.bezierCurveTo(120, -66, 240, -70, 330, -40); g.stroke();
  g.lineWidth = 6; for (let i = 0; i < 8; i++){ const x = 60 + i*22; g.beginPath(); g.moveTo(x, -62); g.bezierCurveTo(x + 18, -10, x + 10, 50, x - 6, 84 - i*3); g.stroke(); }
  g.fillStyle = B(.85); g.beginPath(); g.ellipse(300, -36, 46, 30, .3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(20, -60); g.lineTo(70, -40); g.lineTo(44, 70); g.lineTo(12, 64); g.closePath(); g.fill(); }
function caBonesIn(g, B){ g.lineCap = g.lineJoin = 'round';
  const NK = [[30, -44], [-6, -36], [-44, -28], [-82, -20], [-120, -12], [-156, -4], [-190, 6]];
  for (const [x, y] of NK){ g.fillStyle = B(.95); g.beginPath(); g.ellipse(x, y, 17, 12, .1, 0, TAU); g.fill(); g.fillStyle = B(.55); g.beginPath(); g.moveTo(x - 5, y - 9); g.lineTo(x + 3, y - 27); g.lineTo(x + 10, y - 8); g.closePath(); g.fill(); }
  g.save(); g.translate(-206, 16); g.rotate(-.55); g.scale(.85, .85);
  g.fillStyle = B(.95); g.beginPath(); g.moveTo(34, -36); g.bezierCurveTo(0, -50, -50, -42, -92, -24); g.lineTo(-166, -10); g.quadraticCurveTo(-182, 0, -166, 10); g.lineTo(-92, 16); g.bezierCurveTo(-40, 30, 10, 34, 38, 18); g.quadraticCurveTo(52, -8, 34, -36); g.closePath(); g.fill();
  g.fillStyle = 'rgba(6,24,42,.92)'; g.beginPath(); g.ellipse(-8, -12, 17, 14, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-124, -4, 16, 5, 0, 0, TAU); g.fill();
  g.strokeStyle = B(.9); g.lineWidth = 11; g.beginPath(); g.moveTo(22, 24); g.quadraticCurveTo(-60, 40, -156, 16); g.stroke();
  g.fillStyle = B(.8); for (let i = 0; i < 6; i++){ g.fillRect(-40 - i*14, 18, 9, 9); }
  g.restore(); }
function caX(g, t, glow){ const B = v => `rgba(255,226,150,${clamp(v*glow)})`;
  g.save(); swT(g); g.save(); g.shadowColor = `rgba(${XC.edge},1)`; g.shadowBlur = 20; g.fillStyle = 'rgba(11,34,54,.8)'; swDeer(g, t, {sil: true}); g.restore();
  g.strokeStyle = `rgba(${XC.edge},.7)`; g.lineWidth = 3; swBody(g); g.stroke();
  g.shadowColor = 'rgba(255,196,90,.95)'; g.shadowBlur = 16; caBonesOut(g, B); g.restore();
  pyX(g, swGeo(), {ribA: .35}, 1);
  g.save(); swT(g); g.save(); g.shadowColor = `rgba(${XC.edge},1)`; g.shadowBlur = 22; g.fillStyle = 'rgba(11,34,54,.5)'; g.strokeStyle = `rgba(${XC.edge},.95)`; g.lineWidth = 4;
  swHood(g); g.fill(); g.stroke(); swJaw(g); g.fill(); g.stroke(); g.restore();
  const XB = v => `rgba(${XC.bone},${v})`; g.lineCap = 'round'; g.strokeStyle = XB(.9); g.lineWidth = 9; g.beginPath(); SW_UPL.forEach(([x, y], i) => i ? g.lineTo(x + 4, y - 8) : g.moveTo(x + 4, y - 8)); g.stroke();
  g.beginPath(); SW_LOL.forEach(([x, y], i) => i ? g.lineTo(x, y + 8) : g.moveTo(x, y + 8)); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(-200, -120); g.lineTo(-150, -26); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.arc(-36, -152, 26, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-260, -150); g.bezierCurveTo(-200, -196, -80, -200, 40, -170); g.stroke();
  g.shadowColor = 'rgba(255,196,90,.95)'; g.shadowBlur = 18; caBonesIn(g, B); g.restore(); }
S.pCaught = (c, t) => {
  const K = [[16.54, 540, 1060, 1.0], [17.0, 540, 1060, 1.02, 'l'], [17.86, 540, 1060, 1.06, 'l'], [18.06, 480, 900, 2.1, 'b'], [18.34, 480, 900, 2.14, 'l'], [18.6, 420, 965, 1.7, 'o'],
    [19.52, 420, 965, 1.74, 'l'], [19.7, 600, 1240, 1.1, 'o'], [21.44, 600, 1240, 1.14, 'l']];
  const z = kf(t, K), shake = bump(t, 16.72, .2)*8 + bump(t, 19.82, .24)*16, CX = z[0] + Math.sin(t*59)*shake, CY = z[1] + Math.cos(t*43)*shake*.6;
  const lit = off('calit'); lit.save(); camera(lit, CX, CY, z[2]); swallowScene(lit, t, {e: .3, z: z[2], night: true, shd: {dx: 10*z[2], dy: -34*z[2], sx: 1.02, sy: 1.0, a: .5}}); lit.restore();
  c.drawImage(pool.calit, 0, 0);
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(22,30,58)'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); camera(c, CX, CY, z[2]); const m = caMask(c, t); c.restore();
  m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-in'; m.drawImage(pool.calit, 0, 0); m.globalCompositeOperation = 'source-atop'; m.fillStyle = 'rgba(255,214,160,.12)'; m.fillRect(0, 0, W, H);
  c.drawImage(pool.camask, 0, 0);
  // where the beams cross, the light burns hot; away from them it falls into the night
  c.save(); camera(c, CX, CY, z[2]); c.globalCompositeOperation = 'soft-light'; for (const [sx, sy, ax, ay, t0] of CA_L){ const k = caOn(t, t0); if (k <= 0) continue; const g = c.createRadialGradient(ax, ay, 20, ax, ay, 520); g.addColorStop(0, `rgba(255,236,200,${.16*k})`); g.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = g; c.fillRect(ax - 600, ay - 600, 1200, 1200); } c.restore();
  lowKey(c, 520, 1000, 1250, {m: .55, c0: 'rgb(255,250,240)', c1: 'rgb(214,200,186)', c2: 'rgb(40,44,66)'});
  c.save(); camera(c, CX, CY, z[2]); caBeams(c, t); c.restore();
  const sc = (wx, wy) => [(wx - CX)*z[2] + W/2, (wy - CY)*z[2] + H/2];
  const [ex, ey] = sc(...swW(-36, -152)); spark(c, ex, ey, 60*z[2]*(.5 + .5*bump(t, 16.6, .5) + bump(t, 18.08, .4)), .5 + .5*bump(t, 16.6, .5));
  // the tape: tail to snout, 15 ft
  const mu = seg(t, 17.04, 17.86), ta = 1 - seg(t, 17.9, 18.1);
  if (mu > 0 && ta > 0){ const {G, tot} = swGeo(), sH = tot*(1 - mu); c.save(); camera(c, CX, CY, z[2]); c.globalAlpha = ta; c.strokeStyle = 'rgba(255,205,90,.95)'; c.lineWidth = 9; c.lineCap = 'round'; c.shadowColor = 'rgba(255,205,90,.9)'; c.shadowBlur = 14;
    c.beginPath(); let f = true; for (let i = G.length - 1; i >= 0; i--){ if (G[i].s < sH) break; const p = G[i], o = -p.r*.15; f ? c.moveTo(p.x + p.nx*o, p.y + p.ny*o) : c.lineTo(p.x + p.nx*o, p.y + p.ny*o); f = false; } c.stroke();
    for (let k = 0; k <= 15; k++){ const s = tot*(1 - k/15); if (s < sH - 1) break; const p = at(G, s), L = k % 5 ? 22 : 44; c.lineWidth = k % 5 ? 5 : 8; c.beginPath(); c.moveTo(p.x - p.nx*L, p.y - p.ny*L); c.lineTo(p.x + p.nx*L, p.y + p.ny*L); c.stroke(); }
    c.restore(); }
  num(c, String(Math.round(15*mu)), 540, 330, 240, 'gold', tin(t, 17.04, .2)*ta);
  // X-ray lens over the throat
  const lu = seg(t, 18.36, 18.62)*(1 - seg(t, 19.5, 19.66)); if (lu > 0){ c.save(); camera(c, CX, CY, z[2]); const [lx, ly] = swW(-140, 10);
    lens(c, lx, ly, 300/z[2]*backOut(lu), g => caX(g, t, .75 + .5*bump(t, 18.94, .5))); c.restore(); }
  // 77: the weight drops in front of it, its shadow closing in, dust
  const KX = 640, KY = 1740, fu = clamp((t - 19.5)/.3), dy = -1300*(1 - fu*fu), land = t > 19.8 ? Math.exp(-(t - 19.8)*7)*Math.sin((t - 19.8)*30) : 0;
  if (t > 19.46){ c.save(); camera(c, CX, CY, z[2]);
    c.save(); c.filter = 'blur(10px)'; c.fillStyle = `rgba(0,0,0,${.2 + .45*fu})`; c.beginPath(); c.ellipse(KX, KY + 150, 170*(2.2 - 1.2*fu), 34*(2.2 - 1.2*fu), 0, 0, TAU); c.fill(); c.restore();
    c.save(); c.translate(KX, KY + 170 + dy); c.scale(1 + .1*land, 1 - .1*land); c.translate(-KX, -KY - 170); kettle(c, KX, KY, .9, '77', tin(t, 19.46, .05)); c.restore();
    if (t > 19.8){ const u = clamp((t - 19.8)/.8), r = rng(77); for (let i = 0; i < 30; i++){ const a = Math.PI + r()*Math.PI, d = (60 + r()*260)*easeOut(u); c.fillStyle = `rgba(200,180,150,${.5*(1 - u)})`;
      c.beginPath(); c.arc(KX + Math.cos(a)*d*1.6, KY + 150 + Math.sin(a)*d*.5, 6 + r()*14, 0, TAU); c.fill(); } }
    c.restore(); }
  flash(c, t, 16.70, .35, .18, '255,240,220'); speed(c, 500, 900, .6*bump(t, 17.86, .35), 21); flash(c, t, 19.8, .3, .25);
  END(c, t);
};

// ===================================================================== 21.44–25.23 "In three days, its heart grows 40% bigger to digest it."
// from above at dawn: three days race past, the sun swinging the python's long shadow round it like a sundial (1, 2, 3); crash zoom on its chest,
// the picture turns to X-ray: a big anatomical heart (two atria, the ventricle, the aortic arches) beating; it swells 40% past a dashed outline of its old
// size; the camera slides to the meal, the deer's bones dissolve
const HT = {pts: [[540, 640], [550, 860], [575, 1080], [600, 1300], [625, 1500], [560, 1680], [400, 1800], [420, 1980], [650, 2080], [900, 2140]], R: 46, n: 150};
const htGeo = bu => pyGeo({...HT, tail: .66, bulge: [{u: .37, a: 1.6*bu, w: .075, lump: .06}]});
let HTG0 = null; const htGeo0 = () => HTG0 || (HTG0 = htGeo(1));
function htDay(t){ const d = clamp((t - 21.44)/1.02)*3, k = Math.min(2, Math.floor(d)), f = d - k; return {d, k, f}; }   // 3 days in 1.02 s, f: 0 sunrise … .62 sunset … 1
function htHeart(c, x, y, s, o = {}){ const b = o.beat || 0, gl = o.glow ?? 1, t = o.t || 0; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(s*(1 + .035*b), s*(1 + .055*b));
  c.lineCap = c.lineJoin = 'round';
  const tube = (P, w, c0, c1) => { c.strokeStyle = c0; c.lineWidth = w; c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]); c.stroke();
    c.strokeStyle = c1; c.lineWidth = w*.28; c.beginPath(); c.moveTo(P[0][0] - w*.18, P[0][1]); c.bezierCurveTo(P[1][0] - w*.18, P[1][1], P[2][0] - w*.18, P[2][1], P[3][0] - w*.18, P[3][1]); c.stroke(); };
  c.save(); c.shadowColor = `rgba(255,60,90,${.9*gl})`; c.shadowBlur = 46;
  // the two aortic arches loop out from the base and run back behind the heart; the pulmonary trunk and the caval veins (blue)
  tube([[-14, -70], [-30, -200], [-150, -210], [-150, -60]], 34, '#C8324A', 'rgba(255,190,190,.6)'); tube([[-150, -60], [-150, 40], [-120, 160], [-90, 300]], 30, '#A82840', 'rgba(255,170,170,.4)');
  tube([[26, -70], [46, -210], [160, -200], [150, -50]], 30, '#D23C52', 'rgba(255,200,200,.6)'); tube([[150, -50], [150, 60], [120, 170], [90, 300]], 26, '#A82840', 'rgba(255,170,170,.4)');
  c.restore();
  c.save(); c.shadowColor = `rgba(90,140,255,${.8*gl})`; c.shadowBlur = 30;
  tube([[8, -60], [6, -160], [-6, -240], [-2, -330]], 30, '#4E6ED8', 'rgba(200,214,255,.6)'); tube([[-70, -110], [-90, -200], [-60, -280], [-70, -340]], 24, '#3E58B8', 'rgba(190,206,255,.5)');
  tube([[-60, 120], [-110, 180], [-110, 260], [-120, 340]], 26, '#3E58B8', 'rgba(190,206,255,.45)');
  c.restore();
  // the atria: wrinkled, darker
  const atrium = (cx, cy, rx, ry, a0) => { c.beginPath(); for (let i = 0; i <= 40; i++){ const a = i/40*TAU, r = 1 + .06*Math.sin(a*7 + a0) + .03*Math.sin(a*13); const X = cx + Math.cos(a)*rx*r, Y = cy + Math.sin(a)*ry*r; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath();
    const g = c.createRadialGradient(cx - rx*.3, cy - ry*.35, 4, cx, cy, Math.max(rx, ry)*1.1); g.addColorStop(0, '#E8708A'); g.addColorStop(.55, '#A82C4E'); g.addColorStop(1, '#5A0E28'); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(70,6,24,.45)'; c.lineWidth = 3; for (let k = 1; k < 4; k++){ c.beginPath(); c.ellipse(cx, cy, rx*k/4.2, ry*k/4.2, .2, Math.PI*1.1, Math.PI*1.9); c.stroke(); } };
  c.save(); c.shadowColor = `rgba(255,60,100,${.7*gl})`; c.shadowBlur = 30; atrium(-62, -86, 70, 56, 1); atrium(58, -80, 56, 48, 3); c.restore();
  // the ventricle: a muscular cone, the apex toward the tail
  const V = q => { q.beginPath(); q.moveTo(-86, -40); q.bezierCurveTo(-96, 40, -50, 170, 8, 236); q.bezierCurveTo(60, 170, 98, 40, 88, -36); q.bezierCurveTo(50, -66, -40, -68, -86, -40); q.closePath(); };
  c.save(); c.shadowColor = `rgba(255,60,90,${gl})`; c.shadowBlur = 56; V(c); const vg = c.createRadialGradient(-28, 10, 8, 0, 60, 230); vg.addColorStop(0, '#FFB0B6'); vg.addColorStop(.35, '#EE5068'); vg.addColorStop(.75, '#B01E3E'); vg.addColorStop(1, '#5E0A22'); c.fillStyle = vg; c.fill(); c.restore();
  c.save(); V(c); c.clip(); c.strokeStyle = 'rgba(110,8,30,.32)'; c.lineWidth = 4; for (let k = -6; k <= 6; k++){ c.beginPath(); c.moveTo(k*15, -50); c.bezierCurveTo(k*15 + 30, 40, k*10 + 20, 140, 8, 236); c.stroke(); }
  c.fillStyle = lg(c, 90, -60, -90, 200, [[0, 'rgba(0,0,0,0)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(40,0,10,.45)']]); c.fillRect(-100, -70, 200, 320); c.restore();
  c.strokeStyle = '#F6D88E'; c.lineWidth = 9; c.beginPath(); c.moveTo(6, -54); c.bezierCurveTo(-14, 40, -10, 150, 8, 226); c.stroke();
  c.strokeStyle = 'rgba(255,224,160,.75)'; c.lineWidth = 3.5; for (const [y0, sd] of [[20, -1], [70, 1], [120, -1], [160, 1]]){ c.beginPath(); c.moveTo(-6, y0); c.quadraticCurveTo(sd*30, y0 + 16, sd*54, y0 + 44); c.stroke(); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(6px)'; c.fillStyle = `rgba(255,236,236,${.35 + .2*b})`; c.beginPath(); c.ellipse(-40, 30, 22, 54, .2, 0, TAU); c.fill(); c.restore();
  c.restore(); }
function htOutline(c, x, y, s, rot){ c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.beginPath(); c.moveTo(-86, -40); c.bezierCurveTo(-96, 40, -50, 170, 8, 236); c.bezierCurveTo(60, 170, 98, 40, 88, -36);
  c.bezierCurveTo(50, -66, -40, -68, -86, -40); c.closePath(); c.ellipse(-62, -86, 70, 56, 0, 0, TAU); c.moveTo(114, -80); c.ellipse(58, -80, 56, 48, 0, 0, TAU); c.restore(); }
S.pHeart = (c, t) => {
  const G0 = htGeo0().G, tot = htGeo0().tot, hp = at(G0, tot*.13), ml = at(G0, tot*.37), hr = Math.atan2(hp.ty, hp.tx) - Math.PI/2;
  const dig = seg(t, 24.3, 25.1), bu = 1 - .7*dig, geo = dig > 0 ? htGeo(bu) : htGeo0();
  const K = [[21.44, 600, 1240, 1.04], [22.42, 600, 1240, 1.1, 'l'], [22.64, hp.x, hp.y + 30, 3.2, 'b'], [24.1, hp.x, hp.y + 30, 3.3, 'l'], [24.5, ml.x, ml.y, 2.0, 'o'], [25.23, ml.x, ml.y, 2.1, 'l']];
  const z = kf(t, K), shake = bump(t, 22.64, .2)*10 + bump(t, 23.1, .2)*8, CX = z[0] + Math.sin(t*57)*shake, CY = z[1] + Math.cos(t*41)*shake*.6;
  const {d, k, f} = htDay(t), u = clamp(f/.76), dl = d >= 3 ? 1 : f < .76 ? Math.pow(Math.sin(Math.PI*u), .5) : 0;
  // the sun: rises at the right, sets at the left; the shadow swings round, long at dawn and dusk; day 3 stops at a low evening light
  const sunU = d >= 3 ? .84 : u, L = 30 + 260*(1 - Math.sin(Math.PI*sunU)), sdx = -Math.cos(Math.PI*sunU)*L, sdy = Math.sin(Math.PI*sunU)*L*.45 + 10, sA = d >= 3 ? .55 : .62*dl;
  const pyO = {geo, t, seed: 8, shadow: false, head: {s: .9, tongue: Math.max(0, Math.sin(t*3))}};
  c.save(); camera(c, CX, CY, z[2]);
  groundTop(c, 73);
  if (sA > .01) shadowOf(c, g => { g.fillStyle = '#000'; bodyPath(g, geo.G); g.fill(); const h = geo.G[0]; g.beginPath(); g.ellipse(h.x - h.tx*30, h.y - h.ty*30, 40, 40, 0, 0, TAU); g.fill(); }, {dx: sdx*z[2], dy: sdy*z[2], blur: 3 + L*.04, a: Math.min(.85, sA*1.35), col: 'rgb(10,8,6)'});
  python(c, pyO);
  c.restore();
  // the light of the hour: gold at dawn and dusk, white at noon, deep blue at night
  const dayCol = mixRGB(mixRGB('255,160,100', '255,248,236', Math.sin(Math.PI*sunU)), '44,60,110', 1 - dl);
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${dayCol})`; c.fillRect(0, 0, W, H); c.restore();
  if (d < 3 && f > .76){ const nk = Math.sin(Math.PI*clamp((f - .76)/.24)); c.save(); c.globalCompositeOperation = 'lighter'; const r = rng(k + 3); for (let i = 0; i < 40; i++){ c.fillStyle = `rgba(200,255,140,${.5*nk*r()})`; c.beginPath(); c.arc(r()*W, r()*H, 2 + 3*r(), 0, TAU); c.fill(); } c.restore(); }
  if (dl > 0){ const gx = lerp(1220, -140, sunU), gy = 60 + 260*(1 - Math.sin(Math.PI*sunU)); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(gx, gy, 10, gx, gy, 900);
    g.addColorStop(0, `rgba(255,236,190,${.55*dl})`); g.addColorStop(.3, `rgba(255,190,120,${.2*dl})`); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    rays(c, gx, gy, Math.atan2(1100 - gy, 560 - gx) - .5, Math.atan2(1100 - gy, 560 - gx) + .5, 14, 2400, t, {a: .07*dl, seed: 4}); }
  if (d >= 3) lowKey(c, 900, 500, 1600, {m: .5, c2: 'rgb(36,34,52)'});
  // the X-ray takes over from the chest outward
  const xr = easeOut(seg(t, 22.58, 22.86)); if (xr > 0){ const [hx, hy] = [(hp.x - CX)*z[2] + W/2, (hp.y - CY)*z[2] + H/2];
    c.save(); c.beginPath(); c.arc(hx, hy, 2700*xr, 0, TAU); c.clip(); c.fillStyle = '#06182A'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,190,255,.07)'; c.lineWidth = 2; for (let x = 0; x < W; x += 60){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 60){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    camera(c, CX, CY, z[2]);
    pyX(c, geo, {ribA: .3, inside: q => { q.save(); q.translate(ml.x, ml.y); q.rotate(Math.atan2(ml.ty, ml.tx)); q.globalAlpha = 1 - .9*dig; q.shadowColor = 'rgba(255,200,110,.9)'; q.shadowBlur = 16;
      deerBones(q, {x: 0, y: 105*.62, s: .62, lie: 1, B: v => `rgba(255,232,170,${v})`}); q.restore();
      if (dig > 0){ const r = rng(5); q.save(); q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++){ const a = r()*TAU, dd = r()*150, ph = (t*1.4 + r()) % 1;
        q.fillStyle = `rgba(${r() > .5 ? '190,255,140' : '255,220,140'},${.6*dig*(1 - ph)})`; q.beginPath(); q.arc(ml.x + Math.cos(a)*dd, ml.y + Math.sin(a)*dd*.6 - ph*50, 4 + 12*ph, 0, TAU); q.fill(); } q.restore(); } }}, 1);
    const grow = backOut(clamp((t - 23.06)/.5)), sc = .32*(1 + .25*grow), beat = Math.pow(Math.max(0, Math.sin((t - 22.6)*Math.PI*2.6)), 5);
    htHeart(c, hp.x, hp.y, sc, {beat, t, rot: hr, glow: .8 + .4*beat});
    if (t > 23.06){ c.save(); c.strokeStyle = `rgba(255,255,255,${.85*tin(t, 23.06, .15)})`; c.lineWidth = 3/z[2]*2; c.setLineDash([14/z[2]*2, 10/z[2]*2]); c.lineDashOffset = -t*40; htOutline(c, hp.x, hp.y, .32, hr); c.stroke(); c.restore(); }
    c.restore(); c.save(); c.strokeStyle = 'rgba(170,225,255,.9)'; c.shadowColor = 'rgba(140,220,255,1)'; c.shadowBlur = 24; c.lineWidth = 8; if (xr < 1){ c.beginPath(); c.arc(hx, hy, 2700*xr, 0, TAU); c.stroke(); } c.restore();
    ringAt(c, hx, hy, t, 22.62, 300, '255,120,140', .6); ringAt(c, hx, hy, t, 23.1, 380, '255,205,90', .6); }
  for (let j = 0; j < 3; j++){ const tj = 21.44 + j*.34; num(c, String(j + 1), 800, 360, 260, 'gold', tin(t, tj, .12)*(j === 2 ? 1 : 1 - seg(t, tj + .32, tj + .34))*(1 - seg(t, 22.5, 22.62))); }
  num(c, '+40%', 540, 340, 220, 'gold', tin(t, 23.06, .25)*(1 - seg(t, 24.0, 24.2)));
  speed(c, 540, 960, .6*bump(t, 22.62, .35), 23); flash(c, t, 22.62, .35, .25, '255,190,200'); flash(c, t, 23.1, .25, .2);
  END(c, t, {n: 10});
};

// ===================================================================== 25.23–26.90 "But none of these pythons should be here." the globe turns from their home
// (glowing gold) to the swamp; a giant python is coiled round it like a ring, its head rising from behind to loom over the pin; its shadow on the globe
const HRG = {cx: 540, cy: 990, a: 610, b: 230, tau: -.3};
const hrE = ph => { ph *= Math.PI/180; const ct = Math.cos(HRG.tau), st = Math.sin(HRG.tau), x = HRG.a*Math.cos(ph), y = HRG.b*Math.sin(ph); return [HRG.cx + x*ct - y*st, HRG.cy + x*st + y*ct]; };
const hrArc = (a0, a1, n) => { const P = []; for (let i = 0; i <= n; i++) P.push(hrE(lerp(a0, a1, i/n))); return P; };
let HRB = null; const hrBack = () => HRB || (HRB = pyGeo({pts: hrArc(175, 345, 12), R: 64, n: 90, tail: .4}));
function hrHead(t){ const u = easeOut(seg(t, 25.4, 26.25)), lu = backOut(clamp((t - 26.6)/.22))*(1 - .5*seg(t, 26.8, 26.9));
  return {x: lerp(1260, 850, u) - 26*lu, y: lerp(1000, 590, u) + 30*lu, s: 1.28, rot: lerp(-.3, -.85, u) - .06*lu, ja: 0, tongue: bump(t, 26.1, .5) + bump(t, 26.7, .3), glint: bump(t, 26.3, .4) + bump(t, 26.66, .4)}; }
function hrFront(h){ const J = [h.x + (176*Math.cos(h.rot) - 4*1.14*Math.sin(h.rot))*h.s, h.y + (176*Math.sin(h.rot) + 4*1.14*Math.cos(h.rot))*h.s], dx = Math.cos(h.rot), dy = Math.sin(h.rot);
  const pts = [J, [J[0] + dx*130, J[1] + dy*130 + 40], [1150, 760], hrE(10), hrE(40), hrE(70), hrE(100), hrE(130), hrE(160), hrE(186)];
  return geoN({pts, R: 66, n: 110, tail: 1, bulge: [{u: 0, a: -.12, w: .1}]}); }
S.pHere = (c, t) => {
  const sp = easeInOut(seg(t, 25.3, 26.45)), l0 = lerp(100, 279.1, sp), p0 = lerp(16, 27, sp), R = 430, GX = 540, GY = 960;
  const z = kf(t, [[25.23, 540, 960, 1.16], [25.45, 540, 960, 1.0, 'o'], [26.5, 540, 960, 1.02, 'l'], [26.66, 570, 890, 1.34, 'b'], [26.9, 570, 890, 1.37, 'l']]);
  const h = hrHead(t), fg = hrFront(h), ho = {t, flip: true, rot: h.rot, ja: h.ja, tongue: h.tongue, glint: h.glint, look: .5, sy: 1.14};
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#040A1C'], [1, '#0A1A36']]); c.fillRect(0, 0, W, H); stars(c, t);
  c.save(); camera(c, z[0], z[1], z[2]);
  python(c, {geo: hrBack(), t, seed: 31, noHead: true, shadow: false}); c.save(); c.globalCompositeOperation = 'multiply'; bodyPath(c, hrBack().G); c.fillStyle = 'rgb(90,96,130)'; c.fill(); c.restore();
  globe(c, GX, GY, R, l0, p0, {range: 1 - .5*sp, trail: sp > 0 ? [0, sp] : null});
  shadowOf(c, g => { g.fillStyle = '#000'; bodyPath(g, fg.G); g.fill(); headSide(g, h.x, h.y, h.s, {...ho, sil: true}); }, {dx: -60*z[2], dy: 80*z[2], blur: 10, a: .62, col: 'rgb(2,6,16)', clip: q => q.arc(GX, GY, R, 0, TAU)});
  python(c, {geo: fg, t, seed: 32, noHead: true, shadow: false});
  headSide(c, h.x, h.y, h.s, ho);
  c.restore();
  lowKey(c, 820, 420, 1700, {m: .5, c1: 'rgb(200,196,214)', c2: 'rgb(30,36,64)'});
  c.save(); camera(c, z[0], z[1], z[2]);
  rimLit(c, q => bodyPath(q, fg.G), -8, 11, 'rgba(160,214,255,.6)', {op: 'lighter', blur: 3, cut: g => { g.fillStyle = '#000'; headSide(g, h.x, h.y, h.s, {...ho, sil: true}); }});
  headSide(c, h.x, h.y, h.s, {...ho, rimOnly: true, rim: 'rgba(170,220,255,.75)', rimD: [3.5, 5]});
  const [fx, fy, fc] = proj(-80.9, 25.9, l0, p0, R); if (fc > 0){ ringAt(c, GX + fx, GY + fy, t, 26.64, 200, '255,90,70', .6); pin(c, GX + fx, GY + fy, 1.1, tin(t, 26.5, .2)); }
  c.restore();
  flash(c, t, 26.62, .3, .22, '255,210,200');
  END(c, t, {n: 6, col: '170,210,255'});
};

Object.assign(ANI.scenes, S);
window.PYART = {python, pyGeo, deer, headTop};
})();
