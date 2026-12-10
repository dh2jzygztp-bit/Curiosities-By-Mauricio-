'use strict';
// =====================================================================
//  NO PAIN — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  The boy laughing on burning coals, Mauricio shocked in front, and
//  two words in one highlight colour: ZERO PAIN.
// =====================================================================
(function(){
const {W, H, OL, FONT_T, fitSize, text, icon} = FX;
const {grad, layer, camAt, SET, P, S} = NP;

S.T('np_thumb', (c, lt, s, X) => {
  const t = 2.3;  // a fixed moment, so the idle motion looks natural
  const XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const cam = camAt([[0, 40, 0, 1.06]], 0);
  SET.street(c, t, cam, {seed:6, cart:false, rickX:1500});
  layer(c, cam, 1, c => {
    for (const [who, x, e] of [['man2', -110, 'shock'], ['woman3', 170, 'wow'], ['vendor', 960, 'scream'], ['man3', 1200, 'shock']])
      S.g(c, who, x, 1500, .85, s, lt, XX, [[-9, e, 'up|up']]);
    P.coals(c, 660, 1730, 1500, t);
    // heat glow over the pit (a gradient, not a blur)
    c.save(); const g = c.createRadialGradient(660, 1720, 0, 660, 1720, 640); g.addColorStop(0, 'rgba(255,150,40,.45)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g;
    c.fillRect(0, 1000, 1400, 1100); c.restore();
    for (const [fx, sc] of [[150, .5], [380, .56], [930, .56], [1150, .5]]) icon(c, 'fire', fx, 1690, sc, t + fx);
    S.g(c, 'boy', 660, 1715, 1.35, s, lt, XX, [[-9, 'laugh', 'cheerL|cheer']]);
    for (const fx of [560, 770]) icon(c, 'fire', fx, 1760, .44, t + fx*2);
  });
  layer(c, cam, 1.35, c => NP.crowdBack(c, t, 2020, 8, 5));
  // Mauricio in front, shocked
  S.mB(c, 200, 1690, 1.6, s, lt, XX, [[-9, 'shock', 'cheeks']], {mute:true});
  // darken the top a little so the words pop
  c.fillStyle = grad(c, 0, 0, 0, 900, [[0, 'rgba(20,10,5,.4)'], [1, 'rgba(20,10,5,0)']]); c.fillRect(0, 0, W, 900);
  // the two words, one colour
  const YEL = '#FFE14D';
  for (const [word, y] of [['ZERO', 330], ['PAIN', 640]]){
    const size = fitSize(c, word, 330, 900, FONT_T, 400);
    text(c, word, 540 + 14, y + 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:34, ls:6});
    text(c, word, 540, y, size, {font:FONT_T, weight:400, color:YEL, stroke:OL, strokeW:30, ls:6});
  }
});
})();
