'use strict';
// =====================================================================
//  YAMAGUCHI — the guest cast (ball heads, Comandante style) and props:
//  bandages, briefcase, teacup + flying tea, plane, mushroom cloud, paper
//  crane, steam train, clocks and the cards used on top of the scenes.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const Y = window.YM = window.YM || {};

// ---------------------------------------------------------------- bandages (drawn in head coordinates, radius 100)
function headWrap(cc, t, p){
  // a gauze band around the forehead, knotted on his left, plus a patch on the left cheek
  cc.save();
  cc.beginPath(); cc.moveTo(-104, -40); cc.bezierCurveTo(-60, -66, 60, -66, 104, -40); cc.lineTo(100, -6); cc.bezierCurveTo(60, -30, -60, -30, -100, -6); cc.closePath();
  cc.fillStyle = '#FBF7EC'; cc.fill(); cc.lineWidth = 6; cc.strokeStyle = OL; cc.stroke();
  cc.strokeStyle = 'rgba(160,150,130,.55)'; cc.lineWidth = 3; for (const k of [-.4, 0, .4]){ cc.beginPath(); cc.moveTo(-98 + k*10, -26 + k*6); cc.bezierCurveTo(-50, -48 + k*8, 50, -48 + k*8, 98, -24 + k*6); cc.stroke(); }
  const fl = Math.sin(t*7 + (p.phase || 0))*.25;
  cc.save(); cc.translate(-102, -26); cc.rotate(-.5 + fl);
  for (const [a, l] of [[-.35, 70], [.25, 62]]){ cc.save(); cc.rotate(a); cc.beginPath(); cc.moveTo(0, -10); cc.quadraticCurveTo(-l*.5, -16 + fl*20, -l, -4); cc.lineTo(-l + 4, 12); cc.quadraticCurveTo(-l*.5, 4 + fl*20, 0, 10); cc.closePath(); cc.fillStyle = '#FBF7EC'; cc.fill(); cc.lineWidth = 5; cc.strokeStyle = OL; cc.stroke(); cc.restore(); }
  dot(cc, 0, 0, 13, '#FBF7EC', 5); cc.restore();
  cc.save(); cc.translate(-66, 46); cc.rotate(.2); box(cc, -24, -18, 48, 36, '#FBF7EC', 5, 6); line(cc, [[-24, -6], [24, -6]], 3, 'rgba(160,150,130,.7)'); line(cc, [[-24, 6], [24, 6]], 3, 'rgba(160,150,130,.7)'); cc.restore();
  cc.restore();
}
// gauze on the left forearm (from the rig's arm geometry)
function armWrap(c, A){
  const n = 4; for (let i = 0; i < n; i++){ const u = .25 + i*.17, x = lerp(A.ex, A.hx, u), y = lerp(A.ey, A.hy, u), ang = Math.atan2(A.hy - A.ey, A.hx - A.ex);
    c.save(); c.translate(x, y); c.rotate(ang + Math.PI/2 + .25); box(c, -21, -9, 42, 18, '#FBF7EC', 5, 5); c.restore(); }
}
Y.headWrap = headWrap; Y.armWrap = armWrap;

// ---------------------------------------------------------------- guests
const G = CAST.GUESTS;
Object.assign(G, {
  yama:     {outfit:'jacket', top:'#C8B88A', tie:'#4A6A8C', pants:'#6E6450', hair:'side', hairCol:'#1E1612'},
  yamaB:    {outfit:'jacket', top:'#C8B88A', tie:'#4A6A8C', pants:'#6E6450', hair:'side', hairCol:'#1E1612', over:headWrap},
  yamaOld:  {outfit:'jacket', top:'#3D4558', tie:'#9C3D54', pants:'#2E3444', hair:'side', hairCol:'#E3DED5', glasses:true},
  boss:     {outfit:'jacket', top:'#5B4A3A', tie:'#C92A2A', pants:'#3B3128', hair:'tufts', hairCol:'#BDB5A8', mustache:true, glasses:true},
  clerk:    {outfit:'jacket', top:'#7C8C6E', tie:'#F2C14E', pants:'#4A4F3E', hair:'curly', hairCol:'#231A14'},
  clerk2:   {outfit:'jacket', top:'#8DA3B8', tie:'#C2577A', pants:'#3A4656', hair:'bob', hairCol:'#1E1612', lashes:true},
  clerk3:   {outfit:'jacket', top:'#B98B5E', tie:'#2F7D55', pants:'#4B3A2A', hair:'cap', capCol:'#3A4656', hairCol:'#231A14'},
  draft:    {outfit:'labcoat', top:'#9EC5E8', tie:'#3A86FF', pants:'#3A3F4A', hair:'side', hairCol:'#2A1E16', glasses:true},
  kid1:     {kid:true, outfit:'tshirt', top:'#E03131', pants:'#3A3F4A', hair:'kid', hairCol:'#1E1612'},
  kid2:     {kid:true, outfit:'tshirt', top:'#3A86FF', pants:'#F4F1E8', hair:'bob', hairCol:'#1E1612', lashes:true, ribbon:'#FFD43B'},
  lady:     {outfit:'kameez', top:'#5E8CB8', trim:'#2F5C8A', pants:'#E9EEF3', hair:'bun', hairCol:'#1E1612', ribbon:'#E03131', lashes:true},
  lady2:    {outfit:'kameez', top:'#D9A441', trim:'#9C6A1E', pants:'#F4EEDC', hair:'bob', hairCol:'#2A1A12', lashes:true},
  porter:   {outfit:'jacket', top:'#3A4656', tie:'#E8B931', pants:'#2B2D42', hair:'cap', capCol:'#1F2A44', hairCol:'#1E1612', mustache:true},
  oldman:   {outfit:'kurta', top:'#8A7F6A', pants:'#6B6352', hair:'tufts', hairCol:'#E3DED5', beard:true},
});

// ---------------------------------------------------------------- props
// teacup (Japanese yunomi) — k = tilt (0 upright .. 1 tipped right over)
P.teacup = function(c, x, y, s, tilt = 0, fill = 1){
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  c.beginPath(); c.moveTo(-46, -70); c.lineTo(46, -70); c.quadraticCurveTo(44, 10, 30, 14); c.lineTo(-30, 14); c.quadraticCurveTo(-44, 10, -46, -70); c.closePath();
  c.fillStyle = '#EAF4F0'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.save(); c.clip(); c.fillStyle = '#5FA88F'; c.fillRect(-60, -40, 120, 14); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(20, -80, 40, 100); c.restore();
  if (fill > 0){ c.fillStyle = '#9C6B2F'; c.beginPath(); c.ellipse(0, -66, 42*fill, 9, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); }
  c.restore();
};
// a gush of tea leaving the cup: from (x0,y0) toward (x1,y1); k 0..1 along the arc, spread = how far it has flown
P.teaArc = function(c, x0, y0, x1, y1, k, t, o = {}){
  if (k <= 0) return;
  const cx = (x0 + x1)/2 + (o.bend ?? -60), cy = Math.min(y0, y1) - (o.lift ?? 160);
  const at = u => [(1-u)*(1-u)*x0 + 2*(1-u)*u*cx + u*u*x1, (1-u)*(1-u)*y0 + 2*(1-u)*u*cy + u*u*y1];
  const head = clamp(k), tail = clamp(k - .55);
  // the ribbon of liquid (thick, outlined)
  const pts = []; for (let i = 0; i <= 14; i++){ const u = lerp(tail, head, i/14); pts.push(at(u)); }
  line(c, pts, 52*(o.s || 1), OL); line(c, pts, 38*(o.s || 1), '#A8702F'); line(c, pts.map(p => [p[0] - 6, p[1] - 8]), 8*(o.s || 1), 'rgba(255,230,180,.7)');
  // droplets around the head
  const R = rng(o.seed || 5); for (let i = 0; i < 12; i++){ const u = clamp(head - R()*.25), p = at(u), dx = (R() - .5)*120*k, dy = (R() - .5)*90*k - R()*40;
    dot(c, p[0] + dx, p[1] + dy, (5 + R()*14)*(o.s || 1), '#A8702F', 4); }
};
// splash burst of tea on impact
P.splash = function(c, x, y, k, o = {}){
  if (k <= 0 || k >= 1) return; const s = o.s || 1, R = rng(o.seed || 3);
  for (let i = 0; i < 14; i++){ const a = -Math.PI*(.05 + R()*.9), d = easeOut(k)*(120 + R()*220)*s, g = k*k*260*s;
    dot(c, x + Math.cos(a)*d, y + Math.sin(a)*d + g, (8 + R()*16)*(1 - k*.6)*s, '#A8702F', 4); }
  c.save(); c.translate(x, y); c.scale(s*(.6 + easeOut(k)*.7), s*(.4 + easeOut(k)*.4));
  c.beginPath(); for (let i = 0; i < 12; i++){ const a = i*TAU/12, r = i % 2 ? 50 : 100; i ? c.lineTo(Math.cos(a)*r, Math.sin(a)*r) : c.moveTo(Math.cos(a)*r, Math.sin(a)*r); } c.closePath();
  c.globalAlpha = 1 - k; c.fillStyle = '#A8702F'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore();
};
// a tea stain on a shirt
P.stain = function(c, x, y, s, k){
  if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s*easeBack(clamp(k)), s*easeBack(clamp(k)));
  c.beginPath(); const R = rng(8); for (let i = 0; i < 14; i++){ const a = i*TAU/14, r = 40 + R()*26; i ? c.lineTo(Math.cos(a)*r, Math.sin(a)*r) : c.moveTo(Math.cos(a)*r, Math.sin(a)*r); } c.closePath();
  c.fillStyle = 'rgba(150,95,40,.85)'; c.fill();
  for (let i = 0; i < 3; i++){ c.fillStyle = 'rgba(150,95,40,.85)'; c.beginPath(); c.ellipse(-20 + i*22, 50 + i*10 + k*20, 9, 18 + k*16, 0, 0, TAU); c.fill(); }
  c.restore();
};
P.steam = function(c, x, y, s, t, n = 3, a = 1){
  c.save(); c.globalAlpha = a; c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const ph = (t*1.4 + i/n) % 1, xx = x + (i - (n - 1)/2)*40*s;
    c.globalAlpha = a*(1 - ph)*.9; c.strokeStyle = '#FFFFFF'; c.lineWidth = 12*s;
    c.beginPath(); c.moveTo(xx, y - ph*160*s); c.bezierCurveTo(xx + 30*s, y - ph*160*s - 40*s, xx - 30*s, y - ph*160*s - 80*s, xx, y - ph*160*s - 120*s); c.stroke(); }
  c.restore();
};
// leather briefcase
P.case = function(c, x, y, s, ang = 0){
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.beginPath(); c.roundRect(-30, -24, 60, 30, 12); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#5C3B1E'; c.stroke();
  box(c, -95, 0, 190, 130, '#8A5A33', 8, 14); box(c, -95, 0, 190, 34, '#7A4E2A', 6, 10); box(c, -14, 22, 28, 24, '#E8B931', 5, 4);
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-80, 46, 150, 10);
  c.restore();
};
// B-29-ish silver plane silhouette (side-on, heading right). s ~ .2 for "a speck in the sky"
P.plane = function(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = OL;
  poly(c, [[-260, -16], [220, -22], [280, 0], [220, 22], [-260, 16]], '#CED4DA', 10);
  poly(c, [[-40, -10], [60, -10], [-40, -190], [-90, -190]], '#ADB5BD', 9);
  poly(c, [[-40, 10], [60, 10], [-40, 150], [-90, 150]], '#ADB5BD', 9);
  poly(c, [[-260, -10], [-220, -10], [-270, -110], [-300, -110]], '#ADB5BD', 8);
  for (const yy of [-120, -60, 60, 110]){ box(c, -66 + (yy < 0 ? 0 : 6), yy - 9, 40, 18, '#868E96', 6, 6); const sp = Math.sin(t*60 + yy)*22; line(c, [[-30, yy - sp], [-30, yy + sp]], 6, 'rgba(40,40,40,.6)'); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-200, -14, 300, 8);
  c.restore();
};
// mushroom cloud (stylised, soft colours, no fire)
P.mushroom = function(c, x, y, s, k, t, o = {}){
  if (k <= 0) return; const g = easeOut(clamp(k)); c.save(); c.translate(x, y); c.scale(s, s);
  const col = o.col || '#F3E7D3', dark = o.dark || '#D8C3A5', R = rng(o.seed || 2);
  // stem
  const top = -420*g; c.beginPath(); c.moveTo(-60, 0); c.bezierCurveTo(-40, -150*g, -70, top + 120, -50, top + 40); c.lineTo(50, top + 40); c.bezierCurveTo(70, top + 120, 40, -150*g, 60, 0); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  // ring
  c.save(); c.translate(0, top + 160); c.scale(1, .3); dot(c, 0, 0, 130*g, null, 8); c.restore();
  // cap (puffs)
  for (let i = 0; i < 9; i++){ const a = Math.PI + i*Math.PI/8, r = 170*g, px = Math.cos(a)*r*1.25, py = top + Math.sin(a)*r*.75 - 40*g, pr = (70 + R()*30)*g*(1 + Math.sin(t*2 + i)*.04);
    dot(c, px, py, pr, i % 2 ? col : dark, 8); }
  dot(c, 0, top - 70*g, 150*g, col, 8); dot(c, -60*g, top - 40*g, 90*g, dark, 0); dot(c, 70*g, top - 120*g, 70*g, '#FFFFFF', 0);
  // base dust skirt
  c.save(); c.scale(1, .35); for (let i = -3; i <= 3; i++) dot(c, i*70*g, 20, (60 + (3 - Math.abs(i))*14)*g, i % 2 ? col : dark, 7); c.restore();
  c.restore();
};
// origami paper crane (peace symbol), wings flap
P.crane = function(c, x, y, s, t, col = '#F06595', seed = 0){
  const f = Math.sin(t*6 + seed)*.5; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*2 + seed)*.08);
  poly(c, [[-90, 10], [0, -10], [90, 10], [0, 30]], shade(col, .85), 6);
  poly(c, [[0, -4], [-20, -110*f - 20], [40, 6]], col, 6); poly(c, [[0, -4], [30, -90*f - 10], [40, 6]], shade(col, 1.3), 5);
  poly(c, [[60, 10], [120, -60], [128, -50], [80, 22]], col, 5); poly(c, [[120, -60], [146, -56], [128, -50]], shade(col, .7), 4);
  poly(c, [[-60, 10], [-130, -40], [-80, 20]], col, 5);
  c.restore();
};
// station / wall clock with real hands: h (0..12), m (0..60)
P.clock = function(c, x, y, r, h, m, o = {}){
  c.save(); c.translate(x, y);
  dot(c, 0, 0, r + 18, o.rim || '#5C3B1E', 9); dot(c, 0, 0, r, '#FFFDF5', 8);
  for (let i = 0; i < 12; i++){ const a = i*TAU/12; line(c, [[Math.sin(a)*r*.78, -Math.cos(a)*r*.78], [Math.sin(a)*r*.9, -Math.cos(a)*r*.9]], i % 3 ? 5 : 10); }
  const am = m/60*TAU, ah = (h + m/60)/12*TAU;
  line(c, [[0, 0], [Math.sin(ah)*r*.5, -Math.cos(ah)*r*.5]], 16); line(c, [[0, 0], [Math.sin(am)*r*.78, -Math.cos(am)*r*.78]], 11, o.hand || OL);
  dot(c, 0, 0, 14, '#D7261E', 5);
  c.restore();
};
// calendar sheet ("AUG" / "6" / "1945")
P.calendar = function(c, x, y, s, k, mon, day, yr, o = {}){
  if (k <= 0) return; c.save(); c.translate(x, y + (1 - easeOut(clamp(k)))*500); c.rotate((o.rot ?? -.05) + (1 - clamp(k))*.3); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-210 + 16, -250 + 20, 420, 500, 26); c.fill();
  box(c, -210, -250, 420, 500, '#FFFDF5', 10, 26);
  c.save(); c.beginPath(); c.roundRect(-210, -250, 420, 500, 26); c.clip(); c.fillStyle = '#D7261E'; c.fillRect(-210, -250, 420, 130); c.restore(); line(c, [[-210, -120], [210, -120]], 10);
  for (const rx of [-110, 110]){ dot(c, rx, -250, 20, '#ADB5BD', 6); }
  text(c, mon, 0, -184, 96, {font:FONT_T, weight:400, color:'#FFFFFF'});
  text(c, String(day), 0, 30, 250, {font:FONT_T, weight:400, color:OL});
  text(c, String(yr), 0, 190, 86, {font:FONT_T, weight:400, color:'#D7261E'});
  c.restore();
};
// "3 KM" measuring tape between two points
P.ruler = function(c, x0, y, x1, k, label, o = {}){
  if (k <= 0) return; const xe = lerp(x0, x1, easeOut(clamp(k)));
  line(c, [[x0, y], [xe, y]], 30, OL); line(c, [[x0, y], [xe, y]], 18, o.col || '#FFE14D');
  for (let x = x0; x < xe; x += 40) line(c, [[x, y - 8], [x, y + (Math.round((x - x0)/40) % 2 ? 2 : 10)]], 4);
  line(c, [[x0, y - 34], [x0, y + 34]], 12); if (k >= 1) line(c, [[x1, y - 34], [x1, y + 34]], 12);
  if (k > .6){ const s = easeBack(prog(k, .6, 1)); c.save(); c.translate((x0 + x1)/2, y - 90); c.scale(s, s); P.cbanner(c, label, 0, 0, 1, {size:o.size || 100, rot:-.03}); c.restore(); }
};
// speech bubble with an icon (or text) inside
P.bubble = function(c, x, y, w, h, k, tail, draw){
  if (k <= 0) return; c.save(); c.translate(x, y); const s = easeBack(clamp(k)); c.scale(s, s);
  c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 60); c.moveTo(tail[0]*.3, h/2 - 4); c.lineTo(tail[0], tail[1]); c.lineTo(tail[0]*.3 + 70, h/2 - 4);
  c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#FFFFFF'; c.fillRect(tail[0]*.3 + 4, h/2 - 14, 62, 16);
  draw(c); c.restore();
};
// the flash: a white-hot sky burst coming from (x, y)
P.flash = function(c, x, y, k, o = {}){
  if (k <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const r = 300 + easeOut(clamp(k*1.6))*1600;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${.95*(o.a ?? 1)})`); g.addColorStop(.35, `rgba(255,246,214,${.8*(o.a ?? 1)})`); g.addColorStop(1, 'rgba(255,230,170,0)');
  c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore();
};
// white-out that covers everything (a = 0..1)
P.white = function(c, a, col = '255,253,245'){ if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${Math.min(1, a)})`; c.fillRect(0, 0, W, H); c.restore(); };
// dust wall (shock wave) rolling in from the right: front edge at x
P.dustWall = function(c, x, y0, y1, t, o = {}){
  const R = rng(o.seed || 4); const col = o.col || '#E9DCC4', dark = o.dark || '#CDB894';
  c.save();
  c.fillStyle = dark; c.globalAlpha = .92; c.fillRect(x + 60, y0 - 200, 420, y1 - y0 + 400); for (let i = 0; i < 8; i++){ const yy = y0 + (i/7)*(y1 - y0); dot(c, x + 500, yy, 120 + Math.sin(t*5 + i)*14, dark, 0); } c.globalAlpha = 1;
  for (let i = 0; i < 16; i++){ const yy = y0 + (i/15)*(y1 - y0), rr = 110 + R()*80 + Math.sin(t*7 + i)*12, xx = x + Math.sin(i*1.7)*40 + R()*30;
    dot(c, xx + 60, yy, rr, i % 2 ? col : dark, 8); }
  for (let i = 0; i < 10; i++){ const yy = y0 + R()*(y1 - y0), xx = x - 40 - R()*120 - ((t*900 + i*60) % 200); line(c, [[xx, yy], [xx - 120 - R()*80, yy]], 8, 'rgba(60,40,20,.55)'); }
  c.restore();
};
// flying sheets of paper / leaves
P.debris = function(c, t, x0, y0, w, h, n, seed = 1, o = {}){
  const R = rng(seed);
  for (let i = 0; i < n; i++){ const sp = 300 + R()*600, px = x0 + ((R()*w - t*sp*(o.dir ?? -1)*-1) % w + w) % w, py = y0 + ((R()*h + Math.sin(t*3 + i)*60 + t*(o.fall ?? 60)) % h + h) % h, rot = t*(3 + R()*5) + i;
    c.save(); c.translate(px, py); c.rotate(rot); c.scale(1, .4 + .6*Math.abs(Math.sin(t*4 + i)));
    if (o.leaf){ c.fillStyle = ['#5E8C61', '#82C91E', '#A07D3B'][i % 3]; c.beginPath(); c.ellipse(0, 0, 22, 11, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
    else { box(c, -26, -34, 52, 68, '#FFFDF5', 5, 3); line(c, [[-16, -16], [16, -16]], 3, '#ADB5BD'); line(c, [[-16, 0], [12, 0]], 3, '#ADB5BD'); line(c, [[-16, 16], [16, 16]], 3, '#ADB5BD'); }
    c.restore(); }
};
// ringing-ear squiggles
P.ring = function(c, x, y, s, t, a = 1){
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; c.strokeStyle = '#FFE14D'; c.lineCap = 'round';
  for (let i = 0; i < 3; i++){ const r = 60 + i*42 + ((t*120) % 42); c.lineWidth = 12; c.strokeStyle = OL; c.beginPath(); c.arc(0, 0, r, -.6, .6); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#FFE14D'; c.stroke(); }
  c.restore();
};
// framed picture on a wall
P.portrait = function(c, x, y, w, h, t, who, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0);
  box(c, -w/2 - 22, -h/2 - 22, w + 44, h + 44, o.frame || '#B5843C', 10, 8); box(c, -w/2, -h/2, w, h, o.bg || '#DCEBEE', 7);
  c.save(); c.beginPath(); c.rect(-w/2, -h/2, w, h); c.clip(); CAST.ball(c, who, 0, h*.66, h/620, {t, expr:o.expr || 'happy', noShadow:true, armL:'down', armR:o.armR || 'down'}); c.restore();
  c.restore();
};
})();
