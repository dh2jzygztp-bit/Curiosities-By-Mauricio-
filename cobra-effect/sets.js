'use strict';
// =====================================================================
//  THE COBRA EFFECT — sets. Each set is drawn in parallax layers (NP.layer) with a camera
//  {x, y, z, r} and keeps moving (fan, flags, kites, birds, dust, crowds, fireflies),
//  so no frame is ever empty. o.mid(c) draws the actors on the main layer.
//   SET.office  British office: desk, coins, ledger, ceiling fan, Union flag, window on the bazaar
//   SET.bazaar  Delhi street: Mughal domes, havelis, kites, stalls, spice mounds, crowd, dust
//   SET.yard    Mauricio's backyard -> cobra farm (day or night: moon, lantern, fireflies)
//   SET.hanoi   Hanoi, 1902: French colonial shophouses, lanterns, rickshaw, crowd in non la hats
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, rng, text, glow} = FX;
const {poly, box, dot, line, grad, fillAll, layer, shade} = NP;
const SET = NP.SET = {};
const fo = CE.fo, ln = CE.ln;

// ---------------------------------------------------------------- shared bits
function sky(c, top, bot){ fillAll(c, grad(c, 0, -400, 0, 1500, [[0, top], [1, bot]])); }
function cloud(c, x, y, s, col = 'rgba(255,255,255,.9)'){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; for (const [a, b, r] of [[0, 0, 60], [60, -20, 70], [130, 0, 55], [70, 20, 60]]){ c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); } c.restore(); }
// a small person in the background (real skin tone + hair), bobbing as they walk
const CROWD = ['ravi', 'arjun', 'dev', 'sunil', 'meera', 'asha', 'lata', 'kabir'];
SET.walker = function(c, t, x, y, s, who, i, o = {}){
  const sp = typeof who === 'string' ? CE.V[who] : who, ph = i*1.7;
  CAST.ball(c, sp, x, y, s, Object.assign({t:t + i, expr:o.expr || ['happy', 'neutral', 'talk', 'calm'][i % 4], armL:o.armL || 'down', armR:o.armR || (i % 3 ? 'down' : 'wave'), flip:o.flip ?? (i % 2 === 0), walk:o.walk ? t*8 + ph : 0, blink:((t + i) % 3.7) > 3.58, phase:ph, noShadow:false, look:o.look}, o.p || {}));
};
// Mughal skyline (domes + minarets) used by the bazaar and the office window
function domes(c, x, y, s, col = '#F1E4CF', red = '#B5543C'){
  c.save(); c.translate(x, y); c.scale(s, s);
  // red sandstone base with arches
  box(c, -420, -60, 840, 260, red, 7); c.fillStyle = shade(red, .7); for (let i = -3; i <= 3; i++){ c.beginPath(); c.moveTo(i*110 - 34, 200); c.lineTo(i*110 - 34, 40); c.quadraticCurveTo(i*110, -10, i*110 + 34, 40); c.lineTo(i*110 + 34, 200); c.closePath(); c.fill(); }
  // minarets
  for (const sx of [-1, 1]){ box(c, sx*400 - 26, -420, 52, 380, col, 6); c.strokeStyle = red; c.lineWidth = 6; for (let k = 0; k < 6; k++){ c.beginPath(); c.moveTo(sx*400 - 26, -400 + k*64); c.lineTo(sx*400 + 26, -400 + k*64); c.stroke(); }
    box(c, sx*400 - 40, -300, 80, 16, red, 5); box(c, sx*400 - 40, -180, 80, 16, red, 5);
    c.beginPath(); c.moveTo(sx*400 - 34, -420); c.quadraticCurveTo(sx*400, -500, sx*400 + 34, -420); c.closePath(); fo(c, col, 6); ln(c, [[sx*400, -490], [sx*400, -530]], 5, OL); }
  // three onion domes
  for (const [dx, r] of [[-220, 90], [0, 140], [220, 90]]){ const by = -60;
    box(c, dx - r*.8, by - r*.5, r*1.6, r*.5, col, 6);
    c.beginPath(); c.moveTo(dx - r*.85, by - r*.5); c.bezierCurveTo(dx - r*1.2, by - r*1.6, dx - r*.2, by - r*1.7, dx, by - r*2.2); c.bezierCurveTo(dx + r*.2, by - r*1.7, dx + r*1.2, by - r*1.6, dx + r*.85, by - r*.5); c.closePath(); fo(c, col, 7);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 5; for (const k of [-.45, 0, .45]){ c.beginPath(); c.moveTo(dx + k*r*1.4, by - r*.55); c.quadraticCurveTo(dx + k*r*.9, by - r*1.6, dx, by - r*2.15); c.stroke(); }
    ln(c, [[dx, by - r*2.2], [dx, by - r*2.2 - 50]], 6, '#C9A227'); dot(c, dx, by - r*2.2 - 20, 9, '#E8B931', 4); }
  c.restore();
}
SET.domes = domes;
function flag(c, x, y, s, t){ // Union flag on a pole, waving
  c.save(); c.translate(x, y); c.scale(s, s);
  ln(c, [[0, -20], [0, 520]], 16, OL); ln(c, [[0, -20], [0, 520]], 9, '#C9A227'); dot(c, 0, -26, 14, '#E8B931', 5);
  const wv = (u, v) => [u*300, v*190 + Math.sin(t*3 + u*4)*18*u];
  const quad = (u0, v0, u1, v1, col) => { c.beginPath(); const N = 8; for (let i = 0; i <= N; i++){ const p = wv(lerp(u0, u1, i/N), v0); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let i = N; i >= 0; i--){ const p = wv(lerp(u0, u1, i/N), v1); c.lineTo(p[0], p[1]); } c.closePath(); c.fillStyle = col; c.fill(); };
  c.save(); quad(0, 0, 1, 1, '#1E3A8A'); c.clip();
  // diagonals then crosses (approximated on the waving grid)
  const P = (u, v) => wv(u, v);
  const band = (pts, w, col) => { c.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  band([[0, 0], [.25, .25], [.5, .5], [.75, .75], [1, 1]], 46, '#FFFFFF'); band([[0, 1], [.25, .75], [.5, .5], [.75, .25], [1, 0]], 46, '#FFFFFF');
  band([[0, 0], [.25, .25], [.5, .5], [.75, .75], [1, 1]], 16, '#C8102E'); band([[0, 1], [.25, .75], [.5, .5], [.75, .25], [1, 0]], 16, '#C8102E');
  band([[.5, 0], [.5, 1]], 70, '#FFFFFF'); band([[0, .5], [.25, .5], [.5, .5], [.75, .5], [1, .5]], 70, '#FFFFFF');
  band([[.5, 0], [.5, 1]], 40, '#C8102E'); band([[0, .5], [.25, .5], [.5, .5], [.75, .5], [1, .5]], 40, '#C8102E');
  c.restore();
  c.beginPath(); for (let i = 0; i <= 8; i++){ const p = wv(i/8, 0); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let i = 8; i >= 0; i--){ const p = wv(i/8, 1); c.lineTo(p[0], p[1]); } c.closePath(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.restore();
}
SET.flag = flag;

// ================================================================= THE BRITISH OFFICE
SET.office = function(c, t, cam, o = {}){
  const dark = o.dark || 0;
  // wall + window (f .7)
  layer(c, cam, .7, c => {
    fillAll(c, grad(c, 0, 0, 0, 1500, [[0, '#E9D3A2'], [1, '#D6B97E']]));
    // vertical wallpaper stripes
    c.fillStyle = 'rgba(160,110,50,.10)'; for (let x = -600; x < 1700; x += 90) c.fillRect(x, -600, 40, 2000);
    // crown moulding
    box(c, -700, 150, 2500, 40, '#7A4A26', 6);
    // window (arched) with the bazaar outside, green shutters
    c.save(); c.beginPath(); c.moveTo(40, 900); c.lineTo(40, 470); c.quadraticCurveTo(220, 300, 400, 470); c.lineTo(400, 900); c.closePath(); c.clip();
    fillAll(c, grad(c, 0, 300, 0, 900, [[0, '#9FD3EE'], [1, '#FCE2B0']]));
    domes(c, 230, 800, .38); cloud(c, 90 + (t*14 % 400), 470, .5);
    NP.kite(c, 330, 520, .35, t, '#E03131', '#FFE14D', 1);
    for (let i = 0; i < 3; i++) NP.bird(c, (60 + t*90 + i*130) % 420, 420 + i*30 + Math.sin(t*2 + i)*10, .5, t + i);
    c.restore();
    c.beginPath(); c.moveTo(40, 900); c.lineTo(40, 470); c.quadraticCurveTo(220, 300, 400, 470); c.lineTo(400, 900); c.closePath(); c.lineWidth = 16; c.strokeStyle = '#5A3A1E'; c.stroke(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    ln(c, [[220, 360], [220, 900]], 10, '#5A3A1E'); ln(c, [[40, 640], [400, 640]], 10, '#5A3A1E');
    for (const sx of [-1, 1]){ const x0 = sx < 0 ? -90 : 410; box(c, x0, 440, 120, 470, '#3F7A55', 7); c.strokeStyle = '#2C5A3D'; c.lineWidth = 5; for (let y = 470; y < 900; y += 26){ c.beginPath(); c.moveTo(x0 + 14, y); c.lineTo(x0 + 106, y); c.stroke(); } }
    box(c, 20, 900, 400, 34, '#7A4A26', 6);
    // framed map of India with red pins
    box(c, 520, 330, 300, 360, '#8A5A2B', 8); box(c, 540, 350, 260, 320, '#F4E8C8', 5);
    c.save(); c.translate(670, 510); c.fillStyle = '#E9B6A0'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(-60, -130); c.lineTo(40, -140); c.lineTo(110, -60); c.lineTo(70, -40); c.lineTo(40, 20); c.lineTo(0, 140); c.lineTo(-30, 40); c.lineTo(-100, -20); c.lineTo(-90, -80); c.closePath(); c.fill(); c.stroke();
    for (const [px, py] of [[-20, -60], [30, -10], [-40, 10], [10, 60]]){ dot(c, px, py, 9, '#E03131', 3); } c.restore();
    // Union flag on a pole
    flag(c, 900, 260, .78, t);
    // wainscot
    box(c, -700, 1080, 2500, 600, '#6B4423', 7); c.strokeStyle = '#4E3018'; c.lineWidth = 6; for (let x = -640; x < 1800; x += 200){ c.strokeRect(x, 1120, 160, 200); }
    // potted palm (right) and a hat stand (left)
    box(c, 940, 960, 120, 130, '#B5543C', 7); for (let i = 0; i < 7; i++){ const a = -2.6 + i*.36 + Math.sin(t*1.5 + i)*.05; c.save(); c.translate(1000, 960); c.rotate(a); c.beginPath(); c.ellipse(0, -110, 26, 120, 0, 0, TAU); fo(c, i % 2 ? '#3E8E4E' : '#2F7A40', 5); c.restore(); }
    // ceiling fan (punkah-style fan turning)
    ln(c, [[540, -200], [540, 70]], 12, OL); ln(c, [[540, -200], [540, 70]], 6, '#7A4A26');
    for (let i = 0; i < 4; i++){ const a = t*5 + i*TAU/4, ex = Math.cos(a)*230, ey = Math.sin(a)*34; c.beginPath(); c.moveTo(540, 70); c.quadraticCurveTo(540 + ex*.5, 70 + ey*.5 - 12, 540 + ex, 70 + ey); c.quadraticCurveTo(540 + ex*.5, 70 + ey*.5 + 16, 540, 82); c.closePath(); fo(c, '#8A5A2B', 5); }
    dot(c, 540, 76, 26, '#C9A227', 6);
    // light beam from the window + dust
    NP.beams(c, t, 120, 360, -.55, 2, 1300, 'rgba(255,236,180,.20)');
    NP.motes(c, t, 0, 400, 900, 900, 36, 'rgba(255,245,210,.75)', 5);
  });
  // actors
  layer(c, cam, 1, c => { if (o.mid) o.mid(c); });
  // the desk (front)
  if (o.desk !== false) layer(c, cam, 1, c => {
    const dy = o.deskY || 1300;
    // floor in front
    box(c, -700, dy + 360, 2500, 800, '#7A4E2C', 0); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 4; for (let x = -700; x < 1800; x += 120){ c.beginPath(); c.moveTo(x, dy + 360); c.lineTo(x - 80, dy + 1200); c.stroke(); }
    // desk body
    box(c, -60, dy + 50, 1200, 330, '#6B3A1E', 9);
    for (const x0 of [10, 760]){ box(c, x0, dy + 90, 290, 110, '#7E4826', 6); box(c, x0, dy + 220, 290, 110, '#7E4826', 6); dot(c, x0 + 145, dy + 145, 11, '#E8B931', 4); dot(c, x0 + 145, dy + 275, 11, '#E8B931', 4); }
    box(c, 330, dy + 90, 400, 240, '#5E3218', 6);
    // desk top (green leather inlay)
    c.beginPath(); c.moveTo(-80, dy + 60); c.lineTo(-40, dy - 40); c.lineTo(1120, dy - 40); c.lineTo(1160, dy + 60); c.closePath(); fo(c, '#7E4826', 9);
    c.beginPath(); c.moveTo(20, dy + 40); c.lineTo(50, dy - 22); c.lineTo(1030, dy - 22); c.lineTo(1060, dy + 40); c.closePath(); fo(c, '#2F6B4A', 5);
    if (o.items !== false){
      CE.ledger(c, 230, dy - 10, .5, {rot:-.06, ticks:o.ticks});
      // inkwell + quill
      box(c, 720, dy - 70, 70, 60, '#1E2A46', 5); c.save(); c.translate(760, dy - 70); c.rotate(.45 + Math.sin(t*2)*.03); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, -90, 10, -170); c.quadraticCurveTo(-10, -90, 0, 0); fo(c, '#F4F1E6', 4); c.restore();
      // brass lamp
      box(c, 900, dy - 60, 90, 40, '#C9A227', 5); ln(c, [[945, dy - 60], [945, dy - 170]], 12, OL); ln(c, [[945, dy - 60], [945, dy - 170]], 6, '#C9A227'); c.beginPath(); c.moveTo(880, dy - 160); c.lineTo(1010, dy - 160); c.lineTo(970, dy - 240); c.lineTo(920, dy - 240); c.closePath(); fo(c, '#2F7A40', 6);
      glow(c, 945, dy - 150, 120, 'rgba(255,220,140,.35)');
      // coin stacks
      if (o.coins !== false) for (let k = 0; k < 3; k++){ const sx = 520 + k*60, n = 3 + k*2; for (let i = 0; i < n; i++){ c.beginPath(); c.ellipse(sx, dy - 20 - i*12, 26, 9, 0, 0, TAU); fo(c, '#F2C14E', 3); } }
    }
    if (o.front) o.front(c, dy);
  });
  if (dark) { c.fillStyle = `rgba(10,12,30,${dark})`; c.fillRect(0, 0, W, H); }
};

// ================================================================= THE DELHI BAZAAR
const STALLS = [['#E03131', '#FFF4D6'], ['#F2A93B', '#FFFFFF'], ['#2F9E44', '#FFE14D'], ['#1C7ED6', '#FFF4D6'], ['#C2255C', '#FFD8A8']];
function stall(c, x, y, i, t){
  const [a, b] = STALLS[i % STALLS.length];
  ln(c, [[x - 150, y], [x - 150, y - 330]], 14, OL); ln(c, [[x - 150, y], [x - 150, y - 330]], 7, '#7A4A26');
  ln(c, [[x + 150, y], [x + 150, y - 330]], 14, OL); ln(c, [[x + 150, y], [x + 150, y - 330]], 7, '#7A4A26');
  // striped awning with scallops
  c.save(); c.beginPath(); c.moveTo(x - 190, y - 300); c.lineTo(x - 160, y - 400); c.lineTo(x + 160, y - 400); c.lineTo(x + 190, y - 300); c.closePath(); c.clip();
  for (let k = -6; k < 6; k++){ c.fillStyle = k % 2 ? a : b; c.fillRect(x + k*40, y - 410, 40, 120); } c.restore();
  c.beginPath(); c.moveTo(x - 190, y - 300); c.lineTo(x - 160, y - 400); c.lineTo(x + 160, y - 400); c.lineTo(x + 190, y - 300); c.closePath(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  for (let k = 0; k < 6; k++){ const sx = x - 190 + k*63.3; c.beginPath(); c.moveTo(sx, y - 300); c.quadraticCurveTo(sx + 32, y - 266 + Math.sin(t*3 + k)*4, sx + 63.3, y - 300); fo(c, k % 2 ? a : b, 5); }
  // counter + goods
  box(c, x - 170, y - 120, 340, 120, '#8A5A2B', 7);
  const kind = i % 4;
  if (kind === 0){ for (const [dx, col] of [[-100, '#E03131'], [-20, '#F2C14E'], [60, '#E8590C'], [130, '#7CB342']]){ c.beginPath(); c.moveTo(x + dx - 40, y - 120); c.quadraticCurveTo(x + dx, y - 230, x + dx + 40, y - 120); c.closePath(); fo(c, col, 5); } }
  else if (kind === 1){ for (let r = 0; r < 3; r++) for (let k = 0; k < 5 - r; k++) dot(c, x - 100 + k*44 + r*22, y - 140 - r*36, 22, r % 2 ? '#F59F00' : '#FA5252', 4); }
  else if (kind === 2){ for (let k = 0; k < 4; k++){ c.beginPath(); c.ellipse(x - 110 + k*72, y - 160, 32, 44, 0, 0, TAU); fo(c, ['#B5543C', '#C9733A', '#A8452C', '#D9814A'][k], 5); box(c, x - 126 + k*72, y - 214, 32, 18, '#8A3B12', 4); } }
  else { for (let k = 0; k < 4; k++) box(c, x - 150 + k*76, y - 230, 64, 110, ['#7048E8', '#E64980', '#15AABF', '#FAB005'][k], 5); }
}
function haveli(c, x, y, w, h, col, t, seed){
  const R = rng(seed);
  box(c, x, y - h, w, h, col, 8);
  c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(x + w - 40, y - h, 40, h);
  // roof parapet
  box(c, x - 14, y - h - 30, w + 28, 34, shade(col, .8), 6);
  // jharokha windows
  for (let r = 0; r < Math.floor(h/220); r++) for (let k = 0; k < Math.floor(w/150); k++){ const wx = x + 40 + k*150, wy = y - h + 70 + r*220;
    c.beginPath(); c.moveTo(wx, wy + 110); c.lineTo(wx, wy + 30); c.quadraticCurveTo(wx + 45, wy - 10, wx + 90, wy + 30); c.lineTo(wx + 90, wy + 110); c.closePath(); fo(c, R() > .5 ? '#2B3A55' : '#3F7A55', 6);
    box(c, wx - 14, wy + 108, 118, 20, shade(col, .75), 5); }
  // laundry line
  if (seed % 2){ ln(c, [[x, y - h*.45], [x + w, y - h*.45 + 30]], 3, OL); for (let k = 0; k < 4; k++){ const px = x + 30 + k*(w - 60)/4, py = y - h*.45 + 8 + k*7; c.save(); c.translate(px, py); c.rotate(Math.sin(t*2 + k + seed)*.08); box(c, -24, 0, 48, 80, ['#E64980', '#FAB005', '#15AABF', '#FFFFFF'][k], 4); c.restore(); } }
}
SET.bazaar = function(c, t, cam, o = {}){
  // sky + far domes
  layer(c, cam, .3, c => {
    sky(c, '#8FD0F0', '#FFE1B0');
    glow(c, 820, 360, 380, 'rgba(255,240,190,.8)');
    cloud(c, (t*18) % 1600 - 300, 260, .9); cloud(c, (t*12 + 800) % 1600 - 300, 420, .7);
    domes(c, 540, 900, 1.05);
  });
  layer(c, cam, .45, c => {
    for (let i = 0; i < 6; i++) NP.bird(c, ((t*120 + i*240) % 1800) - 300, 300 + (i % 3)*70 + Math.sin(t*2 + i)*20, .55, t + i);
    NP.kite(c, 160, 420, .55, t, '#E03131', '#FFE14D', 1); NP.kite(c, 900, 300, .5, t, '#2F9E44', '#FFFFFF', 3); NP.kite(c, 640, 520, .4, t, '#7048E8', '#FFD8A8', 5);
  });
  // havelis
  layer(c, cam, .65, c => {
    haveli(c, -380, 1200, 420, 760, '#E8B4B8', t, 3); haveli(c, 60, 1200, 330, 620, '#F2C14E', t, 4); haveli(c, 700, 1200, 360, 700, '#7FC8C0', t, 5); haveli(c, 1080, 1200, 420, 820, '#E8A07A', t, 7);
    // lanterns / bunting across the street
    ln(c, [[-300, 700], [540, 790], [1400, 690]], 3, OL);
    for (let k = 0; k < 14; k++){ const u = k/13, px = lerp(-300, 1400, u), py = (u < .5 ? lerp(700, 790, u*2) : lerp(790, 690, (u - .5)*2)) + 6; poly(c, [[px - 20, py], [px + 20, py], [px, py + 44 + Math.sin(t*3 + k)*4]], ['#E03131', '#FFE14D', '#2F9E44', '#1C7ED6'][k % 4], 4); }
    // background crowd (real skin tones, everyone with hair), walking slowly
    if (o.crowd !== false) for (let i = 0; i < 9; i++){ const dir = i % 2 ? 1 : -1, x = ((i*170 + dir*t*40) % 1700 + 1700) % 1700 - 300; SET.walker(c, t, x, 1250 + (i % 3)*14, .5, CROWD[i % 8], i, {flip:dir < 0, walk:true, expr:o.fear ? 'scared' : undefined, armL:o.fear ? 'up' : undefined, armR:o.fear ? 'up' : undefined}); }
  });
  // stalls + street
  layer(c, cam, .85, c => {
    box(c, -900, 1250, 2900, 1200, '#D8B07A', 0);
    stall(c, -120, 1420, 0, t); stall(c, 250, 1400, 1, t); stall(c, 830, 1400, 2, t); stall(c, 1200, 1420, 3, t);
    // a resting cow by the stall
    if (o.cow !== false){ c.save(); c.translate(560, 1440); c.beginPath(); c.ellipse(0, -60, 120, 60, 0, 0, TAU); fo(c, '#F4F1E8', 7); c.beginPath(); c.ellipse(130, -90, 42, 50, .3, 0, TAU); fo(c, '#F4F1E8', 6); c.beginPath(); c.moveTo(118, -134); c.lineTo(100, -170); c.lineTo(130, -140); c.closePath(); fo(c, '#C9A26A', 4); c.beginPath(); c.moveTo(150, -132); c.lineTo(168, -168); c.lineTo(160, -128); c.closePath(); fo(c, '#C9A26A', 4); dot(c, 140, -96, 6, OL, 0); c.beginPath(); c.ellipse(150, -66, 18, 12, 0, 0, TAU); fo(c, '#F0A1A8', 4); ln(c, [[-118, -60], [-150, -20 + Math.sin(t*3)*10]], 6, OL); c.fillStyle = '#E8590C'; c.beginPath(); c.arc(120, -50, 10, 0, TAU); c.fill(); c.restore(); }
  });
  layer(c, cam, 1, c => {
    box(c, -900, 1480, 2900, 1200, '#CFA06A', 0);
    c.fillStyle = 'rgba(120,80,40,.18)'; const R = rng(9); for (let i = 0; i < 40; i++){ c.beginPath(); c.ellipse(R()*1600 - 300, 1500 + R()*500, 20 + R()*40, 6 + R()*8, 0, 0, TAU); c.fill(); }
    // marigolds scattered
    for (let i = 0; i < 10; i++){ dot(c, (i*137) % 1200 - 60, 1560 + (i*71) % 300, 12, i % 2 ? '#F59F00' : '#E8590C', 3); }
    if (o.mid) o.mid(c);
    NP.motes(c, t, -100, 900, 1300, 1000, 40, 'rgba(255,230,180,.7)', 8);
  });
  if (o.dust){ c.fillStyle = `rgba(230,190,130,${o.dust})`; c.fillRect(0, 0, W, H); }
};

// ================================================================= MAURICIO'S BACKYARD -> COBRA FARM
// o.night (0..1), o.farm 0 (plain yard) .. 1 (baskets) .. 2 (pens full of cobras), o.bed (charpoy), o.gate (pen gate open 0..1)
SET.yard = function(c, t, cam, o = {}){
  const n = o.night || 0, farm = o.farm || 0;
  layer(c, cam, .25, c => {
    sky(c, n ? '#0B1638' : '#8CCBEB', n ? '#2B3F7A' : '#FFE0A8');
    if (n){ const R = rng(4); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 90; i++){ const x = R()*1500 - 200, y = R()*900 - 200; c.globalAlpha = .5 + .5*Math.sin(t*3 + i); c.beginPath(); c.arc(x, y, 2 + R()*2.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
      glow(c, 800, 280, 300, 'rgba(255,250,220,.5)'); dot(c, 800, 280, 90, '#FFF6D8', 6); dot(c, 770, 260, 18, 'rgba(200,190,160,.6)', 0); dot(c, 830, 310, 12, 'rgba(200,190,160,.6)', 0); }
    else { glow(c, 300, 300, 360, 'rgba(255,240,180,.9)'); cloud(c, (t*16) % 1600 - 300, 300, .8); cloud(c, (t*10 + 700) % 1600 - 300, 480, .6); }
  });
  layer(c, cam, .45, c => {
    // far village: palms + flat roofs + a small temple shikhara
    const col = n ? '#1C2850' : '#9FB98A';
    c.fillStyle = col; c.beginPath(); c.moveTo(-600, 1000); for (let x = -600; x <= 1700; x += 100) c.lineTo(x, 860 + Math.sin(x*.01)*40); c.lineTo(1700, 1300); c.lineTo(-600, 1300); c.closePath(); c.fill();
    for (const [x, h] of [[-80, 160], [120, 120], [700, 140], [940, 170]]) box(c, x, 980 - h, 200, h, n ? '#2A3866' : '#D9B98A', 6);
    c.beginPath(); c.moveTo(400, 980); c.lineTo(440, 760); c.quadraticCurveTo(470, 700, 500, 760); c.lineTo(540, 980); c.closePath(); fo(c, n ? '#2A3866' : '#E8C49A', 6); ln(c, [[470, 712], [470, 670]], 5, OL); poly(c, [[470, 670], [510, 682], [470, 694]], '#E8590C', 3);
    for (const x of [-160, 280, 620, 1180]){ ln(c, [[x, 1000], [x + 20, 760]], 22, OL); ln(c, [[x, 1000], [x + 20, 760]], 12, n ? '#3A2A40' : '#8A5A2B'); for (let k = 0; k < 6; k++){ const a = -Math.PI/2 + (k - 2.5)*.5 + Math.sin(t*1.5 + k + x)*.06; c.save(); c.translate(x + 20, 760); c.rotate(a + Math.PI/2); c.beginPath(); c.ellipse(0, -70, 18, 80, 0, 0, TAU); fo(c, n ? '#1E3A3A' : '#3E8E4E', 5); c.restore(); } }
    if (!n) for (let i = 0; i < 4; i++) NP.bird(c, ((t*100 + i*300) % 1700) - 300, 420 + i*40, .5, t + i);
    if (!n) NP.kite(c, 900, 520, .45, t, '#FFE14D', '#E03131', 7);
  });
  // mud wall + hut + neem tree
  layer(c, cam, .7, c => {
    const wcol = n ? '#4A3A50' : '#C98F5A';
    box(c, -700, 1010, 2600, 300, wcol, 8);
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 4; for (let r = 0; r < 4; r++) for (let x = -700 + (r % 2)*60; x < 1900; x += 120) c.strokeRect(x, 1010 + r*75, 120, 75);
    // hut with thatched roof (left)
    box(c, -140, 760, 440, 420, n ? '#5A4458' : '#D9A06A', 8); box(c, 40, 930, 110, 250, '#3A2416', 6);
    c.beginPath(); c.moveTo(-200, 790); c.lineTo(80, 560); c.lineTo(360, 790); c.closePath(); fo(c, n ? '#5A4A30' : '#C9A24E', 8);
    c.strokeStyle = n ? '#3A3020' : '#9C7A2E'; c.lineWidth = 4; for (let k = 0; k < 14; k++){ c.beginPath(); c.moveTo(-180 + k*38, 790); c.lineTo(80, 580); c.stroke(); }
    if (n){ glow(c, 95, 1010, 150, 'rgba(255,190,90,.5)'); }
    // neem tree (right)
    ln(c, [[960, 1150], [930, 700], [880, 560]], 40, OL); ln(c, [[960, 1150], [930, 700], [880, 560]], 26, n ? '#3A2A30' : '#6B4423');
    for (const [x, y, r] of [[860, 520, 150], [1010, 560, 130], [760, 600, 110], [930, 420, 130]]){ c.save(); c.translate(x + Math.sin(t*1.2 + x)*5, y); dot(c, 0, 0, r, n ? '#1E3A34' : '#4C9F50', 8); c.fillStyle = n ? 'rgba(80,120,110,.3)' : 'rgba(170,220,120,.45)'; c.beginPath(); c.arc(-r*.3, -r*.3, r*.5, 0, TAU); c.fill(); c.restore(); }
    // clay pots on the wall
    for (const x of [430, 520]){ c.beginPath(); c.ellipse(x, 985, 38, 30, 0, 0, TAU); fo(c, '#B5543C', 5); }
    // washing line
    ln(c, [[300, 840], [880, 870]], 3, OL); for (let k = 0; k < 4; k++){ c.save(); c.translate(360 + k*130, 846 + k*6); c.rotate(Math.sin(t*2 + k)*.08); box(c, -30, 0, 60, 90, ['#E64980', '#FAB005', '#15AABF', '#F4F1E8'][k], 4); c.restore(); }
  });
  // ground + farm
  layer(c, cam, 1, c => {
    box(c, -900, 1250, 2900, 1300, n ? '#3A2E3E' : '#C8995F', 0);
    c.fillStyle = n ? 'rgba(0,0,0,.18)' : 'rgba(120,80,40,.18)'; const R = rng(2); for (let i = 0; i < 40; i++){ c.beginPath(); c.ellipse(R()*1700 - 300, 1270 + R()*700, 22 + R()*30, 6 + R()*6, 0, 0, TAU); c.fill(); }
    // straw bits
    c.strokeStyle = n ? '#6A5A40' : '#E8C878'; c.lineWidth = 4; for (let i = 0; i < 30; i++){ const x = R()*1500 - 200, y = 1300 + R()*600; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 24, y - 6); c.stroke(); }
    if (o.bed){ // charpoy (rope bed)
      const bx = o.bedX ?? 540, by = o.bedY ?? 1560;
      for (const dx of [-300, 300]) for (const dz of [0, -90]) ln(c, [[bx + dx + dz*.3, by + dz], [bx + dx + dz*.3, by + dz + 120]], 16, '#5A3A1E');
      c.beginPath(); c.moveTo(bx - 320, by); c.lineTo(bx + 320, by); c.lineTo(bx + 290, by - 90); c.lineTo(bx - 350, by - 90); c.closePath(); fo(c, '#C9A26A', 8);
      c.strokeStyle = '#8A6A3A'; c.lineWidth = 3; for (let k = -300; k < 320; k += 26){ c.beginPath(); c.moveTo(bx + k, by); c.lineTo(bx + k - 30, by - 90); c.stroke(); }
    }
    if (farm > 0) SET.farm(c, t, farm, o);
    if (o.mid) o.mid(c);
    if (n){ // fireflies + lantern
      const R2 = rng(6); for (let i = 0; i < 16; i++){ const x = R2()*1100 + Math.sin(t*.8 + i)*60, y = 700 + R2()*900 + Math.cos(t*.9 + i)*40; const a = .4 + .6*Math.abs(Math.sin(t*3 + i)); glow(c, x, y, 26, `rgba(220,255,120,${.6*a})`); dot(c, x, y, 4, '#F4FFB0', 0); }
    }
  });
  if (o.lantern){ const [lx, ly] = o.lantern; layer(c, cam, 1, c => { glow(c, lx, ly, 420, 'rgba(255,190,90,.35)'); ln(c, [[lx, ly - 70], [lx, ly - 110]], 5, OL); box(c, lx - 34, ly - 70, 68, 100, 'rgba(255,214,120,.95)', 6); box(c, lx - 40, ly - 80, 80, 16, '#5A3A1E', 5); box(c, lx - 40, ly + 28, 80, 16, '#5A3A1E', 5); }); }
  if (n) { c.fillStyle = `rgba(8,12,40,${.18*n})`; c.fillRect(0, 0, W, H); }
};
// baskets and bamboo pens full of swaying cobras. level 1 = baskets, 2 = pens + a sign
SET.farm = function(c, t, level, o = {}){
  const b = clamp(level), p = clamp(level - 1);
  // pens (back) with many cobras
  if (p > 0){
    for (const [px, py, w] of [[-60, 1340, 520], [560, 1320, 560]]){
      // cobras inside, rows
      const R = rng(px + 9); const n = Math.round(9*p);
      for (let i = 0; i < n; i++){ const cx = px + 40 + R()*(w - 80), cy = py + 30 + R()*40; CE.cobra(c, cx, cy, .2 + R()*.06, {t:t + i, view:R() > .5 ? 'front' : 'back', ph:i*1.3, sway:16, glow:o.night ? .8 : 0}); }
      // bamboo fence
      for (let x = px; x <= px + w; x += 46){ ln(c, [[x, py + 90], [x, py - 80]], 16, OL); ln(c, [[x, py + 90], [x, py - 80]], 9, o.night ? '#7A6A40' : '#C9B060'); }
      for (const yy of [py - 40, py + 40]){ ln(c, [[px - 10, yy], [px + w + 10, yy]], 14, OL); ln(c, [[px - 10, yy], [px + w + 10, yy]], 7, o.night ? '#8A7A48' : '#D9C070'); }
    }
    if (o.sign !== false){ c.save(); c.translate(820, 1160); c.rotate(-.04); ln(c, [[-140, 0], [-140, 200]], 14, OL); ln(c, [[140, 0], [140, 200]], 14, OL); box(c, -220, -110, 440, 150, '#F4E3B5', 8); text(c, "MAURICIO'S", 0, -70, 44, {font:FONT_T, weight:400, color:'#7A1E12'}); text(c, 'COBRA FARM', 0, -10, 62, {font:FONT_T, weight:400, color:'#C92A2A'}); c.restore(); }
  }
  // baskets in front, cobras peeking out
  if (b > 0){
    const spots = [[80, 1720, 1], [330, 1690, .9], [600, 1740, 1.05], [860, 1700, .95], [210, 1880, 1.1], [740, 1900, 1.1]];
    const nb = Math.max(1, Math.round(spots.length*b));
    spots.slice(0, nb).forEach(([x, y, s], i) => {
      CE.basket(c, x, y, s*.85, {lid:.5 + .5*Math.sin(t*2 + i)*.3 + .3, inside:cc => {
        cc.save(); cc.beginPath(); cc.rect(-200, -900, 400, 760); cc.clip(); CE.cobra(cc, 0, -40, .34, {t:t + i, rise:.75 + .1*Math.sin(t + i), view:i % 2 ? 'back' : 'front', ph:i, sway:14, glow:o.night ? .8 : 0}); cc.restore(); }});
    });
  }
};

// ================================================================= HANOI, 1902
function shophouse(c, x, y, w, h, col, t, seed){
  box(c, x, y - h, w, h, col, 8);
  c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x + w - 34, y - h, 34, h);
  // red tile roof
  c.beginPath(); c.moveTo(x - 24, y - h); c.lineTo(x + 20, y - h - 70); c.lineTo(x + w - 20, y - h - 70); c.lineTo(x + w + 24, y - h); c.closePath(); fo(c, '#B5462C', 7);
  c.strokeStyle = 'rgba(80,20,10,.4)'; c.lineWidth = 4; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(x - 10 + k*8, y - h - 20 - k*20); c.lineTo(x + w + 10 - k*8, y - h - 20 - k*20); c.stroke(); }
  // tall windows with green shutters + iron balcony
  const nw = Math.max(1, Math.floor(w/130));
  for (let k = 0; k < nw; k++){ const wx = x + (w - nw*130)/2 + 20 + k*130, wy = y - h + 60;
    box(c, wx, wy, 90, 170, '#2B3A55', 6); box(c, wx - 26, wy, 26, 170, '#3F8A5A', 5); box(c, wx + 90, wy, 26, 170, '#3F8A5A', 5);
    c.beginPath(); c.moveTo(wx - 4, wy); c.quadraticCurveTo(wx + 45, wy - 40, wx + 94, wy); c.closePath(); fo(c, shade(col, .85), 5); }
  box(c, x + 10, y - h + 210, w - 20, 14, '#2A2A2A', 4); for (let xx = x + 20; xx < x + w - 10; xx += 20) ln(c, [[xx, y - h + 224], [xx, y - h + 290]], 4, '#2A2A2A'); box(c, x + 10, y - h + 286, w - 20, 10, '#2A2A2A', 3);
  // ground floor shop with sign + awning
  box(c, x + 30, y - 260, w - 60, 260, '#3A2A20', 6);
  box(c, x + 24, y - 330, w - 48, 60, ['#C92A2A', '#1E2A5A', '#2F7D55'][seed % 3], 6);
  text(c, ['TAILLEUR', 'CAFÉ', 'RIZ'][seed % 3], x + w/2, y - 298, 40, {font:FONT_T, weight:400, color:'#FFE9A8'});
  c.beginPath(); c.moveTo(x + 10, y - 260); c.lineTo(x + w - 10, y - 260); c.lineTo(x + w + 20, y - 190); c.lineTo(x - 20, y - 190); c.closePath(); fo(c, seed % 2 ? '#E8DCC0' : '#F2C14E', 6);
}
SET.hanoi = function(c, t, cam, o = {}){
  const n = o.night || 0;
  layer(c, cam, .3, c => {
    sky(c, '#9FD3EE', '#FDE6C0'); glow(c, 260, 400, 340, 'rgba(255,240,190,.8)');
    cloud(c, (t*14) % 1600 - 300, 300, .8); cloud(c, (t*9 + 700) % 1600 - 300, 460, .6);
    // a cathedral's twin towers in the distance
    for (const sx of [-1, 1]){ box(c, 540 + sx*90 - 50, 520, 100, 420, '#B8B0A2', 6); c.beginPath(); c.moveTo(540 + sx*90 - 56, 520); c.lineTo(540 + sx*90, 440); c.lineTo(540 + sx*90 + 56, 520); c.closePath(); fo(c, '#8E8678', 6); dot(c, 540 + sx*90, 600, 22, '#2B3A55', 4); }
    box(c, 490, 620, 100, 320, '#B8B0A2', 6); ln(c, [[540, 640], [540, 700]], 6, OL); ln(c, [[520, 664], [560, 664]], 6, OL);
  });
  layer(c, cam, .6, c => {
    shophouse(c, -320, 1240, 400, 680, '#F2C14E', t, 0); shophouse(c, 90, 1240, 330, 600, '#E8DCC0', t, 1); shophouse(c, 430, 1240, 300, 720, '#F2B880', t, 2); shophouse(c, 740, 1240, 380, 640, '#F2D06E', t, 3);
    // French tricolour from a balcony
    c.save(); c.translate(150, 760); ln(c, [[0, 0], [130, -90]], 8, OL); c.rotate(-.6); for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(130 + k*40, -10); c.lineTo(170 + k*40, -10 + Math.sin(t*3 + k)*6); c.lineTo(170 + k*40, 90 + Math.sin(t*3 + k)*6); c.lineTo(130 + k*40, 90); c.closePath(); fo(c, ['#1E3A8A', '#FFFFFF', '#C8102E'][k], 4); } c.restore();
    // red lanterns strung across
    ln(c, [[-300, 760], [540, 850], [1400, 760]], 3, OL);
    for (let k = 0; k < 9; k++){ const u = k/8, px = lerp(-200, 1300, u), py = (u < .5 ? lerp(770, 845, u*2) : lerp(845, 770, (u - .5)*2)) + 40, sw = Math.sin(t*2 + k)*.08; c.save(); c.translate(px, py); c.rotate(sw); c.beginPath(); c.ellipse(0, 30, 30, 38, 0, 0, TAU); fo(c, '#E03131', 5); box(c, -14, -12, 28, 10, '#E8B931', 3); ln(c, [[0, 68], [0, 92]], 4, '#E8B931'); glow(c, 0, 30, 70, 'rgba(255,120,80,.25)'); c.restore(); }
    // tamarind tree canopy at the right edge
    for (const [x, y, r] of [[1050, 700, 170], [930, 620, 120], [1100, 520, 140]]){ c.save(); c.translate(x + Math.sin(t*1.1 + x)*4, y); dot(c, 0, 0, r, '#3E8E4E', 8); c.fillStyle = 'rgba(170,220,120,.45)'; c.beginPath(); c.arc(-r*.3, -r*.3, r*.5, 0, TAU); c.fill(); c.restore(); }
    // crowd in non la hats + a rickshaw going by
    if (o.crowd !== false){ const who = [CE.HN.tuan, CE.HN.lan, CE.HN.minh];
      for (let i = 0; i < 7; i++){ const dir = i % 2 ? 1 : -1, x = ((i*210 + dir*t*45) % 1700 + 1700) % 1700 - 300; SET.walker(c, t, x, 1290 + (i % 2)*14, .5, who[i % 3], i, {flip:dir < 0, walk:true}); } }
    const rx = ((t*120) % 1900) - 400; c.save(); c.translate(rx, 1330);
    dot(c, 0, -40, 60, null, 8); ln(c, [[-60, -40], [60, -40]], 4, OL); ln(c, [[0, -100], [0, 20]], 4, OL); c.beginPath(); c.moveTo(-90, -120); c.lineTo(60, -120); c.lineTo(40, -230); c.quadraticCurveTo(-60, -260, -90, -120); c.closePath(); fo(c, '#1E1E24', 7); box(c, -100, -120, 170, 50, '#8A1E12', 6); ln(c, [[60, -100], [230, -80]], 8, OL); c.restore();
    SET.walker(c, t, rx + 260, 1340, .48, CE.HN.minh, 9, {walk:true, flip:false});
  });
  layer(c, cam, 1, c => {
    box(c, -900, 1330, 2900, 1300, '#9A8C7A', 0);
    c.strokeStyle = 'rgba(40,30,20,.22)'; c.lineWidth = 4; for (let r = 0; r < 14; r++){ const y = 1350 + r*48; for (let x = -400 + (r % 2)*40; x < 1500; x += 80){ c.beginPath(); c.roundRect(x, y, 74, 42, 10); c.stroke(); } }
    if (o.mid) o.mid(c);
    NP.motes(c, t, -100, 900, 1300, 1000, 28, 'rgba(255,240,200,.6)', 4);
  });
  if (n){ c.fillStyle = `rgba(8,12,40,${.25*n})`; c.fillRect(0, 0, W, H); }
};
})();
