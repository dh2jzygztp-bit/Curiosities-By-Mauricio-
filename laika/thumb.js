'use strict';
// =====================================================================
//  LAIKA — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  Orange-and-blue contrast: a night sky turning to dawn, the R-7
//  blasting off in a column of fire, Laika's big worried face in her
//  space helmet inside a bright halo, Mauricio shocked in front with
//  his tea flying, and two words in one colour: NO RETURN.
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
  // --- sky: deep blue at the top, burning orange at the horizon
  c.fillStyle = grad(c, 0, 0, 0, 1500, [[0, '#071E6B'], [.5, '#1A3FA8'], [.8, '#C2477A'], [1, '#FF8A3D']]); c.fillRect(0, 0, W, H);
  SET.stars(c, t, 90, 7, 0, 0, W, 900, 1);
  // light rays from behind Laika
  c.save(); c.translate(390, 1080);
  for (let i = 0; i < 28; i++){ if (i % 2) continue; const a = i*TAU/28 + .05;
    poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/28)*2600, Math.sin(a + TAU/28)*2600]], 'rgba(255,255,255,.08)', 0); }
  c.restore();
  // --- the rocket blasting off on the right
  glowAt(c, 820, 1560, 520, 'rgba(255,190,80,.85)', 'rgba(255,120,20,0)');
  c.save(); c.translate(820, 1490); c.rotate(.06); P.r7(c, 0, 0, .8, t, {flame:1.35, laika:true}); c.restore();
  P.sparks(c, 840, 1600, t, 22, 5, '#FFD43B', 1.4);
  // ground + launch smoke filling the bottom
  c.fillStyle = grad(c, 0, 1560, 0, H, [[0, '#7A4A6E'], [1, '#3A2A4E']]); c.fillRect(0, 1560, W, H - 1560); line(c, [[0, 1560], [W, 1560]], 9, OL);
  P.smoke(c, 820, 1760, 1, t, {spread:640, n:18, s:.85, seed:4});
  P.smoke(c, 200, 1900, 1, t, {spread:420, n:10, s:.8, seed:11});
  // --- Laika's face in a bright halo
  glowAt(c, 390, 1080, 420, 'rgba(255,255,225,.95)', 'rgba(255,240,160,0)');
  P.laikaFace(c, 390, 1080, 1.55, t, {helmet:true, sad:true, tilt:-.08});
  // --- Mauricio in front, shocked, his tea flying out of the cup
  S.mB(c, 300, 1620, 1.35, s, lt, XX, [[-9, 'shock', 'cheeks', [.4, -.4]]], {mute:true});
  P.teacup(c, 640, 1430, 1.4, 1.9, 0);
  for (const [dx, dy, r] of [[-60, -80, 26], [-120, -150, 20], [-30, -200, 16], [-180, -110, 14], [-90, -260, 12]]){ dot(c, 640 + dx*.9, 1430 + dy*.7, r, '#9C6B2F', 5); }
  // a red arrow from the words to Laika
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const arrow = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(860, 760); c.quadraticCurveTo(860, 900, 700, 960); c.stroke();
    c.beginPath(); c.moveTo(760, 900); c.lineTo(690, 964); c.lineTo(780, 1010); c.stroke(); };
  arrow(OL, 58); arrow('#FF2D2D', 34); c.restore();
  // the two words, one colour
  const YEL = '#FFE14D';
  for (const [word, y] of [['NO', 300], ['RETURN', 590]]){
    const size = fitSize(c, word, 300, 960, FONT_T, 400);
    text(c, word, 540 + 14, y + 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:34, ls:6});
    text(c, word, 540, y, size, {font:FONT_T, weight:400, color:YEL, stroke:OL, strokeW:30, ls:6});
  }
});
})();
