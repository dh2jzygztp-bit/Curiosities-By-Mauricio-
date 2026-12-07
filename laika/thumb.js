'use strict';
// =====================================================================
//  LAIKA — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  One glance tells the story: Laika's scared face in her helmet (with a
//  tear) inside a bright halo, the R-7 blasting away from a big Earth, the
//  dashed way home crossed out with a red X, Mauricio the cosmonaut
//  shocked in front, and two words in one colour: NO RETURN.
//  Deep blue space against orange fire for maximum contrast.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, fitSize, text} = FX;
const {grad, layer, camAt, box, poly, dot, line, P, S, SET} = NP;

function glowAt(c, x, y, r, inner, outer){
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(1, outer);
  c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2);
}

S.T('lk_thumb', (c, lt, s, X) => {
  const t = 2.3;
  const XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const LX = 470, LY = 1040;   // Laika's face
  // --- space: bright blue around Laika, almost black at the edges
  const g = c.createRadialGradient(LX, LY, 40, LX, LY, 1350); g.addColorStop(0, '#4C6EF5'); g.addColorStop(.4, '#1E2C8A'); g.addColorStop(1, '#03050F');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(LX, LY);
  for (let i = 0; i < 32; i++){ if (i % 2) continue; const a = i*TAU/32;
    poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/32)*2600, Math.sin(a + TAU/32)*2600]], 'rgba(255,255,255,.06)', 0); }
  c.restore();
  SET.stars(c, t, 170, 7, 0, 0, W, H, 1);
  // --- a big Earth at the bottom, far behind
  glowAt(c, 700, 2330, 1150, 'rgba(110,190,255,.55)', 'rgba(110,190,255,0)');
  P.earth(c, 700, 2330, 860, t, {spin:14});
  // --- the R-7 blasting away from Earth (flame trailing back towards it)
  glowAt(c, 760, 1300, 420, 'rgba(255,170,60,.7)', 'rgba(255,120,20,0)');
  c.save(); c.translate(820, 1190); c.rotate(.35); P.r7(c, 0, 0, .42, t, {flame:1.7, laika:true}); c.restore();
  // --- the way home: a dashed path back down to Earth, crossed out with a big red X
  c.save(); c.lineCap = 'round'; c.setLineDash([30, 24]);
  c.lineWidth = 24; c.strokeStyle = OL; c.beginPath(); c.moveTo(945, 870); c.bezierCurveTo(1025, 1040, 1015, 1350, 925, 1545); c.stroke();
  c.lineWidth = 13; c.strokeStyle = '#FFFFFF'; c.stroke(); c.restore();
  c.save(); c.translate(925, 1560); c.rotate(.5); poly(c, [[-40, -40], [40, -40], [0, 30]], '#FFFFFF', 8); c.restore();
  c.save(); c.translate(985, 1215); c.rotate(.06); c.lineCap = 'round';
  for (const [w, col] of [[70, OL], [44, '#FF2D2D']]){ line(c, [[-80, -80], [80, 80]], w, col); line(c, [[80, -80], [-80, 80]], w, col); }
  c.restore();
  // --- Laika's face, huge, in a bright halo, with a tear
  glowAt(c, LX, LY, 470, 'rgba(255,255,230,.95)', 'rgba(255,240,170,0)');
  // a little white space suit under the helmet (shoulders + CCCP patch)
  c.save(); c.beginPath(); c.moveTo(LX - 250, LY + 950); c.quadraticCurveTo(LX - 250, LY + 290, LX - 120, LY + 270); c.lineTo(LX + 120, LY + 270); c.quadraticCurveTo(LX + 250, LY + 290, LX + 250, LY + 950); c.closePath();
  c.fillStyle = '#F1F3F5'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  box(c, LX + 70, LY + 340, 110, 66, '#E03131', 6, 8); text(c, 'CCCP', LX + 125, LY + 374, 32, {font:FONT_T, weight:400, color:'#FFFFFF'});
  line(c, [[LX - 150, LY + 330], [LX - 150, LY + 950]], 6, 'rgba(0,0,0,.18)'); c.restore();
  P.laikaFace(c, LX, LY, 1.8, t, {helmet:true, sad:true, tilt:-.06});
  c.save(); c.translate(LX + 92, LY + 40); c.rotate(-.06);
  c.beginPath(); c.moveTo(0, -34); c.bezierCurveTo(22, -6, 26, 14, 0, 26); c.bezierCurveTo(-26, 14, -22, -6, 0, -34); c.closePath();
  c.fillStyle = '#74C0FC'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-7, 4, 5, 9, -.3, 0, TAU); c.fill(); c.restore();
  // --- Mauricio the cosmonaut, shocked, bottom-left
  glowAt(c, 250, 1660, 360, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)');
  S.mB(c, 255, 1700, 1.5, s, lt, XX, [[-9, 'shock', 'cheeks', [.5, -.5]]], {mute:true, p:{over:(cc, tt) => LK.spaceHelmet(cc, tt)}});
  // --- edge vignette so the eye goes to the middle
  const v = c.createRadialGradient(540, 1000, 600, 540, 1000, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  // --- the two words, one colour, tilted a touch for energy
  const YEL = '#FFE14D';
  for (const [word, y] of [['NO', 270], ['RETURN', 540]]){
    const size = fitSize(c, word, 290, 980, FONT_T, 400);
    c.save(); c.translate(540, y); c.rotate(-.045);
    text(c, word, 14, 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:36, ls:6});
    text(c, word, 0, 0, size, {font:FONT_T, weight:400, color:YEL, stroke:OL, strokeW:30, ls:6});
    c.restore();
  }
});
})();
