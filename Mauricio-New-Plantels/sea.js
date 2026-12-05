'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — sea pack
//  Ocean characters and sets for story shots, in the kit's outlined
//  cartoon style, pushed darker and meaner for "versus" videos.
//
//    SEA.shark(c, x, y, s, p)   great white, side view, facing right. (x,y) = body centre, s=1 → ~1150 px long
//    SEA.orca(c, x, y, s, p)    orca, side view, facing right.        (x,y) = body centre, s=1 → ~1250 px long
//      p: t (time), flip, roll (0 = normal, 1 = belly up), jaw (0..1), mood, swim (tail speed),
//         rim (rim-light colour for dark water), eyeGlow (colour), tint ('rgba(..)' wash), sweat, shake, ice (0..1)
//      shark moods: angry calm smug scared frozen dead      orca moods: angry calm evil
//    SEA.water(c, t, o)    underwater set: depth gradient, light rays, rocks, kelp, fish, marine snow (o.px parallax)
//    SEA.surface(c, t, o)  stormy sea surface set: sky, clouds, Farallon islands + lighthouse, waves, gulls
//    SEA.boat(c, x, y, s, t, o)    whale-watching boat with tourists
//    SEA.fin(c, x, y, s, t, o)     a black dorsal fin cutting the surface
//    SEA.liver / SEA.sandwich / SEA.radar / SEA.splash / SEA.bubbles / SEA.shock (impact ring)
//    SEA.diver(c, x, y, s, p)      Mauricio as a scuba diver (wetsuit, tanks, mask, snorkel); p = MAU.mauBust options
//
//  TPL.custom: a shot whose script supplies its own draw function:  {tpl:'custom', dur:2, draw(c, lt, s, X){...}}
// =====================================================================
(function(){
const {W, H, TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, rng, glow} = FX;

function P(c, pts){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }
function fillStroke(c, fill, lw = 10, stroke = OL){ c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke(); }

// ---------------------------------------------------------------- great white shark
const SK = {top:'#4C5D72', mid:'#7489A0', hi:'#A9BBCD', belly:'#F4F1EA', bellyS:'#D8D3C8', mouth:'#3A0A10', gum:'#B8344E', tooth:'#FFFDF2', fin:'#56687E'};
function sharkBody(c){
  c.beginPath(); c.moveTo(545, -4);
  c.bezierCurveTo(515, -78, 395, -138, 205, -152);
  c.bezierCurveTo(15, -168, -225, -124, -365, -58);
  c.bezierCurveTo(-405, -40, -432, -28, -455, -20);
  c.lineTo(-455, 20);
  c.bezierCurveTo(-412, 30, -332, 72, -182, 112);
  c.bezierCurveTo(-22, 152, 232, 142, 362, 96);
  c.bezierCurveTo(445, 66, 505, 42, 545, -4);
  c.closePath();
}
function sharkTail(c, ang){
  c.save(); c.translate(-448, 0); c.rotate(ang);
  c.beginPath(); c.moveTo(4, -24);
  c.quadraticCurveTo(-70, -120, -175, -268);
  c.quadraticCurveTo(-148, -130, -118, -8);
  c.quadraticCurveTo(-140, 95, -168, 205);
  c.quadraticCurveTo(-66, 112, 4, 24);
  c.closePath();
  const g = c.createLinearGradient(0, -260, 0, 200); g.addColorStop(0, SK.top); g.addColorStop(1, SK.mid);
  fillStroke(c, g, 10);
  c.restore();
}
function sharkEye(c, p){
  const x = 398, y = -50, mood = p.mood || 'angry';
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (mood === 'dead'){ c.strokeStyle = OL; c.lineWidth = 9; P(c, [[x - 16, y - 16], [x + 16, y + 16]]); c.stroke(); P(c, [[x + 16, y - 16], [x - 16, y + 16]]); c.stroke(); c.restore(); return; }
  if (mood === 'scared' || mood === 'frozen'){
    const r = mood === 'scared' ? 30 : 26;
    c.beginPath(); c.ellipse(x, y - 4, r, r*.92, 0, 0, TAU); fillStroke(c, '#FFFFFF', 6);
    const px = mood === 'scared' ? x + 8 + Math.sin((p.t || 0)*30)*2 : x, py = y - 2;
    c.beginPath(); c.arc(px, py, mood === 'scared' ? 7 : 4, 0, TAU); c.fillStyle = OL; c.fill();
    // worried brow
    c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 30, y - 34); c.quadraticCurveTo(x, y - 52, x + 30, y - 46); c.stroke();
    c.restore(); return;
  }
  if (p.eyeGlow) glow(c, x, y, 70, p.eyeGlow, .9);
  // black eye with a cold glint
  c.beginPath(); c.ellipse(x, y, 26, 23, 0, 0, TAU); c.fillStyle = '#07090C'; c.fill();
  c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke();
  c.beginPath(); c.arc(x + 8, y - 8, 6.5, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
  c.beginPath(); c.arc(x - 8, y + 8, 3, 0, TAU); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
  if (mood === 'smug'){ // heavy lid
    c.beginPath(); c.ellipse(x, y, 23, 21, 0, Math.PI, TAU); c.closePath(); fillStroke(c, SK.mid, 5);
  }
  // brow ridge: slants down toward the snout = angry
  const k = mood === 'calm' ? 0 : mood === 'smug' ? -.4 : 1;
  c.beginPath(); c.moveTo(x - 50, y - 40 - 8*k); c.quadraticCurveTo(x, y - 46 + 2*k, x + 44, y - 26 + 14*k); c.lineTo(x + 42, y - 14 + 14*k); c.quadraticCurveTo(x, y - 30, x - 50, y - 28 - 6*k); c.closePath();
  c.fillStyle = '#26303D'; c.fill(); c.strokeStyle = OL; c.lineWidth = 5; c.stroke();
  c.restore();
}
function teethRow(c, x0, y0, x1, y1, n, len, dir, col = SK.tooth){
  for (let i = 0; i < n; i++){
    const u0 = i/n, u1 = (i + 1)/n, um = (u0 + u1)/2;
    const ax = lerp(x0, x1, u0), ay = lerp(y0, y1, u0), bx = lerp(x0, x1, u1), by = lerp(y0, y1, u1);
    const L = len*(.75 + .35*Math.sin(um*Math.PI));
    const mx = lerp(x0, x1, um), my = lerp(y0, y1, um);
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(mx + (bx - ax)*.08, my + dir*L); c.lineTo(bx, by); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OL; c.stroke();
  }
}
function sharkMouth(c, p){
  const jaw = clamp(p.jaw || 0), hx = 300, hy = 66;
  if (jaw < .04){
    // closed: jagged lower teeth peeking out = permanently menacing
    c.save(); c.lineCap = 'round';
    c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(400, 66, 492, 34); c.strokeStyle = OL; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 7; i++){ const u = .12 + i*.12, x = lerp(hx, 492, u), y = lerp(hy, 34, u*u) + 2; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x - 1, y - 16); c.lineTo(x + 8, y); c.closePath(); c.fillStyle = SK.tooth; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
    c.restore(); return;
  }
  const a = jaw*.62;
  const lx = hx + Math.cos(a)*205, ly = hy + Math.sin(a)*205;      // lower jaw tip
  c.save();
  // cavity
  c.beginPath(); c.moveTo(hx - 6, hy - 4); c.quadraticCurveTo(410, 60, 505, 26); c.lineTo(lx + 10, ly - 4); c.quadraticCurveTo(hx + 90, hy + 70*jaw, hx - 6, hy + 6); c.closePath();
  c.fillStyle = SK.mouth; c.fill();
  c.save(); c.clip(); c.fillStyle = SK.gum; c.beginPath(); c.ellipse(lerp(hx, lx, .5), lerp(hy, ly, .5) + 26, 120, 34, a*.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(hx + 20, hy + 10, 50, 0, TAU); c.fill(); c.restore();
  // teeth
  teethRow(c, 312, 62, 498, 30, 9, 34, 1);
  teethRow(c, hx + 16, hy + 12, lx - 4, ly - 6, 8, 30, -1);
  // lower jaw (underside of the head, white)
  c.beginPath(); c.moveTo(hx - 30, hy + 30); c.lineTo(hx + 10, hy + 10); c.lineTo(lx + 12, ly - 2); c.quadraticCurveTo(lx - 30, ly + 34, hx + 40, hy + 60 + 30*jaw); c.closePath();
  fillStroke(c, SK.belly, 8);
  c.beginPath(); c.moveTo(hx - 6, hy - 4); c.quadraticCurveTo(410, 60, 505, 26); c.lineTo(lx + 10, ly - 4); c.quadraticCurveTo(hx + 90, hy + 70*jaw, hx - 6, hy + 6); c.closePath();
  c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.restore();
}
function shark(c, x, y, s, p = {}){
  const t = p.t || 0, sw = p.swim ?? 1;
  const tail = Math.sin(t*5.5*sw)*.2*(p.still ? 0 : 1) + (p.tail || 0);
  const roll = clamp(p.roll || 0);
  c.save(); c.translate(x + (p.shake ? Math.sin(t*80)*p.shake : 0), y + Math.sin(t*2.2)*6*(p.still ? 0 : 1));
  c.rotate(p.rot || 0);
  c.scale(s*(p.flip ? -1 : 1), s*Math.cos(roll*Math.PI));
  c.lineJoin = 'round'; c.lineCap = 'round';
  // fins behind the body
  c.beginPath(); c.moveTo(-318, -54); c.lineTo(-350, -104); c.lineTo(-384, -46); c.closePath(); fillStroke(c, SK.fin, 7);
  c.beginPath(); c.moveTo(-322, 62); c.lineTo(-354, 112); c.lineTo(-380, 54); c.closePath(); fillStroke(c, SK.fin, 7);
  c.beginPath(); c.moveTo(138, -142); c.quadraticCurveTo(40, -248, -36, -346); c.quadraticCurveTo(-58, -254, -130, -128); c.closePath();
  { const g = c.createLinearGradient(0, -346, 0, -130); g.addColorStop(0, '#3C4A5C'); g.addColorStop(1, SK.mid); fillStroke(c, g, 10); }
  c.beginPath(); c.moveTo(60, -150); c.quadraticCurveTo(0, -236, -30, -322); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke();
  sharkTail(c, tail);
  // body
  sharkBody(c);
  const g = c.createLinearGradient(0, -168, 0, 60); g.addColorStop(0, SK.top); g.addColorStop(1, SK.mid);
  c.fillStyle = g; c.fill();
  c.save(); sharkBody(c); c.clip();
  // jagged countershading line, white belly
  c.beginPath(); c.moveTo(560, 8);
  const R = rng(4); let px = 560;
  const pts = [[470, 4], [400, 34], [330, 22], [262, 44], [190, 30], [120, 52], [40, 38], [-40, 50], [-120, 36], [-200, 44], [-290, 28], [-380, 22], [-470, 18]];
  for (const [qx, qy] of pts){ c.lineTo((px + qx)/2, qy + (R() - .5)*16); c.lineTo(qx, qy); px = qx; }
  c.lineTo(-470, 260); c.lineTo(560, 260); c.closePath(); c.fillStyle = SK.belly; c.fill();
  c.fillStyle = SK.bellyS; c.beginPath(); c.ellipse(60, 150, 420, 50, 0, 0, TAU); c.fill();
  // back highlight + scars
  c.fillStyle = 'rgba(190,210,230,.28)'; c.beginPath(); c.ellipse(120, -118, 300, 22, -.05, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(230,238,245,.55)'; c.lineWidth = 5;
  for (const [a1, b1, a2, b2] of [[90, -72, 30, -36], [62, -88, 4, -52], [-150, -70, -196, -40]]){ c.beginPath(); c.moveTo(a1, b1); c.lineTo(a2, b2); c.stroke(); }
  if (p.ice){ c.fillStyle = `rgba(150,220,255,${.28*p.ice})`; c.fillRect(-600, -400, 1300, 800); }
  if (p.tint){ c.fillStyle = p.tint; c.fillRect(-600, -400, 1300, 800); }
  c.restore();
  sharkBody(c); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  if (p.rim){ c.save(); sharkBody(c); c.clip(); c.translate(0, 12); sharkBody(c); c.lineWidth = 14; c.strokeStyle = p.rim; c.globalAlpha = .55; c.stroke(); c.restore(); }
  // gills
  c.strokeStyle = OL; c.lineWidth = 5;
  for (let i = 0; i < 5; i++){ const gx = 262 - i*22; c.beginPath(); c.moveTo(gx + 6, -64 + i*3); c.quadraticCurveTo(gx - 14, -8, gx - 2, 46 - i*2); c.stroke(); }
  sharkMouth(c, p);
  sharkEye(c, p);
  // nostril
  c.fillStyle = OL; c.beginPath(); c.ellipse(500, 4, 8, 4, -.4, 0, TAU); c.fill();
  // pectoral fin (near side)
  c.save(); c.translate(160, 98); c.rotate(Math.sin(t*3*sw)*.06*(p.still ? 0 : 1) + (p.finRot || 0));
  c.beginPath(); c.moveTo(70, -6); c.quadraticCurveTo(-10, 130, -175, 238); c.quadraticCurveTo(-120, 120, -96, 16); c.closePath();
  { const g2 = c.createLinearGradient(0, 0, -100, 240); g2.addColorStop(0, SK.mid); g2.addColorStop(1, '#3C4A5C'); fillStroke(c, g2, 10); }
  c.restore();
  if (p.ice){ // frost sparkles
    c.save(); c.globalAlpha = p.ice; c.strokeStyle = '#E8FAFF'; c.lineWidth = 5; const r2 = rng(8);
    for (let i = 0; i < 9; i++){ const sx = -350 + r2()*800, sy = -120 + r2()*220, ss = 10 + r2()*14; c.beginPath(); c.moveTo(sx - ss, sy); c.lineTo(sx + ss, sy); c.moveTo(sx, sy - ss); c.lineTo(sx, sy + ss); c.stroke(); }
    c.restore();
  }
  c.restore();
  if (p.sweat){ // drops fly off the head (screen space, not flipped)
    for (let i = 0; i < 3; i++){ const k = ((t*2.2 + i*.33) % 1); const dx = (p.flip ? -1 : 1)*(300 + i*40)*s, dy = -170*s - k*90*s; c.save(); c.globalAlpha = 1 - k; c.translate(x + dx + k*40*s*(p.flip ? -1 : 1), y + dy); c.beginPath(); c.moveTo(0, -26*s); c.quadraticCurveTo(18*s, 0, 0, 14*s); c.quadraticCurveTo(-18*s, 0, 0, -26*s); fillStroke(c, '#8FD3FF', 5); c.restore(); }
  }
}

// ---------------------------------------------------------------- orca
const OR = {black:'#15171C', blackL:'#2E3542', white:'#F6F7F4', whiteS:'#D9DEE4', saddle:'#7E8896', mouth:'#40090F', tongue:'#C9566A', tooth:'#FFFDF2'};
function orcaBody(c){
  c.beginPath(); c.moveTo(572, 22);
  c.bezierCurveTo(574, -64, 486, -156, 310, -176);
  c.bezierCurveTo(110, -200, -150, -178, -335, -100);
  c.bezierCurveTo(-415, -64, -468, -38, -505, -24);
  c.lineTo(-505, 24);
  c.bezierCurveTo(-445, 42, -362, 96, -202, 140);
  c.bezierCurveTo(-22, 186, 252, 182, 402, 130);
  c.bezierCurveTo(504, 98, 570, 74, 572, 22);
  c.closePath();
}
function orcaFluke(c, ang){
  c.save(); c.translate(-498, 0); c.rotate(ang);
  c.beginPath(); c.moveTo(6, -24);
  c.bezierCurveTo(-60, -52, -132, -80, -196, -74);
  c.bezierCurveTo(-170, -28, -168, 26, -196, 74);
  c.bezierCurveTo(-132, 80, -60, 52, 6, 24);
  c.closePath(); fillStroke(c, OR.black, 10);
  c.beginPath(); c.moveTo(-20, 0); c.lineTo(-150, 0); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.12)'; c.stroke();
  c.restore();
}
function orcaEye(c, p){
  const x = 404, y = -46, mood = p.mood || 'angry';
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (p.eyeGlow) glow(c, x, y, 90, p.eyeGlow, 1);
  // almond eye
  c.beginPath(); c.moveTo(x - 36, y + 4); c.quadraticCurveTo(x, y - 28, x + 36, y - 6); c.quadraticCurveTo(x, y + 22, x - 36, y + 4); c.closePath();
  c.fillStyle = p.eyeGlow ? '#FFE9D6' : '#EEF1F5'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.arc(x + 8, y - 2, 12, 0, TAU); c.fillStyle = p.eyeGlow ? '#C8101C' : '#5A3A2A'; c.fill();
  c.beginPath(); c.arc(x + 7, y - 2, 6, 0, TAU); c.fillStyle = OL; c.fill();
  c.beginPath(); c.arc(x + 12, y - 7, 3.5, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
  // brow: thick black lid pressing down toward the snout, with a sheen line so it reads on black skin
  const k = mood === 'calm' ? .2 : mood === 'evil' ? 1.25 : 1;
  c.beginPath(); c.moveTo(x - 56, y - 26 - 6*k); c.quadraticCurveTo(x - 4, y - 36 + 6*k, x + 50, y - 6 + 10*k); c.lineTo(x + 50, y - 40); c.lineTo(x - 56, y - 56); c.closePath();
  c.fillStyle = OR.black; c.fill();
  c.beginPath(); c.moveTo(x - 56, y - 26 - 6*k); c.quadraticCurveTo(x - 4, y - 36 + 6*k, x + 50, y - 6 + 10*k); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(x - 50, y - 38 - 6*k); c.quadraticCurveTo(x - 4, y - 48 + 6*k, x + 44, y - 20 + 10*k); c.lineWidth = 5; c.strokeStyle = 'rgba(140,160,190,.45)'; c.stroke();
  c.restore();
}
function orcaMouth(c, p){
  const jaw = clamp(p.jaw || 0), hx = 362, hy = 34;
  if (jaw < .04){
    // closed: long upturned grin with interlocking tooth tips
    c.save(); c.lineCap = 'round';
    c.beginPath(); c.moveTo(568, 32); c.quadraticCurveTo(470, 44, hx, hy - 8); c.quadraticCurveTo(hx - 18, hy - 14, hx - 26, hy - 26); c.strokeStyle = OL; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 8; i++){ const u = .08 + i*.11, x = lerp(560, hx + 10, u), y = 33 + 10*Math.sin(u*Math.PI)*.6 - u*6; const up = i % 2; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x, y + (up ? -14 : 14)); c.lineTo(x + 8, y); c.closePath(); c.fillStyle = OR.tooth; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
    c.restore(); return;
  }
  const a = jaw*.55;
  const lx = hx + Math.cos(a)*215, ly = hy + Math.sin(a)*215;
  c.save();
  const cav = () => { c.beginPath(); c.moveTo(hx - 20, hy - 18); c.quadraticCurveTo(470, 40, 572, 26); c.lineTo(lx + 8, ly); c.quadraticCurveTo(hx + 80, hy + 60*jaw, hx - 20, hy + 2); c.closePath(); };
  cav(); c.fillStyle = OR.mouth; c.fill();
  c.save(); cav(); c.clip(); c.fillStyle = OR.tongue; c.beginPath(); c.ellipse(lerp(hx, lx, .45), lerp(hy, ly, .45) + 30, 110, 30, a*.5, 0, TAU); c.fill(); c.restore();
  // conical teeth, upper and lower
  for (let i = 0; i < 9; i++){ const u = .1 + i*.095, x = lerp(hx + 10, 562, u), y = lerp(hy - 6, 28, u) + 4; c.beginPath(); c.moveTo(x - 9, y - 2); c.quadraticCurveTo(x - 2, y + 18, x + 1, y + 26); c.quadraticCurveTo(x + 5, y + 14, x + 9, y - 2); c.closePath(); c.fillStyle = OR.tooth; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
  for (let i = 0; i < 8; i++){ const u = .14 + i*.1, x = lerp(hx + 14, lx, u), y = lerp(hy + 6, ly, u) - 4; c.beginPath(); c.moveTo(x - 9, y + 2); c.quadraticCurveTo(x - 2, y - 16, x + 1, y - 24); c.quadraticCurveTo(x + 5, y - 12, x + 9, y + 2); c.closePath(); c.fillStyle = OR.tooth; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
  // white lower jaw
  c.beginPath(); c.moveTo(hx - 40, hy + 40); c.lineTo(hx + 4, hy + 8); c.lineTo(lx + 10, ly + 2); c.quadraticCurveTo(lx - 20, ly + 40, hx + 40, hy + 70 + 26*jaw); c.closePath(); fillStroke(c, OR.white, 8);
  cav(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.restore();
}
function orca(c, x, y, s, p = {}){
  const t = p.t || 0, sw = p.swim ?? 1;
  const fl = Math.sin(t*4.2*sw)*.22*(p.still ? 0 : 1) + (p.tail || 0);
  const roll = clamp(p.roll || 0);
  c.save(); c.translate(x + (p.shake ? Math.sin(t*80)*p.shake : 0), y + Math.sin(t*1.8 + 1)*7*(p.still ? 0 : 1));
  c.rotate(p.rot || 0);
  c.scale(s*(p.flip ? -1 : 1), s*Math.cos(roll*Math.PI));
  c.lineJoin = 'round'; c.lineCap = 'round';
  // dorsal fin (tall, sickle-shaped)
  c.beginPath(); c.moveTo(92, -186); c.bezierCurveTo(60, -300, 18, -400, -66, -452); c.bezierCurveTo(-60, -350, -86, -258, -156, -160); c.closePath();
  { const g = c.createLinearGradient(0, -452, 0, -160); g.addColorStop(0, OR.blackL); g.addColorStop(1, OR.black); fillStroke(c, g, 10); }
  c.beginPath(); c.moveTo(40, -200); c.bezierCurveTo(20, -290, -8, -360, -50, -420); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.14)'; c.stroke();
  // far pectoral peeking
  c.save(); c.translate(250, 130); c.rotate(.2 + Math.sin(t*2.6*sw + 1)*.08); c.beginPath(); c.moveTo(30, 0); c.bezierCurveTo(20, 90, -50, 150, -90, 140); c.bezierCurveTo(-110, 120, -40, 50, -20, 0); c.closePath(); fillStroke(c, '#0B0C10', 8); c.restore();
  orcaFluke(c, fl);
  orcaBody(c);
  const g = c.createLinearGradient(0, -200, 0, 120); g.addColorStop(0, OR.blackL); g.addColorStop(.55, OR.black); g.addColorStop(1, '#0B0C10');
  c.fillStyle = g; c.fill();
  c.save(); orcaBody(c); c.clip();
  // white chin + belly
  c.beginPath(); c.moveTo(580, 36); c.bezierCurveTo(480, 74, 340, 92, 170, 116); c.bezierCurveTo(60, 128, -20, 142, -70, 170); c.lineTo(-70, 300); c.lineTo(620, 300); c.closePath(); c.fillStyle = OR.white; c.fill();
  // flank patch sweeping up behind
  c.beginPath(); c.moveTo(-40, 162); c.bezierCurveTo(-96, 80, -176, 0, -300, -34); c.bezierCurveTo(-262, 26, -236, 104, -170, 172); c.closePath(); c.fillStyle = OR.white; c.fill();
  c.fillStyle = OR.whiteS; c.beginPath(); c.ellipse(140, 168, 300, 34, 0, 0, TAU); c.fill();
  // saddle patch
  c.fillStyle = OR.saddle; c.globalAlpha = .75; c.beginPath(); c.ellipse(-70, -168, 130, 34, .05, 0, TAU); c.fill(); c.globalAlpha = 1;
  // eye patch
  c.beginPath(); c.ellipse(300, -82, 78, 30, .2, 0, TAU); c.fillStyle = OR.white; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke();
  // top sheen
  c.fillStyle = 'rgba(150,175,205,.16)'; c.beginPath(); c.ellipse(160, -150, 320, 22, -.04, 0, TAU); c.fill();
  if (p.tint){ c.fillStyle = p.tint; c.fillRect(-600, -500, 1300, 900); }
  c.restore();
  orcaBody(c); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  if (p.rim){ c.save(); orcaBody(c); c.clip(); c.translate(0, 14); orcaBody(c); c.lineWidth = 16; c.strokeStyle = p.rim; c.globalAlpha = .6; c.stroke(); c.restore(); }
  orcaMouth(c, p);
  orcaEye(c, p);
  // near pectoral paddle
  c.save(); c.translate(318, 126); c.rotate(Math.sin(t*2.6*sw)*.1*(p.still ? 0 : 1) + (p.finRot || 0));
  c.beginPath(); c.moveTo(14, -6); c.bezierCurveTo(8, 110, -70, 190, -140, 176); c.bezierCurveTo(-176, 160, -90, 60, -60, -4); c.closePath();
  { const g2 = c.createLinearGradient(0, 0, -100, 180); g2.addColorStop(0, OR.blackL); g2.addColorStop(1, OR.black); fillStroke(c, g2, 10); }
  c.restore();
  c.restore();
}

// ---------------------------------------------------------------- sets
const SNOW = Array.from({length:90}, (_, i) => { const r = rng(300 + i); return {x:r()*1800 - 360, y:r()*2400 - 240, r:r()*3 + 1, z:r()}; });
const FISH = Array.from({length:26}, (_, i) => { const r = rng(900 + i); return {x:r()*600, y:r()*220, p:r()*TAU}; });
function water(c, t, o = {}){
  const px = o.px || 0, dark = o.dark ?? 0;
  const g = c.createLinearGradient(0, -300, 0, H + 300);
  g.addColorStop(0, o.a || '#2C7FB0'); g.addColorStop(.38, o.mid || '#0F4469'); g.addColorStop(1, o.b || '#031421');
  c.fillStyle = g; c.fillRect(-700, -700, W + 1400, H + 1400);
  // surface shimmer at the very top
  if (o.surface !== false){
    c.save(); c.globalAlpha = .55; c.fillStyle = 'rgba(190,235,255,.35)';
    for (let i = 0; i < 3; i++){ c.beginPath(); for (let x = -400; x <= W + 400; x += 30){ const y = -40 + i*34 + Math.sin(x*.01 + t*1.8 + i)*12; x === -400 ? c.moveTo(x, y) : c.lineTo(x, y); } c.lineTo(W + 400, -400); c.lineTo(-400, -400); c.closePath(); c.fill(); }
    c.restore();
  }
  // god rays
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++){ const x = -120 + i*200 + Math.sin(t*.45 + i*1.3)*50 - px*.15; const rg = c.createLinearGradient(0, -200, 0, 1500); rg.addColorStop(0, `rgba(150,215,255,${.16*(1 - dark)})`); rg.addColorStop(1, 'rgba(150,215,255,0)'); c.fillStyle = rg; c.beginPath(); c.moveTo(x - 40, -200); c.lineTo(x + 40, -200); c.lineTo(x + 230, 1500); c.lineTo(x - 70, 1500); c.closePath(); c.fill(); }
  c.restore();
  // distant fish school drifting
  if (o.fish !== false){
    c.save(); c.fillStyle = `rgba(8,40,64,${.7})`;
    const fx0 = ((t*60 - px*.3) % 1900) - 500, fy0 = o.fishY ?? 520;
    for (const f of FISH){ const x = fx0 + f.x, y = fy0 + f.y + Math.sin(t*2 + f.p)*10; c.beginPath(); c.ellipse(x, y, 16, 6, 0, 0, TAU); c.moveTo(x - 14, y); c.lineTo(x - 26, y - 7); c.lineTo(x - 26, y + 7); c.closePath(); c.fill(); }
    c.restore();
  }
  // far rocks + kelp (parallax layer 1)
  const fl = o.floor ?? 1580;
  c.save(); c.translate(-px*.35, 0);
  c.fillStyle = '#082436';
  c.beginPath(); c.moveTo(-800, H + 400); c.lineTo(-800, fl + 40);
  for (let x = -800; x <= W + 800; x += 90){ const r = rng(Math.floor((x + 800)/90) + 11)(); c.lineTo(x + 45, fl - 60 - r*160); c.lineTo(x + 90, fl + 10 - r*40); }
  c.lineTo(W + 800, H + 400); c.closePath(); c.fill();
  for (let i = 0; i < 9; i++){ const kx = -500 + i*260 + (i % 2)*70, kh = 360 + (i % 3)*140; c.strokeStyle = i % 2 ? '#0B3A3A' : '#0A3030'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(kx, fl + 40); for (let k = 1; k <= 8; k++){ const yy = fl + 40 - kh*k/8; c.lineTo(kx + Math.sin(t*1.4 + k*.6 + i)*16*k/8 + Math.sin(k)*8, yy); } c.stroke(); }
  c.restore();
  // near rocks (parallax layer 2)
  c.save(); c.translate(-px*.7, 0);
  c.fillStyle = '#041520';
  c.beginPath(); c.moveTo(-800, H + 400); c.lineTo(-800, fl + 190);
  for (let x = -800; x <= W + 800; x += 140){ const r = rng(Math.floor((x + 800)/140) + 77)(); c.quadraticCurveTo(x + 40, fl + 100 - r*170, x + 140, fl + 170 - r*30); }
  c.lineTo(W + 800, H + 400); c.closePath(); c.fill();
  c.restore();
  // marine snow
  c.save(); c.fillStyle = 'rgba(200,235,250,.55)';
  for (const s of SNOW){ const y = ((s.y + t*(14 + s.z*30)) % 2400) - 240, x = s.x - px*(.2 + s.z*.6) + Math.sin(t + s.y)*8; c.globalAlpha = .3 + s.z*.5; c.beginPath(); c.arc(((x % 1800) + 1800) % 1800 - 360, y, s.r*(.6 + s.z), 0, TAU); c.fill(); }
  c.restore();
  if (dark > 0){ c.fillStyle = `rgba(2,6,14,${dark})`; c.fillRect(-700, -700, W + 1400, H + 1400); }
}
function cloudBlob(c, x, y, w, col){ c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, w*.32, 0, 0, TAU); c.ellipse(x - w*.45, y + w*.06, w*.5, w*.26, 0, 0, TAU); c.ellipse(x + w*.5, y + w*.04, w*.55, w*.24, 0, 0, TAU); c.ellipse(x + w*.1, y - w*.15, w*.45, w*.28, 0, 0, TAU); c.fill(); }
function islands(c, t, hy, o = {}){
  const s = o.islandS || 1, x0 = o.islandX ?? 300;
  c.save(); c.translate(x0, hy); c.scale(s, s);
  // main jagged island
  c.fillStyle = o.rock || '#3B4250';
  c.beginPath(); c.moveTo(-320, 10); c.lineTo(-260, -60); c.lineTo(-210, -40); c.lineTo(-150, -150); c.lineTo(-90, -110); c.lineTo(-40, -230); c.lineTo(10, -170); c.lineTo(60, -190); c.lineTo(120, -90); c.lineTo(170, -110); c.lineTo(240, -20); c.lineTo(300, 10); c.closePath(); c.fill();
  c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(-40, -230); c.lineTo(10, -170); c.lineTo(-30, -120); c.lineTo(-90, -110); c.closePath(); c.fill();
  // lighthouse on the peak
  c.fillStyle = '#F2EFE6'; c.beginPath(); c.moveTo(-52, -228); c.lineTo(-28, -228); c.lineTo(-32, -290); c.lineTo(-48, -290); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
  c.fillStyle = '#E8B931'; c.fillRect(-50, -304, 20, 14); c.strokeRect(-50, -304, 20, 14);
  const beam = (Math.sin(t*1.5) + 1)/2; c.save(); c.globalAlpha = .18 + .2*beam; c.fillStyle = '#FFF3B0'; c.beginPath(); c.moveTo(-40, -297); c.lineTo(400, -360 + beam*80); c.lineTo(400, -250 + beam*80); c.closePath(); c.fill(); c.restore();
  // small stacks
  c.fillStyle = o.rock2 || '#30363F';
  c.beginPath(); c.moveTo(330, 10); c.lineTo(370, -60); c.lineTo(400, -40); c.lineTo(430, -90); c.lineTo(470, 10); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-480, 10); c.lineTo(-450, -40); c.lineTo(-420, -20); c.lineTo(-400, 10); c.closePath(); c.fill(); c.stroke();
  // seals on the rocks
  c.fillStyle = '#5A4A3E'; for (const [sx, sy] of [[-230, -48], [-190, -40], [150, -82], [200, -60], [380, -50]]){ c.beginPath(); c.ellipse(sx, sy, 16, 7, -.2, 0, TAU); c.fill(); }
  c.restore();
}
const GULLS = Array.from({length:6}, (_, i) => { const r = rng(40 + i); return {x:r()*W, y:120 + r()*400, s:.6 + r()*.6, p:r()*TAU}; });
function surface(c, t, o = {}){
  const hy = o.hy ?? 900, px = o.px || 0;
  const g = c.createLinearGradient(0, -400, 0, hy);
  g.addColorStop(0, o.sky || '#26334A'); g.addColorStop(.7, o.sky2 || '#5E6E88'); g.addColorStop(1, o.sky3 || '#A7A9B3');
  c.fillStyle = g; c.fillRect(-700, -700, W + 1400, hy + 700);
  // low sun glow through clouds
  glow(c, 760 - px*.1, hy - 140, 520, o.sunCol || 'rgba(255,190,140,.38)');
  // clouds (two layers, drifting)
  c.save(); c.translate(-px*.1, 0);
  for (let i = 0; i < 6; i++){ const x = ((i*260 + t*12) % 1600) - 300, y = 140 + (i % 3)*110; cloudBlob(c, x, y, 190 + (i % 2)*70, 'rgba(30,38,54,.55)'); }
  for (let i = 0; i < 5; i++){ const x = ((i*330 + 120 + t*22) % 1700) - 300, y = 330 + (i % 2)*120; cloudBlob(c, x, y, 150, 'rgba(70,82,104,.5)'); }
  c.restore();
  // gulls
  if (o.gulls !== false){ c.save(); c.strokeStyle = '#1A1E26'; c.lineWidth = 5; c.lineCap = 'round';
    for (const b of GULLS){ const x = ((b.x + t*70*b.s - px*.2) % (W + 300)) - 150, y = b.y + Math.sin(t*2 + b.p)*16, f = Math.sin(t*9 + b.p)*10*b.s; c.beginPath(); c.moveTo(x - 26*b.s, y - f); c.quadraticCurveTo(x - 10*b.s, y - 10*b.s, x, y); c.quadraticCurveTo(x + 10*b.s, y - 10*b.s, x + 26*b.s, y - f); c.stroke(); }
    c.restore(); }
  // islands on the horizon
  if (o.islands !== false){ c.save(); c.translate(-px*.25, 0); islands(c, t, hy, o); c.restore(); }
  // sea
  const sg = c.createLinearGradient(0, hy, 0, H + 400); sg.addColorStop(0, o.sea || '#3C5872'); sg.addColorStop(.25, o.sea2 || '#1E3D58'); sg.addColorStop(1, o.sea3 || '#0A1C2C');
  c.fillStyle = sg; c.fillRect(-700, hy, W + 1400, H + 1100 - hy);
  // sun glint on the water
  c.save(); c.globalAlpha = .35; c.fillStyle = '#FFD9B0'; for (let i = 0; i < 14; i++){ const yy = hy + 12 + i*i*3.2, ww = 40 + i*18; c.fillRect(760 - px*.1 - ww/2 + Math.sin(t*3 + i)*20, yy, ww, 4 + i*.4); } c.restore();
  // wave rows, growing toward the camera
  c.lineCap = 'round';
  for (let r = 0; r < 14; r++){
    const y = hy + 20 + r*r*6.5 + r*18, amp = 3 + r*1.6, k = .02 - r*.0009;
    c.strokeStyle = `rgba(200,225,240,${.18 + r*.025})`; c.lineWidth = 2 + r*.7;
    c.beginPath(); for (let x = -500; x <= W + 500; x += 24){ const yy = y + Math.sin(x*k + t*(1.3 + r*.08) + r*1.7 - px*.002*r)*amp; x === -500 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
  }
}
function boat(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y + Math.sin(t*1.7)*8*s); c.rotate(Math.sin(t*1.3)*.025); c.scale(s*(o.flip ? -1 : 1), s);
  c.lineJoin = 'round';
  // cabin
  c.beginPath(); c.moveTo(-170, -70); c.lineTo(-150, -190); c.lineTo(120, -190); c.lineTo(170, -70); c.closePath(); fillStroke(c, '#F3F1EA', 8);
  c.fillStyle = '#2B3A55'; for (let i = 0; i < 4; i++){ c.beginPath(); c.roundRect(-128 + i*66, -170, 50, 54, 8); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); }
  c.beginPath(); c.moveTo(-160, -196); c.lineTo(130, -196); c.lineTo(110, -222); c.lineTo(-140, -222); c.closePath(); fillStroke(c, '#C92A2A', 7);
  // tourists along the rail
  const cols = ['#F59F00', '#4DABF7', '#E64980', '#94D82D', '#FFFFFF', '#845EF7'];
  for (let i = 0; i < 6; i++){ const tx = -250 + i*92, ty = -78 + Math.sin(t*3 + i)*2;
    c.fillStyle = cols[i]; c.beginPath(); c.roundRect(tx - 24, ty, 48, 50, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    c.fillStyle = ['#F2C4A0', '#E2A97E', '#F3CDB0', '#C68B5E', '#F0C29C', '#8D5A3B'][i]; c.beginPath(); c.arc(tx, ty - 16, 22, 0, TAU); c.fill(); c.stroke();
    if (i % 2){ c.fillStyle = cols[(i + 2) % 6]; c.beginPath(); c.ellipse(tx, ty - 34, 30, 8, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(tx, ty - 34, 16, Math.PI, TAU); c.fill(); c.stroke(); }
    if (i === 1 || i === 4){ c.fillStyle = '#222'; c.fillRect(tx - 14, ty - 10, 28, 18); if ((t*1.3 + i) % 2.2 < .08){ glow(c, tx, ty - 2, 80, 'rgba(255,255,255,.9)'); } }
  }
  // rail
  c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-300, -40); c.lineTo(300, -40); c.stroke();
  for (let i = 0; i <= 8; i++){ c.beginPath(); c.moveTo(-300 + i*75, -40); c.lineTo(-300 + i*75, 0); c.stroke(); }
  // hull
  c.beginPath(); c.moveTo(-330, -4); c.lineTo(360, -4); c.quadraticCurveTo(350, 60, 300, 100); c.lineTo(-290, 100); c.quadraticCurveTo(-320, 60, -330, -4); c.closePath(); fillStroke(c, '#FAFAF7', 9);
  c.save(); c.clip(); c.fillStyle = '#1C3D6E'; c.fillRect(-400, 40, 800, 26); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-400, 70, 800, 40); c.restore();
  c.fillStyle = OL; c.font = '900 34px "Inter Display", sans-serif'; c.textAlign = 'center'; c.fillText('WHALE TOURS', 0, 32);
  c.restore();
  // water line foam
  c.save(); c.strokeStyle = 'rgba(235,245,250,.8)'; c.lineWidth = 7*s; c.lineCap = 'round';
  for (let i = 0; i < 3; i++){ c.beginPath(); for (let k = -360; k <= 380; k += 20){ const yy = y + 96*s + Math.sin(k*.05 + t*4 + i*2)*6*s + i*12*s; k === -360 ? c.moveTo(x + k*s, yy) : c.lineTo(x + k*s, yy); } c.globalAlpha = .7 - i*.2; c.stroke(); }
  c.restore();
}
function fin(c, x, y, s, t, o = {}){
  const rise = clamp(o.rise ?? 1);
  c.save(); c.translate(x, y); c.scale(s*(o.flip ? -1 : 1), s);
  // wake
  c.strokeStyle = 'rgba(235,245,250,.85)'; c.lineWidth = 8; c.lineCap = 'round';
  for (let i = 0; i < 4; i++){ const k = ((t*1.8 + i*.25) % 1); c.globalAlpha = (1 - k)*rise; c.beginPath(); c.moveTo(-40 - k*260, 6 + k*30); c.quadraticCurveTo(-120 - k*300, 10 + k*40, -200 - k*320, 4 + k*48); c.stroke(); c.beginPath(); c.moveTo(-40 - k*260, 6 - k*10); c.quadraticCurveTo(-120 - k*300, 0, -200 - k*320, -2); c.stroke(); }
  c.globalAlpha = 1;
  c.save(); c.beginPath(); c.rect(-400, -700, 800, 704); c.clip();
  c.translate(0, (1 - rise)*460);
  c.beginPath(); c.moveTo(90, 4); c.bezierCurveTo(60, -140, 20, -300, -60, -420); c.bezierCurveTo(-56, -300, -100, -150, -160, 4); c.closePath();
  const g = c.createLinearGradient(0, -420, 0, 0); g.addColorStop(0, '#2E3542'); g.addColorStop(1, '#0E1014'); fillStroke(c, g, 10);
  c.beginPath(); c.moveTo(30, -10); c.bezierCurveTo(10, -150, -10, -280, -50, -380); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke();
  c.restore();
  // splash ring at the base
  c.fillStyle = 'rgba(240,248,252,.9)'; for (let i = 0; i < 7; i++){ const a = Math.PI + i*Math.PI/6, r = 60 + Math.sin(t*10 + i)*8; c.beginPath(); c.ellipse(-30 + Math.cos(a)*r*1.4, 4 + Math.sin(a)*r*.2, 22, 9, 0, 0, TAU); c.fill(); }
  c.restore();
}
function liver(c, x, y, s, t = 0, o = {}){
  c.save(); c.translate(x, y); c.rotate((o.rot || 0) + Math.sin(t*3)*.04); c.scale(s, s);
  if (o.glow) glow(c, 0, 0, 300, o.glow);
  const lobe = (sx) => { c.beginPath(); c.moveTo(sx*14, -120); c.bezierCurveTo(sx*120, -130, sx*150, -40, sx*130, 60); c.bezierCurveTo(sx*112, 150, sx*80, 230, sx*46, 250); c.bezierCurveTo(sx*20, 200, sx*10, 60, sx*14, -120); c.closePath(); };
  for (const sx of [-1, 1]){ lobe(sx); const g = c.createLinearGradient(0, -130, 0, 250); g.addColorStop(0, '#C76A3C'); g.addColorStop(1, '#7A3320'); fillStroke(c, g, 9); }
  c.beginPath(); c.ellipse(0, -118, 46, 22, 0, 0, TAU); fillStroke(c, '#A9512F', 8);
  c.fillStyle = 'rgba(255,240,200,.5)'; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*86, -50, 16, 44, sx*.25, 0, TAU); c.fill(); c.beginPath(); c.ellipse(sx*70, 90, 8, 22, sx*.2, 0, TAU); c.fill(); }
  // oily drips
  c.fillStyle = '#E8B44A'; c.strokeStyle = OL; c.lineWidth = 4; for (const [dx, dy, ph] of [[-60, 210, 0], [70, 230, .5]]){ const k = (t*1.2 + ph) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.arc(dx, dy + k*90, 9, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1;
  c.restore();
}
function sandwich(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  const tri = (dy, col, crust) => { c.beginPath(); c.moveTo(-90, 60 + dy); c.lineTo(90, 60 + dy); c.lineTo(0, -70 + dy); c.closePath(); fillStroke(c, crust, 7); c.beginPath(); c.moveTo(-66, 48 + dy); c.lineTo(66, 48 + dy); c.lineTo(0, -46 + dy); c.closePath(); c.fillStyle = col; c.fill(); };
  tri(22, '#F7E2B5', '#D9993F');
  c.fillStyle = '#7CC243'; c.beginPath(); c.moveTo(-104, 66); for (let i = 0; i <= 12; i++) c.lineTo(-104 + i*17.3, 56 + (i % 2)*16); c.lineTo(104, 80); c.lineTo(-104, 80); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#E8423A'; c.beginPath(); c.roundRect(-92, 50, 184, 16, 8); c.fill(); c.stroke();
  c.fillStyle = '#FFD43B'; c.beginPath(); c.moveTo(-96, 40); c.lineTo(96, 40); c.lineTo(78, 60); c.lineTo(-60, 54); c.closePath(); c.fill(); c.stroke();
  tri(-10, '#F7E2B5', '#D9993F');
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-12, -30, 18, 6, -1, 0, TAU); c.fill();
  c.restore();
}
function smallFish(c, x, y, s, col, t = 0, flip = false){
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); const w = Math.sin(t*16 + x)*.3;
  c.beginPath(); c.moveTo(40, 0); c.quadraticCurveTo(10, -26, -30, -4); c.lineTo(-56, -24 + w*20); c.lineTo(-50, 0); c.lineTo(-56, 24 + w*20); c.lineTo(-30, 4); c.quadraticCurveTo(10, 26, 40, 0); c.closePath();
  fillStroke(c, col, 5); c.fillStyle = OL; c.beginPath(); c.arc(22, -4, 4, 0, TAU); c.fill();
  c.restore();
}
function topShark(c, x, y, s, ang, t = 0, o = {}){ // seen from above, nose along +x after rotation
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); const w = Math.sin(t*9 + x*.01)*.25;
  c.save(); c.translate(-120, 0); c.rotate(w); c.beginPath(); c.moveTo(10, -10); c.quadraticCurveTo(-40, -20, -80, -62); c.quadraticCurveTo(-64, 0, -80, 62); c.quadraticCurveTo(-40, 20, 10, 10); c.closePath(); fillStroke(c, o.col || '#6F8399', 6); c.restore();
  c.beginPath(); c.moveTo(-60, 0); c.lineTo(-30, -96); c.lineTo(0, -30); c.closePath(); c.moveTo(-60, 0); c.lineTo(-30, 96); c.lineTo(0, 30); c.closePath(); fillStroke(c, o.col2 || '#5A6D82', 6);
  c.beginPath(); c.moveTo(150, 0); c.bezierCurveTo(140, -40, 60, -46, -20, -34); c.bezierCurveTo(-90, -24, -130, -12, -140, 0); c.bezierCurveTo(-130, 12, -90, 24, -20, 34); c.bezierCurveTo(60, 46, 140, 40, 150, 0); c.closePath(); fillStroke(c, o.col || '#6F8399', 7);
  c.beginPath(); c.moveTo(20, 0); c.lineTo(-40, 0); c.lineWidth = 10; c.strokeStyle = 'rgba(30,40,55,.6)'; c.stroke();
  c.restore();
}
function topIsland(c, x, y, s, t = 0){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = 'rgba(235,248,255,.75)'; c.lineWidth = 14; for (let i = 0; i < 2; i++){ c.globalAlpha = .6 - i*.25; c.beginPath(); for (let a = 0; a <= TAU + .01; a += .2){ const r = 250 + i*36 + Math.sin(a*5 + t*2 + i)*12 + Math.sin(a*3)*30; a === 0 ? c.moveTo(Math.cos(a)*r*1.15, Math.sin(a)*r*.9) : c.lineTo(Math.cos(a)*r*1.15, Math.sin(a)*r*.9); } c.stroke(); }
  c.globalAlpha = 1;
  c.beginPath(); for (let a = 0; a <= TAU + .01; a += .18){ const r = 230 + Math.sin(a*5)*24 + Math.sin(a*3 + 1)*34 + Math.sin(a*11)*8; a === 0 ? c.moveTo(Math.cos(a)*r*1.15, Math.sin(a)*r*.9) : c.lineTo(Math.cos(a)*r*1.15, Math.sin(a)*r*.9); } c.closePath();
  fillStroke(c, '#6B6458', 9);
  c.fillStyle = '#857C6D'; c.beginPath(); c.ellipse(-30, -30, 150, 100, .3, 0, TAU); c.fill();
  c.fillStyle = '#9C927F'; c.beginPath(); c.ellipse(-50, -50, 70, 45, .3, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(40,30,20,.4)'; c.lineWidth = 6; for (const [a1, b1, a2, b2] of [[-160, 40, -40, 110], [40, -120, 150, -20], [-120, -90, -30, -150]]){ c.beginPath(); c.moveTo(a1, b1); c.lineTo(a2, b2); c.stroke(); }
  c.fillStyle = '#F2EFE6'; c.beginPath(); c.arc(-50, -50, 16, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#4A3C32'; for (const [sx, sy] of [[140, 60], [160, 90], [120, 110], [-170, 80], [-150, 120], [60, 150]]){ c.beginPath(); c.ellipse(sx, sy, 14, 8, .4, 0, TAU); c.fill(); }
  c.restore();
}
function rock(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-260, 40); c.bezierCurveTo(-280, -120, -200, -260, -60, -300); c.bezierCurveTo(60, -330, 200, -250, 250, -120); c.bezierCurveTo(290, -20, 270, 40, 260, 40); c.closePath();
  const g = c.createLinearGradient(0, -320, 0, 40); g.addColorStop(0, o.a || '#3E5566'); g.addColorStop(1, o.b || '#14222D'); fillStroke(c, g, 9);
  c.fillStyle = 'rgba(160,200,220,.18)'; c.beginPath(); c.ellipse(-80, -230, 90, 30, -.3, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-120, -150); c.lineTo(-40, -60); c.moveTo(80, -220); c.lineTo(120, -110); c.stroke();
  c.fillStyle = '#2F6B4A'; for (let i = 0; i < 5; i++){ c.beginPath(); c.ellipse(-200 + i*100, 30, 40, 14, 0, 0, TAU); c.fill(); }
  c.restore();
}
function radar(c, x, y, r, t, o = {}){
  c.save(); c.translate(x, y);
  c.beginPath(); c.roundRect(-r - 40, -r - 40, 2*r + 80, 2*r + 80, 40); fillStroke(c, '#2A2F36', 12);
  c.beginPath(); c.roundRect(-r - 18, -r - 18, 2*r + 36, 2*r + 36, 28); c.fillStyle = '#051B10'; c.fill();
  c.save(); c.beginPath(); c.roundRect(-r - 18, -r - 18, 2*r + 36, 2*r + 36, 28); c.clip();
  c.strokeStyle = 'rgba(80,255,140,.28)'; c.lineWidth = 3; for (let k = 1; k <= 4; k++){ c.beginPath(); c.arc(0, 0, r*k/4, 0, TAU); c.stroke(); }
  c.beginPath(); c.moveTo(-r - 20, 0); c.lineTo(r + 20, 0); c.moveTo(0, -r - 20); c.lineTo(0, r + 20); c.stroke();
  const a = t*2.4; const sg = c.createConicGradient ? c.createConicGradient(a - .9, 0, 0) : null;
  if (sg){ sg.addColorStop(0, 'rgba(80,255,140,0)'); sg.addColorStop(.14, 'rgba(80,255,140,.35)'); sg.addColorStop(.145, 'rgba(80,255,140,0)'); c.fillStyle = sg; c.fillRect(-r - 20, -r - 20, 2*r + 40, 2*r + 40); }
  c.strokeStyle = 'rgba(120,255,170,.9)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a)*r*1.4, Math.sin(a)*r*1.4); c.stroke();
  if (o.island){ c.fillStyle = 'rgba(80,255,140,.5)'; c.beginPath(); c.moveTo(-40, 10); c.lineTo(-20, -30); c.lineTo(10, -20); c.lineTo(40, -40); c.lineTo(50, 20); c.lineTo(0, 30); c.closePath(); c.fill(); }
  (o.blips || []).forEach(b => { const al = b.alpha ?? 1; if (al <= 0) return; c.save(); c.globalAlpha = al; const col = b.color || '#7CFFB0'; glow(c, b.x, b.y, (b.r || 16)*3, col.replace(')', ',.5)').replace('rgb', 'rgba')); c.fillStyle = col; c.beginPath(); c.arc(b.x, b.y, b.r || 14, 0, TAU); c.fill(); if (b.label){ FX.text(c, b.label, b.x, b.y - (b.r || 14) - 26, 30, {color:col, stroke:'#051B10', strokeW:8}); } c.restore(); });
  c.restore();
  c.restore();
}
function splash(c, x, y, s, k, o = {}){ // k: 0..1 life
  if (k <= 0 || k >= 1) return;
  c.save(); c.translate(x, y); c.scale(s, s); const r = rng(o.seed || 3);
  c.fillStyle = o.color || 'rgba(240,250,255,.95)'; c.strokeStyle = OL; c.lineWidth = 5;
  for (let i = 0; i < 16; i++){ const a = -Math.PI*(.1 + r()*.8), v = 300 + r()*420, px = Math.cos(a)*v*k, py = Math.sin(a)*v*k + 900*k*k, rr = (14 + r()*20)*(1 - k*.7); c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
function bubbles(c, x, y, s, t, k = 1, o = {}){
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s); const r = rng(o.seed || 9);
  c.strokeStyle = 'rgba(220,245,255,.85)'; c.fillStyle = 'rgba(220,245,255,.18)'; c.lineWidth = 4;
  for (let i = 0; i < (o.n || 22); i++){ const sp = 120 + r()*260, ph = r(), life = ((t*(o.speed || 1)*sp/400 + ph) % 1), bx = (r() - .5)*(o.w || 260) + Math.sin(t*4 + i)*12, by = -life*(o.h || 600), br = (6 + r()*16)*(.6 + life*.6); c.globalAlpha = k*Math.sin(life*Math.PI); c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
function shock(c, x, y, k, o = {}){ // expanding impact ring + spikes
  if (k <= 0 || k >= 1) return;
  c.save(); c.translate(x, y); const R = lerp(60, o.r || 760, easeOut(k));
  c.globalAlpha = 1 - k; c.strokeStyle = o.color || '#FFFFFF'; c.lineWidth = lerp(46, 4, k); c.beginPath(); c.ellipse(0, 0, R, R*(o.squash || .8), 0, 0, TAU); c.stroke();
  c.lineWidth = lerp(18, 2, k); for (let i = 0; i < 14; i++){ const a = i*TAU/14 + .2; c.beginPath(); c.moveTo(Math.cos(a)*R*.55, Math.sin(a)*R*.55*(o.squash || .8)); c.lineTo(Math.cos(a)*R*1.1, Math.sin(a)*R*1.1*(o.squash || .8)); c.stroke(); }
  c.restore();
}

// ---------------------------------------------------------------- custom shots
// ---------------------------------------------------------------- Mauricio as a scuba diver
// SEA.diver(c, x, y, s, p): Mauricio's bust (same args as MAU.mauBust; (x,y) = head centre, head radius 100*s)
// in a dark wetsuit (yellow chest stripe, his "?" pin) with twin air tanks, a yellow dive mask over his eyes and a snorkel. p.bubbles = false hides the bubbles.
const DIVE = {jacket:'#22303F', jacketL:'#3D5770', jacketD:'#141C26', shirt:'#FFD43B', pocket:'#22303F'};
function diveTanks(c){
  for (const sx of [-1, 1]){
    c.save(); c.translate(sx*150, 0);
    c.beginPath(); c.roundRect(-38, 10, 76, 330, 34); fillStroke(c, '#FFC94A', 8);
    c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(10, 30, 20, 290);
    c.beginPath(); c.roundRect(-16, -22, 32, 36, 6); fillStroke(c, '#9AA5B1', 7);   // valve
    c.beginPath(); c.roundRect(-26, -34, 52, 16, 6); fillStroke(c, '#5C6773', 6);
    c.restore();
  }
}
function diveMask(c){
  // strap around the head
  c.save(); c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.clip();
  c.lineCap = 'butt'; c.strokeStyle = OL; c.lineWidth = 26; c.beginPath(); c.moveTo(-120, -6); c.lineTo(120, -6); c.stroke();
  c.strokeStyle = '#2B2F36'; c.lineWidth = 14; c.stroke(); c.restore();
  // frame, nose pocket, glass
  c.beginPath(); c.moveTo(-26, 38); c.lineTo(-16, 62); c.lineTo(16, 62); c.lineTo(26, 38); c.closePath(); fillStroke(c, '#FFD43B', 7);
  c.beginPath(); c.roundRect(-84, -54, 168, 96, 34); fillStroke(c, '#FFD43B', 8);
  c.beginPath(); c.roundRect(-70, -42, 140, 72, 24); c.fillStyle = 'rgba(150,225,255,.32)'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.save(); c.beginPath(); c.roundRect(-70, -42, 140, 72, 24); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(-50, 18); c.lineTo(-18, -34); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(-30, 22); c.lineTo(-6, -18); c.stroke(); c.restore();
  // snorkel: clipped to the strap, the mouthpiece dangling (he's screaming, it fell out)
  const tube = [[104, -170], [112, -60], [104, 10], [80, 52], [52, 62]];
  for (const [col, lw] of [[OL, 36], ['#FF8A2A', 22]]){ c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...tube[0]); c.bezierCurveTo(...tube[1], ...tube[2], ...tube[3]); c.lineTo(...tube[4]); c.stroke(); }
  c.beginPath(); c.roundRect(28, 48, 30, 28, 8); fillStroke(c, '#2B2F36', 6);
  c.beginPath(); c.roundRect(86, -192, 36, 34, 10); fillStroke(c, '#FFD43B', 7);
  c.beginPath(); c.roundRect(94, -44, 32, 18, 6); fillStroke(c, '#2B2F36', 6);   // clip on the strap
}
function diveSuit(c){
  const chest = () => { c.beginPath(); c.moveTo(-50, 110); c.bezierCurveTo(-100, 140, -128, 200, -128, 268); c.lineTo(-166, 294); c.lineTo(-166, 360); c.lineTo(-150, 990); c.lineTo(150, 990); c.lineTo(166, 360); c.lineTo(166, 294); c.lineTo(128, 268); c.bezierCurveTo(128, 200, 100, 140, 50, 110); c.closePath(); };
  chest(); c.fillStyle = DIVE.jacket; c.fill();
  c.save(); chest(); c.clip();
  c.fillStyle = '#FFD43B'; c.beginPath(); c.moveTo(-160, 330); c.lineTo(160, 230); c.lineTo(160, 280); c.lineTo(-160, 380); c.closePath(); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.fillStyle = DIVE.jacketD; c.fillRect(-12, 120, 24, 900);
  c.restore();
  c.strokeStyle = '#9AA5B1'; c.lineWidth = 5; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(0, 130); c.lineTo(0, 990); c.stroke(); c.setLineDash([]);
  // collar
  c.beginPath(); c.roundRect(-58, 100, 116, 30, 14); fillStroke(c, DIVE.jacketD, 7);
  // his "?" pin stays on
  c.beginPath(); c.arc(-80, 440, 28, 0, TAU); fillStroke(c, '#A3E635', 7);
  c.fillStyle = OL; c.font = '900 38px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -80, 442);
}
function diver(c, x, y, s, p = {}){
  const M = MAU.M, keep = {};
  for (const k in DIVE){ keep[k] = M[k]; M[k] = DIVE[k]; }
  try {
    c.save(); c.translate(x, y); c.scale(s, s); diveTanks(c); c.restore();
    const prop = p.prop;
    MAU.mauBust(c, x, y, s, Object.assign({}, p, {prop(cc){ diveSuit(cc); cc.save(); cc.translate(p.headX || 0, p.headY || 0); cc.rotate(p.tilt || 0); diveMask(cc); cc.restore(); if (prop) prop(cc); }}));
  } finally { Object.assign(M, keep); }
  if (p.bubbles !== false){
    const t = p.t || 0;
    for (let i = 0; i < 5; i++){
      const k = ((t*.6 + i*.21) % 1), bx = x + (104 + Math.sin(t*3 + i*2)*14)*s, by = y + (-200 - k*260)*s, r = (9 + i*3)*s;
      c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fillStyle = 'rgba(200,240,255,.25)'; c.fill(); c.lineWidth = Math.max(2, 5*s); c.strokeStyle = 'rgba(230,250,255,.85)'; c.stroke();
    }
  }
}

TPL.custom = {dur:2, draw(c, lt, s, X){ s.draw(c, lt, s, X); }};

window.SEA = {diver, shark, orca, water, surface, islands, boat, fin, liver, sandwich, smallFish, topShark, topIsland, rock, radar, splash, bubbles, shock, SK, OR};
})();
