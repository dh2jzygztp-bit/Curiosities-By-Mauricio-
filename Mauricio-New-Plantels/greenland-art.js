'use strict';
// =====================================================================
//  GREENLAND SHARK ART: the shark, the under-ice world and the scenes of the greenland-shark short.
//  Look of the inside of a Historias Bestiales Short (see REFERENCIA_HB.md):
//   - realistic animals: soft shading, no cartoon outline, no smile
//   - a warm golden key light from the top-right corner over cold water, depth of field (blurred far layers,
//     out-of-focus specks in front)
//   - few scenes, each one evolving inside (camera travels, things appear and transform), numbers are the only
//     text drawn in the picture (the captions carry the words)
//  Scenes read the absolute time `t` of the voice, so their beats land on the words.
//  The thumbnail (gThumb) keeps the comic look with thick outlines (TOON = true).
//  Mauricio is drawn into the scenes with mauIn() (cool tint + rim light).
// =====================================================================
(function(){
const {W, H, TAU, rng} = FX;
const {lg, F: F0, T: T0, texPat, rays, dust, bokeh, fog, vig, grain, arrow, cross, OUTL} = ANI.H;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => { u = clamp(u); return u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2; };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const backOut = u => { const s = 1.70158; u = clamp(u) - 1; return 1 + (s + 1)*u*u*u + s*u*u; };
const lerp = (a, b, u) => a + (b - a)*u;
const seg = (t, a, b) => ease((t - a)/(b - a));          // eased 0..1 between two moments of the voice
const tin = (t, a, d = .32) => clamp((t - a)/d);         // linear 0..1 from a moment, over d seconds
const ICE = '190,235,255', WARM = '255,206,140', GOLDC = '#FFC72C';
const S = {};
const MP = (mp, t) => mp || {t, expr:'talk', pose:'idle', talk:0, blink:0};

// ------------------------------------------------------------ soft fill (no comic outline) unless TOON
let TOON = false;
const F = c => { if (TOON) return F0(c);
  const ga = c.globalAlpha; c.fill(); c.save(); c.fillStyle = texPat(c); c.globalAlpha = ga*.24; c.fill(); c.globalAlpha = ga;
  c.lineJoin = 'round'; c.strokeStyle = 'rgba(6,14,18,.26)'; c.lineWidth = 2; c.stroke(); c.restore(); };
const T = (c, w, ol) => TOON ? T0(c, w, ol) : F(c);

// ------------------------------------------------------------ camera, layers, light
const camera = (c, cx, cy, z) => { c.translate(W/2, H/2); c.scale(z, z); c.translate(-cx, -cy); };
let LC = null;
function layer(c, draw, o = {}){ // draw off-screen with the same transform, then composite blurred (depth of field)
  if (!LC){ LC = document.createElement('canvas'); LC.width = W; LC.height = H; }
  const g = LC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, W, H); g.setTransform(c.getTransform());
  draw(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (o.blur) c.filter = `blur(${o.blur}px)`; c.globalAlpha *= o.alpha ?? 1; c.drawImage(LC, 0, 0); c.restore();
}
function warm(c, t, a = 1){ // golden key light from the top-right corner
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(W*.95, -120, 30, W*.95, -120, 1700); g.addColorStop(0, `rgba(${WARM},${.38*a})`); g.addColorStop(.3, `rgba(${WARM},${.11*a})`); g.addColorStop(1, `rgba(${WARM},0)`);
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600); c.restore();
  rays(c, t, W*.95, -120, 7, 2400, {a0: 1.78, da: .11, alpha: .08*a, w: 90, col: WARM});
}
function fgBokeh(c, t, seed = 91){ // big out-of-focus specks in front of everything
  const r = rng(seed); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++){ const x = r()*W, y = r()*H, R = 70 + r()*90, sp = 8 + r()*14, yy = ((y - t*sp) % H + H) % H, xx = x + Math.sin(t*.3 + i)*30;
    const g = c.createRadialGradient(xx, yy, R*.5, xx, yy, R); g.addColorStop(0, 'rgba(210,240,255,.05)'); g.addColorStop(.85, 'rgba(210,240,255,.05)'); g.addColorStop(1, 'rgba(210,240,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(xx, yy, R, 0, TAU); c.fill(); }
  c.restore();
}

// ------------------------------------------------------------ numbers drawn in the picture (HB: gold/white, thin dark edge, soft shadow)
function num(c, txt, x, y, size, col = 'gold', u = 1, o = {}){
  const a = clamp(u*2.2)*(o.a ?? 1); if (u <= 0 || a <= 0) return;
  const sc = .55 + .45*backOut(u);
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot);
  const font = sz => `900 ${sz}px "Inter Display", Inter, sans-serif`;
  c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle';
  const sx = .88, mw = o.maxW || 980, w = c.measureText(txt).width*sx; if (w > mw){ size *= mw/w; c.font = font(size); }
  c.scale(sx, 1); c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,8,14,.6)'; c.shadowBlur = size*.22; c.shadowOffsetY = size*.05;
  c.strokeStyle = 'rgba(10,8,6,.92)'; c.lineWidth = size*.075; c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(0,0,0,0)';
  const pal = col === 'gold' ? [[0, '#FFF1B8'], [.45, '#FFCB45'], [1, '#E3901A']] : col === 'blue' ? [[0, '#E6F8FF'], [1, '#7FCDEF']] : [[0, '#FFFFFF'], [1, '#D3E4EC']];
  c.fillStyle = lg(c, 0, -size*.42, 0, size*.42, pal); c.fillText(txt, 0, 0);
  c.restore();
}

// ------------------------------------------------------------ Mauricio inside the scene (cool light)
let MC = null;
function mauIn(c, x, y, sc, mp, o = {}){
  if (!MC){ MC = document.createElement('canvas'); MC.width = 1300; MC.height = 1500; }
  const g = MC.getContext('2d'); g.clearRect(0, 0, 1300, 1500); g.save();
  MAU.mauBust(g, 650, 600, sc, {...mp, headY:0, prop:o.prop});
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(0, 0, 1300, 1500); gr.addColorStop(0, 'rgba(255,220,170,.12)'); gr.addColorStop(.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(2,20,34,.42)');
  g.fillStyle = gr; g.fillRect(0, 0, 1300, 1500); g.fillStyle = 'rgba(30,90,130,.06)'; g.fillRect(0, 0, 1300, 1500);
  g.restore();
  c.save(); c.shadowColor = `rgba(${WARM},.8)`; c.shadowOffsetX = 5; c.shadowOffsetY = -4; c.shadowBlur = 0;
  c.drawImage(MC, x - 650, y - 600); c.restore();
}

// ------------------------------------------------------------ big outlined text (thumbnail only)
function bigText(c, txt, x, y, size, col = GOLDC, p = 1, maxW = 960){
  if (p <= 0) return;
  c.save(); c.translate(x, y); c.scale(p, p); c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const sx = .8; let w = c.measureText(txt).width*sx; if (w > maxW){ size *= maxW/w; c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; }
  c.scale(sx, 1); c.lineJoin = 'round'; c.miterLimit = 2;
  c.strokeStyle = '#000'; c.lineWidth = size*.18; c.strokeText(txt, 0, size*.05); c.fillStyle = '#000'; c.fillText(txt, 0, size*.07);
  c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0);
  c.restore();
}

// ------------------------------------------------------------ the Greenland shark (side view, facing right)
//  o: x y s t flip rot rate ph xray glow(0..1 eye) smirk open(0..1 jaw) eyeX(0..1 cloud) alpha parasite
//  eye at local (372, -30), snout tip +508, tail tip about -667
function gShark(c, o = {}){
  const t = o.t || 0, s = o.s || 1, sw = Math.sin(t*(o.rate || 1.3) + (o.ph || 0)), X = !!o.xray, toon = TOON;
  const soft = col => { const ga = c.globalAlpha; c.fillStyle = col; c.fill(); c.save(); c.fillStyle = texPat(c); c.globalAlpha = ga*.2; c.fill(); c.globalAlpha = ga; c.strokeStyle = 'rgba(8,12,14,.3)'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.restore(); };
  const fill = col => { if (X){ c.fillStyle = 'rgba(120,220,255,.12)'; c.fill(); c.save(); c.shadowColor = 'rgba(120,220,255,.9)'; c.shadowBlur = 18; c.strokeStyle = 'rgba(160,235,255,.95)'; c.lineWidth = 5; c.stroke(); c.restore(); } else if (toon){ c.fillStyle = col; F0(c); } else soft(col); };
  c.save(); c.translate(o.x || 0, o.y || 0); c.scale((o.flip ? -1 : 1)*s, s); if (o.rot) c.rotate(o.rot);
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  const dark = '#3E3D3A';
  // far pectoral fin
  c.save(); c.translate(190, 80); c.rotate(.25 + sw*.06); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-30, 60, -110, 120); c.quadraticCurveTo(-60, 70, -50, 10); c.closePath(); fill('#34332F'); c.restore();
  // tail (heterocercal: long upper lobe), swings with the swim cycle
  c.save(); c.translate(-455, 0); c.rotate(sw*.16);
  c.beginPath(); c.moveTo(18, -44); c.quadraticCurveTo(-80, -90, -175, -186); c.quadraticCurveTo(-200, -205, -212, -190); c.quadraticCurveTo(-190, -110, -150, -20);
  c.quadraticCurveTo(-170, 40, -205, 110); c.quadraticCurveTo(-150, 96, -90, 58); c.quadraticCurveTo(-40, 40, 18, 40); c.closePath();
  fill(X ? 0 : lg(c, 0, -190, 0, 110, [[0, '#4C4A45'], [1, '#2E2D2A']])); c.restore();
  // second dorsal + pelvic fins (behind body edge)
  c.beginPath(); c.moveTo(-250, -96); c.quadraticCurveTo(-300, -170, -352, -170); c.quadraticCurveTo(-345, -120, -362, -78); c.closePath(); fill(dark);
  c.beginPath(); c.moveTo(-190, 104); c.quadraticCurveTo(-250, 170, -300, 168); c.quadraticCurveTo(-285, 120, -290, 86); c.closePath(); fill(dark);
  // body
  const body = () => { c.beginPath(); c.moveTo(508, 14);
    c.bezierCurveTo(505, -60, 430, -112, 300, -128); c.bezierCurveTo(140, -148, -60, -146, -250, -108); c.bezierCurveTo(-360, -86, -430, -56, -470, -40);
    c.lineTo(-470, 36); c.bezierCurveTo(-420, 56, -330, 96, -200, 112); c.bezierCurveTo(-20, 132, 200, 128, 330, 104); c.bezierCurveTo(440, 86, 500, 64, 508, 14); c.closePath(); };
  body(); fill(X ? 0 : toon ? lg(c, 0, -150, 0, 130, [[0, '#47463F'], [.45, '#6A665C'], [1, '#948B7B']]) : lg(c, 0, -150, 0, 130, [[0, '#3D3C37'], [.45, '#66625A'], [1, '#9A917F']]));
  if (!X){
    c.save(); body(); c.clip();
    c.fillStyle = lg(c, 0, 40, 0, 130, [[0, 'rgba(255,245,225,0)'], [1, 'rgba(255,245,225,.22)']]); c.fillRect(-500, 40, 1020, 100);       // pale belly
    const r = rng(17); c.fillStyle = 'rgba(25,22,18,.22)'; for (let i = 0; i < 46; i++){ const x = -440 + r()*900, y = -120 + r()*170; c.beginPath(); c.ellipse(x, y, 6 + r()*9, 4 + r()*6, r()*3, 0, TAU); c.fill(); }
    c.fillStyle = lg(c, 0, -150, 0, -70, [[0, `rgba(${ICE},${toon ? .38 : .18})`], [1, `rgba(${ICE},0)`]]); c.fillRect(-500, -160, 1020, 100);  // cold light on the back
    if (!toon){ // volume: darker back, warm rim from the upper right, soft sheen on the head, lateral line
      c.fillStyle = lg(c, 0, -150, 0, -20, [[0, 'rgba(8,10,12,.3)'], [1, 'rgba(8,10,12,0)']]); c.fillRect(-500, -160, 1020, 150);
      const rim = c.createRadialGradient(430, -250, 40, 430, -250, 430); rim.addColorStop(0, `rgba(${WARM},.42)`); rim.addColorStop(1, `rgba(${WARM},0)`);
      c.lineWidth = 22; c.strokeStyle = rim; body(); c.stroke();
      const hg = c.createRadialGradient(330, -70, 10, 330, -70, 200); hg.addColorStop(0, 'rgba(255,240,220,.16)'); hg.addColorStop(1, 'rgba(255,240,220,0)'); c.fillStyle = hg; c.fillRect(100, -280, 460, 420);
      c.strokeStyle = 'rgba(20,18,14,.2)'; c.lineWidth = 3; c.beginPath(); c.moveTo(220, -10); c.bezierCurveTo(60, -24, -200, -20, -460, -4); c.stroke();
    }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(80, 140, 560, 70, 0, 0, TAU); c.fill();
    c.restore();
  } else { // cartilage "spine" and skull: no bones
    c.save(); c.setLineDash([14, 12]); c.strokeStyle = 'rgba(160,235,255,.55)'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(380, -40); c.bezierCurveTo(150, -60, -150, -50, -450, -20); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(160,235,255,.45)'; c.lineWidth = 5; c.beginPath(); c.ellipse(400, -10, 80, 55, 0, 0, TAU); c.stroke(); c.restore();
  }
  // first dorsal fin (small, set back)
  c.beginPath(); c.moveTo(70, -140); c.quadraticCurveTo(0, -222, -70, -226); c.quadraticCurveTo(-60, -170, -90, -134); c.closePath(); fill(toon || X ? '#43413C' : lg(c, 0, -226, 0, -134, [[0, '#57534B'], [1, '#3A3934']]));
  // gill slits
  if (!X){ c.strokeStyle = 'rgba(20,16,12,.5)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 5; i++){ const gx = 228 + i*17; c.beginPath(); c.moveTo(gx, -46); c.quadraticCurveTo(gx - 8, -4, gx, 38); c.stroke(); } }
  // near pectoral fin
  c.save(); c.translate(250, 82); c.rotate(.18 + sw*.08); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-34, 70, -130, 150); c.quadraticCurveTo(-70, 92, -60, 6); c.closePath(); fill('#504D46'); c.restore();
  // mouth + nostril: the comic version smiles, the real one is a short downturned line under the snout
  const jaw = o.open || 0;
  c.strokeStyle = X ? 'rgba(160,235,255,.8)' : 'rgba(18,14,10,.8)'; c.lineCap = 'round';
  if (toon){ c.lineWidth = 5; c.beginPath(); c.moveTo(470, 54); c.quadraticCurveTo(420, 76 + jaw*30, 352, 66 + (o.smirk ? -18 : 0)); c.stroke();
    if (jaw > .05){ c.fillStyle = '#2A1214'; c.beginPath(); c.moveTo(468, 56); c.quadraticCurveTo(420, 78 + jaw*40, 356, 68); c.quadraticCurveTo(420, 66, 468, 56); c.fill(); } }
  else { c.lineWidth = 4.5; c.beginPath(); c.moveTo(468, 52); c.quadraticCurveTo(434, 64 + jaw*30, 380, 84); c.stroke();
    if (!X){ c.strokeStyle = 'rgba(255,240,220,.12)'; c.lineWidth = 3; c.beginPath(); c.moveTo(462, 60); c.quadraticCurveTo(430, 72, 386, 92); c.stroke(); } }
  if (!X){ c.fillStyle = 'rgba(18,14,10,.8)'; c.beginPath(); c.ellipse(478, 6, 8, 4, .3, 0, TAU); c.fill(); }
  // eye: small, pale, cloudy ("almost blind"); the thumbnail can enlarge it and add a heavy lid (bored old-timer)
  const ex = 372, ey = -30, cl = o.eyeX ?? .7, eb = toon ? (o.eyeBig || 1) : 1;
  c.save(); c.translate(ex, ey); c.scale(eb, eb); c.translate(-ex, -ey);
  c.fillStyle = X ? 'rgba(160,235,255,.6)' : '#1C1A17'; c.beginPath(); c.ellipse(ex, ey, 24, 18, 0, 0, TAU); c.fill();
  const eg = c.createRadialGradient(ex - 3, ey - 3, 1, ex, ey, 15); eg.addColorStop(0, `rgba(235,245,245,${.35 + cl*.6})`); eg.addColorStop(1, `rgba(120,150,155,${.3 + cl*.5})`);
  c.fillStyle = eg; c.beginPath(); c.ellipse(ex, ey, 15, 12, 0, 0, TAU); c.fill();
  c.fillStyle = `rgba(10,10,10,${.75 - cl*.5})`; c.beginPath(); c.ellipse(ex + 2, ey, 5, 8, 0, 0, TAU); c.fill();
  if (!X && !toon){ c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(ex + 6, ey - 5, 3, 0, TAU); c.fill(); }
  if (toon && o.lid && !X){ const ly = ey - 19 + 34*o.lid;
    c.save(); c.beginPath(); c.ellipse(ex, ey, 25, 19, 0, 0, TAU); c.clip(); c.fillStyle = '#5F5B52'; c.fillRect(ex - 30, ey - 26, 60, ly - (ey - 26)); c.restore();
    c.strokeStyle = '#120E0A'; c.lineCap = 'round'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(ex - 25, ly + 1); c.quadraticCurveTo(ex, ly + 5, ex + 25, ly + 1); c.stroke();
    c.lineWidth = 3.5; c.beginPath(); c.ellipse(ex, ey, 25, 19, 0, 0, TAU); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(ex - 30, ey - 29); c.quadraticCurveTo(ex - 2, ey - 44, ex + 30, ey - 33); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(ex + 34, ey - 6); c.lineTo(ex + 44, ey - 8); c.moveTo(ex + 33, ey + 4); c.lineTo(ex + 43, ey + 6); c.stroke(); }
  c.restore();
  // the copepod that hangs from the eye of many Greenland sharks (part of why they see so little)
  if (o.parasite && !X){ const sway = Math.sin(t*2.2)*7; c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(214,200,150,.7)'; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(ex + 6, ey + 12); c.quadraticCurveTo(ex + 3 + sway*.4, ey + 34, ex - 2 + sway, ey + 52); c.stroke();
    c.fillStyle = 'rgba(222,208,160,.72)'; for (const d of [-4, 4]){ c.beginPath(); c.ellipse(ex - 2 + sway + d, ey + 63, 3.5, 11, d*.05, 0, TAU); c.fill(); }
    c.restore(); }
  if (o.glow){ c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(ex, ey, 0, ex, ey, 90); gg.addColorStop(0, `rgba(255,210,120,${.55*o.glow})`); gg.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = gg; c.fillRect(ex - 90, ey - 90, 180, 180); c.restore(); }
  c.restore();
}

// ------------------------------------------------------------ the world under the ice
function iceCeiling(c, t, k, y0 = 240, seed = 4){
  const r = rng(seed), off = -k*50;
  c.save(); c.translate(off, 0);
  c.fillStyle = lg(c, 0, 0, 0, y0 + 60, [[0, '#F1FBFD'], [.6, '#B6E0EA'], [1, '#6FAFC3']]);
  c.beginPath(); c.moveTo(-200, -300); c.lineTo(W + 260, -300);
  let x = W + 260; const pts = []; while (x > -220){ pts.push([x, y0 + (r() - .5)*90 + (r() < .2 ? 70 : 0)]); x -= 60 + r()*80; }
  pts.forEach(([px, py]) => c.lineTo(px, py)); c.lineTo(-200, y0); c.closePath(); T(c, 3, 'rgba(30,80,100,.5)');
  // hanging ice chunks
  for (let i = 0; i < 5; i++){ const hx = 80 + i*240 + r()*80, hw = 70 + r()*80, hh = 60 + r()*90; c.fillStyle = lg(c, 0, y0 - 20, 0, y0 + hh, [[0, '#A7D7E3'], [1, '#5E9DB2']]);
    c.beginPath(); c.moveTo(hx - hw/2, y0 - 10); c.lineTo(hx + hw/2, y0 - 10); c.lineTo(hx + hw*.15, y0 + hh); c.lineTo(hx - hw*.2, y0 + hh*.7); c.closePath(); T(c, 3, 'rgba(30,80,100,.45)'); }
  // cracks letting light in
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; for (let i = 0; i < 4; i++){ const cx = 140 + i*260 + r()*60; c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx + 20, 60); c.lineTo(cx - 10, 120); c.lineTo(cx + 15, y0 - 20); c.stroke(); }
  c.restore();
}
function seabed(c, t, k, y = 1640){
  [[y, '#0A2632', .3], [y + 90, '#061A23', .7]].forEach(([yy, col, p], i) => { const r = rng(60 + i); c.fillStyle = col; c.beginPath(); c.moveTo(-200, H + 50);
    for (let x = -200; x <= W + 220; x += 120) c.lineTo(x - k*80*p, yy - r()*70 - (i ? 0 : 40)); c.lineTo(W + 220, H + 50); c.closePath(); c.fill(); });
  fog(c, y, .22, '110,180,200');
}
function arctic(c, t, k, o = {}){
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#2C6E86'], [.3, '#164A60'], [.7, '#082A3A'], [1, '#030E16']]); c.fillRect(-300, -300, W + 600, H + 600);
  const gl = c.createRadialGradient(540 - k*40, 200, 20, 540 - k*40, 200, 1000); gl.addColorStop(0, `rgba(${ICE},.28)`); gl.addColorStop(1, `rgba(${ICE},0)`); c.fillStyle = gl; c.fillRect(0, 0, W, H);
  // far silhouettes of ice ridges, out of focus (depth)
  c.save(); c.filter = 'blur(7px)'; c.fillStyle = 'rgba(14,58,78,.6)'; const r = rng(o.seed || 9);
  for (let i = 0; i < 4; i++){ const x = i*320 - 60 - k*30, w = 260 + r()*120; c.beginPath(); c.moveTo(x, 260); c.lineTo(x + w, 260); c.lineTo(x + w*.6, 520 + r()*200); c.lineTo(x + w*.3, 430 + r()*100); c.closePath(); c.fill(); }
  c.restore();
  rays(c, t, 520 - k*60, -60, 8, 2100, {a0: 1.32, da: .07, alpha: .1, w: 60, col: ICE});
  warm(c, t, o.warm ?? 1);
  fog(c, 880, .1, '140,200,220'); fog(c, 1320, .12, '90,160,190');
  if (o.ice !== false) iceCeiling(c, t, k, o.iceY ?? 240, o.seed || 4);
  if (o.floor !== false) seabed(c, t, k, o.floorY ?? 1660);
  bokeh(c, t, 10, '170,225,255', 41);
}
const closeAlpha = z => 1 - clamp((z - 1.25)/1.1);   // ice ceiling and seabed fade out in close-ups
function arcticCam(c, t, k, z, iceY = 220, floorY = 1690){ // background for scenes with their own camera: mild parallax zoom
  const bz = Math.max(1, 1 + (z - 1)*.12), ca = closeAlpha(z);
  c.save(); camera(c, 540, 960, bz); arctic(c, t, k, {ice: false, floor: false});
  if (ca > 0){ c.globalAlpha = ca; iceCeiling(c, t, k, iceY, 4); seabed(c, t, k, floorY); }
  c.restore();
}
function surface(c, t, k, horizon = 860, deep = H){
  c.fillStyle = lg(c, 0, 0, 0, horizon, [[0, '#9CC3D2'], [.7, '#D8E7EB'], [1, '#EEF3F2']]); c.fillRect(-300, -300, W + 600, horizon + 300);
  const sun = c.createRadialGradient(780, horizon - 260, 10, 780, horizon - 260, 380); sun.addColorStop(0, 'rgba(255,248,226,1)'); sun.addColorStop(.25, 'rgba(255,226,180,.65)'); sun.addColorStop(1, 'rgba(255,226,180,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, horizon);
  // icebergs
  [[120, 300, 210], [470, 180, 120], [900, 360, 250]].forEach(([x, w, h], i) => { const xx = x - k*40*(1 + i*.3); c.fillStyle = lg(c, 0, horizon - h, 0, horizon, [[0, '#FFFFFF'], [1, '#A9D3E0']]);
    c.beginPath(); c.moveTo(xx - w/2, horizon); c.lineTo(xx - w*.3, horizon - h*.7); c.lineTo(xx - w*.05, horizon - h); c.lineTo(xx + w*.2, horizon - h*.75); c.lineTo(xx + w/2, horizon); c.closePath(); T(c, 3, 'rgba(40,90,110,.5)');
    c.fillStyle = 'rgba(80,150,180,.35)'; c.beginPath(); c.moveTo(xx - w*.05, horizon - h); c.lineTo(xx + w*.2, horizon - h*.75); c.lineTo(xx + w/2, horizon); c.lineTo(xx + w*.05, horizon); c.closePath(); c.fill(); });
  c.fillStyle = lg(c, 0, horizon, 0, deep, [[0, '#3E6F80'], [.25, '#1B4A5C'], [1, '#061A24']]); c.fillRect(-300, horizon, W + 600, deep - horizon + 300);
  c.strokeStyle = 'rgba(220,240,245,.35)'; c.lineWidth = 3; const r = rng(3); for (let i = 0; i < 26; i++){ const y = horizon + 14 + Math.pow(r(), 1.6)*260, x = r()*W, w = 30 + r()*70; c.beginPath(); c.moveTo(x + Math.sin(t + i)*8, y); c.lineTo(x + w + Math.sin(t + i)*8, y); c.stroke(); }
}
const END = (c, t, k, v = .6) => { dust(c, t, 30, '210,240,255', 8); fgBokeh(c, t); vig(c, v); grain(c); };

// ------------------------------------------------------------ props
function oldShip(c, x, y, s, t){
  c.save(); c.translate(x, y + Math.sin(t*1.4)*6); c.rotate(Math.sin(t*1.1)*.025); c.scale(s, s);
  c.fillStyle = '#5A3820'; c.beginPath(); c.moveTo(-260, -30); c.lineTo(250, -50); c.lineTo(200, 40); c.lineTo(-210, 40); c.closePath(); F(c);
  c.fillStyle = '#C9A15A'; c.fillRect(-230, -18, 440, 10);
  [-150, 0, 140].forEach((mx, i) => { c.fillStyle = '#3A2414'; c.fillRect(mx - 6, -330 + i*20, 12, 300 - i*20);
    [[-300 + i*20, 90], [-190 + i*20, 80], [-90 + i*10, 70]].forEach(([sy, sh], j) => { const w = 150 - j*26; c.fillStyle = lg(c, mx - w/2, 0, mx + w/2, 0, [[0, '#F4EAD0'], [1, '#CDBF9C']]); c.beginPath(); c.moveTo(mx - w/2, sy); c.quadraticCurveTo(mx, sy + 14 + Math.sin(t*2 + i)*6, mx + w/2, sy); c.lineTo(mx + w/2 - 8, sy + sh); c.quadraticCurveTo(mx, sy + sh + 16, mx - w/2 + 8, sy + sh); c.closePath(); F(c); }); });
  c.fillStyle = '#B22234'; c.beginPath(); c.moveTo(146, -330); c.lineTo(206 + Math.sin(t*5)*6, -318); c.lineTo(146, -304); c.closePath(); c.fill();
  c.restore();
}
function researchBoat(c, x, y, s, t, crew){
  c.save(); c.translate(x, y + Math.sin(t*1.6)*5); c.rotate(Math.sin(t*1.2)*.02); c.scale(s, s);
  c.fillStyle = '#EDEFF0'; c.beginPath(); c.moveTo(-320, -40); c.lineTo(330, -60); c.lineTo(270, 50); c.lineTo(-280, 50); c.closePath(); F(c);
  c.fillStyle = '#C8292B'; c.beginPath(); c.moveTo(-300, 8); c.lineTo(310, -4); c.lineTo(296, 22); c.lineTo(-292, 30); c.closePath(); c.fill();
  c.fillStyle = '#F6F6F2'; c.beginPath(); c.roundRect(-80, -190, 230, 150, 12); F(c);
  c.fillStyle = '#2B4A5A'; for (let i = 0; i < 4; i++) c.fillRect(-60 + i*50, -165, 34, 28);
  c.fillStyle = '#3A3A3A'; c.fillRect(-250, -230, 12, 190); c.strokeStyle = '#3A3A3A'; c.lineWidth = 8; c.beginPath(); c.moveTo(-244, -228); c.lineTo(-120, -120); c.stroke();
  c.strokeStyle = 'rgba(30,30,30,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-120, -120); c.lineTo(-120 + Math.sin(t)*6, 260); c.stroke();
  if (crew) [[-190, -40, 0], [215, -56, 1.3]].forEach(([px, py, ph]) => { // two scientists in orange survival suits
    c.fillStyle = '#E8742A'; c.beginPath(); c.roundRect(px - 18, py - 74, 36, 74, 12); F(c);
    c.fillStyle = '#F1C9A5'; c.beginPath(); c.arc(px, py - 90, 16, 0, TAU); F(c);
    c.fillStyle = '#2B3A44'; c.beginPath(); c.arc(px, py - 96, 16, Math.PI, TAU); c.fill();
    c.strokeStyle = '#E8742A'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(px + 10, py - 60); c.lineTo(px + 34 + Math.sin(t*2 + ph)*6, py - 34); c.stroke(); });
  c.restore();
}
function treeRings(c, x, y, R, t){
  c.save(); c.translate(x, y);
  c.fillStyle = '#5A3A1E'; c.beginPath(); c.ellipse(0, 0, R + 34, R*.92 + 30, 0, 0, TAU); F(c);
  c.fillStyle = lg(c, -R, -R, R, R, [[0, '#E8C793'], [1, '#C79A5F']]); c.beginPath(); c.ellipse(0, 0, R, R*.92, 0, 0, TAU); F(c);
  c.strokeStyle = 'rgba(110,64,26,.65)'; for (let i = 1; i < 16; i++){ c.lineWidth = 2 + (i % 3); c.beginPath(); c.ellipse(Math.sin(i)*4, Math.cos(i*1.3)*3, R*i/16, R*.92*i/16, 0, 0, TAU); c.stroke(); }
  c.strokeStyle = 'rgba(70,40,16,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-R*.1, -R*.2); c.lineTo(R*.6, -R*.7); c.stroke();
  const sh = c.createRadialGradient(-R*.4, -R*.5, 10, 0, 0, R*1.2); sh.addColorStop(0, `rgba(${WARM},.22)`); sh.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = sh; c.beginPath(); c.ellipse(0, 0, R, R*.92, 0, 0, TAU); c.fill();
  c.restore();
}
function clockFace(c, x, y, r, t, speed = 3){
  c.save(); c.translate(x, y); c.fillStyle = '#F3EBD3'; c.beginPath(); c.arc(0, 0, r, 0, TAU); T(c, 6);
  c.strokeStyle = '#2A1B10'; for (let i = 0; i < 12; i++){ const a = i/12*TAU; c.lineWidth = i % 3 ? 3 : 6; c.beginPath(); c.moveTo(Math.cos(a)*r*.78, Math.sin(a)*r*.78); c.lineTo(Math.cos(a)*r*.9, Math.sin(a)*r*.9); c.stroke(); }
  c.lineCap = 'round'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t*speed*.08 - 1.57)*r*.5, Math.sin(t*speed*.08 - 1.57)*r*.5); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t*speed - 1.57)*r*.75, Math.sin(t*speed - 1.57)*r*.75); c.stroke();
  c.fillStyle = '#2A1B10'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); c.restore();
}
function atom(c, x, y, s, t, label){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, 160); g.addColorStop(0, 'rgba(120,230,255,.45)'); g.addColorStop(1, 'rgba(120,230,255,0)'); c.fillStyle = g; c.fillRect(-160, -160, 320, 160*2); c.restore();
  for (let i = 0; i < 3; i++){ c.save(); c.rotate(i*TAU/3 + t*.3); c.strokeStyle = 'rgba(170,235,255,.8)'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 130, 46, 0, 0, TAU); c.stroke();
    const a = t*3 + i*2; c.fillStyle = '#E8FBFF'; c.beginPath(); c.arc(Math.cos(a)*130, Math.sin(a)*46, 11, 0, TAU); c.fill(); c.restore(); }
  const r = rng(2); for (let i = 0; i < 9; i++){ c.fillStyle = i % 2 ? '#E5533D' : '#3D8BE5'; c.beginPath(); c.arc((r() - .5)*46, (r() - .5)*46, 16, 0, TAU); T(c, 3); }
  if (label) num(c, label, 0, 118, 52, 'white');
  c.restore();
}
function usFlag(c, x, y, s, t){ // the 13-star 1776-style flag, waving
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#5A3A20'; c.fillRect(-8, -20, 12, 320);
  const w = 260, h = 170;
  for (let i = 0; i < 13; i++){ c.fillStyle = i % 2 ? '#F4F1E8' : '#B22234'; c.beginPath(); for (let j = 0; j <= 10; j++){ const xx = j*w/10, yy = i*h/13 + Math.sin(t*4 + j*.7)*6*(j/10); if (!j) c.moveTo(xx, yy); else c.lineTo(xx, yy); } for (let j = 10; j >= 0; j--){ const xx = j*w/10, yy = (i + 1)*h/13 + Math.sin(t*4 + j*.7)*6*(j/10); c.lineTo(xx, yy); } c.closePath(); c.fill(); }
  c.fillStyle = '#3C3B6E'; c.fillRect(0, 0, w*.42, h*7/13 + 1); c.fillStyle = '#fff'; for (let i = 0; i < 13; i++){ const a = i/13*TAU; c.beginPath(); c.arc(w*.21 + Math.cos(a)*30, h*3.5/13 + Math.sin(a)*30, 4.5, 0, TAU); c.fill(); }
  c.strokeStyle = TOON ? OUTL : 'rgba(20,14,10,.35)'; c.lineWidth = TOON ? 3 : 2; c.strokeRect(0, 0, w, h);
  c.restore();
}
function cake(c, x, y, s, t, p){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = lg(c, 0, -60, 0, 80, [[0, '#F7E3EE'], [1, '#D9B9CA']]); c.beginPath(); c.roundRect(-200, -60, 400, 140, 18); T(c, 5);
  c.fillStyle = lg(c, 0, -170, 0, -50, [[0, '#FFF6FA'], [1, '#E9D3DE']]); c.beginPath(); c.roundRect(-150, -170, 300, 120, 16); T(c, 5);
  c.fillStyle = '#E86A92'; for (let i = 0; i < 9; i++){ c.beginPath(); c.arc(-180 + i*45, -58, 18, 0, Math.PI); c.fill(); }
  for (let i = 0; i < 9; i++){ const cx = -120 + i*30; if (p < i/9) continue; c.fillStyle = i % 2 ? '#7FC4F0' : '#F7D460'; c.fillRect(cx - 5, -240, 10, 72);
    const f = 1 + Math.sin(t*14 + i)*.15; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(cx, -252, 0, cx, -252, 30*f); g.addColorStop(0, 'rgba(255,220,120,.9)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.fillRect(cx - 30, -282, 60, 60); c.restore();
    c.fillStyle = '#FFD56A'; c.beginPath(); c.ellipse(cx, -252, 6, 12*f, 0, 0, TAU); c.fill(); }
  c.restore();
}
function hourglass(c, x, y, s, t, p){
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*.8)*.04);
  c.fillStyle = '#7A5428'; c.beginPath(); c.roundRect(-120, -210, 240, 30, 8); T(c, 4); c.beginPath(); c.roundRect(-120, 180, 240, 30, 8); T(c, 4);
  c.fillStyle = 'rgba(200,240,255,.28)'; c.beginPath(); c.moveTo(-95, -180); c.lineTo(95, -180); c.quadraticCurveTo(95, -40, 12, 0); c.quadraticCurveTo(95, 40, 95, 180); c.lineTo(-95, 180); c.quadraticCurveTo(-95, 40, -12, 0); c.quadraticCurveTo(-95, -40, -95, -180); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(220,245,255,.8)'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#E9C46A'; const top = 1 - p; c.beginPath(); c.moveTo(-80*top, -10 - 150*top); c.lineTo(80*top, -10 - 150*top); c.lineTo(8, -8); c.lineTo(-8, -8); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-85, 176); c.lineTo(85, 176); c.lineTo(85*(.4 + .6*p), 176 - 120*p); c.lineTo(-85*(.4 + .6*p), 176 - 120*p); c.closePath(); c.fill();
  c.fillRect(-3, 0, 6, 170); c.restore();
}
function podium(c, x, y, w, h, col, n){
  c.fillStyle = lg(c, 0, y - h, 0, y, [[0, col], [1, 'rgba(0,0,0,.5)']]); c.beginPath(); c.roundRect(x - w/2, y - h, w, h, 10); T(c, 5);
  c.font = '900 110px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(n, x, y - h/2);
}
function whaleSil(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = lg(c, 0, -110, 0, 90, [[0, '#2C4A5C'], [1, '#162836']]); c.beginPath(); c.moveTo(220, 0); c.bezierCurveTo(200, -110, -60, -120, -200, -30); c.lineTo(-300, -90); c.lineTo(-280, 0); c.lineTo(-300, 80); c.lineTo(-200, 30); c.bezierCurveTo(-60, 100, 200, 90, 220, 0); c.closePath(); T(c, 4); c.restore(); }
function tortoiseSil(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = lg(c, 0, -170, 0, 0, [[0, '#55663F'], [1, '#2F3B24']]); c.beginPath(); c.ellipse(0, -60, 170, 110, 0, Math.PI, TAU); c.closePath(); T(c, 4);
  c.fillStyle = '#5B5E3E'; c.beginPath(); c.ellipse(205, -40, 55, 38, 0, 0, TAU); T(c, 4); [-110, 100].forEach(lx => { c.beginPath(); c.roundRect(lx - 25, -64, 50, 64, 12); T(c, 4); }); c.restore(); }
function crown(c, x, y, s, t){ c.save(); c.translate(x, y + Math.sin(t*2)*6); c.scale(s, s); c.fillStyle = lg(c, 0, -60, 0, 40, [[0, '#FFE58A'], [1, '#E3A21A']]); c.beginPath(); c.moveTo(-80, 40); c.lineTo(-90, -40); c.lineTo(-45, 0); c.lineTo(0, -60); c.lineTo(45, 0); c.lineTo(90, -40); c.lineTo(80, 40); c.closePath(); T(c, 6, '#2A1B10'); c.fillStyle = '#E0473A'; c.beginPath(); c.arc(0, 15, 12, 0, TAU); c.fill(); c.restore(); }
function bone(c, x, y, s){ // a plain white bone, softly lit
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = lg(c, 0, -60, 0, 60, [[0, '#FFFBF0'], [1, '#CFC6AE']]);
  c.beginPath(); c.roundRect(-110, -22, 220, 44, 22); c.fill(); for (const sx of [-1, 1]) for (const sy of [-1, 1]){ c.beginPath(); c.arc(sx*112, sy*24, 34, 0, TAU); c.fill(); }
  c.restore(); }
function frost(c, x, y, r, u){ // ice crystals growing out of a ring
  if (u <= 0) return; c.save(); c.translate(x, y); c.strokeStyle = 'rgba(232,248,255,.92)'; c.lineCap = 'round'; c.shadowColor = 'rgba(200,240,255,.9)'; c.shadowBlur = 12; c.lineWidth = 4;
  for (let i = 0; i < 12; i++){ const a = i/12*TAU + .2, L = r*(.55 + .45*((i*37) % 7)/7)*u, ca = Math.cos(a), sa = Math.sin(a);
    c.beginPath(); c.moveTo(ca*r*.8, sa*r*.8); c.lineTo(ca*(r*.8 + L), sa*(r*.8 + L));
    for (const f of [.45, .78]){ const px = ca*(r*.8 + L*f), py = sa*(r*.8 + L*f), b = L*.3; c.moveTo(px, py); c.lineTo(px + Math.cos(a + .7)*b, py + Math.sin(a + .7)*b); c.moveTo(px, py); c.lineTo(px + Math.cos(a - .7)*b, py + Math.sin(a - .7)*b); }
    c.stroke(); }
  c.restore(); }
function circleInset(c, x, y, r, draw){
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.fillStyle = '#0B2A38'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); draw(); c.restore();
  c.strokeStyle = '#000'; c.lineWidth = 30; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = GOLDC; c.lineWidth = 16; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
}
const cool = (c, a = .18) => { c.fillStyle = `rgba(4,22,34,${a})`; c.fillRect(-300, -300, W + 600, H + 600); };

// =========================================================== SCENES
// 0–1.55 "This shark was swimming…": the face fills the frame, crash zoom from the shot's zoom.
// The last shot (gLoop) ends on exactly this frame, so the Short loops into itself.
function hookFrame(c, t, k){
  arctic(c, t, k, {iceY: 200, floorY: 1720});
  gShark(c, {x: 540 - 372*1.25 + 40, y: 980 + 30*1.25, s: 1.25, t: t*1.6, eyeX: .55});
  END(c, t, k, .55);
}
S.gHook = (c, t, lt, k) => hookFrame(c, t, k);
S.gLoop = (c, t, lt, k, s) => hookFrame(c, t - (s.loopAt || 0), 1 - k);

// 1.55–3.32 "…before the United States existed": an 18th-century ship above, the same shark below
S.g1776 = (c, t, lt, k) => {
  surface(c, t, k, 760);
  oldShip(c, 560 - k*40, 760, .95, t);
  c.save(); c.beginPath(); c.rect(-300, 800, W + 600, H); c.clip(); c.fillStyle = lg(c, 0, 800, 0, H, [[0, 'rgba(40,110,140,.0)'], [1, 'rgba(2,14,22,.6)']]); c.fillRect(-300, 800, W + 600, H);
  rays(c, t, 640, 780, 6, 1200, {a0: 1.4, da: .08, alpha: .14, col: WARM}); gShark(c, {x: 470 + k*90, y: 1110, s: .62, t, eyeX: .6}); c.restore();
  num(c, '1776', 540, 330, 250, 'gold', tin(t, 1.62, .3));
  END(c, t, k, .5);
};

// 3.32–7.96 "A Greenland shark. Almost blind, drifting through freezing arctic water."
// one continuous camera: the whole shark → into the cloudy eye (with its parasite) → far back, a small shark under the ice
S.gIntro = (c, t, lt, k) => {
  const s = .78, sx = 602 + (t - 3.32)*22, sy = 1000, ex = sx + 372*s, ey = sy - 30*s;
  const u1 = seg(t, 3.32, 4.6), u2 = seg(t, 4.5, 5.3), u3 = seg(t, 5.8, 7.4);
  let z = lerp(lerp(1, 1.08, u1), 3.1, u2), cx = lerp(540, ex, u2), cy = lerp(990, ey + 10, u2);
  z = lerp(z, .6, u3); cx = lerp(cx, 560, u3); cy = lerp(cy, 980, u3);
  arcticCam(c, t, k, z, 230, 1680);
  c.save(); camera(c, cx, cy, z);
  gShark(c, {x: sx, y: sy, s, t: t*.9, eyeX: .9, parasite: true});
  const rb = seg(t, 4.9, 5.2)*(1 - seg(t, 5.75, 6.05));   // "almost blind": a dotted ring around the eye
  if (rb > 0){ c.save(); c.globalAlpha *= rb; c.strokeStyle = `rgba(${ICE},.9)`; c.lineWidth = 2.2; c.setLineDash([2, 6]); c.lineCap = 'round'; c.beginPath(); c.arc(ex, ey, 34 + Math.sin(t*3)*1.5, 0, TAU); c.stroke(); c.restore(); }
  c.restore();
  END(c, t, k, .6);
};

// 7.96–9.74 "But how do you age a shark?" Mauricio wonders; a shark passes out of focus behind him
S.gWonder = (c, t, lt, k, s, X, mp) => {
  arctic(c, t, k, {iceY: 160});
  layer(c, g => gShark(g, {x: 760 - (t - 7.96)*70, y: 640, s: .5, t, flip: true}), {blur: 6, alpha: .85});
  num(c, '?', 820, 700, 300, 'gold', tin(t, 8.66, .3), {rot: Math.sin(t*2)*.08});
  mauIn(c, 330, 900, 1.3, MP(mp, t));
  END(c, t, k);
};

// 9.74–12.06 "It has no rings, no bones to count." tree rings crossed out, then they dissolve into an x-ray of the shark
S.gNoCount = (c, t, lt, k) => {
  const xa = seg(t, 10.72, 11.1), ra = 1 - xa;
  arctic(c, t, k, {ice: false, floorY: 1720}); cool(c, .25);
  if (ra > 0){ c.save(); c.globalAlpha *= ra; const p = .6 + .4*backOut(tin(t, 9.76, .35)); c.translate(540, 820); c.scale(p, p); treeRings(c, 0, 0, 280, t); c.restore();
    const u = seg(t, 10.2, 10.45); if (u > 0){ c.save(); c.globalAlpha *= ra; cross(c, 540, 820, 210*u, '#E8342F', 30); c.restore(); } }
  if (xa > 0){ c.save(); c.globalAlpha *= xa;
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#06202C'], [1, '#020A10']]); c.fillRect(-300, -300, W + 600, H + 600);
    c.strokeStyle = 'rgba(120,220,255,.08)'; c.lineWidth = 2; for (let x = 0; x < W; x += 60){ c.beginPath(); c.moveTo(x, -200); c.lineTo(x, H + 200); c.stroke(); } for (let y = -180; y < H + 200; y += 60){ c.beginPath(); c.moveTo(-200, y); c.lineTo(W + 200, y); c.stroke(); }
    gShark(c, {x: 560, y: 880, s: .78, t, xray: true});
    const sy = 600 + (((t - 10.75)*650) % 650); c.fillStyle = 'rgba(160,235,255,.12)'; c.fillRect(-200, sy, W + 400, 40);
    const b = tin(t, 11.0, .3); if (b > 0){ c.save(); c.globalAlpha *= clamp(b*2); bone(c, 540, 450, .9*(.6 + .4*backOut(b))); c.restore();
      const cu = seg(t, 11.45, 11.7); if (cu > 0) cross(c, 540, 450, 150*cu, '#E8342F', 26); }
    c.restore(); }
  END(c, t, k, .55);
};

// 12.06–15.55 "So in 2016, scientists looked into its eyes." the research boat, then the camera sinks to the shark's eye
S.gEyes = (c, t, lt, k) => {
  const s = .9, sx = 420 + (t - 12.06)*14, sy = 2150, ex = sx + 372*s, ey = sy - 30*s;
  const u0 = seg(t, 12.06, 13.6), u1 = seg(t, 13.6, 14.55), u2 = seg(t, 14.5, 15.65);
  const z = lerp(1 + .05*u0, 2.7, u2), cx = lerp(540, ex, u1), cy = lerp(960, ey, u1);
  c.save(); camera(c, cx, cy, z);
  surface(c, t, 0, 980, 3600);
  rays(c, t, 760, 1000, 6, 2600, {a0: 1.5, da: .09, alpha: .12, w: 70, col: WARM});
  fog(c, 1700, .12, '90,160,190'); fog(c, 2500, .1, '60,130,160');
  researchBoat(c, 560, 990, .95, t, true);
  gShark(c, {x: sx, y: sy, s, t: t*.8, eyeX: .8, glow: seg(t, 14.8, 15.3)});
  c.restore();
  num(c, '2016', 540, 380, 280, 'gold', tin(t, 12.4, .3), {a: 1 - seg(t, 13.55, 13.95)});
  END(c, t, k, .55);
};

// 15.55–20.83 "The center of the lens forms before birth and never renews, a frozen time capsule."
// inside the eye: the lens lights up, its core glows, a pup appears inside it, new layers grow outside it,
// then the core freezes over with a stopped clock inside while the camera pushes in
function eyeCut(c, t, core, o = {}){
  const cx = 540, cy = 860, R = 360, lx = cx + 40;
  c.fillStyle = '#1A1916'; c.beginPath(); c.arc(cx, cy, R + 40, 0, TAU); F(c);
  c.fillStyle = lg(c, cx - R, cy - R, cx + R, cy + R, [[0, '#56636A'], [1, '#1E2528']]); c.beginPath(); c.arc(cx, cy, R, 0, TAU); F(c);
  c.strokeStyle = `rgba(${ICE},.55)`; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, R - 10, -.9, .9); c.stroke();                 // cornea edge
  c.strokeStyle = `rgba(${WARM},.35)`; c.lineWidth = 14; c.beginPath(); c.arc(cx, cy, R + 26, -1.5, -.4); c.stroke();               // warm rim light
  c.fillStyle = lg(c, lx, cy - 210, lx, cy + 210, [[0, 'rgba(244,232,186,.9)'], [1, 'rgba(214,196,140,.85)']]); c.beginPath(); c.ellipse(lx, cy, 170, 210, 0, 0, TAU); c.fill();   // lens
  if (o.sweep > 0 && o.sweep < 1){ c.save(); c.beginPath(); c.ellipse(lx, cy, 170, 210, 0, 0, TAU); c.clip(); const yy = cy - 260 + o.sweep*520;
    c.fillStyle = lg(c, 0, yy - 70, 0, yy + 70, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(lx - 200, yy - 70, 400, 140); c.restore(); }
  for (let i = 0; i < 6; i++){ const a = clamp((o.layers || 0)*6 - i); if (a <= 0) continue; const rr = 78 + (i + 1)*16*(.7 + .3*a);   // new layers, always outside the core
    c.strokeStyle = `rgba(150,110,40,${.45*a})`; c.lineWidth = 3; c.beginPath(); c.ellipse(lx, cy, rr*.8, rr, 0, 0, TAU); c.stroke(); }
  const pul = .85 + .15*Math.sin(t*4);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(lx, cy, 0, lx, cy, 160*pul); g.addColorStop(0, `rgba(255,210,110,${.75*core})`); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(cx - 200, cy - 220, 480, 440); c.restore();
  c.fillStyle = `rgba(255,205,110,${core})`; c.beginPath(); c.ellipse(lx, cy, 64, 80, 0, 0, TAU); c.fill();
  if (o.pup > 0){ c.save(); c.globalAlpha *= clamp(o.pup*2)*(o.pupA ?? 1); c.translate(lx, cy); const p = .6 + .4*backOut(o.pup); c.scale(p, p); gShark(c, {x: -14, y: 4, s: .1, t: t*2, eyeX: 0, rot: .25}); c.restore(); }
  if (o.clock > 0){ c.save(); c.globalAlpha *= o.clock; clockFace(c, lx, cy, 52, 10, .35); c.restore(); }
  if (o.frost > 0){ c.fillStyle = `rgba(205,238,255,${.32*o.frost})`; c.beginPath(); c.ellipse(lx, cy, 64, 80, 0, 0, TAU); c.fill(); frost(c, lx, cy, 76, o.frost); }
}
S.gLens = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floor: false}); cool(c, .2);
  const zc = seg(t, 19.05, 20.75);
  c.save(); camera(c, lerp(540, 580, zc), lerp(960, 860, zc), lerp(1, 2.3, zc));
  eyeCut(c, t, seg(t, 16.45, 17.0), {sweep: tin(t, 16.2, .6), pup: tin(t, 17.2, .35), pupA: 1 - seg(t, 18.1, 18.5), layers: seg(t, 17.75, 18.9), clock: seg(t, 19.6, 19.95), frost: seg(t, 19.2, 20.3)});
  c.restore();
  END(c, t, k, .55);
};

// 20.83–22.55 "They measured its radiocarbon." Mauricio at the machine, the glowing core sample in a vial
S.gLab = (c, t, lt, k, s, X, mp) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#123A48'], [.6, '#0A2430'], [1, '#04121A']]); c.fillRect(-300, -300, W + 600, H + 600);
  rays(c, t, 300, -60, 5, 1900, {a0: 1.25, da: .1, alpha: .08, col: ICE}); warm(c, t, .8);
  c.fillStyle = '#26404C'; c.fillRect(-300, 1180, W + 600, 40); c.fillStyle = lg(c, 0, 1220, 0, H, [[0, '#1A2E38'], [1, '#08141A']]); c.fillRect(-300, 1220, W + 600, H);
  const my = -170; c.save(); c.translate(0, my);
  c.fillStyle = lg(c, 80, 760, 500, 1180, [[0, '#E6EBED'], [1, '#AEB7BC']]); c.beginPath(); c.roundRect(80, 760, 420, 420, 20); F(c);
  c.fillStyle = '#0B1A22'; c.beginPath(); c.roundRect(110, 790, 360, 240, 12); c.fill();
  const gp = clamp((t - 21.0)/1.2);
  c.strokeStyle = '#6BE3A0'; c.lineWidth = 6; c.shadowColor = 'rgba(107,227,160,.8)'; c.shadowBlur = 10; c.beginPath(); for (let i = 0; i <= 30; i++){ const x = 130 + i*11, y = 990 - gp*i*5 - Math.sin(i*.9 + t*4)*8; if (x > 130 + gp*330) break; if (!i) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.shadowBlur = 0;
  c.fillStyle = '#E8342F'; c.beginPath(); c.arc(150, 1080, 16, 0, TAU); c.fill(); c.fillStyle = '#6BE3A0'; c.beginPath(); c.arc(200, 1080, 16, 0, TAU); c.fill();
  c.restore();
  // the sample: the lens core in a small vial on top of the machine
  c.save(); c.translate(400, 700 + my + Math.sin(t*2)*3); c.fillStyle = 'rgba(200,240,255,.25)'; c.beginPath(); c.roundRect(-26, -70, 52, 110, 18); c.fill(); c.strokeStyle = 'rgba(230,250,255,.8)'; c.lineWidth = 4; c.stroke();
  c.globalCompositeOperation = 'lighter'; const sg = c.createRadialGradient(0, 8, 0, 0, 8, 60); sg.addColorStop(0, 'rgba(255,205,110,.9)'); sg.addColorStop(1, 'rgba(255,205,110,0)'); c.fillStyle = sg; c.fillRect(-60, -52, 120, 120); c.restore();
  atom(c, 290, 330, .9, t, 'C-14');
  mauIn(c, 790, 880, 1.25, MP(mp, t));
  END(c, t, k, .55);
};

// 22.55–26.53 "28 sharks tested. The biggest, over 5 meters long," 28 sharks → the biggest swims to the front → tape measure
S.g28 = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 120, floorY: 1760}); cool(c, .22);
  const pick = 13, fo = seg(t, 23.85, 24.3), mv = seg(t, 23.9, 24.75);
  for (let i = 0; i < 28; i++){ const col = i % 4, row = Math.floor(i/4), p = tin(t, 22.58 + i*.025, .25); if (p <= 0) continue;
    const isPick = i === pick; let x = 150 + col*260, y = 470 + row*118, sc = .16;
    if (isPick){ x = lerp(x, 600, mv); y = lerp(y, 900, mv); sc = lerp(.16, .72, mv); }
    c.save(); c.globalAlpha *= clamp(p*2)*(isPick ? 1 : 1 - .9*fo);
    if (isPick && fo > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(x, y, 0, x, y, 640*sc + 60); gg.addColorStop(0, `rgba(${WARM},${.3*fo})`); gg.addColorStop(1, `rgba(${WARM},0)`); c.fillStyle = gg; c.fillRect(x - 700, y - 700, 1400, 1400); c.restore(); }
    gShark(c, {x, y, s: sc*(.6 + .4*backOut(p)), t: t + i, eyeX: .6, ph: i}); c.restore(); }
  num(c, '28', 540, 280, 240, 'gold', tin(t, 22.6, .3), {a: 1 - seg(t, 23.9, 24.25)});
  const s = .72, x0 = 600 - 667*s, x1 = 600 + 508*s, y = 690, p = seg(t, 24.95, 25.6);
  if (p > 0){ const xe = x0 + (x1 - x0)*p; c.save(); c.strokeStyle = 'rgba(255,232,190,.95)'; c.lineWidth = 6; c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10;
    c.beginPath(); c.moveTo(x0, y); c.lineTo(xe, y); for (const xx of [x0, xe]){ c.moveTo(xx, y - 26); c.lineTo(xx, y + 26); } c.stroke();
    c.setLineDash([3, 14]); c.lineWidth = 3; c.globalAlpha *= .6; c.beginPath(); c.moveTo(x0, y + 30); c.lineTo(x0, 860); c.moveTo(xe, y + 30); c.lineTo(xe, 860); c.stroke(); c.restore(); }
  num(c, '5+ m', 540, 590, 130, 'white', tin(t, 25.12, .3));
  END(c, t, k);
};

// 26.53–33.16 "…about 400 years old, give or take 120. So between 270 and 500,"
// the count runs to 400, an error bar opens under it, and its two ends become 270 and 500
S.g400 = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 150, floorY: 1740});
  gShark(c, {x: 420 + (t - 26.53)*40, y: 1540, s: .5, t, eyeX: .6});
  const n = Math.round(400*easeOut((t - 26.95)/.9));
  num(c, String(n), 540, 500, 320, 'gold', tin(t, 26.95, .25));
  num(c, 'YEARS', 540, 690, 72, 'white', tin(t, 27.85, .3));
  const L = 360*seg(t, 29.15, 29.85), by = 880;
  const f = seg(t, 30.5, 31.0); if (f > 0){ c.fillStyle = `rgba(255,199,44,${.3*f})`; c.beginPath(); c.roundRect(540 - L, by - 26, 2*L, 52, 26); c.fill(); }
  if (L > 2){ c.save(); c.strokeStyle = 'rgba(205,238,255,.95)'; c.lineWidth = 10; c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12; c.beginPath();
    c.moveTo(540 - L, by); c.lineTo(540 + L, by); c.moveTo(540 - L, by - 34); c.lineTo(540 - L, by + 34); c.moveTo(540 + L, by - 34); c.lineTo(540 + L, by + 34); c.moveTo(540, by - 18); c.lineTo(540, by + 18); c.stroke(); c.restore(); }
  num(c, '±120', 540, 975, 110, 'blue', tin(t, 29.35, .3), {a: 1 - seg(t, 30.45, 30.8)});
  num(c, '270', 540 - 360, 1000, 120, 'gold', tin(t, 30.85, .3));
  num(c, '500', 540 + 360, 1000, 120, 'gold', tin(t, 32.02, .3));
  const g = seg(t, 31.1, 32.7); if (t > 31.0){ c.save(); c.globalAlpha *= clamp((t - 31.0)*4); gShark(c, {x: 540 - 360 + 720*g, y: by - 70, s: .12, t: t*2}); c.restore(); }
  END(c, t, k);
};

// 33.16–35.75 "Even the lowest guess beats the United States." a timeline: born in the 1740s, before the 1776 flag
S.gUSA = (c, t, lt, k) => {
  surface(c, t, k, 1280); cool(c, .1);
  const x = v => 140 + (v - 1720)/80*800, y = 1000;
  c.strokeStyle = 'rgba(10,8,6,.9)'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x(1720), y); c.lineTo(x(1800), y); c.stroke();
  c.strokeStyle = '#F4F1E8'; c.lineWidth = 6; c.beginPath(); c.moveTo(x(1720), y); c.lineTo(x(1800), y); c.stroke();
  const p1 = tin(t, 33.55, .3); if (p1 > 0){ c.save(); c.globalAlpha *= clamp(p1*2); c.translate(x(1742), y - 160); const q = .6 + .4*backOut(p1); c.scale(q, q); gShark(c, {x: 0, y: 0, s: .2, t: t*1.5, eyeX: .5}); c.restore(); }
  num(c, '1740s', x(1742), y + 110, 90, 'gold', p1);
  const p2 = tin(t, 34.55, .3); if (p2 > 0){ c.save(); c.globalAlpha *= clamp(p2*2); usFlag(c, x(1776) - 10, y - 330, .9*(.6 + .4*backOut(p2)), t); c.restore(); }
  num(c, '1776', x(1776) + 60, y + 110, 90, 'white', p2);
  const p3 = seg(t, 35.0, 35.4); if (p3 > 0) arrow(c, x(1776) - 20, y - 60, x(1776) - 20 - (x(1776) - x(1742) - 80)*p3, y - 60, GOLDC, 12, 40);
  END(c, t, k, .45);
};

// 35.75–38.45 "And the twist? They may not have babies until…" close on the face, then back to show tiny pups
S.gTwist = (c, t, lt, k) => {
  const s = 1, sx = 430 + (t - 35.75)*18, sy = 860, ex = sx + 372*s, ey = sy - 30*s;
  const u = seg(t, 36.75, 37.7), z = lerp(1.9 + .1*seg(t, 35.75, 36.75), .74, u), cx = lerp(ex - 60, 430, u), cy = lerp(ey + 40, 1000, u);
  arcticCam(c, t, k, z, 200, 1700);
  c.save(); camera(c, cx, cy, z);
  gShark(c, {x: sx, y: sy, s, t: t*.7, eyeX: .7});
  for (let i = 0; i < 3; i++){ const p = tin(t, 37.5 + i*.15, .3); if (p <= 0) continue; c.save(); c.globalAlpha *= clamp(p*2);
    gShark(c, {x: sx - 380 + i*190, y: sy + 330 + i*40 + Math.sin(t*3 + i)*12, s: .16*(.6 + .4*backOut(p)), t: t*2.4, ph: i, eyeX: .3}); c.restore(); }
  c.restore();
  END(c, t, k, .6);
};

// 38.45–39.86 "…they're about 150," the birthday cake lights up while the count runs to 150
S.g150 = (c, t, lt, k) => {
  layer(c, g => arctic(g, t, k, {iceY: 150, floorY: 1720}), {blur: 5});
  cool(c, .15);
  cake(c, 540, 1060, 1.3, t, seg(t, 38.5, 39.3));
  num(c, String(Math.round(150*easeOut((t - 38.55)/.75))), 540, 430, 290, 'gold', tin(t, 38.5, .25));
  num(c, 'YEARS', 540, 610, 72, 'white', tin(t, 39.2, .3));
  END(c, t, k);
};

// 39.86–42.38 "the longest-living vertebrate we know of." podium: shark 1st, bowhead whale 2nd, tortoise 3rd
S.gPodium = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 130, floor: false}); cool(c, .15);
  const by = 1180, p = seg(t, 39.9, 40.45);
  podium(c, 540, by, 300, 360*p, '#E8B83A', '1'); podium(c, 220, by, 280, 230*p, '#8FA3AE', '2'); podium(c, 860, by, 280, 170*p, '#A87C52', '3');
  const q = tin(t, 40.2, .3); if (q > 0){ const qs = .6 + .4*backOut(q); c.save(); c.globalAlpha *= clamp(q*2); c.save(); c.translate(220, by - 230*p - 70); c.scale(qs, qs); whaleSil(c, 0, 0, .42); c.restore(); c.save(); c.translate(860, by - 170*p - 10); c.scale(qs, qs); tortoiseSil(c, 0, 0, .5); c.restore(); c.restore(); }
  const w = tin(t, 40.5, .3); if (w > 0){ const ws = .6 + .4*backOut(w); c.save(); c.globalAlpha *= clamp(w*2); c.save(); c.translate(540, by - 360*p - 90); c.scale(ws, ws); gShark(c, {x: 30, y: 0, s: .26, t, eyeX: .6}); c.restore(); crown(c, 560, by - 360*p - 210, ws, t); c.restore(); }
  END(c, t, k, .55);
};

// 42.38–44.20 "If you lived 400 years…" Mauricio asks, the sand runs; then gLoop goes back to the opening frame
S.gAsk = (c, t, lt, k, s, X, mp) => {
  arctic(c, t, k, {iceY: 200, floorY: 1720});
  layer(c, g => gShark(g, {x: 900 - (t - 42.38)*110, y: 620, s: .55, t, flip: true}), {blur: 6, alpha: .85});
  hourglass(c, 840, 930, .85, t, seg(t, 42.5, 44.2));
  mauIn(c, 330, 900, 1.3, MP(mp, t));
  END(c, t, k);
};

// thumbnail, HB format (from their channel grid): a full comic scene in teal tones, one comic animal with a
// half-lidded "seen it all" look, huge yellow claim edge to edge on top, a magnifier inset with an arrow showing the twist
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
S.gThumb = (c, t, lt, k) => { TOON = true; try {
  // water, comic light shafts
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#1E9389'], [.45, '#13736C'], [1, '#0A4746']]); c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(210,255,240,.09)'; [[180, 120], [470, 90], [760, 140], [980, 80]].forEach(([x, w]) => { c.beginPath(); c.moveTo(x - w/2, 300); c.lineTo(x + w/2, 300); c.lineTo(x + w*2.6 - 260, H); c.lineTo(x - w*.6 - 260, H); c.closePath(); c.fill(); });
  // a far shark, out of focus behind (depth)
  layer(c, g => gShark(g, {x: 230, y: 760, s: .34, t: 2, eyeX: .5, rot: .05}), {blur: 3, alpha: .5});
  c.fillStyle = 'rgba(16,96,92,.45)'; c.fillRect(0, 560, W, 400);
  // ice ceiling with chunky icicles (behind the claim)
  const r = rng(5), ice = []; for (let x = W + 20; x > -60;){ const w = 90 + r()*70; ice.push([x, w, 70 + r()*170, 330 + (r() - .5)*40, (r() - .5)*30]); x -= w; }
  const iceP = () => { c.beginPath(); c.moveTo(-20, -20); c.lineTo(W + 20, -20); c.lineTo(W + 20, 340);
    ice.forEach(([x, w, d, y0, e]) => { c.lineTo(x, y0); c.quadraticCurveTo(x - w*.25, y0 + d*.55, x - w*.48, y0 + d); c.quadraticCurveTo(x - w*.7, y0 + d*.45, x - w, y0 + e); });
    c.lineTo(-20, 340); c.closePath(); };
  iceP(); c.fillStyle = lg(c, 0, 0, 0, 560, [[0, '#F2FDFF'], [.6, '#BDE9F2'], [1, '#86CBDC']]); c.fill();
  c.save(); iceP(); c.clip(); c.fillStyle = 'rgba(70,150,175,.3)'; ice.forEach(([x, w, d, y0]) => { c.beginPath(); c.moveTo(x - w*.62, y0 - 10); c.lineTo(x - w*.5, y0 - 10); c.lineTo(x - w*.49, y0 + d*.9); c.closePath(); c.fill(); }); c.restore();
  iceP(); c.save(); c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = 7; c.stroke(); c.restore();
  // marine snow and a trail of bubbles from the gills
  { const q = rng(8); c.fillStyle = 'rgba(225,255,248,.5)'; for (let i = 0; i < 60; i++){ c.beginPath(); c.arc(q()*W, 600 + q()*1100, 2 + q()*3.5, 0, TAU); c.fill(); } }
  // seabed: dark sand and a few boulders with ink hatching
  c.fillStyle = lg(c, 0, 1700, 0, H, [[0, '#0C4F4B'], [1, '#062E2D']]); c.beginPath(); c.moveTo(-20, 1760); c.quadraticCurveTo(300, 1700, 560, 1750); c.quadraticCurveTo(820, 1800, W + 20, 1730); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.closePath(); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 7; c.stroke();
  [[90, 1800, 150, 95], [400, 1835, 110, 60], [1010, 1770, 170, 110]].forEach(([x, y, rx, ry]) => { const b = () => { c.beginPath(); c.moveTo(x - rx, y + ry*.6); c.quadraticCurveTo(x - rx*1.05, y - ry*.5, x - rx*.4, y - ry*.9); c.quadraticCurveTo(x + rx*.3, y - ry*1.15, x + rx*.85, y - ry*.45); c.quadraticCurveTo(x + rx*1.15, y + ry*.2, x + rx*.9, y + ry*.7); c.closePath(); };
    b(); c.fillStyle = lg(c, x - rx, y - ry, x + rx, y + ry, [[0, '#2C7A72'], [1, '#124C48']]); c.fill(); c.save(); b(); c.clip(); hatch(c, x, y - ry, x + rx*1.2, y + ry, 14, 'rgba(0,0,0,.3)'); c.restore(); b(); c.strokeStyle = '#000'; c.lineWidth = 7; c.stroke(); });
  // bubbles
  [[930, 980, 16], [960, 900, 11], [940, 830, 8], [760, 860, 14], [790, 780, 10], [770, 710, 7], [150, 1350, 13], [120, 1270, 9], [140, 1200, 6]].forEach(([x, y, rr]) => { c.fillStyle = 'rgba(220,255,250,.35)'; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - rr*.35, y - rr*.35, rr*.25, 0, TAU); c.fill(); });
  // the shark: big comic sticker, heavy-lidded old eye, smirk, the parasite hanging from the eye
  sticker(c, q => { gShark(q, {x: 450, y: 1060, s: 1.14, t: 1, eyeX: .5, smirk: true, rot: -.08, eyeBig: 1.9, lid: .55}); }, 11);
  // magnifier inset: its eye holds a clock (the age was read from the eye)
  const ix = 790, iy = 1610, ir = 205;
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.shadowOffsetY = 14; c.fillStyle = '#0B3A3A'; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.clip();
  c.fillStyle = '#5F5B52'; c.fillRect(ix - ir, iy - ir, ir*2, ir*2);
  c.fillStyle = '#1C1A17'; c.beginPath(); c.ellipse(ix, iy, 170, 140, 0, 0, TAU); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 8; c.stroke();
  const eg = c.createRadialGradient(ix - 30, iy - 30, 10, ix, iy, 130); eg.addColorStop(0, '#E6EEEC'); eg.addColorStop(1, '#8FA3A4'); c.fillStyle = eg; c.beginPath(); c.ellipse(ix, iy, 128, 108, 0, 0, TAU); c.fill(); c.stroke();
  c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(ix, iy, 0, ix, iy, 120); gl.addColorStop(0, 'rgba(255,210,110,.85)'); gl.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = gl; c.fillRect(ix - 130, iy - 130, 260, 260); c.restore();
  clockFace(c, ix, iy, 68, 10, .35); c.strokeStyle = '#000'; c.lineWidth = 6; c.beginPath(); c.arc(ix, iy, 68, 0, TAU); c.stroke();
  c.restore();
  c.strokeStyle = '#000'; c.lineWidth = 34; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.stroke(); c.strokeStyle = GOLDC; c.lineWidth = 20; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.stroke();
  arrow(c, 935, 1160, 880, 1385, GOLDC, 22, 62);
  c.save(); c.filter = 'saturate(1.2) contrast(1.06)'; c.drawImage(c.canvas, 0, 0); c.restore();
  thumbText(c, '400 YEARS', 540, 200, 330, GOLDC, -.02);
  thumbText(c, 'OLD!', 540, 470, 330, GOLDC, .015);
  grain(c);
} finally { TOON = false; } };

Object.assign(ANI.scenes, S);
window.GSHARK = {gShark, arctic, surface};
})();
