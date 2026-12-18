'use strict';
// =====================================================================
//  SMILO ART: "If your cat had to hunt bison, it would turn into this" (../sabertooth-cat/).
//  The same clean, concise 2D look as toxo-art.js (flat shapes, one soft gradient each, a thin ink outline on the
//  characters, the camera always moving), with a warm Ice Age prairie and a neon-green "ghost" of the final form.
//   - felid() is ONE cat that morphs into Smilodon: bulk (body), arms (forelimbs), fang (sabers), tail (bobtail),
//     wild (coat and ears) and jaw (gape). The ghost is the fully morphed felid drawn in translucent green.
//   - the 4 "problem" slots along the top are the progress of the transformation (3.55–32.9 s).
//  Scenes read the absolute time `t` of the voice (../sabertooth-cat/words.json), so every beat lands on its word.
// =====================================================================
(function(){
const {W, H, TAU, rng, icon} = FX;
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
const MP = (mp, t) => mp || {t, expr:'talk', pose:'idle', talk:0, blink:0};

const P = {
  ink:'#2B2230', cream:'#FFF4E2', wall:'#FBE9CF', floor:'#E4B27A', floorD:'#C98F55',
  skyT:'#FFD9A0', skyB:'#FFF3DA', hill:'#F0CC8E', hillD:'#E3B673', soil:'#E2B46E', soilD:'#C8934E', tuft:'#B9873F',
  cat:'#F59A3C', catL:'#FFC27A', catD:'#D9742A', catS:'#C9611E', belly:'#FFE6C4',
  smi:'#C8955B', smiL:'#E9C38E', smiD:'#9A6B3C', smiS:'#8A5A30',
  bis:'#5E3D27', bisD:'#3E2717', wool:'#8E5D36', woolL:'#A8724A', horn:'#EFE4CC', hoof:'#2A1C14',
  fang:'#FFF7E8', fangD:'#E7D6B8', mouth:'#5A1A22', tongue:'#E86A7C', nose:'#E58A9A',
  green:'#5CF26A', greenL:'#D8FFD0', glowG:'rgba(92,242,106,',
  xbg:'#0E1D36', xbg2:'#16305A', xline:'#6FD8FF', bone:'#F4F7FF',
  tar:'#17121A', tarL:'#3A3140', skull:'#F2E6CC', skullD:'#CDBA94',
  red:'#FF5A4E', gold:'#FFC93C', orange:'#FF8A1E', lion:'#D9A35A', mane:'#A8622C', maneL:'#C98345',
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
function lg(c, x0, y0, x1, y1, stops){ const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function rg(c, x, y, r0, r1, stops){ const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function soft(c, x, y, r, col, a = 1){ c.save(); c.globalAlpha *= a; c.fillStyle = rg(c, x, y, 0, r, [[0, col], [1, col.replace(/[\d.]+\)$/, '0)')]]); c.fillRect(x - r, y - r, 2*r, 2*r); c.restore(); }
function ground(c, x, y, w, a = .16){ c.save(); c.fillStyle = `rgba(70,40,20,${a})`; c.beginPath(); c.ellipse(x, y, w, w*.12, 0, 0, TAU); c.fill(); c.restore(); }
function ring(c, x, y, t, t0, R = 260, col = '255,255,255', d = .5, w = 14){ const u = (t - t0)/d; if (u < 0 || u > 1) return;
  c.save(); c.strokeStyle = `rgba(${col},${.9*(1 - u)})`; c.lineWidth = w*(1 - u) + 2; c.beginPath(); c.arc(x, y, R*easeOut(u) + 10, 0, TAU); c.stroke(); c.restore(); }
function sparks(c, x, y, t, t0, n = 10, spread = 220, col = '255,225,120', seed = 3){ const u = (t - t0)/.6; if (u < 0 || u > 1) return; const r = rng(seed);
  c.save(); c.fillStyle = `rgba(${col},${1 - u})`; for (let i = 0; i < n; i++){ const a = r()*TAU, d = spread*(.4 + .6*r())*easeOut(u), R = (8 + r()*10)*(1 - u*.5);
    c.beginPath(); for (let k = 0; k < 8; k++){ const rr = k % 2 ? R*.3 : R, an = k*Math.PI/4; c.lineTo(x + Math.cos(a)*d + Math.cos(an)*rr, y + Math.sin(a)*d + Math.sin(an)*rr); } c.closePath(); c.fill(); } c.restore(); }
function speed(c, cx, cy, a, seed = 4, col = '255,255,255'){ if (a <= 0) return; const r = rng(seed); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(a); c.lineCap = 'round';
  for (let i = 0; i < 46; i++){ const an = r()*TAU, r0 = 330 + r()*250, r1 = r0 + 300 + r()*500; c.strokeStyle = `rgba(${col},.75)`; c.lineWidth = 3 + r()*7;
    c.beginPath(); c.moveTo(cx + Math.cos(an)*r0, cy + Math.sin(an)*r0); c.lineTo(cx + Math.cos(an)*r1, cy + Math.sin(an)*r1); c.stroke(); } c.restore(); }
// vertical speed lines (something falling): world space
function fallLines(c, x, y0, y1, w, a, seed = 6){ if (a <= 0) return; const r = rng(seed); c.save(); c.globalAlpha *= clamp(a); c.lineCap = 'round'; c.strokeStyle = 'rgba(120,80,50,.45)';
  for (let i = 0; i < 16; i++){ const xx = x + (r() - .5)*w, L = 120 + r()*260, yy = y0 + r()*(y1 - y0); c.lineWidth = 4 + r()*6; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy - L); c.stroke(); } c.restore(); }
function num(c, txt, x, y, size, u = 1, o = {}){
  if (u <= 0) return; const sc = .4 + .6*backOut(u);
  c.save(); c.globalAlpha *= clamp(u*3); c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot);
  c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = size*.12; c.shadowOffsetY = size*.06; c.strokeStyle = o.stroke || P.ink; c.lineWidth = size*.14; c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = lg(c, 0, -size*.4, 0, size*.4, o.pal || [[0, '#FFF3B0'], [.5, '#FFC93C'], [1, '#FF8A1E']]); c.fillText(txt, 0, 0); c.restore();
}
function inkStroke(c, w = 6, col = P.ink, a = .9){ c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = col; c.globalAlpha *= a; c.lineWidth = w; c.stroke(); c.restore(); }
function dust(c, x, y, t, t0, n = 9, spread = 420, seed = 7, col = '226,190,140'){ const u = (t - t0)/1.1; if (u < 0 || u > 1) return; const r = rng(seed);
  c.save(); for (let i = 0; i < n; i++){ const dir = (i/(n - 1) - .5)*2, d = spread*(.5 + .5*r())*easeOut(u), R = (60 + r()*70)*(.5 + .8*easeOut(u));
    c.fillStyle = `rgba(${col},${.75*(1 - u)})`; c.beginPath(); c.arc(x + dir*d, y - 20 - r()*80*easeOut(u) - Math.abs(dir)*30*u, R, 0, TAU); c.fill(); } c.restore(); }
function crack(c, x, y, s, a){ if (a <= 0) return; c.save(); c.translate(x, y); c.scale(s, s*.35); c.globalAlpha *= clamp(a); c.strokeStyle = 'rgba(90,55,30,.75)'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const pts of [[[0, 0], [-90, -20], [-150, 30], [-260, 10]], [[0, 0], [80, 40], [170, 10], [250, 60]], [[0, 0], [-40, 80], [-120, 120]], [[0, 0], [30, -70], [120, -110]], [[0, 0], [50, 110], [20, 190]]]){
    c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); } c.restore(); }

// ------------------------------------------------------------ backgrounds
// a cosy living room seen low (frame 0): cream wall, a window, a rug, wooden floor at gy
function roomLow(c, t, o = {}){
  const gy = o.gy ?? 1300;
  c.fillStyle = lg(c, 0, -600, 0, gy, [[0, '#FFF7EA'], [1, P.wall]]); c.fillRect(-3000, -3000, 9000, gy + 3000);
  // window
  c.save(); c.translate(o.wx ?? 760, 420); c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-230, -260, 460, 560, 26); c.fill();
  c.fillStyle = lg(c, 0, -240, 0, 280, [[0, '#9FD8F5'], [1, '#DDF2FB']]); c.beginPath(); c.roundRect(-206, -236, 412, 512, 16); c.fill();
  c.fillStyle = '#FFFFFF'; c.fillRect(-7, -236, 14, 512); c.fillRect(-206, 10, 412, 14); c.restore();
  // a framed picture and a lamp glow
  c.save(); c.translate(o.fx ?? 150, 520); c.fillStyle = '#E9A66B'; c.beginPath(); c.roundRect(-110, -80, 220, 160, 12); c.fill(); c.fillStyle = '#FFF1D8'; c.beginPath(); c.roundRect(-90, -60, 180, 120, 8); c.fill();
  c.fillStyle = '#F3B777'; c.beginPath(); c.moveTo(-90, 60); c.lineTo(-20, -10); c.lineTo(30, 40); c.lineTo(60, 10); c.lineTo(90, 60); c.closePath(); c.fill(); c.restore();
  c.fillStyle = '#F2D7B0'; c.fillRect(-3000, gy - 46, 9000, 46);
  c.fillStyle = lg(c, 0, gy, 0, gy + 900, [[0, P.floor], [1, P.floorD]]); c.fillRect(-3000, gy, 9000, 3000);
  c.strokeStyle = 'rgba(150,95,50,.18)'; c.lineWidth = 4; for (let i = 0; i < 9; i++){ const y = gy + 40 + i*i*22; c.beginPath(); c.moveTo(-3000, y); c.lineTo(6000, y); c.stroke(); }
  // rug
  c.fillStyle = '#E8735A'; c.beginPath(); c.ellipse(o.rx ?? 640, gy + 70, 520, 70, 0, 0, TAU); c.fill();
  c.strokeStyle = '#FFE0B8'; c.lineWidth = 10; c.beginPath(); c.ellipse(o.rx ?? 640, gy + 70, 460, 52, 0, 0, TAU); c.stroke();
}
// the Ice Age prairie: warm sky, a low sun, two lines of hills, open ground at gy with grass tufts
function plain(c, t, o = {}){
  const gy = o.gy ?? 1300;
  c.fillStyle = lg(c, 0, -800, 0, gy, [[0, P.skyT], [1, P.skyB]]); c.fillRect(-4000, -4000, 12000, gy + 4000);
  soft(c, o.sunX ?? 760, gy - 520, 420, 'rgba(255,250,225,.9)'); c.fillStyle = '#FFF8E4'; c.beginPath(); c.arc(o.sunX ?? 760, gy - 520, 120, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y, s] of [[200, gy - 900, 1], [900, gy - 1100, .8], [-300, gy - 700, .7]]){ c.beginPath(); c.ellipse(x + Math.sin(t*.25 + x)*30, y, 150*s, 40*s, 0, 0, TAU); c.fill(); }
  c.fillStyle = P.hill; c.beginPath(); c.moveTo(-4000, gy - 120); for (let x = -4000; x <= 8000; x += 200) c.lineTo(x, gy - 150 - Math.sin(x*.002)*70 - Math.sin(x*.0047)*40); c.lineTo(8000, gy); c.lineTo(-4000, gy); c.closePath(); c.fill();
  c.fillStyle = P.hillD; c.beginPath(); c.moveTo(-4000, gy - 40); for (let x = -4000; x <= 8000; x += 200) c.lineTo(x, gy - 60 - Math.sin(x*.003 + 2)*40); c.lineTo(8000, gy); c.lineTo(-4000, gy); c.closePath(); c.fill();
  c.fillStyle = lg(c, 0, gy, 0, gy + 1200, [[0, P.soil], [1, P.soilD]]); c.fillRect(-4000, gy, 12000, 4000);
  const r = rng(o.seed || 21); c.strokeStyle = P.tuft; c.lineCap = 'round'; c.lineWidth = 7;
  for (let i = 0; i < 70; i++){ const x = -1500 + r()*4200, y = gy + 20 + r()*r()*900, s = .6 + (y - gy)/600; c.beginPath();
    for (let k = -2; k <= 2; k++){ c.moveTo(x + k*8*s, y); c.lineTo(x + k*16*s + Math.sin(t*1.5 + i)*4, y - (26 + Math.abs(2 - Math.abs(k))*12)*s); } c.stroke(); }
}
// a navy X-ray field with a faint grid (inside a lens)
function xrayBg(c, t, o = {}){
  c.fillStyle = rg(c, o.cx ?? 540, o.cy ?? 900, 50, 1500, [[0, P.xbg2], [1, P.xbg]]); c.fillRect(-3000, -3000, 9000, 9000);
  c.save(); c.strokeStyle = 'rgba(111,216,255,.08)'; c.lineWidth = 2; for (let x = -1500; x < 3000; x += 60){ c.beginPath(); c.moveTo(x, -1500); c.lineTo(x, 3500); c.stroke(); } for (let y = -1500; y < 3500; y += 60){ c.beginPath(); c.moveTo(-1500, y); c.lineTo(3000, y); c.stroke(); } c.restore();
}
// Mauricio's room
function roomBg(c, t, o = {}){
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#FFE9CC'], [1, '#F6CFA0']]); c.fillRect(-1500, -1500, 4500, 5000);
  c.save(); c.translate(o.wx ?? 760, 330); c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-210, -40, 420, 520, 26); c.fill();
  c.fillStyle = lg(c, 0, -20, 0, 460, [[0, '#9FD8F5'], [1, '#DDF2FB']]); c.beginPath(); c.roundRect(-186, -16, 372, 472, 16); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, s] of [[-80, 120, 1], [70, 260, .8]]){ c.beginPath(); c.ellipse(x + Math.sin(t*.3)*20, y, 70*s, 26*s, 0, 0, TAU); c.fill(); }
  c.fillStyle = '#FFFFFF'; c.fillRect(-6, -16, 12, 472); c.fillRect(-186, 214, 372, 12); c.restore();
  c.save(); c.translate(o.px ?? 150, 1330); c.fillStyle = '#E27D4E'; c.beginPath(); c.moveTo(-70, 0); c.lineTo(70, 0); c.lineTo(52, 130); c.lineTo(-52, 130); c.closePath(); c.fill();
  c.fillStyle = '#5AAE4D'; for (let i = 0; i < 6; i++){ c.save(); c.rotate(-.9 + i*.36 + Math.sin(t*1.2 + i)*.04); c.beginPath(); c.ellipse(0, -110, 30, 120, 0, 0, TAU); c.fill(); c.restore(); } c.restore();
  c.fillStyle = 'rgba(160,90,40,.16)'; c.fillRect(-1500, 1480, 4500, 2000);
  soft(c, 900, 700, 700, 'rgba(255,240,200,.55)');
}

// ------------------------------------------------------------ THE CAT THAT BECOMES SMILODON
// felid(c, x, y, s, m, o): side view facing right (o.dir -1 faces left); (x, y) = ground under the middle of the body.
// At s = 1 the body is ~620 px long (nose to rump) and ~330 px tall at the shoulder.
// m (all 0..1): bulk (deeper chest, sloping back), arms (huge forelimbs), fang (sabers), tail (1 = bobtail), wild (tan coat,
// small round ears, no whiskers), flange (chin flange), snout (longer muzzle). o: t, walk, ph, jaw (radians), eye ('n'|'wide'|'angry'|'happy'|'cross'),
// look [x,y], headRot, crouch 0..1, ghost (true → flat translucent-green silhouette with light lines), pal (colour override), rear 0..1 (rears up)
const M0 = {bulk:0, arms:0, fang:0, tail:0, wild:0, flange:0, snout:0};
const M1 = {bulk:1, arms:1, fang:1, tail:1, wild:1, flange:.35, snout:.15};
function mixM(a, b, u){ const o = {}; for (const k in M0) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, u); return o; }
function hexMix(a, b, u){ const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, '0')).join(''); }
function felidPal(m, o){
  if (o.ghost) return {body:'#5CF26A', light:'#7DFF8A', dark:'#3FD455', stripe:'rgba(0,0,0,0)', belly:'#7DFF8A', line:'#E8FFE2', eye:'#E8FFE2', iris:'#2E9E45'};
  if (o.pal) return o.pal;
  const w = m.wild;
  return {body:hexMix(P.cat, P.smi, w), light:hexMix(P.catL, P.smiL, w), dark:hexMix(P.catD, P.smiD, w), stripe:hexMix(P.catS, P.smiS, w), belly:hexMix(P.belly, '#F2DDB8', w),
    line:'#5A3A22', eye:hexMix('#C8E85A', '#F2B33D', w), iris:'#2B2230'};
}
function felid(c, x, y, s, m = M0, o = {}){
  m = {...M0, ...m}; const t = o.t || 0, dir = o.dir || 1, walk = o.walk || 0, ph = o.ph ?? t*9, cr = o.crouch || 0, gh = !!o.ghost;
  const pal = felidPal(m, o), B = m.bulk, A = m.arms;
  const ol = (w = 5, a = .55) => { if (gh) inkStroke(c, 7, pal.line, .95); else inkStroke(c, w, pal.line, a); };
  c.save(); c.translate(x, y); c.scale(s*dir, s);
  if (!gh && !o.noShadow) ground(c, 20, 6, 330, .16);
  if (o.rear){ c.translate(-200, 0); c.rotate(-.45*o.rear); c.translate(200, 0); }
  const Hs = lerp(318, 342, B) - cr*60, Hh = lerp(300, 262, B) - cr*40;           // shoulder and hip heights
  const sw = (phase) => Math.sin(ph + phase)*walk;
  // ---- tail
  const tl = lerp(1, .2, m.tail), tw = Math.sin(t*2.1)*.25*(1 - m.tail*.7);
  c.lineCap = 'round'; c.strokeStyle = pal.body; c.lineWidth = lerp(30, 40, m.tail);
  const TP = [[-250, -Hh + 30], [-250 - 160*tl, -Hh + 10 + 60*tl], [-300 - 140*tl + tw*120, -Hh - 160*tl], [-300 - 60*tl + tw*160, -Hh - 260*tl + Math.abs(tw)*40]];
  c.beginPath(); c.moveTo(...TP[0]); c.bezierCurveTo(...TP[1], ...TP[2], ...TP[3]); c.stroke();
  if (!gh && m.wild < .95){ const bz = k => [0, 1].map(j => (1 - k)**3*TP[0][j] + 3*(1 - k)**2*k*TP[1][j] + 3*(1 - k)*k*k*TP[2][j] + k**3*TP[3][j]);
    c.strokeStyle = pal.stripe; c.globalAlpha = (1 - m.wild)*.8; c.lineWidth = 11; for (const k of [.4, .62, .84]){ const [px, py] = bz(k), [qx, qy] = bz(k + .02), an = Math.atan2(qy - py, qx - px) + Math.PI/2;
    c.beginPath(); c.moveTo(px - Math.cos(an)*14, py - Math.sin(an)*14); c.lineTo(px + Math.cos(an)*14, py + Math.sin(an)*14); c.stroke(); } c.globalAlpha = 1; }
  // ---- far legs (darker)
  const leg = (hx, hy, kx, fx, w, col, phase, lift = 0) => { const s1 = sw(phase), up = Math.max(0, Math.cos(ph + phase))*walk*24 + lift;
    c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(kx + s1*30, lerp(hy, -up, .55), fx + s1*55, -10 - up); c.stroke();
    c.fillStyle = col; c.beginPath(); c.ellipse(fx + s1*55 + 12, -12 - up, w*.62, w*.32, 0, 0, TAU); c.fill(); };
  const armW = lerp(36, 74, A), hindW = lerp(44, 56, B);
  leg(-190, -Hh + 90, -230, -200, hindW*.9, pal.dark, Math.PI);
  leg(150, -Hs + 110, 170, 175, armW*.9, pal.dark, 0, o.armLift ? o.armLift*120 : 0);
  // ---- body
  c.beginPath();
  c.moveTo(-262, -Hh + 60);
  c.bezierCurveTo(-268, -Hh - 20, -200, -Hh - 40, -120, -Hh - 30);
  c.bezierCurveTo(-20, -Hh - 26 - B*10, 70, -Hs - 30, 150, -Hs - 22);
  c.bezierCurveTo(220, -Hs - 14, 250, -Hs + 60, 236, -Hs + 140 + B*10);
  c.bezierCurveTo(222, lerp(-140, -84, B), 150, lerp(-120, -80, B), 80, lerp(-128, -100, B));
  c.bezierCurveTo(-20, lerp(-120, -126, B), -150, -120, -215, -128);
  c.bezierCurveTo(-255, -134, -262, -Hh + 110, -262, -Hh + 60);
  c.closePath();
  c.fillStyle = gh ? pal.body : lg(c, 0, -Hs - 30, 0, -96, [[0, pal.light], [.55, pal.body], [1, pal.dark]]); c.fill(); ol();
  if (!gh){ c.save(); c.clip();
    c.fillStyle = pal.belly; c.globalAlpha = .7; c.beginPath(); c.ellipse(120, -110, 150, 50, -.1, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = pal.stripe; c.lineCap = 'round'; c.lineWidth = 16; c.globalAlpha = (1 - m.wild)*.85;
    for (let i = 0; i < 6; i++){ const sx = -200 + i*62; c.beginPath(); c.moveTo(sx - 6, -Hh - 40 - (i > 3 ? 30 : 0)); c.quadraticCurveTo(sx + 22, -Hh + 30, sx + 4, -Hh + 90); c.stroke(); }
    c.globalAlpha = m.wild*.32; c.fillStyle = pal.stripe; const r = rng(31); for (let i = 0; i < 18; i++){ c.beginPath(); c.ellipse(-210 + r()*380, -Hh + r()*150, 10 + r()*8, 7 + r()*5, r(), 0, TAU); c.fill(); }
    c.restore(); }
  // haunch
  c.beginPath(); c.ellipse(-178, -Hh + 76, lerp(70, 92, B), lerp(88, 104, B), .1, 0, TAU); c.fillStyle = gh ? pal.body : lg(c, 0, -Hh - 30, 0, -Hh + 170, [[0, pal.light], [1, pal.body]]); c.fill();
  // ---- near legs
  leg(-170, -Hh + 100, -215, -175, hindW, pal.body, 0);
  // the near forelimb: a big upper-arm muscle and a thick forearm (m.arms)
  const fs = sw(Math.PI), fup = Math.max(0, Math.cos(ph + Math.PI))*walk*24 + (o.armLift ? o.armLift*120 : 0);
  c.beginPath(); c.ellipse(152, -Hs + 126, lerp(40, 96, A), lerp(70, 116, A), .15, 0, TAU); c.fillStyle = gh ? pal.body : lg(c, 0, -Hs + 20, 0, -Hs + 230, [[0, pal.light], [1, pal.body]]); c.fill();
  leg(160, -Hs + 140, 185, 195, armW, pal.body, Math.PI, o.armLift ? o.armLift*120 : 0);
  if (o.bone){ c.save(); c.globalAlpha *= o.bone; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round'; c.lineWidth = lerp(10, 30, A)*o.boneW; c.beginPath(); c.moveTo(150, -Hs + 70); c.lineTo(178 + fs*30, -100 - fup*.5); c.stroke(); c.restore(); }
  // claws when the arms are huge
  if (A > .5 && !gh){ c.fillStyle = P.fang; for (let k = 0; k < 3; k++){ const cx = 195 + fs*55 + 12 + armW*.5 + k*0, cy = -12 - fup - 10 + k*10; c.beginPath(); c.moveTo(cx - 4, cy - 6); c.quadraticCurveTo(cx + 20*A, cy, cx + 6, cy + 10); c.closePath(); c.fill(); } }
  // ---- head
  const hx = 262 + B*6, hy = -Hs - 52 + B*14 + cr*30;
  c.save(); c.translate(hx, hy); c.rotate((o.headRot || 0) + Math.sin(t*1.6)*.02); const hs = lerp(1.2, .95, B); c.scale(hs, hs);
  const jaw = o.jaw || 0, sn = 1 + m.snout*.5;
  // ears
  const er = lerp(1, .42, m.wild);
  for (const [ex, col] of [[-30, pal.dark], [8, pal.body]]){ c.fillStyle = col; c.beginPath(); c.moveTo(ex - 34, -58); c.quadraticCurveTo(ex - 20, -58 - 110*er, ex + 2 + 10*(1 - er), -62 - 120*er); c.quadraticCurveTo(ex + 30, -60 - 40*er, ex + 34, -50); c.closePath(); c.fill(); if (col === pal.body) ol(4, .4);
    if (!gh && col === pal.body){ c.fillStyle = hexMix('#F4A9A5', pal.dark, m.wild*.7); c.beginPath(); c.moveTo(ex - 18, -62); c.quadraticCurveTo(ex - 10, -62 - 80*er, ex + 2 + 8*(1 - er), -66 - 86*er); c.quadraticCurveTo(ex + 18, -62 - 30*er, ex + 20, -56); c.closePath(); c.fill(); } }
  // lower jaw (hinged at (6, 34)), drawn under the skull; the inside of the mouth when open
  c.save(); c.translate(6, 36); c.rotate(jaw);
  if (jaw > .05){ c.fillStyle = gh ? pal.dark : P.mouth; c.beginPath(); c.moveTo(0, -6); c.lineTo(118*sn, -6); c.lineTo(110*sn, 14); c.lineTo(0, 18); c.closePath(); c.fill();
    if (!gh){ c.fillStyle = P.tongue; c.beginPath(); c.ellipse(60*sn, 4, 44*sn, 10, 0, 0, TAU); c.fill(); } }
  c.beginPath(); c.moveTo(-14, -4); c.lineTo(112*sn, -2); c.quadraticCurveTo(118*sn, 18 + 26*m.flange, 92*sn, 26 + 34*m.flange); c.quadraticCurveTo(40, 34 + 10*m.flange, -10, 26); c.closePath();
  c.fillStyle = gh ? pal.body : pal.belly; c.fill(); ol(4, .45);
  if (!gh){ c.fillStyle = P.fang; c.beginPath(); c.moveTo(98*sn, -2); c.lineTo(104*sn, -16); c.lineTo(110*sn, -2); c.closePath(); c.fill(); }
  c.restore();
  // inside of the open mouth above the jaw
  if (jaw > .05 && !gh){ c.fillStyle = P.mouth; c.beginPath(); c.moveTo(6, 36); c.lineTo(128*sn, 30); c.lineTo(6 + Math.cos(jaw)*118*sn, 36 + Math.sin(jaw)*118*sn); c.closePath(); c.fill(); }
  // skull + muzzle
  c.beginPath(); c.ellipse(0, 0, 104, 84, 0, 0, TAU); c.fillStyle = gh ? pal.body : lg(c, 0, -84, 0, 84, [[0, pal.light], [1, pal.body]]); c.fill(); ol();
  c.beginPath(); c.ellipse(76*sn, 18, 64*sn, 42, -.04, 0, TAU); c.fillStyle = gh ? pal.body : pal.light; c.fill(); ol(4, .4);
  if (!gh){ c.fillStyle = pal.belly; c.globalAlpha = .9; c.beginPath(); c.ellipse(92*sn, 32, 40*sn, 18, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = pal.stripe; c.lineWidth = 9; c.globalAlpha = (1 - m.wild)*.8; c.lineCap = 'round'; for (const k of [-40, -10, 20]){ c.beginPath(); c.moveTo(k, -80); c.lineTo(k + 8, -48); c.stroke(); } c.globalAlpha = 1; }
  // the saber (upper canine): grows from a small tooth (fang 0) to a long, flat, slightly curved blade (fang 1)
  const fl = lerp(18, 150, m.fang), fw = lerp(9, 24, m.fang), fx = 92*sn, fy = 40;
  if (o.fangCrack != null && !gh){ /* drawn after with cracks */ }
  c.save(); c.translate(fx, fy); c.rotate(o.fangRot || 0);
  c.beginPath(); c.moveTo(-fw, -6); c.quadraticCurveTo(-fw*1.1, fl*.55, -fw*.2 - fl*.06, fl); c.quadraticCurveTo(fw*.5, fl*.5, fw*.6, -6); c.closePath();
  c.fillStyle = gh ? pal.light : lg(c, -fw, 0, fw, 0, [[0, P.fang], [1, P.fangD]]); c.fill(); if (gh) inkStroke(c, 4, pal.line, .9); else inkStroke(c, 3, '#9C8762', .6);
  if (o.fangCrack && !gh){ const k = o.fangCrack; c.strokeStyle = '#3A2A20'; c.lineWidth = 4; c.lineCap = 'round'; c.globalAlpha = clamp(k*2);
    c.beginPath(); c.moveTo(-fw*.9, fl*.42); c.lineTo(-fw*.2, fl*.47); c.lineTo(-fw*.5, fl*.52); c.lineTo(fw*.3, fl*.58); c.stroke(); c.globalAlpha = 1; }
  c.restore();
  // nose + mouth line + whiskers
  c.fillStyle = gh ? pal.line : P.nose; c.beginPath(); c.moveTo(132*sn, 2); c.lineTo(140*sn, 14); c.lineTo(126*sn, 18); c.closePath(); c.fill();
  if (!gh && jaw < .05){ c.strokeStyle = pal.line; c.lineWidth = 4; c.globalAlpha = .7; c.beginPath(); c.moveTo(128*sn, 22); c.quadraticCurveTo(110*sn, 40, 70*sn, 38); c.stroke(); c.globalAlpha = 1; }
  if (!gh && m.wild < .9){ c.strokeStyle = 'rgba(255,255,255,.85)'; c.globalAlpha = 1 - m.wild; c.lineWidth = 3; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(100*sn, 22 + k*8); c.lineTo(200*sn + Math.sin(t*2 + k)*6, 6 + k*16); c.stroke(); } c.globalAlpha = 1; }
  // eye
  c.save(); c.translate(36, -18); const ey = o.eye || 'n', lk = o.look || [.3, 0];
  if (ey === 'happy'){ c.strokeStyle = pal.line; c.lineWidth = 7; c.beginPath(); c.arc(0, 6, 18, Math.PI*1.1, Math.PI*1.9); c.stroke(); }
  else {
    const ew = ey === 'wide' ? 30 : 26, eh = ey === 'wide' ? 26 : ey === 'angry' ? 15 : 20;
    c.fillStyle = pal.eye; c.beginPath(); c.ellipse(0, 0, ew, eh, -.1, 0, TAU); c.fill(); if (!gh) inkStroke(c, 4, P.ink, .8);
    if (!gh){ c.fillStyle = pal.iris; c.beginPath(); c.ellipse(lk[0]*10, lk[1]*6, ey === 'wide' ? 13 : 7, eh*.85, 0, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-6, -8, 5, 0, TAU); c.fill(); }
    if (ey === 'angry' || m.wild > .6){ c.fillStyle = gh ? pal.body : pal.dark; c.beginPath(); c.moveTo(-36, -22); c.lineTo(34, -12); c.lineTo(34, -30); c.lineTo(-36, -34); c.closePath(); c.fill(); }
    if (ey === 'cross'){ c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath(); c.moveTo(-14, -14); c.lineTo(14, 14); c.moveTo(14, -14); c.lineTo(-14, 14); c.stroke(); }
  }
  c.restore();
  c.restore(); // head
  c.restore();
}
// the ghost of the final form: the fully morphed felid as a glowing translucent-green silhouette (drawn offscreen so the parts
// do not double up where they overlap), with a soft glow and a slow shimmer
let GC = null;
function ghost(c, x, y, s, a, o = {}){
  if (a <= 0) return;
  if (!GC){ GC = document.createElement('canvas'); GC.width = W; GC.height = H; }
  const g = GC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(c.getTransform());
  felid(g, x, y, s, o.m || M1, {...o, ghost:true});
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(a)*(o.alpha ?? .42)*(.92 + .08*Math.sin((o.t || 0)*5)); c.shadowColor = 'rgba(92,242,106,.95)'; c.shadowBlur = 40; c.drawImage(GC, 0, 0); c.restore();
}
// the bison, side view facing right (o.dir -1 faces left); (x, y) = ground under its belly. ~760 px long, ~520 px to the hump at s = 1.
// o: t, walk, ph, kick 0..1 (bucks, back legs up), lie 0..1 (falls on its side), snort (puff time), head (lowers the head), eye ('n'|'wide'|'x')
function bison(c, x, y, s, o = {}){
  const t = o.t || 0, dir = o.dir || 1, walk = o.walk || 0, ph = o.ph ?? t*8, kick = o.kick || 0, lie = o.lie || 0, hd = o.head || 0;
  c.save(); c.translate(x, y); c.scale(s*dir, s*(o.squash || 1));
  if (!o.noShadow) ground(c, 0, 6, 420*(1 - lie*.2), .2);
  c.translate(0, -lie*60); c.rotate(-kick*.22 + lie*1.25); if (lie) c.translate(lie*60, lie*40);
  const leg = (lx, phase, far, back) => { const s1 = Math.sin(ph + phase)*walk, up = Math.max(0, Math.cos(ph + phase))*walk*24 + (back ? kick*90 : 0);
    c.strokeStyle = far ? P.bisD : P.bis; c.lineCap = 'round'; c.lineWidth = 40; c.beginPath(); c.moveTo(lx, -200); c.lineTo(lx + s1*30 + (back ? -kick*60 : 0), -110 - up*.5); c.lineTo(lx + s1*44 + (back ? -kick*120 : 0), -18 - up); c.stroke();
    c.fillStyle = P.hoof; c.beginPath(); c.roundRect(lx + s1*44 + (back ? -kick*120 : 0) - 24, -26 - up, 48, 26, 8); c.fill(); };
  leg(-230, Math.PI, true, true); leg(170, 0, true, false);
  // tail
  const tw = Math.sin(t*3)*.3; c.strokeStyle = P.bisD; c.lineWidth = 14; c.beginPath(); c.moveTo(-330, -330); c.quadraticCurveTo(-380, -260 + tw*40, -370 + tw*30, -180); c.stroke();
  c.fillStyle = P.bisD; c.beginPath(); c.ellipse(-370 + tw*30, -170, 18, 34, tw, 0, TAU); c.fill();
  // hindquarters + belly
  c.beginPath(); c.moveTo(-340, -260); c.bezierCurveTo(-350, -350, -260, -390, -120, -400); c.lineTo(80, -430); c.lineTo(160, -150); c.bezierCurveTo(40, -150, -100, -160, -250, -170); c.bezierCurveTo(-320, -180, -340, -210, -340, -260); c.closePath();
  c.fillStyle = lg(c, 0, -420, 0, -150, [[0, '#76502F'], [1, P.bis]]); c.fill(); inkStroke(c, 5, '#2A1A10', .5);
  // the great woolly hump and front
  c.beginPath(); c.moveTo(-60, -400); c.bezierCurveTo(-20, -540, 160, -580, 260, -500); c.bezierCurveTo(330, -440, 350, -330, 330, -240); c.bezierCurveTo(300, -150, 220, -120, 120, -140); c.bezierCurveTo(30, -160, -40, -250, -60, -400); c.closePath();
  c.fillStyle = lg(c, 0, -580, 0, -140, [[0, P.woolL], [1, P.wool]]); c.fill(); inkStroke(c, 5, '#2A1A10', .5);
  c.strokeStyle = 'rgba(60,35,18,.35)'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 9; i++){ const a = -2.6 + i*.28, rx = 120 + Math.cos(a)*170, ry = -350 + Math.sin(a)*170; c.beginPath(); c.moveTo(rx, ry); c.quadraticCurveTo(rx + 10, ry + 26, rx - 4, ry + 50); c.stroke(); }
  leg(-200, 0, false, true); leg(210, Math.PI, false, false);
  // head (low, in front of the hump)
  c.save(); c.translate(330, -260 + hd*60); c.rotate(.1 + hd*.25 + Math.sin(t*2)*.02);
  c.fillStyle = P.wool; c.beginPath(); c.ellipse(-10, -10, 110, 120, .2, 0, TAU); c.fill(); inkStroke(c, 4, '#2A1A10', .45);
  c.fillStyle = P.bisD; c.beginPath(); c.moveTo(20, -60); c.bezierCurveTo(120, -50, 150, 20, 140, 80); c.bezierCurveTo(120, 120, 40, 120, 0, 90); c.bezierCurveTo(-30, 40, -20, -40, 20, -60); c.closePath(); c.fill();
  // beard
  c.fillStyle = P.wool; c.beginPath(); c.moveTo(-20, 60); c.quadraticCurveTo(10, 180, 60, 170); c.quadraticCurveTo(80, 120, 90, 100); c.closePath(); c.fill();
  // horn
  c.fillStyle = P.horn; c.beginPath(); c.moveTo(-20, -80); c.quadraticCurveTo(-30, -150, 20, -170); c.quadraticCurveTo(0, -140, 16, -86); c.closePath(); c.fill(); inkStroke(c, 3, '#8C7D60', .6);
  // eye + nostril
  const ey = o.eye || 'n';
  if (ey === 'x'){ c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; c.beginPath(); c.moveTo(40, -20); c.lineTo(66, 6); c.moveTo(66, -20); c.lineTo(40, 6); c.stroke(); }
  else { c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(52, -8, ey === 'wide' ? 20 : 15, ey === 'wide' ? 18 : 12, 0, 0, TAU); c.fill(); c.fillStyle = P.ink; c.beginPath(); c.arc(56, -6, ey === 'wide' ? 7 : 8, 0, TAU); c.fill(); if (o.angry){ c.fillStyle = P.bisD; c.beginPath(); c.moveTo(28, -26); c.lineTo(80, -14); c.lineTo(80, -32); c.lineTo(28, -40); c.closePath(); c.fill(); } }
  c.fillStyle = '#1A100A'; c.beginPath(); c.ellipse(128, 56, 9, 6, .4, 0, TAU); c.fill();
  c.restore();
  // snort puffs
  if (o.snort != null){ const u = (t - o.snort)/.7; if (u > 0 && u < 1){ c.fillStyle = `rgba(255,255,255,${.8*(1 - u)})`; for (let i = 0; i < 4; i++){ c.beginPath(); c.arc(480 + u*140 + i*30, -170 + hd*60 + i*14 - u*30, 26 + u*40 - i*4, 0, TAU); c.fill(); } } }
  c.restore();
}
// a lion's head in profile facing right, with the jaw opening by `jaw` radians. (x, y) = centre of the skull; s = 1 → ~420 px tall with the mane
function lionHead(c, x, y, s, o = {}){
  const t = o.t || 0, jaw = o.jaw || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = P.mane; c.beginPath(); for (let i = 0; i < 22; i++){ const a = i/22*TAU, r = 210 + (i % 2 ? 26 : 0) + Math.sin(t*2 + i)*4; c.lineTo(-40 + Math.cos(a)*r, Math.sin(a)*r); } c.closePath(); c.fill();
  c.fillStyle = P.maneL; c.beginPath(); c.arc(-40, 0, 170, 0, TAU); c.fill();
  c.save(); c.translate(30, 40); c.rotate(jaw); c.fillStyle = P.mouth; if (jaw > .05){ c.beginPath(); c.moveTo(0, -4); c.lineTo(140, -4); c.lineTo(130, 14); c.lineTo(0, 18); c.closePath(); c.fill(); }
  c.fillStyle = '#F2DDB8'; c.beginPath(); c.moveTo(-10, -4); c.lineTo(138, 0); c.quadraticCurveTo(140, 30, 110, 36); c.quadraticCurveTo(40, 40, -10, 28); c.closePath(); c.fill(); inkStroke(c, 4, '#5A3A22', .45);
  c.fillStyle = P.fang; c.beginPath(); c.moveTo(116, 0); c.lineTo(122, -18); c.lineTo(128, 0); c.closePath(); c.fill(); c.restore();
  if (jaw > .05){ c.fillStyle = P.mouth; c.beginPath(); c.moveTo(30, 40); c.lineTo(160, 34); c.lineTo(30 + Math.cos(jaw)*140, 40 + Math.sin(jaw)*140); c.closePath(); c.fill(); }
  c.beginPath(); c.ellipse(20, 0, 110, 92, 0, 0, TAU); c.fillStyle = lg(c, 0, -92, 0, 92, [[0, '#E9BC78'], [1, P.lion]]); c.fill(); inkStroke(c, 5, '#5A3A22', .5);
  c.beginPath(); c.ellipse(110, 20, 70, 46, 0, 0, TAU); c.fillStyle = '#E9BC78'; c.fill(); inkStroke(c, 4, '#5A3A22', .4);
  c.fillStyle = P.fang; c.beginPath(); c.moveTo(120, 40); c.lineTo(128, 70); c.lineTo(136, 40); c.closePath(); c.fill();
  c.fillStyle = '#5A3022'; c.beginPath(); c.moveTo(172, 4); c.lineTo(182, 18); c.lineTo(164, 22); c.closePath(); c.fill();
  c.fillStyle = '#F2C94C'; c.beginPath(); c.ellipse(60, -24, 22, 15, -.1, 0, TAU); c.fill(); c.fillStyle = P.ink; c.beginPath(); c.ellipse(64, -24, 7, 12, 0, 0, TAU); c.fill();
  c.fillStyle = P.mane; c.beginPath(); c.ellipse(-30, -86, 30, 34, -.3, 0, TAU); c.fill();
  c.restore();
}
// a pencil lying at an angle: (x, y) = its sharpened tip; L = length
function pencil(c, x, y, L, rot){ c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = '#F7D9A8'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-L*.11, -20); c.lineTo(-L*.11, 20); c.closePath(); c.fill();
  c.fillStyle = P.ink; c.beginPath(); c.moveTo(0, 0); c.lineTo(-L*.035, -7); c.lineTo(-L*.035, 7); c.closePath(); c.fill();
  c.fillStyle = lg(c, 0, -22, 0, 22, [[0, '#FFE066'], [.5, '#FFC21A'], [1, '#E8A20C']]); c.fillRect(-L*.86, -22, L*.75, 44);
  c.fillStyle = '#C9CFD8'; c.fillRect(-L*.92, -24, L*.06, 48); c.fillStyle = '#F49AA8'; c.beginPath(); c.roundRect(-L, -22, L*.09, 44, 10); c.fill();
  c.strokeStyle = 'rgba(160,100,0,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-L*.86, -7); c.lineTo(-L*.11, -7); c.moveTo(-L*.86, 8); c.lineTo(-L*.11, 8); c.stroke();
  c.restore(); }
// a Smilodon skull in profile facing right; (x, y) = middle of the skull, s = 1 → ~300 px long
function skull(c, x, y, s, rot = 0, o = {}){ c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = o.col || P.skull; c.beginPath(); c.moveTo(-150, -10); c.bezierCurveTo(-140, -90, -20, -110, 60, -70); c.bezierCurveTo(110, -50, 150, -30, 160, 0); c.lineTo(150, 30); c.lineTo(-120, 40); c.bezierCurveTo(-150, 30, -156, 10, -150, -10); c.closePath(); c.fill(); inkStroke(c, 5, '#6E5A3A', .6);
  c.fillStyle = '#3A2E24'; c.beginPath(); c.ellipse(40, -30, 30, 24, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-30, 6, 44, 20, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(140, -2, 10, 12, 0, 0, TAU); c.fill();
  c.fillStyle = o.col || P.skull; c.beginPath(); c.moveTo(-100, 46); c.lineTo(120, 44); c.quadraticCurveTo(110, 80, 70, 84); c.lineTo(-90, 70); c.closePath(); c.fill(); inkStroke(c, 4, '#6E5A3A', .5);
  c.fillStyle = P.fang; c.beginPath(); c.moveTo(96, 28); c.quadraticCurveTo(92, 110, 70, 170); c.quadraticCurveTo(110, 110, 120, 28); c.closePath(); c.fill(); inkStroke(c, 4, '#6E5A3A', .55);
  c.restore(); }
// the 4 "problem" slots along the top of the screen (screen space). act = the times each slot lights up, done = when it is ticked
const SLOT_ON = [4.01, 9.95, 15.89, 23.93], SLOT_DONE = [9.03, 15.07, 22.91, 31.82], SLOT_IN = 3.55, SLOT_OUT = 32.93;
const SLOT_ICON = ['×60', 'arm', 'fang', '1/3'];
function slots(c, t){
  if (t < SLOT_IN || t > SLOT_OUT + .6) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const out = easeIn(tin(t, SLOT_OUT, .5));
  for (let i = 0; i < 4; i++){
    const x = 540 + (i - 1.5)*190, y = 200 - out*400 + Math.sin(t*2 + i)*3, inU = popIn(t, SLOT_IN + i*.07, .3);
    if (inU <= 0) continue; const on = t >= SLOT_ON[i], done = t >= SLOT_DONE[i], cur = on && !done;
    c.save(); c.translate(x, y); const sc = inU*(1 + .14*bump(t, SLOT_ON[i], .3) + .2*bump(t, SLOT_DONE[i], .3)); c.scale(sc, sc);
    if (cur){ soft(c, 0, 0, 150, 'rgba(255,170,40,.6)'); }
    c.fillStyle = done ? lg(c, 0, -70, 0, 70, [[0, '#8CFF96'], [1, '#2FB84A']]) : cur ? lg(c, 0, -70, 0, 70, [[0, '#FFD460'], [1, '#FF8A1E']]) : 'rgba(255,255,255,.82)';
    c.beginPath(); c.roundRect(-72, -72, 144, 144, 30); c.fill(); c.lineWidth = 8; c.strokeStyle = P.ink; c.stroke();
    c.font = '900 84px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (done){ c.strokeStyle = '#FFFFFF'; c.lineWidth = 18; c.lineCap = 'round'; c.lineJoin = 'round'; const k = tin(t, SLOT_DONE[i], .2); c.beginPath(); c.moveTo(-34, 2); c.lineTo(-10, 28); if (k > .5) c.lineTo(lerp(-10, 36, (k - .5)*2), lerp(28, -30, (k - .5)*2)); c.stroke(); }
    else { c.fillStyle = cur ? '#FFFFFF' : 'rgba(43,34,48,.55)'; c.fillText(String(i + 1), 0, 6); }
    c.restore();
  }
  c.restore();
}

// ------------------------------------------------------------ small helpers for the scenes
// where the felid's head is (local units, before the s scale) and how big it is drawn
function headAt(m = M0, cr = 0){ const B = m.bulk ?? 0; return {x: 262 + B*6, y: -(lerp(318, 342, B) - cr*60) - 52 + B*14 + cr*30, s: lerp(1.2, .95, B)}; }
// the cat partly morphed: after "grows" it has the body, after "thicker" the arms, after "fangs grow" the sabers, after "This is" the rest
function stage(t){
  const b = t < 9.2 ? seg(t, 7.59, 8.4) : 1, a = seg(t, 12.93, 13.4), f = seg(t, 19.28, 19.9), r = seg(t, 34.22, 34.6);
  return {bulk: b, arms: a, fang: f, tail: r, wild: lerp(0, .5, b) + .2*f + .3*r, flange: .35*f, snout: .15*r};
}
// a tiny cat for the pile on the scale
function miniCat(c, x, y, r, k){ c.fillStyle = k % 3 ? P.cat : P.catD; c.beginPath(); c.ellipse(x, y, r*1.3, r, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(x + r*1.1, y - r*.6, r*.75, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + r*.6, y - r*1.1); c.lineTo(x + r*.8, y - r*1.9); c.lineTo(x + r*1.2, y - r*1.2); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + r*1.2, y - r*1.2); c.lineTo(x + r*1.7, y - r*1.85); c.lineTo(x + r*1.8, y - r*.9); c.closePath(); c.fill(); }
// a humerus as an X-ray: outer bone and the hollow marrow channel; wall 0..1 = how thick the bone wall is
function humerus(c, x, y, L, w, wall, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0);
  const shaft = () => { c.beginPath(); c.moveTo(-w*.5, -L*.36); c.quadraticCurveTo(-w*.42, 0, -w*.5, L*.36); c.lineTo(w*.5, L*.36); c.quadraticCurveTo(w*.42, 0, w*.5, -L*.36); c.closePath(); };
  if (o.glow){ c.shadowColor = o.glow; c.shadowBlur = 40; }
  c.fillStyle = P.bone; c.beginPath(); c.ellipse(0, -L*.42, w*.95, w*.62, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, L*.42, w*.85, w*.55, 0, 0, TAU); c.fill(); shaft(); c.fill();
  c.shadowBlur = 0; const iw = w*lerp(.72, .22, wall);
  c.fillStyle = 'rgba(14,29,54,.85)'; c.beginPath(); c.roundRect(-iw/2, -L*.3, iw, L*.6, iw/2); c.fill();
  c.restore();
}
// a living big cat's head icon (for the bone line-up): 'lion' | 'tiger' | 'leopard'
function catIcon(c, x, y, r, kind){ c.save(); c.translate(x, y);
  if (kind === 'lion'){ c.fillStyle = P.mane; c.beginPath(); c.arc(0, 0, r*1.35, 0, TAU); c.fill(); }
  c.fillStyle = kind === 'tiger' ? '#F08A2E' : kind === 'leopard' ? '#E8B860' : P.lion;
  for (const ex of [-1, 1]){ c.beginPath(); c.arc(ex*r*.7, -r*.75, r*.32, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); inkStroke(c, 4, '#5A3A22', .5);
  if (kind === 'tiger'){ c.strokeStyle = P.ink; c.lineWidth = r*.12; c.lineCap = 'round'; for (const k of [-.45, 0, .45]){ c.beginPath(); c.moveTo(k*r, -r*.95); c.lineTo(k*r*.8, -r*.55); c.stroke(); } }
  if (kind === 'leopard'){ c.fillStyle = '#5A3A22'; for (const [a, b] of [[-.5, -.5], [.45, -.55], [-.65, .1], [.6, .15], [0, -.75]]){ c.beginPath(); c.arc(a*r, b*r, r*.1, 0, TAU); c.fill(); } }
  c.fillStyle = '#F2DDB8'; c.beginPath(); c.ellipse(0, r*.35, r*.5, r*.36, 0, 0, TAU); c.fill();
  c.fillStyle = P.ink; for (const ex of [-1, 1]){ c.beginPath(); c.arc(ex*r*.36, -r*.12, r*.1, 0, TAU); c.fill(); }
  c.fillStyle = '#5A3022'; c.beginPath(); c.moveTo(-r*.14, r*.18); c.lineTo(r*.14, r*.18); c.lineTo(0, r*.32); c.closePath(); c.fill();
  c.restore(); }
// the balance scale: pole at x, beam at y, tilt a (radians, + = right side down). returns the two pan positions
function balance(c, x, y, a, L = 430){
  c.fillStyle = '#8C6A4A'; c.beginPath(); c.roundRect(x - 16, y, 32, 1300 - y, 10); c.fill(); c.beginPath(); c.ellipse(x, 1300, 160, 26, 0, 0, TAU); c.fill();
  const lx = x - Math.cos(a)*L, ly = y - Math.sin(a)*L, rx = x + Math.cos(a)*L, ry = y + Math.sin(a)*L;
  c.strokeStyle = '#6E5136'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx, ly); c.lineTo(rx, ry); c.stroke();
  c.fillStyle = P.gold; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); inkStroke(c, 5, '#6E5136', .7);
  const pans = [[lx, ly + 300], [rx, ry + 300]];
  for (const [px, py] of pans){ c.strokeStyle = 'rgba(110,81,54,.8)'; c.lineWidth = 6; c.beginPath(); c.moveTo(px, py - 300); c.lineTo(px - 150, py); c.moveTo(px, py - 300); c.lineTo(px + 150, py); c.stroke();
    c.fillStyle = '#B8875A'; c.beginPath(); c.moveTo(px - 175, py); c.lineTo(px + 175, py); c.quadraticCurveTo(px + 150, py + 50, px, py + 54); c.quadraticCurveTo(px - 150, py + 50, px - 175, py); c.closePath(); c.fill(); inkStroke(c, 5, '#6E5136', .6); }
  return pans;
}
// a modern skyline + palms (Los Angeles today), rising out of the horizon by u
function skyline(c, gy, u, t){ if (u <= 0) return; const r = rng(41); c.save();
  const rise = (1 - easeOut(u))*500;
  for (let i = 0; i < 14; i++){ const w = 70 + r()*90, h = 180 + r()*520*(i > 4 && i < 10 ? 1.4 : .8), x = -240 + i*112 + r()*30;
    c.fillStyle = i % 2 ? '#B7A6D8' : '#A391CB'; c.globalAlpha = clamp(u*1.5); c.fillRect(x, gy - h + rise - 40, w, h + 40);
    c.fillStyle = 'rgba(255,240,200,.55)'; for (let yy = gy - h + rise; yy < gy - 30 + rise; yy += 40) for (let xx = x + 12; xx < x + w - 16; xx += 26) if (r() > .35) c.fillRect(xx, yy, 12, 18); }
  for (const [x, h] of [[90, 520], [330, 440], [760, 560], [990, 470]]){ const k = popIn(u*1.6 - .3, 0, 1); if (k <= 0) continue;
    c.globalAlpha = 1; c.save(); c.translate(x, gy + 10); c.scale(k, k); c.strokeStyle = '#7A5A3A'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, -h*.5, 10, -h); c.stroke();
    c.fillStyle = '#4E9A4A'; for (let f = 0; f < 7; f++){ c.save(); c.translate(10, -h); c.rotate(-Math.PI + f*Math.PI/6 + Math.sin(t*1.5 + f)*.05); c.beginPath(); c.ellipse(70, 0, 80, 16, .25, 0, TAU); c.fill(); c.restore(); } c.restore(); }
  c.restore(); }
// a tar pit: a glossy black pool with slow bubbles
function tarPit(c, x, y, rx, ry, t, seed = 51){ c.save();
  c.fillStyle = '#6B4A2E'; c.beginPath(); c.ellipse(x, y + 8, rx + 40, ry + 18, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, x, y - ry, x, y + ry, [[0, '#3A3140'], [1, P.tar]]); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(x - rx*.35, y - ry*.35, rx*.3, ry*.18, -.1, 0, TAU); c.fill();
  const r = rng(seed); for (let i = 0; i < 5; i++){ const bx = x + (r() - .5)*rx*1.4, by = y + (r() - .5)*ry*.9, ph = (t*.7 + r()) % 1, R = 6 + ph*26*(.6 + r()*.6);
    c.strokeStyle = `rgba(120,110,130,${.8*(1 - ph)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(bx, by, R, R*.45, 0, 0, TAU); c.stroke(); }
  c.restore(); }
// an orange cat held by Mauricio (front view), drawn in his local units; stare 0..1 = it stares at the camera
function heldCat(t, stare = 0){ return g => { g.save();
  g.lineCap = 'round'; g.strokeStyle = P.cat; g.lineWidth = 34; g.beginPath(); g.moveTo(-150, 360); g.quadraticCurveTo(-230, 420 + Math.sin(t*2)*20, -200, 520); g.stroke();
  g.fillStyle = lg(g, 0, 250, 0, 420, [[0, P.catL], [1, P.cat]]); g.beginPath(); g.ellipse(0, 345, 190, 82, 0, 0, TAU); g.fill();
  g.translate(10, 205); g.rotate(Math.sin(t*1.7)*.05*(1 - stare));
  g.fillStyle = P.cat; for (const ex of [-1, 1]){ g.beginPath(); g.moveTo(ex*28, -50); g.lineTo(ex*78, -128); g.lineTo(ex*92, -24); g.closePath(); g.fill(); }
  g.fillStyle = '#F4A9A5'; for (const ex of [-1, 1]){ g.beginPath(); g.moveTo(ex*46, -56); g.lineTo(ex*74, -104); g.lineTo(ex*80, -46); g.closePath(); g.fill(); }
  g.fillStyle = lg(g, 0, -90, 0, 90, [[0, P.catL], [1, P.cat]]); g.beginPath(); g.ellipse(0, 0, 100, 84, 0, 0, TAU); g.fill();
  g.strokeStyle = P.catS; g.lineWidth = 9; g.lineCap = 'round'; for (const k of [-24, 0, 24]){ g.beginPath(); g.moveTo(k, -82); g.lineTo(k*.8, -56); g.stroke(); }
  for (const ex of [-38, 38]){ const er = 21 + stare*7; g.fillStyle = '#C8E85A'; g.beginPath(); g.ellipse(ex, -8, 24 + stare*6, er, 0, 0, TAU); g.fill(); g.fillStyle = P.ink;
    g.beginPath(); g.ellipse(ex, -6, lerp(7, 3.5, stare), 18 + stare*6, 0, 0, TAU); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex + 7, -15, 4, 0, TAU); g.fill(); }
  g.fillStyle = P.nose; g.beginPath(); g.moveTo(-10, 24); g.lineTo(10, 24); g.lineTo(0, 34); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; for (const fx of [-1, 1]) for (let k = 0; k < 2; k++){ g.beginPath(); g.moveTo(fx*30, 34 + k*8); g.lineTo(fx*110, 24 + k*18); g.stroke(); }
  g.restore(); }; }
function mau(c, x, y, s, mp, o = {}){ MAU.mauBust(c, x, y, s, {...mp, prop:o.prop}); }
// the five saber-tooth lineages (palettes and shapes for felid())
const LINES = [
  {m:{...M1}, pal:null},
  {m:{bulk:.8, arms:.8, fang:1, tail:.9, wild:1, flange:1, snout:.05}, pal:{body:'#8E6B4E', light:'#B08A66', dark:'#6E5038', stripe:'#5E4430', belly:'#C9A783', line:'#3E2A1C', eye:'#F2B33D', iris:'#2B2230'}},
  {m:{bulk:.3, arms:.4, fang:.8, tail:.2, wild:1, flange:.6, snout:.1}, pal:{body:'#7D7470', light:'#A39A94', dark:'#5E5652', stripe:'#4E4642', belly:'#C4BBB2', line:'#3A3432', eye:'#F2B33D', iris:'#2B2230'}},
  {m:{bulk:.1, arms:.3, fang:.7, tail:.1, wild:1, flange:.5, snout:.6, low:1}, pal:{body:'#6E5A4A', light:'#927A66', dark:'#4F3F33', stripe:'#3E3128', belly:'#B9A48C', line:'#2E241C', eye:'#F2B33D', iris:'#2B2230'}},
  {m:{bulk:.5, arms:.6, fang:1, tail:0, wild:1, flange:1.4, snout:.5}, pal:{body:'#A08C6C', light:'#C4AE8A', dark:'#7A6850', stripe:'#5A4A36', belly:'#DCCBAA', line:'#3E3224', eye:'#F2B33D', iris:'#2B2230'}},
];
function kangaroo(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#B97A4A';
  c.beginPath(); c.ellipse(0, -170, 70, 120, -.25, 0, TAU); c.fill(); c.beginPath(); c.ellipse(40, -310, 42, 34, .3, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(16, -350, 12, 34, -.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(36, -356, 12, 34, .1, 0, TAU); c.fill();
  c.strokeStyle = '#B97A4A'; c.lineCap = 'round'; c.lineWidth = 34; c.beginPath(); c.moveTo(-40, -90); c.quadraticCurveTo(-170, -40, -230, 0); c.stroke();
  c.lineWidth = 30; c.beginPath(); c.moveTo(10, -60); c.lineTo(30, -10); c.lineTo(110, -4); c.stroke();
  c.fillStyle = '#D9A574'; c.beginPath(); c.ellipse(40, -150, 40, 48, 0, 0, TAU); c.fill(); c.fillStyle = '#B97A4A'; c.beginPath(); c.arc(50, -196, 20, 0, TAU); c.fill();
  c.fillStyle = P.ink; c.beginPath(); c.arc(62, -318, 6, 0, TAU); c.fill(); c.beginPath(); c.arc(58, -200, 4, 0, TAU); c.fill(); c.restore(); }

// ===================================================================== SCENES (times are the voice's, words.json)
// ---- 0.00–2.01 "If your cat had to hunt bison" — frame 0: a bison is falling into the living room over your cat (the 'drop'
//      sound: falling whistle from frame 0). It lands at 0.75 s (the crash), the cat jumps, crouches to hunt on "had to hunt",
//      and the camera whips to the snorting bison on "bison"
const LAND = .75;
function bisonY(t){ if (t >= LAND) return 1300; const T0 = .3; return 380 + 920*((t + T0)**2 - T0**2)/((LAND + T0)**2 - T0**2); }
function fallWorld(c, t){
  roomLow(c, t, {gy: 1300, wx: 800, fx: 200, rx: 600});
  const by = bisonY(t), air = t < LAND;
  // the shadow on the floor grows as it comes down
  const sh = clamp((by - 380)/920); c.fillStyle = `rgba(70,40,20,${lerp(.08, .26, sh)})`; c.beginPath(); c.ellipse(300, 1306, lerp(170, 330, sh), lerp(20, 40, sh), 0, 0, TAU); c.fill();
  crack(c, 300, 1312, 1.5, tin(t, LAND, .08));
  if (air) fallLines(c, 300, by - 640, by - 120, 560, 1);
  const sq = 1 - .2*bump(t, LAND, .22);
  const tilt = air ? -.42*(1 - clamp((by - 380)/920))**1.3 : 0; c.save(); c.translate(300, by - 160); c.rotate(tilt); c.translate(-300, -(by - 160));
  bison(c, 300, by, .75, {t, noShadow: air, squash: sq, eye: t < LAND ? 'wide' : 'n', snort: 1.45, head: air ? -.2 : .2*bump(t, 1.41, .4), angry: t > 1.3}); c.restore();
  dust(c, 300, 1300, t, LAND, 11, 560);
  // the cat: looking up, jumps at the crash, then crouches to hunt
  const jy = t > LAND && t < LAND + .32 ? Math.sin((t - LAND)/.32*Math.PI)*150 : 0;
  const cr = seg(t, .95, 1.25), up = 1 - seg(t, LAND, LAND + .2);
  felid(c, 950, 1300 - jy, .5, M0, {t, dir: -1, eye: t < LAND ? 'wide' : t < 1.0 ? 'wide' : 'angry', look: [.2, -.8*up], headRot: -.38*up + .1*cr, crouch: cr*.7});
  if (t > LAND && t < LAND + .5){ c.save(); c.strokeStyle = 'rgba(43,34,48,.8)'; c.lineWidth = 8; c.lineCap = 'round'; const a = 1 - (t - LAND)/.5;
    for (const [dx, dy, l] of [[-60, -260, 50], [0, -290, 60], [60, -260, 50]]){ c.globalAlpha = a; c.beginPath(); c.moveTo(950 + dx, 1300 - jy + dy); c.lineTo(950 + dx*1.4, 1300 - jy + dy - l); c.stroke(); } c.restore(); }
}
S.sFall = (c, t) => {
  c.save();
  cam(c, t, [[-1, 525, 860, 1.0, -.03], [0, 525, 860, 1.0, -.03], [LAND, 545, 1000, 1.12, .01], [.84, 600, 1000, 1.08], [1.25, 860, 1110, 1.55, .03, 'o'], [1.41, 760, 1090, 1.5, .02], [1.62, 470, 1000, 1.65, -.04, 'o'], [2.01, 460, 1000, 1.72, -.05]],
    {p: [[LAND, .14], [1.41, .12]], sh: [[LAND, 34], [1.45, 6]]});
  fallWorld(c, t);
  c.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = rg(c, 540, 900, 420, 1250, [[0, 'rgba(60,30,10,0)'], [1, 'rgba(60,30,10,.45)']]); c.fillRect(0, 0, 1080, 1920); c.restore();
  flash(c, t, LAND, .35, .2);
};
// ---- 2.01–3.55 "it would turn into this" — close on the cat; it turns round on "turn", green sparks swirl on "into", and on "this"
//      the camera pulls back as the giant green ghost of Smilodon blooms around it (the promise of the whole video)
const GX = 430, GY = 1310, GS = 1.3, CS0 = .333;   // the ghost and the small cat on the same ground point
S.sTurn = (c, t) => {
  c.save();
  const k = seg(t, 2.8, 3.25);
  cam(c, t, [[2.01, GX + 30, GY - 150, 2.5, .03], [2.59, GX + 30, GY - 160, 2.7, -.03], [2.8, GX + 30, GY - 170, 2.75], [3.3, 540, 960, 1.0, 0, 'o'], [3.55, 540, 950, 1.02]], {p: [[2.8, .1]], sh: [[2.82, 10]]});
  roomLow(c, t, {gy: GY, wx: 820, fx: 160, rx: GX + 40});
  ghost(c, GX, GY, GS*(.85 + .15*popIn(t, 2.8, .45)), tin(t, 2.8, .2), {t});
  const turn = seg(t, 2.34, 2.62), dir = turn < .5 ? -1 : 1, sx = Math.abs(Math.cos(turn*Math.PI));
  c.save(); c.translate(GX, GY); c.scale(Math.max(.08, sx), 1); c.translate(-GX, -GY);
  felid(c, GX, GY, CS0, M0, {t, dir, eye: t > 2.8 ? 'wide' : 'n', look: [.4, -.3]});
  c.restore();
  if (t > 2.59 && t < 3.1){ const r = rng(8); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++){ const a = r()*TAU + t*6, d = 60 + r()*90 + (t - 2.59)*120; soft(c, GX + 40 + Math.cos(a)*d, GY - 90 + Math.sin(a)*d*.6, 16, 'rgba(92,242,106,.9)'); } c.restore(); }
  ring(c, GX + 40, GY - 250, t, 2.8, 700, '92,242,106', .6, 22);
  c.restore();
  flash(c, t, 2.8, .4, .25, '200,255,200');
};
// ---- 3.55–4.50 "Problem one" — the same ghost and cat, now out on the Ice Age prairie; the 4 problem slots pop in along the top
//      and slot 1 lights on "one"; a bison wanders in on the left
S.sP1 = (c, t) => {
  c.save(); cam(c, t, [[3.55, 540, 960, 1.15, -.03], [4.5, 560, 980, 1.05, .02, 'o']], {p: [[4.01, .06]]});
  plain(c, t, {gy: GY});
  bison(c, -160 + (t - 3.55)*160, GY, .55, {t, walk: 1});
  ghost(c, GX + 60, GY, GS, 1, {t});
  felid(c, GX + 60, GY, CS0, M0, {t, eye: 'wide', look: [-.6, 0], dir: 1});
  c.restore();
  slots(c, t);
};
// ---- 4.50–7.09 "a bison weighs as much as two hundred cats" — a balance: the bison drops on the left pan ("bison"), the beam tips
//      ("weighs"), "?" on the empty pan ("as much as"), then cats rain onto the right pan, a counter runs to 200 and the beam levels on "cats"
S.sScale = (c, t) => {
  const n = Math.round(200*seg(t, 5.71, 6.48)), drop = tin(t, 4.58, .25);
  const a = -.3*easeOut(drop) + .3*seg(t, 5.71, 6.48) + .05*Math.sin((t - 4.83)*14)*Math.exp(-(t - 4.83)*3)*(t > 4.83 ? 1 : 0);
  c.save(); cam(c, t, [[4.5, 540, 900, 1.02, .02], [5.22, 540, 880, 1.08, -.02], [6.48, 560, 860, 1.12, a*.15], [7.09, 560, 860, 1.16, 0]], {p: [[4.83, .08], [6.48, .1]], sh: [[4.83, 12]]});
  plain(c, t, {gy: 1300});
  const [[lx, ly], [rx, ry]] = balance(c, 540, 640, a);
  bison(c, lx, ly - (1 - easeIn(drop))*500, .4, {t, noShadow: true, eye: 'n', snort: 4.97});
  // the pile of cats
  const r = rng(12); let k = 0; const shown = Math.min(171, Math.round(n*.86));
  for (let row = 0; row < 18 && k < shown; row++) for (let i = 0; i < 18 - row && k < shown; i++, k++){ const px = rx - 136 + row*8 + i*16 + (r() - .5)*4, py = ry - 8 - row*14 + (r() - .5)*3; miniCat(c, px, py, 8, k); }
  // the cat currently falling onto the pile
  if (n > 0 && n < 200){ for (let j = 0; j < 4; j++){ const u = ((t*6 + j*.25) % 1); miniCat(c, rx - 60 + j*40, ry - 420 + u*300, 11, j); } }
  if (t > 5.22 && t < 5.71){ c.save(); c.translate(rx, ry - 140); c.rotate(Math.sin(t*6)*.1); icon(c, 'question', 0, 0, 1.3, t); c.restore(); }
  num(c, String(n), 540, 470, 190, tin(t, 5.71, .15), {rot: -.05});
  c.restore();
  slots(c, t);
};
// ---- 7.09–9.59 "So your cat grows up to sixty times heavier" — inside its ghost, the cat grows in jumps on "grows", "up", "to",
//      "sixty" (the camera pulls back with it), "×60" lands on "sixty times", and on "heavier" it stamps: the ground cracks
function growScale(t){ return t < 7.59 ? CS0 : t < 7.83 ? lerp(CS0, .62, popIn(t, 7.59, .2)) : t < 7.92 ? lerp(.62, .82, popIn(t, 7.83, .12)) : t < 8.03 ? lerp(.82, .98, popIn(t, 7.92, .1)) : lerp(.98, GS, popIn(t, 8.03, .3)); }
S.sGrow = (c, t) => {
  const s = growScale(t), st = stage(t);
  c.save(); cam(c, t, [[7.09, GX + 60, GY - 120, 2.3, -.02], [7.59, GX + 60, GY - 130, 2.2], [7.83, GX + 70, GY - 200, 1.6, .02, 'o'], [8.03, GX + 80, GY - 260, 1.3, 0, 'o'], [8.4, 540, 960, 1.0, 0, 'o'], [9.59, 540, 950, 1.04, .02]],
    {p: [[7.59, .08], [7.83, .08], [7.92, .08], [8.03, .14], [9.03, .12]], sh: [[8.03, 8], [9.03, 26]]});
  plain(c, t, {gy: GY});
  crack(c, GX + 120, GY + 10, 2.6, tin(t, 9.03, .08));
  ghost(c, GX + 60, GY, GS, 1, {t});
  felid(c, GX + 60, GY, s, {bulk: st.bulk, wild: st.wild}, {t, eye: t > 9.03 ? 'angry' : 'wide', look: [.4, -.2]});
  dust(c, GX + 60, GY, t, 9.03, 11, 520);
  c.restore();
  num(c, '×60', 540, 470, 220, tin(t, 8.03, .2), {rot: -.06});
  slots(c, t);
  flash(c, t, 8.03, .25, .18);
};
// ---- 9.59–12.02 "Problem two: a bison fights back" — wide: the big cat faces the bison; slot 2 on "two"; the bison snorts on
//      "bison", charges on "fights" and knocks the cat flying on "back"
S.sFight = (c, t) => {
  const st = stage(t), ch = seg(t, 10.99, 11.42), hit = t > 11.42, fly = hit ? easeOut(tin(t, 11.42, .45)) : 0;
  c.save(); cam(c, t, [[9.59, 470, 1060, .86, -.02], [10.53, 380, 1060, .94, .02], [10.99, 440, 1060, .9], [11.42, 580, 1050, .96, -.04, 'o'], [12.02, 640, 1040, .92, .02]],
    {p: [[9.95, .05], [10.53, .08], [11.42, .14]], sh: [[11.42, 30]]});
  plain(c, t, {gy: 1300});
  bison(c, -60 + ch*240, 1300, .8, {t, walk: ch > 0 && ch < 1 ? 1 : 0, ph: t*14, snort: 10.6, head: .6*bump(t, 10.53, .5) + .8*ch*(1 - tin(t, 11.6, .3)), angry: true});
  const cx = 720 + fly*260, cy = 1300 - Math.sin(fly*Math.PI)*220;
  ghost(c, cx, cy, GS*.66, .7*(1 - fly*.6), {t, dir: -1, alpha: .32});
  c.save(); c.translate(cx, cy); c.rotate(fly*.5*(1 - tin(t, 11.9, .12))); c.translate(-cx, -cy);
  felid(c, cx, cy, GS*.66, {bulk: 1, wild: st.wild}, {t, dir: -1, eye: hit ? 'cross' : 'angry', jaw: hit ? .5 : 0, look: [.3, .1], noShadow: fly > .1});
  c.restore();
  sparks(c, cx - 200, cy - 280, t, 11.42, 12, 300);
  c.restore();
  slots(c, t);
};
// ---- 12.02–13.25 "So its arm bones get thicker" — close on the front leg; an X-ray lens drops on "bones" showing a thin bone,
//      which thickens on "thicker" while the arm swells in pumps
const AX = 430, AY = 1450, AS = 1.0;
S.sArm = (c, t) => {
  const st = stage(t), lens = popIn(t, 12.55, .3), pump = bump(t, 12.93, .15) + bump(t, 13.1, .15);
  c.save(); cam(c, t, [[12.02, 560, 1150, 1.3, .03], [12.26, 660, 1220, 1.6, 0, 'o'], [12.93, 680, 1220, 1.7, -.02], [13.25, 680, 1220, 1.75, 0]], {p: [[12.26, .08], [12.55, .1], [12.93, .1], [13.1, .1]]});
  plain(c, t, {gy: AY});
  ghost(c, AX, AY, AS, .9, {t, alpha: .3});
  felid(c, AX, AY, AS, {bulk: 1, arms: st.arms, wild: st.wild}, {t, eye: 'angry'});
  if (lens > 0){ const lx = 800, ly = 1170, R = 150*lens;
    c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 8; c.setLineDash([16, 12]); c.beginPath(); c.moveTo(640, 1290); c.lineTo(lx - R*.7, ly + R*.7); c.stroke(); c.restore();
    c.save(); c.beginPath(); c.arc(lx, ly, R, 0, TAU); c.clip(); xrayBg(c, t, {cx: lx, cy: ly});
    humerus(c, lx, ly, 230, lerp(30, 60, st.arms) + pump*6, st.arms, {rot: -.18, glow: st.arms > .5 ? 'rgba(255,201,60,.9)' : null});
    c.restore(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 10; c.beginPath(); c.arc(lx, ly, R, 0, TAU); c.stroke(); }
  c.restore();
  slots(c, t);
};
// ---- 13.25–14.42 "than any cat alive" — full-screen X-ray: our thick bone (gold) and, one per word, the thin bones of a lion,
//      a tiger and a leopard ("than", "any", "cat"); "alive" stamps a ring on ours
S.sBones = (c, t) => {
  c.save(); cam(c, t, [[13.25, 540, 960, 1.25, .03], [13.42, 540, 960, 1.05, 0, 'o'], [14.42, 540, 950, 1.0, -.02]], {p: [[13.42, .05], [13.76, .05], [14.02, .1]]});
  xrayBg(c, t);
  const row = [[180, 13.25, 'lion'], [385, 13.42, 'tiger'], [590, 13.76, 'leopard']];
  row.forEach(([x, t0, kind]) => { const u = popIn(t, t0, .3); if (u <= 0) return; c.save(); c.translate(x, 1000); c.scale(u, u);
    humerus(c, 0, 0, 430, 70, .12); catIcon(c, 0, -330, 62, kind); c.restore(); });
  const u = popIn(t, 13.25, .3); if (u > 0){ c.save(); c.translate(840, 980); c.scale(u, u); humerus(c, 0, 0, 470, 104, 1, {glow: 'rgba(255,201,60,.95)'});
    felid(c, -20, -300, .3, M1, {t, noShadow: true, eye: 'angry'}); c.restore(); }
  ring(c, 840, 980, t, 14.02, 300, '255,201,60', .55, 18);
  c.restore();
  slots(c, t);
};
// ---- 14.42–15.55 "to wrestle it down" — the cat, arms now huge, rears onto the bison and drags it down on "down": a thud and dust
S.sWrestle = (c, t) => {
  const st = stage(t), rear = seg(t, 14.42, 14.75)*(1 - .6*seg(t, 15.0, 15.2)), down = seg(t, 15.0, 15.25);
  c.save(); cam(c, t, [[14.42, 640, 1060, .95, .04], [15.07, 600, 1080, 1.05, -.04, 'o'], [15.55, 580, 1080, 1.1, -.02]], {p: [[14.55, .06], [15.07, .14]], sh: [[15.07, 30]]});
  plain(c, t, {gy: 1300});
  bison(c, 380, 1300, .75, {t, lie: .5*down, eye: down > .5 ? 'wide' : 'n', head: .3 + .4*down});
  felid(c, 860 - down*60, 1300, .82, {bulk: 1, arms: st.arms, wild: st.wild}, {t, dir: -1, rear, eye: 'angry', jaw: .3*bump(t, 14.55, .4)});
  dust(c, 420, 1300, t, 15.07, 12, 600);
  c.restore();
  slots(c, t);
};
// ---- 15.55–18.61 "Problem three: that neck is way too thick to bite" — close on the bison's huge woolly neck; it is outlined on "neck",
//      a double arrow stretches across it on "way too thick", and the cat's small mouth bounces off it on "bite"
S.sNeck = (c, t) => {
  const st = stage(t), lunge = bump(t, 18.09, .3), bounce = t > 18.24 ? Math.exp(-(t - 18.24)*5)*Math.sin((t - 18.24)*30) : 0;
  c.save(); cam(c, t, [[15.55, 560, 900, 1.0, -.02], [16.63, 520, 880, 1.15, .02, 'o'], [17.75, 560, 880, 1.22, -.02], [18.09, 600, 900, 1.3, .03, 'o'], [18.61, 600, 900, 1.28, 0]],
    {p: [[15.89, .05], [16.63, .1], [17.75, .08], [18.09, .12]], sh: [[18.2, 10]]});
  plain(c, t, {gy: 1500});
  bison(c, 0, 1500, 1.5, {t, head: .1, snort: 17.2});
  const nk = tin(t, 16.63, .25);
  if (nk > 0){ c.save(); c.strokeStyle = `rgba(255,201,60,${.9*nk})`; c.lineWidth = 12; c.setLineDash([26, 18]); c.lineDashOffset = -t*60; c.beginPath(); c.ellipse(430, 880, 190 + 10*bump(t, 16.63, .3), 300, -.25, 0, TAU); c.stroke(); c.restore(); }
  const ar = seg(t, 17.08, 17.75); if (ar > 0){ const L = 280*ar + 30*bump(t, 17.75, .3); c.save(); c.translate(440, 880); c.rotate(.25); c.strokeStyle = '#FFFFFF'; c.fillStyle = '#FFFFFF'; c.lineWidth = 16; c.lineCap = 'round';
    c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 10; c.beginPath(); c.moveTo(0, -L); c.lineTo(0, L); c.stroke();
    for (const d of [-1, 1]){ c.beginPath(); c.moveTo(0, d*(L + 40)); c.lineTo(-34, d*(L - 10)); c.lineTo(34, d*(L - 10)); c.closePath(); c.fill(); } c.restore(); }
  // the cat's head comes in from the right
  const h = headAt({bulk: 1}), cs = 1.3, hx = 860 - lunge*170 + bounce*30, hy = 1010;
  felid(c, hx + h.x*cs, hy - h.y*cs, cs, {bulk: 1, arms: st.arms, wild: st.wild}, {t, dir: -1, jaw: .75*bump(t, 17.9, .5), eye: t > 18.25 ? 'cross' : 'angry', look: [.6, 0], noShadow: true});
  c.restore();
  slots(c, t);
};
// ---- 18.61–20.74 "So its fangs grow as long as a pencil" — the cat's head in big profile; the fang glints on "fangs", grows into a
//      saber on "grow" (the camera rides down it) and a pencil slides in beside it on "pencil": the same length
const FHX = 560, FHY = 760, FS = 2.15;
function bigHead(c, t, o = {}){ const st = stage(t), m = {bulk: 1, arms: 1, fang: o.fang ?? st.fang, wild: st.wild, flange: .35*(o.fang ?? st.fang)}, h = headAt(m);
  felid(c, FHX - h.x*FS, FHY - h.y*FS, FS, m, {t, jaw: o.jaw || 0, eye: o.eye || 'angry', look: [.5, 0], fangCrack: o.crack, fangRot: o.fangRot, noShadow: true}); return m; }
function fangTip(fang){ const h = headAt({bulk: 1}), hs = h.s*FS; return [FHX + 92*hs, FHY + 40*hs + lerp(18, 150, fang)*hs]; }
S.sFang = (c, t) => {
  const st = stage(t), [, ty] = fangTip(st.fang);
  c.save(); cam(c, t, [[18.61, 600, 900, 1.0, .02], [18.88, 700, 900, 1.25, -.02, 'o'], [19.28, 720, 950, 1.3], [19.85, 720, 1000, 1.22, .02], [20.74, 700, 980, 1.18, 0]], {p: [[18.88, .08], [19.98, .1]], sh: [[19.28, 6]]});
  plain(c, t, {gy: 1700});
  bigHead(c, t);
  if (t > 18.88 && t < 19.3){ sparks(c, FHX + 92*.95*FS, FHY + 80*FS, t, 18.88, 6, 90, '255,255,255', 5); }
  const pu = easeOut(tin(t, 19.92, .3)); if (pu > 0){ const [fx] = fangTip(1), top = FHY + 40*.95*FS - 6, L = 150*.95*FS + 6; pencil(c, fx + 120 + (1 - pu)*500, top + L, L, Math.PI/2); }
  c.restore();
  slots(c, t);
};
// ---- 20.74–23.61 "and its jaw opens nearly twice as wide as a lion's" — the jaw is outlined on "jaw", swings open on "opens" with
//      an angle arc, "2×" lands on "twice", and on "lion's" a lion's head opens beside it with a much smaller arc
function gapeArc(c, x, y, R, a0, a1, col, u){ if (u <= 0) return; c.save(); c.strokeStyle = col; c.fillStyle = col.replace(/[\d.]+\)$/, '.22)'); c.lineWidth = 10;
  c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, a0, lerp(a0, a1, u)); c.closePath(); c.fill(); c.beginPath(); c.arc(x, y, R, a0, lerp(a0, a1, u)); c.stroke(); c.restore(); }
S.sJaw = (c, t) => {
  const op = seg(t, 21.31, 21.7), jaw = 1.95*op, lion = popIn(t, 22.91, .3), ljaw = 1.13*seg(t, 23.0, 23.35);
  c.save(); cam(c, t, [[20.74, 700, 980, 1.18], [21.31, 640, 960, 1.05, -.02, 'o'], [22.4, 560, 960, .98, .02], [22.91, 600, 990, .92, 0, 'o'], [23.61, 600, 1000, .95, -.02]], {p: [[20.96, .06], [21.31, .1], [21.87, .1], [22.91, .1]]});
  plain(c, t, {gy: 1700});
  bigHead(c, t, {fang: 1, jaw});
  const hs = .95*FS, hx = FHX + 6*hs, hy = FHY + 36*hs;
  if (t > 20.96 && t < 21.35){ c.save(); c.strokeStyle = `rgba(255,201,60,${1 - tin(t, 21.2, .15)})`; c.lineWidth = 10; c.setLineDash([20, 14]); c.beginPath(); c.ellipse(hx + 60*hs, hy + 20*hs, 80*hs, 34*hs, 0, 0, TAU); c.stroke(); c.restore(); }
  gapeArc(c, hx, hy, 190, -.03, jaw - .03, 'rgba(255,201,60,.95)', tin(t, 21.4, .3));
  num(c, '2×', 870, 520, 170, tin(t, 21.87, .2), {rot: -.08});
  if (lion > 0){ c.save(); c.translate(900, 1150); c.scale(-lion, lion); lionHead(c, 0, 0, .62, {t, jaw: ljaw}); gapeArc(c, 30*.62, 40*.62, 120, 0, ljaw, 'rgba(255,255,255,.95)', tin(t, 23.0, .3)); c.restore(); }
  c.restore();
  slots(c, t);
};
// ---- 23.61–26.32 "Problem four: fangs that long can snap" — slot 4 on "four"; the camera runs down the long saber ("fangs that long")
//      and on "snap" a crack shoots across it: a crunch, a shake, a red flash
S.sSnap = (c, t) => {
  const cr = tin(t, 25.63, .12), wob = t > 25.63 ? Math.sin((t - 25.63)*40)*.03*Math.exp(-(t - 25.63)*4) : 0, [fx, fy] = fangTip(1);
  c.save(); cam(c, t, [[23.61, 640, 900, 1.05, .02], [24.5, fx - 20, fy - 200, 1.6, -.03, 'o'], [25.18, fx - 10, fy - 120, 2.0, .02], [25.63, fx - 10, fy - 140, 2.1], [26.32, fx, fy - 160, 1.9, -.02]], {p: [[23.93, .05], [24.5, .08], [25.63, .16]], sh: [[25.63, 28]]});
  plain(c, t, {gy: 1700});
  bigHead(c, t, {fang: 1, crack: cr, fangRot: wob, eye: t > 25.63 ? 'wide' : 'angry'});
  if (cr > 0) sparks(c, fx - 20, fy - 150, t, 25.63, 10, 160, '255,255,255', 9);
  c.restore();
  flash(c, t, 25.63, .3, .25, '255,90,78');
  slots(c, t);
};
// ---- 26.32–28.94 "So its bite is weak, just a third of a lion's" — bite-force bars: the saber-cat's bar fills on "bite" and droops,
//      short, on "weak"; "1/3" lands on "third"; on "lion's" the lion's bar runs three times as long
S.sBite = (c, t) => {
  c.save(); cam(c, t, [[26.32, 540, 940, 1.1, -.02], [26.99, 540, 960, 1.0, .02, 'o'], [27.73, 540, 980, 1.04, 0], [28.94, 540, 990, 1.08, -.02]], {p: [[26.56, .05], [26.99, .08], [27.73, .1], [28.22, .08]]});
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#FFF4E2'], [1, '#F6D9AE']]); c.fillRect(-600, -600, 2300, 3100);
  const L = 640, x0 = 300;
  const row = (y, frac, u, col) => { c.fillStyle = 'rgba(43,34,48,.1)'; c.beginPath(); c.roundRect(x0, y - 50, L, 100, 50); c.fill();
    if (u > 0){ c.fillStyle = lg(c, x0, 0, x0 + L, 0, col); c.beginPath(); c.roundRect(x0, y - 50, Math.max(100, L*frac*u), 100, 50); c.fill(); } c.lineWidth = 7; c.strokeStyle = P.ink; c.beginPath(); c.roundRect(x0, y - 50, L, 100, 50); c.stroke(); };
  const su = popIn(t, 26.32, .3);
  if (su > 0){ c.save(); c.translate(150, 760); c.scale(su, su); felid(c, -20, 130, .4, M1, {t, eye: t > 26.99 ? 'n' : 'angry', jaw: .5*bump(t, 26.56, .4), noShadow: true}); c.restore();
    const droop = 1 - .12*bump(t, 26.99, .4); row(780, .333*droop, seg(t, 26.6, 26.95), [[0, '#FFD460'], [1, '#FF8A1E']]); }
  const lu = popIn(t, 28.22, .3);
  if (lu > 0){ c.save(); c.translate(160, 1100); c.scale(lu, lu); lionHead(c, 0, 0, .42, {t, jaw: .4*bump(t, 28.3, .5)}); c.restore(); row(1110, 1, seg(t, 28.25, 28.7), [[0, '#9AD0FF'], [1, '#3F86E0']]);
    c.save(); c.strokeStyle = 'rgba(43,34,48,.6)'; c.lineWidth = 6; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(x0 + L/3, 700); c.lineTo(x0 + L/3, 1190); c.stroke(); c.restore(); }
  num(c, '1/3', 540, 520, 200, tin(t, 27.73, .2), {rot: -.05});
  c.restore();
  slots(c, t);
};
// ---- 28.94–30.48 "It pins the bison first" — the saber-cat slams the bison down with its huge forelimbs on "pins"; a "1" on "first"
S.sPin = (c, t) => {
  const st = stage(t), slam = seg(t, 29.12, 29.3);
  c.save(); cam(c, t, [[28.94, 520, 1080, .92, -.03], [29.12, 560, 1100, 1.05, .03, 'o'], [29.88, 600, 1100, 1.12, 0], [30.48, 620, 1090, 1.16, -.02]], {p: [[29.12, .14], [29.88, .08]], sh: [[29.15, 26]]});
  plain(c, t, {gy: 1300});
  bison(c, 400, 1300, .78, {t, lie: .12 + .3*slam, squash: 1 - .12*slam, eye: 'wide', head: .3 + .5*slam});
  felid(c, 900, 1300, .86, {bulk: 1, arms: 1, fang: 1, wild: st.wild, flange: .35}, {t, dir: -1, rear: lerp(.85, .35, slam), eye: 'angry', jaw: .25});
  dust(c, 420, 1300, t, 29.15, 10, 520);
  if (slam > .5){ c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 5; i++){ const a = -2.2 + i*.25, k = 1 - tin(t, 29.3, .4); c.globalAlpha = k; c.beginPath(); c.moveTo(560 + Math.cos(a)*120, 980 + Math.sin(a)*120); c.lineTo(560 + Math.cos(a)*200, 980 + Math.sin(a)*200); c.stroke(); } c.restore(); }
  c.restore();
  num(c, '1', 820, 520, 200, tin(t, 29.88, .2), {rot: .06});
  slots(c, t);
};
// ---- 30.48–32.93 "then makes one precise bite to the throat" — close on the bison's throat: a target ring narrows on "one precise",
//      the saber-cat strikes on "bite" (a white flash, no gore), the target turns green on "throat", slot 4 is ticked
S.sThroat = (c, t) => {
  const tg = seg(t, 30.82, 31.5), strike = seg(t, 31.6, 31.82);
  c.save(); cam(c, t, [[30.48, 520, 960, 1.0, .02], [30.82, 470, 960, 1.15, -.02, 'o'], [31.5, 450, 960, 1.3], [31.82, 450, 960, 1.42, .04, 'o'], [32.93, 450, 960, 1.3, 0]], {p: [[30.82, .06], [31.2, .06], [31.82, .18]], sh: [[31.82, 30]]});
  plain(c, t, {gy: 1500});
  bison(c, 880, 1500, 1.55, {t, dir: -1, eye: t > 31.82 ? 'x' : 'wide', head: .1});
  const tx = 450, ty = 1010, R = lerp(300, 80, tg);
  if (t > 30.62 && t < 32.93){ const done = t > 32.27; c.save(); c.strokeStyle = done ? '#5CF26A' : '#FF5A4E'; c.lineWidth = 12; c.globalAlpha = tin(t, 30.62, .2);
    c.beginPath(); c.arc(tx, ty, R, 0, TAU); c.stroke(); c.beginPath(); for (const a of [0, Math.PI/2, Math.PI, Math.PI*1.5]){ c.moveTo(tx + Math.cos(a)*(R + 50), ty + Math.sin(a)*(R + 50)); c.lineTo(tx + Math.cos(a)*(R - 30), ty + Math.sin(a)*(R - 30)); } c.stroke(); c.restore(); }
  const h = headAt({bulk: 1}), cs = 1.25; const hx = lerp(-140, 230, strike) - (t > 31.9 ? (t - 31.9)*120 : 0), hy = lerp(560, 860, strike);
  felid(c, hx - h.x*cs, hy - h.y*cs, cs, {bulk: 1, arms: 1, fang: 1, wild: .9, flange: .35}, {t, jaw: strike > .1 && strike < .9 ? 1.7 : .2, eye: 'angry', noShadow: true});
  if (t > 31.82 && t < 32.3){ c.save(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 12; c.lineCap = 'round'; const k = 1 - tin(t, 31.82, .45); c.globalAlpha = k; for (let i = 0; i < 10; i++){ const a = i/10*TAU; c.beginPath(); c.moveTo(tx + Math.cos(a)*90, ty + Math.sin(a)*90); c.lineTo(tx + Math.cos(a)*(170 + 90*(1 - k)), ty + Math.sin(a)*(170 + 90*(1 - k))); c.stroke(); } c.restore(); }
  c.restore();
  num(c, '1', 760, 560, 200, tin(t, 30.82, .2), {rot: .05});
  flash(c, t, 31.82, .85, .3);
  slots(c, t);
  // all four solved: the slots burst into confetti
  if (t > 32.4){ const r = rng(77); const u = tin(t, 32.4, .5); c.save(); for (let i = 0; i < 40; i++){ const x = 540 + (r() - .5)*800*u, y = 200 + r()*700*u - 200*u + 600*u*u; c.fillStyle = ['#FFC93C', '#5CF26A', '#FF8A1E', '#FFFFFF'][i % 4]; c.globalAlpha = 1 - u; c.fillRect(x, y, 18, 10); } c.restore(); }
};
// ---- 32.93–34.22 "And this isn't made up" — Mauricio, holding a Smilodon skull, nods to camera
S.sReal = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[32.93, 540, 920, 1.0, -.03], [33.24, 540, 880, 1.12, .02, 'o'], [34.22, 540, 860, 1.2, -.02]], {p: [[32.93, .08], [33.24, .12], [33.73, .06]]});
  roomBg(c, t);
  mau(c, 540, 640, 1.8, MP(mp, t), {prop: g => { skull(g, 0, 300, .95, -.08 + Math.sin(t*2)*.03); }});
  c.restore();
};
// ---- 34.22–35.45 "This is Smilodon" — the hero reveal: the green ghost turns into the real animal on "This" and it roars on "Smilodon"
S.sSmilo = (c, t) => {
  const real = seg(t, 34.22, 34.5), roar = seg(t, 34.51, 34.75)*(1 - seg(t, 35.15, 35.45));
  c.save(); cam(c, t, [[34.22, 540, 1000, 1.25, .03], [34.51, 520, 980, 1.15, -.03, 'o'], [35.45, 520, 970, 1.05, .02]], {p: [[34.22, .1], [34.51, .18]], sh: [[34.55, 22]]});
  plain(c, t, {gy: 1320, sunX: 640});
  ghost(c, 400, 1320, 1.25, 1 - real, {t});
  c.save(); c.globalAlpha = real; felid(c, 400, 1320, 1.25, M1, {t, jaw: 1.6*roar, eye: 'angry', headRot: -.12*roar}); c.restore();
  if (roar > .3){ c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 10; for (let i = 0; i < 3; i++){ const R = 160 + i*90 + ((t*500) % 90); c.globalAlpha = .7 - i*.2; c.beginPath(); c.arc(900, 860, R, -1, 1); c.stroke(); } c.restore(); }
  c.restore();
  flash(c, t, 34.22, .4, .25, '200,255,200');
};
// ---- 35.45–36.84 "your cat's distant cousin" — a family tree: your cat on one branch ("your cat's"), a long dashed branch on
//      "distant", and Smilodon at the far tip on "cousin"
S.sCousin = (c, t) => {
  c.save(); cam(c, t, [[35.45, 380, 820, 1.25, -.03], [35.88, 540, 900, 1.0, 0, 'o'], [36.3, 600, 880, 1.04, .02], [36.84, 560, 880, 1.06, 0]], {p: [[35.54, .06], [36.3, .1]]});
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#FFF4E2'], [1, '#F6D9AE']]); c.fillRect(-600, -600, 2300, 3100);
  const br = seg(t, 35.88, 36.3);
  c.save(); c.strokeStyle = '#8C6A4A'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(540, 1300); c.lineTo(540, 1050); c.quadraticCurveTo(420, 1000, 300, 760); c.stroke();
  c.setLineDash([30, 24]); c.beginPath(); c.moveTo(540, 1050); const ex = lerp(540, 800, br), ey = lerp(1050, 760, br); c.quadraticCurveTo(lerp(540, 680, br), lerp(1050, 1000, br), ex, ey); c.stroke(); c.restore();
  c.fillStyle = P.gold; c.beginPath(); c.arc(540, 1050, 30 + 8*Math.sin(t*6), 0, TAU); c.fill(); inkStroke(c, 6, '#6E5136', .7);
  const a = popIn(t, 35.45, .3); if (a > 0){ c.save(); c.translate(300, 740); c.scale(a, a); felid(c, 0, 0, .5, M0, {t, eye: 'happy'}); c.restore(); }
  const b = popIn(t, 36.3, .3); if (b > 0){ c.save(); c.translate(800, 740); c.scale(b, b); felid(c, 0, 0, .5, M1, {t, dir: -1, eye: 'angry'}); c.restore(); }
  c.restore();
};
// ---- 36.84–38.60 "It hunted where Los Angeles is now" — Smilodon stalks across the prairie on "hunted"; on "Los Angeles" a modern
//      skyline and palms rise out of the same horizon, and on "now" Smilodon fades to a ghost walking through today's city
S.sLA = (c, t) => {
  const city = seg(t, 37.4, 37.9), now = seg(t, 38.21, 38.5), x = 120 + (t - 36.84)*170;
  c.save(); cam(c, t, [[36.84, 460, 1000, 1.2, .02], [37.4, 540, 920, 1.0, -.02, 'o'], [38.21, 560, 920, .98, .02], [38.6, 580, 920, 1.02, 0]], {p: [[36.95, .06], [37.4, .08], [38.21, .08]]});
  plain(c, t, {gy: 1300, sunX: 820});
  skyline(c, 1250, city, t);
  if (now > 0){ c.save(); c.globalAlpha = .5*now; c.fillStyle = '#7E8BA8'; c.fillRect(-600, 1300, 2300, 80); c.restore(); }
  ghost(c, x, 1300, .8, now, {t, walk: 1, ph: t*7});
  c.save(); c.globalAlpha = 1 - now; felid(c, x, 1300, .8, M1, {t, walk: 1, ph: t*7, eye: 'angry'}); c.restore();
  c.restore();
};
// ---- 38.60–41.95 "and more than two thousand of their skulls came out of its tar pits" — a bubbling tar pit; skulls pop out of it
//      onto a growing pile while a counter runs to 2,000 ("more than two thousand"); a big skull spins up on "skulls", a burst of skulls
//      on "came out", a tar bubble glops on "tar", and the camera pulls back to more pits on "pits"
S.sPits = (c, t) => {
  const n = Math.round(2000*seg(t, 39.01, 39.55));
  c.save(); cam(c, t, [[38.6, 540, 1080, 1.15, -.02], [39.49, 540, 1040, 1.05, .02, 'o'], [40.23, 560, 1000, 1.2, -.03, 'o'], [41.14, 540, 1100, 1.15, 0], [41.36, 540, 1000, .8, .02, 'o'], [41.95, 540, 990, .78, 0]],
    {p: [[38.87, .05], [39.49, .1], [40.23, .14], [40.64, .08], [41.14, .1]], sh: [[40.64, 10]]});
  plain(c, t, {gy: 1000});
  tarPit(c, -260, 1350, 220, 60, t, 52); tarPit(c, 1320, 1330, 240, 64, t, 53);
  tarPit(c, 420, 1260, 330, 90, t);
  // the pile of skulls on the right
  const r = rng(61); const pile = Math.min(28, Math.floor(n/70) + (t > 40.64 ? 6 : 0));
  for (let i = 0; i < pile; i++){ const row = Math.floor(Math.sqrt(i*1.6)), px = 760 + (r() - .5)*300 + row*10, py = 1240 - row*50 - r()*20; skull(c, px, py, .32, (r() - .5)*.8); }
  // skulls flying out of the tar
  if (t > 38.87){ for (let j = 0; j < 4; j++){ const u = ((t - 38.87)*1.6 + j*.25) % 1; const sx = 420 + (j - 1.5)*60, x = lerp(sx, 760 + (j - 1.5)*60, u), y = 1240 - Math.sin(u*Math.PI)*380; skull(c, x, y, .3, u*6 + j); } }
  const big = popIn(t, 40.23, .3)*(1 - tin(t, 40.6, .15)); if (big > 0) skull(c, 420, 960, .9*big, -.1 + Math.sin(t*4)*.05);
  const gl = bump(t, 41.14, .35); if (gl > 0){ c.fillStyle = P.tar; c.beginPath(); c.ellipse(420, 1240 - gl*90, 80*gl + 20, 70*gl, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(395, 1215 - gl*110, 18*gl, 10*gl, 0, 0, TAU); c.fill(); }
  c.restore();
  num(c, n >= 2000 ? '2,000' : n.toLocaleString('en-US'), 540, 480, 190, tin(t, 39.01, .15), {rot: -.04});
};
// ---- 41.95–45.99 "Weirder still, nature built saber teeth at least five separate times" — a roll on "Weirder"; a tree of life grows on
//      "nature built"; a saber flashes on "saber teeth"; then one saber-toothed animal pops on each word "at least five separate times"
const TIPS = [[175, 900], [300, 620], [540, 500], [780, 620], [905, 900]], TIP_T = [44.14, 44.23, 44.48, 44.91, 45.34];
function lifeTree(c, t, grow){
  c.save(); c.strokeStyle = '#8C6A4A'; c.lineCap = 'round'; c.lineWidth = 28; const g = grow;
  c.beginPath(); c.moveTo(540, 1320); c.lineTo(540, lerp(1320, 1080, clamp(g*2))); c.stroke();
  if (g > .5){ const u = (g - .5)*2; c.lineWidth = 18; for (const [x, y] of TIPS){ c.beginPath(); c.moveTo(540, 1080); c.quadraticCurveTo(lerp(540, x, .3), lerp(1080, y, .7), lerp(540, x, u), lerp(1080, y + 120, u)); c.stroke(); } }
  c.restore();
}
S.sFive = (c, t) => {
  const grow = seg(t, 42.94, 43.48);
  c.save(); cam(c, t, [[41.95, 540, 980, 1.3, .12], [42.28, 540, 960, 1.15, -.08, 'o'], [42.94, 540, 1000, 1.05, 0, 'o'], [44.14, 540, 900, 1.0], [45.99, 540, 880, 1.02, .02]], {p: [[41.95, .1], [42.28, .06], [43.48, .08], [44.48, .1]], sh: [[41.97, 10]]});
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#FFF4E2'], [1, '#F6D9AE']]); c.fillRect(-700, -700, 2500, 3300);
  if (t < 42.94){ const q = popIn(t, 41.95, .3); c.save(); c.translate(540, 900); c.rotate(Math.sin(t*8)*.12); c.scale(q*2.2, q*2.2); icon(c, 'question', 0, 0, 1.6, t); c.restore(); }
  lifeTree(c, t, grow);
  const sb = bump(t, 43.48, .6); if (sb > 0){ c.save(); c.translate(540, 820); c.rotate(-.3); c.scale(1.6*sb, 1.6*sb); c.fillStyle = P.fang; c.beginPath(); c.moveTo(-26, -150); c.quadraticCurveTo(-30, 30, -6, 150); c.quadraticCurveTo(26, 20, 26, -150); c.closePath(); c.fill(); inkStroke(c, 6, '#9C8762', .8); c.restore(); }
  TIPS.forEach(([x, y], i) => { const u = popIn(t, TIP_T[i], .3); if (u <= 0) return; const L = LINES[i]; c.save(); c.translate(x, y + 60); c.scale(u, u); felid(c, 0, 0, .33, L.m, {t, pal: L.pal, eye: 'angry', jaw: .3*bump(t, TIP_T[i], .4), noShadow: true}); c.restore(); });
  c.restore();
  num(c, '5', 540, 300, 240, tin(t, 44.48, .2), {rot: -.05});
};
// ---- 45.99–47.26 "Even in a marsupial" — close on the fifth: Thylacosmilus, with a kangaroo (its marsupial cousins) popping in on "marsupial"
S.sMarsup = (c, t) => {
  const L = LINES[4], k = popIn(t, 46.36, .35);
  c.save(); cam(c, t, [[45.99, 620, 1040, 1.3, -.03], [46.36, 560, 1020, 1.08, .02, 'o'], [47.26, 560, 1010, 1.12, 0]], {p: [[45.99, .08], [46.36, .1]]});
  plain(c, t, {gy: 1300, seed: 27});
  felid(c, 380, 1300, .95, L.m, {t, pal: L.pal, eye: 'angry', jaw: .5*bump(t, 46.0, .5)});
  if (k > 0){ c.save(); c.translate(900, 1300); c.scale(k, k); kangaroo(c, 0, 0, 1.05); c.restore(); }
  c.restore();
};
// ---- 47.26–49.88 "So next time your cat stares at you like that, remember…" — Mauricio holds his orange cat; it stares into the camera
//      on "stares" (the camera pushes into its face), the green ghost of Smilodon glows behind on "like that", and he gulps on "remember"
S.sStare = (c, t, lt, k, s, X, mp) => {
  const st = seg(t, 48.15, 48.4), gh = seg(t, 48.65, 49.0);
  c.save(); cam(c, t, [[47.26, 540, 900, 1.0, .02], [47.88, 540, 880, 1.08, -.02, 'o'], [48.15, 545, 1010, 1.5, 0, 'o'], [48.65, 545, 1000, 1.35, .02], [49.28, 540, 960, 1.15, -.03, 'o'], [49.88, 540, 940, 1.2, 0]], {p: [[47.88, .06], [48.15, .12], [49.28, .1]]});
  roomBg(c, t);
  ghost(c, -150, 1150, 1.7, gh, {t, jaw: 1.2, alpha: .55});
  mau(c, 540, 640, 1.8, MP(mp, t), {prop: heldCat(t, st)});
  c.restore();
};
// ---- 49.88–end: back to frame 0 (the loop): the bison falling over the cat again
const TOTAL = 50.10;
S.sLoop = (c, t) => { S.sFall(c, Math.min(0, t - TOTAL)); };

// ===================================================================== THUMBNAIL (node tools/thumb.js ../sabertooth-cat/video.js ../sabertooth-cat/thumbnail.png sThumb)
S.sThumb = (c) => {
  const t = 1.0;
  roomLow(c, t, {gy: 1640, wx: 820, fx: 160, rx: 540});
  ghost(c, 330, 1640, 1.75, 1, {t, jaw: 1.3, alpha: .62});
  felid(c, 430, 1640, .62, M0, {t, eye: 'wide', look: [.5, -.8], headRot: -.35});
  num(c, '×60', 540, 330, 260, 1, {rot: -.05});
};

Object.assign(ANI.scenes, S);
window.SMILOART = {felid, ghost, bison, lionHead, skull, M0, M1, mixM};
})();
