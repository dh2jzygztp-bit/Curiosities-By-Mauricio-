'use strict';
// =====================================================================
//  BLUE EYES — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  Orange theme (user's request): a bright orange halo that turns burnt orange / almost
//  black at the edges. Three glossy eyes compared side by side: BROWN and GREEN on top,
//  the BLUE one below as the hero (biggest, glowing), with a big red "?" and a red arrow,
//  because blue eyes have zero blue pigment. Mauricio (doctor gear) is shocked and points
//  at it. Two words, one colour: ZERO BLUE in white with a thick black outline.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, text, rng, glow} = FX;
const {poly, dot, S} = NP;
const BE = window.BE;
const GREEN = {b:'#3FA34D', l:'#E3F7B0', d:'#14532D', ring:'#D9B44A'};   // amber collarette, like real green eyes
const BROWN = BE.irisCol(1);
// a colour tag under each eye
function tag(c, s, x, y, col, w = 250){
  c.save(); c.translate(x, y); c.rotate(s === 'BLUE' ? 0 : (x < 540 ? -.04 : .04));
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-w/2 + 8, -38 + 10, w, 80, 40); c.fill();
  c.beginPath(); c.roundRect(-w/2, -40, w, 80, 40); c.fillStyle = col; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  text(c, s, 0, 4, 60, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:10});
  c.restore();
}
S.T('be_thumb', (c, lt, s, X) => {
  const t = 1.3, XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const CX = 540, CY = 1100;
  // orange halo: bright centre -> deep burnt orange -> dark edges
  const g = c.createRadialGradient(CX, CY, 30, CX, CY, 1350);
  g.addColorStop(0, '#FFF6D0'); g.addColorStop(.16, '#FFC24A'); g.addColorStop(.38, '#FF8A00'); g.addColorStop(.62, '#D9480F'); g.addColorStop(.85, '#7A1E05'); g.addColorStop(1, '#2A0A02');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(CX, CY); for (let i = 0; i < 48; i += 2){ const a = i*TAU/48; poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/48)*2600, Math.sin(a + TAU/48)*2600]], 'rgba(255,240,200,.10)', 0); } c.restore();
  const R = rng(7); for (let i = 0; i < 46; i++){ const x = R()*W, y = R()*H; if (Math.hypot(x - CX, y - CY) > 620) dot(c, x, y, 2 + R()*4, 'rgba(255,230,180,.75)', 0); }

  // the two "normal" eyes on top
  BE.bigEye(c, 262, 715, 104, t, {C:BROWN, look:[.25, .25], pupil:.35});
  BE.bigEye(c, 818, 715, 104, t, {C:GREEN, look:[-.25, .25], pupil:.35});
  tag(c, 'BROWN', 262, 872, '#8B5A2B');
  tag(c, 'GREEN', 818, 872, '#2F9E44');

  // the hero: blue, big and glowing
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, CX, 1215, 520, 'rgba(120,200,255,.45)'); c.restore();
  BE.bigEye(c, CX, 1215, 210, t, {k:0, glow:.9, look:[0, 0], pupil:.4});
  tag(c, 'BLUE', CX, 1478, '#1C7ED6', 230);
  // big red question mark + red arrow
  text(c, '?', 950, 1170, 300, {font:FONT_T, weight:400, color:'#FF2D2D', stroke:OL, strokeW:26, rot:.18});
  FX.arrow(c, [[990, 1800], [990, 1600], [850, 1360]], 1, {color:'#FF2D2D', width:28});

  // Mauricio, shocked, pointing up-right at the blue eye
  S.mB(c, 265, 1690, 1.22, s, lt, XX, [[0, 'shock', {L:'cheek', R:{w:[300, -40], r:.75, g:'point', s:1.15}}, [.7, -.7]]], {mute:true, p:{over:BE.doctorHead}});

  // two words, one colour
  text(c, 'ZERO', 540, 200, 250, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:32, rot:-.04, shadow:'rgba(0,0,0,.45)'});
  text(c, 'BLUE', 540, 432, 260, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:32, rot:-.04, shadow:'rgba(0,0,0,.45)'});
});
})();
