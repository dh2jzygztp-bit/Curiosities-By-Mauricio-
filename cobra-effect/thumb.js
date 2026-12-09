'use strict';
// =====================================================================
//  THE COBRA EFFECT — YouTube thumbnail (1080×1920). Rendered by thumbnail.js.
//  One glance tells the story: ONE small cobra + a rupee coin, a red arrow,
//  and a whole SWARM of menacing cobras. A giant cobra strikes at the
//  camera, fangs out; Mauricio is shocked in front. Two words, one colour:
//  MORE COBRAS. Hot orange/red sky against dark olive snakes.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, fitSize, text, rng} = FX;
const {poly, dot, line, P, S} = NP;

function glowAt(c, x, y, r, inner, outer){
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(1, outer);
  c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2);
}

S.T('ce_thumb', (c, lt, s, X) => {
  const t = 1.7;
  const XX = Object.assign({}, X, {t, talk:() => 0, blink:() => 0});
  const CX = 600, CY = 1010;   // the giant cobra's head
  // --- blazing sky: yellow-orange behind the head, deep red then near-black at the edges
  const g = c.createRadialGradient(CX, CY, 30, CX, CY, 1400);
  g.addColorStop(0, '#FFF27A'); g.addColorStop(.22, '#FF9A1F'); g.addColorStop(.5, '#C2200E'); g.addColorStop(1, '#1A0303');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(CX, CY);
  for (let i = 0; i < 36; i += 2){ const a = i*TAU/36;
    poly(c, [[0, 0], [Math.cos(a)*2600, Math.sin(a)*2600], [Math.cos(a + TAU/36)*2600, Math.sin(a + TAU/36)*2600]], 'rgba(255,240,160,.09)', 0); }
  c.restore();
  // --- halo behind the giant
  glowAt(c, CX, CY - 40, 560, 'rgba(255,250,200,.75)', 'rgba(255,230,120,0)');
  // --- the SWARM: rows of cobras filling the ground behind the giant
  const rows = [[1240, .42, 9], [1380, .52, 7], [1540, .62, 6]];
  let i = 0;
  for (const [y, sc, n] of rows){
    for (let k = 0; k < n; k++){ const x = (k + .5)*W/n + ((i*37) % 50) - 25;
      CE.cobraVar(c, x, y, sc, i + 3, t + i*.3, {glow:true}); i++; }
  }
  // --- THE GIANT COBRA striking at the camera: full hood, jaws wide, fangs out
  const S0 = 1.75;
  CE.cobra(c, CX, CY + 40 + 640*S0, S0, {t, rise:1, hood:1, mouth:1, tongue:true, glow:true, sway:0, lean:0, tilt:-.06, hiss:false});
  // --- BEFORE: one little cobra + a rupee coin, in a white spotlight (bottom right)
  glowAt(c, 860, 1700, 250, 'rgba(255,255,255,.55)', 'rgba(255,255,255,0)');
  CE.cobra(c, 840, 1850, .34, {t, rise:.9, hood:.9, mouth:.1, sway:0, hiss:false});
  CE.coin(c, 960, 1790, 58, {rot:-.15});
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const arrow = (lw, col) => { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(900, 1590); c.bezierCurveTo(930, 1500, 920, 1440, 870, 1390); c.stroke(); };
  arrow(52, OL); arrow(32, '#FF1E1E');
  c.save(); c.translate(860, 1378); c.rotate(-.9);
  poly(c, [[-48, 20], [48, 20], [0, -50]], '#FF1E1E', 10); c.restore();
  c.restore();
  // --- Mauricio, terrified, bottom-left
  glowAt(c, 250, 1600, 380, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)');
  S.mBs(c, 250, 1640, 1.4, s, lt, XX, [[-9, 'shock', 'stop', [.6, -.7]]], {mute:true, p:{sweat:true}});
  // --- edge vignette
  const v = c.createRadialGradient(540, 1050, 640, 540, 1050, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  // --- two words, one colour
  const YEL = '#FFE14D';
  for (const [word, y] of [['MORE', 230], ['COBRAS', 480]]){
    const size = fitSize(c, word, 290, 990, FONT_T, 400);
    c.save(); c.translate(540, y); c.rotate(-.045);
    text(c, word, 14, 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:36, ls:6});
    text(c, word, 0, 0, size, {font:FONT_T, weight:400, color:YEL, stroke:OL, strokeW:30, ls:6});
    c.restore();
  }
});
})();
