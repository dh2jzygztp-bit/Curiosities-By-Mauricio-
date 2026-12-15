'use strict';
// =====================================================================
//  WOOD FROG ART: the frog, the bright Alaskan winter and the scenes of the wood-frog short.
//  Illustrated-documentary look of a Historias Bestiales Short (REFERENCIA_HB.md): soft realistic animal
//  (no cartoon outline, no smile), warm key light from a corner, depth of field, numbers are the only
//  text in the picture. Its own identity, so it does not look like the dark teal shorts:
//   - bright snow and ice-blue with gold light (frame 0 passes tools/hook.js: bright, contrasty, moving)
//   - a heartbeat line that comes back in several scenes (beating, flat while frozen, beating in spring)
//   - frost that creeps in from the edges when something freezes
//  Scenes read the absolute time `t` of the voice, so their beats land on the words.
// =====================================================================
(function(){
const {W, H, TAU, rng} = FX;
const {lg, texPat, rays, dust, grain, arrow, cross} = ANI.H;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => { u = clamp(u); return u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2; };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const backOut = u => { const s = 1.70158; u = clamp(u) - 1; return 1 + (s + 1)*u*u*u + s*u*u; };
const lerp = (a, b, u) => a + (b - a)*u;
const seg = (t, a, b) => ease((t - a)/(b - a));          // eased 0..1 between two moments of the voice
const tin = (t, a, d = .32) => clamp((t - a)/d);         // linear 0..1 from a moment, over d seconds
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, u) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v)*clamp(u)).toString(16).padStart(2, '0')).join(''); };
const WARM = '255,214,150', ICE = '205,240,255', GOLDC = '#FFC72C';
const S = {};
const MP = (mp, t) => mp || {t, expr:'talk', pose:'idle', talk:0, blink:0};

// soft fill: texture + a faint dark edge, no comic outline (TOON = ink width, thumbnail only)
let TOON = 0;
const F = c => { const ga = c.globalAlpha; c.fill(); c.save(); c.fillStyle = texPat(c); c.globalAlpha = ga*.2; c.fill(); c.globalAlpha = ga;
  c.lineJoin = 'round'; c.strokeStyle = TOON ? '#000' : 'rgba(30,20,12,.22)'; c.lineWidth = TOON || 2; c.stroke(); c.restore(); };

// ------------------------------------------------------------ camera, layers, numbers, Mauricio
const camera = (c, cx, cy, z) => { c.translate(W/2, H/2); c.scale(z, z); c.translate(-cx, -cy); };
let LC = null;
function layer(c, draw, o = {}){ // draw off-screen with the same transform, then composite blurred (depth of field)
  if (!LC){ LC = document.createElement('canvas'); LC.width = W; LC.height = H; }
  const g = LC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, W, H); g.setTransform(c.getTransform());
  draw(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (o.blur) c.filter = `blur(${o.blur}px)`; c.globalAlpha *= o.alpha ?? 1; c.drawImage(LC, 0, 0); c.restore();
}
function num(c, txt, x, y, size, col = 'gold', u = 1, o = {}){
  const a = clamp(u*2.2)*(o.a ?? 1); if (u <= 0 || a <= 0) return;
  const sc = .55 + .45*backOut(u);
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot);
  const font = sz => `900 ${sz}px "Inter Display", Inter, sans-serif`;
  c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle';
  const sx = .88, mw = o.maxW || 980, w = c.measureText(txt).width*sx; if (w > mw){ size *= mw/w; c.font = font(size); }
  c.scale(sx, 1); c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,10,20,.55)'; c.shadowBlur = size*.22; c.shadowOffsetY = size*.05;
  c.strokeStyle = 'rgba(10,12,18,.92)'; c.lineWidth = size*.075; c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(0,0,0,0)';
  const pal = col === 'gold' ? [[0, '#FFF1B8'], [.45, '#FFCB45'], [1, '#E3901A']] : col === 'blue' ? [[0, '#F2FBFF'], [1, '#7FCDEF']] : col === 'red' ? [[0, '#FFD2C8'], [1, '#E8473A']] : [[0, '#FFFFFF'], [1, '#D3E4EC']];
  c.fillStyle = lg(c, 0, -size*.42, 0, size*.42, pal); c.fillText(txt, 0, 0);
  c.restore();
}
let MC = null;
function mauIn(c, x, y, sc, mp, o = {}){ // Mauricio lit like the scene: a warm key from the top-right, a light cool shade
  if (!MC){ MC = document.createElement('canvas'); MC.width = 1300; MC.height = 1500; }
  const g = MC.getContext('2d'); g.clearRect(0, 0, 1300, 1500); g.save();
  MAU.mauBust(g, 650, 600, sc, {...mp, headY:0, prop:o.prop});
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(1300, 0, 0, 1500); gr.addColorStop(0, 'rgba(255,228,180,.14)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, o.night ? 'rgba(4,16,40,.45)' : 'rgba(40,80,120,.22)');
  g.fillStyle = gr; g.fillRect(0, 0, 1300, 1500);
  g.restore();
  c.save(); c.shadowColor = `rgba(${WARM},.85)`; c.shadowOffsetX = 5; c.shadowOffsetY = -4; c.shadowBlur = 0;
  c.drawImage(MC, x - 650, y - 600); c.restore();
}

// ------------------------------------------------------------ the wood frog (side view, facing right, sitting)
//  Ground contact at y = 0, snout tip near x = +265, rump near x = -215, eye at (172, -150).
//  o: x y s t flip rot alpha hop(0..1 legs stretched for a jump) frz(0..1 frozen) lid(0..1 eye closed) lookX
const FRN = {s0:'#DDA468', s1:'#B5743C', s2:'#7E4A23', belly:'#F2E5C8', mask:'#46271A', band:'#6A391B', eye0:'#F8DC88', eye1:'#C98F35', eye2:'#5A3816'};
const FRZ = {s0:'#DCE8EE', s1:'#A9C2D0', s2:'#6F8EA2', belly:'#F2F8FB', mask:'#3E5466', band:'#62798A', eye0:'#F1E6C2', eye1:'#B7A57E', eye2:'#5E6468'};
const EYE = [172, -150], HEART = [126, -54], LIVER = [58, -44], BRAIN = [182, -120];
function frogBody(c){ c.moveTo(-212, -22);
  c.bezierCurveTo(-248, -92, -150, -174, -60, -178);
  c.bezierCurveTo(10, -184, 72, -170, 120, -160);
  c.bezierCurveTo(188, -150, 238, -124, 264, -98);
  c.bezierCurveTo(278, -86, 272, -72, 256, -70);
  c.bezierCurveTo(228, -56, 190, -36, 150, -32);
  c.bezierCurveTo(106, -26, 72, -12, 40, -10);
  c.bezierCurveTo(-60, -2, -170, -6, -212, -22); c.closePath(); }
function capsule(c, a, b, r0, r1, sub){ // tapered limb segment with round ends
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx), d = Math.asin(clamp((r0 - r1)/L, -1, 1));
  if (!sub) c.beginPath(); else c.moveTo(a[0] + Math.cos(ang + Math.PI/2 + d)*r0, a[1] + Math.sin(ang + Math.PI/2 + d)*r0);
  c.arc(a[0], a[1], r0, ang + Math.PI/2 + d, ang - Math.PI/2 - d); c.arc(b[0], b[1], r1, ang - Math.PI/2 - d, ang + Math.PI/2 + d); c.closePath(); }
function legJ(u){ const e = easeOut(u);
  return {H:[-150, -68], K:[lerp(30, -300, e), lerp(-44, -4, e)], A:[lerp(-160, -470, e), lerp(-16, 58, e)], T:[lerp(66, -640, e), lerp(-3, 96, e)]}; }
const armJ = u => ({S:[140, -58], W:[lerp(192, 150, u), lerp(-8, -44, u)]});
function toes(c, p, ang, n, len, w, col){ c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = w; c.fillStyle = col;
  for (let i = 0; i < n; i++){ const a = ang + (i - (n - 1)/2)*.32, ex = p[0] + Math.cos(a)*len*(1 - Math.abs(i - (n - 1)/2)*.12), ey = p[1] + Math.sin(a)*len*(1 - Math.abs(i - (n - 1)/2)*.12);
    c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(ex, ey); c.stroke(); c.beginPath(); c.arc(ex, ey, w*.75, 0, TAU); c.fill(); } }
function bands(c, a, b, r, n, col){ // dark crossbands on a limb segment (call while clipped to it)
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L; c.strokeStyle = col; c.lineWidth = r*.5; c.lineCap = 'round';
  for (let i = 1; i <= n; i++){ const f = i/(n + 1), px = a[0] + dx*f, py = a[1] + dy*f; c.beginPath(); c.moveTo(px + nx*r*1.4 - dx/L*8, py + ny*r*1.4 - dy/L*8); c.lineTo(px - nx*r*1.4 + dx/L*8, py - ny*r*1.4 + dy/L*8); c.stroke(); } }
function limbs(c, hop, col, far){
  const L = legJ(hop), A = armJ(hop), dark = far ? .45 : 0;
  const fill = (y0, y1) => lg(c, 0, y0, 0, y1, [[0, mix(col('s0'), '#3A2212', dark)], [1, mix(col('s2'), '#2A170B', dark)]]);
  // hind leg: thigh, shank, foot
  for (const [a, b, r0, r1, nb] of [[L.H, L.K, 50, 30, 3], [L.K, L.A, 30, 18, 3]]){
    capsule(c, a, b, r0, r1); c.fillStyle = fill(Math.min(a[1], b[1]) - 50, Math.max(a[1], b[1]) + 30); F(c);
    c.save(); capsule(c, a, b, r0, r1); c.clip(); c.globalAlpha *= far ? .35 : .55; bands(c, a, b, (r0 + r1)/2, nb, far ? '#1E1008' : col('band')); c.restore(); }
  capsule(c, L.A, L.T, 17, 8); c.fillStyle = mix(col('s2'), '#2A170B', dark); F(c);
  const fa = Math.atan2(L.T[1] - L.A[1], L.T[0] - L.A[0]); toes(c, L.T, fa, 4, 48, 7, mix(col('s2'), '#2A170B', dark));
  // front leg
  capsule(c, A.S, A.W, 24, 13); c.fillStyle = fill(-60, 0); F(c);
  toes(c, A.W, hop > .3 ? 1.2 : -.15, 3, 34, 7, mix(col('s1'), '#2A170B', dark + .1));
}
function frogEye(c, col, z, lid, lookX, eb = 1){
  c.save(); c.translate(EYE[0], EYE[1]); c.scale(eb, eb);
  c.fillStyle = mix(col('mask'), col('s1'), .35); c.beginPath(); c.arc(0, 4, 36, 0, TAU); c.fill();
  const ig = c.createRadialGradient(-6, -6, 2, 0, 0, 31); ig.addColorStop(0, col('eye0')); ig.addColorStop(.55, col('eye1')); ig.addColorStop(1, col('eye2'));
  c.fillStyle = ig; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill();
  c.fillStyle = mix('#120A05', '#6E7F88', z*.8); c.beginPath(); c.ellipse(2 + (lookX || 0)*6, 1, 17, 8.5, 0, 0, TAU); c.fill();
  if (z > 0){ c.fillStyle = `rgba(228,240,246,${.3*z})`; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.ellipse(-10, -12, 8, 6, -.5, 0, TAU); c.fill(); c.beginPath(); c.arc(10, 10, 3, 0, TAU); c.fill();
  if (lid > 0){ c.save(); c.beginPath(); c.arc(0, 0, 31.5, 0, TAU); c.clip(); const ly = -33 + 66*lid;
    c.fillStyle = lg(c, 0, -33, 0, 33, [[0, col('s0')], [1, col('s1')]]); c.beginPath(); c.moveTo(-40, -40); c.lineTo(40, -40); c.lineTo(40, ly); c.quadraticCurveTo(0, ly + 9, -40, ly); c.closePath(); c.fill();
    c.strokeStyle = TOON ? '#000' : 'rgba(40,22,10,.6)'; c.lineWidth = TOON ? TOON*.8/eb : 3; c.beginPath(); c.moveTo(-40, ly); c.quadraticCurveTo(0, ly + 9, 40, ly); c.stroke(); c.restore(); }
  c.strokeStyle = TOON ? '#000' : 'rgba(30,16,8,.5)'; c.lineWidth = TOON ? TOON*.8/eb : 2; c.beginPath(); c.arc(0, 0, 30.5, 0, TAU); c.stroke();
  c.restore();
}
// frost points inside the body (local coordinates), picked once
let FPTS = null;
function frostPts(){ if (FPTS) return FPTS; const g = document.createElement('canvas').getContext('2d'), r = rng(13); FPTS = [];
  g.beginPath(); frogBody(g); while (FPTS.length < 150){ const x = -250 + r()*530, y = -190 + r()*190; if (g.isPointInPath(x, y)) FPTS.push([x, y, r()]); } return FPTS; }
function crystal(c, x, y, r, a){ c.beginPath(); for (let i = 0; i < 6; i++){ const aa = a + i*TAU/6, ca = Math.cos(aa), sa = Math.sin(aa); c.moveTo(x, y); c.lineTo(x + ca*r, y + sa*r);
  const bx = x + ca*r*.55, by = y + sa*r*.55; c.moveTo(bx, by); c.lineTo(bx + Math.cos(aa + .8)*r*.3, by + Math.sin(aa + .8)*r*.3); c.moveTo(bx, by); c.lineTo(bx + Math.cos(aa - .8)*r*.3, by + Math.sin(aa - .8)*r*.3); } c.stroke(); }
function wFrog(c, o = {}){
  const t = o.t || 0, s = o.s || 1, z = clamp(o.frz || 0), hop = clamp(o.hop || 0), lid = clamp(o.lid ?? 0);
  const P = o.pal || FRN, col = k => mix(P[k], FRZ[k], z);
  c.save(); c.translate(o.x || 0, o.y || 0); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s); c.globalAlpha *= o.alpha ?? 1;
  // soft contact shadow
  if (!o.noShadow){ const sh = c.createRadialGradient(0, 0, 10, 0, 0, 300); sh.addColorStop(0, 'rgba(30,40,60,.3)'); sh.addColorStop(1, 'rgba(30,40,60,0)'); c.save(); c.scale(1, .16); c.fillStyle = sh; c.beginPath(); c.arc(-10, 0, 300, 0, TAU); c.fill(); c.restore(); }
  c.save(); c.translate(-16, -8); limbs(c, hop, col, true); c.restore();
  const br = 1 + Math.sin(t*5.5)*.014*(1 - z);   // breathing (stops when frozen)
  c.save(); c.translate(0, -10); c.scale(1, br); c.translate(0, 10);
  c.beginPath(); frogBody(c); c.fillStyle = lg(c, 0, -186, 0, 0, [[0, col('s0')], [.55, col('s1')], [1, col('s2')]]); F(c);
  c.save(); c.beginPath(); frogBody(c); c.clip();
  c.fillStyle = lg(c, 0, -64, 0, 0, [[0, col('belly')], [1, mix('#D6C29C', '#CFDDE6', z)]]);
  c.beginPath(); c.moveTo(-232, -24); c.bezierCurveTo(-120, -36, 0, -38, 80, -42); c.bezierCurveTo(150, -48, 212, -62, 272, -76); c.lineTo(292, 20); c.lineTo(-242, 20); c.closePath(); c.fill();
  const r = rng(5); c.fillStyle = z > .5 ? 'rgba(70,90,108,.3)' : 'rgba(80,40,16,.3)'; for (let i = 0; i < 9; i++){ c.beginPath(); c.ellipse(-170 + r()*290, -152 + r()*70, 14 + r()*16, 8 + r()*8, r()*3, 0, TAU); c.fill(); }
  const tl = c.createRadialGradient(60, -210, 10, 60, -210, 300); tl.addColorStop(0, 'rgba(255,240,215,.4)'); tl.addColorStop(1, 'rgba(255,240,215,0)'); c.fillStyle = tl; c.fillRect(-260, -230, 560, 250);
  // the dark "robber's mask" through the eye, the cream jaw stripe, the eardrum
  c.fillStyle = lg(c, 80, -100, 262, -100, [[0, col('mask')], [1, mix('#6A3E22', '#5E7180', z)]]);
  c.beginPath(); c.moveTo(266, -98); c.bezierCurveTo(242, -124, 200, -142, 150, -142); c.bezierCurveTo(110, -142, 86, -124, 78, -96); c.bezierCurveTo(74, -80, 80, -66, 92, -60); c.bezierCurveTo(140, -70, 200, -78, 258, -78); c.closePath(); c.fill();
  c.strokeStyle = col('belly'); c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(254, -74); c.bezierCurveTo(200, -68, 140, -60, 96, -54); c.stroke();
  c.fillStyle = mix('#5C3720', '#5F7380', z); c.beginPath(); c.arc(112, -104, 17, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,225,190,.35)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = 'rgba(20,10,5,.7)'; c.beginPath(); c.ellipse(240, -112, 5, 3, -.4, 0, TAU); c.fill();
  c.restore();
  c.strokeStyle = z > .5 ? 'rgba(240,250,255,.55)' : 'rgba(255,228,184,.55)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, -160); c.bezierCurveTo(60, -174, -60, -172, -176, -112); c.stroke();
  c.restore();
  limbs(c, hop, col, false);
  frogEye(c, col, z, lid, o.lookX, o.eyeBig || 1);
  // frost crystals and sparkle on the skin while frozen
  if (z > .02){ c.save(); c.strokeStyle = `rgba(250,253,255,${.85*z})`; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const [x, y, q] of frostPts()) if (q < z*.55) crystal(c, x, y, 5 + q*7, q*3);
    const L = legJ(hop); for (const [a, b, rr] of [[L.H, L.K, 40], [L.K, L.A, 24]]) for (let i = 0; i < 6; i++){ const f = (i + .5)/6, q = ((i*37) % 10)/10; if (q < z) crystal(c, lerp(a[0], b[0], f), lerp(a[1], b[1], f) + (q - .5)*rr, 8, q*2); }
    c.restore(); }
  c.restore();
}

// x-ray frog: silhouette, faint skeleton, organs that light up, ice growing from the skin inwards
//  o: x y s t rot hop ice(0..1 how much of the body is ice) thaw(0..1 ice gone from the core outwards) heart liver brain (glow 0..1) beat(0..1) sugar(0..1)
function xFrog(c, o = {}){
  const t = o.t || 0, s = o.s || 1, hop = clamp(o.hop || 0), ice = clamp(o.ice || 0), thaw = clamp(o.thaw || 0), L = legJ(hop), A = armJ(hop);
  const TT = o.tint || {};
  c.save(); c.translate(o.x || 0, o.y || 0); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s); c.globalAlpha *= o.alpha ?? 1;
  const sil = () => { c.beginPath(); frogBody(c); capsule(c, L.H, L.K, 50, 30, 1); capsule(c, L.K, L.A, 30, 18, 1); capsule(c, L.A, L.T, 17, 8, 1); capsule(c, A.S, A.W, 24, 13, 1); };
  sil(); c.fillStyle = TT.fill || 'rgba(12,40,66,.82)'; c.fill();
  c.save(); sil(); c.clip();
  const core = c.createRadialGradient(HEART[0], HEART[1], 10, HEART[0], HEART[1], 320); core.addColorStop(0, `rgba(${TT.core || '60,120,170'},.35)`); core.addColorStop(1, `rgba(${TT.core || '60,120,170'},0)`); c.fillStyle = core; c.fillRect(-700, -260, 1100, 400);
  // skeleton
  c.strokeStyle = 'rgba(220,240,255,.28)'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-150, -96); c.bezierCurveTo(-60, -130, 40, -130, 120, -118); c.stroke();
  for (let i = 0; i < 8; i++){ const x = -110 + i*30, y = -122 - Math.sin(i/7*Math.PI)*8; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y + 14); c.stroke(); }
  c.beginPath(); c.ellipse(198, -112, 66, 34, -.12, 0, TAU); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(L.H[0], L.H[1]); c.lineTo(L.K[0], L.K[1]); c.lineTo(L.A[0], L.A[1]); c.lineTo(L.T[0], L.T[1]); c.stroke();
  c.beginPath(); c.moveTo(A.S[0], A.S[1]); c.lineTo(A.W[0], A.W[1]); c.stroke();
  // icy tint for the frozen part
  if (ice > 0){ c.fillStyle = `rgba(190,235,255,${.2*ice*(1 - thaw)})`; c.fillRect(-700, -260, 1100, 400); }
  // warm core while thawing
  if (thaw > 0){ const R = 40 + thaw*420, g = c.createRadialGradient(HEART[0], HEART[1], 0, HEART[0], HEART[1], R); g.addColorStop(0, `rgba(255,170,120,${.35*(1 - thaw*.4)})`); g.addColorStop(.85, 'rgba(255,170,120,.12)'); g.addColorStop(1, 'rgba(255,170,120,0)'); c.fillStyle = g; c.fillRect(-700, -260, 1100, 400); }
  // organs
  const SK = o.spk || 1;
  const glow = (x, y, R, rgb, a) => { if (a <= 0) return; R *= SK; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${rgb},${.7*a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R*2, R*2); c.restore(); };
  const lv = o.liver || 0; c.fillStyle = mix('#7A3A22', '#E8942E', lv); c.beginPath(); c.ellipse(LIVER[0], LIVER[1], 54, 24, -.08, 0, TAU); c.fill(); glow(LIVER[0], LIVER[1], 120, '255,190,80', lv);
  const ht = o.heart || 0, bt = 1 + .16*(o.beat || 0); c.save(); c.translate(HEART[0], HEART[1]); c.scale(.17*bt, .17*bt); heartPath(c); c.fillStyle = mix('#5A2230', '#F0443A', ht); c.fill(); c.restore(); glow(HEART[0], HEART[1], 110*bt, '255,80,70', ht);
  const bn = o.brain || 0; c.fillStyle = mix('#5A3A55', '#FFB6D0', bn); c.beginPath(); c.ellipse(BRAIN[0], BRAIN[1], 28, 15, -.1, 0, TAU); c.fill(); glow(BRAIN[0], BRAIN[1], 110, '255,190,230', bn);
  // sugar sparkles spread from the liver
  const sg = o.sugar || 0; if (sg > 0){ const r = rng(23); c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++){ const [tx, ty] = frostPts()[i % frostPts().length], f = clamp(sg*1.6 - r()*.6), x = lerp(LIVER[0], tx, f) + Math.sin(t*3 + i)*3, y = lerp(LIVER[1], ty, f) + Math.cos(t*2.6 + i)*3, R = (5 + r()*6)*SK;
      const g = c.createRadialGradient(x, y, 0, x, y, R*2.2); g.addColorStop(0, 'rgba(255,236,150,.95)'); g.addColorStop(1, 'rgba(255,190,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R*2.2, 0, TAU); c.fill(); } c.restore(); }
  // ice crystals: outside first (d = distance from the heart)
  if (ice > 0){ c.strokeStyle = 'rgba(235,250,255,.9)'; c.lineWidth = 2.6; c.lineCap = 'round';
    const pts = frostPts().concat(legPts(L)); for (const [x, y, q] of pts){ const d = clamp(Math.hypot(x - HEART[0], y - HEART[1])/430); if (d >= 1 - ice && d >= thaw*1.05) crystal(c, x, y, 8 + q*10, q*4); } }
  c.restore();
  sil(); c.save(); c.shadowColor = TT.glow || 'rgba(140,220,255,.9)'; c.shadowBlur = 18; c.strokeStyle = TT.edge || 'rgba(170,230,255,.9)'; c.lineWidth = 4; c.stroke(); c.restore();
  // eye ring
  c.strokeStyle = TT.edge || 'rgba(200,240,255,.7)'; c.lineWidth = 4; c.beginPath(); c.arc(EYE[0], EYE[1], 30, 0, TAU); c.stroke();
  c.restore();
}
function legPts(L){ const out = []; for (const [a, b, rr] of [[L.H, L.K, 40], [L.K, L.A, 24], [L.A, L.T, 12]]) for (let i = 0; i < 7; i++){ const f = (i + .5)/7, q = ((i*37 + rr) % 10)/10; out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f) + (q - .5)*rr, q]); } return out; }

// ------------------------------------------------------------ hearts, ECG, cells, thermometer, ice
// ventricles of an anatomical heart, apex to the lower left (local units, about 300 tall)
function heartPath(c){ c.beginPath(); c.moveTo(-24, 150);
  c.bezierCurveTo(-94, 118, -152, 40, -142, -30); c.bezierCurveTo(-134, -82, -92, -110, -40, -100);
  c.bezierCurveTo(0, -112, 62, -110, 102, -80); c.bezierCurveTo(142, -50, 142, 20, 112, 70);
  c.bezierCurveTo(82, 116, 30, 150, -24, 150); c.closePath(); }
// anatomical heart with its great vessels. o: beat(pulse) frz(0..1 pale and icy) fill(0..1 gold sugar level) glow
function bigHeart(c, x, y, s, t, o = {}){
  const z = clamp(o.frz || 0), bt = 1 + .07*(o.beat || 0);
  const RED = [mix('#E5584E', '#E8F2F7', z), mix('#B8283A', '#B7CEDB', z), mix('#6E1022', '#7C99AA', z)], BLUE = mix('#4F63B4', '#B4CAD8', z), BLUE2 = mix('#2E3E86', '#8AA4B6', z);
  c.save(); c.translate(x, y); c.scale(s*bt, s*bt); c.lineCap = 'round';
  const tube = (w, col, hi, path) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); path(); c.stroke(); c.strokeStyle = hi; c.lineWidth = w*.28; c.beginPath(); c.save(); c.translate(-w*.18, -w*.12); path(); c.restore(); c.stroke(); };
  // behind: superior vena cava, aorta with its three branches
  tube(36, BLUE2, 'rgba(255,255,255,.18)', () => { c.moveTo(-112, -70); c.lineTo(-116, -232); });
  for (const [bx, by] of [[34, -196], [62, -206], [90, -196]]) tube(16, RED[1], 'rgba(255,255,255,.2)', () => { c.moveTo(bx, by + 20); c.lineTo(bx + (bx - 62)*.3, by - 48); });
  tube(46, RED[1], 'rgba(255,220,210,.35)', () => { c.moveTo(8, -96); c.bezierCurveTo(4, -190, 96, -214, 118, -150); c.lineTo(122, -112); });
  // atria
  c.fillStyle = lg(c, 0, -130, 0, -20, [[0, RED[0]], [1, RED[2]]]); c.beginPath(); c.ellipse(-104, -74, 58, 46, -.3, 0, TAU); F(c);
  c.beginPath(); c.ellipse(98, -88, 40, 30, .3, 0, TAU); F(c);
  // ventricles
  heartPath(c); const g0 = c.createRadialGradient(40, -60, 20, -10, 20, 210); g0.addColorStop(0, RED[0]); g0.addColorStop(.6, RED[1]); g0.addColorStop(1, RED[2]); c.fillStyle = g0; F(c);
  if (o.fill != null){ c.save(); heartPath(c); c.clip(); const fy = 150 - 270*clamp(o.fill); c.fillStyle = lg(c, 0, fy, 0, 150, [[0, 'rgba(255,224,120,.95)'], [1, 'rgba(230,150,30,.95)']]);
    c.beginPath(); c.moveTo(-160, fy); for (let i = 0; i <= 13; i++) c.lineTo(-160 + i*25, fy + Math.sin(t*4 + i)*5); c.lineTo(170, 170); c.lineTo(-160, 170); c.closePath(); c.fill();
    c.globalCompositeOperation = 'lighter'; const r = rng(4); for (let i = 0; i < 26; i++){ const sx = -120 + r()*240, sy = fy + 10 + r()*(150 - fy); if (sy > 146) continue; c.fillStyle = 'rgba(255,250,210,.7)'; c.beginPath(); c.arc(sx, sy + Math.sin(t*3 + i)*3, 3 + r()*3, 0, TAU); c.fill(); } c.restore(); }
  // coronary vessels on the surface
  c.strokeStyle = mix('#7A1426', '#8FA9B8', z); c.globalAlpha *= .75; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-4, -96); c.bezierCurveTo(-20, -20, -10, 60, -24, 140); c.moveTo(-12, -10); c.quadraticCurveTo(-60, 10, -90, 60); c.moveTo(-14, 50); c.quadraticCurveTo(30, 70, 60, 100); c.moveTo(-10, -50); c.quadraticCurveTo(50, -40, 100, -10); c.stroke(); c.globalAlpha /= .75;
  // in front: the pulmonary trunk
  tube(40, BLUE, 'rgba(255,255,255,.25)', () => { c.moveTo(-34, -84); c.bezierCurveTo(-40, -150, -70, -170, -96, -196); });
  // shine
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(46, -30, 22, 54, .4, 0, TAU); c.fill();
  if (z > 0){ c.save(); heartPath(c); c.clip(); c.strokeStyle = `rgba(255,255,255,${.9*z})`; c.lineWidth = 3; const r = rng(8); for (let i = 0; i < 16; i++){ const q = r(); if (q < z) crystal(c, -110 + r()*220, -90 + r()*220, 10 + q*12, q*3); } c.restore(); }
  if (o.glow){ c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 10, 20, 0, 10, 280); g.addColorStop(0, `rgba(255,90,80,${.45*o.glow})`); g.addColorStop(1, 'rgba(255,90,80,0)'); c.fillStyle = g; c.fillRect(-280, -270, 560, 560); c.restore(); }
  c.restore();
}
// heartbeat line: beat 1 = normal beats, 0 = flat. Scrolls left to right like a monitor.
function ecg(c, x0, y, w, t, beat, o = {}){
  const col = o.col || '120,255,170';
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.shadowColor = `rgba(${col},.9)`; c.shadowBlur = 18; c.strokeStyle = `rgba(${col},${o.a ?? .95})`; c.lineWidth = o.lw || 7;
  const sp = (p) => { p = ((p % 1) + 1) % 1; return p < .42 ? 0 : p < .46 ? -(p - .42)/.04*.25 : p < .5 ? -.25 + (p - .46)/.04*1.25 : p < .54 ? 1 - (p - .5)/.04*1.5 : p < .58 ? -.5 + (p - .54)/.04*.5 : p < .7 ? Math.sin((p - .58)/.12*Math.PI)*.18 : 0; };
  const amp = o.amp || 70; c.beginPath();
  for (let i = 0; i <= 160; i++){ const f = i/160, x = x0 + w*f, bt = typeof beat === 'function' ? beat(f) : beat, v = sp(f*2.2 - t*1.25)*bt; if (!i) c.moveTo(x, y - v*amp); else c.lineTo(x, y - v*amp); }
  c.stroke(); c.restore();
}
function cell(c, x, y, r, t, o = {}){ // a body cell: o.sugar (0..1 gold inside) o.shrink (0..1 dried out and collapsed) o.grey
  const sh = clamp(o.shrink || 0), R = r*(1 - .42*sh), rr = rng(o.seed || 3);
  c.save(); c.translate(x, y);
  c.beginPath(); for (let i = 0; i <= 40; i++){ const a = i/40*TAU, wob = 1 + Math.sin(a*3 + (o.seed || 0) + t*1.5)*.03 + sh*(Math.sin(a*9 + o.seed)*.12 + Math.sin(a*5)*.08); const px = Math.cos(a)*R*wob, py = Math.sin(a)*R*wob*.92; if (!i) c.moveTo(px, py); else c.lineTo(px, py); } c.closePath();
  const base = o.grey ? ['#D9D4D0', '#A8A09A', '#7C7570'] : ['#FFE0CC', '#F2B49A', '#D9826A'];
  c.fillStyle = (() => { const g = c.createRadialGradient(-R*.3, -R*.35, R*.1, 0, 0, R*1.1); g.addColorStop(0, base[0]); g.addColorStop(.7, base[1]); g.addColorStop(1, base[2]); return g; })(); c.fill();
  c.strokeStyle = o.grey ? 'rgba(90,80,75,.7)' : 'rgba(170,70,60,.75)'; c.lineWidth = 6; c.stroke();
  c.fillStyle = o.grey ? '#6E6478' : '#8C5A9E'; c.beginPath(); c.ellipse(R*.12, R*.05, R*.26*(1 - sh*.3), R*.22*(1 - sh*.3), .4, 0, TAU); c.fill();
  const sg = clamp(o.sugar || 0); if (sg > 0){ c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++){ const a = rr()*TAU, d = Math.sqrt(rr())*R*.78, px = Math.cos(a + t*.4)*d, py = Math.sin(a + t*.4)*d*.9, s2 = 5 + rr()*6; if (rr() > sg) continue;
      const g = c.createRadialGradient(px, py, 0, px, py, s2*2); g.addColorStop(0, 'rgba(255,236,150,.95)'); g.addColorStop(1, 'rgba(255,190,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, s2*2, 0, TAU); c.fill(); } c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-R*.35, -R*.42, R*.22, R*.12, -.5, 0, TAU); c.fill();
  c.restore();
}
function thermo(c, x, top, bot, lvl, t, o = {}){ // vertical glass thermometer; lvl 0 = bottom of the tube, 1 = top
  const w = 64, br = 64, liq = o.cold ? ['#9FDBFF', '#2F86D6'] : ['#FF8A7A', '#D8322E'];
  c.save();
  c.fillStyle = 'rgba(235,248,255,.9)'; c.strokeStyle = 'rgba(40,60,80,.55)'; c.lineWidth = 5;
  c.beginPath(); c.roundRect(x - w/2, top - w/2, w, bot - top + w/2, w/2); c.fill(); c.stroke();
  c.beginPath(); c.arc(x, bot + br*.6, br, 0, TAU); c.fill(); c.stroke();
  const ly = lerp(bot, top + 10, clamp(lvl)); c.fillStyle = lg(c, x - 20, 0, x + 20, 0, [[0, liq[0]], [1, liq[1]]]);
  c.beginPath(); c.roundRect(x - 16, ly, 32, bot - ly + 30, 16); c.fill(); c.beginPath(); c.arc(x, bot + br*.6, br*.72, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(40,60,80,.5)'; c.lineWidth = 4; for (let i = 0; i <= 10; i++){ const yy = lerp(bot, top + 10, i/10); c.beginPath(); c.moveTo(x + w/2 + 6, yy); c.lineTo(x + w/2 + (i % 5 ? 22 : 38), yy); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.roundRect(x - 22, top, 9, bot - top, 4); c.fill();
  c.restore();
  return ly;
}
function iceBlock(c, x, y, w, h, t, crack = 0, o = {}){ // translucent block, drawn OVER what it contains; x,y = bottom centre
  c.save(); c.translate(x, y); const x0 = -w/2, y0 = -h;
  const ba = o.a ?? 1; c.fillStyle = lg(c, x0, y0, x0 + w, 0, [[0, `rgba(235,250,255,${.48*ba})`], [.5, `rgba(170,222,245,${.26*ba})`], [1, `rgba(120,190,225,${.42*ba})`]]);
  c.beginPath(); c.roundRect(x0, y0, w, h, 30); c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x0 + 30, y0); c.lineTo(x0 + w - 30, y0); c.lineTo(x0 + w - 80, y0 + 46); c.lineTo(x0 + 70, y0 + 46); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 6; c.beginPath(); c.roundRect(x0, y0, w, h, 30); c.stroke();
  c.strokeStyle = 'rgba(120,180,210,.55)'; c.lineWidth = 3; c.beginPath(); c.roundRect(x0 + 16, y0 + 16, w - 32, h - 32, 20); c.stroke();
  c.save(); c.beginPath(); c.roundRect(x0, y0, w, h, 30); c.clip();
  c.fillStyle = 'rgba(255,255,255,.22)'; for (const [bx, bw] of [[.18, 70], [.34, 26], [.7, 90]]){ c.beginPath(); c.moveTo(x0 + w*bx, y0); c.lineTo(x0 + w*bx + bw, y0); c.lineTo(x0 + w*bx + bw - h*.5, 0); c.lineTo(x0 + w*bx - h*.5, 0); c.closePath(); c.fill(); }
  const r = rng(o.seed || 6); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; for (let i = 0; i < 26; i++){ const bx = x0 + 30 + r()*(w - 60), by = y0 + 30 + r()*(h - 60), br = 3 + r()*8; c.beginPath(); c.arc(bx, by + Math.sin(t + i)*1.5, br, 0, TAU); c.stroke(); }
  // cracks grow from the top edge and corners
  if (crack > 0){ const cr = rng(o.cseed || 17); c.strokeStyle = 'rgba(255,255,255,.95)'; c.shadowColor = 'rgba(150,220,255,.9)'; c.shadowBlur = 8;
    for (let k = 0; k < 6; k++){ let px = x0 + w*(.12 + cr()*.76), py = k % 2 ? y0 : y0 + h*cr()*.5, a = Math.PI/2 + (cr() - .5)*1.6; const n = 7, len = (h*.9)/n;
      c.lineWidth = 4.5; c.beginPath(); c.moveTo(px, py); for (let j = 0; j < n; j++){ if (j/n > crack*(1.2 - k*.06)) break; a += (cr() - .5)*.9; px += Math.cos(a)*len; py += Math.sin(a)*len; c.lineTo(px, py);
        if (cr() < .4){ const qa = a + (cr() < .5 ? .8 : -.8); c.moveTo(px, py); c.lineTo(px + Math.cos(qa)*len*.6, py + Math.sin(qa)*len*.6); c.moveTo(px, py); } } c.stroke(); } }
  c.restore(); c.restore();
}
function shards(c, cx, cy, t0, t, n, o = {}){ // ice chips flying out from a point after t0
  const u = t - t0; if (u < 0) return; const r = rng(o.seed || 9);
  for (let i = 0; i < n; i++){ const a = r()*TAU, v = (o.v || 900)*(.5 + r()), sz = (o.size || 40)*(.4 + r()), rot = r()*6, life = (o.life || 1.2)*(.6 + r()*.6);
    if (u > life) continue; const x = cx + Math.cos(a)*v*u, y = cy + Math.sin(a)*v*u + 900*u*u*(o.g ?? 1), al = 1 - u/life;
    c.save(); c.translate(x, y); c.rotate(rot + u*6*(r() - .5)); c.globalAlpha *= al; c.fillStyle = 'rgba(225,246,255,.85)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-sz, -sz*.3); c.lineTo(sz*.2, -sz*.7); c.lineTo(sz, sz*.2); c.lineTo(-sz*.1, sz*.6); c.closePath(); c.fill(); c.stroke(); c.restore(); }
}
// frost that creeps in from the screen edges (u 0..1)
function frostEdges(c, u, t, seed = 3){
  if (u <= 0) return; const r = rng(seed);
  c.save(); const g = c.createRadialGradient(W/2, H/2, 420, W/2, H/2, 1150); g.addColorStop(0, 'rgba(225,245,255,0)'); g.addColorStop(1, `rgba(225,245,255,${.75*u})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = `rgba(255,255,255,${.85*u})`; c.lineWidth = 3; c.lineCap = 'round'; c.shadowColor = 'rgba(180,230,255,.8)'; c.shadowBlur = 6;
  for (let i = 0; i < 46; i++){ const side = i % 4, p = r(), d = r()*170*u + 20, x = side === 0 ? p*W : side === 1 ? W - d : side === 2 ? p*W : d, y = side === 0 ? d : side === 1 ? p*H : side === 2 ? H - d : p*H;
    crystal(c, x, y, (16 + r()*28)*u, r()*3); }
  c.restore();
}

// ------------------------------------------------------------ the world: bright Alaskan winter and autumn
function birch(c, x, y0, y1, w, seed, o = {}){
  const r = rng(seed), lean = (r() - .5)*30;
  c.save(); c.beginPath(); c.moveTo(x - w/2, y1); c.bezierCurveTo(x - w*.5 + lean*.3, (y0 + y1)/2, x - w*.35 + lean, y0 + 120, x - w*.18 + lean, y0); c.lineTo(x + w*.18 + lean, y0); c.bezierCurveTo(x + w*.35 + lean, y0 + 120, x + w*.5 + lean*.3, (y0 + y1)/2, x + w/2, y1); c.closePath();
  c.fillStyle = lg(c, x - w/2, 0, x + w/2, 0, [[0, o.shade ? '#DDE4E8' : '#FFFFFF'], [.55, '#E9EEEF'], [1, '#9FAEB7']]); c.fill();
  c.clip(); c.fillStyle = o.mark || '#2B2B2E';
  for (let i = 0; i < 26; i++){ const yy = y0 + r()*(y1 - y0), ww = w*(.25 + r()*.5), xx = x + lean*(1 - (yy - y0)/(y1 - y0)) + (r() - .5)*w*.5; c.beginPath(); c.ellipse(xx, yy, ww/2, 2 + r()*4, 0, 0, TAU); c.fill(); }
  for (let i = 0; i < 4; i++){ const yy = y0 + 150 + r()*(y1 - y0 - 300); c.beginPath(); c.moveTo(x - w/2, yy - 18); c.lineTo(x + 4, yy); c.lineTo(x - w/2, yy + 18); c.closePath(); c.fill(); }
  c.restore();
  if (o.leaves){ const lr = rng(seed + 50); for (let i = 0; i < 70; i++){ const a = lr()*TAU, d = Math.sqrt(lr())*w*3.2, lx = x + lean + Math.cos(a)*d*1.3, ly = y0 + 60 + Math.sin(a)*d*1.3 + lr()*w*9 + Math.sin(o.t*1.3 + i)*3;
      c.fillStyle = ['#F4C64E', '#E9A436', '#F8DC6E', '#D98A2B'][i % 4]; c.beginPath(); c.ellipse(lx, ly, 14 + lr()*10, 9 + lr()*6, lr()*3, 0, TAU); c.fill(); } }
  else if (o.twigs !== false){ c.strokeStyle = 'rgba(60,50,48,.55)'; c.lineWidth = 3; for (let i = 0; i < 6; i++){ const by = y0 + 30 + i*40, dir = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(x + lean, by); c.quadraticCurveTo(x + lean + dir*60, by - 40, x + lean + dir*120, by - 90); c.stroke(); } }
}
function spruce(c, x, base, h, w, seed){ // black spruce with snow on its branches (Alaska)
  const r = rng(seed); c.save(); c.fillStyle = '#56442F'; c.fillRect(x - 8, base - 40, 16, 50);
  const n = 9; for (let i = 0; i < n; i++){ const f = i/n, y = base - 30 - f*h, bw = w*(1 - f)*(.75 + r()*.3), sag = 16 + r()*10;
    c.fillStyle = i % 2 ? '#1E3A33' : '#173029'; c.beginPath(); c.moveTo(x, y - h/n*1.5); c.quadraticCurveTo(x + bw*.5, y - 6, x + bw, y + sag); c.lineTo(x - bw, y + sag); c.quadraticCurveTo(x - bw*.5, y - 6, x, y - h/n*1.5); c.closePath(); c.fill();
    c.fillStyle = 'rgba(248,252,255,.95)'; c.beginPath(); c.moveTo(x, y - h/n*1.3); c.quadraticCurveTo(x + bw*.45, y - 10, x + bw*.9, y + sag*.55); c.quadraticCurveTo(x + bw*.4, y + 2, x, y - h/n*.7); c.quadraticCurveTo(x - bw*.4, y + 2, x - bw*.9, y + sag*.55); c.quadraticCurveTo(x - bw*.45, y - 10, x, y - h/n*1.3); c.closePath(); c.fill(); }
  c.restore(); }
function mountains(c, hz, k, o = {}){
  [[hz - 40, .55, 260, 3], [hz + 10, .8, 180, 7]].forEach(([base, a, hgt, seed], j) => { const r = rng(seed); c.save(); c.globalAlpha *= a;
    const pts = []; for (let x = -200; x <= W + 200; x += 160) pts.push([x - k*20*(j + 1), base - hgt*(.4 + r()*.6)]);
    c.fillStyle = lg(c, 0, base - hgt, 0, base, [[0, j ? '#9EBBD0' : '#B7CEDD'], [1, j ? '#C9DBE6' : '#D8E6EE']]); c.beginPath(); c.moveTo(-300, base + 60); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(W + 300, base + 60); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)'; pts.forEach(([x, y], i) => { if (i % 2) return; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 70, y + 70); c.lineTo(x - 25, y + 58); c.lineTo(x, y + 80); c.lineTo(x + 30, y + 56); c.lineTo(x + 70, y + 70); c.closePath(); c.fill(); });
    c.restore(); });
}
function sky(c, top, bot, hz, o = {}){
  c.fillStyle = lg(c, 0, top, 0, hz, o.cols || [[0, '#78B9E4'], [.55, '#BCE1F4'], [1, '#EEF8FC']]); c.fillRect(-400, top - 400, W + 800, hz - top + 400);
  if (o.sun !== false){ const sx = o.sunX ?? W*.86, sy = o.sunY ?? 120; const g = c.createRadialGradient(sx, sy, 10, sx, sy, 900); g.addColorStop(0, `rgba(255,246,220,${o.sunA ?? .95})`); g.addColorStop(.12, `rgba(${WARM},.5)`); g.addColorStop(1, `rgba(${WARM},0)`); c.fillStyle = g; c.fillRect(-400, top - 400, W + 800, hz - top + 800); }
}
function snowGround(c, hz, t, k){
  c.fillStyle = lg(c, 0, hz, 0, H + 200, [[0, '#F8FCFE'], [.45, '#E2EEF5'], [1, '#C4D9E7']]); c.fillRect(-400, hz, W + 800, H + 600 - hz);
  const r = rng(12); c.fillStyle = 'rgba(150,185,210,.28)'; for (let i = 0; i < 5; i++){ const y = hz + 80 + i*170 + r()*40, x = r()*W - k*30; c.beginPath(); c.ellipse(x, y, 380 + r()*200, 30 + r()*20, 0, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 40; i++){ const x = r()*W, y = hz + 20 + r()*(H - hz), tw = Math.max(0, Math.sin(t*3 + i*2.3)); if (tw < .6) continue; const s2 = 3 + tw*4; c.beginPath(); c.moveTo(x - s2, y); c.lineTo(x, y - s2*.3); c.lineTo(x + s2, y); c.lineTo(x, y + s2*.3); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, y - s2); c.lineTo(x + s2*.3, y); c.lineTo(x, y + s2); c.lineTo(x - s2*.3, y); c.closePath(); c.fill(); }
}
function snowDay(c, t, k, o = {}){ // the bright winter forest
  const hz = o.hz ?? 1000;
  sky(c, 0, H, hz, o.deep ? {cols: [[0, '#3F86C2'], [.5, '#9FD0EC'], [1, '#EAF6FB']]} : {});
  mountains(c, hz, k);
  layer(c, g => { for (let i = 0; i < 7; i++) birch(g, 60 + i*165 - k*20, -100, hz + 60, 26, 300 + i, {shade: true}); }, {blur: 5, alpha: .7});
  layer(c, g => { for (const [x, h, w, sd] of [[-20, 620, 150, 1], [150, 470, 110, 2], [930, 540, 130, 3], [1110, 650, 160, 4]]) spruce(g, x - k*30, hz + 40, h, w, sd); }, {blur: 3});
  snowGround(c, hz, t, k);
  if (o.mid !== false) layer(c, g => { birch(g, 70 - k*40, -200, hz + 140, 64, 21); birch(g, 1000 - k*40, -200, hz + 170, 74, 22); }, {blur: 2});
  if (o.deep){ c.fillStyle = lg(c, 0, H - 380, 0, H, [[0, 'rgba(70,110,150,0)'], [1, 'rgba(70,110,150,.55)']]); c.fillRect(-400, H - 380, W + 800, 700); }
  rays(c, t, W*.86, 120, 7, 2300, {a0: 1.9, da: .12, alpha: .07, w: 90, col: WARM});
}
function autumnDay(c, t, k, o = {}){ // golden birch forest in early autumn, first snow on the mountains
  const hz = o.hz ?? 1000;
  sky(c, 0, H, hz, {cols: [[0, '#5FA8DC'], [.6, '#A9D6EE'], [1, '#E5F2F6']]});
  mountains(c, hz, k);
  layer(c, g => { for (let i = 0; i < 7; i++) birch(g, 40 + i*170 - k*20, 90 + ((i*5) % 4)*90, hz + 60, 24, 400 + i, {leaves: true, t}); }, {blur: 4, alpha: .85});
  c.fillStyle = lg(c, 0, hz, 0, H + 200, [[0, '#C9933F'], [.4, '#A86E2C'], [1, '#6E4520']]); c.fillRect(-400, hz, W + 800, H + 600 - hz);
  leafCarpet(c, hz, H + 100, 31, 1, t);
  if (o.mid !== false) layer(c, g => { birch(g, 60 - k*40, -100, hz + 160, 62, 31, {leaves: true, t}); birch(g, 1010 - k*40, -60, hz + 190, 70, 32, {leaves: true, t}); }, {blur: 1.5});
  rays(c, t, W*.86, 120, 7, 2300, {a0: 1.9, da: .12, alpha: .09, w: 90, col: WARM});
}
function leaf(c, x, y, s, a, col){ c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(0, -15, 22, 0); c.quadraticCurveTo(0, 15, -22, 0); c.fill(); c.strokeStyle = 'rgba(70,35,12,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.stroke(); c.restore(); }
const LEAFC = ['#E2A13A', '#C9772A', '#F0C252', '#A85B22', '#D88E34', '#8F4E1E'];
function leafCarpet(c, y0, y1, seed, dens = 1, t = 0, a = 1){ const r = rng(seed); c.save(); c.globalAlpha *= a; const n = Math.round(200*dens);
  for (let i = 0; i < n; i++){ const y = y0 + (y1 - y0)*Math.pow(r(), .9), s = .7 + (y - y0)/(y1 - y0 + 1)*1.2 + r()*.4; leaf(c, r()*(W + 200) - 100, y, s, r()*TAU, LEAFC[i % LEAFC.length]); } c.restore(); }
// cross-section of the forest floor: snow (optional) / leaf litter / soil. gy = top of the leaves.
function groundCut(c, t, gy, o = {}){
  const sn = o.snow || 0, r = rng(o.seed || 44);
  c.fillStyle = lg(c, 0, gy + 90, 0, gy + 1300, [[0, '#6E4628'], [.35, '#4F311C'], [1, '#26170C']]); c.fillRect(-400, gy + 90, W + 800, 2400);
  c.fillStyle = 'rgba(30,18,10,.35)'; for (let i = 0; i < 26; i++){ c.beginPath(); c.ellipse(r()*W, gy + 160 + r()*900, 20 + r()*40, 12 + r()*20, r()*3, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(150,105,70,.45)'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 7; i++){ let x = r()*W, y = gy + 100; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++){ x += (r() - .5)*90; y += 50 + r()*60; c.lineTo(x, y); } c.stroke(); }
  c.fillStyle = lg(c, 0, gy - 20, 0, gy + 110, [[0, '#B47A36'], [1, '#6A4320']]); c.fillRect(-400, gy - 10, W + 800, 120);
  if (!o.noLeaves) leafCarpet(c, gy - 10, gy + 100, o.seed || 7, .9, t);
  c.fillStyle = 'rgba(255,236,200,.35)'; c.fillRect(-400, gy - 12, W + 800, 4);
}
function litter(c, t, top, depth, seed = 9){ // top = surface of the litter
  groundCut(c, t, top + depth, {noLeaves: true, seed});
  c.fillStyle = lg(c, 0, top - 10, 0, top + depth + 20, [[0, '#A8722F'], [1, '#6A4320']]); c.fillRect(-400, top - 10, W + 800, depth + 24);
  leafCarpet(c, top - 12, top + depth + 12, seed, 1.5, t);
}
function snowCap(c, t, gy, sn, o = {}){ // snow layer resting on the leaves, sn = depth in px
  if (sn <= 1) return; const r = rng(o.seed || 5);
  c.fillStyle = lg(c, 0, gy - sn, 0, gy, [[0, '#FFFFFF'], [.75, '#E6F0F6'], [1, '#B9D0DF']]);
  c.beginPath(); c.moveTo(-400, gy); for (let x = -400; x <= W + 400; x += 60) c.lineTo(x, gy - sn - Math.sin(x*.011 + 1)*sn*.08 - (r() - .5)*4); c.lineTo(W + 400, gy); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.stroke();
}
function snowfall(c, t, n, seed, o = {}){ const r = rng(seed); c.save();
  for (let i = 0; i < n; i++){ const x = r()*W, y0 = r()*(H + 80), sp = (o.speed || 90)*(.6 + r()*.8), sz = (o.size || 4)*(.5 + r()), yy = ((y0 + t*sp) % (H + 80) + H + 80) % (H + 80) - 40, xx = x + Math.sin(t*.9 + i)*(o.sway || 24);
    if (o.soft){ const g = c.createRadialGradient(xx, yy, 0, xx, yy, sz); g.addColorStop(0, `rgba(255,255,255,${o.a ?? .55})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; }
    else c.fillStyle = `rgba(255,255,255,${(o.a ?? .9)*(.6 + r()*.4)})`;
    c.beginPath(); c.arc(xx, yy, sz, 0, TAU); c.fill(); } c.restore(); }
const END = (c, t, k, o = {}) => { snowfall(c, t, o.n ?? 40, 61, {size: 4, speed: 110}); if (o.big !== false) snowfall(c, t, 7, 62, {size: 34, speed: 160, soft: true, a: .45}); grain(c); };
function auroraSky(c, t, gy, a = 1){ // night sky: deep blue, stars, aurora ribbons
  c.fillStyle = lg(c, 0, 0, 0, gy, [[0, '#06122E'], [.6, '#0E2A52'], [1, '#1D4A6E']]); c.fillRect(-400, -400, W + 800, gy + 400);
  const r = rng(71); for (let i = 0; i < 120; i++){ const x = r()*W, y = r()*gy*.9, tw = .4 + .6*Math.abs(Math.sin(t*2 + i)); c.fillStyle = `rgba(255,255,255,${.7*tw})`; c.beginPath(); c.arc(x, y, 1 + r()*2.2, 0, TAU); c.fill(); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(10px)';
  for (let j = 0; j < 3; j++){ const y0 = 260 + j*120, col = j === 1 ? '170,90,255' : '80,255,170';
    for (let i = 0; i < 26; i++){ const x = -100 + i*50, yy = y0 + Math.sin(i*.35 + t*.8 + j)*70, hgt = 260 + Math.sin(i*.6 + t + j*2)*80;
      const g = c.createLinearGradient(0, yy - hgt, 0, yy); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${.22*a})`); c.fillStyle = g; c.fillRect(x, yy - hgt, 54, hgt); } }
  c.restore();
}
function cooler(c, x, y, s, t, open = 1){ // organ transport box with a heart on ice
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(20,40,60,.25)'; c.beginPath(); c.ellipse(0, 10, 330, 34, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, 0, -560, 0, -300, [[0, '#3B8FDE'], [1, '#2366B0']]); c.beginPath(); c.moveTo(-290, -300); c.lineTo(290, -300); c.lineTo(320, -540*open - 20); c.quadraticCurveTo(320, -566*open - 20, 296, -566*open - 20); c.lineTo(-256, -566*open - 20); c.quadraticCurveTo(-280, -566*open - 20, -280, -540*open - 20); c.closePath(); F(c);
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-240, -520*open, 520, 26);
  c.fillStyle = lg(c, 0, -300, 0, 0, [[0, '#FFFFFF'], [1, '#C9D6E0']]); c.beginPath(); c.roundRect(-300, -300, 600, 300, 26); F(c);
  c.fillStyle = '#2F7FD0'; c.fillRect(-300, -120, 600, 26);
  c.fillStyle = '#9FD8F2'; c.beginPath(); c.roundRect(-262, -320, 524, 60, 16); c.fill();
  const r = rng(3); for (let i = 0; i < 12; i++){ const ix = -230 + r()*460, iy = -330 - r()*40; c.fillStyle = 'rgba(230,248,255,.95)'; c.strokeStyle = 'rgba(140,200,230,.9)'; c.lineWidth = 3; c.beginPath(); c.roundRect(ix - 34, iy - 30, 68, 60, 10); c.fill(); c.stroke(); }
  c.restore();
}
function labBench(c, y){ c.fillStyle = lg(c, 0, y, 0, y + 60, [[0, '#F4F7F9'], [1, '#C3D0D8']]); c.fillRect(-400, y, W + 800, 60); c.fillStyle = lg(c, 0, y + 60, 0, H, [[0, '#9FB2BF'], [1, '#6E8392']]); c.fillRect(-400, y + 60, W + 800, H); }
function beaker(c, x, y, w, h, t){ // glass container, drawn OVER its contents
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(200,235,255,.18)'; c.strokeStyle = 'rgba(235,250,255,.95)'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-w/2, -h); c.lineTo(-w/2, -20); c.quadraticCurveTo(-w/2, 0, -w/2 + 20, 0); c.lineTo(w/2 - 20, 0); c.quadraticCurveTo(w/2, 0, w/2, -20); c.lineTo(w/2, -h); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-w/2 + 16, -h + 10, 14, h - 40); c.restore(); }

// =========================================================== SCENES
// The hook: the frog frozen inside a block of ice on bright snow, the block already cracking.
// gLoop ends on exactly this frame, so the Short loops into itself.
const HOOK = {x: 506, y: 1132, s: 1.35};
const hookEye = () => [HOOK.x + EYE[0]*HOOK.s, HOOK.y + EYE[1]*HOOK.s];
function hookScene(c, t, k){ // the frozen frog in its block, the block already cracking (t = seconds from frame 0)
  snowDay(c, t, k, {hz: 1010, deep: true});
  wFrog(c, {x: HOOK.x, y: HOOK.y, s: HOOK.s, t, frz: .42, lid: .3, noShadow: true});
  const hb = .5 + .5*Math.sin(t*7); c.save(); c.globalCompositeOperation = 'lighter'; const hx0 = HOOK.x + HEART[0]*HOOK.s, hy0 = HOOK.y + HEART[1]*HOOK.s;
  const g = c.createRadialGradient(hx0, hy0, 0, hx0, hy0, 130); g.addColorStop(0, `rgba(255,70,60,${.22 + .25*hb})`); g.addColorStop(1, 'rgba(255,70,60,0)'); c.fillStyle = g; c.fillRect(hx0 - 140, hy0 - 140, 280, 280); c.restore();
  iceBlock(c, 540, 1176, 960, 560, t, clamp(.3 + t*.3), {seed: 6, cseed: 17, a: .5});
  const tt = Math.max(0, t);
  shards(c, 250, 640, Math.floor(tt/.6)*.6, tt, 5, {seed: 3 + Math.floor(tt/.6), v: 560, size: 20, life: .6});
  shards(c, 840, 650, Math.floor(Math.max(0, tt - .3)/.6)*.6 + .3, tt, 4, {seed: 40 + Math.floor(Math.max(0, tt - .3)/.6), v: 520, size: 18, life: .6});
}
// The crash zoom happens in here (fast at the start, then settling on the eye), not in the template.
// gLoop ends on exactly frame 0, so the Short loops into itself.
function hookFrame(c, t, k){
  const e = easeOut(clamp(t/2.14)), [ex, ey] = hookEye();
  c.save(); camera(c, lerp(540, ex - 40, e), lerp(960, ey + 60, e), lerp(1, 2.2, e)); hookScene(c, t, k); c.restore();
  END(c, t, k, {n: 46});
}
S.wHook = (c, t, lt, k) => hookFrame(c, t, k);
S.wLoop = (c, t, lt, k, s) => hookFrame(c, t - (s.loopAt || 0), 1 - k);

// 2.14–4.04 "…and comes back to life": the block bursts, the eye opens, the frog jumps out
S.wBack = (c, t, lt, k) => {
  snowDay(c, t, k, {hz: 1010});
  const j = seg(t, 3.28, 3.75), up = Math.sin(clamp((t - 3.28)/.7)*Math.PI);
  const fx = HOOK.x - 40 + j*200, fy = HOOK.y - up*330 - j*40;
  wFrog(c, {x: fx, y: fy, s: HOOK.s*(1 + j*.1), t, frz: .42*(1 - seg(t, 2.2, 3.0)), lid: lerp(.35, 0, seg(t, 2.62, 2.86)), hop: seg(t, 3.25, 3.5)*(1 - seg(t, 3.75, 3.98)), rot: -.35*up, noShadow: up > .05});
  if (t < 2.3) iceBlock(c, 540, 1176, 960, 560, t, 1, {seed: 6, cseed: 17, a: .5});
  shards(c, 540, 900, 2.2, t, 34, {seed: 5, v: 1100, size: 46, life: 1.3, g: .8});
  if (t > 3.3){ const u = t - 3.3; c.save(); c.globalAlpha = clamp(1 - u/.6); for (let i = 0; i < 9; i++){ const a = Math.PI + i/8*Math.PI, d = 60 + u*360; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(HOOK.x + Math.cos(a)*d*1.4, HOOK.y + 10 + Math.sin(a)*d*.4, 26 + u*30, 0, TAU); c.fill(); } c.restore(); }
  if (t > 2.62){ const hb = Math.max(0, Math.sin((t - 2.62)*9)); c.save(); c.globalCompositeOperation = 'lighter'; const hx0 = fx + HEART[0]*HOOK.s, hy0 = fy + HEART[1]*HOOK.s; const g = c.createRadialGradient(hx0, hy0, 0, hx0, hy0, 150); g.addColorStop(0, `rgba(255,80,60,${.4*hb})`); g.addColorStop(1, 'rgba(255,80,60,0)'); c.fillStyle = g; c.fillRect(hx0 - 160, hy0 - 160, 320, 320); c.restore(); }
  END(c, t, k, {n: 46});
};

// 4.04–8.46 "It's the Alaskan wood frog. It doesn't dig deep, it just hides under leaves and snow."
// one camera: golden forest → it sinks into a cut of the ground → leaves cover the frog → snow piles on top
S.wHome = (c, t, lt, k) => {
  const GY = 1500, dive = seg(t, 5.55, 6.35), cy = lerp(960, 1560, dive), z = lerp(1, 1.12, dive);
  c.save(); camera(c, 540, cy, z);
  c.save(); c.beginPath(); c.rect(-400, -900, W + 800, GY - 10 + 900); c.clip(); autumnDay(c, t, k*.5, {hz: GY - 150, mid: false}); c.restore();
  groundCut(c, t, GY);
  // the frog hops in from the left, then settles into the leaves
  const hp = clamp((t - 4.85)/.6), arc = Math.sin(hp*Math.PI), hide = seg(t, 6.7, 7.5);
  const fx = lerp(330, 470, ease(hp)), fy = lerp(GY - 6, GY + 70, hide) - arc*150, fs = lerp(.95, .8, seg(t, 5.55, 6.35));
  wFrog(c, {x: fx, y: fy, s: fs, t, hop: arc*.8, rot: -.18*arc, lid: hide*.6 + (Math.sin(t*2.3) > .97 ? .8 : 0)});
  // "doesn't dig deep": a dotted path down into the soil, crossed out
  const dg = seg(t, 5.95, 6.35), dx = seg(t, 6.25, 6.5), fadeD = 1 - seg(t, 6.9, 7.2);
  if (dg > 0 && fadeD > 0){ c.save(); c.globalAlpha = fadeD; c.setLineDash([4, 26]); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,230,170,.9)'; c.lineWidth = 16; c.beginPath(); c.moveTo(560, GY + 120); c.lineTo(560, GY + 120 + 560*dg); c.stroke(); c.setLineDash([]); /* path */
    if (dx > 0){ c.globalAlpha *= dx; cross(c, 560, GY + 470, 90, '#E8473A', 22); } c.restore(); }
  // leaves fall over it and the litter closes on top
  if (t > 6.6){ const r = rng(77); for (let i = 0; i < 26; i++){ const st = 6.6 + r()*.8, u = clamp((t - st)/.7), lx = 380 + r()*360, ly = lerp(GY - 520 - r()*200, GY + 20 + r()*60, easeOut(u)); if (u <= 0) continue; leaf(c, lx + Math.sin(t*3 + i)*20*(1 - u), ly, 1.5, r()*TAU + t*(1 - u)*3, LEAFC[i % 6]); } }
  c.save(); c.globalAlpha = seg(t, 6.7, 7.4); leafCarpet(c, GY - 14, GY + 96, 9, .45, t); c.restore();
  snowCap(c, t, GY - 10, 150*seg(t, 7.8, 8.4));
  c.restore();
  if (t > 7.75) snowfall(c, t, 80, 64, {size: 5, speed: 160, a: clamp((t - 7.75)/.3)});
  dust(c, t, 16, WARM, 8); grain(c);
};

// 8.46–13.42 "When the cold hits, ice spreads through its body. About two thirds of its water turns to ice."
// x-ray of the frog under the snow; ice grows from the skin inwards; 2/3 and a drop that fills with ice
S.wIce = (c, t, lt, k) => {
  const GY = 860, xr = seg(t, 9.4, 9.8), ice = .67*seg(t, 9.6, 12.8);
  snowDay(c, t, k, {hz: GY - 170, mid: false});
  litter(c, t, GY, 250, 9);
  snowCap(c, t, GY - 10, 160);
  c.save(); c.fillStyle = `rgba(10,30,60,${.38*xr})`; c.fillRect(0, 0, W, H); c.restore();
  const fr = {x: 470, y: GY + 250, s: 1.2, t};
  if (xr < 1) wFrog(c, {...fr, alpha: 1 - xr, frz: seg(t, 8.7, 9.5)*.5, lid: .5});
  if (xr > 0) xFrog(c, {...fr, alpha: xr, ice, heart: 1 - seg(t, 12.6, 13.4)*.4, beat: Math.max(0, Math.sin(t*6.5)), liver: .2});
  leafCarpet(c, GY, GY + 250, 23, .3, t, .7*(1 - xr*.7));
  frostEdges(c, seg(t, 8.6, 9.4), t, 5);
  // "two thirds": number + a water drop that fills with ice
  const nu = tin(t, 11.12, .3); if (nu > 0){ num(c, '2/3', 330, 360, 220, 'blue', nu);
    c.save(); c.translate(800, 380); c.scale(.9*(.6 + .4*backOut(nu)), .9*(.6 + .4*backOut(nu))); c.globalAlpha = clamp(nu*2);
    const drop = () => { c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(60, -70, 110, -10, 110, 50); c.bezierCurveTo(110, 120, 55, 160, 0, 160); c.bezierCurveTo(-55, 160, -110, 120, -110, 50); c.bezierCurveTo(-110, -10, -60, -70, 0, -150); c.closePath(); };
    drop(); c.fillStyle = 'rgba(90,170,230,.85)'; c.fill(); c.save(); drop(); c.clip(); const lvl = 160 - 310*.67*seg(t, 11.3, 12.6); c.fillStyle = lg(c, 0, lvl, 0, 160, [[0, '#F4FBFF'], [1, '#BFE6FA']]); c.fillRect(-120, lvl, 240, 200); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) crystal(c, -60 + (i % 3)*60, lvl + 40 + Math.floor(i/3)*50, 16, i); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 8; drop(); c.stroke(); c.restore(); }
  END(c, t, k, {n: 30, big: false});
};

// 13.42–16.2 "Its blood freezes, then its heart stops." the heart up close, vessels turning to ice, the line goes flat
S.wHeart = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#0C2C4C'], [1, '#04121F']]); c.fillRect(-300, -300, W + 600, H + 600);
  const g = c.createRadialGradient(540, 760, 50, 540, 760, 900); g.addColorStop(0, 'rgba(90,150,200,.35)'); g.addColorStop(1, 'rgba(90,150,200,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const fz = seg(t, 13.8, 15.0), stop = seg(t, 15.1, 15.4), beat = (1 - stop)*Math.max(0, Math.sin(t*7.5));
  // a vascular tree branching out of the heart, out of focus; the blood in it slows down and turns to ice
  const uf = clamp((t - 13.8)/1.2), phase = .9*(clamp(t - 13.42, 0, .38) + 1.2*(uf - uf*uf/2));
  const vcol = mix('#A3263A', '#8FB4CC', fz), bcol = mix('#FF8A80', '#F4FBFF', fz);
  layer(c, g => { const r = rng(5); g.lineCap = 'round';
    const br = (x, y, a, len, w, d) => { const bend = (r() - .5)*.7, mx = x + Math.cos(a + bend)*len*.55, my = y + Math.sin(a + bend)*len*.55, nx = x + Math.cos(a)*len, ny = y + Math.sin(a)*len;
      g.strokeStyle = vcol; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, nx, ny); g.stroke();
      const f = (phase*1.4 + d*.21 + r()) % 1, q = 1 - f; g.fillStyle = bcol; g.beginPath(); g.arc(q*q*x + 2*q*f*mx + f*f*nx, q*q*y + 2*q*f*my + f*f*ny, w*.34, 0, TAU); g.fill();
      if (d < 4){ const sp = .3 + r()*.25; br(nx, ny, a - sp, len*.76, w*.7, d + 1); br(nx, ny, a + sp, len*.76, w*.7, d + 1); } };
    for (let b = 0; b < 6; b++){ const a0 = .55 + b/6*TAU; br(540 + Math.cos(a0)*200, 760 + Math.sin(a0)*200, a0, 190, 40, 0); } }, {blur: 7, alpha: .75});
  bigHeart(c, 540, 760, 2.3, t, {beat, frz: fz, glow: (1 - stop)*(.4 + .6*beat)});
  frostEdges(c, fz*.8, t, 9);
  ecg(c, 90, 1560, 900, t, f => (1 - stop) + stop*clamp((f - (t - 15.1)*1.3)*-8 + 1), {amp: 80});
  grain(c);
};

// 16.2–17.62 "So why doesn't it die?" Mauricio, the frozen frog out of focus behind him
S.wWhy = (c, t, lt, k, s, X, mp) => {
  snowDay(c, t, k, {hz: 1060, mid: false});
  layer(c, g => { wFrog(g, {x: 760, y: 1060, s: .8, t, frz: 1, lid: .4}); iceBlock(g, 800, 1100, 600, 340, t, .5, {seed: 2}); }, {blur: 7, alpha: .9});
  num(c, '?', 830, 560, 300, 'gold', tin(t, 16.6, .3), {rot: Math.sin(t*2)*.08});
  mauIn(c, 330, 900, 1.3, MP(mp, t));
  END(c, t, k, {n: 30});
};

// 17.62–22.36 "Its liver floods its body with sugar. The sugar keeps its cells from drying out and collapsing."
S.wSugar = (c, t, lt, k) => {
  const cut = seg(t, 19.6, 20.05);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#0E3354'], [1, '#05172A']]); c.fillRect(-300, -300, W + 600, H + 600);
  // soft golden bokeh drifting up behind the frog once the sugar flows
  const bk = seg(t, 18.0, 18.8)*(1 - cut*.6); if (bk > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const r = rng(17); for (let i = 0; i < 16; i++){ const bx = r()*W, by = (r()*H*1.2 - (t - 17.6)*(40 + r()*60)) % (H*1.2), rr = 30 + r()*70, gb = c.createRadialGradient(bx, by, 0, bx, by, rr); gb.addColorStop(0, `rgba(255,200,90,${.22*bk})`); gb.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = gb; c.fillRect(bx - rr, by - rr, rr*2, rr*2); } c.restore(); }
  // crash zoom into the liver on "sugar" (19.06), the sugar bursts out through the body, then a dive into the cells
  const FS = 2.0, FX = 420, FY = 1120, LXw = FX + LIVER[0]*FS, LYw = FY + LIVER[1]*FS, zu = clamp((t - 18.8)/.3);
  if (cut < 1){ const zb = t < 18.8 ? 1 + .08*seg(t, 17.62, 18.8) : 1.08 + 1.92*backOut(zu), z = (zb + .12*seg(t, 19.15, 19.6))*(1 + .9*cut*cut);
    c.save(); c.translate(W/2, H/2); c.rotate(-.05*Math.sin(zu*Math.PI)); c.translate(-W/2, -H/2); camera(c, lerp(540, LXw, easeOut(zu)), lerp(960, LYw, easeOut(zu)), z); c.globalAlpha = 1 - cut*.8;
    xFrog(c, {x: FX, y: FY, s: FS, t, ice: .67, liver: seg(t, 17.7, 18.1), sugar: seg(t, 18.05, 19.4), heart: .35, beat: 0, spk: Math.min(1, 1.5/z)});
    if (t > 19.0){ const r = rng(29), bu = clamp((t - 19.02)/.7); c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++){ const a = r()*TAU, d = easeOut(bu)*(60 + r()*240), x = LXw + Math.cos(a)*d, y = LYw + Math.sin(a)*d*.6, R = 2.5 + r()*3.5, al = (1 - bu)*.95;
        const g = c.createRadialGradient(x, y, 0, x, y, R*2.4); g.addColorStop(0, `rgba(255,232,140,${al})`); g.addColorStop(1, 'rgba(255,190,60,0)'); c.fillStyle = g; c.fillRect(x - R*2.4, y - R*2.4, R*4.8, R*4.8); }
      const fl = clamp(1 - (t - 19.02)/.5), gg = c.createRadialGradient(LXw, LYw, 0, LXw, LYw, 260); gg.addColorStop(0, `rgba(255,210,100,${.35*fl})`); gg.addColorStop(1, 'rgba(255,210,100,0)'); c.fillStyle = gg; c.fillRect(LXw - 260, LYw - 260, 520, 520); c.restore(); }
    c.restore(); }
  speedLines(c, 540, 960, .9*Math.sin(zu*Math.PI)*(t < 19.2 ? 1 : 0), 9);
  const fl2 = t > 19.0 ? clamp(1 - (t - 19.0)/.28) : 0; if (fl2 > 0){ c.fillStyle = `rgba(255,248,225,${.45*fl2})`; c.fillRect(0, 0, W, H); }
  if (cut > 0){ c.save(); c.globalAlpha = cut; camera(c, 540, 960, lerp(1.4, 1, easeOut(seg(t, 19.7, 20.4))));
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#123B5E'], [1, '#0A2440']]); c.fillRect(0, 0, W, H);
    // ice crystals growing between the cells
    c.strokeStyle = 'rgba(225,248,255,.9)'; c.lineWidth = 4; c.lineCap = 'round'; const r = rng(21);
    for (let i = 0; i < 22; i++){ const x = r()*W, y = 220 + r()*1500, gr = seg(t, 19.9 + r()*.6, 21.2); crystal(c, x, y, (26 + r()*40)*gr, r()*3); }
    const coll = seg(t, 20.95, 21.8);
    cell(c, 270, 820, 190, t, {grey: true, shrink: coll, seed: 2});
    cell(c, 760, 700, 220, t, {sugar: 1, seed: 5}); cell(c, 640, 1110, 170, t, {sugar: 1, seed: 8}); cell(c, 930, 1080, 120, t, {sugar: 1, seed: 11});
    if (coll > 0){ c.save(); c.globalAlpha *= coll; c.fillStyle = 'rgba(150,210,255,.8)'; for (let i = 0; i < 8; i++){ const a = i/8*TAU, d = 130 + coll*160; c.beginPath(); c.arc(270 + Math.cos(a)*d, 820 + Math.sin(a)*d, 9, 0, TAU); c.fill(); } c.restore(); }
    c.restore(); }
  END(c, t, k, {n: 14, big: false});
};

// 22.36–28.14 "In October, it freezes and thaws 10 to 15 times. Scientists think each round builds up more sugar."
S.wOct = (c, t, lt, k) => {
  const GY = 860, u = clamp((t - 22.36)/5.8), day = .5 + .5*Math.cos(u*TAU*1.5);
  sky(c, 0, H, GY, {cols: [[0, mix('#0B1E40', '#6FB2E0', day)], [1, mix('#2C4C70', '#E3F1F7', day)]], sunA: .3 + .6*day, sunX: lerp(200, 900, (u*1.5) % 1), sunY: 160 + 200*(1 - day)});
  layer(c, g => { for (let i = 0; i < 6; i++) birch(g, 80 + i*190, -100, GY + 20, 30, 500 + i); }, {blur: 4, alpha: .5 + .4*day});
  litter(c, t, GY, 250, 12);
  snowCap(c, t, GY - 10, 40 + 30*(1 - day));
  // freeze / thaw cycles: frost comes and goes, the count goes up
  const cyc = t < 23.15 ? 0 : t < 23.85 ? seg(t, 23.2, 23.6) : t < 24.1 ? 1 - seg(t, 23.88, 24.1) : .5 - .5*Math.cos((t - 24.1)*TAU*2.2);
  wFrog(c, {x: 430, y: GY + 250, s: 1.1, t, frz: cyc, lid: .5});
  leafCarpet(c, GY, GY + 250, 24, .3, t, .8);
  const n = t < 23.2 ? 0 : Math.round(lerp(1, 15, seg(t, 24.1, 25.3)));
  if (n > 0) num(c, '×' + n, 360, 360, 230, 'blue', tin(t, 23.2, .3), {a: 1 - seg(t, 26.0, 26.3)*.35});
  // the sugar level in its blood, a step up every round
  const sv = clamp((n/15)*.6 + seg(t, 26.1, 27.9)*.4), ty = 260, by = 760, x = 880;
  c.save(); c.fillStyle = 'rgba(255,255,255,.25)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 7; c.beginPath(); c.roundRect(x - 60, ty, 120, by - ty, 60); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(x - 60, ty, 120, by - ty, 60); c.clip(); const ly = lerp(by, ty + 20, sv); c.fillStyle = lg(c, 0, ly, 0, by, [[0, '#FFE58A'], [1, '#E3901A']]); c.fillRect(x - 70, ly, 140, by - ly + 10);
  c.globalCompositeOperation = 'lighter'; const r = rng(2); for (let i = 0; i < 18; i++){ const yy = ly + 20 + r()*(by - ly); if (yy > by - 10) continue; c.fillStyle = 'rgba(255,250,200,.6)'; c.beginPath(); c.arc(x - 40 + r()*80, yy, 4 + r()*5, 0, TAU); c.fill(); } c.restore();
  if (t > 26.1){ c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(x, ly, 0, x, ly, 220); gg.addColorStop(0, `rgba(255,210,90,${.45*seg(t, 26.1, 26.6)})`); gg.addColorStop(1, 'rgba(255,210,90,0)'); c.fillStyle = gg; c.fillRect(x - 230, ly - 230, 460, 460); c.restore(); }
  c.save(); c.translate(x, ty - 70); c.fillStyle = '#FFF6DE'; c.strokeStyle = 'rgba(200,150,60,.9)'; c.lineWidth = 4; for (const [dx, dy] of [[-30, 6], [14, -6], [40, 14]]){ c.beginPath(); c.roundRect(dx - 20, dy - 20, 40, 40, 6); c.fill(); c.stroke(); } c.restore();
  frostEdges(c, cyc*.7, t, 11);
  END(c, t, k, {n: 22, big: false});
};

// 28.14–33.1 "Wild frogs had about 10 times more sugar in their hearts than frogs frozen in a lab."
// two frogs of different colours nose to nose: a golden wild one in the snow, a green lab one on a bench.
// On "10" a crash zoom (3x in a third of a second) goes through their skin to their hearts: the wild heart
// floods with gold sugar, the lab one gets a trickle and frosts over.
const WILD = {s0:'#EDB062', s1:'#C9772E', s2:'#8A4A1C', belly:'#F6E6C4', mask:'#4A2414', band:'#7A3A14', eye0:'#FCE08A', eye1:'#D9962F', eye2:'#5E3410'};
const LABF = {s0:'#BFD9B2', s1:'#7FA884', s2:'#4A7258', belly:'#EEF5E8', mask:'#2C4A3C', band:'#4A6B58', eye0:'#EEE8B6', eye1:'#A89C58', eye2:'#45402A'};
const XWILD = {fill: 'rgba(66,32,8,.84)', edge: 'rgba(255,196,96,.95)', glow: 'rgba(255,170,60,.9)', core: '255,170,80'};
const XLAB = {fill: 'rgba(8,50,44,.84)', edge: 'rgba(130,255,205,.9)', glow: 'rgba(90,240,190,.9)', core: '90,220,180'};
const splitX = y => 600 - y/H*140;    // diagonal seam between the wild half and the lab half
function labRoom(c, t, gy){ // a clean lab: pale tiles, a freezer and glassware out of focus, a steel bench at gy
  c.fillStyle = lg(c, 0, -400, 0, gy, [[0, '#D3E4EC'], [1, '#F2F8FA']]); c.fillRect(-400, -400, W + 800, gy + 400);
  c.strokeStyle = 'rgba(140,175,190,.3)'; c.lineWidth = 3; c.beginPath(); for (let y = -400; y < gy; y += 96){ c.moveTo(-400, y); c.lineTo(W + 400, y); } for (let x = -400; x < W + 400; x += 96){ c.moveTo(x, -400); c.lineTo(x, gy); } c.stroke();
  layer(c, g => { g.fillStyle = '#FFFFFF'; g.strokeStyle = 'rgba(110,140,160,.7)'; g.lineWidth = 6; g.beginPath(); g.roundRect(790, 180, 330, 940, 18); g.fill(); g.stroke();
    g.fillStyle = '#AFC2CE'; g.beginPath(); g.roundRect(812, 520, 18, 240, 9); g.fill(); g.fillStyle = 'rgba(200,235,250,.8)'; g.beginPath(); g.roundRect(850, 210, 250, 90, 10); g.fill();
    for (const [x, h, col] of [[640, 160, '#7FD3C0'], [700, 110, '#9EC8F0'], [745, 140, '#F3B6C2']]){ g.fillStyle = col; g.globalAlpha = .55; g.fillRect(x - 18, gy - h*.5, 36, h*.5); g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.strokeRect(x - 20, gy - h, 40, h); } }, {blur: 6});
  labBench(c, gy);
}
function heartFlow(c, hx, hy, body, n, t, t0, rate, col){ // glowing sugar specks streaming from the body into the heart
  if (t < t0) return; const r = rng(n*7 + 3), on = clamp((t - t0)/.25); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const [bx, by] = body[i % body.length], ph = ((t - t0)*rate + i/n) % 1, e = ph*ph, wob = Math.sin(ph*Math.PI)*(r() - .5)*90;
    const x = lerp(bx, hx, e) + wob, y = lerp(by, hy, e) - Math.sin(ph*Math.PI)*30, R = (4 + r()*3.5)*(1 - ph*.5), a = on*Math.min(1, ph*6)*(1 - Math.max(0, ph - .85)/.15);
    const g = c.createRadialGradient(x, y, 0, x, y, R*2.6); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - R*2.6, y - R*2.6, R*5.2, R*5.2); }
  c.restore();
}
function speedLines(c, cx, cy, a, seed = 3){ if (a <= 0) return; const r = rng(seed); c.save(); c.globalAlpha = a; c.lineCap = 'round';
  for (let i = 0; i < 54; i++){ const ang = r()*TAU, r0 = 240 + r()*260, r1 = r0 + 320 + r()*560; c.strokeStyle = i % 3 ? 'rgba(255,255,255,.85)' : 'rgba(255,214,120,.8)'; c.lineWidth = 3 + r()*8;
    c.beginPath(); c.moveTo(cx + Math.cos(ang)*r0, cy + Math.sin(ang)*r0); c.lineTo(cx + Math.cos(ang)*r1, cy + Math.sin(ang)*r1); c.stroke(); } c.restore(); }
S.wTen = (c, t, lt, k) => {
  const FY = 1150, FS = .8, WX = 330, LX = 750, HY = FY + HEART[1]*FS, WH = WX + HEART[0]*FS, LH = LX - HEART[0]*FS;
  // camera: still, then the crash zoom lands on "10" (29.42), then a slow drift toward the lab heart
  const u = clamp((t - 29.1)/.32), zc = t < 29.1 ? 1.35 + .05*seg(t, 28.14, 29.1) : 1.4 + 1.7*backOut(u), z = zc + .14*seg(t, 29.6, 33.1);
  const cx = 540 + 40*seg(t, 31.5, 32.3), cy = lerp(1000, HY - 10, easeOut(u)), roll = .05*Math.sin(u*Math.PI)*(t < 29.5 ? 1 : 0);
  c.save(); c.translate(W/2, H/2); c.rotate(roll); c.translate(-W/2, -H/2); camera(c, cx, cy, z);
  // the two halves: snowy forest (wild) and lab (frozen in a lab)
  const half = (left, draw) => { c.save(); c.beginPath(); if (left){ c.moveTo(-500, -500); c.lineTo(splitX(-500), -500); c.lineTo(splitX(H + 500), H + 500); c.lineTo(-500, H + 500); } else { c.moveTo(splitX(-500), -500); c.lineTo(W + 500, -500); c.lineTo(W + 500, H + 500); c.lineTo(splitX(H + 500), H + 500); } c.closePath(); c.clip(); draw(); c.restore(); };
  half(true, () => snowDay(c, t, 0, {hz: FY - 90, mid: false}));
  half(false, () => labRoom(c, t, FY));
  c.save(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.shadowColor = 'rgba(255,255,255,.9)'; c.shadowBlur = 16; c.lineWidth = 10; c.beginPath(); c.moveTo(splitX(-500), -500); c.lineTo(splitX(H + 500), H + 500); c.stroke(); c.restore();
  // x-ray vision: the world goes dark so the glowing bodies and hearts stand out
  const xd = seg(t, 29.1, 29.4); if (xd > 0){ c.fillStyle = `rgba(5,16,32,${.74*xd})`; c.fillRect(-500, -500, W + 1000, H + 1000); }
  // lab half frosts over on "frozen in a lab"
  const lf = seg(t, 31.6, 32.4); if (lf > 0) half(false, () => { c.fillStyle = `rgba(120,190,240,${.22*lf})`; c.fillRect(-500, -500, W + 1000, H + 1000); });
  // the frogs hop in from the sides and meet nose to nose, then the skin turns to x-ray during the zoom
  const hp = clamp((t - 28.14)/.5), arc = Math.sin(hp*Math.PI), xa = seg(t, 29.12, 29.4);
  const wx = lerp(-160, WX, easeOut(hp)), lx = lerp(1240, LX, easeOut(hp)), fy = FY - arc*130, blink = Math.sin(t*2.1 + 1) > .985 ? .85 : 0;
  if (xa < 1){ wFrog(c, {x: wx, y: fy, s: FS, t, pal: WILD, hop: arc*.7, rot: -.15*arc, lid: blink, alpha: 1 - xa});
    wFrog(c, {x: lx, y: fy, s: FS, t, pal: LABF, flip: true, hop: arc*.7, rot: .15*arc, lid: blink, alpha: 1 - xa}); }
  if (xa > 0){ xFrog(c, {x: WX, y: FY, s: FS, t, ice: .35, tint: XWILD, alpha: xa, liver: .6 + .4*Math.sin(t*5), heart: 0});
    xFrog(c, {x: LX, y: FY, s: FS, t, flip: true, ice: .35 + .4*lf, tint: XLAB, alpha: xa, liver: .15, heart: 0}); }
  // hearts glowing through the skin just before the zoom, then big hearts once inside
  const pre = seg(t, 28.7, 29.05)*(1 - xa); if (pre > 0){ c.save(); c.globalCompositeOperation = 'lighter'; for (const hx of [WH, LH]){ const R = 60 + 14*Math.sin(t*7.5), g = c.createRadialGradient(hx, HY, 0, hx, HY, R); g.addColorStop(0, `rgba(255,80,70,${.8*pre})`); g.addColorStop(1, 'rgba(255,80,70,0)'); c.fillStyle = g; c.fillRect(hx - R, HY - R, R*2, R*2); } c.restore(); }
  if (xa > 0){ const hs = lerp(.1, .26, easeOut(clamp((t - 29.15)/.3))), bw = Math.max(0, Math.sin(t*7.2)), bl = Math.max(0, Math.sin(t*7.2 + 1.3)), wf = .95*seg(t, 29.45, 30.9);
    const gold = c.createRadialGradient(WH, HY, 0, WH, HY, 150); gold.addColorStop(0, `rgba(255,200,80,${.28*wf})`); gold.addColorStop(1, 'rgba(255,200,80,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gold; c.fillRect(WH - 150, HY - 150, 300, 300); c.restore();
    c.save(); c.globalAlpha *= xa; bigHeart(c, WH, HY, hs, t, {beat: bw, fill: wf, glow: .3 + .4*bw}); bigHeart(c, LH, HY, hs, t, {beat: bl*.6, fill: .1*seg(t, 31.3, 31.9), frz: .5*lf, glow: .2*bl*(1 - lf)}); c.restore();
    const bodyW = frostPts().map(([x, y]) => [WX + x*FS, FY + y*FS]), bodyL = frostPts().map(([x, y]) => [LX - x*FS, FY + y*FS]);
    heartFlow(c, WH, HY, bodyW, 52, t, 29.45, .9, '255,214,110'); heartFlow(c, LH, HY, bodyL, 7, t, 29.6, .9, '255,214,110');
    if (lf > 0){ c.save(); c.strokeStyle = `rgba(240,250,255,${.9*lf})`; c.lineWidth = 2.4; c.lineCap = 'round'; const r = rng(41); for (let i = 0; i < 18; i++){ const a = r()*TAU, d = 50 + r()*70, gr = seg(t, 31.6 + r()*.4, 32.6); crystal(c, LH + Math.cos(a)*d, HY + Math.sin(a)*d, (6 + r()*9)*gr, r()*3); } c.restore(); } }
  c.restore();
  // screen space: speed lines and a flash on the zoom, the numbers
  speedLines(c, 540, 980, .9*Math.sin(u*Math.PI)*(t < 29.5 ? 1 : 0), 5);
  const fl = t > 29.38 ? clamp(1 - (t - 29.38)/.28) : 0; if (fl > 0){ c.fillStyle = `rgba(255,250,235,${.6*fl})`; c.fillRect(0, 0, W, H); }
  num(c, '×10', 230, 580, 230, 'gold', tin(t, 29.42, .3), {rot: -.04});
  num(c, '×1', 860, 580, 170, 'blue', tin(t, 31.36, .3), {rot: .04});
  END(c, t, k, {n: 16, big: false});
};

// 33.1–38.08 "Frogs from Ohio handle about minus six Celsius. Alaskan ones, below minus 16."
S.wOhio = (c, t, lt, k) => {
  // camera keyframes: a punch on the cut, Ohio's thermometer on "minus six", Alaska's on "minus 16"
  const KF = [[33.10, 540, 960, 1.25], [33.45, 540, 960, 1.0], [34.30, 540, 960, 1.0], [34.62, 400, 760, 1.12], [35.60, 400, 760, 1.12], [35.95, 690, 760, 1.12], [36.85, 690, 760, 1.12], [37.15, 690, 760, 1.18]];
  let cam = KF[0].slice(1); for (let i = 1; i < KF.length; i++){ const [ta, ...A] = KF[i - 1], [tb, ...B] = KF[i]; if (t >= ta) cam = A.map((v, j) => lerp(v, B[j], ease((t - ta)/(tb - ta)))); }
  c.save(); camera(c, cam[0], cam[1], cam[2]);
  // left: a mild forest (Ohio); right: Alaskan snow
  c.save(); c.beginPath(); c.rect(-400, -400, 940, H + 800); c.clip(); c.save(); c.translate(-270, 0); autumnDay(c, t, 0, {hz: 1060, mid: false}); c.restore(); c.restore();
  c.save(); c.beginPath(); c.rect(540, -400, 940, H + 800); c.clip(); c.save(); c.translate(270, 0); snowDay(c, t, 0, {hz: 1060, mid: false}); c.restore(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(534, -400, 12, H + 800);
  // mercury: top of the tube = +10 °C, bottom = -20 °C
  const lv = v => (v + 20)/30;
  const left = lerp(lv(8), lv(-6), seg(t, 33.7, 34.6)), right = lerp(lv(8), lerp(lv(-6), lv(-16), seg(t, 36.5, 37.3)), seg(t, 33.7, 34.6));
  thermo(c, 270, 250, 760, left, t, {cold: left < lv(0)}); thermo(c, 810, 250, 760, right, t, {cold: right < lv(0)});
  // the Ohio frog's limit: a red line that pulses when the mercury reaches it, and snaps on the Alaskan side
  const lim = lerp(760, 260, lv(-6)), pz = t > 34.5 ? Math.max(0, 1 - (t - 34.56)/.4) : 0, brk = 36.62;
  if (t > 34.5){ c.save(); c.globalAlpha = tin(t, 34.5, .3); c.strokeStyle = '#E8473A'; c.lineWidth = 10 + 10*pz; c.setLineDash([22, 14]); c.beginPath(); c.moveTo(150, lim); c.lineTo(t < brk ? 980 : 700, lim); c.stroke();
    if (t >= brk){ c.globalAlpha *= clamp(1 - (t - brk)/.5); c.beginPath(); c.moveTo(740, lim + (t - brk)*260); c.lineTo(980, lim + (t - brk)*420); c.stroke(); } c.restore(); }
  shards(c, 810, lim, brk, t, 16, {size: 22, v: 650, life: .9, seed: 12});
  num(c, '−6°C', 270, 140, 140, 'blue', tin(t, 34.5, .3));
  num(c, '−16°C', 810, 140, 140, 'blue', tin(t, 37.0, .3));
  // the frogs: bigger, frost spreading over them as it gets colder
  wFrog(c, {x: 250, y: 1180, s: .9, t, frz: seg(t, 34.0, 34.8)*.6, lid: .3 + (Math.sin(t*2.3) > .98 ? .6 : 0)});
  wFrog(c, {x: 790, y: 1180, s: .9, t, frz: seg(t, 34.0, 37.3)*.9, lid: .3 + (Math.sin(t*1.9 + 2) > .98 ? .6 : 0)});
  c.restore();
  END(c, t, k, {n: 20, big: false});
};

// 38.08–41.74 "Then it stays frozen all winter, months with no heartbeat." night after night under the aurora
S.wWinter = (c, t, lt, k) => {
  const GY = 860, u = clamp((t - 38.08)/3.66);
  auroraSky(c, t, GY);
  // the moon crossing the sky again and again: months go by
  const mp = (u*3) % 1; c.save(); c.globalCompositeOperation = 'lighter'; const mx = lerp(-80, W + 80, mp), my = 380 - Math.sin(mp*Math.PI)*200; const g = c.createRadialGradient(mx, my, 0, mx, my, 160); g.addColorStop(0, 'rgba(240,245,255,.9)'); g.addColorStop(.25, 'rgba(240,245,255,.5)'); g.addColorStop(1, 'rgba(240,245,255,0)'); c.fillStyle = g; c.fillRect(mx - 170, my - 170, 340, 340); c.restore();
  c.fillStyle = '#F4F8FF'; c.beginPath(); c.arc(mx, my, 44, 0, TAU); c.fill();
  layer(c, g2 => { for (let i = 0; i < 6; i++) birch(g2, 90 + i*190, 160, GY - 100, 30, 600 + i); }, {blur: 4, alpha: .45});
  litter(c, t, GY, 250, 19);
  snowCap(c, t, GY - 10, lerp(140, 300, u));
  c.save(); c.fillStyle = 'rgba(10,25,60,.35)'; c.fillRect(0, GY - 10, W, H); c.restore();
  wFrog(c, {x: 480, y: GY + 250, s: 1.1, t, frz: .85, lid: .55});
  leafCarpet(c, GY, GY + 250, 25, .3, t, .7);
  ecg(c, 90, 1560, 900, t, 0, {amp: 80});
  snowfall(c, t, 70, 66, {size: 4, speed: 140});
  grain(c);
};

// 41.74–44.06 "In spring, it thaws from the inside out." sunrise, snow melting, warmth spreading from its core
S.wSpring = (c, t, lt, k) => {
  const GY = 860, sun = seg(t, 41.74, 43.0);
  sky(c, 0, H, GY, {cols: [[0, mix('#24456E', '#79B8E2', sun)], [1, mix('#E7A57A', '#F1F8FB', sun)]], sunX: 860, sunY: lerp(820, 260, sun), sunA: .95});
  layer(c, g => { for (let i = 0; i < 6; i++) birch(g, 90 + i*190, 160, GY - 100, 30, 600 + i); }, {blur: 4, alpha: .6});
  litter(c, t, GY, 250, 19);
  const sn = lerp(300, 30, seg(t, 41.9, 43.9)); snowCap(c, t, GY - 10, sn);
  // drips
  c.fillStyle = 'rgba(170,220,250,.9)'; const r = rng(31); for (let i = 0; i < 14; i++){ const x = 60 + r()*960, ph = r(), yy = GY - 10 + (((t - 41.74)*1.2 + ph) % 1)*120; c.beginPath(); c.ellipse(x, yy, 6, 10, 0, 0, TAU); c.fill(); }
  const th = seg(t, 42.4, 43.9);
  xFrog(c, {x: 470, y: GY + 250, s: 1.15, t, ice: .67, thaw: th, heart: th*.6, liver: .2});
  END(c, t, k, {n: 0, big: false});
};

// 44.06–47.88 "First the heart beats, then the brain wakes up, then the legs move."
S.wWake = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#123E63'], [1, '#081C30']]); c.fillRect(-300, -300, W + 600, H + 600);
  const g = c.createRadialGradient(W*.9, 0, 10, W*.9, 0, 1400); g.addColorStop(0, `rgba(${WARM},.35)`); g.addColorStop(1, `rgba(${WARM},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const hb = seg(t, 44.45, 44.75), br = seg(t, 45.6, 45.95), lg2 = seg(t, 46.95, 47.2), col = seg(t, 47.25, 47.85);
  const beat = hb*Math.max(0, Math.sin((t - 44.5)*7.5));
  const kick = lg2*Math.max(0, Math.sin((t - 46.95)*9))*(1 - col);
  if (col < 1) xFrog(c, {x: 450, y: 1080, s: 1.35, t, ice: .67, thaw: 1, heart: hb, beat, brain: br + .3*br*Math.sin(t*9), hop: kick*.45, alpha: 1 - col});
  if (col > 0) wFrog(c, {x: 450 + col*60, y: 1080 - Math.sin(col*Math.PI)*160, s: 1.35, t, hop: Math.sin(col*Math.PI)*.8, rot: -.2*Math.sin(col*Math.PI), alpha: col});
  // the brain lighting up: little sparks
  if (br > 0 && col < 1){ c.save(); c.globalCompositeOperation = 'lighter'; const bx = 450 + BRAIN[0]*1.35, by = 1080 + BRAIN[1]*1.35; for (let i = 0; i < 10; i++){ const a = i/10*TAU + t*2, d = 50 + 30*Math.sin(t*6 + i); c.fillStyle = `rgba(255,210,240,${.7*br})`; c.beginPath(); c.arc(bx + Math.cos(a)*d, by + Math.sin(a)*d*.6, 5, 0, TAU); c.fill(); } c.restore(); }
  ecg(c, 90, 1560, 900, t, f => hb*clamp((t - 44.45)*1.6 - f*1.2 + .2), {amp: 80});
  grain(c);
};

// 47.88–50.94 "And scientists still don't know exactly what restarts its heart."
S.wMystery = (c, t, lt, k, s, X, mp) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#123E63'], [1, '#071A2C']]); c.fillRect(-300, -300, W + 600, H + 600);
  const hb = Math.max(0, Math.sin(t*7.5));
  bigHeart(c, 790, 640, 1.25, t, {beat: hb, glow: .5 + .5*hb});
  // a spark jumping into it, again and again
  const sp = ((t - 47.88)*1.4) % 1; if (sp < .35){ c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,240,170,.95)'; c.shadowColor = 'rgba(255,220,120,1)'; c.shadowBlur = 20; c.lineWidth = 7; const r = rng(Math.floor((t - 47.88)*1.4) + 3);
    const pts = [[960, 250]]; let x = 960, y = 250; for (let i = 0; i < 6; i++){ x -= 20 + r()*20; y += 50 + r()*20; x += (r() - .5)*60; pts.push([x, y]); }
    const path = () => { c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); };
    c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = 'rgba(255,200,90,.45)'; path(); c.stroke(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,235,1)'; path(); c.stroke();
    const fl = 1 - sp/.35, fg = c.createRadialGradient(x, y, 0, x, y, 190); fg.addColorStop(0, `rgba(255,235,170,${.8*fl})`); fg.addColorStop(1, 'rgba(255,235,170,0)'); c.shadowBlur = 0; c.fillStyle = fg; c.fillRect(x - 190, y - 190, 380, 380); c.restore(); }
  num(c, '?', 860, 300, 260, 'gold', tin(t, 48.85, .3), {rot: Math.sin(t*2)*.08});
  mauIn(c, 300, 900, 1.25, MP(mp, t), {night: true});
  grain(c);
};

// 50.94–53.48 "Researchers study it, hoping to store human organs longer."
S.wOrgans = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#F1F7FA'], [1, '#C9DCE7']]); c.fillRect(-300, -300, W + 600, H + 600);
  const g = c.createRadialGradient(W*.85, 80, 10, W*.85, 80, 1300); g.addColorStop(0, `rgba(${WARM},.55)`); g.addColorStop(1, `rgba(${WARM},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // soft hospital-lab shapes behind
  layer(c, g2 => { g2.fillStyle = '#B9CEDB'; g2.fillRect(60, 300, 300, 520); g2.fillRect(760, 260, 260, 600); g2.fillStyle = '#E8F2F7'; for (let i = 0; i < 4; i++) g2.fillRect(90, 340 + i*120, 240, 70); }, {blur: 8, alpha: .8});
  labBench(c, 1150);
  cooler(c, 560, 1150, .95, t, 1);
  const hy = 1150 - 300*.95 - 60 + Math.sin(t*2)*4; bigHeart(c, 520, hy, .55, t, {frz: .15, beat: 0});
  const r = rng(3); for (let i = 0; i < 6; i++){ const ix = 360 + r()*330, iy = hy + 70 + r()*30; c.fillStyle = 'rgba(230,248,255,.95)'; c.strokeStyle = 'rgba(140,200,230,.9)'; c.lineWidth = 3; c.beginPath(); c.roundRect(ix - 30, iy - 26, 60, 52, 9); c.fill(); c.stroke(); }
  wFrog(c, {x: 860, y: 1150 - 300*.95 + 4, s: .55, t, lid: .2, lookX: -1, flip: true});
  // cold mist from the box
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++){ const u = ((t*.5 + i/8) % 1), x = 420 + i*40 + Math.sin(t + i)*20, y = hy - u*260; const gg = c.createRadialGradient(x, y, 0, x, y, 90); gg.addColorStop(0, `rgba(230,245,255,${.22*(1 - u)})`); gg.addColorStop(1, 'rgba(230,245,255,0)'); c.fillStyle = gg; c.fillRect(x - 90, y - 90, 180, 180); } c.restore();
  grain(c);
};

// 53.48–55.0 "If you could freeze yourself all winter, would you?" Mauricio, ice climbing up around him
S.wAsk = (c, t, lt, k, s, X, mp) => {
  snowDay(c, t, k, {hz: 1060, mid: false});
  mauIn(c, 540, 930, 1.35, MP(mp, t));
  const ih = 560*seg(t, 53.85, 54.8); if (ih > 4) iceBlock(c, 540, 1560, 900, ih + 120, t, 0, {seed: 4});
  frostEdges(c, seg(t, 53.9, 54.8)*.6, t, 13);
  END(c, t, k, {n: 36});
};


// ------------------------------------------------------------ thumbnail (HB mould, REFERENCIA_HB.md):
// a full comic scene in teal tones, one comic animal with a half-lidded "seen it all" look, a huge yellow claim
// edge to edge on top ("FROZEN FROG")
function thumbText(c, txt, x, y, size, col, rot = 0, maxW = 1010){
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const sx = .74; const w = c.measureText(txt).width*sx; if (w > maxW) size *= maxW/w; c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.scale(sx, 1);
  c.lineJoin = 'round'; c.miterLimit = 2;
  c.strokeStyle = '#000'; c.lineWidth = size*.2; c.strokeText(txt, 0, size*.05); c.fillStyle = '#000'; c.fillText(txt, 0, size*.07);
  c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0);
  c.fillStyle = 'rgba(255,255,255,.28)'; c.save(); c.beginPath(); c.rect(-W, -size*.6, W*2, size*.34); c.clip(); c.fillText(txt, 0, 0); c.restore(); c.restore();
}
function sticker(c, draw, r = 10, shadow = true){ // draw off-screen, stamp a thick black silhouette around it, then the drawing
  const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d'); draw(q);
  const sil = document.createElement('canvas'); sil.width = W; sil.height = H; const z = sil.getContext('2d'); z.drawImage(o, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#000'; z.fillRect(0, 0, W, H);
  c.save(); if (shadow){ c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.shadowOffsetX = 16; c.shadowOffsetY = 18; }
  for (let i = 0; i < 24; i++){ const a = i/24*TAU; c.drawImage(sil, Math.cos(a)*r, Math.sin(a)*r); } c.restore();
  c.drawImage(o, 0, 0);
}
function hatch(c, x0, y0, x1, y1, gap = 16, col = 'rgba(0,0,0,.18)', w = 3){ c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0 - (y1 - y0); x < x1; x += gap){ c.moveTo(x, y1); c.lineTo(x + (y1 - y0), y0); } c.stroke(); c.restore(); }
S.wThumb = (c) => { const t = 2;
  // teal winter sky, comic light shafts, far mountains
  c.fillStyle = lg(c, 0, 0, 0, 1100, [[0, '#1C7F86'], [.55, '#38A6A2'], [1, '#8FD6CC']]); c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(220,255,245,.1)'; [[200, 120], [520, 90], [820, 150]].forEach(([x, w]) => { c.beginPath(); c.moveTo(x + 300, 0); c.lineTo(x + 300 + w, 0); c.lineTo(x - 200 + w*2, 1200); c.lineTo(x - 260, 1200); c.closePath(); c.fill(); });
  { const pts = [], r = rng(3); for (let x = -100; x <= W + 100; x += 150) pts.push([x, 820 - 120*(.3 + r()*.7)]);
    const mp = () => { c.beginPath(); c.moveTo(-120, 1000); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(W + 120, 1000); c.closePath(); };
    mp(); c.fillStyle = lg(c, 0, 680, 0, 900, [[0, '#BFE8E2'], [1, '#7CC2BC']]); c.fill(); c.save(); mp(); c.clip(); hatch(c, 0, 700, W, 900, 18, 'rgba(0,60,70,.18)'); c.restore();
    c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = 7; mp(); c.stroke(); }
  // black spruces with snow, inked
  sticker(c, q => { for (const [x, h, w, sd] of [[60, 560, 150, 1], [230, 420, 110, 2], [880, 470, 120, 3], [1040, 600, 160, 4]]) spruce(q, x, 980, h, w, sd); }, 6, false);
  // snowy ground with a teal shade and ink hatching
  const gp = () => { c.beginPath(); c.moveTo(-20, 980); c.quadraticCurveTo(300, 930, 560, 965); c.quadraticCurveTo(820, 1000, W + 20, 950); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.closePath(); };
  gp(); c.fillStyle = lg(c, 0, 940, 0, H, [[0, '#F4FCFC'], [.5, '#CDEDEB'], [1, '#86C6C4']]); c.fill();
  c.save(); gp(); c.clip(); c.fillStyle = 'rgba(40,130,140,.22)'; [[220, 1500, 420, 50], [800, 1720, 380, 46], [300, 1830, 300, 34]].forEach(([x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }); hatch(c, 0, 1600, W, H, 20, 'rgba(0,70,80,.14)'); c.restore();
  gp(); c.strokeStyle = '#000'; c.lineWidth = 7; c.stroke();
  // falling snow
  { const q = rng(8); for (let i = 0; i < 46; i++){ const x = q()*W, y = 560 + q()*1300, rr = 3 + q()*6; c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); } }
  // the frog: big comic sticker, half-frozen, heavy-lidded "seen it all" eye, inside its ice block
  const FX = 470, FY = 1540, FS = 1.85;
  sticker(c, q => { TOON = 7; try { wFrog(q, {x: FX, y: FY, s: FS, t, frz: .4, lid: .44, eyeBig: 1.45, noShadow: true}); } finally { TOON = 0; } }, 11);
  iceBlock(c, 540, 1600, 1010, 640, t, .38, {seed: 6, cseed: 4, a: .3});
  c.save(); c.lineJoin = 'round'; c.strokeStyle = '#000'; c.lineWidth = 9; c.beginPath(); c.roundRect(35, 960, 1010, 640, 30); c.stroke(); c.restore();
  c.save(); c.filter = 'saturate(1.3) contrast(1.08)'; c.drawImage(c.canvas, 0, 0); c.restore();
  thumbText(c, 'FROZEN', 540, 205, 340, GOLDC, -.02);
  thumbText(c, 'FROG', 540, 500, 340, GOLDC, .015);
  grain(c);
};

Object.assign(ANI.scenes, S);
window.WFROG = {wFrog, xFrog, snowDay};
})();
