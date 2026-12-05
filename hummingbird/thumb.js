'use strict';
// =====================================================================
//  HUMMINGBIRD — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  The click: a frosted hummingbird hangs belly-up from an icy branch like
//  a dead bird, eyes shut... but a tiny red heart still glows inside her.
//  The monitor has dropped to 50 BPM, and Mauricio, horrified, reaches out
//  to poke her. Two words: FROZEN in yellow, ALIVE in neon green.
//  Yellow and green palette (the user's pick): a yellow-hot halo behind her
//  fading to deep green; the glowing red heart and the orange arrow pop on it.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, text, rng, glow} = FX;
const {poly, dot, line, P, S} = NP;
const HB = window.HB;

S.T('hb_thumb', (c, lt, s, X) => {
  const t = 1.3, XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const HX = 180, HY = 728, BS = 2.25;           // where her feet hold the branch, her size
  const CX = 560, CY = 930;                     // the halo, behind her body
  // yellow-hot halo round her, fading to lime and then deep green at the edges
  const g = c.createRadialGradient(CX, CY, 30, CX, CY, 1350);
  g.addColorStop(0, '#FFFFF0'); g.addColorStop(.14, '#FFF36B'); g.addColorStop(.34, '#C8F03C'); g.addColorStop(.58, '#2FA84A'); g.addColorStop(.82, '#0E5A2A'); g.addColorStop(1, '#03200E');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(CX, CY);
  for (let i = 0; i < 44; i += 2){ const a = i*TAU/44; poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/44)*2600, Math.sin(a + TAU/44)*2600]], 'rgba(255,255,210,.10)', 0); }
  c.restore();
  // stars and snow, kept off her
  const R = rng(5);
  for (let i = 0; i < 46; i++){ const x = R()*W, y = R()*H, r = 2 + R()*4; if (Math.hypot(x - CX, y - CY) > 560) dot(c, x, y, r, 'rgba(255,255,255,.85)', 0); }
  for (let i = 0; i < 16; i++){ const x = R()*W, y = 560 + R()*1300; if (Math.hypot(x - CX, y - CY) > 470) P.flake(c, x, y, 16 + R()*18, R()*3); }
  // the icy branch she hangs from, icicles dripping off it
  const br = x => 690 + Math.sin(x*.004)*18 - x*.02;
  c.beginPath(); c.moveTo(-60, br(-60)); for (let x = -60; x <= 1140; x += 40) c.lineTo(x, br(x));
  c.lineWidth = 64; c.lineCap = 'round'; c.strokeStyle = OL; c.stroke(); c.lineWidth = 48; c.strokeStyle = '#7A4E2D'; c.stroke();
  c.lineWidth = 16; c.strokeStyle = '#F1FAFF'; c.beginPath(); for (let x = -60; x <= 1140; x += 40) (x === -60 ? c.moveTo(x, br(x) - 22) : c.lineTo(x, br(x) - 22)); c.stroke();
  for (const [x, len] of [[60, 90], [120, 55], [560, 70], [640, 120], [720, 60], [880, 100], [950, 60], [1030, 85]]){
    const y = br(x) + 20; poly(c, [[x - 16, y], [x + 16, y], [x + 2, y + len]], '#DFF4FF', 5); line(c, [[x - 6, y + 6], [x - 1, y + len*.6]], 4, 'rgba(255,255,255,.9)'); }
  // shock lines round her
  c.save(); c.translate(CX, CY); c.lineCap = 'round';
  for (let i = 0; i < 16; i++){ const a = i*TAU/16 + .1, r0 = 470, r1 = 545 + (i % 2)*55;
    line(c, [[Math.cos(a)*r0, Math.sin(a)*r0], [Math.cos(a)*r1, Math.sin(a)*r1]], 15, OL);
    line(c, [[Math.cos(a)*r0, Math.sin(a)*r0], [Math.cos(a)*r1, Math.sin(a)*r1]], 7, '#FFFFFF'); }
  c.restore();
  // SHE: belly-up like a dead bird, frosted, eyes shut... and a tiny heart still glowing
  c.save(); c.translate(HX, HY); c.rotate(-.1); c.scale(1, -1);
  P.hb(c, 79*BS, -102*BS, BS, t, {feet:'hang', tailA:-.55, expr:'sleep', frost:1, fluff:.5, heart:1, bpm:.3});
  c.restore();
  // ...but her heart still glows: she's alive
  { const hx = 417, hy = 903; glow(c, hx, hy, 170, 'rgba(255,50,90,.75)');
    c.save(); c.translate(hx, hy); c.rotate(-.1); c.fillStyle = '#FF2D55'; c.strokeStyle = OL; c.lineWidth = 8; MAU.heart(c, 0, 0, 46); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-22, -16, 10, 6, -.6, 0, TAU); c.fill();
    for (const sx of [-1, 1]) for (let k = 0; k < 2; k++){ c.beginPath(); c.arc(0, 4, 78 + k*26, sx < 0 ? Math.PI - .5 : -.5, sx < 0 ? Math.PI + .5 : .5); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; c.stroke(); }
    c.restore(); }
  // the heart monitor, dropped to 50, a red arrow plunging down beside it
  c.save(); c.translate(850, 1650); c.rotate(.07); P.monitor(c, 0, 0, .82, t, {bpm:50, rate:.9, k:1}); c.restore();
  FX.arrow(c, [[990, 1150], [1020, 1290], [995, 1420]], 1, {color:'#FF6B1A', width:34});
  // Mauricio, horrified, reaching out to poke her
  S.mB(c, 290, 1600, 1.4, s, lt, XX, [[0, 'shock', {L:'cheek', R:{w:[230, -140], r:.75, g:'point', s:1.25}}, [.7, -.8]]], {mute:true});
  // FROZEN ALIVE
  text(c, 'FROZEN', 540, 215, 230, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:28, rot:-.04});
  text(c, 'ALIVE', 540, 440, 270, {font:FONT_T, weight:400, color:'#8CFF3A', stroke:OL, strokeW:30, rot:-.04});
});
})();
