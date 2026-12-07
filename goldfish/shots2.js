'use strict';
// =====================================================================
//  GOLDFISH — shot templates, part 2 ("thousands of eggs" → "keep the bowl" → loop).
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles, menacing} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA, GF = window.GF;
Object.assign(ARM, {give:[1.7, -.55, 'open'], selfhug:[.55, -2.3, 'open'], palm:[1.75, -1.6, 'open']});
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };

// ================================================================= 19 — "One female can lay thousands of eggs," (eggs pile up on the weeds, the count rolls)
T('gf_eggs', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [26.7], () => {
    const cam = camAt([[0, 60, 80, 1.15], [2.25, 100, 60, 1.25]], lt);
    SET.under(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      const ek = easeOut(prog(gt, 26.3, 27.7));
      P.plant(c, 820, 1800, 1.35, X.t, {n:3});
      P.eggs(c, 800, 1180, 1.25, ek, X.t, 3); P.eggs(c, 720, 1500, .9, ek, X.t + 1, 8);
      P.fish(c, 380, 760, .95, X.t, {expr:gt > 26.7 ? 'smug' : 'happy', lashes:true, blush:true, wag:7, look:[.6, .6]});
      S.mBm(c, 250, 1640, 1.55, s, lt, X, [[25.7, 'wow', 'idle', [.6, -.5]], [26.7, 'shock', 'cheeks', [.7, -.4]]]);
    });
    const n = Math.round(lerp(0, 1000, easeIn(prog(gt, 26.0, 26.7))));
    P.cbanner(c, gt < 26.7 ? 'EGGS: ' + n.toLocaleString('en-US') : 'THOUSANDS!', 540, 330, prog(gt, 25.75, 26.0), {size:110});
  });
}, s => [[.1, 'pop', .4], [1.05, 'boom', .35], [1.1, 'sparkle', .4]]);

// ================================================================= 20 — "again and again." (the eggs hatch and the fry multiply)
T('gf_again', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [27.96, 28.34, 28.58], () => {
    const cam = camAt([[0, 100, 60, 1.25], [1.05, 60, 40, 1.05]], lt);
    SET.under(c, X.t, cam, {murk:.15});
    layer(c, cam, 1, c => {
      const n = Math.floor(6*Math.pow(2, prog(gt, 27.96, 28.8)*4)), R = rng(5);
      for (let i = 0; i < n; i++){ const x = -200 + R()*1500, y = 200 + R()*1500, ph = R()*10, k = pop(gt, 27.96 + i*.008, .2);
        P.minifish(c, x + Math.sin(X.t*1.5 + ph)*40, y + Math.sin(X.t*2 + ph)*20, .55*k, X.t, {flip:Math.cos(X.t*1.5 + ph) < 0, ph}); }
      S.mBm(c, 800, 1660, 1.55, s, lt, X, [[27.9, 'shock', 'cheeks', [-.5, -.6]], [28.4, 'scream', 'cheeks', [-.4, -.7]]]);
    });
    [['x2', 27.96, 260, 420], ['x4', 28.34, 800, 520], ['x8!', 28.58, 380, 900]].forEach(([w, at, x, y]) => P.tag(c, w, x, y, pop(gt, at, .2), {t:X.t, size:100, color:'#E03131'}));
  });
}, s => [[.06, 'pop', .5], [.44, 'pop', .5], [.68, 'pop', .55]]);

// ================================================================= 21 — "They eat everything." (the swarm charges, grinning)
T('gf_eat', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [29.48], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.75, 0, 0, 1.12]], lt);
    SET.under(c, X.t, cam, {murk:.35, dark:.3, minnows:false});
    c.fillStyle = 'rgba(60,0,40,.22)'; c.fillRect(0, 0, W, H);
    menacing(c, X.t, {spots:[[150, 420], [930, 380], [120, 1180], [960, 1060]]});
    layer(c, cam, 1, c => {
      const R = rng(9); const list = [];
      for (let i = 0; i < 12; i++){ const a = R()*TAU, d = 300 + R()*420, ph = clamp((lt*.9 + R()*.4)), sc = lerp(.25, .75, ph); list.push([540 + Math.cos(a)*d*(1 + ph*.6), 900 + Math.sin(a)*d*.8*(1 + ph*.6), sc, a]); }
      list.sort((a, b) => a[2] - b[2]).forEach(([x, y, sc, a], i) => P.fish(c, x, y, sc, X.t + i, {expr:'evil', flip:x > 540, wag:12, chomp:Math.abs(Math.sin(X.t*10 + i))}));
      const bk = easeOut(prog(lt, 0, .5)); P.fish(c, 540, 900, lerp(.9, 1.5, bk), X.t, {expr:'chomp', wag:12});
      S.mBm(c, 210, 1700, 1.45, s, lt, X, [[28.9, 'scream', 'stop', [.5, -.5]]], {p:{shake:.6}});
    });
  });
}, s => [[0, 'whoosh', .4], [.53, 'sting', .45]]);

// ================================================================= 22 — "Plants, bugs, other fish's eggs." (three quick gulps)
T('gf_menu', (c, lt, s, X) => {
  const gt = s.s + lt, a = 30.76, b = 31.44, d = 32.02;
  S.frame(c, s, lt, X, [a + .2, b + .15, d + .4], () => {
    const kb = b - s.s, kd = d - s.s;
    const cam = camAt([[0, -840, 60, 1.25], [kb - .16, -840, 60, 1.3], [kb, 0, 60, 1.25], [kd - .16, 0, 60, 1.3], [kd, 840, 120, 1.25], [2.3, 860, 130, 1.32]], lt);
    SET.under(c, X.t, cam, {murk:.25, minnows:false});
    layer(c, cam, 1, c => {
      // 1. the plant gets mowed down
      const eat1 = easeOut(prog(gt, a + .05, a + .5)); P.plant(c, -230, 1800, 1.3, X.t, {eaten:eat1});
      P.fish(c, -520 + eat1*70, 1180 - eat1*60, .85, X.t, {expr:'chomp', wag:10, rot:-.15});
      P.tag(c, 'PLANTS', -300, 520, pop(gt, a, .2), {t:X.t, size:80});
      // 2. the bug swims by... gulp
      const gulp = gt > b + .18; if (!gulp){ P.bug(c, 760 - (gt - b)*120, 820, .9, X.t, {rot:Math.PI}); }
      P.fish(c, gulp ? 560 : lerp(400, 510, prog(gt, b - .2, b + .18)), 840, .85, X.t, {expr:gulp ? 'smug' : 'chomp', wag:10, chomp:gulp ? null : clamp((gt - b + .2)*3)});
      P.tag(c, 'BUGS', 540, 460, pop(gt, b, .2), {t:X.t, size:80});
      // 3. a bluegill guards its nest... the goldfish swallows the eggs
      const ek = 1 - easeIn(prog(gt, d + .3, d + .8)); P.eggs(c, 1330, 1700, 1.1, ek, X.t, 11);
      P.sunfish(c, 1620, 1240, 1.05, X.t, {flip:true, sad:gt > d + .5});
      P.fish(c, lerp(940, 1240, easeOut(prog(gt, d + .1, d + .45))), lerp(1300, 1560, easeOut(prog(gt, d + .1, d + .45))), .85, X.t, {expr:'chomp', wag:12, rot:.35});
      P.tag(c, 'FISH EGGS', 1380, 600, pop(gt, d, .2), {t:X.t, size:80});
    });
  });
}, s => [[.06, 'pop', .5], [.92, 'pop', .5], [1.32, 'pop', .5], [1.9, 'piano', .3]]);

// ================================================================= 23 — "And they dig up the mud" (noses in the mud; brown clouds bloom)
T('gf_mud', (c, lt, s, X) => {
  const gt = s.s + lt, md = easeOut(prog(gt, 33.2, 34.4));
  const cam = camAt([[0, 0, 340, 1.25], [1.45, 0, 240, 1.12]], lt);
  SET.under(c, X.t, cam, {murk:.3 + md*.4, mud:md, minnows:false});
  layer(c, cam, 1, c => {
    for (const [x, ph, sc] of [[260, 0, .7], [620, 1.7, .9], [940, 3.1, .65]]){ const dig = Math.sin(X.t*8 + ph)*16;
      P.fish(c, x, 1660 + dig, sc, X.t + ph, {expr:'chomp', rot:1.05, wag:14});
      const R = rng(Math.floor(X.t*6) + ph*10); for (let i = 0; i < 5; i++) dot(c, x + 120 + (R() - .5)*160, 1820 - R()*120, 10 + R()*14, '#7A5C34', 4); }
  });
  P.cbanner(c, 'DIG, DIG, DIG!', 540, 330, prog(gt, 33.3, 33.55), {size:104});
}, s => [[.3, 'rumble', .3], [.32, 'pop', .3]]);

// ================================================================= 24 — "until the lake turns into green soup." (Mauricio tastes it... yuck)
T('gf_soup', (c, lt, s, X) => {
  const gt = s.s + lt, gk = easeOut(prog(gt, 34.5, 35.1)), taste = 35.3;
  S.frame(c, s, lt, X, [35.44], () => {
    const cam = camAt([[0, 40, 300, 1.4], [1.65, 40, 290, 1.5]], lt);
    S.boatScene(c, lt, s, X, cam, {green:gk, who:c => {
      const lad = gt < taste ? clamp((gt - 34.6)*2) : 1;
      S.mFh(c, BX0 - 20, BY0 - 40, 1.2, s, lt, X, [[34.4, 'wow', 'down|ladle', [.5, .5]], [taste, 'disgust', 'down|spoon', [0, .2]], [35.6, 'disgust', 'mouth|spoon', [-.2, .2]]],
        {p:{hold:(cc, {AR}) => { P.ladle(cc, AR.hx, AR.hy - 10, .5, gt < taste ? 2.6 : 3.3, true); }}});
    }, after:c => { const R = rng(4); for (let i = 0; i < 8; i++){ const ph = (X.t*.7 + R()) % 1; c.globalAlpha = gk*(1 - ph); c.strokeStyle = '#D8F5A2'; c.lineWidth = 6; c.beginPath(); c.arc(200 + R()*700, 1700 - ph*40, 12 + ph*20, 0, TAU); c.stroke(); } c.globalAlpha = 1; }});
    P.cbanner(c, 'GREEN SOUP!', 540, 330, prog(gt, 35.08, 35.32), {size:116, bg:'#EBFBEE', color:'#2B8A3E'});
    if (gt > 35.5) P.steam(c, 700, 1000, 1, X.t, 3, .6, '#C0EB75');
  });
}, s => [[.15, 'whoosh', .3], [.99, 'pop', .4]]);
const BX0 = 470, BY0 = 1590;
P.steam = P.steam || function(c, x, y, s, t, n = 3, a = 1, col = '#FFFFFF'){
  c.save(); c.globalAlpha = a; c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const ph = (t*1.4 + i/n) % 1, xx = x + (i - (n - 1)/2)*40*s;
    c.globalAlpha = a*(1 - ph)*.9; c.strokeStyle = col; c.lineWidth = 12*s;
    c.beginPath(); c.moveTo(xx, y - ph*160*s); c.bezierCurveTo(xx + 30*s, y - ph*160*s - 40*s, xx - 30*s, y - ph*160*s - 80*s, xx, y - ph*160*s - 120*s); c.stroke(); }
  c.restore();
};

// ================================================================= 25 — "In Minnesota," (tilt down from the water tower to the park pond)
T('gf_minn', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 280, -200, 1.3], [.95, 120, 260, 1.12]], lt);
  SET.park(c, X.t, cam, {});
  P.cbanner(c, 'MINNESOTA, USA', 540, 330, prog(gt, 36.25, 36.5), {size:110});
}, s => [[0, 'whoosh', .4], [.15, 'pop', .45]]);

// ================================================================= 26 — "a city found goldfish this big" (workers haul a net of giants; Mauricio: THIS big)
T('gf_found', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [38.3], () => {
    const cam = camAt([[0, 20, 380, 1.14], [1.8, 40, 360, 1.2]], lt);
    const haul = easeOut(prog(gt, 37.1, 37.8));
    SET.park(c, X.t, cam, {front:c => {
      // the net, rising out of the pond
      const nx = 470, ny = lerp(1760, 1500, haul);
      for (const [x, y, sc, ph] of [[390, ny - 30, .34, 0], [550, ny - 50, .38, 1.4], [470, ny + 40, .32, 2.6]]) P.fish(c, x, y + Math.sin(X.t*9 + ph)*12, sc, X.t + ph, {expr:'wow', rot:Math.sin(X.t*7 + ph)*.35, wag:16});
      c.save(); c.beginPath(); c.ellipse(nx, ny, 230, 140, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(30,30,30,.7)'; c.lineWidth = 4; for (let i = -10; i <= 10; i++){ line(c, [[nx + i*30 - 200, ny - 200], [nx + i*30 + 200, ny + 200]], 4, 'rgba(30,30,30,.7)'); line(c, [[nx + i*30 + 200, ny - 200], [nx + i*30 - 200, ny + 200]], 4, 'rgba(30,30,30,.7)'); } c.restore();
      c.beginPath(); c.ellipse(nx, ny - 120, 230, 30, 0, 0, TAU); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ADB5BD'; c.stroke();
      line(c, [[250, ny - 120], [230, 1260]], 6, '#8C6239'); line(c, [[690, ny - 120], [700, 1260]], 6, '#8C6239');
      S.g(c, 'workerA', 150, 1500, 1.05, s, lt, X, [[37, 'determined', 'tug|tug', [.6, .3]], [37.8, 'blown', 'tug|tug', [.6, .4]]], {p:{lean:-.12, sweat:true}});
      S.g(c, 'workerB', 780, 1500, 1.05, s, lt, X, [[37, 'determined', 'tug|tug', [-.6, .3]], [37.8, 'wow', 'tug|tug', [-.6, .4]]], {p:{lean:.12, flip:true}});
      S.mF(c, 960, 1660, 1.12, s, lt, X, [[37.0, 'wow', 'down|down', [-.6, 0]], [38.16, 'shock', 'out|out', [0, 0]], [38.6, 'wow', 'out|out', [0, 0]]]);
    }});
    P.tag(c, 'THIS BIG!', 760, 560, pop(gt, 38.2, .22), {t:X.t, size:84});
  });
}, s => [[.1, 'splash', .7], [1.11, 'pop', .5]]);

// ================================================================= 27 — "and begged people," (the city official pleads; the post goes viral)
T('gf_beg', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 360, 1.25], [1.25, 0, 340, 1.32]], lt);
  SET.park(c, X.t, cam, {front:c => {
    S.g(c, 'official', 330, 1620, 1.3, s, lt, X, [[38.8, 'ohno', 'beg|beg', [.3, -.2]], [39.4, 'sad', 'beg|beg', [.4, -.3]]]);
    box(c, 170, 1320, 320, 320, '#495057', 9, 14); box(c, 150, 1300, 360, 40, '#343A40', 7, 8); dot(c, 330, 1470, 70, '#F8F9FA', 7); P.fish(c, 330, 1470, .22, X.t, {expr:'happy'});
    line(c, [[330, 1300], [360, 1180]], 8); dot(c, 362, 1172, 16, '#212529', 5);
    S.mF(c, 900, 1700, 1.2, s, lt, X, [[38.8, 'sad', 'down|down', [-.6, -.3]], [39.5, 'wow', 'down|thumb', [-.2, -.6]]], {p:{flip:true}});
  }});
  P.phone(c, 760, 760, .95, X.t, prog(gt, 39.05, 39.4), {likes:prog(gt, 39.3, 40.1)});
}, s => [[.2, 'whoosh', .4], [.7, 'heart', .45]]);

// ================================================================= 28 — "stop releasing your goldfish!" (the sign slams in; Mauricio points at YOU)
T('gf_stop', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [40.18], () => {
    const cam = camAt([[0, 0, 300, 1.2], [1.85, 0, 280, 1.3]], lt);
    SET.park(c, X.t, cam, {front:c => {
      P.sign(c, 400, 1140, .95, X.t, prog(gt, 40.12, 40.4));
      S.mF(c, 860, 1820, 1.4, s, lt, X, [[40.1, 'angry', 'down|palm', [-.2, 0]], [40.6, 'determined', 'hips|point', [0, 0]], [41.2, 'determined', 'hips|wag', [0, 0]]], {p:{flip:true}});
    }});
    slam(c, 'STOP!', 540, 300, prog(gt, 40.16, 40.36), {size:200, color:'#FF4D4D'});
  });
}, s => [[.08, 'stamp', 1], [.1, 'boom', .3]]);

// ================================================================= 29 — "And the weirdest twist?" (Mauricio leans in, eyebrow up)
T('gf_twist', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [42.64], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.2, 0, 0, 1.1]], lt);
    SET.paper(c, X.t, cam, {bg:'#2B1B4A', ray:'rgba(150,100,255,.18)'});
    glow(c, 540, 1050, 700, 'rgba(255,220,150,.25)');
    layer(c, cam, 1, c => { S.mB(c, 540, 1180, 2.5, s, lt, X, [[41.95, 'smug', 'scheme', [.2, 0]], [42.64, 'suspicious', 'pointUp', [.3, -.2]]], {lean:-.05}); });
    const qk = pop(gt, 42.64, .25); if (qk > 0) text(c, '?', 860, 520 + Math.sin(X.t*4)*10, 300, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:30, rot:.2, scale:qk});
  });
}, s => [[.05, 'whoosh', .35], [.69, 'sting', .45]]);

// ================================================================= 30 — "When the lake freezes" (ice creeps over the lake; Mauricio shivers on the dock)
T('gf_freeze', (c, lt, s, X) => {
  const gt = s.s + lt, ik = easeOut(prog(gt, 43.2, 43.9));
  const cam = camAt([[0, 40, 160, 1.2], [1.1, 40, 170, 1.32]], lt);
  SET.lake(c, X.t, cam, {seasonK:2, ice:ik, dockX:620, ducks:false, sail:false, frog:false});
  layer(c, cam, 1, c => {
    S.mF(c, 420, 1556, 1.3, s, lt, X, [[43.1, 'nervous', 'selfhug|selfhug', [.4, .2]], [43.8, 'nervous', 'selfhug|selfhug', [.6, .4]]], {p:{over:GF.beanie, hair:'none', shake:.5}});
    for (let i = 0; i < 3; i++){ const ph = (X.t*1.2 + i/3) % 1; c.globalAlpha = (1 - ph)*.8; dot(c, 470 + ph*90, 860 - ph*60, 14 + ph*26, '#FFFFFF', 4); } c.globalAlpha = 1;
  });
  stamp(c, 'FROZEN', 700, 1300, prog(gt, 43.62, 43.8), {color:'#1C7ED6', size:130, rot:-.1});
}, s => [[.1, 'twinkle', .45], [.47, 'stamp', .7]]);

// ================================================================= 31 — "and the oxygen runs out," (under the ice: the O2 meter drains to zero)
T('gf_o2', (c, lt, s, X) => {
  const gt = s.s + lt, v = 1 - ease(prog(gt, 44.3, 45.0));
  const cam = camAt([[0, 0, 100, 1.1], [1.15, 0, 120, 1.18]], lt);
  SET.under(c, X.t, cam, {ice:1, dark:.2, minnows:false});
  layer(c, cam, 1, c => { P.fish(c, 470, 960 + Math.sin(X.t*1.5)*10, 1.0, X.t, {expr:v < .3 ? 'calm' : 'wow', wag:v < .3 ? 3 : 7}); if (v > .2) P.bubbles(c, 650, 900, 600, X.t, Math.ceil(5*v), 1, 4); });
  P.o2(c, 870, 1180, .8, v, X.t, pop(gt, 44.28, .25));
}, s => [[.05, 'pop', .45], [.75, 'ding', .35]]);

// ================================================================= 32 — "goldfish survive by making their own alcohol." (tipsy fish, hic!; Mauricio's face on the ice)
T('gf_alcohol', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [47.16], () => {
    const cam = camAt([[0, 0, 120, 1.12], [2.55, 0, 100, 1.2]], lt);
    SET.under(c, X.t, cam, {ice:1, dark:.15, minnows:false});
    layer(c, cam, 1, c => {
      const sway = Math.sin(X.t*2.2)*.18;
      P.fish(c, 520 + Math.sin(X.t*1.3)*40, 1080 + Math.sin(X.t*1.7)*24, 1.15, X.t, {expr:gt > 45.8 ? 'tipsy' : 'calm', rot:sway, wag:5});
      for (const at of [45.95, 46.75, 47.45]) P.hic(c, 760, 900, (gt - at)/.9, X.t, 1);
      if (gt > 46.2) P.stars(c, 640, 860, 90, X.t, 3);
    });
    // Mauricio above the ice, face pressed to it, seen from below
    const mk = easeOut(prog(gt, 45.4, 45.8));
    c.save(); c.beginPath(); c.rect(0, 0, W, 330); c.clip();
    S.mB(c, 540, lerp(-200, 170, mk), 2.0, s, lt, X, [[45.4, 'shock', 'stop', [0, .8]], [46.8, 'laugh', 'stop', [0, .8]]], {p:{over:GF.beanie, hair:'none', squash:.92}});
    c.fillStyle = 'rgba(200,232,250,.42)'; c.fillRect(0, 0, W, 330); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; line(c, [[60, 120], [220, 160], [330, 110]], 6, 'rgba(255,255,255,.8)'); line(c, [[760, 240], [900, 200], [1040, 260]], 6, 'rgba(255,255,255,.8)');
    c.restore(); line(c, [[0, 330], [W, 330]], 10);
    P.tag(c, 'ALCOHOL!', 300, 1520, pop(gt, 47.16, .22), {t:X.t, size:100, color:'#E03131'});
  });
}, s => [[.55, 'pop', .35], [1.35, 'pop', .35], [1.76, 'ding', .45], [2.05, 'pop', .35]]);

// ================================================================= 33 — "Can't keep yours?" (the girl and her bowl; Mauricio shrugs)
T('gf_cant', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 320, 1.3], [.95, 0, 300, 1.36]], lt);
  SET.room(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.girl(c, 380, 1760, 1.4, s, lt, X, [[47.9, 'sad', 'hold|hold', [.4, .4]]], {bowl:{s:.55}});
    S.mF(c, 820, 1820, 1.35, s, lt, X, [[47.9, 'confused', 'shrug|shrug', [-.4, 0]]], {p:{flip:true}});
  });
}, s => [[.05, 'pop', .4]]);

// ================================================================= 34 — "Give it to a pet store." (she hands the bowl across the counter)
T('gf_store', (c, lt, s, X) => {
  const gt = s.s + lt, hand = easeOut(prog(gt, 49.1, 49.6));
  const cam = camAt([[0, 0, 150, 1.12], [1.15, 30, 140, 1.18]], lt);
  SET.store(c, X.t, cam, {behind:c => {
    S.g(c, 'clerk', 800, 1700, 1.3, s, lt, X, [[48.9, 'happy', 'down|wave', [-.5, 0]], [49.5, 'haha', 'give|give', [-.6, .2]]]);
  }, front:c => {
    const bx = lerp(470, 720, hand), by = lerp(1250, 1230, hand) - Math.sin(hand*Math.PI)*90;
    S.girl(c, 380, 1820, 1.25, s, lt, X, [[48.9, 'happy', 'give|give', [.6, -.4]], [49.7, 'haha', 'down|wave', [.6, -.2]]]);
    P.bowl(c, bx, by, .55, X.t, {});
    S.mF(c, 110, 1880, 1.25, s, lt, X, [[48.9, 'happy', 'down|thumb', [.5, -.2]], [49.6, 'laugh', 'thumb|thumb', [.5, -.2]]]);
    const hk = pop(gt, 49.6, .25); if (hk > 0){ c.save(); c.translate(720, 1000 - (gt - 49.6)*80); c.scale(hk, hk); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 7; MAU.heart(c, 0, 0, 56); c.fill(); c.stroke(); c.restore(); }
  }});
}, s => [[.2, 'whoosh', .35], [.7, 'heart', .5]]);

// ================================================================= 35 — "Never a lake." (Mauricio wags his finger; a red X over the lake)
T('gf_never', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [50.18], () => {
    const cam = camAt([[0, 20, 170, 1.2], [.95, 20, 160, 1.26]], lt);
    SET.lake(c, X.t, cam, {dockX:520});
    layer(c, cam, 1, c => {
      const wg = Math.sin(X.t*14)*.25;
      S.mF(c, 300, 1556, 1.35, s, lt, X, [[50.0, 'determined', 'hips|wag', [.2, 0]]], {p:{armR:[2.5 + wg, -.5, 'point']}});
      const xk = easeBack(prog(gt, 50.16, 50.4)); if (xk > 0){ c.save(); c.translate(800, 1300); c.scale(xk, xk); line(c, [[-190, -150], [190, 150]], 70, OL); line(c, [[190, -150], [-190, 150]], 70, OL); line(c, [[-190, -150], [190, 150]], 48, '#E8302A'); line(c, [[190, -150], [-190, 150]], 48, '#E8302A'); c.restore(); }
    });
    stamp(c, 'NEVER!', 700, 360, prog(gt, 50.18, 50.34), {color:'#D7261E', size:170, rot:-.12});
  });
}, s => [[.13, 'stamp', 1]]);

// ================================================================= 36 — "So if she had asked me," (back on the dock: she's about to throw... Mauricio hurries in)
T('gf_asked', (c, lt, s, X) => {
  const gt = s.s + lt, wk = easeOut(prog(gt, 51.0, 51.7));
  const cam = camAt([[0, -120, 190, 1.25], [1.4, -90, 180, 1.32]], lt);
  SET.lake(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const up = easeOut(prog(gt, 51.1, 51.8));
    S.g(c, 'girl', GX0, GY0, GS0, s, lt, X, [[0, 'determined', 'down|down']], {p:{armL:mixA([.5, -1.3, 'fist'], [2.2, .3, 'fist'], up*.7), armR:mixA([.5, -1.3, 'fist'], [2.2, .3, 'fist'], up*.7), lean:-up*.06, look:[.6, -.4],
      expr:gt > 51.9 ? 'huh' : 'determined', hold:GF.girlBowl({t:X.t, tilt:-up*.2, dy:-10})}});
    const mx = lerp(-260, 170, wk), walking = wk < 1;
    S.mF(c, mx, 1556, 1.4, s, lt, X, [[51.0, 'nervous', 'down|palm', [.7, 0]], [51.76, 'talk', 'down|palm', [.7, 0]], [51.98, 'happy', 'hips|palm', [.6, 0]]], {p:{walk:walking ? X.t*12 : 0, sweat:walking}});
  });
}, s => [[.1, 'whoosh', .35]]);
const GX0 = 470, GY0 = 1552, GS0 = 1.45;

// ================================================================= 37 — "I'd have said, keep the bowl." (he pushes the bowl back; she hugs it; wink)
T('gf_bowl', (c, lt, s, X) => {
  const gt = s.s + lt, give = easeOut(prog(gt, 52.5, 52.9));
  const cam = camAt([[0, -90, 180, 1.32], [1.62, -70, 190, 1.42]], lt);
  SET.lake(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.g(c, 'girl', GX0, GY0, GS0, s, lt, X, [[52.4, 'huh', 'hold|hold', [-.6, -.2]], [53.0, 'happy', 'hug|hug', [-.4, 0]], [53.3, 'haha', 'hug|hug', [0, 0]]],
      {p:{hold:GF.girlBowl({t:X.t, dy:gt > 53.0 ? 60 : 0, fishExpr:'love'})}});
    S.mF(c, 170, 1556, 1.4, s, lt, X, [[52.4, 'talk', 'down|offer', [.7, 0]], [53.0, 'happy', 'down|offer', [.6, 0]], [53.4, 'wink', 'hips|thumb', [0, 0]]]);
    const hk = pop(gt, 53.1, .25); if (hk > 0){ c.save(); c.translate(560, 820 - (gt - 53.1)*60); c.scale(hk, hk); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 7; MAU.heart(c, 0, 0, 52); c.fill(); c.stroke(); c.restore(); }
  });
  P.cbanner(c, 'KEEP THE BOWL!', 540, 330, prog(gt, 53.16, 53.4), {size:110});
}, s => [[.2, 'pop', .4], [.7, 'heart', .5], [1.0, 'sparkle', .45]]);

// ================================================================= 38 — the loop: the same moment just before the hook (she winds up again)
T('gf_loop', (c, lt, s, X) => S.hook(c, lt, s, X, lt - .44), null);
})();
