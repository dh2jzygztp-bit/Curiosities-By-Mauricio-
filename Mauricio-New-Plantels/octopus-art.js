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

// ===================================================================== SCENES (times are the voice's: ../octopus-mother/words.json)
// the nest on the canyon wall: she sits at (NX, NY), her eggs hang below her at (EX, EY)
const NX = 540, NY = 760, NS = 1.12, EX = 540, EY = 1150, ES = 1.08;
const EYE_L = [NX - 88*NS, NY - 10*NS], EYE_R = [NX + 88*NS, NY - 10*NS], MANT = [NX, NY - 150*NS];
function nest(c, t, o = {}){
  if (o.water !== false) sea(c, {top: '#62BED2', mid: '#2C88A4', deep: '#145474'});
  wall(c, t, {seed: 21, lx: o.lx ?? 640, ly: o.ly ?? 900, lr: o.lr ?? 1250, c1: o.c1 || 'rgb(214,224,226)', c2: o.c2 || 'rgb(38,92,126)', keep: [540, 1000, 430]});
  if (o.fadeTop){ c.fillStyle = lg(c, 0, -900, 0, -150, [[0, '#16577A'], [1, 'rgba(22,87,122,0)']]); c.fillRect(-1500, -1000, W + 3000, 860); }
  if (o.eggs !== false) eggs(c, EX, EY, ES, {t, stage: o.stage ?? .45, empty: o.empty || 0});
  if ((o.she ?? 1) > 0) octo(c, NX + (o.dx || 0), NY + (o.dy || 0), NS, {t, pale: o.pale || 0, alpha: o.she ?? 1, reach: o.reach || 0, hug: o.hug || 0, tired: o.tired || 0, look: o.look || 0, blink: o.blink || 0, len: o.len});
  if (o.crab) crab(c, o.crab[0], o.crab[1], o.crab[2], {t, walk: o.crab[3], flip: o.crab[4]});
  pool2(c, o.lx ?? 660, o.ly ?? 860, 760, 640, o.pool ?? .7);
  snow(c, t, {n: 70});
}
// the robot sub's two floodlights from the top right, aimed at (ax, ay)
function lamps(c, t, a, ax = NX, ay = NY + 120, x = 1180, y = 60){ const an = Math.atan2(ay - y, ax - x); beam(c, x, y, an, .3, 1900, a); beam(c, x - 120, y - 40, an + .04, .26, 1800, a*.7); }

// 0–3.50 "This mom guarded her eggs for four and a half years." Frame 0: bright, wide, her on her eggs, a crab coming, 4.5 YEARS.
// Crash zoom into her eye on "mom", down to the eggs on "eggs", slam back out on "four" with the number.
S.oHook = (c, t, lt, k, s, X) => {
  c.save(); cam(c, t, [[0, 540, 940, 1.0], [0.42, EYE_L[0] + 40, EYE_L[1], 2.5, 'o'], [0.95, EYE_L[0] + 40, EYE_L[1], 2.65, 'l'], [1.32, EX, EY - 10, 2.3, 'o'], [1.62, 540, 980, 1.08, 'b'], [3.5, 540, 1010, 1.2, 'l']]);
  const cx = lerp(90, 280, seg(t, -.8, 3.5)), cy = lerp(1650, 1570, seg(t, -.8, 3.5));
  nest(c, t, {stage: .5, reach: .35*seg(t, 2.4, 3.1), hug: .4*seg(t, 2.4, 3.1), look: -.6*seg(t, 2.2, 2.6), crab: [cx, cy, .6, t*7]});
  lamps(c, t, .55);
  // the crab's target: a soft gold ring on the eggs it walks to
  dashRing(c, EX - 120, EY + 60, 150, 90, .55*seg(t, 2.2, 2.6)*(1 - seg(t, 3.3, 3.5)), '255,205,90', 6, t);
  c.restore();
  speed(c, W/2, H/2, .5*bump(t, .05, .4) + .45*bump(t, 1.55, .35), 11);
  const pk = 1 + .28*bump(t, 1.6, .35);
  num(c, '4.5', 540, 300, 270*pk, 'gold', 1);
  num(c, 'YEARS', 540, 470, 110*pk, 'white', 1);
  END(c, t, {n: 14, col: '220,245,255'});
};
// 3.50–5.28 "Then she vanished." The same wall: she fades into drifting specks, a dashed ghost is left, the light searches, the eggs sink into shadow
S.oVanish = (c, t, lt, k, s, X) => {
  const v = seg(t, 4.2, 4.78);
  c.save(); cam(c, t, [[3.5, 540, 1000, 1.22], [4.15, 540, 900, 1.3, 'l'], [4.5, 540, 820, 1.55, 'b'], [5.28, 540, 820, 1.6, 'l']]);
  nest(c, t, {stage: .5, she: 1 - v, pool: .7 - .4*v, lx: 660 + 260*Math.sin((t - 3.5)*2.2)*v, reach: .35, hug: .4});
  // the eggs go dark: nobody can see if they are alive
  c.save(); const sg = c.createRadialGradient(EX, EY + 40, 60, EX, EY + 40, 520); sg.addColorStop(0, `rgba(6,22,34,${.78*v})`); sg.addColorStop(1, 'rgba(6,22,34,0)'); c.fillStyle = sg; c.fillRect(EX - 600, EY - 500, 1200, 1100); c.restore();
  // specks rising where she was
  if (v > 0){ const r = rng(19); c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 160; i++){ const a = r()*TAU, d = Math.sqrt(r()), x0 = NX + Math.cos(a)*d*190*NS, y0 = NY - 120*NS + Math.sin(a)*d*260*NS, u = clamp((t - 4.2 - r()*.3)/.9);
      if (u <= 0) continue; const x = x0 + Math.sin(u*6 + i)*30*u, y = y0 - 260*u*(.5 + r()), R = (3 + r()*7)*(1 - u*.6);
      c.fillStyle = `rgba(${r() > .5 ? '240,200,240' : '200,240,255'},${.85*(1 - u)})`; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); } c.restore();
    c.save(); c.globalAlpha = .8*v; c.strokeStyle = 'rgba(230,240,255,.9)'; c.lineWidth = 5; c.setLineDash([22, 16]); c.lineDashOffset = -t*40; c.shadowColor = 'rgba(160,230,255,.8)'; c.shadowBlur = 14;
    c.beginPath(); c.ellipse(MANT[0], MANT[1], 168*NS, 206*NS, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(NX, NY + 10*NS, 132*NS, 96*NS, 0, Math.PI*.1, Math.PI*.9, true); c.stroke(); c.restore(); }
  lamps(c, t, .5 - .15*v, NX + 300*Math.sin((t - 3.5)*2.2)*v, NY);
  c.restore();
  END(c, t, {n: 14, col: '220,245,255'});
};
// 5.28–9.34 "Almost a mile down, scientists checked on her eighteen times." From the ship at the surface, straight down the
// water column (depth rolls to 1,397 m) to the wall; the robot sub's lights find her; crash zoom into her eye; 18 visits flash by
const SURF = -4300;
S.oDive = (c, t, lt, k, s, X) => {
  const K = [[5.28, 540, SURF + 500, 1.0], [5.6, 540, SURF + 900, 1.0, 'i'], [6.55, 540, 700, 1.0, 'l'], [6.95, 540, 900, 1.12, 'o'], [7.35, EYE_L[0] + 10, EYE_L[1], 3.2, 'b'], [7.74, EYE_L[0] + 10, EYE_L[1], 3.35, 'l'], [8.1, 540, 930, 1.1, 'o'], [9.34, 540, 950, 1.18, 'l']];
  const [, cy] = kf(t, K);
  c.save(); cam(c, t, K);
  // the water column: sunlit at the top, deep teal at the wall (never black)
  c.fillStyle = lg(c, 0, SURF, 0, 0, [[0, '#8AD4EA'], [.25, '#3E9CC0'], [.7, '#1C6A90'], [1, '#16577A']]); c.fillRect(-1500, SURF, W + 3000, -SURF + 200);
  surface(c, t, SURF);
  nest(c, t, {water: false, fadeTop: true, stage: .55, reach: .35, hug: .4, pale: .05, look: .5*seg(t, 6.9, 7.2), blink: bump(t, 8.3, .25)});
  // marine snow streaks while falling
  const fall = clamp(1 - Math.abs(t - 6.0)/.75); if (fall > 0){ const r = rng(23); c.save(); c.strokeStyle = 'rgba(220,245,255,.35)'; c.lineCap = 'round';
    for (let i = 0; i < 90; i++){ const x = r()*W, y = cy - 1100 + r()*2200; c.lineWidth = 2 + r()*3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 160*fall); c.stroke(); } c.restore(); }
  // the robot sub arrives at the wall, lights on, and comes back again and again (18 visits)
  const visits = clamp((t - 7.74)/.9), vn = Math.floor(visits*17), onoff = t > 7.74 && t < 8.7 ? ((t*24) % 2 < 1 ? 1 : .25) : 1;
  const ry = lerp(SURF + 1400, 360, seg(t, 5.4, 6.7));
  rov(c, 930, ry, .55, {t, lights: seg(t, 6.6, 6.9)*onoff});
  if (t > 6.6) lamps(c, t, .6*seg(t, 6.6, 6.95)*onoff, NX, NY + 40, 790, ry + 30);
  // the sub's lamps glint in her eye
  const gl = seg(t, 7.0, 7.3)*(1 - seg(t, 7.9, 8.2)); if (gl > 0){ spark(c, EYE_L[0] + 9, EYE_L[1] - 8, 14, gl); spark(c, EYE_L[0] + 3, EYE_L[1] + 2, 8, gl*.8); }
  c.restore();
  const depth = clamp((cy - (SURF + 500))/(700 - (SURF + 500)));
  if (t < 7.3) num(c, fmt(1397*depth) + ' m', 540, 300, 170, 'white', tin(t, 5.3, .2), {a: 1 - seg(t, 7.0, 7.3)});
  if (t > 7.7) num(c, String(clamp(1 + vn, 1, 18)), 540, 330, 300, 'gold', tin(t, 7.74, .25));
  speed(c, W/2, H/2, .45*bump(t, 7.0, .4), 12);
  END(c, t, {n: 12, col: '220,245,255'});
};
// 9.34–12.42 "Crabs walked right up to her. They never saw her eat." A king crab walks up to her arm; she doesn't move.
// The macro lens opens on her body: the stomach is empty (dashed, red); 0. Mauricio reacts from the corner.
S.oCrab = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[9.34, 700, 1180, 1.5], [10.6, 640, 1150, 1.6, 'l'], [11.05, MANT[0], MANT[1] + 30, 1.85, 'b'], [12.42, MANT[0], MANT[1] + 30, 1.95, 'l']]);
  const cw = seg(t, 9.34, 10.5);
  nest(c, t, {stage: .55, reach: .3, hug: .5, pale: .15, look: .7, crab: [lerp(1180, 760, cw), lerp(1500, 1380, cw), .62, t*7*(1 - seg(t, 10.4, 10.6)), true]});
  lamps(c, t, .5);
  const L = seg(t, 10.95, 11.35);
  if (L > 0){ const R = 420*easeOut(L); lensM(c, MANT[0], MANT[1] + 40, R, g => { g.fillStyle = 'rgba(8,30,48,.92)'; g.fillRect(MANT[0] - 500, MANT[1] - 500, 1000, 1000);
      octoX(g, NX, NY, NS, {t, stomach: seg(t, 11.5, 11.8)}); }); ringAt(c, NX - 78*NS, NY - 177*NS, t, 11.7, 120, '255,120,100', .6);
    num(c, 'EMPTY', NX - 78*NS, NY - 177*NS - 92, 62, 'red', tin(t, 11.76, .25)); }
  c.restore();
  mauIn(c, 250, 1600, 1.0, MP(mp, t));
  END(c, t, {n: 12, col: '220,245,255'});
};
// 12.42–14.42 "Each visit, she was paler." The lights come back on, visit after visit, and each time she is whiter.
// On "paler" the lens shows the colour cells in her skin shrinking.
S.oPale = (c, t, lt, k, s, X) => {
  const step = t < 12.75 ? .2 : t < 13.1 ? .42 : t < 13.45 ? .64 : .78 + .17*seg(t, 13.6, 14.1), on = (t < 12.5 || (t > 12.75 && t < 12.83) || (t > 13.1 && t < 13.18) || (t > 13.45 && t < 13.53)) ? .25 : 1;
  c.save(); cam(c, t, [[12.42, NX, NY - 40, 1.55], [13.4, NX, NY - 60, 1.7, 'l'], [13.45, MANT[0] + 50, MANT[1] + 60, 1.95, 'b'], [14.42, MANT[0] + 50, MANT[1] + 60, 2.05, 'l']]);
  nest(c, t, {stage: .6, reach: .3, hug: .5, pale: step, tired: step, pool: .7*on});
  lamps(c, t, .55*on);
  shade(c, .45*(1 - on), '4,18,30');
  const L = seg(t, 13.1, 13.4);
  if (L > 0){ const R = 200*easeOut(L), cx = MANT[0] + 70, cy = MANT[1] - 10; lensM(c, cx, cy, R, g => skinMacro(g, cx, cy, 210, lerp(.1, 1, seg(t, 13.3, 14.2)), t), {grid: false}); }
  c.restore();
  END(c, t, {n: 12, col: '220,245,255'});
};
// 14.42–16.12 "But would her babies make it?" From her white face down into the eggs; one egg in focus; a big ?
S.oQuestion = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[14.42, NX, NY + 40, 1.5], [15.0, EX + 40, EY + 20, 2.0, 'o'], [16.12, EX + 60, EY + 30, 2.35, 'l']]);
  nest(c, t, {stage: .62, reach: .3, hug: .55, pale: .95, tired: 1, pool: .55});
  dashRing(c, EX + 60, EY + 30, 70, 90, .85*seg(t, 15.0, 15.3), '255,205,90', 5, t);
  lamps(c, t, .45);
  c.restore();
  num(c, '?', 540, 420, 330, 'gold', tin(t, 14.5, .3), {rot: Math.sin(t*2)*.08});
  mauIn(c, 250, 1600, 1.0, MP(mp, t));
  END(c, t, {n: 14, col: '220,245,255'});
};
// 16.12–18.66 "Inside the eggs, tiny eyes appeared." Macro: one egg backlit by the sub's lamps; the embryo grows; its eyes pop on "eyes"
S.oEmbryo = (c, t, lt, k, s, X) => {
  c.save(); cam(c, t, [[16.12, 540, 980, .78], [16.45, 540, 980, 1.0, 'b'], [17.3, 540, 1000, 1.08, 'l'], [17.62, 540, 1170, 1.55, 'b'], [18.66, 540, 1170, 1.62, 'l']]);
  sea(c, {top: '#2E8CA8', mid: '#1A6886', deep: '#0F4560'});
  layer(c, g => { eggs(g, 540, 820, 2.6, {t, stage: .7}); }, {blur: 14, name: 'embbg', alpha: .7});
  pool2(c, 540, 1000, 700, 800, .9, '255,240,210');
  lensM(c, 540, 1000, 560, g => { const bg = g.createRadialGradient(540, 1050, 40, 540, 1000, 600); bg.addColorStop(0, '#FFF3D6'); bg.addColorStop(.5, '#7FB8C4'); bg.addColorStop(1, '#16506A'); g.fillStyle = bg; g.fillRect(-100, 300, 1300, 1500);
    embryoBig(g, 540, 1000, 1.3, lerp(.5, 1, seg(t, 16.2, 17.55)), t); }, {grid: false});
  c.restore();
  sparkles(c, 540, 1150, t, 17.5, 16, 260, 8);
  END(c, t, {n: 16, col: '255,240,210'});
};
// 18.66–21.94 "On the last visit, her eggs were empty. They'd hatched." The lights come on: she is gone, the capsules are torn and empty.
// On "hatched" the babies burst out of them and swim away (a flash back), ~160
S.oEmpty = (c, t, lt, k, s, X) => {
  const on = seg(t, 18.7, 19.0);
  c.save(); cam(c, t, [[18.66, 540, 960, 1.05], [19.9, 540, 1000, 1.15, 'l'], [20.3, EX, EY - 10, 1.9, 'b'], [21.2, EX, EY - 40, 1.75, 'o'], [21.94, EX, EY - 160, 1.35, 'o']]);
  nest(c, t, {she: 0, empty: 1, pool: .7*on});
  lamps(c, t, .55*on);
  shade(c, .55*(1 - on), '4,18,30');
  // the babies come out of the capsules and swim up
  const hb = clamp((t - 21.15)/.8);
  if (hb > 0){ const r = rng(27); for (let i = 0; i < 16; i++){ const e = EGGS[Math.floor(r()*EGGS.length)], x0 = EX + e[0]*ES, y0 = EY + e[1]*ES + 40, u = easeOut(clamp(hb*1.2 - r()*.25)), dx = (r() - .5)*700, dy = -500 - r()*700;
      baby(c, x0 + dx*u, y0 + dy*u, .3 + .12*r(), {t: t + i, a: clamp(u*3), rot: Math.atan2(dx, -dy)*.6, ph: i}); }
    sparkles(c, EX, EY, t, 21.2, 20, 380, 4); }
  c.restore();
  num(c, '~160', 540, 330, 200, 'white', tin(t, 20.24, .25)*(1 - seg(t, 21.1, 21.3)));
  END(c, t, {n: 14, col: '220,245,255'});
};
// 21.94–24.66 "The biggest octopus babies ever seen." Her baby next to the hatchling of an ordinary octopus: a giant next to a speck. #1
S.oBabies = (c, t, lt, k, s, X) => {
  c.save(); cam(c, t, [[21.94, 540, 960, .86], [22.3, 540, 960, 1.05, 'b'], [24.66, 540, 980, 1.14, 'l']]);
  sea(c, {top: '#3FA0BC', mid: '#1D6E8E', deep: '#114B68'});
  rays(c, 820, -200, Math.PI*.42, Math.PI*.72, 9, 2400, t, {col: '220,245,255', a: .1});
  layer(c, g => { eggs(g, 540, 1500, 2.2, {t, empty: 1}); }, {blur: 12, name: 'babbg', alpha: .55});
  const g1 = .35 + .65*backOut(seg(t, 21.94, 22.35));
  // the ordinary hatchling: a see-through speck
  baby(c, 250, 1080, .16, {t, a: .8, pale: .7});
  dashRing(c, 250, 1060, 60, 60, .8*tin(t, 22.3, .3), '200,240,255', 4, t);
  // hers: fully formed, ready to go
  baby(c, 680, 940 + Math.sin(t*2)*12, 1.9*g1, {t, pale: .15});
  c.restore();
  num(c, '#1', 540, 330, 240, 'gold', tin(t, 22.04, .25));
  END(c, t, {n: 18, col: '220,245,255'});
};
// 24.66–26.60 "Right now, two miles down," Down again, deeper, the depth rolls from 1,397 to 3,200 m; the hill appears
const GT = -2800;
S.oDeep = (c, t, lt, k, s, X) => {
  const K = [[24.66, 540, GT, 1.0], [25.0, 540, GT + 300, 1.0, 'i'], [26.1, 540, 700, 1.0, 'l'], [26.6, 540, 900, 1.08, 'o']], [, cy] = kf(t, K);
  c.save(); cam(c, t, K);
  c.fillStyle = lg(c, 0, GT - 1000, 0, 1000, [[0, '#1E6E92'], [1, '#123F5C']]); c.fillRect(-1500, GT - 1500, W + 3000, -GT + 3500);
  garden(c, t, {shim: .6});
  const fall = clamp(1 - Math.abs(t - 25.5)/.7); if (fall > 0){ const r = rng(25); c.save(); c.strokeStyle = 'rgba(220,245,255,.35)'; c.lineCap = 'round';
    for (let i = 0; i < 90; i++){ const x = r()*W, y = cy - 1100 + r()*2200; c.lineWidth = 2 + r()*3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 180*fall); c.stroke(); } c.restore(); }
  snow(c, t, {n: 60, box: [-200, cy - 1100, W + 200, cy + 1100]});
  c.restore();
  const ry = 640 + Math.sin(t*1.3)*10 - 260*seg(t, 25.9, 26.6);
  beam(c, 618, ry + 30, Math.PI*.56, .28, 1700, .55); beam(c, 618, ry + 100, Math.PI*.5, .24, 1600, .4);
  rov(c, 760, ry, .62, {t, lights: 1});
  const d = clamp((cy - GT)/(700 - GT));
  num(c, fmt(lerp(1397, 3200, d)) + ' m', 540, 300, 170, 'white', tin(t, 24.7, .2));
  END(c, t, {n: 12, col: '220,245,255'});
};
// 26.60–29.80 "six thousand mothers guard their eggs by warm springs." The hill covered in pearl octopus mothers; 6,000.
// On "warm springs" a thermal view: the cracks under them glow hot
S.oGarden = (c, t, lt, k, s, X) => {
  const th = seg(t, 28.6, 28.95);
  c.save(); cam(c, t, [[26.6, 540, 900, 1.08], [27.4, 540, 1000, 1.2, 'o'], [28.6, 560, 1100, 1.3, 'l'], [28.95, 600, 1250, 1.75, 'b'], [29.8, 600, 1260, 1.82, 'l']]);
  c.fillStyle = lg(c, 0, -400, 0, 1000, [[0, '#1E6E92'], [1, '#123F5C']]); c.fillRect(-1500, -1500, W + 3000, 2600);
  rays(c, 760, -300, Math.PI*.4, Math.PI*.7, 8, 2600, t, {col: '200,240,255', a: .07});
  garden(c, t, {shim: 1 - th, thermal: th*.85});
  snow(c, t, {n: 50});
  c.restore();
  num(c, fmt(6000*easeOut(seg(t, 26.65, 27.4))), 540, 300, 230, 'gold', tin(t, 26.65, .25));
  END(c, t, {n: 12, col: '220,245,255'});
};
// 29.80–32.94 "There, eggs hatch in under two years instead of five," Warm egg vs cold egg: the warm ring fills fast (2), the cold one crawls (5)
S.oClock = (c, t, lt, k, s, X) => {
  c.save(); cam(c, t, [[29.8, 540, 960, .9], [30.15, 540, 960, 1.0, 'b'], [32.2, 540, 960, 1.02, 'l'], [32.6, 780, 1000, 1.25, 'o'], [32.94, 780, 1000, 1.28, 'l']]);
  c.fillStyle = lg(c, 0, 0, W, 0, [[0, '#7A3A1E'], [.5, '#3A3A4A'], [1, '#14466A']]); c.fillRect(-600, -600, W + 1200, H + 1200);
  const hw = c.createRadialGradient(270, 1000, 20, 270, 1000, 620); hw.addColorStop(0, 'rgba(255,170,80,.45)'); hw.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = hw; c.fillRect(-400, 300, 1300, 1400);
  const hc = c.createRadialGradient(810, 1000, 20, 810, 1000, 620); hc.addColorStop(0, 'rgba(120,200,255,.35)'); hc.addColorStop(1, 'rgba(120,200,255,0)'); c.fillStyle = hc; c.fillRect(200, 300, 1300, 1400);
  const uw = seg(t, 30.4, 31.75), uc = .4*seg(t, 30.4, 32.9);
  ring(c, 270, 1000, 230, uw, 'rgba(255,170,70,.95)'); ring(c, 810, 1000, 230, uc, 'rgba(120,210,255,.95)');
  embryoBig(c, 270, 1010, .55, lerp(.2, 1, uw), t); embryoBig(c, 810, 1010, .55, lerp(.2, 1, uc), t);
  if (uw >= 1) sparkles(c, 270, 1000, t, 31.75, 12, 240, 6);
  c.restore();
  num(c, '<2', 270, 560, 200, 'gold', tin(t, 31.2, .25));
  num(c, '5', 810, 560, 200, 'blue', tin(t, 32.28, .25));
  END(c, t, {n: 12, col: '255,235,210'});
};
// 32.94–35.90 "and every one of them will die. Why?" The mothers on the hill go grey, one after another; Mauricio: why?
S.oDie = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[32.94, 540, 1060, 1.25], [35.2, 540, 1040, 1.12, 'l'], [35.4, 540, 1040, 1.2, 'b'], [35.9, 540, 1040, 1.22, 'l']]);
  c.fillStyle = lg(c, 0, -400, 0, 1000, [[0, '#1E6E92'], [1, '#123F5C']]); c.fillRect(-1500, -1500, W + 3000, 2600);
  garden(c, t, {shim: .6, grey: (i, x, y) => seg(t, 33.1 + (x/W)*.9 + (i % 5)*.05, 33.5 + (x/W)*.9 + (i % 5)*.05)});
  snow(c, t, {n: 50});
  c.restore();
  shade(c, .32*seg(t, 33.3, 34.6), '6,16,26');
  grey(c, .55*seg(t, 33.4, 34.6));
  num(c, '?', 760, 520, 330, 'gold', tin(t, 35.28, .25), {rot: Math.sin(t*2)*.08});
  mauIn(c, 260, 1600, 1.05, MP(mp, t));
  END(c, t, {n: 10, col: '220,235,245'});
};
// 35.90–39.68 "Two tiny glands between their eyes tell their bodies to stop eating." Her face; the lens between her eyes:
// the brain, the optic lobes, two tiny orange glands; waves run from them down the body; the mouth shuts (red X)
S.oGland = (c, t, lt, k, s, X) => {
  c.save(); cam(c, t, [[35.9, NX, NY - 40, 1.4], [36.3, NX, NY - 30, 1.7, 'o'], [36.6, NX, NY - 30, 2.6, 'b'], [37.6, NX, NY - 20, 2.7, 'l'], [38.0, NX, NY + 20, 1.6, 'o'], [39.68, NX, NY + 20, 1.65, 'l']]);
  nest(c, t, {stage: .8, reach: .3, hug: .5, pale: .85, tired: .8, pool: .6});
  lamps(c, t, .4);
  const L = seg(t, 35.95, 36.35)*(1 - seg(t, 37.95, 38.3));
  if (L > 0){ const R = 470*easeOut(L); lensM(c, NX, NY - 30, R, g => { g.fillStyle = 'rgba(8,30,48,.94)'; g.fillRect(NX - 600, NY - 700, 1200, 1400);
      octoX(g, NX, NY, NS, {t, glands: seg(t, 36.5, 36.8), signal: seg(t, 37.6, 38.0)});
      for (const sd of [-1, 1]) dashRing(g, NX + sd*46*NS, NY - 36*NS, 26, 26, .95*seg(t, 36.55, 36.8), '255,205,90', 3.5, t); }); }
  c.restore();
  num(c, '2', 540, 330, 260, 'gold', tin(t, 35.9, .25));
  // "stop eating": food walks up to her face and she does not touch it (red X)
  if (t > 38.1){ c.save(); cam(c, t, [[35.9, NX, NY - 40, 1.4], [36.3, NX, NY - 30, 1.7, 'o'], [36.6, NX, NY - 30, 2.6, 'b'], [37.6, NX, NY - 20, 2.7, 'l'], [38.0, NX, NY + 20, 1.6, 'o'], [39.68, NX, NY + 20, 1.65, 'l']]);
    const cw = seg(t, 38.1, 38.7), u = tin(t, 38.7, .25), qx = NX + 40, qy = NY + 150;
    crab(c, lerp(NX + 420, qx, cw), lerp(NY + 330, qy, cw), .34, {t, walk: t*7*(1 - seg(t, 38.6, 38.75)), flip: true});
    if (u > 0){ const r = 90*backOut(u); c.lineCap = 'round'; c.globalAlpha = clamp(u*2); for (const [w, col] of [[40, 'rgba(10,12,18,.9)'], [26, '#E8473A']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(qx - r, qy - r); c.lineTo(qx + r, qy + r); c.moveTo(qx + r, qy - r); c.lineTo(qx - r, qy + r); c.stroke(); } }
    c.restore(); }
  END(c, t, {n: 10, col: '220,245,255'});
};
// the crab walks to the tip of her arm, she grabs it and pulls it to her mouth (41.6–42.1)
function crabRun(t, lv){ const cw = seg(t, 40.4, 41.5), gr = seg(t, 41.6, 42.1); let x = lerp(1150, NX + 420, cw), y = lerp(1420, NY + 280, cw);
  x = lerp(x, NX + 230*lv, gr); y = lerp(y, NY - 70*lv + 60, gr); return [x, y, .5*(1 - .85*gr), t*7*(1 - seg(t, 41.4, 41.6)), true]; }
// 39.68–43.84 "Remove them, and a mother leaves her eggs, eats again, and lives for months." The glands pop out (1977);
// she lets go of the eggs, her colour comes back, she catches a crab and eats; the months go by (+5)
S.oRemove = (c, t, lt, k, s, X) => {
  if (t < 40.34){
    c.save(); cam(c, t, [[39.68, NX, NY - 20, 2.6], [40.34, NX, NY - 20, 2.75, 'l']]);
    nest(c, t, {stage: .8, pale: .85, tired: .8, pool: .6});
    lensM(c, NX, NY - 30, 470, g => { g.fillStyle = 'rgba(8,30,48,.94)'; g.fillRect(NX - 600, NY - 700, 1200, 1400); octoX(g, NX, NY, NS, {t, glands: 1, gone: seg(t, 39.75, 40.1)}); });
    for (const sd of [-1, 1]){ const u = easeOut(clamp((t - 39.75)/.5)); if (u > 0 && u < 1){ const x = NX + sd*46*NS + sd*u*260, y = NY - 36*NS - u*220; c.save(); c.globalAlpha = 1 - u; c.fillStyle = '#FFB850'; c.beginPath(); c.arc(x, y, 9*NS, 0, TAU); c.fill(); c.restore(); } }
    sparkles(c, NX, NY - 40, t, 39.75, 12, 120, 5);
    c.restore();
  } else {
    const lv = seg(t, 40.5, 41.4), col = seg(t, 41.0, 42.4), eat = seg(t, 41.75, 42.2);
    c.save(); cam(c, t, [[40.34, 540, 1000, 1.0], [41.5, 640, 900, 1.08, 'o'], [42.4, 700, 860, 1.18, 'o'], [43.84, 680, 880, 1.1, 'l']]);
    nest(c, t, {stage: .8, pale: lerp(.85, .1, col), tired: .8 - .8*col, pool: .7, she: 1, dx: 230*lv, dy: -70*lv, reach: -.2*lv, len: 1 - .1*lv,
      crab: t < 42.12 ? crabRun(t, lv) : null});
    lamps(c, t, .5);
    c.restore();
    num(c, '+5', 250, 330, 240, 'gold', tin(t, 42.78, .25)); num(c, 'MONTHS', 250, 480, 80, 'white', tin(t, 42.9, .25));
  }
  if (t < 40.34) num(c, '1977', 540, 330, 200, 'white', tin(t, 39.75, .25));
  END(c, t, {n: 12, col: '220,245,255'});
};
// 43.84–46.50 "Would you give four and a half years, and your life, for your kids?" Mauricio in a sub's porthole, his torch on her
S.oAsk = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[43.84, 540, 980, 1.25], [46.5, 540, 960, 1.12, 'l']]);
  nest(c, t, {stage: .55, reach: .35, hug: .4, pool: .9, lx: 560, ly: 880});
  lamps(c, t, .35);
  c.restore();
  // the torch beam from the porthole to her
  beam(c, 380, 1430, Math.atan2(NY - 1430, NX - 380), .2, 1200, .5, '255,246,210');
  porthole(c, 300, 1560, 300, g => { g.fillStyle = lg(g, 0, 1260, 0, 1860, [[0, '#2C3E4C'], [1, '#141E26']]); g.fillRect(0, 1240, 620, 640);
    mauIn(g, 300, 1500, 1.0, MP(mp, t), {prop: torchProp}); });
  num(c, '?', 800, 420, 300, 'gold', tin(t, 44.0, .3), {rot: Math.sin(t*2)*.08});
  END(c, t, {n: 14, col: '220,245,255'});
};
// 46.50–end: back into frame 0 (the Short loops)
S.oLoop = (c, t, lt, k, s, X) => { const d = (X && X.d) || .7, u = clamp(lt/d), z = 1 + .12*(1 - easeOut(u));
  c.save(); c.translate(W/2, H/2); c.scale(z, z); c.translate(-W/2, -H/2); S.oHook(c, (u - 1)*.6, lt, k, s, X); c.restore(); };

Object.assign(ANI.scenes, S);
window.OCTART = {octo, eggs, baby, crab, rov, wall, sea};
})();
