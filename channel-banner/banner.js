// banner.js: the drawing of the channel banner. Runs inside the kit's player.html (see make.js). window.BANNER = {draw, preview}
// One action: the red T. rex bites the S off the title while Mauricio panics. On computers and TVs, the mosquito and the cockroach come from the left.
(function(){
'use strict';
const W = 2560, H = 1440, TAU = Math.PI*2, SAFE = [507, 509, 1546, 423], INK = '#1A1230', BITE = [1688, 742];
const mk = (w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; return o; };
const grad = (c, y0, y1, st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const rnd = s => { let v = (s*7919 + 13) % 233280; return () => (v = (v*9301 + 49297) % 233280)/233280; };
const poly = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };

// ---- characters. The kit's outline helper works on a hidden 1080x1920 canvas, so each one is drawn on its own canvas of that size and then placed.
// turn: the canvas lies on its side (1920 wide, 1080 high) for long animals. rim: a white sticker edge of that many px
function put(c, x, y, fn, o = {}){ let cv = mk(1080, 1920), g = cv.getContext('2d'); if (o.turn){ g.translate(1080, 0); g.rotate(Math.PI/2); } fn(g);
  if (o.rim){ const m = mk(1080, 1920), q = m.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = o.rimCol || '#FFFFFF'; q.fillRect(0, 0, 1080, 1920); const e = mk(1080, 1920), d = e.getContext('2d'); for (let i = 0; i < 40; i++) d.drawImage(m, Math.cos(i/40*TAU)*o.rim, Math.sin(i/40*TAU)*o.rim); d.drawImage(cv, 0, 0); cv = e; }
  c.save(); if (o.clip){ poly(c, o.clip); c.clip(); } c.translate(x, y); if (o.shadow){ c.shadowColor = 'rgba(8,0,50,.55)'; c.shadowBlur = 30; c.shadowOffsetY = 14; }
  if (o.turn){ c.rotate(-Math.PI/2); c.translate(-1080, 0); } c.drawImage(cv, 0, 0); c.restore(); }

// ---- background: rays that run into the bite, dots like an old comic, a blast behind the mouth
const SKY = {blue: [['#7CF1FF', '#22A7FF', '#1D4BF2', '#1A139A', '#0E0750'], 'rgba(255,255,255,.17)', 'rgba(8,4,80,.34)'], violet: [['#FF8AD8', '#B23BFF', '#6A1FE0', '#33109A', '#16064E'], 'rgba(255,190,255,.17)', 'rgba(20,0,70,.36)'], sunset: [['#FFF08A', '#FFB02E', '#FF5A2A', '#C21E6B', '#4A0F7A'], 'rgba(255,255,255,.17)', 'rgba(90,0,60,.3)']};
function sky(c, kind = 'blue'){ const [col, ray, dot] = SKY[kind], [bx, by] = BITE, g = c.createRadialGradient(bx, by, 60, bx, by, 1750); [0, .16, .42, .75, 1].forEach((o, i) => g.addColorStop(o, col[i])); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(bx, by); const n = 26, r = rnd(4); for (let i = 0; i < n; i++){ const a = (i + r()*.3)/n*TAU + .06, w = (.42 + r()*.22)/n*TAU; c.fillStyle = ray; poly(c, [[0, 0], [Math.cos(a)*2400, Math.sin(a)*2400], [Math.cos(a + w)*2400, Math.sin(a + w)*2400]]); c.fill(); } c.restore();
  c.fillStyle = dot; const s = 30; for (let y = -s; y < H + s; y += s*.5) for (let x = (Math.round(y/s*2) % 2 ? s/2 : 0) - s; x < W + s; x += s){ const d = Math.hypot(x - bx, (y - by)*1.25), k = Math.max(0, Math.min(1, (d - 620)/1300)); if (k > .02){ c.beginPath(); c.arc(x, y, 1.5 + k*9.5, 0, TAU); c.fill(); } } }
function speed(c){ const [bx, by] = BITE, r = rnd(21); c.save(); c.translate(bx, by); for (let i = 0; i < 46; i++){ const a = i/46*TAU + r()*.09, d = 640 + r()*420, w = .006 + r()*.009; c.fillStyle = `rgba(255,255,255,${.5 + r()*.4})`; poly(c, [[Math.cos(a)*d, Math.sin(a)*d], [Math.cos(a - w)*2600, Math.sin(a - w)*2600], [Math.cos(a + w)*2600, Math.sin(a + w)*2600]]); c.fill(); } c.restore(); }
function blast(c, x, y, R, seed, cols, rot = 0){ const r = rnd(seed), n = 15, k = [...Array(n*2)].map((_, i) => i % 2 ? .62 + r()*.1 : .9 + r()*.22), star = (q, grow = 0) => k.map((v, i) => { const a = i/(n*2)*TAU + rot, d = R*q*v + grow; return [x + Math.cos(a)*d*1.12, y + Math.sin(a)*d]; });
  c.lineJoin = 'round'; poly(c, star(1)); c.strokeStyle = INK; c.lineWidth = 22; c.stroke(); cols.forEach(([q, col]) => { poly(c, star(q)); c.fillStyle = col; c.fill(); }); }

// ---- the title. Letters one by one, so each can move: L(i) = [dx, dy, rotation, scale]
function layout(s, x, y, sz, L){ const c = mk(4, 4).getContext('2d'); c.font = `${sz}px "Luckiest Guy"`; const w = c.measureText(s).width; return [...s].map((q, i) => { const x0 = c.measureText(s.slice(0, i)).width, x1 = c.measureText(s.slice(0, i + 1)).width, m = L(i); return {q, x: x - w/2 + (x0 + x1)/2 + (m[0] || 0), y: y - sz*.36 + (m[1] || 0), r: m[2] || 0, k: m[3] || 1}; }); }
function word(c, P, sz, face, o = {}){ const dep = o.dep ?? 20, each = (g, fn, dy = 0) => P.forEach(p => { g.save(); g.translate(p.x, p.y + dy); g.rotate(p.r); g.scale(p.k, p.k); fn(p); g.restore(); }), set = g => { g.font = `${sz}px "Luckiest Guy"`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; };
  const b = sz*.36, B = mk(W, H), q = B.getContext('2d'); set(q); const out = (col, w, d0, d1) => { q.strokeStyle = col; q.lineWidth = w; for (let d = d1; d >= d0; d -= 2) each(q, p => q.strokeText(p.q, 0, b), d); };
  // two calls: part 'rim' = the white edge and its shadow (goes behind the T. rex), then the letters
  if (o.part === 'rim'){ out('#FFFFFF', sz*.2 + 18, 0, dep); c.save(); c.shadowColor = 'rgba(8,0,50,.6)'; c.shadowBlur = 26; c.shadowOffsetY = 12; c.drawImage(B, 0, 0); c.restore(); return; } out(INK, sz*.2, 0, dep); c.drawImage(B, 0, 0);
  // the face of the letters: colour, a light upper edge, a darker lower edge
  const F = mk(W, H), f = F.getContext('2d'); set(f); f.fillStyle = grad(f, -sz*.36, sz*.36, face); each(f, p => f.fillText(p.q, 0, b));
  const edge = (col, dy, a) => { const E = mk(W, H), e = E.getContext('2d'); set(e); e.fillStyle = col; each(e, p => e.fillText(p.q, 0, b)); e.globalCompositeOperation = 'destination-out'; each(e, p => e.fillText(p.q, 0, b), dy); f.save(); f.globalAlpha = a; f.drawImage(E, 0, 0); f.restore(); };
  edge(o.lo || '#E2500A', -sz*.05, .75); edge('#FFFFFF', sz*.04, .95); c.drawImage(F, 0, 0); }

// ---- the ground (only TVs show it)
const land = x => 1196 - 30*Math.sin(x*.0021 + 3.1) - 12*Math.sin(x*.0063 + 1) - 36*x/W;
function ground(c){ const top = () => { c.beginPath(); c.moveTo(-40, H + 40); for (let x = -40; x <= W + 40; x += 20) c.lineTo(x, land(x)); c.lineTo(W + 40, H + 40); c.closePath(); }; c.save(); c.shadowColor = 'rgba(8,0,50,.5)'; c.shadowBlur = 40; top(); c.fillStyle = grad(c, 1160, H, [[0, '#A6F04E'], [.35, '#3FBF55'], [1, '#0F7A5A']]); c.fill(); c.restore(); top(); c.strokeStyle = INK; c.lineWidth = 14; c.stroke();
  const r = rnd(33); c.save(); top(); c.clip(); for (let i = 0; i < 60; i++){ const x = r()*W, y = land(x) + 40 + r()*210, k = .5 + (y - 1200)/260; c.fillStyle = 'rgba(8,80,60,.35)'; for (const q of [-1, 0, 1]){ c.beginPath(); c.moveTo(x + q*10*k - 5*k, y); c.quadraticCurveTo(x + q*14*k, y - 24*k, x + q*24*k, y - 34*k); c.quadraticCurveTo(x + q*18*k + 6*k, y - 16*k, x + q*10*k + 6*k, y); c.closePath(); c.fill(); } } c.restore(); }
const shade = (c, x, y, w) => { c.fillStyle = 'rgba(6,50,50,.4)'; c.beginPath(); c.ellipse(x, y, w, w*.12, 0, 0, TAU); c.fill(); };

MAU.EXPR.panic = {eyes: 'w', brow: [-.34, -.34, -26], mouth: 'scream', dread: 1, sweat: 1};
const L1 = layout('CURIOSITIES', 1290, 712, 180, i => { const u = i/9, up = -20*Math.sin(Math.min(1, u)*Math.PI); return i === 10 ? [29, 90, .24, 1.16] : i === 9 ? [10, 26, .13, 1.04] : i === 8 ? [2, 4, .05, 1] : [0, up, (u - .45)*.09, 1]; }), L2 = layout('BY MAURICIO', 1222, 872, 118, i => [0, (5 - i)*1.6, -.025]);
function draw(o = {}){ const cv = mk(W, H), c = cv.getContext('2d', {alpha: false}), t = 1.2; sky(c, o.sky); speed(c); blast(c, BITE[0] + 60, BITE[1] - 16, 350, 8, [[1, '#FF3D1F'], [.86, '#FF8A14'], [.7, '#FFD21E'], [.5, '#FFF7C2']], .1);
  // for TVs: more monsters coming down from the corners, the ground, your cat and the baby larva
  if (!o.bare){ const F = {...A2D.STATE(4), hl: {}}, ao = {t, dir: 1, gape: .5, pitch: -24, neck: 0, look: [.6, .6], arm: 0, noShadow: true}, A = A2D.pts(F, 0, 0, ao), k = 1560/A2D.sizePx(F);
    put(c, -330, -532, g => { g.translate(760, 640); g.rotate(.95); g.scale(k, k); g.translate(-A.joint[0], -A.joint[1]); A2D.dino(g, 0, 0, F, {...ao, z: k, lw: 8}); }, {turn: 1, rim: 9, shadow: 1});
    const TF = {head: 1, pad: 1, fin: 1, blk: 1, col: 1, body: 1, beard: 0}, to = {t, dir: -1, rot: .42, eye: 'angry', look: [.7, .6], jaw: .8, pitch: 0, pal: 1, eyeS: 1.45}, TL = 1560, Y = TY.lizPts(0, 0, TL, TF, to);
    put(c, 1130, -420, g => TY.liz(g, 1010 - Y.joint[0], 560 - Y.joint[1], TL, TF, to), {turn: 1, rim: 9, shadow: 1}); }
  ground(c);
  // from the left: the mosquito and the cockroach (computers and TVs)
  put(c, 346 - 600, 604 - 700, g => BI.mosq(g, 600, 700, .86, {t: .3, hover: 0, buzz: 0, eye: 'angry', mouth: 'grin', look: [.8, .3], rot: .1, probe: 1.3, probeA: .1, skip: [3, 4, 5], feet: [[-30, 150], [-140, 172], [-250, 176]]}), {rim: 9, shadow: 1});
  put(c, 168 - 540, 930 - 960, g => RO.roach(g, 540, 960, 300, {t: .3, ph: 2, walk: 1, eye: 'angry', mouth: 'grin', look: [.6, 0], wing: 1, rot: -.22, ant: -2.95}), {rim: 9, shadow: 1});
  // Mauricio
  const M = [684, 742], s = 1.52, hd = {w: [112, 138], r: -.12, g: 'open', f: true, s: .82};
  put(c, M[0] - 540, 0, g => MAU.mauBust(g, 540, M[1], s, {t, expr: o.expr || 'panic', look: [1, .1], tilt: -.08, pose: o.pose || {L: hd, R: hd}}), {rim: 9, shadow: 1});
  word(c, L2, 118, 0, {part: 'rim', dep: 14}); word(c, L1, 180, 0, {part: 'rim'});
  // the red T. rex. J = its jaw joint in the picture
  const J = [1976, 690], L = 880, st = {j: 1, arms: 1, col: 1, ears: 0, wh: 0, teeth: 1}, ro = {t, dir: -1, eye: 'angry', jaw: 1.02, pitch: 1, look: [.8, .5], noShadow: true, armA: -.3}, P = TX.rexPts(0, 0, L, st, ro);
  shade(c, 2190, J[1] - P.joint[1] - 4, 260); const rex = (q, k = {}) => put(c, J[0] - 480, J[1] - 330, g => TX.rex(g, 480 - P.joint[0], 330 - P.joint[1], L, st, {...ro, w: 8, ...q}), {turn: 1, ...k}); rex({}, {rim: 9, shadow: 1}); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(1934, 852, 7, 0, TAU); c.fill();
  word(c, L2, 118, [[0, '#FFFFFF'], [1, '#CFE4FF']], {lo: '#7FA6E8', dep: 14}); word(c, L1, 180, [[0, '#FFF86B'], [.5, '#FFD21A'], [1, '#FF8A12']]);
  // its teeth, in front of the S
  rex({P: {...CH.REX, mouth: 'rgba(0,0,0,0)', tongue: 'rgba(0,0,0,0)'}}, {clip: [[J[0] - 420, 400], [J[0] - 90, 400], [J[0] - 90, 1000], [J[0] - 420, 1000]]});
  // your cat, as calm as ever, and the baby larva, hungry
  if (!o.bare){ const fork = (g, i, p) => { g.save(); g.translate(p[0], p[1]); g.rotate(i ? .3 : -.3); g.scale(.62, .62); g.lineCap = g.lineJoin = 'round'; const ln = (w, col) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); }; g.beginPath(); g.roundRect(-11, -44, 22, 124, 10); g.fillStyle = i ? '#3FB0EE' : '#E8303E'; g.fill(); ln(7, CH.INK); if (i){ g.beginPath(); g.moveTo(-14, -44); g.lineTo(-14, -168); g.quadraticCurveTo(24, -150, 20, -44); g.closePath(); g.fillStyle = '#E9F0FB'; g.fill(); ln(7, CH.INK); } else { g.beginPath(); g.moveTo(-30, -164); g.lineTo(-30, -104); g.quadraticCurveTo(-28, -70, 0, -70); g.quadraticCurveTo(28, -70, 30, -104); g.lineTo(30, -164); g.moveTo(0, -164); g.lineTo(0, -44); ln(24, CH.INK); ln(12, '#E9F0FB'); } g.restore(); };
    shade(c, 1296, 1396, 70); put(c, 1296 - 540, 1150 - 700, g => BI.grub(g, BI.up(540, 700, 56, 3.9), 56, {t: .3, eye: 'n', look: [.5, .1], brow: .5, mouth: 'teeth', mk: 1.7, bib: 1, dia: 1, hook: .4, hands: [[-128, 26], [132, 20]], held: fork, w: 6}), {rim: 8, shadow: 1}); shade(c, 1628, 1392, 150); put(c, 1628 - 540, 1392 - 1500, g => CH.cat(g, 540, 1500, .5, {t: .4, noShadow: true, eye: 'flat', look: [.5, -.3], tail: .2}), {rim: 8, shadow: 1}); }
  return cv; }

// how each screen crops it
function preview(o){ const B = draw(o), P = mk(1600, 1635), c = P.getContext('2d'); c.fillStyle = '#0F0F0F'; c.fillRect(0, 0, 1600, 1635);
  const crop = (lab, x, y, w, sx, sy, sw, sh, r) => { c.fillStyle = '#FFF'; c.font = '800 24px "Inter Display", sans-serif'; c.fillText(lab, x, y - 12); c.save(); c.beginPath(); c.roundRect(x, y, w, w*sh/sw, r); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(B, sx, sy, sw, sh, x, y, w, w*sh/sw); c.restore(); };
  crop('TELÉFONO, tamaño real', 40, 60, 390, ...SAFE, 12); crop('TELÉFONO, ampliado', 480, 60, 1080, ...SAFE, 20); crop('COMPUTADORA', 40, 420, 1520, 0, 509, 2560, 423, 20); crop('TELE (la imagen completa)', 40, 740, 1520, 0, 0, W, H, 0); return P; }
// the box of what has to be seen on every screen: [left, top, right, bottom]
function boxes(){ const box = fn => { const b = mk(W, H), g = b.getContext('2d', {willReadFrequently: true}); fn(g); const D = g.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (D[i] > 128){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
  return JSON.stringify({safe: [SAFE[0], SAFE[1], SAFE[0] + SAFE[2], SAFE[1] + SAFE[3]], curiosities: box(g => word(g, L1, 180, [[0, '#FFF'], [1, '#FFF']])), byMauricio: box(g => word(g, L2, 118, [[0, '#FFF'], [1, '#FFF']], {dep: 14}))}); }
window.BANNER = {draw, preview, boxes, SAFE, kit: {mk, poly, TAU}};
})();
