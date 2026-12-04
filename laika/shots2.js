'use strict';
// =====================================================================
//  LAIKA — shot templates, part 2 ("Days before launch" → "Subscribe!" → loop).
//  Kid-safe: Laika's death is never shown. The capsule light goes out and
//  Mauricio takes his hat off; that's all.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, LK = window.LK;
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
CAST.GUESTS.sciYk = CAST.GUESTS.sciY;

// ================================================================= 20 — "Days before launch," (night: the scientist carries Laika home through the snow)
T('lk_days', (c, lt, s, X) => {
  const gt = s.s + lt, x0 = S.walkX(gt, 28.14, 29.8, 380, 720);
  const cam = camAt([[0, -60, 40, 1.12], [1.66, 160, 20, 1.16]], lt);
  SET.moscow(c, X.t, cam, {night:true, ppl:false, tramX:1500 - lt*300, bin:false});
  layer(c, cam, 1, c => {
    S.g(c, 'sciYh', x0, 1880, 1.2, s, lt, X, [[28.14, 'happy', 'hug|hug', [.5, .3]]], {p:{walk:X.t*7, hold:(cc, A) => P.laika(cc, (A.AL.hx + A.AR.hx)/2 - 10, A.AL.hy + 40, .42, X.t, {expr:'happy', wag:12, tongue:true, noShadow:true})}});
    S.mFh(c, x0 - 280, 1890, 1.25, s, lt, X, [[28.14, 'happy', 'down|down', [.6, 0]], [29.14, 'calm', 'down|wave', [.6, -.1]]], {p:{walk:X.t*7}});
    P.breath(c, x0 + 70, 1880 - 450*1.2, X.t, 1, 1); P.breath(c, x0 - 210, 1890 - 430*1.25, X.t + .4, 1, 1);
  });
}, s => [[0, 'wind', .5], [.1, 'pop', .5]]);

// ================================================================= 21 — "a scientist took her home to play with his kids." (warm flat: tug of war; Mauricio smiles… then looks down)
T('lk_home', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 20, 240, 1.18], [1.3, 0, 250, 1.2], [2.5, -120, 300, 1.32]], lt);
  SET.flat(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const pull = Math.sin(X.t*5)*24;
    // tug of war: kid A pulls a rope from Laika's mouth
    const kx = 470 + pull*.5, lx = 880 + pull*.5;
    S.g(c, 'sciY', 1150, 1860, 1.05, s, lt, X, [[29.8, 'happy', 'down|down', [-.6, .2]], [31.3, 'sad', 'down|chin', [-.6, .4]]], {seed:4});
    S.g(c, 'kidA', kx, 1900, 1.2, s, lt, X, [[29.8, 'laugh', 'down|tug', [.6, 0]]], {p:{lean:-.14}});
    line(c, [[kx + 190, 1650], [lx - 196, 1738]], 16, OL); line(c, [[kx + 190, 1650], [lx - 196, 1738]], 9, '#E8B931');
    P.laika(c, lx, 1910, 1.0, X.t, {expr:'happy', wag:14, crouch:.35, flip:true, look:[-.5, 0]});
    S.g(c, 'kidB', 990, 1990, 1.1, s, lt, X, [[29.8, 'happy', 'clap|clap', [-.5, 0]], [31.0, 'laugh', 'cheer|cheer', [-.5, 0]]], {p:{clap:gt < 31, hop:true}});
    // Mauricio at the side, smiling, then the smile fades
    S.mF(c, 235, 1960, 1.3, s, lt, X, [[29.8, 'laugh', 'clap|clap', [.7, .1]], [31.06, 'happy', 'down|down', [.7, .2]], [31.5, 'sad', 'down|chest', [.4, .7]]]);
    if (gt < 31.4) for (let i = 0; i < 3; i++){ const ph = (X.t*.6 + i/3) % 1; c.save(); c.globalAlpha = 1 - ph; c.fillStyle = '#FF6B8A'; MAU.heart(c, 700 + i*90 - 90, 1500 - ph*300, 26); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); }
  });
}, s => [[0, 'pop', .4], [.4, 'heart', .5], [1.2, 'murmur', .3], [1.75, 'piano', .4]]);

// ================================================================= 22 — "November 3rd, 1957." (the bunker at night: calendar slams, countdown)
T('lk_nov3', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [32.44, 33.3, 33.7, 34.1], () => {
    const cam = camAt([[0, 0, 80, 1.1], [2.2, 20, 120, 1.2]], lt);
    SET.bunker(c, X.t, cam, {sky:'night', lookWin:true, alarm:true});
    layer(c, cam, 1, c => {
      S.mF(c, 760, 2050, 1.7, s, lt, X, [[32.3, 'nervous', 'cross|cross', [-.6, -.5]], [33.3, 'scream', 'cheek|cheek', [-.6, -.5]]], {p:{sweat:1}});
      P.button(c, 300, 1520, .9, gt > 34.3 ? 1 : 0, X.t);
    });
    P.calendar(c, 540, 640, .8, prog(gt, 32.42, 32.62), 'NOV', 3, 1957, {rot:-.06});
    for (const [n, at] of [['3', 33.3], ['2', 33.7], ['1', 34.1]]) if (gt > at && gt < at + .4) slam(c, n, 260, 1180, prog(gt, at, at + .12), {size:260, color:'#FFE14D'});
  });
}, s => [[.12, 'stamp', 1], [1.0, 'tick', .8], [1.4, 'tick', .8], [1.8, 'tick', .8]]);

// ================================================================= 23 — "Laika became the first animal ever" (night launch lights up the whole pad)
T('lk_launch2', (c, lt, s, X) => {
  const gt = s.s + lt, lift = easeIn(clamp(lt/1.3))*700;
  S.frame(c, s, lt, X, [s.s + .02], () => {
    const cam = camAt([[0, 0, 200, 1.0], [1.3, 0, -200 - lift*.4, 1.12]], lt);
    const sh = shakeXY(X.t, 12); c.save(); c.translate(sh[0], sh[1]);
    SET.pad(c, X.t, cam, {sky:'night', lift, flame:1, smoke:clamp(.4 + lt*.8), fold:1});
    layer(c, cam, 1, c => { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 1500 - lift, 900, 'rgba(255,170,80,.35)'); c.restore();
      S.mF(c, 150, 2080, 1.5, s, lt, X, [[34.5, 'starstruck', 'cheer|cheer', [.6, -.6]]], {p:{hop:true}}); });
    c.restore();
  });
}, s => [[0, 'rumble', 1], [.05, 'boom', .7], [.3, 'crowd', .5]]);

// ================================================================= 24 — "to orbit the Earth." (Sputnik 2 sails over the Earth; banner)
T('lk_orbit', (c, lt, s, X) => {
  const gt = s.s + lt, u = lt/1.56;
  const cam = camAt([[0, 0, 40, 1.0], [1.56, 0, 0, 1.06]], lt);
  SET.space(c, X.t, cam, {earth:[540, 1900, 720], spin:16});
  layer(c, cam, 1, c => {
    P.orbit(c, 540, 1900, 900, 1000, prog(gt, 35.8, 36.6), {t:X.t, rot:-.05});
    const a = -2.3 + u*.9, sx = 540 + Math.cos(a)*900, sy = 1900 + Math.sin(a)*1000;
    P.sputnik2(c, sx, sy, 1.2, X.t, {light:1, tongue:true, rot:a + Math.PI/2 - .3});
    sparkles(c, X.t, [[200, 300], [880, 420], [640, 220]], {size:30});
  });
  P.cbanner(c, 'FIRST ANIMAL IN ORBIT', 540, 1520, prog(gt, 35.9, 36.2), {size:90});
}, s => [[0, 'whoosh', .5], [.12, 'twinkle', .7], [.2, 'pop', .6]]);

// ================================================================= 25 — "The Soviets told the world she lived for days," (mission control party + TV)
T('lk_tv', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 60, 1.05], [2.26, 40, 100, 1.14]], lt);
  SET.control(c, X.t, cam, {pplExpr:'happy', hop:true, pplArms:'cheer', papers:true, dot:X.t*.15});
  layer(c, cam, 1, c => {
    P.tv(c, 760, 1230, .95, X.t, cc => { cc.fillStyle = '#B9BEC4'; cc.fillRect(-270, -200, 420, 330); CAST.ball(cc, 'anchor', -60, 300, .62, {t:X.t, expr:'happy', talk:Math.sin(X.t*11) > 0 ? .6 : 0, armL:'down', armR:'fwd', noShadow:true});
      cc.fillStyle = '#FFFFFF'; cc.fillRect(-258, 40, 396, 70); text(cc, 'LAIKA IS FINE!', -60, 76, 46, {font:FONT_T, weight:400, color:'#111'}); });
    S.mF(c, 260, 2000, 1.45, s, lt, X, [[37.36, 'happy', 'hold2|hold2', [.3, .3]], [38.74, 'laugh', 'hold2|hold2', [.3, .3]]], {p:{hold:(cc, A) => P.news(cc, (A.AL.hx + A.AR.hx)/2, A.AL.hy - 140, .5, 1, 'SHE’S FINE!', X.t, {rot:0, headSize:70})}});
    P.tag(c, 'LIVED FOR DAYS', 760, 760, prog(gt, 38.9, 39.1), {t:X.t, size:58});
  });
}, s => [[0, 'crowd', .6], [.1, 'pop', .4], [1.52, 'pop', .6]]);

// ================================================================= 26 — "with no pain." (Mauricio reads the headline… then side-eyes us)
T('lk_nopain', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [40.12], () => {
    const cam = camAt([[0, 0, 120, 1.25], [1.08, 10, 130, 1.3]], lt);
    SET.control(c, X.t, cam, {pplExpr:'happy', pplArms:'cheer'});
    fillAll(c, 'rgba(20,30,50,.3)');
    P.news(c, 540, 760, 1.0, 1, 'NO PAIN!', X.t, {rot:-.03, headSize:110});
    S.mB(c, 540, 1520, 1.85, s, lt, X, [[39.62, 'happy', 'idle', [0, -.7]], [40.12, 'suspicious', 'chin', [.85, 0]]]);
  });
}, s => [[0, 'snap', .5], [.5, 'sting', .5]]);

// ================================================================= 27 — "But in 2002," (the newspaper rips in half, the year slams in)
T('lk_2002', (c, lt, s, X) => {
  const gt = s.s + lt, rip = 40.82;
  S.frame(c, s, lt, X, [41.0], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.22, 0, 10, 1.05]], lt);
    SET.paper(c, X.t, cam, {col:'#E9E2D0'});
    P.calendar(c, 540, 760, 1.15, prog(gt, 40.98, 41.16), 'YEAR', 2002, '', {rot:-.04});
    P.news(c, 540, 760, 1.0, 1, 'NO PAIN!', X.t, {rot:-.03, headSize:110, tear:easeOut(prog(gt, rip, rip + .5))});
    S.mB(c, 540, 1560, 1.85, s, lt, X, [[40.7, 'suspicious', 'fists', [0, -.5]], [rip, 'shock', 'claws', [0, -.6]]]);
  });
}, s => [[.12, 'scrape', 1], [.3, 'stamp', 1]]);

// ================================================================= 28 — "the truth came out." (TOP SECRET folder opens)
T('lk_truth', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [42.12], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.08, 0, 20, 1.06]], lt);
    SET.paper(c, X.t, cam, {col:'#E9E2D0'});
    const op = easeOut(prog(gt, 41.95, 42.3));
    c.save(); c.translate(540, 820); c.rotate(-.03);
    box(c, -380, -300, 760, 600, '#E8C27A', 10, 18); box(c, -340, -260, 680, 520, '#FFFDF5', 6, 6);
    for (let i = 0; i < 6; i++) line(c, [[-290, -170 + i*70], [290 - (i % 2)*120, -170 + i*70]], 14, i === 2 ? '#E03131' : '#CED4DA');
    c.save(); c.translate(-380, -300); c.transform(1, 0, 0, 1 - op*1.9, 0, 0); box(c, 0, 0, 760, 600, '#D9A441', 10, 18); text(c, 'TOP SECRET', 380, 300, 92, {font:FONT_T, weight:400, color:'#C92A2A', alpha:1 - op}); c.restore();
    c.restore();
    stamp(c, 'THE TRUTH', 560, 860, prog(gt, 42.14, 42.32), {color:'#D7261E', size:130, rot:-.15});
    layer(c, cam, 1, c => S.mF(c, 820, 2040, 1.35, s, lt, X, [[41.92, 'suspicious', 'down|fwd', [-.6, -.6]], [42.34, 'wow', 'cheek|cheek', [-.5, -.6]]], {p:{lean:-.08}}));
  });
}, s => [[0, 'whoosh', .5], [.22, 'stamp', 1.1]]);

// ================================================================= 29 — "The cabin overheated." (inside: thermometer climbs, red light; Laika panting)
T('lk_heat', (c, lt, s, X) => {
  const gt = s.s + lt, heat = ease(prog(gt, 43.0, 44.2));
  const cam = camAt([[0, 0, 300, 1.4], [1.4, 30, 340, 1.56]], lt);
  SET.cabin(c, X.t, cam, {heat, red:prog(gt, 43.5, 44.0)});
  layer(c, cam, 1, c => {
    P.laika(c, 460, 1660, 1.15, X.t, {expr:'sad', harness:true, crouch:1, tongue:true, look:[.4, -.3]});
    if (heat > .3) for (let i = 0; i < 3; i++){ const ph = (X.t*1.2 + i/3) % 1; dot(c, 640 + i*20, 1160 + ph*60, 9, '#7CC8FF', 3); }
  });
  P.tag(c, 'TOO HOT', 300, 720, prog(gt, 43.5, 43.7), {t:X.t, size:66, color:'#E8590C'});
}, s => [[0, 'alarm', .35], [.5, 'sizzle', .4]]);

// ================================================================= 30 — [pause] "Laika died" (outside: the little window's light goes out. Nothing else.)
T('lk_lightout', (c, lt, s, X) => {
  const gt = s.s + lt, li = 1 - ease(prog(gt, 44.6, 45.3));
  const cam = camAt([[0, 0, 40, 1.15], [1.1, 0, 60, 1.22]], lt);
  SET.space(c, X.t*.3, cam, {earth:[900, 2050, 820], moon:false, spin:6});
  layer(c, cam, 1, c => P.sputnik2(c, 520, 960, 1.6, X.t*.4, {light:li, sad:true, rot:-.12}));
}, s => [[.5, 'piano', .6]]);

// ================================================================= 31 — "within hours." (mission control, lights low: Mauricio takes his hat off)
T('lk_hat', (c, lt, s, X) => {
  const gt = s.s + lt, k = ease(prog(gt, 45.5, 46.0));
  const cam = camAt([[0, 0, 160, 1.2], [1.0, 0, 180, 1.26]], lt);
  SET.control(c, X.t*.4, cam, {dim:.8, bow:true, pplExpr:'sad', pplArms:'down', dot:.62});
  layer(c, cam, 1, c => {
    const mx = 540, my = 2040, sc = 1.7, armR = [lerp(1.9, .5, k), lerp(-4.0, -2.3, k), 'fist'];
    const hold = (cc, A) => { if (k > .5){ cc.save(); cc.translate(A.AR.hx - 30, A.AR.hy - 10); cc.rotate(-.4); cc.scale(.82, .82); LK.ushanka(cc, X.t, {col:'#3E3A36', fur:'#8C6B4E'}); cc.restore(); } };
    const p = Object.assign({armR, hold, headY:k*14, tilt:k*.12}, k < .5 ? S.HAT : {});
    S.mF(c, mx, my, sc, s, lt, X, [[45.5, 'sad', 'down|down', [0, .6]], [45.9, 'sad', 'down|down', [0, .9]]], {p});
    if (k > .4 && k < .6){ /* the hat leaving the head */ }
  });
}, s => [[0, 'piano', .5]]);

// ================================================================= 32 — "Her ship kept circling the Earth for five months," (loops + day counter)
T('lk_circle', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.05], [2.38, 0, 0, .98]], lt);
  SET.space(c, X.t, cam, {earth:[540, 960, 300], spin:40});
  layer(c, cam, 1, c => {
    for (let i = 0; i < 4; i++) P.orbit(c, 540, 960, 420 + i*30, 160 + i*16, 1, {t:X.t + i, rot:-.3 + i*.2, col:'rgba(255,255,255,.25)'});
    const a = X.t*4.2, ox = 540 + Math.cos(a)*440, oy = 960 + Math.sin(a)*170*Math.cos(-.3);
    const front = Math.sin(a) > 0;
    P.sputnik2(c, ox, oy, .32 + (front ? .06 : -.04), X.t, {light:0, dog:false, rot:a});
    if (!front) P.earth(c, 540, 960, 300*Math.pow(cam.z, -.5), X.t, {spin:40});
    const days = Math.min(162, Math.round(prog(gt, 46.6, 48.5)*162) + 1);
    text(c, 'DAY ' + days, 540, 1480, 120, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:16});
  });
  P.cbanner(c, '5 MONTHS', 540, 460, prog(gt, 48.16, 48.4), {size:130});
}, s => [[0, 'drone', .4], [1.66, 'pop', .7]]);

// ================================================================= 33 — "with her inside." (Moscow night: Mauricio, hat in hand, watches a moving star)
T('lk_inside', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -260, 1.12], [1.36, 0, -200, 1.16]], lt);
  SET.moscow(c, X.t, cam, {night:true, ppl:false, tramX:-900, bin:false});
  layer(c, cam, .1, c => { const x = lerp(200, 700, lt/1.36), y = 380 + Math.sin(lt)*20; glow(c, x, y, 50, 'rgba(255,240,200,.9)'); dot(c, x, y, 9, '#FFFFFF', 0); line(c, [[x - 80, y + 20], [x - 10, y + 4]], 4, 'rgba(255,255,255,.4)'); });
  layer(c, cam, 1, c => {
    S.mF(c, 540, 1900, 1.4, s, lt, X, [[48.88, 'sad', 'down|chest', [-.3, -.9]]], {p:{hold:(cc, A) => { cc.save(); cc.translate(A.AR.hx - 30, A.AR.hy - 10); cc.rotate(-.4); cc.scale(.8, .8); LK.ushanka(cc, X.t, {col:'#3E3A36', fur:'#8C6B4E'}); cc.restore(); }}});
    P.breath(c, 600, 1900 - 450*1.4, X.t, 1, 1);
  });
}, s => [[0, 'wind', .5]]);

// ================================================================= 34 — "And the saddest twist?" (Mauricio leans in)
T('lk_twist', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [50.54], () => {
    const cam = camAt([[0, 0, 80, 1.15], [1.22, 0, 60, 1.25]], lt);
    SET.press(c, X.t, cam, {banner:false});
    S.mB(c, 540, 1180, 2.5, s, lt, X, [[50.24, 'serious' in MAU.EXPR ? 'serious' : 'determined', 'pointCam', [0, 0]], [50.54, 'sad', 'idle', [0, .2]]]);
    slam(c, 'THE SADDEST TWIST?', 540, 420, prog(gt, 50.52, 50.76), {size:104, color:'#FFE14D'});
  });
}, s => [[.3, 'sting', .8]]);

// ================================================================= 35 — "One of her scientists later admitted" (1998 press conference)
T('lk_press', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 120, 1.1], [1.54, 30, 140, 1.16]], lt);
  SET.press(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.g(c, 'gazenko', 540, 1500, 1.15, s, lt, X, [[51.46, 'sad', 'down|down', [0, .3]], [52.3, 'sad', 'down|chest', [0, .4]]], {talk:X.talk(lt)*0});
    P.podium(c, 540, 1200, .95, X.t);
    SET.reporters(c, X.t, gt, 1820, [51.6, 52.1, 52.6]);
    S.mF(c, 940, 2080, 1.3, s, lt, X, [[51.46, 'wow', 'hold2|write', [-.6, -.3]]], {p:{hold:(cc, A) => P.clipboard(cc, A.AL.hx + 20, A.AL.hy - 50, .8, -.2)}});
  });
  P.tag(c, 'OLEG GAZENKO', 540, 640, prog(gt, 51.9, 52.1), {t:X.t, size:62});
}, s => [[.1, 'snap', .7], [.6, 'snap', .7], [1.1, 'snap', .7], [0, 'murmur', .5]]);

// ================================================================= 36 — "we did not learn enough to justify her death." (the quote card, word by word)
T('lk_quote', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.0], [2.3, 0, 20, 1.05]], lt);
  SET.press(c, X.t, cam, {});
  fillAll(c, 'rgba(10,20,40,.4)');
  const words = [['WE', 53.04], ['DID', 53.34], ['NOT', 53.5], ['LEARN', 53.72], ['ENOUGH', 53.98], ['TO', 54.22], ['JUSTIFY', 54.42], ['HER', 54.8], ['DEATH.', 55.08]];
  P.card(c, 540, 720, 880, 780, prog(gt, 52.96, 53.2), '“ HE ADMITTED ”', (cc) => {
    const lines = [[0, 3], [3, 5], [5, 7], [7, 9]];
    lines.forEach(([a, b], li) => { const ws = words.slice(a, b), str = ws.map(w => w[0]).join(' '); cc.font = `400 92px ${FONT_T}`; let x = -cc.measureText(str).width/2;
      ws.forEach(([w, at]) => { const ww = cc.measureText(w + ' ').width, k = prog(gt, at, at + .12); if (k > 0) text(cc, w, x + cc.measureText(w).width/2, -170 + li*120, 92, {font:FONT_T, weight:400, color:w === 'DEATH.' || w === 'JUSTIFY' ? '#D7261E' : OL, scale:lerp(.6, 1, easeBack(k))}); x += ww; }); });
    text(cc, '— OLEG GAZENKO, 1998', 0, 320, 44, {font:FONT_T, weight:400, color:'#868E96'});
  });
  layer(c, cam, 1, c => S.mF(c, 540, 2060, 1.3, s, lt, X, [[53.0, 'sad', 'down|down', [0, .4]], [54.4, 'sad', 'down|chest', [0, .7]]], {p:{headY:Math.max(0, Math.sin(X.t*2.4))*10}, mute:true}));
}, s => [[0, 'whoosh', .4], [2.1, 'piano', .4]]);

// ================================================================= 37 — "Less than four years later," (calendar flips to 1961, sunny pad, crowds)
T('lk_1961', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 160, 1.05], [1.86, 0, 120, 1.12]], lt);
  SET.pad(c, X.t, cam, {sky:'day', crowd:true, gagarin:true, fold:0});
  layer(c, cam, 1, c => S.mF(c, 860, 1960, 1.3, s, lt, X, [[55.3, 'happy', 'down|point', [-.4, -.5]], [56.08, 'starstruck', 'cheer|cheer', [-.3, -.5]]], {p:{hop:gt > 56.08}}));
  const yr = gt < 55.9 ? 1957 + Math.floor(prog(gt, 55.36, 55.9)*4) : 1961;
  P.calendar(c, 300, 640, .7, prog(gt, 55.32, 55.52), 'APR', 12, yr, {rot:-.06});
  P.tag(c, '+4 YEARS', 740, 520, prog(gt, 56.1, 56.3), {t:X.t, size:66, color:'#2FB344'});
}, s => [[0, 'whoosh', .5], [.1, 'tick', .5], [.3, 'tick', .5], [.5, 'tick', .5], [.8, 'pop', .7], [.8, 'crowd', .5]]);

// ================================================================= 38 — "Yuri Gagarin" (he waves from the gantry)
T('lk_gagarin', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 240, -330, 1.75], [.6, 250, -340, 1.82]], lt);
  SET.pad(c, X.t, cam, {sky:'day', gagarin:true, fold:0});
  layer(c, cam, 1, c => { S.g(c, 'gagarin', 770, 748, .62, s, lt, X, [[57.16, 'happy', 'down|wave', [-.3, 0]]], {}); });
  P.cbanner(c, 'YURI GAGARIN', 540, 1520, prog(gt, 57.2, 57.45), {size:110});
}, s => [[0, 'crowd', .6], [.05, 'pop', .7]]);

// ================================================================= 39 — "flew to space" (daytime launch, crowd cheers)
T('lk_fly', (c, lt, s, X) => {
  const gt = s.s + lt, lift = easeIn(clamp(lt/.64))*600;
  S.frame(c, s, lt, X, [s.s + .02], () => {
    const cam = camAt([[0, 0, 100, 1.0], [.64, 0, -160, 1.06]], lt);
    const sh = shakeXY(X.t, 10); c.save(); c.translate(sh[0], sh[1]);
    SET.pad(c, X.t, cam, {sky:'day', lift, flame:1, smoke:clamp(.4 + lt), gagarin:true, crowd:true, fold:1});
    c.restore();
  });
}, s => [[0, 'rumble', .9], [.1, 'crowd', .6]]);

// ================================================================= 40 — "and came home." (parachute landing, Gagarin waves, Mauricio cries happy tears)
T('lk_came', (c, lt, s, X) => {
  const gt = s.s + lt, land = ease(prog(gt, 58.4, 58.95));
  const cam = camAt([[0, 0, 0, 1.0], [1.4, 20, 40, 1.08]], lt);
  SET.field(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    P.vostok(c, 760, lerp(560, 1560, land), .85, X.t, {chute:true});
    if (gt > 58.88) S.g(c, 'gagarinH', 500, 1700, 1.05, s, lt, X, [[58.88, 'laugh', 'down|wave', [.3, 0]]], {p:{hop:true, hold:(cc, A) => { cc.save(); cc.translate(A.AL.hx, A.AL.hy + 30); cc.scale(.55, .55); LK.spaceHelmet(cc, X.t); cc.restore(); }}});
    S.mF(c, 170, 1990, 1.3, s, lt, X, [[58.4, 'wow', 'down|down', [.6, -.6]], [58.9, 'laugh', 'clap|clap', [.6, -.2]]], {p:{}});
    P.cbanner(c, 'CAME HOME!', 560, 470, prog(gt, 58.9, 59.15), {size:120});
  });
}, s => [[0, 'whoosh', .4], [.55, 'thud', .7], [.56, 'crowd', .8], [.6, 'sparkle', .6]]);

// ================================================================= 41 — "So, next time you look up at the stars," (rooftop at night; the camera tilts up)
T('lk_stars', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 220, 1.08], [1.0, 0, 120, 1.06], [1.9, 0, -260, 1.12]], lt);
  SET.roof(c, X.t, cam, {});
  layer(c, cam, 1, c => S.mF(c, 420, 1580, 1.3, s, lt, X, [[59.8, 'calm', 'down|down', [.2, -.4]], [60.62, 'wow', 'down|pointHi', [.5, -.9]], [61.06, 'happy', 'down|pointHi', [.5, -.9]]]));
  if (gt > 61.06) sparkles(c, X.t, [[220, 300], [700, 200], [900, 520], [420, 620]], {size:30});
}, s => [[0, 'wind', .4], [1.26, 'twinkle', .8]]);

// ================================================================= 42 — "say hi to Laika." (the stars join into Laika with her helmet; Mauricio waves)
T('lk_sayhi', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(gt, 61.75, 62.25);
  const cam = camAt([[0, 0, -320, 1.12], [1.04, 0, -300, 1.15]], lt);
  SET.roof(c, X.t, cam, {});
  layer(c, cam, .06, c => {
    // constellation: dots + lines (head with ears + helmet ring)
    const pts = [[420, 520], [470, 400], [520, 500], [610, 500], [660, 400], [700, 520], [690, 640], [560, 720], [430, 640]];
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 560, 560, 360*k, 'rgba(120,180,255,.35)'); c.restore();
    c.save(); c.strokeStyle = `rgba(200,230,255,${.85*k})`; c.lineWidth = 6; c.beginPath(); pts.forEach((p, i) => { const pp = i/pts.length < k ? p : null; if (!pp) return; i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); if (k >= 1) c.closePath(); c.stroke();
    c.setLineDash([10, 12]); c.beginPath(); c.arc(560, 570, 230, 0, TAU*k); c.stroke(); c.restore();
    pts.forEach((p, i) => { if (i/pts.length < k){ const tw = .7 + .3*Math.sin(X.t*6 + i); c.fillStyle = '#FFFFFF'; MAU.star(c, p[0], p[1], 16*tw, 6, 4); c.fill(); } });
    if (k >= 1){ c.save(); c.globalAlpha = clamp((gt - 62.25)*4)*.9; FX.icon(c, 'dog', 560, 570, 1.3, X.t, {helmet:false, tongue:true}); c.restore();
      const wk = Math.sin(X.t*3) > .7; if (wk){ c.fillStyle = '#FFFFFF'; MAU.star(c, 700, 380, 30, 10, 4); c.fill(); } }
  });
  layer(c, cam, 1, c => S.mF(c, 420, 1580, 1.3, s, lt, X, [[61.7, 'happy', 'down|wave', [.5, -.9]], [62.16, 'love', 'down|wave', [.5, -.9]]]));
}, s => [[.05, 'twinkle', .8], [.5, 'heart', .5]]);

// ================================================================= 43 — "Now you know!" (Mauricio on the roof, wink)
T('lk_know', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.15], [.88, 0, 20, 1.2]], lt);
  SET.roof(c, X.t, cam, {});
  S.mB(c, 540, 1100, 2.4, s, lt, X, [[62.74, 'wink', 'pointCam', [0, 0]], [63.14, 'happy', 'thumbs', [0, 0]]], {p:{over:S.HAT.over, hair:'none'}});
  slam(c, 'NOW YOU KNOW!', 540, 400, prog(gt, 62.84, 63.04), {size:110, color:'#FFE14D'});
}, s => [[.1, 'pop', .7]]);

// ================================================================= 44 — "Subscribe!" (the button; Mauricio presses it)
T('lk_sub', (c, lt, s, X) => {
  const gt = s.s + lt, press = kick(gt, [63.96], .3);
  const cam = camAt([[0, 0, 0, 1.15], [.68, 0, 10, 1.18]], lt);
  SET.roof(c, X.t, cam, {});
  S.mB(c, 380, 1300, 2.0, s, lt, X, [[63.62, 'happy', 'point', [.8, .2]], [63.96, 'laugh', 'point', [.8, .2]]], {p:{over:S.HAT.over, hair:'none'}});
  P.subscribe(c, 600, 820, prog(gt, 63.66, 63.86), X.t, {press, done:gt > 63.98});
  if (gt > 63.96) sparkles(c, X.t, [[300, 700], [900, 700], [600, 600]], {size:34});
}, s => [[.04, 'pop', .8], [.34, 'ding', .9]]);

// ================================================================= 45 — the loop: back to the bunker a breath before frame 1
T('lk_loop', (c, lt, s, X) => S.hook(c, lt, s, X, lt - .5, {endWink:true, mute:true}), null);
})();
