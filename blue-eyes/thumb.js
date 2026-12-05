'use strict';
// =====================================================================
//  BLUE EYES — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  The click: a huge glowing sky-blue eye... and the scanner reads 0% BLUE PIGMENT.
//  Mauricio (doctor gear) is shocked in front. Two words, one colour: ZERO BLUE in yellow.
//  Dark navy edges with a bright blue halo behind the eye; the red 0% and the orange
//  arrow pop against the blue.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, text, rng, glow} = FX;
const {poly, dot, line, P, S} = NP;
const BE = window.BE;
S.T('be_thumb', (c, lt, s, X) => {
  const t = 1.3, XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const CX = 540, CY = 960;
  const g = c.createRadialGradient(CX, CY, 40, CX, CY, 1300);
  g.addColorStop(0, '#E8FAFF'); g.addColorStop(.18, '#74C0FC'); g.addColorStop(.42, '#1C7ED6'); g.addColorStop(.7, '#0B2E6B'); g.addColorStop(1, '#030A1E');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(CX, CY); for (let i = 0; i < 44; i += 2){ const a = i*TAU/44; poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/44)*2600, Math.sin(a + TAU/44)*2600]], 'rgba(255,255,255,.08)', 0); } c.restore();
  const R = rng(4); for (let i = 0; i < 40; i++){ const x = R()*W, y = R()*H; if (Math.hypot(x - CX, y - CY) > 560) dot(c, x, y, 2 + R()*4, 'rgba(255,255,255,.8)', 0); }
  BE.bigEye(c, CX, CY, 280, t, {k:0, glow:.8, look:[0, 0], pupil:.4});
  // scan beam + readout
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,60,60,.35)'; c.beginPath(); c.moveTo(860, 1400); c.lineTo(330, 1080); c.lineTo(470, 1200); c.closePath(); c.fill(); c.restore();
  P.readout(c, 560, 1440, 1, t, 0);
  FX.arrow(c, [[960, 1230], [990, 1330], [920, 1410]], 1, {color:'#FF922B', width:30});
  S.mB(c, 250, 1660, 1.25, s, lt, XX, [[0, 'shock', 'cheeks', [.6, -.8]]], {mute:true, p:{over:BE.doctorHead}});
  text(c, 'ZERO', 540, 215, 250, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:30, rot:-.04});
  text(c, 'BLUE', 540, 445, 260, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:30, rot:-.04});
});
})();
