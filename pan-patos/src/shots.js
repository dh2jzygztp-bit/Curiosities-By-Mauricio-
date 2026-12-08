// =====================================================================
//  PAN PARA LOS PATOS — storyboard (30 shots, word-aligned to words.json)
//  Every shot: moving camera (cam keys + handheld), hit/zoom kicks, crisp vector art, no blur.
//  Times written as ABSOLUTE seconds of the voice so they line up with words.json.
// =====================================================================
(function(){
const A = ART;
const {W, H, TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, bigWord, banner, stamp, burst, speedLines, sparkles, icon, glow, rr} = FX;

// shot boundaries (seconds) — each one starts on a word of the narration
const B = [0, 2.9, 4.5, 5.8, 7.3, 8.85, 11.1, 13.7, 15.6, 16.55, 18.25, 21.15, 24.15, 27.4, 28.95, 30.45, 31.75, 33.05, 36.15, 37.35, 39.95, 41.25, 43.2, 45.2, 46.2, 47.85, 49.15, 51.35, 52.15, 53.2, 54.3];
const TOTAL = 54.3;
const rel = (i, arr) => arr.map(a => Array.isArray(a) ? [a[0] - B[i], ...a.slice(1)] : a - B[i]);   // absolute → shot-local
function S(i, o){ return {tpl: 'park', dur: B[i + 1] - B[i], ...o, hits: rel(i, o.hits || []), sfx: rel(i, o.sfx || [])}; }
const K = (t, x, y, z, e, r) => ({t, x, y, z, e, r});

// ------------------------------------------------------------ shared pieces
const R = rng(7), CROWD = [];
for (let i = 0; i < 70; i++){ const k = R(); CROWD.push({x: -60 + R()*1200, y: 950 + k*480, s: .2 + .5*k*k + .06, col: (R()*4) | 0, dir: R() < .5 ? -1 : 1, ph: R()*9, fl: R() < .3, ex: R() < .55 ? 'greedy' : 'idle'}); }
CROWD.sort((a, b) => a.y - b.y);
function crowd(c, X, o = {}){
  const n = o.n || CROWD.length;
  CROWD.slice(0, n).forEach((d, i) => A.duck(c, d.x, d.y, d.s, {water: true, col: d.col, dir: d.dir, bob: d.ph, t: X.t, expr: o.calm ? 'idle' : d.ex, open: o.calm ? 0 : .5 + .5*Math.abs(Math.sin(X.t*9 + d.ph)), flap: !o.calm && d.fl ? Math.abs(Math.sin(X.t*13 + d.ph)) : 0}));
  if (!o.calm) for (let i = 0; i < 9; i++){ const d = CROWD[i*7 % n]; A.breadFloat(c, d.x + 70, d.y + 6, d.s*1.3, X.t, i, {rotten: o.rot || 0}); }
}
const maul = (c, X, lt, x, y, s, o = {}) => MAU.mauFull(c, x, y, s, {t: X.t, expr: 'talk', talk: X.talk(lt), blink: X.blink(lt), ...o});
function hearts(c, X, x, y, n = 6, sp = 1){ for (let i = 0; i < n; i++){ const ph = (X.t*.55*sp + i/n) % 1; c.save(); c.globalAlpha = Math.sin(ph*Math.PI); A.heart(c, x + Math.sin(ph*7 + i*2)*70 + (i - n/2)*22, y - ph*420, .55 + .5*ph); c.restore(); } }
function badge(c, X, lt, a, b, o = {}){            // Mauricio's round narrator badge, pops in at a, out at b (absolute seconds)
  const t = X.t; if (t < a || t > b + .25) return;
  const k = pop(t, a, .22)*(1 - prog(t, b, b + .22)); if (k <= .01) return;
  const x = o.x ?? 150, y = o.y ?? 330, r = 112;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; c.fillStyle = '#F2EEE6'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.save(); c.beginPath(); c.arc(0, 0, r - 5, 0, TAU); c.clip(); c.fillStyle = o.bg || '#7BD3F7'; c.fillRect(-r, -r, 2*r, 2*r);
  MAU.mauBust(c, 0, -2, .62, {t: X.t, expr: o.expr || 'talk', talk: X.talk(lt), blink: X.blink(lt), pose: o.pose || 'idle'});
  c.restore(); c.lineWidth = 10; c.strokeStyle = OL; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#A3E635'; c.beginPath(); c.arc(0, 0, r - 9, 0, TAU); c.stroke();
  c.restore();
}
const popAt = (c, t, a, x, y, s, fn, d = .25) => { const k = pop(t, a, d); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s*k, s*k); fn(); c.restore(); };
const spot = (c, a = .55) => { const g = c.createRadialGradient(W/2, 900, 260, W/2, 900, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const tint = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };

// the opening scene: bread in mid-air, hungry duck — used by shot 1 AND the very last frame (loop)
function throwScene(c, X, tt){
  A.park(c, X.t, {});
  const sw = prog(tt, .3, .9);
  A.girl(c, 240, 1800, 1.15, {t: X.t, expr: 'happy', R: [lerp(150, 60, sw), lerp(-140, 70, sw)], blink: false});
  const caught = tt >= 1.4, u = .35 + clamp(tt/1.4)*.65;
  A.duck(c, 760, 1800, 1.0, {col: 1, dir: -1, t: X.t, expr: caught ? 'love' : 'greedy', open: caught ? .5 + .5*Math.abs(Math.sin(tt*16)) : 1, bob: 2, belly: caught ? .2 : 0});
  if (!caught){ const bx = lerp(440, 585, u), by = lerp(1390, 1640, u) - 300*Math.sin(Math.PI*u); A.breadSlice(c, bx, by, .5, {rot: -.4 + u*7}); }
  else { for (let i = 0; i < 5; i++){ const k = prog(tt, 1.4, 2.2) , a = i*1.3; if (k < 1) A.crumb(c, 585 + Math.cos(a)*90*k, 1640 - 70*Math.sin(k*Math.PI) + 120*k*k + Math.sin(a)*30, .22*(1 - k*.5), a + k*4); } hearts(c, X, 680, 1500, 4); }
}
// calm "eating" scene (girl proud + duck in love)
function eatScene(c, X, bw){
  A.park(c, X.t, {});
  A.girl(c, 240, 1800, 1.15, {t: X.t, expr: bw ? 'shock' : 'proud', R: [70, 80], blink: X.blink(0)});
  A.duck(c, 760, 1800, 1.0, {col: 1, dir: -1, t: X.t, expr: bw ? 'sad' : 'love', open: bw ? 0 : .3 + .3*Math.abs(Math.sin(X.t*12)), bob: 2, belly: .35});
  if (!bw) hearts(c, X, 690, 1520, 6);
}

const shots = [];
// ---- 1  0.0–2.9  "She tossed a piece of bread to a hungry duck."  HOOK: frame 0 = bread in the air, camera slammed in tight, pulls out hard
shots.push(S(0, {cam: [K(0, 600, 1400, 2.2), K(1.45, 520, 1520, 1.25, 'out'), K(2.9, 520, 1540, 1.12, 'lin')], hits: [1.45], punch: .12, sfx: [[.02, 'whoosh', .9], [1.42, 'crunch'], [1.45, 'squeak', .7]],
  world(c, lt, X){ throwScene(c, X, lt); }}));
// ---- 2  2.9–4.5  "Kind thing to do, right?"
shots.push(S(1, {cam: [K(0, 560, 1580, 1.3), K(1.6, 500, 1560, 1.95, 'lin')], sfx: [[3.0, 'pop', .6], [3.9, 'squeak', .5]],
  world(c, lt, X){ eatScene(c, X, false); }}));
// ---- 3  4.5–5.8  "Wrong."  black & white, stamp, hard zoom
shots.push(S(2, {bw: 1, cam: [K(0, 500, 1560, 1.5), K(.5, 500, 1560, 1.85, 'out'), K(1.3, 500, 1560, 2.05, 'lin')], hits: [4.62], shake: 6, sfx: [[4.6, 'stamp', 1], [4.62, 'boom', .6]],
  world(c, lt, X){ eatScene(c, X, true); },
  ui(c, lt, X){ spot(c, .6); const k = prog(X.t, 4.6, 4.76); stamp(c, 'WRONG', 540, 760, k, {size: 260, rot: -.14}); }}));
// ---- 4  5.8–7.3  "Years later, I went back to that same pond."  Mauricio walks, camera tracks
shots.push(S(3, {cam: [K(0, 270, 1400, 1.35), K(1.5, 560, 1400, 1.5, 'lin')], sfx: [[5.82, 'whoosh', .8], [6.0, 'ding', .6]],
  world(c, lt, X){ A.park(c, X.t, {algae: .25}); const mx = lerp(120, 560, ease(lt/1.5)); for (const [x, y, s, col] of [[260, 1010, .3, 0], [640, 1090, .4, 1], [900, 1180, .5, 3]]) A.duck(c, x, y, s, {water: true, col, bob: x, t: X.t, expr: 'idle'}); maul(c, X, lt, mx, 1800, 1.05, {walk: X.t*9, armR: 'down', armL: 'down'}); },
  ui(c, lt, X){ banner(c, 'YEARS LATER', 540, 330, pop(X.t, 5.82, .25), {size: 150}); }}));
// ---- 5  7.3–8.85  "I went back to that same pond." — he points at the water, camera swings to the pond
shots.push(S(4, {cam: [K(0, 540, 1300, 1.2), K(1.55, 600, 1130, 1.55, 'out')], sfx: [[7.3, 'pop', .6]],
  world(c, lt, X){ A.park(c, X.t, {algae: .35}); for (const [x, y, s, col] of [[200, 1000, .3, 0], [720, 1040, .35, 1], [420, 1160, .5, 2], [900, 1260, .65, 3]]) A.duck(c, x, y, s, {water: true, col, bob: x, t: X.t, expr: 'idle'}); maul(c, X, lt, 330, 1800, 1.1, {armR: 'point', armL: 'down'}); }}));
// ---- 6  8.85–11.1  "The water was thick and green."  close on the sludge
shots.push(S(5, {cam: [K(0, 540, 1120, 1.5), K(2.25, 540, 1300, 2.35, 'lin')], hits: [10.2], sfx: [[8.9, 'splash', .6], [9.6, 'splash', .5], [10.2, 'squeak', .8]],
  world(c, lt, X){ A.park(c, X.t, {algae: 1}); A.duck(c, 300, 1110, .42, {water: true, col: 1, bob: 1, t: X.t, expr: 'sad'}); A.duck(c, 800, 1280, .62, {water: true, col: 0, bob: 5, t: X.t, expr: 'sad'}); },
  ui(c, lt, X){ tint(c, `rgba(110,150,30,${.18*prog(X.t, 9.3, 10.2)})`); badge(c, X, lt, 10.1, 11.05, {expr: 'disgust', y: 330, x: 150, bg: '#B7D36A'}); }}));
// ---- 7  11.1–13.7  "Hundreds of ducks, all fighting over bread."  tight → huge pull-back reveal
shots.push(S(6, {cam: [K(0, 540, 1180, 2.9), K(1.05, 540, 1200, 1.04, 'out'), K(2.6, 560, 1190, 1.0, 'lin')], hits: [11.2, 12.5], punch: .08, sfx: [[11.15, 'whoosh', .9], [11.3, 'quack'], [11.8, 'quack', .8], [12.4, 'quack', .9], [12.55, 'splash'], [13.0, 'quack', .8]],
  world(c, lt, X){ A.park(c, X.t, {algae: .8}); crowd(c, X, {rot: .3}); },
  ui(c, lt, X){ { const kk = pop(X.t, 11.2, .22)*(1 - prog(X.t, 12.4, 12.62)); if (kk > .02) bigWord(c, 'HUNDREDS!', 540, 330, kk, {t: X.t, size: 210, wobble: .02}); } if (X.t < 12.2) speedLines(c, X.t, W/2, 900, {color: 'rgba(255,255,255,.55)', inner: 560}); }}));
// ---- 8  13.7–15.6  "And one of them couldn't fly."  spotlight on the angel-wing duck
shots.push(S(7, {cam: [K(0, 540, 1480, 1.1), K(1.9, 560, 1600, 1.9, 'out')], hits: [14.55], shake: 3, sfx: [[13.75, 'whoosh', .7], [14.2, 'flap', .8], [14.4, 'flap', .8], [14.55, 'stamp'], [15.1, 'squeak', .6]],
  world(c, lt, X){ A.park(c, X.t, {algae: .6}); for (let i = 0; i < 5; i++){ const k = prog(X.t, 13.75 + i*.12, 15.2); A.duck(c, 130 + i*200 + k*80, 1260 - k*620 - i*50, .34, {col: i % 4, t: X.t, expr: 'happy', flap: Math.abs(Math.sin(X.t*14 + i)), tilt: -.4, dir: 1}); }
    A.duck(c, 540, 1760, 1.25, {col: 1, wing: 1, expr: 'sad', t: X.t, flap: X.t > 14.15 && X.t < 14.6 ? Math.abs(Math.sin(X.t*18)) : 0, twitch: 1, dir: 1}); },
  ui(c, lt, X){ spot(c, .55); stamp(c, "CAN'T FLY", 540, 430, prog(X.t, 14.55, 14.72), {size: 190, rot: -.1}); }}));
// ---- 9  15.6–16.55  "How?"  Mauricio thinks (kit template)
shots.push({tpl: 'think', dur: B[9] - B[8], icon: 'question', bg: {type: 'paper'}, cloudAt: .08});
// ---- 10  16.55–18.25  "Bread is junk food for ducks."
shots.push(S(9, {cam: [K(0, 520, 1450, 1.1), K(1.7, 520, 1440, 1.55, 'lin')], hits: [17.0], sfx: [[16.55, 'whoosh', .8], [16.62, 'pop'], [17.02, 'stamp']],
  world(c, lt, X){ A.park(c, X.t, {}); A.duck(c, 830, 1800, .85, {col: 0, dir: -1, t: X.t, expr: 'greedy', open: .6 + .4*Math.abs(Math.sin(X.t*9)), bob: 3});
    const k = pop(X.t, 16.6, .3); c.save(); c.translate(400, 1450); c.rotate(-.18 + Math.sin(X.t*2)*.03); c.scale(1.75*k, 1.75*k); A.breadSlice(c, 0, 0, 1, {}); c.restore(); },
  ui(c, lt, X){ banner(c, 'JUNK FOOD', 540, 520, prog(X.t, 17.0, 17.22), {size: 160, rot: -.05}); }}));
// ---- 11  18.25–21.15  "It fills them up, but it has almost no nutrition."  belly puffs, bars: FULL vs 5 %
shots.push(S(10, {cam: [K(0, 540, 1520, 1.65), K(2.9, 540, 1440, 1.1, 'lin')], hits: [20.4], sfx: [[18.4, 'squeak', .6], [18.9, 'squeak', .6], [19.05, 'pop'], [19.95, 'pop'], [20.4, 'hit']],
  world(c, lt, X){ A.park(c, X.t, {}); const b = ease(prog(X.t, 18.3, 19.3)); A.duck(c, 540, 1790, 1.3, {col: 0, t: X.t, expr: X.t > 20.2 ? 'dizzy' : 'happy', belly: b, bob: 1}); },
  ui(c, lt, X){ const k1 = prog(X.t, 19.0, 19.6), k2 = prog(X.t, 19.9, 20.45);
    if (k1 > 0){ A.bar(c, 540, 330, 760, 74, ease(k1), '#2FB344', 'STOMACH'); text(c, '100%', 540, 330, 44, {color: '#fff', stroke: OL, strokeW: 10}); }
    if (k2 > 0){ A.bar(c, 540, 520, 760, 74, ease(k2)*.05 + .0001, '#E03131', 'NUTRITION'); text(c, '5%', 540 + 250, 520, 46, {color: '#FFE14D', stroke: OL, strokeW: 10}); } }}));
// ---- 12  21.15–24.15  "So they stop eating the plants and bugs they really need."
shots.push(S(11, {cam: [K(0, 330, 1580, 1.55), K(3.0, 790, 1580, 1.5, 'lin')], sfx: [[22.3, 'pop'], [22.35, 'squeak', .5], [22.75, 'pop'], [22.8, 'squeak', .5]],
  world(c, lt, X){ A.park(c, X.t, {}); A.plantW(c, 250, 1790, 1.6, X.t); A.beetle(c, 830, 1760, 1.5, X.t); A.duck(c, 540, 1800, .95, {col: 3, dir: X.t < 22.9 ? -1 : 1, t: X.t, expr: 'idle', bob: 2});
    const k = pop(X.t, 21.3, .3); c.save(); c.translate(540, 1300); c.scale(k, k); c.beginPath(); c.ellipse(0, 0, 130, 100, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); A.breadSlice(c, 0, 4, .5, {}); for (const [bx, by, r] of [[-30, 120, 14], [-50, 160, 9]]){ c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.stroke(); } c.restore();
    popAt(c, X.t, 22.3, 250, 1520, 1.2, () => icon(c, 'cross', 0, 0, .9, X.t)); popAt(c, X.t, 22.75, 830, 1560, 1.2, () => icon(c, 'cross', 0, 0, .9, X.t)); },
  ui(c, lt, X){ badge(c, X, lt, 21.3, 24.0, {expr: 'think', y: 330, x: 150}); }}));
// ---- 13  24.15–27.4  "Baby ducks that eat too much bread can grow a twisted wing."
shots.push(S(12, {cam: [K(0, 540, 1520, 1.2), K(1.6, 560, 1520, 1.5, 'lin'), K(3.25, 520, 1500, 2.3, 'out')], hits: [26.4], sfx: [[24.7, 'crunch', .8], [25.0, 'crunch', .8], [25.35, 'crunch', .8], [25.65, 'crunch', .8], [26.4, 'squeak'], [26.45, 'hit', .8]],
  world(c, lt, X){ A.park(c, X.t, {}); A.breadSlice(c, 380, 1780, .55, {rot: -.1}); const w = ease(prog(X.t, 26.1, 26.95)); A.duck(c, 620, 1810, 1.45, {col: 3, baby: true, dir: -1, t: X.t, expr: w > .5 ? 'sad' : 'greedy', open: w < .3 ? .5 + .5*Math.abs(Math.sin(X.t*14)) : 0, belly: ease(prog(X.t, 24.3, 26)), wing: w, bob: 4});
    for (let i = 0; i < 4; i++){ const k = (X.t*2 + i*.25) % 1; if (X.t < 26) A.crumb(c, 470 + i*20, 1730 + k*50, .16, k*6 + i); } },
  ui(c, lt, X){ badge(c, X, lt, 26.0, 27.3, {expr: 'shock', y: 330, x: 930, bg: '#FFC6C6'}); }}));
// ---- 14  27.4–28.95  "It's called angel wing."
shots.push(S(13, {cam: [K(0, 540, 1520, 1.25), K(1.55, 540, 1470, 1.95, 'out')], hits: [28.1], sfx: [[27.45, 'whoosh', .6], [28.1, 'ding'], [28.12, 'stamp', .7]],
  world(c, lt, X){ A.park(c, X.t, {}); A.duck(c, 540, 1800, 1.3, {col: 1, wing: 1, expr: 'sad', halo: true, t: X.t, bob: 1}); sparkles(c, X.t, [[290, 1250], [800, 1290], [540, 1100], [250, 1500], [860, 1560]], {size: 34}); },
  ui(c, lt, X){ banner(c, 'ANGEL WING', 540, 430, prog(X.t, 28.1, 28.32), {size: 170, rot: -.05, edge: '#FFE14D'}); }}));
// ---- 15  28.95–30.45  "And they may never fly."  camera tilts up to the free flock
shots.push(S(14, {cam: [K(0, 540, 1700, 1.3), K(.5, 540, 1700, 1.3), K(1.5, 540, 760, 1.12, 'out')], sfx: [[29.3, 'whoosh', .8], [29.5, 'flap', .6], [29.75, 'flap', .6], [30.05, 'squeak', .6]],
  world(c, lt, X){ A.park(c, X.t, {}); A.duck(c, 540, 1810, 1.2, {col: 1, wing: 1, expr: 'sad', t: X.t, bob: 1});
    for (let i = 0; i < 7; i++){ const row = i % 2 ? 1 : -1, n = (i + 1) >> 1; A.duck(c, 540 + row*n*150 + Math.sin(X.t*2 + i)*10, 430 + n*70 + Math.sin(X.t*3 + i)*14, .42, {col: i % 4, t: X.t, expr: 'happy', flap: Math.abs(Math.sin(X.t*11 + i*.7)), tilt: -.05, dir: 1}); } }}));
// ---- 16  30.45–31.75  "And the leftover bread?"  soggy slices float on the pond
shots.push(S(15, {cam: [K(0, 280, 1210, 1.55), K(1.3, 760, 1240, 1.35, 'lin')], sfx: [[30.5, 'splash', .7], [30.8, 'pop', .5]],
  world(c, lt, X){ A.park(c, X.t, {algae: .5}); for (const [x, y, s, ph] of [[180, 1060, .9, 0], [480, 1180, 1.2, 1], [820, 1100, 1.0, 2], [650, 1330, 1.5, 3], [260, 1340, 1.4, 4], [980, 1290, 1.2, 5]]) A.breadFloat(c, x, y, s, X.t, ph, {rotten: .3}); },
  ui(c, lt, X){ badge(c, X, lt, 30.5, 31.7, {expr: 'suspicious', y: 330, x: 930}); }}));
// ---- 17  31.75–33.05  "It rots in the water."  mould grows, flies, stink
shots.push(S(16, {cam: [K(0, 540, 1250, 1.6), K(1.3, 540, 1300, 2.35, 'lin')], hits: [32.0], sfx: [[31.8, 'whoosh', .5], [32.0, 'pop'], [32.4, 'squeak', .4]],
  world(c, lt, X){ A.park(c, X.t, {algae: .6}); const r = ease(prog(X.t, 31.9, 32.95)); A.breadFloat(c, 540, 1420, 2.3, X.t, 0, {rotten: r}); A.stink(c, 540, 1150, 1.6, X.t); for (let i = 0; i < 3; i++) A.fly(c, 540 + (i - 1)*150, 1050, X.t, i*2); },
  ui(c, lt, X){ popAt(c, X.t, 32.0, 880, 400, 1.2, () => icon(c, 'clock', 0, 0, 1, X.t)); }}));
// ---- 18  33.05–36.15  "It feeds the algae, and the pond turns into green soup."
shots.push(S(17, {cam: [K(0, 540, 1250, 2.2), K(2.0, 540, 1180, 1.0, 'out'), K(3.1, 540, 1170, 1.12, 'lin')], hits: [35.0], punch: .1, sfx: [[33.3, 'splash', .6], [33.8, 'splash', .6], [34.4, 'pop', .6], [35.0, 'boom', .7], [35.05, 'splash']],
  world(c, lt, X){ const a = ease(prog(X.t, 33.2, 35.0)); A.park(c, X.t, {algae: a}); A.breadFloat(c, 300, 1250, 1.3, X.t, 1, {rotten: .9}); A.breadFloat(c, 780, 1340, 1.6, X.t, 2, {rotten: 1}); if (a > .6) A.duck(c, 520, 1150, .4, {water: true, col: 2, t: X.t, expr: 'x', bob: 2}); },
  ui(c, lt, X){ tint(c, `rgba(100,150,20,${.14*prog(X.t, 34.0, 35.0)})`); bigWord(c, 'GREEN SOUP', 540, 380, pop(X.t, 35.0, .25), {t: X.t, size: 200, color: '#B7F05A', wobble: .02}); }}));
// ---- 19  36.15–37.35  "Rats love it too."
shots.push(S(18, {cam: [K(0, 540, 1650, 1.25), K(1.2, 500, 1650, 1.85, 'lin')], hits: [36.2], sfx: [[36.2, 'squeak'], [36.55, 'squeak', .7], [36.9, 'squeak', .8], [36.2, 'hit', .6]],
  world(c, lt, X){ A.park(c, X.t, {algae: .9}); A.rat(c, 250, 1780, .95, {bread: true, t: X.t}); A.rat(c, 620, 1850, 1.1, {dir: -1, t: X.t, sneaky: true}); A.rat(c, 900, 1770, .8, {dir: -1, bread: true, t: X.t}); A.crumb(c, 450, 1800, .3, .5); A.crumb(c, 740, 1870, .25, 1.4); },
  ui(c, lt, X){ bigWord(c, 'RATS!', 540, 380, pop(X.t, 36.2, .22), {t: X.t, size: 230, color: '#FF6B6B', wobble: .02}); }}));
// ---- 20  37.35–39.95  "Soon the whole park smells like a trash can."
shots.push(S(19, {cam: [K(0, 560, 1560, 1.1), K(2.6, 540, 1500, 1.6, 'lin')], shake: 4, hits: [39.0], sfx: [[37.4, 'whoosh', .6], [38.0, 'squeak', .4], [39.0, 'hit', .8]],
  world(c, lt, X){ A.park(c, X.t, {algae: .9}); A.trashCan(c, 810, 1800, 1.6, X.t); A.stink(c, 810, 1480, 1.6, X.t, 4); A.fly(c, 800, 1350, X.t); A.fly(c, 880, 1300, X.t, 2); maul(c, X, lt, 270, 1800, 1.0, {expr: 'disgust', armR: 'up', armL: 'down', lean: -.04}); },
  ui(c, lt, X){ tint(c, `rgba(110,150,20,${.16*prog(X.t, 37.4, 38.6)})`); }}));
// ---- 21  39.95–41.25  "And the weirdest twist?" (kit react)
shots.push({tpl: 'react', dur: B[21] - B[20], expr: 'wow', word: 'THE TWIST!', in: 'cut'});
// ---- 22  41.25–43.2  "Ducks don't know bread is bad for them."
shots.push(S(21, {cam: [K(0, 540, 1500, 1.3), K(1.95, 540, 1450, 2.05, 'lin')], hits: [42.4], sfx: [[41.3, 'quack', .7], [41.8, 'crunch', .6], [42.4, 'pop'], [42.45, 'ding', .8]],
  world(c, lt, X){ A.park(c, X.t, {}); A.duck(c, 540, 1790, 1.25, {col: 3, t: X.t, expr: 'love', open: .3 + .3*Math.abs(Math.sin(X.t*12)), bread: true, bob: 1}); hearts(c, X, 540, 1380, 5); },
  ui(c, lt, X){ popAt(c, X.t, 42.4, 830, 480, 1.4, () => icon(c, 'warning', 0, 0, 1, X.t)); badge(c, X, lt, 41.3, 43.1, {expr: 'think', y: 330, x: 150}); }}));
// ---- 23  43.2–45.2  "To a duck, bread is like candy."  bread = candy equation
shots.push(S(22, {cam: [K(0, 540, 980, 1.08), K(2.0, 540, 940, 1.26, 'lin')], hits: [44.6], sfx: [[43.5, 'pop'], [44.05, 'pop'], [44.35, 'tick', .8], [44.6, 'ding'], [44.62, 'hit', .6]],
  world(c, lt, X){ FX.bg(c, X.t, {type: 'sunburst', a: '#FFD6EC', b: '#FF9BD0'});
    popAt(c, X.t, 43.5, 540, 430, 1.1, () => A.duck(c, 0, 150, .85, {col: 3, t: X.t, expr: 'love', open: .4, bob: 1, noShadow: true}));
    popAt(c, X.t, 44.0, 290, 1000, 1.25, () => A.breadSlice(c, 0, 0, 1.15, {rot: -.08}));
    popAt(c, X.t, 44.3, 540, 1000, 1, () => text(c, '=', 0, 0, 220, {color: '#FFE14D', stroke: OL, strokeW: 26}));
    popAt(c, X.t, 44.6, 790, 960, 1.2, () => { A.lolli(c, -40, -30, 1.35, '#FF6FA5', .15); A.wrapped(c, 60, 150, 1.2, '#7AD3F7', -.3); }, .3);
    if (X.t > 44.6) sparkles(c, X.t, [[700, 840], [920, 900], [820, 1130]], {size: 36}); }}));
// ---- 24  45.2–46.2  "Want to feed them?"  Mauricio asks the viewer, hard push-in
shots.push(S(23, {cam: [K(0, 540, 1480, 1.25), K(1.0, 540, 1290, 2.1, 'out')], sfx: [[45.25, 'whoosh', .7]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .1}); for (const [x, y, s, col] of [[200, 1030, .3, 0], [880, 1090, .4, 1], [640, 1200, .5, 3]]) A.duck(c, x, y, s, {water: true, col, bob: x, t: X.t, expr: 'idle'}); maul(c, X, lt, 540, 1800, 1.15, {armR: 'fwd', armL: 'hips'}); }}));
// ---- 25  46.2–47.85  "Peas, oats, or corn."  three foods pop one by one while the camera pans
shots.push(S(24, {cam: [K(0, 300, 1620, 1.5), K(1.65, 790, 1620, 1.5, 'lin')], hits: [46.2, 46.7, 47.2], punch: .05, sfx: [[46.2, 'pop'], [46.7, 'pop'], [47.2, 'pop'], [46.45, 'ding', .5]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .1});
    const it = [[200, 46.2, 'PEAS', () => A.peasBowl(c, 0, 0, 1.15)], [540, 46.7, 'OATS', () => A.oats(c, 0, 0, 1.15)], [880, 47.2, 'CORN', () => A.corn(c, 0, -20, 1.3)]];
    for (const [x, at, lab, fn] of it){ const k = pop(X.t, at, .28); if (k <= 0) continue; c.save(); c.translate(x, 1760); c.scale(k, k); fn(); c.restore(); text(c, lab, x, 1590 - 20*k, 72, {color: '#fff', stroke: OL, strokeW: 16, scale: k}); popAt(c, X.t, at + .15, x + 110, 1860, .8, () => icon(c, 'check', 0, 0, .6, X.t)); } }}));
// ---- 26  47.85–49.15  "Or just watch."  sunset, thumbs up, pull-back
shots.push(S(25, {cam: [K(0, 380, 1500, 1.75), K(1.3, 540, 1260, 1.0, 'out')], sfx: [[47.9, 'whoosh', .6], [48.5, 'ding', .5]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .55}); crowd(c, X, {calm: true, n: 22}); maul(c, X, lt, 250, 1800, 1.0, {expr: 'smug', armR: 'thumb', armL: 'down'}); sparkles(c, X.t, [[760, 600], [900, 480]], {size: 30}); }}));
// ---- 27  49.15–51.35  "So if she had asked me, I'd have said:"  two characters face to face
shots.push(S(26, {cam: [K(0, 540, 1500, 1.0), K(2.2, 540, 1450, 1.5, 'lin')], sfx: [[49.2, 'pop', .5]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .55}); A.girl(c, 250, 1800, 1.1, {t: X.t, expr: 'sad', hold: 'bread', R: [70, -40], blink: X.blink(lt)}); maul(c, X, lt, 800, 1800, 1.0, {flip: true, armR: 'hips', armL: 'shrug'}); }}));
// ---- 28  51.35–52.15  "keep the bread."  bread goes back into her bag — hard punch
shots.push(S(27, {cam: [K(0, 540, 1480, 1.5), K(.8, 540, 1450, 2.0, 'out')], hits: [51.4, 51.7], punch: .12, sfx: [[51.4, 'hit'], [51.7, 'hit', .8], [51.45, 'whoosh', .6]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .55}); A.girl(c, 330, 1800, 1.15, {t: X.t, expr: 'shock', hold: 'bread', R: [lerp(90, 20, prog(lt, 0, .3)), lerp(-60, 60, prog(lt, 0, .3))], blink: false}); maul(c, X, lt, 800, 1800, 1.05, {flip: true, expr: 'determined', armR: 'fwd', armL: 'hips'}); sparkles(c, X.t, [[560, 1250], [650, 1330]], {size: 30}); }}));
// ---- 29  52.15–53.2  "Make a sandwich."
shots.push(S(28, {cam: [K(0, 540, 1520, 1.3), K(1.05, 540, 1450, 1.95, 'out')], hits: [52.2], sfx: [[52.2, 'pop'], [52.22, 'ding', .8], [52.7, 'squeak', .5]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .55}); A.girl(c, 330, 1800, 1.15, {t: X.t, expr: 'happy', hold: 'sandwich', R: [80, -20], bounce: 14, blink: false}); maul(c, X, lt, 800, 1800, 1.0, {flip: true, expr: 'happy', armR: 'cheer', armL: 'cheer', hop: 1}); sparkles(c, X.t, [[360, 1200], [520, 1130], [250, 1280]], {size: 34}); }}));
// ---- 30  53.2–54.3  "Now you know."  thumbs up, then the last 0.2 s IS frame 0 (seamless loop)
const LOOP_AT = B[30] - B[29] - .2;
shots.push(S(29, {cam: [K(0, 540, 1620, 1.9), K(LOOP_AT - .02, 540, 1500, 1.2, 'out'), K(LOOP_AT, 600, 1400, 2.2, 'lin'), K(B[30] - B[29], 600, 1400, 2.2, 'lin')], sfx: [[53.25, 'ding', .8], [53.3, 'whoosh', .5]],
  world(c, lt, X){ if (lt >= LOOP_AT){ throwScene(c, X, 0); return; } A.park(c, X.t, {dusk: .55}); maul(c, X, lt, 540, 1800, 1.35, {expr: 'smug', armR: 'thumb', armL: 'hips'}); sparkles(c, X.t, [[250, 1100], [860, 1150], [700, 900]], {size: 34}); }}));

VIDEO({title: 'Why Feeding Bread to Ducks Is So Bad', voice: 'voice.mp3', env: 'voice_env.js', total: TOTAL, fade: false, captions: CAPS_LIST, captionStyle: {y: 1560, size: 86, maxW: 960}, shots});
})();
