'use strict';
// =====================================================================
//  NO PAIN — 2.5D sets for the "What if you couldn't feel pain?" short.
//  Every set is drawn in parallax layers: NP.layer(c, cam, f, fn) moves
//  a layer by cam*f, so far layers drift slowly and near ones fast.
//  No blur anywhere: depth comes from parallax, haze tints, scale and
//  foreground occlusion. Every set keeps something moving (steam, birds,
//  kites, curtains, fans, dust in the light) so no frame feels empty.
// =====================================================================
(function(){
const {W, H, TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const NP = window.NP = window.NP || {};
const shade = CAST.shade;

// ---------------------------------------------------------------- drawing helpers
function path(c, pts){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
function poly(c, pts, fill, lw = 7, stroke = OL){ path(c, pts); if (fill){ c.fillStyle = fill; c.fill(); } if (lw){ c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke(); } }
function box(c, x, y, w, h, fill, lw = 7, r = 0){ c.beginPath(); if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill){ c.fillStyle = fill; c.fill(); } if (lw){ c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); } }
function dot(c, x, y, r, fill, lw = 6){ c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill){ c.fillStyle = fill; c.fill(); } if (lw){ c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); } }
function line(c, pts, w, col = OL){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function grad(c, x0, y0, x1, y1, stops){ const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function fillAll(c, style){ c.fillStyle = style; c.fillRect(-1600, -1600, W + 3200, H + 3200); }
function haze(c, col){ fillAll(c, col); }
Object.assign(NP, {path, poly, box, dot, line, grad, fillAll, shade});

// ---------------------------------------------------------------- camera
// keys: [[t, x, y, z, r], ...] (eased between keys).  x/y = where the camera looks (offset from centre)
NP.camAt = function(keys, lt){
  keys = keys || [[0, 0, 0, 1, 0]];
  let i = 0; while (i < keys.length - 1 && lt >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const k = b === a ? 0 : ease(prog(lt, a[0], b[0]));
  return {x:lerp(a[1], b[1], k), y:lerp(a[2], b[2], k), z:lerp(a[3] ?? 1, b[3] ?? 1, k), r:lerp(a[4] || 0, b[4] || 0, k)};
};
NP.layer = function(c, cam, f, fn){
  c.save(); c.translate(W/2, H/2); if (cam.r) c.rotate(cam.r*f);
  const z = Math.pow(cam.z, f); c.scale(z, z); c.translate(-W/2 - cam.x*f, -H/2 - cam.y*f);
  fn(c); c.restore();
};
// dust motes drifting in a light beam (cheap "air")
NP.motes = function(c, t, x0, y0, w, h, n = 40, col = 'rgba(255,240,200,.7)', seed = 3){
  const r = rng(seed); c.fillStyle = col;
  for (let i = 0; i < n; i++){ const px = x0 + ((r()*w + Math.sin(t*.7 + i)*30 + t*12) % w), py = y0 + ((r()*h - t*(8 + r()*14)) % h + h) % h, s = 2 + r()*4;
    c.globalAlpha = .35 + .5*Math.abs(Math.sin(t*1.3 + i)); c.beginPath(); c.arc(px, py, s, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
};
NP.beams = function(c, t, x, y, ang, n, len, col){
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const w = 60 + (i % 3)*40, off = i*150 + Math.sin(t*.6 + i)*12;
    c.save(); c.translate(x + off, y); c.rotate(ang); c.fillStyle = grad(c, 0, 0, 0, len, [[0, col], [1, 'rgba(0,0,0,0)']]);
    c.beginPath(); c.moveTo(-w/2, 0); c.lineTo(w/2, 0); c.lineTo(w*1.4, len); c.lineTo(-w*1.4, len); c.closePath(); c.fill(); c.restore(); }
  c.restore();
};
// a little bird (pigeon) flapping across
NP.bird = function(c, x, y, s, t, col = '#5A5F6E'){
  const f = Math.sin(t*16)*.8; c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; c.strokeStyle = OL; c.lineCap = 'round';
  c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 26, 14, 0, 0, TAU); c.fill(); c.stroke(); dot(c, 22, -8, 11, col, 5);
  c.fillStyle = '#F2A93B'; c.beginPath(); c.moveTo(31, -9); c.lineTo(42, -5); c.lineTo(31, -2); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke();
  c.lineWidth = 6; c.fillStyle = shade(col, 1.6); c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(-20, -30*f - 6, -36, -44*f); c.quadraticCurveTo(-10, -18*f, 8, -4); c.closePath(); c.fill(); c.stroke();
  c.restore();
};
NP.kite = function(c, x, y, s, t, col, col2, seed = 0){
  const sw = Math.sin(t*1.7 + seed)*.12; c.save(); c.translate(x + Math.sin(t*.9 + seed)*14, y + Math.cos(t*1.2 + seed)*10); c.rotate(sw); c.scale(s, s);
  line(c, [[0, 70], [-30, 300], [20, 600]], 3, 'rgba(40,30,30,.55)');
  poly(c, [[0, -70], [52, 0], [0, 76], [-52, 0]], col, 6);
  c.save(); path(c, [[0, -70], [52, 0], [0, 76], [-52, 0]]); c.clip(); c.fillStyle = col2; c.fillRect(-60, -10, 120, 22); c.restore();
  line(c, [[0, -70], [0, 76]], 4); line(c, [[-52, 0], [52, 0]], 4);
  for (let i = 0; i < 3; i++){ const yy = 90 + i*26, xx = Math.sin(t*5 + i + seed)*8; poly(c, [[xx - 10, yy - 8], [xx + 10, yy - 8], [xx, yy + 8]], i % 2 ? col : col2, 3); }
  c.restore();
};
// back-of-head crowd silhouette for foregrounds (no faces, just shapes, so they never steal focus)
NP.crowdBack = function(c, t, y, n, seed = 7, o = {}){
  const r = rng(seed), cols = o.cols || ['#7FA7C9', '#E8DCC0', '#B5543C', '#5E8C61', '#D9A441', '#C2577A', '#4C9F70', '#F2A93B'];
  for (let i = 0; i < n; i++){
    const x = -200 + i*(1480/n) + r()*60, s = (o.s || 1)*(.9 + r()*.35), bob = Math.sin(t*(3 + r()*2) + i)*6, col = cols[Math.floor(r()*cols.length)], hair = ['#1E1612', '#2A1E16', '#3A2A20'][i % 3];
    c.save(); c.translate(x, y + bob + r()*40); c.scale(s, s);
    c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-120, 260); c.quadraticCurveTo(-120, 70, -40, 60); c.lineTo(40, 60); c.quadraticCurveTo(120, 70, 120, 260); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = shade(col, .8); c.beginPath(); c.moveTo(60, 70); c.quadraticCurveTo(118, 80, 118, 260); c.lineTo(70, 260); c.closePath(); c.fill();
    dot(c, 0, -20, 92, '#FFFFFF', 8);
    const kind = Math.floor(r()*4);
    c.fillStyle = kind === 3 ? ['#F2C14E', '#C2577A', '#8E6BBF'][i % 3] : hair;
    c.beginPath(); if (kind === 3){ c.arc(0, -20, 98, Math.PI*.95, Math.PI*2.05); c.lineTo(110, 120); c.lineTo(-110, 120); } else if (kind === 2){ c.arc(0, -20, 96, Math.PI, 0); c.lineTo(80, -40); c.quadraticCurveTo(0, -70, -80, -40); } else { c.arc(0, -20, 96, Math.PI*.9, Math.PI*2.1); c.quadraticCurveTo(0, 30, -90, 10); }
    c.closePath(); c.fill(); c.lineWidth = 7; c.stroke();
    if (kind === 1){ c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -64, 66, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }
};

// ---------------------------------------------------------------- KITCHEN at night (opening + ending, so the video loops)
NP.SET = {};
NP.SET.kitchen = function(c, t, cam, o = {}){
  const lampSw = Math.sin(t*1.3)*.05 + (o.jolt || 0)*Math.sin(t*40)*.08;
  // wall + window
  NP.layer(c, cam, .35, c => {
    fillAll(c, grad(c, 0, -400, 0, 1500, [[0, '#2A2550'], [1, '#433A6E']]));
    c.fillStyle = 'rgba(255,255,255,.035)'; for (let x = -800; x < 1900; x += 90) c.fillRect(x, -800, 40, 2400);
    // window with moon and city
    const wx = 560, wy = 300, ww = 380, wh = 470;
    box(c, wx - 26, wy - 26, ww + 52, wh + 52, '#6B4A2F', 8, 10);
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
    c.fillStyle = grad(c, 0, wy, 0, wy + wh, [[0, '#14204A'], [1, '#33508F']]); c.fillRect(wx, wy, ww, wh);
    const R = rng(4); for (let i = 0; i < 26; i++){ c.globalAlpha = .4 + .6*Math.abs(Math.sin(t*2 + i)); dot(c, wx + R()*ww, wy + R()*wh*.6, 1.5 + R()*2.5, '#FFFFFF', 0); } c.globalAlpha = 1;
    glow(c, wx + 270, wy + 120, 160, 'rgba(255,250,220,.35)'); dot(c, wx + 270, wy + 120, 58, '#FFF6D6', 0); dot(c, wx + 252, wy + 106, 12, 'rgba(210,200,160,.6)', 0); dot(c, wx + 290, wy + 140, 8, 'rgba(210,200,160,.6)', 0);
    for (let i = 0; i < 7; i++){ const bx = wx - 20 + i*62, bh = 120 + ((i*53) % 140); box(c, bx, wy + wh - bh, 58, bh + 10, i % 2 ? '#1B2347' : '#232C58', 0);
      c.fillStyle = '#FFD66B'; for (let k = 0; k < 6; k++) if ((i*7 + k*3) % 5 < 2) c.fillRect(bx + 10 + (k % 2)*24, wy + wh - bh + 18 + Math.floor(k/2)*30, 12, 14); }
    c.restore();
    line(c, [[wx + ww/2, wy], [wx + ww/2, wy + wh]], 12, '#6B4A2F'); line(c, [[wx, wy + wh*.45], [wx + ww, wy + wh*.45]], 12, '#6B4A2F');
    box(c, wx - 40, wy + wh + 14, ww + 80, 26, '#7E5838', 7, 6);
    // curtains
    for (const sx of [-1, 1]){ const cx = sx < 0 ? wx - 30 : wx + ww + 30, sw = Math.sin(t*1.1 + sx)*8;
      c.beginPath(); c.moveTo(cx - sx*10, wy - 60); c.lineTo(cx + sx*90, wy - 60); c.quadraticCurveTo(cx + sx*70 + sw, wy + 300, cx + sx*110 + sw, wy + wh + 60); c.lineTo(cx - sx*30, wy + wh + 60); c.quadraticCurveTo(cx - sx*10, wy + 300, cx - sx*10, wy - 60); c.closePath();
      c.fillStyle = '#B5384B'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
      c.strokeStyle = '#8C2537'; c.lineWidth = 5; for (let k = 1; k < 3; k++){ c.beginPath(); c.moveTo(cx + sx*k*30, wy - 50); c.quadraticCurveTo(cx + sx*(k*26) + sw, wy + 300, cx + sx*(k*34) + sw, wy + wh + 50); c.stroke(); } }
    line(c, [[wx - 160, wy - 64], [wx + ww + 160, wy - 64]], 12, '#4A3322');
    // wall clock and frames
    FX.icon(c, 'clock', 230, 400, .62, t*8);
    box(c, 120, 600, 170, 130, '#F2C14E', 7, 6); box(c, 136, 616, 138, 98, '#6FA8DC', 5); poly(c, [[136, 714], [190, 650], [230, 690], [252, 668], [274, 714]], '#4C9F70', 4);
    haze(c, 'rgba(40,30,90,.12)');
  });
  // counter, cabinets, fridge, stove, cat
  NP.layer(c, cam, .62, c => {
    // upper cabinets (left) — the door that bonks Mauricio in shot 4 is drawn by the shot itself
    for (let i = 0; i < 3; i++){ box(c, -320 + i*250, 470, 236, 300, '#C98B4B', 8, 8); box(c, -300 + i*250, 492, 196, 256, '#B97A3E', 5, 6); dot(c, -110 + i*250, 700, 10, '#F2E6D0', 5); }
    // backsplash
    c.save(); c.beginPath(); c.rect(-800, 780, 2700, 230); c.clip(); c.fillStyle = '#3E8E8A'; c.fillRect(-800, 780, 2700, 230); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 4;
    for (let x = -800; x < 1900; x += 64){ c.beginPath(); c.moveTo(x, 780); c.lineTo(x, 1010); c.stroke(); } for (let y = 780; y < 1010; y += 64){ c.beginPath(); c.moveTo(-800, y); c.lineTo(1900, y); c.stroke(); } c.restore();
    // counter + lower cabinets
    box(c, -800, 1010, 2700, 40, '#ECE3D2', 8); box(c, -800, 1050, 2700, 300, '#A86C36', 8);
    for (let i = 0; i < 12; i++){ box(c, -780 + i*230, 1074, 206, 250, '#B97A3E', 5, 8); line(c, [[-700 + i*230, 1100], [-650 + i*230, 1100]], 9, '#F2E6D0'); }
    // fridge
    box(c, -420, 400, 330, 950, '#CFE3EA', 9, 26); line(c, [[-420, 720], [-90, 720]], 7); line(c, [[-130, 500], [-130, 640]], 14, '#8FA8B2'); line(c, [[-130, 780], [-130, 960]], 14, '#8FA8B2');
    for (const [x, y, col] of [[-350, 470, '#E03131'], [-290, 560, '#F2C14E'], [-370, 820, '#3A86FF'], [-260, 900, '#2FB344']]) dot(c, x, y, 13, col, 5);
    box(c, -330, 840, 110, 130, '#FFF7D6', 5, 4); for (let k = 0; k < 4; k++) line(c, [[-318, 868 + k*24], [-236, 868 + k*24]], 4, '#9AA0A6');
    // stove + kettle with steam
    box(c, 600, 990, 300, 26, '#3B3F4A', 7, 6); box(c, 690, 905, 130, 90, '#E03131', 8, 30); line(c, [[700, 920], [650, 880], [640, 860]], 12); box(c, 735, 880, 40, 26, '#C92A2A', 6, 6);
    line(c, [[690, 930], [720, 900], [800, 900], [820, 930]], 10, '#C92A2A');
    for (let i = 0; i < 6; i++){ const k = (t*.6 + i/6) % 1; c.globalAlpha = (1 - k)*.6; dot(c, 640 - k*30 + Math.sin(k*8 + i)*18, 850 - k*260, 16 + k*30, '#F1F3F5', 0); } c.globalAlpha = 1;
    // fruit bowl, jar, plant, toaster
    c.fillStyle = '#F2C14E'; c.beginPath(); c.ellipse(140, 990, 90, 40, 0, 0, Math.PI); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    dot(c, 100, 970, 26, '#FF922B', 6); dot(c, 150, 962, 28, '#E03131', 6); dot(c, 196, 972, 24, '#82C91E', 6);
    box(c, 290, 900, 60, 110, 'rgba(200,230,240,.8)', 6, 10); line(c, [[305, 900], [300, 850]], 6, '#ADB5BD'); line(c, [[330, 900], [342, 846]], 6, '#ADB5BD');
    box(c, 960, 930, 70, 80, '#E8590C', 6, 10); for (let k = 0; k < 5; k++){ const a = -1.6 + (k - 2)*.45 + Math.sin(t*1.5 + k)*.05; c.save(); c.translate(995, 930); c.rotate(a + Math.PI/2); c.fillStyle = '#4C9F70'; c.beginPath(); c.ellipse(0, -60, 16, 56, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); }
    // cat on the counter (tail swish, slow blink)
    if (o.cat !== false){ const cx = 470, cy = 1008, tw = Math.sin(t*2.2)*.5;
      c.save(); c.translate(cx, cy);
      line(c, [[50, -20], [110 + tw*30, -70], [100 + tw*50, -150]], 20, OL); line(c, [[50, -20], [110 + tw*30, -70], [100 + tw*50, -150]], 10, '#8A8F99');
      c.fillStyle = '#8A8F99'; c.beginPath(); c.ellipse(20, -60, 70, 60, 0, 0, TAU); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
      dot(c, -26, -130, 52, '#8A8F99', 7); poly(c, [[-66, -160], [-62, -206], [-30, -176]], '#8A8F99', 6); poly(c, [[14, -164], [10, -208], [-20, -178]], '#8A8F99', 6);
      const bl = (t % 4.3) > 4.15; for (const ex of [-46, -8]){ if (bl) line(c, [[ex - 9, -132], [ex + 9, -132]], 5); else { dot(c, ex, -132, 10, '#C7F464', 4); dot(c, ex + 1, -132, 4, OL, 0); } }
      line(c, [[-30, -114], [-26, -108], [-22, -114]], 4); for (const sx of [-1, 1]) line(c, [[-26 + sx*20, -112], [-26 + sx*58, -118 + sx*0]], 3);
      c.restore(); }
    haze(c, 'rgba(40,30,90,.08)');
  });
  // hanging lamp + warm light cone
  NP.layer(c, cam, .82, c => {
    c.save(); c.translate(560, -300); c.rotate(lampSw);
    line(c, [[0, 0], [0, 560]], 6); c.translate(0, 560);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, 0, 0, 0, 1100, [[0, 'rgba(255,200,110,.32)'], [1, 'rgba(255,200,110,0)']]); c.beginPath(); c.moveTo(-60, 40); c.lineTo(60, 40); c.lineTo(420, 1150); c.lineTo(-420, 1150); c.closePath(); c.fill(); c.restore();
    c.beginPath(); c.moveTo(-90, 50); c.quadraticCurveTo(0, -60, 90, 50); c.closePath(); c.fillStyle = '#F28C28'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
    glow(c, 0, 52, 90, 'rgba(255,230,150,.9)'); dot(c, 0, 52, 22, '#FFF3BF', 5);
    c.restore();
  });
  // floor + table (main layer)
  NP.layer(c, cam, 1, c => {
    const fy = 1350, vy = 760;
    c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 1800); c.clip();
    fillAll(c, '#D9C6A5');
    let y0 = fy, row = 0; while (y0 < 3200){ const y1 = y0 + 40 + (y0 - fy)*.5; const k0 = (y0 - vy)/(fy - vy), k1 = (y1 - vy)/(fy - vy);
      for (let col = -12; col < 12; col++){ if ((col + row) % 2) continue; const xa = 540 + col*160*k0, xb = 540 + (col + 1)*160*k0, xc = 540 + (col + 1)*160*k1, xd = 540 + col*160*k1;
        poly(c, [[xa, y0], [xb, y0], [xc, y1], [xd, y1]], '#C4AE88', 0); }
      y0 = y1; row++; }
    c.fillStyle = 'rgba(255,200,120,.22)'; c.beginPath(); c.ellipse(560, fy + 250, 520, 160, 0, 0, TAU); c.fill();
    c.restore();
    line(c, [[-1600, fy], [2700, fy]], 8);
    if (o.table !== false){ const tx = o.tableX ?? 760, jy = (o.jolt || 0)*Math.sin(t*50)*6;
      // table: top + legs, cups that jump on a stub
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(tx + 220, 1715, 330, 30, 0, 0, TAU); c.fill();
      box(c, tx + 400, 1240, 34, 470, '#8A5A33', 7); box(c, tx, 1240 + jy, 40, 470, '#9C6A3D', 7);
      box(c, tx - 60, 1190 + jy, 560, 60, '#B97A3E', 8, 10); box(c, tx - 40, 1250 + jy, 520, 22, '#8A5A33', 6);
      const cj = -Math.abs(Math.sin(t*30))*(o.jolt || 0)*40;
      box(c, tx + 60, 1110 + jy + cj, 70, 80, '#F1F3F5', 7, 10); line(c, [[tx + 130, 1130 + jy + cj], [tx + 152, 1140 + jy + cj], [tx + 130, 1170 + jy + cj]], 7);
      dot(c, tx + 250, 1170 + jy + cj*.6, 30, '#FF922B', 6); box(c, tx + 330, 1060 + jy + cj*.8, 50, 130, 'rgba(180,220,255,.7)', 6, 8); box(c, tx + 336, 1110 + jy + cj*.8, 38, 74, 'rgba(255,255,255,.9)', 0, 6);
    }
    if (o.chair !== false){ const chx = o.chairX ?? 260; box(c, chx, 1170, 30, 540, '#7E5838', 7); box(c, chx + 220, 1440, 30, 270, '#7E5838', 7); box(c, chx - 10, 1420, 280, 40, '#9C6A3D', 7, 8); box(c, chx + 20, 1500, 26, 210, '#7E5838', 7); for (let k = 0; k < 3; k++) box(c, chx - 4, 1200 + k*70, 38, 22, '#9C6A3D', 5, 4); }
    NP.motes(c, t, 260, 600, 600, 800, 26, 'rgba(255,225,170,.8)', 9);
  });
};

// ---------------------------------------------------------------- PAKISTAN STREET at golden hour
const FACADES = [['#E9A25F', 'CHAI'], ['#5DA9A3', 'SWEETS'], ['#E57A8A', 'TAILOR'], ['#F2CC8F', 'FRUIT'], ['#8FBF9F', 'BOOKS'], ['#C98BB9', 'SPICES'], ['#7FB2D9', 'SHOES'], ['#E8B04B', 'BANGLES']];
NP.SET.street = function(c, t, cam, o = {}){
  NP.layer(c, cam, .08, c => {
    fillAll(c, grad(c, 0, -500, 0, 1300, [[0, '#F58A5B'], [.45, '#FFC07A'], [1, '#FFE8BF']]));
    glow(c, 780, 620, 420, 'rgba(255,240,190,.75)'); dot(c, 780, 620, 120, '#FFF4CF', 0);
    c.fillStyle = 'rgba(255,230,190,.9)'; c.strokeStyle = 'rgba(180,110,80,.5)'; c.lineWidth = 5;
    for (const [x0, y, s, v] of [[60, 220, 1.1, 6], [620, 360, .8, 4], [900, 120, 1.3, 7], [300, 480, .7, 3]]){ const x = ((x0 + t*v) % 1700) - 300; c.beginPath(); for (const [dx, dy, r] of [[0, 0, 60], [64, -26, 72], [140, 0, 58], [70, 18, 62]]) { c.moveTo(x + dx*s + r*s, y + dy*s); c.arc(x + dx*s, y + dy*s, r*s, 0, TAU); } c.fill(); }
  });
  NP.layer(c, cam, .16, c => {
    NP.kite(c, 150, 260, .8, t, '#E03131', '#FFD43B', 1); NP.kite(c, 930, 330, .6, t, '#3A86FF', '#FFFFFF', 2); NP.kite(c, 640, 150, .45, t, '#2FB344', '#F2C14E', 3);
    for (let i = 0; i < 4; i++){ const x = ((t*90 + i*420) % 1800) - 400, y = 300 + i*60 + Math.sin(t*2 + i)*20; NP.bird(c, x, y, .5, t + i); }
  });
  // far skyline
  NP.layer(c, cam, .28, c => {
    const col = '#D99577', ol = '#B06E55';
    c.fillStyle = col; c.strokeStyle = ol; c.lineWidth = 5;
    for (let i = 0; i < 14; i++){ const x = -500 + i*170, h = 200 + ((i*97) % 220); c.beginPath(); c.rect(x, 1000 - h, 180, h + 500); c.fill(); c.stroke(); if (i % 3 === 0){ c.beginPath(); c.rect(x + 40, 1000 - h - 50, 60, 50); c.fill(); c.stroke(); } }
    // domes & minarets (generic)
    for (const [x, s] of [[300, 1], [1200, .8]]){ c.save(); c.translate(x, 700); c.scale(s, s); c.beginPath(); c.moveTo(-120, 120); c.bezierCurveTo(-130, -40, -40, -110, 0, -150); c.bezierCurveTo(40, -110, 130, -40, 120, 120); c.closePath(); c.fill(); c.stroke(); line(c, [[0, -150], [0, -200]], 6, ol);
      for (const sx of [-1, 1]){ c.beginPath(); c.rect(sx*220 - 18, -260, 36, 500); c.fill(); c.stroke(); c.beginPath(); c.moveTo(sx*220 - 28, -260); c.lineTo(sx*220, -320); c.lineTo(sx*220 + 28, -260); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
    haze(c, 'rgba(255,214,160,.28)');
  });
  // mid street: shop facades, balconies, signs, wires, bunting
  NP.layer(c, cam, .55, c => {
    let x = -700, i = o.seed || 0;
    while (x < 1900){ const [col, sign] = FACADES[i % FACADES.length], w = 300 + (i*71) % 120, top = 380 + (i*131) % 260;
      box(c, x, top, w, 1500, col, 8);
      c.fillStyle = shade(col, .85); c.fillRect(x + w - 34, top + 4, 30, 1500);
      for (let fl = 0; fl < 2; fl++){ const wy = top + 70 + fl*220; for (let k = 0; k < 2; k++){ const wx = x + 40 + k*(w/2 - 10);
        box(c, wx, wy, w/2 - 70, 140, '#3B2A20', 6, [60, 60, 6, 6]); box(c, wx + 8, wy + 10, (w/2 - 86)/2, 122, '#7A4E2D', 4, [50, 0, 0, 0]); box(c, wx + 8 + (w/2 - 86)/2, wy + 10, (w/2 - 86)/2, 122, '#8A5A33', 4, [0, 50, 0, 0]); }
        if (fl === 0){ box(c, x + 20, wy + 150, w - 40, 18, shade(col, .7), 6); for (let k = 0; k < 9; k++) line(c, [[x + 30 + k*(w - 60)/8, wy + 150], [x + 30 + k*(w - 60)/8, wy + 110]], 4); line(c, [[x + 22, wy + 110], [x + w - 22, wy + 110]], 5); } }
      // shop sign + awning + dark doorway with goods
      box(c, x + 30, 880, w - 60, 70, '#FFF3D6', 6, 8); text(c, sign, x + w/2, 917, 44, {font:FX.FONT_T, weight:400, color:'#C92A2A'});
      box(c, x + 20, 1040, w - 40, 400, '#3A2A22', 7);
      const goods = ['#E03131', '#F2C14E', '#3A86FF', '#2FB344', '#E8590C', '#C2577A'];
      for (let k = 0; k < 6; k++) box(c, x + 34 + k*(w - 68)/6, 1180 - (k % 2)*30, (w - 68)/6 - 6, 120 + (k % 2)*30, goods[(i + k) % 6], 4, 6);
      c.save(); c.beginPath(); c.moveTo(x + 6, 1050); c.lineTo(x + w - 6, 1050); c.lineTo(x + w + 26, 980); c.lineTo(x - 26, 980); c.closePath(); c.clip(); for (let k = -2; k < 14; k++){ c.fillStyle = k % 2 ? '#FFFFFF' : shade(col, .75); c.fillRect(x - 30 + k*34, 960, 34, 100); } c.restore();
      poly(c, [[x + 6, 1050], [x + w - 6, 1050], [x + w + 26, 980], [x - 26, 980]], null, 6);
      for (let k = 0; k < Math.floor(w/34); k++){ c.beginPath(); c.arc(x + 20 + k*34, 1050, 17, 0, Math.PI); c.fillStyle = k % 2 ? '#FFFFFF' : shade(col, .75); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); }
      x += w; i++; }
    // electric wires with birds, and bunting
    for (const [y0, sag] of [[420, 90], [470, 120]]){ line(c, [[-800, y0], [200, y0 + sag], [1000, y0 - 20], [1900, y0 + sag]], 4, '#2A2020'); }
    for (let k = 0; k < 3; k++){ const bx = 300 + k*90, by = 538 + Math.sin(k)*4, hop = Math.max(0, Math.sin(t*2 + k*2))*8; NP.bird(c, bx, by - 22 - hop, .5, 0, '#6C7086'); }
    for (const [y0, sag, ph] of [[580, 120, 0], [700, 90, 2]]){ const pts = []; for (let k = 0; k <= 30; k++){ const u = k/30, xx = -700 + u*2600, yy = y0 + Math.sin(u*Math.PI*2)*sag*.5 + Math.sin(u*Math.PI)*sag; pts.push([xx, yy]); }
      line(c, pts, 4, '#3B2A20'); const cols = ['#E03131', '#F2C14E', '#2FB344', '#3A86FF', '#FFFFFF', '#E86A92'];
      pts.forEach(([xx, yy], k) => { if (!k) return; const fl = Math.sin(t*6 + k + ph)*.25; c.save(); c.translate(xx, yy); c.rotate(fl); poly(c, [[-26, 0], [26, 0], [0, 56]], cols[k % 6], 4); c.restore(); }); }
    haze(c, 'rgba(255,200,140,.12)');
  });
  // street furniture: fruit cart, rickshaw, lamp post
  NP.layer(c, cam, .8, c => {
    if (o.cart !== false){ c.save(); c.translate(o.cartX ?? 40, 1330);
      box(c, -150, -120, 330, 60, '#8A5A33', 7, 6); dot(c, -90, -40, 50, '#5A3A22', 7); dot(c, 120, -40, 50, '#5A3A22', 7); dot(c, -90, -40, 12, '#C9A27E', 4); dot(c, 120, -40, 12, '#C9A27E', 4);
      const R = rng(5); for (let k = 0; k < 16; k++){ const fx = -130 + (k % 8)*40 + R()*8, fy = -140 - Math.floor(k/8)*34; dot(c, fx, fy, 22, k % 3 ? '#FF922B' : '#FFD43B', 5); }
      line(c, [[-150, -120], [-150, -360]], 8); line(c, [[180, -120], [180, -360]], 8); c.save(); c.beginPath(); c.moveTo(-190, -360); c.lineTo(220, -360); c.lineTo(200, -300); c.lineTo(-170, -300); c.closePath(); c.fillStyle = '#E03131'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.restore();
      c.restore(); }
    if (o.rickshaw !== false){ const rx = (o.rickX ?? 980) + (o.rickDrive ? -t*o.rickDrive : 0), rb = Math.sin(t*20)*2; c.save(); c.translate(rx, 1340 + rb);
      box(c, -170, -330, 300, 230, '#2FB3A0', 8, [60, 60, 10, 10]); box(c, -150, -300, 120, 120, '#BDE6FF', 6, [40, 10, 6, 6]);
      c.fillStyle = '#F2C14E'; for (let k = 0; k < 8; k++){ c.beginPath(); c.arc(-160 + k*38, -110, 12, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
      box(c, -170, -120, 320, 40, '#E03131', 7, 8); for (let k = 0; k < 6; k++) poly(c, [[-160 + k*52, -80], [-134 + k*52, -80], [-147 + k*52, -60]], ['#F2C14E', '#FFFFFF'][k % 2], 3);
      for (const wx of [-120, 110]){ dot(c, wx, -40, 44, '#2B2D42', 8); c.save(); c.translate(wx, -40); c.rotate(o.rickDrive ? -t*10 : 0); for (let k = 0; k < 4; k++){ c.rotate(Math.PI/4); line(c, [[-30, 0], [30, 0]], 4, '#ADB5BD'); } c.restore(); dot(c, wx, -40, 12, '#ADB5BD', 4); }
      c.restore(); }
    // lamp post
    box(c, o.postX ?? 620, 700, 22, 640, '#3B3F4A', 6); line(c, [[(o.postX ?? 620) + 11, 710], [(o.postX ?? 620) + 90, 690]], 8); box(c, (o.postX ?? 620) + 70, 690, 50, 36, '#FFE8A3', 6, 8);
  });
  // ground (main)
  NP.layer(c, cam, 1, c => {
    c.save(); c.beginPath(); c.rect(-1600, 1330, 4300, 2000); c.clip(); fillAll(c, '#E2C596');
    c.strokeStyle = 'rgba(150,110,70,.35)'; c.lineWidth = 4; for (let y = 1360, k = 0; y < 3000; y += 40 + k*10, k++){ c.beginPath(); c.moveTo(-1600, y); c.lineTo(2700, y); c.stroke(); for (let x = -1600 + (k % 2)*60; x < 2700; x += 120 + k*14){ c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y + 40 + k*10); c.stroke(); } }
    c.fillStyle = 'rgba(255,240,200,.25)'; c.beginPath(); c.ellipse(700, 1600, 600, 160, -.1, 0, TAU); c.fill();
    c.restore(); line(c, [[-1600, 1330], [2700, 1330]], 7);
    NP.beams(c, t, -200, 200, -.5, 6, 1700, 'rgba(255,220,150,.10)');
    NP.motes(c, t, -100, 500, 1300, 1100, 40, 'rgba(255,236,190,.85)', 11);
  });
};

// ---------------------------------------------------------------- MAURICIO'S LAB (the narrator's den)
NP.SET.lab = function(c, t, cam, o = {}){
  NP.layer(c, cam, .35, c => {
    fillAll(c, grad(c, 0, -300, 0, 1500, [[0, '#2F7177'], [1, '#245A5F']]));
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = -600; y < 1600; y += 80) for (let x = -800 + ((y/80) % 2)*40; x < 1900; x += 80){ c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); }
    box(c, -800, 1060, 2700, 800, '#1E4C50', 8);
    // bookshelf
    box(c, -260, 220, 420, 840, '#7A4E2D', 9, 8); const bc = ['#E03131', '#3A86FF', '#F2C14E', '#2FB344', '#8E6BBF', '#E8590C', '#F1F3F5'];
    for (let sh = 0; sh < 4; sh++){ const y = 250 + sh*200; box(c, -240, y + 170, 380, 18, '#5A3A22', 5); let bx = -230; for (let k = 0; bx < 120; k++){ const bw = 26 + ((k*7 + sh*3) % 20), bh = 110 + ((k*13 + sh) % 50); if (sh === 1 && k === 3){ dot(c, bx + 40, y + 120, 48, '#F4F1E8', 6); dot(c, bx + 24, y + 116, 10, OL, 0); dot(c, bx + 56, y + 116, 10, OL, 0); bx += 96; continue; } box(c, bx, y + 170 - bh, bw, bh, bc[(k + sh) % bc.length], 5, 3); bx += bw + 3; } }
    // chalkboard with doodles
    box(c, 260, 260, 560, 400, '#7A4E2D', 9, 10); box(c, 284, 284, 512, 352, '#26403C', 6, 4);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(420, 400, 58, Math.PI*.8, Math.PI*2.2); c.stroke(); c.beginPath(); c.moveTo(360, 420); c.bezierCurveTo(380, 480, 460, 480, 480, 420); c.stroke();
    c.beginPath(); c.moveTo(420, 460); c.lineTo(430, 600); c.stroke(); for (let k = 0; k < 4; k++){ c.beginPath(); c.moveTo(428, 480 + k*30); c.lineTo(470 + k*10, 470 + k*30); c.stroke(); }
    text(c, '?', 640, 380, 120, {color:'rgba(255,255,255,.85)'}); c.beginPath(); c.moveTo(560, 540); c.lineTo(740, 540); c.moveTo(560, 590); c.lineTo(700, 590); c.stroke();
    c.strokeStyle = '#FFD43B'; c.beginPath(); c.moveTo(500, 420); for (let k = 0; k < 6; k++) c.lineTo(520 + k*14, 410 + (k % 2 ? -22 : 22)); c.stroke();
    // poster (skeleton) + clock + window
    box(c, 880, 240, 260, 380, '#FFF7E6', 8, 6); c.strokeStyle = OL; c.lineWidth = 5; dot(c, 1010, 320, 36, '#FFFFFF', 5); line(c, [[1010, 356], [1010, 500]], 6); for (let k = 0; k < 4; k++) line(c, [[970, 384 + k*22], [1050, 384 + k*22]], 4); line(c, [[1010, 500], [970, 590]], 6); line(c, [[1010, 500], [1050, 590]], 6); line(c, [[1010, 380], [950, 470]], 5); line(c, [[1010, 380], [1070, 470]], 5);
    FX.icon(c, 'clock', -100, 140, .45, t*6);
    haze(c, 'rgba(20,60,70,.12)');
  });
  NP.layer(c, cam, .7, c => {
    // desk with props
    box(c, -500, 1240, 2100, 70, '#8A5A33', 8, 8); box(c, -500, 1310, 2100, 600, '#6B4423', 8);
    // lamp
    line(c, [[880, 1240], [940, 1020], [820, 900]], 14); box(c, 830, 1222, 110, 26, '#3B3F4A', 6, 6);
    c.save(); c.translate(820, 900); c.rotate(-.6); c.beginPath(); c.moveTo(-70, 30); c.quadraticCurveTo(0, -70, 70, 30); c.closePath(); c.fillStyle = '#F2C14E'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, 760, 940, 620, 1260, [[0, 'rgba(255,220,140,.35)'], [1, 'rgba(255,220,140,0)']]); c.beginPath(); c.moveTo(770, 930); c.lineTo(830, 960); c.lineTo(760, 1250); c.lineTo(440, 1250); c.closePath(); c.fill(); c.restore();
    // brain in a jar, glowing softly
    box(c, 40, 1030, 170, 210, 'rgba(160,230,220,.55)', 7, 30); box(c, 30, 1010, 190, 34, '#ADB5BD', 6, 8);
    glow(c, 125, 1140, 110, `rgba(255,150,190,${.35 + .2*Math.sin(t*3)})`); dot(c, 125, 1140, 56, '#F7A8C0', 6); c.strokeStyle = '#D9708F'; c.lineWidth = 5; c.beginPath(); c.moveTo(80, 1130); c.bezierCurveTo(100, 1100, 130, 1170, 160, 1120); c.stroke();
    for (let k = 0; k < 4; k++){ const by = 1220 - ((t*60 + k*50) % 180); dot(c, 70 + k*30, by, 6, 'rgba(255,255,255,.7)', 0); }
    // mug with steam, papers
    box(c, 600, 1150, 80, 90, '#E03131', 7, 10); line(c, [[680, 1170], [704, 1186], [680, 1214]], 8); for (let k = 0; k < 3; k++){ const u = (t*.5 + k/3) % 1; c.globalAlpha = (1 - u)*.6; dot(c, 640 + Math.sin(u*6 + k)*12, 1130 - u*150, 10 + u*16, '#FFFFFF', 0); } c.globalAlpha = 1;
    poly(c, [[300, 1240], [520, 1240], [540, 1210], [320, 1206]], '#FFFDF5', 5);
    // plant
    box(c, -380, 1110, 120, 130, '#E8590C', 7, 12); for (let k = 0; k < 6; k++){ c.save(); c.translate(-320, 1110); c.rotate(-1.2 + k*.48 + Math.sin(t*1.2 + k)*.04); c.fillStyle = '#4C9F70'; c.beginPath(); c.ellipse(0, -80, 22, 76, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); }
  });
  NP.layer(c, cam, 1, c => { NP.motes(c, t, -100, 300, 1300, 1200, 30, 'rgba(255,240,200,.6)', 5); });
};

// ---------------------------------------------------------------- HOME interior (feather / hug / hot-cold / baby)
NP.SET.home = function(c, t, cam, o = {}){
  NP.layer(c, cam, .35, c => {
    fillAll(c, grad(c, 0, -300, 0, 1500, [[0, '#E9A86A'], [1, '#F2C48D']]));
    c.fillStyle = 'rgba(160,80,30,.10)'; for (let y = -400; y < 1700; y += 110) for (let x = -800 + ((y/110) % 2)*55; x < 1900; x += 110){ c.save(); c.translate(x, y); c.rotate(Math.PI/4); c.fillRect(-14, -14, 28, 28); c.restore(); }
    // arched lattice window with sun
    const wx = 540, wy = 560; c.save(); c.beginPath(); c.moveTo(wx - 190, wy + 330); c.lineTo(wx - 190, wy - 60); c.arc(wx, wy - 60, 190, Math.PI, 0); c.lineTo(wx + 190, wy + 330); c.closePath(); c.fillStyle = '#BDE6FF'; c.fill(); c.clip();
    dot(c, wx + 80, wy - 80, 70, '#FFF3BF', 0); c.strokeStyle = '#8A5A33'; c.lineWidth = 10; for (let k = -6; k < 8; k++){ c.beginPath(); c.moveTo(wx - 300 + k*60, wy - 300); c.lineTo(wx + 100 + k*60, wy + 400); c.moveTo(wx + 300 - k*60, wy - 300); c.lineTo(wx - 100 - k*60, wy + 400); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(wx - 190, wy + 330); c.lineTo(wx - 190, wy - 60); c.arc(wx, wy - 60, 190, Math.PI, 0); c.lineTo(wx + 190, wy + 330); c.lineWidth = 16; c.strokeStyle = '#6B4423'; c.stroke(); box(c, wx - 230, wy + 320, 460, 34, '#7A4E2D', 7, 6);
    // frames + shelf with brass pots
    for (const [x, y, col] of [[120, 420, '#2FB3A0'], [930, 470, '#E86A92']]){ box(c, x - 80, y - 90, 160, 180, '#C9A227', 7, 6); box(c, x - 60, y - 70, 120, 140, col, 5); dot(c, x, y - 10, 30, '#FFFFFF', 4); }
    box(c, 790, 820, 330, 20, '#7A4E2D', 6); for (const [x, s] of [[840, 1], [930, .8], [1010, 1.1]]){ c.save(); c.translate(x, 820); c.scale(s, s); c.beginPath(); c.moveTo(-30, 0); c.bezierCurveTo(-50, -60, -20, -80, -14, -90); c.lineTo(14, -90); c.bezierCurveTo(20, -80, 50, -60, 30, 0); c.closePath(); c.fillStyle = '#D4A73A'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); }
    haze(c, 'rgba(255,190,120,.10)');
  });
  // ceiling fan
  NP.layer(c, cam, .6, c => {
    line(c, [[540, -400], [540, 120]], 10); c.save(); c.translate(540, 130); c.scale(1, .28); c.rotate(t*7);
    for (let k = 0; k < 3; k++){ c.rotate(TAU/3); c.beginPath(); c.ellipse(170, 0, 170, 40, 0, 0, TAU); c.fillStyle = '#8A5A33'; c.fill(); c.lineWidth = 16; c.strokeStyle = OL; c.stroke(); }
    c.restore(); box(c, 500, 106, 80, 50, '#C9A227', 7, 16);
  });
  NP.layer(c, cam, 1, c => {
    c.save(); c.beginPath(); c.rect(-1600, 1340, 4300, 2000); c.clip(); fillAll(c, '#B07A4E'); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 4; for (let y = 1380; y < 2600; y += 70){ c.beginPath(); c.moveTo(-1600, y); c.lineTo(2700, y); c.stroke(); } c.restore();
    line(c, [[-1600, 1340], [2700, 1340]], 8);
    // rug
    c.save(); c.translate(540, 1640); c.scale(1, .32); dot(c, 0, 0, 640, '#B5384B', 10); dot(c, 0, 0, 520, '#F2C14E', 0); dot(c, 0, 0, 470, '#B5384B', 0); c.fillStyle = '#2F6F73'; for (let k = 0; k < 16; k++){ c.save(); c.rotate(k*TAU/16); c.beginPath(); c.ellipse(0, -360, 40, 90, 0, 0, TAU); c.fill(); c.restore(); } dot(c, 0, 0, 120, '#F2C14E', 0); c.restore();
    // floor cushions
    for (const [x, col] of [[-120, '#2FB3A0'], [1180, '#E86A92']]){ c.save(); c.translate(x, 1480); box(c, -150, -90, 300, 120, col, 8, 40); c.fillStyle = '#F2C14E'; for (let k = 0; k < 5; k++) dot(c, -110 + k*55, -30, 10, '#F2C14E', 4); c.restore(); }
    NP.beams(c, t, 300, 360, -.35, 3, 1500, 'rgba(255,240,190,.16)');
    NP.motes(c, t, 200, 400, 700, 1100, 30, 'rgba(255,245,210,.85)', 2);
  });
};

// ---------------------------------------------------------------- ROOFTOP at dusk
NP.SET.roof = function(c, t, cam, o = {}){
  NP.layer(c, cam, .06, c => {
    fillAll(c, grad(c, 0, -500, 0, 1400, [[0, '#4B3C7A'], [.5, '#B85A7A'], [.8, '#F28C5B'], [1, '#FFC27A']]));
    dot(c, 300, 1080, 150, '#FFD89A', 0); glow(c, 300, 1080, 420, 'rgba(255,200,140,.5)');
    for (let i = 0; i < 30; i++){ const r = rng(i + 1); c.globalAlpha = .2 + .5*Math.abs(Math.sin(t + i)); dot(c, r()*1400 - 160, r()*500 - 200, 2, '#FFFFFF', 0); } c.globalAlpha = 1;
  });
  NP.layer(c, cam, .14, c => {
    const ks = [[180, 300, .7, '#E03131', '#FFD43B'], [820, 200, .55, '#3A86FF', '#FFFFFF'], [560, 420, .4, '#F2C14E', '#E03131'], [980, 520, .45, '#2FB344', '#FFFFFF'], [60, 640, .35, '#8E6BBF', '#F2C14E'], [420, 120, .5, '#E8590C', '#3A86FF']];
    ks.forEach(([x, y, s, a, b], i) => NP.kite(c, x, y, s, t, a, b, i));
    for (let i = 0; i < 5; i++){ const x = ((t*70 + i*330) % 1800) - 400; NP.bird(c, x, 700 + i*40, .4, t + i, '#3B2A40'); }
  });
  NP.layer(c, cam, .3, c => {
    c.fillStyle = '#7A4E6E'; c.strokeStyle = '#5A3552'; c.lineWidth = 5;
    for (let i = 0; i < 16; i++){ const x = -600 + i*160, h = 160 + ((i*83) % 200); c.beginPath(); c.rect(x, 1180 - h, 170, h + 600); c.fill(); c.stroke(); if (i % 2){ c.beginPath(); c.rect(x + 40, 1180 - h - 70, 70, 70); c.fill(); c.stroke(); } if (i % 4 === 1){ line(c, [[x + 120, 1180 - h], [x + 120, 1180 - h - 120]], 5, '#5A3552'); line(c, [[x + 96, 1180 - h - 100], [x + 144, 1180 - h - 100]], 5, '#5A3552'); } }
    c.fillStyle = '#FFD66B'; for (let i = 0; i < 40; i++){ const r = rng(i + 50); if (Math.sin(t*.5 + i) > -.6) c.fillRect(-560 + r()*2400, 1060 + r()*300, 16, 20); }
    haze(c, 'rgba(240,140,120,.22)');
  });
  // laundry lines
  NP.layer(c, cam, .6, c => {
    for (const [y0, x0, x1] of [[860, -400, 600], [960, 500, 1600]]){ line(c, [[x0, y0], [(x0 + x1)/2, y0 + 50], [x1, y0]], 4, '#2A2020'); line(c, [[x0, y0], [x0, 1500]], 10, '#3B3F4A'); line(c, [[x1, y0], [x1, 1500]], 10, '#3B3F4A');
      const cols = ['#E03131', '#F2C14E', '#3A86FF', '#FFFFFF', '#2FB3A0', '#E86A92'];
      for (let k = 0; k < 6; k++){ const u = (k + .5)/6, x = lerp(x0, x1, u), y = y0 + Math.sin(u*Math.PI)*50, sw = Math.sin(t*3 + k)*.12;
        c.save(); c.translate(x, y); c.rotate(sw); if (k % 2) poly(c, [[-50, 0], [50, 0], [64, 40], [40, 30], [40, 140], [-40, 140], [-40, 30], [-64, 40]], cols[(k + y0) % 6], 6); else poly(c, [[-40, 0], [40, 0], [50, 170], [6, 170], [0, 60], [-6, 170], [-50, 170]], cols[(k + 2) % 6], 6); c.restore(); } }
    // water tank + pigeon coop
    box(c, 840, 1080, 220, 260, '#3B3F4A', 8, 20); line(c, [[850, 1150], [1050, 1150]], 6, '#5C677D'); box(c, -260, 1100, 260, 240, '#8A5A33', 8, 6); for (let k = 0; k < 3; k++) box(c, -230 + k*80, 1150, 50, 50, '#2A1A12', 5, 25);
  });
  // our roof: floor + parapet edge
  NP.layer(c, cam, 1, c => {
    c.save(); c.beginPath(); c.rect(-1600, 1360, 4300, 2000); c.clip(); fillAll(c, '#C9B79C'); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 4; for (let y = 1400; y < 2600; y += 90){ c.beginPath(); c.moveTo(-1600, y); c.lineTo(2700, y); c.stroke(); } c.restore();
    line(c, [[-1600, 1360], [2700, 1360]], 7);
    // parapet on the right edge (where the jump happens)
    const px = o.edgeX ?? 820; box(c, px, 1280, 900, 90, '#B5654A', 8); for (let k = 0; k < 10; k++) line(c, [[px + k*90, 1280], [px + k*90, 1370]], 4); line(c, [[px, 1325], [px + 900, 1325]], 4);
    // potted plants + charpai
    for (const x of [-60, 300]){ box(c, x - 50, 1420, 100, 100, '#E8590C', 7, 12); for (let k = 0; k < 4; k++){ c.save(); c.translate(x, 1420); c.rotate(-1 + k*.66 + Math.sin(t*2 + k)*.06); c.fillStyle = '#4C9F70'; c.beginPath(); c.ellipse(0, -60, 16, 56, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); } }
  });
  if (o.grey){ c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = clamp(o.grey); fillAll(c, '#808080'); c.restore(); c.save(); c.globalAlpha = .18*clamp(o.grey); fillAll(c, '#3A3040'); c.restore(); }
};

// ---------------------------------------------------------------- SCIENCE LAB
NP.SET.sci = function(c, t, cam, o = {}){
  NP.layer(c, cam, .35, c => {
    fillAll(c, grad(c, 0, -300, 0, 1500, [[0, '#CFE8F0'], [1, '#B6D6E2']]));
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; for (let y = -600; y < 1600; y += 70){ c.beginPath(); c.moveTo(-800, y); c.lineTo(1900, y); c.stroke(); } for (let x = -800; x < 1900; x += 70){ c.beginPath(); c.moveTo(x, -600); c.lineTo(x, 1600); c.stroke(); }
    // window blinds
    box(c, 700, 220, 380, 480, '#FFFFFF', 8, 6); for (let k = 0; k < 11; k++) box(c, 714, 236 + k*42, 352, 26, k % 2 ? '#E9F4F8' : '#DDEFF5', 4, 3);
    // shelves with flasks
    for (let sh = 0; sh < 2; sh++){ const y = 380 + sh*230; box(c, -300, y, 760, 22, '#8FA8B2', 6, 4);
      const cols = ['#2FB344', '#E03131', '#3A86FF', '#F2C14E', '#8E6BBF', '#E8590C'];
      for (let k = 0; k < 7; k++){ const x = -270 + k*104, col = cols[(k + sh*3) % 6], hgt = 90 + (k % 3)*30;
        c.beginPath(); if (k % 2){ c.moveTo(x, y); c.lineTo(x + 70, y); c.lineTo(x + 50, y - hgt*.6); c.lineTo(x + 50, y - hgt); c.lineTo(x + 20, y - hgt); c.lineTo(x + 20, y - hgt*.6); c.closePath(); } else { c.rect(x + 10, y - hgt, 50, hgt); }
        c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); c.save(); c.clip(); c.fillStyle = col; c.fillRect(x - 10, y - hgt*.5 + Math.sin(t*2 + k)*4, 100, hgt); c.restore(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
        for (let b = 0; b < 2; b++){ const by = y - ((t*50 + b*40 + k*13) % (hgt*.5)); dot(c, x + 30 + b*12, by, 4, 'rgba(255,255,255,.8)', 0); } } }
    haze(c, 'rgba(200,230,240,.12)');
  });
  NP.layer(c, cam, .7, c => {
    box(c, -500, 1230, 2100, 60, '#EEF3F5', 8, 6); box(c, -500, 1290, 2100, 600, '#8FA8B2', 8);
    for (let k = 0; k < 6; k++) box(c, -470 + k*340, 1320, 300, 260, '#A9BEC6', 5, 8);
    // microscope
    c.save(); c.translate(o.scopeX ?? 160, 1230); box(c, -70, -24, 140, 24, '#3B3F4A', 6, 6); line(c, [[30, -24], [40, -180], [-10, -250]], 26); line(c, [[30, -24], [40, -180], [-10, -250]], 14, '#F1F3F5'); box(c, -40, -320, 50, 110, '#3B3F4A', 6, 6); c.rotate(.0); box(c, -54, -120, 100, 14, '#ADB5BD', 5, 4); c.restore();
    // beaker bubbling
    c.save(); c.translate(o.beakerX ?? 860, 1230); c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, 0); c.lineTo(40, -150); c.lineTo(-40, -150); c.closePath(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); c.save(); c.clip(); c.fillStyle = '#2FB344'; c.fillRect(-60, -90, 120, 100); c.restore(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    for (let b = 0; b < 5; b++){ const u = (t*.8 + b/5) % 1; c.globalAlpha = 1 - u; dot(c, Math.sin(u*9 + b)*20, -100 - u*160, 8 + u*14, '#B2F2BB', 4); } c.globalAlpha = 1; c.restore();
  });
  NP.layer(c, cam, 1, c => { NP.motes(c, t, -100, 300, 1300, 1200, 20, 'rgba(255,255,255,.7)', 8); });
};
})();
