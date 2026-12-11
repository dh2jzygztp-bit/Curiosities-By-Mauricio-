'use strict';
// =====================================================================
//  MAURICIO — LONG-LIMBED RIG ("tall")
//
//  The same Mauricio (white round head, green jacket with the "?" pin, orange trousers, white gloves, black shoes)
//  drawn like the cartoon the user liked: a BIG round head with huge eyes and a wide laugh on a tall, thin body,
//  long slim legs with chunky boots, an open field jacket (collar, two chest pockets, rolled cuffs) over a cream
//  shirt, and big spread-finger gloves on long arms.
//
//    MAU.tallFull(c, x, y, s, p)   full body. (x,y) = where the soles touch the ground.  s=1 -> ~800 px from the
//                                  soles to the top of the head (a hat adds ~50).  Same params as MAU.mauFull, so
//                                  templates can switch with style:'tall':
//                                    expr, talk, blink, t, look, tilt, headX, headY, lean, flip, hair, over(c,t),
//                                    armL/armR ('name' or [shoulder angle, elbow bend, 'glove', inFrontOfHead]),
//                                    legL/legR (swing the leg out, rad), kneeL/kneeR (0..1 lift the foot), walk (phase,
//                                    radians), hop, noShadow, hold(c,{AL,AR}), pointer, shake.
//    MAU.TALL_ARMS                 arm presets for this body: the names of MAU.ARMS retuned for it, plus
//                                  low bow out wide vee hooray cheerL hug clap beg hold cross cheek cheeks mouth
//    MAU.tallMixArm(a, b, k)       blends two arm presets (templates use it to swing the arms between beats)
//    MAU.tallReach(x, y, pick)     arm [angle, bend] whose wrist lands on (x, y) (body coordinates, feet at 0,0, x
//                                  outwards for the arm's own side). pick = which side the elbow goes:
//                                  'down' (default) | 'out' | 'up' | 'in'.  Use it to grab a prop or point at a spot.
//    MAU.TALL_K                    .84: the scale that gives the SAME head size as MAU.mauFull (templates multiply
//                                  `s` by it when a shot says style:'tall').
//
//  The head is MAU.mauHead (all 27 expressions), so faces look the same in both styles.
//  Loaded right after mauricio.js (see player.html).
// =====================================================================
(function(){
const {OL, M, EXPR, mauHead, hand, circ} = MAU;
const TAU = Math.PI*2;
const K = Object.assign({}, M, {shirtT:'#F3EAD3', shirtD:'#DCCFB2', boot:'#1A1A1A', bootL:'#45403A', sole:'#9A7B52', soleD:'#6A4F30', flap:'#2A6F4B', button:'#CFE86A', cuff:'#1D5237'});

// ---------------------------------------------------------------- body geometry (design units, feet at y = 0)
const SH_Y = -580;        // shoulder line (base of the neck)
const HEM_Y = -382;       // jacket hem
const HIP_Y = -380;       // where the legs start
const HEAD_Y = -694;      // head centre
const HEAD_S = 1.08;      // head scale (radius 108)
const SX = 92;            // shoulder joint, x (the outer corner of the jacket)
const SY = SH_Y + 20;     // shoulder joint, y
const L1 = 88, L2 = 84;   // upper arm, forearm
const SEG = 147;          // thigh, shin
const ANKLE = 80;         // ankle height above the ground when the leg is straight
const HAND_S = .74;       // glove scale
const HIP_X = 38;         // legs start this far from the middle
const STANCE = .11;       // default outward swing of the legs (rad)

// ---------------------------------------------------------------- arms
// preset = [shoulder angle (0 = down, 1.57 = horizontal, + = up/out), elbow bend (+ = forearm out/up, - = forearm in/down), glove, inFrontOfHead?]
function reach(tx, ty, pick){
  const dx = tx - SX, dy = ty - SY; let d = Math.hypot(dx, dy);
  const lo = Math.abs(L1 - L2) + 1, hi = L1 + L2 - 1; const dd = Math.min(hi, Math.max(lo, d));
  const a = (L1*L1 - L2*L2 + dd*dd)/(2*dd), h = Math.sqrt(Math.max(0, L1*L1 - a*a)), ux = dx/(d || 1), uy = dy/(d || 1);
  const cands = [[-uy, ux], [uy, -ux]].map(n => [SX + a*ux + h*n[0], SY + a*uy + h*n[1]]);
  const key = {out:E => E[0], down:E => E[1], up:E => -E[1], in:E => -E[0]}[pick || 'down'];
  const E = cands.sort((p, q) => key(q) - key(p))[0];
  const a0 = Math.atan2(E[0] - SX, E[1] - SY), aa = Math.atan2(tx - E[0], ty - E[1]);
  let bend = aa - a0; while (bend > Math.PI) bend -= TAU; while (bend < -Math.PI) bend += TAU;
  return [+a0.toFixed(3), +bend.toFixed(3)];
}
const at = (x, y, pick, g, front) => { const r = reach(x, y, pick); r.push(g || 'open'); if (front) r.push(true); return r; };

const TALL_ARMS = {
  down:[.13, .1, 'open'],  relax:[.22, -.12, 'open'], low:[.5, .25, 'open'], bow:[.3, -.2, 'open'],
  // hands on the hips, fist at the chest, thumbs up, hand on the chin (drawn over the head)
  hips: at(116, -420, 'out', 'fist'), fist: at(118, -505, 'down', 'fist'), thumb:[.5, 2.64, 'thumb'],
  chin: at(62, -545, 'down', 'chin', true), cheek: at(112, -630, 'out', 'chin', true), cheeks: at(132, -604, 'out', 'open', true), mouth: at(58, -598, 'out', 'fist', true),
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
// smooth noodle limb: shoulder -> (the elbow pulls the curve) -> wrist.  Returns the control point (for the wrist direction).
function noodle(c, p0, p1, p2, w, col, ow){
  const mx = (p0[0] + p2[0])/2, my = (p0[1] + p2[1])/2, k = .4;
  const cx = p1[0] + (p1[0] - mx)*k, cy = p1[1] + (p1[1] - my)*k;
  for (const [lw, cc] of [[w + ow, OL], [w, col]]){
    c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(cx, cy, p2[0], p2[1]);
    c.lineWidth = lw; c.strokeStyle = cc; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  return [cx, cy];
}
function seg(c, pts, w, col, ow){
  for (const [lw, cc] of [[w + ow, OL], [w, col]]){
    c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
    c.lineWidth = lw; c.strokeStyle = cc; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
}
function ln2(c, pts, w, col){ c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };

// ---------------------------------------------------------------- boot: chunky ankle boot, drawn for the RIGHT foot (toe to +x; the left is mirrored).
// Origin = the ankle; the sole is ANKLE units below it.
function boot(c, fx, fy, side, tilt){
  c.save(); c.translate(fx, fy); c.scale(side, 1); c.rotate((tilt || 0)*side); c.lineJoin = 'round'; c.lineCap = 'round';
  // sole + heel block
  c.beginPath(); c.moveTo(-46, 56); c.lineTo(126, 56); c.quadraticCurveTo(146, 58, 144, 70); c.quadraticCurveTo(142, 82, 126, 82); c.lineTo(-40, 82); c.quadraticCurveTo(-54, 80, -52, 66); c.quadraticCurveTo(-52, 58, -46, 56); c.closePath(); fillOL(c, K.sole, 6);
  c.fillStyle = K.soleD; c.beginPath(); c.roundRect(-50, 72, 30, 10, 4); c.fill();                     // heel
  // upper: shaft + instep + rounded toe
  c.beginPath(); c.moveTo(-38, -44); c.lineTo(36, -44); c.lineTo(38, 6);
  c.bezierCurveTo(66, 8, 116, 12, 130, 40); c.bezierCurveTo(138, 56, 130, 64, 118, 64); c.lineTo(-44, 64);
  c.bezierCurveTo(-54, 38, -46, 6, -38, -12); c.closePath(); fillOL(c, K.boot, 6);
  // top band (turned cuff) + a highlight on the toe and one on the shaft
  c.beginPath(); c.roundRect(-38, -44, 75, 18, 5); fillOL(c, K.bootL, 5);
  c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 6; c.beginPath(); c.moveTo(60, 16); c.quadraticCurveTo(100, 20, 116, 42); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(-26, -12); c.lineTo(-28, 30); c.stroke();
  // lace strap
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 4; for (const x0 of [8, 26]){ c.beginPath(); c.moveTo(x0, -10); c.lineTo(x0 + 22, 2); c.stroke(); }
  c.restore();
}

// ---------------------------------------------------------------- jacket pieces (the RIGHT side; the left one is mirrored)
function jacketSide(c, sd){
  c.save(); c.scale(sd, 1); c.lineJoin = 'round';
  const panel = () => { c.beginPath(); c.moveTo(26, SH_Y + 6); c.lineTo(48, SH_Y - 6);
    c.bezierCurveTo(78, SH_Y - 6, 100, SH_Y + 8, 102, SH_Y + 38); c.lineTo(94, HEM_Y - 14); c.quadraticCurveTo(93, HEM_Y, 80, HEM_Y); c.lineTo(28, HEM_Y); c.closePath(); };
  panel(); c.fillStyle = K.jacket; c.fill();
  c.save(); panel(); c.clip();
  c.fillStyle = K.jacketD; c.fillRect(70, SH_Y - 10, 44, 240);                                        // shaded outer edge
  if (sd < 0){ c.fillStyle = K.jacketL; c.beginPath(); c.ellipse(70, SH_Y + 24, 36, 13, .45, 0, TAU); c.fill(); }   // light on the left shoulder
  c.restore();
  panel(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  // stitched hem
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(34, HEM_Y - 14); c.lineTo(86, HEM_Y - 14); c.stroke(); c.setLineDash([]);
  // chest pocket: flap + button
  c.beginPath(); c.roundRect(42, SH_Y + 76, 46, 50, [4, 4, 12, 12]); fillOL(c, K.flap, 6);
  c.beginPath(); c.roundRect(42, SH_Y + 76, 46, 19, [4, 4, 0, 0]); fillOL(c, K.jacketD, 5);
  c.fillStyle = K.button; circ(c, 65, SH_Y + 112, 5.5); c.fill(); c.lineWidth = 3.5; c.stroke();
  // lapel / collar
  c.beginPath(); c.moveTo(26, SH_Y + 6); c.lineTo(48, SH_Y - 6); c.lineTo(80, SH_Y + 26); c.lineTo(54, SH_Y + 64); c.lineTo(62, SH_Y + 82); c.lineTo(28, SH_Y + 160); c.closePath(); fillOL(c, K.jacketD, 6);
  if (sd < 0){   // the "?" pin sits on the left lapel
    c.fillStyle = K.pin; circ(c, 60, SH_Y + 50, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    c.save(); c.scale(-1, 1);   // undo the mirror so the "?" reads the right way round
    c.fillStyle = OL; c.font = '900 21px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -60, SH_Y + 51); c.restore();
  }
  c.restore();
}

// ---------------------------------------------------------------- the rig
function tallFull(c, x, y, s, p = {}){
  const t = p.t || 0;
  const lk = (EXPR[p.expr] || {}).laughing ? Math.pow(Math.abs(Math.sin(t*Math.PI*4.6)), .8) : 0;
  const shake = p.shake ? [Math.sin(t*83)*5*p.shake, Math.cos(t*71)*4*p.shake] : [0, 0];
  c.save(); c.translate(x + shake[0]*s, y + shake[1]*s); c.scale(s, s);
  if (p.flip) c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const wk = p.walk || 0, ws = Math.sin(wk);
  const hop = p.hop ? -Math.abs(Math.sin(t*8))*50 : 0;
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 6, 150 + hop*.5, 20, 0, 0, TAU); c.fill(); }
  const bob = Math.sin(t*2.4)*2.5 + (p.walk ? -Math.abs(Math.cos(wk))*13 : 0);
  c.translate(0, hop);
  if (p.lean){ c.translate(0, -300); c.rotate(p.lean); c.translate(0, 300); }

  // ---- legs: slim trousers + chunky boots (the soles stay on the ground, the body bobs above them)
  for (const sd of [-1, 1]){
    let a = (sd < 0 ? p.legL : p.legR) || 0, b = (sd < 0 ? p.kneeL : p.kneeR) || 0, lift = 0;
    a += STANCE;
    if (p.walk){ const ph = sd < 0 ? ws : -ws; b += Math.max(0, ph)*.8; lift = Math.max(0, ph)*34; a += ph*.1; }
    const hx = sd*HIP_X, hy = HIP_Y + 6 + bob;
    const kx = hx + Math.sin(sd*a)*SEG + sd*2, ky = hy + Math.cos(a)*SEG;
    const sh = 1 - b*.5, fx = kx + Math.sin(sd*a)*SEG*sh + sd*(2 + b*16), fy = ky + Math.cos(a)*SEG*sh - b*20 - lift;
    seg(c, [[hx, hy], [kx, ky], [fx, fy]], 28, K.pants, 13);
    ln2(c, [[hx + sd*8, hy + 8], [kx + sd*8, ky]], 5, K.pantsD);   // seam
    boot(c, fx + sd*4, fy, sd, sd*a*.25 - b*sd*.18);
  }

  c.save(); c.translate(0, bob);
  // ---- arm geometry (drawn after the torso)
  const arm = sd => {
    const a = armSpec(sd < 0 ? p.armL : p.armR);
    let a0 = a[0];
    if (p.walk && isDown(sd < 0 ? p.armL : p.armR)) a0 += (sd < 0 ? ws : -ws)*.34;     // arms that just hang swing while he walks
    const bend = a[1];
    const sx = sd*SX, sy = SY;
    const ex = sx + sd*Math.sin(a0)*L1, ey = sy + Math.cos(a0)*L1;
    const aa = a0 + bend;
    const hx = ex + sd*Math.sin(aa)*L2, hy = ey + Math.cos(aa)*L2;
    return {sx, sy, ex, ey, hx, hy, ang:Math.atan2(sd*Math.sin(aa), Math.cos(aa)), g:a[2], f:!!a[3], side:sd};
  };
  const AL = arm(-1), AR = arm(1);

  // ---- neck, cream shirt, open jacket
  c.fillStyle = K.skin; c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.roundRect(-17, SH_Y - 40, 34, 52, 4); c.fill(); c.stroke();
  c.fillStyle = K.shade; c.fillRect(-13, SH_Y - 36, 26, 14);
  c.fillStyle = K.shirtT; c.beginPath(); c.moveTo(-29, SH_Y + 2); c.lineTo(29, SH_Y + 2); c.lineTo(27, HEM_Y + 2); c.lineTo(-27, HEM_Y + 2); c.closePath(); c.fill(); c.lineWidth = 6; c.stroke();
  c.fillStyle = K.shirtD; c.fillRect(-27, SH_Y + 4, 54, 10);                                           // collar shadow
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, SH_Y + 44); c.lineTo(0, HEM_Y); c.stroke();
  jacketSide(c, -1); jacketSide(c, 1);

  // ---- arms: sleeve + rolled cuff + glove.  Arms flagged "in front of the head" are drawn after it.
  const drawArm = A => {
    const ctl = noodle(c, [A.sx, A.sy], [A.ex, A.ey], [A.hx, A.hy], 31, K.jacket, 14);
    c.save(); c.beginPath(); c.moveTo(A.sx, A.sy); c.quadraticCurveTo(ctl[0], ctl[1], A.hx, A.hy); c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineCap = 'round'; c.stroke(); c.restore();
    const dx = A.hx - ctl[0], dy = A.hy - ctl[1], dl = Math.hypot(dx, dy) || 1, ux = dx/dl, uy = dy/dl;
    c.save(); c.translate(A.hx - ux*16, A.hy - uy*16); c.rotate(Math.atan2(uy, ux) + Math.PI/2);
    c.beginPath(); c.roundRect(-24, -11, 48, 22, 7); fillOL(c, K.cuff, 6);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke(); c.restore();
    A.ux = ux; A.uy = uy;
  };
  const glove = A => { const g = (p.pointer && A.side > 0) ? 'fist' : A.g; hand(c, A.hx + A.ux*20, A.hy + A.uy*20, HAND_S, Math.atan2(A.ux, -A.uy), g, A.side < 0, 8); };
  const back = [AL, AR].filter(A => !A.f), front = [AL, AR].filter(A => A.f);
  for (const A of back) drawArm(A);
  for (const A of front){ A.ux = 0; A.uy = 1; }      // (set properly when they are drawn; the pointer/hold need back arms only)
  if (p.pointer){ const A = AR, Lp = 330; seg(c, [[A.hx - A.ux*20, A.hy - A.uy*20], [A.hx + A.ux*Lp, A.hy + A.uy*Lp]], 9, K.pointer, 10);
    c.strokeStyle = OL; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(A.hx + A.ux*(Lp - 30), A.hy + A.uy*(Lp - 30)); c.lineTo(A.hx + A.ux*Lp, A.hy + A.uy*Lp); c.stroke(); }
  if (p.hold){ c.save(); p.hold(c, {AL, AR}); c.restore(); }
  for (const A of back) glove(A);

  // ---- head (big, on a short neck)
  c.save(); c.translate(p.headX || 0, HEAD_Y + (p.headY || 0) - lk*10); c.rotate((p.tilt || 0) + (lk ? -.05 + lk*.03 : 0)); c.scale(HEAD_S, HEAD_S);
  mauHead(c, p);
  c.restore();
  for (const A of front){ drawArm(A); glove(A); }
  c.restore();   // bob
  c.restore();
}

// blend two arm presets (k 0..1, it may overshoot); the glove and the "in front of the head" flag swap half-way
MAU.tallMixArm = (a, b, k) => { a = armSpec(a); b = armSpec(b); return [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, k < .5 ? a[2] : b[2], k < .5 ? a[3] : b[3]]; };
MAU.tallFull = tallFull;
MAU.TALL_ARMS = TALL_ARMS;
MAU.tallReach = (x, y, pick, g, front) => at(x, y, pick, g, front);
MAU.TALL_K = .84;
MAU.TALL = {SH_Y, HEM_Y, HIP_Y, HEAD_Y, HEAD_S, SX, SY, L1, L2, SEG, ANKLE, HAND_S};
})();
