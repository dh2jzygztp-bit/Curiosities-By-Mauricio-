'use strict';
// =====================================================================
//  GREENLAND SHARK ART: the shark, the under-ice world and the scenes of the greenland-shark short.
//  Same illustrated-documentary look as animals.js / sloth-art.js (texture, thin outline, light shafts, dust),
//  but in a cold palette: clean deep teal-blue water, white-blue ice, cool rim light.
//  Mauricio is drawn into the scenes with mauIn() (cool tint + rim light).
// =====================================================================
(function(){
const {W, H, TAU, rng} = FX;
const {lg, F, T, texPat, rays, dust, bokeh, fog, vig, grain, tag, arrow, cross, pop2, OUTL} = ANI.H;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => { u = clamp(u); return u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2; };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const ICE = '190,235,255', GOLDC = '#FFC72C';
const S = {};
const MP = (mp, t) => mp || {t, expr:'talk', pose:'idle', talk:0, blink:0};

// ------------------------------------------------------------ Mauricio inside the scene (cool light)
let MC = null;
function mauIn(c, x, y, sc, mp, o = {}){
  if (!MC){ MC = document.createElement('canvas'); MC.width = 1300; MC.height = 1500; }
  const g = MC.getContext('2d'); g.clearRect(0, 0, 1300, 1500); g.save();
  MAU.mauBust(g, 650, 600, sc, {...mp, headY:0, prop:o.prop});
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(0, 0, 1300, 1500); gr.addColorStop(0, 'rgba(200,240,255,.14)'); gr.addColorStop(.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(2,20,34,.42)');
  g.fillStyle = gr; g.fillRect(0, 0, 1300, 1500); g.fillStyle = 'rgba(30,90,130,.06)'; g.fillRect(0, 0, 1300, 1500);
  g.restore();
  c.save(); c.shadowColor = `rgba(${ICE},.85)`; c.shadowOffsetX = -5; c.shadowOffsetY = -3; c.shadowBlur = 0;
  c.drawImage(MC, x - 650, y - 600); c.restore();
}

// ------------------------------------------------------------ big outlined text (HB thumbnail look)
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
//  o: x y s t flip rot rate xray glow(0..1 eye) smirk open(0..1 jaw) eyeX(0..1 cloud) alpha
function gShark(c, o = {}){
  const t = o.t || 0, s = o.s || 1, sw = Math.sin(t*(o.rate || 1.3) + (o.ph || 0)), X = !!o.xray;
  const fill = (col) => { if (X){ c.fillStyle = 'rgba(120,220,255,.12)'; c.fill(); c.save(); c.shadowColor = 'rgba(120,220,255,.9)'; c.shadowBlur = 18; c.strokeStyle = 'rgba(160,235,255,.95)'; c.lineWidth = 5; c.stroke(); c.restore(); } else { c.fillStyle = col; F(c); } };
  c.save(); c.translate(o.x || 0, o.y || 0); c.scale((o.flip ? -1 : 1)*s, s); if (o.rot) c.rotate(o.rot);
  if (o.alpha != null) c.globalAlpha = o.alpha;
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
  body(); fill(X ? 0 : lg(c, 0, -150, 0, 130, [[0, '#47463F'], [.45, '#6A665C'], [1, '#948B7B']]));
  if (!X){
    c.save(); body(); c.clip();
    c.fillStyle = lg(c, 0, 40, 0, 130, [[0, 'rgba(255,245,225,0)'], [1, 'rgba(255,245,225,.22)']]); c.fillRect(-500, 40, 1020, 100);       // pale belly
    const r = rng(17); c.fillStyle = 'rgba(25,22,18,.22)'; for (let i = 0; i < 46; i++){ const x = -440 + r()*900, y = -120 + r()*170; c.beginPath(); c.ellipse(x, y, 6 + r()*9, 4 + r()*6, r()*3, 0, TAU); c.fill(); }
    c.fillStyle = lg(c, 0, -150, 0, -70, [[0, `rgba(${ICE},.38)`], [1, `rgba(${ICE},0)`]]); c.fillRect(-500, -160, 1020, 100);             // cold rim light on the back
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(80, 140, 560, 70, 0, 0, TAU); c.fill();
    c.restore();
  } else { // cartilage "spine" and skull: no bones
    c.save(); c.setLineDash([14, 12]); c.strokeStyle = 'rgba(160,235,255,.55)'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(380, -40); c.bezierCurveTo(150, -60, -150, -50, -450, -20); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(160,235,255,.45)'; c.lineWidth = 5; c.beginPath(); c.ellipse(400, -10, 80, 55, 0, 0, TAU); c.stroke(); c.restore();
  }
  // first dorsal fin (small, set back)
  c.beginPath(); c.moveTo(70, -140); c.quadraticCurveTo(0, -222, -70, -226); c.quadraticCurveTo(-60, -170, -90, -134); c.closePath(); fill('#43413C');
  // gill slits
  if (!X){ c.strokeStyle = 'rgba(20,16,12,.55)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 5; i++){ const gx = 228 + i*17; c.beginPath(); c.moveTo(gx, -46); c.quadraticCurveTo(gx - 8, -4, gx, 38); c.stroke(); } }
  // near pectoral fin
  c.save(); c.translate(250, 82); c.rotate(.18 + sw*.08); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-34, 70, -130, 150); c.quadraticCurveTo(-70, 92, -60, 6); c.closePath(); fill('#504D46'); c.restore();
  // mouth + nostril
  const jaw = o.open || 0;
  c.strokeStyle = X ? 'rgba(160,235,255,.8)' : 'rgba(18,14,10,.85)'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(470, 54); c.quadraticCurveTo(420, 76 + jaw*30, 352, 66 + (o.smirk ? -18 : 0)); c.stroke();
  if (jaw > .05 && !X){ c.fillStyle = '#2A1214'; c.beginPath(); c.moveTo(468, 56); c.quadraticCurveTo(420, 78 + jaw*40, 356, 68); c.quadraticCurveTo(420, 66, 468, 56); c.fill(); }
  if (!X){ c.fillStyle = 'rgba(18,14,10,.8)'; c.beginPath(); c.ellipse(478, 6, 8, 4, .3, 0, TAU); c.fill(); }
  // eye: small, pale, cloudy ("almost blind")
  const ex = 372, ey = -30, cl = o.eyeX ?? .7;
  c.fillStyle = X ? 'rgba(160,235,255,.6)' : '#1C1A17'; c.beginPath(); c.ellipse(ex, ey, 24, 18, 0, 0, TAU); c.fill();
  const eg = c.createRadialGradient(ex - 3, ey - 3, 1, ex, ey, 15); eg.addColorStop(0, `rgba(235,245,245,${.35 + cl*.6})`); eg.addColorStop(1, `rgba(120,150,155,${.3 + cl*.5})`);
  c.fillStyle = eg; c.beginPath(); c.ellipse(ex, ey, 15, 12, 0, 0, TAU); c.fill();
  c.fillStyle = `rgba(10,10,10,${.75 - cl*.5})`; c.beginPath(); c.ellipse(ex + 2, ey, 5, 8, 0, 0, TAU); c.fill();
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
  const gl = c.createRadialGradient(540 - k*40, 200, 20, 540 - k*40, 200, 1000); gl.addColorStop(0, `rgba(${ICE},.32)`); gl.addColorStop(1, `rgba(${ICE},0)`); c.fillStyle = gl; c.fillRect(0, 0, W, H);
  // far silhouettes of ice ridges (depth)
  c.fillStyle = 'rgba(14,58,78,.55)'; const r = rng(o.seed || 9);
  for (let i = 0; i < 4; i++){ const x = i*320 - 60 - k*30, w = 260 + r()*120; c.beginPath(); c.moveTo(x, 260); c.lineTo(x + w, 260); c.lineTo(x + w*.6, 520 + r()*200); c.lineTo(x + w*.3, 430 + r()*100); c.closePath(); c.fill(); }
  rays(c, t, 520 - k*60, -60, 8, 2100, {a0: 1.32, da: .07, alpha: .13, w: 60, col: ICE});
  fog(c, 880, .1, '140,200,220'); fog(c, 1320, .12, '90,160,190');
  if (o.ice !== false) iceCeiling(c, t, k, o.iceY ?? 240, o.seed || 4);
  if (o.floor !== false) seabed(c, t, k, o.floorY ?? 1660);
  bokeh(c, t, 10, '170,225,255', 41);
}
function surface(c, t, k, horizon = 860){
  c.fillStyle = lg(c, 0, 0, 0, horizon, [[0, '#9CC3D2'], [.7, '#D8E7EB'], [1, '#EEF3F2']]); c.fillRect(-300, -300, W + 600, horizon + 300);
  const sun = c.createRadialGradient(780, horizon - 260, 10, 780, horizon - 260, 380); sun.addColorStop(0, 'rgba(255,250,232,1)'); sun.addColorStop(.25, 'rgba(255,236,200,.6)'); sun.addColorStop(1, 'rgba(255,236,200,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, horizon);
  // icebergs
  [[120, 300, 210], [470, 180, 120], [900, 360, 250]].forEach(([x, w, h], i) => { const xx = x - k*40*(1 + i*.3); c.fillStyle = lg(c, 0, horizon - h, 0, horizon, [[0, '#FFFFFF'], [1, '#A9D3E0']]);
    c.beginPath(); c.moveTo(xx - w/2, horizon); c.lineTo(xx - w*.3, horizon - h*.7); c.lineTo(xx - w*.05, horizon - h); c.lineTo(xx + w*.2, horizon - h*.75); c.lineTo(xx + w/2, horizon); c.closePath(); T(c, 3, 'rgba(40,90,110,.5)');
    c.fillStyle = 'rgba(80,150,180,.35)'; c.beginPath(); c.moveTo(xx - w*.05, horizon - h); c.lineTo(xx + w*.2, horizon - h*.75); c.lineTo(xx + w/2, horizon); c.lineTo(xx + w*.05, horizon); c.closePath(); c.fill(); });
  c.fillStyle = lg(c, 0, horizon, 0, H, [[0, '#3E6F80'], [.25, '#1B4A5C'], [1, '#061A24']]); c.fillRect(-300, horizon, W + 600, H - horizon + 300);
  c.strokeStyle = 'rgba(220,240,245,.35)'; c.lineWidth = 3; const r = rng(3); for (let i = 0; i < 26; i++){ const y = horizon + 14 + Math.pow(r(), 1.6)*260, x = r()*W, w = 30 + r()*70; c.beginPath(); c.moveTo(x + Math.sin(t + i)*8, y); c.lineTo(x + w + Math.sin(t + i)*8, y); c.stroke(); }
}
const END = (c, t, k, v = .6) => { dust(c, t, 30, '210,240,255', 8); vig(c, v); grain(c); };

// ------------------------------------------------------------ props
function oldShip(c, x, y, s, t){
  c.save(); c.translate(x, y + Math.sin(t*1.4)*6); c.rotate(Math.sin(t*1.1)*.025); c.scale(s, s);
  c.fillStyle = '#5A3820'; c.beginPath(); c.moveTo(-260, -30); c.lineTo(250, -50); c.lineTo(200, 40); c.lineTo(-210, 40); c.closePath(); F(c);
  c.fillStyle = '#C9A15A'; c.fillRect(-230, -18, 440, 10);
  [-150, 0, 140].forEach((mx, i) => { c.fillStyle = '#3A2414'; c.fillRect(mx - 6, -330 + i*20, 12, 300 - i*20);
    [[-300 + i*20, 90], [-190 + i*20, 80], [-90 + i*10, 70]].forEach(([sy, sh], j) => { const w = 150 - j*26; c.fillStyle = '#EFE3C4'; c.beginPath(); c.moveTo(mx - w/2, sy); c.quadraticCurveTo(mx, sy + 14 + Math.sin(t*2 + i)*6, mx + w/2, sy); c.lineTo(mx + w/2 - 8, sy + sh); c.quadraticCurveTo(mx, sy + sh + 16, mx - w/2 + 8, sy + sh); c.closePath(); F(c); }); });
  c.fillStyle = '#B22234'; c.beginPath(); c.moveTo(146, -330); c.lineTo(206 + Math.sin(t*5)*6, -318); c.lineTo(146, -304); c.closePath(); c.fill();
  c.restore();
}
function researchBoat(c, x, y, s, t){
  c.save(); c.translate(x, y + Math.sin(t*1.6)*5); c.rotate(Math.sin(t*1.2)*.02); c.scale(s, s);
  c.fillStyle = '#EDEFF0'; c.beginPath(); c.moveTo(-320, -40); c.lineTo(330, -60); c.lineTo(270, 50); c.lineTo(-280, 50); c.closePath(); F(c);
  c.fillStyle = '#C8292B'; c.beginPath(); c.moveTo(-300, 8); c.lineTo(310, -4); c.lineTo(296, 22); c.lineTo(-292, 30); c.closePath(); c.fill();
  c.fillStyle = '#F6F6F2'; c.beginPath(); c.roundRect(-80, -190, 230, 150, 12); F(c);
  c.fillStyle = '#2B4A5A'; for (let i = 0; i < 4; i++) c.fillRect(-60 + i*50, -165, 34, 28);
  c.fillStyle = '#3A3A3A'; c.fillRect(-250, -230, 12, 190); c.strokeStyle = '#3A3A3A'; c.lineWidth = 8; c.beginPath(); c.moveTo(-244, -228); c.lineTo(-120, -120); c.stroke();
  c.strokeStyle = 'rgba(30,30,30,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-120, -120); c.lineTo(-120 + Math.sin(t)*6, 260); c.stroke();
  c.restore();
}
function treeRings(c, x, y, R, t){
  c.save(); c.translate(x, y);
  c.fillStyle = '#5A3A1E'; c.beginPath(); c.ellipse(0, 0, R + 34, R*.92 + 30, 0, 0, TAU); F(c);
  c.fillStyle = lg(c, -R, -R, R, R, [[0, '#E8C793'], [1, '#C79A5F']]); c.beginPath(); c.ellipse(0, 0, R, R*.92, 0, 0, TAU); F(c);
  c.strokeStyle = 'rgba(110,64,26,.65)'; for (let i = 1; i < 16; i++){ c.lineWidth = 2 + (i % 3); c.beginPath(); c.ellipse(Math.sin(i)*4, Math.cos(i*1.3)*3, R*i/16, R*.92*i/16, 0, 0, TAU); c.stroke(); }
  c.strokeStyle = 'rgba(70,40,16,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-R*.1, -R*.2); c.lineTo(R*.6, -R*.7); c.stroke();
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
  if (label){ c.font = '900 46px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 8; c.strokeText(label, 0, 112); c.fillText(label, 0, 112); }
  c.restore();
}
function usFlag(c, x, y, s, t){ // the 13-star 1776-style flag, waving
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#5A3A20'; c.fillRect(-8, -20, 12, 320);
  const w = 260, h = 170;
  for (let i = 0; i < 13; i++){ c.fillStyle = i % 2 ? '#F4F1E8' : '#B22234'; c.beginPath(); for (let j = 0; j <= 10; j++){ const xx = j*w/10, yy = i*h/13 + Math.sin(t*4 + j*.7)*6*(j/10); if (!j) c.moveTo(xx, yy); else c.lineTo(xx, yy); } for (let j = 10; j >= 0; j--){ const xx = j*w/10, yy = (i + 1)*h/13 + Math.sin(t*4 + j*.7)*6*(j/10); c.lineTo(xx, yy); } c.closePath(); c.fill(); }
  c.fillStyle = '#3C3B6E'; c.fillRect(0, 0, w*.42, h*7/13 + 1); c.fillStyle = '#fff'; for (let i = 0; i < 13; i++){ const a = i/13*TAU; c.beginPath(); c.arc(w*.21 + Math.cos(a)*30, h*3.5/13 + Math.sin(a)*30, 4.5, 0, TAU); c.fill(); }
  c.strokeStyle = OUTL; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  c.restore();
}
function cake(c, x, y, s, t, p){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#F2D9E6'; c.beginPath(); c.roundRect(-200, -60, 400, 140, 18); T(c, 5); c.fillStyle = '#FBEFF5'; c.beginPath(); c.roundRect(-150, -170, 300, 120, 16); T(c, 5);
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
function whaleSil(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#20394A'; c.beginPath(); c.moveTo(220, 0); c.bezierCurveTo(200, -110, -60, -120, -200, -30); c.lineTo(-300, -90); c.lineTo(-280, 0); c.lineTo(-300, 80); c.lineTo(-200, 30); c.bezierCurveTo(-60, 100, 200, 90, 220, 0); c.closePath(); T(c, 4); c.restore(); }
function tortoiseSil(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#3B4A2E'; c.beginPath(); c.ellipse(0, -60, 170, 110, 0, Math.PI, TAU); c.closePath(); T(c, 4);
  c.fillStyle = '#5B5E3E'; c.beginPath(); c.ellipse(205, -40, 55, 38, 0, 0, TAU); T(c, 4); [-110, 100].forEach(lx => { c.beginPath(); c.roundRect(lx - 25, -64, 50, 64, 12); T(c, 4); }); c.restore(); }
function crown(c, x, y, s, t){ c.save(); c.translate(x, y + Math.sin(t*2)*6); c.scale(s, s); c.fillStyle = '#FFC72C'; c.beginPath(); c.moveTo(-80, 40); c.lineTo(-90, -40); c.lineTo(-45, 0); c.lineTo(0, -60); c.lineTo(45, 0); c.lineTo(90, -40); c.lineTo(80, 40); c.closePath(); T(c, 6, '#2A1B10'); c.fillStyle = '#E0473A'; c.beginPath(); c.arc(0, 15, 12, 0, TAU); c.fill(); c.restore(); }
function circleInset(c, x, y, r, draw){
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.fillStyle = '#0B2A38'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); draw(); c.restore();
  c.strokeStyle = '#000'; c.lineWidth = 30; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = GOLDC; c.lineWidth = 16; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
}
const cool = (c, a = .18) => { c.fillStyle = `rgba(4,22,34,${a})`; c.fillRect(0, 0, W, H); };

// =========================================================== SCENES (one per idea of the voice)
// 0–1.5 s "This shark was swimming…": the face fills the frame, crash zoom handled by the shot's zoom
S.gHook = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 200, floorY: 1720});
  gShark(c, {x: 540 - 372*1.25 + 40, y: 980 + 30*1.25, s: 1.25, t: t*1.6, eyeX: .55});
  END(c, t, k, .55);
};
// "…before the United States existed": an 18th-century ship above, the same shark below
S.g1776 = (c, t, lt, k) => {
  surface(c, t, k, 760);
  oldShip(c, 560 - k*40, 760, .95, t);
  c.save(); c.beginPath(); c.rect(0, 800, W, H); c.clip(); c.fillStyle = lg(c, 0, 800, 0, H, [[0, 'rgba(40,110,140,.0)'], [1, 'rgba(2,14,22,.6)']]); c.fillRect(0, 800, W, H);
  rays(c, t, 600, 780, 6, 1200, {a0: 1.35, da: .08, alpha: .12, col: ICE}); gShark(c, {x: 470 + k*90, y: 1110, s: .62, t, eyeX: .6}); c.restore();
  bigText(c, '1776', 540, 330, 260, GOLDC, pop2(lt, .12, .3));
  END(c, t, k, .5);
};
S.gName = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 170});
  gShark(c, {x: 560 - k*60, y: 1000, s: .82, t, eyeX: .6});
  bigText(c, 'GREENLAND', 540, 430, 170, '#F2FAFF', pop2(lt, .08, .28));
  bigText(c, 'SHARK', 540, 600, 170, GOLDC, pop2(lt, .22, .28));
  END(c, t, k);
};
S.gBlind = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floor: false});
  gShark(c, {x: 540 - 372*2.6, y: 900 + 30*2.6, s: 2.6, t: t*.5, eyeX: .95});
  // the cloudy eye, outlined
  c.save(); c.strokeStyle = `rgba(${ICE},.9)`; c.lineWidth = 6; c.setLineDash([4, 14]); c.lineCap = 'round'; c.beginPath(); c.arc(540, 900, 120 + Math.sin(t*3)*6, 0, TAU); c.stroke(); c.restore();
  tag(c, 'ALMOST BLIND', 540, 470, 540, 760, ICE, ease((lt - .1)/.3));
  END(c, t, k, .65);
};
S.gDrift = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 300, floorY: 1600});
  gShark(c, {x: 260 + lt*120, y: 1040 + Math.sin(t*.9)*16, s: .5, t: t*.7, eyeX: .7});
  tag(c, 'ARCTIC', 820, 560, 820, 330, ICE, ease((lt - .3)/.3));
  END(c, t, k);
};
S.gWonder = (c, t, lt, k, s, X, mp) => {
  arctic(c, t, k, {iceY: 160});
  gShark(c, {x: 720 - lt*60, y: 620, s: .5, t, flip: true, alpha: .9});
  const q = pop2(lt, .2, .25); if (lt > .2){ c.save(); c.translate(780, 1040); c.scale(q, q); c.rotate(Math.sin(t*2)*.06); bigText(c, '?', 0, 0, 300, GOLDC); c.restore(); }
  mauIn(c, 340, 1150, 1.45, MP(mp, t));
  END(c, t, k);
};
S.gRings = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floorY: 1720}); cool(c, .25);
  treeRings(c, 540, 860, 300, t);
  tag(c, 'TREE RINGS', 540, 360, 540, 560, '255,205,120', ease((lt - .05)/.25));
  if (lt > .45){ const p = ease((lt - .45)/.2); c.save(); c.globalAlpha = p; cross(c, 540, 860, 230*p, '#E8342F', 34); c.restore(); }
  END(c, t, k);
};
S.gNoBones = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#06202C'], [1, '#020A10']]); c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(120,220,255,.08)'; c.lineWidth = 2; for (let x = 0; x < W; x += 60){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 60){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  gShark(c, {x: 560, y: 920, s: .78, t, xray: true});
  const sy = 600 + ((lt*700) % 700); c.fillStyle = 'rgba(160,235,255,.12)'; c.fillRect(0, sy, W, 40);
  tag(c, 'NO BONES', 540, 470, 560, 760, '120,220,255', ease((lt - .1)/.3));
  if (lt > .55){ const p = ease((lt - .55)/.2); c.save(); c.globalAlpha = p; cross(c, 880, 470, 70*p, '#E8342F', 24); c.restore(); }
  END(c, t, k, .5);
};
S.g2016 = (c, t, lt, k, s, X, mp) => {
  surface(c, t, k, 980);
  researchBoat(c, 560 - k*50, 990, .95, t);
  mauIn(c, 610 - k*50, 875, .3, MP(mp, t));
  bigText(c, '2016', 540, 380, 300, GOLDC, pop2(lt, .1, .3));
  END(c, t, k, .5);
};
S.gLookEye = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floor: false});
  gShark(c, {x: 540 - 372*1.4, y: 960 + 30*1.4, s: 1.4, t: t*.6, eyeX: .8, glow: ease(lt/.8)});
  const p = ease((lt - .15)/.35); if (p > 0) circleInset(c, 540, 960, 70 + 150*p, () => { gShark(c, {x: 540 - 372*5, y: 960 + 30*5, s: 5, t: t*.4, eyeX: .8, glow: 1}); });
  END(c, t, k, .6);
};
function eyeCut(c, t, lt, core){
  const cx = 540, cy = 860, R = 360;
  c.fillStyle = '#1A1916'; c.beginPath(); c.arc(cx, cy, R + 40, 0, TAU); F(c);
  c.fillStyle = lg(c, cx - R, cy - R, cx + R, cy + R, [[0, '#4E5A5C'], [1, '#22292B']]); c.beginPath(); c.arc(cx, cy, R, 0, TAU); F(c);
  c.strokeStyle = `rgba(${ICE},.6)`; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, R - 10, -.9, .9); c.stroke();                // cornea edge
  c.fillStyle = 'rgba(236,222,170,.85)'; c.beginPath(); c.ellipse(cx + 40, cy, 170, 210, 0, 0, TAU); T(c, 4, 'rgba(60,40,10,.6)');   // lens
  const pul = .85 + .15*Math.sin(t*4);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(cx + 40, cy, 0, cx + 40, cy, 160*pul); g.addColorStop(0, `rgba(255,210,110,${.75*core})`); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(cx - 200, cy - 220, 480, 440); c.restore();
  c.fillStyle = `rgba(255,205,110,${core})`; c.beginPath(); c.ellipse(cx + 40, cy, 64, 80, 0, 0, TAU); c.fill();
}
S.gLens = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floor: false}); cool(c, .2);
  eyeCut(c, t, lt, ease((lt - .6)/.4));
  tag(c, 'LENS', 860, 360, 680, 700, ICE, ease((lt - .1)/.3));
  tag(c, 'CORE', 260, 1290, 560, 900, '255,205,120', ease((lt - .7)/.3));
  END(c, t, k, .55);
};
S.gBirth = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floor: false}); cool(c, .2);
  eyeCut(c, t, lt, 1);
  // a tiny pup inside the glowing core: the core formed before it was born
  const p = ease((lt - .1)/.4); c.save(); c.translate(580, 860); c.scale(p, p); gShark(c, {x: 0, y: 0, s: .11, t: t*2, eyeX: 0}); c.restore();
  tag(c, 'BEFORE BIRTH', 540, 330, 580, 740, '255,205,120', ease((lt - .2)/.3));
  END(c, t, k, .55);
};
S.gCapsule = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 150, floorY: 1720});
  const p = pop2(lt, .05, .3); c.save(); c.translate(540, 880); c.scale(p, p); c.rotate(Math.sin(t*.8)*.03);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, 330); g.addColorStop(0, 'rgba(255,205,110,.5)'); g.addColorStop(1, 'rgba(255,205,110,0)'); c.fillStyle = g; c.fillRect(-330, -330, 660, 660); c.restore();
  clockFace(c, 0, 0, 140, t, 6);
  c.fillStyle = 'rgba(200,240,255,.28)'; c.beginPath(); c.roundRect(-250, -290, 500, 580, 50); c.fill(); c.strokeStyle = 'rgba(230,250,255,.85)'; c.lineWidth = 8; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.roundRect(-220, -260, 60, 300, 30); c.fill(); c.beginPath(); c.roundRect(150, 60, 40, 160, 20); c.fill();
  c.restore();
  tag(c, 'TIME CAPSULE', 540, 360, 540, 580, ICE, ease((lt - .2)/.3));
  END(c, t, k);
};
S.gLab = (c, t, lt, k, s, X, mp) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#123A48'], [.6, '#0A2430'], [1, '#04121A']]); c.fillRect(0, 0, W, H);
  rays(c, t, 300, -60, 5, 1900, {a0: 1.25, da: .1, alpha: .1, col: ICE});
  c.fillStyle = '#26404C'; c.fillRect(0, 1180, W, 40); c.fillStyle = lg(c, 0, 1220, 0, H, [[0, '#1A2E38'], [1, '#08141A']]); c.fillRect(0, 1220, W, H);
  // the machine with a screen
  c.fillStyle = '#D9DEE0'; c.beginPath(); c.roundRect(80, 760, 420, 420, 20); F(c);
  c.fillStyle = '#0B1A22'; c.beginPath(); c.roundRect(110, 790, 360, 240, 12); c.fill();
  c.strokeStyle = '#6BE3A0'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 30; i++){ const x = 130 + i*11, y = 990 - Math.min(lt/1.2, 1)*i*5 - Math.sin(i*.9 + t*4)*8; if (x > 130 + Math.min(lt/1.2, 1)*330) break; if (!i) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
  c.fillStyle = '#E8342F'; c.beginPath(); c.arc(150, 1080, 16, 0, TAU); c.fill(); c.fillStyle = '#6BE3A0'; c.beginPath(); c.arc(200, 1080, 16, 0, TAU); c.fill();
  atom(c, 300, 520, 1, t, 'C-14');
  mauIn(c, 790, 1030, 1.25, MP(mp, t));
  tag(c, 'RADIOCARBON', 760, 360, 420, 470, ICE, ease((lt - .2)/.3));
  END(c, t, k, .55);
};
S.g28 = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 120, floorY: 1760}); cool(c, .3);
  for (let i = 0; i < 28; i++){ const col = i % 4, row = Math.floor(i/4), at = .05 + i*.03; if (lt < at) continue; const p = pop2(lt, at, .15);
    c.save(); c.translate(150 + col*260, 500 + row*130); c.scale(p, p); gShark(c, {x: 0, y: 0, s: .17, t: t + i, eyeX: .6, ph: i}); c.restore(); }
  bigText(c, '28', 540, 300, 260, GOLDC, pop2(lt, .9, .25));
  END(c, t, k, .55);
};
S.gSize = (c, t, lt, k, s, X, mp) => {
  arctic(c, t, k, {iceY: 170, floorY: 1700});
  gShark(c, {x: 560, y: 960, s: .74, t, eyeX: .6});
  const x0 = 560 - 690*.74, x1 = 560 + 508*.74, p = ease((lt - .5)/.7), y = 690;
  if (p > 0){ c.save(); c.strokeStyle = 'rgba(255,225,170,.95)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + (x1 - x0)*p, y); c.stroke();
    for (const xx of [x0, x0 + (x1 - x0)*p]){ c.beginPath(); c.moveTo(xx, y - 26); c.lineTo(xx, y + 26); c.stroke(); } c.restore(); }
  bigText(c, '5+ METERS', 540, 560, 130, '#FFFFFF', pop2(lt, 1.1, .25));
  mauIn(c, 860, 1310, .62, MP(mp, t));
  END(c, t, k);
};
S.g400 = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 150, floorY: 1720});
  gShark(c, {x: 560 - k*40, y: 1090, s: .6, t, eyeX: .6});
  const n = Math.round(400*easeOut(lt/1.1));
  bigText(c, '~' + n, 540, 450, 300, GOLDC, 1);
  bigText(c, 'YEARS OLD', 540, 650, 120, '#FFFFFF', pop2(lt, .3, .25));
  END(c, t, k);
};
S.gPlusMinus = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floorY: 1740}); cool(c, .25);
  bigText(c, '400', 540, 760, 260, '#FFFFFF', 1);
  const p = ease((lt - .15)/.4); bigText(c, '−120', 540 - 330*p, 1010, 130, '#7FD3F5', p); bigText(c, '+120', 540 + 330*p, 1010, 130, '#7FD3F5', p);
  if (p > 0){ arrow(c, 440, 1010, 440 - 120*p, 1010, 'rgba(127,211,245,.9)', 10, 34); arrow(c, 640, 1010, 640 + 120*p, 1010, 'rgba(127,211,245,.9)', 10, 34); }
  gShark(c, {x: 560, y: 440, s: .38, t, eyeX: .6, alpha: .9});
  END(c, t, k);
};
S.gRange = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floorY: 1760}); cool(c, .3);
  const x = v => 120 + (v - 200)/350*840, y = 860;
  c.strokeStyle = 'rgba(230,245,255,.85)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x(200), y); c.lineTo(x(550), y); c.stroke();
  for (let v = 200; v <= 550; v += 50){ c.lineWidth = 4; c.beginPath(); c.moveTo(x(v), y - 16); c.lineTo(x(v), y + 16); c.stroke(); }
  const p1 = ease((lt - .1)/.4), p2 = ease((lt - .9)/.6), a = 270, b = 270 + (500 - 270)*p2;
  if (p1 > 0){ c.fillStyle = `rgba(255,199,44,${.35*p1})`; c.beginPath(); c.roundRect(x(a), y - 60, Math.max(8, x(b) - x(a)), 120, 20); c.fill(); }
  bigText(c, '270', x(270), y - 160, 110, GOLDC, pop2(lt, .1, .25)); if (lt > .9) bigText(c, '500', x(500), y - 160, 110, GOLDC, pop2(lt, .9 + .6, .25));
  if (lt > .5){ const q = pop2(lt, .5, .25); c.save(); c.translate(x(400), y + 170); c.scale(q, q); gShark(c, {x: 0, y: 0, s: .22, t, eyeX: .6}); c.restore(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x(400), y + 70); c.lineTo(x(400) - 18, y + 100); c.lineTo(x(400) + 18, y + 100); c.closePath(); c.fill(); }
  bigText(c, 'YEARS', 540, 420, 120, '#FFFFFF', 1);
  END(c, t, k);
};
S.gUSA = (c, t, lt, k) => {
  surface(c, t, k, 1280); cool(c, .1);
  const x = v => 140 + (v - 1720)/80*800, y = 1000;
  c.strokeStyle = '#17110C'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x(1720), y); c.lineTo(x(1800), y); c.stroke();
  c.strokeStyle = '#F4F1E8'; c.lineWidth = 6; c.beginPath(); c.moveTo(x(1720), y); c.lineTo(x(1800), y); c.stroke();
  // lowest guess: born in the 1740s
  const p1 = pop2(lt, .1, .25); c.save(); c.translate(x(1742), y - 160); c.scale(p1, p1); gShark(c, {x: 0, y: 0, s: .2, t: t*1.5, eyeX: .5}); c.restore();
  bigText(c, '1740s', x(1742), y + 110, 90, GOLDC, p1);
  // 1776
  const p2 = pop2(lt, .9, .25); if (lt > .9){ usFlag(c, x(1776) - 10, y - 330, .9*p2, t); bigText(c, '1776', x(1776) + 60, y + 110, 90, '#FFFFFF', p2); }
  if (lt > 1.4){ const p3 = ease((lt - 1.4)/.4); arrow(c, x(1776) - 20, y - 60, x(1776) - 20 - (x(1776) - x(1742) - 80)*p3, y - 60, GOLDC, 12, 40); }
  tag(c, 'LOWEST GUESS', 360, 400, x(1742), 690, '255,205,120', ease((lt - .2)/.3));
  END(c, t, k, .45);
};
S.gTwist = (c, t, lt, k) => {
  arctic(c, t, k, {ice: false, floor: false});
  gShark(c, {x: 540 - 372*1.9, y: 920 + 30*1.9, s: 1.9, t: t*.5, eyeX: .7, smirk: true});
  END(c, t, k, .7);
};
S.gBabies = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 170, floorY: 1700});
  gShark(c, {x: 520 - lt*30, y: 860, s: .6, t, eyeX: .6});
  for (let i = 0; i < 3; i++){ const at = .3 + i*.2; if (lt < at) continue; const p = pop2(lt, at, .2); c.save(); c.translate(300 + i*120 - lt*30, 1130 + i*40 + Math.sin(t*3 + i)*10); c.scale(p, p); gShark(c, {x: 0, y: 0, s: .14, t: t*2.4, eyeX: .3, ph: i}); c.restore(); }
  tag(c, 'FIRST BABIES', 760, 420, 460, 700, '255,205,120', ease((lt - .1)/.3));
  END(c, t, k);
};
S.g150 = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 150, floorY: 1720}); cool(c, .2);
  cake(c, 540, 1080, 1.35, t, ease((lt - .1)/.6));
  bigText(c, '~150', 540, 470, 280, GOLDC, pop2(lt, .2, .25));
  bigText(c, 'YEARS OLD', 540, 670, 110, '#FFFFFF', pop2(lt, .35, .25));
  END(c, t, k);
};
S.gPodium = (c, t, lt, k) => {
  arctic(c, t, k, {iceY: 130, floor: false}); cool(c, .2);
  const by = 1330, p = ease(lt/.5);
  podium(c, 540, by, 300, 360*p, '#E8B83A', '1'); podium(c, 220, by, 280, 230*p, '#8FA3AE', '2'); podium(c, 860, by, 280, 170*p, '#A87C52', '3');
  if (lt > .3){ const q = pop2(lt, .3, .25); c.save(); c.translate(220, by - 230*p - 70); c.scale(q, q); whaleSil(c, 0, 0, .42); c.restore(); c.save(); c.translate(860, by - 170*p - 10); c.scale(q, q); tortoiseSil(c, 0, 0, .5); c.restore(); }
  if (lt > .5){ const q = pop2(lt, .5, .25); c.save(); c.translate(540, by - 360*p - 90); c.scale(q, q); gShark(c, {x: 30, y: 0, s: .26, t, eyeX: .6}); c.restore(); crown(c, 560, by - 360*p - 210, q, t); }
  bigText(c, 'OLDEST', 540, 380, 190, GOLDC, pop2(lt, .7, .25));
  bigText(c, 'VERTEBRATE', 540, 560, 120, '#FFFFFF', pop2(lt, .85, .25));
  END(c, t, k, .55);
};
S.gEnd = (c, t, lt, k, s, X, mp) => {
  arctic(c, t, k, {iceY: 200, floorY: 1720});
  gShark(c, {x: 900 - lt*120, y: 640, s: .55, t, flip: true, eyeX: .6});
  mauIn(c, 380, 1080, 1.5, MP(mp, t));
  hourglass(c, 860, 1120, .9, t, clamp(lt/3));
  END(c, t, k);
};
S.gThumb = (c, t, lt, k) => { // HB thumbnail format: flat teal, big comic shark, yellow claim
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#14796E'], [.55, '#0E6159'], [1, '#093F3C']]); c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1150, 60, 540, 1150, 820); g.addColorStop(0, 'rgba(140,230,220,.35)'); g.addColorStop(1, 'rgba(140,230,220,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.10)'; for (let y = 0; y < H; y += 26) for (let x = (y/26 % 2)*13; x < W; x += 26){ c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d');
  gShark(q, {x: 560, y: 1180, s: 1.0, t: 1, eyeX: .5, smirk: true, rot: -.08});
  const sil = document.createElement('canvas'); sil.width = W; sil.height = H; const z = sil.getContext('2d'); z.drawImage(o, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#000'; z.fillRect(0, 0, W, H);
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 18; for (let i = 0; i < 24; i++){ const a = i/24*TAU; c.drawImage(sil, Math.cos(a)*11, Math.sin(a)*11); } c.restore(); c.drawImage(o, 0, 0);
  circleInset(c, 820, 1620, 200, () => { c.fillStyle = '#0B3A3A'; c.fillRect(600, 1400, 440, 440); usFlag(c, 690, 1520, .95, 1); });
  arrow(c, 640, 1420, 720, 1500, GOLDC, 22, 62);
  bigText(c, '400 YEARS', 540, 230, 300, GOLDC);
  bigText(c, 'OLD!', 540, 500, 300, GOLDC);
  grain(c);
};

Object.assign(ANI.scenes, S);
window.GSHARK = {gShark, arctic, surface};
})();
