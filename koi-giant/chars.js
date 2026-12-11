'use strict';
// =====================================================================
//  KOI — cast and props for this story (the koi itself lives in koi.js).
//    guests     (CAST.ball, Comandante white round heads): the owner (kid) and the owner grown old, two neighbours (granny
//               and grandpa), two bowfishers, the drone pilot, the pond keeper (straw hat), + the goldfish video's city
//               workers, official, joggers, the scientist
//    gear       Mauricio's bucket hat, snorkel mask, chef hat, camo cap  (p.over)       GF.rod  fishing rod
//    props      P.bag (koi in a plastic bag), P.hscale (hanging scale), P.bowlBall / P.pins, P.polaroid, P.net, P.drone, P.bow,
//               P.bill / P.cashRain, P.cake, P.heron, P.turtle, P.swarm (eggs → hatchlings), P.lakes (Great Lakes map + fence),
//               P.siren, P.call (phone ringing), P.sign2, P.suitcase, + plant, ladle, tape, ripples, bubbles, wsplash
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst, icon} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const GF = window.GF = window.GF || {};
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };

// ---------------------------------------------------------------- Mauricio's gear (drawn on his head: radius-100 head coordinates)
GF.bucket = (cc, t) => {
  cc.beginPath(); cc.moveTo(-82, -62); cc.bezierCurveTo(-92, -160, 92, -160, 82, -62); cc.closePath(); fillOL(cc, '#C9B27C', 6);
  cc.fillStyle = '#7A5C2E'; cc.beginPath(); cc.moveTo(-84, -72); cc.quadraticCurveTo(0, -92, 84, -72); cc.lineTo(83, -60); cc.quadraticCurveTo(0, -80, -83, -60); cc.closePath(); cc.fill(); cc.lineWidth = 4; cc.strokeStyle = OL; cc.stroke();
  cc.beginPath(); cc.moveTo(-132, -40); cc.quadraticCurveTo(0, -96, 132, -40); cc.quadraticCurveTo(140, -24, 124, -22); cc.quadraticCurveTo(0, -70, -124, -22); cc.quadraticCurveTo(-140, -24, -132, -40); cc.closePath(); fillOL(cc, '#D8C391', 6);
  cc.strokeStyle = 'rgba(120,90,40,.5)'; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(-120, -32); cc.quadraticCurveTo(0, -82, 120, -32); cc.stroke();
  // a red-and-white bobber pinned to the band
  dot(cc, 50, -84, 13, '#FFFFFF', 4); cc.save(); cc.beginPath(); cc.arc(50, -84, 13, Math.PI, 0); cc.closePath(); cc.fillStyle = '#E03131'; cc.fill(); cc.lineWidth = 4; cc.strokeStyle = OL; cc.stroke(); cc.restore();
};
GF.mask = (cc, t) => {
  // strap, glass, frame, snorkel
  line(cc, [[-100, -24], [-70, -30]], 18, OL); line(cc, [[-100, -24], [-70, -30]], 10, '#1C7ED6');
  line(cc, [[100, -24], [70, -30]], 18, OL); line(cc, [[100, -24], [70, -30]], 10, '#1C7ED6');
  cc.beginPath(); cc.roundRect(-84, -54, 168, 84, 34); cc.fillStyle = 'rgba(170,225,255,.28)'; cc.fill(); cc.lineWidth = 14; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 8; cc.strokeStyle = '#FF6B6B'; cc.stroke();
  line(cc, [[-52, -36], [-30, -44]], 6, 'rgba(255,255,255,.85)');
  line(cc, [[96, 10], [112, -40], [112, -150]], 22, OL); line(cc, [[96, 10], [112, -40], [112, -150]], 13, '#FFD43B');
  cc.beginPath(); cc.roundRect(100, -176, 24, 34, 6); fillOL(cc, '#FF922B', 5);
};
// fishing rod held in the right hand (mauFull hold). The line runs to a point given in WORLD coordinates.
// mx, my, ms = where Mauricio is drawn (feet) and his scale, so the line can be aimed in world space.
GF.rod = (o = {}) => (c, {AL, AR}) => {
  const bend = o.bend || 0, ang = o.ang ?? -.9, L = o.len || 560;
  const hx = AR.hx, hy = AR.hy, dx = Math.cos(ang), dy = Math.sin(ang);
  const tx = hx + dx*L + bend*120, ty = hy + dy*L + bend*260;
  const cx = hx + dx*L*.55, cy = hy + dy*L*.55;
  // handle (cork) + reel
  line(c, [[hx - dx*70, hy - dy*70], [hx + dx*30, hy + dy*30]], 26, OL); line(c, [[hx - dx*70, hy - dy*70], [hx + dx*30, hy + dy*30]], 16, '#C08A5B');
  dot(c, hx + dx*48 + dy*22, hy + dy*48 - dx*22, 18, '#ADB5BD', 5); line(c, [[hx + dx*48 + dy*22, hy + dy*48 - dx*22], [hx + dx*48 + dy*36, hy + dy*48 - dx*36]], 6);
  // rod (bends toward the fish)
  c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(cx, cy, tx, ty); c.lineWidth = 15; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#2B2D42'; c.stroke();
  c.lineWidth = 4; c.strokeStyle = '#E03131'; c.beginPath(); c.moveTo(hx + dx*90, hy + dy*90); c.lineTo(hx + dx*110, hy + dy*110); c.stroke();
  // line to the water
  if (o.to){ const lx = (o.to[0] - (o.mx || 0))/(o.ms || 1), ly = (o.to[1] - (o.my || 0))/(o.ms || 1); const sag = o.taut ? 0 : 60;
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + lx)/2, Math.max(ty, ly) + sag, lx, ly); c.lineWidth = 3.5; c.strokeStyle = 'rgba(30,30,30,.85)'; c.stroke(); }
  GF.tip = [tx, ty];
};

P.plant = function(c, x, y, s, t, o = {}){
  const eaten = o.eaten || 0, col = o.col || '#37B24D';
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  for (let k = 0; k < (o.n || 3); k++){
    const sx = (k - 1)*36, h = 360 + k*50, sw = Math.sin(t*1.4 + k)*26;
    c.beginPath(); c.moveTo(sx, 0); c.quadraticCurveTo(sx + sw, -h*.5, sx + sw*1.4, -h*(1 - eaten*.75)); c.lineWidth = 16; c.strokeStyle = OL; c.stroke(); c.lineWidth = 9; c.strokeStyle = shade(col, .8); c.stroke();
    const leaves = 6, keep = Math.round(leaves*(1 - eaten));
    for (let i = 0; i < keep; i++){ const u = (i + 1)/(leaves + 1), lx = sx + sw*u*1.2, ly = -h*u, sd = i % 2 ? 1 : -1;
      c.save(); c.translate(lx, ly); c.rotate(sd*(.9 + Math.sin(t*2 + i)*.15)); c.beginPath(); c.ellipse(0, -36, 18, 40, 0, 0, TAU); fillOL(c, col, 5); c.restore(); }
  }
  c.restore();
};
// yellow tape measure between two points with tick marks
P.tape = function(c, x0, y0, x1, y1, t){
  const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
  c.save(); c.translate(x0, y0); c.rotate(a); box(c, 0, -22, L, 44, '#FFD43B', 6, 4);
  for (let d = 20; d < L; d += 20) line(c, [[d, -22], [d, d % 100 < 20 ? 6 : -8]], 3, OL);
  c.restore();
  box(c, x0 - 70, y0 - 60, 120, 120, '#E03131', 8, 26); dot(c, x0 - 10, y0, 26, '#FFFFFF', 6);
};
P.ladle = function(c, x, y, s, rot = 0, soup = false){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  line(c, [[0, 0], [0, -260]], 22, OL); line(c, [[0, 0], [0, -260]], 12, '#ADB5BD');
  c.beginPath(); c.arc(0, 30, 60, 0, Math.PI); c.closePath(); fillOL(c, '#CED4DA', 7);
  if (soup){ c.beginPath(); c.ellipse(0, 30, 54, 12, 0, 0, TAU); c.fillStyle = '#7CB518'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
  c.restore();
};
// expanding rings on the water surface (perspective-flattened)
P.ripples = function(c, x, y, s, k, n = 3, col = 'rgba(255,255,255,.85)'){
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s*.28);
  for (let i = 0; i < n; i++){ const u = clamp(k*1.4 - i*.22); if (u <= 0 || u >= 1) continue; c.globalAlpha = 1 - u; c.beginPath(); c.arc(0, 0, 40 + u*360, 0, TAU); c.lineWidth = 14 - u*8; c.strokeStyle = col; c.stroke(); }
  c.restore();
};
// rising bubbles in a column
P.bubbles = function(c, x, y, h, t, n = 6, s = 1, seed = 2){
  const R = rng(seed); c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4*s;
  for (let i = 0; i < n; i++){ const ph = (t*(.4 + R()*.4) + R()) % 1, bx = x + Math.sin(t*3 + i)*14*s + (R() - .5)*40*s, by = y - ph*h, r = (6 + R()*10)*s;
    c.globalAlpha = 1 - ph*.6; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(bx - r*.3, by - r*.3, r*.25, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
  c.restore();
};
// music notes (Mauricio whistling)
P.notes = function(c, x, y, t, n = 3){
  for (let i = 0; i < n; i++){ const ph = (t*.8 + i/n) % 1, nx = x + Math.sin(ph*6 + i)*30 + ph*60, ny = y - ph*200;
    c.save(); c.globalAlpha = 1 - ph; text(c, i % 2 ? '♫' : '♪', nx, ny, 64, {color:'#FFFFFF', stroke:OL, strokeW:10}); c.restore(); }
};

// splash: a crown of water spikes with drops flying off the tips
P.wsplash = function(c, x, y, s, k, o = {}){
  if (k <= 0 || k >= 1) return; const R = rng(o.seed || 3), col = o.col || '#D0EBFF';
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  const grow = Math.sin(Math.min(1, k*1.5)*Math.PI*.5), fall = clamp((k - .55)/.45), w = 90 + easeOut(k)*120;
  // spikes
  for (let i = 0; i < 9; i++){ const u = i/8, a = lerp(-1.05, 1.05, u) + (R() - .5)*.15, len = (160 + R()*170)*grow*(1 - fall*.8)*(1 - Math.abs(u - .5)*.6), bx = lerp(-w, w, u);
    const tx = bx + Math.sin(a)*len, ty = -Math.cos(a)*len, bw = 26 - Math.abs(u - .5)*16;
    c.beginPath(); c.moveTo(bx - bw, 4); c.quadraticCurveTo(bx - bw*.3 + Math.sin(a)*len*.5, -Math.cos(a)*len*.5, tx, ty); c.quadraticCurveTo(bx + bw*.3 + Math.sin(a)*len*.5, -Math.cos(a)*len*.5, bx + bw, 4); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    if (len > 40){ c.beginPath(); c.ellipse(tx + Math.sin(a)*24, ty - Math.cos(a)*24 + fall*120, 12, 15, a, 0, TAU); c.fill(); c.stroke(); } }
  // foam base
  c.beginPath(); c.ellipse(0, 6, w + 30, 34, 0, 0, TAU); c.fillStyle = '#F1F8FF'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  // flying droplets
  for (let i = 0; i < 12; i++){ const a = -Math.PI*(.12 + R()*.76), v = 280 + R()*380, px = Math.cos(a)*v*k*1.2, py = Math.sin(a)*v*k*1.5 + k*k*760, r = (9 + R()*12)*(1 - k*.5);
    c.beginPath(); c.ellipse(px, py, r*.8, r, 0, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
  c.restore();
};
GF.chef = (cc, t) => {
  cc.beginPath(); cc.moveTo(-72, -66); cc.bezierCurveTo(-140, -100, -118, -196, -44, -178); cc.bezierCurveTo(-34, -240, 40, -240, 50, -178); cc.bezierCurveTo(124, -196, 140, -100, 72, -66); cc.closePath(); fillOL(cc, '#FFFFFF', 6);
  cc.strokeStyle = 'rgba(0,0,0,.14)'; cc.lineWidth = 4; for (const x of [-30, 0, 30]){ cc.beginPath(); cc.moveTo(x, -78); cc.quadraticCurveTo(x + 6, -130, x, -176); cc.stroke(); }
  cc.beginPath(); cc.roundRect(-76, -80, 152, 36, 10); fillOL(cc, '#F1F3F5', 6);
};
GF.camo = (cc, t) => {
  cc.beginPath(); cc.moveTo(-94, -34); cc.bezierCurveTo(-94, -136, 94, -136, 94, -34); cc.quadraticCurveTo(0, -56, -94, -34); cc.closePath(); fillOL(cc, '#6E8B3D', 6);
  cc.save(); cc.clip(); cc.fillStyle = '#4E5A2B'; for (const [x, y, rx, ry] of [[-50, -80, 34, 18], [20, -100, 40, 20], [60, -62, 26, 16], [-8, -52, 30, 12], [-70, -52, 22, 12]]){ cc.beginPath(); cc.ellipse(x, y, rx, ry, .4, 0, TAU); cc.fill(); }
  cc.fillStyle = '#2F3A1A'; for (const [x, y, rx, ry] of [[-20, -96, 20, 10], [46, -80, 16, 9], [-62, -70, 16, 8]]){ cc.beginPath(); cc.ellipse(x, y, rx, ry, -.3, 0, TAU); cc.fill(); } cc.restore();
  cc.beginPath(); cc.moveTo(-94, -34); cc.bezierCurveTo(-94, -136, 94, -136, 94, -34); cc.quadraticCurveTo(0, -56, -94, -34); cc.closePath(); cc.lineWidth = 6; cc.strokeStyle = OL; cc.stroke();
  cc.beginPath(); cc.moveTo(30, -46); cc.quadraticCurveTo(120, -62, 156, -36); cc.quadraticCurveTo(112, -22, 30, -34); cc.closePath(); fillOL(cc, '#3F4A22', 6);
};
GF.hard = (cc, t) => {
  cc.beginPath(); cc.moveTo(-96, -44); cc.bezierCurveTo(-96, -150, 96, -150, 96, -44); cc.closePath(); fillOL(cc, '#FFC21A', 6);
  cc.beginPath(); cc.moveTo(-18, -138); cc.lineTo(18, -138); cc.lineTo(18, -56); cc.lineTo(-18, -56); cc.closePath(); fillOL(cc, '#FFD54A', 5);
  cc.beginPath(); cc.moveTo(-118, -42); cc.quadraticCurveTo(0, -64, 118, -42); cc.quadraticCurveTo(122, -28, 106, -26); cc.quadraticCurveTo(0, -48, -106, -26); cc.quadraticCurveTo(-122, -28, -118, -42); cc.closePath(); fillOL(cc, '#E6A700', 6);
};

// ---------------------------------------------------------------- guests (CAST.ball)
CAST.HAIR.kasa = S => ({front(c){
  const col = S.hairCol || '#EEEEEE';
  for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*92, -4); c.bezierCurveTo(sx*112, -26, sx*108, -56, sx*82, -62); c.bezierCurveTo(sx*88, -44, sx*80, -26, sx*90, -16); c.closePath(); fillOL(c, col, 5); }
  c.beginPath(); c.moveTo(-152, -44); c.quadraticCurveTo(0, -196, 152, -44); c.quadraticCurveTo(0, -66, -152, -44); c.closePath(); fillOL(c, '#E3C26F', 6);
  c.strokeStyle = 'rgba(120,80,20,.5)'; c.lineWidth = 3; for (let i = -4; i <= 4; i++){ c.beginPath(); c.moveTo(i*12, -136 + Math.abs(i)*3); c.lineTo(i*30, -56); c.stroke(); }
  c.beginPath(); c.moveTo(-98, -62); c.quadraticCurveTo(0, -88, 98, -62); c.lineWidth = 8; c.strokeStyle = '#B5382B'; c.stroke();
}});
Object.assign(CAST.GUESTS, {
  owner:    {kid:true, outfit:'tshirt', top:'#FFD43B', pants:'#364FC7', shoes:'#E03131', hair:'cap', capCol:'#E03131', hairCol:'#3A2A20', print:'star', print2:'#E03131'},
  ownerOld: {outfit:'tshirt', top:'#FFD43B', pants:'#364FC7', shoes:'#E03131', hair:'cap', capCol:'#E03131', hairCol:'#E9ECEF', beard:true, glasses:true, print:'star', print2:'#E03131'},
  granny:   {outfit:'jacket', top:'#E58FB0', pants:'#6C5B7B', shoes:'#5C4B6B', hair:'bun', hairCol:'#DEE2E6', ribbon:'#8E6BBF', glasses:true, lashes:true},
  grandpa:  {outfit:'jacket', top:'#B08968', pants:'#DEE2E6', shoes:'#6B4423', hair:'tufts', hairCol:'#C7C3BA', mustache:true, tie:'#FFD43B'},
  bowA:     {outfit:'jacket', top:'#6E8B3D', pants:'#4E5A2B', shoes:'#3B2F20', hair:'cap', capCol:'#556B2F', hairCol:'#5A3A22', beard:true},
  bowB:     {outfit:'jacket', top:'#7A8F46', pants:'#4E5A2B', shoes:'#3B2F20', hair:'ponytail', hairCol:'#B5651D', ribbon:'#556B2F', lashes:true},
  pilot:    {outfit:'tshirt', top:'#343A40', pants:'#212529', hair:'curly', hairCol:'#2A1E16', glasses:true, print:'star', print2:'#3A86FF'},
  keeper:   {outfit:'jacket', top:'#2D4A7A', pants:'#2D4A7A', shoes:'#2B2D42', hair:'kasa', hairCol:'#EEEEEE', beard:true},
  girl:     {kid:true, outfit:'tshirt', top:'#FF6B9A', pants:'#4263EB', shoes:'#E03131', hair:'ponytail', hairCol:'#7A3E1D', ribbon:'#FFD43B', lashes:true, print:'star', print2:'#FFFFFF'},
  workerA:  {outfit:'tshirt', top:'#FF922B', pants:'#364FC7', hair:'cap', capCol:'#FFD43B', print:'stripe', print2:'#D8F35A', mustache:true},
  workerB:  {outfit:'tshirt', top:'#C0EB34', pants:'#343A40', hair:'ponytail', hairCol:'#2A1A12', ribbon:'#FF922B', lashes:true, print:'stripe', print2:'#FF922B'},
  official: {outfit:'jacket', top:'#364FC7', tie:'#E03131', pants:'#212529', hair:'bob', hairCol:'#E0B866', lashes:true},
  jogA:     {outfit:'tshirt', top:'#3A86FF', pants:'#212529', hair:'side', hairCol:'#2A1E16', print:'stripe', print2:'#FFFFFF'},
  jogB:     {outfit:'tshirt', top:'#F06595', pants:'#495057', hair:'long', hairCol:'#E0B866', lashes:true},
});

// ---------------------------------------------------------------- props
// the koi in a clear plastic bag of water (x, y) = the knot at the top, the bag hangs from it. o.tilt, o.water 0..1, o.koi, o.expr, o.w, o.h
P.bag = function(c, x, y, s, t, o = {}){
  const w = o.w || 120, h = o.h || 180, water = o.water ?? 1;
  c.save(); c.translate(x, y); if (o.tilt) c.rotate(o.tilt); c.scale(s, s);
  const body = () => { c.beginPath(); c.moveTo(-16, 8); c.bezierCurveTo(-w*.7, 40, -w*1.05, 110, -w*.78, h*.82); c.quadraticCurveTo(0, h*1.12, w*.78, h*.82); c.bezierCurveTo(w*1.05, 110, w*.7, 40, 16, 8); c.closePath(); };
  body(); c.fillStyle = 'rgba(200,236,255,.42)'; c.fill();
  c.save(); body(); c.clip();
  if (water > 0){ const top = lerp(h*1.1, 46, water); c.beginPath(); c.moveTo(-w*1.2, h*1.3); c.lineTo(-w*1.2, top); for (let xx = -w*1.2; xx <= w*1.2; xx += 24) c.lineTo(xx, top + Math.sin(xx*.05 + t*7)*5*(o.slosh ?? 1)); c.lineTo(w*1.2, h*1.3); c.closePath(); c.fillStyle = 'rgba(90,175,240,.6)'; c.fill(); }
  if (o.koi !== false) P.koi(c, Math.sin(t*3)*8, h*.62, .27, t, {expr:o.expr || 'wow', wag:12, rot:Math.sin(t*3.4)*.18 + (o.krot || 0), seed:1});
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-w*.52, h*.42, 9, 44, .12, 0, TAU); c.fill();
  c.restore();
  body(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  // the twisted knot
  c.beginPath(); c.moveTo(-16, 8); c.lineTo(-28, -26); c.lineTo(-8, -10); c.lineTo(0, -34); c.lineTo(10, -10); c.lineTo(30, -24); c.lineTo(16, 8); c.closePath(); c.fillStyle = 'rgba(200,236,255,.7)'; c.fill(); c.lineWidth = 5; c.stroke();
  c.restore();
};
// the hanging scale (x, y) = the top ring; the hook is at (x, y + 470*s). v = needle 0..1 (1 = 24+ lb)
P.hscale = function(c, x, y, s, t, v, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ADB5BD'; c.stroke();
  line(c, [[0, 30], [0, 76]], 16, OL); line(c, [[0, 30], [0, 76]], 8, '#ADB5BD');
  box(c, -150, 70, 300, 340, '#F1F3F5', 9, 64); dot(c, 0, 230, 118, '#FFFFFF', 7);
  for (let i = 0; i <= 12; i++){ const a = lerp(Math.PI*.78, Math.PI*2.22, i/12); line(c, [[Math.cos(a)*92, 230 + Math.sin(a)*92], [Math.cos(a)*(i % 3 ? 106 : 112), 230 + Math.sin(a)*(i % 3 ? 106 : 112)]], i % 3 ? 4 : 7); }
  text(c, '0', -78, 322, 30, {font:FONT_T, weight:400, color:OL}); text(c, '25', 78, 322, 30, {font:FONT_T, weight:400, color:'#E03131'}); text(c, 'LB', 0, 292, 40, {font:FONT_T, weight:400, color:OL});
  const a = lerp(Math.PI*.78, Math.PI*2.22, clamp(v)) + Math.sin(t*38)*(o.jitter || 0);
  line(c, [[0, 230], [Math.cos(a)*86, 230 + Math.sin(a)*86]], 14, OL); line(c, [[0, 230], [Math.cos(a)*82, 230 + Math.sin(a)*82]], 7, '#E03131'); dot(c, 0, 230, 14, OL, 0);
  line(c, [[0, 410], [0, 446]], 14, OL); line(c, [[0, 410], [0, 446]], 7, '#ADB5BD');
  c.beginPath(); c.arc(0, 474, 28, -Math.PI*.5, Math.PI*.82); c.lineWidth = 15; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ADB5BD'; c.stroke();
  c.restore();
};
P.bowlBall = function(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.scale(s, s); dot(c, 0, 0, 72, '#5B3FA8', 8);
  c.save(); c.rotate(rot); for (const [hx, hy, r] of [[-16, -24, 10], [16, -28, 10], [1, 4, 12]]) dot(c, hx, hy, r, '#17122E', 3); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 54, Math.PI*1.12, Math.PI*1.45); c.stroke(); c.restore();
};
P.pin = function(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-36, -40, -14, -76, -10, -100); c.bezierCurveTo(-26, -118, -18, -154, 0, -154); c.bezierCurveTo(18, -154, 26, -118, 10, -100); c.bezierCurveTo(14, -76, 36, -40, 17, 0); c.closePath(); fillOL(c, '#FFFFFF', 5);
  c.save(); c.clip(); c.fillStyle = '#E03131'; c.fillRect(-30, -108, 60, 9); c.fillRect(-30, -94, 60, 7); c.restore(); c.restore();
};
// ten pins (front view, perspective rows); k 0 = standing .. 1 = knocked away
P.pins = function(c, x, y, s, k, seed = 4){
  const R = rng(seed); let i = 0;
  for (let row = 0; row < 4; row++){ const n = 4 - row, sc = s*(1 - row*.12), yy = y - row*46*s; for (let j = 0; j < n; j++){ const xx = x + (j - (n - 1)/2)*70*sc*1.2, r1 = R(), r2 = R(), kk = clamp(k*1.3 - i*.03); i++;
    P.pin(c, xx + (r1 - .5)*400*kk*s, yy - Math.sin(kk*Math.PI)*260*s*(.6 + r2*.8) + kk*kk*120*s, sc, (r1 - .5)*7*kk); } }
};
P.polaroid = function(c, x, y, s, rot, k, t, o = {}){
  if (k <= 0) return; const sc = s*easeBack(clamp(k));
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(sc, sc);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.roundRect(-136, -170, 300, 380, 10); c.fill();
  box(c, -150, -190, 300, 380, '#FFFFFF', 8, 10); c.save(); c.beginPath(); c.rect(-124, -166, 248, 250); c.clip(); c.fillStyle = grad(c, 0, -166, 0, 84, [[0, '#A8DCF5'], [1, '#4FA3E0']]); c.fillRect(-124, -166, 248, 250);
  P.koi(c, -6, -34, .5, t, {kind:o.kind || 'baby', expr:o.expr || 'happy'}); c.restore(); c.lineWidth = 6; c.strokeStyle = OL; c.strokeRect(-124, -166, 248, 250);
  text(c, o.label || 'THEN', 0, 138, 54, {font:FONT_T, weight:400, color:OL});
  c.fillStyle = 'rgba(255,225,120,.85)'; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.save(); c.translate(0, -196); c.rotate(-.04); c.fillRect(-52, -16, 104, 32); c.strokeRect(-52, -16, 104, 32); c.restore();
  c.restore();
};
// a long-handled landing net. (x, y) = where it is held, rot 0 = handle pointing up, the mesh bag hangs below the hoop. o.full = packed with goldfish
P.net = function(c, x, y, s, rot, t, o = {}){
  const L = 430; c.save(); c.translate(x, y); c.scale(s, s);
  const hx = Math.sin(rot || 0)*L, hy = -Math.cos(rot || 0)*L;
  line(c, [[0, 0], [hx, hy]], 22, OL); line(c, [[0, 0], [hx, hy]], 12, '#C08A5B');
  const bw = 150, bh = o.full ? 230 : 160, cx = hx, cy = hy;
  c.beginPath(); c.moveTo(cx - bw, cy); c.bezierCurveTo(cx - bw*1.1, cy + bh*.9, cx - bw*.4, cy + bh*1.25, cx, cy + bh*1.25); c.bezierCurveTo(cx + bw*.4, cy + bh*1.25, cx + bw*1.1, cy + bh*.9, cx + bw, cy); c.closePath();
  c.fillStyle = o.full ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.18)'; c.fill();
  if (o.full){ const R = rng(5); for (let i = 0; i < 9; i++) P.minikoi(c, cx + (R() - .5)*bw*1.3, cy + 40 + R()*bh*.9, .55, t + i, {col:'#FF8A1F', fin:'#FF9F43', rot:(R() - .5)*1.6, flip:R() < .5, seed:i}); }
  c.save(); c.beginPath(); c.moveTo(cx - bw, cy); c.bezierCurveTo(cx - bw*1.1, cy + bh*.9, cx - bw*.4, cy + bh*1.25, cx, cy + bh*1.25); c.bezierCurveTo(cx + bw*.4, cy + bh*1.25, cx + bw*1.1, cy + bh*.9, cx + bw, cy); c.clip();
  c.strokeStyle = 'rgba(40,40,40,.55)'; c.lineWidth = 3; for (let i = -6; i <= 6; i++){ c.beginPath(); c.moveTo(cx + i*bw/6, cy); c.lineTo(cx + i*bw/9, cy + bh*1.3); c.stroke(); } for (let j = 1; j < 8; j++){ c.beginPath(); c.moveTo(cx - bw*1.2, cy + j*bh/6); c.quadraticCurveTo(cx, cy + j*bh/6 + 26, cx + bw*1.2, cy + j*bh/6); c.stroke(); } c.restore();
  c.beginPath(); c.moveTo(cx - bw, cy); c.bezierCurveTo(cx - bw*1.1, cy + bh*.9, cx - bw*.4, cy + bh*1.25, cx, cy + bh*1.25); c.bezierCurveTo(cx + bw*.4, cy + bh*1.25, cx + bw*1.1, cy + bh*.9, cx + bw, cy); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.ellipse(cx, cy, bw, 34, 0, 0, TAU); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#ADB5BD'; c.stroke();
  c.restore();
};
P.drone = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y + Math.sin(t*3)*6); c.rotate(Math.sin(t*2)*.05 + (o.tilt || 0)); c.scale(s, s);
  if (o.net){ line(c, [[-30, 24], [-46, 120]], 4, OL); line(c, [[30, 24], [46, 120]], 4, OL); c.beginPath(); c.moveTo(-64, 120); c.quadraticCurveTo(0, 220, 64, 120); c.closePath(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    c.strokeStyle = 'rgba(40,40,40,.5)'; c.lineWidth = 2.5; for (let i = -2; i <= 2; i++){ c.beginPath(); c.moveTo(i*22, 120); c.lineTo(i*12, 188); c.stroke(); } }
  for (const sx of [-1, 1]){ line(c, [[sx*30, -8], [sx*132, -34]], 20, OL); line(c, [[sx*30, -8], [sx*132, -34]], 10, '#495057');
    c.save(); c.translate(sx*132, -46); c.fillStyle = 'rgba(210,215,220,.55)'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 76*Math.abs(Math.cos(t*30 + sx)) + 10, 10, 0, 0, TAU); c.fill(); c.stroke(); dot(c, 0, 0, 9, '#212529', 3); c.restore(); }
  c.beginPath(); c.roundRect(-54, -32, 108, 58, 20); fillOL(c, '#343A40', 7); dot(c, 0, 26, 18, '#111111', 5); dot(c, -5, 21, 5, 'rgba(255,255,255,.8)', 0);
  dot(c, 36, -14, 6, Math.sin(t*10) > 0 ? '#FF3B3B' : '#7A1B1B', 0);
  c.restore();
};
// a bowfisher's bow, held upright; the arrow points right. pull 0..1
P.bow = function(c, x, y, s, rot, pull = 0, o = {}){
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  const nx = 18 - pull*76;
  line(c, [[18, -160], [nx, 0], [18, 160]], 4, '#3A2E20');
  c.beginPath(); c.moveTo(18, -160); c.quadraticCurveTo(-84, 0, 18, 160); c.lineWidth = 20; c.strokeStyle = OL; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#8C5A30'; c.stroke();
  line(c, [[nx, 0], [nx + 300, 0]], 14, OL); line(c, [[nx, 0], [nx + 300, 0]], 7, '#E9ECEF'); poly(c, [[nx + 300, -16], [nx + 350, 0], [nx + 300, 16]], '#868E96', 5);
  poly(c, [[nx, 0], [nx + 36, -18], [nx + 56, -18], [nx + 40, 0], [nx + 56, 18], [nx + 36, 18]], '#E03131', 4);
  if (o.reel !== false){ dot(c, 14, 20, 22, '#ADB5BD', 6); dot(c, 14, 20, 7, OL, 0); }
  c.restore();
};
P.bill = function(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); box(c, -84, -44, 168, 88, '#6BCB77', 6, 8); c.strokeStyle = 'rgba(20,80,40,.7)'; c.lineWidth = 3; c.strokeRect(-72, -33, 144, 66);
  dot(c, 0, 0, 27, '#9BE7A4', 4); text(c, '$', 0, 3, 40, {font:FONT_T, weight:400, color:'#1E6B34'}); c.restore();
};
P.cashRain = function(c, t, x0, y0, w, h, n, seed = 3, s = 1){
  const R = rng(seed); for (let i = 0; i < n; i++){ const sp = .25 + R()*.35, ph = (t*sp + R()) % 1, bx = x0 + R()*w + Math.sin(t*2 + i)*40, by = y0 + ph*h, rot = Math.sin(t*3 + i*1.9)*.9 + R(); c.save(); c.globalAlpha = Math.min(1, ph*8)*(1 - Math.max(0, ph - .85)*6); P.bill(c, bx, by, s*(.55 + R()*.35), rot); c.restore(); }
};
P.cake = function(c, x, y, s, t, k = 1, o = {}){
  if (k <= 0) return; c.save(); c.translate(x, y); const sc = s*easeBack(clamp(k)); c.scale(sc, sc);
  c.beginPath(); c.ellipse(0, 60, 290, 38, 0, 0, TAU); fillOL(c, '#E9ECEF', 8);
  box(c, -230, -60, 460, 120, '#FF9EB8', 9, 26); box(c, -160, -150, 320, 96, '#FFF1D6', 9, 24);
  c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 6; for (let i = 0; i < 7; i++){ c.beginPath(); c.arc(-190 + i*63, -56, 22, 0, Math.PI); c.fill(); c.stroke(); }
  for (let i = 0; i < 5; i++){ dot(c, -120 + i*60, -100, 9, i % 2 ? '#FFD43B' : '#74C0FC', 4); }
  for (const [i, ch] of ['2', '2', '6'].entries()){ const cx = -90 + i*90; box(c, cx - 14, -240, 28, 94, i % 2 ? '#74C0FC' : '#FFD43B', 6, 6); text(c, ch, cx, -196, 60, {font:FONT_T, weight:400, color:OL});
    const fl = 1 + Math.sin(t*14 + i*2)*.12; c.save(); c.translate(cx, -252); c.scale(fl, fl); c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(24, -14, 0, 8); c.quadraticCurveTo(-24, -14, 0, -46); fillOL(c, '#FFB000', 5); c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(10, -8, 0, 2); c.quadraticCurveTo(-10, -8, 0, -24); c.fillStyle = '#FFF3A0'; c.fill(); c.restore(); }
  c.restore();
};
P.heron = function(c, x, y, s, t, o = {}){      // (x, y) = the feet; faces right; o.k strike 0..1; o.flip; o.scared
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s); const k = o.k || 0, sc = o.scared ? Math.sin(t*30)*3 : 0;
  for (const [lx, ph] of [[-12, 0], [22, 1.5]]){ const lw = Math.sin(t*(o.walk || 0) + ph)*(o.walk ? 14 : 0); line(c, [[lx + lw, 0], [lx*.5, -120], [lx*.4, -200]], 14, OL); line(c, [[lx + lw, 0], [lx*.5, -120], [lx*.4, -200]], 7, '#E2B33C'); line(c, [[lx + lw - 6, 0], [lx + lw + 34, 4]], 11, OL); line(c, [[lx + lw - 6, 0], [lx + lw + 34, 4]], 5, '#E2B33C'); }
  c.beginPath(); c.moveTo(-150, -250); c.quadraticCurveTo(-100, -230, -70, -230); c.lineTo(-90, -300); c.closePath(); fillOL(c, '#6C7A89', 6);
  c.beginPath(); c.ellipse(0, -232, 92, 48, -.35, 0, TAU); fillOL(c, '#9FB1C3', 7); c.beginPath(); c.ellipse(-8, -226, 58, 26, -.4, 0, TAU); fillOL(c, '#7E91A5', 5);
  const hx = 120 + k*110, hy = -396 + k*210 + sc; const nk = [[56, -262], [90, -312 + k*40], [60, -380 + k*60], [hx - 14, hy + 20]];
  c.beginPath(); c.moveTo(nk[0][0], nk[0][1]); c.bezierCurveTo(nk[1][0], nk[1][1], nk[2][0], nk[2][1], nk[3][0], nk[3][1]); c.lineWidth = 36; c.strokeStyle = OL; c.stroke(); c.lineWidth = 22; c.strokeStyle = '#E9EEF2'; c.stroke();
  dot(c, hx, hy, 24, '#F8F9FA', 6); poly(c, [[hx + 16, hy - 8], [hx + 130, hy + 6], [hx + 18, hy + 14]], '#FFC21A', 5); dot(c, hx + 6, hy - 6, 6, OL, 0);
  line(c, [[hx - 14, hy - 16], [hx - 70, hy - 40]], 7, OL);
  c.restore();
};
P.turtle = function(c, x, y, s, t, o = {}){     // (x, y) = the ground under it
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s); const w = o.walk ? Math.sin(t*o.walk) : 0;
  for (const [lx, ph] of [[-56, 0], [-18, Math.PI], [26, Math.PI], [64, 0]]){ c.beginPath(); c.ellipse(lx + Math.sin(t*(o.walk || 0) + ph)*12, -12, 20, 18, 0, 0, TAU); fillOL(c, '#7DAA4D', 6); }
  c.beginPath(); c.moveTo(-96, -26); c.quadraticCurveTo(0, -42, 100, -26); c.lineTo(0, -34); c.closePath(); c.beginPath(); c.moveTo(-104, -28); c.bezierCurveTo(-110, -150, 110, -150, 104, -28); c.closePath(); fillOL(c, '#5C8D3A', 8);
  c.save(); c.clip(); c.strokeStyle = 'rgba(20,50,10,.5)'; c.lineWidth = 5; for (const [x0, y0] of [[-40, -70], [30, -78], [-4, -110]]){ c.beginPath(); for (let i = 0; i < 6; i++){ const a = i*TAU/6 + .5; i ? c.lineTo(x0 + Math.cos(a)*34, y0 + Math.sin(a)*28) : c.moveTo(x0 + Math.cos(a)*34, y0 + Math.sin(a)*28); } c.closePath(); c.stroke(); } c.restore();
  c.beginPath(); c.ellipse(118 + w*3, -62 + (o.scared ? Math.sin(t*28)*2 : 0), 30, 24, 0, 0, TAU); fillOL(c, '#7DAA4D', 7); dot(c, 130 + w*3, -70, 6, '#FFFFFF', 3); dot(c, 132 + w*3, -70, 2.6, OL, 0);
  poly(c, [[-106, -34], [-136, -26], [-104, -22]], '#7DAA4D', 5);
  c.restore();
};
// eggs that hatch into tiny koi. k 0..1 = how many are out (n total), the rest of the time they wiggle in the rect
P.swarm = function(c, x0, y0, w, h, n, t, k = 1, o = {}){
  const R = rng(o.seed || 7), hatch = o.hatch ?? 0;
  for (let i = 0; i < n*clamp(k); i++){ const px = x0 + R()*w + Math.sin(t*1.7 + i)*16, py = y0 + R()*h + Math.cos(t*1.3 + i*1.3)*12, sc = (o.s || .3)*(.7 + R()*.6);
    if (R() < hatch) P.minikoi(c, px, py, sc*.9, t + i, {seed:i, rot:Math.sin(t + i)*.5, flip:R() < .5});
    else { c.fillStyle = 'rgba(255,244,214,.85)'; c.strokeStyle = 'rgba(80,60,30,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 26*sc*2, 0, TAU); c.fill(); c.stroke(); dot(c, px + 3, py + 2, 7*sc*2, '#3B2A1A', 0); } }
};
// Great Lakes map: five lakes, a red fence across the entrance, k 0..1 = how far the fence is built
P.lakes = function(c, x, y, s, t, k = 1, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  const LK = [[[40, 120], [120, 56], [270, 62], [356, 110], [300, 156], [200, 176], [110, 164]], [[292, 206], [334, 176], [352, 236], [354, 334], [322, 388], [290, 366], [304, 292]], [[364, 176], [440, 148], [506, 200], [474, 262], [424, 304], [384, 262], [394, 212]], [[404, 336], [520, 312], [566, 342], [474, 374], [412, 364]], [[544, 300], [604, 280], [626, 312], [574, 324]]];
  box(c, -40, -20, 700, 470, o.bg || '#FFF4D6', 9, 24);
  for (const pts of LK){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#4FA3E0'; c.fill(); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = OL; c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; for (let i = 0; i < 6; i++){ const wy = 110 + i*36 + Math.sin(t*2 + i)*3; c.beginPath(); c.moveTo(60 + i*6, wy); c.lineTo(110 + i*6, wy); c.stroke(); }
  // the river the koi swims up (dotted), blocked by the fence
  c.setLineDash([2, 16]); c.lineCap = 'round'; c.strokeStyle = '#E03131'; c.lineWidth = 12; c.beginPath(); c.moveTo(20, 430); c.quadraticCurveTo(160, 420, 230, 340); c.quadraticCurveTo(262, 300, 298, 330); c.stroke(); c.setLineDash([]);
  if (k > 0){ const fx = 232, fy = 330, n = Math.ceil(6*clamp(k)); for (let i = 0; i < n; i++){ const px = fx - 30 + i*12, py = fy - 50 + i*14; line(c, [[px, py], [px, py + 70]], 10, OL); line(c, [[px, py], [px, py + 70]], 5, '#E03131'); } line(c, [[fx - 36, fy - 12], [fx + 44, fy + 34]], 10, OL); line(c, [[fx - 36, fy - 12], [fx + 44, fy + 34]], 5, '#FFD43B'); }
  P.koi(c, 70 + Math.sin(t*2)*6, 420, .2, t, {kind:'giant', expr:'grin'});
  c.restore();
};
P.siren = function(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); glow(c, 0, -40, 260, 'rgba(255,60,60,.55)');
  c.save(); c.translate(0, -40); c.rotate(t*7); c.fillStyle = 'rgba(255,80,80,.35)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-420, -90); c.lineTo(-420, 90); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(420, -90); c.lineTo(420, 90); c.closePath(); c.fill(); c.restore();
  box(c, -80, 0, 160, 34, '#495057', 7, 8); c.beginPath(); c.arc(0, 0, 66, Math.PI, 0); c.closePath(); fillOL(c, Math.sin(t*14) > -.2 ? '#FF3B3B' : '#C92A2A', 8); c.restore();
};
// incoming call on a phone. k 0..1 pop-in
P.call = function(c, x, y, s, t, k = 1, o = {}){
  if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(Math.sin(t*40)*.03); const sc = s*easeBack(clamp(k)); c.scale(sc, sc);
  box(c, -190, -340, 380, 680, '#212529', 10, 50); box(c, -168, -300, 336, 600, '#FFFFFF', 5, 24);
  dot(c, 0, -190, 66, '#74C0FC', 6); text(c, o.initial || 'N', 0, -190, 70, {font:FONT_T, weight:400, color:'#FFFFFF'});
  text(c, o.name || 'NEIGHBORS', 0, -90, 48, {font:FONT_T, weight:400, color:OL}); text(c, 'calling...', 0, -40, 34, {color:'#868E96', weight:700});
  dot(c, -80, 190, 52, '#E03131', 6); dot(c, 80, 190, 52, '#2FB344', 6); text(c, '✕', -80, 192, 54, {color:'#FFFFFF'}); text(c, '✓', 80, 192, 54, {color:'#FFFFFF'});
  c.restore();
  c.save(); c.translate(x, y); c.strokeStyle = '#FFE14D'; c.lineWidth = 8; c.lineCap = 'round'; for (const sx of [-1, 1]) for (let i = 0; i < 2; i++){ const u = ((t*2 + i*.5) % 1); c.globalAlpha = 1 - u; c.beginPath(); c.arc(sx*(210 + u*60), -150, 30 + u*30, sx > 0 ? -.9 : Math.PI - .9 + 1.8 - 1.8, sx > 0 ? .9 : Math.PI + .9); c.stroke(); } c.restore();
};
P.sign2 = function(c, x, y, s, t, k, lines, o = {}){
  if (k <= 0) return; c.save(); c.translate(x, y); const sc = s*easeBack(clamp(k)); c.scale(sc, sc); c.rotate(Math.sin(t*2)*.01 + (o.rot || 0));
  for (const sx of [-1, 1]) box(c, sx*190 - 16, 60, 32, 360, '#8C6239', 7, 4);
  box(c, -300, -250, 600, 340, o.bg || '#2F6B4A', 10, 26); c.strokeStyle = '#F8F9FA'; c.lineWidth = 6; c.beginPath(); c.roundRect(-278, -228, 556, 296, 18); c.stroke();
  lines.forEach(([txt, col, size], i) => text(c, txt, 0, -170 + i*96, size || 62, {font:FONT_T, weight:400, color:col || '#FFFFFF'}));
  c.restore();
};
P.suitcase = function(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); line(c, [[-26, -50], [-26, -78], [26, -78], [26, -50]], 9, OL); box(c, -66, -52, 132, 96, '#C47A3D', 7, 12); line(c, [[-66, -4], [66, -4]], 5, OL); box(c, -12, -14, 24, 20, '#FFD43B', 4, 4); c.restore();
};
})();
