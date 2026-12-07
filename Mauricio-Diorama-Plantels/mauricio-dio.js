'use strict';
// =====================================================================
//  MAURICIO DIORAMA PLANTELS — Mauricio's actions and outfits
//
//  Full-body Mauricio (the same rig as New Plantels: MAU.mauFull) with
//  ready-made ANIMATIONS for living inside a world, and OUTFITS.
//  Loaded automatically by diorama.js.
//
//    {art:'mauricio', x, y, s, act:'tiptoe', outfit:'lab', hold:'knife'}
//    {art:'mauricio', acts:[[0, 'walk'], [1.6, 'shh'], [3.2, 'cry']]}   // change action over time (blended)
//
//  Actions: idle talk walk tiptoe run shh point present think sniff nose
//           cry shiver startle shrink wave sigh chop
//  Outfits: classic lab chef pajamas winter
//  Any action can be overridden: expr:'wow', armL:'up', armR:[2.3, .4, 'open'], look:[.5, 0]
// =====================================================================
(function(){
const {TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, rng, text, glow} = FX;
const M = MAU.M;

// ---------------------------------------------------------------- arm helpers
// Shoulders of the full-body rig sit at (±52, -332); upper arm 92, forearm 86.
const SH = side => [side*52, -332];
// reach: an arm whose hand lands on (x, y) (body coords, feet at 0,0). bend ±1 picks the elbow side. rot: hand angle (Math.PI = fingers up)
function reach(side, x, y, g = 'open', bend = 1, rot){
  const [sx, sy] = SH(side), lx = side*(x - sx), ly = y - sy, L1 = 92, L2 = 86;
  let d = Math.hypot(lx, ly); d = clamp(d, Math.abs(L1 - L2) + 1, L1 + L2 - .5);
  const phi = Math.atan2(lx, ly), al = Math.acos(clamp((L1*L1 + d*d - L2*L2)/(2*L1*d), -1, 1));
  const a0 = phi - bend*al;
  const ex = Math.sin(a0)*L1, ey = Math.cos(a0)*L1;
  const tx = Math.sin(phi)*d, ty = Math.cos(phi)*d;
  const aa = Math.atan2(tx - ex, ty - ey);
  const out = [a0, aa - a0, g]; if (rot != null) out.push(rot); return out;
}
const arr = a => typeof a === 'string' ? (MAU.ARMS[a] || MAU.ARMS.down) : a;
function mixArm(a, b, k){ a = arr(a); b = arr(b); if (k >= 1) return b; if (k <= 0) return a;
  const r = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < .5 ? a[2] : b[2]];
  const rot = a[3] != null && b[3] != null ? lerp(a[3], b[3], k) : (k < .5 ? a[3] : b[3]); if (rot != null) r.push(rot);
  return r; }
// where the hand ends up (body coords) for an arm spec — used to hold objects
function handPos(side, a){ a = arr(a); const [sx, sy] = SH(side); const ex = sx + side*Math.sin(a[0])*92, ey = sy + Math.cos(a[0])*92, aa = a[0] + a[1];
  return {x:ex + side*Math.sin(aa)*86, y:ey + Math.cos(aa)*86, ang:Math.atan2(side*Math.sin(aa), Math.cos(aa))}; }

// head centre (body coords) before tilt: (headX, -455 + headY), radius 92
const HEAD_Y = -455;

// ---------------------------------------------------------------- effects drawn around him (body coords)
function tearDrops(c, t, n = 2, spread = 1){
  c.fillStyle = M.tear; c.strokeStyle = OL; c.lineWidth = 3;
  for (let i = 0; i < n*2; i++){ const side = i % 2 ? 1 : -1, k = (t*1.1 + i*.37) % 1; const x = side*(46 + k*30*spread), y = HEAD_Y + 10 + k*380;
    c.globalAlpha = 1 - k*.7; c.beginPath(); c.ellipse(x, y, 7, 10, 0, 0, TAU); c.fill(); c.stroke(); }
  c.globalAlpha = 1;
}
function breath(c, t, x, y, col = 'rgba(255,255,255,.85)', every = 1.6){
  const k = (t % every)/every; if (k > .7) return; const u = k/.7;
  c.save(); c.globalAlpha = (1 - u)*.9; c.fillStyle = col;
  for (let i = 0; i < 3; i++){ c.beginPath(); c.arc(x + u*90 + i*18, y - u*30 - i*6, 12 + u*22 - i*3, 0, TAU); c.fill(); }
  c.restore();
}
function scentLines(c, t, x, y){
  c.save(); c.strokeStyle = 'rgba(150,110,200,.85)'; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 3; i++){ const k = (t*.8 + i/3) % 1; c.globalAlpha = Math.sin(k*Math.PI); c.beginPath();
    for (let j = 0; j <= 20; j++){ const u = j/20, xx = x + 260*(1 - u) - k*60, yy = y + i*22 - 20 + Math.sin(u*10 + t*6 + i)*10; j ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  c.restore();
}
function thoughtDots(c, t){ for (let i = 0; i < 3; i++){ const a = clamp(Math.sin(t*3 - i*.8)*.5 + .6); c.globalAlpha = a; c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(90 + i*34, -600 - i*34, 10 + i*5, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1; }
function speedLines(c, t){ c.save(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; c.lineCap = 'round'; const R = rng(Math.floor(t*14)); for (let i = 0; i < 6; i++){ const y = -520 + R()*480, x = -140 - R()*60; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 90 - R()*90, y); c.stroke(); } c.restore(); }
function sparkleSwirl(c, t, k){ c.save(); c.fillStyle = '#FFE066'; c.strokeStyle = OL; c.lineWidth = 3; for (let i = 0; i < 7; i++){ const a = t*5 + i*TAU/7, r = 260*(1 - k) + 60; const x = Math.cos(a)*r, y = -300 + Math.sin(a)*r*.6; c.globalAlpha = clamp(1 - k*1.2 + .3); MAU.star(c, x, y, 16, 6, 4); c.fill(); c.stroke(); } c.restore(); }
function sweatFly(c, t){ c.fillStyle = M.tear; c.strokeStyle = OL; c.lineWidth = 3; for (const [sx, ph] of [[-1, 0], [1, .3], [1, .6]]){ const k = (t*1.6 + ph) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(sx*(110 + k*70), HEAD_Y - 60 - k*40 + k*k*90, 8, 12, sx*.5, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1; }
function frost(c, t){ c.save(); c.fillStyle = '#FFFFFF'; const R = rng(4); for (let i = 0; i < 12; i++){ const x = R()*360 - 180, k = (t*.25 + R()) % 1, y = -700 + k*700; c.globalAlpha = .8; c.beginPath(); c.arc(x + Math.sin(t*2 + i)*12, y, 4 + R()*4, 0, TAU); c.fill(); } c.restore(); }

// ---------------------------------------------------------------- actions
// each returns {expr, armL, armR, dy, lean, tilt, walk, shake, headY, scale, front(c), back(c)}
// lt = seconds since this action started, t = video time, a = the cast entry
const ACT = {
  idle:    (lt, t, a) => ({expr:'neutral', armL:'relax', armR:'relax', squash:1 + .01*Math.sin(t*2.2)}),
  talk:    (lt, t, a) => { // calm narrator: a new gentle gesture every ~1.4 s
    const G = [['relax', 'relax'], ['relax', 'fwd'], [[.9, -1.2, 'open'], [.9, -1.2, 'open']], ['relax', 'point'], ['hips', 'fwd']];
    const P = a.period || 1.4, i = Math.floor(lt/P), k = ease(prog(lt % P, 0, .35)), A = G[i % G.length], B = G[Math.max(0, i - 1) % G.length];
    return {expr:'talk', armL:i ? mixArm(B[0], A[0], k) : A[0], armR:i ? mixArm(B[1], A[1], k) : A[1], tilt:Math.sin(t*1.3)*.03};
  },
  walk:    (lt, t, a) => { const ph = lt*9, sw = Math.sin(ph)*.32; return {expr:'neutral', walk:ph, dy:-Math.abs(Math.sin(ph))*8, armL:[.18 + sw, -.15, 'open'], armR:[.18 - sw, -.15, 'open']}; },
  tiptoe:  (lt, t, a) => { const ph = lt*5, l = Math.sin(lt*1.3)*.7; return {expr:'nervous', walk:ph*.7, dy:-14 - Math.abs(Math.sin(ph))*16, lean:.05, look:[l, -.1],
             armL:reach(-1, -96, -318 + Math.sin(ph)*6, 'open', -1, Math.PI*.9), armR:reach(1, 96, -318 - Math.sin(ph)*6, 'open', -1, Math.PI*.9)}; },
  run:     (lt, t, a) => { const ph = lt*15, f = Math.sin(lt*22)*.35; return {expr:'scream', walk:ph, dy:-Math.abs(Math.sin(ph))*26, lean:.16, armL:[2.5 + f, .2, 'open'], armR:[2.5 - f, .2, 'open'], front:c => speedLines(c, t)}; },
  shh:     (lt, t, a) => { const k = ease(prog(lt, 0, .45)); return {expr:'calm', tilt:-.04, armL:'relax', armR:mixArm('relax', reach(1, 16, -402, 'point', -1, Math.PI), k), handFront:k > .6 ? [1] : [],
             front:c => { if (k < 1) return; c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 3; i++){ const u = (t*.9 + i/3) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.arc(40, -410, 50 + u*70, -.5, .5); c.stroke(); } c.restore(); }}; },
  point:   (lt, t, a) => { const k = ease(prog(lt, 0, .35)); return {expr:'talk', armL:'relax', armR:mixArm('relax', a.high ? 'pointHi' : 'point', k), tilt:.04}; },
  present: (lt, t, a) => { const k = ease(prog(lt, 0, .4)); return {expr:'happy', armL:mixArm('relax', [1.5, -.2, 'open'], k), armR:mixArm('relax', [1.5, -.2, 'open'], k), dy:-Math.max(0, Math.sin(lt*6))*6*(lt < .6)}; },
  think:   (lt, t, a) => ({expr:'think', armL:'hips', armR:'chin', tilt:-.05, front:c => thoughtDots(c, t)}),
  sniff:   (lt, t, a) => { const s3 = Math.max(0, Math.sin(lt*14))*(lt % 1.6 < .7 ? 1 : 0); return {expr:'suspicious', tilt:-.1 - s3*.04, headY:-s3*5, armL:'relax', armR:'relax', look:[.6, -.4], front:c => scentLines(c, t, 60, HEAD_Y + 10)}; },
  nose:    (lt, t, a) => { const k = ease(prog(lt, 0, .3)); return {expr:'disgust', tilt:.05, armL:'relax', armR:mixArm('relax', reach(1, 6, -414, 'open', -1, Math.PI*1.05), k), shake:.4, handFront:k > .6 ? [1] : []}; },
  cry:     (lt, t, a) => { const w = Math.sin(lt*7)*8; return {expr:'cry', shake:.5, dy:Math.sin(lt*9)*3, armR:'relax', armL:reach(-1, -46 + w, -470, 'open', 1, Math.PI*1.1),
             front:c => { tearDrops(c, t, 2); if (a.puddle !== false){ const r = 40 + clamp(lt/4)*90; c.fillStyle = 'rgba(124,200,255,.55)'; c.beginPath(); c.ellipse(20, 4, r, r*.18, 0, 0, TAU); c.fill(); } }}; },
  shiver:  (lt, t, a) => ({expr:'nervous', shake:2.2, dy:-2, armL:reach(-1, 50, -292, 'open', 1), armR:reach(1, -50, -300, 'open', 1), headY:2,
             front:c => { breath(c, t, 40, HEAD_Y + 50); if (a.snow !== false) frost(c, t); }, cold:.35}),
  startle: (lt, t, a) => { const j = lt < .5 ? Math.sin(lt/.5*Math.PI) : 0; return {expr:lt < 1 ? 'shock' : 'nervous', dy:-j*130, armL:lt < 1 ? 'up' : 'relax', armR:lt < 1 ? 'up' : 'relax', front:c => { if (lt < 1.2) sweatFly(c, t); }}; },
  shrink:  (lt, t, a) => { const k = ease(prog(lt, 0, a.shrinkDur || 1.2)); return {expr:'wow', armL:'up', armR:'up', scale:lerp(1, a.shrinkTo ?? .3, k), back:c => sparkleSwirl(c, t, k)}; },
  wave:    (lt, t, a) => ({expr:'happy', armL:'relax', armR:[2.35 + Math.sin(lt*9)*.28, .45, 'open']}),
  sigh:    (lt, t, a) => { const k = (lt % 3)/3, drop = Math.sin(clamp(k/.5)*Math.PI); return {expr:k < .5 ? 'sad' : 'calm', dy:drop*10, headY:drop*6, armL:'relax', armR:'relax', front:c => breath(c, t, 30, HEAD_Y + 40, 'rgba(255,255,255,.7)', 3)}; },
  chop:    (lt, t, a) => { const u = (lt % .5)/.5, up = u < .55 ? ease(u/.55) : 1 - easeIn((u - .55)/.45); return {expr:'determined', hold:a.hold || 'knife', armL:'relax',
             armR:reach(1, 150, lerp(-250, -430, up), 'fist', 1)}; },
};

// ---------------------------------------------------------------- outfits
// colours swapped into the rig while he is drawn, plus accessories drawn on top
const OUTFIT = {
  classic: {},
  lab:     {jacket:'#F4F6F8', jacketL:'#FFFFFF', jacketD:'#D3DAE2', pants:'#3B4A66', pantsD:'#2C3850', pin:'#7CC8FF', pocket:'#E3E9EF', head:'goggles', body:'pen'},
  chef:    {jacket:'#FAFAF7', jacketL:'#FFFFFF', jacketD:'#E2E2DC', pants:'#2E2E2E', pantsD:'#1E1E1E', pin:'#E03131', pocket:'#ECECE6', head:'toque', body:'scarf:#E03131'},
  pajamas: {jacket:'#86A8E0', jacketL:'#9BB9EA', jacketD:'#6687C2', pants:'#86A8E0', pantsD:'#6687C2', pin:'#FFD43B', pocket:'#A9C3EE', head:'nightcap'},
  winter:  {jacket:'#C0392B', jacketL:'#D4483A', jacketD:'#932C21', pants:'#3B4A66', pantsD:'#2C3850', pin:'#FFD43B', pocket:'#D9584A', head:'earmuffs', body:'scarf:#F2C14E'},
};
function headAccessory(c, kind, t){
  c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 7;
  if (kind === 'goggles'){ // on the forehead, hair still on show
    c.strokeStyle = '#3A3A3A'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 101, -2.75, -.39); c.stroke();
    for (const x of [-34, 34]){ c.fillStyle = '#9FD8F5'; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.ellipse(x, -76, 30, 22, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - 9, -82, 8, 5, -.4, 0, TAU); c.fill(); }
    c.fillStyle = '#3A3A3A'; c.fillRect(-6, -80, 12, 8);
  }
  if (kind === 'toque'){ // chef hat sits back so the fringe shows
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-62, -108); c.lineTo(-58, -150); c.lineTo(66, -150); c.lineTo(70, -108); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); for (const [x, y, r] of [[-48, -178, 38], [0, -200, 46], [50, -178, 38]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); c.stroke();
    c.fillRect(-56, -170, 120, 22); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-60, -126); c.lineTo(68, -126); c.stroke();
  }
  if (kind === 'nightcap'){ // floppy cap with a pom-pom; the hair sticks out underneath
    const sway = Math.sin(t*1.5)*.08;
    c.fillStyle = '#86A8E0'; c.beginPath(); c.moveTo(-70, -96); c.quadraticCurveTo(-20, -190, 60, -170); c.quadraticCurveTo(150 + sway*200, -150, 168 + sway*120, -40); c.quadraticCurveTo(110, -130, 80, -112); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, -104, 82, 18, -.12, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(170 + sway*120, -34, 22, 0, TAU); c.fill(); c.stroke();
  }
  if (kind === 'earmuffs'){
    c.strokeStyle = '#3A3A3A'; c.lineWidth = 12; c.beginPath(); c.arc(0, -10, 104, -2.95, -.19); c.stroke();
    c.fillStyle = '#F2C14E'; c.strokeStyle = OL; c.lineWidth = 7; for (const x of [-100, 100]){ c.beginPath(); c.ellipse(x, 2, 30, 38, 0, 0, TAU); c.fill(); c.stroke(); }
  }
}
function bodyAccessory(c, kind, t){
  if (!kind) return;
  const [k, col] = kind.split(':');
  c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 6;
  if (k === 'pen'){ c.fillStyle = '#3A86FF'; c.beginPath(); c.roundRect(22, -300, 9, 40, 4); c.fill(); c.stroke(); c.fillStyle = '#E3E9EF'; }
  if (k === 'scarf'){
    c.fillStyle = col || '#F2C14E'; c.beginPath(); c.roundRect(-60, -362, 120, 34, 16); c.fill(); c.stroke();
    const sw = Math.sin(t*2)*6; c.beginPath(); c.moveTo(18, -336); c.lineTo(42 + sw, -250); c.lineTo(10 + sw, -244); c.lineTo(-4, -334); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 4; for (const y of [-280, -264]){ c.beginPath(); c.moveTo(8 + sw*.8, y); c.lineTo(36 + sw, y); c.stroke(); }
  }
}

// ---------------------------------------------------------------- held objects
function drawHeld(c, kind, h, side){
  if (!kind) return;
  c.save(); c.translate(h.x, h.y);
  if (kind === 'knife'){ c.rotate(Math.PI/2 - h.ang*side + (side < 0 ? Math.PI : 0)); c.scale(.34, .34); c.translate(115, 0); DIO.ART.knife(c, {}, 0); }
  else if (DIO.ART[kind]){ c.scale(.3, .3); DIO.ART[kind](c, {}, 0, 0); }
  else FX.icon(c, kind, 0, 0, .3, 0, {});
  c.restore();
}

// ---------------------------------------------------------------- the art
function current(a, lt){
  if (a.acts){ let cur = a.acts[0], prev = null; for (const x of a.acts) if (lt >= x[0]){ prev = cur !== x ? cur : prev; cur = x; } return {name:cur[1], at:cur[0], prev:prev && prev !== cur ? prev[1] : null, prevAt:prev ? prev[0] : 0}; }
  return {name:a.act || 'idle', at:a.actAt ?? 0, prev:null};
}
DIO.art('mauricio', (c, a, t, lt, X, i) => {
  const cur = current(a, lt);
  const fn = ACT[cur.name] || ACT.idle;
  let P = fn(lt - cur.at, t, a);
  // blend arms from the previous action for 0.3 s
  if (cur.prev && ACT[cur.prev]){ const k = ease(prog(lt - cur.at, 0, .3)); if (k < 1){ const Q = ACT[cur.prev](lt - cur.prevAt, t, a); P = {...P, armL:mixArm(Q.armL || 'relax', P.armL || 'relax', k), armR:mixArm(Q.armR || 'relax', P.armR || 'relax', k)}; } }
  // legacy beats [[t, expr, armL, armR]] and plain overrides still work
  let b = null; for (const x of a.beats || []) if (lt >= x[0]) b = x;
  const expr = (b && b[1]) || a.expr || P.expr || 'calm';
  const armL = (b && b[2]) || a.armL || P.armL || 'relax', armR = (b && b[3]) || a.armR || P.armR || 'relax';
  const moving = (a.to || a.path) && lt > (a.moveAt ?? 0) && lt < (a.moveAt ?? 0) + (a.moveDur ?? 1.2);
  const walk = P.walk ?? (moving && a.walk !== false ? lt*9 : 0);
  const sc = P.scale ?? 1, shake = (P.shake || 0)*Math.sin(t*60 + i)*2.5;
  const fit = OUTFIT[a.outfit || 'classic'] || {};
  const hold = a.hold || P.hold;
  c.save();
  c.scale(sc, sc*(P.squash || 1));
  if (P.back) P.back(c);
  if (P.lean || a.lean) c.rotate((P.lean || 0) + (a.lean || 0));
  c.translate(shake, P.dy || 0);
  // outfit colours in, draw, colours back
  const saved = {}; for (const k in fit) if (k in M){ saved[k] = M[k]; M[k] = fit[k]; }
  MAU.mauFull(c, 0, 0, 1, {t, expr, talk:a.talk === false ? 0 : X.talk(lt), blink:X.blink(lt + i*.7), armL, armR, walk,
    tilt:(P.tilt || 0) + (a.tilt || 0) + Math.sin(t*1.1 + i)*.012, look:a.look || P.look, headY:P.headY, noShadow:a.noShadow || (P.dy || 0) < -20});
  for (const k in saved) M[k] = saved[k];
  bodyAccessory(c, fit.body, t);
  if (fit.head || P.cold){ c.save(); c.translate(0, HEAD_Y + (P.headY || 0)); c.rotate((P.tilt || 0) + (a.tilt || 0)); c.scale(.92, .92);
    if (P.cold){ c.fillStyle = `rgba(110,170,255,${P.cold*.6})`; c.beginPath(); c.arc(0, 0, 96, 0, TAU); c.fill(); }
    if (fit.head) headAccessory(c, fit.head, t); c.restore(); }
  // hands that touch the face are drawn again on top of the head (the rig draws the head last)
  for (const side of P.handFront || []){ const A = side > 0 ? armR : armL, h = handPos(side, A), ang = arr(A)[3] ?? h.ang; MAU.hand(c, h.x, h.y, .5, Math.PI - ang, arr(A)[2], side < 0, 8); }
  if (hold){ const side = a.holdSide ?? 1; drawHeld(c, hold, handPos(side, side > 0 ? armR : armL), side); }
  if (P.front) P.front(c);
  c.restore();
});

DIO.ACT = ACT; DIO.OUTFIT = OUTFIT; DIO.reach = reach; DIO.handPos = handPos;
})();
