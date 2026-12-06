'use strict';
// =====================================================================
//  LAIKA — 2.5D sets, each drawn in parallax layers (NP.layer). No blur.
//  Every set keeps something alive: snow, steam, smoke, blinking panels,
//  passing trams, walking people, swinging lamps, twinkling stars.
//    bunker   — launch control bunker, window onto the pad (hook + loop + NOV 3)
//    pad      — Baikonur launch pad outside (dawn / night / day)
//    space    — stars, Earth, Moon
//    moscow   — snowy Moscow street, 1957 (day / night)
//    lab      — training lab: cages, centrifuge, panels
//    kremlin  — Khrushchev's office
//    shop     — the workshop where Sputnik 2 is rushed
//    flat     — the scientist's warm apartment
//    control  — mission control (TV, big orbit map, consoles)
//    cabin    — inside Laika's capsule
//    press    — 1998 press room
//    field    — Gagarin's landing field (1961)
//    roof     — Moscow rooftop at night (ending)
//    paper    — Comandante paper backdrop for graphics
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade, P} = NP;
const L = (c, cam, f, fn) => NP.layer(c, cam, f, fn);
const SET = NP.SET = {};

// ---------------------------------------------------------------- shared bits
function cloud(c, x, y, s, col = '#FFFFFF', ol = 'rgba(120,150,180,.55)'){
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = ol; c.lineWidth = 6;
  c.beginPath(); for (const [dx, dy, r] of [[0, 0, 60], [64, -30, 74], [146, -6, 62], [80, 20, 64], [-50, 18, 44]]){ c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); } c.fill(); c.stroke(); c.fill(); c.restore();
}
SET.cloud = cloud;
function clouds(c, t, list, col, ol){ for (const [x0, y, s, v] of list){ const x = ((x0 + t*v) % 2200 + 2200) % 2200 - 600; cloud(c, x, y, s, col, ol); } }
function stars(c, t, n, seed, x0, y0, w, h, a = 1){ const R = rng(seed); for (let i = 0; i < n; i++){ const x = x0 + R()*w, y = y0 + R()*h, r = 1.5 + R()*3.5, tw = .5 + .5*Math.sin(t*(2 + R()*3) + i);
  c.globalAlpha = a*(.45 + .55*tw); c.fillStyle = '#FFFFFF'; if (r > 4.2){ MAU.star(c, x, y, r*2.2, r*.7, 4); c.fill(); } else { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } } c.globalAlpha = 1; }
SET.stars = stars;
const SKY = {
  dawn:  [[0, '#2B2D5C'], [.45, '#7E4E8C'], [.75, '#F08A6B'], [1, '#FFD49A']],
  night: [[0, '#0B1030'], [.6, '#1D2A5C'], [1, '#3B4C84']],
  day:   [[0, '#5FA8E0'], [.7, '#A9D8F2'], [1, '#E8F5FA']],
};
// lattice tower
function lattice(c, x, y0, y1, w, col = '#C92A2A', col2 = '#F1F3F5'){
  const n = Math.max(2, Math.round((y0 - y1)/90)); for (let i = 0; i < n; i++){ const ya = y0 - i*(y0 - y1)/n, yb = y0 - (i + 1)*(y0 - y1)/n;
    box(c, x - w/2, yb, w, ya - yb, i % 2 ? col : col2, 0); line(c, [[x - w/2, ya], [x + w/2, yb]], 5); line(c, [[x + w/2, ya], [x - w/2, yb]], 5); line(c, [[x - w/2, yb], [x + w/2, yb]], 6); }
  line(c, [[x - w/2, y0], [x - w/2, y1]], 9); line(c, [[x + w/2, y0], [x + w/2, y1]], 9);
}
// searchlight beams (night) — additive, crisp edges
function beams(c, t, list){ c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y, a0, sp] of list){ const a = a0 + Math.sin(t*sp)*.25;
  c.fillStyle = grad(c, x, y, x + Math.cos(a)*1600, y + Math.sin(a)*1600, [[0, 'rgba(255,250,210,.35)'], [1, 'rgba(255,250,210,0)']]);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - .06)*1700, y + Math.sin(a - .06)*1700); c.lineTo(x + Math.cos(a + .06)*1700, y + Math.sin(a + .06)*1700); c.closePath(); c.fill(); } c.restore(); }
// onion-dome cathedral (St. Basil-ish), colourful
function cathedral(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -260, -160, 520, 160, '#C8553D', 7); for (let i = 0; i < 6; i++) box(c, -230 + i*80, -130, 36, 70, '#F4E3C1', 5, 18);
  const dome = (dx, base, w, col, col2, h) => { box(c, dx - w*.45, base - 60 - h*.3, w*.9, 60 + h*.3, '#E9D8B4', 6); for (let k = 0; k < 3; k++) box(c, dx - w*.3 + k*w*.22, base - 40 - h*.2, w*.14, 30, '#3A4A6B', 4, 4);
    const top = base - 60 - h*.3; c.beginPath(); c.moveTo(dx - w*.5, top); c.bezierCurveTo(dx - w*.75, top - h*.45, dx - w*.1, top - h*.7, dx, top - h); c.bezierCurveTo(dx + w*.1, top - h*.7, dx + w*.75, top - h*.45, dx + w*.5, top); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    c.save(); c.clip(); c.strokeStyle = col2; c.lineWidth = w*.12; for (let k = -3; k <= 3; k++){ c.beginPath(); c.moveTo(dx + k*w*.25 - w*.3, top + 10); c.quadraticCurveTo(dx + k*w*.12, top - h*.5, dx, top - h); c.stroke(); } c.restore();
    line(c, [[dx, top - h], [dx, top - h - 46]], 6, '#C9A227'); line(c, [[dx - 14, top - h - 30], [dx + 14, top - h - 30]], 5, '#C9A227'); };
  dome(-180, -160, 110, '#2F9E44', '#FFD43B', 150); dome(180, -160, 110, '#1971C2', '#F8F9FA', 160); dome(-80, -180, 120, '#E03131', '#F8F9FA', 190); dome(90, -180, 120, '#F59F00', '#2F9E44', 180);
  box(c, -40, -420, 80, 260, '#E9D8B4', 6); poly(c, [[-56, -420], [56, -420], [0, -620]], '#2F9E44', 6); line(c, [[0, -620], [0, -670]], 6, '#C9A227');
  dome(0, -300, 120, '#C2255C', '#FFD43B', 150);
  c.restore();
}
// Kremlin wall + tower with a red star
function kremlin(c, x, y, s, t, w = 1600){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -w/2, -170, w, 170, '#B5442E', 7); for (let k = -w/2; k < w/2; k += 56) poly(c, [[k + 8, -170], [k + 48, -170], [k + 48, -200], [k + 38, -192], [k + 28, -214], [k + 18, -192], [k + 8, -200]], '#B5442E', 5);
  box(c, -70, -520, 140, 520, '#C04A32', 7); for (let k = 0; k < 3; k++) box(c, -30, -460 + k*120, 60, 70, '#E9D8B4', 5, 10); dot(c, 0, -380, 44, '#FFFDF5', 6); line(c, [[0, -380], [0, -410]], 5); line(c, [[0, -380], [18, -370]], 5);
  poly(c, [[-80, -520], [80, -520], [0, -760]], '#2F6B4A', 7);
  glow(c, 0, -800, 90, `rgba(255,80,60,${.5 + .2*Math.sin(t*3)})`); c.fillStyle = '#E03131'; c.strokeStyle = OL; c.lineWidth = 5; MAU.star(c, 0, -800, 46, 19); c.fill(); c.stroke();
  c.restore();
}
// Stalinist apartment block with lit windows
function block(c, x, y, w, h, col, t, lit, seed){
  const R = rng(seed); box(c, x, y - h, w, h + 600, col, 7); poly(c, [[x - 14, y - h], [x + w + 14, y - h], [x + w - 10, y - h - 24], [x + 10, y - h - 24]], shade(col, .8), 6);
  const cols = Math.max(2, Math.floor(w/70)), rows = Math.floor(h/96);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++){ const on = R() < lit, wx = x + 22 + k*(w - 44)/cols, wy = y - h + 40 + r*96;
    box(c, wx, wy, (w - 44)/cols - 18, 56, on ? '#FFD98A' : '#5A6A86', 4, 3); if (on){ line(c, [[wx + ((w - 44)/cols - 18)/2, wy], [wx + ((w - 44)/cols - 18)/2, wy + 56]], 3, 'rgba(120,70,20,.4)'); } }
}
// tram (red + cream) moving; x = front
function tram(c, x, y, s, t, dir = 1){
  c.save(); c.translate(x, y); c.scale(s*dir, s);
  line(c, [[-60, -330], [10, -420], [80, -330]], 6);
  box(c, -420, -330, 520, 300, '#D7261E', 9, 30); box(c, -420, -150, 520, 120, '#F4E3C1', 0); box(c, -420, -330, 520, 300, null, 9, 30);
  for (let k = 0; k < 4; k++){ box(c, -390 + k*110, -300, 86, 110, '#9ED2F2', 6, 8); if (k % 2) dot(c, -347 + k*110, -244, 22, '#FFFFFF', 4); }
  box(c, 60, -300, 30, 230, '#9ED2F2', 6, 6); for (const wx of [-320, -40]){ dot(c, wx, -20, 36, '#3B3F4A', 7); dot(c, wx, -20, 12, '#ADB5BD', 4); }
  dot(c, 92, -90, 16, '#FFE8A0', 4);
  c.restore();
}
// lamp post
function lamp(c, x, y, h, t, on = 0){ line(c, [[x, y], [x, y - h]], 14, OL); line(c, [[x, y], [x, y - h]], 7, '#3B3F4A'); line(c, [[x, y - h], [x + 60, y - h - 20]], 10);
  box(c, x + 36, y - h - 26, 56, 40, '#2B2F38', 6, 6); dot(c, x + 64, y - h + 18, 16, on ? '#FFE8A0' : '#F8F9FA', 5); if (on) glow(c, x + 64, y - h + 30, 180, 'rgba(255,220,140,.45)'); }
// people walking across (ball guests). list: [who, x0, speed, scale, phase]
function walkers(c, t, list, y, o = {}){ for (const [who, x0, v, sc, ph] of list){ const span = o.span || 2200, x = ((x0 + t*v) % span + span) % span - 500;
  CAST.ball(c, who, x, y, sc, {t:t + ph, walk:t*7 + ph, flip:v < 0, expr:o.expr || (ph % 2 ? 'talk' : 'neutral'), armL:'down', armR:ph % 3 ? 'down' : 'hold', blink:((t + ph) % 3.7) > 3.58, look:[v < 0 ? -.4 : .4, 0], tilt:Math.sin(t*7 + ph)*.03}); } }
SET.walkers = walkers;
// console with dials, lights and an oscilloscope
function console1(c, x, y, w, t, seed = 1, o = {}){
  const R = rng(seed); poly(c, [[x, y], [x + w, y], [x + w - 20, y - 120], [x + 20, y - 120]], o.col || '#6B7F8E', 7); box(c, x - 10, y, w + 20, 240, shade(o.col || '#6B7F8E', .8), 7);
  for (let i = 0; i < Math.floor(w/44); i++){ const on = Math.sin(t*(3 + R()*4) + i*1.7) > (o.dim ? .6 : -.2); dot(c, x + 40 + i*44, y - 24, 10, on ? ['#FF6B6B', '#FFD43B', '#69DB7C', '#74C0FC'][i % 4] : '#2B2F38', 3); }
  for (let i = 0; i < 2; i++){ const gx = x + 60 + i*(w - 120), gy = y - 80; dot(c, gx, gy, 26, '#ECEFF3', 5); const a = Math.sin(t*(1.5 + i) + seed)*1.2 - Math.PI/2; line(c, [[gx, gy], [gx + Math.cos(a)*20, gy + Math.sin(a)*20]], 4, '#E03131'); }
  if (w > 220){ const sx = x + w/2 - 70; box(c, sx, y - 112, 140, 80, '#123524', 6, 10); c.strokeStyle = '#69DB7C'; c.lineWidth = 4; c.beginPath(); for (let k = 0; k <= 20; k++){ const px = sx + 10 + k*6, py = y - 72 + Math.sin(k*.9 + t*8 + seed)*(o.flat ? 2 : 22); k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
}
SET.console1 = console1;
// a hanging industrial lamp (swinging)
function hangLamp(c, x, y, len, t, col = '#2F5C4E', on = true, sw = 1){ const a = Math.sin(t*1.3 + x)*.05*sw; c.save(); c.translate(x, y); c.rotate(a); line(c, [[0, 0], [0, len]], 5); c.translate(0, len);
  c.beginPath(); c.moveTo(-70, 40); c.quadraticCurveTo(0, -50, 70, 40); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); if (on){ glow(c, 0, 50, 90, 'rgba(255,230,160,.8)'); dot(c, 0, 44, 16, '#FFF3BF', 4); } c.restore(); }

// ---------------------------------------------------------------- the pad scene (sky + horizon + rocket + tower), used outside AND in the bunker window
// o: sky ('dawn'|'night'|'day'), lift (px up), flame (0..1), smoke (0..1), rocket:false, crowd, tongue
function padFar(c, t, o){
  fillAll(c, grad(c, 0, -300, 0, 1500, SKY[o.sky || 'dawn']));
  if (o.sky !== 'day') stars(c, t, 90, 3, -600, -600, 2300, o.sky === 'night' ? 1800 : 900, o.sky === 'night' ? 1 : .55);
  if (o.sky === 'dawn'){ glow(c, 860, 1220, 420, 'rgba(255,200,120,.75)'); dot(c, 860, 1250, 110, '#FFE3A3', 0); }
  if (o.sky === 'day'){ glow(c, 200, 300, 260, 'rgba(255,250,210,.8)'); dot(c, 200, 300, 70, '#FFF6D2', 0); clouds(c, t, [[0, 360, 1, 10], [700, 260, 1.3, 7], [1300, 450, .8, 12]]); }
  if (o.sky === 'night'){ dot(c, 860, 300, 54, '#FFF6D8', 6); dot(c, 840, 290, 12, 'rgba(0,0,0,.08)', 0); dot(c, 876, 320, 8, 'rgba(0,0,0,.08)', 0); }
  if (o.sky === 'dawn') clouds(c, t, [[0, 520, .9, 8], [800, 440, 1.1, 6], [1500, 600, .7, 10]], 'rgba(255,190,170,.9)', 'rgba(140,70,90,.5)');
}
function padHorizon(c, t, o){
  const col = o.sky === 'day' ? '#C9B98A' : o.sky === 'night' ? '#2E3552' : '#7A5A6E', col2 = shade(col, .85);
  poly(c, [[-700, 1290], [-200, 1240], [300, 1270], [800, 1230], [1300, 1260], [1800, 1240], [1800, 1500], [-700, 1500]], col, 6);
  for (const [hx, hw, hh] of [[-420, 220, 90], [-120, 120, 60], [1080, 260, 110], [1400, 140, 70]]){ box(c, hx, 1270 - hh, hw, hh + 40, col2, 6); poly(c, [[hx - 10, 1270 - hh], [hx + hw/2, 1270 - hh - 50], [hx + hw + 10, 1270 - hh]], shade(col2, .85), 6); }
  for (const lx of [-260, 1240]){ lattice(c, lx, 1290, 900, 40, '#8A8F98', '#ADB5BD'); dot(c, lx, 890, 22, o.sky === 'night' ? '#FFF3BF' : '#DEE2E6', 5); }
  if (o.sky === 'night') beams(c, t, [[-260, 890, -1.2, .5], [1240, 890, -1.95, .6], [-260, 890, -1.6, .4]]);
}
function padNear(c, t, o){
  const base = 1500, gy = 1500;
  // concrete apron + flame trench
  box(c, -900, gy, 2900, 900, o.sky === 'day' ? '#B8B2A4' : o.sky === 'night' ? '#3E4256' : '#8E7E86', 8);
  for (let k = -20; k < 20; k++) line(c, [[540 + k*90, gy], [540 + k*300, gy + 900]], 4, 'rgba(0,0,0,.12)');
  poly(c, [[300, gy], [780, gy], [720, gy + 70], [360, gy + 70]], '#2B2F38', 7);
  // service tower (folds away as the rocket lifts)
  const fold = clamp(o.fold ?? (o.lift > 0 ? 1 : 0));
  lattice(c, 860, gy, 560, 110); line(c, [[860, 560], [860, 470]], 8); dot(c, 860, 462, 14, '#FF6B6B', 4);
  c.save(); c.translate(805, 760); c.rotate(-fold*.9); box(c, -230, -18, 230, 36, '#E8590C', 7, 4); for (let k = 0; k < 5; k++) line(c, [[-220 + k*46, -18], [-196 + k*46, 18]], 4); c.restore();
  c.save(); c.translate(805, 1060); c.rotate(-fold*.7); box(c, -220, -16, 220, 32, '#E8590C', 7, 4); c.restore();
  lattice(c, 210, gy, 1000, 80, '#868E96', '#ADB5BD'); line(c, [[250, 1100], [250 + 200*(1 - fold), 1100 - 40*fold]], 10, '#495057');
  // the rocket
  if (o.rocket !== false) P.r7(c, 540, base - (o.lift || 0), 1, t, {flame:o.flame || 0, laika:o.laika, gagarin:o.gagarin, tongue:o.tongue});
  // smoke billows + trench steam
  if (o.smoke) { P.smoke(c, 540, gy + 40, o.smoke, t, {spread:1300, n:24, s:1.2}); if (o.lift > 200) P.smoke(c, 540, base - o.lift + 600, clamp(o.smoke*.6), t, {spread:120, n:8, s:.8, seed:4}); }
  // fuel truck, crates, cables
  box(c, -360, gy - 150, 300, 130, '#C9A227', 8, 14); box(c, -60, gy - 120, 120, 100, '#3D5A80', 8, 8); box(c, -30, gy - 104, 70, 46, '#9ED2F2', 5, 6);
  for (const wx of [-300, -150, 20]){ dot(c, wx, gy - 14, 30, '#2B2F38', 7); dot(c, wx, gy - 14, 10, '#ADB5BD', 3); }
  for (const [cx, cy] of [[1080, gy - 60], [1180, gy - 40], [1130, gy - 140]]) { box(c, cx - 60, cy - 60, 120, 100, '#B5843C', 7, 6); line(c, [[cx - 60, cy - 10], [cx + 60, cy - 10]], 4); line(c, [[cx, cy - 60], [cx, cy + 40]], 4); }
  c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.moveTo(540, gy - 10); c.bezierCurveTo(700, gy + 60, 900, gy + 20, 1000, gy + 120); c.stroke(); c.strokeStyle = '#E03131'; c.lineWidth = 5; c.stroke();
}
SET.padScene = function(c, t, o = {}){ padFar(c, t, o); padHorizon(c, t, o); padNear(c, t, o); };
SET.pad = function(c, t, cam, o = {}){
  L(c, cam, .12, c => padFar(c, t, o));
  L(c, cam, .3, c => { padHorizon(c, t, o); if (o.sky !== 'night') for (let i = 0; i < 4; i++){ const x = ((t*90 + i*420) % 2100) - 500; NP.bird(c, x, 700 + i*60 + Math.sin(t*2 + i)*14, .4, t + i, '#4A4F5E'); } });
  L(c, cam, 1, c => { padNear(c, t, o); if (o.crowd){ NP.crowdBack(c, t, 1900, 9, 5, {s:.9}); for (const fx of [120, 520, 920]) P.flag(c, fx, 1820, .7, t, {ph:fx}); } });
};

// ---------------------------------------------------------------- BUNKER (launch control) — window onto the pad
// o: sky, ignite (0..1), lift, smoke, ppl (background engineers), alarm
SET.bunker = function(c, t, cam, o = {}){
  L(c, cam, .3, c => {
    // the view outside (drawn at a reduced scale inside the window rect)
    c.save(); c.beginPath(); c.rect(60, 300, 960, 640); c.clip();
    c.save(); c.translate(60, 300); c.scale(.6, .6); c.translate(260, -560);
    SET.padScene(c, t, {sky:o.sky || 'dawn', flame:o.ignite || 0, lift:o.lift || 0, smoke:o.smoke || 0, laika:true});
    c.restore();
    c.fillStyle = 'rgba(160,210,255,.08)'; c.fillRect(60, 300, 960, 640); c.restore();
  });
  L(c, cam, .5, c => {
    c.save(); c.beginPath(); c.rect(-1400, -800, 3800, 3600); c.rect(60, 300, 960, 640); c.clip('evenodd');
    fillAll(c, grad(c, 0, -200, 0, 1500, [[0, '#6E7682'], [1, '#4E5562']]));
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 4; for (let y = -600; y < 1500; y += 120) for (let x = -1400 + ((y/120) % 2)*120; x < 2400; x += 240) c.strokeRect(x, y, 240, 120);
    c.restore();
    // window frame (thick armoured glass)
    box(c, 60, 300, 960, 640, null, 16); for (const x of [380, 700]) line(c, [[x, 300], [x, 940]], 18, '#3B3F4A'); c.strokeStyle = OL; c.lineWidth = 16; c.strokeRect(60, 300, 960, 640);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 14; for (const x of [140, 460, 780]){ c.beginPath(); c.moveTo(x, 320); c.lineTo(x + 120, 920); c.stroke(); }
    // ceiling pipes, wall clocks, periscope, warning lamp, red phone
    for (const [y, col] of [[120, '#868E96'], [180, '#C9A227']]) { line(c, [[-1400, y], [2400, y]], 30, OL); line(c, [[-1400, y], [2400, y]], 20, col); }
    P.clock(c, -220, 520, 80, 5, (t*40) % 60, {}); P.clock(c, 1300, 520, 80, 5, (t*40 + 20) % 60, {rim:'#3B3F4A'});
    text(c, 'МОСКВА', -220, 650, 34, {font:FONT_T, weight:400, color:'#FFFDF5'}); text(c, 'БАЙКОНУР', 1300, 650, 34, {font:FONT_T, weight:400, color:'#FFFDF5'});
    const al = o.alarm ? .5 + .5*Math.sin(t*14) : .15; glow(c, 540, 250, 160, `rgba(255,60,40,${al*.8})`); box(c, 500, 220, 80, 50, '#E03131', 7, 14);
    box(c, -560, 820, 300, 200, '#7A4E2D', 8, 8); box(c, -520, 760, 120, 60, '#C92A2A', 7, 10); line(c, [[-500, 760], [-420, 740], [-440, 790]], 6);
    for (let i = 0; i < 3; i++) { const R = rng(i + 4); box(c, 1200 + i*120, 760, 90, 260, '#495057', 7, 6); for (let k = 0; k < 4; k++) dot(c, 1245 + i*120, 800 + k*50, 9, Math.sin(t*4 + k + i) > 0 ? '#69DB7C' : '#2B2F38', 3); }
  });
  L(c, cam, .75, c => {
    // background engineers at consoles
    const ppl = o.ppl || [['eng1', -60, 'neutral', 0], ['techF', 360, 'talk', 1], ['eng3', 760, 'neutral', 2], ['eng2', 1160, 'talk', 3]];
    for (const [who, x, expr, ph] of ppl){ const ex = o.pplExpr || expr; CAST.ball(c, who, x, 1560, .74, {t:t + ph, expr:ex, armL:o.pplArms || 'fwd', armR:o.pplArms || (ph % 2 ? 'fwd' : 'point'), look:o.lookWin ? [0, -.6] : [Math.sin(t*.8 + ph)*.5, -.2], blink:((t + ph) % 3.9) > 3.76, talk:ex === 'talk' && Math.sin(t*9 + ph) > .2 ? .6 : 0, tilt:Math.sin(t*2 + ph)*.04, hop:ex === 'happy' && o.hop}); }
    for (const x of [-300, 300, 900]) console1(c, x, 1460, 420, t, x + 7);
  });
  L(c, cam, 1, c => {
    const fy = 1700; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, '#3B3F4A'); for (let k = -30; k < 30; k++) line(c, [[540 + k*70, fy], [540 + k*240, fy + 1400]], 4, 'rgba(0,0,0,.2)'); c.restore(); line(c, [[-1600, fy], [2700, fy]], 8);
    NP.motes(c, t, 60, 600, 960, 1100, 26, 'rgba(255,240,200,.55)', 6);
  });
};

// ---------------------------------------------------------------- SPACE: stars, nebula, Moon, Earth (o.earth = [x, y, r] in layer .5 coordinates)
SET.space = function(c, t, cam, o = {}){
  L(c, cam, .05, c => {
    fillAll(c, grad(c, 0, -400, 0, 2300, [[0, '#070B22'], [.5, '#14123A'], [1, '#1B2350']]));
    for (const [x, y, r, col] of [[200, 400, 520, 'rgba(140,80,200,.22)'], [900, 1100, 600, 'rgba(60,120,220,.2)'], [400, 1700, 400, 'rgba(220,90,160,.16)']]) glow(c, x, y, r, col);
    stars(c, t, 260, 11, -700, -700, 2500, 3400, 1);
  });
  L(c, cam, .15, c => {
    if (o.moon !== false){ dot(c, 880, 330, 70, '#E9E4D8', 7); for (const [dx, dy, r] of [[-20, -16, 14], [24, 10, 10], [-6, 30, 8]]) dot(c, 880 + dx, 330 + dy, r, '#CFC8B8', 3); }
    // a shooting star now and then
    const u = (t*.35) % 1; if (u < .25){ const k = u/.25, x = lerp(-100, 900, k), y = lerp(200, 700, k); line(c, [[x, y], [x - 160, y - 80]], 6, `rgba(255,255,255,${1 - k})`); }
    for (let i = 0; i < 3; i++){ const R = rng(i + 30); dot(c, -200 + R()*1500, 200 + R()*1600, 18 + R()*20, ['#C2A47A', '#E07A5F', '#A5B4FC'][i], 5); }
  });
  if (o.earth) L(c, cam, .5, c => { const [ex, ey, er] = o.earth; P.earth(c, ex, ey, er, t, {spin:o.spin}); });
};

// ---------------------------------------------------------------- MOSCOW street in winter (o.night, o.tramX, o.ppl:false, o.domes:false)
SET.moscow = function(c, t, cam, o = {}){
  const nt = !!o.night;
  L(c, cam, .1, c => {
    fillAll(c, grad(c, 0, -400, 0, 1400, nt ? [[0, '#0D1438'], [1, '#33406E']] : [[0, '#9FB4CC'], [.7, '#D9E2EA'], [1, '#F1F3F5']]));
    if (nt){ stars(c, t, 80, 5, -600, -600, 2300, 1300, .9); dot(c, 820, 260, 50, '#FFF6D8', 6); }
    else clouds(c, t, [[0, 260, 1.1, 6], [700, 180, 1.4, 4], [1300, 330, .9, 8]], '#EEF2F6', 'rgba(140,150,170,.5)');
  });
  L(c, cam, .2, c => {
    if (o.domes !== false){ cathedral(c, 210, 1010, .95, t); kremlin(c, 880, 1020, .78, t, 1300); }
    for (let i = 0; i < 3; i++){ const x = ((t*60 + i*500) % 2000) - 400; NP.bird(c, x, 420 + i*50 + Math.sin(t*2 + i)*12, .35, t + i, '#2B2F38'); }
    c.fillStyle = nt ? 'rgba(20,30,70,.35)' : 'rgba(220,230,240,.4)'; c.fillRect(-800, 300, 2700, 800);
  });
  L(c, cam, .38, c => {
    for (let i = 0; i < 9; i++){ const bx = -620 + i*290, bh = 360 + (i*73 % 160); block(c, bx, 1150, 260, bh, ['#C9B79C', '#B9A88E', '#D8C8AE', '#A89A86'][i % 4], t, nt ? .55 : .12, i + 1); }
    for (let i = 0; i < 9; i++){ const bx = -620 + i*290; box(c, bx - 6, 1150 - 380 - (i*73 % 160) - 30, 272, 12, '#FFFFFF', 0); }
    P.snow(c, t, -700, -200, 2600, 1500, 70, 8, .6, 20);
  });
  L(c, cam, .62, c => {
    // overhead tram wires + poles
    for (const x of [-400, 300, 1000, 1700]) { line(c, [[x, 1500], [x, 700]], 14, OL); line(c, [[x, 1500], [x, 700]], 7, '#495057'); line(c, [[x, 740], [x + 120, 760]], 6); }
    line(c, [[-900, 760], [2400, 760]], 4); line(c, [[-900, 790], [2400, 790]], 4);
    // shop fronts
    const shops = [['ХЛЕБ', '#2F6B4A'], ['КАФЕ', '#8E3B46'], ['МОЛОКО', '#2F4B7C'], ['КНИГИ', '#9C6A1E'], ['ХЛЕБ', '#5E3B6B']];
    for (let i = 0; i < 6; i++){ const sx = -700 + i*480, [sign, col] = shops[i % shops.length];
      box(c, sx, 820, 440, 700, i % 2 ? '#D8C8AE' : '#CBB89A', 7); box(c, sx + 30, 860, 380, 90, col, 6, 8); text(c, sign, sx + 220, 905, 56, {font:FONT_T, weight:400, color:'#FFF4D6'});
      box(c, sx + 40, 990, 360, 300, nt ? '#FFD98A' : '#9ED2F2', 7, 6); line(c, [[sx + 220, 990], [sx + 220, 1290]], 6); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(sx + 60, 1010, 40, 260);
      for (let k = 0; k < 4; k++){ const R = rng(i*7 + k); box(c, sx + 70 + k*80, 1200 - R()*40, 50, 80 + R()*40, ['#E03131', '#F2C14E', '#FFFDF5', '#C08A5B'][k], 4, 6); }
      poly(c, [[sx + 20, 990], [sx + 420, 990], [sx + 440, 950], [sx, 950]], '#FFFFFF', 5);
      if (nt) glow(c, sx + 220, 1140, 260, 'rgba(255,210,130,.3)'); }
    // tram passing
    const tx = o.tramX ?? (((t*260) % 3600) - 900); tram(c, tx, 1520, .9, t, 1);
  });
  L(c, cam, .82, c => { if (o.ppl !== false) walkers(c, t, [['mosA', 0, 120, .7, 0], ['mosB', 700, -100, .7, 1], ['mosD', 1300, 90, .7, 2], ['mosC', 1700, -140, .7, 3]], 1640, {span:2400}); });
  L(c, cam, 1, c => {
    const fy = 1640; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, nt ? '#C9D3E6' : '#F4F7FA');
    for (let k = 0; k < 14; k++){ const R = rng(k + 2); c.fillStyle = nt ? 'rgba(80,100,150,.18)' : 'rgba(140,160,190,.18)'; c.beginPath(); c.ellipse(-800 + R()*2800, fy + 60 + R()*500, 120 + R()*160, 18 + R()*20, 0, 0, TAU); c.fill(); }
    c.restore(); line(c, [[-1600, fy], [2700, fy]], 8);
    for (const x of [-500, 160, 1240]) lamp(c, x, fy, 700, t, nt);
    // snow piles + a manhole with steam
    for (const [x, w] of [[-260, 260], [420, 200], [1000, 300]]){ c.beginPath(); c.ellipse(x, fy + 6, w, 60, 0, Math.PI, 0); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
    c.save(); c.translate(760, fy + 120); c.scale(1, .3); dot(c, 0, 0, 80, '#495057', 7); c.restore(); P.steam(c, 760, fy + 100, 1.2, t, 3, .8);
    if (o.bin !== false){ box(c, 1180, fy - 200, 150, 210, '#6B7280', 8, 10); box(c, 1166, fy - 220, 178, 30, '#868E96', 7, 8); c.beginPath(); c.ellipse(1255, fy - 228, 80, 22, 0, Math.PI, 0); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 5; c.stroke(); }
    P.snow(c, t, -700, -200, 2600, 2400, 70, 12, 1.2, 50);
  });
};

// ---------------------------------------------------------------- LAB (training): tiles, posters, cages, centrifuge, panels
SET.lab = function(c, t, cam, o = {}){
  L(c, cam, .3, c => {
    fillAll(c, grad(c, 0, -200, 0, 1500, [[0, '#CFE3DD'], [1, '#A9C9C0']]));
    c.strokeStyle = 'rgba(40,90,80,.18)'; c.lineWidth = 4; for (let y = -600; y < 1600; y += 80) { c.beginPath(); c.moveTo(-1400, y); c.lineTo(2400, y); c.stroke(); } for (let x = -1400; x < 2400; x += 80){ c.beginPath(); c.moveTo(x, -600); c.lineTo(x, 1600); c.stroke(); }
    box(c, -1400, 1080, 3800, 700, '#7FA79C', 8);
    // windows with snow
    for (const wx of [-520, 1180]){ box(c, wx, 300, 340, 440, '#BFD9EE', 10, 6); c.save(); c.beginPath(); c.rect(wx, 300, 340, 440); c.clip(); P.snow(c, t, wx - 50, 260, 440, 520, 30, wx, .8, 30); c.restore(); line(c, [[wx + 170, 300], [wx + 170, 740]], 10); line(c, [[wx, 520], [wx + 340, 520]], 10); }
    // posters: rocket + dog, CCCP
    c.save(); c.translate(140, 330); c.rotate(-.03); box(c, 0, 0, 300, 400, '#F4E3C1', 8, 6); box(c, 0, 0, 300, 90, '#D7261E', 0); line(c, [[0, 90], [300, 90]], 6); text(c, 'CCCP', 150, 48, 60, {font:FONT_T, weight:400, color:'#FFFFFF'}); FX.icon(c, 'rocket', 150, 260, .7, t, {flame:true}); c.restore();
    c.save(); c.translate(520, 360); c.rotate(.04); box(c, 0, 0, 300, 340, '#FFFDF5', 8, 6); FX.icon(c, 'dog', 150, 160, .9, t, {helmet:true}); box(c, 0, 270, 300, 70, '#2F6B4A', 6, 0); text(c, '★ ★ ★', 150, 306, 40, {font:FONT_T, weight:400, color:'#FFD43B'}); c.restore();
    P.clock(c, 960, 260, 70, 10, (t*4) % 60, {rim:'#3B3F4A'});
  });
  L(c, cam, .55, c => {
    // centrifuge in the back
    if (o.centrifuge !== false) P.centrifuge(c, 980, 1160, .55, t*(o.spin ?? 1.2), t, {who:'dog'});
    // shelves of cages with other dogs
    for (let r = 0; r < 2; r++){ box(c, -560, 820 + r*240, 520, 24, '#6B4423', 7, 4);
      for (let k = 0; k < 3; k++) P.cage(c, -470 + k*170, 818 + r*240, 140, 170, {inside:(cc) => FX.icon(cc, 'dog', 0, -70, .42, t + k + r, {tongue:(k + r) % 2 === 0})}); }
    for (const x of [100, 560]) console1(c, x, 1180, 380, t, x);
    for (let i = 0; i < 3; i++) hangLamp(c, -200 + i*600, -100, 300, t, '#2F5C4E');
  });
  L(c, cam, .8, c => { if (o.ppl !== false){ CAST.ball(c, 'sciB', 1240, 1560, .74, {t, expr:'think', armL:'down', armR:'chin', look:[-.5, .2], blink:(t % 4) > 3.85, hold:(cc, A) => P.clipboard(cc, A.AL.hx, A.AL.hy - 40, .7, .2)}); CAST.ball(c, 'sciC', -260, 1560, .74, {t:t + 2, expr:'neutral', armL:'fwd', armR:'down', look:[.6, -.1], blink:((t + 1.5) % 4) > 3.85}); } });
  L(c, cam, 1, c => { const fy = 1600; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, '#E9ECEF'); for (let y = fy; y < 3500; y += 90) for (let x = -1600 + ((y - fy)/90 % 2)*90; x < 2700; x += 180) box(c, x, y, 90, 90, '#CED4DA', 0); c.restore(); line(c, [[-1600, fy], [2700, fy]], 8);
    NP.motes(c, t, -100, 500, 1300, 1100, 24, 'rgba(255,255,255,.6)', 8); });
};

// ---------------------------------------------------------------- KREMLIN office (o.flags, o.papers)
SET.kremlin = function(c, t, cam, o = {}){
  L(c, cam, .2, c => {
    fillAll(c, '#2B3A55');
    for (const wx of [-480, 1120]){ c.save(); c.beginPath(); c.rect(wx, 200, 380, 900); c.clip(); fillAll(c, grad(c, 0, 200, 0, 1100, [[0, '#9FB4CC'], [1, '#E6ECF2']])); kremlin(c, wx + 190, 1060, .45, t, 800); cathedral(c, wx + 60, 1080, .3, t); P.snow(c, t, wx - 40, 160, 460, 980, 30, wx + 3, .7, 25); c.restore(); }
  });
  L(c, cam, .4, c => {
    c.save(); c.beginPath(); c.rect(-1400, -800, 3800, 3600); for (const wx of [-480, 1120]) c.rect(wx, 200, 380, 900); c.clip('evenodd');
    fillAll(c, grad(c, 0, -200, 0, 1400, [[0, '#E9D8B4'], [1, '#D2BC8E']])); c.fillStyle = 'rgba(150,100,40,.12)'; for (let x = -1400; x < 2400; x += 80) c.fillRect(x, -800, 30, 2400);
    box(c, -1400, 1000, 3800, 900, '#7A4E2D', 8); for (let x = -1400; x < 2400; x += 200) box(c, x + 20, 1030, 160, 240, '#8A5A33', 5, 6);
    c.restore();
    for (const wx of [-480, 1120]){ box(c, wx, 200, 380, 900, null, 14); line(c, [[wx + 190, 200], [wx + 190, 1100]], 12, '#5C3B1E'); line(c, [[wx, 650], [wx + 380, 650]], 12, '#5C3B1E');
      for (const sx of [-1, 1]){ const cx = wx + 190 + sx*230; c.beginPath(); c.moveTo(cx - 70, 140); c.lineTo(cx + 70, 140); c.quadraticCurveTo(cx + 40 + Math.sin(t*1.5 + sx)*8, 700, cx + 80, 1140); c.lineTo(cx - 80, 1140); c.quadraticCurveTo(cx - 40, 700, cx - 70, 140); c.closePath(); c.fillStyle = '#A61E22'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); line(c, [[cx, 160], [cx, 1120]], 4, 'rgba(0,0,0,.2)'); } }
    // big map of the USSR-ish blob + flags + chandelier
    box(c, 140, 250, 800, 520, '#F4E3C1', 9, 8); c.beginPath(); c.moveTo(200, 500); c.bezierCurveTo(260, 330, 520, 300, 700, 360); c.bezierCurveTo(860, 380, 900, 520, 820, 600); c.bezierCurveTo(640, 700, 380, 690, 260, 640); c.closePath(); c.fillStyle = '#E8A39A'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    c.fillStyle = '#D7261E'; c.strokeStyle = OL; c.lineWidth = 4; MAU.star(c, 400, 470, 22, 9); c.fill(); c.stroke(); line(c, [[400, 470], [720, 420]], 5, '#D7261E'); FX.icon(c, 'rocket', 740, 420, .3, t, {flame:false, rot:.6});
    for (const fx of [40, 1010]) P.flag(c, fx, 1000, .8, t, {ph:fx});
    c.save(); c.translate(540, 60); c.rotate(Math.sin(t*1.1)*.02); line(c, [[0, -100], [0, 60]], 6); box(c, -160, 60, 320, 30, '#C9A227', 7, 10); for (let k = 0; k < 7; k++){ const cx = -150 + k*50; line(c, [[cx, 90], [cx, 130]], 4); dot(c, cx, 140, 12, '#FFF3BF', 4); glow(c, cx, 140, 50, 'rgba(255,230,160,.5)'); } c.restore();
  });
  L(c, cam, .75, c => {
    // bodyguards / aides in the back
    for (const [who, x, ph] of [['eng1', -160, 0], ['eng3', 1240, 2]]) CAST.ball(c, who, x, 1500, .7, {t:t + ph, expr:o.pplExpr || 'neutral', armL:'down', armR:'down', look:[x < 540 ? .5 : -.5, 0], blink:((t + ph) % 3.9) > 3.76});
  });
  L(c, cam, 1, c => { const fy = 1600; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, '#8E2A2A'); c.strokeStyle = '#C9A227'; c.lineWidth = 10; c.strokeRect(-200, fy + 60, 1480, 900); c.restore(); line(c, [[-1600, fy], [2700, fy]], 8);
    if (o.papers) P.debris(c, t, -200, 200, 1500, 1500, 14, 6, {fall:180});
    NP.motes(c, t, -100, 300, 1300, 1300, 22, 'rgba(255,240,200,.55)', 5); });
};
// the long green-cloth desk (front of the main layer)
SET.desk = function(c, x, y, w, t, o = {}){
  box(c, x - w/2, y, w, 70, '#2F6B4A', 9, 10); box(c, x - w/2 + 20, y + 70, w - 40, 700, '#5C3B1E', 9);
  for (let k = 0; k < 3; k++) box(c, x - w/2 + 60 + k*(w - 120)/3, y + 120, (w - 120)/3 - 30, 160, '#6E4626', 6, 8);
  if (o.phone !== false){ box(c, x + w/2 - 240, y - 70, 120, 70, '#2B2F38', 7, 14); c.beginPath(); c.ellipse(x + w/2 - 180, y - 84, 76, 22, 0, 0, TAU); c.fillStyle = '#2B2F38'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  if (o.lamp !== false){ line(c, [[x - w/2 + 140, y], [x - w/2 + 140, y - 160]], 10); c.beginPath(); c.moveTo(x - w/2 + 60, y - 150); c.lineTo(x - w/2 + 220, y - 150); c.lineTo(x - w/2 + 180, y - 220); c.lineTo(x - w/2 + 100, y - 220); c.closePath(); c.fillStyle = '#2F6B4A'; c.fill(); c.lineWidth = 6; c.stroke(); glow(c, x - w/2 + 140, y - 120, 120, 'rgba(255,230,160,.45)'); }
  if (o.papers !== false){ poly(c, [[x - 160, y + 4], [x + 40, y + 4], [x + 60, y - 22], [x - 140, y - 26]], '#FFFDF5', 5); poly(c, [[x + 60, y + 2], [x + 220, y + 2], [x + 210, y - 24], [x + 70, y - 20]], '#F4E3C1', 5); }
};

// ---------------------------------------------------------------- WORKSHOP: Sputnik 2 on its stand, sparks, crane, clock (o.clockSpin)
SET.shop = function(c, t, cam, o = {}){
  L(c, cam, .25, c => {
    fillAll(c, grad(c, 0, -300, 0, 1500, [[0, '#4C566A'], [1, '#6B7586']]));
    for (let x = -1400; x < 2400; x += 300){ line(c, [[x, -400], [x + 150, 300], [x + 300, -400]], 10, '#3B4252'); }
    line(c, [[-1400, 300], [2400, 300]], 18, '#3B4252');
    for (const wx of [-500, 140, 780, 1420]){ box(c, wx, 380, 280, 360, '#9FB4CC', 8, 4); for (let k = 1; k < 3; k++) line(c, [[wx + k*93, 380], [wx + k*93, 740]], 5); line(c, [[wx, 560], [wx + 280, 560]], 5); }
    NP.beams(c, t, -300, 380, .5, 5, 1200, 'rgba(255,240,200,.16)');
  });
  L(c, cam, .5, c => {
    box(c, -1400, 1000, 3800, 800, '#5E6675', 8);
    // blueprints wall + calendar + clock
    c.save(); c.translate(-560, 820); c.rotate(-.03); box(c, 0, 0, 420, 300, '#2E5C9A', 8, 4); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(210, 40); c.lineTo(310, 250); c.lineTo(110, 250); c.closePath(); c.stroke(); c.beginPath(); c.arc(210, 70, 30, 0, TAU); c.stroke(); c.restore();
    const spin = o.clockSpin ? t*o.clockSpin : 0; P.clock(c, 1280, 860, 90, (spin/5) % 12, (spin*12) % 60, {rim:'#3B3F4A'});
    // crane rail + hook
    line(c, [[-1400, 200], [2400, 200]], 24, '#E8B931'); line(c, [[-1400, 200], [2400, 200]], 8, '#3B3F4A');
    const hx = 300 + Math.sin(t*.7)*80; box(c, hx - 50, 180, 100, 50, '#E8B931', 7, 6); line(c, [[hx, 230], [hx, 640]], 6); c.beginPath(); c.arc(hx, 660, 24, -Math.PI*.2, Math.PI*1.1); c.lineWidth = 12; c.strokeStyle = OL; c.stroke();
    for (const [x, ph] of [[-260, 0], [1240, 1]]) CAST.ball(c, ph ? 'eng2' : 'eng1', x, 1500, .72, {t:t + ph, walk:t*9 + ph, expr:'nervous', armL:'hold', armR:'hold', look:[ph ? -.5 : .5, 0], blink:((t + ph) % 3.9) > 3.76, hold:(cc, A) => { box(cc, A.AL.hx - 10, A.AL.hy - 60, A.AR.hx - A.AL.hx + 20, 60, '#ADB5BD', 6, 6); }});
  });
  L(c, cam, 1, c => {
    // Sputnik 2 on the assembly stand
    if (o.sputnik !== false){ poly(c, [[380, 1560], [700, 1560], [660, 1400], [420, 1400]], '#495057', 8); P.sputnik2(c, 540, 1180, .95, t, {rot:0, dog:false, light:0}); }
    const fy = 1600; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, '#868E96'); for (let k = -30; k < 30; k++) line(c, [[540 + k*80, fy], [540 + k*260, fy + 1400]], 4, 'rgba(0,0,0,.15)'); c.restore(); line(c, [[-1600, fy], [2700, fy]], 8);
    for (const [x, y] of [[-200, 1600], [1200, 1620]]){ box(c, x - 90, y - 140, 180, 140, '#B5843C', 7, 6); line(c, [[x - 90, y - 70], [x + 90, y - 70]], 4); }
    if (o.sparks) P.sparks(c, o.sparks[0], o.sparks[1], t, 22, 5);
    NP.motes(c, t, -100, 400, 1300, 1200, 30, 'rgba(255,230,180,.6)', 9);
  });
};

// ---------------------------------------------------------------- FLAT: the scientist's warm apartment at night
SET.flat = function(c, t, cam, o = {}){
  L(c, cam, .25, c => {
    c.save(); c.beginPath(); c.rect(620, 300, 420, 560); c.clip(); fillAll(c, grad(c, 0, 300, 0, 900, [[0, '#0D1438'], [1, '#2D3A6A']])); stars(c, t, 30, 9, 620, 300, 420, 300, .8);
    for (let i = 0; i < 3; i++) block(c, 620 + i*150, 900, 130, 240 + i*60, '#3A3F5C', t, .6, i + 20); P.snow(c, t, 600, 260, 460, 640, 30, 21, .7, 20); c.restore();
  });
  L(c, cam, .45, c => {
    c.save(); c.beginPath(); c.rect(-1400, -800, 3800, 3600); c.rect(620, 300, 420, 560); c.clip('evenodd');
    fillAll(c, '#E8B96A'); c.fillStyle = 'rgba(160,90,30,.18)'; for (let y = -600; y < 1600; y += 90) for (let x = -1400 + ((y/90) % 2)*45; x < 2400; x += 90){ c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x + 14, y); c.lineTo(x, y + 18); c.lineTo(x - 14, y); c.closePath(); c.fill(); }
    box(c, -1400, 1100, 3800, 800, '#A0522D', 8); line(c, [[-1400, 1100], [2400, 1100]], 10, '#6E3A1C');
    c.restore();
    box(c, 620, 300, 420, 560, null, 14); line(c, [[830, 300], [830, 860]], 10, '#6E3A1C'); line(c, [[620, 560], [1040, 560]], 10, '#6E3A1C'); box(c, 590, 860, 480, 34, '#8A5A33', 7, 6);
    for (const sx of [-1, 1]){ const cx = 830 + sx*250; c.beginPath(); c.moveTo(cx - 50, 260); c.lineTo(cx + 50, 260); c.quadraticCurveTo(cx + 30, 600, cx + 60, 940); c.lineTo(cx - 60, 940); c.quadraticCurveTo(cx - 30, 600, cx - 50, 260); c.closePath(); c.fillStyle = '#C2577A'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
    // bookshelf + photos + cuckoo clock + rug on wall
    box(c, -560, 300, 460, 760, '#7A4E2D', 9, 8); const bc = ['#C92A2A', '#3A5A80', '#E8B931', '#4C7F5E', '#8E6BBF', '#D9822B'];
    for (let sh = 0; sh < 4; sh++){ const y = 320 + sh*185; box(c, -545, y + 165, 430, 14, '#5A3A22', 4); for (let k = 0; k < 10; k++){ const bh = 110 + (k*13 % 40); box(c, -530 + k*40, y + 165 - bh, 34, bh, bc[(k + sh) % 6], 4, 3); } }
    c.save(); c.translate(80, 330); box(c, 0, 0, 420, 300, '#B5442E', 8, 10); c.strokeStyle = '#F2C14E'; c.lineWidth = 6; c.strokeRect(24, 24, 372, 252); for (let k = 0; k < 5; k++){ c.fillStyle = ['#2F6B4A', '#F2C14E', '#1F3A6B'][k % 3]; c.beginPath(); c.moveTo(210, 60 + k*40); c.lineTo(250, 80 + k*40); c.lineTo(210, 100 + k*40); c.lineTo(170, 80 + k*40); c.closePath(); c.fill(); } c.restore();
    box(c, 1150, 380, 200, 240, '#B5843C', 8, 6); box(c, 1170, 400, 160, 200, '#DCEBEE', 5); c.save(); c.beginPath(); c.rect(1170, 400, 160, 200); c.clip(); CAST.ball(c, 'sciY', 1250, 760, .5, {t, expr:'happy', noShadow:true}); c.restore();
    c.save(); c.translate(-20, 760); box(c, -60, -60, 120, 140, '#8A5A33', 7, 6); poly(c, [[-80, -60], [80, -60], [0, -130]], '#6E3A1C', 7); P.clock(c, 0, 10, 40, 9, (t*10) % 60, {rim:'#5C3B1E'}); const pd = Math.sin(t*3)*.4; line(c, [[0, 80], [Math.sin(pd)*80, 80 + Math.cos(pd)*80]], 5); dot(c, Math.sin(pd)*80, 80 + Math.cos(pd)*80, 14, '#F2C14E', 4); c.restore();
  });
  L(c, cam, .7, c => {
    // floor lamp + sofa + radiator + table with samovar
    line(c, [[-300, 1600], [-300, 900]], 12); c.beginPath(); c.moveTo(-400, 900); c.lineTo(-200, 900); c.lineTo(-240, 760); c.lineTo(-360, 760); c.closePath(); c.fillStyle = '#F2C14E'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); glow(c, -300, 960, 360, 'rgba(255,220,140,.5)');
    box(c, 1220, 1180, 300, 360, '#ADB5BD', 8, 10); for (let k = 0; k < 6; k++) line(c, [[1250 + k*45, 1200], [1250 + k*45, 1520]], 8, '#868E96'); P.steam(c, 1370, 1170, .8, t, 3, .35);
    box(c, 880, 1300, 260, 26, '#8A5A33', 7, 6); line(c, [[910, 1326], [910, 1560]], 10); line(c, [[1110, 1326], [1110, 1560]], 10);
    c.save(); c.translate(1000, 1300); box(c, -50, -160, 100, 150, '#C9A227', 7, 30); box(c, -36, -190, 72, 34, '#B5843C', 6, 8); dot(c, 0, -200, 16, '#C9A227', 5); line(c, [[50, -80], [90, -70]], 10); c.restore(); P.steam(c, 1000, 1100, .7, t, 2, .6);
  });
  L(c, cam, 1, c => { const fy = 1600; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, '#8A5A33'); for (let y = fy; y < 3500; y += 60) line(c, [[-1600, y], [2700, y]], 4, 'rgba(60,30,10,.3)'); c.restore(); line(c, [[-1600, fy], [2700, fy]], 8);
    c.save(); c.translate(540, fy + 160); c.scale(1, .32); dot(c, 0, 0, 560, '#B5442E', 9); c.strokeStyle = '#F2C14E'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 470, 0, TAU); c.stroke(); c.strokeStyle = '#1F3A6B'; c.lineWidth = 22; c.beginPath(); c.arc(0, 0, 340, 0, TAU); c.stroke(); c.restore();
    NP.motes(c, t, -200, 700, 900, 900, 26, 'rgba(255,220,150,.6)', 7); });
};
// the sofa (drawn in front of whoever sits on it)
SET.sofa = function(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); box(c, -320, -260, 640, 200, '#2F6B4A', 9, 40); box(c, -360, -140, 120, 200, '#2F6B4A', 9, 30); box(c, 240, -140, 120, 200, '#2F6B4A', 9, 30); box(c, -260, -90, 520, 120, '#3A8A5E', 8, 20); line(c, [[0, -90], [0, 30]], 5, 'rgba(0,0,0,.25)'); c.restore(); };

// ---------------------------------------------------------------- MISSION CONTROL: big orbit map, TV, consoles (o.dim 0..1, o.red, o.dot (orbit progress))
SET.control = function(c, t, cam, o = {}){
  const dim = o.dim || 0;
  L(c, cam, .3, c => {
    fillAll(c, grad(c, 0, -200, 0, 1500, [[0, '#3B4A63'], [1, '#2A3548']]));
    // big world map with an orbit trace
    box(c, 40, 160, 1000, 620, '#14324A', 10, 10); c.save(); c.beginPath(); c.rect(40, 160, 1000, 620); c.clip();
    c.strokeStyle = 'rgba(120,200,255,.25)'; c.lineWidth = 3; for (let x = 40; x < 1040; x += 80){ c.beginPath(); c.moveTo(x, 160); c.lineTo(x, 780); c.stroke(); } for (let y = 160; y < 780; y += 80){ c.beginPath(); c.moveTo(40, y); c.lineTo(1040, y); c.stroke(); }
    for (const [bx, by, bw, bh] of [[200, 380, 160, 120], [330, 560, 90, 150], [560, 350, 260, 130], [640, 520, 80, 90], [880, 600, 110, 70]]){ c.beginPath(); c.ellipse(bx, by, bw, bh, .2, 0, TAU); c.fillStyle = '#2F7D55'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#69DB7C'; c.stroke(); }
    c.strokeStyle = '#FFD43B'; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); for (let k = 0; k <= 100; k++){ const x = 40 + k*10, y = 470 + Math.sin(k*.063 + 1)*220; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
    const u = ((o.dot ?? t*.12) % 1), dx = 40 + u*1000, dy = 470 + Math.sin(u*6.3 + 1)*220; glow(c, dx, dy, 60, 'rgba(255,90,70,.8)'); dot(c, dx, dy, 14, '#FF6B6B', 4);
    c.restore();
    for (const [x, lab, off] of [[-260, 'МОСКВА', 0], [1340, 'ОРБИТА', 3]]){ P.clock(c, x, 420, 76, (t*.3 + off) % 12, (t*30 + off*10) % 60, {rim:'#3B3F4A'}); text(c, lab, x, 540, 34, {font:FONT_T, weight:400, color:'#FFFDF5'}); }
    if (o.red) { c.fillStyle = `rgba(255,40,30,${o.red*(.25 + .15*Math.sin(t*12))})`; c.fillRect(-1400, -800, 3800, 3600); }
  });
  L(c, cam, .6, c => {
    // techs at consoles (backs mostly)
    const ppl = o.ppl || [['eng2', -120, 'neutral', 0], ['techF', 340, 'talk', 1], ['sciB', 800, 'neutral', 2], ['eng1', 1220, 'talk', 3]];
    for (const [who, x, expr, ph] of ppl){ const ex = o.pplExpr || expr; CAST.ball(c, who, x, 1460, .7, {t:t + ph, expr:ex, armL:o.pplArms || 'fwd', armR:o.pplArms || 'fwd', look:[Math.sin(t*.8 + ph)*.4, -.4], blink:((t + ph) % 3.9) > 3.76, talk:ex === 'talk' && Math.sin(t*9 + ph) > .2 ? .6 : 0, hop:o.hop && ph % 2 === 0, tilt:(o.bow ? .3 : 0) + Math.sin(t*2 + ph)*.04, headY:o.bow ? 20 : 0}); }
    for (const x of [-360, 160, 680, 1200]) console1(c, x, 1380, 400, t, x + 3, {dim:dim > .5});
    if (o.papers) P.debris(c, t, -200, -100, 1500, 1700, 18, 4, {fall:160});
  });
  L(c, cam, 1, c => { const fy = 1600; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, '#2B2F38'); for (let k = -30; k < 30; k++) line(c, [[540 + k*70, fy], [540 + k*240, fy + 1400]], 4, 'rgba(255,255,255,.05)'); c.restore(); line(c, [[-1600, fy], [2700, fy]], 8);
    if (!dim) NP.motes(c, t, -100, 300, 1300, 1300, 20, 'rgba(200,230,255,.45)', 3); });
  if (dim) P.dark(c, dim*.55);
};

// ---------------------------------------------------------------- CABIN: inside Laika's capsule (o.heat 0..1, o.red, o.light)
SET.cabin = function(c, t, cam, o = {}){
  const heat = o.heat || 0, li = o.light ?? 1, red = o.red || 0;
  L(c, cam, .4, c => {
    // riveted metal hull, curved ribs
    fillAll(c, grad(c, 0, -400, 0, 2200, [[0, '#56617A'], [.5, '#6B768E'], [1, '#3E4659']]));
    for (let y = -400; y < 2300; y += 340) line(c, [[-900, y], [2000, y]], 6, 'rgba(0,0,0,.2)');
    for (let x = -840; x < 2000; x += 330){ const bow = (x - 540)*.08, pts = []; for (let k = 0; k <= 12; k++){ const u = k/12; pts.push([x - bow*Math.sin(u*Math.PI), -500 + u*2800]); }
      line(c, pts, 50, OL); line(c, pts, 36, '#8A94A8'); line(c, pts.map(p => [p[0] - 9, p[1]]), 8, 'rgba(255,255,255,.28)');
      for (let k = 1; k < 12; k++) dot(c, pts[k][0], pts[k][1], 7, '#C3CAD6', 3); }
    // pipes along the ceiling
    for (const [py, col] of [[60, '#B08D57'], [120, '#7D8597']]){ line(c, [[-900, py], [2000, py]], 40, OL); line(c, [[-900, py], [2000, py]], 28, col); for (let x = -800; x < 2000; x += 260) box(c, x, py - 26, 26, 52, '#495057', 5, 4); }
    // instrument panel (top-left)
    box(c, 90, 460, 440, 280, '#3B4252', 9, 18); box(c, 110, 480, 400, 60, '#2B2F38', 0, 8);
    for (let i = 0; i < 7; i++){ const on = Math.sin(t*6 + i*1.7) > 0; dot(c, 140 + i*56, 510, 15, on ? (heat > .5 ? '#FF6B6B' : '#69DB7C') : '#495057', 4); }
    for (let i = 0; i < 3; i++){ const gx = 175 + i*135, gy = 640; dot(c, gx, gy, 52, '#F8F9FA', 7); const a = -2.4 + (.4 + .35*Math.sin(t*2 + i) + heat*1.6)*1.4; line(c, [[gx, gy], [gx + Math.cos(a)*38, gy + Math.sin(a)*38]], 7, i === 1 && heat > .4 ? '#E03131' : OL); dot(c, gx, gy, 9, OL, 0); }
    // porthole with the Earth (top-right)
    dot(c, 790, 600, 232, '#495057', 10); c.save(); c.beginPath(); c.arc(790, 600, 200, 0, TAU); c.clip(); fillAll(c, '#070B22'); stars(c, t, 40, 2, 560, 380, 440, 440); P.earth(c, 870, 840, 260, t, {spin:20}); c.restore();
    dot(c, 790, 600, 200, null, 10); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 10; c.beginPath(); c.arc(790, 600, 170, -2.6, -1.9); c.stroke();
    for (let k = 0; k < 10; k++){ const a = k*TAU/10; dot(c, 790 + Math.cos(a)*216, 600 + Math.sin(a)*216, 9, '#ADB5BD', 4); }
    // alarm beacon
    box(c, 600, 160, 90, 40, '#495057', 6, 6); c.save(); c.beginPath(); c.arc(645, 160, 40, Math.PI, 0); c.closePath(); c.fillStyle = red > 0 ? (Math.sin(t*14) > 0 ? '#FF4B3A' : '#B02A20') : '#7A2A26'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore();
    if (red > 0) glow(c, 645, 150, 220, `rgba(255,60,40,${.45*red*(.6 + .4*Math.sin(t*14))})`);
    // thermometer (right) + cable bundle
    P.thermo(c, 920, 1180, .7, .25 + heat*.75, t);
    for (let i = 0; i < 3; i++){ const cx = 40 + i*26; line(c, [[cx, 140], [cx - 20, 700], [cx + 30, 1300]], 14, OL); line(c, [[cx, 140], [cx - 20, 700], [cx + 30, 1300]], 7, ['#E03131', '#FFD43B', '#3A86FF'][i]); }
  });
  L(c, cam, .7, c => {
    // padded back cushion of the cradle (quilted)
    c.save(); c.beginPath(); c.roundRect(130, 1060, 760, 640, 70); c.fillStyle = '#E8DCC2'; c.fill(); c.clip();
    c.strokeStyle = 'rgba(120,90,50,.35)'; c.lineWidth = 5; for (let k = -12; k < 14; k++){ c.beginPath(); c.moveTo(130 + k*90, 1060); c.lineTo(130 + k*90 + 640, 1700); c.stroke(); c.beginPath(); c.moveTo(890 - k*90, 1060); c.lineTo(890 - k*90 - 640, 1700); c.stroke(); }
    for (let r = 0; r < 8; r++) for (let k = 0; k < 10; k++){ const bx = 130 + k*90 + (r % 2)*45, by = 1060 + r*90 + 45; dot(c, bx, by, 6, '#B89B6E', 0); }
    c.restore(); c.save(); c.beginPath(); c.roundRect(130, 1060, 760, 640, 70); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); c.restore();
    // harness straps from the ceiling
    for (const sx of [380, 600]){ line(c, [[sx, 1060], [sx + (sx < 500 ? 40 : -20), 1400]], 18, OL); line(c, [[sx, 1060], [sx + (sx < 500 ? 40 : -20), 1400]], 10, '#8C6B4E'); box(c, sx - 16, 1044, 32, 32, '#ADB5BD', 5, 6); }
  });
  L(c, cam, 1, c => {
    // padded tray she stands in + food feeder
    c.save(); c.beginPath(); c.roundRect(-200, 1640, 1480, 700, 60); c.fillStyle = '#DCCDB0'; c.fill(); c.clip();
    c.strokeStyle = 'rgba(120,90,50,.3)'; c.lineWidth = 6; for (let k = -16; k < 18; k++){ c.beginPath(); c.moveTo(-200 + k*110, 1640); c.lineTo(-200 + k*110 + 700, 2340); c.stroke(); c.beginPath(); c.moveTo(1280 - k*110, 1640); c.lineTo(1280 - k*110 - 700, 2340); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-200, 1640, 1480, 40); c.restore();
    c.save(); c.beginPath(); c.roundRect(-200, 1640, 1480, 700, 60); c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); c.restore();
    box(c, 860, 1560, 220, 110, '#868E96', 8, 14); box(c, 880, 1576, 180, 40, '#C8553D', 5, 10); text(c, 'FOOD', 970, 1640, 34, {font:FONT_T, weight:400, color:'#FFFFFF'});
    if (red) { c.fillStyle = `rgba(255,50,30,${red*(.22 + .1*Math.sin(t*14))})`; c.fillRect(-1400, -800, 3800, 3600); }
    if (heat > 0){ c.save(); c.globalAlpha = heat*.5; c.strokeStyle = 'rgba(255,170,120,.9)'; c.lineWidth = 6; for (let i = 0; i < 8; i++){ const x = -100 + i*170, ph = (t*.8 + i*.3) % 1; c.beginPath(); c.moveTo(x, 1500 - ph*900); for (let k = 1; k < 6; k++) c.lineTo(x + Math.sin(k + t*4 + i)*20, 1500 - ph*900 - k*60); c.stroke(); } c.restore(); }
  });
  if (li < 1) P.dark(c, (1 - li)*.85);
};

// ---------------------------------------------------------------- PRESS room, 1998 (o.flash = [times...] for camera flashes, gt)
SET.press = function(c, t, cam, o = {}){
  L(c, cam, .3, c => {
    fillAll(c, '#1F3A6B');
    for (let x = -1400; x < 2400; x += 90){ c.fillStyle = (x/90) % 2 ? '#24447A' : '#1A3260'; c.fillRect(x, -800, 90, 2600); }
    if (o.banner !== false){ box(c, 140, 300, 800, 200, '#F4E3C1', 9, 14); text(c, 'MOSCOW · 1998', 540, 400, 92, {font:FONT_T, weight:400, color:'#D7261E'}); }
    for (const fx of [40, 1010]) P.flag(c, fx, 1300, .9, t, {ph:fx});
    FX.icon(c, 'rocket', 1300, 760, .9, t, {flame:false}); FX.icon(c, 'sputnik', -240, 760, .9, t, {});
  });
  L(c, cam, .55, c => { box(c, -1400, 1250, 3800, 600, '#16294D', 8); box(c, -200, 1180, 1480, 90, '#2B2F38', 8, 6); });
};
// reporters in the front rows (backs + cameras), drawn by the shot on top
SET.reporters = function(c, t, gt, y, flashes = []){
  NP.crowdBack(c, t, y, 7, 3, {s:1.05, cols:['#5E6675', '#7A6A52', '#3A6EA5', '#5E8C61', '#8E3B46']});
  const R = rng(5); for (let i = 0; i < 5; i++){ const x = -40 + i*290 + R()*50, f = flashes.reduce((m, ft) => Math.max(m, 1 - clamp(Math.abs(gt - ft - i*.07)/.12)), 0);
    P.camera(c, x, y - 40 - R()*80, .9, f, {rot:(R() - .5)*.3}); }
};

// ---------------------------------------------------------------- FIELD: Gagarin's landing, 1961 (crowd, farmhouses, sun)
SET.field = function(c, t, cam, o = {}){
  L(c, cam, .1, c => { fillAll(c, grad(c, 0, -300, 0, 1300, SKY.day)); glow(c, 860, 300, 260, 'rgba(255,250,210,.8)'); dot(c, 860, 300, 70, '#FFF6D2', 0); clouds(c, t, [[0, 320, 1.1, 12], [700, 220, 1.4, 8], [1300, 420, .9, 14]]); });
  L(c, cam, .3, c => { poly(c, [[-700, 1150], [-200, 1000], [300, 1080], [800, 980], [1300, 1060], [1800, 1000], [1800, 1400], [-700, 1400]], '#8CC084', 7);
    for (const [hx, col] of [[-300, '#E9D8B4'], [150, '#F4E3C1'], [1100, '#E9D8B4']]){ box(c, hx, 1020, 180, 120, col, 6); poly(c, [[hx - 20, 1020], [hx + 90, 950], [hx + 200, 1020]], '#8A5A33', 6); box(c, hx + 70, 1070, 40, 70, '#5C3B1E', 4); }
    for (let i = 0; i < 4; i++){ const x = ((t*80 + i*450) % 2000) - 400; NP.bird(c, x, 600 + i*50, .4, t + i); } });
  L(c, cam, .6, c => { poly(c, [[-900, 1300], [2000, 1260], [2000, 2400], [-900, 2400]], '#6FAE5E', 8); for (let k = 0; k < 40; k++){ const R = rng(k); line(c, [[-800 + R()*2700, 1340 + R()*400], [-790 + R()*2700, 1310 + R()*400]], 5, '#4C8F43'); } });
  L(c, cam, 1, c => { if (o.crowd !== false){ NP.crowdBack(c, t, 1880, 9, 8, {s:1}); for (const fx of [60, 460, 900]) P.flag(c, fx, 1900, .75, t, {ph:fx}); } });
};

// ---------------------------------------------------------------- ROOF: Moscow rooftop at night (o.star = [x, y, k] Laika star)
SET.roof = function(c, t, cam, o = {}){
  L(c, cam, .06, c => { fillAll(c, grad(c, 0, -500, 0, 1500, [[0, '#070B2A'], [.6, '#1A2458'], [1, '#3B4A84']])); for (const [x, y, r, col] of [[300, 300, 500, 'rgba(120,80,200,.2)'], [900, 600, 420, 'rgba(60,140,220,.18)']]) glow(c, x, y, r, col);
    stars(c, t, 220, 17, -700, -700, 2500, 1900, 1); dot(c, 180, 260, 60, '#FFF6D8', 7); });
  L(c, cam, .2, c => { cathedral(c, 820, 1180, .55, t); kremlin(c, 120, 1200, .5, t, 900);
    for (let i = 0; i < 10; i++){ const bx = -700 + i*260; block(c, bx, 1320, 230, 280 + (i*61 % 160), '#2A3152', t, .5, i + 40); } });
  L(c, cam, .45, c => {
    for (let i = 0; i < 6; i++){ const bx = -800 + i*480; block(c, bx, 1450, 400, 260 + (i*53 % 120), '#353D63', t, .55, i + 60);
      line(c, [[bx + 300, 1450 - 260 - (i*53 % 120)], [bx + 300, 1450 - 420 - (i*53 % 120)]], 6); line(c, [[bx + 260, 1450 - 380 - (i*53 % 120)], [bx + 340, 1450 - 380 - (i*53 % 120)]], 5); }
  });
  L(c, cam, .75, c => {
    // laundry line swaying + chimney smoke + pigeon coop
    const sag = Math.sin(t*1.2)*10; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(-300, 1080); c.quadraticCurveTo(300, 1160 + sag, 900, 1060); c.stroke();
    for (let i = 0; i < 6; i++){ const u = (i + .5)/6, x = lerp(-300, 900, u), y = lerp(1080, 1060, u) + Math.sin(u*Math.PI)*(80 + sag) + 4, sw = Math.sin(t*2 + i)*.08;
      c.save(); c.translate(x, y); c.rotate(sw); box(c, -50, 0, 100, 120 + (i % 2)*30, ['#F1F3F5', '#E03131', '#74C0FC', '#FFD43B', '#F1F3F5', '#8CC084'][i], 6, 6); c.restore(); }
    for (const x of [-420, 1220]){ box(c, x - 60, 1150, 120, 300, '#8A5A44', 8, 4); box(c, x - 76, 1130, 152, 30, '#6E4636', 7, 4); for (let k = 0; k < 3; k++){ const ph = (t*.4 + k/3) % 1; c.globalAlpha = (1 - ph)*.6; dot(c, x + Math.sin(ph*5 + k)*30, 1110 - ph*380, 30 + ph*50, '#9AA3C0', 0); c.globalAlpha = 1; } }
  });
  L(c, cam, 1, c => {
    const fy = 1560; poly(c, [[-1600, fy], [2700, fy], [2700, 3400], [-1600, 3400]], '#4A3B5C', 8); for (let x = -1600; x < 2700; x += 90) line(c, [[x, fy], [x, 3400]], 5, 'rgba(0,0,0,.25)');
    c.beginPath(); c.moveTo(-1600, fy); for (let x = -1600; x <= 2700; x += 80) c.quadraticCurveTo(x + 40, fy + 30, x + 80, fy); c.lineTo(2700, fy - 20); c.lineTo(-1600, fy - 20); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    // TV antennas
    for (const x of [-120, 1120]){ line(c, [[x, fy], [x, fy - 520]], 9); for (let k = 0; k < 4; k++) line(c, [[x - 90 + k*12, fy - 500 + k*50], [x + 90 - k*12, fy - 500 + k*50]], 6); }
    P.snow(c, t, -700, -400, 2600, 2400, 40, 33, .9, 30);
  });
};

// ---------------------------------------------------------------- PAPER backdrop for graphics
SET.paper = function(c, t, cam, o = {}){
  L(c, cam, .5, c => {
    fillAll(c, o.col || '#F1E3C4');
    c.fillStyle = 'rgba(160,110,50,.12)'; for (let y = -600; y < 2600; y += 46) for (let x = -800 + ((y/46) % 2)*23; x < 1900; x += 46){ c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(160,110,50,.25)'; c.lineWidth = 3; for (let k = 0; k < 7; k++){ c.beginPath(); c.arc(540, 960, 300 + k*180 + Math.sin(t + k)*6, 0, TAU); c.stroke(); }
  });
};
})();
