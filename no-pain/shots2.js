'use strict';
// =====================================================================
//  NO PAIN — shot templates, part 2 ("His gates never opened" → loop).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles, menacing} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T;

// ================================================================= 26 — "His gates never opened."
T('np_never', (c, lt, s, X) => {
  const gt = s.s + lt, kickT = 34.6;
  const cam = camAt([[0, -40, -60, 1.12], [1.46, 20, -70, 1.18]], lt);
  S.frame(c, s, lt, X, [kickT], () => {
    layer(c, cam, 1, c => {
      P.nerve(c, X.t, {rust:true, open:0});
      const kk = prog(gt, kickT - .2, kickT), after = gt > kickT;
      S.mF(c, 420, 664, .72, s, lt, X, [[33.72, 'think', 'hips|hips'], [34.2, 'determined', 'hips|hips'], [kickT, 'cry', 'flail|flail']], {p:{legR:after ? 0 : Math.sin(kk*Math.PI)*1.2, kneeL:after ? 1 : 0, hop:after}});
      P.hardhat(c, 420, 664 - 520*.72 - (after ? Math.abs(Math.sin(X.t*8))*21 : 0), .44);
      P.impact(c, 560, 600, prog(gt, kickT, kickT + .45), 'CLANK!', {r:110, size:46, seed:9});
    });
    P.tag(c, 'LOCKED', 780, 400, prog(gt, 34.16, 34.36), {t:X.t, size:78, color:'#495057', to:[580, 620]});
  });
}, s => [[34.16, 'chain', .7], [34.6, 'clink', .8], [34.6, 'bonk', .6]]);

// ================================================================= 27 — "The alarm was switched off."
T('np_off', (c, lt, s, X) => {
  const gt = s.s + lt, flip = 36.2;
  const cam = camAt([[0, 0, 0, 1.06], [1.76, 20, -20, 1.14]], lt);
  layer(c, cam, .4, c => {
    fillAll(c, grad(c, 0, -300, 0, 1600, [[0, '#1E1B3A'], [1, '#2C2752']]));
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let x = -800; x < 1900; x += 120) c.fillRect(x, -800, 60, 2600);
    box(c, 640, 300, 320, 380, '#4A3322', 9, 10); box(c, 662, 322, 276, 336, '#13204A', 6); dot(c, 860, 400, 46, '#FFF6D6', 0);
    for (let i = 0; i < 14; i++){ const r = FX.rng(i + 2); c.globalAlpha = .4 + .6*Math.abs(Math.sin(X.t*2 + i)); dot(c, 670 + r()*260, 330 + r()*300, 2, '#FFFFFF', 0); } c.globalAlpha = 1;
    // light switch on the wall
    box(c, 140, 640, 120, 180, '#F1F3F5', 8, 14); const on = gt < flip; c.save(); c.translate(200, 730); c.rotate(on ? -.5 : .5); box(c, -16, -60, 32, 60, on ? '#2FB344' : '#E03131', 6, 8); c.restore();
    text(c, on ? 'ON' : 'OFF', 200, 880, 54, {font:FONT_T, weight:400, color:on ? '#2FB344' : '#E03131', stroke:OL, strokeW:10});
  });
  layer(c, cam, 1, c => {
    c.save(); c.beginPath(); c.rect(-1600, 1360, 4300, 2000); c.clip(); fillAll(c, '#3B2F55'); c.restore(); line(c, [[-1600, 1360], [2700, 1360]], 8);
    // bed with the sleeping brain
    box(c, 380, 1080, 70, 640, '#7A4E2D', 8, 10); box(c, 380, 1080, 640, 70, '#8A5A33', 8, 10);
    box(c, 400, 1360, 640, 240, '#3A86FF', 8, 30); c.fillStyle = '#74C0FC'; for (let k = 0; k < 6; k++) dot(c, 450 + k*100, 1450 + (k % 2)*50, 18, '#74C0FC', 0);
    box(c, 430, 1220, 220, 120, '#FFFFFF', 8, 50);
    P.brain(c, 560, 1250 + Math.sin(X.t*2)*6, .62, X.t, {mood:'sleep'});
    box(c, 400, 1400, 640, 50, '#2F6FD6', 7, 20);
    // nightstand with the taped alarm bell
    box(c, 120, 1380, 200, 330, '#8A5A33', 8, 10); P.bell(c, 220, 1290, .5, X.t, {off:true});
    S.mF(c, 900, 1880, 1.35, s, lt, X, [[35.18, 'nervous', 'down|point'], [35.9, 'angry', 'flail|flail'], [flip, 'sad', 'down|down']]);
  });
  if (gt > flip){ c.save(); c.fillStyle = `rgba(0,0,10,${.25*prog(gt, flip, flip + .2)})`; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore(); }
}, s => [[35.3, 'whoosh', .4], [36.2, 'snap', .9], [36.22, 'tick', .8]]);

// ================================================================= 28 — "And that's a nightmare."
T('np_nightmare', (c, lt, s, X) => {
  const gt = s.s + lt, bolt = 37.32;
  S.frame(c, s, lt, X, [bolt], () => {
    FX.bg(c, X.t, {type:'dark', a:'#3B2A7B', b:'#0D0618'});
    // storm clouds + lightning
    c.fillStyle = '#2A2350'; c.strokeStyle = '#140F2E'; c.lineWidth = 8; for (const [x, y, r] of [[100, 260, 160], [360, 200, 190], [640, 250, 170], [920, 210, 200], [1160, 280, 160]]){ c.beginPath(); c.arc(x + Math.sin(X.t + x)*10, y, r, 0, TAU); c.fill(); c.stroke(); }
    if (gt > bolt && gt < bolt + .25){ c.save(); c.fillStyle = 'rgba(230,220,255,.55)'; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore(); poly(c, [[760, 300], [700, 560], [770, 560], [690, 860], [840, 520], [770, 520], [830, 300]], '#FFF3BF', 8); }
    menacing(c, X.t, {spots:[[140, 640], [940, 600], [120, 1150], [960, 1100]], color:'#B197FC'});
    S.mB(c, 540, 1380, 2.25, s, lt, X, [[36.94, 'nervous', 'idle'], [bolt, 'scream', 'cheeks']], {shake:.8});
    bigWord(c, 'NIGHTMARE', 540, 700, prog(gt, bolt, bolt + .2), {size:170, color:'#B197FC', t:X.t, wobble:.04});
  }, {shake:3});
}, s => [[37.32, 'boom', .9], [37.32, 'rumble', .6]]);

// ================================================================= 29 — "Kids like him chew their own tongues as babies"
T('np_baby', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -40, 1.12], [1.84, 0, -70, 1.22]], lt);
  SET.home(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.g(c, 'woman3', 170, 1560, 1.15, s, lt, X, [[38.14, 'nervous', 'down|down'], [38.74, 'shock', 'beg|beg']]);
    S.g(c, 'man2', 900, 1560, 1.15, s, lt, X, [[38.14, 'nervous', 'down|down'], [39.0, 'shock', 'hug|hug']]);
    P.crib(c, 540, 1700, 1.25, X.t, {chew:true, band:gt > 39.4, expr:'happy'});
    if (gt > 38.74) P.tag(c, 'CHOMP!', 760, 1160, prog(gt, 38.74, 38.9), {t:X.t, size:64, color:'#E8590C'});
  });
  layer(c, cam, 1.25, c => S.mB(c, 960, 1900, 1.45, s, lt, X, [[38.14, 'shock', 'cheeks'], [39.4, 'nervous', 'facepalm']]));
}, s => [[38.74, 'pop', .7], [39.1, 'bonk', .4], [39.4, 'pop', .5]]);

// ================================================================= 30 — "and walk on"
T('np_walk', (c, lt, s, X) => {
  const gt = s.s + lt, bx = S.walkX(gt, 39.98, 41.12, 120, 760);
  const cam = camAt([[0, 0, -20, 1.14]], lt); cam.x = bx - 440;
  SET.street(c, X.t, cam, {seed:7, rickX:1600, cartX:-300});
  layer(c, cam, 1, c => {
    const ballX = bx + 200 + Math.sin(X.t*6)*10, roll = X.t*8;
    c.save(); c.translate(ballX, 1740); c.rotate(roll); dot(c, 0, 0, 44, '#FFFFFF', 7); poly(c, [[0, -16], [15, -5], [9, 13], [-9, 13], [-15, -5]], OL, 0); c.restore();
    S.g(c, 'boy', bx, 1780, 1.45, s, lt, X, [[39.98, 'happy', 'relax|relax'], [40.6, 'laugh', 'relax|cheer']], {p:{walk:X.t*10}});
    // a tiny warning pulse on his shin he doesn't even notice
    const shin = [bx + 20, 1780 - 50*1.45]; glow(c, shin[0], shin[1], 60, `rgba(255,50,50,${.35 + .3*Math.sin(X.t*12)})`); text(c, '!', shin[0] + 40, shin[1] - 40, 70, {font:FONT_T, weight:400, color:'#E03131', stroke:OL, strokeW:10, alpha:.6 + .4*Math.sin(X.t*12)});
    S.g(c, 'friend1', bx - 300, 1740, 1.3, s, lt, X, [[0, 'happy', 'relax|wave']], {p:{walk:X.t*10 + 1}});
  });
  layer(c, cam, 1.3, c => NP.crowdBack(c, X.t, 2080, 6, 8));
}, s => [[40.0, 'whoosh', .4], [40.7, 'bonk', .3]]);

// ================================================================= 31 — "broken bones without noticing."
T('np_bones', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -40, 1.12], [1.74, 20, -60, 1.18]], lt);
  S.frame(c, s, lt, X, [41.48], () => {
    SET.sci(c, X.t, cam, {scopeX:-300, beakerX:1100});
    layer(c, cam, 1, c => {
      glow(c, 680, 880, 420, 'rgba(200,235,255,.5)');
      P.legFilm(c, 680, 880, .95, X.t, prog(gt, 41.3, 41.5));
      S.g(c, 'doctor', 960, 1800, 1.4, s, lt, X, [[41.12, 'think', 'down|point'], [41.48, 'shock', 'up|point']], {p:{flip:true}});
      S.g(c, 'boy', 260, 1800, 1.4, s, lt, X, [[41.12, 'happy', 'relax|relax'], [42.1, 'happy', 'down|thumb']]);
    });
    P.tag(c, 'BROKEN!', 300, 700, prog(gt, 41.48, 41.66), {t:X.t, size:76, to:[640, 1050]});
  });
}, s => [[41.48, 'sting', .6], [41.5, 'pop', .6]]);

// ================================================================= 32 — "Pain isn't your enemy."
T('np_enemy', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.04], [1.36, 10, 10, 1.1]], lt);
  SET.lab(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.g(c, 'guard', 820, 1830, 1.35, s, lt, X, [[42.86, 'angry', 'hips|hips'], [43.7, 'oops', 'shrug|shrug']]);
    S.mB(c, 330, 1420, 2.0, s, lt, X, [[42.86, 'talk', 'point'], [43.54, 'determined', 'stop']]);
  });
  P.tag(c, 'ENEMY?', 790, 640, prog(gt, 43.1, 43.3), {t:X.t, size:84, color:'#495057'});
  if (gt > 43.66){ const k = easeOut(prog(gt, 43.66, 43.86)); line(c, [[630, 570], [lerp(630, 950, k), lerp(570, 710, k)]], 22, '#E03131'); line(c, [[950, 570], [lerp(950, 630, k), lerp(570, 710, k)]], 22, '#E03131'); }
}, s => [[43.1, 'pop', .6], [43.66, 'stamp', .8]]);

// ================================================================= 33 — "It's your bodyguard."
T('np_guard', (c, lt, s, X) => {
  const gt = s.s + lt, slap = 44.58;
  const cam = camAt([[0, 20, -20, 1.16], [1.18, 30, -30, 1.22]], lt);
  S.frame(c, s, lt, X, [slap], () => {
    SET.kitchen(c, X.t, cam, {table:false, chair:false, cat:false});
    layer(c, cam, 1, c => {
      box(c, 300, 1230, 520, 40, '#ECE3D2', 8, 8); box(c, 320, 1270, 480, 460, '#A86C36', 8, 8); box(c, 440, 1200, 260, 30, '#3B3F4A', 7, 6);
      P.pan(c, 560, 1180, .9, X.t);
      const reach = gt < slap ? easeOut(prog(gt, 44.22, 44.5)) : 0;
      S.mF(c, 240, 1820, 1.45, s, lt, X, [[44.22, 'smug', 'down|give'], [slap, 'oops', 'down|up']], {p:{lean:reach*.05}});
      S.g(c, 'guard', 880, 1820, 1.45, s, lt, X, [[44.22, 'angry', 'hips|hips'], [slap - .1, 'angry', 'out|hips'], [slap + .25, 'smug', 'hips|thumb']], {p:{flip:true}});
      P.impact(c, 560, 1080, prog(gt, slap, slap + .45), 'SLAP!', {r:120, size:54, seed:2});
    });
    P.cbanner(c, 'BODYGUARD', 540, 380, prog(gt, 44.56, 44.78), {size:120});
  });
}, s => [[44.3, 'sizzle', .7], [44.58, 'hit', .8], [44.6, 'whoosh', .5]]);

// ================================================================= 34 — "At 13, he jumped off a roof"
T('np_roof', (c, lt, s, X) => {
  const gt = s.s + lt, jump = 46.34, freeze = 46.62;
  const ft = Math.min(gt, freeze), fx = { ...X, t:Math.min(X.t, s.s + (freeze - s.s)) };
  const grey = prog(gt, freeze, freeze + .55);
  const cam = camAt([[0, 0, -60, 1.04], [1.88, 120, -120, 1.16]], lt);
  SET.roof(c, fx.t, cam, {grey});
  layer(c, cam, 1, c => {
    const crouch = prog(ft, 46.1, jump)*(1 - prog(ft, jump, jump + .08)), air = easeOut(prog(ft, jump, freeze));
    for (const [w, x, i] of [['friend1', 160, 0], ['friend2', 380, 1], ['friend3', 600, 2]]) S.g(c, w, x, 1650, 1.25, {...s}, ft - s.s, fx, [[45.4, 'happy', 'clap|clap'], [46.34, 'laugh', 'cheerL|cheer']], {p:{clap:ft < 46.34}});
    S.g(c, 'boy', 960, 1282 - air*180 + crouch*30, 1.3, s, ft - s.s, fx, [[45.4, 'happy', 'up|up'], [46.1, 'determined', 'down|down'], [jump, 'laugh', 'up|up']], {p:{kneeL:crouch*.6 + air*.4, kneeR:crouch*.6 + air*.2}});
    if (gt > freeze){ c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = grey; fillAll(c, '#808080'); c.restore(); }
  });
  if (gt > freeze && gt < freeze + .12){ c.save(); c.fillStyle = `rgba(255,255,255,${.8*(1 - prog(gt, freeze, freeze + .12))})`; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore(); }
  P.tag(c, 'AGE 13', 820, 640, prog(gt, 45.5, 45.7)*(1 - prog(gt, 46.2, 46.3)), {t:X.t, size:78, to:[960, 830]});
}, s => [[45.5, 'pop'], [46.34, 'whoosh', .6], [46.62, 'snap', .9], [46.64, 'fall', .3]]);

// ================================================================= 35 — "to impress his friends."
T('np_friends', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -60, 80, 1.3], [1.14, -40, 70, 1.36]], lt);
  SET.roof(c, X.t, cam, {grey:.35});
  layer(c, cam, 1, c => {
    S.g(c, 'friend1', 240, 1700, 1.35, s, lt, X, [[47.28, 'laugh', 'cheerL|cheer']], {p:{hop:true}});
    S.g(c, 'friend2', 500, 1720, 1.35, s, lt, X, [[47.28, 'happy', 'clap|clap']], {p:{clap:true}});
    S.g(c, 'friend3', 760, 1700, 1.35, s, lt, X, [[47.28, 'laugh', 'clap|clap'], [48.15, 'shock', 'down|down']], {p:{clap:gt < 48.15}});
    if (gt > 48.15){ c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = prog(gt, 48.15, 48.4); fillAll(c, '#808080'); c.restore(); }
  });
}, s => [[47.3, 'crowd', .3]]);

// ================================================================= 36 — "He didn't survive." (quiet: just the empty edge)
T('np_survive', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 200, -120, 1.12], [1.42, 260, -150, 1.24]], lt);
  SET.roof(c, X.t*.6, cam, {grey:.92});
  layer(c, cam, 1, c => {
    // one sandal left on the parapet
    c.save(); c.translate(1000, 1280); c.rotate(.12); c.fillStyle = '#8A5A33'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(0, -6, 46, 13, 0, 0, TAU); c.fill(); c.stroke(); line(c, [[-20, -12], [20, -12]], 7, '#6B3F1F'); c.restore();
    c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = .7; fillAll(c, '#808080'); c.restore();
  });
  // a kite with a cut string drifting away
  const u = prog(gt, 48.42, 49.84); NP.kite(c, 780 + u*260, 520 - u*300, .7 - u*.25, X.t, '#C9C9C9', '#9E9E9E', 5);
}, s => [[48.9, 'piano', .9]]);

// ================================================================= 37 — "Scientists studied his family"
T('np_family', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -30, 1.06], [1.42, 10, -40, 1.12]], lt);
  SET.sci(c, X.t, cam, {scopeX:-400, beakerX:1200});
  layer(c, cam, 1, c => {
    P.familyBoard(c, 560, 860, 760, 620, X.t, prog(gt, 49.9, 51.0));
    S.g(c, 'scientist', 190, 1810, 1.45, s, lt, X, [[49.84, 'think', 'down|point'], [50.78, 'wow', 'down|pointHi']]);
    S.g(c, 'doctor', 920, 1810, 1.45, s, lt, X, [[49.84, 'think', 'down|down'], [50.6, 'suspicious', 'hips|hips']], {p:{flip:true}});
  });
}, s => [[49.9, 'whoosh', .5], [50.2, 'pop', .4], [50.5, 'pop', .4], [50.8, 'pop', .4]]);

// ================================================================= 38 — "and found the cause."
T('np_found', (c, lt, s, X) => {
  const gt = s.s + lt, aha = 51.62;
  const cam = camAt([[0, -40, -60, 1.18], [1.24, -20, -70, 1.24]], lt);
  S.frame(c, s, lt, X, [aha], () => {
    SET.sci(c, X.t, cam, {scopeX:430, beakerX:1100});
    layer(c, cam, 1, c => {
      const up = easeBack(prog(gt, aha, aha + .2));
      S.g(c, 'scientist', 520, 1810, 1.5, s, lt, X, [[51.26, 'think', 'hold|hold'], [aha, 'starstruck', 'cheerL|cheer']], {p:{lean:(1 - up)*.18, headY:(1 - up)*40}});
      S.mF(c, 880, 1830, 1.45, s, lt, X, [[51.26, 'think', 'down|chin'], [aha + .08, 'wow', 'up|up']]);
      if (gt > aha) sparkles(c, X.t, [[380, 900], [700, 860], [540, 760]], {size:34});
    });
    bigWord(c, 'FOUND IT!', 540, 560, prog(gt, aha, aha + .2), {size:170, color:'#FFE14D', t:X.t});
  });
}, s => [[51.62, 'ding', .7], [51.62, 'hit', .5]]);

// ================================================================= 39 — "One broken gene."
T('np_gene', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.0], [.7, 0, 0, 1.04], [1.18, 0, 60, 1.32]], lt);
  FX.bg(c, X.t, {type:'dots', color:'#1B2A5A', dot:'rgba(255,255,255,.08)'});
  // drifting base pairs and two smaller helices behind (parallax) so the frame stays busy
  layer(c, cam, .5, c => {
    c.save(); c.globalAlpha = .35; P.dna(c, 120, 900, 1700, X.t*.7 + 2, {amp:90, n:16}); P.dna(c, 960, 1000, 1700, X.t*.7 + 5, {amp:90, n:16}); c.restore();
    const R = FX.rng(77);
    for (let k = 0; k < 26; k++){ const x = R()*1300 - 110, y = ((R()*2200 + X.t*60*(.4 + R())) % 2200) - 140, col = ['#E03131', '#FFD43B', '#3A86FF', '#2FB344'][k % 4];
      c.save(); c.translate(x, y); c.rotate(X.t*(.6 + R()) + k); c.globalAlpha = .55; box(c, -34, -10, 68, 20, col, 4, 10); c.restore(); }
  });
  layer(c, cam, 1, c => P.dna(c, 540, 1000, 1500, X.t, {broken:gt > 52.9 ? 8 : -1, amp:180, n:14}));
  P.tag(c, 'SCN9A', 820, 1500, prog(gt, 53.2, 53.4), {t:X.t, size:84, to:[600, 1180]});
}, s => [[52.6, 'whoosh', .5], [52.9, 'sting', .8], [53.2, 'pop']]);

// ================================================================= 40 — "And the weirdest twist?"
T('np_twist', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 54.36;
  S.frame(c, s, lt, X, [hit], () => {
    FX.bg(c, X.t, {type:'sunburst', a:'#63E6BE', b:'#20C997', cy:1200, spin:gt > hit ? 1.2 : .3});
    S.mB(c, 540, 1380, 2.25, s, lt, X, [[53.68, 'suspicious', 'scheme'], [hit, 'shock', 'cheeks']]);
    bigWord(c, 'TWIST?!', 540, 560, prog(gt, hit, hit + .18), {size:240, color:'#FFFFFF', t:X.t, wobble:.05});
  });
}, s => [[54.36, 'hit', .9], [54.36, 'whoosh', .6]]);

// ================================================================= 41 — "People with that broken gene can't"
T('np_smell1', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -40, 1.24], [1.62, 20, -60, 1.3]], lt);
  SET.street(c, X.t, cam, {seed:3, rickX:1500, cartX:-60});
  layer(c, cam, 1, c => {
    S.mF(c, 260, 1790, 1.5, s, lt, X, [[54.86, 'love', 'down|hold'], [55.8, 'happy', 'down|hold']], {p:{hold:(cc, {AR}) => P.flower(cc, AR.hx + 10, AR.hy - 60, .42, X.t)}});
    S.g(c, 'boy', 760, 1790, 1.5, s, lt, X, [[54.86, 'calm', 'down|hold'], [56.1, 'confused', 'shrug|shrug']], {p:{hold:gt < 56.1 ? (cc, {AR}) => P.flower(cc, AR.hx + 10, AR.hy - 60, .42, X.t + 1) : null}});
  });
  layer(c, cam, 1.32, c => NP.crowdBack(c, X.t, 2120, 5, 12));
  P.tag(c, 'NO SMELL', 760, 640, prog(gt, 56.14, 56.32), {t:X.t, size:76});
}, s => [[55.0, 'sparkle', .4], [56.14, 'pop']]);

// ================================================================= 42 — "smell anything either."
T('np_smell2', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -60, 1.3], [1, 10, -70, 1.36]], lt);
  S.frame(c, s, lt, X, [56.82], () => {
    SET.street(c, X.t, cam, {seed:5, rickX:1500, cart:false});
    layer(c, cam, 1, c => {
      S.mF(c, 300, 1790, 1.55, s, lt, X, [[56.48, 'disgust', 'down|give'], [56.82, 'disgust', 'down|give']], {p:{hold:(cc, {AR}) => P.fish(cc, AR.hx + 120, AR.hy - 20, .5, X.t), shake:.4}});
      S.g(c, 'boy', 800, 1790, 1.5, s, lt, X, [[56.48, 'deadpan', 'down|down'], [57.0, 'happy', 'down|thumb']]);
    });
  });
  if (gt > 56.82){ c.save(); c.fillStyle = `rgba(130,201,30,${.12 + .06*Math.sin(X.t*10)})`; c.fillRect(-600, -600, W/2 + 600, H + 1200); c.restore(); }
}, s => [[56.5, 'whoosh', .4], [56.82, 'boing', .5]]);

// ================================================================= 43 — "Now, that gene is a treasure map to"
T('np_map', (c, lt, s, X) => {
  const gt = s.s + lt, morph = prog(gt, 58.1, 58.7);
  const cam = camAt([[0, 0, 0, 1.0], [2, 0, 20, 1.08]], lt);
  SET.lab(c, X.t, cam, {});
  c.save(); c.fillStyle = 'rgba(20,40,45,.3)'; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore();
  if (morph < 1){ c.save(); c.globalAlpha = 1 - morph; P.dna(c, 540, 860, 1100*(1 - morph*.6), X.t, {amp:150*(1 + morph*1.6), n:12, rot:morph*Math.PI/2}); c.restore(); }
  if (morph > 0){ c.save(); c.translate(540, 860); c.scale(easeBack(morph), 1); c.translate(-540, -860); P.map(c, 540, 860, 900, 700, prog(gt, 58.9, 59.4), X.t); c.restore(); }
  layer(c, cam, 1, c => {
    S.mF(c, 820, 1960, 1.45, s, lt, X, [[57.48, 'talk', 'down|point'], [58.9, 'starstruck', 'down|pointHi']], {p:{pointer:true}});
    P.explorer(c, 820, 1960 - 535*1.45, .52);
  });
}, s => [[57.6, 'whoosh', .5], [58.2, 'sparkle', .6], [58.9, 'whoosh', .4], [59.4, 'ding', .5]]);

// ================================================================= 44 — "painkillers that aren't addictive."
T('np_pills', (c, lt, s, X) => {
  const gt = s.s + lt, brk = 60.56;
  S.frame(c, s, lt, X, [brk], () => {
    FX.bg(c, X.t, {type:'sunburst', a:'#74C0FC', b:'#4DABF7', cy:1250, spin:.3});
    for (let k = 0; k < 7; k++){ const u = prog(gt, 59.6 + k*.07, 60.1 + k*.07); if (u <= 0) continue; const a = -2.4 + k*.5; P.pill(c, 540 + Math.cos(a)*u*420, 1000 + Math.sin(a)*u*300 - Math.sin(u*Math.PI)*200 + u*u*200, .7, a + u*4, ['#E03131', '#20C997', '#FFD43B'][k % 3]); }
    P.bottle(c, 540, 1350, 1.35, X.t, {label:'PAIN', label2:'RELIEF'});
    const kk = prog(gt, brk, brk + .5);
    P.chain(c, 540, 600, 1, kk, X.t);
    if (kk < .3) P.tag(c, 'ADDICTIVE', 540, 600, prog(gt, 59.9, 60.1)*(1 - kk/.3), {t:X.t, size:72, color:'#495057', rot:0});
    S.mF(c, 170, 1980, 1.4, s, lt, X, [[59.48, 'talk', 'down|point'], [brk, 'happy', 'down|thumb']]);
  });
}, s => [[59.6, 'pills', .8], [60.56, 'chain'], [60.58, 'hit', .5]]);

// ================================================================= 45 — "And in 2025,"
T('np_year', (c, lt, s, X) => {
  const gt = s.s + lt, lock = 61.9;
  S.frame(c, s, lt, X, [lock], () => {
    FX.bg(c, X.t, {type:'dots', color:'#3B5BDB', dot:'rgba(255,255,255,.12)'});
    const n = gt < lock ? Math.floor(lerp(0, 25, easeIn(prog(gt, 61.3, lock)))) : 25;
    FX.card(c, 540, 820, 860, 440, {r:36});
    text(c, '20' + String(n).padStart(2, '0'), 540, 830, 300, {font:FONT_T, weight:400, color:'#D7261E', ls:6});
    S.mF(c, 540, 2060, 1.6, s, lt, X, [[61.24, 'wow', 'down|pointHi'], [lock, 'starstruck', 'up|up']]);
    if (gt > lock) sparkles(c, X.t, [[140, 560], [940, 560], [160, 1100], [920, 1100]], {size:36});
  });
}, s => [...Array(9)].map((_, i) => [61.3 + i*.065, 'tick', .5]).concat([[61.9, 'ding', .7]]));

// ================================================================= 46 — "a new painkiller that blocks a cousin of those gates"
T('np_cousin', (c, lt, s, X) => {
  const gt = s.s + lt, plug = 63.56;
  const cam = camAt([[0, -60, -80, 1.08], [2.2, 30, -80, 1.14]], lt);
  layer(c, cam, 1, c => {
    const px = lerp(-300, 520, prog(gt, 63.7, 64.3));
    P.nerve(c, X.t, {cousin:2, key:prog(gt, 63.3, plug), open:i => i === 2 ? 0 : 0, pulse:gt > 63.7 && gt < 64.6 ? px : null});
    if (gt > 64.3) P.impact(c, 600, 960, prog(gt, 64.3, 64.74), 'BLOCKED!', {r:150, size:50, color:'#63E6BE', ink:'#0B7285'});
  });
  P.cbanner(c, 'NEW PAINKILLER', 540, 330, prog(gt, 62.58, 62.8), {size:104});
  P.tag(c, 'COUSIN GATE', 800, 540, prog(gt, 63.96, 64.16), {t:X.t, size:66, color:'#12B886', to:[600, 660]});
}, s => [[62.6, 'pop'], [63.56, 'snap', .9], [63.7, 'zap', .5], [64.3, 'hit', .6]]);

// ================================================================= 47 — "got approved in the US."
T('np_approved', (c, lt, s, X) => {
  const gt = s.s + lt, st = 65.0;
  const cam = camAt([[0, 0, -20, 1.04], [1.66, 0, -30, 1.1]], lt);
  S.frame(c, s, lt, X, [st], () => {
    SET.sci(c, X.t, cam, {scopeX:-400, beakerX:1200});
    layer(c, cam, 1, c => {
      P.flagUS(c, 860, 520, .62, X.t);
      FX.card(c, 470, 860, 620, 700, {r:24, rot:-.03});
      c.save(); c.translate(470, 860); c.rotate(-.03); text(c, 'NEW', 0, -250, 60, {font:FONT_T, weight:400, color:OL}); text(c, 'PAINKILLER', 0, -180, 76, {font:FONT_T, weight:400, color:'#D7261E'}); for (let k = 0; k < 5; k++) line(c, [[-220, -80 + k*56], [220 - (k % 2)*90, -80 + k*56]], 12, '#CED4DA'); c.restore();
      stamp(c, 'APPROVED', 470, 980, prog(gt, st, st + .2), {size:110, color:'#2FB344', rot:-.2});
      const cheer = gt > st + .1;
      S.g(c, 'doctor', 140, 1830, 1.35, s, lt, X, [[64.74, 'happy', 'down|down'], [st + .1, 'laugh', 'cheerL|cheer']], {p:{hop:cheer}});
      S.g(c, 'scientist', 940, 1830, 1.35, s, lt, X, [[64.74, 'happy', 'down|down'], [st + .1, 'starstruck', 'cheerL|cheer']], {p:{hop:cheer, flip:true}});
      S.mF(c, 540, 1900, 1.4, s, lt, X, [[64.74, 'talk', 'down|point'], [st + .1, 'happy', 'cheer|cheer']], {p:{hop:cheer}});
      if (cheer) for (let k = 0; k < 40; k++){ const r = FX.rng(k + 1), u = ((gt - st)*.6 + r()) % 1; c.save(); c.translate(r()*1080 + Math.sin(X.t*3 + k)*30, -50 + u*1900); c.rotate(X.t*5 + k); c.fillStyle = ['#E03131', '#FFD43B', '#3A86FF', '#2FB344', '#FF8FB1'][k % 5]; c.fillRect(-12, -6, 24, 12); c.restore(); }
    });
  });
}, s => [[65.0, 'stamp'], [65.1, 'crowd', .4], [65.64, 'sparkle', .5]]);

// ================================================================= 48 — "So next time you stub your toe,"
T('np_stub2', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 67.42, after = gt >= hit;
  const cam = camAt([[0, -20, 130, 1.16], [1.52, 40, 150, 1.22]], lt);
  const jolt = kick(gt, [hit], .5);
  S.frame(c, s, lt, X, [hit], () => {
    SET.kitchen(c, X.t, cam, {tableX:820, jolt});
    layer(c, cam, 1, c => {
      const x = after ? 728 : S.walkX(gt, 66.5, hit, 360, 728), walk = after ? 0 : gt*11, bob = after ? 0 : -Math.abs(Math.sin(gt*11))*10;
      S.mF(c, x, 1740 + bob, 1.55, s, lt, X, [[66.4, 'talk', 'relax|relax'], [hit, 'scream', 'flail|up']], {p:{walk, kneeR:after ? 1 : 0, hop:after, sweat:after ? 1 : 0}});
      P.impact(c, 870, 1690, prog(gt, hit, hit + .5), 'BONK!', {r:140, size:66});
    });
    if (after) bigWord(c, 'OUCH!', 540, 520, prog(gt, hit, hit + .18), {size:240, color:'#FFFFFF', t:X.t, wobble:.05});
  });
}, s => [[67.42, 'bonk'], [67.42, 'boom', .5]]);

// ================================================================= 49 — "say thank you."
T('np_thanks', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 30, 1.06], [.94, 0, 30, 1.1]], lt);
  SET.kitchen(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.mB(c, 540, 1360, 2.2, s, lt, X, [[67.92, 'cry', 'idle'], [68.14, 'laugh', 'thumbs']]);
    for (let k = 0; k < 4; k++){ const u = (X.t*.8 + k/4) % 1; c.save(); c.globalAlpha = 1 - u; c.fillStyle = '#FF3B5C'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, 220 + k*210 + Math.sin(u*6 + k)*30, 1000 - u*300, 28); c.fill(); c.stroke(); c.restore(); }
  });
  P.cbanner(c, 'THANK YOU, PAIN', 540, 380, prog(gt, 68.0, 68.2), {size:104});
}, s => [[68.0, 'pop'], [68.14, 'sparkle', .6]]);

// ================================================================= 50 — "Now you know." (ends on the opening frame → seamless loop)
T('np_know', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.hook(c, lt, s, X, {cam:[[0, 10, 20, 1.08], [.91, 0, 40, 1.0]], beats:[[68.86, 'smug', 'pointCam']], banner:'NOW YOU KNOW', size:118,
    bk:g => prog(g, 68.9, 69.1)*(1 - prog(g, 69.5, 69.75))});
}, s => [[68.92, 'hit', .6]]);
})();
