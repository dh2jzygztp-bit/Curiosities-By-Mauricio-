'use strict';
// =====================================================================
//  HUMMINGBIRD — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  One glance tells the story: a frosted hummingbird hanging upside down
//  at night in a bright halo, the heart monitor down at 50 BPM, and
//  Mauricio horrified in front. Two words in one colour: ALMOST DEAD.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, text, rng} = FX;
const {poly, dot, line, P, S} = NP;
const HB = window.HB;

S.T('hb_thumb', (c, lt, s, X) => {
  const t = 1.3, XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const BX = 600, BY = 820;
  // icy night: bright frosty halo round the bird, deep blue at the edges
  const g = c.createRadialGradient(BX, BY, 40, BX, BY, 1400);
  g.addColorStop(0, '#F2FBFF'); g.addColorStop(.22, '#8FD3FF'); g.addColorStop(.55, '#1C4E9C'); g.addColorStop(1, '#060E2B');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(BX, BY);
  for (let i = 0; i < 40; i += 2){ const a = i*TAU/40; poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/40)*2600, Math.sin(a + TAU/40)*2600]], 'rgba(255,255,255,.08)', 0); }
  c.restore();
  // stars and snow
  const R = rng(5);
  for (let i = 0; i < 40; i++){ const x = R()*W, y = R()*H, r = 2 + R()*4; if (Math.hypot(x - BX, y - BY) > 520) dot(c, x, y, r, 'rgba(255,255,255,.8)', 0); }
  for (let i = 0; i < 14; i++){ const x = R()*W, y = 500 + R()*1300; if (Math.hypot(x - BX, y - BY) > 430) P.flake(c, x, y, 16 + R()*16, R()*3); }
  // the branch she hangs from
  c.beginPath(); c.moveTo(-60, 560); c.quadraticCurveTo(420, 610, 1140, 520); c.lineWidth = 62; c.strokeStyle = OL; c.stroke(); c.lineWidth = 46; c.strokeStyle = '#7A4E2D'; c.stroke();
  for (const [lx, ly, r] of [[150, 580, -.5], [860, 560, .5]]){ c.save(); c.translate(lx, ly); c.rotate(r); c.beginPath(); c.ellipse(0, -64, 36, 74, 0, 0, TAU); c.fillStyle = '#2F6B3A'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.restore(); }
  // shock lines round her
  c.save(); c.translate(BX, BY); c.lineCap = 'round';
  for (let i = 0; i < 14; i++){ const a = i*TAU/14 + .1, r0 = 520, r1 = 600 + (i % 2)*50;
    line(c, [[Math.cos(a)*r0, Math.sin(a)*r0], [Math.cos(a)*r1, Math.sin(a)*r1]], 14, OL);
    line(c, [[Math.cos(a)*r0, Math.sin(a)*r0], [Math.cos(a)*r1, Math.sin(a)*r1]], 7, '#FFFFFF'); }
  c.restore();
  // SHE: upside down, frosted, eyes shut
  P.hbHang(c, 300, 590, 2.5, t, {expr:'sleep', frost:1, fluff:.5});
  P.zzz(c, 960, 700, t, 1.3);
  // the heart monitor, down to 50
  c.save(); c.translate(250, 1420); c.rotate(-.06); P.monitor(c, 0, 0, 1.0, t, {bpm:50, rate:.9, k:1}); c.restore();
  // Mauricio, horrified
  S.mB(c, 770, 1580, 1.45, s, lt, XX, [[0, 'shock', 'cheeks', [-.7, -.6]]], {mute:true});
  // ALMOST DEAD
  text(c, 'ALMOST', 540, 210, 220, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:26, rot:-.04});
  text(c, 'DEAD', 540, 420, 250, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:28, rot:-.04});
});
})();
