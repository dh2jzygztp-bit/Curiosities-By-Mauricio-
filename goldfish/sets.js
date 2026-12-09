'use strict';
// =====================================================================
//  GOLDFISH — 2.5D sets, each drawn in parallax layers (NP.layer). No blur.
//  Every set keeps something alive: clouds, birds, ducks, dragonflies, a frog,
//  reeds, ripples and glints, swaying plants, bubbles, a sleeping cat, joggers.
//    lake    — the lake with the wooden dock (summer / golden / seasons time-lapse /
//              green soup / frozen); o.dock, o.green, o.ice, o.seasonK, o.gold
//    under   — under the lake (light rays, plants, rocks, minnows); o.murk, o.mud, o.ice, o.dark
//    room    — the girl's bedroom (window onto the lake, shelf for the bowl, cat)
//    store   — the pet store (wall of aquariums, counter, parakeet, puppy)
//    park    — a Minnesota city park pond (skyline, water tower, joggers, geese)
//    paper   — Comandante paper backdrop with slow rays, for graphics
//  GF.boat draws Mauricio's red rowboat (back half / front half, so he sits inside).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade, P} = NP;
const L = (c, cam, f, fn) => NP.layer(c, cam, f, fn);
const SET = NP.SET = {};
const GF = window.GF;
const mix = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255]; const A = ch(pa), B = ch(pb);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
GF.mix = mix;

// ---------------------------------------------------------------- shared bits
function cloud(c, x, y, s, col = '#FFFFFF', ol = 'rgba(120,150,190,.5)'){
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = ol; c.lineWidth = 6;
  c.beginPath(); for (const [dx, dy, r] of [[0, 0, 60], [64, -30, 74], [146, -6, 62], [80, 20, 64], [-50, 18, 44]]){ c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); } c.fill(); c.stroke(); c.fill(); c.restore();
}
function clouds(c, t, list, col, ol){ for (const [x, y, s, sp] of list){ const xx = ((x + t*sp) % 2600 + 2600) % 2600 - 800; cloud(c, xx, y, s, col, ol); } }
SET.cloud = cloud;
// season palette: k in [0,4): 0 summer, 1 autumn, 2 winter, 3 spring
function leafCol(k){ k = ((k % 4) + 4) % 4; const C = ['#3E8E41', '#E8590C', '#E9EEF2', '#69DB7C']; const i = Math.floor(k), f = k - i; return mix(C[i], C[(i + 1) % 4], ease(f)); }
function pine(c, x, y, s, col, snow = 0){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -12, -40, 24, 50, '#6B4423', 5, 2);
  for (let i = 0; i < 3; i++){ const w = 110 - i*26, yy = -40 - i*70; poly(c, [[-w, yy], [0, yy - 130], [w, yy]], col, 6);
    if (snow > 0){ c.save(); c.globalAlpha = snow; poly(c, [[-w*.45, yy - 72], [0, yy - 130], [w*.45, yy - 72], [w*.2, yy - 62], [0, yy - 76], [-w*.2, yy - 62]], '#FFFFFF', 4); c.restore(); } }
  c.restore();
}
function roundTree(c, x, y, s, col, t, snow = 0, bare = 0){
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t*1.1 + x*.01)*4;
  poly(c, [[-16, 0], [-10, -170], [10, -170], [18, 0]], '#7A4E2D', 6);
  line(c, [[0, -120], [-50, -190]], 12, OL); line(c, [[0, -120], [-50, -190]], 6, '#7A4E2D'); line(c, [[0, -140], [46, -210]], 12, OL); line(c, [[0, -140], [46, -210]], 6, '#7A4E2D');
  if (bare < 1){ c.globalAlpha *= 1 - bare; c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath();
    for (const [dx, dy, r] of [[0, -250, 110], [-90, -200, 80], [90, -200, 84], [-50, -300, 80], [55, -300, 84]]){ c.moveTo(dx + sw + r, dy); c.arc(dx + sw, dy, r, 0, TAU); }
    c.fill(); c.stroke(); c.fill();
    c.fillStyle = shade(col, 1.2); for (const [dx, dy, r] of [[-30, -290, 30], [60, -240, 24]]){ c.beginPath(); c.arc(dx + sw, dy, r, 0, TAU); c.fill(); }
    c.globalAlpha = 1; }
  if (snow > 0){ c.save(); c.globalAlpha = snow; c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(-50, -194, 30, 10, -.5, 0, TAU); c.ellipse(46, -214, 26, 9, .5, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}
function duck(c, x, y, s, t, col = '#F8F9FA', head = '#2F9E44'){
  const bob = Math.sin(t*3 + x*.02)*4; c.save(); c.translate(x, y + bob); c.scale(s, s);
  c.beginPath(); c.ellipse(0, 0, 60, 30, 0, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  poly(c, [[-56, -6], [-84, -26], [-60, 8]], col, 5);
  dot(c, 44, -36, 24, head, 6); poly(c, [[64, -40], [90, -34], [64, -28]], '#FFA94D', 4); dot(c, 50, -42, 5, OL, 0);
  c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-60, 24, 120, 5);
  c.restore();
}
function dragonfly(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  const f = Math.sin(t*60)*.5; c.fillStyle = 'rgba(210,240,255,.7)'; c.strokeStyle = OL; c.lineWidth = 3;
  for (const sx of [-1, 1]) for (const dy of [-6, 8]){ c.save(); c.rotate(sx*(.2 + f*.3)); c.beginPath(); c.ellipse(sx*0, dy, 50, 10, sx*.1, 0, TAU); c.restore(); c.fill(); c.stroke(); }
  line(c, [[-60, 0], [30, 0]], 12, OL); line(c, [[-60, 0], [30, 0]], 6, '#1C7ED6'); dot(c, 36, 0, 12, '#1C7ED6', 4);
  c.restore();
}
function reeds(c, x, y, s, t, n = 7, seed = 3){
  const R = rng(seed); c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < n; i++){ const bx = (i - n/2)*34 + R()*12, h = 380 + R()*260, sw = Math.sin(t*1.6 + i*.7)*24;
    c.beginPath(); c.moveTo(bx, 40); c.quadraticCurveTo(bx + sw*.4, -h*.5, bx + sw, -h); c.lineWidth = 15; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#5C940D'; c.stroke();
    if (i % 2 === 0){ c.save(); c.translate(bx + sw*.92, -h*.86); c.rotate(sw*.012); c.beginPath(); c.roundRect(-16, -60, 32, 110, 16); c.fillStyle = '#7A4E2D'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); }
    else { c.beginPath(); c.moveTo(bx, 40); c.quadraticCurveTo(bx - 40 + sw*.3, -h*.35, bx - 90 + sw*.6, -h*.55); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#74B816'; c.stroke(); }
  }
  c.restore();
}
function lily(c, x, y, s, t, flower){
  c.save(); c.translate(x, y + Math.sin(t*1.5 + x)*3); c.scale(s, s*.42);
  c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 80, .25, TAU - .25); c.closePath(); c.fillStyle = '#51A34F'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 60, 1, 3); c.stroke();
  c.restore();
  if (flower){ c.save(); c.translate(x - 10, y - 14); c.scale(s, s); for (let i = 0; i < 6; i++){ c.save(); c.rotate(-Math.PI/2 + (i - 2.5)*.35); c.beginPath(); c.ellipse(0, -22, 12, 26, 0, 0, TAU); c.fillStyle = '#FFC9DE'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); } dot(c, 0, -6, 9, '#FFD43B', 3); c.restore(); }
}
function frog(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); const br = 1 + Math.sin(t*4)*.04, blink = (t % 3.3) > 3.15;
  c.beginPath(); c.ellipse(0, 0, 52*br, 34, 0, 0, TAU); c.fillStyle = '#69DB7C'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  for (const sx of [-1, 1]){ dot(c, sx*24, -34, 18, '#69DB7C', 6); if (blink) line(c, [[sx*24 - 10, -34], [sx*24 + 10, -34]], 5); else { dot(c, sx*24, -36, 10, '#FFFFFF', 0); dot(c, sx*24 + 2, -35, 6, OL, 0); } }
  c.beginPath(); c.arc(0, -6, 24, .3, Math.PI - .3); c.lineWidth = 5; c.stroke();
  c.beginPath(); c.ellipse(0, 10, 22*(1 + Math.max(0, Math.sin(t*3))*.6), 12*(1 + Math.max(0, Math.sin(t*3))*.6), 0, 0, TAU); c.fillStyle = '#D3F9D8'; c.fill(); c.lineWidth = 3; c.stroke();
  c.restore();
}
function glints(c, t, x0, y0, w, h, n, seed = 5, a = 1){
  const R = rng(seed); c.save(); c.fillStyle = '#FFFFFF';
  for (let i = 0; i < n; i++){ const gx = x0 + R()*w, gy = y0 + R()*h, ph = Math.sin(t*3 + i*1.7), sz = 4 + R()*10;
    if (ph < .2) continue; c.globalAlpha = a*ph; c.beginPath(); c.ellipse(gx + Math.sin(t + i)*10, gy, sz*2.4*(gy/1500 + .5), sz*.5, 0, 0, TAU); c.fill(); }
  c.restore();
}
function waterLines(c, t, x0, y0, w, h, n, col, seed = 2, sp = 30){
  const R = rng(seed); c.save(); c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const yy = y0 + R()*h, k = (yy - y0)/h, len = 40 + R()*120*(.4 + k), xx = x0 + ((R()*w + t*sp*(R() < .5 ? 1 : -1)) % w + w) % w;
    c.lineWidth = 3 + k*5; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + len/2, yy - 4 - k*4, xx + len, yy); c.stroke(); }
  c.restore();
}
function snowfall(c, t, x0, y0, w, h, n, seed = 4, sz = 1){
  const R = rng(seed); c.fillStyle = '#FFFFFF';
  for (let i = 0; i < n; i++){ const sp = 60 + R()*120, px = x0 + ((R()*w + t*30 + Math.sin(t*1.3 + i)*30) % w + w) % w, py = y0 + ((R()*h + t*sp) % h), r = (3 + R()*5)*sz;
    c.globalAlpha = .7 + R()*.3; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}
function birds(c, t, n, y, sp = 70, seed = 1){ for (let i = 0; i < n; i++){ const x = ((t*sp + i*560 + seed*300) % 2600) - 700; NP.bird(c, x, y + i*44 + Math.sin(t*2 + i)*14, .3, t + i, '#3B3F4A'); } }
function cabin(c, x, y, s, t, snow = 0){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -110, -150, 220, 150, '#8C5A3C', 6, 2); for (let i = 1; i < 5; i++) line(c, [[-110, -150 + i*30], [110, -150 + i*30]], 3, 'rgba(0,0,0,.25)');
  poly(c, [[-140, -146], [0, -250], [140, -146]], '#B5543C', 6); if (snow > 0){ c.save(); c.globalAlpha = snow; poly(c, [[-140, -146], [0, -250], [140, -146], [110, -160], [0, -234], [-110, -160]], '#FFFFFF', 4); c.restore(); }
  box(c, 60, -270, 34, 70, '#6B4423', 5, 2); box(c, -60, -110, 50, 50, '#FFE8A3', 5, 4); box(c, 10, -90, 44, 90, '#5A3A22', 5, 3);
  P.smokePuffs(c, 77, -280, t, .8);
  c.restore();
}
P.smokePuffs = function(c, x, y, t, s = 1){ for (let i = 0; i < 4; i++){ const ph = (t*.35 + i/4) % 1; c.globalAlpha = (1 - ph)*.7; dot(c, x + Math.sin(ph*5 + i)*20*s + ph*60*s, y - ph*180*s, (14 + ph*30)*s, '#E9ECEF', 4); } c.globalAlpha = 1; };
function sailboat(c, x, y, s, t){
  c.save(); c.translate(x, y + Math.sin(t*2)*3); c.scale(s, s); c.rotate(Math.sin(t*1.5)*.03);
  poly(c, [[-90, 0], [90, 0], [64, 34], [-64, 34]], '#F8F9FA', 6); line(c, [[0, 0], [0, -200]], 8);
  poly(c, [[6, -190], [6, -14], [100, -14]], '#FFFFFF', 6); poly(c, [[-6, -170], [-6, -14], [-80, -14]], '#FF6B6B', 6);
  c.restore();
}

// ---------------------------------------------------------------- THE LAKE (side view of the dock; horizon ~ y 880)
// o: dock (true), seasonK (0 summer, 1 autumn, 2 winter, 3 spring), green 0..1, ice 0..1, gold (golden hour), boatFar, ducks, frog, wake [x,y,k]
SET.lake = function(c, t, cam, o = {}){
  const sk = o.seasonK || 0, wint = Math.max(o.ice || 0, clamp(1 - Math.abs((((sk % 4) + 4) % 4) - 2)*1.6)), gold = o.gold || 0, green = o.green || 0;
  const leaf = leafCol(sk), bare = clamp(1 - Math.abs((((sk % 4) + 4) % 4) - 2)*1.2);
  // sky
  L(c, cam, .06, c => {
    const top = mix(mix('#4FA3E0', '#7C93B8', wint), '#FF9F5A', gold*.7), bot = mix(mix('#CDEBFF', '#E3E9F0', wint), '#FFE3A3', gold);
    fillAll(c, grad(c, 0, -900, 0, 950, [[0, top], [1, bot]]));
    const sx = 820, sy = 300 + gold*220; glow(c, sx, sy, 380, gold ? 'rgba(255,200,120,.75)' : 'rgba(255,250,220,.7)'); dot(c, sx, sy, 78, gold ? '#FFD08A' : '#FFF6C9', 6);
    clouds(c, t, [[0, 210, 1.1, 14], [900, 120, 1.4, 9], [1700, 330, .9, 18], [500, 420, .7, 12]], wint ? '#F1F3F5' : '#FFFFFF');
  });
  // far mountains
  L(c, cam, .14, c => {
    const mc = mix(mix('#7C8DB5', '#9AA5BE', wint), '#B07A8E', gold*.6);
    poly(c, [[-900, 900], [-500, 560], [-260, 700], [80, 470], [360, 690], [640, 520], [980, 720], [1300, 540], [1700, 760], [2100, 600], [2100, 900]], mc, 6);
    for (const [x, y] of [[80, 470], [640, 520], [1300, 540], [-500, 560]]) poly(c, [[x - 60, y + 60], [x, y], [x + 60, y + 60], [x + 26, y + 46], [x, y + 66], [x - 26, y + 46]], '#FFFFFF', 4);
    birds(c, t, 3, 380, 80, 2);
  });
  // far shore: pine forest + cabin
  L(c, cam, .26, c => {
    const fc = mix(mix('#2F6B3E', '#5E7C6A', wint*.6), '#5E5040', gold*.3);
    c.fillStyle = mix(fc, '#7AA77E', .25); c.fillRect(-1000, 860, 3200, 60);
    for (let i = 0; i < 26; i++){ const R = rng(i + 4); pine(c, -900 + i*120 + R()*40, 880 + R()*20, .55 + R()*.25, i % 3 ? fc : shade(fc, 1.15), wint); }
    if (!o.noCabin) cabin(c, 980, 890, .55, t, wint);
    // far shore line + a tiny fisherman
    c.fillStyle = mix('#C9B27C', '#F1F3F5', wint); c.fillRect(-1000, 900, 3200, 18); line(c, [[-1000, 918], [2200, 918]], 5);
    if (!o.noFar){ CAST.ball(c, 'man2', 330, 912, .16, {t, expr:'happy', armR:[1.9, -.4, 'fist']}); line(c, [[352, 852], [430, 790], [470, 918]], 2, OL); }
  });
  // water (far)
  L(c, cam, .38, c => {
    const wc1 = mix(mix(mix('#3D8FD1', '#9FB8C9', wint), '#7CB518', green), '#C77D58', gold*.4), wc2 = mix(mix(mix('#1E6BAA', '#B9CCD8', wint), '#5C8A12', green), '#7A5070', gold*.3);
    c.fillStyle = grad(c, 0, 918, 0, 2600, [[0, wc1], [1, wc2]]); c.fillRect(-1200, 918, 3600, 2600);
    // reflections of the far trees (wavy stripes)
    c.save(); c.globalAlpha = .25*(1 - (o.ice || 0)); for (let i = 0; i < 30; i++){ const xx = -900 + i*110, ww = 40 + (i % 3)*20; c.fillStyle = '#1B4D2E'; c.beginPath(); for (let k = 0; k < 8; k++){ const yy = 930 + k*16; c.rect(xx + Math.sin(t*2 + k + i)*6, yy, ww - k*4, 8); } c.fill(); } c.restore();
    if (!o.ice) { waterLines(c, t, -900, 930, 2900, 260, 46, 'rgba(255,255,255,.55)', 4, 20); glints(c, t, -600, 940, 2300, 240, 40, 3, gold ? 1 : .8); }
    if (o.ducks !== false && !o.ice){ const dx = ((t*40) % 2600) - 900; duck(c, dx, 1050, .5, t); for (let i = 1; i < 4; i++) duck(c, dx - i*70, 1060, .28, t + i, '#FFE066', '#FCC419'); }
    if (o.sail !== false && !o.ice) sailboat(c, ((t*25 + 1300) % 2800) - 900, 1000, .5, t);
  });
  // water (near)
  L(c, cam, .66, c => {
    if (!o.ice){ waterLines(c, t, -900, 1150, 2900, 1300, 70, green > .3 ? 'rgba(200,255,120,.5)' : 'rgba(255,255,255,.55)', 7, 34); glints(c, t, -600, 1150, 2300, 900, 50, 9, gold ? 1 : .9); }
    if (green > 0){ const R = rng(11); c.save(); c.globalAlpha = green; for (let i = 0; i < 40; i++){ c.fillStyle = i % 2 ? '#94D82D' : '#6A9C1A'; c.beginPath(); c.ellipse(-700 + R()*2600, 1180 + R()*1200, 30 + R()*90, 10 + R()*24, 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 14; i++){ const ph = (t*.8 + R()) % 1; c.globalAlpha = green*(1 - ph); dot(c, -500 + R()*2100, 1250 + R()*1000, 8 + ph*14, null, 0); c.strokeStyle = '#D8F5A2'; c.lineWidth = 4; c.beginPath(); c.arc(-500 + R()*2100, 1250 + R()*1000, 6 + ph*12, 0, TAU); c.stroke(); } c.restore(); }
    if (!o.ice){ lily(c, 120, 1330, 1, t, true); lily(c, 260, 1400, .8, t); lily(c, 940, 1290, .9, t, false); lily(c, 1020, 1420, .7, t, true); if (o.frog !== false) frog(c, 940, 1270, .7, t); }
    if (o.ice){ // frozen sheet with cracks + snow drifts
      c.save(); c.globalAlpha = o.ice; c.fillStyle = grad(c, 0, 920, 0, 2400, [[0, '#E7F5FF'], [1, '#B8DCF2']]); c.fillRect(-1200, 918, 3600, 2600);
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; const R = rng(21); for (let i = 0; i < 14; i++){ const x0 = -600 + R()*2200, y0 = 980 + R()*1200; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + 80 + R()*120, y0 + 20 + R()*40); c.lineTo(x0 + 160 + R()*160, y0 - 10 + R()*30); c.stroke(); }
      c.strokeStyle = 'rgba(80,140,190,.45)'; c.lineWidth = 4; for (let i = 0; i < 10; i++){ const x0 = -600 + R()*2200, y0 = 1000 + R()*1200; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + 60 + R()*100, y0 + 30); c.lineTo(x0 + 90, y0 + 90); c.stroke(); }
      c.restore(); }
    if (o.wake){ const [wx, wy, wk] = o.wake; P.ripples(c, wx, wy, 1, wk, 3); }
    if (o.mid) o.mid(c);
  });
  // dragonflies + foreground: dock, reeds, bank
  L(c, cam, 1, c => {
    if (!o.ice && o.flies !== false){ dragonfly(c, 300 + Math.sin(t*1.3)*160, 1180 + Math.sin(t*2.7)*60, .7, t); dragonfly(c, 860 + Math.cos(t*1.1)*120, 1100 + Math.sin(t*2.1)*50, .55, t + 2); }
    if (o.dock !== false){
      const dx1 = o.dockX ?? 640, dy = 1600;
      // posts in the water (with ripples)
      for (const px of [dx1 - 40, dx1 - 300, dx1 - 560, dx1 - 820]){ box(c, px - 22, dy, 44, 520, '#6B4423', 7, 4); if (!o.ice) P.ripples(c, px, dy + 330, .35, (t*.6 + px*.001) % 1, 2); }
      // deck (side view) with plank seams
      box(c, -1200, dy - 50, dx1 + 1230, 56, '#B07945', 8, 4); box(c, -1200, dy + 6, dx1 + 1230, 30, '#8C5A30', 7, 2);
      for (let x = dx1 - 60; x > -1200; x -= 110) line(c, [[x, dy - 48], [x, dy + 4]], 4, 'rgba(60,30,10,.5)');
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-1200, dy - 46, dx1 + 1230, 8);
      if (wint) { c.save(); c.globalAlpha = wint; c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-1200, dy - 74, dx1 + 1230, 30, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); }
      // a bollard + coiled rope at the end
      box(c, dx1 - 60, dy - 110, 40, 64, '#6B4423', 6, 6); c.beginPath(); c.ellipse(dx1 - 150, dy - 60, 50, 16, 0, 0, TAU); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#E8C170'; c.stroke();
    }
    if (o.reeds !== false){ reeds(c, 1080, 2000, 1.05, t, 7, 3); reeds(c, -60, 2080, .95, t + 1, 6, 8); }
    if (wint > .2) snowfall(c, t, -700, -300, 2600, 2600, 80, 6, 1.1);
    if (o.front) o.front(c);
  });
};

// ---------------------------------------------------------------- Mauricio's rowboat (side view). Draw back(), then Mauricio, then front().
GF.boat = {
  back(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-300, -60); c.quadraticCurveTo(0, -40, 300, -90); c.lineTo(300, -60); c.quadraticCurveTo(0, -10, -300, -30); c.closePath(); c.fillStyle = '#8C2F2F'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    c.restore(); },
  front(c, x, y, s, t, o = {}){ c.save(); c.translate(x, y); c.scale(s, s);
    // hull
    c.beginPath(); c.moveTo(-330, -70); c.quadraticCurveTo(0, -40, 340, -110); c.quadraticCurveTo(300, 40, 180, 70); c.lineTo(-220, 70); c.quadraticCurveTo(-320, 30, -330, -70); c.closePath();
    c.fillStyle = '#E03131'; c.fill(); c.save(); c.clip(); c.fillStyle = '#B02525'; c.fillRect(-400, 20, 800, 80); c.fillStyle = '#FFFFFF'; c.fillRect(-400, -46, 800, 14); c.restore();
    c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
    line(c, [[-326, -66], [0, -38], [336, -106]], 12, OL); line(c, [[-326, -66], [0, -38], [336, -106]], 6, '#F8F9FA');
    text(c, o.name || 'GOLDIE', -40, 0, 50, {font:FONT_T, weight:400, color:'#FFF4D6', rot:-.04});
    // oar resting on the side
    if (o.oar !== false){ line(c, [[-140, -50], [-420, 60]], 16, OL); line(c, [[-140, -50], [-420, 60]], 9, '#C08A5B'); c.save(); c.translate(-430, 66); c.rotate(-.4); c.beginPath(); c.ellipse(0, 0, 50, 20, 0, 0, TAU); c.fillStyle = '#C08A5B'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); }
    c.restore();
    // water line over the hull bottom
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = o.water || 'rgba(40,120,200,.55)'; c.beginPath(); c.moveTo(-420, 40);
    for (let xx = -420; xx <= 440; xx += 20) c.lineTo(xx, 40 + Math.sin(xx*.03 + t*4)*6); c.lineTo(440, 120); c.lineTo(-420, 120); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); for (let xx = -420; xx <= 440; xx += 20){ const yy = 40 + Math.sin(xx*.03 + t*4)*6; xx === -420 ? c.moveTo(xx, yy) : c.lineTo(xx, yy); } c.stroke();
    c.restore(); },
};

// ---------------------------------------------------------------- UNDER THE LAKE
// o: murk 0..1 (green-brown), mud 0..1 (clouds rising), ice 0..1 (sheet on top, dim), dark 0..1, eaten 0..1, minnows, bright
SET.under = function(c, t, cam, o = {}){
  const mk = o.murk || 0, ice = o.ice || 0, dk = clamp((o.dark || 0) + ice*.45);
  L(c, cam, .1, c => {
    const top = mix(mix('#63D0EA', '#8FB34A', mk), '#1B2B44', dk), bot = mix(mix('#0D5A7A', '#3B4A1A', mk), '#060B16', dk);
    fillAll(c, grad(c, 0, -600, 0, 2200, [[0, top], [1, bot]]));
    // surface (wavy bright band) or ice
    if (ice){ c.fillStyle = mix('#BFE3F7', '#DDEFFA', .5); c.fillRect(-1600, -700, 4300, 820 - 20); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; const R = rng(4); for (let i = 0; i < 12; i++){ const x0 = -800 + R()*2600, y0 = -200 + R()*280; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + 90, y0 + 30); c.lineTo(x0 + 200, y0 + 6); c.stroke(); }
      line(c, [[-1600, 100], [2700, 100]], 10, OL); }
    else { c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(-1600, -300); for (let x = -1600; x <= 2700; x += 40) c.lineTo(x, -300 + Math.sin(x*.012 + t*2)*16); c.lineTo(2700, -800); c.lineTo(-1600, -800); c.closePath(); c.fill(); }
    if (!ice) NP.beams(c, t, -300, -320, .18, 9, 2100, mk > .5 ? 'rgba(200,230,120,.16)' : 'rgba(255,255,230,.22)');
  });
  L(c, cam, .3, c => {
    // far rock + weed silhouettes
    const sc = mix(mix('#0F6A86', '#4A5A22', mk), '#0B1424', dk);
    c.fillStyle = sc; c.beginPath(); c.moveTo(-1200, 1900); for (let i = 0; i <= 24; i++){ const x = -1200 + i*170; c.lineTo(x, 1450 - Math.abs(Math.sin(i*1.7))*260 - (i % 4 === 0 ? 200 : 0)); } c.lineTo(2900, 1900); c.closePath(); c.fill();
    for (let i = 0; i < 9; i++){ const x = -700 + i*330; c.save(); c.globalAlpha = .55; P.plant(c, x, 1500, .8, t + i, {col:shade(sc, 1.3), n:2}); c.restore(); }
    // minnow school drifting
    if (o.minnows !== false){ for (let i = 0; i < 14; i++){ const R = rng(i + 40), sx = ((t*90 + R()*900 + i*30) % 2600) - 800, sy = 520 + R()*200 + Math.sin(t*2 + i)*20;
      c.save(); c.globalAlpha = .75*(1 - dk); c.translate(sx, sy); c.fillStyle = '#C5E6F2'; c.beginPath(); c.ellipse(0, 0, 26, 9, 0, 0, TAU); c.fill(); poly(c, [[-24, 0], [-40, -10], [-40, 10]], '#C5E6F2', 0); c.restore(); } }
  });
  L(c, cam, .6, c => {
    // rocks, a sunken log, mid plants
    for (const [x, y, w, h, col] of [[-380, 1680, 260, 160, '#5C6B73'], [1180, 1700, 300, 180, '#4E5D66'], [160, 1760, 180, 110, '#6C7A82']]){ c.beginPath(); c.ellipse(x, y, w, h, 0, Math.PI, 0); c.closePath(); fillA(c, mix(col, '#101820', dk)); }
    c.save(); c.translate(760, 1720); c.rotate(-.08); box(c, -260, -50, 520, 100, mix('#6B4423', '#101820', dk), 8, 50); dot(c, 250, 0, 46, mix('#8C5A30', '#101820', dk), 7); dot(c, 250, 0, 24, mix('#5A3A22', '#101820', dk), 5); c.restore();
    const eat = o.eaten || 0; for (const [x, s] of [[-80, 1.2], [420, 1.0], [980, 1.3]]) P.plant(c, x, 1800, s, t, {eaten:eat, col:mix('#37B24D', '#1E2E20', dk)});
  });
  L(c, cam, 1, c => {
    // the bottom (sand / mud)
    const bc = mix(mix('#C9A66B', '#6B5A2E', mk), '#1A1A14', dk);
    c.fillStyle = bc; c.beginPath(); c.moveTo(-1600, 1800); for (let x = -1600; x <= 2700; x += 100) c.lineTo(x, 1800 + Math.sin(x*.004)*30); c.lineTo(2700, 3200); c.lineTo(-1600, 3200); c.closePath(); c.fill(); line(c, [[-1600, 1800], [2700, 1800]], 0);
    c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); for (let x = -1600; x <= 2700; x += 100){ const y = 1800 + Math.sin(x*.004)*30; x === -1600 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    const R = rng(7); for (let i = 0; i < 30; i++) dot(c, -900 + R()*2900, 1840 + R()*300, 8 + R()*16, shade(bc, .8 + R()*.3), 4);
    // mud clouds
    const md = o.mud || 0; if (md > 0){ const RR = rng(13); for (let i = 0; i < 26; i++){ const bx = -500 + RR()*2100, sp = .5 + RR()*.6, ph = clamp(md*1.4 - RR()*.4), by = 1820 - ph*(500 + RR()*900), r = 60 + ph*180 + Math.sin(t*1.5 + i)*10;
      c.globalAlpha = .75*ph; c.fillStyle = i % 2 ? '#7A5C34' : '#6A6A2A'; c.beginPath(); c.arc(bx + Math.sin(t*sp + i)*30, by, r, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    NP.motes(c, t, -400, -200, 1900, 2300, 46, mk > .4 ? 'rgba(200,220,120,.6)' : 'rgba(230,250,255,.55)', 5);
    P.bubbles(c, 120, 1820, 1900, t, 7, 1, 3); P.bubbles(c, 960, 1820, 1900, t + 3, 6, .8, 9);
    if (o.front) o.front(c);
  });
};
function fillA(c, col){ c.fillStyle = col; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }

// ---------------------------------------------------------------- THE GIRL'S ROOM (shelf top at y 1260 on the right)
SET.room = function(c, t, cam, o = {}){
  L(c, cam, .5, c => {
    fillAll(c, '#E5DBFF');
    c.fillStyle = 'rgba(255,255,255,.45)'; for (let y = -400; y < 1700; y += 90) for (let x = -800 + ((y/90) % 2)*45; x < 2000; x += 90){ c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
    // window onto the lake (left)
    box(c, -150, 280, 560, 640, '#FFFFFF', 10, 12);
    c.save(); c.beginPath(); c.rect(-130, 300, 520, 600); c.clip();
    c.fillStyle = grad(c, 0, 300, 0, 900, [[0, '#74C0FC'], [1, '#D0EBFF']]); c.fillRect(-130, 300, 520, 600);
    cloud(c, ((t*18) % 700) - 200, 400, .6); poly(c, [[-140, 700], [20, 560], [150, 660], [300, 540], [420, 680], [420, 720], [-140, 720]], '#7C8DB5', 5);
    for (let i = 0; i < 8; i++) pine(c, -120 + i*72, 740, .35, '#2F6B3E');
    c.fillStyle = '#3D8FD1'; c.fillRect(-130, 740, 520, 200); waterLines(c, t, -130, 750, 520, 140, 12, 'rgba(255,255,255,.6)', 3, 20);
    c.restore();
    line(c, [[130, 300], [130, 900]], 10, '#FFFFFF'); line(c, [[-130, 600], [390, 600]], 10, '#FFFFFF'); box(c, -150, 280, 560, 640, null, 10, 12);
    box(c, -180, 910, 620, 34, '#F8F9FA', 8, 8);
    // curtains (sway)
    for (const sx of [-1, 1]){ const cx = sx < 0 ? -200 : 470, sw = Math.sin(t*1.2 + sx)*12; c.beginPath(); c.moveTo(cx - 70, 250); c.lineTo(cx + 70, 250); c.quadraticCurveTo(cx + 50 + sw, 600, cx + 80 + sw*1.5, 980); c.lineTo(cx - 60 + sw, 980); c.quadraticCurveTo(cx - 80, 600, cx - 70, 250); c.closePath(); fillA(c, '#FF8FAB');
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 5; for (const k of [-30, 10]){ c.beginPath(); c.moveTo(cx + k, 270); c.quadraticCurveTo(cx + k + sw*.5, 600, cx + k + sw, 960); c.stroke(); } }
    box(c, -320, 236, 930, 26, '#ADB5BD', 6, 13);
    // posters: a goldfish "GOLDIE" poster + a star chart
    c.save(); c.translate(760, 420); c.rotate(.04); box(c, -170, -200, 340, 400, '#FFF9DB', 8, 6); text(c, 'GOLDIE', 0, -150, 64, {font:FONT_T, weight:400, color:'#E8590C'}); P.fish(c, 0, 20, .5, t, {expr:'happy'}); c.fillStyle = '#FF6B9A'; MAU.heart(c, 120, -60, 26); c.fill(); c.restore();
    // star garland
    c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(560, 160); c.quadraticCurveTo(900, 260, 1260, 150); c.stroke();
    for (let i = 0; i < 7; i++){ const u = i/6, gx = lerp(580, 1240, u), gy = 160 + Math.sin(u*Math.PI)*90 + 30; c.fillStyle = ['#FFD43B', '#FF6B9A', '#74C0FC'][i % 3]; c.strokeStyle = OL; c.lineWidth = 4; MAU.star(c, gx, gy + Math.sin(t*2 + i)*4, 22, 9); c.fill(); c.stroke(); }
    // sunbeam + dust
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,240,190,.18)'; c.beginPath(); c.moveTo(-100, 300); c.lineTo(400, 300); c.lineTo(1100, 1700); c.lineTo(300, 1700); c.closePath(); c.fill(); c.restore();
    NP.motes(c, t, 0, 300, 900, 1300, 30, 'rgba(255,245,210,.8)', 4);
  });
  L(c, cam, .8, c => {
    // bed (left) with the sleeping cat
    box(c, -420, 1250, 760, 300, '#9775FA', 9, 26); box(c, -420, 1150, 760, 130, '#F3F0FF', 8, 30); box(c, -380, 1090, 260, 110, '#FFFFFF', 7, 40);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) c.fillRect(-400 + i*120, 1290, 50, 240);
    const br = 1 + Math.sin(t*2.2)*.05; c.save(); c.translate(140, 1150); c.scale(br, 1/br);
    c.beginPath(); c.ellipse(0, 0, 110, 56, 0, Math.PI, 0); c.closePath(); fillA(c, '#FFA94D'); dot(c, 92, -30, 44, '#FFA94D', 7);
    poly(c, [[66, -60], [76, -96], [96, -66]], '#FFA94D', 6); poly(c, [[104, -66], [124, -94], [128, -58]], '#FFA94D', 6);
    line(c, [[76, -30], [90, -26]], 5); line(c, [[100, -26], [114, -30]], 5); c.restore();
    text(c, 'z', 250 + Math.sin(t*2)*10, 1040 - ((t*40) % 80), 50, {font:FONT_T, weight:400, color:'#7048E8', stroke:'#FFFFFF', strokeW:8});
    // shelf (right) where the bowl sits
    box(c, 560, 1260, 640, 40, '#C08A5B', 8, 6); box(c, 600, 1300, 40, 360, '#A0703F', 7, 4); box(c, 1120, 1300, 40, 360, '#A0703F', 7, 4); box(c, 560, 1520, 640, 36, '#C08A5B', 8, 6);
    for (let i = 0; i < 5; i++) box(c, 660 + i*50, 1420 - (i % 2)*16, 40, 100 + (i % 2)*16, ['#E03131', '#4263EB', '#FFD43B', '#2FB344', '#F06595'][i], 5, 4);
    // fish food can
    box(c, 1010, 1150, 90, 110, '#FFD43B', 7, 10); text(c, 'FOOD', 1055, 1200, 26, {font:FONT_T, weight:400, color:'#E03131'}); P.fish(c, 1055, 1235, .08, t, {expr:'happy'});
  });
  L(c, cam, 1, c => {
    // floor + rug
    c.fillStyle = '#D9A066'; c.fillRect(-1600, 1640, 4300, 1600); for (let x = -1600; x < 2700; x += 140) line(c, [[x, 1640], [x - 120, 3200]], 4, 'rgba(90,50,20,.3)');
    line(c, [[-1600, 1640], [2700, 1640]], 8);
    c.beginPath(); c.ellipse(560, 1880, 520, 120, 0, 0, TAU); fillA(c, '#63E6BE'); c.beginPath(); c.ellipse(560, 1880, 400, 84, 0, 0, TAU); c.lineWidth = 6; c.strokeStyle = '#FFFFFF'; c.stroke();
    // toy boat on the floor
    c.save(); c.translate(1000, 1760); poly(c, [[-70, 0], [70, 0], [50, 30], [-50, 30]], '#E03131', 5); line(c, [[0, 0], [0, -90]], 5); poly(c, [[4, -86], [4, -10], [60, -10]], '#FFFFFF', 5); c.restore();
    if (o.front) o.front(c);
  });
};

// ---------------------------------------------------------------- THE PET STORE (counter top at y 1420)
SET.store = function(c, t, cam, o = {}){
  L(c, cam, .45, c => {
    fillAll(c, '#C5F6FA'); c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = -800; x < 2000; x += 160) c.fillRect(x, -400, 70, 2000);
    // sign
    c.save(); c.translate(540, 190); box(c, -330, -80, 660, 160, '#FFF4D6', 10, 24); text(c, 'PET STORE', 0, 6, 104, {font:FONT_T, weight:400, color:'#D7261E', ls:4}); c.restore();
    // wall of aquariums (3 x 2)
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) P.tank(c, -260 + k*400, 360 + r*420, 340, 330, t, r*4 + k + 1, {n:3});
    for (let r = 0; r < 3; r++) box(c, -300, 340 + r*420 + 350, 1700, 26, '#495057', 6, 4);
  });
  L(c, cam, .75, c => {
    // hanging bird cage with a bobbing parakeet
    const sw = Math.sin(t*1.4)*.06; c.save(); c.translate(1000, 120); c.rotate(sw); line(c, [[0, -400], [0, 140]], 5);
    c.strokeStyle = OL; c.lineWidth = 5; for (let i = -3; i <= 3; i++){ c.beginPath(); c.moveTo(i*30, 150); c.quadraticCurveTo(i*36, 260, i*34, 420); c.stroke(); } c.beginPath(); c.ellipse(0, 420, 110, 22, 0, 0, TAU); c.fillStyle = '#FFD43B'; c.fill(); c.stroke();
    const hop = Math.abs(Math.sin(t*3))*14; c.translate(0, 360 - hop); c.beginPath(); c.ellipse(0, 0, 34, 46, 0, 0, TAU); fillA(c, '#51CF66'); dot(c, 0, -46, 28, '#74C0FC', 6); dot(c, 8, -50, 6, OL, 0); poly(c, [[20, -44], [34, -38], [20, -32]], '#FFA94D', 4);
    c.restore();
    // shelves with food boxes (left)
    for (let r = 0; r < 2; r++){ box(c, -380, 1080 + r*170, 360, 20, '#868E96', 5, 4); for (let i = 0; i < 4; i++) box(c, -370 + i*86, 980 + r*170 - (i % 2)*14, 70, 100 + (i % 2)*14, ['#FF922B', '#4263EB', '#F06595', '#2FB344'][(i + r) % 4], 5, 6); }
  });
  L(c, cam, 1, c => {
    // floor tiles
    c.fillStyle = '#F1F3F5'; c.fillRect(-1600, 1560, 4300, 1700); for (let x = -1600; x < 2700; x += 160) line(c, [[x, 1560], [x + (x - 540)*.5, 3200]], 4, 'rgba(0,0,0,.12)'); for (let y = 1640; y < 3200; y += 110) line(c, [[-1600, y], [2700, y]], 4, 'rgba(0,0,0,.12)');
    line(c, [[-1600, 1560], [2700, 1560]], 8);
    if (o.behind) o.behind(c);
    // counter + register
    box(c, 360, 1420, 900, 380, '#4C9F70', 9, 10); box(c, 330, 1390, 960, 50, '#F8F9FA', 8, 10); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(380, 1460, 860, 30);
    box(c, 1020, 1270, 160, 120, '#495057', 7, 10); box(c, 1040, 1240, 120, 40, '#212529', 6, 6); text(c, '$4.99', 1100, 1262, 22, {color:'#69DB7C', weight:800});
    // puppy pen (left) — a wagging puppy
    box(c, -260, 1560, 520, 200, null, 0); for (let i = 0; i <= 8; i++) line(c, [[-240 + i*60, 1500], [-240 + i*60, 1760]], 8, '#ADB5BD');
    line(c, [[-250, 1500], [250, 1500]], 10, '#868E96');
    c.save(); c.translate(0, 1720); const wg = Math.sin(t*18)*.6; c.save(); c.translate(-70, -60); c.rotate(-.6 + wg); line(c, [[0, 0], [-50, -40]], 14, OL); line(c, [[0, 0], [-50, -40]], 8, '#E8C170'); c.restore();
    c.beginPath(); c.ellipse(0, -50, 90, 50, 0, 0, TAU); fillA(c, '#E8C170'); dot(c, 80, -110, 52, '#E8C170', 7); c.beginPath(); c.ellipse(52, -130, 18, 36, .4, 0, TAU); fillA(c, '#A0703F');
    dot(c, 96, -118, 7, OL, 0); dot(c, 126, -102, 9, OL, 0); c.beginPath(); c.ellipse(110, -78, 10, 14 + Math.abs(Math.sin(t*6))*6, 0, 0, TAU); fillA(c, '#FF8FAB'); c.restore();
    if (o.front) o.front(c);
  });
};

// ---------------------------------------------------------------- A MINNESOTA CITY PARK POND (shore at y 1500)
SET.park = function(c, t, cam, o = {}){
  L(c, cam, .08, c => { fillAll(c, grad(c, 0, -800, 0, 1000, [[0, '#4DABF7'], [1, '#D0EBFF']])); dot(c, 220, 260, 70, '#FFF6C9', 6); clouds(c, t, [[0, 200, 1.0, 12], [800, 110, 1.3, 8], [1600, 300, .8, 15]], '#FFFFFF'); birds(c, t, 3, 330, 60, 4); });
  L(c, cam, .2, c => {
    // skyline
    for (let i = 0; i < 12; i++){ const R = rng(i + 3), bx = -700 + i*200, bh = 260 + R()*360; box(c, bx, 980 - bh, 170, bh, ['#9AB6D4', '#B7C9DD', '#8AA4C2'][i % 3], 6, 4);
      c.fillStyle = 'rgba(255,255,255,.55)'; for (let yy = 1000 - bh; yy < 950; yy += 60) for (let xx = bx + 20; xx < bx + 150; xx += 44) c.fillRect(xx, yy, 22, 30); }
    // water tower
    c.save(); c.translate(860, 980); for (const sx of [-1, 1]) line(c, [[sx*30, 0], [sx*60, -300]], 12, OL); line(c, [[-50, -150], [50, -150]], 8);
    c.beginPath(); c.ellipse(0, -400, 150, 120, 0, 0, TAU); fillA(c, '#E9ECEF'); text(c, 'MINNESOTA', 0, -400, 46, {font:FONT_T, weight:400, color:'#1C7ED6'}); c.restore();
  });
  L(c, cam, .4, c => {
    c.fillStyle = '#8CE99A'; c.fillRect(-1200, 960, 3600, 600); line(c, [[-1200, 960], [2400, 960]], 6);
    for (let i = 0; i < 12; i++){ const R = rng(i + 9); roundTree(c, -700 + i*230 + R()*60, 1040 + R()*30, .62 + R()*.2, i % 2 ? '#40C057' : '#2F9E44', t); }
    // path + joggers
    c.fillStyle = '#E9D8B4'; c.fillRect(-1200, 1120, 3600, 70); line(c, [[-1200, 1120], [2400, 1120]], 5); line(c, [[-1200, 1190], [2400, 1190]], 5);
    for (const [who, off, sp] of [['jogA', 0, 120], ['jogB', 900, -90]]){ const x = ((off + t*sp) % 2600 + 2600) % 2600 - 700; CAST.ball(c, who, x, 1180, .32, {t, expr:'happy', walk:t*9, armL:[.6 + Math.sin(t*9)*.5, -1.4, 'fist'], armR:[.6 - Math.sin(t*9)*.5, -1.4, 'fist'], flip:sp < 0}); }
    // park bench
    box(c, 1180, 1140, 260, 20, '#A0703F', 5, 4); box(c, 1180, 1100, 260, 20, '#A0703F', 5, 4); line(c, [[1200, 1160], [1200, 1200]], 8); line(c, [[1420, 1160], [1420, 1200]], 8);
  });
  L(c, cam, .7, c => {
    // the pond
    c.fillStyle = grad(c, 0, 1240, 0, 2600, [[0, '#4C9BD6'], [1, '#2A6FA6']]); c.beginPath(); c.ellipse(500, 1900, 1500, 680, 0, Math.PI, 0); c.lineTo(2400, 3000); c.lineTo(-1400, 3000); c.closePath(); c.fill();
    c.lineWidth = 8; c.strokeStyle = OL; c.beginPath(); c.ellipse(500, 1900, 1500, 680, 0, Math.PI, 0); c.stroke();
    waterLines(c, t, -800, 1300, 2700, 1200, 50, 'rgba(255,255,255,.5)', 8, 26); glints(c, t, -600, 1300, 2300, 900, 30, 6, .8);
    // geese
    const gx = ((t*30) % 2400) - 600; for (let i = 0; i < 3; i++){ c.save(); c.translate(gx - i*130, 1360 + i*14 + Math.sin(t*3 + i)*4); c.scale(.55, .55); c.beginPath(); c.ellipse(0, 0, 70, 34, 0, 0, TAU); fillA(c, '#868E96'); line(c, [[46, -10], [66, -90]], 20, OL); line(c, [[46, -10], [66, -90]], 12, '#212529'); dot(c, 70, -96, 20, '#212529', 5); dot(c, 70, -84, 8, '#FFFFFF', 0); poly(c, [[86, -100], [110, -94], [86, -88]], '#343A40', 3); c.restore(); }
  });
  L(c, cam, 1, c => { reeds(c, 1100, 2050, 1, t, 7, 5); reeds(c, -80, 2100, .9, t + 2, 6, 6); if (o.front) o.front(c); });
};

// ---------------------------------------------------------------- PAPER (graphics backdrop)
SET.paper = function(c, t, cam, o = {}){
  L(c, cam, .5, c => {
    fillAll(c, o.bg || '#FFF1D6');
    c.save(); c.translate(540, 900); c.rotate(t*.08); c.fillStyle = o.ray || 'rgba(255,190,90,.22)'; for (let i = 0; i < 16; i++){ c.rotate(TAU/16); c.beginPath(); c.moveTo(0, 0); c.lineTo(-180, -2400); c.lineTo(180, -2400); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = 'rgba(160,110,50,.08)'; const R = rng(3); for (let i = 0; i < 160; i++){ c.beginPath(); c.arc(-400 + R()*1900, -400 + R()*2700, 2 + R()*4, 0, TAU); c.fill(); }
  });
};
})();
