'use strict';
// =====================================================================
//  BLUE EYES — shot templates, part 1 (hook -> "Zero.").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio narrates AND acts inside the scenes (never in a circle): he is the
//  family's doctor, gets the panicked call, shrinks into the iris, travels in time.
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles, menacing} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, BE = window.BE;

// extra poses. Bust: {w:[wrist x, y], r, g, f(front)}; full body: [shoulder, elbow, glove]
Object.assign(MAU.POSES, {
  phone:{L:'down', R:{w:[176, 150], r:-.5, g:'fist', f:true}},
  phoneWow:{L:'cheek', R:{w:[176, 150], r:-.5, g:'fist', f:true}},
  phoneShh:{L:'stop', R:{w:[176, 150], r:-.5, g:'fist', f:true}},
  lens:{L:'down', R:{w:[-40, 120], r:-.2, g:'fist', f:true, s:1.1}},
  lensPoint:{L:'pointOut', R:{w:[-40, 120], r:-.2, g:'fist', f:true, s:1.1}},
});
Object.assign(ARM, {phone:[.55, -2.7, 'fist'], hold2:[.6, -1.45, 'fist'], holdHi:[1.3, -1.2, 'fist'], present:[1.25, -.35, 'open'], pointUp:[2.6, -.1, 'point'], swipe:[1.9, -.6, 'open'], reach:[1.5, -.15, 'point'], pat:[1.35, -.5, 'open']});
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };

// Doctor Mauricio: head mirror + stethoscope (+ lab coat in the bust framing)
S.mBdoc = (c, x, y, sc, s, lt, X, B, o = {}) => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:BE.doctorHead, prop:c2 => { BE.coatB(c2); if (o.phone) BE.phoneB(c2, X.t); if (o.lens) o.lens(c2); }}, o.p || {})}));
S.mFdoc = (c, x, y, sc, s, lt, X, B, o = {}) => S.mF(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:BE.doctorHead}, o.p || {})}));
S.dad = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, BE.SP.dad, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({eyeK:0}, o.p || {})}));
S.mom = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, BE.SP.mom, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({eyeK:0}, o.p || {})}));
S.kid = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, BE.SP.toddler, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({eyeK:1, extra:o.hat === false ? null : BE.partyHat}, o.p || {})}));
// the high chair (toddler stands "in" it: draw the kid, then S.chairFront)
S.chairBack = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); for (const sx of [-1, 1]) line(c, [[sx*110, 0], [sx*80, -420]], 22, OL), line(c, [[sx*110, 0], [sx*80, -420]], 12, '#F2C14E'); box(c, -120, -520, 240, 140, '#F2C14E', 8, 30); c.restore(); };
S.chairFront = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -200, -360, 400, 48, '#FFFFFF', 8, 20); box(c, -120, -316, 240, 120, '#F2C14E', 8, 16); c.restore(); };

// ================================================================= THE HOOK (u = seconds since frame 0; the loop shot plays u < 0)
// A baby in a sunlit crib opens her eyes: two glowing sky-blue irises. Crash zoom INTO her right eye until the iris fills the screen.
const CRIB = {x:540, y:1660, s:1.15}, BABY = {x:540, y:1548, s:1.05};
const EYE = [BABY.x + 36*.92*BABY.s, BABY.y - BABY.s*(330 + 8*.92)];
S.hookWorld = function(c, X, cam, u){
  SET.hospital(c, X.t, cam, {main:c => {
    P.mobile(c, 760, 760, .9, X.t);
    P.crib(c, CRIB.x, CRIB.y, CRIB.s, X.t, {tag:'BABY GIRL'});
    const open = u >= 0;
    BE.baby(c, BABY.x, BABY.y, BABY.s, X.t, {expr:open ? 'wow' : 'neutral', blink:!open, k:0, glow:open ? .45 + .4*Math.sin(X.t*6) : 0, wiggle:0, look:[0, 0]});
    if (open){ const tk = prog(u, 0, .35); if (tk < 1) sparkles(c, X.t, [[EYE[0] + 60, EYE[1] - 70], [EYE[0] - 140, EYE[1] - 80], [EYE[0] + 10, EYE[1] + 60]], {size:34*(1 - tk) + 8, color:'#BFF0FF'}); }
  }});
};
S.hook = function(c, lt, s, X, u){
  const zk = prog(u, .06, .62), k2 = zk*zk*(3 - 2*zk);
  const z0 = 1.22, z1 = 9.5, z = Math.exp(lerp(Math.log(z0), Math.log(z1), k2));
  const cam = {x:lerp(0, EYE[0] - 540, Math.min(1, k2*1.4)), y:lerp(170, EYE[1] - 960, Math.min(1, k2*1.4)), z, r:lerp(.015, -.04, k2)};
  if (u < 0){ cam.z = z0 - u*.12; cam.y = 170 + u*30; }
  if (u < .6){ const sh = shakeXY(X.t, 2 + 10*kick(u, [.02], .3)); c.save(); c.translate(sh[0], sh[1]); S.hookWorld(c, X, cam, u); c.restore(); }
  else {
    // macro: her eye fills the frame
    const mk = easeOut(prog(u, .6, 1.3));
    BE.skinFill(c, BE.SKIN.girl); glow(c, 120, 1500, 520, 'rgba(235,110,120,.3)'); glow(c, 980, 1560, 480, 'rgba(235,110,120,.26)');
    c.save(); c.translate(540, 960); c.rotate(lerp(-.08, .02, mk)); c.translate(-540, -960);
    BE.bigEye(c, 540, 960, lerp(150, 520, mk), X.t, {k:0, glow:.9, pupil:lerp(.6, .35, mk), look:[0, 0]});
    c.restore();
    sparkles(c, X.t, [[200, 520], [890, 600], [160, 1380], [930, 1300], [540, 380]], {size:40, color:'#E3FAFF'});
    if (u < .74){ c.fillStyle = `rgba(255,255,255,${1 - prog(u, .6, .74)})`; c.fillRect(0, 0, W, H); }
  }
  if (zk > .02 && zk < .99) speedLines(c, X.t, 540, 960, {n:36, inner:300, color:`rgba(255,255,255,${.75*Math.sin(zk*Math.PI)})`});
};
T('be_hook', (c, lt, s, X) => S.hook(c, lt, s, X, lt), s => [[.02, 'twinkle', .5], [.1, 'whoosh', .55], [.62, 'sparkle', .4]]);

// ================================================================= 2 — "eyes," (wide: Doctor Mauricio holds her up; mom and dad melt, dad snaps a photo)
T('be_doc', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 60, 260, 1.32, .02], [.86, 10, 230, 1.42, 0]], lt);
  SET.hospital(c, X.t, cam, {main:c => {
    P.crib(c, 140, 1660, .8, X.t);
    S.mom(c, 180, 1640, .95, s, lt, X, [[0, 'love', 'clap|clap']], {seed:2});
    S.dad(c, 950, 1640, 1.0, s, lt, X, [[0, 'happy', 'hold2|hold2']], {seed:5, p:{hold:(cc, {AL, AR}) => P.camera(cc, (AL.hx + AR.hx)/2, AL.hy - 30, .7)}});
    S.mFdoc(c, 560, 1760, 1.15, s, lt, X, [[0, 'happy', 'up|up', [0, -.8]], [1.8, 'laugh', 'up|up', [0, -.8]]], {p:{hold:(cc, {AL, AR}) => BE.baby(cc, (AL.hx + AR.hx)/2, Math.min(AL.hy, AR.hy) + 90, .78, X.t, {expr:'wow', k:0, glow:.7, look:[0, .3]})}});
  }});
  P.flash(c, 1010, 1200, prog(gt, 1.7, 1.95));
  for (let i = 0; i < 4; i++){ const u = (X.t*.6 + i/4) % 1; c.save(); c.globalAlpha = 1 - u; c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 4; MAU.heart(c, 230 + i*30 + Math.sin(u*6 + i)*30, 1000 - u*300, 26); c.fill(); c.stroke(); c.restore(); }
}, s => [[.4, 'pop', .3]]);

// ================================================================= 3 — "like two tiny pieces of sky." (both eyes, clouds drifting inside the irises)
T('be_sky', (c, lt, s, X) => {
  const gt = s.s + lt, k = ease(prog(lt, 0, s.d));
  BE.skinFill(c, BE.SKIN.girl);
  c.save(); c.translate(540, 960); c.scale(lerp(1.0, 1.14, k), lerp(1.0, 1.14, k)); c.rotate(lerp(.03, -.02, k)); c.translate(-540 + lerp(30, -30, k), -960);
  glow(c, 170, 1280, 360, 'rgba(235,110,120,.36)'); glow(c, 910, 1280, 360, 'rgba(235,110,120,.36)');
  // brows + nose + smile
  line(c, [[140, 610], [260, 570], [380, 600]], 14, 'rgba(201,138,58,.8)'); line(c, [[700, 600], [820, 570], [940, 610]], 14, 'rgba(201,138,58,.8)');
  c.beginPath(); c.moveTo(510, 1180); c.quadraticCurveTo(540, 1210, 570, 1180); c.lineWidth = 12; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(420, 1420); c.quadraticCurveTo(540, 1500, 660, 1420); c.lineWidth = 14; c.stroke();
  const lid = gt > 3.62 && gt < 3.78 ? Math.sin(prog(gt, 3.62, 3.78)*Math.PI) : 0;
  BE.bigEye(c, 275, 880, 150, X.t, {k:0, sky:1, glow:.35, look:[.1, -.1], lid});
  BE.bigEye(c, 805, 880, 150, X.t + .4, {k:0, sky:1, glow:.35, look:[.1, -.1], lid});
  c.restore();
  if (gt > 3.3){ const kk = pop(gt, 3.3, .3); sparkles(c, X.t, [[275, 640], [805, 640], [120, 980], [960, 980]], {size:38*kk, color:'#FFFFFF'}); }
  P.cbanner(c, 'PIECES OF SKY', 540, 300, prog(gt, 2.85, 3.1), {size:92, color:'#1C7ED6'});
}, s => [[.1, 'twinkle', .35]]);

// ================================================================= 4 — "Perfect, right?" (Mauricio, thumbs up and smug; dad's camera flashes behind)
T('be_perfect', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 200, 120, 1.55, -.02], [s.d, 230, 110, 1.62, 0]], lt);
  SET.hospital(c, X.t, cam, {fg:false, main:c => {
    S.dad(c, 1240, 1640, 1.0, s, lt, X, [[0, 'happy', 'hold2|hold2']], {seed:5, p:{hold:(cc, {AL, AR}) => P.camera(cc, (AL.hx + AR.hx)/2, AL.hy - 30, .7)}});
    P.flash(c, 1240, 980, prog(gt, 4.25, 4.5));
  }});
  S.mBdoc(c, 470, 1140, 1.05, s, lt, X, [[0, 'happy', 'thumbs'], [4.3, 'smug', 'thumbs', [.4, -.1]]]);
  sparkles(c, X.t, [[820, 1500], [880, 1340]], {size:30});
}, s => [[.32, 'snap', .4]]);

// ================================================================= 5 — "One year later," (whip to her first birthday)
T('be_later', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 120, 1.06, 0], [s.d, 40, 180, 1.2, .01]], lt);
  SET.home(c, X.t, cam, {main:c => {
    S.chairBack(c, 540, 1700, 1);
    S.kid(c, 540, 1460, .78, s, lt, X, [[0, 'happy', 'cheer|cheer']]);
    S.chairFront(c, 540, 1700, 1); P.cake(c, 680, 1370, .5, X.t);
    S.mom(c, 180, 1700, 1.0, s, lt, X, [[0, 'happy', 'clap|clap']], {seed:3, p:{extra:BE.partyHat}});
    S.dad(c, 900, 1700, 1.05, s, lt, X, [[0, 'happy', 'cheer|clap']], {seed:6, p:{extra:BE.partyHat}});
  }});
  P.cbanner(c, 'ONE YEAR LATER', 540, 320, prog(gt, 4.8, 5.05), {size:100});
}, s => [[0, 'whoosh', .45], [.15, 'pop', .3]]);

// ================================================================= 6 — "they were brown." (close on her: brown eyes. Dad's party hat falls off)
T('be_brown', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 300, 1.9, 0], [.3, 0, 230, 2.25, -.02], [s.d, 10, 220, 2.32, -.02]], lt);
  SET.home(c, X.t, cam, {couch:false, main:c => {
    S.dad(c, 880, 1640, 1.0, s, lt, X, [[0, 'happy', 'clap|clap'], [5.85, 'shock', 'flail|flail']], {seed:6, p:{extra:gt < 5.9 ? BE.partyHat : null}});
    if (gt > 5.9){ const u = gt - 5.9; c.save(); c.translate(960 + u*200, 1180 + u*u*1400); c.rotate(u*6); BE.partyHat(c, X.t); c.restore(); }
    S.chairBack(c, 540, 1700, 1);
    S.kid(c, 540, 1460, .78, s, lt, X, [[0, 'wow', 'down|down', [0, 0]], [5.9, 'talk', 'cheer|cheer', [0, 0]]], {p:{eyeGlow:0}});
    S.chairFront(c, 540, 1700, 1); P.cake(c, 700, 1370, .45, X.t);
  }});
  P.tag(c, 'BROWN!', 760, 1300, pop(gt, 5.8, .22), {t:X.t, color:'#8C5A3C', size:72, rot:-.06});
}, s => [[.3, 'stamp', .4]]);

// ================================================================= 7 — "Her dad called me," (he paces with the phone, sweating)
T('be_dadcall', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 260, 260, 1.45, .02], [s.d, 140, 240, 1.52, -.01]], lt);
  const sh = shakeXY(X.t, 3);
  c.save(); c.translate(sh[0], sh[1]);
  SET.home(c, X.t, cam, {main:c => {
    S.chairBack(c, 300, 1700, .85); S.kid(c, 300, 1490, .66, s, lt, X, [[0, 'happy', 'cheer|down']]); S.chairFront(c, 300, 1700, .85); P.cake(c, 300, 1410, .46, X.t, {out:true});
    const wx = lerp(1020, 820, prog(gt, 6.3, 7.1));
    S.dad(c, wx, 1700, 1.15, s, lt, X, [[0, 'nervous', 'phone|fist', [-.6, -.2]]], {seed:6, talk:.6, p:{flip:true, walk:X.t*10, hold:BE.phoneHold, sweat:1}});
  }});
  c.restore();
  P.qmarks(c, 820, 700, X.t, 2);
}, s => [[.1, 'tick', .25]]);

// ================================================================= 8 — "panicking." (Doctor Mauricio's office: the red phone hops off the desk)
T('be_ring', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 300, 1.25], [s.d, 40, 330, 1.38, .015]], lt), pick = 7.5;
  const ring = gt < pick ? Math.abs(Math.sin(X.t*40)) : 0;
  SET.clinic(c, X.t, cam, {behind:c => {
    S.mFdoc(c, 380, 1820, 1.35, s, lt, X, [[0, 'wow', 'down|down', [.7, .3]], [pick, 'oops', 'phone|down', [.6, 0]]], {mute:true, p:{hold:gt > pick ? (cc, {AR}) => { cc.save(); cc.translate(AR.hx - 10, AR.hy + 20); cc.rotate(-.4); cc.scale(.5, .5); BE.phoneB(cc, X.t); cc.restore(); } : null}});
  }, main:c => {
    // the desk phone
    c.save(); c.translate(600, 1440 - ring*26); c.rotate(Math.sin(X.t*50)*.08*ring); box(c, -110, -90, 220, 90, '#E03131', 8, 26); dot(c, 0, -46, 34, '#FFF4D6', 6);
    if (gt < pick){ c.beginPath(); c.moveTo(-110, -110); c.quadraticCurveTo(0, -170, 110, -110); c.lineWidth = 40; c.strokeStyle = OL; c.stroke(); c.lineWidth = 26; c.strokeStyle = '#E03131'; c.stroke(); }
    c.restore();
    if (gt < pick){ P.motion(c, 600, 1300, -Math.PI/2, 3, 120); text(c, 'RING!', 640 + Math.sin(X.t*30)*8, 1180, 90, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:14, rot:.1}); }
  }});
}, s => [[.02, 'ding', .35], [.2, 'ding', .3]]);

// ================================================================= 9 — "Dr. Mauricio," (diagonal split: Mauricio listens, dad yells into his phone)
T('be_drm', (c, lt, s, X) => {
  const gt = s.s + lt, k = ease(prog(lt, 0, s.d));
  // top-left: Mauricio in his office
  c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 760); c.lineTo(0, 1160); c.closePath(); c.clip();
  SET.clinic(c, X.t, {x:-120 + k*30, y:-40, z:1.25, r:0}, {desk:false});
  S.mBdoc(c, 400, 600, 1.12, s, lt, X, [[0, 'wow', 'phone', [.5, .2]], [8.2, 'nervous', 'phone', [.5, .3]]], {mute:true, phone:true});
  c.restore();
  // bottom-right: dad at home
  c.save(); c.beginPath(); c.moveTo(0, 1160); c.lineTo(W, 760); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.clip();
  SET.home(c, X.t, {x:200 - k*30, y:600, z:1.3, r:0}, {couch:false});
  const sh = shakeXY(X.t, 6);
  S.dad(c, 700 + sh[0], 2520 + sh[1], 2.2, s, lt, X, [[0, 'nervous', 'phone|flail', [-.5, -.3]]], {seed:6, talk:X.talk(lt), p:{flip:true, hold:BE.phoneHold, sweat:1}});
  c.restore();
  line(c, [[0, 1160], [W, 760]], 30, OL); line(c, [[0, 1160], [W, 760]], 16, '#FFFFFF');
}, s => [[0, 'whoosh', .35]]);

// ================================================================= 10 — "did the hospital swap my baby?" (dad's nightmare: two cribs whip-swap)
T('be_swap', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 300, 1.3, -.02], [s.d, 0, 260, 1.4, .02]], lt), sw = ease(prog(gt, 9.0, 9.4));
  SET.hospital(c, X.t, cam, {fg:false, main:c => {
    P.crib(c, 260, 1660, .85, X.t, {tag:'A'}); P.crib(c, 820, 1660, .85, X.t, {tag:'B'});
    const ax = lerp(260, 820, sw), bx = lerp(820, 260, sw), ay = 1560 - Math.sin(sw*Math.PI)*260, by = 1560 - Math.sin(sw*Math.PI)*120;
    BE.baby(c, ax, ay, .78, X.t, {expr:'wow', k:0, blanket:'#FFB3C7'});
    BE.baby(c, bx, by, .78, X.t + 1, {expr:'wow', k:1, blanket:'#A5D8FF', skin:BE.SKIN.swapBaby});
    if (sw > 0 && sw < 1){ P.motion(c, ax - 120, ay - 200, 0, 3, 160); P.motion(c, bx + 120, by - 200, Math.PI, 3, 160); }
    FX.arrow(c, [[300, 1080], [540, 900], [780, 1080]], prog(gt, 8.8, 9.1), {color:'#E03131'});
    FX.arrow(c, [[780, 1240], [540, 1380], [300, 1240]], prog(gt, 8.9, 9.2), {color:'#E03131'});
  }});
  // dream frame (scalloped white border) + dad's worried face peeking in
  c.save(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.rect(0, 0, W, H); for (let i = 0; i <= 26; i++){ const a = i*TAU/26; const px = 540 + Math.cos(a)*620 + Math.sin(a*6 + X.t)*20, py = 960 + Math.sin(a)*900; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.fill('evenodd'); c.restore();
  P.qmarks(c, 540, 520, X.t, 3);
  P.cbanner(c, 'SWAPPED?!', 540, 260, prog(gt, 9.05, 9.3), {size:110});
}, s => [[.55, 'whoosh', .45], [.9, 'boing', .3]]);

// ================================================================= 11 — "Nope." (Mauricio wags his finger)
T('be_nope', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 60, 140, 1.5], [s.d, 60, 130, 1.6, .02]], lt);
  S.frame(c, s, lt, X, [10.12], () => {
    SET.clinic(c, X.t, cam, {desk:false});
    S.mBdoc(c, 540, 1080, 1.15, s, lt, X, [[0, 'smug', 'stop', [0, 0]]], {p:{headX:Math.sin(X.t*14)*10}});
  }, {punch:.12});
  stamp(c, 'NOPE!', 540, 420, pop(gt, 10.12, .2), {color:'#E03131'});
}, s => [[.06, 'stamp', .5]]);

// ================================================================= 12 — "Same baby." (her baby photo on the wall vs her today: same girl)
T('be_same', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, -60, 200, 1.3, -.01], [s.d, 40, 220, 1.38, .01]], lt);
  SET.home(c, X.t, cam, {couchX:860, main:c => {
    P.photo(c, 230, 1020, 1.0, X.t, {rot:-.05, bg:'#FFE3EC', draw:(c, t) => BE.baby(c, 0, 230, .72, t, {expr:'wow', k:0})});
    S.kid(c, 860, 1440, .74, s, lt, X, [[0, 'talk', 'cheer|cheer']], {hat:false});
    S.mFdoc(c, 560, 1760, 1.15, s, lt, X, [[0, 'happy', 'point|pointHi', [-.8, -.2]], [10.8, 'happy', 'point|point', [.8, -.2]]], {p:{flip:false}});
  }});
  const ck = pop(gt, 10.62, .25);
  P.tag(c, 'SAME BABY', 540, 520, ck, {t:X.t, color:'#2F9E44', size:76});
  if (ck > 0){ c.save(); c.translate(780, 500); c.scale(ck*.5, ck*.5); icon(c, 'check', 0, 0, 1); c.restore(); }
}, s => [[.12, 'ding', .35]]);

// ================================================================= 13 — "Eye color comes from melanin," (Mauricio's magnifier on her eye)
T('be_exam', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, -40, 180, 1.4, 0], [s.d, 0, 200, 1.5, .01]], lt);
  SET.clinic(c, X.t, cam, {desk:false});
  S.mBdoc(c, 860, 1120, .95, s, lt, X, [[0, 'think', 'lens', [-.7, .3]], [12.0, 'wow', 'lensPoint', [-.7, .3]]]);
  S.kid(c, 330, 2330, 2.0, s, lt, X, [[0, 'wow', 'down|down', [.3, 0]]], {hat:false});
  // the magnifying glass over her eye: her brown iris, huge, full of melanin
  const LX = 410, LY = 1540, LR = 175;
  c.save(); line(c, [[LX + 120, LY - 130], [LX + 300, LY - 330]], 44, OL); line(c, [[LX + 120, LY - 130], [LX + 300, LY - 330]], 28, '#C68B4E');
  c.beginPath(); c.arc(LX, LY, LR, 0, TAU); c.save(); c.clip(); BE.skinFill(c, BE.SKIN.girl); BE.bigEye(c, LX, LY + 10, 110, X.t, {k:1, mel:.9, look:[.2, 0]}); c.restore();
  c.lineWidth = 26; c.strokeStyle = OL; c.stroke(); c.lineWidth = 14; c.strokeStyle = '#ADB5BD'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(LX - 80, LY - 90, 50, 22, -.7, 0, TAU); c.fill(); c.restore();
  P.tag(c, 'MELANIN', 400, 1150, pop(gt, 11.98, .25), {t:X.t, color:'#8C5A3C', size:80, to:[LX, LY - 60]});
}, s => [[.1, 'whoosh', .3], [.82, 'pop', .35]]);

// ================================================================= 14 — "the same pigment that colors your skin." (swatches fill with granules)
T('be_melanin', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 0, 1.0], [s.d, 0, 40, 1.1, .01]], lt);
  SET.paper(c, X.t, cam, {main:c => {
    const tones = ['#FBE3D0', '#EFC3A1', '#D49A6A', '#A8693F', '#6B3E22'];
    tones.forEach((col, i) => { const kk = pop(gt, 12.5 + i*.14, .3); if (kk <= 0) return; const x = 140 + i*200, y = 980 + Math.sin(X.t*2 + i)*10;
      c.save(); c.translate(x, y + (1 - kk)*300); c.rotate((i - 2)*.04); box(c, -84, -150, 168, 300, '#FFFFFF', 8, 16); box(c, -66, -132, 132, 180, col, 6, 10);
      const n = 1 + i*3; for (let g = 0; g < n; g++) P.granule(c, -50 + (g % 4)*32, 80 + Math.floor(g/4)*28 - 10, 11, X.t, g + i);
      c.restore(); });
    FX.arrow(c, [[120, 1260], [540, 1300], [960, 1260]], prog(gt, 13.0, 13.4), {color:'#8C5A3C'});
    text(c, 'MORE MELANIN = DARKER', 540, 1400, 54, {font:FONT_T, weight:400, color:'#8C5A3C', alpha:prog(gt, 13.2, 13.4)});
    S.mFdoc(c, 820, 1920, 1.0, s, lt, X, [[0, 'talk', 'down|present', [-.8, -.4]], [13.2, 'happy', 'present|present', [-.8, -.4]]], {p:{flip:false}});
  }});
  P.cbanner(c, 'MELANIN', 540, 330, prog(gt, 12.42, 12.62), {size:120, color:'#8C5A3C'});
}, s => [[.12, 'pop', .3], [.5, 'pop', .25], [.9, 'pop', .25]]);

// ================================================================= 15 — "Many babies are born with very little of it." (the nursery: almost-empty melanin jars)
T('be_babies', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, -260, 260, 1.32, 0], [s.d, 260, 240, 1.32, 0]], lt);
  SET.hospital(c, X.t, cam, {fg:false, main:c => {
    const bl = ['#FFB3C7', '#A5D8FF', '#FFE066', '#B2F2BB', '#D0BFFF'];
    for (let i = 0; i < 5; i++){ const x = -300 + i*400;
      P.crib(c, x, 1660, .7, X.t);
      BE.baby(c, x, 1578, .74, X.t + i*.7, {expr:i % 2 ? 'wow' : 'neutral', k:.05 + (i % 3)*.06, blanket:bl[i], look:[Math.sin(X.t + i)*.4, 0], skin:BE.TONES[[1, 4, 0, 5, 2][i]]});
      // little melanin jar above each crib
      c.save(); c.translate(x, 960 + Math.sin(X.t*2 + i)*8); box(c, -54, -70, 108, 140, 'rgba(255,255,255,.75)', 6, 14); box(c, -60, -86, 120, 22, '#ADB5BD', 5, 6);
      c.fillStyle = '#A8682E'; c.fillRect(-48, 52, 96, 12); P.granule(c, -10, 44, 10, X.t, i); c.restore(); }
    S.mFdoc(c, lerp(-200, 900, prog(gt, 14.0, 16.0)), 1760, .9, s, lt, X, [[0, 'talk', 'down|down', [.6, -.5]]], {p:{walk:X.t*9}});
  }});
  P.cbanner(c, 'VERY LITTLE', 540, 320, prog(gt, 15.0, 15.25), {size:110, color:'#8C5A3C'});
}, s => [[.3, 'pop', .25], [1.1, 'pop', .25]]);

// ================================================================= 16 — "Then the iris starts making more." (inside the iris: a melanocyte pumps out melanin)
T('be_factory', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 0, 1.0, 0], [s.d, 40, -20, 1.22, .02]], lt);
  SET.inside(c, X.t, cam, {mel:lerp(.15, .45, prog(gt, 16, 17.7)), main:c => {
    P.melanocyte(c, 440, 900, 1.25, X.t, {pump:1});
    const R = rng(5); for (let i = 0; i < 18; i++){ const a = i*TAU/18 + .3, u = ((X.t*.7 + R()) % 1); P.granule(c, 440 + Math.cos(a)*(220 + u*500), 900 + Math.sin(a)*(220 + u*500), 14, X.t, i); }
    c.save(); c.translate(860, 1380); c.rotate(Math.sin(X.t*1.3)*.08);
    S.mF(c, 0, 0, .78, s, lt, X, [[0, 'wow', 'fwd|down', [-.8, -.3]], [16.8, 'starstruck', 'pointHi|up', [-.8, -.4]]], {p:{over:BE.mask}});
    c.restore();
    for (let i = 0; i < 5; i++){ const u = (X.t*.5 + i/5) % 1; dot(c, 900 + Math.sin(u*8 + i)*20, 1000 - u*400, 8 + i*2, 'rgba(255,255,255,.6)', 3); }
  }});
  P.tag(c, 'MELANIN FACTORY', 540, 300, pop(gt, 16.3, .25), {t:X.t, color:'#8C5A3C', size:66});
}, s => [[.1, 'whoosh', .35], [.6, 'pop', .25], [1.1, 'pop', .25]]);

// ================================================================= 17 — "A lot more." (an avalanche of granules buries Mauricio)
T('be_lot', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 40, 40, 1.15], [s.d, 40, 60, 1.25, -.02]], lt), pile = ease(prog(gt, 17.7, 18.3));
  const sh = shakeXY(X.t, 8*prog(gt, 17.7, 17.9));
  c.save(); c.translate(sh[0], sh[1]);
  SET.inside(c, X.t, cam, {mel:.85, main:c => {
    S.mF(c, 540, 1500, .95, s, lt, X, [[0, 'shock', 'flail|flail', [0, -.8]], [18.1, 'laugh', 'up|up', [0, -.4]]], {p:{over:BE.mask}});
    // falling granules
    const R = rng(9); for (let i = 0; i < 70; i++){ const x = 100 + R()*880, sp = 900 + R()*700, y = -100 + ((X.t*sp*.3 + R()*2000) % 2000); P.granule(c, x, y, 14 + R()*10, X.t, i); }
    // the pile
    const top = lerp(1700, 1240, pile); c.fillStyle = '#7A4720'; c.beginPath(); c.moveTo(-200, 2400); c.lineTo(-200, top + 140); c.quadraticCurveTo(540, top - 140, 1280, top + 140); c.lineTo(1280, 2400); c.closePath(); c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
    const G = rng(2); for (let i = 0; i < 60; i++){ const gx = -100 + G()*1300, gy = top + 40 + G()*500; if (gy > top + Math.abs(gx - 540)*.3 - 40) P.granule(c, gx, gy, 18, X.t, i); }
  }});
  c.restore();
  slam(c, 'A LOT!', 540, 420, pop(gt, 17.76, .25), {size:170, t:X.t, wobble:.02});
}, s => [[.05, 'rumble', .25], [.5, 'pop', .3]]);

// ================================================================= 18 — "So, brown." (the iris fills with melanin: blue turns brown)
T('be_sobrown', (c, lt, s, X) => {
  const gt = s.s + lt, k = ease(prog(gt, 18.4, 19.0));
  const cam = camAt([[0, 0, 0, 1.0, 0], [s.d, 0, 0, 1.06, .02]], lt);
  SET.paper(c, X.t, cam, {col:'#FFF0E0', main:c => {
    c.save(); c.translate(540, 820); c.rotate(lerp(-.04, .03, k)); c.translate(-540, -820);
    BE.bigEye(c, 540, 820, 300, X.t, {k, mel:k, look:[0, 0], glow:(1 - k)*.5});
    c.restore();
    // swirl of granules flying into the iris
    for (let i = 0; i < 14; i++){ const a = i*TAU/14 + X.t*1.5, rr = lerp(560, 120, (prog(gt, 18.36, 19.0) + i*.05) % 1); P.granule(c, 540 + Math.cos(a)*rr, 820 + Math.sin(a)*rr*.6, 16, X.t, i); }
  }});
  S.mBdoc(c, 860, 1700, .7, s, lt, X, [[0, 'talk', 'present', [-.6, -.6]], [18.9, 'happy', 'shrug', [-.6, -.6]]]);
  P.cbanner(c, 'BROWN', 540, 300, prog(gt, 18.9, 19.12), {size:130, color:'#8C5A3C'});
}, s => [[.1, 'sparkle', .3], [.55, 'pop', .35]]);

// ================================================================= 19 — "But here's the crazy part." (lights down, Mauricio leans in)
T('be_crazy', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 40, 140, 1.4], [s.d, 40, 120, 1.7, -.03]], lt), dk = prog(lt, 0, .4);
  SET.clinic(c, X.t, cam, {desk:false});
  c.fillStyle = `rgba(10,8,30,${.72*dk})`; c.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 900, 700, `rgba(255,230,160,${.35*dk})`); c.restore();
  menacing(c, X.t, {alpha:dk});
  const z = lerp(1.0, 1.25, ease(prog(lt, 0, s.d)));
  S.mBdoc(c, 540, 1060 + (1 - z)*200, 1.1*z, s, lt, X, [[0, 'suspicious', 'scheme', [0, 0]], [19.9, 'smug', 'pointCam', [0, 0]]]);
}, s => [[.05, 'piano', .4]]);

// ================================================================= 20 — "Blue eyes have no blue in them." (the scanner finds 0% blue pigment)
T('be_scan', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, -40, 1.04, 0], [s.d, 0, 0, 1.12, .01]], lt), v = lerp(100, 0, ease(prog(gt, 21.0, 22.0)));
  SET.paper(c, X.t, cam, {col:'#E7F5FF', ray:'rgba(116,192,252,.25)', main:c => {
    BE.bigEye(c, 480, 720, 230, X.t, {k:0, glow:.4, look:[.4, .2]});
    S.mFdoc(c, 860, 1900, 1.05, s, lt, X, [[0, 'determined', 'down|reach', [-.8, -.6]], [21.6, 'wow', 'down|reach', [-.8, -.6]]], {p:{flip:false, hold:(cc, {AR}) => P.scanner(cc, AR.hx - 30, AR.hy - 30, .9, X.t, gt > 20.8 ? 1 : 0)}});
  }});
  P.readout(c, 400, 1380, pop(gt, 20.9, .3), X.t, v);
}, s => [[.25, 'zap', .3], [1.3, 'tick', .3]]);

// ================================================================= 21 — "Zero." (slam)
T('be_zero', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 0, 1.1], [s.d, 0, 0, 1.2, .03]], lt);
  S.frame(c, s, lt, X, [22.46], () => {
    SET.paper(c, X.t, cam, {col:'#FFE3E3', ray:'rgba(255,107,107,.3)'});
    S.mBdoc(c, 540, 1500, 1.0, s, lt, X, [[0, 'shock', 'cheeks', [0, 0]]]);
  }, {punch:.15});
  burst(c, 540, 600, 300*pop(gt, 22.44, .2), {color:'#FFE14D', spikes:14, seed:2});
  slam(c, 'ZERO!', 540, 600, pop(gt, 22.46, .22), {size:220, t:X.t, color:'#FFFFFF', wobble:.02});
}, s => [[.06, 'hit', .5]]);
})();
