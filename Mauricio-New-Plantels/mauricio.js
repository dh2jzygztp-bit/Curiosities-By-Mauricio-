'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — character rig
//  Mauricio in two framings, same design as the Arkhipov short
//  (white round head, swoopy dark hair, green jacket with "?" pin,
//  orange trousers), pushed toward the punchy cut-out explainer style:
//  big faces, extreme expressions, big mitten hands, snappy pose swaps.
//
//    mauBust(c, x, y, s, p)  close-up / medium shot. (x,y) = head centre,
//                            head radius = 100*s.  s≈2.6 fills a 1080 frame.
//    mauFull(c, x, y, s, p)  full body. (x,y) = feet.  s=1 → ~560px tall.
//    mauHead(c, p)           just the head (radius 100) at the origin.
//    hand(c, x, y, s, rot, gesture, mirror)
//
//  p (pose/state):
//    expr    one of Object.keys(EXPR)          (default 'neutral')
//    talk    0..1 mouth opening (from the voice envelope)
//    t       time in seconds (drives sweat, tears, sparkles, waving)
//    tap     (mauFull) 0..1 his right foot goes up on its heel: tap, tap
//    pose    bust arm pose name, Object.keys(POSES)  or {L:..., R:...}
//    look    [x,y] pupil direction -1..1      blink true/false
//    tilt    head rotation (rad)  headX, headY  head offset
//    lean    whole-body rotation  squash  vertical squash/stretch (1 = none)
//    shake   0..1 tremble          prop(c)  draw something held, before hands
// =====================================================================
(function(){
const OL = '#17120F';
const TAU = Math.PI * 2;
const M = {
  skin:'#FFFFFF', shade:'#E2E6EE', hair:'#1E1612', hairL:'#4A382C',
  jacket:'#2F7D55', jacketL:'#3A9265', jacketD:'#215C3E', shirt:'#FFFFFF',
  pants:'#F28C28', pantsD:'#D9741A', pin:'#A3E635', pocket:'#CFE86A',
  cheek:'#F79C94', mouth:'#5A1414', tongue:'#E8706B', tongueL:'#F7A49C',
  tear:'#7CC8FF', tearD:'#3D97DA', shoes:'#1A1A1A', pointer:'#C68B4E',
};

// ---------------------------------------------------------------- expressions
// eyes: n w tiny c squeeze cry half narrow evil flat x spiral star heart wink odd
// brow: [leftAngle, rightAngle, yOffset]  (+angle = angry, -angle = worried)
const EXPR = {
  neutral:   {eyes:'n',  brow:[0,0,0],          mouth:'smile'},
  talk:      {eyes:'n',  brow:[0,0,0],          mouth:'smile'},
  happy:     {eyes:'c',  brow:[-.1,-.1,-8],     mouth:'grin',  blush:1},
  laugh:     {eyes:'squeeze', brow:[-.15,-.15,-12], mouth:'laugh', blush:1, tearDrop:1},
  wow:       {eyes:'w',  brow:[-.15,-.15,-20],  mouth:'o'},
  shock:     {eyes:'tiny', brow:[-.28,-.28,-26], mouth:'scream', dread:1},
  scream:    {eyes:'squeeze', brow:[-.35,-.35,-10], mouth:'scream', sweat:1},
  cry:       {eyes:'cry', brow:[-.5,-.5,-6],    mouth:'wobble', tears:1},
  sad:       {eyes:'n',  brow:[-.42,-.42,-4],   mouth:'frown', look:[0,.7], dread:.6},
  angry:     {eyes:'n',  brow:[.55,.55,10],     mouth:'teeth', vein:1},
  rage:      {eyes:'tiny', brow:[.65,.65,12],   mouth:'shout', vein:1, red:1},
  smug:      {eyes:'half', brow:[.12,-.22,-6],  mouth:'smirk', look:[.3,.2]},
  evil:      {eyes:'evil', brow:[.6,.6,8],      mouth:'evil',  shadow:1},
  think:     {eyes:'n',  brow:[.22,-.22,-2],    mouth:'side',  look:[.6,-.75]},
  suspicious:{eyes:'narrow', brow:[.32,.32,6],  mouth:'flat',  look:[.85,0]},
  nervous:   {eyes:'n',  brow:[-.38,-.38,-8],   mouth:'wavy',  sweat:1, look:[-.6,.1]},
  oops:      {eyes:'w',  brow:[-.32,-.32,-12],  mouth:'eek',   sweat:1},
  deadpan:   {eyes:'flat', brow:[0,0,-2],       mouth:'flat'},
  dead:      {eyes:'x',  brow:[0,0,0],          mouth:'tongue'},
  dizzy:     {eyes:'spiral', brow:[-.22,.22,-8], mouth:'wavy'},
  starstruck:{eyes:'star', brow:[-.15,-.15,-18], mouth:'laugh', blush:1, sparkle:1},
  love:      {eyes:'heart', brow:[-.15,-.15,-12], mouth:'grin', blush:1.4},
  wink:      {eyes:'wink', brow:[-.05,.2,-6],   mouth:'grin'},
  confused:  {eyes:'odd', brow:[.38,-.38,-4],   mouth:'squig', qmark:1},
  disgust:   {eyes:'narrow', brow:[.35,-.12,4], mouth:'disgust', green:1},
  determined:{eyes:'n',  brow:[.38,.38,6],      mouth:'flat'},
  calm:      {eyes:'half', brow:[.05,.05,-2],   mouth:'smile'},
};

// ---------------------------------------------------------------- helpers
function ln(c, pts, w, col){ c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.lineWidth=w; c.strokeStyle=col; c.lineCap='round'; c.lineJoin='round'; c.stroke(); }
function limb(c, pts, w, col, ow=12){ ln(c, pts, w+ow, OL); ln(c, pts, w, col); }
function circ(c, x, y, r){ c.beginPath(); c.arc(x, y, r, 0, TAU); }
function star(c, x, y, r1, r2, n=5, rot=-Math.PI/2){ c.beginPath(); for (let i=0;i<n*2;i++){ const r=i%2?r2:r1, a=rot+i*Math.PI/n; i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);} c.closePath(); }
function heart(c, x, y, s){ c.beginPath(); c.moveTo(x, y+s*.9); c.bezierCurveTo(x-s*1.4, y, x-s*.9, y-s*1.1, x, y-s*.35); c.bezierCurveTo(x+s*.9, y-s*1.1, x+s*1.4, y, x, y+s*.9); c.closePath(); }

// ---------------------------------------------------------------- hands
// Mitten hands, drawn fingers-up, palm centre at the origin, ~84 px wide.
// Shapes are merged: all outlines first, then all fills, so the silhouette reads as one blob.
const GEST = {
  open:  {palm:[0,0,40,42], caps:[[-28,-22,-38,-86],[-10,-28,-12,-100],[9,-28,13,-96],[26,-20,37,-76],[-34,8,-74,-26]], creases:[[-19,-30,-19,-44],[0,-32,0,-46],[18,-28,18,-40]]},
  fist:  {palm:[0,2,46,42], bumps:[[-29,-32],[-10,-38],[10,-38],[29,-32]], front:[[-40,4,2,-10]]},
  point: {palm:[0,6,44,40], bumps:[[-5,-34],[14,-32],[31,-24]], caps:[[-24,-26,-27,-116]], front:[[-40,10,-4,-6]]},
  thumb: {palm:[6,10,40,40], caps:[[-4,-22,32,-22],[-4,0,35,0],[-4,22,32,22],[-22,-14,-26,-82,32]], creases:[[2,-11,30,-11],[2,11,31,11]]},
  peace: {palm:[0,6,42,40], bumps:[[18,-30],[33,-20]], caps:[[-24,-26,-46,-106],[-2,-30,10,-108]], front:[[-40,10,-4,-4]]},
  chin:  {palm:[0,2,44,40], bumps:[[-2,-36],[16,-33],[32,-24]], caps:[[-26,-24,-52,-62]], front:[[-40,8,-6,-6]]},
  claw:  {palm:[0,0,40,42], caps:[[-28,-22,-44,-74],[-10,-28,-16,-90],[9,-28,16,-88],[26,-20,42,-66],[-34,8,-70,-14]], tips:true},
};
function hand(c, x, y, s, rot, g='open', mirror=false, ow=7){
  const G = GEST[g] || GEST.open;
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(mirror ? -s : s, s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const body = (col, grow) => {
    c.fillStyle = col; c.strokeStyle = col;
    const [px, py, rx, ry] = G.palm;
    c.beginPath(); c.ellipse(px, py, rx + grow, ry + grow, 0, 0, TAU); c.fill();
    for (const [bx, by] of (G.bumps || [])){ circ(c, bx, by, 15 + grow); c.fill(); }
    for (const [x1, y1, x2, y2, cw] of (G.caps || [])){ c.lineWidth = (cw || 25) + grow*2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  };
  body(OL, ow); body(M.skin, 0);
  // soft cel shade on the palm
  c.save(); const [px, py, rx, ry] = G.palm; c.beginPath(); c.ellipse(px, py, rx, ry, 0, 0, TAU); c.clip();
  c.fillStyle = M.shade; c.beginPath(); c.ellipse(px + rx*.55, py + ry*.5, rx, ry*.8, -.4, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = OL; c.lineWidth = 5;
  for (const [x1, y1, x2, y2] of (G.creases || [])){ c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  if (G.bumps && G.bumps.length > 1) for (let i = 0; i < G.bumps.length - 1; i++){ const a = G.bumps[i], b = G.bumps[i+1]; const mx = (a[0]+b[0])/2, my = (a[1]+b[1])/2; c.beginPath(); c.moveTo(mx, my - 8); c.lineTo(mx + (b[1]-a[1])*.3, my + 10); c.stroke(); }
  for (const [x1, y1, x2, y2] of (G.front || [])){ limb(c, [[x1, y1], [x2, y2]], 25, M.skin, ow*2); }
  c.restore();
}

// ---------------------------------------------------------------- head
function hairPath(c){
  c.beginPath();
  c.moveTo(-89, -6);
  c.bezierCurveTo(-98, -78, -44, -114, 8, -106);
  c.bezierCurveTo(52, -132, 104, -128, 122, -92);
  c.bezierCurveTo(104, -98, 90, -90, 84, -56);
  c.bezierCurveTo(72, -70, 44, -72, 24, -60);
  c.bezierCurveTo(-8, -48, -48, -54, -70, -30);
  c.bezierCurveTo(-80, -20, -85, -12, -89, -6);
  c.closePath();
}

// ---------------------------------------------------------------- faces from the table in faces.js (the Blender Mauricio wears the same ones)
const OLD = Object.assign({}, EXPR);   // a video that changes an expression (MAU.EXPR.x = …) keeps the old way of drawing it
const DEFACE = {eyes:['open','open'], ring:[1,1], eyez:0, up:[0,0], upt:[0,0], lo:[0,0], pup:1, look:[0,0], brow:[[0,.03,0],[0,.03,0]], jaw:0, cheek:[0,0], blush:0, teeth:0, low:0, tongue:0};
const sst = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a)/(b - a))); return u*u*(3 - 2*u); };
const flow = (P, n = 8) => { const o = [], g = i => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++){ const u = j/n, [a, b, d, e] = [g(i-1), g(i), g(i+1), g(i+2)]; o.push([0, 1].map(k => .5*(2*b[k] + (d[k]-a[k])*u + (2*a[k]-5*b[k]+4*d[k]-e[k])*u*u + (3*b[k]-a[k]-3*d[k]+e[k])*u*u*u))); } o.push(P[P.length - 1]); return o; };
const at = (P, x) => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]){ const [a, b] = [P[i-1], P[i]]; return a[1] + (b[1]-a[1])*Math.max(0, (x-a[0])/((b[0]-a[0]) || 1)); } return P[P.length-1][1]; };
function spikesPath(c){   // the same hair standing on end
  const S = [[-83, 30], [-64, 58], [-45, 66], [-26, 82], [-7, 80], [13, 92], [33, 74], [52, 72], [70, 50], [86, 28]], q = (a, r) => [Math.sin(a*Math.PI/180)*r, -Math.cos(a*Math.PI/180)*r]; c.beginPath(); c.moveTo(-101, 2);
  S.forEach(([a, l], i) => { const [x, y] = q(a - 1, 100 + l), n = S[i+1], [mx, my] = q(a - 8, 112), [kx, ky] = q(a + 7, 112); c.quadraticCurveTo(mx, my, x, y); const [vx, vy] = n ? q((a + n[0])/2, 104) : [101, 2]; c.quadraticCurveTo(kx, ky, vx, vy); });
  c.bezierCurveTo(92, -30, 84, -44, 66, -58); c.lineTo(48, -56); c.lineTo(36, -72); c.lineTo(12, -66); c.lineTo(-6, -78); c.lineTo(-28, -64); c.lineTo(-48, -66); c.lineTo(-62, -48); c.bezierCurveTo(-84, -40, -94, -22, -101, 2); c.closePath();
}
function tableHead(c, p, F){
  const f = Object.assign({}, DEFACE, F), t = p.t || 0, R = 100, talk = p.talk || 0, look = p.look || [f.look[0], -f.look[1]]; let jaw = f.jaw; if (talk) jaw = Math.max(jaw*(1 + .15*talk), .22*talk);
  const D = (x, z) => { const l = sst(-.02, -.88, z)*jaw; return [R*x*(1 + .035*Math.exp(-(((z + .28)/.35)**2)) - .08*l), -R*(z - .40*l)]; }, trace = (P, shut) => { c.beginPath(); P.forEach(([x, z], i) => { const q = D(x, z); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); if (shut) c.closePath(); };
  const ring = Array.from({length: 96}, (_, i) => [Math.cos(i*TAU/96), Math.sin(i*TAU/96)]), skull = () => trace(ring, 1);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OL; c.fillStyle = M.skin; skull(); c.fill();
  c.save(); skull(); c.clip(); c.fillStyle = M.shade; c.beginPath(); c.rect(-R*1.4, -R*1.4, R*2.8, R*3.2); ring.forEach(([x, z], i) => { const q = D(x, z); i ? c.lineTo(q[0] - 20, q[1] - 16) : c.moveTo(q[0] - 20, q[1] - 16); }); c.closePath(); c.fill('evenodd');
  const wash = (stops, y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, q]) => g.addColorStop(k, q)); c.fillStyle = g; c.fillRect(-R*1.2, -R*1.2, R*2.4, R*3); };
  if (f.tint === 'red') wash([[0, 'rgba(236,52,38,.85)'], [.6, 'rgba(240,80,60,.42)'], [1, 'rgba(240,80,60,0)']], -R, R*.8);
  if (f.tint === 'green') wash([[0, 'rgba(140,200,80,0)'], [.5, 'rgba(140,200,80,.35)'], [1, 'rgba(110,180,50,.78)']], -R*.7, R*.8);
  if (f.tint === 'dark') wash([[0, 'rgba(62,44,120,.95)'], [.5, 'rgba(84,66,150,.70)'], [1, 'rgba(120,100,190,.12)']], -R, R*.9);
  if (f.dread){ wash([[0, 'rgba(88,78,190,.70)'], [1, 'rgba(88,78,190,0)']], -R, -R*.05); c.strokeStyle = 'rgba(60,50,140,.75)'; c.lineWidth = 4; for (let i = -2; i <= 3; i++){ c.beginPath(); c.moveTo(18 + i*17, -R); c.lineTo(18 + i*17, -44 - Math.abs(i % 2)*13); c.stroke(); } }
  const bl = f.blush || 0; c.fillStyle = M.cheek; for (const i of [0, 1]){ const q = D((i ? 1 : -1)*.62, -.30 + .05*f.cheek[i]); c.globalAlpha = Math.min(1, .55 + bl*.3); c.beginPath(); c.ellipse(q[0], q[1], 18 + bl*4, 11 + bl*2, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  c.restore(); c.strokeStyle = OL; c.lineWidth = 7; skull(); c.stroke();
  if (bl >= 1){ c.strokeStyle = '#E0645C'; c.lineWidth = 3; for (const i of [0, 1]){ const q = D((i ? 1 : -1)*.62, -.30 + .05*f.cheek[i]); for (let k = -1; k <= 1; k++){ c.beginPath(); c.moveTo(q[0] + k*9 - 3, q[1] + 6); c.lineTo(q[0] + k*9 + 3, q[1] - 6); c.stroke(); } } c.strokeStyle = OL; }
  // hair: raised brows push it back; a real scream makes it stand up
  const lift = Math.max(0, Math.max(...f.brow[0], ...f.brow[1]) - .10); c.save(); c.fillStyle = M.hair;
  if ((f.hairup || 0) > .4){ c.lineWidth = 7; spikesPath(c); c.fill(); c.stroke(); c.save(); spikesPath(c); c.clip(); c.strokeStyle = M.hairL; c.lineWidth = 6; for (const [a, l] of [[-45, 40], [-26, 54], [-7, 52], [13, 62], [33, 46]]){ const u = (a - 5)*Math.PI/180; c.beginPath(); c.moveTo(Math.sin(u)*112, -Math.cos(u)*112); c.lineTo(Math.sin(u + .05)*(104 + l), -Math.cos(u + .05)*(104 + l)); c.stroke(); } c.restore(); }
  else { c.translate(0, -34*lift); c.scale(1.11, 1.11); c.lineWidth = 6.3; hairPath(c); c.fill(); c.stroke(); c.save(); hairPath(c); c.clip(); c.strokeStyle = M.hairL; c.lineWidth = 8; c.beginPath(); c.moveTo(-50, -86); c.quadraticCurveTo(10, -112, 70, -108); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(60, -118); c.quadraticCurveTo(92, -116, 112, -98); c.stroke(); c.restore(); }
  c.restore();
  // eyes
  for (const i of [0, 1]){
    const s = i ? 1 : -1, er = 26*f.ring[i], x = s*(34 + 10*Math.max(0, f.ring[i] - 1.1)), y = -8 - 100*f.eyez; let k = f.eyes[i]; if (p.blink && !['arc', 'squeeze', 'x', 'line', 'sleep'].includes(k)) k = 'sleep'; const L = (P, w = 8) => ln(c, P.map(([a, b]) => [x + a*100, y - b*100]), w, OL), curve = (h, z) => Array.from({length: 13}, (_, j) => { const u = j/6 - 1; return [u*.21, h*(1 - u*u) + z]; });
    if (k === 'arc'){ L(curve(.15, -.05)); continue; } if (k === 'sleep'){ L(curve(-.09, .02)); continue; } if (k === 'line'){ L([[-.2, 0], [.2, 0]]); continue; }
    if (k === 'x'){ L([[-.14, -.14], [.14, .14]]); L([[-.14, .14], [.14, -.14]]); continue; } if (k === 'squeeze'){ L([[s*.17, .15], [-s*.13, 0], [s*.17, -.15]]); continue; }
    c.fillStyle = '#FFFFFF'; circ(c, x, y, er); c.fill(); c.save(); circ(c, x, y, er); c.clip(); const jit = p.shake && f.pup < .5 ? Math.sin(t*90 + s)*1.6 : 0, px = x - s*2.5 + look[0]*11 + jit, py = y + look[1]*10;
    if (k === 'open'){ const pr = 13.4*f.pup/Math.sqrt(f.ring[i]); c.fillStyle = OL; circ(c, px, py, pr); c.fill(); c.fillStyle = '#FFFFFF'; circ(c, px - pr*.36, py - pr*.40, Math.max(2.2, pr*.32)); c.fill(); if (f.shine || f.pup > .95){ circ(c, px + pr*.38, py + pr*.42, pr*.17); c.fill(); } }
    if (k === 'star'){ c.fillStyle = '#FFC928'; star(c, x, y + 1, er*.80, er*.37); c.fill(); c.lineWidth = 4; c.stroke(); } if (k === 'heart'){ c.fillStyle = '#F0364C'; heart(c, x, y, er*.66 + Math.sin(t*10)*1.5); c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x - er*.30, y - er*.26, er*.11, er*.17, .6, 0, TAU); c.fill(); }
    if (k === 'spiral'){ c.lineWidth = 4; c.beginPath(); for (let a = 0; a < 14; a += .2){ const q = a*er*.066, u = a*s + t*8*s; a ? c.lineTo(x + Math.cos(u)*q, y + Math.sin(u)*q) : c.moveTo(x, y); } c.stroke(); }
    const lidc = {red: '#F6A79B', green: '#E6F0D4', dark: '#8A7DB8'}[f.tint] || M.skin, lid = (sg, shut, tilt) => { if (shut < .03) return; const th = (sg > 0 ? 56 - 100*shut : -56 + 62*shut)*Math.PI/180, e = -er*1.27*Math.sin(th), b = -er*.30*Math.sin(th); c.save(); c.translate(x, y); c.rotate(-s*tilt*Math.PI/180); c.fillStyle = lidc; c.beginPath(); c.moveTo(-er*1.6, e); c.quadraticCurveTo(0, e + b*2, er*1.6, e); c.lineTo(er*1.6, -sg*er*2.6); c.lineTo(-er*1.6, -sg*er*2.6); c.closePath(); c.fill(); c.lineWidth = sg > 0 ? 6.5 : 4; c.beginPath(); c.moveTo(-er*1.6, e); c.quadraticCurveTo(0, e + b*2, er*1.6, e); c.stroke(); c.restore(); };
    lid(-1, f.lo[i], 0); lid(1, f.up[i], f.upt[i]); c.restore(); c.lineWidth = 6.5; c.strokeStyle = OL; circ(c, x, y, er); c.stroke();
  }
  // brows: thick in the middle, thin at the tail, with a pale edge over the hair
  for (const i of [0, 1]){ const s = i ? 1 : -1, b = f.brow[i], P = flow([[.13, .43 + b[0]], [.25, .475 + (b[0]+b[1])/2], [.38, .47 + b[1]], [.51, .41 + (b[1]+b[2])/2], [.61, .35 + b[2]]].map(q => [s*q[0]*98, -q[1]*98 - 100*f.eyez*.4]), 6), N = P.length - 1, up = [], dn = [];
    P.forEach((q, j) => { const a = P[Math.max(0, j-1)], e = P[Math.min(N, j+1)], l = Math.hypot(e[0]-a[0], e[1]-a[1]) || 1, u = j/N, w = u < .4 ? 2.6 + 4*u : 4.2 - 5.4*(u - .4), nx = -(e[1]-a[1])/l*w, ny = (e[0]-a[0])/l*w; up.push([q[0]+nx, q[1]+ny]); dn.unshift([q[0]-nx, q[1]-ny]); }); const path = () => { c.beginPath(); up.concat(dn).forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
    path(); c.strokeStyle = f.tint === 'dark' ? '#8A7DB8' : M.skin; c.lineWidth = 12; c.stroke(); c.fillStyle = OL; c.strokeStyle = OL; c.lineWidth = 5; path(); c.fill(); c.stroke(); }
  // mouth
  c.strokeStyle = OL; c.lineWidth = 7; let top = f.top && flow(f.top, 7), bot = f.bot && flow(f.bot, 7), teeth = f.teeth, tongue = f.tongue;
  if (!top && talk > .06){ const l = flow(f.line, 6), n = l.length - 1; top = l.map(([x, z], j) => [x*(1 - .12*talk), z + .05*talk*Math.sin(j/n*Math.PI)**.7]); bot = l.map(([x, z], j) => [x*(1 - .12*talk), z - .29*talk*Math.sin(j/n*Math.PI)**.7]); teeth = .07*Math.min(1, talk*1.6); tongue = .6*talk; }
  if (!top){ trace(flow(f.line)); c.stroke(); c.lineWidth = 5; f.cheek.forEach((k, i) => { if (k <= .15) return; const s = i ? 1 : -1, [x, z] = f.line[i ? f.line.length - 1 : 0]; trace([[x - s*.03, z + .035], [x + s*.012, z + .004], [x + s*.03, z - .035]]); c.stroke(); }); if (f.lip){ const z = f.line[f.line.length >> 1][1]; trace(flow([[-.07, z - .14], [0, z - .12], [.07, z - .14]])); c.stroke(); } }
  else {
    const P = top.concat(bot.slice(1, -1).reverse()), u0 = top[0][0], u1 = top[top.length - 1][0], w = u1 - u0, xm = (u0 + u1)/2, vt = x => at(top, x), vb = x => at(bot, x), hh = x => 1 - .45*(2*Math.abs((x - xm)/w))**2, band = (a, b, k0 = 0, col = '#FFFFFF') => { const U = Array.from({length: 25}, (_, j) => u0 + w*(k0 + (1 - 2*k0)*j/24)); trace(U.map(x => [x, a(x)]).concat(U.slice().reverse().map(x => [x, b(x)])), 1); c.fillStyle = col; c.fill(); };
    trace(P, 1); c.fillStyle = f.grit ? '#FFFFFF' : M.mouth; c.fill(); c.save(); trace(P, 1); c.clip();
    if (f.grit){ c.lineWidth = 4; const md = x => vt(x)*.52 + vb(x)*.48, U = Array.from({length: 25}, (_, j) => u0 + w*j/24), n = Math.max(5, Math.round(w/.125)); band(x => vb(x) + .05, x => vb(x) - .1, 0, '#E3E8F0'); trace(U.map(x => [x, md(x)])); c.stroke(); for (let j = 1; j < n; j++){ const x = u0 + w*j/n; trace([[x, vt(x) + .05], [x, vb(x) - .05]]); c.stroke(); } }
    else {
      const hg = vt(xm) - vb(xm); if (f.uvula){ const a = D(xm, vt(xm)), b = D(xm, vt(xm) - .26); c.fillStyle = M.tongue; c.strokeStyle = M.tongue; c.lineWidth = 9; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); circ(c, b[0], b[1], 8); c.fill(); c.strokeStyle = OL; }
      if (tongue){ const a = D(xm, vb(xm)), h = Math.abs(D(xm, vt(xm))[1] - a[1]); c.fillStyle = M.tongue; c.beginPath(); c.ellipse(a[0], a[1] + h*.02, w*33, h*(.20 + .20*tongue), 0, 0, TAU); c.fill(); c.strokeStyle = M.tongueL; c.lineWidth = 3.5; c.beginPath(); c.moveTo(a[0], a[1] - h*(.13 + .20*tongue)); c.lineTo(a[0], a[1] - h*.06); c.stroke(); c.strokeStyle = OL; }
      const n = Math.max(4, 2*Math.round(w/.34)), cut = (a, b) => { c.strokeStyle = '#C3CBD8'; c.lineWidth = 2.5; for (let j = 1; j < n; j++){ const x = u0 + w*(.05 + .90*j/n); trace([[x, a(x)], [x, b(x)]]); c.stroke(); } c.strokeStyle = OL; };
      if (teeth){ const b = x => vt(x) - teeth*1.05*hh(x); band(x => vt(x) + .1, b, .02); cut(vt, x => b(x) + .012); } if (f.low){ const b = x => vb(x) + f.low*hh(x); band(b, x => vb(x) - .1, .12); cut(x => b(x) - .012, vb); }
    }
    c.restore(); c.lineWidth = 7; c.strokeStyle = OL; trace(P, 1); c.stroke();
  }
  if (f.tongueout){ const [u, l] = f.tongueout, z = at(bot || f.line, u), a = D(u, z), h = l*100, w = 13; c.fillStyle = M.tongue; c.lineWidth = 5; c.beginPath(); c.moveTo(a[0] - w, a[1] + (bot ? -4 : 2)); c.lineTo(a[0] - w - 1, a[1] + h - w); c.bezierCurveTo(a[0] - w, a[1] + h + 6, a[0] + w + 2, a[1] + h + 6, a[0] + w + 1, a[1] + h - w); c.lineTo(a[0] + w, a[1] + (bot ? -4 : 2)); c.fill(); c.stroke(); c.strokeStyle = '#C9524E'; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1] + 5); c.lineTo(a[0], a[1] + h*.55); c.stroke(); c.strokeStyle = OL; }
  if (f.welling){ c.lineWidth = 3.5; for (const s of [-1, 1]){ const x = s*47, y = 21; c.fillStyle = M.tear; c.beginPath(); c.moveTo(x, y - 13); c.quadraticCurveTo(x + 11, y + 2, x, y + 7); c.quadraticCurveTo(x - 11, y + 2, x, y - 13); c.fill(); c.stroke(); } }
  if (f.bags){ c.lineWidth = 3.5; for (const s of [-1, 1]){ c.beginPath(); c.moveTo(s*20, 23); c.quadraticCurveTo(s*35, 33, s*52, 22); c.stroke(); } }
  if (f.tears) for (const s of [-1, 1]){ const n = 14, X = j => s*(44 + 5*sst(0, 1, j/n)), Y = j => 15 + j/n*(74 + 34*jaw), W = j => (8 + 3*sst(0, .3, j/n)) + Math.sin(j*.9 - t*16)*1.6, tr = () => { c.beginPath(); for (let j = 0; j <= n; j++) c.lineTo(X(j) - W(j), Y(j)); c.quadraticCurveTo(X(n), Y(n) + 16, X(n) + W(n), Y(n)); for (let j = n; j >= 0; j--) c.lineTo(X(j) + W(j), Y(j)); c.closePath(); }; tr(); c.fillStyle = M.tear; c.fill(); c.strokeStyle = OL; c.lineWidth = 4.5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.beginPath(); for (let j = 3; j <= n - 5; j++) c.lineTo(X(j) - 3, Y(j)); c.stroke(); c.save(); c.translate(s*(108 + 5*Math.sin(t*9)), 2 - 6*Math.sin(t*9)); c.rotate(s*2.2); c.fillStyle = M.tear; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(-11, -2, 0, -9); c.quadraticCurveTo(11, -2, 0, 18); c.fill(); c.stroke(); c.restore(); }
  if (f.zzz){ c.font = '900 40px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = OL; c.fillStyle = '#8FD0FF'; [[122, -34, .8], [146, -72, 1.1], [172, -118, 1.45]].forEach(([x, y, k], j) => { c.save(); c.translate(x, y + Math.sin(t*3 + j)*4); c.rotate(.16); c.scale(k, k); c.lineWidth = 9; c.strokeText('Z', 0, 0); c.fillText('Z', 0, 0); c.restore(); }); }
  if (f.vein){ c.save(); c.translate(62, -58); c.scale(1.05, 1.05); c.translate(58, 58); extras(c, {vein: 1}, p); c.restore(); }
  extras(c, {tearDrop: f.joy, sweat: f.sweat, sparkle: f.sparkle, qmark: f.qmark}, p); c.restore();
}

function mauHead(c, p = {}){
  const nm = p.expr || 'neutral', TB = window.FACES; if (TB && TB[nm] && OLD[nm] === EXPR[nm]) return tableHead(c, p, TB[nm]);
  const E = EXPR[p.expr] || EXPR.neutral;
  const t = p.t || 0;
  const R = 100;
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  // skull + cel shade
  c.fillStyle = M.skin; c.strokeStyle = OL; c.lineWidth = 7;
  circ(c, 0, 0, R); c.fill();
  c.save(); circ(c, 0, 0, R); c.clip();
  c.fillStyle = M.shade; c.beginPath(); c.arc(0, 0, R + 2, 0, TAU); c.arc(-20, -16, R, 0, TAU, true); c.fill('evenodd');
  if (E.red){ const g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, 'rgba(230,40,30,.55)'); g.addColorStop(.7, 'rgba(230,40,30,.12)'); g.addColorStop(1, 'rgba(230,40,30,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, 2*R); }
  if (E.green){ const g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, 'rgba(120,190,60,0)'); g.addColorStop(.45, 'rgba(120,190,60,.15)'); g.addColorStop(1, 'rgba(110,180,50,.6)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, 2*R); }
  if (E.dread){ c.globalAlpha = E.dread; const g = c.createLinearGradient(0, -R, 0, 0); g.addColorStop(0, 'rgba(70,60,160,.55)'); g.addColorStop(1, 'rgba(70,60,160,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, R);
    c.strokeStyle = 'rgba(60,50,140,.85)'; c.lineWidth = 4; for (let i = -3; i <= 3; i++){ const xx = i*15, h = 34 + (i%2)*12; c.beginPath(); c.moveTo(xx, -R+4); c.lineTo(xx, -R + 18 + h); c.stroke(); } c.globalAlpha = 1; }
  c.restore();
  c.strokeStyle = OL; c.lineWidth = 7; circ(c, 0, 0, R); c.stroke();

  // hair (scaled from the original 90-radius design)
  c.save(); c.scale(1.11, 1.11);
  c.fillStyle = M.hair; c.lineWidth = 6.3; hairPath(c); c.fill(); c.stroke();
  c.save(); hairPath(c); c.clip(); c.strokeStyle = M.hairL; c.lineWidth = 8; c.beginPath(); c.moveTo(-50, -86); c.quadraticCurveTo(10, -112, 70, -108); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(60, -118); c.quadraticCurveTo(92, -116, 112, -98); c.stroke(); c.restore();
  c.restore();

  // evil shadow over the upper face
  if (E.shadow){ c.save(); circ(c, 0, 0, R - 3); c.clip(); const g = c.createLinearGradient(0, -R, 0, 30); g.addColorStop(0, 'rgba(20,10,40,.85)'); g.addColorStop(.75, 'rgba(20,10,40,.55)'); g.addColorStop(1, 'rgba(20,10,40,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, R + 30); c.restore(); }

  // ---- eyes
  const look = p.look || E.look || [0, 0];
  const ex = 36, ey = -8, er = 24;
  const blink = p.blink && ['n','w','tiny','half','narrow','odd','star','heart'].includes(E.eyes);
  for (const sx of [-1, 1]){
    const x = sx*ex, y = ey;
    let type = E.eyes;
    if (type === 'wink') type = sx < 0 ? 'c' : 'n';
    if (blink){ c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(x - er*.9, y + 4); c.quadraticCurveTo(x, y + 12, x + er*.9, y + 4); c.stroke(); continue; }
    c.strokeStyle = OL; c.fillStyle = '#FFFFFF'; c.lineWidth = 6;
    const ball = (r) => { circ(c, x, y, r); c.fill(); c.stroke(); };
    const pupil = (r, ox = 0, oy = 0) => { c.fillStyle = OL; circ(c, x + look[0]*9 + ox, y + look[1]*9 + 2 + oy, r); c.fill(); c.fillStyle = '#FFFFFF'; circ(c, x + look[0]*9 + ox + r*.35, y + look[1]*9 + oy - r*.25, Math.max(2, r*.3)); c.fill(); };
    switch (type){
      case 'n': ball(er); pupil(10.5); break;
      case 'w': ball(er + 6); pupil(8); break;
      case 'tiny': { const j = p.shake ? Math.sin(t*90 + sx)*1.6 : 0; ball(er + 8); c.fillStyle = OL; circ(c, x + j, y + 1, 4); c.fill(); break; }
      case 'odd': ball(sx < 0 ? er + 7 : er - 5); pupil(sx < 0 ? 9 : 6); break;
      case 'c': c.lineWidth = 8; c.beginPath(); c.arc(x, y + 10, er*.82, Math.PI*1.12, Math.PI*1.88); c.stroke(); break;
      case 'cry': c.lineWidth = 8; c.beginPath(); c.arc(x, y - 8, er*.8, Math.PI*.15, Math.PI*.85); c.stroke(); break;
      case 'squeeze': c.lineWidth = 8; c.beginPath(); c.moveTo(x - sx*16, y - 14); c.lineTo(x + sx*12, y); c.lineTo(x - sx*16, y + 14); c.stroke(); break;
      case 'half': c.save(); c.beginPath(); c.rect(x - er - 8, y - 2 + sx*2, 2*er + 16, er + 12); c.clip(); ball(er); pupil(10, 0, 6); c.restore(); c.lineWidth = 7; ln(c, [[x - er - 2, y - 2 + sx*2], [x + er + 2, y - 2 - sx*1]], 7, OL); break;
      case 'narrow': c.save(); c.beginPath(); c.rect(x - er - 8, y - 10, 2*er + 16, 19); c.clip(); ball(er); pupil(9, 0, 0); c.restore(); ln(c, [[x - er, y - 10 - sx*3], [x + er, y - 10 + sx*3]], 7, OL); ln(c, [[x - er + 4, y + 9], [x + er - 4, y + 9]], 5, OL); break;
      case 'evil': { c.fillStyle = '#FFF6B0'; c.shadowColor = 'rgba(255,220,80,.9)'; c.shadowBlur = 18; c.beginPath(); c.moveTo(x - sx*26, y - 14); c.quadraticCurveTo(x, y + 18, x + sx*24, y + 6); c.quadraticCurveTo(x + sx*2, y - 2, x - sx*26, y - 14); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#C0392B'; circ(c, x + sx*2, y + 3, 4); c.fill(); break; }
      case 'flat': ln(c, [[x - 20, y + 2], [x + 20, y + 2]], 8, OL); break;
      case 'x': ln(c, [[x - 15, y - 15], [x + 15, y + 15]], 8, OL); ln(c, [[x + 15, y - 15], [x - 15, y + 15]], 8, OL); break;
      case 'spiral': { ball(er + 2); c.lineWidth = 4; c.beginPath(); for (let a = 0; a < 14; a += .2){ const r = a*1.6, aa = a*sx + t*8*sx; const X = x + Math.cos(aa)*r, Y = y + Math.sin(aa)*r; a ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); break; }
      case 'star': ball(er + 4); c.fillStyle = '#FFD43B'; star(c, x, y, 20, 9); c.fill(); c.lineWidth = 3; c.stroke(); break;
      case 'heart': c.fillStyle = '#FF3B5C'; heart(c, x, y, 20 + Math.sin(t*10)*2); c.fill(); c.lineWidth = 5; c.stroke(); break;
    }
  }
  // brows
  c.strokeStyle = OL; c.lineWidth = 8;
  if (!['evil'].includes(E.eyes)) for (const sx of [-1, 1]){
    const a = sx < 0 ? E.brow[0] : E.brow[1];
    const by = ey - er - 18 + E.brow[2] + (sx > 0 ? -4 : 0);
    const bx = sx*ex, d = Math.tan(a)*22;
    const yl = sx < 0 ? by - d : by + d, yr = sx < 0 ? by + d : by - d;
    c.beginPath(); c.moveTo(bx - 22, yl); c.quadraticCurveTo(bx, (yl + yr)/2 - 8, bx + 22, yr);
    c.strokeStyle = M.skin; c.lineWidth = 17; c.stroke(); c.strokeStyle = OL; c.lineWidth = 8; c.stroke();
  } else { c.strokeStyle = '#2a1a3a'; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*62, -44); c.lineTo(sx*12, -26); c.stroke(); } }
  // cheeks
  const blush = E.blush || 0;
  c.fillStyle = M.cheek; c.globalAlpha = .55 + blush*.3;
  for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*62, 30, 17 + blush*4, 10 + blush*2, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  if (blush){ c.strokeStyle = '#E0645C'; c.lineWidth = 3; for (const sx of [-1, 1]) for (let i = -1; i <= 1; i++){ c.beginPath(); c.moveTo(sx*62 + i*9 - 3, 36); c.lineTo(sx*62 + i*9 + 3, 24); c.stroke(); } }

  // ---- mouth
  const my = 52, k = p.talk || 0;
  let m = E.mouth;
  const openSet = ['grin','laugh','o','scream','shout','wobble','eek','tongue','evil'];
  if (k > .06 && !openSet.includes(m) && m !== 'teeth') m = 'talk';
  const amp = openSet.includes(m) ? (.8 + k*.45) : 1;
  c.strokeStyle = OL; c.lineWidth = 7;
  const openMouth = (pathFn, w, h, teethTop, teethBot) => {
    pathFn(); c.fillStyle = M.mouth; c.fill();
    c.save(); pathFn(); c.clip();
    const tw = w*.66, ty = my + h*.55;
    c.fillStyle = M.tongue; c.beginPath(); c.ellipse(0, ty + h*.25, tw, h*.42, 0, 0, TAU); c.fill();
    c.strokeStyle = M.tongueL; c.lineWidth = 3; c.beginPath(); c.moveTo(0, ty - h*.1); c.lineTo(0, ty + h*.12); c.stroke();
    if (teethTop != null){ c.fillStyle = '#FFFFFF'; c.fillRect(-w - 4, teethTop - 6, 2*w + 8, Math.min(14, h*.28) + 6); }
    if (teethBot != null){ c.fillStyle = '#FFFFFF'; c.fillRect(-w - 4, teethBot - Math.min(12, h*.22), 2*w + 8, 20); }
    c.restore();
    pathFn(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  };
  switch (m){
    case 'smile': c.beginPath(); c.arc(0, my - 30, 34, Math.PI*.22, Math.PI*.78); c.stroke(); break;
    case 'smirk': c.beginPath(); c.moveTo(-26, my + 2); c.quadraticCurveTo(8, my + 14, 32, my - 10); c.stroke(); break;
    case 'flat': ln(c, [[-22, my + 2], [22, my + 2]], 7, OL); break;
    case 'side': ln(c, [[-6, my + 4], [28, my - 4]], 7, OL); break;
    case 'frown': c.beginPath(); c.arc(0, my + 26, 26, Math.PI*1.2, Math.PI*1.8); c.stroke(); break;
    case 'wavy': c.beginPath(); c.moveTo(-28, my); for (let i = 1; i <= 7; i++) c.lineTo(-28 + i*8, my + (i%2 ? -6 : 5)); c.stroke(); break;
    case 'squig': c.beginPath(); c.moveTo(-22, my + 2); c.quadraticCurveTo(-8, my - 10, 4, my + 2); c.quadraticCurveTo(14, my + 10, 24, my - 4); c.stroke(); break;
    case 'disgust': c.beginPath(); c.moveTo(-26, my + 8); c.quadraticCurveTo(-14, my - 4, -2, my + 6); c.quadraticCurveTo(12, my + 14, 26, my - 2); c.stroke(); ln(c, [[22, my - 6], [30, my + 2]], 5, OL); break;
    case 'talk': { const h = 6 + k*20, w = 20 + k*6; openMouth(() => { c.beginPath(); c.moveTo(-w, my - 4); c.quadraticCurveTo(0, my - 2 - h*.25, w, my - 4); c.quadraticCurveTo(w*.85, my + h, 0, my + h + 2); c.quadraticCurveTo(-w*.85, my + h, -w, my - 4); c.closePath(); }, w, h + 6, k > .5 ? my - 4 : null); break; }
    case 'o': { const r = 15*amp; openMouth(() => { c.beginPath(); c.ellipse(0, my + 6, r, r*1.3, 0, 0, TAU); }, r, r*2.6); break; }
    case 'grin': { const h = 34*amp; openMouth(() => { c.beginPath(); c.moveTo(-40, my - 8); c.quadraticCurveTo(0, my - 2, 40, my - 8); c.quadraticCurveTo(36, my + h, 0, my + h + 2); c.quadraticCurveTo(-36, my + h, -40, my - 8); c.closePath(); }, 40, h + 8, my - 8); break; }
    case 'laugh': { const h = 50*amp; openMouth(() => { c.beginPath(); c.moveTo(-46, my - 14); c.quadraticCurveTo(0, my - 6, 46, my - 14); c.quadraticCurveTo(44, my + h, 0, my + h + 4); c.quadraticCurveTo(-44, my + h, -46, my - 14); c.closePath(); }, 46, h + 14, my - 13); break; }
    case 'scream': { const h = 62*amp; openMouth(() => { c.beginPath(); c.ellipse(0, my + h*.38, 30, h*.62, 0, 0, TAU); }, 30, h); break; }
    case 'shout': { const h = 44*amp; openMouth(() => { c.beginPath(); c.moveTo(-44, my - 12); c.lineTo(44, my - 12); c.quadraticCurveTo(34, my + h, 0, my + h + 2); c.quadraticCurveTo(-34, my + h, -44, my - 12); c.closePath(); }, 44, h + 12, my - 12); break; }
    case 'wobble': { const h = 40*amp; openMouth(() => { c.beginPath(); c.moveTo(-30, my + 4); for (let i = 1; i <= 6; i++) c.lineTo(-30 + i*10, my + (i%2 ? -4 : 4) + Math.sin(t*30 + i)*1.5); c.quadraticCurveTo(28, my + h, 0, my + h + 2); c.quadraticCurveTo(-28, my + h, -30, my + 4); c.closePath(); }, 30, h + 4); break; }
    case 'eek': { const pth = () => { c.beginPath(); c.moveTo(-42, my - 8); c.quadraticCurveTo(0, my - 14, 42, my - 8); c.quadraticCurveTo(46, my + 20, 0, my + 22); c.quadraticCurveTo(-46, my + 20, -42, my - 8); c.closePath(); };
      pth(); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 4; c.beginPath(); c.moveTo(-44, my + 6); c.lineTo(44, my + 6); for (let i = -30; i <= 30; i += 15){ c.moveTo(i, my - 10); c.lineTo(i, my + 22); } c.stroke(); c.lineWidth = 7; pth(); c.stroke(); break; }
    case 'teeth': { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-36, my - 12, 72, 30, 8); c.fill(); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-36, my + 3); c.lineTo(36, my + 3); for (let i = -24; i <= 24; i += 12){ c.moveTo(i, my - 12); c.lineTo(i, my + 18); } c.stroke(); break; }
    case 'tongue': { c.beginPath(); c.moveTo(-26, my); c.quadraticCurveTo(0, my + 10, 26, my); c.stroke(); c.fillStyle = M.tongue; c.beginPath(); c.moveTo(-4, my + 5); c.quadraticCurveTo(-6, my + 34, 10, my + 32); c.quadraticCurveTo(24, my + 30, 18, my + 3); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke(); break; }
    case 'evil': { const pth = () => { c.beginPath(); c.moveTo(-60, my - 26); c.quadraticCurveTo(0, my + 6, 60, my - 26); c.quadraticCurveTo(30, my + 40, 0, my + 42); c.quadraticCurveTo(-30, my + 40, -60, my - 26); c.closePath(); };
      pth(); c.fillStyle = M.mouth; c.fill(); c.save(); pth(); c.clip(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-64, my - 30); for (let i = 0; i <= 10; i++){ const xx = -60 + i*12; c.lineTo(xx, my - 14 + (i%2)*16 - Math.abs(xx)*.28); } c.lineTo(64, my - 30); c.closePath(); c.fill(); c.restore(); c.lineWidth = 7; pth(); c.stroke(); break; }
  }

  extras(c, E, p); c.restore();
}
// sweat, tears and signs around the head
function extras(c, E, p){
  const t = p.t || 0, R = 100, ex = 36, ey = -8;
  if (E.tears){ c.save(); circ(c, 0, 0, R + 40); c.clip();
    for (const sx of [-1, 1]){ const x0 = sx*(ex + 6); const g = c.createLinearGradient(0, ey, 0, R + 40); g.addColorStop(0, 'rgba(124,200,255,.95)'); g.addColorStop(1, 'rgba(124,200,255,.55)');
      c.fillStyle = g; c.strokeStyle = M.tearD; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 - 11, ey + 4);
      for (let yy = ey + 4; yy < R + 50; yy += 12) c.lineTo(x0 - 11 + Math.sin(yy*.15 - t*18)*4, yy);
      for (let yy = R + 50; yy > ey + 4; yy -= 12) c.lineTo(x0 + 11 + Math.sin(yy*.15 - t*18 + 1)*4, yy);
      c.closePath(); c.fill(); c.stroke(); }
    c.restore(); }
  if (E.tearDrop){ c.fillStyle = M.tear; c.strokeStyle = OL; c.lineWidth = 3; for (const sx of [-1, 1]){ const k2 = (t*1.4 + (sx > 0 ? .5 : 0)) % 1; const x = sx*(62 + k2*40), y = -16 - Math.sin(k2*Math.PI)*24 + k2*30; c.globalAlpha = 1 - k2; c.beginPath(); c.ellipse(x, y, 7, 9, 0, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1; }
  if (E.sweat || p.sweat){ const k2 = (t*.7) % 1; const x = 92, y = -58 + k2*40; c.globalAlpha = Math.min(1, (1 - k2)*2.5); c.fillStyle = M.tear; c.strokeStyle = OL; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, y - 26); c.quadraticCurveTo(x + 18, y + 2, x, y + 10); c.quadraticCurveTo(x - 18, y + 2, x, y - 26); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - 4, y - 2, 3, 6, .3, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (E.vein){ const pulse = 1 + Math.sin(t*14)*.12; c.save(); c.translate(-58, -58); c.scale(pulse, pulse); c.strokeStyle = '#E02424'; c.lineWidth = 6;
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]){ const ang = a*Math.PI/2 + Math.PI/4; c.beginPath(); c.arc(Math.cos(ang)*16, Math.sin(ang)*16, 10, ang + Math.PI*.6, ang + Math.PI*1.4); c.stroke(); } c.restore(); }
  if (E.sparkle){ c.fillStyle = '#FFD43B'; c.strokeStyle = OL; c.lineWidth = 3; for (const [x, y, ph] of [[-128, -70, 0], [130, -40, .4], [118, 70, .8], [-120, 60, .2]]){ const s = .6 + .4*Math.abs(Math.sin(t*5 + ph*6)); star(c, x, y, 18*s, 6*s, 4); c.fill(); c.stroke(); } }
  if (E.qmark){ c.font = '900 54px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = OL; c.fillStyle = '#FFD43B';
    for (const [x, y, r, ph] of [[118, -118, .25, 0], [150, -60, .4, .5], [-120, -126, -.3, .3]]){ c.save(); c.translate(x, y + Math.sin(t*4 + ph*5)*6); c.rotate(r); c.strokeText('?', 0, 0); c.fillText('?', 0, 0); c.restore(); } }
}

// ---------------------------------------------------------------- bust rig
// arm pose presets for the bust (head radius 100, head centre at 0,0)
// w = wrist position, r = hand rotation (0 = fingers up), g = gesture, f = draw in front of the head, s = hand scale
const ARMP = {
  down:     {w:[0, 640], r:0, g:'fist', hide:true},
  chin:     {w:[78, 196], r:-.08, g:'chin', f:true},
  point:    {w:[196, -40], r:.12, g:'point'},
  pointUp:  {w:[196, -120], r:-.05, g:'point'},
  pointOut: {w:[330, 150], r:1.5, g:'point'},
  pointCam: {w:[110, 250], r:0, g:'point', s:1.5, f:true},
  wave:     {w:[214, -40], r:.22, g:'open', wave:true},
  shrug:    {w:[262, 250], r:1.1, g:'open'},
  facepalm: {w:[44, 70], r:-.3, g:'open', f:true, s:1.15},
  cheek:    {w:[132, 126], r:-.18, g:'open', f:true},
  stop:     {w:[150, 260], r:-.05, g:'open', s:1.5, f:true},
  thumb:    {w:[150, 250], r:.08, g:'thumb', s:1.1},
  peace:    {w:[180, -10], r:.12, g:'peace'},
  fist:     {w:[206, 150], r:.1, g:'fist'},
  present:  {w:[262, 220], r:1.0, g:'open'},
  mouth:    {w:[50, 82], r:-1.1, g:'open', f:true},
  temple:   {w:[262, -14], r:-1.45, g:'point', f:true},
  hold:     {w:[150, 330], r:.15, g:'fist', f:true},
  claw:     {w:[196, 160], r:.2, g:'claw'},
  rub:      {w:[118, 300], r:-1.3, g:'open', f:true, rub:true},
};
const POSES = {
  idle:{L:'down', R:'down'},   chin:{L:'down', R:'chin'},        point:{L:'down', R:'point'},
  pointUp:{L:'down', R:'pointUp'}, pointOut:{L:'down', R:'pointOut'}, pointLeft:{L:'pointOut', R:'down'},
  pointCam:{L:'down', R:'pointCam'}, wave:{L:'down', R:'wave'}, shrug:{L:'shrug', R:'shrug'},
  facepalm:{L:'down', R:'facepalm'}, cheeks:{L:'cheek', R:'cheek'}, stop:{L:'down', R:'stop'},
  thumbs:{L:'down', R:'thumb'}, peace:{L:'down', R:'peace'}, fists:{L:'fist', R:'fist'},
  present:{L:'down', R:'present'}, presentLeft:{L:'present', R:'down'}, mouth:{L:'down', R:'mouth'},
  temple:{L:'down', R:'temple'}, hold:{L:'hold', R:'hold'}, claws:{L:'claw', R:'claw'},
  scheme:{L:'rub', R:'rub'},
};
function armOf(a){ return typeof a === 'string' ? (ARMP[a] || ARMP.down) : (a || ARMP.down); }
function poseOf(p){ return typeof p === 'string' ? (POSES[p] || POSES.idle) : (p || POSES.idle); }
// blend two arm poses (k 0..1); gesture flips at the half-way point (snappy cut-out swap)
function mixArm(a, b, k){ a = armOf(a); b = armOf(b); return {w:[a.w[0] + (b.w[0]-a.w[0])*k, a.w[1] + (b.w[1]-a.w[1])*k], r:a.r + (b.r-a.r)*k, s:(a.s||1) + ((b.s||1)-(a.s||1))*k, g:k < .5 ? a.g : b.g, f:k < .5 ? a.f : b.f, wave:k < .5 ? a.wave : b.wave, rub:k < .5 ? a.rub : b.rub, hide:a.hide && b.hide}; }
function mixPose(a, b, k){ a = poseOf(a); b = poseOf(b); return {L:mixArm(a.L, b.L, k), R:mixArm(a.R, b.R, k)}; }

function bustBody(c, hem = 980){   // hem = where the jacket ends (a seated body: ~520)
  const hw = hem < 980 ? 200 : 236;
  c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 8;
  // jacket
  const jacket = () => { c.beginPath(); c.moveTo(-48, 112); c.bezierCurveTo(-120, 130, -176, 150, -200, 210); c.bezierCurveTo(-222, 262, -228, 400, -hw, hem); c.lineTo(hw, hem); c.bezierCurveTo(228, 400, 222, 262, 200, 210); c.bezierCurveTo(176, 150, 120, 130, 48, 112); c.closePath(); };
  c.fillStyle = M.jacket; jacket(); c.fill();
  c.save(); jacket(); c.clip(); c.fillStyle = M.jacketD; c.beginPath(); c.moveTo(150, 140); c.bezierCurveTo(200, 200, 210, 400, 200, 980); c.lineTo(260, 980); c.lineTo(260, 120); c.closePath(); c.fill();
  c.fillStyle = M.jacketL; c.beginPath(); c.ellipse(-140, 200, 40, 14, -.5, 0, TAU); c.fill(); c.restore();
  jacket(); c.stroke();
  // shirt V + lapels
  c.fillStyle = M.shirt; c.beginPath(); c.moveTo(-54, 112); c.lineTo(0, 250); c.lineTo(54, 112); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = M.jacketD; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*54, 112); c.lineTo(sx*92, 128); c.lineTo(sx*60, 220); c.lineTo(sx*96, 236); c.lineTo(sx*8, 340); c.lineTo(0, 252); c.closePath(); c.fill(); c.stroke(); }
  ln(c, [[0, 252], [0, hem]], 6, OL);
  // "?" pin and pocket
  c.fillStyle = M.pin; circ(c, -120, 300, 28); c.fill(); c.lineWidth = 7; c.stroke();
  c.fillStyle = OL; c.font = '900 38px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -120, 302);
  c.fillStyle = M.pocket; c.lineWidth = 6; c.beginPath(); c.rect(92, 300, 60, 40); c.fill(); c.stroke();
  // neck
  c.fillStyle = M.skin; c.lineWidth = 7; c.beginPath(); c.rect(-30, 70, 60, 52); c.fill(); c.stroke();
  c.fillStyle = M.shade; c.fillRect(-26, 74, 52, 20);
}
function bustArm(c, side, A, t){
  if (A.hide) return;
  const sx = side*186, sy = 220;
  let [wx, wy] = A.w; wx *= side;
  if (A.wave) wx += Math.sin(t*14)*14*side;
  if (A.rub) { wx += Math.sin(t*16)*10*side; wy += Math.cos(t*16)*4; }
  const dx = wx - sx, dy = wy - sy, L = Math.hypot(dx, dy) || 1;
  // elbow hangs down/out from the shoulder→wrist line
  const bend = Math.max(0, 300 - L*.45);
  let exx = sx + dx*.5 + side*bend*.35, eyy = sy + dy*.5 + bend*.9;
  limb(c, [[sx, sy], [exx, eyy], [wx, wy]], 74, M.jacket, 16);
  ln(c, [[sx + side*8, sy + 10], [exx + side*10, eyy - 6]], 10, M.jacketL);
  // cuff, then the hand continuing from the wrist along its own direction
  const s = A.s || 1, th = side*A.r;
  c.save(); c.translate(wx, wy); c.rotate(th); c.fillStyle = M.jacketD; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.roundRect(-40*Math.min(s,1.2), -14, 80*Math.min(s,1.2), 28, 9); c.fill(); c.stroke(); c.restore();
  const hx = wx + Math.sin(th)*50*s, hy = wy - Math.cos(th)*50*s;
  hand(c, hx, hy, 1.05*s, th, A.g, side < 0);
}
function mauBust(c, x, y, s, p = {}){
  const t = p.t || 0;
  const pose = p.poseObj || poseOf(p.pose);
  const L = armOf(pose.L), Rr = armOf(pose.R);
  const shake = p.shake ? [Math.sin(t*83)*5*p.shake, Math.cos(t*71)*4*p.shake] : [0, 0];
  c.save(); c.translate(x + shake[0]*s, y + shake[1]*s); c.scale(s, s);
  if (p.lean) c.rotate(p.lean);
  if (p.squash && p.squash !== 1){ c.translate(0, 600); c.scale(1/Math.sqrt(p.squash), p.squash); c.translate(0, -600); }
  const breath = Math.sin(t*2.4)*3;
  c.save(); c.translate(0, breath*.5);
  bustBody(c, p.hem);
  c.restore();
  for (const [side, A] of [[-1, L], [1, Rr]]) if (!A.f) bustArm(c, side, A, t);
  c.save(); c.translate(p.headX || 0, (p.headY || 0) + breath*.2); c.rotate(p.tilt || 0);
  mauHead(c, p);
  c.restore();
  if (p.prop) p.prop(c);
  for (const [side, A] of [[-1, L], [1, Rr]]) if (A.f) bustArm(c, side, A, t);
  c.restore();
}

// ---------------------------------------------------------------- full-body rig
// arm presets: [shoulder angle (0 = down, + = out/up), elbow bend, gesture]
const ARMS = {
  down:[.16,.04,'fist'], relax:[.22,-.18,'open'], hips:[.75,-1.9,'fist'], point:[2.05,-.15,'point'], pointHi:[2.5,-.1,'point'],
  fwd:[1.62,.1,'open'], up:[2.75,.15,'open'], wave:[2.3,.45,'open'], chin:[.3,-2.5,'chin'], fist:[.4,-.9,'fist'], thumb:[.5,-1.6,'thumb'],
  shrug:[1.2,-1.0,'open'], cheer:[2.7,.1,'fist'],
};
function fArm(a){ return typeof a === 'string' ? ARMS[a] || ARMS.down : a; }
function mauFull(c, x, y, s, p = {}){
  const t = p.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (p.flip) c.scale(-1, 1);
  if (p.lean) c.rotate(p.lean);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const sw = 64, hw = 58, shY = -350, hemY = -170;
  const hop = p.hop ? -Math.abs(Math.sin(t*8))*30 : 0;
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, 100 + hop*.5, 16, 0, 0, TAU); c.fill(); }
  c.translate(0, hop);
  const step = p.walk ? Math.sin(p.walk)*16 : 0;
  limb(c, [[-26, hemY + 6], [-30 + step, -16]], 24, M.pants, 12);
  limb(c, [[26, hemY + 6], [30 - step, -16]], 24, M.pants, 12);
  for (const sx of [-1, 1]){ const tp = sx > 0 ? (p.tap || 0) : 0; c.fillStyle = M.shoes; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(sx*38 + (sx < 0 ? step : -step), -9 - 13*tp, 34, 14, -.5*tp, 0, TAU); c.fill(); c.stroke(); }
  const arm = side => {
    const a = fArm(side < 0 ? (p.armL || 'down') : (p.armR || 'down'));
    const sx = side*(sw - 12), sy = shY + 18;
    const ex = sx + side*Math.sin(a[0])*92, ey = sy + Math.cos(a[0])*92;
    const aa = a[0] + a[1];
    const hx = ex + side*Math.sin(aa)*86, hy = ey + Math.cos(aa)*86;
    return {sx, sy, ex, ey, hx, hy, ang:Math.atan2(side*Math.sin(aa), Math.cos(aa)), g:a[2], side};
  };
  const AL = arm(-1), AR = arm(1);
  // torso
  c.fillStyle = M.jacket; c.strokeStyle = OL; c.lineWidth = 7;
  const torso = () => { c.beginPath(); c.moveTo(-sw + 14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY + 20); c.lineTo(-hw, hemY); c.lineTo(hw, hemY); c.lineTo(sw, shY + 20); c.quadraticCurveTo(sw, shY, sw - 14, shY); c.closePath(); };
  torso(); c.fill(); c.save(); torso(); c.clip(); c.fillStyle = M.jacketD; c.fillRect(sw - 30, shY, 40, 200); c.restore(); torso(); c.stroke();
  c.fillStyle = M.shirt; c.beginPath(); c.moveTo(-22, shY); c.lineTo(0, shY + 46); c.lineTo(22, shY); c.closePath(); c.fill(); c.stroke();
  ln(c, [[0, shY + 46], [0, hemY]], 4, OL);
  c.fillStyle = M.pin; circ(c, -30, shY + 76, 15); c.fill(); c.lineWidth = 5; c.stroke();
  c.fillStyle = OL; c.font = '900 20px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -30, shY + 77);
  c.fillStyle = M.pocket; c.beginPath(); c.rect(16, shY + 70, 28, 22); c.fill(); c.stroke();
  if (p.book){ c.save(); c.translate(0, shY + 96); c.rotate(p.bookTilt || 0); c.fillStyle = '#7A2E2E'; c.lineWidth = 6; c.beginPath(); c.moveTo(-96, -52); c.lineTo(96, -52); c.lineTo(100, 46); c.lineTo(-100, 46); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFFDF5'; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*88, -46); c.quadraticCurveTo(sx*42, -58, 0, -42); c.lineTo(0, 40); c.quadraticCurveTo(sx*42, 30, sx*90, 40); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
  for (const A of [AL, AR]){ limb(c, [[A.sx, A.sy], [A.ex, A.ey]], 26, M.jacket, 12); limb(c, [[A.ex, A.ey], [A.hx, A.hy]], 22, M.jacket, 12); }
  if (p.pointer){ const A = AR, dx = Math.sin(A.ang), dy = Math.cos(A.ang); const Lp = 270; limb(c, [[A.hx - dx*20, A.hy - dy*20], [A.hx + dx*Lp, A.hy + dy*Lp]], 8, M.pointer, 10); ln(c, [[A.hx + dx*(Lp - 26), A.hy + dy*(Lp - 26)], [A.hx + dx*Lp, A.hy + dy*Lp]], 10, OL); }
  for (const A of [AL, AR]){ const g = (p.pointer && A.side > 0) ? 'fist' : A.g; hand(c, A.hx, A.hy, .5, Math.PI - A.ang + (A.side < 0 ? 0 : 0), g, A.side < 0, 8); }
  // neck + head
  c.fillStyle = M.skin; c.lineWidth = 6; c.beginPath(); c.rect(-14, shY - 30, 28, 32); c.fill(); c.stroke();
  c.save(); c.translate(p.headX || 0, -455 + (p.headY || 0)); c.rotate(p.tilt || 0); c.scale(.92, .92);
  mauHead(c, p);
  c.restore();
  c.restore();
}

window.MAU = {OL, M, EXPR, tableHead, GEST, ARMP, POSES, ARMS, mauHead, mauBust, mauFull, hand, hairPath, mixPose, mixArm, poseOf, star, heart, limb, ln, circ};
})();
