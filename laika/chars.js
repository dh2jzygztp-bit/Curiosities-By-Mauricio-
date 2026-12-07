'use strict';
// =====================================================================
//  LAIKA — the cast (Comandante-style ball heads) and the props:
//  Laika herself (side view, trotting, wagging, helmet), Khrushchev,
//  scientists, kids, Gagarin, Moscow townspeople in ushankas, the R-7
//  rocket, Sputnik 2, the Earth, the launch button, TV, newspaper,
//  thermometer, centrifuge, cage, Vostok capsule, tea cup + spill.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const LK = window.LK = window.LK || {};
const fillOL = (c, col, lw = 6) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };

// ---------------------------------------------------------------- hats (head coordinates, radius 100)
// ushanka: fur hat with ear flaps; flaps swing a little with t
function ushanka(cc, t = 0, o = {}){
  const col = o.col || '#5A4636', fur = o.fur || '#8C6B4E', furL = shade(fur, 1.25);
  for (const sx of [-1, 1]){ const sw = Math.sin(t*4 + sx)*4;
    cc.beginPath(); cc.moveTo(sx*76, -64); cc.quadraticCurveTo(sx*126, -30, sx*116 + sw*.3, 44 + sw); cc.quadraticCurveTo(sx*100, 66 + sw, sx*82, 48 + sw); cc.quadraticCurveTo(sx*92, 0, sx*66, -44); cc.closePath(); fillOL(cc, fur, 6);
    cc.strokeStyle = furL; cc.lineWidth = 4; cc.beginPath(); cc.moveTo(sx*100, -20); cc.quadraticCurveTo(sx*110, 10, sx*102, 36 + sw); cc.stroke(); }
  cc.beginPath(); cc.moveTo(-98, -50); cc.bezierCurveTo(-112, -176, 112, -176, 98, -50); cc.quadraticCurveTo(0, -74, -98, -50); cc.closePath(); fillOL(cc, col, 6);
  cc.strokeStyle = shade(col, 1.3); cc.lineWidth = 4; cc.beginPath(); cc.moveTo(-50, -132); cc.quadraticCurveTo(0, -150, 50, -132); cc.stroke();
  cc.beginPath(); cc.moveTo(-110, -40); cc.bezierCurveTo(-118, -104, 118, -104, 110, -40); cc.quadraticCurveTo(0, -66, -110, -40); cc.closePath(); fillOL(cc, fur, 6);
  cc.strokeStyle = furL; cc.lineWidth = 4; for (let i = -4; i <= 4; i++){ cc.beginPath(); cc.moveTo(i*22, -78 + Math.abs(i)*2); cc.lineTo(i*22 + 6, -60 + Math.abs(i)*1.5); cc.stroke(); }
  if (o.star !== false){ cc.fillStyle = '#E03131'; cc.strokeStyle = OL; cc.lineWidth = 4; MAU.star(cc, 0, -76, 17, 7); cc.fill(); cc.stroke(); }
}
// Gagarin's helmet (white, red "CCCP" band), worn on the head
function spaceHelmet(cc, t = 0, o = {}){
  // white shell with an open face (even-odd hole), so the wearer's face shows through the visor
  cc.beginPath(); cc.arc(0, -6, 128, Math.PI*.78, Math.PI*2.22); cc.lineTo(118, 70); cc.quadraticCurveTo(0, 104, -118, 70); cc.closePath();
  cc.moveTo(108, 8); cc.ellipse(0, 8, 108, 100, 0, 0, TAU, true);
  cc.fillStyle = '#F8F9FA'; cc.fill('evenodd'); cc.lineWidth = 8; cc.strokeStyle = OL; cc.stroke();
  cc.save(); cc.beginPath(); cc.arc(0, -6, 128, 0, TAU); cc.clip(); cc.fillStyle = '#E03131'; cc.fillRect(-140, -120, 280, 30); cc.restore();
  cc.beginPath(); cc.arc(0, -6, 128, 0, TAU); cc.lineWidth = 8; cc.strokeStyle = OL; cc.stroke();
  text(cc, 'CCCP', 0, -104, 26, {font:FONT_T, weight:400, color:'#FFFFFF'});
  if (!o.visorUp){ cc.beginPath(); cc.ellipse(0, 8, 108, 100, 0, 0, TAU); cc.fillStyle = 'rgba(190,230,255,.14)'; cc.fill(); cc.lineWidth = 6; cc.strokeStyle = OL; cc.stroke(); }
  cc.strokeStyle = 'rgba(255,255,255,.8)'; cc.lineWidth = 8; cc.beginPath(); cc.arc(0, 6, 86, -2.5, -1.9); cc.stroke();
}
LK.ushanka = ushanka; LK.spaceHelmet = spaceHelmet;

// medals on Khrushchev's chest (body coordinates of CAST.ball)
function medals(c, A){ const G = A.G; const y = G.shY + 70; for (const [dx, col] of [[-38, '#F2C14E'], [-14, '#F2C14E']]){ box(c, dx - 8, y - 26, 16, 18, '#C92A2A', 3, 2); c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 4; MAU.star(c, dx, y, 13, 5.5); c.fill(); c.stroke(); } }

// ---------------------------------------------------------------- guests
const G = CAST.GUESTS;
Object.assign(G, {
  khru:     {outfit:'jacket', top:'#2E3440', tie:'#8B1E1E', pants:'#2E3440', hair:'tufts', hairCol:'#D5CEC2'},
  sciY:     {outfit:'labcoat', top:'#9EC5E8', tie:'#2F7D55', pants:'#3A3F4A', hair:'side', hairCol:'#2A1E16', glasses:true, mustache:true},
  sciB:     {outfit:'labcoat', top:'#C5D8B4', tie:'#C92A2A', pants:'#4A4F3E', hair:'tufts', hairCol:'#CFC8BC', glasses:true},
  sciC:     {outfit:'labcoat', top:'#E8D7B8', tie:'#3A86FF', pants:'#3A3F4A', hair:'bun', hairCol:'#3A2A20', lashes:true, glasses:true},
  gazenko:  {outfit:'jacket', top:'#4A4F5E', tie:'#3A5A80', pants:'#3A3F4A', hair:'tufts', hairCol:'#ECE8E0', glasses:true, mustache:true},
  eng1:     {outfit:'jacket', top:'#3D5A80', tie:'#E8B931', pants:'#2B3A55', hair:'cap', capCol:'#2B3A55', hairCol:'#1E1612', mustache:true},
  eng2:     {outfit:'jacket', top:'#6B7F5E', pants:'#4A4F3E', hair:'curly', hairCol:'#3A2A20'},
  eng3:     {outfit:'jacket', top:'#8A5A44', tie:'#2F7D55', pants:'#3B3128', hair:'side', hairCol:'#5A3A22', glasses:true},
  techF:    {outfit:'jacket', top:'#7C8CA8', tie:'#C2577A', pants:'#3A4656', hair:'bob', hairCol:'#2A1A12', lashes:true},
  kidA:     {kid:true, outfit:'tshirt', top:'#E03131', pants:'#3A3F4A', hair:'kid', hairCol:'#3A2A20', print:'stripe', print2:'#FFFFFF'},
  kidB:     {kid:true, outfit:'kameez', top:'#3A86FF', trim:'#1F5FBF', pants:'#F4F1E8', hair:'braid', hairCol:'#6B4423', ribbon:'#FFD43B', lashes:true},
  anchor:   {outfit:'jacket', top:'#5C5C5C', tie:'#222222', pants:'#444444', hair:'side', hairCol:'#222222', mustache:true},
  gagarin:  {outfit:'jacket', top:'#F06A2A', topD:'#C9531C', tie:'#F8F9FA', pants:'#F06A2A', hair:'side', hairCol:'#3A2A20', over:(cc, t) => spaceHelmet(cc, t)},
  gagarinH: {outfit:'jacket', top:'#F06A2A', topD:'#C9531C', tie:'#F8F9FA', pants:'#F06A2A', hair:'side', hairCol:'#3A2A20'},
  rep1:     {outfit:'jacket', top:'#7A6A52', tie:'#C92A2A', pants:'#3B3128', hair:'side', hairCol:'#1E1612'},
  rep2:     {outfit:'jacket', top:'#3A6EA5', tie:'#FFD43B', pants:'#2B3A55', hair:'bob', hairCol:'#C08A5B', lashes:true},
  rep3:     {outfit:'jacket', top:'#5E8C61', pants:'#3A3F4A', hair:'curly', hairCol:'#231A14', glasses:true},
  // Moscow townspeople (ushanka + coats)
  mosA:     {outfit:'jacket', top:'#6B4F3A', pants:'#3A3026', hair:'side', hairCol:'#2A1E16', mustache:true, over:(cc, t) => ushanka(cc, t, {col:'#3E3A36', fur:'#7A6250'})},
  mosB:     {outfit:'kameez', top:'#8E3B46', trim:'#5E2230', pants:'#3A3026', hair:'bob', hairCol:'#C9A27E', lashes:true, over:(cc, t) => ushanka(cc, t, {col:'#F1E9DC', fur:'#E3D6C2', star:false})},
  mosC:     {outfit:'jacket', top:'#2F4B6C', pants:'#2A2E36', hair:'kid', hairCol:'#1E1612', over:(cc, t) => ushanka(cc, t, {col:'#4A3B30', fur:'#9A7B5E'})},
  mosD:     {outfit:'jacket', top:'#556B4A', pants:'#33392E', hair:'tufts', hairCol:'#DAD3C8', beard:true, over:(cc, t) => ushanka(cc, t, {col:'#2E2A26', fur:'#6A5646', star:false})},
  mosKid:   {kid:true, outfit:'tshirt', top:'#D9A441', pants:'#3A3F4A', hair:'kid', hairCol:'#5A3A22', over:(cc, t) => ushanka(cc, t, {col:'#C92A2A', fur:'#F1E9DC', star:false})},
});
G.khru.hold = medals;
// Khrushchev wrapper (medals on the chest, any extra hold)
LK.khruHold = (extra) => (c, A) => { medals(c, A); if (extra) extra(c, A); };

// ---------------------------------------------------------------- LAIKA (side view, facing right). (x,y) = paws on the ground. s=1 → ~330px long
// o: trot (leg speed, 0 = standing), wag (tail speed), expr ('happy'|'sad'|'calm'|'shiver'|'sniff'), tilt (head), look [x,y],
//    helmet, harness, flip, blink, crouch (0..1), jump (0..1 legs tucked), tongue
P.laika = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s*(o.flip ? -1 : 1), s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const tr = o.trot || 0, ph = t*(tr ? 11*tr : 0), bob = tr ? -Math.abs(Math.sin(ph))*10 : 0, cr = o.crouch || 0, jp = o.jump || 0;
  const shiver = o.expr === 'shiver' ? Math.sin(t*60)*2.2 : 0;
  if (!o.noShadow){ c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 150, 16, 0, 0, TAU); c.fill(); }
  c.translate(shiver, bob + cr*40 - jp*20);
  const W1 = '#FBF7EF', patch = '#C08A5B', dark = '#6B4F3A', bodyY = -132;
  // legs (far pair darker)
  const leg = (hx, hy, a, far, front) => { const L1 = 62, L2 = 60 - cr*14, k = jp ? .9 : 0;
    const kx = hx + Math.sin(a)*L1, ky = hy + Math.cos(a)*L1 - k*20; const b = a + (front ? -.25 : .5)*(1 + jp*1.2) + (front ? -k : k);
    const fx = kx + Math.sin(b)*L2*(front ? 1 : 1) , fy = Math.min(-8 + cr*30, ky + Math.cos(b)*L2);
    const col = far ? shade(W1, .84) : W1;
    line(c, [[hx, hy], [kx, ky], [fx, fy]], 40, OL); line(c, [[hx, hy], [kx, ky], [fx, fy]], 28, col);
    c.save(); c.translate(fx + 6, fy + 2); c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 22, 12, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  const sw = (p0) => tr ? Math.sin(ph + p0)*.62 : (cr ? .35 : 0);
  leg(-78, bodyY + 30, sw(Math.PI) + .1, true, false); leg(70, bodyY + 30, sw(0) - .05, true, true);
  // tail (curled, wagging)
  const wag = Math.sin(t*(o.wag ?? 0)*1)*.5*(o.wag ? 1 : 0) + (o.expr === 'sad' ? .9 : 0);
  c.save(); c.translate(-112, bodyY - 24); c.rotate(-.2 + wag);
  c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-60, -10, -70, -90, -20, -110); c.bezierCurveTo(-4, -116, 8, -100, 0, -92); c.bezierCurveTo(-36, -80, -30, -30, 12, -12); c.closePath(); fillOL(c, W1, 7);
  c.beginPath(); c.moveTo(-22, -110); c.bezierCurveTo(-4, -116, 8, -100, 0, -92); c.quadraticCurveTo(-10, -96, -22, -110); c.closePath(); c.fillStyle = patch; c.fill();
  c.restore();
  // body
  const body = () => { c.beginPath(); c.moveTo(-128, bodyY - 6); c.bezierCurveTo(-130, bodyY - 66, -40, bodyY - 70, 40, bodyY - 62); c.bezierCurveTo(100, bodyY - 60, 128, bodyY - 30, 120, bodyY + 20); c.bezierCurveTo(110, bodyY + 56, 60, bodyY + 62, 0, bodyY + 54); c.bezierCurveTo(-60, bodyY + 60, -126, bodyY + 50, -128, bodyY - 6); c.closePath(); };
  body(); c.fillStyle = W1; c.fill();
  c.save(); body(); c.clip(); c.fillStyle = patch; c.beginPath(); c.ellipse(-50, bodyY - 70, 70, 34, .1, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(-140, bodyY + 30, 280, 40); c.restore();
  body(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  if (o.harness){ c.save(); body(); c.clip(); c.fillStyle = '#E8590C'; c.fillRect(-20, bodyY - 80, 34, 160); c.fillRect(-140, bodyY - 4, 280, 26); c.restore(); body(); c.stroke(); dot(c, -3, bodyY + 8, 9, '#ADB5BD', 4); }
  // near legs
  leg(-60, bodyY + 34, sw(0), false, false); leg(90, bodyY + 34, sw(Math.PI) - .05, false, true);
  // head
  const hx = 128, hy = bodyY - 70;
  c.save(); c.translate(hx, hy); c.rotate((o.tilt || 0) + (tr ? Math.sin(ph*2)*.03 : 0) + (o.expr === 'sniff' ? .35 + Math.sin(t*14)*.04 : 0));
  // neck
  c.beginPath(); c.moveTo(-60, 70); c.quadraticCurveTo(-40, 0, 0, -10); c.lineTo(30, 30); c.quadraticCurveTo(10, 70, -10, 96); c.closePath(); fillOL(c, W1, 7);
  // collar
  if (o.collar !== false && !o.helmet){ line(c, [[-44, 52], [10, 64]], 22, OL); line(c, [[-44, 52], [10, 64]], 12, '#E03131'); dot(c, -12, 76, 10, '#F2C14E', 4); }
  // ears (pointy, upright; droop when sad)
  const ed = o.expr === 'sad' ? .7 : 0, ef = Math.sin(t*9)*.05*(tr ? 1 : 0) + (o.earFlap ? Math.sin(t*30)*.25 : 0);
  for (const [ex, col, k] of [[-26, dark, -1], [8, patch, 1]]){ c.save(); c.translate(ex, -46); c.rotate(-.15 + k*.05 - ed*(k < 0 ? 1.4 : 1) + ef);
    c.beginPath(); c.moveTo(-18, 6); c.quadraticCurveTo(-10, -60, 2, -84); c.quadraticCurveTo(24, -50, 22, 6); c.closePath(); fillOL(c, col, 6);
    c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-4, -44, 3, -62); c.quadraticCurveTo(14, -36, 12, 0); c.closePath(); c.fillStyle = 'rgba(255,190,190,.75)'; c.fill(); c.restore(); }
  // skull + snout
  const skull = () => { c.beginPath(); c.ellipse(0, 0, 58, 52, 0, 0, TAU); };
  skull(); c.fillStyle = W1; c.fill(); c.save(); skull(); c.clip(); c.fillStyle = dark; c.beginPath(); c.ellipse(-10, -26, 40, 36, -.3, 0, TAU); c.fill(); c.fillStyle = patch; c.beginPath(); c.ellipse(30, -40, 30, 22, .2, 0, TAU); c.fill(); c.restore(); skull(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(28, -12); c.bezierCurveTo(70, -20, 100, -8, 102, 14); c.bezierCurveTo(102, 34, 70, 40, 34, 34); c.closePath(); fillOL(c, W1, 7);
  c.save(); c.beginPath(); c.ellipse(0, 0, 56, 50, 0, 0, TAU); c.clip(); c.fillStyle = W1; c.fillRect(20, -14, 40, 46); c.restore();
  dot(c, 100, 4, 13, OL, 0); dot(c, 96, 0, 4, 'rgba(255,255,255,.7)', 0);
  // mouth
  const ex = o.expr || 'calm';
  if (ex === 'happy' || o.tongue){ c.beginPath(); c.moveTo(56, 30); c.quadraticCurveTo(64, 70, 76, 66); c.quadraticCurveTo(88, 60, 80, 30); c.closePath(); fillOL(c, '#FF8FA3', 5); line(c, [[40, 30], [88, 28]], 6); }
  else if (ex === 'sad'){ c.beginPath(); c.moveTo(44, 38); c.quadraticCurveTo(66, 26, 88, 32); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  else { line(c, [[46, 32], [70, 36], [88, 28]], 6); }
  // eye
  const [lx, ly] = o.look || [0, 0];
  if (o.blink || (!o.noBlink && (t % 4.1) > 3.96)){ line(c, [[4, -12], [30, -12]], 7); }
  else { c.beginPath(); c.ellipse(16, -12, 15, 18, 0, 0, TAU); fillOL(c, '#FFFFFF', 5); dot(c, 18 + lx*5, -10 + ly*6, 10, OL, 0); dot(c, 14 + lx*5, -16 + ly*6, 4, '#FFFFFF', 0);
    if (ex === 'sad' || ex === 'shiver'){ line(c, [[0, -36], [32, -28]], 6); } else if (ex === 'happy'){ line(c, [[2, -36], [30, -40]], 5); } }
  if (ex === 'happy') { c.fillStyle = 'rgba(247,156,148,.6)'; c.beginPath(); c.ellipse(36, 12, 12, 7, 0, 0, TAU); c.fill(); }
  // space helmet (glass bubble)
  if (o.helmet){ c.beginPath(); c.arc(20, -14, 112, 0, TAU); c.fillStyle = 'rgba(190,230,255,.2)'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 12; c.beginPath(); c.arc(20, -14, 88, -2.6, -1.9); c.stroke(); c.lineWidth = 7; c.beginPath(); c.arc(20, -14, 88, .3, .55); c.stroke();
    c.save(); c.translate(-26, 84); c.rotate(.4); box(c, -60, -16, 120, 32, '#ADB5BD', 7, 12); c.restore(); }
  c.restore();
  c.restore();
};
// Laika's face up close (front), with an optional helmet: wraps the kit's dog icon
P.laikaFace = function(c, x, y, s, t, o = {}){ c.save(); c.translate(x, y); c.rotate(o.tilt || 0); FX.icon(c, 'dog', 0, 0, s, t, {helmet:o.helmet, sad:o.sad, tongue:o.tongue}); c.restore(); };

// ---------------------------------------------------------------- tea cup + spill (the hook), copied from ../yamaguchi
P.teacup = function(c, x, y, s, tilt = 0, fill = 1){
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  line(c, [[44, -54], [76, -48], [70, -14], [40, -14]], 16, OL); line(c, [[44, -54], [76, -48], [70, -14], [40, -14]], 7, '#F8F9FA');
  c.beginPath(); c.moveTo(-50, -72); c.lineTo(50, -72); c.quadraticCurveTo(46, 8, 26, 14); c.lineTo(-26, 14); c.quadraticCurveTo(-46, 8, -50, -72); c.closePath();
  c.fillStyle = '#F8F9FA'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.save(); c.clip(); c.fillStyle = '#E03131'; c.fillRect(-60, -46, 120, 12); c.fillStyle = '#F2C14E'; for (let i = -2; i <= 2; i++){ c.beginPath(); c.arc(i*20, -20, 5, 0, TAU); c.fill(); } c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(20, -80, 40, 100); c.restore();
  if (fill > 0){ c.fillStyle = '#9C6B2F'; c.beginPath(); c.ellipse(0, -68, 46*fill, 9, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); }
  c.restore();
};
P.teaArc = function(c, x0, y0, x1, y1, k, t, o = {}){
  if (k <= 0) return;
  const cx = (x0 + x1)/2 + (o.bend ?? -60), cy = Math.min(y0, y1) - (o.lift ?? 160);
  const at = u => [(1-u)*(1-u)*x0 + 2*(1-u)*u*cx + u*u*x1, (1-u)*(1-u)*y0 + 2*(1-u)*u*cy + u*u*y1];
  const head = clamp(k), tail = clamp(k - .55);
  const pts = []; for (let i = 0; i <= 14; i++){ const u = lerp(tail, head, i/14); pts.push(at(u)); }
  line(c, pts, 52*(o.s || 1), OL); line(c, pts, 38*(o.s || 1), '#A8702F'); line(c, pts.map(p => [p[0] - 6, p[1] - 8]), 8*(o.s || 1), 'rgba(255,230,180,.7)');
  const R = rng(o.seed || 5); for (let i = 0; i < 12; i++){ const u = clamp(head - R()*.25), p = at(u), dx = (R() - .5)*120*k, dy = (R() - .5)*90*k - R()*40;
    dot(c, p[0] + dx, p[1] + dy, (5 + R()*14)*(o.s || 1), '#A8702F', 4); }
};
P.splash = function(c, x, y, k, o = {}){
  if (k <= 0 || k >= 1) return; const s = o.s || 1, R = rng(o.seed || 3);
  for (let i = 0; i < 14; i++){ const a = -Math.PI*(.05 + R()*.9), d = easeOut(k)*(120 + R()*220)*s, g = k*k*260*s;
    dot(c, x + Math.cos(a)*d, y + Math.sin(a)*d + g, (8 + R()*16)*(1 - k*.6)*s, '#A8702F', 4); }
  c.save(); c.translate(x, y); c.scale(s*(.6 + easeOut(k)*.7), s*(.4 + easeOut(k)*.4));
  c.beginPath(); for (let i = 0; i < 12; i++){ const a = i*TAU/12, r = i % 2 ? 50 : 100; i ? c.lineTo(Math.cos(a)*r, Math.sin(a)*r) : c.moveTo(Math.cos(a)*r, Math.sin(a)*r); } c.closePath();
  c.globalAlpha = 1 - k; c.fillStyle = '#A8702F'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore();
};
P.stain = function(c, x, y, s, k){
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s*easeBack(clamp(k)), s*easeBack(clamp(k)));
  c.beginPath(); const R = rng(8); for (let i = 0; i < 14; i++){ const a = i*TAU/14, r = 40 + R()*26; i ? c.lineTo(Math.cos(a)*r, Math.sin(a)*r) : c.moveTo(Math.cos(a)*r, Math.sin(a)*r); } c.closePath();
  c.fillStyle = 'rgba(150,95,40,.85)'; c.fill();
  for (let i = 0; i < 3; i++){ c.beginPath(); c.ellipse(-20 + i*22, 50 + i*10 + k*20, 9, 18 + k*16, 0, 0, TAU); c.fill(); }
  c.restore();
};
P.steam = function(c, x, y, s, t, n = 3, a = 1, col = '#FFFFFF'){
  c.save(); c.globalAlpha = a; c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const ph = (t*1.4 + i/n) % 1, xx = x + (i - (n - 1)/2)*40*s;
    c.globalAlpha = a*(1 - ph)*.9; c.strokeStyle = col; c.lineWidth = 12*s;
    c.beginPath(); c.moveTo(xx, y - ph*160*s); c.bezierCurveTo(xx + 30*s, y - ph*160*s - 40*s, xx - 30*s, y - ph*160*s - 80*s, xx, y - ph*160*s - 120*s); c.stroke(); }
  c.restore();
};
// soot smudges on a face/body (after the blast)
P.soot = function(c, x, y, s, k, seed = 2){ if (k <= 0) return; const R = rng(seed); c.save(); c.globalAlpha = .75*clamp(k); c.fillStyle = '#2B2622';
  for (let i = 0; i < 9; i++){ c.beginPath(); c.ellipse(x + (R() - .5)*150*s, y + (R() - .5)*130*s, (18 + R()*26)*s, (12 + R()*16)*s, R()*3, 0, TAU); c.fill(); } c.restore(); };

// ---------------------------------------------------------------- the R-7 rocket (side view). (x,y) = base centre. s=1 → ~1150px tall
// o: laika (dog in the window), flame (0..1), t, gagarin (Vostok tip instead of Sputnik fairing), white (0..1 heat glow)
P.r7 = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  const fl = o.flame || 0;
  if (fl > 0) P.flame(c, 0, 0, 1.1*fl, t);
  const body = '#E9ECEF', bodyD = '#C9CED6', band = '#3B3F4A';
  // strap-on boosters (left/right), conical tops
  for (const sx of [-1, 1]){
    c.beginPath(); c.moveTo(sx*40, -560); c.quadraticCurveTo(sx*70, -420, sx*118, -90); c.lineTo(sx*124, -10); c.lineTo(sx*44, -10); c.closePath(); fillOL(c, sx < 0 ? body : bodyD, 9);
    c.save(); c.beginPath(); c.moveTo(sx*40, -560); c.quadraticCurveTo(sx*70, -420, sx*118, -90); c.lineTo(sx*124, -10); c.lineTo(sx*44, -10); c.closePath(); c.clip(); c.fillStyle = band; c.fillRect(-200, -150, 400, 26); c.fillRect(-200, -380, 400, 16); c.restore();
    poly(c, [[sx*116, -60], [sx*168, -10], [sx*118, -10]], '#C92A2A', 7);
    for (const k of [-1, 1]){ const nx = sx*(84 + k*22); poly(c, [[nx - 14, -10], [nx + 14, -10], [nx + 18, 26], [nx - 18, 26]], '#495057', 6); }
  }
  // core stage
  box(c, -44, -900, 88, 890, body, 9); box(c, 12, -900, 32, 890, bodyD, 0); box(c, -44, -900, 88, 890, null, 9);
  for (const yy of [-140, -420, -700]) box(c, -44, yy, 88, 18, band, 5);
  text(c, 'CCCP', 0, -560, 44, {font:FONT_T, weight:400, color:'#D7261E', rot:-Math.PI/2});
  poly(c, [[-14, -10], [14, -10], [20, 30], [-20, 30]], '#495057', 6);
  // second stage / truss
  box(c, -40, -980, 80, 80, '#ADB5BD', 8); for (let k = 0; k < 4; k++) line(c, [[-40 + k*27, -980], [-40 + (k + 1)*27, -900]], 4);
  // payload fairing
  if (o.gagarin){ box(c, -46, -1080, 92, 100, body, 9); c.beginPath(); c.moveTo(-46, -1080); c.quadraticCurveTo(-40, -1170, 0, -1200); c.quadraticCurveTo(40, -1170, 46, -1080); c.closePath(); fillOL(c, body, 9); line(c, [[0, -1200], [0, -1260]], 8); }
  else {
    c.beginPath(); c.moveTo(-48, -980); c.lineTo(-48, -1060); c.quadraticCurveTo(-40, -1170, 0, -1210); c.quadraticCurveTo(40, -1170, 48, -1060); c.lineTo(48, -980); c.closePath(); fillOL(c, body, 9);
    c.save(); c.beginPath(); c.moveTo(-48, -980); c.lineTo(-48, -1060); c.quadraticCurveTo(-40, -1170, 0, -1210); c.quadraticCurveTo(40, -1170, 48, -1060); c.lineTo(48, -980); c.closePath(); c.clip(); c.fillStyle = '#D7261E'; c.fillRect(-60, -1220, 120, 60); c.fillStyle = bodyD; c.fillRect(16, -1220, 40, 260); c.restore();
    c.beginPath(); c.moveTo(-48, -980); c.lineTo(-48, -1060); c.quadraticCurveTo(-40, -1170, 0, -1210); c.quadraticCurveTo(40, -1170, 48, -1060); c.lineTo(48, -980); c.closePath(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
    // the window with Laika's face
    dot(c, 0, -1040, 40, '#1B2A4A', 8);
    if (o.laika !== false){ c.save(); c.beginPath(); c.arc(0, -1040, 36, 0, TAU); c.clip(); c.fillStyle = '#9ED2F2'; c.fillRect(-40, -1080, 80, 80); FX.icon(c, 'dog', 0, -1032, .26, t, {helmet:false, tongue:o.tongue}); c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.beginPath(); c.arc(0, -1040, 28, -2.6, -1.8); c.stroke();
    dot(c, 0, -1040, 40, null, 8);
  }
  if (o.white){ c.save(); c.globalAlpha = o.white; c.fillStyle = '#FFE8B0'; c.fillRect(-180, -300, 360, 300); c.restore(); }
  c.restore();
};
// rocket flame (pointing down from (x,y)); k = intensity
P.flame = function(c, x, y, k, t){
  c.save(); c.translate(x, y); c.scale(k, k);
  for (const [w, len, col] of [[150, 520, '#FF6B1A'], [104, 400, '#FFB224'], [60, 280, '#FFF3B0']]){ const f = Math.sin(t*40 + len)*24 + Math.sin(t*27)*14;
    c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w*.9, len*.4, -w*.2, len*.7 + f, 0, len + f); c.bezierCurveTo(w*.2, len*.7 + f, w*.9, len*.4, w, 0); c.closePath(); c.fillStyle = col; c.fill(); if (len === 520){ c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); } }
  c.restore();
};
// rolling smoke clouds on the ground (launch). k grows them, x spread from (x,y)
P.smoke = function(c, x, y, k, t, o = {}){
  if (k <= 0) return; const R = rng(o.seed || 9), n = o.n || 18, col = o.col || '#F1F3F5', dark = o.dark || '#CED4DA';
  for (let i = 0; i < n; i++){ const side = i % 2 ? 1 : -1, d = (60 + R()*(o.spread || 900))*easeOut(clamp(k)), r = (80 + R()*120)*(.4 + .6*clamp(k*1.4))*(o.s || 1), yy = y - R()*180*k - Math.sin(t*2 + i)*8;
    dot(c, x + side*d, yy, r, i % 3 ? col : dark, 8); }
};
// sparks shower
P.sparks = function(c, x, y, t, n = 16, seed = 3, col = '#FFD43B', spread = 1){
  const R = rng(seed); for (let i = 0; i < n; i++){ const ph = (t*1.6 + R()) % 1, a = -Math.PI/2 + (R() - .5)*2.4*spread, v = 260 + R()*380;
    const px = x + Math.cos(a)*v*ph, py = y + Math.sin(a)*v*ph + ph*ph*500; line(c, [[px, py], [px - Math.cos(a)*24, py - Math.sin(a)*24 - ph*30]], 6, col); }
};

// ---------------------------------------------------------------- Sputnik 2 (stack: sphere on top, cone, Laika's cabin at the bottom)
// (x,y) = centre of the cabin. o.light (0..1 porthole glow), o.dog (show Laika), o.rot
P.sputnik2 = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot ?? Math.sin(t*.6)*.08); c.scale(s, s); c.lineJoin = 'round';
  // antennas
  for (const a of [-2.3, -2.0, -1.1, -.8]){ line(c, [[Math.cos(a)*40, -260 + Math.sin(a)*40], [Math.cos(a)*230, -260 + Math.sin(a)*190]], 6); dot(c, Math.cos(a)*230, -260 + Math.sin(a)*190, 7, OL, 0); }
  // cone frame
  poly(c, [[-150, 60], [150, 60], [70, -200], [-70, -200]], '#C9CED6', 9);
  c.save(); path(c, [[-150, 60], [150, 60], [70, -200], [-70, -200]]); c.clip(); c.strokeStyle = 'rgba(40,40,40,.35)'; c.lineWidth = 4; for (let i = -6; i <= 6; i++){ c.beginPath(); c.moveTo(i*30, 70); c.lineTo(i*12, -210); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(40, -210, 120, 280); c.restore();
  // instrument section
  box(c, -80, -130, 160, 70, '#ADB5BD', 7, 10); for (let k = 0; k < 4; k++) dot(c, -54 + k*36, -95, 8, ['#E03131', '#FFD43B', '#2FB344', '#3A86FF'][k], 4);
  // the sphere (like Sputnik 1)
  dot(c, 0, -255, 66, '#DEE2E6', 8); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-22, -282, 18, 11, -.6, 0, TAU); c.fill();
  c.fillStyle = '#E03131'; MAU.star(c, 18, -238, 15, 6); c.fill(); c.lineWidth = 4; c.stroke();
  // Laika's cabin (cylinder) with a porthole
  box(c, -120, 20, 240, 190, '#DEE2E6', 9, 26); box(c, 50, 20, 70, 190, 'rgba(0,0,0,.1)', 0, 0); box(c, -120, 20, 240, 190, null, 9, 26);
  for (const yy of [56, 176]) line(c, [[-118, yy], [118, yy]], 5, 'rgba(40,40,40,.45)');
  const L = o.light ?? 1;
  dot(c, -10, 115, 56, '#14203A', 8);
  c.save(); c.beginPath(); c.arc(-10, 115, 52, 0, TAU); c.clip();
  c.fillStyle = `rgba(255,214,140,${.9*L})`; c.fillRect(-70, 60, 120, 120);
  if (o.dog !== false && L > .05){ c.globalAlpha = clamp(L*1.3); FX.icon(c, 'dog', -10, 124, .34, t, {helmet:false, sad:o.sad, tongue:o.tongue}); c.globalAlpha = 1; }
  if (o.red){ c.fillStyle = `rgba(255,60,40,${o.red*.45})`; c.fillRect(-70, 60, 120, 120); }
  c.restore();
  if (L > .05) glow(c, -10, 115, 120, `rgba(255,220,150,${.35*L})`);
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 7; c.beginPath(); c.arc(-10, 115, 40, -2.6, -1.8); c.stroke(); dot(c, -10, 115, 56, null, 8);
  for (const a of [.4, 1.2, 2.0, 2.8, 3.6, 4.4, 5.2, 6.0]) dot(c, -10 + Math.cos(a)*68, 115 + Math.sin(a)*68, 6, '#868E96', 3);
  c.restore();
};

// ---------------------------------------------------------------- the Earth (stylised): blue ball, green blobs drifting, clouds, rim light
P.earth = function(c, x, y, r, t, o = {}){
  c.save(); c.translate(x, y);
  glow(c, 0, 0, r*1.25, 'rgba(120,200,255,.35)');
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = grad(c, -r, -r, r, r, [[0, '#4FA8E8'], [1, '#1F5FA8']]); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  const off = (t*(o.spin ?? 30)) % (r*4);
  const blobs = [[-.6, -.3, .38, .22], [-.1, .1, .3, .36], [.5, -.45, .32, .2], [.3, .45, .28, .18], [-.7, .55, .2, .14], [.9, .1, .26, .3], [-.35, -.75, .3, .12], [1.4, -.2, .36, .28], [1.7, .5, .24, .18]];
  for (const rep of [0, 1]) for (const [bx, by, bw, bh] of blobs){ const px = bx*r + off - rep*r*4 + r*1.0, py = by*r;
    c.beginPath(); c.ellipse(px - r, py, bw*r, bh*r, .4, 0, TAU); c.fillStyle = '#5DBB63'; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(30,80,40,.6)'; c.stroke();
    c.beginPath(); c.ellipse(px - r - bw*r*.3, py - bh*r*.2, bw*r*.4, bh*r*.4, .4, 0, TAU); c.fillStyle = '#8FD07A'; c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 7; i++){ const px = ((i*r*.7 + t*(o.spin ?? 30)*1.4) % (r*3)) - r*1.5, py = -r*.7 + i*r*.24; c.beginPath(); c.ellipse(px, py, r*.24, r*.05, 0, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(10,20,60,.35)'; c.beginPath(); c.arc(r*.35, r*.3, r*1.05, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(0, -r*.94, r*.32, r*.07, 0, 0, TAU); c.fill();
  c.restore();
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = 'rgba(180,230,255,.8)'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, r - 10, Math.PI*.95, Math.PI*1.55); c.stroke();
  c.restore();
};
// orbit ellipse trail around a point
P.orbit = function(c, x, y, rx, ry, k, o = {}){ c.save(); c.setLineDash([18, 16]); c.lineDashOffset = -(o.t || 0)*60; c.lineWidth = 6; c.strokeStyle = o.col || 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x, y, rx, ry, o.rot || 0, 0, TAU*clamp(k)); c.stroke(); c.restore(); };

// ---------------------------------------------------------------- the big red launch button on its console. press 0..1
P.button = function(c, x, y, s, press, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  poly(c, [[-260, 0], [260, 0], [300, 200], [-300, 200]], '#59606E', 9); box(c, -270, -40, 540, 50, '#6C7586', 9, 10);
  for (let i = 0; i < 6; i++){ const on = Math.sin(t*6 + i*1.3) > 0; dot(c, -220 + i*36, 70, 12, on ? ['#FF6B6B', '#FFD43B', '#69DB7C'][i % 3] : '#2B2F38', 4); }
  for (let i = 0; i < 2; i++){ dot(c, 150 + i*70, 90, 30, '#ECEFF3', 6); const a = t*(2 + i) + i; line(c, [[150 + i*70, 90], [150 + i*70 + Math.cos(a)*22, 90 + Math.sin(a)*22]], 5, '#E03131'); }
  box(c, -60, 120, 120, 40, '#FFD43B', 6, 6); text(c, 'ПУСК', 0, 142, 30, {font:FONT_T, weight:400, color:OL});
  const p = clamp(press);
  c.beginPath(); c.ellipse(0, -30, 130, 36, 0, 0, TAU); fillOL(c, '#2B2F38', 8);
  c.beginPath(); c.moveTo(-110, -30); c.bezierCurveTo(-110, -150 + p*80, 110, -150 + p*80, 110, -30); c.quadraticCurveTo(0, -4, -110, -30); c.closePath(); fillOL(c, '#E8302A', 9);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-36, -96 + p*60, 34, 14, -.3, 0, TAU); c.fill();
  if (!o.noLabel) text(c, 'LAUNCH', 0, -66 + p*40, 44, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:8});
  c.restore();
};
// a big gloved fist + suit sleeve coming from the top; (x,y) = fist centre
P.fist = function(c, x, y, s, ang = 0, o = {}){
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  line(c, [[0, -60], [0, -900]], 190, OL); line(c, [[0, -60], [0, -900]], 172, o.sleeve || '#4A5873'); line(c, [[52, -70], [52, -900]], 40, 'rgba(0,0,0,.18)'); line(c, [[-50, -70], [-50, -900]], 16, 'rgba(255,255,255,.18)'); line(c, [[-86, -150], [86, -150]], 6, 'rgba(0,0,0,.35)');
  box(c, -96, -120, 192, 60, '#F8F9FA', 8, 10);
  MAU.hand(c, 0, 10, 1.9, Math.PI, 'fist', false, 8);
  c.restore();
};

// ---------------------------------------------------------------- calendar, clock, cards
P.calendar = function(c, x, y, s, k, mon, day, yr, o = {}){
  if (k <= 0) return; c.save(); c.translate(x, y + (1 - easeOut(clamp(k)))*500); c.rotate((o.rot ?? -.05) + (1 - clamp(k))*.3); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-210 + 16, -250 + 20, 420, 500, 26); c.fill();
  box(c, -210, -250, 420, 500, '#FFFDF5', 10, 26);
  c.save(); c.beginPath(); c.roundRect(-210, -250, 420, 500, 26); c.clip(); c.fillStyle = '#D7261E'; c.fillRect(-210, -250, 420, 130); c.restore(); line(c, [[-210, -120], [210, -120]], 10);
  for (const rx of [-110, 110]){ dot(c, rx, -250, 20, '#ADB5BD', 6); }
  text(c, mon, 0, -184, 96, {font:FONT_T, weight:400, color:'#FFFFFF'});
  text(c, String(day), 0, 30, String(day).length > 2 ? 170 : 250, {font:FONT_T, weight:400, color:OL});
  text(c, String(yr), 0, 190, 86, {font:FONT_T, weight:400, color:'#D7261E'});
  c.restore();
};
P.clock = function(c, x, y, r, h, m, o = {}){
  c.save(); c.translate(x, y);
  dot(c, 0, 0, r + 18, o.rim || '#5C3B1E', 9); dot(c, 0, 0, r, '#FFFDF5', 8);
  for (let i = 0; i < 12; i++){ const a = i*TAU/12; line(c, [[Math.sin(a)*r*.78, -Math.cos(a)*r*.78], [Math.sin(a)*r*.9, -Math.cos(a)*r*.9]], i % 3 ? 5 : 10); }
  const am = m/60*TAU, ah = (h + m/60)/12*TAU;
  line(c, [[0, 0], [Math.sin(ah)*r*.5, -Math.cos(ah)*r*.5]], 16); line(c, [[0, 0], [Math.sin(am)*r*.78, -Math.cos(am)*r*.78]], 11, o.hand || OL);
  dot(c, 0, 0, 14, '#D7261E', 5);
  c.restore();
};
// paper card with a red header bar and lines of text (quotes, "RETURN PLAN")
P.card = function(c, x, y, w, h, k, title, draw, o = {}){
  if (k <= 0) return; c.save(); c.translate(x, y + (1 - easeOut(clamp(k)))*700); c.rotate((o.rot ?? -.025) + (1 - clamp(k))*.25);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-w/2 + 16, -h/2 + 22, w, h, 26); c.fill();
  box(c, -w/2, -h/2, w, h, '#FFFDF5', 10, 26);
  c.save(); c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 26); c.clip(); c.fillStyle = o.bar || '#D7261E'; c.fillRect(-w/2, -h/2, w, 116); c.restore(); line(c, [[-w/2, -h/2 + 116], [w/2, -h/2 + 116]], 10);
  text(c, title, 0, -h/2 + 62, o.titleSize || 66, {font:FONT_T, weight:400, color:'#FFFFFF'});
  if (draw) draw(c, w, h);
  c.restore();
};
// newspaper: headline + picture; tear 0..1 rips it in two halves flying apart
P.news = function(c, x, y, s, k, head, t, o = {}){
  if (k <= 0) return; const tr = clamp(o.tear || 0);
  c.save(); c.translate(x, y + (1 - easeOut(clamp(k)))*600); c.rotate(o.rot ?? .03); c.scale(s, s);
  const W2 = 620, H2 = 760;
  const half = (side) => { c.save(); if (tr > 0){ c.translate(side*tr*260, tr*tr*300); c.rotate(side*tr*.5); }
    c.beginPath(); if (side < 0){ c.moveTo(-W2/2, -H2/2); c.lineTo(10, -H2/2); for (let i = 0; i <= 12; i++) c.lineTo(i % 2 ? -14 : 14, -H2/2 + i*H2/12); c.lineTo(-W2/2, H2/2); }
    else { c.moveTo(W2/2, -H2/2); c.lineTo(10, -H2/2); for (let i = 0; i <= 12; i++) c.lineTo(i % 2 ? -14 : 14, -H2/2 + i*H2/12); c.lineTo(W2/2, H2/2); } c.closePath();
    c.fillStyle = '#F4EEDC'; c.fill(); c.lineWidth = tr > 0 ? 8 : 0; if (tr > 0){ c.strokeStyle = OL; c.stroke(); }
    c.save(); c.clip();
    text(c, 'ПРАВДА', 0, -H2/2 + 64, 76, {font:FONT_T, weight:400, color:'#1E1E1E'}); line(c, [[-W2/2 + 30, -H2/2 + 112], [W2/2 - 30, -H2/2 + 112]], 6, '#1E1E1E');
    text(c, head, 0, -H2/2 + 190, o.headSize || 82, {font:FONT_T, weight:400, color:'#C92A2A'});
    box(c, -W2/2 + 40, -H2/2 + 260, 300, 260, '#D8D2C0', 5, 6);
    c.save(); c.beginPath(); c.rect(-W2/2 + 40, -H2/2 + 260, 300, 260); c.clip(); c.filter = 'grayscale(1)'; FX.icon(c, 'dog', -W2/2 + 190, -H2/2 + 400, .9, t, {tongue:true}); c.restore();
    for (let i = 0; i < 6; i++) line(c, [[-W2/2 + 370, -H2/2 + 280 + i*44], [W2/2 - 40, -H2/2 + 280 + i*44]], 9, '#B8B09A');
    for (let i = 0; i < 4; i++) line(c, [[-W2/2 + 40, -H2/2 + 570 + i*44], [W2/2 - 40 - (i % 2)*90, -H2/2 + 570 + i*44]], 9, '#B8B09A');
    c.restore(); c.restore(); };
  if (tr <= 0){ c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-W2/2 + 14, -H2/2 + 18, W2, H2); }
  half(-1); half(1);
  if (tr <= 0){ c.lineWidth = 9; c.strokeStyle = OL; c.strokeRect(-W2/2, -H2/2, W2, H2); }
  c.restore();
};
// old TV set; draw(c) paints the screen (clipped, grayscale)
P.tv = function(c, x, y, s, t, draw){
  c.save(); c.translate(x, y); c.scale(s, s);
  line(c, [[-60, -230], [-140, -380]], 6); line(c, [[60, -230], [150, -370]], 6); dot(c, -140, -380, 10, OL, 0); dot(c, 150, -370, 10, OL, 0);
  box(c, -300, -230, 600, 450, '#8A5A33', 10, 30); box(c, -270, -200, 420, 330, '#1A1A1A', 8, 40);
  c.save(); c.beginPath(); c.roundRect(-258, -188, 396, 306, 34); c.clip(); c.fillStyle = '#9AA0A6'; c.fillRect(-270, -200, 420, 330); c.filter = 'grayscale(1)'; if (draw) draw(c); c.filter = 'none';
  c.fillStyle = 'rgba(255,255,255,.06)'; for (let yy = -200; yy < 140; yy += 8) c.fillRect(-270, yy + (t*40) % 8, 420, 3); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 8; c.beginPath(); c.arc(-180, -110, 50, -2.8, -2.0); c.stroke();
  for (let i = 0; i < 2; i++){ dot(c, 225, -120 + i*110, 32, '#D8C3A5', 7); line(c, [[225, -120 + i*110], [225 + Math.cos(t + i)*22, -120 + i*110 + Math.sin(t + i)*22]], 5); }
  box(c, -240, 220, 40, 50, '#5C3B1E', 6); box(c, 200, 220, 40, 50, '#5C3B1E', 6);
  c.restore();
};
// thermometer: v 0..1
P.thermo = function(c, x, y, s, v, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -70, -380, 140, 520, '#FFFDF5', 9, 40);
  box(c, -22, -340, 44, 400, '#E9ECEF', 7, 22); const h = 380*clamp(v); box(c, -14, 50 - h, 28, h + 10, '#E03131', 0, 14);
  dot(c, 0, 80, 46, '#E03131', 8); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-14, 66, 10, 14, -.4, 0, TAU); c.fill();
  for (let i = 0; i < 8; i++) line(c, [[26, 40 - i*48], [48, 40 - i*48]], 5);
  text(c, '°C', 0, -420, 54, {font:FONT_T, weight:400, color:OL});
  c.restore();
};
// training centrifuge: central column + rotating arm with a little capsule (a = angle)
P.centrifuge = function(c, x, y, s, a, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  const R = 420, cx = Math.cos(a)*R, dz = Math.sin(a), cy = -260 + dz*60, cs = .8 + dz*.2;
  const cap = () => { c.save(); c.translate(cx, cy); c.scale(cs, cs); box(c, -90, -70, 180, 140, '#E8590C', 8, 40); dot(c, 20, -4, 40, '#1B2A4A', 7);
    if (o.who === 'dog'){ c.save(); c.beginPath(); c.arc(20, -4, 36, 0, TAU); c.clip(); c.fillStyle = '#9ED2F2'; c.fillRect(-20, -44, 80, 80); FX.icon(c, 'dog', 20, 4, .24, t, {sad:true, tongue:false}); c.restore(); }
    c.restore(); };
  if (dz < 0) { line(c, [[0, -260], [cx, cy]], 24, OL); line(c, [[0, -260], [cx, cy]], 14, '#ADB5BD'); cap(); }
  box(c, -50, -300, 100, 300, '#495057', 9, 10); poly(c, [[-140, 0], [140, 0], [100, -40], [-100, -40]], '#343A40', 8); dot(c, 0, -280, 36, '#F2C14E', 7);
  if (dz >= 0){ line(c, [[0, -260], [cx, cy]], 24, OL); line(c, [[0, -260], [cx, cy]], 14, '#ADB5BD'); cap(); }
  c.restore();
};
// cage of size w×h (bottom-centre at x,y)
P.cage = function(c, x, y, w, h, o = {}){
  c.save(); c.translate(x, y);
  box(c, -w/2, -h, w, h, null, 0); box(c, -w/2 - 10, -16, w + 20, 22, '#495057', 7, 6);
  if (o.inside) o.inside(c);
  for (let i = 0; i <= Math.round(w/34); i++){ const xx = -w/2 + i*w/Math.round(w/34); line(c, [[xx, -h], [xx, -10]], 9, OL); line(c, [[xx, -h], [xx, -10]], 4, '#ADB5BD'); }
  box(c, -w/2 - 10, -h - 16, w + 20, 22, '#495057', 7, 6); line(c, [[-30, -h - 16], [0, -h - 50], [30, -h - 16]], 7);
  c.restore();
};
// Vostok capsule (ball) under a parachute
P.vostok = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*1.4)*.06);
  if (o.chute !== false){ for (const sx of [-1, -.4, .4, 1]) line(c, [[0, -70], [sx*300, -560]], 4);
    c.beginPath(); c.moveTo(-320, -540); c.bezierCurveTo(-320, -860, 320, -860, 320, -540); for (let i = 0; i < 6; i++){ const x0 = 320 - i*107; c.quadraticCurveTo(x0 - 53, -510, x0 - 107, -540); } c.closePath();
    c.fillStyle = '#F8F9FA'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
    c.save(); c.clip(); for (let i = 0; i < 6; i += 2){ c.fillStyle = '#F06A2A'; c.beginPath(); c.moveTo(0, -760); c.lineTo(-320 + i*107, -540); c.lineTo(-320 + (i + 1)*107, -540); c.closePath(); c.fill(); } c.restore();
    c.beginPath(); c.moveTo(-320, -540); c.bezierCurveTo(-320, -860, 320, -860, 320, -540); c.lineWidth = 9; c.stroke(); }
  dot(c, 0, 0, 90, '#8A8F98', 9); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(24, 20, 84, 0, TAU); c.fill(); dot(c, 0, 0, 90, null, 9);
  dot(c, -24, -16, 26, '#1B2A4A', 6); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.beginPath(); c.arc(-24, -16, 18, -2.6, -1.8); c.stroke();
  text(c, 'CCCP', 26, 40, 28, {font:FONT_T, weight:400, color:'#D7261E'});
  c.restore();
};
// microphone stand cluster on a podium
P.podium = function(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  poly(c, [[-170, 0], [170, 0], [140, 380], [-140, 380]], '#7A4E2D', 9); box(c, -190, -20, 380, 40, '#8A5A33', 9, 8);
  dot(c, 0, 170, 50, '#F2C14E', 7); c.fillStyle = '#D7261E'; MAU.star(c, 0, 170, 30, 12); c.fill(); c.lineWidth = 4; c.stroke();
  for (const [mx, col, a] of [[-100, '#3A86FF', -.5], [-40, '#E03131', -.2], [30, '#2FB344', .15], [100, '#F2C14E', .45]]){ c.save(); c.translate(mx, -20); c.rotate(a); line(c, [[0, 0], [0, -150]], 8); box(c, -18, -200, 36, 60, '#2B2F38', 5, 14); box(c, -24, -150, 48, 26, col, 5, 4); c.restore(); }
  c.restore();
};
// press camera with flash; f 0..1 flash
P.camera = function(c, x, y, s, f, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  box(c, -70, -50, 140, 100, '#2B2F38', 7, 10); dot(c, 0, 0, 34, '#495057', 6); dot(c, 0, 0, 18, '#1B2A4A', 5); box(c, -40, -100, 80, 50, '#ADB5BD', 6, 8); box(c, -30, -150, 60, 50, '#F8F9FA', 6, 8);
  if (f > 0){ c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -125, 260*f, `rgba(255,255,240,${.9*f})`); c.restore(); burst(c, 0, -125, 70*f + 20, {color:'#FFFDE0', spikes:10, seed:2}); }
  c.restore();
};
// YouTube-style subscribe button (red pill + bell), k = pop-in, press = squish
P.subscribe = function(c, x, y, k, t, o = {}){
  if (k <= 0) return; const s = easeBack(clamp(k))*(1 - (o.press || 0)*.12);
  c.save(); c.translate(x, y); c.rotate(-.04); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-330 + 12, -90 + 16, 660, 180, 90); c.fill();
  box(c, -330, -90, 660, 180, o.done ? '#868E96' : '#E8302A', 11, 90);
  text(c, o.done ? 'SUBSCRIBED' : 'SUBSCRIBE', -20, 6, 92, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:10});
  c.save(); c.translate(270, -100); c.rotate(Math.sin(t*14)*.25); dot(c, 0, 0, 56, '#FFE14D', 8); c.beginPath(); c.moveTo(-26, 16); c.quadraticCurveTo(-26, -30, 0, -30); c.quadraticCurveTo(26, -30, 26, 16); c.lineTo(32, 22); c.lineTo(-32, 22); c.closePath(); fillOL(c, '#FFFFFF', 5); dot(c, 0, 28, 7, OL, 0); c.restore();
  c.restore();
};
// speech bubble with an icon (or text) inside
P.bubble = function(c, x, y, w, h, k, tail, draw){
  if (k <= 0) return; c.save(); c.translate(x, y); const s = easeBack(clamp(k)); c.scale(s, s);
  c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 60); c.moveTo(tail[0]*.3, h/2 - 4); c.lineTo(tail[0], tail[1]); c.lineTo(tail[0]*.3 + 70, h/2 - 4);
  c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#FFFFFF'; c.fillRect(tail[0]*.3 + 4, h/2 - 14, 62, 16);
  draw(c); c.restore();
};
P.white = function(c, a, col = '255,253,245'){ if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${Math.min(1, a)})`; c.fillRect(0, 0, W, H); c.restore(); };
P.dark = function(c, a){ if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(10,12,30,${Math.min(1, a)})`; c.fillRect(0, 0, W, H); c.restore(); };
// flying sheets of paper
P.debris = function(c, t, x0, y0, w, h, n, seed = 1, o = {}){
  const R = rng(seed);
  for (let i = 0; i < n; i++){ const sp = 300 + R()*600, px = x0 + ((R()*w - t*sp*(o.dir ?? -1)*-1) % w + w) % w, py = y0 + ((R()*h + Math.sin(t*3 + i)*60 + t*(o.fall ?? 60)) % h + h) % h, rot = t*(3 + R()*5) + i;
    c.save(); c.translate(px, py); c.rotate(rot); c.scale(1, .4 + .6*Math.abs(Math.sin(t*4 + i)));
    if (o.snow){ dot(c, 0, 0, 8 + (i % 3)*3, '#FFFFFF', 0); }
    else { box(c, -26, -34, 52, 68, '#FFFDF5', 5, 3); line(c, [[-16, -16], [16, -16]], 3, '#ADB5BD'); line(c, [[-16, 0], [12, 0]], 3, '#ADB5BD'); line(c, [[-16, 16], [16, 16]], 3, '#ADB5BD'); }
    c.restore(); }
};
// falling snow (no blur: crisp flakes in 2 sizes)
P.snow = function(c, t, x0, y0, w, h, n, seed = 4, sz = 1, wind = 40){
  const R = rng(seed); c.fillStyle = '#FFFFFF';
  for (let i = 0; i < n; i++){ const sp = 60 + R()*120, px = x0 + ((R()*w + t*wind + Math.sin(t*1.3 + i)*30) % w + w) % w, py = y0 + ((R()*h + t*sp) % h), r = (3 + R()*5)*sz;
    c.globalAlpha = .7 + R()*.3; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
};
// breath fog puffs in the cold
P.breath = function(c, x, y, t, s = 1, dir = 1){ for (let i = 0; i < 3; i++){ const ph = (t*.9 + i/3) % 1; c.globalAlpha = (1 - ph)*.7; dot(c, x + dir*ph*90*s, y - ph*40*s, (14 + ph*26)*s, '#FFFFFF', 0); } c.globalAlpha = 1; };
// a sausage
P.sausage = function(c, x, y, s, ang = 0){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); box(c, -70, -20, 140, 40, '#C8553D', 7, 20); line(c, [[-40, -6], [-20, -10]], 4, 'rgba(255,255,255,.5)'); line(c, [[-78, 0], [-90, -6]], 6); line(c, [[78, 0], [90, -6]], 6); c.restore(); };
// clipboard
P.clipboard = function(c, x, y, s, ang = 0){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); box(c, -60, -80, 120, 160, '#A0703F', 6, 8); box(c, -48, -64, 96, 136, '#FFFDF5', 4, 3); box(c, -26, -90, 52, 24, '#ADB5BD', 5, 5); for (let i = 0; i < 4; i++) line(c, [[-34, -36 + i*26], [30 - (i % 2)*14, -36 + i*26]], 4, '#868E96'); c.restore(); };
// hammer
P.hammer = function(c, x, y, s, ang = 0){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); line(c, [[0, 40], [0, -120]], 22, OL); line(c, [[0, 40], [0, -120]], 12, '#B5843C'); box(c, -50, -160, 100, 46, '#868E96', 7, 8); c.restore(); };
// red flag with a gold star, waving
P.flag = function(c, x, y, s, t, o = {}){ c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [0, -520]], 14, OL); line(c, [[0, 0], [0, -520]], 7, '#C9A227');
  const wv = (u, v) => [u*300, -500 + v*200 + Math.sin(t*4 - u*5 + (o.ph || 0))*22*u];
  c.beginPath(); for (let i = 0; i <= 10; i++){ const p = wv(i/10, 0); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let i = 10; i >= 0; i--){ const p = wv(i/10, 1); c.lineTo(p[0], p[1]); } c.closePath(); fillOL(c, '#D7261E', 7);
  const p = wv(.2, .25); c.fillStyle = '#FFD43B'; c.strokeStyle = OL; c.lineWidth = 4; MAU.star(c, p[0], p[1], 26, 11); c.fill(); c.stroke(); c.restore(); };
})();
