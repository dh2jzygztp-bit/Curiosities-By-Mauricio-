'use strict';
// =====================================================================
//  LAIKA — shot templates, part 1 (hook → "with no way home").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio narrates AND acts inside the scenes (never in a circle) and
//  lip-syncs to the voice whenever he is on screen.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM;
Object.assign(ARM, {sip:[.45, -2.2, 'fist'], cover:[.5, -2.65, 'open'], salute:[1.9, -4.2, 'open'], hold2:[.55, -1.35, 'fist'], offer:[1.25, -.35, 'open'], present:[1.35, -.35, 'open'],
  mouth:[.35, -2.75, 'open'], cross:[.6, -2.1, 'fist'], belly:[.45, -1.9, 'open'], flex:[1.5, -2.2, 'fist'], hug:[.75, -2.1, 'open'], stop:[1.5, -1.3, 'open'], cheek:[.62, -2.62, 'open'],
  write:[.7, -1.9, 'point'], binoc:[.55, -2.85, 'fist'], ham1:[2.75, -.5, 'fist'], ham2:[1.25, .25, 'fist'], tug:[1.35, -.15, 'fist'], chest:[.5, -2.3, 'open']});
const LK = window.LK;
const HAT = {over:(cc, tt) => LK.ushanka(cc, tt, {col:'#3E3A36', fur:'#8C6B4E'}), hair:'none'};
// Mauricio with his ushanka (Moscow scenes)
S.mFh = (c, x, y, sc, s, lt, X, B, o = {}) => S.mF(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({}, HAT, o.p || {})}));
S.mBh = (c, x, y, sc, s, lt, X, B, o = {}) => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({}, HAT, o.p || {})}));
S.HAT = HAT;
// Khrushchev (medals) + scientists wearing ushankas outdoors
CAST.GUESTS.sciYh = Object.assign({}, CAST.GUESTS.sciY, {over:(cc, t) => LK.ushanka(cc, t, {col:'#2E2A26', fur:'#6A5646', star:false})});
CAST.GUESTS.sciCh = Object.assign({}, CAST.GUESTS.sciC, {over:(cc, t) => LK.ushanka(cc, t, {col:'#F1E9DC', fur:'#E3D6C2', star:false})});
S.khru = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, 'khru', x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({hold:LK.khruHold(o.hold)}, o.p || {})}));
// tea dripping off Mauricio's head (x, y = head centre, r = head radius on screen)
S.drip = function(c, x, y, r, t, k = 1){ if (k <= 0) return; const R = rng(4); for (let i = 0; i < 6; i++){ const ph = (t*1.3 + R()) % 1; c.globalAlpha = k; dot(c, x - r*.8 + R()*r*1.6, y - r*.3 + ph*r*1.6, r*(.06 + R()*.04), '#A8702F', 4); } c.globalAlpha = 1; };
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };

// ================================================================= THE HOOK: Khrushchev's fist hits LAUNCH, the tea flies into Mauricio's face, the rocket ignites.
// u = seconds since the fist hit the button (negative = before). Used by shot 1 and by the last shot (so the reel loops).
S.hook = function(c, lt, s, X, u, o = {}){
  const jolt = u >= 0 ? kick(u, [0], .5) : 0;
  const sh = shakeXY(X.t, 32*kick(u, [0, .34], .5));
  c.save(); c.translate(sh[0], sh[1]);
  const cam = {x:0, y:40 - (u > 0 ? easeOut(clamp(u/.9))*30 : 0), z:1.1 + (u > 0 ? easeOut(clamp(u/.9))*.06 : 0), r:0};
  SET.bunker(c, X.t, cam, {sky:'dawn', ignite:u > .1 ? clamp((u - .1)*3) : 0, smoke:u > .12 ? clamp((u - .12)*1.3) : 0, lift:u > .4 ? easeIn(clamp((u - .4)/1.4))*600 : 0,
    alarm:u >= 0, lookWin:u >= .05, pplExpr:u >= .05 ? 'wow' : null});
  layer(c, cam, 1, c => {
    const bx = 330, by = 1500;
    // Mauricio, sipping tea, watching the rocket
    const mx = 790, my = 2050, sc = 1.75, hx = mx, hy = my - 455*sc, hr = 92*sc;
    let expr = 'calm', armR = ARM.sip, armL = ARM.down, look = [-.7, -.55], tilt = Math.sin(X.t*2.1)*.04, headY = 0;
    if (u >= 0){ expr = u < .3 ? 'shock' : (u < .6 ? 'scream' : 'oops'); look = u < .3 ? [-.9, -.2] : [0, .3];
      const k = easeOut(prog(u, 0, .14)); armR = [lerp(ARM.sip[0], 2.5, k), lerp(ARM.sip[1], -.3, k), 'open']; armL = [lerp(.16, 2.3, k), lerp(.04, .2, k), 'open'];
      if (u > .42){ const f = Math.sin(X.t*24)*.16; armL = [.9 + f, -2.3, 'open']; armR = [.9 - f, -2.3, 'open']; }
      headY = -jolt*36; tilt = -.08 + Math.sin(X.t*2.1)*.04; }
    else if (o.endWink){ expr = u > -.2 ? 'wow' : 'wink'; look = u > -.2 ? [-.8, -.5] : [.2, 0]; }
    const hold = (cc, A) => { if (u < 0) P.teacup(cc, A.AR.hx + 6, A.AR.hy - 8, .62, -.1 + Math.sin(X.t*3)*.03); };
    MAU.mauFull(c, mx, my + jolt*18, sc, {t:X.t, expr, armL, armR, talk:o.mute ? 0 : X.talk(lt), blink:X.blink(lt), look, headY, tilt, hold});
    if (u < 0) P.steam(c, mx + 22, my - 300*sc - 30, .8, X.t, 3, .7);
    if (u >= 0){
      // the cup flies, the tea arcs onto his face
      const k = easeOut(prog(u, 0, .5)), cx = lerp(mx + 30, mx - 230, k), cy = lerp(my - 270*sc, my - 1180, Math.sin(k*Math.PI*.8)) + prog(u, .5, 1.2)*600;
      P.teaArc(c, mx + 30, my - 290*sc, hx - 10, hy - hr*.55, prog(u, .03, .32), X.t, {bend:150, lift:260, s:1.25});
      P.teacup(c, cx, cy, .8, u*10, 0);
      P.splash(c, hx, hy - hr*.4, prog(u, .3, .95), {s:1.6});
      P.stain(c, mx - 10, my - 300*sc + 20, 1.15, prog(u, .32, .55));
      S.drip(c, hx, hy, hr, X.t, clamp((u - .34)*4));
      if (u > .45) P.steam(c, hx, hy - hr*.9, 1.1, X.t, 3, clamp((u - .45)*3));
      P.impact(c, hx - 30, hy - hr - 170, prog(u, .3, .95), 'SPLASH!', {r:150, size:70, rot:.12, seed:6});
    }
    // the console + the big red button
    P.button(c, bx, by + jolt*16, .95, u >= 0 ? 1 - kick(u, [.02], .3)*.0 : 0, X.t);
    // the fist: wind-up, then down onto the button
    let fy, fx = 300, fa = -.22;
    if (u < -.12){ fy = lerp(700, 560, easeOut(prog(u, -.5, -.12))); fa = -.22 - prog(u, -.5, -.12)*.06; }
    else if (u < 0){ fy = lerp(560, by - 175, easeIn(prog(u, -.12, 0))); }
    else { fy = by - 175 + jolt*10 - easeOut(prog(u, .55, 1.2))*120; }
    P.fist(c, fx, fy, .95, fa);
    if (u >= -.12 && u < 0) P.motion(c, fx + 40, fy - 240, Math.PI/2 - .2, 3, 160);
    if (u >= 0) P.impact(c, bx - 160, by - 330, prog(u, 0, .45), 'BAM!', {r:140, size:76, rot:-.14, seed:3});
    if (u >= 0 && u < .2) burst(c, bx, by - 130, 230*easeOut(clamp(u/.2)), {color:'rgba(255,240,140,.9)', spikes:14, seed:2});
  });
  c.restore();
};
T('lk_hook', (c, lt, s, X) => S.hook(c, lt, s, X, lt - .1), s => [[.1, 'boom', 1], [.12, 'hit', .9], [.4, 'splash', 1], [.45, 'rumble', .6], [.7, 'gasp', .4]]);

// ================================================================= 2 — "into space," the rocket lifts off (camera rides up to Laika's window)
T('lk_liftoff', (c, lt, s, X) => {
  const gt = s.s + lt, lift = easeIn(clamp(lt/1.24))*900 + lt*120;
  S.frame(c, s, lt, X, [s.s + .02], () => {
    const cam = camAt([[0, 0, 140, 1.0], [.45, 0, 80, 1.04], [1.24, 0, -520 - lift*.5, 1.35]], lt);
    const sh = shakeXY(X.t, 14); c.save(); c.translate(sh[0], sh[1]);
    SET.pad(c, X.t, cam, {sky:'dawn', lift, flame:1, smoke:clamp(.35 + lt*.9), fold:1, tongue:true});
    layer(c, cam, 1, c => {
      P.sparks(c, 540, 1500, X.t, 26, 2, '#FFD43B', 1.4);
      P.debris(c, X.t, -200, 600, 1500, 1200, 10, 7, {fall:-300});
    });
    c.restore();
    speedLines(c, X.t, 540, 860, {n:28, r0:560, color:'rgba(255,255,255,.35)'});
  });
}, s => [[0, 'rumble', 1], [.05, 'whoosh', .8], [.6, 'boom', .6]]);

// ================================================================= 3 — "with no way back?" (space: Laika at the window, the way home gets crossed out)
T('lk_noback', (c, lt, s, X) => {
  const gt = s.s + lt, hitX = 2.9;
  S.frame(c, s, lt, X, [hitX], () => {
    const cam = camAt([[0, 0, 40, 1.0], [1.42, 0, -20, 1.08]], lt);
    SET.space(c, X.t, cam, {earth:[160, 2050, 900], spin:12});
    layer(c, cam, 1, c => {
      // star streaks rushing past
      const R = rng(7); for (let i = 0; i < 26; i++){ const x = R()*1300 - 100, y = ((R()*2400 + X.t*1400) % 2400) - 200; line(c, [[x, y], [x - 30, y - 140]], 5, 'rgba(255,255,255,.6)'); }
      // the return path back to Earth, then the big X
      const k = prog(gt, 2.3, 2.75);
      if (k > 0){ c.save(); c.setLineDash([26, 20]); c.lineDashOffset = -X.t*80; c.lineWidth = 14; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); const N = 30;
        for (let i = 0; i <= N*k; i++){ const u = i/N, px = lerp(760, 300, u) + Math.sin(u*Math.PI)*260, py = lerp(760, 1500, u); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore();
        if (k >= 1){ const hx = 300, hy = 1500; poly(c, [[hx - 40, hy - 70], [hx + 40, hy - 70], [hx, hy + 10]], '#FFFFFF', 8); } }
      if (gt > hitX){ const kx = easeBack(prog(gt, hitX, hitX + .2)); c.save(); c.translate(520, 1160); c.scale(kx, kx); line(c, [[-170, -170], [170, 170]], 64, OL); line(c, [[170, -170], [-170, 170]], 64, OL); line(c, [[-170, -170], [170, 170]], 44, '#E8302A'); line(c, [[170, -170], [-170, 170]], 44, '#E8302A'); c.restore(); }
      // the rocket, big, climbing: Laika's face in the window
      const ry = 2900 - lt*240, rx = -120 + lt*60;
      c.save(); c.translate(rx, ry); c.rotate(.3); P.r7(c, 0, 0, 2.2, X.t, {flame:1, tongue:gt < hitX}); c.restore();
      stamp(c, 'NO WAY BACK', 560, 520, prog(gt, hitX + .05, hitX + .25), {color:'#D7261E', size:110, rot:-.1});
    });
  });
}, s => [[0, 'whoosh', .6], [.1, 'rumble', .5], [.74, 'stamp', 1.1]]);

// ================================================================= 4 — "Sounds like an adventure, right?" (back in the bunker: Mauricio, dripping, thumbs up)
const bunkerAfter = (c, X, cam, o = {}) => SET.bunker(c, X.t, cam, Object.assign({sky:'dawn', lift:1400, ignite:1, smoke:.7, lookWin:true}, o));
T('lk_adventure', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [4.12], () => {
    const cam = camAt([[0, 40, 180, 1.18], [1.72, 60, 160, 1.26]], lt);
    bunkerAfter(c, X, cam, {pplExpr:gt > 4.1 ? 'happy' : 'wow', hop:gt > 4.1, pplArms:gt > 4.1 ? 'cheer' : null});
    layer(c, cam, 1, c => {
      const mx = 560, my = 2060, sc = 1.75;
      if (gt > 4.12) P.debris(c, X.t*.6, -100, 0, 1300, 1100, 9, 3, {fall:200});
      S.mF(c, mx, my, sc, s, lt, X, [[3.58, 'happy', 'down|thumb', [0, 0]], [4.12, 'starstruck', 'cheer|thumb'], [4.64, 'wink', 'hips|point']]);
      P.stain(c, mx - 10, my - 300*sc + 20, 1.15, 1); S.drip(c, mx, my - 455*sc, 92*sc, X.t, 1);
      P.cbanner(c, 'ADVENTURE!', 540, 520, prog(gt, 4.14, 4.4), {size:120});
      if (gt > 4.12) sparkles(c, X.t, [[180, 760], [900, 700], [260, 1100], [880, 1180], [520, 380]], {size:34});
    });
  });
}, s => [[0, 'whoosh', .4], [.56, 'sparkle', .8], [.56, 'crowd', .5], [1.06, 'pop', .6]]);

// ================================================================= 5 — "WRONG." (record scratch: everything freezes grey, the grin drops)
T('lk_wrong', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 5.42;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 60, 160, 1.26], [1.2, 70, 170, 1.34]], lt);
    const XF = Object.assign({}, X, {t:gt < hit ? X.t : s.s + .12});
    c.save(); if (gt >= hit) c.filter = 'grayscale(1)';
    bunkerAfter(c, XF, cam, {pplExpr:'happy', pplArms:'cheer'});
    c.restore(); c.filter = 'none';
    layer(c, cam, 1, c => {
      const mx = 560, my = 2060, sc = 1.75;
      S.mF(c, mx, my, sc, s, lt, X, [[5.30, 'wink', 'hips|point'], [hit, 'oops', 'down|down', [0, .2]], [5.9, 'sad', 'down|down']]);
      P.stain(c, mx - 10, my - 300*sc + 20, 1.15, 1); S.drip(c, mx, my - 455*sc, 92*sc, X.t, 1);
      stamp(c, 'WRONG.', 540, 640, prog(gt, hit, hit + .18), {color:'#D7261E', size:170, rot:-.14});
    });
  });
}, s => [[.12, 'stamp', 1.2]]);

// ================================================================= 6 — "Moscow, 1957." (tilt down from the domes to the snowy street; Mauricio arrives shivering)
T('lk_moscow', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -520, 1.25], [.9, 0, -120, 1.05], [1.7, 0, -60, 1.02]], lt);
  SET.moscow(c, X.t, cam, {tramX:lerp(-700, 900, lt/1.7)});
  layer(c, cam, 1, c => {
    const mx = S.walkX(gt, 6.5, 7.6, -140, 330), walking = gt < 7.6;
    S.mFh(c, mx, 1880, 1.3, s, lt, X, [[6.5, 'nervous', 'cross|cross', [.5, 0]], [7.6, 'wow', 'cross|cross', [.3, -.3]]], {p:{walk:walking ? X.t*8 : 0, shake:.25}});
    P.breath(c, mx + 70, 1880 - 430*1.3, X.t, 1.1, 1);
    P.laika(c, 860, 1880, .75, X.t, {expr:'sniff', wag:6});
  });
  P.cbanner(c, 'MOSCOW, 1957', 540, 560, prog(gt, 6.62, 6.9), {size:118});
}, s => [[0, 'wind', .6], [.12, 'pop', .7]]);

// ================================================================= 7 — "A tiny stray dog roams…" (tracking shot: Laika trots along the street)
T('lk_stray', (c, lt, s, X) => {
  const gt = s.s + lt, lx = S.walkX(gt, 8.2, 9.8, 260, 900);
  const cam = camAt([[0, -220, 130, 1.1], [1.6, 200, 120, 1.16]], lt);
  SET.moscow(c, X.t, cam, {tramX:1400 - lt*500});
  layer(c, cam, 1, c => {
    P.laika(c, lx, 1880, .95, X.t, {trot:1, wag:10, expr:'calm', look:[.4, 0]});
    S.mFh(c, lx - 280, 1880, 1.25, s, lt, X, [[8.2, 'happy', 'down|point', [.6, 0]], [9.36, 'love', 'hug|hug', [.6, .1]]], {p:{walk:X.t*8}});
    P.breath(c, lx - 210, 1880 - 430*1.25, X.t, 1, 1);
    P.tag(c, 'STRAY', lx + 60, 1500, prog(gt, 8.66, 8.9), {t:X.t, size:64, to:[lx + 60, 1690]});
  });
}, s => [[.46, 'pop', .6], [.2, 'tick', .3], [.5, 'tick', .3], [.8, 'tick', .3]]);

// ================================================================= 8 — "the freezing streets." (Laika shivering by the bin; Mauricio leans in with a sausage)
T('lk_freezing', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 360, 260, 1.55], [1.26, 330, 230, 1.62]], lt);
  SET.moscow(c, X.t, cam, {ppl:false, tramX:-900});
  layer(c, cam, 1, c => {
    P.laika(c, 1120, 1880, 1.0, X.t, {expr:gt < 10.5 ? 'shiver' : 'happy', wag:gt > 10.5 ? 14 : 0, crouch:gt < 10.5 ? .3 : 0, flip:true, look:[-.6, -.2], tongue:gt > 10.5});
    // snow piling on her back + a frost thermometer on the wall
    c.save(); c.beginPath(); c.ellipse(1080, 1880 - 205, 70, 18, 0, Math.PI, 0); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore();
    c.save(); c.translate(1420, 1230); P.thermo(c, 0, 0, .5, .08, X.t); c.restore(); text(c, '-25°', 1420, 1370, 46, {font:FONT_T, weight:400, color:'#3A86FF', stroke:OL, strokeW:8});
    const lean = lerp(0, .22, ease(prog(gt, 10.3, 10.6)));
    S.mFh(c, 640, 1900, 1.35, s, lt, X, [[9.8, 'sad', 'cross|cross', [.8, .3]], [10.4, 'happy', 'down|offer', [.9, .4]]], {p:{lean, hold:(cc, A) => { if (gt > 10.3) P.sausage(cc, A.AR.hx + 40, A.AR.hy - 10, .7, .2); }}});
    P.breath(c, 720, 1900 - 430*1.35, X.t, 1.1, 1); P.breath(c, 1000, 1880 - 260, X.t + .5, .7, -1);
    if (gt < 10.4) P.motion(c, 1120, 1600, 0, 3, 60);
  });
}, s => [[0, 'wind', .7], [.7, 'pop', .6], [.9, 'heart', .5]]);

// ================================================================= 9 — "Her name? Laika." (big face, head tilt, name tag)
T('lk_name', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [11.96], () => {
    const cam = camAt([[0, 300, 120, 1.7], [1.38, 320, 100, 1.78]], lt);
    SET.moscow(c, X.t, cam, {ppl:false, tramX:-900});
    const tilt = gt < 11.2 ? 0 : (gt < 11.9 ? -.28*easeBack(prog(gt, 11.2, 11.45)) : -.1);
    P.laikaFace(c, 520, 1000, 2.6, X.t, {tilt, tongue:gt > 11.9});
    if (gt > 11.15 && gt < 11.9) P.qmarks(c, 520, 700, X.t, 2);
    P.tag(c, 'LAIKA', 560, 1420, prog(gt, 11.98, 12.22), {t:X.t, size:96, color:'#E03131', to:[540, 1250]});
    if (gt > 11.96){ const k = easeBack(prog(gt, 11.96, 12.2)); c.save(); c.translate(860, 640 - (gt - 11.96)*120); c.scale(k, k); c.fillStyle = '#FF3B5C'; MAU.heart(c, 0, 0, 46); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.restore(); }
    // Mauricio at the edge, in love with her
    S.mBh(c, 930, 1760, 1.6, s, lt, X, [[11.06, 'wow', 'idle', [-.8, -.4]], [11.96, 'love', 'cheeks', [-.8, -.3]]], {lean:-.12});
    P.snow(c, X.t, -100, -100, 1300, 2100, 30, 3, 1.4, 30);
  });
}, s => [[.1, 'boing', .5], [.9, 'pop', .8], [.95, 'heart', .7]]);

// ================================================================= 10 — "Why a stray?" (Mauricio wonders; big word)
T('lk_why', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [12.88], () => {
    const cam = camAt([[0, 0, 60, 1.25], [1.08, 20, 40, 1.3]], lt);
    SET.moscow(c, X.t, cam, {tramX:200 + lt*600});
    layer(c, cam, 1, c => { P.laika(c, 860, 1900, .9, X.t, {expr:'happy', wag:12, flip:true, look:[-.5, 0]}); P.sausage(c, 760, 1890, .5, .1); });
    S.mBh(c, 470, 1160, 2.3, s, lt, X, [[12.44, 'think', 'chin', [.6, -.6]], [12.88, 'confused', 'shrug', [0, 0]]]);
    slam(c, 'WHY A STRAY?', 540, 420, prog(gt, 12.88, 13.12), {size:132, color:'#FFE14D'});
  });
}, s => [[.44, 'boing', .7]]);

// ================================================================= 11 — "Scientists figured street dogs…" (two scientists in the snow check Laika)
T('lk_scientists', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 80, 80, 1.15], [1.58, 60, 60, 1.2]], lt);
  SET.moscow(c, X.t, cam, {tramX:-300 + lt*400});
  layer(c, cam, 1, c => {
    const sx = S.walkX(gt, 13.52, 14.2, 1300, 900);
    S.g(c, 'sciYh', sx, 1880, 1.15, s, lt, X, [[13.52, 'talk', 'down|down'], [14.2, 'think', 'down|chin', [-.6, .4]], [14.66, 'happy', 'down|point', [-.6, .4]]], {p:{walk:gt < 14.2 ? X.t*8 : 0, hold:(cc, A) => P.clipboard(cc, A.AL.hx, A.AL.hy - 40, .8, .1)}, talk:X.talk(lt)*0});
    S.g(c, 'sciCh', sx + 240, 1880, 1.05, s, lt, X, [[13.52, 'neutral', 'down|down'], [14.3, 'wow', 'down|fwd', [-.7, .5]]], {p:{walk:gt < 14.2 ? X.t*8 + 1 : 0}});
    P.laika(c, 560, 1880, .9, X.t, {expr:'happy', wag:12, look:[.6, -.1]});
    S.mFh(c, 230, 1890, 1.3, s, lt, X, [[13.52, 'wow', 'down|point', [.8, 0]], [14.66, 'happy', 'present|down', [.4, 0]]]);
    P.breath(c, 300, 1890 - 430*1.3, X.t, 1, 1);
  });
}, s => [[.1, 'pop', .5], [.75, 'tick', .4]]);

// ================================================================= 12 — "…were tough enough to survive cold and hunger." (Comandante file card + Mauricio acts each word)
T('lk_tough', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [15.16, 16.14, 16.70], () => {
    const cam = camAt([[0, 0, 0, 1], [2.14, 0, 20, 1.04]], lt);
    SET.moscow(c, X.t, cam, {ppl:false, tramX:-900});
    fillAll(c, 'rgba(20,30,50,.35)');
    P.fileCard(c, 540, 700, prog(gt, 15.1, 15.4), gt, {title:'STREET DOG FILE', name:'LAIKA', photoBg:'#E7F0F6', photo:(cc, x, y, t) => FX.icon(cc, 'dog', x, y, 1.0, t, {tongue:true}),
      rows:[['TOUGH', true, 15.2], ['COLD', true, 16.16], ['HUNGER', true, 16.72]]});
    layer(c, cam, 1, c => {
      const shiv = gt > 16.1 && gt < 16.7;
      S.mFh(c, 540, 2030, 1.3, s, lt, X, [[15.1, 'determined', 'flex|flex'], [16.14, 'nervous', 'cross|cross', [.2, .2]], [16.7, 'oops', 'belly|belly', [0, .5]]], {p:{shake:shiv ? .6 : 0}});
      if (shiv) P.breath(c, 620, 2030 - 430*1.3, X.t, 1.1, 1);
      if (gt > 16.7){ text(c, 'GRRR…', 820, 1520, 64, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:10, rot:-.1, alpha:clamp((gt - 16.7)*5)}); }
    });
  });
}, s => [[.1, 'whoosh', .5], [.12, 'ding', .7], [1.06, 'ding', .7], [1.62, 'ding', .7], [1.66, 'boing', .4]]);

// ================================================================= 13 — "So they trained her in tiny cages" (the cage shrinks; Mauricio takes notes)
T('lk_cages', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [18.22, 18.54], () => {
    const cam = camAt([[0, 0, 140, 1.12], [1.62, 30, 180, 1.25]], lt);
    SET.lab(c, X.t, cam, {centrifuge:true, spin:.6});
    layer(c, cam, 1, c => {
      const step = gt < 18.22 ? 0 : (gt < 18.54 ? 1 : 2), sz = [[420, 380], [300, 280], [200, 190]][step], pk = kick(gt, [18.22, 18.54], .25);
      P.cage(c, 700, 1860, sz[0]*(1 + pk*.06), sz[1]*(1 - pk*.06), {inside:(cc) => P.laika(cc, -4, -14, [.95, .72, .5][step], X.t, {expr:'sad', crouch:step*.4, noShadow:true, wag:0})});
      ['BIG', 'SMALL', 'TINY'].forEach((w, i) => { if (step === i) P.tag(c, w, 700 + 60, 1860 - sz[1] - 120, prog(gt, [17.3, 18.22, 18.54][i], [17.3, 18.22, 18.54][i] + .2), {t:X.t, size:62}); });
      S.mF(c, 250, 1900, 1.35, s, lt, X, [[17.24, 'neutral', 'hold2|write', [.7, .3]], [18.22, 'sad', 'hold2|write', [.8, .4]]], {p:{hold:(cc, A) => P.clipboard(cc, A.AL.hx + 30, A.AL.hy - 50, .9, -.2)}});
    });
  });
}, s => [[.98, 'chain', .6], [1.3, 'chain', .6]]);

// ================================================================= 14 — "and spinning machines." (centrifuge; Mauricio tries it, comes out dizzy)
T('lk_spin', (c, lt, s, X) => {
  const gt = s.s + lt, sw = 19.5;
  if (gt < sw){
    const cam = camAt([[0, 220, 280, 1.5], [.64, 240, 260, 1.62]], lt);
    SET.lab(c, X.t, cam, {centrifuge:false});
    layer(c, cam, 1, c => { P.centrifuge(c, 560, 1800, 1.15, X.t*9, X.t, {who:'dog'}); speedLines(c, X.t, 560, 1300, {n:22, r0:420, color:'rgba(255,255,255,.4)'}); });
    stamp(c, 'SPIN!', 780, 520, prog(gt, 19.2, 19.36), {color:'#E8590C', size:120, rot:.12});
  } else {
    const cam = camAt([[0, 0, 160, 1.2], [.9, 10, 170, 1.24]], lt - (sw - s.s));
    SET.lab(c, X.t, cam, {spin:6});
    layer(c, cam, 1, c => {
      const wob = Math.sin(X.t*7)*.2;
      S.mF(c, 520 + Math.sin(X.t*5)*60, 1900, 1.5, s, lt, X, [[sw, 'dizzy', 'flail|flail']], {p:{lean:wob}});
      P.stars(c, 520 + Math.sin(X.t*5)*60, 1900 - 1.5*560, 130, X.t, 5);
    });
  }
}, s => [[0, 'whoosh', .8], [.3, 'whoosh', .6], [.64, 'boing', .8], [.8, 'twinkle', .6]]);

// ================================================================= 15 — "Then, Soviet leader Nikita Khrushchev" (the Kremlin: he marches in; Mauricio salutes, sweating)
T('lk_khru', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [21.9], () => {
    const cam = camAt([[0, -40, 60, 1.05], [1.0, 0, 60, 1.1], [1.9, 40, 80, 1.18]], lt);
    SET.kremlin(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      const kx = S.walkX(gt, 20.4, 21.4, 1250, 700);
      S.khru(c, kx, 1880, 1.35, s, lt, X, [[20.4, 'angry', 'down|down', [-.6, 0]], [21.4, 'angry', 'hips|hips', [-.4, 0]], [21.9, 'rage', 'hips|point', [-.4, .1]]], {p:{walk:gt < 21.4 ? X.t*7 : 0, flip:false}});
      S.mF(c, 250, 1900, 1.3, s, lt, X, [[20.4, 'nervous', 'down|down', [.8, 0]], [20.9, 'nervous', 'down|salute', [.8, 0]]], {p:{sweat:1}});
    });
    P.tag(c, 'SOVIET LEADER', 760, 1100, prog(gt, 21.2, 21.4), {t:X.t, size:56});
    P.cbanner(c, 'NIKITA KHRUSHCHEV', 540, 520, prog(gt, 21.55, 21.85), {size:96});
  });
}, s => [[0, 'march', .7], [1.2, 'pop', .6], [1.5, 'sting', .7]]);

// ================================================================= 16 — "demanded a new launch," (wind-up… SLAM! papers fly, Mauricio jumps)
T('lk_slam', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 22.44;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 220, 1.32], [1.56, 20, 240, 1.4]], lt);
    SET.kremlin(c, X.t, cam, {papers:gt > hit});
    layer(c, cam, 1, c => {
      const j = kick(gt, [hit], .4);
      S.khru(c, 540, 1760, 1.45, s, lt, X, [[22.3, 'angry', 'down|cheer', [0, -.2]], [hit, 'rage', 'down|fwd', [0, .3]], [23.1, 'rage', 'down|point', [.3, 0]]], {p:{headY:-j*20}});
      SET.desk(c, 540, 1500 + j*16, 1100, X.t, {});
      S.mF(c, 950, 1980 - j*120, 1.25, s, lt, X, [[22.3, 'nervous', 'down|down', [-.6, 0]], [hit, 'shock', 'up|up', [-.6, -.2]], [22.9, 'nervous', 'cover|down', [-.6, 0]]]);
      P.impact(c, 300, 1360, prog(gt, hit, hit + .5), 'BAM!', {r:160, size:84, rot:-.12});
      if (gt > 23.1) P.bubble(c, 220, 820, 300, 260, prog(gt, 23.12, 23.32), [120, 220], cc => FX.icon(cc, 'rocket', 0, 0, .55, X.t, {flame:true}));
    });
  });
}, s => [[.14, 'hit', 1], [.15, 'boom', .7], [.8, 'pop', .6]]);

// ================================================================= 17 — "in less than a month." (calendar pages rip off; stamp)
T('lk_month', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [24.66], () => {
    const cam = camAt([[0, 0, 60, 1.1], [1.36, 0, 40, 1.16]], lt);
    SET.kremlin(c, X.t, cam, {});
    fillAll(c, 'rgba(20,20,40,.25)');
    layer(c, cam, 1, c => {
      const days = Math.min(30, Math.floor(prog(gt, 23.9, 24.62)*26) + 4), mon = 'OCT';
      for (let i = 0; i < 4; i++){ const u = ((gt*6 + i/4) % 1); if (gt < 24.62) { c.save(); c.translate(560 + u*700, 760 - u*400 + u*u*300); c.rotate(u*3); box(c, -120, -150, 240, 300, '#FFFDF5', 7, 14); c.restore(); } }
      P.calendar(c, 560, 820, 1.05, 1, mon, days, 1957, {rot:-.04});
      stamp(c, '< 1 MONTH!', 560, 1170, prog(gt, 24.66, 24.86), {color:'#D7261E', size:110, rot:-.12});
      S.khru(c, 170, 1900, 1.2, s, lt, X, [[23.86, 'angry', 'down|pointHi', [.6, -.4]]]);
      S.mF(c, 900, 1920, 1.25, s, lt, X, [[23.86, 'nervous', 'mouth|mouth', [-.6, -.3]], [24.66, 'shock', 'cheek|cheek', [-.4, -.2]]], {p:{sweat:1}});
    });
  });
}, s => [[0, 'scrape', .5], [.3, 'tick', .5], [.5, 'tick', .5], [.7, 'tick', .5], [.8, 'stamp', 1.1]]);

// ================================================================= 18 — "So, engineers rushed the ship," (workshop: hammering, sparks, the clock spins)
T('lk_rush', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -40, 120, 1.08], [1.0, 20, 140, 1.16], [1.96, 60, 160, 1.2]], lt);
  SET.shop(c, X.t, cam, {clockSpin:60, sparks:[700, 1240]});
  layer(c, cam, 1, c => {
    const hk = .5 + .5*Math.sin(X.t*18), arm = [lerp(ARM.ham2[0], ARM.ham1[0], hk), lerp(ARM.ham2[1], ARM.ham1[1], hk), 'fist'];
    S.mF(c, 860, 1900, 1.35, s, lt, X, [[25.22, 'determined', 'down|down', [-.6, -.2]], [26.08, 'nervous', 'down|down', [-.6, -.2]]],
      {p:{armR:arm, flip:true, sweat:1, hold:(cc, A) => P.hammer(cc, A.AR.hx, A.AR.hy, .75, Math.PI - A.AR.ang)}});
    for (const [who, x0, v, ph] of [['eng2', -300, 520, 0], ['eng3', 1500, -560, 2]]){ const x = x0 + (gt - 25.22)*v; CAST.ball(c, who, x, 1960, 1.0, {t:X.t + ph, walk:X.t*14 + ph, flip:v < 0, expr:'nervous', armL:'hold', armR:'hold', look:[v > 0 ? .5 : -.5, 0], hold:(cc, A) => box(cc, A.AL.hx - 20, A.AL.hy - 70, A.AR.hx - A.AL.hx + 40, 70, '#ADB5BD', 6, 6)}); }
    P.tag(c, '4 WEEKS!', 640, 820, prog(gt, 26.1, 26.3), {t:X.t, size:72});
    speedLines(c, X.t, 540, 1000, {n:20, r0:620, color:'rgba(255,255,255,.25)'});
  });
}, s => [[0, 'clink', .6], [.2, 'clink', .5], [.4, 'clink', .6], [.6, 'clink', .5], [.86, 'pop', .6], [1.0, 'clink', .5], [1.3, 'clink', .5]]);

// ================================================================= 19 — "with no way home." (RETURN PLAN card: NONE)
T('lk_nohome', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 27.86;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 0, 1], [.96, 0, 10, 1.04]], lt);
    SET.paper(c, X.t, cam, {col:'#F1E3C4'});
    P.card(c, 540, 760, 820, 900, prog(gt, 27.18, 27.4), 'RETURN PLAN', (cc, w, h) => {
      // up: OK, down: nothing
      cc.save(); cc.translate(-170, 60); FX.icon(cc, 'rocket', 0, 0, .9, X.t, {flame:true}); cc.restore();
      cc.save(); cc.translate(-170, -170); line(cc, [[0, 60], [0, -40]], 26, '#2FB344'); poly(cc, [[-40, -30], [40, -30], [0, -90]], '#2FB344', 6); cc.restore();
      cc.save(); cc.translate(170, 60); cc.setLineDash([22, 16]); line(cc, [[0, -200], [0, 160]], 14, '#ADB5BD'); cc.setLineDash([]); FX.icon(cc, 'question', 0, 0, .7, X.t); cc.restore();
      text(cc, 'UP: ✓', -170, 330, 60, {font:FONT_T, weight:400, color:'#2FB344'}); text(cc, 'DOWN: ?', 170, 330, 60, {font:FONT_T, weight:400, color:'#ADB5BD'});
    });
    stamp(c, 'NONE', 680, 900, prog(gt, hit, hit + .18), {color:'#D7261E', size:180, rot:-.18});
    S.mB(c, 540, 1600, 1.9, s, lt, X, [[27.18, 'wow', 'idle', [0, -.6]], [hit, 'shock', 'cheeks', [0, -.5]]]);
  });
}, s => [[0, 'whoosh', .5], [.68, 'stamp', 1.2]]);

})();
