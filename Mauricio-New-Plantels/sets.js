'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — story sets: full, layered backgrounds drawn in
//  the same flat cartoon style (outlines, no blur). Registered into FX.BG
//  (and FX.BGF for the layer in front of the characters), so any template
//  takes them as `bg:{type:'street', ...}`.
//
//    street  medieval town street / square (Strasbourg 1518): half-timbered
//            houses with onlookers in the windows, the cathedral spire, cobbles,
//            market stalls, barrels, a well, banners. Front layer: pennant garland.
//            o.light 'day' | 'dusk' | 'night' (torches, lit windows) | 'grey' (gloomy)
//            o.seed (which houses), o.gaps [slot indices left open: a view down a side street; slot i spans x ≈ i*334-160 .. +334]
//            o.spire (x of the cathedral, null = none), o.spireS (its size), o.ground (y of the house line)
//            o.props [['stall', x, {goods:'bread'|'veg'|'empty'|'cloth'}], ['barrels', x], ['well', x], ['cart', x], ['crates', x]]
//            o.stage {x, y, w, at} a wooden stage (y = its top), it slams up at `at` (local seconds)
//            o.onlookers 0..1 how many windows have people in them; o.front false = no garland
//    hall    guild hall: timber walls, gothic windows with light shafts, Strasbourg banners,
//            chandelier, tiled floor. Front layer: the council table with candles and papers.
//    road    hills outside the city: winding road up to a chapel (shrine) on a hilltop,
//            Vosges mountains, trees, the city and its spire far away. FX.ROAD_PATH = the road.
//
//  Parallax: templates that pass o._cam = {fx, fy, z} (the camera focus and zoom; `scene`
//  does) get far layers that move and zoom less than near ones.
// =====================================================================
(function(){
const {W, H, TAU, OL, clamp, lerp, prog, easeOut, easeBack, rng, text} = FX;

// ---------------------------------------------------------------- light
const LIGHT = {dusk:{rgb:[150,70,95], k:.26}, night:{rgb:[22,30,72], k:.6}, grey:{rgb:[118,122,128], k:.46, desat:.55}};
const _lc = {};
function L(o, hex){
  const m = LIGHT[o.light]; if (!m || hex[0] !== '#') return hex;
  const key = o.light + hex; if (_lc[key]) return _lc[key];
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (m.desat){ const y = .3*r + .59*g + .11*b; r = lerp(r, y, m.desat); g = lerp(g, y, m.desat); b = lerp(b, y, m.desat); }
  r = lerp(r, m.rgb[0], m.k); g = lerp(g, m.rgb[1], m.k); b = lerp(b, m.rgb[2], m.k);
  return (_lc[key] = '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''));
}
const night = o => o.light === 'night';

// ---------------------------------------------------------------- parallax layers
function camOf(o){ return o._cam || {fx:W/2, fy:H/2, z:1}; }
// draw fn inside a layer at depth d (0 = infinitely far, 1 = the characters' plane, >1 = in front)
function layer(c, o, d, fn){
  const k = camOf(o); c.save();
  const zz = Math.pow(k.z, d - 1);
  c.translate(k.fx, k.fy); c.scale(zz, zz); c.translate(-k.fx, -k.fy);
  c.translate((k.fx - W/2)*(1 - d), (k.fy - H/2)*(1 - d)*.55);
  fn(view(c)); c.restore();
}
function view(c){ const m = c.getTransform().inverse(); const a = m.transformPoint({x:0, y:0}), b = m.transformPoint({x:W, y:H}); return {x0:Math.min(a.x, b.x) - 40, x1:Math.max(a.x, b.x) + 40, y0:Math.min(a.y, b.y) - 40, y1:Math.max(a.y, b.y) + 40}; }
function poly(c, pts){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
function lightGlow(c, x, y, r, col){ const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2*r, 2*r); }

// ---------------------------------------------------------------- sky
const SKY = {day:['#5DADE8', '#CBEBFB'], dusk:['#3A2C6E', '#F49A57'], night:['#070C26', '#26306C'], grey:['#7F8C98', '#C5CCD1']};
const STARS = (() => { const r = rng(21); return Array.from({length:140}, () => [r()*2400 - 700, r()*1300 - 200, r()*2.4 + .7, r()*TAU]); })();
function sky(c, o, t){
  layer(c, o, .04, v => {
    const g = c.createLinearGradient(0, -200, 0, 1250); const [a, b] = SKY[o.light] || SKY.day; g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(v.x0 - 200, v.y0 - 200, v.x1 - v.x0 + 400, v.y1 - v.y0 + 400);
    if (night(o)){
      for (const [x, y, r, p] of STARS){ c.globalAlpha = .45 + .55*Math.abs(Math.sin(t*1.3 + p)); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      c.globalAlpha = 1; const mx = o.moonX ?? 250, my = o.moonY ?? 260;
      lightGlow(c, mx, my, 260, 'rgba(255,245,210,.28)'); c.fillStyle = '#FFF6D8'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.arc(mx, my, 84, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(190,180,140,.45)'; for (const [x, y, r] of [[-26, -18, 18], [24, 20, 13], [18, -30, 8]]){ c.beginPath(); c.arc(mx + x, my + y, r, 0, TAU); c.fill(); }
    } else {
      if (o.light === 'dusk'){ lightGlow(c, 820, 900, 520, 'rgba(255,190,90,.5)'); c.fillStyle = '#FFD27A'; c.beginPath(); c.arc(820, 900, 110, 0, TAU); c.fill(); }
      const cl = o.light === 'grey' ? '#DADFE2' : o.light === 'dusk' ? '#F7B9A0' : '#FFFFFF';
      for (const [x0, y, s, v] of [[60, 210, 1.15, 10], [700, 120, .9, 7], [420, 420, 1.3, 13], [980, 330, 1, 9], [-260, 380, .8, 6]]){
        const x = ((x0 + t*v + 600) % 2400) - 900;
        c.fillStyle = 'rgba(0,0,0,.06)'; for (const [dx, dy, r] of [[0, 8, 66], [74, -22, 78], [152, 8, 62], [78, 26, 64]]){ c.beginPath(); c.arc(x + dx*s, y + dy*s + 10, r*s, 0, TAU); c.fill(); }
        c.fillStyle = cl; for (const [dx, dy, r] of [[0, 0, 66], [74, -30, 78], [152, 0, 62], [78, 18, 64]]){ c.beginPath(); c.arc(x + dx*s, y + dy*s, r*s, 0, TAU); c.fill(); }
      }
    }
  });
}

// ---------------------------------------------------------------- Strasbourg cathedral (one spire, pink sandstone)
function cathedral(c, o, x, base, s){
  c.save(); c.translate(x, base); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = L(o, '#5B3530'); c.lineWidth = 6;
  const st = L(o, '#D99A88'), stD = L(o, '#B8766A'), stL = L(o, '#EDB7A6'), dark = L(o, '#5B3530');
  // nave roof behind
  c.fillStyle = L(o, '#7A4F48'); poly(c, [[150, -470], [520, -470], [560, -380], [150, -380]]); c.fill(); c.stroke();
  // facade
  c.fillStyle = st; c.beginPath(); c.rect(-180, -600, 360, 600); c.fill(); c.stroke();
  c.fillStyle = stD; for (const bx of [-180, -64, 40, 150]){ c.fillRect(bx, -600, 26, 600); }
  c.fillStyle = stL; for (const bx of [-174, -58, 46, 156]) c.fillRect(bx, -600, 6, 600);
  // rose window + arches
  c.fillStyle = dark; c.beginPath(); c.moveTo(-90, -250); c.lineTo(-90, -400); c.quadraticCurveTo(0, -520, 90, -400); c.lineTo(90, -250); c.closePath(); c.fill();
  c.fillStyle = L(o, night(o) ? '#F2C14E' : '#3D6E9E'); c.beginPath(); c.arc(0, -390, 64, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = dark; c.lineWidth = 5; for (let i = 0; i < 12; i++){ const a = i*TAU/12; c.beginPath(); c.moveTo(0, -390); c.lineTo(Math.cos(a)*64, -390 + Math.sin(a)*64); c.stroke(); }
  c.fillStyle = st; c.beginPath(); c.arc(0, -390, 16, 0, TAU); c.fill(); c.stroke();
  // gallery of small arches
  c.fillStyle = dark; for (let i = 0; i < 9; i++){ const ax = -160 + i*40; c.beginPath(); c.moveTo(ax, -520); c.lineTo(ax, -560); c.quadraticCurveTo(ax + 12, -578, ax + 24, -560); c.lineTo(ax + 24, -520); c.closePath(); c.fill(); }
  // lancet windows on the towers
  for (const tx of [-140, 100]) for (let j = 0; j < 2; j++){ c.beginPath(); c.moveTo(tx, -150 - j*200); c.lineTo(tx, -250 - j*200); c.quadraticCurveTo(tx + 20, -290 - j*200, tx + 40, -250 - j*200); c.lineTo(tx + 40, -150 - j*200); c.closePath(); c.fill(); }
  c.strokeStyle = L(o, '#5B3530'); c.lineWidth = 6;
  // platform balustrade
  c.fillStyle = stL; c.beginPath(); c.rect(-190, -624, 380, 24); c.fill(); c.stroke();
  // north tower: octagon
  c.fillStyle = st; c.beginPath(); c.rect(-176, -880, 150, 260); c.fill(); c.stroke();
  c.fillStyle = dark; for (const wx of [-152, -104]){ c.beginPath(); c.moveTo(wx, -650); c.lineTo(wx, -820); c.quadraticCurveTo(wx + 14, -846, wx + 28, -820); c.lineTo(wx + 28, -650); c.closePath(); c.fill(); }
  // corner stair turrets
  for (const tx of [-190, -24]){ c.fillStyle = stD; c.beginPath(); c.rect(tx - 14, -900, 28, 280); c.fill(); c.stroke(); c.fillStyle = st; poly(c, [[tx - 16, -900], [tx, -950], [tx + 16, -900]]); c.fill(); c.stroke(); }
  // spire: stepped openwork pyramid
  const sx = -101, sb = -880, sh = 330;
  c.fillStyle = st; poly(c, [[sx - 72, sb], [sx, sb - sh], [sx + 72, sb]]); c.fill(); c.stroke();
  c.save(); poly(c, [[sx - 72, sb], [sx, sb - sh], [sx + 72, sb]]); c.clip();
  c.strokeStyle = dark; c.lineWidth = 4; for (let i = 1; i < 8; i++){ const y = sb - i*sh/8; c.beginPath(); c.moveTo(sx - 80, y); c.lineTo(sx + 80, y); c.stroke(); }
  c.lineWidth = 3; for (let i = -4; i <= 4; i++){ c.beginPath(); c.moveTo(sx + i*18, sb); c.lineTo(sx, sb - sh); c.stroke(); }
  c.restore();
  for (let i = 1; i < 8; i++){ const y = sb - i*sh/8, hw = 72*(1 - i/8); c.fillStyle = stL; for (const sxx of [-1, 1]){ c.beginPath(); c.arc(sx + sxx*hw, y, 6, 0, TAU); c.fill(); } }
  c.strokeStyle = L(o, '#5B3530'); c.lineWidth = 6; c.beginPath(); c.moveTo(sx, sb - sh); c.lineTo(sx, sb - sh - 40); c.moveTo(sx - 14, sb - sh - 24); c.lineTo(sx + 14, sb - sh - 24); c.stroke();
  // south tower stub
  c.fillStyle = st; c.beginPath(); c.rect(40, -660, 140, 40); c.fill(); c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- half-timbered houses
const WALLS = ['#F2E3C4', '#E8B96A', '#F0C2B0', '#B9D3E6', '#CFE0B4', '#F5DDA0', '#E9CFE0', '#F7EEDC', '#E79E7E', '#BFD8C8'];
const SHUT = ['#2F6F4F', '#A23E48', '#2E5E8C', '#6B4226', '#3A7D6E', '#B5651D'];
const ROOFS = ['#B5543A', '#A0442E', '#8E3B2A', '#C4623F', '#7A3B2B'];
const SIGNS = ['pretzel', 'boot', 'mug', 'key', 'scissors', 'fish'];
function houseSpec(seed){
  const r = rng(seed*7919 + 13); const pick = a => a[Math.floor(r()*a.length)];
  return {seed, w:286 + Math.floor(r()*40), floors:r() < .5 ? 3 : 4, fh:150 + Math.floor(r()*18), wall:pick(WALLS), beam:r() < .7 ? '#4A2E1C' : '#6B3A24', roof:pick(ROOFS), shut:pick(SHUT),
    gable:r() < .62, pitch:.78 + r()*.22, sign:r() < .45 ? pick(SIGNS) : null, boxes:r() < .7, alley:r() < .22, stork:r() < .12, ground:r() < .5 ? 'stone' : 'shop', r};
}
function signIcon(c, kind){
  c.strokeStyle = OL; c.lineWidth = 4; c.fillStyle = '#C68B4E';
  switch (kind){
    case 'pretzel': c.lineWidth = 9; c.strokeStyle = '#8B5A2B'; c.beginPath(); c.moveTo(-20, 18); c.bezierCurveTo(-40, -10, -26, -30, -6, -14); c.lineTo(14, 18); c.moveTo(20, 18); c.bezierCurveTo(40, -10, 26, -30, 6, -14); c.lineTo(-14, 18); c.stroke(); break;
    case 'boot': c.fillStyle = '#3A2418'; poly(c, [[-12, -26], [8, -26], [8, 8], [26, 14], [26, 24], [-12, 24]]); c.fill(); c.stroke(); break;
    case 'mug': c.fillStyle = '#E8B931'; c.beginPath(); c.rect(-18, -18, 30, 40); c.fill(); c.stroke(); c.beginPath(); c.arc(16, 2, 10, -1.4, 1.4); c.stroke(); c.fillStyle = '#FFF'; c.beginPath(); c.ellipse(-3, -20, 18, 7, 0, 0, TAU); c.fill(); c.stroke(); break;
    case 'key': c.fillStyle = '#E8B931'; c.beginPath(); c.arc(-14, 0, 11, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 7; c.strokeStyle = OL; c.beginPath(); c.moveTo(-3, 0); c.lineTo(24, 0); c.moveTo(16, 0); c.lineTo(16, 10); c.stroke(); break;
    case 'scissors': c.lineWidth = 5; c.beginPath(); c.moveTo(-20, -18); c.lineTo(18, 14); c.moveTo(18, -18); c.lineTo(-20, 14); c.stroke(); c.fillStyle = '#ADB5BD'; for (const s of [-1, 1]){ c.beginPath(); c.arc(-20, s*16, 7, 0, TAU); c.fill(); c.stroke(); } break;
    case 'fish': c.fillStyle = '#74A9CF'; c.beginPath(); c.ellipse(-2, 0, 22, 12, 0, 0, TAU); c.fill(); c.stroke(); poly(c, [[18, 0], [30, -12], [30, 12]]); c.fill(); c.stroke(); break;
  }
}
function windowDraw(c, o, x, y, w, h, hs, lit, person, t){
  const shut = L(o, hs.shut);
  // shutters
  c.fillStyle = shut; c.strokeStyle = OL; c.lineWidth = 4;
  for (const sx of [-1, 1]){ const xx = sx < 0 ? x - w/2 - 26 : x + w/2; c.beginPath(); c.rect(xx, y, 26, h); c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let k = 1; k < 4; k++){ c.beginPath(); c.moveTo(xx + 4, y + k*h/4); c.lineTo(xx + 22, y + k*h/4); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 4; }
  // frame + glass or a person
  c.fillStyle = L(o, '#E9DCC0'); c.beginPath(); c.rect(x - w/2 - 5, y - 5, w + 10, h + 10); c.fill(); c.stroke();
  if (person){
    c.fillStyle = lit ? '#7A4A1E' : L(o, '#3B2A22'); c.beginPath(); c.rect(x - w/2, y, w, h); c.fill();
    c.save(); c.beginPath(); c.rect(x - w/2, y, w, h); c.clip();
    const bob = Math.sin(t*2.2 + person.ph)*3;
    CAST.toon(c, person.spec, x + person.dx, y + h + 82 + bob, .22, {t, expr:person.expr, noShadow:true, armL:'down', armR:'down', blink:((t + person.ph) % 3.4) > 3.28, look:person.look});
    c.restore(); c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.rect(x - w/2, y, w, h); c.stroke();
  } else {
    c.fillStyle = lit ? '#FFD36B' : L(o, '#8FB3CC'); c.beginPath(); c.rect(x - w/2, y, w, h); c.fill();
    if (!lit){ c.fillStyle = 'rgba(255,255,255,.35)'; poly(c, [[x - w/2 + 6, y + h - 10], [x - w/2 + 6, y + h*.45], [x + 2, y + 6], [x + 16, y + 6]]); c.fill(); }
    c.strokeStyle = L(o, '#5A4632'); c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h); c.moveTo(x - w/2, y + h*.45); c.lineTo(x + w/2, y + h*.45); c.stroke();
    c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.rect(x - w/2, y, w, h); c.stroke();
  }
  // sill + flower box
  c.fillStyle = L(o, '#8B5A2B'); c.beginPath(); c.rect(x - w/2 - 12, y + h + 4, w + 24, 10); c.fill(); c.stroke();
  if (hs.boxes){ c.fillStyle = L(o, '#7A4A1E'); c.beginPath(); c.rect(x - w/2 - 6, y + h + 14, w + 12, 20); c.fill(); c.stroke();
    for (let i = 0; i < 6; i++){ const fx = x - w/2 + i*(w/5); c.fillStyle = L(o, '#3E8E41'); c.beginPath(); c.arc(fx, y + h + 10, 8, 0, TAU); c.fill(); c.fillStyle = L(o, i % 2 ? '#E03131' : '#F06595'); c.beginPath(); c.arc(fx + 4, y + h + 4, 6, 0, TAU); c.fill(); c.lineWidth = 2; c.stroke(); } c.lineWidth = 4; }
}
const FOLK_EX = ['wow', 'huh', 'scared', 'shock', 'uhoh', 'wow', 'huh'];
function house(c, o, x0, base, hs, t, idx){
  const r = rng(hs.seed*31 + 7); const n = hs.floors, fh = hs.fh, gf = 196, jet = 9;
  const wall = L(o, hs.wall), beam = L(o, hs.beam), lit = night(o);
  c.lineJoin = 'round';
  const fl = k => ({xa:x0 - k*jet, xb:x0 + hs.w + k*jet, ya:base - gf - k*fh, yb:base - gf - (k - 1)*fh});
  const topK = n - 1, T = fl(topK), topY = T.ya;
  // ---- roof (behind the walls)
  const rc = L(o, hs.roof), rcD = L(o, '#5A2418');
  if (hs.gable){
    const cx = (T.xa + T.xb)/2, ph = (T.xb - T.xa)*hs.pitch, peak = topY - ph;
    // gable wall
    c.fillStyle = wall; poly(c, [[T.xa, topY], [cx, peak], [T.xb, topY]]); c.fill();
    c.save(); poly(c, [[T.xa, topY], [cx, peak], [T.xb, topY]]); c.clip();
    c.strokeStyle = beam; c.lineWidth = 12; c.beginPath(); c.moveTo(T.xa, topY - 4); c.lineTo(T.xb, topY - 4); c.moveTo(cx, peak); c.lineTo(cx, topY); c.moveTo(T.xa + 40, topY); c.lineTo(cx - 10, peak + 60); c.moveTo(T.xb - 40, topY); c.lineTo(cx + 10, peak + 60); c.moveTo(T.xa, topY - ph*.42); c.lineTo(T.xb, topY - ph*.42); c.stroke();
    c.restore();
    // attic window
    const aw = 40, ah = 50, ay = topY - ph*.38;
    c.fillStyle = lit ? '#FFD36B' : L(o, '#8FB3CC'); c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.rect(cx - aw/2, ay, aw, ah); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx, ay); c.lineTo(cx, ay + ah); c.stroke();
    // roof edges (verge boards with tiles)
    c.lineCap = 'round';
    for (const [lw, col] of [[56, OL], [44, rc]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(T.xa - 16, topY + 6); c.lineTo(cx, peak - 10); c.lineTo(T.xb + 16, topY + 6); c.stroke(); }
    c.strokeStyle = rcD; c.lineWidth = 3; for (let k = .1; k < 1; k += .12){ for (const s of [-1, 1]){ const px = lerp(cx, s < 0 ? T.xa - 16 : T.xb + 16, k), py = lerp(peak - 10, topY + 6, k); c.beginPath(); c.moveTo(px - 14, py - s*0 - 10); c.lineTo(px + 14, py + 10); c.stroke(); } }
    c.lineCap = 'butt';
    if (hs.stork){ c.save(); c.translate(cx, peak - 34); c.fillStyle = L(o, '#8B5A2B'); c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 46, 16, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(4, -26, 18, 22, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(-10, -56, 11, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E8590C'; poly(c, [[-20, -58], [-48, -52], [-20, -52]]); c.fill(); c.stroke(); c.fillStyle = OL; c.beginPath(); c.arc(-12, -58, 2.5, 0, TAU); c.fill(); c.fillStyle = OL; c.beginPath(); c.moveTo(10, -14); c.quadraticCurveTo(30, -20, 26, -4); c.fill(); c.restore(); }
  } else {
    const rh = 190, xa = T.xa - 18, xb = T.xb + 18;
    c.fillStyle = rc; c.strokeStyle = OL; c.lineWidth = 6; poly(c, [[xa, topY + 4], [xa + 60, topY - rh], [xb - 60, topY - rh], [xb, topY + 4]]); c.fill(); c.stroke();
    c.save(); poly(c, [[xa, topY + 4], [xa + 60, topY - rh], [xb - 60, topY - rh], [xb, topY + 4]]); c.clip(); c.strokeStyle = rcD; c.lineWidth = 3;
    for (let y = topY - rh + 18, row = 0; y < topY; y += 22, row++){ c.beginPath(); c.moveTo(xa, y); c.lineTo(xb, y); c.stroke(); for (let x = xa + (row % 2)*14; x < xb; x += 28){ c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 22); c.stroke(); } }
    c.restore();
    // dormers ("eyes" of Alsace roofs)
    for (const dx of hs.w > 305 ? [-.22, .22] : [0]){ const dcx = (xa + xb)/2 + dx*(xb - xa), dy = topY - rh*.45; c.fillStyle = wall; c.strokeStyle = OL; c.lineWidth = 4; poly(c, [[dcx - 32, dy + 34], [dcx - 32, dy], [dcx, dy - 28], [dcx + 32, dy], [dcx + 32, dy + 34]]); c.fill(); c.stroke(); c.fillStyle = lit ? '#FFD36B' : L(o, '#8FB3CC'); c.beginPath(); c.rect(dcx - 16, dy, 32, 26); c.fill(); c.stroke(); c.fillStyle = rc; poly(c, [[dcx - 42, dy + 4], [dcx, dy - 38], [dcx + 42, dy + 4], [dcx + 34, dy + 8], [dcx, dy - 26], [dcx - 34, dy + 8]]); c.fill(); c.stroke(); }
    // chimney
    const chx = xb - 90; c.fillStyle = L(o, '#A8553D'); c.beginPath(); c.rect(chx, topY - rh - 60, 40, 90); c.fill(); c.stroke(); c.fillStyle = L(o, '#5A2418'); c.beginPath(); c.rect(chx - 6, topY - rh - 70, 52, 16); c.fill(); c.stroke();
  }
  // ---- upper floors (jettied, timber framed)
  for (let k = topK; k >= 1; k--){
    const F = fl(k);
    c.fillStyle = wall; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.rect(F.xa, F.ya, F.xb - F.xa, F.yb - F.ya); c.fill();
    const nw = hs.w > 304 ? 3 : 2, ww = 58, wh = 78, wy = F.ya + 30;
    const xs = Array.from({length:nw}, (_, i) => F.xa + (F.xb - F.xa)*(i + 1)/(nw + 1));
    // beams
    c.save(); c.beginPath(); c.rect(F.xa, F.ya, F.xb - F.xa, F.yb - F.ya); c.clip();
    c.fillStyle = beam; c.fillRect(F.xa, F.ya, F.xb - F.xa, 13); c.fillRect(F.xa, F.yb - 15, F.xb - F.xa, 15); c.fillRect(F.xa, wy + wh + 14, F.xb - F.xa, 10);
    c.fillRect(F.xa, F.ya, 13, F.yb - F.ya); c.fillRect(F.xb - 13, F.ya, 13, F.yb - F.ya);
    c.strokeStyle = beam; c.lineWidth = 10; c.lineCap = 'butt';
    for (let i = 0; i < nw; i++){ const x = xs[i];
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s*(ww/2 + 34), F.ya + 8); c.lineTo(x + s*(ww/2 + 34), F.yb - 8); c.stroke(); }
      // St Andrew's cross under the window
      const y1 = wy + wh + 22, y2 = F.yb - 14; c.beginPath(); c.moveTo(x - ww/2 - 8, y1); c.lineTo(x + ww/2 + 8, y2); c.moveTo(x + ww/2 + 8, y1); c.lineTo(x - ww/2 - 8, y2); c.stroke();
    }
    // braces between the windows
    for (let i = 0; i <= nw; i++){ const xl = i === 0 ? F.xa + 10 : xs[i - 1] + ww/2 + 34, xr = i === nw ? F.xb - 10 : xs[i] - ww/2 - 34; if (xr - xl < 24) continue; c.beginPath(); c.moveTo(xl, F.yb - 14); c.lineTo(xr, F.ya + 12); c.stroke(); }
    c.restore();
    c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.rect(F.xa, F.ya, F.xb - F.xa, F.yb - F.ya); c.stroke();
    // windows
    xs.forEach((x, i) => {
      const pr = rng(hs.seed*97 + k*13 + i)(); let person = null;
      if (pr < (o.onlookers ?? .3)){ const pr2 = rng(hs.seed*61 + k*7 + i); person = {spec:CAST.folkRandom(hs.seed*11 + k*5 + i), expr:FOLK_EX[Math.floor(pr2()*FOLK_EX.length)], ph:pr2()*6, dx:(pr2() - .5)*8, look:o.look || [(pr2() - .5)*1.4, .5]}; }
      windowDraw(c, o, x, wy, ww, wh, hs, lit && pr > .35, person, t);
    });
  }
  // ---- ground floor
  const G = fl(0); G.ya = base - gf; G.yb = base;
  c.fillStyle = L(o, hs.ground === 'stone' ? '#CBBBA0' : hs.wall); c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.rect(G.xa, G.ya, G.xb - G.xa, gf); c.fill();
  if (hs.ground === 'stone'){ c.strokeStyle = L(o, '#A8977C'); c.lineWidth = 3; for (let y = G.ya + 30, row = 0; y < base; y += 30, row++){ c.beginPath(); c.moveTo(G.xa, y); c.lineTo(G.xb, y); c.stroke(); for (let x = G.xa + (row % 2)*30; x < G.xb; x += 60){ c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y); c.stroke(); } } }
  c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.rect(G.xa, G.ya, G.xb - G.xa, gf); c.stroke();
  c.fillStyle = beam; c.beginPath(); c.rect(G.xa - 8, G.ya - 10, G.xb - G.xa + 16, 18); c.fill(); c.stroke();
  // door (arched, planks)
  const dx = G.xa + (r() < .5 ? 40 : hs.w - 130), dw = 90, dh = 150;
  c.fillStyle = L(o, '#5A3A22'); c.beginPath(); c.moveTo(dx, base); c.lineTo(dx, base - dh + 40); c.quadraticCurveTo(dx + dw/2, base - dh - 18, dx + dw, base - dh + 40); c.lineTo(dx + dw, base); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = L(o, '#3A2416'); c.lineWidth = 3; for (let i = 1; i < 4; i++){ c.beginPath(); c.moveTo(dx + i*dw/4, base); c.lineTo(dx + i*dw/4, base - dh + 22); c.stroke(); }
  c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(dx + 8, base - 100); c.lineTo(dx + 50, base - 100); c.moveTo(dx + 8, base - 40); c.lineTo(dx + 50, base - 40); c.stroke(); c.fillStyle = '#E8B931'; c.beginPath(); c.arc(dx + dw - 16, base - 70, 6, 0, TAU); c.fill(); c.stroke();
  // shop window with a counter and goods
  const sx = dx < G.xa + 100 ? G.xa + 160 : G.xa + 30, sw2 = Math.min(130, G.xb - sx - 20);
  if (sw2 > 70){ c.fillStyle = lit ? '#FFC94D' : L(o, '#3B2A22'); c.beginPath(); c.rect(sx, base - 150, sw2, 80); c.fill(); c.stroke();
    c.fillStyle = L(o, '#8B5A2B'); c.beginPath(); c.rect(sx - 10, base - 70, sw2 + 20, 16); c.fill(); c.stroke();
    if (!o.empty){ for (let i = 0; i < 4; i++){ c.fillStyle = L(o, ['#D9A066', '#E8590C', '#C9A227', '#B5651D'][i]); c.beginPath(); c.ellipse(sx + 18 + i*(sw2 - 30)/3, base - 80, 14, 10, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke(); c.lineWidth = 5; } } }
  // hanging sign on an iron bracket
  if (hs.sign){ const bx = hs.gable ? G.xb - 10 : G.xa + 10, sd = hs.gable ? 1 : -1, by = G.ya - 40;
    c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + sd*90, by); c.moveTo(bx, by + 30); c.lineTo(bx + sd*40, by); c.stroke();
    c.save(); c.translate(bx + sd*66, by); c.rotate(Math.sin(t*1.7 + idx)*.08); c.lineWidth = 3; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-14, 16); c.moveTo(14, 0); c.lineTo(14, 16); c.stroke();
    c.fillStyle = L(o, '#E9C46A'); c.lineWidth = 5; c.beginPath(); c.roundRect(-38, 16, 76, 70, 10); c.fill(); c.stroke(); c.translate(0, 51); c.scale(.85, .85); signIcon(c, hs.sign); c.restore(); }
  // wall torch at night
  if (lit){ const tx = hs.gable ? G.xa + 18 : G.xb - 18, ty = G.ya - 70; c.strokeStyle = OL; c.lineWidth = 12; c.beginPath(); c.moveTo(tx, ty + 70); c.lineTo(tx + (hs.gable ? 18 : -18), ty); c.stroke(); c.strokeStyle = '#6B4226'; c.lineWidth = 6; c.stroke(); torchFlame(c, tx + (hs.gable ? 20 : -20), ty - 4, t + idx, 1); }
}
function torchFlame(c, x, y, t, s){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.globalCompositeOperation = 'lighter'; lightGlow(c, 0, -30, 230, 'rgba(255,160,60,.42)'); c.restore();
  const f = Math.sin(t*17)*6 + Math.sin(t*31)*3;
  c.fillStyle = '#FF7A1A'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-26, -44, f, -78); c.quadraticCurveTo(30, -40, 20, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#FFD43B'; c.beginPath(); c.moveTo(-9, -2); c.quadraticCurveTo(-10, -30, f*.6, -46); c.quadraticCurveTo(14, -26, 10, -2); c.closePath(); c.fill();
  c.restore();
}
// distant rooftops (hazy silhouettes between and behind the houses)
function farRoofs(c, o, v, base, seed){
  const r0 = Math.floor(v.x0/150) - 1, r1 = Math.ceil(v.x1/150) + 1, col = L(o, o.light === 'night' ? '#2C3566' : '#C9A7A0'), colD = L(o, o.light === 'night' ? '#222A55' : '#B39089');
  c.strokeStyle = L(o, '#7E6460'); c.lineWidth = 4;
  for (let i = r0; i <= r1; i++){ const r = rng(i*131 + seed); const w = 140 + r()*60, h = 130 + r()*160, x = i*150 + r()*30;
    c.fillStyle = r() < .5 ? col : colD; poly(c, [[x, base], [x, base - h], [x + w/2, base - h - w*.7], [x + w, base - h], [x + w, base]]); c.fill(); c.stroke();
    c.fillStyle = L(o, night(o) && r() < .5 ? '#F2C14E' : '#8C7470'); c.fillRect(x + w/2 - 9, base - h + 20, 18, 24); }
}

// ---------------------------------------------------------------- street furniture
function stall(c, o, x, base, opt, t){
  const goods = opt.goods || 'bread', a1 = L(o, opt.a || '#C0392B'), a2 = L(o, opt.b || '#F4EBD8');
  c.strokeStyle = OL; c.lineWidth = 6; c.lineJoin = 'round';
  // posts
  c.fillStyle = L(o, '#7A4A1E'); for (const px of [-150, 140]){ c.beginPath(); c.rect(x + px, base - 300, 12, 300); c.fill(); c.stroke(); }
  // table
  c.fillStyle = L(o, '#A0682E'); c.beginPath(); c.rect(x - 170, base - 150, 340, 30); c.fill(); c.stroke();
  c.fillStyle = L(o, '#7A4A1E'); c.beginPath(); c.rect(x - 160, base - 120, 320, 120); c.fill(); c.stroke();
  c.strokeStyle = L(o, '#5A3418'); c.lineWidth = 3; for (let i = 1; i < 6; i++){ c.beginPath(); c.moveTo(x - 160 + i*53, base - 120); c.lineTo(x - 160 + i*53, base); c.stroke(); }
  c.strokeStyle = OL; c.lineWidth = 6;
  // goods
  if (goods === 'bread'){ for (let i = 0; i < 6; i++){ const gx = x - 130 + i*52, gy = base - 162; c.fillStyle = L(o, '#D9A066'); c.beginPath(); c.ellipse(gx, gy, 24, 16, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); c.strokeStyle = L(o, '#A0682E'); c.lineWidth = 3; c.beginPath(); c.moveTo(gx - 10, gy - 6); c.lineTo(gx - 4, gy + 4); c.moveTo(gx + 2, gy - 8); c.lineTo(gx + 8, gy + 2); c.stroke(); c.strokeStyle = OL; } }
  else if (goods === 'veg'){ for (let i = 0; i < 7; i++){ const gx = x - 135 + i*45, gy = base - 166; c.fillStyle = L(o, ['#6A994E', '#E8590C', '#C0392B', '#D4A017'][i % 4]); c.lineWidth = 4; c.beginPath(); c.arc(gx, gy, 19, 0, TAU); c.fill(); c.stroke(); } }
  else if (goods === 'cloth'){ for (let i = 0; i < 4; i++){ c.fillStyle = L(o, ['#2E86AB', '#C0392B', '#D4A017', '#6A994E'][i]); c.lineWidth = 4; c.beginPath(); c.roundRect(x - 140 + i*72, base - 190, 62, 40, 10); c.fill(); c.stroke(); } }
  else { // empty baskets
    for (const gx of [x - 90, x + 70]){ c.fillStyle = L(o, '#B08D5A'); c.lineWidth = 4; c.beginPath(); c.moveTo(gx - 46, base - 196); c.lineTo(gx + 46, base - 196); c.lineTo(gx + 36, base - 150); c.lineTo(gx - 36, base - 150); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = L(o, '#8B6B3A'); c.lineWidth = 3; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(gx - 42 + k*3, base - 184 + k*12); c.lineTo(gx + 42 - k*3, base - 184 + k*12); c.stroke(); } c.strokeStyle = OL; c.fillStyle = L(o, '#5A4632'); c.beginPath(); c.ellipse(gx, base - 196, 46, 9, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); }
    c.lineWidth = 6; }
  // striped awning
  const ay = base - 330, sw = Math.sin(t*2 + x)*3;
  c.save(); poly(c, [[x - 190, ay + 70 + sw], [x - 160, ay], [x + 160, ay], [x + 190, ay + 70 + sw]]); c.clip();
  for (let i = -6; i < 8; i++){ c.fillStyle = i % 2 ? a1 : a2; c.fillRect(x - 200 + i*48 + 160, ay - 10, 48, 100); }
  c.restore(); c.strokeStyle = OL; poly(c, [[x - 190, ay + 70 + sw], [x - 160, ay], [x + 160, ay], [x + 190, ay + 70 + sw]]); c.stroke();
  c.beginPath(); c.moveTo(x - 190, ay + 70 + sw); for (let i = 0; i <= 8; i++){ const xx = x - 190 + i*380/8; c.quadraticCurveTo(xx - 24, ay + 96 + sw, xx, ay + 70 + sw); } c.fillStyle = a1; c.fill(); c.stroke();
}
function barrel(c, o, x, base, s = 1){
  c.save(); c.translate(x, base); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 6;
  c.fillStyle = L(o, '#9C6B3A'); c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-64, -70, -50, -140); c.lineTo(50, -140); c.quadraticCurveTo(64, -70, 50, 0); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = L(o, '#6E4A26'); c.lineWidth = 3; for (const xx of [-24, 0, 24]){ c.beginPath(); c.moveTo(xx, -136); c.quadraticCurveTo(xx*1.2, -70, xx, -4); c.stroke(); }
  c.strokeStyle = OL; c.lineWidth = 6; c.fillStyle = L(o, '#4A4E57'); for (const yy of [-118, -30]){ c.beginPath(); c.moveTo(-56, yy); c.quadraticCurveTo(0, yy + 8, 56, yy); c.lineTo(56, yy + 12); c.quadraticCurveTo(0, yy + 20, -56, yy + 12); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = L(o, '#B5814A'); c.beginPath(); c.ellipse(0, -140, 50, 12, 0, 0, TAU); c.fill(); c.stroke();
  c.restore();
}
function crates(c, o, x, base){
  c.strokeStyle = OL; c.lineWidth = 6;
  for (const [dx, dy, s] of [[-60, 0, 110], [56, 0, 100], [-6, -110, 96]]){ c.fillStyle = L(o, '#C8955A'); c.beginPath(); c.rect(x + dx - s/2, base + dy - s, s, s); c.fill(); c.stroke(); c.strokeStyle = L(o, '#8B5A2B'); c.lineWidth = 5; c.beginPath(); c.moveTo(x + dx - s/2 + 6, base + dy - 6); c.lineTo(x + dx + s/2 - 6, base + dy - s + 6); c.stroke(); c.strokeStyle = OL; c.lineWidth = 6; }
}
function well(c, o, x, base, t){
  c.strokeStyle = OL; c.lineWidth = 6;
  c.fillStyle = L(o, '#6B4226'); for (const px of [-110, 98]){ c.beginPath(); c.rect(x + px, base - 330, 14, 250); c.fill(); c.stroke(); }
  c.fillStyle = L(o, '#A0442E'); poly(c, [[x - 150, base - 300], [x, base - 400], [x + 150, base - 300]]); c.fill(); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(x, base - 300); c.lineTo(x, base - 190 + Math.sin(t*2)*4); c.stroke(); c.lineWidth = 5; c.fillStyle = L(o, '#8B5A2B'); c.beginPath(); c.rect(x - 22, base - 190 + Math.sin(t*2)*4, 44, 36); c.fill(); c.stroke();
  c.lineWidth = 6; c.fillStyle = L(o, '#BFB3A0'); c.beginPath(); c.moveTo(x - 130, base); c.lineTo(x - 130, base - 110); c.quadraticCurveTo(x, base - 140, x + 130, base - 110); c.lineTo(x + 130, base); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = L(o, '#8E8270'); c.lineWidth = 3; for (let y = base - 80; y < base; y += 30){ c.beginPath(); c.moveTo(x - 130, y); c.lineTo(x + 130, y); c.stroke(); for (let xx = x - 130 + (y % 60 ? 0 : 26); xx < x + 130; xx += 52){ c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + 30); c.stroke(); } }
  c.strokeStyle = OL; c.lineWidth = 6; c.fillStyle = L(o, '#8E8270'); c.beginPath(); c.ellipse(x, base - 112, 130, 22, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#1B2430'; c.beginPath(); c.ellipse(x, base - 112, 104, 14, 0, 0, TAU); c.fill();
}
function cart(c, o, x, base){
  c.strokeStyle = OL; c.lineWidth = 6;
  c.fillStyle = L(o, '#A0682E'); c.beginPath(); c.rect(x - 150, base - 180, 260, 90); c.fill(); c.stroke();
  c.strokeStyle = L(o, '#6E4A26'); c.lineWidth = 3; for (let i = 1; i < 5; i++){ c.beginPath(); c.moveTo(x - 150 + i*52, base - 180); c.lineTo(x - 150 + i*52, base - 90); c.stroke(); }
  c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 110, base - 120); c.lineTo(x + 250, base - 60); c.stroke();
  c.fillStyle = L(o, '#E3C16F'); c.lineWidth = 5; for (let i = 0; i < 5; i++){ c.beginPath(); c.arc(x - 120 + i*50, base - 186, 26, Math.PI, 0); c.fill(); c.stroke(); }
  for (const wx of [x - 90, x + 60]){ c.fillStyle = L(o, '#7A4A1E'); c.lineWidth = 6; c.beginPath(); c.arc(wx, base - 56, 56, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 4; for (let k = 0; k < 6; k++){ const a = k*Math.PI/3; c.beginPath(); c.moveTo(wx, base - 56); c.lineTo(wx + Math.cos(a)*50, base - 56 + Math.sin(a)*50); c.stroke(); } c.fillStyle = OL; c.beginPath(); c.arc(wx, base - 56, 10, 0, TAU); c.fill(); }
}
// wooden stage (top surface at y), slams up at `at`
function stage(c, o, S, t){
  const lt = o._lt ?? 99, k = S.at == null ? 1 : easeBack(prog(lt, S.at, S.at + .3)); if (k <= 0) return;
  const x = S.x ?? 540, w = S.w ?? 760, y = S.y ?? 1470, h = S.h ?? 170, dy = (1 - k)*(h + 260);
  c.save(); c.beginPath(); c.rect(x - w/2 - 200, y - 900, w + 400, h + 900); c.clip(); c.translate(0, dy);
  c.strokeStyle = OL; c.lineWidth = 7; c.lineJoin = 'round';
  // back posts with a garland
  for (const px of [x - w/2 + 30, x + w/2 - 30]){ c.fillStyle = L(o, '#7A4A1E'); c.beginPath(); c.rect(px - 9, y - 400, 18, 400); c.fill(); c.stroke(); c.fillStyle = L(o, '#C0392B'); poly(c, [[px + 9, y - 396], [px + 70, y - 376], [px + 9, y - 356]]); c.fill(); c.lineWidth = 4; c.stroke(); c.lineWidth = 7; }
  pennants(c, o, x - w/2 + 30, y - 380, x + w/2 - 30, y - 380, 70, t, 12);
  // platform
  c.fillStyle = L(o, '#C8955A'); poly(c, [[x - w/2, y], [x - w/2 + 30, y - 40], [x + w/2 - 30, y - 40], [x + w/2, y]]); c.fill(); c.stroke();
  c.strokeStyle = L(o, '#8B5A2B'); c.lineWidth = 3; for (let i = 1; i < 4; i++){ const yy = y - i*10; c.beginPath(); c.moveTo(x - w/2 + i*8, yy); c.lineTo(x + w/2 - i*8, yy); c.stroke(); }
  c.strokeStyle = OL; c.lineWidth = 7;
  c.fillStyle = L(o, '#A0682E'); c.beginPath(); c.rect(x - w/2, y, w, h); c.fill(); c.stroke();
  c.strokeStyle = L(o, '#6E4A26'); c.lineWidth = 4; for (let xx = x - w/2 + 46; xx < x + w/2; xx += 46){ c.beginPath(); c.moveTo(xx, y + 4); c.lineTo(xx, y + h - 4); c.stroke(); }
  c.strokeStyle = OL; c.lineWidth = 7; c.fillStyle = L(o, '#7A4A1E'); c.beginPath(); c.rect(x - w/2 - 8, y - 4, w + 16, 22); c.fill(); c.stroke();
  // bunting along the front edge
  for (let i = 0; i < 10; i++){ const bx = x - w/2 + 20 + i*(w - 40)/9; c.fillStyle = L(o, ['#C0392B', '#F4EBD8', '#D4A017', '#2E86AB'][i % 4]); c.lineWidth = 4; poly(c, [[bx - 28, y + 18], [bx + 28, y + 18], [bx, y + 62]]); c.fill(); c.stroke(); }
  c.restore();
}
function pennants(c, o, x0, y0, x1, y1, sag, t, n){
  c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1)/2, (y0 + y1)/2 + sag*2, x1, y1); c.stroke();
  for (let i = 0; i < n; i++){ const u = (i + .5)/n, px = lerp(x0, x1, u), py = lerp(y0, y1, u) + sag*4*u*(1 - u), sw = Math.sin(t*3 + i)*6;
    c.fillStyle = L(o, ['#C0392B', '#F4EBD8', '#D4A017', '#2E86AB', '#6A994E'][i % 5]); poly(c, [[px - 22, py], [px + 22, py], [px + sw, py + 52]]); c.fill(); c.stroke(); }
}

// ---------------------------------------------------------------- cobblestones (each row has its own depth: true floor parallax)
function cobbles(c, o, y0, v){
  const k = camOf(o);
  c.fillStyle = L(o, '#8C8173'); c.fillRect(v.x0 - 400, y0, v.x1 - v.x0 + 800, v.y1 - y0 + 600);
  const tones = [L(o, '#B3A794'), L(o, '#A39684'), L(o, '#C2B6A2')], edge = L(o, '#6B6155');
  let y = y0 + 4, row = 0;
  while (y < Math.max(v.y1, y0 + 200) + 40 && row < 80){
    const h = 12 + (y - y0)*.085, sw = h*1.75, d = clamp(.62 + (y - y0)/1000*.6, .6, 1.25);
    const off = (k.fx - W/2)*(1 - d) + (row % 2)*sw*.5;
    const paths = [new Path2D(), new Path2D(), new Path2D()];
    const xs = Math.floor((v.x0 - 200 - off)/sw), xe = Math.ceil((v.x1 + 200 - off)/sw);
    for (let i = xs; i <= xe; i++){ const x = i*sw + off, j = ((i*7 + row*3) % 3 + 3) % 3; paths[j].roundRect(x + 2, y + 2, sw - 4, h - 3, h*.38); }
    for (let j = 0; j < 3; j++){ c.fillStyle = tones[j]; c.fill(paths[j]); c.strokeStyle = edge; c.lineWidth = Math.max(1.5, h*.09); c.stroke(paths[j]); }
    y += h; row++;
  }
  // curb along the house line
  c.fillStyle = L(o, '#7A6F62'); c.fillRect(v.x0 - 400, y0 - 6, v.x1 - v.x0 + 800, 14);
}

// ---------------------------------------------------------------- STREET
FX.BG.street = function(c, t, o){
  const base = o.ground ?? 1180, seed = o.seed ?? 1;
  sky(c, o, t);
  // cathedral far away
  if (o.spire !== null) layer(c, o, .16, v => cathedral(c, o, o.spire ?? 760, base - 20, o.spireS ?? .8));
  layer(c, o, .34, v => farRoofs(c, o, v, base - 60, seed));
  // the houses
  layer(c, o, .58, v => {
    const SL = 334, i0 = Math.floor((v.x0 - 60)/SL) - 1, i1 = Math.ceil((v.x1 + 60)/SL);
    c.fillStyle = L(o, '#8C8173'); c.fillRect(v.x0, base - 4, v.x1 - v.x0, 700);   // pavement under the houses (no gaps when the camera moves)
    for (let i = i0; i <= i1; i++){ if ((o.gaps || []).includes(i)) continue; const hs = houseSpec(seed*1000 + i + 500); house(c, o, i*SL + (SL - hs.w)/2 - 160, base, hs, t, i); }
    if (o.light === 'night' || o.light === 'dusk'){ c.fillStyle = o.light === 'night' ? 'rgba(10,14,40,.25)' : 'rgba(80,30,60,.12)'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, base - v.y0); }
  });
  // ground
  layer(c, o, 1, v => cobbles(c, o, base + 6, v));
  // street furniture
  layer(c, o, .8, v => {
    for (const p of (o.props || [])){ const [type, x, opt = {}] = p, yb = (opt.y ?? base + 150);
      if (type === 'stall') stall(c, o, x, yb, opt, t); else if (type === 'barrels'){ barrel(c, o, x - 46, yb, .9); barrel(c, o, x + 50, yb + 14, 1); }
      else if (type === 'barrel') barrel(c, o, x, yb, opt.s || 1); else if (type === 'crates') crates(c, o, x, yb); else if (type === 'well') well(c, o, x, yb, t); else if (type === 'cart') cart(c, o, x, yb);
      else if (type === 'banner'){ c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(x, yb); c.lineTo(x, yb - 520); c.stroke(); coatBanner(c, o, x + 4, yb - 510, 1, t); }
    }
  });
  if (o.stage) stage(c, o, o.stage, t);
  if (night(o)) { c.save(); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(8,10,40,.12)'; c.fillRect(-2000, -2000, W + 4000, H + 4000); c.restore(); }
};
FX.BGF.street = function(c, t, o){
  if (o.front === false) return;
  layer(c, o, 1.3, v => {
    const g = o.garland ?? (v.y0 + 190);
    if (g !== false){ pennants(c, o, v.x0 - 100, g - 40, (v.x0 + v.x1)/2, g + 10, 40, t, 9); pennants(c, o, (v.x0 + v.x1)/2, g + 10, v.x1 + 100, g - 50, 40, t + 1, 9); }
    for (const p of (o.fg || [])){ const [type, x, opt = {}] = p; if (type === 'barrel') barrel(c, o, x, opt.y ?? 2010, opt.s ?? 1.6); if (type === 'crates') crates(c, o, x, opt.y ?? 2000); if (type === 'torch'){ c.strokeStyle = OL; c.lineWidth = 16; c.beginPath(); c.moveTo(x, opt.y ?? 2000); c.lineTo(x, (opt.y ?? 2000) - 420); c.stroke(); c.strokeStyle = '#6B4226'; c.lineWidth = 8; c.stroke(); torchFlame(c, x, (opt.y ?? 2000) - 424, t, 1.4); } }
  });
};

// Strasbourg banner: white with a red diagonal band
function coatBanner(c, o, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 6;
  const sw = Math.sin(t*2.4)*8;
  const shape = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(150, 0); c.lineTo(150 + sw*.5, 200); c.lineTo(75 + sw, 240); c.lineTo(sw*.5, 200); c.closePath(); };
  c.fillStyle = L(o, '#F7F3EA'); shape(); c.fill(); c.save(); shape(); c.clip(); c.strokeStyle = L(o, '#D0312D'); c.lineWidth = 46; c.beginPath(); c.moveTo(-20, -10); c.lineTo(190, 250); c.stroke(); c.restore(); shape(); c.stroke();
  c.fillStyle = L(o, '#7A4A1E'); c.beginPath(); c.rect(-12, -12, 174, 16); c.fill(); c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- HALL (guild hall interior)
FX.BG.hall = function(c, t, o){
  const floorY = o.floor ?? 1300;
  layer(c, o, .55, v => {
    c.fillStyle = L(o, '#EADFC6'); c.fillRect(v.x0 - 300, v.y0 - 300, v.x1 - v.x0 + 600, floorY - v.y0 + 300);
    // timber framing on the wall
    c.fillStyle = L(o, '#5A3A22'); for (let x = Math.floor(v.x0/270)*270 - 270; x < v.x1 + 270; x += 270){ c.fillRect(x, v.y0 - 300, 22, floorY - v.y0 + 300); }
    c.fillRect(v.x0 - 300, 520, v.x1 - v.x0 + 600, 18);
    // gothic windows with light
    for (const wx of o.windows || [150, 930]){
      c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = L(o, '#B8A98E'); c.beginPath(); c.moveTo(wx - 110, 1000); c.lineTo(wx - 110, 430); c.quadraticCurveTo(wx, 250, wx + 110, 430); c.lineTo(wx + 110, 1000); c.closePath(); c.fill(); c.stroke();
      const win = () => { c.beginPath(); c.moveTo(wx - 86, 980); c.lineTo(wx - 86, 440); c.quadraticCurveTo(wx, 290, wx + 86, 440); c.lineTo(wx + 86, 980); c.closePath(); };
      c.fillStyle = night(o) ? '#1B2350' : L(o, '#CFEAF5'); win(); c.fill();
      c.save(); win(); c.clip(); c.strokeStyle = L(o, '#6E7F86'); c.lineWidth = 3; for (let k = -12; k < 14; k++){ c.beginPath(); c.moveTo(wx - 100 + k*30, 280); c.lineTo(wx - 100 + k*30 + 700, 980); c.moveTo(wx + 100 - k*30, 280); c.lineTo(wx + 100 - k*30 - 700, 980); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(wx - 86, 440, 40, 540); c.restore();
      c.strokeStyle = OL; c.lineWidth = 6; win(); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(wx, 330); c.lineTo(wx, 980); c.stroke();
    }
    // banners + coat of arms
    for (const bx of o.banners || [330, 600]) coatBanner(c, o, bx, 180, 1.05, t + bx);
    // shield on the beam above the door / fireplace
    c.save(); c.translate(o.shieldX ?? 540, 680); c.strokeStyle = OL; c.lineWidth = 7; const sh = () => { c.beginPath(); c.moveTo(-80, -90); c.lineTo(80, -90); c.lineTo(80, 10); c.quadraticCurveTo(80, 80, 0, 110); c.quadraticCurveTo(-80, 80, -80, 10); c.closePath(); };
    c.fillStyle = '#F7F3EA'; sh(); c.fill(); c.save(); sh(); c.clip(); c.strokeStyle = '#D0312D'; c.lineWidth = 40; c.beginPath(); c.moveTo(-90, -100); c.lineTo(90, 110); c.stroke(); c.restore(); sh(); c.stroke(); c.restore();
    // wainscot
    c.fillStyle = L(o, '#6B4226'); c.fillRect(v.x0 - 300, 1000, v.x1 - v.x0 + 600, floorY - 1000);
    c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(v.x0 - 300, 1000); c.lineTo(v.x1 + 300, 1000); c.stroke();
    c.strokeStyle = L(o, '#4A2E1C'); c.lineWidth = 5; for (let x = Math.floor(v.x0/120)*120 - 120; x < v.x1 + 120; x += 120){ c.strokeRect(x + 14, 1030, 92, floorY - 1060); }
    // ceiling beams
    c.fillStyle = L(o, '#4A2E1C'); c.fillRect(v.x0 - 300, v.y0 - 300, v.x1 - v.x0 + 600, 430 - v.y0);
    c.fillStyle = L(o, '#5A3A22'); for (let x = Math.floor(v.x0/180)*180 - 180; x < v.x1 + 180; x += 180){ c.fillRect(x, 60, 70, 70); }
    c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(v.x0 - 300, 130); c.lineTo(v.x1 + 300, 130); c.stroke();
  });
  // light shafts from the windows (flat translucent shapes)
  if (!night(o)) layer(c, o, .75, v => { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,240,190,.10)'; for (const wx of o.windows || [150, 930]){ poly(c, [[wx - 80, 450], [wx + 80, 450], [wx + 340, floorY + 500], [wx + 60, floorY + 500]]); c.fill(); } c.restore(); });
  // floor
  layer(c, o, 1, v => {
    c.fillStyle = L(o, '#A88A68'); c.fillRect(v.x0 - 400, floorY, v.x1 - v.x0 + 800, v.y1 - floorY + 400);
    let y = floorY, row = 0; const k = camOf(o);
    while (y < v.y1 + 40 && row < 40){ const h = 26 + (y - floorY)*.16, d = clamp(.6 + (y - floorY)/900*.6, .6, 1.25), off = (k.fx - W/2)*(1 - d), sw = h*2.2;
      const p = new Path2D(); for (let i = Math.floor((v.x0 - 200 - off)/sw); i <= Math.ceil((v.x1 + 200 - off)/sw); i++) if ((i + row) % 2 === 0) p.rect(i*sw + off, y, sw, h);
      c.fillStyle = L(o, '#7E6448'); c.fill(p); y += h; row++; }
    c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(v.x0 - 400, floorY); c.lineTo(v.x1 + 400, floorY); c.stroke();
  });
  // chandelier
  layer(c, o, .85, v => { const cx = o.chX ?? 540; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, -100); c.lineTo(cx, 250); c.stroke(); for (const s of [-1, 1]){ c.beginPath(); c.moveTo(cx, 200); c.lineTo(cx + s*150, 300); c.stroke(); }
    c.fillStyle = L(o, '#3A2A1C'); c.beginPath(); c.ellipse(cx, 300, 170, 26, 0, 0, TAU); c.fill(); c.stroke();
    for (let i = 0; i < 5; i++){ const x = cx - 140 + i*70; c.fillStyle = '#F7F3EA'; c.beginPath(); c.rect(x - 9, 236, 18, 50); c.fill(); c.lineWidth = 4; c.stroke(); torchFlame(c, x, 236, t + i*.7, .32); } });
};
FX.BGF.hall = function(c, t, o){
  if (o.front === false) return;
  const ty = o.tableY ?? 1500;
  layer(c, o, 1.12, v => {
    c.strokeStyle = OL; c.lineWidth = 8; c.lineJoin = 'round';
    c.fillStyle = L(o, '#8B5A2B'); poly(c, [[v.x0 - 200, ty], [v.x1 + 200, ty], [v.x1 + 200, ty + 36], [v.x0 - 200, ty + 36]]); c.fill(); c.stroke();
    c.fillStyle = L(o, o.cloth || '#2F5D50'); c.beginPath(); c.moveTo(v.x0 - 200, ty + 30); c.lineTo(v.x1 + 200, ty + 30); c.lineTo(v.x1 + 200, ty + 480);
    for (let x = v.x1 + 200; x > v.x0 - 200; x -= 90) c.quadraticCurveTo(x - 45, ty + 510, x - 90, ty + 480);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(v.x0 - 200, ty + 44, v.x1 - v.x0 + 400, 18); c.fillStyle = L(o, '#E8B931'); c.fillRect(v.x0 - 200, ty + 80, v.x1 - v.x0 + 400, 10);
    // things on the table
    for (const [x, kind] of o.items || [[160, 'candle'], [300, 'papers'], [760, 'goblet'], [930, 'candle'], [640, 'ink']]){
      if (kind === 'candle'){ c.fillStyle = L(o, '#B08D5A'); c.lineWidth = 5; c.beginPath(); c.ellipse(x, ty - 4, 40, 10, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#F7F3EA'; c.beginPath(); c.rect(x - 14, ty - 110, 28, 106); c.fill(); c.stroke(); torchFlame(c, x, ty - 110, t + x, .45); }
      else if (kind === 'papers'){ c.fillStyle = '#F4EBD8'; c.lineWidth = 4; for (let i = 0; i < 3; i++){ c.save(); c.translate(x + i*30, ty - 8 - i*5); c.rotate(-.1 + i*.1); c.beginPath(); c.rect(-60, -10, 120, 14); c.fill(); c.stroke(); c.restore(); } }
      else if (kind === 'goblet'){ c.fillStyle = L(o, '#E8B931'); c.lineWidth = 5; c.beginPath(); c.moveTo(x - 30, ty - 110); c.lineTo(x + 30, ty - 110); c.quadraticCurveTo(x + 28, ty - 60, x + 6, ty - 50); c.lineTo(x + 6, ty - 14); c.lineTo(x + 26, ty - 2); c.lineTo(x - 26, ty - 2); c.lineTo(x - 6, ty - 14); c.lineTo(x - 6, ty - 50); c.quadraticCurveTo(x - 28, ty - 60, x - 30, ty - 110); c.closePath(); c.fill(); c.stroke(); }
      else if (kind === 'ink'){ c.fillStyle = '#1B1B2A'; c.lineWidth = 5; c.beginPath(); c.rect(x - 22, ty - 40, 44, 38); c.fill(); c.stroke(); c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.moveTo(x + 4, ty - 36); c.quadraticCurveTo(x + 30, ty - 120, x + 70, ty - 160); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 6; c.stroke(); }
    }
  });
};

// ---------------------------------------------------------------- ROAD (to the shrine on the hill)
const ROAD = [[150, 2100, 1.25], [300, 1820, 1.05], [560, 1600, .9], [760, 1430, .74], [600, 1250, .6], [420, 1110, .5], [560, 960, .42], [720, 850, .36]];
FX.ROAD_PATH = ROAD;
function tree(c, o, x, y, s, k){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 6;
  c.fillStyle = L(o, '#7A4A1E'); c.beginPath(); c.rect(-14, -120, 28, 120); c.fill(); c.stroke();
  const g = L(o, ['#3E8E41', '#5FA84B', '#2F7A4F', '#6DAF5A'][k % 4]), gd = L(o, '#2C6B33');
  for (const [dx, dy, r] of [[-50, -150, 70], [50, -160, 72], [0, -230, 84], [-20, -170, 70]]){ c.fillStyle = g; c.beginPath(); c.arc(dx, dy, r, 0, TAU); c.fill(); c.stroke(); }
  c.fillStyle = g; for (const [dx, dy, r] of [[-50, -150, 66], [50, -160, 68], [0, -230, 80], [-20, -170, 66]]){ c.beginPath(); c.arc(dx, dy, r, 0, TAU); c.fill(); }
  c.fillStyle = gd; c.globalAlpha = .35; c.beginPath(); c.arc(30, -150, 50, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.restore();
}
function chapel(c, o, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 7; c.lineJoin = 'round';
  if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; lightGlow(c, 0, -200, 520, `rgba(255,220,120,${.25 + .1*Math.sin(t*3)})`); c.restore(); }
  const st = L(o, '#E6DAC1'), stD = L(o, '#C9B999'), roof = L(o, '#A0442E');
  // nave
  c.fillStyle = st; c.beginPath(); c.rect(-40, -200, 260, 200); c.fill(); c.stroke();
  c.fillStyle = roof; poly(c, [[-60, -196], [-20, -300], [220, -300], [250, -196]]); c.fill(); c.stroke();
  c.fillStyle = L(o, '#3B2A22'); for (const wx of [40, 120, 190]){ c.beginPath(); c.moveTo(wx, -60); c.lineTo(wx, -130); c.quadraticCurveTo(wx + 14, -154, wx + 28, -130); c.lineTo(wx + 28, -60); c.closePath(); c.fill(); }
  // tower
  c.fillStyle = st; c.beginPath(); c.rect(-140, -330, 120, 330); c.fill(); c.stroke();
  c.fillStyle = stD; c.fillRect(-136, -326, 18, 322);
  c.fillStyle = roof; poly(c, [[-156, -326], [-80, -520], [-4, -326]]); c.fill(); c.stroke();
  c.lineWidth = 8; c.beginPath(); c.moveTo(-80, -520); c.lineTo(-80, -580); c.moveTo(-100, -556); c.lineTo(-60, -556); c.stroke(); c.lineWidth = 7;
  c.fillStyle = L(o, '#3B2A22'); c.beginPath(); c.moveTo(-104, -240); c.lineTo(-104, -280); c.quadraticCurveTo(-80, -310, -56, -280); c.lineTo(-56, -240); c.closePath(); c.fill();
  c.fillStyle = '#E8B931'; c.save(); c.translate(-80, -270); c.rotate(Math.sin(t*4)*.25); c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-14, -26, 0, -26); c.quadraticCurveTo(14, -26, 14, 0); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke(); c.restore();
  // door
  c.fillStyle = L(o, '#5A3A22'); c.lineWidth = 6; c.beginPath(); c.moveTo(-104, 0); c.lineTo(-104, -100); c.quadraticCurveTo(-80, -136, -56, -100); c.lineTo(-56, 0); c.closePath(); c.fill(); c.stroke();
  c.restore();
}
FX.BG.road = function(c, t, o){
  sky(c, o, t);
  // mountains
  layer(c, o, .08, v => { for (const [col, yb, amp, ph] of [['#8FA9C8', 760, 170, 0], ['#7C9A7E', 860, 130, 2]]){ c.fillStyle = L(o, col); c.strokeStyle = L(o, '#5E7A6A'); c.lineWidth = 5; c.beginPath(); c.moveTo(v.x0 - 400, 2000); for (let x = v.x0 - 400; x <= v.x1 + 400; x += 40) c.lineTo(x, yb - amp*Math.abs(Math.sin(x*.004 + ph)) - amp*.4*Math.sin(x*.011 + ph)); c.lineTo(v.x1 + 400, 2000); c.closePath(); c.fill(); c.stroke(); } });
  // the city far away
  layer(c, o, .14, v => { const cx = o.cityX ?? 110; c.save(); c.translate(cx, 930); c.scale(.32, .32); cathedral(c, o, 0, 0, .9); c.restore(); c.fillStyle = L(o, '#C9A7A0'); c.strokeStyle = L(o, '#7E6460'); c.lineWidth = 3; for (let i = 0; i < 7; i++){ const x = cx - 150 + i*45, h = 40 + (i*37 % 30); poly(c, [[x, 935], [x, 935 - h], [x + 20, 935 - h - 22], [x + 40, 935 - h], [x + 40, 935]]); c.fill(); c.stroke(); } });
  // the hill with the chapel
  layer(c, o, .3, v => {
    c.fillStyle = L(o, '#8CC152'); c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(v.x0 - 400, 1300); c.quadraticCurveTo(300, 1060, 560, 900); c.quadraticCurveTo(760, 780, 980, 860); c.quadraticCurveTo(1200, 960, v.x1 + 400, 1000); c.lineTo(v.x1 + 400, 2400); c.lineTo(v.x0 - 400, 2400); c.closePath(); c.fill(); c.stroke();
    chapel(c, o, o.chapelX ?? 760, 850, o.chapelS ?? .62, t);
    for (const [x, y, s, k] of [[380, 1010, .42, 0], [1010, 900, .4, 1], [-60, 1180, .5, 2]]) tree(c, o, x, y, s, k);
  });
  // near hills + the road
  layer(c, o, .6, v => {
    c.fillStyle = L(o, '#6FB04A'); c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(v.x0 - 400, 1420); c.quadraticCurveTo(200, 1300, 520, 1340); c.quadraticCurveTo(860, 1380, v.x1 + 400, 1240); c.lineTo(v.x1 + 400, 2600); c.lineTo(v.x0 - 400, 2600); c.closePath(); c.fill(); c.stroke();
    // road
    const P = ROAD; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [col, add] of [[OL, 14], [L(o, '#D9C08F'), 0]]){ for (let i = 0; i < P.length - 1; i++){ const a = P[i], b = P[i + 1]; c.strokeStyle = col; c.lineWidth = 230*(a[2] + b[2])/2 + add; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
    c.fillStyle = L(o, '#BFA372'); const r = rng(5); for (let i = 0; i < 60; i++){ const k = r()*(P.length - 1.01), j = Math.floor(k), u = k - j, a = P[j], b = P[j + 1], s = lerp(a[2], b[2], u); c.beginPath(); c.ellipse(lerp(a[0], b[0], u) + (r() - .5)*150*s, lerp(a[1], b[1], u) + (r() - .5)*40*s, 9*s, 5*s, 0, 0, TAU); c.fill(); }
    // fence + wayside cross + trees
    c.strokeStyle = OL; c.lineWidth = 6; c.fillStyle = L(o, '#8B5A2B'); for (let i = 0; i < 6; i++){ const x = 840 + i*60, y = 1330 - i*14; c.beginPath(); c.rect(x - 7, y - 70, 14, 70); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(830, 1290); c.lineTo(1150, 1220); c.moveTo(830, 1310); c.lineTo(1150, 1240); c.stroke();
    c.fillStyle = L(o, '#8B5A2B'); c.beginPath(); c.rect(242, 1170, 16, 150); c.fill(); c.stroke(); c.beginPath(); c.rect(212, 1200, 76, 14); c.fill(); c.stroke();
    for (const [x, y, s, k] of [[60, 1460, .8, 3], [1000, 1420, .85, 1], [1180, 1500, .9, 0]]) tree(c, o, x, y, s, k);
  });
  // flowers / grass in the near field
  layer(c, o, .95, v => { const r = rng(9); for (let i = 0; i < 70; i++){ const x = v.x0 + r()*(v.x1 - v.x0), y = 1450 + r()*700; if (Math.abs(x - lerp(150, 560, clamp((2100 - y)/500))) < 160) continue; c.strokeStyle = L(o, '#3E7A2E'); c.lineWidth = 4; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x - 2, y - 22); c.moveTo(x + 6, y); c.lineTo(x + 2, y - 18); c.stroke(); if (r() < .4){ c.fillStyle = L(o, ['#F4F1DE', '#FFD43B', '#E07A5F'][i % 3]); c.beginPath(); c.arc(x, y - 22, 6, 0, TAU); c.fill(); } } });
};
FX.BGF.road = function(c, t, o){
  if (o.front === false) return;
  layer(c, o, 1.3, v => { for (const [x, y, s] of [[v.x0 + 40, 2040, 1.2], [v.x1 - 30, 2060, 1.3]]){ c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OL; c.lineWidth = 6; for (const [dx, dy, r, col] of [[-60, -60, 80, '#2F7A4F'], [40, -80, 90, '#3E8E41'], [0, -150, 70, '#5FA84B']]){ c.fillStyle = L(o, col); c.beginPath(); c.arc(dx, dy, r, 0, TAU); c.fill(); c.stroke(); } c.restore(); } });
};

// ---------------------------------------------------------------- icons for these stories
const I = FX.ICONS;
I.note = (c, t, o, F) => { c.beginPath(); c.ellipse(-40, 60, 42, 32, -.4, 0, TAU); F(o.color || '#2B2D42'); c.beginPath(); c.ellipse(60, 30, 42, 32, -.4, 0, TAU); F(o.color || '#2B2D42'); c.lineWidth = 16; c.beginPath(); c.moveTo(-6, 50); c.lineTo(-6, -90); c.lineTo(94, -120); c.lineTo(94, 20); c.stroke(); c.lineWidth = 9; };
I.drum = (c, t, o, F) => { c.beginPath(); c.rect(-90, -50, 180, 110); F('#B5651D'); c.save(); c.strokeStyle = '#F2E3C6'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 6; i++){ c.moveTo(-84 + i*32, -44); c.lineTo(-68 + i*32, 54); } c.stroke(); c.restore(); c.beginPath(); c.ellipse(0, -50, 90, 24, 0, 0, TAU); F('#F2E3C6'); c.lineWidth = 12; c.beginPath(); c.moveTo(-40, -110); c.lineTo(10, -60); c.moveTo(70, -120); c.lineTo(30, -64); c.stroke(); c.lineWidth = 9; };
I.party = (c, t, o, F) => { c.beginPath(); c.moveTo(-70, 90); c.lineTo(10, -90); c.lineTo(80, 60); c.closePath(); F('#E64980'); c.save(); c.clip(); c.fillStyle = '#FFD43B'; for (let i = 0; i < 4; i++) c.fillRect(-100, -50 + i*44, 220, 14); c.restore(); c.beginPath(); c.moveTo(-70, 90); c.lineTo(10, -90); c.lineTo(80, 60); c.closePath(); c.stroke(); for (const [x, y, col] of [[-80, -70, '#3A86FF'], [70, -90, '#2FB344'], [100, -20, '#FFD43B'], [-100, 10, '#E03131']]){ c.beginPath(); c.rect(x - 9, y - 9, 18, 18); F(col); } };
I.bread = (c, t, o, F) => { c.beginPath(); c.moveTo(-120, 40); c.bezierCurveTo(-130, -60, -40, -90, 0, -86); c.bezierCurveTo(40, -90, 130, -60, 120, 40); c.quadraticCurveTo(0, 70, -120, 40); c.closePath(); F('#D9A066'); c.save(); c.strokeStyle = '#A0682E'; c.lineWidth = 8; for (const x of [-60, -10, 40]){ c.beginPath(); c.moveTo(x - 10, -60); c.lineTo(x + 20, -20); c.stroke(); } c.restore();
  if (o.mold){ c.save(); c.beginPath(); c.moveTo(-120, 40); c.bezierCurveTo(-130, -60, -40, -90, 0, -86); c.bezierCurveTo(40, -90, 130, -60, 120, 40); c.quadraticCurveTo(0, 70, -120, 40); c.clip(); for (const [x, y, r] of [[-70, -30, 34], [20, -50, 26], [70, 10, 38], [-20, 20, 22], [100, -40, 18]]){ c.fillStyle = '#7FA650'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#5C7F38'; c.beginPath(); c.arc(x + r*.2, y + r*.1, r*.5, 0, TAU); c.fill(); c.fillStyle = '#B5D27A'; c.beginPath(); c.arc(x - r*.35, y - r*.3, r*.22, 0, TAU); c.fill(); } c.restore();
    c.lineWidth = 9; c.beginPath(); c.moveTo(-120, 40); c.bezierCurveTo(-130, -60, -40, -90, 0, -86); c.bezierCurveTo(40, -90, 130, -60, 120, 40); c.quadraticCurveTo(0, 70, -120, 40); c.closePath(); c.stroke();
    c.save(); c.strokeStyle = '#6E8B3D'; c.lineWidth = 5; for (let i = 0; i < 3; i++){ const x = -40 + i*40, y = -110 - ((t*40 + i*30) % 60); c.globalAlpha = .8; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - 14, y - 14, x + 14, y - 24, x, y - 40); c.stroke(); } c.restore(); } };
I.shoe = (c, t, o, F) => { c.beginPath(); c.moveTo(-110, 40); c.quadraticCurveTo(-120, -20, -70, -30); c.lineTo(-20, -30); c.quadraticCurveTo(10, -70, 50, -40); c.quadraticCurveTo(120, -10, 120, 30); c.quadraticCurveTo(120, 50, 90, 50); c.lineTo(-90, 50); c.quadraticCurveTo(-110, 50, -110, 40); c.closePath(); F(o.color || '#E8262B'); c.save(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-50, -10, 30, 8, -.1, 0, TAU); c.fill(); c.restore(); c.lineWidth = 6; c.beginPath(); c.moveTo(-110, 30); c.lineTo(120, 30); c.stroke(); c.lineWidth = 9; };
I.brain = (c, t, o, F) => { c.beginPath(); c.moveTo(-100, 20); c.bezierCurveTo(-130, -60, -60, -110, -10, -90); c.bezierCurveTo(30, -120, 110, -90, 104, -30); c.bezierCurveTo(130, 20, 90, 80, 40, 70); c.bezierCurveTo(10, 100, -60, 100, -70, 60); c.bezierCurveTo(-100, 60, -110, 40, -100, 20); c.closePath(); F('#F7A8B8'); c.save(); c.strokeStyle = '#C9707F'; c.lineWidth = 7; for (const p of [[[-60, -50], [-20, -30], [-40, 0]], [[10, -70], [30, -30], [70, -40]], [[-20, 30], [20, 10], [50, 40]]]){ c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.quadraticCurveTo(p[1][0], p[1][1], p[2][0], p[2][1]); c.stroke(); } c.restore();
  if (o.storm){ c.save(); c.fillStyle = '#FFD43B'; for (const [x, y, s] of [[-120, -110, 1], [120, -120, .8]]){ c.save(); c.translate(x, y + Math.sin(t*12 + x)*4); c.scale(s, s); c.beginPath(); c.moveTo(-10, -40); c.lineTo(20, -40); c.lineTo(4, -6); c.lineTo(24, -6); c.lineTo(-16, 46); c.lineTo(-4, 6); c.lineTo(-22, 6); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.restore(); } };
I.scroll = (c, t, o, F) => { const k = o.open ?? 1, w = 300, h = 60 + 300*k;
  c.beginPath(); c.rect(-w/2, -h/2, w, h); F('#F3E3B5'); c.save(); c.fillStyle = 'rgba(160,110,40,.18)'; c.fillRect(-w/2, -h/2, 26, h); c.fillRect(w/2 - 26, -h/2, 26, h); c.restore();
  for (const sy of [-1, 1]){ c.beginPath(); c.roundRect(-w/2 - 20, sy*h/2 - 18, w + 40, 36, 18); F('#E2C98F'); }
  if (o.text && k > .5){ c.save(); c.globalAlpha = clamp((k - .5)*2); const lines = String(o.text).split('\n'); lines.forEach((l, i) => text(c, l, 0, (i - (lines.length - 1)/2)*76, 70, {font:FX.FONT_T, weight:400, color:'#C0392B'})); c.restore(); }
  if (o.hands) for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*(w/2 - 10), -h/2 + 6, 26, 0, TAU); F(o.hands); } };
I.chapel = (c, t, o, F) => { chapel(c, {light:'day', glow:o.glow}, -20, 110, .42, t); };
I.shield = (c, t, o, F) => { const sh = () => { c.beginPath(); c.moveTo(-90, -100); c.lineTo(90, -100); c.lineTo(90, 10); c.quadraticCurveTo(90, 90, 0, 120); c.quadraticCurveTo(-90, 90, -90, 10); c.closePath(); }; sh(); F('#F7F3EA'); c.save(); sh(); c.clip(); c.strokeStyle = '#D0312D'; c.lineWidth = 46; c.beginPath(); c.moveTo(-100, -110); c.lineTo(100, 120); c.stroke(); c.restore(); sh(); c.stroke(); };
I.candle = (c, t, o, F) => { c.beginPath(); c.ellipse(0, 90, 60, 16, 0, 0, TAU); F('#B08D5A'); c.beginPath(); c.rect(-22, -30, 44, 120); F('#F7F3EA'); torchFlame(c, 0, -30, t, .6); };
I.storm = (c, t, o, F) => { for (const [x, y, r] of [[-60, 0, 60], [10, -30, 76], [80, 4, 56], [0, 24, 60]]){ c.beginPath(); c.arc(x, y, r, 0, TAU); F('#6C7A89'); } c.save(); c.fillStyle = '#6C7A89'; for (const [x, y, r] of [[-60, 0, 56], [10, -30, 72], [80, 4, 52], [0, 24, 56]]){ c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore();
  c.save(); c.translate(10, 70 + Math.sin(t*20)*3); c.beginPath(); c.moveTo(-10, 0); c.lineTo(26, 0); c.lineTo(8, 40); c.lineTo(30, 40); c.lineTo(-14, 110); c.lineTo(-2, 56); c.lineTo(-24, 56); c.closePath(); F('#FFD43B'); c.restore(); };

window.SETS = {L, layer, house, houseSpec, cathedral, stall, barrel, crates, well, cart, stage, pennants, cobbles, torchFlame, coatBanner, tree, chapel, ROAD};
})();
