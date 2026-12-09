'use strict';
// =====================================================================
//  CARACOLES — shot templates, part 2 ("twelve hundred eggs" → "keep the jar" → loop).
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA, SN = window.SN;
Object.assign(ARM, {selfhug:[.55, -2.3, 'open'], palm:[1.75, -1.6, 'open'], raise:[2.6, -.3, 'fist']});
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
// a plain calendar page (no printed date of its own): red header word + one big number
const calPage = (c, x, y, sc, num, head = 'YEARS', k = 1) => { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(sc*k, sc*k);
  box(c, -150, -130, 300, 290, '#FFFDF5', 9, 26); c.save(); c.beginPath(); c.roundRect(-150, -130, 300, 290, 26); c.clip(); c.fillStyle = '#E03131'; c.fillRect(-150, -130, 300, 82); c.restore();
  c.beginPath(); c.roundRect(-150, -130, 300, 290, 26); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); line(c, [[-150, -48], [150, -48]], 7, OL);
  for (const rx of [-80, 80]) box(c, rx - 13, -158, 26, 56, '#ADB5BD', 6, 10);
  text(c, head, 0, -86, 46, {font:FONT_T, weight:400, color:'#FFFFFF'}); text(c, num, 0, 60, 150, {font:FONT_T, weight:400, color:OL}); c.restore(); };
const label = (c, s, x, y, size, k = 1, col = '#FFFFFF') => { if (k > 0) text(c, s, x, y, size, {font:FONT_T, weight:400, color:col, stroke:OL, strokeW:size*.17, rot:-.04, scale:easeBack(clamp(k))}); };

// ================================================================= 21 — "One can lay twelve hundred eggs." (the clutch piles up, the count rolls)
T('sn_eggs', (c, lt, s, X) => {
  const gt = s.s + lt, t0 = 25.86, hit = 26.56;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 120, 1.15], [2.02, 40, 60, 1.05]], lt);
    SET.macro(c, X.t, cam, {flower:false});
    layer(c, cam, 1, c => {
      P.snail(c, 410, 1520, .95, X.t, {expr:gt > hit ? 'smug' : 'happy', look:[.6, .3]});
      const k = easeOut(prog(gt, 25.4, 26.9)); P.snailEggs(c, 760, 1560, 1.6, k, X.t);
      S.mBi(c, 880, 1720, 1.15, s, lt, X, [[25.3, 'talk', 'idle', [-.7, -.4]], [hit, 'shock', 'cheeks', [-.6, -.3]]]);
    });
    if (gt > t0 - .05){ P.counter(c, 1200*easeOut(prog(gt, t0, hit)), 540, 420, 220); label(c, 'EGGS', 540, 590, 96, pop(gt, hit, .25)); }
  });
}, s => [[.6, 'tick', .3], [.8, 'tick', .3], [1.0, 'tick', .3], [1.28, 'ding', .6]]);

// ================================================================= 22 — "Again and again." (the clutches clone themselves: pop, pop, pop)
T('sn_again', (c, lt, s, X) => {
  const gt = s.s + lt, hits = [27.34, 27.68, 28.02];
  S.frame(c, s, lt, X, hits, () => {
    const cam = camAt([[0, 0, 0, 1.12], [1.2, 0, 0, 1.0]], lt);
    SET.paper(c, X.t, cam, {bg:'#F4FCE3', ray:'rgba(120,200,80,.18)'});
    layer(c, cam, 1, c => {
      const spots = [[300, 620], [780, 620], [300, 1180], [780, 1180], [540, 900], [540, 1460]];
      spots.forEach(([x, y], i) => { const at = hits[Math.min(2, Math.floor(i/2))], k = easeBack(prog(gt, at, at + .2)); if (k <= 0) return;
        c.save(); c.translate(x, y); c.scale(k, k); P.snailEggs(c, 40, 40, .9, 1, X.t, i + 2); P.miniSnail(c, -110, 40, 1.2, X.t, {heart:i === 0}); c.restore(); });
      const n = gt >= hits[2] ? 3 : gt >= hits[1] ? 2 : 1;
      P.tag(c, '×' + n, 900, 330, pop(gt, hits[n - 1], .2), {t:X.t, size:110, color:'#E03131'});
    });
  });
}, s => [[.04, 'pop', .5], [.38, 'pop', .55], [.72, 'pop', .6]]);

// ================================================================= 23 — "They eat everything." (the hibiscus vanishes, bite by bite)
T('sn_eat', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [28.94], () => {
    const cam = camAt([[0, -260, 200, 1.6], [.92, -240, 220, 1.7]], lt);
    const k = easeOut(prog(gt, 28.6, 29.4));
    SET.garden(c, X.t, cam, {eaten:k, overgrown:.5, sprinkler:false, flamingos:false, lawnSnails:60, mid:c => { P.swarm(c, X.t, -260, 1060, 420, 220, 26, {s:.5, seed:44}); }});
    layer(c, cam, 1, c => {
      const R = rng(5); for (let i = 0; i < 14; i++){ const ph = (X.t*1.2 + i/14) % 1, a = -1.6 + R()*1.4, v = 300 + R()*300; c.save(); c.translate(140 + Math.cos(a)*v*ph, 1100 + Math.sin(a)*v*ph + 500*ph*ph); c.rotate(X.t*4 + i); c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(0, 0, 14, 28, 0, 0, TAU); c.fillStyle = i % 3 ? '#40C057' : '#FA5252'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
      P.snail(c, 80, 1480, .8, X.t, {expr:'chomp'});
      P.impact(c, 300, 760, prog(gt, 28.94, 29.4), 'CHOMP!', {r:130, size:62, rot:.1});
    });
  });
}, s => [[.05, 'scrape', .4], [.44, 'pop', .45]]);

// ================================================================= house close-up helper (her pink stucco wall, snails on it)
const wall = (c, X, cam, o) => {
  SET.garden(c, X.t, cam, {house:false, sprinkler:false, overgrown:.8, flamingos:false, lawnSnails:40});
  layer(c, cam, .9, c => { SN.house(c, 540, 1500, 1.5, X.t, {damage:o.damage, snails:o.snails}); });
};
// ================================================================= 24 — "They gnaw your walls until the" (bite holes spread over the stucco)
T('sn_walls', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [30.3], () => {
    const cam = camAt([[0, 0, 80, 1.05], [1.54, 30, 40, 1.14]], lt);
    wall(c, X, cam, {damage:easeOut(prog(gt, 29.6, 30.9))*.7, snails:34});
    layer(c, cam, 1, c => {
      S.mFi(c, 300, 1760, 1.35, s, lt, X, [[29.4, 'wow', 'down|point', [.6, -.6]], [30.3, 'shock', 'cheek|cheek', [.6, -.6]]]);
      P.snail(c, 760, 1700, .7, X.t, {expr:'chomp', flip:false});
    });
  });
}, s => [[.4, 'scrape', .5], [.88, 'scrape', .45]]);

// ================================================================= 25 — "stucco turns to dust." (a chunk of wall crumbles; Mauricio gets powdered)
T('sn_dust', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 31.84;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 30, 40, 1.14], [1.52, 30, 20, 1.22]], lt);
    wall(c, X, cam, {damage:gt > hit ? 1 : .7, snails:34});
    layer(c, cam, 1, c => {
      if (gt > hit){ const u = gt - hit; for (let i = 0; i < 10; i++){ const R = rng(i + 9); c.save(); c.translate(420 + R()*400, 900 + R()*300 + 900*u*u + 200*u); c.rotate(u*6 + i); poly(c, [[-30, -20], [34, -14], [20, 30], [-24, 22]], '#FFC9C9', 5); c.restore(); }
        P.dust(c, 600, 1100, 2.4, u/1.0, 6); }
      S.mFi(c, 300, 1760, 1.35, s, lt, X, [[30.9, 'shock', 'cheek|cheek', [.6, -.6]], [hit + .1, 'disgust', 'mouth|down', [.2, 0]]]);
      if (gt > hit + .25){ c.save(); c.globalAlpha = .55; dot(c, 300, 1060, 130, '#E9DCC6', 0); c.restore(); text(c, 'COUGH!', 520, 860, 70, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:12, rot:.1}); }
    });
  });
}, s => [[.86, 'rumble', .6], [.88, 'boom', .4]]);

// ================================================================= 26 — "Some even carry a brain parasite." (a cartoon brain, a tiny worm, DON'T TOUCH)
T('sn_brain', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [33.3], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.84, 0, 0, 1.08]], lt);
    SET.paper(c, X.t, cam, {bg:'#FFE3E3', ray:'rgba(240,80,80,.16)'});
    layer(c, cam, 1, c => {
      const bk = easeBack(prog(gt, 33.2, 33.5)); if (bk > 0) P.brain(c, 720, 620, 1.5*bk, X.t, {worm:prog(gt, 33.5, 33.9)});
      P.snail(c, 300, 1220, .8, X.t, {expr:'evil'});
      P.tag(c, "DON'T TOUCH!", 540, 1440, pop(gt, 33.6, .25), {t:X.t, size:80});
      S.mBi(c, 540, 1760, 1.55, s, lt, X, [[32.5, 'nervous', 'idle', [.4, -.6]], [33.3, 'shock', 'temple', [.5, -.7]], [33.7, 'scream', 'cheeks', [.4, -.6]]]);
    });
  });
}, s => [[.82, 'sting', .45], [1.12, 'stamp', .6]]);

// ================================================================= 27 — "So Florida declared war." (the map turns red, WAR stamp, inspectors march)
T('sn_war', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 35.4;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 60, 1.15], [1.78, 0, 20, 1.0]], lt);
    SET.florida(c, X.t, cam, {red:easeOut(prog(gt, hit, hit + .4)), pin:prog(gt, 34.44, 34.7), mid:c => {
      for (let i = 0; i < 5; i++){ const mx = lerp(-200, 900, ((X.t*.18 + i*.2) % 1)), my = 1500 + (i % 2)*90; CAST.ball(c, i % 2 ? 'insp2' : 'insp1', mx, my, .38, {t:X.t + i, walk:X.t*9 + i, expr:'determined', armR:[1.2, -1.6, 'fist'], armL:'down'}); }
    }});
    layer(c, cam, 1, c => { S.mFi(c, 230, 1900, 1.25, s, lt, X, [[34.3, 'determined', 'down|point', [.6, -.4]], [hit, 'angry', 'raise|raise', [.4, -.6]]]); });
    stamp(c, 'WAR!', 600, 520, prog(gt, hit, hit + .16), {color:'#D7261E', size:220, rot:-.12});
  });
}, s => [[0, 'whoosh', .35], [.2, 'march', .35], [1.08, 'stamp', 1], [1.1, 'boom', .35]]);

// ================================================================= 28 — "Ten years." (the calendar sheds ten pages)
T('sn_ten', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [36.26], () => {
    const cam = camAt([[0, 0, 0, 1.1], [.8, 0, 0, 1.0]], lt);
    SET.paper(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      const n = 1 + Math.floor(9*clamp(prog(gt, 36.14, 36.6)));
      for (let i = 0; i < 6; i++){ const ph = (lt*3 + i/6) % 1; c.save(); c.translate(540 + ph*500*(i % 2 ? 1 : -1), 760 - ph*500 + ph*ph*900); c.rotate(ph*6 + i); box(c, -110, -110, 220, 220, '#FFFDF5', 6, 14); c.fillStyle = '#E03131'; c.fillRect(-110, -110, 220, 60); c.restore(); }
      calPage(c, 540, 900, 2.1, String(n), 'YEARS', 1); P.snail(c, 300, 1560, .7, X.t, {expr:'sleepy'}); S.mFi(c, 820, 1720, 1.15, s, lt, X, [[35.9, 'wow', 'down|point', [-.6, -.5]], [36.3, 'determined', 'hips|hips', [-.4, -.3]]]);
    });
  });
}, s => [[.05, 'tick', .3], [.2, 'tick', .3], [.35, 'tick', .3], [.5, 'ding', .45]]);

// ================================================================= 29 — "One million dollars." (the cash piles up)
T('sn_million', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [37.12], () => {
    const cam = camAt([[0, 0, 60, 1.08], [1.3, 0, 0, 1.0]], lt);
    SET.paper(c, X.t, cam, {bg:'#EBFBEE', ray:'rgba(80,190,90,.18)'});
    layer(c, cam, 1, c => {
      P.cash(c, 600, 1560, 1.25, Math.floor(1 + 13*easeOut(prog(gt, 36.94, 37.9))), X.t, {cols:3});
      S.mBi(c, 200, 1720, 1.3, s, lt, X, [[36.9, 'wow', 'idle', [.6, -.5]], [37.48, 'starstruck', 'cheeks', [.6, -.5]]]);
    });
    if (gt > 37.0) P.counter(c, 1000000*easeOut(prog(gt, 37.0, 37.6)), 540, 400, 170, {prefix:'$'});
  });
}, s => [[.15, 'tick', .3], [.35, 'tick', .3], [.6, 'ding', .55]]);

// ================================================================= 30 — "And it worked." (victory: the last snail goes in a jar)
T('sn_worked', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 20, 220, 1.3], [.74, 30, 200, 1.38]], lt);
  SET.garden(c, X.t, cam, {damage:.2});
  layer(c, cam, 1, c => {
    S.mFi(c, 470, 1620, 1.35, s, lt, X, [[38.2, 'happy', 'down|raise', [.3, -.6]], [38.46, 'laugh', 'cheer|raise', [.3, -.6]]],
      {p:{hold:(cc, {AR}) => { P.jar(cc, AR.hx, AR.hy + 40, .55, X.t, {lid:true}); }}});
    const R = rng(8); for (let i = 0; i < 30; i++){ const ph = (lt*.8 + R()) % 1; c.save(); c.translate(R()*1080, -100 + ph*1800); c.rotate(X.t*5 + i); c.fillStyle = ['#FF6B6B', '#FFD43B', '#4DABF7', '#51CF66'][i % 4]; c.fillRect(-12, -6, 24, 12); c.restore(); }
  });
  P.cbanner(c, 'VICTORY!', 540, 330, prog(gt, 38.3, 38.5), {size:120});
}, s => [[.08, 'sparkle', .5], [.26, 'pop', .5]]);

// ================================================================= 31 — "And the weirdest twist?" (Mauricio leans in, the lights drop)
T('sn_twist', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 39.56;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 180, 1.15], [1.08, 0, 140, 1.4]], lt);
    SET.garden(c, X.t, cam, {night:.9, sprinkler:false, overgrown:.3});
    c.fillStyle = 'rgba(10,6,30,.35)'; c.fillRect(0, 0, W, H);
    layer(c, cam, 1, c => { S.mB(c, 540, 1180, 2.55, s, lt, X, [[38.9, 'suspicious', 'idle', [.4, 0]], [39.2, 'smug', 'scheme', [.2, .1]], [hit, 'evil', 'scheme', [0, 0]]]); });
    slam(c, 'TWIST?', 540, 330, prog(gt, hit, hit + .2), {t:X.t, color:'#FFE14D', size:180});
  });
}, s => [[.05, 'whoosh', .35], [.62, 'sting', .5]]);

// ================================================================= 32 — "In twenty eleven," (the year rolls 1975 -> 2011)
T('sn_2011', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [40.5], () => {
    const cam = camAt([[0, 0, 0, 1.1], [.98, 0, 0, 1.0]], lt);
    SET.paper(c, X.t, cam, {bg:'#E7F5FF', ray:'rgba(80,150,230,.18)'});
    layer(c, cam, 1, c => {
      const y = Math.round(lerp(1975, 2011, easeOut(prog(gt, 40.06, 40.5))));
      label(c, String(y), 540, 860, 300, 1, gt > 40.5 ? '#FF6B6B' : '#FFE14D');
      P.miniSnail(c, 540, 1420, 2.2, X.t, {heart:true});
    });
  });
}, s => [[.05, 'tick', .3], [.18, 'tick', .3], [.32, 'tick', .3], [.48, 'ding', .55]]);

// ================================================================= 33 — "they came back." (a modern yard: one pops out from behind a flowerpot)
T('sn_back', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 41.32;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 20, 220, 1.3], [1.08, 40, 240, 1.42]], lt);
    SET.garden(c, X.t, cam, {year:'11'});
    layer(c, cam, 1, c => {
      const up = easeBack(prog(gt, 41.2, 41.45));
      P.snail(c, lerp(760, 690, up), 1660, .95, X.t, {expr:'evil', stalk:lerp(.2, 1.1, up)});
      // the flowerpot
      c.save(); c.translate(820, 1680); poly(c, [[-150, -220], [150, -220], [110, 0], [-110, 0]], '#E8590C', 8); box(c, -170, -250, 340, 50, '#D9480F', 8, 8); for (let i = 0; i < 5; i++){ c.save(); c.translate(-80 + i*40, -250); c.rotate(-.6 + i*.3 + Math.sin(X.t + i)*.05); c.beginPath(); c.ellipse(0, -80, 24, 80, 0, 0, TAU); c.fillStyle = '#40C057'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); } c.restore();
      S.mFi(c, 300, 1660, 1.3, s, lt, X, [[41.0, 'calm', 'down|down', [.6, 0]], [hit, 'shock', 'cheek|cheek', [.8, .2]]]);
    });
    stamp(c, "THEY'RE BACK!", 560, 520, prog(gt, hit + .05, hit + .2), {color:'#D7261E', size:130, rot:-.1});
  });
}, s => [[.25, 'pop', .5], [.37, 'stamp', .9]]);

// ================================================================= 34 — "One hundred sixty-eight thousand snails." (2011 Miami, crawling again)
T('sn_168k', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [42.12, 43.58], () => {
    const cam = camAt([[0, 40, 260, 1.5], [.3, 40, 120, 1.0], [2.16, 40, 100, .96]], lt);
    SET.garden(c, X.t, cam, {year:'11', wallSnails:110, lawnSnails:230, snailK:gt, snailAt:42.12, snailSpread:1.2, damage:.3});
    layer(c, cam, 1, c => {
      S.mFi(c, 300, 1680, 1.1, s, lt, X, [[42.0, 'shock', 'cheek|cheek', [.6, -.4]], [43.58, 'scream', 'up|up', [.3, -.6]]]);
      P.swarm(c, X.t, -200, 1700, 1500, 300, 46, {s:.75, seed:35, persp:true, k:gt, at:42.2, spread:1});
    });
    P.counter(c, 168000*easeOut(prog(gt, 42.12, 43.3)), 540, 400, 200); label(c, 'SNAILS', 540, 570, 90, pop(gt, 43.58, .2));
  });
}, s => [[0, 'boom', .45], [.3, 'tick', .3], [.6, 'tick', .3], [.9, 'tick', .3], [1.5, 'ding', .55]]);

// ================================================================= 35 — "Twenty-three million dollars." (the old $1M pile next to the new tower)
T('sn_23m', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [44.56, 45.16], () => {
    const cam = camAt([[0, 0, 80, 1.08], [1.7, 0, 20, .98]], lt);
    SET.paper(c, X.t, cam, {bg:'#EBFBEE', ray:'rgba(80,190,90,.18)'});
    layer(c, cam, 1, c => {
      P.cash(c, 230, 1560, .8, 3, X.t); label(c, '1966', 230, 1640, 70);
      P.cash(c, 720, 1560, 1.0, Math.floor(1 + 22*easeOut(prog(gt, 44.28, 45.4))), X.t, {cols:2}); label(c, '2011', 720, 1640, 70);
      S.mBi(c, 230, 1050, 1.15, s, lt, X, [[44.2, 'wow', 'idle', [.7, -.3]], [45.16, 'shock', 'cheeks', [.7, -.4]]]);
    });
    P.counter(c, 23000000*easeOut(prog(gt, 44.28, 45.2)), 540, 380, 150, {prefix:'$'});
  });
}, s => [[.05, 'tick', .3], [.3, 'tick', .3], [.6, 'tick', .3], [.92, 'boom', .45]]);

// ================================================================= 36 — "One last thing." (Mauricio, finger up, wink)
T('sn_last', (c, lt, s, X) => {
  S.frame(c, s, lt, X, [s.s + .05], () => {
    const cam = camAt([[0, 0, 200, 1.2], [.78, 0, 180, 1.28]], lt);
    SET.garden(c, X.t, cam, {gold:.6});
    layer(c, cam, 1, c => { S.mB(c, 540, 1180, 2.55, s, lt, X, [[45.9, 'smug', 'pointUp', [.2, -.4]], [46.34, 'wink', 'pointUp', [0, 0]]]); });
  });
}, s => [[.05, 'pop', .5]]);

// ================================================================= 37 — "A snail can store sperm for two years." (kid-safe: a little vault of hearts, SAVED FOR LATER)
T('sn_store', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [47.4, 48.26], () => {
    const cam = camAt([[0, 0, 60, 1.1], [2.58, 0, 0, 1.0]], lt);
    SET.paper(c, X.t, cam, {bg:'#FFE8F0', ray:'rgba(255,120,170,.18)'});
    layer(c, cam, 1, c => {
      P.vault(c, 770, 1060, 1.35, easeOut(prog(gt, 47.4, 47.8)), X.t, {label:'SAVED FOR LATER'});
      P.snail(c, 560, 1600, 1.05, X.t, {expr:gt > 48.3 ? 'smug' : 'happy', look:[.6, 0]});
      if (gt > 48.2){ calPage(c, 270, 760, 1.25, '2', 'YEARS', easeBack(prog(gt, 48.26, 48.5))); }
      S.mBi(c, 170, 1560, 1.15, s, lt, X, [[46.7, 'talk', 'idle', [.6, -.4]], [47.66, 'wow', 'idle', [.6, -.4]], [48.56, 'smug', 'thumbs', [.6, -.3]]]);
    });
  });
}, s => [[.68, 'twinkle', .45], [1.54, 'ding', .5]]);

// ================================================================= 38 — "So even one lonely snail can start an invasion." (one sad snail... then an army behind it)
T('sn_lonely', (c, lt, s, X) => {
  const gt = s.s + lt, inv = 51.32;
  S.frame(c, s, lt, X, [inv], () => {
    const cam = camAt([[0, 0, 320, 1.55], [inv - s.s, 0, 300, 1.62], [inv - s.s + .3, 0, 160, 1.0, 0, 'snap'], [2.54, 0, 140, .96]], lt);
    SET.garden(c, X.t, cam, {gold:1, sprinkler:false, flamingos:false, mid:c => {
      if (gt > inv - .05){ const mk = easeOut(prog(gt, inv, inv + .5));
        for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++){ const x = -300 + i*170 + (r % 2)*85 + X.t*30 - 60, y = 1250 + r*90; P.miniSnail(c, x, y, (.55 + r*.08)*mk, X.t + i, {});
          line(c, [[x + 4, y - 80*mk], [x + 4, y - 160*mk]], 5); poly(c, [[x + 4, y - 160*mk], [x + 60*mk, y - 140*mk], [x + 4, y - 120*mk]], '#E03131', 4); } }
    }});
    layer(c, cam, 1, c => { P.snail(c, 540, 1640, .9, X.t, {expr:gt > inv ? 'evil' : gt > 50.0 ? 'sad' : 'happy', look:[0, .3]}); if (gt > 50.0 && gt < inv){ c.save(); c.globalAlpha = .9; dot(c, 760, 1480, 6, '#74C0FC', 0); c.restore(); } });
    if (gt > 50.0 && gt < inv) label(c, 'LONELY...', 540, 420, 110, pop(gt, 50.02, .25), '#ADB5BD');
    slam(c, 'INVASION!', 540, 420, prog(gt, inv, inv + .2), {t:X.t, color:'#FF6B6B', size:170});
  });
}, s => [[.72, 'piano', .3], [2.0, 'march', .45], [2.02, 'boom', .4]]);

// ================================================================= 39 — "So if she had asked me, I'd have said," (back to 1966: Mauricio crouches by the girl)
T('sn_asked', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 160, 1.2], [1.66, 40, 220, 1.34]], lt);
  SET.garden(c, X.t, cam, {gold:1, sprinkler:false});
  layer(c, cam, 1, c => {
    S.girl(c, 720, 1620, 1.2, s, lt, X, [[51.8, 'happy', 'down|down', [-.6, -.4]], [52.6, 'huh', 'down|down', [-.6, -.5]]], {jar:{snail:false, lid:true, s:.5}});
    S.mF(c, 330, 1620, 1.3, s, lt, X, [[51.8, 'talk', 'down|point', [.6, .2]], [52.54, 'smug', 'hips|point', [.6, .2]], [53.08, 'happy', 'down|offer', [.6, .3]]], {p:{kneeL:.5}});
    P.snail(c, 540, 1720, .42, X.t, {expr:'happy', look:[.4, -.4]});
  });
}, s => [[.05, 'whoosh', .35]]);

// ================================================================= 40 — "keep the jar." (he hands the jar back, snail inside; she hugs it)
T('sn_jar', (c, lt, s, X) => {
  const gt = s.s + lt, give = 53.98;
  const cam = camAt([[0, 40, 260, 1.4], [.82, 60, 240, 1.5]], lt);
  SET.garden(c, X.t, cam, {gold:1, sprinkler:false});
  layer(c, cam, 1, c => {
    const got = gt >= give;
    S.mF(c, 330, 1620, 1.3, s, lt, X, [[53.5, 'happy', got ? 'down|down' : 'down|give', [.6, 0]], [give, 'wink', 'hips|thumb']],
      {p:{hold:got ? null : (cc, {AR}) => { P.jar(cc, AR.hx + 40, AR.hy + 60, .6, X.t, {lid:true}); }}});
    S.girl(c, 720, 1620, 1.2, s, lt, X, [[53.5, 'wow', 'fwd|fwd', [-.6, -.3]], [give, 'haha', 'hold|hold', [-.3, -.3]]], {jar:got ? {snail:true, lid:true, s:.55} : null});
    if (got){ const hk = pop(gt, give + .05, .3); for (let i = 0; i < 3; i++){ c.save(); c.translate(720 + (i - 1)*120, 1000 - (gt - give)*200 - i*40); c.scale(hk, hk); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 6; MAU.heart(c, 0, 0, 34); c.fill(); c.stroke(); c.restore(); } }
    sparkles(c, X.t, [[200, 900], [900, 850], [560, 760]], {size:28});
  });
}, s => [[.46, 'pop', .4], [.5, 'heart', .5]]);

// ================================================================= 41 — the loop: her wind-up, a breath before the first frame
T('sn_loop', (c, lt, s, X) => S.hook(c, lt, s, X, lt - .44), null);
})();
