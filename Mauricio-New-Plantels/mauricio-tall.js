'use strict';
// =====================================================================
//  MAURICIO — TOON RIG ("tall")
//
//  The same Mauricio (white round head, dark tuft, green jacket with the "?" pin, orange trousers, white gloves)
//  redrawn like the cartoon on the rabbits-australia thumbnail:
//    - a big round head with HUGE white eyes and tall black oval pupils, floating eyebrows and a giant open grin
//      (white teeth band, dark mouth, pink tongue) — MAU.toonHead, all 27 expressions
//    - one thick outline everywhere and flat colours (no shading)
//    - a short A-line field jacket (notched lapels, two flap pockets, cream shirt) with WIDE sleeves ending in a rolled
//      cuff, then thin black noodle forearms and long-fingered white gloves
//    - very long thin trousers and big round boots
//
//    MAU.tallFull(c, x, y, s, p)   full body. (x,y) = where the soles touch the ground.  s=1 -> ~800 px from the
//                                  soles to the top of the head (a hat adds ~50).  Same params as MAU.mauFull, so
//                                  templates can switch with style:'tall':
//                                    expr, talk, blink, t, look, tilt, headX, headY, lean, flip, hair, over(c,t),
//                                    armL/armR ('name' or [shoulder angle, elbow bend, 'glove', inFrontOfHead]),
//                                    legL/legR (swing the leg out, rad), kneeL/kneeR (0..1 lift the foot), walk (phase,
//                                    radians), hop, noShadow, hold(c,{AL,AR}), pointer, shake.
//    MAU.tallBust(c, x, y, s, p)   head and shoulders, same placement and params as MAU.mauBust (x,y = head centre,
//                                  head radius = 100*s; pose names from MAU.POSES).  MAU.mauBust hands over to it
//                                  when p.style is 'tall' (or 'toon'), which is what `style:'tall'` in the templates does.
//    MAU.toonHead(c, p)            just the head (radius 100, at the origin), same params as MAU.mauHead.
//    MAU.toonHand(c, x, y, s, rot, gesture, mirror, ow)   the long-fingered glove (gestures: open fist point thumb peace chin claw).
//    MAU.TALL_ARMS                 arm presets for this body: the names of MAU.ARMS retuned for it, plus
//                                  low bow out wide vee hooray cheerL hug clap beg hold cross cheek cheeks mouth
//    MAU.tallMixArm(a, b, k)       blends two arm presets (templates use it to swing the arms between beats)
//    MAU.tallReach(x, y, pick)     arm [angle, bend] whose wrist lands on (x, y) (body coordinates, feet at 0,0, x
//                                  outwards for the arm's own side). pick = which side the elbow goes:
//                                  'down' (default) | 'out' | 'up' | 'in'.  Use it to grab a prop or point at a spot.
//    MAU.TALL_K                    .84: the scale that gives the SAME head size as MAU.mauFull (templates multiply
//                                  `s` by it when a shot says style:'tall').
//
//  Loaded right after mauricio.js (see player.html).
// =====================================================================
(function(){
const {OL, M, EXPR, circ, hairPath, laughK} = MAU;
const TAU = Math.PI*2;
const K = Object.assign({}, M, {
  shirtT:'#F3EAD3', shirtD:'#DCCFB2', boot:'#2B2832', bootL:'#4B4655', sole:'#8F6E45', soleD:'#5E4529',
  cuff:'#215C3E', button:'#CFE86A', glove:'#FFFFFF', mouthIn:'#3A0F12',
});

// ---------------------------------------------------------------- body geometry (design units, feet at y = 0)
const SH_Y = -580;        // shoulder line (base of the neck)
const HEM_Y = -382;       // jacket hem
const HIP_Y = -380;       // where the legs start
const HEAD_Y = -694;      // head centre
const HEAD_S = 1.08;      // head scale (radius 108)
const SX = 88;            // shoulder joint, x (the outer corner of the jacket)
const SY = SH_Y + 28;     // shoulder joint, y
const L1 = 128, L2 = 112; // wide sleeve, thin forearm
const SEG = 147;          // thigh, shin
const ANKLE = 80;         // ankle height above the ground when the leg is straight
const HAND_S = .8;        // glove scale
const HIP_X = 38;         // legs start this far from the middle
const STANCE = .11;       // default outward swing of the legs (rad)
const SLEEVE = 30;        // sleeve radius
const NOODLE = 14;        // forearm thickness

// ---------------------------------------------------------------- arms
// preset = [shoulder angle (0 = down, 1.57 = horizontal, + = up/out), elbow bend (+ = forearm out/up, - = forearm in/down), glove, inFrontOfHead?]
function reach(tx, ty, pick){
  const dx = tx - SX, dy = ty - SY; let d = Math.hypot(dx, dy);
  const lo = Math.abs(L1 - L2) + 1, hi = L1 + L2 - 1; const dd = Math.min(hi, Math.max(lo, d));
  const a = (L1*L1 - L2*L2 + dd*dd)/(2*dd), h = Math.sqrt(Math.max(0, L1*L1 - a*a)), ux = dx/(d || 1), uy = dy/(d || 1);
  const cands = [[-uy, ux], [uy, -ux]].map(n => [SX + a*ux + h*n[0], SY + a*uy + h*n[1]]);
  const key = {out:E => E[0], down:E => E[1] + .4*E[0], up:E => -E[1], in:E => -E[0]}[pick || 'down'];   // 'down' leans outwards when the arm hangs straight
  const E = cands.sort((p, q) => key(q) - key(p))[0];
  const a0 = Math.atan2(E[0] - SX, E[1] - SY), aa = Math.atan2(tx - E[0], ty - E[1]);
  let bend = aa - a0; while (bend > Math.PI) bend -= TAU; while (bend < -Math.PI) bend += TAU;
  return [+a0.toFixed(3), +bend.toFixed(3)];
}
const at = (x, y, pick, g, front) => { const r = reach(x, y, pick); r.push(g || 'open'); if (front) r.push(true); return r; };

const TALL_ARMS = {
  down:[.26, .06, 'open'],  relax:[.34, -.12, 'open'], low:[.62, .22, 'open'], bow:[.4, -.2, 'open'],
  // hands on the hips, fist at the chest, thumbs up, hand on the chin (drawn over the head)
  hips: at(122, -420, 'out', 'fist'), fist: at(100, -468, 'out', 'fist'), thumb:[.5, 2.64, 'thumb'],
  chin: at(62, -545, 'down', 'chin', true), cheek: at(112, -630, 'out', 'chin', true), cheeks: at(136, -604, 'out', 'open', true), mouth: at(58, -598, 'out', 'fist', true),
  // reaching out
  point:[1.9, -.08, 'point'], pointHi:[2.45, -.05, 'point'], fwd:[1.55, .08, 'open'], out:[1.57, 0, 'open'], wide:[1.85, .05, 'open'],
  vee:[2.25, .1, 'open'], up:[2.85, .1, 'open'], wave:[2.55, .6, 'open'], cheer:[2.7, .15, 'fist'], cheerL:[2.9, .2, 'fist'], hooray:[1.85, .65, 'open'],
  // elbows in
  shrug:[.55, 1.2, 'open'], hug: at(-8, -500, 'down', 'fist'), clap: at(46, -466, 'down', 'open'), beg: at(56, -498, 'down', 'open'), hold: at(66, -440, 'down', 'fist'),
  cross: at(-30, -520, 'down', 'fist'),
};
const isDown = a => !a || a === 'down' || (Array.isArray(a) && Math.abs(a[0] - TALL_ARMS.down[0]) < .03 && Math.abs(a[1] - TALL_ARMS.down[1]) < .03);
const armSpec = a => typeof a === 'string' ? (TALL_ARMS[a] || MAU.ARMS[a] || TALL_ARMS.down) : (a || TALL_ARMS.down);

// ---------------------------------------------------------------- little drawing helpers
function ln2(c, pts, w, col){ c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function seg(c, pts, w, col, ow){ ln2(c, pts, w + ow, OL); ln2(c, pts, w, col); }
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };

// ================================================================= THE TOON HEAD
// Same contract as MAU.mauHead (radius 100, centre at the origin, all the EXPR expressions, p.hair / p.hairBack / p.over),
// drawn like the thumbnail cartoon: huge eyes (white, thick ring, tall black oval pupil, no highlight), short thick floating
// eyebrows, a giant open grin.  Flat colours, one outline weight.
// the classic tuft with the fringe's lower edge raised ~8 units, so the forehead keeps room for the eyebrows
function toonHair(c){
  c.beginPath();
  c.moveTo(-89, -6);
  c.bezierCurveTo(-98, -78, -44, -114, 8, -106);
  c.bezierCurveTo(52, -132, 104, -128, 122, -92);
  c.bezierCurveTo(104, -100, 90, -96, 84, -64);
  c.bezierCurveTo(72, -78, 44, -80, 24, -68);
  c.bezierCurveTo(-8, -57, -48, -63, -70, -38);
  c.bezierCurveTo(-80, -26, -85, -14, -89, -6);
  c.closePath();
}
const EYE = {x:41, y:-5, r:33};
const MY = 35;     // y of the mouth corners
function toonHead(c, p = {}){
  const E = EXPR[p.expr] || EXPR.neutral;
  const t = p.t || 0, R = 100, LW = 7;
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (p.hairBack){ c.save(); p.hairBack(c, t); c.restore(); }
  // skull (flat white) with the mood tints
  c.fillStyle = K.skin; c.strokeStyle = OL; c.lineWidth = LW;
  circ(c, 0, 0, R); c.fill();
  c.save(); circ(c, 0, 0, R); c.clip();
  c.fillStyle = K.shade; c.beginPath(); c.arc(0, 0, R + 2, 0, TAU); c.arc(-17, -13, R, 0, TAU, true); c.fill('evenodd');
  c.restore();
  if (E.red || E.green || E.dread){
    c.save(); circ(c, 0, 0, R); c.clip();
    if (E.red){ const g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, 'rgba(230,40,30,.55)'); g.addColorStop(.7, 'rgba(230,40,30,.12)'); g.addColorStop(1, 'rgba(230,40,30,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, 2*R); }
    if (E.green){ const g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, 'rgba(120,190,60,0)'); g.addColorStop(.45, 'rgba(120,190,60,.15)'); g.addColorStop(1, 'rgba(110,180,50,.6)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, 2*R); }
    if (E.dread){ c.globalAlpha = E.dread; const g = c.createLinearGradient(0, -R, 0, 0); g.addColorStop(0, 'rgba(70,60,160,.55)'); g.addColorStop(1, 'rgba(70,60,160,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, R);
      c.strokeStyle = 'rgba(60,50,140,.85)'; c.lineWidth = 4; for (let i = -3; i <= 3; i++){ const xx = i*15, h = 34 + (i%2)*12; c.beginPath(); c.moveTo(xx, -R + 4); c.lineTo(xx, -R + 18 + h); c.stroke(); } c.globalAlpha = 1; }
    c.restore();
  }
  c.strokeStyle = OL; c.lineWidth = LW; circ(c, 0, 0, R); c.stroke();

  const EX = EYE.x, EY = EYE.y, ER = EYE.r;
  // hair: the same dark tuft as the classic head
  if (p.hair === 'none'){} else if (typeof p.hair === 'function'){ c.save(); p.hair(c, t); c.restore(); } else {
    c.save(); c.scale(1.11, 1.11);
    c.fillStyle = K.hair; c.strokeStyle = OL; c.lineWidth = 6.3; toonHair(c); c.fill(); c.stroke();
    c.save(); toonHair(c); c.clip(); c.strokeStyle = K.hairL; c.lineWidth = 8; c.beginPath(); c.moveTo(-50, -86); c.quadraticCurveTo(10, -112, 70, -108); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(60, -118); c.quadraticCurveTo(92, -116, 112, -98); c.stroke(); c.restore();
    c.restore();
  }
  if (E.shadow){ c.save(); circ(c, 0, 0, R - 3); c.clip(); const g = c.createLinearGradient(0, -R, 0, 30); g.addColorStop(0, 'rgba(20,10,40,.85)'); g.addColorStop(.75, 'rgba(20,10,40,.55)'); g.addColorStop(1, 'rgba(20,10,40,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, R + 30); c.restore(); }

  // eyebrows: short thick arcs floating above the eyes, with a white outline so they still read when they rise onto the hair
  if (E.eyes !== 'evil') for (const sx of [-1, 1]){
    const a = sx < 0 ? E.brow[0] : E.brow[1];
    const by = Math.max(-72, EY - ER - 12 + E.brow[2]*.8 + (sx > 0 ? -3 : 0));
    const bx = sx*38, d = Math.tan(a)*18;
    const yl = sx < 0 ? by - d : by + d, yr = sx < 0 ? by + d : by - d;
    c.beginPath(); c.moveTo(bx - 17, yl); c.quadraticCurveTo(bx, (yl + yr)/2 - 9, bx + 17, yr);
    c.strokeStyle = K.skin; c.lineWidth = 16; c.stroke(); c.strokeStyle = OL; c.lineWidth = 8.5; c.stroke();
  } else { c.strokeStyle = '#2a1a3a'; c.lineWidth = 9; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*70, -48); c.lineTo(sx*12, -26); c.stroke(); } }

  // ---- eyes
  const look = p.look || E.look || [0, 0];
  let lx = look[0]*12, ly = look[1]*10; { const m = Math.hypot(lx/12, ly/10); if (m > 1){ lx /= m; ly /= m; } }
  const blink = p.blink && ['n','w','tiny','half','narrow','odd','star','heart'].includes(E.eyes);
  for (const sx of [-1, 1]){
    const x = sx*EX, y = EY;
    let type = E.eyes;
    if (type === 'wink') type = sx < 0 ? 'c' : 'n';
    if (blink){ c.strokeStyle = OL; c.lineWidth = 8.5; c.beginPath(); c.moveTo(x - ER*.78, y + 6); c.quadraticCurveTo(x, y + 20, x + ER*.78, y + 6); c.stroke(); continue; }
    c.strokeStyle = OL; c.fillStyle = '#FFFFFF'; c.lineWidth = 6.5;
    const ball = r => { circ(c, x, y, r); c.fill();
      c.save(); circ(c, x, y, r); c.clip(); c.fillStyle = K.shade; c.beginPath(); c.arc(x, y, r + 2, 0, TAU); c.arc(x + sx*2, y + 9, r + 1, 0, TAU, true); c.fill('evenodd'); c.restore();
      circ(c, x, y, r); c.stroke(); };
    const pupil = (rx, ry, ox = 0, oy = 0) => { c.fillStyle = OL; c.beginPath(); c.ellipse(x + lx + ox, y + ly + oy, rx, ry, 0, 0, TAU); c.fill(); };
    switch (type){
      case 'n': ball(ER); pupil(8.5, 15); break;
      case 'w': ball(ER + 4); pupil(7, 12); break;
      case 'tiny': { const j = p.shake ? Math.sin(t*90 + sx)*1.6 : 0; ball(ER + 5); c.fillStyle = OL; circ(c, x + j, y + 1, 4.5); c.fill(); break; }
      case 'odd': ball(sx < 0 ? ER + 6 : ER - 7); pupil(sx < 0 ? 9 : 6.5, sx < 0 ? 16 : 11); break;
      case 'c': c.lineWidth = 9.5; c.beginPath(); c.arc(x, y + 14, ER*.78, Math.PI*1.12, Math.PI*1.88); c.stroke(); break;
      case 'cry': c.lineWidth = 9.5; c.beginPath(); c.arc(x, y - 10, ER*.76, Math.PI*.15, Math.PI*.85); c.stroke(); break;
      case 'squeeze': c.lineWidth = 9.5; c.beginPath(); c.moveTo(x - sx*22, y - 20); c.lineTo(x + sx*16, y); c.lineTo(x - sx*22, y + 20); c.stroke(); break;
      case 'joy': { const sq = laughK(t)*3;       // laughing squint: a thick happy arc + a crow's-foot tick
        c.lineWidth = 10.5; c.beginPath(); c.arc(x, y + 18 + sq, ER*.84, Math.PI*1.1, Math.PI*1.9); c.stroke();
        c.lineWidth = 5; c.beginPath(); c.moveTo(x + sx*ER*.9, y + 4 + sq); c.lineTo(x + sx*(ER*.9 + 10), y - 4 + sq); c.stroke();
        break; }
      case 'half': c.save(); c.beginPath(); c.rect(x - ER - 8, y - 4 + sx*2, 2*ER + 16, ER + 14); c.clip(); ball(ER); pupil(8.5, 13, 0, 7); c.restore(); ln2(c, [[x - ER - 2, y - 4 + sx*2], [x + ER + 2, y - 4 - sx*1]], 8.5, OL); break;
      case 'narrow': { c.save(); c.translate(x, y + 2); c.rotate(sx*.1); c.beginPath(); c.ellipse(0, 0, ER + 1, 15, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.clip(); c.fillStyle = OL; c.beginPath(); c.ellipse(lx*.6 - sx*lx*0, ly*.3, 8, 13, 0, 0, TAU); c.fill(); c.restore();
        c.save(); c.translate(x, y + 2); c.rotate(sx*.1); c.lineWidth = 7.5; c.beginPath(); c.ellipse(0, 0, ER + 1, 15, 0, 0, TAU); c.stroke(); c.restore(); break; }
      case 'evil': { c.fillStyle = '#FFF6B0'; c.shadowColor = 'rgba(255,220,80,.9)'; c.shadowBlur = 20; c.beginPath(); c.moveTo(x - sx*34, y - 20); c.quadraticCurveTo(x, y + 24, x + sx*32, y + 8); c.quadraticCurveTo(x + sx*3, y - 4, x - sx*34, y - 20); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#C0392B'; circ(c, x + sx*3, y + 4, 5.5); c.fill(); break; }
      case 'flat': ln2(c, [[x - 27, y + 2], [x + 27, y + 2]], 9, OL); break;
      case 'x': ln2(c, [[x - 20, y - 20], [x + 20, y + 20]], 9, OL); ln2(c, [[x + 20, y - 20], [x - 20, y + 20]], 9, OL); break;
      case 'spiral': { ball(ER + 2); c.lineWidth = 4.5; c.beginPath(); for (let a = 0; a < 14; a += .2){ const r = a*2, aa = a*sx + t*8*sx; const X = x + Math.cos(aa)*r, Y = y + Math.sin(aa)*r; a ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); break; }
      case 'star': ball(ER + 4); c.fillStyle = '#FFD43B'; MAU.star(c, x, y, 28, 12); c.fill(); c.lineWidth = 3.5; c.stroke(); break;
      case 'heart': c.fillStyle = '#FF3B5C'; MAU.heart(c, x, y, 28 + Math.sin(t*10)*2.5); c.fill(); c.lineWidth = 5.5; c.stroke(); break;
    }
  }

  // ---- blush (only the happy faces)
  const blush = E.blush || 0;
  if (blush){
    c.fillStyle = K.cheek; c.globalAlpha = .7;
    for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*84, 22, 10 + blush*2, 7 + blush, 0, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = '#E0645C'; c.lineWidth = 3;
    for (const sx of [-1, 1]) for (let i = -1; i <= 1; i++){ c.beginPath(); c.moveTo(sx*84 + i*7 - 2, 27); c.lineTo(sx*84 + i*7 + 2, 17); c.stroke(); }
  }

  // ---- mouth
  const k = p.talk || 0;
  let m = E.mouth;
  const openSet = ['grin','laugh','o','scream','shout','wobble','eek','tongue','evil'];
  if (k > .06 && !openSet.includes(m) && m !== 'teeth') m = 'talk';
  const amp = E.laughing ? (.66 + .46*laughK(t) + k*.15) : openSet.includes(m) ? (.84 + k*.4) : 1;
  c.strokeStyle = OL; c.lineWidth = 7.5; c.lineCap = 'round';
  // the big open mouth: a "D" bowl (w = half width at the corners, h = depth), dark inside, white teeth band, pink tongue
  const bowl = (w, h, o = {}) => {
    const y0 = o.y ?? MY, sag = o.sag ?? 5, teeth = o.teeth ?? 0;
    const path = () => { c.beginPath(); c.moveTo(-w, y0); c.quadraticCurveTo(0, y0 + sag*2, w, y0 - (o.tilt || 0)); c.quadraticCurveTo(w*.94, y0 + h, 0, y0 + h + 3); c.quadraticCurveTo(-w*.94, y0 + h, -w, y0); c.closePath(); };
    path(); c.fillStyle = K.mouthIn; c.fill();
    c.save(); path(); c.clip();
    if (o.tongue !== false && h > 22){ c.fillStyle = K.tongue; c.beginPath(); c.ellipse(0, y0 + h*.9, w*.54, h*.36, 0, 0, TAU); c.fill(); }
    if (teeth){ c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-w - 6, y0 - 14); c.lineTo(w + 6, y0 - 14); c.lineTo(w + 6, y0 + teeth); c.quadraticCurveTo(0, y0 + teeth + sag*2, -w - 6, y0 + teeth); c.closePath(); c.fill(); }
    c.restore();
    path(); c.lineWidth = 7.5; c.strokeStyle = OL; c.stroke();
    if (o.dimples !== false){ c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*(w + 11), y0 - 4, 11, sx < 0 ? Math.PI*.1 : Math.PI*.9, sx < 0 ? -Math.PI*.45 : Math.PI*1.45, sx > 0); c.stroke(); } }
  };
  switch (m){
    case 'smile': { c.lineWidth = 8; c.beginPath(); c.moveTo(-40, MY + 10); c.quadraticCurveTo(0, MY + 40, 40, MY + 10); c.stroke(); c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*47, MY + 6); c.lineTo(sx*52, MY + 14); c.stroke(); } break; }
    case 'smirk': c.lineWidth = 8; c.beginPath(); c.moveTo(-30, MY + 16); c.quadraticCurveTo(8, MY + 30, 40, MY + 2); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(44, MY - 2); c.lineTo(50, MY + 8); c.stroke(); break;
    case 'flat': ln2(c, [[-28, MY + 16], [28, MY + 16]], 8, OL); break;
    case 'side': ln2(c, [[-12, MY + 18], [36, MY + 8]], 8, OL); break;
    case 'frown': c.lineWidth = 8; c.beginPath(); c.arc(0, MY + 56, 36, Math.PI*1.2, Math.PI*1.8); c.stroke(); break;
    case 'wavy': c.lineWidth = 7.5; c.beginPath(); c.moveTo(-36, MY + 14); for (let i = 1; i <= 8; i++) c.lineTo(-36 + i*9, MY + 14 + (i%2 ? -7 : 6)); c.stroke(); break;
    case 'squig': c.lineWidth = 8; c.beginPath(); c.moveTo(-30, MY + 16); c.quadraticCurveTo(-12, MY + 2, 4, MY + 16); c.quadraticCurveTo(18, MY + 28, 32, MY + 10); c.stroke(); break;
    case 'disgust': c.lineWidth = 7.5; c.beginPath(); c.moveTo(-34, MY + 22); c.quadraticCurveTo(-18, MY + 6, -2, MY + 20); c.quadraticCurveTo(16, MY + 32, 34, MY + 8); c.stroke(); ln2(c, [[30, MY + 4], [40, MY + 14]], 5.5, OL); break;
    case 'talk': { const h = 8 + k*46, w = 36 + k*14; bowl(w, h, {sag:3, teeth:k > .45 ? 16 : 0, dimples:false}); break; }
    case 'o': { const rx = 19*amp, ry = 26*amp; c.beginPath(); c.ellipse(0, MY + 22, rx, ry, 0, 0, TAU); c.fillStyle = K.mouthIn; c.fill();
      c.save(); c.beginPath(); c.ellipse(0, MY + 22, rx, ry, 0, 0, TAU); c.clip(); c.fillStyle = K.tongue; c.beginPath(); c.ellipse(0, MY + 22 + ry*.85, rx*.7, ry*.45, 0, 0, TAU); c.fill(); c.restore();
      c.lineWidth = 7.5; c.beginPath(); c.ellipse(0, MY + 22, rx, ry, 0, 0, TAU); c.stroke(); break; }
    case 'grin': bowl(56, 36*amp, {teeth:17}); break;
    case 'laugh': bowl(64, 58*amp, {teeth:21, sag:6}); break;
    case 'scream': { const ry = 40*amp + 8; c.beginPath(); c.ellipse(0, MY + ry*.62, 34, ry*.78, 0, 0, TAU); c.fillStyle = K.mouthIn; c.fill();
      c.save(); c.beginPath(); c.ellipse(0, MY + ry*.62, 34, ry*.78, 0, 0, TAU); c.clip(); c.fillStyle = K.tongue; c.beginPath(); c.ellipse(0, MY + ry*1.2, 24, ry*.4, 0, 0, TAU); c.fill(); c.restore();
      c.lineWidth = 7.5; c.beginPath(); c.ellipse(0, MY + ry*.62, 34, ry*.78, 0, 0, TAU); c.stroke(); break; }
    case 'shout': { const h = 46*amp; const path = () => { c.beginPath(); c.moveTo(-58, MY - 2); c.lineTo(58, MY - 2); c.quadraticCurveTo(48, MY + h, 0, MY + h + 3); c.quadraticCurveTo(-48, MY + h, -58, MY - 2); c.closePath(); };
      path(); c.fillStyle = K.mouthIn; c.fill(); c.save(); path(); c.clip(); c.fillStyle = K.tongue; c.beginPath(); c.ellipse(0, MY + h*.95, 30, h*.34, 0, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.fillRect(-62, MY - 8, 124, 18); c.restore(); path(); c.lineWidth = 7.5; c.stroke(); break; }
    case 'wobble': { const h = 44*amp; const path = () => { c.beginPath(); c.moveTo(-40, MY + 8); for (let i = 1; i <= 8; i++) c.lineTo(-40 + i*10, MY + 8 + (i%2 ? -6 : 4) + Math.sin(t*30 + i)*1.6); c.quadraticCurveTo(38, MY + h, 0, MY + h + 3); c.quadraticCurveTo(-38, MY + h, -40, MY + 8); c.closePath(); };
      path(); c.fillStyle = K.mouthIn; c.fill(); c.save(); path(); c.clip(); c.fillStyle = K.tongue; c.beginPath(); c.ellipse(0, MY + h*.95, 22, h*.3, 0, 0, TAU); c.fill(); c.restore(); path(); c.lineWidth = 7.5; c.stroke(); break; }
    case 'eek': { const pth = () => { c.beginPath(); c.moveTo(-52, MY + 4); c.quadraticCurveTo(0, MY - 4, 52, MY + 4); c.quadraticCurveTo(58, MY + 34, 0, MY + 38); c.quadraticCurveTo(-58, MY + 34, -52, MY + 4); c.closePath(); };
      pth(); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 4.5; c.beginPath(); c.moveTo(-54, MY + 20); c.lineTo(54, MY + 20); for (let i = -36; i <= 36; i += 18){ c.moveTo(i, MY); c.lineTo(i, MY + 38); } c.stroke(); c.lineWidth = 7.5; pth(); c.stroke(); break; }
    case 'teeth': { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-46, MY + 4, 92, 36, 10); c.fill(); c.lineWidth = 7.5; c.stroke(); c.lineWidth = 4.5; c.beginPath(); c.moveTo(-46, MY + 22); c.lineTo(46, MY + 22); for (let i = -30; i <= 30; i += 15){ c.moveTo(i, MY + 4); c.lineTo(i, MY + 40); } c.stroke(); break; }
    case 'tongue': { c.lineWidth = 8; c.beginPath(); c.moveTo(-34, MY + 14); c.quadraticCurveTo(0, MY + 28, 34, MY + 14); c.stroke(); c.fillStyle = K.tongue; c.beginPath(); c.moveTo(-8, MY + 20); c.quadraticCurveTo(-10, MY + 56, 10, MY + 54); c.quadraticCurveTo(28, MY + 52, 20, MY + 18); c.closePath(); c.fill(); c.lineWidth = 6; c.stroke(); break; }
    case 'evil': { const pth = () => { c.beginPath(); c.moveTo(-68, MY - 8); c.quadraticCurveTo(0, MY + 26, 68, MY - 8); c.quadraticCurveTo(34, MY + 62, 0, MY + 64); c.quadraticCurveTo(-34, MY + 62, -68, MY - 8); c.closePath(); };
      pth(); c.fillStyle = K.mouthIn; c.fill(); c.save(); pth(); c.clip(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-72, MY - 12); for (let i = 0; i <= 10; i++){ const xx = -68 + i*13.6; c.lineTo(xx, MY + 4 + (i%2)*18 - Math.abs(xx)*.28); } c.lineTo(72, MY - 12); c.closePath(); c.fill(); c.restore(); c.lineWidth = 7.5; pth(); c.stroke(); break; }
  }

  // ---- extras
  if (E.tears){ c.save(); circ(c, 0, 0, R + 40); c.clip();
    for (const sx of [-1, 1]){ const x0 = sx*(EX + 22); const g = c.createLinearGradient(0, EY, 0, R + 40); g.addColorStop(0, 'rgba(124,200,255,.95)'); g.addColorStop(1, 'rgba(124,200,255,.55)');
      c.fillStyle = g; c.strokeStyle = K.tearD; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 - 8, EY + 14);
      for (let yy = EY + 14; yy < R + 50; yy += 12) c.lineTo(x0 - 8 + Math.sin(yy*.15 - t*18)*3, yy);
      for (let yy = R + 50; yy > EY + 14; yy -= 12) c.lineTo(x0 + 8 + Math.sin(yy*.15 - t*18 + 1)*3, yy);
      c.closePath(); c.fill(); c.stroke(); }
    c.restore(); }
  if (E.joyTears){
    c.fillStyle = K.tear; c.strokeStyle = OL; c.lineWidth = 3.5;
    for (const sx of [-1, 1]){
      const k2 = (t/1.25 + (sx > 0 ? .45 : 0)) % 1, grow = Math.min(1, k2/.3), run = Math.max(0, (k2 - .3)/.7);
      const x = sx*(EX + ER*.98 + run*10), y = EY + 22 + run*46, r = 4 + grow*4.5;
      c.globalAlpha = 1 - Math.pow(run, 3);
      c.beginPath(); c.moveTo(x, y - r*1.9); c.quadraticCurveTo(x + r*1.2, y - r*.2, x, y + r); c.quadraticCurveTo(x - r*1.2, y - r*.2, x, y - r*1.9); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x - r*.3, y - r*.3, r*.25, r*.45, .3, 0, TAU); c.fill(); c.fillStyle = K.tear;
    }
    c.globalAlpha = 1; }
  if (E.laughing){
    const lk = laughK(t); if (lk > .3){ c.strokeStyle = OL; c.lineWidth = 6.5; c.globalAlpha = Math.min(1, (lk - .3)*2.2);
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++){ const a = (sx < 0 ? Math.PI : 0) + sx*(-.55 + i*.32), r0 = R + 16 + lk*6, r1 = r0 + 22 - Math.abs(i - 1)*6;
        c.beginPath(); c.moveTo(Math.cos(a)*r0, Math.sin(a)*r0 - 20); c.lineTo(Math.cos(a)*r1, Math.sin(a)*r1 - 20); c.stroke(); }
      c.globalAlpha = 1; } }
  if (E.sweat || p.sweat){ const k2 = (t*.7) % 1; const x = 92, y = -58 + k2*40; c.globalAlpha = Math.min(1, (1 - k2)*2.5); c.fillStyle = K.tear; c.strokeStyle = OL; c.lineWidth = 4.5;
    c.beginPath(); c.moveTo(x, y - 26); c.quadraticCurveTo(x + 18, y + 2, x, y + 10); c.quadraticCurveTo(x - 18, y + 2, x, y - 26); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - 4, y - 2, 3, 6, .3, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (E.vein){ const pulse = 1 + Math.sin(t*14)*.12; c.save(); c.translate(-62, -62); c.scale(pulse, pulse); c.strokeStyle = '#E02424'; c.lineWidth = 6.5;
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]){ const ang = a*Math.PI/2 + Math.PI/4; c.beginPath(); c.arc(Math.cos(ang)*16, Math.sin(ang)*16, 10, ang + Math.PI*.6, ang + Math.PI*1.4); c.stroke(); } c.restore(); }
  if (E.sparkle){ c.fillStyle = '#FFD43B'; c.strokeStyle = OL; c.lineWidth = 3.5; for (const [x, y, ph] of [[-128, -70, 0], [130, -40, .4], [118, 70, .8], [-120, 60, .2]]){ const s = .6 + .4*Math.abs(Math.sin(t*5 + ph*6)); MAU.star(c, x, y, 18*s, 6*s, 4); c.fill(); c.stroke(); } }
  if (E.qmark){ c.font = '900 54px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = OL; c.fillStyle = '#FFD43B';
    for (const [x, y, r, ph] of [[118, -118, .25, 0], [150, -60, .4, .5], [-120, -126, -.3, .3]]){ c.save(); c.translate(x, y + Math.sin(t*4 + ph*5)*6); c.rotate(r); c.strokeText('?', 0, 0); c.fillText('?', 0, 0); c.restore(); } }
  if (p.over){ c.save(); p.over(c, t); c.restore(); }
  c.restore();
}

// ================================================================= THE TOON GLOVE
// Long-fingered cartoon hand: one white silhouette with a thick outline and no inner detail (the thumbnail's hands, in white).
// Drawn fingers-up with the palm centre at the origin; caps = [x1,y1,x2,y2,width] fingers, bumps = [x,y,r] knuckles,
// front = [x1,y1,x2,y2,width] folded thumb/fingers that get their own outline on top of the fist.
const TG = {
  open:  {palm:[0,4,25,27], caps:[[-14,-14,-30,-74,17],[-3,-20,-4,-88,17],[9,-18,18,-82,16],[19,-8,37,-56,14],[-21,10,-62,-14,16]]},
  fist:  {palm:[0,4,29,26], bumps:[[-20,-20,12],[-7,-26,12],[7,-26,12],[20,-20,12]], front:[[-27,6,0,-13,15]]},
  point: {palm:[0,6,28,26], bumps:[[-1,-22,11],[12,-20,11],[24,-13,11]], caps:[[-17,-16,-21,-92,15]], front:[[-27,8,-2,-8,15]]},
  thumb: {palm:[3,8,27,26], caps:[[-2,-12,29,-12,14],[-2,4,30,4,14],[-2,19,27,19,14],[-16,-6,-21,-72,16]]},
  peace: {palm:[0,6,28,26], bumps:[[14,-20,11],[26,-12,11]], caps:[[-17,-16,-36,-86,14],[-3,-20,10,-90,14]], front:[[-27,8,-2,-6,15]]},
  chin:  {palm:[0,4,28,26], bumps:[[0,-24,11],[13,-21,11],[25,-14,11]], caps:[[-18,-18,-42,-64,15]], front:[[-27,6,-2,-8,15]]},
  claw:  {palm:[0,2,26,27], caps:[[-14,-14,-30,-56,16],[-30,-56,-40,-76,14],[-3,-20,-8,-70,16],[-8,-70,-2,-90,14],[9,-18,17,-66,16],[17,-66,28,-82,14],[19,-8,36,-46,14],[36,-46,48,-58,13],[-21,10,-58,-4,16]]},
};
function toonHand(c, x, y, s, rot, g, mirror, ow){
  const G = TG[g] || TG.open; ow = ow || 9;
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(mirror ? -s : s, s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const body = (col, grow) => {
    c.fillStyle = col; c.strokeStyle = col;
    const [px, py, rx, ry] = G.palm;
    c.beginPath(); c.ellipse(px, py, rx + grow, ry + grow, 0, 0, TAU); c.fill();
    for (const [bx, by, br] of (G.bumps || [])){ circ(c, bx, by, br + grow); c.fill(); }
    for (const [x1, y1, x2, y2, cw] of (G.caps || [])){ c.lineWidth = cw + grow*2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  };
  body(OL, ow); body(K.glove, 0);
  c.strokeStyle = OL; c.lineWidth = 4.5;
  if (G.bumps && G.bumps.length > 1) for (let i = 0; i < G.bumps.length - 1; i++){ const a = G.bumps[i], b = G.bumps[i + 1]; const mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2; c.beginPath(); c.moveTo(mx, my - 9); c.lineTo(mx + (b[1] - a[1])*.2, my + 8); c.stroke(); }
  for (const [x1, y1, x2, y2, fw] of (G.front || [])){ ln2(c, [[x1, y1], [x2, y2]], fw + ow*1.7, OL); ln2(c, [[x1, y1], [x2, y2]], fw, K.glove); }
  c.restore();
}

// ---------------------------------------------------------------- boot: big round ankle boot, drawn for the RIGHT foot (toe to +x; the left is mirrored).
// Origin = the ankle; the sole is ANKLE units below it.
function boot(c, fx, fy, side, tilt){
  c.save(); c.translate(fx, fy); c.scale(side, 1); c.rotate((tilt || 0)*side); c.lineJoin = 'round'; c.lineCap = 'round';
  // thick sole with a heel block and tread
  c.beginPath(); c.moveTo(-50, 56); c.lineTo(138, 56); c.quadraticCurveTo(160, 58, 158, 70); c.quadraticCurveTo(154, 84, 138, 84); c.lineTo(-44, 84); c.quadraticCurveTo(-60, 82, -58, 68); c.quadraticCurveTo(-58, 58, -50, 56); c.closePath(); fillOL(c, K.sole, 6.5);
  c.fillStyle = K.soleD; c.beginPath(); c.roundRect(-54, 72, 34, 11, 4); c.fill();
  c.strokeStyle = K.soleD; c.lineWidth = 4; for (const x0 of [20, 52, 84, 116]){ c.beginPath(); c.moveTo(x0, 72); c.lineTo(x0 + 3, 82); c.stroke(); }
  // upper: round shaft, bulging toe
  c.beginPath(); c.moveTo(-40, -50); c.lineTo(38, -50); c.lineTo(42, -6);
  c.bezierCurveTo(78, -10, 128, -4, 146, 26); c.bezierCurveTo(158, 46, 150, 62, 132, 62); c.lineTo(-46, 62);
  c.bezierCurveTo(-58, 36, -50, 6, -42, -14); c.closePath(); fillOL(c, K.boot, 6.5);
  // rim, crease and a light edge on the toe
  c.beginPath(); c.roundRect(-40, -50, 79, 17, 6); fillOL(c, K.bootL, 5.5);
  c.strokeStyle = K.bootL; c.lineWidth = 5; c.beginPath(); c.moveTo(46, 2); c.quadraticCurveTo(70, 8, 80, 34); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(78, 0); c.quadraticCurveTo(108, 6, 120, 30); c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- jacket pieces (the RIGHT side; the left one is mirrored)
// `hem` = where the jacket ends (the busts run it far down, off the bottom of the frame)
function jacketSide(c, sd, hem){
  hem = hem || HEM_Y;
  c.save(); c.scale(sd, 1); c.lineJoin = 'round';
  // front panel: narrow shoulder, A-line to the hem
  c.beginPath(); c.moveTo(24, SH_Y + 2); c.lineTo(42, SH_Y - 7);
  c.bezierCurveTo(60, SH_Y - 9, 78, SH_Y + 2, 82, SH_Y + 26);
  c.bezierCurveTo(88, SH_Y + 96, 100, HEM_Y - 76, 105, HEM_Y - 6);
  if (hem > HEM_Y){ c.lineTo(108, hem); c.lineTo(26, hem); }
  else { c.quadraticCurveTo(105, HEM_Y + 3, 96, HEM_Y + 3); c.lineTo(26, HEM_Y + 3); }
  c.closePath();
  fillOL(c, K.jacket, 7);
  // chest pocket: flap + button
  c.beginPath(); c.roundRect(46, SH_Y + 92, 44, 50, [3, 3, 12, 12]); fillOL(c, K.jacket, 6);
  c.beginPath(); c.moveTo(46, SH_Y + 92); c.lineTo(90, SH_Y + 92); c.lineTo(90, SH_Y + 110); c.lineTo(68, SH_Y + 120); c.lineTo(46, SH_Y + 110); c.closePath(); fillOL(c, K.jacketD, 5.5);
  c.fillStyle = K.button; circ(c, 68, SH_Y + 112, 4.5); c.fill(); c.lineWidth = 3; c.stroke();
  // lapel / collar
  c.beginPath(); c.moveTo(24, SH_Y + 2); c.lineTo(42, SH_Y - 7); c.lineTo(72, SH_Y + 26); c.lineTo(52, SH_Y + 60); c.lineTo(58, SH_Y + 76); c.lineTo(27, SH_Y + 156); c.closePath(); fillOL(c, K.jacketD, 6);
  if (sd < 0){   // the "?" pin sits on the left lapel
    c.fillStyle = K.pin; circ(c, 49, SH_Y + 54, 12.5); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    c.save(); c.scale(-1, 1);   // undo the mirror so the "?" reads the right way round
    c.fillStyle = OL; c.font = '900 20px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -49, SH_Y + 55); c.restore();
  }
  c.restore();
}

// ---------------------------------------------------------------- one arm: wide sleeve with a rolled cuff, thin black forearm, glove
// A = {sx, sy, ex, ey, hx, hy, g, side, f, hs?, hr?}.  Fills A.ux/A.uy (the direction the glove points) unless A.hr (a fixed glove rotation) is given.
function drawSleeve(c, A){
  if (A.hr == null){ const dx = A.hx - A.ex, dy = A.hy - A.ey, dl = Math.hypot(dx, dy) || 1; A.ux = dx/dl; A.uy = dy/dl; }
  ln2(c, [[A.ex, A.ey], [A.hx, A.hy]], NOODLE, OL);                       // the noodle forearm
  const sdx = A.ex - A.sx, sdy = A.ey - A.sy, sl = Math.hypot(sdx, sdy) || 1, ux = sdx/sl, uy = sdy/sl;
  const tube = (w, col) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(A.sx, A.sy); c.lineTo(A.ex - ux*4, A.ey - uy*4); c.stroke(); circ(c, A.sx, A.sy, w/2); c.fill(); };
  tube(2*SLEEVE + 13, OL); tube(2*SLEEVE, K.jacket);
  c.save(); c.translate(A.ex - ux*12, A.ey - uy*12); c.rotate(Math.atan2(uy, ux) - Math.PI/2);   // rolled cuff
  c.beginPath(); c.roundRect(-SLEEVE - 5, -13, 2*SLEEVE + 10, 26, 8); fillOL(c, K.cuff, 6.5);
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-SLEEVE + 6, 0); c.lineTo(SLEEVE - 6, 0); c.stroke(); c.restore();
}
const gloveAt = (c, p, A) => { const g = (p.pointer && A.side > 0) ? 'fist' : A.g, hs = A.hs || 1;
  toonHand(c, A.hx + A.ux*22*hs, A.hy + A.uy*22*hs, HAND_S*hs, A.hr != null ? A.hr : Math.atan2(A.ux, -A.uy), g, A.side < 0, 9); };

// ---------------------------------------------------------------- everything above the hips, in body coordinates (feet at 0, head at HEAD_Y).
// Shared by the full body and the bust.  o = {AL, AR, hem, lk, bob}
function drawUpper(c, p, o){
  const {AL, AR} = o, hem = o.hem || HEM_Y, lk = o.lk || 0;
  c.save(); c.translate(0, o.bob || 0);
  // neck, cream shirt, open jacket
  c.fillStyle = K.skin; c.lineWidth = 6.5; c.strokeStyle = OL; c.beginPath(); c.roundRect(-16, SH_Y - 40, 32, 52, 4); c.fill(); c.stroke();
  c.fillStyle = K.shirtT; c.beginPath(); c.moveTo(-29, SH_Y + 2); c.lineTo(29, SH_Y + 2); c.lineTo(27, hem + 4); c.lineTo(-27, hem + 4); c.closePath(); c.fill(); c.lineWidth = 6.5; c.stroke();
  jacketSide(c, -1, hem); jacketSide(c, 1, hem);
  // arms: sleeve + rolled cuff + noodle forearm + glove.  Arms flagged "in front of the head" are drawn after it.
  const back = [AL, AR].filter(A => !A.f), front = [AL, AR].filter(A => A.f);
  for (const A of back) drawSleeve(c, A);
  for (const A of front){ if (A.hr == null){ const dx = A.hx - A.ex, dy = A.hy - A.ey, dl = Math.hypot(dx, dy) || 1; A.ux = dx/dl; A.uy = dy/dl; } }
  if (p.pointer){ const A = AR, Lp = 330; seg(c, [[A.hx - A.ux*20, A.hy - A.uy*20], [A.hx + A.ux*Lp, A.hy + A.uy*Lp]], 9, K.pointer, 10);
    c.strokeStyle = OL; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(A.hx + A.ux*(Lp - 30), A.hy + A.uy*(Lp - 30)); c.lineTo(A.hx + A.ux*Lp, A.hy + A.uy*Lp); c.stroke(); }
  if (p.hold){ c.save(); p.hold(c, {AL, AR}); c.restore(); }
  for (const A of back) gloveAt(c, p, A);
  // head (big, on a short neck)
  c.save(); c.translate(p.headX || 0, HEAD_Y + (p.headY || 0) - lk*10); c.rotate((p.tilt || 0) + (lk ? -.05 + lk*.03 : 0)); c.scale(HEAD_S, HEAD_S);
  toonHead(c, p);
  c.restore();
  if (p.prop){ c.save(); c.translate(0, HEAD_Y); c.scale(HEAD_S, HEAD_S); p.prop(c); c.restore(); }   // something held (busts): drawn in head space
  for (const A of front){ drawSleeve(c, A); gloveAt(c, p, A); }
  c.restore();
}

// ---------------------------------------------------------------- the full body
function tallFull(c, x, y, s, p = {}){
  const t = p.t || 0;
  const lk = (EXPR[p.expr] || {}).laughing ? laughK(t) : 0;
  const shake = p.shake ? [Math.sin(t*83)*5*p.shake, Math.cos(t*71)*4*p.shake] : [0, 0];
  c.save(); c.translate(x + shake[0]*s, y + shake[1]*s); c.scale(s, s);
  if (p.flip) c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const wk = p.walk || 0, ws = Math.sin(wk);
  const hop = p.hop ? -Math.abs(Math.sin(t*8))*50 : 0;
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 6, 160 + hop*.5, 20, 0, 0, TAU); c.fill(); }
  const bob = Math.sin(t*2.4)*2.5 + (p.walk ? -Math.abs(Math.cos(wk))*13 : 0);
  c.translate(0, hop);
  if (p.lean){ c.translate(0, -300); c.rotate(p.lean); c.translate(0, 300); }

  // ---- legs: long thin trousers + big round boots (the soles stay on the ground, the body bobs above them)
  for (const sd of [-1, 1]){
    let a = (sd < 0 ? p.legL : p.legR) || 0, b = (sd < 0 ? p.kneeL : p.kneeR) || 0, lift = 0;
    a += STANCE;
    if (p.walk){ const ph = sd < 0 ? ws : -ws; b += Math.max(0, ph)*.8; lift = Math.max(0, ph)*34; a += ph*.1; }
    const hx = sd*HIP_X, hy = HIP_Y + 6 + bob;
    const kx = hx + Math.sin(sd*a)*SEG + sd*2, ky = hy + Math.cos(a)*SEG;
    const sh = 1 - b*.5, fx = kx + Math.sin(sd*a)*SEG*sh + sd*(2 + b*16), fy = ky + Math.cos(a)*SEG*sh - b*20 - lift;
    seg(c, [[hx, hy], [kx, ky], [fx, fy]], 25, K.pants, 12.5);
    boot(c, fx + sd*4, fy, sd, sd*a*.25 - b*sd*.18);
  }

  // ---- arm geometry from the presets
  const arm = sd => {
    const a = armSpec(sd < 0 ? p.armL : p.armR);
    let a0 = a[0];
    if (p.walk && isDown(sd < 0 ? p.armL : p.armR)) a0 += (sd < 0 ? ws : -ws)*.34;     // arms that just hang swing while he walks
    return armGeom(sd, a0, a[1], a[2], !!a[3]);
  };
  drawUpper(c, p, {AL:arm(-1), AR:arm(1), hem:HEM_Y, lk, bob});
  c.restore();
}
// arm skeleton from a shoulder angle and an elbow bend
function armGeom(sd, a0, bend, g, f){
  const sx = sd*SX, sy = SY;
  const ex = sx + sd*Math.sin(a0)*L1, ey = sy + Math.cos(a0)*L1;
  const aa = a0 + bend;
  const hx = ex + sd*Math.sin(aa)*L2, hy = ey + Math.cos(aa)*L2;
  return {sx, sy, ex, ey, hx, hy, ang:Math.atan2(sd*Math.sin(aa), Math.cos(aa)), g, f, side:sd};
}

// ---------------------------------------------------------------- the bust (head and shoulders)
// Same call as MAU.mauBust: (x,y) = head centre, head radius = 100*s, poses are the names of MAU.POSES (or the blended
// {L,R} objects the templates pass).  The wrist targets of the classic bust poses are reached with the same sleeve/noodle arms.
function bustArm(sd, A, t){
  if (!A || A.hide){ const d = TALL_ARMS.down; return armGeom(sd, d[0], d[1], 'open', false); }   // a hanging arm (the classic bust hides it)
  let wx = A.w[0], wy = A.w[1];
  if (A.wave) wx += Math.sin(t*14)*14;
  if (A.rub){ wx += Math.sin(t*16)*10; wy += Math.cos(t*16)*4; }
  const [a0, bend] = reach(wx*HEAD_S, HEAD_Y + wy*HEAD_S, 'down');
  const G = armGeom(sd, a0, bend, A.g, !!A.f);
  G.hs = A.s || 1; G.hr = sd*(A.r || 0); G.ux = Math.sin(G.hr); G.uy = -Math.cos(G.hr);
  return G;
}
function tallBust(c, x, y, s, p = {}){
  const t = p.t || 0;
  const pose = p.poseObj || MAU.poseOf(p.pose);
  const shake = p.shake ? [Math.sin(t*83)*5*p.shake, Math.cos(t*71)*4*p.shake] : [0, 0];
  c.save(); c.translate(x + shake[0]*s, y + shake[1]*s); c.scale(s, s);
  if (p.lean) c.rotate(p.lean);
  if (p.squash && p.squash !== 1){ c.translate(0, 600); c.scale(1/Math.sqrt(p.squash), p.squash); c.translate(0, -600); }
  c.scale(1/HEAD_S, 1/HEAD_S); c.translate(0, -HEAD_Y);            // body units from here on, the head centre at the origin
  c.lineJoin = 'round'; c.lineCap = 'round';
  const lk = (EXPR[p.expr] || {}).laughing ? laughK(t) : 0, breath = Math.sin(t*2.4)*3;
  const AL = bustArm(-1, MAU.armOf(pose.L), t), AR = bustArm(1, MAU.armOf(pose.R), t);
  drawUpper(c, Object.assign({}, p, {headY:(p.headY || 0) + breath*.2}), {AL, AR, hem:SH_Y + 1400, lk, bob:breath*.5 + lk*4});
  c.restore();
}

// blend two arm presets (k 0..1, it may overshoot); the glove and the "in front of the head" flag swap half-way
MAU.tallMixArm = (a, b, k) => { a = armSpec(a); b = armSpec(b); return [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, k < .5 ? a[2] : b[2], k < .5 ? a[3] : b[3]]; };
MAU.tallFull = tallFull;
MAU.tallBust = tallBust;
MAU.toonHead = toonHead;
MAU.toonHand = toonHand;
MAU.TALL_ARMS = TALL_ARMS;
MAU.tallReach = (x, y, pick, g, front) => at(x, y, pick, g, front);
MAU.TALL_K = .84;
MAU.TALL = {SH_Y, HEM_Y, HIP_Y, HEAD_Y, HEAD_S, SX, SY, L1, L2, SEG, ANKLE, HAND_S};
// MAU.mauBust hands over to the toon bust when the params say style:'tall' (or 'toon'); everything else is untouched
const classicBust = MAU.mauBust;
MAU.mauBust = (c, x, y, s, p = {}) => (p.style === 'tall' || p.style === 'toon') ? tallBust(c, x, y, s, p) : classicBust(c, x, y, s, p);
})();
