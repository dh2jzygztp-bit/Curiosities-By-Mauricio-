// stray2d-art.js: the drawings of "Never Give a Freezing Cat a Blanket" (../cat-blanket/). window.ST2:
//   stray(c, x, y, s, o)   the stray, front view, sitting; (x, y) = ground between its front paws; s = 1 → ~900 px tall. A tuxedo cat with a bitten ear.
//                          o: t, eye ('n','wide','angry','flat','happy','shut'), look [x, y], blink 0..1, mouth ('grit','flat','frown','smile','o'), tilt, ears (rad), wrap (your blanket round it), hem 0 = without the fringe on the ground,
//                          snow 0..1 (on its head), cold 0..1 (blue face), icicles 0..1 (on its nose), tail
//   ice(c, x, y, s, fn, o) fn(c) drawn inside a rough block of ice standing on (x, y); s = 1 → 920 x 1090 px. o: rot, crack 0..1
//   plaid(g, x, y, w, h)   the pattern of your blanket (inside a clip); fleece(g, pts, r) its fluffy edge
//   yard(c, t, o)          plain winter: sky and snow. o.sky [inner, outer, rays], o.gy (ground)
(function(){
'use strict';
const {inked, line, lg, rg, clamp, lerp} = CH, {path} = A2D, TAU = Math.PI*2, OL = MAU.OL, osc = (t, f, p = 0) => Math.sin(t*f + p);
const P = {fur: '#2F2E42', hi: '#4D4D6E', lo: '#1D1C29', white: '#FFFFFF', shade: '#D5E1F2', ear: '#F793A4', nose: '#FF8DA2', eye: '#F1FF7A', eyeD: '#93CF2C'};
const R1 = '#E8323F', R2 = '#B81F33', R3 = '#FF6A6E', FL = '#FFF1E6', FLs = '#F2CFC4', ICE = '#BFEBFF';

function plaid(g, x, y, w, h, k = 1){ g.fillStyle = R1; g.fillRect(x, y, w, h); const st = 132*k; g.fillStyle = 'rgba(130,12,34,.5)'; for (let i = 0; i*st < w; i++) g.fillRect(x + i*st + 34*k, y, 52*k, h); for (let i = 0; i*st < h; i++) g.fillRect(x, y + i*st + 34*k, w, 52*k);
  g.fillStyle = 'rgba(255,214,150,.85)'; for (let i = 0; i*st < w; i++) g.fillRect(x + i*st + 106*k, y, 9*k, h); for (let i = 0; i*st < h; i++) g.fillRect(x, y + i*st + 106*k, w, 9*k); }
// the fluffy edge: a chain of soft tufts along a line of points
function fleece(g, pts, r = 40, o = {}){ const L = []; for (let i = 0; i < pts.length - 1; i++){ const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])/(r*1.02))); for (let k = 0; k < n; k++) L.push([lerp(a[0], b[0], k/n), lerp(a[1], b[1], k/n)]); } L.push(pts[pts.length - 1]); const rr = i => r*(.92 + .16*((i*37) % 5)/4);
  g.fillStyle = OL; L.forEach((p, i) => { g.beginPath(); g.arc(p[0], p[1], rr(i) + (o.w || 6), 0, TAU); g.fill(); }); g.fillStyle = FLs; L.forEach((p, i) => { g.beginPath(); g.arc(p[0], p[1], rr(i), 0, TAU); g.fill(); }); g.fillStyle = FL; L.forEach((p, i) => { g.beginPath(); g.arc(p[0] - r*.1, p[1] - r*.16, rr(i)*.84, 0, TAU); g.fill(); }); }
const tassel = (g, x, y, l, a = 0, w = 15) => { const X = x + Math.sin(-a)*l, Y = y + Math.cos(a)*l; g.lineCap = 'round'; for (const [q, col] of [[w + 11, OL], [w, '#FFE3B8']]){ g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.lineWidth = q; g.strokeStyle = col; g.stroke(); } };
const icicle = (g, x, y, w, h, lean = 0) => { if (h < 3) return; g.beginPath(); g.moveTo(x - w/2, y); g.quadraticCurveTo(x - w*.3, y + h*.5, x + lean, y + h); g.quadraticCurveTo(x + w*.36, y + h*.5, x + w/2, y); g.closePath(); g.fillStyle = lg(g, x - w/2, 0, x + w/2, 0, [[0, '#FFFFFF'], [.5, '#D3F2FF'], [1, '#86CFF5']]); g.fill(); line(g, 5, OL); };

// ---------------------------------------------------------------- its head, origin = middle of the face
const HD = [[0, -172], [96, -164], [180, -106], [218, -6], [200, 88], [120, 160], [0, 178], [-120, 160], [-200, 88], [-218, -6], [-180, -106], [-96, -164]];
function eye(g, x, y, r, sd, kind, look, o){ g.save(); g.translate(x, y);
  if (kind === 'happy' || kind === 'shut'){ g.beginPath(); if (kind === 'happy') g.arc(0, r*.4, r*.86, Math.PI*1.1, Math.PI*1.9); else { g.moveTo(-r*.9, 0); g.quadraticCurveTo(0, r*.62, r*.9, 0); } line(g, 13, '#FFFFFF'); g.restore(); return; }
  const w = r*(kind === 'wide' ? 1.1 : 1), h = r*(kind === 'wide' ? 1.16 : 1.02), pu = o.pupil ?? (kind === 'wide' ? .34 : .46); g.beginPath(); g.ellipse(0, 0, w + 8, h + 8, 0, 0, TAU); g.fillStyle = '#100F18'; g.fill();
  g.save(); g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, TAU); g.clip(); g.fillStyle = rg(g, 0, h*.35, r*.1, r*1.25, [[0, '#FBFFC2'], [.45, P.eye], [1, P.eyeD]]); g.fillRect(-w, -h, w*2, h*2); g.fillStyle = '#100C18'; g.beginPath(); g.ellipse(look[0]*r*.44, look[1]*r*.42, r*pu, r*Math.max(pu, .66), 0, 0, TAU); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-r*.36, -r*.42, r*.22, 0, TAU); g.fill(); g.beginPath(); g.arc(r*.34, r*.4, r*.1, 0, TAU); g.fill();
  const lid = Math.max(kind === 'flat' ? .5 : kind === 'angry' ? .36 : 0, o.blink || 0); if (lid > 0){ g.rotate(kind === 'angry' ? sd*-.36 : 0); g.fillStyle = P.fur; g.fillRect(-w*2, -h*3, w*4, h*2 + h*2*lid); g.fillStyle = '#100F18'; g.fillRect(-w*2, -h + h*2*lid - 5, w*4, 11); } g.restore(); g.restore(); }
function head(g, o = {}){ const t = o.t || 0, ek = o.eye || 'n', lk = o.look || [0, 0], L = (w = 7) => line(g, w, OL), er = o.ears || 0, cold = o.cold || 0;
  // ears: the one on our left has a bite in it
  for (const d of [-1, 1]){ g.save(); g.translate(d*128, -118); g.rotate(d*er); g.translate(-d*128, 118); g.scale(d, 1); path(g, [[48, -146], [104, -258], [160, -320], [186, -312], [212, -196], [206, -62]]); g.fillStyle = P.fur; g.fill(); L(8); path(g, [[92, -152], [128, -232], [166, -282], [186, -196], [180, -112]]); g.fillStyle = P.ear; g.fill();
    if (d < 0){ g.save(); g.globalCompositeOperation = 'destination-out'; path(g, [[250, -286], [160, -262], [174, -238], [152, -226], [250, -196]]); g.fill(); g.restore(); } g.restore(); }
  // cheeks: fur sticking out
  g.fillStyle = P.fur; for (const d of [-1, 1]){ g.beginPath(); g.moveTo(d*196, 6); g.lineTo(d*258, 48); g.lineTo(d*206, 62); g.lineTo(d*250, 108); g.lineTo(d*184, 104); g.lineTo(d*206, 146); g.lineTo(d*120, 140); g.closePath(); g.fill(); L(7); }
  path(g, HD); g.fillStyle = rg(g, -50, -90, 30, 330, [[0, P.hi], [.55, P.fur], [1, P.lo]]); g.fill(); g.save(); path(g, HD); g.clip();
  path(g, [[0, -150], [17, -70], [40, 8], [120, 52], [132, 120], [80, 196], [0, 210], [-80, 196], [-132, 120], [-120, 52], [-40, 8], [-17, -70]]); g.fillStyle = lg(g, 0, -40, 0, 190, [[0, P.white], [.6, P.white], [1, P.shade]]); g.fill();
  if (cold > 0){ g.fillStyle = `rgba(110,190,255,${.42*cold})`; g.fillRect(-300, -220, 600, 460); } g.restore();
  for (const d of [-1, 1]) eye(g, d*94, -22, 64, d, ek, lk, o);
  // nose, mouth
  const my = 112; g.beginPath(); g.moveTo(-27, 40); g.quadraticCurveTo(0, 28, 27, 40); g.quadraticCurveTo(22, 62, 0, 68); g.quadraticCurveTo(-22, 62, -27, 40); g.closePath(); g.fillStyle = cold > .5 ? '#C7A5E0' : P.nose; g.fill(); L(6);
  const m = o.mouth || 'flat'; if (m === 'grit'){ const j = 3*osc(t, 74); g.save(); g.translate(j, my + 2*osc(t, 91)); g.beginPath(); g.roundRect(-74, -28, 148, 56, 22); g.fillStyle = '#FFFFFF'; g.fill(); g.save(); g.clip(); for (const x of [-46, -16, 16, 46]){ g.beginPath(); g.moveTo(x, -30); g.lineTo(x, 30); L(5); } g.beginPath(); g.moveTo(-80, 2); for (let i = 0; i < 9; i++) g.lineTo(-64 + i*16, i % 2 ? -5 : 7); L(5); g.restore(); g.beginPath(); g.roundRect(-74, -28, 148, 56, 22); L(8); g.restore(); }
  else if (m === 'o'){ g.beginPath(); g.ellipse(0, my + 6, 26, 32, 0, 0, TAU); g.fillStyle = '#7A1830'; g.fill(); L(7); }
  else { const q = m === 'smile' ? 22 : m === 'frown' ? -22 : 0; g.beginPath(); g.moveTo(0, 68); g.lineTo(0, 92); g.moveTo(-62, 92 + (q < 0 ? 26 : 0)); g.quadraticCurveTo(-30, 92 + q*1.4, 0, 92); g.quadraticCurveTo(30, 92 + q*1.4, 62, 92 + (q < 0 ? 26 : 0)); L(8); }
  for (const d of [-1, 1]) for (let i = 0; i < 2; i++){ const y = 74 + i*26, y2 = 52 + i*46 + 3*osc(t, 70, i + d); g.beginPath(); g.moveTo(d*126, y); g.quadraticCurveTo(d*200, y - 8 + i*8, d*286, y2); line(g, 9, OL); g.beginPath(); g.moveTo(d*126, y); g.quadraticCurveTo(d*200, y - 8 + i*8, d*286, y2); line(g, 4.5, '#FFFFFF'); }
  if (o.icicles > 0) icicle(g, 0, 60, 24, 62*o.icicles, 3);
  if (o.snow > 0){ const k = o.snow; path(g, [[-150, -140], [-120, -140 - 44*k], [-60, -156 - 70*k], [10, -160 - 84*k], [78, -154 - 62*k], [136, -142 - 36*k], [156, -134], [104, -122], [60, -136], [14, -116], [-40, -138], [-96, -118]]); g.fillStyle = lg(g, 0, -240, 0, -110, [[0, '#FFFFFF'], [1, '#CFE6FA']]); g.fill(); L(7); } }

// ---------------------------------------------------------------- the whole cat
const WR = [[-148, -470], [-270, -396], [-338, -214], [-356, -52], [-300, 2], [0, 12], [300, 2], [356, -52], [338, -214], [270, -396], [148, -470], [0, -430]];
function body(g, o){ const L = (w = 7) => line(g, w, OL), t = o.t || 0; if (!o.wrap){ const tw = o.tail ?? osc(t, 2.2)*.4; g.beginPath(); g.moveTo(150, -46); g.bezierCurveTo(330, -20, 390, -150 - 40*tw, 320 + 40*tw, -262); g.lineWidth = 78; g.lineCap = 'round'; g.strokeStyle = OL; g.stroke(); g.lineWidth = 62; g.strokeStyle = P.fur; g.stroke();
    path(g, [[-120, -470], [-196, -330], [-236, -150], [-216, -20], [-110, 6], [110, 6], [216, -20], [236, -150], [196, -330], [120, -470]]); g.fillStyle = lg(g, 0, -470, 0, 0, [[0, P.lo], [.4, P.fur], [1, P.lo]]); g.fill(); L(); path(g, [[-84, -470], [-110, -350], [-60, -238], [0, -206], [60, -238], [110, -350], [84, -470]]); g.fillStyle = P.white; g.fill(); }
  // front legs
  if (!o.wrap) for (const d of [-1, 1]){ g.beginPath(); g.roundRect(d*66 - 50, -236, 100, 232, 44); g.fillStyle = P.fur; g.fill(); L(6); }
  if (o.wrap){ // the fringe on the ground comes first
    if (o.hem !== 0) for (let i = 0; i < 17; i++){ const x = -292 + i*36.5; tassel(g, x, -6, 40 + 6*(i % 3), .12*(i - 8)/8, 15); } path(g, WR); g.fillStyle = R1; g.fill(); g.save(); path(g, WR); g.clip(); plaid(g, -380, -500, 760, 540); g.fillStyle = lg(g, -360, 0, 360, 0, [[0, 'rgba(90,0,30,.42)'], [.2, 'rgba(90,0,30,0)'], [.8, 'rgba(90,0,30,0)'], [1, 'rgba(90,0,30,.42)']]); g.fillRect(-380, -500, 760, 540); g.restore(); path(g, WR); L(8);
    // one side goes over the other: a hem with its own fringe, and a shadow under it
    const ED = u => [(1 - u)*(1 - u)*176 + 2*u*(1 - u)*20 + u*u*-250, (1 - u)*(1 - u)*-474 + 2*u*(1 - u)*-236 + u*u*18], edge = (dx, dy) => { g.beginPath(); for (let i = 0; i <= 14; i++){ const q = ED(i/14); i ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy); } };
    g.save(); path(g, WR); g.clip(); edge(26, 34); line(g, 54, 'rgba(70,0,24,.34)'); for (let i = 0; i < 15; i++){ const q = ED(.16 + i*.056); tassel(g, q[0] + 4, q[1] + 4, 50, -.42, 13); } edge(0, 0); line(g, 34, OL); edge(0, 0); line(g, 22, R3); g.restore(); path(g, WR); L(8); }
  for (const d of [-1, 1]){ g.beginPath(); g.ellipse(d*(o.wrap ? 62 : 68), -22, 66, 42, 0, 0, TAU); g.fillStyle = lg(g, 0, -60, 0, 20, [[0, P.white], [1, P.shade]]); g.fill(); L(7); for (const q of [-18, 14]){ g.beginPath(); g.moveTo(d*(o.wrap ? 62 : 68) + q, -20); g.lineTo(d*(o.wrap ? 62 : 68) + q, 4); L(5); } }
  // the roll round its neck
  if (o.wrap){ const NK = [[-206, -478], [-250, -436], [-214, -382], [-110, -340], [0, -330], [110, -340], [214, -382], [250, -436], [206, -478], [0, -440]]; path(g, NK); g.fillStyle = R1; g.fill(); g.save(); path(g, NK); g.clip(); plaid(g, -300, -520, 600, 240, .72); g.fillStyle = lg(g, 0, -470, 0, -330, [[0, 'rgba(90,0,30,.45)'], [.5, 'rgba(255,255,255,.14)'], [1, 'rgba(90,0,30,.12)']]); g.fillRect(-300, -520, 600, 240); g.restore(); path(g, NK); L(8); g.beginPath(); g.moveTo(-196, -410); g.quadraticCurveTo(-90, -366, 30, -368); L(6); } }
function stray(c, x, y, s, o = {}){ c.save(); c.translate(x, y); c.scale(s, s*(o.sq || 1)); if (o.rot) c.rotate(o.rot); const hy = -592 + (o.hy || 0); const all = g => { body(g, o); g.save(); g.translate(0, hy); g.rotate(o.tilt || 0); head(g, o); g.restore(); }; if (o.raw) all(c); else inked(c, all, {w: o.w || 8, col: OL}); c.restore(); }

// ---------------------------------------------------------------- the block of ice: a rough chunk with facets
const IO = [[-392, -1010], [-120, -1052], [230, -1024], [420, -948], [452, -610], [436, -250], [456, -44], [372, 22], [-20, 34], [-378, 20], [-458, -60], [-438, -330], [-460, -640], [-446, -930]];
const II = [[-330, -930], [-110, -966], [196, -944], [338, -886], [372, -600], [360, -256], [372, -92], [318, -52], [-16, -40], [-322, -52], [-376, -104], [-360, -336], [-378, -636], [-366, -872]];
const FC = ['#FFFFFF', '#F2FCFF', '#D6F2FF', '#8FD2F6', '#7CC6F0', '#6DBAEA', '#5EAFE4', '#6DBAEA', '#7CC6F0', '#8FD2F6', '#B4E4FB', '#D6F2FF', '#EAFAFF', '#FFFFFF'];
const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
function ice(c, x, y, s, fn, o = {}){ const n = IO.length; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); inked(c, g => { poly(g, IO); g.fillStyle = lg(g, -400, -1000, 400, 0, [[0, '#E3F7FF'], [.5, '#B5E5FD'], [1, '#86CDF4']]); g.fill(); }, {w: 11, col: OL}); c.save(); c.translate(0, -64); fn(c); c.restore();
  c.save(); poly(c, IO); c.clip(); c.fillStyle = lg(c, -400, -1000, 400, 0, [[0, 'rgba(235,251,255,.26)'], [.55, 'rgba(160,222,255,.10)'], [1, 'rgba(70,160,230,.26)']]); c.fillRect(-480, -1080, 960, 1140);
  for (let i = 0; i < n; i++){ const k = (i + 1) % n; poly(c, [IO[i], IO[k], II[k], II[i]]); c.globalAlpha = .74; c.fillStyle = FC[i]; c.fill(); c.globalAlpha = 1; } c.lineJoin = 'round'; for (let i = 0; i < n; i++){ c.beginPath(); c.moveTo(...IO[i]); c.lineTo(...II[i]); line(c, 5, '#FFFFFF', .85); } poly(c, II); line(c, 7, '#FFFFFF', .9);
  // light: two streaks at the top left, one at the bottom right
  c.fillStyle = 'rgba(255,255,255,.55)'; for (const q of [[[-320, -640], [-120, -930], [-40, -940], [-300, -560]], [[-296, -500], [12, -944], [44, -942], [-284, -462]], [[180, -70], [350, -320], [354, -262], [226, -62]]]){ poly(c, q); c.fill(); }
  if (o.crack > 0){ const u = clamp(o.crack); for (const [a, b, L] of [[372, -600, [[-60, 50], [-44, 120], [-128, 176], [-110, 250]]], [-360, -336, [[64, -30], [58, -104], [138, -126]]]]){ for (const [w, col] of [[15, '#4FA9DE'], [7, '#FFFFFF']]){ c.beginPath(); c.moveTo(a, b); for (const p of L) c.lineTo(a + p[0]*u, b + p[1]*u); line(c, w, col); } } }
  c.restore(); poly(c, IO); line(c, 11, OL); c.restore(); }

function yard(c, t, o = {}){ const [a, b, ray] = o.sky || ['#BDEBFF', '#3E97DE', 'rgba(255,255,255,.22)'], gy = o.gy || 1330, cx = o.cx ?? 540, cy = o.cy ?? 820; c.fillStyle = rg(c, cx, cy, 60, 1300, [[0, a], [1, b]]); c.fillRect(-1600, -1600, 4300, 5200); c.save(); c.translate(cx, cy); c.rotate(t*.16); c.fillStyle = ray; for (let i = 0; i < 14; i++){ c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i/14*TAU)*2600, Math.sin(i/14*TAU)*2600); c.lineTo(Math.cos((i + .5)/14*TAU)*2600, Math.sin((i + .5)/14*TAU)*2600); c.closePath(); c.fill(); } c.restore();
  c.beginPath(); c.moveTo(-1600, gy + 20); c.bezierCurveTo(-300, gy - 110, 260, gy - 70, 620, gy - 46); c.bezierCurveTo(980, gy - 20, 1500, gy - 130, 2700, gy); c.lineTo(2700, 3800); c.lineTo(-1600, 3800); c.closePath(); c.fillStyle = lg(c, 0, gy - 90, 0, gy + 620, [[0, '#FFFFFF'], [.5, '#E4F2FF'], [1, '#B9D9F6']]); c.fill(); line(c, 9, OL); }
window.ST2 = {stray, head, body, ice, icicle, tassel, plaid, fleece, yard, P, WR, HD};
})();
