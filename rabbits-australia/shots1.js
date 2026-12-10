'use strict';
// =====================================================================
//  RABBITS — shot templates, part 1 (hook -> "But there is a problem").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio narrates AND acts inside the scenes (never in a circle) and lip-syncs to the voice.
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA;
Object.assign(ARM, {cheek:[.62, -2.62, 'open'], tool:[1.3, -1.0, 'fist'], mega:[1.15, -1.7, 'fist'], phone:[.7, -2.2, 'fist'], pres:[1.5, -.5, 'open']});
// Mauricio in his outback hat
S.mH = (c, x, y, sc, s, lt, X, B, o = {}) => S.mF(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:RB.hat, hair:'none'}, o.p || {})}));
S.mBH = (c, x, y, sc, s, lt, X, B, o = {}) => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:RB.hat, hair:'none'}, o.p || {})}));
// big rolling number (geometric growth looks right for "millions")
RB.fmt = n => Math.round(n).toLocaleString('en-US');
RB.grow = (a, b, k) => Math.exp(lerp(Math.log(a), Math.log(b), clamp(k)));
RB.num = (c, str, x, y, size, k = 1, col = '#FFE14D', rot = 0) => { if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); text(c, str, 0, 0, size, {font:FONT_T, weight:400, color:col, stroke:OL, strokeW:size*.2, shadow:'rgba(0,0,0,.35)'}); c.restore(); };
const R = RB;
// an orange carrot
P.carrot = (c, x, y, s, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); poly(c, [[-18, -50], [18, -50], [0, 60]], '#FF8A1F', 6); for (const a of [-.5, 0, .5]){ c.save(); c.translate(0, -50); c.rotate(a); c.beginPath(); c.ellipse(0, -26, 9, 28, 0, 0, TAU); c.fillStyle = '#4FB04A'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); } c.restore(); };
P.cabbage = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); dot(c, 0, 0, 60, '#8ED35E', 7); dot(c, -14, -8, 36, '#B6EB7C', 5); line(c, [[0, -40], [4, 30]], 4, 'rgba(40,90,30,.6)'); c.restore(); };
P.tuft = (c, x, y, s, t = 0, seed = 0) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  [[-40, -120, -.35, '#5FBF3E'], [-14, -170, -.12, '#7ED957'], [12, -150, .1, '#4FB04A'], [38, -125, .32, '#6BCB46'], [0, -100, 0, '#8FE05F']].forEach(([bx, h, lean, col], i) => {
    const sw = Math.sin(t*2.4 + seed + i)*10; c.beginPath(); c.moveTo(bx - 14, 0); c.quadraticCurveTo(bx - 10 + lean*40 + sw*.5, h*.55, bx + lean*120 + sw, h); c.quadraticCurveTo(bx + 12 + lean*40 + sw*.5, h*.5, bx + 14, 0); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); });
  c.restore(); };
// a rabbit tumbling through the air (mini)
const flyer = (c, x, y, s, t, rot, o = {}) => { c.save(); c.translate(x, y); c.rotate(rot); P.mini(c, 0, 0, s, t, o.ph || 0, Object.assign({still:true}, o)); c.restore(); };

// ================================================================= THE HOOK: the farmer opens the crate, 24 rabbits burst out, crash zoom.
// Used by shot 1 and by the very end of the last shot (so the reel loops).
S.hookScene = function(c, lt, s, X){
  const z = ease(prog(lt, .3, 1.1)), sh = shakeXY(X.t, 3 + 16*kick(lt, [.3], .4));
  const cam = {x:lerp(0, 20, z), y:lerp(455, 480, z), z:lerp(.98, 1.1, z), r:lerp(0, -.02, z)};
  c.save(); c.translate(sh[0], sh[1]);
  SET.farm(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const tilt = lerp(.18, 0, ease(prog(lt, .0, .35)));
    S.g(c, 'farmer', 375, 1640, 1.4, s, lt, X, [[-9, 'happy', 'fwd|fwd', [.8, .3]]], {p:{lean:tilt, look:[.9, .3]}});
    P.crate(c, 740, 1640, 1.0, easeOut(prog(lt, .2, .65)), X.t, {});
    const N = 12;
    for (let i = 0; i < N; i++){ const u = lt - (.28 + i*.04); if (u < 0 || u > 1.6) continue; const a = -Math.PI/2 + (i - (N - 1)/2)*.2, v = 640 + (i % 4)*90;
      flyer(c, 740 + Math.cos(a)*v*u, 1440 + Math.sin(a)*v*u + 760*u*u, .62, X.t, Math.sin(u*9 + i)*.6 + u*2, {ph:i, flip:i % 2}); }
    if (lt > .25 && lt < .7) P.dust(c, 740, 1450, .9, (lt - .25)/.45, 8, 3);
  });
  c.restore();
  if (z > .1) speedLines(c, X.t, 540, 900, {n:26, inner:440, color:`rgba(255,255,255,${.5*clamp((z - .1)*3)})`});
};
T('rb_hook', (c, lt, s, X) => S.hookScene(c, lt, s, X), s => [[.04, 'whoosh', .5], [.3, 'pop', .5], [.5, 'sparkle', .35]]);

// ================================================================= 2 — "rabbits loose on his farm." (wide: a flood of rabbits across the paddock)
T('rb_loose', (c, lt, s, X) => {
  const cam = camAt([[0, 0, 260, 1.12], [1.84, 40, 200, 1.0]], lt);
  SET.farm(c, X.t, cam, {mid:c => { P.swarm(c, X.t, -900, 1130, 3200, 900, 70, 4, .5, {drift:140, rate:5}); }});
  layer(c, cam, 1, c => {
    S.g(c, 'farmer', 250, 1500, 1.4, s, lt, X, [[0, 'happy', 'up|up', [.9, .2]], [.9, 'haha', 'hips|up', [.9, .2]]]);
    P.crate(c, 640, 1500, .95, 1, X.t, {});
    P.swarm(c, X.t, -300, 1620, 1800, 700, 26, 9, .72, {drift:200, rate:5});
  });
}, s => [[.1, 'whoosh', .35], [.6, 'pop', .3], [1.2, 'pop', .3]]);

// ================================================================= 3 — "Just for fun." (the farmer grins, a rabbit peeks)
T('rb_fun', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 360, 1.5], [.74, 20, 360, 1.58]], lt);
  SET.farm(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.g(c, 'farmer', 400, 1645, 1.3, s, lt, X, [[0, 'happy', 'hips|hips'], [.3, 'trust', 'hips|point']]);
    P.rabbit(c, 270, 1750, .5, X.t, {expr:'happy', ears:.6});
    sparkles(c, X.t, [[170, 1050], [720, 1040], [600, 1300]], {size:28});
  });
}, s => [[.1, 'sparkle', .45]]);

// ================================================================= 4 — "Happy ending, right?" (golden hour: Mauricio + farmer, THE END)
T('rb_happy', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [4.4], () => {
    const cam = camAt([[0, 20, 250, 1.3], [1.12, 30, 230, 1.4]], lt);
    SET.farm(c, X.t, cam, {gold:1});
    layer(c, cam, 1, c => {
      S.mH(c, 330, 1650, 1.32, s, lt, X, [[3.68, 'happy', 'down|thumb', [.3, 0]], [4.1, 'laugh', 'thumb|thumb'], [4.45, 'wink', 'hips|point', [0, 0]]]);
      S.g(c, 'farmer', 720, 1650, 1.3, s, lt, X, [[3.68, 'happy', 'down|wave', [-.6, .1]], [4.2, 'haha', 'down|wave']]);
      P.rabbit(c, 540, 1700, .36, X.t, {expr:'love'}); P.rabbit(c, 930, 1720, .3, X.t, {expr:'happy', flip:true});
      P.hearts(c, 540, 1500, X.t, 3, 1);
      sparkles(c, X.t, [[160, 820], [920, 760], [260, 1050], [880, 1120], [560, 520]], {size:30});
    });
    P.cbanner(c, 'THE END', 540, 330, prog(gt, 3.9, 4.15), {size:120, sub:'♥ ♥ ♥'});
  });
}, s => [[.1, 'sparkle', .6], [.6, 'pop', .5]]);

// ================================================================= 5 — "Wrong." (everything freezes grey; THE END drops)
T('rb_wrong', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 4.88;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 30, 230, 1.4], [.78, 30, 220, 1.48]], lt);
    const XF = Object.assign({}, X, {t:gt < hit ? X.t : s.s + .06});
    c.save(); if (gt >= hit) c.filter = 'grayscale(1)';
    SET.farm(c, XF, cam, {gold:1});
    layer(c, cam, 1, c => { S.g(c, 'farmer', 720, 1650, 1.3, s, lt, XF, [[0, 'haha', 'down|wave']]); P.rabbit(c, 540, 1700, .36, XF.t, {expr:'love'}); });
    c.restore(); c.filter = 'none';
    layer(c, cam, 1, c => { S.mH(c, 330, 1650, 1.32, s, lt, X, [[4.8, 'wink', 'hips|point'], [hit, 'oops', 'down|down', [0, .3]], [5.2, 'sad', 'down|down']]); });
    const dk = easeIn(prog(gt, hit + .05, hit + .5)); c.save(); c.translate(0, dk*900); c.rotate(dk*.3); c.save(); if (gt >= hit) c.filter = 'grayscale(1)'; P.cbanner(c, 'THE END', 540, 330, 1, {size:120}); c.restore(); c.restore();
    stamp(c, 'WRONG.', 560, 1020, prog(gt, hit, hit + .16), {color:'#D7261E', size:170, rot:-.14});
  });
}, s => [[.08, 'stamp', 1.1]]);

// ================================================================= 6 — "Years later," (the green land dries to bare earth; calendar pages fly)
T('rb_later', (c, lt, s, X) => {
  const k = prog(lt, 0, .7), cam = camAt([[0, 0, 140, 1.14], [.7, 0, 90, 1.05]], lt);
  SET.outback(c, X.t + lt*5, cam, {green:1 - k, bare:k*.55, dusk:k*.2, mid:c => P.swarm(c, X.t, -900, 1100, 3200, 900, 16 + Math.floor(k*40), 6, .45, {drift:60})});
  P.cbanner(c, 'YEARS LATER', 540, 560, prog(lt, .04, .25), {size:104});
  const Rn = rng(3); for (let i = 0; i < 8; i++){ const ph = (lt*2 + Rn()) % 1; c.save(); c.translate(140 + Rn()*800 + ph*120, 760 + ph*900); c.rotate(ph*5 + i); box(c, -50, -60, 100, 120, '#FFFDF5', 5, 6); c.fillStyle = '#E03131'; c.fillRect(-50, -60, 100, 30); c.restore(); }
}, s => [[0, 'whoosh', .45], [.3, 'twinkle', .35]]);

// ================================================================= 7 — "his neighbors called me." (the neighbour shouts into a phone, Mauricio picks up)
T('rb_phone', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 230, 1.1], [1.2, 0, 210, 1.2]], lt);
  SET.outback(c, X.t, cam, {green:.1, bare:.5, mid:c => P.swarm(c, X.t, -900, 1100, 3200, 700, 30, 3, .4, {drift:50})});
  layer(c, cam, 1, c => {
    S.g(c, 'neighbor', 250, 1680, 1.5, s, lt, X, [[6.28, 'scared', 'phone|hips', [.9, 0]], [6.8, 'terror', 'phone|up']], {talk:X.talk(lt), p:{hold:(c, {AR, AL}) => P.handset(c, AL.hx + 30, AL.hy - 60, .5, -.9, X.t, true)}});
    S.mH(c, 800, 1680, 1.4, s, lt, X, [[6.28, 'neutral', 'phone|down', [-.8, 0]], [6.95, 'shock', 'phone|up']], {p:{hold:(c, {AR, AL}) => P.handset(c, AL.hx - 30, AL.hy - 60, .5, .9, X.t, false)}});
    for (let i = 0; i < 3; i++){ const ph = (X.t*2 + i/3) % 1; c.save(); c.globalAlpha = 1 - ph; c.strokeStyle = '#FFE14D'; c.lineWidth = 8; c.beginPath(); c.arc(540, 1050, 40 + ph*120, -.9, .9); c.stroke(); c.restore(); }
  });
  P.cbanner(c, 'RING RING!', 540, 360, prog(lt, .1, .3), {size:100, rot:.03});
}, s => [[.05, 'ring', .4], [.4, 'ding', .45]]);

// ================================================================= 8 — "The whole hill moved" (a hill made of rabbits heaves)
T('rb_hill', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 160, 1.0], [1.06, 20, 120, 1.14]], lt), sh = shakeXY(X.t, 6 + 8*prog(lt, .3, 1));
  c.save(); c.translate(sh[0], sh[1]);
  SET.outback(c, X.t, cam, {green:.1, bare:.7, mid:c => {
    // the hill itself, alive
    c.save(); c.translate(540, 1180); poly(c, [[-760, 120], [-420, -220], [-60, -330], [300, -250], [680, 100]], '#C98A52', 8); c.restore();
    P.swarm(c, X.t, -380, 760, 1500, 520, 60, 8, .5, {drift:30, rate:6});
  }});
  layer(c, cam, 1, c => { S.mH(c, 220, 1700, 1.3, s, lt, X, [[7.48, 'neutral', 'down|down', [.8, -.3]], [8.0, 'wow', 'point|down', [.8, -.3]]]); });
  c.restore();
}, s => [[0, 'rumble', .7]]);

// ================================================================= 9 — "under my boots." (rabbits pop out of the ground around Mauricio's feet)
T('rb_boots', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 300, 1.3], [1.36, 0, 260, 1.4]], lt), sh = shakeXY(X.t, 8);
  c.save(); c.translate(sh[0], sh[1]);
  SET.outback(c, X.t, cam, {green:0, bare:1});
  layer(c, cam, 1, c => {
    S.mH(c, 540, 1740, 1.7, s, lt, X, [[8.54, 'shock', 'up|up', [0, 1]], [9.3, 'scream', 'flail|flail', [0, 1]]]);
    const Rn = rng(5); for (let i = 0; i < 9; i++){ const t0 = .15 + i*.12, u = lt - t0; if (u < 0) continue; const px = 120 + (i*113 % 840), py = 1725 + (i % 3)*55, up = Math.sin(clamp(u*2.4, 0, 1)*Math.PI)*260;
      P.dust(c, px, py, .6, clamp(u*1.4), 5, i); P.rabbit(c, px, py - up, .3, X.t, {expr:i % 2 ? 'wow' : 'happy', flip:i % 2, hop:up > 60 ? .6 : 0}); }
  });
  c.restore();
}, s => [[.1, 'boing', .5], [.45, 'boing', .45], [.9, 'boing', .4]]);

// ================================================================= 10 — "Same little rabbits." (Mauricio holds one up: the heart patch)
T('rb_same', (c, lt, s, X) => {
  const gt = s.s + lt, kz = ease(prog(lt, 0, 1.1)), cam = {x:lerp(0, 20, kz), y:lerp(0, -20, kz), z:lerp(1.0, 1.06, kz), r:0};
  SET.paper(c, X.t, cam, {bg:'#FFE9B8'});
  layer(c, cam, 1, c => {
    S.mBH(c, 270, 950, 2.0, s, lt, X, [[9.9, 'happy', 'point', [.9, 0]], [10.4, 'smug', 'point', [.9, -.2]]]);
    const k = easeBack(prog(lt, .05, .35)); c.save(); c.translate(690, 600); c.scale(k, k); P.rabbit(c, 0, 0, .95, X.t, {expr:'happy', ears:.7}); c.restore();
    const kc = prog(lt, .45, .7); if (kc > 0){ c.save(); c.translate(684, 594); c.strokeStyle = '#E03131'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 62*easeOut(kc), 0, TAU*easeOut(kc)); c.stroke(); c.restore(); }
  });
  P.tag(c, 'SAME HEART PATCH!', 290, 440, prog(lt, .5, .75), {size:54, rot:-.05, t:X.t});
}, s => [[.05, 'pop', .5], [.5, 'ding', .4]]);

// ================================================================= 11 — "His rabbits." (the old farm sign + a row of patched rabbits)
T('rb_his', (c, lt, s, X) => {
  const cam = camAt([[0, 0, 240, 1.2], [.9, 0, 220, 1.28]], lt);
  SET.farm(c, X.t, cam, {gold:.6});
  layer(c, cam, 1, c => {
    // the old farm sign stands to the right; Mauricio stays clear of it on the left
    box(c, 520, 900, 36, 700, '#8C5A30', 8, 4); box(c, 880, 900, 36, 700, '#8C5A30', 8, 4);
    box(c, 470, 640, 490, 270, '#B98A52', 10, 14);
    text(c, "AUSTIN'S FARM", 715, 735, 58, {font:FONT_T, weight:400, color:'#FFF4D6', stroke:OL, strokeW:11}); text(c, '1859', 715, 842, 96, {font:FONT_T, weight:400, color:'#FFD43B', stroke:OL, strokeW:14});
    S.mH(c, 300, 1690, 1.3, s, lt, X, [[11.0, 'happy', 'pres|down', [.8, -.4]], [11.5, 'smug', 'point|down']]);
    for (const [px, py, ps, fl] of [[600, 1700, .34, 0], [760, 1745, .38, 1], [900, 1690, .3, 0], [940, 1760, .34, 1]]) P.rabbit(c, px, py, ps, X.t + px, {expr:'happy', flip:!!fl});
  });
}, s => [[.1, 'pop', .4]]);

// ================================================================= 12 — "Now 200 million." (wide: the plain is covered; counter rolls)
T('rb_200m', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(lt, .05, 1.2), cam = camAt([[0, 0, 140, 1.35], [1.74, 0, 280, 1.0]], lt);
  SET.outback(c, X.t, cam, {green:0, bare:.4, mid:c => P.swarm(c, X.t, -900, 960, 3200, 900, 150, 4, .38, {drift:70, rate:5})});
  layer(c, cam, 1, c => { P.swarm(c, X.t, -500, 1500, 2100, 700, 40, 8, .62, {drift:90}); S.mH(c, 860, 1760, 1.3, s, lt, X, [[11.9, 'shock', 'up|up'], [12.8, 'scream', 'flail|flail']]); });
  RB.num(c, RB.fmt(RB.grow(24, 200000000, k)), 540, 330, 190, pop(lt, 0, .2), '#FFE14D');
  RB.num(c, 'RABBITS', 540, 500, 120, prog(lt, .6, .9), '#FFFFFF');
}, s => [[0, 'whoosh', .4], [1.25, 'boom', .6]]);

// ================================================================= 13 — "Seven for every Australian." (Mauricio + seven rabbits)
T('rb_seven', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 200, 1.15], [1.72, 0, 180, 1.24]], lt);
  SET.outback(c, X.t, cam, {green:.5});
  layer(c, cam, 1, c => {
    S.mH(c, 540, 1560, 1.4, s, lt, X, [[13.64, 'happy', 'hips|hips'], [14.3, 'oops', 'down|shrug', [.4, .5]]]);
    // seven rabbits stand in an arc around him
    const pos = [[170, 1340, .42, 0], [330, 1420, .44, 0], [760, 1420, .44, 1], [880, 1340, .42, 1], [210, 1640, .46, 0], [870, 1640, .46, 1], [540, 1665, .42, 0]];
    pos.forEach(([px, py, ps, fl], i) => { const k = easeBack(prog(lt, .25 + i*.17, .5 + i*.17)); if (k <= 0) return; c.save(); c.translate(px, py); c.scale(k, k); P.rabbit(c, 0, 0, ps, X.t + i, {expr:i % 3 ? 'happy' : 'smug', flip:!!fl}); c.restore(); });
  });
  P.cbanner(c, '1 PERSON = 7 RABBITS', 540, 340, prog(lt, .1, .35), {size:88});
}, s => [[.3, 'pop', .3], [.5, 'pop', .3], [.7, 'pop', .3], [.9, 'pop', .3], [1.1, 'pop', .3], [1.3, 'pop', .3], [1.5, 'pop', .3]]);

// ================================================================= 14 — "How?" (Mauricio thinks)
T('rb_how', (c, lt, s, X) => {
  const gt = s.s + lt; SET.paper(c, X.t, {x:0, y:0, z:1, r:0}, {bg:'#CFE8FF', ray:'rgba(255,255,255,.35)'});
  const k = ease(prog(lt, 0, .52)); c.save(); c.translate(540, 900); c.scale(1 + k*.08, 1 + k*.08); c.translate(-540, -900);
  S.mBH(c, 500, 930, 2.1, s, lt, X, [[15.36, 'think', 'chin', [.3, -.5]]]); c.restore();
  P.qmarks(c, 640, 600, X.t, 3);
}, s => [[.05, 'pop', .5]]);

// ================================================================= 15 — "No wolves. No winter." (two red tags, happy rabbits)
T('rb_nowolves', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 200, 1.1], [1.44, 20, 180, 1.18]], lt);
  SET.outback(c, X.t, cam, {green:1});
  layer(c, cam, 1, c => {
    P.rabbit(c, 330, 1700, .5, X.t, {expr:'smug', col:undefined}); P.rabbit(c, 700, 1740, .42, X.t, {expr:'happy', flip:true}); P.rabbit(c, 940, 1690, .34, X.t, {expr:'love', flip:true});
    S.mH(c, 540, 1650, 1.05, s, lt, X, [[15.88, 'smug', 'hips|hips'], [16.6, 'happy', 'thumb|hips']]);
    // icon rings
    const a = pop(lt, .15, .22), b = pop(lt, .72, .22);
    for (const [k, x, y, ic, label] of [[a, 260, 730, 'cross', 'WOLVES'], [b, 800, 730, 'cross', 'WINTER']]){ if (k <= 0) continue; c.save(); c.translate(x, y); c.scale(k, k); dot(c, 0, 0, 150, '#FFFFFF', 10); icon(c, ic, 0, 0, 1.2, X.t); c.restore(); P.tag(c, label, x, y + 210, k, {size:64, rot:label === 'WINTER' ? -.05 : .05, t:X.t}); }
    text(c, '\u{1F43A}', 260, 750, 130, {color:'#FFFFFF'}); text(c, '❄️', 800, 750, 130, {color:'#FFFFFF'});
  });
}, s => [[.15, 'pop', .5], [.72, 'pop', .5]]);

// ================================================================= 16 — "Just grass." (a rabbit chomping, huge grass)
T('rb_grass', (c, lt, s, X) => {
  FX.bg(c, X.t, {type:'sunburst', a:'#D4F59A', b:'#9AD654', spin:.5});
  const z = 1 + .1*prog(lt, 0, .84); c.save(); c.translate(540, 1250); c.scale(z, z); c.translate(-540, -1250);
  P.tuft(c, 90, 1440, 1.4, X.t, 1); P.tuft(c, 990, 1460, 1.5, X.t, 2);
  P.rabbit(c, 460, 1140, 1.6, X.t, {expr:'chomp', ears:.45, headTilt:.3});
  P.tuft(c, 250, 1650, 2.0, X.t, 3); P.tuft(c, 610, 1700, 2.2, X.t, 4); P.tuft(c, 920, 1660, 1.9, X.t, 5);
  // blades fly off while it munches
  const Rn = rng(6); for (let i = 0; i < 7; i++){ const ph = (X.t*2.4 + i/7) % 1; c.save(); c.globalAlpha = 1 - ph; c.translate(790 + Rn()*60 + ph*130, 1120 - ph*220 + Math.sin(ph*8 + i)*30); c.rotate(ph*7 + i); c.beginPath(); c.ellipse(0, 0, 9, 24, 0, 0, TAU); c.fillStyle = '#6BCB46'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
  c.restore();
  P.cbanner(c, 'NOM NOM NOM', 540, 330, prog(lt, .04, .24), {size:112, rot:-.03});
}, s => [[.1, 'tick', .5], [.3, 'tick', .5], [.5, 'tick', .5], [.7, 'tick', .5]]);

// ================================================================= 17 — "It's an all-you-can-eat buffet," (the grass buffet)
T('rb_buffet', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 200, 1.15], [1.38, 20, 180, 1.25]], lt);
  SET.paper(c, X.t, cam, {bg:'#CDEFA8', ray:'rgba(255,255,255,.3)'});
  layer(c, cam, 1, c => {
    box(c, 60, 1300, 960, 70, '#8C5A30', 8, 6); box(c, 120, 1370, 40, 280, '#6B4423', 7, 3); box(c, 920, 1370, 40, 280, '#6B4423', 7, 3);
    for (const [x, kind] of [[220, 0], [420, 1], [620, 0], [820, 1]]) { if (kind) P.cabbage(c, x, 1250, 1); else P.carrot(c, x, 1220, 1.2, .5); }
    P.rabbit(c, 520, 1160, .6, X.t, {expr:'chomp', ears:.5});
    S.mH(c, 790, 1700, 1.1, s, lt, X, [[18.16, 'happy', 'pres|down'], [18.8, 'laugh', 'thumb|down']]);
    c.save(); c.translate(380, 1090); c.rotate(.05); poly(c, [[-80, 0], [80, 0], [60, 90], [-60, 90]], '#FFFFFF', 6); c.restore();
  });
  P.cbanner(c, 'ALL YOU CAN EAT!', 540, 330, prog(lt, .08, .3), {size:96});
}, s => [[.1, 'ding', .5], [.5, 'tick', .4], [.8, 'tick', .4]]);

// ================================================================= 18 — "And they just keep breeding." (x2 x4 x8, hearts, babies)
T('rb_breed', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 150, 1.05], [1.44, 0, 140, 1.15]], lt);
  SET.outback(c, X.t, cam, {green:.8});
  layer(c, cam, 1, c => {
    P.rabbit(c, 300, 1280, .85, X.t, {expr:'love'}); P.rabbit(c, 790, 1300, .85, X.t, {expr:'love', flip:true});
    P.hearts(c, 545, 1080, X.t, 4, 1.3);
    const n = Math.floor(lerp(2, 44, easeIn(prog(lt, .3, 1.4)))); P.swarm(c, X.t, -300, 1470, 1700, 430, n, 3, .6, {drift:60});
  });
  for (const [t0, w] of [[.2, 'x2'], [.55, 'x4'], [.9, 'x8'], [1.2, 'x16']]) if (lt > t0) RB.num(c, w, 200 + [.2, .55, .9, 1.2].indexOf(t0)*220, 520 - [.2, .55, .9, 1.2].indexOf(t0)*20, 110 + [.2, .55, .9, 1.2].indexOf(t0)*18, pop(lt, t0, .2), '#FFE14D', -.08 + [.2, .55, .9, 1.2].indexOf(t0)*.05);
}, s => [[.2, 'heart', .4], [.55, 'heart', .4], [.9, 'heart', .4], [1.2, 'heart', .4]]);

// ================================================================= 19 — "But there is a problem." (alarm)
T('rb_problem', (c, lt, s, X) => {
  const gt = s.s + lt; SET.paper(c, X.t, {x:0, y:0, z:1, r:0}, {bg:'#FF8A80', ray:'rgba(255,255,255,.28)'});
  const al = .5 + .5*Math.sin(X.t*12); c.fillStyle = `rgba(224,49,49,${.15 + .15*al})`; c.fillRect(0, 0, W, H);
  const k = ease(prog(lt, 0, 1.5)); c.save(); c.translate(540, 930); c.scale(1 + k*.1, 1 + k*.1); c.translate(-540, -930);
  S.mBH(c, 540, 930, 1.9, s, lt, X, [[20.98, 'nervous', 'idle'], [21.8, 'shock', 'fists']], {p:{sweat:1}}); c.restore();
  icon(c, 'warning', 540, 330, 1.1 + .06*Math.sin(X.t*10), X.t);
  stamp(c, 'PROBLEM!', 540, 560, prog(lt, .55, .75), {color:'#FFFFFF', size:140, rot:-.08});
}, s => [[0, 'alarm', .6], [.55, 'stamp', .9]]);

// ================================================================= 20 — "They eat everything." (evil swarm, close-up)
T('rb_eat', (c, lt, s, X) => {
  const gt = s.s + lt; SET.outback(c, X.t, camAt([[0, 0, 150, 1.2], [1.54, 0, 120, 1.34]], lt), {green:.6, dusk:.7, bare:.2});
  c.fillStyle = 'rgba(40,0,60,.35)'; c.fillRect(0, 0, W, H);
  layer(c, camAt([[0, 0, 150, 1.2], [1.54, 0, 120, 1.34]], lt), 1, c => {
    P.rabbit(c, 540, 1380, 1.15, X.t, {expr:'evil', chew:1.2});
    P.rabbit(c, 150, 1700, .5, X.t + 1, {expr:'evil', chew:1}); P.rabbit(c, 940, 1720, .5, X.t + 2, {expr:'evil', flip:true, chew:1});
    P.cabbage(c, 700, 1620, .9); P.carrot(c, 420, 1640, 1.3, 1.2);
  });
  FX.menacing(c, X.t, {});
  bigWord(c, 'EVERYTHING', 540, 360, pop(lt, .25, .22), {t:X.t, color:'#FF4B3E'});
}, s => [[.05, 'zap', .5], [.4, 'tick', .5], [.7, 'tick', .5], [1.0, 'tick', .5]]);
})();
