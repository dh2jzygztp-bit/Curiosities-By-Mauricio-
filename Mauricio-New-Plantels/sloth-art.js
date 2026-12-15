'use strict';
// =====================================================================
//  SLOTH ART: sloth, jaguar, harpy eagle, anaconda, moths + the scenes of the sloth short.
//  Same illustrated-documentary look as animals.js (outline + grunge texture + light shafts).
//  Mauricio is drawn INTO the scenes with mauIn(): same teal shade, warm rim light and shadow.
// =====================================================================
(function(){
const {W, H, TAU, rng} = FX;
const {lg, F, T, texPat, limb, rays, dust, bokeh, fog, vig, grain, tealBg, forest, fgFrame, litter, tag, arrow, cross, pop2, blinkAt, GOLD, OUTL} = ANI.H;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => { u = clamp(u); return u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2; };
const S = {};

// ------------------------------------------------------------ Mauricio integrated in the scene
let MC = null;
function mauIn(c, x, y, sc, mp, o = {}){
  if (!MC){ MC = document.createElement('canvas'); MC.width = 1300; MC.height = 1500; }
  const g = MC.getContext('2d'); g.clearRect(0, 0, 1300, 1500); g.save();
  MAU.mauBust(g, 650, 600, sc, {...mp, headY:0, prop:o.prop});
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(0, 0, 1300, 1500); gr.addColorStop(0, 'rgba(255,205,120,.16)'); gr.addColorStop(.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(3,26,36,.4)');
  g.fillStyle = gr; g.fillRect(0, 0, 1300, 1500);
  g.fillStyle = o.tint || 'rgba(20,90,100,.06)'; g.fillRect(0, 0, 1300, 1500);
  g.restore();
  c.save();
  c.shadowColor = 'rgba(255,205,120,.9)'; c.shadowOffsetX = -5; c.shadowOffsetY = -3; c.shadowBlur = 0;
  c.drawImage(MC, x - 650, y - 600); c.restore();
}
const safariHat = cc => { // drawn in Mauricio's head space (head centre = 0,0)
  cc.save(); cc.scale(.62, .62); cc.translate(0, 20); cc.fillStyle = '#C9A15A'; cc.strokeStyle = '#1A0E06'; cc.lineWidth = 9; cc.lineJoin = 'round';
  cc.beginPath(); cc.ellipse(0, -150, 250, 52, 0, 0, TAU); cc.fill(); cc.stroke();
  cc.beginPath(); cc.moveTo(-150, -150); cc.bezierCurveTo(-150, -300, 150, -300, 150, -150); cc.closePath(); cc.fill(); cc.stroke();
  cc.fillStyle = '#7A5A2A'; cc.fillRect(-150, -176, 300, 28); cc.restore();
};

// ------------------------------------------------------------ claws
function claws(c, x, y, ang, len, n = 3, spread = .34){
  c.fillStyle = '#EAD9B2';
  for (let i = 0; i < n; i++){ const a = ang + (i - (n - 1)/2)*spread, nx = Math.cos(a + 1.57), ny = Math.sin(a + 1.57);
    c.beginPath(); c.moveTo(x + nx*10, y + ny*10); c.quadraticCurveTo(x + Math.cos(a)*len*.6 + nx*10, y + Math.sin(a)*len*.6 + ny*10, x + Math.cos(a + .35)*len, y + Math.sin(a + .35)*len);
    c.quadraticCurveTo(x + Math.cos(a)*len*.5 - nx*10, y + Math.sin(a)*len*.5 - ny*10, x - nx*10, y - ny*10); c.closePath(); F(c); }
}
function furTufts(c, cx, cy, rx, ry, n, len, seed, fill, from = 0, to = TAU){
  const r = rng(seed); c.fillStyle = fill;
  for (let i = 0; i < n; i++){ const a = from + (to - from)*i/n + r()*.1, px = cx + Math.cos(a)*rx, py = cy + Math.sin(a)*ry, L = len*(.6 + r()*.8), w = 26 + r()*12;
    c.beginPath(); c.moveTo(px - Math.sin(a)*w, py + Math.cos(a)*w); c.lineTo(px + Math.cos(a)*L + Math.sin(a)*4, py + Math.sin(a)*L); c.lineTo(px + Math.sin(a)*w, py - Math.cos(a)*w); c.closePath(); F(c); }
}

// ------------------------------------------------------------ the sloth (front view)
//  o: x y s t pose('hang'|'climb'|'crawl'|'eat'|'idle') blink scared(0..1) algae(0..1) chew hat rot flip
function sloth(c, o = {}){
  const t = o.t || 0, sc = o.s || 1, pose = o.pose || 'hang', fear = o.scared ?? .35, alg = o.algae || 0, sw = Math.sin(t*(o.rate || 1.4));
  c.save(); c.translate(o.x || 0, o.y || 0); c.scale((o.flip ? -1 : 1)*sc, sc); if (o.rot) c.rotate(o.rot);
  const br = Math.sin(t*2.2)*4;
  const fur = lg(c, 0, -140, 0, 280, [[0, '#B59E78'], [.5, '#85704E'], [1, '#4E3E2A']]);
  const furL = lg(c, -200, 0, 200, 0, [[0, '#9A845E'], [1, '#6A573B']]);
  let aL, aR, lL, lR;
  if (pose === 'hang'){ aL = [[-110, -90], [-190, -260], [-160, -430]]; aR = [[110, -90], [190, -260], [160, -430]]; lL = [[-80, 190], [-190, 120], [-150, -10]]; lR = [[80, 190], [190, 120], [150, -10]]; }
  else if (pose === 'climb'){ const a = sw*70; aL = [[-110, -90], [-200, -230 + a], [-150, -400 + a]]; aR = [[110, -90], [200, -180 - a], [150, -330 - a]]; lL = [[-80, 190], [-170, 300 - a*.5], [-120, 400 - a*.5]]; lR = [[80, 190], [170, 280 + a*.5], [120, 390 + a*.5]]; }
  else if (pose === 'crawl'){ const a = sw*34; aL = [[-110, -60], [-250, 10 + a], [-300, 150 + a]]; aR = [[110, -60], [250, 10 - a], [300, 150 - a]]; lL = [[-80, 190], [-170, 250], [-200, 330 - a*.4]]; lR = [[80, 190], [170, 250], [200, 330 + a*.4]]; }
  else if (pose === 'eat'){ aL = [[-110, -80], [-210, 40], [-190, 170]]; aR = [[110, -80], [190, -60], [70, -190 + sw*12]]; lL = [[-80, 190], [-170, 250], [-190, 330]]; lR = [[80, 190], [170, 250], [190, 330]]; }
  else { aL = [[-110, -80], [-210, 50], [-190, 190]]; aR = [[110, -80], [210, 50], [190, 190]]; lL = [[-80, 190], [-170, 250], [-190, 330]]; lR = [[80, 190], [170, 250], [190, 330]]; }
  [lL, lR].forEach(P => limb(c, P, [96, 76, 52], furL));
  [lL, lR].forEach(P => claws(c, P[2][0], P[2][1], Math.atan2(P[2][1] - P[1][1], P[2][0] - P[1][0]), 62));
  c.fillStyle = fur; c.beginPath(); c.ellipse(0, 40 + br*.3, 170, 245, 0, 0, TAU); F(c);
  furTufts(c, 0, 40, 170, 245, 40, 24, 11, '#7A6645');
  c.fillStyle = lg(c, 0, -100, 0, 250, [[0, '#CDB991'], [1, '#9A8662']]); c.beginPath(); c.ellipse(0, 70, 100, 170, 0, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.ellipse(0, 40, 170, 245, 0, 0, TAU); c.clip(); c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(120, 120, 180, 250, 0, 0, TAU); c.fill();
  if (alg > 0){ const r = rng(8); c.fillStyle = 'rgba(96,190,70,.55)'; for (let i = 0; i < 40*alg; i++){ c.beginPath(); c.ellipse((r() - .5)*320, -120 + r()*330, 20 + r()*34, 10 + r()*18, r()*3, 0, TAU); c.fill(); } }
  c.restore();
  [aL, aR].forEach(P => limb(c, P, [92, 72, 50], fur));
  [aL, aR].forEach(P => claws(c, P[2][0], P[2][1], Math.atan2(P[2][1] - P[1][1], P[2][0] - P[1][0]), 70));
  if (o.hand) o.hand(c, pose === 'eat' ? aR[2] : aL[2]);
  c.save(); c.translate(0, -250 + br*.5); c.rotate(Math.sin(t*1.3)*.04 + (o.tilt || 0));
  c.fillStyle = lg(c, 0, -130, 0, 120, [[0, '#BBA57F'], [1, '#8B7650']]); c.beginPath(); c.ellipse(0, 0, 152, 128, 0, 0, TAU); F(c);
  furTufts(c, 0, 0, 152, 128, 26, 22, 5, '#9A855F', Math.PI*1.05, Math.PI*1.95);
  c.fillStyle = '#E6D8B8'; c.beginPath(); c.ellipse(0, 12, 108, 92, 0, 0, TAU); c.fill();
  for (const sd of [-1, 1]){
    c.fillStyle = '#3A2A1C'; c.beginPath(); c.moveTo(sd*30, -22); c.quadraticCurveTo(sd*70, -52, sd*108, -6); c.quadraticCurveTo(sd*130, 40, sd*118, 72); c.quadraticCurveTo(sd*84, 30, sd*40, 22); c.closePath(); c.fill();
    const bl = o.blink ?? blinkAt(t + (o.ph || 0)); const eh = (20 + fear*8)*(1 - bl) + 1.5;
    c.fillStyle = '#F4EEDD'; c.beginPath(); c.ellipse(sd*50, -2, 22 + fear*5, eh, 0, 0, TAU); c.fill();
    c.fillStyle = '#1A0E08'; c.beginPath(); c.ellipse(sd*50 + Math.sin(t*.7)*4, -2, 10 - fear*3, Math.min(11, eh), 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(sd*50 + 4, -7, 3.5, 0, TAU); c.fill();
    if (o.smug){ const rx = 22 + fear*5 + 3; c.save(); c.beginPath(); c.ellipse(sd*50, -2, rx, eh + 3, 0, 0, TAU); c.clip(); c.fillStyle = '#4A3624'; c.fillRect(sd*50 - 40, -2 - eh - 6, 80, eh*.95 + 6); c.restore(); c.strokeStyle = '#1E120A'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(sd*50 - rx, -2 - eh*.04); c.lineTo(sd*50 + rx, -2 - eh*.04); c.stroke(); }
    c.strokeStyle = '#2A1B10'; c.lineWidth = 5; c.beginPath(); if (o.smug){ c.lineWidth = 8; if (sd < 0){ c.moveTo(-26, -34); c.quadraticCurveTo(-60, -50, -90, -34); } else { c.moveTo(26, -52); c.quadraticCurveTo(60, -86, 92, -54); } } else if (o.smile){ c.lineWidth = 7; c.moveTo(sd*24, -50); c.quadraticCurveTo(sd*58, -72, sd*90, -46); } else if (o.worry){ c.lineWidth = 7; c.moveTo(sd*24, -66); c.lineTo(sd*88, -38); } else { c.moveTo(sd*26, -38 - fear*6); c.lineTo(sd*84, -22 - fear*16); } c.stroke();
  }
  c.fillStyle = '#2A1B10'; c.beginPath(); c.ellipse(0, 34, 22, 14, 0, 0, TAU); c.fill();
  if (o.smug){ c.strokeStyle = '#2A1B10'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-50, 70); c.quadraticCurveTo(0, 82, 46, 62); c.quadraticCurveTo(66, 52, 70, 38); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-50, 70); c.lineTo(-58, 66); c.stroke(); c.fillStyle = 'rgba(255,120,120,.35)'; for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(sd*84, 52, 22, 13, 0, 0, TAU); c.fill(); } }
  else if (o.smile){ c.strokeStyle = '#2A1B10'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-56, 56); c.quadraticCurveTo(0, 104, 56, 56); c.stroke(); c.lineWidth = 5; for (const sd of [-1, 1]){ c.beginPath(); c.moveTo(sd*56, 56); c.lineTo(sd*66, 48); c.stroke(); } c.fillStyle = 'rgba(255,120,120,.35)'; for (const sd of [-1, 1]){ c.beginPath(); c.ellipse(sd*84, 52, 22, 13, 0, 0, TAU); c.fill(); } }
  if (o.worry){ c.fillStyle = '#4A1216'; c.strokeStyle = '#2A1B10'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 78, 26, 34, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#C9484F'; c.beginPath(); c.ellipse(0, 92, 16, 12, 0, 0, TAU); c.fill(); }
  c.strokeStyle = '#3A2A1C'; c.lineWidth = 5; c.lineCap = 'round'; if (!o.worry && !o.smile && !o.smug) c.beginPath();
  const ch = o.scream ? o.scream : o.chew ? Math.abs(Math.sin(t*7))*14 : 0; if (!o.worry && !o.smile && !o.smug){ c.moveTo(-34, 58); c.quadraticCurveTo(0, 74 + ch, 34, 58); c.stroke(); }
  if (ch > 3){ c.fillStyle = '#5A1F20'; c.beginPath(); c.moveTo(-26, 60); c.quadraticCurveTo(0, 72 + ch*1.5, 26, 60); c.quadraticCurveTo(0, 62, -26, 60); c.fill(); }
  if (o.hat){ c.fillStyle = '#D9B563'; c.strokeStyle = OUTL; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -118, 200, 38, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-100, -118); c.bezierCurveTo(-100, -250, 100, -250, 100, -118); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#B22'; c.fillRect(-100, -146, 200, 18); }
  c.restore();
  c.restore();
}

// ------------------------------------------------------------ eyes in the dark
function eyesGlow(c, x, y, s, t, col = '215,240,60', ph = 0){
  const bl = Math.max(0, Math.sin(t*.9 + ph*3)**30), pul = .8 + .2*Math.sin(t*2 + ph);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const sd of [-1, 1]){ const ex = x + sd*34*s; const g = c.createRadialGradient(ex, y, 0, ex, y, 70*s*pul); g.addColorStop(0, `rgba(${col},.7)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(ex - 80*s, y - 80*s, 160*s, 160*s); }
  c.restore();
  for (const sd of [-1, 1]){ const ex = x + sd*34*s; c.fillStyle = `rgb(${col})`; c.beginPath(); c.ellipse(ex, y, 15*s, 9*s*(1 - bl) + .5, sd*.25, 0, TAU); c.fill(); c.fillStyle = '#050505'; c.beginPath(); c.ellipse(ex, y, 3*s, 8*s*(1 - bl) + .3, 0, 0, TAU); c.fill(); }
}

// ------------------------------------------------------------ jaguar (menacing)
function jaguar(c, o = {}){
  const t = o.t || 0, sc = o.s || 1, open = .5 + .5*Math.sin(t*1.6);
  c.save(); c.translate(o.x || 0, o.y || 0); c.scale(sc, sc); c.rotate(Math.sin(t*.9)*.035);
  const gold = lg(c, 0, -210, 0, 230, [[0, '#EAB341'], [.6, '#C98A2B'], [1, '#7E4F18']]);
  c.fillStyle = gold; c.beginPath(); c.ellipse(0, 250, 330, 210, 0, 0, TAU); F(c);
  for (const sd of [-1, 1]){ c.fillStyle = gold; c.beginPath(); c.arc(sd*186, -165, 66, 0, TAU); F(c); c.fillStyle = '#17110C'; c.beginPath(); c.arc(sd*186, -160, 40, 0, TAU); c.fill(); c.fillStyle = '#EADBB8'; c.beginPath(); c.arc(sd*186, -170, 16, 0, TAU); c.fill(); }
  c.fillStyle = gold; c.beginPath(); c.ellipse(0, 0, 222, 196, 0, 0, TAU); F(c);
  furTufts(c, 0, 0, 222, 196, 16, 34, 3, '#B67A22', Math.PI*.15, Math.PI*.85);
  const r = rng(4); c.save(); c.beginPath(); c.ellipse(0, 0, 222, 196, 0, 0, TAU); c.clip();
  for (let i = 0; i < 26; i++){ const x = (r() - .5)*400, y = -180 + r()*250; if (Math.abs(x) < 120 && y > -10) continue; if (y > -110 && y < 15 && Math.abs(x) > 30 && Math.abs(x) < 160) continue; c.strokeStyle = '#1A0F06'; c.lineWidth = 8; c.beginPath(); c.ellipse(x, y, 18 + r()*8, 13 + r()*6, r(), 0, TAU); c.stroke(); c.fillStyle = '#1A0F06'; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); } c.restore();
  c.fillStyle = '#F0DDB4'; c.beginPath(); c.ellipse(0, 78, 132, 92, 0, 0, TAU); F(c);
  c.fillStyle = '#C86F72'; c.beginPath(); c.moveTo(-30, 28); c.lineTo(30, 28); c.lineTo(0, 62); c.closePath(); c.fill(); c.strokeStyle = '#17110C'; c.lineWidth = 4; c.stroke();
  const jo = 26 + open*36;
  c.fillStyle = '#3C0E12'; c.beginPath(); c.moveTo(-104, 112); c.quadraticCurveTo(0, 96 + jo*2, 104, 112); c.quadraticCurveTo(0, 124, -104, 112); c.closePath(); F(c);
  c.fillStyle = '#C9484F'; c.beginPath(); c.ellipse(0, 128 + jo*.55, 38, 16 + jo*.2, 0, 0, TAU); c.fill();
  c.fillStyle = '#FFF8E8'; c.strokeStyle = '#4A2A18'; c.lineWidth = 3;
  [[-74, 40], [-42, 58], [42, 58], [74, 40]].forEach(([x, h]) => { c.beginPath(); c.moveTo(x - 12, 112); c.lineTo(x, 112 + h*(.8 + open*.4)); c.lineTo(x + 12, 112); c.closePath(); c.fill(); c.stroke(); });
  [[-52, 30], [0, 24], [52, 30]].forEach(([x, h]) => { c.beginPath(); c.moveTo(x - 10, 112 + jo*1.1); c.lineTo(x, 112 + jo*1.1 - h); c.lineTo(x + 10, 112 + jo*1.1); c.closePath(); c.fill(); c.stroke(); });
  c.strokeStyle = '#17110C'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-118, 106); c.quadraticCurveTo(-130, 80, -146, 70); c.moveTo(118, 106); c.quadraticCurveTo(130, 80, 146, 70); c.stroke();
  const bl = Math.max(0, Math.sin(t*.8)**40);
  for (const sd of [-1, 1]){ const ex = sd*86, ey = -34;
    c.fillStyle = '#17110C'; c.beginPath(); c.moveTo(ex - sd*58, ey + 6); c.quadraticCurveTo(ex, ey - 34, ex + sd*54, ey - 8); c.quadraticCurveTo(ex, ey + 30, ex - sd*58, ey + 6); c.closePath(); c.fill();
    const g = c.createRadialGradient(ex, ey, 2, ex, ey, 38); g.addColorStop(0, '#F6FF9A'); g.addColorStop(.6, '#C2E22A'); g.addColorStop(1, '#6A8A12'); c.fillStyle = g; c.beginPath(); c.ellipse(ex, ey, 40, 30*(1 - bl) + 1, sd*.2, 0, TAU); c.fill();
    c.fillStyle = '#050505'; c.beginPath(); c.ellipse(ex, ey, 7 + Math.sin(t*2)*1.5, 28*(1 - bl) + .5, 0, 0, TAU); c.fill();
    c.fillStyle = '#17110C'; c.beginPath(); c.moveTo(ex - sd*76, ey - 52); c.lineTo(ex + sd*62, ey - 22); c.lineTo(ex + sd*54, ey - 8); c.lineTo(ex - sd*72, ey - 30); c.closePath(); c.fill(); }
  c.save(); c.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]){ const g = c.createRadialGradient(sd*86, -34, 0, sd*86, -34, 120); g.addColorStop(0, 'rgba(215,255,60,.35)'); g.addColorStop(1, 'rgba(215,255,60,0)'); c.fillStyle = g; c.fillRect(sd*86 - 130, -170, 260, 260); } c.restore();
  c.restore();
}

// ------------------------------------------------------------ harpy eagle
function harpy(c, o = {}){
  const t = o.t || 0, sc = o.s || 1, fl = Math.sin(t*3.2)*.09;
  c.save(); c.translate(o.x || 0, o.y || 0); c.scale(sc, sc);
  for (const sd of [-1, 1]){ c.save(); c.translate(sd*110, 40); c.rotate(sd*(fl - .1));
    for (let i = 0; i < 8; i++){ const a = -1.75 + i*.16, L = 520 - Math.abs(i - 3)*20; c.save(); c.rotate(sd*(a + 1.7)); c.fillStyle = i % 2 ? '#2B2F34' : '#3A4047';
      c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(sd*80, -L*.55, sd*40, -L); c.quadraticCurveTo(-sd*28, -L*.5, -sd*26, -20); c.closePath(); F(c); c.restore(); }
    c.restore(); }
  c.fillStyle = lg(c, 0, 80, 0, 480, [[0, '#E4E7E8'], [1, '#B4BBBF']]); c.beginPath(); c.ellipse(0, 250, 190, 250, 0, 0, TAU); F(c);
  furTufts(c, 0, 250, 190, 250, 18, 26, 6, '#D4D9DB', Math.PI*.1, Math.PI*.9);
  c.fillStyle = '#25282C'; c.beginPath(); c.ellipse(0, 130, 175, 64, 0, 0, TAU); F(c);
  c.fillStyle = lg(c, 0, -170, 0, 130, [[0, '#B4BCC1'], [1, '#7E888E']]); c.beginPath(); c.ellipse(0, -20, 152, 148, 0, 0, TAU); F(c);
  for (let i = 0; i < 9; i++){ const a = -2.3 + i*.3 + Math.sin(t*5 + i)*.03; c.fillStyle = i % 2 ? '#2C3238' : '#454D55'; c.save(); c.translate(0, -50); c.rotate(a + 1.57); c.beginPath(); c.moveTo(-18, -120); c.lineTo(0, -270 + (i % 3)*20); c.lineTo(18, -120); c.closePath(); F(c); c.restore(); }
  for (const sd of [-1, 1]){ const ex = sd*64, ey = -26;
    c.fillStyle = '#E8B62A'; c.beginPath(); c.arc(ex, ey, 34, 0, TAU); F(c);
    c.fillStyle = '#050505'; c.beginPath(); c.arc(ex, ey, 15, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 5, ey - 6, 4, 0, TAU); c.fill();
    c.fillStyle = '#202428'; c.beginPath(); c.moveTo(ex - sd*54, ey - 40); c.lineTo(ex + sd*44, ey - 10); c.lineTo(ex + sd*40, ey + 6); c.lineTo(ex - sd*50, ey - 16); c.closePath(); c.fill(); }
  c.fillStyle = lg(c, 0, 10, 0, 170, [[0, '#4A5057'], [1, '#14171A']]); c.beginPath(); c.moveTo(-46, 6); c.quadraticCurveTo(-56, 96, -10, 176); c.quadraticCurveTo(26, 164, 24, 130); c.quadraticCurveTo(54, 80, 46, 6); c.quadraticCurveTo(0, -12, -46, 6); c.closePath(); F(c);
  c.fillStyle = '#0B0D0F'; c.beginPath(); c.ellipse(-16, 34, 6, 10, 0, 0, TAU); c.ellipse(16, 34, 6, 10, 0, 0, TAU); c.fill();
  for (const sd of [-1, 1]){ c.save(); c.translate(sd*86, 470); const kk = Math.sin(t*3 + sd)*6;
    c.fillStyle = '#E8B62A'; c.beginPath(); c.roundRect(-36, -60, 72, 120 + kk, 30); F(c);
    for (let i = 0; i < 3; i++){ c.fillStyle = '#17120C'; c.beginPath(); c.moveTo(-34 + i*34, 50 + kk); c.quadraticCurveTo(-30 + i*34, 110 + kk, -4 + i*34, 130 + kk); c.quadraticCurveTo(-8 + i*34, 90 + kk, 4 + i*34, 50 + kk); c.closePath(); F(c); }
    c.restore(); }
  c.restore();
}

// ------------------------------------------------------------ anaconda
function anaconda(c, o = {}){
  const t = o.t || 0, N = 70, P = [];
  for (let i = 0; i <= N; i++){ const u = i/N; P.push([o.x + Math.sin(u*8.2 + t*1.4)*(250 - u*90)*(o.w || 1), o.y - u*(o.len || 1000), 46 + Math.sin(u*Math.PI)*34 + u*14]); }
  const r = rng(2);
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= N; i++){ const [x, y, R] = P[i];
    if (pass === 0){ c.fillStyle = '#10190C'; c.beginPath(); c.arc(x, y, R + 5, 0, TAU); c.fill(); }
    else { c.fillStyle = lg(c, x - R, y - R, x + R, y + R, [[0, '#7D8F3E'], [.6, '#4B5C24'], [1, '#27320F']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
      if (i % 4 === 0){ c.fillStyle = 'rgba(14,20,6,.85)'; c.beginPath(); c.ellipse(x + (r() - .5)*18, y, R*.55, R*.4, r()*2, 0, TAU); c.fill(); c.fillStyle = 'rgba(210,190,90,.45)'; c.beginPath(); c.arc(x, y, R*.14, 0, TAU); c.fill(); } } }
  c.save(); c.globalAlpha = .4; c.fillStyle = texPat(c); for (let i = 0; i <= N; i += 2){ c.beginPath(); c.arc(P[i][0], P[i][1], P[i][2], 0, TAU); c.fill(); } c.restore();
  const h = P[N], g = P[N - 3], ang = Math.atan2(h[1] - g[1], h[0] - g[0]);
  c.save(); c.translate(h[0], h[1]); c.rotate(ang + Math.PI/2); c.scale(1.5, 1.5);
  c.fillStyle = lg(c, -60, 0, 60, 0, [[0, '#6E8038'], [1, '#3C4A1C']]); c.beginPath(); c.moveTo(-34, 10); c.quadraticCurveTo(-72, -50, -30, -118); c.quadraticCurveTo(0, -140, 30, -118); c.quadraticCurveTo(72, -50, 34, 10); c.closePath(); F(c);
  c.strokeStyle = '#161C08'; c.lineWidth = 12; c.beginPath(); c.moveTo(-44, -76); c.quadraticCurveTo(-60, -40, -60, 0); c.moveTo(44, -76); c.quadraticCurveTo(60, -40, 60, 0); c.stroke();
  for (const sd of [-1, 1]){ c.fillStyle = '#E8C23A'; c.beginPath(); c.ellipse(sd*28, -76, 15, 11, sd*.4, 0, TAU); c.fill(); c.fillStyle = '#050505'; c.beginPath(); c.ellipse(sd*28, -76, 3.5, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#161C08'; c.beginPath(); c.moveTo(sd*8, -92); c.lineTo(sd*50, -80); c.lineTo(sd*46, -72); c.lineTo(sd*10, -84); c.fill(); }
  c.strokeStyle = '#161C08'; c.lineWidth = 5; c.beginPath(); c.moveTo(-24, -112); c.quadraticCurveTo(0, -100, 24, -112); c.stroke();
  const fl = Math.max(0, Math.sin(t*4.5)); c.strokeStyle = '#D0262A'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -128); c.lineTo(0, -128 - 50*fl); c.lineTo(-14, -128 - 76*fl); c.moveTo(0, -128 - 50*fl); c.lineTo(14, -128 - 76*fl); c.stroke();
  c.restore();
}

// ------------------------------------------------------------ moths, poop, trunk
function moth(c, x, y, s, t, ph = 0, rot = 0){
  const f = Math.abs(Math.sin(t*13 + ph)), w = .25 + .75*f;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const sd of [-1, 1]){ c.save(); c.scale(sd*w, 1); c.fillStyle = '#E6D3A3'; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(70, -70, 62, -10); c.quadraticCurveTo(50, 40, 4, 14); c.closePath(); F(c);
    c.fillStyle = '#9C7B45'; c.beginPath(); c.arc(40, -12, 11, 0, TAU); c.fill(); c.fillStyle = '#2B1D0D'; c.beginPath(); c.arc(40, -12, 4.5, 0, TAU); c.fill(); c.restore(); }
  c.fillStyle = '#7A5C34'; c.beginPath(); c.ellipse(0, 4, 9, 24, 0, 0, TAU); F(c);
  c.strokeStyle = '#3A2A16'; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, -18); c.quadraticCurveTo(-18, -44, -30, -40); c.moveTo(3, -18); c.quadraticCurveTo(18, -44, 30, -40); c.stroke();
  c.restore();
}
function poopPile(c, x, y, s, t, p = 1, eggs = 0){
  if (p <= 0) return; c.save(); c.translate(x, y); c.scale(s*p, s*p);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 6, 200, 28, 0, 0, TAU); c.fill();
  [[0, -10, 190, 70], [0, -70, 140, 62], [0, -122, 90, 50]].forEach(([cx, cy, rx, ry]) => { c.fillStyle = lg(c, 0, cy - ry, 0, cy + ry, [[0, '#8A5A2E'], [1, '#4B2C14']]); c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); F(c); });
  c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-40, -80, 34, 12, -.3, 0, TAU); c.fill();
  const r = rng(12); for (let i = 0; i < eggs; i++){ const a = r()*TAU, d = 30 + r()*120; c.fillStyle = '#F6EBC8'; c.strokeStyle = '#4A3418'; c.lineWidth = 3; c.beginPath(); c.ellipse(Math.cos(a)*d, -20 + Math.sin(a)*40 - r()*60, 9, 12, 0, 0, TAU); c.fill(); c.stroke(); }
  c.strokeStyle = 'rgba(150,200,90,.6)'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 3; i++){ c.beginPath(); const x0 = -60 + i*60; c.moveTo(x0, -150); for (let j = 1; j < 6; j++) c.lineTo(x0 + Math.sin(t*3 + j + i)*16, -150 - j*34); c.stroke(); }
  c.restore();
}
function trunk(c, x, w, t){
  c.fillStyle = lg(c, x - w/2, 0, x + w/2, 0, [[0, '#5B3E24'], [.45, '#3C2916'], [1, '#1E140A']]); c.beginPath(); c.moveTo(x - w/2, -50); c.lineTo(x + w/2, -50);
  c.bezierCurveTo(x + w/2 + 10, H*.5, x + w/2 - 20, H*.8, x + w/2 + 10, H + 50); c.lineTo(x - w/2 - 10, H + 50); c.bezierCurveTo(x - w/2 + 20, H*.8, x - w/2 - 10, H*.5, x - w/2, -50); c.closePath(); F(c);
  c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 5; const r = rng(6); for (let i = 0; i < 16; i++){ const gx = x - w/2 + r()*w; c.beginPath(); c.moveTo(gx, 0); c.bezierCurveTo(gx + 14, 600, gx - 14, 1200, gx + 6, H); c.stroke(); }
  c.fillStyle = 'rgba(90,160,60,.4)'; for (let i = 0; i < 14; i++){ c.beginPath(); c.ellipse(x - w/2 + r()*w, 100 + r()*1700, 20 + r()*30, 40 + r()*50, 0, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,205,120,.14)'; c.fillRect(x - w/2, 0, 24, H); c.restore();
}
function branch(c, y, t, rot = 0){ c.save(); c.translate(W/2, y); c.rotate(rot); c.fillStyle = lg(c, 0, -50, 0, 50, [[0, '#6A4A2A'], [1, '#2E1E10']]); c.beginPath(); c.moveTo(-700, -34); c.bezierCurveTo(-300, -52, 300, -26, 700, -48); c.lineTo(700, 36); c.bezierCurveTo(300, 54, -300, 30, -700, 50); c.closePath(); F(c);
  c.fillStyle = '#3F7F36'; for (let i = 0; i < 9; i++){ c.beginPath(); c.ellipse(-600 + i*150 + Math.sin(t + i)*6, 44, 46, 16, .3 + i*.2, 0, TAU); F(c); } c.restore(); }
function dayBg(c, t, k, a = .4){ tbg(c, t, k, 760, a, true); }
function groundBg(c, t, k){ tbg(c, t, k, 820, .35, true); c.fillStyle = lg(c, 0, 1480, 0, H, [[0, 'rgba(40,28,14,0)'], [.3, '#3A2A16'], [1, '#150D06']]); c.fillRect(0, 1480, W, 440); litter(c, 1500, H, 30); litter(c, 1700, H, 31); fog(c, 1500, .3, '150,200,190'); }
const END = (c, t, k, v = .62) => { dust(c, t, 12, '255,225,160', 8); vig(c, v); grain(c); };
const tbg = (c, t, k, wx, a, tr) => { tealBg(c, t, k, wx, a, tr); fgFrame(c, t, k, 3); };

// =========================================================== SCENES
S.slothFace = (c, t, lt, k) => {
  dayBg(c, t, k); branch(c, 520, t, -.015);
  sloth(c, {x: 540 - k*20, y: 1130, s: 1.5, pose: 'hang', t, scared: .75});
  eyesGlow(c, 160, 1640, 1.1 + .1*Math.sin(t*3), t, '215,240,60', 1); eyesGlow(c, 900, 1700, .8, t, '255,150,40', 2);
  END(c, t, k);
};
S.canopy = (c, t, lt, k, s, X, mp) => {
  dayBg(c, t, k, .5); branch(c, 760, t, .01);
  sloth(c, {x: 760, y: 1010, s: .62, pose: 'hang', t, ph: 1});
  for (let i = 0; i < 3; i++){ const bx = ((t*140 + i*420) % 1500) - 200, by = 280 + i*90 + Math.sin(t*3 + i)*18; c.save(); c.translate(bx, by); c.rotate(.1); c.fillStyle = '#C8292B'; c.beginPath(); c.ellipse(0, 0, 38, 14, 0, 0, TAU); F(c); c.fillStyle = '#2B6FD0'; c.beginPath(); c.ellipse(-22, -8 + Math.sin(t*14 + i)*14, 24, 10, .5, 0, TAU); c.fill(); c.restore(); }
  tag(c, 'COSTA RICA', 640, 360, 520, 620, undefined, ease((lt - .2)/.35));
  mauIn(c, 270, 1480, 1.0, mp);
  END(c, t, k);
};
S.bathroomWarn = (c, t, lt, k) => {
  dayBg(c, t, k, .4); branch(c, 700, t);
  sloth(c, {x: 540, y: 1250, s: 1.0, pose: 'hang', t, scared: .9});
  const p = pop2(lt, .35, .35), sw = Math.sin(t*5)*.05;
  c.save(); c.translate(540, 330); c.scale(p*1.1, p*1.1); c.rotate(sw); c.fillStyle = '#F2C21B'; c.strokeStyle = '#17110C'; c.lineWidth = 14; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, -220); c.lineTo(250, 190); c.lineTo(-250, 190); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#6B3F1E'; c.lineWidth = 8; [[0, 110, 120, 44], [0, 60, 90, 38], [0, 16, 56, 30]].forEach(([x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.stroke(); });
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-14, 58, 7, 0, TAU); c.arc(14, 58, 7, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(-14, 58, 3, 0, TAU); c.arc(14, 58, 3, 0, TAU); c.fill(); c.restore();
  tag(c, 'MOST DANGEROUS MOMENT', 540, 1580, 540, 1300, '255,120,100', ease((lt - 1.2)/.4));
  END(c, t, k);
};
S.descend = (c, t, lt, k, s) => {
  tbg(c, t, k, 760, .4, true); trunk(c, 540, 330, t);
  const gy = 1900 - k*420; c.fillStyle = lg(c, 0, gy, 0, H, [[0, '#3A2A16'], [1, '#150D06']]); c.fillRect(0, gy, W, H - gy); litter(c, gy, H, 33); fog(c, gy, .3, '150,200,190');
  sloth(c, {x: 540, y: 640 + k*480, s: .95, pose: 'climb', t, rate: 2.2, scared: .5});
  tag(c, 'ONCE A WEEK', 540, 260, 540, 420, undefined, ease((lt - .15)/.35));
  END(c, t, k);
};
S.touchdown = (c, t, lt, k) => {
  groundBg(c, t, k);
  eyesGlow(c, 160, 1180, .9, t, '215,240,60', 1); eyesGlow(c, 930, 1120, .8, t, '255,150,40', 3);
  sloth(c, {x: 540, y: 1100, s: 1.25, pose: 'crawl', t, scared: .9, rate: 1.6});
  const d = clamp((lt - .15)/.7); if (d > 0 && d < 1){ c.save(); c.globalAlpha = (1 - d)*.8; for (let i = 0; i < 7; i++){ const a = i/7*TAU; c.fillStyle = '#B89B70'; c.beginPath(); c.arc(540 + Math.cos(a)*(120 + d*220), 1500 + Math.sin(a)*(30 + d*40) - d*50, 36 + d*30, 0, TAU); c.fill(); } c.restore(); }
  END(c, t, k);
};
S.groundCrawl = (c, t, lt, k) => {
  groundBg(c, t, k);
  sloth(c, {x: 540 + (k - .5)*60, y: 1060, s: 1.45, pose: 'crawl', t, rate: 1.3, scared: .85});
  tag(c, 'BARELY MOVES', 540, 300, 540, 620, undefined, ease((lt - .2)/.35));
  END(c, t, k);
};
S.poop = (c, t, lt, k) => {
  groundBg(c, t, k);
  sloth(c, {x: 540, y: 880, s: 1.05, pose: 'crawl', t, rate: .8, scared: .5});
  c.fillStyle = '#120A04'; c.beginPath(); c.ellipse(540, 1500, 250, 56, 0, 0, TAU); c.fill();
  poopPile(c, 540, 1500, 1.15, t, pop2(lt, .25, .3));
  END(c, t, k);
};
S.week = (c, t, lt, k, s, X, mp) => {
  tbg(c, t, k, 640, .4, true);
  c.save(); c.translate(540, 480);
  for (let i = 0; i < 7; i++){ const x = -3*136 + i*136, p = pop2(lt, .15 + i*.18, .22); if (lt < .15 + i*.18) continue; c.save(); c.translate(x, 0); c.scale(p, p); c.fillStyle = '#F6EFD8'; c.beginPath(); c.roundRect(-58, -78, 116, 150, 16); T(c, 6);
    c.fillStyle = '#C62F2F'; c.beginPath(); c.roundRect(-58, -78, 116, 38, [16, 16, 0, 0]); c.fill(); c.fillStyle = '#17110C'; c.font = '900 56px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, 0, 14);
    c.strokeStyle = '#2FA84F'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, 44); c.lineTo(-4, 58); c.lineTo(22, 28); c.stroke(); c.restore(); }
  c.restore();
  tag(c, '7 DAYS', 540, 700, 540, 560, undefined, ease((lt - .3)/.35));
  sloth(c, {x: 870, y: 1160, s: .5, pose: 'hang', t});
  mauIn(c, 400, 1170, 1.55, mp);
  END(c, t, k);
};
S.eyes = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#031014'], [1, '#02080A']]); c.fillRect(0, 0, W, H);
  forest(c, k, t); fgFrame(c, t, k, 3); rays(c, t, 540, -40, 4, 1900, {a0: 1.75, da: .1, alpha: .12});
  const r = rng(61); for (let i = 0; i < 13; i++) eyesGlow(c, 90 + r()*900, 300 + r()*1050, .45 + r()*.7, t + i*.7, ['215,240,60', '255,150,40', '255,70,60'][i % 3], i);
  sloth(c, {x: 540, y: 1260, s: .6, pose: 'crawl', t, scared: 1});
  END(c, t, k, .75);
};
S.jaguar = (c, t, lt, k) => {
  tbg(c, t, k, 540, .2, true); c.fillStyle = 'rgba(120,10,10,.16)'; c.fillRect(0, 0, W, H);
  jaguar(c, {x: 540, y: 960, s: 1.25 + k*.25, t});
  tag(c, 'JAGUAR', 540, 1560, 540, 1250, '255,120,100', ease((lt - .15)/.3));
  END(c, t, k, .75);
};
S.harpy = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#1E3A3F'], [.5, '#3F6A66'], [1, '#0A1A1C']]); c.fillRect(0, 0, W, H);
  rays(c, t, 800, -40, 6, 1900, {a0: 1.8, da: .12, alpha: .18}); forest(c, k, t); fgFrame(c, t, k, 3);
  harpy(c, {x: 540, y: 700 + k*80, s: 1.08 + k*.1, t});
  tag(c, 'HARPY EAGLE', 540, 1580, 540, 1300, '255,120,100', ease((lt - .15)/.3));
  END(c, t, k, .7);
};
S.anaconda = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#0C2A22'], [1, '#04110D']]); c.fillRect(0, 0, W, H);
  rays(c, t, 300, -40, 5, 1900, {a0: 1.9, da: .12, alpha: .12}); forest(c, k, t); fgFrame(c, t, k, 3);
  c.fillStyle = 'rgba(10,50,40,.8)'; c.fillRect(0, 1450, W, 470);
  anaconda(c, {x: 540, y: 1560, len: 1050 + k*60, t});
  c.strokeStyle = 'rgba(160,220,200,.3)'; c.lineWidth = 4; for (let i = 0; i < 5; i++){ c.beginPath(); c.ellipse(540, 1560 + i*40, 260 + i*70 + Math.sin(t*2 + i)*10, 28 + i*8, 0, 0, TAU); c.stroke(); }
  tag(c, 'ANACONDA', 540, 1710, 540, 1380, '255,120,100', ease((lt - .15)/.3));
  END(c, t, k, .75);
};
S.whyNot = (c, t, lt, k, s, X, mp) => {
  tbg(c, t, k, 640, .4, true);
  c.save(); const p = ease((lt - .15)/.35); c.translate(640, 560); c.scale(p, p); c.fillStyle = '#F4F0E4'; c.strokeStyle = OUTL; c.lineWidth = 8;
  for (const [cx, cy, r] of [[-250, -50, 120], [-90, -170, 150], [110, -150, 150], [250, -30, 120], [0, 20, 190]]){ c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.stroke(); } c.beginPath(); c.arc(0, 20, 190, 0, TAU); c.fill();
  sloth(c, {x: 0, y: 70, s: .42, pose: 'hang', t, scared: 1}); c.restore();
  for (let i = 0; i < 5; i++){ const x = 160 + i*190, y = 1000 + Math.sin(t*3 + i)*24; c.fillStyle = '#F5C542'; c.strokeStyle = OUTL; c.lineWidth = 8; c.font = '900 120px "Arial Black", Arial'; c.textAlign = 'center'; c.strokeText('?', x, y); c.fillText('?', x, y); }
  mauIn(c, 400, 1300, 1.7, mp);
  END(c, t, k);
};
S.theory = (c, t, lt, k, s, X, mp) => {
  tbg(c, t, k, 540, .45, true);
  const g = c.createRadialGradient(540, 360, 10, 540, 360, 420); g.addColorStop(0, 'rgba(255,240,150,.8)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 900);
  c.save(); const pp = pop2(lt, .3, .3); c.translate(540, 330 + Math.sin(t*3)*8); c.scale(pp, pp); c.fillStyle = '#FFE066'; c.beginPath(); c.arc(0, 0, 118, 0, TAU); T(c, 10); c.fillStyle = '#8A7A5A'; c.fillRect(-50, 110, 100, 60); c.strokeStyle = OUTL; c.lineWidth = 8; c.strokeRect(-50, 110, 100, 60); c.restore();
  mauIn(c, 540, 1140, 2.1, mp);
  END(c, t, k);
};
S.fur = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#8C7650'], [1, '#4A3B26']]); c.fillRect(0, 0, W, H);
  const r = rng(15); c.lineCap = 'round';
  for (let i = 0; i < 520; i++){ const x = r()*W, y = r()*H, L = 120 + r()*180, a = 1.2 + (r() - .5)*.8 + Math.sin(t*1.5 + i*.3)*.04; c.strokeStyle = ['#A28B68', '#6A573B', '#B8A27A', '#4E3E2A'][i % 4]; c.lineWidth = 6 + r()*10; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a)*L*.5 + 20, y + Math.sin(a)*L*.5, x + Math.cos(a)*L, y + Math.sin(a)*L); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, 0, W, H);
  [[300, 700, 1.2, 0], [700, 980, 1.5, 1.3], [480, 1200, 1.1, 2.6], [850, 540, .9, 3.9]].forEach(([x, y, sc, ph]) => moth(c, x + Math.sin(t*1.5 + ph)*30, y + Math.cos(t*1.2 + ph)*20, sc*1.3, t, ph, Math.sin(t + ph)*.3));
  tag(c, 'MOTHS LIVE HERE', 540, 300, 480, 640, undefined, ease((lt - .2)/.3));
  END(c, t, k, .6);
};
S.mothsLay = (c, t, lt, k, s) => {
  const up = s.mode === 'up';
  groundBg(c, t, k);
  c.fillStyle = '#120A04'; c.beginPath(); c.ellipse(540, 1560, 250, 52, 0, 0, TAU); c.fill();
  poopPile(c, 540, 1560, 1.2, t, 1, up ? 14 : Math.floor(14*clamp((k - .5)*2.2)));
  trunk(c, 930, 220, t);
  if (up) sloth(c, {x: 850, y: 330, s: .5, pose: 'hang', t});
  for (let i = 0; i < 6; i++){ const ph = i*.9, u = up ? clamp(k*1.1 - i*.04) : clamp(k*1.6 - i*.05); const sx = up ? 540 + (i - 3)*40 : 140 + i*150, sy = up ? 1450 : 60, ex = up ? 850 : 540 + (i - 3)*40, ey = up ? 330 : 1440;
    const x = sx + (ex - sx)*ease(u) + Math.sin(u*9 + ph)*50, y = sy + (ey - sy)*ease(u); if (!up && u >= 1) continue; moth(c, x, y, 1.0, t, ph, up ? -.2 : .2); }
  tag(c, up ? 'THEN FLY BACK' : 'EGGS IN THE POOP', 540, 360, 540, up ? 900 : 1380, undefined, ease((lt - .2)/.3));
  END(c, t, k, .62);
};
S.algae = (c, t, lt, k) => {
  dayBg(c, t, k, .45); branch(c, 540, t);
  sloth(c, {x: 540, y: 1180, s: 1.45, pose: 'hang', t, algae: clamp(k*1.3), scared: .1});
  const r = rng(19); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++){ const x = 200 + r()*680, y = 1400 - r()*700 - ((t*60 + i*50) % 300); c.fillStyle = 'rgba(140,255,110,.6)'; c.beginPath(); c.arc(x, y, 5 + r()*6, 0, TAU); c.fill(); } c.restore();
  tag(c, 'ALGAE', 700, 360, 650, 1000, '150,255,120', ease((lt - .3)/.3));
  END(c, t, k);
};
S.eatAlgae = (c, t, lt, k) => {
  dayBg(c, t, k, .5); branch(c, 440, t);
  sloth(c, {x: 540, y: 1100, s: 1.7, pose: 'eat', t, chew: true, algae: 1, scared: 0, hand: (cc, p) => { cc.fillStyle = '#4FA83A'; for (let i = 0; i < 5; i++){ cc.beginPath(); cc.ellipse(p[0] - 10 + i*8, p[1] - 22 - i*5, 36, 15, -.6 + i*.3, 0, TAU); F(cc); } }});
  tag(c, 'FREE SALAD', 680, 340, 600, 880, '150,255,120', ease((lt - .3)/.3));
  END(c, t, k);
};
S.farm = (c, t, lt, k, s, X, mp) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#2C6C78'], [.35, '#7FB6A0'], [.52, '#E8CF90'], [.53, '#6D8C3A'], [1, '#2A4A14']]); c.fillRect(0, 0, W, H);
  rays(c, t, 860, 200, 6, 1500, {a0: 1.5, da: .16, alpha: .12, col: '255,240,190'}); fgFrame(c, t, k, 1);
  c.strokeStyle = '#2F6A25'; c.lineWidth = 12; c.lineCap = 'round'; for (let i = 0; i < 7; i++){ const y = 1150 + i*80; c.beginPath(); c.moveTo(-50, y); c.lineTo(W + 50, y + 20); c.stroke(); for (let j = 0; j < 12; j++){ const x = j*100 + (i % 2)*50, y2 = y + j*1.8; c.fillStyle = '#58B046'; c.beginPath(); c.ellipse(x, y2 - 18 + Math.sin(t*2 + j + i)*3, 14, 30, 0, 0, TAU); F(c); } }
  sloth(c, {x: 480, y: 900, s: 1.2, pose: 'idle', t, hat: true, scared: 0, chew: true});
  tag(c, 'FARMER', 540, 330, 520, 560, undefined, ease((lt - .2)/.3));
  mauIn(c, 800, 1500, 1.15, mp);
  END(c, t, k, .5);
};
S.risk = (c, t, lt, k) => {
  tbg(c, t, k, 540, .35, true);
  const tilt = .28 - .28*ease(k) + Math.sin(t*2)*.01;
  c.save(); c.translate(540, 560); c.fillStyle = '#B8863A'; c.beginPath(); c.roundRect(-18, 0, 36, 620, 10); T(c, 8);
  c.rotate(-tilt); c.beginPath(); c.roundRect(-330, -18, 660, 36, 18); T(c, 8);
  for (const sd of [-1, 1]){ c.save(); c.translate(sd*330, 0); c.rotate(tilt); c.strokeStyle = '#E6D3A3'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(-150, 340); c.moveTo(0, 0); c.lineTo(150, 340); c.stroke();
    c.fillStyle = '#B8863A'; c.beginPath(); c.ellipse(0, 345, 190, 40, 0, 0, TAU); T(c, 6);
    if (sd < 0){ c.fillStyle = '#E02A32'; c.beginPath(); c.moveTo(0, 330); c.bezierCurveTo(-130, 230, -80, 90, 0, 170); c.bezierCurveTo(80, 90, 130, 230, 0, 330); T(c, 7); c.fillStyle = '#fff'; c.font = '900 52px "Arial Black", Arial'; c.textAlign = 'center'; c.fillText('LIFE', 0, 250); }
    else { moth(c, -60, 270, 1.3, t, .5); c.fillStyle = '#EDE7D4'; c.beginPath(); c.ellipse(60, 310, 80, 40, 0, 0, Math.PI); T(c, 6); c.fillStyle = '#4FA83A'; for (let i = 0; i < 5; i++){ c.beginPath(); c.ellipse(30 + i*16, 285 - (i % 2)*8, 22, 12, i, 0, TAU); c.fill(); } }
    c.restore(); }
  c.restore();
  END(c, t, k);
};
S.salad = (c, t, lt, k) => {
  dayBg(c, t, k, .5); branch(c, 420, t);
  sloth(c, {x: 540, y: 880, s: 1.2, pose: 'idle', t, chew: true, scared: 0});
  c.save(); c.translate(540, 1280 + Math.sin(t*5)*4);
  c.fillStyle = '#EDE7D4'; c.beginPath(); c.ellipse(0, 0, 330, 70, 0, 0, TAU); T(c, 7);
  c.beginPath(); c.moveTo(-330, 0); c.quadraticCurveTo(-320, 240, 0, 260); c.quadraticCurveTo(320, 240, 330, 0); c.closePath(); T(c, 7);
  const r = rng(22); for (let i = 0; i < 30; i++){ c.fillStyle = ['#4FA83A', '#6BC24E', '#3C8A2A'][i % 3]; c.beginPath(); c.ellipse((r() - .5)*520, -10 - r()*50, 38, 16, r()*3, 0, TAU); F(c); }
  c.fillStyle = '#E04A38'; c.beginPath(); c.arc(60, -50, 36, 0, TAU); F(c);
  c.restore(); moth(c, 760, 1180, 1.2, t, 1);
  END(c, t, k);
};
S.dusk = (c, t, lt, k) => {
  const sky = lg(c, 0, 0, 0, H, [[0, '#2B2A4A'], [.3, '#B5566A'], [.5, '#F59A4B'], [.6, '#FFD27A'], [1, '#1B0F0A']]);
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  const sun = c.createRadialGradient(300, 950, 10, 300, 950, 420); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(.3, 'rgba(255,214,130,.8)'); sun.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = sun; c.fillRect(0, 400, W, 1200);
  forest(c, k, t); fgFrame(c, t, k, 3); c.fillStyle = 'rgba(40,16,22,.5)'; c.fillRect(0, 0, W, H);
  trunk(c, 680, 300, t); sloth(c, {x: 680, y: 1500 - k*900, s: .8, pose: 'climb', t, rate: 1.8, scared: 0});
  for (let i = 0; i < 4; i++) moth(c, 680 + Math.sin(t*2 + i)*140, 1560 - k*900 + 180 + i*70, .8, t, i, 0);
  END(c, t, k, .55);
};

// ---- Thumbnail (Historias Bestiales format: teal bg, big saturated animal, 2-4 yellow words, outline) ----
function thumbText(c, txt, x, y, size, col, rot = 0, maxW = 940){
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const sx = .74; let w = c.measureText(txt).width*sx; if (w > maxW) size *= maxW/w; c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.scale(sx, 1);
  c.lineJoin = 'round'; c.miterLimit = 2;
  c.strokeStyle = '#000'; c.lineWidth = size*.2; c.strokeText(txt, 0, size*.05); c.fillStyle = '#000'; c.fillText(txt, 0, size*.07);
  c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0);
  c.fillStyle = 'rgba(255,255,255,.28)'; c.save(); c.beginPath(); c.rect(-W, -size*.6, W*2, size*.34); c.clip(); c.fillText(txt, 0, 0); c.restore(); c.restore();
}
// sticker outline: draw sprite offscreen, stamp a thick black silhouette around it, then the sprite
function outlined(c, draw, r = 9, shadow = true){
  const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d'); draw(q);
  const sil = document.createElement('canvas'); sil.width = W; sil.height = H; const z = sil.getContext('2d'); z.drawImage(o, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#000'; z.fillRect(0, 0, W, H);
  c.save(); if (shadow){ c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.shadowOffsetX = 16; c.shadowOffsetY = 18; }
  for (let i = 0; i < 24; i++){ const a = i/24*TAU; c.drawImage(sil, Math.cos(a)*r, Math.sin(a)*r); } c.restore();
  c.drawImage(o, 0, 0);
}
function leaf(c, x, y, len, wid, rot, col){ c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len*.5, -wid, len, 0); c.quadraticCurveTo(len*.5, wid, 0, 0); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(len*.95, 0); c.stroke(); c.restore(); }
S.thumb = (c, t, lt, k, s, X, mp) => {
  // Historias-Bestiales format: flat teal bg, comic sticker animal with thick black outline, huge yellow claim on top, circle inset with arrow
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#14796E'], [.55, '#0E6159'], [1, '#093F3C']]); c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1150, 60, 540, 1150, 820); g.addColorStop(0, 'rgba(120,230,190,.38)'); g.addColorStop(1, 'rgba(120,230,190,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = rng(12);
  for (let i = 0; i < 16; i++) leaf(c, r() < .5 ? -40 : W + 40, 560 + r()*1200, 360 + r()*220, 62 + r()*40, (r() < .5 ? 0 : Math.PI) + (r() - .5)*1.3, i % 2 ? '#0B5650' : '#0A4B47');
  c.fillStyle = 'rgba(0,0,0,.10)'; for (let y = 0; y < H; y += 26) for (let x = (y/26 % 2)*13; x < W; x += 26){ c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  c.fillStyle = lg(c, 0, 1560, 0, H, [[0, 'rgba(60,40,18,0)'], [.5, '#4A341A'], [1, '#2A1C0C']]); c.fillRect(0, 1560, W, 360);
  // jaguar lurking behind the sloth (comic outline, glowing eyes)
  outlined(c, q => { jaguar(q, {x: 850, y: 1060, s: .78, t: 1.0}); }, 9);
  c.save(); c.globalAlpha = .22; eyesGlow(c, 850, 1032, 1.3, 1.0, '215,240,60', 0); c.restore();
  // the sloth
  outlined(c, q => sloth(q, {x: 400, y: 1330, s: 1.7, pose: 'idle', t: 1.6, scared: .15, blink: 0, smug: 1, tilt: -.04}), 11);
  // circle inset: the twist (moths + poop), yellow ring + arrow, like HB's magnifier insets
  const ix = 820, iy = 1560, ir = 215;
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30; c.shadowOffsetY = 14; c.fillStyle = '#0B3A3A'; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.clip();
  c.fillStyle = lg(c, 0, iy - ir, 0, iy + ir, [[0, '#176F66'], [1, '#0A3F3D']]); c.fillRect(ix - ir, iy - ir, ir*2, ir*2);
  poopPile(c, ix, iy + 120, 1.05, 2, 1, 0);
  moth(c, ix - 90, iy - 40, .95, 1.3, 0, -.4); moth(c, ix + 80, iy - 70, .8, 1.7, 2, .3); moth(c, ix + 10, iy - 140, .62, 2.1, 4, 0);
  c.restore();
  c.strokeStyle = '#000'; c.lineWidth = 34; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.stroke(); c.strokeStyle = '#FFC72C'; c.lineWidth = 20; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.stroke();
  arrow(c, 600, 1240, 700, 1420, '#FFC72C', 22, 62);
  c.save(); c.filter = 'saturate(1.25) contrast(1.06)'; c.drawImage(c.canvas, 0, 0); c.restore();
  thumbText(c, 'DEADLY', 540, 215, 380, '#FFC72C', -.02);
  thumbText(c, 'POOP TRIP!', 540, 520, 320, '#FFC72C', .015);
  grain(c, 1);
};
Object.assign(ANI.scenes, S);
ANI.sloth = sloth; ANI.jaguar = jaguar; ANI.harpy = harpy; ANI.anaconda = anaconda; ANI.moth = moth;
})();
