'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — "pond" template (TPL.pond)
//  Same idea as world.js (flat 2D billboards inside a real 3D world, constant camera),
//  but with a pond, a room, and a globe, plus drawn animals (turtles, frogs, fish, eggs).
//
//  Shot:
//   {tpl:'pond', dur, scene:'pond'|'room'|'globe', in:'fade',
//    cam:[[t,[x,y,z],[lx,ly,lz],fov],...], winter:true, snow:1, room:'tv'|'shop',
//    things:[{t:'mau'|'cast'|'turtle'|'frog'|'fish'|'eggs'|'jelly'|'coin'|'plate'|'calendar',
//             x,z,y, s, flip, swim, to:[x,z], at, toDur, arc, spin, sTo, sAt, sDur, at0, until, mini, ...params}],
//    splash:[[t,x,y,z,power]], rip:[[t,x,z,amp]], punch:[t..], shake:[t..], dof:{focus,band,blur}, bloom, tint, sfx:[[t,'type',gain]]}
// =====================================================================
(function(){
const {W, H, clamp, lerp, ease, easeOut, beatAt, rng, FONT} = FX;
const {camAt, mauState, hash, fbm, sstep, glowTex, cloudTex} = WK;
const TAU = Math.PI*2, OL = '#17120F', DEG = Math.PI/180;
const WATER_Y = -.12;

// ------------------------------------------------------------ textures
function grassTex(){
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = rng(3);
  g.fillStyle = '#7bb83f'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++){ const x = R()*N, y = R()*N, l = 6 + R()*14; g.strokeStyle = `hsl(${88 + R()*28},${48 + R()*22}%,${34 + R()*26}%)`; g.lineWidth = 1.6 + R()*1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5)*6, y - l); g.stroke(); }
  for (let i = 0; i < 40; i++){ g.fillStyle = `rgba(${20 + R()*40},${70 + R()*40},20,.10)`; g.beginPath(); g.arc(R()*N, R()*N, 20 + R()*40, 0, TAU); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function barkTex(){
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'), R = rng(12);
  g.fillStyle = '#7a5530'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++){ g.strokeStyle = `rgba(${30 + R()*30},${18 + R()*14},10,${.25 + R()*.35})`; g.lineWidth = 2 + R()*5; const x = R()*256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 80, x - 10, 170, x + 4, 256); g.stroke(); }
  for (let i = 0; i < 30; i++){ g.fillStyle = `rgba(120,160,70,${.15 + R()*.2})`; g.beginPath(); g.ellipse(R()*256, R()*256, 8 + R()*16, 4 + R()*6, 0, 0, TAU); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function woodTex(){
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), R = rng(4);
  for (let i = 0; i < 8; i++){ g.fillStyle = `hsl(28,${45 + R()*10}%,${42 + R()*10}%)`; g.fillRect(0, i*64, 512, 64); g.strokeStyle = 'rgba(40,20,8,.55)'; g.lineWidth = 3; g.strokeRect(0, i*64, 512, 64);
    for (let k = 0; k < 14; k++){ g.strokeStyle = `rgba(60,30,10,${.1 + R()*.12})`; g.lineWidth = 1.5; const y = i*64 + R()*64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y + (R() - .5)*8, 350, y + (R() - .5)*8, 512, y); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function wallTex(){
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#f2d98a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++){ g.fillStyle = i%2 ? '#f6e3a4' : '#e8c96a'; g.fillRect(i*64, 0, 64, 512); }
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let y = 20; y < 512; y += 64) for (let x = 32; x < 512; x += 128){ g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const LAND = {
  na:[[-168,66],[-140,70],[-95,72],[-80,63],[-62,58],[-55,50],[-67,44],[-76,35],[-81,25],[-90,20],[-97,26],[-100,18],[-92,15],[-84,10],[-78,8],[-86,14],[-105,22],[-117,32],[-125,40],[-125,50],[-140,60],[-165,60]],
  sa:[[-80,0],[-77,8],[-62,11],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-65,-55],[-72,-50],[-72,-30],[-71,-18],[-81,-5]],
  eu:[[-10,36],[-9,43],[-2,48],[5,52],[10,57],[20,60],[30,62],[40,55],[38,46],[28,41],[20,38],[12,38],[3,38]],
  af:[[-17,21],[-10,32],[10,37],[32,31],[43,12],[51,11],[40,-3],[40,-15],[33,-26],[20,-35],[12,-17],[9,-1],[-9,5],[-17,14]],
  as:[[40,55],[60,70],[100,77],[140,72],[170,66],[160,58],[142,48],[130,35],[122,30],[120,22],[108,10],[100,3],[90,22],[78,8],[68,23],[56,26],[44,30],[36,36],[28,41],[38,46]],
  au:[[114,-22],[122,-18],[136,-12],[142,-11],[153,-26],[147,-39],[135,-34],[115,-34]],
};
function globeTex(){
  const Wd = 2048, Hd = 1024, c = document.createElement('canvas'); c.width = Wd; c.height = Hd; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, Hd); gr.addColorStop(0, '#2f86d8'); gr.addColorStop(.5, '#1f6fc4'); gr.addColorStop(1, '#2f86d8'); g.fillStyle = gr; g.fillRect(0, 0, Wd, Hd);
  const P = ([lo, la]) => [(lo + 180)/360*Wd, (90 - la)/180*Hd];
  g.lineJoin = 'round';
  for (const k in LAND){ g.beginPath(); LAND[k].forEach((p, i) => { const q = P(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = '#58b04a'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#2a6b2c'; g.stroke(); }
  g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, Wd, 36); g.fillRect(0, Hd - 50, Wd, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const DOTS = [[-80,36],[-95,30],[-120,37],[-60,-15],[-47,-23],[2,47],[14,48],[-3,40],[31,30],[25,-30],[116,30],[105,15],[80,22],[135,35],[146,-35],[150,-29],[-100,45],[0,10],[60,50],[-70,-35]];

// ------------------------------------------------------------ drawn critters (units: 1000 wide, belly line at y=500)
function fillStroke(c, fill, lw = 9){ c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
function ell(c, x, y, rx, ry, rot, fill, lw){ c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); fillStroke(c, fill, lw); }
function turtleDraw(c, p, t){
  const kind = p.kind || 'slider', painted = kind === 'painted', redEar = !painted;
  const shellA = painted ? '#4c6a30' : '#5bb030', shellB = painted ? '#2f4220' : '#2c7a22', skin = painted ? '#8aa648' : '#7dc04a', stripe = '#ffe24a';
  const ph = p.phase ?? t*5, bob = Math.sin(ph*.6)*(p.bobAmp ?? 4), neck = p.neck ?? 1;
  const hx = 258 + neck*42, hy = -56 - neck*4, m = clamp(p.chomp ? Math.pow(Math.sin(t*p.chomp)*.5 + .5, 1.6) : (p.mouth || 0)), menace = clamp(p.brow || 0);
  c.save(); c.translate(0, bob);
  const leg = (x, y, rot, L, Wd, claws) => { c.save(); c.translate(x, y); c.rotate(rot); ell(c, L*.38, 10, L*.52, Wd*.5, 0, skin, 8); if (claws){ for (let i = 0; i < 3; i++){ c.beginPath(); c.moveTo(L*.85, -6 + i*13); c.lineTo(L*1.02, -2 + i*13); c.lineTo(L*.84, 6 + i*13); c.closePath(); fillStroke(c, '#fff4d0', 4); } } c.restore(); };
  // tail + far legs
  c.beginPath(); c.moveTo(-205, -22); c.quadraticCurveTo(-285, -14, -300, 22); c.quadraticCurveTo(-240, 20, -200, 8); c.closePath(); fillStroke(c, skin, 8);
  leg(-120, -2, .55 + Math.sin(ph + 1)*.4, 105, 50); leg(95, -2, .55 + Math.sin(ph + 2.4)*.4, 105, 50);
  // plastron
  ell(c, 0, 6, 214, 30, 0, '#efcf62', 9);
  // neck + head
  c.save(); c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 96; c.beginPath(); c.moveTo(150, -40); c.lineTo(hx - 50, hy + 14); c.stroke(); c.strokeStyle = skin; c.lineWidth = 78; c.beginPath(); c.moveTo(150, -40); c.lineTo(hx - 50, hy + 14); c.stroke(); c.restore();
  // lower jaw (open mouth)
  if (m > .02){ c.save(); c.translate(hx + 8, hy + 28); c.rotate(m*.55); ell(c, 44, 18, 62, 24, 0, skin, 8); c.restore(); c.beginPath(); c.moveTo(hx + 78, hy + 20); c.lineTo(hx + 4, hy + 30); c.lineTo(hx + 24, hy + 30 + m*52); c.lineTo(hx + 78, hy + 24 + m*30); c.closePath(); fillStroke(c, '#5a1e1a', 6); }
  ell(c, hx, hy, 82, 62, 0, skin, 9);
  c.strokeStyle = stripe; c.lineWidth = 8; for (let i = 0; i < 3; i++){ c.beginPath(); c.moveTo(hx - 12, hy - 34 + i*22); c.quadraticCurveTo(hx - 62, hy - 40 + i*24, hx - 110, hy - 26 + i*30); c.stroke(); }
  if (redEar){ c.save(); c.translate(hx - 36, hy + 4); c.rotate(.15); ell(c, 0, 0, 32, 19, 0, '#e5222a', 6); c.restore(); }
  // eye
  const ex = hx + 30, ey = hy - 16; c.beginPath(); c.arc(ex, ey, 22, 0, TAU); fillStroke(c, '#ffffff', 6);
  if (p.blink){ c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(ex - 20, ey); c.lineTo(ex + 20, ey); c.stroke(); }
  else { c.beginPath(); c.arc(ex + (p.lookx ?? 6), ey + (p.looky ?? 0), 9.5, 0, TAU); c.fillStyle = OL; c.fill(); c.beginPath(); c.arc(ex + (p.lookx ?? 6) - 3, ey - 4, 3, 0, TAU); c.fillStyle = '#fff'; c.fill(); }
  c.strokeStyle = OL; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 30, ey - 26 - menace*14); c.lineTo(ex + 30, ey - 26 + menace*20); c.stroke();
  c.fillStyle = OL; c.beginPath(); c.arc(hx + 74, hy - 8, 4.5, 0, TAU); c.fill();
  if (m <= .02){ c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(hx + 80, hy + 20); c.quadraticCurveTo(hx + 40, hy + 36, hx + 6, hy + 28); c.stroke(); }
  // shell
  c.save(); c.beginPath(); c.moveTo(-218, 2); c.bezierCurveTo(-222, -125, -125, -200, 0, -200); c.bezierCurveTo(125, -200, 222, -125, 218, 2); c.quadraticCurveTo(0, 30, -218, 2); c.closePath();
  const sg = c.createLinearGradient(0, -200, 0, 10); sg.addColorStop(0, shellA); sg.addColorStop(1, shellB); fillStroke(c, sg, 10); c.clip();
  c.strokeStyle = 'rgba(15,60,15,.75)'; c.lineWidth = 7; c.lineJoin = 'round';
  for (const pts of [[[-70, -205], [-58, -120], [-92, -50], [-96, 6]], [[70, -205], [58, -120], [92, -50], [96, 6]], [[-58, -120], [58, -120]], [[-150, -150], [-92, -50]], [[150, -150], [92, -50]], [[-200, -60], [-92, -50]], [[200, -60], [92, -50]], [[-100, -160], [-58, -120]], [[100, -160], [58, -120]]]){ c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
  if (painted){ c.strokeStyle = '#e0452b'; c.lineWidth = 14; c.beginPath(); c.moveTo(-216, -8); c.quadraticCurveTo(0, 22, 216, -8); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 12; c.beginPath(); c.moveTo(-150, -110); c.quadraticCurveTo(-110, -170, -40, -184); c.stroke();
  c.restore();
  // front legs
  leg(130, -6, .5 + Math.sin(ph)*.5, 118, 56, true);
  c.restore();
}
function frogDraw(c, p, t){
  const g1 = '#58bb4a', g2 = '#3b9a3a', ph = p.phase ?? t*2, th = Math.sin(ph*2.4)*.5 + .5, m = clamp(p.mouth || 0), sc = p.scared || 0;
  c.save(); c.translate(0, Math.sin(ph)*3 - (p.hop || 0));
  ell(c, 392, 470, 100, 44, .35, g2, 9); ell(c, 608, 470, 100, 44, -.35, g2, 9);                 // hind feet
  ell(c, 500, 410, 160, 108, 0, g1, 10); ell(c, 500, 450, 108, 58, 0, '#eef6b8', 7);              // body + belly
  ell(c, 500, 508 - 10, 26, 12, 0, g2, 6);
  c.beginPath(); c.arc(500, 396 + th*3, 38 + th*4, .1, Math.PI - .1); fillStroke(c, '#e9f3a0', 5);   // throat
  ell(c, 432, 300, 54, 50, 0, g1, 9); ell(c, 568, 300, 54, 50, 0, g1, 9);                        // eye bumps
  for (const ex of [432, 568]){ c.beginPath(); c.arc(ex, 296, 33, 0, TAU); fillStroke(c, '#fff', 6); c.beginPath(); c.arc(ex + (p.lookx ?? 0), 298 + sc*2, sc ? 6 : 12, 0, TAU); c.fillStyle = OL; c.fill(); }
  c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(372, 370); c.quadraticCurveTo(500, 396 + m*60 + (sc ? -18 : 12), 628, 370); c.stroke();
  ell(c, 376, 436, 40, 62, .5, g1, 8); ell(c, 624, 436, 40, 62, -.5, g1, 8);                      // thighs
  c.fillStyle = 'rgba(30,90,30,.5)'; for (const [x, y] of [[450, 380], [540, 372], [500, 340]]){ c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); }
  c.restore();
}
function fishDraw(c, p, t){
  const ph = p.phase ?? t*6; c.save(); c.translate(500, 360 + Math.sin(ph*.5)*4);
  c.beginPath(); c.moveTo(-150, 0); c.lineTo(-250, -70 + Math.sin(ph)*20); c.lineTo(-240, 0); c.lineTo(-250, 70 + Math.sin(ph)*20); c.closePath(); fillStroke(c, '#e85d1a', 9);
  c.beginPath(); c.ellipse(0, 0, 175, 95, 0, 0, TAU); const gr = c.createLinearGradient(0, -95, 0, 95); gr.addColorStop(0, '#ff9a2e'); gr.addColorStop(.6, '#ffc454'); gr.addColorStop(1, '#fff0c0'); fillStroke(c, gr, 10);
  c.beginPath(); c.moveTo(-20, -90); c.quadraticCurveTo(10, -170, 90, -90); fillStroke(c, '#e85d1a', 8);
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 12; c.beginPath(); c.moveTo(-60, -60); c.quadraticCurveTo(-30, 0, -60, 60); c.stroke();
  c.beginPath(); c.arc(105, -18, 22, 0, TAU); fillStroke(c, '#fff', 6); c.beginPath(); c.arc(111, -16, 10, 0, TAU); c.fillStyle = OL; c.fill();
  c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(170, 20); c.quadraticCurveTo(145, 34, 120, 26); c.stroke();
  c.restore();
}
function eggsDraw(c, p, t, lt){
  const n = Math.round((p.n ?? 12)*clamp((lt - (p.at ?? 0))/(p.dur ?? 1)) + (p.dur ? 0 : 0)), R = rng(7), show = p.dur ? n : (p.n ?? 12);
  const pos = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) pos.push([500 + (i - (5 - r)/2)*78 + (R() - .5)*8, 470 - r*58 + (R() - .5)*6]);
  ell(c, 500, 490, 270, 40, 0, '#6b4a2b', 9);
  for (let i = 0; i < Math.min(show, pos.length); i++){ const k = p.dur ? clamp(((lt - (p.at ?? 0)) - i*(p.dur/Math.max(1, p.n ?? 12)))/.18) : 1; const sc = k < 1 ? 1 + (1 - k)*.5 : 1; c.save(); c.translate(pos[i][0], pos[i][1]); c.scale(sc*k, sc*k); ell(c, 0, -20, 34, 44, 0, '#fff7e8', 7); ell(c, -10, -34, 7, 12, .4, 'rgba(255,255,255,.9)', 0); c.restore(); }
}
function jellyDraw(c, p, t, lt){
  const R = rng(9), pos = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 7 - r*1; k++) pos.push([180 + k*(640/(6 - r*0.5)) + (R() - .5)*20 + r*30, 470 - r*95 + (R() - .5)*14]);
  pos.sort((a, b) => b[0] - a[0]);
  const left = Math.ceil(pos.length*(1 - clamp(((lt) - (p.eatAt ?? 99))/(p.eatDur ?? .4))));
  const vis = pos.slice(pos.length - left);
  if (left > 0){ c.beginPath(); c.ellipse(500, 400, 360, 130, 0, 0, TAU); c.fillStyle = 'rgba(200,245,228,.40)'; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(40,110,90,.7)'; c.stroke(); }
  for (const [x, y] of vis){ c.beginPath(); c.arc(x, y - 30, 56, 0, TAU); c.fillStyle = 'rgba(225,252,240,.78)'; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(30,95,75,.95)'; c.stroke(); c.beginPath(); c.arc(x, y - 30, 24, 0, TAU); c.fillStyle = OL; c.fill(); c.beginPath(); c.arc(x - 8, y - 38, 7, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(x - 24, y - 52, 9, 0, TAU); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); }
}
function tadpoleDraw(c, p, t){
  const w = Math.sin(t*9 + (p.ph ?? 0)), by = 330 + Math.sin(t*3 + (p.ph ?? 0))*8;
  c.save(); c.lineCap = 'round';
  for (const [col, lw] of [[OL, 52], ['#55733a', 36]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(380, by); c.bezierCurveTo(300, by + w*50, 230, by - w*60, 90, by + w*70); c.stroke(); }
  ell(c, 520, by, 128, 100, 0, '#4d6b34', 10); ell(c, 540, by + 40, 78, 44, 0, '#b4d184', 0);
  c.beginPath(); c.arc(580, by - 28, 36, 0, TAU); fillStroke(c, '#fff', 7); c.beginPath(); c.arc(592, by - 26, 17, 0, TAU); c.fillStyle = OL; c.fill(); c.beginPath(); c.arc(586, by - 34, 6, 0, TAU); c.fillStyle = '#fff'; c.fill();
  c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(618, by + 22); c.quadraticCurveTo(590, by + 36, 560, by + 28); c.stroke();
  c.restore();
}
function padDraw(c, p, t){
  c.save(); c.translate(500, 470); c.beginPath(); c.moveTo(0, 0); c.ellipse(0, 0, 330, 70, 0, .35, TAU - .02); c.closePath(); fillStroke(c, '#46a838', 9);
  c.strokeStyle = 'rgba(20,80,20,.6)'; c.lineWidth = 5; for (let i = 0; i < 7; i++){ const a = .6 + i*.85; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a)*300, Math.sin(a)*60); c.stroke(); } c.restore();
}
function coinDraw(c, p, t){
  c.save(); c.translate(500, 360); c.beginPath(); c.arc(0, 0, 130, 0, TAU); const gr = c.createRadialGradient(-40, -40, 10, 0, 0, 130); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(1, '#e0a421'); fillStroke(c, gr, 11);
  c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.lineWidth = 7; c.strokeStyle = '#a8740f'; c.stroke(); c.font = `900 120px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#b97f12'; c.fillText('$', 0, 6);
  const sh = (t*1.4)%1; c.save(); c.globalAlpha = Math.sin(sh*Math.PI)*.8; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-90 + sh*120, -110); c.lineTo(-60 + sh*120, -110); c.lineTo(-100 + sh*120, 100); c.lineTo(-130 + sh*120, 100); c.fill(); c.restore(); c.restore();
}
function plateDraw(c, p, t){
  ell(c, 500, 455, 300, 62, 0, '#ffffff', 10); ell(c, 500, 458, 220, 38, 0, '#e8edf2', 6);
  c.strokeStyle = '#b8c4d0'; c.lineWidth = 6; c.beginPath(); c.ellipse(500, 455, 262, 50, 0, .2, Math.PI - .2); c.stroke();
}
function calendarDraw(c, p, t, lt){
  const num = Math.round((p.num ?? 1) + ((p.numTo ?? p.num ?? 1) - (p.num ?? 1))*ease(clamp((lt - (p.at ?? 0))/(p.numDur ?? 2))));
  c.save(); c.translate(500, 300); c.beginPath(); c.roundRect(-250, -230, 500, 460, 28); fillStroke(c, '#fffdf4', 12);
  c.beginPath(); c.roundRect(-250, -230, 500, 120, 28); fillStroke(c, '#d93b34', 12);
  c.fillStyle = '#fff'; c.font = `900 70px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('YEAR', 0, -168);
  c.fillStyle = OL; c.font = `900 ${num > 9 ? 230 : 270}px ${FONT}`; c.fillText(String(num), 0, 20);
  for (const x of [-130, 130]){ c.beginPath(); c.roundRect(x - 14, -262, 28, 70, 12); fillStroke(c, '#aab', 6); }
  c.restore();
}
function turtleAbs(c, p, t, lt){
  c.save(); c.translate(500, 500);
  if (p.clipY != null){ const cy = p.clipTo != null ? lerp(p.clipY, p.clipTo, ease(clamp(((lt ?? 0) - (p.clipAt ?? 0))/(p.clipDur ?? 1)))) : p.clipY;
    c.save(); c.beginPath(); c.rect(-600, -600, 1200, 600 + (cy - 500)); c.clip(); c.translate(0, p.clipLift ? (cy - 500)*0 : 0); turtleDraw(c, p, t); c.restore();
    c.save(); c.translate(0, cy - 500 + 8); c.beginPath(); c.ellipse(60, 6, 360, 62, 0, 0, TAU); fillStroke(c, '#6b4a2b', 10); c.fillStyle = 'rgba(40,24,10,.45)'; c.beginPath(); c.ellipse(40, 22, 300, 34, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(160,120,70,.55)'; for (let i = 0; i < 16; i++){ c.beginPath(); c.ellipse(-250 + i*40, -14 + (i*37)%22, 10 + (i%3)*3, 6, 0, 0, TAU); c.fill(); } c.restore(); }
  else turtleDraw(c, p, t);
  c.restore();
}

// ---- v2 props (signs, arrows, photo, bags, box, tank, zzz, food)
function popK(lt, at, d = .28){ const k = clamp((lt - at)/d); return lt < at ? 0 : (k < 1 ? 1 + Math.sin(k*Math.PI)*.16 - (1 - k)*.0 : 1)*Math.min(1, k*1.6); }
function arrowDraw(c, p, t, lt){
  const k = p.dur ? easeOut(clamp((lt - (p.at ?? 0))/p.dur)) : 1; if (k <= 0) return; const pul = 1 + Math.sin(t*9)*.025;
  c.save(); c.translate(500, 300); c.scale(pul, pul); c.beginPath(); c.rect(-470, -240, 940*k, 480); c.clip();
  c.beginPath(); c.moveTo(-400, -64); c.lineTo(120, -64); c.lineTo(120, -150); c.lineTo(420, 0); c.lineTo(120, 150); c.lineTo(120, 64); c.lineTo(-400, 64); c.closePath(); c.lineJoin = 'round';
  const gr = c.createLinearGradient(0, -150, 0, 150); gr.addColorStop(0, '#ff5a3c'); gr.addColorStop(1, '#e0121c'); fillStroke(c, gr, 18);
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 12; c.beginPath(); c.moveTo(-370, -34); c.lineTo(100, -34); c.stroke(); c.restore();
}
function signDraw(c, p, t, lt){
  const k = popK(lt, p.at ?? 0); if (k <= 0) return; const lines = String(p.text || '').split('\n'), bw = p.bw ?? 880, bh = p.bh ?? (lines.length > 1 ? 330 : 250);
  c.save(); c.translate(500, 500); c.scale(k, k); c.rotate(Math.sin(t*1.7)*.012 + (p.rot ?? 0));
  c.beginPath(); c.roundRect(-34, -bh - 130, 68, bh + 130, 10); fillStroke(c, '#7b5430', 12);
  c.beginPath(); c.roundRect(-bw/2, -bh - 150, bw, bh, 34); fillStroke(c, p.col || '#2f6bd1', 16);
  c.beginPath(); c.roundRect(-bw/2 + 18, -bh - 132, bw - 36, bh - 36, 24); c.lineWidth = 7; c.strokeStyle = p.edge || 'rgba(255,255,255,.75)'; c.stroke();
  const fs = p.size ?? Math.min(150, (bw - 90)/(Math.max(...lines.map(l => l.length))*.62), (bh - 50)/(lines.length*1.12)); c.font = `900 ${fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((l, i) => { const yy = -bh - 150 + bh/2 + (i - (lines.length - 1)/2)*fs*1.1; c.lineWidth = fs*.12; c.strokeStyle = OL; c.lineJoin = 'round'; c.strokeText(l, 0, yy); c.fillStyle = (p.hl != null && i === p.hl) ? '#ffd23c' : (p.fg || '#fff'); c.fillText(l, 0, yy); });
  c.restore();
}
function photoDraw(c, p, t, lt){
  const k = popK(lt, p.at ?? 0, .3); if (k <= 0) return;
  c.save(); c.translate(500, 300); c.rotate((p.rot ?? -.1) + Math.sin(t*1.3)*.018); c.scale(k, k);
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 12; c.beginPath(); c.roundRect(-250, -290, 500, 600, 16); fillStroke(c, '#fffdf2', 12); c.shadowColor = 'transparent';
  c.save(); c.beginPath(); c.rect(-212, -252, 424, 424); c.clip(); const gr = c.createLinearGradient(0, -252, 0, 172); gr.addColorStop(0, '#9fd8ff'); gr.addColorStop(1, '#d7f0ff'); c.fillStyle = gr; c.fillRect(-212, -252, 424, 424);
  c.fillStyle = '#7cc25a'; c.fillRect(-212, 90, 424, 90);
  CAST.toon(c, 'girl', 0, 432, 1.0, {expr:'happy', armL:'relax', armR:'wave', noShadow:true}); c.restore();
  c.beginPath(); c.rect(-212, -252, 424, 424); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.fillStyle = OL; c.font = `900 118px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.label || 'HERS', 0, 238);
  c.save(); c.translate(0, -296); c.rotate(.06); c.fillStyle = 'rgba(255,224,90,.85)'; c.fillRect(-70, -22, 140, 44); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.strokeRect(-70, -22, 140, 44); c.restore();
  c.restore();
}
function bagsDraw(c, p, t, lt){
  const n = p.n ?? 3; for (let i = 0; i < n; i++){ const k = popK(lt, (p.at ?? 0) + i*(p.gap ?? .12)); if (k <= 0) continue; const x = 500 + (i - (n - 1)/2)*270, sw = Math.sin(t*2 + i*1.7)*.06;
    c.save(); c.translate(x, 150); c.rotate(sw); c.scale(k, k);
    c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-150, 90, -120, 260); c.quadraticCurveTo(-110, 350, -70, 366); c.lineTo(70, 366); c.quadraticCurveTo(110, 350, 120, 260); c.quadraticCurveTo(150, 90, 26, 0); c.closePath();
    c.fillStyle = 'rgba(225,244,255,.5)'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#4f7da0'; c.lineJoin = 'round'; c.stroke();
    c.save(); c.clip(); c.fillStyle = 'rgba(80,185,235,.55)'; c.fillRect(-170, 175, 340, 200); c.restore();
    c.save(); c.translate(0, 285 + Math.sin(t*3 + i)*5); c.scale(.2, .2); turtleDraw(c, {kind:'slider', phase:t*9 + i, neck:1}, t); c.restore();
    c.strokeStyle = '#4f7da0'; c.lineWidth = 12; c.beginPath(); c.moveTo(-40, -2); c.lineTo(40, -2); c.stroke(); c.fillStyle = '#e5222a'; c.beginPath(); c.roundRect(-30, -20, 60, 26, 8); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-70, 170, 10, 46, .2, 0, TAU); c.fill(); c.restore(); }
}
function boxDraw(c, p, t, lt){
  c.save(); c.translate(500, 400); const w = 280, h = 150;
  if (p.turtle !== false){ c.save(); c.beginPath(); c.rect(-300, -400, 600, 400 + 4); c.clip(); c.translate(-6, -h + 16 + Math.sin(t*2.2)*5); c.scale(.34, .34); turtleDraw(c, {kind:'slider', phase:t*3, neck:1.2, lookx:10}, t); c.restore(); }
  c.beginPath(); c.moveTo(-w, -h + 10); c.lineTo(w, -h + 10); c.lineTo(w - 22, h); c.lineTo(-w + 22, h); c.closePath(); fillStroke(c, '#c98f55', 12);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-w + 10, -h + 14, 2*w - 20, 26);
  c.beginPath(); c.moveTo(-w, -h + 10); c.lineTo(-w - 50, -h - 40); c.lineTo(-w + 70, -h - 24); c.lineTo(-w + 80, -h + 10); c.closePath(); fillStroke(c, '#d9a367', 10);
  c.beginPath(); c.moveTo(w, -h + 10); c.lineTo(w + 50, -h - 40); c.lineTo(w - 70, -h - 24); c.lineTo(w - 80, -h + 10); c.closePath(); fillStroke(c, '#d9a367', 10);
  c.fillStyle = '#e5222a'; c.beginPath(); c.roundRect(-64, -30, 128, 96, 12); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.fillStyle = '#fff'; c.fillRect(-12, -14, 24, 64); c.fillRect(-44, 4, 88, 24);
  c.fillStyle = OL; c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.label || 'RESCUE', 150, 40); c.restore();
}
function tankDraw(c, p, t, lt){
  const k = popK(lt, p.at ?? 0); if (k <= 0) return; c.save(); c.translate(500, 500); c.scale(k, k);
  const X0 = -330, X1 = 330, Y0 = -330, Y1 = 0, WL = -230;
  c.beginPath(); c.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 18); c.fillStyle = 'rgba(200,235,255,.30)'; c.fill();
  c.save(); c.beginPath(); c.roundRect(X0 + 6, Y0 + 6, X1 - X0 - 12, Y1 - Y0 - 12, 14); c.clip();
  const wg = c.createLinearGradient(0, WL, 0, Y1); wg.addColorStop(0, 'rgba(110,205,240,.78)'); wg.addColorStop(1, 'rgba(40,130,190,.88)'); c.fillStyle = wg; c.fillRect(X0, WL, X1 - X0, Y1 - WL);
  c.fillStyle = '#e8cf8a'; c.beginPath(); c.moveTo(X0, -42); c.quadraticCurveTo(0, -70, X1, -34); c.lineTo(X1, Y1); c.lineTo(X0, Y1); c.closePath(); c.fill();
  c.fillStyle = '#8d8a80'; c.beginPath(); c.ellipse(-210, -40, 64, 34, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = '#2f9a3c'; c.lineWidth = 14; c.lineCap = 'round'; for (const [bx, hh] of [[230, 170], [262, 130], [200, 120]]){ c.beginPath(); c.moveTo(bx, -40); c.quadraticCurveTo(bx + Math.sin(t*2 + bx)*22, -40 - hh*.6, bx + Math.sin(t*2 + bx)*30, -40 - hh); c.stroke(); }
  c.save(); c.translate(-30 + Math.sin(t*.9)*40, -100 + Math.sin(t*1.7)*10); c.scale(.30, .30); turtleDraw(c, {kind:'slider', phase:t*5, neck:1.1}, t); c.restore();
  c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 6; i++){ const bt = (t*.6 + i*.17)%1; c.beginPath(); c.arc(150 + (i%3)*22 + Math.sin(bt*9 + i)*5, -50 - bt*180, 4 + (i%3)*2, 0, TAU); c.fill(); }
  c.restore();
  c.lineWidth = 12; c.strokeStyle = OL; c.beginPath(); c.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 18); c.stroke();
  c.fillStyle = '#3a3f4a'; c.beginPath(); c.roundRect(X0 - 14, Y0 - 22, X1 - X0 + 28, 34, 10); c.fill(); c.lineWidth = 8; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 12; c.beginPath(); c.moveTo(X0 + 36, Y0 + 40); c.lineTo(X0 + 36, -150); c.stroke(); c.restore();
}
function zzzDraw(c, p, t){
  c.save(); c.font = `900 120px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (let i = 0; i < 3; i++){ const ph = ((t*.5 + i/3)%1), a = Math.sin(ph*Math.PI), sz = .55 + ph*.8; c.save(); c.translate(560 + ph*140 + Math.sin(ph*6 + i)*14, 380 - ph*330); c.rotate(-.18 + Math.sin(t + i)*.08); c.scale(sz, sz); c.globalAlpha = a; c.lineWidth = 20; c.strokeStyle = OL; c.strokeText('Z', 0, 0); c.fillStyle = '#d6efff'; c.fillText('Z', 0, 0); c.restore(); }
  c.restore();
}
function foodDraw(c, p, t, lt){
  const n = p.n ?? 4, left = Math.ceil(n*(1 - clamp((lt - (p.eatAt ?? 99))/(p.eatDur ?? .5)))), R = rng(21);
  for (let i = 0; i < left; i++){ const x = 500 + (i - (n - 1)/2)*150, y = 470 - (i%2)*34; c.save(); c.translate(x, y); c.rotate((R() - .5)*.8); c.beginPath(); c.moveTo(-90, 0); c.bezierCurveTo(-110, -100, -30, -150, 20, -130); c.bezierCurveTo(100, -140, 120, -40, 80, 6); c.quadraticCurveTo(0, 30, -90, 0); c.closePath(); fillStroke(c, i%2 ? '#7fd24a' : '#5fbd3a', 9);
    c.strokeStyle = 'rgba(30,100,20,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-70, -4); c.quadraticCurveTo(0, -60, 70, -30); c.moveTo(-10, -52); c.lineTo(-24, -100); c.moveTo(30, -48); c.lineTo(44, -100); c.stroke(); c.restore(); }
}
function sparkleDraw(c, p, t){
  const R = rng(p.seed ?? 5), n = p.n ?? 9; for (let i = 0; i < n; i++){ const x = 120 + R()*760, y = 60 + R()*380, tw = Math.abs(Math.sin(t*(3 + R()*3) + i*1.9)), r = 14 + tw*(26 + R()*18);
    c.save(); c.translate(x, y); c.rotate(.2 + i); c.fillStyle = i%3 ? '#fff7b0' : '#ffffff'; c.shadowColor = 'rgba(255,230,120,.9)'; c.shadowBlur = 24; c.beginPath(); for (let k = 0; k < 8; k++){ const a = k*Math.PI/4, rr = k%2 ? r*.28 : r; k ? c.lineTo(Math.cos(a)*rr, Math.sin(a)*rr) : c.moveTo(Math.cos(a)*rr, Math.sin(a)*rr); } c.closePath(); c.fill(); c.restore(); }
}
const DRAW = {sparkle:sparkleDraw, arrow:arrowDraw, sign:signDraw, photo:photoDraw, bags:bagsDraw, box:boxDraw, tank:tankDraw, zzz:zzzDraw, food:foodDraw, tadpole:tadpoleDraw, pad:padDraw, turtle:turtleAbs, frog:frogDraw, fish:fishDraw, eggs:eggsDraw, jelly:jellyDraw, coin:coinDraw, plate:plateDraw, calendar:calendarDraw};

// ------------------------------------------------------------ TV cartoon (on the screen in the room)
const tvC = document.createElement('canvas'); tvC.width = 640; tvC.height = 480;
function drawTV(t){
  const c = tvC.getContext('2d'); const gr = c.createLinearGradient(0, 0, 0, 480); gr.addColorStop(0, '#ff9d3c'); gr.addColorStop(1, '#a83cd8'); c.fillStyle = gr; c.fillRect(0, 0, 640, 480);
  c.save(); c.translate(320, 250); c.rotate(t*.3); c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 12; i++){ c.rotate(TAU/12); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -50); c.lineTo(900, 50); c.fill(); } c.restore();
  c.fillStyle = '#2b1a44'; for (let i = 0; i < 7; i++) c.fillRect(i*95, 330 - ((i*53)%90), 70, 200);
  c.save(); c.translate(320, 440 + Math.abs(Math.sin(t*5))*-26); c.scale(.62, .62); turtleDraw(c, {kind:'slider', phase:t*8, mouth:.6, brow:.6}, t);
  c.restore();
  c.fillStyle = '#ffd23c'; c.strokeStyle = OL; c.lineWidth = 12; c.font = `900 86px ${FONT}`; c.textAlign = 'center'; c.strokeText('TURBO!', 320, 90); c.fillText('TURBO!', 320, 90);
  c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < 480; y += 6) c.fillRect(0, y, 640, 2);
}

// ------------------------------------------------------------ the worlds
function skyMat(){
  return new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{sun:{value:new THREE.Vector3(-.4, .3, -1).normalize()}, cold:{value:0}, lin:{value:0}},
    vertexShader:'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`varying vec3 vP; uniform vec3 sun; uniform float cold, lin;
      void main(){ float h = clamp(vP.y, 0., 1.);
        vec3 hor = mix(vec3(1.,.88,.72), vec3(.80,.86,.93), cold), mid = mix(vec3(.50,.78,.98), vec3(.60,.70,.84), cold), top = mix(vec3(.14,.46,.93), vec3(.36,.48,.70), cold);
        vec3 c = mix(hor, mid, smoothstep(0., .2, h)); c = mix(c, top, smoothstep(.15, .75, h));
        float s = max(dot(normalize(vP), normalize(sun)), 0.);
        c += vec3(1.,.86,.55)*pow(s, 16.)*.5*(1.-cold) + vec3(1.,.95,.8)*pow(s, 260.)*1.6*(1.-cold);
        gl_FragColor = vec4(lin > .5 ? pow(c, vec3(2.2))*.62 : c, 1.); }`});
}
function waterMat(){
  return new THREE.ShaderMaterial({
    uniforms:{time:{value:0}, sunDir:{value:new THREE.Vector3(-.4, .3, -1).normalize()}, ice:{value:0}, fogCol:{value:new THREE.Color('#d4eaf0')}, fogNF:{value:new THREE.Vector2(90, 600)},
      rip0:{value:new THREE.Vector4(0, 0, -99, 0)}, rip1:{value:new THREE.Vector4(0, 0, -99, 0)}, tRefl:{value:null}, reflMat:{value:new THREE.Matrix4()}},
    vertexShader:'varying vec3 wp; varying vec4 vR; uniform mat4 reflMat; void main(){ vec4 w = modelMatrix*vec4(position,1.); wp = w.xyz; vR = reflMat*w; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader:`varying vec3 wp; varying vec4 vR; uniform sampler2D tRefl; uniform float time, ice; uniform vec3 sunDir, fogCol; uniform vec2 fogNF; uniform vec4 rip0, rip1;
      vec2 wv(vec2 p, vec2 dir, float f, float a, float sp){ return dir*cos(dot(dir, p)*f + time*sp)*f*a; }
      vec2 rg(vec2 p, vec4 r){ float age = time - r.z; if (age < 0.) return vec2(0.); vec2 d = p - r.xy; float L = length(d); float R = age*2.2 + .05; float env = exp(-abs(L - R)*2.6)*exp(-age*.75)*r.w; float ring = cos((L - R)*15.)*env + .5*cos((L - R*.72)*11.)*exp(-abs(L - R*.72)*3.)*exp(-age*.9)*r.w; return normalize(d + 1e-4)*ring; }
      vec3 tm(vec3 c){ c *= 1.35/.6; vec3 a = c*(c + .0245786) - .000090537; vec3 b = c*(.983729*c + .4329510) + .238081; return pow(clamp(a/b, 0., 1.), vec3(1./2.2)); }
      void main(){ vec2 p = wp.xz; vec2 g = vec2(0.);
        g += wv(p, normalize(vec2(1., .4)), 1.1, .10, 1.1) + wv(p, normalize(vec2(-.5, 1.)), 1.9, .07, 1.5) + wv(p, normalize(vec2(.7, -.8)), 3.1, .05, 2.0) + wv(p, normalize(vec2(-1., -.3)), 5.3, .036, 2.6)
           + wv(p, normalize(vec2(.2, 1.)), 8.7, .022, 3.3) + wv(p, normalize(vec2(1., .9)), 14., .013, 4.1) + wv(p, normalize(vec2(-.6, .9)), 23., .005, 5.2) + wv(p, normalize(vec2(.9, -.4)), 37., .0025, 6.5);
        g += rg(p, rip0)*.55 + rg(p, rip1)*.55;
        vec3 n = normalize(vec3(-g.x*1.25, 1., -g.y*1.25)); vec3 v = normalize(cameraPosition - wp); float nv = max(dot(n, v), 0.); float fr = .04 + .96*pow(1. - nv, 4.);
        vec2 ruv = vR.xy/vR.w + vec2(g.x, g.y)*.05; ruv = clamp(ruv, .002, .998); vec3 refl = tm(texture2D(tRefl, ruv).rgb);
        float d = length(vec2(p.x*.78, p.y)); float dep = smoothstep(10.2, 3., d);
        vec3 body = mix(vec3(.26, .60, .44), vec3(.03, .24, .30), dep); body = mix(body, vec3(.38, .44, .22), smoothstep(9., 10.8, d)*.65); body += vec3(.03, .10, .06)*smoothstep(.15, .5, length(g));
        vec3 col = mix(body, refl, clamp(fr*1.1 + .30, 0., 1.));
        vec3 L = normalize(sunDir); float sp = pow(max(dot(reflect(-L, n), v), 0.), 380.)*4.5 + pow(max(dot(reflect(-L, n), v), 0.), 40.)*.18; col += vec3(1., .95, .8)*sp;
        col += vec3(.95, 1., 1.)*smoothstep(.70, 1.0, length(g)*2.2)*.10;
        col = mix(col, vec3(.86, .93, 1.)*(.9 + .1*sin(p.x*3.)), ice);
        float dc = length(cameraPosition - wp); col = mix(col, fogCol, smoothstep(fogNF.x, fogNF.y, dc)); gl_FragColor = vec4(col, 1.); }`});
}

function buildAll(){
  const R = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
  R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.35;
  const cam = new THREE.PerspectiveCamera(42, W/H, .04, 3500);
  const rt = new THREE.WebGLRenderTarget(576, 1024, {samples:2, minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter}), vcam = new THREE.PerspectiveCamera(42, W/H, .04, 3500), rtm = new THREE.Matrix4(), cplane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -WATER_Y);
  const sunDir = new THREE.Vector3(-.4, .3, -1).normalize();
  const G = {R, cam, rt, vcam, rtm, cplane, sunDir, scenes:{}, pools:{}, tmp:new THREE.Vector3(), mode:null};

  // ================= POND
  const sc = new THREE.Scene(); sc.fog = new THREE.Fog(new THREE.Color('#d4eaf0'), 80, 560); G.scenes.pond = sc;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), skyMat()); sc.add(sky); G.sky = sky;
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(), blending:THREE.AdditiveBlending, depthWrite:false, fog:false, transparent:true})); sunS.position.copy(sunDir).multiplyScalar(1200); sunS.scale.setScalar(560); sc.add(sunS); G.sunS = sunS;
  const cmat = new THREE.SpriteMaterial({map:cloudTex(), fog:false, depthWrite:false, transparent:true}), Rr = rng(5); G.clouds = [];
  for (let i = 0; i < 24; i++){ const s = new THREE.Sprite(cmat); const a = -1.9 + Rr()*3.8, d = 500 + Rr()*400; s.position.set(Math.sin(a)*d, 60 + Rr()*140, -Math.cos(a)*d); s.scale.set(320 + Rr()*280, 150 + Rr()*100, 1); sc.add(s); G.clouds.push(s); }
  G.hemi = new THREE.HemisphereLight(0xe6f2ff, 0xb5cf80, 1.7); sc.add(G.hemi); G.sunL = new THREE.DirectionalLight(0xfff0d0, 3.0); G.sunL.position.copy(sunDir).multiplyScalar(100); sc.add(G.sunL);
  const pondD = (x, z) => Math.hypot(x*.78 + fbm(x*.09, z*.09, 2, 4)*2.4, z + fbm(x*.07 + 9, z*.07, 2, 6)*1.6);
  const noGo = (x, z) => Math.hypot(x - 3.5, z - 11.2) < 2.1 || (Math.abs(x) < 3.3 && z > 8.6 && z < 20.2) || (Math.abs(x) < 7.5 && z > 14.0 && z < 24) || (x > -8.8 && x < -2.2 && z > 10.6 && z < 15.8);
  const hgt = (x, z) => { const d = pondD(x, z), far = sstep(40, 120, Math.hypot(x, z)); return lerp(-.95, 0, sstep(8.5, 11.6, d)) + far*(fbm(x*.012, z*.012, 4, 3)*46 + 2) + fbm(x*.35, z*.35, 2, 9)*.07*sstep(11, 14, d); };
  G.hgt = hgt;
  const SZ = 340, SEG = 440, tg = new THREE.PlaneGeometry(SZ, SZ, SEG, SEG); tg.rotateX(-Math.PI/2); const P = tg.attributes.position, N = P.count, colS = new Float32Array(N*3), colW = new Float32Array(N*3);
  const gA = new THREE.Color('#8bc944'), gB = new THREE.Color('#66ad38'), gC = new THREE.Color('#bfe060'), mud = new THREE.Color('#6b5030'), mud2 = new THREE.Color('#8a6a40'), snowA = new THREE.Color('#eef4fb'), snowB = new THREE.Color('#d0dcec'), tmp = new THREE.Color();
  for (let i = 0; i < N; i++){ const x = P.getX(i), z = P.getZ(i), h = hgt(x, z); P.setY(i, h); const n = fbm(x*.05, z*.05, 3, 5), d = pondD(x, z);
    tmp.copy(gA).lerp(gB, sstep(.4, .7, n)).lerp(gC, sstep(.5, .85, fbm(x*.11, z*.11, 2, 8))*.6); const hill = sstep(60, 160, Math.hypot(x, z)); tmp.lerp(new THREE.Color('#5f9f55'), hill*.5);
    const mk = 1 - sstep(.0, .5, h + .12 - (d > 10.5 ? 0 : 0)); const mm = clamp((1 - sstep(-.05, .35, h))*(d < 12.6 ? 1 : 0)); tmp.lerp(mud.clone().lerp(mud2, fbm(x*.4, z*.4, 2, 2)), mm*.9);
    colS[i*3] = tmp.r; colS[i*3 + 1] = tmp.g; colS[i*3 + 2] = tmp.b;
    const w2 = snowA.clone().lerp(snowB, fbm(x*.08, z*.08, 2, 1)); w2.lerp(new THREE.Color('#7a6a58'), mm*.65); colW[i*3] = w2.r; colW[i*3 + 1] = w2.g; colW[i*3 + 2] = w2.b; }
  tg.setAttribute('color', new THREE.BufferAttribute(colS.slice(), 3)); tg.computeVertexNormals(); const gt = grassTex(); gt.repeat.set(160, 160);
  G.grassT = gt; { const sk = document.createElement('canvas'); sk.width = sk.height = 512; const sg = sk.getContext('2d'), Rs = rng(404); sg.fillStyle = '#f4f8fc'; sg.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++){ const x = Rs()*512, y = Rs()*512, r = 1 + Rs()*7; sg.fillStyle = Rs() < .5 ? `rgba(150,180,215,${.05 + Rs()*.10})` : `rgba(255,255,255,${.25 + Rs()*.4})`; sg.beginPath(); sg.ellipse(x, y, r*1.6, r, Rs()*3, 0, TAU); sg.fill(); }
    for (let i = 0; i < 900; i++){ const x = Rs()*512, y = Rs()*512; sg.fillStyle = 'rgba(255,255,255,.95)'; sg.fillRect(x, y, 1.5, 1.5); }
    const stx = new THREE.CanvasTexture(sk); stx.wrapS = stx.wrapT = THREE.RepeatWrapping; stx.colorSpace = THREE.SRGBColorSpace; stx.anisotropy = 8; stx.repeat.set(120, 120); G.snowT = stx; } const terrain = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({vertexColors:true, map:gt})); sc.add(terrain); G.terrain = terrain; G.colS = colS; G.colW = colW;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({color:0x6aa04a, fog:true})); floor.rotation.x = -Math.PI/2; floor.position.y = -3; sc.add(floor);
  // hills ring
  { const NA = 300, NR = 10, pos = [], cols = [], idx = [], c0 = new THREE.Color('#5c8f78'), c1 = new THREE.Color('#8dbb88'), c2 = new THREE.Color('#bcd8c8');
    for (let r = 0; r <= NR; r++) for (let a = 0; a <= NA; a++){ const ang = a/NA*TAU, k = r/NR; const pk = fbm(Math.cos(ang)*2.4 + 5, Math.sin(ang)*2.4 + 5, 4, 11), H0 = 30 + pk*pk*210; const rad = 900 - k*k*160; pos.push(Math.cos(ang)*rad, -5 + k*H0, Math.sin(ang)*rad); const m = c0.clone().lerp(c1, k).lerp(c2, sstep(.7, 1, k)); cols.push(m.r, m.g, m.b); }
    for (let r = 0; r < NR; r++) for (let a = 0; a < NA; a++){ const i0 = r*(NA + 1) + a, i1 = i0 + 1, i2 = i0 + NA + 1, i3 = i2 + 1; idx.push(i0, i2, i1, i1, i2, i3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
    const hm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide, fog:true})); sc.add(hm); G.hills = hm; }
  // water
  const wm = waterMat(); const water = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), wm); G.water = water; wm.uniforms.tRefl.value = rt.texture; water.rotation.x = -Math.PI/2; water.position.y = WATER_Y; sc.add(water); G.wm = wm;
  // trees: broadleaf, pine, willow, birch + bushes (lots, with leaf texture so they stay crisp)
  const leafT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g2 = c.getContext('2d'), Rl = rng(17); g2.fillStyle = '#e6e6e6'; g2.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 900; k++){ const v = 188 + Rl()*67; g2.fillStyle = `rgb(${v},${v},${v})`; g2.beginPath(); g2.ellipse(Rl()*256, Rl()*256, 3 + Rl()*7, 2 + Rl()*4, Rl()*3, 0, TAU); g2.fill(); }
    for (let k = 0; k < 260; k++){ g2.strokeStyle = `rgba(40,40,40,${.12 + Rl()*.2})`; g2.lineWidth = 1.5; g2.beginPath(); const x = Rl()*256, y = Rl()*256; g2.moveTo(x, y); g2.lineTo(x + (Rl() - .5)*14, y + (Rl() - .5)*14); g2.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const barkT2 = barkTex(); barkT2.repeat.set(1, 2);
  const trunkM = new THREE.MeshLambertMaterial({map:barkT2, color:0xc9a77c}), birchM = new THREE.MeshLambertMaterial({color:0xece6d8});
  const leafM = [0x5bab3d, 0x7bbf4a, 0x4a9a3a, 0x93cc50, 0x3f8f3a].map(c => new THREE.MeshLambertMaterial({color:c, flatShading:true, map:leafT})); G.leafM = leafM;
  const pineM = [0x2d6e3c, 0x3a7f47].map(c => new THREE.MeshLambertMaterial({color:c, flatShading:true, map:leafT})), willowM = [0x9ccc58, 0x86bb4a].map(c => new THREE.MeshLambertMaterial({color:c, map:leafT}));
  const Rt = rng(31), leafG = new THREE.IcosahedronGeometry(1, 2); G.foliage = [].concat(leafM, pineM, willowM);
  const addTree = (x, z, h, kind) => { const g = new THREE.Group(), y0 = hgt(x, z);
    if (kind === 'pine'){ const tr = new THREE.Mesh(new THREE.CylinderGeometry(.14*h/5, .22*h/5, h*.35, 7), trunkM); tr.position.y = h*.17; g.add(tr); for (let i = 0; i < 5; i++){ const r = h*(.30 - i*.045), co = new THREE.Mesh(new THREE.ConeGeometry(r, h*.34, 9), pineM[i%2]); co.position.y = h*(.28 + i*.17); g.add(co); } }
    else if (kind === 'willow'){ const tr = new THREE.Mesh(new THREE.CylinderGeometry(.2*h/5, .32*h/5, h*.5, 8), trunkM); tr.position.y = h*.25; tr.rotation.z = .12; g.add(tr); const top = new THREE.Mesh(leafG, willowM[0]); top.scale.set(h*.55, h*.28, h*.55); top.position.y = h*.62; g.add(top);
      for (let i = 0; i < 26; i++){ const a = Rt()*TAU, rr = h*(.25 + Rt()*.3), len = h*(.3 + Rt()*.25); const st = new THREE.Mesh(new THREE.CylinderGeometry(.015, .05, len, 4), willowM[i%2]); st.position.set(Math.cos(a)*rr, h*.58 - len/2, Math.sin(a)*rr); g.add(st); } }
    else if (kind === 'birch'){ const tr = new THREE.Mesh(new THREE.CylinderGeometry(.1*h/5, .16*h/5, h*.62, 7), birchM); tr.position.y = h*.31; g.add(tr); for (let i = 0; i < 4; i++){ const l = new THREE.Mesh(leafG, leafM[(i + 1)%5]); const r = h*(.22 - i*.015); l.scale.set(r, r*.95, r); l.position.set((Rt() - .5)*h*.25, h*(.62 + i*.1), (Rt() - .5)*h*.25); g.add(l); } }
    else { const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18*h/4, .3*h/4, h*.55, 8), trunkM); tr.position.y = h*.27; g.add(tr); for (let i = 0; i < 6; i++){ const l = new THREE.Mesh(leafG, leafM[Math.floor(Rt()*5)]); const r = h*(.34 - i*.025); l.scale.set(r, r*.85, r); const aa = i*1.1 + Rt(); l.position.set(Math.cos(aa)*h*.2*(i > 0), h*(.55 + i*.1), Math.sin(aa)*h*.2*(i > 0)); g.add(l); } }
    g.rotation.y = Rt()*TAU; g.position.set(x, y0, z); sc.add(g); };
  const kinds = ['b', 'b', 'b', 'pine', 'birch', 'b', 'pine', 'birch'];
  for (let i = 0, k = 0; k < 190 && i < 4000; i++){ const a = Rt()*TAU, d = 12 + Math.pow(Rt(), 1.5)*130; const x = Math.cos(a)*d, z = Math.sin(a)*d; if (pondD(x, z) < 12.5) continue; if (Math.abs(x) < 5.5 && z > 4 && z < 24) continue; if (noGo(x, z)) continue; if (Math.hypot(x - 1.5, z - 7) < 1) continue; addTree(x, z, 4.5 + Rt()*6, kinds[k%kinds.length]); k++; }
  [[-9, -12, 'willow', 7.5], [10, -11, 'willow', 8], [-13, 6, 'willow', 7], [14, 9, 'willow', 7.5], [-11.5, 16, 'birch', 6.5], [7.5, 15, 'birch', 6]].forEach(a => addTree(a[0], a[1], a[3], a[2]));
  [[-16, 4, 7.5], [17, 8, 8.5], [-20, 20, 7], [21, 22, 8], [-8, -24, 8], [12, -22, 9], [-26, -6, 8], [27, -4, 7.5]].forEach(a => addTree(a[0], a[1], a[2], 'b'));
  { const bushM = leafM, berry = [0xe5384d, 0xffd13b, 0xff7fb0, 0xffffff].map(c => new THREE.MeshBasicMaterial({color:c})); let k = 0;
    for (let i = 0; i < 3000 && k < 150; i++){ const a = Rt()*TAU, d = 11 + Rt()*30; const x = Math.cos(a)*d/.78, z = Math.sin(a)*d; if (pondD(x, z) < 11.8 || noGo(x, z) || (Math.abs(x) < 2.6 && z > 8.5 && z < 15)) continue; const g = new THREE.Group(); const n = 2 + Math.floor(Rt()*3);
      for (let q = 0; q < n; q++){ const b = new THREE.Mesh(leafG, bushM[Math.floor(Rt()*5)]); const r = .3 + Rt()*.55; b.scale.set(r*1.2, r*.8, r*1.2); b.position.set((Rt() - .5)*.9, r*.55, (Rt() - .5)*.9); g.add(b); }
      if (Rt() < .5){ const bm = berry[Math.floor(Rt()*4)]; for (let q = 0; q < 8; q++){ const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), bm); f.position.set((Rt() - .5)*1.1, .35 + Rt()*.5, (Rt() - .5)*1.1); g.add(f); } }
      g.position.set(x, hgt(x, z), z); sc.add(g); k++; } }
  // reeds / cattails / lily pads / rocks / flowers
  const reedM = [0x5f9b2e, 0x77ad3a, 0x4a8a2a].map(c => new THREE.MeshLambertMaterial({color:c})), brownM = new THREE.MeshLambertMaterial({color:0x5a3a20}), Rq = rng(55);
  for (let i = 0; i < 260; i++){ const a = Rq()*TAU, d = 9.2 + Rq()*2.0; let x = Math.cos(a)*d/.78, z = Math.sin(a)*d; if (z > 3 && Math.abs(x) < 9) continue; const y0 = Math.max(hgt(x, z), WATER_Y - .15);
    for (let k = 0; k < 3; k++){ const hh = .8 + Rq()*1.2; const b = new THREE.Mesh(new THREE.CylinderGeometry(.012, .035, hh, 4), reedM[k%3]); b.position.set(x + (Rq() - .5)*.3, y0 + hh/2, z + (Rq() - .5)*.3); b.rotation.set((Rq() - .5)*.3, 0, (Rq() - .5)*.3); sc.add(b);
      if (Rq() < .35){ const ct = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .22, 3, 6), brownM); ct.position.set(b.position.x, y0 + hh + .08, b.position.z); sc.add(ct); } } }
  const padM = new THREE.MeshLambertMaterial({color:0x3f9a34, side:THREE.DoubleSide}), padM2 = new THREE.MeshLambertMaterial({color:0x58b045, side:THREE.DoubleSide});
  for (let i = 0; i < 64; i++){ const a = Rq()*TAU, d = 1.5 + Rq()*7.5; const x = Math.cos(a)*d*1.2, z = Math.sin(a)*d; if (Math.hypot(x + 2.2, z + 3.2) < 3.2) continue; const r = .35 + Rq()*.3; const pad = new THREE.Mesh(new THREE.CircleGeometry(r, 18, .5, TAU - .5), i%2 ? padM : padM2); pad.rotation.x = -Math.PI/2; pad.rotation.z = Rq()*TAU; pad.position.set(x, WATER_Y + .01, z); sc.add(pad); G.pads = (G.pads || []).concat(pad);
    if (i%6 === 0){ const fl = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshLambertMaterial({color:0xff7aa8})); fl.scale.y = .6; fl.position.set(x, WATER_Y + .07, z); sc.add(fl); } }
  { const big = new THREE.Mesh(new THREE.CircleGeometry(.8, 28, .5, TAU - .5), padM2); big.rotation.x = -Math.PI/2; big.rotation.z = .4; big.position.set(1.2, WATER_Y + .015, 6.8); sc.add(big); G.pads.push(big); }
  const rockM = new THREE.MeshLambertMaterial({color:0x8d8a80, flatShading:true});
  for (let i = 0; i < 26; i++){ const a = Rq()*TAU, d = 10 + Rq()*14; const x = Math.cos(a)*d/.78, z = Math.sin(a)*d; const g = new THREE.IcosahedronGeometry(.25 + Rq()*.7, 0); g.scale(1, .6, 1); const m = new THREE.Mesh(g, rockM); m.position.set(x, hgt(x, z) + .08, z); m.rotation.y = Rq()*TAU; sc.add(m); }
  { const fcol = [0xffd93b, 0xff6f91, 0xffffff, 0xb784ff]; const fgp = new THREE.Group(); sc.add(fgp); G.flowers = fgp; for (let i = 0; i < 700; i++){ const a = Rq()*TAU, d = 11.5 + Rq()*40; const x = Math.cos(a)*d/.78, z = Math.sin(a)*d; if (pondD(x, z) < 11.5 || noGo(x, z)) continue; const f = new THREE.Mesh(new THREE.SphereGeometry(.07 + Rq()*.05, 6, 5), new THREE.MeshBasicMaterial({color:fcol[i%4]})); f.position.set(x, hgt(x, z) + .22 + Rq()*.2, z); fgp.add(f); const st = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .3, 3), reedM[0]); st.position.set(x, hgt(x, z) + .1, z); fgp.add(st); } }
  { const tc = document.createElement('canvas'); tc.width = 128; tc.height = 128; const tg2 = tc.getContext('2d'), Rg = rng(88);
    for (let i = 0; i < 9; i++){ const x = 14 + i*12 + (Rg() - .5)*6, h = 60 + Rg()*58, lean = (Rg() - .5)*40; tg2.beginPath(); tg2.moveTo(x - 6, 128); tg2.quadraticCurveTo(x, 128 - h*.6, x + lean, 128 - h); tg2.quadraticCurveTo(x + 2, 128 - h*.55, x + 6, 128); tg2.closePath(); tg2.fillStyle = `hsl(${85 + Rg()*30},${55 + Rg()*20}%,${34 + Rg()*26}%)`; tg2.fill(); }
    const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace;
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute([-.5,0,0, .5,0,0, .5,1,0, -.5,1,0, 0,0,-.5, 0,0,.5, 0,1,.5, 0,1,-.5], 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute([0,0, 1,0, 1,1, 0,1, 0,0, 1,0, 1,1, 0,1], 2)); pg.setIndex([0,1,2, 0,2,3, 4,5,6, 4,6,7]); pg.computeVertexNormals();
    const tn = 2600, im = new THREE.InstancedMesh(pg, new THREE.MeshLambertMaterial({map:tt, transparent:true, alphaTest:.45, side:THREE.DoubleSide}), tn), Rz = rng(91), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), ax = new THREE.Vector3(0, 1, 0); let k = 0;
    while (k < tn){ const a = Rz()*TAU, d = 10 + Math.pow(Rz(), 1.6)*38, x = Math.cos(a)*d/.78, z = Math.sin(a)*d; if (pondD(x, z) < 10.9 || noGo(x, z) || (Math.abs(x) < 2.4 && z > 9 && z < 14.6)) continue; const sz = .4 + Rz()*.75; q.setFromAxisAngle(ax, Rz()*TAU); sv.set(sz*1.4, sz, sz*1.4); pv.set(x, hgt(x, z) - .02, z); m4.compose(pv, q, sv); im.setMatrixAt(k++, m4); }
    sc.add(im); G.tufts = im; }
  // log
  const barkT = barkTex(); barkT.repeat.set(1, 3);
  const log = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, 4.6, 14), new THREE.MeshLambertMaterial({map:barkT})); log.rotation.z = Math.PI/2; log.rotation.y = -.35; log.position.set(-2.2, -.02, -3.2); sc.add(log);
  const logEnd = new THREE.Mesh(new THREE.CircleGeometry(.34, 14), new THREE.MeshLambertMaterial({color:0xd8b27a})); logEnd.position.set(-2.2 + Math.cos(.35)*2.3, -.02, -3.2 + Math.sin(.35)*2.3); logEnd.rotation.y = Math.PI/2 - .35; sc.add(logEnd);
  { const wt2 = woodTex(); wt2.repeat.set(1.8, 5.6); const wood = new THREE.MeshLambertMaterial({map:wt2, color:0xffe0bd}), dk = new THREE.MeshLambertMaterial({color:0x5a3b20});
    const top = new THREE.Mesh(new THREE.BoxGeometry(5.4, .14, 10.2), wood); top.position.set(0, .07, 14.5); sc.add(top);
    for (const [x, z] of [[-2.6, 9.7], [2.6, 9.7], [-2.6, 19.4], [2.6, 19.4]]){ const po = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, 1.7, 8), dk); po.position.set(x, -.2, z); sc.add(po); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .06, 8), dk); cap.position.set(x, .62, z); po.position.y = -.2; sc.add(cap); cap.position.y = .17; }
    for (const z of [9.45]){ const bm = new THREE.Mesh(new THREE.BoxGeometry(5.5, .1, .12), dk); bm.position.set(0, .12, z); sc.add(bm); } }
  // nest mound on the bank
  { const mound = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 12), new THREE.MeshLambertMaterial({color:0x6e4f2e})); mound.scale.y = .22; mound.position.set(-5.2, hgt(-5.2, 12.8) + .02, 12.8); sc.add(mound); G.mound = mound; }
  // snow + dust
  const snN = 700, snG = new THREE.BufferGeometry(), snP = new Float32Array(snN*3), Rs = rng(61); for (let i = 0; i < snN; i++){ snP[i*3] = (Rs() - .5)*30; snP[i*3 + 1] = Rs()*14; snP[i*3 + 2] = (Rs() - .5)*30; } snG.setAttribute('position', new THREE.BufferAttribute(snP, 3));
  const snow = new THREE.Points(snG, new THREE.PointsMaterial({color:0xffffff, size:.09, map:glowTex('rgba(255,255,255,1)','rgba(255,255,255,.8)'), transparent:true, opacity:.9, depthWrite:false, fog:false})); snow.visible = false; sc.add(snow); G.snow = snow; G.snowBase = snP.slice();
  const polN = 240, polG = new THREE.BufferGeometry(), polP = new Float32Array(polN*3), Rp = rng(67); for (let i = 0; i < polN; i++){ polP[i*3] = (Rp() - .5)*16; polP[i*3 + 1] = Rp()*5; polP[i*3 + 2] = (Rp() - .5)*16; } polG.setAttribute('position', new THREE.BufferAttribute(polP, 3));
  const pol = new THREE.Points(polG, new THREE.PointsMaterial({color:0xfff6d0, size:.045, map:glowTex('rgba(255,255,230,1)','rgba(255,255,200,.5)'), transparent:true, opacity:.45, depthWrite:false, blending:THREE.AdditiveBlending, fog:false})); sc.add(pol); G.pol = pol; G.polBase = polP.slice();
  // splash droplets
  const dN = 160, dG = new THREE.BufferGeometry(); dG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dN*3), 3));
  const drops = new THREE.Points(dG, new THREE.PointsMaterial({color:0xe8f6ff, size:.16, map:glowTex('rgba(255,255,255,1)','rgba(255,255,255,.9)'), transparent:true, opacity:.95, depthWrite:false, fog:false})); drops.frustumCulled = false; sc.add(drops); G.drops = drops; G.dN = dN;

  // ================= ROOM
  const rs = new THREE.Scene(); rs.background = new THREE.Color('#f6dfae'); G.scenes.room = rs;
  rs.add(new THREE.HemisphereLight(0xfff0d8, 0xb08a5a, 1.1)); const rl = new THREE.PointLight(0xffd9a0, 90, 30, 1.6); rl.position.set(2.5, 3.2, 2); rs.add(rl); G.tvLight = new THREE.PointLight(0x7fd0ff, 30, 12, 1.6); G.tvLight.position.set(0, 1.4, -2.2); rs.add(G.tvLight);
  const wt = woodTex(); wt.repeat.set(4, 4); const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshLambertMaterial({map:wt})); fl.rotation.x = -Math.PI/2; rs.add(fl);
  const wl = wallTex(); wl.repeat.set(4, 1.5); const bw = new THREE.Mesh(new THREE.PlaneGeometry(14, 4.4), new THREE.MeshLambertMaterial({map:wl})); bw.position.set(0, 2.2, -4); rs.add(bw);
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(14, 4.4), new THREE.MeshLambertMaterial({map:wl})); sw.position.set(-6, 2.2, 0); sw.rotation.y = Math.PI/2; rs.add(sw); const sw2 = sw.clone(); sw2.position.x = 6; sw2.rotation.y = -Math.PI/2; rs.add(sw2);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(14, .22, .06), new THREE.MeshLambertMaterial({color:0xfff6e4})); bb.position.set(0, .11, -3.97); rs.add(bb);
  const tvG = new THREE.Group(); rs.add(tvG); G.tvG = tvG;
  { const stand = new THREE.Mesh(new THREE.BoxGeometry(2.4, .7, .9), new THREE.MeshLambertMaterial({color:0x6b4423})); stand.position.set(0, .35, -3.3); tvG.add(stand);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.45, .8), new THREE.MeshLambertMaterial({color:0x1d1d22})); body.position.set(0, 1.45, -3.3); tvG.add(body);
    G.tvTex = new THREE.CanvasTexture(tvC); G.tvTex.colorSpace = THREE.SRGBColorSpace; const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 1.25), new THREE.MeshBasicMaterial({map:G.tvTex})); scr.position.set(0, 1.45, -2.895); tvG.add(scr);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1, 4), new THREE.MeshLambertMaterial({color:0x999999})); ant.position.set(-.3, 2.4, -3.3); ant.rotation.z = .5; tvG.add(ant); const ant2 = ant.clone(); ant2.position.x = .3; ant2.rotation.z = -.5; tvG.add(ant2); }
  const shopG = new THREE.Group(); rs.add(shopG); G.shopG = shopG;
  { const cn = new THREE.Mesh(new THREE.BoxGeometry(8, 1.1, .9), new THREE.MeshLambertMaterial({color:0x2f9e8f})); cn.position.set(0, .55, -2.6); shopG.add(cn); const top = new THREE.Mesh(new THREE.BoxGeometry(8.2, .1, 1.1), new THREE.MeshLambertMaterial({color:0xf1e6cf})); top.position.set(0, 1.12, -2.6); shopG.add(top);
    const sc2 = document.createElement('canvas'); sc2.width = 1024; sc2.height = 256; const g = sc2.getContext('2d'); g.fillStyle = '#1d2a6b'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#ffd23c'; g.lineWidth = 14; g.strokeRect(12, 12, 1000, 232); g.fillStyle = '#ffd23c'; g.font = `900 150px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PET SHOP', 512, 136);
    const st = new THREE.CanvasTexture(sc2); st.colorSpace = THREE.SRGBColorSpace; const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({map:st})); sg.position.set(0, 3.2, -3.9); shopG.add(sg);
    for (let i = 0; i < 4; i++){ const tank = new THREE.Mesh(new THREE.BoxGeometry(1.2, .7, .8), new THREE.MeshLambertMaterial({color:0x9ad8f0, transparent:true, opacity:.6})); tank.position.set(-2.8 + i*1.9, 1.52, -2.6); shopG.add(tank); } }
  // ================= GLOBE
  const gs = new THREE.Scene(); gs.background = new THREE.Color('#070b2a'); G.scenes.globe = gs;
  gs.add(new THREE.HemisphereLight(0xbcd4ff, 0x203050, .9)); const gl = new THREE.DirectionalLight(0xfff2da, 2.6); gl.position.set(5, 3, 6); gs.add(gl);
  const globe = new THREE.Group(); gs.add(globe); G.globe = globe; globe.add(new THREE.Mesh(new THREE.SphereGeometry(1.6, 96, 64), new THREE.MeshLambertMaterial({map:globeTex()})));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(120,180,255,.0)', 'rgba(90,160,255,.45)'), blending:THREE.AdditiveBlending, depthWrite:false, transparent:true})); halo.scale.setScalar(5.4); gs.add(halo);
  { const sN = 600, sG = new THREE.BufferGeometry(), sP = new Float32Array(sN*3), Ro = rng(71); for (let i = 0; i < sN; i++){ const a = Ro()*TAU, b = Math.acos(2*Ro() - 1), r = 40; sP[i*3] = r*Math.sin(b)*Math.cos(a); sP[i*3 + 1] = r*Math.cos(b); sP[i*3 + 2] = r*Math.sin(b)*Math.sin(a); } sG.setAttribute('position', new THREE.BufferAttribute(sP, 3)); gs.add(new THREE.Points(sG, new THREE.PointsMaterial({color:0xffffff, size:.14, sizeAttenuation:false}))); }
  G.dots = DOTS.map(([lo, la], i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(255,60,50,1)', 'rgba(255,40,40,.5)'), blending:THREE.AdditiveBlending, depthWrite:false, transparent:true})); const r = 1.63, lr = lo*DEG, br = la*DEG; sp.position.set(r*Math.cos(br)*Math.cos(lr), r*Math.sin(br), -r*Math.cos(br)*Math.sin(lr)); sp.scale.setScalar(0); globe.add(sp); return sp; });

  // sprite pools
  const CLS = {charHi:{w:1600, h:2000, ph:2.12, base:'char'}, char:{w:800, h:1000, ph:2.12, base:'char'}, crit:{w:2000, h:1250, ph:1.0, base:'crit'}, mini:{w:800, h:500, ph:1.0, base:'crit'}};
  G.CLS = CLS;
  G.sprite = (cls, i) => { const k = cls + i; if (G.pools[k]) return G.pools[k]; const C = CLS[cls]; const cvs = document.createElement('canvas'); cvs.width = C.w; cvs.height = C.h; const cx = cvs.getContext('2d');
    const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 8;
    const PW = C.ph*C.w/C.h; const gg = new THREE.PlaneGeometry(PW, C.ph); gg.translate(0, C.base === 'char' ? C.ph/2 - C.ph*.04 : C.ph*.3, 0);
    const mat = new THREE.MeshBasicMaterial({map:tex, transparent:true, alphaTest:.05, side:THREE.DoubleSide, fog:false}); const mesh = new THREE.Mesh(gg, mat); mesh.rotation.order = 'YXZ';
    const blob = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshBasicMaterial({color:0x1d2a10, transparent:true, opacity:.32, depthWrite:false})); blob.rotation.x = -Math.PI/2;
    const ring = new THREE.Mesh(new THREE.RingGeometry(.42, .5, 32), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.5, depthWrite:false, side:THREE.DoubleSide})); ring.rotation.x = -Math.PI/2;
    const o = {cvs, cx, tex, mesh, blob, ring, C, parent:null}; G.pools[k] = o; return o; };
  G.actors = new THREE.Group();
  return G;
}

let GW = null; const gw = () => GW || (GW = buildAll(), window.__G = GW, GW);
const sstep_ = sstep;

function setMode(g, s){
  const name = s.scene || 'pond', sc = g.scenes[name]; g.cur = sc; g.name = name;
  if (name === 'pond'){
    const w = !!s.winter;
    if (g.winterState !== w){ g.winterState = w; const a = g.terrain.geometry.attributes.color; a.array.set(w ? g.colW : g.colS); a.needsUpdate = true; g.terrain.material.map = w ? g.snowT : g.grassT; g.tufts.material.color.set(w ? 0xe6eef7 : 0xffffff); g.terrain.material.needsUpdate = true; g.foliage.forEach((m, i) => { if (m.userData.c0 == null) m.userData.c0 = m.color.getHex(); m.color.setHex(w ? [0xdfe9f2, 0xc9d8e6, 0xb4c6d8][i%3] : m.userData.c0); }); if (g.flowers) g.flowers.visible = !w; g.sky.material.uniforms.cold.value = w ? 1 : 0; g.wm.uniforms.ice.value = w ? .85 : 0; g.wm.uniforms.fogCol.value.set(w ? '#d6e2ee' : '#d4eaf0'); g.wm.uniforms.fogNF.value.set(w ? 30 : 90, w ? 260 : 600); sc.fog.color.set(w ? '#d6e2ee' : '#d4eaf0'); sc.fog.near = w ? 30 : 80; sc.fog.far = w ? 260 : 560; g.hills.visible = true; g.hills.material.color.set(w ? 0xcfdcee : 0xffffff); g.hemi.color.set(w ? 0xdfeaff : 0xd6eaff); g.hemi.groundColor.set(w ? 0xaab8cc : 0x9db86a); g.sunL.intensity = w ? 1.1 : 2.4; g.sunS.visible = !w; g.pads.forEach(p => p.visible = !w); g.tufts.visible = !w; }
  }
  g.actors.parent !== sc && sc.add(g.actors);
}

TPL.pond = {dur:2.5, draw(c, lt, s, X){
  const g = gw(), t = X.t, {R, cam} = g; setMode(g, s); const sc = g.cur, scene = g.name;
  // ---------------- camera
  const cp = camAt(s.cam || [[0, [0, 1.3, 16], [0, 1.1, 8], 42], [1, [0, 1.3, 16], [0, 1.1, 8], 42]], lt), sway = s.sway ?? 1;
  let pz = 0, sh = 0; (s.punch || []).forEach(p => { const a = lt - p; if (a >= 0 && a < .6) pz = Math.max(pz, Math.exp(-a*8)*1); }); (s.shake || []).forEach(p => { const a = lt - p; if (a >= 0 && a < .6) sh = Math.max(sh, Math.exp(-a*7)); });
  cam.position.set(cp.pos[0] + Math.sin(t*1.3)*.03*sway + Math.sin(t*47)*.03*sh, cp.pos[1] + Math.sin(t*1.9 + 1)*.025*sway + Math.sin(t*53)*.03*sh, cp.pos[2] + Math.sin(t*.9 + 2)*.03*sway); if (scene === 'pond') cam.position.y = Math.max(cam.position.y, g.hgt(cam.position.x, cam.position.z) + .5);
  cam.up.set(0, 1, 0); cam.lookAt(cp.look[0], cp.look[1], cp.look[2]); cam.rotateZ((s.roll || 0) + Math.sin(t*.8)*.01*sway + Math.sin(t*41)*.008*sh); cam.fov = cp.fov*(1 - .11*pz); cam.updateProjectionMatrix();
  // ---------------- pond-only effects
  if (scene === 'pond'){
    const wu = g.wm.uniforms; wu.time.value = t; const rp = s.rip || []; wu.rip0.value.set(rp[0] ? rp[0][1] : 0, rp[0] ? rp[0][2] : 0, rp[0] ? (X.t - lt + rp[0][0]) : -99, rp[0] ? rp[0][3] : 0); wu.rip1.value.set(rp[1] ? rp[1][1] : 0, rp[1] ? rp[1][2] : 0, rp[1] ? (X.t - lt + rp[1][0]) : -99, rp[1] ? rp[1][3] : 0);
    g.snow.visible = !!s.snow; if (s.snow){ const a = g.snow.geometry.attributes.position, b = g.snowBase; for (let i = 0; i < a.count; i++){ a.array[i*3] = b[i*3] + cam.position.x + Math.sin(t*.6 + i)*.4; a.array[i*3 + 1] = ((b[i*3 + 1] - t*(.9 + (i%5)*.15))%14 + 14)%14 + Math.max(0, cam.position.y - 7); a.array[i*3 + 2] = b[i*3 + 2] + cam.position.z - 6; } a.needsUpdate = true; }
    { const dp = g.pol.geometry.attributes.position, b0 = g.polBase; for (let i = 0; i < dp.count; i++){ dp.array[i*3] = ((b0[i*3] + t*.12*(1 + (i%5)*.2) + 8)%16) - 8 + cam.position.x; dp.array[i*3 + 1] = (b0[i*3 + 1] + Math.sin(t*.7 + i)*.15)%5; dp.array[i*3 + 2] = b0[i*3 + 2] + cam.position.z - 3; } dp.needsUpdate = true; g.pol.visible = !s.winter; }
    // splash droplets
    { const dp = g.drops.geometry.attributes.position; let n = 0; const sp = s.splash || []; for (const [st, x, y, z, pw] of sp){ const a = lt - st; if (a < 0 || a > 1.4) continue; const Rn = rng(Math.round(st*100) + 3); for (let i = 0; i < 40 && n < g.dN; i++, n++){ const ang = Rn()*TAU, v = (1.2 + Rn()*2.2)*(pw ?? 1), up = (2.5 + Rn()*4.5)*(pw ?? 1); dp.array[n*3] = x + Math.cos(ang)*v*a*.6; dp.array[n*3 + 1] = Math.max(WATER_Y, y + up*a - 4.9*a*a); dp.array[n*3 + 2] = z + Math.sin(ang)*v*a*.6; }
      } for (; n < g.dN; n++){ dp.array[n*3 + 1] = -50; } dp.needsUpdate = true; }
    g.mound.visible = true;
    sc.children.forEach(ch => 0);
  }
  if (scene === 'room'){ g.tvG.visible = (s.room || 'tv') === 'tv'; g.shopG.visible = s.room === 'shop'; if (g.tvG.visible){ drawTV(t); g.tvTex.needsUpdate = true; g.tvLight.intensity = 26 + Math.sin(t*23)*6; } g.tvLight.visible = g.tvG.visible; }
  if (scene === 'globe'){ const gb = s.globe || {}; g.globe.rotation.y = (gb.r0 ?? 0) + (gb.spin ?? .4)*lt; g.dots.forEach((d, i) => { const st = (gb.d0 ?? 0) + i*(gb.dStep ?? .1); const k = clamp((lt - st)/.3); d.scale.setScalar(k*(.24 + Math.sin(t*6 + i)*.03)); }); }
  // ---------------- things (billboards)
  const things = s.things || [], used = {}, Mau = {}; const tint = s.winter ? [.86, .94, 1.1] : [1, 1, 1];
  Object.values(g.pools).forEach(o => { o.mesh.visible = false; o.blob.visible = false; o.ring.visible = false; });
  for (let ti = 0; ti < things.length; ti++){ const th = things[ti];
    if (th.at0 != null && lt < th.at0) continue; if (th.until != null && lt >= th.until) continue;
    const isChar = th.t === 'mau' || th.t === 'cast', cls = isChar ? (th.t === 'mau' || th.hi ? 'charHi' : 'char') : (th.mini ? 'mini' : 'crit');
    const idx = used[cls] = (used[cls] ?? -1) + 1, o = g.sprite(cls, idx), C = o.C;
    if (o.mesh.parent !== g.actors){ g.actors.add(o.mesh, o.blob, o.ring); }
    const kk = th.to ? (th.lin ? clamp((lt - (th.at ?? 0))/(th.toDur ?? s.dur)) : easeOut(clamp((lt - (th.at ?? 0))/(th.toDur ?? s.dur)))) : 0;
    let x = lerp(th.x, th.to ? th.to[0] : th.x, kk), z = lerp(th.z, th.to ? th.to[1] : th.z, kk); { const dx = cam.position.x - x, dz = cam.position.z - z, L = Math.hypot(dx, dz) || 1; x += dx/L*(idx + (cls === 'crit' ? 3 : 0))*.015; z += dz/L*(idx + (cls === 'crit' ? 3 : 0))*.015; }
    const sca = lerp(th.s ?? 1, th.sTo ?? th.s ?? 1, ease(clamp((lt - (th.sAt ?? 0))/(th.sDur ?? s.dur))));
    const base0 = scene === 'pond' ? (th.swim ? WATER_Y + (th.sink ?? .0) + Math.sin(t*1.6 + (th.x||0))*.012 : g.hgt(x, z)) : 0; const base = th.base != null ? lerp(th.base, th.baseTo ?? th.base, kk) : lerp(base0, th.baseTo != null ? th.baseTo : base0, kk);
    const y = base + (th.y ?? 0) + (th.arc ? Math.sin(Math.PI*kk)*th.arc : 0);
    o.mesh.visible = true; o.mesh.position.set(x, y, z); o.mesh.scale.setScalar(sca);
    const yaw = Math.atan2(cam.position.x - x, cam.position.z - z); o.mesh.rotation.set(0, yaw, (th.spin ?? 0)*kk + (th.tilt ?? 0));
    o.mesh.material.color.setRGB(...tint);
    const u = C.w/1000; o.cx.setTransform(1, 0, 0, 1, 0, 0); o.cx.clearRect(0, 0, C.w, C.h);
    if (isChar){
      const bt = th.beats || [[0, 'neutral', 'down', 'down']]; const b = beatAt(bt, lt, .14), cur = b.cur, bump = 1 - clamp(b.since/.14);
      const holdFn = (th.hold && (th.holdUntil == null || lt < th.holdUntil)) ? (th.hold === 'box' ? (cc, hx, hy) => { const kb = .34; cc.save(); cc.translate(hx - 500*kb, hy - 400*kb - 6); cc.scale(kb, kb); boxDraw(cc, {turtle:true, label:th.boxLabel || 'RESCUE'}, t, lt); cc.restore(); }
        : (cc, hx, hy) => { cc.save(); cc.translate(hx, hy - 10); cc.rotate(th.holdRot ?? -.35); cc.scale(th.holdS ?? .21, th.holdS ?? .21); turtleDraw(cc, {kind:'slider', phase:t*(th.holdWiggle ?? 16), neck:1.3, brow:.2}, t); cc.restore(); }) : null;
      const pose = {t, expr:cur[1] || 'neutral', armL:cur[2] || 'down', armR:cur[3] || 'down', talk:th.t === 'mau' ? X.talk(lt) : 0, blink:X.blink(lt + idx), noShadow:true, walk:th.walk ? t*th.walk : 0, hop:false, tilt:Math.sin(t*2.1 + idx)*.035 + (th.tiltBody || 0), headY:-bump*10 + Math.sin(t*3.1)*3, look:th.look, shake:th.shake || 0, lean:th.lean || 0, cap:th.cap, binos:th.binos, hold:holdFn};
      const mscale = cls === 'charHi' ? 3 : 1.5;
      if (th.t === 'mau') MAU.mauFull(o.cx, C.w/2, C.h*.96, mscale, pose);
      else CAST.toon(o.cx, th.who, C.w/2, C.h*.96 + Math.sin(t*2.7 + idx)*3, mscale*(th.k ?? 1), {expr:pose.expr, armL:pose.armL, armR:pose.armR, talk:th.talk ? X.talk(lt) : 0, blink:pose.blink, flip:th.flip, tilt:pose.tilt, sweat:th.sweat, hold:holdFn, walk:pose.walk});
      o.blob.visible = scene === 'pond'; o.blob.position.set(x, y + .012, z); o.blob.scale.setScalar(sca*1.25);
    } else {
      o.cx.save(); o.cx.scale(u, u);
      if (th.flip){ o.cx.translate(1000, 0); o.cx.scale(-1, 1); }
      const kz = th.z_ ?? 1; if (kz !== 1 || th.k){ const kk2 = th.k ?? 1; o.cx.translate(500, 500); o.cx.scale(kz*kk2, kz*kk2); o.cx.translate(-(th.ax ?? 500), -(th.ay ?? 500)); }
      const p = Object.assign({}, th); const bl = (t + idx*.7) % 3.6; p.blink = bl > 3.48 || th.blinkNow; DRAW[th.t](o.cx, p, t, lt); o.cx.restore();
      if (th.sil){ const a = th.silTo != null ? lerp(th.silA ?? 1, th.silTo, ease(clamp((lt - (th.silAt ?? 0))/(th.silDur ?? 1)))) : (th.silA ?? 1); if (a > .001){ o.cx.save(); o.cx.setTransform(1, 0, 0, 1, 0, 0); o.cx.globalCompositeOperation = 'source-atop'; o.cx.globalAlpha = a; o.cx.fillStyle = th.sil; o.cx.fillRect(0, 0, C.w, C.h); o.cx.restore(); } }
      if (scene === 'pond'){ if (th.swim){ o.ring.visible = true; o.ring.position.set(x, WATER_Y + .012, z); const pr = (t*.6 + idx*.3)%1; o.ring.scale.setScalar(sca*(.7 + pr*.9)); o.ring.material.opacity = .5*(1 - pr); } else { o.blob.visible = !th.noBlob; o.blob.position.set(x, y + .012 - (th.y ?? 0), z); o.blob.scale.setScalar(sca*.9); } }
    }
    o.tex.needsUpdate = true; (g.lastSprites = g.lastSprites || [])[ti] = o;
  }
  g.actors.visible = true;
  // ---------------- hero-safe framing: the hero turtle (and the sides of Mauricio/cast) can NEVER leave the frame.
  // If a camera key would cut them, the camera is dollied back / panned just enough (continuous, so it reads as camera motion).
  { const V = THREE.Vector3, v = new V(), fits = [], fwd = new V(), rgt = new V(), upv = new V();
    const TP = (th) => { const xa = th.flip ? 40 : 170, xb = th.flip ? 830 : 960; return [[xa,270],[xb,270],[xa,540],[xb,540]].map(([xu,yu]) => [(xu/1000 - .5)*1.6, (.5 - yu/625) + .3]); };
    const CP = [[-.42, .15], [.42, .15], [-.42, 1.9], [.42, 1.9]];
    things.forEach((th, ti) => { if ((th.at0 != null && lt < th.at0) || (th.until != null && lt >= th.until) || th.fit === false) return; const o = g.lastSprites && g.lastSprites[ti]; if (!o || !o.mesh.visible) return;
      if (th.t === 'turtle' && th.kind !== 'painted' && !th.mini) fits.push({th, o, hero:true, pts:TP(th)}); else if (th.t === 'mau' || th.t === 'cast') fits.push({th, o, hero:false, pts:CP}); });
    const meas = () => { cam.updateMatrixWorld(true); return fits.map(f => { f.o.mesh.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9, dz = 0;
      for (const [lx, ly] of f.pts){ v.set(lx, ly, 0); f.o.mesh.localToWorld(v); const zv = v.clone().applyMatrix4(cam.matrixWorldInverse).z; dz += -zv/4; if (zv > -.05){ x0 = -9; x1 = 9; y0 = -9; y1 = 9; continue; } v.project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      f.b = {x0, x1, y0, y1, dz}; return f; }); };
    if (fits.length){
      for (let it = 0; it < 4; it++){ meas(); const hs = fits.filter(f => f.hero), LX = hs.length ? .86 : .93, LY = .82;
        let x0 = 9, x1 = -9, dc = 0; fits.forEach(f => { x0 = Math.min(x0, f.b.x0); x1 = Math.max(x1, f.b.x1); dc += f.b.dz/fits.length; });
        let y0 = 9, y1 = -9; hs.forEach(f => { y0 = Math.min(y0, f.b.y0); y1 = Math.max(y1, f.b.y1); });
        const kx = (x1 - x0)/(2*LX), ky = hs.length ? (y1 - y0)/(2*LY) : 0, k = Math.max(kx, ky);
        cam.getWorldDirection(fwd); rgt.set(1, 0, 0).applyQuaternion(cam.quaternion); upv.set(0, 1, 0).applyQuaternion(cam.quaternion);
        if (k > 1.002) cam.position.addScaledVector(fwd, -(k - 1)*dc*1.03);
        const hh = Math.tan(cam.fov*Math.PI/360)*dc, hw = hh*cam.aspect; const kk2 = Math.max(k, 1);
        const sx = (x1/kk2 > LX) ? LX - x1/kk2 : (x0/kk2 < -LX ? -LX - x0/kk2 : 0), sy = hs.length ? ((y1/kk2 > LY) ? LY - y1/kk2 : (y0/kk2 < -LY ? -LY - y0/kk2 : 0)) : 0;
        if (Math.abs(sx) < .004 && Math.abs(sy) < .004 && k <= 1.002) break;
        cam.position.addScaledVector(rgt, -sx*hw*kk2); cam.position.addScaledVector(upv, -sy*hh*kk2);
      }
      if (scene === 'pond') cam.position.y = Math.max(cam.position.y, g.hgt(cam.position.x, cam.position.z) + .5);
      meas(); fits.forEach(f => { const o = f.o, p = o.mesh.position; o.mesh.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); });
      meas(); const occl = {};
      if (window.__QA_OCC){ const rc = new THREE.Raycaster(); rc.camera = cam; const objs = sc.children.filter(ch => ch !== g.actors && ch !== g.terrain && ch !== g.sky && ch !== g.water && ch !== g.hills && !ch.isPoints && !ch.isLight && ch.type !== 'AmbientLight');
        fits.forEach((f, fi) => { if (!f.hero) return; let bl = 0; const cs = f.pts, mid = [(cs[0][0] + cs[1][0])/2, (cs[0][1] + cs[2][1])/2];
          for (const [lx, ly] of [[mid[0], mid[1]], [mid[0] - (cs[1][0] - cs[0][0])*.3, mid[1]], [mid[0] + (cs[1][0] - cs[0][0])*.3, mid[1]]]){ const w = new V(lx, ly, 0); f.o.mesh.localToWorld(w); const dir = w.clone().sub(cam.position), dist = dir.length(); rc.set(cam.position.clone(), dir.normalize()); rc.near = .05; rc.far = dist - .03;
            const hits = rc.intersectObjects(objs, true).filter(h => { if (h.object.material && h.object.material.visible === false) return false; const gm = h.object.geometry; if (gm && gm.boundingSphere === null) gm.computeBoundingSphere(); const rr = gm && gm.boundingSphere ? gm.boundingSphere.radius*Math.max(h.object.scale.x, h.object.scale.y, h.object.scale.z) : 0; return rr > .15 && rr < 8 && !h.object.isInstancedMesh; }); if (hits.length){ bl++; window.__OCCOBJ = hits[0].object.type + ':' + (hits[0].object.geometry ? hits[0].object.geometry.type : '-') + ' d=' + hits[0].distance.toFixed(2) + ' of ' + dist.toFixed(2) + ' parent=' + (hits[0].object.parent ? hits[0].object.parent.type : '-') + ' pos=' + hits[0].object.position.toArray().map(v => v.toFixed(1)).join(','); } }
          occl[fi] = bl/3; }); }
      window.__DBG = {cam:cam.position.toArray().map(v => +v.toFixed(2)), fov:cam.fov, sprites:things.map((th, ti) => { const o = g.lastSprites && g.lastSprites[ti]; return o ? [th.t, o.mesh.position.toArray().map(v => +v.toFixed(2)), o.mesh.visible] : null; })};
      window.__QA = fits.map((f, fi) => ({i:0, kind:f.th.kind || f.th.t, hero:f.hero, occ:occl[fi] || 0, m:Math.max(Math.abs(f.b.x0), Math.abs(f.b.x1), f.hero ? Math.max(Math.abs(f.b.y0), Math.abs(f.b.y1)) : 0)}));
    } else window.__QA = [];
  }
  if (scene === 'pond'){
    cam.updateMatrixWorld(true); const pc = cam.position, up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), dr = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), vc = g.vcam;
    vc.position.set(pc.x, 2*WATER_Y - pc.y, pc.z); vc.up.set(up.x, -up.y, up.z); vc.lookAt(pc.x + dr.x, 2*WATER_Y - (pc.y + dr.y), pc.z + dr.z); vc.fov = cam.fov; vc.aspect = cam.aspect; vc.near = cam.near; vc.far = cam.far; vc.updateProjectionMatrix(); vc.updateMatrixWorld();
    g.rtm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); g.rtm.multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse); g.wm.uniforms.reflMat.value.copy(g.rtm);
    g.water.visible = false; g.sky.material.uniforms.lin.value = 1; R.clippingPlanes = [g.cplane]; R.setRenderTarget(g.rt); R.render(sc, vc); R.setRenderTarget(null); R.clippingPlanes = []; g.sky.material.uniforms.lin.value = 0; g.water.visible = true;
  }
  R.render(sc, cam);
  // ---------------- composite
  const ctx = c; ctx.save(); ctx.drawImage(R.domElement, 0, 0);
  { const h2 = half.getContext('2d'); h2.clearRect(0, 0, half.width, half.height); h2.filter = 'blur(7px)'; h2.drawImage(R.domElement, 0, 0, half.width, half.height); h2.filter = 'none'; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .10*(s.bloom ?? 1); ctx.drawImage(half, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (s.dof){ const d = s.dof, dc = dofC.getContext('2d'); dc.clearRect(0, 0, W, H); dc.globalCompositeOperation = 'source-over'; dc.filter = `blur(${d.blur ?? 14}px)`; dc.drawImage(R.domElement, 0, 0); dc.filter = 'none';
    dc.globalCompositeOperation = 'destination-in'; const f = d.focus ?? .62, bw = d.band ?? .14, gr = dc.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(clamp(f - bw*1.6), 'rgba(0,0,0,1)'); gr.addColorStop(clamp(f - bw*.4), 'rgba(0,0,0,0)'); gr.addColorStop(clamp(f + bw*.4), 'rgba(0,0,0,0)'); gr.addColorStop(clamp(f + bw*1.6), 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); dc.fillStyle = gr; dc.fillRect(0, 0, W, H); dc.globalCompositeOperation = 'source-over'; ctx.drawImage(dofC, 0, 0); }
  { const vg = ctx.createRadialGradient(W/2, H*.5, H*.35, W/2, H*.5, H*.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(10,20,30,${s.vig ?? .22})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
  if (scene === 'pond' && !s.winter){ const gl = ctx.createRadialGradient(120, -80, 0, 120, -80, 1500); gl.addColorStop(0, 'rgba(255,236,180,.22)'); gl.addColorStop(1, 'rgba(255,236,180,0)'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = s.winter ? 'rgba(120,170,255,.22)' : (s.grade || 'rgba(255,190,100,.20)'); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.restore();
  if (s.tint){ ctx.fillStyle = s.tint; ctx.fillRect(0, 0, W, H); }
  (s.big || []).forEach(([bt, bd, txt]) => { const a = lt - bt; if (a < 0 || a > bd) return; const k = Math.min(1, a/.16), z = .55 + .45*easeOut(k) + (a < .16 ? Math.sin(k*Math.PI)*.12 : 0), fade = clamp((bd - a)/.2);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(W/2, H*.40); ctx.rotate(-.05); ctx.scale(z, z); ctx.font = `900 ${txt.length > 5 ? 250 : 330}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; ctx.lineWidth = 64; ctx.strokeStyle = '#000'; ctx.strokeText(txt, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = '#FF2A2A'; ctx.fillText(txt, 0, 0); ctx.restore(); });
  if (s.photo){ const ph = s.photo, u = ph.sc ?? .75; ctx.save(); ctx.translate(W*(ph.x ?? .74) - 500*u, H*(ph.y ?? .27) - 300*u); ctx.scale(u, u); photoDraw(ctx, {label:ph.label, rot:ph.rot}, X.t, lt - (ph.at ?? 0)); ctx.restore(); }
  (s.ov || []).forEach(o => { ctx.save(); const u = o.sc ?? 1; ctx.translate(W*o.x - 500*u, H*o.y - (o.ay ?? 300)*u); ctx.scale(u, u); if (o.rot){ ctx.translate(500, 300); ctx.rotate(o.rot); ctx.translate(-500, -300); }
    if (o.t === 'mauBust'){ ctx.restore(); ctx.save(); ctx.translate(W*o.x, H*o.y); ctx.scale(u, u); MAU.mauBust(ctx, 0, 0, 1, {t:X.t, expr:o.expr || 'shock', pose:o.pose || 'idle', cap:o.cap, tilt:o.tilt || 0}); } else DRAW[o.t](ctx, Object.assign({}, o), X.t, lt - (o.at ?? 0)); ctx.restore(); });
  if (s.title){ const T = s.title; ctx.save(); ctx.font = `900 ${T.size ?? 270}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.translate(W/2, H*(T.y ?? .14)); ctx.rotate(T.rot ?? -.04);
    T.lines.forEach((ln, i) => { const yy = i*(T.size ?? 270)*.95; ctx.save(); ctx.translate(0, yy); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.lineWidth = 78; ctx.strokeStyle = '#000'; ctx.strokeText(ln, 0, 0); ctx.shadowColor = 'transparent'; ctx.lineWidth = 36; ctx.strokeStyle = '#fff'; ctx.strokeText(ln, 0, 0);
      const g = ctx.createLinearGradient(0, -130, 0, 130); const col = (T.cols || [['#d7ff3a', '#35e01b'], ['#ffd23a', '#ff6a00']])[i % 2]; g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); ctx.fillStyle = g; ctx.fillText(ln, 0, 0); ctx.restore(); }); ctx.restore(); }
  (s.flash || []).forEach(([ft, fd, fc]) => { const a = lt - ft; if (a >= 0 && a < (fd ?? .15)) { ctx.globalAlpha = 1 - a/(fd ?? .15); ctx.fillStyle = fc || '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } });
}};
const half = document.createElement('canvas'); half.width = W/4; half.height = H/4;
const dofC = document.createElement('canvas'); dofC.width = W; dofC.height = H;
})();
