'use strict';
// =====================================================================
//  HUMMINGBIRD — cast and props for this story.
//    P.hb        the hummingbird (side view): hover with ghost wings and flutter arcs,
//                perched (folded wings), expressions, eyelashes (she), ruby throat,
//                x-ray mode (glowing heart, tiny engine), frost, fluffed-up torpor.
//    P.hbHang    the same bird hanging upside down from a perch (the torpor pose).
//    P.feeder    Mauricio's red saucer feeder (nectar bottle, flower ports, perch bar).
//    P.trumpet / P.redBush / P.beebalm   the red flowers she drinks from.
//    HB.mug / HB.steth / HB.nightcap / HB.beanie / HB.beak   Mauricio's props and hats.
//    props       burger, fridge, heart monitor, fuel gauge, Zzz, power button, medal,
//                frost crystals, snowflake, pollen puff, nectar splash.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const HB = window.HB = window.HB || {};
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };
const mixc = (a, b, k) => { const ch = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; const A = ch(a), B = ch(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
HB.mix = mixc;

// ================================================================= THE HUMMINGBIRD
// (x, y) = body centre, facing right. s = 1 -> ~420 px from tail tip to beak tip.
// o: expr happy|wow|sleep|cold|tired|determined|love|wink|dizzy|shock|calm, fly (wings beating), flap (speed),
//    wingA (fixed wing angle when not flying), look [x,y], rot, flip, heart (0..1 x-ray heart glow), bpm (visual pulse Hz),
//    engine (x-ray engine), xray (0..1 see-through body), frost 0..1, fluff 0..1, shiver 0..1, tongue 0..1, lashes (default true),
//    feet ('tuck' | 'grip' | 'dangle'), blush, squash
const COL = {back:'#1FA35C', backL:'#4CD68A', backD:'#137A43', cap:'#16884C', belly:'#F4F7EE', bellyD:'#D9E3D0', throat:'#FF3D7F', throatL:'#FF9CC0', wing:'#2C6E55', wingL:'#4C9479', tail:'#185C3C', beak:'#2A2522'};
function bodyPath(c, fl){ c.beginPath(); c.ellipse(-12, 12, 100 + fl*10, 64 + fl*12, -.22, 0, TAU); }
function headPath(c, fl){ c.beginPath(); c.arc(64, -44, 58 + fl*4, 0, TAU); }
function wingShape(c, len, wd){ c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wd*.9, -len*.25, wd*.7, -len*.8, wd*.1, -len); c.bezierCurveTo(-wd*.35, -len*.85, -wd*.6, -len*.35, 0, 0); c.closePath(); }
function drawWing(c, ang, len, wd, col, colL, alpha = 1, lw = 6){
  c.save(); c.rotate(ang); c.globalAlpha *= alpha; wingShape(c, len, wd); c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke();
  if (alpha > .6){ c.strokeStyle = colL; c.lineWidth = 4; for (let k = 1; k <= 3; k++){ c.beginPath(); c.moveTo(wd*.05, -len*.12*k); c.quadraticCurveTo(wd*.45, -len*(.18 + k*.2), wd*.18, -len*(.3 + k*.2)); c.stroke(); } }
  c.restore();
}
P.hb = function(c, x, y, s, t, o = {}){
  const ex = o.expr || 'happy', fl = o.fluff || 0, xr = o.xray || 0, fr = o.frost || 0;
  const sh = o.shiver ? [Math.sin(t*97)*7*o.shiver, Math.cos(t*83)*5*o.shiver] : [0, 0];
  const hov = o.fly ? Math.sin(t*9)*6 : 0;
  c.save(); c.translate(x + sh[0]*s, y + (sh[1] + hov)*s); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s);
  if (o.squash) c.scale(1 + o.squash*.12, 1 - o.squash*.12);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const ph = t*(o.flap || 38);                    // wing beat phase (fast: reads as a buzz at 30 fps)
  const wingNow = o.fly ? lerp(-1.35, .55, .5 + .5*Math.sin(ph)) : (o.wingA ?? null);
  // ---- far wing (behind the body)
  if (o.fly){
    c.save(); c.translate(-6, -34);
    drawWing(c, -1.45, 200, 50, '#BFE9D2', '#fff', .22, 0); drawWing(c, .62, 200, 50, '#BFE9D2', '#fff', .22, 0);
    drawWing(c, wingNow - .25, 190, 46, shade(COL.wing, .8), COL.wingL, .85);
    c.restore();
  }
  // ---- tail (forked, white tips)
  c.save(); c.translate(-100, 30); c.rotate((o.fly ? Math.sin(t*7)*.12 : 0) + (o.tailA || 0));
  for (const [dy, a] of [[-4, -.12], [6, .2]]){ c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, dy - 14); c.lineTo(-104, dy - 22); c.lineTo(-112, dy + 4); c.lineTo(0, dy + 16); c.closePath(); fillOL(c, COL.tail, 6);
    c.beginPath(); c.moveTo(-86, dy - 20); c.lineTo(-104, dy - 22); c.lineTo(-112, dy + 4); c.lineTo(-92, dy + 2); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
  c.restore();
  // ---- feet
  const feet = o.feet || (o.fly ? 'tuck' : 'grip');
  if (feet !== 'none'){ c.save(); c.strokeStyle = OL; c.lineWidth = 7;
    for (const fx of [-18, 8]){ if (feet === 'hang'){ line(c, [[fx - 10, 56], [fx - 66, 96]], 7); c.beginPath(); c.arc(fx - 72, 100, 9, -.6, Math.PI*1.1); c.lineWidth = 6; c.stroke(); }
      else if (feet === 'tuck'){ line(c, [[fx, 66], [fx - 12, 80]], 7); }
      else if (feet === 'dangle'){ line(c, [[fx, 66], [fx + 2, 96]], 7); line(c, [[fx + 2, 96], [fx + 14, 102]], 5); line(c, [[fx + 2, 96], [fx - 8, 104]], 5); }
      else { line(c, [[fx, 66], [fx + 2, 90]], 7); c.beginPath(); c.arc(fx + 2, 98, 9, -Math.PI*.9, Math.PI*.4); c.lineWidth = 6; c.stroke(); } }
    c.restore(); }
  // fluffed up (torpor): a scalloped ring of feathers peeking out behind the body
  if (fl > 0){ c.save(); for (let k = 0; k < 22; k++){ const a = k*TAU/22, ex2 = -12 + Math.cos(a)*(100 + 8*fl), ey2 = 12 + Math.sin(a)*(66 + 8*fl);
    c.beginPath(); c.arc(ex2, ey2, 6 + 12*fl, 0, TAU); c.fillStyle = Math.sin(a) > .15 ? COL.belly : COL.back; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); } c.restore(); }
  // ---- body + head as one outlined shape (stroke both, then fill both)
  c.lineWidth = 14; c.strokeStyle = OL; bodyPath(c, fl); c.stroke(); headPath(c, fl); c.stroke();
  const bodyFill = xr > 0 ? `rgba(150,215,255,${lerp(1, .38, xr)})` : null;
  c.save();
  bodyPath(c, fl); c.fillStyle = grad(c, 0, -90, 0, 80, [[0, COL.backD], [.35, COL.back], [.62, COL.backL], [.63, COL.belly], [1, COL.bellyD]]); c.fill();
  headPath(c, fl); c.fillStyle = grad(c, 0, -110, 0, 0, [[0, COL.cap], [.7, COL.back], [1, COL.backL]]); c.fill();
  // belly patch + ruby throat + iridescent glint
  c.save(); bodyPath(c, fl); c.clip(); c.fillStyle = COL.belly; c.beginPath(); c.ellipse(10, 56, 110, 46, -.12, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-40, -28, 60, 16, -.3, 0, TAU); c.fill(); c.restore();
  c.beginPath(); c.ellipse(64, 14, 38, 22, .15, 0, TAU); c.fillStyle = COL.throat; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(23,18,15,.6)'; c.stroke();
  c.save(); c.beginPath(); c.ellipse(64, 14, 38, 22, .15, 0, TAU); c.clip(); const gl = ((t*.6) % 1.6) - .3; c.fillStyle = COL.throatL; c.beginPath(); c.ellipse(34 + gl*80, 8, 14, 30, .5, 0, TAU); c.fill(); c.restore();
  // feather texture on the back
  c.save(); bodyPath(c, fl); c.clip(); c.strokeStyle = 'rgba(10,80,40,.35)'; c.lineWidth = 4; for (let k = 0; k < 4; k++){ c.beginPath(); c.arc(-60 + k*30, -30 + (k % 2)*12, 18, .4, 2.4); c.stroke(); } c.restore();
  // x-ray: see-through body
  if (xr > 0){ c.save(); bodyPath(c, fl); c.clip(); c.fillStyle = bodyFill; c.fillRect(-200, -200, 400, 400); c.restore(); c.save(); headPath(c, fl); c.clip(); c.fillStyle = `rgba(150,215,255,${xr*.55})`; c.fillRect(-20, -120, 200, 160); c.restore();
    c.save(); bodyPath(c, fl); c.clip(); c.strokeStyle = `rgba(255,255,255,${xr*.6})`; c.lineWidth = 3; for (let gx = -120; gx < 120; gx += 26){ c.beginPath(); c.moveTo(gx, -90); c.lineTo(gx, 90); c.stroke(); } c.restore(); }
  c.restore();
  // the tiny engine (x-ray)
  if (o.engine){ const e = o.engine, sp = t*(e.speed || 26);
    c.save(); c.translate(-30, 30); c.globalAlpha = clamp(e.k ?? 1);
    for (let k = 0; k < 2; k++){ const py = Math.sin(sp + k*Math.PI)*12; line(c, [[-34 + k*44, -30 + py], [-34 + k*44, 0]], 8, OL); box(c, -50 + k*44, -58 + py, 32, 34, '#E9ECEF', 5, 6); }
    box(c, -66, -16, 104, 56, '#868E96', 6, 10); line(c, [[-56, 4], [28, 4]], 4, 'rgba(255,255,255,.4)'); line(c, [[-56, 20], [28, 20]], 4, 'rgba(255,255,255,.4)');
    c.save(); c.translate(62, 8); c.rotate(sp*.5); c.beginPath(); for (let k = 0; k < 16; k++){ const r = k % 2 ? 22 : 30, a = k*TAU/16; k ? c.lineTo(Math.cos(a)*r, Math.sin(a)*r) : c.moveTo(Math.cos(a)*r, Math.sin(a)*r); } c.closePath(); fillOL(c, '#FFC93C', 5); dot(c, 0, 0, 8, OL, 0); c.restore();
    c.restore();
    // exhaust puffs out of the tail
    for (let k = 0; k < 4; k++){ const u = (t*2.2 + k/4) % 1; c.globalAlpha = (1 - u)*.8*(e.k ?? 1); dot(c, -120 - u*180, 34 + Math.sin(u*6 + k)*14, 10 + u*26, '#E9ECEF', 4); } c.globalAlpha = 1;
  }
  // x-ray heart
  if (o.heart && !o.engine){ const hz = o.bpm || 2, pk = Math.pow(Math.max(0, Math.sin(t*hz*TAU)), 3), hs = .9 + pk*.45;
    glow(c, 18, 14, 90*hs, `rgba(255,60,90,${.55*o.heart})`);
    c.save(); c.translate(18, 14); c.scale(hs, hs); c.globalAlpha = o.heart; c.fillStyle = '#FF2D55'; c.strokeStyle = OL; c.lineWidth = 6; MAU.heart(c, 0, 0, 30); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-12, -10, 7, 4, -.6, 0, TAU); c.fill(); c.restore(); }
  // ---- near wing
  if (o.fly){
    c.save(); c.translate(4, -30);
    drawWing(c, -1.4, 210, 54, '#D3F5E2', '#fff', .3, 0); drawWing(c, .6, 210, 54, '#D3F5E2', '#fff', .3, 0);
    drawWing(c, wingNow, 205, 52, COL.wing, COL.wingL, 1);
    // flutter arcs
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; for (const r of [150, 190]){ c.beginPath(); c.arc(0, 0, r, -2.75, -1.95); c.stroke(); c.beginPath(); c.arc(0, 0, r, -.75, .05); c.stroke(); }
    c.restore();
  } else {
    // folded wing along the back
    const wa = o.wingA ?? 0;
    c.save(); c.translate(20, -24); c.rotate(wa);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-30, -26, -120, -30, -190, 6); c.bezierCurveTo(-130, 20, -50, 34, 0, 0); c.closePath(); fillOL(c, COL.wing, 6);
    c.strokeStyle = COL.wingL; c.lineWidth = 4; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(-40 - k*36, -4); c.lineTo(-70 - k*38, 12); c.stroke(); }
    c.restore();
  }
  // ---- beak (+ tongue)
  const bk = o.beak ?? 1;
  c.beginPath(); c.moveTo(112, -54); c.quadraticCurveTo(200, -50, 112 + 168*bk, -38); c.lineTo(112 + 168*bk, -34); c.quadraticCurveTo(200, -34, 114, -30); c.closePath(); fillOL(c, COL.beak, 6);
  if (o.tongue){ line(c, [[112 + 168*bk, -36], [112 + 168*bk + 70*o.tongue, -40 + Math.sin(t*20)*4]], 9, OL); line(c, [[112 + 168*bk, -36], [112 + 168*bk + 70*o.tongue, -40 + Math.sin(t*20)*4]], 4, '#FF8FB5'); }
  // ---- face
  const ER = ex === 'wow' || ex === 'shock' ? 30 : 25, exx = 80, eyy = -54, lk = o.look || [0, 0];
  const closed = ex === 'sleep' || ex === 'cold' || o.blinkNow;
  if (o.blush !== false && ex !== 'cold'){ c.globalAlpha = .55; dot(c, 92, -22, 11, '#FF8FA3', 0); c.globalAlpha = 1; }
  if (closed){
    c.beginPath(); c.arc(exx, eyy - 10, ER*.85, .3, Math.PI - .3); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  } else if (ex === 'wink'){
    c.beginPath(); c.moveTo(exx - 20, eyy + 4); c.quadraticCurveTo(exx, eyy - 18, exx + 20, eyy + 4); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  } else {
    dot(c, exx, eyy, ER, '#FFFFFF', 6);
    const pr = ex === 'shock' ? 7 : ex === 'wow' ? 11 : 14, px = exx + 6 + lk[0]*8, py = eyy + 2 + lk[1]*8;
    if (ex === 'love'){ c.save(); c.fillStyle = '#FF2D55'; c.strokeStyle = OL; c.lineWidth = 3; MAU.heart(c, px, py, 13); c.fill(); c.stroke(); c.restore(); }
    else if (ex === 'dizzy'){ c.beginPath(); for (let a = 0; a < 12; a += .3){ const r = a*1.5; c.lineTo(exx + Math.cos(a + t*8)*r, eyy + Math.sin(a + t*8)*r); } c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
    else { dot(c, px, py, pr, OL, 0); dot(c, px + pr*.35, py - pr*.4, pr*.38, '#FFFFFF', 0); }
    if (ex === 'tired'){ c.save(); c.beginPath(); c.arc(exx, eyy, ER - 1, 0, TAU); c.clip(); c.fillStyle = COL.back; c.fillRect(exx - ER, eyy - ER, ER*2, ER*1.05); c.restore(); line(c, [[exx - ER, eyy + 1], [exx + ER, eyy + 1]], 6); }
    if (ex === 'happy' || ex === 'calm'){ c.beginPath(); c.arc(exx, eyy + ER*1.25, ER*1.05, -2.2, -.95); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  }
  // lashes (she)
  if (o.lashes !== false && ex !== 'wink'){ const r0 = (closed ? ER*.85 : ER) + 1, cy0 = closed ? eyy - 10 : eyy;
    for (const [a, l] of closed ? [[.55, 13], [.95, 15], [1.35, 12]] : [[-1.15, 16], [-.75, 18], [-.35, 14]]){ const ax = Math.cos(a)*r0, ay = Math.sin(a)*r0; line(c, [[exx + ax, cy0 + ay], [exx + ax*(1 + l/r0), cy0 + ay*(1 + l/r0)]], 5); } }
  // brows for attitude
  if (ex === 'determined'){ line(c, [[exx - 22, eyy - 40], [exx + 20, eyy - 26]], 8); }
  if (ex === 'cold' || ex === 'tired'){ line(c, [[exx - 20, eyy - 30], [exx + 18, eyy - 40]], 6); }
  if (ex === 'wow' || ex === 'shock'){ line(c, [[exx - 18, eyy - 44], [exx + 16, eyy - 50]], 6); }
  // ---- frost: icy tint, rim of snow, icicle on the beak
  if (fr > 0){
    c.save(); c.globalAlpha = fr;
    c.save(); bodyPath(c, fl); headPath(c, fl); c.clip(); c.fillStyle = 'rgba(170,215,255,.45)'; c.fillRect(-220, -200, 440, 400); c.restore();
    c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-100, -30); c.quadraticCurveTo(-60, -66, 0, -56); c.quadraticCurveTo(20, -100, 64, -104); c.quadraticCurveTo(100, -104, 118, -80); c.lineTo(110, -70); c.quadraticCurveTo(64, -92, 30, -50); c.quadraticCurveTo(-40, -48, -96, -20); c.closePath(); c.fill(); c.stroke();
    const R = rng(11); for (let k = 0; k < 16; k++){ const a = R()*TAU, rr2 = R()*80; dot(c, -10 + Math.cos(a)*rr2*1.2, 10 + Math.sin(a)*rr2*.7, 3 + R()*4, '#FFFFFF', 0); }
    c.beginPath(); c.moveTo(150 + 120*bk*.5, -34); c.lineTo(162 + 120*bk*.5, -34); c.lineTo(156 + 120*bk*.5, -34 + 34*fr); c.closePath(); c.fillStyle = '#DFF3FF'; c.fill(); c.lineWidth = 3; c.stroke();
    c.restore();
  }
  c.restore();
};
// hanging upside down from a perch: (x, y) = where the feet grip. swing = small pendulum angle.
// The bird hangs head-down by its feet (back to the right, belly to the left; o.flip mirrors it).
// The bird hangs head-down by its feet (back to the right, belly to the left; o.flip mirrors it).
HB.HANGA = Math.PI/2 - .42;
P.hbHang = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.rotate(HB.HANGA + (o.swing || 0)); if (o.flip) c.scale(1, -1);
  P.hb(c, 79*s, -102*s, s, t, Object.assign({feet:'hang', fluff:.35, tailA:-.55}, o));
  c.restore();
};
// world position of a point of the hanging bird (bird-local coords at s = 1), and the frame angle
HB.hangPt = (x, y, s, swing, lx, ly) => { const a = HB.HANGA + (swing || 0), fx = (79 + lx)*s, fy = (-102 + ly)*s; return [x + Math.cos(a)*fx - Math.sin(a)*fy, y + Math.sin(a)*fx + Math.cos(a)*fy]; };
HB.HEAD = [64, -44]; HB.BEAK = [280, -36];

// ================================================================= THE FEEDER
// (x, y) = centre of the red saucer. The perch bar sits at y + 46 (local). o: level (nectar 0..1), wire (length up), sway, bright
P.feeder = function(c, x, y, s, t, o = {}){
  const sway = o.sway ?? Math.sin(t*1.1)*.025, wire = o.wire ?? 520;
  c.save(); c.translate(x, y - (340 + wire)*s); c.rotate(sway); c.translate(0, (340 + wire)*s); c.scale(s, s);
  line(c, [[0, -340], [0, -340 - wire]], 5, '#3B3B3B');
  c.beginPath(); c.arc(0, -340 - 14, 14, Math.PI*.2, Math.PI*1.8); c.lineWidth = 5; c.strokeStyle = '#3B3B3B'; c.stroke();
  // bottle
  const lv = o.level ?? .7;
  c.save(); c.beginPath(); c.roundRect(-72, -310, 144, 290, 30); c.clip();
  c.fillStyle = 'rgba(225,244,255,.75)'; c.fillRect(-80, -320, 160, 320);
  c.fillStyle = '#E8203A'; c.fillRect(-80, -20 - 270*lv, 160, 300);
  c.fillStyle = '#FF6B7D'; c.fillRect(-80, -20 - 270*lv, 160, 10);
  const R = rng(4); c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 6; k++){ const u = (t*.25 + R()) % 1; dot(c, -40 + R()*80, -30 - u*260*lv, 4 + R()*5, 'rgba(255,255,255,.6)', 0); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-52, -290, 16, 250);
  c.restore();
  c.beginPath(); c.roundRect(-72, -310, 144, 290, 30); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  // cap
  c.beginPath(); c.moveTo(-60, -306); c.quadraticCurveTo(0, -370, 60, -306); c.closePath(); fillOL(c, '#C92A2A', 6);
  // saucer: under-rim, top, ports
  c.beginPath(); c.ellipse(0, 18, 196, 58, 0, 0, TAU); fillOL(c, '#B0122A', 7);
  c.beginPath(); c.ellipse(0, 0, 196, 54, 0, 0, TAU); fillOL(c, '#E8203A', 7);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-70, -16, 70, 12, -.05, 0, TAU); c.fill();
  for (const px of [-128, -44, 44, 128]){ const py = -4 + Math.abs(px)*.06; c.save(); c.translate(px, py); c.scale(1, .55);
    for (let k = 0; k < 5; k++){ c.save(); c.rotate(k*TAU/5); c.beginPath(); c.ellipse(0, -15, 10, 15, 0, 0, TAU); fillOL(c, '#FFD43B', 4); c.restore(); }
    dot(c, 0, 0, 8, '#E67700', 4); c.restore(); }
  // perch bar (front)
  line(c, [[-186, 30], [-176, 48]], 7, '#3B3B3B'); line(c, [[186, 30], [176, 48]], 7, '#3B3B3B');
  line(c, [[-180, 48], [180, 48]], 14, OL); line(c, [[-180, 48], [180, 48]], 6, '#6C757D');
  c.restore();
};
HB.perchY = 48;
// shepherd's-hook pole the feeder hangs from: (x, y) = foot of the pole; the hook tip is at (x + 150*s, y - 1180*s)
P.pole = function(c, x, y, s){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 20); c.lineTo(0, -1120); c.bezierCurveTo(0, -1250, 150, -1250, 150, -1180); c.lineWidth = 26; c.strokeStyle = OL; c.stroke(); c.lineWidth = 13; c.strokeStyle = '#2E3440'; c.stroke();
  c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-3, -1110); c.stroke();
  c.restore();
};
HB.hookTip = (x, y, s) => [x + 150*s, y - 1180*s];

// ================================================================= RED FLOWERS
// a trumpet flower. (x, y) = where the tube meets the stem; it points along `rot` (0 = to the right).
// o: closed 0..1 (folds into a bud), nod (extra wobble), col
P.trumpet = function(c, x, y, s, rot, t, o = {}){
  const cl = o.closed || 0, col = o.col || '#E8203A', colD = shade(col, .72), colL = shade(col, 1.25);
  c.save(); c.translate(x, y); c.rotate(rot + (o.nod || 0) + Math.sin(t*1.6 + x*.01)*.04); c.scale(s, s);
  // calyx
  c.beginPath(); c.moveTo(-6, -16); c.lineTo(26, -20); c.lineTo(30, 20); c.lineTo(-6, 16); c.closePath(); fillOL(c, '#4C9F38', 5);
  // tube
  const flare = lerp(1, .32, cl), L2 = lerp(170, 150, cl);
  c.beginPath(); c.moveTo(20, -16); c.quadraticCurveTo(L2*.6, -20, L2, -26*flare - 12); c.lineTo(L2, 26*flare + 12); c.quadraticCurveTo(L2*.6, 20, 20, 16); c.closePath();
  c.fillStyle = grad(c, 0, -30, 0, 30, [[0, colL], [.5, col], [1, colD]]); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  // bell: five lobes
  if (flare > .4){ c.save(); c.translate(L2, 0); c.scale(1, flare);
    for (let k = 0; k < 5; k++){ const a = -1.25 + k*.62; c.save(); c.rotate(a*.85); c.beginPath(); c.ellipse(34, 0, 40, 26, 0, 0, TAU); fillOL(c, k % 2 ? col : colL, 6); c.restore(); }
    c.beginPath(); c.ellipse(16, 0, 24, 34, 0, 0, TAU); c.fillStyle = '#7A0A1E'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    // stamens
    for (let k = -1; k <= 1; k++){ line(c, [[10, k*8], [70, k*20]], 4, '#FFE8A3'); dot(c, 72, k*21, 7, '#FFD43B', 3); }
    c.restore(); }
  c.restore();
};
// world position of the flower mouth (where a beak goes)
HB.mouth = (x, y, s, rot) => [x + Math.cos(rot)*190*s, y + Math.sin(rot)*190*s];
// a leafy bush carrying several trumpets. (x, y) = bottom centre
P.redBush = function(c, x, y, s, t, o = {}){
  const R = rng(o.seed || 3), cl = o.closed || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let k = 0; k < 9; k++){ const lx = (R() - .5)*360, ly = -60 - R()*300, sw = Math.sin(t*1.3 + k)*6;
    c.save(); c.translate(lx + sw, ly); c.rotate((R() - .5)*1.6); c.beginPath(); c.ellipse(0, 0, 90, 40, 0, 0, TAU); fillOL(c, k % 3 ? '#3E8E41' : '#4FAF50', 6);
    line(c, [[-70, 0], [70, 0]], 4, 'rgba(20,70,20,.5)'); c.restore(); }
  const fl = o.flowers || [[-120, -260, -2.4], [60, -330, -1.0], [150, -200, -.3], [-30, -150, -2.9], [120, -380, -.7]];
  for (const [fx, fy, fr] of fl) P.trumpet(c, fx, fy, .7, fr, t + fx*.01, {closed:cl});
  c.restore();
};
// bee balm: a spiky red crown on a stem
P.beebalm = function(c, x, y, s, t, o = {}){
  const sw = Math.sin(t*1.4 + x*.02)*8; c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sw*.3, -120, sw, -240); c.lineWidth = 14; c.strokeStyle = OL; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#4C9F38'; c.stroke();
  for (const sx of [-1, 1]){ c.save(); c.translate(sw*.4, -110); c.rotate(sx*.9); c.beginPath(); c.ellipse(sx*40, 0, 40, 16, 0, 0, TAU); fillOL(c, '#51A34F', 5); c.restore(); }
  c.save(); c.translate(sw, -250); const cl = o.closed || 0;
  for (let k = 0; k < 12; k++){ const a = -Math.PI + k*Math.PI/11; c.save(); c.rotate(a + Math.PI/2); c.beginPath(); c.ellipse(0, -48*lerp(1, .5, cl), 9, 34*lerp(1, .5, cl), 0, 0, TAU); fillOL(c, o.col || '#E8203A', 4); c.restore(); }
  dot(c, 0, 0, 30, shade(o.col || '#E8203A', .7), 5); c.restore();
  c.restore();
};
// small round garden flower (pink / purple / yellow) on a stem
P.daisy = function(c, x, y, s, t, col, cl = 0){
  const sw = Math.sin(t*1.5 + x*.03)*6; c.save(); c.translate(x, y); c.scale(s, s);
  line(c, [[0, 0], [sw, -150]], 12, OL); line(c, [[0, 0], [sw, -150]], 6, '#4C9F38');
  c.translate(sw, -150); const r = lerp(1, .45, cl);
  for (let k = 0; k < 8; k++){ c.save(); c.rotate(k*TAU/8); c.beginPath(); c.ellipse(0, -26*r, 13*r, 24*r, 0, 0, TAU); fillOL(c, col, 4); c.restore(); }
  dot(c, 0, 0, 14, '#FFD43B', 4); c.restore();
};

// ================================================================= MAURICIO'S PROPS (hats are drawn in head space: radius 100)
HB.nightcap = (cc, t) => {
  const sw = Math.sin(t*2)*6;
  cc.beginPath(); cc.moveTo(-98, -40); cc.bezierCurveTo(-96, -150, 40, -190, 150 + sw, -120); cc.bezierCurveTo(90, -140, 70, -96, 98, -40); cc.closePath(); fillOL(cc, '#3B5BDB', 6);
  cc.fillStyle = '#FFE14D'; for (const [sx, sy] of [[-40, -110], [30, -130], [80, -110], [-60, -70], [10, -80]]){ cc.save(); cc.strokeStyle = OL; cc.lineWidth = 3; MAU.star(cc, sx, sy, 12, 5, 5); cc.fill(); cc.stroke(); cc.restore(); }
  cc.beginPath(); cc.roundRect(-106, -64, 212, 32, 14); fillOL(cc, '#F8F9FA', 6);
  dot(cc, 156 + sw, -108, 22, '#FFFFFF', 5);
};
HB.beanie = (cc, t) => {
  cc.beginPath(); cc.moveTo(-96, -40); cc.bezierCurveTo(-104, -170, 104, -170, 96, -40); cc.closePath(); fillOL(cc, '#E03131', 6);
  cc.strokeStyle = '#B02525'; cc.lineWidth = 5; for (let i = -3; i <= 3; i++){ cc.beginPath(); cc.moveTo(i*24, -54); cc.lineTo(i*20, -128 + Math.abs(i)*8); cc.stroke(); }
  cc.beginPath(); cc.roundRect(-104, -62, 208, 34, 14); fillOL(cc, '#F8F9FA', 6);
  const R = rng(3); for (let i = 0; i < 9; i++) dot(cc, (R() - .5)*26, -160 + (R() - .5)*26, 14, '#FFFFFF', 0); cc.beginPath(); cc.arc(0, -160, 26, 0, TAU); cc.lineWidth = 5; cc.strokeStyle = OL; cc.stroke();
};
// the hummingbird costume: green cap with a long beak strapped over his nose
HB.beak = (cc, t) => {
  cc.beginPath(); cc.moveTo(-100, -36); cc.bezierCurveTo(-104, -150, 100, -150, 100, -36); cc.closePath(); fillOL(cc, '#1FA35C', 6);
  cc.beginPath(); cc.roundRect(-104, -56, 208, 26, 12); fillOL(cc, '#137A43', 5);
  line(cc, [[-98, 10], [-40, 6]], 6, OL);
  cc.beginPath(); cc.moveTo(20, -6); cc.quadraticCurveTo(140, -2, 250, 18); cc.lineTo(250, 24); cc.quadraticCurveTo(140, 22, 22, 24); cc.closePath(); fillOL(cc, '#2A2522', 6);
  cc.beginPath(); cc.ellipse(30, 10, 26, 22, 0, 0, TAU); fillOL(cc, '#FF3D7F', 5);
};
// stethoscope earpieces + tube down the neck (head space)
HB.steth = (cc, t) => {
  for (const sx of [-1, 1]){ cc.beginPath(); cc.moveTo(sx*96, -6); cc.quadraticCurveTo(sx*70, 90, sx*20, 150); cc.lineWidth = 12; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 6; cc.strokeStyle = '#5C677D'; cc.stroke(); dot(cc, sx*98, -8, 10, '#ADB5BD', 4); }
};
// coffee mug in the right hand (mauFull hold)
HB.mugF = (o = {}) => (c, {AR}) => { c.save(); c.translate(AR.hx + 6, AR.hy - 24); P.mug(c, 0, 0, .55, o.t || 0, o); c.restore(); };
// coffee mug for the bust framing (mauBust prop; local bust space)
HB.mugB = (o = {}) => c => { P.mug(c, 150, 236, 1.45, o.t || 0, o); };
HB.MUGARM = {w:[118, 330], r:.15, g:'fist', f:true};
P.mug = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.tilt || 0);
  c.beginPath(); c.arc(62, 4, 30, -Math.PI/2, Math.PI/2); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#F2C14E'; c.stroke();
  c.beginPath(); c.roundRect(-58, -60, 120, 130, 18); fillOL(c, '#F2C14E', 7);
  c.fillStyle = '#E0A800'; c.fillRect(-50, 30, 104, 12);
  text(c, '?', 2, 8, 64, {font:FONT_T, weight:400, color:OL});
  if (!o.noSteam){ for (let k = 0; k < 3; k++){ const u = (t*.6 + k/3) % 1; c.globalAlpha = (1 - u)*.8; c.beginPath(); c.moveTo(-24 + k*24, -70 - u*90); c.quadraticCurveTo(-10 + k*24 + Math.sin(u*6 + k)*14, -100 - u*90, -24 + k*24, -130 - u*90); c.lineWidth = 7; c.strokeStyle = '#FFFFFF'; c.stroke(); } c.globalAlpha = 1; }
  c.restore();
};

// ================================================================= OTHER PROPS
P.burger = function(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.roundRect(-84, 18, 168, 30, 14); fillOL(c, '#E8A85C', 6);
  c.beginPath(); c.roundRect(-92, -4, 184, 28, 14); fillOL(c, '#7A3E1D', 6);
  poly(c, [[-90, -6], [90, -6], [50, 26], [20, -6], [-20, 22], [-60, -6]], '#FFD43B', 5);
  c.beginPath(); c.moveTo(-96, -10); for (let k = 0; k <= 8; k++) c.quadraticCurveTo(-96 + k*24 - 12, k % 2 ? -26 : 4, -96 + k*24, -10); c.lineTo(96, -2); c.lineTo(-96, -2); c.closePath(); fillOL(c, '#69DB7C', 5);
  c.beginPath(); c.moveTo(-88, -14); c.bezierCurveTo(-88, -96, 88, -96, 88, -14); c.closePath(); fillOL(c, '#F0A04B', 6);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-30, -60, 30, 10, -.3, 0, TAU); c.fill();
  c.fillStyle = '#FFF4D6'; for (const [sx, sy] of [[-40, -44], [0, -62], [36, -40], [10, -32], [-60, -26], [56, -24]]){ c.beginPath(); c.ellipse(sx, sy, 7, 4, .4, 0, TAU); c.fill(); }
  c.restore();
};
// fridge. (x, y) = bottom centre. k = door open 0..1, inside(c) draws in fridge space (interior x -150..150, y -640..-40)
P.fridge = function(c, x, y, s, k, t, inside){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, 220, 22, 0, 0, TAU); c.fill();
  box(c, -190, -700, 380, 700, '#F1F3F5', 9, 28);
  // interior
  c.save(); c.beginPath(); c.roundRect(-160, -670, 320, 640, 16); c.clip();
  c.fillStyle = '#D0EBFF'; c.fillRect(-170, -680, 340, 660); glow(c, 0, -620, 340, 'rgba(255,255,240,.9)');
  for (const sy of [-470, -280]){ c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-160, sy, 320, 12); line(c, [[-160, sy], [160, sy]], 4, 'rgba(23,18,15,.5)'); }
  if (inside) inside(c);
  // frosty breath out of the door
  for (let i = 0; i < 6; i++){ const u = (t*.5 + i/6) % 1; c.globalAlpha = (1 - u)*.6*k; dot(c, -120 + i*50 + Math.sin(u*5 + i)*20, -100 - u*500, 30 + u*40, '#FFFFFF', 0); } c.globalAlpha = 1;
  c.restore();
  c.beginPath(); c.roundRect(-160, -670, 320, 640, 16); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  // door (hinged on the left, swings toward us)
  const dk = ease(clamp(k)), dw = lerp(380, 70, dk), dx = -190 - lerp(0, 60, dk);
  c.beginPath(); c.moveTo(-190, -700); c.lineTo(-190 + dw*(1 - dk) - dk*50, -700 - dk*40); c.lineTo(-190 + dw*(1 - dk) - dk*50, 0 + dk*40); c.lineTo(-190, 0); c.closePath();
  if (dk < .98){ fillOL(c, '#F8F9FA', 9); if (dk < .5){ box(c, -190 + dw - 60 - dk*80, -560, 18, 200, '#ADB5BD', 5, 8); line(c, [[-190, -470], [-190 + dw*(1 - dk), -470]], 6); } }
  if (dk > .3){ c.globalAlpha = clamp((dk - .3)*3); box(c, dx - 10, -700, 80, 740, '#E9ECEF', 8, 14); c.globalAlpha = 1; }
  c.restore();
};
// heart-rate monitor. (x, y) = centre. o.bpm (number shown), o.rate (spikes per second on the trace), o.alarm (red blink), o.k (pop-in)
P.monitor = function(c, x, y, s, t, o = {}){
  const k = o.k ?? 1; if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s*easeBack(clamp(k)), s*easeBack(clamp(k))); c.rotate(o.rot ?? -.02);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-290, -200, 600, 420, 34); c.fill();
  box(c, -300, -215, 600, 420, '#E9ECEF', 10, 34);
  box(c, -270, -185, 540, 300, '#0D2B1E', 8, 18);
  c.save(); c.beginPath(); c.roundRect(-270, -185, 540, 300, 18); c.clip();
  c.strokeStyle = 'rgba(105,255,140,.12)'; c.lineWidth = 2; for (let gx = -270; gx < 270; gx += 30){ c.beginPath(); c.moveTo(gx, -185); c.lineTo(gx, 115); c.stroke(); } for (let gy = -185; gy < 115; gy += 30){ c.beginPath(); c.moveTo(-270, gy); c.lineTo(270, gy); c.stroke(); }
  // trace: spikes every 1/rate s, scrolling left; the head of the trace sweeps across
  const rate = o.rate || 2, span = 2.2, base = 40, col = o.alarm && Math.sin(t*18) > 0 ? '#FF6B6B' : '#69FF8C';
  c.beginPath(); for (let i = 0; i <= 270; i++){ const xx = -270 + i*2, tt = t - (540 - i*2)/540*span, ph = ((tt*rate) % 1 + 1) % 1;
    let v = 0; if (ph < .06) v = Math.sin(ph/.06*Math.PI)*-130; else if (ph < .1) v = Math.sin((ph - .06)/.04*Math.PI)*40; else if (ph > .3 && ph < .4) v = Math.sin((ph - .3)/.1*Math.PI)*-18;
    i ? c.lineTo(xx, base + v) : c.moveTo(xx, base + v); }
  c.lineWidth = 7; c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 0; c.stroke();
  dot(c, 270 - 4, base, 9, '#FFFFFF', 0);
  c.restore();
  // readout
  const n = Math.round(o.bpm ?? 0), str = n >= 1000 ? Math.floor(n/1000) + ',' + String(n % 1000).padStart(3, '0') : String(n);
  text(c, str, -40, -112, 92, {font:FONT_T, weight:400, color:col, align:'center'});
  text(c, 'BPM', 150, -104, 50, {font:FONT_T, weight:400, color:col});
  const hb = Math.pow(Math.max(0, Math.sin(t*Math.min(rate, 9)*Math.PI)), 4); c.save(); c.translate(220, -112); c.scale(1 + hb*.35, 1 + hb*.35); c.fillStyle = '#FF2D55'; c.strokeStyle = OL; c.lineWidth = 4; MAU.heart(c, 0, 0, 22); c.fill(); c.stroke(); c.restore();
  // knobs
  for (const kx of [-200, -120]){ dot(c, kx, 160, 20, '#ADB5BD', 6); line(c, [[kx, 160], [kx + 10, 146]], 5); }
  box(c, 120, 146, 140, 28, o.alarm ? '#FF6B6B' : '#69DB7C', 5, 8);
  c.restore();
};
// fuel gauge card (E .. F). v 0..1
P.fuel = function(c, x, y, s, v, t, o = {}){
  const k = o.k ?? 1; if (k <= 0) return;
  c.save(); c.translate(x, y); const sc = s*easeBack(clamp(k)); c.scale(sc, sc); c.rotate(o.rot ?? .03);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-220, -170, 450, 290, 30); c.fill();
  box(c, -230, -180, 460, 290, '#FFF4D6', 10, 30);
  const segs = ['#E03131', '#FF922B', '#FFD43B', '#94D82D', '#2FB344'];
  segs.forEach((col, i) => { const a0 = Math.PI + i*Math.PI/5, a1 = a0 + Math.PI/5; c.beginPath(); c.arc(0, 60, 170, a0, a1); c.arc(0, 60, 105, a1, a0, true); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); });
  text(c, 'E', -190, 86, 56, {font:FONT_T, weight:400, color:OL}); text(c, 'F', 190, 86, 56, {font:FONT_T, weight:400, color:OL});
  const a = Math.PI + clamp(v)*Math.PI + Math.sin(t*40)*(o.jitter || 0);
  line(c, [[0, 60], [Math.cos(a)*150, 60 + Math.sin(a)*150]], 16); line(c, [[0, 60], [Math.cos(a)*146, 60 + Math.sin(a)*146]], 8, '#C92A2A'); dot(c, 0, 60, 22, OL, 0);
  text(c, o.label || 'ENERGY', 0, -128, 54, {font:FONT_T, weight:400, color:OL});
  if (v < .2 && Math.sin(t*14) > -.2) text(c, 'LOW!', 0, 6, 64, {font:FONT_T, weight:400, color:'#E03131', stroke:OL, strokeW:10});
  c.restore();
};
// "Z z z" floating up
P.zzz = function(c, x, y, t, s = 1, col = '#FFFFFF'){
  for (let i = 0; i < 3; i++){ const u = (t*.55 + i/3) % 1; c.save(); c.globalAlpha = Math.sin(u*Math.PI); text(c, 'Z', x + u*70*s + Math.sin(u*6)*14*s, y - u*170*s, (36 + u*44)*s, {font:FONT_T, weight:400, color:col, stroke:OL, strokeW:9*s, rot:-.2}); c.restore(); }
};
// big power button (k = pop-in, pressed = 0..1)
P.power = function(c, x, y, s, k, pressed = 0){
  if (k <= 0) return; c.save(); c.translate(x, y); const sc = s*easeBack(clamp(k))*(1 - pressed*.12); c.scale(sc, sc);
  dot(c, 0, 14, 120, '#8F1D1D', 10); dot(c, 0, pressed*12, 120, pressed > .5 ? '#868E96' : '#E03131', 10);
  c.beginPath(); c.arc(0, pressed*12 + 6, 62, -Math.PI*.32, Math.PI*1.32); c.lineWidth = 22; c.strokeStyle = '#FFFFFF'; c.stroke(); line(c, [[0, pressed*12 - 74], [0, pressed*12 - 6]], 22, '#FFFFFF');
  c.restore();
};
// gold medal on a ribbon (drawn at the neck point x, y)
P.medal = function(c, x, y, s, k, t){
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s*easeBack(clamp(k)), s*easeBack(clamp(k))); c.rotate(Math.sin(t*3)*.12);
  poly(c, [[-40, -90], [-6, -90], [10, 10], [-20, 10]], '#3B5BDB', 5); poly(c, [[40, -90], [6, -90], [-10, 10], [20, 10]], '#E03131', 5);
  dot(c, 0, 50, 54, '#FFC93C', 7); dot(c, 0, 50, 38, '#FFE066', 4); c.save(); c.fillStyle = '#E0A800'; c.strokeStyle = OL; c.lineWidth = 3; MAU.star(c, 0, 52, 24, 10, 5); c.fill(); c.stroke(); c.restore();
  c.restore();
};
// six-armed snowflake / frost crystal
P.flake = function(c, x, y, r, rot = 0, col = '#FFFFFF'){
  c.save(); c.translate(x, y); c.rotate(rot); for (let k = 0; k < 6; k++){ c.rotate(TAU/6); line(c, [[0, 0], [0, -r]], r*.22 + 4, OL); line(c, [[0, -r*.55], [-r*.25, -r*.78]], r*.16 + 3, OL); line(c, [[0, -r*.55], [r*.25, -r*.78]], r*.16 + 3, OL); }
  for (let k = 0; k < 6; k++){ c.rotate(TAU/6); line(c, [[0, 0], [0, -r]], r*.12 + 1, col); line(c, [[0, -r*.55], [-r*.25, -r*.78]], r*.08 + 1, col); line(c, [[0, -r*.55], [r*.25, -r*.78]], r*.08 + 1, col); }
  c.restore();
};
// pollen puff (k 0..1)
P.pollen = function(c, x, y, s, k, seed = 2){
  if (k <= 0 || k >= 1) return; const R = rng(seed);
  for (let i = 0; i < 16; i++){ const a = R()*TAU, v = (60 + R()*160)*s, r = (6 + R()*10)*s*(1 - k*.5);
    c.globalAlpha = 1 - k; dot(c, x + Math.cos(a)*v*easeOut(k), y + Math.sin(a)*v*easeOut(k) - 40*k*s, r, i % 3 ? '#FFD43B' : '#FFF3BF', 3); }
  c.globalAlpha = 1;
};
// burst of little hearts / stars
P.hearts = function(c, x, y, k, t, n = 3, s = 1){ if (k <= 0) return; for (let i = 0; i < n; i++){ const u = clamp(k - i*.12); if (u <= 0) continue; c.save(); c.translate(x + (i - (n - 1)/2)*70*s, y - u*120*s); c.scale(s*easeBack(clamp(u*3)), s*easeBack(clamp(u*3))); c.globalAlpha = 1 - clamp((u - .7)/.3); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, 0, 0, 26); c.fill(); c.stroke(); c.restore(); } };
// stomach "GRRR" rumble
P.growl = function(c, x, y, t, k = 1){ if (k <= 0) return; const sh = Math.sin(t*40)*4; c.save(); c.globalAlpha = k; text(c, 'GRRR', x + sh, y, 70, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:12, rot:-.12});
  for (let i = 0; i < 3; i++) line(c, [[x - 120 + i*8, y + 40 + i*18], [x - 160 + i*8, y + 50 + i*18]], 6, '#FFE14D'); c.restore(); };
// countdown clock with spinning hands
P.clockSpin = function(c, x, y, s, t, sp = 6, k = 1){ if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s*easeBack(clamp(k)), s*easeBack(clamp(k)));
  dot(c, 0, 0, 100, '#FFFDF5', 9); for (let i = 0; i < 12; i++){ const a = i*TAU/12; line(c, [[Math.cos(a)*76, Math.sin(a)*76], [Math.cos(a)*88, Math.sin(a)*88]], 6); }
  line(c, [[0, 0], [Math.cos(t*sp - Math.PI/2)*72, Math.sin(t*sp - Math.PI/2)*72]], 9); line(c, [[0, 0], [Math.cos(t*sp/12 - Math.PI/2)*48, Math.sin(t*sp/12 - Math.PI/2)*48]], 12); dot(c, 0, 0, 10, '#E03131', 4);
  c.restore(); };
})();
