'use strict';
// =====================================================================
//  CARACOLES — thumbnails in the GOLDFISH thumbnail style (1080×1920).
//  sn_thumbA  "18,000 SNAILS": tiny snail in its jar -> red arrow -> the SAME snail (pink heart) giant,
//             jaws open, in a bright halo on toxic-green night, dark snails with glowing eyes behind,
//             inspector Mauricio shocked bottom-left. Two giant yellow words with a black drop shadow.
//  sn_thumbB  "1 SNAIL? / 18,000!"  (the "3 SECONDS? WRONG!" recipe: struck-out claim + huge yellow word, blue rays, purple menace marks)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, fitSize, text, rng} = FX;
const {poly, dot, line, P, S} = NP;
const glowAt = (c, x, y, r, inner, outer) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(1, outer); c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2); };
const words = (c, list, col) => { for (const [word, y, h] of list){ const size = fitSize(c, word, h, 990, FONT_T, 400);
  c.save(); c.translate(540, y); c.rotate(-.045);
  text(c, word, 14, 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:36, ls:6});
  text(c, word, 0, 0, size, {font:FONT_T, weight:400, color:col, stroke:OL, strokeW:30, ls:6}); c.restore(); } };
const mouth = (c, x, y, sc) => { // fierce open jaws cut into the FRONT of the snail's head, drawn in the snail's own space
  c.save(); c.translate(x, y); c.scale(sc, sc); c.lineJoin = 'round'; c.lineCap = 'round';
  const A = [214, -52], U = [[250, -128], [312, -122]], L = [[250, 2], [306, -2]];
  const bz = (p0, cp, p1, u) => [(1-u)*(1-u)*p0[0] + 2*(1-u)*u*cp[0] + u*u*p1[0], (1-u)*(1-u)*p0[1] + 2*(1-u)*u*cp[1] + u*u*p1[1]];
  const jaw = () => { c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(U[0][0], U[0][1], U[1][0], U[1][1]); c.quadraticCurveTo(338, -62, L[1][0], L[1][1]); c.quadraticCurveTo(L[0][0], L[0][1], A[0], A[1]); c.closePath(); };
  jaw(); c.fillStyle = '#4A0A0A'; c.fill();
  c.save(); jaw(); c.clip();
  c.fillStyle = '#E8455A'; c.beginPath(); c.ellipse(262, -18, 46, 22, -.15, 0, TAU); c.fill();   // tongue
  c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 3.5;
  const teeth = (p0, cp, p1, ny, n) => { for (let k = 0; k < n; k++){ const u = .2 + k*(.72/(n - 1)), p = bz(p0, cp, p1, u), q = bz(p0, cp, p1, u + .03);
    let tx = q[0] - p[0], ty = q[1] - p[1]; const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    c.beginPath(); c.moveTo(p[0] - tx*11, p[1] - ty*11 - 2*ny); c.lineTo(p[0] + tx*3, p[1] + ty*3 + ny*32); c.lineTo(p[0] + tx*11, p[1] + ty*11 - 2*ny); c.closePath(); c.fill(); c.stroke(); } };
  teeth(A, U[0], U[1], 1, 5); teeth(A, L[0], L[1], -1, 4);
  c.restore(); jaw(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.restore(); };
const XXof = (X, t) => Object.assign({}, X, {t, talk:() => 0, blink:() => 0});

S.T('sn_thumbA', (c, lt, s, X) => {
  const t = 1.7, XX = XXof(X, t), FX0 = 560, FY0 = 1050;
  let g = c.createRadialGradient(FX0, FY0, 30, FX0, FY0, 1400);
  g.addColorStop(0, '#E9FF4D'); g.addColorStop(.28, '#5CD63A'); g.addColorStop(.6, '#0E6B35'); g.addColorStop(1, '#021208');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(FX0, FY0);
  for (let i = 0; i < 36; i += 2){ const a = i*TAU/36; poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/36)*2600, Math.sin(a + TAU/36)*2600]], 'rgba(255,255,200,.07)', 0); }
  c.restore();
  const R = rng(11); c.fillStyle = 'rgba(40,60,10,.35)'; for (let i = 0; i < 70; i++){ c.beginPath(); c.arc(R()*W, 650 + R()*1270, 3 + R()*7, 0, TAU); c.fill(); }
  // dark snails lurking, glowing eyes
  P.snail(c, 170, 800, .5, t, {dark:true, expr:'evil', noShadow:true});
  P.snail(c, 960, 760, .42, t + 1, {dark:true, expr:'evil', flip:true, noShadow:true});
  P.snail(c, 990, 1500, .5, t + 2, {dark:true, expr:'evil', flip:true, noShadow:true});
  P.miniSnail(c, 70, 1330, .8, t, {flip:true}); P.miniSnail(c, 150, 1400, .6, t + .5, {flip:true}); P.miniSnail(c, 1010, 930, .7, t + 1);
  glowAt(c, FX0, FY0, 620, 'rgba(255,255,220,.95)', 'rgba(255,250,170,0)');
  c.save(); c.translate(FX0, FY0); c.lineCap = 'round';
  for (let i = 0; i < 14; i++){ const a = i*TAU/14 + .1, r0 = 480, r1 = 570 + (i % 2)*50;
    line(c, [[Math.cos(a)*r0, Math.sin(a)*r0*.8], [Math.cos(a)*r1, Math.sin(a)*r1*.8]], 14, OL);
    line(c, [[Math.cos(a)*r0, Math.sin(a)*r0*.8], [Math.cos(a)*r1, Math.sin(a)*r1*.8]], 7, '#FFFFFF'); }
  c.restore();
  // the giant (same pink heart on the shell)
  P.snail(c, 500, 1330, 1.4, t, {expr:'evil', crawl:0, noShadow:true});
  mouth(c, 500, 1330, 1.4);
  // tiny snail in the jar + fat red arrow up to the giant
  glowAt(c, 860, 1690, 260, 'rgba(255,255,255,.45)', 'rgba(255,255,255,0)');
  P.jar(c, 860, 1780, .95, t, {snail:true, lid:true});
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const arrow = (lw, col) => { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(735, 1640); c.bezierCurveTo(640, 1600, 620, 1500, 680, 1440); c.stroke(); };
  arrow(52, OL); arrow(32, '#FF1E1E');
  c.save(); c.translate(690, 1425); c.rotate(-.75); poly(c, [[-48, 20], [48, 20], [0, -50]], '#FF1E1E', 10); c.restore(); c.restore();
  // Mauricio the inspector, shocked
  glowAt(c, 190, 1500, 340, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)');
  S.mFi(c, 190, 2110, 1.32, s, lt, XX, [[-9, 'shock', 'stop|stop', [.6, -.7]]], {mute:true, p:{sweat:true}});
  const v = c.createRadialGradient(540, 1050, 620, 540, 1050, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  words(c, [['18,000', 250, 290], ['SNAILS', 520, 290]], '#FFE14D');
});

S.T('sn_thumbB', (c, lt, s, X) => {
  const t = 1.7, XX = XXof(X, t);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#59C2E0'); g.addColorStop(.55, '#2E8FB5'); g.addColorStop(1, '#1D6B8E'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(540, 0); for (let i = 0; i < 9; i++){ poly(c, [[-60 + i*15, 0], [-700 + i*170, 1000], [-560 + i*170, 1000]], 'rgba(255,255,255,.10)', 0); } c.restore();
  // lawn ground with tiny snails
  c.fillStyle = '#3FA34D'; c.fillRect(0, 1560, W, 400); c.fillStyle = '#2E8B3E'; c.fillRect(0, 1560, W, 22);
  const R = rng(5); for (let i = 0; i < 22; i++) P.miniSnail(c, R()*W, 1640 + R()*260, .55 + R()*.4, t + i, {flip:R() < .5});
  // giant smug snail
  P.snail(c, 600, 1530, 1.45, t, {expr:'smug', crawl:0, noShadow:true});
  // purple menace marks
  for (const [x, y, r] of [[120, 780, -.1], [960, 740, .1], [100, 1100, -.2]]){ c.save(); c.translate(x, y); c.rotate(r); c.lineWidth = 22; c.strokeStyle = '#8E44F0'; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-34, -40); c.lineTo(34, -40); c.lineTo(34, 10); c.moveTo(34, 10); c.lineTo(-30, 50); c.stroke(); c.restore(); }
  S.mFi(c, 190, 2130, 1.32, s, lt, XX, [[-9, 'shock', 'stop|stop', [.6, -.7]]], {mute:true, p:{sweat:true}});
  // text: struck-out claim, then the huge answer
  words(c, [['1 SNAIL?', 215, 170]], '#FFFFFF');
  c.save(); c.translate(540, 190); c.rotate(-.045); c.lineCap = 'round'; c.lineWidth = 22; c.strokeStyle = '#E03131'; c.beginPath(); c.moveTo(-440, 28); c.lineTo(440, -28); c.stroke(); c.restore();
  words(c, [['18,000!', 470, 330]], '#FFE14D');
});
})();
