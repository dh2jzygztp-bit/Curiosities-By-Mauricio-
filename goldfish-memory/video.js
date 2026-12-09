// Why Can Goldfish REMEMBER You for Months?  (goldfish-memory)
// Build:  cd Mauricio-New-Plantels && node tools/build.js ../goldfish-memory/video.js
// Structure copied from the goldfish short: story hook -> "right? Wrong." -> payoff image -> problem 1 ->
// weirdest fact -> problem 2 -> twist -> resolution -> question. Mauricio is a full-body character in the
// story (never the corner badge). Every cut and hit sits on the real phrase timings of voice.mp3.
(function(){
const {W, H, TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, pop, kick, text, stamp, bigWord, banner, burst, speedLines, menacing, sparkles, arrow, icon, glow, bg} = FX;
const FT = FX.FONT_T;

// ---------------------------------------------------------------- cut times (seconds, from the voice)
const CUTS = [0, 1.40, 2.42, 3.92, 6.38, 7.40, 8.48, 10.48, 12.15, 13.70, 14.50, 15.52, 17.22, 19.30, 20.80, 23.36, 24.80, 27.40,
              29.00, 30.72, 32.72, 33.76, 36.56, 38.20, 39.88, 40.70, 41.82, 42.90, 44.62, 46.30, 47.96, 48.84, 49.94, 51.77];

// ---------------------------------------------------------------- helpers
const boy  = (c, x, y, s, p = {}) => CAST.toon(c, 'boy', x, y, s, p);
const mau  = (c, x, y, s, p = {}) => MAU.mauFull(c, x, y, s, p);
const fish = (c, x, y, s, o = {}) => FISH.goldfish(c, x, y, s, o);
const TAPARM = 'tapHi';                         // the boy's raised tapping arm (finger out)
// finger retraction: 0 touching the glass .. 1 pulled back; contact at each tap time
function tapOff(lt, taps){ let v = 1; for (const t0 of taps){ const d = lt - t0; let f = 1; if (d >= -.1 && d < 0) f = Math.pow(-d/.1, 1.5); else if (d >= 0 && d < .05) f = 0; else if (d >= .05 && d < .24) f = easeOut((d - .05)/.19); v = Math.min(v, f); } return v; }
function since(lt, times){ let s = 99; for (const t0 of times) if (lt >= t0) s = Math.min(s, lt - t0); return s; }
// a flinch pulse 1 -> 0 after each tap
const jolt = (lt, taps, d = .35) => kick(lt, taps, d);
// impact star at the contact point
function impact(c, lt, t0, x, y, r = 90, col = '#FFF3B0'){
  const d = lt - t0; if (d < -.02 || d > .3) return;
  c.save(); c.globalAlpha = clamp(1 - d/.3); burst(c, x, y, r*(.55 + .7*easeOut(clamp((d + .02)/.08))), {color:col, spikes:9, seed:Math.round(t0*100) + 2, lw:8}); c.restore();
}
// sound rings travelling into the water from a point (arc opening to the left by default)
function waterRings(c, lt, t0, x, y, o = {}){
  const dur = o.dur || .9, sp = o.speed || 950;
  for (let i = 0; i < (o.n || 3); i++){
    const d = lt - t0 - i*.1; if (d <= 0 || d > dur) continue;
    const r = 26 + d*sp; c.save(); c.globalAlpha = clamp(1 - d/dur)*(o.alpha ?? 1); c.lineCap = 'round';
    for (const [col, lw] of [[OL, (o.w || 14) + 9], [o.color || '#FFFFFF', o.w || 14]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, o.a0 ?? Math.PI*.58, o.a1 ?? Math.PI*1.42); c.stroke(); }
    c.restore();
  }
}
// comic sound word (TAP! BANG!) with a burst behind it
function sfxWord(c, lt, t0, word, x, y, o = {}){
  const d = lt - t0, life = o.life || .6; if (d < (o.pre ? -o.pre : 0) || d > life) return;
  const k = o.pre ? pop(lt, t0 - o.pre, .12) : pop(lt, t0, .12), a = clamp((life - d)/.16), size = o.size || 120;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(o.rot ?? -.12); c.scale(lerp(.3, 1, k), lerp(.3, 1, k));
  burst(c, 0, 0, size*1.05, {color:o.burst || '#FFE14D', spikes:11, seed:o.seed || 3, lw:10});
  text(c, word, 0, 6, size, {font:FT, weight:400, color:o.color || '#E03131', stroke:OL, strokeW:size*.15});
  c.restore();
}
// the side wall of an aquarium, seen edge-on
function glassPane(c, x, T, B){
  c.save(); c.fillStyle = 'rgba(214,246,255,.5)'; c.fillRect(x, T, 34, B - T);
  c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.moveTo(x, T); c.lineTo(x, B); c.moveTo(x + 34, T); c.lineTo(x + 34, B); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 13, T + 60); c.lineTo(x + 13, T + 330); c.moveTo(x + 13, T + 380); c.lineTo(x + 13, T + 430); c.stroke();
  c.restore();
}
// a giant cut-away aquarium filling the left of the frame; its glass is at x = 618..652
function sideTank(c, X, inner, o = {}){
  const g = FISH.tank(c, -82, 1930, 1400, 1760, {t:X.t, castle:{x:.62, s:.45}, bubblerX:.42, seed:4, ripples:o.ripples}, inner);
  glassPane(c, 616, g.T, g.B);
  return g;
}
// the boy's hand reaching in from the right, fingertip at (fx, fy)
function sideHand(c, fx, fy, s = 1.25){ c.save(); c.translate(fx + 290*s, fy + 25*s); c.scale(-1, 1); FISH.hand(c, 0, 0, s, 0); c.restore(); }
// the tank on the dresser in the boy's room
function roomTank(c, X, o, inner){
  FISH.dresser(c, o.x, o.y, o.dw || o.w + 90, o.dh || 330);
  return FISH.tank(c, o.x, o.y - 8, o.w, o.h, {t:X.t, castle:o.castle || {x:.24, s:.6}, castleFront:o.castleFront, ripples:o.ripples, bubblerX:.72, seed:5, front:o.front}, inner);
}
// wall calendar that tears off a page at each time in `flips`
function tearCal(c, lt, x, y, s, pages, flips, o = {}){
  let i = 0; flips.forEach((f, j) => { if (lt >= f) i = j + 1; }); i = Math.min(i, pages.length - 1);
  const pg = p => ({month:p[0], day:p[1]});
  c.save(); c.translate(x, y); c.scale(s, s);
  icon(c, 'calendar', 0, 0, 1, 0, pg(pages[i]));
  if (o.check && i > 0){ /* tick on the page just torn */ }
  const f = flips[i - 1]; if (i > 0 && lt - f < .45){ const d = (lt - f)/.45; c.save(); c.translate(40 + d*260, -20 - d*320 + d*d*200); c.rotate(d*1.6); c.globalAlpha = 1 - d*.6; icon(c, 'calendar', 0, 0, 1, 0, pg(pages[i - 1])); c.restore(); }
  c.restore();
}
// thought cloud with something drawn inside
function cloud(c, x, y, r, k, inner){
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 10;
  const puffs = [[0, -r*.55, r*.62], [r*.62, -r*.2, r*.55], [r*.5, r*.42, r*.55], [-r*.1, r*.6, r*.58], [-r*.66, r*.26, r*.55], [-r*.6, -r*.36, r*.55]];
  for (const [px, py, pr] of puffs){ c.beginPath(); c.arc(px, py, pr, 0, TAU); c.stroke(); }
  for (const [px, py, pr] of puffs){ c.beginPath(); c.arc(px, py, pr - 5, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(0, 0, r*.85, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r*.9, 0, TAU); c.clip(); inner && inner(c); c.restore();
  c.restore();
}
// floating hearts rising from a point
function hearts(c, t, x, y, t0, n = 5){
  const d = t - t0; if (d < 0) return;
  for (let i = 0; i < n; i++){ const k = (d*.7 + i/n) % 1, hx = x + Math.sin(t*2.4 + i*1.9)*60 + (i - n/2)*26, hy = y - k*420, s = (22 + (i % 3)*9)*Math.min(1, d*4);
    c.save(); c.globalAlpha = Math.min(1, (1 - k)*1.6); c.fillStyle = i % 2 ? '#FF6B8A' : '#F03E3E'; c.strokeStyle = OL; c.lineWidth = 6; MAU.heart(c, hx, hy, s); c.fill(); c.stroke(); c.restore(); }
}
// horizontal speed streaks (crisp, no blur)
function streaks(c, t, y0, y1, dir = -1, a = .8){
  const r = FX.rng(Math.floor(t*14) + 7); c.save(); c.fillStyle = `rgba(255,255,255,${a})`; c.strokeStyle = 'rgba(23,18,15,.35)'; c.lineWidth = 3;
  for (let i = 0; i < 16; i++){ const y = y0 + r()*(y1 - y0), x = r()*W, len = 160 + r()*360, h = 6 + r()*10; c.beginPath(); c.roundRect(x - (dir < 0 ? 0 : len), y, len, h, h/2); c.fill(); }
  c.restore();
}
const darken = (c, a) => { c.fillStyle = `rgba(10,6,25,${a})`; c.fillRect(-600, -600, W + 1200, H + 1200); };

// ---------------------------------------------------------------- shots
const S = [];
const at = i => CUTS[i];            // start time of shot i (0-based)

// 1. HOOK 0.00 — extreme close-up: the finger smacks the glass, the fish flinches (frame 0 is mid-impact)
S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom', shelfX:700, posterX:760, poster2X:1000},
  zoom:[[0, 1.32], [.5, 1.24], [.6, 1.48, 'snap'], [1.4, 1.44]], focus:[540, 860], hits:[[0, 1.45], [.62, 1.3]], hitZoom:.2, hitShake:34, hitSound:'none',
  sfx:[[0, 'knock', 1.2], [0, 'hit', .55], [.62, 'knock', 1.2], [.62, 'hit', .45]], capY:1480,
  under:(c, lt, X) => {
    const taps = [-.03, .62], j = jolt(lt, taps), sn = since(lt, taps);
    sideTank(c, X, (c2, g) => {
      fish(c2, 360 - j*60, 880 + j*8, 1.55, {t:X.t, expr:sn < .3 ? 'flinch' : 'scared', look:[1, 0], swim:1.6, squash:1 - j*.12, tilt:-j*.12, bubbles:sn > .3});
      taps.forEach(t0 => waterRings(c2, lt, t0, 618, 860));
    });
    taps.forEach(t0 => impact(c, lt, t0, 652, 860, 70));
    sideHand(c, 652 + 90*tapOff(lt, taps), 860, 1.45);
  },
  over:(c, lt) => { sfxWord(c, lt, -.03, 'TAP!', 700, 610, {size:105, pre:.1, life:.55}); sfxWord(c, lt, .62, 'TAP!', 690, 590, {size:120, rot:.1, seed:5}); }});

// 2. 1.40 "Tap, tap, tap." — reveal: the boy tapping the tank in his room; a punch on every tap
{ const taps = [1.49, 1.67, 1.85].map(t => t - at(1));
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom', poster2X:1150}, zoom:[[0, 1.12], [1.02, 1.3]], focus:[720, 1050],
    hits:taps.map(t => [t, 1.15]), hitZoom:.16, hitShake:26, hitSound:'none', sfx:taps.flatMap(t => [[t, 'knock', 1.2], [t, 'hit', .35]]), capY:1720,
    under:(c, lt, X) => {
      const j = jolt(lt, taps), sn = since(lt, taps);
      roomTank(c, X, {x:340, y:1250, w:620, h:470, ripples:taps.map(t => [at(1) + t, 640, 1080])}, (c2, g) => {
        fish(c2, 470 - j*70, 1060, .62, {t:X.t, expr:sn < .28 ? 'flinch' : 'scared', look:[1, 0], swim:1.5, squash:1 - j*.14});
      });
    },
    mid:(c, lt, X) => { const off = tapOff(lt, taps); boy(c, 880 + off*26, 1500, 1.2, {flip:true, expr:'mischief', armR:TAPARM, armL:'down', blink:X.blink(lt)}); taps.forEach(t0 => impact(c, lt, t0, 636, 1080, 60)); },
    over:(c, lt) => { sfxWord(c, lt, taps[0], 'TAP!', 330, 640, {size:105}); sfxWord(c, lt, taps[1], 'TAP!', 640, 520, {size:115, rot:.12, seed:6}); sfxWord(c, lt, taps[2], 'TAP!', 920, 660, {size:130, seed:8}); }});
}

// 3. 2.42 "Every single morning." — the calendar tears off day after day, tap after tap
{ const flips = [2.50, 2.83, 3.20, 3.56].map(t => t - at(2));
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom', poster2X:1150}, zoom:[[0, 1.0], [1.5, 1.12]], focus:[560, 900],
    hits:flips.map(t => [t, .7]), hitSound:'none', sfx:flips.flatMap(t => [[t, 'knock', 1], [t + .02, 'whoosh', .35]]), capY:1730,
    under:(c, lt, X) => {
      const j = jolt(lt, flips), sn = since(lt, flips);
      roomTank(c, X, {x:340, y:1250, w:620, h:470, ripples:flips.map(t => [at(2) + t, 640, 1080])}, () => {
        fish(c, 470 - j*70, 1060, .62, {t:X.t, expr:sn < .25 ? 'flinch' : 'tired', look:[1, 0], swim:1.2, squash:1 - j*.12});
      });
    },
    mid:(c, lt, X) => { const off = tapOff(lt, flips); boy(c, 880 + off*26, 1500, 1.2, {flip:true, expr:'mischief', armR:TAPARM, blink:X.blink(lt)}); },
    over:(c, lt) => {
      tearCal(c, lt, 795, 520, 1.6, [['MON', 1], ['TUE', 2], ['WED', 3], ['THU', 4], ['FRI', 5]], flips);
    }});
}

// 4. 3.92 "Relax, it forgets me in three seconds." — the boy says it; a 0:03 stopwatch pops on "three seconds"
{ const tt = 5.48 - at(3);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom', posterX:420, poster2X:820}, zoom:[[0, 1.04], [.95, 1.06], [1.05, 1.17, 'snap'], [2.46, 1.24]], focus:[560, 1000],
    hits:[[.12, .5], [tt, 1.1]], hitSound:'none', sfx:[[tt, 'pop', 1], [tt, 'hit', .5]], capY:1640,
    under:(c, lt, X) => { roomTank(c, X, {x:200, y:1180, w:520, h:400, dh:420}, () => fish(c, 250, 1010, .5, {t:X.t, expr:lt > tt ? 'glare' : 'smug', look:[1, 0], swim:.8})); },
    mid:(c, lt, X) => { boy(c, 620, 2080, 2.15, {expr:lt < tt ? 'mischief' : 'haha', armL:'point', armR:'hips', talk:X.talk(lt), blink:X.blink(lt), tilt:Math.sin(X.t*2.2)*.04}); },
    over:(c, lt, X) => { const k = pop(lt, tt - .05, .22); if (k > 0){ c.save(); c.translate(860, 470); c.rotate(.12 + Math.sin(X.t*9)*.04); c.scale(k*.95, k*.95); FISH.stopwatch(c, 0, 0, 1, '0:03'); c.restore(); } }});
}

// 5. 6.38 "Harmless, right?" — Mauricio in the room, shrugging at the camera
S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.05], [.98, 1.22]], focus:[600, 900], hits:[[.11, .6]], capY:1720,
  under:(c, lt, X) => { roomTank(c, X, {x:260, y:1170, w:500, h:390}, () => fish(c, 300, 1000, .5, {t:X.t, expr:'tired', look:[1, -.2], swim:.6})); },
  mid:(c, lt, X) => { mau(c, 700, 1800, 1.45, {t:X.t, expr:lt < .45 ? 'calm' : 'smug', talk:X.talk(lt), blink:X.blink(lt), armL:'shrug', armR:'shrug'}); }});

// 6. 7.40 "Wrong." — the fish glares straight at us; WRONG! slams down
S.push({tpl:'scene', in:'flash', narrator:false, push:0, bg:{type:'aquarium'}, zoom:[[0, 1.25], [1.08, 1.4]], focus:[540, 980], hits:[[.08, 1.6]], hitZoom:.2, hitShake:36,
  stamp:'WRONG!', stampAt:.06, stampY:500, stampSize:200, capY:1640,
  under:(c, lt, X) => { darken(c, .25); fish(c, 540, 1060, 2.3, {t:X.t, expr:'glare', look:[.15, .1], swim:.6}); },
  over:(c, lt, X) => { menacing(c, X.t, {spots:[[140, 900], [950, 860], [170, 1380], [930, 1360]], size:.9}); }});

// 7. 8.48 "One day, I came over for breakfast." — Mauricio walks into the kitchen
{ const brk = 9.92 - at(6);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kitchen'}, zoom:[[0, 1.0], [2.0, 1.12]], focus:[420, 1200], hits:[[brk, .7]], hitSound:'pop', capY:620,
    cast:[{who:'boy', x:800, y:1720, s:1.05, expr:'happy', armL:'down', armR:'wave', flip:true, beats:[[0, 'happy', 'down', 'down'], [1.0, 'happy', 'down', 'wave']]},
          {who:'mauricio', x:-220, y:1760, s:1.3, to:[330, 1760], moveAt:0, moveDur:1.05, flip:false, talk:true, beats:[[0, 'happy', 'relax', 'wave'], [1.1, 'talk', 'relax', 'point']]}],
    over:(c, lt, X) => { const k = pop(lt, brk - .05, .2); if (k > 0){ sparkles(c, X.t, [[560, 1300], [680, 1260], [610, 1380]], {size:24*k}); } }});
}

// 8. 10.48 "He walked up to the tank," — the boy walks up; the fish sees him coming
{ const tk = 11.63 - at(7);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom', poster2X:1150}, zoom:[[0, 1.0], [1.67, 1.14]], focus:[[0, 760, 1100], [1.67, 560, 1080]], hits:[[tk, .7]], capY:1730,
    under:(c, lt, X) => { roomTank(c, X, {x:340, y:1250, w:620, h:470}, () => fish(c, 520, 1050, .62, {t:X.t, expr:lt > tk ? 'wow' : 'normal', look:[1, 0], swim:1})); },
    cast:[{who:'boy', x:1250, y:1500, s:1.2, to:[880, 1500], moveAt:0, moveDur:1.15, ease:'linear', flip:true, expr:'mischief', armL:'down', armR:'down', beats:[[0, 'mischief', 'down', 'down'], [1.2, 'mischief', 'down', [2.0, -.5]]]}]});
}

// 9. 12.15 "and the fish shot behind its little castle." — ZIP! it darts behind the castle
{ const z = 12.46 - at(8);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.0], [z, 1.02], [z + .08, 1.16, 'snap'], [1.55, 1.24]], focus:[470, 1150], hits:[[z, 1.2], [13.33 - at(8), .5]], hitSound:'none',
    sfx:[[z - .02, 'zip', 1.2], [z + .15, 'bubble', .8], [13.33 - at(8), 'pop', .6]], capY:560,
    under:(c, lt, X) => {
      FISH.tank(c, 540, 1760, 1020, 1300, {t:X.t, castle:{x:.3, s:.95}, castleFront:true, bubblerX:.8, seed:9}, (c2, g) => {
        const m = easeIn(prog(lt, z, z + .16)), x = lerp(780, 360, m), y = lerp(1040, 1280, m);
        if (lt > z && lt < z + .3){ c2.save(); c2.globalAlpha = 1 - (lt - z)/.3; streaks(c2, X.t, 980, 1330, -1, .9); c2.restore(); }
        fish(c2, x, y, .8, {t:X.t, expr:lt < z ? 'normal' : 'scared', look:[1, 0], flip:lt > z, swim:lt < z ? 1 : 2, squash:lt > z && lt < z + .16 ? .82 : 1});
      });
    }});
}

// 10. 13.70 "Hiding." — only a trembling eye peeks out from behind the castle
S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.6], [.8, 1.78]], focus:[560, 1240], hits:[[.1, .8]], hitSound:'pop', capY:560,
  under:(c, lt, X) => {
    FISH.tank(c, 540, 1760, 1020, 1300, {t:X.t, castle:{x:.3, s:.95}, castleFront:true, bubblerX:.8, seed:9}, (c2) => {
      const peek = easeOut(prog(lt, .05, .3)); fish(c2, 520 + peek*70, 1290, .8, {t:X.t, expr:'scared', look:[1, 0], swim:.4});
    });
  }});

// 11. 14.50 "From him." — the boy, all innocent, right at the glass
S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom', poster2X:1150}, zoom:[[0, 1.18], [1.02, 1.3]], focus:[760, 1000], hits:[[.1, .8]], hitSound:'none', sfx:[[.1, 'hit', .5]], capY:1720,
  under:(c, lt, X) => { roomTank(c, X, {x:340, y:1250, w:620, h:470, castleFront:true}, () => fish(c, 250, 1130, .5, {t:X.t, expr:'scared', look:[1, 0], swim:.4})); },
  mid:(c, lt, X) => { boy(c, 860, 1500, 1.2, {flip:true, expr:'huh', armR:'wave', armL:'down', blink:X.blink(lt)}); },
  over:(c, lt) => { arrow(c, [[300, 470], [520, 560], [700, 700]], easeOut(prog(lt, .12, .4)), {color:'#FFE14D'}); }});

// 12. 15.52 "But there is a problem." — PROBLEM: Mauricio, uh-oh
{ const pb = 16.38 - at(11);
  S.push({tpl:'scene', in:'flash', narrator:false, push:0, bg:{type:'alarm'}, zoom:[[0, 1.06], [pb, 1.1], [pb + .08, 1.24, 'snap'], [1.7, 1.3]], focus:[540, 1000], hits:[[.15, .5], [pb, 1.5]], hitZoom:.18, hitShake:32,
    stamp:'PROBLEM', stampAt:pb, stampY:430, stampSize:190, capY:1720, sfx:[[pb, 'boom', .7]],
    mid:(c, lt, X) => { mau(c, 540, 1800, 1.6, {t:X.t, expr:lt < pb ? 'nervous' : 'shock', talk:X.talk(lt), blink:X.blink(lt), armL:lt < pb ? 'chin' : 'up', armR:lt < pb ? 'relax' : 'up', hop:false}); }});
}

// 13. 17.22 "Goldfish don't forget in three seconds." — the 0:03 myth gets crossed out
{ const sw = 18.12 - at(12), x = 18.9 - at(12);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'aquarium'}, zoom:[[0, 1.02], [x, 1.08], [x + .08, 1.2, 'snap'], [2.08, 1.26]], focus:[540, 900], hits:[[.11, .5], [x, 1.3]], hitSound:'none',
    sfx:[[sw, 'pop', 1], [x, 'stamp', 1], [x, 'hit', .5]], capY:1650,
    under:(c, lt, X) => { fish(c, 540, 1160, 1.9, {t:X.t, expr:lt < x ? 'normal' : 'smug', look:[lt < x ? .3 : 0, -.6], swim:1, tilt:lt > x ? Math.sin(X.t*12)*.06*clamp(1 - (lt - x)*2) : 0}); },
    over:(c, lt, X) => {
      const k = pop(lt, sw, .22); if (k > 0){ c.save(); c.translate(540, 520); c.rotate(-.06); c.scale(k*.9, k*.9); FISH.stopwatch(c, 0, 0, 1, '0:03'); c.restore(); }
      const kx = prog(lt, x, x + .18); if (kx > 0){ c.save(); c.lineCap = 'round'; for (const [col, lw] of [[OL, 64], ['#E03131', 44]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(330, 330); c.lineTo(330 + 420*Math.min(1, kx*2), 330 + 400*Math.min(1, kx*2)); if (kx > .5){ c.moveTo(750, 330); c.lineTo(750 - 420*(kx - .5)*2, 330 + 400*(kx - .5)*2); } c.stroke(); } c.restore(); }
    }});
}

// 14. 19.30 "They remember for months." — the fish remembers HIS face; months fly by
{ const mo = 20.21 - at(13), fl = [19.42, 19.67, 19.98, 20.21].map(t => t - at(13));
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'aquarium'}, zoom:[[0, 1.05], [1.5, 1.18]], focus:[540, 900], hits:[[mo, 1.1]], hitSound:'none',
    sfx:[...fl.map(t => [t, 'whoosh', .35]), [.15, 'pop', .8], [mo, 'hit', .6]], capY:1700,
    under:(c, lt, X) => { fish(c, 470, 1280, 1.6, {t:X.t, expr:'determined', look:[.7, -.7], swim:.8}); },
    over:(c, lt, X) => {
      tearCal(c, lt, 270, 560, 1.15, [['JAN', 1], ['FEB', 1], ['MAR', 1], ['APR', 1], ['MAY', 1]], fl);
      for (let i = 0; i < 3; i++){ c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 8; const k = pop(lt, .08 + i*.05, .15); c.beginPath(); c.arc(620 + i*45, 1080 - i*70, (16 + i*8)*k, 0, TAU); c.fill(); c.stroke(); }
      cloud(c, 760, 640, 230, pop(lt, .15, .25), (c2) => boy(c2, 0, 470, 1.05, {expr:'mischief', armR:TAPARM, noShadow:true}));
      bigWord(c, 'MONTHS!', 540, 1000, pop(lt, mo, .2), {t:X.t, color:'#FFE14D', size:150, rot:-.05});
    }});
}

// 15. 20.80 "Scientists taught them to push a tiny lever for food," — lab tank, lever, pellets
{ const pu = 21.93 - at(14), fd = 22.95 - at(14);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'lab'}, zoom:[[0, 1.0], [pu - .1, 1.04], [pu, 1.32, 'snap'], [2.56, 1.42]], focus:[640, 700], hits:[[pu, 1.0], [fd, .8]], hitSound:'none',
    sfx:[[.1, 'whoosh', .4], [pu, 'tick', 1], [pu, 'hit', .4], [fd, 'pop', 1], [fd + .1, 'bubble', .6]], capY:1320,
    under:(c, lt, X) => {
      FISH.tank(c, 520, 886, 640, 470, {t:X.t, castle:false, lid:false, bubblerX:.15, seed:12}, (c2, g) => {
        FISH.lever(c2, g.R - 70, 690, .9, easeOut(prog(lt, pu - .05, pu + .05))*(1 - prog(lt, pu + .35, pu + .6)));
        const m = ease(prog(lt, .2, pu)), fx = lerp(300, 640, m) - jolt(lt, [pu], .3)*-20, ate = lt > fd + .15;
        fish(c2, ate ? lerp(640, 470, ease(prog(lt, fd, fd + .3))) : fx, 700, .55, {t:X.t, expr:lt > fd ? 'happy' : 'determined', flip:ate, swim:1.2, squash:1 - jolt(lt, [pu], .25)*.15});
        if (lt > fd - .02) FISH.flakes(c2, X.t, 440, g.wy - 30, at(14) + fd, {n:9, fall:260, spread:90, seed:3});
      });
      // pellet dispenser on top
      c.save(); c.fillStyle = '#ADB5BD'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(380, 330); c.lineTo(500, 330); c.lineTo(470, 420); c.lineTo(410, 420); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#C2884A'; for (let i = 0; i < 6; i++){ c.beginPath(); c.arc(405 + (i % 3)*30, 360 + Math.floor(i/3)*22, 9, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); } c.restore();
    }});
}

// 16. 23.36 "only at the hour it worked." — DING: 8 o'clock, push, food
{ const hr = 24.27 - at(15);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'lab'}, zoom:[[0, 1.12], [hr, 1.2], [hr + .08, 1.34, 'snap'], [1.44, 1.38]], focus:[540, 760], hits:[[hr, 1.2]], hitSound:'none',
    sfx:[[hr, 'ding', 1], [hr + .05, 'hit', .4], [hr + .25, 'pop', .8]], capY:1790,
    under:(c, lt, X) => {
      darken(c, .15);
      const h = lerp(7.6, 8.0, ease(prog(lt, 0, hr)));
      if (lt > hr) glow(c, 540, 560, 330, 'rgba(255,230,120,.8)', clamp(1 - (lt - hr)*1.5));
      FISH.clock(c, 540, 560, 250, h, {rim:'#E03131'});
      FISH.tank(c, 540, 1420, 700, 420, {t:X.t, castle:false, lid:false, bubblerX:.12, seed:12}, (c2, g) => {
        FISH.lever(c2, g.R - 80, 1230, .9, easeOut(prog(lt, hr + .05, hr + .15))*(1 - prog(lt, hr + .5, hr + .7)));
        fish(c2, 640, 1240, .55, {t:X.t, expr:lt > hr + .25 ? 'happy' : 'determined', look:[0, -1], swim:1});
        if (lt > hr + .2) FISH.flakes(c2, X.t, 560, g.wy - 20, at(15) + hr + .2, {n:8, fall:200, spread:80, seed:5});
      });
    }});
}

// 17. 24.80 "In Israel, they even taught goldfish to drive." — the fish-operated car drives to the target
{ const dr = 26.89 - at(16), is = 25.30 - at(16);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'lab', target:[820, 1640]}, zoom:[[0, 1.0], [1.6, 1.04], [dr, 1.1], [dr + .08, 1.26, 'snap'], [2.6, 1.3]],
    focus:[[0, 420, 1350], [dr, 700, 1350]], hits:[[is, .6], [dr, 1.4]], hitZoom:.16, hitShake:30, hitSound:'none',
    name:'ISRAEL', nameAt:is - .15, nameY:330, nameEdge:'#1F4FBF',
    sfx:[[1.0, 'whoosh', .5], [dr, 'hit', .9], [dr, 'boom', .4]], capY:1000,
    under:(c, lt, X) => {
      const m = ease(prog(lt, .6, dr)), x = lerp(-120, 760, m), spin = m*16;
      if (lt > .7 && lt < dr) { c.save(); c.globalAlpha = .7; streaks(c, X.t, 1250, 1700, -1, .7); c.restore(); }
      FISH.fishCar(c, x, 1720, .95, {t:X.t, spin}, (c2, g) => fish(c2, -20, -300, .5, {t:X.t, expr:lt > dr ? 'happy' : 'determined', look:[1, 0], swim:1.6}));
      if (lt > dr) sparkles(c, X.t, [[620, 1150], [980, 1200], [860, 1080]], {size:28});
    }});
}

// 18. 27.40 "A fish tank on wheels!" — close-up of the car racing past, Mauricio amazed
{ const wh = 28.26 - at(17);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'lab'}, zoom:[[0, 1.12], [1.6, 1.24]], focus:[560, 1350], hits:[[.13, .6], [wh, 1.1]], hitSound:'none',
    sfx:[[0, 'whoosh', .7], [wh, 'pop', 1], [wh, 'hit', .5]], capY:470,
    under:(c, lt, X) => {
      streaks(c, X.t, 1050, 1750, -1, .75);
      const bob = Math.abs(Math.sin(X.t*14))*8;
      FISH.fishCar(c, 560, 1700 - bob, 1.3, {t:X.t, spin:X.t*14}, (c2) => fish(c2, -20, -300, .5, {t:X.t, expr:lt > wh ? 'happy' : 'determined', look:[1, 0], swim:2}));
      if (lt > wh){ const k = pop(lt, wh, .2); for (const wx of [-200, 200]){ c.save(); c.translate(560 + wx*1.3, 1700 - 34*1.3); c.strokeStyle = '#FFE14D'; c.lineWidth = 10; c.globalAlpha = clamp(1 - (lt - wh)*1.5); c.beginPath(); c.arc(0, 0, 90*k, 0, TAU); c.stroke(); c.restore(); } }
    }});
}

// 19. 29.00 "But there is another problem." — ANOTHER PROBLEM: Mauricio, oh no
{ const pb = 30.02 - at(18);
  S.push({tpl:'scene', in:'flash', narrator:false, push:0, bg:{type:'alarm'}, zoom:[[0, 1.1], [pb, 1.14], [pb + .08, 1.28, 'snap'], [1.72, 1.32]], focus:[540, 1000], hits:[[.13, .5], [pb, 1.5]], hitZoom:.18, hitShake:32,
    stamp:'ANOTHER PROBLEM', stampAt:pb, stampY:430, stampSize:120, capY:1720, sfx:[[pb, 'boom', .7]],
    mid:(c, lt, X) => { mau(c, 540, 1800, 1.6, {t:X.t, expr:lt < pb ? 'oops' : 'scream', talk:X.talk(lt), blink:X.blink(lt), armL:'up', armR:'up'}); }});
}

// 20. 30.72 "Water carries sound better than air." — the same tap: weak rings in air, huge rings in water
{ const tp = [.1, .9].map(t => t);
  S.push({tpl:'scene', narrator:false, push:0, bg:(c, lt, X) => {
      // top: air (the boy's room), bottom: water (the tank)
      c.save(); c.beginPath(); c.rect(0, 0, W, 950); c.clip(); c.save(); c.translate(0, -320); bg(c, X.t, {type:'kidroom', poster2X:1250}); c.restore(); c.restore();
      c.save(); c.beginPath(); c.rect(0, 970, W, 950); c.clip(); c.save(); c.translate(0, 620); bg(c, X.t, {type:'aquarium'}); c.restore(); c.restore();
    }, zoom:[[0, 1.0], [2.0, 1.08]], focus:[540, 960], hits:[[.1, .6], [.9, .9]], hitSound:'none',
    sfx:[[.1, 'knock', .9], [.9, 'knock', 1], [.9, 'hit', .4]], capY:960,
    under:(c, lt, X) => {
      const off = tapOff(lt, tp);
      // AIR: the finger taps a door; thin rings fade out before they reach the boy, who doesn't even notice
      c.save(); c.beginPath(); c.rect(-200, -200, W + 400, 1150); c.clip();
      boy(c, 820, 1010, .85, {expr:'calm', armL:'down', armR:'down', blink:X.blink(lt)});
      c.fillStyle = '#B7773F'; c.strokeStyle = OL; c.lineWidth = 8; c.fillRect(262, 60, 70, 900); c.strokeRect(262, 60, 70, 900); c.strokeStyle = 'rgba(90,50,20,.45)'; c.lineWidth = 4; for (const gx of [280, 300, 316]){ c.beginPath(); c.moveTo(gx, 80); c.lineTo(gx, 940); c.stroke(); }
      FISH.hand(c, 258 - 290*1.1 - 70*off, 560 + 25*1.1, 1.1, 0);
      tp.forEach(t0 => waterRings(c, lt, t0, 336, 560, {a0:-Math.PI*.42, a1:Math.PI*.42, speed:300, dur:.6, alpha:.5, w:7}));
      c.restore();
      // WATER: the same tap on the glass; big rings rush through and hit the fish
      c.save(); c.beginPath(); c.rect(-200, 960, W + 400, 1200); c.clip();
      c.fillStyle = '#BFE3F7'; c.fillRect(-200, 960, 462, 1200);
      tp.forEach(t0 => waterRings(c, lt, t0, 304, 1450, {a0:-Math.PI*.45, a1:Math.PI*.45, speed:1150, dur:1.0, w:16}));
      const hitT = tp.map(t => t + .42), j = jolt(lt, hitT), sn = since(lt, hitT);
      fish(c, 800 + j*50, 1450, 1.1, {t:X.t, expr:sn < .35 ? 'flinch' : 'scared', flip:true, look:[1, 0], swim:1.4, squash:1 - j*.15});
      glassPane(c, 262, 960, 1960);
      FISH.hand(c, 258 - 290*1.1 - 70*off, 1450 + 25*1.1, 1.1, 0);
      tp.forEach(t0 => impact(c, lt, t0, 262, 1450, 60));
      c.restore();
      c.save(); c.fillStyle = OL; c.fillRect(-200, 946, W + 400, 28); c.restore();
      text(c, 'AIR', 620, 210, 92, {font:FT, weight:400, color:'#FFFFFF', stroke:OL, strokeW:16});
      text(c, 'WATER', 620, 1740, 92, {font:FT, weight:400, color:'#FFFFFF', stroke:OL, strokeW:16});
    }});
}

// 21. 32.72 "So to a fish, every tap" — the finger winds up... TAP
{ const tp = 33.48 - at(20);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom', shelfX:700, posterX:760, poster2X:1000}, zoom:[[0, 1.2], [tp - .05, 1.32], [tp + .04, 1.6, 'snap'], [1.04, 1.64]], focus:[560, 880],
    hits:[[tp, 1.4]], hitZoom:.2, hitShake:34, hitSound:'none', sfx:[[tp, 'knock', 1.3], [tp, 'hit', .6]], capY:1480,
    under:(c, lt, X) => {
      const j = jolt(lt, [tp]), sn = since(lt, [tp]);
      sideTank(c, X, (c2) => { fish(c2, 300 - j*60, 880, 1.55, {t:X.t, expr:sn < .35 ? 'flinch' : 'scared', look:[1, 0], swim:1, squash:1 - j*.12}); waterRings(c2, lt, tp, 618, 860, {n:4, dur:1.0}); });
      const wind = lt < tp ? lerp(260, 0, easeIn(prog(lt, 0, tp))) : 90*tapOff(lt, [tp]);
      sideHand(c, 652 + wind, 860);
      impact(c, lt, tp, 652, 860, 100);
    },
    over:(c, lt) => sfxWord(c, lt, tp, 'TAP!', 820, 620, {size:150})});
}

// 22. 33.76 "is like someone banging on your bedroom wall." — the fish in bed; BANG BANG BANG
{ const bangs = [34.59, 35.15, 35.85];
  const bl = bangs.map(t => t - at(21));
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'bedroom', bangs}, zoom:[[0, 1.0], [2.8, 1.18]], focus:[540, 1150], hits:bl.map(t => [t, 1.3]), hitZoom:.16, hitShake:36, hitSound:'bang', capY:1800,
    under:(c, lt, X) => {
      const j = jolt(lt, bl, .4), sn = since(lt, bl);
      FISH.bedBack(c, 520, 1560, 1.25);
      fish(c, 470, 1350 - j*70, .85, {t:X.t, expr:sn < .35 ? 'wow' : 'scared', look:[.6, -.6], swim:.4, tilt:-.5 - j*.2});
      FISH.bedFront(c, 520, 1560, 1.25, X.t);
    },
    over:(c, lt) => { bl.forEach((t0, i) => sfxWord(c, lt, t0, 'BANG!', [260, 820, 520][i], [520, 470, 330][i], {size:130 + i*15, rot:[-.15, .12, -.05][i], seed:i + 4, color:'#FFFFFF', burst:'#E03131', life:.5})); }});
}

// 23. 36.56 "Every single morning." — no sleep: bags under the eyes, days tearing off, more bangs
{ const bl = [36.66, 36.87, 37.23].map(t => t - at(22));
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'bedroom', bangs:[36.66, 36.87, 37.23]}, zoom:[[0, 1.35], [1.64, 1.5]], focus:[500, 1300], hits:bl.map(t => [t, .8]), hitSound:'none',
    sfx:bl.map(t => [t, 'bang', .7]), capY:1780,
    under:(c, lt, X) => {
      const j = jolt(lt, bl, .3);
      FISH.bedBack(c, 520, 1560, 1.25);
      fish(c, 470, 1350 - j*30, .85, {t:X.t, expr:'tired', look:[.3, -.4], swim:.2, tilt:-.5});
      FISH.bedFront(c, 520, 1560, 1.25, X.t);
    },
    over:(c, lt) => { tearCal(c, lt, 700, 900, .9, [['MON', 8], ['TUE', 9], ['WED', 10], ['THU', 11]], bl); }});
}

// 24. 38.20 "And it remembered who did it." — the glare; WANTED: THE TAPPER
{ const rm = 38.82 - at(23);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'aquarium'}, zoom:[[0, 1.05], [rm, 1.1], [rm + .08, 1.24, 'snap'], [1.68, 1.3]], focus:[540, 1000], hits:[[.12, .5], [rm, 1.5]], hitZoom:.18, hitShake:30, hitSound:'none',
    sfx:[[0, 'rumble', .8], [rm, 'stamp', 1], [rm, 'boom', .6]], capY:1760,
    under:(c, lt, X) => { darken(c, .45); fish(c, 540, 1330, 2.0, {t:X.t, expr:'glare', look:[0, -.5], swim:.5}); },
    over:(c, lt, X) => {
      menacing(c, X.t, {spots:[[130, 1000], [950, 960], [150, 1560], [940, 1520]], size:.85});
      const k = pop(lt, rm - .04, .22);
      FISH.poster(c, 540, 560, 1.25, k, (c2) => boy(c2, 0, 470, 1.15, {expr:'mischief', noShadow:true}));
    }});
}

// 25. 39.88 "So I told him:" — Mauricio talks to the boy
S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.05], [.82, 1.14]], focus:[440, 1050], hits:[[.09, .5]], capY:560,
  under:(c, lt, X) => { roomTank(c, X, {x:540, y:1180, w:460, h:370, dh:300}, () => fish(c, 600, 1000, .45, {t:X.t, expr:'glare', look:[1, 0], swim:.6})); },
  cast:[{who:'mauricio', x:300, y:1820, s:1.4, talk:true, expr:'determined', armL:'relax', armR:'point'},
        {who:'boy', x:860, y:1800, s:1.2, flip:true, expr:'guilty', armL:'down', armR:'down'}]});

// 26. 40.70 "stop tapping." — STOP!
{ const st = 40.80 - at(25);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.1], [st, 1.12], [st + .06, 1.3, 'snap'], [1.12, 1.34]], focus:[560, 1000], hits:[[st, 1.4]], hitZoom:.18, hitShake:30, hitSound:'none',
    sfx:[[st, 'stamp', 1], [st, 'hit', .5]], capY:1760,
    cast:[{who:'mauricio', x:330, y:1900, s:1.6, talk:true, expr:'angry', armL:'relax', armR:'fwd', beats:[[0, 'determined', 'relax', 'point'], [st, 'angry', 'relax', 'fwd']]},
          {who:'boy', x:880, y:1820, s:1.2, flip:true, expr:'ohno', armL:'down', armR:TAPARM, beats:[[0, 'mischief', 'down', TAPARM], [st + .05, 'ohno', 'down', 'down']], shake:0}],
    over:(c, lt, X) => { const k = pop(lt, st - .03, .2); if (k > 0){ c.save(); c.translate(560, 520); c.scale(k, k); FX.burst(c, 0, 0, 260, {color:'#E03131', spikes:12, seed:9}); text(c, 'STOP!', 0, 10, 170, {font:FT, weight:400, color:'#FFFFFF', stroke:OL, strokeW:26, rot:-.06}); c.restore(); } }});
}

// 27. 41.82 "Feed it instead." — flakes sprinkle in, the fish rushes up happy
{ const fd = 41.95 - at(26);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.12], [1.08, 1.26]], focus:[560, 900], hits:[[.08, .6]], hitSound:'none', sfx:[[.08, 'pop', .8], [.35, 'bubble', .9]], capY:1560,
    under:(c, lt, X) => {
      FISH.tank(c, 540, 1820, 1000, 1150, {t:X.t, castle:{x:.25, s:.9}, bubblerX:.8, seed:6, lid:false}, (c2, g) => {
        const m = easeOut(prog(lt, .15, .75));
        fish(c2, lerp(330, 560, m), lerp(1250, 940, m), .95, {t:X.t, expr:lt > .5 ? 'happy' : 'wow', look:[.6, -.8], swim:1.6, tilt:-.35*(1 - m) - .1, mouth:lt > .75 ? 'o' : undefined, bubbles:true});
      });
      const sh = Math.sin(X.t*30)*.08, ca = -2.25 + sh;
      // the boy's arm comes in from the top right and holds the can
      c.save(); c.lineCap = 'round'; for (const [col, lw] of [[OL, 104], ['#5C9CE6', 88]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(1260, 120); c.lineTo(880, 400); c.stroke(); } c.restore();
      FISH.foodCan(c, 760, 470, 1.25, ca);
      c.save(); c.translate(830, 420); c.rotate(-.6); c.fillStyle = '#F6C9A4'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 62, 50, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 5; for (const fy of [-18, 4, 26]){ c.beginPath(); c.moveTo(-40, fy); c.quadraticCurveTo(-10, fy + 6, 20, fy); c.stroke(); } c.restore();
      FISH.flakes(c, X.t, 650, 560, at(26) + fd, {n:18, fall:520, spread:120, seed:7});
    }});
}

// 28. 42.90 "Same time, every morning." — DING at 8:00, a tick on every day
{ const dg = 42.97 - at(27), em = 43.80 - at(27), checks = [43.28, 43.80, 44.10].map(t => t - at(27));
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.04], [1.72, 1.14]], focus:[540, 900], hits:[[dg, .9], [em, .9]], hitSound:'none',
    sfx:[[dg, 'ding', 1], ...checks.map(t => [t, 'pop', .9])], capY:880,
    under:(c, lt, X) => {
      roomTank(c, X, {x:540, y:1600, w:720, h:420, dh:300}, (c2, g) => { FISH.flakes(c2, X.t, 540, g.wy - 6, at(27) + .1, {n:10, fall:240, spread:150, seed:2}); fish(c2, 540, 1330, .62, {t:X.t, expr:'happy', look:[0, -1], swim:1.2, mouth:'o'}); });
    },
    over:(c, lt, X) => {
      if (lt > dg) glow(c, 540, 470, 300, 'rgba(255,230,120,.85)', clamp(1 - (lt - dg)*1.3));
      FISH.clock(c, 540, 470, 200, 8, {rim:'#2F9E44'});
      ['MON', 'TUE', 'WED'].forEach((d, i) => { const x = 230 + i*310, k = pop(lt, checks[i], .2);
        c.save(); c.translate(x, 1090); c.scale(.62, .62); icon(c, 'calendar', 0, 0, 1, 0, {month:d, day:i + 1}); c.restore();
        if (k > 0){ c.save(); c.translate(x + 62, 1140); c.scale(k*.42, k*.42); icon(c, 'check', 0, 0, 1, X.t); c.restore(); } });
    }});
}

// 29. 44.62 "Two weeks later, he walked in," — 2 WEEKS LATER; the boy walks in with the food
S.push({tpl:'scene', in:'slide', narrator:false, push:0, bg:{type:'kidroom', poster2X:1150}, zoom:[[0, 1.0], [1.68, 1.12]], focus:[[0, 760, 1150], [1.68, 600, 1100]], hits:[[.12, .7]], hitSound:'none',
  name:'2 WEEKS LATER', nameAt:.06, nameY:330, nameSize:112, capY:1730,
  under:(c, lt, X) => { roomTank(c, X, {x:340, y:1250, w:620, h:470}, () => fish(c, 330, 1020, .6, {t:X.t, expr:lt > 1.1 ? 'wow' : 'normal', look:[1, 0], swim:1})); },
  cast:[{who:'boy', x:1260, y:1500, s:1.2, to:[880, 1500], moveAt:.15, moveDur:1.2, ease:'linear', flip:true, expr:'calm', armL:'down', armR:'down',
         holdR:(c, x, y, a) => FISH.foodCan(c, x, y - 20, .38, 0)}]});

// 30. 46.30 "and the fish swam straight to the glass." — it rushes to the front glass
{ const ar = 47.25 - at(29);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.0], [1.66, 1.16]], focus:[540, 1050], hits:[[ar, 1.0]], hitSound:'none',
    sfx:[[.1, 'whoosh', .8], [ar, 'pop', 1], [ar + .05, 'bubble', .7]], capY:1660,
    under:(c, lt, X) => {
      FISH.tank(c, 540, 1800, 1040, 1260, {t:X.t, castle:{x:.2, s:.8}, bubblerX:.85, seed:8, lid:false}, (c2, g) => {
        const m = easeIn(prog(lt, .1, ar)), s = lerp(.45, 1.7, m), sq = lt > ar ? 1 - .14*jolt(lt, [ar], .3) : 1;
        if (lt > .3 && lt < ar){ c2.save(); c2.globalAlpha = .6; speedLines(c2, X.t, 540, 1050, {n:30, inner:320}); c2.restore(); }
        fish(c2, lerp(260, 520, m), lerp(1200, 1050, m), s, {t:X.t, expr:lt > ar ? 'happy' : 'determined', look:[1, 0], swim:2, squash:sq});
      });
      if (lt > ar){ c.save(); c.globalAlpha = .5*clamp(1 - (lt - ar)*2); c.strokeStyle = '#FFFFFF'; c.lineWidth = 14; c.beginPath(); c.arc(820, 1040, 90 + (lt - ar)*400, 0, TAU); c.stroke(); c.restore(); }
    }});
}

// 31. 47.96 "Not hiding." — the castle is empty; the fish is out, by the glass
S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.45], [.88, 1.3]], focus:[[0, 330, 1300], [.6, 600, 1200]], hits:[[.09, .8]], hitSound:'pop', capY:620,
  under:(c, lt, X) => {
    FISH.tank(c, 540, 1800, 1040, 1260, {t:X.t, castle:{x:.2, s:.8}, castleFront:true, bubblerX:.85, seed:8, lid:false}, (c2) => fish(c2, 780, 1100, 1.0, {t:X.t, expr:'happy', look:[1, 0], swim:1.4}));
  },
  over:(c, lt, X) => { const k = pop(lt, .1, .2); if (k > 0){ c.save(); c.translate(330, 1000); c.scale(k*.5, k*.5); icon(c, 'cross', 0, 0, 1, X.t); c.restore(); } if (lt > .45) sparkles(c, X.t, [[700, 950], [930, 1000], [880, 1220]], {size:26}); }});

// 32. 48.84 "Waiting for him." — face to face through the glass: hearts
{ const wt = 48.93 - at(31);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom', shelfX:700, posterX:760, poster2X:1000}, zoom:[[0, 1.15], [1.1, 1.3]], focus:[600, 900], hits:[[wt, 1.0]], hitSound:'none',
    sfx:[[wt, 'pop', 1], [wt + .15, 'ding', .5]], capY:1520,
    under:(c, lt, X) => { sideTank(c, X, (c2) => fish(c2, 380, 900, 1.45, {t:X.t, expr:lt > wt ? 'love' : 'happy', look:[1, 0], swim:1.5})); },
    mid:(c, lt, X) => { boy(c, 920, 1900, 2.1, {flip:true, expr:'happy', look:[1, -.2], armL:'down', armR:'down', blink:X.blink(lt)}); },
    over:(c, lt, X) => hearts(c, X.t, 640, 780, at(31) + wt, 6)});
}

// 33. 49.94 "What does your fish remember about you?" — Mauricio asks you
{ const rq = 50.99 - at(32);
  S.push({tpl:'scene', narrator:false, push:0, bg:{type:'kidroom'}, zoom:[[0, 1.0], [rq, 1.08], [rq + .08, 1.18, 'snap'], [1.83, 1.22]], focus:[620, 1000], hits:[[.09, .6], [rq, 1.0]], hitSound:'none',
    sfx:[[rq, 'pop', 1]], capY:560,
    under:(c, lt, X) => { roomTank(c, X, {x:260, y:1250, w:480, h:380, dh:330}, () => fish(c, 330, 1090, .5, {t:X.t, expr:'happy', look:[1, 0], swim:1.2})); },
    cast:[{who:'mauricio', x:720, y:1880, s:1.6, talk:true, beats:[[0, 'talk', 'relax', 'point'], [rq, 'smug', 'hips', 'point']]}],
    over:(c, lt, X) => { const k = pop(lt, rq - .03, .22); if (k > 0){ c.save(); c.translate(950, 820); c.rotate(.1 + Math.sin(X.t*3)*.05); c.scale(k*.7, k*.7); icon(c, 'question', 0, 0, 1, X.t); c.restore(); } }});
}

S.forEach((s, i) => { s.dur = +(CUTS[i + 1] - CUTS[i]).toFixed(3); });

VIDEO({
  title: 'Why Can Goldfish REMEMBER You for Months?',
  voice: 'voice.mp3', env: 'voice_env.js',
  total: 51.77,
  fadeIn: false, fadeOut: false,
  captions: [
    [0.03, 1.10, 'He *tapped* on the glass.'],
    [1.47, 2.07, '*Tap, tap, tap.*'],
    [2.47, 3.63, 'Every *single* morning.'],
    [4.03, 4.98, 'Relax, it forgets me'],
    [4.98, 6.22, 'in *three seconds.*'],
    [6.49, 7.13, 'Harmless, *right?*'],
    [7.47, 8.07, '*Wrong.*'],
    [8.57, 9.30, 'One day,'],
    [9.30, 10.30, 'I came over for *breakfast.*'],
    [10.57, 11.85, 'He walked up to the *tank,*'],
    [11.85, 12.85, 'and the fish *shot*'],
    [12.85, 13.47, 'behind its little *castle.*'],
    [13.80, 14.20, '*Hiding.*'],
    [14.60, 15.20, 'From *him.*'],
    [15.63, 16.93, 'But there is a *problem.*'],
    [17.33, 18.45, "Goldfish *don't* forget"],
    [18.45, 19.13, 'in *three seconds.*'],
    [19.40, 20.63, 'They remember for *months.*'],
    [20.90, 21.78, 'Scientists taught them'],
    [21.78, 22.75, 'to push a tiny *lever*'],
    [22.75, 23.25, 'for *food,*'],
    [23.42, 24.63, 'only at the *hour* it worked.'],
    [24.90, 25.95, 'In *Israel,* they even'],
    [25.95, 27.24, 'taught goldfish to *drive.*'],
    [27.50, 28.80, 'A fish tank on *wheels!*'],
    [29.10, 30.57, 'But there is *another problem.*'],
    [30.83, 31.75, 'Water carries *sound*'],
    [31.75, 32.59, 'better than *air.*'],
    [32.82, 33.66, 'So to a fish, every *tap*'],
    [33.83, 35.10, 'is like someone *banging*'],
    [35.10, 36.37, 'on your *bedroom wall.*'],
    [36.67, 37.97, 'Every *single* morning.'],
    [38.30, 39.63, 'And it *remembered* who did it.'],
    [39.97, 40.52, 'So I told him:'],
    [40.79, 41.63, '*Stop tapping.*'],
    [41.90, 42.63, '*Feed it* instead.'],
    [43.00, 43.57, '*Same time,*'],
    [43.80, 44.37, 'every *morning.*'],
    [44.73, 45.55, '*Two weeks* later,'],
    [45.55, 46.25, 'he walked in,'],
    [46.36, 47.05, 'and the fish swam'],
    [47.05, 47.81, '*straight* to the glass.'],
    [48.05, 48.63, '*Not hiding.*'],
    [48.93, 49.63, '*Waiting* for him.'],
    [50.03, 50.90, 'What does your fish'],
    [50.90, 51.77, '*remember* about you?'],
  ],
  shots: S,
});
})();
