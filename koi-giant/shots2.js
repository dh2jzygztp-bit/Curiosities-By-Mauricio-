'use strict';
// =====================================================================
//  KOI — shot templates, part 2 ("24 pounds" → the plants ripped out).  Conventions as in shots1.js:
//  gt = s.s + lt (global voice time), Mauricio (toon rig) narrates AND acts, guests via S.g, sfx times are local to the shot.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, GF = window.GF;
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
const nightLake = (c, X, cam, o = {}) => SET.lake(c, X.t, cam, Object.assign({dusk:.9, fog:.35, ducks:false}, o));
const GROUND = 1556;
const num = n => Math.round(n).toLocaleString('en-US');
// a pair of big yellow slit-pupil eyes glaring out of the dark water (a = alpha)
const eyes = (c, x, y, s, t, a = 1) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; const bl = (t % 3.3) > 3.2 ? .15 : 1;
  glow(c, 0, 0, 230, 'rgba(255,230,60,.55)');
  for (const sx of [-1, 1]){ c.save(); c.translate(sx*74, sx*-6); c.scale(1, bl); c.beginPath(); c.ellipse(0, 0, 46, 38, 0, 0, TAU); c.fillStyle = '#F6E23B'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#0A0F14'; c.stroke();
    c.beginPath(); c.ellipse(0, 0, 9, 32, 0, 0, TAU); c.fillStyle = '#0A0F14'; c.fill(); c.beginPath(); c.moveTo(-sx*46, -26); c.lineTo(sx*46, -42); c.lineWidth = 12; c.strokeStyle = '#0A0F14'; c.stroke(); c.restore(); }
  c.restore();
};
// a little pink bow (for the female)
const bow = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(0, 0); c.lineTo(sx*54, -34); c.lineTo(sx*54, 34); c.closePath(); c.fillStyle = '#FF6B9A'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); } dot(c, 0, 0, 14, '#E64980', 5); c.restore(); };

// ================================================================= 13 — "Now twenty-four pounds." (weigh-in: the giant hangs in a sling under the scale, the needle slams to 24)
T('kj_24', (c, lt, s, X) => {
  const gt = s.s + lt, ping = 11.22;
  S.frame(c, s, lt, X, [ping], () => {
    const cam = camAt([[0, 40, 230, 1.08], [1.56, 60, 250, 1.2]], lt);
    nightLake(c, X, cam, {dockX:1150});
    layer(c, cam, 1, c => {
      // wooden gallows with the hanging scale
      box(c, 40, 600, 44, 990, '#6B4423', 8, 6); box(c, 40, 600, 440, 40, '#6B4423', 8, 6); line(c, [[62, 820], [230, 644]], 12, OL); line(c, [[62, 820], [230, 644]], 6, '#8C5A30');
      const v = easeOut(prog(lt, .08, .74)), sx = 400, sy = 672, ss = .8;
      P.hscale(c, sx, sy, ss, X.t, v*.97, {jitter:lt < .76 ? .05 : .01});
      const hx = sx, hy = sy + 474*ss, fx = hx + 20, fy = hy + 215, sw = Math.sin(X.t*2.2)*.035;
      line(c, [[hx, hy], [fx - 110, fy - 78]], 8, OL); line(c, [[hx, hy], [fx - 110, fy - 78]], 4, '#E8C170'); line(c, [[hx, hy], [fx + 92, fy - 92]], 8, OL); line(c, [[hx, hy], [fx + 92, fy - 92]], 4, '#E8C170');
      P.koi(c, fx + 40, fy, .8, X.t, {kind:'giant', expr:'sleepy', flip:true, rot:-sw + .05, wag:1.6, wagAmt:.5});
      S.g(c, 'scientist', 985, GROUND, .92, s, lt, X, [[10.46, 'wow', 'clipb|down', [-.8, 0]], [ping, 'shock', 'clipb|fist', [-.8, -.2]]]);
      S.mFh(c, 760, GROUND, 1.15, s, lt, X, [[10.46, 'shock', 'point|down', [-1, -.3]], [ping, 'scream', 'point|fist', [-1, -.2]]]);
    });
    slam(c, '24 LB', 700, 330, pop(gt, ping, .25), {size:170, color:'#FFE14D', rot:-.06});
  });
}, s => [[0, 'whoosh', .3], [.12, 'tick', .5], [.3, 'tick', .5], [.5, 'tick', .5], [.76, 'ding', .8], [.76, 'boom', .6]]);

// ================================================================= 14 — "Heavy as a bowling ball." (Mauricio bowls with the giant koi: STRIKE)
const alley = (c, t, cam) => {
  layer(c, cam, .2, c => {
    fillAll(c, grad(c, 0, -700, 0, 1500, [[0, '#190E3A'], [1, '#43257F']]));
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [y, col] of [[430, 'rgba(0,229,255,.6)'], [540, 'rgba(255,70,200,.55)']]) { line(c, [[-1300, y], [2500, y]], 22, col); line(c, [[-1300, y], [2500, y]], 8, 'rgba(255,255,255,.7)'); }
    c.restore();
    text(c, 'BOWL', 700, 250, 150, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:'#FF3AC8', strokeW:20});
  });
  layer(c, cam, .6, c => {
    // score monitors + ball return
    for (const [x, col] of [[-120, '#37B24D'], [260, '#1C7ED6'], [1100, '#F59F00']]){ box(c, x, 620, 320, 230, '#101018', 8, 18); box(c, x + 16, 636, 288, 198, col, 5, 8);
      for (let i = 0; i < 4; i++) text(c, i % 2 ? '/' : 'X', x + 56 + i*72, 740, 80, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:8}); }
    box(c, 520, 1060, 520, 150, '#2B2D42', 8, 24); for (const [x, col] of [[590, '#E03131'], [700, '#FFD43B'], [820, '#3A86FF']]) dot(c, x, 1050, 52, col, 6);
  });
  layer(c, cam, 1, c => {
    const lg = grad(c, 0, 1470, 0, 2100, [[0, '#E3B26F'], [1, '#B97B3F']]);
    c.fillStyle = lg; c.fillRect(-1400, 1470, 4200, 700); line(c, [[-1400, 1470], [2800, 1470]], 8);
    c.fillStyle = '#3B2F20'; c.fillRect(-1400, 1470, 4200, 36); c.fillRect(-1400, 1700, 4200, 30);
    c.strokeStyle = 'rgba(90,50,20,.35)'; c.lineWidth = 4; for (let i = 1; i < 6; i++){ c.beginPath(); c.moveTo(-1400, 1506 + i*32); c.lineTo(2800, 1506 + i*32); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-1400, 1512, 4200, 14);
    for (let i = 0; i < 7; i++){ poly(c, [[-300 + i*160, 1640], [-244 + i*160, 1608], [-244 + i*160, 1672]], '#7A4A22', 0); }
  });
};
T('kj_bowl', (c, lt, s, X) => {
  const gt = s.s + lt, rel = .5, hit = .94, kr = prog(lt, rel, hit);
  S.frame(c, s, lt, X, [s.s + hit], () => {
    const cam = camAt([[0, -20, 150, 1.1], [.5, 40, 160, 1.12], [1.32, 330, 150, 1.18]], lt);
    alley(c, X.t, cam);
    layer(c, cam, 1, c => {
      P.pins(c, 860, 1540, 1.05, prog(lt, hit, 1.32));
      for (const [who, x, ph] of [['jogA', 560, 0], ['girl', 700, 1]]) S.g(c, who, x, 1472, .62, s, lt, X, [[12.0, 'wow', 'down|down'], [s.s + hit, 'laugh', 'cheer|cheer']], {seed:ph});
      const held = lt < rel;
      S.mF(c, 330, GROUND, 1.3, s, lt, X, [[12.02, 'determined', 'down|hold2', [.8, 0]], [12.34, 'determined', 'down|tray', [.8, 0]], [12.5, 'smug', 'down|point', [1, 0]], [s.s + hit, 'laugh', 'down|cheer', [1, -.2]]],
        {p:{hold:held ? (c, {AR}) => P.koi(c, AR.hx + 14, AR.hy + 6, .3, X.t, {kind:'giant', expr:'gape', rot:-.35 + Math.sin(X.t*6)*.1, wag:8}) : null}});
      if (lt >= rel){ const bx = lerp(420, 850, easeIn(kr)*.5 + kr*.5), by = 1590 - Math.sin(kr*Math.PI*6)*10*(1 - kr);
        P.koi(c, bx, by, .4, X.t, {kind:'giant', expr:'gape', rot:Math.sin(kr*14)*.5, wag:12}); if (kr < 1) P.motion(c, bx - 200, by, 0, 3, 150, 'rgba(255,255,255,.8)'); }
    });
    slam(c, 'STRIKE!', 540, 520, pop(gt, s.s + hit, .22), {size:210, color:'#FFE14D', rot:-.07});
  });
}, s => [[0, 'whoosh', .3], [.5, 'whoosh', .6], [.94, 'hit', 1], [.94, 'boom', .6], [1.0, 'crowd', .5]]);

// ================================================================= 15 — "How?" (a big question on paper; Mauricio shrugs; the neighbours too)
T('kj_how', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [13.34], () => {
    const cam = camAt([[0, 0, 0, 1], [.5, 0, 0, 1.1]], lt);
    SET.paper(c, X.t, cam, {bg:'#FFF1D6'});
    layer(c, cam, 1, c => {
      S.g(c, 'granny', 160, 1560, 1.05, s, lt, X, [[13.34, 'think', 'chin|down', [1, -.2]]]);
      S.g(c, 'grandpa', 920, 1560, 1.0, s, lt, X, [[13.34, 'think', 'down|chin', [-1, -.2]]]);
      S.mB(c, 540, 1010, 2.2, s, lt, X, [[13.34, 'think', 'shrug', [0, -.4]]], {tilt:-.06});
      P.qmarks(c, 540, 700, X.t, 3);
    });
    slam(c, 'HOW?', 540, 380, pop(gt, 13.36, .2), {size:240, color:'#E03131'});
  });
}, s => [[0, 'pop', .6], [.02, 'whoosh', .3]]);

// ================================================================= 16 — "No cold," (cut-away: the ice fisherman shivers on top, the koi cruises happily under the ice)
T('kj_cold', (c, lt, s, X) => {
  const gt = s.s + lt;
  c.save(); c.beginPath(); c.rect(0, 0, W, 940); c.clip();
  const camT = camAt([[0, 0, 330, 1.0], [.74, 30, 330, 1.06]], lt);
  SET.lake(c, X.t, camT, {seasonK:2, ice:1, dock:false, ducks:false, flies:false, frog:false, reeds:false});
  layer(c, camT, 1, c => {
    c.beginPath(); c.ellipse(430, 1334, 118, 26, 0, 0, TAU); c.fillStyle = '#0B3A5A'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    // grandpa ice fishing on a bucket
    c.save(); c.translate(250, 1332); box(c, -42, -78, 84, 80, '#E8590C', 7, 8); c.restore();
    S.g(c, 'grandpa', 250, 1280, .78, s, lt, X, [[13.84, 'calm', 'rod|down', [1, .5]]], {p:{noShadow:true}});
    line(c, [[330, 1090], [430, 1330]], 3, 'rgba(20,20,20,.8)');
    S.mFh(c, 700, 1330, .82, s, lt, X, [[13.84, 'nervous', 'cross|cross', [0, 0]], [14.2, 'scream', 'cross|cross', [0, 0]]], {p:{shake:.5}});
    icon(c, 'thermometer', 930, 700, 1.1, X.t, {});
  });
  c.restore();
  c.save(); c.beginPath(); c.rect(0, 940, W, H - 940); c.clip();
  const camB = camAt([[0, 0, -60, 1.0], [.74, -30, -60, 1.08]], lt);
  SET.under(c, X.t, camB, {dark:.25, minnows:false});
  layer(c, camB, 1, c => {
    P.koi(c, 500 + Math.sin(X.t*.9)*50, 1262 + Math.sin(X.t*1.6)*10, .88, X.t, {kind:'giant', expr:'sleepy', wag:1.5, wagAmt:.6});
    P.bubbles(c, 300, 1500, 600, X.t, 5, 1, 5);
  });
  // the ice slab between the two worlds, with icicles
  c.fillStyle = 'rgba(214,240,255,.92)'; c.fillRect(0, 940, W, 70); line(c, [[0, 940], [W, 940]], 10);
  for (let i = 0; i < 9; i++){ const ix = 60 + i*125 + (i % 2)*30, ih = 50 + (i*37 % 60); poly(c, [[ix - 22, 1008], [ix + 22, 1008], [ix, 1008 + ih]], '#D6F0FF', 5); }
  line(c, [[0, 1010], [W, 1010]], 8);
  c.restore();
}, s => [[0, 'whoosh', .4], [.1, 'wind', .35]]);

// ================================================================= 17 — "no enemies." (the heron, the turtle and the ducks bolt away; the giant glares)
T('kj_enemies', (c, lt, s, X) => {
  const gt = s.s + lt, run = ease(prog(lt, .1, .75));
  const cam = camAt([[0, 40, 250, 1.1], [.82, -20, 250, 1.16]], lt);
  nightLake(c, X, cam, {dockX:640, dusk:.5, fog:.2, mid:c => {
    const kx = 960 - lt*50; P.koi(c, kx, 1400, 1.2, X.t, {kind:'giant', expr:'angry', flip:true, wag:3, rot:.04}); P.ripples(c, kx, 1450, 1.6, (lt*1.3) % 1, 3);
    for (let i = 0; i < 4; i++) SET.duck(c, lerp(700, -300, run) + i*80, 1190 + i*14, .46 - i*.04, X.t + i);
  }});
  layer(c, cam, 1, c => {
    S.mFh(c, 190, GROUND, 1.2, s, lt, X, [[14.58, 'smug', 'cross|cross', [1, 0]], [14.9, 'laugh', 'hips|hips', [1, 0]]]);
    P.heron(c, lerp(540, 330, run), 1548, .8, X.t, {scared:true, flip:true, walk:run < 1 ? 16 : 0});
    P.turtle(c, lerp(600, 470, run), 1556, .85, X.t, {walk:run < 1 ? 12 : 0, scared:true, flip:true});
    for (let i = 0; i < 3; i++) slam(c, '!', 300 + i*110, 690 - (i % 2)*50, pop(lt, .14 + i*.07, .18), {size:130, color:'#FFE14D'});
  });
}, s => [[0, 'whoosh', .3], [.12, 'gasp', .4], [.3, 'splash', .3]]);

// ================================================================= 18 — "It's an all-you-can-eat buffet," (underwater buffet: the giant in a bib, Mauricio the snorkel waiter)
const food = (c, x, y, k, t) => {
  c.save(); c.translate(x, y);
  if (k === 0){ for (let i = 0; i < 4; i++){ dot(c, -36 + i*24, -6 - (i % 2)*8, 16, '#6FBF3B', 5); } }          // lily-pad salad
  else if (k === 1){ for (let i = 0; i < 3; i++){ c.beginPath(); c.arc(-30 + i*30, -10, 15, 0, TAU); c.fillStyle = '#D9A066'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.arc(-30 + i*30, -10, 7, 0, Math.PI*1.5); c.lineWidth = 3; c.stroke(); } }  // snails
  else { for (let i = 0; i < 4; i++){ line(c, [[-34 + i*22, -2], [-28 + i*22, -22], [-40 + i*22, -34]], 8, OL); line(c, [[-34 + i*22, -2], [-28 + i*22, -22], [-40 + i*22, -34]], 4, '#F08CA8'); } }   // worms
  c.restore();
};
T('kj_buffet', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 20, 190, 1.0], [1.24, -20, 170, 1.1]], lt);
  SET.under(c, X.t, cam, {});
  layer(c, cam, 1, c => {
    // hanging sign
    line(c, [[250, 640], [300, 900]], 5, OL); line(c, [[830, 640], [780, 900]], 5, OL);
    P.sign2(c, 540, 1010, .78, X.t, pop(lt, .0, .25), [['ALL-YOU-', '#FFE14D', 70], ['CAN-EAT', '#FFFFFF', 90]], {bg:'#B02525'});
    // the giant koi sits at the table with a bib, chewing
    P.koi(c, 360, 1290, 1.1, X.t, {kind:'giant', expr:'calm', bib:true, chomp:.5 + .5*Math.abs(Math.sin(X.t*8)), wag:2.4, rot:-.02});
    S.mFm(c, 830, 1770, 1.25, s, lt, X, [[15.4, 'happy', 'down|tray', [-1, .3]], [16.1, 'smug', 'down|tray', [-1, 0]]], {p:{hair:'none', hold:(c, {AR}) => { c.save(); c.translate(AR.hx, AR.hy + 6); c.beginPath(); c.ellipse(0, 0, 78, 16, 0, 0, TAU); c.fillStyle = '#CED4DA'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.arc(0, -4, 52, Math.PI, 0); c.closePath(); c.fillStyle = '#E9ECEF'; c.fill(); c.stroke(); dot(c, 0, -62, 10, '#CED4DA', 5); c.restore(); }}});
    // the buffet table (in front)
    box(c, 40, 1620, 1000, 190, '#FFFFFF', 9, 14); c.fillStyle = '#E03131'; for (let i = 0; i < 10; i++) c.fillRect(48 + i*100, 1628, 50, 174); box(c, 40, 1620, 1000, 36, '#C92A2A', 9, 10);
    for (const [x, k] of [[170, 0], [400, 1], [630, 2], [860, 0]]){ box(c, x - 80, 1580, 160, 40, '#CED4DA', 6, 12); food(c, x, 1580, k, X.t); }
    P.bubbles(c, 650, 1500, 700, X.t, 5, 1, 4);
  });
}, s => [[0, 'whoosh', .3], [.1, 'ding', .6], [.4, 'pop', .5], [.8, 'pop', .5]]);

// ================================================================= 19 — "and they just keep growing." (a height ruler; the koi balloons; Mauricio looks up with his hands on his head)
T('kj_grow', (c, lt, s, X) => {
  const gt = s.s + lt, g = easeOut(prog(lt, .02, 1.4)), sc = lerp(.5, 1.45, g);
  const cam = camAt([[0, 0, 170, 1.12], [1.56, 20, 120, .92]], lt);
  SET.under(c, X.t, cam, {murk:.25});
  layer(c, cam, 1, c => {
    // ghost outlines of the earlier sizes
    for (const k of [.5, .75, 1.0, 1.25]){ if (k < sc - .08) P.koi(c, 600, 1150, k, X.t, {kind:'giant', dark:.13, wag:0, wagAmt:0}); }
    P.koi(c, 600, 1150, sc, X.t, {kind:'giant', expr:'grin', wag:2.6, squash:Math.sin(lt*20)*.1*(1 - g)});
    // ruler on the left
    box(c, 40, 700, 70, 1090, '#FFD43B', 7, 8); for (let i = 0; i < 12; i++) line(c, [[40, 760 + i*88], [i % 3 ? 78 : 110, 760 + i*88]], 5);
    c.save(); c.translate(110, lerp(1560, 760, g)); poly(c, [[0, 0], [60, -28], [60, 28]], '#E03131', 6); c.restore();
    S.mFm(c, 170, 1790, 1.15, s, lt, X, [[16.64, 'wow', 'cheeks|cheeks', [.6, -.7]], [17.48, 'scream', 'up|up', [.6, -.8]]], {p:{hair:'none'}});
    sparkles(c, X.t, [[820, 720], [980, 1000], [300, 900]], {size:30});
  });
}, s => [[0, 'whoosh', .3], [.2, 'boing', .5], [.7, 'boing', .5], [1.1, 'boing', .5]]);

// ================================================================= 20 — "But there is a problem." (siren, red flashes, huge eyes under the lake, PROBLEM stamp)
T('kj_problem', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 19.08;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 20, 250, 1.1], [1.56, 30, 270, 1.28]], lt);
    nightLake(c, X, cam, {dusk:1, fog:.55, dockX:900, mid:c => { P.koi(c, 800, 1500, 2.2, X.t, {kind:'giant', dark:.6, flip:true, wag:1.6}); eyes(c, 880, 1330, 1.1, X.t, prog(lt, .25, .6)); }});
    layer(c, cam, 1, c => {
      box(c, 700, 640, 36, 930, '#6B4423', 8, 6); P.siren(c, 718, 640, 1.2, X.t);
      S.mFh(c, 300, GROUND, 1.3, s, lt, X, [[18.2, 'nervous', 'down|hips', [1, -.1]], [18.72, 'scream', 'point|fist', [1, 0]]]);
    });
    c.fillStyle = `rgba(255,30,30,${.1 + .11*Math.sin(X.t*14)})`; c.fillRect(0, 0, W, H);
    stamp(c, 'PROBLEM', 540, 700, prog(gt, hit, hit + .14), {color:'#D7261E', size:200, rot:-.08});
  });
}, s => [[0, 'alarm', .6], [.88, 'boom', .9], [.88, 'stamp', .8]]);

// ================================================================= 21 — "One female can lay" (underwater: a lady giant with lashes drops the first eggs; Mauricio points)
T('kj_female', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 40, 180, 1.0], [.86, 0, 150, 1.12]], lt);
  SET.under(c, X.t, cam, {murk:.2});
  layer(c, cam, 1, c => {
    const kx = 620, ky = 1180;
    P.swarm(c, kx - 520, ky - 40, 360, 330, 26, X.t, prog(lt, .1, .8), {s:.34, seed:5});
    P.koi(c, kx, ky, 1.0, X.t, {kind:'giant', expr:'calm', lashes:true, flip:true, wag:2.6}); bow(c, kx - 150, ky - 92, 1.0);
    P.tag(c, 'FEMALE', 800, 760, pop(lt, .06, .2), {color:'#E64980', size:72, rot:.08, t:X.t, to:[kx + 80, ky - 130]});
    S.mFm(c, 150, 1790, 1.2, s, lt, X, [[19.76, 'think', 'point|down', [1, -.2]], [20.24, 'wow', 'point|hold', [1, 0]]], {p:{hair:'none'}});
  });
}, s => [[0, 'whoosh', .3], [.12, 'pop', .5], [.4, 'pop', .4], [.6, 'pop', .4]]);

// ================================================================= 22 — "four hundred thousand EGGS." (eggs fill the screen and the counter spins up to 400,000)
T('kj_eggs', (c, lt, s, X) => {
  const gt = s.s + lt, ck = ease(prog(gt, 20.62, 21.78));
  S.frame(c, s, lt, X, [21.78], () => {
    const cam = camAt([[0, 0, 160, 1.0], [1.92, 0, 140, 1.14]], lt);
    SET.under(c, X.t, cam, {murk:.3});
    layer(c, cam, 1, c => {
      P.swarm(c, -200, 300, 1500, 1500, Math.round(70 + 220*prog(lt, 0, 1.5)), X.t, 1, {s:.38, seed:9, hatch:prog(lt, 1.2, 1.9)*.35});
      S.mFm(c, 200, 1790, 1.15, s, lt, X, [[20.62, 'wow', 'cheeks|cheeks', [.8, -.4]], [21.78, 'scream', 'up|up', [.8, -.6]]], {p:{hair:'none'}});
    });
    text(c, num(400000*ck), 540, 600, 210, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:20, rot:-.04});
    slam(c, 'EGGS', 540, 840, pop(gt, 21.78, .22), {size:190, color:'#FFFFFF', rot:.05});
  });
}, s => [[0, 'whoosh', .3], [.1, 'tick', .4], [.3, 'tick', .4], [.5, 'tick', .4], [.7, 'tick', .4], [.9, 'tick', .4], [1.16, 'ding', .7], [1.16, 'boom', .5]]);

// ================================================================= 23 — "They stir the MUD" (the giant digs in the bottom, clouds of mud billow, Mauricio holds his nose)
T('kj_mud', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [23.12], () => {
    const cam = camAt([[0, 0, 200, 1.05], [.8, 0, 160, 1.15]], lt);
    SET.under(c, X.t, cam, {murk:.5, mud:prog(lt, 0, .75)});
    layer(c, cam, 1, c => {
      P.koi(c, 640, 1560 + Math.sin(X.t*12)*10, 1.0, X.t, {kind:'giant', expr:'angry', rot:1.0, wag:9, wagAmt:1.3});
      S.mFm(c, 170, 1790, 1.2, s, lt, X, [[22.54, 'disgust', 'mouth|mouth', [1, 0]], [23.12, 'scream', 'wave|wave', [1, 0]]], {p:{hair:'none'}});
    });
    slam(c, 'MUD', 540, 640, pop(gt, 23.12, .22), {size:260, color:'#B5762E', rot:-.06});
  });
}, s => [[0, 'whoosh', .3], [.2, 'thud', .5], [.4, 'thud', .5], [.58, 'boom', .7]]);

// ================================================================= 24 — "until the water turns to soup." (Mauricio the chef ladles the green lake and tastes it: yuck)
T('kj_soup', (c, lt, s, X) => {
  const gt = s.s + lt, taste = prog(gt, 24.1, 24.42);
  const cam = camAt([[0, 30, 130, 1.1], [1.64, 60, 140, 1.18]], lt);
  SET.lake(c, X.t, cam, {green:1, dockX:900, fog:.15, ducks:false, gold:.2});
  layer(c, cam, 1, c => {
    S.mFc(c, 420, GROUND, 1.2, s, lt, X, [[23.34, 'determined', 'down|ladle', [.6, .5]], [24.1, 'disgust', 'down|ladle', [0, 0]], [24.5, 'scream', 'down|ladle', [0, 0]]],
      {p:{hold:(c, {AR}) => P.ladle(c, AR.hx + 18, AR.hy + 70, 1.15, -.35 + taste*.5, true)}});
    for (let i = 0; i < 5; i++){ const ph = (X.t*.7 + i/5) % 1; c.save(); c.globalAlpha = 1 - ph; line(c, [[640 + i*40, 900 - ph*160], [630 + i*40 + Math.sin(ph*9)*14, 840 - ph*160], [640 + i*40, 780 - ph*160]], 6, '#7CB518'); c.restore(); }
  });
}, s => [[0, 'whoosh', .3], [.3, 'sizzle', .5], [1.08, 'gasp', .6]]);

// ================================================================= 25 — "They rip out every plant." (plants vanish one by one; the giant tears one out; a frog leaves with a suitcase)
T('kj_plants', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(lt, .05, 1.2);
  const cam = camAt([[0, 0, 200, 1.0], [1.46, 40, 190, 1.1]], lt);
  SET.under(c, X.t, cam, {eaten:k, murk:.2});
  layer(c, cam, 1, c => {
    const kx = lerp(900, 800, ease(prog(lt, 0, .5))), pull = Math.abs(Math.sin(X.t*7));
    P.koi(c, kx, 1480, 1.05, X.t, {kind:'giant', expr:'angry', flip:true, chomp:.35 + pull*.4, wag:5, rot:.05});
    // the plant in its jaws
    c.save(); c.translate(kx - 230, 1500); c.rotate(-1.3 + pull*.3); P.plant(c, 0, 0, .55, X.t, {n:2}); c.restore();
    // flying leaves
    for (let i = 0; i < 6; i++){ const ph = (X.t*.9 + i*.17) % 1; c.save(); c.translate(kx - 300 - ph*260, 1400 - ph*220 + Math.sin(ph*9 + i)*40); c.rotate(ph*8 + i); c.beginPath(); c.ellipse(0, 0, 14, 28, 0, 0, TAU); c.fillStyle = '#37B24D'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
    // the evicted frog
    const fx = lerp(330, 640, ease(prog(lt, .2, 1.4)));
    SET.frog(c, fx, 1770, 1.2, X.t); P.suitcase(c, fx + 110, 1750, 1.1, .1 + Math.sin(X.t*8)*.1);
    S.mFm(c, 170, 1790, 1.15, s, lt, X, [[24.98, 'shock', 'cheeks|cheeks', [.8, 0]], [25.46, 'scream', 'cheeks|cheeks', [.8, 0]]], {p:{hair:'none', lean:.0}});
  });
}, s => [[0, 'whoosh', .3], [.25, 'scrape', .6], [.55, 'snap', .6], [.85, 'snap', .6], [1.1, 'snap', .6]]);
})();
