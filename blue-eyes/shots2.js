'use strict';
// =====================================================================
//  BLUE EYES — shot templates, part 2 ("A blue iris..." -> the loop).
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, BE = window.BE;
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
const cave = (key, c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, BE.SP[key], x, y, sc, s, lt, X, B, o);

// ================================================================= 22 — "A blue iris just has very little pigment." (eye cross-section, zoom to the iris)
T('be_section', (c, lt, s, X) => {
  const gt = s.s + lt, zk = ease(prog(gt, 24.0, 24.7));
  const IR = [540 - 232*1.3, 900 - 120*1.3];
  const cam = {x:lerp(-20, IR[0] - 540 + 40, zk), y:lerp(0, IR[1] - 960 + 140, zk), z:lerp(1.0, 2.0, zk), r:lerp(.01, -.02, zk)};
  SET.paper(c, X.t, cam, {col:'#E7F5FF', ray:'rgba(116,192,252,.22)', main:c => {
    // light ray coming in
    BE.beamPath(c, [[-300, 900], [130, 900]], prog(gt, 23.0, 23.5), 22, 'rgba(255,250,210,.9)');
    P.eyeSection(c, 540, 900, 1.3, X.t, {k:0, labels:prog(gt, 23.1, 24.0), hi:prog(gt, 23.9, 24.2)});
    S.mFdoc(c, 860, 1800, .9, s, lt, X, [[0, 'talk', 'down|point', [-.8, -.6]], [24.0, 'wow', 'down|pointHi', [-.8, -.8]]], {p:{flip:false}});
  }});
  // zoom callout: a slice of a blue iris (few granules over the dark back layer)
  const ck = pop(gt, 24.35, .3);
  if (ck > 0){ c.save(); c.translate(560, 1260); c.scale(ck, ck);
    c.beginPath(); c.roundRect(-330, -230, 660, 460, 40); c.save(); c.clip();
    fillAll(c, grad(c, 0, -230, 0, 230, [[0, '#BDE8FF'], [.6, '#4DABF7'], [.62, '#2A1638'], [1, '#12081C']]));
    for (let i = 0; i < 6; i++){ c.beginPath(); for (let k = 0; k <= 8; k++){ const xx = -360 + k*95, yy = -170 + i*44 + Math.sin(k + i + X.t)*14; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.lineWidth = 12; c.strokeStyle = 'rgba(240,250,255,.7)'; c.stroke(); }
    P.granule(c, -160, -60, 16, X.t, 1); P.granule(c, 120, -120, 14, X.t, 2); P.granule(c, 30, 10, 12, X.t, 3);
    c.restore(); c.lineWidth = 12; c.strokeStyle = OL; c.stroke();
    text(c, 'FRONT: ALMOST NO PIGMENT', 0, -260, 40, {font:FONT_T, weight:400, color:'#1C7ED6', stroke:'#FFFFFF', strokeW:8});
    text(c, 'BACK: DARK LAYER', 0, 270, 40, {font:FONT_T, weight:400, color:'#5F3DC4', stroke:'#FFFFFF', strokeW:8});
    c.restore(); }
}, s => [[.15, 'whoosh', .3], [.5, 'pop', .25], [1.4, 'pop', .3]]);

// ---------------------------------------------------------------- light inside the iris (shared geometry)
const ENTRY = [470, -120], SPLIT = [520, 640];
const SPEC = [['rgba(255,80,80,.9)', 330, 1700], ['rgba(255,160,60,.9)', 450, 1720], ['rgba(255,225,70,.9)', 560, 1700]];
const BLUEP = [SPLIT, [700, 900], [420, 1120], [760, 1300], [600, 1500], [380, 1060], [820, 700], [980, -200]];
const mauFloat = (c, x, y, sc, s, lt, X, B, o = {}) => { c.save(); c.translate(x, y + Math.sin(X.t*1.6)*16); c.rotate(Math.sin(X.t*1.1)*.08 + (o.rot || 0)); S.mF(c, 0, 0, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:BE.mask}, o.p || {})})); c.restore(); };

// ================================================================= 23 — "Light goes in," (a beam of white sunlight dives into the iris)
T('be_lightin', (c, lt, s, X) => {
  const gt = s.s + lt, k = prog(gt, 25.18, 25.75);
  const cam = camAt([[0, 0, -260, 1.15, 0], [s.d, 0, -120, 1.1, .01]], lt);
  SET.inside(c, X.t, cam, {mel:.05, main:c => {
    const tip = BE.beamPath(c, [ENTRY, SPLIT], k, 46, 'rgba(255,255,240,.95)');
    if (k > 0 && k < 1) sparkles(c, X.t, [[tip[0] + 30, tip[1]], [tip[0] - 40, tip[1] - 60]], {size:30, color:'#FFFFFF'});
    mauFloat(c, 860, 900, .8, s, lt, X, [[0, 'wow', 'up|fwd', [-.6, -.8]]]);
  }});
  P.tag(c, 'WHITE LIGHT', 280, 400, pop(gt, 25.3, .25), {t:X.t, color:'#F08C00', size:60});
}, s => [[.05, 'whoosh', .4]]);

// ================================================================= 24 — "the red and yellow sink into the dark back of the eye," (the warm colours dive and get swallowed)
T('be_sink', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, -60, 1.05, 0], [1.0, 0, 360, 1.0, 0], [s.d, 0, 300, .98, -.01]], lt);
  SET.inside(c, X.t, cam, {mel:.05, dark:prog(gt, 26.9, 27.4), main:c => {
    BE.beamPath(c, [ENTRY, SPLIT], 1, 46, 'rgba(255,255,240,.95)');
    const sk = prog(gt, 25.9, 26.8);
    SPEC.forEach(([col, ex, ey], i) => {
      const reach = clamp(sk*1.1 - i*.05), gone = prog(gt, 27.0 + i*.12, 27.6 + i*.12);
      if (gone >= 1) return;
      const sx = lerp(SPLIT[0], ex, gone), sy = lerp(SPLIT[1], ey, gone);   // the tail follows the head down: the beam sinks
      const hx = lerp(SPLIT[0], ex, reach), hy = lerp(SPLIT[1], ey, reach);
      BE.beam(c, sx, sy, hx, hy, 30, col);
      if (reach >= 1){ const rp = (X.t*2 + i) % 1; c.beginPath(); c.ellipse(ex, ey, 40 + rp*90, 12 + rp*26, 0, 0, TAU); c.lineWidth = 6; c.strokeStyle = `rgba(200,150,255,${.7*(1 - rp)})`; c.stroke(); }
    });
    BE.beam(c, SPLIT[0], SPLIT[1], SPLIT[0] + 60, SPLIT[1] + 120, 30, 'rgba(80,170,255,.9)');
    glow(c, SPLIT[0], SPLIT[1], 120, 'rgba(255,255,255,.7)');
    mauFloat(c, 860, 1100, .78, s, lt, X, [[0, 'wow', 'pointOut|down', [-.6, .6]], [27.2, 'shock', 'cheeks|cheeks', [-.4, .8]]]);
  }});
  if (gt > 27.0) text(c, 'GULP!', 380, 1500 - (cam.y - 300), 90, {font:FONT_T, weight:400, color:'#D0BFFF', stroke:OL, strokeW:14, rot:-.1, scale:easeBack(prog(gt, 27.0, 27.25))});
  P.tag(c, 'RED + YELLOW', 300, 320, pop(gt, 26.0, .25), {t:X.t, color:'#E8590C', size:58});
}, s => [[.1, 'whoosh', .35], [1.2, 'thud', .3]]);

// ================================================================= 25 — "and only the blue bounces back out," (blue zigzags off the fibres and shoots back out)
T('be_bounce', (c, lt, s, X) => {
  const gt = s.s + lt, k = ease(prog(gt, 28.1, 29.4));
  const cam = camAt([[0, 0, 300, 1.0, 0], [1.1, 0, 120, 1.05, .01], [s.d, 0, -260, 1.18, -.02]], lt);
  SET.inside(c, X.t, cam, {mel:.05, main:c => {
    BE.beamPath(c, [ENTRY, SPLIT], 1, 46, 'rgba(255,255,240,.9)');
    const tip = BE.beamPath(c, BLUEP, k, 34, 'rgba(70,170,255,.95)');
    for (let i = 1; i < BLUEP.length - 1; i++){ const hit = prog(k, (i - .2)/(BLUEP.length - 1), (i + .6)/(BLUEP.length - 1)); if (hit > 0 && hit < 1){ burst(c, BLUEP[i][0], BLUEP[i][1], 60*Math.sin(hit*Math.PI), {color:'#D0EBFF', spikes:8, seed:i}); } }
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, tip[0], tip[1], 160, 'rgba(120,200,255,.7)'); c.restore();
    const bonk = 28.95;
    mauFloat(c, 860, 1250, .78, s, lt, X, [[0, 'wow', 'down|down', [-.5, -.2]], [bonk, 'dizzy', 'flail|flail', [0, 0]], [29.4, 'laugh', 'up|up', [0, -.6]]], {rot:gt > bonk ? Math.sin((gt - bonk)*20)*.2*Math.exp(-(gt - bonk)*3) : 0});
    if (gt > bonk && gt < bonk + .5) P.impact(c, 860, 760, prog(gt, bonk, bonk + .5), 'BOING!', {color:'#74C0FC', ink:'#FFFFFF'});
  }});
  if (gt > 29.2){ c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(80,170,255,${.5*prog(gt, 29.2, 29.56)})`; c.fillRect(0, 0, W, H); c.restore(); }
  slam(c, 'BLUE!', 540, 380, pop(gt, 29.3, .25), {size:180, t:X.t, color:'#74C0FC'});
}, s => [[.3, 'boing', .3], [.97, 'bonk', .35], [1.32, 'sparkle', .35]]);

// ================================================================= 26 — "just like the sky." (match cut: the blue sky; Mauricio with her on his shoulders)
T('be_skyhill', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, -560, 1.25, 0], [.55, 0, 120, 1.12, .01], [s.d, 0, 140, 1.15, .01]], lt);
  SET.hill(c, X.t, cam, {main:c => {
    S.mFdoc(c, 540, 1760, 1.2, s, lt, X, [[0, 'happy', 'pointHi|hold2', [.4, -.9]]]);
    S.kid(c, 545, 1760 - 540*1.2 + 40, .62, s, lt, X, [[0, 'wow', 'up|cheer', [.3, -.9]]], {hat:false, p:{eyeK:1}});
  }});
  // sunlight hitting air: blue gets scattered all over the sky
  for (let i = 0; i < 9; i++){ const x = 120 + (i % 3)*400 + Math.sin(X.t + i)*20, y = 440 + Math.floor(i/3)*240 - (cam.y + 560)*.05; const a = X.t*2 + i;
    dot(c, x, y, 12, '#FFFFFF', 4);
    for (let r = 0; r < 4; r++){ const aa = a + r*TAU/4; c.beginPath(); for (let q = 0; q <= 10; q++){ const d = 18 + q*7, ox = Math.cos(aa)*d, oy = Math.sin(aa)*d, wv = Math.sin(q*1.6 + X.t*8)*5; q ? c.lineTo(x + ox - Math.sin(aa)*wv, y + oy + Math.cos(aa)*wv) : c.moveTo(x + ox, y + oy); } c.lineWidth = 5; c.strokeStyle = 'rgba(30,110,230,.75)'; c.stroke(); } }
  P.cbanner(c, 'SAME TRICK AS THE SKY', 540, 250, prog(gt, 30.25, 30.5), {size:78, color:'#1C7ED6'});
}, s => [[.05, 'whoosh', .35]]);

// ================================================================= 27 — "Thousands of years ago," (time travel: the clock spins backwards, POOF)
T('be_ago', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 0, 1.0, 0], [s.d, 0, 0, 1.15, -.2]], lt);
  SET.paper(c, X.t*4, cam, {col:'#E5DBFF', ray:'rgba(132,94,247,.28)', main:c => {
    // big clock, hands spinning backwards
    c.save(); c.translate(540, 820); dot(c, 0, 0, 330, '#FFFFFF', 12); for (let i = 0; i < 12; i++){ const a = i*TAU/12; line(c, [[Math.cos(a)*280, Math.sin(a)*280], [Math.cos(a)*310, Math.sin(a)*310]], 10); }
    const a1 = -X.t*14, a2 = -X.t*2.2; line(c, [[0, 0], [Math.sin(a1)*250, -Math.cos(a1)*250]], 16, '#E03131'); line(c, [[0, 0], [Math.sin(a2)*170, -Math.cos(a2)*170]], 22); dot(c, 0, 0, 26, OL, 0); c.restore();
    // calendar pages flying off
    for (let i = 0; i < 6; i++){ const u = (X.t*1.6 + i/6) % 1; c.save(); c.translate(540 + Math.cos(i*2)*u*700, 820 + Math.sin(i*2.3)*u*700); c.rotate(u*8 + i); box(c, -60, -70, 120, 140, '#FFFFFF', 6, 8); c.fillStyle = '#E03131'; c.fillRect(-60, -70, 120, 30); c.restore(); }
    const poof = 31.62;
    c.save(); c.translate(540, 1720); c.rotate(gt < poof ? X.t*6 : 0); S.mF(c, 0, 0, gt < poof ? .8 : 1.0, s, lt, X, [[0, 'scream', 'flail|flail', [0, -.6]], [poof, 'happy', 'thumb|wave', [0, 0]]], {p:{over:gt > poof ? BE.furBand : null}}); c.restore();
    if (gt > poof && gt < poof + .4){ const pk = prog(gt, poof, poof + .4); for (let i = 0; i < 8; i++){ const a = i*TAU/8; dot(c, 540 + Math.cos(a)*pk*240, 1450 + Math.sin(a)*pk*200, 60*(1 - pk) + 10, '#FFFFFF', 6); } text(c, 'POOF!', 540, 1180, 100, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:14, scale:easeBack(pk)}); }
  }});
  speedLines(c, X.t, 540, 820, {n:30, inner:360, color:'rgba(255,255,255,.55)'});
  P.cbanner(c, 'THOUSANDS OF YEARS AGO', 540, 300, prog(gt, 31.0, 31.25), {size:76});
}, s => [[.02, 'whoosh', .45], [.7, 'boing', .3]]);

// ================================================================= 28 — "everyone on Earth had brown eyes." (the camp: every eye is brown)
T('be_campall', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, -300, 240, 1.25, 0], [s.d, 300, 240, 1.3, .01]], lt);
  SET.camp(c, X.t, cam, {main:c => {
    const folk = [['cave1', -380, 1720, 1.0, 'talk', 'wave|down'], ['cave2', -60, 1700, .95, 'wow', 'down|clap'], ['caveKid', 230, 1760, .9, 'talk', 'cheer|down'], ['cave3', 820, 1720, 1.0, 'neutral', 'down|wave'], ['cave4', 1110, 1700, .95, 'wow', 'clap|clap'], ['caveKid', 1380, 1760, .85, 'talk', 'down|cheer']];
    folk.forEach(([k, x, y, sc, ex, po], i) => cave(k, c, x, y, sc, s, lt, X, [[0, ex, po, [0, .1]]], {seed:i*3, p:{hop:i % 3 === 0}}));
    S.mF(c, 540, 1800, 1.0, s, lt, X, [[0, 'happy', 'wave|down', [0, 0]]], {p:{over:BE.furBand}});
    if (gt > 32.9){ [[-60, 1700 - 455*.95], [820, 1720 - 455], [1110, 1700 - 455*.95]].forEach(([x, y], i) => P.tag(c, 'BROWN', x, y - 180, pop(gt, 32.9 + i*.12, .22), {t:X.t + i, color:'#8C5A3C', size:52, to:[x, y - 20]})); }
  }});
}, s => [[.1, 'pop', .25], [.95, 'pop', .3], [1.1, 'pop', .25]]);

// ================================================================= 29 — "Then one person was born" (by the cave: a newborn opens BLUE eyes; everyone gasps)
T('be_born', (c, lt, s, X) => {
  const gt = s.s + lt, open = 34.6, cam = camAt([[0, 0, 380, 1.4, 0], [s.d, 10, 300, 1.8, -.02]], lt);
  SET.camp(c, X.t, cam, {fireX:1050, main:c => {
    cave('cave1', c, 140, 1700, 1.0, s, lt, X, [[0, 'neutral', 'down|down', [.7, .2]], [open, 'wow', 'flail|flail', [.7, .2]]], {seed:1});
    cave('cave4', c, 940, 1700, .95, s, lt, X, [[0, 'neutral', 'down|down', [-.7, .2]], [open + .05, 'wow', 'cheer|cheer', [-.7, .2]]], {seed:4});
    S.mF(c, 820, 1780, .9, s, lt, X, [[0, 'neutral', 'down|down', [-.7, -.2]], [open + .1, 'starstruck', 'up|up', [-.7, -.2]]], {p:{over:BE.furBand}});
    cave('caveMom', c, 540, 1760, 1.1, s, lt, X, [[0, 'happy', 'hold2|hold2', [0, .5]], [open, 'wow', 'hold2|hold2', [0, .6]]], {seed:7, p:{hold:(cc, {AL, AR}) => BE.baby(cc, (AL.hx + AR.hx)/2, AL.hy + 130, .62, X.t, {expr:gt > open ? 'wow' : 'neutral', blink:gt < open, k:0, glow:gt > open ? .9 : 0, blanket:'#C9A06B', hairCol:'#3A2414', skin:BE.SKIN.caveBaby})}});
  }});
  if (gt > open){ const kk = prog(gt, open, open + .5); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 1000, 600*kk, `rgba(110,200,255,${.5*(1 - kk*.5)})`); c.restore(); sparkles(c, X.t, [[380, 860], [700, 820], [540, 700], [300, 1100], [780, 1100]], {size:36, color:'#D0EBFF'}); }
  P.cbanner(c, 'BLUE?!', 540, 320, prog(gt, open + .05, open + .3), {size:120, color:'#1C7ED6'});
}, s => [[.92, 'sparkle', .45], [1.0, 'gasp', .3]]);

// ================================================================= 30 — "with a tiny switch flipped in their DNA." (Mauricio flips the switch: OFF -> ON)
T('be_dna', (c, lt, s, X) => {
  const gt = s.s + lt, flip = 35.72, zk = ease(prog(gt, 35.2, 35.7));
  const cam = {x:0, y:lerp(-60, -250, zk), z:lerp(.95, 1.45, zk), r:Math.sin(X.t*.6)*.02};
  SET.paper(c, X.t, cam, {col:'#E7F5FF', ray:'rgba(77,171,247,.22)', main:c => {
    P.dna(c, 540, 1000, 1.0, X.t*.8, {flip:ease(prog(gt, flip, flip + .15)), glow:prog(gt, flip, flip + .3)});
    S.mF(c, 860, 1180, .7, s, lt, X, [[0, 'determined', 'down|reach', [-.8, -.4]], [flip, 'starstruck', 'down|reach', [-.8, -.4]]], {p:{over:BE.furBand}});
  }});
  if (gt > flip && gt < flip + .5) P.impact(c, 540, 700, prog(gt, flip, flip + .5), 'CLICK!', {color:'#74C0FC', ink:'#FFFFFF'});
  P.cbanner(c, 'DNA', 540, 300, prog(gt, 36.2, 36.4), {size:130, color:'#1C7ED6'});
}, s => [[.52, 'snap', .5], [.6, 'sparkle', .35]]);

// ================================================================= 31 — "Scientists think every blue-eyed" (two scientists at the whiteboard nod)
T('be_sci', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, -120, 220, 1.3, 0], [s.d, 80, 240, 1.38, .01]], lt);
  SET.clinic(c, X.t, cam, {desk:false, main:c => {
    box(c, 120, 820, 840, 560, '#FFFFFF', 10, 16); line(c, [[160, 1380], [140, 1700]], 12); line(c, [[920, 1380], [940, 1700]], 12);
    P.dna(c, 300, 1100, .4, X.t, {flip:1});
    // a little tree on the board, drawn in marker
    const dk = prog(gt, 37.1, 38.0); c.save(); c.globalAlpha = 1; c.strokeStyle = '#1C7ED6'; c.lineWidth = 8; c.lineCap = 'round';
    const br = [[[640, 1320], [640, 1180]], [[640, 1180], [520, 1040]], [[640, 1180], [760, 1040]], [[520, 1040], [460, 920]], [[520, 1040], [580, 920]], [[760, 1040], [700, 920]], [[760, 1040], [830, 920]]];
    br.forEach(([a, b], i) => { const kk = clamp(dk*br.length - i); if (kk > 0){ c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(lerp(a[0], b[0], kk), lerp(a[1], b[1], kk)); c.stroke(); if (kk >= 1) BE.iris(c, b[0], b[1], 18, 0); } });
    BE.iris(c, 640, 1320, 20, 0); c.restore();
    S.g(c, BE.SP.sci1, 300, 1760, 1.05, s, lt, X, [[0, 'think', 'chin|down', [.6, -.4]], [37.6, 'wow', 'down|point', [.7, -.5]]], {seed:2});
    S.g(c, BE.SP.sci2, 1000, 1760, 1.05, s, lt, X, [[0, 'think', 'down|chin', [-.6, -.4]], [37.8, 'happy', 'clap|clap', [-.6, -.4]]], {seed:5});
    S.mFdoc(c, 660, 1820, .95, s, lt, X, [[0, 'talk', 'down|point', [-.4, -.6]]]);
  }});
  P.tag(c, 'SCIENTISTS', 300, 520, pop(gt, 37.2, .25), {t:X.t, color:'#3B5BDB', size:62});
}, s => [[.25, 'scratch', .25]]);

// ================================================================= 32 — "person alive today comes from that one ancestor." (a family tree grows from that one baby)
const TREE = (() => { const nodes = [{x:540, y:1900, g:0, p:-1}]; const R = rng(7);
  let layer = [0];
  for (let g = 1; g <= 4; g++){ const next = []; layer.forEach(pi => { const kids = g < 3 ? 2 : 2; for (let k = 0; k < kids; k++){ const p = nodes[pi]; const spread = 520/Math.pow(1.75, g - 1); nodes.push({x:p.x + (k - .5)*spread + (R() - .5)*30, y:1900 - g*330, g, p:pi}); next.push(nodes.length - 1); } }); layer = next; }
  return nodes; })();
T('be_tree', (c, lt, s, X) => {
  const gt = s.s + lt, gk = prog(gt, 38.3, 40.4)*4.2;
  const cam = {x:0, y:lerp(380, -120, ease(prog(gt, 38.3, 40.6))), z:lerp(1.25, .92, ease(prog(gt, 38.3, 40.9))), r:0};
  SET.paper(c, X.t, cam, {col:'#EBFBEE', ray:'rgba(105,219,124,.2)', main:c => {
    // branches
    TREE.forEach((n, i) => { if (n.p < 0) return; const p = TREE[n.p], kk = clamp(gk - (n.g - 1)); if (kk <= 0) return;
      const mx = lerp(p.x, n.x, kk), my = lerp(p.y, n.y, kk); c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(p.x, lerp(p.y, n.y, .6), mx, my); c.lineWidth = 34 - n.g*5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 22 - n.g*4; c.strokeStyle = '#8C5A3C'; c.stroke(); });
    // leaves + faces
    TREE.forEach((n, i) => { const kk = n.g === 0 ? 1 : clamp(gk - (n.g - 1) - .6)*2.5; if (kk <= 0) return; const sc = (n.g === 0 ? .9 : lerp(.62, .36, (n.g - 1)/3))*easeBack(clamp(kk));
      dot(c, n.x, n.y, 120*sc, '#69DB7C', 7);
      if (n.g === 0) BE.baby(c, n.x, n.y + 150, .5, X.t, {expr:'wow', k:0, glow:.7, blanket:'#C9A06B', hairCol:'#3A2414', skin:BE.SKIN.caveBaby});
      else BE.face(c, n.x, n.y, sc, X.t, i, {k:0, glow:.25}); });
  }});
  P.cbanner(c, 'ONE ANCESTOR', 540, 1620, prog(gt, 40.0, 40.25), {size:96, color:'#2F9E44'});
}, s => [[.3, 'pop', .25], [1.0, 'pop', .25], [1.6, 'pop', .25], [2.2, 'pop', .25]]);

// ================================================================= 33 — "Hundreds of millions of people." (zoom out over an endless crowd of blue eyes)
T('be_hundreds', (c, lt, s, X) => {
  const gt = s.s + lt, z = Math.exp(lerp(Math.log(2.2), Math.log(.42), ease(prog(gt, 41.0, 42.8))));
  fillAll(c, grad(c, 0, 0, 0, H, [[0, '#1C7ED6'], [1, '#74C0FC']]));
  c.save(); c.translate(540, 960); c.scale(z, z); c.rotate(Math.sin(X.t*.5)*.03);
  const span = Math.ceil(1500/z/170) + 1;
  for (let r = -span; r <= span; r++) for (let q = -Math.ceil(span*.6); q <= Math.ceil(span*.6); q++){ const x = q*190 + (r % 2)*95, y = r*170; if (Math.abs(x)*z > 760 || Math.abs(y)*z > 1100) continue;
    const i = Math.abs((r*31 + q*17) % 997); BE.face(c, x, y + Math.sin(X.t*3 + i)*6, .7, X.t, i, {k:0, glow:z > 1 ? .3 : 0}); }
  c.restore();
  const n = Math.round(lerp(1, 300, ease(prog(gt, 41.0, 42.6))));
  c.save(); c.translate(540, 360); box(c, -420, -110, 840, 220, '#FFF4D6', 12, 30); text(c, `${n},000,000+`, 0, 6, 110, {font:FONT_T, weight:400, color:'#1C7ED6'}); c.restore();
}, s => [[.1, 'whoosh', .35], [1.2, 'tick', .25]]);

// ================================================================= 34 — "One giant, blue-eyed family." (a giant family photo, flash!)
T('be_family', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 200, 1.4, 0], [s.d, 0, 160, .98, 0]], lt), fl = 43.55;
  SET.hill(c, X.t, cam, {main:c => {
    for (let row = 0; row < 4; row++){ const n = 7 + row*2, y = 1260 + row*130, sc = .5 + row*.1;
      for (let i = 0; i < n; i++){ const x = 540 + (i - (n - 1)/2)*(150 + row*20); const keys = ['dad', 'mom', 'toddler', 'sci1', 'nurse'];
        if (row === 3 && Math.abs(x - 540) < 120) continue;
        const sp = BE.SP[keys[(i + row) % keys.length]];
        S.g(c, sp, x, y + 120, sc, s, lt, X, [[0, gt > fl ? 'happy' : (i % 2 ? 'wow' : 'neutral'), (i + row) % 3 ? 'wave|down' : 'cheer|cheer', [0, 0]]], {seed:i + row*9, p:{eyeK:0, extra:null, skinTone:BE.toneOf(i*2 + row*3 + (i >> 1))}}); } }
    S.mFdoc(c, 540, 1760, 1.0, s, lt, X, [[0, 'happy', 'thumb|wave', [0, 0]]]);
  }});
  P.flash(c, 540, 960, prog(gt, fl, fl + .3));
  // photo frame edges
  c.save(); c.lineWidth = 40; c.strokeStyle = '#FFFFFF'; c.strokeRect(20, 20, W - 40, H - 40); c.lineWidth = 8; c.strokeStyle = OL; c.strokeRect(40, 40, W - 80, H - 80); c.restore();
  P.cbanner(c, 'ONE BIG FAMILY', 540, 300, prog(gt, 43.1, 43.35), {size:100, color:'#1C7ED6'});
}, s => [[.63, 'snap', .5]]);

// ================================================================= 35 — "So her dad relaxed." (he flops onto the couch with her; Mauricio pats his shoulder)
T('be_relax', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, -200, 300, 1.35, 0], [s.d, -260, 330, 1.45, -.01]], lt), flop = 45.2;
  const fk = ease(prog(gt, 44.7, flop));
  SET.home(c, X.t, cam, {couchX:-330, main:c => {
    const dy = lerp(1640, 1500, fk), sq = gt > flop ? Math.sin((gt - flop)*18)*.06*Math.exp(-(gt - flop)*4) : 0;
    c.save(); c.translate(-330, dy); c.scale(1 + sq, 1 - sq); c.translate(330, -dy);
    S.dad(c, -330, dy, 1.0, s, lt, X, [[0, 'nervous', 'down|down', [0, 0]], [flop, 'happy', 'out|out', [0, -.2]]], {seed:6});
    c.restore();
    S.kid(c, -150, 1520, .62, s, lt, X, [[0, 'talk', 'cheer|down']], {hat:false});
    S.mFdoc(c, 180, 1760, 1.05, s, lt, X, [[0, 'talk', 'down|pat', [-.7, -.2]], [45.4, 'happy', 'thumb|pat', [-.7, -.2]]], {p:{flip:true}});
  }});
  if (gt > flop){ const k = prog(gt, flop, flop + .6); text(c, 'PHEW!', 260, 900 - k*60, 110, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:16, rot:-.08, scale:easeBack(k), alpha:1 - prog(gt, flop + .5, flop + .65)}); }
}, s => [[.6, 'thud', .3]]);

// ================================================================= 36 — "Blue or brown," (two photos: the newborn with blue eyes, the one-year-old with brown)
T('be_vs', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 0, 0, 1.0, 0], [s.d, 0, 0, 1.08, .01]], lt);
  SET.paper(c, X.t, cam, {col:'#FFF0F6', ray:'rgba(255,143,177,.22)', main:c => {
    P.photo(c, 285, 820, 1.22, X.t, {rot:-.06, bg:'#D0EBFF', label:'BLUE', draw:(c, t) => BE.baby(c, 0, 240, .78, t, {expr:'wow', k:0, glow:.5})});
    P.photo(c, 800, 820, 1.22, X.t, {rot:.06, bg:'#FFE8CC', label:'BROWN', draw:(c, t) => CAST.ball(c, BE.SP.toddler, 0, 520, 1.15, {t, expr:'wow', eyeK:1, armL:[.2, 0, 'fist'], armR:[.2, 0, 'fist']})});
    const hk = pop(gt, 46.1, .25); if (hk > 0){ const hb = 1 + Math.sin(X.t*8)*.06; c.save(); c.translate(540, 1420); c.scale(hk*hb*2.6, hk*hb*2.6); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 3; MAU.heart(c, 0, 0, 40); c.fill(); c.stroke(); c.restore(); }
  }});
}, s => [[.25, 'heart', .35]]);

// ================================================================= 37 — "same amazing baby." (group hug, hearts; Mauricio gives a thumbs up)
T('be_hug', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 40, 300, 1.4, 0], [s.d, 40, 260, 1.5, .02]], lt);
  SET.home(c, X.t, cam, {couch:false, main:c => {
    S.mom(c, 360, 1680, 1.0, s, lt, X, [[0, 'happy', 'hug|hug', [.4, .2]]], {seed:3});
    S.dad(c, 720, 1680, 1.05, s, lt, X, [[0, 'happy', 'hug|hug', [-.4, .2]]], {seed:6});
    S.kid(c, 540, 1560, .7, s, lt, X, [[0, 'laugh', 'up|up']], {hat:false});
    S.mFdoc(c, 1000, 1760, .95, s, lt, X, [[0, 'happy', 'down|thumb', [-.6, -.2]], [47.4, 'love', 'down|thumb', [-.6, -.2]]], {p:{flip:true}});
  }});
  for (let i = 0; i < 7; i++){ const u = (X.t*.5 + i/7) % 1; c.save(); c.globalAlpha = 1 - u; c.fillStyle = ['#FF6B9A', '#FF8FB1', '#E64980'][i % 3]; c.strokeStyle = OL; c.lineWidth = 4; MAU.heart(c, 300 + i*80 + Math.sin(u*6 + i)*30, 1100 - u*500, 30); c.fill(); c.stroke(); c.restore(); }
}, s => [[.2, 'heart', .3]]);

// ================================================================= 38 — "Now you know," (Mauricio winks at you)
T('be_know', (c, lt, s, X) => {
  const gt = s.s + lt, cam = camAt([[0, 120, 160, 1.45], [s.d, 120, 150, 1.55, .02]], lt);
  S.frame(c, s, lt, X, [48.02], () => {
    SET.home(c, X.t, cam, {couch:false});
    S.mBdoc(c, 540, 1080, 1.1, s, lt, X, [[0, 'wink', 'pointCam', [0, 0]]]);
  }, {punch:.08});
}, s => [[.06, 'pop', .35]]);

// ================================================================= 39 — "but I'll never forget the day" (he looks at her newborn photo; the camera dives into it)
T('be_forget', (c, lt, s, X) => {
  const gt = s.s + lt, zk = ease(prog(gt, 49.1, 49.86));
  const PH = [540, 1560];
  const cam = {x:lerp(0, PH[0] - 540, zk), y:lerp(220, PH[1] - 960, zk), z:lerp(1.3, 3.6, zk), r:lerp(.01, 0, zk)};
  SET.home(c, X.t, cam, {couch:false, main:c => {
    S.mFdoc(c, 540, 1800, 1.2, s, lt, X, [[0, 'happy', 'hold2|hold2', [0, .6]], [49.2, 'love', 'hold2|hold2', [0, .6]]], {p:{hold:(cc, {AL, AR}) => P.photo(cc, (AL.hx + AR.hx)/2, AL.hy + 60, .5, X.t, {rot:.02, bg:'#C9F2E6', draw:(c2, t) => { BE.baby(c2, 0, 250, .82, t, {expr:'neutral', blink:true, k:0}); }})}});
  }});
}, s => [[.6, 'twinkle', .3]]);

// ================================================================= 40 — the loop: the crib a breath before the first frame (her eyes still closed)
T('be_loop', (c, lt, s, X) => S.hook(c, lt, s, X, lt - s.d), s => [[.02, 'whoosh', .25]]);
})();
