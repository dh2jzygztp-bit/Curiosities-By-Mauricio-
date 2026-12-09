'use strict';
// =====================================================================
//  THE COBRA EFFECT — shot templates, part 2 ("Soon..." -> the rats -> the loop).
//  Global voice times: gt = s.s + lt. Sound effects in seconds from the shot start.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles, menacing} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S, shade} = NP;
const T = S.T;
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };

// ================================================================= 21 — "Soon..." (time-lapse: the sun races, baskets start to appear)
T('ce_soon', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 120, 1.05], [.58, 0, 160, 1.12]], lt);
  SET.yard(c, X.t + lt*8, cam, {farm:lerp(.2, .7, prog(lt, 0, .58)), sign:false});
  P.cbanner(c, 'SOON...', 540, 420, pop(gt, s.s + .02, .2), {size:140});
}, s => [[0, 'whoosh', .4]]);

// ================================================================= 22 — "baskets of cobras." (Mauricio sneaks in with a basket on his head; baskets everywhere)
T('ce_baskets', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -40, 300, 1.2], [1.32, 40, 330, 1.3]], lt);
  SET.yard(c, X.t, cam, {farm:1, sign:false, mid:c => {
    const mx = lerp(1000, 640, prog(lt, 0, 1.2));
    S.mFs(c, mx, 1660, 1.0, s, lt, X, [[0, 'smug', 'carry|carry', [-.8, 0]]], {p:{walk:X.t*7}});
    CE.basket(c, mx, 1660 - 560 + Math.abs(Math.sin(X.t*7))*6, .85, {lid:.4, inside:cc => CE.cobra(cc, 0, -40, .34, {t:X.t, rise:.8, view:'front', sway:10})});
  }});
}, s => [[.3, 'pop', .3]]);

// ================================================================= 23 — "Backyards of cobras." (a high angle over the old Delhi rooftops: every backyard is full of baskets and rearing cobras)
S.yardRow = function(c, t, y, sc, seed, nb){
  const R = rng(seed), w = 520;
  for (let k = -2; k < 4; k++){
    const x = k*w*sc + (seed % 2)*w*sc*.5;
    c.save(); c.translate(x, y); c.scale(sc, sc);
    const wall = ['#C98F5A', '#D9A06A', '#E8B4B8', '#F2C14E', '#B98060'][Math.floor(R()*5)];
    // back wall of the yard + a flat roof behind it
    box(c, 0, -360, w, 120, shade(wall, .85), 7); box(c, 10, -470, 200, 110, wall, 7); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(170, -470, 40, 110);
    for (let i = 0; i < 2; i++){ c.beginPath(); c.moveTo(40 + i*80, -400); c.lineTo(40 + i*80, -430); c.quadraticCurveTo(60 + i*80, -450, 80 + i*80, -430); c.lineTo(80 + i*80, -400); c.closePath(); CE.fo(c, '#2B3A55', 4); }
    // yard floor (seen from above at an angle)
    c.beginPath(); c.moveTo(0, -240); c.lineTo(w, -240); c.lineTo(w, 0); c.lineTo(0, 0); c.closePath(); CE.fo(c, ['#C8995F', '#B98A55', '#D0A46A'][Math.floor(R()*3)], 7);
    // side walls
    box(c, -10, -250, 22, 260, shade(wall, .75), 5);
    // laundry line or a charpoy
    if (R() > .5){ CE.ln(c, [[30, -330], [w - 30, -310]], 3, OL); for (let i = 0; i < 3; i++){ c.save(); c.translate(80 + i*140, -326 + i*6); c.rotate(Math.sin(t*2 + i + seed)*.08); box(c, -26, 0, 52, 70, ['#E64980', '#FAB005', '#15AABF'][i], 4); c.restore(); } }
    else { box(c, 330, -200, 160, 70, '#C9A26A', 5); }
    // baskets with cobras rearing out
    for (let i = 0; i < nb; i++){ const bx = 90 + i*(w - 160)/Math.max(1, nb - 1), by = -40 - (i % 2)*80;
      CE.basket(c, bx, by, .5, {lid:1, inside:cc => CE.cobraVar(cc, 0, -40, .42, seed*5 + i + k*3, t, {rise:.85, lean:0})}); }
    // a frightened neighbour in some yards
    if (R() > .6) SET.walker(c, t, w - 70, -20, .55, ['ravi', 'meera', 'arjun', 'lata'][Math.floor(R()*4)], seed + k, {expr:'scared', armL:'up', armR:'up'});
    c.restore();
  }
};
T('ce_backyards', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -120, -60, 1.18], [.7, 0, 0, 1.12], [.72, 80, 80, 1.3, 0, 'snap'], [1.36, 140, 110, 1.36]], lt);
  layer(c, cam, .3, c => { fillAll(c, grad(c, 0, -300, 0, 900, [[0, '#8FD0F0'], [1, '#FFE1B0']])); glow(c, 820, 240, 300, 'rgba(255,240,190,.6)'); SET.domes(c, 540, 560, .7); });
  layer(c, cam, .45, c => { for (let i = 0; i < 5; i++) NP.bird(c, ((X.t*110 + i*260) % 1700) - 300, 200 + (i % 3)*60, .5, X.t + i); NP.kite(c, 200, 300, .45, X.t, '#E03131', '#FFE14D', 2); NP.kite(c, 860, 380, .4, X.t, '#2F9E44', '#FFFFFF', 4); });
  layer(c, cam, 1, c => {
    S.yardRow(c, X.t, 1000, .62, 3, 3);
    S.yardRow(c, X.t, 1420, .82, 4, 3);
    S.yardRow(c, X.t, 1980, 1.08, 5, 3);
  });
  P.cbanner(c, 'EVERY BACKYARD', 540, 300, pop(gt, s.s + .05, .22), {size:100});
}, s => [[.05, 'whoosh', .35], [.72, 'pop', .3]]);

// ================================================================= 24 — "FARMS of cobras!" (the full cobra farm, the sign, Mauricio proud; crash zoom)
T('ce_farms', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [25.1], () => {
    const cam = camAt([[0, 280, 160, 1.7], [.35, 280, 160, 1.7], [1.0, 0, 200, 1.06], [1.6, 0, 210, 1.02]], lt);
    SET.yard(c, X.t, cam, {farm:2, mid:c => {
      S.mFs(c, 300, 1720, 1.05, s, lt, X, [[0, 'happy', 'out|out'], [25.9, 'laugh', 'cheer|cheer']]);
    }});
  });
}, s => [[.02, 'pop', .45], [.4, 'whoosh', .3]]);

// ================================================================= 25 — "And the British paid for" (Mauricio tips a big basket of "dead" cobras on the desk; the officer pays)
T('ce_payall', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 100, 1.12], [1.1, 0, 120, 1.2]], lt);
  SET.office(c, X.t, cam, {coins:false, mid:c => {
    S.off(c, 760, 1660, 1.35, s, lt, X, [[0, 'wow', 'hips|offer', [-.6, .3]], [27.2, 'happy', 'offer|offer', [-.6, .3]]], {hold:(c, {AL}) => { if (gt > 27.2) CE.bag(c, AL.hx - 10, AL.hy + 120, .32); }});
  }, front:(c, dy) => {
    S.pile(c, 560, 1270, 700, Math.round(lerp(6, 40, prog(gt, 26.7, 27.5))), 4, {s:.5, step:36});
    S.mFs(c, 230, 1900, 1.2, s, lt, X, [[0, 'smug', 'carry|carry', [.8, 0]], [27.2, 'happy', 'give|thumb', [.8, 0]]], {p:{hold:(c) => { if (gt < 27.3) CE.basket(c, 120, -700, .7, {lid:1}); }}});
  }});
}, s => [[.3, 'hit', .35]]);

// ================================================================= 26 — "ALL of them!" (money rains on Mauricio)
T('ce_all', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [27.8], () => {
    const cam = camAt([[0, -150, -260, 1.5], [.98, -150, -280, 1.56]], lt);
    SET.office(c, X.t, cam, {desk:false});
    glow(c, 540, 900, 700, 'rgba(255,220,100,.45)');
    const R = rng(8); for (let i = 0; i < 26; i++){ const x = R()*1080, sp = 500 + R()*500, y = ((R()*1900 + lt*sp) % 2100) - 150; if (i % 3) CE.coin(c, x, y, 34 + R()*14, {rot:X.t*4 + i, sx:Math.cos(X.t*6 + i)}); else { c.save(); c.translate(x, y); c.rotate(X.t*2 + i); box(c, -50, -26, 100, 52, '#8FD18F', 5); text(c, '₹', 0, 2, 36, {font:FONT_T, weight:400, color:'#2F7D55'}); c.restore(); } }
    S.mBs(c, 540, 920, 2.4, s, lt, X, [[0, 'starstruck', 'cheer', [0, -.4]], [28.2, 'laugh', 'cheer', [0, 0]]]);
  });
  slam(c, 'ALL OF THEM!', 540, 380, pop(gt, 27.8, .2), {size:170, color:'#FFE14D'});
}, s => [[.02, 'ding', .45], [.3, 'sparkle', .4]]);

// ================================================================= 27 — "Until they found out." (the officer peeks over the mud wall with binoculars)
T('ce_until', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 29.4;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 160, 1.08], [1.4, 0, 180, 1.14]], lt);
    SET.yard(c, X.t, cam, {farm:2, mid:c => {
      S.mFs(c, 640, 1560, .8, s, lt, X, [[0, 'happy', 'down|wave', [0, 0]], [hit, 'shock', 'up|up', [.6, 0]]]);
    }});
    // foreground wall with the officer rising behind it
    layer(c, cam, 1.2, c => {
      const up = easeOut(prog(gt, 28.85, 29.25));
      S.off(c, 820, 2400 - up*330, 1.5, s, lt, X, [[0, 'suspicious', 'bino|bino', [-.6, 0]], [hit, 'wow', 'bino|bino', [-.6, 0]]], {p:{over:(cc, t) => { CE.OFFICER.over(cc, t); cc.save(); cc.translate(0, -10); for (const sx of [-1, 1]){ cc.beginPath(); cc.roundRect(sx*38 - 26, -40, 52, 70, 10); CE.fo(cc, '#2A2A2A', 6); cc.beginPath(); cc.arc(sx*38, -40, 22, 0, TAU); CE.fo(cc, '#5A6A7A', 5); } cc.restore(); }}});
      box(c, -400, 1780, 2000, 600, '#C98F5A', 9);
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 4; for (let r = 0; r < 4; r++) for (let x = -400 + (r % 2)*60; x < 1600; x += 120) c.strokeRect(x, 1780 + r*75, 120, 75);
    });
  });
  if (gt > hit){ text(c, '!', 900, 920, 200, {font:FONT_T, weight:400, color:'#E03131', stroke:OL, strokeW:24, scale:easeBack(prog(gt, hit, hit + .2))}); }
}, s => [[.5, 'pop', .3], [.66, 'sting', .35]]);

// ================================================================= 28 — "No more money!" (crash zoom on the furious officer; coins jump; stamp)
T('ce_nomoney', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 30.5;
  S.frame(c, s, lt, X, [30.2, hit], () => {
    const cam = camAt([[0, 0, 0, 1.0], [.12, 0, -40, 1.45, 0, 'snap'], [1.14, 0, -60, 1.55]], lt);
    SET.office(c, X.t, cam, {mid:c => {
      S.off(c, 540, 1660, 1.45, s, lt, X, [[0, 'angry', 'hips|slam', [0, 0]], [hit, 'angry', 'hips|fist', [0, 0]]], {p:{shout:true, shake:.6}});
    }, front:(c, dy) => {
      const j = kick(gt, [hit], .5); for (let i = 0; i < 8; i++) CE.coin(c, 300 + i*70, 1250 - j*(120 + (i % 3)*60), 26, {rot:i + j*5, sx:Math.cos(i + j*8)});
    }}, );
  }, {shake:6, punch:.14});
  stamp(c, 'NO MORE MONEY!', 540, 420, prog(gt, 30.75, 30.95), {size:110, rot:-.1});
}, s => [[.36, 'stamp', .7]]);

// ================================================================= 29 — "Now we had thousands of cobras" (cobras everywhere in the yard, Mauricio and his neighbour worried)
T('ce_thousands', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [31.83], () => {
    const cam = camAt([[0, 0, 140, 1.15], [.5, 0, 140, 1.15], [.55, 0, 200, 1.0, 0, 'snap'], [1.86, 0, 220, .98]], lt);
    SET.yard(c, X.t, cam, {farm:2, night:.35, sign:true, mid:c => {
      const R = rng(12); for (let i = 0; i < 16; i++){ const x = R()*1200 - 60, y = 1450 + R()*500; if (Math.abs(x - 540) < 200 && y > 1600) continue; CE.cobraVar(c, x, y, .3, i + 40, X.t); }
      S.mFs(c, 430, 1820, 1.0, s, lt, X, [[0, 'nervous', 'shrug|shrug', [-.4, .2]], [32.4, 'oops', 'down|down', [0, .3]]], {p:{sweat:true}});
      S.v(c, 'ravi', 700, 1830, .95, s, lt, X, [[0, 'uhoh', 'down|down', [-.6, .2]]], {p:{sweat:true}});
    }});
  });
}, s => [[.53, 'rumble', .3]]);

// ================================================================= 30 — "worth nothing." (empty pockets, a coin stamped ZERO)
T('ce_nothing', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -120, 1.35], [.98, 0, -130, 1.42]], lt);
  SET.yard(c, X.t, cam, {night:.5, farm:0});
  c.fillStyle = 'rgba(20,24,50,.3)'; c.fillRect(0, 0, W, H);
  S.mBs(c, 540, 1000, 2.2, s, lt, X, [[0, 'sad', 'shrug', [0, .4]]]);
  const k = pop(gt, 33.3, .25); if (k > 0){ CE.coin(c, 540, 420, 130*k, {label:'₹0'}); }
  stamp(c, 'WORTHLESS', 540, 420, prog(gt, 33.5, 33.7), {size:110, rot:-.14});
}, s => [[.36, 'stamp', .6]]);

// ================================================================= 31 — "So what did we do?" (night, by the lantern: Mauricio and the neighbours whisper; glowing eyes behind)
T('ce_whatdo', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 220, 1.12], [1.28, 0, 260, 1.26]], lt);
  SET.yard(c, X.t, cam, {night:1, farm:2, sign:false, lantern:[390, 1330], mid:c => {
    S.v(c, 'ravi', 220, 1800, 1.0, s, lt, X, [[0, 'uhoh', 'down|chin', [.8, 0]]]);
    S.v(c, 'meera', 860, 1800, 1.0, s, lt, X, [[0, 'scared', 'down|down', [-.8, 0]]]);
    S.mFs(c, 540, 1840, 1.05, s, lt, X, [[0, 'nervous', 'shrug|shrug', [-.5, 0]], [34.7, 'think', 'down|chin', [.5, -.3]]]);
  }});
}, s => [[.2, 'piano', .3]]);

// ================================================================= 32 — "We let them go." (night: lids off, cobras slither out toward you)
T('ce_letgo', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 300, 1.2], [1.02, 0, 380, 1.32]], lt);
  SET.yard(c, X.t, cam, {night:1, farm:1, lantern:[880, 1300], mid:c => {
    S.mFs(c, 300, 1600, .95, s, lt, X, [[0, 'nervous', 'fwd|fwd', [.8, .4]], [35.9, 'oops', 'up|up', [.8, .4]]]);
    for (let i = 0; i < 5; i++){ const k = prog(gt, 35.5 + i*.08, 36.6); CE.snake(c, lerp(380 + i*120, 600 + i*170, k), lerp(1640, 2050, k) + i*30, .9, {t:X.t + i, ph:i, lift:.5, glow:1, len:480, dir:1}); }
  }});
}, s => [[.15, 'whoosh', .3]]);

// ================================================================= 33 — "Cobras" (a cobra lunges straight at the camera, jaws open)
T('ce_strike', (c, lt, s, X) => {
  const gt = s.s + lt;
  const k = easeIn(prog(lt, .05, .5));
  const cam = {x:0, y:lerp(300, 120, k), z:lerp(1.1, 1.0, k)};
  SET.bazaar(c, X.t, cam, {fear:true});
  c.save(); const z = lerp(1, 2.4, k); c.translate(540, lerp(1100, 760, k)); c.scale(z, z); c.translate(-540, -1100);
  CE.cobra(c, 540, 1900, 1.25, {t:X.t, view:'front', mouth:clamp(k*1.4), sway:6, rise:1});
  c.restore();
  speedLines(c, X.t, 540, 900, {n:40, inner:380, color:`rgba(255,255,255,${.7*k})`});
}, s => [[.05, 'whoosh', .45]]);

// ================================================================= 34 — "EVERYWHERE!" (bazaar chaos: cobras on stalls, in pots, people flee, the officer on a cart, Mauricio runs)
T('ce_everywhere', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [37.05], () => {
    const cam = camAt([[0, 0, 40, 1.0], [1.02, 40, 80, 1.08]], lt);
    SET.bazaar(c, X.t, cam, {fear:true, mid:c => {
      // cobras rising from stalls and the street
      [[120, 1380, .5], [880, 1360, .46], [300, 1500, .55], [1000, 1620, .6], [640, 1420, .42], [-40, 1700, .7]].forEach(([x, y, sc], i) => CE.cobraVar(c, x, y, sc, i + 60, X.t));
      // the officer standing on a cart, clutching his helmet
      box(c, 560, 1500, 300, 90, '#8A5A2B', 7); dot(c, 610, 1600, 40, '#5A3A1E', 6); dot(c, 810, 1600, 40, '#5A3A1E', 6);
      S.off(c, 710, 1500, .85, s, lt, X, [[0, 'terror', 'up|up', [0, .3]]], {p:{shake:.6}});
      CE.snake(c, lerp(-100, 600, prog(lt, 0, 1.02)), 1700, .9, {t:X.t, lift:.4, len:440});
      S.mFs(c, lerp(980, 420, prog(lt, 0, 1.02)), 1880, 1.0, s, lt, X, [[0, 'scream', 'up|up', [-.8, 0]]], {p:{walk:X.t*14, hop:true, flip:true}});
      S.v(c, 'dev', lerp(200, -200, prog(lt, 0, 1)), 1900, 1.0, s, lt, X, [[0, 'terror', 'up|up', [-.8, 0]]], {p:{walk:X.t*14, hop:true, flip:true}});
      CE.snake(c, lerp(1250, 700, prog(lt, 0, 1.02)), 1960, 1.0, {t:X.t + 2, lift:.6, len:480, dir:-1});
    }});
    // a big cobra right in front of the lens, cropped by the frame, striking at you
    layer(c, cam, 1.15, c => CE.cobra(c, 1010, 2520, 1.5, {t:X.t, view:'front', mouth:.6 + .4*Math.abs(Math.sin(X.t*3)), lean:-80, tilt:-.2, sway:14, hiss:false}));
  }, {shake:3});
  slam(c, 'EVERYWHERE!', 540, 420, pop(gt, 37.05, .2), {size:180, color:'#FFE14D'});
}, s => [[.05, 'boom', .35], [.5, 'rumble', .25]]);

// ================================================================= 35 — "The plan to kill the cobras" (the office: cobras over the desk, the reward poster falls)
T('ce_plan', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -40, 1.12], [.85, 0, -20, 1.18], [.9, 220, 120, 1.5, 0, 'snap'], [1.72, 230, 140, 1.56]], lt);
  SET.office(c, X.t, cam, {mid:c => {
    S.poster(c, 430, 640, 1.0, X.t, {fall:easeIn(prog(gt, 39.1, 39.7))});
    S.off(c, 760, 1660, 1.35, s, lt, X, [[0, 'sad', 'down|chin', [-.8, -.4]], [39.1, 'ohno', 'up|up', [-.6, 0]]]);
  }, front:(c, dy) => {
    CE.snake(c, lerp(100, 700, prog(lt, 0, 1.72)), 1240, .8, {t:X.t, lift:.5, len:460});
    CE.cobra(c, 160, 1300, .55, {t:X.t, view:'front', sway:16});
  }});
}, s => [[1.1, 'whoosh', .35]]);

// ================================================================= 36 — "left MORE cobras than before." (BEFORE vs AFTER, MORE! stamp, Mauricio facepalm)
T('ce_more', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 40.07;
  S.frame(c, s, lt, X, [hit], () => {
    SET.bazaar(c, X.t, {x:0, y:100, z:1.05}, {crowd:false});
    c.fillStyle = 'rgba(255,244,214,.55)'; c.fillRect(0, 0, W, H);
    // top panel: BEFORE (a few cobras)
    box(c, 60, 180, 960, 620, '#FFF4D6', 10, 26); P.cbanner(c, 'BEFORE', 540, 240, 1, {size:80});
    for (let i = 0; i < 3; i++) CE.cobraVar(c, 300 + i*240, 760, .5, i + 80, X.t, {flip:false, lean:(i - 1)*30});
    // bottom panel: AFTER (a sea of cobras)
    const k = prog(gt, 39.9, 40.3);
    box(c, 60, 880, 960, 700, '#FFE3D6', 10, 26); P.cbanner(c, 'AFTER', 540, 940, 1, {size:80});
    if (k > 0){ c.save(); c.beginPath(); c.roundRect(60, 880, 960, 700, 26); c.clip(); const R = rng(21); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++){ const x = 110 + i*170 + (r % 2)*80 + R()*30, y = 1260 + r*130; CE.cobraVar(c, x, y, .32*easeBack(clamp(k*1.4 - r*.15)), i + r*7 + 90, X.t); } c.restore(); }
    stamp(c, 'MORE!', 760, 1160, prog(gt, hit, hit + .18), {size:150, rot:-.16});
    S.mFs(c, 170, 1880, .78, s, lt, X, [[0, 'shock', 'down|down', [.6, -.5]], [40.6, 'cry', 'down|chin', [0, 0]]]);
  });
}, s => [[.3, 'stamp', .75]]);

// ================================================================= 37 — "But here's the twist" (Mauricio, finger up, sly)
T('ce_twist', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -60, 1.3], [1.3, 0, -80, 1.38]], lt);
  SET.office(c, X.t, cam, {desk:false, dark:.35});
  const R = Math.min(1, lt/.3); c.save(); c.translate(540, 900); c.rotate(X.t*.6); for (let i = 0; i < 16; i++){ c.rotate(TAU/16); c.fillStyle = i % 2 ? 'rgba(255,225,77,.22)' : 'rgba(255,255,255,.06)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(1500, -150); c.lineTo(1500, 150); c.closePath(); c.fill(); } c.restore();
  S.mBs(c, 540, 960, 2.4, s, lt, X, [[0, 'smug', 'pointUp', [.3, -.3]], [42.2, 'wink', 'pointUp', [0, 0]]]);
  P.cbanner(c, 'THE TWIST', 540, 360, pop(gt, 42.15, .22), {size:130});
}, s => [[.02, 'whoosh', .4], [.45, 'sting', .35]]);

// ================================================================= 38 — "nobody can prove it happened." (the British record room: shelves of ledgers, papers flying, the book is empty; Mauricio shrugs)
SET.archive = function(c, t, cam){
  layer(c, cam, .6, c => {
    fillAll(c, grad(c, 0, 0, 0, 1900, [[0, '#5A3A22'], [1, '#3A2414']]));
    // back wall of shelves with ledgers
    for (let r = 0; r < 7; r++){ const y = 120 + r*230; box(c, -300, y + 170, 1700, 26, '#7E4826', 6);
      const R = rng(r + 3); let x = -280; while (x < 1380){ const w = 34 + R()*30, h = 120 + R()*50, col = ['#8A1E12', '#2F5A3A', '#1E2A5A', '#7A5A22', '#5A1E3A'][Math.floor(R()*5)];
        c.save(); c.translate(x, y + 170); c.rotate(R() < .1 ? -.15 : 0); box(c, 0, -h, w, h, col, 4); CE.ln(c, [[6, -h + 20], [w - 6, -h + 20]], 4, '#E8B931'); CE.ln(c, [[6, -26], [w - 6, -26]], 4, '#E8B931'); c.restore(); x += w + 4; } }
    // the window and its beam
    box(c, 420, 160, 240, 300, '#FCE2B0', 10); CE.ln(c, [[540, 160], [540, 460]], 10, '#5A3A1E'); CE.ln(c, [[420, 310], [660, 310]], 10, '#5A3A1E');
    NP.beams(c, t, 450, 300, -.25, 2, 1600, 'rgba(255,230,170,.22)');
  });
  layer(c, cam, 1, c => {
    box(c, -600, 1700, 2300, 600, '#6B4423', 0); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; for (let x = -600; x < 1800; x += 120){ c.beginPath(); c.moveTo(x, 1700); c.lineTo(x - 100, 2300); c.stroke(); }
    // stacks of ledgers on the floor
    for (const [x, n] of [[90, 7], [990, 9], [200, 4], [880, 5]]) for (let i = 0; i < n; i++) box(c, x - 80 + (i % 2)*8, 1820 - i*34 - (x === 200 || x === 880 ? -60 : 0), 160, 34, ['#8A1E12', '#2F5A3A', '#1E2A5A', '#7A5A22'][i % 4], 5);
    NP.motes(c, t, 0, 300, 1080, 1500, 50, 'rgba(255,240,200,.8)', 7);
  });
};
T('ce_nobody', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 80, 1.05], [.8, 0, 60, 1.1], [.84, 0, 330, 1.45, 0, 'snap'], [1.72, 0, 340, 1.52]], lt);
  SET.archive(c, X.t, cam);
  layer(c, cam, 1, c => {
    // loose pages flying
    const R = rng(4); for (let i = 0; i < 9; i++){ const ph = (lt*.7 + R()) % 1, x = R()*1080, y = 1500 - ph*1300; c.save(); c.translate(x + Math.sin(X.t*3 + i)*40, y); c.rotate(X.t*2 + i); box(c, -50, -36, 100, 72, '#FBF3DC', 4); c.restore(); }
    S.mFs(c, 540, 1820, 1.05, s, lt, X, [[0, 'confused', 'hold|hold', [0, .6]], [43.84, 'deadpan', 'shrug|shrug', [0, 0]], [44.3, 'smug', 'shrug|shrug', [.3, 0]]]);
    // the big open ledger: blank pages
    if (gt < 43.84){ c.save(); c.translate(540, 1560); c.rotate(-.05); box(c, -230, -110, 460, 220, '#7A1E12', 8); box(c, -218, -100, 214, 200, '#FBF3DC', 5); box(c, 4, -100, 214, 200, '#FBF3DC', 5); text(c, '?', 110, 0, 120, {font:FONT_T, weight:400, color:'#C92A2A'}); c.restore(); }
  });
  if (gt > 43.84) P.qmarks(c, 540, 820, X.t, 3);
  stamp(c, 'NO PROOF', 540, 560, prog(gt, 44.2, 44.38), {size:150, rot:-.12});
}, s => [[.2, 'whoosh', .3], [1.2, 'stamp', .6]]);

// ================================================================= 39 — "Except in 1902," (whip to Hanoi: crane down the French colonial street)
T('ce_1902', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -380, 1.25], [1.1, 0, 80, 1.05], [1.76, 0, 100, 1.08]], lt);
  SET.hanoi(c, X.t, cam, {mid:c => { S.fr(c, 760, 1760, 1.05, s, lt, X, [[0, 'proud', 'hips|wave', [-.6, 0]]]); }});
  P.cbanner(c, 'HANOI, 1902', 540, 330, pop(gt, 45.4, .25), {size:120, sub:'FRENCH INDOCHINA'});
}, s => [[.02, 'whoosh', .45], [.7, 'pop', .35]]);

// ================================================================= 40 — "French Hanoi paid for rat tails" (the French official pays a cent for each rat tail)
T('ce_tails', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 47.62;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 240, 1.25], [1.0, 0, 260, 1.32], [1.05, -160, 330, 1.6, 0, 'snap'], [2.1, -170, 340, 1.66]], lt);
    SET.hanoi(c, X.t, cam, {crowd:true, mid:c => {
      S.fr(c, 660, 1700, 1.25, s, lt, X, [[0, 'happy', 'hips|offer', [-.6, .2]], [47.9, 'haha', 'hips|thumb', [-.6, .2]]]);
      // the table + tray of tails + coins
      box(c, 380, 1560, 620, 50, '#7E4826', 8); box(c, 420, 1610, 40, 200, '#6B3A1E', 6); box(c, 920, 1610, 40, 200, '#6B3A1E', 6);
      box(c, 560, 1500, 240, 60, '#C9A26A', 6); for (let i = 0; i < 6; i++) CE.ratTail(c, 590 + i*34, 1510, .32, X.t + i, 1.5 + i*.1);
      for (let i = 0; i < 4; i++){ c.beginPath(); c.ellipse(860, 1550 - i*12, 26, 9, 0, 0, TAU); CE.fo(c, '#F2C14E', 3); }
      // a local holds up a tail
      S.v(c, CE.HN.tuan, 260, 1820, 1.1, s, lt, X, [[0, 'happy', 'down|pointHi', [.8, -.3]]], {p:{hold:(c, {AR}) => CE.ratTail(c, AR.hx, AR.hy - 10, 1.0, X.t, -.2)}});
    }});
  });
  P.cbanner(c, '1 RAT TAIL = 1 CENT', 540, 330, pop(gt, 46.6, .22), {size:96});
}, s => [[.15, 'pop', .35], [1.4, 'ding', .35]]);

// ================================================================= 41 — "and people started farming RATS." (a rat farm: cages, rats pour out at you; Mauricio shrugs with a grin)
T('ce_rats', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 49.97;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 260, 1.1], [1.3, 0, 280, 1.18], [1.39, 0, 360, 1.5, 0, 'snap'], [1.8, 0, 370, 1.56]], lt);
    SET.hanoi(c, X.t, cam, {crowd:false, mid:c => {
      // stacked rat cages
      for (const [x, y] of [[80, 1560], [330, 1560], [830, 1560], [200, 1350], [700, 1350], [960, 1350]]){
        box(c, x - 110, y - 180, 220, 180, '#5A3A1E', 7); c.save(); c.beginPath(); c.rect(x - 100, y - 170, 200, 160); c.clip(); c.fillStyle = '#2A1E16'; c.fillRect(x - 100, y - 170, 200, 160); CE.rat(c, x - 10, y - 20, .55, {t:X.t + x, ph:x, dir:x % 2 ? 1 : -1}); CE.rat(c, x + 50, y - 10, .45, {t:X.t + x + 1, ph:x + 2, dir:-1}); c.restore();
        for (let k = -90; k <= 90; k += 26) CE.ln(c, [[x + k, y - 170], [x + k, y - 10]], 5, '#B8B0A2'); }
      S.mFs(c, 560, 1740, .95, s, lt, X, [[0, 'smug', 'shrug|shrug', [0, 0]], [49.4, 'laugh', 'shrug|shrug']]);
      const R = rng(30); for (let i = 0; i < 14; i++){ const sp = 300 + R()*300, dir = R() > .5 ? 1 : -1, x = ((R()*1400 + dir*lt*sp) % 1400 + 1400) % 1400 - 160, y = 1800 + R()*260; CE.rat(c, x, y, .6 + R()*.3, {t:X.t, ph:i, dir, run:true, col:R() > .5 ? '#7B6F66' : '#6A5A50'}); }
    }});
  });
  slam(c, 'RATS!', 540, 460, pop(gt, hit, .2), {size:240, color:'#FFE14D'});
}, s => [[.3, 'pop', .3], [1.4, 'pop', .4]]);

// ================================================================= 42 — the loop: the officer raising the bag, a breath before frame 0
T('ce_loop', (c, lt, s, X) => S.hookScene(c, lt, s, X, lt - .55), null);
})();
