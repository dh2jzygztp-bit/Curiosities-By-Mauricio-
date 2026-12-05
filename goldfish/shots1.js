'use strict';
// =====================================================================
//  GOLDFISH — shot templates, part 1 (hook → "it wasn't alone").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio narrates AND acts inside the scenes (never in a circle) and
//  lip-syncs to the voice whenever he is on screen.
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA, GF = window.GF;
Object.assign(ARM, {rod:[1.25, -1.1, 'fist'], rod2:[.9, -1.5, 'fist'], tug:[1.35, -.6, 'fist'], tugL:[-.35, -1.25, 'fist'], hold2:[.62, -1.38, 'fist'], hug:[.75, -2.05, 'open'], stop:[1.55, -1.25, 'open'],
  cast:[2.75, -.9, 'fist'], offer:[1.3, -.4, 'open'], mouth:[.35, -2.75, 'open'], cheek:[.62, -2.62, 'open'], wag:[2.5, -.5, 'point'], spoon:[.7, -2.3, 'fist'], ladle:[1.1, -1.6, 'fist']});
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
// Mauricio wearing his bucket hat (fishing scenes)
S.mFh = (c, x, y, sc, s, lt, X, B, o = {}) => S.mF(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:GF.bucket, hair:'none'}, o.p || {})}));
S.mBh = (c, x, y, sc, s, lt, X, B, o = {}) => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:GF.bucket, hair:'none'}, o.p || {})}));
S.mBm = (c, x, y, sc, s, lt, X, B, o = {}) => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:GF.mask}, o.p || {})}));
// the girl (optionally with the bowl in her hands)
S.girl = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, 'girl', x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign(o.bowl ? {hold:GF.girlBowl(Object.assign({t:X.t}, o.bowl))} : {}, o.p || {})}));

// ================================================================= THE HOOK: the girl flings the bowl, the goldfish shoots out, crash zoom onto it in mid-air.
// u = seconds since the fish left the bowl (negative = the wind-up before). Shot 1 and the last shot (the loop) both use it.
const GX = 470, GY = 1552, GS = 1.45;
S.fishPath = u => ({x:745 + 470*u, y:1050 - 1500*u + 860*u*u, r:-.9 + u*1.1});
// the girl's throwing arm: holding the bowl at her chest -> wind-up low at her side -> underhand swing up to the right
S.throwArm = u => u < -.18 ? mixA([.5, -1.3, 'fist'], [.12, .15, 'fist'], easeOut(prog(u, -.55, -.2)))
  : u < 0 ? mixA([.12, .15, 'fist'], [2.2, .2, 'open'], ease(prog(u, -.18, 0))) : mixA([2.2, .2, 'open'], [2.0, .05, 'open'], easeOut(prog(u, 0, .4)));
S.hook = function(c, lt, s, X, u, o = {}){
  const z = ease(prog(u, .06, .55)), f = S.fishPath(Math.max(u, 0));
  const sh = shakeXY(X.t, 4 + 16*kick(u, [0], .4));
  // camera: medium shot on the girl, then a crash zoom that rides up with the fish
  const w0 = ease(prog(u, -.6, 0));
  const wide = {x:lerp(0, 40, w0), y:lerp(250, 230, w0), z:lerp(1.38, 1.46, w0)};
  const cam = {x:lerp(wide.x, f.x - 540 + 30, z), y:lerp(wide.y, f.y - 960 + 120, z), z:lerp(wide.z, 2.65, z), r:lerp(0, -.04, z)};
  c.save(); c.translate(sh[0], sh[1]);
  SET.lake(c, X.t, cam, {ducks:u < .4, frog:true});
  layer(c, cam, 1, c => {
    const after = u >= 0, armR = S.throwArm(u), armL = u < -.18 ? mixA('down', [.9, -.6, 'open'], easeOut(prog(u, -.55, -.2))) : mixA([.9, -.6, 'open'], [1.3, .1, 'open'], easeOut(prog(u, -.18, .1)));
    const lean = u < -.18 ? lerp(0, -.1, easeOut(prog(u, -.55, -.2))) : lerp(-.1, .14, easeOut(prog(u, -.18, .15)));
    const expr = u < -.18 ? 'determined' : u < .25 ? 'haha' : 'happy';
    const tilt = u < -.18 ? 0 : u < 0 ? lerp(0, .5, prog(u, -.18, 0)) : .9;
    S.g(c, 'girl', GX, GY, GS, s, lt, X, [[-9, expr, 'down|down']], {p:{expr, armL, armR, lean, look:[.7, -.5], hold:GF.girlBowl1({t:X.t, fish:!after, water:after ? .3 : 1, tilt})}});
    if (u > -.2 && u < .08) P.motion(c, GX + 330, GY - 380, -1.2, 3, 170, 'rgba(255,255,255,.9)');
    // water spray leaving the bowl
    if (u >= 0 && u < .9){ const R = rng(6); for (let i = 0; i < 14; i++){ const a = -1.3 + R()*.9, v = 500 + R()*500, px = 745 + Math.cos(a)*v*u, py = 1030 + Math.sin(a)*v*u + 900*u*u, r = (8 + R()*16)*(1 - u*.6);
      c.beginPath(); c.ellipse(px, py, r*.8, r, a, 0, TAU); c.fillStyle = 'rgba(200,236,255,.95)'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); } }
    // the goldfish, tumbling up and away
    if (u >= 0){ P.fish(c, f.x, f.y, .5, X.t, {expr:u < .12 ? 'happy' : 'wow', rot:f.r + Math.sin(u*9)*.15, wag:16});
      if (u > .25) P.motion(c, f.x - 190, f.y + 120, -.9 + Math.PI, 3, 120, 'rgba(255,255,255,.85)'); }
  });
  c.restore();
  if (z > .15) speedLines(c, X.t, 540, 900, {n:30, inner:430, color:`rgba(255,255,255,${.55*clamp((z - .15)*3)})`});
};
T('gf_hook', (c, lt, s, X) => S.hook(c, lt, s, X, lt - .06), s => [[.04, 'whoosh', .5], [.36, 'pop', .35]]);

// ================================================================= 2 — "...into a lake." (wide: the goldfish arcs down and SPLASH)
T('gf_fly', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 2.42;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 40, 40, 1.06], [1.1, 30, 120, 1.12], [1.7, 30, 130, 1.14]], lt);
    const k = prog(gt, 1.25, hit), fx = lerp(-40, 790, k), fy = lerp(260, 1400, easeIn(k)*.85 + k*.15), fr = lerp(.2, 1.25, k);
    SET.lake(c, X.t, cam, {dockX:420, mid:c => {
      if (gt >= hit){ const u = (gt - hit)/.55; P.wsplash(c, 790, 1420, .9, u, {seed:4}); P.ripples(c, 790, 1430, 1.4, (gt - hit)/1.2, 3); } }});
    layer(c, cam, 1, c => {
      // the girl, small on the dock end, arms still out
      S.g(c, 'girl', 300, 1552, .8, s, lt, X, [[0, 'happy', 'fwd|fwd'], [hit + .1, 'haha', 'wave|wave']], {p:{hold:null}});
      if (gt < hit){ c.save(); c.globalAlpha = 1; P.fish(c, fx, fy, .38, X.t, {expr:'wow', rot:fr, wag:18}); c.restore(); P.motion(c, fx - 150, fy - 120, fr + Math.PI, 3, 110, 'rgba(255,255,255,.9)'); }
    });
  });
}, s => [[1.17, 'splash', .9], [1.2, 'pop', .3]]);

// ================================================================= 3 — "Set it free." (underwater: the fish rights itself and swims off, happy)
T('gf_free', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -80, 1.08], [1.1, 40, -20, 1.16]], lt);
  SET.under(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const k = easeOut(prog(lt, 0, .45)), fx = lerp(420, 600, k) + Math.max(0, lt - .45)*260, fy = lerp(-100, 820, k) + Math.sin(X.t*3)*14;
    P.bubbles(c, 430, 900, 900, X.t, 10, 1.2, 4);
    P.fish(c, fx, fy, .8, X.t, {expr:lt < .3 ? 'wow' : 'happy', rot:lerp(1.4, 0, k), wag:lt < .45 ? 20 : 9});
    if (gt > 3.5){ const hk = pop(gt, 3.5, .3); c.save(); c.translate(fx + 170, fy - 210 - (gt - 3.5)*60); c.scale(hk, hk); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 6; MAU.heart(c, 0, 0, 40); c.fill(); c.stroke(); c.restore(); }
    sparkles(c, X.t, [[fx - 220, fy - 120], [fx + 260, fy + 40], [fx - 60, fy + 180]], {size:26});
  });
}, s => [[.05, 'whoosh', .35], [.6, 'heart', .5]]);

// ================================================================= 4 — "Happy ending, right?" (golden hour on the dock: Mauricio thumbs up, the girl waves)
const dockEnd = (c, X, cam, o = {}) => SET.lake(c, X.t, cam, Object.assign({gold:1, dockX:780}, o));
T('gf_happy', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [4.76], () => {
    const cam = camAt([[0, 20, 230, 1.36], [1.33, 30, 210, 1.44]], lt);
    dockEnd(c, X, cam);
    layer(c, cam, 1, c => {
      S.mF(c, 330, 1556, 1.32, s, lt, X, [[4.0, 'happy', 'down|thumb', [.3, 0]], [4.42, 'laugh', 'thumb|thumb'], [4.76, 'wink', 'hips|point', [0, 0]]]);
      S.girl(c, 680, 1556, 1.2, s, lt, X, [[4.0, 'happy', 'down|wave', [.8, .2]], [4.5, 'haha', 'down|wave', [.8, .1]]], {p:{hold:GF.girlBowl({t:X.t, fish:false, water:.3, dy:30})}});
      sparkles(c, X.t, [[160, 820], [920, 760], [260, 1050], [880, 1120], [560, 520]], {size:30});
    });
    P.cbanner(c, 'THE END', 540, 330, prog(gt, 4.2, 4.45), {size:120, sub:'♥ ♥ ♥'});
  });
}, s => [[.1, 'sparkle', .6], [.72, 'pop', .5]]);

// ================================================================= 5 — "Wrong." (everything freezes grey; THE END drops; Mauricio's grin falls)
T('gf_wrong', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 5.44;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 30, 210, 1.44], [.8, 30, 200, 1.52]], lt);
    const XF = Object.assign({}, X, {t:gt < hit ? X.t : s.s + .06});
    c.save(); if (gt >= hit) c.filter = 'grayscale(1)';
    dockEnd(c, XF, cam);
    layer(c, cam, 1, c => { S.girl(c, 680, 1556, 1.2, s, lt, XF, [[0, 'haha', 'down|wave', [.8, .1]]], {p:{hold:GF.girlBowl({t:XF.t, fish:false, water:.3, dy:30})}}); });
    c.restore(); c.filter = 'none';
    layer(c, cam, 1, c => {
      S.mF(c, 330, 1556, 1.32, s, lt, X, [[5.3, 'wink', 'hips|point'], [hit, 'oops', 'down|down', [0, .3]], [5.75, 'sad', 'down|down']]);
    });
    const dk = easeIn(prog(gt, hit + .05, hit + .5)); c.save(); c.translate(0, dk*900); c.rotate(dk*.3); c.save(); if (gt >= hit) c.filter = 'grayscale(1)'; P.cbanner(c, 'THE END', 540, 330, 1, {size:120}); c.restore(); c.restore();
    stamp(c, 'WRONG.', 560, 700, prog(gt, hit, hit + .16), {color:'#D7261E', size:170, rot:-.14});
  });
}, s => [[.06, 'stamp', 1.1]]);

// ================================================================= 6 — "A few years later," (the lake spins through the seasons)
T('gf_later', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(lt, 0, 1.0);
  const cam = camAt([[0, 0, 120, 1.14], [1.05, 0, 60, 1.04]], lt);
  SET.lake(c, X.t + lt*6, cam, {seasonK:k*4, dockX:520, ducks:false, ice:clamp(1 - Math.abs(k*4 - 2)*1.5)});
  P.cbanner(c, 'A FEW YEARS LATER', 540, 560, prog(lt, .05, .3), {size:96});
  // a calendar shedding pages
  const R = rng(3); for (let i = 0; i < 8; i++){ const ph = (lt*1.8 + R()) % 1; c.save(); c.translate(140 + R()*800 + ph*120, 760 + ph*900); c.rotate(ph*5 + i); box(c, -50, -60, 100, 120, '#FFFDF5', 5, 6); c.fillStyle = '#E03131'; c.fillRect(-50, -60, 100, 30); c.restore(); }
}, s => [[0, 'whoosh', .45], [.3, 'twinkle', .35]]);

// ================================================================= 7 — "I went fishing in that same lake." (Mauricio in his rowboat casts his line)
const BX = 470, BY = 1590;
S.boatScene = function(c, lt, s, X, cam, o = {}){
  const gt = s.s + lt, bob = Math.sin(X.t*1.8)*8 + (o.jolt || 0), tilt = Math.sin(X.t*1.3)*.02 + (o.tilt || 0);
  SET.lake(c, X.t, cam, Object.assign({dock:false, green:o.green || 0, mid:c => {
    c.save(); c.translate(BX, BY + bob); c.rotate(tilt); c.translate(-BX, -BY);
    GF.boat.back(c, BX, BY, 1, X.t);
    o.who(c);
    GF.boat.front(c, BX, BY, 1, X.t, {water:o.green ? 'rgba(110,160,30,.6)' : 'rgba(40,120,200,.5)'});
    c.restore();
    if (o.after) o.after(c);
  }}, o.set || {}));
};
T('gf_fishing', (c, lt, s, X) => {
  const gt = s.s + lt, castT = 7.86, land = 8.3;
  const cam = camAt([[0, 60, 120, 1.0], [.9, 40, 260, 1.18], [2.05, 30, 300, 1.26]], lt);
  const ck = prog(gt, castT, land), lx = lerp(760, 960, ck), ly = lerp(1000, 1640, easeIn(ck)) - Math.sin(ck*Math.PI)*260;
  S.boatScene(c, lt, s, X, cam, {who:c => {
    const ang = gt < 7.6 ? -1.0 : gt < castT ? lerp(-1.0, -2.2, easeOut(prog(gt, 7.6, castT - .05))) : lerp(-2.2, -.5, easeOut(prog(gt, castT, castT + .25)));
    S.mFh(c, BX - 40, BY - 40, 1.18, s, lt, X, [[7.2, 'happy', 'down|rod', [.4, 0]], [7.6, 'determined', 'down|cast', [.5, -.5]], [castT, 'happy', 'down|rod', [.6, .2]], [8.5, 'laugh', 'hips|rod', [.3, 0]]],
      {p:{hold:GF.rod({ang, to:gt >= land ? [960, 1640] : null, mx:BX - 40, my:BY - 40, ms:1.18})}});
  }, after:c => {
    if (gt > castT && gt < land){ dot(c, lx, ly, 12, '#E03131', 5); }
    if (gt >= land){ const bb = Math.sin(X.t*4)*6; dot(c, 960, 1636 + bb, 14, '#FFFFFF', 5); c.save(); c.beginPath(); c.arc(960, 1636 + bb, 14, Math.PI, 0); c.closePath(); c.fillStyle = '#E03131'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore();
      P.ripples(c, 960, 1650, .8, (gt - land)/1.1, 3); }
    if (gt > 8.4) P.notes(c, 430, 900, X.t, 3);
  }});
}, s => [[.68, 'whoosh', .5], [1.12, 'pop', .4]]);

// ================================================================= 8 — "Something huge" (the rod bends, Mauricio gets yanked)
T('gf_tug', (c, lt, s, X) => {
  const gt = s.s + lt, yank = 9.5;
  S.frame(c, s, lt, X, [yank], () => {
    const yk = kick(gt, [yank], .8);
    const cam = camAt([[0, 40, 380, 1.5], [.4, 60, 360, 1.62], [1.1, 70, 360, 1.68]], lt);
    const pull = gt >= yank ? 1 : 0;
    S.boatScene(c, lt, s, X, cam, {jolt:yk*30, tilt:pull*.06 + yk*.05, who:c => {
      S.mFh(c, BX - 40, BY - 40, 1.18, s, lt, X, [[9.2, 'happy', 'hips|rod', [.4, 0]], [yank, 'shock', 'tugL|tug', [.8, .4]], [9.9, 'scream', 'tugL|tug', [.8, .5]]],
        {p:{hold:GF.rod({ang:pull ? -.35 : -.8, bend:pull ? .9 + Math.sin(X.t*30)*.08 : 0, to:[980, 1650], taut:pull, mx:BX - 40, my:BY - 40, ms:1.18}), lean:pull ? .12 + Math.sin(X.t*24)*.02 : 0, sweat:pull}});
    }, after:c => {
      if (pull){ P.wsplash(c, 980, 1650, .5, ((gt - yank)*1.6) % 1, {seed:Math.floor((gt - yank)*1.6) + 2}); P.ripples(c, 980, 1660, .9, ((gt - yank)*1.3) % 1, 3); }
      else { dot(c, 980, 1646 + Math.sin(X.t*4)*6, 14, '#E03131', 5); }
    }});
    layer(c, cam, 1, c => { if (pull) P.impact(c, 820, 900, prog(gt, yank, yank + .55), 'YANK!', {r:150, size:66, rot:.12}); });
  });
}, s => [[.25, 'hit', .5], [.3, 'splash', .5]]);

// ================================================================= 9 — "pulled my line." (underwater: a huge shadow takes the hook, then turns to us)
T('gf_shadow', (c, lt, s, X) => {
  const gt = s.s + lt, bite = 10.5;
  const cam = camAt([[0, 0, 0, 1.0], [.5, 0, 20, 1.06], [1.15, 0, 60, 1.28]], lt);
  SET.under(c, X.t, cam, {dark:.45, murk:.25, minnows:false});
  layer(c, cam, 1, c => {
    const hx = 560 + (gt > bite ? Math.sin(X.t*20)*20 : Math.sin(X.t*2)*10), hy = 760 + (gt > bite ? 40 : 0);
    line(c, [[hx, -300], [hx, hy]], 4, 'rgba(240,240,240,.9)');
    if (gt < bite + .05){ c.save(); c.translate(hx, hy); line(c, [[0, 0], [0, 40]], 6, '#ADB5BD'); c.beginPath(); c.arc(-14, 40, 14, 0, Math.PI); c.lineWidth = 6; c.strokeStyle = '#ADB5BD'; c.stroke(); c.restore(); }
    // the shadow glides in from the gloom, bites, then turns to face us
    const k = easeOut(prog(gt, 10.36, bite)), sx = lerp(-500, hx - 330, k), turn = ease(prog(gt, 10.9, 11.45));
    c.save(); c.translate(sx + 330, hy + 10); c.scale(lerp(1, .55, turn), 1); P.fish(c, -330 + 330*turn*0, 0, 1.25 + turn*.25, X.t, {dark:true, alpha:.92, chomp:gt > bite - .1 && gt < bite + .2 ? .8 : 0, wag:5}); c.restore();
    if (turn > 0){ glow(c, 560, hy - 40, 260*turn, 'rgba(255,214,60,.25)'); }
  });
  P.dark(c, .25);
}, s => [[.12, 'rumble', .3], [.14, 'pop', .3]]);
P.dark = P.dark || function(c, a){ c.fillStyle = `rgba(0,0,10,${a})`; c.fillRect(0, 0, W, H); };

// ================================================================= 10 — "Same little spot." (SPLASH: the fish bursts out; the white heart spot matches the old photo)
T('gf_spot', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [s.s + .02], () => {
    const cam = camAt([[0, 0, 60, 1.1], [.35, 0, 0, 1.0], [.5, -120, 20, 1.6, 0, 'snap'], [1.12, -120, 20, 1.7]], lt);
    SET.lake(c, X.t, cam, {dock:false, ducks:false, mid:c => { P.wsplash(c, 540, 1500, 1.6, lt/.7, {seed:7}); }});
    layer(c, cam, 1, c => {
      const up = easeOut(prog(lt, 0, .4)), fy = lerp(1700, 1040, up);
      P.fish(c, 540, fy, 1.5, X.t, {expr:'happy', rot:lerp(-.6, -.08, up), wag:10});
      // red circle around the heart spot
      const ck = prog(gt, 11.62, 12.0); if (ck > 0){ c.save(); c.translate(540 - 38*1.5*Math.cos(-.08) + 4, fy + 6*1.5 + 2); c.rotate(-.3); c.beginPath(); c.ellipse(0, 0, 70, 62, 0, -1.4, -1.4 + TAU*ck); c.lineWidth = 16; c.strokeStyle = '#E03131'; c.stroke(); c.restore(); }
    });
    // the old polaroid: tiny goldfish, same spot
    const pk = pop(gt, 11.75, .3); if (pk > 0){ c.save(); c.translate(810, 560); c.rotate(.08); c.scale(pk, pk); box(c, -170, -190, 340, 390, '#FFFFFF', 8, 8); box(c, -146, -166, 292, 270, '#8FD3F4', 6, 4); P.fish(c, 0, -30, .55, X.t, {expr:'happy', wag:10}); text(c, 'TINY!', 0, 150, 56, {font:FONT_T, weight:400, color:OL}); c.restore(); }
  });
}, s => [[0, 'splash', .9], [.2, 'whoosh', .3], [.25, 'ding', .7]]);

// ================================================================= 11 — "Her goldfish." (Mauricio holds the giant fish, stunned)
T('gf_hers', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [12.8], () => {
    const cam = camAt([[0, 40, 330, 1.5], [1.18, 40, 300, 1.6]], lt);
    S.boatScene(c, lt, s, X, cam, {who:c => {
      S.mFh(c, BX + 10, BY - 40, 1.2, s, lt, X, [[12.6, 'wow', 'hug|hug', [.2, .4]], [12.8, 'shock', 'hug|hug', [.3, .5]], [13.3, 'starstruck', 'hug|hug', [.2, .4]]],
        {p:{hold:(cc, {AL, AR}) => { const fx = (AL.hx + AR.hx)/2, fy = (AL.hy + AR.hy)/2 - 10; P.fish(cc, fx + 10, fy, .62, X.t, {expr:gt > 13.1 ? 'smug' : 'happy', wag:8}); }}});
    }});
    {
      P.cbanner(c, 'HER GOLDFISH!', 540, 330, prog(gt, 12.75, 13.0), {size:108});
      // the girl's photo pops by Mauricio
      const pk = pop(gt, 13.0, .3); if (pk > 0){ c.save(); c.translate(820, 760); c.rotate(-.08); c.scale(pk*.8, pk*.8); box(c, -150, -180, 300, 360, '#FFFFFF', 8, 8); box(c, -128, -158, 256, 250, '#FFE3EC', 6, 4);
        c.save(); c.beginPath(); c.rect(-128, -158, 256, 250); c.clip(); S.girl(c, 0, 210, .7, s, lt, X, [[0, 'happy', 'hold|hold']], {bowl:{s:.5}}); c.restore(); text(c, 'HERS', 0, 130, 50, {font:FONT_T, weight:400, color:OL}); c.restore(); }
    }
  });
}, s => [[.15, 'hit', .4], [.38, 'pop', .5]]);

// ================================================================= 12 — "Now the size of a football." (paper: fish = football)
T('gf_football', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [14.62], () => {
    const cam = camAt([[0, 0, 0, 1.08], [1.6, 0, 0, 1.0]], lt);
    SET.paper(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      const fk = easeBack(prog(gt, 13.86, 14.2)), bk = easeBack(prog(gt, 14.5, 14.8));
      P.fish(c, lerp(-300, 330, fk), 700, 1.15, X.t, {expr:gt > 14.7 ? 'smug' : 'happy', wag:8});
      P.football(c, lerp(1400, 760, bk), 1120, 1.3, -.08);
      if (bk > .9){ text(c, '=', 520, 1120, 200, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:22}); }
      S.mFh(c, 230, 1900, 1.45, s, lt, X, [[13.8, 'wow', 'down|pointHi', [.6, -.6]], [14.62, 'shock', 'cheer|cheer', [.4, -.4]]]);
      P.cbanner(c, 'FOOTBALL SIZE!', 540, 320, prog(gt, 14.64, 14.9), {size:110});
    });
  });
}, s => [[.05, 'whoosh', .45], [.7, 'whoosh', .4], [.85, 'boom', .35]]);

// ================================================================= 13 — "How?" (Mauricio in the boat, chin in hand)
T('gf_how', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [s.s + .05], () => {
    const cam = camAt([[0, 0, 200, 1.2], [.6, 0, 180, 1.28]], lt);
    SET.lake(c, X.t, cam, {dock:false});
    layer(c, cam, 1, c => { S.mBh(c, 540, 1180, 2.55, s, lt, X, [[15.4, 'think', 'chin', [-.4, -.6]], [15.7, 'confused', 'chin', [.4, -.6]]]); P.qmarks(c, 540, 860, X.t, 3); });
  });
}, s => [[0, 'pop', .5]]);

// ================================================================= 14 — "In a tank, a goldfish stays small." (the girl's room: the tiny bowl)
T('gf_tank', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 200, 1.0], [.9, 120, 260, 1.2], [2.25, 140, 280, 1.26]], lt);
  SET.room(c, X.t, cam, {});
  layer(c, cam, .8, c => { P.bowl(c, 860, 1160, .62, X.t, {fishS:1}); });
  layer(c, cam, 1, c => {
    S.girl(c, 420, 1760, 1.15, s, lt, X, [[16, 'happy', 'down|wave', [.8, -.3]], [17.2, 'haha', 'clap|clap', [.8, -.3]]]);
    S.mF(c, 1060, 1860, 1.3, s, lt, X, [[16.0, 'talk', 'down|down', [-.5, 0]], [16.8, 'happy', 'down|point', [-.7, .2]], [17.3, 'smug', 'hips|point', [-.4, 0]]], {p:{flip:true}});
    P.tag(c, 'SMALL', 760, 900, pop(gt, 17.4, .25), {t:X.t, size:70});
  });
}, s => [[.1, 'whoosh', .35], [1.4, 'pop', .5]]);

// ================================================================= 15 — "Less space, less food, dirty water." (close on the bowl, three hits)
T('gf_less', (c, lt, s, X) => {
  const gt = s.s + lt, b1 = 18.32, b2 = 19.12, b3 = 19.92;
  S.frame(c, s, lt, X, [b1, b2, b3], () => {
    const cam = camAt([[0, 0, 0, 1.0], [2.35, 0, 0, 1.08]], lt);
    SET.room(c, X.t, Object.assign({}, cam, {x:300, y:300, z:2.1}), {});
    c.fillStyle = 'rgba(40,20,60,.25)'; c.fillRect(0, 0, W, H);
    layer(c, cam, 1, c => {
      const sq = easeBack(prog(gt, b1, b1 + .25))*(1 - prog(gt, b2 - .1, b2 + .2)*.35), mk = easeOut(prog(gt, b3, b3 + .5));
      const flakeY = gt > b2 ? lerp(-60, 120, easeOut(prog(gt, b2, b2 + .7))) : -400;
      P.bowl(c, 540, 860, 2.6, X.t, {squeeze:sq*.7, murk:mk, fishExpr:gt > b3 ? 'sad' : gt > b2 ? 'sad' : gt > b1 ? 'scared' : 'happy', flakes:gt > b2 ? [[10, flakeY]] : []});
      const tags = [['LESS SPACE', b1, 300, 330], ['LESS FOOD', b2, 760, 480], ['DIRTY WATER', b3, 470, 1330]];
      tags.forEach(([w, at, x, y]) => { const k = pop(gt, at, .22); if (k > 0){ P.tag(c, w, x, y, k, {t:X.t, size:60, rot:x < 540 ? -.08 : .08}); c.save(); c.translate(x + (x < 540 ? -180 : 170), y - 6); c.scale(.32*k, .32*k); icon(c, 'cross', 0, 0, 1); c.restore(); } });
      S.mB(c, 850, 1700, 1.75, s, lt, X, [[18.3, 'nervous', 'idle', [-.6, -.4]], [19.12, 'sad', 'cheeks', [-.6, -.4]], [19.92, 'disgust', 'mouth', [-.6, -.3]]]);
    });
  });
}, s => [[.07, 'pop', .6], [.87, 'pop', .6], [1.67, 'pop', .6]]);

// ================================================================= 16 — "But a lake is an all-you-can-eat buffet," (underwater feast; Mauricio snorkels)
T('gf_buffet', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -60, 0, 1.12], [2.2, 40, 20, 1.2]], lt);
  SET.under(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    // food drifting into the fish's mouth: bugs, worms, plant bits
    const R = rng(4); for (let i = 0; i < 10; i++){ const ph = (X.t*.55 + i/10) % 1, fx = lerp(1300, 760, ph), fy = 760 + Math.sin(i*2.3)*260*(1 - ph) + Math.sin(X.t*3 + i)*14;
      if (ph > .95) continue; if (i % 3 === 0) P.bug(c, fx, fy, .5, X.t, {rot:Math.PI}); else if (i % 3 === 1){ line(c, [[fx, fy], [fx + 30, fy - 16], [fx + 60, fy], [fx + 90, fy - 14]], 14, OL); line(c, [[fx, fy], [fx + 30, fy - 16], [fx + 60, fy], [fx + 90, fy - 14]], 8, '#F783AC'); }
      else { c.save(); c.translate(fx, fy); c.rotate(X.t + i); c.beginPath(); c.ellipse(0, 0, 16, 34, 0, 0, TAU); c.fillStyle = '#51CF66'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); } }
    P.fish(c, 560, 780, 1.05, X.t, {expr:'chomp', bib:true, wag:9});
    S.mBm(c, 250, 1520, 1.7, s, lt, X, [[20.6, 'happy', 'thumbs', [.6, -.4]], [21.6, 'starstruck', 'thumbs', [.6, -.5]]]);
    P.bubbles(c, 420, 1250, 900, X.t, 6, 1, 7);
    P.cbanner(c, 'ALL YOU CAN EAT!', 540, 300, prog(gt, 21.6, 21.85), {size:104});
  });
}, s => [[.2, 'pop', .4], [1.0, 'pop', .4], [1.0, 'sparkle', .5]]);

// ================================================================= 17 — "so it just keeps growing." (S, M, L, XL! Mauricio's tape can't keep up)
T('gf_grow', (c, lt, s, X) => {
  const gt = s.s + lt, steps = [22.86, 23.24, 23.6, 23.95];
  S.frame(c, s, lt, X, steps, () => {
    const cam = camAt([[0, 0, 60, 1.18], [1.55, 0, 80, 1.0]], lt);
    SET.under(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      let sz = .45; const lab = ['S', 'M', 'L', 'XL!']; let li = -1;
      steps.forEach((t0, i) => { const k = easeBack(prog(gt, t0, t0 + .2)); sz += k*[.25, .3, .35, .4][i]; if (gt >= t0) li = i; });
      P.fish(c, 600, 820, sz, X.t, {expr:li >= 3 ? 'smug' : 'happy', wag:8});
      const fl = 600 + 170*sz + 30; P.tape(c, 300, 1180 + 0, Math.max(420, fl), 1180, X.t);
      if (li >= 0) P.tag(c, lab[li], 830, 380, pop(gt, steps[li], .2), {t:X.t, size:li === 3 ? 110 : 80, color:li === 3 ? '#E03131' : '#1C7ED6'});
      S.mBm(c, 230, 1560, 1.6, s, lt, X, [[22.8, 'happy', 'hold', [.7, -.2]], [23.4, 'wow', 'hold', [.8, -.3]], [23.9, 'shock', 'cheeks', [.8, -.4]]]);
    });
  });
}, s => [[.06, 'pop', .4], [.44, 'pop', .45], [.8, 'pop', .5], [1.15, 'boom', .35]]);

// ================================================================= 18 — "And it wasn't alone." (glowing eyes in the murk: a whole army of goldfish)
T('gf_alone', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 40, 1.35], [1.3, 0, 40, 1.0]], lt);
  SET.under(c, X.t, cam, {murk:.35, dark:.35, minnows:false});
  layer(c, cam, .85, c => {
    const R = rng(12); for (let i = 0; i < 26; i++){ const at = 24.5 + R()*.7, k = pop(gt, at, .25), x = -300 + R()*1700, y = 200 + R()*1300, sc = .2 + R()*.3;
      if (k <= 0) continue; c.save(); c.globalAlpha = k; P.fish(c, x + Math.sin(X.t + i)*20, y, sc*k, X.t + i, {dark:gt < 25.1, expr:'evil', flip:x > 540, wag:6}); c.restore(); }
  });
  layer(c, cam, 1, c => { P.fish(c, 560, 860, 1.3, X.t, {expr:gt > 24.9 ? 'evil' : 'smug', wag:7}); S.mBm(c, 830, 1640, 1.6, s, lt, X, [[24.4, 'wow', 'idle', [-.5, -.6]], [24.94, 'nervous', 'cheeks', [-.6, -.6]]], {p:{sweat:true}}); });
}, s => [[.3, 'sting', .45]]);
})();
