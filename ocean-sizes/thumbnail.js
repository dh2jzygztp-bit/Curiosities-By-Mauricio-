// YouTube thumbnail for "Ocean sizes" (1080×1920).
// Render from the kit folder, then copy the frame next to this file:
//   node tools/stills.js ../ocean-sizes/thumbnail.js ../ocean-sizes/out/thumb 0.5
//   ffmpeg -y -v error -i ../ocean-sizes/out/thumb/t000.50.jpg -q:v 2 ../ocean-sizes/thumbnail.jpg
//
// One glance tells the story: Mauricio the diver, in shock, holds up one finger with
// the tiny pink pygmy seahorse on it; a fat red arrow goes from the seahorse to the
// blue whale's GIANT eye, which fills the frame in a bright cyan halo, right above its
// open mouth. Two words in one colour: TINY / TITAN.
//
// This one file is both the config and the template: the player loads it first (the
// VIDEO call), then again as the last include, when chars.js has made OS, to add os_thumb.
if (typeof OS === 'undefined') VIDEO({
  title: 'Ocean sizes — thumbnail',
  include: ['base.js', 'chars.js', 'thumbnail.js'],
  total: 1,
  noBlur: true,
  fade: false,
  captions: false,
  cutSfx: false,
  vignette: 0,     // keep both words exactly the same yellow
  grain: 0,
  punch: 0,
  shots: [{tpl:'os_thumb', dur:1}],
});
else (function(){
const {W, H, TAU, OL, FONT_T, fitSize, text, rng} = FX;
const {poly, dot, line, grad, P, S} = NP;

function glowAt(c, x, y, r, inner, outer, op){
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(1, outer);
  c.save(); if (op) c.globalCompositeOperation = op; c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2); c.restore();
}
// small white size label with a dark outline
function label(c, s, x, y, size, rot){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  text(c, s, 0, 0, size, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:16, ls:2});
  c.restore();
}

// a louder blue whale than the video's, so it pops in the feed
const WHC = {top:'#1F4F93', mid:'#3574BE', belly:'#6FA9DE', pleat:'#8CC0EA', spot:'#93ABC2', dark:'#16336A'};

S.T('os_thumb', (c, lt, s, X) => {
  const t = 1.3;
  const EX = 760, EY = 870, ER = 160;          // the whale's giant eye
  const MX = 470, MY = 1450, MS = 1.2;         // Mauricio's head centre and scale
  const ARM_L = {w:[205, -140], r:-.12, g:'point'};   // his LEFT arm (screen left) up, one finger raised
  // his fingertip, from the bust rig's arm and 'point' hand geometry (head radius 100 units; the left side is mirrored)
  const th = ARM_L.r, hx = ARM_L.w[0] + Math.sin(th)*50, hy = ARM_L.w[1] - Math.cos(th)*50;
  const TX = MX - MS*(hx + 1.05*(-27*Math.cos(th) + 135*Math.sin(th))), TY = MY + MS*(hy + 1.05*(-27*Math.sin(th) - 135*Math.cos(th)));
  const SS = .9;                                // seahorse scale (~270 px tall)
  const SX = TX - 18*SS, SY = TY - 150*SS;      // its curled tail sits on the fingertip

  // --- deep water: bright cyan around the eye, almost black-blue at the edges
  const g = c.createRadialGradient(EX - 120, EY - 80, 40, EX - 120, EY - 80, 1500);
  g.addColorStop(0, '#8CF6FF'); g.addColorStop(.25, '#1FA3E0'); g.addColorStop(.55, '#0B4C9E'); g.addColorStop(1, '#020B26');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // light rays from the surface
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 7; i++){ const x0 = 80 + i*170; poly(c, [[x0 - 40, -20], [x0 + 40, -20], [x0 + 260, 1100], [x0 + 120, 1100]], 'rgba(170,240,255,.10)', 0); }
  c.restore();

  // --- THE BLUE WHALE, facing left, its mouth gaping open across the frame right under the giant
  //     eye, toward Mauricio. The corner of the mouth (with its own small eye and the flippers) is
  //     just off the right edge.
  const WS = 2.6, HXW = 1150, HYW = EY + 215;  // corner of the mouth on screen
  OS.whale(c, HXW + 390*WS, HYW - 58*WS, WS, {t, jaw:1, swim:0, flip:true, cols:WHC, mouthFn:cc => {
    // a pink tongue on the lower jaw, then a light baleen fringe hanging from the upper lip
    cc.save(); cc.translate(690, 150); cc.rotate(.42); cc.beginPath(); cc.ellipse(0, 0, 250, 48, 0, 0, TAU); OS.fs(cc, '#F0587A', 6);
    cc.strokeStyle = 'rgba(150,20,50,.6)'; cc.lineWidth = 6; cc.beginPath(); cc.moveTo(-200, -4); cc.quadraticCurveTo(0, 10, 200, -4); cc.stroke(); cc.restore();
    // baleen: a comb of narrow plates (blue whales have no teeth), with a frayed bristly edge
    for (let i = 0; i < 58; i++){ const u = i/57, bx = 430 + (990 - 430)*u, by = 54 - u*30 + Math.sin(u*Math.PI)*24, L = 40 + 30*Math.sin(u*Math.PI)*(.9 + .1*Math.sin(i*2.7));
      cc.beginPath(); cc.moveTo(bx - 4.5, by - 8); cc.lineTo(bx + 4.5, by - 8); cc.lineTo(bx + 3, by + L); cc.lineTo(bx - 3, by + L); cc.closePath(); OS.fs(cc, i % 2 ? '#E8DFC9' : '#D6CCB4', 2.5);
      cc.strokeStyle = '#B9AE95'; cc.lineWidth = 1.6; for (const dx of [-2.5, 0, 2.5]){ cc.beginPath(); cc.moveTo(bx + dx, by + L - 2); cc.lineTo(bx + dx*1.8, by + L + 9); cc.stroke(); } }
  }});

  // --- cyan halo + the GIANT eye, kept above the upper lip (same transform as OS.whale, swim 0)
  c.save(); const base = c.getTransform();
  c.translate(HXW + 390*WS, HYW - 58*WS + Math.sin(t*.9)*10); c.rotate(Math.sin(-1)*.012); c.scale(-WS, WS);
  c.beginPath(); c.moveTo(390, 58); c.quadraticCurveTo(720, 70, 1000, 10); c.lineTo(1400, 10); c.lineTo(1400, -1200); c.lineTo(-400, -1200); c.lineTo(-400, 58); c.closePath();
  c.setTransform(base); c.clip();
  c.save(); c.scale(1, .78); glowAt(c, EX, EY/.78, 430, 'rgba(120,250,255,.95)', 'rgba(0,200,255,0)', 'screen'); c.restore();
  glowAt(c, EX, EY, 300, 'rgba(255,255,255,.5)', 'rgba(150,255,255,0)', 'screen');
  OS.whaleEye(c, EX, EY, ER, {t});
  c.restore();
  // a crisp dark upper lip between the skin and the baleen
  c.save(); c.translate(HXW + 390*WS, HYW - 58*WS + Math.sin(t*.9)*10); c.rotate(Math.sin(-1)*.012); c.scale(-WS, WS);
  c.beginPath(); c.moveTo(390, 58); c.quadraticCurveTo(720, 70, 1000, 10); c.lineWidth = 13/WS; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); c.restore();

  // --- edge vignette (deep blue) so the eye goes straight to the middle
  const v = c.createRadialGradient(560, 1000, 520, 560, 1000, 1250); v.addColorStop(0, 'rgba(2,10,40,0)'); v.addColorStop(1, 'rgba(2,10,40,.62)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);

  // bubbles drifting up past the whale
  for (const [bx, by, br] of [[90, 760, 20], [60, 690, 13], [110, 630, 9], [1000, 1480, 18], [1030, 1410, 12], [990, 1350, 8]]){
    dot(c, bx, by, br, 'rgba(255,255,255,.3)', 5); dot(c, bx - br*.35, by - br*.35, br*.3, '#FFFFFF', 0); }

  // --- Mauricio the diver, in shock, holding up one finger
  glowAt(c, MX, MY - 40, 420, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)');
  OS.diverBust(c, MX, MY, MS, {t, expr:'shock', poseObj:{L:ARM_L, R:'down'}, talk:0, blink:false, look:[-.55, -.85], tilt:.05, shake:0, bubbles:false});

  // --- the tiny pygmy seahorse on his fingertip, in a white glow
  glowAt(c, SX + 10, SY - 10, 230, 'rgba(255,255,255,.9)', 'rgba(255,255,255,0)');
  OS.seahorse(c, SX, SY, SS, {t, look:[.5, -.4], rot:.04});

  // --- a fat red arrow from the seahorse up and over to the eye
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const A0 = [SX + 40, SY - 170], C1 = [SX + 60, SY - 370], C2 = [EX - 360, EY - 350], A1 = [EX - 250, EY - 140];
  const arrow = (lw, col) => { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(A0[0], A0[1]); c.bezierCurveTo(C1[0], C1[1], C2[0], C2[1], A1[0], A1[1]); c.stroke(); };
  arrow(64, OL); arrow(40, '#FF1E1E');
  const ang = Math.atan2(A1[1] - C2[1], A1[0] - C2[0]);
  c.save(); c.translate(A1[0], A1[1]); c.rotate(ang - Math.PI/2);
  poly(c, [[-62, -10], [62, -10], [0, 76]], '#FF1E1E', 12); c.restore();
  c.restore();

  // --- small size labels (white, dark outline)
  label(c, '1.5 cm', SX - 140, SY + 75, 58, .06);
  label(c, '30 m', EX + 150, EY + 250, 84, -.06);

  // --- the two words, one colour, tilted a touch for energy
  const YEL = '#FFE14D';
  for (const [word, y, max] of [['TINY', 185, 235], ['TITAN', 430, 320]]){
    const size = fitSize(c, word, max, 990, FONT_T, 400);
    c.save(); c.translate(540, y); c.rotate(-.045);
    text(c, word, 14, 18, size, {font:FONT_T, weight:400, color:OL, stroke:OL, strokeW:36, ls:6});
    text(c, word, 0, 0, size, {font:FONT_T, weight:400, color:YEL, stroke:OL, strokeW:30, ls:6});
    c.restore();
  }
});
})();
