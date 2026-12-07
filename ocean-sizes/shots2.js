'use strict';
// =====================================================================
//  OCEAN SIZES — shot templates, part 2 ("Deeper." → "Like for part two!" + the loop).
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA;
const bob = (t, k = 1) => Math.sin(t*1.7)*14*k;
// a lamp held in Mauricio's hand (mauFull hold): remembers where the beam starts, in screen space
const lampHold = (ang) => (c, {AR}) => { SET.torch(c, AR.hx + 20, AR.hy - 10, .9, ang, true); const m = c.getTransform(), x = AR.hx + 20 + Math.cos(ang)*80, y = AR.hy - 10 + Math.sin(ang)*80; S.lampAt = [m.a*x + m.c*y + m.e, m.b*x + m.d*y + m.f]; };

// ================================================================= 23 — "Deeper." he dives head-first, the light fades
T('os_deeper', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, k = prog(lt, 0, .55);
  const cam = {x:0, y:lerp(-200, 500, ease(k)), z:1.05, r:0};
  SET.sea(c, t, cam, {depth:lerp(1.5, 2.4, k), school:false, ridge:false, snow:1.2});
  layer(c, cam, 1, c => {
    c.save(); c.translate(540, 900 + lerp(-200, 500, ease(k))); c.rotate(Math.PI*.92);
    S.dF(c, 0, 300, 1.05, s, lt, X, [[0, 'determined', 'up|up', [0, -.8]]], {kick:2.5});
    c.restore();
    for (let i = 0; i < 6; i++){ const xx = 260 + i*110, yy = ((lt*2600 + i*300) % 2400) - 300 + lerp(-200, 500, ease(k)); line(c, [[xx, yy - 600], [xx, yy - 300]], 8, 'rgba(255,255,255,.35)'); }
  });
}, s => [[.05, 'whoosh', .4]]);

// ================================================================= 24 — "In total darkness." black; his lamp clicks on
T('os_dark', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, on = gt > 26.86;
  const cam = camAt([[0, 0, 40, 1.1], [.8, 0, 0, 1.2]], lt);
  SET.sea(c, t, cam, {depth:3, school:false, ridge:false, snow:1.4});
  S.lampAt = null;
  const diver = () => layer(c, cam, 1, c => { S.dF(c, 420, 1620 + bob(t, .5), 1.1, s, lt, X, [[0, 'nervous', 'down|lampF', [.9, -.2]], [27.08, 'oops', 'fist|lampF', [.9, -.4]]], {hold:lampHold(-.45), kick:.6}); });
  diver();
  if (on && S.lampAt) SET.lamp(c, S.lampAt[0], S.lampAt[1], -.45, 900, clamp((gt - 26.86)*8), {spread:.3}); else { c.save(); c.fillStyle = 'rgba(2,4,12,.8)'; c.fillRect(0, 0, W, H); c.restore(); }
  c.save(); c.globalAlpha = on ? .92 : .45; diver(); c.restore();
  if (on && S.lampAt) glow(c, S.lampAt[0], S.lampAt[1], 90, 'rgba(255,250,210,.9)');
}, s => [[.2, 'pop', .35]]);

// ================================================================= 25 — "An eye." the beam lands on a giant eye… it opens. Crash zoom.
T('os_eye', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, op = easeOut(prog(gt, 27.6, 27.95)), z = ease(prog(gt, 27.8, 28.3));
  S.frame(c, s, lt, X, [27.84], () => {
    const cam = {x:0, y:0, z:lerp(1, 1.6, z), r:0};
    SET.sea(c, t, cam, {depth:3, school:false, ridge:false});
    layer(c, cam, 1, c => { OS.squid(c, 280, 960, 3.0, {t, eyeOpen:op, look:[.2, 0]}); });
    SET.dark(c, 540, 960, 760, 1);
    SET.lamp(c, 1100, 1800, -2.2, 1100, .6, {spread:.35});
  }, {punch:.1});
}, s => [[.4, 'sting', .5]]);

// ================================================================= 26 — "Bigger than my head." Mauricio's head next to the eye
T('os_head', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 0, 1.2], [.96, 0, 30, 1.05]], lt);
  SET.sea(c, t, cam, {depth:3, school:false, ridge:false});
  layer(c, cam, 1, c => {
    OS.squid(c, 540 - 118*3.6, 640, 3.6, {t, look:[.2, .7]});
    S.dB(c, 540, 1420, .95, s, lt, X, [[0, 'shock', 'idle', [0, -.8]], [28.9, 'scream', 'idle', [0, -.8]]]);
  });
  SET.dark(c, 540, 1000, 1050, .85);
  const k = pop(gt, 28.6, .3); if (k > 0){ OS.measure(c, 165, 622, 915, 622, '', k, {}); OS.measure(c, 445, 1420, 635, 1420, '', k, {}); text(c, 'EYE', 540, 330, 90, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:14, alpha:k}); text(c, 'HEAD', 540, 1600, 70, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:12, alpha:k}); }
}, s => [[.3, 'pop', .35]]);

// ================================================================= the deep (number five)
const deep = (c, t, cam, o = {}) => SET.sea(c, t, cam, Object.assign({depth:2.85, school:false, ridge:false}, o));
// ================================================================= 27 — "Number five." tentacles uncoil toward the camera
T('os_n5', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [29.56], () => {
    const cam = camAt([[0, 0, 0, 1.3], [.72, 0, 0, 1.05]], lt);
    deep(c, t, cam);
    layer(c, cam, 1, c => { OS.squid(c, -620, 1250, 1.9, {t, uncoil:ease(prog(lt, 0, .7)), rot:-.5}); });
    SET.dark(c, 540, 900, 1000, .85);
    S.num(c, 5, 540, 520, prog(gt, 29.5, 29.7), {color:'#FF8787'});
    S.strip(c, gt, 4, 29.56, t);
  });
}, s => [[.02, 'whoosh', .4], [.2, 'ding', .25]]);

// ================================================================= 28 — "A giant squid." full reveal in the lamp light
T('os_squid', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 120, 0, 1.25], [1.04, -40, 0, 1.0]], lt);
  deep(c, t, cam);
  layer(c, cam, 1, c => { OS.squid(c, 360 + lt*60, 880, .82, {t, rot:.12}); S.dF(c, 860, 1800 + bob(t, .4), .55, s, lt, X, [[0, 'shock', 'up|up', [-.8, -.6]]], {kick:2}); });
  SET.dark(c, 560, 900, 1050, .8);
  P.cbanner(c, 'GIANT SQUID', 540, 300, prog(gt, 30.2, 30.45), {size:110, bg:'#FFE3E3'});
}, s => [[.15, 'sting', .4]]);

// ================================================================= 29 — "Twelve meters." the measure runs from fin to club
T('os_12m', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 0, 1.0], [.94, 0, -10, 1.06]], lt);
  deep(c, t, cam, {depth:2.7});
  layer(c, cam, 1, c => { OS.squid(c, 470, 1000, .62, {t, rot:-.02}); OS.measure(c, 110, 720, 1040, 720, '12 m', prog(gt, 31.2, 31.6), {t, size:110}); });
  SET.dark(c, 540, 1000, 1150, .7);
}, s => [[.2, 'pop', .4]]);

// ================================================================= 30 — "As long as a school bus." a school bus slides in under it
T('os_bus', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 60, 1.05], [1.28, 0, 0, .98]], lt);
  deep(c, t, cam, {depth:2.6});
  layer(c, cam, 1, c => {
    OS.squid(c, 470, 760, .62, {t});
    const k = easeOut(prog(gt, 32.3, 32.8)); OS.bus(c, lerp(-700, 520, k), 1320, .9, {});
    if (gt > 32.9){ const kk = pop(gt, 32.9, .25); line(c, [[100, 1000], [100, 1500]], 8, `rgba(255,225,77,${kk})`); line(c, [[990, 1000], [990, 1500]], 8, `rgba(255,225,77,${kk})`); }
  });
  SET.dark(c, 540, 1050, 1250, .55);
}, s => [[.25, 'whoosh', .35], [.85, 'pop', .35]]);

// ================================================================= 31 — "Then the wall behind me…" he leans back on a blue-grey wall, relieved
const skinWall = (c, x0, ox, t) => {
  c.save(); c.beginPath(); c.rect(x0, -800, 3000, 3600); c.clip();
  c.fillStyle = grad(c, x0, 0, x0 + 900, 0, [[0, '#3C5A78'], [1, '#5B7A98']]); c.fillRect(x0, -800, 3000, 3600);
  const R = rng(31); for (let i = 0; i < 160; i++){ const xx = x0 + ((R()*1600 + ox) % 1600), yy = -600 + R()*3200; c.fillStyle = i % 3 ? 'rgba(160,190,215,.45)' : 'rgba(30,50,75,.4)'; c.beginPath(); c.ellipse(xx, yy, 14 + R()*30, 8 + R()*16, R()*3, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(30,50,75,.5)'; c.lineWidth = 8; for (let i = 0; i < 9; i++){ const xx = x0 + ((i*210 + ox) % 1900); c.beginPath(); c.moveTo(xx, -800); c.quadraticCurveTo(xx + 60, 1000, xx, 2800); c.stroke(); }
  c.restore();
  c.beginPath(); c.moveTo(x0, -800); c.lineTo(x0, 2800); c.lineWidth = 12; c.strokeStyle = OL; c.stroke();
};
T('os_wall', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 0, 1.15], [1.0, 0, -20, 1.25]], lt);
  deep(c, t, cam, {depth:2.75});
  layer(c, cam, 1, c => {
    skinWall(c, 620, 0, t);
  });
  SET.dark(c, 600, 1000, 1250, .55);
  S.lampAt = null;
  layer(c, cam, 1, c => { S.dF(c, 470, 1650, 1.1, s, lt, X, [[0, 'calm', 'down|lampF', [-.3, .2]], [33.7, 'happy', 'thumb|lampF', [-.5, -.2]]], {hold:lampHold(-.9), kick:0, lean:.12}); });
  if (S.lampAt){ c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; SET.lamp(c, S.lampAt[0], S.lampAt[1], -.9, 1000, 0, {}); c.restore(); glow(c, S.lampAt[0], S.lampAt[1], 90, 'rgba(255,250,210,.9)'); }
}, s => []);

// ================================================================= 32 — "…started to move." the wall slides past; his eyes go wide; slow pull-back
T('os_move', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, mv = Math.max(0, gt - 34.5);
  S.frame(c, s, lt, X, [34.8], () => {
    const cam = camAt([[0, 0, -20, 1.25], [1.14, 0, 40, .95]], lt);
    deep(c, t, cam, {depth:2.75});
    layer(c, cam, 1, c => {
      skinWall(c, 620 + mv*40, -mv*900, t);
    });
    SET.dark(c, 600, 1000, 1250, .5);
    S.lampAt = null;
    layer(c, cam, 1, c => {
      S.dF(c, 470 - mv*60, 1650, 1.1, s, lt, X, [[0, 'happy', 'thumb|lampF', [-.5, -.2]], [34.6, 'shock', 'up|lampF', [.9, 0]]], {hold:lampHold(-.2), kick:mv > 0 ? 2 : 0});
      if (gt > 34.7) P.qmarks(c, 470, 1000, t, 2);
    });
    if (S.lampAt) glow(c, S.lampAt[0], S.lampAt[1], 90, 'rgba(255,250,210,.9)');
  }, {shake:mv > 0 ? 7 : 0});
}, s => [[.1, 'rumble', .7]]);

// ================================================================= the whale (number six)
// ================================================================= 33 — "Number six." huge pull-back: from its eye to the whole whale, Mauricio a dot
T('os_n6', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, k = ease(prog(lt, .1, 1.35));
  S.frame(c, s, lt, X, [35.84], () => {
    // world: whale at (540, 960) s=.42; eye at x = 540 - 380*.42 (flipped, facing left)
    const ex = 540 - 380*.42, ey = 960 + 20*.42;
    const cam = {x:lerp(ex - 540, 0, k), y:lerp(ey - 960, 0, k), z:Math.exp(lerp(Math.log(9), Math.log(1), k)), r:0};
    SET.sea(c, t, cam, {depth:lerp(2.6, 2.1, k), school:false, ridge:false, mid:c => NP.beams(c, t, -100, -600, .15, 7, 2600, `rgba(200,235,255,${.18*k})`)});
    layer(c, cam, 1, c => {
      OS.whale(c, 540, 960, .42, {t, flip:true, swim:.5, blink:lt < .15});
      S.dF(c, ex - 20, ey - 18, .03, s, lt, X, [[0, 'shock', 'up|up']], {mute:true, kick:2});
    });
    S.num(c, 6, 540, 420, prog(gt, 35.8, 36.05), {color:'#4DABF7'});
    S.strip(c, gt, 5, 35.84, t, {y:1760});
  });
}, s => [[.05, 'boom', .6], [.35, 'rumble', .45]]);

// ================================================================= 34 — "A blue whale." it glides through the light, Mauricio tiny near its eye
T('os_whale', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 60, 0, 1.15], [.9, 0, 0, 1.05]], lt);
  SET.sea(c, t, cam, {depth:1.9, school:false, ridge:false, mid:c => NP.beams(c, t, -100, -600, .15, 7, 2600, 'rgba(200,235,255,.18)')});
  layer(c, cam, 1, c => {
    OS.whale(c, 600 - lt*80, 1000, .5, {t, flip:true, swim:.5});
    S.dF(c, 330 - lt*80, 1000, .09, s, lt, X, [[0, 'wow', 'wave|down']], {mute:true});
  });
  P.cbanner(c, 'BLUE WHALE', 540, 300, prog(gt, 37.1, 37.35), {size:110});
}, s => [[.1, 'sparkle', .4]]);

// ================================================================= 35 — "Thirty meters." the measure + a "YOU ARE HERE" arrow on tiny Mauricio
T('os_30m', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 0, 1.08], [.86, 0, 0, 1.0]], lt);
  SET.sea(c, t, cam, {depth:1.9, school:false, ridge:false, mid:c => NP.beams(c, t, -100, -600, .15, 7, 2600, 'rgba(200,235,255,.18)')});
  layer(c, cam, 1, c => {
    OS.whale(c, 540, 1000, .44, {t, flip:true, swim:.5});
    S.dF(c, 300, 1250, .085, s, lt, X, [[0, 'shock', 'up|up']], {mute:true});
    OS.measure(c, 60, 820, 1050, 820, '30 m', prog(gt, 37.95, 38.35), {t, size:120});
    const ak = pop(gt, 38.2, .25); if (ak > 0){ line(c, [[300, 1500], [300, 1300]], 12, OL); poly(c, [[300, 1270], [278, 1310], [322, 1310]], '#FFE14D', 6); text(c, 'MAURICIO', 300, 1560, 56, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:12, alpha:ak}); }
  });
}, s => [[.15, 'pop', .4]]);

// ================================================================= 36 — "Its tongue alone…" a close look inside: the tongue
T('os_tongue', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 160, 1.25], [.76, 0, 120, 1.1]], lt);
  SET.sea(c, t, cam, {depth:1.8, school:false, ridge:false});
  layer(c, cam, 1, c => {
    OS.whale(c, 1300, 900, 1.05, {t, flip:true, jaw:.95, swim:.3, mouthFn:cc => { OS.tongue(cc, 700, 235, 1.0, t); }});
    S.dF(c, 240, 1760 + bob(t, .5), .72, s, lt, X, [[0, 'wow', 'down|pointHi', [.8, -.6]]]);
  });
  P.cbanner(c, 'TONGUE', 540, 360, prog(gt, 38.9, 39.15), {size:110, bg:'#FFE3EC'});
}, s => [[.15, 'pop', .35]]);

// ================================================================= 37 — "…weighs as much as an elephant." the balance scale: tongue vs elephant
T('os_scale', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [40.32], () => {
    const cam = camAt([[0, 0, 40, 1.1], [1.36, 0, 0, 1.0]], lt);
    SET.sea(c, t, cam, {depth:1.6, school:false, ridge:false});
    const ek = easeIn(prog(gt, 40.1, 40.32)), tip = gt < 40.1 ? -.9 : gt < 40.32 ? lerp(-.9, .25, ek) : .25*Math.cos((gt - 40.32)*9)*Math.exp(-(gt - 40.32)*3);
    layer(c, cam, 1, c => {
      OS.scale(c, 540, 1660, .72, tip, cc => OS.tongue(cc, 0, 330, .95, t), cc => { if (gt > 40.1){ cc.save(); cc.translate(0, lerp(-900, 0, ek)); OS.elephant(cc, 0, 330, .52, {t}); cc.restore(); } });
    });
    P.cbanner(c, '= 1 ELEPHANT', 540, 330, prog(gt, 40.35, 40.6), {size:100});
  });
}, s => [[.82, 'hit', .55]]);

// ================================================================= 38 — "And the weirdest twist?" Mauricio, chin in hand, question marks
T('os_twist', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [41.42], () => {
    const cam = camAt([[0, 0, 0, 1.0, .05], [1.1, 0, -20, 1.15, -.04]], lt);
    SET.sea(c, t, cam, {depth:1.7, school:false, ridge:false, mid:c => OS.whale(c, 1100 - lt*150, 600, .5, {t, flip:true, swim:.4})});
    layer(c, cam, 1, c => { S.dB(c, 540, 1000, 2.1, s, lt, X, [[0, 'think', 'chin', [.6, -.7]], [41.42, 'confused', 'chin', [.3, -.6]]]); });
    P.qmarks(c, 540, 650, t, 3);
  });
}, s => [[.55, 'ding', .4]]);

// ================================================================= 39 — "The biggest animal ever eats…" the jaws open wide toward us
T('os_eats', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, jk = ease(prog(gt, 42.6, 43.3));
  const cam = camAt([[0, 0, 0, 1.0], [1.38, -120, 40, 1.3]], lt);
  SET.sea(c, t, cam, {depth:1.6, school:false, ridge:false});
  layer(c, cam, 1, c => {
    OS.whale(c, 900, 980, .78, {t, flip:true, jaw:jk, swim:.5});
    for (let i = 0; i < 60; i++){ const R = rng(600 + i), x = 40 + R()*360 + Math.sin(t*2 + i)*20, y = 700 + R()*560 + Math.cos(t*2.3 + i)*20; OS.krill(c, x, y, .28, t + i, {rot:R()*TAU}); }
  });
}, s => [[.6, 'whoosh', .35]]);

// ================================================================= 40 — "…tiny krill." GULP: the cloud of krill sucked into the mouth
T('os_krill', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, g = easeIn(prog(gt, 43.45, 44.1));
  S.frame(c, s, lt, X, [44.0], () => {
    const cam = camAt([[0, -120, 40, 1.3], [.9, -60, 20, 1.18]], lt);
    SET.sea(c, t, cam, {depth:1.6, school:false, ridge:false});
    layer(c, cam, 1, c => {
      OS.whale(c, 900, 980, .78, {t, flip:true, jaw:lerp(1, .15, prog(gt, 44.0, 44.25)), swim:.5});
      const mx = 900 - 700*.78, my = 1020;
      for (let i = 0; i < 60; i++){ const R = rng(600 + i), x0 = 40 + R()*360 + Math.sin(t*2 + i)*20, y0 = 700 + R()*560, gi = clamp(g*1.4 - R()*.4); if (gi >= 1) continue; OS.krill(c, lerp(x0, mx + 120, gi*gi), lerp(y0, my, gi), .28*(1 - gi*.5), t + i, {rot:R()*TAU}); }
    });
    if (gt > 44.0){ const k = pop(gt, 44.0, .25); text(c, 'GULP!', 560, 520, 150*k, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:18, rot:-.1}); }
    P.cbanner(c, 'KRILL', 540, 300, prog(gt, 43.6, 43.85), {size:110});
  });
}, s => [[.2, 'whoosh', .4], [.7, 'pop', .45]]);

// ================================================================= 41 — "Smaller than your finger." one krill next to a fingertip
T('os_finger', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 0, 1.3], [1.0, 0, 0, 1.1]], lt);
  SET.sea(c, t, cam, {depth:1.4, school:false, ridge:false, snow:1.1});
  layer(c, cam, 1, c => {
    OS.krill(c, 420, 880, 2.6, t);
    const k = easeOut(prog(gt, 44.3, 44.75)); OS.finger(c, lerp(1500, 440, k), 1240, 1.0, {});
  });
  OS.sizeTag(c, '5 cm', 520, 560, pop(gt, 44.8, .25), {size:110, t});
}, s => [[.08, 'whoosh', .3]]);

// ================================================================= 42 — "Four tons a day." weights drop onto a pile of krill
T('os_tons', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const drops = [45.3, 45.45, 45.6, 45.75];
  S.frame(c, s, lt, X, [45.42], () => {
    const cam = camAt([[0, 0, 60, 1.12], [1.12, 0, 0, 1.0]], lt);
    SET.sea(c, t, cam, {depth:1.5, school:false, ridge:false});
    layer(c, cam, 1, c => {
      const R = rng(4); for (let i = 0; i < 110; i++){ const x = 140 + R()*800, y = 1760 - R()*R()*360; OS.krill(c, x, y, .22, t + i, {rot:R()*TAU}); }
      drops.forEach((d, i) => { const k = easeIn(prog(gt, d, d + .22)); if (k <= 0) return; const x = 210 + i*220, y = lerp(-300, 1420, k);
        c.save(); c.translate(x, y); poly(c, [[-80, 120], [80, 120], [60, -60], [-60, -60]], '#495057', 9); box(c, -26, -100, 52, 44, null, 9, 18);
        text(c, '1 T', 0, 40, 70, {font:FONT_T, weight:400, color:'#FFFFFF'}); c.restore(); });
      S.dF(c, 820, 1100, .55, s, lt, X, [[0, 'wow', 'up|up', [-.4, .6]]], {kick:1.5});
    });
    P.cbanner(c, '4 TONS / DAY', 540, 330, prog(gt, 45.4, 45.65), {size:110});
  });
}, s => [[.18, 'hit', .4]]);

// ================================================================= the teaser: prehistoric ocean
// ================================================================= 43 — "But millions of years ago," the water turns dark red
T('os_millions', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, r = ease(prog(lt, .05, .7));
  S.frame(c, s, lt, X, [46.48], () => {
    const cam = camAt([[0, 0, 0, 1.0, 0], [1.24, 0, 0, 1.12, .03]], lt);
    SET.sea(c, t, cam, {depth:1.9, red:r, school:false, ridge:false, mid:c => OS.whale(c, 560, 1000, .5, {t, flip:true, swim:.6})});
    const cnt = Math.round(lerp(0, 20, easeOut(prog(gt, 46.5, 47.4))));
    c.save(); c.translate(540, 360); text(c, `${cnt} MILLION`, 0, 0, 120, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:16, rot:-.03}); text(c, 'YEARS AGO', 0, 120, 90, {font:FONT_T, weight:400, color:'#FF6B6B', stroke:OL, strokeW:14, rot:-.03}); c.restore();
  }, {shake:4*r});
}, s => [[.1, 'rumble', .5]]);

// ================================================================= 44 — "…something swam here that hunted whales." a huge shadow crosses above
T('os_hunted', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [48.8], () => {
    const cam = camAt([[0, 0, -40, 1.05], [1.8, 0, 40, 1.15]], lt);
    SET.sea(c, t, cam, {depth:1.9, red:1, school:false, ridge:false});
    layer(c, cam, .8, c => { OS.whale(c, 1300 - lt*120, 1500, .38, {t, flip:true, swim:1.4}); });
    layer(c, cam, 1, c => { OS.mega(c, lerp(-900, 700, ease(prog(lt, 0, 1.8))), 720, 1.05, {t, jaw:.25 + .3*Math.sin(t*2)}); });
  });
}, s => [[.3, 'sting', .55]]);

// ================================================================= 45 — "A shark with teeth…" the megalodon's jaws open at the camera
T('os_mteeth', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, z = ease(prog(lt, 0, .96));
  S.frame(c, s, lt, X, [50.12], () => {
    const cam = {x:-80*z, y:0, z:lerp(1, 1.45, z), r:0};
    SET.sea(c, t, cam, {depth:1.9, red:1, school:false, ridge:false});
    layer(c, cam, 1, c => { OS.mega(c, 1500, 900, 2.3, {t, jaw:.95, flip:true, teeth:true}); });
    P.cbanner(c, 'MEGALODON', 540, 300, prog(gt, 49.6, 49.85), {size:110, bg:'#FFE3E3'});
  }, {punch:.12});
}, s => [[.65, 'hit', .45]]);

// ================================================================= 46 — "…as big as your hand." the giant tooth vs an open hand
T('os_hand', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [51.1], () => {
    const cam = camAt([[0, 0, 40, 1.15], [1.16, 0, 0, 1.02]], lt);
    SET.sea(c, t, cam, {depth:1.9, red:1, school:false, ridge:false});
    layer(c, cam, 1, c => {
      OS.tooth(c, 330, 880, 1.15, {glow:'rgba(255,90,90,.35)', rot:-.06});
      const k = easeOut(prog(gt, 50.4, 50.85)); OS.handR(c, lerp(1400, 800, k), 960, 1.0, {rot:.08});
      S.dB(c, 540, 1620, .95, s, lt, X, [[0, 'shock', 'idle', [0, -.8]], [51.1, 'scream', 'cheeks', [0, -.6]]]);
    });
    OS.sizeTag(c, '18 cm', 330, 420, pop(gt, 50.95, .25), {size:100, t});
  });
}, s => [[.1, 'whoosh', .35], [.74, 'pop', .4]]);

// ================================================================= 47 — "Want to meet it? Like for part two!" Mauricio points at a big LIKE / PART 2 button
T('os_like', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, pk = pop(gt, 52.3, .3), press = gt > 52.68 ? Math.max(0, 1 - (gt - 52.68)*5) : 0;
  const cam = camAt([[0, 0, 60, 1.05], [1.46, 0, 0, 1.12]], lt);
  SET.sea(c, t, cam, {depth:1.7, red:.6, school:false, ridge:false, mid:c => OS.mega(c, 1300 - lt*300, 520, .7, {t, flip:true, alpha:.85})});
  layer(c, cam, 1, c => {
    S.dF(c, 330, 1700 + bob(t, .5), 1.05, s, lt, X, [[0, 'wink', 'down|pointHi', [.7, -.5]], [52.3, 'laugh', 'thumb|point', [.7, -.4]]], {kick:.8});
  });
  // the button
  if (pk > 0){ c.save(); c.translate(720, 860); const sc = easeBack(clamp(pk))*(1 + .05*Math.sin(t*8)) - press*.1; c.scale(sc, sc);
    glow(c, 0, 0, 380, 'rgba(255,225,77,.45)');
    c.beginPath(); c.roundRect(-290, -170, 580, 340, 70); OS.fs(c, '#E03131', 14);
    c.save(); c.translate(-150, -6); c.scale(1.6, 1.6); MAU.hand(c, 0, 0, 1, 0, 'thumb', false); c.restore();
    text(c, 'LIKE', 90, -40, 120, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14});
    text(c, 'PART 2', 90, 80, 90, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:12});
    c.restore(); }
}, s => [[.78, 'pop', .45], [1.18, 'ding', .45]]);

// ================================================================= 48 — the loop: a breath before frame 0 (the whale's shadow coming in)
T('os_loop', (c, lt, s, X) => S.hookScene(c, lt, s, X, lt - s.d), s => []);
})();
