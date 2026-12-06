'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — story sets: full-frame backgrounds and props
//  for story scenes. Every set fills (and over-fills) the frame and keeps
//  moving (flames, dust, cloth, water), so wide shots never feel empty.
//
//  Backgrounds (bg:{type:...}):
//    palace     Babylonian banquet hall: blue glazed bricks, lion frieze, cedar
//               columns, drapes, hanging lamps, plaster panel, tiled floor.
//               o: crowd (back-row guests), writing:['MENE',...] (glowing on the
//               plaster), dark 0..1, fear (red pulse), throne (gold throne).
//    plaster    close-up of the plaster wall by the lampstand (o.writing, o.dark)
//    cityNight  Babylon at night: Ishtar Gate, ziggurat, walls with torches, river.
//               o: army (Persian torches by the river)
//    desert     sunset desert with the ruined ziggurat of Ur and a dig site (1854)
//    mideast    stylised map: Mediterranean, Fertile Crescent, rivers, Arabia, Gulf
//  Icons (icon:'...' or prop):
//    ghosthand cup scales cylinder lampstand table spear torch shovel scroll
//    tablet podium throne char ({who, expr}) crowd aura (eerie light on a wall) handicon shade (dark band behind text)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, rng, glow, text, rr, BG, ICONS} = FX;
const R = rng(1854);

// ---------------------------------------------------------------- small drawing helpers
function poly(c, pts){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
function flame(c, x, y, s, t, seed = 0){
  const f = Math.sin(t*13 + seed)*.12 + Math.sin(t*7.3 + seed*2)*.08;
  glow(c, x, y - 10*s, 120*s, 'rgba(255,190,90,.35)');
  c.save(); c.translate(x, y); c.scale(s*(1 + f*.4), s*(1 - f*.3));
  c.fillStyle = '#FF8C1A'; c.strokeStyle = OL; c.lineWidth = 4;
  c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-22, 4, -18, -26, 0, -52 - f*20); c.bezierCurveTo(18, -26, 22, 4, 0, 10); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#FFE066'; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-11, 0, -9, -16, 0, -32 - f*14); c.bezierCurveTo(9, -16, 11, 0, 0, 6); c.closePath(); c.fill();
  c.restore();
}
function lion(c, x, y, s, t, col = '#F2C14E', dir = 1){
  c.save(); c.translate(x, y); c.scale(s*dir, s); c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 5;
  const st = Math.sin(t*2 + x*.01)*4;
  for (const [lx, ph] of [[-56, 0], [-30, 1], [34, .5], [58, 1.5]]){ c.beginPath(); c.roundRect(lx - 8, 10, 16, 46 + (ph % 1 ? st : -st)*.3, 6); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(0, 6, 76, 30, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-72, 0); c.quadraticCurveTo(-120, -10, -112, -40 + st); c.stroke(); c.beginPath(); c.arc(-112, -44 + st, 8, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#E0901E'; c.beginPath(); c.arc(70, -14, 38, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = col; c.beginPath(); c.arc(80, -12, 24, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = OL; c.beginPath(); c.arc(86, -18, 4, 0, TAU); c.fill(); c.lineWidth = 4; c.beginPath(); c.moveTo(92, -2); c.lineTo(104, -4); c.stroke();
  c.restore();
}
function rosette(c, x, y, r, col = '#FFFFFF', mid = '#F2C14E'){
  c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  for (let i = 0; i < 8; i++){ c.rotate(TAU/8); c.beginPath(); c.ellipse(0, -r*.55, r*.22, r*.45, 0, 0, TAU); c.fill(); c.stroke(); }
  c.fillStyle = mid; c.beginPath(); c.arc(0, 0, r*.28, 0, TAU); c.fill(); c.stroke(); c.restore();
}
function bricks(c, x0, y0, x1, y1, base, o = {}){
  c.fillStyle = base; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const bh = o.bh || 46, bw = o.bw || 110, r = rng(o.seed || 3);
  for (let y = y0, row = 0; y < y1; y += bh, row++){
    for (let x = x0 - (row % 2)*bw/2; x < x1; x += bw){ const v = r(); c.fillStyle = v < .33 ? (o.light || 'rgba(255,255,255,.07)') : v < .66 ? (o.dark || 'rgba(0,0,0,.10)') : 'rgba(0,0,0,0)'; c.fillRect(x + 3, y + 3, bw - 6, bh - 6); }
    c.fillStyle = o.mortar || 'rgba(0,0,0,.28)'; c.fillRect(x0, y, x1 - x0, 4);
    for (let x = x0 - (row % 2)*bw/2; x < x1; x += bw) c.fillRect(x, y, 4, bh);
  }
}
function column(c, x, y0, y1, w, t, o = {}){
  c.save(); c.strokeStyle = OL; c.lineWidth = 8;
  const body = o.col || '#8A5A33', dark = o.dark || '#6B4426', gold = o.gold || '#F2C14E';
  c.fillStyle = body; c.beginPath(); c.rect(x - w/2, y0, w, y1 - y0); c.fill(); c.stroke();
  c.fillStyle = dark; c.fillRect(x + w*.18, y0 + 4, w*.28, y1 - y0 - 8);
  c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x - w*.36, y0 + 4, w*.12, y1 - y0 - 8);
  for (let yy = y0 + 160; yy < y1 - 60; yy += 260){ c.fillStyle = gold; c.beginPath(); c.rect(x - w/2 - 6, yy, w + 12, 26); c.fill(); c.stroke(); }
  // volute capital
  c.fillStyle = gold; c.beginPath(); c.rect(x - w*.9, y0 - 50, w*1.8, 56); c.fill(); c.stroke();
  for (const sx of [-1, 1]){ c.beginPath(); c.arc(x + sx*w*.82, y0 - 22, 30, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(x + sx*w*.82, y0 - 22, 14, 0, TAU*.8); c.stroke(); c.lineWidth = 8; }
  c.fillStyle = gold; c.beginPath(); c.rect(x - w*.75, y1 - 10, w*1.5, 40); c.fill(); c.stroke();
  c.restore();
}
function drape(c, x0, x1, y, depth, t, col = '#6B2D90', dark = '#4B1D66', trim = '#F2C14E'){
  c.save(); c.strokeStyle = OL; c.lineWidth = 7;
  const sw = Math.sin(t*1.3 + x0*.01)*10;
  c.fillStyle = col; c.beginPath(); c.moveTo(x0 - 20, y - 40); c.lineTo(x1 + 20, y - 40); c.lineTo(x1 + 20, y);
  c.quadraticCurveTo((x0 + x1)/2 + sw, y + depth*2, x0 - 20, y); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = dark; c.beginPath(); c.moveTo(x0 + (x1 - x0)*.3, y - 30); c.quadraticCurveTo((x0 + x1)/2 + sw, y + depth*1.4, x0 + (x1 - x0)*.7, y - 30); c.closePath(); c.fill();
  c.strokeStyle = trim; c.lineWidth = 6; for (let i = 0; i <= 14; i++){ const u = i/14, xx = lerp(x0 - 20, x1 + 20, u), yy = y + (1 - Math.pow(2*u - 1, 2))*depth*.95 + Math.sin(t*1.3 + x0*.01)*10*(1 - Math.pow(2*u - 1, 2)); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + Math.sin(t*3 + i)*2, yy + 22); c.stroke(); }
  // side tails
  c.strokeStyle = OL; c.lineWidth = 7; c.fillStyle = col;
  for (const [xx, d] of [[x0 - 20, 1], [x1 + 20, -1]]){ c.beginPath(); c.moveTo(xx, y - 40); c.quadraticCurveTo(xx + d*30 + sw*.5, y + 260, xx + d*10, y + 520); c.lineTo(xx + d*70, y + 520); c.quadraticCurveTo(xx + d*80, y + 200, xx + d*60, y); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
function hangingLamp(c, x, y, t, s = 1){
  const sw = Math.sin(t*1.6 + x)*.06;
  c.save(); c.translate(x, -400); c.rotate(sw);
  c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y + 400 - 40*s); c.stroke();
  c.translate(0, y + 400);
  c.scale(s, s);
  glow(c, 0, -30, 260, 'rgba(255,180,80,.32)');
  c.fillStyle = '#C98A1A'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-70, -10); c.quadraticCurveTo(0, 60, 70, -10); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#F2C14E'; c.beginPath(); c.ellipse(0, -10, 70, 14, 0, 0, TAU); c.fill(); c.stroke();
  c.restore();
  // flames are drawn unrotated so they always point up
  const fx = x + Math.sin(sw)*(y + 400), fy = -400 + Math.cos(sw)*(y + 400) - 16*s;
  flame(c, fx - 30*s, fy, .8*s, t, x); flame(c, fx + 30*s, fy, .8*s, t, x + 3); flame(c, fx, fy - 4*s, 1*s, t, x + 7);
}
function lampstand(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#C98A1A';
  c.beginPath(); c.moveTo(-90, 0); c.lineTo(90, 0); c.lineTo(50, -40); c.lineTo(-50, -40); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.rect(-14, -560, 28, 520); c.fill(); c.stroke();
  for (const yy of [-200, -380]){ c.beginPath(); c.ellipse(0, yy, 34, 14, 0, 0, TAU); c.fill(); c.stroke(); }
  c.lineWidth = 18; c.strokeStyle = OL; c.beginPath(); c.moveTo(-150, -600); c.quadraticCurveTo(-150, -460, 0, -460); c.quadraticCurveTo(150, -460, 150, -600); c.stroke();
  c.lineWidth = 10; c.strokeStyle = '#C98A1A'; c.beginPath(); c.moveTo(-150, -600); c.quadraticCurveTo(-150, -460, 0, -460); c.quadraticCurveTo(150, -460, 150, -600); c.stroke();
  c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#F2C14E';
  for (const xx of [-150, 0, 150]){ c.beginPath(); c.ellipse(xx, -604, 40, 14, 0, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
  for (const xx of [-150, 0, 150]) flame(c, x + xx*s, y - 620*s, 1.15*s, t, xx);
}
function dust(c, t, o = {}){
  const r = rng(o.seed || 9); c.save(); c.fillStyle = o.color || 'rgba(255,230,170,.55)';
  for (let i = 0; i < (o.n || 40); i++){ const x0 = r()*W, y0 = r()*H, sp = 8 + r()*20, ph = r()*TAU; const x = (x0 + Math.sin(t*.6 + ph)*40 + t*sp*.3) % W, y = ((y0 - t*sp) % H + H) % H; c.globalAlpha = .3 + .5*Math.abs(Math.sin(t*1.3 + ph)); c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); }
  c.restore();
}
// glowing words already written on the wall
function wallWriting(c, lines, x, y, size, t, o = {}){
  c.save(); c.font = `400 ${size}px ${FONT_T}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = (o.ls ?? 6) + 'px';
  lines.forEach((L, i) => { const yy = y + i*size*1.05; const pulse = .5 + .5*Math.sin(t*3 + i);
    glow(c, x, yy, size*2.2, `rgba(255,160,50,${.22 + .12*pulse})`);
    c.lineJoin = 'round'; c.lineWidth = size*.18; c.strokeStyle = 'rgba(60,20,0,.85)'; c.strokeText(L, x, yy);
    c.fillStyle = '#FFB347'; c.fillText(L, x, yy); c.fillStyle = `rgba(255,250,220,${.25 + .2*pulse})`; c.fillText(L, x + size*.02, yy - size*.03); });
  c.restore();
}
// back rows of feasting guests (simple silhouettes that sway and raise cups)
function crowdRow(c, y, t, o = {}){
  const r = rng(o.seed || 21), n = o.n || 9, cols = o.cols || ['#7A3B8C', '#1F7A6B', '#C2410C', '#2B6A2E', '#2563EB', '#8E2424', '#B83280', '#D4A017'];
  for (let i = 0; i < n; i++){
    const x = -60 + i*(W + 120)/(n - 1) + (r() - .5)*40, s = (o.s || .9)*(.9 + r()*.2), col = cols[i % cols.length], ph = r()*TAU;
    const sway = Math.sin(t*2.2 + ph)*.06, cheer = Math.max(0, Math.sin(t*1.7 + ph*2));
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(sway); c.strokeStyle = OL; c.lineWidth = 6;
    c.fillStyle = col; c.beginPath(); c.moveTo(-70, 40); c.quadraticCurveTo(-60, -110, 0, -112); c.quadraticCurveTo(60, -110, 70, 40); c.closePath(); c.fill(); c.stroke();
    // arm raising a cup
    const ax = 50, ay = -70, hx = ax + 30, hy = ay - 40 - cheer*50;
    c.lineWidth = 26; c.strokeStyle = OL; c.beginPath(); c.moveTo(ax, ay); c.lineTo(hx, hy); c.stroke(); c.lineWidth = 16; c.strokeStyle = col; c.beginPath(); c.moveTo(ax, ay); c.lineTo(hx, hy); c.stroke();
    c.save(); c.translate(hx, hy - 20); c.scale(.28, .28); ICONS.cup(c, t, {}, null); c.restore();
    c.fillStyle = o.skin || ['#E9B98F', '#D9A47A', '#C98E62', '#E2B48C'][i % 4]; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(0, -160, 46, 52, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#1C130E'; c.beginPath(); c.moveTo(-40, -150); c.quadraticCurveTo(-46, -90, 0, -84); c.quadraticCurveTo(46, -90, 40, -150); c.quadraticCurveTo(0, -128, -40, -150); c.closePath(); if (i % 3 !== 1){ c.fill(); c.stroke(); }
    c.fillStyle = OL; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*16, -172, 6, 0, TAU); c.fill(); }
    c.fillStyle = '#5A1010'; c.beginPath(); c.ellipse(0, -138, 12, 4 + cheer*9, 0, 0, TAU); c.fill();
    const hats = ['#C2410C', '#1F4E79', '#E8D8B0', '#F2C14E']; c.fillStyle = hats[i % 4]; c.beginPath(); c.moveTo(-42, -190); c.lineTo(-34, -236); c.quadraticCurveTo(0, -244, 34, -236); c.lineTo(42, -190); c.quadraticCurveTo(0, -180, -42, -190); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke();
    c.restore();
  }
}

// ---------------------------------------------------------------- backgrounds
BG.palace = function(c, t, o){
  // glazed brick wall
  bricks(c, -600, -600, W + 600, H + 600, '#1D4E8F', {seed:5, light:'rgba(120,180,255,.10)', dark:'rgba(0,10,40,.16)', mortar:'rgba(5,15,40,.45)'});
  // rosette bands
  for (const by of [150, 1010]){ c.fillStyle = '#0F2F5C'; c.fillRect(-600, by - 46, W + 1200, 92); c.fillStyle = '#F2C14E'; c.fillRect(-600, by - 50, W + 1200, 8); c.fillRect(-600, by + 42, W + 1200, 8); for (let x = -560; x < W + 600; x += 104) rosette(c, x, by, 34); }
  // lion frieze
  c.fillStyle = '#163F78'; c.fillRect(-600, 1072, W + 1200, 168); for (let x = -500, i = 0; x < W + 600; x += 300, i++) lion(c, x + ((t*12) % 300), 1150, .8, t + i);
  // plaster panel where the hand writes
  if (o.plaster !== false){ const px = o.px ?? 560, py = o.py ?? 560, pw = 520, ph = 640;
    c.fillStyle = '#F2C14E'; c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.rect(px - pw/2 - 22, py - ph/2 - 22, pw + 44, ph + 44); c.fill(); c.stroke();
    const g = c.createLinearGradient(px - pw/2, 0, px + pw/2, 0); g.addColorStop(0, '#EADCBF'); g.addColorStop(1, '#F6EEDB'); c.fillStyle = g; c.beginPath(); c.rect(px - pw/2, py - ph/2, pw, ph); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(120,90,50,.25)'; c.lineWidth = 3; const r = rng(77); for (let i = 0; i < 9; i++){ const x = px - pw/2 + r()*pw, y = py - ph/2 + r()*ph; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5)*80, y + r()*60); c.lineTo(x + (r() - .5)*120, y + 40 + r()*60); c.stroke(); }
    glow(c, px + 200, py + 140, 520, `rgba(255,190,100,${.25 + .06*Math.sin(t*9)})`);
    if (o.writing) wallWriting(c, o.writing, px, py - (o.writing.length - 1)*70, o.writeSize || 132, t);
  }
  // columns
  for (const [x, w] of [[-20, 140], [1100, 140]]) column(c, x, 230, 1340, w, t);
  if (o.midCols !== false) for (const x of [190, 930]) column(c, x, 300, 1330, 96, t, {col:'#7A4E2B', dark:'#5E3B20'});
  // drapes and lamps
  drape(c, -40, 300, 40, 60, t); drape(c, 780, 1120, 40, 60, t);
  if (o.lamps !== false) for (const [x, y, s] of [[300, 300, .9], [540, 180, 1], [790, 300, .9]]) hangingLamp(c, x, y, t, s);
  // floor
  const fy = 1320; c.fillStyle = '#B5653A'; c.fillRect(-600, fy, W + 1200, H + 600);
  c.save(); c.beginPath(); c.rect(-600, fy, W + 1200, H + 600); c.clip();
  for (let r2 = 0; r2 < 12; r2++){ const y0 = fy + r2*r2*7 + r2*44, y1 = fy + (r2 + 1)*(r2 + 1)*7 + (r2 + 1)*44; for (let i = -12; i < 14; i++){ const sp0 = 80 + r2*14, sp1 = 80 + (r2 + 1)*14; if ((i + r2) % 2) { c.fillStyle = '#E8D5B0'; poly(c, [[W/2 + i*sp0, y0], [W/2 + (i + 1)*sp0, y0], [W/2 + (i + 1)*sp1, y1], [W/2 + i*sp1, y1]]); c.fill(); } } }
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-600, fy, W + 1200, 26);
  c.restore();
  if (o.rug !== false){ c.save(); c.fillStyle = '#9B1C1C'; c.strokeStyle = OL; c.lineWidth = 8; poly(c, [[260, 1420], [820, 1420], [1000, 1960], [80, 1960]]); c.fill(); c.stroke(); c.strokeStyle = '#F2C14E'; c.lineWidth = 8; poly(c, [[300, 1450], [780, 1450], [940, 1940], [140, 1940]]); c.stroke(); for (let i = 0; i < 4; i++) rosette(c, 380 + i*110, 1560 + i*0, 26, '#F2C14E', '#9B1C1C'); c.restore(); }
  if (o.throne){ const tx = o.throneX ?? 540, ty = o.throneY ?? 1330; c.save(); c.translate(tx, ty); c.strokeStyle = OL; c.lineWidth = 9;
    c.fillStyle = '#7A1F1F'; c.beginPath(); c.rect(-190, -70, 380, 70); c.fill(); c.stroke();
    c.fillStyle = '#F2C14E'; c.beginPath(); c.moveTo(-150, -70); c.lineTo(-150, -560); c.quadraticCurveTo(0, -660, 150, -560); c.lineTo(150, -70); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#6B2D90'; c.beginPath(); c.moveTo(-110, -90); c.lineTo(-110, -520); c.quadraticCurveTo(0, -590, 110, -520); c.lineTo(110, -90); c.closePath(); c.fill(); c.stroke();
    rosette(c, 0, -470, 40); for (const sx of [-1, 1]) lion(c, sx*210, -80, .7, t, '#F2C14E', -sx);
    c.restore(); }
  if (o.crowd) crowdRow(c, o.crowdY ?? 1300, t, {seed:o.crowdSeed || 21, n:o.crowdN || 9, s:o.crowdS || .95});
  dust(c, t, {n:36});
  if (o.dark){ c.fillStyle = `rgba(8,6,24,${o.dark})`; c.fillRect(-600, -600, W + 1200, H + 1200); if (o.writing && o.plaster !== false) wallWriting(c, o.writing, o.px ?? 560, (o.py ?? 560) - (o.writing.length - 1)*70, o.writeSize || 132, t); }
  if (o.fear){ const p = .5 + .5*Math.sin(t*6); c.fillStyle = `rgba(160,20,20,${.12 + .1*p})`; c.fillRect(-600, -600, W + 1200, H + 1200); }
};
BG.plaster = function(c, t, o){
  bricks(c, -600, -600, W + 600, H + 600, '#1D4E8F', {seed:8, light:'rgba(120,180,255,.10)', dark:'rgba(0,10,40,.16)', mortar:'rgba(5,15,40,.45)'});
  const x0 = -40, x1 = W + 40, y0 = 180, y1 = 1500;
  c.fillStyle = '#F2C14E'; c.strokeStyle = OL; c.lineWidth = 12; c.beginPath(); c.rect(x0, y0 - 30, x1 - x0, y1 - y0 + 60); c.fill(); c.stroke();
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#EFE2C6'); g.addColorStop(1, '#E2D1AC'); c.fillStyle = g; c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.fill(); c.stroke();
  // plaster texture: trowel marks, cracks, stains
  const r = rng(31); c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
  for (let i = 0; i < 26; i++){ c.fillStyle = `rgba(150,120,80,${.04 + r()*.05})`; c.beginPath(); c.ellipse(r()*W, y0 + r()*(y1 - y0), 60 + r()*140, 20 + r()*40, r()*3, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(110,80,40,.35)'; c.lineWidth = 3; for (let i = 0; i < 7; i++){ let x = r()*W, y = y0 + r()*(y1 - y0); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++){ x += (r() - .5)*90; y += 30 + r()*50; c.lineTo(x, y); } c.stroke(); }
  c.restore();
  // rosette border along the top and bottom
  for (const by of [y0 - 90, y1 + 96]){ c.fillStyle = '#0F2F5C'; c.fillRect(-600, by - 46, W + 1200, 92); for (let x = -560; x < W + 600; x += 104) rosette(c, x, by, 34); }
  // lampstand light pooling on the plaster (from the right)
  const fl = .5 + .5*Math.sin(t*11) + .3*Math.sin(t*5.3);
  glow(c, o.lightX ?? 1000, o.lightY ?? 520, 900, `rgba(255,170,70,${.26 + .05*fl})`);
  if (o.lampstand !== false) lampstand(c, o.lsX ?? 1010, o.lsY ?? 1880, o.lsS ?? 1.35, t);
  if (o.writing) wallWriting(c, o.writing, o.wx ?? 520, o.wy ?? 760, o.writeSize || 170, t);
  dust(c, t, {n:30, seed:4});
  if (o.dark){ c.fillStyle = `rgba(8,6,24,${o.dark})`; c.fillRect(-600, -600, W + 1200, H + 1200); }
  if (o.fear){ const p = .5 + .5*Math.sin(t*6); c.fillStyle = `rgba(160,20,20,${.1 + .1*p})`; c.fillRect(-600, -600, W + 1200, H + 1200); }
};
BG.cityNight = function(c, t, o){
  const g = c.createLinearGradient(0, -600, 0, H); g.addColorStop(0, '#070B26'); g.addColorStop(.55, '#26245E'); g.addColorStop(1, '#4A2F6B'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  const r = rng(12); for (let i = 0; i < 140; i++){ const x = r()*(W + 600) - 300, y = r()*1000 - 300, s = r()*2.4 + .6; c.globalAlpha = .4 + .6*Math.abs(Math.sin(t*1.4 + i)); c.fillStyle = '#FFF'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } c.globalAlpha = 1;
  glow(c, 820, 260, 300, 'rgba(255,245,200,.3)'); c.fillStyle = '#FFF4CC'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.arc(820, 260, 110, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(200,180,130,.35)'; for (const [x, y, rr2] of [[790, 230, 22], [850, 300, 16], [840, 220, 12]]){ c.beginPath(); c.arc(x, y, rr2, 0, TAU); c.fill(); }
  // ziggurat
  c.save(); c.translate(250, 1050); c.fillStyle = '#3B2F5C'; c.strokeStyle = OL; c.lineWidth = 8;
  for (let i = 0; i < 6; i++){ const w = 520 - i*76, h = 92; c.beginPath(); c.rect(-w/2, -h*(i + 1), w, h); c.fill(); c.stroke(); if (i % 2 === 0) for (let k = -2; k <= 2; k++){ c.fillStyle = `rgba(255,190,90,${.6 + .4*Math.sin(t*3 + i + k)})`; c.fillRect(k*44 - 8, -h*(i + 1) + 30, 16, 26); c.fillStyle = '#3B2F5C'; } }
  c.fillStyle = '#4A3B70'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-30, -560); c.lineTo(30, -560); c.lineTo(40, 0); c.closePath(); c.fill(); c.stroke();
  c.restore();
  // palms
  for (const [x, y, s] of [[60, 1180, 1], [1000, 1150, .9], [720, 1210, .7]]){ c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#2A2140'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(10, -200, 0, -380); c.lineTo(18, -380); c.quadraticCurveTo(30, -200, 14, 0); c.closePath(); c.fill(); c.stroke(); for (let i = 0; i < 7; i++){ const a = -Math.PI/2 + (i - 3)*.45 + Math.sin(t*1.2 + i)*.04; c.beginPath(); c.moveTo(8, -380); c.quadraticCurveTo(8 + Math.cos(a)*120, -380 + Math.sin(a)*120 - 40, 8 + Math.cos(a)*220, -380 + Math.sin(a)*200 + 60); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#1F5C45'; c.stroke(); } c.restore(); }
  // city wall with crenellations and torches
  const wy = 1100; c.fillStyle = '#2C3E73'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.rect(-600, wy, W + 1200, 330); c.fill(); c.stroke();
  bricks(c, -600, wy + 4, W + 600, wy + 326, '#2C3E73', {seed:6, bh:40, bw:96, light:'rgba(140,180,255,.08)', mortar:'rgba(0,0,30,.4)'});
  c.fillStyle = '#2C3E73'; for (let x = -600; x < W + 600; x += 90){ poly(c, [[x, wy], [x, wy - 30], [x + 20, wy - 30], [x + 20, wy - 56], [x + 46, wy - 56], [x + 46, wy - 30], [x + 66, wy - 30], [x + 66, wy]]); c.fill(); c.stroke(); }
  // Ishtar Gate
  c.save(); c.translate(o.gateX ?? 640, wy + 330); c.fillStyle = '#1D5FB4'; c.strokeStyle = OL; c.lineWidth = 9;
  c.beginPath(); c.rect(-200, -620, 400, 620); c.fill(); c.stroke();
  for (const sx of [-1, 1]){ c.beginPath(); c.rect(sx*200 - (sx < 0 ? 90 : 0), -720, 90, 720); c.fill(); c.stroke(); for (let x = 0; x < 3; x++){ c.beginPath(); c.rect(sx*200 - (sx < 0 ? 90 : 0) + x*30, -750, 20, 30); c.fill(); c.stroke(); } }
  for (const [yy, dir] of [[-500, 1], [-340, -1]]) for (const xx of [-110, 110]) lion(c, xx, yy, .55, t, '#F2C14E', dir);
  c.fillStyle = '#0A0F24'; c.beginPath(); c.moveTo(-90, 0); c.lineTo(-90, -230); c.arc(0, -230, 90, Math.PI, 0); c.lineTo(90, 0); c.closePath(); c.fill(); c.stroke();
  glow(c, 0, -120, 160, 'rgba(255,170,60,.35)');
  c.restore();
  for (const x of [80, 330, 900, 1040]){ c.fillStyle = '#5A3A1E'; c.fillRect(x - 6, wy - 40, 12, 60); flame(c, x, wy - 44, 1.1, t, x); }
  // river with moon reflection
  const ry = wy + 330; const rg = c.createLinearGradient(0, ry, 0, H + 600); rg.addColorStop(0, '#1B2A5E'); rg.addColorStop(1, '#0B1230'); c.fillStyle = rg; c.fillRect(-600, ry, W + 1200, H + 600);
  c.strokeStyle = 'rgba(255,240,190,.55)'; c.lineWidth = 6; for (let i = 0; i < 9; i++){ const y = ry + 40 + i*44, w = 160 - i*8 + Math.sin(t*2 + i)*20; c.beginPath(); c.moveTo(820 - w/2 + Math.sin(t + i)*10, y); c.lineTo(820 + w/2 + Math.sin(t + i)*10, y); c.stroke(); }
  c.strokeStyle = 'rgba(160,190,255,.25)'; c.lineWidth = 4; for (let i = 0; i < 14; i++){ const y = ry + 30 + (i*53) % 520, x = ((i*173 + t*30) % (W + 200)) - 100; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70, y); c.stroke(); }
  if (o.army){ for (let i = 0; i < 14; i++){ const x = ((i*97 + t*(40 + (i % 3)*12)) % (W + 400)) - 200, y = ry + 120 + (i % 4)*60; c.fillStyle = '#5A3A1E'; c.fillRect(x - 3, y - 50, 6, 50); flame(c, x, y - 54, .7, t, i); } }
  dust(c, t, {n:24, seed:15, color:'rgba(200,210,255,.35)'});
};
BG.desert = function(c, t, o){
  const g = c.createLinearGradient(0, -600, 0, 1200); g.addColorStop(0, '#3B2C6B'); g.addColorStop(.45, '#E8590C'); g.addColorStop(.8, '#FFB347'); g.addColorStop(1, '#FFD8A8'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  glow(c, 760, 760, 420, 'rgba(255,230,150,.55)'); c.fillStyle = '#FFE8A3'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.arc(760, 760, 130, 0, TAU); c.fill(); c.stroke();
  for (const [x, y, s] of [[120, 360, 1], [640, 250, .8], [960, 420, .9]]){ const xx = ((x + t*14) % (W + 400)) - 200; c.fillStyle = 'rgba(255,220,200,.75)'; for (const [dx, dy, rr2] of [[0, 0, 50], [56, -18, 60], [116, 0, 46]]){ c.beginPath(); c.arc(xx + dx*s, y + dy*s, rr2*s, 0, TAU); c.fill(); } }
  // ruined ziggurat of Ur
  c.save(); c.translate(o.zx ?? 560, 1150); c.fillStyle = '#C7925B'; c.strokeStyle = OL; c.lineWidth = 8;
  for (let i = 0; i < 3; i++){ const w = 860 - i*240, h = 150; c.beginPath(); c.moveTo(-w/2, -h*i); c.lineTo(-w/2 + 30, -h*(i + 1)); c.lineTo(-w/2 + 80, -h*(i + 1) + 14); c.lineTo(w/2 - 60, -h*(i + 1)); c.lineTo(w/2 - 24, -h*(i + 1) + 22); c.lineTo(w/2, -h*i); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(90,50,20,.25)'; for (let k = 0; k < 6; k++) c.fillRect(-w/2 + 40 + k*(w - 80)/6, -h*i - h + 30, 34, 20); c.fillStyle = '#C7925B'; }
  c.fillStyle = '#B07A45'; c.beginPath(); c.moveTo(-90, 0); c.lineTo(-60, -380); c.lineTo(60, -380); c.lineTo(90, 0); c.closePath(); c.fill(); c.stroke();
  c.restore();
  // dunes
  for (const [y, col, amp, ph] of [[1150, '#E3A866', 40, 0], [1300, '#D4924F', 60, 1.3], [1480, '#C47F3E', 50, 2.1]]){ c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-600, H + 600); for (let x = -600; x <= W + 600; x += 40) c.lineTo(x, y + Math.sin(x*.006 + ph)*amp); c.lineTo(W + 600, H + 600); c.closePath(); c.fill(); c.stroke(); }
  // dig site: tent, scaffold, crates, palms
  c.save(); c.translate(150, 1330); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#F4EBD8'; poly(c, [[-140, 0], [0, -200], [140, 0]]); c.fill(); c.stroke(); c.fillStyle = '#C92A2A'; poly(c, [[-80, 0], [0, -200], [-40, 0]]); c.fill(); c.stroke(); c.fillStyle = '#3B2A1A'; poly(c, [[-20, 0], [0, -90], [20, 0]]); c.fill(); c.restore();
  c.save(); c.translate(900, 1380); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#8A5A2B'; for (const [x, y] of [[0, 0], [70, 0], [34, -60]]){ c.beginPath(); c.rect(x - 34, y - 60, 68, 60); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 34, y - 60); c.lineTo(x + 34, y); c.stroke(); } c.restore();
  for (const [x, y, s] of [[1010, 1240, .8], [40, 1210, .7]]){ c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#7A4E2B'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(10, -200, 0, -380); c.lineTo(18, -380); c.quadraticCurveTo(30, -200, 14, 0); c.closePath(); c.fill(); c.stroke(); for (let i = 0; i < 7; i++){ const a = -Math.PI/2 + (i - 3)*.45 + Math.sin(t*1.2 + i)*.05; c.beginPath(); c.moveTo(8, -380); c.quadraticCurveTo(8 + Math.cos(a)*120, -420 + Math.sin(a)*120, 8 + Math.cos(a)*220, -320 + Math.sin(a)*200); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#2F7D55'; c.stroke(); } c.restore(); }
  // the trench where the cylinders were found
  if (o.trench !== false){ c.fillStyle = '#7A4A22'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.ellipse(o.tx ?? 560, o.ty ?? 1560, 260, 60, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#5A3418'; c.beginPath(); c.ellipse(o.tx ?? 560, (o.ty ?? 1560) + 14, 210, 40, 0, 0, TAU); c.fill(); }
  dust(c, t, {n:30, seed:7, color:'rgba(255,230,180,.5)'});
};
BG.mideast = function(c, t, o){
  c.fillStyle = '#E9D7A8'; c.fillRect(-600, -600, W + 1200, H + 1200);
  // seas
  const sea = (pts) => { c.fillStyle = '#4DA3E0'; c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke(); };
  sea([[-600, -600], [160, -600], [180, 200], [140, 420], [190, 640], [130, 820], [-600, 900]]);
  sea([[1240, 1060], [980, 1120], [860, 1240], [800, 1360], [860, 1420], [1000, 1380], [1240, 1300]]);
  sea([[-600, 1500], [-100, 1480], [60, 1560], [120, 1800], [80, 2600], [-600, 2600]]);
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5; for (let i = 0; i < 9; i++){ const y = -100 + i*110, x = -300 + Math.sin(t + i)*20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y - 12, x + 80, y); c.stroke(); }
  // fertile crescent
  c.save(); c.globalAlpha = .9; c.strokeStyle = '#9CCB6B'; c.lineWidth = 150; c.lineCap = 'round'; c.beginPath(); c.moveTo(260, 760); c.quadraticCurveTo(320, 240, 640, 360); c.quadraticCurveTo(820, 460, 940, 1130); c.stroke(); c.restore();
  // Arabian desert dunes
  c.strokeStyle = 'rgba(170,120,60,.45)'; c.lineWidth = 6; for (let i = 0; i < 16; i++){ const x = 200 + (i % 5)*150 + (i % 2)*60, y = 1250 + Math.floor(i/5)*120; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y - 30, x + 80, y); c.stroke(); }
  // mountains (Zagros)
  for (let i = 0; i < 6; i++){ const x = 900 + (i % 2)*90, y = 300 + i*120; c.fillStyle = '#B0895A'; c.strokeStyle = OL; c.lineWidth = 6; poly(c, [[x - 50, y + 40], [x, y - 40], [x + 50, y + 40]]); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; poly(c, [[x - 14, y - 18], [x, y - 40], [x + 14, y - 18]]); c.fill(); }
  // rivers
  c.strokeStyle = '#2B7BC0'; c.lineCap = 'round';
  for (const [w, col] of [[22, OL], [12, '#4DA3E0']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(420, 260); c.bezierCurveTo(520, 520, 560, 700, 640, 900); c.bezierCurveTo(700, 1050, 820, 1130, 900, 1180); c.stroke(); c.beginPath(); c.moveTo(640, 240); c.bezierCurveTo(720, 460, 760, 640, 760, 860); c.bezierCurveTo(790, 1000, 850, 1120, 900, 1180); c.stroke(); }
  // palms along the rivers
  for (const [x, y] of [[560, 640], [700, 980], [610, 1010], [760, 760]]){ c.save(); c.translate(x, y); c.scale(.35, .35); c.strokeStyle = OL; c.lineWidth = 12; c.fillStyle = '#7A4E2B'; c.beginPath(); c.rect(-10, -160, 20, 160); c.fill(); c.stroke(); for (let i = 0; i < 5; i++){ const a = -Math.PI/2 + (i - 2)*.6; c.beginPath(); c.moveTo(0, -160); c.quadraticCurveTo(Math.cos(a)*80, -200 + Math.sin(a)*60, Math.cos(a)*140, -140 + Math.sin(a)*120); c.lineWidth = 26; c.strokeStyle = OL; c.stroke(); c.lineWidth = 14; c.strokeStyle = '#2F7D55'; c.stroke(); } c.restore(); }
  // compass rose
  c.save(); c.translate(940, 1680); c.fillStyle = '#FFFDF5'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E03131'; poly(c, [[0, -64], [14, 0], [-14, 0]]); c.fill(); c.stroke(); c.fillStyle = '#17120F'; poly(c, [[0, 64], [14, 0], [-14, 0]]); c.fill(); text(c, 'N', 0, -96, 34, {color:OL}); c.restore();
  // parchment border
  c.strokeStyle = '#8A5A2B'; c.lineWidth = 24; c.strokeRect(14, 14, W - 28, H - 28); c.strokeStyle = OL; c.lineWidth = 6; c.strokeRect(2, 2, W - 4, H - 4); c.strokeRect(28, 28, W - 56, H - 56);
};

// ---------------------------------------------------------------- icons / props (drawn at the origin, ~200 px across)
ICONS.ghosthand = function(c, t, o){
  const a = o.alpha ?? 1; if (a <= 0) return;
  const wr = o.writing ? Math.sin(t*30)*4 : 0;
  c.save(); c.globalAlpha *= a; c.rotate(-.35 + (o.writing ? Math.sin(t*14)*.04 : Math.sin(t*2)*.05));
  glow(c, 30, 40, 260, 'rgba(255,200,120,.45)');
  // fading wrist: wisps that dissolve into nothing (no arm)
  for (let i = 0; i < 5; i++){ const k = i/5; c.fillStyle = `rgba(255,236,210,${.55*(1 - k)})`; c.beginPath(); c.ellipse(60 + i*26 + Math.sin(t*6 + i)*6, 150 + i*30, 46 - i*7, 30 - i*4, .6, 0, TAU); c.fill(); }
  c.strokeStyle = OL; c.lineWidth = 9; c.lineJoin = 'round'; c.lineCap = 'round';
  const skin = '#FBEFE3', shade = '#EBD3BD';
  // palm
  c.fillStyle = skin; c.beginPath(); c.moveTo(-40, -10); c.quadraticCurveTo(-56, 60, -10, 110); c.lineTo(70, 120); c.quadraticCurveTo(100, 60, 74, 0); c.quadraticCurveTo(20, -30, -40, -10); c.closePath(); c.fill(); c.stroke();
  // curled fingers
  for (const [x, y] of [[10, -20], [40, -12], [64, 2]]){ c.beginPath(); c.ellipse(x, y, 18, 24, .2, 0, TAU); c.fill(); c.stroke(); }
  // index finger writing (extended down-left)
  c.beginPath(); c.moveTo(-36, 0); c.quadraticCurveTo(-70, -60, -96 + wr, -120); c.quadraticCurveTo(-110 + wr, -140, -92 + wr, -150); c.quadraticCurveTo(-74, -146, -60, -100); c.quadraticCurveTo(-40, -50, -8, -18); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(-96 + wr, -136, 8, 5, -.9, 0, TAU); c.fill();
  // thumb
  c.fillStyle = skin; c.beginPath(); c.moveTo(-40, 40); c.quadraticCurveTo(-90, 20, -96, -10); c.quadraticCurveTo(-90, -30, -70, -20); c.quadraticCurveTo(-50, 10, -24, 20); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = shade; c.beginPath(); c.ellipse(40, 70, 34, 26, -.3, 0, TAU); c.fill();
  // spark at the fingertip
  if (o.writing){ c.fillStyle = '#FFE066'; for (let i = 0; i < 5; i++){ const ang = t*20 + i*1.3, rr2 = 16 + (i*7 + t*60) % 30; c.globalAlpha = a*(1 - rr2/46); c.beginPath(); c.arc(-100 + wr + Math.cos(ang)*rr2, -150 + Math.sin(ang)*rr2, 5, 0, TAU); c.fill(); } }
  c.restore();
};
ICONS.cup = function(c, t, o){
  c.save(); c.strokeStyle = OL; c.lineWidth = 9; c.lineJoin = 'round';
  c.fillStyle = '#F2C14E'; c.beginPath(); c.moveTo(-80, -90); c.lineTo(80, -90); c.quadraticCurveTo(80, 10, 14, 26); c.lineTo(14, 70); c.lineTo(60, 96); c.lineTo(-60, 96); c.lineTo(-14, 70); c.lineTo(-14, 26); c.quadraticCurveTo(-80, 10, -80, -90); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = o.empty ? '#C98A1A' : '#7A1030'; c.beginPath(); c.ellipse(0, -90, 80, 18, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-44, -40, 10, 30, .1, 0, TAU); c.fill();
  c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, -30, 12, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke();
  c.fillStyle = '#3A86FF'; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*42, -52, 8, 0, TAU); c.fill(); c.stroke(); }
  const sp = .5 + .5*Math.sin(t*6); c.fillStyle = `rgba(255,255,240,${sp})`; c.beginPath(); c.arc(56, -70, 6, 0, TAU); c.fill();
  c.restore();
};
ICONS.scales = function(c, t, o){
  const tilt = (o.tilt ?? .3) + Math.sin(t*3)*.03;
  c.save(); c.strokeStyle = OL; c.lineWidth = 9; c.lineJoin = 'round'; c.fillStyle = '#C98A1A';
  c.beginPath(); c.moveTo(-70, 120); c.lineTo(70, 120); c.lineTo(30, 96); c.lineTo(-30, 96); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.rect(-10, -100, 20, 200); c.fill(); c.stroke();
  c.beginPath(); c.arc(0, -110, 16, 0, TAU); c.fill(); c.stroke();
  c.save(); c.translate(0, -100); c.rotate(tilt); c.lineWidth = 14; c.beginPath(); c.moveTo(-130, 0); c.lineTo(130, 0); c.stroke(); c.lineWidth = 8; c.strokeStyle = '#F2C14E'; c.beginPath(); c.moveTo(-130, 0); c.lineTo(130, 0); c.stroke(); c.restore();
  for (const sx of [-1, 1]){ const ex = sx*130*Math.cos(tilt), ey = -100 + sx*130*Math.sin(tilt);
    c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 50, ey + 90); c.moveTo(ex, ey); c.lineTo(ex + 50, ey + 90); c.stroke();
    c.lineWidth = 8; c.fillStyle = '#F2C14E'; c.beginPath(); c.moveTo(ex - 64, ey + 90); c.quadraticCurveTo(ex, ey + 130, ex + 64, ey + 90); c.closePath(); c.fill(); c.stroke();
    if (sx < 0 && o.crown !== false){ c.save(); c.translate(ex, ey + 70); c.scale(.28, .28); FX.icon(c, 'crown', 0, 0, 1, t); c.restore(); }
  }
  c.restore();
};
ICONS.cylinder = function(c, t, o){
  c.save(); c.strokeStyle = OL; c.lineWidth = 9; c.lineJoin = 'round'; c.rotate(o.rot ?? -.12);
  c.fillStyle = '#C98B57'; c.beginPath(); c.moveTo(-150, -70); c.quadraticCurveTo(0, -100, 150, -70); c.quadraticCurveTo(170, 0, 150, 70); c.quadraticCurveTo(0, 100, -150, 70); c.quadraticCurveTo(-170, 0, -150, -70); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#A86E3E'; c.beginPath(); c.ellipse(-152, 0, 22, 70, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#B87E4A'; c.beginPath(); c.ellipse(152, 0, 20, 70, 0, 0, TAU); c.fill(); c.stroke();
  // cuneiform wedges in rows
  c.fillStyle = '#6B4423'; const r = rng(5); for (let row = 0; row < 5; row++){ const y = -50 + row*24; for (let x = -118; x < 120; x += 16 + r()*10){ const s = 5 + r()*4; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s*1.2, y - s); c.lineTo(x + s*.3, y + s*.8); c.closePath(); c.fill(); if (r() < .3){ c.beginPath(); c.moveTo(x + 6, y - 2); c.lineTo(x + 16, y); c.lineTo(x + 6, y + 3); c.fill(); } } }
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-20, -58, 110, 10, 0, 0, TAU); c.fill();
  if (o.glow){ const p = .5 + .5*Math.sin(t*5); c.strokeStyle = `rgba(255,220,120,${.5 + .4*p})`; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 200 + p*10, 120 + p*8, 0, 0, TAU); c.stroke(); }
  c.restore();
};
ICONS.table = function(c, t, o){
  // long banquet table seen from the front; o.w = width (default 1100)
  const w = o.w || 1100; c.save(); c.strokeStyle = OL; c.lineWidth = 9; c.lineJoin = 'round';
  // food first (sits on the top edge)
  const r = rng(o.seed || 3);
  for (let x = -w/2 + 70; x < w/2 - 50; x += 120 + r()*40){ const k = r();
    if (k < .3){ c.fillStyle = '#7B2CBF'; for (const [dx, dy] of [[0, 0], [-16, -14], [16, -14], [0, -28], [-8, 14], [8, 14]]){ c.beginPath(); c.arc(x + dx, -40 + dy, 13, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); } c.lineWidth = 9; }
    else if (k < .55){ c.fillStyle = '#D9A066'; c.beginPath(); c.ellipse(x, -34, 54, 30, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#A86E3E'; c.lineWidth = 4; for (const dx of [-24, 0, 24]){ c.beginPath(); c.moveTo(x + dx - 6, -52); c.lineTo(x + dx + 6, -40); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 9; }
    else if (k < .8){ c.save(); c.translate(x, -60); c.scale(.42, .42); ICONS.cup(c, t, {}); c.restore(); }
    else { c.fillStyle = '#B5653A'; c.beginPath(); c.moveTo(x - 30, -20); c.quadraticCurveTo(x - 46, -70, x - 16, -96); c.lineTo(x - 14, -120); c.lineTo(x + 14, -120); c.lineTo(x + 16, -96); c.quadraticCurveTo(x + 46, -70, x + 30, -20); c.closePath(); c.fill(); c.stroke(); }
  }
  // tabletop + cloth
  c.fillStyle = '#7A4E2B'; c.beginPath(); c.rect(-w/2, -24, w, 40); c.fill(); c.stroke();
  c.fillStyle = o.cloth || '#F4EBD8'; c.beginPath(); c.moveTo(-w/2 - 10, 0); c.lineTo(w/2 + 10, 0); c.lineTo(w/2 + 10, 150); for (let x = w/2; x > -w/2; x -= 60) c.quadraticCurveTo(x - 30, 176, x - 60, 150); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = o.band || '#B3262E'; c.fillRect(-w/2 - 6, 60, w + 12, 26); c.strokeRect(-w/2 - 6, 60, w + 12, 26);
  for (let x = -w/2 + 40; x < w/2; x += 100) rosette(c, x, 73, 12, '#F2C14E', '#B3262E');
  c.restore();
};
ICONS.spear = function(c, t, o){ c.save(); c.strokeStyle = OL; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 260); c.lineTo(0, -300); c.stroke(); c.strokeStyle = '#8A5A2B'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 256); c.lineTo(0, -296); c.stroke(); c.fillStyle = '#CED4DA'; c.strokeStyle = OL; c.lineWidth = 7; poly(c, [[0, -400], [26, -310], [0, -290], [-26, -310]]); c.fill(); c.stroke(); c.restore(); };
ICONS.torch = function(c, t, o){ c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#7A4E2B'; c.beginPath(); c.rect(-12, -40, 24, 200); c.fill(); c.stroke(); c.fillStyle = '#5A3A1E'; c.beginPath(); c.rect(-20, -60, 40, 34); c.fill(); c.stroke(); c.restore(); flame(c, 0, -60, 1.6, t, 3); };
ICONS.shovel = function(c, t, o){ c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#8A5A2B'; c.beginPath(); c.rect(-9, -240, 18, 260); c.fill(); c.stroke(); c.beginPath(); c.rect(-40, -270, 80, 26); c.fill(); c.stroke(); c.fillStyle = '#ADB5BD'; c.beginPath(); c.moveTo(-50, 20); c.lineTo(50, 20); c.lineTo(40, 110); c.quadraticCurveTo(0, 140, -40, 110); c.closePath(); c.fill(); c.stroke(); c.restore(); };
ICONS.scroll = function(c, t, o){ c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#F4EBD8'; c.beginPath(); c.rect(-110, -70, 220, 140); c.fill(); c.stroke(); c.fillStyle = '#D9C28A'; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*112, 0, 18, 84, 0, 0, TAU); c.fill(); c.stroke(); } c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 5; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(-80, -40 + i*26); c.lineTo(80 - (i % 2)*30, -40 + i*26); c.stroke(); } c.restore(); };
ICONS.tablet = function(c, t, o){ c.save(); c.strokeStyle = OL; c.lineWidth = 9; c.fillStyle = '#C98B57'; c.beginPath(); c.roundRect(-110, -140, 220, 280, 26); c.fill(); c.stroke(); c.fillStyle = '#6B4423'; const r = rng(9); for (let y = -110; y < 120; y += 26) for (let x = -86; x < 86; x += 18 + r()*8){ c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 8, y - 6); c.lineTo(x + 2, y + 6); c.closePath(); c.fill(); } c.restore(); };
ICONS.throne = function(c, t, o){ c.save(); c.strokeStyle = OL; c.lineWidth = 9; c.fillStyle = '#F2C14E'; c.beginPath(); c.moveTo(-90, 120); c.lineTo(-90, -150); c.quadraticCurveTo(0, -200, 90, -150); c.lineTo(90, 120); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#6B2D90'; c.beginPath(); c.rect(-60, -110, 120, 150); c.fill(); c.stroke(); c.fillStyle = '#C98A1A'; c.beginPath(); c.rect(-110, 30, 220, 40); c.fill(); c.stroke(); c.restore(); };
ICONS.podium = function(c, t, o){
  c.save(); c.strokeStyle = OL; c.lineWidth = 10; c.lineJoin = 'round';
  for (const [x, h, n, col] of [[0, 300, '1', '#FFC93C'], [-300, 210, '2', '#CED4DA'], [300, 140, '3', '#E8A05C']]){ c.fillStyle = col; c.beginPath(); c.rect(x - 150, -h, 300, h); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x - 136, -h + 12, 40, h - 24); text(c, n, x, -h/2 + 6, 150, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:18}); }
  c.restore();
};
ICONS.char = function(c, t, o){ c.save(); c.beginPath(); c.arc(0, 0, 178, 0, TAU); c.clip(); c.fillStyle = o.bg || '#F4EBD8'; c.fillRect(-200, -200, 400, 400); CAST.toon(c, o.who || 'persian1', 0, o.y ?? 500, o.s ?? 1.05, {expr:o.expr || 'stern', t, armR:o.armR, hold:o.hold, holdS:o.holdS}); c.restore(); };
ICONS.crowd = function(c, t, o){ crowdRow(c, 0, t, {seed:o.seed || 31, n:o.n || 7, s:o.s || .8}); };
ICONS.lampstand = function(c, t, o){ lampstand(c, 0, 300, .5, t); };
// an eerie light gathering on a wall (before the hand shows up): {r, color}
ICONS.aura = function(c, t, o){
  const r = o.r || 280, pulse = .85 + .15*Math.sin(t*7);
  glow(c, 0, 0, r*1.3*pulse, o.color || 'rgba(255,190,110,.55)');
  glow(c, 0, 0, r*.55*pulse, 'rgba(255,245,215,.7)');
  for (let i = 0; i < 14; i++){ const a = i*2.4 + t*(.6 + (i % 3)*.25), d = r*(.25 + ((i*37) % 10)/14) * (1 - ((t*.5 + i*.13) % 1)*.6);
    c.fillStyle = `rgba(255,236,180,${.75 - (i % 4)*.12})`; c.beginPath(); c.arc(Math.cos(a)*d, Math.sin(a)*d*1.1, 5 + (i % 3)*3, 0, TAU); c.fill(); }
};
// a soft dark band (to make big text readable over a busy set): {w, h, color, fade:'down'|'up'|'both'}
ICONS.shade = function(c, t, o){
  const w = o.w || 1400, h = o.h || 700, col = o.color || '0,0,0', a = o.alpha ?? .7, f = o.fade || 'down';
  const g = c.createLinearGradient(0, -h/2, 0, h/2);
  if (f === 'down'){ g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.6, `rgba(${col},${a*.75})`); g.addColorStop(1, `rgba(${col},0)`); }
  else if (f === 'up'){ g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.4, `rgba(${col},${a*.75})`); g.addColorStop(1, `rgba(${col},${a})`); }
  else { g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.3, `rgba(${col},${a})`); g.addColorStop(.7, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); }
  c.fillStyle = g; c.fillRect(-w/2, -h/2, w, h);
};
ICONS.handicon = function(c, t, o){ ICONS.ghosthand(c, t, {alpha:1, writing:true}); };

window.SETS = {flame, lion, rosette, bricks, column, drape, hangingLamp, lampstand, dust, wallWriting, crowdRow};
})();
