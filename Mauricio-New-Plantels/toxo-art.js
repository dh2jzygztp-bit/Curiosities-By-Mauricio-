'use strict';
// =====================================================================
//  TOXO ART: the parasite that makes a rat walk up to a cat (Toxoplasma gondii), and the scenes of its Short
//  (../toxoplasma-rat/). A clean, concise 2D look, different from the dark documentary shorts:
//   - flat shapes with one soft gradient each, no texture, no fog; a thin ink outline only on the characters
//   - warm cream home for the rat and the cat, a navy X-ray for everything inside a body, a neon-green parasite
//   - every spoken word has its own picture change; the camera is always moving (push, punch, pan, roll)
//  Scenes read the absolute time `t` of the voice (../toxoplasma-rat/words.json), so every beat lands on its word.
// =====================================================================
(function(){
const {W, H, TAU, rng, icon} = FX;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => { u = clamp(u); return u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2; };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const easeIn = u => Math.pow(clamp(u), 3);
const backOut = u => { const s = 1.9; u = clamp(u) - 1; return 1 + (s + 1)*u*u*u + s*u*u; };
const lerp = (a, b, u) => a + (b - a)*u;
const seg = (t, a, b) => ease((t - a)/(b - a));          // eased 0..1 between two words
const tin = (t, a, d = .25) => clamp((t - a)/d);         // linear 0..1 from a word, over d seconds
const popIn = (t, a, d = .3) => backOut((t - a)/d);      // overshooting 0..1 (things popping in)
const bump = (t, a, d = .3) => Math.sin(clamp((t - a)/d)*Math.PI);
const S = {};
const MP = (mp, t) => mp || {t, expr:'talk', pose:'idle', talk:0, blink:0};

const P = {
  cream:'#FFF4E2', cream2:'#F8E2C0', wall:'#FBE9CF', floor:'#E4B27A', floorD:'#C98F55', ink:'#2B2230',
  rat:'#A2959C', ratD:'#83757D', ratL:'#C9BEC2', pink:'#F4A9A5', pinkD:'#DE8A85',
  cat:'#383E52', catD:'#262A39', catL:'#4E566F', eye:'#E7F45A', eyeD:'#A9BC23',
  green:'#5CF26A', greenL:'#C6FFB8', greenD:'#1C9E3C', glowG:'rgba(92,242,106,',
  xbg:'#0E1D36', xbg2:'#16305A', xline:'#6FD8FF', brain:'#F3A6C8', brainD:'#D57AA6',
  human:'#5B6B8E', humanD:'#3E4B6A', sky:'#9FD8F5', sky2:'#DDF2FB', sea:'#2F9AD6', seaD:'#1C6AA6',
  grass:'#7DCB6B', grassD:'#5AAE4D', soil:'#93603F', soilD:'#6E452C', otter:'#8C5E3C', otterL:'#D2A57A', red:'#FF5A4E', gold:'#FFC93C',
};

// ------------------------------------------------------------ camera: keys [t, x, y, zoom, roll?, curve?]; punches [[t, amount]]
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
  let sx = 0, sy = 0; for (const [t0, a] of o.sh || []){ const d = t - t0; if (d >= 0 && d < .4){ const k = a*(1 - d/.4); sx += Math.sin(d*90)*k; sy += Math.cos(d*77)*k; } }
  c.translate(W/2 + sx, H/2 + sy); if (r) c.rotate(r); c.scale(z, z); c.translate(-x, -y); return z;
}
function flash(c, t, t0, a = .5, d = .22, col = '255,255,255'){ if (t < t0) return; const k = a*(1 - (t - t0)/d); if (k <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${k})`; c.fillRect(0, 0, W, H); c.restore(); }
function shade(c, a, col = '0,0,0'){ if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${a})`; c.fillRect(0, 0, W, H); c.restore(); }
function lg(c, x0, y0, x1, y1, stops){ const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function rg(c, x, y, r0, r1, stops){ const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function soft(c, x, y, r, col, a = 1){ c.save(); c.globalAlpha *= a; c.fillStyle = rg(c, x, y, 0, r, [[0, col], [1, col.replace(/[\d.]+\)$/, '0)')]]); c.fillRect(x - r, y - r, 2*r, 2*r); c.restore(); }
function ground(c, x, y, w, a = .16){ c.save(); c.fillStyle = `rgba(60,30,20,${a})`; c.beginPath(); c.ellipse(x, y, w, w*.12, 0, 0, TAU); c.fill(); c.restore(); }
function ring(c, x, y, t, t0, R = 260, col = '255,255,255', d = .5, w = 14){ const u = (t - t0)/d; if (u < 0 || u > 1) return;
  c.save(); c.strokeStyle = `rgba(${col},${.9*(1 - u)})`; c.lineWidth = w*(1 - u) + 2; c.beginPath(); c.arc(x, y, R*easeOut(u) + 10, 0, TAU); c.stroke(); c.restore(); }
function sparks(c, x, y, t, t0, n = 10, spread = 220, col = '255,225,120', seed = 3){ const u = (t - t0)/.6; if (u < 0 || u > 1) return; const r = rng(seed);
  c.save(); c.fillStyle = `rgba(${col},${1 - u})`; for (let i = 0; i < n; i++){ const a = r()*TAU, d = spread*(.4 + .6*r())*easeOut(u), R = (8 + r()*10)*(1 - u*.5);
    c.beginPath(); for (let k = 0; k < 8; k++){ const rr = k % 2 ? R*.3 : R, an = k*Math.PI/4; c.lineTo(x + Math.cos(a)*d + Math.cos(an)*rr, y + Math.sin(a)*d + Math.sin(an)*rr); } c.closePath(); c.fill(); } c.restore(); }
// speed lines toward a point
function speed(c, cx, cy, a, seed = 4, col = '255,255,255'){ if (a <= 0) return; const r = rng(seed); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = clamp(a); c.lineCap = 'round';
  for (let i = 0; i < 46; i++){ const an = r()*TAU, r0 = 330 + r()*250, r1 = r0 + 300 + r()*500; c.strokeStyle = `rgba(${col},.75)`; c.lineWidth = 3 + r()*7;
    c.beginPath(); c.moveTo(cx + Math.cos(an)*r0, cy + Math.sin(an)*r0); c.lineTo(cx + Math.cos(an)*r1, cy + Math.sin(an)*r1); c.stroke(); } c.restore(); }
function num(c, txt, x, y, size, u = 1, o = {}){
  if (u <= 0) return; const sc = .4 + .6*backOut(u);
  c.save(); c.globalAlpha *= clamp(u*3); c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot);
  c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = size*.12; c.shadowOffsetY = size*.06; c.strokeStyle = o.stroke || P.ink; c.lineWidth = size*.14; c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = lg(c, 0, -size*.4, 0, size*.4, o.pal || [[0, '#FFF3B0'], [.5, '#FFC93C'], [1, '#FF8A1E']]); c.fillText(txt, 0, 0); c.restore();
}
function inkStroke(c, w = 6, col = P.ink, a = .9){ c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = col; c.globalAlpha *= a; c.lineWidth = w; c.stroke(); c.restore(); }

// ------------------------------------------------------------ backgrounds
// the warm kitchen floor seen low, from the rat's height: a cream wall, a window light, a wooden floor line at gy
function homeBg(c, t, o = {}){
  const gy = o.gy ?? 1300;
  c.fillStyle = lg(c, 0, -400, 0, gy, [[0, '#FFF7EA'], [1, P.wall]]); c.fillRect(-2000, -2000, 7000, gy + 2000);
  // window light on the wall
  c.save(); c.globalAlpha = .55; c.fillStyle = lg(c, 0, 200, 0, gy, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
  for (const wx of o.win || [-260, 1500]){ c.beginPath(); c.moveTo(wx, 150); c.lineTo(wx + 420, 150); c.lineTo(wx + 620, gy); c.lineTo(wx + 140, gy); c.closePath(); c.fill(); } c.restore();
  // skirting board and floor
  c.fillStyle = '#F2D7B0'; c.fillRect(-2000, gy - 46, 7000, 46);
  c.fillStyle = lg(c, 0, gy, 0, gy + 900, [[0, P.floor], [1, P.floorD]]); c.fillRect(-2000, gy, 7000, 2400);
  c.strokeStyle = 'rgba(150,95,50,.18)'; c.lineWidth = 4; for (let i = 0; i < 9; i++){ const y = gy + 40 + i*i*22; c.beginPath(); c.moveTo(-2000, y); c.lineTo(5000, y); c.stroke(); }
}
// a navy X-ray field with a faint grid
function xrayBg(c, t, o = {}){
  c.fillStyle = rg(c, o.cx ?? 540, o.cy ?? 900, 50, 1500, [[0, P.xbg2], [1, P.xbg]]); c.fillRect(-3000, -3000, 9000, 9000);
  c.save(); c.strokeStyle = 'rgba(111,216,255,.07)'; c.lineWidth = 2; for (let x = -1500; x < 3000; x += 80){ c.beginPath(); c.moveTo(x, -1500); c.lineTo(x, 3500); c.stroke(); } for (let y = -1500; y < 3500; y += 80){ c.beginPath(); c.moveTo(-1500, y); c.lineTo(3000, y); c.stroke(); } c.restore();
  if (o.cells !== false){ const r = rng(o.seed || 5); c.save(); for (let i = 0; i < 26; i++){ const x = r()*1800 - 360, y = r()*2600 - 340, R = 30 + r()*70, dy = Math.sin(t*.8 + i)*12;
    c.fillStyle = `rgba(111,216,255,${.04 + r()*.06})`; c.beginPath(); c.arc(x, y + dy, R, 0, TAU); c.fill(); } c.restore(); }
}
// a cosy room behind Mauricio: wall, a window with sky, a plant, a lamp glow
function roomBg(c, t, o = {}){
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#FFE9CC'], [1, '#F6CFA0']]); c.fillRect(-1500, -1500, 4500, 5000);
  c.save(); c.translate(o.wx ?? 700, 330); c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-210, -40, 420, 520, 26); c.fill();
  c.fillStyle = lg(c, 0, -20, 0, 460, [[0, P.sky], [1, P.sky2]]); c.beginPath(); c.roundRect(-186, -16, 372, 472, 16); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, s] of [[-80, 120, 1], [70, 260, .8]]){ c.beginPath(); c.ellipse(x + Math.sin(t*.3)*20, y, 70*s, 26*s, 0, 0, TAU); c.fill(); }
  c.fillStyle = '#FFFFFF'; c.fillRect(-6, -16, 12, 472); c.fillRect(-186, 214, 372, 12); c.restore();
  // plant
  c.save(); c.translate(o.px ?? 150, 1330); c.fillStyle = '#E27D4E'; c.beginPath(); c.moveTo(-70, 0); c.lineTo(70, 0); c.lineTo(52, 130); c.lineTo(-52, 130); c.closePath(); c.fill();
  c.fillStyle = P.grassD; for (let i = 0; i < 6; i++){ c.save(); c.rotate(-.9 + i*.36 + Math.sin(t*1.2 + i)*.04); c.beginPath(); c.ellipse(0, -110, 30, 120, 0, 0, TAU); c.fill(); c.restore(); } c.restore();
  c.fillStyle = 'rgba(160,90,40,.16)'; c.fillRect(-1500, 1480, 4500, 2000);
  soft(c, 900, 700, 700, 'rgba(255,240,200,.55)');
}

// ------------------------------------------------------------ characters
// the rat, side view facing right (o.dir -1 faces left); (x, y) = the ground under its belly. o.ph = walk phase,
// o.walk 0..1, o.eye 'normal'|'happy'|'scared'|'glazed', o.jump 0..1, o.spike 0..1 (fur up), o.sniff 0..1, o.headRot
function rat(c, x, y, s, o = {}){
  const t = o.t || 0, dir = o.dir || 1, walk = o.walk ?? 1, ph = o.ph ?? t*10, jump = o.jump || 0, bob = walk*Math.abs(Math.sin(ph))*6;
  c.save(); c.translate(x, y - jump*150); c.scale(s*dir, s); if (o.rot) c.rotate(o.rot);
  if (!jump) ground(c, 0, 4, 190, .14);
  const tw = Math.sin(t*3.4 + 1)*20;
  c.lineCap = 'round'; c.strokeStyle = P.pinkD; c.lineWidth = 18; c.beginPath(); c.moveTo(-130, -64 - bob); c.bezierCurveTo(-220, -46 + tw, -270, -6 - tw, -360, -34 + tw*.6); c.stroke();
  c.strokeStyle = P.pink; c.lineWidth = 11; c.stroke();
  const leg = (hx, phase, far) => { const sw = Math.sin(ph + phase)*walk, fx = hx + sw*30, lift = Math.max(0, Math.cos(ph + phase))*walk*14;
    c.strokeStyle = far ? P.ratD : P.rat; c.lineWidth = 24; c.beginPath(); c.moveTo(hx, -60 - bob); c.lineTo(fx, -10 - lift); c.stroke();
    c.fillStyle = far ? P.pinkD : P.pink; c.beginPath(); c.ellipse(fx + 10, -6 - lift, 19, 8, 0, 0, TAU); c.fill(); };
  leg(-90, Math.PI, true); leg(80, 0, true);
  // body
  c.beginPath(); c.ellipse(-10, -92 - bob, 156, 76, -.04, 0, TAU);
  c.fillStyle = lg(c, 0, -170 - bob, 0, -16 - bob, [[0, P.ratL], [.45, P.rat], [1, P.ratD]]); c.fill(); inkStroke(c, 5, '#5C4F57', .55);
  if (o.spike){ c.fillStyle = P.ratD; for (let i = 0; i < 9; i++){ const a = Math.PI + .35 + i*.29, bx = -10 + Math.cos(a)*150, by = -92 - bob + Math.sin(a)*72, L = 34*o.spike*(.7 + .3*Math.sin(i*2.1));
    c.beginPath(); c.moveTo(bx - 9, by); c.lineTo(bx + Math.cos(a)*L, by + Math.sin(a)*L); c.lineTo(bx + 9, by); c.closePath(); c.fill(); } }
  leg(-40, 0, false); leg(120, Math.PI, false);
  // head
  c.save(); c.translate(118, -112 - bob); c.rotate((o.headRot || 0) + Math.sin(t*2.2)*.03 + (o.sniff ? Math.sin(t*34)*.035*o.sniff : 0));
  c.beginPath(); c.moveTo(-46, -48); c.bezierCurveTo(40, -74, 112, -22, 136, 26); c.bezierCurveTo(104, 50, 22, 58, -32, 48); c.bezierCurveTo(-66, 22, -66, -26, -46, -48); c.closePath();
  c.fillStyle = lg(c, 0, -70, 0, 56, [[0, P.ratL], [.5, P.rat], [1, P.ratD]]); c.fill(); inkStroke(c, 5, '#5C4F57', .55);
  c.beginPath(); c.arc(-8, -58, 44, 0, TAU); c.fillStyle = P.rat; c.fill(); inkStroke(c, 5, '#5C4F57', .45);
  c.beginPath(); c.arc(-6, -58, 28, 0, TAU); c.fillStyle = P.pink; c.fill();
  // eye
  const ex = 58, ey = -10, eye = o.eye || 'normal';
  if (o.glow){ soft(c, ex, ey, 60, P.glowG + (.7*o.glow) + ')'); }
  if (eye === 'happy'){ c.strokeStyle = P.ink; c.lineWidth = 7; c.beginPath(); c.arc(ex, ey + 6, 13, Math.PI*1.1, Math.PI*1.9); c.stroke(); }
  else if (eye === 'scared'){ c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex, ey, 20, 0, TAU); c.fill(); inkStroke(c, 4); c.fillStyle = P.ink; c.beginPath(); c.arc(ex + 4, ey, 6, 0, TAU); c.fill(); }
  else { c.fillStyle = P.ink; c.beginPath(); c.arc(ex, ey, 13, 0, TAU); c.fill();
    if (eye === 'glazed'){ c.strokeStyle = P.green; c.lineWidth = 4; c.beginPath(); c.arc(ex, ey, 9, 0, TAU); c.stroke(); }
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + 4, ey - 5, 4.5, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(134, 25, 11, 0, TAU); c.fillStyle = P.pinkD; c.fill();
  c.strokeStyle = 'rgba(70,55,62,.6)'; c.lineWidth = 3; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(118, 30); c.quadraticCurveTo(160, 22 + k*12, 200, 8 + k*22 + (o.sniff ? Math.sin(t*34 + k)*4 : 0)); c.stroke(); }
  c.restore();
  c.restore();
}
// the cat sitting, three-quarter view facing left toward the rat (o.dir 1 faces right). (x, y) = the ground. o.slit 0..1 (pupils),
// o.tail swish speed, o.look [x,y], o.mouth 0..1, o.belly 0..1 (green glow in its belly), o.silh (flat dark silhouette)
function cat(c, x, y, s, o = {}){
  const t = o.t || 0, dir = o.dir ?? -1, slit = o.slit ?? .3, sil = o.silh;
  c.save(); c.translate(x, y); c.scale(s*-dir, s);
  ground(c, 0, 6, 230, .16);
  const body = sil ? P.catD : P.cat, light = sil ? P.catD : P.catL;
  // tail
  const sw = Math.sin(t*(o.tail ?? 2.2))*0.35;
  c.lineCap = 'round'; c.strokeStyle = body; c.lineWidth = 46; c.beginPath(); c.moveTo(-120, -40); c.bezierCurveTo(-260, -20, -250 + sw*80, -260, -170 + sw*160, -330 + Math.abs(sw)*40); c.stroke();
  // haunch + chest
  c.fillStyle = lg(c, 0, -420, 0, 0, [[0, light], [1, body]]);
  c.beginPath(); c.ellipse(-40, -120, 135, 124, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(60, -230, 92, 160, .08, 0, TAU); c.fill();
  // front legs
  c.fillStyle = body; for (const lx of [40, 110]){ c.beginPath(); c.roundRect(lx - 28, -200, 56, 196, 28); c.fill(); }
  c.fillStyle = light; for (const lx of [40, 110]){ c.beginPath(); c.ellipse(lx + 6, -10, 38, 20, 0, 0, TAU); c.fill(); }
  if (o.belly){ c.save(); c.globalCompositeOperation = 'lighter'; soft(c, -10, -150, 190, P.glowG + (.75*o.belly) + ')'); c.restore(); }
  // head
  c.save(); c.translate(78, -400); c.rotate(Math.sin(t*1.3)*.03 + (o.headRot || 0));
  c.fillStyle = body;
  for (const ex of [-1, 1]){ c.beginPath(); c.moveTo(ex*30 - 6, -60); c.lineTo(ex*92, -150); c.lineTo(ex*102, -30); c.closePath(); c.fill(); }
  c.beginPath(); c.ellipse(0, 0, 112, 96, 0, 0, TAU); c.fillStyle = lg(c, 0, -100, 0, 100, [[0, light], [1, body]]); c.fill();
  if (!sil){ c.fillStyle = '#6A5060'; for (const ex of [-1, 1]){ c.beginPath(); c.moveTo(ex*48, -70); c.lineTo(ex*86, -122); c.lineTo(ex*90, -50); c.closePath(); c.fill(); } }
  // eyes
  const lk = o.look || [-.4, .1];
  for (const ex of [-46, 40]){
    c.save(); c.translate(ex, -12);
    c.fillStyle = P.eye; c.beginPath(); c.ellipse(0, 0, 30, 26, 0, 0, TAU); c.fill();
    c.fillStyle = P.eyeD; c.beginPath(); c.ellipse(0, 6, 30, 18, 0, 0, Math.PI); c.fill();
    c.fillStyle = P.ink; c.beginPath(); c.ellipse(lk[0]*12, lk[1]*8, lerp(16, 4, slit), 24, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(8, -10, 5, 0, TAU); c.fill();
    c.restore(); }
  // nose, mouth, whiskers
  c.fillStyle = '#E58A9A'; c.beginPath(); c.moveTo(-14, 30); c.lineTo(14, 30); c.lineTo(0, 44); c.closePath(); c.fill();
  const m = o.mouth || 0;
  if (m > .05){ c.fillStyle = '#3A1220'; c.beginPath(); c.ellipse(0, 70, 40*m + 10, 44*m, 0, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF';
    for (const fx of [-1, 1]){ c.beginPath(); c.moveTo(fx*24*m, 34 + 10*m); c.lineTo(fx*16*m, 34 + 34*m); c.lineTo(fx*8*m, 34 + 10*m); c.closePath(); c.fill(); } }
  else { c.strokeStyle = P.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 44); c.quadraticCurveTo(-12, 58, -26, 52); c.moveTo(0, 44); c.quadraticCurveTo(12, 58, 26, 52); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (const fx of [-1, 1]) for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(fx*40, 40 + k*8); c.lineTo(fx*150, 20 + k*20); c.stroke(); }
  c.restore();
  c.restore();
}
// a big front-view cat face for close-ups. (x, y) = centre of the face, s = 1 → face about 560 px wide
function catFace(c, x, y, s, o = {}){
  const t = o.t || 0, slit = o.slit ?? .3, m = o.mouth || 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  c.fillStyle = P.cat;
  for (const ex of [-1, 1]){ c.beginPath(); c.moveTo(ex*80, -190); c.lineTo(ex*250, -400 - (o.ears || 0)*30); c.lineTo(ex*290, -80); c.closePath(); c.fill(); }
  c.fillStyle = '#6A5060'; for (const ex of [-1, 1]){ c.beginPath(); c.moveTo(ex*140, -200); c.lineTo(ex*240, -340); c.lineTo(ex*260, -150); c.closePath(); c.fill(); }
  c.beginPath(); c.ellipse(0, 0, 330, 280, 0, 0, TAU); c.fillStyle = lg(c, 0, -280, 0, 280, [[0, P.catL], [1, P.catD]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.ellipse(0, 110, 170, 120, 0, 0, TAU); c.fill();
  const lk = o.look || [0, 0];
  for (const ex of [-1, 1]){ c.save(); c.translate(ex*130, -40);
    c.fillStyle = P.eye; c.beginPath(); c.ellipse(0, 0, 82, 70, ex*.08, 0, TAU); c.fill();
    c.fillStyle = P.eyeD; c.beginPath(); c.ellipse(0, 18, 80, 46, 0, 0, Math.PI); c.fill();
    c.fillStyle = P.ink; c.beginPath(); c.ellipse(lk[0]*30, lk[1]*16, lerp(44, 9, slit), 64, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(24, -28, 13, 0, TAU); c.fill();
    if (o.angry){ c.fillStyle = P.cat; c.beginPath(); c.moveTo(-100, -80 + ex*0); c.lineTo(100, -80); c.lineTo(ex*100, -40 - 30); c.closePath(); c.fill(); }
    c.restore(); }
  c.fillStyle = '#E58A9A'; c.beginPath(); c.moveTo(-34, 70); c.lineTo(34, 70); c.lineTo(0, 104); c.closePath(); c.fill();
  if (m > .03){ c.fillStyle = '#3A1220'; c.beginPath(); c.ellipse(0, 190, 70 + 110*m, 40 + 150*m, 0, 0, TAU); c.fill();
    c.fillStyle = '#E86A7C'; c.beginPath(); c.ellipse(0, 230 + 110*m, 60*m + 20, 40*m, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; for (const fx of [-1, 1]){ c.beginPath(); c.moveTo(fx*(40 + 60*m), 150 - 20*m); c.lineTo(fx*(28 + 46*m), 150 + 70*m); c.lineTo(fx*(14 + 30*m), 150 - 20*m); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(fx*(40 + 60*m), 230 + 150*m); c.lineTo(fx*(30 + 48*m), 230 + 100*m); c.lineTo(fx*(18 + 32*m), 230 + 150*m); c.closePath(); c.fill(); } }
  else { c.strokeStyle = P.ink; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 104); c.quadraticCurveTo(-30, 140, -64, 126); c.moveTo(0, 104); c.quadraticCurveTo(30, 140, 64, 126); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 5; for (const fx of [-1, 1]) for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(fx*120, 110 + k*18); c.lineTo(fx*(380 + Math.sin(t*2 + k)*10), 70 + k*44); c.stroke(); }
  c.restore();
}
// the parasite: a neon-green crescent with a nucleus and two small eyes (the antagonist). o.evil 0..1 (brows), o.wheel (holds a steering wheel)
function parasite(c, x, y, s, o = {}){
  const t = o.t || 0, wig = Math.sin(t*5 + (o.seed || 0))*.06;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) + wig);
  c.save(); c.shadowColor = 'rgba(92,242,106,.9)'; c.shadowBlur = 40;
  c.beginPath(); c.moveTo(-170, 30); c.bezierCurveTo(-120, -110, 120, -110, 170, 30); c.bezierCurveTo(110, -20, -110, -20, -170, 30); c.closePath();
  c.fillStyle = lg(c, 0, -90, 0, 30, [[0, P.greenL], [.45, P.green], [1, P.greenD]]); c.fill(); c.restore();
  c.save(); c.beginPath(); c.moveTo(-170, 30); c.bezierCurveTo(-120, -110, 120, -110, 170, 30); c.bezierCurveTo(110, -20, -110, -20, -170, 30); c.closePath(); inkStroke(c, 5, '#0F5A26', .8); c.restore();
  c.fillStyle = 'rgba(15,90,38,.45)'; c.beginPath(); c.ellipse(55, -36, 26, 18, .2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-60, -60, 50, 9, -.35, 0, TAU); c.fill();
  if (o.face !== false){
    const ev = o.evil || 0;
    for (const ex of [-34, 8]){ c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex, -46, 13, 0, TAU); c.fill(); c.fillStyle = P.ink; c.beginPath(); c.arc(ex + 3 + (o.lookX || 0)*4, -46 + (o.lookY || 0)*4, 6.5, 0, TAU); c.fill(); }
    if (ev > .05){ c.strokeStyle = '#0F3A1A'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-50, -66 - 6*ev); c.lineTo(-22, -60 + 2*ev); c.moveTo(-6, -60 + 2*ev); c.lineTo(22, -66 - 6*ev); c.stroke();
      c.beginPath(); c.moveTo(-26, -24); c.quadraticCurveTo(-12, -14 + 6*ev, 4, -24); c.stroke(); }
  }
  if (o.crown){ c.save(); c.translate(-12, -120 - 20*(1 - o.crown)); c.rotate(-.12); c.scale(o.crown*.7, o.crown*.7); icon(c, 'crown', 0, 0, 1, t); c.restore(); }
  if (o.wheel){ c.save(); c.translate(-10, 40); c.rotate(o.wheelRot || 0); wheel(c, 0, 0, 78*o.wheel); c.restore(); }
  c.restore();
}
function wheel(c, x, y, r){ c.save(); c.translate(x, y); c.strokeStyle = '#FFE14D'; c.lineWidth = r*.22; c.shadowColor = 'rgba(255,225,77,.8)'; c.shadowBlur = 14;
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = r*.16; for (let i = 0; i < 3; i++){ const a = -Math.PI/2 + i*TAU/3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a)*r, Math.sin(a)*r); c.stroke(); }
  c.fillStyle = '#FFE14D'; c.beginPath(); c.arc(0, 0, r*.22, 0, TAU); c.fill(); c.restore(); }
// a pink brain (side view), s = 1 → 300 px wide
function brain(c, x, y, s, o = {}){ c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = lg(c, 0, -120, 0, 120, [[0, '#FBC6DD'], [1, P.brainD]]);
  c.beginPath(); for (const [bx, by, r] of [[-90, -10, 80], [-20, -60, 90], [70, -40, 85], [100, 30, 70], [10, 40, 85], [-80, 50, 60]]){ c.moveTo(bx + r, by); c.arc(bx, by, r, 0, TAU); } c.fill();
  c.strokeStyle = 'rgba(160,60,110,.45)'; c.lineWidth = 7; c.lineCap = 'round';
  for (const p of [[[-130, -10], [-90, -50], [-40, -20]], [[-30, -110], [0, -60], [40, -100]], [[60, -90], [80, -20], [140, -30]], [[-80, 60], [-20, 20], [30, 70]], [[50, 50], [90, 10], [140, 40]]]){
    c.beginPath(); c.moveTo(...p[0]); c.quadraticCurveTo(...p[1], ...p[2]); c.stroke(); }
  c.restore(); }
// a human head in profile, facing right. (x, y) = centre of the skull, s = 1 → about 360 px tall. o.xray draws it as an X-ray outline
function headPath(c){ c.beginPath(); c.moveTo(-150, 190); c.bezierCurveTo(-200, 60, -190, -150, -20, -190); c.bezierCurveTo(100, -210, 160, -130, 160, -50);
  c.lineTo(205, 30); c.lineTo(165, 45); c.lineTo(172, 80); c.lineTo(158, 92); c.lineTo(165, 120); c.bezierCurveTo(150, 160, 110, 160, 80, 150); c.lineTo(85, 260); c.lineTo(-130, 260); c.closePath(); }
function humanHead(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  if (o.xray){ c.save(); headPath(c); c.fillStyle = 'rgba(111,216,255,.10)'; c.fill(); c.strokeStyle = P.xline; c.lineWidth = 6; c.shadowColor = 'rgba(111,216,255,.9)'; c.shadowBlur = 18; c.stroke(); c.restore();
    brain(c, -10, -60, .62); }
  else { headPath(c); c.fillStyle = lg(c, 0, -200, 0, 260, [[0, '#C9D6F0'], [1, '#8E9FC4']]); c.fill(); }
  c.restore(); }
// a person icon: round head and a rounded body. (x, y) = feet. o.col, o.glow 0..1 (a green spark in the head)
function person(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = o.col || P.human; c.beginPath(); c.roundRect(-62, -200, 124, 200, [56, 56, 18, 18]); c.fill();
  c.beginPath(); c.arc(0, -250, 52, 0, TAU); c.fill();
  if (o.face){ c.fillStyle = '#FFFFFF'; for (const ex of [-18, 18]){ c.beginPath(); c.arc(ex, -256, 6, 0, TAU); c.fill(); } c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, -246, 18, .3, Math.PI - .3); c.stroke(); }
  if (o.glow){ c.save(); c.globalCompositeOperation = 'lighter'; soft(c, 0, -258, 70, P.glowG + (.9*o.glow) + ')'); c.restore(); c.fillStyle = P.green; c.beginPath(); c.ellipse(4, -262, 14*o.glow, 6*o.glow, -.4, 0, TAU); c.fill(); }
  c.restore(); }
// oocysts: little green eggs (o.n of them around (x, y) in a disc of radius R), drifting
function eggs(c, x, y, R, n, t, o = {}){ const r = rng(o.seed || 9); c.save();
  for (let i = 0; i < n; i++){ const a = r()*TAU, d = Math.sqrt(r())*R, sp = .6 + r(), px = x + Math.cos(a + t*.3*sp*(o.swirl || 0))*d + Math.sin(t*sp + i)*8, py = y + Math.sin(a + t*.3*sp*(o.swirl || 0))*d*(o.flat || 1) + Math.cos(t*sp*1.3 + i)*8;
    const rr = (o.size || 9)*(.7 + .6*r()); c.fillStyle = P.green; c.shadowColor = 'rgba(92,242,106,.9)'; c.shadowBlur = 10; c.beginPath(); c.ellipse(px, py, rr, rr*.8, a, 0, TAU); c.fill(); }
  c.restore(); }
// smell wisps flowing from (x0, y0) to (x1, y1)
function smell(c, x0, y0, x1, y1, t, a = 1){ if (a <= 0) return; c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  for (let k = 0; k < 3; k++){ c.strokeStyle = k === 1 ? 'rgba(255,190,80,.85)' : 'rgba(255,150,60,.6)'; c.lineWidth = 14 - k*3; c.beginPath();
    for (let i = 0; i <= 30; i++){ const u = i/30, xx = lerp(x0, x1, u), yy = lerp(y0, y1, u) + Math.sin(u*12 - t*6 + k*2)*26*(1 - u*.4) + (k - 1)*34; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  c.restore(); }

// Mauricio (kit rig) drawn straight onto the scene, with an optional held cat
function mau(c, x, y, s, mp, o = {}){ MAU.mauBust(c, x, y, s, {...mp, prop:o.prop}); }
function heldCat(t){ return g => { g.save();
  g.lineCap = 'round'; g.strokeStyle = P.cat; g.lineWidth = 34; g.beginPath(); g.moveTo(-150, 360); g.quadraticCurveTo(-230, 420 + Math.sin(t*2)*20, -200, 520); g.stroke();
  g.fillStyle = lg(g, 0, 250, 0, 420, [[0, P.catL], [1, P.cat]]); g.beginPath(); g.ellipse(0, 345, 190, 82, 0, 0, TAU); g.fill();
  g.translate(10, 205); g.rotate(Math.sin(t*1.7)*.05);
  g.fillStyle = P.cat; for (const ex of [-1, 1]){ g.beginPath(); g.moveTo(ex*28, -50); g.lineTo(ex*78, -128); g.lineTo(ex*92, -24); g.closePath(); g.fill(); }
  g.fillStyle = '#6A5060'; for (const ex of [-1, 1]){ g.beginPath(); g.moveTo(ex*46, -56); g.lineTo(ex*74, -104); g.lineTo(ex*80, -46); g.closePath(); g.fill(); }
  g.fillStyle = lg(g, 0, -90, 0, 90, [[0, P.catL], [1, P.cat]]); g.beginPath(); g.ellipse(0, 0, 100, 84, 0, 0, TAU); g.fill();
  for (const ex of [-38, 38]){ g.fillStyle = P.eye; g.beginPath(); g.ellipse(ex, -8, 24, 21, 0, 0, TAU); g.fill(); g.fillStyle = P.ink; g.beginPath(); g.ellipse(ex - 4, -6, 7, 18, 0, 0, TAU); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex + 6, -14, 4, 0, TAU); g.fill(); }
  g.fillStyle = '#E58A9A'; g.beginPath(); g.moveTo(-10, 24); g.lineTo(10, 24); g.lineTo(0, 34); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; for (const fx of [-1, 1]) for (let k = 0; k < 2; k++){ g.beginPath(); g.moveTo(fx*30, 34 + k*8); g.lineTo(fx*110, 24 + k*18); g.stroke(); }
  g.restore(); }; }

// ===================================================================== SCENES (times are the voice's, words.json)
// ---- 0.00–1.93 "This rat is walking straight toward" — tracking the rat from frame 0, punch on "rat", down to the feet
//      on "walking", then a pull-back that reveals the cat far away and a dotted path drawn to it on "straight toward"
const RAT0 = 400, RATV = 75;   // the rat's x at t = 0 and its walking speed (px/s) in the hook world
const ratX = t => RAT0 + RATV*t;
function hookWorld(c, t, o = {}){
  homeBg(c, t, {gy: 1300, win: [-200, 1250]});
  const rx = ratX(t);
  // dotted path from the rat to the cat, drawn on "straight toward"
  const pd = o.path ?? seg(t, 1.2, 1.9);
  if (pd > 0){ c.save(); c.strokeStyle = 'rgba(255,90,78,.85)'; c.lineWidth = 12; c.setLineDash([2, 34]); c.lineCap = 'round'; c.lineDashOffset = -t*80;
    c.beginPath(); c.moveTo(rx + 210, 1290); c.lineTo(lerp(rx + 210, (o.catX ?? 1170) - 270, pd), 1290); c.stroke(); c.restore(); }
  cat(c, o.catX ?? 1170, 1300, 1.4, {t, slit: o.slit ?? .25, look: [-.8, .3], tail: 2.6});
  rat(c, rx, 1300, .9, {t, ph: t*10, eye: o.eye || 'normal', glow: o.glow || 0});
}
S.tWalk = (c, t) => {
  c.save();
  cam(c, t, [[-1, 850, 1000, .85], [0, 850, 1000, .85], [.3, ratX(.3) + 90, 1180, 2.0, .08, 'o'], [.86, ratX(.86) + 60, 1210, 2.15, 0, 'o'], [1.2, ratX(1.2) + 40, 1240, 2.2], [1.93, 840, 1030, .86, -.02, 'o']],
    {p: [[.33, .16], [.86, .1], [1.64, .06]], sh: [[.33, 10]]});
  hookWorld(c, t);
  c.restore();
  speed(c, 540, 1000, .5*(1 - tin(t, .33, .35))*(t >= .33 ? 1 : 0));
};
// ---- 1.93–2.59 "a cat" — the cat's face fills the frame, its pupils snap thin, a punch and a tilt
S.tCat = (c, t) => {
  c.save(); cam(c, t, [[1.93, 540, 880, 1.25, .06], [2.59, 540, 900, 1.45, -.03, 'o']], {p: [[1.96, .2]], sh: [[1.96, 12]]});
  homeBg(c, t, {gy: 1700, win: [100]});
  catFace(c, 540, 900, 1.25, {t, slit: lerp(.15, .95, tin(t, 1.96, .18)), look: [-.5, .2], ears: tin(t, 1.96, .2)});
  c.restore();
  flash(c, t, 1.96, .35, .18);
};
// ---- 2.59–3.61 "On purpose." — back to the rat's face, calm and glazed, the camera rolls around it; slam on "purpose"
S.tPurpose = (c, t) => {
  c.save(); cam(c, t, [[2.59, ratX(2.59) + 220, 1150, 2.6, -.08], [3.61, ratX(3.61) + 230, 1160, 3.1, .06, 'l']], {p: [[2.8, .25]], sh: [[2.8, 8]]});
  hookWorld(c, t, {eye: 'glazed', glow: tin(t, 2.8, .3), path: 1, catX: 1500});
  c.restore();
};
// ---- 3.61–6.16 "Something hiding in its brain is steering it." — the rat's head big; an X-ray lens sweeps in on "hiding",
//      the camera dives into the brain on "brain", a tiny parasite turns a steering wheel on "steering", the head turns on "it"
function ratHeadX(c, t, o){ // the rat's head as an X-ray: outline, brain, and the parasite inside
  c.save(); c.translate(o.x, o.y); c.scale(o.s, o.s);
  c.beginPath(); c.moveTo(-46, -48); c.bezierCurveTo(40, -74, 112, -22, 136, 26); c.bezierCurveTo(104, 50, 22, 58, -32, 48); c.bezierCurveTo(-66, 22, -66, -26, -46, -48); c.closePath();
  c.fillStyle = 'rgba(111,216,255,.12)'; c.fill(); c.strokeStyle = P.xline; c.lineWidth = 3; c.shadowColor = 'rgba(111,216,255,.9)'; c.shadowBlur = 10; c.stroke(); c.shadowBlur = 0;
  c.beginPath(); c.arc(-8, -58, 44, 0, TAU); c.stroke();
  c.beginPath(); c.arc(58, -10, 12, 0, TAU); c.stroke(); c.beginPath(); c.arc(134, 25, 10, 0, TAU); c.stroke();
  c.lineWidth = 2; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(118, 30); c.quadraticCurveTo(160, 22 + k*12, 200, 8 + k*22); c.stroke(); }
  brain(c, -6, -10, .2);
  if (o.fear != null){ const f = o.fear; c.save(); c.globalCompositeOperation = 'lighter'; soft(c, 6, 2, 40, `rgba(255,70,60,${.85*f})`); c.restore();
    c.fillStyle = `rgba(${Math.round(lerp(140, 255, f))},${Math.round(lerp(140, 70, f))},${Math.round(lerp(150, 60, f))},1)`; c.beginPath(); c.arc(6, 2, 9, 0, TAU); c.fill(); }
  if (o.par) parasite(c, -10, -16, .1*o.par, {t: o.t, wheel: o.wheel, wheelRot: o.wheelRot, evil: o.evil});
  c.restore();
}
S.tBrain = (c, t) => {
  const hx = 640, hy = 1000, hs = 4.2, lens = seg(t, 3.95, 4.45), dive = seg(t, 4.62, 5.0);
  c.save(); cam(c, t, [[3.61, 600, 1020, 1.0, .04], [4.6, 640, 980, 1.08, 0, 'o'], [5.0, 680, 940, 2.3, -.05, 'o'], [5.16, 640, 950, 2.3, -.05], [5.5, 620, 960, 3.1, .03, 'o'], [5.76, 620, 960, 3.2, .02], [6.16, 640, 960, 3.0, .08]],
    {p: [[3.61, .1], [4.71, .12], [5.16, .1], [5.76, .08]]});
  homeBg(c, t, {gy: 1650, win: [200]});
  const turn = seg(t, 5.76, 6.1)*-.25;
  c.save(); c.translate(hx, hy); c.rotate(turn); c.translate(-hx, -hy);
  rat(c, hx - 480, hy + 470, 4.2, {t, walk: 0, eye: 'glazed', glow: .6 + .4*Math.sin(t*6)});
  c.restore();
  // a green glint in the head on "Something"
  const g0 = tin(t, 3.61, .3);
  c.save(); c.globalCompositeOperation = 'lighter'; soft(c, hx + 20, hy - 30, 220*g0, P.glowG + (.55*g0) + ')'); c.restore();
  // the lens
  if (lens > 0){ const lx = lerp(-300, hx + 10, lens), ly = hy - 20, R = 330;
    c.save(); c.beginPath(); c.arc(lx, ly, R, 0, TAU); c.clip();
    xrayBg(c, t, {cx: lx, cy: ly, cells: false});
    c.save(); c.translate(hx, hy); c.rotate(turn); c.translate(-hx, -hy);
    ratHeadX(c, t, {x: hx - 480 + 118*4.2, y: hy + 470 - 112*4.2, s: 4.2, par: tin(t, 4.71, .3), wheel: tin(t, 5.1, .25), wheelRot: Math.sin((t - 5.16)*5)*1.2*tin(t, 5.16, .1), evil: tin(t, 5.16, .3), t});
    c.restore();
    c.restore();
    c.save(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 14; c.shadowColor = 'rgba(111,216,255,.9)'; c.shadowBlur = 24; c.beginPath(); c.arc(lx, ly, R, 0, TAU); c.stroke(); c.restore();
    c.save(); c.strokeStyle = P.gold; c.lineWidth = 10; c.beginPath(); c.arc(lx, ly, R + 16, 0, TAU); c.stroke(); c.restore(); }
  ring(c, hx + 20, hy - 30, t, 4.71, 300, '92,242,106');
  c.restore();
  flash(c, t, 4.71, .25, .18, '160,255,170');
};
// ---- 6.16–7.68 "And it might be in yours too." — a person's head slides in; an X-ray shows the same green spark in a human brain
S.tYours = (c, t) => {
  const sl = easeOut(tin(t, 6.16, .35)), xr = tin(t, 6.62, .2), sp = tin(t, 6.81, .25);
  c.save(); cam(c, t, [[6.16, 540, 940, 1.0, -.06], [6.81, 560, 900, 1.15, 0, 'o'], [7.68, 600, 860, 1.5, .05]], {p: [[6.81, .16], [7.22, .1]], sh: [[6.81, 8]]});
  xrayBg(c, t, {cx: 540, cy: 900, seed: 7});
  const hx = lerp(1500, 520, sl);
  humanHead(c, hx, 920, 2.0, {xray: xr > .5});
  if (xr <= .5){ c.save(); c.globalAlpha = 1 - xr*2; humanHead(c, hx, 920, 2.0); c.restore(); }
  if (sp > 0){ c.save(); c.globalCompositeOperation = 'lighter'; soft(c, hx + 30, 790, 240*sp, P.glowG + (.38*sp) + ')'); c.restore();
    parasite(c, hx + 30, 800, .42*backOut(sp), {t, evil: .6, lookX: 1}); }
  ring(c, hx + 30, 790, t, 6.81, 340, '92,242,106');
  ring(c, hx + 30, 790, t, 7.22, 420, '255,255,255', .45, 10);
  c.restore();
};
// ---- 7.68–8.72 "A parasite." — the parasite spins into frame among nerve cells and lands big
function neurons(c, t, seed = 11, a = 1){ const r = rng(seed); c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  for (let i = 0; i < 9; i++){ const x = r()*1300 - 110, y = r()*2100 - 90, R = 30 + r()*30; c.strokeStyle = 'rgba(243,166,200,.35)'; c.lineWidth = 7;
    for (let k = 0; k < 5; k++){ const an = r()*TAU, L = 120 + r()*200; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(an + .5)*L*.5, y + Math.sin(an + .5)*L*.5 + Math.sin(t + i)*10, x + Math.cos(an)*L, y + Math.sin(an)*L); c.stroke(); }
    c.fillStyle = 'rgba(243,166,200,.55)'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); } c.restore(); }
S.tParasite = (c, t) => {
  const u = tin(t, 7.68, .4);
  c.save(); cam(c, t, [[7.68, 540, 900, 1.3, .3], [8.15, 540, 920, 1.0, -.03, 'b'], [8.72, 540, 920, 1.08, .02]], {p: [[7.73, .14]], sh: [[7.9, 10]]});
  xrayBg(c, t, {seed: 3}); neurons(c, t, 11);
  parasite(c, 540, 960, 2.3*backOut(u), {t, rot: (1 - easeOut(u))*-3, evil: tin(t, 8.2, .3), lookX: -.4});
  c.restore();
  speed(c, 540, 940, .6*(1 - tin(t, 7.7, .4)), 6, '160,255,170');
};
// ---- 8.72–11.88 "And it only wants one thing: to get inside a cat." — a "1" pops on "only"; it looks up at a cat target on
//      "one thing"; the camera pulls out and it shoots across into a big cat silhouette, diving into its belly on "inside a cat"
S.tWants = (c, t) => {
  const fly = seg(t, 10.42, 11.15);
  c.save(); cam(c, t, [[8.72, 540, 960, 1.15], [9.86, 560, 900, 1.05, .03], [10.42, 700, 920, .86, 0, 'o'], [11.15, 900, 1040, .8, -.03], [11.88, 920, 1060, .84, .02]],
    {p: [[8.94, .1], [9.5, .1], [10.75, .08], [11.18, .12]], sh: [[11.18, 10]]});
  xrayBg(c, t, {seed: 8}); neurons(c, t, 13, 1 - fly);
  // the cat target, top right
  const ct = popIn(t, 9.5, .35);
  if (ct > 0){ c.save(); c.translate(lerp(850, 1180, fly), lerp(600, 1120, fly)); const s = lerp(.6, 1.25, fly)*ct;
    c.scale(s, s); c.fillStyle = 'rgba(255,244,226,.12)'; c.beginPath(); c.arc(0, -40, 330, 0, TAU); c.fill(); cat(c, 0, 300, 1, {t, dir: -1, slit: .9, belly: tin(t, 11.1, .3)});
    if (fly < 1){ c.save(); c.globalAlpha = 1 - fly; c.strokeStyle = P.red; c.lineWidth = 14; c.beginPath(); c.arc(0, -40, 320, 0, TAU); c.stroke();
      for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + t*.8; c.beginPath(); c.moveTo(Math.cos(a)*270, -40 + Math.sin(a)*270); c.lineTo(Math.cos(a)*370, -40 + Math.sin(a)*370); c.stroke(); } c.restore(); }
    c.restore(); }
  // the parasite: looks up, then flies into the cat's belly
  const px = lerp(540, 1170, easeIn(fly)), py = lerp(1080, 1050, easeIn(fly)), ps = lerp(1.6, .25, fly);
  if (t < 11.2){ parasite(c, px, py, ps, {t, evil: .8, lookX: 1, lookY: -1, rot: fly*.6 - .15*tin(t, 9.2, .3)}); }
  num(c, '1', 380, 640, 300, tin(t, 8.94, .3)*(1 - fly), {rot: -.08});
  c.restore();
};
// ---- 11.88–13.24 "Because a cat's gut is the only" — a side view of the cat, its belly turns to X-ray and the camera dives into the gut
function gutPath(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-170, -60);
  c.bezierCurveTo(-60, -140, 60, -120, 90, -50); c.bezierCurveTo(120, 20, 20, 50, -40, 20); c.bezierCurveTo(-110, -10, -150, 60, -80, 100); c.bezierCurveTo(-10, 140, 80, 110, 140, 80); c.restore(); }
S.tGut = (c, t) => {
  const xr = tin(t, 12.18, .3);
  c.save(); cam(c, t, [[11.88, 560, 1020, .85, -.03], [12.18, 560, 1020, .95, 0, 'o'], [12.59, 470, 1180, 1.9, .04, 'o'], [13.24, 470, 1180, 2.1, -.02]], {p: [[12.18, .08], [12.59, .14]]});
  homeBg(c, t, {gy: 1500, win: [-100, 1100]});
  cat(c, 560, 1500, 1.4, {t, dir: 1, slit: .4, look: [.6, 0]});
  if (xr > 0){ c.save(); c.globalAlpha = xr; c.beginPath(); c.ellipse(470, 1340, 230*xr + 20, 200*xr + 20, 0, 0, TAU); c.clip(); xrayBg(c, t, {cx: 470, cy: 1300, cells: false});
    gutPath(c, 470, 1330, 1.15); c.strokeStyle = '#F7B3C9'; c.lineWidth = 48; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#FCD9E5'; c.lineWidth = 22; c.stroke();
    eggs(c, 470, 1330, 120, 6, t, {size: 9, seed: 4}); c.restore();
    c.save(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 10; c.globalAlpha = xr; c.beginPath(); c.ellipse(470, 1340, 230*xr + 20, 200*xr + 20, 0, 0, TAU); c.stroke(); c.restore(); }
  c.restore();
};
// ---- 13.24–14.72 "place it can mate." — inside the gut: a spotlight on "only place", two parasites meet on "mate",
//      a heart pops and a burst of eggs comes out
S.tMate = (c, t) => {
  const meet = seg(t, 13.6, 14.17), born = tin(t, 14.2, .45);
  c.save(); cam(c, t, [[13.24, 540, 960, 1.1, .05], [14.17, 540, 940, 1.25, -.02, 'o'], [14.72, 540, 960, 1.15, .03]], {p: [[13.24, .1], [14.17, .16]], sh: [[14.17, 8]]});
  xrayBg(c, t, {cells: false});
  c.fillStyle = '#F7B3C9'; c.fillRect(-500, 360, 2100, 1220); c.fillStyle = '#FCD9E5'; c.beginPath(); c.roundRect(-500, 520, 2100, 900, 300); c.fill();
  c.fillStyle = 'rgba(214,120,160,.35)'; for (let i = 0; i < 9; i++){ c.beginPath(); c.ellipse(-200 + i*190 + Math.sin(t + i)*10, 520, 70, 40, 0, 0, Math.PI); c.fill(); c.beginPath(); c.ellipse(-120 + i*190, 1420, 70, 40, 0, Math.PI, TAU); c.fill(); }
  const sp = tin(t, 13.24, .3); if (sp > 0){ c.save(); c.globalCompositeOperation = 'lighter'; soft(c, 540, 960, 420*sp, 'rgba(255,240,180,.1)'); c.restore(); }
  parasite(c, lerp(230, 400, meet), 960 + Math.sin(t*3)*20, 1.0, {t, rot: .25, lookX: 1, seed: 1});
  c.save(); c.translate(lerp(850, 680, meet), 960 - Math.sin(t*3)*20); c.scale(-1, 1); parasite(c, 0, 0, 1.0, {t, rot: .25, lookX: 1, seed: 2}); c.restore();
  const hk = popIn(t, 14.17, .3); if (hk > 0 && t < 14.6){ c.save(); c.translate(540, 760 - 60*tin(t, 14.17, .5)); c.scale(hk*1.1, hk*1.1); c.fillStyle = '#FF5A7A';
    c.beginPath(); c.moveTo(0, 50); c.bezierCurveTo(-110, -20, -60, -110, 0, -50); c.bezierCurveTo(60, -110, 110, -20, 0, 50); c.fill(); c.restore(); }
  if (born > 0) eggs(c, 540, 1000, 80 + 420*easeOut(born), 26, t, {size: 13, seed: 8});
  c.restore();
};
// ---- 14.72–16.32 "So it switches off the rat's fear of" — the rat's head as an X-ray, its fear spot glowing red;
//      a switch appears on "switches" and flips on "off": the red goes grey
S.tSwitch = (c, t) => {
  const flip = seg(t, 15.4, 15.6);
  c.save(); cam(c, t, [[14.72, 560, 960, 1.0, -.04], [15.45, 560, 940, 1.12, 0, 'o'], [16.32, 600, 930, 1.3, .05]], {p: [[14.99, .08], [15.45, .16], [16.03, .1]], sh: [[15.45, 10]]});
  xrayBg(c, t, {seed: 12});
  ratHeadX(c, t, {x: 520, y: 1020, s: 4.6, fear: lerp(.6 + .4*Math.sin(t*9), 0, flip), par: 1, evil: .8, t});
  // the switch, wired to the fear spot
  const sw = popIn(t, 14.95, .3), fx = 520 + 6*4.6, fy = 1020 + 2*4.6, sx = 840, sy = 520;
  if (sw > 0){
    c.save(); c.strokeStyle = flip > .5 ? '#8A93A6' : P.red; c.lineWidth = 10; c.lineCap = 'round'; c.setLineDash([4, 22]); c.lineDashOffset = -t*120*(1 - flip);
    c.beginPath(); c.moveTo(sx, sy + 190*sw); c.quadraticCurveTo(sx, fy, lerp(sx, fx + 40, sw), fy); c.stroke(); c.restore();
    c.save(); c.translate(sx, sy); c.scale(sw*1.25, sw*1.25); c.rotate(-.1);
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-90, -150, 180, 300, 30); c.fill(); inkStroke(c, 8);
    c.fillStyle = flip > .5 ? '#8A93A6' : P.red; c.beginPath(); c.roundRect(-46, -110, 92, 220, 46); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, lerp(-52, 52, flip), 40, 0, TAU); c.fill(); inkStroke(c, 6);
    c.restore(); }
  c.restore();
  flash(c, t, 15.45, .3, .15);
};
// ---- 16.32–17.18 "cat smell." — the rat sniffs: orange smell wisps flow from a cat at the left into its nose
S.tSmell = (c, t) => {
  c.save(); cam(c, t, [[16.32, 560, 1060, .95, .03], [17.18, 600, 1040, 1.06, -.03]], {p: [[16.41, .08], [16.69, .12]]});
  homeBg(c, t, {gy: 1360, win: [300]});
  cat(c, 190, 1360, .82, {t, dir: 1, slit: .8, tail: 3});
  smell(c, 300, 1030, 560, 1150, t, tin(t, 16.4, .3));
  rat(c, 860, 1360, 1.5, {t, walk: 0, dir: -1, eye: t > 16.69 ? 'happy' : 'glazed', sniff: 1, glow: .5});
  c.restore();
};
// ---- 17.18–18.94 "Some rats are even drawn to it." — the rat floats along the wisps, pulled by its nose, little hearts rising
S.tDrawn = (c, t) => {
  const u = seg(t, 17.6, 18.9), rx = lerp(1050, 640, u), ry = 1300 - 120*Math.sin(u*Math.PI);
  c.save(); cam(c, t, [[17.18, 680, 1060, .95, -.05], [18.04, 620, 1040, 1.02, .03, 'o'], [18.94, 560, 1040, 1.08, -.02]], {p: [[17.49, .08], [18.04, .14]]});
  homeBg(c, t, {gy: 1360, win: [-200, 900]});
  cat(c, 150, 1360, .9, {t, dir: 1, slit: .9, tail: 3});
  smell(c, 280, 1020, 1300, 1150, t, 1);
  rat(c, rx, ry, 1.25, {t, dir: -1, walk: .6, ph: t*7, eye: 'happy', sniff: 1, rot: .1*Math.sin(t*4), jump: 0});
  for (let i = 0; i < 4; i++){ const h0 = 17.5 + i*.35, hu = tin(t, h0, 1.2); if (hu <= 0 || hu >= 1) continue;
    c.save(); c.translate(rx - 160 + i*30, ry - 300 - hu*260); c.scale(.5*(1 - hu*.5), .5*(1 - hu*.5)); c.globalAlpha = 1 - hu; c.fillStyle = '#FF5A7A';
    c.beginPath(); c.moveTo(0, 50); c.bezierCurveTo(-110, -20, -60, -110, 0, -50); c.bezierCurveTo(60, -110, 110, -20, 0, 50); c.fill(); c.restore(); }
  c.restore();
};
// ---- 18.94–20.90 "And it still fears everything else." — a broom swings in on "fears" and the rat jumps; an owl's shadow
//      sweeps over on "everything else" and it jumps again
S.tElse = (c, t) => {
  const j1 = bump(t, 19.5, .45), j2 = bump(t, 20.0, .5);
  c.save(); cam(c, t, [[18.94, 540, 1060, 1.1, .04], [20.9, 540, 1040, 1.25, -.04]], {p: [[19.5, .12], [20.0, .12]], sh: [[19.5, 14], [20.0, 14]]});
  homeBg(c, t, {gy: 1380, win: [100, 1200]});
  // owl shadow passing
  const ow = seg(t, 19.8, 20.7); if (ow > 0 && ow < 1){ c.save(); c.globalAlpha = .3; c.fillStyle = '#2B2230'; c.translate(lerp(1500, -420, ow), 700 + Math.sin(ow*Math.PI)*160); c.scale(2.0, 2.0); c.rotate(-.1);
    const fl = Math.sin(t*12)*.45; for (const d of [-1, 1]){ c.beginPath(); c.moveTo(d*30, -20); c.quadraticCurveTo(d*140, -110 - fl*70, d*250, -40 + fl*50); c.lineTo(d*210, -10 + fl*40); c.lineTo(d*230, 20 + fl*30); c.lineTo(d*170, 30); c.quadraticCurveTo(d*100, 40, d*30, 40); c.fill(); }
    c.beginPath(); c.ellipse(0, 10, 58, 74, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-40, -50); c.lineTo(-34, -96); c.lineTo(-12, -60); c.lineTo(12, -60); c.lineTo(34, -96); c.lineTo(40, -50); c.fill(); c.restore(); }
  // broom
  const br = seg(t, 19.3, 19.55) - seg(t, 19.75, 20.0);
  c.save(); c.translate(1150, 300); c.rotate(lerp(-1.0, .35, br)); c.fillStyle = '#C98A4B'; c.fillRect(-14, 0, 28, 900);
  c.fillStyle = '#F2C14E'; c.beginPath(); c.moveTo(-90, 880); c.lineTo(90, 880); c.lineTo(150, 1160); c.lineTo(-150, 1160); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(150,100,30,.5)'; c.lineWidth = 5; for (let k = -4; k <= 4; k++){ c.beginPath(); c.moveTo(k*18, 900); c.lineTo(k*34, 1150); c.stroke(); } c.restore();
  rat(c, 500, 1380, 1.6, {t, walk: 0, eye: (j1 > .05 || j2 > .05) ? 'scared' : 'normal', jump: Math.max(j1, j2)*.8, spike: Math.max(j1, j2), rot: -.15*Math.max(j1, j2), headRot: -.35*j2});
  c.restore();
};
// ---- 20.90–22.11 "Just not cats." — calm again, the rat walks right up to a giant paw; the camera tilts up the cat to its eyes
S.tNotCats = (c, t) => {
  c.save(); cam(c, t, [[20.9, 520, 1260, 1.3, -.03], [21.46, 620, 1080, 1.0, 0, 'o'], [22.11, 720, 860, .9, .04]], {p: [[21.18, .08], [21.46, .14]]});
  homeBg(c, t, {gy: 1400, win: [-100, 900]});
  cat(c, 1000, 1400, 1.8, {t, slit: .9, look: [-.9, .8], tail: 3});
  rat(c, lerp(200, 470, seg(t, 20.9, 22.1)), 1400, 1.0, {t, ph: t*8, eye: 'happy', walk: 1});
  c.restore();
};
// ---- 22.11–23.54 "The cat eats the rat." — the cat's face, eyes to slits, mouth opens wide on "eats" and lunges into the lens;
//      black on "rat"
S.tEat = (c, t) => {
  const m = seg(t, 22.45, 22.75), lunge = seg(t, 22.66, 22.99);
  c.save(); cam(c, t, [[22.11, 540, 900, 1.0, -.04], [22.66, 540, 940, 1.15, .02, 'o'], [22.99, 540, 1080, 3.2, -.08, 'i']], {p: [[22.19, .1], [22.66, .14]], sh: [[22.66, 16]]});
  homeBg(c, t, {gy: 1800, win: [0]});
  catFace(c, 540, 900, 1.35, {t, slit: lerp(.6, 1, tin(t, 22.19, .2)), mouth: m, look: [0, .5], ears: 1, angry: 1});
  c.restore();
  speed(c, 540, 1000, .7*lunge);
  shade(c, seg(t, 22.92, 23.05), '8,6,10');
  if (t > 23.05) shade(c, 1, '8,6,10');
};
// ---- 23.54–24.89 "The parasite wins." — the dark cat walks off; inside its belly the parasite glows and a crown drops on "wins"
S.tWins = (c, t) => {
  c.save(); cam(c, t, [[23.54, 540, 1000, 1.0, .03], [24.19, 540, 1000, 1.08, 0, 'o'], [24.89, 560, 960, 1.22, -.03]], {p: [[23.65, .08], [24.19, .16]], sh: [[24.19, 10]]});
  c.fillStyle = '#0B0910'; c.fillRect(-500, -500, 2100, 2900);
  soft(c, 540, 1000, 900, 'rgba(60,40,90,.5)');
  cat(c, 560, 1500, 1.7, {t, silh: true, dir: -1, slit: .2, belly: .4 + .6*tin(t, 23.65, .3)});
  c.save(); c.globalCompositeOperation = 'lighter'; soft(c, 520, 1260, 360, P.glowG + '.5)'); c.restore();
  parasite(c, 520, 1270, .9*popIn(t, 23.6, .35), {t, evil: 1, crown: popIn(t, 24.19, .35)});
  sparks(c, 520, 1150, t, 24.19, 12, 260);
  c.restore();
};
// ---- 24.89–26.24 "So, is it in you?" — Mauricio, first time on screen, holds his cat; a scan line sweeps his head and leaves
//      a green spark in it on "you"
S.tYou = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[24.89, 540, 920, 1.0, -.03], [25.78, 540, 860, 1.16, .02, 'o'], [26.24, 540, 840, 1.22, -.02]], {p: [[24.89, .1], [25.78, .16]], sh: [[25.78, 8]]});
  roomBg(c, t);
  mau(c, 540, 640, 1.8, MP(mp, t), {prop: heldCat(t)});
  const sc = seg(t, 25.4, 25.78);
  if (sc > 0 && sc < 1){ c.save(); c.strokeStyle = 'rgba(111,216,255,.9)'; c.lineWidth = 10; c.shadowColor = 'rgba(111,216,255,1)'; c.shadowBlur = 30; const y = lerp(420, 840, sc); c.beginPath(); c.moveTo(320, y); c.lineTo(760, y); c.stroke(); c.restore(); }
  const g = tin(t, 25.78, .25); if (g > 0){ c.save(); c.globalCompositeOperation = 'lighter'; soft(c, 560, 590, 200*g, P.glowG + (.5*g) + ')'); c.restore(); parasite(c, 560, 590, .28*backOut(g), {t, evil: .7, face: true}); }
  ring(c, 560, 590, t, 25.78, 260, '92,242,106');
  c.restore();
};
// ---- 26.24–28.35 "About one in three humans carry it." — three people pop in one by one on "one", "in", "three";
//      the third lights up green, "1 in 3" lands big, and the light pulses on "carry it"
S.tThird = (c, t) => {
  c.save(); cam(c, t, [[26.24, 540, 1060, 1.12, .04], [26.85, 540, 1040, 1.0, 0, 'o'], [28.35, 540, 1020, 1.08, -.03]], {p: [[26.62, .06], [26.85, .12], [27.62, .1]]});
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#FFF4E2'], [1, '#F6D9AE']]); c.fillRect(-500, -500, 2100, 2900);
  const row = [[230, 26.62], [540, 26.74], [850, 26.85]];
  // a crowd behind (the rest of humanity), every third one lit
  const cr = tin(t, 26.24, .3);
  if (cr > 0) for (let i = 0; i < 12; i++){ const x = 60 + i*88, y = 1650; c.save(); c.globalAlpha = .55*cr; person(c, x, y + (1 - easeOut(tin(t, 26.24 + i*.03, .3)))*120, .45, {col: '#9AA6C2', glow: i % 3 === 2 ? tin(t, 27.19, .3)*(.8 + .2*Math.sin(t*6)) : 0}); c.restore(); }
  row.forEach(([x]) => { c.save(); c.globalAlpha = .22*tin(t, 26.24, .2); person(c, x, 1450, 1.1, {col: '#9AA6C2'}); c.restore(); });
  row.forEach(([x, t0], i) => { const u = popIn(t, t0, .3); if (u <= 0) return; person(c, x, 1450, 1.1*u, {col: i === 2 ? '#4F6FA8' : P.human, face: true, glow: i === 2 ? (tin(t, 26.85, .3)*(.75 + .25*Math.sin((t - 27.62)*12)*tin(t, 27.62, .1))) : 0}); });
  num(c, '1', 370, 620, 260, tin(t, 26.62, .25), {rot: -.08}); num(c, '/', 540, 630, 230, tin(t, 26.74, .25)); num(c, '3', 710, 620, 260, tin(t, 26.85, .25), {rot: .08});
  ring(c, 850, 1170, t, 27.62, 260, '92,242,106');
  c.restore();
};
// ---- 28.35–29.05 "How?" — Mauricio thinks, the camera rolls into his face
S.tHow = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[28.35, 540, 900, 1.15, .06], [29.05, 540, 860, 1.4, -.04, 'o']], {p: [[28.35, .14]]});
  roomBg(c, t, {wx: 300, px: 920});
  mau(c, 540, 860, 2.5, MP(mp, t));
  c.restore();
};
// ---- 29.05–31.17 "The cat poops out millions of new ones." — a litter box; the cat squats; a poop plops on "poops";
//      the camera dives into it on "millions" and a counter rolls up as green eggs burst out
function litterBox(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#4FB3BF'; c.beginPath(); c.moveTo(-300, -160); c.lineTo(300, -160); c.lineTo(260, 0); c.lineTo(-260, 0); c.closePath(); c.fill();
  c.fillStyle = '#3A949F'; c.fillRect(-300, -180, 600, 34);
  c.fillStyle = '#EFE3C8'; c.beginPath(); c.ellipse(0, -176, 290, 34, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(190,170,130,.6)'; const r = rng(3); for (let i = 0; i < 40; i++){ c.beginPath(); c.arc(-260 + r()*520, -186 + r()*22, 4, 0, TAU); c.fill(); }
  c.restore(); }
function poop(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#8A5A3B';
  for (const [w, yy] of [[70, 0], [54, -36], [36, -66]]){ c.beginPath(); c.ellipse(0, yy, w, 26, 0, 0, TAU); c.fill(); }
  c.beginPath(); c.moveTo(-12, -80); c.quadraticCurveTo(10, -110, 18, -88); c.lineTo(10, -78); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-20, -40, 16, 7, -.3, 0, TAU); c.fill(); c.restore(); }
S.tPoop = (c, t) => {
  const pl = popIn(t, 29.44, .3), dive = seg(t, 29.8, 30.2), burst = tin(t, 29.95, .5);
  c.save(); cam(c, t, [[29.05, 540, 1000, .95, -.03], [29.44, 540, 1060, 1.05, 0, 'o'], [30.2, 560, 1260, 2.6, .05, 'o'], [31.17, 560, 1250, 2.9, -.03]], {p: [[29.44, .14], [29.88, .1]], sh: [[29.44, 8]]});
  homeBg(c, t, {gy: 1450, win: [0, 1100]});
  litterBox(c, 540, 1450, 1.2, t);
  if (dive < 1){ const hop = easeIn(dive); c.save(); c.translate(900*hop, -500*hop); cat(c, 600, 1240, .85, {t, dir: -1, slit: .4, look: [.4, -.2], tail: 1}); c.restore(); }
  if (pl > 0) poop(c, 560, 1246, .9*pl);
  if (burst > 0) eggs(c, 560, 1230, 30 + 300*easeOut(burst), 60, t, {size: 6, seed: 5, swirl: 1});
  c.restore();
  if (dive > .5){ const n = Math.round(Math.pow(10, lerp(2, 6, ease(tin(t, 29.95, .7))))); num(c, n.toLocaleString('en-US'), 540, 560, 170, tin(t, 29.9, .2)); }
};
// ---- 31.17–33.13 "And they don't stay in the litter box." — Mauricio scoops the box; the green dots hop out on "don't stay"
//      and stream across the floor and out of the door
S.tBox = (c, t, lt, k, s, X, mp) => {
  const out = seg(t, 31.57, 33.0);
  c.save(); cam(c, t, [[31.17, 540, 1000, 1.0, .03], [31.87, 560, 1020, 1.03, 0, 'o'], [32.28, 600, 1060, 1.08, -.02, 'o'], [33.13, 640, 1060, 1.06, .02]], {p: [[31.57, .1], [32.28, .1], [32.51, .08]]});
  homeBg(c, t, {gy: 1450, win: [300]});
  // the door to the garden at the right
  c.fillStyle = '#FFFFFF'; c.fillRect(920, 640, 300, 810); c.fillStyle = lg(c, 0, 660, 0, 1450, [[0, P.sky], [.62, P.sky2], [.63, P.grass], [1, P.grassD]]); c.fillRect(942, 662, 256, 788);
  c.fillStyle = P.grassD; c.beginPath(); c.arc(1040, 1160, 70, Math.PI, TAU); c.fill();
  mau(c, 390, 860, 1.25, MP(mp, t));
  litterBox(c, 690, 1450, .8, t);
  const r = rng(21); c.save(); c.fillStyle = P.green; c.shadowColor = 'rgba(92,242,106,.9)'; c.shadowBlur = 10;
  for (let i = 0; i < 40; i++){ const d = clamp(out*1.6 - r()*.6), x0 = 590 + r()*200, x1 = 980 + r()*120, y1 = 1330 + r()*100;
    const x = lerp(x0, x1, d), y = lerp(1290, y1, d) - Math.sin(d*Math.PI)*(120 + r()*120) - (d > 0 && d < 1 ? Math.abs(Math.sin(t*9 + i))*16 : 0);
    if (d >= 1 && r() < .5) continue; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
  c.restore();
  c.restore();
};
// ---- 33.13–36.39 "They get into soil and water, and rain carries them to the sea," — one long move through a garden:
//      dots sink into the soil, a puddle, rain starts on "rain", and the camera rides the stream down to the sea
function garden(c, t, o = {}){
  c.fillStyle = lg(c, 0, -600, 0, 1200, [[0, o.rain ? '#9FB3C8' : P.sky], [1, o.rain ? '#D5DEE8' : P.sky2]]); c.fillRect(-1000, -1500, 6000, 3500);
  c.fillStyle = '#B8E0A8'; c.beginPath(); c.moveTo(-1000, 900); for (let x = -1000; x <= 5000; x += 100) c.lineTo(x, 860 - Math.sin(x*.002)*90 - x*.06); c.lineTo(5000, 2000); c.lineTo(-1000, 2000); c.fill();
  // ground surface sloping down to the right, soil below
  const gy = x => 1250 + Math.max(0, x - 1100)*.32;
  c.fillStyle = P.soil; c.beginPath(); c.moveTo(-1000, gy(-1000)); for (let x = -1000; x <= 5000; x += 50) c.lineTo(x, gy(x)); c.lineTo(5000, 4000); c.lineTo(-1000, 4000); c.fill();
  c.fillStyle = P.grass; c.beginPath(); c.moveTo(-1000, gy(-1000) - 10); for (let x = -1000; x <= 5000; x += 50) c.lineTo(x, gy(x) - 10); for (let x = 5000; x >= -1000; x -= 50) c.lineTo(x, gy(x) + 60); c.fill();
  c.fillStyle = P.soilD; const r = rng(17); for (let i = 0; i < 60; i++){ const x = -900 + r()*5600; c.beginPath(); c.ellipse(x, gy(x) + 140 + r()*500, 16 + r()*30, 9 + r()*14, r(), 0, TAU); c.fill(); }
  // the puddle
  c.fillStyle = '#7CC6EA'; c.beginPath(); c.ellipse(900, gy(900) + 30, 220, 46, 0, 0, TAU); c.fill();
  // the stream from the puddle down the slope to the sea
  c.strokeStyle = '#7CC6EA'; c.lineWidth = 80; c.lineCap = 'round'; c.beginPath(); c.moveTo(1000, gy(1000) + 30); for (let x = 1100; x <= 3000; x += 100) c.lineTo(x, gy(x) + 30 + Math.sin(x*.01)*20); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 8; c.setLineDash([60, 80]); c.lineDashOffset = -t*300; c.stroke(); c.setLineDash([]);
  // the sea
  const ys = gy(2700) + 30; c.fillStyle = lg(c, 0, ys, 0, ys + 900, [[0, P.sea], [1, P.seaD]]); c.fillRect(2000, ys, 3000, 3000);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(2000, ys, 3000, 10);
  c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 6; i++){ c.beginPath(); c.ellipse(2900 + i*260 + Math.sin(t*2 + i)*20, ys + 60 + (i % 2)*40, 70, 10, 0, 0, TAU); c.fill(); }
  // a bush and a fence for depth
  c.fillStyle = '#FFFFFF'; for (let x = -900; x < 700; x += 110){ c.fillRect(x, 1000, 26, 250); } c.fillRect(-900, 1060, 1600, 20); c.fillRect(-900, 1160, 1600, 20);
  c.fillStyle = P.grassD; for (const [x, s] of [[-200, 1], [420, .8]]){ c.beginPath(); c.arc(x, 1230, 120*s, Math.PI, TAU); c.arc(x + 110*s, 1230, 90*s, Math.PI, TAU); c.fill(); }
  return gy;
}
S.tSoil = (c, t) => {
  const rain = tin(t, 34.85, .3);
  c.save(); cam(c, t, [[33.13, 300, 1180, 1.25, -.02], [33.59, 300, 1330, 1.6, .03, 'o'], [34.3, 900, 1300, 1.5, -.02], [34.9, 1150, 1200, 1.0, 0, 'o'], [35.93, 2700, 1650, .95, .04, 'o'], [36.39, 2900, 1700, 1.0, 0]],
    {p: [[33.59, .12], [34.3, .1], [34.9, .08], [35.93, .1]]});
  const gy = garden(c, t, {rain: rain > .5});
  // dots sinking into the soil on "soil"
  const sk = seg(t, 33.4, 34.0); const r = rng(31); c.save(); c.fillStyle = P.green; c.shadowColor = 'rgba(92,242,106,.9)'; c.shadowBlur = 10;
  for (let i = 0; i < 18; i++){ const x = 120 + r()*380, dr = easeIn(tin(t, 33.13 + i*.012, .3)); c.beginPath(); c.arc(x, lerp(780 + r()*200, gy(x) - 20, dr) + sk*(90 + r()*160), 12, 0, TAU); c.fill(); }
  for (let i = 0; i < 14; i++){ const x = 760 + r()*280, w = tin(t, 34.2, .3); c.beginPath(); c.arc(x + Math.sin(t*2 + i)*10, gy(900) + 30 + (r() - .5)*30, 8*w, 0, TAU); c.fill(); }
  // and riding the stream to the sea
  const flow = tin(t, 34.9, 1.4); for (let i = 0; i < 16; i++){ const x = lerp(1000, 3200, clamp(flow - i*.03)) + i*10; if (flow - i*.03 <= 0) continue; c.beginPath(); c.arc(x, gy(Math.min(x, 2700)) + 30 + Math.sin(i)*16, 9, 0, TAU); c.fill(); }
  c.restore();
  if (rain > 0){ c.save(); c.globalAlpha = rain; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; const rr = rng(5);
    for (let i = 0; i < 140; i++){ const x = rr()*4400 - 600, y = ((rr()*2600 + t*1600) % 2600) - 300; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18, y + 70); c.stroke(); } c.restore();
    c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; for (let i = 0; i < 4; i++){ const u = ((t*1.5 + i*.25) % 1); c.globalAlpha = rain*(1 - u); c.beginPath(); c.ellipse(820 + i*60, gy(900) + 30, 30 + u*90, 6 + u*18, 0, 0, TAU); c.stroke(); } c.restore(); }
  c.restore();
};
// ---- 36.39–38.64 "where they've been killing California's sea otters." — an otter floats on its back among the green dots;
//      on "killing" its colour fades and it sinks a little; California pops up on "California's"; close on "otters"
function otter(c, x, y, s, t, o = {}){ c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*1.2)*.04);
  const sick = o.sick || 0, col = k => k;
  c.fillStyle = P.otter; c.beginPath(); c.ellipse(-210, 10, 70, 26, -.2, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(0, 0, 230, 82, 0, 0, TAU); c.fill();
  c.fillStyle = P.otterL; c.beginPath(); c.ellipse(20, -26, 170, 44, 0, 0, TAU); c.fill();
  c.fillStyle = P.otter; for (const fx of [-150, -110]){ c.beginPath(); c.ellipse(fx, -60, 30, 18, -.5, 0, TAU); c.fill(); }
  // head
  c.save(); c.translate(250, -40);
  c.fillStyle = P.otter; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill(); c.beginPath(); c.arc(-50, -70, 22, 0, TAU); c.arc(50, -74, 22, 0, TAU); c.fill();
  c.fillStyle = '#F1D3B0'; c.beginPath(); c.ellipse(0, 20, 76, 62, 0, 0, TAU); c.fill();
  c.fillStyle = P.ink; if (sick > .6){ c.strokeStyle = P.ink; c.lineWidth = 6; for (const ex of [-30, 30]){ c.beginPath(); c.moveTo(ex - 12, -12); c.lineTo(ex + 12, -12); c.stroke(); } }
  else for (const ex of [-30, 30]){ c.beginPath(); c.arc(ex, -12, 12, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + 4, -16, 4, 0, TAU); c.fill(); c.fillStyle = P.ink; }
  c.beginPath(); c.ellipse(0, 14, 18, 12, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(90,60,40,.6)'; c.lineWidth = 3; for (const fx of [-1, 1]) for (let k = 0; k < 2; k++){ c.beginPath(); c.moveTo(fx*20, 28 + k*8); c.lineTo(fx*70, 20 + k*16); c.stroke(); }
  c.restore();
  // paws holding a shell
  c.fillStyle = '#E88AC0'; c.beginPath(); c.arc(130, -70, 34, Math.PI, TAU); c.closePath(); c.fill();
  c.fillStyle = P.otter; for (const fx of [100, 160]){ c.beginPath(); c.ellipse(fx, -66, 24, 16, 0, 0, TAU); c.fill(); }
  c.restore(); }
function caShape(c, x, y, s){ const pts = [[0, 0], [.4, 0], [.4, .37], [.82, .77], [.84, .85], [.8, 1], [.53, .98], [.47, .9], [.38, .83], [.3, .8], [.28, .74], [.21, .63], [.15, .52], [.16, .47], [.09, .39], [.05, .3], [-.02, .2], [.02, .1]];
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); pts.forEach(([px, py], i) => { const X = (px - .4)*1000, Y = (py - .5)*1000; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.restore(); }
S.tOtter = (c, t) => {
  const sick = seg(t, 36.82, 37.3), ca = popIn(t, 37.26, .35);
  c.save(); cam(c, t, [[36.39, 540, 1000, 1.0, -.03], [36.82, 540, 1040, 1.1, 0, 'o'], [37.83, 560, 1060, 1.05, .02], [38.09, 720, 1080, 1.5, -.03, 'o'], [38.64, 740, 1080, 1.58, .02]], {p: [[36.82, .1], [37.26, .08], [38.09, .14]]});
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#8FD3F2'], [.3, P.sea], [1, P.seaD]]); c.fillRect(-500, -500, 2100, 2900);
  c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 12; i++){ c.beginPath(); c.ellipse((i*170 + t*40) % 1400 - 150, 600 + (i % 4)*300, 90, 10, 0, 0, TAU); c.fill(); }
  // kelp
  c.strokeStyle = '#3C8C5A'; c.lineWidth = 26; c.lineCap = 'round'; for (const kx of [120, 980]){ c.beginPath(); c.moveTo(kx, 1950); for (let y = 1950; y > 900; y -= 60) c.lineTo(kx + Math.sin(y*.01 + t)*30, y); c.stroke(); }
  c.save(); c.filter = `saturate(${1 - .8*sick}) brightness(${1 - .15*sick})`; otter(c, 520, 1140 + 40*sick, 1.25, t, {sick}); c.restore();
  eggs(c, 540, 1180, 420, 34, t, {size: 9, seed: 13, swirl: 1, flat: .5});
  if (ca > 0){ c.save(); caShape(c, 860, 470, .42*ca); c.fillStyle = '#FFD86B'; c.fill(); c.lineWidth = 10/(.42*ca); inkStroke(c, 8, '#FFFFFF'); c.restore();
    c.save(); c.translate(860 + (.24 - .4)*420*ca, 470 + (.6 - .5)*420*ca); c.fillStyle = P.red; c.beginPath(); c.arc(0, -26*ca, 18*ca, Math.PI, TAU); c.lineTo(0, 0); c.closePath(); c.fill(); c.restore(); }
  c.restore();
};
// ---- 38.64–40.23 "California even passed a law" — the state drops in big, a gavel swings and slams on "law"
function gavel(c, x, y, s, rot){ c.save(); c.translate(x, y); c.scale(s, s); c.rotate(rot);
  c.fillStyle = '#B5733E'; c.fillRect(-14, -20, 28, 360); c.fillStyle = '#8E5326'; c.beginPath(); c.roundRect(-120, -70, 240, 110, 26); c.fill();
  c.fillStyle = '#D9A066'; c.fillRect(-70, -70, 18, 110); c.fillRect(52, -70, 18, 110); c.restore(); }
S.tLaw = (c, t) => {
  const sw = seg(t, 39.47, 39.82);
  c.save(); cam(c, t, [[38.64, 540, 900, 1.0, .03], [39.47, 540, 920, 1.05, -.02, 'o'], [40.23, 560, 980, 1.18, .03]], {p: [[38.64, .1], [39.82, .18]], sh: [[39.82, 18]]});
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#FFF4E2'], [1, '#F5D3A4']]); c.fillRect(-500, -500, 2100, 2900);
  const cu = popIn(t, 38.64, .35); caShape(c, 520, 860, 1.05*cu); c.fillStyle = '#FFD86B'; c.fill(); inkStroke(c, 12, P.ink, .8);
  c.fillStyle = '#C98A4B'; c.beginPath(); c.roundRect(560, 1420, 360, 90, 20); c.fill();
  gavel(c, 840, 1250, 1.2, lerp(-1.3, .3, sw));
  ring(c, 760, 1420, t, 39.82, 260, '255,201,60');
  sparks(c, 760, 1420, t, 39.82, 10, 240);
  c.restore();
};
// ---- 40.23–41.89 "to put warnings on cat litter." — a bag of cat litter; a warning stamp slams onto it on "warnings"
S.tBag = (c, t) => {
  const st = popIn(t, 40.46, .25);
  c.save(); cam(c, t, [[40.23, 540, 960, 1.05, -.04], [40.46, 540, 960, 1.0, 0, 'o'], [41.89, 540, 940, 1.15, .03]], {p: [[40.46, .16], [41.1, .08]], sh: [[40.46, 14]]});
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#E9F6FB'], [1, '#BFE3F2']]); c.fillRect(-500, -500, 2100, 2900);
  c.save(); c.translate(540, 1000); c.rotate(Math.sin(t*2)*.02 + .04*bump(t, 41.1, .3));
  c.fillStyle = '#4FB3BF'; c.beginPath(); c.moveTo(-300, -460); c.lineTo(300, -460); c.lineTo(340, 480); c.lineTo(-340, 480); c.closePath(); c.fill(); inkStroke(c, 10, '#2C7680');
  c.fillStyle = '#3A949F'; c.fillRect(-300, -500, 600, 60);
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -150, 170, 0, TAU); c.fill();
  c.fillStyle = P.cat; for (const ex of [-1, 1]){ c.beginPath(); c.moveTo(ex*30, -200); c.lineTo(ex*90, -290); c.lineTo(ex*100, -160); c.closePath(); c.fill(); } c.beginPath(); c.ellipse(0, -140, 100, 84, 0, 0, TAU); c.fill();
  for (const ex of [-36, 36]){ c.fillStyle = P.eye; c.beginPath(); c.ellipse(ex, -150, 22, 18, 0, 0, TAU); c.fill(); c.fillStyle = P.ink; c.beginPath(); c.ellipse(ex, -150, 6, 16, 0, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++){ c.beginPath(); c.roundRect(-220, 120 + i*80, 440 - i*90, 34, 17); c.fill(); }
  c.restore();
  if (st > 0){ c.save(); c.translate(560, 1180); c.rotate(-.12); c.scale(st*1.25, st*1.25); icon(c, 'warning', 0, 0, 2.2, t); c.restore(); }
  c.restore();
  flash(c, t, 40.46, .3, .15);
};
// ---- 41.89–43.47 "Most never feel a thing." — a calm street of people walking; tiny green sparks in some heads; all smiling
S.tFeel = (c, t) => {
  c.save(); cam(c, t, [[41.89, 540, 1100, 1.0, .03], [42.34, 540, 1120, 1.05, 0, 'o'], [43.47, 600, 1080, 1.35, -.03]], {p: [[42.34, .1], [42.82, .06]]});
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#FFE7C7'], [1, '#F4C78F']]); c.fillRect(-500, -500, 2100, 2900);
  c.fillStyle = '#F7D9B1'; c.fillRect(-500, 1500, 2100, 1000);
  const cols = ['#5B6B8E', '#E27D4E', '#4FB3BF', '#8E6BBE', '#5AAE4D'];
  for (let i = 0; i < 5; i++){ const x = 140 + i*200 + Math.sin(t*1.5 + i)*14, u = popIn(t, 41.89 + i*.06, .3);
    if (u > 0) person(c, x, 1420 - Math.abs(Math.sin(t*5 + i*1.3))*14, .95*u, {col: cols[i], face: true, glow: (i === 1 || i === 3) ? .55 + .2*Math.sin(t*5 + i) : 0}); }
  c.restore();
};
// ---- 43.47–45.97 "Scientists are still finding out what it does to us." — a scientist looks through a magnifier at a human
//      brain with green sparks; a question mark grows on "still finding out"; the camera pulls back to all of us on "us"
S.tScience = (c, t) => {
  c.save(); cam(c, t, [[43.47, 540, 960, 1.0, -.03], [44.07, 560, 900, 1.15, 0, 'o'], [45.13, 560, 900, 1.2, .02], [45.97, 540, 980, .95, -.02, 'o']], {p: [[43.47, .1], [44.07, .1], [45.52, .12]]});
  xrayBg(c, t, {seed: 21});
  brain(c, 540, 820, 1.9);
  eggs(c, 540, 800, 210, 14, t, {size: 12, seed: 3, flat: .6});
  // scientist, bottom left
  c.save(); c.translate(250, 1720); c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-160, -360, 320, 400, [120, 120, 20, 20]); c.fill();
  c.fillStyle = '#F2C9A0'; c.beginPath(); c.arc(0, -450, 100, 0, TAU); c.fill(); c.fillStyle = '#3B3030'; c.beginPath(); c.arc(0, -480, 100, Math.PI*1.05, TAU*.99); c.fill();
  c.fillStyle = '#2B2230'; c.fillRect(-70, -470, 140, 34); c.fillStyle = '#9BE7FF'; c.beginPath(); c.arc(-36, -453, 26, 0, TAU); c.arc(36, -453, 26, 0, TAU); c.fill(); c.restore();
  // magnifier sweeping over the brain
  const mx = 540 + Math.sin(t*1.6)*160, my = 830 + Math.cos(t*1.3)*80;
  c.save(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 22; c.beginPath(); c.arc(mx, my, 150, 0, TAU); c.stroke(); c.strokeStyle = '#C98A4B'; c.lineWidth = 40; c.lineCap = 'round';
  c.beginPath(); c.moveTo(mx - 110, my + 110); c.lineTo(mx - 300, my + 330); c.stroke(); c.fillStyle = 'rgba(160,230,255,.18)'; c.beginPath(); c.arc(mx, my, 140, 0, TAU); c.fill(); c.restore();
  const q = popIn(t, 44.07, .35); if (q > 0){ c.save(); c.translate(800, 470); c.rotate(.12 + Math.sin(t*3)*.05); c.scale(q*1.2, q*1.2); icon(c, 'question', 0, 0, 1.6, t); c.restore(); }
  const us = tin(t, 45.3, .4); if (us > 0) for (let i = 0; i < 7; i++){ c.save(); c.globalAlpha = us; person(c, 380 + i*120, 1880, .5, {col: '#9AA6C2', glow: i % 3 === 1 ? .8 : 0}); c.restore(); }
  c.restore();
};
// ---- 45.97–49.15 "So if a parasite were steering you… would you even notice?" — Mauricio to camera; a little X-ray bubble on his
//      head shows the parasite at a steering wheel on "steering you"; he looks around, nervous, on "would you even notice"
S.tAsk = (c, t, lt, k, s, X, mp) => {
  c.save(); cam(c, t, [[45.97, 540, 900, 1.0, .02], [46.99, 540, 860, 1.12, -.02, 'o'], [48.03, 540, 840, 1.2, .03], [49.15, 540, 820, 1.35, -.02]], {p: [[46.32, .1], [46.99, .1], [48.5, .1]]});
  roomBg(c, t, {wx: 820, px: 120});
  mau(c, 540, 860, 2.5, MP(mp, t));
  const b = popIn(t, 46.86, .3);
  if (b > 0){ c.save(); c.translate(560, 520); c.scale(b, b); c.beginPath(); c.arc(0, 0, 160, 0, TAU); c.save(); c.clip(); xrayBg(c, t, {cx: 0, cy: 0, cells: false}); brain(c, 0, 10, .9);
    parasite(c, 0, -10, .55, {t, wheel: 1, wheelRot: Math.sin(t*5)*1.3, evil: 1}); c.restore(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 12; c.stroke(); c.restore(); }
  c.restore();
};
// ---- 49.15–49.55 back to frame 0 (loop)
S.tLoop = (c, t) => { S.tWalk(c, Math.min(0, t - 49.55)); };

// ===================================================================== THUMBNAIL (node tools/thumb.js ../toxoplasma-rat/video.js ../toxoplasma-rat/thumbnail.png tThumb)
S.tThumb = (c) => {
  const t = 1.2;
  homeBg(c, t, {gy: 1400, win: [-100]});
  catFace(c, 640, 640, 1.05, {t, slit: .95, look: [-.8, .5], ears: 1});
  rat(c, 300, 1400, 1.75, {t, walk: 0, eye: 'glazed', glow: .8});
  c.save(); c.globalCompositeOperation = 'lighter'; soft(c, 505, 1150, 190, P.glowG + '.4)'); c.restore();
  parasite(c, 500, 1120, .36, {t, evil: 1, lookX: 1, lookY: -1});
  num(c, 'ZOMBIE', 540, 1590, 200, 1, {rot: -.04}); num(c, 'RAT', 540, 1770, 190, 1, {rot: -.04});
};

Object.assign(ANI.scenes, S);
window.TOXOART = {rat, cat, catFace, parasite, humanHead, person, brain};
})();
