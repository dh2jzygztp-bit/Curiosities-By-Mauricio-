// allo2d-scenes.js: the scenes of "gecko → Allosaurus" (2D, allo2d-art.js). Word times from window.ALT (gecko-allosaurus/gen.js).
(function(){
'use strict';
const T = A2D, W = 1080, H = 1920, TAU = Math.PI*2;
const S = (window.ANI = window.ANI || {scenes: {}}).scenes;
const {kf, camAt, apply, fit} = T2S;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a)*u;
const A = k => { const v = (window.ALT || {})[k]; if (v == null) throw new Error('ALT.' + k); return v; };
const ease = u => { u = clamp(u); return u*u*(3 - 2*u); }, easeOut = u => 1 - Math.pow(1 - clamp(u), 3), easeIn = u => Math.pow(clamp(u), 3), tin = (t, a, b) => clamp((t - a)/((b - a) || 1e-6));
const backOut = u => { u = clamp(u); return 1 + 2.7*Math.pow(u - 1, 3) + 1.7*Math.pow(u - 1, 2); };
const popIn = (t, a, d) => backOut((t - a)/d), bump = (t, a, d) => Math.sin(clamp((t - a)/d)*Math.PI);
const opn = (t, a, da, b, db) => tin(t, a, a + da)*(1 - tin(t, b, b + db));
const U = () => window.D3S, I = () => window.TB3UI, lab = (...a) => U().label(...a);
const key = (t, f, e) => [t, f[0], f[1], f[2], e];
const P2 = (cm, p) => [W/2 + cm.sx + (p[0] - cm.x)*cm.z, H/2 + cm.sy + (p[1] - cm.y)*cm.z];
const WHITE = {pal: [[0, '#FFFFFF'], [1, '#E3ECF6']]}, RED = {pal: [[0, '#FF7A66'], [1, '#E2241A']]}, BLUE = {pal: [[0, '#D8ECFF'], [1, '#6FB4FF']]};

// ---------------------------------------------------------------- the transformation through the video
function stepper(t, ts, vals){ let v = vals[0]; for (let i = 0; i < ts.length; i++) if (t >= ts[i]) v = lerp(vals[i], vals[i + 1], clamp(popIn(t, ts[i], .26), 0, 1.1)); return v; }
function stateAt(t){
  const g = stepper(t, [A('grows'), A('thirty'), A('thousand'), A('times'), A('heavier')], [0, .3, .52, .7, .86, 1]);
  const st = {g: Math.min(1.04, g), legs: ease(tin(t, A('stands'), A('legs') + .3)), teeth: stepper(t, [A('grows3'), A('jagged'), A('blades')], [0, .4, .75, 1]), head: ease(tin(t, A('open'), A('wider') + .25))};
  st.teeth = Math.min(1, st.teeth);
  st.cg = ease(tin(t, A('lab1'), A('lab1') + .55)); st.cl = ease(tin(t, A('lab2'), A('lab2') + .5)); st.ct = ease(tin(t, A('lab3'), A('lab3') + .5)); st.ch = st.head;
  const p = .85 + .15*Math.sin(t*9);
  st.hl = {g: opn(t, A('so1') - .05, .2, A('lab1') + .2, .4)*p, legs: opn(t, A('so2') - .05, .2, A('lab2') + .2, .4)*p, teeth: opn(t, A('so3') - .05, .2, A('lab3') + .2, .4)*p, head: opn(t, A('so4') - .05, .2, A('lab4') + .2, .4)*p};
  return st; }
const FIN = () => ({...T.STATE(4), hl: {}}), GK = () => ({...T.STATE(0), hl: {}});
const SZ = st => T.sizePx(st);
// a camera that frames a box given in body lengths around the animal at x (dir 1): u = along, v = up
const bx = (st, u0, u1, v1, frac = .6, sy = 1090, x = 0) => { const s = SZ(st); return fit(x + u0*s, x + u1*s, -v1*s, .05*s, frac, sy); };
function frame(c, t, cm, fn, o = {}){ c.save(); apply(c, cm); T.jura(c, cm, t, o); fn(cm.z); c.restore(); }
const bg = (c, t, cm, o = {}) => { c.save(); apply(c, cm); T.jura(c, cm, t, o); c.restore(); };
// an animal drawn in screen px: the gecko-sized dino with body length `len` px on a scene that is itself in screen px
function big(c, x, y, len, st, o = {}, camz = 1){ const k = len/SZ(st); c.save(); c.translate(x, y); c.scale(k, k); T.dino(c, 0, 0, st, {...o, z: k*camz}); c.restore(); }
function bigStego(c, x, y, len, o = {}, camz = 1){ const k = len/T.STEGO; T.stego(c, x, y, k, {...o, z: camz}); }
const lines = (c, t, a, n = 9, col = '255,255,255') => { if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = `rgba(${col},${a})`; c.lineCap = 'round'; for (let i = 0; i < n; i++){ const x = (i*137 + 60) % W, y = ((t*3400 + i*611) % 2600) - 400; c.lineWidth = 6 + (i % 3)*4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 260); c.stroke(); } c.restore(); };
const run = (c, t, a) => { if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 8; i++){ const yy = 560 + i*130, xx = ((t*2600 + i*317) % 1500) - 200; c.beginPath(); c.moveTo(W - xx, yy); c.lineTo(W - xx - 190, yy); c.stroke(); } c.restore(); };
const floorCracks = (c, x, y, s, a) => { if (a <= 0) return; c.save(); c.translate(x, y); c.scale(s, s*.36); c.globalAlpha = clamp(a); c.strokeStyle = 'rgba(70,30,16,.8)'; c.lineWidth = 10; c.lineCap = c.lineJoin = 'round'; for (const p of [[[0, 0], [-90, -30], [-170, 30], [-300, 0]], [[0, 0], [90, 50], [190, 10], [310, 60]], [[0, 0], [-40, 100], [-130, 150]], [[0, 0], [40, -90], [140, -130]], [[0, 0], [60, 130], [30, 220]], [[0, 0], [-70, -110], [-180, -140]]]){ c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); } c.restore(); };

// =====================================================================================================
//  0 – Problem: the gecko on the rug at home; a Stegosaurus falls into the living room. The gecko bites its leg: nothing. The Allosaurus, fully
//  formed, rams it out of the room; on "this" a mad zoom into its mouth and a VHS rewind back to the small gecko
// =====================================================================================================
const LAND = .75, SY = 1330, GX = 560, GYY = 1650, GL = 740;
const RAM = () => A('it0') - .03, RW = () => A('this0') + CH, CH = .56;   // the Allosaurus rams the Stegosaurus out of the room; the picture rewinds
const BITE = [585, 1262];                                       // where the gecko hangs from the Stegosaurus' front leg
function home(c, t, camz, o = {}){ // the room, the falling Stegosaurus, the gecko and the Allosaurus, in screen px
  const tR = RAM(), tI = tR + .07, tJ = A('stego0'), tB = tJ + .2, tF = tR - .36, T0 = .32, by = (t >= LAND ? SY : 640 + (SY - 640)*((t + T0)**2 - T0**2)/((LAND + T0)**2 - T0**2)) - (o.lift || 0);
  T.room(c, t); const sh = clamp((by - 640)/690), dI = Math.max(0, t - tI);
  if (t >= LAND) floorCracks(c, 540, SY + 14, 1.35, tin(t, LAND, LAND + .06));
  if (dI < .5 && by > -300){ const x = 540 + dI*3300, y = by - 1500*dI + 2200*dI*dI, kick = bump(t, tF - .06, .3);
    if (!dI){ c.fillStyle = `rgba(60,24,10,${lerp(.1, .3, sh)})`; c.beginPath(); c.ellipse(540, SY + 4, lerp(180, 430, sh), lerp(18, 40, sh), 0, 0, TAU); c.fill(); }
    c.save(); c.translate(x, y - 250); c.rotate(t < LAND ? -.3*(1 - sh)**1.2 : dI*3.4); c.translate(-x, -(y - 250));
    bigStego(c, x, y, 960, {t, dir: 1, wide: t < 1.05 || dI > 0, noShadow: true, sq: bump(t, LAND, .2) + .5*bump(t, tI - .02, .15), tail: t < LAND ? .35 : .16*Math.sin(t*6)*tin(t, 1.2, 1.4), neck: t < LAND ? .8 : lerp(.8, .1, tin(t, 1.0, 1.3)), ph: 1.2 + 1.6*kick, walk: .8*kick, look: t > tB && !dI ? [-.7, .75] : [.3, .5]}, camz); c.restore(); }
  // the Allosaurus, already formed, charges in from the left
  if (t > tR - .1){ const u = easeOut(tin(t, tR - .1, tR + .2)), ax = lerp(-1050, 440, u); if (t > tI) floorCracks(c, 560, SY + 14, 1.7, 1);
    big(c, ax, SY + 10, 960, FIN(), {t, gape: o.gape ?? (.15 + .8*(1 - ease(tin(t, tR + .25, tR + .5))) + .3*Math.sin(t*3)*tin(t, tR + .5, tR + .6)), pitch: lerp(6, -4, tin(t, tI, tI + .25)), dip: .16*(1 - tin(t, tI, tI + .3)), look: [.3, .7], arm: .8, ph: t*20, walk: 1 - tin(t, tR + .08, tR + .2)}, camz); }
  // the gecko: looks up, jumps at the crash, crouches ("hunt"), leaps at the Stegosaurus' leg and bites; it doesn't even notice, and kicks it away
  const hunt = ease(tin(t, .95, 1.2))*(1 - tin(t, tF, tF + .1)), lp = ease(tin(t, tJ - .04, tB)), bk = tin(t, tF, tR + .04), on = t < tF ? lp : 1 - bk, arc = bump(t, tJ - .04, .24)*150 + Math.sin(bk*Math.PI)*330*(t >= tF ? 1 : 0);
  const jy = (t > LAND && t < LAND + .3 ? Math.sin((t - LAND)/.3*Math.PI)*170 : 0) + (t > tI && t < tI + .36 ? Math.sin((t - tI)/.36*Math.PI)*130 : 0), hang = on > .98 ? 1 : 0;
  const len = lerp(GL, 330, on), x = lerp(GX, BITE[0], on), y = lerp(GYY, BITE[1], on) - arc - jy, rot = -.34*on + (t >= tF ? -bk*TAU*1 : 0) + hang*.09*Math.sin(t*26);
  if (on < .02){ c.fillStyle = 'rgba(60,24,10,.25)'; c.beginPath(); c.ellipse(GX, GYY + 6, jy > 4 ? 230 : 290, 20, 0, 0, TAU); c.fill(); }
  c.save(); c.translate(x, y - len*.08); c.rotate(rot); big(c, 0, len*.08, len, GK(), {t, pitch: -20*(1 - hunt)*(1 - on), look: hang ? [.4, .1] : [.35, -.75*(1 - hunt)], angry: Math.max(hunt, on), gape: .55*bump(t, tJ - .04, .26) + .12*hang, sag: .7*hunt*(1 - on), tail: .35*Math.sin(t*16)*hunt, pupil: t < LAND || t > tF ? .62 : .42, noShadow: true}, camz); c.restore();
  return {by}; }
const streaks = (c, y0) => { c.save(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; for (let i = 0; i < 12; i++){ c.lineWidth = 6 + (i % 3)*4; const x = 130 + i*76, y = y0 - 470 - ((i*97) % 210); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 190); c.stroke(); } c.restore(); };
S.a2Open = (c, t) => { const tR = RAM(), tI = tR + .07, tC = A('this0'), tW = RW(), tE = A('p1'), tJ = A('stego0');
  if (t >= tW){ // VHS rewind: everything undoes itself until the gecko is alone and small again
    const u = tin(t, tW, tE - .02), b = lerp(tC, 0, ease(u*1.12)), lift = 1500*tin(u, .72, .95); const C = {x: 540, y: lerp(1080, 1020, u), z: 1.02, sx: 0, sy: 0}; c.save(); apply(c, C); home(c, b, C.z, {lift}); c.restore(); FX.vhsRewind(c, t, 1 - .5*tin(u, .85, 1), {y: 560, size: 66}); U().vig(c, .22); return; }
  if (t >= tC){ // "THIS": the camera goes mad, jolt by jolt, and ends inside its mouth
    const g = lerp(.5, 1.25, ease(tin(t, tC, tC + .26))), k = 960/SZ(FIN()), P = T.pts(FIN(), 0, 0, {t, gape: g, pitch: -4}), at = p => [440 + p[0]*k, SY + 10 + p[1]*k], E = at(P.eye), N = at(P.snout), J = at(P.joint), Q = at(P.chin), D = [lerp(J[0], (N[0] + Q[0])/2, .5), lerp(J[1], (N[1] + Q[1])/2, .5)];
    const K = [[0, 540, 1075, 1.17, 0], [.05, E[0] - 30, E[1] + 60, 2.0, -.17], [.11, N[0] - 60, N[1] + 40, 1.55, .15], [.17, E[0], E[1], 4.2, -.1], [.23, N[0] - 90, N[1] + 110, 2.3, .2], [.28, D[0] + 20, D[1], 3.4, -.14], [.36, D[0], D[1], 10, .05]], d = (t - tC)*.36/CH; let i = 1; while (i < K.length - 1 && d > K[i][0]) i++;
    const a = K[i - 1], b = K[i], u = easeOut(tin(d, a[0], b[0])), C = {x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)), sx: Math.sin(d*131)*20, sy: Math.cos(d*113)*20}, rot = lerp(a[4], b[4], u);
    c.save(); c.translate(W/2, H/2); c.rotate(rot); c.translate(-W/2, -H/2); apply(c, C); home(c, t, C.z, {gape: g}); c.restore(); radial(c, t, .6); U().vig(c, .3); return; }
  const C = camAt(t, [[0, 540, 1010, 1.03], [LAND, 540, 1060, 1.12, 'i'], [.95, 540, 1110, 1.16, 'o'], [1.2, GX + 90, 1480, 1.5, 'o'], [tJ - .04, GX + 90, 1475, 1.54], [tJ + .2, 740, 1160, 1.42, 'o'], [tR - .36, 735, 1165, 1.56], [tR - .02, 560, 1120, 1.1], [tR + .3, 540, 1090, 1.1], [tC, 540, 1075, 1.17]],
    {p: [[LAND, .12], [tJ + .2, .05], [tI, .1]], sh: [[LAND, 38], [tI, 52]]});
  c.save(); apply(c, C); const h = home(c, t, C.z); if (t < LAND) streaks(c, h.by); c.restore();
  { const q = P2(C, [540, SY]); I().dust(c, q[0], q[1], t, LAND, 640*C.z, 5); const q2 = P2(C, [500, SY]); I().dust(c, q2[0], q2[1], t, tI, 700*C.z, 8); U().burst(c, q2[0] + 120, q2[1] - 330, t, tI, 330, '255,250,220', 16); }
  if (t > LAND && t < LAND + .5){ const e = P2(C, [GX + 240, GYY - 150]); lab(c, '!', e[0] + 60, e[1] - 120, 170, tin(t, LAND, LAND + .12)*(1 - tin(t, LAND + .4, LAND + .5)), WHITE); }
  if (t > tJ + .3 && t < tR - .38){ const e = P2(C, [1010, 960]); lab(c, '?', e[0], e[1], 170, tin(t, tJ + .32, tJ + .46), WHITE); }
  U().vig(c, .22); U().flash(c, t, LAND, .35, .18); U().flash(c, t, tI, .5, .16);
};
// white lines rushing in from the edges
function radial(c, t, a){ c.save(); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineCap = 'round'; for (let i = 0; i < 18; i++){ const g = i/18*TAU + Math.floor(t*30)*.7, r0 = 700 + ((i*173) % 260); c.lineWidth = 6 + (i % 3)*5; c.beginPath(); c.moveTo(W/2 + Math.cos(g)*r0, H/2 + Math.sin(g)*r0*1.25); c.lineTo(W/2 + Math.cos(g)*1300, H/2 + Math.sin(g)*1300*1.25); c.stroke(); } c.restore(); }

// =====================================================================================================
//  PROBLEM 1  "a stegosaurus weighs as much as a rhino. So your gecko grows thirty thousand times heavier… GIANT MODE"
// =====================================================================================================
S.a2P1 = (c, t) => { const tB = A('a1') - .05;
  if (t < tB){ // out in the Jurassic: the gecko, tiny; a huge foot comes down beside it
    const st = GK(), s = SZ(st), hit = A('one') + .05, C = camAt(t, [[A('p1'), 8, -34, 13], [tB, 10, -38, 11.5]], {sh: [[hit, 26]], p: [[hit, .07]]}), fy = lerp(-150, 0, easeIn(tin(t, hit - .3, hit)));
    frame(c, t, C, z => { T.dino(c, -16, 0, st, {t, z, look: [.6, -.8], pitch: -18, pupil: .62});
      c.save(); c.translate(38, fy); const w = 30; c.beginPath(); c.moveTo(-w*.55, -230); c.lineTo(-w*.5, -6); c.quadraticCurveTo(-w*.5, 0, -w*.35, 0); c.lineTo(w*.5, 0); c.quadraticCurveTo(w*.62, 0, w*.6, -8); c.lineTo(w*.66, -230); c.closePath(); c.fillStyle = T.CS.leg; c.fill(); T.st(c, 7/z); c.strokeStyle = 'rgba(40,70,30,.4)'; c.lineWidth = 6/z; for (let i = 0; i < 9; i++){ c.beginPath(); c.moveTo(-w*.35, -18 - i*9); c.quadraticCurveTo(0, -13 - i*9, w*.42, -18 - i*9); c.stroke(); }
      for (const k of [-.3, .08, .44]){ c.beginPath(); c.ellipse(w*k, -4.4, w*.19, 5, 0, 0, TAU); c.fillStyle = '#E9DDB4'; c.fill(); T.st(c, 6/z); } c.restore(); });
    const q = P2(C, [38, 0]); I().dust(c, q[0], q[1], t, hit, 420, 5); return; }
  // the balance: the Stegosaurus tips it, then a rhino lands on the other pan and it levels
  const C = camAt(t, [[tB, 540, 960, 1.02], [A('so1'), 540, 960, 1.1]], {p: [[A('weighs'), .05], [A('rhino'), .08]], sh: [[A('weighs'), 14], [A('rhino') + .1, 22]]});
  bg(c, t, {x: 0, y: -440, z: 1.05, sx: 0, sy: 0}); c.save(); apply(c, C);
  const tR = A('rhino') + .1, d1 = ease(tin(t, A('weighs') - .1, A('weighs') + .15)), lv = tin(t, tR, tR + .5), a = t < tR ? -.2*d1 : -.2*Math.cos(lv*Math.PI*1.5)*Math.exp(-lv*3)*(lv < 1 ? 1 : 0);
  const wx = 285;
  T.balance(c, 540, 900, wx, a, (x, y) => { const f = lerp(-900, 0, easeIn(tin(t, A('stego1') - .25, A('stego1') + .12))); T.stego(c, x + 14, y + f, 410/T.STEGO, {t, z: C.z, wide: false, noShadow: true, tail: .1*Math.sin(t*4)}); },
    (x, y) => { if (t < A('as2') - .1) { const u = tin(t, A('as1'), A('as1') + .25); lab(c, '?', x, y - 110, 210, u, WHITE); } else { const f = lerp(-1000, 0, easeIn(tin(t, A('as2') - .1, tR))); T.rhino(c, x, y + f, .92, {t, dir: -1}); } });
  c.restore(); if (t > tR){ lab(c, '=', 540, 760, 230, tin(t, tR, tR + .22)); } };

const nice = v => v < 100 ? Math.round(v) : v < 1000 ? Math.round(v/10)*10 : Math.round(v/100)*100;
S.a2Grow = (c, t) => { const st = stateAt(t), s = SZ(st), G = 14*0;
  const C = camAt(t, tt => { const q = stateAt(tt - .06), sz = SZ(q), w = Math.max(.62, 1); return fit(-sz*.62*w, sz*.58*w, -sz*.62, sz*.05, .42, 1130); }, {p: [[A('grows'), .05], [A('thirty'), .05], [A('thousand'), .06], [A('times'), .06], [A('heavier'), .08]], sh: [[A('thousand'), 10], [A('times'), 14], [A('heavier'), 24]]});
  frame(c, t, C, z => { if (st.g > .8) T.stego(c, -s*.1 - 480, -6, 1, {t, z, wide: true, neck: .4}); T.dino(c, 0, 0, st, {t, z, look: [.3, -.5], pupil: .5, sag: .2}); });
  const ks = [0, .25, .45, .65, .83, 1]; let k = 0; ['grows', 'thirty', 'thousand', 'times', 'heavier'].forEach((w, i) => { if (t >= A(w)) k = lerp(ks[i], ks[i + 1], easeOut(tin(t, A(w), A(w) + .24))); }); lab(c, '×' + (k > .995 ? '30,000' : nice(Math.pow(30000, clamp(k))).toLocaleString('en-US')), 540, 640, k > .995 ? 230 : 180, tin(t, A('grows') - .05, A('grows') + .15)*(1), {rot: -.03});
  const q = P2(C, [0, 0]); I().dust(c, q[0], q[1], t, A('heavier') + .03, 620, 6); };
S.a2Giant = (c, t) => { const st = stateAt(t), s = SZ(st); // GIANT MODE: low hero shot, the Stegosaurus behind backs away
  const C = camAt(t, [key(A('lab1'), bx(st, -.28, .56, .5, .5, 1130)), key(A('but1'), bx(st, -.22, .56, .46, .5, 1130))], {p: [[A('giant'), .08]], sh: [[A('giant'), 14]]});
  frame(c, t, C, z => { T.dino(c, 0, 0, st, {t, z, look: [.5, .1], gape: .42*bump(t, A('giant') - .05, .75), pitch: -10*bump(t, A('giant') - .05, .9), sag: .2}); });
  U().sparks(c, 540, 900, t, A('giant'), 14, 420); };

// =====================================================================================================
//  PROBLEM 2  "but its belly drags on the ground. It's like a truck on roller skates. So it stands on two legs, with a giant tail… SEESAW"
// =====================================================================================================
S.a2Belly = (c, t) => { const t0 = A('but1'), st = stateAt(t), s = SZ(st), x = (t - t0)*s*.1, u = tin(t, t0, A('belly'));
  const C = camAt(t, tt => { const xx = (tt - t0)*s*.1, f = kf(tt, [key(t0, bx(st, -.56, .52, .4, .5, 1120)), key(A('belly') - .05, bx(st, -.56, .52, .4, .5, 1120)), key(A('belly') + .22, bx(st, -.2, .24, .22, .4, 1130), 'o'), key(A('its1'), bx(st, -.18, .22, .2, .4, 1130))]); return [f[0] + xx, f[1], f[2]]; }, {p: [[A('drags'), .05]], sh: [[A('drags'), 9], [A('ground'), 9]]});
  frame(c, t, C, z => { c.strokeStyle = 'rgba(70,50,20,.5)'; c.lineWidth = s*.02; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s*.5, s*.006); c.lineTo(x - s*.05, s*.006); c.stroke(); T.dino(c, x, 0, st, {t, z, sag: 1, walk: 1, ph: t*9, look: [.1, .7], blink: .35, pitch: 8}); });
  const q = P2(C, [x - s*.03, 0]); for (let i = 0; i < 4; i++) I().dust(c, q[0] - 60 - i*30, q[1] + 6, t, A('belly') + .1 + i*.3, 300, 4 + i);
  c.save(); c.strokeStyle = '#FF4A3D'; c.lineWidth = 16; c.lineCap = 'round'; const a = tin(t, A('belly') + .1, A('belly') + .35); if (a > 0){ const p1 = P2(C, [x - s*.13, -s*.004]), p2 = P2(C, [x + s*.13, -s*.004]); c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(lerp(p1[0], p2[0], a), p1[1]); c.stroke(); } c.restore(); };
const gag = (name, tIn, tPop, dino, fn, tEnd) => { S[name] = (c, t) => { const st = stateAt(t), C = camAt(t, [key(tIn(), dino(st)), key(tEnd(), dino(st).map((v, i) => i === 2 ? v*1.05 : v))]); frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, sag: 1 - st.legs, look: [.2, -.7], pitch: st.legs > .5 ? -6 : -10})); U().shade(c, .3*tin(t, tIn(), tIn() + .15)); const u = tin(t, tPop() - .22, tPop() + .02), pul = 1 + .03*Math.sin(t*5); U().inset(c, W/2, 800, 350*pul, u, (g, R) => fn(g, R, t)); }; };
gag('a2Truck', () => A('its1'), () => A('truck'), st => bx(st, -.6, .56, .4, .42, 1500), (g, R, t) => T.iconTruck(g, R, t), () => A('so2'));
S.a2Stand = (c, t) => { const st = stateAt(t), F = {...T.STATE(2)}, s = SZ(F), tT = A('tail') - .25, tB = A('balance') - .1;
  const sway = t > tB ? Math.sin((t - tB)*7)*.17*Math.exp(-(t - tB)*1.1) : 0, tl = -.5*(1 - ease(tin(t, A('stands'), tT)))*st.legs + .3*bump(t, tT, .5);
  const C = camAt(t, [key(A('so2'), bx(F, -.4, .5, .5, .5, 1130)), key(A('legs') + .1, bx(F, -.36, .5, .66, .5, 1120), 'o'), key(tT - .05, bx(F, -.34, .5, .66, .5, 1120)), key(tT + .3, bx(F, -.66, .52, .66, .5, 1120), 'o'), key(A('lab2'), bx(F, -.64, .52, .66, .5, 1120))], {p: [[A('two'), .06], [A('legs'), .08], [A('giant2'), .05], [A('tail'), .07]], sh: [[A('legs') + .2, 18]]});
  frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, sag: 1 - tin(t, A('stands'), A('two')), tail: tl, dip: sway, look: [.3, -.1], pitch: -6, arm: .5}));
  const q = P2(C, [0, 0]); I().dust(c, q[0], q[1], t, A('legs') + .2, 420, 5);
  if (t > tT){ const P = T.pts(st, 0, 0, {t, tail: tl, dip: sway}), a = P2(C, P.tail), h = P2(C, P.hip), u = tin(t, A('giant2'), A('tail') + .1); c.save(); c.strokeStyle = '#FFD45A'; c.lineWidth = 13; c.setLineDash([30, 22]); c.lineCap = 'round'; c.beginPath(); c.moveTo(h[0] - 60, h[1] - 190); c.quadraticCurveTo(lerp(h[0], a[0], .5), h[1] - 230, lerp(h[0] - 60, a[0], u), lerp(h[1] - 190, a[1] - 90, u)); c.stroke(); c.restore(); } };
S.a2Seesaw = (c, t) => { const st = stateAt(t), s = SZ(st), t0 = A('lab2'), a = Math.sin((t - t0)*6.4)*.15*(1 - .55*tin(t, A('seesaw') + .3, A('thats')));
  const C = camAt(t, [key(t0, bx(st, -.62, .56, .72, .5, 1130)), key(A('thats'), bx(st, -.6, .56, .72, .5, 1130))], {p: [[A('seesaw'), .08]], sh: [[A('seesaw'), 12]]});
  frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, dip: a, look: [.4, 0], pitch: -4, gape: .3*bump(t, A('seesaw'), .6)}));
  // the seesaw: a plank along its back line, a pivot at the hips
  const P = T.pts(st, 0, 0, {t}), h = P2(C, P.hip), u = tin(t, t0 + .1, t0 + .4), L = 470*u, dx = Math.cos(a)*L, dy = Math.sin(a)*L, y = h[1] - 455; c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(h[0] - dx, y - dy); c.lineTo(h[0] + dx, y + dy); T.st(c, 40); T.st(c, 24, '#FFC93C'); if (u > .5){ c.beginPath(); c.moveTo(h[0], y + 14); c.lineTo(h[0] + 46, y + 92); c.lineTo(h[0] - 46, y + 92); c.closePath(); T.st(c, 15); c.fillStyle = '#FF7A2E'; c.fill(); } c.restore(); };
S.a2Half = (c, t) => { const st = stateAt(t), C = camAt(t, [key(A('thats'), bx(st, -.62, .56, .72, .5, 1190)), key(A('but2'), bx(st, -.58, .56, .72, .52, 1190))]);
  frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, look: [.3, 0], ph: (t - A('thats'))*7, walk: .35}));
  I().pbar(c, W/2, 580, .5*easeOut(tin(t, A('half'), A('dinosaur') + .3)), tin(t, A('thats') + .02, A('thats') + .25)); };

// =====================================================================================================
//  PROBLEM 3  "but its teeth are tiny. It's like cutting steak with a toothpick. So it grows jagged blades… STEAK KNIVES"
// =====================================================================================================
const headBox = (st, frac, sy, o = {}, pad = 1) => { const P = T.pts(st, 0, 0, o), L = P.G.hl*P.s, a = P.joint; return fit(a[0] - L*.32*pad, a[0] + L*1.2*pad, a[1] - L*.62*pad, a[1] + L*.62*pad, frac, sy); };
S.a2Tiny = (c, t) => { const st = stateAt(t), g = .62*ease(tin(t, A('teeth') - .2, A('teeth') + .05)), C = camAt(t, [key(A('but2'), headBox(st, .4, 1080)), key(A('teeth') + .15, headBox(st, .5, 1080, {}, .9), 'o'), key(A('its2'), headBox(st, .5, 1080, {}, .84))], {p: [[A('teeth'), .07], [A('tiny'), .06]]});
  frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, gape: g, look: [.3, .5], pupil: .5}));
  const P = T.pts(st, 0, 0, {t, gape: g}), q = P2(C, P.mouth); if (t > A('tiny') - .05){ c.save(); c.strokeStyle = '#FF3B2A'; c.lineWidth = 14; const u = tin(t, A('tiny') - .05, A('tiny') + .2); c.beginPath(); c.ellipse(q[0] + 150, q[1] - 10, 235, 285, .1, -.6, -.6 + TAU*u); c.stroke(); c.restore(); } };
gag('a2Steak', () => A('its2'), () => A('steak'), st => bx(st, -.4, .56, .66, .42, 1560), (g, R, t) => T.iconSteak(g, R, t, A('toothpick') + .18), () => A('so3'));
S.a2Blades = (c, t) => { const st = stateAt(t), tM = A('and3') - .03;
  if (t < tM){ const F = {...T.STATE(3)}, g = .5 + .12*Math.sin(t*3), C = camAt(t, [key(A('so3'), headBox(F, .42, 1080)), key(tM, headBox(F, .5, 1080, {}, .86))], {p: [[A('grows3'), .06], [A('jagged'), .07], [A('blades'), .09]], sh: [[A('blades'), 14]]});
    frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, gape: g, look: [.4, .3], pitch: -4})); const P = T.pts(st, 0, 0, {t, gape: g}), q = P2(C, P.mouth); U().sparks(c, q[0], q[1], t, A('blades'), 16, 330); return; }
  // very close on the gum: three saw-edged teeth; the middle one snaps, and a new one pushes out
  const C = camAt(t, [[tM, 540, 960, 1.0], [A('lab3'), 540, 975, 1.1]], {sh: [[A('broken'), 26]], p: [[A('broken'), .08], [A('back3'), .08]]}); c.save(); apply(c, C);
  c.fillStyle = T.lgv(c, 0, 1920, '#3A0B1C', '#7A1B34'); c.fillRect(-300, -300, 1700, 2600); c.fillStyle = '#E2586E'; c.beginPath(); c.moveTo(-300, 1660); c.quadraticCurveTo(540, 1440, 1400, 1660); c.lineTo(1400, 2300); c.lineTo(-300, 2300); c.closePath(); c.fill(); T.st(c, 14, '#8A1F38');
  const tooth = (x, y, h, w) => { const L = [], R = [], n = 15; for (let i = 0; i <= n; i++){ const u = i/n, cx = x - Math.pow(u, 1.8)*w*.62, hw = w*.5*(1 - Math.pow(u, 1.7)*.97); L.push([cx - hw, y + h*u]); R.push([cx + hw, y + h*u]); } c.beginPath(); c.moveTo(...L[0]); L.forEach((p, i) => { c.lineTo(...p); if (i < n && i > 1) c.lineTo(p[0] - 15, p[1] + h/n*.7); }); R.reverse().forEach((p, i) => { c.lineTo(...p); if (i < n - 2 && i > 0) c.lineTo(p[0] + 15, p[1] - h/n*.35); }); c.closePath(); T.st(c, 16); const g = c.createLinearGradient(x - w*.6, 0, x + w*.5, 0); g.addColorStop(0, '#E6CFA0'); g.addColorStop(.45, '#FFFDF2'); g.addColorStop(1, '#F0DDB4'); c.fillStyle = g; c.fill(); };
  tooth(150, 700, 640, 250); tooth(930, 700, 600, 250);
  const tb = A('broken'), k = tin(t, tb, tb + .5), nw = backOut(tin(t, A('grow3') - .02, A('back3') + .16));
  if (t < tb) tooth(540, 700, 690, 280); else { if (nw > 0) { c.save(); c.shadowColor = 'rgba(255,170,60,.9)'; c.shadowBlur = 60; tooth(540, 700, 690*Math.max(.05, nw), 280*(.6 + .4*nw)); c.restore(); } else { c.save(); c.beginPath(); c.rect(0, 600, 1080, 180); c.clip(); tooth(540, 700, 690, 280); c.restore(); }
    c.save(); c.translate(540 + 260*k, 700 + 1500*k*k); c.rotate(k*2.2); c.translate(-540, -700); if (k < 1) tooth(540, 740, 640, 270); c.restore(); }
  c.fillStyle = '#F0788A'; c.beginPath(); c.moveTo(-300, 420); c.lineTo(1400, 420); c.lineTo(1400, 740); for (const x of [930, 540, 150]) { c.quadraticCurveTo(x + 195, 820, x + 130, 750); c.quadraticCurveTo(x, 690, x - 130, 750); } c.quadraticCurveTo(-60, 800, -300, 740); c.closePath(); T.st(c, 14, '#8A1F38'); c.fill(); c.fillStyle = T.CA.side; c.fillRect(-300, -400, 1700, 900); c.fillStyle = T.CM.side; c.fillRect(-300, -400, 1700, 900); c.strokeStyle = T.INK; c.lineWidth = 16; c.beginPath(); c.moveTo(-300, 500); c.lineTo(1400, 500); c.stroke(); for (const [x, y, r] of [[120, 420, 40], [430, 330, 54], [760, 440, 44], [990, 300, 50], [250, 200, 46], [620, 170, 40]]) T.spot(c, [x, y], r, .3, T.CM.spot, .9);
  c.restore(); const q = P2(C, [540, 800]); U().burst(c, q[0], q[1], t, tb, 200, '255,240,190', 14); if (t > A('back3')) U().sparks(c, q[0], q[1] + 250, t, A('back3') + .1, 14, 320); };
S.a2Knives = (c, t) => { const st = stateAt(t), g = .15 + .8*opn(t, A('steakK') - .12, .14, A('knives') + .28, .1), C = camAt(t, [key(A('lab3'), headBox(st, .42, 1090)), key(A('but3'), headBox(st, .48, 1090, {}, .92))], {p: [[A('steakK'), .09], [A('knives') + .36, .05]], sh: [[A('steakK'), 16], [A('knives') + .36, 14]]});
  frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, gape: g, look: [.5, .2], pitch: -8})); const P = T.pts(st, 0, 0, {t, gape: g}), q = P2(C, P.snout); U().sparks(c, q[0] - 90, q[1] + 60, t, A('steakK') + .06, 16, 340); };

// =====================================================================================================
//  PROBLEM 4  "but its bite is weak. It's like an axe with no swing. So its jaws open wider than a T. rex's, and its whole head slams down… GUILLOTINE"
// =====================================================================================================
S.a2Weak = (c, t) => { const st = stateAt(t), s = SZ(st), tb = A('bite'), chew = t > tb - .06 ? .1 + .13*Math.abs(Math.sin((t - tb)*12)) : .55, pose = {gape: chew, dip: .2, neck: -22, look: [.6, .1], pitch: 4};
  const P = T.pts(st, 0, 0, {...pose, t}), sx = P.mouth[0] + 1120*.24, C = camAt(t, [[A('but3'), ...fit(-s*.1, sx + 560, -s*.78, s*.05, .5, 1130)], [A('its3'), ...fit(-s*.02, sx + 520, -s*.76, s*.05, .5, 1130)]], {p: [[tb, .06], [A('weak'), .06]]});
  frame(c, t, C, z => { T.stego(c, sx, 0, 1.0, {t, z, dir: -1, look: [-.5, -.7], neck: -.2, tail: .15*Math.sin(t*3)}); T.dino(c, 0, 0, st, {t, z, ...pose}); });
  // the bite meter: a low, red bar
  const u = tin(t, tb - .2, tb), v = .17 + .03*Math.sin(t*14); if (u > 0){ c.save(); c.translate(540, 560); const k = .4 + .6*backOut(u); c.scale(k, k); c.beginPath(); c.roundRect(-330, -46, 660, 92, 46); T.st(c, 18); c.fillStyle = '#FFFFFF'; c.fill(); c.save(); c.beginPath(); c.roundRect(-318, -34, 636, 68, 34); c.clip(); c.fillStyle = '#E6E9F0'; c.fillRect(-330, -46, 660, 92); c.fillStyle = '#FF3B2A'; c.fillRect(-330, -46, 660*lerp(.9, v, easeOut(tin(t, tb, A('weak') + .05))), 92); c.restore(); c.restore(); lab(c, 'BITE', 540, 690, 100, u, WHITE); } };
gag('a2Axe', () => A('its3'), () => A('axe'), st => bx(st, -.4, .56, .66, .42, 1560), (g, R, t) => T.iconAxe(g, R, t, A('swing') - .05), () => A('so4'));
S.a2Jaw = (c, t) => { const st = stateAt(t), tR = A('than') - .05, op = ease(tin(t, A('jaws'), A('wider') + .15)), G1 = 1.42*op, tE = A('and4');
  if (t < tR){ const F = FIN(), o = {gape: G1, look: [.3, -.2], pitch: 4}, C = camAt(t, [key(A('so4'), headBox(F, .46, 1080, {}, 1.02)), key(tR, headBox(F, .46, 1110, {}, 1.12))], {p: [[A('open'), .06], [A('wider'), .08]], sh: [[A('wider') + .1, 14]]});
    frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, ...o})); arc(c, C, T.pts(st, 0, 0, {t, ...o}), G1, op, '#FFD45A', 1); return; }
  // side by side: Allosaurus above, T. rex below
  const k = easeOut(tin(t, tR, tR + .22)), rx = 1.1*ease(tin(t, A('tee') - .1, A('rex') + .1)); c.save();
  const panel = (y0, y1, col, dyno, gape, o, clr, txt, dx, tk) => { c.save(); c.beginPath(); c.rect(0, y0, W, y1 - y0); c.clip(); c.fillStyle = T.lgv(c, y0, y1, col[0], col[1]); c.fillRect(0, y0, W, y1 - y0); c.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 12; i++){ c.save(); c.translate(430, (y0 + y1)/2); c.rotate(i*TAU/12 + t*.12); c.beginPath(); c.moveTo(0, 0); c.lineTo(1300, -120); c.lineTo(1300, 120); c.closePath(); c.fill(); c.restore(); }
    const F = {...dyno, hl: {}}, P = T.pts(F, 0, 0, {t}), L = P.G.hl*P.s, z = 500/L, cy = (y0 + y1)/2 + 70, cm = {x: P.joint[0] + L*.36, y: P.joint[1] - (cy - H/2)/z + L*.02, z, sx: dx, sy: 0}; c.save(); apply(c, cm); T.dino(c, 0, 0, F, {t, z, gape, ...o, noShadow: true}); c.restore(); arc(c, cm, T.pts(F, 0, 0, {t, gape, ...o}), gape, tk, clr, .92); c.restore(); };
  panel(420, 1125, ['#FFD26A', '#FF9A4A'], T.STATE(4), 1.42, {look: [.3, .2], pitch: 4}, '#1FAE4B', '', 0, 1);
  panel(1125, 1920, ['#7E6BD0', '#4A3A96'], T.STATE(4), rx, {rex: true, look: [.3, .2], pitch: 4}, '#FF4A3D', '', lerp(1100, 0, k), tin(t, A('tee'), A('rex') + .1));
  c.fillStyle = T.INK; c.fillRect(0, 1117, W, 16); c.restore(); { const g = c.createLinearGradient(0, 0, 0, 430); c.fillStyle = '#FFD26A'; c.fillRect(0, 0, W, 421); }
  if (t > A('rex')) lab(c, 'T. REX', 205, 1225, 100, tin(t, A('rex'), A('rex') + .2), WHITE); };
function arc(c, C, P, g, u, col, k){ if (u <= .02) return; const j = P2(C, P.joint), s = P2(C, P.snout), R = Math.hypot(s[0] - j[0], s[1] - j[1])*1.12*k, a0 = Math.atan2(s[1] - j[1], s[0] - j[0]) + .06, a1 = a0 + g*u; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.lineCap = 'round'; c.beginPath(); c.arc(j[0], j[1], R, a0, a1); T.st(c, 34); T.st(c, 20, col); for (const [a, d] of [[a0, 1], [a1, -1]]){ const x = j[0] + Math.cos(a)*R, y = j[1] + Math.sin(a)*R; c.save(); c.translate(x, y); c.rotate(a + (d > 0 ? -Math.PI/2 : Math.PI/2)); c.beginPath(); c.moveTo(-34, -6); c.lineTo(34, -6); c.lineTo(0, -0 - 0 + (-1)*-0 - 0); c.closePath(); c.beginPath(); c.moveTo(-36, 0); c.lineTo(0, 0); c.lineTo(36, 0); T.st(c, 32); T.st(c, 18, col); c.restore(); } c.restore(); }
const SLAM = k => ({dip: lerp(-.3, .62, k), neck: lerp(18, -52, k), pitch: lerp(-10, 14, k), look: [.5, .6]});
// a log the head comes down on; it splits on "down"
function log(c, x, sp, z){ for (const d of [-1, 1]){ c.save(); c.translate(x + d*sp*130, -70 - bumpY(sp)*50); c.rotate(d*sp*.32); c.beginPath(); c.roundRect(d < 0 ? -300 : 0, -70, 300, 140, d < 0 ? [60, 0, 0, 60] : [0, 60, 60, 0]); T.st(c, 13/z); c.fillStyle = T.lgv(c, -70, 70, '#B98050', '#7A4A2A'); c.fill(); c.strokeStyle = 'rgba(70,36,16,.5)'; c.lineWidth = 6/z; for (const y of [-34, 0, 32]){ c.beginPath(); c.moveTo(d*20, y); c.lineTo(d*250, y + 5); c.stroke(); } if (sp > 0){ c.beginPath(); c.moveTo(0, -70); c.lineTo(d*30, -40); c.lineTo(0, -10); c.lineTo(d*34, 24); c.lineTo(0, 70); c.lineTo(-d*4, 70); c.lineTo(-d*4, -70); c.closePath(); c.fillStyle = '#F2CE96'; c.fill(); } c.restore(); } }
const bumpY = u => Math.sin(clamp(u)*Math.PI);
S.a2Slam = (c, t) => { const st = stateAt(t), s = SZ(st), h1 = A('down') + .02, k = t < A('slams') ? 0 : easeIn(tin(t, A('slams') + .08, h1)), up = ease(tin(t, A('and4'), A('head4') + .1)), o = {t, ...(t < A('slams') + .08 ? SLAM(0) : SLAM(k)), gape: lerp(1.25, .12, easeIn(tin(t, h1 - .08, h1 + .04)))}; if (t < A('head4') + .1){ o.dip = -.3*up; o.neck = 18*up; o.pitch = -10*up; }
  const P = T.pts(st, 0, 0, {t, ...SLAM(1)}), lx = P.mouth[0] + s*.02, sp = easeOut(tin(t, h1, h1 + .35)), C = camAt(t, [key(A('and4'), bx(st, -.2, .72, .92, .56, 1100)), key(h1, bx(st, -.12, .72, .86, .56, 1100)), key(A('lab4'), bx(st, -.06, .74, .8, .56, 1110))], {p: [[A('whole'), .04], [h1, .1]], sh: [[h1, 48]]});
  frame(c, t, C, z => { log(c, lx, sp, z); T.dino(c, 0, 0, st, {...o, z}); }); if (t > A('slams') && t < h1) lines(c, t, .7); const q = P2(C, [lx, -60]); I().dust(c, q[0], q[1] + 60, t, h1, 460, 6); I().pow(c, 'CHOP!', q[0] - 330, q[1] - 640, t, h1, 170); U().burst(c, q[0], q[1], t, h1, 240, '255,226,160', 14); U().flash(c, t, h1, .4, .18); };
S.a2Guil = (c, t) => { const st = stateAt(t), tg = A('guillotine'), g = .2 + 1.05*opn(t, tg - .12, .14, tg + .5, .06), C = camAt(t, [key(A('lab4'), headBox(FIN(), .5, 1120, {}, 1.12)), key(A('but4'), headBox(FIN(), .5, 1120, {}, 1.02))], {p: [[tg, .09], [tg + .56, .06]], sh: [[tg, 18], [tg + .56, 22]]});
  frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, gape: g, look: [.5, .1], pitch: -4}), {dusk: .8*tin(t, A('lab4'), A('lab4') + .3)}); if (t > tg) U().sparks(c, 640, 1000, t, tg + .03, 18, 460); U().flash(c, t, tg + .56, .25, .14); };

// =====================================================================================================
//  "But a stegosaurus hits back. And that really happened. This is Allosaurus."
// =====================================================================================================
S.a2Hit = (c, t) => { const st = FIN(), s = SZ(st), hT = A('back4') + .03, wind = ease(tin(t, A('stego4'), A('hits'))), sw = easeIn(tin(t, A('hits') + .02, hT)), kb = easeOut(tin(t, hT, hT + .4)), tail = lerp(0, .55, wind) - 1.0*sw + .5*easeOut(tin(t, hT + .1, hT + .6));
  // the Stegosaurus stands with its back to the Allosaurus, looks over its shoulder and swings its spiked tail
  const ax = lerp(1600, 1190, easeIn(tin(t, A('stego4'), A('hits') + .1))) + 300*kb, C = camAt(t, [[A('but4'), ...fit(-420, 1760, -960, 40, .5, 1130)], [A('hits'), ...fit(-160, 1640, -940, 40, .5, 1130)], [hT, ...fit(100, 1560, -900, 40, .52, 1130), 'i'], [A('and5'), ...fit(240, 1860, -900, 40, .52, 1130)]], {sh: [[hT, 46]], p: [[A('stego4'), .05], [hT, .1]]});
  frame(c, t, C, z => { T.stego(c, -40, 0, 1.12, {t, z, dir: -1, tail, neck: .7, angry: true, look: [-.6, -.3], ph: t*12, walk: .3*sw}); T.dino(c, ax, 0, st, {t, z, dir: -1, gape: lerp(.6, 1.1, kb), dip: -.34*kb, pitch: -18*kb, neck: 16*kb, arm: 1, look: [.3, .4], pupil: t > hT ? .5 : .24, ph: t < hT ? t*13 : 1 + kb*3, walk: t < hT ? .8 : .5*kb}); });
  const q = P2(C, [700, -330]); I().pow(c, 'BAM!', 330, 1500, t, hT, 210, '#FFE14A'); U().burst(c, q[0], q[1], t, hT, 260, '255,240,180', 16); U().flash(c, t, hT, .5, .2); };
S.a2Name = (c, t) => { const st = FIN(), tN = A('this5') - .04; // "And that really happened. This is Allosaurus."
  if (t < tN){ const s = SZ(st), C = camAt(t, [key(A('and5'), headBox(st, .5, 1120, {}, .9)), key(tN, headBox(st, .5, 1120, {}, .8))], {p: [[A('really'), .07]]}); frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, look: [.2, -.1], gape: .12, blink: bump(t, A('that5'), .2)}), {dusk: .5}); lab(c, 'REAL', 540, 1560, 230, tin(t, A('really'), A('really') + .16), {rot: -.08, ...RED}); return; }
  const C = camAt(t, [key(tN, bx(st, -.64, .58, .74, .5, 1080)), key(A('sci'), bx(st, -.6, .57, .74, .5, 1080))], {p: [[A('allo'), .08]], sh: [[A('allo'), 16]]});
  frame(c, t, C, z => T.dino(c, 0, 0, st, {t, z, gape: 1.0*opn(t, A('allo') - .05, .15, A('allo') + .6, .2), pitch: -12*tin(t, A('allo') - .05, A('allo') + .1), arm: .6, look: [.4, 0]})); };

// =====================================================================================================
//  "Scientists found one with a hole in its tail bone, and a stegosaurus spike fits it… The bone was healing. It got away."
// =====================================================================================================
function dig(c, t){ c.fillStyle = T.lgv(c, 0, 1920, '#8FD3EE', '#F8E3B4'); c.fillRect(-400, -400, 1900, 2700); c.fillStyle = '#E2A766'; c.beginPath(); c.moveTo(-400, 820); c.lineTo(-60, 560); c.lineTo(240, 560); c.lineTo(330, 700); c.lineTo(620, 640); c.lineTo(900, 480); c.lineTo(1160, 480); c.lineTo(1500, 800); c.lineTo(1500, 1300); c.lineTo(-400, 1300); c.closePath(); c.fill(); c.strokeStyle = 'rgba(180,90,40,.5)'; c.lineWidth = 20; for (const y of [700, 790, 880]){ c.beginPath(); c.moveTo(-400, y + 40); for (let x = -400; x <= 1500; x += 100) c.lineTo(x, y + Math.sin(x*.01 + y)*16 + 40); c.stroke(); } c.fillStyle = T.lgv(c, 1000, 1920, '#D98F52', '#A5602E'); c.beginPath(); c.moveTo(-400, 1060); c.quadraticCurveTo(540, 960, 1500, 1060); c.lineTo(1500, 2400); c.lineTo(-400, 2400); c.closePath(); c.fill(); }
S.a2Bone = (c, t, lt, k, s, X, mp) => { const tZ = A('hole') - .12, tS = A('and6') - .02;
  if (t < tZ){ const C = camAt(t, [[A('sci'), 540, 940, 1.0], [A('found'), 540, 950, 1.06], [tZ, 540, 1000, 1.14]], {p: [[A('found'), .08]]}); c.save(); apply(c, C); dig(c, t);
    MAU.mauBust(c, 540, 800, 1.75, {...(mp || {}), t, expr: t > A('found') ? 'wow' : 'talk', pose: 'idle', look: t > A('found') ? [0, .7] : [0, 0]}); const u = backOut(tin(t, A('found') - .15, A('found') + .15)); if (u > 0) T.vertebra(c, 540, 1560 + 500*(1 - u), 1.15, {rot: -.05 + .03*Math.sin(t*3), glow: .7}); c.restore(); return; }
  // close on the bone: the hole, then a Stegosaurus spike slides in and fits
  const sp = t < tS ? 0 : lerp(0, .5, easeOut(tin(t, A('stego6') - .1, A('spike')))) + .5*easeIn(tin(t, A('fits') - .1, A('fits') + .08)), fit1 = A('fits') + .08;
  const C = camAt(t, [[tZ, 540, 1020, 1.5], [A('hole') + .2, 540, 1040, 1.2, 'o'], [A('tail6'), 540, 1010, 1.02], [A('and6'), 540, 1000, 1.0], [A('fits') - .1, 590, 1000, 1.05], [A('the7'), 560, 1020, 1.22]], {p: [[A('hole'), .08], [fit1, .1]], sh: [[fit1, 26]]});
  c.save(); apply(c, C); dig(c, t); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(60,24,10,.25)'; c.fillRect(0, 0, W, H); c.restore();
  T.vertebra(c, 540, 1060, 1.5, {spike: sp, glow: .5, rot: .015*Math.sin(t*2)}); const hu = tin(t, A('hole') - .05, A('hole') + .2); if (hu > 0 && t < A('and6')){ c.strokeStyle = '#FF2A1A'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.arc(540, 1123, 150, -1.2, -1.2 + TAU*hu); c.stroke(); }
  if (t > A('tail6') && t < A('and6')){ // where it was: the tail, on a small Allosaurus
    const u = popIn(t, A('tail6') - .05, .25); c.save(); c.translate(540, 1690); c.scale(u, u); big(c, 0, 0, 600, FIN(), {t, look: [0, 0], noShadow: true}, C.z); c.strokeStyle = '#FF2A1A'; c.lineWidth = 14; c.beginPath(); c.ellipse(-188, -192, 70, 57, 0, 0, TAU); c.stroke(); c.restore(); }
  c.restore(); U().flash(c, t, fit1, .35, .16); if (t > fit1){ lab(c, '✓', 850, 700, 260, tin(t, fit1, fit1 + .18), {pal: [[0, '#A8FFB0'], [1, '#2FB84A']]}); } };
S.a2Heal = (c, t) => { const tA = A('it8') - .06;
  if (t < tA){ const h = ease(tin(t, A('was'), A('healing') + .35)), C = camAt(t, [[A('the7'), 540, 1030, 1.35], [tA, 540, 1080, 1.75]], {p: [[A('healing'), .07]]}); c.save(); apply(c, C); dig(c, t); T.vertebra(c, 540, 1060, 1.5, {heal: h, glow: .3}); c.restore(); if (h > 0){ const q = P2(C, [540, 1123]); U().sparks(c, q[0], q[1], t, A('healing'), 16, 340); for (let i = 0; i < 4; i++){ const u = ((t*.9 + i*.27) % 1); lab(c, '+', q[0] + [-260, 250, -190, 210][i], q[1] - 120 - 260*u, 110, clamp(h*2)*(1 - u*.7), {pal: [[0, '#C8FFD0'], [1, '#35C050']]}); } } return; }
  // it got away: the Allosaurus runs off with a plaster on its tail; the Stegosaurus watches
  const st = FIN(), s = SZ(st), x = (t - tA)*s*.95, C = camAt(t, tt => { const xx = (tt - tA)*s*.95; const f = bx(st, -.72, .62, .74, .46, 1120); return [xx + f[0] - 60, f[1], f[2]]; }, {p: [[A('away'), .06]]}), o = {t, ph: t*15, walk: 1.0, gape: .5, look: [-.6, -.1], neck: -6, dip: .1, pupil: .5};
  frame(c, t, C, z => { T.stego(c, -900, 0, 1.0, {t, z, dir: 1, neck: .7, angry: true}); T.dino(c, x, 0, st, {...o, z}); const P = T.pts(st, x, 0, o), q = P.tail2; c.save(); c.translate(q[0], q[1]); c.rotate(.15 + .5*Math.PI*.12); for (const a of [-.7, .7]){ c.save(); c.rotate(a); c.beginPath(); c.roundRect(-78, -23, 156, 46, 22); T.st(c, 11/z); c.fillStyle = '#FFD9B0'; c.fill(); c.fillStyle = '#F2B98A'; c.fillRect(-26, -20, 52, 40); c.restore(); } c.restore(); });
  run(c, t, .75); for (let i = 0; i < 6; i++){ const q = P2(C, [x - 60, 0]); I().dust(c, q[0] - 40, q[1], t, tA + i*.18, 220, 3 + i); } };

// =====================================================================================================
//  "So next time your gecko stares at you like that… remember." (its shadow on the wall is an Allosaurus; then back to frame 0)
// =====================================================================================================
S.a2Stare = (c, t) => { const tR = A('remember') - .1, tS = A('stares') - .12, dk = ease(tin(t, A('like') - .15, A('like') + .15))*(1 - tin(t, tR, tR + .15));
  if (t >= tR){ // back at home, the gecko looks up: the same picture as frame 0
    const e = window.ALT.total, k = tin(t, e - .12, e); const C = camAt(t, [[tR, GX + 60, 1420, 1.5], [e - .02, 540, 1010, 1.03, 'io']]); c.save(); apply(c, C); T.room(c, t); const by = 640 - 900*(1 - k); if (k > 0){ c.fillStyle = `rgba(60,24,10,${.1*k})`; c.beginPath(); c.ellipse(540, SY + 4, 180, 18, 0, 0, TAU); c.fill(); c.save(); c.translate(540, by - 250); c.rotate(-.3); c.translate(-540, -(by - 250)); bigStego(c, 540, by, 960, {t: 0, wide: true, noShadow: true, tail: .35, neck: .8, look: [.3, .5]}, C.z); c.restore(); }
    c.fillStyle = 'rgba(60,24,10,.25)'; c.beginPath(); c.ellipse(GX, GYY + 6, 290, 20, 0, 0, TAU); c.fill(); big(c, GX, GYY, GL, GK(), {t, noShadow: true, pitch: -20*tin(t, tR, tR + .4), look: [.35, -.75*tin(t, tR, tR + .4)], pupil: .55, blink: bump(t, tR + .05, .2)}, C.z); c.restore(); U().vig(c, .22); return; }
  const C = camAt(t, [[A('so9'), 540, 1000, 1.0], [tS, 540, 1060, 1.1], [tS + .18, 540, 1190, 1.55, 'o'], [A('like') - .12, 540, 1180, 1.65], [A('like') + .2, 540, 1000, 1.0, 'o'], [tR, 540, 990, 1.05]], {p: [[A('stares'), .09], [A('that9'), .06]], sh: [[A('that9'), 10]]});
  c.save(); apply(c, C); T.room(c, t, {dark: dk*.9, noRug: true, noSofa: true, gy: 1470, wx: 1010});
  // the shadow it throws on the wall
  if (dk > 0){ c.save(); c.globalAlpha = dk; const g = c.createRadialGradient(540, 900, 60, 540, 900, 760); g.addColorStop(0, 'rgba(255,214,130,.75)'); g.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = g; c.fillRect(-300, 0, 1700, 1430); c.restore(); if (dk > .3){ const u = .85 + .15*popIn(t, A('like'), .3); big(c, 420, 1432, 1180*u, FIN(), {t, sil: '#33264F', noShadow: true, gape: .35 + .7*ease(tin(t, A('that9') - .05, A('that9') + .15)), pitch: -6, arm: .7}, C.z); } }
  c.fillStyle = 'rgba(50,20,20,.3)'; c.beginPath(); c.ellipse(540, 1612, 270, 26, 0, 0, TAU); c.fill();
  const mean = ease(tin(t, tS, tS + .2)); T.geckoFront(c, 540, 1250, .84, {t, pupil: lerp(.5, .17, mean), mean: mean*.75, tilt: .05*Math.sin(t*2)*(1 - mean), blink: bump(t, A('next') + .1, .2)}); c.restore(); U().vig(c, .35 + .3*dk); };

// =====================================================================================================
//  The 4 problems along the top (as in the parakeet's v2): each lights up when its problem starts and gets a green check on its nickname
// =====================================================================================================
function slots(c, t){ const on = [A('p1') + .3, A('but1'), A('but2'), A('but3')], done = [A('giant'), A('seesaw'), A('steakK'), A('guillotine')].map(v => v + .08), in0 = A('p1'), out0 = A('and5'); if (t < in0 || t > out0 + .5) return; const out = easeIn(tin(t, out0, out0 + .45));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 4; i++){ const inU = popIn(t, in0 + i*.07, .3); if (inU <= 0) continue; const x = 540 + (i - 1.5)*148, y = 168 - out*330 + Math.sin(t*2.2 + i)*3, dn = t >= done[i], cur = t >= on[i] && !dn, sc = inU*(1 + .18*bump(t, on[i], .3) + .25*bump(t, done[i], .3) + (cur ? .05*Math.sin(t*9) : 0));
    c.save(); c.translate(x, y); c.scale(sc, sc); c.shadowColor = cur ? 'rgba(255,150,30,.95)' : 'rgba(0,0,0,.35)'; c.shadowBlur = cur ? 34 : 12; c.shadowOffsetY = cur ? 0 : 5; const g = c.createLinearGradient(0, -58, 0, 58);
    if (dn){ g.addColorStop(0, '#8CFF96'); g.addColorStop(1, '#2FB84A'); } else if (cur){ g.addColorStop(0, '#FFD460'); g.addColorStop(1, '#FF8A1E'); } else { g.addColorStop(0, 'rgba(255,255,255,.94)'); g.addColorStop(1, 'rgba(226,232,238,.94)'); }
    c.fillStyle = g; c.beginPath(); c.roundRect(-57, -57, 114, 114, 26); c.fill(); c.shadowColor = 'rgba(0,0,0,0)'; c.lineWidth = 7; c.strokeStyle = T.INK; c.stroke();
    if (dn){ const k = tin(t, done[i], done[i] + .22); c.strokeStyle = '#FFFFFF'; c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-28, 2); c.lineTo(lerp(-28, -8, clamp(k*2)), lerp(2, 23, clamp(k*2))); if (k > .5) c.lineTo(lerp(-8, 30, (k - .5)*2), lerp(23, -25, (k - .5)*2)); c.stroke(); }
    else { c.font = '800 72px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cur ? '#FFFFFF' : 'rgba(43,34,48,.6)'; if (cur){ c.lineWidth = 8; c.strokeStyle = '#B4520E'; c.lineJoin = 'round'; c.strokeText(String(i + 1), 0, 6); } c.fillText(String(i + 1), 0, 6); }
    c.restore(); } c.restore(); }
for (const k of Object.keys(S)) if (/^a2(?!Thumb|Open|Bone|Stare)/.test(k)){ const f = S[k]; S[k] = (c, t, ...r) => { f(c, t, ...r); slots(c, t); }; }
// the thumbnail: the Allosaurus' huge head leans in from the right over the tiny gecko (red circle + arrow, like the user's own ones)
S.a2Thumb = c => { const t = 1.2, gy = 1500; c.fillStyle = T.lgv(c, 0, gy, '#FF8A2A', '#FFE9A0'); c.fillRect(0, 0, W, H);
  c.save(); c.translate(300, 1330); for (let i = 0; i < 16; i++){ c.rotate(TAU/16); c.fillStyle = 'rgba(255,255,255,.17)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(2400, -190); c.lineTo(2400, 190); c.closePath(); c.fill(); } c.restore();
  c.fillStyle = '#E07A35'; c.beginPath(); c.moveTo(-20, gy); c.lineTo(-20, 1330); c.lineTo(120, 1290); c.lineTo(300, 1390); c.lineTo(470, 1310); c.lineTo(700, 1400); c.lineTo(1100, 1330); c.lineTo(1100, gy); c.closePath(); c.fill();
  c.fillStyle = T.lgv(c, gy, H, '#7FBF4A', '#3E7A2E'); c.fillRect(0, gy - 30, W, H); c.fillStyle = 'rgba(20,50,20,.35)'; c.beginPath(); c.ellipse(820, 1640, 640, 100, 0, 0, TAU); c.fill();
  const o = {t, dir: -1, gape: .7, pitch: 17, neck: 6, look: [.55, .8], arm: .2, noShadow: true}, F = FIN(), len = 2560, k = len/SZ(F), P = T.pts(F, 0, 0, o), x = 868 - P.joint[0]*k, y = 945 - P.joint[1]*k;
  c.save(); c.shadowColor = 'rgba(60,10,40,.45)'; c.shadowBlur = 0; big(c, x, y, len, F, {...o, lw: 11}); c.restore();
  c.fillStyle = 'rgba(20,50,20,.35)'; c.beginPath(); c.ellipse(282, 1694, 200, 18, 0, 0, TAU); c.fill(); big(c, 290, 1690, 362, GK(), {t, look: [.3, -.8], pitch: -16, pupil: .62, noShadow: true, lw: 7});
  c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[34, '#FFFFFF'], [21, '#F01818']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(286, 1650, 244, 140, -.03, 0, TAU); c.stroke(); }
  for (const [w, col] of [[44, '#FFFFFF'], [28, '#F01818']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(150, 1230); c.quadraticCurveTo(128, 1350, 190, 1472); c.moveTo(94, 1408); c.lineTo(194, 1480); c.lineTo(238, 1366); c.stroke(); }
  const txt = (s, y, sz, a, b, mw) => { c.save(); c.font = `${sz}px "Luckiest Guy", "Baloo 2"`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText(s).width; c.translate(W/2, y); if (m > mw) c.scale(mw/m, mw/m); c.lineJoin = 'round'; c.strokeStyle = '#1A1230'; c.lineWidth = sz*.21; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 12; c.strokeText(s, 0, 0); c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = T.lgv(c, -sz*.72, 0, a, b); c.fillText(s, 0, 0); c.restore(); };
  txt('30,000x', 292, 270, '#FFF38A', '#FFC21E', 960); txt('BIGGER GECKO', 452, 150, '#FFFFFF', '#E9EEF8', 900); };
window.A2S = {stateAt, slots, radial, run, lines};
})();
