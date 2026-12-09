'use strict';
// =====================================================================
//  CARACOLES — 2.5D sets in parallax layers (NP.layer). No blur, always busy.
//    garden  — her Miami backyard: pastel stucco house, palms, hibiscus, plastic flamingos,
//              a sprinkler, butterflies, a '60s car over the fence. o.night, o.gold, o.overgrown,
//              o.damage (holes in the stucco), o.wallSnails, o.lawnSnails, o.year ('66'|'73'|'11')
//    macro   — down at snail height: giant leaves, dew drops, pebbles, an ant, a ladybug
//    office  — the 1973 inspector's office: wood panels, blinds, Florida map, fan, rotary phone
//    florida — a drawn map of Florida on the sea (o.red: war tint)
//    paper   — the Comandante paper backdrop with slow rays, for numbers
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade, P} = NP;
const L = (c, cam, f, fn) => NP.layer(c, cam, f, fn);
const SET = NP.SET = {};
const mix = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255]; const A = ch(pa), B = ch(pb);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
const SN = window.SN; SN.mix = mix;

// ---------------------------------------------------------------- shared bits
function cloud(c, x, y, s, col = '#FFFFFF', ol = 'rgba(120,150,190,.5)'){
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = ol; c.lineWidth = 6;
  c.beginPath(); for (const [dx, dy, r] of [[0, 0, 60], [64, -30, 74], [146, -6, 62], [80, 20, 64], [-50, 18, 44]]){ c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); } c.fill(); c.stroke(); c.fill(); c.restore();
}
function clouds(c, t, list, col, ol){ for (const [x, y, s, sp] of list){ const xx = ((x + t*sp) % 2600 + 2600) % 2600 - 800; cloud(c, xx, y, s, col, ol); } }
function birds(c, t, n, y, sp = 70, seed = 1){ for (let i = 0; i < n; i++){ const x = ((t*sp + i*560 + seed*300) % 2600) - 700; NP.bird(c, x, y + i*44 + Math.sin(t*2 + i)*14, .3, t + i, '#3B3F4A'); } }
// a palm tree: (x,y) = base. lean, s
function palm(c, x, y, s, t, col = '#2F9E44', lean = .1, seed = 0){
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t*1.2 + seed)*.05;
  const tx = Math.sin(lean)*520, ty = -520;
  // trunk with rings
  c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(tx*.3 - 20, ty*.5, tx - 14, ty); c.lineTo(tx + 14, ty); c.quadraticCurveTo(tx*.3 + 20, ty*.5, 26, 0); c.closePath(); c.fillStyle = '#B08455'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  for (let i = 1; i < 10; i++){ const u = i/10, px = lerp(0, tx, u*u*.7 + u*.3), py = ty*u; line(c, [[px - 22 + u*6, py], [px + 22 - u*6, py - 6]], 4, 'rgba(60,35,15,.55)'); }
  // fronds
  c.translate(tx, ty); c.rotate(sw);
  for (let i = 0; i < 7; i++){ const a = -Math.PI + i*Math.PI/6 + Math.sin(t*1.6 + i + seed)*.06, len = 230 + (i % 2)*40;
    c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len*.5, -50, len, 40); c.quadraticCurveTo(len*.5, 10, 0, 12); c.closePath(); c.fillStyle = i % 2 ? col : shade(col, 1.15); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    c.strokeStyle = shade(col, .7); c.lineWidth = 3; for (let k = 1; k < 6; k++){ const u = k/6; c.beginPath(); c.moveTo(len*u, -18 + u*30); c.lineTo(len*u + 18, 20 + u*30); c.stroke(); } c.restore(); }
  for (const [dx, dy] of [[-14, 14], [10, 18], [0, 30]]) dot(c, dx, dy, 14, '#7A4E2D', 5);
  c.restore();
}
// hibiscus bush (x,y = base)
function hibiscus(c, x, y, s, t, flowers = 6, seed = 1, eaten = 0){
  const R = rng(seed); c.save(); c.translate(x, y); c.scale(s, s);
  const sw = Math.sin(t*1.4 + seed)*4;
  c.fillStyle = '#2B8A3E'; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath();
  const blobs = [[0, -120, 130], [-120, -70, 100], [120, -70, 100], [-60, -200, 90], [70, -200, 95]];
  for (const [dx, dy, r] of blobs){ const rr = r*(1 - eaten*.55); c.moveTo(dx + sw + rr, dy); c.arc(dx + sw, dy, rr, 0, TAU); } c.fill(); c.stroke(); c.fill();
  c.fillStyle = '#40A957'; for (let i = 0; i < 9; i++){ c.save(); c.translate(-150 + R()*300 + sw, -240 + R()*200); c.rotate(R()*3); c.beginPath(); c.ellipse(0, 0, 26*(1 - eaten*.6), 12, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke(); c.restore(); }
  if (eaten > .1){ c.fillStyle = 'rgba(0,0,0,0)'; }
  for (let i = 0; i < flowers*(1 - eaten); i++){ const fx = -140 + R()*280 + sw, fy = -250 + R()*190, fs = .8 + R()*.4;
    c.save(); c.translate(fx, fy); c.scale(fs, fs); c.rotate(R()*TAU + Math.sin(t + i)*.05);
    for (let k = 0; k < 5; k++){ c.save(); c.rotate(k*TAU/5); c.beginPath(); c.ellipse(0, -26, 20, 28, 0, 0, TAU); c.fillStyle = k % 2 ? '#F03E3E' : '#FA5252'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
    dot(c, 0, 0, 9, '#FFD43B', 3); line(c, [[0, 0], [22, -26]], 4, '#FFD43B'); c.restore(); }
  c.restore();
}
// plastic lawn flamingo
function flamingo(c, x, y, s, t, flip = false){
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); const bob = Math.sin(t*1.2 + x)*2;
  line(c, [[0, 0], [0, -150]], 7); line(c, [[0, -60], [24, -80]], 5);
  c.translate(0, bob); c.beginPath(); c.ellipse(0, -190, 70, 44, -.15, 0, TAU); c.fillStyle = '#FF8FB1'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(40, -210); c.bezierCurveTo(90, -260, 20, -320, 60, -360); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 13; c.strokeStyle = '#FF8FB1'; c.stroke();
  dot(c, 66, -366, 20, '#FF8FB1', 6); poly(c, [[80, -372], [112, -356], [84, -350]], '#343A40', 4); dot(c, 64, -372, 4, OL, 0);
  c.fillStyle = '#F06595'; c.beginPath(); c.ellipse(-20, -196, 36, 18, -.3, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
  c.restore();
}
function butterfly(c, x, y, s, t, col = '#FFA94D'){
  c.save(); c.translate(x, y); c.scale(s, s); const f = Math.abs(Math.sin(t*14));
  for (const sx of [-1, 1]){ c.save(); c.scale(sx*(.3 + f*.7), 1); c.beginPath(); c.ellipse(26, -14, 28, 22, -.4, 0, TAU); c.ellipse(20, 16, 18, 15, .4, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
  line(c, [[0, -20], [0, 22]], 8); line(c, [[0, -20], [-10, -40]], 3); line(c, [[0, -20], [10, -40]], 3);
  c.restore();
}
// a rounded '60s sedan (side view), x,y = ground centre
function car60(c, x, y, s, col = '#3BC9DB'){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-260, -40); c.quadraticCurveTo(-262, -110, -200, -112); c.lineTo(-120, -118); c.quadraticCurveTo(-70, -200, 40, -198); c.quadraticCurveTo(120, -196, 150, -120); c.lineTo(240, -112); c.quadraticCurveTo(272, -100, 266, -40); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#FFFFFF'; c.fillRect(-250, -70, 510, 18); c.strokeRect(-250, -70, 510, 18);
  poly(c, [[-96, -122], [-60, -180], [20, -182], [20, -122]], '#C5F6FA', 5); poly(c, [[34, -122], [34, -182], [100, -176], [130, -122]], '#C5F6FA', 5);
  for (const wx of [-150, 150]){ dot(c, wx, -30, 46, '#212529', 7); dot(c, wx, -30, 22, '#DEE2E6', 5); }
  dot(c, 252, -86, 12, '#FFF3BF', 4); box(c, -270, -50, 30, 16, '#ADB5BD', 4, 4);
  c.restore();
}
// sprinkler arc (x,y = head on the lawn)
function sprinkler(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); box(c, -16, -30, 32, 34, '#ADB5BD', 5, 6);
  const sw = Math.sin(t*1.5)*.9; c.save(); c.globalAlpha = .9;
  for (let i = 0; i < 18; i++){ const a = -Math.PI/2 + sw + (i - 9)*.012, v = 200 + i*14, ph = (t*1.6 + i*.06) % 1, d = v*ph;
    const px = Math.cos(a)*d*1.5, py = -36 + Math.sin(a)*d + d*d*.0014; dot(c, px, py, 7, '#C5F6FA', 3); }
  c.restore(); c.restore();
}
function fireflies(c, t, x0, y0, w, h, n, seed = 3){ const R = rng(seed); for (let i = 0; i < n; i++){ const px = x0 + ((R()*w + Math.sin(t*.7 + i)*40) % w), py = y0 + R()*h + Math.sin(t*1.3 + i)*20, a = .5 + .5*Math.sin(t*4 + i*1.7); glow(c, px, py, 30, `rgba(220,255,120,${.5*a})`); dot(c, px, py, 5, '#F4FCE3', 0); } }
// the stucco house front (x = centre, y = ground). o: col, damage, night, snails, door, awning
function house(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  const col = o.col || '#FFC9C9', w = 820, h = 560, night = o.night || 0;
  const wall = mix(col, '#3B3F6B', night*.55);
  // roof (flat '60s ranch, terracotta tiles edge)
  box(c, -w/2 - 40, -h - 60, w + 80, 70, mix('#E8590C', '#5A2E3A', night*.5), 8, 6);
  for (let i = 0; i < 18; i++) dot(c, -w/2 - 20 + i*(w + 40)/17, -h + 6, 18, mix('#D9480F', '#4A2430', night*.5), 5);
  box(c, -w/2, -h, w, h, wall, 8, 0);
  // stucco texture
  const R = rng(9); c.fillStyle = 'rgba(160,80,80,.18)'; for (let i = 0; i < 90; i++){ c.beginPath(); c.arc(-w/2 + R()*w, -h + R()*h, 3 + R()*6, 0, TAU); c.fill(); }
  // window with shutters + awning
  const wx = -220, wy = -h + 120;
  box(c, wx - 130, wy, 260, 210, night ? '#FFE8A3' : '#A5D8FF', 8, 6); line(c, [[wx, wy], [wx, wy + 210]], 6); line(c, [[wx - 130, wy + 105], [wx + 130, wy + 105]], 6);
  if (!night){ c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(wx - 110, wy + 20); c.lineTo(wx - 60, wy + 20); c.lineTo(wx - 110, wy + 80); c.closePath(); c.fill(); } else glow(c, wx, wy + 100, 260, 'rgba(255,220,130,.35)');
  for (const sx of [-1, 1]){ box(c, wx + sx*150 - 40, wy - 4, 80, 218, '#20C997', 7, 4); for (let k = 0; k < 7; k++) line(c, [[wx + sx*150 - 30, wy + 20 + k*28], [wx + sx*150 + 30, wy + 20 + k*28]], 4, '#087F5B'); }
  // striped awning
  c.save(); c.beginPath(); c.moveTo(wx - 170, wy - 10); c.lineTo(wx + 170, wy - 10); c.lineTo(wx + 200, wy - 90); c.lineTo(wx - 200, wy - 90); c.closePath(); c.clip();
  for (let i = 0; i < 12; i++){ c.fillStyle = i % 2 ? '#FFFFFF' : '#12B886'; c.fillRect(wx - 200 + i*34, wy - 100, 34, 100); } c.restore();
  poly(c, [[wx - 170, wy - 10], [wx + 170, wy - 10], [wx + 200, wy - 90], [wx - 200, wy - 90]], null, 7);
  for (let i = 0; i < 10; i++){ const ax = wx - 170 + i*34; c.beginPath(); c.arc(ax + 17, wy - 10, 17, 0, Math.PI); c.fillStyle = i % 2 ? '#FFFFFF' : '#12B886'; c.fill(); c.lineWidth = 5; c.stroke(); }
  // door with a round window + porch light
  if (o.door !== false){ box(c, 150, -330, 170, 330, '#FCC419', 8, 8); dot(c, 235, -240, 34, night ? '#FFE8A3' : '#A5D8FF', 6); dot(c, 290, -160, 10, '#ADB5BD', 4);
    box(c, 352, -330, 34, 50, '#ADB5BD', 5, 6); if (night){ glow(c, 369, -300, 120, 'rgba(255,220,130,.5)'); } dot(c, 369, -300, 13, night ? '#FFF3BF' : '#FFFFFF', 4); }
  // house number
  text(c, o.num || '1966', 40, -h + 70, 48, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:8});
  // damage: bite holes in the stucco, cracks
  if (o.damage > 0){ const RR = rng(14); c.save(); c.globalAlpha = clamp(o.damage*1.5); for (let i = 0; i < Math.floor(16*o.damage); i++){ const hx = -w/2 + 40 + RR()*(w - 80), hy = -h + 40 + RR()*(h - 80), hr = 16 + RR()*26;
      c.beginPath(); for (let k = 0; k < 9; k++){ const a = k*TAU/9, rr = hr*(.7 + RR()*.5); k ? c.lineTo(hx + Math.cos(a)*rr, hy + Math.sin(a)*rr) : c.moveTo(hx + Math.cos(a)*rr, hy + Math.sin(a)*rr); } c.closePath(); c.fillStyle = '#B5A28A'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
      c.fillStyle = '#8C7B66'; c.beginPath(); c.arc(hx + 4, hy + 4, hr*.45, 0, TAU); c.fill(); }
    c.strokeStyle = OL; c.lineWidth = 5; for (let i = 0; i < Math.floor(8*o.damage); i++){ const x0 = -w/2 + RR()*w, y0 = -h + RR()*h; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + 30 + RR()*40, y0 + 40); c.lineTo(x0 + 10, y0 + 90); c.stroke(); } c.restore(); }
  // snails climbing the wall
  if (o.snails){ P.swarm(c, t, -w/2 + 20, -h + 60, w - 40, h - 80, o.snails, {s:.55, seed:21, drift:0}); }
  // flower box under the window
  box(c, wx - 150, wy + 214, 300, 50, '#B5543C', 7, 6); for (let i = 0; i < 6; i++){ dot(c, wx - 120 + i*48, wy + 206, 22, i % 2 ? '#FF6B9A' : '#FFD43B', 5); }
  c.restore();
}

// ---------------------------------------------------------------- THE GARDEN (Miami backyard; ground line y ~1560)
// o: night 0..1, gold 0..1, overgrown 0..1, damage 0..1, wallSnails n, lawnSnails n, year '66'|'73'|'11', house (true), houseX, car, mid(c), front(c), back(c)
SET.garden = function(c, t, cam, o = {}){
  const night = o.night || 0, gold = o.gold || 0, ov = o.overgrown || 0, yr = o.year || '66';
  // sky
  L(c, cam, .06, c => {
    const top = mix(mix('#3FA9F5', '#FF8C5A', gold*.8), '#0B1640', night), bot = mix(mix('#C9F0FF', '#FFE0A3', gold), '#2A2F6B', night);
    fillAll(c, grad(c, 0, -900, 0, 1000, [[0, top], [1, bot]]));
    if (night > .3){ const R = rng(2); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 70; i++){ c.globalAlpha = night*(.4 + .6*Math.abs(Math.sin(t*2 + i))); c.beginPath(); c.arc(-500 + R()*2100, -700 + R()*1300, 2 + R()*3, 0, TAU); c.fill(); } c.globalAlpha = 1;
      glow(c, 840, 260, 260, 'rgba(220,230,255,.45)'); dot(c, 840, 260, 70, '#F1F3F5', 6); dot(c, 816, 240, 14, '#DEE2E6', 0); dot(c, 860, 280, 10, '#DEE2E6', 0); }
    else { const sx = 820, sy = 260 + gold*260; glow(c, sx, sy, 360, gold ? 'rgba(255,190,110,.75)' : 'rgba(255,250,210,.7)'); dot(c, sx, sy, 80, gold ? '#FFC078' : '#FFF6C9', 6);
      clouds(c, t, [[0, 200, 1.1, 14], [900, 110, 1.3, 9], [1700, 330, .9, 18], [500, 430, .7, 12]], gold ? '#FFE8CC' : '#FFFFFF'); birds(c, t, 3, 360, 70, 3); }
  });
  // far: Miami skyline + palms (1966: low hotels; 2011: towers)
  L(c, cam, .14, c => {
    const fc = mix(mix('#8FB8DE', '#C49A9A', gold*.6), '#1E2550', night);
    if (yr === '11'){ for (let i = 0; i < 16; i++){ const R = rng(i + 30), bw = 70 + R()*90, bh = 240 + R()*420, bx = -700 + i*150; box(c, bx, 980 - bh, bw, bh, i % 2 ? fc : shade(fc, .9), 5, 0);
        c.fillStyle = night ? 'rgba(255,230,140,.8)' : 'rgba(255,255,255,.5)'; for (let k = 0; k < bh/40 - 1; k++) c.fillRect(bx + 10, 980 - bh + 16 + k*40, bw - 20, 8); } }
    else { for (let i = 0; i < 12; i++){ const R = rng(i + 3), bw = 140 + R()*120, bh = 110 + R()*170, bx = -700 + i*200; box(c, bx, 990 - bh, bw, bh, i % 3 ? fc : mix(fc, '#F8C4D8', .3), 5, 6);
        c.fillStyle = night ? 'rgba(255,230,140,.7)' : 'rgba(255,255,255,.45)'; for (let k = 0; k < 3; k++) c.fillRect(bx + 14, 990 - bh + 20 + k*34, bw - 28, 10); } }
    for (let i = 0; i < 9; i++){ const R = rng(i + 50); palm(c, -650 + i*290 + R()*60, 1000, .45 + R()*.15, t, mix(mix('#3E8E5C', '#6A5A4A', gold*.4), '#14233A', night), -.1 + R()*.2, i); }
  });
  // mid: neighbor houses, white fence, the car
  L(c, cam, .3, c => {
    const tint = k => mix(k, '#262B55', night*.7);
    for (const [hx, col] of [[-560, '#B2F2BB'], [1400, '#FFEC99'], [-1300, '#D0EBFF']]){ box(c, hx - 260, 780, 520, 300, tint(col), 7, 0); box(c, hx - 290, 740, 580, 50, tint('#E8590C'), 7, 6);
      box(c, hx - 80, 860, 160, 120, night ? '#FFE8A3' : tint('#A5D8FF'), 6, 4); if (night) glow(c, hx, 920, 160, 'rgba(255,220,130,.3)'); }
    // white picket fence
    c.fillStyle = tint('#F8F9FA'); for (let x = -1300; x < 2400; x += 56){ poly(c, [[x, 1100], [x, 1010], [x + 18, 990], [x + 36, 1010], [x + 36, 1100]], tint('#F8F9FA'), 5); }
    box(c, -1300, 1030, 3700, 18, tint('#F1F3F5'), 4, 0); box(c, -1300, 1072, 3700, 18, tint('#F1F3F5'), 4, 0);
    if (o.car !== false){ const cx = yr === '11' ? 1220 : ((t*30 + 1600) % 3400) - 900; car60(c, cx, 1060, .7, tint(yr === '73' ? '#FF922B' : '#3BC9DB')); }
    // mailbox + garden gnome
    line(c, [[-40, 1120], [-40, 1010]], 10); box(c, -90, 960, 100, 60, tint('#ADB5BD'), 6, 22); poly(c, [[6, 966], [6, 940], [30, 948]], '#E03131', 4);
  });
  // the house
  if (o.house !== false) L(c, cam, .52, c => { house(c, o.houseX ?? 600, 1240, 1, t, {night, damage:o.damage || 0, snails:o.wallSnails || 0, num:yr === '11' ? '2011' : '1966'}); if (o.back) o.back(c); });
  // lawn
  L(c, cam, .72, c => {
    const g1 = mix(mix('#69DB7C', '#C0A060', gold*.3), '#1B3A2C', night), g2 = mix(mix('#37B24D', '#8C7A40', gold*.3), '#102519', night);
    c.fillStyle = grad(c, 0, 1200, 0, 2600, [[0, g1], [1, g2]]); c.fillRect(-1400, 1200, 3800, 1600);
    // mowing stripes
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 14; i++){ c.beginPath(); c.moveTo(-1400 + i*300, 1200); c.lineTo(-1250 + i*300, 1200); c.lineTo(-1200 + i*460, 2600); c.lineTo(-1400 + i*460, 2600); c.closePath(); c.fill(); }
    // stepping-stone path
    for (let i = 0; i < 6; i++){ c.beginPath(); c.ellipse(820 + i*30, 1260 + i*90, 70 + i*10, 22 + i*4, 0, 0, TAU); c.fillStyle = mix('#DEE2E6', '#30364F', night); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); }
    hibiscus(c, -40, 1260, .9, t, 6, 2, o.eaten || 0); hibiscus(c, 1180, 1270, .8, t, 5, 5, o.eaten || 0);
    if (o.flamingos !== false){ flamingo(c, 220, 1330, .8, t); flamingo(c, 380, 1300, .7, t, true); }
    if (!night && o.sprinkler !== false) sprinkler(c, 960, 1380, .9, t);
    // tall weeds when overgrown
    if (ov > 0){ const R = rng(31); for (let i = 0; i < 60; i++){ const wx = -900 + R()*2900, wy = 1240 + R()*500, hh = (80 + R()*140)*ov, sw = Math.sin(t*1.5 + i)*10;
      c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + sw*.5, wy - hh*.6, wx + sw, wy - hh); c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); c.lineWidth = 5; c.strokeStyle = mix('#5C940D', '#1F3A10', night); c.stroke(); } }
    if (o.lawnSnails) P.swarm(c, t, -900, 1240, 2900, 520, o.lawnSnails, {s:.5, seed:7, persp:true, k:o.snailK, at:o.snailAt, spread:o.snailSpread});
    if (o.mid) o.mid(c);
  });
  // foreground: big leaves, grass blades, butterflies / fireflies
  L(c, cam, 1, c => {
    if (!night){ butterfly(c, 300 + Math.sin(t*1.1)*200, 1250 + Math.sin(t*2.3)*80, .8, t, '#FFA94D'); butterfly(c, 860 + Math.cos(t*.9)*150, 1120 + Math.sin(t*1.7)*70, .6, t + 1, '#74C0FC'); }
    else fireflies(c, t, -300, 900, 1700, 900, 18, 4);
    const R = rng(12), gc = mix('#2F9E44', '#0E2416', night);
    for (let i = 0; i < 40; i++){ const gx = -300 + i*42 + R()*20, gh = 80 + R()*120, sw = Math.sin(t*1.8 + i*.5)*10; c.beginPath(); c.moveTo(gx - 10, 2100); c.quadraticCurveTo(gx + sw*.5, 2100 - gh*.6, gx + sw, 2100 - gh - 40*ov); c.quadraticCurveTo(gx + 6, 2100 - gh*.5, gx + 10, 2100); c.closePath(); c.fillStyle = i % 2 ? gc : shade(gc, 1.15); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
    // a big elephant-ear leaf at each side
    for (const [lx, ly, a, sc] of [[-90, 2000, .5, 1.3], [1170, 2020, -.5, 1.2]]){ c.save(); c.translate(lx, ly); c.rotate(a + Math.sin(t*1.2 + lx)*.03); c.scale(sc, sc); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-160, -120, -120, -380, 0, -420); c.bezierCurveTo(120, -380, 160, -120, 0, 0); c.fillStyle = mix('#40C057', '#12301C', night); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); line(c, [[0, 0], [0, -400]], 5, mix('#2B8A3E', '#0A1E10', night)); for (let k = 1; k < 5; k++){ line(c, [[0, -k*80], [-80 + k*6, -k*80 - 50]], 3, mix('#2B8A3E', '#0A1E10', night)); line(c, [[0, -k*80], [80 - k*6, -k*80 - 50]], 3, mix('#2B8A3E', '#0A1E10', night)); } c.restore(); }
    if (o.front) o.front(c);
  });
};

// ---------------------------------------------------------------- MACRO (snail height, ground ~ y 1400)
SET.macro = function(c, t, cam, o = {}){
  const night = o.night || 0, dim = k => mix(k, '#141a33', night*.75);
  L(c, cam, .2, c => {
    fillAll(c, grad(c, 0, -600, 0, 1500, [[0, dim('#BDE8FF')], [1, dim('#E6FCD7')]]));
    // huge blades of grass far behind
    for (let i = 0; i < 24; i++){ const R = rng(i + 4), gx = -500 + i*95, gh = 900 + R()*600, sw = Math.sin(t*.8 + i)*20; c.beginPath(); c.moveTo(gx - 26, 1500); c.quadraticCurveTo(gx + sw*.5, 1500 - gh*.6, gx + sw, 1500 - gh); c.quadraticCurveTo(gx + 20, 1500 - gh*.5, gx + 26, 1500); c.closePath(); c.fillStyle = dim(i % 2 ? '#8CE99A' : '#B2F2BB'); c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(23,18,15,.35)'; c.stroke(); }
    if (!night) NP.beams(c, t, -200, -300, .35, 6, 2200, 'rgba(255,250,210,.18)');
  });
  L(c, cam, .5, c => {
    // hibiscus flower giant + big leaves
    for (const [lx, ly, a, sc, col] of [[120, 1450, -.3, 1.8, '#51CF66'], [930, 1460, .35, 2.0, '#40C057'], [520, 1480, .05, 1.4, '#69DB7C']]){ c.save(); c.translate(lx, ly); c.rotate(a + Math.sin(t + lx)*.02); c.scale(sc, sc); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-170, -140, -110, -420, 0, -460); c.bezierCurveTo(110, -420, 170, -140, 0, 0); c.fillStyle = dim(col); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); line(c, [[0, 0], [0, -440]], 5, dim('#2B8A3E')); c.restore(); }
    if (o.flower !== false){ c.save(); c.translate(860, 640 + Math.sin(t)*6); c.scale(2.2, 2.2); for (let k = 0; k < 5; k++){ c.save(); c.rotate(k*TAU/5 + t*.05); c.beginPath(); c.ellipse(0, -50, 38, 54, 0, 0, TAU); c.fillStyle = dim(k % 2 ? '#F03E3E' : '#FA5252'); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); } dot(c, 0, 0, 18, '#FFD43B', 4); line(c, [[0, 0], [40, -50]], 6, '#FFD43B'); c.restore(); }
    // dew drops on the leaves
    for (const [dx, dy] of [[80, 900], [1000, 820], [560, 1100]]){ dot(c, dx, dy + Math.sin(t*2 + dx)*3, 24, 'rgba(220,245,255,.8)', 5); dot(c, dx - 8, dy - 8, 6, '#FFFFFF', 0); }
  });
  L(c, cam, .8, c => {
    // soil + pebbles + twigs
    c.fillStyle = grad(c, 0, 1380, 0, 2400, [[0, dim('#8C6239')], [1, dim('#5C3D22')]]); c.fillRect(-1200, 1380, 3600, 1300);
    const R = rng(8); for (let i = 0; i < 40; i++){ c.beginPath(); c.ellipse(-600 + R()*2300, 1420 + R()*700, 12 + R()*30, 8 + R()*14, R()*3, 0, TAU); c.fillStyle = dim(['#ADB5BD', '#CED4DA', '#868E96', '#A07850'][i % 4]); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
    line(c, [[-200, 1500], [300, 1450], [520, 1470]], 14, OL); line(c, [[-200, 1500], [300, 1450], [520, 1470]], 8, dim('#7A4E2D'));
    // an ant marching + a ladybug
    if (o.bugs !== false){ const ax = ((t*120) % 1800) - 300; c.save(); c.translate(ax, 1520); for (let k = 0; k < 3; k++) dot(c, k*-26, 0, 13 - k*2 + (k === 1 ? -3 : 0), '#212529', 4); for (let k = 0; k < 3; k++){ const lg = Math.sin(t*20 + k)*8; line(c, [[-26, 0], [-40 + k*18 + lg, 22]], 4); } c.restore();
      c.save(); c.translate(980, 1000 + Math.sin(t*.8)*40); dot(c, 0, 0, 30, '#E03131', 6); line(c, [[0, -30], [0, 30]], 4); for (const [sx, sy] of [[-12, -10], [12, 8], [-10, 14], [12, -14]]) dot(c, sx, sy, 6, OL, 0); dot(c, 0, -34, 14, OL, 0); c.restore(); }
    if (o.mid) o.mid(c);
  });
  L(c, cam, 1, c => { if (o.front) o.front(c); });
  if (night > 0){ c.fillStyle = `rgba(8,12,40,${night*.25})`; c.fillRect(0, 0, W, H); }
};

// ---------------------------------------------------------------- OFFICE (1973)
SET.office = function(c, t, cam, o = {}){
  L(c, cam, .4, c => {
    fillAll(c, '#C49A6C');
    for (let x = -800; x < 2000; x += 120){ box(c, x, -400, 120, 2000, x % 240 ? '#B88A5A' : '#C49A6C', 4, 0); }
    // window with blinds + palm outside
    box(c, 560, 260, 420, 520, '#9AD4FF', 9, 6); c.save(); c.beginPath(); c.rect(560, 260, 420, 520); c.clip(); palm(c, 840, 900, .55, t, '#2F9E44', -.1, 2); c.restore();
    for (let i = 0; i < 12; i++) box(c, 560, 270 + i*42, 420, 16, 'rgba(255,255,255,.75)', 3, 0);
    // Florida map pinned with red pins
    box(c, 40, 240, 420, 500, '#FFF4D6', 8, 6); c.save(); c.translate(250, 520); c.scale(.36, .36); SN.floridaShape(c, '#8CE99A'); c.restore();
    for (const [px, py] of [[330, 660], [300, 600], [350, 640]]) dot(c, px, py, 12, '#E03131', 4);
    text(c, 'SNAIL PATROL', 250, 290, 46, {font:FONT_T, weight:400, color:'#D7261E'});
    // calendar 1973
    box(c, 1020, 300, 200, 240, '#FFFFFF', 7, 6); box(c, 1020, 300, 200, 70, '#E03131', 7, 6); text(c, '1973', 1120, 336, 50, {font:FONT_T, weight:400, color:'#FFFFFF'});
    // ceiling fan
    c.save(); c.translate(540, 40); line(c, [[0, -100], [0, 0]], 10); for (let i = 0; i < 4; i++){ c.save(); c.rotate(t*9 + i*TAU/4); c.beginPath(); c.ellipse(130, 0, 130, 22, 0, 0, TAU); c.fillStyle = '#8C5A30'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); } dot(c, 0, 0, 30, '#ADB5BD', 6); c.restore();
  });
  L(c, cam, .75, c => {
    // filing cabinet + plant
    box(c, -60, 900, 260, 640, '#868E96', 8, 6); for (let i = 0; i < 4; i++){ box(c, -40, 930 + i*150, 220, 130, '#ADB5BD', 6, 4); box(c, 40, 980 + i*150, 60, 18, '#495057', 4, 4); }
    c.save(); c.translate(120, 900); for (let i = 0; i < 5; i++){ c.save(); c.rotate(-1.2 + i*.6 + Math.sin(t + i)*.05); c.beginPath(); c.ellipse(0, -90, 30, 90, 0, 0, TAU); c.fillStyle = '#40C057'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); } box(c, -60, -20, 120, 90, '#E8590C', 6, 8); c.restore();
  });
  L(c, cam, 1, c => {
    if (o.who) o.who(c);
    // desk
    box(c, 300, 1500, 1000, 60, '#8C5A30', 8, 6); box(c, 340, 1560, 40, 500, '#6B4423', 6, 0); box(c, 1200, 1560, 40, 500, '#6B4423', 6, 0);
    // coffee mug with steam + papers
    box(c, 1060, 1400, 90, 100, '#FFFFFF', 6, 10); c.beginPath(); c.arc(1150, 1450, 26, -1.3, 1.3); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
    for (let i = 0; i < 3; i++){ const ph = (t*.6 + i/3) % 1; c.save(); c.globalAlpha = 1 - ph; line(c, [[1090 + i*16, 1390 - ph*120], [1100 + i*16 + Math.sin(ph*8)*10, 1350 - ph*120]], 6, '#F1F3F5'); c.restore(); }
    for (let i = 0; i < 3; i++){ c.save(); c.translate(900 - i*10, 1490 - i*8); c.rotate(-.05 + i*.04); box(c, -110, -10, 220, 20, '#FFFDF5', 4, 2); c.restore(); }
    if (o.phone !== false) P.rotary(c, o.phoneX ?? 760, 1500, .9, t, o.ring || 0, {handset:o.handset !== false});
    if (o.front) o.front(c);
  });
};

// ---------------------------------------------------------------- FLORIDA MAP
SN.floridaShape = function(c, col){
  c.beginPath(); c.moveTo(-700, -620); c.lineTo(80, -640); c.lineTo(160, -560); c.quadraticCurveTo(260, -420, 320, -150); c.quadraticCurveTo(380, 120, 360, 360); c.quadraticCurveTo(340, 520, 240, 600); c.quadraticCurveTo(160, 640, 120, 560);
  c.quadraticCurveTo(60, 400, -20, 280); c.quadraticCurveTo(-90, 150, -90, -10); c.quadraticCurveTo(-120, -200, -200, -300); c.quadraticCurveTo(-300, -380, -450, -400); c.quadraticCurveTo(-600, -410, -700, -360); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 12; c.strokeStyle = OL; c.stroke();
};
SET.florida = function(c, t, cam, o = {}){
  L(c, cam, .5, c => {
    fillAll(c, mix('#4DABF7', '#7A1E1E', (o.red || 0)*.5));
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; const R = rng(4); for (let i = 0; i < 40; i++){ const wx = -400 + R()*1900 + Math.sin(t + i)*10, wy = -200 + R()*2400; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 20, wy - 14, wx + 40, wy); c.quadraticCurveTo(wx + 60, wy + 14, wx + 80, wy); c.stroke(); }
  });
  L(c, cam, .8, c => {
    c.save(); c.translate(480, 880); SN.floridaShape(c, mix('#8CE99A', '#FF8787', (o.red || 0)*.6));
    // keys dotted south
    for (let i = 0; i < 7; i++) dot(c, 180 - i*70, 680 + i*16, 14 - i, mix('#8CE99A', '#FF8787', (o.red || 0)*.6), 5);
    // little palms + Miami pin
    for (const [px, py] of [[-120, -200], [100, -60], [200, 200], [-40, 100]]) palm(c, px, py, .18, t, '#2F9E44', 0, px);
    c.restore();
    const mk = o.pin ?? 1; if (mk > 0){ c.save(); c.translate(840, 1240 - (1 - easeBack(clamp(mk)))*200); dot(c, 0, -60, 46, '#E03131', 8); dot(c, 0, -60, 16, '#FFFFFF', 4); poly(c, [[-30, -30], [30, -30], [0, 20]], '#E03131', 7); c.restore();
      text(c, 'MIAMI', 840, 1330, 70, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14}); }
    text(c, 'FLORIDA', 360, 560, 110, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:18, rot:-.05});
    if (o.mid) o.mid(c);
  });
};

// ---------------------------------------------------------------- PAPER (graphics backdrop)
SET.paper = function(c, t, cam, o = {}){
  L(c, cam, .5, c => {
    fillAll(c, o.bg || '#FFF1D6');
    c.save(); c.translate(540, 900); c.rotate(t*.08); c.fillStyle = o.ray || 'rgba(255,190,90,.22)'; for (let i = 0; i < 16; i++){ c.rotate(TAU/16); c.beginPath(); c.moveTo(0, 0); c.lineTo(-180, -2400); c.lineTo(180, -2400); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = 'rgba(160,110,50,.08)'; const R = rng(3); for (let i = 0; i < 160; i++){ c.beginPath(); c.arc(-400 + R()*1900, -400 + R()*2700, 2 + R()*4, 0, TAU); c.fill(); }
    // little doodles so it never feels empty
    if (o.doodles !== false){ const RR = rng(11); c.globalAlpha = .22; for (let i = 0; i < 10; i++){ P.miniSnail(c, -200 + RR()*1500, 100 + RR()*1700, .7, t + i, {flip:RR() < .5}); } c.globalAlpha = 1; }
  });
};
SN.palm = palm; SN.hibiscus = hibiscus; SN.flamingo = flamingo; SN.house = house; SN.butterfly = butterfly;
})();
