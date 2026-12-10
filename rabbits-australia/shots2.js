'use strict';
// =====================================================================
//  RABBITS — shot templates, part 2 ("Grass. Crops." -> "Would you have opened that box?").
//  The last shot ends on the first frame of the hook, so the reel loops.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM;
const R = RB, paper = (c, t, bg, ray) => SET.paper(c, t, {x:0, y:0, z:1, r:0}, {bg, ray});

// ================================================================= 21 — "Grass. Crops." (the green strip is eaten bare, left to right)
T('rb_crops', (c, lt, s, X) => {
  const k = prog(lt, .1, .95), cam = camAt([[0, 0, 160, 1.1], [1.02, 0, 140, 1.2]], lt);
  SET.outback(c, X.t, cam, {green:1 - k, bare:k, mid:c => P.swarm(c, X.t, -900, 1000, 3200, 900, 90, 4, .42, {drift:50, rate:6})});
  layer(c, cam, 1, c => { P.rabbit(c, 300, 1650, .55, X.t, {expr:'chomp'}); P.rabbit(c, 760, 1700, .5, X.t, {expr:'chomp', flip:true}); P.carrot(c, 560, 1620, 1.3, .8); });
  P.tag(c, 'GRASS', 260, 700, pop(lt, .1, .2), {size:80, rot:-.08, t:X.t}); P.tag(c, 'CROPS', 780, 860, pop(lt, .55, .2), {size:80, rot:.08, t:X.t});
}, s => [[.1, 'tick', .5], [.55, 'tick', .5]]);

// ================================================================= 22 — "Even tree bark." (a rabbit gnaws a trunk, Mauricio holds a chunk)
T('rb_bark', (c, lt, s, X) => {
  const cam = camAt([[0, 0, 160, 1.25], [1.1, 0, 140, 1.35]], lt);
  SET.outback(c, X.t, cam, {green:.3, bare:.6});
  layer(c, cam, 1, c => {
    // a real tree trunk: brown grooved bark, knots, and the lower part gnawed down to pale wood
    c.save(); c.translate(0, -160);
    const trunk = () => { c.beginPath(); c.moveTo(490, 1850); c.bezierCurveTo(560, 1730, 592, 1520, 586, 1200); c.bezierCurveTo(580, 800, 576, 560, 570, 200); c.lineTo(900, 200); c.bezierCurveTo(896, 560, 884, 800, 888, 1200); c.bezierCurveTo(894, 1520, 910, 1730, 990, 1850); c.closePath(); };
    trunk(); c.fillStyle = grad(c, 570, 0, 900, 0, [[0, '#7A4A27'], [.5, '#A56F3E'], [1, '#6E4222']]); c.fill();
    c.save(); trunk(); c.clip();
    c.strokeStyle = 'rgba(40,20,5,.5)'; c.lineWidth = 6; for (let i = 0; i < 7; i++){ const bx = 604 + i*46; c.beginPath(); c.moveTo(bx + (i % 2)*10, 200); c.bezierCurveTo(bx - 14, 700, bx + 18, 1200, bx - 6, 1850); c.stroke(); }
    for (const [kx, ky] of [[700, 640], [810, 980], [660, 1220]]){ c.beginPath(); c.ellipse(kx, ky, 22, 34, 0, 0, TAU); c.fillStyle = 'rgba(40,20,5,.45)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(40,20,5,.7)'; c.stroke(); }
    c.beginPath(); c.moveTo(540, 1500); c.quadraticCurveTo(740, 1450, 960, 1510); c.lineTo(960, 1860); c.lineTo(480, 1860); c.closePath(); c.fillStyle = '#EAD7A8'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    c.strokeStyle = 'rgba(130,90,40,.75)'; c.lineWidth = 5; for (let i = 0; i < 9; i++){ const bx = 585 + i*38, by = 1560 + (i % 3)*34; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 12, by + 70); c.stroke(); }
    c.restore();
    trunk(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
    c.restore();
    P.rabbit(c, 470, 1600, .76, X.t, {expr:'chomp', ears:.5, headTilt:-.15});
    const Rn = rng(8); for (let i = 0; i < 8; i++){ const ph = (X.t*2.2 + i/8) % 1; c.save(); c.globalAlpha = 1 - ph; c.translate(620 + Rn()*60 + ph*120, 1470 + ph*190); c.rotate(ph*6 + i); box(c, -14, -8, 28, 16, '#EAD7A8', 4, 3); c.restore(); }
    S.mH(c, 250, 1620, 1.05, s, lt, X, [[25.06, 'wow', 'point|down', [.8, .3]], [25.7, 'oops', 'shrug|down']]);
  });
}, s => [[.1, 'tick', .5], [.35, 'tick', .5], [.6, 'tick', .5], [.85, 'tick', .5]]);

// ================================================================= 23 — "Farmers lose 200 million dollars." (money with wings flies away)
T('rb_money', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(lt, .05, 1.5);
  paper(c, X.t, '#FFE3B3', 'rgba(255,160,60,.25)');
  layer(c, camAt([[0, 0, 0, 1], [1.8, 0, 0, 1.05]], lt), 1, c => {
    S.g(c, 'farmer', 300, 1640, 1.7, s, lt, X, [[26.16, 'sad', 'down|down', [0, .6]], [27.0, 'ohno', 'up|up']]);
    for (let i = 0; i < 9; i++){ const ph = (lt*.9 + i/9) % 1, x = 420 + ph*700 + Math.sin(i)*60, y = 1300 - ph*900 + Math.sin(ph*6 + i)*60; P.cash(c, x, y, .8, X.t, {ph:i}); }
  });
  RB.num(c, '$' + RB.fmt(RB.grow(1000, 200000000, k)), 540, 470, 150, pop(lt, 0, .2), '#7BE05A');
  P.cbanner(c, 'FARMERS LOSE', 540, 290, prog(lt, 0, .2), {size:76});
}, s => [[.1, 'whoosh', .4], [.5, 'whoosh', .4]]);

// ================================================================= 24 — "Every year," (calendar pages flying)
T('rb_year', (c, lt, s, X) => {
  const cam = camAt([[0, 0, 100, 1.1], [1.2, 0, 60, 1.0]], lt);
  SET.outback(c, X.t, cam, {green:0, bare:1});
  P.cbanner(c, 'EVERY YEAR', 540, 520, prog(lt, .05, .25), {size:130});
  const Rn = rng(5); for (let i = 0; i < 12; i++){ const ph = (lt*1.7 + Rn()) % 1; c.save(); c.translate(100 + Rn()*880 + ph*100, 700 + ph*1100); c.rotate(ph*5 + i); box(c, -56, -66, 112, 132, '#FFFDF5', 5, 6); c.fillStyle = '#E03131'; c.fillRect(-56, -66, 112, 32); c.restore(); }
  layer(c, cam, 1, c => { P.rabbit(c, 520, 1680, .7, X.t, {expr:'smug', ears:.4}); });
}, s => [[0, 'whoosh', .4], [.5, 'twinkle', .3]]);

// ================================================================= 25 — "they steal native burrows." (cutaway: the wombat is pushed out)
T('rb_burrow', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 0, 1.0], [1.74, 0, -30, 1.06]], lt);
  SET.burrow(c, X.t, cam, {mid:c => {
    const k = ease(prog(lt, .3, 1.5));
    P.wombat(c, lerp(560, 140, k), 1240, .8, X.t, {expr:k > .5 ? 'sad' : 'happy', flip:true});
    for (let i = 0; i < 4; i++){ const kk = ease(prog(lt, .35 + i*.2, 1.1 + i*.15)); P.mini(c, lerp(980, 640 - i*90, kk), 1250, .5, X.t, i, {flip:true, rate:5}); }
    P.mini(c, 1200, 1560, .5, X.t, 2, {flip:true}); P.mini(c, 900, 1590, .46, X.t, 3, {flip:true});
  }});
  P.cbanner(c, 'STOLEN HOMES', 350, 250, prog(lt, .1, .3), {size:92});
  // Mauricio stands on the grass above the burrows and looks down into them
  layer(c, cam, 1, c => { S.mH(c, 900, 800, .75, s, lt, X, [[29.16, 'wow', 'point|down', [-.8, .8]], [30.0, 'sad', 'down|down']]); });
}, s => [[.3, 'boing', .5], [.9, 'fall', .3]]);

// ================================================================= 26 — "321 species in danger." (counter + warning)
T('rb_321', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(lt, .05, 1.1);
  paper(c, X.t, '#FFD6D6', 'rgba(255,90,90,.25)');
  const al = .5 + .5*Math.sin(X.t*10); icon(c, 'warning', 150, 520, .8 + .04*al, X.t); icon(c, 'warning', 930, 520, .8 + .04*al, X.t);
  RB.num(c, String(Math.round(RB.grow(1, 321, k))), 540, 550, 300, pop(lt, 0, .2), '#FFC93C');
  P.cbanner(c, 'SPECIES IN DANGER', 540, 750, prog(lt, 1.0, 1.25), {size:84});
  for (let i = 0; i < 6; i++){ const kk = pop(lt, 1.1 + i*.1, .2); if (kk > 0){ c.save(); c.translate([120, 240, 130, 900, 800, 910][i], [900, 1000, 1110, 900, 1010, 1120][i]); c.scale(kk, kk); dot(c, 0, 0, 56, ['#FFB4A2', '#FFE08A', '#B5E48C', '#A0C4FF', '#D0B8FF', '#FFC6FF'][i], 6); text(c, '?', 0, 4, 64, {font:FONT_T, weight:400, color:OL}); c.restore(); } }
  layer(c, {x:0, y:0, z:1, r:0}, 1, c => { S.mBH(c, 540, 1030, 1.6, s, lt, X, [[30.9, 'shock', 'idle'], [31.9, 'sad', 'idle']]); });
}, s => [[.05, 'alarm', .45], [1.0, 'stamp', .7]]);

// ================================================================= 27 — "So Australia declared war." (Mauricio in a helmet with a megaphone)
T('rb_war', (c, lt, s, X) => {
  const gt = s.s + lt; paper(c, X.t, '#B0182B', 'rgba(255,200,80,.3)');
  c.fillStyle = `rgba(0,0,0,${.12 + .08*Math.sin(X.t*10)})`; c.fillRect(0, 0, W, H);
  layer(c, camAt([[0, 0, 0, 1.0], [1.96, 0, 0, 1.1]], lt), 1, c => {
    S.mF(c, 540, 1650, 1.5, s, lt, X, [[32.92, 'determined', 'hips|mega'], [33.7, 'angry', 'hips|pointHi']], {p:{over:RB.helmet, hair:'none'}});
    for (let i = 0; i < 5; i++) P.mini(c, 120 + i*200, 1790 - (i % 2)*30, .4, X.t, i, {rate:6});
  });
  burst(c, 540, 330, 400*pop(lt, 1.15, .3), {color:'rgba(255,225,80,.25)', spikes:16});
  bigWord(c, 'WAR!', 540, 330, pop(lt, 1.15, .22), {t:X.t, color:'#FFE14D'});
}, s => [[0, 'alarm', .4], [1.15, 'boom', .8]]);

// ================================================================= 28 — "A fence." (posts shoot up, Mauricio hammers)
T('rb_fence1', (c, lt, s, X) => {
  const k = prog(lt, .05, .65), cam = camAt([[0, 0, 150, 1.25], [.7, 60, 130, 1.35]], lt);
  SET.outback(c, X.t, cam, {green:.3, bare:.4, fence:true, fenceK:k});
  layer(c, cam, 1, c => { P.fence(c, -200, 1500, 1700, k, X.t, {step:200, h:300, grow:true}); S.mH(c, 330, 1700, 1.2, s, lt, X, [[34.88, 'determined', 'tool|tool'], [35.2, 'happy', 'up|tool']]); });
}, s => [[.05, 'bonk', .5], [.25, 'bonk', .5], [.45, 'bonk', .5]]);

// ================================================================= 29 — "2,000 miles long." (the fence runs to the horizon)
T('rb_fence2', (c, lt, s, X) => {
  const cam = camAt([[0, -60, 100, 1.0], [1.56, 260, 100, 1.0]], lt);
  SET.outback(c, X.t, cam, {green:.2, bare:.5, fence:true, fenceK:1});
  layer(c, cam, 1, c => { P.fence(c, -600, 2600, 1650, 1, X.t, {step:200, h:300}); for (const x of [0, 900, 1800]){ c.save(); c.translate(x, 1700); box(c, -4, -200, 8, 200, '#6B4423', 5, 2); box(c, -90, -260, 180, 70, '#FFF4D6', 6, 8); text(c, 'MILES', 0, -225, 34, {font:FONT_T, weight:400, color:'#D7261E'}); c.restore(); } });
  P.cbanner(c, '2,000 MILES', 540, 360, prog(lt, .1, .3), {size:118});
}, s => [[0, 'whoosh', .4], [.15, 'ding', .45]]);

// ================================================================= 30 — "Rabbits were already on the other side." (TOO LATE)
T('rb_toolate', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 140, 1.1], [1.84, 20, 120, 1.2]], lt);
  SET.outback(c, X.t, cam, {green:.5, fence:true, fenceK:1});
  layer(c, cam, 1, c => {
    P.fence(c, -200, 1500, 1700, 1, X.t, {step:200, h:300});
    S.mH(c, 220, 1760, 1.45, s, lt, X, [[37.14, 'shock', 'up|up', [.9, .1]], [38.2, 'sad', 'cheek|cheek']]);
    P.rabbit(c, 700, 1640, .55, X.t, {expr:'smug', flip:true}); P.rabbit(c, 880, 1670, .45, X.t, {expr:'happy', flip:true}); P.mini(c, 800, 1730, .5, X.t, 1, {flip:true}); P.mini(c, 930, 1750, .5, X.t, 2, {flip:true});
    P.rabbit(c, 580, 1710, .4, X.t, {expr:'wink', flip:true});
  });
  stamp(c, 'TOO LATE!', 560, 640, prog(lt, 1.1, 1.3), {color:'#D7261E', size:150, rot:-.1});
}, s => [[0, 'sting', .5], [1.1, 'stamp', .9]]);

// ================================================================= 31 — "And the weirdest twist?" (purple burst)
T('rb_twist', (c, lt, s, X) => {
  const gt = s.s + lt; FX.bg(c, X.t, {type:'sunburst', a:'#845EF7', b:'#5F3DC4', spin:.8});
  const k = ease(prog(lt, 0, 1.2)); c.save(); c.translate(540, 940); c.scale(1 + k*.1, 1 + k*.1); c.translate(-540, -940);
  S.mBH(c, 540, 940, 2.2, s, lt, X, [[38.98, 'smug', 'point', [0, 0]], [39.6, 'smug', 'chin']]); c.restore();
  bigWord(c, '?', 840, 420, pop(lt, .5, .25), {t:X.t, color:'#FFE14D'});
  sparkles(c, X.t, [[170, 520], [320, 340], [930, 720]], {size:36});
}, s => [[.05, 'whoosh', .4], [.5, 'sting', .4]]);

// ================================================================= 32 — "600 million rabbits." (a wall of rabbits, counter)
T('rb_600m', (c, lt, s, X) => {
  const k = prog(lt, .05, 1.4), cam = camAt([[0, 0, 100, 1.4], [1.74, 0, 280, 1.0]], lt);
  SET.outback(c, X.t, cam, {green:0, bare:1, mid:c => P.swarm(c, X.t, -900, 940, 3200, 900, 190, 7, .36, {drift:80, rate:6})});
  layer(c, cam, 1, c => { P.swarm(c, X.t, -500, 1500, 2100, 700, 60, 11, .6, {drift:110, rate:5}); S.mH(c, 200, 1780, 1.2, s, lt, X, [[40.18, 'shock', 'up|up'], [41.0, 'scream', 'flail|flail']]); });
  RB.num(c, RB.fmt(RB.grow(200000000, 600000000, k)), 540, 330, 180, pop(lt, 0, .2), '#FF6B5E');
  P.cbanner(c, 'AT THE PEAK', 540, 540, prog(lt, .4, .65), {size:84});
}, s => [[0, 'rumble', .5], [1.3, 'boom', .6]]);

// ================================================================= 33 — "Then, in 1950, a virus." (lab: vial and virus)
T('rb_virus', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(lt, .05, .9);
  paper(c, X.t, '#0F1B3A', 'rgba(120,255,160,.14)');
  RB.num(c, String(Math.round(lerp(1900, 1950, ease(k)))), 540, 380, 250, pop(lt, 0, .2), '#FFE14D');
  layer(c, camAt([[0, 0, 0, 1], [2.1, 0, 0, 1.05]], lt), 1, c => {
    S.g(c, 'scientist', 290, 1610, 1.7, s, lt, X, [[41.92, 'proud', 'pres|down'], [43.0, 'determined', 'up|down']], {p:{hold:(c, {AR}) => P.vial(c, AR.hx, AR.hy - 50, .55, .3)}});
    const kv = easeBack(prog(lt, .8, 1.3)); c.save(); c.translate(770, 870 + Math.sin(X.t*3)*20); c.scale(kv, kv); P.virus(c, 0, 0, .9, X.t); c.restore();
    S.mH(c, 800, 1640, 1.1, s, lt, X, [[41.92, 'wow', 'down|down', [-.8, 0]], [43.2, 'nervous', 'cheek|cheek']]);
  });
}, s => [[0, 'whoosh', .4], [.8, 'sting', .5]]);

// ================================================================= 34 — "It killed most of them." (the rabbit count drops; nobody is hurt on screen)
T('rb_drop', (c, lt, s, X) => {
  const gt = s.s + lt, k = ease(prog(lt, .1, .9));
  SET.outback(c, X.t, camAt([[0, 0, 100, 1.05], [1.06, 0, 120, 1.0]], lt), {green:.2, bare:.6, dusk:.5, mid:c => P.swarm(c, X.t, -900, 950, 3200, 800, Math.max(4, Math.round(lerp(140, 4, k))), 4, .4, {drift:30})});
  layer(c, camAt([[0, 0, 0, 1]], lt), 1, c => { S.mH(c, 280, 1620, 1.25, s, lt, X, [[44.02, 'sad', 'down|down'], [44.6, 'sad', 'cheek|cheek']]); P.swarm(c, X.t, 420, 1420, 800, 300, Math.max(0, Math.round(lerp(14, 1, k))), 2, .5, {drift:20}); });
  RB.num(c, RB.fmt(RB.grow(600000000, 12000000, k)), 540, 400, 170, pop(lt, 0, .2), '#FF6B5E');
  P.cbanner(c, 'MOST GONE', 540, 600, prog(lt, .5, .75), {size:96});
  for (let i = 0; i < 5; i++){ const kk = prog(lt, .15 + i*.14, .4 + i*.14); if (kk > 0 && kk < 1) P.dust(c, 220 + i*190, 1380, .9, kk, 5, i); }
}, s => [[.1, 'fall', .4], [.4, 'fall', .4], [.8, 'piano', .5]]);

// ================================================================= 35 — "But the survivors had babies." (a mother and many little ones)
T('rb_babies', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 200, 1.1], [1.64, 0, 180, 1.2]], lt);
  SET.outback(c, X.t, cam, {green:.6, bare:.3});
  layer(c, cam, 1, c => {
    P.rabbit(c, 520, 1430, .95, X.t, {expr:'love'}); P.hearts(c, 540, 1110, X.t, 4, 1.4);
    for (let i = 0; i < 9; i++){ const kk = easeBack(prog(lt, .35 + i*.12, .6 + i*.12)); if (kk <= 0) continue; c.save(); c.translate(110 + i*72, 1660 + (i % 3)*40); c.scale(kk, kk); P.mini(c, 0, 0, .5, X.t, i, {flip:i % 2, rate:5}); c.restore(); }
    S.mH(c, 800, 1700, 0.95, s, lt, X, [[45.08, 'nervous', 'down|down'], [45.9, 'oops', 'cheek|cheek']]);
  });
}, s => [[.3, 'heart', .4], [.6, 'pop', .3], [.9, 'pop', .3], [1.2, 'pop', .3]]);

// ================================================================= 36 — "They came back." (a wave of rabbits over the ridge)
T('rb_back', (c, lt, s, X) => {
  const gt = s.s + lt, sh = shakeXY(X.t, 5 + 10*prog(lt, 0, .8)), cam = camAt([[0, 0, 200, 1.0], [1.04, 0, 120, 1.3]], lt);
  c.save(); c.translate(sh[0], sh[1]);
  SET.outback(c, X.t, cam, {green:.4, bare:.3, dusk:.25, dust:.6, mid:c => P.swarm(c, X.t, -900, 900, 3200, 1100, 160, 4, .4, {drift:240, rate:7})});
  layer(c, cam, 1, c => { P.swarm(c, X.t, -500, 1500, 2100, 800, 40, 6, .75, {drift:300, rate:7}); S.mH(c, 300, 1700, 1.3, s, lt, X, [[46.72, 'scream', 'flail|flail']]); });
  c.restore();
  bigWord(c, 'THEY CAME BACK', 540, 340, pop(lt, .1, .22), {t:X.t, color:'#FFE14D'});
}, s => [[0, 'rumble', .6], [.1, 'boom', .6]]);

// ================================================================= 37 — "One last thing." (Mauricio, finger up)
T('rb_last', (c, lt, s, X) => {
  const gt = s.s + lt; FX.bg(c, X.t, {type:'sunburst', a:'#FFD43B', b:'#FFB01F', spin:.6});
  const k = ease(prog(lt, 0, .78)); c.save(); c.translate(540, 940); c.scale(1 + k*.08, 1 + k*.08); c.translate(-540, -940);
  S.mBH(c, 540, 940, 2.2, s, lt, X, [[47.76, 'wink', 'pointUp', [0, 0]]]); c.restore();
  sparkles(c, X.t, [[180, 420], [900, 520], [150, 1000], [930, 880]], {size:34});
}, s => [[.05, 'ding', .5]]);

// ================================================================= 38 — "She can get pregnant the same day she gives birth." (SAME DAY)
T('rb_sameday', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 100, 1.1], [2.52, 0, 80, 1.2]], lt);
  paper(c, X.t, '#FFE0B8', 'rgba(255,150,80,.3)');
  layer(c, cam, 1, c => {
    P.rabbit(c, 540, 1280, .9, X.t, {expr:lt < 1.3 ? 'happy' : 'love'}); P.hearts(c, 560, 1000, X.t, 4, 1.4);
    for (let i = 0; i < 4; i++){ const kk = easeBack(prog(lt, .6 + i*.3, .9 + i*.3)); if (kk <= 0) continue; c.save(); c.translate(240 + i*200, 1580); c.scale(kk, kk); P.mini(c, 0, 0, .48, X.t, i, {flip:i % 2, rate:5}); c.restore(); }
    const kc = easeBack(prog(lt, 1.2, 1.6)); if (kc > 0){ c.save(); c.translate(850, 560); c.scale(kc, kc); icon(c, 'clock', 0, 0, 1.0, X.t*6); c.restore(); }
  });
  P.cbanner(c, 'SAME DAY!', 540, 300, prog(lt, 1.4, 1.65), {size:120});
  P.tag(c, 'NEW BABIES', 300, 860, pop(lt, .7, .2), {size:60, rot:-.06, t:X.t});
}, s => [[.3, 'heart', .4], [.6, 'pop', .4], [.9, 'pop', .4], [1.2, 'pop', .4], [1.45, 'ding', .5]]);

// ================================================================= 39 — "So if he'd asked me, keep the box." (Mauricio takes the crate)
T('rb_keep', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 20, 250, 1.3], [1.92, 30, 230, 1.4]], lt);
  SET.farm(c, X.t, cam, {gold:1});
  layer(c, cam, 1, c => {
    S.g(c, 'farmer', 760, 1650, 1.3, s, lt, X, [[51.06, 'trust', 'down|fwd', [-.8, 0]], [51.9, 'huh', 'down|fwd']]);
    const k = ease(prog(lt, .6, 1.4));
    S.mH(c, 330, 1650, 1.32, s, lt, X, [[51.06, 'smug', 'hips|point'], [51.7, 'happy', 'down|thumb']]);
    P.hearts(c, 330, 1300, X.t, 3, 1);
    P.crate(c, lerp(650, 440, k), 1520, .85, 0, X.t, {});
    sparkles(c, X.t, [[160, 820], [920, 760], [260, 1050], [880, 1120]], {size:30});
  });
  P.cbanner(c, 'KEEP THE BOX!', 540, 330, prog(lt, .35, .6), {size:112});
}, s => [[.4, 'ding', .5], [.9, 'pop', .4]]);

// ================================================================= 40 — "Be honest. Would you have opened that box?" (the question card; the last frame is the hook's first)
T('rb_ask', (c, lt, s, X) => {
  const gt = s.s + lt;
  FX.bg(c, X.t, {type:'sunburst', a:'#A3E635', b:'#7CC22B', spin:.5});
  layer(c, {x:0, y:0, z:1, r:0}, 1, c => {
    S.mBH(c, 310, 850, 1.8, s, lt, X, [[52.98, 'smug', 'present'], [53.8, 'think', 'point']]);
    c.save(); c.translate(780, 840 + Math.sin(X.t*3)*10); c.scale(.85, .85); P.crate(c, 0, 0, 1, easeOut(prog(lt, 0, .5)), X.t, {}); c.restore();
  });
  const kq = pop(lt, .05, .25); c.save(); c.translate(540, 370); c.scale(kq, kq); FX.card(c, 0, 0, 940, 300, {rot:-.02}); text(c, 'WOULD YOU OPEN', 0, -40, 84, {font:FONT_T, weight:400, color:OL}); text(c, 'THE BOX?', 0, 62, 96, {font:FONT_T, weight:400, color:'#D7261E'}); c.restore();
  for (const [i, lab, col] of [[0, 'YES', '#2FB344'], [1, 'NO', '#E03131']]){ const k = pop(lt, .5 + i*.2, .25); if (k <= 0) continue; c.save(); c.translate(i ? 770 : 310, 1120 + Math.sin(X.t*5 + i*3)*10); c.scale(k*.85, k*.85); c.rotate(i ? .05 : -.05);
    c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 10; FX.rr(c, -170, -80, 340, 160, 40); c.fill(); c.stroke(); text(c, lab, 0, -4, 110, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14}); c.restore(); }
}, s => [[.05, 'pop', .5], [.5, 'pop', .4], [.7, 'pop', .4]]);

// the very last frames are the hook's first frame, so the reel loops seamlessly
T('rb_loop', (c, lt, s, X) => S.hookScene(c, 0, {s:s.s}, X), null);
})();
