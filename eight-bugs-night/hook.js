// hook.js: frame 0 of "8 Bugs That Crawl on You While You Sleep" (1920x1080), seen from above: you asleep with your mouth open, and a spider on your lip.
// One character, one action, the place, on a plain background (../RETENCION.md, section 8). Drawn with the kit: MAU.mauHead, RO.sideEar, ROS.pillow.
//   HOOK.draw(o)   o.k 0 = both front legs on the lip (frame 0) → 1 = you breathe in and she is sucked toward the mouth (second 4, where the picture freezes)
(function(){
'use strict';
const W = 1920, H = 1080, TAU = Math.PI*2, OL = MAU.OL, {lg, rg, clamp, lerp} = CH;
const stroke = (c, w, col = OL) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
MAU.EXPR.snore = {eyes: 'cry', brow: [-.16, -.16, -2], mouth: 'flat'};
const HEAD = {x: 830, y: 496, s: 4.7, rot: -.06}, MOUTH = [0, 50, 33, 37];
// ---------------------------------------------------------------- the open mouth (head units)
function mouth(g, k = 0){ const [x, y] = MOUTH, rx = MOUTH[2] + 2*k, ry = MOUTH[3] + 3*k; g.save(); g.translate(x, y); const oval = () => { g.beginPath(); g.moveTo(-rx, -ry*.1); g.bezierCurveTo(-rx*1.02, -ry*.86, -rx*.55, -ry, 0, -ry); g.bezierCurveTo(rx*.55, -ry, rx*1.02, -ry*.86, rx, -ry*.1); g.bezierCurveTo(rx*1.0, ry*.72, rx*.56, ry, 0, ry); g.bezierCurveTo(-rx*.56, ry, -rx*1.0, ry*.72, -rx, -ry*.1); g.closePath(); };
  oval(); g.fillStyle = '#7A1722'; g.fill(); g.save(); oval(); g.clip(); g.fillStyle = '#2A060D'; g.beginPath(); g.ellipse(0, -ry*.08, rx*.66, ry*.56, 0, 0, TAU); g.fill();
  g.fillStyle = '#A32A37'; g.beginPath(); g.moveTo(-4.5, -ry*.7); g.quadraticCurveTo(-5, -ry*.24, 0, -ry*.2); g.quadraticCurveTo(5, -ry*.24, 4.5, -ry*.7); g.closePath(); g.fill();
  g.fillStyle = '#F0697E'; g.beginPath(); g.ellipse(0, ry*.92, rx*.78, ry*.58, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, ry*.5); g.lineTo(0, ry*.86); stroke(g, 2.6, '#C2405A');
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-rx*.58, -ry*1.3, rx*1.16, ry*.5, 5); g.fill(); g.restore(); oval(); stroke(g, 6.4); g.restore(); }
// ---------------------------------------------------------------- the spider from above. (x, y) = middle of her head, s = size, rot = where she walks; feet[0..1] = the front legs (left, right) in screen px
const SP = {body: '#A35A2E', hi: '#DB9450', dark: '#5E2F1C', band: '#F6D29A', fur: '#7E4325'};
const oval = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); };
const hairs = (c, x, y, rx, ry, n, l, w) => { c.beginPath(); for (let i = 0; i < n; i++){ const a = (i + .3*Math.sin(i*5.1))/n*TAU, q = l*(.7 + .45*Math.sin(i*7.3)), b = a + .25*Math.sin(i*3.7), X = x + Math.cos(a)*rx, Y = y + Math.sin(a)*ry; c.moveTo(X, Y); c.lineTo(X + Math.cos(b)*q, Y + Math.sin(b)*q); } stroke(c, w); };
function legT(c, a, k, b, w){ const p = () => { c.beginPath(); const d1 = Math.hypot(k[0] - a[0], k[1] - a[1]) || 1, d2 = Math.hypot(b[0] - k[0], b[1] - k[1]) || 1, r = Math.min(d1, d2)*.55, p1 = [lerp(k[0], a[0], r/d1), lerp(k[1], a[1], r/d1)], p2 = [lerp(k[0], b[0], r/d2), lerp(k[1], b[1], r/d2)]; c.moveTo(...a); c.lineTo(...p1); c.quadraticCurveTo(...k, ...p2); c.lineTo(...b); }; c.setLineDash([]); p(); stroke(c, w + 15); p(); stroke(c, w, SP.body); c.save(); p(); c.setLineDash([w*.95, w*1.7]); c.lineDashOffset = -w*1.1; c.lineCap = 'butt'; c.lineWidth = w; c.strokeStyle = SP.band; c.stroke(); c.restore(); c.beginPath(); c.arc(...b, w*.5, 0, TAU); c.fillStyle = SP.dark; c.fill(); }
function spider(c, x, y, s, rot, o = {}){ const ca = Math.cos(rot), sa = Math.sin(rot), pt = (a, b) => [x + (a*ca - b*sa)*s, y + (a*sa + b*ca)*s], w = s*.2, st = o.stretch || 0;
  // drop shadow on the face
  if (o.shadow !== 0){ c.save(); c.translate(s*.16, s*.24); c.globalAlpha = .2; c.fillStyle = '#1B1440'; const q = pt(-1.2 - st*.3, 0); c.beginPath(); c.ellipse(q[0], q[1], s*1.0, s*.86, rot, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y, s*.68, s*.6, rot, 0, TAU); c.fill(); c.restore(); }
  // legs 2-4 of each side (feet in her own units), then the front pair
  const L = o.legs || [[[.2, 1.36], [.24, 1.98]], [[-.32, 1.55], [-.62, 2.3]], [[-1.02, 1.3], [-2.0, 1.98]]];
  for (const sd of [-1, 1]) for (let i = 2; i >= 0; i--){ const [k, f] = (o.legsBy?.[sd < 0 ? 0 : 1] || L)[i]; legT(c, pt(.08 - .24*i, sd*.42), pt(k[0], sd*k[1]), pt(f[0], sd*f[1]), w*(1 - .05*i)); }
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const ax = -1.3 - st*.3, ar = .98 + st*.12, ab = .84 - st*.08, lw = .1;
  hairs(c, ax, 0, ar, ab, 44, .15, .045); oval(c, ax, 0, ar, ab); stroke(c, lw*1.25); c.fillStyle = rg(c, ax + .1, -.3, .1, 1.3, [[0, SP.hi], [.5, SP.body], [1, SP.dark]]); c.fill();
  c.fillStyle = SP.band; for (let i = 0; i < 3; i++){ const X = ax + .52 - i*.46, w2 = .5 - .1*i; c.beginPath(); c.moveTo(X - .2, -w2); c.quadraticCurveTo(X - .02, -w2*.42, X + .1, 0); c.quadraticCurveTo(X - .02, w2*.42, X - .2, w2); c.quadraticCurveTo(X - .2, w2*.4, X - .12, 0); c.quadraticCurveTo(X - .2, -w2*.4, X - .2, -w2); c.fill(); }
  // front legs' roots under the head, fangs, head, eyes
  c.restore(); (o.front || []).forEach(([k, f], i) => legT(c, pt(.3, (i ? 1 : -1)*.36), k, f, w*1.02)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const q of [-1, 1]){ c.beginPath(); c.ellipse(.6, q*.16, .2, .13, 0, 0, TAU); c.fillStyle = SP.dark; c.fill(); stroke(c, .07); }
  hairs(c, 0, 0, .65, .59, 30, .11, .04); oval(c, 0, 0, .65, .59); stroke(c, lw*1.25); c.fillStyle = rg(c, .05, -.2, .05, .85, [[0, SP.hi], [.6, SP.body], [1, SP.dark]]); c.fill();
  for (const q of [-1, 1]){ c.beginPath(); c.arc(-.16, q*.42, .085, 0, TAU); c.fillStyle = '#17101C'; c.fill(); }
  const e = o.wide || 1; for (const q of [-1, 1]){ c.beginPath(); c.arc(.26, q*.27, .285*e, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); stroke(c, .075); const [lx, ly] = o.look || [1, 0]; c.fillStyle = '#17101C'; c.beginPath(); c.arc(.26 + lx*.1, q*.27 + ly*.1, .15*(o.pupil || 1), 0, TAU); c.fill(); }
  c.restore(); for (const q of [-1, 1]){ const [lx, ly] = o.look || [1, 0], p = pt(.26 + lx*.1, q*.27 + ly*.1); c.fillStyle = '#FFF'; c.beginPath(); c.arc(p[0] + s*.05, p[1] - s*.06, s*.05, 0, TAU); c.fill(); } }
const headPt = (a, b) => { const {x, y, s, rot} = HEAD, ca = Math.cos(rot), sa = Math.sin(rot); return [x + (a*ca - b*sa)*s, y + (a*sa + b*ca)*s]; };
function draw(o = {}){ const k = clamp(o.k || 0), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#2F49A8'], [1, '#24388A']]); c.fillRect(0, 0, W, H);
  ROS.pillow(c, 900, 425, 1640, 1010, {rot: -.02, w: 15, fw: 12, col: [[0, '#A9BCF5'], [.55, '#8FA6EC'], [1, '#6F88DA']], fold: 'rgba(50,70,160,.45)'});
  c.save(); c.translate(HEAD.x, HEAD.y); c.rotate(HEAD.rot); c.scale(HEAD.s, HEAD.s); for (const q of [-1, 1]) RO.sideEar(c, q, {}); MAU.mauHead(c, {expr: 'snore', t: 0}); mouth(c, k); c.restore();
  // the blanket: a cream hem and the orange quilt
  const by = 978 - 14*k, edge = y => { c.beginPath(); c.moveTo(-40, y + 10); c.bezierCurveTo(400, y - 46, 700, y + 32, 960, y + 4); c.bezierCurveTo(1300, y - 32, 1600, y + 28, 1960, y - 10); c.lineTo(1960, H + 60); c.lineTo(-40, H + 60); c.closePath(); }; edge(by); c.fillStyle = '#FFF3DC'; c.fill(); stroke(c, 15); edge(by + 58); c.fillStyle = '#FFA534'; c.fill(); stroke(c, 11);
  const S = 122, up = headPt(MOUTH[2] - 5.5, MOUTH[1] - 14), lo = headPt(MOUTH[2] - 5, MOUTH[1] + 13);
  if (k < .5){ const x = up[0] + 200, y = up[1] + 36; // frame 0: both front feet on the lip, the rest of her on your cheek
    spider(c, x, y, S, 3.02, {look: [1, .05], front: [[[x - 96, y + 122], lo], [[x - 100, y - 92], up]]}); }
  else { const x = up[0] + 34, y = up[1] + 50, far = headPt(-MOUTH[2] + 3, MOUTH[1] - 20), bot = headPt(-6, MOUTH[1] + MOUTH[3]); // second 4: the air drags her in; her back feet hold on to your cheek
    for (const [P, w] of [[[[1560, 380], [1330, 400], [1130, 500]], 15], [[[1660, 660], [1520, 650], [1400, 660]], 12], [[[1500, 900], [1330, 880], [1140, 800]], 15], [[[380, 540], [480, 560], [600, 622]], 13], [[[420, 850], [520, 820], [620, 750]], 13]]) for (const [q, col] of [[w + 11, '#5B7FE0'], [w, '#FFFFFF']]){ c.beginPath(); c.moveTo(...P[0]); c.quadraticCurveTo(...P[1], ...P[2]); stroke(c, q, col); }
    spider(c, x, y, S, 3.02, {stretch: 1, wide: 1.2, pupil: .5, look: [.2, 0], front: [[[x - 120, y + 104], bot], [[x - 120, y - 70], far]], legs: [[[-.62, 1.1], [-1.35, 1.62]], [[-1.15, 1.35], [-2.2, 1.72]], [[-1.9, 1.15], [-3.05, 1.3]]]}); }
  return cv; }
// the picture for the script: both moments, one above the other, each with its sentence
function strip(){ const w = 1600, h = 900, bar = 116, gap = 18, cv = document.createElement('canvas'); cv.width = w; cv.height = (h + bar)*2 + gap; const c = cv.getContext('2d'); c.fillStyle = '#12101A'; c.fillRect(0, 0, cv.width, cv.height);
  [[0, '0:00', "There's a spider on your lip."], [1, '0:04', "...and you're about to breathe in. (freeze)"]].forEach(([k, tm, say], i) => { const y = i*(h + bar + gap); c.drawImage(draw({k}), 0, y, w, h); c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '900 50px "Inter Display"'; c.fillStyle = '#FFC93C'; c.fillText(tm, 40, y + h + bar/2 + 3); c.fillStyle = '#FFFFFF'; c.fillText(say, 190, y + h + bar/2 + 3); });
  return cv; }
window.HOOK = {draw, strip, spider, mouth, headPt, HEAD, MOUTH, W, H};
})();
