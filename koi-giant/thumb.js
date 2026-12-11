'use strict';
// =====================================================================
//  KOI GIANT — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  The giant, creepy koi bursting out of the lake, the TINY photo of it with an arrow pointing at the monster,
//  Mauricio shocked in front, and two words in one highlight colour: GIANT KOI.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, fitSize, text} = FX;
const {poly, line, grad, layer, camAt, SET, P, S} = NP;

// a thick arrow: curved shaft + head, black outline, one fill colour
const arrow = (c, x0, y0, cx, cy, x1, y1, col) => {
  const a = Math.atan2(y1 - cy, x1 - cx), bx = x1 - Math.cos(a)*70, by = y1 - Math.sin(a)*70;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, bx, by); c.lineWidth = 50; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, bx, by); c.lineWidth = 30; c.strokeStyle = col; c.stroke();
  c.restore();
  const nx = -Math.sin(a), ny = Math.cos(a), pts = [[x1, y1], [bx + nx*62, by + ny*62], [bx - nx*62, by - ny*62]];
  poly(c, pts, col, 12);
};

S.T('kj_thumb', (c, lt, s, X) => {
  const t = 2.6;  // a fixed moment, so the idle motion looks natural
  const XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const cam = camAt([[0, 0, 250, 1.08]], 0);
  SET.lake(c, t, cam, {dock:false, dusk:.8, fog:.4, ducks:false, flies:false, mid:c => { P.wsplash(c, 520, 1500, 2.4, .62, {seed:5}); }});
  layer(c, cam, 1, c => {
    // the giant koi leaps out of the water, mouth wide open
    P.koi(c, 470, 1290, 1.9, t, {kind:'giant', expr:'gape', look:[1, 0], rot:-.17, wag:2.6, flip:false});
  });
  // darken the top a little so the words pop
  c.fillStyle = grad(c, 0, 0, 0, 900, [[0, 'rgba(8,10,30,.55)'], [1, 'rgba(8,10,30,0)']]); c.fillRect(0, 0, W, 900);
  // the TINY photo of the baby koi, with an arrow to the monster
  c.save(); c.translate(870, 1500); c.rotate(.1); c.scale(1.2, 1.2); P.polaroid(c, 0, 0, 1, 0, 1, t, {label:'TINY!'}); c.restore();
  arrow(c, 770, 1370, 690, 1230, 650, 1085, '#FF3B30');
  // Mauricio in front, shocked
  S.mBh(c, 225, 1735, 1.7, s, lt, XX, [[-9, 'shock', 'cheeks']], {mute:true});
  // the two words, one colour
  const YEL = '#FFE14D', words = ['GIANT', 'KOI'];
  const size = fitSize(c, words[0], 330, 900, FONT_T, 400);
  [[words[0], 330], [words[1], 640]].forEach(([word, y]) => {
    text(c, word, 540 + 14, y + 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:34, ls:6});
    text(c, word, 540, y, size, {font:FONT_T, weight:400, color:YEL, stroke:OL, strokeW:30, ls:6});
  });
});
})();
