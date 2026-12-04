'use strict';
// =====================================================================
//  YAMAGUCHI — shot templates, part 2 (Nagasaki office → "Now you know!").
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM;
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
// boss desk (front, right side)
function bossDesk(c, x, y, t){ box(c, x - 260, y, 520, 50, '#6E4626', 9, 8); box(c, x - 240, y + 50, 480, 600, '#5C3B1E', 9); box(c, x - 200, y + 100, 400, 120, '#6E4626', 6, 8);
  box(c, x + 100, y - 80, 110, 80, '#3B3F4A', 6, 8); dot(c, x + 155, y - 100, 34, '#3B3F4A', 6); // telephone
  poly(c, [[x - 220, y + 2], [x - 20, y + 2], [x - 30, y - 26], [x - 210, y - 22]], '#FFFDF5', 5); box(c, x - 160, y - 46, 30, 46, '#2F5C4E', 5, 4); }
const OFFICE_PPL = [['clerk', -150, 'happy', 'down|tickle', 0], ['clerk2', 430, 'talk', 'down|down', 1], ['draft', 1010, 'think', 'chin|down', 2], ['clerk3', 1560, 'happy', 'down|fwd', 3]];

// ================================================================= 27 — "On August 9, covered in bandages," (calendar flips, he walks in)
T('ym_aug9', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 200, 1.0], [2.06, 40, 210, 1.06]], lt);
  SET.office(c, X.t, cam, {lookWin:false, pplExpr:gt > 37.9 ? 'shock' : null});
  layer(c, cam, 1, c => {
    const x = S.walkX(gt, 37.6, 38.6, 1300, 700), walking = gt > 37.6 && gt < 38.6;
    S.yama(c, x, 1900, 1.4, s, lt, X, [[36.8, 'calm', 'down|brief'], [38.6, 'happy', 'down|wave']], {band:true, case:true, walk:walking, p:{walk:walking ? X.t*9 : 0}});
    S.mF(c, 260, 1930, 1.35, s, lt, X, [[36.8, 'talk', 'down|sip'], [37.9, 'shock', 'down|sip', [.8, 0]]], {p:{hold:(cc, A) => P.teacup(cc, A.AR.hx + 4, A.AR.hy - 10, .5)}});
    // the calendar flips 6 → 9
    const flip = prog(gt, 36.9, 37.3), day = flip < .5 ? 6 : 9;
    c.save(); c.translate(540, 760); c.scale(1, Math.abs(Math.cos(flip*Math.PI)) || .02); P.calendar(c, 0, 0, 1.05, 1, 'AUG', day, 1945); c.restore();
    P.tag(c, 'BANDAGES', x + 230, 1060, prog(gt, 38.1, 38.3), {t:X.t, size:56});
  });
}, s => [[.1, 'whoosh', .6], [.3, 'pop', .7], [1.1, 'boing', .4]]);

// ================================================================= 28 — "he went back to work" (at his drafting board, Mauricio sips tea)
T('ym_back', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 200, 260, 1.25], [.84, 220, 270, 1.3]], lt);
  SET.office(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.yama(c, 620, 1900, 1.45, s, lt, X, [[38.86, 'determined', 'explain|brief', [.6, -.2]]], {band:true, case:true});
    c.save(); c.translate(900, 1600); c.rotate(-.05); poly(c, [[-200, -240], [200, -270], [220, 0], [-180, 20]], '#F2EAD8', 9); c.save(); NP.path(c, [[-200, -240], [200, -270], [220, 0], [-180, 20]]); c.clip(); c.fillStyle = '#2E5C9A'; c.fillRect(-180, -240, 380, 250);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-140, -40); c.lineTo(160, -60); c.lineTo(120, -10); c.lineTo(-110, 0); c.closePath(); c.stroke(); c.strokeRect(-40, -150, 80, 90); c.restore(); c.restore();
    S.mF(c, 1220, 1930, 1.3, s, lt, X, [[38.86, 'calm', 'down|sip', [-.8, 0]], [39.3, 'happy', 'thumb|sip', [-.8, 0]]], {p:{hold:(cc, A) => { P.teacup(cc, A.AR.hx + 4, A.AR.hy - 10, .5); P.steam(cc, A.AR.hx + 4, A.AR.hy - 60, .45, X.t, 2, .7); }}});
    P.cbanner(c, 'BACK TO WORK', 700, 600, prog(gt, 38.95, 39.2), {size:90});
  });
}, s => [[.1, 'pop', .6]]);

// ================================================================= 29 — "and told his boss everything." (big gestures, a bubble with the bomb)
T('ym_tell', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -40, 260, 1.12], [1.82, -20, 260, 1.18]], lt);
  SET.office(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.g(c, 'boss', 760, 1890, 1.4, s, lt, X, [[39.7, 'suspicious', 'down|chin', [-.6, 0]], [40.6, 'huh', 'hips|chin', [-.6, 0]]]);
    bossDesk(c, 760, 1520, X.t);
    S.yama(c, 300, 1900, 1.45, s, lt, X, [[39.7, 'talk', 'explain|explain', [.6, 0]], [40.2, 'wow', 'boom|boom', [.6, 0]], [40.8, 'ohno', 'explain|fwd', [.6, 0]]], {band:true, talk:X.talk(lt)});
    P.bubble(c, 340, 560, 420, 330, prog(gt, 40.15, 40.4), [-40, 230], c => { P.mushroom(c, -60, 120, .42, 1, X.t); text(c, '!!', 120, 0, 130, {font:FONT_T, weight:400, color:'#D7261E', stroke:OL, strokeW:12}); });
    MAU.mauFull(c, 1240, 1960, 1.1, {t:X.t, expr:'wow', armL:ARM.down, armR:ARM.sip, look:[-.8, 0], blink:X.blink(lt), talk:0, hold:(cc, A) => P.teacup(cc, A.AR.hx + 4, A.AR.hy - 10, .45)});
  });
}, s => [[.5, 'pop', .8]]);

// ================================================================= 30 — "His boss laughed." (close on the boss, the room laughs too)
T('ym_laugh', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [41.7], () => {
    const cam = camAt([[0, 120, 0, 1.5], [1.34, 140, -20, 1.6]], lt);
    SET.office(c, X.t, cam, {pplExpr:'laugh'});
    layer(c, cam, 1, c => {
      S.g(c, 'boss', 640, 2020, 2.1, s, lt, X, [[41.52, 'laugh', 'hips|hips']]);
      for (let i = 0; i < 4; i++){ const k = prog(gt, 41.65 + i*.18, 41.85 + i*.18); if (k > 0) text(c, 'HA', 330 + (i % 2)*620 + Math.sin(X.t*9 + i)*10, 420 + i*110, 110, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:14, rot:(i % 2 ? .2 : -.2), alpha:clamp(k*3)}); }
    });
  });
}, s => [[.15, 'boing', .6], [.4, 'crowd', .5]]);

// ================================================================= 31 — "One bomb destroyed a whole city?" (the boss doesn't buy it)
T('ym_onebomb', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 40, 260, 1.12], [1.84, 60, 260, 1.18]], lt);
  SET.office(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.g(c, 'boss', 760, 1890, 1.4, s, lt, X, [[42.86, 'smug', 'down|pointHi', [-.6, 0]], [43.6, 'haha', 'shrug|shrug', [-.6, 0]]], {talk:X.talk(lt)});
    bossDesk(c, 760, 1520, X.t);
    S.yama(c, 300, 1900, 1.45, s, lt, X, [[42.86, 'determined', 'down|down', [.6, 0]], [43.8, 'nope', 'fist|down', [.6, 0]]], {band:true});
    P.bubble(c, 700, 560, 560, 340, prog(gt, 42.95, 43.2), [80, 240], c => {
      FX.icon(c, 'bomb', -170, 0, .7, X.t); text(c, '=', -50, 0, 120, {font:FONT_T, weight:400, color:OL});
      for (let i = 0; i < 5; i++) box(c, 20 + i*42, 60 - (i*31 % 70) - 50, 38, 60 + (i*31 % 70), '#D8C3A5', 5);
      text(c, '?', 230, -10, 150, {font:FONT_T, weight:400, color:'#D7261E', stroke:OL, strokeW:12, alpha:clamp((gt - 43.6)*4)}); });
    MAU.mauFull(c, 1240, 1960, 1.1, {t:X.t, expr:'nervous', armL:ARM.down, armR:ARM.sip, look:[-.8, 0], blink:X.blink(lt), talk:0, hold:(cc, A) => P.teacup(cc, A.AR.hx + 4, A.AR.hy - 10, .45)});
  });
}, s => [[.1, 'pop', .8], [.8, 'boing', .4]]);

// ================================================================= 32 — "You're crazy!" (finger circling at the temple)
T('ym_crazy', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [44.95], () => {
    const cam = camAt([[0, 130, 60, 1.5], [1.1, 140, 50, 1.56]], lt);
    SET.office(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      const circ = Math.sin(X.t*14)*.15;
      S.g(c, 'boss', 640, 2020, 2.1, s, lt, X, [[44.7, 'angry', 'hips|temple']], {talk:X.talk(lt), p:{armR:[ARM.temple[0] + circ, ARM.temple[1] - circ, 'point'], shake:.3}});
      for (let i = 0; i < 3; i++){ const a = X.t*6 + i*TAU/3; c.save(); c.translate(860 + Math.cos(a)*80, 660 + Math.sin(a)*30); c.fillStyle = '#FFE14D'; c.strokeStyle = OL; c.lineWidth = 5; MAU.star(c, 0, 0, 24, 10); c.fill(); c.stroke(); c.restore(); }
      slam(c, 'CRAZY!', 540, 330, prog(gt, 44.85, 45.05), {size:190});
    });
  });
}, s => [[.25, 'hit', .9], [.3, 'boing', .5]]);

// ================================================================= 33 — "And right then," (the teacup trembles; the window starts to glow)
T('ym_cup', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(gt, 45.8, 46.88);
  const cam = camAt([[0, 40, 560, 1.7], [1.08, 40, 590, 1.9]], lt);
  SET.office(c, X.t, cam, {white:k*.25, workers:false});
  layer(c, cam, 1, c => {
    S.desk(c, 560, 1660, 980, X.t);
    const tr = Math.sin(X.t*50)*k*.04;
    P.teacup(c, 600, 1660, 1.9, tr);
    // ripples in the tea
    for (let i = 0; i < 3; i++){ const r = ((X.t*1.2 + i/3) % 1); c.save(); c.translate(600 + tr*600, 1535); c.scale(1, .22); c.globalAlpha = (1 - r)*k; c.beginPath(); c.arc(0, 0, 10 + r*70, 0, TAU); c.lineWidth = 10; c.strokeStyle = '#D9A66B'; c.stroke(); c.restore(); }
    P.steam(c, 600, 1510, 1.4, X.t, 3, .6*(1 - k));
  });
}, s => [[.1, 'rumble', .4]]);

// ================================================================= 34 — "the window turned WHITE." (everyone turns; full white)
T('ym_white', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(gt, 46.9, 47.76);
  const cam = camAt([[0, 0, 160, 1.0], [.88, 0, 80, 1.25]], lt);
  SET.office(c, X.t, cam, {white:easeIn(k), lookWin:true, pplExpr:k > .5 ? 'shock' : 'wow'});
  layer(c, cam, 1, c => {
    S.yama(c, 260, 1900, 1.3, s, lt, X, [[46.88, 'wow', 'down|down', [.3, -.6]]], {band:true, p:{flip:true}});
    S.g(c, 'boss', 860, 1890, 1.3, s, lt, X, [[46.88, 'wow', 'down|down', [-.3, -.6]]], {p:{flip:true}});
    MAU.mauFull(c, 560, 2040, 1.2, {t:X.t, expr:'shock', armL:ARM.down, armR:ARM.cup, look:[0, -.9], blink:false, talk:X.talk(lt), flip:true, hold:(cc, A) => P.teacup(cc, A.AR.hx + 4, A.AR.hy - 10, .5)});
  });
  P.white(c, easeIn(k)*.9);
}, s => [[.1, 'rumble', .7], [.6, 'whoosh', .5]]);

// ================================================================= 35 — the spill again (the hook, now we know where we are)
T('ym_spill2', (c, lt, s, X) => S.spill(c, lt, s, X, lt), s => [[0, 'boom', 1.2], [.02, 'hit', .8], [.28, 'splash', 1], [.34, 'sizzle', .5]]);

// ================================================================= 36 — "Same flash." (split: Hiroshima above, Nagasaki below)
T('ym_same', (c, lt, s, X) => {
  const gt = s.s + lt;
  for (const [y0, which] of [[0, 'hiro'], [960, 'naga']]){
    c.save(); c.beginPath(); c.rect(0, y0, W, 960); c.clip(); c.translate(0, y0 - 480);
    const cam = camAt([[0, 0, 200, .9]], 0);
    if (which === 'hiro'){ SET.street(c, X.t, cam, {tram:false, bike:false, flash:.4, fx:900, fy:300}); }
    else { SET.office(c, X.t, cam, {white:.5, lookWin:true, pplExpr:'shock'}); }
    c.restore();
    P.cbanner(c, which === 'hiro' ? 'AUG 6 · HIROSHIMA' : 'AUG 9 · NAGASAKI', 540, y0 + 140, prog(gt, 48.75 + (which === 'naga' ? .2 : 0), 49.0 + (which === 'naga' ? .2 : 0)), {size:64});
  }
  line(c, [[0, 960], [W, 960]], 16);
  stamp(c, 'SAME', 540, 960, prog(gt, 48.8, 49.0), {color:'#D7261E', size:170, rot:-.12});
  S.mB(c, 900, 2120, 1.0, s, lt, X, [[48.7, 'shock', 'cheeks']]);
}, s => [[.1, 'stamp', 1], [.12, 'boom', .5]]);

// ================================================================= 37 — "Same distance." (two maps, two tape measures)
T('ym_samedist', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.0], [.94, 0, 0, 1.04]], lt);
  SET.paper(c, X.t, cam, {});
  for (const [y, name, at] of [[520, 'HIROSHIMA', 49.72], [1240, 'NAGASAKI', 49.95]]){
    box(c, 90, y - 260, 900, 520, '#F7EBCF', 10, 18);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) box(c, 120 + i*106, y - 230 + j*118, 86, 96, ['#E6D3AC', '#DCC8A0', '#EADBBB'][(i + j) % 3], 3, 6);
    for (let r = 3; r >= 1; r--) dot(c, 220, y + 60, r*36, r % 2 ? '#FF8787' : '#FFE3E3', 5);
    S.yama(c, 840, y + 200, .42, s, lt, X, [[49.7, 'wow', 'down|down']], {band:name === 'NAGASAKI'});
    P.ruler(c, 220, y + 160, 800, prog(gt, at, at + .5), '3 KM', {size:70});
    text(c, name, 300, y - 200, 54, {font:FONT_T, weight:400, color:'#D7261E', stroke:'#FFFDF5', strokeW:10});
  }
  S.mF(c, 900, 2160, .95, s, lt, X, [[49.7, 'wow', 'down|pointHi', [-.5, -.8]]]);
}, s => [[.1, 'whoosh', .5], [.35, 'whoosh', .5], [.6, 'ding', .6]]);

// ================================================================= 38 — "Three kilometers." (the number slams twice)
T('ym_km2', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [50.75, 51.0], () => {
    const cam = camAt([[0, 0, 60, 1.05], [1.02, 0, 60, 1.12]], lt);
    SET.paper(c, X.t, cam, {col:'#F3DDB0'});
    burst(c, 540, 760, 520 + Math.sin(X.t*8)*12, {color:'#FFE14D', spikes:18, seed:4});
    slam(c, '3 KM', 540, 640, prog(gt, 50.72, 50.95), {size:260, color:'#FFFFFF'});
    slam(c, 'AGAIN', 540, 900, prog(gt, 51.0, 51.2), {size:150, color:'#D7261E'});
    S.mF(c, 540, 2040, 1.3, s, lt, X, [[50.64, 'shock', 'up|up'], [51.1, 'scream', 'cheek|cheek']]);
  });
}, s => [[.08, 'boom', .8], [.36, 'hit', .9]]);

// ================================================================= 39 — "And he survived." (dust settles; he gets up)
T('ym_survived', (c, lt, s, X) => {
  const gt = s.s + lt, up = easeBack(prog(gt, 51.9, 52.4));
  const cam = camAt([[0, 0, 220, 1.08], [1.32, 20, 230, 1.14]], lt);
  SET.office(c, X.t, cam, {wreck:1, white:.08, workers:false});
  layer(c, cam, 1, c => {
    S.yama(c, 380, 1900 + (1 - up)*520, 1.45, s, lt, X, [[51.66, 'dizzy', 'down|down'], [52.2, 'wow', 'down|wave']], {band:true});
    // overturned desk in front
    c.save(); c.translate(380, 1640); c.rotate(-.08); box(c, -330, 0, 660, 60, '#9C6A3D', 9, 10); box(c, -300, 60, 600, 500, '#7A4E2D', 9); c.restore();
    for (let i = 0; i < 6; i++){ const R = rng(i + 50), a = prog(gt, 51.7, 52.9); c.globalAlpha = 1 - a; dot(c, 200 + R()*500, 1500 - a*300 - R()*200, 40 + R()*50 + a*60, '#E9DCC4', 0); c.globalAlpha = 1; }
    // Mauricio pops up from behind his desk with only the cup handle left
    const mu = easeBack(prog(gt, 52.3, 52.6));
    MAU.mauFull(c, 900, 2160 + (1 - mu)*600, 1.25, {t:X.t, expr:'dizzy', armL:ARM.down, armR:ARM.up, blink:X.blink(lt), talk:X.talk(lt), hold:(cc, A) => { cc.save(); cc.translate(A.AR.hx + 10, A.AR.hy - 30); cc.beginPath(); cc.arc(0, 0, 22, -1.2, 1.6); cc.lineWidth = 16; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 8; cc.strokeStyle = '#EAF4F0'; cc.stroke(); cc.restore(); }});
    box(c, 640, 1660, 560, 600, '#7A4E2D', 9, 8);
    P.tag(c, 'ALIVE!', 380, 820, prog(gt, 52.3, 52.5), {t:X.t, size:72, color:'#2F9E44'});
  });
}, s => [[.6, 'boing', .7], [.95, 'pop', .6]]);

// ================================================================= 40 — "AGAIN!"
T('ym_again', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [53.04], () => {
    FX.bg(c, X.t, {type:'sunburst', a:'#FFD43B', b:'#FFB703'});
    S.yama(c, 340, 1960, 1.55, s, lt, X, [[52.98, 'starstruck', 'cheer|cheerL']], {band:true});
    MAU.mauFull(c, 800, 1980, 1.4, {t:X.t, expr:'shock', armL:ARM.cheek, armR:ARM.cheek, talk:X.talk(lt), blink:false, shake:.6});
    slam(c, 'AGAIN!', 540, 520, prog(gt, 53.0, 53.2), {size:230});
    FX.sparkles(c, X.t, [[180, 900], [900, 780], [560, 1100], [260, 700]]);
  }, {punch:.14});
}, s => [[.05, 'boom', 1], [.1, 'sparkle', .7]]);

// ================================================================= 41 — "And the weirdest twist?"
T('ym_twist', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 140, 1.3], [1.18, 0, 130, 1.36]], lt);
  SET.lab(c, X.t, cam);
  S.mB(c, 540, 1300, 2.1, s, lt, X, [[53.72, 'evil', 'scheme'], [54.36, 'smug', 'pointCam']]);
  P.cbanner(c, 'PLOT TWIST', 540, 380, prog(gt, 54.3, 54.55), {size:120});
  FX.sparkles(c, X.t, [[200, 700], [880, 620], [860, 1000]]);
}, s => [[.6, 'sting', .8]]);

// ================================================================= 42 — "More than 160 people" (counter + crowd fills up)
function people(c, n, t, o = {}){
  const cols = 12, R = rng(7);
  for (let i = 0; i < n; i++){ if (o.only != null && i !== o.only){ R(); continue; } const col = i % cols, row = Math.floor(i/cols), x = 90 + col*82 + (row % 2)*30, y = 760 + row*92, k = o.pop ? clamp(o.pop - i*.006) : 1;
    if (k <= 0) continue; const hl = o.hl === i, dim = o.dim && !hl;
    c.save(); c.translate(x, y + Math.sin(t*3 + i)*3); c.scale(easeBack(k)*.9, easeBack(k)*.9); c.globalAlpha = dim ? .25 : 1;
    box(c, -30, 6, 60, 52, ['#7C8C6E', '#8DA3B8', '#B98B5E', '#C8B88A', '#5E8CB8', '#D9A441'][i % 6], 5, 16);
    dot(c, 0, -20, 30, '#FFFFFF', 5); dot(c, -10, -22, 4, OL, 0); dot(c, 10, -22, 4, OL, 0); c.beginPath(); c.arc(0, -14, 9, .2, Math.PI - .2); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
    c.fillStyle = R() > .3 ? '#1E1612' : '#E3DED5'; c.beginPath(); c.arc(0, -24, 30, Math.PI*1.05, Math.PI*1.95); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
    if (o.badges && k >= 1) { dot(c, 24, -40, 16, '#D7261E', 4); text(c, '2', 24, -39, 22, {font:FONT_T, weight:400, color:'#FFFFFF'}); }
    c.restore(); }
}
T('ym_count', (c, lt, s, X) => {
  const gt = s.s + lt, n = Math.round(160*easeOut(prog(gt, 55.0, 56.3)));
  const cam = camAt([[0, 0, 0, 1.0], [1.8, 0, 0, 1.04]], lt);
  SET.paper(c, X.t, cam, {});
  people(c, n, X.t, {});
  text(c, (n >= 160 ? '160+' : String(n)), 540, 420, 260, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:26});
  P.cbanner(c, 'PEOPLE', 540, 600, prog(gt, 56.0, 56.25), {size:80});
  S.mF(c, 900, 2160, .95, s, lt, X, [[54.9, 'wow', 'down|pointHi', [-.6, -.8]]]);
}, s => { const ev = []; for (let x = .1; x < 1.4; x += .08) ev.push([x, 'tick', .35]); ev.push([1.4, 'ding', .8]); return ev; });

// ================================================================= 43 — "may have survived both bombs," (×2 badges)
T('ym_both', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.04], [1.68, 0, 0, 1.08]], lt);
  SET.paper(c, X.t, cam, {});
  people(c, 160, X.t, {badges:true});
  for (const [x, at] of [[330, 56.8], [750, 57.1]]) P.mushroom(c, x, 600, .5, prog(gt, at, at + .5), X.t, {seed:x});
  P.cbanner(c, 'BOTH BOMBS', 540, 220, prog(gt, 57.6, 57.85), {size:100});
  S.mF(c, 900, 2160, .95, s, lt, X, [[56.7, 'think', 'down|chin', [-.6, -.8]]]);
}, s => [[.1, 'boom', .4], [.4, 'boom', .4], [.9, 'stamp', .7]]);

// ================================================================= 44 — "but Japan officially recognized" (the official record)
T('ym_japan', (c, lt, s, X) => {
  const gt = s.s + lt, st = 59.62;
  S.frame(c, s, lt, X, [st], () => {
    const cam = camAt([[0, 0, 120, 1.0], [1.72, 0, 100, 1.06]], lt);
    SET.office(c, X.t, cam, {workers:false, day:9});
    layer(c, cam, 1, c => {
      // the record card
      c.save(); c.translate(540, 900); c.rotate(-.03); box(c, -380, -360, 760, 720, '#FFFDF5', 10, 26);
      c.save(); c.beginPath(); c.roundRect(-380, -360, 760, 720, 26); c.clip(); c.fillStyle = '#D7261E'; c.fillRect(-380, -360, 760, 120); c.restore(); line(c, [[-380, -240], [380, -240]], 10);
      text(c, 'OFFICIAL RECORD', 0, -296, 66, {font:FONT_T, weight:400, color:'#FFFFFF'});
      box(c, -340, -200, 240, 270, '#DCEBEE', 8, 10); c.save(); c.beginPath(); c.rect(-340, -200, 240, 270); c.clip(); CAST.ball(c, 'yamaOld', -220, 300, .8, {t:X.t, expr:'happy', noShadow:true}); c.restore();
      text(c, 'T. YAMAGUCHI', -60, -150, 56, {font:FONT_T, weight:400, color:OL, align:'left'});
      text(c, 'HIROSHIMA ✓', -60, -60, 48, {font:FONT_T, weight:400, color:'#2F7D55', align:'left', alpha:clamp((gt - 58.7)*4)});
      text(c, 'NAGASAKI ✓', -60, 10, 48, {font:FONT_T, weight:400, color:'#2F7D55', align:'left', alpha:clamp((gt - 59.0)*4)});
      for (let i = 0; i < 3; i++) line(c, [[-330, 150 + i*60], [330 - i*60, 150 + i*60]], 10, '#CED4DA');
      c.restore();
      stamp(c, 'RECOGNIZED', 600, 1180, prog(gt, st, st + .18), {color:'#D7261E', size:96, rot:-.15});
      P.tag(c, '2009', 230, 520, prog(gt, 59.8, 60.0), {t:X.t, size:72});
      S.g(c, 'porter', 200, 1960, 1.2, s, lt, X, [[58.38, 'calm', 'down|down', [.6, -.3]], [st - .2, 'determined', 'down|up', [.6, -.3]], [st, 'happy', 'down|fwd', [.6, -.3]]]);
      S.mF(c, 920, 1980, 1.1, s, lt, X, [[58.38, 'talk', 'down|point', [-.6, -.3]], [st, 'wow', 'down|thumb', [-.6, -.3]]]);
    });
  });
}, s => [[.1, 'whoosh', .5], [1.24, 'stamp', 1.2]]);

// ================================================================= 45 — "only one." (one spotlight in the crowd)
T('ym_onlyone', (c, lt, s, X) => {
  const gt = s.s + lt, hl = 77, k = prog(gt, 60.15, 60.45);
  SET.paper(c, X.t, camAt([[0, 0, 0, 1.04]], 0), {});
  people(c, 160, X.t, {dim:k > 0, hl});
  c.save(); c.fillStyle = `rgba(20,15,10,${.55*k})`; c.fillRect(0, 0, W, H);
  const x = 90 + (hl % 12)*82 + (Math.floor(hl/12) % 2)*30, y = 760 + Math.floor(hl/12)*92;
  c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, x, -200, x, y + 80, [[0, `rgba(255,240,180,${.5*k})`], [1, `rgba(255,240,180,${.2*k})`]]); c.beginPath(); c.moveTo(x - 30, -200); c.lineTo(x + 30, -200); c.lineTo(x + 110, y + 80); c.lineTo(x - 110, y + 80); c.closePath(); c.fill(); c.restore();
  c.save(); c.translate(x, y); c.scale(1 + k*.6, 1 + k*.6); c.translate(-x, -y); people(c, 160, X.t, {only:hl}); c.restore();
  P.cbanner(c, 'ONLY ONE', 540, 360, prog(gt, 60.2, 60.45), {size:130});
}, s => [[.1, 'ding', .8]]);

// ================================================================= 46 — "HIM." (old Yamaguchi, warm close-up)
T('ym_him', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [61.28], () => {
    const cam = camAt([[0, 0, 120, 1.6], [.44, 0, 110, 1.66]], lt);
    SET.hall(c, X.t, cam, {cranes:true});
    layer(c, cam, 1, c => S.yama(c, 540, 2060, 2.2, s, lt, X, [[61.22, 'relief', 'down|wave']], {old:true}));
    slam(c, 'HIM.', 540, 360, prog(gt, 61.26, 61.42), {size:200});
  });
}, s => [[.05, 'hit', .9]]);

// ================================================================= 47 — "He spent the rest of his life" (speaking at the podium; Mauricio in the audience)
function podium(c, x, y){ poly(c, [[x - 150, y], [x + 150, y], [x + 120, y + 380], [x - 120, y + 380]], '#8A5A33', 9); box(c, x - 170, y - 24, 340, 40, '#6E4626', 8, 8); dot(c, x, y + 160, 50, '#E9C46A', 7); line(c, [[x + 40, y - 24], [x + 90, y - 150]], 8); box(c, x + 76, y - 186, 30, 44, '#3B3F4A', 5, 10); }
T('ym_hall', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 200, 1.05], [1.16, 0, 210, 1.1]], lt);
  SET.hall(c, X.t, cam, {});
  layer(c, cam, .8, c => { S.yama(c, 540, 1640, 1.1, s, lt, X, [[61.66, 'talk', 'down|explain']], {old:true, talk:.0}); podium(c, 540, 1260); });
  layer(c, cam, 1.15, c => {
    NP.crowdBack(c, X.t, 1700, 7, 4, {s:1.05});
    MAU.mauFull(c, 860, 2320, 1.2, {t:X.t, expr:'happy', armL:ARM.down, armR:ARM.down, look:[-.4, -.7], blink:X.blink(lt), talk:X.talk(lt), clap:true});
  });
  P.cbanner(c, 'HIS WHOLE LIFE', 540, 300, prog(gt, 62.2, 62.45), {size:96});
}, s => [[.1, 'crowd', .5]]);

// ================================================================= 48 — "warning the world about these bombs," (crossed-out bomb, paper cranes)
T('ym_cranes', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 120, 1.25], [1.8, 0, 110, 1.32]], lt);
  SET.hall(c, X.t, cam, {});
  layer(c, cam, .9, c => { S.yama(c, 540, 1780, 1.5, s, lt, X, [[62.82, 'determined', 'stop|down'], [63.6, 'talk', 'stop|explain']], {old:true}); podium(c, 540, 1300); });
  // the sign: a bomb crossed out
  const k = prog(gt, 63.0, 63.3);
  if (k > 0){ c.save(); c.translate(540, 560); c.scale(easeBack(k), easeBack(k)); dot(c, 0, 0, 190, '#FFFFFF', 12); FX.icon(c, 'bomb', 0, 0, 1.1, X.t); line(c, [[-140, -140], [140, 140]], 30, '#D7261E'); dot(c, 0, 0, 190, null, 30); c.strokeStyle = '#D7261E'; c.lineWidth = 20; c.beginPath(); c.arc(0, 0, 186, 0, TAU); c.stroke(); c.restore(); }
  P.cbanner(c, 'NEVER AGAIN', 540, 860, prog(gt, 63.7, 63.95), {size:100});
}, s => [[.25, 'pop', .8], [.9, 'hit', .6]]);

// ================================================================= 49 — "and lived to 93." (the years roll up)
T('ym_93', (c, lt, s, X) => {
  const gt = s.s + lt, age = Math.round(lerp(29, 93, easeOut(prog(gt, 64.7, 65.6))));
  const cam = camAt([[0, 0, 160, 1.15], [1.56, 0, 150, 1.2]], lt);
  SET.hall(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.yama(c, 360, 1960, 1.5, s, lt, X, [[64.62, 'happy', 'down|wave']], {old:true});
    MAU.mauFull(c, 820, 1990, 1.35, {t:X.t, expr:'starstruck', armL:ARM.cheer, armR:ARM.cheer, blink:false, talk:X.talk(lt), hop:gt > 65.6});
  });
  burst(c, 540, 600, 300 + Math.sin(X.t*8)*10, {color:'#FFE14D', spikes:16, seed:2});
  text(c, String(age), 540, 600, 280, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:26});
  P.cbanner(c, 'YEARS OLD', 540, 860, prog(gt, 65.5, 65.75), {size:80});
}, s => { const ev = []; for (let x = .1; x < 1.0; x += .07) ev.push([x, 'tick', .35]); ev.push([1.0, 'ding', .9]); ev.push([1.05, 'sparkle', .6]); return ev; });

// ================================================================= 50 — "So next time you think you're having a bad day," (rain cloud over Mauricio)
T('ym_badday', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 60, 120, 1.15], [2.04, 40, 110, 1.2]], lt);
  SET.lab(c, X.t, cam);
  layer(c, cam, 1, c => {
    const drop = prog(gt, 66.6, 67.0);
    S.mF(c, 540, 1880, 1.6, s, lt, X, [[66.18, 'deadpan', 'down|down'], [67.0, 'sad', 'down|down'], [67.5, 'cry', 'down|down']]);
    // a toast falling butter-side down
    if (drop > 0){ const ty = lerp(1100, 1820, easeIn(drop)); c.save(); c.translate(860, ty); c.rotate(drop*Math.PI); box(c, -60, -50, 120, 100, '#E3B26B', 7, 22); box(c, -46, -36, 92, 72, '#F5D79A', 0, 16); box(c, -40, -54, 80, 16, '#FFE14D', 4, 6); c.restore(); }
    // personal rain cloud
    SET.cloud(c, 540 + Math.sin(X.t*2)*10, 700, 1.2, '#868E96', 'rgba(40,40,50,.8)');
    for (let i = 0; i < 12; i++){ const ph = (X.t*2.2 + i/12) % 1, rx = 420 + (i*37 % 260); line(c, [[rx, 760 + ph*360], [rx - 8, 800 + ph*360]], 6, '#74C0FC'); }
    P.tag(c, 'BAD DAY', 860, 900, prog(gt, 67.5, 67.75), {t:X.t, size:64, color:'#495057'});
  });
}, s => [[.6, 'fall', .6], [.82, 'bonk', .5], [1.3, 'boing', .3]]);

// ================================================================= 51 — "remember Tsutomu Yamaguchi." (his portrait clears the cloud)
T('ym_remember', (c, lt, s, X) => {
  const gt = s.s + lt, clear = prog(gt, 68.7, 69.2);
  const cam = camAt([[0, 60, 120, 1.15], [1.64, 40, 100, 1.22]], lt);
  SET.lab(c, X.t, cam);
  layer(c, cam, 1, c => {
    P.portrait(c, 790, 760, 340, 420, X.t, 'yamaOld', {expr:'happy', armR:'wave'});
    P.cbanner(c, 'TSUTOMU YAMAGUCHI', 540, 360, prog(gt, 68.7, 68.95), {size:76});
    S.mF(c, 380, 1880, 1.6, s, lt, X, [[68.22, 'sad', 'down|down', [.8, -.4]], [68.7, 'wow', 'down|point', [.8, -.4]], [69.2, 'relief', 'down|thumb']]);
    if (clear < 1){ c.save(); c.globalAlpha = 1 - clear; SET.cloud(c, 310 + clear*600, 620 - clear*300, 1.2, '#868E96', 'rgba(40,40,50,.8)'); c.restore(); }
    if (clear > 0) FX.sparkles(c, X.t, [[200, 600], [560, 520], [300, 900]]);
  });
}, s => [[.5, 'sparkle', .8], [1.0, 'ding', .6]]);

// ================================================================= 52 — "NOW YOU KNOW!" (back in the office: tea in hand... and the window flashes → loop)
T('ym_know', (c, lt, s, X) => S.spill(c, lt, s, X, lt - s.d + .06, {endWink:true}), s => [[s.d - .06, 'rumble', .5]]);
})();
