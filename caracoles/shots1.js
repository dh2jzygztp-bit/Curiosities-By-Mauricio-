'use strict';
// =====================================================================
//  CARACOLES — shot templates, part 1 (hook → "But there is a problem").
//  Same beat-for-beat sequence as ../goldfish/shots1.js.
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio narrates AND acts inside the scenes (never in a circle).
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA, SN = window.SN;
Object.assign(ARM, {hug:[.75, -2.05, 'open'], stop:[1.55, -1.25, 'open'], offer:[1.3, -.4, 'open'], cheek:[.62, -2.62, 'open'], wag:[2.5, -.5, 'point'], torch:[1.35, -.55, 'fist'], give:[1.7, -.55, 'open']});
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
// where the pink heart sits on P.snail(x, y, s) (not flipped)
S.heartAt = (x, y, s) => [x - 83.4*s, y - 90.9*s];
// darken everything except a round spotlight
S.spot = (c, x, y, r, a = .62) => { c.save(); c.fillStyle = `rgba(6,8,28,${a})`; c.beginPath(); c.rect(0, 0, W, H); c.arc(x, y, r, 0, TAU, true); c.fill('evenodd'); c.restore(); };

// ================================================================= THE HOOK: the girl flings the jar, the tiny snail shoots out, crash zoom onto it in mid-air.
// u = seconds since the snail left the jar (negative = the wind-up before). Shot 1 and the last shot (the loop) both use it.
const GX = 470, GY = 1560, GS = 1.45;
S.snailPath = u => ({x:745 + 380*u, y:1040 - 1480*u + 860*u*u, r:-.3 + Math.sin(u*6)*.38});
S.throwArm = u => u < -.18 ? mixA([.5, -1.3, 'fist'], [.12, .15, 'fist'], easeOut(prog(u, -.55, -.2)))
  : u < 0 ? mixA([.12, .15, 'fist'], [2.2, .2, 'open'], ease(prog(u, -.18, 0))) : mixA([2.2, .2, 'open'], [2.0, .05, 'open'], easeOut(prog(u, 0, .4)));
S.hook = function(c, lt, s, X, u){
  const z = ease(prog(u, .06, .55)), f = S.snailPath(Math.max(u, 0));
  const sh = shakeXY(X.t, 4 + 16*kick(u, [0], .4));
  const w0 = ease(prog(u, -.6, 0));
  const wide = {x:lerp(0, 40, w0), y:lerp(250, 230, w0), z:lerp(1.38, 1.46, w0)};
  // keep the snail's on-screen spot sliding smoothly from where it is in the wide shot to dead centre
  const zz = lerp(wide.z, 3.3, z), bx = f.x, by = f.y + 40 - 150*.3;
  const sx0 = 540 + (bx - 540 - wide.x)*wide.z, sy0 = 960 + (by - 960 - wide.y)*wide.z;
  const sx = lerp(sx0, 560, z), sy = lerp(sy0, 940, z);
  const cam = z > 0 ? {x:bx - 540 - (sx - 540)/zz, y:by - 960 - (sy - 960)/zz, z:zz, r:lerp(0, -.04, z)} : wide;
  c.save(); c.translate(sh[0], sh[1]);
  SET.garden(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const after = u >= 0, armR = S.throwArm(u), armL = u < -.18 ? mixA('down', [.9, -.6, 'open'], easeOut(prog(u, -.55, -.2))) : mixA([.9, -.6, 'open'], [1.3, .1, 'open'], easeOut(prog(u, -.18, .1)));
    const lean = u < -.18 ? lerp(0, -.1, easeOut(prog(u, -.55, -.2))) : lerp(-.1, .14, easeOut(prog(u, -.18, .15)));
    const expr = u < -.18 ? 'determined' : u < .25 ? 'haha' : 'happy';
    const tilt = u < -.18 ? 0 : u < 0 ? lerp(0, .6, prog(u, -.18, 0)) : 1.0;
    S.g(c, 'girl66', GX, GY, GS, s, lt, X, [[-9, expr, 'down|down']], {p:{expr, armL, armR, lean, look:[.7, -.5], hold:SN.girlJar1({t:X.t, snail:!after, tilt, s:.6})}});
    if (u > -.2 && u < .08) P.motion(c, GX + 330, GY - 380, -1.2, 3, 170, 'rgba(255,255,255,.9)');
    // soil + leaf bits flying out of the jar
    if (u >= 0 && u < .9){ const R = rng(6); for (let i = 0; i < 12; i++){ const a = -1.3 + R()*.9, v = 450 + R()*500, px = 745 + Math.cos(a)*v*u, py = 1030 + Math.sin(a)*v*u + 900*u*u, r = (7 + R()*12)*(1 - u*.6);
      c.save(); c.translate(px, py); c.rotate(u*8 + i); if (i % 3){ dot(c, 0, 0, r, '#6B4423', 4); } else { c.beginPath(); c.ellipse(0, 0, r*.7, r*1.6, 0, 0, TAU); c.fillStyle = '#51CF66'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); } c.restore(); } }
    // the tiny snail, tumbling up and away
    if (u >= 0){ P.snail(c, f.x, f.y + 40, .3, X.t, {expr:u < .12 ? 'happy' : 'wow', rot:f.r, noShadow:true, stalk:1.1});
      if (u > .25) P.motion(c, f.x - 190, f.y + 120, -.9 + Math.PI, 3, 120, 'rgba(255,255,255,.85)'); }
  });
  c.restore();
  if (z > .15) speedLines(c, X.t, 540, 900, {n:30, inner:430, color:`rgba(255,255,255,${.55*clamp((z - .15)*3)})`});
};
T('sn_hook', (c, lt, s, X) => S.hook(c, lt, s, X, lt - .06), s => [[.04, 'whoosh', .5], [.36, 'pop', .35]]);

// ================================================================= 2 — "pet snail in her garden." (wide: the snail arcs down, BOING on the lawn)
T('sn_fly', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 2.52;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, -10, 250, 1.3], [1.1, -10, 330, 1.38], [1.7, -10, 345, 1.42]], lt);
    const k = prog(gt, 1.3, hit), fx = lerp(-40, 760, k), fy = lerp(260, 1560, easeIn(k)*.85 + k*.15), fr = lerp(.3, 6.4, k);
    SET.garden(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      S.girl(c, 290, 1570, 1.0, s, lt, X, [[0, 'happy', 'fwd|fwd'], [hit + .1, 'haha', 'wave|wave']], {jar:{snail:false, lid:false, s:.5}});
      if (gt < hit){ P.snail(c, fx, fy, .26, X.t, {expr:'wow', rot:fr, noShadow:true}); P.motion(c, fx - 150, fy - 120, .8 + Math.PI, 3, 110, 'rgba(255,255,255,.9)'); }
      else { const u = gt - hit, bo = Math.abs(Math.sin(u*9))*Math.exp(-u*5)*90; P.dust(c, 760, 1570, .6, u/.7, 5, '#A07850'); P.snail(c, 760, 1560 - bo, .26, X.t, {expr:'happy', squash:bo < 8 ? .6*Math.exp(-u*6) : 0}); P.impact(c, 760, 1300, prog(gt, hit, hit + .5), 'BOING!', {r:130, size:58, rot:.1}); }
    });
  });
}, s => [[1.2, 'boing', .8], [1.22, 'pop', .3]]);

// ================================================================= 3 — "Set it free!" (snail height: it pops its eyes out and smiles)
T('sn_free', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 60, 1.1], [.82, 30, 20, 1.2]], lt);
  SET.macro(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const k = easeBack(prog(lt, .02, .4)), sq = Math.max(0, 1 - lt*4);
    P.snail(c, 470, 1500, 1.15, X.t, {expr:lt < .25 ? 'wow' : 'happy', stalk:lerp(.25, 1.05, k), squash:sq*.5, look:[.4, -.3]});
    if (gt > 3.34){ const hk = pop(gt, 3.34, .3); c.save(); c.translate(790, 760 - (gt - 3.34)*80); c.scale(hk, hk); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 6; MAU.heart(c, 0, 0, 46); c.fill(); c.stroke(); c.restore(); }
    sparkles(c, X.t, [[200, 900], [880, 1000], [640, 700], [300, 1250]], {size:28});
  });
}, s => [[.05, 'whoosh', .35], [.38, 'heart', .5]]);

// ================================================================= 4 — "Happy ending, right?" (golden hour: Mauricio thumbs up, the girl waves, THE END drops)
const goldYard = (c, X, cam, o = {}) => SET.garden(c, X.t, cam, Object.assign({gold:1, sprinkler:false}, o));
T('sn_happy', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [4.32], () => {
    const cam = camAt([[0, 20, 230, 1.36], [1.08, 30, 210, 1.44]], lt);
    goldYard(c, X, cam);
    layer(c, cam, 1, c => {
      S.mF(c, 300, 1560, 1.32, s, lt, X, [[3.8, 'happy', 'down|thumb', [.3, 0]], [4.1, 'laugh', 'thumb|thumb'], [4.32, 'wink', 'hips|point', [0, 0]]]);
      S.girl(c, 700, 1560, 1.2, s, lt, X, [[3.8, 'happy', 'down|wave', [.8, .2]], [4.2, 'haha', 'down|wave', [.8, .1]]], {jar:{snail:false, lid:true, s:.5}});
      P.snail(c, 520, 1700, .42, X.t, {expr:'happy', look:[-.3, -.2]});
      sparkles(c, X.t, [[160, 820], [920, 760], [260, 1050], [880, 1120], [560, 520]], {size:30});
    });
    P.cbanner(c, 'THE END', 540, 330, prog(gt, 3.95, 4.2), {size:120, sub:'♥ ♥ ♥'});
  });
}, s => [[.1, 'sparkle', .6], [.42, 'pop', .5]]);

// ================================================================= 5 — "Wrong." (everything freezes grey; THE END drops; Mauricio's grin falls)
T('sn_wrong', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 4.94;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 30, 210, 1.44], [.8, 30, 200, 1.52]], lt);
    const XF = Object.assign({}, X, {t:gt < hit ? X.t : s.s + .06});
    c.save(); if (gt >= hit) c.filter = 'grayscale(1)';
    goldYard(c, XF, cam);
    layer(c, cam, 1, c => { S.girl(c, 700, 1560, 1.2, s, lt, XF, [[0, 'haha', 'down|wave', [.8, .1]]], {jar:{snail:false, lid:true, s:.5, t:XF.t}}); P.snail(c, 520, 1700, .42, XF.t, {expr:'happy'}); });
    c.restore(); c.filter = 'none';
    layer(c, cam, 1, c => { S.mF(c, 300, 1560, 1.32, s, lt, X, [[4.8, 'wink', 'hips|point'], [hit, 'oops', 'down|down', [0, .3]], [5.25, 'sad', 'down|down']]); });
    const dk = easeIn(prog(gt, hit + .05, hit + .5)); c.save(); c.translate(0, dk*900); c.rotate(dk*.3); c.save(); if (gt >= hit) c.filter = 'grayscale(1)'; P.cbanner(c, 'THE END', 540, 330, 1, {size:120}); c.restore(); c.restore();
    stamp(c, 'WRONG.', 560, 700, prog(gt, hit, hit + .16), {color:'#D7261E', size:170, rot:-.14});
  });
}, s => [[.06, 'stamp', 1.1]]);

// ================================================================= 6 — "Seven years later," (the yard runs wild: days flicker, the calendar sheds pages)
T('sn_later', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(lt, 0, .88);
  const cam = camAt([[0, 0, 120, 1.14], [.88, 0, 60, 1.04]], lt);
  SET.garden(c, X.t + lt*6, cam, {overgrown:k, night:clamp(.5 - .5*Math.cos(lt*9))*.7, damage:k*.15, flamingos:true, sprinkler:false});
  P.cbanner(c, '7 YEARS LATER', 540, 520, prog(lt, .05, .3), {size:100});
  text(c, String(1966 + Math.min(7, Math.floor(k*7.99))), 540, 700, 130, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:20, rot:-.04});
  const R = rng(3); for (let i = 0; i < 8; i++){ const ph = (lt*1.8 + R()) % 1; c.save(); c.translate(140 + R()*800 + ph*120, 860 + ph*900); c.rotate(ph*5 + i); box(c, -50, -60, 100, 120, '#FFFDF5', 5, 6); c.fillStyle = '#E03131'; c.fillRect(-50, -60, 100, 30); c.restore(); }
}, s => [[0, 'whoosh', .45], [.3, 'twinkle', .35]]);

// ================================================================= 7 — "her neighbors called me." (the phone rings in the inspector's office; the panicked neighbor pops in)
T('sn_call', (c, lt, s, X) => {
  const gt = s.s + lt, pick = 6.74;
  const cam = camAt([[0, 0, 160, 1.1], [1.2, 40, 220, 1.2]], lt);
  SET.office(c, X.t, cam, {ring:gt < pick ? 1 : 0, handset:gt < pick, phoneX:820, who:c => {
    S.mBi(c, 520, 1120, 1.55, s, lt, X, [[6.5, 'calm', 'idle', [.6, .2]], [pick, 'wow', 'temple', [.6, -.2]], [7.0, 'shock', 'temple', [.7, -.4]]], {p:{sweat:gt > 7.0}});
    if (gt >= pick){ // the handset at his ear
      c.save(); c.translate(690, 1050); c.rotate(-.9); c.beginPath(); c.moveTo(-110, 0); c.quadraticCurveTo(0, -30, 110, 0); c.lineTo(118, 22); c.quadraticCurveTo(90, 30, 74, 10); c.quadraticCurveTo(0, -10, -74, 10); c.quadraticCurveTo(-90, 30, -118, 22); c.closePath(); c.fillStyle = '#E03131'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.restore();
      c.beginPath(); c.moveTo(640, 1130); c.bezierCurveTo(700, 1350, 900, 1300, 820, 1400); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  }});
  // comic panel: the neighbor lady at her window, a snail on her head
  const pk = easeBack(prog(gt, 6.9, 7.15));
  if (pk > 0){ c.save(); c.translate(780, 520); c.rotate(.05); c.scale(pk, pk);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-250, -230, 520, 480);
    box(c, -260, -240, 520, 480, '#1B2A4A', 10, 8);
    c.save(); c.beginPath(); c.rect(-255, -235, 510, 470); c.clip(); c.translate(-540, -960);
    SET.garden(c, X.t, {x:60, y:40, z:.6, r:0}, {night:1, overgrown:1, wallSnails:20});
    c.restore();
    c.save(); c.beginPath(); c.rect(-255, -235, 510, 470); c.clip(); c.translate(-20, 520);
    CAST.ball(c, 'lady73', 0, 0, 1.35, {t:X.t, expr:'ohno', armR:[2.4, -2.4, 'open'], armL:'up', talk:Math.abs(Math.sin(X.t*12)), shout:true});
    P.miniSnail(c, 10, -760, .9, X.t, {});
    c.restore();
    box(c, -260, -240, 520, 480, null, 10, 8);
    text(c, 'HELP!!', 130, -170, 80, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:14, rot:.1});
    c.restore(); }
}, s => [[.02, 'ding', .45], [.12, 'ding', .45], [.36, 'pop', .4], [.4, 'pop', .5]]);

// ================================================================= 8 — "Something huge crunched" (night: Mauricio's boot comes down. CRUNCH. A huge shape waits in the beam.)
T('sn_crunch', (c, lt, s, X) => {
  const gt = s.s + lt, step = 8.64;
  S.frame(c, s, lt, X, [step], () => {
    const cam = camAt([[0, -40, 330, 1.42], [1.3, 40, 380, 1.58]], lt);
    const mx = lerp(120, 400, easeOut(prog(gt, 7.76, step)));
    SET.garden(c, X.t, cam, {night:1, overgrown:1, damage:.3, wallSnails:16, sprinkler:false, flamingos:true, mid:c => {
      // the huge dark shape in the weeds, eyes switch on at "huge"
      const ek = prog(gt, 8.02, 8.3); glow(c, 900, 1330, 560, 'rgba(255,236,170,.34)'); P.snail(c, 900, 1520, 1.15, X.t, {dark:true, alpha:.95, stalk:lerp(.3, 1, ease(ek)), noShadow:true});
    }});
    layer(c, cam, 1, c => {
      S.mFi(c, mx, 1640, 1.28, s, lt, X, [[7.7, 'calm', 'down|torch', [.6, .2]], [8.02, 'wow', 'down|torch', [.8, 0]], [step, 'shock', 'up|torch', [.2, .8]]],
        {p:{walk:gt < step ? X.t*9 : 0, hold:SN.torch({ang:.32, len:1100}), kneeR:gt < step - .25 ? 0 : gt < step ? .9 : 0}});
      if (gt >= step){ const u = gt - step; for (let i = 0; i < 8; i++){ const a = -2.6 + i*.45, v = 260; c.save(); c.translate(mx + 50 + Math.cos(a)*v*u*1.6, 1630 + Math.sin(a)*v*u*1.6 + 600*u*u); c.rotate(u*10 + i); poly(c, [[-14, -10], [16, -6], [4, 14]], i % 2 ? '#C8702E' : '#F0A85C', 4); c.restore(); }
        P.impact(c, mx + 120, 1300, prog(gt, step, step + .5), 'CRUNCH!', {r:170, size:70, rot:-.1}); }
    });
  });
  c.fillStyle = 'rgba(5,8,30,.18)'; c.fillRect(0, 0, W, H);
}, s => [[.26, 'rumble', .3], [.88, 'snap', .8], [.9, 'hit', .45]]);

// ================================================================= 9 — "under my boot." (he looks down... and behind him, two glowing eyes rise)
T('sn_boot', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 300, 1.3], [1.14, 60, 260, 1.48]], lt);
  SET.garden(c, X.t, cam, {night:1, overgrown:1, damage:.3, wallSnails:16, sprinkler:false});
  layer(c, cam, 1, c => {
    const rise = easeOut(prog(gt, 9.3, 10.0));
    P.snail(c, 820, lerp(1900, 1620, rise), 1.55, X.t, {dark:true, alpha:.95, stalk:lerp(.4, 1.1, rise), noShadow:true, flip:true});
    S.mFi(c, 380, 1650, 1.35, s, lt, X, [[9.06, 'confused', 'down|torch', [.2, .9]], [9.44, 'oops', 'down|torch', [.3, .9]], [9.8, 'shock', 'cheek|torch', [.9, -.4]]], {p:{hold:SN.torch({ang:1.2, len:600}), kneeR:gt < 9.5 ? .7 : 0}});
    if (gt > 9.8) glow(c, 820, 1100, 300, 'rgba(255,214,60,.18)');
  });
  c.fillStyle = 'rgba(5,8,30,.15)'; c.fillRect(0, 0, W, H);
}, s => [[.05, 'whoosh', .3], [.5, 'drone', .35], [.74, 'sting', .5]]);

// ================================================================= 10 — "Same little snail." (the beam finds the PINK HEART on its shell; the old photo matches)
T('sn_same', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [s.s + .02], () => {
    const cam = camAt([[0, 0, 60, 1.25], [.3, 0, 0, 1.0], [.46, -160, 40, 1.45, 0, 'snap'], [1.06, -160, 40, 1.55]], lt);
    SET.macro(c, X.t, cam, {night:1, bugs:false});
    let hx = 0, hy = 0;
    layer(c, cam, 1, c => {
      P.snail(c, 560, 1560, 2.05, X.t, {expr:'happy', look:[.4, .1]});
      [hx, hy] = S.heartAt(560, 1560, 2.05);
      const ck = prog(gt, 10.62, 10.95); if (ck > 0){ c.save(); c.translate(hx, hy); c.beginPath(); c.ellipse(0, 0, 110, 96, 0, -1.4, -1.4 + TAU*ck); c.lineWidth = 18; c.strokeStyle = '#E03131'; c.stroke(); c.restore(); }
    });
    // flashlight spot on the heart (screen space)
    const z = cam.z, sx = W/2 + (hx - W/2 - cam.x)*z, sy = H/2 + (hy - H/2 - cam.y)*z;
    S.spot(c, sx, sy, 470, .26);
    // the old photo: tiny snail in the jar, same heart
    const pk = pop(gt, 10.8, .3); if (pk > 0){ c.save(); c.translate(820, 560); c.rotate(.08); c.scale(pk, pk); box(c, -170, -190, 340, 390, '#FFFFFF', 8, 8); box(c, -146, -166, 292, 270, '#FFE3EC', 6, 4);
      c.save(); c.beginPath(); c.rect(-146, -166, 292, 270); c.clip(); P.jar(c, 0, 96, .95, X.t, {lid:true}); c.restore(); text(c, 'TINY!', 0, 150, 56, {font:FONT_T, weight:400, color:OL}); c.restore(); }
  });
}, s => [[0, 'pop', .5], [.44, 'ding', .7]]);

// ================================================================= 11 — "Her snail." (Mauricio holds the giant snail, stunned)
T('sn_hers', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [11.44], () => {
    const cam = camAt([[0, 40, 330, 1.5], [.78, 40, 300, 1.6]], lt);
    SET.garden(c, X.t, cam, {night:1, overgrown:1, damage:.3, wallSnails:16, sprinkler:false});
    layer(c, cam, 1, c => {
      S.mFi(c, 470, 1640, 1.25, s, lt, X, [[11.2, 'wow', 'hug|hug', [.2, .4]], [11.44, 'shock', 'hug|hug', [.3, .5]], [11.75, 'starstruck', 'hug|hug', [.2, .4]]],
        {p:{hold:(cc, {AL, AR}) => { const fx = (AL.hx + AR.hx)/2, fy = (AL.hy + AR.hy)/2 + 70; P.snail(cc, fx - 20, fy, .62, X.t, {expr:gt > 11.6 ? 'smug' : 'happy', noShadow:true}); }}});
    });
    P.cbanner(c, 'HER SNAIL!', 540, 330, prog(gt, 11.4, 11.62), {size:112});
    const pk = pop(gt, 11.55, .3); if (pk > 0){ c.save(); c.translate(830, 760); c.rotate(-.08); c.scale(pk*.8, pk*.8); box(c, -150, -180, 300, 360, '#FFFFFF', 8, 8); box(c, -128, -158, 256, 250, '#FFE3EC', 6, 4);
      c.save(); c.beginPath(); c.rect(-128, -158, 256, 250); c.clip(); S.girl(c, 0, 210, .7, s, lt, X, [[0, 'happy', 'hold|hold']], {jar:{s:.5}}); c.restore(); text(c, 'HERS', 0, 130, 50, {font:FONT_T, weight:400, color:OL}); c.restore(); }
  });
}, s => [[.15, 'hit', .4], [.3, 'pop', .5]]);

// ================================================================= 12 — "Now eighteen thousand." (crash zoom OUT: the whole yard and house are crawling with snails)
T('sn_18000', (c, lt, s, X) => {
  const gt = s.s + lt, out = 12.24;
  S.frame(c, s, lt, X, [out, 12.82], () => {
    const cam = camAt([[0, 40, 360, 2.2], [out - s.s, 40, 360, 2.3], [out - s.s + .32, 40, 120, 1.0], [1.48, 40, 110, .97]], lt);
    const k = prog(gt, out, 13.0);
    SET.garden(c, X.t, cam, {night:1, overgrown:1, damage:.4, wallSnails:Math.floor(10 + 90*k), lawnSnails:190, snailK:gt, snailAt:out, snailSpread:.8, sprinkler:false});
    layer(c, cam, 1, c => {
      S.mFi(c, 470, 1640, 1.25, s, lt, X, [[12.0, 'starstruck', 'hug|hug', [.2, .4]], [out, 'shock', 'hug|hug', [-.4, -.6]], [12.9, 'scream', 'hug|hug', [-.6, -.6]]],
        {p:{hold:(cc, {AL, AR}) => { const fx = (AL.hx + AR.hx)/2, fy = (AL.hy + AR.hy)/2 + 70; P.snail(cc, fx - 20, fy, .62, X.t, {expr:'smug', noShadow:true}); }}});
      P.swarm(c, X.t, -200, 1700, 1500, 300, 40, {s:.75, seed:33, persp:true, k:gt, at:out + .1, spread:.7});
    });
    const n = 18000*easeOut(prog(gt, out, 12.9));
    if (gt > out){ P.counter(c, n, 540, 400, 210); text(c, 'SNAILS', 540, 560, 84, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14, rot:-.04}); }
  });
}, s => [[.2, 'boom', .45], [.3, 'tick', .3], [.5, 'tick', .3], [.66, 'tick', .3], [.8, 'ding', .55]]);

// ================================================================= 13 — "Each one as long as a banana." (paper: snail = banana)
T('sn_banana', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 14.78;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 0, 1.1], [2.0, 0, 0, 1.0]], lt);
    SET.paper(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      const fk = easeBack(prog(gt, 13.56, 13.95)), bk = easeBack(prog(gt, 14.5, 14.82));
      P.snail(c, lerp(-400, 470, fk), 860, 1.1, X.t, {expr:gt > hit ? 'smug' : 'happy'});
      P.tape(c, 180, 930, lerp(180, 1000, ease(prog(gt, 14.0, 14.5))), 930, X.t);
      P.banana(c, lerp(1500, 520, bk), 1180, 1.15, -.04);
      if (gt > hit + .05) text(c, '=', 540, 1050, 150, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:20});
      S.mFi(c, 200, 1900, 1.4, s, lt, X, [[13.5, 'wow', 'down|pointHi', [.6, -.6]], [hit, 'shock', 'cheer|cheer', [.4, -.4]]]);
    });
    P.cbanner(c, 'BANANA SIZE!', 540, 330, prog(gt, hit, hit + .25), {size:110});
  });
}, s => [[.05, 'whoosh', .45], [.98, 'whoosh', .4], [1.26, 'boom', .35]]);

// ================================================================= 14 — "How?" (Mauricio, chin in hand)
T('sn_how', (c, lt, s, X) => {
  S.frame(c, s, lt, X, [s.s + .05], () => {
    const cam = camAt([[0, 0, 200, 1.2], [.42, 0, 180, 1.28]], lt);
    SET.garden(c, X.t, cam, {});
    layer(c, cam, 1, c => { S.mBi(c, 540, 1180, 2.55, s, lt, X, [[15.4, 'think', 'chin', [-.4, -.6]], [15.7, 'confused', 'chin', [.4, -.6]]]); P.qmarks(c, 540, 860, X.t, 3); });
  });
}, s => [[0, 'pop', .5]]);

// ================================================================= 15 — "In Miami, nothing hunts them." (a bird swoops down, looks... and leaves)
T('sn_miami', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 120, 1.0], [1.58, 40, 220, 1.16]], lt);
  SET.garden(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    P.snail(c, 470, 1640, .95, X.t, {expr:gt > 16.9 ? 'smug' : 'happy', look:[.2, -.6]});
    // the bird: swoops in, hovers, turns away
    const bi = easeOut(prog(gt, 16.2, 16.75)), bo = easeIn(prog(gt, 17.0, 17.5)), bx = lerp(-200, 650, bi) + bo*700, by = lerp(400, 1050, bi) - bo*700;
    NP.bird(c, bx, by, 1.6, X.t*(gt > 16.75 && gt < 17.0 ? .3 : 1), '#5C7CFA');
    if (gt > 16.75 && gt < 17.1){ text(c, '?', bx + 40, by - 130, 90, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:14}); }
    S.mFi(c, 880, 1660, 1.2, s, lt, X, [[15.9, 'talk', 'down|point', [-.6, 0]], [16.78, 'smug', 'shrug|shrug', [-.5, -.2]]], {p:{flip:true}});
    P.tag(c, 'NOTHING HUNTS THEM', 540, 380, pop(gt, 16.9, .25), {t:X.t, size:66});
  });
}, s => [[0, 'whoosh', .35], [.3, 'whoosh', .35], [.96, 'pop', .45]]);

// ================================================================= 16 — "No cold, no enemies." (hot paper: two cards get crossed out)
T('sn_nocold', (c, lt, s, X) => {
  const gt = s.s + lt, b1 = 17.74, b2 = 18.36;
  S.frame(c, s, lt, X, [b1, b2], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.4, 0, 0, 1.06]], lt);
    SET.paper(c, X.t, cam, {bg:'#FFE3A3', ray:'rgba(255,140,40,.25)'});
    layer(c, cam, 1, c => {
      glow(c, 860, 300, 300, 'rgba(255,200,80,.6)'); dot(c, 860, 300, 100, '#FFD43B', 8);
      icon(c, 'thermometer', 180, 560, 1.4, X.t, {level:.95});
      const card = (x, y, at, draw, label) => { const k = pop(gt, at - .25, .25); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.rotate(x < 540 ? -.06 : .06); box(c, -190, -190, 380, 380, '#FFFFFF', 9, 26); draw(c);
        const sk = prog(gt, at, at + .18); if (sk > 0){ c.save(); c.scale(.72, .72); icon(c, 'cross', 0, -60, 1.6*easeBack(sk)); c.restore(); } text(c, label, 0, 150, 62, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:11}); c.restore(); };
      card(300, 1000, b1, c => { for (let i = 0; i < 6; i++){ c.save(); c.translate(0, -40); c.rotate(i*TAU/6); line(c, [[0, 0], [0, -100]], 18, OL); line(c, [[0, 0], [0, -100]], 10, '#74C0FC'); line(c, [[-26, -66], [0, -46], [26, -66]], 8, '#74C0FC'); c.restore(); } }, 'COLD');
      card(780, 1000, b2, c => { NP.bird(c, -10, -40, 2.2, X.t, '#495057'); }, 'ENEMIES');
      P.snail(c, 520, 1640, .8, X.t, {expr:'smug', look:[-.3, -.4]});
      S.mBi(c, 920, 1580, 1.3, s, lt, X, [[17.5, 'nervous', 'cheeks', [-.6, -.3]], [18.4, 'wow', 'shrug', [-.6, -.3]]], {p:{sweat:true}});
    });
  });
}, s => [[.22, 'stamp', .8], [.84, 'stamp', .8]]);

// ================================================================= 17 — "It's an all-you-can-eat buffet." (the yard is a feast; the snail wears a bib)
T('sn_buffet', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -60, 260, 1.3], [1.26, 30, 260, 1.36]], lt);
  SET.garden(c, X.t, cam, {sprinkler:false});
  layer(c, cam, 1, c => {
    // leaves and petals drifting into its mouth
    const R = rng(4); for (let i = 0; i < 10; i++){ const ph = (X.t*.55 + i/10) % 1, fx = lerp(1250, 800, ph), fy = 1250 + Math.sin(i*2.3)*220*(1 - ph) + Math.sin(X.t*3 + i)*14; if (ph > .95) continue;
      c.save(); c.translate(fx, fy); c.rotate(X.t + i); c.beginPath(); c.ellipse(0, 0, 18, 36, 0, 0, TAU); c.fillStyle = i % 3 ? '#51CF66' : '#FA5252'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); }
    P.snail(c, 470, 1640, 1.05, X.t, {expr:'chomp', bib:true});
    S.mBi(c, 880, 1660, 1.45, s, lt, X, [[18.9, 'happy', 'thumbs', [-.6, -.4]], [19.66, 'starstruck', 'thumbs', [-.6, -.5]]]);
  });
  P.cbanner(c, 'ALL YOU CAN EAT!', 540, 330, prog(gt, 19.6, 19.85), {size:104});
}, s => [[.2, 'pop', .4], [.74, 'pop', .4], [.74, 'sparkle', .5]]);

// ================================================================= 18 — "And they just keep growing." (S, M, L, XL! The tape can't keep up)
T('sn_grow', (c, lt, s, X) => {
  const gt = s.s + lt, steps = [20.32, 20.58, 20.84, 21.06];
  S.frame(c, s, lt, X, steps, () => {
    const cam = camAt([[0, 0, 60, 1.18], [1.58, 0, 80, 1.0]], lt);
    SET.macro(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      let sz = .4; const lab = ['S', 'M', 'L', 'XL!']; let li = -1;
      steps.forEach((t0, i) => { const k = easeBack(prog(gt, t0, t0 + .2)); sz += k*[.2, .22, .25, .3][i]; if (gt >= t0) li = i; });
      P.snail(c, 470, 1500, sz, X.t, {expr:li >= 3 ? 'smug' : 'happy'});
      P.tape(c, 160, 1560, Math.max(320, 470 + 270*sz), 1560, X.t);
      if (li >= 0) P.tag(c, lab[li], 820, 420, pop(gt, steps[li], .2), {t:X.t, size:li === 3 ? 110 : 80, color:li === 3 ? '#E03131' : '#1C7ED6'});
      S.mBi(c, 880, 1640, 1.4, s, lt, X, [[20.2, 'happy', 'idle', [-.7, -.2]], [20.6, 'wow', 'idle', [-.8, -.3]], [21.0, 'shock', 'cheeks', [-.8, -.4]]]);
    });
  });
}, s => [[.14, 'pop', .4], [.4, 'pop', .45], [.66, 'pop', .5], [.88, 'boom', .35]]);

// ================================================================= 19 — "But there is a problem." (red alarm light, Mauricio dead serious)
T('sn_problem', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 22.5;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 200, 1.18], [1.2, 0, 160, 1.34]], lt);
    SET.garden(c, X.t, cam, {night:.8, overgrown:1, damage:.3, wallSnails:30, sprinkler:false});
    const pulse = .5 + .5*Math.sin(X.t*9); c.fillStyle = `rgba(220,30,30,${.18 + .18*pulse})`; c.fillRect(0, 0, W, H);
    c.save(); c.translate(540, -40); c.rotate(X.t*3); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,80,60,.22)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-500, 1800); c.lineTo(500, 1800); c.closePath(); c.fill(); c.restore();
    layer(c, cam, 1, c => { S.mBi(c, 540, 1200, 2.5, s, lt, X, [[21.7, 'determined', 'idle', [0, 0]], [hit, 'angry', 'stop', [0, 0]]]); });
    slam(c, 'PROBLEM', 540, 330, prog(gt, hit, hit + .2), {t:X.t, color:'#FF6B6B', size:190});
  });
}, s => [[.05, 'sting', .45], [.74, 'boom', .4], [.76, 'alarm', .25]]);

// ================================================================= 20 — "Every snail is both male and female." (♂ and ♀ both land on its shell)
T('sn_both', (c, lt, s, X) => {
  const gt = s.s + lt, bm = 23.98, bf = 24.66, land = 24.95;
  S.frame(c, s, lt, X, [bm, bf], () => {
    const cam = camAt([[0, 0, 40, 1.08], [2.32, 0, 0, 1.0]], lt);
    SET.paper(c, X.t, cam, {bg:'#FFE8F0', ray:'rgba(255,120,170,.18)'});
    layer(c, cam, 1, c => {
      P.snail(c, 520, 1380, 1.2, X.t, {expr:gt > land ? 'love' : gt > bm ? 'wow' : 'happy', look:[.2, -.6]});
      const lk = ease(prog(gt, land, land + .3));
      const mk = easeBack(prog(gt, bm, bm + .3)); if (mk > 0) P.sexSign(c, lerp(lerp(-300, 260, mk), 410, lk), lerp(lerp(500, 560, mk), 1080, lk), lerp(1.1, .45, lk), false, '#339AF0');
      const fk = easeBack(prog(gt, bf, bf + .3)); if (fk > 0) P.sexSign(c, lerp(lerp(1400, 820, fk), 540, lk), lerp(lerp(500, 520, fk), 1000, lk), lerp(1.1, .45, lk), true, '#F06595');
      if (gt > land + .25){ P.tag(c, 'BOTH!', 540, 330, pop(gt, land + .25, .2), {t:X.t, size:100, color:'#E03131'}); sparkles(c, X.t, [[300, 900], [800, 800], [540, 700]], {size:30}); }
      S.mBi(c, 200, 1720, 1.2, s, lt, X, [[23.0, 'talk', 'idle', [.6, -.4]], [bm, 'confused', 'chin', [.6, -.4]], [land, 'wow', 'cheeks', [.6, -.4]]]);
    });
  });
}, s => [[1.02, 'pop', .5], [1.7, 'pop', .5], [2.0, 'twinkle', .45]]);
})();
