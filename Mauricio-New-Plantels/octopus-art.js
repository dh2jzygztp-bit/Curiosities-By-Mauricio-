'use strict';
// =====================================================================
//  OCTOPUS ART: the deep-sea octopus mother (Graneledone boreopacifica) that guarded her eggs for 53 months,
//  and the scenes of her Short (../octopus-mother/). Illustrated-documentary look (REFERENCIA_HB.md, ESTILO_ILUSTRADO.md):
//  soft realistic animals, no comic outline, numbers are the only text in the picture. Its own identity:
//   - the deep sea lit by the robot sub's floodlights: teal water, warm pools of light on the canyon wall, marine snow
//   - a "macro lens" for every anatomical zoom: her eye, her empty stomach, the colour cells in her skin, the embryo,
//     the warm springs in false colour, the two optic glands between her eyes
//   - the robot sub that comes back 18 times; the last frame is frame 0 (loop)
//  Scenes read the absolute time `t` of the voice (../octopus-mother/words.json), so beats land on words.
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

// ------------------------------------------------------------ light and shadow (from the python art)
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

const XC = {edge:'150,215,255', fill:'#0B2236', bone:'225,242,255', core:'90,160,220'};
function glowPath(c, path, w, col = XC.bone, a = 1, blur = 18){ c.save(); c.shadowColor = `rgba(${XC.edge},.85)`; c.shadowBlur = blur; c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; path(); c.stroke(); c.restore(); }
function dashRing(c, x, y, rx, ry, a, col = '255,205,90', w = 7, t = 0){ if (a <= 0) return; c.save(); c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = w; c.setLineDash([22, 16]); c.lineDashOffset = -t*40; c.shadowColor = `rgba(${col},.8)`; c.shadowBlur = 12; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke(); c.restore(); }
function torchProp(c){ c.save(); c.translate(150, 300); c.rotate(-.55); c.fillStyle = lg(c, 0, -22, 0, 22, [[0, '#5A5E66'], [.5, '#C8CCD4'], [1, '#3A3E46']]); c.beginPath(); c.roundRect(-30, -20, 150, 40, 10); c.fill();
  c.fillStyle = '#2A2C30'; c.beginPath(); c.moveTo(120, -30); c.lineTo(170, -40); c.lineTo(170, 40); c.lineTo(120, 30); c.closePath(); c.fill(); c.fillStyle = '#FFF6D0'; c.beginPath(); c.ellipse(170, 0, 10, 38, 0, 0, TAU); c.fill();
  c.strokeStyle = '#17120F'; c.lineWidth = 6; c.beginPath(); c.roundRect(-30, -20, 150, 40, 10); c.stroke(); c.restore(); }

// ===================================================================== THE DEEP SEA
// water: lighter where the floodlights are, never black (rule 3 of the octopus script)
function sea(c, o = {}){ c.fillStyle = lg(c, 0, o.y0 ?? -200, 0, o.y1 ?? H + 200, [[0, o.top || '#3A9FBA'], [.55, o.mid || '#18678A'], [1, o.deep || '#0D3C5A']]);
  c.fillRect(-3000, -3000, W + 6000, H + 6000); }
// marine snow drifting down in scene coordinates (box x0..x1, y0..y1)
function snow(c, t, o = {}){ const r = rng(o.seed || 9), n = o.n || 60, [x0, y0, x1, y1] = o.box || [-200, -200, W + 200, H + 200], w = x1 - x0, h = y1 - y0;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const sp = 14 + r()*30, x = x0 + ((r()*w + Math.sin(t*.6 + i)*22) % w + w) % w, y = y0 + ((r()*h + t*sp) % h + h) % h, R = (1.5 + r()*3.5)*(o.s || 1);
    c.fillStyle = `rgba(${o.col || '220,240,255'},${(.18 + .4*r())*(o.a ?? 1)})`; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); }
  c.restore(); }
// a floodlight cone (additive), from (x, y) at angle ang
function beam(c, x, y, ang, spread, len, a, col = '210,245,255'){ if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 4, x, y, len); g.addColorStop(0, `rgba(${col},${.55*a})`); g.addColorStop(.35, `rgba(${col},${.2*a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, len, ang - spread, ang + spread); c.closePath(); c.fill();
  const h = c.createRadialGradient(x, y, 0, x, y, 60); h.addColorStop(0, `rgba(255,255,255,${.9*a})`); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; c.fillRect(x - 60, y - 60, 120, 120);
  c.restore(); }
// a pool of light on a surface (additive glow)
function pool2(c, x, y, rx, ry, a, col = '255,236,200'){ if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(1, ry/rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${col},${.35*a})`); g.addColorStop(.6, `rgba(${col},${.12*a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }

// the canyon wall, seen face on: boulders, ledges, cracks, white sponges; lit warm in the middle (o.lx, o.ly, o.lr), cold at the edges
function wall(c, t, o = {}){ const r = rng(o.seed || 21), x0 = o.x0 ?? -700, x1 = o.x1 ?? W + 700, y0 = o.y0 ?? -900, y1 = o.y1 ?? H + 900;
  c.fillStyle = lg(c, 0, y0, 0, y1, [[0, o.ca || '#86908F'], [.5, o.cb || '#939790'], [1, o.cc || '#626C70']]); c.fillRect(x0, y0, x1 - x0, y1 - y0);
  // big boulders and ledges, lit from the top right
  for (let i = 0; i < (o.n || 70); i++){ const x = x0 + r()*(x1 - x0), y = y0 + r()*(y1 - y0), R = 60 + r()*190, sq = .55 + r()*.4, rot = (r() - .5)*.8;
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = 'rgba(30,34,40,.35)'; c.beginPath(); c.ellipse(-R*.12, R*sq*.22, R*1.02, R*sq*1.02, 0, 0, TAU); c.fill();
    c.fillStyle = lg(c, R*.6, -R*sq, -R*.5, R*sq, [[0, mix('#CFCFC4', '#E0DDD0', r())], [.55, mix('#949A94', '#A4A69C', r())], [1, '#58626A']]);
    c.beginPath(); c.ellipse(0, 0, R, R*sq, 0, 0, TAU); c.fill(); c.save(); c.fillStyle = texPat(c); c.globalAlpha = .35; c.fill(); c.restore();
    if (r() > .55){ c.strokeStyle = 'rgba(40,36,30,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-R*.6, -R*sq*.1); c.quadraticCurveTo(0, R*sq*.2, R*.5, -R*sq*.3); c.stroke(); }
    c.restore(); }
  // cracks
  c.strokeStyle = 'rgba(28,26,24,.55)'; c.lineCap = 'round';
  for (let i = 0; i < 16; i++){ let x = x0 + r()*(x1 - x0), y = y0 + r()*(y1 - y0); c.lineWidth = 3 + r()*5; c.beginPath(); c.moveTo(x, y);
    for (let k = 0; k < 6; k++){ x += (r() - .5)*120; y += 40 + r()*80; c.lineTo(x, y); } c.stroke(); }
  // white and yellow sponges, little anemones
  for (let i = 0; i < (o.sponges ?? 26); i++){ const x = x0 + r()*(x1 - x0), y = y0 + r()*(y1 - y0), R = 10 + r()*26, col = r() > .7 ? '#E9D38A' : '#E6E2D6';
    if (o.keep && Math.hypot(x - o.keep[0], y - o.keep[1]) < o.keep[2]) continue;
    c.fillStyle = 'rgba(20,20,20,.3)'; c.beginPath(); c.ellipse(x - 3, y + 5, R*1.05, R*.8, 0, 0, TAU); c.fill();
    c.fillStyle = lg(c, x + R, y - R, x - R, y + R, [[0, '#FFFFFF'], [.5, col], [1, '#9E9A8E']]); c.beginPath(); c.ellipse(x, y, R, R*.75, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(60,56,48,.45)'; c.beginPath(); c.arc(x + R*.2, y - R*.15, R*.22, 0, TAU); c.fill(); }
  if (o.lx != null) lowKey(c, o.lx, o.ly, o.lr || 1100, {c0: 'rgb(255,246,230)', c1: o.c1 || 'rgb(170,190,200)', c2: o.c2 || 'rgb(40,80,110)', m: .5});
}

// ===================================================================== THE OCTOPUS (Graneledone boreopacifica), brooding, face on
// (x, y) = between the eyes; s = scale (eyes ~190 apart at s 1). o.pale 0..1 (purple → almost white), o.t time,
// o.look (pupil), o.blink 0..1, o.reach (arms lift), o.hug (arms close round the eggs), o.alpha
const OCT = {skin:['#8A4F86', '#D9CDD4'], hi:['#D9A2CC', '#FBF6F8'], sh:['#3E1F45', '#8D8592'], wart:['#B47AAE', '#EEE6EA'], web:['rgba(58,24,60,.7)', 'rgba(140,128,140,.55)']};
const ARMS = [ // [base x, base y, start angle (deg, 90 = down), length, curl]
  [-92, 54, 170, 430, -.9], [-70, 70, 140, 460, -.75], [-42, 84, 116, 420, -.5], [-14, 92, 98, 380, .35],
  [14, 92, 82, 380, -.35], [42, 84, 64, 420, .5], [70, 70, 40, 460, .75], [92, 54, 10, 430, .9]];
function armPts(i, t, o){ const [bx, by, a0, L0, cu] = ARMS[i], N = 26, L = L0*(o.len || 1), P = [];
  let x = bx, y = by, a = a0*Math.PI/180 - (o.reach || 0)*Math.sign(90 - a0 || 1)*.5;
  for (let k = 0; k <= N; k++){ const f = k/N; P.push([x, y]);
    const curl = cu*(.01 + .16*Math.pow(f, 3))*(1 + (o.hug || 0)*.6) + Math.sin(t*(1.4 + i*.13) + k*.35 + i*1.7)*.02*(o.wave ?? 1);
    a += curl*1.15; x += Math.cos(a)*L/N; y += Math.sin(a)*L/N; }
  return P; }
function tube(c, P, w0, w1){ const n = P.length, Lf = [], Rt = [];
  for (let k = 0; k < n; k++){ const p = P[k], q = P[Math.min(n - 1, k + 1)], pp = P[Math.max(0, k - 1)], dx = q[0] - pp[0], dy = q[1] - pp[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, Math.pow(k/(n - 1), .8));
    Lf.push([p[0] - dy/l*w, p[1] + dx/l*w]); Rt.push([p[0] + dy/l*w, p[1] - dx/l*w]); }
  c.beginPath(); Lf.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y));
  const e = P[n - 1]; c.arc(e[0], e[1], w1, 0, TAU); Rt.reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
  return {Lf, Rt: Rt.reverse()}; }
function octoArm(c, i, t, o){ const P = armPts(i, t, o), pale = o.pale || 0, sk = mix(OCT.skin[0], OCT.skin[1], pale), hi = mix(OCT.hi[0], OCT.hi[1], pale), sh = mix(OCT.sh[0], OCT.sh[1], pale);
  const {Lf, Rt} = tube(c, P, 40, 5);
  const p0 = P[0], pe = P[P.length - 1]; c.fillStyle = lg(c, p0[0] + 60, p0[1] - 60, pe[0] - 40, pe[1] + 40, [[0, hi], [.35, sk], [1, sh]]); c.fill();
  c.save(); c.fillStyle = texPat(c); c.globalAlpha = .22; c.fill(); c.restore();
  // the sucker side shows where the arm curls (one row, Graneledone): little cream cups
  const side = ARMS[i][2] > 90 ? Rt : Lf;
  for (let k = 6; k < P.length - 2; k += 2){ const [ax, ay] = side[k], [px, py] = P[k], R = lerp(13, 3, k/P.length), sx = lerp(px, ax, .78), sy = lerp(py, ay, .78);
    c.fillStyle = mix('#E9C9C6', '#FFFFFF', pale); c.beginPath(); c.ellipse(sx, sy, R, R*.8, 0, 0, TAU); c.fill();
    c.fillStyle = mix('#9A6A78', '#C9BDC2', pale); c.beginPath(); c.arc(sx, sy, R*.42, 0, TAU); c.fill(); }
  // highlight along the lit edge
  c.save(); c.strokeStyle = `rgba(255,240,250,${.35 - .1*pale})`; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
  const lit = ARMS[i][2] > 90 ? Lf : Rt; for (let k = 1; k < lit.length*.7; k++){ const [x, y] = lit[k], [px, py] = P[k]; const X = lerp(px, x, .7), Y = lerp(py, y, .7); k > 1 ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); c.restore();
  return P; }
function octoEye(c, x, y, R, o){ const pale = o.pale || 0, sk = mix(OCT.skin[0], OCT.skin[1], pale), hi = mix(OCT.hi[0], OCT.hi[1], pale), sh = mix(OCT.sh[0], OCT.sh[1], pale);
  // the bump the eye sits in
  c.fillStyle = 'rgba(20,8,24,.35)'; c.beginPath(); c.ellipse(x - 2, y + 8, R*1.75, R*1.5, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, x + R, y - R*1.4, x - R, y + R*1.2, [[0, hi], [.55, sk], [1, sh]]); c.beginPath(); c.ellipse(x, y, R*1.62, R*1.42, 0, 0, TAU); c.fill();
  c.save(); c.fillStyle = texPat(c); c.globalAlpha = .25; c.fill(); c.restore();
  // the eyeball: silver-gold iris, a dark ring, a horizontal slit pupil
  const g = c.createRadialGradient(x - R*.25, y - R*.1, R*.05, x, y, R); g.addColorStop(0, '#F4E7C0'); g.addColorStop(.55, '#B99A5E'); g.addColorStop(.9, '#4E3A1E'); g.addColorStop(1, '#22170C');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(70,50,24,.45)'; c.lineWidth = Math.max(1, R*.05); for (let k = 0; k < 16; k++){ const a = k/16*TAU; c.beginPath(); c.moveTo(x + Math.cos(a)*R*.42, y + Math.sin(a)*R*.42); c.lineTo(x + Math.cos(a)*R*.9, y + Math.sin(a)*R*.9); c.stroke(); }
  const pw = R*(1.25 + .2*(o.dilate || 0)), ph = R*(.2 + .5*(o.dilate || 0)); c.fillStyle = '#070405'; c.beginPath(); c.ellipse(x + (o.look || 0)*R*.15, y + R*.05, pw/2, ph/2, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x + R*.32, y - R*.38, R*.18, R*.1, -.4, 0, TAU); c.fill();
  // heavy upper lid (half closed when she is tired), lower lid
  const lid = clamp(.38 + (o.tired || 0)*.25 + (o.blink || 0)*.62);
  c.fillStyle = lg(c, x, y - R*1.3, x, y, [[0, hi], [1, sk]]); c.beginPath(); c.moveTo(x - R*1.35, y - R*.1); c.quadraticCurveTo(x, y - R*1.9, x + R*1.35, y - R*.1);
  c.quadraticCurveTo(x, y - R*1.05 + lid*R*2.2, x - R*1.35, y - R*.1); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(30,10,30,.5)'; c.lineWidth = Math.max(1.5, R*.08); c.beginPath(); c.moveTo(x - R*1.1, y - R*.25); c.quadraticCurveTo(x, y - R*1.05 + lid*R*2.2, x + R*1.1, y - R*.25); c.stroke();
  c.fillStyle = sk; c.beginPath(); c.moveTo(x - R*1.2, y + R*.4); c.quadraticCurveTo(x, y + R*1.15, x + R*1.2, y + R*.4); c.quadraticCurveTo(x, y + R*1.6, x - R*1.2, y + R*.4); c.fill(); }
function octo(c, x, y, s, o = {}){ const t = o.t || 0, pale = o.pale || 0, br = 1 + Math.sin(t*1.6)*.025*(o.breath ?? 1);
  c.save(); c.translate(x, y); c.scale(s, s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  const sk = mix(OCT.skin[0], OCT.skin[1], pale), hi = mix(OCT.hi[0], OCT.hi[1], pale), sh = mix(OCT.sh[0], OCT.sh[1], pale);
  // web between the arms
  const AP = []; for (let i = 0; i < 8; i++) AP.push(armPts(i, t, o));
  c.fillStyle = mix('#3A1840', '#8C808C', pale); c.globalAlpha *= .85; c.beginPath(); c.moveTo(AP[0][0][0], AP[0][0][1]);
  for (let i = 0; i < 8; i++){ const p = AP[i][9]; c.lineTo(p[0], p[1]); if (i < 7){ const q = AP[i + 1][9]; c.quadraticCurveTo((p[0] + q[0])/2, (p[1] + q[1])/2 - 30, q[0], q[1]); } }
  c.lineTo(AP[7][0][0], AP[7][0][1]); c.closePath(); c.fill(); c.globalAlpha /= .85;
  // outer arms behind, middle arms in front
  for (const i of [0, 7, 1, 6, 2, 5, 3, 4]) octoArm(c, i, t, o);
  // the mantle: a big warty sac above the eyes, breathing
  c.save(); c.translate(0, -150); c.scale(br, br*1.02); c.rotate(Math.sin(t*.7)*.03);
  c.fillStyle = 'rgba(20,10,24,.35)'; c.beginPath(); c.ellipse(-10, 18, 178, 214, 0, 0, TAU); c.fill();
  const mg = c.createRadialGradient(70, -90, 20, 0, 0, 240); mg.addColorStop(0, hi); mg.addColorStop(.5, sk); mg.addColorStop(1, sh);
  c.fillStyle = mg; c.beginPath(); c.ellipse(0, 0, 168, 206, 0, 0, TAU); c.fill(); c.save(); c.fillStyle = texPat(c); c.globalAlpha = .25; c.fill(); c.restore();
  const r = rng(41); c.save(); c.beginPath(); c.ellipse(0, 0, 168, 206, 0, 0, TAU); c.clip();
  for (let i = 0; i < 70; i++){ const a = r()*TAU, d = Math.sqrt(r()), wx = Math.cos(a)*d*160, wy = Math.sin(a)*d*198, R = 5 + r()*9, lit = clamp(.5 + (wx - wy)/400);
    c.fillStyle = `rgba(20,8,24,${.25*(1 - pale*.5)})`; c.beginPath(); c.arc(wx - R*.25, wy + R*.3, R, 0, TAU); c.fill();
    c.fillStyle = mix(mix(OCT.wart[0], OCT.wart[1], pale), '#FFFFFF', lit*.35); c.beginPath(); c.arc(wx, wy, R*.85, 0, TAU); c.fill(); }
  const r2 = rng(43); for (let i = 0; i < 26; i++){ const a = r2()*TAU, d = Math.sqrt(r2()), R = 18 + r2()*40; c.fillStyle = `rgba(${pale > .5 ? '150,130,150' : '60,20,60'},${.16*(1 - pale*.6)})`;
    c.beginPath(); c.ellipse(Math.cos(a)*d*150, Math.sin(a)*d*190, R, R*.7, r2()*3, 0, TAU); c.fill(); }
  c.fillStyle = lg(c, 0, -206, 0, 206, [[0, 'rgba(255,255,255,0)'], [.75, 'rgba(255,255,255,0)'], [1, 'rgba(20,0,30,.3)']]); c.fillRect(-170, -210, 340, 420);
  c.restore();
  c.strokeStyle = `rgba(255,236,250,${.5 - .2*pale})`; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 160, 198, 0, -1.3, -.1); c.stroke();
  c.strokeStyle = `rgba(150,220,255,${.35})`; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 162, 200, 0, 2.2, 3.4); c.stroke();
  c.restore();
  // the head between mantle and arms
  c.fillStyle = lg(c, 80, -60, -80, 80, [[0, hi], [.5, sk], [1, sh]]); c.beginPath(); c.ellipse(0, 10, 132, 96, 0, 0, TAU); c.fill();
  c.save(); c.fillStyle = texPat(c); c.globalAlpha = .22; c.fill(); c.restore();
  octoEye(c, -88, -10, 24, o); octoEye(c, 88, -10, 24, o);
  c.restore(); }

// ===================================================================== THE EGGS: teardrop capsules on stalks, hanging off the rock
// cluster around (x, y), s scale; o.stage 0..1 (yolk → embryo → eyes), o.empty 0..1 (torn, empty capsules), o.n
const EGGS = (() => { const r = rng(57), E = []; for (let i = 0; i < 64; i++){ const a = r()*TAU, d = Math.sqrt(r()); E.push([Math.cos(a)*d*250, Math.sin(a)*d*150, .8 + r()*.4, (r() - .5)*.5, r()]); }
  return E.sort((p, q) => p[1] - q[1]); })();
function egg1(c, x, y, sz, rot, o, ph = 0){ const L = 92*sz, Wd = 34*sz, st = o.stage || 0, em = o.empty || 0, t = o.t || 0;
  c.save(); c.translate(x, y); c.rotate(rot + Math.sin(t*1.3 + ph*9)*.04);
  c.strokeStyle = 'rgba(240,230,210,.7)'; c.lineWidth = 3*sz; c.beginPath(); c.moveTo(0, -L*.25); c.lineTo(0, -L*.5); c.stroke();
  const path = () => { c.beginPath(); c.moveTo(0, -L*.28); c.bezierCurveTo(Wd*.9, -L*.12, Wd, L*.38, 0, L*.5); c.bezierCurveTo(-Wd, L*.38, -Wd*.9, -L*.12, 0, -L*.28); c.closePath(); };
  if (em < 1){ c.save(); c.globalAlpha *= 1 - em;
    path(); c.fillStyle = lg(c, Wd, -L*.2, -Wd, L*.5, [[0, 'rgba(255,252,240,.95)'], [.5, 'rgba(236,224,200,.88)'], [1, 'rgba(170,160,150,.85)']]); c.fill();
    if (st > 0){ c.save(); path(); c.clip();
      const yolk = lerp(1, .35, st); c.fillStyle = 'rgba(244,190,110,.85)'; c.beginPath(); c.ellipse(0, L*.2 - (1 - yolk)*L*.05, Wd*.55*yolk, L*.2*yolk, 0, 0, TAU); c.fill();
      if (st > .25){ const e = clamp((st - .25)/.75); c.globalAlpha *= .85;
        c.strokeStyle = `rgba(196,120,150,${.6*e})`; c.lineWidth = Wd*.09; c.lineCap = 'round'; for (let q = -2; q <= 2; q++){ c.beginPath(); c.moveTo(q*Wd*.07, -L*.02); c.lineTo(q*Wd*.16, -L*.02 - L*.16*e); c.stroke(); }
        c.fillStyle = `rgba(214,150,170,${.45 + .4*e})`; c.beginPath(); c.ellipse(0, L*.14, Wd*.3*e + 2, L*.16*e + 2, 0, 0, TAU); c.fill();
        if (st > .6){ const ee = clamp((st - .6)/.4); c.fillStyle = '#1A0E12'; for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(sd*Wd*.13, L*.0, Wd*.07*backOut(ee), Wd*.05*backOut(ee), 0, 0, TAU); c.fill(); } }
        c.globalAlpha /= .85; }
      c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(Wd*.32, L*.02, Wd*.12, L*.16, -.15, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(120,100,90,.35)'; c.lineWidth = 2*sz; path(); c.stroke(); c.restore(); }
  if (em > 0){ c.save(); c.globalAlpha *= em; // the empty, torn capsule: see-through, ragged at the bottom
    c.beginPath(); c.moveTo(0, -L*.28); c.bezierCurveTo(Wd*.9, -L*.12, Wd, L*.3, Wd*.5, L*.36);
    for (let k = 0; k < 6; k++){ const f = k/5; c.lineTo(lerp(Wd*.5, -Wd*.5, f), L*(.36 + (k % 2 ? .1 : -.02))); }
    c.bezierCurveTo(-Wd, L*.3, -Wd*.9, -L*.12, 0, -L*.28); c.closePath();
    c.fillStyle = 'rgba(230,236,238,.22)'; c.fill(); c.strokeStyle = 'rgba(240,246,248,.75)'; c.lineWidth = 2.4*sz; c.stroke(); c.restore(); }
  c.restore(); }
function eggs(c, x, y, s, o = {}){ c.save(); c.translate(x, y); c.scale(s, s); const n = Math.min(EGGS.length, o.n || 64);
  for (let i = 0; i < n; i++){ const [ex, ey, sz, rot, ph] = EGGS[i]; egg1(c, ex, ey, sz, rot, o, ph); }
  c.restore(); }

// ===================================================================== A BABY OCTOPUS (hatchling): a little adult, ready to go
function baby(c, x, y, s, o = {}){ const t = o.t || 0, p = Math.sin(t*6 + (o.ph || 0)), pale = o.pale ?? .2;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.globalAlpha *= o.a ?? 1;
  for (let i = 0; i < 8; i++){ const a = Math.PI/2 + (i - 3.5)*.16*(1 + .5*p), L = 120 + 18*p; c.strokeStyle = mix('#C77FA9', '#EBD6E2', pale); c.lineCap = 'round'; c.lineWidth = 14;
    c.beginPath(); c.moveTo((i - 3.5)*7, 40); c.quadraticCurveTo(Math.cos(a)*L*.5 + (i - 3.5)*10, 40 + Math.sin(a)*L*.5, Math.cos(a + (i - 3.5)*.12)*L, 40 + Math.sin(a)*L); c.stroke(); }
  c.fillStyle = lg(c, 40, -80, -40, 60, [[0, mix('#F3C2DE', '#FFFFFF', pale)], [.6, mix('#C77FA9', '#E9D4E0', pale)], [1, mix('#6E3560', '#A898A6', pale)]]);
  c.beginPath(); c.ellipse(0, -36, 62*(1 - .06*p), 80*(1 + .06*p), 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(0, 26, 54, 34, 0, 0, TAU); c.fill();
  for (const sd of [-1, 1]){ c.fillStyle = '#F7E3B0'; c.beginPath(); c.arc(sd*34, 22, 13, 0, TAU); c.fill(); c.fillStyle = '#120A0E'; c.beginPath(); c.roundRect(sd*34 - 9, 19, 18, 6, 3); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(20, -70, 14, 26, -.3, 0, TAU); c.fill();
  c.restore(); }

// ===================================================================== A KING CRAB (lithodid), from above and in front, walking
function crab(c, x, y, s, o = {}){ const t = o.t || 0, w = o.walk ?? t*7;
  c.save(); c.translate(x, y); c.scale(s*(o.flip ? -1 : 1), s); c.rotate(o.rot || 0);
  const legC = ['#B4442A', '#E3774A'];
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++){ const ph = w + k*2.1 + (sd > 0 ? Math.PI : 0), lift = Math.max(0, Math.sin(ph))*18, sw = Math.cos(ph)*.14;
    const a0 = (sd > 0 ? 0 : Math.PI) + sd*(-.55 + k*.5 + sw), kx = Math.cos(a0)*150, ky = Math.sin(a0)*120 - 70 - lift, fx = Math.cos(a0)*270, fy = Math.sin(a0)*150 + 60;
    c.strokeStyle = legC[0]; c.lineWidth = 20; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(sd*40, 10 + k*18); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    c.strokeStyle = legC[1]; c.lineWidth = 7; c.beginPath(); c.moveTo(sd*40, 6 + k*18); c.lineTo(kx, ky - 6); c.lineTo(fx, fy - 4); c.stroke();
    c.fillStyle = '#FFD7B0'; for (let q = 1; q < 5; q++){ const px = lerp(kx, fx, q/5), py = lerp(ky, fy, q/5) - 12; c.beginPath(); c.moveTo(px - 4, py + 6); c.lineTo(px, py - 8); c.lineTo(px + 4, py + 6); c.closePath(); c.fill(); } }
  // claws
  for (const sd of [-1, 1]){ const cl = Math.sin(t*3 + sd)*.15; c.save(); c.translate(sd*56, -70); c.rotate(sd*(-.5 + cl));
    c.fillStyle = lg(c, 0, -30, 0, 30, [[0, '#F08A5C'], [1, '#9A3420']]); c.beginPath(); c.ellipse(0, -40, 26, 44, 0, 0, TAU); c.fill(); c.restore(); }
  // carapace: pear-shaped, spiny
  c.fillStyle = 'rgba(20,10,8,.35)'; c.beginPath(); c.ellipse(6, 18, 104, 92, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, 60, -80, -60, 80, [[0, '#FF9E6E'], [.5, '#D2553A'], [1, '#7A2416']]); c.beginPath(); c.moveTo(0, -96); c.bezierCurveTo(90, -90, 108, 40, 60, 84); c.quadraticCurveTo(0, 110, -60, 84); c.bezierCurveTo(-108, 40, -90, -90, 0, -96); c.fill();
  c.save(); c.fillStyle = texPat(c); c.globalAlpha = .3; c.fill(); c.restore();
  const r = rng(73); c.fillStyle = '#FFE0C4'; for (let i = 0; i < 26; i++){ const a = r()*TAU, d = Math.sqrt(r()), px = Math.cos(a)*d*80, py = Math.sin(a)*d*80; c.beginPath(); c.moveTo(px - 5, py + 5); c.lineTo(px, py - 10); c.lineTo(px + 5, py + 5); c.closePath(); c.fill(); }
  for (const sd of [-1, 1]){ c.fillStyle = '#1A0A06'; c.beginPath(); c.arc(sd*20, -94, 8, 0, TAU); c.fill(); c.fillStyle = '#FFE8D0'; c.beginPath(); c.arc(sd*20 + 2, -97, 3, 0, TAU); c.fill(); }
  c.restore(); }

// ===================================================================== THE ROBOT SUB (an ROV like MBARI's), side on, facing left (o.flip faces right)
function rov(c, x, y, s, o = {}){ const t = o.t || 0, L = o.lights ?? 1;
  c.save(); c.translate(x, y + Math.sin(t*1.1)*6); c.scale(s*(o.flip ? -1 : 1), s); c.rotate(Math.sin(t*.8)*.02);
  // tether
  c.strokeStyle = '#E8C23A'; c.lineWidth = 10; c.beginPath(); c.moveTo(60, -150); c.bezierCurveTo(70, -400, 180, -600, 160, -1400); c.stroke();
  // frame
  c.fillStyle = '#2A2E33'; c.beginPath(); c.roundRect(-210, -20, 420, 150, 18); c.fill();
  c.fillStyle = lg(c, 0, -20, 0, 130, [[0, '#F4F6F7'], [1, '#A9B1B8']]); c.beginPath(); c.roundRect(-200, 10, 400, 110, 14); c.fill();
  // yellow float on top
  c.fillStyle = lg(c, 0, -150, 0, -10, [[0, '#FFE36A'], [.6, '#F2B51C'], [1, '#B47A08']]); c.beginPath(); c.roundRect(-215, -150, 430, 140, 30); c.fill();
  c.save(); c.fillStyle = texPat(c); c.globalAlpha = .2; c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.roundRect(-190, -138, 300, 26, 13); c.fill();
  // thrusters
  for (const tx of [-170, 170]){ c.fillStyle = '#1E2226'; c.beginPath(); c.roundRect(tx - 34, 120, 68, 52, 10); c.fill(); c.fillStyle = '#3A4046'; c.beginPath(); c.arc(tx, 146, 18, 0, TAU); c.fill(); }
  // camera dome and the two floodlights at the front (left)
  c.fillStyle = '#20262C'; c.beginPath(); c.arc(-210, 60, 46, 0, TAU); c.fill();
  const dg = c.createRadialGradient(-222, 50, 4, -210, 60, 40); dg.addColorStop(0, '#9FE6FF'); dg.addColorStop(1, '#0C2E44'); c.fillStyle = dg; c.beginPath(); c.arc(-212, 60, 34, 0, TAU); c.fill();
  for (const ly of [-10, 120]){ c.fillStyle = '#30363C'; c.beginPath(); c.roundRect(-250, ly - 22, 50, 44, 10); c.fill();
    c.fillStyle = L > 0 ? `rgba(255,252,235,${.4 + .6*L})` : '#55606A'; c.beginPath(); c.ellipse(-252, ly, 9, 20, 0, 0, TAU); c.fill(); }
  // the manipulator arm
  c.strokeStyle = '#8A949C'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-120, 130); c.lineTo(-190, 200); c.lineTo(-260, 190); c.stroke();
  c.restore();
  return [x - 252*s*(o.flip ? -1 : 1), y - 10*s, x - 252*s*(o.flip ? -1 : 1), y + 120*s]; }

// ===================================================================== THE MACRO LENS (every anatomical zoom goes through it)
// drawX(g) draws the inside with the same transform as c; the lens is a disc (cx, cy, R) in scene coordinates
function lensM(c, cx, cy, R, drawX, o = {}){ if (R <= 2) return;
  const g = off('lensM'); g.setTransform(c.getTransform());
  g.fillStyle = o.bg || '#07263A'; g.beginPath(); g.arc(cx, cy, R*1.02, 0, TAU); g.fill();
  if (o.grid !== false){ g.save(); g.strokeStyle = 'rgba(120,210,255,.08)'; g.lineWidth = 2; for (let x = cx - R; x < cx + R; x += 40){ g.beginPath(); g.moveTo(x, cy - R); g.lineTo(x, cy + R); g.stroke(); } for (let y = cy - R; y < cy + R; y += 40){ g.beginPath(); g.moveTo(cx - R, y); g.lineTo(cx + R, y); g.stroke(); } g.restore(); }
  drawX(g);
  g.setTransform(c.getTransform()); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pool.lensM, 0, 0); c.restore();
  c.save(); c.shadowColor = 'rgba(140,230,255,.9)'; c.shadowBlur = 30; c.strokeStyle = 'rgba(210,245,255,.95)'; c.lineWidth = Math.max(5, R*.03); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.restore();
  c.save(); c.strokeStyle = o.rim || 'rgba(255,205,90,.95)'; c.lineWidth = Math.max(7, R*.045); c.beginPath(); c.arc(cx, cy, R + Math.max(7, R*.045)*.9, 0, TAU); c.stroke(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.ellipse(cx - R*.35, cy - R*.45, R*.4, R*.15, -.6, 0, TAU); c.fill(); c.restore(); }

// ===================================================================== X-RAY OF THE OCTOPUS, front view, same frame as octo() (0, 0 between the eyes)
// o.a alpha, o.stomach 0..1 (the empty stomach glows red and dashed), o.glands 0..1 (the two optic glands glow orange),
// o.signal 0..1 (waves from the glands down the body), o.gone 0..1 (glands removed)
function octoX(c, x, y, s, o = {}){ const t = o.t || 0, A = o.a ?? 1; if (A <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= A;
  const B = (v) => `rgba(${XC.bone},${v})`;
  // body outline
  c.fillStyle = 'rgba(120,200,255,.08)'; c.beginPath(); c.ellipse(0, -150, 168, 206, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 10, 132, 96, 0, 0, TAU); c.fill();
  glowPath(c, () => { c.beginPath(); c.ellipse(0, -150, 168, 206, 0, 0, TAU); }, 4, XC.edge, .5, 10);
  glowPath(c, () => { c.beginPath(); c.ellipse(0, 10, 132, 96, 0, Math.PI*.05, Math.PI*.95, true); }, 4, XC.edge, .45, 10);
  for (let i = 0; i < 8; i++){ const P = armPts(i, t, o); glowPath(c, () => { c.beginPath(); P.forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); }, 3, XC.edge, .35, 6); }
  // gills (feathery), the 3 hearts, the ink sac
  for (const sd of [-1, 1]){ c.save(); c.translate(sd*108, -170); c.rotate(sd*.25);
    glowPath(c, () => { c.beginPath(); c.moveTo(0, -80); c.lineTo(0, 80); for (let k = -70; k <= 70; k += 14){ c.moveTo(0, k); c.lineTo(-sd*22, k + 8); c.moveTo(0, k); c.lineTo(sd*22, k + 8); } }, 3, '170,225,255', .7, 8); c.restore();
    c.fillStyle = 'rgba(255,120,130,.55)'; c.beginPath(); c.arc(sd*94, -98, 13, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,110,120,.6)'; c.beginPath(); c.ellipse(0, -236, 22, 17, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(10,16,30,.85)'; c.beginPath(); c.ellipse(26, -282, 14, 26, .3, 0, TAU); c.fill(); glowPath(c, () => { c.beginPath(); c.ellipse(26, -282, 14, 26, .3, 0, TAU); }, 3, XC.edge, .6, 6);
  // digestive gland (big), the stomach (empty), the crop, gut and the oesophagus through the brain
  c.fillStyle = 'rgba(214,150,90,.35)'; c.beginPath(); c.ellipse(10, -160, 66, 86, .1, 0, TAU); c.fill(); glowPath(c, () => { c.beginPath(); c.ellipse(10, -160, 66, 86, .1, 0, TAU); }, 4, '240,200,150', .7, 8);
  glowPath(c, () => { c.beginPath(); c.moveTo(0, 80); c.lineTo(0, -20); c.quadraticCurveTo(-4, -50, -30, -60); }, 6, XC.bone, .8, 10);
  c.fillStyle = 'rgba(190,220,255,.18)'; c.beginPath(); c.ellipse(-36, -70, 26, 18, 0, 0, TAU); c.fill(); glowPath(c, () => { c.beginPath(); c.ellipse(-36, -70, 26, 18, 0, 0, TAU); }, 3, XC.bone, .7, 8);
  glowPath(c, () => { c.beginPath(); c.moveTo(-36, -88); c.quadraticCurveTo(-70, -110, -66, -136); }, 5, XC.bone, .7, 8);
  const st = o.stomach || 0;
  c.save(); c.translate(-70, -158); c.fillStyle = st > 0 ? `rgba(255,90,80,${.12 + .1*Math.sin(t*6)})` : 'rgba(190,220,255,.12)'; c.beginPath(); c.ellipse(0, 0, 40, 30, -.3, 0, TAU); c.fill();
  c.strokeStyle = st > 0 ? `rgba(255,120,100,${.6 + .4*st})` : B(.7); c.lineWidth = 4 + 3*st; if (st > 0){ c.setLineDash([12, 9]); c.lineDashOffset = -t*30; } c.shadowColor = st > 0 ? 'rgba(255,90,80,.9)' : `rgba(${XC.edge},.8)`; c.shadowBlur = 14;
  c.beginPath(); c.ellipse(0, 0, 40, 30, -.3, 0, TAU); c.stroke(); c.restore();
  glowPath(c, () => { c.beginPath(); c.moveTo(-36, -130); c.bezierCurveTo(-10, -100, 30, -110, 40, -60); c.quadraticCurveTo(46, -30, 20, -20); }, 4, XC.bone, .55, 8);
  // the brain: a ring round the oesophagus, the optic lobes behind each eye, the eyes
  glowPath(c, () => { c.beginPath(); c.ellipse(0, -14, 40, 26, 0, 0, TAU); }, 9, XC.bone, .9, 14);
  for (const sd of [-1, 1]){ glowPath(c, () => { c.beginPath(); c.ellipse(sd*60, -12, 18, 30, 0, 0, TAU); }, 6, XC.bone, .8, 12);
    glowPath(c, () => { c.beginPath(); c.arc(sd*88, -10, 24, 0, TAU); }, 5, XC.bone, .7, 12);
    glowPath(c, () => { c.beginPath(); c.moveTo(sd*40, -16); c.lineTo(sd*44, -22); }, 5, XC.bone, .7, 8); }
  // the optic glands: tiny, on the stalks between the brain and the optic lobes
  const gl = o.glands || 0, gone = o.gone || 0;
  if (gl > 0) for (const sd of [-1, 1]){ const gx = sd*46, gy = -36, R = 8*(1 + .25*Math.sin(t*8)*gl), a = gl*(1 - gone);
    if (a > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(gx, gy, 0, gx, gy, 40); gg.addColorStop(0, `rgba(255,170,60,${.9*a})`); gg.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = gg; c.fillRect(gx - 40, gy - 40, 80, 80); c.restore();
      c.fillStyle = `rgba(255,190,80,${a})`; c.beginPath(); c.arc(gx, gy, R, 0, TAU); c.fill(); c.fillStyle = `rgba(255,250,220,${a})`; c.beginPath(); c.arc(gx - 2, gy - 3, R*.4, 0, TAU); c.fill(); } }
  const sg = o.signal || 0;
  if (sg > 0 && gone < 1) for (let k = 0; k < 4; k++){ const u = ((t*.9 + k/4) % 1), rr = 30 + u*300; c.save(); c.strokeStyle = `rgba(255,170,70,${.6*(1 - u)*sg*(1 - gone)})`; c.lineWidth = 6; c.shadowColor = 'rgba(255,150,50,.8)'; c.shadowBlur = 12;
    c.beginPath(); c.ellipse(0, -36 + u*40, rr, rr*.8, 0, 0, TAU); c.stroke(); c.restore(); }
  c.restore(); }

// ===================================================================== HER SKIN, magnified: chromatophores (colour sacs) that shrink as she goes pale
function skinMacro(c, cx, cy, R, pale, t){ const r = rng(61);
  c.fillStyle = mix('#E3C8C8', '#F6EEEE', pale); c.fillRect(cx - R, cy - R, 2*R, 2*R);
  c.save(); c.globalAlpha = .25; c.fillStyle = texPat(c); c.fillRect(cx - R, cy - R, 2*R, 2*R); c.restore();
  for (let i = 0; i < 80; i++){ const x = cx + (r() - .5)*2.1*R, y = cy + (r() - .5)*2.1*R, big = 18 + r()*26, ty = r(), col = ty < .5 ? '120,40,90' : ty < .8 ? '170,70,50' : '200,150,60';
    const sac = big*lerp(1, .14, pale)*(1 + .06*Math.sin(t*3 + i));
    // radial muscles that pull the sac open
    c.strokeStyle = `rgba(150,100,110,${.25*(1 - pale*.6)})`; c.lineWidth = 2; for (let k = 0; k < 8; k++){ const a = k/8*TAU + i; c.beginPath(); c.moveTo(x + Math.cos(a)*sac*.8, y + Math.sin(a)*sac*.8); c.lineTo(x + Math.cos(a)*big*1.5, y + Math.sin(a)*big*1.5); c.stroke(); }
    const g = c.createRadialGradient(x, y, 0, x, y, sac); g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(.75, `rgba(${col},.75)`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); for (let k = 0; k <= 12; k++){ const a = k/12*TAU, rr = sac*(1 + .12*Math.sin(a*3 + i)); k ? c.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr) : c.moveTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } c.fill(); } }

// ===================================================================== ONE EGG, magnified: the embryo grows, its eyes appear (st 0..1, eyes > .8)
function embryoBig(c, x, y, s, st, t, o = {}){ c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*1.1)*.03);
  const L = 520, Wd = 190;
  c.strokeStyle = 'rgba(240,232,214,.85)'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, -L*.28); c.lineTo(0, -L*.62); c.stroke();
  const path = () => { c.beginPath(); c.moveTo(0, -L*.3); c.bezierCurveTo(Wd*.95, -L*.12, Wd, L*.38, 0, L*.5); c.bezierCurveTo(-Wd, L*.38, -Wd*.95, -L*.12, 0, -L*.3); c.closePath(); };
  // back light through the capsule
  const bg = c.createRadialGradient(0, L*.1, 20, 0, L*.1, L*.6); bg.addColorStop(0, 'rgba(255,246,220,.95)'); bg.addColorStop(1, 'rgba(210,200,180,.85)'); path(); c.fillStyle = bg; c.fill();
  c.save(); path(); c.clip();
  // yolk near the stalk, shrinking
  const yk = lerp(1, .4, st); c.fillStyle = lg(c, 0, -L*.2, 0, L*.1, [[0, 'rgba(250,196,110,.95)'], [1, 'rgba(226,150,70,.9)']]); c.beginPath(); c.ellipse(0, -L*.08, Wd*.5*yk, L*.16*yk, 0, 0, TAU); c.fill();
  // the embryo: arms toward the yolk, head, eyes, mantle at the free end
  const e = clamp(st/.85), ar = lerp(30, 150, e);
  c.strokeStyle = 'rgba(206,130,160,.8)'; c.lineCap = 'round'; c.lineWidth = 20*e + 4;
  for (let k = -3; k <= 3; k++){ c.beginPath(); c.moveTo(k*10, L*.12); c.quadraticCurveTo(k*28, L*.12 - ar*.5, k*30 + Math.sin(t*2 + k)*8, L*.12 - ar); c.stroke(); }
  c.fillStyle = lg(c, 60, L*.1, -60, L*.45, [[0, 'rgba(240,176,200,.95)'], [1, 'rgba(170,90,130,.9)']]);
  c.beginPath(); c.ellipse(0, L*.15, 90*e + 20, 56*e + 14, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(0, L*.3, 100*e + 24, 110*e + 24, 0, 0, TAU); c.fill();
  const ey = clamp((st - .8)/.2);
  if (ey > 0) for (const sd of [-1, 1]){ const R = 26*backOut(ey); c.fillStyle = '#140A10'; c.beginPath(); c.ellipse(sd*52, L*.14, R, R*.82, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(sd*52 + 8, L*.14 - 8, R*.28, 0, TAU); c.fill(); }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(Wd*.42, L*.0, 18, 120, -.12, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(140,120,100,.5)'; c.lineWidth = 5; path(); c.stroke();
  c.restore(); }

// ===================================================================== THE OCTOPUS GARDEN: a hill two miles down, thousands of pearl octopus mothers on warm cracks
// o.grey(i) 0..1 per mother (the "every one of them will die" wave), o.thermal 0..1 (false-colour heat view), o.shim (heat shimmer)
const GARD = (() => { const r = rng(83), G = []; for (let i = 0; i < 150; i++){ const d = Math.pow(r(), .7), x = -200 + r()*(W + 400), y = 900 + d*1050 + Math.sin(x*.004)*60; G.push([x, y, .25 + d*.85, r()*TAU, r()]); }
  return G.sort((a, b) => a[1] - b[1]); })();
function miniOcto(c, x, y, s, o = {}){ const t = o.t || 0, gr = o.grey || 0; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  const body = mix('#E9DDE6', '#9AA0A4', gr), shd = mix('#9C8296', '#5A6066', gr);
  c.fillStyle = 'rgba(10,20,30,.35)'; c.beginPath(); c.ellipse(6, 26, 110, 50, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(240,232,214,.8)'; for (let k = 0; k < 7; k++){ c.beginPath(); c.ellipse(-60 + k*20, 30 + (k % 2)*8, 10, 16, 0, 0, TAU); c.fill(); }
  c.strokeStyle = shd; c.lineWidth = 16; c.lineCap = 'round'; for (let k = 0; k < 6; k++){ const a = Math.PI*(.05 + k*.18); c.beginPath(); c.moveTo(0, 10); c.quadraticCurveTo(Math.cos(a)*70, 30 + Math.sin(a)*20, Math.cos(a)*110, 30 + Math.sin(a)*10 + Math.sin(t*1.5 + k)*4); c.stroke(); }
  c.fillStyle = lg(c, 40, -70, -40, 30, [[0, '#FFFFFF'], [.5, body], [1, shd]]); c.beginPath(); c.ellipse(0, -30, 56, 66, -.25, 0, TAU); c.fill();
  c.fillStyle = mix('#3A2A24', '#4A4E52', gr); for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(sd*30, 8, 7, 4, 0, 0, TAU); c.fill(); }
  c.restore(); }
function garden(c, t, o = {}){
  // the hill: dark basalt with pale crusts and cracks
  c.fillStyle = lg(c, 0, 800, 0, H + 200, [[0, '#3E5A66'], [.4, '#2E444E'], [1, '#1C2C34']]); c.beginPath(); c.moveTo(-400, H + 400); c.lineTo(-400, 980);
  for (let x = -400; x <= W + 400; x += 60) c.lineTo(x, 900 + Math.sin(x*.004)*60 - Math.cos(x*.011)*20); c.lineTo(W + 400, H + 400); c.closePath(); c.fill();
  c.save(); c.clip(); c.globalAlpha = .3; c.fillStyle = texPat(c); c.fillRect(-400, 800, W + 800, H); c.restore();
  const r = rng(85); c.strokeStyle = 'rgba(10,16,20,.7)'; c.lineCap = 'round';
  for (let i = 0; i < 14; i++){ let x = -100 + r()*(W + 200), y = 960 + r()*900; c.lineWidth = 6 + r()*8; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++){ x += (r() - .5)*160; y += 30 + r()*40; c.lineTo(x, y); } c.stroke(); }
  // the warm water shimmering out of the cracks
  if ((o.shim ?? 1) > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const r2 = rng(86);
    for (let i = 0; i < 18; i++){ const x = -60 + r2()*(W + 120), y = 1000 + r2()*800, ph = r2()*TAU; for (let k = 0; k < 4; k++){ const yy = y - k*60 - ((t*60 + ph*40) % 60);
      c.strokeStyle = `rgba(200,240,255,${.08*(o.shim ?? 1)})`; c.lineWidth = 10; c.beginPath(); c.moveTo(x - 40, yy); c.bezierCurveTo(x - 10, yy - 20 + Math.sin(t*3 + k)*10, x + 10, yy + 20, x + 40, yy); c.stroke(); } }
    c.restore(); }
  if (o.thermal > 0){ c.save(); c.globalCompositeOperation = 'screen'; const r3 = rng(86);
    for (let i = 0; i < 18; i++){ const x = -60 + r3()*(W + 120), y = 1000 + r3()*800; r3(); const fl = .8 + .2*Math.sin(t*5 + i);
      const hg = c.createRadialGradient(x, y, 0, x, y - 60, 230); hg.addColorStop(0, `rgba(255,190,90,${.7*o.thermal*fl})`); hg.addColorStop(.4, `rgba(255,120,50,${.32*o.thermal*fl})`); hg.addColorStop(1, 'rgba(255,90,40,0)');
      c.fillStyle = hg; c.beginPath(); c.ellipse(x, y - 50, 170, 230, 0, 0, TAU); c.fill(); }
    c.restore(); }
  GARD.forEach(([x, y, sc, ph, rr], i) => miniOcto(c, x, y, sc*.9, {t: t + ph, grey: o.grey ? o.grey(i, x, y) : 0, rot: (rr - .5)*.3}));
}

// ===================================================================== THE SURFACE: a research ship and the sun, the tether going down
function surface(c, t, yS){ c.fillStyle = lg(c, 0, yS - 900, 0, yS, [[0, '#7FC6E8'], [1, '#D6EEF6']]); c.fillRect(-1500, yS - 1500, W + 3000, 1500);
  c.fillStyle = 'rgba(255,250,230,.9)'; c.beginPath(); c.arc(820, yS - 520, 70, 0, TAU); c.fill();
  // the ship: hull, bridge, A-frame crane at the stern
  c.save(); c.translate(560, yS + 10 + Math.sin(t*1.2)*6); c.rotate(Math.sin(t*.9)*.015);
  c.fillStyle = '#F4F4F0'; c.beginPath(); c.moveTo(-330, -60); c.lineTo(300, -60); c.lineTo(250, 40); c.lineTo(-300, 40); c.closePath(); c.fill();
  c.fillStyle = '#C0392B'; c.fillRect(-310, 10, 590, 30);
  c.fillStyle = '#E8ECEE'; c.beginPath(); c.roundRect(40, -170, 190, 112, 10); c.fill(); c.fillStyle = '#2C3E50'; for (let k = 0; k < 4; k++) c.fillRect(56 + k*42, -150, 30, 20);
  c.strokeStyle = '#F2B51C'; c.lineWidth = 16; c.beginPath(); c.moveTo(-300, -60); c.lineTo(-360, -240); c.lineTo(-420, -60); c.stroke();
  c.strokeStyle = '#E8C23A'; c.lineWidth = 5; c.beginPath(); c.moveTo(-360, -240); c.lineTo(-400, 0); c.lineTo(-380, 1600); c.stroke();
  c.restore();
  // the waterline, seen from just below: bright, rippled
  c.fillStyle = lg(c, 0, yS - 10, 0, yS + 300, [[0, 'rgba(220,250,255,.95)'], [1, 'rgba(120,210,235,0)']]); c.fillRect(-1500, yS, W + 3000, 300);
  rays(c, 700, yS - 40, Math.PI*.3, Math.PI*.7, 12, 2200, t, {col: '230,250,255', a: .14, seed: 9}); }

// ===================================================================== a submersible's porthole (Mauricio's window in the last scene)
function porthole(c, x, y, R, inside){ c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); inside(c); c.restore();
  c.save(); c.lineWidth = R*.16; c.strokeStyle = lg(c, x - R, y - R, x + R, y + R, [[0, '#E6EBEE'], [.5, '#8A959C'], [1, '#3C454C']]); c.beginPath(); c.arc(x, y, R*1.08, 0, TAU); c.stroke();
  c.fillStyle = '#C9D1D6'; for (let k = 0; k < 10; k++){ const a = k/10*TAU; c.beginPath(); c.arc(x + Math.cos(a)*R*1.08, y + Math.sin(a)*R*1.08, R*.035, 0, TAU); c.fill(); }
  c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(x - R*.4, y - R*.5, R*.45, R*.16, -.6, 0, TAU); c.fill(); c.restore(); }

// a progress ring with an egg in it (warm or cold) for "under two years instead of five"
function ring(c, x, y, R, u, col, w = 26){ c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = w; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
  if (u > 0){ c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 24; c.beginPath(); c.arc(x, y, R, -Math.PI/2, -Math.PI/2 + TAU*clamp(u)); c.stroke(); } c.restore(); }
// a depth gauge number that rolls up while the camera dives
const fmt = v => Math.round(v).toLocaleString('en-US');

// ===================================================================== V3: A REAL, SINISTER OCTOPUS (side / three-quarter view, facing left)
// HB rule: animals inside the video are realistic (no outline, no cartoon face), lit from one corner, depth of field.
// (x, y) = the eye; s scale (body ~900 px long at s 1). Options:
//   t time, pal 'two' (pale two-spot mother) | 'deep' (purple deep-sea mother) | 'grey' (dead), pale 0..1, feed 0..1 (an arm curls into her mouth),
//   chew 0..1 (that arm's tip ragged), tear 0..1 (torn skin on the mantle), gland 0..1 (the optic glands glow through the head),
//   look -1..1, wave (arm sway), limp 0..1 (arms hang, dead), reach 0..1 (one arm reaches forward), alpha
const PAL = {
  two: {base:'#B7A59B', hi:'#EFE4DA', sh:'#4B3A3C', mot:'#6E5650', web:'#5A4644', suck:'#F1E3D8', suckIn:'#A88E86', spot:'#3BA7F2'},
  deep: {base:'#9A6496', hi:'#E9C6E2', sh:'#371B3C', mot:'#5A2C5C', web:'#4A2648', suck:'#F2DCE8', suckIn:'#A07A98', spot:null},
  grey: {base:'#A9A9A6', hi:'#E6E6E2', sh:'#4A4C50', mot:'#77787A', web:'#55575A', suck:'#E2E2DE', suckIn:'#9A9A98', spot:null}};
const LT = [-.62, -.78]; // the key light comes from the top left
function palOf(o){ const P = PAL[o.pal || 'two'], p = o.pale || 0; if (!p) return P;
  const W2 = {base:'#E6E0DC', hi:'#FFFFFF', sh:'#8E8890', mot:'#C8C0BC', web:'#A49CA0', suck:'#FFFFFF', suckIn:'#CFC6C4', spot:P.spot};
  const R = {}; for (const k in P) R[k] = P[k] && P[k][0] === '#' ? mix(P[k], W2[k] || P[k], p) : P[k]; return R; }
// the arms: [base x, base y, angle deg (0 = right, 90 = down), length, curl, front?]
const ARM2 = [
  [118, 96, 28, 470, .55, 0], [70, 118, 52, 520, -.45, 0], [-96, 92, 188, 470, -.6, 0], [-70, 112, 160, 520, .5, 0],   // behind
  [96, 124, 64, 560, .6, 1], [40, 136, 86, 600, -.5, 1], [-14, 138, 112, 600, .55, 1], [-58, 130, 138, 580, -.65, 1]]; // in front
function arm2Pts(i, t, o){ const [bx, by, a0, L0, cu] = ARM2[i], N = 30, P = []; const limp = o.limp || 0;
  let x = bx, y = by, a = lerp(a0, 90 + (a0 - 90)*.35, limp)*Math.PI/180; const L = L0*(1 - .08*limp);
  if (o.reach && i === 7) a -= o.reach*.9;
  for (let k = 0; k <= N; k++){ const f = k/N; P.push([x, y]);
    const sw = Math.sin(t*(1.1 + i*.17) - k*.28 + i*2.1)*(.035 + .05*f)*(o.wave ?? 1)*(1 - .7*limp);
    const curl = cu*(.004 + .22*Math.pow(f, 2.6))*(1 - .6*limp) + sw;
    a += curl; x += Math.cos(a)*L/N; y += Math.sin(a)*L/N; }
  return P; }
// a realistic arm: tapered tube, lit edge, dark edge, a double row of suckers along the underside
function arm2(c, P, w0, w1, C, o = {}){ const n = P.length, {Lf, Rt} = tube(c, P, w0, w1);
  c.fillStyle = C.base; c.fill(); c.save(); c.clip();
  // shading: per segment, the side that faces the light gets a highlight band, the other a shadow band
  for (let k = 0; k < n - 1; k++){ const [x0, y0] = P[k], [x1, y1] = P[k + 1], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; let nx = -dy/l, ny = dx/l;
    if (nx*LT[0] + ny*LT[1] < 0){ nx = -nx; ny = -ny; } const w = lerp(w0, w1, Math.pow(k/(n - 1), .8));
    c.strokeStyle = C.hi; c.globalAlpha = .55; c.lineWidth = w*.55; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + nx*w*.55, y0 + ny*w*.55); c.lineTo(x1 + nx*w*.55, y1 + ny*w*.55); c.stroke();
    c.strokeStyle = C.sh; c.globalAlpha = .6; c.lineWidth = w*.7; c.beginPath(); c.moveTo(x0 - nx*w*.75, y0 - ny*w*.75); c.lineTo(x1 - nx*w*.75, y1 - ny*w*.75); c.stroke(); }
  c.globalAlpha = .18; c.fillStyle = texPat(c); c.fillRect(-3000, -3000, 6000, 6000);
  c.restore();
  // suckers on the shadow side (the underside), two rows, smaller toward the tip
  if (o.suckers !== false) for (let k = 3; k < n - 2; k++){ const [x0, y0] = P[k], [x1, y1] = P[k + 1], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; let nx = -dy/l, ny = dx/l;
    if (nx*LT[0] + ny*LT[1] > 0){ nx = -nx; ny = -ny; } const w = lerp(w0, w1, Math.pow(k/(n - 1), .8)), R = w*.36;
    for (const off of [.62, .98]){ const sx = x0 + nx*w*off + dx*(off > .8 ? .5 : 0), sy = y0 + ny*w*off + dy*(off > .8 ? .5 : 0), ang = Math.atan2(ny, nx);
      c.save(); c.translate(sx, sy); c.rotate(ang); c.fillStyle = C.suck; c.beginPath(); c.ellipse(0, 0, R*.62, R, 0, 0, TAU); c.fill();
      c.fillStyle = C.suckIn; c.beginPath(); c.ellipse(R*.1, 0, R*.3, R*.52, 0, 0, TAU); c.fill(); c.restore(); } }
  return {Lf, Rt}; }
// skin texture for a clipped body part: blotches, a reticulated net, little warts lit from the top left
function skin2(c, cx, cy, rx, ry, C, seed, o = {}){ const r = rng(seed);
  for (let i = 0; i < 30; i++){ const a = r()*TAU, d = Math.sqrt(r()), x = cx + Math.cos(a)*d*rx, y = cy + Math.sin(a)*d*ry, R = 20 + r()*50;
    c.fillStyle = C.mot; c.globalAlpha = .22; c.beginPath(); for (let k = 0; k <= 9; k++){ const b = k/9*TAU, rr = R*(.7 + .5*r()); k ? c.lineTo(x + Math.cos(b)*rr, y + Math.sin(b)*rr*.8) : c.moveTo(x + Math.cos(b)*rr, y + Math.sin(b)*rr*.8); } c.fill(); }
  c.globalAlpha = .2; c.strokeStyle = C.sh; c.lineWidth = 2.5;
  for (let i = 0; i < 60; i++){ const a = r()*TAU, d = Math.sqrt(r()), x = cx + Math.cos(a)*d*rx, y = cy + Math.sin(a)*d*ry; c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + (r() - .5)*60, y + (r() - .5)*60, x + (r() - .5)*90, y + (r() - .5)*90); c.stroke(); }
  for (let i = 0; i < (o.warts ?? 90); i++){ const a = r()*TAU, d = Math.sqrt(r()), x = cx + Math.cos(a)*d*rx, y = cy + Math.sin(a)*d*ry, R = 3 + r()*(o.wartR || 8);
    c.globalAlpha = .3; c.fillStyle = C.sh; c.beginPath(); c.arc(x + R*.3, y + R*.4, R*.95, 0, TAU); c.fill();
    c.globalAlpha = .32; c.fillStyle = C.hi; c.beginPath(); c.arc(x - R*.15, y - R*.2, R*.75, 0, TAU); c.fill();
    c.globalAlpha = .5; c.fillStyle = C.hi; c.beginPath(); c.arc(x - R*.35, y - R*.4, R*.25, 0, TAU); c.fill(); }
  c.globalAlpha = 1; }
// a torn patch of skin: raw pink inside, a pale curled flap at the edge
function tearSkin(c, x, y, R, u, seed){ if (u <= 0) return; const r = rng(seed), n = 28, ph = [r()*6, r()*6, r()*6], pts = [];
  for (let k = 0; k < n; k++){ const a = k/n*TAU, rr = R*u*(.78 + .22*Math.sin(a*2 + ph[0]) + .14*Math.sin(a*5 + ph[1]) + .08*Math.sin(a*11 + ph[2]) + .06*(r() - .5)); pts.push([x + Math.cos(a)*rr, y + Math.sin(a)*rr*.72]); }
  const path = (dx = 0, dy = 0, k = 1) => { c.beginPath(); pts.forEach(([px, py], i) => { const X = x + (px - x)*k + dx, Y = y + (py - y)*k + dy; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); };
  c.save();
  // the raw wound: darker at the rim (depth), wet and lighter in the middle
  path(); const g = c.createRadialGradient(x - R*.15*u, y - R*.2*u, 2, x, y, R*u); g.addColorStop(0, '#E6A49C'); g.addColorStop(.55, '#B85F66'); g.addColorStop(1, '#6E2A36'); c.fillStyle = g; c.fill();
  c.save(); path(); c.clip(); c.strokeStyle = 'rgba(70,16,26,.55)'; c.lineWidth = 10; path(3, 5, 1); c.stroke();
  c.strokeStyle = 'rgba(255,220,214,.35)'; c.lineWidth = 2; for (let k = 0; k < 9; k++){ const a = r()*TAU, d = r()*R*u*.7; c.beginPath(); c.moveTo(x + Math.cos(a)*d, y + Math.sin(a)*d*.7); c.lineTo(x + Math.cos(a)*d + (r() - .5)*30, y + Math.sin(a)*d*.7 + (r() - .5)*20); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x - R*.25*u, y - R*.22*u, R*.18*u, R*.08*u, -.4, 0, TAU); c.fill(); c.restore();
  // the frayed skin edge, lit on the top left
  c.strokeStyle = 'rgba(250,240,232,.85)'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.beginPath(); pts.slice(n*.45, n*.95).forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke();
  // a flap of skin hanging off the lower edge
  const [fx, fy] = pts[Math.floor(n*.2)], [gx, gy] = pts[Math.floor(n*.32)];
  c.fillStyle = 'rgba(214,200,192,.96)'; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + R*.25*u, fy + R*.55*u, (fx + gx)/2 - R*.05*u, fy + R*.7*u); c.quadraticCurveTo(gx - R*.1*u, gy + R*.3*u, gx, gy); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(80,50,50,.4)'; c.lineWidth = 2; c.stroke();
  c.restore(); }
function eye2(c, x, y, R, C, o){ const t = o.t || 0;
  // the raised bump the eye sits in, with a horn above it
  c.fillStyle = lg(c, x - R*1.5, y - R*1.7, x + R*1.3, y + R*1.5, [[0, C.hi], [.45, C.base], [1, C.sh]]);
  c.beginPath(); c.ellipse(x + R*.1, y + R*.05, R*1.7, R*1.45, -.2, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(x - R*.75, y - R*1.05); c.quadraticCurveTo(x - R*.35, y - R*2.35 - Math.sin(t*1.3)*4, x + R*.35, y - R*1.15); c.closePath(); c.fill();
  c.fillStyle = 'rgba(30,14,16,.55)'; c.beginPath(); c.ellipse(x + R*.06, y + R*.08, R*1.08, R*1.02, 0, 0, TAU); c.fill();
  // the eyeball
  const g = c.createRadialGradient(x - R*.25, y - R*.3, R*.05, x, y, R); g.addColorStop(0, '#F6E7B4'); g.addColorStop(.5, '#C7A45C'); g.addColorStop(.82, '#5E461C'); g.addColorStop(1, '#1C1408');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); const r = rng(17);
  for (let k = 0; k < 70; k++){ const a = r()*TAU, d0 = R*(.3 + r()*.2), d1 = R*(.7 + r()*.3); c.strokeStyle = `rgba(${r() > .5 ? '90,64,26' : '250,230,180'},${.25 + .25*r()})`; c.lineWidth = 1 + r()*2; c.beginPath(); c.moveTo(x + Math.cos(a)*d0, y + Math.sin(a)*d0); c.lineTo(x + Math.cos(a)*d1, y + Math.sin(a)*d1); c.stroke(); }
  // the pupil: a thin black horizontal slit, a little bent
  const lx = (o.look || 0)*R*.16, pw = R*1.5, ph = R*(.17 + .3*(o.dilate || 0));
  c.fillStyle = '#040203'; c.beginPath(); c.moveTo(x + lx - pw/2, y + R*.04); c.quadraticCurveTo(x + lx, y - ph*1.1, x + lx + pw/2, y + R*.04); c.quadraticCurveTo(x + lx, y + ph*1.3, x + lx - pw/2, y + R*.04); c.fill();
  c.restore();
  // the light caught in the wet eye
  c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(x - R*.4, y - R*.45, R*.16, R*.09, -.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x + R*.4, y + R*.35, R*.08, 0, TAU); c.fill();
  // a heavy predatory upper lid (flat, low), a thick lower lid
  const lid = clamp(.42 + (o.tired || 0)*.25 + (o.blink || 0)*.6);
  c.fillStyle = lg(c, x, y - R*1.4, x, y, [[0, C.hi], [1, mix(C.base, C.sh, .2)]]); c.beginPath(); c.moveTo(x - R*1.25, y - R*.05); c.quadraticCurveTo(x - R*.2, y - R*1.7, x + R*1.25, y - R*.3);
  c.lineTo(x + R*1.1, y - R*1.0 + lid*R*1.9); c.quadraticCurveTo(x, y - R*1.12 + lid*R*1.95, x - R*1.1, y - R*.85 + lid*R*1.75); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(16,8,10,.7)'; c.lineWidth = Math.max(2, R*.09); c.beginPath(); c.moveTo(x - R*1.1, y - R*.85 + lid*R*1.75); c.quadraticCurveTo(x, y - R*1.12 + lid*R*1.95, x + R*1.1, y - R*1.0 + lid*R*1.9); c.stroke();
  c.fillStyle = mix(C.base, C.sh, .25); c.beginPath(); c.moveTo(x - R*1.15, y + R*.45); c.quadraticCurveTo(x, y + R*.92, x + R*1.15, y + R*.4); c.quadraticCurveTo(x, y + R*1.55, x - R*1.15, y + R*.45); c.fill(); }
function octoS(c, x, y, s, o = {}){ const t = o.t || 0, C = palOf(o), br = 1 + Math.sin(t*1.7)*.03*(1 - (o.limp || 0));
  c.save(); c.translate(x, y); c.scale(s, s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  const AP = ARM2.map((a, i) => arm2Pts(i, t, o));
  // arms behind (darker)
  const Cb = {...C, base: mix(C.base, C.sh, .35), hi: mix(C.hi, C.base, .4)};
  for (const i of [0, 1, 2, 3]) arm2(c, AP[i], 44, 4, Cb);
  // the web: soft skin between the arm bases (curved, shaded, no hard edges)
  c.save(); c.globalAlpha *= .92; c.fillStyle = lg(c, 0, 90, 0, 330, [[0, mix(C.base, C.sh, .45)], [1, mix(C.sh, '#0A1020', .3)]]);
  c.beginPath(); const WB = [3, 7, 6, 5, 4, 0].map(i => AP[i][6]); c.moveTo(AP[3][1][0], AP[3][1][1]); c.lineTo(WB[0][0], WB[0][1]);
  for (let k = 1; k < WB.length; k++){ const p = WB[k - 1], q = WB[k]; c.quadraticCurveTo((p[0] + q[0])/2, (p[1] + q[1])/2 - 40, q[0], q[1]); }
  c.lineTo(AP[0][1][0], AP[0][1][1]); c.quadraticCurveTo(16, 60, AP[3][1][0], AP[3][1][1]); c.fill(); c.restore();
  // the mantle: a big soft sac up and behind the head
  c.save(); c.translate(185, -120); c.rotate(-.55); c.scale(br, br);
  const mp = () => { c.beginPath(); c.moveTo(-230, 10); c.bezierCurveTo(-230, -130, -60, -175, 70, -160); c.bezierCurveTo(200, -145, 250, -50, 245, 10); c.bezierCurveTo(240, 90, 140, 150, 20, 145); c.bezierCurveTo(-120, 140, -230, 110, -230, 10); c.closePath(); };
  c.fillStyle = 'rgba(8,10,16,.35)'; c.save(); c.translate(14, 22); mp(); c.fill(); c.restore();
  mp(); c.fillStyle = lg(c, -120, -170, 120, 150, [[0, C.hi], [.42, C.base], [1, C.sh]]); c.fill();
  c.save(); mp(); c.clip(); skin2(c, 0, -10, 240, 150, C, 31, {warts: o.pal === 'deep' ? 140 : 90, wartR: o.pal === 'deep' ? 11 : 7});
  if (o.tear > 0){ tearSkin(c, 40, -40, 70, clamp(o.tear*1.4), 5); tearSkin(c, 150, 40, 46, clamp(o.tear*1.4 - .4), 9); tearSkin(c, -110, 60, 36, clamp(o.tear*1.4 - .7), 13); }
  c.fillStyle = lg(c, 0, -160, 0, 150, [[0, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,0)'], [1, 'rgba(10,14,30,.35)']]); c.fillRect(-260, -200, 520, 380);
  c.restore();
  c.strokeStyle = 'rgba(255,250,240,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-215, -40); c.bezierCurveTo(-190, -140, -40, -170, 80, -158); c.stroke();
  c.strokeStyle = 'rgba(120,200,240,.35)'; c.lineWidth = 7; c.beginPath(); c.moveTo(230, 50); c.bezierCurveTo(200, 120, 120, 148, 20, 146); c.stroke();
  c.restore();
  // the head, with the eye
  const hp = () => { c.beginPath(); c.ellipse(16, 40, 128, 112, -.25, 0, TAU); };
  hp(); c.fillStyle = lg(c, -110, -70, 120, 150, [[0, C.hi], [.45, C.base], [1, C.sh]]); c.fill();
  c.save(); hp(); c.clip(); skin2(c, 16, 40, 128, 112, C, 37, {warts: 40, wartR: 5}); c.restore();
  // the blue eyespot of the two-spot octopus (a fake second eye under the real one)
  if (C.spot){ const sx = -36, sy = 98; c.fillStyle = 'rgba(10,20,40,.8)'; c.beginPath(); c.ellipse(sx, sy, 30, 24, -.2, 0, TAU); c.fill();
    c.strokeStyle = C.spot; c.lineWidth = 9; c.shadowColor = C.spot; c.shadowBlur = 16; c.beginPath(); c.ellipse(sx, sy, 24, 18, -.2, 0, TAU); c.stroke(); c.shadowBlur = 0; }
  // the optic glands glowing through the skin, right behind the eye
  const gl = o.gland || 0;
  if (gl > 0){ const pu = .75 + .25*Math.sin(t*9); c.save(); c.globalCompositeOperation = 'lighter';
    for (const [gx, gy] of [[58, -18], [82, 2]]){ const g = c.createRadialGradient(gx, gy, 0, gx, gy, 110*gl); g.addColorStop(0, `rgba(255,150,60,${.85*gl*pu})`); g.addColorStop(.3, `rgba(255,80,40,${.4*gl*pu})`); g.addColorStop(1, 'rgba(255,60,30,0)');
      c.fillStyle = g; c.beginPath(); c.arc(gx, gy, 110*gl, 0, TAU); c.fill(); c.fillStyle = `rgba(255,236,190,${gl*pu})`; c.beginPath(); c.arc(gx, gy, 9, 0, TAU); c.fill(); }
    c.restore(); }
  eye2(c, 0, 0, 40, C, o);
  // the front arms over everything
  for (const i of (o.feed > 0 ? [4, 5, 6] : [4, 5, 6, 7])) arm2(c, AP[i], 50, 5, C);
  // the beak: the dark parrot beak in the middle of the arms, open on her own arm
  const mx = 4, my = 176, bo = o.feed > 0 ? .5 + .5*Math.abs(Math.sin(t*4)) : .2;
  if (o.feed > 0 || o.beak){ c.fillStyle = mix(C.sh, '#120A0C', .5); c.beginPath(); c.ellipse(mx, my + 6, 62, 40, 0, 0, TAU); c.fill();
    c.fillStyle = '#1A0E0C'; c.beginPath(); c.ellipse(mx, my, 40, 26, 0, 0, TAU); c.fill(); }
  // the arm she is eating: from its base down, round, and back up into her beak
  if (o.feed > 0){ const u = easeOut(clamp(o.feed)), N = 36, P = [], b0 = [-56, 140];
    const tip = [lerp(-360, mx - 4, u), lerp(560, my + 4, u)], c1 = [-300, 330], c2 = [lerp(-460, -170, u), lerp(640, 430 + Math.sin(t*3)*14, u)];
    for (let k = 0; k <= N; k++){ const f = k/N, a = (1 - f)**3, b = 3*(1 - f)**2*f, d = 3*(1 - f)*f*f, e = f**3; P.push([a*b0[0] + b*c1[0] + d*c2[0] + e*tip[0], a*b0[1] + b*c1[1] + d*c2[1] + e*tip[1]]); }
    arm2(c, P, 52, 22, C);
    // the ragged, chewed end inside the beak: torn, raw
    if (o.chew > 0){ const pe = P[N], pq = P[N - 3], an = Math.atan2(pe[1] - pq[1], pe[0] - pq[0]); c.save(); c.translate(pe[0], pe[1]); c.rotate(an);
      const rw = 22; c.fillStyle = '#A8404E'; c.beginPath(); c.moveTo(-10, -rw); for (let k = 0; k <= 8; k++) c.lineTo(2 + (k % 2 ? 12 : 3)*o.chew, -rw + k*2*rw/8); c.lineTo(-10, rw); c.closePath(); c.fill();
      c.fillStyle = 'rgba(240,170,170,.8)'; c.beginPath(); c.ellipse(0, -4, 5, 9, 0, 0, TAU); c.fill(); c.restore(); }
    // the upper beak closing over it
    c.save(); c.translate(mx, my - 6); c.rotate(-.15 - .25*bo); c.fillStyle = lg(c, -30, -30, 30, 20, [[0, '#4A3A30'], [1, '#0E0806']]);
    c.beginPath(); c.moveTo(-34, -10); c.quadraticCurveTo(-6, -40, 30, -14); c.quadraticCurveTo(38, 4, 22, 18); c.quadraticCurveTo(10, 2, -34, -10); c.fill();
    c.fillStyle = 'rgba(255,240,220,.35)'; c.beginPath(); c.ellipse(-6, -22, 12, 4, -.3, 0, TAU); c.fill(); c.restore(); }
  c.restore(); }

// ===================================================================== V3 HELPERS: egg strings, X-rays, the real embryo
// a string of eggs hanging from the den ceiling, like rice grains in clusters: o.grow 0..1 (being laid, from the top),
// o.hatch 0..1 (empty, torn), o.dev 0..1 (dark embryo eyes), o.n eggs
function festoon(c, x, y, L, t, o = {}){ const g = o.grow ?? 1; if (g <= 0) return; const n = o.n || 40, r = rng(Math.round(x*7 + L)), len = L*g, em = o.hatch || 0;
  c.save(); c.translate(x, y); c.rotate(Math.sin(t*1.1 + x*.013)*.05);
  c.strokeStyle = 'rgba(214,204,184,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(5, len*.5, 0, len); c.stroke();
  for (let k = 0; k < n; k++){ const f = (k + r())/n, sd = r() < .5 ? -1 : 1, ox = sd*(3 + r()*13), rot = sd*(.25 + r()*.6), sz = .75 + r()*.45, ph = r()*6;
    const ey = f*L*.97 + 8; if (ey > len) continue;
    c.save(); c.translate(ox*.4, ey); c.rotate(rot + Math.sin(t*1.6 + ph)*.05);
    const ew = 7*sz, eh = 14*sz, cy = eh*.9;
    c.strokeStyle = 'rgba(220,210,190,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, cy - eh*.8); c.stroke();
    const egg = () => { c.beginPath(); c.moveTo(0, cy - eh); c.bezierCurveTo(ew*1.1, cy - eh*.6, ew, cy + eh*.7, 0, cy + eh); c.bezierCurveTo(-ew, cy + eh*.7, -ew*1.1, cy - eh*.6, 0, cy - eh); };
    if (em < 1){ c.save(); c.globalAlpha *= 1 - em; egg(); c.fillStyle = lg(c, ew, cy - eh, -ew, cy + eh, [[0, 'rgba(255,250,236,.95)'], [.6, 'rgba(232,220,196,.92)'], [1, 'rgba(160,150,132,.9)']]); c.fill();
      if ((o.dev || 0) > 0){ c.fillStyle = `rgba(30,14,18,${.85*o.dev})`; c.beginPath(); c.arc(-ew*.35, cy + eh*.2, 1.8*sz, 0, TAU); c.arc(ew*.35, cy + eh*.2, 1.8*sz, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(ew*.35, cy - eh*.2, ew*.22, eh*.3, 0, 0, TAU); c.fill(); c.restore(); }
    if (em > 0){ c.save(); c.globalAlpha *= em; egg(); c.fillStyle = 'rgba(230,236,238,.16)'; c.fill(); c.strokeStyle = 'rgba(236,240,242,.7)'; c.lineWidth = 1.4; c.stroke(); c.restore(); }
    c.restore(); }
  c.restore(); }

// side X-ray in the frame of octoS (eye at 0, 0): see-through body, the eye, the optic lobe, the pink brain, the gland (o.gland),
// the order going out (o.waves) and running down the arms (o.sig 0..1), the stomach (o.stomach: empty, red)
function bodyXS(c, x, y, s, o = {}){ const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s);
  const film = 'rgba(150,215,255,.10)';
  c.save(); c.translate(185, -120); c.rotate(-.55);
    const mp = () => { c.beginPath(); c.moveTo(-230, 10); c.bezierCurveTo(-230, -130, -60, -175, 70, -160); c.bezierCurveTo(200, -145, 250, -50, 245, 10); c.bezierCurveTo(240, 90, 140, 150, 20, 145); c.bezierCurveTo(-120, 140, -230, 110, -230, 10); c.closePath(); };
    mp(); c.fillStyle = film; c.fill(); glowPath(c, mp, 4, XC.edge, .55, 10);
    c.fillStyle = 'rgba(214,150,90,.35)'; c.beginPath(); c.ellipse(70, -20, 92, 58, .1, 0, TAU); c.fill(); glowPath(c, () => { c.beginPath(); c.ellipse(70, -20, 92, 58, .1, 0, TAU); }, 3, '240,200,150', .55, 8);
    const st = o.stomach || 0; c.save(); c.translate(-80, 40); c.strokeStyle = st > 0 ? `rgba(255,110,90,${.6 + .4*st})` : `rgba(${XC.bone},.7)`; c.lineWidth = 5 + 2*st; if (st > 0){ c.setLineDash([12, 9]); c.lineDashOffset = -t*30; }
    c.shadowColor = st > 0 ? 'rgba(255,80,60,.9)' : `rgba(${XC.edge},.8)`; c.shadowBlur = 16; c.fillStyle = st > 0 ? `rgba(255,80,70,${.14 + .08*Math.sin(t*6)})` : 'rgba(190,220,255,.12)';
    c.beginPath(); c.ellipse(0, 0, 52, 36, .2, 0, TAU); c.fill(); c.stroke(); c.restore();
    for (const gy of [-62, 74]){ c.fillStyle = 'rgba(170,225,255,.16)'; c.beginPath(); c.ellipse(170, gy*.85, 46, 16, gy > 0 ? .35 : -.35, 0, TAU); c.fill();
      glowPath(c, () => { c.beginPath(); c.moveTo(128, gy*.95); c.lineTo(212, gy*.7); for (let k = 0; k < 7; k++){ const px = 136 + k*11, py = lerp(gy*.95, gy*.7, k/7); c.moveTo(px, py - 12); c.lineTo(px + 3, py + 12); } }, 2.5, '170,225,255', .55, 6); }
  c.restore();
  const hp = () => { c.beginPath(); c.ellipse(16, 40, 128, 112, -.25, 0, TAU); }; hp(); c.fillStyle = film; c.fill(); glowPath(c, hp, 4, XC.edge, .5, 10);
  // the arms: the order runs down them (orange from the base to the tip)
  const sig = o.sig || 0;
  for (let i = 0; i < 8; i++){ const P = arm2Pts(i, t, o), n = P.length; glowPath(c, () => { c.beginPath(); P.forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); }, 5, XC.edge, .35, 6);
    if (sig > 0){ const m = Math.max(2, Math.round(n*clamp(sig*1.15 - i*.02))); c.save(); c.strokeStyle = 'rgba(255,130,60,.95)'; c.shadowColor = 'rgba(255,90,40,.9)'; c.shadowBlur = 14; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); P.slice(0, m).forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); c.restore(); } }
  glowPath(c, () => { c.beginPath(); c.moveTo(20, 170); c.quadraticCurveTo(70, 90, 86, 20); c.quadraticCurveTo(96, -50, 110, -90); }, 3, XC.bone, .3, 6);
  // optic lobe (behind the eye), the brain (pink), the eye
  c.fillStyle = 'rgba(236,246,255,.32)'; c.beginPath(); c.ellipse(40, 2, 24, 42, .15, 0, TAU); c.fill(); glowPath(c, () => { c.beginPath(); c.ellipse(40, 2, 24, 42, .15, 0, TAU); }, 3, XC.bone, .7, 10);
  const bg = c.createRadialGradient(80, -14, 4, 86, -6, 58); bg.addColorStop(0, 'rgba(255,236,242,.95)'); bg.addColorStop(.7, 'rgba(244,176,198,.8)'); bg.addColorStop(1, 'rgba(200,120,150,.55)');
  const brain = () => { c.beginPath(); c.moveTo(42, -6); c.bezierCurveTo(46, -50, 110, -58, 132, -22); c.bezierCurveTo(146, 6, 120, 34, 88, 30); c.bezierCurveTo(60, 30, 40, 22, 42, -6); c.closePath(); };
  c.save(); c.shadowColor = 'rgba(255,170,200,.8)'; c.shadowBlur = 24; brain(); c.fillStyle = bg; c.fill(); c.restore();
  c.save(); brain(); c.clip(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(78, -34, 26, 10, -.3, 0, TAU); c.fill(); c.restore();
  const eg = c.createRadialGradient(-10, -12, 4, 0, 0, 40); eg.addColorStop(0, 'rgba(20,40,60,.95)'); eg.addColorStop(.75, 'rgba(40,90,130,.8)'); eg.addColorStop(1, 'rgba(170,230,255,.9)');
  c.fillStyle = eg; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill(); glowPath(c, () => { c.beginPath(); c.arc(0, 0, 40, 0, TAU); }, 5, XC.bone, .9, 14);
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-14, -16, 8, 5, -.5, 0, TAU); c.fill();
  // the optic gland on the stalk between the eye and the brain: grey when off, burning orange when on
  const gl = o.gland ?? 0, gx = 58, gy = -30, pu = .8 + .2*Math.sin(t*10);
  c.fillStyle = 'rgba(10,20,30,.6)'; c.beginPath(); c.arc(gx, gy, 14, 0, TAU); c.fill();
  c.fillStyle = gl > 0 ? `rgba(255,${Math.round(lerp(200, 130, gl))},70,${.5 + .5*gl})` : 'rgba(160,178,188,.85)'; c.beginPath(); c.arc(gx, gy, 11, 0, TAU); c.fill();
  if (gl > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(gx, gy, 0, gx, gy, 100*gl); g.addColorStop(0, `rgba(255,140,50,${.9*gl*pu})`); g.addColorStop(1, 'rgba(255,60,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(gx, gy, 100*gl, 0, TAU); c.fill(); c.restore(); }
  const wv = o.waves || 0; if (wv > 0) for (let k = 0; k < 4; k++){ const u = (t*.8 + k/4) % 1; c.strokeStyle = `rgba(255,120,60,${.7*(1 - u)*wv})`; c.lineWidth = 6; c.beginPath(); c.arc(gx, gy, 20 + u*460, 0, TAU); c.stroke(); }
  c.restore(); }

// front X-ray of her head (0, 0 between the eyes): see-through mantle, head and arms; two real eyes (slit pupils); the optic lobes;
// the pink brain round the gut; the two optic glands on the stalks (±58, -42). o.glands 0..1 (on), o.gone 0..1 (removed), o.eyes 0..1 (lit)
const KGL = [58, -42];
function headX2(c, x, y, s, o = {}){ const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s);
  const film = 'rgba(150,215,255,.09)';
  // arms, fading down
  for (let k = 0; k < 8; k++){ const bx = (k - 3.5)*46, ex = bx*2.3 + Math.sin(t*1.2 + k)*24, P = [[bx, 120], [bx*1.5, 320], [ex, 560]];
    c.save(); c.strokeStyle = 'rgba(150,215,255,.14)'; c.lineWidth = 46 - Math.abs(k - 3.5)*3; c.lineCap = 'round'; c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); c.stroke(); c.restore();
    glowPath(c, () => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); }, 3, XC.edge, .35, 6); }
  const mant = () => { c.beginPath(); c.moveTo(-150, -110); c.bezierCurveTo(-230, -300, -150, -520, 0, -530); c.bezierCurveTo(150, -520, 230, -300, 150, -110); c.closePath(); };
  mant(); c.fillStyle = film; c.fill(); glowPath(c, mant, 4, XC.edge, .45, 10);
  const head = () => { c.beginPath(); c.moveTo(-150, -110); c.bezierCurveTo(-200, -130, -300, -90, -285, 10); c.bezierCurveTo(-275, 100, -180, 140, 0, 140); c.bezierCurveTo(180, 140, 275, 100, 285, 10); c.bezierCurveTo(300, -90, 200, -130, 150, -110); c.closePath(); };
  head(); c.fillStyle = film; c.fill(); glowPath(c, head, 4, XC.edge, .55, 10);
  const eg = o.eyes || 0;
  const pink = (x0, y0, R0) => { const g = c.createRadialGradient(x0, y0 - R0*.4, 4, x0, y0, R0); g.addColorStop(0, 'rgba(255,238,244,.95)'); g.addColorStop(.7, 'rgba(244,178,200,.85)'); g.addColorStop(1, 'rgba(196,116,146,.7)'); return g; };
  for (const sd of [-1, 1]){ const ex = sd*200, ey = -6, R = 74;
    // the eye: a real octopus eye seen through the skin, gold iris, black slit pupil
    const g = c.createRadialGradient(ex - sd*16, ey - 18, 6, ex, ey, R); g.addColorStop(0, `rgba(246,226,170,${.75 + .25*eg})`); g.addColorStop(.6, 'rgba(176,140,70,.75)'); g.addColorStop(1, 'rgba(60,70,90,.7)');
    c.fillStyle = g; c.beginPath(); c.arc(ex, ey, R, 0, TAU); c.fill();
    c.fillStyle = '#05080C'; c.beginPath(); c.moveTo(ex - R*.72, ey + 4); c.quadraticCurveTo(ex, ey - R*.22, ex + R*.72, ey + 4); c.quadraticCurveTo(ex, ey + R*.3, ex - R*.72, ey + 4); c.fill();
    glowPath(c, () => { c.beginPath(); c.arc(ex, ey, R, 0, TAU); }, 6, XC.bone, .85 + .15*eg, 14 + 24*eg);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(ex - sd*24, ey - 30, 13, 7, -.4*sd, 0, TAU); c.fill();
    // optic nerves from the eye into the lobe
    c.strokeStyle = 'rgba(244,190,210,.55)'; c.lineWidth = 3; for (let k = -3; k <= 3; k++){ c.beginPath(); c.moveTo(ex - sd*R*.9, ey + k*14); c.lineTo(sd*150, k*20); c.stroke(); }
    // the optic lobe: a big pink kidney, and the stalk to the middle of the brain (the gland sits on it)
    c.save(); c.shadowColor = 'rgba(255,170,200,.7)'; c.shadowBlur = 20; c.fillStyle = pink(sd*110, 0, 80);
    c.beginPath(); c.moveTo(sd*80, -66); c.bezierCurveTo(sd*130, -86, sd*158, -40, sd*154, 0); c.bezierCurveTo(sd*158, 40, sd*130, 86, sd*80, 66); c.bezierCurveTo(sd*92, 30, sd*92, -30, sd*80, -66); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(sd*36, -40); c.quadraticCurveTo(sd*60, -50, sd*90, -36); c.lineTo(sd*90, -10); c.quadraticCurveTo(sd*60, -20, sd*36, -12); c.closePath(); c.fill(); c.restore(); }
  // the central brain: a pink mass round the gut (a see-through tube), the lobe under it
  c.save(); c.shadowColor = 'rgba(255,170,200,.8)'; c.shadowBlur = 26; c.fillStyle = pink(0, -20, 90);
  c.beginPath(); c.moveTo(-50, 30); c.bezierCurveTo(-74, -20, -56, -92, 0, -94); c.bezierCurveTo(56, -92, 74, -20, 50, 30); c.bezierCurveTo(40, 70, -40, 70, -50, 30); c.closePath(); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-14, -66, 22, 9, -.2, 0, TAU); c.fill();
  c.strokeStyle = `rgba(${XC.edge},.6)`; c.lineWidth = 3; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(sd*10, 160); c.lineTo(sd*10, -110); c.stroke(); }
  // the glands
  const gl = o.glands ?? 0, gone = o.gone || 0, pu = .8 + .2*Math.sin(t*9);
  for (const sd of [-1, 1]){ const gx = sd*KGL[0], gy = KGL[1], a = 1 - gone;
    c.fillStyle = 'rgba(8,16,26,.7)'; c.beginPath(); c.arc(gx, gy, 16, 0, TAU); c.fill();
    if (a <= 0) continue;
    c.fillStyle = gl > 0 ? `rgba(255,${Math.round(lerp(200, 140, gl))},70,${(.5 + .5*gl)*a})` : `rgba(160,178,188,${.85*a})`; c.beginPath(); c.arc(gx, gy, 13, 0, TAU); c.fill();
    if (gl > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(gx, gy, 0, gx, gy, 80*gl); g.addColorStop(0, `rgba(255,140,50,${.9*gl*pu*a})`); g.addColorStop(1, 'rgba(255,60,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(gx, gy, 80*gl, 0, TAU); c.fill(); c.restore(); } }
  c.restore(); }

// one egg, magnified and lit from behind: a real late embryo (st 0..1, eyes from .8): yolk at the stalk, arms curled up to it,
// a see-through mantle speckled with colour cells that pulse, and two big eyes with a gold rim
function embryoR(c, x, y, s, st, t){ c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*1.1)*.03);
  const L = 520, Wd = 190, r = rng(44), hb = 1 + .025*Math.sin(t*9);
  c.strokeStyle = 'rgba(230,222,204,.85)'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, -L*.28); c.lineTo(0, -L*.66); c.stroke();
  const path = () => { c.beginPath(); c.moveTo(0, -L*.3); c.bezierCurveTo(Wd*.95, -L*.12, Wd, L*.38, 0, L*.5); c.bezierCurveTo(-Wd, L*.38, -Wd*.95, -L*.12, 0, -L*.3); c.closePath(); };
  const bk = c.createRadialGradient(0, L*.1, 20, 0, L*.12, L*.62); bk.addColorStop(0, 'rgba(255,240,210,.95)'); bk.addColorStop(.7, 'rgba(206,190,160,.9)'); bk.addColorStop(1, 'rgba(110,100,90,.9)'); path(); c.fillStyle = bk; c.fill();
  c.save(); path(); c.clip();
  const yk = lerp(1, .45, st); c.fillStyle = lg(c, 0, -L*.26, 0, L*.02, [[0, 'rgba(255,190,96,.95)'], [1, 'rgba(214,128,52,.9)']]); c.beginPath(); c.ellipse(0, -L*.12, Wd*.52*yk, L*.15*yk, 0, 0, TAU); c.fill();
  const e = clamp(st/.85); c.save(); c.translate(0, L*.18); c.scale(hb, hb);
  // eight arms curled up toward the yolk, tiny suckers
  for (let k = 0; k < 8; k++){ const bx = (k - 3.5)*14, tip = [(k - 3.5)*30 + Math.sin(t*1.7 + k)*6, -L*.2*e - 30], c1 = [(k - 3.5)*34, -40];
    c.strokeStyle = 'rgba(236,206,206,.8)'; c.lineWidth = 16*e + 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, -10); c.quadraticCurveTo(c1[0], c1[1], tip[0], tip[1]); c.stroke();
    c.fillStyle = 'rgba(255,240,240,.8)'; for (let q = 1; q < 5; q++){ const f = q/5, px = (1 - f)**2*bx + 2*(1 - f)*f*c1[0] + f*f*tip[0], py = (1 - f)**2*(-10) + 2*(1 - f)*f*c1[1] + f*f*tip[1]; c.beginPath(); c.arc(px + 5, py, 2.5*e + 1, 0, TAU); c.fill(); } }
  // head and mantle: see-through, colour cells
  const body = () => { c.beginPath(); c.ellipse(0, 10, 96*e + 22, 54*e + 14, 0, 0, TAU); c.moveTo(108*e + 26, 120); c.ellipse(0, 120, 104*e + 26, 116*e + 26, 0, 0, TAU); };
  body(); c.fillStyle = 'rgba(246,226,224,.78)'; c.fill();
  c.save(); body(); c.clip(); for (let i = 0; i < 70; i++){ const px = (r() - .5)*230*e, py = -30 + r()*270*e, R = (2 + r()*5)*(1 + .6*Math.sin(t*(3 + r()*4) + i))*e;
    c.fillStyle = r() > .3 ? 'rgba(120,40,40,.75)' : 'rgba(196,110,50,.7)'; c.beginPath(); c.arc(px, py, Math.max(.5, R), 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(160,60,70,.25)'; c.beginPath(); c.ellipse(0, 130, 40*e, 60*e, 0, 0, TAU); c.fill(); c.restore();
  // the eyes
  const ey = clamp((st - .8)/.2);
  for (const sd of [-1, 1]){ const ex = sd*(58*e + 10), R = lerp(12, 34, ey)*(ey > 0 ? backOut(ey) : 1);
    if (ey <= 0){ c.strokeStyle = 'rgba(150,70,70,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(ex, 6, R, 0, TAU); c.stroke(); continue; }
    const ig = c.createRadialGradient(ex - sd*R*.2, 0, 2, ex, 6, R); ig.addColorStop(0, '#E8D49A'); ig.addColorStop(.6, '#9C7A36'); ig.addColorStop(1, '#2A1C0C');
    c.fillStyle = '#120A08'; c.beginPath(); c.ellipse(ex, 6, R*1.08, R*.94, 0, 0, TAU); c.fill(); c.fillStyle = ig; c.beginPath(); c.ellipse(ex, 6, R, R*.86, 0, 0, TAU); c.fill();
    c.fillStyle = '#040203'; c.beginPath(); c.moveTo(ex - R*.8, 8); c.quadraticCurveTo(ex, 6 - R*.3, ex + R*.8, 8); c.quadraticCurveTo(ex, 6 + R*.34, ex - R*.8, 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(ex - sd*R*.3, 6 - R*.35, R*.22, R*.13, -.4, 0, TAU); c.fill(); }
  c.restore();
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(Wd*.42, 0, 16, 120, -.12, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(110,96,84,.6)'; c.lineWidth = 5; path(); c.stroke();
  c.restore(); }
// the two-spot octopus's den: deep teal water, a hard spotlight from the top left, a rock ceiling with her egg strings, rocks below
function denBg(c, t, o = {}){
  c.fillStyle = lg(c, 0, -600, 0, H + 600, [[0, '#123A4E'], [.55, '#0B2738'], [1, '#06162A']]); c.fillRect(-3000, -3000, W + 6000, H + 6000);
  layer(c, g => { const r = rng(7); for (let i = 0; i < 10; i++){ const x = -300 + r()*(W + 600), y = 200 + r()*1700, R = 160 + r()*280;
      g.fillStyle = lg(g, x - R, y - R, x + R, y + R, [[0, '#2E5A6E'], [1, '#0A1E2E']]); g.beginPath(); g.ellipse(x, y, R, R*.7, r()*3, 0, TAU); g.fill(); } }, {blur: 20, name: 'denfar', alpha: .85});
  rays(c, -120, -320, Math.PI*.16, Math.PI*.42, 9, 2800, t, {col: '200,235,255', a: .12});
  const lx = o.lx ?? 440, ly = o.ly ?? 760, lr = o.lr ?? 950, lp = c.createRadialGradient(lx, ly, 20, lx, ly, lr); lp.addColorStop(0, 'rgba(150,210,230,.45)'); lp.addColorStop(1, 'rgba(150,210,230,0)');
  c.fillStyle = lp; c.fillRect(-3000, -3000, W + 6000, H + 6000);
  // the rock ceiling of the den (top) and the rubble (bottom)
  if (o.ceiling !== false){ const r = rng(11), cy = o.ceil ?? 140; c.fillStyle = lg(c, 0, cy - 400, 0, cy + 120, [[0, '#0A1822'], [1, '#1E3A48']]); c.beginPath(); c.moveTo(-800, -1200); c.lineTo(-800, cy);
    for (let x = -800; x <= W + 800; x += 80) c.lineTo(x, cy + Math.sin(x*.011)*40 + (r() - .5)*50); c.lineTo(W + 800, -1200); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(170,220,235,.35)'; c.lineWidth = 6; c.stroke(); }
  if (o.floor !== false){ const r = rng(12); for (let i = 0; i < 9; i++){ const x = -200 + r()*(W + 400), y = (o.fy ?? 1760) + r()*220, R = 120 + r()*160;
      c.fillStyle = lg(c, x - R*.6, y - R*.7, x + R*.6, y + R*.6, [[0, '#4C6C78'], [.5, '#21404E'], [1, '#0A1A24']]); c.beginPath(); c.ellipse(x, y, R, R*.6, (r() - .5)*.5, 0, TAU); c.fill(); } }
  if (o.eggs !== false){ const F = o.strings || [[150, 300], [250, 360], [860, 330], [960, 280], [1040, 340]];
    F.forEach(([fx, fl], i) => festoon(c, fx, (o.ceil ?? 140) + 10, fl, t, {grow: o.grow ? o.grow(i) : 1, hatch: o.hatch || 0, dev: o.dev || 0})); }
}
// steel tweezers, tips at (x, y), pointing along ang, opened by op (0..1)
function tweezers(c, x, y, ang, op, s = 1){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  for (const sd of [-1, 1]){ c.fillStyle = lg(c, 0, -10, 0, 10, [[0, '#F2F5F7'], [.5, '#A9B2B9'], [1, '#5C666E']]);
    c.beginPath(); c.moveTo(0, sd*2); c.lineTo(-520, sd*(14 + 26*op)); c.lineTo(-520, sd*(34 + 26*op)); c.lineTo(-40, sd*(8 + 4*op)); c.lineTo(0, sd*4); c.closePath(); c.fill(); }
  c.restore(); }
// Mauricio's prop: tweezers holding a glowing gland
function glandProp(c){ c.save(); c.translate(150, 300); c.rotate(-.5); tweezers(c, 230, 0, 0, .1, .62);
  c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(236, 0, 0, 236, 0, 90); g.addColorStop(0, 'rgba(255,150,60,.95)'); g.addColorStop(1, 'rgba(255,60,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(236, 0, 90, 0, TAU); c.fill();
  c.globalCompositeOperation = 'source-over'; c.fillStyle = '#FFB060'; c.beginPath(); c.arc(236, 0, 17, 0, TAU); c.fill(); c.fillStyle = '#FFF0C8'; c.beginPath(); c.arc(231, -5, 6, 0, TAU); c.fill(); c.restore(); }
// a crab half in the dark: darker, eyes catching the light
function crabDark(c, x, y, s, o = {}){ layer(c, g => crab(g, x, y, s, o), {filter: `brightness(${o.dim ?? .55})`, name: 'crabd'});
  const fl = o.flip ? -1 : 1; for (const sd of [-1, 1]) spark(c, x + sd*20*s*fl, y - 96*s, 9*s + 4, .9); }

// ===================================================================== V3 SCENES (voice.mp3 times, 48.28 s). Every sentence is a threat or a shock.
// The hook octopus: her eye, her beak, the big wound on her mantle, her optic glands.
const KEX = 430, KEY = 640, KES = 1.05;
const KB = [KEX + 4*KES, KEY + 180*KES], KM = [KEX + 198*KES, KEY - 175*KES], KG = [KEX + 70*KES, KEY - 8*KES];
const KHOOK = {t: 0, pal: 'two', pale: .25, feed: 1, chew: 1, tear: .75, look: -.4, wave: 1.3};
const per = (v, p) => ((v % p) + p) % p;
// a hatchling: a tiny real octopus, swimming mantle first (rot = direction + .58)
function kBaby(c, x, y, s, t, o = {}){ c.save(); c.translate(x, y); c.rotate(o.rot || 0); octoS(c, 0, 0, s, {t: t*1.6 + (o.ph || 0), pal: o.pal || 'two', pale: o.pale ?? .5, wave: 2.4, alpha: o.a}); c.restore(); }
const dirRot = (dx, dy) => Math.atan2(dy, dx) + .58;
// flakes of torn skin drifting up from a wound; loop: they keep coming, else one burst from t0
function shreds(c, x, y, t, t0, n = 10, seed = 5, loop = false){ const r = rng(seed);
  for (let i = 0; i < n; i++){ const a = -Math.PI/2 + (r() - .5)*2.4, v = 50 + r()*110, ph = r()*2.6, R = 6 + r()*11;
    const u = loop ? per(t + ph, 2.6) : t - t0 - ph*.15; if (u < 0) continue; const al = clamp(1 - u/2.6)*clamp(u*4); if (al <= 0) continue;
    c.save(); c.translate(x + Math.cos(a)*v*u + Math.sin(t*2 + i)*10, y + Math.sin(a)*v*u - 16*u*u); c.rotate(t*1.4 + i*2);
    c.fillStyle = `rgba(238,218,208,${.85*al})`; c.beginPath(); c.moveTo(-R, 0); c.quadraticCurveTo(0, -R*.9, R, 0); c.quadraticCurveTo(0, R*.4, -R, 0); c.fill();
    c.fillStyle = `rgba(190,90,100,${.6*al})`; c.beginPath(); c.ellipse(0, -R*.15, R*.4, R*.18, 0, 0, TAU); c.fill(); c.restore(); } }
// a softer low-key grade (0..1)
function grade(c, x, y, R, a, o = {}){ if (a <= 0) return; c.save(); c.globalAlpha = clamp(a); lowKey(c, x, y, R, {c0: 'rgb(255,246,230)', c1: o.c1 || 'rgb(170,190,200)', c2: o.c2 || 'rgb(30,60,86)', m: .5}); c.restore(); }
// the X-ray room: deep navy, a faint grid
function xrBg(c){ c.fillStyle = lg(c, 0, -600, 0, H + 600, [[0, '#0E3048'], [1, '#04121E']]); c.fillRect(-3000, -3000, W + 6000, H + 6000);
  c.save(); c.strokeStyle = 'rgba(120,210,255,.07)'; c.lineWidth = 2; for (let x = -1000; x < W + 1000; x += 60){ c.beginPath(); c.moveTo(x, -1500); c.lineTo(x, H + 1500); c.stroke(); }
  for (let y = -1500; y < H + 1500; y += 60){ c.beginPath(); c.moveTo(-1000, y); c.lineTo(W + 1000, y); c.stroke(); } c.restore(); }
// the deep canyon wall (Graneledone's home), dark rock
const deepWall = (c, t, o = {}) => wall(c, t, {seed: o.seed || 21, ca: '#56626A', cb: '#48545C', cc: '#26323C', n: 64, sponges: 20, ...o});

// 0–2.96 "This octopus is eating her own arms." Frame 0: the pale, torn mother with her own arm in her beak, eggs above her.
// Crash zoom into the beak on "eating", a red pulse on the chewed tip on "arms".
S.kHook = (c, t) => {
  c.save(); const sh = bump(t, 1.16, .3);
  cam(c, t, [[0, 482, 790, 1.34], [.5, 470, 812, 1.7, 'o'], [1.06, 466, 818, 1.78, 'l'], [1.4, KB[0] - 30, KB[1] - 40, 2.5, 'b'], [2.2, KB[0] - 40, KB[1] - 20, 2.75, 'l'], [2.96, KB[0] + 30, KB[1] - 110, 2.3, 'o']], Math.sin(t*41)*.01*sh);
  denBg(c, t, {lx: 470, ly: 720, lr: 1150}); pool2(c, 470, 760, 1050, 1050, 1, '150,205,225');
  octoS(c, KEX, KEY, KES, {...KHOOK, t, gland: .3 + .5*seg(t, 2.4, 2.9), dilate: .3*bump(t, 2.04, .6)});
  ringAt(c, KB[0] - 6, KB[1], t, 2.04, 170, '255,80,70', .6);
  shreds(c, KM[0], KM[1], t, 0, 9, 3, true);
  snow(c, t, {n: 46});
  c.restore();
  speed(c, 540, 960, .75*bump(t, 1.16, .34));
  flash(c, t, 1.16, .28, .2);
  END(c, t, {n: 10, col: '220,245,255'});
};
// 2.96–5.26 "And her own brain told her to." Up to her head; an X-ray lens opens on it; crash into the brain on "brain";
// the gland behind her eye fires red on "told" and the order runs out through her whole body.
S.kBrain = (c, t) => {
  c.save(); const BR = [KEX + 86*KES, KEY + 6*KES];
  cam(c, t, [[2.96, KB[0] + 30, KB[1] - 110, 2.3], [3.3, KEX + 60, KEY - 10, 2.2, 'o'], [3.66, BR[0] - 10, BR[1], 3.3, 'b'], [4.3, BR[0] - 20, BR[1], 3.45, 'l'], [4.8, KEX + 110, KEY + 110, 1.2, 'o'], [5.26, KEX + 110, KEY + 120, 1.12, 'l']]);
  denBg(c, t, {lx: 470, ly: 720, lr: 1150}); pool2(c, 470, 760, 1050, 1050, 1, '150,205,225');
  const gl = tin(t, 3.98, .18);
  octoS(c, KEX, KEY, KES, {...KHOOK, t, gland: .6 + .4*gl});
  const R = 250*easeOut(tin(t, 3.06, .3)) + 700*seg(t, 4.35, 4.95);
  lensM(c, KEX + 80, KEY + 30, R, g => { bodyXS(g, KEX, KEY, KES, {t, wave: 1.3, gland: .25 + .75*gl, waves: tin(t, 4.05, .4), sig: seg(t, 4.25, 5.1)}); }, {bg: '#06202F', rim: 'rgba(255,90,70,.95)'});
  c.restore();
  flash(c, t, 3.98, .4, .3, '255,70,40');
  END(c, t, {n: 10, col: '220,245,255'});
};
// 5.26–9.40 "The moment an octopus mom lays her eggs, a switch in her head turns on." Wide den, the mother still healthy and brown;
// strings of eggs grow from the ceiling on "lays her eggs"; crash zoom into her head on "switch"; on "on" the glands ignite, alarm.
const KL = {x: 520, y: 1100, s: .78};
S.kLay = (c, t) => {
  c.save(); const gx = KL.x + 70*KL.s, gy = KL.y - 8*KL.s;
  cam(c, t, [[5.26, 560, 900, 1.08], [7.5, 540, 880, 1.02, 'l'], [7.92, gx, gy, 3.0, 'b'], [8.6, gx, gy, 3.12, 'l'], [9.4, gx - 20, gy + 10, 3.3, 'l']]);
  denBg(c, t, {ceil: 330, lx: 540, ly: 820, lr: 1050, fy: 1720, strings: [[230, 360], [330, 430], [440, 380], [640, 410], [740, 450], [850, 370]], grow: i => seg(t, 6.46 + i*.08, 7.2 + i*.08)});
  const on = tin(t, 8.68, .12);
  octoS(c, KL.x, KL.y, KL.s, {t, pal: 'two', gland: on*(.85 + .15*Math.sin(t*14)), look: .35, wave: .8, dilate: .6*on});
  dashRing(c, gx, gy, 58, 50, .9*seg(t, 7.95, 8.15)*(1 - on), '255,205,90', 4, t);
  ringAt(c, gx, gy, t, 8.68, 220, '255,70,50', .6); ringAt(c, gx, gy, t, 8.9, 260, '255,70,50', .6);
  snow(c, t, {n: 40});
  c.restore();
  flash(c, t, 8.68, .45, .3, '255,60,40');
  shade(c, on*.16*(.5 + .5*Math.sin(t*16)), '150,10,0');
  END(c, t, {n: 10, col: '220,245,255'});
};
// 9.40–12.36 "She stops eating. Some rip off their own skin." Profile: a crab walks right under her beak and she does not move;
// on "rip" a crash zoom into her mantle, the wounds open and flakes of skin drift away.
const KSV = {x: 640, y: 860, s: 1.0};
S.kStarve = (c, t) => {
  c.save(); const MW = [KSV.x + 198*KSV.s, KSV.y - 175*KSV.s];
  cam(c, t, [[9.4, 520, 1000, 1.08], [10.6, 560, 980, 1.15, 'l'], [11.0, MW[0] - 10, MW[1] + 20, 2.8, 'b'], [12.36, MW[0], MW[1] + 20, 3.1, 'l']]);
  denBg(c, t, {ceil: 40, lx: 600, ly: 800, lr: 1050, fy: 1560, strings: [[120, 380], [220, 430], [960, 420], [1060, 360]]});
  const tr = .12 + .88*seg(t, 10.84, 11.9);
  octoS(c, KSV.x, KSV.y, KSV.s, {t, pal: 'two', pale: .1, tired: 1, tear: tr, gland: .45, look: .3, wave: .6});
  const cw = seg(t, 9.3, 10.5), cx = lerp(-260, 470, cw);
  layer(c, g => crab(g, cx, 1330, .72, {t, walk: cw < 1 ? t*7 : 10.5*7}), {filter: 'brightness(.8) saturate(.85)', name: 'kcrab'});
  dashRing(c, cx, 1300, 150, 120, .8*seg(t, 9.86, 10.1)*(1 - tin(t, 10.84, .2)), '255,205,90', 5, t);
  shreds(c, MW[0], MW[1], t, 11.5, 14, 7);
  shreds(c, MW[0] - 60, MW[1] + 60, t, 11.7, 8, 8);
  snow(c, t, {n: 40});
  c.restore();
  speed(c, 540, 960, .6*bump(t, 10.84, .32));
  END(c, t, {n: 10, col: '220,245,255'});
};
// 12.36–15.06 "And by the time her babies hatch, she's dead." High shot: the strings burst, babies swim out past her;
// she turns grey, her arms go limp, her eye closes; a crash zoom on her dead eye on "dead".
S.kDead = (c, t) => {
  c.save(); const sink = seg(t, 14.0, 15.0), mx = 560, my = 1110 + 190*sink, ms = .8;
  cam(c, t, [[12.36, 540, 780, 1.05], [13.8, 540, 880, 1.0, 'l'], [14.46, mx + 20, 1170, 1.85, 'b'], [15.06, mx + 20, 1200, 1.95, 'l']]);
  denBg(c, t, {ceil: 220, lx: 540, ly: 700, lr: 1100, fy: 1760, hatch: tin(t, 12.98, .66), strings: [[260, 380], [360, 440], [460, 400], [640, 420], [740, 380], [840, 440]]});
  const dg = seg(t, 13.9, 14.45), O = {t, tear: .95, tired: 1, blink: seg(t, 14.0, 14.4), limp: seg(t, 13.9, 14.8), wave: .5};
  for (let i = 0; i < 9; i++){ const r = rng(40 + i), st = 12.98 + i*.07, u = t - st; if (u < 0) continue;
    const sx = 260 + r()*580, sy = 560 + r()*260, dx = (r() - .5)*1200, dy = 200 + r()*600, f = easeOut(u/2.2);
    kBaby(c, sx + dx*f, sy + dy*f, .14 + .06*r(), t, {rot: dirRot(dx, dy), ph: i, a: clamp(u*5)}); }
  octoS(c, mx, my, ms, {...O, pal: 'two', pale: .65});
  if (dg > 0) octoS(c, mx, my, ms, {...O, pal: 'grey', pale: .15, alpha: dg});
  snow(c, t, {n: 40});
  c.restore();
  grey(c, .55*tin(t, 14.32, .25));
  shade(c, .2*tin(t, 14.32, .3));
  END(c, t, {n: 10, col: '220,245,255'});
};
// 15.06–16.86 "So how long can a mother fight it?" Mauricio, the deep-sea mother's huge eye behind him.
S.kFight = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[15.06, 560, 780, 1.0], [16.86, 560, 780, 1.1, 'l']]);
  sea(c, {top: '#2A6378', mid: '#143E52', deep: '#0A2434'});
  layer(c, g => { deepWall(g, t, {seed: 5}); octoS(g, 470, 800, 2.5, {t, pal: 'deep', pale: .25, tired: .5, look: .7, wave: .5, gland: .5}); }, {blur: 5, name: 'kfight'});
  grade(c, 520, 760, 1200, .8);
  c.restore();
  num(c, '?', 780, 400, 300, 'gold', tin(t, 15.3, .3), {rot: Math.sin(t*2)*.08});
  mauIn(c, 290, 1620, 1.0, MP(mp, t));
  END(c, t, {n: 12, col: '220,245,255'});
};
// 16.86–21.68 "Almost a mile down, one mom guarded her eggs for four and a half years." A dive from the ship to 1,397 m; the robot sub's
// lights snap on and reveal a purple mother wrapped over her eggs on the wall; on "four" the years roll 2007 → 2011.
const KSF = -3900, KDV = {x: 430, y: 1000, s: .8};
S.kDive = (c, t) => {
  c.save();
  cam(c, t, [[16.86, 540, KSF + 520, 1.0], [18.15, 540, 900, 1.0], [19.6, 540, 940, 1.04, 'l'], [19.98, KDV.x + 60, KDV.y + 90, 1.45, 'b'], [21.68, KDV.x + 70, KDV.y + 90, 1.55, 'l']]);
  c.fillStyle = lg(c, 0, KSF, 0, 2000, [[0, '#9AD6EA'], [.3, '#2F84A2'], [.68, '#124A64'], [1, '#0A2A3C']]); c.fillRect(-2000, KSF - 100, W + 4000, 6200);
  surface(c, t, KSF);
  layer(c, g => deepWall(g, t, {y0: -400, y1: 2400}), {blur: 3, name: 'kwall'});
  const L = tin(t, 18.32, .1);
  eggs(c, KDV.x - 10, KDV.y + 280, .85, {t, stage: .5});
  octoS(c, KDV.x, KDV.y, KDV.s, {t, pal: 'deep', gland: .25, look: .5, wave: .6});
  layer(c, g => crab(g, 880, 1560, .4, {t: t*.5, flip: true}), {filter: 'brightness(.6)', name: 'kcrab2'});
  const rp = rov(c, lerp(1500, 930, seg(t, 17.4, 18.3)), 560, .55, {t, lights: L});
  beam(c, rp[0], rp[1], Math.atan2(KDV.y - rp[1], KDV.x - rp[0]), .3, 1500, .75*L);
  beam(c, rp[2], rp[3], Math.atan2(KDV.y + 200 - rp[3], KDV.x - rp[2]), .26, 1400, .6*L);
  pool2(c, KDV.x + 60, KDV.y + 160, 700, 560, L);
  snow(c, t, {n: 90, box: [-200, KSF, W + 200, 2200], s: 1.2});
  c.restore();
  grade(c, 520, 1000, 1100, .85*seg(t, 17.9, 18.3)*(1 - .55*L));
  const dep = seg(t, 16.95, 18.15);
  num(c, fmt(1397*dep) + ' m', 540, 250, 150, 'blue', tin(t, 16.9, .2), {a: 1 - tin(t, 19.5, .2)});
  num(c, String(2007 + Math.min(4, Math.floor(4.999*seg(t, 19.64, 20.7)))), 540, 260, 200, 'gold', tin(t, 19.64, .3));
  flash(c, t, 18.32, .3, .2);
  END(c, t, {n: 10, col: '220,245,255'});
};
// 21.68–24.68 "Crabs walked right up to her. No one ever saw her eat." Low on the seabed: dark crabs close in from both sides,
// her eye follows them; an X-ray lens on her body shows the stomach: empty (red, on "eat").
S.kCrabs = (c, t) => {
  c.save(); const ox = 700, oy = 640, os = .62, ST = [ox + 138*os, oy - 44*os];
  cam(c, t, [[21.68, 540, 980, 1.0], [23.1, 560, 960, 1.07, 'l'], [23.5, ST[0] - 20, ST[1] + 10, 2.4, 'b'], [24.68, ST[0] - 20, ST[1] + 10, 2.55, 'l']]);
  sea(c, {top: '#2A6378', mid: '#143E52', deep: '#0A2434'});
  layer(c, g => deepWall(g, t, {seed: 9, y1: 1400}), {blur: 6, name: 'kwall'});
  // the ledge she sits on, and the seabed in front
  c.fillStyle = lg(c, 0, 820, 0, 1100, [[0, '#6C7A80'], [1, '#2A3840']]); c.beginPath(); c.ellipse(700, 960, 560, 150, -.05, 0, TAU); c.fill();
  c.fillStyle = lg(c, 0, 1150, 0, 2100, [[0, '#4E5C64'], [1, '#141E26']]); c.beginPath(); c.moveTo(-800, 1220); for (let x = -800; x <= W + 800; x += 100) c.lineTo(x, 1200 + Math.sin(x*.012)*40); c.lineTo(W + 800, 3000); c.lineTo(-800, 3000); c.fill();
  eggs(c, ox - 10, oy + 270, .62, {t, stage: .6});
  octoS(c, ox, oy, os, {t, pal: 'deep', pale: .2, tired: .2, look: -.9 + 1.2*seg(t, 22.0, 22.9), dilate: .6, gland: .35, wave: .6});
  const a1 = seg(t, 21.5, 22.9), a2 = seg(t, 21.8, 23.0), a3 = seg(t, 21.6, 22.7);
  crabDark(c, lerp(-120, 330, a3), 1150, .55, {t: t*.9, dim: .55});
  crabDark(c, lerp(-380, 190, a1), 1520, 1.3, {t: t*.7, dim: .45});
  crabDark(c, lerp(1460, 930, a2), 1680, 1.5, {t: t*.7 + 1, dim: .4, flip: true});
  beam(c, -100, -60, Math.atan2(oy + 60, ox + 100), .3, 1800, .55);
  const R = 220*easeOut(tin(t, 23.4, .32));
  lensM(c, ST[0], ST[1], R, g => bodyXS(g, ox, oy, os, {t, wave: .6, stomach: tin(t, 24.1, .25), gland: .4}), {bg: '#06202F'});
  snow(c, t, {n: 50});
  c.restore();
  grade(c, 640, 760, 1150, .75*(1 - tin(t, 23.4, .3)));
  END(c, t, {n: 10, col: '220,245,255'});
};
// 24.68–26.62 "Each visit, she was paler." Close on her face; the sub's lights cut out and come back, and every visit she is whiter
// (visit 1, 6, 12, 18); on "paler" a macro lens on her skin: the colour cells shrunk to dots.
const KPV = [[24.68, 0, 1], [25.06, .32, 6], [25.42, .6, 12], [25.72, .9, 18]];
S.kPale = (c, t) => {
  let pi = 0; KPV.forEach((p, i) => { if (t >= p[0]) pi = i; }); const [t0, pale, vis] = KPV[pi];
  c.save(); const ox = 520, oy = 920, os = 1.35;
  cam(c, t, [[24.68, ox + 120, oy - 20, 1.45], [26.62, ox + 110, oy - 30, 1.62, 'l']]);
  sea(c, {top: '#2A6378', mid: '#143E52', deep: '#0A2434'});
  deepWall(c, t, {seed: 13});
  octoS(c, ox, oy, os, {t, pal: 'deep', pale, tired: .3 + .6*pale, gland: .3, look: .5, wave: .5});
  const R = 200*easeOut(tin(t, 25.72, .3));
  lensM(c, ox + 250, oy - 200, R, g => skinMacro(g, ox + 250, oy - 200, R, pale, t), {bg: '#E6D6D6', grid: false});
  c.restore();
  grade(c, 560, 820, 1100, .7);
  const out = KPV.slice(1).some(([tt]) => t > tt - .08 && t < tt + .02);
  if (out) shade(c, .82, '3,10,16'); flash(c, t, t0, .22, .14);
  num(c, String(vis), 860, 300, 170, 'blue', tin(t, t0, .2));
  END(c, t, {n: 10, col: '220,245,255'});
};
// 26.62–29.00 "Inside the eggs, tiny eyes appeared." Macro: one egg lit from behind by the sub; the embryo grows;
// on "eyes" its two black eyes pop open, and so do the eyes in every egg behind it. Crash zoom on them.
S.kEyes = (c, t) => {
  const st = t < 27.88 ? lerp(.45, .79, seg(t, 26.62, 27.8)) : .8 + .2*tin(t, 27.88, .2);
  c.save(); cam(c, t, [[26.62, 540, 940, 1.0], [27.7, 540, 960, 1.1, 'l'], [28.06, 540, 990, 1.95, 'b'], [29.0, 540, 985, 2.05, 'l']]);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#123447'], [1, '#06161F']]); c.fillRect(-2000, -2000, W + 4000, H + 4000);
  const bl = c.createRadialGradient(560, 820, 30, 560, 820, 1000); bl.addColorStop(0, 'rgba(255,238,205,.5)'); bl.addColorStop(1, 'rgba(255,238,205,0)'); c.fillStyle = bl; c.fillRect(-2000, -2000, W + 4000, H + 4000);
  layer(c, g => { eggs(g, 160, 560, 1.6, {t, stage: Math.min(1, st + .05)}); eggs(g, 960, 1450, 1.8, {t, stage: Math.min(1, st + .05)}); }, {blur: 9, name: 'kegg', alpha: .9});
  embryoR(c, 540, 900, 1.25, st, t);
  snow(c, t, {n: 40, col: '255,240,215'});
  c.restore();
  flash(c, t, 27.88, .25, .2);
  END(c, t, {n: 10, col: '255,240,215'});
};
// 29.00–32.36 "On the last visit, she was gone. Her eggs had hatched." Dark; the sub's lights flicker on onto the wall: nothing there.
// A dashed outline where she sat; crash zoom on the torn, empty capsules; the babies swim at the camera on "hatched".
S.kGone = (c, t) => {
  c.save(); const ox = 470, oy = 860, os = .8, ex = ox - 10, ey = oy + 280;
  cam(c, t, [[29.0, 540, 980, 1.15], [30.3, 540, 960, 1.06, 'l'], [30.6, ox + 70, oy + 70, 1.45, 'b'], [31.2, ox + 70, oy + 90, 1.5, 'l'], [31.5, ex, ey, 1.95, 'b'], [32.36, ex, ey - 30, 2.1, 'l']]);
  sea(c, {top: '#2A6378', mid: '#143E52', deep: '#0A2434'});
  layer(c, g => deepWall(g, t, {seed: 21}), {blur: 5, name: 'kwall'});
  c.fillStyle = 'rgba(40,52,60,.55)'; c.beginPath(); c.ellipse(ox + 40, oy + 150, 460, 420, 0, 0, TAU); c.fill();
  eggs(c, ex, ey, .85, {t, empty: 1});
  const gh = seg(t, 30.38, 30.7);
  if (gh > 0){ octoS(c, ox, oy, os, {t: 0, pal: 'deep', pale: .9, wave: 0, alpha: .09*gh}); dashRing(c, ox + 80, oy + 40, 380, 360, .85*gh, '255,205,90', 6, t); }
  for (let i = 0; i < 5; i++){ const r = rng(90 + i), u = t - 31.6 - i*.06; if (u < 0) continue; const f = easeOut(u/1.2), dx = (r() - .5)*700, dy = -200 - r()*400;
    kBaby(c, ex + (r() - .5)*300 + dx*f, ey + dy*f, (.08 + .1*f)*(1 + r()*.4), t, {pal: 'deep', pale: .35, rot: dirRot(dx, dy), ph: i}); }
  const L = t < 29.24 ? 0 : t < 29.42 ? (Math.sin((t - 29.24)*70) > -.3 ? 1 : .25) : 1;
  beam(c, 1200, 40, Math.atan2(oy - 40, ox - 1200), .34, 1800, .6*L);
  pool2(c, ox + 40, oy + 120, 650, 520, .8*L);
  snow(c, t, {n: 50});
  c.restore();
  grade(c, 560, 900, 1100, .75);
  shade(c, .88*(1 - L), '3,10,16');
  END(c, t, {n: 10, col: '220,245,255'});
};
// 32.36–35.66 "And that switch? Two tiny glands between her eyes." A scan line sweeps an X-ray of her head; the glands blink on
// "switch"; crash zoom on "Two" ("2"); dashed rings on "glands"; her eyes light up on "between her eyes".
const KHX = 540, KHY = 1060, KHS = 1.5, KGX = KGL[0]*KHS, KGY = KHY + KGL[1]*KHS;
S.kSwitch = (c, t) => {
  c.save();
  cam(c, t, [[32.36, 540, 940, 1.0], [33.3, 540, 950, 1.08, 'l'], [33.62, KHX, KGY + 10, 2.6, 'b'], [34.35, KHX, KGY + 10, 2.75, 'l'], [34.85, KHX, KHY - 20, 1.45, 'o'], [35.66, KHX, KHY - 20, 1.4, 'l']]);
  xrBg(c);
  const sy = lerp(-200, 2300, seg(t, 32.36, 32.95));
  c.save(); c.beginPath(); c.rect(-2000, -2000, W + 4000, sy + 2000); c.clip();
  headX2(c, KHX, KHY, KHS, {t, glands: Math.max(.3, bump(t, 32.58, .4), tin(t, 33.46, .2)), eyes: seg(t, 34.78, 35.1)});
  for (const sd of [-1, 1]) dashRing(c, KHX + sd*KGX, KGY, 40, 40, .9*seg(t, 34.12, 34.3), '255,205,90', 4, t);
  c.restore();
  if (sy < 2200){ c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(c, 0, sy - 120, 0, sy, [[0, 'rgba(120,220,255,0)'], [1, 'rgba(160,235,255,.55)']]); c.fillRect(-2000, sy - 120, W + 4000, 124); c.restore(); }
  c.restore();
  num(c, '2', 540, 330, 280, 'gold', tin(t, 33.46, .3));
  END(c, t, {n: 8, col: '170,225,255'});
};
// 35.66–36.98 "When scientists removed them" — 1977: two tweezers come in and pull both glands out.
S.kRemove = (c, t) => {
  c.save(); cam(c, t, [[35.66, KHX, KHY - 20, 1.4], [36.02, KHX, KGY + 60, 1.65, 'o'], [36.98, KHX, KGY + 50, 1.75, 'l']]);
  xrBg(c);
  const pl = seg(t, 36.12, 36.5);
  headX2(c, KHX, KHY, KHS, {t, glands: 1, gone: pl, eyes: .3});
  const inn = easeOut(tin(t, 35.72, .38)), op = .5*(1 - tin(t, 36.02, .1));
  for (const sd of [-1, 1]){ const ang = sd > 0 ? 2.25 : .89, dx = Math.cos(ang), dy = Math.sin(ang), back = lerp(700, 0, inn) + 170*pl;
    const tx = KHX + sd*KGX - dx*back, ty = KGY - dy*back;
    if (pl > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(tx, ty, 0, tx, ty, 60); g.addColorStop(0, 'rgba(255,150,60,.95)'); g.addColorStop(1, 'rgba(255,60,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(tx, ty, 60, 0, TAU); c.fill(); c.restore(); }
    tweezers(c, tx, ty, ang, op, .62); }
  c.restore();
  num(c, '1977', 540, 300, 170, 'gold', tin(t, 35.76, .3));
  flash(c, t, 36.12, .3, .2);
  END(c, t, {n: 8, col: '170,225,255'});
};
// 36.98–40.48 "mothers left their eggs, started eating, and lived for months." The mother slides away from her strings, snatches a crab,
// eats it; her colour comes back; "+5.75" (months) rolls up.
S.kFree = (c, t) => {
  c.save(); const lv = seg(t, 37.18, 37.94), ox = lerp(660, 400, lv), oy = lerp(1040, 1060, lv), os = .72, bx = ox + 4*os, by = oy + 180*os;
  cam(c, t, [[36.98, 600, 960, 1.05], [37.94, 520, 990, 1.1, 'o'], [38.2, 510, 1000, 1.1], [38.56, 400 - 30, 1060 + 150, 1.9, 'b'], [39.1, 400 - 20, 1060 + 140, 2.0, 'l'], [39.5, 520, 940, 1.15, 'o'], [40.48, 520, 930, 1.1, 'l']]);
  denBg(c, t, {ceil: 240, lx: 560, ly: 800, lr: 1100, strings: [[560, 380], [660, 440], [760, 400], [870, 420]]});
  const cw = seg(t, 37.5, 38.3), gr = seg(t, 38.35, 38.68), eat = seg(t, 38.7, 39.5);
  const pale = lerp(.6, 0, seg(t, 38.5, 39.6));
  octoS(c, ox, oy, os, {t, pal: 'two', pale, tear: lerp(.6, .3, seg(t, 38.5, 39.6)), tired: lerp(1, 0, seg(t, 37.0, 37.5)), reach: seg(t, 38.05, 38.35)*(1 - gr), look: -.8, beak: 1, wave: 1.2});
  const cx = lerp(lerp(-200, 250, cw), bx - 6, gr), cy = lerp(1520, by + 30, gr), cs = .38*(1 - .55*eat);
  if (eat < 1) crab(c, cx, cy, cs, {t, walk: gr > 0 ? t*22 : t*7, rot: gr*.8});
  snow(c, t, {n: 40});
  c.restore();
  speed(c, 540, 960, .5*bump(t, 38.4, .3));
  num(c, '+' + (5.75*seg(t, 39.18, 39.85)).toFixed(2), 540, 330, 190, 'gold', tin(t, 39.18, .3));
  END(c, t, {n: 10, col: '220,245,255'});
};
// 40.48–43.34 "So why would nature build a switch that kills the mom?" Mauricio; behind him the dead mother under the hatched strings,
// her babies swimming off.
S.kWhy = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[40.48, 540, 900, 1.05], [43.34, 540, 880, 1.15, 'l']]);
  layer(c, g => { denBg(g, t, {ceil: 200, lx: 540, ly: 700, lr: 1100, hatch: 1, strings: [[260, 380], [380, 440], [640, 420], [760, 380]]});
    octoS(g, 560, 1180, .85, {t, pal: 'grey', pale: .1, limp: 1, blink: 1, tear: .9, gland: bump(t, 42.14, .7), wave: .3}); }, {blur: 5, name: 'kwhy'});
  for (let i = 0; i < 4; i++){ const r = rng(70 + i), x = 200 + i*230 + Math.sin(t*1.3 + i)*30, y = 700 - per(t*90 + r()*800, 900) + 400;
    kBaby(c, x, y, .11 + .04*r(), t, {rot: dirRot(0, -1), ph: i, pale: .45}); }
  c.restore();
  flash(c, t, 42.14, .3, .25, '255,60,40');
  num(c, '?', 800, 400, 300, 'gold', tin(t, 40.7, .3), {rot: Math.sin(t*2)*.08});
  mauIn(c, 290, 1620, 1.0, MP(mp, t));
  END(c, t, {n: 12, col: '220,245,255'});
};
// 43.34–46.70 "One theory: so a starving mother doesn't eat her own babies." Low angle, from the babies: the starving mother looms
// over them; on "starving" one arm reaches down for a baby, her pupil opens; on "doesn't" the gland flares and the arm pulls back;
// the babies scatter on "babies".
S.kTheory = (c, t) => {
  c.save(); const ox = 470, oy = 540, os = 1.45;
  cam(c, t, [[43.34, 540, 1000, 1.0], [44.3, 540, 1010, 1.05, 'l'], [44.62, 430, 1430, 1.55, 'b'], [45.0, 430, 1440, 1.6, 'l'], [45.3, ox + 100, oy + 60, 1.7, 'b'], [45.8, ox + 100, oy + 60, 1.72, 'l'], [46.2, 540, 980, 1.05, 'o'], [46.7, 540, 980, 1.02, 'l']]);
  denBg(c, t, {ceiling: false, eggs: false, lx: 520, ly: 420, lr: 1300, fy: 1840});
  const rc = seg(t, 44.38, 44.95)*(1 - seg(t, 45.1, 45.7));
  octoS(c, ox, oy, os, {t, pal: 'two', pale: .55, tear: .8, look: -.3 + .9*rc, dilate: .9*rc, reach: rc, gland: .3 + .7*tin(t, 45.04, .2), wave: .9});
  const B = [[250, 1580, .13, .2], [400, 1680, .15, 1.1], [570, 1610, .12, 2.3], [720, 1720, .16, .7], [880, 1620, .13, 1.7]];
  B.forEach(([bx, by, bs, ph], i) => { const u = seg(t, 45.9 + i*.05, 46.55), dx = (bx < 540 ? -1 : 1)*800, dy = 260;
    kBaby(c, bx + dx*u + Math.sin(t*2 + ph)*10, by + dy*u, bs, t, {ph, pale: .4, rot: u > 0 ? dirRot(dx, dy) : Math.sin(t + ph)*.3}); });
  snow(c, t, {n: 40});
  c.restore();
  shade(c, .25*rc, '120,0,10');
  flash(c, t, 45.04, .35, .25, '255,120,60');
  END(c, t, {n: 10, col: '220,245,255'});
};
// 46.70–47.70 "If you were her, would you take it out?" Mauricio with tweezers and a glowing gland, the hook octopus behind him.
S.kAsk = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[46.7, 520, 820, 1.28], [47.7, 515, 800, 1.34, 'l']]);
  layer(c, g => { denBg(g, t, {lx: 470, ly: 720, lr: 1150}); pool2(g, 470, 760, 1050, 1050, 1, '150,205,225'); octoS(g, KEX, KEY, KES, {...KHOOK, t, gland: .8, look: .7}); }, {blur: 4, name: 'kask'});
  c.restore();
  num(c, '?', 820, 420, 300, 'gold', tin(t, 46.8, .3), {rot: Math.sin(t*2)*.08});
  mauIn(c, 330, 1440, 1.0, MP(mp, t), {prop: glandProp});
  END(c, t, {n: 12, col: '220,245,255'});
};
// 47.70–end: back into frame 0 (the Short loops)
S.kLoop = (c, t, lt, k, s, X) => { const d = (X && X.d) || .58, u = clamp(lt/d), z = 1 + .12*(1 - easeOut(u));
  c.save(); c.translate(W/2, H/2); c.scale(z, z); c.translate(-W/2, -H/2); S.kHook(c, (u - 1)*.6); c.restore(); };
// THUMBNAIL (channel format: two huge gold words on top, the animal big below): the torn mother biting her own arm,
// the gland burning behind her eye, a red ring on the bite.
function thumbWord(c, txt, x, y, size){ c.save(); c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width; if (w > 1000){ size *= 1000/w; c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; }
  c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.strokeStyle = '#0A0806'; c.lineWidth = size*.2; c.strokeText(txt, x, y);
  c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = lg(c, 0, y - size*.45, 0, y + size*.45, [[0, '#FFF3B0'], [.45, '#FFD23A'], [1, '#F08A12']]); c.fillText(txt, x, y);
  c.restore(); }
S.kThumb = (c, t) => {
  const ex = 380, ey = 975, es = 1.95, bx = ex + 4*es, by = ey + 180*es;
  c.save(); denBg(c, 1.3, {lx: 420, ly: 1000, lr: 1200, ceil: 40, strings: [[90, 420], [190, 470], [960, 440], [1050, 400]]}); pool2(c, 470, 1050, 1100, 1100, 1, '150,205,225');
  octoS(c, ex, ey, es, {...KHOOK, t: 1.3, gland: 1, look: .5, dilate: .15, wave: 1});
  c.save(); c.strokeStyle = 'rgba(255,60,50,.95)'; c.lineWidth = 16; c.shadowColor = 'rgba(255,40,30,.9)'; c.shadowBlur = 30; c.beginPath(); c.arc(bx - 6, by, 175, 0, TAU); c.stroke(); c.restore();
  shreds(c, bx + 40, by - 60, 1.3, 0, 12, 4, true); shreds(c, ex + 198*es, ey - 175*es, 1.9, 0, 10, 6, true);
  snow(c, 1.3, {n: 40});
  c.restore();
  lowKey(c, 470, 1050, 1350, {c0: 'rgb(255,250,240)', c1: 'rgb(200,215,222)', c2: 'rgb(40,60,80)', m: .55});
  const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, 'rgba(4,14,22,.75)'); g.addColorStop(1, 'rgba(4,14,22,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 800);
  thumbWord(c, 'EATING', 540, 250, 230); thumbWord(c, 'HERSELF', 540, 470, 230);
};

Object.assign(ANI.scenes, S);
window.OCTART = {octo, octoS, eggs, baby, crab, rov, wall, sea, denBg, headX2, bodyXS};
})();
