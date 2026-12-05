'use strict';
// =====================================================================
//  HUMMINGBIRD — 2.5D sets, each drawn in parallax layers (NP.layer). No blur.
//  Every set keeps something alive: clouds, a windmill, swaying trees and flowers,
//  butterflies and bees by day, fireflies and stars by night, steam, snow, a condor.
//    garden  — Mauricio's back garden (house, picket fence, flower beds, gnome, bird bath).
//              o.night 0..1, o.dawn 0..1, o.gold 0..1 (sunrise light), o.sunUp 0..1 (sun rising),
//              o.frost 0..1, o.closed 0..1 (flowers fold up), o.main(c) draws in the main layer, o.fg (front leaves)
//    kitchen — Mauricio's kitchen (window onto the garden, clock, shelves, checkered table)
//    andes   — snowy Andes peaks, condor, snowfall, rocky ledge
//    paper   — Comandante paper backdrop with slow rays and drifting doodles, for graphics
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade, P} = NP;
const L = (c, cam, f, fn) => NP.layer(c, cam, f, fn);
const SET = NP.SET = {};
const HB = window.HB, mix = HB.mix;

// ---------------------------------------------------------------- shared bits
function cloud(c, x, y, s, col = '#FFFFFF', ol = 'rgba(120,150,190,.5)'){
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = ol; c.lineWidth = 6;
  c.beginPath(); for (const [dx, dy, r] of [[0, 0, 60], [64, -30, 74], [146, -6, 62], [80, 20, 64], [-50, 18, 44]]){ c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); } c.fill(); c.stroke(); c.fill(); c.restore();
}
function clouds(c, t, list, col, ol){ for (const [x, y, s, sp] of list){ const xx = ((x + t*sp) % 3000 + 3000) % 3000 - 1000; cloud(c, xx, y, s, col, ol); } }
SET.cloud = cloud;
function roundTree(c, x, y, s, col, t){
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t*1.1 + x*.01)*5;
  poly(c, [[-18, 0], [-12, -190], [12, -190], [20, 0]], '#7A4E2D', 6);
  line(c, [[0, -130], [-56, -200]], 14, OL); line(c, [[0, -130], [-56, -200]], 7, '#7A4E2D'); line(c, [[0, -150], [50, -220]], 14, OL); line(c, [[0, -150], [50, -220]], 7, '#7A4E2D');
  c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath();
  for (const [dx, dy, r] of [[0, -270, 120], [-100, -215, 86], [100, -215, 90], [-56, -330, 86], [60, -330, 90]]){ c.moveTo(dx + sw + r, dy); c.arc(dx + sw, dy, r, 0, TAU); }
  c.fill(); c.stroke(); c.fill();
  c.fillStyle = shade(col, 1.18); for (const [dx, dy, r] of [[-34, -320, 34], [64, -262, 26], [-90, -230, 22]]){ c.beginPath(); c.arc(dx + sw, dy, r, 0, TAU); c.fill(); }
  c.restore();
}
SET.roundTree = roundTree;
function butterfly(c, x, y, s, t, col = '#FF922B'){
  const f = Math.abs(Math.sin(t*14)); c.save(); c.translate(x, y); c.scale(s, s);
  for (const sx of [-1, 1]){ c.save(); c.scale(sx*(.3 + .7*f), 1); c.beginPath(); c.ellipse(26, -16, 28, 22, -.4, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    c.beginPath(); c.ellipse(20, 16, 18, 14, .4, 0, TAU); c.fillStyle = shade(col, .85); c.fill(); c.stroke(); c.restore(); }
  line(c, [[0, -22], [0, 24]], 8); line(c, [[0, -22], [-10, -40]], 3); line(c, [[0, -22], [10, -40]], 3);
  c.restore();
}
function bee(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); const f = Math.sin(t*50)*.5;
  for (const sx of [-1, 1]){ c.save(); c.rotate(-.4 + sx*.25 + f*.3); c.beginPath(); c.ellipse(sx*4, -26, 12, 20, 0, 0, TAU); c.fillStyle = 'rgba(230,248,255,.85)'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); c.restore(); }
  c.beginPath(); c.ellipse(0, 0, 28, 20, 0, 0, TAU); c.fillStyle = '#FFD43B'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  line(c, [[-6, -18], [-6, 18]], 6); line(c, [[8, -16], [8, 16]], 6); dot(c, 26, -4, 4, OL, 0);
  c.restore();
}
function fireflies(c, t, x0, y0, w, h, n, a, seed = 5){
  const R = rng(seed); for (let i = 0; i < n; i++){ const px = x0 + ((R()*w + Math.sin(t*.7 + i)*40) % w), py = y0 + R()*h + Math.sin(t*1.1 + i*2)*30, on = .5 + .5*Math.sin(t*3 + i*1.9);
    if (on < .25) continue; glow(c, px, py, 30, `rgba(255,240,120,${.7*on*a})`); dot(c, px, py, 5, `rgba(255,250,190,${on*a})`, 0); }
}
function stars(c, t, a, seed = 9){
  if (a <= 0) return; const R = rng(seed); c.fillStyle = '#FFFFFF';
  for (let i = 0; i < 90; i++){ const x = -500 + R()*2100, y = -700 + R()*1500, r = 1.5 + R()*3.5, tw = .5 + .5*Math.sin(t*2 + i); c.globalAlpha = a*(.4 + .6*tw); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}
function windmill(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  poly(c, [[-40, 0], [-24, -260], [24, -260], [40, 0]], '#E9ECEF', 6);
  c.save(); c.translate(0, -260); c.rotate(t*.8); for (let k = 0; k < 4; k++){ c.rotate(TAU/4); poly(c, [[-10, 0], [-22, -160], [22, -160], [10, 0]], '#FFFFFF', 5); } dot(c, 0, 0, 14, '#ADB5BD', 5); c.restore();
  c.restore();
}
function gnome(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.ellipse(0, -60, 54, 64, 0, 0, TAU); c.fillStyle = '#3B5BDB'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(-40, -120); c.quadraticCurveTo(0, -60, 40, -120); c.lineTo(0, -40); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.stroke();
  dot(c, 0, -134, 30, '#FFE3C2', 6); dot(c, 0, -128, 9, '#FF8FA3', 3);
  poly(c, [[-38, -150], [0, -260], [38, -150]], '#E03131', 6);
  c.restore();
}
function birdbath(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  poly(c, [[-30, 0], [-18, -150], [18, -150], [30, 0]], '#CED4DA', 6);
  c.beginPath(); c.ellipse(0, -160, 120, 30, 0, 0, TAU); c.fillStyle = '#ADB5BD'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.ellipse(0, -164, 96, 18, 0, 0, TAU); c.fillStyle = '#74C0FC'; c.fill();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-30 + Math.sin(t*2)*10, -166, 26, 4, 0, 0, TAU); c.fill();
  c.restore();
}
function picket(c, x0, x1, y, h, col, frost = 0){
  line(c, [[x0, y - h*.3], [x1, y - h*.3]], 26, OL); line(c, [[x0, y - h*.3], [x1, y - h*.3]], 14, col); line(c, [[x0, y - h*.75], [x1, y - h*.75]], 26, OL); line(c, [[x0, y - h*.75], [x1, y - h*.75]], 14, col);
  for (let x = x0; x < x1; x += 70){ poly(c, [[x - 24, y], [x - 24, y - h + 20], [x, y - h - 12], [x + 24, y - h + 20], [x + 24, y]], col, 6);
    if (frost > 0){ c.globalAlpha = frost; poly(c, [[x - 20, y - h + 22], [x, y - h - 6], [x + 20, y - h + 22]], '#FFFFFF', 0); c.globalAlpha = 1; } }
}

// ---------------------------------------------------------------- THE GARDEN (horizon ~ y 1060, grass from y 1180)
SET.garden = function(c, t, cam, o = {}){
  const n = o.night || 0, dw = o.dawn || 0, gd = o.gold || 0, fr = o.frost || 0, cl = o.closed ?? n*.9;
  const sk = (day, dawn, gold, night) => mix(mix(mix(day, dawn, dw), gold, gd), night, n);
  // sky
  L(c, cam, .05, c => {
    fillAll(c, grad(c, 0, -900, 0, 1150, [[0, sk('#4DA8EE', '#5B6FB8', '#6FA0DC', '#0A1438')], [1, sk('#D6F0FF', '#FFB894', '#FFD58A', '#2B3C80')]]));
    stars(c, t, n);
    if (n > .05){ c.globalAlpha = n; glow(c, 800, 300, 260, 'rgba(220,230,255,.6)'); dot(c, 800, 300, 74, '#F8F4DC', 6); c.fillStyle = 'rgba(200,190,150,.5)'; for (const [mx, my, r] of [[780, 280, 14], [820, 320, 10], [790, 330, 7]]){ c.beginPath(); c.arc(mx, my, r, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    const sunA = 1 - n; if (sunA > .02){ const sy = o.sunUp != null ? lerp(1150, 420, ease(o.sunUp)) : 260; c.globalAlpha = sunA; glow(c, 820, sy, 420, gd || dw ? 'rgba(255,190,110,.8)' : 'rgba(255,250,220,.7)'); dot(c, 820, sy, 80, gd || dw ? '#FFC870' : '#FFF6C9', 6); c.globalAlpha = 1; }
    clouds(c, t, [[0, 200, 1.1, 14], [1000, 110, 1.4, 9], [1800, 330, .9, 18], [600, 430, .7, 12]], sk('#FFFFFF', '#FFD6C4', '#FFE8C2', '#3A4A86'), n > .5 ? 'rgba(20,30,70,.5)' : 'rgba(120,150,190,.5)');
  });
  // far hills, windmill, distant trees
  L(c, cam, .15, c => {
    c.fillStyle = sk('#9BCF8E', '#8E9FB5', '#B6C98A', '#1E3354'); c.strokeStyle = OL; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-1400, 1100); c.quadraticCurveTo(-600, 780, 100, 960); c.quadraticCurveTo(700, 1080, 1300, 860); c.quadraticCurveTo(1900, 740, 2500, 980); c.lineTo(2500, 1400); c.lineTo(-1400, 1400); c.closePath(); c.fill(); c.stroke();
    windmill(c, 1060, 900, .6, t);
    for (let i = 0; i < 12; i++){ const tx = -900 + i*260 + (i % 3)*40; c.fillStyle = sk('#5E9E57', '#6C7C93', '#7F9D5A', '#16294A'); c.beginPath(); c.arc(tx, 1010 + (i % 2)*20, 56 + (i % 3)*12, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = sk('#79B86B', '#7D8DA6', '#97B26F', '#1A2E50'); c.beginPath(); c.moveTo(-1400, 1060); c.quadraticCurveTo(-200, 990, 600, 1040); c.quadraticCurveTo(1500, 1100, 2500, 1030); c.lineTo(2500, 1500); c.lineTo(-1400, 1500); c.closePath(); c.fill(); c.stroke();
  });
  // house, trees, fence
  L(c, cam, .38, c => {
    roundTree(c, 980, 1140, 1.35, sk('#3E8E41', '#4D6B70', '#5E8E3A', '#163024'), t);
    roundTree(c, -120, 1120, 1.1, sk('#4FAF50', '#56767A', '#6B9A42', '#183528'), t + 2);
    // Mauricio's house (left)
    const wall = sk('#F6D7A7', '#D9B9B0', '#F6CF94', '#4A4560');
    box(c, -620, 520, 600, 640, wall, 8, 4);
    for (let i = 1; i < 10; i++) line(c, [[-620, 520 + i*64], [-20, 520 + i*64]], 3, 'rgba(0,0,0,.12)');
    poly(c, [[-680, 540], [-320, 300], [40, 540]], sk('#C0392B', '#94505A', '#C2502F', '#3A2238'), 8);
    const lit = clamp(n*1.5);
    box(c, -470, 640, 190, 200, mix(sk('#A5D8FF', '#C7B8E0', '#FFE0A8', '#24305E'), '#FFE08A', lit), 8, 6);
    if (lit > 0){ glow(c, -375, 740, 260, `rgba(255,220,120,${.5*lit})`); }
    line(c, [[-375, 640], [-375, 840]], 7); line(c, [[-470, 740], [-280, 740]], 7);
    c.fillStyle = '#E8590C'; c.globalAlpha = .9; c.beginPath(); c.moveTo(-470, 644); c.quadraticCurveTo(-430, 720, -470, 836); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-280, 644); c.quadraticCurveTo(-320, 720, -280, 836); c.closePath(); c.fill(); c.globalAlpha = 1;
    box(c, -200, 820, 130, 340, sk('#8C5A3C', '#7A5A5A', '#8C5A3C', '#2E2234'), 8, 6); dot(c, -96, 990, 8, '#FFD43B', 4);
    box(c, -500, 1070, 160, 60, '#C0392B', 6, 10); for (let k = 0; k < 3; k++) P.daisy(c, -470 + k*50, 1080, .5, t, ['#FF6B9A', '#FFD43B', '#B197FC'][k], cl);
    picket(c, 0, 2400, 1180, 190, sk('#FFFFFF', '#E9DDE8', '#FFF4DE', '#5A6488'), fr);
    picket(c, -1400, -620, 1180, 190, sk('#FFFFFF', '#E9DDE8', '#FFF4DE', '#5A6488'), fr);
    if (n > .1) fireflies(c, t, -400, 700, 1700, 450, 14, n);
    if (n < .6){ c.globalAlpha = 1 - n; for (let i = 0; i < 2; i++){ const bx = ((t*90 + i*900) % 2200) - 600, by = 420 + i*120 + Math.sin(t*2 + i)*30; NP.bird(c, bx, by, .32, t + i, '#3B3F4A'); } c.globalAlpha = 1; }
  });
  // flower beds
  L(c, cam, .66, c => {
    c.fillStyle = sk('#6DBE5A', '#6E8C79', '#8DB85A', '#1B3A2C'); c.strokeStyle = OL; c.lineWidth = 7;
    c.beginPath(); c.moveTo(-1500, 1240); c.quadraticCurveTo(540, 1190, 2600, 1240); c.lineTo(2600, 2200); c.lineTo(-1500, 2200); c.closePath(); c.fill(); c.stroke();
    // a bed of soil along the fence
    c.fillStyle = sk('#8C5A3C', '#7A5E5A', '#8C5A3C', '#2A2030'); c.beginPath(); c.moveTo(-1500, 1300); c.quadraticCurveTo(540, 1250, 2600, 1300); c.lineTo(2600, 1360); c.quadraticCurveTo(540, 1310, -1500, 1360); c.closePath(); c.fill(); c.stroke();
    const R = rng(21);
    for (let i = 0; i < 16; i++){ const fx = -1100 + i*230 + R()*60, kind = i % 4;
      if (kind === 0) P.beebalm(c, fx, 1320, .9 + R()*.3, t, {closed:cl});
      else if (kind === 1) P.daisy(c, fx, 1325, 1.2, t, '#FF8FB1', cl);
      else if (kind === 2) P.daisy(c, fx, 1320, 1.1, t, '#B197FC', cl);
      else P.beebalm(c, fx, 1325, .8, t, {closed:cl, col:'#F03E3E'}); }
    gnome(c, 1180, 1340, .9, t); birdbath(c, -760, 1340, 1.1, t);
    if (n < .6){ c.globalAlpha = 1 - n*1.6; butterfly(c, 300 + Math.sin(t*.9)*260, 980 + Math.sin(t*1.7)*60, .9, t, '#FF922B'); butterfly(c, 1000 + Math.cos(t*.7)*200, 1080 + Math.sin(t*2.1)*50, .7, t + 1, '#74C0FC');
      bee(c, -200 + Math.sin(t*1.3)*120, 1140 + Math.cos(t*2.4)*40, .9, t); c.globalAlpha = 1; }
    if (fr > 0){ c.globalAlpha = fr*.8; const F = rng(5); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 70; i++){ c.beginPath(); c.arc(-1200 + F()*3600, 1240 + F()*700, 3 + F()*4, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  });
  // main layer: lawn + whatever the shot puts here
  L(c, cam, 1, c => {
    c.fillStyle = sk('#7ACC63', '#7B9A85', '#9BC764', '#1F4232'); c.strokeStyle = OL; c.lineWidth = 7;
    c.beginPath(); c.moveTo(-1700, 1560); c.quadraticCurveTo(540, 1500, 2800, 1560); c.lineTo(2800, 2800); c.lineTo(-1700, 2800); c.closePath(); c.fill(); c.stroke();
    const R = rng(8); c.strokeStyle = sk('#4C9F38', '#5A7A66', '#6E9A3E', '#163026'); c.lineWidth = 6;
    for (let i = 0; i < 40; i++){ const gx = -1200 + R()*3500, gy = 1600 + R()*700, sw = Math.sin(t*2 + i)*4; c.beginPath(); c.moveTo(gx - 12, gy); c.lineTo(gx - 6 + sw, gy - 30); c.moveTo(gx, gy); c.lineTo(gx + 4 + sw, gy - 40); c.moveTo(gx + 12, gy); c.lineTo(gx + 14 + sw, gy - 28); c.stroke(); }
    for (const [sx, sy] of [[180, 1700], [420, 1820], [700, 1960]]){ c.beginPath(); c.ellipse(sx, sy, 90, 30, 0, 0, TAU); c.fillStyle = sk('#CED4DA', '#B5ADB8', '#E2D2B0', '#3A4258'); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
    if (fr > 0){ c.globalAlpha = fr*.85; const F = rng(6); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 90; i++){ c.beginPath(); c.arc(-1400 + F()*4000, 1560 + F()*900, 3 + F()*5, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    if (n > 0){ c.fillStyle = `rgba(8,14,46,${.28*n})`; c.fillRect(-1700, -1600, 4500, 4500); }
    if (o.main) o.main(c);
  });
  // foreground leaves framing the bottom corners
  if (o.fg !== false) L(c, cam, 1.3, c => {
    const lc = sk('#2F8A3B', '#3E5A50', '#4A7A32', '#0E2418');
    for (const [x, y, r, s] of [[-80, 2060, -.5, 1.4], [40, 2140, -.1, 1.1], [1140, 2080, .6, 1.4], [1020, 2160, .2, 1.1]]){ const sw = Math.sin(t*1.2 + x)*.05;
      c.save(); c.translate(x, y); c.rotate(r + sw); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-120, -220, 0, -420); c.quadraticCurveTo(120, -220, 0, 0); c.closePath(); c.fillStyle = lc; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); line(c, [[0, -20], [0, -380]], 5, 'rgba(255,255,255,.25)'); c.restore(); }
  });
  if (n > 0){ c.fillStyle = `rgba(10,16,60,${.18*n})`; c.fillRect(0, 0, W, H); }
};

// ---------------------------------------------------------------- THE KITCHEN (table top at y ~ 1480)
SET.kitchen = function(c, t, cam, o = {}){
  L(c, cam, .2, c => {
    fillAll(c, '#FFE8A3');
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = -800; x < 2000; x += 120) for (let y = -600; y < 1100; y += 120){ c.beginPath(); c.arc(x + ((y/120) % 2)*60, y, 14, 0, TAU); c.fill(); }
    // tiles
    for (let x = -1000; x < 2200; x += 90) for (let y = 1000; y < 2400; y += 90){ c.fillStyle = ((x + y)/90) % 2 ? '#4DABF7' : '#E7F5FF'; c.fillRect(x, y, 90, 90); }
    line(c, [[-1000, 1000], [2200, 1000]], 10);
  });
  L(c, cam, .4, c => {
    // window onto the garden (a hummingbird zips past outside)
    box(c, 560, 260, 420, 460, '#A5D8FF', 10, 10);
    c.save(); c.beginPath(); c.rect(560, 260, 420, 460); c.clip();
    c.fillStyle = '#D6F0FF'; c.fillRect(560, 260, 420, 300); c.fillStyle = '#7ACC63'; c.fillRect(560, 560, 420, 200);
    SET.roundTree(c, 880, 640, .6, '#3E8E41', t);
    for (let k = 0; k < 3; k++) P.trumpet(c, 610 + k*110, 680, .5, -1.2 - k*.3, t);
    const u = (t*.45) % 1; P.hb(c, lerp(500, 1050, u), 420 + Math.sin(u*TAU*2)*60, .32, t, {fly:true, expr:'happy'});
    c.restore();
    line(c, [[770, 260], [770, 720]], 10); line(c, [[560, 490], [980, 490]], 10);
    c.fillStyle = '#E03131'; for (const sx of [560, 980]){ c.beginPath(); c.moveTo(sx, 250); c.quadraticCurveTo(sx + (sx < 700 ? 70 : -70), 480, sx, 720); c.lineTo(sx + (sx < 700 ? -40 : 40), 720); c.lineTo(sx + (sx < 700 ? -40 : 40), 250); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
    // clock
    P.clockSpin(c, 200, 330, .9, t, 1.4);
    // shelf + jars
    box(c, -60, 640, 480, 26, '#8C5A3C', 7, 4);
    for (let k = 0; k < 4; k++){ box(c, -30 + k*112, 520, 82, 120, ['#FFD43B', '#FF8787', '#69DB7C', '#B197FC'][k], 6, 14); box(c, -36 + k*112, 500, 94, 30, '#ADB5BD', 6, 8); }
    // hanging pans
    for (const [px, r] of [[1060, 70], [1180, 56]]){ line(c, [[px, 560], [px, 640]], 6); dot(c, px, 640 + r, r, '#495057', 7); }
  });
  // table (o.behind draws in the main layer before the table, o.main after it)
  L(c, cam, 1, c => {
    if (o.behind) o.behind(c);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.moveTo(-500, 1480); c.lineTo(1580, 1480); c.lineTo(1700, 2600); c.lineTo(-620, 2600); c.closePath(); c.fill();
    c.save(); c.clip(); for (let x = -700; x < 1800; x += 110) for (let y = 1480; y < 2600; y += 110){ if (((x + 700)/110 + (y - 1480)/110) % 2 < 1){ c.fillStyle = '#E03131'; c.fillRect(x + (y - 1480)*.06, y, 110, 110); } } c.restore();
    c.beginPath(); c.moveTo(-500, 1480); c.lineTo(1580, 1480); c.stroke();
    if (o.main) o.main(c);
  });
};

// ---------------------------------------------------------------- THE ANDES (ledge top at y ~ 1500)
SET.andes = function(c, t, cam, o = {}){
  L(c, cam, .05, c => { fillAll(c, grad(c, 0, -900, 0, 1200, [[0, '#3D7CC9'], [1, '#D7ECFF']])); glow(c, 880, 220, 360, 'rgba(255,255,240,.8)'); dot(c, 880, 220, 66, '#FFFBEA', 6);
    clouds(c, t, [[0, 250, 1.0, 10], [1100, 140, 1.3, 7], [1900, 380, .8, 14]], '#FFFFFF'); });
  L(c, cam, .14, c => {
    for (const [px, h, w] of [[-600, 640, 700], [200, 820, 760], [1000, 700, 700], [1700, 760, 720]]){ poly(c, [[px - w/2, 1250], [px, 1250 - h], [px + w/2, 1250]], '#8FA9C9', 7);
      poly(c, [[px - w*.18, 1250 - h*.64], [px, 1250 - h], [px + w*.18, 1250 - h*.64], [px + w*.08, 1250 - h*.58], [px, 1250 - h*.66], [px - w*.08, 1250 - h*.58]], '#FFFFFF', 5); }
  });
  L(c, cam, .32, c => {
    for (const [px, h, w] of [[-300, 900, 900], [700, 1060, 980], [1500, 860, 900]]){ poly(c, [[px - w/2, 1400], [px - w*.1, 1400 - h*.8], [px, 1400 - h], [px + w*.12, 1400 - h*.85], [px + w/2, 1400]], '#6C7F99', 8);
      c.save(); path(c, [[px - w/2, 1400], [px - w*.1, 1400 - h*.8], [px, 1400 - h], [px + w*.12, 1400 - h*.85], [px + w/2, 1400]]); c.clip(); c.fillStyle = '#56677F'; c.beginPath(); c.moveTo(px, 1400 - h); c.lineTo(px + w/2, 1400); c.lineTo(px + w, 1400); c.lineTo(px + w, 1400 - h); c.closePath(); c.fill(); c.restore();
      poly(c, [[px - w*.26, 1400 - h*.56], [px - w*.1, 1400 - h*.8], [px, 1400 - h], [px + w*.12, 1400 - h*.85], [px + w*.24, 1400 - h*.6], [px + w*.1, 1400 - h*.52], [px, 1400 - h*.64], [px - w*.12, 1400 - h*.5]], '#F8F9FA', 6); }
    // condor gliding
    const cx = ((t*70) % 2200) - 500, cy = 520 + Math.sin(t*.8)*40; c.save(); c.translate(cx, cy); c.rotate(Math.sin(t)*.06);
    c.beginPath(); c.moveTo(-170, -10); c.quadraticCurveTo(-80, -50, 0, 0); c.quadraticCurveTo(80, -50, 170, -10); c.quadraticCurveTo(80, -14, 0, 14); c.quadraticCurveTo(-80, -14, -170, -10); c.closePath(); c.fillStyle = '#212529'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    dot(c, 16, -6, 12, '#FFFFFF', 4); c.restore();
  });
  L(c, cam, .6, c => { NP.motes(c, t, -300, -200, 1700, 1800, 40, 'rgba(255,255,255,.9)', 4); });
  L(c, cam, 1, c => {
    c.fillStyle = '#7B6F66'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-900, 1520); c.lineTo(-200, 1470); c.lineTo(500, 1500); c.lineTo(1100, 1460); c.lineTo(2000, 1510); c.lineTo(2000, 2800); c.lineTo(-900, 2800); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#665B53'; for (const [rx, ry, rw] of [[-100, 1700, 220], [700, 1820, 300], [300, 2050, 260]]){ c.beginPath(); c.ellipse(rx, ry, rw, rw*.35, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-900, 1520); c.lineTo(-200, 1470); c.lineTo(500, 1500); c.lineTo(1100, 1460); c.lineTo(2000, 1510); c.lineTo(2000, 1560); c.quadraticCurveTo(1100, 1520, 500, 1560); c.quadraticCurveTo(-200, 1530, -900, 1570); c.closePath(); c.fill(); c.lineWidth = 6; c.stroke();
    if (o.main) o.main(c);
  });
  L(c, cam, 1.2, c => { NP.motes(c, t*1.4, -400, -300, 1900, 2600, 26, 'rgba(255,255,255,.95)', 9); });
};

// ---------------------------------------------------------------- PAPER (graphics backdrop)
SET.paper = function(c, t, cam, o = {}){
  L(c, cam, .2, c => {
    fillAll(c, o.col || '#FFF4D6');
    c.save(); c.translate(540, 900); c.rotate(t*.08); for (let k = 0; k < 16; k++){ c.rotate(TAU/16); c.fillStyle = k % 2 ? 'rgba(255,214,120,.22)' : 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-180, -2000); c.lineTo(180, -2000); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = 'rgba(215,38,30,.08)'; for (let y = -400; y < 2400; y += 46) for (let x = -400; x < 1500; x += 46){ const d = Math.min(Math.abs(x - 540), 900)/900; if ((x + y) % 92 === 0) { c.beginPath(); c.arc(x, y, 4 + d*6, 0, TAU); c.fill(); } }
  });
  L(c, cam, .5, c => {
    const R = rng(o.seed || 3); for (let i = 0; i < 10; i++){ const x = R()*1300 - 100, y = ((R()*2200 - t*(30 + R()*30)) % 2200 + 2200) % 2200 - 200, r = R()*TAU + t*.4;
      c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha = .35; if (i % 3 === 0){ c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, 0, 0, 24); c.fill(); c.stroke(); }
      else if (i % 3 === 1){ P.trumpet(c, 0, 0, .35, 0, t); } else { c.fillStyle = '#FFE14D'; c.strokeStyle = OL; c.lineWidth = 4; MAU.star(c, 0, 0, 22, 9, 5); c.fill(); c.stroke(); } c.restore(); }
    c.globalAlpha = 1;
  });
  if (o.main) L(c, cam, 1, o.main);
};
})();
