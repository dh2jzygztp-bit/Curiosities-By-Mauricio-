'use strict';
// =====================================================================
//  DUNK ART: "If your goldfish had to survive in a prehistoric sea, it would turn into Dunkleosteus" (../goldfish-dunkleosteus/).
//  The @CapaOcultaYT structure (FORMATO_CAPAOCULTA.md): frame 0 is the last shot with a VHS rewind, ONE world (a bright Devonian sea)
//  and ONE animal that changes problem by problem, big and centred; the green ghost of the final form behind it from "Dunkleosteus".
//   - fish() is ONE fish that morphs from a goldfish into Dunkleosteus: len (long torpedo body, shark-like tail), armor (5 bone plates
//     that pop on one by one), mouth (a big hinged jaw), blades (self-sharpening bone blades) and dark (orange → steel grey).
//   - the comparisons ("It's a pool float in a shark tank") are drawn inside a white circle over the scene.
//  Scenes read the absolute time `t` of the voice (../goldfish-dunkleosteus/words.json), so every beat lands on its word.
// =====================================================================
(function(){
const {W, H, TAU, rng} = FX;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => { u = clamp(u); return u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2; };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const easeIn = u => Math.pow(clamp(u), 3);
const backOut = u => { const s = 1.9; u = clamp(u) - 1; return 1 + (s + 1)*u*u*u + s*u*u; };
const lerp = (a, b, u) => a + (b - a)*u;
const seg = (t, a, b) => ease((t - a)/(b - a));
const tin = (t, a, d = .25) => clamp((t - a)/d);
const popIn = (t, a, d = .3) => backOut((t - a)/d);
const bump = (t, a, d = .3) => Math.sin(clamp((t - a)/d)*Math.PI);
const S = {};
const FONTN = '"Inter Display", Inter, sans-serif';

const P = {
  ink:'#22303A',
  seaT:'#D9FBF3', seaM:'#86DDE6', seaB:'#3FAFD0', sand:'#F6E1B0', sandD:'#DDBB7E', reef:'rgba(40,140,175,.28)', reef2:'rgba(30,120,160,.22)',
  gold:'#FF9A2E', goldL:'#FFC266', goldD:'#E46F17', goldB:'#FFE3A6', fin:'#FFB35C',
  dunk:'#587184', dunkL:'#8FA6B6', dunkD:'#33495B', dunkB:'#DCE5EA', plate:'#AEBBC4', plateL:'#DCE3E8', plateD:'#6C7C88', seam:'#3E4A54', blade:'#F7F1DF',
  shk:'#7E94A4', shkL:'#B6C5CF', shkD:'#56697A', shkB:'#EEF3F5',
  mouth:'#5A1A22', tongue:'#E86A7C', green:'#5CF26A', red:'#FF4B3E', yel:'#FFC93C',
  stone:'#C9BDA6', stoneD:'#9C8F78', shale:'#3E3D45', shaleL:'#57555F',
};

// ------------------------------------------------------------ camera: keys [t, x, y, zoom, roll?, curve?]; punches [[t, amount]]; shakes [[t, amount]]
function kf(t, K){
  const rd = k => typeof k[4] === 'number' ? k[4] : 0, cv = k => typeof k[4] === 'string' ? k[4] : k[5];
  if (t <= K[0][0]) return [K[0][1], K[0][2], K[0][3], rd(K[0])];
  for (let i = 1; i < K.length; i++){ const a = K[i - 1], b = K[i]; if (t <= b[0]){ const u = (t - a[0])/((b[0] - a[0]) || 1), c = cv(b);
    const f = c === 'o' ? easeOut(u) : c === 'b' ? backOut(u) : c === 'i' ? easeIn(u) : c === 'l' ? clamp(u) : ease(u);
    return [lerp(a[1], b[1], f), lerp(a[2], b[2], f), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), f)), lerp(rd(a), rd(b), f)]; } }
  const L = K[K.length - 1]; return [L[1], L[2], L[3], rd(L)];
}
const pk = d => d < 0 ? 0 : d < .07 ? d/.07 : Math.exp(-(d - .07)/.22);
function cam(c, t, K, o = {}){
  let [x, y, z, r] = kf(t, K);
  for (const [t0, a] of o.p || []) z *= 1 + a*pk(t - t0);
  let sx = 0, sy = 0; for (const [t0, a] of o.sh || []){ const d = t - t0; if (d >= 0 && d < .45){ const k = a*(1 - d/.45); sx += Math.sin(d*90)*k; sy += Math.cos(d*77)*k; } }
  c.translate(W/2 + sx, H/2 + sy); if (r) c.rotate(r); c.scale(z, z); c.translate(-x, -y); return z;
}
function flash(c, t, t0, a = .5, d = .22, col = '255,255,255'){ if (t < t0) return; const k = a*(1 - (t - t0)/d); if (k <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${k})`; c.fillRect(0, 0, W, H); c.restore(); }
function shade(c, a, col = '0,0,0'){ if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${a})`; c.fillRect(0, 0, W, H); c.restore(); }
function vig(c, a = .4, col = '10,40,60'){ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = rg(c, 540, 960, 480, 1250, [[0, `rgba(${col},0)`], [1, `rgba(${col},${a})`]]); c.fillRect(0, 0, W, H); c.restore(); }
function lg(c, x0, y0, x1, y1, stops){ const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function rg(c, x, y, r0, r1, stops){ const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function soft(c, x, y, r, col, a = 1){ col = col.replace(/,\s*([^,]*)\)$/, (m, v) => ',' + clamp(+v || 0).toFixed(3) + ')'); c.save(); c.globalAlpha *= a; c.fillStyle = rg(c, x, y, 0, r, [[0, col], [1, col.replace(/,[^,]*\)$/, ',0)')]]); c.fillRect(x - r, y - r, 2*r, 2*r); c.restore(); }
function hexMix(a, b, u){ const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); }
function inkStroke(c, w = 6, col = P.ink, a = .9){ c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = col; c.globalAlpha *= a; c.lineWidth = w; c.stroke(); c.restore(); }
function poly(c, pts){ c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); }
function ring(c, x, y, t, t0, R = 260, col = '255,255,255', d = .5, w = 14){ const u = (t - t0)/d; if (u < 0 || u > 1) return;
  c.save(); c.strokeStyle = `rgba(${col},${.9*(1 - u)})`; c.lineWidth = w*(1 - u) + 2; c.beginPath(); c.arc(x, y, R*easeOut(u) + 10, 0, TAU); c.stroke(); c.restore(); }
function sparks(c, x, y, t, t0, n = 10, spread = 220, col = '255,225,120', seed = 3){ const u = (t - t0)/.6; if (u < 0 || u > 1) return; const r = rng(seed);
  c.save(); c.fillStyle = `rgba(${col},${1 - u})`; for (let i = 0; i < n; i++){ const a = r()*TAU, d = spread*(.4 + .6*r())*easeOut(u), R = (8 + r()*10)*(1 - u*.5);
    c.beginPath(); for (let k = 0; k < 8; k++){ const rr = k % 2 ? R*.3 : R, an = k*Math.PI/4; c.lineTo(x + Math.cos(a)*d + Math.cos(an)*rr, y + Math.sin(a)*d + Math.sin(an)*rr); } c.closePath(); c.fill(); } c.restore(); }
// a "CLANK": white burst lines around a point (something hard hit something hard)
function clank(c, x, y, t, t0, R = 90, n = 9, col = '255,255,255'){ const u = (t - t0)/.4; if (u < 0 || u > 1) return; const k = 1 - u;
  c.save(); c.strokeStyle = `rgba(${col},${.95*k})`; c.lineWidth = 11*k + 3; c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const a = i/n*TAU + .3; c.beginPath(); c.moveTo(x + Math.cos(a)*R*.7, y + Math.sin(a)*R*.7); c.lineTo(x + Math.cos(a)*(R*1.5 + 90*u), y + Math.sin(a)*(R*1.5 + 90*u)); c.stroke(); } c.restore(); }
function num(c, txt, x, y, size, u = 1, o = {}){
  if (u <= 0) return; const sc = .4 + .6*backOut(u);
  c.save(); c.globalAlpha *= clamp(u*3); c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot);
  c.font = `900 ${size}px ${FONTN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = size*.12; c.shadowOffsetY = size*.06; c.strokeStyle = o.stroke || P.ink; c.lineWidth = size*.14; c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = lg(c, 0, -size*.4, 0, size*.4, o.pal || [[0, '#FFF3B0'], [.5, '#FFC93C'], [1, '#FF8A1E']]); c.fillText(txt, 0, 0); c.restore();
}
// a measuring arrow from x0 to x1 at y (world space), drawn as it grows (u), with an end tick on each side
function measure(c, x0, x1, y, u, o = {}){ if (u <= 0) return; const x = lerp(x0, x1, easeOut(u)); c.save(); c.strokeStyle = o.col || '#FFFFFF'; c.fillStyle = o.col || '#FFFFFF'; c.lineWidth = o.w || 12; c.lineCap = 'round';
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.beginPath(); c.moveTo(x0, y); c.lineTo(x, y); c.stroke();
  for (const xx of [x0, x]){ c.beginPath(); c.moveTo(xx, y - 34); c.lineTo(xx, y + 34); c.stroke(); } c.restore(); }
// rising bubbles in world space
function bubbles(c, t, x, y, n = 8, w = 200, h = 600, seed = 5, a = 1){ if (a <= 0) return; const r = rng(seed); c.save(); c.globalAlpha *= a; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.fillStyle = 'rgba(255,255,255,.25)';
  for (let i = 0; i < n; i++){ const sp = 120 + r()*160, ph = r(), R = 6 + r()*14, u = ((t*sp/h) + ph) % 1, bx = x + (r() - .5)*w + Math.sin(t*3 + i)*12, by = y - u*h;
    c.globalAlpha = a*Math.min(1, (1 - u)*4); c.beginPath(); c.arc(bx, by, R, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
function sweat(c, x, y, t, k = 1, n = 2){ if (k <= 0) return; c.save(); c.globalAlpha *= clamp(k); c.fillStyle = '#9FE3FF'; c.strokeStyle = '#2B6C8F'; c.lineWidth = 4;
  for (let i = 0; i < n; i++){ const u = ((t*1.6 + i*.5) % 1), px = x + i*46, py = y + u*60; c.globalAlpha = clamp(k)*(1 - u); c.beginPath(); c.moveTo(px, py - 26); c.quadraticCurveTo(px + 16, py, px, py + 10); c.quadraticCurveTo(px - 16, py, px, py - 26); c.fill(); c.stroke(); } c.restore(); }

// ------------------------------------------------------------ THE SEA (Devonian, bright)
// world: the floor at o.gy (1800); o.surf = y of the surface when it is in view (the sky above it); o.life 0..1 grows the
// prehistoric life on the floor (sea lilies, horn corals, a trilobite) and the floating ammonoids
function crinoid(c, x, y, h, t, k, col, seed){ if (k <= 0) return; const sway = Math.sin(t*1.3 + seed)*30, hh = h*backOut(k);
  c.save(); c.strokeStyle = '#B98AA8'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sway*.3, y - hh*.5, x + sway, y - hh); c.stroke();
  c.fillStyle = '#D9B3CB'; for (let i = 1; i < 9; i++){ const u = i/9; c.beginPath(); c.arc(x + sway*u*u, y - hh*u, 7, 0, TAU); c.fill(); }
  const cx = x + sway, cy = y - hh; c.strokeStyle = col; c.lineWidth = 9;
  for (let i = 0; i < 6; i++){ const a = -Math.PI/2 + (i - 2.5)*.36 + Math.sin(t*2 + i + seed)*.08, L = 80*k; c.beginPath(); c.moveTo(cx, cy);
    const ex = cx + Math.cos(a)*L, ey = cy + Math.sin(a)*L; c.quadraticCurveTo(cx + Math.cos(a - .5)*L*.6, cy + Math.sin(a - .5)*L*.6, ex, ey); c.stroke();
    c.lineWidth = 4; for (let j = 1; j < 4; j++){ const px = lerp(cx, ex, j/4), py = lerp(cy, ey, j/4); c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a + 1.3)*16, py + Math.sin(a + 1.3)*16); c.moveTo(px, py); c.lineTo(px + Math.cos(a - 1.3)*16, py + Math.sin(a - 1.3)*16); c.stroke(); } c.lineWidth = 9; }
  c.fillStyle = col; c.beginPath(); c.arc(cx, cy, 16, 0, TAU); c.fill(); c.restore(); }
function hornCoral(c, x, y, s, rot, k){ if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s*backOut(k), s*backOut(k));
  c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-40, -60, -36, -130); c.lineTo(36, -130); c.quadraticCurveTo(30, -50, 10, 0); c.closePath();
  c.fillStyle = lg(c, 0, -130, 0, 0, [[0, '#FFB98A'], [1, '#E2875A']]); c.fill(); inkStroke(c, 4, '#9A4E2E', .5);
  c.strokeStyle = 'rgba(154,78,46,.4)'; c.lineWidth = 4; for (let i = 1; i < 5; i++){ c.beginPath(); c.moveTo(-36 + i*4, -130 + i*26); c.lineTo(36 - i*6, -130 + i*26); c.stroke(); }
  c.fillStyle = '#F6D2B6'; c.beginPath(); c.ellipse(0, -130, 36, 11, 0, 0, TAU); c.fill(); c.restore(); }
function trilobite(c, x, y, s, t){ c.save(); c.translate(x + Math.sin(t*.7)*20, y); c.scale(s, s);
  c.fillStyle = '#A07C5C'; c.beginPath(); c.ellipse(0, 0, 60, 26, 0, 0, TAU); c.fill(); inkStroke(c, 4, '#5E432C', .6);
  c.fillStyle = '#C49C74'; c.beginPath(); c.ellipse(36, -2, 26, 22, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(94,67,44,.6)'; c.lineWidth = 3;
  for (let i = 0; i < 6; i++){ c.beginPath(); c.moveTo(-46 + i*12, -22); c.lineTo(-46 + i*12, 22); c.stroke(); } c.fillStyle = '#2B2230'; c.beginPath(); c.arc(42, -10, 4, 0, TAU); c.fill(); c.restore(); }
function ammonoid(c, x, y, s, t, k = 1){ if (k <= 0) return; c.save(); c.translate(x, y + Math.sin(t*1.5 + x)*14); c.rotate(Math.sin(t + x)*.08); c.scale(s*backOut(k), s*backOut(k));
  c.strokeStyle = '#A9805A'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 5; i++){ c.beginPath(); c.moveTo(48, 12 + i*5); c.quadraticCurveTo(80, 14 + i*9 + Math.sin(t*4 + i)*6, 104, 10 + i*12); c.stroke(); }
  c.fillStyle = lg(c, 0, -60, 0, 60, [[0, '#FBE3B8'], [1, '#E2B47A']]); c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill(); inkStroke(c, 5, '#8A6440', .6);
  c.strokeStyle = 'rgba(138,100,64,.7)'; c.lineWidth = 5; c.beginPath(); for (let a = 0; a < 5.4*Math.PI; a += .2){ const r = 56*Math.exp(-a*.11); c.lineTo(Math.cos(-a)*r + 4, Math.sin(-a)*r); } c.stroke();
  c.restore(); }
function sea(c, t, o = {}){
  const gy = o.gy ?? 1800, sy = o.surf ?? gy - 2700, life = o.life ?? 1;
  if (o.surf != null){
    c.fillStyle = lg(c, 0, sy - 1500, 0, sy, [[0, '#8CD6FF'], [1, '#E8FAFF']]); c.fillRect(-5000, sy - 9000, 15000, 9000);
    soft(c, 820, sy - 760, 420, 'rgba(255,252,228,.95)'); c.fillStyle = '#FFFBEA'; c.beginPath(); c.arc(820, sy - 760, 115, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, s] of [[160, sy - 1100, 1], [700, sy - 1500, .8], [980, sy - 420, .6]]){ c.beginPath(); c.ellipse(x + Math.sin(t*.3 + x)*30, y, 170*s, 46*s, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x - 60*s, y - 30*s, 90*s, 50*s, 0, 0, TAU); c.fill(); }
  }
  if (o.surf == null){ c.fillStyle = P.seaT; c.fillRect(-5000, sy - 8000, 15000, 8010); }
  c.fillStyle = lg(c, 0, sy, 0, gy + 300, [[0, P.seaT], [.42, P.seaM], [1, P.seaB]]); c.fillRect(-5000, sy, 15000, gy - sy + 6000);
  // sun rays from the surface
  c.save(); for (let i = 0; i < 8; i++){ const x0 = -700 + i*330 + Math.sin(t*.35 + i*1.7)*60, w = 80 + (i % 3)*60; c.fillStyle = `rgba(255,255,255,${.08 + (i % 2)*.05})`;
    c.beginPath(); c.moveTo(x0, sy); c.lineTo(x0 + w, sy); c.lineTo(x0 + w + 600, gy); c.lineTo(x0 + 420, gy); c.closePath(); c.fill(); } c.restore();
  if (o.surf != null){ c.save(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(-5000, sy + 26); for (let x = -5000; x <= 10000; x += 40) c.lineTo(x, sy + Math.sin(x*.012 + t*3)*9);
    c.lineTo(10000, sy + 26); c.closePath(); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.beginPath(); for (let x = -5000; x <= 10000; x += 40) c.lineTo(x, sy + Math.sin(x*.012 + t*3)*9); c.stroke(); c.restore(); }
  // far reefs (two soft layers)
  c.fillStyle = P.reef2; c.beginPath(); c.moveTo(-5000, gy); for (let x = -5000; x <= 10000; x += 120) c.lineTo(x, gy - 300 - Math.sin(x*.004)*120 - Math.sin(x*.011 + 1)*50); c.lineTo(10000, gy); c.closePath(); c.fill();
  c.fillStyle = P.reef; c.beginPath(); c.moveTo(-5000, gy); for (let x = -5000; x <= 10000; x += 100) c.lineTo(x, gy - 140 - Math.sin(x*.006 + 2)*80 - Math.abs(Math.sin(x*.017))*40); c.lineTo(10000, gy); c.closePath(); c.fill();
  // the floor
  c.fillStyle = lg(c, 0, gy - 30, 0, gy + 800, [[0, P.sand], [1, P.sandD]]); c.beginPath(); c.moveTo(-5000, gy + 2000); c.lineTo(-5000, gy);
  for (let x = -5000; x <= 10000; x += 80) c.lineTo(x, gy + Math.sin(x*.005)*22); c.lineTo(10000, gy + 2000); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(190,150,90,.35)'; c.lineWidth = 5; for (let i = 0; i < 6; i++){ const y = gy + 60 + i*i*30; c.beginPath(); for (let x = -2000; x <= 4000; x += 60) c.lineTo(x, y + Math.sin(x*.02 + i)*6); c.stroke(); }
  const r = rng(o.seed || 11);
  for (let i = 0; i < 7; i++){ const x = -600 + i*370 + r()*120, s = .7 + r()*.6; c.fillStyle = i % 2 ? '#8FB1BE' : '#7EA2B2'; c.beginPath(); c.ellipse(x, gy + 10, 90*s, 50*s, 0, Math.PI, TAU); c.fill(); }
  if (life > 0){
    const L = clamp(life);
    crinoid(c, 80, gy + 6, 380, t, tin(L, 0, .5), '#F07FB0', 1); crinoid(c, 960, gy + 10, 300, t, tin(L, .2, .5), '#B07CE8', 2); crinoid(c, 1180, gy, 420, t, tin(L, .35, .5), '#F07FB0', 3);
    hornCoral(c, 270, gy + 20, .9, -.2, tin(L, .1, .5)); hornCoral(c, 330, gy + 26, .6, .3, tin(L, .25, .5)); hornCoral(c, 780, gy + 20, .75, .15, tin(L, .4, .5));
    if (L > .5) trilobite(c, 600, gy + 40, .8, t);
  }
  if (o.amm) for (const [x, y, s, k] of o.amm) ammonoid(c, x, y, s, t, k);
}

// ------------------------------------------------------------ THE GOLDFISH THAT BECOMES DUNKLEOSTEUS
// fish(c, x, y, s, m, o): side view facing right (o.dir -1 faces left); (x, y) = the middle of the body.
// At s = 1: the goldfish is ~470 px long (tail included), Dunkleosteus ~ 980 px.
// m (0..1): len, armor, mouth, blades, dark. o: t, ph, swim (tail beat amount), gape 0..1, eye ('n'|'wide'|'angry'|'happy'|'cross'|'sad'|'tired'),
// look [x,y], rot, ghost (flat translucent-green), fossil 0..1 (only the stone head plates remain), hl {body, plates, blades} (gold glow),
// marks [[x, y, k]] bite marks (fish space), sweat 0..1
const F0 = {len:0, armor:0, mouth:0, blades:0, dark:0};
const F1 = {len:1, armor:1, mouth:1, blades:1, dark:1};
function fmix(a, b, u){ const o = {}; for (const k in F0) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, u); return o; }
function geo(m){
  const L = m.len, A = Math.max(L*.6, m.armor), NX = lerp(165, 330, L);
  return {L, NX, HB: lerp(112, 104, L), HX: lerp(10, 120, L), TX: lerp(-140, -330, L), TW: lerp(30, 26, L),
    mY: lerp(10, 22, m.mouth), hX: NX - lerp(48, 205, m.mouth), EX: NX - lerp(62, 118, A), EY: -lerp(30, 46, L), ER: lerp(40, 25, A)};
}
function bodyPath(c, g){
  const {L, NX, HB, HX, TX, TW} = g;
  c.beginPath(); c.moveTo(NX, -6);
  c.bezierCurveTo(NX + 2, -HB*lerp(.62, .85, L), NX - lerp(60, 90, L), -HB, HX, -HB);
  c.bezierCurveTo(HX - lerp(110, 230, L), -HB, TX + lerp(55, 140, L), -TW*1.5, TX, -TW);
  c.lineTo(TX, TW);
  c.bezierCurveTo(TX + lerp(55, 140, L), TW*1.5, HX - lerp(100, 200, L), HB*.96, HX, HB*.96);
  c.bezierCurveTo(NX - lerp(60, 80, L), HB*.96, NX + 2, HB*lerp(.55, .7, L), NX, 14);
  c.closePath();
}
function fishPal(m, o){
  const fos = o.fossil || 0;
  if (o.ghost) return {ghost:true, body:'#5CF26A', light:'#5CF26A', dark:'#5CF26A', belly:'#5CF26A', fin:'#5CF26A', finD:'#5CF26A', line:'#E8FFE2', ray:'rgba(232,255,226,.6)',
    plate:'#5CF26A', plateL:'#5CF26A', plateD:'#5CF26A', seam:'#E8FFE2', eye:'#E8FFE2', blade:'#E8FFE2', lid:'#5CF26A', scale:'rgba(232,255,226,.5)'};
  const d = m.dark, pl = (a) => hexMix(a, P.stone, fos);
  return {body:hexMix(P.gold, P.dunk, d), light:hexMix(P.goldL, P.dunkL, d), dark:hexMix(P.goldD, P.dunkD, d), belly:hexMix(P.goldB, P.dunkB, d),
    fin:hexMix(P.fin, '#5E7585', d), finD:hexMix(P.goldD, P.dunkD, d), line:hexMix('#A2420C', '#2A3742', d), ray:`rgba(214,96,20,${.55*(1 - d)})`,
    plate:pl(P.plate), plateL:pl(P.plateL), plateD:pl(P.plateD), seam:hexMix(P.seam, '#6E604A', fos), eye:hexMix('#FFFFFF', '#F3D873', d), blade:hexMix(P.blade, '#E8DCC0', fos),
    lid:m.armor > .5 ? pl(P.plate) : hexMix(P.goldD, P.dunkD, d), scale:`rgba(214,96,20,${.45*(1 - d)})`};
}
function leaf(c, x, y, L, w, ang, fill, pal, rays){
  c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L*.45, -w, L, -w*.15); c.quadraticCurveTo(L*.6, w*.9, 0, 0); c.closePath();
  c.fillStyle = fill; c.fill(); inkStroke(c, pal.ghost ? 6 : 4, pal.line, pal.ghost ? .9 : .45);
  if (rays){ c.save(); c.clip(); c.strokeStyle = pal.ray; c.lineWidth = 4; for (let i = 1; i < 5; i++){ c.beginPath(); c.moveTo(0, 0); c.lineTo(L, -w*.9 + i*w*.4); c.stroke(); } c.restore(); }
  c.restore();
}
// plates of the head armour (fish space, built on the Dunkleosteus head): roof, cheek, side, trunk shield, lower jaw
function plates(g){ const {NX: N, HB: h, mY} = g; return [
  [[N + 30, -1.4*h], [N - 300, -1.4*h], [N - 292, -.3*h], [N - 170, -.14*h], [N - 80, -.32*h], [N + 30, -.28*h]],
  [[N + 30, -.28*h], [N - 80, -.32*h], [N - 170, -.14*h], [N - 212, .08*h], [N - 205, mY], [N + 30, mY]],
  [[N - 170, -.14*h], [N - 292, -.3*h], [N - 298, 1.4*h], [N - 228, 1.4*h], [N - 205, mY], [N - 212, .08*h]],
  [[N - 312, -1.4*h], [N - 420, -1.4*h], [N - 432, 1.4*h], [N - 306, 1.4*h]],
  [[N + 30, mY], [N - 205, mY], [N - 228, 1.4*h], [N + 30, 1.4*h]],
]; }
function drawPlates(c, g, pal, armor, o){
  const PL = plates(g), hl = (o.hl && o.hl.plates) || 0;
  PL.forEach((pts, i) => {
    const u = clamp(armor*5 - i); if (u <= 0) return; const k = backOut(u);
    let cx = 0, cy = 0; pts.forEach(([x, y]) => { cx += x/pts.length; cy += y/pts.length; }); cy = clamp(cy, -g.HB*.8, g.HB*.8);
    c.save(); c.translate(cx, cy); c.scale(lerp(.4, 1, k), lerp(.4, 1, k)); c.translate(-cx, -cy); c.globalAlpha *= clamp(u*3);
    poly(c, pts); c.fillStyle = pal.ghost ? pal.plate : lg(c, 0, -g.HB, 0, g.HB, [[0, pal.plateL], [.5, pal.plate], [1, pal.plateD]]); c.fill();
    if (!pal.ghost){ c.save(); c.clip(); const r = rng(90 + i); c.fillStyle = 'rgba(255,255,255,.4)'; const xs = pts.map(p => p[0]);
      for (let j = 0; j < 16; j++){ const px = lerp(Math.min(...xs), Math.max(...xs), r()), py = lerp(-g.HB, g.HB, r()); c.beginPath(); c.arc(px, py, 3 + r()*3, 0, TAU); c.fill(); }
      if (hl > 0){ c.fillStyle = `rgba(255,214,80,${.55*hl})`; c.fillRect(-2000, -2000, 4000, 4000); } c.restore(); }
    c.strokeStyle = pal.seam; c.lineWidth = pal.ghost ? 6 : 6; c.lineJoin = 'round'; c.globalAlpha *= pal.ghost ? .8 : .85; c.stroke();
    c.restore();
  });
}
function upperBlade(c, g, pal, b){ const {NX: N, mY} = g; c.save(); c.beginPath();
  c.moveTo(N - 120, mY - 9); c.quadraticCurveTo(N - 40, mY - 14, N + 8, mY - 26); c.quadraticCurveTo(N + 14, mY, N + 4, mY + 52*b); c.quadraticCurveTo(N - 6, mY + 14, N - 26, mY + 3);
  c.lineTo(N - 50, mY + 3); c.lineTo(N - 58, mY + 30*b); c.lineTo(N - 74, mY + 3); c.lineTo(N - 120, mY + 3); c.closePath();
  c.fillStyle = pal.blade; c.fill(); inkStroke(c, 4, pal.ghost ? pal.line : '#6E6450', .8);
  if (!pal.ghost){ c.beginPath(); c.moveTo(N - 2, mY - 14); c.quadraticCurveTo(N + 6, mY + 4, N + 2, mY + 36*b); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.stroke(); } c.restore(); }
function lowerBlade(c, g, pal, b){ const {NX: N, mY} = g; c.save(); c.beginPath();
  c.moveTo(N - 175, mY + 12); c.quadraticCurveTo(N - 60, mY + 16, N + 10, mY + 18); c.quadraticCurveTo(N + 8, mY - 6, N - 2, mY - 50*b); c.quadraticCurveTo(N - 14, mY - 8, N - 40, mY - 1);
  c.lineTo(N - 175, mY + 1); c.closePath();
  c.fillStyle = pal.blade; c.fill(); inkStroke(c, 4, pal.ghost ? pal.line : '#6E6450', .8); c.restore(); }
// draw(part) twice: 'main' (clipped to outside the lower jaw), 'jaw' (clipped to the lower jaw, rotated about the hinge)
function withJaw(c, hx, hy, ang, draw){
  c.save(); c.beginPath(); c.rect(-4000, -4000, 8000, 4000 + hy); c.rect(-4000, hy, 4000 + hx, 4000); c.clip(); draw('main'); c.restore();
  c.save(); c.translate(hx, hy); c.rotate(ang); c.translate(-hx, -hy); c.beginPath(); c.rect(hx, hy, 4000, 4000); c.clip(); draw('jaw'); c.restore();
}
function fishEye(c, g, pal, o, armor, fos){
  const {EX: x, EY: y, ER: r0} = g, e = o.eye || 'n', [lx, ly] = o.look || [0, 0];
  if (armor > .05){ const k = clamp(armor*5); c.save(); c.globalAlpha *= k; c.beginPath(); c.arc(x, y, r0 + 14, 0, TAU); c.fillStyle = pal.plateD; c.fill(); c.strokeStyle = pal.seam; c.lineWidth = 5; c.stroke(); c.restore(); }
  if (fos > 0){ c.save(); c.globalAlpha *= fos; c.fillStyle = '#4A4235'; c.beginPath(); c.arc(x, y, r0 + 2, 0, TAU); c.fill(); c.restore(); }
  if (fos >= 1) return;
  c.save(); c.globalAlpha *= 1 - fos; c.lineCap = 'round';
  if (e === 'happy'){ c.strokeStyle = pal.line; c.lineWidth = 8; c.beginPath(); c.arc(x, y + r0*.35, r0*.75, Math.PI*1.15, Math.PI*1.85); c.stroke(); }
  else if (e === 'cross'){ c.strokeStyle = pal.line; c.lineWidth = 8; const d = r0*.6; c.beginPath(); c.moveTo(x - d, y - d); c.lineTo(x + d, y + d); c.moveTo(x + d, y - d); c.lineTo(x - d, y + d); c.stroke(); }
  else {
    const r = r0*(e === 'wide' ? 1.15 : 1); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = pal.eye; c.fill(); c.strokeStyle = pal.line; c.lineWidth = pal.ghost ? 5 : 4; c.stroke();
    if (!pal.ghost){
      const pr = r*(e === 'wide' ? .4 : .6), px = x + lx*r*.32, py = y + ly*r*.32; c.fillStyle = '#14181C'; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px + pr*.35, py - pr*.38, pr*.34, 0, TAU); c.fill();
      if (e === 'angry' || e === 'sad' || e === 'tired'){ c.save(); c.beginPath(); c.arc(x, y, r + 1, 0, TAU); c.clip(); c.fillStyle = pal.lid; c.beginPath();
        const yb = e === 'angry' ? [y - r*.75, y - r*.05] : e === 'sad' ? [y - r*.05, y - r*.75] : [y - r*.05, y - r*.05];
        c.moveTo(x - r - 4, y - r - 4); c.lineTo(x + r + 4, y - r - 4); c.lineTo(x + r + 4, yb[1]); c.lineTo(x - r - 4, yb[0]); c.closePath(); c.fill();
        c.strokeStyle = pal.line; c.lineWidth = 6; c.beginPath(); c.moveTo(x - r - 4, yb[0]); c.lineTo(x + r + 4, yb[1]); c.stroke(); c.restore(); }
    }
  }
  c.restore();
}
function fish(c, x, y, s, m = F0, o = {}){
  m = {...F0, ...m}; const t = o.t || 0, dir = o.dir || 1, gh = !!o.ghost, fos = o.fossil || 0;
  const g = geo(m), pal = fishPal(m, o), sw = o.swim ?? 1, ph = o.ph ?? t*lerp(9, 5.5, m.len), L = g.L, d = m.dark;
  const wag = Math.sin(ph)*.17*sw + (o.tailRot || 0), flap = Math.sin(ph*1.3 + 1)*.2*sw;
  const ang = (o.gape || 0)*lerp(.42, .85, m.mouth);
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(s*dir, s*(o.sy || 1));
  const finA = gh ? 1 : lerp(.88, 1, d);
  c.save(); c.globalAlpha *= (1 - fos)*finA;
  // far pectoral (darker), tail, dorsal, anal and pelvic fins: behind the body
  leaf(c, g.NX - lerp(85, 205, L), lerp(30, 52, L), lerp(80, 110, L), lerp(34, 28, L), 2.45 - flap*.7, pal.finD, pal, false);
  c.save(); c.translate(g.TX + 10, 0); c.rotate(wag);
  const up = [-lerp(175, 205, L), -lerp(150, 175, L)], dn = [-lerp(175, 125, L), lerp(150, 95, L)], no = [-lerp(85, 70, L), lerp(0, 12, L)], TW = g.TW;
  c.beginPath(); c.moveTo(0, -TW); c.quadraticCurveTo(up[0]*.4, -TW - lerp(80, 40, L), up[0], up[1]);
  c.quadraticCurveTo(lerp(up[0], no[0], .5) + lerp(-10, 10, L), lerp(up[1], no[1], .55), no[0], no[1]);
  c.quadraticCurveTo(lerp(dn[0], no[0], .5) + lerp(-10, 10, L), lerp(dn[1], no[1], .55), dn[0], dn[1]);
  c.quadraticCurveTo(dn[0]*.4, TW + lerp(80, 30, L), 0, TW); c.closePath();
  c.fillStyle = gh ? pal.fin : lg(c, 0, 0, up[0], 0, [[0, pal.finD], [1, pal.fin]]); c.fill(); inkStroke(c, gh ? 7 : 5, pal.line, gh ? .95 : .5);
  if (!gh && d < .95){ c.save(); c.clip(); c.strokeStyle = pal.ray; c.lineWidth = 5; for (let i = 0; i < 9; i++){ const a = -1.05 + i*.26; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(Math.PI + a)*240, Math.sin(Math.PI + a)*240); c.stroke(); } c.restore(); }
  c.restore();
  const B0 = [lerp(g.HX + 55, g.HX - 140, L), -g.HB*.8], B1 = [lerp(g.HX - 95, g.HX - 255, L), -g.HB*lerp(.78, .62, L)], A = [lerp(g.HX + 5, g.HX - 228, L), -g.HB - lerp(92, 66, L)], Tr = [lerp(g.HX - 112, g.HX - 268, L), -g.HB - lerp(30, 8, L)];
  const dw = Math.sin(ph*.8)*lerp(10, 3, L);
  c.beginPath(); c.moveTo(...B0); c.quadraticCurveTo(B0[0] + 8, A[1] + 30, A[0], A[1] + dw); c.quadraticCurveTo(lerp(A[0], Tr[0], .5), A[1] + 10, Tr[0], Tr[1] + dw); c.quadraticCurveTo(B1[0] - 10, B1[1] - 6, ...B1); c.closePath();
  c.fillStyle = pal.fin; c.fill(); inkStroke(c, gh ? 7 : 4, pal.line, gh ? .95 : .45);
  if (!gh && d < .95){ c.save(); c.clip(); c.strokeStyle = pal.ray; c.lineWidth = 4; for (let i = 0; i < 6; i++){ const bx = lerp(B0[0], B1[0], i/5); c.beginPath(); c.moveTo(bx, -g.HB*.7); c.lineTo(bx - 30, -g.HB - 120); c.stroke(); } c.restore(); }
  leaf(c, g.TX + lerp(75, 140, L), g.TW + lerp(14, 6, L), lerp(90, 60, L), lerp(30, 20, L), 2.6 + flap*.3, pal.fin, pal, d < .95);
  leaf(c, g.HX - lerp(30, 150, L), g.HB*.84, lerp(78, 70, L), lerp(28, 22, L), 2.35 + flap*.4, pal.fin, pal, d < .95);
  c.restore();
  // the mouth (behind the body, seen between the jaws when they open)
  if (ang > .01){ const N = g.NX + 6, ca = Math.cos(ang), sa = Math.sin(ang), jx = g.hX + (N - g.hX)*ca, jy = g.mY + (N - g.hX)*sa;
    c.save(); c.globalAlpha *= 1 - fos; c.beginPath(); c.moveTo(g.hX - 6, g.mY); c.lineTo(N, g.mY - 6); c.quadraticCurveTo(N + 18, (g.mY + jy)/2, jx, jy + 6); c.closePath(); c.fillStyle = gh ? '#3FD455' : P.mouth; c.fill();
    if (!gh){ c.fillStyle = P.tongue; c.beginPath(); c.ellipse(lerp(g.hX, jx, .45), lerp(g.mY, jy, .45) - 4, (N - g.hX)*.22, 10*s/s, ang*.5, 0, TAU); c.fill(); } c.restore(); }
  // body, scales, plates and outline (twice: the head and the lower jaw)
  withJaw(c, g.hX, g.mY, ang, part => {
    c.save(); c.globalAlpha *= 1 - fos;
    bodyPath(c, g); c.fillStyle = gh ? pal.body : lg(c, 0, -g.HB, 0, g.HB, [[0, pal.dark], [.42, pal.body], [.74, pal.light], [1, pal.belly]]); c.fill();
    if (!gh && d < .95){ c.save(); bodyPath(c, g); c.clip(); c.strokeStyle = pal.scale; c.lineWidth = 4;
      for (let xx = g.TX + 40, col = 0; xx < g.NX - 80; xx += 36, col++) for (let yy = -g.HB + (col % 2)*18; yy < g.HB; yy += 36){ c.beginPath(); c.arc(xx, yy, 18, Math.PI - 1.15, Math.PI + 1.15); c.stroke(); }
      c.restore(); }
    if (!gh && d > .3){ c.save(); bodyPath(c, g); c.clip(); c.fillStyle = `rgba(30,50,65,${.25*d})`; const r = rng(17); for (let i = 0; i < 16; i++){ c.beginPath(); c.ellipse(g.TX + 60 + r()*(g.NX - g.TX - 200), -g.HB*.55 + r()*g.HB*.5, 8 + r()*10, 5 + r()*6, 0, 0, TAU); c.fill(); } c.restore(); }
    if (m.armor < 1){ c.save(); c.globalAlpha *= 1 - m.armor; c.beginPath(); const gx = g.NX - lerp(80, 250, L); c.moveTo(gx + 4, -g.HB*.55); c.quadraticCurveTo(gx + 26, 0, gx, g.HB*.62); inkStroke(c, gh ? 6 : 5, pal.line, gh ? .8 : .45); c.restore(); }
    c.restore();
    if (m.armor > 0){ c.save(); bodyPath(c, g); c.clip(); drawPlates(c, g, pal, m.armor, o); c.restore(); }
    c.save(); c.globalAlpha *= 1 - fos; bodyPath(c, g); inkStroke(c, gh ? 7 : 5, pal.line, gh ? .95 : .6); c.restore();
    // the mouth line and, for the goldfish, its lips
    c.save(); c.globalAlpha *= 1 - fos; c.beginPath(); c.moveTo(g.hX, g.mY - 2); c.quadraticCurveTo(lerp(g.hX, g.NX, .6), g.mY + 3, g.NX + 4, g.mY); inkStroke(c, gh ? 6 : 5, pal.line, gh ? .9 : .7);
    if (m.mouth < .6 && !gh){ c.globalAlpha *= 1 - m.mouth/.6; c.fillStyle = hexMix('#FF7A30', '#8A7A6C', d); c.beginPath(); if (part === 'main') c.ellipse(g.NX - 2, g.mY - 7, 14, 9, 0, 0, TAU); else c.ellipse(g.NX - 4, g.mY + 8, 13, 9, 0, 0, TAU); c.fill(); inkStroke(c, 3, pal.line, .5); }
    c.restore();
    if (part === 'jaw' && m.blades > 0) lowerBlade(c, g, pal, m.blades);
    if (o.marks && part === 'main'){ c.save(); bodyPath(c, g); c.clip(); for (const [mx, my, k] of o.marks){ if (k <= 0) continue; c.fillStyle = `rgba(110,20,25,${.7*clamp(k)})`;
      for (let i = 0; i < 8; i++){ const a = Math.PI*(.08 + i*.12); c.beginPath(); c.moveTo(mx + Math.cos(a)*95, my - Math.sin(a)*70); c.lineTo(mx + Math.cos(a)*58 - 11, my - Math.sin(a)*40); c.lineTo(mx + Math.cos(a)*58 + 11, my - Math.sin(a)*40); c.closePath(); c.fill(); } } c.restore(); }
  });
  if (m.blades > 0) upperBlade(c, g, pal, m.blades);
  if (o.hl && o.hl.blades > 0){ const k = o.hl.blades; c.save(); c.globalCompositeOperation = 'lighter'; soft(c, g.NX - 30, g.mY, 120, `rgba(255,220,120,${.8*k})`); c.restore(); }
  // near pectoral
  c.save(); c.globalAlpha *= (1 - fos)*finA; leaf(c, g.NX - lerp(95, 215, L), lerp(40, 62, L), lerp(90, 125, L), lerp(36, 30, L), 2.3 + flap, pal.fin, pal, d < .95); c.restore();
  fishEye(c, g, pal, o, m.armor, fos);
  if (o.hl && o.hl.body > 0){ c.save(); bodyPath(c, g); c.strokeStyle = `rgba(255,214,80,${o.hl.body})`; c.lineWidth = 16; c.shadowColor = 'rgba(255,214,80,.9)'; c.shadowBlur = 30; c.stroke(); c.restore(); }
  c.restore();
  if (o.sweat > 0){ const a = [x + (g.EX + 10)*s*dir, y + (g.EY - g.ER - 70)*s]; sweat(c, a[0], a[1], t, o.sweat); }
}
// the head of the fish in world space (for aiming bites, lenses and sparks at it)
function fishPt(x, y, s, m, px, py, dir = 1){ return [x + px*s*dir, y + py*s]; }
// the ghost of the final form: Dunkleosteus as a glowing translucent-green silhouette (drawn offscreen so the parts do not double up)
let GC = null;
function ghost(c, x, y, s, a, o = {}){
  if (a <= 0) return;
  if (!GC){ GC = document.createElement('canvas'); GC.width = W; GC.height = H; }
  const g = GC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(c.getTransform());
  fish(g, x, y, s, o.m || F1, {...o, ghost:true});
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(a)*(o.alpha ?? .4)*(.92 + .08*Math.sin((o.t || 0)*5)); c.shadowColor = 'rgba(92,242,106,.95)'; c.shadowBlur = 40; c.drawImage(GC, 0, 0); c.restore();
}

// ------------------------------------------------------------ THE SHARK (Cladoselache, ~2 m): side view facing right, (x, y) = middle; ~ 830 px long at s = 1
// o: t, ph, swim, gape 0..1, eye ('n'|'angry'|'hungry'|'wide'|'cross'|'sad'), sweat 0..1, chip (a lower tooth missing), rot, dir
function shark(c, x, y, s, o = {}){
  const t = o.t || 0, dir = o.dir || 1, ph = o.ph ?? t*8, sw = o.swim ?? 1, ang = (o.gape || 0)*.72;
  const wag = Math.sin(ph)*.15*sw, flap = Math.sin(ph*1.2)*.08*sw, line = '#34444F';
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(s*dir, s);
  const fillS = f => { c.fillStyle = f; c.fill(); inkStroke(c, 5, line, .55); };
  c.save(); c.translate(150, 46); c.rotate(2.35 - flap); c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(110, -40, 190, 6); c.quadraticCurveTo(90, 26, 0, 16); c.closePath(); fillS(P.shkD); c.restore();
  c.save(); c.translate(-318, -4); c.rotate(wag);
  c.beginPath(); c.moveTo(14, -18); c.quadraticCurveTo(-40, -70, -125, -195); c.quadraticCurveTo(-92, -70, -72, 0); c.quadraticCurveTo(-90, 70, -118, 175); c.quadraticCurveTo(-40, 62, 14, 18); c.closePath(); fillS(P.shkD); c.restore();
  c.beginPath(); c.moveTo(160, -86); c.quadraticCurveTo(96, -150, 46, -240); c.quadraticCurveTo(66, -146, 22, -92); c.closePath(); fillS(P.shkD);
  c.beginPath(); c.moveTo(-118, -64); c.quadraticCurveTo(-160, -112, -205, -152); c.quadraticCurveTo(-192, -92, -214, -48); c.closePath(); fillS(P.shkD);
  const body = () => { c.beginPath(); c.moveTo(374, 4); c.bezierCurveTo(362, -52, 252, -96, 110, -98); c.bezierCurveTo(-60, -98, -222, -52, -322, -18); c.lineTo(-322, 18);
    c.bezierCurveTo(-222, 50, -60, 86, 110, 84); c.bezierCurveTo(252, 82, 348, 58, 374, 24); c.closePath(); };
  const hx = 262, hy = 26;
  if (ang > .01){ const ca = Math.cos(ang), sa = Math.sin(ang), jx = hx + (378 - hx)*ca, jy = hy + (378 - hx)*sa; c.beginPath(); c.moveTo(hx - 8, hy); c.lineTo(378, hy - 6); c.quadraticCurveTo(392, (hy + jy)/2, jx, jy + 4); c.closePath(); c.fillStyle = P.mouth; c.fill(); }
  withJaw(c, hx, hy, ang, part => {
    body(); c.fillStyle = lg(c, 0, -98, 0, 84, [[0, P.shkD], [.45, P.shk], [.62, P.shkL], [.7, P.shkB], [1, P.shkB]]); c.fill(); inkStroke(c, 5, line, .6);
    c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(330, hy + 4, 376, hy - 2); inkStroke(c, 5, line, .7);
    if (ang > .05){ c.fillStyle = '#FFFFFF'; for (let i = 0; i < 7; i++){ const tx = 276 + i*14; if (part === 'jaw' && o.chip && i === 3) continue; c.beginPath();
      if (part === 'main'){ c.moveTo(tx, hy - 1); c.lineTo(tx + 7, hy + 14); c.lineTo(tx + 14, hy - 1); } else { c.moveTo(tx, hy + 1); c.lineTo(tx + 7, hy - 14); c.lineTo(tx + 14, hy + 1); } c.closePath(); c.fill(); inkStroke(c, 2, line, .5); } }
    if (part === 'main'){ c.strokeStyle = 'rgba(52,68,79,.55)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 5; i++){ c.beginPath(); c.moveTo(206 + i*13, -40); c.quadraticCurveTo(200 + i*13, 0, 210 + i*13, 40); c.stroke(); } }
  });
  // the eye
  const ex = 300, ey = -30, e = o.eye || 'n';
  c.lineCap = 'round';
  if (e === 'cross'){ c.strokeStyle = '#1A2228'; c.lineWidth = 7; c.beginPath(); c.moveTo(ex - 12, ey - 12); c.lineTo(ex + 12, ey + 12); c.moveTo(ex + 12, ey - 12); c.lineTo(ex - 12, ey + 12); c.stroke(); }
  else { const r = e === 'wide' ? 22 : 17; c.fillStyle = e === 'wide' ? '#FFFFFF' : '#F4F4EC'; c.beginPath(); c.arc(ex, ey, r, 0, TAU); c.fill(); inkStroke(c, 4, line, .7);
    c.fillStyle = '#14181C'; c.beginPath(); c.arc(ex + 3, ey + 1, e === 'wide' ? 7 : 11, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + 6, ey - 4, 3.5, 0, TAU); c.fill();
    if (e === 'angry' || e === 'hungry' || e === 'sad'){ c.strokeStyle = '#1A2228'; c.lineWidth = 8; c.beginPath(); if (e === 'sad'){ c.moveTo(ex - 22, ey - 18); c.lineTo(ex + 18, ey - 30); } else { c.moveTo(ex - 22, ey - 32); c.lineTo(ex + 20, ey - 16); } c.stroke(); } }
  if (e === 'hungry'){ c.fillStyle = 'rgba(200,240,255,.9)'; const u = (t*1.2) % 1; c.beginPath(); c.ellipse(350, 40 + u*40, 7, 12 + u*8, 0, 0, TAU); c.fill(); }
  c.save(); c.translate(175, 55); c.rotate(2.2 + flap); c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(120, -46, 215, 8); c.quadraticCurveTo(100, 30, 0, 18); c.closePath(); fillS(P.shk); c.restore();
  c.restore();
  if (o.sweat > 0) sweat(c, x + 250*s*dir, y - 170*s, t, o.sweat);
}
// a small silver fish (prey), facing right, ~150 px at s = 1
function minnow(c, x, y, s, o = {}){ const t = o.t || 0, dir = o.dir || 1, wag = Math.sin((o.ph ?? t*16))*.3;
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(s*dir, s);
  c.save(); c.translate(-52, 0); c.rotate(wag); c.beginPath(); c.moveTo(4, 0); c.lineTo(-40, -30); c.lineTo(-30, 0); c.lineTo(-40, 30); c.closePath(); c.fillStyle = '#8FA6B8'; c.fill(); inkStroke(c, 3, '#3C4C58', .5); c.restore();
  c.beginPath(); c.ellipse(0, 0, 62, 21, 0, 0, TAU); c.fillStyle = lg(c, 0, -21, 0, 21, [[0, '#8FA6B8'], [.5, '#E4EDF3'], [1, '#FFFFFF']]); c.fill(); inkStroke(c, 3, '#3C4C58', .55);
  c.strokeStyle = 'rgba(70,140,200,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-44, -2); c.lineTo(40, -2); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(40, -5, 8, 0, TAU); c.fill(); c.fillStyle = '#14181C'; c.beginPath(); c.arc(42, -5, 4.5, 0, TAU); c.fill();
  c.restore(); }
// an armoured fish of the time (an antiarch, like Bothriolepis): a boxy bronze shell with jointed "arm" fins and a soft tail. ~260 px at s = 1
// o.crack 0..1: the shell breaks into flying pieces; o.shine 0..1: a glint across the shell
function armorFish(c, x, y, s, o = {}){ const t = o.t || 0, dir = o.dir || 1, cr = o.crack || 0, wag = Math.sin((o.ph ?? t*7))*.25;
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(s*dir, s);
  c.save(); c.globalAlpha *= 1 - clamp(cr*1.5); c.translate(-30, 4); c.rotate(wag*.4); c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(-70, -24, -120, -4); c.lineTo(-150, -30); c.lineTo(-140, 4); c.lineTo(-150, 34); c.lineTo(-118, 10); c.quadraticCurveTo(-70, 24, 0, 28); c.closePath();
  c.fillStyle = lg(c, 0, -26, 0, 28, [[0, '#7E9364'], [1, '#C9D3A8']]); c.fill(); inkStroke(c, 4, '#3F4A2E', .55); c.restore();
  const pieces = [[[110, 28], [104, -34], [60, -40], [56, 30]], [[60, -40], [26, -64], [-10, -60], [-28, -22], [-26, 30], [56, 30]], [[104, -34], [86, -60], [26, -64], [60, -40]]];
  const fly = [[60, -20, .8], [-40, -50, -1.1], [20, -90, .5]];
  pieces.forEach((pts, i) => { const [fx, fy, fr] = fly[i], k = easeOut(cr); c.save(); c.translate(fx*k*3, fy*k*3 + 160*k*k); c.rotate(fr*k*1.5); c.globalAlpha *= 1 - clamp((cr - .6)*2.5);
    poly(c, pts); c.fillStyle = lg(c, 0, -64, 0, 30, [[0, '#F0D4A0'], [.6, '#C99B5E'], [1, '#A87C46']]); c.fill(); inkStroke(c, 5, '#6A4A26', .75);
    c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.35)'; const r = rng(30 + i); for (let j = 0; j < 8; j++){ c.beginPath(); c.arc(-30 + r()*140, -60 + r()*90, 3 + r()*2, 0, TAU); c.fill(); } c.restore(); c.restore(); });
  if (cr < .3){ c.save(); c.globalAlpha *= 1 - cr/.3;
    for (const sd of [1, -1]){ c.strokeStyle = sd > 0 ? '#B98F57' : '#9C7442'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(70, 22); c.lineTo(110 + sd*6, 56); c.lineTo(150, 50 + Math.sin(t*5 + sd)*10); c.stroke(); }
    for (const ex of [62, 82]){ c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex, -50, 10, 0, TAU); c.fill(); inkStroke(c, 3, '#3F2E1A', .6); c.fillStyle = '#14181C'; c.beginPath(); c.arc(ex + 2, -50, 5, 0, TAU); c.fill(); }
    if (o.shine > 0){ c.save(); poly(c, [[110, 28], [104, -34], [60, -40], [26, -64], [-10, -60], [-28, -22], [-26, 30]]); c.clip(); const u = o.shine; c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(-60 + u*220, -80); c.lineTo(-20 + u*220, -80); c.lineTo(-60 + u*220, 40); c.lineTo(-100 + u*220, 40); c.closePath(); c.fill(); c.restore(); }
    c.restore(); }
  c.restore(); }

// ------------------------------------------------------------ the comparison circle ("It's like …")
// a white-rimmed circle that pops in over a dimmed scene; fn(c, R) draws inside it around (0, 0)
function inset(c, x, y, R, u, fn, o = {}){ if (u <= 0) return; const k = backOut(u);
  c.save(); c.translate(x, y); c.rotate((o.rot ?? -.03)*(1 - clamp(u))); c.scale(k, k);
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, R + 16, 0, TAU); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.fillStyle = o.bg || '#FFF4E2'; c.fillRect(-R, -R, 2*R, 2*R); fn(c, R); c.restore();
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, R + 4, 0, TAU); c.stroke(); c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, R + 13, 0, TAU); c.stroke();
  c.restore(); }
// a pink ring float bobbing in a shark tank, two fins circling it
function poolFloat(c, R, t, k){ c.fillStyle = lg(c, 0, -R, 0, R, [[0, '#DDF6FF'], [1, '#BDEBFA']]); c.fillRect(-R, -R, 2*R, 2*R);
  const wy = -20; c.fillStyle = lg(c, 0, wy, 0, R, [[0, '#4FC3E8'], [1, '#1F7FB8']]); c.beginPath(); c.moveTo(-R, R); c.lineTo(-R, wy); for (let x = -R; x <= R; x += 20) c.lineTo(x, wy + Math.sin(x*.03 + t*4)*6); c.lineTo(R, R); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-R*.82, -R*.6); c.lineTo(-R*.82, R*.6); c.moveTo(R*.82, -R*.6); c.lineTo(R*.82, R*.6); c.stroke();
  const fins = [[Math.sin(t*1.6)*R*.6, Math.cos(t*1.6)], [Math.sin(t*1.6 + 3)*R*.55, Math.cos(t*1.6 + 3)]];
  const fin = ([fx, depth], i) => { if (k <= 0) return; const s = (.8 + .25*depth)*clamp(k*2 - i*.4); if (s <= 0) return; c.save(); c.translate(fx, wy + 30 + depth*14); c.scale(s*(depth > 0 ? 1 : -1), s);
    c.beginPath(); c.moveTo(-40, 10); c.quadraticCurveTo(-10, -30, 14, -92); c.quadraticCurveTo(22, -30, 46, 10); c.closePath(); c.fillStyle = '#5E7383'; c.fill(); inkStroke(c, 5, '#2B3A46', .7); c.restore(); };
  fins.filter(f => f[1] < 0).forEach(fin);
  const by = wy + Math.sin(t*3)*8; c.save(); c.translate(0, by); c.rotate(Math.sin(t*2)*.05); c.scale(1.35, 1.35);
  c.fillStyle = '#FF7FAE'; c.beginPath(); c.ellipse(0, 0, 150, 52, 0, 0, TAU); c.fill(); inkStroke(c, 6, '#9B2D59', .7);
  c.fillStyle = '#7FD8F2'; c.beginPath(); c.ellipse(0, -6, 66, 20, 0, 0, TAU); c.fill(); inkStroke(c, 5, '#9B2D59', .6);
  c.save(); c.beginPath(); c.ellipse(0, 0, 150, 52, 0, 0, TAU); c.clip(); c.fillStyle = '#FFFFFF'; for (const a of [-1.2, -.2, .9, 2.2]){ c.beginPath(); c.ellipse(Math.cos(a)*112, Math.sin(a)*38, 22, 40, a, 0, TAU); c.fill(); } c.restore();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-70, -24, 36, 9, -.2, 0, TAU); c.fill(); c.restore();
  fins.filter(f => f[1] >= 0).forEach(fin); }
// a knight in full armour trying to sprint: heavy, clanking, sweating
function knight(c, R, t, k){ c.fillStyle = lg(c, 0, -R, 0, R, [[0, '#FFF1D6'], [1, '#F6D9A8']]); c.fillRect(-R, -R, 2*R, 2*R); c.fillStyle = '#E8C48A'; c.fillRect(-R, 150, 2*R, R);
  c.strokeStyle = 'rgba(160,110,50,.4)'; c.lineWidth = 8; for (let i = 0; i < 4; i++){ const x = ((-t*240 + i*170) % (2*R + 200)) + R; c.beginPath(); c.moveTo(x - R, 200); c.lineTo(x - R + 60, 200); c.stroke(); }
  const ph = t*9, bob = Math.abs(Math.sin(ph))*14; c.save(); c.translate(-10, 200 - bob); c.rotate(.12); c.scale(1.3, 1.3);
  const steel = lg(c, -60, -300, 60, 0, [[0, '#F2F5F7'], [.5, '#B8C2C9'], [1, '#7D8992']]), line = '#2E3A42';
  const limb = (x0, y0, a1, a2, L1, L2, w) => { const x1 = x0 + Math.sin(a1)*L1, y1 = y0 + Math.cos(a1)*L1, x2 = x1 + Math.sin(a2)*L2, y2 = y1 + Math.cos(a2)*L2;
    c.strokeStyle = line; c.lineWidth = w + 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = '#AEB9C1'; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.fillStyle = '#C9D2D8'; c.beginPath(); c.arc(x1, y1, w*.55, 0, TAU); c.fill(); return [x2, y2]; };
  const s1 = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
  limb(-12, -120, s2*.6, s2*.6 - .5 - Math.max(0, -s2)*.6, 72, 70, 34); limb(-20, -236, -s1*.7, -s1*.7 - .9, 56, 52, 26);
  c.beginPath(); c.roundRect(-58, -260, 116, 150, 30); c.fillStyle = steel; c.fill(); inkStroke(c, 6, line, .8);
  c.strokeStyle = 'rgba(46,58,66,.5)'; c.lineWidth = 5; for (const y of [-200, -150]){ c.beginPath(); c.moveTo(-54, y); c.quadraticCurveTo(0, y + 14, 54, y); c.stroke(); }
  limb(12, -120, s1*.6, s1*.6 - .5 - Math.max(0, -s1)*.6, 72, 70, 36); limb(24, -236, s1*.7, s1*.7 - .9, 56, 52, 28);
  c.save(); c.translate(6, -312); c.beginPath(); c.roundRect(-52, -58, 104, 112, [50, 50, 22, 22]); c.fillStyle = steel; c.fill(); inkStroke(c, 6, line, .8);
  c.fillStyle = '#1D252B'; c.fillRect(-10, -14, 62, 14); c.fillRect(-2, 8, 54, 8); c.fillStyle = '#E64B3C'; c.beginPath(); c.moveTo(-10, -56); c.quadraticCurveTo(-80, -120 + Math.sin(t*12)*8, -110, -70); c.quadraticCurveTo(-60, -80, -14, -46); c.fill(); c.restore();
  c.restore();
  sweat(c, 70, -230, t, k); sweat(c, -110, -150, t + .4, k, 1);
  const cl = (t*2.2) % 1; c.save(); c.globalAlpha = 1 - cl; c.font = `900 54px ${FONTN}`; c.textAlign = 'center'; c.fillStyle = '#FFFFFF'; c.strokeStyle = P.ink; c.lineWidth = 9; c.lineJoin = 'round';
  c.translate(-160, 60 - cl*40); c.rotate(-.15); c.strokeText('CLANK', 0, 0); c.fillText('CLANK', 0, 0); c.restore(); }
// a tin can and a pair of lips trying to open it
function canLips(c, R, t, k){ c.fillStyle = lg(c, 0, -R, 0, R, [[0, '#FFF6E8'], [1, '#FFE2C2']]); c.fillRect(-R, -R, 2*R, 2*R); c.fillStyle = '#E7C9A5'; c.fillRect(-R, 170, 2*R, R);
  const push = Math.max(0, Math.sin(t*7))*16;
  c.save(); c.translate(-30, 60); const cw = 130, ch = 200;
  c.fillStyle = lg(c, -cw, 0, cw, 0, [[0, '#9AA6AF'], [.3, '#EEF2F4'], [.6, '#C2CBD1'], [1, '#7E8A93']]); c.fillRect(-cw, -ch/2, 2*cw, ch);
  c.fillStyle = '#E64B3C'; c.fillRect(-cw, -40, 2*cw, 90); c.fillStyle = '#FFF4E2'; c.fillRect(-cw, -4, 2*cw, 18);
  c.fillStyle = '#B9C3C9'; c.beginPath(); c.ellipse(0, ch/2, cw, 32, 0, 0, Math.PI); c.fill(); inkStroke(c, 6, '#3A444B', .7);
  c.beginPath(); c.rect(-cw, -ch/2, 2*cw, ch); inkStroke(c, 6, '#3A444B', .7);
  c.fillStyle = lg(c, 0, -ch/2 - 32, 0, -ch/2 + 32, [[0, '#F4F7F8'], [1, '#A8B3BA']]); c.beginPath(); c.ellipse(0, -ch/2, cw, 32, 0, 0, TAU); c.fill(); inkStroke(c, 6, '#3A444B', .7);
  c.strokeStyle = 'rgba(58,68,75,.5)'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -ch/2, cw*.8, 24, 0, 0, TAU); c.stroke(); c.restore();
  c.save(); c.translate(120 - push*.4, -118 + push); c.rotate(-.5);
  c.fillStyle = '#E8546A'; c.beginPath(); c.moveTo(-110, 0); c.quadraticCurveTo(-60, -70, -10, -36); c.quadraticCurveTo(0, -44, 10, -36); c.quadraticCurveTo(60, -70, 110, 0); c.quadraticCurveTo(0, 18, -110, 0); c.fill(); inkStroke(c, 6, '#8E2236', .8);
  c.fillStyle = '#D63E58'; c.beginPath(); c.moveTo(-110, 0); c.quadraticCurveTo(0, 22, 110, 0); c.quadraticCurveTo(60, 70, 0, 66); c.quadraticCurveTo(-60, 70, -110, 0); c.fill(); inkStroke(c, 6, '#8E2236', .8);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-40, -30, 22, 8, -.3, 0, TAU); c.fill(); c.restore();
  c.save(); c.strokeStyle = P.ink; c.lineWidth = 7; c.lineCap = 'round'; c.globalAlpha = .6 + .4*Math.sin(t*14); for (const [a, r0] of [[-2.2, 150], [-1.7, 160], [-1.2, 150]]){ c.beginPath(); c.moveTo(60 + Math.cos(a)*r0, -100 + Math.sin(a)*r0); c.lineTo(60 + Math.cos(a)*(r0 + 40), -100 + Math.sin(a)*(r0 + 40)); c.stroke(); } c.restore();
  sweat(c, 190, -190, t, k, 1); }

// ------------------------------------------------------------ CLEVELAND, 1965: the highway dig
// a person, side view facing right; (x, y) = feet; ~330 px tall at s = 1. o: run 0..1, ph, carry (holds a fossil plate), face ('n'|'wow'|'strain'), hat, shirt, dir
function person(c, x, y, s, o = {}){ const t = o.t || 0, dir = o.dir || 1, run = o.run || 0, ph = o.ph ?? t*12, skin = '#F2C49C', line = '#3A2A20';
  c.save(); c.translate(x, y - Math.abs(Math.sin(ph))*18*run); c.scale(s*dir, s); c.rotate(.12*run);
  const leg = (a, col) => { const k = Math.sin(ph + a)*run, x1 = Math.sin(k*.9)*60, y1 = -88, x2 = x1 + Math.sin(k*.9 - .6 - Math.max(0, -k)*.9)*70, y2 = 0 - Math.max(0, Math.cos(ph + a))*30*run;
    c.strokeStyle = col; c.lineWidth = 30; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -170); c.lineTo(x1, y1 - 80*0 + 0); c.lineTo(x2, y2 - 6); c.stroke(); c.fillStyle = '#3A2A20'; c.beginPath(); c.ellipse(x2 + 12, y2 - 6, 24, 12, 0, 0, TAU); c.fill(); };
  leg(Math.PI, '#2F4A6E'); leg(0, '#3D5A80');
  const arm = (a, col) => { const k = Math.sin(ph + a)*run; c.strokeStyle = col; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -270);
    if (o.carry){ c.lineTo(46, -220); c.lineTo(86, -238); } else { c.lineTo(Math.sin(-k*.9)*50, -200); c.lineTo(Math.sin(-k*.9)*50 + 30, -150 - Math.max(0, k)*30); } c.stroke(); };
  arm(0, '#E4B48C');
  c.beginPath(); c.roundRect(-40, -292, 80, 140, 26); c.fillStyle = o.shirt || '#F7F3EA'; c.fill(); inkStroke(c, 5, line, .55);
  if (o.carry){ c.save(); c.translate(96, -240); c.rotate(-.15); poly(c, [[-50, -70], [40, -84], [62, 10], [-30, 40]]); c.fillStyle = lg(c, 0, -80, 0, 40, [[0, '#E2D7C2'], [1, '#A89A80']]); c.fill(); inkStroke(c, 5, '#5E5240', .7);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (const [px, py] of [[-20, -40], [10, -30], [30, -10], [-6, 0]]){ c.beginPath(); c.arc(px, py, 5, 0, TAU); c.fill(); } c.restore(); }
  arm(Math.PI, skin);
  c.save(); c.translate(6, -330); c.fillStyle = skin; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); inkStroke(c, 5, line, .5);
  c.fillStyle = '#4A3426'; c.beginPath(); c.moveTo(-42, -2); c.quadraticCurveTo(-44, -46, 0, -46); c.quadraticCurveTo(40, -48, 44, -14); c.quadraticCurveTo(10, -30, -14, -16); c.quadraticCurveTo(-24, -6, -42, -2); c.fill();
  if (o.hat){ c.fillStyle = '#FFC93C'; c.beginPath(); c.arc(0, -16, 44, Math.PI, TAU); c.fill(); c.fillRect(-50, -18, 104, 10); inkStroke(c, 4, '#8A6410', .6); }
  c.fillStyle = '#2A1E16'; c.beginPath(); c.arc(22, -4, 5, 0, TAU); c.fill();
  c.strokeStyle = '#2A1E16'; c.lineWidth = 4; c.beginPath(); if (o.face === 'wow'){ c.arc(26, 18, 8, 0, TAU); } else if (o.face === 'strain'){ c.moveTo(14, 20); c.lineTo(34, 18); } else { c.arc(24, 12, 10, .2, 1.6); } c.stroke();
  c.fillStyle = skin; c.beginPath(); c.ellipse(-8, 4, 8, 11, 0, 0, TAU); c.fill(); c.restore();
  c.restore(); }
function excavator(c, x, y, s, o = {}){ const t = o.t || 0, dg = o.dig || 0, line = '#3A2E10';
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#3A3F44'; c.beginPath(); c.roundRect(-190, -70, 380, 70, 35); c.fill(); c.fillStyle = '#6B7177'; for (let i = 0; i < 5; i++){ c.beginPath(); c.arc(-140 + i*70, -35, 22, 0, TAU); c.fill(); }
  c.fillStyle = '#F2B81C'; c.beginPath(); c.roundRect(-170, -200, 300, 130, 16); c.fill(); inkStroke(c, 6, line, .7);
  c.fillStyle = '#F2B81C'; c.beginPath(); c.roundRect(-40, -320, 140, 130, 14); c.fill(); inkStroke(c, 6, line, .7); c.fillStyle = '#BFE7F5'; c.beginPath(); c.roundRect(-20, -300, 100, 70, 8); c.fill();
  c.fillStyle = '#2A2A2A'; c.fillRect(-150, -240, 26, 44);
  const a1 = lerp(-.9, -.35, dg), a2 = lerp(1.2, 2.0, dg); c.save(); c.translate(110, -170); c.rotate(a1); c.fillStyle = '#E5A912'; c.beginPath(); c.roundRect(0, -24, 300, 48, 20); c.fill(); inkStroke(c, 6, line, .7);
  c.translate(300, 0); c.rotate(a2); c.beginPath(); c.roundRect(0, -18, 220, 36, 16); c.fill(); inkStroke(c, 6, line, .7);
  c.translate(220, 0); c.rotate(lerp(.4, -.5, dg)); c.fillStyle = '#C98E0E'; c.beginPath(); c.moveTo(-10, -30); c.lineTo(90, -40); c.quadraticCurveTo(110, 30, 40, 70); c.lineTo(-10, 30); c.closePath(); c.fill(); inkStroke(c, 6, line, .7);
  c.fillStyle = '#DDDDDD'; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(90 - i*4, -40 + i*22); c.lineTo(116 - i*4, -30 + i*22); c.lineTo(94 - i*4, -24 + i*22); c.fill(); } c.restore();
  c.restore(); }
function roller(c, x, y, s, o = {}){ const t = o.t || 0, line = '#4A2A10';
  c.save(); c.translate(x, y); c.scale(s, s);
  const sp = t*6; c.fillStyle = '#5B6168'; c.beginPath(); c.arc(-150, -110, 110, 0, TAU); c.fill(); inkStroke(c, 6, '#22262A', .8); c.strokeStyle = '#8A9097'; c.lineWidth = 6; for (let i = 0; i < 4; i++){ const a = sp + i*Math.PI/2; c.beginPath(); c.moveTo(-150, -110); c.lineTo(-150 + Math.cos(a)*90, -110 + Math.sin(a)*90); c.stroke(); }
  c.fillStyle = '#F28C28'; c.beginPath(); c.roundRect(-110, -260, 280, 150, 18); c.fill(); inkStroke(c, 6, line, .7); c.fillStyle = '#E07514'; c.fillRect(-240, -250, 140, 40);
  c.fillStyle = '#2A2A2A'; c.beginPath(); c.arc(120, -70, 70, 0, TAU); c.fill(); c.fillStyle = '#777'; c.beginPath(); c.arc(120, -70, 26, 0, TAU); c.fill();
  c.fillStyle = '#3A3A3A'; c.fillRect(40, -380, 14, 120); c.fillStyle = '#F28C28'; c.fillRect(-20, -400, 160, 18);
  for (let i = 0; i < 3; i++){ const u = (t*1.2 + i/3) % 1; c.fillStyle = `rgba(90,90,95,${.6*(1 - u)})`; c.beginPath(); c.arc(-60 - u*40, -300 - u*200, 20 + u*40, 0, TAU); c.fill(); }
  c.restore(); }
function roadSign(c, x, y, s, u){ if (u <= 0) return; const k = backOut(u); c.save(); c.translate(x, y); c.scale(s*k, s*k);
  c.fillStyle = '#7A7F84'; c.fillRect(-150, 0, 16, 260); c.fillRect(134, 0, 16, 260);
  c.fillStyle = '#1E7A46'; c.beginPath(); c.roundRect(-230, -150, 460, 170, 18); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.beginPath(); c.roundRect(-218, -138, 436, 146, 12); c.stroke();
  c.font = `900 70px ${FONTN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('CLEVELAND', 0, -32);
  c.save(); c.translate(0, -200); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-60, -50); c.lineTo(60, -50); c.quadraticCurveTo(70, 40, 0, 66); c.quadraticCurveTo(-70, 40, -60, -50); c.fill();
  c.fillStyle = '#2350A8'; c.beginPath(); c.moveTo(-52, -18); c.lineTo(52, -18); c.quadraticCurveTo(60, 36, 0, 56); c.quadraticCurveTo(-60, 36, -52, -18); c.fill(); c.fillStyle = '#D6303A'; c.fillRect(-52, -44, 104, 24);
  c.fillStyle = '#FFFFFF'; c.font = `900 46px ${FONTN}`; c.fillText('71', 0, 16); c.restore(); c.restore(); }
// the cross-section: soil on top, layers of black shale below ground level gy, the fossil head plates inside at (fx, fy)
function strata(c, t, gy, o = {}){
  c.fillStyle = '#8C6A48'; c.fillRect(-3000, gy, 9000, 90);
  const cols = ['#45434B', '#3A3940', '#504E57', '#3E3C44', '#5A5862'];
  for (let i = 0; i < 12; i++){ c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(-3000, gy + 90 + i*110); for (let x = -3000; x <= 6000; x += 200) c.lineTo(x, gy + 90 + i*110 + Math.sin(x*.003 + i)*14); c.lineTo(6000, gy + 3000); c.lineTo(-3000, gy + 3000); c.closePath(); c.fill(); }
  c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 3; for (let i = 0; i < 24; i++){ c.beginPath(); for (let x = -3000; x <= 6000; x += 200) c.lineTo(x, gy + 130 + i*55 + Math.sin(x*.004 + i*.7)*8); c.stroke(); }
}
function grass(c, gy, t){ c.fillStyle = '#7CC26A'; c.fillRect(-3000, gy - 20, 9000, 40); c.strokeStyle = '#5FA650'; c.lineWidth = 6; c.lineCap = 'round'; const r = rng(4); c.beginPath();
  for (let i = 0; i < 90; i++){ const x = -600 + r()*2400; c.moveTo(x, gy - 10); c.lineTo(x + 6 + Math.sin(t*2 + i)*3, gy - 34 - r()*14); } c.stroke(); }
function sky60s(c, t, gy){ c.fillStyle = lg(c, 0, gy - 1800, 0, gy, [[0, '#9ED8F5'], [1, '#FFF1D2']]); c.fillRect(-3000, gy - 5000, 9000, 5000);
  soft(c, 820, gy - 950, 300, 'rgba(255,248,220,.9)'); c.fillStyle = '#FFF6DA'; c.beginPath(); c.arc(820, gy - 950, 90, 0, TAU); c.fill();
  // Cleveland's skyline far away (the Terminal Tower in the middle)
  c.fillStyle = 'rgba(120,140,165,.55)'; for (const [x, w, h] of [[-80, 90, 260], [20, 70, 340], [100, 100, 220], [380, 60, 300], [450, 110, 240], [700, 80, 280], [790, 120, 200], [1000, 90, 260]]) c.fillRect(x, gy - 120 - h, w, h + 120);
  c.beginPath(); c.moveTo(560, gy - 120); c.lineTo(560, gy - 520); c.lineTo(590, gy - 560); c.lineTo(600, gy - 640); c.lineTo(610, gy - 560); c.lineTo(640, gy - 520); c.lineTo(640, gy - 120); c.fill();
  c.fillStyle = '#9DB98A'; c.beginPath(); c.moveTo(-3000, gy); for (let x = -3000; x <= 6000; x += 150) c.lineTo(x, gy - 90 - Math.sin(x*.004)*50); c.lineTo(6000, gy); c.closePath(); c.fill(); }

// ===================================================================== THE MORPH through the video (absolute voice time)
const PLATE_T = [19.51, 19.79, 20.18, 20.27, 20.55];
function stage(t){ return {
  len: clamp((popIn(t, 11.25, .25) + popIn(t, 11.68, .25) + popIn(t, 12.03, .3))/3, 0, 1.06),
  armor: PLATE_T.reduce((a, t0) => a + clamp((t - t0)/.2)*.2, 0), mouth: seg(t, 28.13, 28.4), blades: seg(t, 40.13, 40.55),
  dark: .22*seg(t, 11.25, 12.4) + .33*seg(t, 19.51, 20.8) + .15*seg(t, 28.13, 28.6) + .3*seg(t, 40.13, 40.9)}; }
// a quick open-and-shut of the jaws: open from a over da, shut from b over db
const opn = (t, a, da, b, db) => tin(t, a, da)*(1 - tin(t, b, db));
const TOTAL = 59.9, SURF = 600;
const AMM = t => [[150, 820, .55, popIn(t, 1.95, .35)], [960, 700, .45, popIn(t, 2.15, .35)]];
// the mouth of the fish in world space
const mouthAt = (x, y, s, m, dir = 1) => { const g = geo({...F0, ...m}); return [x + (g.NX + 4)*s*dir, y + g.mY*s]; };

// ---- the last shot (= frame 0): Dunkleosteus, jaws open, and the shark fleeing behind it. h ∈ [-1.4, 0] is the story time of the shot
function heroWorld(c, h, t){
  const u = clamp((h + 1.4)/1.4);
  sea(c, t, {gy: 1850, amm: [[930, 560, .42, 1]]});
  soft(c, 560, 880, 820, 'rgba(255,255,250,.75)');
  shark(c, lerp(460, 250, easeOut(u)), lerp(820, 700, u), .4, {t, dir: -1, eye: 'wide', sweat: 1, chip: true, ph: t*16, rot: .1});
  bubbles(c, t, 650, 1300, 12, 700, 1000, 9);
  fish(c, 640, 1090, .94, F1, {t, eye: 'angry', gape: lerp(.2, .9, ease(u/.85)), look: [.6, -.2], rot: -.06, ph: t*6});
}
function hero(c, h, t){ c.save(); cam(c, h, [[-1.4, 520, 1000, .98, .02], [0, 560, 1010, 1.16, -.025]]); heroWorld(c, h, t); c.restore();
  // a deeper grade on the last shot (= frame 0): the water darkens towards the bottom and the edges, so the hero reads with contrast
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = lg(c, 0, 600, 0, H, [[0, 'rgba(6,40,74,0)'], [1, 'rgba(6,40,74,.85)']]); c.fillRect(0, 0, W, H); c.restore(); vig(c, .6, '4,28,52'); }

// ---- 0–2.64 "If your goldfish had to survive in a prehistoric sea" — 0–0.5: the last shot rewinding (VHS); then the goldfish falls out of
//      the sky, big and centred, screaming, splashes into the sea at 0.95 (the crash of the 'drop' sound), sinks, looks around; on
//      "prehistoric" sea lilies, horn corals and ammonoids grow in around it and the camera pulls back to the whole sea on "sea"
function fallY(t){ if (t < .95){ const u = (t - .5)/.45; return -300 + 900*u*u; } if (t < 1.6) return 600 + 400*easeOut((t - .95)/.65); return 1000 + Math.sin((t - 1.6)*2.5)*14; }
function splash(c, x, y, t, t0){ const u = (t - t0)/.9; if (u < 0 || u > 1) return; const r = rng(23);
  c.save(); c.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 22; i++){ const a = -Math.PI*(.12 + .76*r()), v = 700 + r()*900, tt = u*.9, px = x + Math.cos(a)*v*tt, py = y + Math.sin(a)*v*tt + 1400*tt*tt;
    if (py > y + 20) continue; c.globalAlpha = 1 - u; c.beginPath(); c.arc(px, py, 10 + r()*16, 0, TAU); c.fill(); }
  c.globalAlpha = 1 - u; c.strokeStyle = '#FFFFFF'; c.lineWidth = 16*(1 - u) + 3; c.beginPath(); c.ellipse(x, y, 160 + 500*easeOut(u), 30 + 60*easeOut(u), 0, 0, TAU); c.stroke(); c.restore(); }
S.sOpen = (c, t) => {
  if (t < .5){ hero(c, -2.8*t, t); FX.vhsRewind(c, t, t < .42 ? 1 : 1 - (t - .42)/.08); flash(c, t, .44, .45, .1); return; }
  const fy = fallY(t), air = t < .95, k = seg(t, 1.88, 2.64);
  const cy0 = air ? fy + 40 : lerp(fallY(.95) + 40, 1000, easeOut((t - .95)/.5)), cx = 540, cy = lerp(cy0, 1180, k), z = lerp(1, .74, k);
  c.save(); cam(c, t, [[0, cx, cy, z, air ? .03*Math.sin(t*9) : 0]], {p: [[.95, .1]], sh: [[.95, 30]]});
  sea(c, t, {gy: 1800, surf: SURF, life: tin(t, 1.88, .7), amm: AMM(t)});
  if (air){ const r = rng(3); c.save(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineCap = 'round'; for (let i = 0; i < 12; i++){ const xx = 330 + r()*420, L = 160 + r()*300, yy = fy - 260 - r()*260; c.lineWidth = 6 + r()*8; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy - L); c.stroke(); } c.restore();
    c.save(); c.fillStyle = 'rgba(120,200,255,.85)'; for (let i = 0; i < 9; i++){ const a = i*.7, d = 230 + (i % 3)*50; c.beginPath(); c.arc(600 + Math.cos(a)*d, fy - 40 + Math.sin(a)*d*.7 - (t - .5)*120, 11 + (i % 2)*6, 0, TAU); c.fill(); } c.restore(); }
  else bubbles(c, t, 560, fy + 60, 14, 380, 700, 4, 1 - tin(t, 2.0, .4));
  const rot = air ? .7 + Math.sin(t*22)*.08 : .7*(1 - easeOut((t - .95)/.6)), shiver = t > 1.07 && t < 1.88 ? Math.sin(t*46)*4 : 0;
  fish(c, 600 + shiver, fy, 1.45, F0, {t, eye: 'wide', gape: air ? .95 : .5*(1 - tin(t, 1.3, .3)) + .35*bump(t, 1.76, .5), rot, look: air ? [.2, .7] : [Math.sin(t*3.5)*.9, -.1], swim: air ? 2.4 : 1.3, ph: t*(air ? 18 : 11)});
  if (t > 1.88){ const u = (t - 2.64)/2.4; shark(c, lerp(-150, 1700, u), 760, .6, {t, eye: 'hungry'}); shark(c, lerp(1350, -300, u), 1400, .75, {t, dir: -1, eye: 'angry'}); }
  splash(c, 560, SURF, t, .95);
  c.restore();
  vig(c, .25);
  flash(c, t, .95, .5, .2);
};
// ---- 2.64–5.04 "it would turn into Dunkleosteus" — two sharks circle; the goldfish spins round on "turn", green sparks swirl on "into",
//      and on "Dunkleosteus" the giant green ghost of the final form blooms around it while the camera pulls far back (the promise)
const GF = [600, 1000, 1.2], GG = [750, 1000, 2.4];
S.sTurn = (c, t) => {
  const k = tin(t, 3.80, .2);
  c.save(); cam(c, t, [[2.64, 540, 1180, .74, 0], [3.17, 560, 1060, .9, .02], [3.62, 600, 1010, 1.08, -.02], [3.80, 600, 1010, 1.1], [4.3, 610, 1000, .5, 0, 'o'], [5.04, 610, 1000, .54, .01]], {p: [[3.40, .06], [3.80, .14]], sh: [[3.82, 14]]});
  sea(c, t, {gy: 1800, surf: SURF, life: 1, amm: AMM(t)});
  const u = (t - 2.64)/2.4;
  shark(c, lerp(-150, 1700, u), 760, .6, {t, eye: k > .5 ? 'wide' : 'hungry', sweat: k*.8});
  shark(c, lerp(1350, -300, u), 1400, .75, {t, dir: -1, eye: k > .5 ? 'wide' : 'angry', sweat: k*.8});
  ghost(c, GG[0], GG[1], GG[2]*(.8 + .2*popIn(t, 3.80, .45)), k, {t, alpha: .45});
  const spin = Math.cos(seg(t, 3.40, 3.66)*TAU);
  c.save(); c.translate(GF[0] - 75*GF[2], GF[1]); c.scale(Math.abs(spin) < .08 ? .08*Math.sign(spin || 1) : spin, 1); c.translate(-(GF[0] - 75*GF[2]), -GF[1]);
  fish(c, GF[0], GF[1], GF[2], F0, {t, eye: 'wide', look: t > 3.8 ? [-.8, -.3] : [.5, 0], gape: .4*bump(t, 3.85, .6)});
  c.restore();
  if (t > 3.62 && t < 4.2){ const r = rng(8); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++){ const a = r()*TAU + t*7, d = 120 + r()*160 + (t - 3.62)*300; soft(c, GF[0] - 60 + Math.cos(a)*d, GF[1] + Math.sin(a)*d*.6, 26, 'rgba(92,242,106,.9)'); } c.restore(); }
  ring(c, GF[0] - 80, GF[1], t, 3.80, 1200, '92,242,106', .6, 30);
  c.restore();
  vig(c, .25);
  flash(c, t, 3.80, .4, .25, '200,255,200');
};
// ---- 5.04–6.46 "Problem one" — the camera pushes back in to the goldfish inside the ghost; a big shark sweeps across the foreground
S.sP1 = (c, t) => {
  c.save(); cam(c, t, [[5.04, 610, 1000, .54, .01], [5.45, 560, 1000, .8, -.02, 'o'], [6.46, 520, 1000, 1.05, .02]], {p: [[5.45, .08]]});
  sea(c, t, {gy: 1800, surf: SURF, life: 1, amm: AMM(t)});
  ghost(c, GG[0], GG[1], GG[2], 1, {t, alpha: .4});
  fish(c, GF[0], GF[1], GF[2], F0, {t, eye: t > 5.6 ? 'sad' : 'wide', look: [-.6, .3], gape: .3*bump(t, 5.9, .4)});
  shark(c, lerp(2200, -1200, seg(t, 5.2, 6.1)), 1250, 1.7, {t, dir: -1, eye: 'angry', ph: t*12});
  c.restore();
  vig(c, .25);
};
// ---- 6.46–10.73 "your goldfish is ten centimeters, and the sharks here grow to two meters. It's a snack." — close on the goldfish with a
//      ruler and "10 CM"; the camera pulls back on "the sharks" to a shark many times its size with "2 M"; on "snack" a plate, a fork and a knife
const G1 = [430, 1000, .55], SK = [760, 1420, 1.55];
function ruler(c, x0, x1, y, u){ if (u <= 0) return; const k = backOut(u); c.save(); c.translate((x0 + x1)/2, y + (1 - clamp(u))*120); c.scale(1, k);
  const w = x1 - x0; c.fillStyle = '#FFD23F'; c.beginPath(); c.roundRect(-w/2 - 10, -26, w + 20, 52, 8); c.fill(); inkStroke(c, 5, '#8A6410', .8);
  c.strokeStyle = '#6E4E0A'; c.lineWidth = 3; for (let i = 0; i <= 10; i++){ const xx = -w/2 + w*i/10; c.beginPath(); c.moveTo(xx, -26); c.lineTo(xx, i % 5 ? -10 : 2); c.stroke(); } c.restore(); }
function plate(c, x, y, s, u){ if (u <= 0) return; const k = backOut(u); c.save(); c.translate(x, y); c.scale(s*k, s*k);
  c.strokeStyle = '#9AA6AE'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(-210, 40); c.lineTo(-210, -150); c.stroke(); c.beginPath(); c.moveTo(210, 40); c.lineTo(210, -150); c.stroke();
  c.lineWidth = 6; for (const dx of [-226, -210, -194]){ c.beginPath(); c.moveTo(dx, -150); c.lineTo(dx, -210); c.stroke(); } c.fillStyle = '#B8C2C8'; c.beginPath(); c.ellipse(210, -190, 20, 60, 0, 0, TAU); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, 40, 170, 34, 0, 0, TAU); c.fill(); inkStroke(c, 5, '#7E8A92', .7); c.strokeStyle = 'rgba(126,138,146,.5)'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 36, 120, 20, 0, 0, TAU); c.stroke(); c.restore(); }
function sizeWorld(c, t, o = {}){
  sea(c, t, {gy: 2050, life: 1, seed: 14});
  const sx = SK[0] - 80*seg(t, 9.8, 10.4) + (o.back || 0);
  shark(c, sx, SK[1], SK[2], {t, dir: -1, eye: o.sharkEye || (t > 9.8 ? 'hungry' : 'n'), gape: t > 9.8 && t < 10.73 ? .45 + .15*Math.sin(t*8) : 0, ph: t*5, swim: .6, sweat: o.sweat || 0});
  return sx;
}
S.sSize = (c, t) => {
  c.save(); cam(c, t, [[6.46, 392, 1000, 2.4, .02], [6.97, 392, 1010, 2.2, -.02], [7.74, 400, 1020, 2.0], [8.1, 640, 1220, .62, 0, 'o'], [9.8, 660, 1230, .6, .02], [10.2, 470, 1080, 1.05, -.02, 'o'], [10.73, 460, 1080, 1.1, 0]],
    {p: [[6.64, .06], [7.85, .08], [8.77, .08], [9.97, .1]]});
  const sx = sizeWorld(c, t);
  measure(c, sx - 374*SK[2], sx + 440*SK[2], SK[1] + 175, tin(t, 8.48, .5), {w: 16});
  plate(c, G1[0] - 40, G1[1] + 40, .95, popIn(t, 9.97, .3));
  fish(c, G1[0], G1[1], G1[2], F0, {t, eye: t > 7.9 ? 'wide' : 'n', look: t > 7.9 ? [.4, .8] : [.6, 0], gape: .3*bump(t, 10.0, .4), sweat: tin(t, 9.9, .3)});
  ruler(c, G1[0] - 315*G1[2], G1[0] + 165*G1[2], G1[1] + 100, tin(t, 6.64, .3)*(1 - tin(t, 7.85, .15)));
  c.restore();
  vig(c, .25);
  num(c, '10 CM', 540, 560, 170, tin(t, 6.64, .2)*(1 - tin(t, 7.74, .1)), {rot: -.04});
  num(c, '2 M', 540, 1560, 190, tin(t, 8.77, .2)*(1 - tin(t, 9.8, .1)), {rot: .04});
};
// ---- 10.73–14.88 "So it grows forty times longer, up to four meters. Its growth spurt." — the goldfish grows in three pops (forty / times /
//      longer) into a long fish twice the shark's length, filling its ghost; "×40", then a "4 M" arrow above it; it flexes on "growth spurt"
const GS3 = 3.0, GC3 = [600, 880];
function growS(t){ return t < 11.25 ? G1[2]*(1 + .08*bump(t, 10.95, .25)) : t < 11.68 ? lerp(G1[2], 1.0, popIn(t, 11.25, .22)) : t < 12.03 ? lerp(1.0, 1.75, popIn(t, 11.68, .22)) : lerp(1.75, GS3, popIn(t, 12.03, .3)); }
S.sGrow = (c, t) => {
  const s = growS(t), st = stage(t), gk = clamp((s - G1[2])/(GS3 - G1[2])), L = Math.min(1, st.len);
  const vx = lerp(G1[0] - 75*G1[2], GC3[0], gk), vy = lerp(G1[1], GC3[1], gk), fx = vx + lerp(75, 100, L)*s, flex = 1 + .05*bump(t, 13.98, .35);
  c.save(); cam(c, t, [[10.73, 430, 1060, 1.25, -.02], [10.95, 420, 1050, 1.3], [11.25, 440, 1040, 1.0, .02, 'o'], [11.68, 520, 1040, .62, -.02, 'o'], [12.03, 600, 980, .4, 0, 'o'], [12.48, 600, 960, .38], [13.81, 610, 950, .4, .02], [14.88, 600, 950, .42, 0]],
    {p: [[10.95, .06], [11.25, .1], [11.68, .1], [12.03, .12], [13.98, .1]], sh: [[12.03, 16]]});
  sizeWorld(c, t, {back: 260*seg(t, 13.9, 14.6), sharkEye: t > 12.1 ? 'wide' : 'hungry', sweat: tin(t, 12.2, .3)});
  measure(c, SK[0] - 374*SK[2] + 260*seg(t, 13.9, 14.6), SK[0] + 440*SK[2] + 260*seg(t, 13.9, 14.6), SK[1] + 175, 1, {w: 16});
  ghost(c, GC3[0] + 100*GS3, GC3[1], GS3, tin(t, 11.6, .4), {t, alpha: .32});
  fish(c, fx, vy, s*flex, {len: L, dark: st.dark}, {t, eye: t > 13.81 ? 'happy' : t > 11.2 ? 'wide' : 'n', gape: .3*bump(t, 12.03, .4), swim: .8});
  measure(c, GC3[0] - 435*GS3, GC3[0] + 440*GS3, GC3[1] - 650, tin(t, 12.48, .5), {w: 30});
  c.restore();
  vig(c, .25);
  num(c, '×40', 540, 560, 240, tin(t, 11.25, .2)*(1 - tin(t, 12.45, .1)), {rot: -.05});
  num(c, '4 M', 540, 520, 200, tin(t, 12.73, .2)*(1 - tin(t, 13.75, .1)), {rot: .04});
  flash(c, t, 12.03, .25, .18);
};
// ---- 14.88–18.98 "But big and slow is easy to bite. It's a pool float in a shark tank." — the long fish drifts slowly (its ghost shows
//      what it still lacks); two sharks dart in and bite it on "easy" and "bite"; then the comparison circle: a pool float with fins circling
const BF = [640, 1000, 1.0];
function bigFish(c, t, o = {}){ const st = stage(t); fish(c, BF[0] + (o.dx || 0), BF[1] + (o.dy || 0), BF[2], st, {t, ph: t*(o.fast || 2.6), swim: o.swim ?? .5, ...o}); return st; }
S.sBite = (c, t) => {
  const a1 = seg(t, 15.95, 16.3), a2 = seg(t, 16.3, 16.6), hit1 = t > 16.3, hit2 = t > 16.6, jolt = (hit1 ? Math.exp(-(t - 16.3)*6)*Math.sin((t - 16.3)*40) : 0) + (hit2 ? Math.exp(-(t - 16.6)*6)*Math.sin((t - 16.6)*40) : 0);
  c.save(); cam(c, t, [[14.88, 560, 1000, 1.0, -.02], [15.39, 600, 1010, 1.05, .02], [16.01, 580, 1000, .98, 0], [16.6, 600, 1010, 1.06, -.03, 'o'], [17.16, 600, 1000, 1.0, 0], [18.98, 590, 1000, 1.02, .01]],
    {p: [[15.12, .05], [16.3, .1], [16.6, .12]], sh: [[16.3, 18], [16.6, 22]]});
  sea(c, t, {gy: 1850, life: 1, seed: 21});
  ghost(c, BF[0] + (t - 14.88)*20, BF[1], BF[2], 1, {t, alpha: .3});
  bigFish(c, t, {dx: (t - 14.88)*20, dy: jolt*14, eye: hit1 ? 'cross' : t > 15.39 ? 'tired' : 'n', gape: hit1 ? .5 : 0, marks: [[-180, -40, tin(t, 16.3, .1)], [100, 60, tin(t, 16.6, .1)]], swim: .35});
  shark(c, lerp(-700, 300, a1) - (hit1 ? 30*Math.sin((t - 16.3)*20)*Math.exp(-(t - 16.3)*3) : 0), 930 + 30*jolt, .5, {t, eye: 'angry', gape: a1 < 1 ? .9*a1 : .15, ph: t*14, rot: .15});
  shark(c, lerp(1800, 960, a2) + (t - 14.88)*20, 1110 + 30*jolt, .5, {t, dir: -1, eye: 'angry', gape: a2 < 1 ? .9*a2 : .15, ph: t*14, rot: .12});
  sparks(c, 500, 950, t, 16.3, 9, 180, '255,120,100', 5); sparks(c, 780, 1070, t, 16.6, 9, 180, '255,120,100', 6);
  c.restore();
  vig(c, .25);
  flash(c, t, 16.6, .3, .15, '255,80,80');
  shade(c, .5*tin(t, 17.1, .2));
  inset(c, 540, 900, 330, tin(t, 17.16, .3), (g, R) => poolFloat(g, R, t, tin(t, 18.05, .4)));
};
// ---- 18.98–23.27 "So its head grows a shell of bone, up to five centimeters thick. Its helmet." — close on the head; five bone plates pop on
//      one per beat (clank); a circle shows a slab of the bone with a gauge and "5 CM"; then a shark bites the head and bounces off with sparks
const HF = [500, 1050, 1.0];
function slab(c, R, t, u){ c.fillStyle = lg(c, 0, -R, 0, R, [[0, '#DDF3FA'], [1, '#B9E3F0']]); c.fillRect(-R, -R, 2*R, 2*R);
  c.save(); c.translate(-30, 40); c.beginPath(); c.roundRect(-260, -70, 440, 140, 30); c.fillStyle = lg(c, 0, -70, 0, 70, [[0, '#F1F4F5'], [.5, '#C3CDD3'], [1, '#93A1AA']]); c.fill(); inkStroke(c, 6, P.seam, .8);
  c.save(); c.clip(); const r = rng(5); c.fillStyle = 'rgba(80,95,105,.35)'; for (let i = 0; i < 70; i++){ c.beginPath(); c.ellipse(-250 + r()*430, -60 + r()*120, 4 + r()*7, 3 + r()*5, r()*3, 0, TAU); c.fill(); } c.restore();
  const k = easeOut(u); c.strokeStyle = '#FFC93C'; c.fillStyle = '#FFC93C'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(225, -70); c.lineTo(225, -70 + 140*k); c.stroke();
  for (const yy of [-70, -70 + 140*k]){ c.beginPath(); c.moveTo(195, yy); c.lineTo(255, yy); c.stroke(); } c.restore(); }
S.sHelmet = (c, t) => {
  const st = stage(t), bite = seg(t, 22.35, 22.66), hit = t > 22.66, back = hit ? easeOut(tin(t, 22.66, .4)) : 0;
  c.save(); cam(c, t, [[18.98, 640, 1010, 1.25, .02], [19.22, 700, 1000, 1.65, -.02, 'o'], [20.55, 700, 1000, 1.75, .02], [20.82, 690, 1010, 1.6], [22.35, 640, 1010, 1.15, -.02, 'o'], [22.66, 660, 1010, 1.2, .02], [23.27, 650, 1000, 1.12, 0]],
    {p: [[19.22, .06], ...PLATE_T.map(x => [x, .07]), [22.66, .14]], sh: [[22.66, 26]]});
  sea(c, t, {gy: 1850, life: 1, seed: 21});
  ghost(c, HF[0], HF[1], HF[2], 1, {t, alpha: .25*(1 - st.armor)});
  fish(c, HF[0], HF[1], HF[2], st, {t, ph: t*2.6, swim: .4, eye: hit && t < 23.0 ? 'angry' : t > 19.5 ? 'wide' : 'n', look: [.6, -.3]});
  const N = [HF[0] + 330, HF[1] - 20];
  PLATE_T.forEach((t0, i) => { const p = [[N[0] - 150, N[1] - 110], [N[0] - 60, N[1] - 30], [N[0] - 230, N[1] + 10], [N[0] - 360, N[1] - 20], [N[0] - 90, N[1] + 90]][i]; clank(c, p[0], p[1], t, t0, 60, 8); sparks(c, p[0], p[1], t, t0, 7, 140, '255,240,200', 10 + i); });
  shark(c, lerp(1700, 1020, bite) + back*180, 990 - back*60, .52, {t, dir: -1, eye: hit ? 'cross' : 'angry', gape: hit ? .2 : .9*bite, chip: hit, rot: hit ? -.25*back : 0, ph: t*14});
  clank(c, N[0] + 10, N[1], t, 22.66, 100, 10); sparks(c, N[0] + 10, N[1], t, 22.66, 12, 260, '255,230,140', 31);
  if (hit && t < 23.2){ const u = tin(t, 22.66, .55); c.save(); c.translate(N[0] + 120 + u*160, N[1] - 60 - 200*u + 300*u*u); c.rotate(u*9); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-10, -12); c.lineTo(10, -12); c.lineTo(0, 16); c.closePath(); c.fill(); inkStroke(c, 3, P.ink, .6); c.restore(); }
  c.restore();
  vig(c, .25);
  shade(c, .45*tin(t, 20.78, .15)*(1 - tin(t, 22.3, .12)));
  inset(c, 540, 860, 300, tin(t, 20.82, .3)*(1 - tin(t, 22.3, .12)), (g, R) => slab(g, R, t, tin(t, 21.01, .4)));
  num(c, '5 CM', 540, 1300, 190, tin(t, 21.01, .2)*(1 - tin(t, 22.3, .1)), {rot: -.04});
};
// ---- 23.27–27.87 "But all that bone is heavy, and it can't chase anything. It's like sprinting in a suit of armor." — the plates glint; on
//      "heavy" the fish sinks to the floor with a thud; a school of fast little fish zips past and it can't keep up; then a knight sprinting
function heavyY(t){ return t < 24.09 ? 1000 : t < 24.5 ? lerp(1000, 1640, easeIn(tin(t, 24.09, .41))) : 1640 - 40*bump(t, 24.5, .3) - 90*bump(t, 24.85, 1.0); }
S.sHeavy = (c, t) => {
  const st = stage(t), fy = heavyY(t);
  c.save(); cam(c, t, [[23.27, 560, 1000, 1.05, .02], [23.75, 600, 1000, 1.12, -.02], [24.09, 600, 1040, 1.08], [24.5, 580, 1320, 1.0, .02, 'o'], [24.85, 600, 1250, .9, 0], [25.9, 640, 1250, .92, -.02], [26.01, 640, 1250, .9]],
    {p: [[23.75, .06], [24.5, .12]], sh: [[24.5, 30]]});
  sea(c, t, {gy: 1760, life: 1, seed: 33});
  const r = rng(12); for (let i = 0; i < 7; i++){ const u = (t - 24.79 - i*.05)/.8; if (u < 0 || u > 1) continue; minnow(c, lerp(-300, 1500, u), 900 + (i % 4)*120 + r()*40, .9, {t, ph: t*30 + i}); }
  fish(c, 560 + 90*seg(t, 24.85, 25.5), fy, 1.0, st, {t, ph: t*3, swim: .5, eye: t > 24.85 ? 'tired' : 'n', look: [.8, -.6], sweat: tin(t, 25.0, .3), gape: .3*bump(t, 24.95, .6)});
  if (t > 24.09 && t < 24.5){ const rr = rng(2); c.save(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; for (let i = 0; i < 9; i++){ const xx = 250 + rr()*700, yy = fy - 160 - rr()*200; c.lineWidth = 6 + rr()*6; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy - 140 - rr()*120); c.stroke(); } c.restore(); }
  { const u = (t - 24.5)/1.2; if (u > 0 && u < 1){ const rr = rng(7); c.save(); for (let i = 0; i < 12; i++){ const dir = (i/11 - .5)*2, d = 560*(.5 + .5*rr())*easeOut(u), R = (50 + rr()*60)*(.5 + .8*easeOut(u)); c.fillStyle = `rgba(246,225,176,${.85*(1 - u)})`; c.beginPath(); c.arc(560 + dir*d, 1740 - rr()*60*easeOut(u), R, 0, TAU); c.fill(); } c.restore(); } }
  c.restore();
  vig(c, .25);
  shade(c, .5*tin(t, 25.95, .2));
  inset(c, 540, 900, 330, tin(t, 26.01, .3), (g, R) => knight(g, R, t, 1));
};
// ---- 27.87–32.83 "So it opens its mouth in a fiftieth of a second, sucking prey right in. Its vacuum." — close on the head; the jaw grows a
//      big hinge and snaps open on "mouth"; a stopwatch and "1/50 S"; the jaws open wide, water rushes in and three little fish are sucked in
const VF = [470, 1000, 1.0];
function vacGape(t){ return Math.max(opn(t, 28.45, .12, 28.8, .08), opn(t, 29.04, .06, 29.18, .06), opn(t, 29.75, .06, 29.89, .06), opn(t, 30.35, .1, 31.40, .06)*.98); }
function stopwatch(c, x, y, R, t, u){ if (u <= 0) return; const k = backOut(u); c.save(); c.translate(x, y); c.scale(k, k); c.rotate(Math.sin(t*30)*.03);
  c.fillStyle = '#E8EDF0'; c.fillRect(-22, -R - 40, 44, 30); c.beginPath(); c.arc(0, -R - 46, 18, 0, TAU); c.fill(); inkStroke(c, 6, P.ink, .8);
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); inkStroke(c, 10, P.ink, .9);
  c.strokeStyle = P.ink; c.lineWidth = 6; for (let i = 0; i < 12; i++){ const a = i*TAU/12; c.beginPath(); c.moveTo(Math.cos(a)*R*.78, Math.sin(a)*R*.78); c.lineTo(Math.cos(a)*R*.9, Math.sin(a)*R*.9); c.stroke(); }
  c.fillStyle = 'rgba(255,75,62,.3)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R*.75, -Math.PI/2, -Math.PI/2 + TAU/50*8); c.closePath(); c.fill();
  const a = -Math.PI/2 + t*40; c.strokeStyle = P.red; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a)*R*.72, Math.sin(a)*R*.72); c.stroke();
  c.fillStyle = P.ink; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); c.restore(); }
function flowLines(c, mx, my, t, a, n = 14, seed = 9){ if (a <= 0) return; const r = rng(seed); c.save(); c.globalAlpha *= clamp(a); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const ang = (r() - .5)*1.6, d0 = 600 + r()*300, ph = r(), u = (t*1.6 + ph) % 1, d = d0*(1 - u), L = 140*(1 - u*.5);
    const x1 = mx + Math.cos(ang)*d, y1 = my + Math.sin(ang)*d*.8, x2 = mx + Math.cos(ang)*(d + L), y2 = my + Math.sin(ang)*(d + L)*.8; c.lineWidth = 10*(1 - u) + 3; c.globalAlpha = clamp(a)*Math.min(1, u*4);
    c.beginPath(); c.moveTo(x2, y2); c.quadraticCurveTo((x1 + x2)/2, (y1 + y2)/2 + Math.sin(ang*3)*30, x1, y1); c.stroke(); } c.restore(); }
S.sVacuum = (c, t) => {
  const st = stage(t), g = vacGape(t), [mx, my] = mouthAt(VF[0], VF[1], VF[2], st), gulp = bump(t, 31.40, .35);
  c.save(); cam(c, t, [[27.87, 640, 1000, 1.15, -.02], [28.13, 720, 1000, 1.45, .02, 'o'], [28.59, 740, 1010, 1.6, -.02, 'o'], [28.87, 720, 1000, 1.4], [30.35, 760, 1000, 1.2, .02, 'o'], [31.40, 720, 1000, 1.35, -.02], [32.83, 700, 1000, 1.3, 0]],
    {p: [[28.13, .06], [28.59, .14], [29.04, .1], [29.75, .1], [30.35, .08], [31.40, .12]], sh: [[28.86, 12], [31.42, 14]]});
  sea(c, t, {gy: 1850, life: 1, seed: 41});
  flowLines(c, mx, my, t, tin(t, 30.35, .2)*(1 - tin(t, 31.35, .1)));
  [[1350, 760, 30.4], [1420, 1060, 30.55], [1300, 1300, 30.7]].forEach(([x0, y0, t0], i) => { const u = seg(t, t0, 31.32); if (t > 31.36) return;
    const a = u*2.5*(i % 2 ? 1 : -1), px = lerp(x0, mx, u) + Math.sin(a)*120*(1 - u), py = lerp(y0, my, u) + Math.cos(a)*80*(1 - u);
    minnow(c, px, py, lerp(1.3, .5, u), {t, dir: -1, rot: Math.atan2(my - py, mx - px) + Math.PI + Math.sin(t*20)*.1, ph: t*40}); });
  fish(c, VF[0], VF[1], VF[2]*(1 + .04*gulp), st, {t, ph: t*2.6, swim: .4, gape: g, eye: t > 31.6 ? 'happy' : g > .5 ? 'angry' : 'n', look: [.8, 0], sy: 1 + .06*gulp});
  if (t > 31.9 && t < 32.7){ const u = tin(t, 31.9, .8); c.save(); c.globalAlpha = 1 - u; c.fillStyle = 'rgba(255,255,255,.35)'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 6; c.beginPath(); c.arc(mx + 30, my - 60 - u*260, 30 + u*30, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  c.restore();
  vig(c, .25);
  stopwatch(c, 270, 700, 130, t, tin(t, 29.04, .25)*(1 - tin(t, 30.3, .12)));
  num(c, '1/50 S', 680, 700, 150, tin(t, 29.04, .2)*(1 - tin(t, 30.3, .1)), {rot: .04});
};
// ---- 32.83–38.87 "But the fish here wear armor too, and your goldfish has no teeth in its mouth. It's like opening a can with your lips." —
//      armoured fish swim in and glint on "armor"; the fish bites one and bounces off (clank); an X-ray circle on its mouth: no teeth, a red ✗
const TF = [380, 1060, .9], AF = [[1500, 880, 33.03], [1560, 1090, 33.15], [1480, 1300, 33.3]];
function afX(t, i){ const [x0, , t0] = AF[i]; return lerp(x0, [860, 900, 880][i], easeOut(tin(t, t0, .9))) + (i === 1 && t > 35.38 ? 160*easeOut(tin(t, 35.38, .4)) : 0); }
function xrayJaw(c, R, t, u, stm){ c.fillStyle = rg(c, 0, 0, 20, R, [[0, '#18355E'], [1, '#0B1B33']]); c.fillRect(-R, -R, 2*R, 2*R);
  c.save(); c.strokeStyle = 'rgba(111,216,255,.12)'; c.lineWidth = 2; for (let x = -R; x < R; x += 40){ c.beginPath(); c.moveTo(x, -R); c.lineTo(x, R); c.stroke(); c.beginPath(); c.moveTo(-R, x); c.lineTo(R, x); c.stroke(); } c.restore();
  c.save(); c.scale(1.25, 1.25); c.translate(-250, -10); const g = geo({...F0, ...stm});
  c.strokeStyle = 'rgba(111,216,255,.6)'; c.lineWidth = 5; bodyPath(c, g); c.stroke();
  c.strokeStyle = '#EAF6FF'; c.lineCap = 'round'; c.lineWidth = 22; c.shadowColor = 'rgba(111,216,255,.9)'; c.shadowBlur = 20;
  c.beginPath(); c.moveTo(g.hX - 20, g.mY - 14); c.quadraticCurveTo(g.NX - 60, g.mY - 18, g.NX, g.mY - 8); c.stroke();
  c.beginPath(); c.moveTo(g.hX - 20, g.mY + 18); c.quadraticCurveTo(g.NX - 60, g.mY + 30, g.NX - 4, g.mY + 16); c.stroke();
  c.lineWidth = 14; c.beginPath(); c.arc(g.hX - 24, g.mY + 2, 16, 0, TAU); c.stroke(); c.restore();
  const k = popIn(t, 35.88, .3); if (k > 0){ c.save(); c.scale(k, k); c.strokeStyle = P.red; c.lineWidth = 34; c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 16; const d = R*.5; c.beginPath(); c.moveTo(-d, -d); c.lineTo(d, d); c.moveTo(d, -d); c.lineTo(-d, d); c.stroke(); c.restore(); } }
S.sTeeth = (c, t) => {
  const st = stage(t), lunge = seg(t, 34.79, 35.38)*(1 - seg(t, 35.45, 35.9)), hit = t > 35.38 && t < 35.9, g = .85*opn(t, 34.79, .3, 35.3, .08);
  c.save(); cam(c, t, [[32.83, 640, 1060, .95, -.02], [33.57, 620, 1080, .98, .02], [33.78, 640, 1080, 1.05, 0, 'o'], [34.66, 640, 1070, 1.0], [35.38, 700, 1080, 1.12, -.03, 'o'], [36.9, 690, 1070, 1.08, .02]],
    {p: [[33.03, .05], [33.78, .1], [35.38, .14]], sh: [[35.38, 22]]});
  sea(c, t, {gy: 1850, life: 1, seed: 51});
  AF.forEach(([, y], i) => armorFish(c, afX(t, i), y + Math.sin(t*2 + i)*12, .95, {t, dir: -1, shine: tin(t, 33.78 + i*.08, .4)}));
  [0, 1, 2].forEach(i => clank(c, afX(t, i) - 60, AF[i][1] - 30, t, 33.78 + i*.08, 50, 7));
  fish(c, TF[0] + lunge*200, TF[1], TF[2], st, {t, ph: t*2.6, swim: .5, gape: g, eye: hit ? 'cross' : t > 34.66 ? 'angry' : 'n', look: [.8, 0]});
  const [mx, my] = mouthAt(TF[0] + lunge*200, TF[1], TF[2], st);
  clank(c, mx + 30, my, t, 35.38, 80, 9); sparks(c, mx + 30, my, t, 35.38, 10, 200, '255,230,140', 61);
  c.restore();
  vig(c, .25);
  inset(c, 360, 760, 250, tin(t, 35.56, .3)*(1 - tin(t, 36.88, .1)), (g2, R) => xrayJaw(g2, R, t, 1, st), {bg: '#0B1B33'});
  shade(c, .5*tin(t, 36.9, .2));
  inset(c, 540, 900, 330, tin(t, 36.95, .3), (g2, R) => canLips(g2, R, t, 1));
};
// ---- 38.87–43.75 "So its jaw bones turn into blades that sharpen themselves with every bite. Its scissors." — close on the jaws; they glow
//      on "jaw bones", grow sharp bone blades on "blades", snap four times with sparks (sharpening), then cut an armoured fish's shell in two
const SF = [470, 1010, 1.05];
function bladeGape(t){ return Math.max(opn(t, 40.75, .1, 40.87, .06), opn(t, 41.18, .1, 41.31, .06), opn(t, 41.85, .1, 41.98, .06), opn(t, 42.12, .1, 42.26, .06), .95*opn(t, 42.55, .14, 42.89, .05)); }
S.sBlades = (c, t) => {
  const st = stage(t), g = bladeGape(t), [mx, my] = mouthAt(SF[0], SF[1], SF[2], st), glow = bump(t, 39.15, .5) + bump(t, 39.44, .5);
  c.save(); cam(c, t, [[38.87, 700, 1010, 1.3, -.02], [39.15, 760, 1020, 1.7, .02, 'o'], [40.13, 780, 1020, 1.85, 0], [40.75, 760, 1020, 1.6, -.02], [42.4, 820, 1020, 1.25, .02, 'o'], [42.89, 840, 1030, 1.3, -.02], [43.75, 820, 1020, 1.22, 0]],
    {p: [[39.15, .06], [39.44, .06], [40.13, .12], [40.87, .07], [41.31, .07], [41.98, .07], [42.26, .07], [42.89, .14]], sh: [[42.89, 26]]});
  sea(c, t, {gy: 1850, life: 1, seed: 61});
  const cut = tin(t, 42.89, .9);
  if (t > 42.2) armorFish(c, lerp(1500, mx + 120, easeOut(tin(t, 42.2, .5))), my + 10, 1.0, {t, dir: -1, crack: cut});
  fish(c, SF[0], SF[1], SF[2], st, {t, ph: t*2.6, swim: .4, gape: g, eye: t > 42.95 ? 'happy' : 'angry', look: [.8, 0], hl: {blades: bump(t, 40.13, .6) + .6*bump(t, 41.31, .3) + .6*bump(t, 42.26, .3)}});
  if (glow > 0){ c.save(); c.strokeStyle = `rgba(255,214,80,${clamp(glow)})`; c.lineWidth = 14; c.lineCap = 'round'; c.shadowColor = 'rgba(255,214,80,.95)'; c.shadowBlur = 30; const gg = geo({...F0, ...st}), s = SF[2];
    c.beginPath(); c.moveTo(SF[0] + gg.hX*s, SF[1] + (gg.mY - 6)*s); c.lineTo(SF[0] + (gg.NX + 6)*s, SF[1] + (gg.mY - 6)*s); c.moveTo(SF[0] + gg.hX*s, SF[1] + (gg.mY + 14)*s); c.lineTo(SF[0] + (gg.NX + 6)*s, SF[1] + (gg.mY + 14)*s); c.stroke(); c.restore(); }
  [40.87, 41.31, 41.98, 42.26].forEach((t0, i) => sparks(c, mx - 10, my, t, t0, 10, 150, '255,235,150', 70 + i));
  if (t > 40.25 && t < 40.85){ const u = tin(t, 40.25, .6); c.save(); c.translate(mx - 10, my + 40); c.rotate(u*2); c.globalAlpha = bump(t, 40.25, .6); c.fillStyle = '#FFFFFF';
    c.beginPath(); for (let k = 0; k < 8; k++){ const rr = k % 2 ? 12 : 70, an = k*Math.PI/4; c.lineTo(Math.cos(an)*rr, Math.sin(an)*rr); } c.closePath(); c.fill(); c.restore(); }
  clank(c, mx + 80, my, t, 42.89, 90, 10); sparks(c, mx + 80, my, t, 42.89, 14, 300, '255,220,140', 81);
  c.restore();
  vig(c, .25);
  flash(c, t, 40.13, .3, .2); flash(c, t, 42.89, .35, .18);
};
// ---- 43.75–45.22 "What if I told you this was real?" — the finished fish swims straight at the camera; on "real" it turns to stone: the body
//      fades and only its head plates are left, a fossil in black rock
S.sReal = (c, t) => {
  const k = seg(t, 44.62, 45.12);
  c.save(); cam(c, t, [[43.75, 540, 1000, .82, .04], [44.26, 560, 1010, .95, -.02, 'o'], [44.62, 600, 1010, 1.05, 0], [45.22, 640, 1020, 1.15, 0]], {p: [[43.75, .12], [44.62, .1]], sh: [[43.77, 10]]});
  sea(c, t, {gy: 1850, life: 1, seed: 71, amm: [[200, 620, .5, 1]]});
  c.save(); c.globalAlpha = k; c.fillStyle = P.shale; c.fillRect(-3000, -3000, 9000, 9000); strata(c, t, -400); c.restore();
  fish(c, 600, 1040, 1.0, F1, {t, ph: t*6*(1 - k), swim: 1 - k, eye: 'angry', gape: .5*bump(t, 44.0, .5), fossil: k, rot: -.04*(1 - k)});
  if (k > 0){ c.save(); c.globalCompositeOperation = 'lighter'; soft(c, 900, 1000, 300, `rgba(255,214,120,${.35*k})`); c.restore(); }
  c.restore();
  vig(c, .3);
  flash(c, t, 43.75, .3, .15); flash(c, t, 44.62, .25, .2, '255,240,210');
};
// ---- 45.22–53.27 "In 1965, a highway dig in Cleveland cut into the rock where it's buried, and a twenty-two-year-old had to save the fossils
//      before the road covered them." — the fossil in the rock; the camera rises to a 1960s building site ("1965"); an excavator drives in, a
//      CLEVELAND / I-71 sign pops up, the bucket cuts into the black shale; the fossil glows on "buried"; a 22-year-old ("22") jumps in,
//      grabs the plates and runs as a road roller rolls fresh asphalt over the cut
const DG = 1100, FOS = [540, 1395, .62], EXC = [-80, DG, .85];
function digWorld(c, t){
  sky60s(c, t, DG); strata(c, t, DG); grass(c, DG - 10, t);
  const dig = seg(t, 47.91, 48.4), cutW = 300*dig, cutD = 330*dig;
  if (dig > 0){ c.save(); poly(c, [[470 - cutW*.2, DG - 4], [470 + cutW, DG - 4], [470 + cutW*.85, DG + cutD], [470 + cutW*.05, DG + cutD]]); c.fillStyle = '#26252B'; c.fill(); c.restore(); }
  const took = t > 51.01;
  if (!took){ const glow = bump(t, 49.05, .8) + .4*tin(t, 49.6, .3); if (glow > 0){ c.save(); c.globalCompositeOperation = 'lighter'; soft(c, FOS[0] + 80, FOS[1] - 10, 300, `rgba(255,214,120,${.55*clamp(glow)})`); c.restore(); }
    fish(c, FOS[0], FOS[1], FOS[2], F1, {t, fossil: 1, swim: 0, rot: .06}); }
  for (const x of [880, 990, 1100]){ c.fillStyle = '#FF7A1A'; poly(c, [[x - 26, DG], [x + 26, DG], [x + 8, DG - 80], [x - 8, DG - 80]]); c.fill(); c.fillStyle = '#FFFFFF'; c.fillRect(x - 16, DG - 52, 32, 12); }
  roadSign(c, 900, DG - 300, .8, tin(t, 47.44, .3));
  const ex = lerp(-700, EXC[0], easeOut(tin(t, 46.61, .7)));
  excavator(c, ex, DG, EXC[2], {t, dig: dig*(1 - .3*bump(t, 48.6, .8))});
  if (dig > 0 && dig < 1){ const r = rng(Math.floor(t*20)); c.fillStyle = '#4A4850'; for (let i = 0; i < 5; i++){ c.beginPath(); c.arc(520 + r()*200, DG - 40 - r()*160, 10 + r()*14, 0, TAU); c.fill(); } }
  // the 22-year-old: pops in on "twenty-two", jumps into the cut on "save", runs off to the left with a plate
  if (t > 49.67){ const jump = seg(t, 50.81, 51.01), run = seg(t, 51.1, 53.0), px = t < 51.05 ? lerp(760, 620, jump) : lerp(620, -120, run), py = t < 51.05 ? lerp(DG, DG + 260, jump) - Math.sin(jump*Math.PI)*120 : t < 51.4 ? lerp(DG + 260, DG, easeOut(tin(t, 51.05, .35))) : DG;
    const k = popIn(t, 49.67, .3); c.save(); c.translate(px, py); c.scale(k, k); person(c, 0, 0, .78, {t, dir: t > 51.0 ? -1 : -1, run: t > 51.1 ? 1 : 0, carry: t > 51.0, face: t > 51.9 ? 'strain' : 'wow', ph: t*13}); c.restore(); }
  // the road roller and the asphalt behind it
  const rx = lerp(1700, 640, ease(tin(t, 51.99, 1.0)));
  if (t > 51.99){ c.fillStyle = '#2E2E33'; c.fillRect(rx - 150, DG - 30, 3000, 40); if (rx < 800){ c.fillStyle = '#2E2E33'; poly(c, [[rx - 150, DG - 30], [800, DG - 30], [790, DG + 330*clamp((800 - rx)/160)], [rx - 150, DG + 330*clamp((800 - rx)/160)]]); c.fill(); } }
  roller(c, rx, DG, .8, {t});
}
S.sDig = (c, t) => {
  c.save(); cam(c, t, [[45.22, FOS[0] - 30, FOS[1], 1.35, .02], [45.6, FOS[0], FOS[1] - 60, 1.2], [46.5, 540, 1080, .72, 0, 'o'], [47.44, 560, 1080, .74, .02], [47.91, 560, 1120, .8, -.02, 'o'],
    [48.83, 600, 1250, .95, 0], [49.05, 620, 1300, 1.15, .02, 'o'], [49.67, 660, 1130, 1.05, 0, 'o'], [50.81, 620, 1160, 1.05, -.02], [51.4, 520, 1100, 1.0, 0], [51.99, 480, 1080, .8, 0, 'o'], [53.27, 470, 1080, .82, .02]],
    {p: [[45.32, .08], [46.67, .06], [47.44, .08], [47.91, .12], [49.05, .1], [49.85, .1], [51.01, .08], [52.6, .1]], sh: [[47.95, 18], [52.62, 10]]});
  digWorld(c, t);
  c.restore();
  vig(c, .25, '40,25,10');
  shade(c, .12*tin(t, 45.22, .3), '120,80,20');
  num(c, '1965', 540, 560, 230, tin(t, 45.32, .2)*(1 - tin(t, 46.55, .1)), {rot: -.04});
  num(c, '22', 330, 640, 260, tin(t, 49.85, .2)*(1 - tin(t, 50.8, .1)), {rot: .05});
};
// ---- 53.27–55.65 "Now that shark tries a bite... and gives up." — back in the sea: the shark comes back, bites the helmet (clank, a tooth
//      flies), its eyes cross, and it turns and flees past the fish to the upper left
const KF = [600, 1060, .95];
S.sShark = (c, t) => {
  const bite = seg(t, 53.93, 54.22), hit = t > 54.22, away = seg(t, 54.88, 55.6);
  c.save(); cam(c, t, [[53.27, 620, 1000, .95, -.02], [53.93, 660, 1010, 1.05, .02, 'o'], [54.22, 700, 1010, 1.15, -.03, 'o'], [54.88, 640, 1000, 1.0, 0], [55.65, 600, 990, .98, .02]], {p: [[53.55, .06], [54.22, .14]], sh: [[54.22, 28]]});
  sea(c, t, {gy: 1850, life: 1, seed: 81});
  const N = mouthAt(KF[0], KF[1], KF[2], F1);
  const sx0 = lerp(1600, N[0] + 200, bite) + (hit ? 80*easeOut(tin(t, 54.22, .3)) : 0), sx = lerp(sx0, -500, away), sy = lerp(N[1] - 20, 560, away);
  fish(c, KF[0], KF[1], KF[2], F1, {t, ph: t*4, swim: .5, eye: 'angry', gape: .35*bump(t, 54.4, .5), look: [.7, -.4]});
  shark(c, sx, sy, .5, {t, dir: -1, eye: hit ? (t > 54.73 ? 'sad' : 'cross') : 'angry', gape: hit ? .1 : .9*bite, chip: hit, sweat: tin(t, 54.73, .3), ph: t*(away > 0 ? 22 : 12), rot: away > 0 ? .25 : 0});
  clank(c, N[0], N[1] - 20, t, 54.22, 100, 10); sparks(c, N[0], N[1] - 20, t, 54.22, 12, 260, '255,230,140', 91);
  if (hit && t < 54.9){ const u = tin(t, 54.22, .6); c.save(); c.translate(N[0] + 60 + u*200, N[1] - 80 - 260*u + 380*u*u); c.rotate(u*10); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-12, -14); c.lineTo(12, -14); c.lineTo(0, 18); c.closePath(); c.fill(); inkStroke(c, 3, P.ink, .6); c.restore(); }
  c.restore();
  vig(c, .25);
};
// ---- 55.65–58.59 "And so, fix by fix, your goldfish turned into…" — each fix lights up in turn (the body, the helmet, the vacuum jaw,
//      the blades); on "your goldfish" it flashes back to the goldfish and then runs the whole change again in under a second
const RF = [610, 1040, .95];
S.sRecap = (c, t) => {
  const back = t > 57.47, mk = seg(t, 57.9, 58.5);
  const m = back ? {len: seg(t, 57.9, 58.1), armor: seg(t, 58.02, 58.3), mouth: seg(t, 58.2, 58.36), blades: seg(t, 58.3, 58.5), dark: mk} : F1;
  const s = back ? lerp(1.4, RF[2], seg(t, 57.9, 58.3)) : RF[2], g = .8*bump(t, 56.84, .4);
  c.save(); cam(c, t, [[55.65, 560, 1010, .92, .02], [56.26, 580, 1010, .98, -.02], [57.47, 560, 1000, 1.08, .02, 'o'], [58.59, 590, 1010, 1.0, -.02]], {p: [[56.26, .07], [56.67, .07], [56.84, .07], [57.05, .07], [57.47, .12], [58.1, .06], [58.3, .06]]});
  sea(c, t, {gy: 1850, life: 1, seed: 91});
  if (back) ghost(c, RF[0], RF[1], RF[2], 1 - mk, {t, alpha: .35});
  const [mx, my] = mouthAt(RF[0], RF[1], RF[2], F1);
  flowLines(c, mx, my, t, bump(t, 56.84, .45));
  fish(c, RF[0] - (back ? 60*(1 - mk) : 0), RF[1], s, m, {t, ph: t*5, eye: back && mk < .5 ? 'happy' : 'angry', gape: g, look: [.7, -.2], hl: {body: bump(t, 56.26, .45), plates: bump(t, 56.67, .4), blades: bump(t, 57.05, .45)}});
  if (!back) measure(c, RF[0] - 535*RF[2], RF[0] + 345*RF[2], RF[1] - 250, bump(t, 56.2, .55)*1.6, {w: 20});
  c.restore();
  vig(c, .25);
  flash(c, t, 57.47, .5, .2); flash(c, t, 58.3, .3, .15, '200,255,200');
};
// ---- 58.59–end "Dunkleosteus" — the last shot, which is frame 0 (the loop)
S.sLoop = (c, t) => { hero(c, Math.min(0, t - TOTAL), t); };

// ===================================================================== THUMBNAIL (node tools/thumb.js ../goldfish-dunkleosteus/video.js ../goldfish-dunkleosteus/thumbnail.png sThumb)
S.sThumb = (c) => {
  const t = 1.0;
  sea(c, t, {gy: 1750, amm: [[900, 520, .4, 1]]});
  fish(c, 640, 1150, 1.0, F1, {t, eye: 'angry', gape: .9, look: [.6, -.2], rot: -.06});
  fish(c, 300, 620, .62, F0, {t, eye: 'wide', look: [.8, .6], gape: .6, rot: .15});
  num(c, '×40', 540, 330, 260, 1, {rot: -.05});
};

Object.assign(ANI.scenes, S);
window.DUNKART = {fish, ghost, shark, minnow, armorFish, F0, F1, fmix};
window.DUNK2D = {inset, poolFloat, knight, canLips, stopwatch, xrayJaw, flowLines, sparks, clank, flash, ring, F0};   // reused by dunk3d-art.js (v2)
})();
