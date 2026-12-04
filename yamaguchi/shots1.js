'use strict';
// =====================================================================
//  YAMAGUCHI — shot templates, part 1 (hook → "Home was Nagasaki").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio narrates AND acts inside every scene (never in a circle) and
//  lip-syncs to the voice whenever he is on screen.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM;
Object.assign(ARM, {cup:[.55, -1.75, 'fist'], cover:[.5, -2.65, 'open'], ears:[.85, -2.4, 'open'], shade:[.55, -2.55, 'open'], brief:[.12, -.05, 'fist'],
  boom:[2.4, -.6, 'open'], explain:[1.3, -.9, 'open'], temple:[.62, -2.55, 'point'], fall:[2.2, .3, 'open'], push:[1.5, -.2, 'open'], lean:[1.1, -.2, 'open'], sip:[.45, -2.2, 'fist'], present:[1.35, -.35, 'open'], stop:[1.5, -1.3, 'open'], cheek:[.62, -2.62, 'open']});
const YM = window.YM;

// ---------------------------------------------------------------- helpers
// Yamaguchi: young (with or without bandages) or old. pose 'armL|armR'
S.yama = function(c, x, y, sc, s, lt, X, B, o = {}){
  const who = o.old ? 'yamaOld' : (o.band ? 'yamaB' : 'yama');
  const hold = (cc, A) => { if (o.band) YM.armWrap(cc, A.AL); if (o.case) P.case(cc, A.AR.hx + 6, A.AR.hy + 18, .55, Math.sin(X.t*6)*.08*(o.walk ? 1 : 0)); if (o.hold) o.hold(cc, A); };
  S.g(c, who, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({hold}, o.p || {})}));
};
// the desk in front of Mauricio (office)
S.desk = function(c, x, y, w, t, o = {}){
  box(c, x - w/2, y, w, 60, '#9C6A3D', 9, 10); box(c, x - w/2 + 20, y + 60, w - 40, 700, '#7A4E2D', 9);
  for (let k = 0; k < 2; k++) box(c, x - w/2 + 50 + k*(w/2 - 30), y + 110, w/2 - 90, 150, '#8A5A33', 6, 8);
  for (let k = 0; k < 2; k++) line(c, [[x - w/2 + 120 + k*(w/2 - 30), y + 185], [x - w/2 + 200 + k*(w/2 - 30), y + 185]], 10, '#E8B931');
  if (o.papers !== false){ poly(c, [[x - w/2 + 60, y + 4], [x - w/2 + 330, y + 4], [x - w/2 + 350, y - 26], [x - w/2 + 90, y - 30]], '#FFFDF5', 5); poly(c, [[x + 60, y + 2], [x + 300, y + 2], [x + 290, y - 30], [x + 70, y - 24]], '#DCEBEE', 5);
    box(c, x + w/2 - 190, y - 70, 130, 70, '#3B3F4A', 6, 6); box(c, x + w/2 - 174, y - 56, 98, 40, '#C9D6DF', 4, 4); } // slide rule box / instrument
};
// a big caption-free word slammed on screen
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };

// arm pose that puts a hand at (tx, ty) in CAST.ball body coords (adult). Right arm; for the left arm pass -tx.
S.ik = function(tx, ty, g = 'fist'){
  const sx = 52, sy = -332, L1 = 92, L2 = 86, dx = tx - sx, dy = ty - sy, d = clamp(Math.hypot(dx, dy), 20, L1 + L2 - 1);
  const phi = Math.atan2(dx, dy), al = Math.acos(clamp((L1*L1 + d*d - L2*L2)/(2*L1*d), -1, 1)), a0 = phi + al;
  const ex = sx + Math.sin(a0)*L1, ey = sy + Math.cos(a0)*L1;
  return [a0, Math.atan2(tx - ex, ty - ey) - a0, g];
};
S.ikL = (tx, ty, g = 'open') => S.ik(-tx, ty, g);
const mixArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < .5 ? a[2] : b[2]];
// the tea stain on Yamaguchi's shirt (body coords, clipped to the jacket front)
S.shirtStain = function(c, k, o = {}){
  if (k <= 0) return; const g = easeOut(clamp(k)), R = rng(o.seed || 11), col = 'rgba(128,74,26,.9)';
  c.save(); c.beginPath(); c.moveTo(-50, -352); c.lineTo(50, -352); c.quadraticCurveTo(64, -352, 64, -330); c.lineTo(58, -170); c.lineTo(-58, -170); c.lineTo(-64, -330); c.quadraticCurveTo(-64, -352, -50, -352); c.closePath(); c.clip();
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 16; i++){ const a = i*TAU/16, r = (38 + R()*16)*g*(i % 2 ? .9 : 1.15), px = 8 + Math.cos(a)*r*1.3, py = -300 + Math.sin(a)*r; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath(); c.fill();
  for (let i = 0; i < 5; i++){ const dx = -36 + i*20 + R()*6, len = clamp(k*1.5 - .2 - i*.07)*(60 + R()*70); if (len <= 0) continue;
    c.beginPath(); c.roundRect(dx - 7, -300, 14, len + 22, 7); c.fill(); c.beginPath(); c.arc(dx, -282 + len, 10, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(255,236,205,.6)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(-4, -306, 30*g, 3.5, 4.6); c.stroke();
  c.restore();
};
// tea pouring out of a cup: a thick wobbly stream from (x0,y0) down to (x1,y1)
P.pour = function(c, x0, y0, x1, y1, w, t, o = {}){
  if (w <= 1) return; const pts = [];
  for (let i = 0; i <= 14; i++){ const u = i/14; pts.push([lerp(x0, x1, u) + Math.sin(u*Math.PI)*(o.bend || 0) + Math.sin(t*28 + u*8)*3*u, lerp(y0, y1, u)]); }
  line(c, pts, w + 14, OL); line(c, pts, w, '#A8702F'); line(c, pts.map(p => [p[0] - w*.22, p[1]]), w*.22, 'rgba(255,232,190,.75)');
  for (let i = 0; i < 3; i++){ const u = (t*3.2 + i/3) % 1, p = pts[Math.round(u*14)]; dot(c, p[0], p[1], w*.62, '#A8702F', 5); }
};
// Yamaguchi (bandaged) holding his cup. o: expr, armL, armR, look, blink, cup {tilt, fill, s}, stain, headY, tilt, shake, sweat.
// The cup is drawn on top of him (so it never hides behind his head); returns its lip in world coords for the pour.
S.yamaCup = function(c, x, y, sc, X, o = {}){
  let hand = null;
  CAST.ball(c, 'yamaB', x, y, sc, {t:X.t, expr:o.expr, armL:o.armL || 'down', armR:o.armR, look:o.look, blink:o.blink, headY:o.headY || 0, tilt:o.tilt || 0, shake:o.shake || 0, sweat:o.sweat, talk:0,
    hold:(cc, A) => { YM.armWrap(cc, A.AL); S.shirtStain(cc, o.stain || 0); hand = A.AR; }});
  if (!o.cup || !hand) return null;
  const cs = o.cup.s || .8, tl = o.cup.tilt || 0, cx = hand.hx - 30, cy = hand.hy + 22;
  P.teacup(c, x + cx*sc, y + cy*sc, cs*sc, tl, o.cup.fill ?? 1);
  return [x + (cx + Math.sin(tl)*70*cs)*sc, y + (cy - Math.cos(tl)*70*cs)*sc];
};

// ================================================================= THE SPILL (shots 1, 35 and 52: the same moment, so the reel loops)
// Yamaguchi sips his tea in the Nagasaki office; the window flashes; he jumps and pours the whole cup down his shirt.
// Mauricio is at the desk behind him. u = seconds since the window flashed (negative = before)
const SIP = S.SIP = S.ik(78, -402), JUMP = S.ik(150, -470), POURH = S.ik(132, -418), HOLDH = S.ik(136, -380);
S.spill = function(c, lt, s, X, u, o = {}){
  const flashW = u < 0 ? clamp(1 + u/1.0)*.22 : (u < .07 ? .5 : lerp(.42, .06, easeOut(prog(u, .07, .6))));
  const jolt = u >= 0 ? kick(u, [0], .35) : 0;
  const sh = shakeXY(X.t, 10*kick(u, [0], .3));
  c.save(); c.translate(sh[0], sh[1]);
  const cam = camAt([[0, 0, 170, 1.0, 0], [1.0, 10, 160, 1.04, 0], [1.3, 40, 150, 1.12, 0], [2.6, 46, 146, 1.16, 0]], u + 1);
  SET.office(c, X.t, cam, {white:flashW, lookWin:u >= -.05 && !(o.endWink && u < -.28), pplExpr:u >= 0 ? 'shock' : null,
    ppl:[['boss', 900, 'talk', 'down|down', 1], ['clerk2', 380, 'happy', 'down|down', 3], ['clerk3', 1450, 'happy', 'down|fwd', 2], ['clerk', -300, 'happy', 'down|tickle', 0]]});
  layer(c, cam, 1, c => {
    // Mauricio at his desk, a step behind: narrates, then jumps with everyone
    const mx = 190, my = 1800, msc = 1.6;
    let mExpr = 'happy', mL = ARM.down, mR = ARM.down, mLook = [.8, -.1];
    if (o.endWink && u < -.28){ mExpr = 'wink'; mR = ARM.point; mLook = [0, 0]; }
    else if (u >= -.28 && u < 0){ mExpr = 'wow'; mLook = [-.2, -.8]; }
    if (u >= 0){ mExpr = u < .2 ? 'shock' : 'scream'; mL = ARM.cheek; mR = ARM.cheek; mLook = [.9, .2]; }
    MAU.mauFull(c, mx, my + jolt*10, msc, {t:X.t, expr:mExpr, armL:mL, armR:mR, talk:(u < 0 && !o.mute) ? X.talk(lt) : 0, blink:X.blink(lt), look:mLook, headY:-jolt*20, tilt:Math.sin(X.t*2.1)*.04, shake:u > 0 && u < .6 ? .5 : 0});
    S.desk(c, 170, 1600 + jolt*8, 520, X.t, {papers:false});
    S.desk(c, 1040, 1640 + jolt*8, 440, X.t);
    // Yamaguchi: sip → jump → pour it all down his shirt
    const yx = 640, yy = 1930 - jolt*18, ysc = 2.25;
    let expr = 'relief', look = [-.3, -.2], armR = SIP, armL = [.16, .04, 'open'], tilt = -.35 + Math.sin(X.t*2.4)*.05, pourW = 0, stain = 0, headY = 0, fill = 1;
    if (u < 0 && u >= -.28){ expr = 'wow'; look = [-.4, -.8]; tilt = -.15; }
    if (u >= 0){
      const kj = easeOut(prog(u, 0, .1)), kp = ease(prog(u, .1, .3));
      armR = u < .1 ? mixArm(SIP, JUMP, kj) : (u < .3 ? mixArm(JUMP, POURH, kp) : mixArm(POURH, HOLDH, easeOut(prog(u, .3, .9))));
      tilt = u < .1 ? lerp(-.35, -.8, kj) : lerp(-.8, -2.25, kp);
      armL = u < .55 ? mixArm([.16, .04, 'open'], S.ikL(-120, -485), easeOut(prog(u, 0, .12))) : mixArm(S.ikL(-120, -485), S.ikL(-60, -296), easeOut(prog(u, .55, .8)));
      expr = u < .14 ? 'shock' : (u < .62 ? 'scream' : 'oops'); look = u < .14 ? [-.5, -.7] : [-.1, .95];
      pourW = u < .14 ? 0 : 40*clamp((u - .14)*8)*(1 - clamp((u - .66)*3.5));
      stain = prog(u, .17, .85); headY = -jolt*36; fill = u > .66 ? 0 : 1;
    }
    const lip = S.yamaCup(c, yx, yy, ysc, X, {expr, armL, armR, look, blink:u < -.28 ? X.blink(lt) : false, headY, tilt:u >= 0 ? -.05 : 0, shake:u > 0 && u < .55 ? .5 : 0, sweat:u > .5,
      cup:{tilt, fill}, stain});
    if (u < 0 && lip) P.steam(c, lip[0] + 10, lip[1] - 20, .9, X.t, 3, .8);
    if (u >= 0 && u < .14 && lip) P.splash(c, lip[0], lip[1], prog(u, 0, .14)*.8, {s:.7, seed:4});
    if (lip && pourW > 0){ const tx = yx + 22*ysc, ty = yy - 292*ysc;
      P.pour(c, lip[0], lip[1], tx, ty, pourW, X.t, {bend:-8});
      P.splash(c, tx, ty, (X.t*2.6) % 1, {s:.8, seed:Math.floor(X.t*2.6)}); }
    if (u > .55){ const R = rng(9); for (let i = 0; i < 4; i++){ const ph = (X.t*1.6 + R()) % 1; dot(c, yx + (-36 + i*24)*ysc, yy - 170*ysc + 20 + ph*300, 9 + R()*5, '#A8702F', 4); } }
    if (u > .45) P.steam(c, yx + 10*ysc, yy - 330*ysc, 1.1, X.t, 3, clamp((u - .45)*3)*.8);
    if (u >= 0) P.impact(c, 360, 700, prog(u, .18, .95), 'SPLASH!', {r:130, size:60, rot:-.15, seed:6});
  });
  c.restore();
};
// ================================================================= 3 — "and then a second one hit?" (two clouds, double take)
T('ym_clouds', (c, lt, s, X) => {
  const gt = s.s + lt, a1 = s.s - .5, a2 = s.s + .1;
  S.frame(c, s, lt, X, [a1, a2], () => {
    const cam = camAt([[0, 0, 60, 1.0], [s.d, 0, 30, 1.06]], lt);
    SET.paper(c, X.t, cam, {col:'#F3E3BF'});
    layer(c, cam, .8, c => {
      // two distant cities, each with its cloud
      for (const [x, at, name] of [[280, a1, 'HIROSHIMA'], [800, a2, 'NAGASAKI']]){
        for (let i = 0; i < 6; i++) box(c, x - 180 + i*60, 1200 - (i*37 % 90) - 40, 52, 140, '#D8C3A5', 6);
        P.mushroom(c, x, 1160, .9, prog(gt, at, at + .7), X.t, {seed:x});
        P.cbanner(c, name, x, 1330, prog(gt, at + .1, at + .35), {size:62});
      }
      text(c, '+', 540, 820, 200, {font:FONT_T, weight:400, color:'#D7261E', stroke:OL, strokeW:16, alpha:clamp((gt - a2)*4)});
    });
    layer(c, cam, 1, c => {
      S.mF(c, 540, 2010, 1.3, s, lt, X, [[-9, 'shock', 'down|pointHi', [.8, -.3]], [s.s + .45, 'scream', 'cheer|cheer']]);
      if (gt > s.s + .4) stamp(c, '×2', 200, 1660, prog(gt, s.s + .4, s.s + .62), {color:'#D7261E', size:170});
    });
  });
}, s => [[.12, 'boom', .45], [.42, 'stamp', .45]]);

// ================================================================= 4 — "Impossible, right?" (Mauricio smug in his den)
T('ym_impossible', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 60, 120, 1.18], [1.18, 40, 110, 1.24]], lt);
  SET.lab(c, X.t, cam);
  layer(c, cam, 1, c => {
    S.mF(c, 420, 1860, 1.55, s, lt, X, [[4.86, 'smug', 'hips|point'], [5.38, 'wink', 'hips|thumb']]);
    // the claim card on the board
    c.save(); c.translate(750, 820); c.rotate(.04); box(c, -230, -150, 460, 300, '#FFFDF5', 9, 14); box(c, -230, -150, 460, 70, '#2F7D55', 0, 0); line(c, [[-230, -80], [230, -80]], 8);
    text(c, 'CLAIM', 0, -114, 46, {font:FONT_T, weight:400, color:'#FFFFFF'}); text(c, 'IMPOSSIBLE', 0, 0, 62, {font:FONT_T, weight:400, color:OL}); text(c, 'TO SURVIVE 2', 0, 80, 46, {font:FONT_T, weight:400, color:'#555'}); c.restore();
  });
}, s => [[.1, 'pop', .6], [.55, 'boing', .5]]);

// ================================================================= 5 — "WRONG."
T('ym_wrong', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 6.14;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 60, 140, 1.3], [.86, 70, 150, 1.36]], lt);
    SET.lab(c, X.t, cam);
    layer(c, cam, 1, c => {
      c.save(); c.translate(750, 820); c.rotate(.04); box(c, -230, -150, 460, 300, '#FFFDF5', 9, 14); box(c, -230, -150, 460, 70, '#2F7D55', 0, 0); line(c, [[-230, -80], [230, -80]], 8);
      text(c, 'CLAIM', 0, -114, 46, {font:FONT_T, weight:400, color:'#FFFFFF'}); text(c, 'IMPOSSIBLE', 0, 0, 62, {font:FONT_T, weight:400, color:OL}); text(c, 'TO SURVIVE 2', 0, 80, 46, {font:FONT_T, weight:400, color:'#555'}); c.restore();
      stamp(c, 'WRONG!', 740, 830, prog(gt, hit, hit + .18), {color:'#D7261E', size:120, rot:-.18});
      S.mF(c, 400, 1860, 1.55, s, lt, X, [[6.04, 'smug', 'hips|thumb'], [hit, 'oops', 'cover|cover']]);
    });
  });
}, s => [[.1, 'stamp', 1.2]]);

// ================================================================= 6 — "August 6, 1945" (Hiroshima morning + calendar)
T('ym_date', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -60, -40, 1.02], [2.1, 40, 0, 1.1]], lt);
  SET.street(c, X.t, cam, {tramX:1300});
  layer(c, cam, 1, c => {
    S.g(c, 'lady', 160, 1700, .95, s, lt, X, [[6.9, 'happy', 'down|wave']], {p:{walk:X.t*8}});
    S.g(c, 'kid1', 300, 1720, .9, s, lt, X, [[6.9, 'laugh', 'cheerL|cheer']], {p:{hop:true}});
    S.mF(c, 860, 1760, 1.05, s, lt, X, [[6.9, 'happy', 'down|wave'], [7.7, 'talk', 'down|point']]);
    P.calendar(c, 560, 760, 1.15, prog(gt, 7.0, 7.4), 'AUG', 6, 1945);
  });
}, s => [[.1, 'whoosh', .6], [.5, 'stamp', .8]]);

// ================================================================= 7 — "Hiroshima." (wide rooftops, banner)
T('ym_hiro', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -260, .92], [.72, 0, -240, .96]], lt);
  SET.street(c, X.t, cam, {tram:false});
  P.cbanner(c, 'HIROSHIMA', 540, 520, prog(gt, 9.06, 9.3), {size:140, sub:'JAPAN · 1945'});
}, s => [[.06, 'hit', .9]]);

// ================================================================= 8 — "A 29-year-old engineer" (he walks in with his briefcase)
T('ym_engineer', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 80, 180, 1.18], [1.52, 30, 170, 1.24]], lt);
  SET.street(c, X.t, cam, {tramX:2400});
  layer(c, cam, 1, c => {
    const x = S.walkX(gt, 9.72, 10.9, 1200, 600), walking = gt < 10.9;
    S.yama(c, x, 1780, 1.45, s, lt, X, [[9.72, 'happy', 'relax|brief'], [10.9, 'happy', 'down|brief', [-.5, 0]]], {case:true, walk:walking, p:{walk:walking ? X.t*10 : 0}});
    P.tag(c, 'AGE 29', x - 280, 820, prog(gt, 9.95, 10.2), {t:X.t, size:72});
    P.tag(c, 'ENGINEER', x + 150, 980, prog(gt, 10.6, 10.85), {t:X.t, size:66, color:'#2F5C9A'});
  });
}, s => [[.25, 'pop'], [.9, 'pop']]);

// ================================================================= 9 — "Tsutomu Yamaguchi, is on a work trip." (Mauricio joins as a tourist)
T('ym_name', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 190, 1.2], [1.94, 30, 200, 1.26]], lt);
  SET.street(c, X.t, cam, {tramX:900});
  layer(c, cam, 1, c => {
    S.yama(c, 650, 1790, 1.45, s, lt, X, [[11.24, 'happy', 'down|brief'], [11.9, 'talk', 'wave|brief'], [12.5, 'happy', 'down|brief']], {case:true});
    const mx = S.walkX(gt, 11.24, 11.8, -100, 300);
    S.mF(c, mx, 1800, 1.4, s, lt, X, [[11.24, 'happy', 'down|wave', [.8, 0]], [11.8, 'starstruck', 'point|down', [.8, 0]], [12.5, 'talk', 'hips|thumb']], {p:{walk:gt < 11.8 ? X.t*10 : 0}});
    P.tag(c, 'WORK TRIP', 820, 1250, prog(gt, 12.5, 12.75), {t:X.t, size:60, color:'#2F7D55'});
  });
  P.cbanner(c, 'TSUTOMU YAMAGUCHI', 540, 330, prog(gt, 11.3, 11.6), {size:84});
}, s => [[.08, 'whoosh', .6], [1.27, 'pop']]);

// ================================================================= 10 — "At 8:15," (the station clock ticks)
T('ym_clock', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [13.5], () => {
    const cam = camAt([[0, 0, -60, 1.0], [.96, 0, -60, 1.06]], lt);
    SET.street(c, X.t, cam, {tram:false, bike:false});
    layer(c, cam, 1, c => {
      line(c, [[540, -100], [540, 520]], 20, '#3B3F4A');
      const m = 14 + clamp((gt - 13.2)/.3), tick = kick(gt, [13.5], .25);
      c.save(); c.translate(540, 880); c.rotate(tick*.05); P.clock(c, 0, 0, 330, 8, m, {rim:'#3B3F4A', hand:'#D7261E'}); c.restore();
      S.mF(c, 900, 1960, 1.1, s, lt, X, [[13.18, 'think', 'down|chin', [-.7, -.6]]]);
    });
  });
}, s => [[.05, 'tick', .8], [.32, 'tick', 1], [.6, 'tick', .8]]);

// ================================================================= 11 — "he looks up and sees a plane." (camera tilts to the sky)
T('ym_lookup', (c, lt, s, X) => {
  const gt = s.s + lt, up = easeOut(prog(gt, 14.45, 15.1));
  if (up < .99){ // on the street: both shade their eyes and look up
    c.save(); c.translate(0, up*1700);
    const cam = camAt([[0, 0, 160, 1.16], [1.66, 0, 150, 1.2]], lt);
    SET.street(c, X.t, cam, {tram:false});
    layer(c, cam, 1, c => {
      S.yama(c, 650, 1790, 1.45, s, lt, X, [[14.14, 'talk', 'down|brief', [0, -.6]], [14.3, 'wow', 'shade|brief', [.3, -1]]], {case:true});
      S.mF(c, 300, 1800, 1.4, s, lt, X, [[14.14, 'think', 'shade|down', [.2, -1]], [14.4, 'wow', 'shade|point', [.3, -1]]]);
    });
    c.restore();
  }
  if (up > 0){ c.save(); c.translate(0, -(1 - up)*1920);
    const px = lerp(-200, 900, prog(gt, 14.4, 15.8));
    SET.sky(c, X.t, camAt([[0, 0, 0, 1]], 0), {plane:c => { // contrail + the plane, small and high
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(px - 700, 760); c.lineTo(px - 40, 700); c.stroke();
      P.plane(c, px, 690, .34, X.t); if (gt > 15.1) P.tag(c, 'B-29', px + 40, 560, prog(gt, 15.1, 15.3), {t:X.t, size:54, color:'#495057'}); }});
    // faces looking up from the bottom of frame
    layer(c, camAt([[0, 0, 0, 1]], 0), 1, c => {
      S.mB(c, 300, 1700, 1.3, s, lt, X, [[14.14, 'wow', 'pointUp', [.4, -1]]]);
      S.g(c, 'yama', 800, 2100, 1.5, s, lt, X, [[14.14, 'wow', 'shade|down', [-.2, -1]]]);
    });
    c.restore(); }
}, s => [[.3, 'whoosh', .6], [.9, 'rumble', .5]]);

// ================================================================= 12 — "Then, a flash" (white-out, silhouettes)
T('ym_flash', (c, lt, s, X) => {
  const gt = s.s + lt, F = 16.45, fl = gt < F ? 0 : 1 - easeOut(prog(gt, F + .12, F + 1.0))*.55;
  S.frame(c, s, lt, X, [F], () => {
    const cam = camAt([[0, 0, 140, 1.12], [1.1, 0, 120, 1.18]], lt);
    SET.street(c, X.t, cam, {tram:false, bike:false, flash:gt < F ? 0 : fl, fx:950, fy:100});
    layer(c, cam, 1, c => {
      const silo = gt >= F;
      if (silo){ c.save(); c.globalAlpha = .9; }
      S.yama(c, 640, 1790, 1.45, s, lt, X, [[15.8, 'wow', 'shade|brief', [.4, -1]], [F, 'shock', 'cover|brief', [.4, -1]]], {case:true});
      S.mF(c, 300, 1800, 1.4, s, lt, X, [[15.8, 'think', 'shade|down', [.4, -1]], [F, 'scream', 'cover|cover']]);
      if (silo) c.restore();
    });
    if (gt >= F && gt < F + .1) P.white(c, 1);
  });
}, s => [[.6, 'boom', 1.2], [.62, 'hit', 1], [.7, 'rumble', .9]]);

// ================================================================= 13 — "brighter than the sun." (sun vs flash)
T('ym_sun', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.0], [1.4, 0, 0, 1.05]], lt);
  SET.sky(c, X.t, cam, {});
  layer(c, cam, .8, c => {
    // the sun, with sunglasses, shrinking next to the giant flash
    const sk = 1 - .35*easeOut(prog(gt, 17.4, 18.0));
    c.save(); c.translate(260, 620); c.scale(sk, sk); for (let i = 0; i < 12; i++){ const a = i*TAU/12 + X.t*.5; poly(c, [[Math.cos(a)*150, Math.sin(a)*150], [Math.cos(a + .14)*220, Math.sin(a + .14)*220], [Math.cos(a + .28)*150, Math.sin(a + .28)*150]], '#FFB703', 6); }
    dot(c, 0, 0, 140, '#FFD43B', 9);
    box(c, -100, -46, 86, 50, OL, 0, 18); box(c, 14, -46, 86, 50, OL, 0, 18); line(c, [[-14, -30], [14, -30]], 8); line(c, [[-80, -30], [-60, -40]], 5, 'rgba(255,255,255,.6)');
    if (gt > 17.5){ dot(c, 0, 60, 34, OL, 0); } else { c.beginPath(); c.arc(0, 40, 50, .2, Math.PI - .2); c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); }
    if (gt > 17.6){ c.fillStyle = '#7FD1FF'; c.beginPath(); c.ellipse(120, -60, 14, 22, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.stroke(); }
    c.restore();
    text(c, 'SUN', 260, 900, 80, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14});
    const fk = easeBack(prog(gt, 17.0, 17.4));
    c.save(); c.translate(760, 1050); c.scale(fk, fk); burst(c, 0, 0, 380 + Math.sin(X.t*20)*10, {color:'#FFFFFF', spikes:16, seed:3}); burst(c, 0, 0, 260, {color:'#FFF3BF', spikes:12, seed:5}); c.restore();
    text(c, 'FLASH', 760, 1050, 130, {font:FONT_T, weight:400, color:'#D7261E', stroke:OL, strokeW:16, alpha:clamp((gt - 17.2)*4)});
    text(c, '>', 520, 800, 220, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:18, alpha:clamp((gt - 17.6)*4)});
  });
  layer(c, cam, 1, c => S.mB(c, 330, 1560, 1.3, s, lt, X, [[16.9, 'shock', 'cheeks', [.7, -.6]]]));
}, s => [[.1, 'boom', .7], [.7, 'boing', .5]]);

// ================================================================= 14 — "He was three kilometers away," (map + tape measure)
T('ym_km', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.0], [1.58, 0, 0, 1.06]], lt);
  SET.paper(c, X.t, cam, {});
  layer(c, cam, .9, c => {
    // a stylised city map: river, bridges, blocks
    c.save(); c.translate(540, 820); c.rotate(-.03); box(c, -470, -420, 940, 840, '#F7EBCF', 10, 18);
    c.save(); c.beginPath(); c.roundRect(-470, -420, 940, 840, 18); c.clip();
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) box(c, -450 + i*105, -400 + j*96, 86, 76, ['#E6D3AC', '#DCC8A0', '#EADBBB'][(i + j) % 3], 3, 6);
    for (const rx of [-250, 60, 330]){ c.strokeStyle = '#5FA8D3'; c.lineWidth = 44; c.lineCap = 'round'; c.beginPath(); c.moveTo(rx, -460); c.bezierCurveTo(rx + 80, -150, rx - 70, 150, rx + 40, 460); c.stroke(); c.lineWidth = 6; c.strokeStyle = OL; }
    c.restore(); c.restore();
    // ground zero (no cloud, just the target) and him
    const bx = 380, by = 620; for (let r = 3; r >= 1; r--) dot(c, bx, by, r*44*easeOut(prog(gt, 18.3, 18.7)), r % 2 ? '#FF8787' : '#FFE3E3', 5);
    P.tag(c, 'BLAST', bx, by - 170, prog(gt, 18.4, 18.6), {t:X.t, size:54});
    S.yama(c, 900, 1120, .55, s, lt, X, [[18.3, 'wow', 'down|brief']], {case:true});
    P.ruler(c, bx, 980, 860, prog(gt, 18.7, 19.4), '3 KM');
  });
  layer(c, cam, 1, c => S.mF(c, 260, 1960, 1.15, s, lt, X, [[18.3, 'talk', 'down|point'], [19.1, 'wow', 'down|pointHi']]));
}, s => [[.1, 'pop'], [.4, 'whoosh', .5], [1.1, 'ding', .6]]);

// ================================================================= 15 — "and it still threw him to the ground." (shock wave, tumble)
T('ym_thrown', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 20.55, k = prog(gt, hit, hit + .45), wx = lerp(1700, -1900, prog(gt, 20.15, 21.1));
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 40, 160, 1.14], [2.07, 60, 180, 1.2]], lt);
    SET.street(c, X.t, cam, {tram:false, bike:false, kites:false, flash:.18});
    layer(c, cam, 1, c => {
      P.debris(c, X.t, -300, 600, 1700, 900, gt > 20.3 ? 12 : 0, 5, {leaf:true});
      // Yamaguchi thrown: rotates and lands on the ground, briefcase flies
      const rot = -easeOut(k)*1.45, dx = -easeOut(k)*300, dy = -Math.sin(k*Math.PI)*160;
      c.save(); c.translate(640 + dx, 1790 + dy); c.rotate(rot); S.yama(c, 0, 0, 1.4, s, lt, X, [[19.88, 'wow', 'shade|down', [.8, 0]], [hit, 'scream', 'fall|fall'], [21.2, 'dizzy', 'fall|fall']], {p:{noShadow:true}}); c.restore();
      if (gt > hit) P.case(c, 640 + 400*easeOut(k) - 200, 1500 - Math.sin(k*Math.PI)*600 + k*260, .7, X.t*8);
      // Mauricio blown away like a sheet of paper
      const mk = prog(gt, hit - .1, hit + .9);
      c.save(); c.translate(260 - easeIn(mk)*900, 1800 - Math.sin(mk*Math.PI)*500); c.rotate(-mk*4);
      MAU.mauFull(c, 0, 0, 1.3, {t:X.t, expr:mk > 0 ? 'scream' : 'wow', armL:mk > 0 ? ARM.flail : ARM.down, armR:mk > 0 ? ARM.flail : ARM.point, talk:X.talk(lt), blink:X.blink(lt), noShadow:mk > 0}); c.restore();
      P.dustWall(c, wx, 900, 2000, X.t);
      P.impact(c, 420, 1500, prog(gt, 21.0, 21.6), 'THUD!', {r:140, size:64, seed:2});
    });
  });
}, s => [[.3, 'rumble', 1], [.67, 'boom', .9], [.7, 'whoosh', 1], [1.15, 'bonk', .8]]);

// ================================================================= 16 — "WHY?"
T('ym_why', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [22.0], () => {
    const cam = camAt([[0, 0, 160, 1.35], [.63, 0, 150, 1.42]], lt);
    SET.lab(c, X.t, cam);
    speedLines(c, X.t, 540, 900, {n:34, r0:520, color:'rgba(255,255,255,.4)'});
    S.mB(c, 540, 1330, 2.1, s, lt, X, [[21.95, 'confused', 'shrug']]);
    slam(c, 'WHY?', 540, 420, prog(gt, 21.98, 22.2), {size:230});
  });
}, s => [[.05, 'boom', .7]]);

// ================================================================= 17 — "A blast is a giant" (Mauricio at the board, a wall of air forms)
// the wall of air: a grumpy cartoon wall made of squeezed air puffs
P.airWall = function(c, x, y, h, k, t, o = {}){
  if (k <= 0) return; c.save(); c.translate(x, y); const s = easeBack(clamp(k)); c.scale(s, s);
  const R = rng(9); for (let i = 0; i < 14; i++){ const yy = -h/2 + (i/13)*h, rr = 70 + R()*30 + Math.sin(t*9 + i)*6; dot(c, Math.sin(i*1.9)*20, yy, rr, i % 2 ? '#DDF1FA' : '#BEE3F5', 8); }
  // face
  dot(c, -30, -60, 26, '#FFFFFF', 6); dot(c, 40, -60, 26, '#FFFFFF', 6); dot(c, -24, -56, 11, OL, 0); dot(c, 46, -56, 11, OL, 0);
  line(c, [[-64, -104], [-8, -86]], 10); line(c, [[70, -104], [14, -86]], 10);
  c.beginPath(); c.moveTo(-40, 20); c.quadraticCurveTo(5, -10, 50, 20); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  // push lines behind it
  for (let i = 0; i < 5; i++) line(c, [[-160 - (t*600 + i*80) % 200, -h/2 + 60 + i*(h - 120)/4], [-260 - (t*600 + i*80) % 200, -h/2 + 60 + i*(h - 120)/4]], 9, 'rgba(60,90,120,.6)');
  c.restore();
};
T('ym_blast', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 40, 120, 1.15], [1.22, 60, 110, 1.2]], lt);
  SET.lab(c, X.t, cam);
  layer(c, cam, .9, c => {
    // air molecules squeezing together into a wall
    const k = easeOut(prog(gt, 22.7, 23.7)), R = rng(3);
    for (let i = 0; i < 24; i++){ const ox = 300 + R()*700, oy = 500 + R()*900, tx = 760 + Math.sin(i*1.9)*30, ty = 560 + (i/23)*760; dot(c, lerp(ox, tx, k) + Math.sin(X.t*6 + i)*8, lerp(oy, ty, k), 30, i % 2 ? '#DDF1FA' : '#BEE3F5', 6); }
  });
  layer(c, cam, 1, c => S.mF(c, 330, 1900, 1.45, s, lt, X, [[22.58, 'talk', 'down|point'], [23.3, 'wow', 'down|present']], {p:{pointer:false}}));
  P.cbanner(c, 'BLAST', 700, 300, prog(gt, 22.7, 22.95), {size:110});
}, s => [[.1, 'whoosh', .5], [.9, 'pop', .6]]);

// ================================================================= 18 — "wall of pushed air." (the wall gets a face and rolls)
T('ym_air', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 40, 120, 1.15], [1.52, 30, 120, 1.2]], lt);
  SET.lab(c, X.t, cam);
  layer(c, cam, .9, c => {
    P.airWall(c, lerp(760, 820, prog(gt, 23.8, 25.3)), 940, 760, prog(gt, 23.82, 24.1), X.t);
    P.tag(c, 'PUSHED AIR', 760, 1440, prog(gt, 24.4, 24.65), {t:X.t, size:62, color:'#2F5C9A'});
  });
  layer(c, cam, 1, c => S.mF(c, 300, 1900, 1.45, s, lt, X, [[23.8, 'wow', 'down|present', [.8, 0]], [24.5, 'nervous', 'stop|stop', [.8, 0]]]));
}, s => [[.05, 'boing', .6], [.65, 'pop', .6]]);

// ================================================================= 19 — "It slams into you," (the wall hits Mauricio)
T('ym_slam', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 25.56;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 120, 1.2], [1.2, 0, 120, 1.24]], lt);
    SET.lab(c, X.t, cam);
    layer(c, cam, 1, c => {
      const wx = lerp(1500, 760, easeIn(prog(gt, 25.32, hit))) - easeOut(prog(gt, hit, 26.5))*120;
      const push = easeOut(prog(gt, hit, 26.3));
      // Mauricio squashed and pushed (cheeks flapping, hair blown)
      c.save(); c.translate(540 - push*240, 1900); c.scale(1 - push*.12, 1); c.rotate(-push*.15);
      MAU.mauFull(c, 0, 0, 1.5, {t:X.t, expr:gt < hit ? 'oops' : 'scream', armL:gt < hit ? ARM.stop : ARM.flail, armR:gt < hit ? ARM.stop : ARM.flail, talk:X.talk(lt), blink:X.blink(lt), shake:gt > hit ? 1 : 0, headX:-push*40}); c.restore();
      P.airWall(c, wx, 1100, 1300, 1, X.t);
      for (let i = 0; i < 6; i++) line(c, [[200 - (X.t*900 + i*90) % 300, 800 + i*120], [60 - (X.t*900 + i*90) % 300, 800 + i*120]], 10, 'rgba(255,255,255,.8)');
      P.impact(c, 640, 900, prog(gt, hit, hit + .6), 'WHAM!', {r:150, size:72, seed:3});
    });
  });
}, s => [[.24, 'hit', 1], [.26, 'whoosh', .8]]);

// ================================================================= 20 — "and the thinnest part of your body breaks first." (body scan)
T('ym_scan', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 60, 1.05], [2.3, 0, 40, 1.1]], lt);
  SET.lab(c, X.t, cam);
  layer(c, cam, 1, c => {
    // an X-ray screen with Mauricio behind it: the scanner bar searches, then locks on the ear
    box(c, 140, 260, 800, 1380, '#1E2B3A', 12, 26);
    c.save(); c.beginPath(); c.roundRect(140, 260, 800, 1380, 26); c.clip();
    c.fillStyle = 'rgba(80,200,255,.08)'; for (let y = 260; y < 1640; y += 24) c.fillRect(140, y, 800, 3);
    c.globalAlpha = .9; MAU.mauFull(c, 540, 1640, 1.45, {t:X.t, expr:'nervous', armL:ARM.relax, armR:ARM.relax, talk:X.talk(lt), blink:X.blink(lt), look:[0, 0]}); c.globalAlpha = 1;
    c.fillStyle = 'rgba(80,200,255,.25)'; c.fillRect(140, 260, 800, 1380);
    const sy = gt < 27.9 ? 1500 - ((gt - 26.52)*900) % 1100 : lerp(500, 1640 - 455*1.45*.92 - 20, easeOut(prog(gt, 27.9, 28.3)));
    c.fillStyle = 'rgba(255,225,77,.35)'; c.fillRect(140, sy - 30, 800, 60); line(c, [[140, sy], [940, sy]], 6, '#FFE14D');
    c.restore();
    for (const [lbl, y, at] of [['SKIN', 1300, 26.7], ['BONE', 1000, 27.0], ['MUSCLE', 760, 27.3]]){ const k = prog(gt, at, at + .2); P.tag(c, lbl, 800, y, k, {t:X.t, size:46, color:'#495057'}); if (gt > at + .3){ line(c, [[760, y - 26], [860, y + 26]], 12, '#E03131'); } }
    if (gt > 28.3){ const ex = 540 - 92*1.45*.92, ey = 1640 - 455*1.45*.92 + 10; dot(c, ex, ey, 70 + Math.sin(X.t*12)*6, null, 10); c.strokeStyle = '#E03131'; c.lineWidth = 8; c.stroke(); P.tag(c, 'EARDRUM!', 300, 470, prog(gt, 28.3, 28.5), {t:X.t, size:60}); }
    P.cbanner(c, 'THINNEST PART?', 540, 190, prog(gt, 26.7, 26.95), {size:80});
  });
}, s => [[.2, 'zap', .4], [.5, 'tick', .5], [.8, 'tick', .5], [1.1, 'tick', .5], [1.7, 'ding', .8]]);

// ================================================================= 21 — "Your eardrums." (ear cutaway: the drum)
P.ear = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  // outer ear
  c.beginPath(); c.moveTo(-60, -300); c.bezierCurveTo(-320, -320, -360, 40, -200, 160); c.bezierCurveTo(-140, 220, -150, 300, -80, 310); c.bezierCurveTo(0, 320, 10, 220, -10, 160); c.lineTo(-10, -60); c.closePath();
  c.fillStyle = '#F7C9A6'; c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(-90, -230); c.bezierCurveTo(-240, -230, -250, 20, -150, 90); c.lineWidth = 8; c.stroke();
  // ear canal → the drum
  box(c, -30, -40, 330, 90, '#E89F84', 9, 40);
  const vib = o.vib ? Math.sin(t*60)*o.vib*14 : 0, burst = o.burst || 0;
  c.save(); c.translate(300, 5); c.scale(1, 1);
  if (burst < .5){ c.beginPath(); c.ellipse(vib, 0, 26, 110, 0, 0, TAU); c.fillStyle = '#FFE3E3'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); }
  else { for (const sy of [-1, 1]){ c.save(); c.translate(0, sy*60*easeOut(burst)); c.rotate(sy*.6*easeOut(burst)); c.beginPath(); c.ellipse(0, sy*30, 22, 50, 0, 0, TAU); c.fillStyle = '#FFE3E3'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.restore(); } }
  c.restore();
  // inner ear (snail)
  c.save(); c.translate(430, 0); c.strokeStyle = OL; c.lineWidth = 26; c.beginPath(); for (let a = 0; a < 12; a += .2){ const r = 70 - a*5; a ? c.lineTo(Math.cos(a)*r, Math.sin(a)*r) : c.moveTo(Math.cos(a)*r, Math.sin(a)*r); } c.stroke(); c.strokeStyle = '#B5D9F2'; c.lineWidth = 14; c.stroke(); c.restore();
  c.restore();
};
T('ym_ear', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.0], [.96, 0, 0, 1.08]], lt);
  SET.lab(c, X.t, cam);
  layer(c, cam, 1, c => {
    box(c, 80, 420, 920, 900, '#FFFDF5', 12, 30);
    P.ear(c, 400, 860, 1.1, X.t, {vib:prog(gt, 29.0, 29.4)*.6});
    P.cbanner(c, 'EARDRUM', 540, 330, prog(gt, 28.96, 29.2), {size:100});
    const ax = 750, ay = 600; FX.arrow(c, [[ax, ay - 140], [ax - 60, ay + 40], [722, 820]], prog(gt, 29.0, 29.3), {color:'#D7261E', width:16});
    S.mF(c, 860, 1990, 1.05, s, lt, X, [[28.82, 'talk', 'down|pointHi', [-.6, -.6]]]);
  });
}, s => [[.1, 'pop', .7]]);

// ================================================================= 22 — "POP!" (the eardrum bursts — comic, no blood)
T('ym_pop', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 29.86;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 120, 0, 1.4], [.52, 130, 0, 1.5]], lt);
    SET.lab(c, X.t, cam);
    layer(c, cam, 1, c => { box(c, 80, 420, 920, 900, '#FFFDF5', 12, 30); P.ear(c, 400, 860, 1.1, X.t, {burst:prog(gt, hit, hit + .2)}); });
    P.impact(c, 640, 900, prog(gt, hit, hit + .45), 'POP!', {r:240, size:150, seed:5});
  }, {punch:.18});
}, s => [[.06, 'snap', 1], [.08, 'boing', .5]]);

// ================================================================= 23 — "Both of his burst," (ringing ears)
T('ym_ring', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 30, 200, 1.22], [1.22, 40, 210, 1.27]], lt);
  SET.street(c, X.t, cam, {tram:false, bike:false, kites:false, flash:.12});
  layer(c, cam, 1, c => {
    P.debris(c, X.t*.3, -300, 600, 1700, 900, 8, 7, {leaf:true, fall:30});
    S.yama(c, 600, 1820, 1.45, s, lt, X, [[30.3, 'dizzy', 'ears|ears'], [30.9, 'scream', 'ears|ears']], {p:{kneeL:.25, kneeR:.25}});
    for (const sx of [-1, 1]) P.ring(c, 600 + sx*200, 1110, sx, X.t, 1);
    S.mF(c, 200, 1840, 1.25, s, lt, X, [[30.3, 'nervous', 'ears|ears']]);
    P.tag(c, 'x2', 860, 800, prog(gt, 30.9, 31.1), {t:X.t, size:90});
  });
}, s => [[.05, 'ring', 1], [.6, 'pop', .6]]);

// ================================================================= 24 — "and the heat burned the left side of his body." (half glow → bandages)
T('ym_heat', (c, lt, s, X) => {
  const gt = s.s + lt, wrap = prog(gt, 32.6, 33.2);
  const cam = camAt([[0, 0, 160, 1.18], [2.24, 0, 140, 1.24]], lt);
  SET.lab(c, X.t, cam);
  layer(c, cam, 1, c => {
    const band = wrap > .5;
    S.yama(c, 540, 1880, 1.6, s, lt, X, [[31.52, 'ohno', 'down|down'], [32.6, 'uhoh', 'down|down', [-.6, .2]]], {band});
    // heat glow on his left side (screen left), then the bandages go on
    if (!band){ c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55*prog(gt, 31.7, 32.0)*(1 - wrap*2);
      c.fillStyle = grad(c, 220, 0, 540, 0, [[0, 'rgba(255,120,40,.9)'], [1, 'rgba(255,120,40,0)']]); c.fillRect(150, 700, 390, 1200); c.restore(); }
    FX.icon(c, 'thermometer', 210, 760, .9, X.t, {level:.25 + .7*prog(gt, 31.6, 32.4)});
    P.tag(c, 'LEFT SIDE', 280, 1100, prog(gt, 32.3, 32.5), {t:X.t, size:60});
    if (wrap > 0 && wrap < 1) for (let i = 0; i < 6; i++){ const a = X.t*10 + i; dot(c, 360 + Math.cos(a)*120, 1000 + Math.sin(a)*60, 12, '#FFFFFF', 4); }
    S.mF(c, 900, 1950, 1.1, s, lt, X, [[31.52, 'sad', 'down|down', [-.7, 0]], [32.6, 'relief', 'down|thumb', [-.7, 0]]], {p:{hold:(cc, A) => { box(cc, A.AR.hx - 40, A.AR.hy - 20, 80, 40, '#FBF7EC', 5, 10); }}});
  });
}, s => [[.2, 'sizzle', .5], [1.1, 'whoosh', .4], [1.3, 'pop', .5]]);

// ================================================================= 25 — "So he took the train home." (the train crosses the country)
T('ym_rails', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 300, 1.15], [1.54, 0, 290, 1.2]], lt);
  SET.rails(c, X.t, cam, {train:c => {
    const bob = Math.sin(X.t*24)*3, x0 = 400;
    // carriages
    for (let k = 0; k < 2; k++){ const cx = x0 + 380 + k*470; box(c, cx, 1300 + bob, 450, 300, '#6E3B2E', 8, 14); box(c, cx, 1300 + bob, 450, 40, '#4A2A20', 6, 10);
      for (let w = 0; w < 3; w++){ const wx = cx + 30 + w*140; box(c, wx, 1370 + bob, 110, 110, '#FFE8A3', 6, 10);
        if (k === 0 && w === 0){ c.save(); c.beginPath(); c.rect(wx, 1370 + bob, 110, 110); c.clip(); S.yama(c, wx + 55, 1640 + bob, .5, s, lt, X, [[33.76, 'calm', 'down|down', [.6, 0]]], {band:true, p:{noShadow:true}}); c.restore(); }
        if (k === 0 && w === 1){ c.save(); c.beginPath(); c.rect(wx, 1370 + bob, 110, 110); c.clip(); MAU.mauFull(c, wx + 55, 1650 + bob, .5, {t:X.t, expr:'happy', armL:ARM.down, armR:ARM.wave, talk:X.talk(lt), blink:X.blink(lt), noShadow:true}); c.restore(); } }
      for (const wx of [60, 390]) { dot(c, cx + wx, 1610 + bob*.2, 30, '#2B2D42', 6); } }
    // locomotive
    const lx = x0 - 20; box(c, lx - 300, 1330 + bob, 380, 220, '#2B2D42', 8, 20); box(c, lx - 40, 1240 + bob, 160, 310, '#2B2D42', 8, 12); box(c, lx - 30, 1270 + bob, 70, 70, '#FFE8A3', 5, 8);
    box(c, lx - 240, 1240 + bob, 50, 100, '#2B2D42', 7, 6); box(c, lx - 330, 1520 + bob, 420, 30, '#C92A2A', 6, 8);
    for (const [wx, r] of [[-240, 50], [-120, 50], [10, 50]]){ dot(c, lx + wx, 1580, r, '#3B3F4A', 7); c.save(); c.translate(lx + wx, 1580); c.rotate(-X.t*14); line(c, [[-r + 10, 0], [r - 10, 0]], 6, '#C92A2A'); c.restore(); }
    line(c, [[lx - 240, 1580 + Math.sin(X.t*14)*20], [lx + 10, 1580 + Math.sin(X.t*14)*20]], 12, '#ADB5BD');
    for (let i = 0; i < 7; i++){ const ph = (X.t*1.6 + i/7) % 1; dot(c, lx - 215 + ph*700, 1210 - ph*400 + Math.sin(i*3)*20, 30 + ph*70, ph > .5 ? '#E9ECEF' : '#FFFFFF', 6); }
  }});
  P.cbanner(c, 'GOING HOME', 540, 360, prog(gt, 33.9, 34.2), {size:96});
}, s => [[.05, 'whoosh', .6], [.2, 'ding', .5]]);

// ================================================================= 26 — "Home was Nagasaki." (night train, route on the window, push-in)
T('ym_nagasaki', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 120, 1.08], [1.5, -40, 60, 1.3]], lt);
  SET.train(c, X.t, cam, {map:c => {
    // the route drawn on the glass: Hiroshima → Nagasaki
    const k = prog(gt, 35.5, 36.3); dot(c, 760, 470, 18, '#FFE14D', 5); dot(c, 320, 760, 18, '#FF6B6B', 5);
    FX.arrow(c, [[760, 470], [600, 560], [420, 650], [320, 760]], k, {color:'#FFE14D', width:12, dash:[20, 16]});
    text(c, 'HIROSHIMA', 760, 420, 40, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:8, alpha:clamp(k*3)});
    text(c, 'NAGASAKI', 320, 820, 48, {font:FONT_T, weight:400, color:'#FF6B6B', stroke:OL, strokeW:9, alpha:clamp((k - .7)*4)});
  }});
  layer(c, cam, .9, c => {
    S.yama(c, 210, 1760, 1.25, s, lt, X, [[35.3, 'calm', 'down|down', [.7, -.2]], [35.9, 'sad', 'down|down', [.6, .2]]], {band:true});
    S.mF(c, 880, 1770, 1.25, s, lt, X, [[35.3, 'nervous', 'down|down', [-.7, 0]], [35.9, 'uhoh', 'cheek|cheek', [-.7, 0]]]);
  });
  P.cbanner(c, 'NAGASAKI', 540, 1180, prog(gt, 35.9, 36.15), {size:130, color:'#D7261E'});
}, s => [[.6, 'piano', .7]]);
})();
