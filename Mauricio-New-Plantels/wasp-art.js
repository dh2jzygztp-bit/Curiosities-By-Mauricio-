'use strict';
// =====================================================================
//  WASP ART: the jewel wasp (Ampulex compressa) that stings a cockroach in the brain and walks it into its grave,
//  and the scenes of its Short (../jewel-wasp/). Illustrated-documentary look (REFERENCIA_HB.md, ESTILO_ILUSTRADO.md):
//  realistic insects (no outline, no cartoon face), lit from one corner, depth of field; numbers are the only text in the picture.
//  Its own identity, a horror film on the forest floor:
//   - a dying amber sun low behind the leaf litter, cold teal shadows, fog and spores; inside the burrow, black earth
//   - the wasp is metallic emerald with blood-red legs; the cockroach is glossy chestnut; the larva is wet and white
//   - a sickly green X-ray lens for every anatomical zoom: the thorax nerve, the brain, the larva inside the roach
//  Scenes read the absolute time `t` of the voice (../jewel-wasp/words.json), so beats land on words.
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

// a round magnifier that shows another drawing (an X-ray) inside it
function lensM(c, cx, cy, R, drawX, o = {}){ if (R <= 2) return;
  const g = off('lensM'); g.setTransform(c.getTransform());
  g.fillStyle = o.bg || '#07263A'; g.beginPath(); g.arc(cx, cy, R*1.02, 0, TAU); g.fill();
  if (o.grid !== false){ g.save(); g.strokeStyle = o.gridCol || 'rgba(120,210,255,.08)'; g.lineWidth = 2; for (let x = cx - R; x < cx + R; x += 40){ g.beginPath(); g.moveTo(x, cy - R); g.lineTo(x, cy + R); g.stroke(); } for (let y = cy - R; y < cy + R; y += 40){ g.beginPath(); g.moveTo(cx - R, y); g.lineTo(cx + R, y); g.stroke(); } g.restore(); }
  drawX(g);
  g.setTransform(c.getTransform()); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pool.lensM, 0, 0); c.restore();
  c.save(); c.shadowColor = o.glow || 'rgba(140,230,255,.9)'; c.shadowBlur = 30; c.strokeStyle = o.inner || 'rgba(210,245,255,.95)'; c.lineWidth = Math.max(5, R*.03); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.restore();
  c.save(); c.strokeStyle = o.rim || 'rgba(255,205,90,.95)'; c.lineWidth = Math.max(7, R*.045); c.beginPath(); c.arc(cx, cy, R + Math.max(7, R*.045)*.9, 0, TAU); c.stroke(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.ellipse(cx - R*.35, cy - R*.45, R*.4, R*.15, -.6, 0, TAU); c.fill(); c.restore(); }

// ===================================================================== THE INSECTS (side view, facing right; o.dir -1 faces left)
// HB rule: animals inside the video are realistic (no outline, no cartoon face), lit from one corner (top left).
const LTW = [-.6, -.8];
// two-bone leg: hip -> knee -> ankle, the knee bends up (insects); returns the knee
function ik(hx, hy, tx, ty, L1, L2, up = true){ let dx = tx - hx, dy = ty - hy, d = Math.hypot(dx, dy) || 1; const dd = Math.min(d, L1 + L2 - .5);
  const a = Math.acos(clamp((L1*L1 + dd*dd - L2*L2)/(2*L1*dd), -1, 1)), b = Math.atan2(dy, dx);
  const k1 = [hx + Math.cos(b - a)*L1, hy + Math.sin(b - a)*L1], k2 = [hx + Math.cos(b + a)*L1, hy + Math.sin(b + a)*L1];
  return (up ? k1[1] < k2[1] : k1[1] > k2[1]) ? k1 : k2; }
// a leg bone: tapered capsule shaded across its width (lit side / shadow side)
function bone(c, a, b, r0, r1, P, o = {}){ capsule(c, a, b, r0, r1); const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); let nx = -Math.sin(ang), ny = Math.cos(ang);
  if (nx*LTW[0] + ny*LTW[1] < 0){ nx = -nx; ny = -ny; } const mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2, R = Math.max(r0, r1);
  c.fillStyle = lg(c, mx + nx*R, my + ny*R, mx - nx*R, my - ny*R, [[0, P.hi], [.45, P.mid], [1, P.dark]]); c.fill();
  if (o.spec !== false){ c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,255,255,${o.spec ?? .22})`; c.lineWidth = Math.max(1.5, R*.35); c.lineCap = 'round';
    c.beginPath(); c.moveTo(a[0] + nx*R*.45, a[1] + ny*R*.45); c.lineTo(b[0] + nx*R*.4, b[1] + ny*R*.4); c.stroke(); c.restore(); } }
// a shiny part: fill a path with a radial gradient lit from the top left, an iridescent edge and a specular streak
function shiny(c, path, cx, cy, R, P, o = {}){ path(c); const g = c.createRadialGradient(cx + LTW[0]*R*.45, cy + LTW[1]*R*.45, R*.05, cx, cy, R*1.15);
  g.addColorStop(0, P.hi); g.addColorStop(.42, P.mid); g.addColorStop(1, P.dark); c.fillStyle = g; c.fill();
  c.save(); path(c); c.clip();
  if (P.irid){ const g2 = c.createRadialGradient(cx - LTW[0]*R*.5, cy - LTW[1]*R*.5, R*.2, cx - LTW[0]*R*.3, cy - LTW[1]*R*.3, R*1.2); g2.addColorStop(0, `rgba(${P.irid},.0)`); g2.addColorStop(.6, `rgba(${P.irid},.0)`); g2.addColorStop(1, `rgba(${P.irid},.55)`);
    c.fillStyle = g2; c.fillRect(cx - R*2, cy - R*2, R*4, R*4); }
  if (o.dots){ const r = rng(o.seed || 7); c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < o.dots; i++){ const a = r()*TAU, d = Math.sqrt(r())*R; c.beginPath(); c.arc(cx + Math.cos(a)*d*1.4, cy + Math.sin(a)*d, 1 + r()*1.6, 0, TAU); c.fill(); } }
  c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${o.spec ?? .5})`; c.beginPath(); c.ellipse(cx + LTW[0]*R*.42, cy + LTW[1]*R*.5, R*(o.sw ?? .42), R*.11, o.sa ?? -.35, 0, TAU); c.fill();
  c.restore(); }
const WSP = {hi:'#A8FFE6', mid:'#0B6A63', dark:'#01121A', irid:'80,70,255'};
const WRED = {hi:'#FFB08A', mid:'#C2331B', dark:'#3E0905'};
const WDK = {hi:'#6FB9A4', mid:'#174A42', dark:'#06120F'};
// THE JEWEL WASP. (x, y) = middle of the thorax; body ~330 px long at s 1, feet on y + 78*s.
//  o: t, walk (steps per second; 0 still), back (walks backwards), buzz 0..1, curl 0..1 (abdomen swings under to sting), bite 0..1,
//     ant (antenna swing), alpha, dir, fresh 0..1 (just hatched: crumpled wings, dull), hold [x,y] (mandibles reach there, local)
function wasp(c, x, y, s, o = {}){
  const t = o.t || 0, gY = 78, walk = o.walk || 0, ph = t*walk*TAU*(o.back ? -1 : 1);
  c.save(); c.translate(x, y); c.scale(s*(o.dir || 1), s); if (o.alpha != null) c.globalAlpha *= o.alpha; if (o.rot) c.rotate(o.rot);
  const bob = walk ? Math.sin(ph*2)*1.5 : Math.sin(t*2.2)*.8;
  const legs = [[50, 12, 44, 46, 34, 98, 1], [6, 22, 50, 54, 40, 22, 0], [-30, 20, 62, 72, 50, -86, 0]]; // hip x, hip y, femur, tibia, tarsus, foot x, front?
  const leg = (i, far) => { const [hx, hy, L1, L2, L3, fx, fr] = legs[i], sideP = far ? (i ? WDK : WDK) : (i ? WRED : WSP);
    const p = ph + i*2.1 + (far ? Math.PI : 0), sw = Math.sin(p), lift = walk ? Math.max(0, Math.cos(p))*10 : 0;
    const footX = fx + (far ? -10 : 0) + (walk ? sw*14 : 0), footY = gY - lift - bob;
    const ankle = [footX - (fr ? -L3*.6 : (i === 2 ? -L3*.75 : L3*.1)) , footY - (i === 2 ? 6 : 10)];
    const hip = [hx + (far ? -6 : 0), hy - (far ? 4 : 0)], knee = ik(hip[0], hip[1], ankle[0], ankle[1], L1, L2);
    bone(c, hip, knee, 8, 6, sideP, {spec: far ? .08 : .35}); bone(c, knee, ankle, 5.2, 3.8, far ? WDK : WSP, {spec: far ? .06 : .3});
    const ft = [footX + (fr ? 10 : i === 2 ? -14 : 6), footY]; bone(c, ankle, ft, 2.8, 1.8, {hi:'#3B4A40', mid:'#1A221D', dark:'#050806'}, {spec: .12}); };
  c.translate(0, bob);
  // far legs, far antenna
  for (let i = 0; i < 3; i++) leg(i, true);
  const antenna = (far) => { const N = 16, L = 160*(o.antL ?? 1); let a = -1.25 + (o.ant || 0) + Math.sin(t*3.1 + (far ? 1.3 : 0))*.08 + (far ? .12 : 0), px = 112 + (far ? -4 : 0), py = -30;
    c.save(); c.lineCap = 'round'; for (let k = 0; k < N; k++){ const f = k/N, nx = px + Math.cos(a)*L/N, ny = py + Math.sin(a)*L/N;
      c.strokeStyle = far ? '#0E1A16' : mix('#1F4F44', '#0B1512', f); c.lineWidth = (far ? 4 : 5.2)*(1 - f*.35); c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke();
      px = nx; py = ny; a += .1 + .05*Math.sin(t*2 + k*.4) + (k > 2 ? .03 : 0); } c.restore(); };
  antenna(true);
  // abdomen group (petiole + gaster), swings under the body to sting
  c.save(); c.translate(-48, -4); c.rotate(-(o.curl || 0)*2.05 + Math.sin(t*1.7)*.02);
  bone(c, [0, 0], [-28, 8], 7.5, 6.5, WSP, {spec: .2});
  const gP = g => { g.beginPath(); g.moveTo(-26, 6); g.bezierCurveTo(-40, -34, -150, -40, -176, 6); g.quadraticCurveTo(-180, 18, -172, 26); g.bezierCurveTo(-130, 48, -44, 46, -26, 14); g.closePath(); };
  shiny(c, gP, -100, 6, 78, WSP, {dots: 90, seed: 3, sw: .5, sa: -.1});
  c.save(); gP(c); c.clip(); c.strokeStyle = 'rgba(2,20,24,.45)'; c.lineWidth = 3; for (const bx of [-62, -98, -130, -156]){ c.beginPath(); c.ellipse(bx, 8, 12, 46, .05, -1.4, 1.4); c.stroke(); } c.restore();
  c.strokeStyle = '#1A0F08'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-176, 16); c.lineTo(-194, 20 + (o.curl ? 3 : 0)); c.stroke();
  if (o.stingGlow){ c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,80,60,${o.stingGlow})`; c.beginPath(); c.arc(-194, 20, 14, 0, TAU); c.fill(); c.restore(); }
  c.restore();
  // thorax, propodeum, neck (long pronotum), head
  const mP = g => { g.beginPath(); g.moveTo(82, -20); g.bezierCurveTo(70, -30, 50, -30, 36, -40); g.bezierCurveTo(14, -54, -24, -50, -40, -36); g.bezierCurveTo(-56, -26, -62, -10, -56, 2);
    g.bezierCurveTo(-48, 16, -10, 22, 22, 18); g.bezierCurveTo(44, 14, 60, 6, 82, 2); g.closePath(); };
  shiny(c, mP, 4, -14, 64, WSP, {dots: 70, seed: 5, sw: .5, sa: -.15});
  c.save(); mP(c); c.clip(); c.strokeStyle = 'rgba(0,18,22,.5)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(38, -42); c.quadraticCurveTo(30, -10, 40, 16); c.moveTo(-22, -48); c.quadraticCurveTo(-30, -16, -20, 20); c.moveTo(-6, -50); c.quadraticCurveTo(-12, -40, -4, -34); c.stroke();
  c.lineWidth = 1.6; c.strokeStyle = 'rgba(0,18,22,.35)'; for (let k = 0; k < 6; k++){ c.beginPath(); c.moveTo(-58, -30 + k*6); c.lineTo(-26, -34 + k*7); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(10, 14, 60, 10, 0, 0, TAU); c.fill(); c.restore();
  // near legs
  for (let i = 0; i < 3; i++) leg(i, false);
  // head: big dark compound eye, mandibles
  c.save(); c.translate(96, -6); c.rotate(.18 + (o.nod || 0));
  shiny(c, g => { g.beginPath(); g.ellipse(0, 0, 30, 37, 0, 0, TAU); }, 0, 0, 36, WSP, {dots: 16, seed: 8, spec: .3});
  const eg = c.createRadialGradient(-2, -10, 2, 4, -2, 30); eg.addColorStop(0, '#4E6A52'); eg.addColorStop(.5, '#1A2620'); eg.addColorStop(1, '#050806');
  c.fillStyle = eg; c.beginPath(); c.ellipse(4, -4, 18, 28, .12, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.ellipse(4, -4, 18, 28, .12, 0, TAU); c.clip(); c.strokeStyle = 'rgba(120,180,140,.13)'; c.lineWidth = 1;
  for (let k = -30; k < 30; k += 4){ c.beginPath(); c.moveTo(-20, k); c.lineTo(24, k + 8); c.stroke(); c.beginPath(); c.moveTo(-20, k + 8); c.lineTo(24, k); c.stroke(); } c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-3, -18, 5, 9, -.4, 0, TAU); c.fill(); c.restore();
  // mandibles (open with o.bite)
  const bt = o.bite || 0;
  for (const [sg, sh] of [[-1, '#2A1408'], [1, '#4A2410']]){ c.save(); c.translate(22, 26); c.rotate(.25 + sg*.32*bt - .1);
    c.fillStyle = sh; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(24, -8, 30, 10); c.quadraticCurveTo(18, 2, 2, 6); c.closePath(); c.fill(); c.restore(); }
  c.restore();
  antenna(false);
  // wings: smoky, folded over the abdomen; o.buzz blurs them
  const wing = (ang, a, dy = 0) => { c.save(); c.translate(14, -40 + dy); c.rotate(ang); c.globalAlpha *= a;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-40, -26, -150, -34, -190, -12); c.quadraticCurveTo(-204, 4, -186, 16); c.bezierCurveTo(-120, 22, -40, 16, 0, 10); c.closePath();
    c.fillStyle = lg(c, 0, 0, -190, 0, [[0, 'rgba(70,58,44,.30)'], [.6, 'rgba(60,46,34,.36)'], [1, 'rgba(36,26,20,.6)']]); c.fill();
    c.strokeStyle = 'rgba(40,28,18,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 2); c.bezierCurveTo(-50, -12, -120, -12, -150, -6); c.moveTo(-30, 6); c.quadraticCurveTo(-80, 0, -120, 6); c.moveTo(-60, -10); c.lineTo(-90, 12); c.stroke();
    c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,240,220,.12)'; c.beginPath(); c.ellipse(-70, -4, 70, 6, -.05, 0, TAU); c.fill(); c.restore(); c.restore(); };
  const bz = o.buzz || 0;
  if (bz > 0){ for (let k = 0; k < 6; k++){ const an = -.15 - .9*bz*(.5 + .5*Math.sin(t*90 + k*1.1)); wing(an, .28); } }
  else if (o.fresh){ wing(-.05, .5, 4); c.save(); c.globalAlpha *= .7; wing(.1, .6, 8); c.restore(); }
  else { wing(.02, .9); wing(.08, .7, 6); }
  c.restore();
}

// THE AMERICAN COCKROACH. (x, y) = middle of the body; ~600 px long at s 1, feet on y + 70*s.
//  o: t, walk, stumps 0..1 (antennae bitten off: 1 = stumps), drip 0..1 (blood beads on the stumps), stilt 0..1 (stands tall on its legs),
//     kick 0..1 (near hind leg strikes back and up), tilt, alpha, dir, zombie 0..1 (dull eye, jerky steps), dead 0..1, hollow 0..1 (empty shell),
//     young 0..1 (pale nymph, no wings), antA (antenna sway amount)
const RCH = {hi:'#F0B27A', mid:'#8C431F', dark:'#240B04'};
const RLG = {hi:'#D79A66', mid:'#7A3A1A', dark:'#200A03'};
const RFAR = {hi:'#6A3A20', mid:'#3A1A0C', dark:'#120502'};
function roach(c, x, y, s, o = {}){
  const t = o.t || 0, gY = 70, walk = o.walk || 0, ph = t*walk*TAU, st = o.stilt || 0, yg = o.young || 0;
  const P = o.hollow ? {hi: mix(RCH.hi, '#9A8670', o.hollow), mid: mix(RCH.mid, '#4A3A2C', o.hollow), dark: RCH.dark} : yg ? {hi:'#F6D8B0', mid:'#B07A4A', dark:'#3A2010'} : RCH;
  const LP = yg ? {hi:'#F2D2A8', mid:'#A06A3E', dark:'#2E180A'} : RLG;
  c.save(); c.translate(x, y); c.scale(s*(o.dir || 1), s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  const lift = -58*st, tilt = (o.tilt || 0) - .1*st;
  const jerk = o.zombie ? Math.sin(t*7)*Math.sin(t*2.3)*1.5 : 0;
  // legs: hip x, hip y, femur, tibia, tarsus, foot x, kind (0 front, 1 mid, 2 hind)
  // legs (side view, projected): hip x, hip y, femur, tibia, tarsus, ankle x, ankle y, tarsus direction, kind (0 front, 1 mid, 2 hind)
  const legs = [[214, 30, 64, 72, 56, 316, 56, 1, 0], [104, 34, 78, 86, 70, -26, 58, -1, 1], [-6, 34, 100, 112, 96, -186, 58, -1, 2]];
  const body = (fn) => { c.save(); c.translate(0, lift + jerk); c.rotate(tilt); fn(); c.restore(); };
  const hipW = (hx, hy) => { const ca = Math.cos(tilt), sa = Math.sin(tilt); return [hx*ca - hy*sa, hx*sa + hy*ca + lift + jerk]; };
  const leg = (i, far) => { const [hx, hy, L1, L2, L3, ax, ay, td, kd] = legs[i], p = ph + i*2.2 + (far ? Math.PI : 0), sw = Math.sin(p);
    const up = walk ? Math.max(0, Math.cos(p))*14 : 0, hip = hipW(hx + (far ? -14 : 0), hy - (far ? 8 : 0));
    let ankle = [ax + (far ? (kd === 2 ? 26 : kd === 1 ? 20 : -20) : 0) + (walk ? sw*22 : 0), ay - up - (far ? 4 : 0)], tdir = td;
    if (!far && kd === 2 && o.kick){ const k = o.kick; ankle = [lerp(ankle[0], -300, k), lerp(ankle[1], -70, k)]; }
    if (o.dead){ ankle = [hip[0] + (ax - hx)*.3, hip[1] - 30*o.dead - (kd === 1 ? 10 : 0)]; }
    const foot = [ankle[0] + tdir*L3*(o.kick && !far && kd === 2 ? .9 : .85), (o.kick && !far && kd === 2) ? lerp(70, ankle[1] - 20, o.kick) : o.dead ? ankle[1] - 20 : 70 - up];
    const knee = ik(hip[0], hip[1], ankle[0], ankle[1], L1, L2);
    const LPx = far ? RFAR : LP;
    // coxa plate
    c.fillStyle = far ? '#2A1208' : mix(LP.mid, LP.dark, .25); c.beginPath(); c.ellipse(hip[0], hip[1] - 2, 15, 22, -.4, 0, TAU); c.fill();
    bone(c, hip, knee, 11, 8.5, LPx, {spec: far ? .05 : .28}); bone(c, knee, ankle, 7, 5, LPx, {spec: far ? .05 : .22});
    // spines on the tibia
    { const dx = ankle[0] - knee[0], dy = ankle[1] - knee[1], L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L; c.strokeStyle = far ? '#1A0904' : '#2A1206'; c.lineWidth = 2.6; c.lineCap = 'round';
      for (let k = 1; k <= 7; k++){ const f = k/8, bx = knee[0] + dx*f, by = knee[1] + dy*f, side = k % 2 ? 1 : -1, nx = -uy*side, ny = ux*side, sl = 14 + 6*(k % 3);
        c.beginPath(); c.moveTo(bx + nx*4, by + ny*4); c.lineTo(bx + nx*4 + (ux*.8 + nx*.6)*sl, by + ny*4 + (uy*.8 + ny*.6)*sl); c.stroke(); } }
    // tarsus: 5 little segments to the foot
    const seg5 = 5;
    for (let k = 0; k < seg5; k++){ const a = [lerp(ankle[0], foot[0], k/seg5), lerp(ankle[1], foot[1], k/seg5)], b = [lerp(ankle[0], foot[0], (k + 1)/seg5 - .02), lerp(ankle[1], foot[1], (k + 1)/seg5 - .02)];
      bone(c, a, b, 3.8 - k*.3, 3.2 - k*.3, LPx, {spec: far ? 0 : .15}); } };
  // far side
  for (let i = 0; i < 3; i++) leg(i, true);
  const antennae = (far) => { const base = [278, 2], N = 44, cut = o.stumps || 0, Lf = lerp(1, .13, cut), L = 600*Lf*(yg ? .7 : 1);
    let a = -.32 + (far ? -.2 : 0) + Math.sin(t*(o.zombie ? .8 : 2.2) + (far ? 2 : 0))*.1*(o.antA ?? 1), px = base[0] + (far ? -6 : 0), py = base[1] - (far ? 4 : 0);
    const pts = [[px, py]];
    const n = Math.max(3, Math.round(N*Lf));
    for (let k = 0; k < n; k++){ const f = k/N; px += Math.cos(a)*L/n; py += Math.sin(a)*L/n; pts.push([px, py]); a += (.012 + .03*Math.sin(t*1.7 + k*.25 + (far ? 1 : 0))*(o.antA ?? 1)) * (far ? -1 : 1) + .006; }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = 0; k < pts.length - 1; k++){ const f = k/N; c.strokeStyle = far ? '#2A1208' : mix('#6A2E12', '#3A1606', f); c.lineWidth = (far ? 4.5 : 6)*(1 - f*.6); c.beginPath(); c.moveTo(pts[k][0], pts[k][1]); c.lineTo(pts[k + 1][0], pts[k + 1][1]); c.stroke(); }
    if (cut > .5){ const e = pts[pts.length - 1]; c.fillStyle = far ? '#3A1A0A' : '#5A2A10'; c.beginPath(); for (let k = 0; k < 7; k++){ const an = k/7*TAU, rr = 5 + (k % 2)*3; k ? c.lineTo(e[0] + Math.cos(an)*rr, e[1] + Math.sin(an)*rr) : c.moveTo(e[0] + Math.cos(an)*rr, e[1] + Math.sin(an)*rr); } c.closePath(); c.fill();
      if (o.drip && !far){ const d = o.drip, R = 5 + 9*d, dy = 6 + 10*d; const g = c.createRadialGradient(e[0] - R*.3, e[1] + dy - R*.3, 1, e[0], e[1] + dy, R);
        g.addColorStop(0, 'rgba(255,250,215,.95)'); g.addColorStop(.5, 'rgba(225,220,150,.75)'); g.addColorStop(1, 'rgba(150,160,90,.55)'); c.fillStyle = g; c.beginPath(); c.ellipse(e[0], e[1] + dy, R*.85, R, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(e[0] - R*.3, e[1] + dy - R*.35, R*.22, 0, TAU); c.fill(); } }
    c.restore(); return pts; };
  let antPts = null;
  body(() => { antennae(true); });
  body(() => {
    // underside: abdomen plates
    c.beginPath(); c.moveTo(150, 10); c.bezierCurveTo(60, 56, -180, 56, -268, 20); c.lineTo(-262, 4); c.lineTo(150, 0); c.closePath();
    c.fillStyle = lg(c, 0, 0, 0, 44, [[0, mix(P.mid, '#C08050', .35)], [1, P.dark]]); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(20,6,2,.5)'; c.lineWidth = 2.5; for (let k = 0; k < 7; k++){ const bx = 110 - k*52; c.beginPath(); c.moveTo(bx, 0); c.quadraticCurveTo(bx - 10, 30, bx - 18, 46); c.stroke(); } c.restore();
    // cerci
    for (const dy of [0, 8]){ c.fillStyle = mix(P.mid, P.dark, .3); capsule(c, [-262, 12 + dy], [-306, 4 + dy*1.6], 5, 1.5); c.fill(); }
    // head (under the pronotum, pointing down), eye, palps
    c.save(); c.translate(256, 28); c.rotate(.62);
    shiny(c, g => { g.beginPath(); g.ellipse(0, 0, 30, 42, 0, 0, TAU); }, 0, 0, 40, {hi: mix(P.hi, '#FFFFFF', .1), mid: P.mid, dark: P.dark}, {spec: .35, dots: 10});
    c.fillStyle = o.zombie ? '#1A1A16' : '#0C0806'; c.beginPath(); c.ellipse(-4, -10, 12, 22, .3, 0, TAU); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${o.zombie ? .18 : .45})`; c.beginPath(); c.ellipse(-8, -20, 3.5, 7, .3, 0, TAU); c.fill(); c.restore();
    if (o.eyeGlint){ c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,236,200,${o.eyeGlint})`; c.beginPath(); c.arc(-8, -18, 9, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = mix(P.mid, P.dark, .4); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 36); c.quadraticCurveTo(24, 58 + Math.sin(t*4)*4, 16, 74); c.moveTo(4, 40); c.quadraticCurveTo(8, 60, -2, 72); c.stroke();
    c.restore();
    // wings (tegmina): glossy chestnut with veins (none on a young nymph: bare segmented back)
    const wP = g => { g.beginPath(); g.moveTo(118, -58); g.bezierCurveTo(30, -92, -170, -86, -300, -20); g.quadraticCurveTo(-314, -2, -294, 10); g.bezierCurveTo(-150, 14, -10, 14, 112, 8); g.closePath(); };
    if (!yg){ shiny(c, wP, -60, -30, 220, {hi: P.hi, mid: P.mid, dark: P.dark}, {spec: .55, sw: .7, sa: .1});
      c.save(); wP(c); c.clip(); c.strokeStyle = 'rgba(30,8,2,.35)'; c.lineWidth = 2;
      for (let k = 0; k < 10; k++){ const yy = -56 + k*7; c.beginPath(); c.moveTo(110, yy + 4); c.bezierCurveTo(10, yy - 22 + k*2.5, -160, yy - 14 + k*3.5, -300, -14 + k*2.8); c.stroke(); }
      c.strokeStyle = 'rgba(255,220,170,.2)'; c.lineWidth = 5; c.beginPath(); c.moveTo(100, -62); c.bezierCurveTo(20, -86, -160, -80, -290, -20); c.stroke();
      if (o.hollow){ c.fillStyle = `rgba(10,6,4,${.55*o.hollow})`; c.beginPath(); c.ellipse(-60, -10, 150*o.hollow, 26*o.hollow, -.05, 0, TAU); c.fill(); }
      c.restore(); }
    else { const nP = g => { g.beginPath(); g.moveTo(118, -46); g.bezierCurveTo(30, -60, -150, -52, -262, -8); g.quadraticCurveTo(-270, 4, -256, 8); g.bezierCurveTo(-150, 10, -10, 12, 112, 6); g.closePath(); };
      shiny(c, nP, -60, -24, 200, P, {spec: .4, sw: .7, sa: .1}); c.save(); nP(c); c.clip(); c.strokeStyle = 'rgba(60,30,10,.4)'; c.lineWidth = 3; for (let k = 0; k < 9; k++){ const bx = 100 - k*42; c.beginPath(); c.moveTo(bx, -70); c.quadraticCurveTo(bx - 8, -20, bx - 4, 10); c.stroke(); } c.restore(); }
    // pronotum shield with a pale rim and dark saddle
    const pP = g => { g.beginPath(); g.moveTo(96, -56); g.bezierCurveTo(150, -80, 232, -70, 264, -26); g.quadraticCurveTo(278, -2, 258, 12); g.lineTo(108, 10); g.quadraticCurveTo(84, -20, 96, -56); g.closePath(); };
    shiny(c, pP, 180, -24, 90, {hi: mix(P.hi, '#F6D79A', .35), mid: mix(P.mid, '#B06A30', .2), dark: P.dark}, {spec: .5, sw: .5, sa: .2});
    c.save(); pP(c); c.clip(); { const g = c.createRadialGradient(170, -30, 4, 170, -30, 70); g.addColorStop(0, 'rgba(30,10,2,.55)'); g.addColorStop(1, 'rgba(30,10,2,0)'); c.fillStyle = g; c.fillRect(80, -100, 200, 130); }
    c.strokeStyle = yg ? 'rgba(255,235,200,.4)' : 'rgba(250,214,140,.55)'; c.lineWidth = 9; pP(c); c.stroke(); c.restore();
  });
  // near legs, near antenna
  for (let i = 0; i < 3; i++) leg(i, false);
  body(() => { antPts = antennae(false); });
  c.restore();
  return antPts;
}
// where the near antenna stump ends, in the caller's coordinates (for the wasp's grip): same maths as roach()
function roachStump(x, y, s, o = {}){ const st = o.stilt || 0, lift = -58*st, tilt = (o.tilt || 0) - .1*st, cut = o.stumps ?? 1, Lf = lerp(1, .13, cut), L = 600*Lf;
  const n = Math.max(3, Math.round(44*Lf)); let a = -.32 + Math.sin((o.t || 0)*(o.zombie ? .8 : 2.2))*.1*(o.antA ?? 1), px = 278, py = 2;
  for (let k = 0; k < n; k++){ px += Math.cos(a)*L/n; py += Math.sin(a)*L/n; a += (.012 + .03*Math.sin((o.t || 0)*1.7 + k*.25)*(o.antA ?? 1)) + .006; }
  const ca = Math.cos(tilt), sa = Math.sin(tilt), X = px*ca - py*sa, Y = px*sa + py*ca + lift; return [x + X*s*(o.dir || 1), y + Y*s]; }

// THE LARVA: a wet white grub curled in a C; (x, y) its middle. o: t, curl 0..1, fat 0..1, alpha, rot, chew (mandibles)
function larva(c, x, y, s, o = {}){ const t = o.t || 0, n = 13, fat = 1 + .45*(o.fat || 0), cu = .9 + .6*(o.curl ?? .6);
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); if (o.alpha != null) c.globalAlpha *= o.alpha;
  const pts = []; for (let k = 0; k < n; k++){ const f = k/(n - 1), a = -cu*1.15 + f*cu*2.3 + Math.sin(t*3 + f*4)*.06; pts.push([Math.cos(a + Math.PI/2)*60, Math.sin(a + Math.PI/2)*60 - 50]); }
  for (let k = 0; k < n; k++){ const [px, py] = pts[k], f = k/(n - 1), R = (14 + 14*Math.sin(f*Math.PI)*fat) * (k === n - 1 ? .7 : 1);
    const g = c.createRadialGradient(px - R*.35, py - R*.4, R*.1, px, py, R*1.05); g.addColorStop(0, '#FFFFFA'); g.addColorStop(.55, '#EDE6D2'); g.addColorStop(1, '#B9AE92');
    c.fillStyle = g; c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill(); c.strokeStyle = 'rgba(140,120,90,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(px, py, R*.98, -1.9, -.2); c.stroke(); }
  // the gut seen through the skin
  c.strokeStyle = 'rgba(120,70,40,.28)'; c.lineWidth = 9*fat; c.lineCap = 'round'; c.beginPath(); pts.slice(1, -2).forEach(([px, py], i) => i ? c.lineTo(px, py + 3) : c.moveTo(px, py + 3)); c.stroke();
  // wet shine
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 4; c.beginPath(); pts.slice(2, -3).forEach(([px, py], i) => { const R = 14 + 14*Math.sin((i + 2)/(n - 1)*Math.PI)*fat; i ? c.lineTo(px - R*.3, py - R*.55) : c.moveTo(px - R*.3, py - R*.55); }); c.stroke(); c.restore();
  // head with brown mandibles
  const [hx, hy] = pts[n - 1], ch = o.chew ? Math.sin(t*16)*.3 : 0; c.fillStyle = '#C49A5A'; c.beginPath(); c.arc(hx, hy, 9, 0, TAU); c.fill();
  c.fillStyle = '#4A2A10'; for (const sg of [-1, 1]){ c.save(); c.translate(hx, hy); c.rotate(Math.atan2(hy - pts[n - 2][1], hx - pts[n - 2][0]) + sg*(.35 + ch)); c.beginPath(); c.moveTo(6, -3); c.quadraticCurveTo(16, 0, 12, 6); c.lineTo(5, 3); c.closePath(); c.fill(); c.restore(); }
  c.restore(); }
// the egg glued to the leg: a white sausage with a wet shine
function egg(c, x, y, s, ang = 0, u = 1){ if (u <= 0) return; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s*backOut(clamp(u)), s*backOut(clamp(u)));
  const g = c.createRadialGradient(-6, -4, 1, 0, 0, 26); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.6, '#F1ECDC'); g.addColorStop(1, '#BDB396'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 26, 9, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-8, -4, 9, 2.2, 0, 0, TAU); c.fill(); c.restore(); }

// ===================================================================== THE FOREST FLOOR AT DUSK (side view, at the insects' height)
// o: gy ground line, sx/sy the low sun (top left by default), hole {x, y, r} burrow mouth in a bank of earth, dark 0..1 (night falls),
//    blurBack px (depth of field on the far layer), seed
function floorBg(c, t, o = {}){ const gy = o.gy ?? 1100, sx = o.sx ?? 160, sy = o.sy ?? gy - 160, dk = o.dark || 0, br = o.bright || 0, r = rng(o.seed || 31), gl = (o.glow ?? 1)*(1 - .6*dk)*(1 + .5*br);
  // sky: black at the top, dried blood, a dying orange glow on the horizon behind everything (backlight); bright: the sun still burning
  c.fillStyle = lg(c, 0, gy - 1500, 0, gy + 60, [[0, mix(mix('#07070A', '#100A0A', dk), '#8A2C12', br)], [.45, mix(mix('#2A1210', '#100A0A', dk), '#D8602A', br)], [.8, mix(mix('#7A2C14', '#2A1410', dk), '#F89A50', br)], [1, mix(mix('#E2843A', '#5A2A14', dk), '#FFC888', br)]]); c.fillRect(-3000, -3000, W + 6000, gy + 3200);
  { const g = c.createRadialGradient(sx, sy, 10, sx, sy, 1000*(1 + .5*br)); g.addColorStop(0, `rgba(255,${Math.round(214 - 40*br)},${Math.round(150 - 50*br)},${.95*gl})`); g.addColorStop(.18, `rgba(250,${Math.round(140 - 30*br)},${Math.round(70 - 20*br)},${.6*gl})`); g.addColorStop(.55, `rgba(140,40,20,${.25*gl})`); g.addColorStop(1, 'rgba(80,10,10,0)');
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-3000, -3000, W + 6000, gy + 3200); c.restore(); }
  // far layer: dead stems, thorny twigs and seed heads in black silhouette against the glow
  layer(c, g => { const rr = rng((o.seed || 31) + 1);
    for (let i = 0; i < 24; i++){ const x = -400 + rr()*(W + 800), h = 300 + rr()*1100, w = 6 + rr()*20, lean = (rr() - .5)*.5, top = [x + lean*h, gy - h];
      if (i >= 24 - 10*br) continue; g.fillStyle = `rgba(8,5,5,${(.75 + .25*rr())*(1 - .3*br)})`; g.beginPath(); g.moveTo(x - w, gy + 40); g.quadraticCurveTo(x + lean*h*.5, gy - h*.6, top[0], top[1]); g.quadraticCurveTo(x + lean*h*.5 + w*.6, gy - h*.55, x + w, gy + 40); g.closePath(); g.fill();
      if (rr() > .55){ g.save(); g.translate(top[0], top[1]); g.rotate(lean); for (let k = 0; k < 9; k++){ g.beginPath(); g.ellipse((rr() - .5)*16, k*9, 5, 9, (rr() - .5), 0, TAU); g.fill(); } g.restore(); }
      if (rr() > .5){ g.strokeStyle = 'rgba(8,5,5,.9)'; g.lineWidth = 3 + rr()*4; const by = gy - h*(.3 + rr()*.4), bx = x + lean*(gy - by); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (rr() > .5 ? 1 : -1)*(60 + rr()*120), by - 40 - rr()*120); g.stroke(); } }
    for (let i = 0; i < 7 - Math.round(5*br); i++){ const x = -300 + rr()*(W + 600), y = gy - 200 - rr()*700, R = 80 + rr()*150, a = rr()*TAU;
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(10,6,5,.85)'; g.beginPath(); g.ellipse(0, 0, R, R*.36, 0, 0, TAU); g.fill(); g.restore(); }
  }, {name: 'far', blur: o.blurBack ?? 12});
  // low mist on the ground, lit red by the glow
  fog(c, t, gy - 50, 150 + 150*br, {n: 9, col: mixRGB('170,80,50', '255,190,120', br), a: (.2 + .25*br)*(1 - .5*dk), seed: 5});
  // the ground: almost black, a thin rim of light along its top edge
  c.fillStyle = lg(c, 0, gy - 10, 0, gy + 700, [[0, mix(mix('#2E1A10', '#140C08', dk), '#B0602C', br)], [.12, mix(mix('#1A0F09', '#0C0806', dk), '#6A361A', br)], [1, mix('#030202', '#1A0E08', br)]]); c.fillRect(-3000, gy - 6, W + 6000, 3000);
  c.fillStyle = `rgba(255,140,70,${.35*gl})`; c.fillRect(-3000, gy - 6, W + 6000, 4);
  // earth bank with the burrow mouth
  if (o.hole){ const {x: hx, y: hy = gy, r: hr = 90} = o.hole, bank = g => { g.beginPath(); g.moveTo(hx - hr*3.2, gy + 4); g.bezierCurveTo(hx - hr*2.2, hy - hr*2.3, hx + hr*1.6, hy - hr*2.5, hx + hr*3.4, gy + 4); g.closePath(); };
    c.fillStyle = lg(c, hx, hy - hr*2.2, hx, hy + 30, [[0, mix('#3A2414', '#1A100A', dk)], [1, '#0E0806']]); bank(c); c.fill();
    c.save(); bank(c); c.clip();
    for (let i = 0; i < 120; i++){ const px = hx + (r() - .5)*hr*6.4, py = hy - r()*hr*2.4, R = 2 + r()*7; c.fillStyle = r() > .5 ? 'rgba(255,170,110,.08)' : 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill(); }
    c.strokeStyle = '#1A100A'; c.lineCap = 'round'; for (let i = 0; i < 7; i++){ const x0 = hx - hr*1.4 + r()*hr*2.8; c.lineWidth = 3 + r()*6; c.beginPath(); c.moveTo(x0, hy - hr*1.9);
      c.bezierCurveTo(x0 + (r() - .5)*80, hy - hr*1.2, x0 + (r() - .5)*120, hy - hr*.6, x0 + (r() - .5)*90, hy - hr*(.2 + r()*.5)); c.stroke(); }
    c.restore();
    c.strokeStyle = `rgba(255,130,60,${.4*gl})`; c.lineWidth = 4; c.beginPath(); c.moveTo(hx - hr*2.6, hy - hr*1.2); c.bezierCurveTo(hx - hr*1.6, hy - hr*2.3, hx + hr*1.2, hy - hr*2.4, hx + hr*2.6, hy - hr*1.0); c.stroke();
    const g = c.createRadialGradient(hx, hy - hr*.55, hr*.1, hx, hy - hr*.5, hr*1.25); g.addColorStop(0, '#000000'); g.addColorStop(.7, '#030201'); g.addColorStop(1, 'rgba(10,6,4,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(hx, hy - hr*.55, hr*1.25, hr*.95, 0, 0, TAU); c.fill();
    c.fillStyle = '#000'; c.beginPath(); c.ellipse(hx, hy - hr*.5, hr*.95, hr*.72, 0, 0, TAU); c.fill(); }
  // leaf litter: dark, rim-lit by the glow behind
  const rr = rng((o.seed || 31) + 7);
  for (let i = 0; i < 26; i++){ const f = rr(), y = gy + 8 + f*f*(o.litterDepth ?? 420), x = -300 + rr()*(W + 600), R = (36 + rr()*70)*(1 + f*.8), a = (rr() - .5)*.7;
    if (o.hole && Math.abs(x - o.hole.x) < (o.hole.r || 90)*1.2 && y < gy + 40) continue;
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = mix(mix('#4A2A14', '#2A1608', rr()), '#0A0604', .25 + .5*f + .3*dk);
    c.beginPath(); c.moveTo(-R, 0); c.quadraticCurveTo(-R*.2, -R*.5, R, -R*.08); c.quadraticCurveTo(R*.1, R*.32, -R, 0); c.fill();
    c.strokeStyle = `rgba(255,140,70,${.3*(1 - f)*gl})`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-R*.9, -2); c.quadraticCurveTo(-R*.2, -R*.48, R*.95, -R*.1); c.stroke(); c.restore(); }
  for (let i = 0; i < 40; i++){ const x = -200 + rr()*(W + 400), y = gy + rr()*300, R = 3 + rr()*8; c.fillStyle = rr() > .5 ? '#2A221C' : '#140E0A'; c.beginPath(); c.ellipse(x, y, R, R*.7, 0, 0, TAU); c.fill();
    c.fillStyle = `rgba(255,150,80,${.25*gl})`; c.beginPath(); c.ellipse(x, y - R*.5, R*.6, R*.2, 0, 0, TAU); c.fill(); }
}
// the near layer: big blurred leaves and stems that frame the shot (depth of field)
function nearFrame(c, t, o = {}){ const dk = o.dark || 0; layer(c, g => { const r = rng(o.seed || 41);
  const leaf = (x, y, R, a) => { g.save(); g.translate(x + Math.sin(t*.6 + x)*6, y); g.rotate(a); g.fillStyle = mix('#3A2814', '#0E0A08', .4 + .5*dk); g.beginPath(); g.moveTo(-R, 0); g.quadraticCurveTo(0, -R*.45, R, 0); g.quadraticCurveTo(0, R*.4, -R, 0); g.fill(); g.restore(); };
  (o.leaves || [[-60, 1780, 340, -.4], [1120, 1700, 300, .5], [-80, 220, 260, .7]]).forEach(([x, y, R, a]) => leaf(x, y, R, a));
  if (o.stems) for (let i = 0; i < o.stems; i++){ const x = r()*W; g.strokeStyle = 'rgba(14,10,6,.9)'; g.lineWidth = 30 + r()*40; g.beginPath(); g.moveTo(x, H + 100); g.quadraticCurveTo(x + 60, H*.5, x - 40, -100); g.stroke(); }
}, {name: 'near', blur: o.blur ?? 22}); }
// spores and dust drifting in the sunbeams
function spores(c, t, o = {}){ const r = rng(o.seed || 13), n = o.n || 40; c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const x = ((r()*W*1.4 - W*.2 + Math.sin(t*.4 + i)*40 + t*(6 + r()*10)) % (W*1.4) + W*1.4) % (W*1.4) - W*.2, y = ((r()*H + Math.sin(t*.3 + i*2)*30 - t*(4 + r()*8)) % H + H) % H, R = 1.5 + r()*4.5;
    c.fillStyle = `rgba(${o.col || '255,220,160'},${(.15 + .35*r())*(o.a ?? 1)})`; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); } c.restore(); }
// cast shadow of an insect on the ground (squashed dark blur)
function groundShadow(c, x, y, w, a = .45){ c.save(); c.translate(x, y); c.scale(1, .16); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(10,5,2,${a})`); g.addColorStop(1, 'rgba(10,5,2,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore(); }

// ===================================================================== THE BURROW, in cross-section
// o: sy surface line, mx mouth x, cx/cy chamber centre, seal 0..1 (pebbles fill the mouth), light 0..1 (light falling in from the mouth)
const burGeo = o => { const sy = o.sy ?? 520, mx = o.mx ?? 300, cx = o.cx ?? 620, cy = o.cy ?? 1180; return {sy, mx, cx, cy, P0: [mx, sy + 10], P1: [mx + 30, cy - 40], P2: [cx - 260, cy + 70], rx: 390, ry: 175, fy: cy + 128}; };
const burAt = (G, u) => { u = clamp(u); const {P0, P1, P2} = G, q = 1 - u; const x = q*q*P0[0] + 2*q*u*P1[0] + u*u*P2[0], y = q*q*P0[1] + 2*q*u*P1[1] + u*u*P2[1];
  const dx = 2*q*(P1[0] - P0[0]) + 2*u*(P2[0] - P1[0]), dy = 2*q*(P1[1] - P0[1]) + 2*u*(P2[1] - P1[1]); return [x, y, Math.atan2(dy, dx)]; };
function burrowBg(c, t, o = {}){ const G = burGeo(o), {sy, mx, cx, cy} = G, r = rng(o.seed || 51), lt = o.light ?? 1, se = o.seal || 0;
  // above ground: the same dying dusk, grass in silhouette
  c.fillStyle = lg(c, 0, sy - 1400, 0, sy, [[0, '#07070A'], [.6, '#2A1210'], [1, '#B4602C']]); c.fillRect(-3000, -3000, W + 6000, sy + 3000);
  { const g = c.createRadialGradient(mx - 200, sy - 80, 10, mx - 200, sy - 80, 800); g.addColorStop(0, 'rgba(255,190,120,.7)'); g.addColorStop(1, 'rgba(150,40,20,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-3000, -3000, W + 6000, sy + 3000); c.restore(); }
  c.fillStyle = '#080505'; for (let i = 0; i < 40; i++){ const x = -300 + r()*(W + 600), h = 30 + r()*160, w = 3 + r()*6; c.beginPath(); c.moveTo(x - w, sy + 4); c.quadraticCurveTo(x + (r() - .5)*30, sy - h*.6, x + (r() - .5)*50, sy - h); c.lineTo(x + w, sy + 4); c.fill(); }
  // the earth: dark, faint strata, a few stones and roots
  c.fillStyle = lg(c, 0, sy, 0, cy + 700, [[0, '#2E1C10'], [.35, '#1A100A'], [1, '#070403']]); c.fillRect(-3000, sy, W + 6000, 4000);
  for (let i = 0; i < 8; i++){ const y = sy + 90 + i*190 + r()*60; c.strokeStyle = `rgba(${r() > .5 ? '90,60,40' : '5,3,2'},.2)`; c.lineWidth = 18 + r()*36; c.beginPath(); c.moveTo(-200, y); c.bezierCurveTo(300, y - 40 + r()*80, 700, y + 40 - r()*80, W + 200, y + (r() - .5)*60); c.stroke(); }
  for (let i = 0; i < 70; i++){ const x = -200 + r()*(W + 400), y = sy + 30 + r()*(cy + 600 - sy), R = 4 + r()*16;
    c.fillStyle = lg(c, x - R, y - R, x + R, y + R, [[0, mix('#5A4A3A', '#3A2E22', r())], [1, '#0A0604']]); c.beginPath(); c.ellipse(x, y, R, R*(.6 + r()*.3), r()*3, 0, TAU); c.fill(); }
  c.strokeStyle = '#140C06'; c.lineCap = 'round'; for (let i = 0; i < 8; i++){ const x0 = r()*W; c.lineWidth = 4 + r()*9; c.beginPath(); c.moveTo(x0, sy);
    c.bezierCurveTo(x0 + (r() - .5)*300, sy + 200 + r()*200, x0 + (r() - .5)*400, sy + 500 + r()*300, x0 + (r() - .5)*500, sy + 700 + r()*500); c.stroke(); }
  // tunnel and chamber, black, with a faint lip of light on the upper edge
  const hole = g => { g.beginPath(); g.moveTo(G.P0[0], G.P0[1] - 30); g.quadraticCurveTo(G.P1[0], G.P1[1], G.P2[0], G.P2[1]); };
  c.save(); c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 40;
  c.strokeStyle = '#050302'; c.lineWidth = 136; hole(c); c.stroke(); c.fillStyle = '#050302'; c.beginPath(); c.ellipse(cx, cy, G.rx, G.ry, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#050302'; c.lineWidth = 136; hole(c); c.stroke(); c.restore();
  // crumbly walls: small stones sticking out of the tunnel edge
  { const rw = rng(53); for (let i = 0; i < 40; i++){ const u = rw(), [x, y, a] = burAt(G, u), side = rw() > .5 ? 1 : -1, nx = -Math.sin(a)*side, ny = Math.cos(a)*side, R = 5 + rw()*9;
      c.fillStyle = rw() > .5 ? '#2A1C12' : '#1A120C'; c.beginPath(); c.ellipse(x + nx*66, y + ny*66 - 30*(1 - u), R, R*.7, rw()*3, 0, TAU); c.fill(); } }
  // the light that falls in from the mouth, narrowing as the pebbles close it
  const L = lt*(1 - se); if (L > 0){ c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const g = c.createRadialGradient(mx, sy - 20, 10, mx, sy + 60, 520); g.addColorStop(0, `rgba(255,160,90,${.5*L})`); g.addColorStop(.35, `rgba(150,60,25,${.18*L})`); g.addColorStop(1, 'rgba(60,20,10,0)');
    c.strokeStyle = g; c.lineWidth = 110*(1 - .7*se); hole(c); c.stroke(); c.restore(); }
  // pebbles stacked into the mouth
  if (se > 0){ const n = 14, rs = rng(7); for (let i = 0; i < n; i++){ const u = clamp(se*n - i); if (u <= 0) break; const px = mx - 60 + (i % 4)*40 + rs()*10, py = sy + 30 - Math.floor(i/4)*30 - rs()*8;
      const y = lerp(sy - 300, py, easeIn(u)), R = 20 + rs()*10; c.fillStyle = lg(c, px - R, y - R, px + R, y + R, [[0, '#9A8A70'], [1, '#2A2018']]); c.beginPath(); c.ellipse(px, y, R, R*.75, rs()*3, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,170,110,.35)'; c.beginPath(); c.ellipse(px - R*.2, y - R*.45, R*.5, R*.18, 0, 0, TAU); c.fill(); } }
}
// a red heartbeat pulse at the edges of the frame
function pulse(c, t, a, rate = 1.4){ if (a <= 0) return; const b = Math.pow(Math.max(0, Math.sin(t*rate*TAU)), 6) + .6*Math.pow(Math.max(0, Math.sin(t*rate*TAU - .9)), 8);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(W/2, H/2, H*.25, W/2, H/2, H*.75); g.addColorStop(0, 'rgba(120,0,0,0)'); g.addColorStop(1, `rgba(120,0,0,${a*(.25 + .45*b)})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }

// ===================================================================== THE X-RAY: sickly green glow on black
const XG = {edge:'150,255,180', soft:'90,200,130', bg:'#030E09'};
function xrayBg(c){ c.fillStyle = lg(c, 0, -600, 0, H + 600, [[0, '#0A2A1C'], [1, '#020806']]); c.fillRect(-3000, -3000, W + 6000, H + 6000);
  c.save(); c.strokeStyle = 'rgba(150,255,180,.06)'; c.lineWidth = 2; for (let x = -1000; x < W + 1000; x += 60){ c.beginPath(); c.moveTo(x, -1500); c.lineTo(x, H + 1500); c.stroke(); }
  for (let y = -1500; y < H + 1500; y += 60){ c.beginPath(); c.moveTo(-1000, y); c.lineTo(W + 1000, y); c.stroke(); } c.restore(); }
const xglow = (c, path, w, a = 1, col = XG.edge, blur = 16) => { c.save(); c.shadowColor = `rgba(${col},.9)`; c.shadowBlur = blur; c.strokeStyle = `rgba(${col},${a})`; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; path(); c.stroke(); c.restore(); };
// the cockroach in X-ray, same frame as roach() (side view, facing right). o: a, brain 0..1, chest 0..1 (thorax nerve centre glows),
//   freeze 0..1 (front legs go icy), gut 0..1 (organs present; 0 = eaten), larva {x, y, s, fat, curl, rot} inside, germs 0..1, germDie 0..1
function roachX(c, x, y, s, o = {}){ const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= o.a ?? 1;
  const wP = () => { c.beginPath(); c.moveTo(118, -58); c.bezierCurveTo(30, -92, -170, -86, -300, -20); c.quadraticCurveTo(-314, -2, -294, 10); c.bezierCurveTo(-150, 14, -10, 14, 112, 8); };
  const uP = () => { c.beginPath(); c.moveTo(150, 10); c.bezierCurveTo(60, 56, -180, 56, -268, 20); };
  const pP = () => { c.beginPath(); c.moveTo(96, -56); c.bezierCurveTo(150, -80, 232, -70, 264, -26); c.quadraticCurveTo(278, -2, 258, 12); c.lineTo(108, 10); c.quadraticCurveTo(84, -20, 96, -56); };
  // body fill (faint)
  c.fillStyle = 'rgba(60,160,100,.12)'; wP(); c.fill(); pP(); c.fill(); c.beginPath(); c.ellipse(256, 28, 30, 42, .62, 0, TAU); c.fill();
  xglow(c, wP, 5, .8); xglow(c, uP, 4, .6); xglow(c, pP, 5, .85); xglow(c, () => { c.beginPath(); c.ellipse(256, 28, 30, 42, .62, 0, TAU); }, 4, .8);
  // legs as glowing bones
  const legs = [[214, 30, [272, 6], [316, 56], [362, 70]], [104, 34, [50, 0], [-26, 58], [-86, 70]], [-6, 34, [-90, -8], [-186, 58], [-268, 70]]];
  legs.forEach(([hx, hy, k, a, f], i) => { const fr = i === 0 ? (o.freeze || 0) : 0, col = fr ? mixRGB(XG.edge, '200,240,255', fr) : XG.edge;
    xglow(c, () => { c.beginPath(); c.moveTo(hx, hy); c.lineTo(k[0], k[1]); c.lineTo(a[0], a[1]); c.lineTo(f[0], f[1]); }, 6 + 3*fr, .55 + .4*fr, col, 12 + 20*fr); });
  // gut: crop and intestine (orange), fades as it is eaten
  const gu = o.gut ?? 1; if (gu > 0){ c.save(); c.globalAlpha *= gu; c.fillStyle = 'rgba(255,170,90,.28)'; c.beginPath(); c.ellipse(40, -6, 110, 30, -.05, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-140, 0, 100, 24, .05, 0, TAU); c.fill();
    xglow(c, () => { c.beginPath(); c.moveTo(250, 30); c.bezierCurveTo(200, 0, 140, -10, 40, -6); c.bezierCurveTo(-60, -2, -100, 10, -160, 0); c.bezierCurveTo(-210, -8, -240, 10, -266, 14); }, 7, .7, '255,180,100', 14); c.restore(); }
  // nerve cord with ganglia: brain (head), subesophageal, 3 thoracic, 6 abdominal
  xglow(c, () => { c.beginPath(); c.moveTo(250, 12); c.lineTo(236, 42); c.bezierCurveTo(200, 46, 120, 40, 40, 36); c.bezierCurveTo(-60, 34, -160, 30, -230, 22); }, 4, .7, '200,255,220', 10);
  const gang = [[166, 40, 12, 'ch'], [104, 40, 12, 'ch'], [40, 38, 11, 'ch'], [-30, 34, 8], [-80, 33, 8], [-130, 31, 8], [-170, 29, 7], [-205, 26, 7], [-232, 22, 7]];
  gang.forEach(([gx, gy, R, k]) => { const hot = k === 'ch' ? (o.chest || 0) : 0; c.save(); c.shadowColor = hot ? 'rgba(255,90,60,.95)' : `rgba(${XG.edge},.8)`; c.shadowBlur = 12 + 30*hot;
    c.fillStyle = hot ? `rgba(255,${Math.round(200 - 140*hot)},${Math.round(160 - 120*hot)},.95)` : 'rgba(200,255,220,.8)'; c.beginPath(); c.arc(gx, gy, R*(1 + .5*hot), 0, TAU); c.fill(); c.restore(); });
  // the brain (supra- and sub-esophageal ganglia), turns red when stung
  const br = o.brain || 0;
  c.save(); c.translate(250, 18); c.rotate(.62); c.shadowColor = br ? 'rgba(255,60,40,.95)' : 'rgba(255,170,190,.8)'; c.shadowBlur = 18 + 40*br;
  c.fillStyle = br ? `rgba(255,${Math.round(150 - 110*br)},${Math.round(160 - 120*br)},.95)` : 'rgba(255,175,195,.85)';
  c.beginPath(); c.ellipse(-8, -14, 17, 11, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(8, -14, 17, 11, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 14, 12, 9, 0, 0, TAU); c.fill(); c.restore();
  // the larva inside
  if (o.larva){ const L = o.larva; c.save(); c.globalAlpha *= L.a ?? 1; c.shadowColor = 'rgba(255,255,240,.8)'; c.shadowBlur = 20; larva(c, L.x, L.y, L.s, {t, fat: L.fat, curl: L.curl, rot: L.rot, chew: L.chew}); c.restore(); }
  // germs (rods), they blink out when the larva sprays its antimicrobials
  if (o.germs){ const r = rng(17); for (let i = 0; i < 26; i++){ const gx = -260 + r()*420, gy = -40 + r()*70, a = r()*TAU, die = clamp((o.germDie || 0)*1.6 - r()*.6);
      if (die >= 1) continue; c.save(); c.translate(gx + Math.sin(t*2 + i)*4, gy + Math.cos(t*1.7 + i)*3); c.rotate(a + t*.5); c.globalAlpha *= o.germs*(1 - die); c.shadowColor = 'rgba(120,255,60,.9)'; c.shadowBlur = 10;
      c.fillStyle = die > 0 ? 'rgba(255,255,255,.9)' : 'rgba(150,255,80,.9)'; capsule(c, [-9, 0], [9, 0], 4.5*(1 + die), 4.5*(1 + die)); c.fill(); c.restore(); } }
  c.restore(); }

// ===================================================================== SCENES (voice.mp3 times, 49.50 s + 0.40 loop)
const RZ = {zombie: 1, stumps: 1, antA: .35};
// the pair: the zombie roach facing left follows the wasp, who walks backwards holding its antenna stump in her jaws
function pairAt(t, o){ const rx = o.rx0 - o.v*t, ry = o.gy - 70*o.sr, ro = {...RZ, t, dir: -1, walk: o.walk ?? 1.1};
  const [sx, sy] = roachStump(rx, ry, o.sr, ro), wx = sx - 140*o.sw, wy = o.gy - 78*o.sw; return {rx, ry, ro, sx, sy, wx, wy}; }
function drawPair(c, t, o){ const P = pairAt(t, o);
  groundShadow(c, P.rx - 40*o.sr, o.gy + 4, 380*o.sr, .5); groundShadow(c, P.wx, o.gy + 4, 200*o.sw, .45);
  roach(c, P.rx, P.ry, o.sr, P.ro);
  wasp(c, P.wx, P.wy, o.sw, {t, walk: o.walk ?? 1.1, back: true, bite: .25, nod: -.05});
  // the stump sits in her jaws
  c.save(); c.strokeStyle = '#4A1E0A'; c.lineWidth = 6*o.sr; c.lineCap = 'round'; c.beginPath(); c.moveTo(P.sx, P.sy); c.lineTo(P.wx + 138*o.sw, P.wy + 24*o.sw); c.stroke(); c.restore();
  return P; }
// dirt crumbs falling from the rim of the burrow into the dark
function crumbs(c, x, y, t, t0, n = 14, seed = 4, spread = 60, big = 1, land = y + 420){ const r = rng(seed), fall = Math.sqrt((land - y)/900);
  for (let i = 0; i < n; i++){ const d = t - t0 - r()*.25; if (d < 0) continue; const fy = y + 900*d*d + r()*10, fx = x + (r() - .5)*spread + d*30*(r() - .5), R = (2 + r()*6)*big;
    if (fy > land + 10 || d > 1.5) continue; c.fillStyle = `rgb(${r() > .5 ? '90,62,40' : '40,26,16'})`; c.beginPath(); c.ellipse(fx, fy, R, R*.8, r()*3, 0, TAU); c.fill(); }
  const pu = (t - t0 - fall)/.8; if (pu > 0 && pu < 1){ c.save(); c.globalAlpha = .35*(1 - pu); c.fillStyle = 'rgb(150,100,70)'; for (let k = 0; k < 6; k++){ c.beginPath(); c.arc(x + (k - 2.5)*16*(1 + pu*1.5), land - 10 - 30*pu, 14 + 34*pu, 0, TAU); c.fill(); } c.restore(); } }
// the sealed chamber: near black, a dim cold light from above, dust hanging in the air
function darkBg(c, t, gy){ c.fillStyle = lg(c, 0, -600, 0, H + 600, [[0, '#0C0A0A'], [.6, '#120C08'], [1, '#050303']]); c.fillRect(-3000, -3000, W + 6000, H + 6000);
  const g = c.createRadialGradient(560, gy - 420, 20, 560, gy - 300, 900); g.addColorStop(0, 'rgba(150,140,120,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-3000, -3000, W + 6000, H + 6000);
  const r = rng(61); for (let i = 0; i < 60; i++){ const x = -300 + r()*(W + 600), y = gy - 900 + r()*1400, R = 6 + r()*26; c.fillStyle = lg(c, x - R, y - R, x + R, y + R, [[0, 'rgba(70,58,46,.5)'], [1, 'rgba(10,6,4,.6)']]); c.beginPath(); c.ellipse(x, y, R, R*.75, r()*3, 0, TAU); c.fill(); }
  c.fillStyle = lg(c, 0, gy - 10, 0, gy + 500, [[0, '#2A1C12'], [1, '#050302']]); c.fillRect(-3000, gy - 4, W + 6000, 3000); }
// a gold ring that pulses out from a point (anatomical zoom target)
const mark = (c, x, y, t, t0, R = 120) => { ringAt(c, x, y, t, t0, R, '255,205,90', .55); };
// the warm-dark grade of the forest floor: a pool of sun, cold teal shadows
const dusk = (c, x, y, R, a = 1, o = {}) => { if (a <= 0) return; c.save(); c.globalAlpha = clamp(a); lowKey(c, x, y, R, {c1: o.c1 || 'rgb(200,150,110)', c2: o.c2 || 'rgb(30,22,24)'}); c.restore(); };
const per = (v, m) => ((v % m) + m) % m;
function pool2(c, x, y, rx, ry, a, col = '255,220,150'){ if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(1, ry/rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${col},${.35*a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }

// 0–3.01 "This zombie cockroach is walking into its own grave." Frame 0: close on the two faces, backlit by the dying glow; a clump of dirt
// drops past them. Crash zoom into the roach's dead eye on "zombie", a fast pull back that reveals the burrow, and a dive into its black mouth on "grave".
const HK = {gy: 1180, rx0: 800, v: 40, sr: 1.05, sw: .92, hole: {x: 40, r: 100}};
S.wHook = (c, t) => {
  c.save(); const P = pairAt(t, HK), P0 = pairAt(0, HK), eye = [P.rx - 262*HK.sr, P.ry + 10*HK.sr], sh = bump(t, .26, .3);
  cam(c, t, [[0, P0.sx - 40, HK.gy - 290, 1.6], [.26, P0.sx - 20, HK.gy - 270, 1.7, 'o'], [.62, eye[0] + 20, eye[1], 3.0, 'b'], [1.2, eye[0] + 10, eye[1] + 4, 3.15, 'l'], [1.75, 470, HK.gy - 260, 1.08, 'o'], [2.3, 430, HK.gy - 240, 1.12, 'l'], [2.7, HK.hole.x + 30, HK.gy - 60, 2.4, 'b'], [3.01, HK.hole.x + 20, HK.gy - 52, 4.2, 'i']], Math.sin(t*37)*.014*sh);
  const br = 1 - seg(t, 1.2, 2.7);
  floorBg(c, t, {gy: HK.gy, sx: 470, sy: HK.gy - 150, hole: HK.hole, seed: 31, glow: 1.15, bright: br});
  crumbs(c, 330, HK.gy - 560, t, -.3, 22, 4, 90, 2, HK.gy + 10);
  drawPair(c, t, HK);
  dashRing(c, eye[0], eye[1], 34, 30, .9*seg(t, .5, .65)*(1 - seg(t, 1.3, 1.45)), '255,90,60', 4, t);
  crumbs(c, HK.hole.x + 20, HK.gy - 230, t, 2.3, 24, 8, 110, 1.4, HK.gy - 40);
  nearFrame(c, t, {leaves: [[-40, 1640, 360, -.35], [1130, 1600, 320, .5]], dark: .6});
  spores(c, t, {n: 30, col: '255,190,140'});
  c.restore();
  dusk(c, 520, 930, 1250, .55*(1 - .75*br), {c2: br > .5 ? 'rgb(70,24,12)' : 'rgb(18,30,32)'});
  shade(c, .6*seg(t, 2.6, 3.01), '0,0,0');
  speed(c, 540, 960, .55*bump(t, .3, .32) + .45*bump(t, 2.32, .3));
  flash(c, t, .3, .2, .16, '255,120,90');
  pulse(c, t, .4*seg(t, .9, 1.3));
  END(c, t, {n: 8, col: '255,200,150'});
};
// 3.01–4.40 "and it can't stop." Medium close: its legs step on their own while the jaws drag it; crash zoom into the dull eye on "stop".
const ST = {gy: 1240, rx0: 880, v: 40, sr: 1.55, sw: 1.3};
S.wStop = (c, t) => {
  c.save(); const P = pairAt(t - 3.01, ST), eye = [P.rx - 262*ST.sr, P.ry + 10*ST.sr];
  cam(c, t, [[3.01, 640, 1080, 1.0], [3.6, 600, 1090, 1.06, 'l'], [3.86, eye[0] + 30, eye[1], 2.1, 'b'], [4.4, eye[0] + 24, eye[1], 2.25, 'l']], Math.sin(t*41)*.01*bump(t, 3.7, .3));
  floorBg(c, t, {gy: ST.gy, sx: 260, sy: ST.gy - 160, seed: 33, blurBack: 18, dark: .3});
  drawPair(c, t - 3.01, {...ST, walk: 1.3});
  nearFrame(c, t, {leaves: [[1150, 1700, 380, .4]], dark: .6});
  spores(c, t, {n: 20, col: '255,190,140'});
  c.restore();
  dusk(c, 420, 900, 1200, .7);
  pulse(c, t, .55);
  END(c, t, {n: 6, col: '255,200,150'});
};
// 4.40–6.78 "A wasp half its size stung it twice," Flashback (antennae whole): she drops onto its back, "½" appears, she grips the shield
// behind its head and swings her abdomen under it; crash zoom to the sting on "stung", a red flash on "twice".
const AT = {gy: 1250, rx: 700, sr: 1.15, sw: .95};
S.wAttack = (c, t) => {
  c.save(); const ry = AT.gy - 70*AT.sr, land = seg(t, 4.4, 4.95), cu = seg(t, 5.45, 5.75);
  const wx = lerp(1300, AT.rx - 150*AT.sr, easeOut(land)), wy = lerp(520, ry - 128*AT.sr, easeOut(land)) - 60*Math.sin(clamp(land)*Math.PI);
  const sx = AT.rx - 200*AT.sr, sy = ry + 40*AT.sr;
  cam(c, t, [[4.4, 640, 1060, 1.05], [5.0, 600, 1080, 1.15, 'o'], [5.6, 590, 1080, 1.2, 'l'], [5.85, sx + 10, sy - 40, 2.3, 'b'], [6.15, sx + 10, sy - 40, 2.35, 'l'], [6.3, sx + 10, sy - 40, 2.7, 'b'], [6.78, sx + 6, sy - 40, 2.8, 'l']], Math.sin(t*41)*.014*(bump(t, 5.7, .3) + bump(t, 6.18, .3)));
  floorBg(c, t, {gy: AT.gy, sx: 300, sy: AT.gy - 170, seed: 35, dark: .15});
  groundShadow(c, AT.rx, AT.gy + 4, 440, .55); groundShadow(c, wx, AT.gy + 4, 170, .3*(1 - land));
  roach(c, AT.rx, ry, AT.sr, {t, dir: -1, walk: .35*(1 - cu), antA: 1 + 2.5*cu, tilt: .05*cu});
  wasp(c, wx, wy, AT.sw, {t, dir: -1, buzz: 1 - seg(t, 4.85, 5.0), curl: cu, bite: .5 + .5*cu, stingGlow: bump(t, 5.68, .4) + bump(t, 6.18, .4), rot: -.1*cu});
  num(c, '½', wx + 20, wy - 170, 170, 'gold', tin(t, 4.95, .3)*(1 - tin(t, 5.55, .2)));
  nearFrame(c, t, {leaves: [[-60, 1700, 340, -.4], [1140, 300, 280, .6]], dark: .6});
  spores(c, t, {n: 26, col: '255,190,140'});
  c.restore();
  dusk(c, 520, 900, 1300, .6);
  flash(c, t, 5.68, .3, .2, '255,200,180'); flash(c, t, 6.18, .55, .3, '255,40,30');
  END(c, t, {n: 8, col: '255,200,150'});
};
// 6.78–8.11 "once to freeze its legs," An X-ray lens over its chest: the nerve centre glows red, then the lens slides down to the front legs
// as they go icy and stiff (crash zoom on "legs").
S.wFreeze = (c, t) => {
  c.save(); const ry = AT.gy - 70*AT.sr, ch = [AT.rx - 120*AT.sr, ry + 36*AT.sr], lg0 = [AT.rx - 300*AT.sr, ry + 70*AT.sr], m = seg(t, 7.2, 7.6), L = [lerp(ch[0], lg0[0], m), lerp(ch[1], lg0[1], m)];
  cam(c, t, [[6.78, AT.rx - 200*AT.sr, ry, 2.2], [7.1, ch[0], ch[1], 1.75, 'o'], [7.55, lg0[0] + 10, lg0[1], 1.8, 'o'], [7.75, lg0[0] + 10, lg0[1], 2.4, 'b'], [8.11, lg0[0] + 10, lg0[1], 2.5, 'l']]);
  floorBg(c, t, {gy: AT.gy, sx: 300, sy: AT.gy - 170, seed: 35, dark: .15});
  roach(c, AT.rx, ry, AT.sr, {t, dir: -1, antA: 3});
  wasp(c, AT.rx - 150*AT.sr, ry - 128*AT.sr, AT.sw, {t, dir: -1, curl: 1, bite: 1, rot: -.1, stingGlow: .5});
  const R = 210*easeOut(tin(t, 6.82, .3));
  lensM(c, L[0], L[1], R, g => { g.save(); g.translate(AT.rx, ry); g.scale(-1, 1); roachX(g, 0, 0, AT.sr, {t, chest: tin(t, 6.9, .2), freeze: seg(t, 7.22, 7.7)}); g.restore(); },
    {bg: XG.bg, rim: 'rgba(150,255,180,.95)', glow: 'rgba(120,255,170,.9)', inner: 'rgba(210,255,225,.95)', gridCol: 'rgba(150,255,180,.07)'});
  c.restore();
  dusk(c, 540, 960, 1200, .5);
  flash(c, t, 7.22, .3, .25, '200,240,255');
  END(c, t, {n: 6, col: '200,255,220'});
};
// 8.11–9.70 "once right in its brain." Full X-ray of the head: the stinger slides in through the neck, feels its way, and hits the brain.
S.wBrain = (c, t) => {
  c.save(); const X0 = 760, Y0 = 1000, s = 2.3;
  const B = [X0 - 250*s, Y0 + 22*s];
  cam(c, t, [[8.11, X0 - 330, Y0 + 40, 1.0], [8.9, X0 - 360, Y0 + 50, 1.12, 'l'], [9.16, B[0] + 10, B[1], 2.4, 'b'], [9.7, B[0] + 10, B[1], 2.55, 'l']]);
  xrayBg(c);
  c.save(); c.translate(X0, Y0); c.scale(-1, 1); roachX(c, 0, 0, s, {t, brain: tin(t, 9.1, .15), chest: .6}); c.restore();
  // the stinger: comes up from below the neck, probes, then plunges in
  const pr = seg(t, 8.2, 9.05), pl = seg(t, 9.0, 9.14), wig = Math.sin(t*22)*10*(1 - pl)*pr;
  const tip = [lerp(X0 - 330*s, B[0] + 6 + wig, pr*.75 + pl*.25), lerp(Y0 + 160*s, B[1] + 18, pr*.75 + pl*.25)];
  // the wasp's abdomen (red glow) coming up from below, its stinger probing
  const gx = 120 + 40*pr, gyy = 1560 - 60*pr; c.save(); c.translate(gx, gyy); c.rotate(-.9); c.fillStyle = 'rgba(255,60,40,.12)'; c.beginPath(); c.ellipse(0, 0, 190, 80, 0, 0, TAU); c.fill();
  xglow(c, () => { c.beginPath(); c.ellipse(0, 0, 190, 80, 0, 0, TAU); }, 5, .85, '255,90,70', 20); for (let k = 1; k < 5; k++) xglow(c, () => { c.beginPath(); c.ellipse(-150 + k*60, 0, 12, 70 - Math.abs(k - 2.5)*10, 0, -1.3, 1.3); }, 3, .5, '255,90,70', 10); c.restore();
  const base = [gx + Math.cos(-.9)*190, gyy + Math.sin(-.9)*190];
  xglow(c, () => { c.beginPath(); c.moveTo(base[0], base[1]); c.quadraticCurveTo(lerp(base[0], tip[0], .5) - 60, lerp(base[1], tip[1], .5) + 40, tip[0], tip[1]); }, 7, .95, '255,90,70', 22);
  c.save(); c.shadowColor = 'rgba(255,80,60,.9)'; c.shadowBlur = 30; c.fillStyle = 'rgba(255,120,90,.9)'; c.beginPath(); c.arc(tip[0], tip[1], 7, 0, TAU); c.fill(); c.restore();
  // venom cloud
  const vn = seg(t, 9.12, 9.6); if (vn > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(B[0], B[1], 2, B[0], B[1], 170*vn); g.addColorStop(0, `rgba(255,70,50,${.6*vn})`); g.addColorStop(1, 'rgba(255,70,50,0)'); c.fillStyle = g; c.fillRect(B[0] - 200, B[1] - 200, 400, 400); c.restore(); }
  c.restore();
  flash(c, t, 9.12, .5, .3, '255,40,30');
  shade(c, .18*tin(t, 9.12, .1)*(.5 + .5*Math.sin(t*18)), '150,0,0');
  END(c, t, {n: 6, col: '200,255,220'});
};
// 9.70–12.36 "Then she bit off its antennae, drank the blood," Macro, face to face: her jaws snap the antennae, the pieces fall,
// pale blood beads on the stumps and she drinks; crash zoom into the drop on "blood".
const BT = {gy: 1500, rx: 60, sr: 2.0, sw: 1.75};
S.wBite = (c, t) => {
  c.save(); const ry = BT.gy - 70*BT.sr, cut = t >= 10.3 ? 1 : 0, ro = {t, dir: 1, stumps: cut, drip: cut*(.6 + .4*seg(t, 10.4, 11.2))*(1 - .5*seg(t, 11.5, 12.2)), zombie: 1, antA: .25};
  const [sx, sy] = roachStump(BT.rx, ry, BT.sr, {...ro, stumps: 1}), wx = sx + 132*BT.sw, wy = BT.gy - 78*BT.sw;
  cam(c, t, [[9.7, 700, 1320, 1.25], [10.2, 720, 1300, 1.4, 'o'], [10.36, sx + 30, sy, 2.0, 'b'], [11.5, sx + 40, sy + 10, 2.1, 'l'], [11.94, sx, sy + 20, 3.6, 'b'], [12.36, sx, sy + 22, 3.8, 'l']], Math.sin(t*41)*.01*bump(t, 10.3, .3));
  floorBg(c, t, {gy: BT.gy, sx: 840, sy: 760, seed: 37, blurBack: 22, dark: .35});
  groundShadow(c, BT.rx + 200, BT.gy + 4, 800, .5);
  roach(c, BT.rx, ry, BT.sr, ro);
  // the bitten-off antenna pieces falling away
  if (cut){ const d = t - 10.3; for (const [k, ph] of [[0, 0], [1, .7]]){ c.save(); c.translate(sx + 30 + 60*k, sy + 600*d*d + 30*d); c.rotate(-.2 + d*(1.4 + k)); c.strokeStyle = k ? '#2A1208' : '#4A1E0A'; c.lineWidth = 9 - k*2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0); for (let i = 1; i <= 20; i++) c.lineTo(i*24, Math.sin(i*.4 + ph)*20 - i*i*.4); c.stroke(); c.restore(); } }
  wasp(c, wx, wy, BT.sw, {t, dir: -1, bite: t < 10.24 ? .3 + .7*seg(t, 9.8, 10.15) : .15*(1 - seg(t, 10.3, 10.5)) + .25*bump(t, 11.4, .5), nod: .12*seg(t, 11.3, 11.6)});
  nearFrame(c, t, {leaves: [[1130, 1900, 360, .4], [-40, 300, 300, .7]], dark: .4});
  spores(c, t, {n: 22});
  c.restore();
  dusk(c, 840, 800, 1400, .6);
  flash(c, t, 10.3, .35, .2);
  END(c, t, {n: 6, col: '255,220,160'});
};
// 12.36–15.27 "and now she walks it by the stump, like a dog." Low tracking shot: the two cross the litter; zoom onto the leash on "stump";
// on "dog" the camera pulls back and the black mouth of the burrow waits on the left.
const LS = {gy: 1220, rx0: 960, v: 62, sr: .85, sw: .75, hole: {x: 90, r: 90}};
S.wLeash = (c, t) => {
  c.save(); const tt = t - 12.36, P = pairAt(tt, LS), P1 = pairAt(13.9 - 12.36, LS);
  cam(c, t, [[12.36, pairAt(0, LS).rx - 220, LS.gy - 170, 1.15], [13.45, pairAt(1.09, LS).rx - 230, LS.gy - 170, 1.2, 'l'], [13.75, P1.sx, P1.sy, 2.5, 'b'], [14.4, P1.sx - 20, P1.sy, 2.6, 'l'], [14.84, 470, LS.gy - 280, 1.0, 'o'], [15.27, 450, LS.gy - 280, .98, 'l']]);
  floorBg(c, t, {gy: LS.gy, sx: 260, sy: LS.gy - 150, hole: LS.hole, seed: 39, dark: .25});
  drawPair(c, tt, LS);
  nearFrame(c, t, {leaves: [[-80, 1620, 380, -.3], [1160, 1700, 360, .45], [1100, 260, 300, .8]], dark: .6});
  spores(c, t, {n: 30, col: '255,190,140'});
  c.restore();
  dusk(c, 420, 900, 1300, .6);
  END(c, t, {n: 8, col: '255,200,150'});
};
// 15.27–18.36 "Some roaches know how to escape her. This one didn't." Mauricio; behind him a roach kicks the wasp away,
// then on "didn't" it turns into the zombie roach being led off.
S.wEscape = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[15.27, 560, 900, 1.0], [18.36, 560, 880, 1.06, 'l']]);
  floorBg(c, t, {gy: 1060, sx: 640, sy: 900, seed: 41, blurBack: 16, dark: .3});
  const fight = 1 - seg(t, 17.45, 17.75), ph = Math.sin(t*6.5);
  layer(c, g => { if (fight > 0){ g.globalAlpha = fight; roach(g, 640, 1060 - 70*1.0, 1.0, {t, dir: -1, stilt: 1, kick: Math.max(0, ph)}); wasp(g, 1020 + 60*Math.max(0, ph), 860 - 80*Math.max(0, ph), .85, {t, dir: -1, buzz: 1, rot: Math.max(0, ph)*.8}); }
    if (fight < 1){ g.globalAlpha = 1 - fight; drawPair(g, t - 15.27, {gy: 1060, rx0: 880, v: 40, sr: 1.0, sw: .85}); } }, {name: 'esc', blur: 3});
  c.restore();
  dusk(c, 640, 860, 1300, .55);
  shade(c, .18, '10,8,6');
  shade(c, .3*seg(t, 17.6, 17.8), '90,0,0');
  mauIn(c, 300, 1600, 1.15, MP(mp, t));
  END(c, t, {n: 8, col: '255,200,150'});
};
// 18.36–21.28 "She leads it into a hole, lays one egg on its leg," The burrow in cross-section: the pair goes down the tunnel into the chamber;
// crash zoom onto the roach's middle leg, where she curls her abdomen and a white egg appears on "egg".
const BU = {sy: 470, mx: 250, cx: 660, cy: 1250}, BG = burGeo(BU), BRS = .6, BWS = .34;
const BPATH = (() => { const pts = []; for (let i = 0; i <= 40; i++){ const [x, y] = burAt(BG, i/40); pts.push([x, y + 58*Math.cos(Math.atan2(1, 1))]); } for (let i = 1; i <= 12; i++) pts.push([lerp(BG.P2[0], BG.cx + 330, i/12), BG.fy]);
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return {pts, d, L: d[d.length - 1]}; })();
const bAt = dist => { const {pts, d} = BPATH; dist = clamp(dist, 0, BPATH.L); let i = 1; while (i < d.length - 1 && d[i] < dist) i++; const u = (dist - d[i - 1])/((d[i] - d[i - 1]) || 1), a = pts[i - 1], b = pts[i];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
const onPath = (c, d, fn) => { const [x, y, a] = bAt(d); c.save(); c.translate(x, y); c.rotate(clamp(a, -1.2, 1.2)); fn(); c.restore(); };
S.wHole = (c, t) => {
  c.save(); const dw = lerp(BPATH.L*.18, BPATH.L - 60, seg(t, 18.36, 19.55)), dr = dw - 250;
  const [rx, ryF] = bAt(dr), legX = rx + 104*BRS, legY = BG.fy - 70*BRS + 44*BRS, lay = seg(t, 19.55, 19.85);
  cam(c, t, [[18.36, 420, 900, 1.2], [19.2, 600, 1150, 1.3, 'o'], [19.6, legX, legY - 20, 1.6, 'o'], [19.95, legX, legY, 3.0, 'b'], [21.28, legX - 4, legY, 3.25, 'l']]);
  burrowBg(c, t, {...BU, light: .9});
  onPath(c, dr, () => roach(c, 0, -70*BRS, BRS, {...RZ, t, dir: 1, walk: t < 19.55 ? 1 : 0}));
  if (lay <= 0) onPath(c, dw, () => wasp(c, 0, -78*BWS, BWS, {t, dir: -1, back: true, walk: 1, bite: .3}));
  else { const wx = lerp(bAt(dw)[0], legX + 70, lay), wy = BG.fy - 78*BWS; wasp(c, wx, wy, BWS*1.05, {t, dir: -1, walk: lay < 1 ? 1 : 0, curl: seg(t, 19.8, 20.15)*(1 - seg(t, 20.9, 21.2)), stingGlow: .3*bump(t, 20.2, .4)}); }
  egg(c, legX + 4, legY + 8, .32, .35, tin(t, 20.3, .3));
  mark(c, legX + 4, legY + 8, t, 20.8, 26);
  c.restore();
  shade(c, .12, '0,0,0');
  END(c, t, {n: 4, col: '255,200,150'});
};
// 21.28–23.39 "and seals it inside. Alive." At the mouth: the wasp drops pebbles in, the last light down the tunnel narrows to nothing;
// on "Alive" the camera falls into the dark chamber: its eye still glints, a stump twitches. Heartbeat.
S.wSeal = (c, t) => {
  c.save(); const se = seg(t, 21.4, 22.45), rx = BG.cx + 60, ry = BG.fy - 70*BRS, eye = [rx + 262*BRS, ry + 10*BRS];
  cam(c, t, [[21.28, BU.mx + 60, BU.sy + 40, 1.7], [22.4, BU.mx + 50, BU.sy + 60, 1.85, 'l'], [22.62, 520, 900, 1.0, 'o'], [22.86, eye[0] - 6, eye[1], 3.3, 'b'], [23.39, eye[0] - 6, eye[1], 3.6, 'l']]);
  burrowBg(c, t, {...BU, seal: se, light: 1});
  roach(c, rx, ry, BRS, {...RZ, t, dir: 1, eyeGlint: .9*tin(t, 22.8, .2), antA: .3 + 2*bump(t, 22.95, .5)});
  const push = Math.sin(t*9)*(1 - se); wasp(c, BU.mx + 120 + 14*push, BU.sy - 78*.36, .36, {t, dir: -1, walk: .8*(1 - se), bite: .6, nod: .1*push});
  c.restore();
  shade(c, .45*seg(t, 22.5, 22.8), '0,0,0');
  pulse(c, t, .6*seg(t, 22.6, 22.9));
  END(c, t, {n: 3, col: '255,200,150'});
};
// 23.39–27.04 "Three days later, the egg hatches. The baby drinks its blood," "3", then a macro of the leg in the dark:
// the egg splits on "hatches", a white grub latches onto the joint and swells as it drinks.
S.wHatch = (c, t) => {
  c.save(); const s = 2.4, rx = 820, gy = 1500, ry = gy - 70*s, lx = rx - 104*s, ly = ry + 44*s;
  cam(c, t, [[23.39, 560, 1080, 1.0], [24.4, 540, 1100, 1.06, 'l'], [24.86, lx - 20, ly - 30, 2.2, 'b'], [26.4, lx - 10, ly - 30, 2.3, 'l'], [27.04, lx - 10, ly - 40, 2.5, 'l']]);
  darkBg(c, t, gy);
  groundShadow(c, rx, gy + 4, 800, .6);
  roach(c, rx, ry, s, {...RZ, t, dir: -1});
  const h = tin(t, 24.72, .35), ex = lx + 10, ey = ly - 4;
  if (h < 1){ c.save(); c.translate(ex, ey); c.rotate(.5); egg(c, -h*12, 0, 1.4, 0, 1); if (h > 0){ c.strokeStyle = 'rgba(60,40,20,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, -10); c.lineTo(0, 0); c.lineTo(-6, 10); c.stroke(); } c.restore(); }
  if (h > 0) larva(c, ex + 10, ey + 26, .55*h + .25*seg(t, 25.8, 26.9), {t, fat: seg(t, 25.94, 26.9), chew: 1, rot: 2.6, curl: .7});
  num(c, '3', 540, 520, 300, 'gold', tin(t, 23.42, .3)*(1 - tin(t, 24.6, .2)));
  c.restore();
  shade(c, .25, '0,0,0');
  pulse(c, t, .35*seg(t, 26, 26.4));
  END(c, t, {n: 3, col: '255,210,160'});
};
// 27.04–28.41 "then chews its way in." X-ray: the grub tunnels from the leg into the belly; crash zoom on "chews".
S.wChew = (c, t) => {
  c.save(); const X0 = 600, Y0 = 1060, s = 1.45, u = seg(t, 27.1, 28.3);
  cam(c, t, [[27.04, 560, 1060, 1.05], [27.18, 560, 1060, 1.1, 'l'], [27.5, X0 - 20, Y0 + 40, 1.9, 'b'], [28.41, X0 - 20, Y0 + 30, 2.0, 'l']]);
  xrayBg(c);
  c.save(); c.translate(X0, Y0); c.scale(-1, 1); roachX(c, 0, 0, s, {t, larva: {x: lerp(104, -60, u), y: lerp(78, 10, u), s: .55, fat: .4, curl: .7, rot: lerp(2.6, 1.4, u), chew: 1}, gut: 1}); c.restore();
  c.restore();
  END(c, t, {n: 4, col: '200,255,220'});
};
// 28.41–31.93 "It even disinfects the roach from the inside, to keep its food clean." Inside the belly: green germs everywhere,
// the grub sprays droplets on "disinfects" and the germs blink out one by one; the organs glow on "food".
S.wClean = (c, t) => {
  c.save(); const X0 = 560, Y0 = 1000, s = 2.6;
  cam(c, t, [[28.41, X0 + 60*s*0, Y0, 1.0], [28.78, X0, Y0, 1.05, 'l'], [29.1, X0 + 40, Y0 + 20, 1.6, 'b'], [31.93, X0 + 40, Y0 + 10, 1.75, 'l']]);
  xrayBg(c);
  c.save(); c.translate(X0, Y0); c.scale(-1, 1);
  roachX(c, 0, 0, s, {t, larva: {x: -60, y: 10, s: .9, fat: .7, curl: .6, rot: 1.3, chew: 1}, gut: .7 + .3*bump(t, 31.12, .5), germs: 1, germDie: seg(t, 28.85, 31.4)});
  c.restore();
  // the spray
  const sp = seg(t, 28.8, 29.2)*(1 - seg(t, 31.4, 31.9)); if (sp > 0){ const r = rng(9); c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++){ const a = r()*TAU, d = per(t*120*(.4 + r()) + r()*300, 320), x = X0 + 60*s + Math.cos(a)*d, y = Y0 + 10*s + Math.sin(a)*d*.6; c.fillStyle = `rgba(230,255,240,${.5*sp*(1 - d/320)})`; c.beginPath(); c.arc(x, y, 4 + r()*5, 0, TAU); c.fill(); } c.restore(); }
  c.restore();
  END(c, t, {n: 4, col: '200,255,220'});
};
// 31.93–35.29 "Weeks later, a brand-new wasp crawls out of its body." The empty shell in the dark; its side splits on "brand-new" with a green glow,
// a shining new wasp crawls out (crash zoom into its eye on "crawls"); the shell sags on "body".
S.wEmerge = (c, t) => {
  c.save(); const s = 1.4, rx = 600, gy = 1300, ry = gy - 70*s, em = seg(t, 33.0, 34.4), sp = seg(t, 32.86, 33.25), slit = [rx + 40*s, ry - 6*s];
  const wx = lerp(slit[0] + 170, rx - 430, em), wy = lerp(slit[1] - 4, gy - 78*1.15, easeIn(em)), head = [wx - 120*1.15, wy - 10];
  cam(c, t, [[31.93, 600, 1150, 1.0], [32.86, 610, 1150, 1.08, 'l'], [33.3, rx, ry, 1.3, 'o'], [33.84, rx - 80, ry, 1.35, 'l'], [34.1, head[0] + 40, head[1], 2.3, 'b'], [34.55, head[0] + 40, head[1], 2.4, 'l'], [35.0, rx - 60, ry, 1.2, 'o'], [35.29, rx - 60, ry, 1.18, 'l']]);
  darkBg(c, t, gy);
  groundShadow(c, rx, gy + 4, 520, .6);
  roach(c, rx, ry, s, {t, dir: -1, stumps: 1, dead: 1, hollow: .7 + .3*seg(t, 34.6, 35), tilt: .07*seg(t, 34.6, 35)});
  if (sp > 0){ c.save(); c.translate(slit[0], slit[1]); c.strokeStyle = '#020101'; c.lineWidth = 8 + 10*sp; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 8; k++){ const x = lerp(-130, 130, k/8)*sp, y = (k % 2 ? -8 : 8)*sp; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.globalCompositeOperation = 'lighter'; c.shadowColor = 'rgba(80,255,190,.9)'; c.shadowBlur = 40; c.strokeStyle = `rgba(80,255,190,${.5*sp*(1 - .5*em)})`; c.lineWidth = 4; c.stroke(); c.restore(); }
  if (em > 0) layer(c, g => { wasp(g, wx, wy, 1.15, {t, dir: -1, walk: em < 1 ? .9 : .2, fresh: 1 - seg(t, 34.4, 35.2), alpha: clamp(em*5)});
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.rect(slit[0] - 10, ry - 200*s, 600*s, 400*s); g.clip(); g.beginPath(); g.ellipse(rx + 20*s, ry - 10*s, 320*s, 75*s, 0, 0, TAU); g.fill(); g.restore(); }, {name: 'emg'});
  c.restore();
  shade(c, .1, '0,0,0');
  END(c, t, {n: 4, col: '170,255,210'});
};
// 35.29–37.26 "So how do the lucky ones escape?" Mauricio; behind him a big roach rises on its legs in a ring of light.
S.wLucky = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[35.29, 560, 900, 1.0], [37.26, 560, 880, 1.06, 'l']]);
  floorBg(c, t, {gy: 1080, sx: 640, sy: 900, seed: 43, blurBack: 14, glow: 1.3});
  layer(c, g => { roach(g, 660, 1080 - 70*1.05, 1.05, {t, dir: -1, stilt: .6 + .4*seg(t, 35.6, 36.4), antA: 1.5}); }, {name: 'lk', blur: 2});
  c.restore();
  pool2(c, 640, 900, 560, 360, 1 + .3*Math.sin(t*4), '255,210,140');
  dusk(c, 640, 860, 1400, .45);
  mauIn(c, 300, 1600, 1.15, MP(mp, t));
  END(c, t, {n: 8, col: '255,220,160'});
};
// 37.26–39.10 "They see her coming, stand tall," Brighter, golden: the wasp flies in; the roach's antennae swing to her on "see";
// it rises on its legs on "stand tall" (crash zoom to the stiff legs).
const FG = {gy: 1250, rx: 720, sr: 1.1};
S.wSee = (c, t) => {
  c.save(); const ry = FG.gy - 70*FG.sr, st = seg(t, 38.26, 38.7), wf = seg(t, 37.26, 38.9);
  const wx = lerp(-200, 220, easeOut(wf)), wy = lerp(560, 1000, easeOut(wf)) + Math.sin(t*5)*20;
  cam(c, t, [[37.26, 560, 1060, 1.05], [38.2, 560, 1080, 1.1, 'l'], [38.6, FG.rx - 40, FG.gy - 60, 1.9, 'b'], [39.1, FG.rx - 40, FG.gy - 70, 2.0, 'l']]);
  floorBg(c, t, {gy: FG.gy, sx: 280, sy: 560, seed: 45});
  groundShadow(c, FG.rx, FG.gy + 4, 400, .5);
  roach(c, FG.rx, ry, FG.sr, {t, dir: -1, stilt: st, antA: .4 + 2*seg(t, 37.36, 37.7), tilt: -.05*seg(t, 37.4, 37.8)});
  wasp(c, wx, wy, 1.0, {t, buzz: 1, rot: .2 + Math.sin(t*4)*.1});
  nearFrame(c, t, {leaves: [[-60, 1820, 340, -.4], [1140, 1880, 320, .5]]});
  spores(c, t, {n: 30});
  c.restore();
  dusk(c, 300, 600, 1600, .45);
  END(c, t, {n: 8, col: '255,220,160'});
};
// 39.10–41.63 "and kick her in the head. Again and again." It stands tall and kicks with its spiny hind leg: the wasp, trying to land on it
// from behind, is knocked spinning, comes back, is kicked again (crash zoom, flash and shake on each kick).
const kickT = [39.24, 40.37, 41.04];
S.wKick = (c, t) => {
  c.save(); const rx = 470, sr = 1.1, ry = FG.gy - 70*sr, hit = [rx + 300*sr, ry - 58 - 70*sr];
  let kk = 0; kickT.forEach(k0 => { kk = Math.max(kk, bump(t, k0 - .1, .34)); });
  const last = kickT.filter(k0 => t >= k0).pop(), since = last != null ? t - last : -1, home = [hit[0] + 130, hit[1] - 10];
  const away = since >= 0 ? Math.sin(clamp(since/.9)*Math.PI*.5)*(1 - seg(since, .55, 1.05)) : 0;
  const wx = home[0] + 260*away + 20*Math.sin(t*5), wy = home[1] - 200*away + 10*Math.sin(t*7), spin = since >= 0 ? -TAU*easeOut(clamp(since/.6))*(1 - seg(since, .6, 1.0)) : 0;
  const shX = Math.sin(t*47)*18*kk, shY = Math.cos(t*39)*14*kk;
  cam(c, t, [[39.1, hit[0] + 40, hit[1] + 40, 1.25], [39.32, hit[0] + 20, hit[1], 1.9, 'b'], [40.2, hit[0] + 60, hit[1] + 40, 1.3, 'o'], [40.45, hit[0] + 20, hit[1], 1.95, 'b'], [40.9, hit[0] + 60, hit[1] + 40, 1.35, 'o'], [41.12, hit[0] + 20, hit[1], 2.05, 'b'], [41.63, hit[0] + 60, hit[1] + 30, 1.5, 'o']]);
  c.translate(shX, shY);
  floorBg(c, t, {gy: FG.gy, sx: hit[0] - 100, sy: FG.gy - 200, seed: 45, glow: 1.25});
  groundShadow(c, rx, FG.gy + 4, 460, .5);
  roach(c, rx, ry, sr, {t, dir: -1, stilt: 1, kick: kk, antA: 2});
  wasp(c, wx, wy, .95, {t, dir: -1, buzz: 1, rot: spin + Math.sin(t*5)*.1, curl: .3});
  kickT.forEach(k0 => { sparkles(c, hit[0] + 40, hit[1], t, k0, 12, 160, 3 + k0); ringAt(c, hit[0] + 40, hit[1], t, k0, 220, '255,230,160', .4); });
  spores(c, t, {n: 26, col: '255,210,150'});
  c.restore();
  dusk(c, 540, 900, 1500, .4);
  kickT.forEach(k0 => flash(c, t, k0, .35, .18));
  speed(c, 540, 960, .7*kk);
  END(c, t, {n: 8, col: '255,220,160'});
};
// 41.63–44.85 "Adults that fight back escape 63% of the time." A ring fills to 63 % around a roach standing tall; the number counts up.
S.wStat = (c, t) => {
  c.save(); cam(c, t, [[41.63, 540, 1000, 1.0], [42.96, 540, 960, 1.05, 'l'], [43.2, 540, 880, 1.3, 'b'], [44.85, 540, 880, 1.36, 'l']]);
  floorBg(c, t, {gy: 1300, sx: 540, sy: 700, seed: 47, blurBack: 16, dark: .3});
  roach(c, 640, 1300 - 70*.85, .85, {t, dir: -1, stilt: 1, kick: .6*bump(t, 42.2, .4), antA: 1.5});
  const fill = .63*seg(t, 42.9, 43.8), cx = 540, cy = 880, R = 330;
  c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 34; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
  c.shadowColor = 'rgba(255,200,90,.9)'; c.shadowBlur = 30; c.strokeStyle = lg(c, cx - R, cy, cx + R, cy, [[0, '#FFE18A'], [1, '#E39A1A']]); c.lineWidth = 30; c.beginPath(); c.arc(cx, cy, R, -Math.PI/2, -Math.PI/2 + fill*TAU); c.stroke(); c.restore();
  num(c, Math.round(fill/.63*63) + '%', cx, cy - 20, 230, 'gold', tin(t, 42.9, .3));
  c.restore();
  dusk(c, 540, 800, 1400, .5);
  flash(c, t, 43.76, .3, .2);
  END(c, t, {n: 8, col: '255,220,160'});
};
// 44.85–46.75 "Young ones almost never do." A small pale nymph: the wasp grabs it and stings its neck; red flash on "never", colour drains.
S.wYoung = (c, t) => {
  c.save(); const gy = 1240, nx = 660, ns = .72, g1 = seg(t, 45.0, 45.4), ny = gy - 70*ns;
  const wx = lerp(-160, nx - 150*ns, easeOut(g1)), wy = lerp(640, ny - 128*ns, easeOut(g1));
  cam(c, t, [[44.85, 560, 1060, 1.2], [45.5, 560, 1080, 1.35, 'o'], [45.74, nx - 170*ns, ny, 2.4, 'b'], [46.75, nx - 170*ns, ny, 2.6, 'l']], Math.sin(t*41)*.012*bump(t, 45.7, .3));
  floorBg(c, t, {gy, sx: 220, sy: 640, seed: 49, dark: .35});
  groundShadow(c, nx, gy + 4, 240, .5);
  roach(c, nx, ny, ns, {t, dir: -1, young: 1, walk: g1 < 1 ? 1.6 : 0, antA: 2.5*(1 - seg(t, 45.7, 46))});
  wasp(c, wx, wy, .8, {t, dir: -1, buzz: 1 - seg(t, 45.25, 45.4), curl: seg(t, 45.4, 45.65), bite: .7, rot: -.1, stingGlow: bump(t, 45.68, .5)});
  c.restore();
  dusk(c, 220, 700, 1400, .6);
  flash(c, t, 45.68, .55, .3, '255,40,30');
  grey(c, .85*seg(t, 45.75, 46.3));
  pulse(c, t, .5*seg(t, 45.7, 46));
  END(c, t, {n: 6, col: '255,220,160'});
};
// 46.75–49.50 "If she came for you, would you kick, or follow her?" Mauricio; behind him, the wasp leading a roach toward the burrow.
S.wAsk = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[46.75, 560, 900, 1.0], [49.5, 560, 880, 1.07, 'l']]);
  floorBg(c, t, {gy: 1060, sx: 420, sy: 900, hole: {x: 160, r: 90}, seed: 31, blurBack: 14});
  layer(c, g => { drawPair(g, t - 46.75, {gy: 1060, rx0: 1000, v: 50, sr: .95, sw: .82}); }, {name: 'ask', blur: 3});
  c.restore();
  dusk(c, 540, 860, 1400, .5);
  shade(c, .12, '10,8,6');
  mauIn(c, 300, 1600, 1.15, MP(mp, t));
  END(c, t, {n: 8, col: '255,200,150'});
};
// 49.50–49.90 back to frame 0 (loop)
S.wLoop = (c, t) => { S.wHook(c, Math.min(0, t - 49.90)); };

// ===================================================================== THUMBNAIL (node tools/thumb.js ../jewel-wasp/video.js ../jewel-wasp/thumbnail.png wThumb)
// the frame-0 look (the burning dusk), the wasp dragging the zombie roach by its stump into the black hole, its dead eye ringed in red
function thumbWord(c, txt, x, y, size, pal){ c.save(); c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width; if (w > 1000){ size *= 1000/w; c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; }
  c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.strokeStyle = '#0A0806'; c.lineWidth = size*.2; c.strokeText(txt, x, y);
  c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = lg(c, 0, y - size*.45, 0, y + size*.45, pal || [[0, '#FFF3B0'], [.45, '#FFD23A'], [1, '#F08A12']]); c.fillText(txt, x, y);
  c.restore(); }
S.wThumb = (c) => {
  const t = 1.3, TH = {gy: 1330, rx0: 790, v: 0, sr: 1.0, sw: .88, hole: {x: 40, r: 120}}, P0 = pairAt(t, TH);
  c.save(); cam(c, 0, [[0, P0.sx - 10, TH.gy - 150, 1.75]]);
  floorBg(c, t, {gy: TH.gy, sx: 520, sy: TH.gy - 260, hole: TH.hole, seed: 31, glow: 1.2, bright: .75});
  const P = drawPair(c, t, TH), eye = [P.rx - 262*TH.sr, P.ry + 10*TH.sr];
  c.save(); c.strokeStyle = 'rgba(255,50,40,.95)'; c.lineWidth = 7; c.shadowColor = 'rgba(255,40,30,.95)'; c.shadowBlur = 24; c.beginPath(); c.arc(eye[0], eye[1], 34, 0, TAU); c.stroke(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(eye[0], eye[1], 2, eye[0], eye[1], 40); g.addColorStop(0, 'rgba(255,60,40,.55)'); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.fillRect(eye[0] - 50, eye[1] - 50, 100, 100); c.restore();
  crumbs(c, TH.hole.x + 40, TH.gy - 300, .45, 0, 22, 8, 120, 1.6, TH.gy - 60);
  nearFrame(c, t, {leaves: [[-60, 1780, 380, -.35], [1140, 1760, 340, .5]], dark: .6});
  spores(c, t, {n: 30, col: '255,190,140'});
  c.restore();
  dusk(c, 540, 1100, 1300, .35, {c2: 'rgb(60,20,12)'});
  const top = c.createLinearGradient(0, 0, 0, 760); top.addColorStop(0, 'rgba(10,4,4,.8)'); top.addColorStop(1, 'rgba(10,4,4,0)'); c.fillStyle = top; c.fillRect(0, 0, W, 760);
  const bot = c.createLinearGradient(0, 1300, 0, H); bot.addColorStop(0, 'rgba(8,3,2,0)'); bot.addColorStop(1, 'rgba(8,3,2,.75)'); c.fillStyle = bot; c.fillRect(0, 1300, W, H - 1300);
  thumbWord(c, 'ZOMBIE', 540, 270, 240, [[0, '#FFF3B0'], [.45, '#FFD23A'], [1, '#F08A12']]);
  thumbWord(c, 'ROACH', 540, 500, 240, [[0, '#FFF3B0'], [.45, '#FFD23A'], [1, '#F08A12']]);
  grain(c);
};

Object.assign(ANI.scenes, S);
window.WASPART = {wasp, roach, roachStump, larva, egg};
})();
