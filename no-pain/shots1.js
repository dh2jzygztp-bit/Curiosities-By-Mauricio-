'use strict';
// =====================================================================
//  NO PAIN — shot templates, part 1 (hook → "Ouch!").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio is a character in the scenes (never in a circle badge) and
//  lip-syncs to the voiceover whenever he is on screen.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, beatAt, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P} = NP;
const S = NP.S = {};

// ---------------------------------------------------------------- shared helpers
// full-body arm presets (shoulder angle, elbow bend, glove)
const ARM = Object.assign({}, MAU.ARMS, {clap:[.95, -1.75, 'open'], hold:[.6, -1.45, 'fist'], beg:[1.0, -1.2, 'open'], hug:[1.3, -1.75, 'open'], out:[1.57, 0, 'open'],
  fan:[1.0, -2.3, 'open'], flail:[2.6, .6, 'open'], low:[.45, .35, 'open'], tickle:[1.75, -.35, 'fist'], give:[1.35, -.4, 'fist'], cheerL:[2.8, .2, 'fist'], bow:[.3, -.2, 'open']});
const armOf = a => typeof a === 'string' ? (ARM[a] || ARM.down) : a;
const mixA = (a, b, k) => { a = armOf(a); b = armOf(b); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < .5 ? a[2] : b[2]]; };
S.ARM = ARM;
// beats: [[t, expr, pose, look], ...] in GLOBAL voice time
function beat(B, gt){ return beatAt(B, gt, .14); }
// Mauricio, bust framing
S.mB = function(c, x, y, sc, s, lt, X, B, o = {}){
  const gt = s.s + lt, b = beat(B, gt), bump = 1 - clamp(b.since/.14);
  MAU.mauBust(c, x, y, sc, {t:X.t, expr:b.cur[1], poseObj:MAU.mixPose(b.prev[2] || 'idle', b.cur[2] || 'idle', b.k), talk:o.mute ? 0 : X.talk(lt), blink:X.blink(lt),
    headY:-bump*12 + (o.headY || 0), tilt:Math.sin(X.t*2.1)*.035 + (o.tilt || 0), look:b.cur[3] || o.look, shake:o.shake || (['shock', 'scream'].includes(b.cur[1]) ? .5 : 0), lean:o.lean, prop:o.prop, headX:o.headX});
};
// Mauricio, full body.  pose = 'armL|armR'
S.mF = function(c, x, y, sc, s, lt, X, B, o = {}){
  const gt = s.s + lt, b = beat(B, gt), bump = 1 - clamp(b.since/.14);
  const [pl, pr] = (b.prev[2] || 'down|down').split('|'), [al, ar] = (b.cur[2] || 'down|down').split('|');
  MAU.mauFull(c, x, y, sc, Object.assign({t:X.t, expr:b.cur[1], armL:mixA(pl, al, b.k), armR:mixA(pr, ar, b.k), talk:o.mute ? 0 : X.talk(lt), blink:X.blink(lt),
    headY:-bump*10 + (o.headY || 0), tilt:Math.sin(X.t*2.1)*.04 + (o.tilt || 0), look:b.cur[3] || o.look, shake:['shock', 'scream'].includes(b.cur[1]) ? .5 : 0}, o.p || {}));
};
// a guest (CAST.ball).  pose = 'armL|armR'
S.g = function(c, who, x, y, sc, s, lt, X, B, o = {}){
  const gt = s.s + lt, b = beat(B, gt), bump = 1 - clamp(b.since/.14);
  const [pl, pr] = (b.prev[2] || 'down|down').split('|'), [al, ar] = (b.cur[2] || 'down|down').split('|');
  const seed = o.seed ?? (x*.37 + y*.11);
  CAST.ball(c, who, x, y, sc, Object.assign({t:X.t + seed*.1, expr:b.cur[1], armL:mixA(pl, al, b.k), armR:mixA(pr, ar, b.k), look:b.cur[3] || o.look,
    blink:((X.t + seed) % 3.9) > 3.76, headY:-bump*10, tilt:Math.sin(X.t*2 + seed)*.04, phase:seed, talk:o.talk || 0}, o.p || {}));
};
// camera punch for impacts (global times) + shake
S.frame = function(c, s, lt, X, bangs, body, o = {}){
  const gt = s.s + lt, k = kick(gt, bangs || [], .3), sh = shakeXY(X.t, (o.shake || 0) + 26*kick(gt, bangs || [], .45));
  c.save(); c.translate(W/2 + sh[0], H/2 + sh[1]); const z = 1 + (o.punch ?? .1)*k; c.scale(z, z); c.translate(-W/2, -H/2); body(gt); c.restore();
};
S.walkX = (gt, t0, t1, x0, x1) => lerp(x0, x1, clamp((gt - t0)/(t1 - t0)));
const T = (name, draw, sfx) => { TPL[name] = {dur:1.5, draw, sfx: sfx ? (s => sfx(s).map(([g, k, v]) => [g - s.s, k, v ?? 1])) : null}; };
S.T = T;
const flashRed = (c, a) => { if (a > 0){ c.save(); c.fillStyle = `rgba(255,40,40,${a})`; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore(); } };
S.flashRed = flashRed;

// ================================================================= 1 & 50 — HOOK / ENDING (same framing so the reel loops)
S.hook = function(c, lt, s, X, o){
  const gt = s.s + lt;
  const cam = camAt(o.cam, lt);
  SET.kitchen(c, X.t, cam, {});
  layer(c, cam, 1, c => S.mB(c, 540, 1350, 2.25, s, lt, X, o.beats));
  if (o.banner) P.cbanner(c, o.banner, 540, 360, o.bk(gt), {size:o.size || 128});
};
T('np_hook', (c, lt, s, X) => S.frame(c, s, lt, X, [1.02], gt => S.hook(c, lt, s, X, {
  cam:[[0, 0, 40, 1.0], [1.78, 10, 20, 1.1]],
  beats:[[0, 'smug', 'pointCam'], [.76, 'wow', 'pointCam'], [1.24, 'think', 'chin', [.6, -.6]], [1.6, 'oops', 'cheeks']],
  banner:'NO PAIN?', bk:g => prog(g, .02, .3)})),
  s => [[.05, 'boom', .7], [1.02, 'pop', .6]]);

// ================================================================= 2 — "couldn't feel pain?" toe stub, zero pain
T('np_stub', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 2.30, after = gt >= hit;
  const cam = camAt([[0, -20, 130, 1.16], [1.52, 40, 150, 1.24]], lt);
  const jolt = kick(gt, [hit], .5);
  S.frame(c, s, lt, X, [hit], () => {
    SET.kitchen(c, X.t, cam, {tableX:820, jolt});
    layer(c, cam, 1, c => {
      const x = after ? 728 - kick(gt, [hit], .25)*14 : S.walkX(gt, 1.78, hit, 380, 728), walk = after ? 0 : gt*11, bob = after ? 0 : -Math.abs(Math.sin(gt*11))*10;
      S.mF(c, x, 1740 + bob, 1.55, s, lt, X, [[1.78, 'happy', 'relax|relax'], [hit, 'neutral', 'down|down', [0, .9]], [2.62, 'deadpan', 'down|down', [0, .9]], [2.9, 'smug', 'shrug|shrug']], {p:{walk}});
      P.impact(c, 870, 1690, prog(gt, hit, hit + .5), 'BONK!', {r:140, size:66});
      if (after) P.motion(c, 760, 1700, -.3, 3, 90);
    });
    if (gt > 2.55) P.gauge(c, 820, 560, .62*easeBack(prog(gt, 2.55, 2.8)), 0, X.t, {label:'PAIN'});
  });
}, s => [[2.30, 'bonk'], [2.30, 'hit', .6], [2.55, 'pop'], [2.9, 'boing', .5]]);

// ================================================================= 3 — "No stubbed toes" (steps on a toy brick)
T('np_brick', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 3.92;
  const cam = camAt([[0, -40, 330, 1.3], [1.26, 0, 320, 1.38]], lt);
  S.frame(c, s, lt, X, [hit], () => {
    SET.kitchen(c, X.t, cam, {tableX:900, chairX:-200});
    layer(c, cam, 1, c => {
      const lift = gt < hit ? easeOut(prog(gt, 3.45, 3.78)) : 1 - easeOut(prog(gt, hit, hit + .08));
      P.brick(c, 640, 1792 + (gt > hit ? 6 : 0), 1.05);
      S.mF(c, 560, 1800, 1.5, s, lt, X, [[3.3, 'happy', 'relax|relax'], [hit, 'calm', 'down|down', [0, .9]], [4.18, 'happy', 'down|thumb']], {p:{kneeR:lift}});
      P.impact(c, 700, 1740, prog(gt, hit, hit + .5), 'CRUNCH!', {r:150, size:60, seed:7});
      if (gt > 4.12) P.tag(c, 'NO OUCH!', 820, 980, prog(gt, 4.12, 4.32), {t:X.t, size:70});
    });
  });
}, s => [[3.92, 'bonk'], [3.94, 'snap', .8], [4.12, 'pop']]);

// ================================================================= 4 — "no headaches" (bonks his head on a cabinet door)
T('np_cabinet', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 4.78;
  const cam = camAt([[0, -40, -40, 1.32], [.92, -30, -70, 1.4]], lt);
  S.frame(c, s, lt, X, [hit], () => {
    SET.kitchen(c, X.t, cam, {table:false, chairX:900});
    layer(c, cam, 1, c => {
      const rise = gt < hit ? easeIn(prog(gt, 4.56, hit)) : 1, crouch = (1 - rise)*90 + kick(gt, [hit], .3)*30;
      S.mF(c, 420, 1760 + crouch, 1.6, s, lt, X, [[4.56, 'happy', 'relax|relax'], [hit, 'dizzy', 'down|down'], [5.12, 'happy', 'down|thumb']], {p:{kneeL:(1 - rise)*.6, kneeR:(1 - rise)*.6}});
      if (gt > hit && gt < 5.3) P.stars(c, 420, 760 + crouch, 120, X.t);
      P.impact(c, 560, 780, prog(gt, hit, hit + .45), 'BONK!', {r:130, size:62, seed:3, rot:.1});
    });
    // the open cabinet door, sticking out in front (near layer)
    layer(c, cam, 1.12, c => {
      const sw = kick(gt, [hit], .5)*Math.sin(X.t*40)*.06;
      c.save(); c.translate(260, 560); c.rotate(sw); poly(c, [[0, 0], [420, 40], [420, 300], [0, 330]], '#C98B4B', 9); poly(c, [[30, 30], [390, 64], [390, 276], [30, 300]], '#B97A3E', 6); dot(c, 370, 170, 12, '#F2E6D0', 5); c.restore();
      box(c, -300, 470, 560, 380, '#C98B4B', 9, 8);
    });
  });
}, s => [[4.78, 'bonk'], [4.8, 'boing', .6], [5.12, 'sparkle', .6]]);

// ================================================================= 5 — "no shots at the doctor"
T('np_shot', (c, lt, s, X) => {
  const gt = s.s + lt, poke = 5.86;
  const cam = camAt([[0, 40, -20, 1.2], [1.42, 60, -30, 1.26]], lt);
  S.frame(c, s, lt, X, [poke], () => {
    SET.sci(c, X.t, cam, {scopeX:-200, beakerX:980});
    layer(c, cam, 1, c => {
      S.mF(c, 360, 1760, 1.5, s, lt, X, [[5.48, 'nervous', 'down|out'], [poke, 'deadpan', 'down|out'], [6.3, 'smug', 'hips|out']]);
      const push = prog(gt, poke, poke + .35), nx = lerp(820, 690, easeOut(prog(gt, 5.5, poke)));
      S.g(c, 'nurse', 860, 1760, 1.5, s, lt, X, [[5.48, 'happy', 'give|give'], [6.2, 'shock', 'give|give']], {p:{flip:true}});
      P.syringe(c, nx, 1210, .9, Math.PI, push);
      if (gt > 6.2) P.qmarks(c, 860, 1080, X.t, 2);
    });
  });
}, s => [[5.86, 'pop', .7], [6.0, 'zap', .3], [6.22, 'boing', .5]]);

// ================================================================= 6 — "Superpower, right?"
T('np_hero', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [6.98], () => {
    c.save(); c.translate(W/2, H/2); c.rotate(-.03); c.scale(1.04 + .04*ease(lt/1.24), 1.04 + .04*ease(lt/1.24)); c.translate(-W/2, -H/2);
    FX.bg(c, X.t, {type:'sunburst', a:'#FFD43B', b:'#FF922B', cy:900, spin:.4});
    speedLines(c, X.t, 540, 900, {n:30, color:'rgba(255,255,255,.55)', inner:520});
    // a skyline at the bottom so the frame is grounded
    c.fillStyle = '#E8590C'; for (let i = 0; i < 10; i++){ const h = 200 + ((i*97) % 240); box(c, -60 + i*130, 1880 - h, 124, h + 100, '#E8590C', 7); for (let k = 0; k < 4; k++) box(c, -36 + i*130, 1900 - h + k*60, 26, 26, '#FFD43B', 4); }
    P.cape(c, 540, 1720, 1.75, X.t);
    S.mF(c, 540, 1720, 1.75, s, lt, X, [[6.9, 'determined', 'hips|hips'], [7.5, 'wink', 'hips|thumb']]);
    // chest emblem: a zero
    c.save(); c.translate(540, 1720 - 268*1.75); dot(c, 0, 0, 48, '#FFD43B', 8); text(c, '0', 0, 4, 64, {font:FONT_T, weight:400, color:'#E03131'}); c.restore();
    sparkles(c, X.t, [[200, 700], [880, 640], [160, 1300], [920, 1250], [540, 380]], {size:34});
    c.restore();
    P.cbanner(c, 'SUPERPOWER?', 540, 330, prog(gt, 6.98, 7.2), {size:120});
  });
}, s => [[6.98, 'sparkle'], [6.98, 'whoosh', .7], [7.56, 'ding', .5]]);

// ================================================================= 7 — "Wrong." (record scratch)
T('np_wrong', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [8.22], () => {
    FX.bg(c, X.t, {type:'alarm'});
    S.mB(c, 540, 1300, 2.3, s, lt, X, [[8.14, 'shock', 'cheeks']], {shake:.8});
    stamp(c, 'WRONG!', 540, 560, prog(gt, 8.22, 8.42), {size:170});
  }, {shake:6});
}, s => [[8.22, 'stamp'], [8.24, 'boom', .6]]);

// ================================================================= 8 — "In Pakistan,"
T('np_pakistan', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -760, 1.0], [.6, 0, -40, 1.02], [1.06, 30, -30, 1.06]], lt);
  SET.street(c, X.t, cam, {rickDrive:120, rickX:1100});
  layer(c, cam, 1, c => {
    for (const [who, x0, dir, y, sc] of [['vendor', 120, 0, 1520, .95], ['woman2', 300, 60, 1500, .9], ['man3', 900, -50, 1510, .92]]){ const x = x0 + dir*lt; S.g(c, who, x, y, sc, s, lt, X, [[0, 'happy', 'relax|relax']], {p:{walk:dir ? X.t*9 : 0}}); }
    const mx = S.walkX(gt, 8.8, 9.6, -120, 330);
    S.mF(c, mx, 1760, 1.35, s, lt, X, [[8.8, 'happy', 'down|wave']], {p:{walk:gt < 9.6 ? X.t*11 : 0}});
    S.g(c, 'girl2', 820, 1760, 1.3, s, lt, X, [[0, 'happy', 'down|wave']]);
  });
  layer(c, cam, 1.3, c => NP.crowdBack(c, X.t, 1960, 5, 3));
  P.cbanner(c, 'PAKISTAN', 540, 420, prog(gt, 8.96, 9.18), {size:130});
}, s => [[8.82, 'whoosh', .8], [8.96, 'pop'], [9.2, 'crowd', .35]]);

// ================================================================= 9 — "a 10-year-old boy turned it into a"
T('np_boy', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 20, 40, 1.14], [1.7, 40, 20, 1.24]], lt);
  SET.street(c, X.t, cam, {seed:2, cartX:-120, rickX:1260});
  layer(c, cam, 1, c => {
    for (const [who, x, sc] of [['man4', 200, .95], ['woman3', 930, .95]]) S.g(c, who, x, 1540, sc, s, lt, X, [[0, 'wow', 'clap|clap']], {p:{clap:true}});
    P.crate(c, 620, 1720, 1.1);
    S.g(c, 'boy', 620, 1720 - 190, 1.3, s, lt, X, [[9.86, 'happy', 'up|wave'], [10.58, 'laugh', 'cheerL|cheer'], [11.1, 'happy', 'up|wave']], {p:{hop:gt > 10.58 && gt < 11.1}});
    P.cup(c, 860, 1730, 1, 4);
    S.mF(c, 205, 2080, 2.3, s, lt, X, [[9.86, 'talk', 'down|point'], [10.6, 'wow', 'down|point']]);
  });
  P.tag(c, 'AGE 10', 470, 690, prog(gt, 9.98, 10.22), {t:X.t, size:78, to:[520, 900]});
}, s => [[9.98, 'pop'], [10.58, 'crowd', .3]]);

// ================================================================= 10 — "street show."
T('np_show', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -30, -30, 1.0], [1.04, 0, -40, 1.05]], lt);
  SET.street(c, X.t, cam, {seed:4, rickshaw:false, cartX:-160});
  layer(c, cam, 1, c => {
    // painted sign behind the boy
    line(c, [[420, 1500], [420, 1000]], 14); line(c, [[820, 1500], [820, 1000]], 14);
    c.save(); c.translate(620, 1080); c.rotate(-.03); box(c, -280, -90, 560, 180, '#F3DFA2', 9, 10); text(c, 'STREET SHOW', 0, 6, 92, {font:FONT_T, weight:400, color:'#D7261E'}); c.restore();
    const back = [['man', 170, .85], ['woman2', 330, .82], ['vendor', 900, .85], ['man4', 1050, .84]];
    back.forEach(([w, x, sc], i) => S.g(c, w, x, 1520, sc, s, lt, X, [[0, i % 2 ? 'wow' : 'happy', 'clap|clap']], {p:{clap:true}}));
    P.crate(c, 620, 1640, 1); S.g(c, 'boy', 620, 1460, 1.15, s, lt, X, [[11.56, 'happy', 'bow|bow'], [11.98, 'happy', 'up|up']]);
    P.cup(c, 790, 1660, .9, 3 + Math.floor(prog(gt, 11.7, 12.4)*5));
    for (let k = 0; k < 4; k++){ const u = prog(gt, 11.7 + k*.16, 12.1 + k*.16); if (u > 0 && u < 1){ const sx = [180, 1000, 320, 880][k]; P.coin(c, lerp(sx, 790, u), lerp(1300, 1560, u) - Math.sin(u*Math.PI)*260, 1, X.t + k); } }
    const front = [['man2', 120, 1.05], ['friend1', 300, 1.0], ['girl2', 940, 1.0], ['woman', 1090, 1.05]];
    front.forEach(([w, x, sc], i) => S.g(c, w, x, 1780, sc, s, lt, X, [[0, ['happy', 'laugh', 'wow', 'happy'][i], i % 2 ? 'cheerL|cheer' : 'clap|clap']], {p:{clap:!(i % 2)}}));
  });
}, s => [[11.6, 'crowd', .5], [11.75, 'clink', .5], [11.95, 'clink', .5], [12.15, 'clink', .5]]);

// ================================================================= 11 — "He stuck knives through his arms."
T('np_knives', (c, lt, s, X) => {
  const gt = s.s + lt, k1 = 12.98, k2 = 13.86;
  const cam = camAt([[0, 0, -40, 1.22], [1.92, 10, -50, 1.3]], lt);
  S.frame(c, s, lt, X, [k1, k2], () => {
    SET.street(c, X.t, cam, {seed:1, rickshaw:false, cart:false});
    layer(c, cam, 1, c => {
      const knifeArm = (A, kt) => { // the knife goes "through" the forearm: blade under the sleeve, tip out the other side
        const u = easeOut(prog(gt, kt - .22, kt)); if (u <= 0) return;
        const mx = lerp(A.ex, A.hx, .45), my = lerp(A.ey, A.hy, .45);
        P.knife(c, mx + 6, my - 200 + u*170, .42, Math.PI/2 + .12);
        if (u >= 1){ c.save(); c.lineCap = 'butt'; line(c, [[mx - 16, my], [mx + 16, my]], 19, '#F2A93B'); c.restore(); line(c, [[mx - 16, my - 10], [mx + 16, my - 10]], 6); line(c, [[mx - 16, my + 10], [mx + 16, my + 10]], 6); }
      };
      S.g(c, 'boy', 560, 1700, 1.5, s, lt, X, [[12.6, 'happy', 'out|out'], [13.3, 'smug', 'out|out'], [14.0, 'laugh', 'out|out']], {p:{hold:(cc, {AL, AR}) => { knifeArm(AR, k1); knifeArm(AL, k2); }}});
      if (gt > k1) sparkles(c, X.t, [[820, 1080], [300, 1080]], {size:24, color:'#FFFFFF'});
    });
    layer(c, cam, 1.28, c => {
      S.g(c, 'woman', 70, 2160, 2.1, s, lt, X, [[12.6, 'wow', 'down|down'], [k1, 'scream', 'down|down']]);
      S.mB(c, 960, 1720, 1.55, s, lt, X, [[12.6, 'nervous', 'idle'], [k1, 'shock', 'cheeks'], [13.6, 'scream', 'facepalm']]);
    });
  });
}, s => [[12.98, 'whoosh', .6], [12.98, 'snap'], [13.0, 'crowd', .5], [13.86, 'whoosh', .6], [13.86, 'snap']]);

// ================================================================= 12 — "He walked barefoot on burning coals,"
T('np_coals', (c, lt, s, X) => {
  const gt = s.s + lt, bx = S.walkX(gt, 14.6, 16.5, -40, 1160);
  const cam = camAt([[0, 0, 40, 1.12]], lt); cam.x = clamp(bx - 540, -200, 520);
  SET.street(c, X.t, cam, {seed:6, cart:false, rickX:1500});
  layer(c, cam, 1, c => {
    for (const [who, x] of [['man2', -120], ['woman3', 160], ['vendor', 760], ['man3', 1040], ['girl2', 1300]]) S.g(c, who, x, 1500, .85, s, lt, X, [[0, 'wow', 'clap|clap']], {p:{clap:true}});
    P.coals(c, 560, 1700, 1700, X.t);
    for (const fx of [-160, 220, 600, 980, 1260]) icon(c, 'fire', fx, 1660 + Math.sin(fx)*20, .28 + .04*Math.sin(X.t*9 + fx), X.t + fx);
    S.g(c, 'boy', bx, 1690, 1.35, s, lt, X, [[14.52, 'happy', 'relax|relax'], [15.6, 'laugh', 'cheerL|relax'], [16.1, 'happy', 'relax|wave']], {p:{walk:X.t*10, sweat:0}});
    S.mF(c, 1330, 1900, 1.4, s, lt, X, [[14.52, 'nervous', 'fan|down'], [15.56, 'scream', 'flail|flail']], {p:{sweat:1}});
  });
  layer(c, cam, 1.35, c => NP.crowdBack(c, X.t, 2020, 8, 5));
}, s => [[14.6, 'sizzle', .8], [15.4, 'sizzle', .8], [15.56, 'crowd', .45]]);

// ================================================================= 13 — "and crowds gathered to watch"
T('np_crowd', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -140, .94], [1.66, 0, -80, 1.0]], lt);
  SET.street(c, X.t, cam, {seed:3, rickX:1300});
  layer(c, cam, 1, c => {
    P.crate(c, 540, 1520, .85); S.g(c, 'boy', 540, 1365, .95, s, lt, X, [[0, 'happy', 'up|wave']]);
    const who = ['man', 'woman2', 'friend1', 'man4', 'girl2', 'vendor', 'woman', 'friend2', 'man2', 'woman3', 'friend3', 'man3', 'sister', 'mom'];
    const spots = [[200, 1520, .8], [880, 1520, .8], [340, 1560, .85], [740, 1560, .85], [80, 1600, .9], [1000, 1600, .9], [220, 1690, 1], [860, 1690, 1], [420, 1700, 1], [660, 1700, 1], [60, 1800, 1.1], [1020, 1800, 1.1], [300, 1850, 1.15], [780, 1850, 1.15]];
    spots.forEach(([x, y, sc], i) => { const k = easeBack(prog(gt, 16.88 + i*.07, 17.08 + i*.07)); if (k <= 0) return; S.g(c, who[i], x, y + (1 - k)*120, sc*k, s, lt, X, [[0, ['wow', 'happy', 'laugh'][i % 3], i % 3 ? 'clap|clap' : 'cheerL|cheer']], {p:{clap:!!(i % 3)}}); });
    for (let k = 0; k < 5; k++){ const u = prog(gt, 17.5 + k*.08, 18.2 + k*.08); if (u > 0 && u < 1) NP.bird(c, 300 + k*120 + u*300, 1500 - u*900, .7, X.t + k); }
  });
}, s => [[16.9, 'crowd', .6], [17.36, 'crowd', .5], [17.5, 'whoosh', .4], [17.9, 'clink', .4]]);

// ================================================================= 14 — "because he felt nothing." (music drops out)
T('np_nothing', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.0], [1.9, 0, -20, 1.1]], lt);
  SET.street(c, X.t, cam, {seed:5, cart:false, rickshaw:false});
  // spotlight: dark everywhere except around the boy
  const dk = prog(gt, 18.4, 19.2)*.72;
  c.save(); const g = c.createRadialGradient(540, 1250, 200, 540, 1250, 900); g.addColorStop(0, `rgba(10,6,20,${dk*.2})`); g.addColorStop(1, `rgba(10,6,20,${dk})`); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore();
  layer(c, cam, 1, c => {
    NP.motes(c, X.t, 200, 600, 700, 1100, 30, 'rgba(255,240,200,.8)', 4);
    S.g(c, 'boy', 540, 2760, 3.6, s, lt, X, [[18.28, 'happy', 'down|down'], [19.0, 'calm', 'down|down']], {p:{noShadow:true}});
  });
  if (gt > 19.3) P.gauge(c, 540, 470, .8*easeBack(prog(gt, 19.3, 19.55)), 0, X.t, {label:'PAIN'});
}, s => [[19.36, 'heart', .9], [19.36, 'pop', .6]]);

// ================================================================= 15 — "And here's the crazy part."
T('np_crazy', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [20.72], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.3, 0, 30, 1.12]], lt);
    SET.lab(c, X.t, cam, {});
    layer(c, cam, 1, c => S.mB(c, 540, 1360, 2.3, s, lt, X, [[20.18, 'smug', 'pointCam'], [20.7, 'suspicious', 'temple'], [21.1, 'starstruck', 'scheme']]));
    P.cbanner(c, 'THE CRAZY PART', 540, 400, prog(gt, 20.72, 20.95), {size:110});
  });
}, s => [[20.72, 'hit', .7], [20.72, 'whoosh', .5]]);

// ================================================================= 16 — "People like him can still feel" (the medical file)
T('np_file', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 0, 1.06], [1.5, 0, 10, 1.1]], lt);
  SET.lab(c, X.t, cam, {});
  c.save(); c.fillStyle = 'rgba(20,40,45,.35)'; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore();
  P.fileCard(c, 540, 860, prog(lt, 0, .3), lt, {title:'MEDICAL FILE', name:'CIPA', rows:[['TOUCH', true, .66], ['HOT & COLD', true, .95], ['PAIN', false, 1.24]]});
  layer(c, cam, 1, c => S.mF(c, 880, 1960, 1.35, s, lt, X, [[21.48, 'talk', 'down|point'], [22.3, 'wow', 'down|pointHi']], {p:{pointer:true}}));
}, s => [[21.5, 'whoosh', .7], [22.14, 'pop'], [22.43, 'pop'], [22.72, 'stamp', .7]]);

// ================================================================= 17 — "a feather, a hug,"
T('np_feather', (c, lt, s, X) => {
  const gt = s.s + lt, hug = 23.62;
  const cam = camAt([[0, -40, 0, 1.16], [.62, -40, 0, 1.18], [.8, 70, 0, 1.15]], lt);
  SET.home(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    const tick = Math.sin(X.t*22)*.25;
    S.mF(c, 230, 1730, 1.42, s, lt, X, [[22.98, 'smug', 'down|tickle'], [hug, 'love', 'down|down']], {p:{hold:gt < hug ? (cc, {AR}) => P.feather(cc, AR.hx + 40, AR.hy + 10, .36, -1.1 + tick) : null}});
    const mx = gt < hug ? 1400 : lerp(1400, 790, easeOut(prog(gt, hug, hug + .2)));
    S.g(c, 'boy', 580, 1730, 1.42, s, lt, X, [[22.98, 'laugh', 'low|low'], [hug, 'love', 'hug|hug']]);
    S.g(c, 'mom', mx, 1740, 1.45, s, lt, X, [[22.98, 'happy', 'hug|hug'], [hug + .1, 'love', 'hug|hug']], {p:{flip:true}});
    if (gt > hug + .12) for (let k = 0; k < 4; k++){ const u = (X.t*.8 + k/4) % 1; c.save(); c.globalAlpha = 1 - u; c.fillStyle = '#FF3B5C'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, 620 + Math.sin(k*2 + u*5)*90, 1060 - u*260, 26 + k*4); c.fill(); c.stroke(); c.restore(); }
  });
}, s => [[23.0, 'sparkle', .5], [23.62, 'whoosh', .5], [23.7, 'pop', .7]]);

// ================================================================= 18 — "hot and cold,"
T('np_hotcold', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -60, 1.34], [1, 0, -80, 1.4]], lt);
  SET.home(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    S.g(c, 'boy', 540, 1800, 1.6, s, lt, X, [[24.04, 'oops', 'hold|hold', [-.8, .2]], [24.5, 'happy', 'hold|hold', [.8, .2]]], {p:{shake:gt < 24.5 ? .6 : 0, hold:(cc, {AL, AR}) => { P.ice(cc, AL.hx - 10, AL.hy - 40, .55, X.t); P.mug(cc, AR.hx + 6, AR.hy - 40, .55, X.t); }}});
    for (const [x, at] of [[230, 24.12], [850, 24.58]]){ const k = easeBack(prog(gt, at, at + .2)); if (k > 0){ c.save(); c.translate(x, 1000); c.scale(k*.5, k*.5); icon(c, 'check', 0, 0, 1); c.restore(); } }
  });
  if (gt < 24.5){ c.save(); c.globalAlpha = .12*(1 - prog(gt, 24.4, 24.5)); c.fillStyle = '#74C0FC'; c.fillRect(-600, -600, W/2 + 600, H + 1200); c.restore(); }
}, s => [[24.12, 'ding', .45], [24.58, 'ding', .45]]);

// ================================================================= 19 — "just not pain."
T('np_notpain', (c, lt, s, X) => {
  const gt = s.s + lt, poke = 25.32;
  const cam = camAt([[0, 0, -30, 1.26], [1.24, 10, -50, 1.32]], lt);
  S.frame(c, s, lt, X, [25.56], () => {
    SET.home(c, X.t, cam, {});
    layer(c, cam, 1, c => {
      const reach = easeOut(prog(gt, 25.1, poke));
      S.mF(c, 250, 1760, 1.5, s, lt, X, [[25.04, 'nervous', 'down|give'], [poke, 'oops', 'down|give'], [25.7, 'confused', 'shrug|shrug']], {p:{hold:gt < 25.7 ? (cc, {AR}) => P.rose(cc, AR.hx + 10 + reach*30, AR.hy - 20, .42, 1.35) : null}});
      S.g(c, 'boy', 700, 1760, 1.5, s, lt, X, [[25.04, 'calm', 'out|down'], [25.6, 'deadpan', 'out|down']]);
    });
    stamp(c, 'NO PAIN', 540, 620, prog(gt, 25.56, 25.76), {size:150});
  });
}, s => [[25.32, 'pop', .5], [25.56, 'stamp']]);

// ================================================================= 20 — "Why?"
T('np_why', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [26.34], () => {
    FX.bg(c, X.t, {type:'sunburst', a:'#9775FA', b:'#7048E8', cy:1200, spin:.5});
    S.mB(c, 540, 1380, 2.25, s, lt, X, [[26.28, 'think', 'chin', [.5, -.7]]]);
    P.qmarks(c, 540, 1100, X.t, 3);
    bigWord(c, 'WHY?', 540, 560, prog(gt, 26.32, 26.5), {size:260, color:'#FFE14D', t:X.t});
  });
}, s => [[26.34, 'hit', .8], [26.34, 'whoosh', .5]]);

// ================================================================= 21 — "Your skin is full of tiny alarm wires."
T('np_skin', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -320, 1.55], [.9, 0, 240, 1.12], [2.4, 40, 260, 1.18]], lt);
  layer(c, cam, 1, c => {
    P.skin(c, X.t, {surf:760, labels:true, ring:gt > 28.22 && gt < 28.6});
    const mx = S.walkX(gt, 27.2, 29.2, 230, 470);
    S.mF(c, mx, 910, .48, s, lt, X, [[26.84, 'wow', 'down|wave'], [27.96, 'happy', 'down|point'], [28.58, 'starstruck', 'down|pointHi']], {p:{walk:gt > 27.2 ? X.t*10 : 0}});
    P.hardhat(c, mx, 910 - 520*.48, .3);
    if (gt > 28.55) for (let k = 0; k < 4; k++){ const [nx] = [[-80], [330], [800], [1180]][k]; glow(c, nx + 10, 840, 90, `rgba(255,240,120,${.5 + .3*Math.sin(X.t*12 + k)})`); }
  });
  P.cbanner(c, 'ALARM WIRES', 540, 300, prog(gt, 28.22, 28.45), {size:104});
}, s => [[26.9, 'whoosh', .7], [28.22, 'ding', .35], [28.58, 'zap', .4]]);

// ================================================================= 22 — "Get hurt?"
T('np_hurt', (c, lt, s, X) => {
  const gt = s.s + lt, stab = 29.42;
  const cam = camAt([[0, 0, 120, 1.24], [.78, 0, 140, 1.3]], lt);
  S.frame(c, s, lt, X, [stab], () => {
    layer(c, cam, 1, c => {
      const ring = gt > stab;
      P.skin(c, X.t, {surf:760, ring, off:false});
      const y = lerp(-200, 820, easeIn(prog(gt, 29.24, stab)));
      c.save(); c.translate(340, y); poly(c, [[-40, -700], [40, -700], [0, 0]], '#2F9E44', 9); poly(c, [[-14, -620], [14, -620], [0, -120]], '#51CF66', 0); c.restore();
      S.mF(c, 560, 910, .48, s, lt, X, [[29.24, 'happy', 'down|down'], [stab, 'scream', 'flail|flail']], {p:{hop:ring}});
      P.hardhat(c, 560, 910 - 520*.48 - (ring ? Math.abs(Math.sin(X.t*8))*14 : 0), .3);
    });
    flashRed(c, gt > stab ? .28*(.5 + .5*Math.sin(X.t*TAU*3)) : 0);
  });
}, s => [[29.42, 'hit', .7], [29.44, 'alarm', .45]]);

// ================================================================= 23 — "Little gates snap open"
T('np_gates', (c, lt, s, X) => {
  const gt = s.s + lt, gT = i => 30.32 + i*.09;
  const cam = camAt([[0, -60, -40, 1.08], [1.12, 80, -60, 1.12]], lt);
  layer(c, cam, 1, c => {
    P.nerve(c, X.t, {open:i => easeBack(prog(gt, gT(i), gT(i) + .12))});
    S.mF(c, 210, 640, .7, s, lt, X, [[30.02, 'think', 'down|point'], [30.36, 'wow', 'up|up']], {p:{hop:gt > 30.4}});
    P.hardhat(c, 210, 640 - 520*.7, .44);
  });
  P.tag(c, 'GATES', 760, 420, prog(gt, 30.08, 30.28), {t:X.t, size:80, to:[640, 600]});
}, s => [0, 1, 2, 3, 4].map(i => [30.32 + i*.09, 'snap', .8]).concat([[30.08, 'pop', .6], [30.7, 'sparkle', .5]]));

// ================================================================= 24 — "and fire a signal straight to your brain."
T('np_signal', (c, lt, s, X) => {
  const gt = s.s + lt, u = ease(prog(gt, 31.2, 32.56));
  const keys = [[0, 920, -130, 1.32], [.5, 620, -170, 1.26], [1.05, 120, -260, 1.18], [1.42, 0, -560, 1.2], [1.9, 0, -600, 1.32]];
  const cam = camAt(keys, lt);
  layer(c, cam, 1, c => P.xray(c, X.t, {u, thorn:true, brainGlow:prog(gt, 32.5, 32.7)*.8, brainMood:gt > 32.56 ? 'ouch' : 'happy'}));
  speedLines(c, X.t, 540, 960, {n:24, color:'rgba(160,220,255,.35)', inner:560});
}, s => [[31.22, 'zap', .7], [31.5, 'whoosh', .6], [32.0, 'whoosh', .5], [32.56, 'zap', .8]]);

// ================================================================= 25 — "Ouch!"
T('np_ouch', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [33.1], () => {
    FX.bg(c, X.t, {type:'sunburst', a:'#FF6B6B', b:'#E03131', cy:1000, spin:.8});
    const flail = Math.sin(X.t*18) > 0;
    S.mF(c, 540, 1760, 1.75, s, lt, X, [[33.04, 'scream', flail ? 'flail|up' : 'up|flail']], {p:{kneeR:1, hop:true, sweat:1}});
    P.impact(c, 700, 1700, prog(gt, 33.06, 33.6), 'BONK', {r:120, size:52});
    bigWord(c, 'OUCH!', 540, 520, prog(gt, 33.1, 33.28), {size:260, color:'#FFFFFF', t:X.t, wobble:.05});
  }, {shake:8});
}, s => [[33.1, 'boom', .7], [33.1, 'bonk']]);
})();
