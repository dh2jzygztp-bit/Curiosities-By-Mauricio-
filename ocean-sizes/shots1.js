'use strict';
// =====================================================================
//  OCEAN SIZES — shot templates, part 1 (hook → "Wrong.").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio, a scuba diver, narrates AND acts inside the scenes (never in a circle).
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, beatAt, rng, text, glow, bigWord, stamp, burst, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA;
Object.assign(ARM, {glass:[1.1, -1.3, 'fist'], lampF:[1.45, -.25, 'fist'], swimL:[2.9, .05, 'open'], peek:[1.2, -1.6, 'open'], lean:[.6, .3, 'open']});
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };

// ---------------------------------------------------------------- Mauricio the diver (beats: [[gt, expr, 'armL|armR' or bust pose, look]])
S.dF = function(c, x, y, sc, s, lt, X, B, o = {}){
  const gt = s.s + lt, b = beatAt(B, gt, .14), bump = 1 - clamp(b.since/.14);
  const [pl, pr] = (b.prev[2] || 'down|down').split('|'), [al, ar] = (b.cur[2] || 'down|down').split('|');
  OS.diverFull(c, x, y, sc, Object.assign({t:X.t, expr:b.cur[1], armL:mixA(pl, al, b.k), armR:mixA(pr, ar, b.k), talk:o.mute ? 0 : X.talk(lt), blink:X.blink(lt),
    headY:-bump*10 + (o.headY || 0), tilt:Math.sin(X.t*2.1)*.04 + (o.tilt || 0), look:b.cur[3] || o.look, shake:['shock', 'scream'].includes(b.cur[1]) ? .5 : 0, kick:o.kick ?? 1, flip:o.flip, lean:o.lean, hold:o.hold}, o.p || {}));
};
S.dB = function(c, x, y, sc, s, lt, X, B, o = {}){
  const gt = s.s + lt, b = beatAt(B, gt, .14), bump = 1 - clamp(b.since/.14);
  OS.diverBust(c, x, y, sc, Object.assign({t:X.t, expr:b.cur[1], poseObj:MAU.mixPose(b.prev[2] || 'idle', b.cur[2] || 'idle', b.k), talk:o.mute ? 0 : X.talk(lt), blink:X.blink(lt),
    headY:-bump*12 + (o.headY || 0), tilt:Math.sin(X.t*2.1)*.035 + (o.tilt || 0), look:b.cur[3] || o.look, shake:o.shake || (['shock', 'scream'].includes(b.cur[1]) ? .5 : 0), lean:o.lean, prop:o.prop}, o.p || {}));
};
// float bob for a diver hanging in the water
const bob = (t, k = 1) => Math.sin(t*1.7)*14*k;
// the countdown strip: six badges at the top, the current one lights up
const STRIP = [(c, t) => OS.seahorse(c, 0, 10, .2, {t}), (c, t) => OS.turtle(c, -10, 0, .12, {t}), (c, t) => OS.salmon(c, 0, 0, .1, {t, jaw:.2}),
  (c, t) => OS.shark(c, 0, 0, .075, {t, jaw:.3}), (c, t) => OS.squid(c, 20, 0, .06, {t}), (c, t) => OS.whale(c, 0, 0, .042, {t})];
S.strip = function(c, gt, cur, at, t, o = {}){
  const y = o.y ?? 150;
  for (let i = 0; i < 6; i++){
    const x = 140 + i*160, on = i < cur || (i === cur && gt >= at), isNew = i === cur, k = isNew ? easeBack(prog(gt, at, at + .3)) : 1, r = 62*(isNew ? lerp(1, 1.18, k) : 1);
    c.save(); c.translate(x, y); if (isNew && gt >= at) c.rotate(Math.sin((gt - at)*20)*.12*(1 - clamp((gt - at)*3)));
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = on ? (isNew ? '#FFE14D' : '#FFF4D6') : 'rgba(10,30,60,.65)'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
    if (on){ c.save(); c.beginPath(); c.arc(0, 0, r - 6, 0, TAU); c.clip(); STRIP[i](c, t); c.restore(); }
    else text(c, i === 5 ? '?' : String(i + 1), 0, 4, 60, {font:FONT_T, weight:400, color:'rgba(255,255,255,.75)'});
    c.restore();
  }
};
// big "#N" badge for each countdown step
S.num = function(c, n, x, y, k, o = {}){
  if (k <= 0) return; const sc = easeBack(clamp(k));
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.06); c.scale(sc, sc);
  burst(c, 0, 0, o.r || 230, {color:o.color || '#FFE14D', spikes:14, seed:n});
  text(c, 'NUMBER', 0, -96, 62, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14});
  text(c, String(n), 0, 40, 220, {font:FONT_T, weight:400, color:'#E03131', stroke:OL, strokeW:20});
  c.restore();
};

// ================================================================= 1 — HOOK (frame 0 is already action): the blue whale's huge dark shape
// sweeps right past Mauricio, he spins in its wake, crash zoom on his face. u = seconds since frame 0 (negative = the loop shot, just before).
const DARKWH = {top:'#0D2034', mid:'#132D47', belly:'#1C3B58', pleat:'#21466A', spot:'#2A4C6C', dark:'#081422'};
S.hookScene = function(c, lt, s, X, u){
  const t = X.t, zk = ease(prog(u, .4, 1.05));
  const cam = {x:lerp(0, 0, zk), y:lerp(40, 110, zk), z:lerp(1.02, 2.25, zk), r:lerp(0, -.05, zk)};
  const sh = shakeXY(t, 3 + 10*kick(u, [.18], .5));
  c.save(); c.translate(sh[0], sh[1]);
  SET.sea(c, t, cam, {depth:1.05, school:true, schoolY:460, mid:c => {
    const WX = 1950 - 3300*u, WY = 1030;
    if (WX > -1900 && WX < 3400) OS.whale(c, WX, WY, 1.25, {t, flip:true, cols:DARKWH, swim:1.6});
  }});
  layer(c, cam, 1, c => {
    const spin = TAU*ease(prog(u, .2, .9)), push = 60*Math.sin(prog(u, .1, 1)*Math.PI);
    const cx = 540 - push, cy = 1450 - 300*1.2 + bob(t, .6);
    c.save(); c.translate(cx, cy); c.rotate(spin*.92);
    const expr = u < .14 ? 'happy' : u < .9 ? 'scream' : 'shock';
    const B = [[-9, expr, u < .14 ? 'wave|down' : 'up|up']];
    S.dF(c, 0, 300*1.2, 1.2, s, lt, X, B, {p:{expr, armL:u < .14 ? 'down' : mixA('down', 'up', clamp(u*4)), armR:u < .14 ? 'wave' : mixA('wave', 'up', clamp(u*4))}, kick:2});
    c.restore();
    // the wake: streaks and a burst of bubbles
    if (u > .02 && u < 1){ const a = clamp(1 - Math.abs(u - .35)*2.2); for (let i = 0; i < 7; i++){ const yy = 700 + i*110, xx = 1300 - ((u*2600 + i*190) % 1900); line(c, [[xx, yy], [xx + 260 + i*20, yy]], 10, `rgba(255,255,255,${.6*a})`); } }
    if (u > .1) P.bubbles(c, 540, 1500, 900, t*1.6, 14, 1.3, 5);
  });
  c.restore();
  if (zk > .2) speedLines(c, t, 540, 840, {n:28, inner:440, color:`rgba(255,255,255,${.5*clamp((zk - .2)*3)})`});
};
T('os_hook', (c, lt, s, X) => S.hookScene(c, lt, s, X, lt), s => [[.12, 'whoosh', .3], [.5, 'rumble', .25]]);

// ================================================================= 2 — "Each one bigger than the last." six silhouettes slam in, small → huge,
// the camera zooming out on every one (the sixth is too big for the frame)
const ROW = [
  {x:300, y:1000, f:(c, t) => OS.seahorse(c, 300, 990, .5, {t}), at:1.40, cx:300, z:2.5},
  {x:620, y:1000, f:(c, t) => OS.turtle(c, 640, 1000, .45, {t}), at:1.62, cx:470, z:1.6},
  {x:1080, y:1000, f:(c, t) => OS.salmon(c, 1100, 1000, .6, {t, jaw:.2}), at:1.80, cx:720, z:1.08},
  {x:1840, y:990, f:(c, t) => OS.shark(c, 1840, 990, .8, {t, jaw:.2}), at:2.10, cx:1200, z:.62},
  {x:3050, y:990, f:(c, t) => OS.squid(c, 3150, 980, .95, {t}), at:2.42, cx:1950, z:.4},
  {x:5400, y:980, f:(c, t) => OS.whale(c, 5900, 960, 1.7, {t}), at:2.62, cx:3300, z:.27},
];
S.rowCam = gt => { let i = 0; while (i < ROW.length - 1 && gt >= ROW[i + 1].at - .05) i++; const a = ROW[i], b = ROW[Math.min(i + 1, ROW.length - 1)];
  const k = b === a ? 0 : ease(prog(gt, b.at - .05, b.at + .2)); const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), k)); return {x:lerp(a.cx, b.cx, k) - 540, y:1000 - 960 - 40/z, z, r:0}; };
T('os_row', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, cam = S.rowCam(gt);
  SET.sea(c, t, {x:0, y:0, z:1, r:0}, {depth:1.3, school:false, ridge:false, snow:.8});
  layer(c, cam, 1, c => {
    ROW.forEach((r, i) => { const k = easeBack(prog(gt, r.at, r.at + .2)); if (k <= 0) return;
      c.save(); c.translate(r.x, r.y); c.scale(k, k); c.translate(-r.x, -r.y);
      OS.sil(c, i === 5 ? '#08182A' : '#E3F7FF', cc => r.f(cc, t));
      c.restore(); });
  });
  // badges light up one by one
  for (let i = 0; i < 6; i++){ const k = pop(gt, ROW[i].at, .2), x = 140 + i*160, y = 1640; c.save(); c.translate(x, y); const sc = k > 0 ? easeBack(clamp(k)) : 1;
    c.scale(sc, sc); c.beginPath(); c.arc(0, 0, 58, 0, TAU); OS.fs(c, k > 0 ? (i === 5 ? '#E03131' : '#FFE14D') : 'rgba(10,30,60,.6)', 8);
    text(c, i === 5 ? '?' : String(i + 1), 0, 4, 64, {font:FONT_T, weight:400, color:k > 0 ? (i === 5 ? '#FFFFFF' : OL) : 'rgba(255,255,255,.6)'}); c.restore(); }
}, s => [[.1, 'pop', .22], [.5, 'pop', .25], [1.12, 'pop', .3], [1.32, 'whoosh', .3]]);

// ================================================================= 3 — "And number six is the biggest…" the sixth shape: so big it doesn't fit
T('os_six', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [3.44, 4.10], () => {
    const cam = camAt([[0, 0, 120, 1.0], [1.4, 30, 40, 1.18]], lt);
    SET.sea(c, t, cam, {depth:1.6, school:false, ridge:false});
    layer(c, cam, .8, c => { OS.whale(c, 900 - lt*120, 820, 1.9, {t, flip:true, cols:DARKWH, blink:gt < 4.05, swim:.6}); });
    layer(c, cam, 1, c => {
      S.dF(c, 260, 1660 + bob(t, .5), .62, s, lt, X, [[0, 'wow', 'down|pointHi', [.8, -.8]], [3.9, 'shock', 'up|up', [.8, -.8]]]);
      P.bubbles(c, 900, 1800, 1500, t, 8, 1.1, 3);
    });
    OS.sizeTag(c, '#6 ?', 650, 470, pop(gt, 3.44, .3), {size:140, t});
    if (gt > 4.1) P.qmarks(c, 260, 1240, t, 3);
  });
}, s => [[.5, 'pop', .4], [1.2, 'rumble', .4]]);

// ================================================================= 4 — "…animal that ever lived." Mauricio gulps as a dark wall of skin slides behind him
T('os_gulp', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [5.10], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.5, 0, -40, 1.14]], lt);
    SET.sea(c, t, cam, {depth:1.7, school:false, ridge:false});
    layer(c, cam, .7, c => { OS.whale(c, 1500 - lt*700, 980, 2.6, {t, flip:true, cols:DARKWH, swim:.5}); });
    layer(c, cam, 1, c => {
      S.dB(c, 540, 900, 2.25, s, lt, X, [[0, 'nervous', 'idle', [-.8, 0]], [4.7, 'oops', 'mouth', [-.6, -.2]], [5.1, 'shock', 'cheeks', [0, 0]]]);
      if (gt > 4.6){ const k = prog(gt, 4.6, 5.0); text(c, 'GULP!', 820, 520 - k*30, 110, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:16, rot:.12, alpha:clamp(k*3)}); }
    });
  });
}, s => [[.82, 'hit', .45]]);

// ================================================================= the reef (number one / two / three)
const reef = (c, t, cam, o = {}) => SET.sea(c, t, cam, Object.assign({depth:0, reef:true, fishN:12}, o));
// ================================================================= 5 — "Number one." crash zoom into the bright reef
T('os_n1', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [5.94], () => {
    const cam = camAt([[0, 0, 300, 1.0], [.62, 300, 560, 1.7]], lt);
    reef(c, t, cam, {front:c => { SET.fan(c, 840, 1700, 1.5, t, '#FF6F91'); OS.seahorse(c, 860, 1440, .28, {t}); }});
    S.num(c, 1, 540, 640, prog(gt, 5.9, 6.12));
    S.strip(c, gt, 0, 5.94, t);
  });
}, s => [[.05, 'whoosh', .35], [.14, 'ding', .35]]);

// ================================================================= 6 — "Smaller than your fingernail." the fingertip comes in next to it
T('os_nail', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 40, 0, 1.12], [1.3, 60, -30, 1.3]], lt);
  SET.sea(c, t, cam, {depth:0, school:false, snow:.7, ridge:false, mid:c => { SET.fan(c, 1000, 2200, 2.4, t, '#E8597F'); SET.branch(c, 100, 2100, 1.6, t, '#FFA94D'); }});
  layer(c, cam, 1, c => {
    SET.fan(c, 420, 1900, 3.2, t, '#FF6F91');
    OS.seahorse(c, 470, 960, .62, {t, look:[.7, -.2], wink:gt > 7.35});
    const k = easeOut(prog(gt, 6.5, 7.0)); OS.finger(c, lerp(1500, 690, k), 900, 1.0, {rot:-.04});
    if (gt > 7.04){ const kk = pop(gt, 7.04, .25); c.save(); c.translate(690, 760); c.scale(kk, kk); line(c, [[-90, 0], [100, 0]], 8, '#FFE14D'); c.restore(); }
  });
  if (gt > 7.04) OS.sizeTag(c, 'YOUR NAIL', 720, 560, pop(gt, 7.04, .25), {size:70, color:'#1C7ED6', t});
}, s => [[.1, 'whoosh', .3], [.65, 'pop', .3]]);

// ================================================================= 7 — "A pygmy seahorse." hero close-up: knobbly like the coral, a wink
T('os_seahorse', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [8.2], () => {
    const cam = camAt([[0, 0, 60, 1.4], [1.25, 0, 0, 1.12]], lt);
    SET.sea(c, t, cam, {depth:.1, school:false, ridge:false, snow:.9, mid:c => { SET.fan(c, 150, 2000, 2.2, t, '#F06595'); SET.anemone(c, 950, 1950, 1.6, t, '#B197FC'); }});
    layer(c, cam, 1, c => {
      SET.fan(c, 540, 2250, 4.2, t, '#FF7096');
      OS.seahorse(c, 540, 930, 1.9, {t, wink:gt > 8.3 && gt < 8.75, look:[.5, .1]});
      if (gt > 8.25) sparkles(c, t, [[300, 600], [820, 640], [780, 1180], [260, 1100]], {size:34});
    });
    P.cbanner(c, 'PYGMY SEAHORSE', 540, 300, prog(gt, 7.8, 8.05), {size:100});
  });
}, s => [[.5, 'sparkle', .45]]);

// ================================================================= 8 — "One and a half centimeters." Mauricio with his magnifying glass, the ruler
const glass = (o) => (c, {AR}) => {
  const lx = AR.hx + 60, ly = AR.hy - 120, r = 110;
  line(c, [[AR.hx, AR.hy], [lx - 40, ly + 80]], 26, OL); line(c, [[AR.hx, AR.hy], [lx - 40, ly + 80]], 16, '#8C5A30');
  c.save(); c.beginPath(); c.arc(lx, ly, r, 0, TAU); c.clip(); c.fillStyle = '#7FE0F5'; c.fillRect(lx - r, ly - r, 2*r, 2*r); OS.seahorse(c, lx, ly + 30, .62, {t:o.t, look:[-.4, 0]});
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 12; c.beginPath(); c.arc(lx, ly, r*.75, -2.6, -1.9); c.stroke(); c.restore();
  c.beginPath(); c.arc(lx, ly, r, 0, TAU); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#FFD43B'; c.stroke();
};
T('os_cm', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [9.54], () => {
    const cam = camAt([[0, -40, 160, 1.3], [1.25, 0, 230, 1.08]], lt);
    reef(c, t, cam, {fishN:8, front:c => {
      SET.fan(c, 850, 1720, 1.3, t, '#FF6F91'); OS.seahorse(c, 870, 1480, .16, {t});
      S.dF(c, 380, 1700 + bob(t, .4), 1.05, s, lt, X, [[0, 'wow', 'down|glass', [.7, .2]], [9.5, 'happy', 'thumb|glass', [.4, 0]]], {hold:glass({t}), kick:.5});
      const k = prog(gt, 9.1, 9.5); OS.measure(c, 845, 1350, 845, 1600, '', k, {col:'#FFE14D'});
    }});
    OS.sizeTag(c, '1.5 cm', 760, 640, pop(gt, 9.5, .25), {size:120, t});
  });
}, s => [[.6, 'pop', .4]]);

// ================================================================= 9 — "Number two." the turtle glides in across the reef
T('os_n2', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [10.48], () => {
    const cam = camAt([[0, 0, 200, 1.25], [.8, 80, 160, 1.12]], lt);
    reef(c, t, cam, {front:c => { const k = easeOut(prog(lt, 0, .75)); OS.turtle(c, lerp(-700, 520, k), 1050, 1.15, {t, swim:2}); P.motion(c, lerp(-700, 520, k) - 480, 1050, 0, 4, 200, 'rgba(255,255,255,.7)'); }});
    S.num(c, 2, 540, 560, prog(gt, 10.42, 10.62));
    S.strip(c, gt, 1, 10.48, t);
  });
}, s => [[.02, 'whoosh', .4], [.26, 'ding', .3]]);

// ================================================================= 10 — "A sea turtle. One meter." Mauricio swims beside it
T('os_turtle', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 120, 1.15], [1.3, 60, 60, 1.25]], lt);
  reef(c, t, cam, {front:c => {
    OS.turtle(c, 470 + lt*60, 900, 1.1, {t, lid:.45});
    S.dF(c, 300, 1720 + bob(t, .5), .8, s, lt, X, [[0, 'happy', 'wave|down', [.8, -.3]], [11.9, 'wow', 'pointHi|down', [.8, -.4]]]);
    OS.measure(c, 150 + lt*60, 690, 910 + lt*60, 690, '1 m', prog(gt, 11.75, 12.1), {t, size:96, dy:-90});
  }});
}, s => [[.85, 'pop', .4]]);

// ================================================================= 11 — "Like seventy seahorses in a row." a line of tiny seahorses along its shell
T('os_row70', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, -60, 20, 1.08], [1.7, 60, 0, 1.0]], lt);
  reef(c, t, cam, {fishN:6, front:c => {
    OS.turtle(c, 560, 1010, 1.1, {t, lid:.5, look:[-.2, .3]});
    const n = 35, k = prog(gt, 12.5, 13.8);
    for (let i = 0; i < n; i++){ const ki = clamp((k*n - i)*1.2); if (ki <= 0) continue; const xx = 236 + i*21.5, yy = 790 + Math.sin(t*3 + i)*4; c.save(); c.translate(xx, yy); c.scale(easeBack(ki), easeBack(ki)); OS.seahorse(c, 0, 0, .14, {t, ph:i}); c.restore(); }
    for (let i = 0; i < n; i++){ const ki = clamp((k*n - i)*1.2); if (ki <= 0) continue; const xx = 236 + i*21.5, yy = 1250; c.save(); c.translate(xx, yy); c.scale(easeBack(ki), easeBack(ki)); OS.seahorse(c, 0, 0, .14, {t, ph:i + 3}); c.restore(); }
  }});
  const cnt = Math.round(70*clamp(prog(gt, 12.5, 13.8)));
  if (gt > 12.5){ c.save(); c.translate(540, 360); text(c, `×${cnt}`, 0, 0, 170, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:18, rot:-.05}); c.restore(); }
}, s => [[.25, 'sparkle', .4]]);

// ================================================================= 12 — "Number three." a silver salmon rockets past the camera
T('os_n3', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [14.32], () => {
    const cam = camAt([[0, 0, 260, 1.15], [.8, -40, 220, 1.3]], lt);
    reef(c, t, cam, {depth:.35, front:c => { const k = easeOut(prog(lt, 0, .5)); OS.salmon(c, lerp(1700, 600, k), 1000, 1.25, {t, swim:2.5, jaw:.6}); if (k < .98) P.motion(c, lerp(1700, 600, k) + 560, 1000, 0, 4, 260, 'rgba(255,255,255,.8)'); }});
    S.num(c, 3, 540, 520, prog(gt, 14.28, 14.5));
    S.strip(c, gt, 2, 14.32, t);
  });
}, s => [[.02, 'whoosh', .45], [.28, 'ding', .3]]);

// ================================================================= 13 — "A king salmon. One and a half meters." the hooked jaw, a mean stare
T('os_salmon', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [15.18], () => {
    const cam = camAt([[0, 220, 0, 1.75], [.8, 120, 0, 1.45], [1.9, 0, 30, 1.12]], lt);
    reef(c, t, cam, {depth:.4, fishN:6, front:c => {
      OS.salmon(c, 520, 980, 1.3, {t, jaw:.45 + .3*Math.sin(t*3), look:[.3, .2]});
      OS.measure(c, 30, 760, 980, 760, '1.5 m', prog(gt, 16.2, 16.6), {t, size:100});
    }});
    P.cbanner(c, 'KING SALMON', 540, 300, prog(gt, 15.0, 15.3), {size:100});
  });
}, s => [[.3, 'hit', .35], [1.4, 'pop', .4]]);

// ================================================================= 14 — "Taller than a ten-year-old." the salmon stands on its tail next to a kid
T('os_kid', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 140, 1.2], [1.1, 0, 90, 1.05]], lt);
  reef(c, t, cam, {depth:.3, fishN:6, front:c => {
    // height chart behind them
    box(c, 140, 640, 800, 1060, 'rgba(255,255,255,.18)', 0);
    for (let i = 0; i <= 10; i++){ const yy = 1700 - i*100; line(c, [[150, yy], [i % 5 ? 200 : 240, yy]], 6, 'rgba(255,255,255,.8)'); }
    OS.salmon(c, 340, 1330, 1.0, {t, rot:-Math.PI/2, jaw:.3, look:[.6, 0]});
    OS.kid(c, 760, 1700, 1.38, t, {expr:gt > 17.5 ? 'wow' : 'happy', armR:'wave'});
    const k = pop(gt, 17.1, .3); if (k > 0){ line(c, [[220, 625], [930, 625]], 8, '#FFE14D'); line(c, [[600, 1700 - 1.38*462], [930, 1700 - 1.38*462]], 6, 'rgba(255,255,255,.9)'); }
  }});
  OS.sizeTag(c, 'AGE 10', 790, 1010, pop(gt, 17.3, .25), {size:70, color:'#1C7ED6', t});
}, s => [[.3, 'pop', .35]]);

// ================================================================= 15 — "Then every fish…" the whole reef scatters in a burst
T('os_scatter', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, sk = easeOut(prog(gt, 18.55, 19.0));
  S.frame(c, s, lt, X, [18.66], () => {
    const cam = camAt([[0, 0, 160, 1.1], [.9, 0, 120, 1.25]], lt);
    reef(c, t, cam, {depth:.45, fishN:22, fishY:600, scatter:sk, front:c => {
      S.dF(c, 540, 1660 + bob(t, .5), .95, s, lt, X, [[0, 'happy', 'wave|down', [.4, -.3]], [18.6, 'oops', 'fist|fist', [-.6, 0]]]);
    }});
    if (sk > 0 && sk < 1) speedLines(c, t, 540, 900, {n:26, inner:360, color:`rgba(255,255,255,${.5*(1 - sk)})`});
  });
}, s => [[.68, 'whoosh', .4]]);

// ================================================================= 16 — "…around me disappeared." empty blue, Mauricio turns around, nervous
T('os_empty', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 0, 100, 1.0], [1.2, 0, 40, 1.12]], lt);
  SET.sea(c, t, cam, {depth:1.0, reef:true, fish:false, school:false, mid:c => { OS.sil(c, '#0E3A62', cc => OS.shark(cc, 1250 - lt*260, 560, .32, {t, flip:true})); }});
  layer(c, cam, 1, c => {
    const flip = gt > 19.3;
    S.dF(c, 540, 1660 + bob(t, .6), 1.0, s, lt, X, [[0, 'nervous', 'fist|fist', [-.9, 0]], [19.3, 'nervous', 'fist|fist', [.9, 0]]], {flip});
    if (gt > 19.4) P.qmarks(c, 540, 1050, t, 3);
  });
}, s => []);

// ================================================================= the open blue (number four)
// ================================================================= 17 — "Number four." the shark comes out of the blue
T('os_n4', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [20.36], () => {
    const cam = camAt([[0, 0, 0, 1.0], [.84, 0, -20, 1.22]], lt);
    SET.sea(c, t, cam, {depth:1.2, school:false, mid:c => { const k = easeIn(prog(lt, 0, .84)); OS.shark(c, 540 + 200*(1 - k), 1000, lerp(.15, .62, k), {t, jaw:k*.5, flip:true, rot:-.05}); }});
    S.num(c, 4, 540, 520, prog(gt, 20.32, 20.52), {color:'#FF6B6B'});
    S.strip(c, gt, 3, 20.36, t);
  });
}, s => [[.05, 'sting', .45], [.3, 'ding', .25]]);

// ================================================================= 18 — "A great white shark." it charges: jaws wide, eyes rolling back, crash zoom
T('os_shark', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [21.52], () => {
    const z = ease(prog(gt, 21.2, 21.9));
    const cam = {x:lerp(0, -130, z), y:lerp(0, 40, z), z:lerp(1.0, 1.75, z), r:0};
    SET.sea(c, t, cam, {depth:1.25, school:false});
    layer(c, cam, 1, c => { OS.shark(c, lerp(900, 560, ease(prog(lt, 0, 1.1))), 960, 1.05, {t, jaw:.35 + .6*z, mood:z > .4 ? 'roll' : 'angry', flip:true, swim:2}); });
    if (z > .2) speedLines(c, t, 400, 1000, {n:24, inner:420, color:`rgba(255,255,255,${.45*z})`});
    P.cbanner(c, 'GREAT WHITE', 540, 300, prog(gt, 21.1, 21.35), {size:110});
  }, {punch:.12});
}, s => [[.6, 'hit', .5]]);

// ================================================================= 19 — "Six meters." Mauricio hides behind a rock as it cruises past
T('os_6m', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  const cam = camAt([[0, 60, 0, 1.08], [.86, 0, 0, 1.0]], lt);
  SET.sea(c, t, cam, {depth:1.2, school:false, ridge:true});
  layer(c, cam, .75, c => { const sx = 1150 - lt*380; OS.shark(c, sx, 880, .82, {t, flip:true, jaw:.15}); OS.measure(c, sx - 470, 560, sx + 520, 560, '6 m', prog(gt, 22.15, 22.5), {t, size:110}); });
  layer(c, cam, 1, c => {
    S.dB(c, 300, 1360, 1.15, s, lt, X, [[0, 'nervous', 'idle', [.8, -.5]], [22.4, 'shock', 'idle', [.9, -.6]]], {tilt:.12});
    SET.rock(c, 380, 1990, 2.0, '#3E5566');
  });
}, s => [[.15, 'pop', .4]]);

// ================================================================= 20 — "Three hundred teeth." extreme close-up of the rows of teeth, a counter
T('os_teeth', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [23.62], () => {
    const cam = camAt([[0, 0, 0, 1.0], [1.2, -30, -20, 1.15]], lt);
    SET.sea(c, t, cam, {depth:1.3, school:false, ridge:false});
    layer(c, cam, 1, c => { OS.shark(c, 1700, 820, 3.3, {t, jaw:.95, mood:'roll', flip:true, swim:.4}); });
    const cnt = Math.round(300*easeOut(clamp(prog(gt, 23.0, 23.7))));
    c.save(); c.translate(540, 330); text(c, String(cnt), 0, 0, 230, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:22, rot:-.04}); c.restore();
    text(c, 'TEETH', 540, 500, 90, {font:FONT_T, weight:400, color:'#E03131', stroke:OL, strokeW:14, rot:-.04, alpha:clamp(prog(gt, 23.6, 23.8))});
  }, {shake:4});
}, s => [[.75, 'hit', .4]]);

// ================================================================= 21 — "Biggest in the ocean, right?" the shark poses with a crown
T('os_king', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t;
  S.frame(c, s, lt, X, [24.94], () => {
    const cam = camAt([[0, 0, 60, 1.1], [1.3, 0, 20, 1.2]], lt);
    SET.sea(c, t, cam, {depth:1.1, school:false, mid:c => NP.beams(c, t, 200, -300, .12, 5, 2000, 'rgba(255,240,180,.16)')});
    layer(c, cam, 1, c => {
      OS.shark(c, 600, 820, .82, {t, mood:'smug', flip:true, swim:.5, rot:-.05});
      OS.crown(c, 640, 600 + Math.sin(t*3)*6, .9, -.15);
      sparkles(c, t, [[300, 560], [880, 520], [220, 900], [950, 980]], {size:32});
      S.dB(c, 700, 1440, 1.05, s, lt, X, [[0, 'happy', 'thumbs', [-.6, -.5]], [24.9, 'smug', 'thumbs', [0, 0]]]);
    });
    P.cbanner(c, 'BIGGEST?', 540, 290, prog(gt, 24.2, 24.45), {size:120});
  });
}, s => [[.2, 'sparkle', .45]]);

// ================================================================= 22 — "Wrong." the crown drops, WRONG stamp
T('os_wrong', (c, lt, s, X) => {
  const gt = s.s + lt, t = X.t, hit = 25.54;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 20, 1.2], [.7, 0, 0, 1.3]], lt);
    c.save(); if (gt >= hit) c.filter = 'grayscale(.85)';
    SET.sea(c, t, cam, {depth:1.1, school:false});
    layer(c, cam, 1, c => {
      OS.shark(c, 600, 820, .82, {t, mood:gt >= hit ? 'calm' : 'smug', flip:true, swim:.5, rot:-.05});
      const dk = easeIn(prog(gt, hit + .02, hit + .5)); OS.crown(c, 640 + dk*80, 600 + dk*1300, .9, -.15 + dk*2);
    });
    c.restore(); c.filter = 'none';
    layer(c, cam, 1, c => { S.dB(c, 700, 1440, 1.05, s, lt, X, [[0, 'smug', 'thumbs'], [hit, 'determined', 'pointUp', [-.4, -.3]]]); });
    stamp(c, 'WRONG!', 520, 560, prog(gt, hit, hit + .16), {color:'#D7261E', size:190, rot:-.14});
  }, {punch:.14});
}, s => [[.14, 'hit', .7]]);
})();
