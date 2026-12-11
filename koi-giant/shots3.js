'use strict';
// =====================================================================
//  KOI — shot templates, part 3 (Minnesota → "would YOU have set it free?" + the loop).  Conventions as in shots1.js.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, GF = window.GF;
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
const nightLake = (c, X, cam, o = {}) => SET.lake(c, X.t, cam, Object.assign({dusk:.9, fog:.35, ducks:false}, o));
const GROUND = 1556, BX = 470, BY = 1590;
const num = n => Math.round(n).toLocaleString('en-US');
const GOLD = {col:'#FF8A1F', fin:'#FF9F43'};
// translucent water drawn in front of wading legs
const wade = (c, y0, a = .55) => { c.save(); c.fillStyle = `rgba(60,140,210,${a})`; c.fillRect(-400, y0, 1900, 500); line(c, [[-400, y0], [1500, y0]], 6, 'rgba(255,255,255,.85)'); c.restore(); };
// the scooping cycle of a landing net: rot (0 = handle up) and whether it is full of goldfish
const scoop = (t, off = 0) => { const k = (t*.9 + off) % 1; return {rot:k < .45 ? lerp(.5, 2.5, ease(k/.45)) : lerp(2.5, .3, ease((k - .45)/.55)), full:k > .55}; };
const bucket = (c, x, y, s, t, n = 4) => { c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < n; i++) P.minikoi(c, -60 + i*40, -150 + (i % 2)*14, .75, t + i, Object.assign({rot:Math.sin(t*3 + i)*.4, flip:i % 2, seed:i}, GOLD));
  poly(c, [[-100, -140], [100, -140], [80, 0], [-80, 0]], '#3B82C4', 7); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-90, -128, 20, 110); c.restore(); };
const leaves = (c, t, n, seed = 5) => { const R = rng(seed); for (let i = 0; i < n; i++){ const sp = 70 + R()*90, x = ((R()*1300 + t*(30 + R()*40) + Math.sin(t*2 + i)*60) % 1300) - 110, y = ((R()*2200 + t*sp) % 2200) - 200, rot = t*3 + i;
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = ['#E8590C', '#F59F00', '#C92A2A', '#FFA94D'][i % 4]; c.beginPath(); c.ellipse(0, 0, 20, 11, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); c.restore(); } };
// party hat for Mauricio (head coordinates)
GF.party = (cc, t) => { cc.beginPath(); cc.moveTo(-62, -78); cc.lineTo(2, -262); cc.lineTo(66, -78); cc.closePath(); cc.fillStyle = '#FF6B9A'; cc.fill(); cc.lineWidth = 6; cc.strokeStyle = OL; cc.stroke();
  cc.save(); cc.clip(); cc.fillStyle = '#FFE14D'; for (let i = 0; i < 4; i++){ cc.beginPath(); cc.moveTo(-70, -92 - i*44); cc.lineTo(70, -122 - i*44); cc.lineTo(70, -98 - i*44); cc.lineTo(-70, -68 - i*44); cc.closePath(); cc.fill(); } cc.restore();
  cc.beginPath(); cc.moveTo(-62, -78); cc.lineTo(2, -262); cc.lineTo(66, -78); cc.closePath(); cc.stroke(); dot(cc, 2, -266, 20, '#74C0FC', 5); };
const eyes = (c, x, y, s, t, a = 1) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; const bl = (t % 3.3) > 3.2 ? .15 : 1;
  glow(c, 0, 0, 230, 'rgba(255,230,60,.55)');
  for (const sx of [-1, 1]){ c.save(); c.translate(sx*74, sx*-6); c.scale(1, bl); c.beginPath(); c.ellipse(0, 0, 46, 38, 0, 0, TAU); c.fillStyle = '#F6E23B'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#0A0F14'; c.stroke();
    c.beginPath(); c.ellipse(0, 0, 9, 32, 0, 0, TAU); c.fillStyle = '#0A0F14'; c.fill(); c.beginPath(); c.moveTo(-sx*46, -26); c.lineTo(sx*46, -42); c.lineWidth = 12; c.strokeStyle = '#0A0F14'; c.stroke(); c.restore(); }
  c.restore();
};

// ================================================================= 26 — "In one Minnesota county, crews netted nearly" (wading crews scoop the park pond; Mauricio the inspector)
T('kj_minn', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 60, 260, 1.04], [2.0, -40, 250, 1.14]], lt);
  SET.park(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const a = scoop(X.t, 0), b = scoop(X.t, .45);
    S.g(c, 'workerA', 230, GROUND, 1.0, s, lt, X, [[26.44, 'happy', 'down|fwd', [1, .3]], [27.48, 'determined', 'down|fwd', [1, .6]]], {p:{hold:(c, {AR}) => P.net(c, AR.hx, AR.hy, .5, a.rot, X.t, {full:a.full})}});
    S.g(c, 'workerB', 800, GROUND, 1.0, s, lt, X, [[26.44, 'happy', 'fwd|down', [-1, .3]], [27.48, 'determined', 'fwd|down', [-1, .6]]], {p:{hold:(c, {AL}) => P.net(c, AL.hx, AL.hy, .5, -b.rot, X.t, {full:b.full}), flip:true}});
    wade(c, 1470);
    S.mFd(c, 520, GROUND - 40, 1.1, s, lt, X, [[26.44, 'determined', 'point|clip', [0, 0]], [27.1, 'think', 'point|clip', [.6, .2]], [27.86, 'shock', 'wide|clip', [.6, .2]]]);
    P.sign2(c, 880, 990, .5, X.t, pop(lt, .4, .25), [['MINNESOTA', '#FFFFFF', 62], ['COUNTY', '#FFE14D', 78]], {bg:'#2F6B4A'});
  });
}, s => [[0, 'whoosh', .3], [.5, 'splash', .35], [1.1, 'splash', .35], [1.6, 'splash', .35]]);

// ================================================================= 27 — "100,000 pet goldfish in..." (a tub heaped with goldfish; the counter spins up to 100,000)
T('kj_goldf', (c, lt, s, X) => {
  const gt = s.s + lt, ck = ease(prog(gt, 28.44, 29.52));
  S.frame(c, s, lt, X, [29.52], () => {
    const cam = camAt([[0, 0, 240, 1.05], [1.9, 20, 230, 1.15]], lt);
    SET.park(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      S.mFd(c, 560, 1500, 1.1, s, lt, X, [[28.44, 'determined', 'down|point', [0, .3]], [29.52, 'wow', 'down|point', [0, .3]]]);
      const n = Math.round(10 + 42*prog(lt, 0, 1.7));
      const R = rng(11);
      for (let i = 0; i < n; i++){ const px = 330 + R()*480, py = 1330 - R()*(60 + 140*prog(lt, 0, 1.7)) - Math.abs(px - 570)*.12; P.minikoi(c, px, py, .8, X.t + i, Object.assign({rot:(R() - .5)*1.6, flip:R() < .5, seed:i}, GOLD)); }
      box(c, 290, 1330, 560, 230, '#3B82C4', 9, 22); box(c, 270, 1310, 600, 40, '#2F6FB0', 9, 14); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(310, 1366, 26, 170);
      const a = scoop(X.t, 0);
      S.g(c, 'workerA', 130, GROUND, 1.0, s, lt, X, [[28.44, 'happy', 'down|fwd', [1, -.3]]], {p:{hold:(c, {AR}) => P.net(c, AR.hx, AR.hy, .5, 1.3 + Math.sin(X.t*5)*.15, X.t, {full:true})}});
      S.g(c, 'workerB', 960, GROUND, 1.0, s, lt, X, [[28.44, 'happy', 'fwd|down', [-1, -.3]]], {p:{hold:(c, {AL}) => P.net(c, AL.hx, AL.hy, .5, -1.3 - Math.sin(X.t*5)*.15, X.t, {full:true}), flip:true}});
    });
    text(c, num(100000*ck), 540, 372, 182, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:20, rot:-.04});
    slam(c, 'GOLDFISH', 540, 520, pop(gt, 29.72, .22), {size:150, color:'#FF8A1F', rot:.04});
  });
}, s => [[0, 'whoosh', .3], [.1, 'tick', .4], [.3, 'tick', .4], [.5, 'tick', .4], [.7, 'tick', .4], [.9, 'ding', .7], [1.28, 'pop', .6]]);

// ================================================================= 28 — "one fall." (autumn: leaves, buckets of goldfish, exhausted crews, Mauricio screams)
T('kj_fall', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [s.s + .1], () => {
    const cam = camAt([[0, 20, 250, 1.1], [1.18, 40, 240, 1.2]], lt);
    SET.park(c, X.t, cam, {});
    c.fillStyle = 'rgba(255,150,40,.26)'; c.fillRect(0, 0, W, H);
    layer(c, cam, 1, c => {
      for (const [x, sc] of [[150, 1.0], [330, .9], [800, 1.0], [960, .8]]) bucket(c, x, GROUND + 4, sc, X.t, 4);
      S.g(c, 'workerA', 250, GROUND - 30, .95, s, lt, X, [[30.34, 'sad', 'down|down', [0, .5]], [30.9, 'dizzy', 'down|down', [0, .5]]], {p:{sweat:1}});
      S.g(c, 'workerB', 840, GROUND - 30, .95, s, lt, X, [[30.34, 'sad', 'down|down', [0, .5]], [30.9, 'deadpan', 'down|down', [0, .5]]], {p:{sweat:1}});
      S.mFd(c, 540, GROUND - 40, 1.15, s, lt, X, [[30.34, 'scream', 'cheeks|cheeks', [0, 0]], [30.9, 'scream', 'up|up', [0, -.4]]], {p:{shake:.3}});
    });
    leaves(c, X.t, 26);
    c.save(); c.translate(860, 420); c.rotate(.1); c.scale(.9, .9); icon(c, 'calendar', 0, 0, 1.3, X.t, {month:'OCT', day:Math.floor(lt*24) % 28 + 1}); c.restore();
  });
}, s => [[0, 'whoosh', .3], [.1, 'hit', .5], [.5, 'gasp', .5]]);

// ================================================================= 29 — "So Michigan declared WAR." (press room: the official pounds the podium, Mauricio in camo salutes, flashes pop)
const mitten = (c, x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-96, 170); c.lineTo(-104, -90); c.quadraticCurveTo(-100, -164, -34, -168); c.lineTo(46, -156); c.quadraticCurveTo(100, -146, 98, -70); c.lineTo(122, -106); c.quadraticCurveTo(160, -112, 156, -66); c.lineTo(128, 40); c.quadraticCurveTo(104, 74, 102, 170); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.restore(); };
const flag = (c, x, y, s, t) => { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [0, 780]], 16, OL); line(c, [[0, 0], [0, 780]], 8, '#C9B27C'); dot(c, 0, -6, 16, '#FFD43B', 5);
  c.beginPath(); c.moveTo(8, 20); for (let i = 0; i <= 10; i++) c.lineTo(8 + i*24, 20 + Math.sin(t*4 + i*.7)*12); for (let i = 10; i >= 0; i--) c.lineTo(8 + i*24, 230 + Math.sin(t*4 + i*.7)*12); c.closePath(); c.fillStyle = '#1C4E9A'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  dot(c, 130, 130 + Math.sin(t*4 + 3)*10, 52, '#FFD43B', 6); c.restore(); };
T('kj_war', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 32.52;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 140, 1.0], [1.9, 20, 150, 1.14]], lt);
    layer(c, cam, .3, c => { fillAll(c, grad(c, 0, -600, 0, 1800, [[0, '#101F4A'], [1, '#2A4B96']])); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = -6; i < 14; i++) c.fillRect(i*160, -600, 70, 2800);
      mitten(c, 600, 800, 3.2, 'rgba(255,255,255,.14)'); });
    layer(c, cam, 1, c => {
      flag(c, 80, 560, 1.0, X.t); flag(c, 1000, 560, 1.0, X.t + 1);
      // press-room floor
      c.fillStyle = '#233B73'; c.fillRect(-300, 1480, 1900, 700); line(c, [[-300, 1480], [1500, 1480]], 8);
      S.g(c, 'official', 600, GROUND - 20, 1.15, s, lt, X, [[31.52, 'determined', 'down|down', [0, 0]], [hit, 'rage', 'fist|fist', [0, 0]]], {p:{lean:0}});
      // podium
      box(c, 450, 1180, 300, 400, '#6B4423', 9, 12); box(c, 430, 1160, 340, 44, '#8C5A30', 9, 10); dot(c, 600, 1380, 70, '#FFD43B', 7); text(c, 'MI', 600, 1382, 60, {font:FONT_T, weight:400, color:'#1C4E9A'});
      line(c, [[560, 1160], [560, 1090]], 8, OL); dot(c, 560, 1080, 18, '#212529', 6); line(c, [[640, 1160], [650, 1100]], 8, OL); dot(c, 652, 1090, 18, '#212529', 6);
      S.mFk(c, 190, GROUND - 20, 1.1, s, lt, X, [[31.52, 'determined', 'down|salute', [1, 0]], [hit, 'rage', 'fist|salute', [1, 0]]]);
      S.g(c, 'workerA', 1000, GROUND - 20, .95, s, lt, X, [[31.52, 'wow', 'down|up', [-1, 0]], [hit, 'scream', 'cheer|cheer', [-1, 0]]]);
    });
    layer(c, cam, 1.2, c => NP.crowdBack(c, X.t, 1750, 7, 12, {s:.85}));
    for (let i = 0; i < 3; i++){ const ph = (X.t*3 + i*.37) % 1; if (ph < .1){ c.fillStyle = `rgba(255,255,255,${.5*(1 - ph*10)})`; c.fillRect(0, 0, W, H); } }
    stamp(c, 'WAR!', 540, 640, prog(gt, hit, hit + .16), {color:'#D7261E', size:260, rot:-.1});
  });
}, s => [[0, 'whoosh', .3], [.1, 'knock', .6], [1.0, 'boom', .9], [1.0, 'stamp', .8], [1.04, 'crowd', .5]]);

// ================================================================= 30 — "Bowfishers, drones," (the bows twang over the dark lake... then a drone scans the water)
T('kj_bowfish', (c, lt, s, X) => {
  const gt = s.s + lt, sw = lt >= .64, u = sw ? lt - .64 : lt;
  S.frame(c, s, lt, X, [s.s + .34], () => {
    if (!sw){
      const cam = camAt([[0, 0, 290, 1.14], [.64, 60, 300, 1.26]], lt), pull = ease(prog(lt, .0, .32)), fly = prog(lt, .32, .6);
      S.boatScene(c, lt, s, X, cam, {set:{fog:.22}, jolt:-kick(gt, [s.s + .34], .3)*16, who:c => {
        S.g(c, 'bowA', BX - 140, BY - 30, 1.2, s, lt, X, [[33.42, 'determined', 'fwd|fwd', [1, 0]]], {p:{hold:(c, {AL}) => P.bow(c, AL.hx + 20, AL.hy, .45, 0, pull)}});
        S.g(c, 'bowB', BX + 130, BY - 30, 1.2, s, lt, X, [[33.42, 'determined', 'fwd|fwd', [1, 0]]], {p:{hold:(c, {AL}) => P.bow(c, AL.hx + 20, AL.hy, .5, 0, pull)}});
      }, after:c => { if (fly > 0 && fly < 1){ for (const [x0, y0] of [[BX + 120, BY - 360], [BX + 360, BY - 360]]) { line(c, [[x0 + fly*500, y0 + fly*260], [x0 + fly*500 + 90, y0 + fly*260 - 20]], 10, '#E9ECEF'); poly(c, [[x0 + fly*500 + 90, y0 + fly*260 - 30], [x0 + fly*500 + 130, y0 + fly*260 - 20], [x0 + fly*500 + 90, y0 + fly*260 - 10]], '#868E96', 4); } }
        if (fly >= 1) P.wsplash(c, BX + 640, BY + 100, .8, (lt - .6)/.5, {seed:5}); P.fin(c, BX + 700 - lt*120, BY + 120, .8, X.t, {flip:true}); }});
    } else {
      const cam = camAt([[0, -20, 280, 1.1], [.8, 40, 260, 1.2]], 0 + u);
      nightLake(c, X, cam, {dockX:760, dusk:.8, fog:.3, mid:c => { const bx = 700 + u*160; glow(c, bx, 1160, 360, 'rgba(255,255,200,.28)'); P.koi(c, bx + 20, 1420, 1.2, X.t, {kind:'giant', dark:.55, flip:true, wag:2}); }});
      layer(c, cam, 1, c => {
        S.g(c, 'pilot', 300, GROUND, 1.05, s, lt, X, [[34.06, 'determined', 'chin|chin', [1, -.6]], [34.5, 'happy', 'chin|chin', [1, -.6]]]);
        S.mFk(c, 560, GROUND, 1.1, s, lt, X, [[34.06, 'wow', 'down|pointHi', [1, -.7]], [34.5, 'laugh', 'down|pointHi', [1, -.7]]]);
        P.drone(c, 820 + Math.sin(X.t*2)*30 + u*80, 640 + Math.sin(X.t*3)*14, 1.15, X.t, {net:true});
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, 0, 700, 0, 1500, [[0, 'rgba(255,255,200,.4)'], [1, 'rgba(255,255,200,0)']]); c.beginPath(); c.moveTo(800 + u*80, 760); c.lineTo(650 + u*80, 1500); c.lineTo(1050 + u*80, 1500); c.closePath(); c.fill(); c.restore();
      });
      if (u < .12){ c.fillStyle = `rgba(255,255,255,${.7*(1 - u/.12)})`; c.fillRect(0, 0, W, H); }
    }
  });
}, s => [[0, 'whoosh', .3], [.32, 'snap', .8], [.38, 'splash', .5], [.66, 'whoosh', .6], [.9, 'zap', .3]]);

// ================================================================= 31 — "years of hunting." (seasons whip by; the tired hunters on the dock)
T('kj_hunting', (c, lt, s, X) => {
  const gt = s.s + lt, sk = lt/.96*3.6;
  const cam = camAt([[0, 20, 240, 1.14], [.96, 40, 250, 1.24]], lt);
  SET.lake(c, X.t, cam, {seasonK:sk, dockX:900, dusk:.3, fog:.1, ducks:false});
  layer(c, cam, 1, c => {
    S.g(c, 'bowA', 250, GROUND, 1.0, s, lt, X, [[34.86, 'sad', 'down|down', [0, .5]], [35.3, 'deadpan', 'down|down', [0, .5]]], {p:{sweat:1}});
    S.g(c, 'bowB', 780, GROUND, 1.0, s, lt, X, [[34.86, 'sad', 'down|down', [0, .5]], [35.3, 'dizzy', 'down|down', [0, .5]]], {p:{sweat:1}});
    S.mFk(c, 520, GROUND, 1.2, s, lt, X, [[34.86, 'determined', 'fist|fist', [0, 0]], [35.26, 'sad', 'down|down', [0, .6]]]);
  });
  c.save(); c.translate(850, 430); c.rotate(.1); c.scale(.9, .9); icon(c, 'calendar', 0, 0, 1.3, X.t, {month:['JAN', 'APR', 'JUL', 'OCT', 'JAN', 'APR'][Math.floor(lt*7) % 6], day:Math.floor(lt*70) % 28 + 1}); c.restore();
}, s => [[0, 'whoosh', .4], [.3, 'tick', .3], [.55, 'tick', .3]]);

// ================================================================= 32 — "And the weirdest twist?" (close-up; two huge eyes open in the fog behind him)
T('kj_twist', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [36.28], () => {
    const cam = camAt([[0, 0, 300, 1.0], [1.1, 0, 300, 1.16]], lt);
    nightLake(c, X, cam, {dockX:300, dusk:1, fog:.7});
    eyes(c, 830, 780, 1.3, X.t, pop(gt, 36.28, .25));
    layer(c, cam, 1, c => { S.mB(c, 380, 1030, 2.3, s, lt, X, [[35.82, 'suspicious', 'pointUp', [.8, -.2]], [36.28, 'evil', 'pointUp', [.8, -.1]]], {tilt:-.05}); });
    slam(c, '?', 840, 380, pop(gt, 36.3, .2), {size:260, color:'#FFE14D', rot:.1});
  });
}, s => [[0, 'whoosh', .3], [.46, 'sting', .7], [.46, 'boom', .5]]);

// ================================================================= 33 — "Koi's wild cousins cost America" (silver carp leap at a boat; BONK)
const arc = (u, x0, x1, y0, y1, peak) => { const k = clamp(u); return {x:lerp(x0, x1, k), y:lerp(y0, y1, k) - Math.sin(k*Math.PI)*peak, r:Math.atan2((y1 - y0) - Math.cos(k*Math.PI)*Math.PI*peak, x1 - x0)}; };
T('kj_carp', (c, lt, s, X) => {
  const gt = s.s + lt, bonk = 37.82;
  S.frame(c, s, lt, X, [bonk], () => {
    const cam = camAt([[0, 0, 290, 1.1], [1.88, 20, 280, 1.16]], lt);
    S.boatScene(c, lt, s, X, cam, {set:{dusk:0, fog:0, ducks:false, dock:false}, jolt:-kick(gt, [bonk], .3)*18, who:c => {
      S.mFh(c, BX - 140, BY - 40, 1.1, s, lt, X, [[36.92, 'happy', 'down|rod', [.6, 0]], [37.4, 'scream', 'up|up', [.6, -.5]]], {p:{lean:lt > .5 ? -.2 : 0}});
      S.g(c, 'grandpa', BX + 130, BY - 40, .95, s, lt, X, [[36.92, 'happy', 'down|down', [-.6, 0]], [bonk, 'shock', 'down|up', [-.4, -.5]]]);
    }, after:c => {
      for (const [i, x0, x1, t0, d, pk] of [[0, 60, 440, .0, .8, 520], [1, 1120, 560, .22, .8, 470], [2, 260, 580, .62, .5, 380]]){
        const u = (lt - t0)/d; if (u < 0 || u > 1) continue; const a = arc(u, x0, x1, BY + 90, i === 2 ? BY - 150 : BY + 90, pk);
        P.koi(c, a.x, a.y, .38, X.t + i, {kind:'carp', expr:'wow', rot:x1 < x0 ? Math.PI - a.r : a.r, flip:x1 < x0, wag:14}); if (u < .12 || u > .9) P.wsplash(c, a.x, BY + 100, .45, (u < .5 ? u : u - .9)*5 + .2, {seed:i + 2}); }
      if (gt >= bonk) P.impact(c, BX + 120, BY - 360, prog(gt, bonk, bonk + .5), 'BONK!', {r:150, size:70, rot:.1}); }});
    P.tag(c, 'WILD COUSINS', 500, 520, pop(lt, .3, .25), {color:'#E03131', size:70, rot:-.06, t:X.t});
  });
}, s => [[0, 'whoosh', .3], [.25, 'splash', .4], [.55, 'splash', .4], [.9, 'bonk', 1], [.9, 'hit', .6]]);

// ================================================================= 34 — "$70 million a year." (cash rains into the lake and the giant gulps it; Mauricio turns out his pockets)
T('kj_cash', (c, lt, s, X) => {
  const gt = s.s + lt, ck = ease(prog(gt, 38.8, 39.9));
  S.frame(c, s, lt, X, [38.9], () => {
    const cam = camAt([[0, 20, 240, 1.1], [1.44, 40, 230, 1.18]], lt);
    SET.lake(c, X.t, cam, {dockX:640, gold:.35, ducks:false, mid:c => { const m = Math.abs(Math.sin(X.t*7)); P.koi(c, 830, 1390, 1.3, X.t, {kind:'giant', expr:'grin', chomp:.5 + m*.5, rot:-.45, flip:true, wag:3}); P.ripples(c, 830, 1450, 1.6, (X.t*1.2) % 1, 3); }});
    layer(c, cam, 1, c => { S.mFh(c, 300, GROUND, 1.0, s, lt, X, [[38.8, 'sad', 'shrug|shrug', [0, 0]], [39.4, 'scream', 'shrug|shrug', [0, 0]]]); });
    P.cashRain(c, X.t, 0, 200, 1000, 1400, 34, 3, 1.3);
    text(c, '$' + num(70e6*ck), 540, 360, 150, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:18, rot:-.04});
    slam(c, 'A YEAR', 540, 520, pop(gt, 39.5, .22), {size:130, color:'#FFFFFF', rot:.04});
  });
}, s => [[0, 'whoosh', .3], [.1, 'tick', .4], [.3, 'tick', .4], [.5, 'tick', .4], [.8, 'ding', .7], [.8, 'clink', .5]]);

// ================================================================= 35 — "Keeping them out of the Great Lakes?" (a big map: the red fence goes up, the giant bumps against it)
T('kj_great', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1], [1.28, 0, 20, 1.08]], lt);
  SET.paper(c, X.t, cam, {bg:'#EAF4FF', ray:'rgba(80,150,230,.2)'});
  layer(c, cam, 1, c => {
    P.lakes(c, 60, 360, 1.45, X.t, prog(lt, .15, 1.1), {bg:'#FFF4D6'});
    S.mFd(c, 170, GROUND, 1.0, s, lt, X, [[40.24, 'determined', 'down|pointHi', [.8, -.4]], [40.98, 'nervous', 'fist|pointHi', [.8, -.4]]]);
    S.g(c, 'workerA', 880, GROUND, .95, s, lt, X, [[40.24, 'determined', 'down|fist', [-.8, -.3]]], {p:{hold:(c, {AR}) => { line(c, [[AR.hx, AR.hy], [AR.hx + 30*Math.sin(X.t*12), AR.hy - 120]], 14, OL); line(c, [[AR.hx, AR.hy], [AR.hx + 30*Math.sin(X.t*12), AR.hy - 120]], 7, '#8C5A30'); box(c, AR.hx - 36 + 30*Math.sin(X.t*12), AR.hy - 160, 72, 50, '#868E96', 6, 6); }}});
  });
  slam(c, 'GREAT LAKES', 540, 300, pop(lt, .05, .2), {size:120, color:'#1C7ED6', rot:-.03});
}, s => [[0, 'whoosh', .3], [.3, 'knock', .5], [.55, 'knock', .5], [.8, 'knock', .5], [1.05, 'knock', .5]]);

// ================================================================= 36 — "Up to $18 billion." (a tower of cash piles up past the sky; Mauricio faints with surprise)
T('kj_18b', (c, lt, s, X) => {
  const gt = s.s + lt, ck = ease(prog(gt, 41.52, 42.2)), n = Math.round(20*ck), pz = gt > 42.2 ? 1 + .16*Math.exp(-(gt - 42.2)*8) : 1;
  S.frame(c, s, lt, X, [42.24], () => {
    const cam = camAt([[0, 0, 260 - 420*ck, 1.0], [1.62, 0, -160, .95]], lt);
    nightLake(c, X, cam, {dusk:.15, fog:0, dockX:1100, gold:.4});
    layer(c, cam, 1, c => {
      for (let i = 0; i < n; i++){ const y = GROUND - 40 - i*96, w = 330 - (i % 3)*10, off = Math.sin(i*1.9)*14 + Math.sin(X.t*2 + i)*3; box(c, 720 - w/2 + off, y - 90, w, 96, '#6BCB77', 7, 8); box(c, 720 - 38 + off, y - 90, 76, 96, '#FFF4D6', 6, 6); text(c, '$', 720 + off, y - 42, 56, {font:FONT_T, weight:400, color:'#1E6B34'}); }
      S.mFh(c, 250, GROUND, 1.2, s, lt, X, [[41.52, 'wow', 'down|pointHi', [.8, -.7]], [42.24, 'scream', 'up|up', [.8, -.8]]]);
    });
    P.cashRain(c, X.t, 0, 200, 1000, 1400, 20, 5, 1.1);
    text(c, '$' + num(18e9*ck), 540, 470, 118*pz, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:16, rot:-.03});
  });
}, s => [[0, 'whoosh', .3], [.1, 'tick', .4], [.3, 'tick', .4], [.5, 'tick', .4], [.7, 'tick', .4], [.9, 'ding', .7], [.9, 'boom', .6]]);

// ================================================================= 37 — "One last thing." (Mauricio strolls into the Japanese garden, finger up)
T('kj_last', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 220, 1.06], [.78, 40, 230, 1.14]], lt);
  SET.garden(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const wx = lerp(120, 500, ease(prog(lt, 0, .78)));
    S.mF(c, wx, 1560, 1.25, s, lt, X, [[43.14, 'smug', 'down|pointHi', [.8, -.2]], [43.44, 'smug', 'down|pointHi', [1, -.3]]], {p:{walk:lt < .78 ? X.t*9 : 0}});
  });
}, s => [[0, 'whoosh', .3], [.1, 'tick', .3], [.3, 'tick', .3], [.5, 'tick', .3]]);

// ================================================================= 38 — "A koi named Hanako was said" (the pond keeper feeds the old scarlet koi; Mauricio bows)
T('kj_hanako', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -40, 230, 1.06], [1.48, 40, 240, 1.16]], lt);
  SET.garden(c, X.t, cam, {mid:c => { P.koi(c, 540 + Math.sin(X.t*.8)*30, 1420, 1.15, X.t, {kind:'hanako', expr:'calm', wag:2.4, rot:Math.sin(X.t*.8)*.05}); P.ripples(c, 540, 1470, 1.5, (X.t*.8) % 1, 3); }});
  layer(c, cam, 1, c => {
    S.g(c, 'keeper', 200, 1560, 1.0, s, lt, X, [[43.92, 'happy', 'down|fwd', [1, .3]], [44.72, 'wise', 'down|fwd', [1, .3]]]);
    S.mF(c, 850, 1560, 1.15, s, lt, X, [[43.92, 'happy', 'bow|bow', [-1, .2]], [44.36, 'smug', 'down|point', [-1, .3]]]);
    for (let i = 0; i < 6; i++){ const ph = (X.t*1.3 + i/6) % 1; dot(c, 420 + ph*140, 1330 + ph*120 - Math.sin(ph*Math.PI)*60, 7, '#C9A66B', 3); }
  });
  P.tag(c, 'HANAKO', 760, 420, pop(lt, .1, .25), {color:'#E03131', size:76, rot:.05, t:X.t});
}, s => [[0, 'whoosh', .3], [.1, 'lyre', .4], [.5, 'pop', .3]]);

// ================================================================= 39 — "to live 226 years." (a surprise party for Hanako: cake, hats, confetti, the counter spins to 226)
T('kj_226', (c, lt, s, X) => {
  const gt = s.s + lt, ck = ease(prog(gt, 45.4, 46.2));
  S.frame(c, s, lt, X, [46.2], () => {
    const cam = camAt([[0, 20, 220, 1.04], [1.86, 40, 190, 1.16]], lt);
    SET.garden(c, X.t, cam, {mid:c => { P.koi(c, 540, 1380, 1.1, X.t, {kind:'hanako', expr:'happy', hat:'party', wag:2.6}); P.ripples(c, 540, 1430, 1.4, (X.t*.8) % 1, 3); }});
    layer(c, cam, 1, c => {
      S.g(c, 'keeper', 150, 1560, 1.0, s, lt, X, [[45.4, 'laugh', 'cheer|down', [1, 0]]]);
      S.mF(c, 880, 1560, 1.15, s, lt, X, [[45.4, 'laugh', 'cheer|cheer', [-1, 0]]], {p:{over:GF.party, hair:'none'}});
      S.g(c, 'girl', 690, 1560, .9, s, lt, X, [[45.4, 'happy', 'cheer|cheer', [-1, 0]]]);
      P.cake(c, 470, 1590, .72, X.t, pop(lt, .05, .3));
    });
    const R = rng(8); for (let i = 0; i < 60; i++){ const sp = 120 + R()*160, x = R()*W, y = ((R()*2000 + X.t*sp) % 2000) - 100, rot = X.t*5 + i; c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = ['#FF6B9A', '#FFE14D', '#74C0FC', '#8CE99A'][i % 4]; c.fillRect(-7, -4, 14, 8); c.restore(); }
    text(c, num(226*ck), 540, 470, 230, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:20, rot:-.04});
    slam(c, 'YEARS', 540, 690, pop(gt, 46.2, .22), {size:170, color:'#FFFFFF', rot:.04});
  });
}, s => [[0, 'whoosh', .3], [.1, 'lyre', .4], [.2, 'sparkle', .5], [.8, 'tick', .4], [.8, 'ding', .7], [.8, 'crowd', .4]]);

// ================================================================= 40a — "So your little pet could outlive" (the kid ages into an old man at the dock; the koi is still the same)
T('kj_aging', (c, lt, s, X) => {
  const gt = s.s + lt, sw = .5, old = lt >= sw;
  const cam = camAt([[0, 20, 240, 1.14], [1.04, 40, 250, 1.24]], lt);
  SET.lake(c, X.t, cam, {gold:1, dockX:900, ducks:false, mid:c => { P.koi(c, 800, 1400, 1.05, X.t, {kind:'giant', expr:'smug', flip:true, wag:2.4}); P.ripples(c, 800, 1450, 1.4, (X.t*.8) % 1, 3); }});
  layer(c, cam, 1, c => {
    S.mFh(c, 220, GROUND, 1.1, s, lt, X, [[47.26, 'smug', 'down|hips', [1, 0]], [47.86, 'think', 'chin|down', [1, 0]]]);
    if (!old) S.kid(c, 560, GROUND, 1.15, s, lt, X, [[47.26, 'happy', 'down|wave', [1, .2]]]);
    else S.g(c, 'ownerOld', 560, GROUND, 1.15, s, lt, X, [[47.26, 'happy', 'down|fist', [1, .2]]], {p:{hold:(c, {AR}) => { line(c, [[AR.hx, AR.hy - 10], [AR.hx + 10, AR.hy + 330]], 16, OL); line(c, [[AR.hx, AR.hy - 10], [AR.hx + 10, AR.hy + 330]], 8, '#B07945'); }}});
    const pk = prog(lt, sw - .05, sw + .3); if (pk > 0 && pk < 1){ c.save(); c.globalAlpha = 1 - pk; dot(c, 560, 1100, 60 + pk*340, 'rgba(255,255,255,.95)', 0); c.restore(); }
  });
  c.save(); c.translate(850, 430); c.rotate(.1); c.scale(.9, .9); icon(c, 'calendar', 0, 0, 1.3, X.t, {month:['JAN', 'MAR', 'JUN', 'SEP', 'DEC'][Math.floor(lt*8) % 5], day:Math.floor(lt*60) % 28 + 1}); c.restore();
}, s => [[0, 'whoosh', .3], [.45, 'twinkle', .6], [.5, 'sparkle', .5]]);

// ================================================================= 40b — "you." (Mauricio points straight at the viewer)
T('kj_you', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [48.48], () => {
    const cam = camAt([[0, 0, 300, 1.0], [.74, 0, 300, 1.12]], lt);
    nightLake(c, X, cam, {dockX:300, dusk:.7, fog:.4});
    eyes(c, 840, 760, 1.1, X.t, .85);
    layer(c, cam, 1, c => { S.mB(c, 460, 1040, 2.4, s, lt, X, [[48.3, 'smug', 'pointCam', [0, 0]], [48.48, 'smug', 'pointCam', [0, 0]]], {tilt:.05}); });
    slam(c, 'YOU', 540, 330, pop(gt, 48.48, .22), {size:300, color:'#FFE14D', rot:-.05});
  });
}, s => [[.18, 'sting', .7], [.18, 'boom', .6]]);

// ================================================================= 41 — "Be honest." (spotlight, narrowed eyes)
T('kj_honest', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1], [.74, 0, 0, 1.1]], lt);
  layer(c, cam, .5, c => { fillAll(c, '#0C1220'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, 0, -400, 0, 1800, [[0, 'rgba(255,240,190,.55)'], [1, 'rgba(255,240,190,.08)']]); c.beginPath(); c.moveTo(380, -400); c.lineTo(700, -400); c.lineTo(1250, 1900); c.lineTo(-170, 1900); c.closePath(); c.fill(); c.restore(); });
  layer(c, cam, 1, c => {
    S.mB(c, 540, 1010, 2.3, s, lt, X, [[49.04, 'suspicious', 'chin', [0, .2]], [49.4, 'suspicious', 'chin', [.4, .2]]], {tilt:-.07});
    P.qmarks(c, 540, 760, X.t, 3);
  });
}, s => [[0, 'whoosh', .3], [.04, 'sting', .4]]);

// ================================================================= 42 — "Would YOU have set it free? Tell me below." (Mauricio offers the bag; eyes lurk in the water; the comment bubble pops)
T('kj_ask', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 240, 1.12], [1.82, 30, 250, 1.2]], lt);
  nightLake(c, X, cam, {dockX:1000, dusk:.75, fog:.35, mid:c => { eyes(c, 900, 1330, .9, X.t, .85); }});
  layer(c, cam, 1, c => {
    S.mFh(c, 330, GROUND, 1.3, s, lt, X, [[49.78, 'happy', 'down|fwd', [0, 0]], [50.22, 'think', 'down|fwd', [0, 0]], [50.96, 'smug', 'down|fwd', [0, 0]]], {p:{hold:(c, {AR}) => { c.save(); c.translate(AR.hx + 40, AR.hy); P.bag(c, 0, -6, .85, X.t, {koi:true, water:1, expr:'happy'}); c.restore(); }}});
  });
  const bk = pop(gt, 50.3, .25); if (bk > 0){ c.save(); c.translate(800, 400); c.scale(bk, bk); c.rotate(-.04);
    box(c, -230, -110, 460, 220, '#FFFFFF', 9, 34); poly(c, [[-120, 108], [-170, 190], [-60, 108]], '#FFFFFF', 9);
    text(c, 'SET IT', 0, -50, 76, {font:FONT_T, weight:400, color:OL}); text(c, 'FREE?', 0, 28, 88, {font:FONT_T, weight:400, color:'#E03131'}); c.restore(); }
  const ak = pop(gt, 50.96, .25); if (ak > 0){ c.save(); c.translate(860, 980 + Math.sin(X.t*9)*16); c.scale(ak, ak); c.rotate(-.15); poly(c, [[-60, -90], [60, -90], [60, 10], [120, 10], [0, 130], [-120, 10], [-60, 10]], '#FFE14D', 9); c.restore(); }
}, s => [[0, 'whoosh', .3], [.52, 'pop', .6], [1.18, 'ding', .7]]);

// ================================================================= 43 — the loop: the wind-up before frame 0
T('kj_loop', (c, lt, s, X) => { S.hook(c, lt, s, X, lerp(-.44, -.06, lt/.38)); }, s => [[.1, 'whoosh', .35]]);
})();
