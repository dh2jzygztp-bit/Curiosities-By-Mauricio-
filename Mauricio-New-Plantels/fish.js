'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — pets & home props (made for the goldfish shorts)
//  Crisp vector drawings in the kit's style: thick dark outline, flat colours,
//  one soft highlight. Everything is a pure function of time.
//
//    FISH.goldfish(c, x, y, s, o)   a goldfish, (x,y) = body centre, faces right (o.flip faces left).
//        o: {t, expr, swim (tail speed 0..2), look:[x,y], blink, squash, tilt, mouth, bubbles}
//        expr: normal wow scared flinch glare happy love tired smug determined
//    FISH.tank(c, x, y, w, h, o, inner)   aquarium standing on (x, y) = bottom centre.
//        o: {t, castle:{x:.7, s:.6}, plants, bubbler, ripples:[[t0, x, y]], lid}
//        inner(c, g) draws the fish inside the water; g = {L, R, T, B, wy} (water box).
//    FISH.castle(c, x, y, s, t)   little aquarium castle, (x,y) = bottom centre.
//    FISH.dresser(c, x, y, w, h)  wooden dresser, (x,y) = top-surface centre.
//    FISH.hand(c, x, y, s, rot, o) big kid hand with the index finger out (pajama cuff), points along +x.
//    FISH.foodCan(c, x, y, s, rot)  FISH.flakes(c, t, x, y, t0, o)
//    FISH.lever(c, x, y, s, k)      k = 0 up .. 1 pressed
//    FISH.clock(c, x, y, r, hours)  wall clock; hours = 8.5 → 8:30
//    FISH.fishCar(c, x, y, s, o, inner)  the Israeli "fish-operated vehicle": a tank on a wheeled cart with a camera pole.
//    FISH.bedBack / FISH.bedFront(c, x, y, s)   a tiny bed (draw the fish between the two).
//    FISH.rings(c, t, x, y, o)      expanding sound rings.
//    FISH.stopwatch(c, x, y, s, label)   FISH.poster(c, x, y, s, k, face)
//  Props are also registered as icons (FX.ICONX), so `scene` props can use
//  {icon:'goldfish', opt:{expr:'happy'}}, 'castle', 'foodcan', 'lever', 'fishcar', 'stopwatch'.
// =====================================================================
(function(){
const {TAU, OL, clamp, lerp, rng, text, glow, rr} = FX;
const FONT_T = FX.FONT_T;

// ---------------------------------------------------------------- goldfish
const FEXPR = {
  normal:    {eye:'n',  pupil:24, brow:[0, 0],     mouth:'o'},
  wow:       {eye:'n',  pupil:17, brow:[-.25, -12], mouth:'open', big:1.12},
  scared:    {eye:'n',  pupil:9,  brow:[-.45, -16], mouth:'wavy', big:1.14, sweat:1, tremble:1},
  flinch:    {eye:'shut', brow:[-.35, 6],          mouth:'grit'},
  glare:     {eye:'lid', pupil:15, brow:[.55, 8],   mouth:'frown', lid:.5},
  happy:     {eye:'arc', brow:[-.2, -10],          mouth:'smile', blush:1},
  love:      {eye:'heart', pupil:22, brow:[-.2, -12], mouth:'smile', blush:1.3},
  tired:     {eye:'lid', pupil:18, brow:[-.2, 2],   mouth:'wavy', lid:.62, flatLid:1, bags:1},
  smug:      {eye:'lid', pupil:16, brow:[.2, 0],    mouth:'smirk', lid:.42, flatLid:1},
  determined:{eye:'n',  pupil:20, brow:[.4, 4],     mouth:'grit'},
};
const ORANGE = '#FF7A12', ORANGE_D = '#E05A00', ORANGE_L = '#FFB14A', BELLY = '#FFD98F';

function finPath(c, pts){ c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) c.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); c.closePath(); }
function fill(c, col, lw = 8){ c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); }

function goldfish(c, x, y, s, o = {}){
  const t = o.t || 0, E = FEXPR[o.expr] || FEXPR.normal, sw = o.swim ?? 1;
  const tr = E.tremble ? Math.sin(t*60)*2.5 : 0;
  const wag = Math.sin(t*(5 + 7*sw))*(.14 + .12*sw);
  const sq = o.squash || 1;
  c.save(); c.translate(x + tr, y); c.rotate(o.tilt || 0); c.scale(o.flip ? -s : s, s); c.scale(1/Math.sqrt(sq), sq);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // tail (behind body)
  c.save(); c.translate(-112, 0); c.rotate(wag);
  const f1 = Math.sin(t*7)*10, f2 = Math.cos(t*6)*10;
  finPath(c, [[8, -18], [-40, -70], [-150, -128 + f1], [-128, -60], [-104, -8], [-128, 40], [-150, 126 + f2], [-40, 70], [8, 18]]);
  fill(c, ORANGE, 9);
  c.save(); finPath(c, [[8, -18], [-40, -70], [-150, -128 + f1], [-128, -60], [-104, -8], [-128, 40], [-150, 126 + f2], [-40, 70], [8, 18]]); c.clip();
  c.strokeStyle = ORANGE_L; c.lineWidth = 7; for (const a of [-.75, -.4, .4, .75]){ c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(Math.PI + a)*170, Math.sin(Math.PI + a)*170); c.stroke(); }
  c.restore(); c.restore();
  // dorsal fin
  const df = Math.sin(t*5)*8;
  finPath(c, [[-62, -78], [-70, -150 + df], [-10, -152 + df], [20, -142 + df*.6], [46, -88]]); fill(c, ORANGE, 9);
  c.save(); finPath(c, [[-62, -78], [-70, -150 + df], [-10, -152 + df], [20, -142 + df*.6], [46, -88]]); c.clip(); c.strokeStyle = ORANGE_L; c.lineWidth = 6; for (const xx of [-40, -14, 12]){ c.beginPath(); c.moveTo(xx, -84); c.lineTo(xx - 8, -150); c.stroke(); } c.restore();
  // pelvic + anal fins (behind body)
  finPath(c, [[-70, 70], [-110, 128 + df*.5], [-56, 118], [-40, 104], [-30, 86]]); fill(c, ORANGE, 8);
  finPath(c, [[10, 84], [-6, 140 - df*.5], [40, 120], [50, 100], [44, 82]]); fill(c, ORANGE, 8);
  // body
  const body = () => { c.beginPath(); c.moveTo(152, 6); c.bezierCurveTo(152, -66, 84, -100, 4, -98); c.bezierCurveTo(-68, -96, -108, -54, -124, -12); c.lineTo(-124, 12); c.bezierCurveTo(-108, 56, -66, 94, 4, 94); c.bezierCurveTo(86, 96, 152, 70, 152, 6); c.closePath(); };
  const g = c.createLinearGradient(0, -100, 0, 96); g.addColorStop(0, ORANGE_D); g.addColorStop(.45, ORANGE); g.addColorStop(.78, ORANGE_L); g.addColorStop(1, BELLY);
  body(); c.fillStyle = g; c.fill();
  c.save(); body(); c.clip();
  c.strokeStyle = 'rgba(160,50,0,.28)'; c.lineWidth = 5;               // scales
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++){ const sx = -86 + i*34 + (row % 2)*17, sy = -54 + row*34; if (sx > 40 && sy < 0) continue; c.beginPath(); c.arc(sx, sy, 17, -.2*Math.PI, 1.2*Math.PI, true); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(40, -70, 70, 16, -.12, 0, TAU); c.fill();
  c.fillStyle = BELLY; c.globalAlpha = .55; c.beginPath(); c.ellipse(10, 82, 110, 24, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.restore();
  body(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  // gill
  c.strokeStyle = 'rgba(150,40,0,.55)'; c.lineWidth = 7; c.beginPath(); c.moveTo(18, -62); c.quadraticCurveTo(-4, 0, 20, 60); c.stroke();
  // pectoral fin (in front of body)
  c.save(); c.translate(12, 46); c.rotate(Math.sin(t*8)*.16);
  const fan = () => { const a0 = 1.95, a1 = 2.95, r = 70, n = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a0)*r, Math.sin(a0)*r);
    for (let i = 0; i < n; i++){ const u0 = a0 + (a1 - a0)*i/n, u1 = a0 + (a1 - a0)*(i + 1)/n, um = (u0 + u1)/2; c.quadraticCurveTo(Math.cos(um)*r*1.22, Math.sin(um)*r*1.22, Math.cos(u1)*r, Math.sin(u1)*r); }
    c.closePath(); };
  fan(); fill(c, ORANGE_L, 7);
  c.save(); fan(); c.clip(); c.strokeStyle = 'rgba(224,90,0,.6)'; c.lineWidth = 5; for (const a of [2.28, 2.62]){ c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a)*80, Math.sin(a)*80); c.stroke(); } c.restore();
  c.restore();
  // blush
  if (E.blush){ c.fillStyle = 'rgba(255,90,110,.45)'; c.beginPath(); c.ellipse(96, 30, 22*E.blush, 12, 0, 0, TAU); c.fill(); }
  // eye
  eye(c, E, o, t);
  // mouth
  mouth(c, o.mouth || E.mouth, t);
  // sweat
  if (E.sweat){ const k = (t*1.2) % 1; c.globalAlpha = 1 - k*.7; c.fillStyle = '#9BDCFF'; c.strokeStyle = OL; c.lineWidth = 5; const dx = 128, dy = -86 + k*40; c.beginPath(); c.moveTo(dx, dy - 22); c.quadraticCurveTo(dx + 14, dy + 2, dx, dy + 12); c.quadraticCurveTo(dx - 14, dy + 2, dx, dy - 22); c.fill(); c.stroke(); c.globalAlpha = 1; }
  c.restore();
  // bubbles from the mouth (drawn unflipped, world space)
  if (o.bubbles){ c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4*s; for (let i = 0; i < 4; i++){ const k = ((t*.8 + i*.25) % 1); const bx = x + (o.flip ? -1 : 1)*(160 + Math.sin(t*3 + i)*14)*s, by = y - k*260*s; c.globalAlpha = 1 - k; c.beginPath(); c.arc(bx, by, (8 + i*3)*s, 0, TAU); c.stroke(); } c.restore(); }
}
function eye(c, E, o, t){
  const ex = 66, ey = -14, R = 44*(E.big || 1);
  const look = o.look || [0, 0];
  const shut = o.blink || E.eye === 'shut' || E.eye === 'arc';
  // brow
  const [ba, by] = E.brow; c.save(); c.translate(ex, ey - R - 12 + by); c.rotate(ba); c.lineWidth = 12; c.strokeStyle = OL; c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(0, -8, 30, 0); c.stroke(); c.restore();
  if (E.eye === 'shut'){ c.lineWidth = 11; c.strokeStyle = OL; c.beginPath(); c.moveTo(ex - 30, ey - 22); c.lineTo(ex + 18, ey); c.lineTo(ex - 30, ey + 22); c.stroke(); return; }
  if (E.eye === 'arc' || o.blink){ c.lineWidth = 11; c.strokeStyle = OL; c.beginPath(); c.arc(ex, ey + 12, 30, Math.PI*1.12, Math.PI*1.88); c.stroke(); return; }
  if (E.bags){ c.strokeStyle = 'rgba(110,40,120,.55)'; c.lineWidth = 8; c.beginPath(); c.arc(ex, ey + 8, R + 6, Math.PI*.2, Math.PI*.8); c.stroke(); }
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex, ey, R, 0, TAU); c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  c.save(); c.beginPath(); c.arc(ex, ey, R - 4, 0, TAU); c.clip();
  const px = ex + look[0]*(R - E.pupil - 6) + (E.tremble ? Math.sin(t*50)*2 : 0), py = ey + look[1]*(R - E.pupil - 6);
  if (E.eye === 'heart'){ c.fillStyle = '#F03E3E'; MAU.heart(c, px, py - 4, 26); c.fill(); c.lineWidth = 4; c.stroke(); }
  else { c.fillStyle = OL; c.beginPath(); c.arc(px, py, E.pupil, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px + E.pupil*.35, py - E.pupil*.4, Math.max(3, E.pupil*.32), 0, TAU); c.fill(); c.beginPath(); c.arc(px - E.pupil*.35, py + E.pupil*.35, Math.max(2, E.pupil*.14), 0, TAU); c.fill(); }
  if (E.lid){ // eyelid: orange, angled down toward the nose (angry) or flat (tired / smug)
    const ly = ey - R + 2*R*E.lid, slant = E.flatLid ? 0 : 22;
    c.fillStyle = ORANGE; c.beginPath(); c.moveTo(ex - R - 4, -200); c.lineTo(ex + R + 4, -200); c.lineTo(ex + R + 4, ly + slant); c.lineTo(ex - R - 4, ly - slant); c.closePath(); c.fill();
    c.lineWidth = 9; c.strokeStyle = OL; c.beginPath(); c.moveTo(ex - R - 4, ly - slant); c.lineTo(ex + R + 4, ly + slant); c.stroke();
  }
  c.restore();
}
function mouth(c, m, t){
  const mx = 150, my = 16;
  c.lineWidth = 8; c.strokeStyle = OL;
  switch (m){
    case 'o': c.fillStyle = '#FF8E8E'; c.beginPath(); c.ellipse(mx - 2, my, 11, 15, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#7A1E1E'; c.beginPath(); c.ellipse(mx - 1, my, 5, 8, 0, 0, TAU); c.fill(); break;
    case 'open': c.fillStyle = '#7A1E1E'; c.beginPath(); c.ellipse(mx - 6, my + 4, 17, 24, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FF7B7B'; c.beginPath(); c.ellipse(mx - 6, my + 18, 10, 7, 0, 0, TAU); c.fill(); break;
    case 'smile': c.beginPath(); c.moveTo(mx - 34, my - 6); c.quadraticCurveTo(mx - 14, my + 16, mx + 2, my); c.stroke(); break;
    case 'smirk': c.beginPath(); c.moveTo(mx - 30, my + 6); c.quadraticCurveTo(mx - 12, my + 10, mx + 2, my - 6); c.stroke(); break;
    case 'frown': c.beginPath(); c.moveTo(mx - 34, my + 12); c.quadraticCurveTo(mx - 16, my - 6, mx + 2, my + 8); c.stroke(); break;
    case 'wavy': c.beginPath(); c.moveTo(mx - 34, my + 4); for (let i = 1; i <= 5; i++) c.lineTo(mx - 34 + i*7, my + (i % 2 ? -5 : 5)); c.stroke(); break;
    case 'grit': c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(mx - 36, my - 10, 36, 22, 6); c.fill(); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(mx - 36, my + 1); c.lineTo(mx, my + 1); c.moveTo(mx - 24, my - 10); c.lineTo(mx - 24, my + 12); c.moveTo(mx - 12, my - 10); c.lineTo(mx - 12, my + 12); c.stroke(); break;
  }
}

// ---------------------------------------------------------------- aquarium
const PEBBLE_COLS = ['#F2A65A', '#F7E1A0', '#7FB3D5', '#EDEDED', '#C59BF0', '#FF8A8A', '#9AD08A'];
function gravel(c, L, R, top, B, seed = 3){
  c.fillStyle = '#C9A46B'; c.fillRect(L, top, R - L, B - top);
  const r = rng(seed), n = Math.floor((R - L)*(B - top)/260);
  c.lineWidth = 2.5; c.strokeStyle = 'rgba(23,18,15,.75)';
  for (let i = 0; i < n; i++){ const px = L + r()*(R - L), py = top + 6 + r()*(B - top), rad = 6 + r()*9; c.fillStyle = PEBBLE_COLS[Math.floor(r()*PEBBLE_COLS.length)]; c.beginPath(); c.ellipse(px, py, rad*1.25, rad, r()*3, 0, TAU); c.fill(); c.stroke(); }
  c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); for (let x = L; x <= R; x += 24) c.lineTo(x, top + Math.sin(x*.05)*5); c.stroke();
}
function plant(c, x, y, h, t, col = '#2FB344', o = {}){
  const blades = o.blades || 5, r = rng(o.seed || Math.round(x));
  for (let i = 0; i < blades; i++){
    const bx = x + (i - blades/2)*14, bh = h*(.65 + r()*.4), sway = Math.sin(t*1.6 + i + x*.01)*h*.08;
    c.beginPath(); c.moveTo(bx - 9, y); c.bezierCurveTo(bx - 20 + sway*.4, y - bh*.4, bx + sway - 16, y - bh*.75, bx + sway*1.4, y - bh); c.bezierCurveTo(bx + sway + 14, y - bh*.7, bx + 18 + sway*.4, y - bh*.4, bx + 9, y); c.closePath();
    c.fillStyle = i % 2 ? col : shade(col, -.18); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  }
}
function shade(hex, k){ const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = v => Math.round(clamp(k < 0 ? v*(1 + k) : v + (255 - v)*k, 0, 255)); return `rgb(${f(r)},${f(g)},${f(b)})`; }
function castle(c, x, y, s = 1, t = 0){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = OL;
  const stone = '#A7B1BE', stoneD = '#7D8896';
  const tower = (tx, tw, th) => {
    c.beginPath(); c.rect(tx - tw/2, -th, tw, th); c.fillStyle = stone; c.fill(); c.stroke();
    for (let i = 0; i < 3; i++){ c.beginPath(); c.rect(tx - tw/2 + i*tw/3 + 3, -th - 26, tw/3 - 10, 28); c.fillStyle = stone; c.fill(); c.stroke(); }
    c.fillStyle = '#25303D'; c.beginPath(); c.roundRect(tx - 12, -th + 40, 24, 40, [12, 12, 0, 0]); c.fill(); c.stroke();
  };
  tower(-92, 86, 260); tower(92, 86, 230);
  c.beginPath(); c.rect(-62, -190, 124, 190); c.fillStyle = stone; c.fill(); c.stroke();
  for (let i = 0; i < 4; i++){ c.beginPath(); c.rect(-62 + i*31 + 3, -214, 22, 26); c.fillStyle = stone; c.fill(); c.stroke(); }
  c.strokeStyle = stoneD; c.lineWidth = 4; for (const [bx, by, bw] of [[-120, -200, 40], [-80, -140, 46], [70, -170, 38], [100, -110, 44], [-30, -150, 36], [20, -100, 40], [-110, -70, 40], [60, -50, 36]]){ c.beginPath(); c.roundRect(bx, by, bw, 20, 5); c.stroke(); }
  c.strokeStyle = OL; c.lineWidth = 8;
  c.fillStyle = '#1B232C'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-40, -80); c.arc(0, -80, 40, Math.PI, 0); c.lineTo(40, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#5BA55B'; for (const [mx, my, mr] of [[-120, -12, 22], [-70, -4, 18], [118, -8, 20], [30, -230, 12]]){ c.beginPath(); c.arc(mx, my, mr, Math.PI, 0); c.fill(); c.lineWidth = 4; c.stroke(); }
  c.lineWidth = 6; c.beginPath(); c.moveTo(-92, -286); c.lineTo(-92, -350); c.stroke();
  const fw = Math.sin(t*4)*6; c.fillStyle = '#E03131'; c.beginPath(); c.moveTo(-92, -350); c.quadraticCurveTo(-60, -344 + fw, -30, -336 + fw); c.lineTo(-92, -318); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke();
  c.restore();
}
function tank(c, x, y, w, h, o = {}, inner){
  const t = o.t || 0, L = x - w/2, R = x + w/2, T = y - h, base = Math.max(18, h*.05), B = y - base, wy = T + h*(o.air ?? .09);
  c.save(); c.lineJoin = 'round';
  // shadow + base
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + 6, w*.55, 18, 0, 0, TAU); c.fill();
  // air + water
  c.fillStyle = 'rgba(220,245,250,.55)'; c.fillRect(L, T, w, wy - T);
  const g = c.createLinearGradient(0, wy, 0, B); g.addColorStop(0, '#8FE0EE'); g.addColorStop(.55, '#3FB0CC'); g.addColorStop(1, '#2486A8'); c.fillStyle = g; c.fillRect(L, wy, w, B - wy);
  c.save(); c.beginPath(); c.rect(L, wy, w, B - wy); c.clip();
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++){ const rx = L + w*(.12 + i*.25) + Math.sin(t*.7 + i)*w*.03; c.fillStyle = 'rgba(200,250,255,.12)'; c.beginPath(); c.moveTo(rx, wy); c.lineTo(rx + w*.08, wy); c.lineTo(rx + w*.2, B); c.lineTo(rx + w*.04, B); c.closePath(); c.fill(); } c.restore();
  const gTop = B - h*.13;
  for (const [px, ph, col] of [[.12, .55, '#1F7A4D'], [.34, .4, '#24865A'], [.62, .5, '#1F7A4D'], [.9, .62, '#1D6F47']]) plant(c, L + w*px, gTop + 8, h*ph, t, col, {blades:4, seed:px*100});
  const drawCastle = () => { if (o.castle !== false){ const cs = o.castle || {}; castle(c, L + w*(cs.x ?? .7), gTop + 14, (cs.s ?? .55)*h/700, t); } };
  if (!o.castleFront) drawCastle();
  if (o.bubbler !== false){ const bx = L + w*(o.bubblerX ?? .2); c.fillStyle = '#6C757D'; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(bx, gTop + 4, 22, 12, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; for (let i = 0; i < 9; i++){ const k = (t*.55 + i/9) % 1, by = gTop - k*(gTop - wy); c.beginPath(); c.arc(bx + Math.sin(k*14 + i)*10, by, 5 + (i % 3)*3, 0, TAU); c.stroke(); } }
  if (inner) inner(c, {L, R, T, B, wy, gTop});
  if (o.castleFront) drawCastle();
  gravel(c, L, R, gTop, B, o.seed || 3);
  for (const [px, ph, col] of [[.04, .3, '#40C057'], [.48, .22, '#51CF66'], [.97, .34, '#37B24D']]) plant(c, L + w*px, B + 4, h*ph, t, col, {blades:5, seed:px*77});
  if (o.front) o.front(c, {L, R, T, B, wy, gTop});
  // sound ripples inside the water
  for (const [t0, rx, ry, col] of o.ripples || []){ const d = t - t0; if (d < 0 || d > 1.1) continue; for (let k = 0; k < 3; k++){ const rad = (d*900 - k*90); if (rad <= 0) continue; c.globalAlpha = clamp(1 - d/1.1)*(1 - k*.25); c.strokeStyle = col || '#FFFFFF'; c.lineWidth = 14 - k*3; c.beginPath(); c.arc(rx, ry, rad, 0, TAU); c.stroke(); } } c.globalAlpha = 1;
  c.restore();
  // water surface
  c.strokeStyle = '#E8FBFF'; c.lineWidth = 6; c.beginPath(); for (let xx = L; xx <= R; xx += 12) c.lineTo(xx, wy + Math.sin(xx*.04 + t*3)*4); c.stroke();
  // glass highlights
  c.save(); c.beginPath(); c.rect(L, T, w, B - T); c.clip(); c.fillStyle = 'rgba(255,255,255,.22)';
  for (const [a, bw] of [[.08, .07], [.2, .025], [.72, .05]]){ const gx = L + w*a; c.beginPath(); c.moveTo(gx, T); c.lineTo(gx + w*bw, T); c.lineTo(gx + w*bw - h*.35, B); c.lineTo(gx - h*.35, B); c.closePath(); c.fill(); }
  c.restore();
  // frame
  c.lineWidth = Math.max(8, w*.012); c.strokeStyle = OL; c.strokeRect(L, T, w, B - T);
  c.fillStyle = '#2B2D33'; c.beginPath(); c.rect(L - 10, B, w + 20, base); c.fill(); c.stroke();
  if (o.lid !== false){ c.beginPath(); c.rect(L - 10, T - base*.7, w + 20, base*.7); c.fill(); c.stroke(); c.fillStyle = '#FFE066'; c.beginPath(); c.rect(x - w*.15, T - 4, w*.3, 8); c.fill(); }
  c.restore();
  return {L, R, T, B, wy};
}
function dresser(c, x, y, w = 560, h = 420){
  c.save(); c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 8;
  const L = x - w/2;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + h + 4, w*.55, 20, 0, 0, TAU); c.fill();
  for (const sx of [L + 30, L + w - 60]){ c.fillStyle = '#7A4A26'; c.beginPath(); c.rect(sx, y + h - 30, 30, 34); c.fill(); c.stroke(); }
  c.fillStyle = '#B7773F'; c.beginPath(); c.rect(L, y + 10, w, h - 40); c.fill(); c.stroke();
  c.fillStyle = '#9A6030'; c.beginPath(); c.rect(L - 16, y - 8, w + 32, 26); c.fill(); c.stroke();
  const rows = 3, dh = (h - 70)/rows;
  for (let i = 0; i < rows; i++){ const dy = y + 30 + i*dh; c.fillStyle = '#C98A4B'; c.beginPath(); c.roundRect(L + 22, dy, w - 44, dh - 14, 8); c.fill(); c.stroke(); c.fillStyle = '#F2C14E'; for (const kx of [x - w*.18, x + w*.18]){ c.beginPath(); c.arc(kx, dy + dh/2 - 7, 10, 0, TAU); c.fill(); c.lineWidth = 5; c.stroke(); c.lineWidth = 8; } c.strokeStyle = 'rgba(90,50,20,.35)'; c.lineWidth = 3; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(L + 40, dy + 12 + k*14); c.quadraticCurveTo(x, dy + 6 + k*14, L + w - 40, dy + 16 + k*14); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 8; }
  c.restore();
}

// ---------------------------------------------------------------- hands & props
const SKIN = '#F6C9A4';
function hand(c, x, y, s = 1, rot = 0, o = {}){
  // a big kid hand seen from the side, index finger out along +x, pajama cuff at the wrist
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OL;
  const sleeve = o.sleeve || '#5C9CE6', sleeveD = o.sleeveD || '#3F7CC4';
  // sleeve
  c.fillStyle = sleeve; c.lineWidth = 12; c.beginPath(); c.moveTo(-700, -120); c.lineTo(-150, -105); c.quadraticCurveTo(-118, 0, -150, 105); c.lineTo(-700, 120); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = '#FFE066'; for (const [sx, sy] of [[-560, -50], [-420, 40], [-300, -40], [-650, 60], [-220, 50]]){ MAU.star(c, sx, sy, 22, 9); c.fill(); } c.restore();
  c.fillStyle = sleeveD; c.beginPath(); c.roundRect(-180, -112, 46, 224, 18); c.fill(); c.lineWidth = 10; c.stroke();
  // fist + finger
  c.fillStyle = SKIN; c.lineWidth = 12;
  c.beginPath(); c.moveTo(-140, -80); c.bezierCurveTo(-60, -110, 30, -96, 60, -62); c.lineTo(250, -58); c.bezierCurveTo(300, -58, 300, 8, 250, 8); c.lineTo(70, 10); c.bezierCurveTo(80, 60, 50, 100, -10, 104); c.bezierCurveTo(-80, 108, -130, 90, -140, 60); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 7; for (const fy of [26, 58, 86]){ c.beginPath(); c.moveTo(70, fy - 10); c.quadraticCurveTo(20, fy, -30, fy - 6); c.stroke(); }
  c.beginPath(); c.moveTo(-40, -40); c.quadraticCurveTo(40, -30, 60, 8); c.stroke(); // thumb line
  c.fillStyle = '#FDE2D3'; c.lineWidth = 5; c.beginPath(); c.roundRect(236, -52, 34, 30, 10); c.fill(); c.stroke(); // nail
  c.strokeStyle = 'rgba(160,90,60,.5)'; c.lineWidth = 5; for (const kx of [150, 190]){ c.beginPath(); c.moveTo(kx, -50); c.quadraticCurveTo(kx + 6, -42, kx, -34); c.stroke(); }
  c.restore();
}
function foodCan(c, x, y, s = 1, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 8; c.lineJoin = 'round';
  c.fillStyle = '#F2F2F2'; c.beginPath(); c.rect(-70, -110, 140, 200); c.fill(); c.stroke();
  c.fillStyle = '#E8590C'; c.beginPath(); c.rect(-70, -60, 140, 100); c.fill(); c.stroke();
  goldfish(c, -4, -10, .26, {expr:'happy', swim:0});
  text(c, 'FISH FOOD', 0, 64, 26, {color:OL});
  c.fillStyle = '#FFD43B'; c.beginPath(); c.ellipse(0, -110, 70, 18, 0, 0, TAU); c.fill(); c.stroke();
  c.restore();
}
function flakes(c, t, x, y, t0, o = {}){
  const d = t - t0; if (d < 0) return; const r = rng(o.seed || 9), n = o.n || 18, fall = o.fall || 520;
  for (let i = 0; i < n; i++){ const dl = r()*.5, dd = d - dl; const dx = (r() - .5)*(o.spread || 160), ph = r()*TAU; if (dd < 0) continue; const k = Math.min(1, dd/1.6); const fx = x + dx + Math.sin(dd*4 + ph)*18, fy = y + k*fall;
    c.save(); c.translate(fx, fy); c.rotate(dd*3 + ph); c.fillStyle = ['#E8590C', '#F59F00', '#C92A2A', '#FFD43B'][i % 4]; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, -6); c.lineTo(9, -8); c.lineTo(11, 6); c.lineTo(-8, 8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
}
function lever(c, x, y, s = 1, k = 0){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 8; c.lineJoin = 'round';
  c.fillStyle = '#495057'; c.beginPath(); c.roundRect(-60, -24, 120, 40, 10); c.fill(); c.stroke();
  c.save(); c.translate(0, -18); c.rotate(-.55 + 1.05*clamp(k)); c.fillStyle = '#ADB5BD'; c.beginPath(); c.roundRect(-9, -150, 18, 150, 8); c.fill(); c.stroke(); c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, -158, 26, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-8, -166, 8, 0, TAU); c.fill(); c.restore();
  c.restore();
}
function clock(c, x, y, r, hours, o = {}){
  c.save(); c.translate(x, y); c.strokeStyle = OL; c.lineCap = 'round';
  c.fillStyle = o.rim || '#E03131'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#FFFDF5'; c.beginPath(); c.arc(0, 0, r*.82, 0, TAU); c.fill(); c.lineWidth = 6; c.stroke();
  for (let i = 0; i < 12; i++){ const a = i*TAU/12; c.lineWidth = i % 3 ? 4 : 8; c.beginPath(); c.moveTo(Math.cos(a)*r*.62, Math.sin(a)*r*.62); c.lineTo(Math.cos(a)*r*.72, Math.sin(a)*r*.72); c.stroke(); }
  const ha = (hours % 12)/12*TAU - Math.PI/2, ma = (hours % 1)*TAU - Math.PI/2;
  c.lineWidth = r*.09; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ha)*r*.38, Math.sin(ha)*r*.38); c.stroke();
  c.lineWidth = r*.06; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ma)*r*.6, Math.sin(ma)*r*.6); c.stroke();
  c.fillStyle = OL; c.beginPath(); c.arc(0, 0, r*.08, 0, TAU); c.fill();
  c.restore();
}
function star6(c, x, y, r){ for (const a0 of [-Math.PI/2, Math.PI/2]){ c.beginPath(); for (let i = 0; i < 3; i++){ const a = a0 + i*TAU/3; i ? c.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r) : c.moveTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } c.closePath(); c.stroke(); } }
function israelFlag(c, x, y, w, t = 0){
  const h = w*.72, wv = k => Math.sin(k*5 + t*5)*w*.03;
  c.save(); c.translate(x, y); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, wv(0)); for (let i = 1; i <= 8; i++) c.lineTo(w*i/8, wv(i/8)); for (let i = 8; i >= 0; i--) c.lineTo(w*i/8, h + wv(i/8)); c.closePath();
  c.fillStyle = '#FFFFFF'; c.fill(); c.save(); c.clip(); c.fillStyle = '#1F4FBF'; c.fillRect(0, h*.12 - w*.05, w, h*.12); c.fillRect(0, h*.76 - w*.05, w, h*.12); c.strokeStyle = '#1F4FBF'; c.lineWidth = w*.035; star6(c, w/2, h/2 + wv(.5), h*.2); c.restore();
  c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore();
}
function fishCar(c, x, y, s = 1, o = {}, inner){
  const t = o.t || 0, spin = o.spin || 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 6, 300, 26, 0, 0, TAU); c.fill();
  // camera pole + camera looking down at the tank
  c.lineWidth = 8; c.fillStyle = '#868E96'; c.beginPath(); c.rect(190, -560, 22, 450); c.fill(); c.stroke();
  c.beginPath(); c.rect(40, -578, 172, 20); c.fill(); c.stroke();
  c.fillStyle = '#343A40'; c.beginPath(); c.roundRect(20, -600, 70, 56, 8); c.fill(); c.stroke(); c.fillStyle = '#74C0FC'; c.beginPath(); c.arc(55, -542, 14, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = (Math.sin(t*8) > 0) ? '#FF3B30' : '#7A1010'; c.beginPath(); c.arc(80, -590, 6, 0, TAU); c.fill();
  // flag on an antenna
  // cart
  c.lineWidth = 9; c.fillStyle = '#F1F3F5'; c.beginPath(); c.roundRect(-280, -150, 560, 90, 18); c.fill(); c.stroke();
  c.fillStyle = '#4DABF7'; c.beginPath(); c.rect(-280, -116, 560, 20); c.fill(); c.stroke();
  c.fillStyle = '#212529'; c.beginPath(); c.roundRect(140, -142, 110, 70, 10); c.fill(); c.stroke(); for (let i = 0; i < 3; i++){ c.fillStyle = ['#51CF66', '#FFD43B', '#FF6B6B'][i]; c.beginPath(); c.arc(166 + i*28, -106, 8, 0, TAU); c.fill(); }
  for (const wx of [-200, 200]){ c.save(); c.translate(wx, -34); c.rotate(spin); c.fillStyle = '#212529'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 56, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#CED4DA'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#495057'; c.lineWidth = 6; for (let i = 0; i < 5; i++){ const a = i*TAU/5; c.beginPath(); c.moveTo(Math.cos(a)*8, Math.sin(a)*8); c.lineTo(Math.cos(a)*24, Math.sin(a)*24); c.stroke(); } c.restore(); }
  // the tank on top
  tank(c, -20, -150, 420, 300, {t, castle:false, bubbler:false, lid:false, air:.12, seed:7}, inner);
  c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-258, -150); c.lineTo(-258, -580); c.stroke(); israelFlag(c, -258, -580, 120, t);
  c.restore();
}
function bedBack(c, x, y, s = 1){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 9; c.lineJoin = 'round';
  c.fillStyle = '#8D5A2B'; c.beginPath(); c.moveTo(-300, 0); c.lineTo(-300, -250); c.quadraticCurveTo(-240, -330, -180, -250); c.lineTo(-180, -60); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.rect(280, -150, 36, 150); c.fill(); c.stroke();
  c.fillStyle = '#F8F9FA'; c.beginPath(); c.roundRect(-290, -110, 590, 70, 20); c.fill(); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(-190, -130, 100, 46, -.1, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-250, -128); c.quadraticCurveTo(-190, -110, -130, -136); c.stroke();
  c.restore();
}
function bedFront(c, x, y, s = 1, t = 0){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 9; c.lineJoin = 'round';
  c.fillStyle = '#4C6EF5'; c.beginPath(); c.moveTo(-110, -120); c.quadraticCurveTo(80, -150, 300, -120); c.lineTo(310, -20); c.quadraticCurveTo(100, 0, -110, -24); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++){ MAU.star(c, -80 + i*56 + j*28, -96 + j*44, 12, 5); c.fill(); } c.restore();
  c.fillStyle = '#8D5A2B'; c.beginPath(); c.rect(-300, -40, 620, 50); c.fill(); c.stroke();
  c.restore();
}
function rings(c, t, x, y, o = {}){
  const n = o.n || 4, sp = o.speed || 1, col = o.color || '#FFFFFF', max = o.max || 420;
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const k = ((t*sp + i/n) % 1), r = 40 + k*max; c.globalAlpha = (1 - k)*(o.alpha ?? 1);
    for (const [col2, lw] of [[OL, (o.width || 14) + 8], [col, o.width || 14]]){ c.strokeStyle = col2; c.lineWidth = lw; c.beginPath(); if (o.arc) c.arc(x, y, r, o.arc[0], o.arc[1]); else c.arc(x, y, r, 0, TAU); c.stroke(); } }
  c.restore();
}
function stopwatch(c, x, y, s = 1, label = '0:03'){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 10;
  c.fillStyle = '#ADB5BD'; c.beginPath(); c.roundRect(-30, -190, 60, 40, 8); c.fill(); c.stroke();
  c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, 0, 160, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#FFFDF5'; c.beginPath(); c.arc(0, 0, 128, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#212529'; c.beginPath(); c.roundRect(-100, -44, 200, 92, 14); c.fill(); c.stroke();
  text(c, label, 0, 4, 78, {font:FONT_T, weight:400, color:'#69DB7C'});
  c.restore();
}
function poster(c, x, y, s, k, face){
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.rotate(.06); c.scale(s*k, s*k); c.strokeStyle = OL; c.lineWidth = 8;
  c.fillStyle = '#F3E3B5'; c.beginPath(); c.rect(-150, -200, 300, 400); c.fill(); c.stroke();
  text(c, 'WANTED', 0, -150, 64, {font:FONT_T, weight:400, color:'#7A2E2E'});
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.rect(-110, -110, 220, 220); c.fill(); c.stroke();
  c.save(); c.beginPath(); c.rect(-110, -110, 220, 220); c.clip(); face && face(c); c.restore();
  text(c, 'THE TAPPER', 0, 160, 40, {font:FONT_T, weight:400, color:'#7A2E2E'});
  c.fillStyle = '#C92A2A'; c.beginPath(); c.arc(0, -196, 10, 0, TAU); c.fill(); c.stroke();
  c.restore();
}

window.FISH = {goldfish, FEXPR, tank, castle, plant, gravel, dresser, hand, foodCan, flakes, lever, clock, fishCar, israelFlag, bedBack, bedFront, rings, stopwatch, poster, SKIN};
// props usable as scene icons
Object.assign(FX.ICONX, {
  goldfish: (c, t, o) => goldfish(c, 0, 0, o.s || .6, {t, ...o}),
  castle: (c, t, o) => castle(c, 0, 120, o.s || .7, t),
  foodcan: (c, t, o) => foodCan(c, 0, 0, o.s || 1, o.rot || 0),
  lever: (c, t, o) => lever(c, 0, 60, o.s || 1, o.k || 0),
  stopwatch: (c, t, o) => stopwatch(c, 0, 0, o.s || .7, o.label),
  fishcar: (c, t, o) => fishCar(c, 0, 0, o.s || .5, {t, spin:t*6}, (cc, g) => goldfish(cc, (g.L + g.R)/2, (g.wy + g.B)/2, .55, {t, expr:'determined'})),
});
})();
