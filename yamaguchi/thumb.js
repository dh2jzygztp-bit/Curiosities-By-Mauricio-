'use strict';
// =====================================================================
//  YAMAGUCHI — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  Built to pop in the Shorts feed: orange-and-teal contrast. A deep blue
//  sky with light rays, two glowing orange mushroom clouds, Yamaguchi
//  bandaged and cheering in a bright halo, Mauricio shocked in front,
//  and two words in one colour: BOMBED TWICE.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, fitSize, text} = FX;
const {grad, layer, camAt, box, poly, dot, line, P, S} = NP;

function glowAt(c, x, y, r, inner, outer){
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(1, outer);
  c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2);
}

S.T('ym_thumb', (c, lt, s, X) => {
  const t = 2.3;  // a fixed moment, so the idle motion looks natural
  const XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  // --- sky: saturated blue, darker at the top so the yellow words pop
  c.fillStyle = grad(c, 0, 0, 0, 1400, [[0, '#071E6B'], [.45, '#1460D8'], [1, '#4FC3FF']]); c.fillRect(0, 0, W, H);
  // light rays from behind Yamaguchi's head
  c.save(); c.translate(680, 1150);
  for (let i = 0; i < 28; i++){ if (i % 2) continue; const a = i*TAU/28 + .05;
    poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/28)*2600, Math.sin(a + TAU/28)*2600]], 'rgba(255,255,255,.09)', 0); }
  c.restore();
  // --- two glowing orange mushroom clouds
  for (const [x, seed] of [[175, 280], [905, 800]]){
    glowAt(c, x, 980, 420, 'rgba(255,170,40,.75)', 'rgba(255,120,20,0)');
    P.mushroom(c, x, 1330, .82, 1, t, {seed, col:'#FFC046', dark:'#FF7B1C'});
  }
  // --- city skyline in deep navy
  for (let i = 0; i < 9; i++){
    const x = -60 + i*140, h = 120 + (i*53 % 90), y = 1330 - h;
    box(c, x, y, 128, h + 120, '#16236B', 6, 4);
    poly(c, [[x - 24, y + 4], [x + 64, y - 60], [x + 152, y + 4]], '#0D164A', 6);
    for (let k = 0; k < 2; k++) box(c, x + 22 + k*50, y + 40, 34, 34, '#FFD166', 4, 4);
  }
  // --- ground: warm orange plaza lit by the clouds
  c.fillStyle = grad(c, 0, 1380, 0, H, [[0, '#FF9F2E'], [1, '#E2541B']]); c.fillRect(0, 1380, W, H - 1380);
  line(c, [[0, 1380], [W, 1380]], 9, OL);
  for (let i = 0; i < 7; i++){ const yy = 1450 + i*80; line(c, [[0, yy], [W, yy]], 4, 'rgba(160,50,10,.35)'); }
  // --- bright halo behind Yamaguchi so his face is the first thing you see
  glowAt(c, 680, 1180, 440, 'rgba(255,255,225,.9)', 'rgba(255,240,160,0)');
  const cam = camAt([[0, 0, 0, 1]], 0);
  layer(c, cam, 1, c => {
    for (const [who, x, e] of [['clerk', 95, 'shock'], ['lady', 975, 'wow']])
      S.g(c, who, x, 1760, .9, s, lt, XX, [[-9, e, 'up|up']]);
    S.yama(c, 680, 1980, 1.75, s, lt, XX, [[-9, 'happy', 'cheer|cheer']], {band:true});
  });
  // Mauricio in front, shocked
  S.mB(c, 250, 1660, 1.6, s, lt, XX, [[-9, 'shock', 'cheeks', [.5, -.2]]], {mute:true});
  // a red arrow from the words to Yamaguchi
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const arrow = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(250, 820); c.quadraticCurveTo(300, 1010, 470, 1060); c.stroke();
    c.beginPath(); c.moveTo(420, 990); c.lineTo(490, 1066); c.lineTo(400, 1110); c.stroke(); };
  arrow(OL, 58); arrow('#FF2D2D', 34); c.restore();
  // the two words, one colour
  const YEL = '#FFE14D';
  for (const [word, y] of [['BOMBED', 330], ['TWICE', 640]]){
    const size = fitSize(c, word, 300, 960, FONT_T, 400);
    text(c, word, 540 + 14, y + 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:34, ls:6});
    text(c, word, 540, y, size, {font:FONT_T, weight:400, color:YEL, stroke:OL, strokeW:30, ls:6});
  }
});
})();
