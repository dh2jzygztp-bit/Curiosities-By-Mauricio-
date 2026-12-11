'use strict';
// =====================================================================
//  KOI — shared helpers copied from ../rabbits-australia/base.js (goldfish pattern): drawing primitives, parallax camera
//  (with the Shorts safe zone), Comandante graphics (P.cbanner, P.tag, P.impact...) and the Mauricio / guest wrappers
//  (S.mF, S.mB, S.g). Mauricio is drawn with the TOON rig (mauricio-tall.js) here.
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
// YouTube Shorts SAFE ZONE: the player covers the top ~190 px and everything below ~1500 px (title / channel / subscribe),
// and the like / comment / share buttons sit at x > 950. So every world camera is pulled back a little (z) and tilted down (y):
// faces, feet and the action end up between y 250 and y 1480, and the captions (capY ~1250) sit on the ground, under the chins.
NP.SAFE = {z:.9, y:110};
NP.camAt = function(keys, lt){
  keys = keys || [[0, 0, 0, 1, 0]];
  let i = 0; while (i < keys.length - 1 && lt >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const k = b === a ? 0 : ease(prog(lt, a[0], b[0]));
  return {x:lerp(a[1], b[1], k), y:lerp(a[2], b[2], k) + NP.SAFE.y, z:lerp(a[3] ?? 1, b[3] ?? 1, k)*NP.SAFE.z, r:lerp(a[4] || 0, b[4] || 0, k)};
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

})();
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, fitSize, glow, burst, stamp} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade} = NP;
const P = NP.P = {};

// ---------------------------------------------------------------- Comandante graphics
// cream banner with red caps (the channel's signature title box)
P.cbanner = function(c, s, x, y, k, o = {}){
  if (k <= 0) return;
  const size = o.size || 110; c.save(); c.font = `400 ${size}px ${FONT_T}`; const w = Math.min(o.maxW || 980, c.measureText(s).width + 90), h = size*1.32;
  const sz = fitSize(c, s, size, w - 70, FONT_T, 400);
  c.translate(x, y); c.rotate(o.rot ?? -.025); const sc = lerp(.3, 1, easeBack(clamp(k))); c.scale(sc, sc);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-w/2 + 10, -h/2 + 14, w, h, 22); c.fill();
  c.fillStyle = o.bg || '#FFF4D6'; c.strokeStyle = OL; c.lineWidth = 11; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 22); c.fill(); c.stroke();
  text(c, s, 0, size*.05, sz, {font:FONT_T, weight:400, color:o.color || '#D7261E', ls:2});
  if (o.sub) text(c, o.sub, 0, h/2 + 44, 46, {color:'#FFFFFF', stroke:OL, strokeW:12});
  c.restore();
};
// red tag on a string ("AGE 10")
P.tag = function(c, s, x, y, k, o = {}){
  if (k <= 0) return; const size = o.size || 64;
  c.save(); c.translate(x, y); c.rotate((o.rot ?? .08) + Math.sin((o.t || 0)*3)*.04); c.scale(easeBack(clamp(k)), easeBack(clamp(k)));
  c.font = `400 ${size}px ${FONT_T}`; const w = c.measureText(s).width + 60, h = size*1.3;
  if (o.to){ line(c, [[0, 0], [o.to[0] - x, o.to[1] - y]], 5); }
  c.fillStyle = o.color || '#E03131'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 14); c.fill(); c.stroke(); dot(c, -w/2 + 20, 0, 8, '#FFF4D6', 4);
  text(c, s, 10, size*.05, size, {font:FONT_T, weight:400, color:'#FFFFFF'}); c.restore();
};
// "PAIN" dial
P.gauge = function(c, x, y, s, v, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -230, -230, 460, 300, '#FFF4D6', 10, 30);
  const segs = ['#2FB344', '#94D82D', '#FFD43B', '#FF922B', '#E03131'];
  segs.forEach((col, i) => { const a0 = Math.PI + i*Math.PI/5, a1 = a0 + Math.PI/5; c.beginPath(); c.arc(0, 20, 180, a0, a1); c.arc(0, 20, 110, a1, a0, true); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); });
  const a = Math.PI + clamp(v)*Math.PI + Math.sin(t*30)*(o.jitter || 0);
  line(c, [[0, 20], [Math.cos(a)*160, 20 + Math.sin(a)*160]], 16); line(c, [[0, 20], [Math.cos(a)*156, 20 + Math.sin(a)*156]], 8, '#C92A2A'); dot(c, 0, 20, 22, OL, 0);
  text(c, o.label || 'PAIN', 0, -140, 60, {font:FONT_T, weight:400, color:OL});
  c.restore();
};
// paper file card with a red header (Comandante "ficha")
P.fileCard = function(c, x, y, k, t, o = {}){
  if (k <= 0) return; const w = 760, h = 760;
  c.save(); c.translate(x, y + (1 - easeOut(k))*600); c.rotate(-.03 + (1 - k)*.2);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-w/2 + 16, -h/2 + 22, w, h, 26); c.fill();
  box(c, -w/2, -h/2, w, h, '#FFFDF5', 10, 26);
  c.save(); c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 26); c.clip(); c.fillStyle = '#D7261E'; c.fillRect(-w/2, -h/2, w, 120); c.restore(); line(c, [[-w/2, -h/2 + 120], [w/2, -h/2 + 120]], 10);
  text(c, o.title || 'MEDICAL FILE', 0, -h/2 + 64, 70, {font:FONT_T, weight:400, color:'#FFFFFF'});
  // photo
  box(c, -w/2 + 40, -h/2 + 160, 220, 240, o.photoBg || '#DDEFF5', 8, 10); c.save(); c.beginPath(); c.rect(-w/2 + 40, -h/2 + 160, 220, 240); c.clip(); if (o.photo) o.photo(c, -w/2 + 150, -h/2 + 280, t); else CAST.ball(c, 'boy', -w/2 + 150, -h/2 + 640, .78, {t, expr:o.expr || 'happy', noShadow:true}); c.restore();
  for (let i = 0; i < 3; i++) line(c, [[-w/2 + 300, -h/2 + 190 + i*60], [w/2 - 40 - (i % 2)*80, -h/2 + 190 + i*60]], 10, '#CED4DA');
  text(c, o.name || 'CIPA', -w/2 + 300, -h/2 + 370, 72, {font:FONT_T, weight:400, color:OL, align:'left'});
  (o.rows || []).forEach(([label, ok, at], i) => { const ky = -h/2 + 470 + i*96, kk = pop(t, at ?? 0, .25);
    text(c, label, -w/2 + 60, ky, 62, {font:FONT_T, weight:400, color:OL, align:'left', alpha:clamp(kk*2)});
    if (kk > 0){ c.save(); c.translate(w/2 - 110, ky); c.scale(kk*.42, kk*.42); FX.icon(c, ok ? 'check' : 'cross', 0, 0, 1); c.restore(); } });
  c.restore();
};
// comic "BONK" impact
P.impact = function(c, x, y, k, word = 'BONK!', o = {}){
  if (k <= 0 || k >= 1) return; const s = easeBack(prog(k, 0, .35))*(1 - prog(k, .8, 1)*.3);
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.12); c.scale(s, s); burst(c, 0, 0, o.r || 170, {color:o.color || '#FFE14D', spikes:12, seed:o.seed || 4});
  text(c, word, 0, 6, o.size || 80, {font:FONT_T, weight:400, color:o.ink || '#E03131', stroke:OL, strokeW:12}); c.restore();
};
P.stars = function(c, x, y, r, t, n = 4){ for (let i = 0; i < n; i++){ const a = t*5 + i*TAU/n; c.save(); c.fillStyle = '#FFE14D'; c.strokeStyle = OL; c.lineWidth = 5; MAU.star(c, x + Math.cos(a)*r, y + Math.sin(a)*r*.35, 22, 9, 5); c.fill(); c.stroke(); c.restore(); } };
P.motion = function(c, x, y, ang, n, len, col = OL){ c.save(); c.translate(x, y); c.rotate(ang); for (let i = 0; i < n; i++) line(c, [[-len/2 + (i % 2)*20, (i - (n - 1)/2)*26], [len/2, (i - (n - 1)/2)*26]], 7, col); c.restore(); };
P.qmarks = function(c, x, y, t, n = 3){ for (let i = 0; i < n; i++){ const a = -1.2 + i*1.2, r = 150 + Math.sin(t*4 + i)*10; text(c, '?', x + Math.cos(a)*r, y - 100 + Math.sin(a)*r*.5 - Math.abs(Math.sin(t*5 + i))*20, 90, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:14, rot:a*.2}); } };
})();
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, beatAt, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, P} = NP;
const S = NP.S = {};

// ---------------------------------------------------------------- shared helpers
// full-body arm presets (shoulder angle, elbow bend, glove)
// guests (CAST.ball) use the classic arm table (shoulder angle, elbow bend, glove); Mauricio (toon rig) uses MAU.TALL_ARMS
const ARM = Object.assign({}, MAU.ARMS, {clap:[.95, -1.75, 'open'], hold:[.6, -1.45, 'fist'], beg:[1.0, -1.2, 'open'], hug:[1.3, -1.75, 'open'], out:[1.57, 0, 'open'],
  fan:[1.0, -2.3, 'open'], flail:[2.6, .6, 'open'], low:[.45, .35, 'open'], tickle:[1.75, -.35, 'fist'], give:[1.35, -.4, 'fist'], cheerL:[2.8, .2, 'fist'], bow:[.3, -.2, 'open']});
const armOf = a => typeof a === 'string' ? (ARM[a] || ARM.down) : a;
const mixA = (a, b, k) => { a = armOf(a); b = armOf(b); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < .5 ? a[2] : b[2]]; };
const TARM = Object.assign({}, MAU.TALL_ARMS, {fan:[1.0, -2.3, 'open'], flail:[2.6, .6, 'open'], tickle:[1.75, -.35, 'fist'], give:[1.35, -.4, 'fist']});
const mixT = (a, b, k) => MAU.tallMixArm(typeof a === 'string' ? (TARM[a] || TARM.down) : a, typeof b === 'string' ? (TARM[b] || TARM.down) : b, k);
S.TARM = TARM; S.mixT = mixT;
S.ARM = ARM; S.mixA = mixA;
// beats: [[t, expr, pose, look], ...] in GLOBAL voice time
function beat(B, gt){ return beatAt(B, gt, .14); }
// Mauricio, bust framing (toon rig)
S.mB = function(c, x, y, sc, s, lt, X, B, o = {}){
  const gt = s.s + lt, b = beat(B, gt), bump = 1 - clamp(b.since/.14);
  MAU.mauBust(c, x, y, sc, Object.assign({style:'tall', t:X.t, expr:b.cur[1], poseObj:MAU.mixPose(b.prev[2] || 'idle', b.cur[2] || 'idle', b.k), talk:o.mute ? 0 : X.talk(lt), blink:X.blink(lt),
    headY:-bump*12 + (o.headY || 0), tilt:Math.sin(X.t*2.1)*.035 + (o.tilt || 0), look:b.cur[3] || o.look, shake:o.shake || (['shock', 'scream'].includes(b.cur[1]) ? .5 : 0), lean:o.lean, prop:o.prop, headX:o.headX}, o.p || {}));
};
// Mauricio, full body (toon rig).  pose = 'armL|armR'
S.mF = function(c, x, y, sc, s, lt, X, B, o = {}){
  const gt = s.s + lt, b = beat(B, gt), bump = 1 - clamp(b.since/.14);
  const [pl, pr] = (b.prev[2] || 'down|down').split('|'), [al, ar] = (b.cur[2] || 'down|down').split('|');
  MAU.tallFull(c, x, y, sc*MAU.TALL_K, Object.assign({t:X.t, expr:b.cur[1], armL:mixT(pl, al, b.k), armR:mixT(pr, ar, b.k), talk:o.mute ? 0 : X.talk(lt), blink:X.blink(lt),
    headY:-bump*10 + (o.headY || 0), tilt:Math.sin(X.t*2.1)*.04 + (o.tilt || 0), look:b.cur[3] || o.look, shake:['shock', 'scream'].includes(b.cur[1]) ? .5 : 0}, o.p || {}));
};
// a guest (CAST.ball).  pose = 'armL|armR'
S.g = function(c, who, x, y, sc, s, lt, X, B, o = {}){
  const gt = s.s + lt, b = beat(B, gt), bump = 1 - clamp(b.since/.14);
  const [pl, pr] = (b.prev[2] || 'down|down').split('|'), [al, ar] = (b.cur[2] || 'down|down').split('|');
  const seed = o.seed ?? (x*.37 + y*.11);
  CAST.ball(c, who, x, y, sc, Object.assign({t:X.t + seed*.1, expr:b.cur[1], armL:mixA(pl, al, b.k), armR:mixA(pr, ar, b.k), look:b.cur[3] || o.look,
    blink:((X.t + seed) % 3.9) > 3.76, headY:-bump*10, tilt:Math.sin(X.t*2 + seed)*.04, phase:seed, talk:o.talk || 0}, o.p || {}));
};
// camera punch for impacts (global times) + shake
S.frame = function(c, s, lt, X, bangs, body, o = {}){
  const gt = s.s + lt, k = kick(gt, bangs || [], .3), sh = shakeXY(X.t, (o.shake || 0) + 26*kick(gt, bangs || [], .45));
  c.save(); c.translate(W/2 + sh[0], H/2 + sh[1]); const z = 1 + (o.punch ?? .1)*k; c.scale(z, z); c.translate(-W/2, -H/2); body(gt); c.restore();
};
S.walkX = (gt, t0, t1, x0, x1) => lerp(x0, x1, clamp((gt - t0)/(t1 - t0)));
// sfx(s) returns [[t, kind, gain], ...] with t in seconds from the START OF THE SHOT (local time).
const T = (name, draw, sfx) => { TPL[name] = {dur:1.5, draw, sfx: sfx ? (s => sfx(s).map(([l, k, v]) => [l, k, (v ?? 1)*.8])) : null}; };
S.T = T;
})();
