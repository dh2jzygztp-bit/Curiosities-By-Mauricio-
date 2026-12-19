// dunk3d-v3.js: goldfish → Dunkleosteus v3, on a new voice. What is new against v2 (dunk3d-scenes.js):
//  - each fix shows the part that changes, close up and painted lime while it changes, step by step on the words that say it
//    (the body stretches with a live length counter; the head plates pop one by one; the neck grows a hinge, the skull lifts and the
//    jaw drops; the jaw edges grow blades), then a wider shot of the action that now works, still lime, on "This is its ___";
//  - "It already looks half Dunkleosteus" with the ghost of the final form and a progress bar at 50 %;
//  - the scenes that did not change (the bites, the heavy armour, the can, 1965, the ending) are v2's, replayed on the new voice through a
//    time warp (v3Old).
// Times: window.DV3T, written into video.js by the generator from words.json: named word times (T.so1, T.stretches, …) and the warp
// table T.warp = [[t3, t2], …] that maps a moment of this voice to the same moment of v2's voice.
(function(){
'use strict';
const {M, rgb, css, vmix, clamp, lerp, norm} = L3;
const D = D3, X = D3S, D2 = window.DUNK2D;
const {GOLD, DUNK, SHARK, MINNOW, ARMOR, F0, F1, fishObj, morphObj, seaFrame, ghost, ease, easeOut, easeIn, backOut, tin, popIn, bump} = D;
const {camAt, ok, scr, label, mline, burst, sparks, flash, shade, vig, inset, world, school, yawTo, opn, ENV_WIDE} = X;
const W = 1080, H = 1920, TAU = Math.PI*2;
const S = window.ANI.scenes;
const T = () => window.DV3T || {};
const A = k => { const v = T()[k]; if (v == null) throw new Error('DV3T missing ' + k); return v; };
const fade = (t, a, b, d = .15) => tin(t, a - d*.5, a + d*.5)*(1 - tin(t, b - d*.5, b + d*.5));   // 0 → 1 at a, 1 → 0 at b

// ---------------------------------------------------------------- replaying a v2 scene on this voice
const V2 = [['d3Open', 0], ['d3Turn', 2.64], ['d3P1', 5.04], ['d3Size', 6.46], ['d3Grow', 10.73], ['d3Bite', 14.88], ['d3Helmet', 18.98], ['d3Heavy', 23.27],
  ['d3Vacuum', 27.87], ['d3Teeth', 32.83], ['d3Blades', 38.87], ['d3Real', 43.75], ['d3Dig', 45.22], ['d3Shark', 53.27], ['d3Recap', 55.65], ['d3Loop', 58.59]];
function warp(t){ const P = A('warp'); if (t <= P[0][0]) return P[0][1] + t - P[0][0];
  for (let i = 0; i < P.length - 1; i++) if (t <= P[i + 1][0]){ const [a0, b0] = P[i], [a1, b1] = P[i + 1]; return lerp(b0, b1, (t - a0)/(a1 - a0)); }
  const [a, b] = P[P.length - 1]; return b + t - a; }
function old(c, t, ovr){ const t2 = warp(t); let n = V2[0][0]; for (const [k, s] of V2) if (t2 >= s - 1e-6) n = k;
  D.OVR = ovr || null; try { S[n](c, t2); } finally { D.OVR = null; } }
// after the hinge fix, the skull lifts whenever the mouth opens (as the real one did)
S.v3Old = (c, t) => old(c, t, t > A('lab3') ? {liftGape: .7} : null);

// ---------------------------------------------------------------- the morph on this voice
function growK(t){ // body length in metres, in steps on the words: 10 cm → 25 cm → 1 m → 2 m → 3 m → 4 m
  const K = [[A('stretches'), .25], [A('forty'), 1], [A('times'), 2], [A('longer'), 3], [A('four'), 4]];
  let L = .1; for (const [x, v] of K){ const k = clamp(popIn(t, x, .28), 0, 1.08); L = L + (v - L)*k; if (t < x) break; }
  return L; }
function stage3(t){
  const sz = growK(t), lenM = (sz - .1)/3.9;
  const PT = ['bone', 'plates', 'cover', 'its2', 'head2'].map(A), armor = PT.map(x => tin(t, x, x + .2));
  const mouth = ease(tin(t, A('jaw3'), A('drops') + .2)), blades = clamp(.45*easeOut(tin(t, A('become'), A('become') + .3)) + .55*easeOut(tin(t, A('blades'), A('blades') + .3)));
  const dark = Math.min(1, .8*tin(t, A('stretches'), A('meters2')) + .15*tin(t, PT[0], PT[4] + .3) + .05*tin(t, A('jaw3'), A('drops')));
  return {len: clamp(lenM*1.25), lenM, armor, mouth, blades, dark, size: sz}; }
function hl3(t){ const PT = ['bone', 'plates', 'cover', 'its2', 'head2'].map(A);
  return {
    body: fade(t, A('stretches'), A('but1')),
    plates: PT.map(x => tin(t, x, x + .1)*(1 - tin(t, A('already'), A('already') + .3))),
    neck: fade(t, A('neck'), A('but3')),
    head: fade(t, A('head3'), A('but3')),
    jaw: Math.max(fade(t, A('jaw3'), A('but3')), fade(t, A('jaw4'), A('what'))),
    blades: fade(t, A('become'), A('what')) }; }
const dunk3 = (t, pos, yaw, o = {}) => { const st = stage3(t); return morphObj(st, pos, yaw, {size: o.size ?? st.size, hl: hl3(t), ...o}); };

// ---------------------------------------------------------------- overlays
function counter(c, C, t, pos, size, u){ // a ruler under the body and its live length above it
  if (u <= 0) return; const y = pos[1] - .17*size, a = scr(C, [pos[0] - size*.5, y, pos[2]]), b = scr(C, [pos[0] + size*.5, y, pos[2]]);
  mline(c, a, b, 1, {w: 9, tick: 26}); const txt = size < .995 ? Math.round(size*100) + ' CM' : (Math.abs(size - Math.round(size)) < .05 ? Math.round(size) : size.toFixed(1)) + ' M';
  label(c, txt, (a[0] + b[0])/2, Math.max(a[1], b[1]) + 120, 130, u); }
function pbar(c, x, y, k, u, t){ // "half": a white bar that fills with lime, and the percentage under it
  if (u <= 0) return; const w = 620, h = 64, sc = .3 + .7*backOut(u);
  c.save(); c.globalAlpha *= clamp(u*4); c.translate(x, y); c.scale(sc, sc);
  const rr = (X0, Y0, w0, h0, r) => { c.beginPath(); c.moveTo(X0 + r, Y0); c.arcTo(X0 + w0, Y0, X0 + w0, Y0 + h0, r); c.arcTo(X0 + w0, Y0 + h0, X0, Y0 + h0, r); c.arcTo(X0, Y0 + h0, X0, Y0, r); c.arcTo(X0, Y0, X0 + w0, Y0, r); c.closePath(); };
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 12; c.shadowOffsetY = 6; rr(-w/2, -h/2, w, h, h/2); c.fillStyle = '#FFFFFF'; c.fill(); c.shadowColor = 'rgba(0,0,0,0)';
  if (k > .01){ c.save(); rr(-w/2, -h/2, w, h, h/2); c.clip(); const g = c.createLinearGradient(0, -h/2, 0, h/2); g.addColorStop(0, '#E2FF8C'); g.addColorStop(1, '#A6E03A');
    c.fillStyle = g; c.fillRect(-w/2, -h/2, w*k, h); c.restore(); }
  c.lineWidth = 9; c.strokeStyle = '#14202B'; rr(-w/2, -h/2, w, h, h/2); c.stroke();
  c.setLineDash([10, 10]); c.lineWidth = 5; c.beginPath(); c.moveTo(0, -h/2 + 8); c.lineTo(0, h/2 - 8); c.stroke(); c.setLineDash([]);
  c.restore();
  label(c, Math.round(k*100) + ' %', x + (k - .5)*w*sc, y + 100, 92, u, {pal: [[0, '#F2FFB8'], [1, '#B9EC4A']]}); }
function slab3(c, R, t, t0){ // a cut through a head plate: 5 cm of bone (v2's, on this voice)
  c.fillStyle = '#DDEFF7'; c.fillRect(-R, -R, 2*R, 2*R);
  c.save(); c.rotate(-.12); c.fillStyle = '#C9F160'; c.strokeStyle = '#18222B'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(-R*.9, -60); c.quadraticCurveTo(0, -120, R*.9, -60); c.lineTo(R*.9, 60); c.quadraticCurveTo(0, 0, -R*.9, 60); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 18; i++){ c.beginPath(); c.arc(-R*.75 + i*R*.09, -40 + Math.sin(i)*20, 6, 0, TAU); c.fill(); } c.restore();
  mline(c, [R*.35, -95], [R*.35, 40], tin(t, t0, t0 + .35), {w: 8, tick: 22});
  label(c, '5 CM', -R*.1, 150, 110, tin(t, t0, t0 + .25)); }

// =====================================================================================================
//  FIX 1  "So it stretches, forty times longer, up to four meters…" — the whole body lime, stretching in steps; a ruler and a live counter
// =====================================================================================================
const GR = [0, 2.2, 0];
S.v3Grow = (c, t) => {
  const st = stage3(t), size = st.size, d = size*2.05 + .25;   // the camera backs off as it grows
  const C = camAt(t, tt => { const s = growK(tt), dd = s*2.05 + .25; return {p: [GR[0] + .62*dd + .02, GR[1] + .06 + .04*dd, GR[2] + .8*dd], l: [GR[0] + .04*dd, GR[1] - .02*dd, GR[2]], fov: 44}; },
    {shake: ['forty', 'times', 'longer', 'four'].map(k => [A(k), 10 + 4*['forty', 'times', 'longer', 'four'].indexOf(k), .25]), punch: [[A('stretches'), .06, .25]]});
  const objs = [...world(t), dunk3(t, GR, 0, {ph: t*(9 - 5*st.len), swim: lerp(.07, .04, st.len), gape: .2, look: [.3, .2], line: 4.5}),
    fishObj(SHARK, [lerp(4.5, -3, tin(t, A('times'), A('lab1'))), 1.0, -1.6], Math.PI, 2, {ph: t*13, line: 3.5})];
  seaFrame(c, C, t, objs, {env: ENV_WIDE});
  counter(c, C, t, GR, size, tin(t, A('stretches'), A('stretches') + .2));
};
// "This is its GROWTH SPURT," — from below, the lime giant glides over the sharks
S.v3GrowL = (c, t) => {
  const t0 = A('lab1'), t1 = A('but1'), k = tin(t, t0, t1 + .3);
  const C = camAt(t, [[t0, [2.2, .35, 3.6], [-.2, 2.3, 0], 54], [t1 + .3, [1.7, .4, 3.3], [-.5, 2.4, 0], 52]], {punch: [[t0, .08, .3]]});
  const p = [lerp(-1.8, .9, k), 2.6, 0];
  seaFrame(c, C, t, [...world(t), dunk3(t, p, -.1, {ph: t*4, swim: .05, gape: .15, line: 5}),
    fishObj(SHARK, [lerp(2.8, -.6, k), 1.7, -1.4], Math.PI - .2, 2, {ph: t*15, line: 4}), fishObj(SHARK, [lerp(-2.6, 1.4, k), 3.3, 1.6], .3, 2, {ph: t*15 + 2, line: 4})],
    {env: ENV_WIDE, rayA: .12});
};

// =====================================================================================================
//  FIX 2  "So bone plates cover its head, five centimeters thick…" — close on the head; the plates pop one by one, lime
// =====================================================================================================
const HF = [0, 2.2, 0];
S.v3Plates = (c, t) => {
  const PT = ['bone', 'plates', 'cover', 'its2', 'head2'].map(A), t5 = A('five');
  const C = camAt(t, [ok(A('so2'), HF, 70, 18, 5.6, 40), ok(PT[0], HF, 62, 15, 5.0, 40), ok(PT[2], HF, 52, 12, 4.5, 38), ok(t5, HF, 42, 10, 4.2, 38), ok(A('lab2'), HF, 38, 9, 4.1, 38)],
    {punch: PT.map(x => [x, .05, .22]), shake: PT.map(x => [x, 12, .2])});
  seaFrame(c, C, t, [...world(t), dunk3(t, HF, 0, {size: 4, ph: t*2.5, swim: .03, gape: .12, look: [.5, .4], line: 5})], {env: ENV_WIDE});
  const PZ = [[1.95, 2.3, .1], [1.5, 2.62, .1], [1.55, 2.25, .5], [.9, 2.7, .1], [.95, 2.2, .55]];
  PT.forEach((x, i) => { const q = scr(C, PZ[i]); burst(c, q[0], q[1], t, x, 70, '235,255,200', 8); sparks(c, q[0], q[1], t, x, 7, 150, 30 + i); });
  if (t > t5){ shade(c, .3*tin(t, t5, t5 + .18)); inset(c, 540, 1080, 320, tin(t, t5, t5 + .28), (g, R) => slab3(g, R, t, t5 + .2)); }
};
// "This is its SHIELD." — a shark bites the lime head and bounces off; "It already looks half Dunkleosteus" — the ghost and the bar
S.v3Shield = (c, t) => {
  const t0 = A('lab2'), hit = A('shield'), t1 = A('already');
  if (t < t1){
    const k = easeIn(tin(t, t0 - .1, hit)), bo = easeOut(tin(t, hit, t1 + .2));
    const shP = t < hit ? [lerp(4.6, 2.35, k), lerp(2.6, 2.45, k), lerp(-1.6, -.2, k)] : [lerp(2.35, 3.9, bo), lerp(2.45, 3.3, bo), lerp(-.2, -1.9, bo)];
    const C = camAt(t, [ok(t0, HF, 72, 8, 5.4, 44, 'io', false, {look: [1.8, 2.35, -.2]}), ok(t1, HF, 78, 8, 5.0, 42, 'io', false, {look: [1.9, 2.4, -.3]})], {shake: [[hit, 34, .35]], punch: [[hit, .12, .3]]});
    const objs = [...world(t), dunk3(t, HF, 0, {size: 4, ph: t*2.5, swim: .03, gape: .1, look: [.8, .3], line: 5}),
      fishObj(SHARK, shP, t < hit ? yawTo(2.35 - 4.6, -.2 + 1.6) : yawTo(1.5, -1.7) + Math.sin(t*20)*.3, 2, {ph: t*16, gape: t < hit ? .9 : .3, roll: t > hit ? bo*1.2 : 0, line: 4.5})];
    seaFrame(c, C, t, objs, {env: ENV_WIDE});
    const q = scr(C, [2.0, 2.45, -.05]); burst(c, q[0], q[1], t, hit, 130, '255,255,255', 11); sparks(c, q[0], q[1], t, hit, 14, 260, 7); flash(c, t, hit, .4, .15);
    return; }
  // half way: side on, the green ghost of the whole Dunkleosteus over it; the bar fills to 50 %
  const tb = A('but2'), P = [0, 2.0, 0];
  const C = camAt(t, [[t1, [.6, 2.25, 7.4], [.3, 2.05, 0], 42], [tb, [.5, 2.25, 6.8], [.3, 2.05, 0], 41]], {punch: [[A('half'), .05, .25]]});
  seaFrame(c, C, t, [...world(t), dunk3(t, P, 0, {size: 4, ph: t*2.5, swim: .03, gape: .12, look: [.6, .2], line: 5})], {env: ENV_WIDE});
  ghost(c, C, () => fishObj(D.morphSp({...F1, armorAll: 1}), P, 0, 4, {ph: t*2.5, swim: .03, gape: .55, armor: [1, 1, 1, 1, 1], blades: 1, lift: .6, line: 4}), tin(t, t1, t1 + .3)*.9);
  pbar(c, W/2, 640, .5*easeOut(tin(t, t1 + .1, A('half') + .25)), tin(t, t1, t1 + .2), t);
};

// =====================================================================================================
//  FIX 3  "So its neck grows a hinge: the head lifts, the jaw drops, and in a fiftieth of a second, prey gets sucked in…"
// =====================================================================================================
const VP = [0, 1.5, 0];
const PREY = [[2.8, 1.6, .15, 1], [3.1, 1.3, -.25, 2], [3.4, 1.75, .3, 3], [3.2, 1.45, .55, 4]];
function hingeOf(t){ // skull lift and gape through the fix: show it slowly once, then the real snap
  const hd = A('head3'), lf = A('lifts'), jw = A('jaw3'), dr = A('drops'), ff = A('fiftieth'), pr = A('prey3');
  const slowLift = ease(tin(t, hd + .05, lf + .35))*(1 - ease(tin(t, ff - .35, ff - .05)));
  const slowGape = ease(tin(t, jw, dr + .3))*.5*(1 - ease(tin(t, ff - .35, ff - .05)));
  const snap = opn(t, ff, .03, ff + .45, .08), suck = opn(t, pr, .05, A('lab3') - .05, .08);
  return {lift: Math.max(slowLift, snap, suck*.9), gape: Math.max(slowGape, snap, suck*.95)}; }
S.v3Hinge = (c, t) => {
  const {lift, gape} = hingeOf(t), ff = A('fiftieth'), pr = A('prey3');
  const dunk = (o = {}) => dunk3(t, VP, 0, {size: 4, ph: t*2.5, swim: .02, gape, lift, look: [.9, 0], line: 5, ...o});
  if (t < ff){ // profile of the head and neck: the joint glows, then the head tips up and the jaw drops
    const C = camAt(t, [ok(A('so3'), VP, 92, 6, 5.6, 40, 'io', false, {hx: 1.3, hy: .15}), ok(A('head3'), VP, 95, 5, 5.2, 39, 'io', false, {hx: 1.35, hy: .25}),
      ok(A('jaw3'), VP, 100, 2, 5.4, 40, 'io', false, {hx: 1.4, hy: .05}), ok(ff, VP, 102, 2, 5.5, 40, 'io', false, {hx: 1.4, hy: .05})],
      {punch: [[A('neck'), .05, .25], [A('hinge'), .08, .25], [A('lifts'), .05, .3], [A('drops'), .06, .3]], shake: [[A('hinge'), 14, .25], [A('drops'), 10, .25]]});
    seaFrame(c, C, t, [...world(t), dunk()], {env: ENV_WIDE});
    const j = scr(C, [VP[0] + (D.NECK_U - .5)*4, VP[1] + .45, .1]); burst(c, j[0], j[1], t, A('hinge'), 80, '235,255,200', 9); sparks(c, j[0], j[1], t, A('hinge'), 9, 170, 12);
    vig(c, .3); return; }
  if (t < pr){ // face to face: the snap, 1/50 s
    const C = camAt(t, [ok(ff, VP, 24, 3, 3.9, 40, 'io', true), ok(pr, VP, 20, 2, 3.6, 38)], {punch: [[ff, .16, .3]], shake: [[ff, 30, .3]]});
    seaFrame(c, C, t, [...world(t), dunk(), ...school(t, [3.6, 1.6, .4], 6, .22, .6, 13, {yaw: Math.PI})], {env: ENV_WIDE});
    flash(c, t, ff, .55, .12); vig(c, .35);
    D2.stopwatch(c, 800, 760, 120, t, tin(t, ff + .05, ff + .3)); label(c, '1/50 S', 800, 980, 120, tin(t, ff + .05, ff + .3));
    return; }
  // side on: water and prey rush into the mouth
  const C = camAt(t, [ok(pr, VP, 95, 5, 5.6, 46, 'io', false, {look: [1.6, 1.5, 0]}), ok(A('lab3'), VP, 95, 5, 5.1, 44, 'io', false, {look: [1.6, 1.5, 0]})],
    {shake: [[A('sucked'), 22, .3]], punch: [[A('sucked'), .08, .25]]});
  const mw = X.mouthW(VP, 0, 4, null, .5), objs = [...world(t), dunk()];
  PREY.forEach(([x, y, z, i]) => { const k = easeIn(tin(t, pr + i*.1, A('lab3') - .1)); if (k >= 1) return;
    objs.push(fishObj(MINNOW, [lerp(x, mw[0] - .3, k), lerp(y, mw[1], k), lerp(z, mw[2], k)], Math.PI + k*6*(i % 2 ? 1 : -1), .3*(1 - .5*k), {ph: t*20 + i, swim: .12, line: 2.5})); });
  seaFrame(c, C, t, objs, {env: ENV_WIDE});
  const mq = scr(C, mw); D2.flowLines(c, mq[0], mq[1], t, tin(t, pr, pr + .15)*(1 - tin(t, A('lab3') - .1, A('lab3'))), 16, 9);
};
// "This is its VACUUM," — from below it glides over us, cheeks full, the head and jaw still lime
S.v3VacL = (c, t) => {
  const t0 = A('lab3'), t1 = A('but3');
  const C = camAt(t, [[t0, [3.0, .45, 1.6], [.8, 1.7, 0], 50], [t1 + .3, [2.6, .5, 1.4], [.4, 1.8, 0], 48]], {punch: [[t0, .08, .3]]});
  const p = [lerp(-.5, .8, tin(t, t0, t1 + .3)), 1.8, 0];
  seaFrame(c, C, t, [...world(t), dunk3(t, p, -.05, {size: 4, ph: t*3, swim: .05, gape: .05, line: 5})], {env: ENV_WIDE, rayA: .12});
};

// =====================================================================================================
//  FIX 4  "So its jaw bones become blades that sharpen with every bite…" — the jaw edges lime; the blades grow out; then they grind
// =====================================================================================================
const BL = [0, 1.45, 0];
function snaps(){ return ['sharpen', 'with4', 'every', 'bite4'].map(A); }
function bladeGape(t){ return Math.max(.2*tin(t, A('so4'), A('jaw4')), .3*fade(t, A('become'), A('sharpen')), ...snaps().map(x => opn(t, x - .14, .07, x, .05))); }
S.v3Blades = (c, t) => {
  const g = bladeGape(t), sh = A('sharpen');
  const dunk = (o = {}) => dunk3(t, BL, 0, {size: 4, ph: t*2.5, swim: .025, gape: g, liftGape: .5, look: [.9, -.1], line: 5, ...o});
  if (t < sh){
    const C = camAt(t, [ok(A('so4'), BL, 60, 2, 4.0, 38, 'io', false, {hx: 1.5, hy: -.05}), ok(A('become'), BL, 55, 0, 3.6, 36, 'io', false, {hx: 1.5, hy: -.05}),
      ok(A('blades') - .01, BL, 52, -2, 3.5, 36, 'io', false, {hx: 1.5, hy: -.05}), ok(A('blades'), BL, 25, -18, 3.6, 42, 'io', true), ok(sh, BL, 22, -15, 3.4, 40)],
      {punch: [[A('jaw4'), .05, .2], [A('become'), .06, .2], [A('blades'), .14, .3]], shake: [[A('blades'), 18, .3]]});
    seaFrame(c, C, t, [...world(t), dunk()], {env: ENV_WIDE});
    flash(c, t, A('blades'), .45, .15, '220,255,170'); vig(c, .3);
    return; }
  // head-on: it snaps at us; the blades grind and spark
  const C = camAt(t, [ok(sh, BL, 14, 2, 3.8, 38), ok(A('lab4'), BL, 12, 2, 3.4, 36)], {punch: snaps().map(x => [x, .1, .22]), shake: snaps().map(x => [x, 24, .25])});
  seaFrame(c, C, t, [...world(t), dunk()], {env: ENV_WIDE});
  snaps().forEach((x, i) => { const q = scr(C, [2.05, 1.35, i % 2 ? .25 : -.25]); sparks(c, q[0], q[1], t, x, 14, 240, 70 + i); burst(c, q[0], q[1], t, x, 70, '255,240,190', 8); });
  vig(c, .35);
};
// "These are its SCISSORS." — it bites an armoured fish clean through, blades still lime
S.v3Scis = (c, t) => {
  const t0 = A('lab4'), hit = A('scissors'), t1 = A('what');
  const g = Math.max(.95*opn(t, t0 + .05, .14, hit, .05), .15);
  const C = camAt(t, [ok(t0, BL, 62, 6, 5.4, 42, 'io', false, {look: [1.9, 1.35, 0]}), ok(t1, BL, 66, 5, 4.9, 40, 'io', false, {look: [1.95, 1.35, 0]})], {shake: [[hit, 34, .35]], punch: [[hit, .14, .3]]});
  const objs = [...world(t), dunk3(t, BL, 0, {size: 4, ph: t*2.5, swim: .025, gape: g, liftGape: .6, look: [.9, -.1], line: 5})];
  const k = easeOut(tin(t, hit, hit + .7));
  if (t < hit) objs.push(fishObj(ARMOR, [2.55, 1.3, 0], Math.PI, .9, {ph: t*9, swim: .08, line: 4}));
  else { objs.push(fishObj(ARMOR, [2.7 + k*.6, 1.3 - k*.9, .1 + k*.3], Math.PI + k*2, .9, {ph: t*9, swim: 0, line: 4, u0: .55}));
    objs.push(fishObj(ARMOR, [2.3 - k*.2, 1.3 - k*1.0, -.2 - k*.4], Math.PI - k*2.5, .9, {ph: t*9, swim: 0, line: 4})); }
  seaFrame(c, C, t, objs, {env: ENV_WIDE});
  const q = scr(C, [2.45, 1.35, 0]); burst(c, q[0], q[1], t, hit, 150, '255,255,255', 12); sparks(c, q[0], q[1], t, hit, 18, 300, 88); flash(c, t, hit, .45, .14);
};

window.D3V3 = {stage3, hl3, growK, warp};
})();
