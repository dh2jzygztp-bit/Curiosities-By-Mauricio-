'use strict';
// =====================================================================
//  TORTOISE ART: Fernanda, the Fernandina Island giant tortoise, and the scenes of her Short.
//  Illustrated-documentary look of a Historias Bestiales Short (REFERENCIA_HB.md, ESTILO_ILUSTRADO.md):
//  soft realistic animal (no comic outline), warm key light from the top-right corner, depth of field,
//  numbers are the only text in the picture. Its own identity, so it looks like no other short of the channel:
//   - bright Galápagos midday: black basalt lava, turquoise sea, golden scrub, a smoking shield volcano
//   - a gold count of the known tortoises that comes back (1 → 2 → 2–3)
//   - binocular circles (the rangers' search) that open and close the story; the last frame is frame 0 (loop)
//   - anatomical crash zooms: the museum male's skeleton, skin → cell → DNA, her beating heart, her eye,
//     the bones of a foot inside a footprint
//  Scenes read the absolute time `t` of the voice (../fernandina-tortoise/words.json), so beats land on words.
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

// ------------------------------------------------------------ the tortoise (side view, facing right, ground at y = 0)
//  Shell from x = -275 to +215, about 250 tall; the head reaches x ≈ +350 with the neck out.
//  o: x y s t flip alpha pal sd(0..1 saddle-backed shell, the male) neck(0..1 stretched out) walk(phase) wa(0..1 walking)
//     lid(0..1 eye shut) ha(head tilt) gy(0..1 greyed out) noShadow
const PF = {sh0:'#56493A', sh1:'#8C795D', sh2:'#231C15', seam:'#17110C', ring:'#2E241A', sk0:'#AC9F86', sk1:'#7C705C', sk2:'#4B4337', claw:'#2C251E', eye:'#2A1A0E'};
const PM = {sh0:'#8C7859', sh1:'#BBA37E', sh2:'#5C4C38', seam:'#3F3326', ring:'#5E4E3A', sk0:'#B29E7C', sk1:'#8C785A', sk2:'#62523C', claw:'#4A3E30', eye:'#16110C'};
function tGeo(o = {}){
  const sd = o.sd || 0, n = clamp(o.neck ?? .6), wa = o.wa || 0, ph = o.walk || 0, t = o.t || 0;
  const ex = u => -30 + 245*u;
  const edge = u => -78 - 22*Math.pow(clamp((u - .15)/.85), 2) - sd*125*Math.pow(clamp((u - .25)/.75), 1.5) + 8*Math.pow(clamp((-u - .55)/.45), 2);
  const top = u => { const w = u + .12*(1 - u*u); return edge(u) - (252 - sd*30)*Math.pow(Math.max(0, 1 - w*w), .55); };
  const shell = [];
  for (let i = 0; i <= 44; i++){ const u = -1 + 2*i/44; shell.push([ex(u), top(u)]); }
  for (let i = 44; i >= 0; i--){ const u = -1 + 2*i/44; shell.push([ex(u), edge(u)]); }
  const B = [ex(.8), -118];
  const hxp = lerp(B[0] + 80, B[0] + 180, n), hyp = lerp(B[1] + 6, B[1] - 104 - sd*72, n) + Math.sin(t*1.3)*3*n, ha = lerp(.24, .03, n) + (o.ha || 0);
  const Hb = [hxp - 42*Math.cos(ha), hyp - 42*Math.sin(ha) + 4], Cq = [lerp(B[0], Hb[0], .72), lerp(B[1], Hb[1], .1)];
  const q = f => { const a = 1 - f; return [a*a*B[0] + 2*a*f*Cq[0] + f*f*Hb[0], a*a*B[1] + 2*a*f*Cq[1] + f*f*Hb[1]]; };
  const lo = [], up = [];
  for (let i = 0; i <= 14; i++){ const f = i/14, p = q(f), p1 = q(Math.max(0, f - .02)), p2 = q(Math.min(1, f + .02)), dx = p2[0] - p1[0], dy = p2[1] - p1[1], d = Math.hypot(dx, dy) || 1, w = lerp(50, 30, f);
    lo.push([p[0] - dy/d*w, p[1] + dx/d*w]); up.push([p[0] + dy/d*w, p[1] - dx/d*w]); }
  const neck = lo.concat(up.reverse());
  const sw = k => Math.sin(ph + k)*wa, lift = k => Math.max(0, Math.cos(ph + k))*wa;
  const legs = [
    {far:1, a:[ex(.56), -98], b:[ex(.6) + 16*sw(Math.PI), -50 - 9*lift(Math.PI)], r0:30, r1:34, n:5},
    {far:1, a:[ex(-.56), -88], b:[ex(-.58) + 12*sw(0), -52 - 7*lift(0)], r0:34, r1:36, n:4},
    {far:0, a:[ex(.72), -102], b:[ex(.76) + 16*sw(0), -34 - 9*lift(0)], r0:34, r1:38, n:5},
    {far:0, a:[ex(-.7), -90], b:[ex(-.74) + 12*sw(Math.PI), -36 - 7*lift(Math.PI)], r0:38, r1:40, n:4},
  ];
  return {sd, ex, edge, top, shell, neck, q, B, head:{hx:hxp, hy:hyp, ha}, legs, bob:-Math.abs(Math.sin(ph))*5*wa, tail:[[ex(-.97), -66], [ex(-1) - 34, -36]]};
}
// world position of a point given in head coordinates (default: the eye)
function headW(o, px = 22, py = -14){ const G = tGeo(o), {hx, hy, ha} = G.head, s = o.s || 1;
  const lx = hx + px*Math.cos(ha) - py*Math.sin(ha), ly = hy + px*Math.sin(ha) + py*Math.cos(ha) + G.bob;
  return [(o.x || 0) + (o.flip ? -lx : lx)*s, (o.y || 0) + ly*s]; }
function localW(o, lx, ly){ const s = o.s || 1; return [(o.x || 0) + (o.flip ? -lx : lx)*s, (o.y || 0) + ly*s]; }
function tLeg(c, L, col, dk){
  const k0 = mix(col('sk0'), '#1E1914', dk), k1 = mix(col('sk1'), '#1A1511', dk), k2 = mix(col('sk2'), '#110E0B', dk);
  capsule(c, L.a, L.b, L.r0, L.r1); c.fillStyle = lg(c, L.a[0] - L.r1, 0, L.a[0] + L.r1, 0, [[0, k2], [.55, k1], [.85, k0], [1, k1]]); F(c);
  c.save(); capsule(c, L.a, L.b, L.r0, L.r1); c.clip();
  const big = L.n === 5, rows = big ? 6 : 8, cols = big ? 3 : 4, len = L.b[1] - L.a[1];
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++){ const f = (i + .5)/rows, x = lerp(L.a[0], L.b[0], f) + (j - (cols - 1)/2 + (i % 2)*.5)*(L.r1*2/cols), y = L.a[1] + len*f, rr = big ? L.r1*.42 : L.r1*.3;
    c.fillStyle = `rgba(255,240,215,${.1*(1 - dk)})`; c.beginPath(); c.ellipse(x, y - rr*.2, rr*.8, rr*.5, 0, Math.PI, TAU); c.fill();
    c.strokeStyle = 'rgba(20,14,10,.3)'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(x, y, rr*.85, rr*.55, 0, .15, Math.PI - .15); c.stroke(); }
  c.restore();
  // flat elephant foot and short blunt claws at the front
  const py = L.b[1] + L.r1 - 9;
  c.fillStyle = k2; c.beginPath(); c.ellipse(L.b[0] + 4, py, L.r1*1.12, 11, 0, 0, TAU); c.fill();
  c.fillStyle = mix(col('claw'), '#0C0A08', dk); for (let i = 0; i < L.n; i++){ c.beginPath(); c.ellipse(L.b[0] + L.r1*(.25 + .17*i), py - 2 + i*1.2, 8, 6, .25, 0, TAU); c.fill(); }
}
const MARG = Array.from({length: 13}, (_, i) => -1 + i*2/12), COST = [-.96, -.55, -.12, .32, .9], VERT = [-.98, -.62, -.24, .14, .52, .98];
function tShell(c, G, col){
  const Y = (u, v) => lerp(G.edge(u), G.top(u), v);
  c.beginPath(); poly(c, G.shell); c.fillStyle = lg(c, 0, -330, 0, -70, [[0, col('sh1')], [.45, col('sh0')], [1, col('sh2')]]); c.fill();
  c.save(); c.beginPath(); poly(c, G.shell); c.clip();
  const scute = (ua, ub, va, vb) => { const pts = [];
    for (let i = 0; i <= 6; i++){ const u = lerp(ua, ub, i/6); pts.push([G.ex(u), Y(u, va)]); }
    for (let i = 6; i >= 0; i--){ const u = lerp(ua, ub, i/6); pts.push([G.ex(u), Y(u, vb)]); }
    let cx = 0, cy = 0; pts.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
    const at = k => pts.map(([x, y]) => [cx + (x - cx)*k, cy + (y - cy)*k]);
    const R = Math.max(8, ...pts.map(([x, y]) => Math.hypot(x - cx, y - cy)));
    const g = c.createRadialGradient(cx + R*.2, cy - R*.3, 2, cx, cy, R*1.1); g.addColorStop(0, col('sh1')); g.addColorStop(.6, col('sh0')); g.addColorStop(1, col('sh2'));
    c.beginPath(); poly(c, at(.97)); c.fillStyle = g; c.fill();
    c.save(); c.strokeStyle = col('ring'); c.globalAlpha *= .55; c.lineWidth = 2.4; for (const k of [.78, .58, .4]){ c.beginPath(); poly(c, at(k)); c.stroke(); } c.restore();
    c.fillStyle = 'rgba(255,236,200,.12)'; c.beginPath(); poly(c, at(.24)); c.fill();
    c.strokeStyle = col('seam'); c.lineWidth = 5; c.beginPath(); poly(c, pts); c.stroke(); };
  for (let i = 0; i < 12; i++) scute(MARG[i], MARG[i + 1], 0, .17);
  for (let i = 0; i < 4; i++) scute(COST[i], COST[i + 1], .17, .66);
  for (let i = 0; i < 5; i++) scute(VERT[i], VERT[i + 1], .66, 1.02);
  c.save(); c.fillStyle = texPat(c); c.globalAlpha *= .22; c.fillRect(-320, -420, 600, 400); c.restore();
  const kl = c.createRadialGradient(G.ex(.35), G.top(.35) - 30, 10, G.ex(.2), G.top(.2) + 40, 380); kl.addColorStop(0, 'rgba(255,230,180,.42)'); kl.addColorStop(1, 'rgba(255,230,180,0)'); c.fillStyle = kl; c.fillRect(-320, -420, 600, 400);
  c.fillStyle = lg(c, 0, -160, 0, -70, [[0, 'rgba(10,8,6,0)'], [1, 'rgba(10,8,6,.35)']]); c.fillRect(-320, -420, 600, 400);
  c.restore();
  c.beginPath(); poly(c, G.shell); c.strokeStyle = TOON ? '#000' : 'rgba(18,12,8,.55)'; c.lineWidth = TOON || 3; c.stroke();
}
function tNeck(c, G, col){
  c.beginPath(); poly(c, G.neck); c.fillStyle = lg(c, 0, G.head.hy - 40, 0, G.B[1] + 50, [[0, col('sk0')], [.5, col('sk1')], [1, col('sk2')]]); F(c);
  c.save(); c.beginPath(); poly(c, G.neck); c.clip(); c.strokeStyle = 'rgba(25,18,12,.2)'; c.lineWidth = 2.2;
  c.save(); c.strokeStyle = 'rgba(255,238,205,.16)'; c.lineWidth = 12; c.beginPath(); for (let i = 0; i <= 10; i++){ const p = G.q(i/10), w = lerp(50, 30, i/10); i ? c.lineTo(p[0] + 6, p[1] - w*.62) : c.moveTo(p[0] + 6, p[1] - w*.62); } c.stroke(); c.restore();
  for (let i = 1; i < 12; i++){ const f = (i + .35*Math.sin(i*2.7))/12, p = G.q(f), p2 = G.q(Math.min(1, f + .02)), a = Math.atan2(p2[1] - p[1], p2[0] - p[0]) + Math.PI/2, w = lerp(50, 30, f);
    c.beginPath(); c.moveTo(p[0] + Math.cos(a)*w, p[1] + Math.sin(a)*w); c.quadraticCurveTo(p[0] - 9, p[1], p[0] - Math.cos(a)*w, p[1] - Math.sin(a)*w); c.stroke(); }
  c.restore();
}
function tEye(c, x, y, r, col, lid){
  c.fillStyle = 'rgba(30,22,15,.55)'; c.beginPath(); c.ellipse(x, y + 1, r*1.55, r*1.3, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(x - r*.3, y - r*.3, 1, x, y, r); g.addColorStop(0, '#5A3A1E'); g.addColorStop(.6, col('eye')); g.addColorStop(1, '#0E0805'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x - r*.35, y - r*.4, r*.3, r*.22, -.5, 0, TAU); c.fill();
  if (lid > 0){ c.save(); c.beginPath(); c.arc(x, y, r*1.06, 0, TAU); c.clip(); c.fillStyle = col('sk1'); c.fillRect(x - r*1.2, y - r*1.2, r*2.4, r*2.4*clamp(lid)); c.restore();
    if (TOON){ const ly = y - r*1.06 + r*2.12*clamp(lid); c.strokeStyle = '#000'; c.lineWidth = TOON*.5; c.beginPath(); c.moveTo(x - r*1.02, ly); c.quadraticCurveTo(x, ly + r*.22, x + r*1.02, ly); c.stroke(); } }
  if (TOON){ c.strokeStyle = '#000'; c.lineWidth = TOON*.5; c.beginPath(); c.arc(x, y, r*1.06, 0, TAU); c.stroke(); }
  c.strokeStyle = 'rgba(25,18,12,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - r*.15, r*1.25, Math.PI*1.1, Math.PI*1.9); c.stroke();
}
function tHead(c, G, col, o){
  const {hx, hy, ha} = G.head;
  c.save(); c.translate(hx, hy); c.rotate(ha);
  const hp = () => { c.beginPath(); c.moveTo(-48, -24); c.bezierCurveTo(-22, -46, 34, -44, 58, -24); c.bezierCurveTo(70, -14, 72, 4, 62, 14); c.bezierCurveTo(44, 28, 4, 34, -40, 28); c.bezierCurveTo(-56, 20, -60, -10, -48, -24); c.closePath(); };
  hp(); c.fillStyle = lg(c, 0, -46, 0, 32, [[0, col('sk0')], [.6, col('sk1')], [1, col('sk2')]]); F(c);
  c.save(); hp(); c.clip(); c.strokeStyle = 'rgba(30,22,15,.3)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(-34, -34); c.lineTo(-12, -26); c.lineTo(10, -36); c.moveTo(-12, -26); c.lineTo(-8, -6); c.moveTo(10, -36); c.lineTo(30, -26); c.lineTo(48, -28); c.moveTo(30, -26); c.lineTo(36, -2); c.stroke();
  c.fillStyle = 'rgba(255,236,200,.2)'; c.beginPath(); c.ellipse(10, -34, 36, 8, 0, 0, TAU); c.fill();
  c.restore();
  c.fillStyle = 'rgba(60,48,34,.5)'; c.beginPath(); c.moveTo(60, -6); c.quadraticCurveTo(72, 2, 62, 14); c.quadraticCurveTo(54, 10, 56, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(25,18,12,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(64, 8); c.quadraticCurveTo(40, 18, 6, 14); c.quadraticCurveTo(-10, 12, -18, 18); c.stroke();
  c.fillStyle = 'rgba(20,14,10,.8)'; c.beginPath(); c.ellipse(60, -14, 3.5, 2.5, .3, 0, TAU); c.fill();
  tEye(c, 22, -14, 11*(o.eyeBig || 1), col, o.lid || 0);
  c.restore();
}
function tort(c, o = {}){
  const P = o.pal || PF, gy = o.gy || 0, col = k => gy ? mix(P[k], '#8E8B88', gy) : P[k], G = tGeo(o), s = o.s || 1;
  c.save(); c.translate(o.x || 0, o.y || 0); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s); c.globalAlpha *= o.alpha ?? 1;
  if (!o.noShadow){ c.save(); c.scale(1, .12); const sh = c.createRadialGradient(-20, 0, 20, -20, 0, 360); sh.addColorStop(0, 'rgba(15,12,10,.5)'); sh.addColorStop(1, 'rgba(15,12,10,0)'); c.fillStyle = sh; c.fillRect(-400, -360, 760, 720); c.restore(); }
  c.translate(0, G.bob);
  for (const L of G.legs) if (L.far) tLeg(c, L, col, .5);
  c.fillStyle = col('sk2'); c.beginPath(); c.moveTo(G.tail[0][0], G.tail[0][1] - 14); c.quadraticCurveTo(G.tail[1][0] + 10, G.tail[1][1] - 10, G.tail[1][0], G.tail[1][1]);
  c.quadraticCurveTo(G.tail[0][0] - 6, G.tail[0][1] + 18, G.tail[0][0] + 10, G.tail[0][1] + 12); c.closePath(); c.fill();
  c.fillStyle = mix(col('sh2'), '#0C0907', .3); c.beginPath(); c.roundRect(G.ex(-.82), -104, G.ex(.74) - G.ex(-.82), 62, 26); c.fill();
  for (const L of G.legs) if (!L.far) tLeg(c, L, col, 0);
  if (!o.noHead) tNeck(c, G, col); tShell(c, G, col); if (!o.noHead) tHead(c, G, col, o);
  c.restore();
}
// x-ray: the same silhouette, dark, with a glowing rim, the skeleton (the shell is bone, fused to the ribs and spine,
// the shoulder girdle sits INSIDE the ribcage) and, when alive, lungs and a beating heart.
const XCOLD = {edge:'150,215,255', fill:'#0B2236', bone:'220,240,255', core:'90,160,220'};
const XWARM = {edge:'255,196,104', fill:'#2B1707', bone:'255,236,205', core:'255,150,70'};
function heartShape(g, x, y, r){ g.beginPath(); g.moveTo(x, y + r*.95); g.bezierCurveTo(x - r*1.35, y + r*.2, x - r*1.1, y - r*.95, x - r*.25, y - r*.7);
  g.quadraticCurveTo(x, y - r*.6, x + r*.25, y - r*.75); g.bezierCurveTo(x + r*1.15, y - r*.95, x + r*1.3, y + r*.2, x, y + r*.95); g.closePath(); }
function xTort(c, o = {}){
  const g = off('xray'); g.setTransform(c.getTransform());
  const G = tGeo(o), T = o.tint || XCOLD, t = o.t || 0, s = o.s || 1, B = a => `rgba(${T.bone},${a})`;
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(o.flip ? -s : s, s); g.translate(0, G.bob);
  const pieces = [['p', G.shell], ['p', G.neck], ['h'], ...G.legs.filter(L => !L.far).map(L => ['l', L])];
  const shape = p => { g.beginPath(); if (p[0] === 'p') poly(g, p[1]); else if (p[0] === 'h'){ const {hx, hy, ha} = G.head; g.ellipse(hx + 6*Math.cos(ha), hy + 2, 64, 36, ha, 0, TAU); } else capsule(g, p[1].a, [p[1].b[0], p[1].b[1] + 8], p[1].r0, p[1].r1 + 4); };
  g.save(); g.shadowColor = `rgba(${T.edge},1)`; g.shadowBlur = 24; g.strokeStyle = `rgba(${T.edge},.95)`; g.lineWidth = 7; g.lineJoin = 'round'; for (const p of pieces){ shape(p); g.stroke(); } g.restore();
  g.fillStyle = T.fill; for (const p of pieces){ shape(p); g.fill(); }
  g.globalCompositeOperation = 'source-atop';
  const cg = g.createRadialGradient(G.ex(.2), -170, 10, G.ex(.2), -170, 360); cg.addColorStop(0, `rgba(${T.core},.38)`); cg.addColorStop(1, `rgba(${T.core},0)`); g.fillStyle = cg; g.fillRect(-420, -460, 900, 520);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // carapace bone and the ribs fused into it
  g.strokeStyle = B(.7); g.lineWidth = 11; g.beginPath(); poly(g, G.shell.map(([x, y]) => [-30 + (x + 30)*.92, -180 + (y + 180)*.9])); g.stroke();
  g.strokeStyle = B(.55); g.lineWidth = 9;
  for (let i = 0; i < 9; i++){ const u = -.82 + i*.205, x0 = G.ex(u), y0 = G.top(u) + 30, x1 = G.ex(u*1.06), y1 = G.edge(u) - 14; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(lerp(x0, x1, .5) + u*20, lerp(y0, y1, .5), x1, y1); g.stroke(); }
  g.fillStyle = B(.85); for (let i = 0; i < 12; i++){ const u = -.88 + i*.15; g.beginPath(); g.ellipse(G.ex(u), G.top(u) + 26, 10, 7, 0, 0, TAU); g.fill(); }
  for (let i = 0; i < 8; i++){ const f = (i + .5)/8, p = G.q(f), p2 = G.q(Math.min(1, f + .03)), a = Math.atan2(p2[1] - p[1], p2[0] - p[0]); g.save(); g.translate(p[0], p[1]); g.rotate(a); g.beginPath(); g.roundRect(-14, -8, 28, 16, 6); g.fill(); g.restore(); }
  { const {hx, hy, ha} = G.head; g.save(); g.translate(hx, hy); g.rotate(ha); g.strokeStyle = B(.78); g.lineWidth = 5;
    g.beginPath(); g.moveTo(-40, -18); g.bezierCurveTo(-16, -38, 34, -36, 54, -18); g.bezierCurveTo(64, -8, 62, 8, 54, 12); g.lineTo(0, 16); g.lineTo(-38, 10); g.closePath(); g.stroke();
    g.beginPath(); g.arc(22, -14, 13, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(56, 14); g.quadraticCurveTo(20, 30, -30, 22); g.stroke(); g.restore(); }
  g.lineWidth = 9; g.strokeStyle = B(.55); g.beginPath(); g.moveTo(G.ex(.58), G.top(.58) + 40); g.lineTo(G.ex(.72), -104); g.stroke();
  g.beginPath(); g.ellipse(G.ex(-.62), -128, 34, 22, -.4, 0, TAU); g.stroke();
  const bone = (a, b, w) => { g.strokeStyle = B(.7); g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.fillStyle = B(.75); for (const p of [a, b]){ g.beginPath(); g.arc(p[0], p[1], w*.85, 0, TAU); g.fill(); } };
  for (const L of G.legs) if (!L.far){ const m = [lerp(L.a[0], L.b[0], .5) + 8, lerp(L.a[1], L.b[1], .5)], f = [L.b[0], L.b[1] + 16]; bone(L.a, m, 11); bone(m, f, 9);
    for (let i = 0; i < L.n; i++){ const a = -.5 + i*.25; bone(f, [f[0] + Math.cos(a)*30 + 10, f[1] + Math.sin(a)*12 + 10], 4); } }
  if (o.alive){ const br = 1 + .05*Math.sin(t*2.4);
    g.fillStyle = 'rgba(255,150,170,.3)'; g.beginPath(); g.ellipse(G.ex(-.12), G.top(-.12) + 80, 170*br, 44*br, 0, 0, TAU); g.fill();
    const hb = o.beat ?? Math.pow(Math.max(0, Math.sin(t*7)), 2), hr = 34*(1 + .16*hb), x = G.ex(.38), y = -150;
    g.globalCompositeOperation = 'lighter'; const hg = g.createRadialGradient(x, y, 0, x, y, 150*(1 + .3*hb)); hg.addColorStop(0, `rgba(255,90,70,${.55 + .35*hb})`); hg.addColorStop(1, 'rgba(255,90,70,0)'); g.fillStyle = hg; g.fillRect(x - 200, y - 200, 400, 400);
    g.globalCompositeOperation = 'source-atop'; const h2 = g.createRadialGradient(x - 8, y - 10, 2, x, y, hr); h2.addColorStop(0, '#FFB3A6'); h2.addColorStop(.6, '#F0443A'); h2.addColorStop(1, '#8E1424'); g.fillStyle = h2; heartShape(g, x, y, hr); g.fill(); }
  g.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= o.alpha ?? 1; c.drawImage(pool.xray, 0, 0); c.restore();
}

// ------------------------------------------------------------ Galápagos: sky, sea, volcano, lava, scrub
function sky(c, hz, o = {}){
  c.fillStyle = lg(c, 0, hz - 1500, 0, hz, [[0, o.c0 || '#2C8FD4'], [.55, o.c1 || '#7CC2EC'], [1, o.c2 || '#D8EEF0']]); c.fillRect(-2500, hz - 4000, W + 5000, 4040);
  const sx = o.sx ?? 930, sy = o.sy ?? 140, s = c.createRadialGradient(sx, sy, 0, sx, sy, 1200);
  s.addColorStop(0, `rgba(255,244,214,${o.sun ?? .95})`); s.addColorStop(.18, `rgba(255,232,180,${.45*(o.sun ?? .95)})`); s.addColorStop(1, 'rgba(255,232,180,0)'); c.fillStyle = s; c.fillRect(-2500, hz - 4000, W + 5000, 4040);
  if (o.clouds !== false){ const r = rng(o.cseed || 12), t = o.t || 0; for (let i = 0; i < 6; i++){ const x = ((r()*2000 + t*(6 + r()*8)) % 2000) - 460, y = hz - 260 - r()*700, w = 160 + r()*220;
    for (let k = 0; k < 4; k++){ const px = x + (k - 1.5)*w*.42, py = y - Math.sin(k/3*Math.PI)*w*.18, R = w*(.34 + .12*Math.sin(k*2 + i)); const g = c.createRadialGradient(px, py, R*.1, px, py, R);
      g.addColorStop(0, `rgba(255,255,255,${.5*(o.cloudA ?? 1)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(px - R, py - R, R*2, R*2); } } }
}
function sea(c, hz, t){ c.fillStyle = lg(c, 0, hz - 44, 0, hz + 6, [[0, '#2BA9BC'], [1, '#6FCBCB']]); c.fillRect(-2500, hz - 44, W + 5000, 50);
  const r = rng(4); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 40; i++){ const x = r()*W*1.6 - W*.3, y = hz - 40 + r()*40, a = .5 + .5*Math.sin(t*3 + i*1.7); if (a < .55) continue; c.fillRect(x, y, 10 + r()*16, 2); } }
function plume(c, x, y, t, s = 1, o = {}){ c.save();
  for (let i = 0; i < 16; i++){ const p = (((t*.07 + i/16) % 1) + 1) % 1, px = x + (p*300 + Math.sin(i*2.3 + t*.4)*30)*s, py = y - p*560*s, R = (40 + p*200)*s, a = (1 - p)*Math.min(1, p*6)*.55*(o.smokeA ?? 1);
    const g = c.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(240,236,230,${a})`); g.addColorStop(.6, `rgba(214,208,202,${a*.6})`); g.addColorStop(1, 'rgba(214,208,202,0)'); c.fillStyle = g; c.fillRect(px - R, py - R, R*2, R*2); }
  if (o.glow){ c.globalCompositeOperation = 'lighter'; const R = 240*s, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,120,40,${.6*o.glow})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R*2, R*2); }
  c.restore(); }
function smooth(c, pts){ c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0])/2, (pts[i][1] + pts[i + 1][1])/2); c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); }
function volPath(c, cx, base, w, h){ const L = cx - w/2, R = cx + w/2, rim = w*.11; c.beginPath(); c.moveTo(L - 300, base + 4);
  c.bezierCurveTo(L + w*.18, base - h*.12, cx - rim*2.6, base - h*.92, cx - rim, base - h); c.quadraticCurveTo(cx, base - h*.95, cx + rim, base - h + 4);
  c.bezierCurveTo(cx + rim*2.6, base - h*.9, R - w*.18, base - h*.1, R + 300, base + 4); c.closePath(); }
// a broad shield volcano (Fernandina's La Cumbre): sunlit right flank, old dark flows, fresh glowing ones (o.glow), smoke
function volcano(c, cx, base, w, h, t, o = {}){
  const rim = w*.11;
  volPath(c, cx, base, w, h); c.fillStyle = lg(c, 0, base - h, 0, base, [[0, o.c0 || '#6A5E58'], [1, o.c1 || '#A0978D']]); c.fill();
  c.save(); volPath(c, cx, base, w, h); c.clip();
  c.fillStyle = lg(c, cx - w/2, 0, cx + w/2, 0, [[0, 'rgba(40,46,70,.28)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,222,170,.24)']]); c.fillRect(cx - w, base - h - 60, w*2, h + 70);
  const r = rng(o.seed || 5); c.lineCap = 'round'; c.lineJoin = 'round'; const flows = [];
  for (let i = 0; i < 10; i++){ const side = i % 2 ? 1 : -1, x0 = cx + side*(rim*.3 + r()*rim*1.2), len = .45 + r()*.55, pts = [[x0, base - h + 6]]; let x = x0, y = base - h + 6;
    for (let k = 0; k < 7; k++){ x += side*(.012 + r()*.03)*w*len; y += h*len/7; pts.push([x + Math.sin(k*1.7 + i)*w*.004, y]); } flows.push([pts, 8 + r()*22, r()]); }
  for (const [pts, lw, q] of flows){ c.strokeStyle = `rgba(38,32,30,${(.22 + q*.25)*(o.flowA ?? 1)})`; c.lineWidth = lw*w/1500; smooth(c, pts); c.stroke(); }
  if (o.glow){ c.save(); c.globalCompositeOperation = 'lighter'; flows.slice(0, 5).forEach(([pts, lw], j) => { const fl = .75 + .25*Math.sin(t*9 + j*2);
      const pp = pts.slice(0, 3 + Math.round(4*o.glow)); c.shadowColor = 'rgba(255,110,30,1)'; c.shadowBlur = 40; c.strokeStyle = `rgba(255,${100 + j*12},30,${.55*o.glow*fl})`; c.lineWidth = lw*1.1*w/1500 + 6; smooth(c, pp); c.stroke();
      c.shadowBlur = 0; c.strokeStyle = `rgba(255,${170 + j*10},70,${.7*o.glow*fl})`; c.lineWidth = lw*.45*w/1500 + 2; c.stroke(); c.strokeStyle = `rgba(255,236,170,${.55*o.glow*fl})`; c.lineWidth = lw*.14*w/1500 + 1; c.stroke(); }); c.restore(); }
  c.fillStyle = lg(c, 0, base - h*.55, 0, base, [[0, 'rgba(236,240,236,0)'], [1, `rgba(226,236,238,${o.haze ?? .3})`]]); c.fillRect(cx - w, base - h, w*2, h + 10);
  c.restore();
  if (o.smoke !== false) plume(c, cx, base - h + 10, t, o.smokeS || w/1500, o);
}
function ropes(c, hz, t, o = {}){ // ropy pahoehoe folds in perspective
  const r = rng(o.seed || 3), n = o.n ?? 90, depth = o.depth || 1150; c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const d = r(), y = hz + 8 + Math.pow(d, 1.6)*depth, sc = .15 + d*1.35, x = (o.x0 ?? -500) + r()*(o.xw ?? W + 1000), rot = (r() - .5)*.6, m = 3 + Math.floor(r()*3);
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc*.45);
    for (let k = 0; k < m; k++){ const rr = 50 + k*16; c.strokeStyle = 'rgba(18,16,15,.32)'; c.lineWidth = 7; c.beginPath(); c.arc(0, 6, rr, Math.PI*1.12, Math.PI*1.88); c.stroke();
      c.strokeStyle = `rgba(${o.hi || '220,208,190'},.3)`; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, rr, Math.PI*1.12, Math.PI*1.88); c.stroke(); }
    c.restore(); }
}
function ground(c, hz, t, o = {}){
  c.fillStyle = lg(c, 0, hz, 0, hz + (o.depth || 1150), [[0, o.c0 || '#968A7C'], [.12, o.c1 || '#6F665C'], [.55, o.c2 || '#47423D'], [1, o.c3 || '#2B2826']]); c.fillRect(-2500, hz, W + 5000, 4000);
  ropes(c, hz, t, o);
  const r = rng((o.seed || 3) + 50); for (let i = 0; i < 40; i++){ const d = r(), y = hz + 10 + Math.pow(d, 1.5)*(o.depth || 1150), x = -400 + r()*(W + 800), R = (3 + r()*8)*(.3 + d*1.6);
    c.fillStyle = 'rgba(20,18,16,.55)'; c.beginPath(); c.ellipse(x, y, R*1.4, R*.7, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(230,215,190,.35)'; c.beginPath(); c.ellipse(x + R*.3, y - R*.3, R*.6, R*.25, 0, 0, TAU); c.fill(); }
  c.fillStyle = lg(c, 0, hz, 0, hz + 240, [[0, `rgba(226,236,236,${o.haze ?? .34})`], [1, 'rgba(226,236,236,0)']]); c.fillRect(-2500, hz, W + 5000, 240);
}
function bush(c, x, y, s, seed, t = 0, o = {}){ const r = rng(seed); c.save(); c.translate(x, y); c.scale(s, s);
  const cols = o.dry ? ['#9E8F5A', '#CDB874', '#6F6340'] : ['#7E9A3E', '#BFC45C', '#4E6A2A'];
  for (let i = 0; i < 9; i++){ const bx = (r() - .5)*200, by = -r()*70 - 20, R = 34 + r()*40, sway = Math.sin(t*1.3 + i)*2;
    const g = c.createRadialGradient(bx + R*.3 + sway, by - R*.4, 4, bx, by, R); g.addColorStop(0, cols[1]); g.addColorStop(.6, cols[0]); g.addColorStop(1, cols[2]); c.fillStyle = g; c.beginPath(); c.arc(bx + sway, by, R, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(245,232,150,.5)'; for (let i = 0; i < 24; i++){ c.beginPath(); c.arc((r() - .5)*220, -20 - r()*110, 2 + r()*3, 0, TAU); c.fill(); }
  c.restore(); }
function tufts(c, x, y, s, seed, n = 14){ const r = rng(seed); c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const bx = (r() - .5)*420, by = (r() - .5)*50; for (let k = 0; k < 5; k++){ const a = -Math.PI/2 + (k - 2)*.28 + (r() - .5)*.2, L = 26 + r()*26; c.strokeStyle = r() > .5 ? '#C9BE62' : '#8EA046'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a)*L, by + Math.sin(a)*L); c.stroke(); } }
  c.restore(); }
// a green patch in the lava (a kipuka): o.part 'back' | 'front'
function patch(c, x, y, s, seed, t, part = 'back'){
  if (part === 'back'){ c.save(); c.translate(x, y); c.scale(s, s); const g = c.createRadialGradient(0, 0, 20, 0, 0, 380); g.addColorStop(0, 'rgba(120,112,70,.85)'); g.addColorStop(1, 'rgba(120,112,70,0)'); c.fillStyle = g; c.save(); c.scale(1, .28); c.beginPath(); c.arc(0, 0, 380, 0, TAU); c.fill(); c.restore(); c.restore();
    bush(c, x - 230*s, y - 30*s, s*.9, seed, t); bush(c, x + 250*s, y - 40*s, s*.8, seed + 1, t, {dry: true}); bush(c, x - 20*s, y - 70*s, s*.7, seed + 2, t); tufts(c, x, y - 10*s, s, seed + 3); }
  else { bush(c, x - 300*s, y + 40*s, s*.75, seed + 5, t); bush(c, x + 300*s, y + 50*s, s*.7, seed + 6, t, {dry: true}); tufts(c, x, y + 40*s, s*1.1, seed + 7, 10); }
}
function lavaCactus(c, x, y, s, seed){ const r = rng(seed); c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 6; i++){ const cx = (i - 2.5)*16 + (r() - .5)*10, h = 50 + r()*60, w = 15 + r()*5, lean = (r() - .5)*.3;
    c.save(); c.translate(cx, 0); c.rotate(lean); c.fillStyle = lg(c, -w, 0, w, 0, [[0, '#8E8A3E'], [.6, '#D8C96A'], [1, '#A99A48']]); c.beginPath(); c.roundRect(-w/2, -h, w, h, w/2); c.fill();
    c.strokeStyle = 'rgba(255,246,200,.6)'; c.lineWidth = 1.2; for (let k = 0; k < 8; k++){ const yy = -h + 6 + k*h/8; c.beginPath(); c.moveTo(-w/2, yy); c.lineTo(-w/2 - 5, yy - 3); c.moveTo(w/2, yy); c.lineTo(w/2 + 5, yy - 3); c.stroke(); }
    c.restore(); }
  c.restore(); }
function boulder(c, x, y, R, seed){ const q = rng(seed); c.beginPath(); c.moveTo(x - R*1.2, y);
  for (let i = 0; i <= 12; i++){ const a = Math.PI + i/12*Math.PI, rr = R*(.82 + q()*.28); c.lineTo(x + Math.cos(a)*rr*1.2, y + Math.sin(a)*rr*.8); } c.closePath();
  c.fillStyle = lg(c, x - R, y - R, x + R, y, [[0, '#2A2725'], [.7, '#4A4542'], [1, '#6E645A']]); c.fill(); }
function ridge(c, y){ c.beginPath(); c.moveTo(-600, y + 70); c.bezierCurveTo(80, y - 40, 350, y + 24, 560, y - 6); c.bezierCurveTo(800, y - 40, 1000, y + 30, 1700, y - 20); c.lineTo(1700, 3000); c.lineTo(-600, 3000); c.closePath();
  c.fillStyle = lg(c, 0, y - 40, 0, y + 520, [[0, '#8A7B6A'], [.12, '#4A423B'], [1, '#1E1B19']]); F(c);
  c.save(); c.clip(); ropes(c, y - 10, 0, {seed: 77, n: 30, depth: 500, hi: '255,214,160'}); c.restore();
  c.save(); c.strokeStyle = 'rgba(255,214,150,.32)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-600, y + 70); c.bezierCurveTo(80, y - 40, 350, y + 24, 560, y - 6); c.bezierCurveTo(800, y - 40, 1000, y + 30, 1700, y - 20); c.stroke(); c.restore(); }
// a park ranger seen from behind (feet at x,y; about 540 tall at s = 1); o.bino 0..1 raises binoculars to the eyes
function ranger(c, x, y, s, t, o = {}){
  const b = clamp(o.bino || 0), sh = '#6F7F4F', shD = '#4A5636', pants = '#7E6F50', pantsD = '#564B36', hat = '#CDB683', hatD = '#9A8656', skin = '#B98560', pack = '#8C5E36', packD = '#5E3D22';
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s);
  c.save(); c.scale(1, .14); const sg = c.createRadialGradient(0, 0, 10, 0, 0, 160); sg.addColorStop(0, 'rgba(10,8,6,.5)'); sg.addColorStop(1, 'rgba(10,8,6,0)'); c.fillStyle = sg; c.fillRect(-170, -170, 340, 340); c.restore();
  for (const sx of [-1, 1]){ c.fillStyle = lg(c, sx*30 - 26, 0, sx*30 + 26, 0, [[0, pantsD], [1, pants]]); c.beginPath(); c.roundRect(sx*30 - 26, -262, 52, 236, 18); c.fill(); c.fillStyle = '#2A2420'; c.beginPath(); c.roundRect(sx*30 - 31, -42, 64, 44, 14); c.fill(); }
  const arm = sx => { const S0 = [sx*76, -428]; if (b <= .01){ capsule(c, S0, [sx*90, -276], 22, 17); c.fillStyle = sx > 0 ? sh : shD; c.fill(); c.fillStyle = skin; c.beginPath(); c.arc(sx*92, -262, 17, 0, TAU); c.fill(); return; }
    const el = [lerp(sx*90, sx*132, b), lerp(-330, -404, b)], hd = [lerp(sx*92, sx*40, b), lerp(-262, -492, b)];
    capsule(c, S0, el, 22, 19); c.fillStyle = sx > 0 ? sh : shD; c.fill(); capsule(c, el, hd, 19, 16); c.fill(); c.fillStyle = skin; c.beginPath(); c.arc(hd[0], hd[1], 16, 0, TAU); c.fill(); };
  arm(-1); arm(1);
  c.beginPath(); c.moveTo(-82, -440); c.quadraticCurveTo(0, -462, 82, -440); c.lineTo(68, -238); c.lineTo(-68, -238); c.closePath(); c.fillStyle = lg(c, -80, 0, 80, 0, [[0, shD], [.7, sh], [1, '#8FA068']]); F(c);
  c.fillStyle = lg(c, -60, 0, 60, 0, [[0, packD], [.75, pack], [1, '#AE7A4A']]); c.beginPath(); c.roundRect(-58, -430, 116, 150, 22); F(c);
  c.fillStyle = packD; c.beginPath(); c.ellipse(0, -432, 54, 14, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,20,10,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-40, -360); c.lineTo(40, -360); c.stroke();
  c.fillStyle = skin; c.fillRect(-15, -462, 30, 26);
  c.fillStyle = skin; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*37, -486, 7, 11, 0, 0, TAU); c.fill(); } c.fillStyle = lg(c, -36, 0, 36, 0, [[0, '#9C6E4E'], [1, '#C8946C']]); c.beginPath(); c.arc(0, -480, 36, 0, TAU); c.fill();
  c.fillStyle = lg(c, -36, 0, 36, 0, [[0, '#3A2A1E'], [.75, '#5C4330'], [1, '#7A5A40']]); c.beginPath(); c.arc(0, -484, 37, Math.PI*1.02, Math.PI*1.98); c.quadraticCurveTo(26, -466, 0, -462); c.quadraticCurveTo(-26, -466, -37, -490); c.fill();
  c.fillStyle = shD; c.beginPath(); c.moveTo(-34, -446); c.quadraticCurveTo(0, -432, 34, -446); c.lineTo(30, -434); c.quadraticCurveTo(0, -424, -30, -434); c.closePath(); c.fill();
  c.fillStyle = lg(c, -76, 0, 76, 0, [[0, hatD], [.7, hat], [1, '#E8D6A6']]); c.beginPath(); c.ellipse(0, -506, 78, 17, 0, 0, TAU); c.fill(); c.beginPath(); c.roundRect(-40, -552, 80, 50, 20); c.fill();
  c.fillStyle = '#6E5A34'; c.fillRect(-40, -516, 80, 9);
  c.restore();
}
// ------------------------------------------------------------ museum
function museum(c, t){
  c.fillStyle = lg(c, 0, -600, 0, 1520, [[0, '#14292E'], [1, '#2C4A4A']]); c.fillRect(-1200, -1200, W + 2400, 2720);
  layer(c, g => { for (const [x, w] of [[-260, 340], [230, 620], [960, 360]]){ g.fillStyle = '#10221F'; g.beginPath(); g.moveTo(x, 1520); g.lineTo(x, 520); g.arc(x + w/2, 520, w/2, Math.PI, 0); g.lineTo(x + w, 1520); g.closePath(); g.fill();
      const lgc = g.createRadialGradient(x + w/2, 760, 10, x + w/2, 760, w*.9); lgc.addColorStop(0, 'rgba(255,214,150,.32)'); lgc.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = lgc; g.fillRect(x - w, 200, w*3, 1320); }
    g.strokeStyle = 'rgba(230,220,200,.4)'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 7; i++){ g.moveTo(-190 + i*26, 1090); g.lineTo(-180 + i*26, 1040); } g.moveTo(-200, 1060); g.lineTo(-10, 1060); g.stroke();
    g.beginPath(); for (let i = 0; i < 6; i++){ g.moveTo(1040 + i*24, 1100); g.lineTo(1048 + i*24, 1056); } g.moveTo(1030, 1076); g.lineTo(1190, 1076); g.stroke(); }, {blur: 10, name: 'mus'});
  c.fillStyle = lg(c, 0, 1520, 0, 2600, [[0, '#6E4729'], [1, '#2C1A0E']]); c.fillRect(-1200, 1520, W + 2400, 1300);
  c.strokeStyle = 'rgba(20,10,4,.35)'; c.lineWidth = 3; for (let i = 0; i < 14; i++){ const y = 1530 + Math.pow(i/13, 1.6)*1000; c.beginPath(); c.moveTo(-1200, y); c.lineTo(W + 1200, y); c.stroke(); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(c, 0, -300, 0, 1520, [[0, 'rgba(255,232,190,.32)'], [1, 'rgba(255,232,190,.04)']]); c.beginPath(); c.moveTo(450, -400); c.lineTo(630, -400); c.lineTo(1040, 1520); c.lineTo(40, 1520); c.closePath(); c.fill(); c.restore();
}
const VT = {x0: 150, x1: 930, y0: 800, y1: 1340};
function vitrine(c, t, front){
  if (!front){ c.fillStyle = lg(c, 0, VT.y0, 0, VT.y1, [[0, '#3A2A24'], [1, '#22160F']]); c.fillRect(VT.x0, VT.y0, VT.x1 - VT.x0, VT.y1 - VT.y0);
    const g = c.createRadialGradient(540, VT.y0 + 120, 20, 540, VT.y0 + 200, 520); g.addColorStop(0, 'rgba(255,226,180,.35)'); g.addColorStop(1, 'rgba(255,226,180,0)'); c.fillStyle = g; c.fillRect(VT.x0, VT.y0, VT.x1 - VT.x0, VT.y1 - VT.y0);
    c.fillStyle = '#5A4130'; c.fillRect(VT.x0, VT.y1 - 40, VT.x1 - VT.x0, 40); return; }
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,230,240,.06)'; c.fillRect(VT.x0, VT.y0, VT.x1 - VT.x0, VT.y1 - VT.y0);
  for (const [a, w] of [[0, 120], [260, 50], [520, 90]]){ c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(VT.x0 + a, VT.y0); c.lineTo(VT.x0 + a + w, VT.y0); c.lineTo(VT.x0 + a + w - 260, VT.y1); c.lineTo(VT.x0 + a - 260, VT.y1); c.closePath(); c.save(); c.beginPath(); c.rect(VT.x0, VT.y0, VT.x1 - VT.x0, VT.y1 - VT.y0); c.clip(); c.beginPath(); c.moveTo(VT.x0 + a, VT.y0); c.lineTo(VT.x0 + a + w, VT.y0); c.lineTo(VT.x0 + a + w - 260, VT.y1); c.lineTo(VT.x0 + a - 260, VT.y1); c.closePath(); c.fill(); c.restore(); }
  c.restore();
  c.strokeStyle = 'rgba(235,245,250,.75)'; c.lineWidth = 6; c.strokeRect(VT.x0, VT.y0, VT.x1 - VT.x0, VT.y1 - VT.y0); c.strokeStyle = 'rgba(160,120,60,.9)'; c.lineWidth = 10; c.strokeRect(VT.x0 - 6, VT.y0 - 6, VT.x1 - VT.x0 + 12, 12);
  c.fillStyle = lg(c, 0, VT.y1, 0, VT.y1 + 380, [[0, '#7A5232'], [1, '#3A2414']]); c.beginPath(); c.roundRect(VT.x0 - 30, VT.y1, VT.x1 - VT.x0 + 60, 380, 8); F(c);
  c.fillStyle = 'rgba(255,220,160,.25)'; c.fillRect(VT.x0 - 30, VT.y1, VT.x1 - VT.x0 + 60, 10);
  c.fillStyle = lg(c, 0, VT.y1 + 110, 0, VT.y1 + 200, [[0, '#F2D58A'], [.5, '#C79A3E'], [1, '#8A6324']]); c.beginPath(); c.roundRect(420, VT.y1 + 110, 240, 92, 10); c.fill(); c.strokeStyle = 'rgba(70,45,10,.8)'; c.lineWidth = 3; c.stroke();
  c.save(); c.font = '900 62px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(70,44,10,.9)'; c.fillText('1906', 540, VT.y1 + 158); c.fillStyle = 'rgba(255,240,200,.35)'; c.fillText('1906', 541, VT.y1 + 155); c.restore();
}
// ------------------------------------------------------------ binoculars: the view through them (screen space) and the prop
function binoView(c, open, o = {}){ if (open >= 2.6) return;
  const g = off('bino'); g.fillStyle = '#040506'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
  const r = 330*open, d = 205*Math.min(1, open), cy = o.cy ?? 900;
  for (const cx of [540 - d, 540 + d]){ const gr = g.createRadialGradient(cx, cy, r*.82, cx, cy, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  for (const cx of [540 - d, 540 + d]){ g.strokeStyle = 'rgba(120,200,255,.12)'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, r*.86, 0, TAU); g.stroke(); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= o.a ?? 1; c.drawImage(pool.bino, 0, 0); c.restore();
}
function binoProp(c){ // held out to the viewer in both hands (Mauricio's bust coordinates: hands at about ±157, 281)
  c.save(); c.translate(0, 262); c.lineJoin = 'round';
  for (const sx of [-1, 1]){ const x = sx*70;
    c.fillStyle = '#26302B'; c.strokeStyle = '#17120F'; c.lineWidth = 7; c.beginPath(); c.roundRect(x - 64, -84, 128, 146, 30); c.fill(); c.stroke();
    c.fillStyle = '#1A201D'; c.beginPath(); c.arc(x, 0, 60, 0, TAU); c.fill(); c.stroke();
    const g = c.createRadialGradient(x - 18, -20, 4, x, 0, 50); g.addColorStop(0, '#A8DEFF'); g.addColorStop(.35, '#3E5FA8'); g.addColorStop(.8, '#2A1E55'); g.addColorStop(1, '#120C26'); c.fillStyle = g; c.beginPath(); c.arc(x, 0, 48, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.78)'; c.beginPath(); c.ellipse(x - 18, -20, 14, 8, -.6, 0, TAU); c.fill(); c.fillStyle = 'rgba(120,255,200,.25)'; c.beginPath(); c.arc(x + 14, 16, 18, 0, TAU); c.fill(); }
  c.fillStyle = '#2E3833'; c.strokeStyle = '#17120F'; c.lineWidth = 6; c.beginPath(); c.roundRect(-22, -70, 44, 74, 12); c.fill(); c.stroke();
  c.restore();
}
// ------------------------------------------------------------ the Galápagos map (top-down, north up)
const mx = lon => (lon + 91.8)*420 + 60, my = lat => (.75 - lat)*420 + 560, KM = 420/111;
const ISL = [ // [island, lon, lat, radius km, seed]: several blobs with one name make one island
  ['fer', -91.55, -.37, 15, 1],
  ['isa', -91.33, .08, 9, 2], ['isa', -91.30, -.08, 7, 3], ['isa', -91.22, -.26, 7, 4], ['isa', -91.12, -.44, 9, 5], ['isa', -91.10, -.64, 8, 6], ['isa', -91.12, -.84, 12, 7], ['isa', -91.33, -.92, 9, 8], ['isa', -90.98, -.92, 9, 9],
  ['scz', -90.35, -.63, 17, 10], ['san', -90.77, -.24, 13, 11],
  ['scr', -89.42, -.76, 7, 12], ['scr', -89.52, -.86, 9, 13], ['scr', -89.62, -.93, 6, 14],
  ['flo', -90.43, -1.29, 8, 15], ['esp', -89.68, -1.37, 6, 16], ['esp', -89.60, -1.35, 4, 17],
  ['pin', -90.75, .58, 6, 18], ['mar', -90.47, .34, 6, 19], ['gen', -89.95, .32, 3.5, 20], ['pnz', -90.66, -.61, 4, 21], ['sfe', -90.06, -.82, 4, 22], ['rab', -90.70, -.41, 2.5, 23], ['bal', -90.28, -.45, 3.5, 24],
];
const CALD = [[-91.55, -.37], [-91.35, .02], [-91.28, -.18], [-91.12, -.43], [-91.17, -.83], [-91.40, -.92]];
const ICONS = [['isa', -91.36, .02, .3], ['isa', -91.14, -.45, -.4], ['isa', -91.18, -.80, 1.2], ['scz', -90.36, -.60, 2.2], ['san', -90.78, -.22, -1.0], ['scr', -89.50, -.84, .7], ['esp', -89.66, -1.37, 2.8], ['pnz', -90.66, -.60, -2.0]];
function blob(c, x, y, r, sd){ c.beginPath(); for (let i = 0; i <= 48; i++){ const a = i/48*TAU, rr = r*(1 + .13*Math.sin(a*3 + sd) + .07*Math.sin(a*5 + sd*2.3) + .035*Math.sin(a*11 + sd*1.7)), px = x + Math.cos(a)*rr, py = y + Math.sin(a)*rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); }
function tIcon(c, x, y, s, rot, o = {}){ // a tortoise seen from above, head toward -y
  const gy = o.gy || 0, hi = o.hi || 0; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = mix(mix('#8C7F68', '#8E8C8A', gy), '#FFD36A', hi*.6);
  for (const [lx, ly] of [[-24, -26], [24, -26], [-24, 26], [24, 26]]){ c.beginPath(); c.ellipse(lx, ly, 11, 8, 0, 0, TAU); c.fill(); }
  c.beginPath(); c.ellipse(0, -46, 10, 12, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(0, 0, 31, 37, 0, 0, TAU); c.fillStyle = lg(c, -20, -30, 20, 30, [[0, mix(mix('#7A6850', '#9A9894', gy), '#FFE08A', hi)], [1, mix(mix('#3E3328', '#6A6864', gy), '#E8A022', hi)]]); c.fill();
  c.strokeStyle = 'rgba(20,15,10,.6)'; c.lineWidth = 2.5; c.stroke();
  c.strokeStyle = 'rgba(20,15,10,.45)'; c.lineWidth = 2; for (const yy of [-17, 0, 17]){ c.beginPath(); for (let k = 0; k < 6; k++){ const a = k*TAU/6; c.lineTo(Math.cos(a)*9, yy + Math.sin(a)*8); } c.closePath(); c.stroke(); }
  c.restore(); }
// o: hi (0..1 Fernandina glows gold), dim(name) → 0..1 greyed out, icons, her (0..1 her icon gold), herXY
function gMap(c, t, o = {}){
  c.fillStyle = lg(c, 0, -400, 0, H + 400, [[0, '#0D7895'], [.5, '#16A0B4'], [1, '#0C7090']]); c.fillRect(-2500, -2500, W + 5000, H + 5000);
  const sg = c.createRadialGradient(950, 200, 10, 950, 200, 1500); sg.addColorStop(0, 'rgba(255,240,200,.32)'); sg.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = sg; c.fillRect(-2500, -2500, W + 5000, H + 5000);
  c.strokeStyle = 'rgba(200,250,255,.11)'; c.lineWidth = 3; for (let i = 0; i < 30; i++){ const y = 100 + i*64; c.beginPath(); for (let x = -500; x <= W + 500; x += 40){ const yy = y + Math.sin(x*.012 + i + t*.6)*10; x === -500 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  const isl = ISL.map(([n, lon, lat, km, sd]) => ({n, x: mx(lon), y: my(lat), r: km*KM, sd})), dim = n => o.dim ? clamp(o.dim(n)) : 0, H0 = o.hi || 0;
  if (H0){ const f = isl[0], R = f.r*3.4; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(f.x, f.y, 10, f.x, f.y, R); g.addColorStop(0, `rgba(255,200,80,${.6*H0})`); g.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = g; c.fillRect(f.x - R, f.y - R, R*2, R*2); c.restore(); }
  for (const b of isl){ blob(c, b.x, b.y, b.r*1.45 + 10, b.sd); c.fillStyle = `rgba(120,228,222,${.3*(1 - dim(b.n)*.6)})`; c.fill(); }
  for (const b of isl){ blob(c, b.x, b.y, b.r*1.07 + 2, b.sd); c.fillStyle = mix('#E6D5A2', '#B8B4AA', dim(b.n)); c.fill(); }
  const land = lg(c, 1050, 450, 80, 1500, [[0, '#86A04C'], [.5, '#5F6E38'], [1, '#433F31']]), landG = lg(c, 1050, 450, 80, 1500, [[0, '#A4A29C'], [1, '#64625D']]);
  for (const b of isl){ blob(c, b.x, b.y, b.r, b.sd); c.fillStyle = b.n === 'fer' ? lg(c, b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r, [[0, mix('#6B6A4E', '#FFE08A', H0)], [1, mix('#3C3830', '#E09A26', H0)]]) : dim(b.n) > .5 ? landG : land; c.fill(); }
  c.fillStyle = 'rgba(30,26,22,.55)'; for (const [lon, lat] of CALD){ c.beginPath(); c.ellipse(mx(lon), my(lat), 11, 8, 0, 0, TAU); c.fill(); }
  if (H0){ const f = isl[0]; blob(c, f.x, f.y, f.r + 5, f.sd); c.save(); c.strokeStyle = `rgba(255,214,110,${H0})`; c.lineWidth = 6; c.shadowColor = 'rgba(255,190,60,.9)'; c.shadowBlur = 20; c.stroke(); c.restore(); }
  if (o.icons) for (const [n, lon, lat, rot] of ICONS) tIcon(c, mx(lon), my(lat), .5, rot + Math.sin(t*1.2 + lon)*.08, {gy: dim(n)});
  if (o.her != null){ const [x, y] = o.herXY || [mx(-91.55), my(-.37)]; tIcon(c, x, y, .55, (o.herRot ?? -.3) + Math.sin(t*1.5)*.1, {hi: o.her}); }
}
function route(c, a, b, cp, u, t, col = '255,255,255'){ if (u <= 0) return; c.save(); c.strokeStyle = `rgba(${col},.92)`; c.lineWidth = 8; c.setLineDash([2, 24]); c.lineCap = 'round'; c.lineDashOffset = -t*50;
  c.beginPath(); const N = 50; for (let i = 0; i <= N*clamp(u); i++){ const f = i/N, q = 1 - f, x = q*q*a[0] + 2*q*f*cp[0] + f*f*b[0], y = q*q*a[1] + 2*q*f*cp[1] + f*f*b[1]; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
const qpt = (a, b, cp, f) => { const q = 1 - f; return [q*q*a[0] + 2*q*f*cp[0] + f*f*b[0], q*q*a[1] + 2*q*f*cp[1] + f*f*b[1]]; };

// ------------------------------------------------------------ inside the body: skin, cells, nucleus, DNA
function skinField(c, t){ // close-up of her leg: big domed scales with dark gaps
  c.fillStyle = '#2E271F'; c.fillRect(-300, -300, W + 600, H + 600); const R = 74, r = rng(31);
  for (let row = -15; row <= 15; row++) for (let col = -7; col <= 7; col++){ const x = 540 + col*R*1.732 + ((row & 1) ? R*.866 : 0), y = 960 + row*R*1.5, rr = R*(.86 + r()*.1);
    c.beginPath(); for (let k = 0; k < 6; k++){ const a = k*TAU/6 + Math.PI/6; k ? c.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr) : c.moveTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } c.closePath();
    const g = c.createRadialGradient(x + rr*.25, y - rr*.3, 2, x, y, rr*1.05); g.addColorStop(0, '#CDBFA2'); g.addColorStop(.55, '#8E8270'); g.addColorStop(1, '#584E42'); c.fillStyle = g; c.fill();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(x + rr*.2, y - rr*.35, rr*.32, rr*.13, -.4, 0, TAU); c.fill(); }
  const kl = c.createRadialGradient(900, 200, 50, 900, 200, 1500); kl.addColorStop(0, 'rgba(255,226,170,.3)'); kl.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = kl; c.fillRect(-300, -300, W + 600, H + 600);
}
function cellBlob(c, x, y, R, t, sd){ c.beginPath(); for (let i = 0; i <= 36; i++){ const a = i/36*TAU, rr = R*(1 + .05*Math.sin(a*3 + sd + t*1.4) + .03*Math.sin(a*5 + sd*2)); i ? c.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr) : c.moveTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } c.closePath();
  const g = c.createRadialGradient(x - R*.3, y - R*.35, R*.1, x, y, R*1.05); g.addColorStop(0, '#FFE6D8'); g.addColorStop(.7, '#F4B4A0'); g.addColorStop(1, '#D97E6C'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(170,70,60,.7)'; c.lineWidth = 5; c.stroke();
  const ng = c.createRadialGradient(x - R*.1, y - R*.12, 2, x, y, R*.34); ng.addColorStop(0, '#D2A6EA'); ng.addColorStop(1, '#6E3E96'); c.fillStyle = ng; c.beginPath(); c.arc(x, y, R*.32, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x - R*.35, y - R*.42, R*.2, R*.1, -.5, 0, TAU); c.fill(); }
function cellField(c, t){ c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#F6C6B4'], [1, '#E29C8A']]); c.fillRect(-300, -300, W + 600, H + 600); const R = 150, r = rng(41);
  for (let row = -8; row <= 8; row++) for (let col = -4; col <= 4; col++){ const j = r(), x = 540 + col*R*1.732 + ((row & 1) ? R*.866 : 0) + (row || col ? (j - .5)*20 : 0), y = 960 + row*R*1.5; cellBlob(c, x, y, R*.92, t, j*10); } }
function nucleus(c, t, u){
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#F3BBA8'], [1, '#DA907E']]); c.fillRect(-300, -300, W + 600, H + 600);
  const g = c.createRadialGradient(470, 860, 40, 540, 960, 640); g.addColorStop(0, '#C996E6'); g.addColorStop(.75, '#7A44A6'); g.addColorStop(1, '#4C2470'); c.fillStyle = g; c.beginPath(); c.arc(540, 960, 600, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,220,250,.55)'; for (let i = 0; i < 40; i++){ const a = i/40*TAU; c.beginPath(); c.arc(540 + Math.cos(a)*596, 960 + Math.sin(a)*596, 9, 0, TAU); c.fill(); }
  const r = rng(9); c.lineCap = 'round'; c.strokeStyle = `rgba(255,190,240,${.45*(1 - u*.6)})`; c.lineWidth = 7;
  for (let i = 0; i < 26; i++){ let x = 540 + (r() - .5)*900, y = 960 + (r() - .5)*900; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 8; k++){ x += (r() - .5)*80 + Math.sin(t*2 + i)*4; y += (r() - .5)*80; c.lineTo(x, y); } c.stroke(); }
}
function labBg(c, t){ c.fillStyle = lg(c, 0, -300, 0, H + 300, [[0, '#114258'], [1, '#061A24']]); c.fillRect(-1200, -1200, W + 2400, H + 2400);
  const r = rng(61); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++){ const x = r()*W, y = ((r()*H - t*(20 + r()*30)) % H + H) % H, R = 40 + r()*110, gold = r() > .6;
    const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, gold ? 'rgba(255,200,100,.16)' : 'rgba(120,220,255,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R*2, R*2); } c.restore(); }
const BP = [['255,98,86', '255,214,90'], ['90,200,255', '124,240,150']];   // A–T, C–G
// vertical double helix; o: amp per spin ph a sA sB (strand colours) old (sepia) rung(i, f) → colour override, len
function helix(c, x, y, len, t, o = {}){
  const A = o.amp ?? 92, P = o.per || 320, ph = (o.ph || 0) + t*(o.spin ?? 2.4), n = Math.round(len/26), y0 = y - len/2, r = rng(o.seed || 7);
  const types = Array.from({length: n + 1}, () => [Math.floor(r()*2), r() > .5]), sA = o.sA || '255,200,95', sB = o.sB || '255,150,70';
  const ang = i => (y0 + i*len/n)/P*TAU + ph, X = (i, s) => x + Math.sin(ang(i) + s*Math.PI)*A, Z = (i, s) => Math.cos(ang(i) + s*Math.PI), Y = i => y0 + i*len/n;
  c.save(); c.globalAlpha *= o.a ?? 1; c.lineCap = 'round';
  const strand = (s, front) => { const col = s ? sB : sA; for (let i = 0; i < n; i++){ const z = (Z(i, s) + Z(i + 1, s))/2; if ((z > 0) !== front) continue;
    c.strokeStyle = `rgba(${col},${front ? .98 : .42})`; c.lineWidth = front ? 17 : 11; c.beginPath(); c.moveTo(X(i, s), Y(i)); c.lineTo(X(i + 1, s), Y(i + 1)); c.stroke();
    if (front){ c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 5; c.beginPath(); c.moveTo(X(i, s) - 3, Y(i) - 2); c.lineTo(X(i + 1, s) - 3, Y(i + 1) - 2); c.stroke(); } } };
  strand(0, false); strand(1, false);
  for (let i = 0; i <= n; i += 2){ const xa = X(i, 0), xb = X(i, 1), yy = Y(i), [ty, fl] = types[i], ov = o.rung ? o.rung(i, i/n) : null;
    let ca = BP[ty][fl ? 1 : 0], cb = BP[ty][fl ? 0 : 1]; if (o.old){ ca = mixRGB(ca, '176,150,112', .7); cb = mixRGB(cb, '176,150,112', .7); } if (ov){ ca = cb = ov; }
    const xm = (xa + xb)/2; c.lineWidth = 9; c.strokeStyle = `rgba(${ca},.92)`; c.beginPath(); c.moveTo(xa, yy); c.lineTo(xm, yy); c.stroke(); c.strokeStyle = `rgba(${cb},.92)`; c.beginPath(); c.moveTo(xm, yy); c.lineTo(xb, yy); c.stroke(); }
  strand(0, true); strand(1, true);
  c.restore();
}
// dashes between two helices, lit as a scan line runs down: good = gold links, else red breaks
function compare(c, xL, xR, A, len, scan, good, t){ const n = Math.round(len/26), y0 = 960 - len/2;
  for (let i = 0; i <= n; i += 2){ const f = i/n, yy = y0 + i*len/n; if (f > scan) break; const fresh = clamp(1 - (scan - f)*5), bad = !good && (i % 6 === 2 || i % 10 === 4);
    const col = good ? '255,206,80' : bad ? '255,70,60' : '210,214,220'; c.save(); c.strokeStyle = `rgba(${col},${.5 + .5*fresh})`; c.lineWidth = good ? 8 : bad ? 7 : 4; if (!good) c.setLineDash([12, 10]);
    c.beginPath(); c.moveTo(xL + A + 18, yy); c.lineTo(xR - A - 18, yy); c.stroke(); c.restore();
    if (bad){ const m = (xL + xR)/2, R = 14; c.save(); c.strokeStyle = `rgba(255,80,70,${.6 + .4*fresh})`; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(m - R, yy - R); c.lineTo(m + R, yy + R); c.moveTo(m + R, yy - R); c.lineTo(m - R, yy + R); c.stroke(); c.restore(); }
    if (good && fresh > 0) spark(c, (xL + xR)/2, yy, 18*fresh, .9*fresh); }
  if (scan > 0 && scan < 1){ const sy = y0 + scan*len; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = good ? 'rgba(255,226,140,.95)' : 'rgba(255,130,110,.9)'; c.shadowColor = c.strokeStyle; c.shadowBlur = 20; c.lineWidth = 5; c.beginPath(); c.moveTo(xL - A - 50, sy); c.lineTo(xR + A + 50, sy); c.stroke(); c.restore(); }
}
// ------------------------------------------------------------ ash, footprints, foot bones, droppings
function ashGround(c, t){ c.fillStyle = lg(c, 0, -600, 0, H + 600, [[0, '#D9D0C2'], [1, '#A99F91']]); c.fillRect(-1500, -1500, W + 3000, H + 3000);
  const r = rng(71); for (let i = 0; i < 520; i++){ const x = -600 + r()*(W + 1200), y = -600 + r()*(H + 1200), R = 1.5 + r()*4; c.fillStyle = r() > .3 ? 'rgba(90,82,74,.35)' : 'rgba(255,250,240,.5)'; c.fillRect(x, y, R, R); }
  for (let i = 0; i < 26; i++){ const x = -400 + r()*(W + 800), y = -400 + r()*(H + 800), R = 10 + r()*26; c.fillStyle = '#4A4440'; c.beginPath(); c.ellipse(x, y, R*1.3, R, r()*3, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,240,220,.35)'; c.beginPath(); c.ellipse(x - R*.3, y - R*.35, R*.5, R*.3, 0, 0, TAU); c.fill(); }
  const kl = c.createRadialGradient(950, 150, 50, 950, 150, 1700); kl.addColorStop(0, 'rgba(255,232,180,.35)'); kl.addColorStop(1, 'rgba(255,232,180,0)'); c.fillStyle = kl; c.fillRect(-1500, -1500, W + 3000, H + 3000); }
function print(c, x, y, s, rot, u = 1){ if (u <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s*(1.15 - .15*u), s*(1.15 - .15*u)); c.globalAlpha *= clamp(u*2);
  const g = c.createRadialGradient(-8, -10, 4, 0, 0, 62); g.addColorStop(0, 'rgba(78,70,62,.55)'); g.addColorStop(.75, 'rgba(120,110,100,.45)'); g.addColorStop(1, 'rgba(120,110,100,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 56, 48, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,252,244,.6)'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 54, 46, 0, -.2, 1.8); c.stroke();
  c.strokeStyle = 'rgba(60,52,46,.5)'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 52, 44, 0, 3.1, 4.9); c.stroke();
  c.fillStyle = 'rgba(58,50,44,.65)'; for (let i = 0; i < 5; i++){ c.beginPath(); c.ellipse((i - 2)*19, -56 + Math.abs(i - 2)*7, 6, 12, (i - 2)*.18, 0, TAU); c.fill(); }
  c.restore(); }
function footBones(c, x, y, s, rot, a){ if (a <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha *= a; c.lineCap = 'round';
  c.shadowColor = 'rgba(120,230,255,1)'; c.shadowBlur = 18; c.strokeStyle = 'rgba(210,245,255,.95)'; c.fillStyle = 'rgba(210,245,255,.95)';
  for (const [bx, by, br] of [[-16, 14, 9], [0, 18, 10], [16, 14, 9], [-8, 0, 8], [8, 0, 8]]){ c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); }
  c.lineWidth = 7; for (let i = 0; i < 5; i++){ const sx = (i - 2)*10, ex = (i - 2)*19, ey = -56 + Math.abs(i - 2)*7; c.beginPath(); c.moveTo(sx, -6); c.lineTo(lerp(sx, ex, .6), lerp(-6, ey, .6)); c.stroke(); c.beginPath(); c.arc(lerp(sx, ex, .6), lerp(-6, ey, .6), 4.5, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(lerp(sx, ex, .7), lerp(-6, ey, .7)); c.lineTo(ex, ey); c.stroke(); }
  c.restore(); }
function dung(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(40,32,24,.3)'; c.beginPath(); c.ellipse(0, 26, 130, 30, 0, 0, TAU); c.fill();
  for (const [px, py, a, L] of [[-50, 0, -.3, 100], [36, -8, .25, 110], [-4, -40, .05, 96]]){ c.save(); c.translate(px, py); c.rotate(a);
    c.fillStyle = lg(c, 0, -34, 0, 34, [[0, '#8A7A4E'], [.5, '#5E5232'], [1, '#3A3220']]); c.beginPath(); c.roundRect(-L/2, -32, L, 64, 30); c.fill();
    c.strokeStyle = 'rgba(232,214,140,.6)'; c.lineWidth = 2.5; const r = rng(px + 9); for (let k = 0; k < 14; k++){ const fx = (r() - .5)*L*.9, fy = (r() - .5)*48; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + (r() - .5)*30, fy + (r() - .5)*10); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-L*.15, -16, L*.25, 6, 0, 0, TAU); c.fill(); c.restore(); }
  c.restore(); }
// ------------------------------------------------------------ her eye, very close (scaly lids, dark iris, lava in the reflection)
function bigEye(c, x, y, R, t, o = {}){ c.save(); c.translate(x, y);
  const g = c.createRadialGradient(-R*.6, -R*.9, R*.2, 0, 0, R*5); g.addColorStop(0, '#A99C84'); g.addColorStop(.5, '#73685A'); g.addColorStop(1, '#3E372D'); c.fillStyle = g; c.fillRect(-R*7, -R*7, R*14, R*14);
  for (let k = 11; k >= 0; k--){ const rr = R*(1.5 + k*.3 + k*k*.012), ss = R*(.11 + k*.022), n = Math.max(12, Math.floor(TAU*rr/(ss*1.85))), off = (k % 2)*.5;
    for (let i = 0; i < n; i++){ const a = (i + off)/n*TAU, sx = Math.cos(a)*rr*1.16, sy = Math.sin(a)*rr*.88, lit = .5 + .5*Math.cos(a + 2.3);
      c.beginPath(); for (let q = 0; q < 6; q++){ const aa = a + q*TAU/6; q ? c.lineTo(sx + Math.cos(aa)*ss, sy + Math.sin(aa)*ss*.86) : c.moveTo(sx + Math.cos(aa)*ss, sy + Math.sin(aa)*ss*.86); } c.closePath();
      const sg = c.createRadialGradient(sx - ss*.3, sy - ss*.4, 1, sx, sy, ss*1.1); sg.addColorStop(0, mix('#8C806C', '#D2C4A6', lit)); sg.addColorStop(1, mix('#3E362C', '#6E6250', lit)); c.fillStyle = sg; c.fill(); c.strokeStyle = 'rgba(24,18,12,.55)'; c.lineWidth = Math.max(1.5, ss*.07); c.stroke(); } }
  for (const [a0, a1, dy, top] of [[Math.PI, TAU, 0, 1], [0, Math.PI, 0, 0]]){ c.beginPath(); c.ellipse(0, dy, R*1.55, R*1.26, 0, a0, a1); c.ellipse(0, dy, R*1.1, R*.88, 0, a1, a0, true); c.closePath();
    c.fillStyle = top ? lg(c, 0, -R*1.3, 0, -R*.6, [[0, '#B4A68C'], [1, '#5E5446']]) : lg(c, 0, R*.6, 0, R*1.3, [[0, '#4E463A'], [1, '#8E826C']]); c.fill(); c.strokeStyle = 'rgba(24,18,12,.6)'; c.lineWidth = R*.03; c.stroke();
    c.strokeStyle = 'rgba(24,18,12,.3)'; c.lineWidth = R*.02; for (let k = 1; k < 3; k++){ c.beginPath(); c.ellipse(0, dy, R*(1.1 + k*.15), R*(.88 + k*.12), 0, a0 + .25, a1 - .25); c.stroke(); } }
  c.fillStyle = '#1A120C'; c.beginPath(); c.ellipse(0, 0, R*1.12, R*.9, 0, 0, TAU); c.fill();
  const ig = c.createRadialGradient(-R*.2, -R*.2, R*.05, 0, 0, R*.86); ig.addColorStop(0, '#4E3018'); ig.addColorStop(.55, '#2E1A0C'); ig.addColorStop(1, '#0A0604'); c.fillStyle = ig; c.beginPath(); c.arc(0, 0, R*.86, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(150,100,50,.25)'; c.lineWidth = 3; for (let i = 0; i < 40; i++){ const a = i/40*TAU; c.beginPath(); c.moveTo(Math.cos(a)*R*.35, Math.sin(a)*R*.35); c.lineTo(Math.cos(a)*R*.82, Math.sin(a)*R*.82); c.stroke(); }
  c.fillStyle = '#030201'; c.beginPath(); c.arc(0, 0, R*.34, 0, TAU); c.fill();
  const rf = o.reflect || 0; if (rf > 0){ c.save(); c.beginPath(); c.arc(0, 0, R*.86, 0, TAU); c.clip(); c.globalCompositeOperation = 'lighter'; const fl = .8 + .2*Math.sin(t*11);
    const lgw = c.createRadialGradient(R*.1, R*.5, 0, R*.1, R*.5, R*.7); lgw.addColorStop(0, `rgba(255,140,40,${.75*rf*fl})`); lgw.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = lgw; c.fillRect(-R, -R, R*2, R*2);
    c.strokeStyle = `rgba(255,200,90,${.8*rf*fl})`; c.lineWidth = R*.035; c.beginPath(); c.moveTo(-R*.6, R*.55); c.quadraticCurveTo(-R*.1, R*.35, R*.2, R*.52); c.quadraticCurveTo(R*.45, R*.62, R*.7, R*.4); c.stroke(); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.ellipse(-R*.36, -R*.38, R*.2, R*.12, -.6, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(R*.32, R*.18, R*.07, R*.05, 0, 0, TAU); c.fill();
  const lid = clamp(o.lid || 0); if (lid > 0){ c.save(); c.beginPath(); c.ellipse(0, 0, R*1.14, R*.92, 0, 0, TAU); c.clip(); const ly = -R*.92 + R*1.84*lid;
    c.fillStyle = lg(c, 0, -R, 0, ly, [[0, '#8E826E'], [1, '#5E5446']]); c.fillRect(-R*1.3, -R*1.2, R*2.6, ly + R*1.2); c.strokeStyle = 'rgba(25,18,12,.7)'; c.lineWidth = R*.04; c.beginPath(); c.moveTo(-R*1.2, ly); c.quadraticCurveTo(0, ly + R*.12, R*1.2, ly); c.stroke(); c.restore(); }
  c.strokeStyle = 'rgba(25,18,12,.7)'; c.lineWidth = R*.06; c.beginPath(); c.ellipse(0, 0, R*1.13, R*.91, 0, 0, TAU); c.stroke();
  c.restore(); }
// ------------------------------------------------------------ the lava front, fog, ash, the female sign
const hsh = (a, b, n) => { const v = Math.sin(a*127.1 + b*311.7 + n*74.7)*43758.5453; return v - Math.floor(v); };
function lavaFront(c, tipX, gy, t, o = {}){ // a pahoehoe lobe from the left/back; its nose (at depth o.ty) has crept to tipX
  const ty = o.ty || 1120, top = gy, bot = H + 400, sc = y => clamp((y - top + 40)/820, .05, 1.8);
  const ex = y => (y < ty ? tipX - 300*Math.pow((ty - y)/(ty - top), 1.3) : tipX - 1100*Math.pow((y - ty)/(bot - ty), 1.1)) + 16*sc(y)*Math.sin(y*.035 + t*1.4) + 24*sc(y)*Math.max(0, Math.sin(y*.07 - t*.8));
  const E = []; for (let y = top; y <= bot; y += 12) E.push([ex(y), y]);
  const path = () => { c.beginPath(); c.moveTo(-1500, top); E.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(-1500, bot); c.closePath(); };
  c.save(); c.globalCompositeOperation = 'lighter'; { const g = c.createRadialGradient(tipX, ty, 20, tipX, ty, 460); g.addColorStop(0, 'rgba(255,120,40,.34)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(tipX - 460, ty - 460, 920, 920); } c.restore();
  path(); c.fillStyle = lg(c, 0, top, 0, H, [[0, '#4A3E38'], [.3, '#2E2622'], [1, '#181210']]); c.fill();
  c.save(); path(); c.clip();
  const rows = []; { let y = top - 20, j = 0; while (y < bot && j < 40){ const s0 = sc(y), rh = 20 + 150*s0; rows.push([y, rh, s0, (t*24*s0) % 4000]); y += rh; j++; } }
  const S = (j, x) => { const [y, rh, s0, d] = rows[j], u = (x - d)/(s0 + .25); return y + rh*(.26*Math.sin(u*.011 + j*1.7) + .1*Math.sin(u*.034 + j*4.1)); };
  const cells = [];
  for (let j = 0; j < rows.length - 1; j++){ const [y, rh, s0, d] = rows[j], cw = 80 + 330*s0, xe = ex(y + rh/2);
    for (let k = 0; k < 60; k++){ const xa = -700 + (k + .5*(j % 2))*cw + (hsh(j, k, 1) - .5)*cw*.5 + d % cw, xb = xa + cw*(.8 + .4*hsh(j, k, 2)); if (xa > xe + 60) break;
      const sl = (hsh(j, k, 3) - .5)*cw*.35, near = clamp(1 - (xe - xa)/(cw*1.8)); cells.push([j, xa, xb, sl, near, s0, hsh(j, k, 4)]); } }
  for (const [j, xa, xb, sl, near, s0, q] of cells){ c.beginPath(); for (let m = 0; m <= 4; m++){ const x = lerp(xa, xb, m/4); c.lineTo(x, S(j, x)); } for (let m = 4; m >= 0; m--){ const x = lerp(xa, xb, m/4) + sl; c.lineTo(x, S(j + 1, x)); } c.closePath();
    c.fillStyle = q > .5 ? `rgba(255,236,220,${.03 + .06*q})` : `rgba(0,0,0,${.12*q + .04})`; c.fill();
    c.strokeStyle = `rgba(240,220,205,${.08 + .1*q})`; c.lineWidth = 1 + 3*s0; c.beginPath(); for (let m = 0; m <= 3; m++){ const x = lerp(xa + (xb - xa)*.1, xb - (xb - xa)*.3, m/3); m ? c.lineTo(x, S(j, x) + 3 + 5*s0) : c.moveTo(x, S(j, x) + 3 + 5*s0); } c.stroke(); }
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = 'rgba(255,110,30,1)'; c.shadowBlur = 12;
  const seam = (pts, s0, near, q) => { const fl = .75 + .25*Math.sin(t*6 + q*20); c.strokeStyle = `rgba(255,${120 + Math.round(90*near)},${30 + Math.round(60*near)},${(.45 + .5*near)*fl})`; c.lineWidth = (1.2 + 4*s0)*(.6 + .8*q + 2.2*near); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  for (const [j, xa, xb, sl, near, s0, q] of cells){ const pts = []; for (let m = 0; m <= 4; m++){ const x = lerp(xa, xb, m/4); pts.push([x, S(j, x)]); } seam(pts, s0, near, q);
    if (q > .2){ const xm = xa + sl*.5 + (q - .5)*30*s0; seam([[xa, S(j, xa)], [xm, (S(j, xa) + S(j + 1, xa + sl))/2], [xa + sl, S(j + 1, xa + sl)]], s0, near, 1 - q); } }
  c.shadowBlur = 0; c.globalCompositeOperation = 'source-over';
  c.globalCompositeOperation = 'lighter'; const fl = .8 + .2*Math.sin(t*7);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = 'rgba(255,120,30,1)'; c.shadowBlur = 30; c.strokeStyle = `rgba(255,160,50,${.5*fl})`; c.lineWidth = 26; c.beginPath(); E.forEach(([x, y], i) => i ? c.lineTo(x - 14*sc(y), y) : c.moveTo(x, y)); c.stroke(); c.shadowBlur = 0;
  c.globalCompositeOperation = 'source-over'; c.fillStyle = lg(c, 0, top, 0, top + 170, [[0, 'rgba(214,198,186,.92)'], [1, 'rgba(214,198,186,0)']]); c.fillRect(-1500, top - 5, 3000, 180);
  c.restore();
  for (let i = 2; i < E.length; i += 5){ const [x, y] = E[i], s0 = sc(y); if (y > H + 100) break; const R = (14 + 50*s0)*(1 + .1*Math.sin(i*1.7 + t*2)), ph = .5 + .5*Math.sin(i*2.1 + t*1.6);
    c.save(); c.translate(x - R*.35, y); const tg = c.createRadialGradient(R*.25, 0, 0, 0, 0, R); tg.addColorStop(0, `rgba(255,244,180,${.9*ph + .1})`); tg.addColorStop(.45, 'rgba(255,150,40,.95)'); tg.addColorStop(1, 'rgba(190,50,10,.9)'); c.fillStyle = tg; c.beginPath(); c.ellipse(0, 0, R, R*.62, 0, 0, TAU); c.fill();
    c.fillStyle = lg(c, -R, 0, R*.2, 0, [[0, 'rgba(34,26,22,.95)'], [1, 'rgba(60,40,30,.75)']]); c.beginPath(); c.ellipse(-R*(.62 + .18*ph), -R*.08, R*.7, R*.52, 0, 0, TAU); c.fill(); c.restore(); }
  c.save(); for (let i = 0; i < 8; i++){ const p = (((t*.22 + i/8) % 1) + 1) % 1, yy = lerp(ty - 60, H - 200, (i + .5)/8), px = ex(yy) - 30 + Math.sin(t + i)*24, py = yy - p*520, R = 50 + p*170, a = (1 - p)*Math.min(1, p*5)*.3;
    const g = c.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(210,200,192,${a})`); g.addColorStop(1, 'rgba(210,200,192,0)'); c.fillStyle = g; c.fillRect(px - R, py - R, R*2, R*2); } c.restore();
  c.fillStyle = lg(c, 0, top - 140, 0, top + 160, [[0, 'rgba(228,212,198,0)'], [.47, 'rgba(228,212,198,.8)'], [1, 'rgba(228,212,198,0)']]); c.fillRect(-2500, top - 140, W + 5000, 300);
}
function fog(c, y, h, a, t, sp = 30, col = '236,240,244'){ c.save(); for (let i = 0; i < 7; i++){ const x = ((i*260 + t*sp*(1 + i*.15)) % 1900) - 400, R = h*(1 + (i % 3)*.3);
  const g = c.createRadialGradient(x, y + (i % 2 ? 30 : -30), 0, x, y, R); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R*2, R*2); }
  c.fillStyle = lg(c, 0, y - h, 0, y + h, [[0, `rgba(${col},0)`], [.5, `rgba(${col},${a*.8})`], [1, `rgba(${col},0)`]]); c.fillRect(-1500, y - h, W + 3000, h*2); c.restore(); }
function ash(c, x, y, s, t, t0, d = 1.0, seed = 0){ const u = (t - t0)/d; if (u < 0 || u > 1) return; const r = rng(Math.round(x*7 + y + seed)); c.save();
  for (let i = 0; i < 36; i++){ const px = x + (r() - .5)*520*s + u*(60 + r()*180)*s*2, py = y + (r() - .5)*240*s - u*(100 + r()*240)*s*2, R = (3 + r()*7)*Math.max(.6, s*1.6), a = (1 - u)*.85;
    c.fillStyle = `rgba(${r() > .5 ? '84,78,72' : '230,214,186'},${a})`; c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill(); } c.restore(); }
function femaleSign(c, x, y, R, u){ if (u <= 0) return; const sc = .5 + .5*backOut(u); c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha *= clamp(u*2.2); c.lineCap = 'round';
  const path = () => { c.beginPath(); c.arc(0, -R*.35, R*.62, 0, TAU); c.moveTo(0, R*.27); c.lineTo(0, R*1.25); c.moveTo(-R*.42, R*.8); c.lineTo(R*.42, R*.8); };
  c.shadowColor = 'rgba(0,10,20,.55)'; c.shadowBlur = R*.3; c.strokeStyle = 'rgba(10,12,18,.92)'; c.lineWidth = R*.36; path(); c.stroke(); c.shadowBlur = 0;
  c.strokeStyle = lg(c, 0, -R, 0, R*1.3, [[0, '#FFF1B8'], [.45, '#FFCB45'], [1, '#E3901A']]); c.lineWidth = R*.22; path(); c.stroke(); c.restore(); }
// =====================================================================  SCENES  (t = seconds of the voice)
// 0–3.40 "This tortoise was supposed to be extinct for over a century." Frame 0: bright, contrasty, moving (tools/hook.js);
// a crash zoom from the lava field onto her face in 2.1 s, the colour drains on "extinct", "100+" rolls up on "century".
const HK = {x: 470, y: 1390, s: 1.2};
const hkO = t => ({x: HK.x + 14*t, y: HK.y, s: HK.s, t, neck: .86, walk: t*2.4, wa: .9, sd: .18});
function hookWorld(c, t, e = 0){ const HZ = 1250;
  layer(c, g => { sky(g, HZ, {t, sy: 260, c1: '#5FB2E6', c2: '#B4E0F0', sun: .8, cloudA: .7}); sea(g, HZ, t); volcano(g, 130, HZ + 6, 1250, 360, t, {seed: 3, glow: .5, smokeS: .9}); }, {blur: 2 + 9*e, name: 'hkbg'});
  ground(c, HZ, t, {seed: 4, haze: .2, depth: 800});
  lavaCactus(c, 1010, 1640, 1.15, 4); lavaCactus(c, 90, 1330, .6, 9);
  patch(c, 260, 1400, 1.0, 11, t, 'back');
  tort(c, hkO(t));
  patch(c, 160, 1400, 1.0, 11, t, 'front');
  layer(c, g => { boulder(g, 40, 1990, 260, 3); boulder(g, 1060, 2010, 300, 5); }, {blur: 9});
}
function hookCam(c, t, e, extra = 1){ const [ex, ey] = headW(hkO(t)); camera(c, lerp(540, ex - 60, e), lerp(960, ey + 90, e), Math.exp(Math.log(2.6)*e)*extra); }
function hookPost(c, t){ speed(c, 540, 1000, .7*(1 - clamp(t/.55)), 2); }
S.tHook = (c, t) => {
  const e = 1 - Math.pow(1 - clamp(t/2.1), 4.2);
  c.save(); hookCam(c, t, e, 1 + .08*seg(t, 2.1, 3.4)); hookWorld(c, t, e); c.restore();
  hookPost(c, t);
  grey(c, .92*seg(t, 1.40, 1.62)*(1 - seg(t, 2.42, 2.7)));
  const cu = tin(t, 2.56, .5); if (cu > 0) num(c, Math.round(100*easeOut(cu)) + (cu >= 1 ? '+' : ''), 540, 400, 250, 'gold', tin(t, 2.56, .25));
  flash(c, t, 2.56, .45, .3);
  END(c, t);
};
// last shot: through the binoculars, the zoom comes back out of her eye and lands exactly on frame 0
S.tLoop = (c, t, lt, k, s, X) => {
  const tt = t - (s.loopAt || 0), u = clamp(lt/((X && X.d) || 1.3)), e = 1 - ease(u);
  c.save(); hookCam(c, tt, e); hookWorld(c, tt, e); c.restore();
  speed(c, 540, 1000, .7*ease(u), 2);
  binoView(c, lerp(1, 2.7, easeOut(clamp(u*1.6))));
  END(c, tt);
};

// 3.40–6.36 "Her whole species was known from just one tortoise." the herd turns to ash, one is left: "1"
const HERD = [[300, 1060, .3, 4.62], [560, 1050, .28, 4.70], [820, 1070, .3, 4.78], [170, 1150, .42, 4.86], [900, 1160, .42, 4.94], [420, 1140, .4, 5.0], [190, 1300, .58, 5.06], [880, 1310, .6, 5.12]];
S.tOne = (c, t) => {
  const HZ = 960, sp = seg(t, 5.14, 5.45);
  c.save(); cam(c, t, [[3.40, 540, 990, 1.22], [3.85, 540, 1010, 1.0, 'o'], [5.16, 540, 1030, 1.05, 'l'], [5.44, 540, 1290, 1.9, 'b'], [6.36, 540, 1290, 2.04, 'l']]);
  sky(c, HZ, {t, c0: '#5A9FCC', c1: '#A9CFE0', c2: '#E3ECE8', sun: .75});
  layer(c, g => { sea(g, HZ, t); volcano(g, 560, HZ + 6, 1500, 280, t, {seed: 7}); }, {blur: 3});
  ground(c, HZ, t, {seed: 8});
  for (const [x, y, s0, td] of HERD){ const f = tin(t, td, .34); if (f >= 1) continue;
    tort(c, {x: x + 12*(t - 3.4), y, s: s0, t, neck: .55 + .2*Math.sin(x), walk: t*1.8 + x, wa: .6, gy: .5, alpha: 1 - f}); }
  for (const [x, y, s0, td] of HERD) ash(c, x + 12*(td - 3.4), y - 120*s0, s0, t, td);
  if (sp > 0){ c.fillStyle = `rgba(8,12,18,${.55*sp})`; c.fillRect(-800, -800, W + 1600, H + 1600);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(540, 1250, 40, 540, 1250, 460); g.addColorStop(0, `rgba(255,236,190,${.42*sp})`); g.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = g; c.fillRect(0, 700, W, 1100); c.restore(); }
  tort(c, {x: 540, y: 1400, s: .72, t, pal: PM, sd: 1, neck: .35});
  c.restore();
  speed(c, 540, 1000, .9*bump(t, 5.14, .34), 4);
  flash(c, t, 5.2, .45, .28);
  num(c, '1', 540, 520, 380, 'gold', tin(t, 5.18, .3));
  END(c, t);
};

// 6.36–8.36 "A dead male, in a museum." x-ray crash zoom into the specimen on "dead", then back out to the hall
const MU = {x: 540, y: 1300, s: .9};
S.tMuseum = (c, t) => {
  const xa = seg(t, 6.6, 6.82)*(1 - seg(t, 7.5, 7.8)), sb = clamp((t - 6.58)/.3);
  c.save(); cam(c, t, [[6.36, 700, 1130, 1.75], [6.62, 660, 1130, 1.8, 'l'], [6.88, 520, 1110, 2.7, 'b'], [7.5, 520, 1110, 2.85, 'l'], [7.62, 530, 1100, 2.8], [8.02, 540, 1080, 1.0, 'o'], [8.36, 540, 1080, .96, 'l']]);
  museum(c, t); vitrine(c, t, false);
  tort(c, {x: MU.x, y: MU.y, s: MU.s, t, pal: PM, sd: 1, neck: .3});
  if (xa > 0){ c.fillStyle = `rgba(4,12,22,${.62*xa})`; c.fillRect(-600, -600, W + 1200, H + 1200); xTort(c, {x: MU.x, y: MU.y, s: MU.s, t, sd: 1, neck: .3, tint: XCOLD, alpha: xa}); }
  if (sb > 0 && sb < 1){ const xb = lerp(160, 930, sb); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(c, xb - 40, 0, xb + 40, 0, [[0, 'rgba(150,220,255,0)'], [.5, 'rgba(190,240,255,.75)'], [1, 'rgba(150,220,255,0)']]); c.fillRect(xb - 40, VT.y0, 80, VT.y1 - VT.y0); c.restore(); }
  vitrine(c, t, true);
  c.restore();
  speed(c, 540, 960, .9*bump(t, 6.62, .3), 6);
  flash(c, t, 6.84, .4, .25, '200,235,255');
  END(c, t, {n: 14});
};

// 8.36–10.22 "Then, in twenty nineteen, rangers…" two rangers from behind on a ridge over the lava field: "2019"
S.tRangers = (c, t) => {
  const HZ = 860;
  c.save(); cam(c, t, [[8.36, 540, 1000, 1.18], [8.7, 540, 980, 1.0, 'o'], [10.22, 600, 940, 1.1, 'l']]);
  sky(c, HZ, {t});
  layer(c, g => { sea(g, HZ, t); volcano(g, 700, HZ + 4, 1300, 240, t, {seed: 9}); }, {blur: 3});
  ground(c, HZ, t, {seed: 12, depth: 900});
  for (const [x, y, s0] of [[260, 990, .3], [640, 950, .22], [880, 1050, .34], [470, 1110, .4]]){ patch(c, x, y, s0, 3 + x, t, 'back'); patch(c, x, y, s0, 3 + x, t, 'front'); }
  ridge(c, 1560);
  ranger(c, 330, 1650, 1.0, t, {bino: 0}); ranger(c, 735, 1672, 1.04, t, {bino: seg(t, 9.5, 9.9), flip: true});
  c.restore();
  num(c, '2019', 540, 420, 230, 'gold', tin(t, 8.94, .3));
  END(c, t);
};

// 10.22–13.02 "…found her. Hiding on a live volcano." binocular view: crash zoom onto her in a green patch,
// then the circles open and the camera pulls all the way back: she is a dot on a huge, smoking, glowing volcano
const FN = {x: 560, y: 1180, s: .3};
function flankWorld(c, t, glow = 0, o = {}){
  sky(c, 300, {t, sx: 950, sy: -300, c0: '#3D9AD8', c1: '#86C6EA', c2: '#DCEFF0'});
  volcano(c, 560, 2500, 4400, 2500, t, {seed: 13, glow, smokeS: 2.4, haze: 0, c0: '#A8A098', c1: '#5C544D', flowA: .3});
  c.save(); volPath(c, 560, 2500, 4400, 2500); c.clip(); ropes(c, 260, t, {seed: 51, n: 140, depth: 2300, x0: -900, xw: 2900}); c.restore();
  for (const [x, y, s0, sd] of [[200, 1500, .5, 61], [930, 1350, .45, 63], [380, 900, .25, 65], [790, 760, .2, 67], [120, 1100, .3, 69]]){ patch(c, x, y, s0, sd, t, 'back'); patch(c, x, y, s0, sd, t, 'front'); }
  patch(c, FN.x + 10, FN.y, .38, 71, t, 'back');
  tort(c, {x: FN.x, y: FN.y, s: FN.s, t, neck: o.neck ?? .6, lid: o.lid || 0, sd: .18, flip: o.flip});
  patch(c, FN.x - 30, FN.y + 10, .38, 71, t, 'front');
}
S.tScope = (c, t) => {
  const glow = seg(t, 11.8, 12.3);
  c.save(); cam(c, t, [[10.22, 360, 1150, 2.3], [10.30, 430, 1160, 2.3, 'l'], [10.62, 560, 1110, 3.7, 'b'], [11.26, 566, 1112, 3.85, 'l'], [12.0, 560, 760, .62, 'o'], [13.02, 560, 720, .58, 'l']]);
  flankWorld(c, t, glow, {neck: lerp(.3, .85, seg(t, 10.6, 11.0)), lid: t > 10.95 && t < 11.08 ? 1 : 0});
  c.restore();
  speed(c, 540, 960, .9*bump(t, 10.3, .34), 8);
  binoView(c, t < 11.26 ? 1 : lerp(1, 2.7, easeIn((t - 11.26)/.4)));
  flash(c, t, 10.6, .35, .22);
  END(c, t, {n: 14});
};

// 13.02–17.72 "But was she really the same species? The only other one died in nineteen oh six." Mauricio wonders,
// the museum male (left, on a plinth) and her (right); the camera turns to him, he greys out on "died": "1906"
S.tAsk = (c, t, lt, k, s, X, mp) => {
  const HZ = 760, die = seg(t, 16.0, 16.4), foc = seg(t, 15.3, 15.8);
  c.save(); cam(c, t, [[13.02, 540, 960, 1.15], [13.5, 540, 960, 1.0, 'o'], [14.3, 540, 960, 1.02, 'l'], [14.44, 540, 900, 1.12, 'b'], [15.3, 540, 900, 1.13, 'l'], [15.9, 420, 860, 1.24, 'o'], [16.44, 400, 850, 1.27, 'l'], [16.62, 390, 840, 1.38, 'b'], [17.72, 390, 840, 1.42, 'l']]);
  sky(c, HZ, {t});
  layer(c, g => { sea(g, HZ, t); volcano(g, 720, HZ + 4, 1400, 220, t, {seed: 17}); }, {blur: 4});
  ground(c, HZ, t, {seed: 19, depth: 1300});
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(c, 0, -200, 0, 800, [[0, `rgba(255,236,196,${.3 + .25*foc})`], [1, 'rgba(255,236,196,0)']]); c.beginPath(); c.moveTo(200, -300); c.lineTo(320, -300); c.lineTo(470, 800); c.lineTo(40, 800); c.closePath(); c.fill(); c.restore();
  c.fillStyle = lg(c, 0, 790, 0, 1100, [[0, '#7A5232'], [1, '#3A2414']]); c.beginPath(); c.roundRect(110, 796, 290, 300, 4); F(c); c.fillStyle = lg(c, 0, 770, 0, 800, [[0, '#A8794E'], [1, '#5C3C22']]); c.beginPath(); c.roundRect(80, 772, 350, 28, 6); F(c); c.beginPath(); c.roundRect(90, 1090, 330, 34, 6); F(c); c.fillStyle = 'rgba(255,220,160,.3)'; c.fillRect(80, 772, 350, 5);
  tort(c, {x: 255, y: 782, s: .5, pal: PM, sd: 1, neck: .3, t, gy: die*.85});
  patch(c, 830, 830, .5, 23, t, 'back');
  tort(c, {x: 800, y: 830, s: .52, t, neck: .7 + .1*Math.sin(t*1.3), walk: t*2, wa: .3, flip: true});
  patch(c, 860, 830, .5, 23, t, 'front');
  if (foc > 0){ c.fillStyle = lg(c, 420, 0, 1100, 0, [[0, 'rgba(6,12,20,0)'], [1, `rgba(6,12,20,${.45*foc})`]]); c.fillRect(420, -600, 1400, 2600); }
  c.restore();
  num(c, '?', 540, 430, 300, 'gold', tin(t, 13.3, .3), {rot: Math.sin(t*2)*.08, a: 1 - seg(t, 15.2, 15.5)});
  num(c, '1906', 330, 560, 200, 'gold', tin(t, 16.46, .3));
  mauIn(c, 560, 1080, 1.22, MP(mp, t));
  END(c, t);
};

// 17.72–21.50 "Scientists compared her DNA with that old male's. If they didn't match…"
// crash zoom skin → cell → nucleus → DNA, the old male's (sepia) helix slides in, a scan finds (hypothetical) breaks: red X
S.tDNA = (c, t) => {
  if (t < 18.32){ const u = clamp((t - 17.72)/.6); c.save(); camera(c, 540, 960, Math.exp(Math.log(5.2)*easeIn(u))); skinField(c, t); c.restore(); speed(c, 540, 960, .8*clamp(u*2.5), 7); }
  else if (t < 18.62){ const u = clamp((t - 18.32)/.3); c.save(); camera(c, 540, 960, Math.exp(lerp(Math.log(.8), Math.log(5), easeIn(u)))); cellField(c, t); c.restore(); speed(c, 540, 960, .8, 8); }
  else if (t < 18.86){ const u = clamp((t - 18.62)/.24); c.save(); camera(c, 540, 960, lerp(.85, 1.25, easeOut(u))); nucleus(c, t, u); if (u > .08) helix(c, 540, 960, 1500*easeOut(u), t, {a: u, amp: 92*u}); c.restore(); speed(c, 540, 960, .6*(1 - u), 9); }
  else {
    const sl = seg(t, 19.3, 19.8), herX = lerp(540, 380, sl), hisX = lerp(1450, 720, sl), sc = clamp((t - 20.44)/.85), z = lerp(1.3, 1, easeOut((t - 18.86)/.5));
    c.save(); camera(c, 540, 960, z*(1 + .06*bump(t, 21.0, .3)));
    labBg(c, t);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(herX, 960, 40, herX, 960, 520); g.addColorStop(0, 'rgba(255,190,80,.22)'); g.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = g; c.fillRect(herX - 520, 440, 1040, 1040); c.restore();
    helix(c, herX, 960, 1500, t);
    if (hisX < 1400) helix(c, hisX, 960, 1500, t, {old: true, sA: '206,178,136', sB: '166,138,104'});
    if (sc > 0) compare(c, herX, hisX, 92, 1500, sc, false, t);
    c.restore();
    grey(c, .45*seg(t, 20.36, 20.7));
    const xu = tin(t, 21.0, .22); if (xu > 0){ const R = 150*backOut(xu); c.save(); c.lineCap = 'round'; for (const [w, col] of [[52, 'rgba(10,12,18,.9)'], [34, '#E8473A']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(550 - R, 960 - R); c.lineTo(550 + R, 960 + R); c.moveTo(550 + R, 960 - R); c.lineTo(550 - R, 960 + R); c.stroke(); } c.restore(); }
  }
  flash(c, t, 18.32, .6, .2); flash(c, t, 18.62, .6, .2); flash(c, t, 18.84, .65, .3, '255,226,150');
  END(c, t, {n: 10});
};

// 21.50–23.90 "…she was just a lost tortoise from another island." map: from Fernandina back along a dotted route to Santa Cruz
S.tMap = (c, t) => {
  const fer = [mx(-91.55), my(-.37)], scz = [mx(-90.35), my(-.63)], cp = [420, 790];
  c.save(); cam(c, t, [[21.50, fer[0] + 20, fer[1], 2.8], [22.05, fer[0] + 30, fer[1], 2.9, 'l'], [22.7, 470, 1000, 1.25, 'o'], [23.9, 480, 1000, 1.18, 'l']]);
  gMap(c, t, {hi: .3, her: .5});
  route(c, fer, scz, cp, seg(t, 22.1, 23.0), t);
  ringAt(c, scz[0], scz[1], t, 23.18, 160, '255,255,255', .6);
  if (t > 23.0){ blob(c, scz[0], scz[1], 17*KM + 6, 10); c.save(); c.strokeStyle = `rgba(255,255,255,${.85*tin(t, 23.0, .3)})`; c.lineWidth = 6; c.setLineDash([16, 12]); c.stroke(); c.restore(); }
  c.restore();
  grey(c, .35);
  END(c, t, {n: 8});
};

// 23.90–24.96 "They matched." the scan runs gold, the two helices line up: crash zoom, gold flash
S.tLock = (c, t) => {
  const cl = seg(t, 23.92, 24.12), herX = lerp(380, 400, cl), hisX = lerp(720, 680, cl), sc = clamp((t - 23.98)/.34), gold = (i, f) => f < sc ? '255,206,80' : null;
  c.save(); cam(c, t, [[23.90, 540, 960, 1.0], [24.06, 540, 960, 1.03, 'l'], [24.34, 540, 960, 1.9, 'b'], [24.96, 540, 960, 2.05, 'l']]);
  labBg(c, t);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(540, 960, 40, 540, 960, 700); g.addColorStop(0, `rgba(255,200,90,${.35*sc})`); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(-200, 200, 1480, 1520); c.restore();
  helix(c, herX, 960, 1500, t, {rung: gold}); helix(c, hisX, 960, 1500, t, {old: true, sA: '206,178,136', sB: '166,138,104', rung: gold});
  compare(c, herX, hisX, 92, 1500, sc, true, t);
  c.restore();
  speed(c, 540, 960, .9*bump(t, 24.06, .3), 11);
  flash(c, t, 24.1, .55, .3, '255,226,150');
  sparkles(c, 540, 960, t, 24.12, 18, 420, 5);
  END(c, t, {n: 10});
};
// 24.96–26.12 "Same species." her and the museum male face to face, a thread of DNA between them, gold "="
S.tSame = (c, t) => {
  const HZ = 900;
  c.save(); cam(c, t, [[24.96, 540, 1060, 1.25], [25.3, 540, 1060, 1.0, 'o'], [26.12, 540, 1060, 1.06, 'l']]);
  sky(c, HZ, {t}); layer(c, g => { sea(g, HZ, t); volcano(g, 540, HZ + 4, 1500, 260, t, {seed: 21}); }, {blur: 4});
  ground(c, HZ, t, {seed: 25});
  const herO = {x: 215, y: 1200, s: .78, t, neck: .8}, himO = {x: 870, y: 1200, s: .8, t, pal: PM, sd: 1, neck: .6, flip: true};
  tort(c, herO); tort(c, {...himO, alpha: .94});
  const hu = seg(t, 25.0, 25.45); if (hu > .1){ c.save(); c.translate(540, 870); c.rotate(-Math.PI/2); helix(c, 0, 0, 560*hu, t, {amp: 46, per: 170, a: hu, rung: () => '255,206,80'}); c.restore(); }
  c.restore();
  num(c, '=', 540, 640, 320, 'gold', tin(t, 25.0, .3));
  sparkles(c, 540, 1060, t, 25.05, 12, 300, 9);
  END(c, t);
};

// 26.12–28.20 "Different from every other tortoise in the Galápagos." the camera sweeps west over the islands,
// every other tortoise greys out as it passes, Fernandina turns gold, then the whole archipelago
S.tArch = (c, t) => {
  const K = [[26.12, mx(-89.55), my(-.95), 2.3], [26.55, mx(-90.3), my(-.6), 2.3, 'l'], [27.0, mx(-90.8), my(-.3), 2.3, 'l'], [27.45, mx(-91.25), my(-.45), 2.4, 'l'], [27.86, mx(-91.5), my(-.38), 2.6, 'l'], [28.2, 560, 1010, 1.0, 'o']];
  const cx = t < 27.86 ? kf(t, K)[0] : mx(-91.5), LON = {scr: -89.5, esp: -89.66, scz: -90.35, sfe: -90.06, flo: -90.43, san: -90.77, pnz: -90.66, rab: -90.7, bal: -90.28, isa: -91.15, pin: -90.75, mar: -90.47, gen: -89.95};
  const dim = n => LON[n] == null ? 0 : clamp((mx(LON[n]) - cx - 30)/120), hi = seg(t, 27.55, 27.9);
  c.save(); cam(c, t, K); gMap(c, t, {hi, dim, icons: true, her: hi}); ringAt(c, mx(-91.55), my(-.37), t, 27.9, 260); c.restore();
  END(c, t, {n: 8});
};

// a clean, deep stage for the two known tortoises: dusk-blue sky, a gold horizon, a lava shelf
function stage(c, t, dark = 0){
  c.fillStyle = lg(c, 0, -300, 0, 1150, [[0, mix('#1B4A6E', '#08182A', dark)], [.72, mix('#4E7F9E', '#132C40', dark)], [1, mix('#F2C27A', '#4A3A2A', dark)]]); c.fillRect(-1500, -1500, W + 3000, 2652);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(540, 1150, 20, 540, 1150, 900); g.addColorStop(0, `rgba(255,200,120,${.45*(1 - dark*.7)})`); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(-400, 300, 1880, 1700); c.restore();
  c.fillStyle = lg(c, 0, 1150, 0, 2100, [[0, mix('#615851', '#221D1A', dark)], [1, mix('#1E1B19', '#0A0908', dark)]]); c.fillRect(-1500, 1150, W + 3000, 2000);
  ropes(c, 1150, t, {seed: 81, n: 50, depth: 900, hi: '255,206,150'});
  c.fillStyle = 'rgba(255,214,150,.45)'; c.fillRect(-1500, 1148, W + 3000, 4);
}
const TW = {him: {x: 300, y: 1180, s: .6, pal: PM, sd: 1, neck: .3}, her: {x: 790, y: 1180, s: .58, flip: true, neck: .75, sd: .18}};
function caseLines(c, t, glint = -1){ c.save(); c.strokeStyle = 'rgba(220,240,250,.6)'; c.lineWidth = 4; c.strokeRect(90, 900, 420, 290); c.strokeStyle = 'rgba(160,120,60,.85)'; c.lineWidth = 8; c.strokeRect(86, 896, 428, 8);
  if (glint >= 0 && glint <= 1){ c.beginPath(); c.rect(90, 900, 420, 290); c.clip(); c.globalCompositeOperation = 'lighter'; const x = lerp(-100, 700, glint); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x, 900); c.lineTo(x + 60, 900); c.lineTo(x - 100, 1190); c.lineTo(x - 160, 1190); c.closePath(); c.fill(); }
  c.restore(); }
// 28.20–30.84 "So now we know of exactly two." they slide in from both sides: gold "2" (Mauricio shows two fingers)
S.tTwo = (c, t, lt, k, s, X, mp) => {
  const inL = easeOut(clamp((t - 28.2)/.55));
  stage(c, t);
  c.save(); cam(c, t, [[28.20, 540, 960, 1.15], [28.7, 540, 960, 1.0, 'o'], [30.0, 540, 960, 1.03, 'l'], [30.2, 540, 940, 1.14, 'b'], [30.84, 540, 940, 1.18, 'l']]);
  c.save(); c.translate(lerp(-320, TW.him.x, inL) - TW.him.x, 0); tort(c, {...TW.him, t}); caseLines(c, t); c.restore();
  tort(c, {...TW.her, x: lerp(1420, TW.her.x, inL), t, walk: t*2.2, wa: 1 - inL});
  c.restore();
  num(c, '2', 540, 520, 400, 'gold', tin(t, 30.06, .3));
  ringAt(c, 540, 520, t, 30.06, 300);
  mauIn(c, 205, 1470, .82, MP(mp, t));
  END(c, t);
};
// 30.84–33.56 "One is in a museum. The other is her." x-ray: his still skeleton (cold), then a whip pan to her beating heart
S.tXray = (c, t) => {
  stage(c, t, .55);
  const xa = seg(t, 30.88, 31.08), xb = seg(t, 32.2, 32.42);
  c.save(); cam(c, t, [[30.84, 540, 940, 1.18], [30.88, 540, 940, 1.18, 'l'], [31.14, 300, 1010, 2.1, 'b'], [32.2, 300, 1010, 2.2, 'l'], [32.5, 760, 1030, 2.2, 'o'], [32.98, 760, 1030, 2.25, 'l'], [33.14, 755, 1060, 2.75, 'b'], [33.56, 755, 1060, 2.85, 'l']]);
  if (xa < 1) tort(c, {...TW.him, t, alpha: 1 - xa}); xTort(c, {...TW.him, t, tint: XCOLD, alpha: xa}); caseLines(c, t, (t - 31.5)/.5);
  if (xb < 1) tort(c, {...TW.her, t, alpha: 1 - xb}); if (xb > 0) xTort(c, {...TW.her, t, tint: XWARM, alive: true, alpha: xb});
  const [hx0, hy0] = localW(TW.her, tGeo(TW.her).ex(.38), -150); ringAt(c, hx0, hy0, t, 33.0, 160, '255,120,90'); ringAt(c, hx0, hy0, t, 33.2, 220, '255,200,110');
  c.restore();
  speed(c, 540, 960, .9*bump(t, 30.88, .3), 12); speed(c, 540, 960, .8*bump(t, 32.22, .3), 13);
  flash(c, t, 31.1, .35, .22, '200,235,255'); flash(c, t, 33.12, .3, .22, '255,190,150');
  END(c, t, {n: 12});
};

// 33.56–37.66 "And she's a female. Without a male, her species ends with her."
// alone at golden hour (♀), a ghost of the male appears beside her and crumbles to ash, then a crash zoom into her eye
const AL = {x: 610, y: 1330, s: .8};
const alO = t => ({...AL, t, neck: lerp(.5, .9, seg(t, 33.7, 34.4)), sd: .18, lid: t > 35.48 && t < 35.62 ? 1 : 0});
function goldWorld(c, t, HZ = 1000){
  sky(c, HZ, {t, c0: '#4E86BE', c1: '#EBC08C', c2: '#FFE0AE', sx: 960, sy: 760, sun: 1, cloudA: .7});
  layer(c, g => { sea(g, HZ, t); volcano(g, 500, HZ + 6, 1600, 300, t, {seed: 29, c0: '#5E4E52', c1: '#9C8378', haze: .35}); }, {blur: 3});
  ground(c, HZ, t, {seed: 31, c0: '#B49A80', c1: '#86705E', c2: '#574A42', hi: '255,206,150'});
}
S.tAlone = (c, t) => {
  if (t < 36.3){
    const o = alO(t), [ex, ey] = headW(o), gm = seg(t, 35.02, 35.25)*(1 - seg(t, 35.5, 35.8));
    c.save(); cam(c, t, [[33.56, 560, 1100, 1.18], [34.0, 560, 1090, 1.0, 'o'], [36.02, 590, 1060, 1.12, 'l'], [36.3, ex, ey, 4.2, 'i']]);
    goldWorld(c, t);
    c.save(); c.translate(AL.x - 330, AL.y + 4); c.scale(1, .09); const sh = c.createRadialGradient(0, 0, 10, 0, 0, 520); sh.addColorStop(0, 'rgba(40,20,10,.45)'); sh.addColorStop(1, 'rgba(40,20,10,0)'); c.fillStyle = sh; c.fillRect(-520, -520, 1040, 1040); c.restore();
    patch(c, AL.x + 40, AL.y, .7, 83, t, 'back');
    if (gm > 0){ const go = {x: 245, y: 1335, s: .8, t, pal: PM, sd: 1, neck: .5, noShadow: true}, G2 = tGeo(go); tort(c, {...go, gy: .35, alpha: .6*gm});
      c.save(); c.translate(go.x, go.y); c.scale(go.s, go.s); c.beginPath(); poly(c, G2.shell); c.setLineDash([16, 12]); c.lineDashOffset = -t*40; c.strokeStyle = `rgba(255,214,120,${.95*gm})`; c.lineWidth = 6; c.shadowColor = 'rgba(255,190,80,.9)'; c.shadowBlur = 16; c.stroke(); c.restore(); }
    ash(c, 200, 1220, .8, t, 35.5, 1.1, 3); ash(c, 300, 1180, .7, t, 35.56, 1.1, 5);
    tort(c, o);
    patch(c, AL.x - 80, AL.y + 10, .7, 83, t, 'front');
    c.restore();
    femaleSign(c, 840, 520, 120, tin(t, 34.22, .3)*(1 - seg(t, 35.85, 36.05)));
    speed(c, 540, 960, .9*seg(t, 36.0, 36.25), 13);
  } else {
    c.save(); cam(c, t, [[36.3, 540, 960, .8], [36.48, 540, 960, 1.0, 'o'], [37.66, 540, 960, 1.14, 'l']]);
    bigEye(c, 540, 900, 250, t, {reflect: seg(t, 36.7, 37.4), lid: t > 37.0 && t < 37.18 ? Math.sin((t - 37.0)/.18*Math.PI) : 0});
    c.restore();
  }
  flash(c, t, 36.3, .6, .25);
  END(c, t, {col: '255,214,160'});
};

// 37.66–39.40 "And the lava keeps coming." a glowing pahoehoe front creeps toward her green patch
S.tLava = (c, t) => {
  const HZ = 900, fx = lerp(430, 690, seg(t, 37.66, 39.4));
  c.save(); cam(c, t, [[37.66, 560, 1000, 1.0], [37.9, 560, 1010, 1.02, 'l'], [38.12, 520, 1060, 1.3, 'b'], [39.40, 560, 1070, 1.48, 'l']]);
  sky(c, HZ, {t, c0: '#4A86BA', c1: '#A9C4D0', c2: '#E6D8C6', sun: .7});
  layer(c, g => { sea(g, HZ, t); volcano(g, 600, HZ + 6, 1500, 300, t, {seed: 33, glow: .9, smokeS: 1.3}); }, {blur: 3});
  ground(c, HZ, t, {seed: 35});
  patch(c, 840, 1120, .42, 41, t, 'back'); tort(c, {x: 820, y: 1120, s: .36, t, neck: .7, ha: -.1, flip: true}); patch(c, 860, 1120, .42, 41, t, 'front');
  lavaFront(c, fx, 905, t, {ty: 1130});
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(c, 0, 1000, 0, H, [[0, 'rgba(255,110,40,0)'], [1, `rgba(255,110,40,${.18 + .05*Math.sin(t*9)})`]]); c.fillRect(0, 0, W, H); c.restore();
  END(c, t, {col: '255,180,120'});
};

// 39.40–41.54 "But rangers found tracks. And droppings." footprints stamp across the ash; crash zoom into one,
// the bones of the foot light up inside it; a whip to the droppings
const TR = (() => { const a = [150, 1750], b = [900, 300], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  return Array.from({length: 9}, (_, i) => { const f = i/8, sd = i % 2 ? 1 : -1; return [lerp(a[0], b[0], f) + nx*50*sd, lerp(a[1], b[1], f) + ny*50*sd, ang + Math.PI/2, 39.45 + i*.08]; }); })();
const DG = [420, 640];
S.tTracks = (c, t) => {
  const P5 = TR[5];
  c.save(); cam(c, t, [[39.40, 540, 1060, 1.12], [39.8, 540, 1020, 1.0, 'o'], [40.1, 560, 990, 1.02, 'l'], [40.38, P5[0], P5[1], 2.7, 'b'], [41.0, P5[0], P5[1], 2.8, 'l'], [41.24, DG[0], DG[1], 2.3, 'o'], [41.54, DG[0], DG[1], 2.4, 'l']]);
  ashGround(c, t);
  for (const [x, y, rot, t0] of TR) print(c, x, y, 1, rot, tin(t, t0, .12));
  footBones(c, P5[0], P5[1], 1, P5[2], seg(t, 40.25, 40.5));
  const du = tin(t, 41.05, .3); if (du > 0) dung(c, DG[0], DG[1], .7*backOut(du), t);
  ringAt(c, DG[0], DG[1], t, 41.12, 140, '255,214,110');
  c.restore();
  speed(c, 540, 960, .9*bump(t, 40.14, .3), 14); speed(c, 540, 960, .7*bump(t, 41.02, .26), 15);
  flash(c, t, 40.36, .3, .2, '200,240,255');
  END(c, t, {n: 12});
};

// 41.54–44.86 "From at least two or three more, somewhere on that volcano." three trails climb the volcano: "2" → "2–3"
const TRAILS = [[[560, 1500], [250, 760], [300, 1250], 41.6, 42.3], [[560, 1500], [610, 560], [720, 1000], 42.15, 42.8], [[560, 1500], [900, 800], [990, 1300], 42.6, 43.2]];
S.tMore = (c, t) => {
  c.save(); cam(c, t, [[41.54, 560, 1350, 1.5], [41.9, 560, 1200, 1.05, 'o'], [42.22, 560, 1150, 1.05, 'l'], [42.4, 560, 1120, 1.22, 'b'], [43.3, 560, 1080, 1.24, 'l'], [44.1, 560, 600, .8, 'o'], [44.86, 560, 560, .76, 'l']]);
  flankWorld(c, t, .35, {neck: .5});
  for (const [a, b, cp, t0, t1] of TRAILS){ const u = seg(t, t0, t1), N = 16;
    for (let i = 0; i < N; i++){ const f = (i + .5)/N; if (f > u) break; const p = qpt(a, b, cp, f), q = qpt(a, b, cp, Math.min(1, f + .02)), an = Math.atan2(q[1] - p[1], q[0] - p[0]), sd = i % 2 ? 1 : -1, x = p[0] - Math.sin(an)*12*sd, y = p[1] + Math.cos(an)*12*sd;
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, 22); g.addColorStop(0, 'rgba(255,220,120,.95)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.fillRect(x - 22, y - 22, 44, 44); c.restore(); }
    const e = seg(t, t1 - .1, t1 + .3); if (e > 0) tort(c, {x: b[0], y: b[1], s: .14, t, gy: 1, alpha: .6*e, neck: .5, noShadow: true}); }
  fog(c, 620, 260, .45, t, 24); fog(c, 300, 300, .4, t, -16);
  c.restore();
  num(c, t < 42.72 ? '2' : '2–3', 540, 420, 260, 'gold', t < 42.72 ? tin(t, 42.26, .3) : tin(t, 42.72, .3));
  END(c, t, {n: 14});
};

// 44.86–46.80 "Nobody knows yet if one of them is a male." three silhouettes in the mist, each a "?";
// crash zoom into the middle one on "male": x-ray, a "?" where its heart is
const SIL = [[250, 1010, .36, 44.94], [560, 930, .3, 45.14], [850, 1040, .4, 45.40]];
S.tWho = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[44.86, 560, 960, 1.15], [45.2, 560, 960, 1.0, 'o'], [46.12, 560, 950, 1.04, 'l'], [46.4, 560, 870, 2.4, 'b'], [46.8, 560, 870, 2.55, 'l']]);
  sky(c, 700, {t, c0: '#7FA9C4', c1: '#C9D8DE', c2: '#EEF1F0', sun: .5, cloudA: .5});
  layer(c, g => volcano(g, 560, 720, 1800, 420, t, {seed: 37, c0: '#8E8A88', c1: '#C2C0BC', haze: .7, smokeA: .7, flowA: .5}), {blur: 5});
  ground(c, 720, t, {seed: 39, c0: '#B9B6B0', c1: '#8E8A84', c2: '#66625D', haze: .9});
  fog(c, 860, 220, .32, t, 26);
  for (const [x, y, s0] of SIL) tort(c, {x, y, s: s0, t, gy: .85, alpha: .82, neck: .5, sd: x === 560 ? .6 : .2});
  const xa = seg(t, 46.2, 46.4); if (xa > 0) xTort(c, {x: 560, y: 930, s: .3, t, sd: .6, neck: .5, tint: XCOLD, alpha: xa});
  for (const [x, y, s0, t0] of SIL) num(c, '?', x - 20*s0, y - 330*s0, 150*Math.max(.7, s0*2.4), 'gold', tin(t, t0, .3), {rot: Math.sin(t*2 + x)*.08, a: x === 560 ? 1 - xa : 1});
  num(c, '?', 560 + tGeo({sd: .6}).ex(.2)*.3, 930 - 170*.3, 90, 'gold', tin(t, 46.32, .3));
  fog(c, 1080, 260, .32, t, -18);
  c.restore();
  speed(c, 540, 960, .9*bump(t, 46.14, .3), 17);
  flash(c, t, 46.38, .4, .25, '200,235,255');
  mauIn(c, 200, 1470, .8, MP(mp, t));
  END(c, t, {n: 12});
};

// 46.80–49.56 "If you could search that volcano, would you go looking for him?" Mauricio holds the binoculars out to us;
// at the end the camera dives into a lens (and the loop shot opens out of the binoculars onto frame 0)
S.tSearch = (c, t, lt, k, s, X, mp) => {
  const HZ = 1060;
  c.save(); cam(c, t, [[46.8, 540, 960, 1.12], [47.2, 540, 960, 1.0, 'o'], [49.56, 540, 960, 1.07, 'l']]);
  sky(c, HZ, {t}); layer(c, g => { sea(g, HZ, t); volcano(g, 560, HZ + 6, 1700, 440, t, {seed: 43, glow: .35, smokeS: 1.3, flowA: .5}); }, {blur: 5});
  ground(c, HZ, t, {seed: 45}); lavaCactus(c, 920, 1300, 1.0, 6); lavaCactus(c, 130, 1250, .8, 8);
  c.restore();
  const pz = easeIn(clamp((t - 48.8)/.76)), lx = 540 + 70*1.32, ly = 860 + 262*1.32;
  c.save(); if (pz > 0){ c.translate(lx, ly); const z = Math.exp(Math.log(4.5)*pz); c.scale(z, z); c.translate(-lx, -ly); }
  mauIn(c, 540, 860, 1.32, MP(mp, t), {prop: binoProp});
  c.restore();
  speed(c, lx, ly, .8*pz, 19);
  END(c, t);
};

// ===================================================================== THUMBNAIL (HB comic mould, like wood-frog's wThumb)
// node tools/thumb.js ../fernandina-tortoise/video.js ../fernandina-tortoise/thumbnail.png tThumb
const GOLDC = '#FFC72C', PT = {sh0:'#6E5A40', sh1:'#B8975E', sh2:'#2E2418', seam:'#120D08', ring:'#3A2C1C', sk0:'#D2BC94', sk1:'#9C8762', sk2:'#5E503C', claw:'#2C251E', eye:'#4A260C'};
function thumbText(c, txt, x, y, size, col, rot = 0, maxW = 1010){
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const sx = .74; const w = c.measureText(txt).width*sx; if (w > maxW) size *= maxW/w; c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.scale(sx, 1);
  c.lineJoin = 'round'; c.miterLimit = 2;
  c.strokeStyle = '#000'; c.lineWidth = size*.2; c.strokeText(txt, 0, size*.05); c.fillStyle = '#000'; c.fillText(txt, 0, size*.07);
  c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0);
  c.fillStyle = 'rgba(255,255,255,.28)'; c.save(); c.beginPath(); c.rect(-W, -size*.6, W*2, size*.34); c.clip(); c.fillText(txt, 0, 0); c.restore(); c.restore();
}
function sticker(c, draw, r = 10, shadow = true){ // draw off-screen, stamp a thick black silhouette around it, then the drawing
  const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d'); draw(q);
  const sil = document.createElement('canvas'); sil.width = W; sil.height = H; const z = sil.getContext('2d'); z.drawImage(o, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#000'; z.fillRect(0, 0, W, H);
  c.save(); if (shadow){ c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.shadowOffsetX = 16; c.shadowOffsetY = 18; }
  for (let i = 0; i < 24; i++){ const a = i/24*TAU; c.drawImage(sil, Math.cos(a)*r, Math.sin(a)*r); } c.restore();
  c.drawImage(o, 0, 0);
}
function hatch(c, x0, y0, x1, y1, gap = 16, col = 'rgba(0,0,0,.18)', w = 3){ c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0 - (y1 - y0); x < x1; x += gap){ c.moveTo(x, y1); c.lineTo(x + (y1 - y0), y0); } c.stroke(); c.restore(); }
function inkRiver(c, pts, w){ c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.shadowColor = 'rgba(255,120,20,.9)'; c.shadowBlur = 40; c.strokeStyle = '#000'; c.lineWidth = w + 14; smooth(c, pts); c.stroke(); c.restore();
  c.strokeStyle = '#E8460E'; c.lineWidth = w; smooth(c, pts); c.stroke(); c.strokeStyle = '#FF9A1E'; c.lineWidth = w*.6; smooth(c, pts); c.stroke(); c.strokeStyle = '#FFE680'; c.lineWidth = w*.22; smooth(c, pts); c.stroke(); }
// her head turned to the camera (thumbnail only): heavy-lidded "I've seen it all" eyes, flat unimpressed beak
function comicHead(c, x, y, k, P){
  const ink = '#000';
  c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round';
  const hp = () => { c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(118, -152, 172, -70, 156, 4); c.bezierCurveTo(146, 60, 108, 104, 70, 134); c.quadraticCurveTo(36, 160, 0, 162); c.quadraticCurveTo(-36, 160, -70, 134); c.bezierCurveTo(-108, 104, -146, 60, -156, 4); c.bezierCurveTo(-172, -70, -118, -152, 0, -150); c.closePath(); };
  hp(); c.fillStyle = lg(c, -40, -150, 40, 150, [[0, '#E6D3AE'], [.45, P.sk0], [1, P.sk2]]); c.fill();
  c.save(); hp(); c.clip();
  const cg = c.createRadialGradient(150, 60, 10, 150, 60, 200); cg.addColorStop(0, 'rgba(255,140,50,.55)'); cg.addColorStop(1, 'rgba(255,140,50,0)'); c.fillStyle = cg; c.fillRect(-160, -160, 320, 320);
  c.strokeStyle = 'rgba(40,28,16,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-70, -128); c.lineTo(-30, -96); c.lineTo(30, -96); c.lineTo(70, -128); c.moveTo(-30, -96); c.lineTo(-46, -58); c.moveTo(30, -96); c.lineTo(46, -58); c.moveTo(-46, -58); c.lineTo(46, -58); c.stroke();
  c.fillStyle = 'rgba(255,245,220,.35)'; c.beginPath(); c.ellipse(-30, -118, 60, 18, -.15, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(60,40,22,.35)'; c.lineWidth = 3; for (const sx of [-1, 1]) for (const [px, py, R] of [[128, 40, 13], [112, 66, 12], [136, 14, 11], [96, 90, 11], [140, -14, 10], [118, 8, 9], [104, 40, 9]]){ c.beginPath(); for (let q = 0; q < 6; q++){ const aa = q*TAU/6 + .3; const X = sx*px + Math.cos(aa)*R, Y = py + Math.sin(aa)*R*.85; q ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.stroke(); }
  c.restore();
  hp(); c.strokeStyle = ink; c.lineWidth = 9; c.stroke();
  for (const sx of [-1, 1]){ const ex = sx*80, ey = -10, r = 40;
    c.fillStyle = 'rgba(40,26,14,.55)'; c.beginPath(); c.ellipse(ex, ey + 4, r*1.45, r*1.22, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFF6E6'; c.beginPath(); c.arc(ex, ey, r, 0, TAU); c.fill();
    const ig = c.createRadialGradient(ex - 8 + sx*4, ey - 2, 2, ex + sx*4, ey + 6, r*.78); ig.addColorStop(0, '#C07A30'); ig.addColorStop(.6, '#7A4012'); ig.addColorStop(1, '#2A1406'); c.fillStyle = ig; c.beginPath(); c.arc(ex + sx*4, ey + 8, r*.72, 0, TAU); c.fill();
    c.fillStyle = '#0C0603'; c.beginPath(); c.arc(ex + sx*4, ey + 10, r*.34, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(ex - 12 + sx*4, ey + 2, r*.2, r*.15, -.5, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(ex, ey, r + 2, 0, TAU); c.clip(); c.fillStyle = lg(c, 0, ey - r, 0, ey + 4, [[0, '#E2CDA4'], [1, P.sk1]]); c.beginPath(); c.moveTo(ex - r - 4, ey - r - 4); c.lineTo(ex + r + 4, ey - r - 4); c.lineTo(ex + r + 4, ey + 2 - sx*6); c.quadraticCurveTo(ex, ey + 10, ex - r - 4, ey + 2 + sx*6); c.closePath(); c.fill(); c.restore();
    c.strokeStyle = ink; c.lineWidth = 7; c.beginPath(); c.moveTo(ex - r, ey + 2 + sx*6); c.quadraticCurveTo(ex, ey + 10, ex + r, ey + 2 - sx*6); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.arc(ex, ey, r, 0, TAU); c.stroke();
    c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.moveTo(ex - r*1.1, ey - r*1.12 + sx*4); c.quadraticCurveTo(ex, ey - r*1.42, ex + r*1.1, ey - r*1.12 - sx*4); c.stroke(); }
  // muzzle and a flat, unimpressed mouth with the small hook of the beak in the middle
  c.fillStyle = 'rgba(255,242,215,.3)'; c.beginPath(); c.ellipse(0, 70, 78, 40, 0, 0, TAU); c.fill();
  c.fillStyle = '#120A05'; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*17, 50, 7.5, 5.5, sx*.35, 0, TAU); c.fill(); }
  c.strokeStyle = ink; c.lineWidth = 8; c.beginPath(); c.moveTo(-102, 104); c.quadraticCurveTo(-50, 96, -14, 98); c.lineTo(0, 110); c.lineTo(14, 98); c.quadraticCurveTo(50, 96, 102, 104); c.stroke();
  c.lineWidth = 6; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*102, 104); c.quadraticCurveTo(sx*112, 110, sx*108, 122); c.stroke(); }
  c.strokeStyle = 'rgba(40,26,14,.4)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-40, 134); c.quadraticCurveTo(0, 146, 40, 134); c.stroke();
  c.restore();
}
function comicNeck(c, a, b, w0, w1, bend = 60){ // a thick wrinkled neck from under the shell (a) up to the head (b)
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang), mx = (a[0] + b[0])/2 + nx*bend, my = (a[1] + b[1])/2 + ny*bend;
  c.beginPath(); c.moveTo(a[0] + nx*w0, a[1] + ny*w0); c.quadraticCurveTo(mx + nx*(w0 + w1)/2, my + ny*(w0 + w1)/2, b[0] + nx*w1, b[1] + ny*w1); c.lineTo(b[0] - nx*w1, b[1] - ny*w1); c.quadraticCurveTo(mx - nx*(w0 + w1)/2, my - ny*(w0 + w1)/2, a[0] - nx*w0, a[1] - ny*w0); c.closePath();
  c.fillStyle = lg(c, b[0] - w1*1.4, 0, b[0] + w1*1.2, 0, [[0, '#5E503C'], [.45, '#A8926C'], [.8, '#D6BC90'], [1, '#E8A060']]); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 9; c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(30,20,10,.55)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 1; i < 9; i++){ const f = (i + .3*Math.sin(i*2.3))/9, px = lerp(a[0], b[0], f) + nx*bend*Math.sin(f*Math.PI), py = lerp(a[1], b[1], f) + ny*bend*Math.sin(f*Math.PI), w = lerp(w0, w1, f);
    c.lineWidth = i % 2 ? 5 : 3.5; c.beginPath(); c.moveTo(px + nx*w*.95, py + ny*w*.95); c.quadraticCurveTo(px + Math.cos(ang)*22, py + Math.sin(ang)*22, px - nx*w*.6, py - ny*w*.6); c.stroke(); }
  c.restore();
}
S.tThumb = (c) => { const t = 2.2;
  // clear Galápagos sky, comic light shafts
  c.fillStyle = lg(c, 0, 0, 0, 1150, [[0, '#0B5FB8'], [.55, '#2A98E2'], [1, '#A6DEF4']]); c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,240,.1)'; [[150, 120], [480, 90], [800, 150]].forEach(([x, w]) => { c.beginPath(); c.moveTo(x + 300, 0); c.lineTo(x + 300 + w, 0); c.lineTo(x - 200 + w*2, 1250); c.lineTo(x - 260, 1250); c.closePath(); c.fill(); });
  // the eruption column, inked puffs
  sticker(c, q => { for (const [x, y, R] of [[560, 640, 90], [660, 600, 110], [520, 540, 100], [640, 480, 130], [470, 420, 120], [760, 400, 140], [600, 330, 150], [840, 290, 150], [380, 300, 130], [700, 200, 160], [960, 210, 130], [240, 240, 120]]){
    q.fillStyle = '#D8D1CB'; q.beginPath(); q.arc(x, y, R, 0, TAU); q.fill(); }
    for (const [x, y, R] of [[560, 640, 90], [660, 600, 110], [520, 540, 100], [640, 480, 130], [470, 420, 120], [760, 400, 140], [600, 330, 150], [840, 290, 150], [380, 300, 130], [700, 200, 160], [960, 210, 130], [240, 240, 120]]){ q.fillStyle = '#F6F2EE'; q.beginPath(); q.arc(x - R*.14, y - R*.18, R*.78, 0, TAU); q.fill(); } }, 6, false);
  // Fernandina erupting: lava fountain, inked, hatched, glowing rivers
  const VX = 600, VB = 1080, VW = 1600, VH = 380;
  { const g = c.createRadialGradient(VX, VB - VH, 10, VX, VB - VH, 420); g.addColorStop(0, 'rgba(255,170,60,.95)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(VX - 450, VB - VH - 420, 900, 700); }
  sticker(c, q => { const r = rng(31); for (let i = 0; i < 16; i++){ const a = -Math.PI/2 + (r() - .5)*1.6, d = 40 + r()*170, x = VX + Math.cos(a)*d*1.3, y = VB - VH - 10 + Math.sin(a)*d, R = 10 + r()*16;
    const g = q.createRadialGradient(x - R*.3, y - R*.3, 1, x, y, R); g.addColorStop(0, '#FFF2A0'); g.addColorStop(.5, '#FFA020'); g.addColorStop(1, '#E2420C'); q.fillStyle = g; q.beginPath(); q.arc(x, y, R, 0, TAU); q.fill(); }
  }, 6, false);
  volPath(c, VX, VB, VW, VH); c.fillStyle = lg(c, 0, VB - VH, 0, VB, [[0, '#4A3E3A'], [1, '#76665C']]); c.fill();
  c.save(); volPath(c, VX, VB, VW, VH); c.clip(); hatch(c, 0, VB - VH, W, VB, 18, 'rgba(0,0,0,.2)');
  c.fillStyle = lg(c, VX - VW/2, 0, VX + VW/2, 0, [[0, 'rgba(10,20,40,.3)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,220,160,.2)']]); c.fillRect(0, VB - VH - 20, W, VH + 40);
  { const cg = c.createRadialGradient(VX, VB - VH, 10, VX, VB - VH, 360); cg.addColorStop(0, 'rgba(255,150,40,.95)'); cg.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = cg; c.fillRect(VX - 400, VB - VH - 100, 800, 500); }
  inkRiver(c, [[VX - 50, VB - VH + 10], [VX - 120, VB - VH + 120], [VX - 230, VB - VH + 220], [VX - 280, VB - 60], [VX - 360, VB + 20]], 30);
  inkRiver(c, [[VX + 60, VB - VH + 14], [VX + 140, VB - VH + 130], [VX + 250, VB - VH + 220], [VX + 330, VB - 40], [VX + 450, VB + 20]], 28);
  c.restore();
  c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = 7; volPath(c, VX, VB, VW, VH); c.stroke();
  // black lava field
  const gp = () => { c.beginPath(); c.moveTo(-20, 1070); c.quadraticCurveTo(300, 1040, 560, 1064); c.quadraticCurveTo(820, 1090, W + 20, 1050); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.closePath(); };
  gp(); c.fillStyle = lg(c, 0, 1050, 0, H, [[0, '#5A504A'], [.35, '#38312D'], [1, '#1C1817']]); c.fill();
  c.save(); gp(); c.clip(); hatch(c, 0, 1060, W, H, 22, 'rgba(0,0,0,.22)');
  c.strokeStyle = 'rgba(150,138,128,.5)'; c.lineWidth = 4; c.lineCap = 'round'; { const r = rng(9); for (let i = 0; i < 30; i++){ const y = 1110 + Math.pow(r(), 1.3)*800, sc0 = .3 + (y - 1080)/700, x = r()*W, R = (40 + r()*40)*sc0;
    for (let k = 0; k < 3; k++){ c.beginPath(); c.ellipse(x, y + k*9*sc0, R*(1 - k*.18), R*.32*(1 - k*.18), 0, Math.PI*1.08, Math.PI*1.92); c.stroke(); } } }
  inkRiver(c, [[1050, 1080], [1040, 1180], [1080, 1260]], 34);
  c.restore();
  gp(); c.strokeStyle = '#000'; c.lineWidth = 7; c.stroke();
  // the lava front at her feet, bottom right
  sticker(c, q => { q.fillStyle = lg(q, 0, 1660, 0, H, [[0, '#FFB030'], [.4, '#F2600E'], [1, '#B8300A']]); q.beginPath(); q.moveTo(W + 40, 1600); q.quadraticCurveTo(930, 1640, 900, 1720); q.quadraticCurveTo(820, 1760, 840, 1830); q.quadraticCurveTo(760, 1870, 770, H + 40); q.lineTo(W + 40, H + 40); q.closePath(); q.fill();
    q.fillStyle = 'rgba(46,24,14,.9)'; for (const [x, y, rx, ry] of [[1030, 1700, 56, 20], [960, 1790, 46, 16], [1050, 1830, 62, 22], [900, 1890, 44, 14]]){ q.beginPath(); q.ellipse(x, y, rx, ry, -.2, 0, TAU); q.fill(); } }, 8, false);
  // her green patch and bushes, left
  sticker(c, q => { q.fillStyle = lg(q, 0, 1700, 0, H, [[0, '#9CC24A'], [1, '#5E8A2C']]); q.beginPath(); q.ellipse(300, 1880, 640, 170, 0, 0, TAU); q.fill();
    const r = rng(14); for (const [bx, by, R] of [[70, 1330, 120], [180, 1250, 90], [20, 1460, 100]]){ for (let k = 0; k < 4; k++){ const x = bx + (r() - .5)*R*1.2, y = by + (r() - .5)*R*.6, RR = R*(.55 + r()*.35);
      const g = q.createRadialGradient(x + RR*.3, y - RR*.4, 4, x, y, RR); g.addColorStop(0, '#D8E070'); g.addColorStop(.6, '#86AC3C'); g.addColorStop(1, '#4C7226'); q.fillStyle = g; q.beginPath(); q.arc(x, y, RR, 0, TAU); q.fill(); } } }, 7, false);
  // Fernanda: shell big and close, neck rising, head turned to the camera
  const TO = {x: 330, y: 1900, s: 1.62, t, pal: PT, sd: .18, noShadow: true, noHead: true};
  sticker(c, q => { const nb = localW(TO, 120, -110); comicNeck(q, nb, [770, 1350], 104, 80, -70);
    TOON = 7; try { tort(q, TO); } finally { TOON = 0; } comicHead(q, 770, 1230, 1.32, PT); }, 11);
  // lava light from the bottom right, embers
  c.save(); c.globalCompositeOperation = 'lighter'; { const g = c.createRadialGradient(1000, 1820, 20, 1000, 1820, 760); g.addColorStop(0, 'rgba(255,120,30,.45)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 1000, W, H - 1000); }
  { const r = rng(44); for (let i = 0; i < 16; i++){ const x = 970 + r()*110, y = 1080 + r()*800, R = 4 + r()*7, g = c.createRadialGradient(x, y, 0, x, y, R*3); g.addColorStop(0, 'rgba(255,230,140,1)'); g.addColorStop(.35, 'rgba(255,140,40,.8)'); g.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = g; c.fillRect(x - R*3, y - R*3, R*6, R*6); } }
  c.restore();
  c.save(); c.filter = 'saturate(1.25) contrast(1.08)'; c.drawImage(c.canvas, 0, 0); c.restore();
  thumbText(c, 'NOT', 540, 195, 310, GOLDC, -.02);
  thumbText(c, 'EXTINCT', 540, 455, 340, GOLDC, .015);
  grain(c);
};

Object.assign(ANI.scenes, S);
window.TORT = {tort, xTort, tGeo, headW};
})();
