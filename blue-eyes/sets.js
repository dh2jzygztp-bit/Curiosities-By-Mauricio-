'use strict';
// =====================================================================
//  BLUE EYES — 2.5D sets, each in parallax layers (NP.layer). No blur.
//  Every set keeps something alive (clouds, birds, balloons, a mobile, a nurse walking
//  past, a sleeping cat, fish, dust in sunbeams, floating fibres, sparks, mammoths).
//    hospital — maternity room: big window onto the city, balloons, "WELCOME BABY" garland,
//               the crib under a sunbeam (floor at y ~ 1620). o.main(c) draws in the main layer
//    home     — living room on her first birthday: bunting, balloons, couch, framed baby photo,
//               window with a swaying tree, sleeping cat (floor at y ~ 1640)
//    clinic   — Doctor Mauricio's office: eye chart, eye poster, desk with the red phone (desk top y ~ 1450)
//    inside   — inside the iris: drifting stroma fibres over the dark pigment layer (o.mel 0..1 brown granules)
//    paper    — Comandante paper backdrop for graphics
//    hill     — a meadow under a huge blue sky (sunbeams, kites, birds)
//    camp     — prehistoric camp at sunset: cave, fire, hide tents, mammoths far away (ground y ~ 1600)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade, P} = NP;
const L = (c, cam, f, fn) => NP.layer(c, cam, f, fn);
const SET = NP.SET = {};
const BE = window.BE, mix = BE.mix;

function cloud(c, x, y, s, col = '#FFFFFF', ol = 'rgba(120,150,190,.5)'){
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = ol; c.lineWidth = 6;
  c.beginPath(); for (const [dx, dy, r] of [[0, 0, 60], [64, -30, 74], [146, -6, 62], [80, 20, 64], [-50, 18, 44]]){ c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); } c.fill(); c.stroke(); c.fill(); c.restore();
}
function clouds(c, t, list, col, ol){ for (const [x, y, s, sp] of list){ const xx = ((x + t*sp) % 3000 + 3000) % 3000 - 1000; cloud(c, xx, y, s, col, ol); } }
SET.cloud = cloud;
function roundTree(c, x, y, s, col, t){
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t*1.1 + x*.01)*6;
  poly(c, [[-18, 0], [-12, -190], [12, -190], [20, 0]], '#7A4E2D', 6);
  c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath();
  for (const [dx, dy, r] of [[0, -270, 120], [-100, -215, 86], [100, -215, 90], [-56, -330, 86], [60, -330, 90]]){ c.moveTo(dx + sw + r, dy); c.arc(dx + sw, dy, r, 0, TAU); }
  c.fill(); c.stroke(); c.fill();
  c.fillStyle = shade(col, 1.18); for (const [dx, dy, r] of [[-34, -320, 34], [64, -262, 26], [-90, -230, 22]]){ c.beginPath(); c.arc(dx + sw, dy, r, 0, TAU); c.fill(); }
  c.restore();
}
SET.roundTree = roundTree;
function birds(c, t, n, y0, sp = 90, seed = 0){ for (let i = 0; i < n; i++){ const bx = ((t*sp + i*700 + seed*300) % 2400) - 700, by = y0 + i*90 + Math.sin(t*2 + i)*24; NP.bird(c, bx, by, .3, t + i, '#3B3F4A'); } }
function window_(c, t, x, y, w, h, o = {}){
  // outdoor view
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  fillAll(c, grad(c, 0, y, 0, y + h, [[0, o.sky0 || '#4DA8EE'], [1, o.sky1 || '#CDEBFF']]));
  clouds(c, t, [[x, y + 90, .8, 30], [x + 700, y + 200, .6, 22], [x + 1500, y + 60, .7, 26]]);
  if (o.city){ const R = rng(4); for (let i = 0; i < 12; i++){ const bw = 70 + R()*90, bh = 140 + R()*300, bx = x - 40 + i*(w/9); box(c, bx, y + h - bh, bw, bh + 10, ['#9AB4D6', '#B6C8E2', '#88A2C8'][i % 3], 5, 4);
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let yy = y + h - bh + 20; yy < y + h - 20; yy += 46) for (let xx = bx + 14; xx < bx + bw - 20; xx += 30) c.fillRect(xx, yy, 14, 22); } }
  if (o.tree){ c.fillStyle = '#7ACC63'; c.fillRect(x, y + h - 120, w, 140); roundTree(c, x + w*.3, y + h - 40, .9, '#3E8E41', t); roundTree(c, x + w*.8, y + h - 20, .7, '#4FAF50', t + 1); }
  birds(c, t, 2, y + 120, 70);
  c.restore();
  box(c, x, y, w, h, null, 12, 0);
  line(c, [[x + w/2, y], [x + w/2, y + h]], 12); line(c, [[x, y + h*.45], [x + w, y + h*.45]], 12);
  box(c, x - 30, y + h, w + 60, 34, '#FFFFFF', 8, 8);
}
function motesIn(c, t, x, y, w, h, n, seed){ NP.motes(c, t, x, y, w, h, n, 'rgba(255,248,215,.85)', seed); }

// ---------------------------------------------------------------- HOSPITAL (maternity room)
SET.hospital = function(c, t, cam, o = {}){
  L(c, cam, .25, c => {
    fillAll(c, '#C9F2E6');
    c.fillStyle = 'rgba(255,255,255,.45)'; for (let x = -900; x < 2100; x += 140) c.fillRect(x, -800, 56, 2400);
    box(c, -1200, 1180, 3600, 60, '#FFFFFF', 8, 0);
    window_(c, t, 120, 280, 840, 720, {city:true});
    // curtains
    for (const sx of [80, 1000]){ const fl = Math.sin(t*1.2 + sx)*10; c.beginPath(); c.moveTo(sx - 70, 240); c.lineTo(sx + 70, 240); c.quadraticCurveTo(sx + (sx < 500 ? 40 : -40) + fl, 700, sx + 60, 1100); c.lineTo(sx - 60, 1100); c.quadraticCurveTo(sx - 30 + fl, 700, sx - 70, 240); c.closePath(); c.fillStyle = '#FFB3C7'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
    box(c, -60, 222, 1200, 24, '#C68B4E', 7, 10);
    // wall clock + stork picture
    dot(c, -330, 420, 90, '#FFFFFF', 8); line(c, [[-330, 420], [-330 + Math.sin(t*.5)*60, 420 - Math.cos(t*.5)*60]], 7); line(c, [[-330, 420], [-330 + Math.sin(t*6)*74, 420 - Math.cos(t*6)*74]], 4, '#E03131');
    box(c, 1250, 360, 260, 300, '#FFF4D6', 8, 10); c.save(); c.translate(1380, 520); c.rotate(Math.sin(t*1.5)*.05); BE.baby(c, 0, 80, .32, t, {expr:'happy', blanket:'#A5D8FF', skin:BE.SKIN.poster}); c.restore();
  });
  // midground: garland, balloons, door with nurse walking past, monitor
  L(c, cam, .55, c => {
    P.bunting(c, 60, 1020, 140, 60, t, ['#FF8FB1', '#74C0FC', '#FFE066', '#B2F2BB'], 'WELCOME BABY');
    // doorway with a round window; a nurse walks by
    box(c, -560, 520, 360, 680, '#E7F5FF', 8, 8); dot(c, -380, 700, 80, '#A5D8FF', 7);
    c.save(); c.beginPath(); c.arc(-380, 700, 76, 0, TAU); c.clip(); const nx = ((t*160) % 900) - 830;
    CAST.ball(c, BE.SP.nurse, nx, 1000, .62, {t, expr:'happy', walk:t*9, armL:[.3, -.2, 'open'], armR:[.3, -.2, 'open'], eyeK:1}); c.restore();
    box(c, -260, 820, 30, 90, '#ADB5BD', 6, 8);
    // heart monitor on a stand
    line(c, [[1230, 1180], [1230, 760]], 12); box(c, 1110, 620, 240, 170, '#1C2B3A', 8, 16);
    c.save(); c.beginPath(); c.rect(1124, 634, 212, 142); c.clip(); c.strokeStyle = '#69DB7C'; c.lineWidth = 5; c.beginPath();
    for (let i = 0; i <= 60; i++){ const xx = 1124 + i*3.6, ph = (i/60 + t*.8) % 1, yy = 705 - (ph > .45 && ph < .5 ? 50 : ph > .5 && ph < .55 ? -36 : 0); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore();
    P.balloon(c, 1040, 360, 1.0, t, '#FF8FB1', 0); P.balloon(c, 1140, 300, .9, t, '#74C0FC', 2); P.balloon(c, -40, 380, .9, t, '#FFE066', 4);
    motesIn(c, t, 200, 400, 800, 1000, 30, 3);
  });
  // floor + main
  L(c, cam, 1, c => {
    c.fillStyle = '#F1F3F5'; c.fillRect(-1600, 1240, 4400, 1800); line(c, [[-1600, 1240], [2800, 1240]], 8);
    for (let x = -1600; x < 2800; x += 160){ line(c, [[x, 1240], [x - (x - 540)*.9, 2400]], 3, 'rgba(0,0,0,.08)'); }
    for (let y = 1320; y < 2400; y += 120) line(c, [[-1600, y], [2800, y]], 3, 'rgba(0,0,0,.08)');
    // the sunbeam through the window onto the crib
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,240,190,.18)'; c.beginPath(); c.moveTo(150, 300); c.lineTo(930, 300); c.lineTo(1100, 1800); c.lineTo(160, 1800); c.closePath(); c.fill(); c.restore();
    if (o.main) o.main(c);
  });
  if (o.fg !== false) L(c, cam, 1.35, c => {
    // flower bouquet (bottom right) and a teddy (bottom left)
    c.save(); c.translate(1020, 2130); for (let i = 0; i < 6; i++){ const a = -1.2 + i*.48, sw = Math.sin(t*1.4 + i)*.04; line(c, [[0, 0], [Math.cos(a + sw)*220, -250 + Math.sin(a)*40]], 10, '#2F9E44'); dot(c, Math.cos(a + sw)*220, -250 + Math.sin(a)*40, 46, ['#FF8FB1', '#FFE066', '#FFFFFF', '#B197FC', '#FF6B6B', '#74C0FC'][i], 7); dot(c, Math.cos(a + sw)*220, -250 + Math.sin(a)*40, 14, '#F59F00', 0); }
    box(c, -90, -40, 180, 220, '#74C0FC', 8, 20); c.restore();
    c.save(); c.translate(40, 2160); dot(c, 0, -150, 110, '#C68B4E', 8); dot(c, -80, -240, 40, '#C68B4E', 7); dot(c, 80, -240, 40, '#C68B4E', 7); dot(c, -36, -170, 12, OL, 0); dot(c, 36, -170, 12, OL, 0); dot(c, 0, -130, 30, '#F1D7BC', 6); c.restore();
  });
};

// ---------------------------------------------------------------- HOME (first birthday)
SET.home = function(c, t, cam, o = {}){
  L(c, cam, .25, c => {
    fillAll(c, '#FFE8CC');
    for (let x = -1000; x < 2200; x += 120){ c.fillStyle = 'rgba(255,170,120,.22)'; c.fillRect(x, -800, 48, 2100); }
    box(c, -1200, 1220, 3600, 50, '#C68B4E', 8, 0);
    window_(c, t, 640, 330, 520, 600, {tree:true, sky0:'#5AB0F0'});
    for (const sx of [610, 1190]){ c.beginPath(); c.moveTo(sx - 50, 300); c.lineTo(sx + 50, 300); c.lineTo(sx + 40 + Math.sin(t + sx)*8, 1000); c.lineTo(sx - 40, 1000); c.closePath(); c.fillStyle = '#4DABF7'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
    // frames on the wall (the baby photo is the big one)
    P.photo(c, -170, 560, .9, t, {rot:.03, bg:'#FFE3EC', draw:(c, t) => BE.baby(c, 0, 230, .78, t, {expr:'wow', k:0, glow:.2})});
    P.photo(c, 230, 460, .5, t, {rot:-.06, bg:'#D3F9D8', draw:(c, t) => { roundTree(c, 0, 180, .8, '#40C057', t); }});
    P.photo(c, 280, 790, .45, t, {rot:.05, bg:'#FFF3BF', draw:(c, t) => { dot(c, 0, -40, 90, '#FFD43B', 6); }});
  });
  L(c, cam, .55, c => {
    P.bunting(c, -300, 1300, 150, 70, t, ['#FF6B6B', '#FFD43B', '#4DABF7', '#69DB7C', '#B197FC'], 'HAPPY BIRTHDAY');
    P.balloon(c, -120, 200, 1.0, t, '#FF6B6B', 1); P.balloon(c, 1260, 260, 1.0, t, '#4DABF7', 3); P.balloon(c, 1130, 200, .85, t, '#FFD43B', 5); P.balloon(c, -240, 300, .8, t, '#B197FC', 7);
    // lamp
    line(c, [[1380, 1230], [1380, 760]], 12); poly(c, [[1290, 760], [1470, 760], [1420, 620], [1340, 620]], '#FFD43B', 8);
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 1380, 780, 260, 'rgba(255,220,130,.35)'); c.restore();
    motesIn(c, t, 600, 350, 600, 900, 24, 8);
  });
  L(c, cam, 1, c => {
    c.fillStyle = '#E8B04B'; c.fillRect(-1600, 1270, 4400, 1800); line(c, [[-1600, 1270], [2800, 1270]], 8);
    for (let y = 1330; y < 2600; y += 70) line(c, [[-1600, y], [2800, y]], 3, 'rgba(120,70,20,.25)');
    c.beginPath(); c.ellipse(540, 1820, 760, 200, 0, 0, TAU); c.fillStyle = '#5C7CFA'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    c.beginPath(); c.ellipse(540, 1820, 600, 150, 0, 0, TAU); c.lineWidth = 8; c.strokeStyle = '#FFD43B'; c.stroke();
    // couch (left) with a sleeping cat
    if (o.couch !== false){ c.save(); c.translate(o.couchX ?? -330, 1560);
      box(c, -330, -330, 660, 230, '#E8590C', 8, 40); box(c, -360, -150, 720, 170, '#FF922B', 8, 30); box(c, -400, -260, 90, 290, '#E8590C', 8, 30); box(c, 310, -260, 90, 290, '#E8590C', 8, 30);
      box(c, -300, 20, 30, 60, '#5C3D2E', 6, 6); box(c, 270, 20, 30, 60, '#5C3D2E', 6, 6);
      const br = Math.sin(t*2)*4; c.beginPath(); c.ellipse(170, -186 - br*.3, 110, 54 + br, 0, 0, TAU); c.fillStyle = '#495057'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); dot(c, 260, -210, 44, '#495057', 7);
      poly(c, [[236, -244], [250, -290], [270, -250]], '#495057', 5); poly(c, [[272, -246], [292, -286], [300, -238]], '#495057', 5); line(c, [[244, -206], [262, -204]], 4); line(c, [[276, -206], [292, -206]], 4);
      if ((t % 3) < 1.6) text(c, 'z', 330 + ((t % 3)*20), -300 - (t % 3)*40, 40, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:6});
      c.restore(); }
    // toys
    box(c, 980, 1700, 90, 90, '#FF6B6B', 7, 8); text(c, 'A', 1025, 1748, 56, {font:FONT_T, weight:400, color:'#FFFFFF'}); box(c, 1050, 1760, 80, 80, '#4DABF7', 7, 8); text(c, 'B', 1090, 1803, 50, {font:FONT_T, weight:400, color:'#FFFFFF'});
    if (o.main) o.main(c);
  });
  if (o.fg) L(c, cam, 1.35, c => { c.save(); c.translate(-40, 2140); for (let i = 0; i < 4; i++){ const a = -1.3 + i*.35 + Math.sin(t + i)*.05; line(c, [[0, 0], [Math.cos(a)*260, Math.sin(a)*300]], 18, OL); line(c, [[0, 0], [Math.cos(a)*260, Math.sin(a)*300]], 10, '#2F9E44'); } box(c, -100, -40, 200, 200, '#C2255C', 8, 20); c.restore(); });
};

// ---------------------------------------------------------------- CLINIC (Doctor Mauricio's office)
SET.clinic = function(c, t, cam, o = {}){
  L(c, cam, .25, c => {
    fillAll(c, '#D0EBFF');
    c.fillStyle = 'rgba(255,255,255,.4)'; for (let y = -600; y < 1300; y += 110) c.fillRect(-1200, y, 3600, 8);
    box(c, -1200, 1250, 3600, 40, '#FFFFFF', 8, 0);
    window_(c, t, 660, 300, 480, 560, {city:true, sky0:'#3D9BE9'});
    // eye chart
    box(c, -140, 280, 380, 560, '#FFFFFF', 9, 12);
    [['E', 150], ['F P', 96], ['T O Z', 70], ['L P E D', 54], ['P E C F D', 40], ['E D F C Z P', 30]].forEach(([s, sz], i) => text(c, s, 50, 360 + i*80 + (i > 2 ? -(i - 2)*14 : 0), sz, {font:FONT_T, weight:400, color:i === 5 ? '#E03131' : OL}));
    // eye poster
    box(c, 300, 960, 330, 260, '#FFF9DB', 8, 10); P.eyeSection(c, 450, 1090, .3, t, {k:0});
    text(c, 'THE EYE', 465, 990, 34, {font:FONT_T, weight:400, color:'#E03131'});
    // diploma
    box(c, 1240, 380, 260, 200, '#FFF4D6', 8, 6); text(c, 'M.D.', 1370, 470, 56, {font:FONT_T, weight:400, color:'#C68B4E'}); dot(c, 1440, 540, 22, '#E03131', 5);
  });
  L(c, cam, .55, c => {
    // bookshelf + fish tank
    box(c, -560, 420, 360, 820, '#A0703C', 8, 8);
    for (let k = 0; k < 4; k++){ const sy = 520 + k*190; box(c, -560, sy + 120, 360, 22, '#7A4A2A', 6, 4); for (let b = 0; b < 6; b++) box(c, -540 + b*54, sy + 6 + (b % 3)*10, 44, 114 - (b % 3)*10, ['#E03131', '#4DABF7', '#FFD43B', '#69DB7C', '#B197FC', '#FF922B'][(b + k) % 6], 5, 4); }
    box(c, 1180, 860, 380, 250, '#A5D8FF', 8, 12);
    c.save(); c.beginPath(); c.rect(1184, 864, 372, 242); c.clip(); c.fillStyle = '#74C0FC'; c.fillRect(1180, 900, 380, 220);
    for (let i = 0; i < 3; i++){ const fx = 1180 + ((t*(60 + i*20) + i*120) % 440) - 30, fy = 960 + i*40 + Math.sin(t*2 + i)*12; c.save(); c.translate(fx, fy); c.beginPath(); c.ellipse(0, 0, 30, 18, 0, 0, TAU); c.fillStyle = ['#FF922B', '#FFD43B', '#FF6B6B'][i]; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); poly(c, [[-26, 0], [-50, -16], [-50, 16]], ['#FF922B', '#FFD43B', '#FF6B6B'][i], 5); dot(c, 14, -4, 4, OL, 0); c.restore(); }
    for (let i = 0; i < 8; i++){ const u = (t*.5 + i/8) % 1; dot(c, 1240 + i*40, 1100 - u*220, 6, 'rgba(255,255,255,.8)', 0); }
    c.restore();
    box(c, 1160, 1110, 420, 140, '#5C3D2E', 8, 6);
    // plant
    c.save(); c.translate(-80, 1240); for (let i = 0; i < 7; i++){ const a = -2.6 + i*.36 + Math.sin(t*1.2 + i)*.05; c.save(); c.rotate(a + Math.PI/2); c.beginPath(); c.ellipse(0, -150, 40, 150, 0, 0, TAU); c.fillStyle = '#2F9E44'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); } box(c, -80, -40, 160, 140, '#E8590C', 8, 14); c.restore();
  });
  L(c, cam, 1, c => {
    c.fillStyle = '#E9ECEF'; c.fillRect(-1600, 1290, 4400, 1800); line(c, [[-1600, 1290], [2800, 1290]], 8);
    for (let x = -1600; x < 2800; x += 140) line(c, [[x, 1290], [x + (x - 540)*.6, 2400]], 3, 'rgba(0,0,0,.08)');
    if (o.behind) o.behind(c);
    // desk
    if (o.desk !== false){ box(c, -260, 1450, 1600, 60, '#8C5A3C', 9, 10); box(c, -200, 1510, 1480, 900, '#A0703C', 9, 6);
      for (let k = 0; k < 2; k++){ box(c, 900, 1560 + k*180, 300, 150, '#B5835A', 7, 8); dot(c, 1050, 1635 + k*180, 12, '#FFD43B', 4); }
      // computer showing an eye
      box(c, 760, 1110, 380, 280, '#343A40', 8, 18); box(c, 780, 1130, 340, 230, '#0B1620', 0, 8); BE.bigEye(c, 950, 1245, 62, t, {k:0, look:[Math.sin(t*.7)*.6, 0]}); box(c, 920, 1390, 60, 60, '#495057', 6, 4);
      // pen cup + papers
      box(c, -120, 1350, 90, 100, '#4DABF7', 7, 10); line(c, [[-90, 1350], [-110, 1290]], 8, '#E03131'); line(c, [[-60, 1350], [-50, 1280]], 8, '#FFD43B');
      c.save(); c.translate(160, 1430); c.rotate(-.05); box(c, -100, -20, 200, 30, '#FFFFFF', 6, 4); c.restore(); }
    if (o.main) o.main(c);
  });
};

// ---------------------------------------------------------------- INSIDE THE IRIS (macro, portrait)
// o.mel 0..1 (how many melanin granules), o.dark 0..1 (pigment layer emphasis), o.main
SET.inside = function(c, t, cam, o = {}){
  const mel = o.mel || 0;
  L(c, cam, .1, c => {
    fillAll(c, grad(c, 0, -900, 0, 2600, [[0, '#BDE8FF'], [.38, mix('#6EC1F2', '#C89A6A', mel)], [.62, mix('#2D6FB0', '#7A4A22', mel)], [.78, '#2A1638'], [1, '#12081C']]));
    // light pouring in from the surface above
    NP.beams(c, t, -200, -500, .22, 9, 2000, 'rgba(255,255,255,.12)');
  });
  // far fibres
  const fibres = (f, n, col, w, seed, amp) => L(c, cam, f, c => {
    const R = rng(seed);
    for (let i = 0; i < n; i++){ const y0 = -500 + R()*2000, ph = R()*TAU, x0 = -900 + R()*400;
      c.beginPath(); for (let k = 0; k <= 14; k++){ const xx = x0 + k*230, yy = y0 + Math.sin(k*.9 + ph + t*.5)*amp + k*(R() - .5)*6; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
      c.lineWidth = w + 10; c.strokeStyle = 'rgba(10,30,60,.35)'; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  });
  fibres(.3, 16, 'rgba(225,245,255,.45)', 18, 4, 60);
  // the dark pigment layer at the back (bottom of frame), cobblestone cells
  L(c, cam, .6, c => {
    c.fillStyle = '#21102E'; c.beginPath(); c.moveTo(-1600, 1640); for (let x = -1600; x <= 2800; x += 100) c.lineTo(x, 1640 + Math.sin(x*.01 + t*.6)*24); c.lineTo(2800, 3200); c.lineTo(-1600, 3200); c.closePath(); c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
    const R = rng(12); for (let row = 0; row < 4; row++) for (let i = 0; i < 26; i++){ const cx = -1500 + i*170 + (row % 2)*85, cy = 1730 + row*140 + Math.sin(i + t)*6;
      c.beginPath(); c.ellipse(cx, cy, 78, 60, 0, 0, TAU); c.fillStyle = mix('#3B1F4E', '#170A22', R()); c.fill(); c.lineWidth = 6; c.strokeStyle = '#0B0410'; c.stroke(); dot(c, cx - 10, cy - 8, 16, '#4E2A66', 0); }
    if (o.dark){ c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 540, 1700, 700, `rgba(160,60,200,${.25*o.dark})`); c.restore(); }
  });
  fibres(.75, 10, 'rgba(240,250,255,.6)', 30, 9, 80);
  // melanin granules drifting in the stroma
  L(c, cam, .85, c => {
    const R = rng(31), n = Math.round(6 + mel*120);
    for (let i = 0; i < n; i++){ const x = -700 + R()*2500, y = ((R()*1700 + Math.sin(t*.7 + i)*30 + t*(6 + R()*10)) % 1700) - 200;
      P.granule(c, x, y, 12 + R()*14, t, i); }
    NP.motes(c, t, -400, -300, 1900, 1900, 40, 'rgba(255,255,255,.6)', 6);
  });
  L(c, cam, 1, c => { if (o.main) o.main(c); });
  if (o.fg !== false) fibres(1.4, 4, 'rgba(255,255,255,.35)', 60, 21, 100);
};

// ---------------------------------------------------------------- PAPER (graphics)
SET.paper = function(c, t, cam, o = {}){
  L(c, cam, .2, c => {
    fillAll(c, o.col || '#FFF4D6');
    c.save(); c.translate(540, 900); c.rotate(t*.08); for (let k = 0; k < 16; k++){ c.rotate(TAU/16); c.fillStyle = k % 2 ? (o.ray || 'rgba(255,214,120,.22)') : 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-180, -2000); c.lineTo(180, -2000); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = 'rgba(215,38,30,.08)'; for (let y = -400; y < 2400; y += 46) for (let x = -400; x < 1500; x += 46){ const d = Math.min(Math.abs(x - 540), 900)/900; if ((x + y) % 92 === 0){ c.beginPath(); c.arc(x, y, 4 + d*6, 0, TAU); c.fill(); } }
  });
  L(c, cam, .5, c => {
    const R = rng(o.seed || 3); for (let i = 0; i < 12; i++){ const x = R()*1300 - 100, y = ((R()*2200 - t*(30 + R()*30)) % 2200 + 2200) % 2200 - 200, r = R()*TAU + t*.4;
      c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha = .4;
      if (i % 3 === 0){ c.fillStyle = '#74C0FC'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, 0, 0, 24); c.fill(); c.stroke(); }
      else if (i % 3 === 1){ BE.iris(c, 0, 0, 26, i % 2 ? 0 : 1); c.lineWidth = 4; c.strokeStyle = OL; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke(); }
      else { c.fillStyle = '#FFE14D'; c.strokeStyle = OL; c.lineWidth = 4; MAU.star(c, 0, 0, 22, 9, 5); c.fill(); c.stroke(); } c.restore(); }
    c.globalAlpha = 1;
  });
  if (o.main) L(c, cam, 1, o.main);
};

// ---------------------------------------------------------------- HILL (big blue sky)
SET.hill = function(c, t, cam, o = {}){
  L(c, cam, .05, c => {
    fillAll(c, grad(c, 0, -900, 0, 1300, [[0, '#1C7ED6'], [.55, '#4DABF7'], [1, '#D0EBFF']]));
    glow(c, 860, 240, 460, 'rgba(255,250,220,.7)'); dot(c, 860, 240, 90, '#FFF6C9', 6);
    clouds(c, t, [[0, 260, 1.2, 16], [900, 120, 1.5, 10], [1700, 420, 1.0, 20], [500, 560, .8, 13]]);
  });
  L(c, cam, .2, c => {
    c.fillStyle = '#A9E34B'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-1400, 1180); c.quadraticCurveTo(-500, 900, 200, 1060); c.quadraticCurveTo(800, 1180, 1500, 960); c.quadraticCurveTo(2100, 860, 2600, 1080); c.lineTo(2600, 1600); c.lineTo(-1400, 1600); c.closePath(); c.fill(); c.stroke();
    // little town far away
    for (let i = 0; i < 7; i++){ const hx = 200 + i*90; box(c, hx, 1010 - (i % 2)*20, 70, 60, ['#FFFFFF', '#FFE8CC', '#E7F5FF'][i % 3], 4, 2); poly(c, [[hx - 8, 1012 - (i % 2)*20], [hx + 35, 980 - (i % 2)*20], [hx + 78, 1012 - (i % 2)*20]], '#E03131', 4); }
    for (let i = 0; i < 9; i++){ const tx = -700 + i*330; c.fillStyle = '#5C940D'; c.beginPath(); c.arc(tx, 1080 + (i % 2)*30, 54, 0, TAU); c.fill(); c.stroke(); }
    birds(c, t, 3, 380, 80, 1);
  });
  L(c, cam, .5, c => {
    NP.kite(c, 240, 520, .9, t, '#FF6B6B', '#FFD43B', 0); NP.kite(c, 900, 700, .7, t, '#845EF7', '#FFFFFF', 2);
    c.fillStyle = '#82C91E'; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-1500, 1380); c.quadraticCurveTo(540, 1180, 2600, 1380); c.lineTo(2600, 2400); c.lineTo(-1500, 2400); c.closePath(); c.fill(); c.stroke();
    roundTree(c, 1180, 1320, 1.4, '#2F9E44', t);
  });
  L(c, cam, 1, c => {
    c.fillStyle = '#74B816'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-1600, 1600); c.quadraticCurveTo(540, 1480, 2800, 1600); c.lineTo(2800, 3000); c.lineTo(-1600, 3000); c.closePath(); c.fill(); c.stroke();
    const R = rng(4); for (let i = 0; i < 30; i++){ const fx = -800 + R()*2600, fy = 1620 + R()*700, sw = Math.sin(t*2 + i)*5; line(c, [[fx, fy], [fx + sw, fy - 40]], 5, '#2F9E44'); dot(c, fx + sw, fy - 44, 12, ['#FFFFFF', '#FFE066', '#FF8FB1', '#B197FC'][i % 4], 4); }
    if (o.main) o.main(c);
  });
};

// ---------------------------------------------------------------- CAMP (prehistoric, sunset)
SET.camp = function(c, t, cam, o = {}){
  L(c, cam, .05, c => {
    fillAll(c, grad(c, 0, -900, 0, 1300, [[0, '#5F3DC4'], [.45, '#F76707'], [1, '#FFD8A8']]));
    glow(c, 300, 820, 420, 'rgba(255,220,140,.8)'); dot(c, 300, 820, 110, '#FFE8A3', 6);
    clouds(c, t, [[0, 240, 1.1, 10], [1100, 420, 1.3, 7], [1800, 140, .9, 12]], '#FFC9A3', 'rgba(150,60,40,.5)');
    birds(c, t, 2, 300, 60, 2);
  });
  L(c, cam, .15, c => {
    c.fillStyle = '#7048E8'; c.strokeStyle = OL; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-1400, 1150); for (const [x, y] of [[-900, 640], [-500, 980], [-100, 560], [380, 1000], [760, 700], [1150, 980], [1600, 600], [2100, 1000], [2600, 800]]) c.lineTo(x, y); c.lineTo(2600, 1400); c.lineTo(-1400, 1400); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#F8F0FC'; for (const [x, y] of [[-900, 640], [-100, 560], [760, 700], [1600, 600]]){ c.beginPath(); c.moveTo(x - 80, y + 90); c.lineTo(x, y); c.lineTo(x + 80, y + 90); c.quadraticCurveTo(x, y + 60, x - 80, y + 90); c.fill(); c.stroke(); }
    c.fillStyle = '#9C6644'; c.beginPath(); c.moveTo(-1400, 1180); c.quadraticCurveTo(0, 1060, 1300, 1150); c.quadraticCurveTo(2000, 1200, 2600, 1120); c.lineTo(2600, 1500); c.lineTo(-1400, 1500); c.closePath(); c.fill(); c.stroke();
    const mx = ((t*30) % 2600) - 900; P.mammoth(c, mx, 1160, .32, t, 0); P.mammoth(c, mx - 260, 1170, .26, t, 2); P.mammoth(c, mx - 460, 1166, .22, t, 4);
  });
  L(c, cam, .45, c => {
    // the cave (left) with paintings
    c.fillStyle = '#8D6E63'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-900, 1400); c.quadraticCurveTo(-800, 300, -200, 380); c.quadraticCurveTo(160, 420, 140, 1400); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2B1A12'; c.beginPath(); c.moveTo(-600, 1400); c.quadraticCurveTo(-560, 760, -300, 760); c.quadraticCurveTo(-60, 760, -40, 1400); c.closePath(); c.fill(); c.stroke();
    c.save(); c.globalAlpha = .8; c.strokeStyle = '#E8590C'; c.lineWidth = 9; c.beginPath(); c.moveTo(-160, 560); c.quadraticCurveTo(-100, 500, -20, 560); c.moveTo(-140, 560); c.lineTo(-150, 610); c.moveTo(-40, 560); c.lineTo(-30, 610); c.stroke(); for (const [hx, hy] of [[-700, 600], [-620, 520]]){ c.fillStyle = '#F08C00'; c.beginPath(); c.ellipse(hx, hy, 26, 32, 0, 0, TAU); c.fill(); } c.restore();
    // hide tents (right)
    for (const [tx, ts, col] of [[880, 1.0, '#C9A06B'], [1260, .8, '#B5835A']]){ c.save(); c.translate(tx, 1380); c.scale(ts, ts); poly(c, [[-260, 0], [0, -460], [260, 0]], col, 8); poly(c, [[-60, 0], [0, -200], [60, 0]], '#4A2C1A', 6); line(c, [[-30, -500], [0, -440]], 10); line(c, [[30, -500], [0, -440]], 10); c.restore(); }
    // drying rack with hides
    line(c, [[420, 1380], [420, 1100]], 12, '#6E4321'); line(c, [[640, 1380], [640, 1100]], 12, '#6E4321'); line(c, [[400, 1120], [660, 1120]], 10, '#6E4321');
    c.save(); c.translate(530, 1124); c.rotate(Math.sin(t*1.5)*.04); poly(c, [[-80, 0], [80, 0], [70, 170], [-70, 170]], '#E8C9A8', 6); c.restore();
  });
  L(c, cam, 1, c => {
    c.fillStyle = '#B08968'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-1600, 1440); c.quadraticCurveTo(540, 1380, 2800, 1440); c.lineTo(2800, 3000); c.lineTo(-1600, 3000); c.closePath(); c.fill(); c.stroke();
    const R = rng(8); for (let i = 0; i < 26; i++){ const sx = -1000 + R()*3000, sy = 1500 + R()*900; c.beginPath(); c.ellipse(sx, sy, 30 + R()*30, 14 + R()*10, 0, 0, TAU); c.fillStyle = '#8D6E63'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); }
    if (o.fire !== false){ for (let i = 0; i < 10; i++){ const a = i*TAU/10; dot(c, (o.fireX ?? 540) + Math.cos(a)*150, 1700 + Math.sin(a)*46, 30, '#868E96', 6); } P.fire(c, o.fireX ?? 540, 1700, 1, t); }
    if (o.main) o.main(c);
  });
};
})();
