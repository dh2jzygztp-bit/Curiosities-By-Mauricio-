'use strict';
// =====================================================================
//  GOLDFISH — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  One glance tells the story: the tiny goldfish in its bowl, a red arrow,
//  and the SAME fish (white heart spot) grown into a giant with its jaws
//  open, in a bright halo inside toxic green lake water, with dark goldfish
//  shapes lurking behind. Mauricio in his bucket hat is shocked in front.
//  Two words in one colour: MONSTER FISH. Loud, saturated colours:
//  hot orange fish against neon green, a red arrow, yellow words.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, fitSize, text, rng} = FX;
const {poly, dot, line, P, S} = NP;

function glowAt(c, x, y, r, inner, outer){
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(1, outer);
  c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2);
}

S.T('gf_thumb', (c, lt, s, X) => {
  const t = 1.7;
  const XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const FX0 = 590, FY0 = 1060;   // the giant fish
  // --- toxic green water: hot lime around the fish, almost black at the edges
  const g = c.createRadialGradient(FX0, FY0, 30, FX0, FY0, 1400);
  g.addColorStop(0, '#E9FF4D'); g.addColorStop(.28, '#5CD63A'); g.addColorStop(.6, '#0E6B35'); g.addColorStop(1, '#021208');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // sun-ray burst from the fish
  c.save(); c.translate(FX0, FY0);
  for (let i = 0; i < 36; i += 2){ const a = i*TAU/36;
    poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/36)*2600, Math.sin(a + TAU/36)*2600]], 'rgba(255,255,200,.07)', 0); }
  c.restore();
  // murky mud flecks drifting in the water
  const R = rng(11); c.fillStyle = 'rgba(40,60,10,.35)';
  for (let i = 0; i < 70; i++){ c.beginPath(); c.arc(R()*W, 650 + R()*1270, 3 + R()*7, 0, TAU); c.fill(); }
  // weeds on both sides at the bottom
  P.plant(c, 70, 1960, 1.4, t, {col:'#1E7B34', n:3});
  P.plant(c, 1030, 1960, 1.3, t + 2, {col:'#1E7B34', n:3});
  // --- dark goldfish lurking behind, glowing eyes (more of them out there...)
  P.fish(c, 150, 760, .55, t, {dark:true, expr:'evil', alpha:.9});
  P.fish(c, 960, 700, .45, t + 1, {dark:true, expr:'evil', flip:true, alpha:.85});
  P.fish(c, 990, 1420, .6, t + 2, {dark:true, expr:'evil', flip:true, alpha:.9});
  // minnows fleeing to the edges
  P.minifish(c, 70, 1300, .55, t, {flip:true});
  P.minifish(c, 140, 1370, .45, t + .5, {flip:true});
  P.minifish(c, 1010, 900, .5, t + 1);
  // --- the halo behind the giant
  glowAt(c, FX0, FY0, 600, 'rgba(255,255,220,.95)', 'rgba(255,250,170,0)');
  // shock lines around the giant
  c.save(); c.translate(FX0, FY0); c.lineCap = 'round';
  for (let i = 0; i < 14; i++){ const a = i*TAU/14 + .1, r0 = 470, r1 = 560 + (i % 2)*50;
    line(c, [[Math.cos(a)*r0, Math.sin(a)*r0*.8], [Math.cos(a)*r1, Math.sin(a)*r1*.8]], 14, OL);
    line(c, [[Math.cos(a)*r0, Math.sin(a)*r0*.8], [Math.cos(a)*r1, Math.sin(a)*r1*.8]], 7, '#FFFFFF'); }
  c.restore();
  // --- THE GIANT GOLDFISH: same white heart spot, jaws wide open
  P.fish(c, FX0, FY0, 1.72, t, {expr:'evil', rot:-.07, wag:7});
  // ...with BIG open jaws cut into its face: teeth all round and a tongue
  c.save(); c.translate(FX0, FY0); c.rotate(-.07); c.scale(1.72, 1.72); c.lineJoin = 'round';
  const jaw = () => { c.beginPath(); c.moveTo(96, 24); c.quadraticCurveTo(130, -40, 176, -58); c.lineTo(190, 104); c.quadraticCurveTo(130, 92, 96, 24); c.closePath(); };
  jaw(); c.fillStyle = '#4A0A0A'; c.fill();
  c.save(); jaw(); c.clip(); c.fillStyle = '#E8455A'; c.beginPath(); c.ellipse(150, 92, 52, 26, -.2, 0, TAU); c.fill();
  c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 3;
  for (let k = 0; k < 4; k++){ const u = .18 + k*.22, x = 96 + (176 - 96)*u, y = 24 + (-58 - 24)*u - 10*Math.sin(u*Math.PI);
    c.beginPath(); c.moveTo(x - 10, y - 6); c.lineTo(x + 2, y + 24); c.lineTo(x + 12, y - 6); c.closePath(); c.fill(); c.stroke(); }
  for (let k = 0; k < 4; k++){ const u = .18 + k*.22, x = 96 + (190 - 96)*u, y = 24 + (104 - 24)*u + 4*Math.sin(u*Math.PI);
    c.beginPath(); c.moveTo(x - 10, y + 6); c.lineTo(x + 2, y - 22); c.lineTo(x + 12, y + 6); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
  jaw(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.restore();
  // bubbles from its mouth
  for (const [bx, by, br] of [[930, 930, 22], [965, 860, 15], [940, 790, 11], [985, 735, 8]]){ dot(c, bx, by, br, 'rgba(255,255,255,.35)', 5); dot(c, bx - br*.35, by - br*.35, br*.3, '#FFFFFF', 0); }
  // --- the tiny goldfish in its bowl, and a fat red arrow up to the giant
  glowAt(c, 860, 1650, 260, 'rgba(255,255,255,.45)', 'rgba(255,255,255,0)');
  P.bowl(c, 860, 1680, .95, t, {fishS:1.05});
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const arrow = (lw, col) => { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(735, 1600); c.bezierCurveTo(660, 1560, 640, 1480, 690, 1420); c.stroke(); };
  arrow(52, OL); arrow(32, '#FF1E1E');
  c.save(); c.translate(700, 1405); c.rotate(-.75);
  poly(c, [[-48, 20], [48, 20], [0, -50]], '#FF1E1E', 10); c.restore();
  c.restore();
  // --- Mauricio in his bucket hat, shocked, bottom-left
  glowAt(c, 250, 1600, 380, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)');
  S.mBh(c, 250, 1610, 1.4, s, lt, XX, [[-9, 'shock', 'stop', [.6, -.7]]], {mute:true, p:{sweat:true}});
  // --- edge vignette so the eye goes to the middle
  const v = c.createRadialGradient(540, 1050, 620, 540, 1050, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  // --- the two words, one colour, tilted a touch for energy
  const YEL = '#FFE14D';
  for (const [word, y] of [['MONSTER', 250], ['FISH', 520]]){
    const size = fitSize(c, word, 290, 990, FONT_T, 400);
    c.save(); c.translate(540, y); c.rotate(-.045);
    text(c, word, 14, 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:36, ls:6});
    text(c, word, 0, 0, size, {font:FONT_T, weight:400, color:YEL, stroke:OL, strokeW:30, ls:6});
    c.restore();
  }
});
})();
