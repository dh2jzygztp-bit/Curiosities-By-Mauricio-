'use strict';
// =====================================================================
//  HUMMINGBIRD — shot templates, part 1 (hook -> "300 burgers a day").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio narrates AND acts inside the scenes (never in a circle) and
//  lip-syncs to the voice whenever he is on screen.
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA, HB = window.HB;
// extra arm poses. Bust: {w:[wrist x, y], r, g, f(front)}; full body: [shoulder, elbow, glove]
Object.assign(MAU.POSES, {
  mug:{L:'down', R:HB.MUGARM}, mugUp:{L:'pointUp', R:HB.MUGARM}, mugOut:{L:'pointOut', R:HB.MUGARM}, mugShrug:{L:'shrug', R:HB.MUGARM}, mugCheek:{L:'cheek', R:HB.MUGARM},
  shh:{L:'down', R:{w:[30, 96], r:-.08, g:'point', f:true, s:1.1}},
  poke:{L:{w:[330, 120], r:1.4, g:'point', s:1.2, f:true}, R:HB.MUGARM},
  steth:{L:{w:[271, -40], r:1.0, g:'fist', f:true, s:1.1}, R:'down'},
  stethWow:{L:{w:[271, -40], r:1.0, g:'fist', f:true, s:1.1}, R:'cheek'},
  hold2:{L:'hold', R:'hold'},
});
Object.assign(ARM, {mug:[.62, -1.5, 'fist'], present:[1.25, -.35, 'open'], clapA:[1.05, -1.6, 'open'], clapB:[.85, -1.95, 'open'], shrugF:[1.2, -1.0, 'open'], hang:[2.9, .1, 'open'], shhF:[.4, -2.6, 'point'], hipF:[.75, -1.9, 'fist'], door:[1.5, -.2, 'fist']});
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
// Mauricio with his coffee mug
S.mBmug = (c, x, y, sc, s, lt, X, B, o = {}) => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({prop:HB.mugB({t:X.t})}, o.p || {})}));
S.mFmug = (c, x, y, sc, s, lt, X, B, o = {}) => S.mF(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({hold:HB.mugF({t:X.t})}, o.p || {})}));
const garden = (c, X, cam, o) => SET.garden(c, X.t, cam, o);
const dawnSet = {dawn:.85, frost:.75};

// ---------------------------------------------------------------- the feeder on its shepherd's-hook pole (world coords)
const POLE = [760, 1640], FS = .9, WIRE = 220, HOOK = HB.hookTip(POLE[0], POLE[1], 1);
S.swayOf = (X, amt = .02) => Math.sin(X.t*1.1)*amt;
S.perch = (dx, sway) => { const L = (340 + WIRE + HB.perchY)*FS; return [HOOK[0] + Math.cos(sway)*dx*FS - Math.sin(sway)*L, HOOK[1] + Math.sin(sway)*dx*FS + Math.cos(sway)*L]; };
S.feederRig = function(c, X, o = {}){
  const sway = o.sway ?? S.swayOf(X);
  if (o.pole !== false) P.pole(c, POLE[0], POLE[1], 1);
  P.feeder(c, HOOK[0], HOOK[1] + (340 + WIRE)*FS, FS, X.t, {wire:WIRE, sway, level:o.level ?? .65});
  return sway;
};
// the sleeping bird hanging from the feeder's perch (world coords)
S.hangBird = function(c, X, sway, o = {}){
  const [px, py] = S.perch(o.dx ?? -70, sway);
  P.hbHang(c, px, py, o.s ?? .62, X.t, Object.assign({expr:'sleep', swing:sway + (o.swing || 0)}, o.b || {}));
  return [px, py];
};
S.BIRDPT = () => S.perch(-70, 0);

// ================================================================= THE HOOK (u = seconds since frame 0 of the video; the loop shot plays u < 0)
// The bird darts in, brakes into a hover, then plunges her beak into a big red flower while the camera crash-zooms in.
const FL = {x:840, y:1010, s:1.15, rot:Math.PI + .18};
const FM = HB.mouth(FL.x, FL.y, FL.s, FL.rot);              // the flower's mouth (world)
const INS = [FM[0] + 70*.98, FM[1] + 70*.18];                // where the beak tip goes when she drinks
const BS = .85, BROT = .18;
const beakOff = [280*BS, -36*BS];
const STOP = [INS[0] - (Math.cos(BROT)*beakOff[0] - Math.sin(BROT)*beakOff[1]), INS[1] - (Math.sin(BROT)*beakOff[0] + Math.cos(BROT)*beakOff[1])];
const HOVER = [STOP[0] - 70, STOP[1] - 6];
S.birdPath = function(u){
  if (u < .42){ const kl = clamp((u + .62)/1.04), k = 1 - Math.pow(1 - kl, 1.7);
    const P0 = [-320, 1600], P1 = [60, 880], P2 = HOVER; const a = (1 - k)*(1 - k), b = 2*k*(1 - k), d = k*k;
    return {x:a*P0[0] + b*P1[0] + d*P2[0], y:a*P0[1] + b*P1[1] + d*P2[1], r:lerp(-.35, BROT, k), ins:0}; }
  const k = easeOut(prog(u, .5, .64)), hold = u - .64;
  return {x:lerp(HOVER[0], STOP[0], k) + (hold > 0 ? Math.sin(hold*14)*5 : 0), y:lerp(HOVER[1], STOP[1], k) + (hold > 0 ? Math.cos(hold*11)*3 : 0), r:BROT, ins:k};
};
S.hook = function(c, lt, s, X, u){
  const b = S.birdPath(u), zk = ease(prog(u, .16, .6)), ins = prog(u, .62, .64) > 0;
  const HEADW = [STOP[0] + 40, STOP[1] - 50];
  const camW = {x:-60, y:20, z:1.42, r:.02}, camT = {x:HEADW[0] - 540 + 150, y:HEADW[1] - 960 + 40, z:2.5, r:-.05};
  const cam = {x:lerp(camW.x, camT.x, zk) + (u > .64 ? Math.sin(u*3)*6 : 0), y:lerp(camW.y, camT.y, zk), z:lerp(camW.z, camT.z, zk) + Math.max(0, u - .64)*.12, r:lerp(camW.r, camT.r, zk)};
  const sh = shakeXY(X.t, 3 + 14*kick(u, [.64], .35));
  c.save(); c.translate(sh[0], sh[1]);
  garden(c, X, cam, {fg:true, main:c => {
    P.redBush(c, 1040, 1660, 1.15, X.t, {seed:5, flowers:[[-170, -330, -2.6], [80, -420, -1.2], [170, -230, -.4], [-40, -170, -2.2]]});
    // the hero flower's stem
    c.beginPath(); c.moveTo(FL.x + 10, FL.y + 6); c.quadraticCurveTo(FL.x + 120, FL.y + 150, FL.x + 160, FL.y + 420); c.lineWidth = 18; c.strokeStyle = OL; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#4C9F38'; c.stroke();
    // the bird (drawn before the flower so the beak tip disappears inside it)
    const look = [.6, .1];
    P.hb(c, b.x, b.y, BS, X.t, {fly:true, flap:44, expr:u > .66 ? 'happy' : u > .3 ? 'determined' : 'wow', rot:b.r, look});
    if (u < .5) P.motion(c, b.x - 230, b.y + 60, Math.atan2(b.y - 1600, b.x + 320) + Math.PI, 3, 200, 'rgba(255,255,255,.9)');
    const nod = ins ? Math.sin((u - .64)*22)*.12*Math.exp(-(u - .64)*4) : 0;
    P.trumpet(c, FL.x, FL.y, FL.s, FL.rot, X.t, {nod});
    if (u > .62){ P.pollen(c, FM[0], FM[1] - 10, 1.2, prog(u, .64, 1.25), 3); sparkles(c, X.t, [[FM[0] - 120, FM[1] - 140], [FM[0] + 90, FM[1] - 170], [FM[0] - 20, FM[1] + 150]], {size:30}); }
  }});
  c.restore();
  if (zk > .05 && zk < .98) speedLines(c, X.t, 540, 960, {n:34, inner:380, color:`rgba(255,255,255,${.7*Math.sin(zk*Math.PI)})`});
};
T('hb_hook', (c, lt, s, X) => S.hook(c, lt, s, X, lt), s => [[.02, 'whoosh', .55], [.64, 'pop', .45], [.7, 'sparkle', .35]]);

// ================================================================= 2 — "...down from my feeder." (match cut: dawn, she hangs upside down; the camera pulls back, Mauricio walks in)
T('hb_hang', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT();
  const pull = ease(prog(lt, .05, 1.0));
  const cam = {x:lerp(bx - 540 + 90, 210, pull), y:lerp(by - 960 + 140, 200, pull), z:lerp(2.7, 1.18, pull), r:lerp(-.12, 0, pull)};
  garden(c, X, cam, Object.assign({}, dawnSet, {main:c => {
    P.redBush(c, 300, 1660, 1.0, X.t, {seed:2, closed:.5});
    const sw = S.feederRig(c, X, {sway:S.swayOf(X, .015)});
    S.hangBird(c, X, sw, {b:{frost:.55}});
    const wx = S.walkX(gt, 1.55, 2.2, 1380, 1120);
    S.mFmug(c, wx, 1700, 1.15, s, lt, X, [[0, 'happy', 'down|mug', [-.6, 0]], [2.1, 'wow', 'down|mug', [-.8, -.4]], [2.55, 'confused', 'shrugF|mug', [-.8, -.3]]], {p:{walk:gt < 2.25 ? gt*14 : 0, flip:true}});
  }}));
  P.cbanner(c, '6:00 AM', 540, 300, prog(gt, 1.9, 2.15), {size:96});
}, s => [[.05, 'whoosh', .35], [.75, 'pop', .3]]);

// ================================================================= 3 — "Cold." (extreme close-up: frost creeps over her, a thermometer sinks)
T('hb_cold', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT();
  const cam = camAt([[0, bx - 540 + 70, by - 960 + 105, 2.9, .08], [.76, bx - 540 + 60, by - 960 + 95, 3.15, .02]], lt);
  garden(c, X, cam, Object.assign({}, dawnSet, {frost:1, fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:0, pole:false});
    const fr = lerp(.5, 1, ease(prog(gt, 2.9, 3.4)));
    S.hangBird(c, X, sw, {b:{frost:fr, expr:'cold'}});
    for (let i = 0; i < 6; i++){ const a = i*TAU/6 + X.t*.6, r = 170 + Math.sin(X.t*2 + i)*14; P.flake(c, bx + 80 + Math.cos(a)*r, by + 120 + Math.sin(a)*r*1.2, 14 + (i % 2)*6, X.t + i); }
  }}));
  c.save(); c.translate(900, 1200); c.rotate(.12); const tk = pop(gt, 2.96, .25); c.scale(tk*1.25, tk*1.25); icon(c, 'thermometer', 0, 0, 1, X.t, {level:lerp(.85, .12, ease(prog(gt, 3.0, 3.5)))}); c.restore();
  if (gt > 3.05) P.tag(c, 'BRRR!', 820, 1500, pop(gt, 3.05, .2), {t:X.t, color:'#1C7ED6', size:62});
}, s => [[.08, 'twinkle', .45]]);

// ================================================================= 4 — "Stiff." (Mauricio pokes her; she swings like a little icicle)
T('hb_stiff', (c, lt, s, X) => {
  const gt = s.s + lt, poke = 3.78, [bx, by] = S.BIRDPT();
  const swing = gt > poke ? Math.sin((gt - poke)*9)*.32*Math.exp(-(gt - poke)*1.6) : 0;
  S.frame(c, s, lt, X, [poke], () => {
    const cam = camAt([[0, bx - 540 + 200, by - 960 + 210, 1.95, 0], [.86, bx - 540 + 220, by - 960 + 200, 2.05, .02]], lt);
    garden(c, X, cam, Object.assign({}, dawnSet, {fg:false, main:c => {
      const sw = S.feederRig(c, X, {sway:swing*.25});
      S.hangBird(c, X, sw, {swing, b:{frost:.85, expr:'sleep'}});
      S.mB(c, bx + 470, by + 230, .72, s, lt, X, [[0, 'nervous', 'mug', [-.9, -.2]], [poke - .08, 'oops', 'poke', [-.9, -.2]]], {p:{prop:HB.mugB({t:X.t})}, tilt:-.08});
    }}));
    layer(c, cam, 1, c => { if (gt > poke) P.impact(c, bx + 70, by + 40, prog(gt, poke, poke + .5), 'TOK!', {r:110, size:56, color:'#E7F5FF', ink:'#1C7ED6'}); });
  });
}, s => [[.16, 'pop', .5]]);

// ================================================================= 5 — "Poor little hummingbird." (Mauricio's face falls; a leaf drifts down)
T('hb_poor', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT();
  const cam = camAt([[0, bx - 540 + 300, by - 960 + 260, 1.55, 0], [1.44, bx - 540 + 330, by - 960 + 250, 1.78, 0]], lt);
  garden(c, X, cam, Object.assign({}, dawnSet, {fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:S.swayOf(X, .01)});
    S.hangBird(c, X, sw, {b:{frost:.8}});
    S.mBmug(c, bx + 440, by + 290, .78, s, lt, X, [[0, 'sad', 'mug', [-.7, .3]], [5.0, 'cry', 'mugCheek', [-.5, .4]]], {tilt:.04});
    const u = (lt*.55) % 1; c.save(); c.translate(bx + 120 + Math.sin(u*9)*60, by - 250 + u*620); c.rotate(Math.sin(u*7)*.8); c.beginPath(); c.ellipse(0, 0, 36, 16, 0, 0, TAU); c.fillStyle = '#E8590C'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); line(c, [[-30, 0], [30, 0]], 3); c.restore();
  }}));
}, s => [[.4, 'piano', .3]]);

// ================================================================= 6 — "Dead, right?" (R.I.P.: a halo floats over her; Mauricio side-eyes us)
T('hb_dead', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT();
  const cam = camAt([[0, bx - 540 + 240, by - 960 + 160, 1.5, 0], [.94, bx - 540 + 230, by - 960 + 150, 1.62, -.02]], lt);
  garden(c, X, cam, Object.assign({}, dawnSet, {fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:0});
    const [px, py] = S.hangBird(c, X, sw, {b:{frost:.8}});
    // halo just past the top of her (upside-down) head
    const hk = pop(gt, 6.02, .3), [hx0, hy0] = HB.hangPt(px, py, .62, sw, 64, -150);
    if (hk > 0){ c.save(); c.translate(hx0, hy0 + Math.sin(X.t*3)*8); c.rotate(HB.HANGA + sw - Math.PI/2); c.scale(hk, hk); glow(c, 0, 0, 120, 'rgba(255,240,150,.7)'); c.beginPath(); c.ellipse(0, 0, 66, 20, 0, 0, TAU); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#FFE14D'; c.stroke(); c.restore(); }
    S.mBmug(c, bx + 430, by + 280, .78, s, lt, X, [[0, 'sad', 'mug', [-.7, .3]], [6.28, 'suspicious', 'mug', [.6, -.1]]], {tilt:-.03});
  }}));
  P.cbanner(c, 'R.I.P.?', 540, 330, prog(gt, 6.0, 6.2), {size:130});
}, s => [[.1, 'piano', .35]]);

// ================================================================= 7 — "Wrong." (freeze to grey, WRONG. stamp; she lets out a snore and the halo drops)
T('hb_wrong', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 6.98, [bx, by] = S.BIRDPT();
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, bx - 540 + 230, by - 960 + 150, 1.62, -.02], [.8, bx - 540 + 220, by - 960 + 140, 1.74, 0]], lt);
    c.save(); if (gt < hit + .3) c.filter = 'grayscale(1)';
    garden(c, X, cam, Object.assign({}, dawnSet, {fg:false, main:c => {
      const sw = S.feederRig(c, X, {sway:0});
      const [px, py] = S.hangBird(c, X, sw, {b:{frost:.8}});
      const [hx0, hy0] = HB.hangPt(px, py, .62, sw, 64, -150), dk = easeIn(prog(gt, hit + .05, hit + .5)); c.save(); c.translate(hx0, hy0 + dk*700); c.rotate(HB.HANGA + sw - Math.PI/2 + dk*1.4); c.beginPath(); c.ellipse(0, 0, 66, 20, 0, 0, TAU); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#FFE14D'; c.stroke(); c.restore();
      S.mBmug(c, bx + 430, by + 280, .78, s, lt, X, [[0, 'suspicious', 'mug', [.6, -.1]], [hit, 'shock', 'mugUp', [-.6, -.2]]]);
      if (gt > hit + .2) P.zzz(c, px + 120, py + 60, X.t, 1.1, '#FFFFFF');
    }}));
    c.restore(); c.filter = 'none';
    const dk = easeIn(prog(gt, hit + .02, hit + .45)); c.save(); c.translate(0, dk*900); c.rotate(dk*.25); P.cbanner(c, 'R.I.P.?', 540, 330, 1, {size:130}); c.restore();
    stamp(c, 'WRONG.', 540, 820, prog(gt, hit, hit + .16), {color:'#D7261E', size:170, rot:-.14});
  });
}, s => [[.12, 'stamp', 1.0]]);

// ================================================================= 8 — "She was asleep." (a tiny nightcap pops on; Z z z)
T('hb_asleep', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT(), cap = 8.04;
  const cam = camAt([[0, bx - 540 + 60, by - 960 + 220, 2.6, -.05], [1.04, bx - 540 + 70, by - 960 + 200, 2.85, .03]], lt);
  garden(c, X, cam, Object.assign({}, dawnSet, {fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:S.swayOf(X, .02), pole:false});
    const [px, py] = S.hangBird(c, X, sw, {b:{frost:.35, expr:'sleep'}});
    // snore bubble at the beak tip
    const br = 18 + 14*(.5 + .5*Math.sin(X.t*3)), [tx, ty] = HB.hangPt(px, py, .62, sw, 286, -36); c.save(); c.globalAlpha = .85; dot(c, tx, ty + br*.8, br, 'rgba(200,236,255,.7)', 4); c.restore();
    // nightcap (head is at the bottom: she is upside down)
    const ck = pop(gt, cap, .25), [qx, qy] = HB.hangPt(px, py, .62, sw, 64, -44); if (ck > 0){ c.save(); c.translate(qx, qy); c.rotate(HB.HANGA + sw); c.scale(.37*ck, .37*ck); HB.nightcap(c, X.t); c.restore(); }
    P.zzz(c, px + 150, py + 40, X.t, 1.0, '#FFFFFF');
  }}));
}, s => [[.4, 'pop', .45]]);

// ================================================================= 9 — "On purpose." (she pops one eye open and winks at us; Mauricio gapes)
T('hb_purpose', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT(), open = 8.9;
  const cam = camAt([[0, bx - 540 + 150, by - 960 + 210, 2.0, .02], [.96, bx - 540 + 160, by - 960 + 200, 2.2, 0]], lt);
  garden(c, X, cam, Object.assign({}, dawnSet, {fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:S.swayOf(X, .02)});
    const ex = gt > open && gt < 9.5 ? 'happy' : 'sleep';
    const [px, py] = S.hangBird(c, X, sw, {b:{frost:.3, expr:ex, look:[.2, .6], blush:true}});
    if (gt > open && gt < 9.5) sparkles(c, X.t, [[px - 150, py + 240], [px + 90, py + 330]], {size:26});
    S.mB(c, bx + 420, by + 330, .7, s, lt, X, [[0, 'confused', 'mug', [-.7, -.2]], [open, 'wow', 'mugUp', [-.8, -.2]]], {p:{prop:HB.mugB({t:X.t})}});
  }}));
  P.cbanner(c, 'ON PURPOSE!', 540, 330, prog(gt, 8.92, 9.12), {size:110});
}, s => [[.22, 'twinkle', .5]]);

// ================================================================= 10 — "Why?" (Mauricio thinks; question marks)
T('hb_why', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.0], [.58, 0, -20, 1.12]], lt);
  SET.paper(c, X.t, cam, {col:'#FFE8B0'});
  layer(c, cam, 1, c => {
    S.mB(c, 540, 900, 2.3, s, lt, X, [[0, 'think', 'chin', [.6, -.7]]]);
    P.qmarks(c, 540, 640, X.t, 3);
  });
}, s => [[.02, 'whoosh', .3]]);

// ================================================================= 11 — "Her body is a tiny engine" (x-ray: under the feathers, pistons pump)
T('hb_engine', (c, lt, s, X) => {
  const gt = s.s + lt, rev = 11.36, xk = ease(prog(gt, rev - .1, rev + .2));
  const cam = camAt([[0, -20, -60, 1.0], [.9, -20, -40, 1.12], [1.46, -10, -20, 1.24]], lt);
  SET.paper(c, X.t, cam, {col:'#E3F4FF', seed:5});
  layer(c, cam, 1, c => {
    const hx = 520 + Math.sin(X.t*2.2)*20, hy = 760 + Math.sin(X.t*3.1)*16;
    if (xk > 0){ c.save(); c.globalAlpha = .9*xk; c.lineWidth = 6; c.strokeStyle = '#4DABF7'; for (let r = 0; r < 3; r++){ c.beginPath(); c.arc(hx, hy, 420 + r*60 + ((X.t*120) % 60), 0, TAU); c.globalAlpha = .25*xk; c.stroke(); } c.restore(); }
    P.hb(c, hx, hy, 1.75, X.t, {fly:true, flap:46, expr:'happy', xray:xk, engine:xk > 0 ? {k:xk, speed:30} : null, look:[.4, .3]});
    S.mB(c, 840, 1560, 1.0, s, lt, X, [[0, 'talk', 'pointUp', [-.5, -.8]], [rev, 'wow', 'pointUp', [-.5, -.8]]]);
  });
  P.cbanner(c, 'TINY ENGINE', 540, 300, prog(gt, rev, rev + .2), {size:110});
}, s => [[1.08, 'sparkle', .35]]);

// ================================================================= 12 — "that never stops." (she buzzes circles round Mauricio's head; his face spins)
T('hb_never', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 40, 1.1, .03], [1.32, 0, 20, 1.2, -.03]], lt);
  garden(c, X, cam, {fg:true, main:c => {
    const a = gt*7.5, ox = 540 + Math.cos(a)*360, oy = 900 + Math.sin(a)*130, front = Math.sin(a) > 0;
    const bird = () => { P.hb(c, ox, oy, .5, X.t, {fly:true, flap:48, expr:'happy', flip:Math.cos(a + Math.PI/2) < 0, rot:Math.sin(a)*.2});
      P.motion(c, ox - Math.sin(a)*120, oy + Math.cos(a)*40, a + Math.PI/2 + Math.PI, 3, 120, 'rgba(255,255,255,.85)'); };
    if (!front) bird();
    S.mBmug(c, 540, 1040, 1.6, s, lt, X, [[0, 'wow', 'mug', [Math.cos(a), Math.sin(a)*.3]], [12.4, 'dizzy', 'mugShrug']], {tilt:Math.sin(a)*.08});
    if (front) bird();
    for (let k = 0; k < 4; k++){ const aa = a - k*.35; c.globalAlpha = .5 - k*.1; c.beginPath(); c.arc(540, 900, 360, aa - .3, aa); c.lineWidth = 10; c.strokeStyle = '#FFFFFF'; c.stroke(); } c.globalAlpha = 1;
  }});
  P.cbanner(c, 'NON-STOP!', 540, 300, prog(gt, 12.05, 12.25), {size:110});
}, s => [[.1, 'whoosh', .4], [.6, 'whoosh', .35]]);

// ================================================================= 13 — "Her heart beats over twelve hundred" (Dr. Mauricio listens with a stethoscope)
T('hb_steth', (c, lt, s, X) => {
  const gt = s.s + lt, num = 13.92;
  S.frame(c, s, lt, X, [num], () => {
    const cam = camAt([[0, 40, 120, 1.25], [1.28, 60, 110, 1.4]], lt);
    garden(c, X, cam, {fg:false, main:c => {
      const bob = [Math.sin(X.t*2)*8, Math.sin(X.t*3)*10], bx = 372 + bob[0], by = 976 + bob[1];
      // tube from Mauricio's neck to the chest piece (which sits in his raised fist, on her chest)
      const mx = 760, my = 1080, ms = 1.15, cx = 395 + bob[0], cy = 1000 + bob[1];
      S.mB(c, mx, my, ms, s, lt, X, [[0, 'neutral', 'steth', [-.8, .1]], [13.5, 'wow', 'steth', [-.8, .1]], [num, 'shock', 'stethWow', [-.8, 0]]], {p:{over:HB.steth}});
      c.beginPath(); c.moveTo(mx, my + 170*ms); c.quadraticCurveTo(mx - 160, my + 360, cx + 10, cy + 20); c.lineWidth = 14; c.strokeStyle = OL; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#5C677D'; c.stroke();
      P.hb(c, bx, by, .78, X.t, {fly:true, flap:44, expr:'happy', heart:1, bpm:9, xray:.35, look:[.5, .2]});
      dot(c, cx, cy, 22, '#ADB5BD', 6);
      for (let k = 0; k < 3; k++){ const u = (X.t*3 + k/3) % 1; c.globalAlpha = 1 - u; c.save(); c.translate(bx + 30, by - 40 - u*170); c.scale(.6 + u*.5, .6 + u*.5); c.fillStyle = '#FF2D55'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, (k - 1)*60, 0, 22); c.fill(); c.stroke(); c.restore(); } c.globalAlpha = 1;
      text(c, 'BA-DUM', 330, 690 + Math.sin(X.t*40)*4, 64, {font:FONT_T, weight:400, color:'#FF2D55', stroke:OL, strokeW:12, rot:-.1, alpha:prog(gt, 13.3, 13.4)});
    }});
  });
}, s => [[.25, 'heart', .5], [.9, 'hit', .45]]);

// ================================================================= 14 — "times a minute." (the heart monitor goes wild: 1,200 BPM)
T('hb_bpm', (c, lt, s, X) => {
  const gt = s.s + lt, bpm = Math.round(lerp(300, 1200, easeOut(prog(lt, 0, .45))));
  S.frame(c, s, lt, X, [s.s + .45], () => {
    const cam = camAt([[0, 0, 0, 1.0, -.02], [1.24, 0, 10, 1.12, .02]], lt);
    SET.paper(c, X.t, cam, {col:'#FFE3E3', seed:7});
    layer(c, cam, 1, c => {
      const sh = shakeXY(X.t, 5);
      P.monitor(c, 540 + sh[0], 820 + sh[1], 1.45, X.t, {bpm, rate:9, k:pop(lt, 0, .25)});
      P.hb(c, 700, 410 + Math.sin(X.t*3)*10, .55, X.t, {fly:true, flap:46, expr:'happy', heart:1, bpm:9});
      S.mB(c, 290, 1290, .95, s, lt, X, [[0, 'shock', 'cheeks', [.6, -.6]], [15.1, 'starstruck', 'cheeks', [.6, -.6]]]);
      sparkles(c, X.t, [[180, 400], [920, 1200], [880, 360]], {size:28});
    });
    slam(c, '1,200!', 760, 1380, prog(lt, .42, .62), {size:190, color:'#FFE14D', t:X.t, wobble:.04});
  });
}, s => [[.05, 'whoosh', .4], [.45, 'ding', .5]]);

// ================================================================= 15 — "To keep it running," (she sips from a flower; her ENERGY gauge fills)
T('hb_drink', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 120, 60, 1.75, .02], [1.04, 140, 50, 1.9, -.01]], lt);
  garden(c, X, cam, {fg:false, main:c => {
    P.redBush(c, 1040, 1660, 1.15, X.t, {seed:5, flowers:[[-170, -330, -2.6], [80, -420, -1.2], [170, -230, -.4], [-40, -170, -2.2]]});
    c.beginPath(); c.moveTo(FL.x + 10, FL.y + 6); c.quadraticCurveTo(FL.x + 120, FL.y + 150, FL.x + 160, FL.y + 420); c.lineWidth = 18; c.strokeStyle = OL; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#4C9F38'; c.stroke();
    const sip = Math.sin(X.t*10)*6;
    P.hb(c, STOP[0] + sip*.9, STOP[1] + sip*.17, BS, X.t, {fly:true, flap:44, expr:'happy', rot:BROT});
    P.trumpet(c, FL.x, FL.y, FL.s, FL.rot, X.t, {nod:Math.sin(X.t*10)*.02});
    // nectar gulps travelling up the beak
    for (let k = 0; k < 3; k++){ const u = (X.t*2.2 + k/3) % 1; dot(c, lerp(INS[0] - 20, STOP[0] + 120, u), lerp(INS[1], STOP[1] - 30, u), 9, '#FF6B7D', 3); }
  }});
  P.fuel(c, 300, 430, .9, lerp(.25, 1, ease(prog(lt, .15, .9))), X.t, {k:pop(lt, .05, .25), label:'ENERGY'});
}, s => [[.08, 'pop', .4], [.5, 'sparkle', .3]]);

// ================================================================= 16 — "she visits about a thousand flowers a day." (wide: she zips flower to flower; Mauricio's head can't keep up)
const STOPS = [[-260, 1020], [170, 900], [-120, 760], [700, 840], [380, 1000], [1120, 900], [880, 700]];
T('hb_thousand', (c, lt, s, X) => {
  const gt = s.s + lt, seg = .3, n = STOPS.length;
  const i = Math.max(0, Math.min(n - 2, Math.floor(lt/seg))), u = clamp((lt - i*seg)/seg), mv = easeOut(prog(u, 0, .5));
  const a = STOPS[i], b = STOPS[i + 1], bx = lerp(a[0], b[0], mv), by = lerp(a[1], b[1], mv) - Math.sin(mv*Math.PI)*120;
  const cam = {x:lerp(-120, 300, ease(prog(lt, 0, 2.28))), y:150, z:.98, r:0};
  const count = Math.round(lerp(1, 1000, Math.pow(prog(lt, 0, 1.9), 1.6)));
  garden(c, X, cam, {fg:true, main:c => {
    for (const [fx, fy] of STOPS) P.beebalm(c, fx + 40, fy + 330, 1.1, X.t, {});
    // dotted trail of where she has been
    c.save(); c.setLineDash([4, 26]); c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(STOPS[0][0], STOPS[0][1]); for (let k = 1; k <= i; k++) c.lineTo(STOPS[k][0], STOPS[k][1]); c.lineTo(bx, by); c.stroke(); c.restore();
    S.mFmug(c, 640, 1700, 1.25, s, lt, X, [[0, 'wow', 'down|mug'], [18.3, 'dizzy', 'shrugF|mug']], {look:[clamp((bx - cam.x - 540)/400, -1, 1), -.6], tilt:Math.sin(gt*6)*.1});
    P.hb(c, bx, by, .45, X.t, {fly:true, flap:48, expr:'happy', flip:b[0] < a[0], rot:mv < .5 ? -.2 : 0});
    if (mv < .9) P.motion(c, bx + (b[0] < a[0] ? 110 : -110), by, b[0] < a[0] ? 0 : Math.PI, 3, 100, 'rgba(255,255,255,.9)');
    if (u > .5) P.pollen(c, b[0] + 40, b[1] + 60, .8, prog(u, .5, 1), i);
  }});
  P.cbanner(c, count.toLocaleString('en-US') + ' FLOWERS', 540, 300, prog(lt, .05, .3), {size:100, sub:'EVERY DAY'});
}, s => [[.05, 'whoosh', .35], [.65, 'pop', .3], [1.25, 'pop', .3], [1.85, 'pop', .3]]);

// ================================================================= 17 — "For you," (Mauricio points straight at us)
T('hb_you', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 19.18;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 60, 1.05], [.3, 0, 40, 1.22], [.98, 0, 30, 1.28]], lt);
    garden(c, X, cam, {fg:false, main:c => {
      S.mBmug(c, 540, 1060, 1.9, s, lt, X, [[0, 'smug', 'mug', [0, 0]], [hit - .05, 'happy', {L:'pointCam', R:HB.MUGARM}, [0, 0]]]);
    }});
  }, {punch:.14});
  if (gt > hit) speedLines(c, X.t, 540, 900, {n:26, inner:520, color:'rgba(255,255,255,.6)'});
}, s => [[.3, 'whoosh', .4]]);

// ================================================================= 18 — "that's three hundred burgers a day." (burgers rain onto Mauricio's table)
T('hb_burgers', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 19.96;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 120, 1.05], [1.48, 0, 80, 1.16]], lt);
    SET.kitchen(c, X.t, cam, {behind:c => {
      S.mB(c, 540, 1180, 1.25, s, lt, X, [[0, 'happy', 'idle', [0, -.5]], [hit, 'wow', 'cheeks', [0, -.6]], [20.7, 'laugh', 'cheeks', [0, 0]]], {p:{prop:c => { poly(c, [[-80, 120], [80, 120], [0, 300]], '#FFFFFF', 6); line(c, [[-40, 170], [40, 170]], 4, '#E03131'); }}});
    }, main:c => {
      // the pile grows, burgers keep falling
      const R = rng(9);
      for (let k = 0; k < 26; k++){ const t0 = 19.86 + k*.045, x0 = 120 + R()*840, row = Math.floor(k/7), restY = 1520 - row*70 - R()*20, rot = (R() - .5)*.6, sp = R();
        if (gt < t0) continue; const fy = Math.min(restY, -200 + (gt - t0)*2600*(.8 + sp*.4)); P.burger(c, x0, fy, .78, rot + (fy < restY ? (gt - t0)*4 : 0)); }
    }});
    P.cbanner(c, '300 BURGERS', 540, 330, prog(gt, hit, hit + .2), {size:110, sub:'EVERY DAY'});
  });
}, s => [[.12, 'pop', .35], [.4, 'pop', .3], [.75, 'pop', .3], [1.05, 'ding', .3]]);
})();
