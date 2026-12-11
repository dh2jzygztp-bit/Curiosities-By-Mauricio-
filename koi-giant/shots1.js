'use strict';
// =====================================================================
//  KOI — shot templates, part 1 (hook → "Same little koi / 24 pounds / bowling ball").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio (toon rig) narrates AND acts inside the scenes and lip-syncs to the voice whenever he is on screen.
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA, GF = window.GF;
const mixT = S.mixT;
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
// extra arm presets (guests use the classic arm table)
Object.assign(ARM, {rod:[1.25, -1.1, 'fist'], tug:[1.35, -.6, 'fist'], mouth:[.35, -2.75, 'open'], cheek:[.62, -2.62, 'open'], wag:[2.5, -.5, 'point'], spoon:[.7, -2.3, 'fist'], point:[1.9, -.2, 'point'], pointUp:[2.5, -.1, 'point'],
  fwd:[1.55, .1, 'open'], wave:[2.6, .5, 'open'], thumb:[.9, -2.2, 'fist'], clipb:[.65, -1.9, 'fist'], phone:[.5, -2.5, 'fist']});
Object.assign(S.TARM, {rod:S.TARM.hold, tug:[1.35, -.6, 'fist'], tugR:[1.35, -.6, 'fist'], cast:[2.75, -.9, 'fist'],
  phone:[...MAU.tallReach(98, -700, 'out'), 'fist', true], salute:[...MAU.tallReach(88, -772, 'out'), 'open', true], ladle:[...MAU.tallReach(130, -500, 'down'), 'fist'],
  clip:[...MAU.tallReach(72, -470, 'down'), 'fist'], binoc:[...MAU.tallReach(40, -700, 'out'), 'fist', true], tray:[...MAU.tallReach(120, -520, 'down'), 'open'], hold2:[...MAU.tallReach(66, -420, 'down'), 'fist']});

// Mauricio with his bucket hat (fishing / lake scenes), snorkel mask, chef hat, camo cap, hard hat
const wear = hat => (c, x, y, sc, s, lt, X, B, o = {}) => S.mF(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:hat, hair:'none'}, o.p || {})}));
const wearB = hat => (c, x, y, sc, s, lt, X, B, o = {}) => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:hat, hair:'none'}, o.p || {})}));
S.mFh = wear(GF.bucket); S.mBh = wearB(GF.bucket); S.mFm = wear(GF.mask); S.mBm = wearB(GF.mask);
S.mFc = wear(GF.chef); S.mBc = wearB(GF.chef); S.mFk = wear(GF.camo); S.mBk = wearB(GF.camo); S.mFd = wear(GF.hard); S.mBd = wearB(GF.hard);
S.kid = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, 'owner', x, y, sc, s, lt, X, B, o);
// the bag with the koi, held by the knot in the guest's hand (body coordinates)
S.bagHold = (o = {}) => (c, {AR}) => { c.save(); c.translate(AR.hx, AR.hy); c.rotate(o.tilt || 0); P.bag(c, 0, -6, o.s || .6, o.t || 0, {koi:o.koi, water:o.water, expr:'wow', slosh:o.slosh}); c.restore(); };
const dusky = (c, a, col = '8,10,30') => { c.fillStyle = `rgba(${col},${a})`; c.fillRect(0, 0, W, H); };

// ================================================================= 1 — THE HOOK: the kid flings the bag, the tiny koi shoots out, crash zoom onto it in mid-air.
// u = seconds since the koi left the bag (negative = the wind-up before). Shot 1 and the last shot (the loop) both use it.
const GX = 470, GY = 1552, GS = 1.45;
S.koiPath = u => ({x:745 + 470*u, y:1050 - 1500*u + 860*u*u, r:-.9 + u*1.1});
S.throwArm = u => u < -.18 ? mixA([.5, -1.3, 'fist'], [.12, .15, 'fist'], easeOut(prog(u, -.55, -.2)))
  : u < 0 ? mixA([.12, .15, 'fist'], [2.2, .2, 'open'], ease(prog(u, -.18, 0))) : mixA([2.2, .2, 'open'], [2.0, .05, 'open'], easeOut(prog(u, 0, .4)));
S.hook = function(c, lt, s, X, u, o = {}){
  const z = ease(prog(u, .06, .55)), f = S.koiPath(Math.max(u, 0));
  const sh = shakeXY(X.t, 4 + 16*kick(u, [0], .4));
  // camera: medium shot on the kid (Mauricio fishing behind him), then a crash zoom that rides up with the koi
  const w0 = ease(prog(u, -.6, 0));
  const wide = {x:lerp(-90, -40, w0), y:lerp(250, 230, w0), z:lerp(1.34, 1.44, w0)};
  const cam = {x:lerp(wide.x, f.x - 540 + 30, z), y:lerp(wide.y, f.y - 960 + 120, z) + NP.SAFE.y*(1 - z), z:lerp(wide.z, 2.65, z)*NP.SAFE.z, r:lerp(0, -.04, z)};
  cam.y += NP.SAFE.y*z;
  c.save(); c.translate(sh[0], sh[1]);
  SET.lake(c, X.t, cam, {ducks:u < .4, frog:true});
  layer(c, cam, 1, c => {
    const after = u >= 0, armR = S.throwArm(u), armL = u < -.18 ? mixA('down', [.9, -.6, 'open'], easeOut(prog(u, -.55, -.2))) : mixA([.9, -.6, 'open'], [1.3, .1, 'open'], easeOut(prog(u, -.18, .1)));
    const lean = u < -.18 ? lerp(0, -.1, easeOut(prog(u, -.55, -.2))) : lerp(-.1, .14, easeOut(prog(u, -.18, .15)));
    const expr = u < -.18 ? 'determined' : u < .25 ? 'laugh' : 'happy';
    const tilt = u < -.18 ? 0 : u < 0 ? lerp(0, .5, prog(u, -.18, 0)) : .9;
    // Mauricio, fishing at the far end of the dock, one eyebrow up
    S.mFh(c, 215, 1556, 1.12, s, lt, X, [[-9, 'suspicious', 'down|rod', [.9, 0]]], {p:{hold:GF.rod({ang:-.95, len:520, bend:.1, to:[640, 1700], mx:215, my:1556, ms:1.12})}});
    S.kid(c, GX, GY, GS, s, lt, X, [[-9, expr, 'down|down']], {p:{expr, armL, armR, lean, look:[.7, -.5], hold:S.bagHold({t:X.t, koi:!after, water:after ? .22 : 1, tilt, slosh:after ? 3 : 1})}});
    if (u > -.2 && u < .08) P.motion(c, GX + 330, GY - 380, -1.2, 3, 170, 'rgba(255,255,255,.9)');
    // water spray leaving the bag
    if (u >= 0 && u < .9){ const R = rng(6); for (let i = 0; i < 14; i++){ const a = -1.3 + R()*.9, v = 500 + R()*500, px = 745 + Math.cos(a)*v*u, py = 1030 + Math.sin(a)*v*u + 900*u*u, r = (8 + R()*16)*(1 - u*.6);
      c.beginPath(); c.ellipse(px, py, r*.8, r, a, 0, TAU); c.fillStyle = 'rgba(200,236,255,.95)'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); } }
    // the tiny koi, tumbling up and away
    if (u >= 0){ P.koi(c, f.x, f.y, .5, X.t, {kind:'baby', expr:u < .12 ? 'happy' : 'wow', rot:f.r + Math.sin(u*9)*.15, wag:16});
      if (u > .25) P.motion(c, f.x - 190, f.y + 120, -.9 + Math.PI, 3, 120, 'rgba(255,255,255,.85)'); }
  });
  c.restore();
  if (z > .15) speedLines(c, X.t, 540, 900, {n:30, inner:430, color:`rgba(255,255,255,${.55*clamp((z - .15)*3)})`});
};
T('kj_hook', (c, lt, s, X) => S.hook(c, lt, s, X, lt - .06), s => [[.04, 'whoosh', .5], [.36, 'pop', .35]]);

// ================================================================= 2 — "...pet koi into a" (wide: the koi arcs over the lake; everybody's head turns)
T('kj_fly', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 2.12;
  const cam = camAt([[0, 40, 40, 1.06], [1.0, 30, 120, 1.12]], lt);
  const k = prog(gt, 1.12, hit), fx = lerp(-40, 790, k), fy = lerp(260, 1400, easeIn(k)*.85 + k*.15), fr = lerp(.2, 1.25, k);
  SET.lake(c, X.t, cam, {dockX:420});
  layer(c, cam, 1, c => {
    S.mFh(c, 130, 1556, .82, s, lt, X, [[1.12, 'wow', 'down|rod', [.8, -.4]], [1.9, 'shock', 'down|rod', [.9, .3]]], {p:{hold:GF.rod({ang:-.95, len:420, bend:.1, to:[820, 1480], mx:130, my:1556, ms:.82})}});
    S.kid(c, 300, 1552, .8, s, lt, X, [[1.12, 'laugh', 'fwd|fwd', [.8, -.4]], [1.9, 'happy', 'wave|wave', [.8, .2]]], {p:{hold:null}});
    P.heron(c, 560, 1548, .5, X.t, {k:.05});
    P.koi(c, fx, fy, .38, X.t, {kind:'baby', expr:'wow', rot:fr, wag:18}); P.motion(c, fx - 150, fy - 120, fr + Math.PI, 3, 110, 'rgba(255,255,255,.9)');
  });
}, s => [[.02, 'whoosh', .3]]);

// ================================================================= 3 — "lake." (SPLASH: the water swallows it, rings spread, the surface goes still... and something dark drifts by)
T('kj_splash', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [s.s + .02], () => {
    const cam = camAt([[0, 40, 90, 1.12], [.68, 40, 120, 1.2]], lt);
    SET.lake(c, X.t, cam, {dockX:420, mid:c => {
      const a = prog(lt, .25, .68)*.34; if (a > 0) P.koi(c, 760 + lt*60, 1420, 1.35, X.t, {kind:'giant', dark:a, flip:true, wag:2.2});
      P.wsplash(c, 790, 1420, 1.3, lt/.6, {seed:4}); P.ripples(c, 790, 1430, 1.7, lt/1.0, 3); }});
    layer(c, cam, 1, c => {
      S.mFh(c, 130, 1556, .82, s, lt, X, [[2.12, 'shock', 'down|rod', [.9, .2]]], {p:{hold:GF.rod({ang:-.95, len:420, bend:.1, to:[820, 1480], mx:130, my:1556, ms:.82})}});
      S.kid(c, 300, 1552, .8, s, lt, X, [[2.12, 'laugh', 'wave|wave', [.8, .2]]], {p:{hold:null}});
    });
  });
}, s => [[0, 'splash', .9], [.04, 'pop', .3]]);

// ================================================================= 4 — "Set it free." (underwater: the koi rights itself, happy, hearts)
T('kj_free', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -80, 1.08], [.68, 40, -20, 1.16]], lt);
  SET.under(c, X.t, cam, {shadow:[-700 + lt*900, 520, 1.5, .16]});
  layer(c, cam, 1, c => {
    const k = easeOut(prog(lt, 0, .3)), fx = lerp(420, 560, k) + Math.max(0, lt - .3)*260, fy = lerp(-100, 820, k) + Math.sin(X.t*3)*14;
    P.bubbles(c, 430, 900, 900, X.t, 10, 1.2, 4);
    P.koi(c, fx, fy, .8, X.t, {kind:'baby', expr:lt < .2 ? 'wow' : 'happy', rot:lerp(1.4, 0, k), wag:lt < .3 ? 20 : 10});
    if (lt > .3){ const hk = pop(lt, .3, .25); c.save(); c.translate(fx + 150, fy - 190 - (lt - .3)*80); c.scale(hk, hk); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 6; MAU.heart(c, 0, 0, 40); c.fill(); c.stroke(); c.restore(); }
    sparkles(c, X.t, [[fx - 220, fy - 120], [fx + 260, fy + 40], [fx - 60, fy + 180]], {size:26});
  });
}, s => [[.05, 'whoosh', .35], [.34, 'heart', .5]]);

// ================================================================= 5 — "Happy ending," (golden hour on the dock: Mauricio thumbs up, the kid waves)
const dockEnd = (c, X, cam, o = {}) => SET.lake(c, X.t, cam, Object.assign({gold:1, dockX:780}, o));
T('kj_happy', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 20, 170, 1.36], [.52, 30, 150, 1.42]], lt);
  dockEnd(c, X, cam);
  layer(c, cam, 1, c => {
    S.mFh(c, 330, 1556, 1.32, s, lt, X, [[3.48, 'happy', 'down|thumb', [.3, 0]], [3.8, 'laugh', 'thumb|thumb']]);
    S.kid(c, 680, 1556, 1.2, s, lt, X, [[3.48, 'happy', 'down|wave', [.8, .2]], [3.8, 'laugh', 'down|wave', [.8, .1]]], {p:{hold:S.bagHold({t:X.t, koi:false, water:.2, s:.5})}});
    sparkles(c, X.t, [[160, 820], [920, 760], [260, 1050], [880, 1120], [560, 520]], {size:30});
  });
  P.cbanner(c, 'THE END', 540, 330, prog(gt, 3.52, 3.74), {size:120, sub:'♥ ♥ ♥'});
}, s => [[.05, 'sparkle', .6], [.2, 'pop', .5]]);

// ================================================================= 6 — "right?" (push in; the smiles falter, a bubble pops behind them)
T('kj_right', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 30, 200, 1.42], [.56, 40, 165, 1.6]], lt);
  dockEnd(c, X, cam, {gold:1 - prog(lt, .1, .56)*.4, dusk:prog(lt, .2, .56)*.3, mid:c => { P.ripples(c, 920, 1420, 1.2, (lt*1.2) % 1, 2); const bk = (lt*2) % 1; dot(c, 930, 1400 - bk*50, 12 + bk*10, 'rgba(255,255,255,.7)', 4); }});
  layer(c, cam, 1, c => {
    S.mFh(c, 330, 1556, 1.32, s, lt, X, [[4.0, 'smug', 'hips|thumb', [.3, 0]], [4.3, 'nervous', 'hips|hips', [1, .2]]]);
    S.kid(c, 680, 1556, 1.2, s, lt, X, [[4.0, 'happy', 'down|wave', [.8, .2]], [4.3, 'oops', 'down|fwd', [1, .3]]], {p:{hold:S.bagHold({t:X.t, koi:false, water:.2, s:.5})}});
  });
}, s => [[.3, 'sting', .3]]);

// ================================================================= 7 — "Wrong." (everything freezes grey; the stamp drops; Mauricio's grin falls)
T('kj_wrong', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 4.62;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 40, 165, 1.6], [.8, 40, 150, 1.66]], lt);
    const XF = Object.assign({}, X, {t:gt < hit ? X.t : s.s + .06});
    c.save(); if (gt >= hit) c.filter = 'grayscale(1)';
    dockEnd(c, XF, cam, {gold:.6, dusk:.3});
    layer(c, cam, 1, c => {
      S.mFh(c, 330, 1556, 1.32, s, lt, XF, [[4.56, 'smug', 'hips|hips'], [hit, 'deadpan', 'down|down', [0, 0]]]);
      S.kid(c, 680, 1556, 1.2, s, lt, XF, [[4.56, 'oops', 'down|fwd'], [hit, 'shock', 'down|down', [0, 0]]], {p:{hold:S.bagHold({t:XF.t, koi:false, water:.2, s:.5})}});
    });
    c.restore();
    stamp(c, 'WRONG.', 560, 700, prog(gt, hit, hit + .16), {color:'#D7261E', size:170, rot:-.14});
  });
}, s => [[.06, 'scratch', .6], [.08, 'stamp', .9], [.1, 'boom', .6]]);

// ================================================================= 8 — "Years later," (seasons whip past the lake, calendar pages flip)
T('kj_years', (c, lt, s, X) => {
  const gt = s.s + lt, sk = lt/.66*3.3;
  const cam = camAt([[0, 20, 120, 1.0], [.66, 20, 160, 1.1]], lt);
  SET.lake(c, X.t, cam, {seasonK:sk, dockX:420, dusk:.35 + prog(lt, 0, .66)*.2, fog:.2});
  const mo = ['JAN', 'MAR', 'JUN', 'SEP', 'DEC', 'FEB'][Math.floor(lt*9) % 6];
  c.save(); c.translate(790, 470); c.rotate(.1); c.scale(.9, .9); icon(c, 'calendar', 0, 0, 1.3, X.t, {month:mo, day:Math.floor(lt*50) % 28 + 1}); c.restore();
  slam(c, 'YEARS LATER', 540, 880, prog(lt, .06, .22), {size:130, rot:-.05, color:'#FFFFFF'});
}, s => [[0, 'whoosh', .4], [.3, 'twinkle', .35]]);

// ================================================================= 9 — "the neighbors called me." (Mauricio answers the phone; the neighbours point at the lake)
T('kj_neigh', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 40, 175, 1.2], [1.2, 60, 185, 1.34]], lt);
  SET.lake(c, X.t, cam, {dockX:820, dusk:.5, fog:.25, ducks:false});
  layer(c, cam, 1, c => {
    S.g(c, 'granny', 700, 1556, 1.05, s, lt, X, [[6.02, 'shock', 'point|down', [1, .2]], [6.8, 'scream', 'point|wag', [1, .3]]]);
    S.g(c, 'grandpa', 900, 1556, .95, s, lt, X, [[6.02, 'scream', 'wag|down', [1, .2]], [6.8, 'shock', 'point|point', [1, .3]]]);
    S.mFh(c, 300, 1556, 1.32, s, lt, X, [[6.02, 'neutral', 'down|phone', [0, 0]], [6.56, 'wow', 'down|phone', [.4, .1]], [6.9, 'nervous', 'down|phone', [.9, .2]]], {p:{hair:'none'}});
  });
  P.call(c, 800, 520, .5, X.t, pop(lt, .02, .22), {name:'NEIGHBORS', initial:'N'});
  slam(c, '!', 960, 700, pop(lt, .5, .2), {size:200, color:'#FF4D4D'});
}, s => [[0, 'ring', .4, .6], [.52, 'gasp', .5]]);

// ================================================================= 10-11 — the boat: Mauricio rows through the fog; a THUMP; a fin slices past
const BX = 470, BY = 1590;
S.boatScene = function(c, lt, s, X, cam, o = {}){
  const bob = Math.sin(X.t*1.8)*8 + (o.jolt || 0), tilt = Math.sin(X.t*1.3)*.02 + (o.tilt || 0);
  SET.lake(c, X.t, cam, Object.assign({dock:false, dusk:.9, fog:.7, ducks:false, mid:c => {
    if (o.under) o.under(c);
    c.save(); c.translate(BX, BY + bob); c.rotate(tilt); c.translate(-BX, -BY);
    GF.boat.back(c, BX, BY, 1, X.t);
    o.who(c);
    GF.boat.front(c, BX, BY, 1, X.t, {water:'rgba(20,60,100,.6)'});
    c.restore();
    if (o.after) o.after(c);
  }}, o.set || {}));
};
T('kj_boat', (c, lt, s, X) => {
  const gt = s.s + lt, thump = 7.92;
  S.frame(c, s, lt, X, [thump], () => {
    const cam = camAt([[0, 30, 300, 1.2], [.7, 40, 320, 1.3], [1.16, 40, 330, 1.42]], lt);
    const k = kick(gt, [thump], .5), a = prog(gt, 7.3, thump)*.55 + (gt >= thump ? .1 : 0);
    S.boatScene(c, lt, s, X, cam, {jolt:-k*34, tilt:k*.07, under:c => { if (a > 0) P.koi(c, BX + 40, BY + 200, 1.8, X.t, {kind:'giant', dark:a, flip:true, wag:2.4, glow:1}); }, who:c => {
      S.mFh(c, BX - 40, BY - 40, 1.18, s, lt, X, [[7.22, 'happy', 'down|hips', [.4, 0]], [7.6, 'think', 'down|hips', [.5, .5]], [thump, 'shock', 'hips|hips', [0, .6]]], {p:{lean:k*.15}});
    }, after:c => { if (gt >= thump){ P.ripples(c, BX, BY + 110, 1.7, (gt - thump)/.9, 3); } }});
    layer(c, cam, 1, c => { if (gt >= thump) P.impact(c, 760, 1180, prog(gt, thump, thump + .5), 'THUMP!', {r:170, size:74, rot:.1}); });
  });
}, s => [[.7, 'thud', 1], [.72, 'rumble', .5]]);

T('kj_boat2', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [8.4], () => {
    const cam = camAt([[0, 40, 330, 1.42], [1.08, 20, 300, 1.3]], lt);
    const fx = lerp(1150, 200, ease(prog(lt, 0, 1.0))), sw = kick(gt, [8.42], .8);
    S.boatScene(c, lt, s, X, cam, {jolt:-sw*20, tilt:Math.sin(X.t*9)*.04*sw, who:c => {
      S.mFh(c, BX - 40, BY - 40, 1.18, s, lt, X, [[8.38, 'scream', 'tug|tug', [.9, .2]], [8.9, 'scream', 'wide|wide', [1, .1]]], {p:{shake:.4}});
    }, after:c => { P.fin(c, fx, 1660, 1.0, X.t, {flip:true}); }});
  });
}, s => [[.08, 'sting', .5], [.3, 'gasp', .5]]);

// ================================================================= 12 — "Same little koi." (the giant rises beside the boat; the heart scar matches the old photo)
T('kj_same', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [s.s + .02], () => {
    const cam = camAt([[0, 0, 280, 1.12], [.2, -40, 200, 1.4, 0, 'snap'], [1.0, -40, 190, 1.5]], lt);
    const up = easeOut(prog(lt, 0, .45)), ky = lerp(1800, 1250, up);
    SET.lake(c, X.t, cam, {dock:false, dusk:.9, fog:.6, ducks:false, mid:c => { P.wsplash(c, 540, 1560, 1.9, lt/.8, {seed:3}); }});
    layer(c, cam, 1, c => {
      P.koi(c, 425, ky, 1.4, X.t, {kind:'giant', expr:lt < .55 ? 'gape' : 'calm', look:[lt > .6 ? 1 : 0, 0], rot:lerp(-.5, -.04, up), wag:2.6, flip:false});
      // red ring around the heart
      const ck = prog(gt, 9.78, 10.1); if (ck > 0){ c.save(); c.translate(425 + 10, ky + 28*1.4 + 6); c.translate(0, 0); c.rotate(-.1);
        c.beginPath(); c.ellipse(0, 0, 80, 70, 0, -1.4, -1.4 + TAU*ck); c.lineWidth = 16; c.strokeStyle = '#E03131'; c.stroke(); c.restore(); }
    });
    const pk = pop(gt, 9.9, .3); if (pk > 0){ c.save(); c.translate(830, 480); c.rotate(.08); c.scale(.8*pk, .8*pk); P.polaroid(c, 0, 0, 1, 0, 1, X.t, {label:'TINY!'}); c.restore(); }
  });
}, s => [[0, 'splash', .8], [.2, 'sting', .6], [.48, 'ding', .6]]);
})();
