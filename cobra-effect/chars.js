'use strict';
// =====================================================================
//  THE COBRA EFFECT — cast and props.
//   CE.cobra      the Indian cobra (Naja naja), reared with its hood spread.
//                 view:'front' (pale throat, dark throat bands, belly scales) or
//                 'back' (olive-brown hood with the pale "spectacle" marking).
//                 Smooth tube body (one spine, painted in order, so coils pass over
//                 each other cleanly), sway, flicking forked tongue, fangs, glow eyes.
//   CE.snake      a cobra slithering along the ground (side view).
//   CE.deadCobra  a cartoon "dead" cobra: limp, X eyes, tongue out (no blood).
//   CE.rat        cute-creepy rat with a long pink tail.
//   People (CAST.ball specs with realistic skin tones, everyone has hair):
//   CE.OFFICER (pith helmet, red coat, buttons, Sam Browne belt, big mustache,
//   sideburns), CE.FRENCH (kepi, white colonial uniform), villagers CE.V.*.
//   Props: coin bag, coins, basket, ledger, rupee coin, rat tail, scarf.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const shade = CAST.shade;
const CE = window.CE = {};

function ln(c, pts, w, col, cap = 'round'){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.strokeStyle = col; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(); }
function fo(c, fill, lw = 6){ if (fill){ c.fillStyle = fill; c.fill(); } if (lw){ c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); } }
CE.ln = ln; CE.fo = fo;

// ---------------------------------------------------------------- cobra colours (Naja naja: brown / black-olive back, pale belly)
const CB = {back:'#3B2E1C', backL:'#5E4A2C', backD:'#1E160D', belly:'#D8C089', bellyD:'#B39A62', band:'#1A120A', spec:'#E8D6A4', eye:'#F5C211', tongue:'#D6336C'};
CE.CB = CB;

// a smooth tube along a spine (array of [x,y]); width w(u) (u 0 = tail, 1 = head end).
// Painted segment by segment (outline, then colour, then sheen) so a later part of the body
// cleanly passes OVER an earlier part, and no seams show inside one run.
CE.tube = function(c, pts, wf, o = {}){
  const n = pts.length, col = o.col || CB.back, colF = o.colF, sheen = o.sheen ?? 'rgba(255,240,200,.22)', scales = o.scales ?? true;
  c.lineJoin = 'round';
  for (let i = 0; i < n - 1; i++){
    const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], u = i/(n - 1), w = wf(u);
    const seg = [a, b, d];
    const cc = colF ? colF(u) : col;
    ln(c, seg, w + 12, OL, i === 0 ? 'round' : 'butt');
    ln(c, seg, w, cc, i === 0 ? 'round' : 'butt');
  }
  // sheen + belly edge + scales, on a second pass only where requested (single uncrossed runs)
  if (sheen || scales){
    for (let i = 1; i < n - 1; i++){
      const b = pts[i], d = pts[i + 1], u = i/(n - 1), w = wf(u), dx = d[0] - b[0], dy = d[1] - b[1], L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L;
      if (o.passes && !o.passes(u)) continue;
      if (sheen){ c.strokeStyle = sheen; c.lineWidth = w*.22; c.lineCap = 'round'; c.beginPath(); c.moveTo(b[0] + nx*w*.22, b[1] + ny*w*.22); c.lineTo(d[0] + nx*w*.22, d[1] + ny*w*.22); c.stroke(); }
      if (scales && i % 3 === 0 && w > 16){ c.strokeStyle = o.scaleCol || 'rgba(20,12,6,.28)'; c.lineWidth = 2.5;
        for (const k of [-.28, .06]){ const px = b[0] + nx*w*k, py = b[1] + ny*w*k; c.beginPath(); c.arc(px, py, w*.11, Math.atan2(dy, dx) - 1.2, Math.atan2(dy, dx) + 1.2); c.stroke(); } }
    }
  }
};
const smooth = (pts, it = 2) => { for (let k = 0; k < it; k++){ const q = [pts[0]]; for (let i = 0; i < pts.length - 1; i++){ const a = pts[i], b = pts[i + 1]; q.push([a[0]*.75 + b[0]*.25, a[1]*.75 + b[1]*.25], [a[0]*.25 + b[0]*.75, a[1]*.25 + b[1]*.75]); } q.push(pts[pts.length - 1]); pts = q; } return pts; };
CE.smooth = smooth;
// cubic bezier sampled
const bez = (p0, p1, p2, p3, n) => Array.from({length:n}, (_, i) => { const t = i/(n - 1), m = 1 - t; return [m*m*m*p0[0] + 3*m*m*t*p1[0] + 3*m*t*t*p2[0] + t*t*t*p3[0], m*m*m*p0[1] + 3*m*m*t*p1[1] + 3*m*t*t*p2[1] + t*t*t*p3[1]]; });
CE.bez = bez;

// eye: amber iris, round black pupil, heavy brow scale (menacing). glow for dark shots.
function cEye(c, x, y, r, o = {}){
  if (o.glow){ glow(c, x, y, r*5, 'rgba(255,190,30,.6)', o.glow); }
  c.beginPath(); c.ellipse(x, y, r, r*.9, 0, 0, TAU); fo(c, o.glow ? '#FFE45C' : CB.eye, 5);
  c.fillStyle = 'rgba(200,90,0,.45)'; c.beginPath(); c.ellipse(x, y + r*.3, r*.8, r*.5, 0, 0, TAU); c.fill();
  // vertical slit pupil
  const px = x + (o.lx || 0)*r*.25; c.beginPath(); c.moveTo(px, y - r*.85); c.quadraticCurveTo(px + r*.28, y, px, y + r*.85); c.quadraticCurveTo(px - r*.28, y, px, y - r*.85); c.closePath(); c.fillStyle = '#0B0806'; c.fill();
  c.beginPath(); c.arc(x - r*.42, y - r*.38, r*.18, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
}
function xEye(c, x, y, r){ ln(c, [[x - r, y - r], [x + r, y + r]], 9, OL); ln(c, [[x + r, y - r], [x - r, y + r]], 9, OL); }
// forked tongue from (x,y) pointing in direction ang, length L
function tongue(c, x, y, ang, L, w = 9){
  const ex = x + Math.cos(ang)*L, ey = y + Math.sin(ang)*L, f = L*.32;
  const pts = [[x, y], [ex, ey]];
  ln(c, pts, w + 6, OL); ln(c, pts, w, CB.tongue);
  for (const s of [-1, 1]){ const a = ang + s*.45, q = [[ex - Math.cos(ang)*2, ey - Math.sin(ang)*2], [ex + Math.cos(a)*f, ey + Math.sin(a)*f]]; ln(c, q, w + 4, OL); ln(c, q, w - 2, CB.tongue); }
}
CE.tongue = tongue;

// ---------------------------------------------------------------- THE REARED COBRA
// (x,y) = ground under the coils. s=1 -> about 780 px tall when fully reared.
// o: t, rise 0..1, hood 0..1, view 'front'|'back', sway (px), mouth 0..1, tongue (auto flick), glow 0..1,
//    lean (head offset x), look [x,y], coil (true), dark (night tint of colours), angry (brow)
CE.cobra = function(c, x, y, s, o = {}){
  const t = o.t || 0, rise = o.rise ?? 1, hood = o.hood ?? 1, view = o.view || 'front', sway = (o.sway ?? 26)*Math.sin(t*1.9 + (o.ph || 0));
  c.save(); c.translate(x, y); c.scale(s, s); if (o.flip) c.scale(-1, 1);
  // shadow
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 6, 230, 40, 0, 0, TAU); c.fill();
  // head position
  const hx = sway + (o.lean || 0), hy = lerp(-150, -640, ease(rise)) + Math.sin(t*3.1 + (o.ph || 0))*6;
  // spine: tail tip -> coil loops on the ground -> up the neck to under the hood
  const coil = [];
  const N = 46;
  for (let i = 0; i < N; i++){ const u = i/(N - 1), a = -Math.PI*.15 + u*Math.PI*3.1, r = lerp(205, 120, u);
    coil.push([Math.cos(a)*r, -Math.sin(a)*r*.30 - 40 + u*8]); }
  // the tail tip trails out to the right
  coil.unshift([300, -20], [250, -10]);
  const base = coil[coil.length - 1];
  const neckTop = [hx*.9, hy + 210];
  const neck = bez(base, [base[0] - 60, base[1] - 120], [hx*.4 - 50, lerp(base[1] - 80, hy + 360, .6)], neckTop, 22);
  const spine = smooth(coil.concat(neck.slice(1)), 1);
  const n = spine.length, nc = coil.length*2;     // index where the neck starts (approx, after smoothing x2)
  const wf = u => { const i = u*(n - 1); if (i < 8) return lerp(10, 54, i/8); if (i < nc) return lerp(54, 62, i/nc); return lerp(62, 50, (i - nc)/(n - nc)); };
  const front = view === 'front';
  CE.tube(c, spine, wf, {colF:u => { const i = u*(n - 1); if (i < nc) return (i % 22 < 11) ? CB.back : CB.backL; return front ? CB.belly : CB.back; },
    sheen:'rgba(255,236,190,.20)', scaleCol:front ? 'rgba(90,60,20,.35)' : 'rgba(10,6,2,.35)'});
  // belly scale bands on the front of the neck
  if (front){ for (let i = nc + 2; i < n - 2; i += 3){ const b = spine[i], d = spine[i + 1], dx = d[0] - b[0], dy = d[1] - b[1], L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L, w = wf(i/(n - 1))*.46;
    ln(c, [[b[0] - nx*w, b[1] - ny*w], [b[0] + nx*w, b[1] + ny*w]], 3, 'rgba(120,88,40,.55)'); } }
  // ---- hood
  const hw = lerp(50, 175, ease(hood)), hh = lerp(260, 330, hood);
  c.save(); c.translate(hx, hy);
  const hoodPath = () => { c.beginPath(); c.moveTo(0, -56); c.bezierCurveTo(hw*.72, -70, hw*1.06, -6, hw, 80); c.bezierCurveTo(hw*.94, 170, hw*.38, hh - 70, 30, hh); c.lineTo(-30, hh);
    c.bezierCurveTo(-hw*.38, hh - 70, -hw*.94, 170, -hw, 80); c.bezierCurveTo(-hw*1.06, -6, -hw*.72, -70, 0, -56); c.closePath(); };
  hoodPath(); fo(c, CB.back, 8);
  c.save(); hoodPath(); c.clip();
  if (front){
    // pale throat, dark throat bands, belly scales, the two lateral dark spots under the hood
    c.fillStyle = CB.belly; c.beginPath(); c.ellipse(0, 160, hw*.56, 200, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(160,120,60,.22)'; c.beginPath(); c.ellipse(hw*.38, 160, hw*.3, 190, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(120,88,40,.3)'; c.lineWidth = 2.5; for (let yy = 110; yy < hh; yy += 30){ const ww = hw*.6*Math.sqrt(Math.max(0, 1 - Math.pow((yy - 150)/210, 2))); c.beginPath(); c.moveTo(-ww, yy); c.quadraticCurveTo(0, yy + 8, ww, yy); c.stroke(); }
    c.fillStyle = CB.band; for (const [yy, th] of [[168, 34], [228, 24]]){ c.beginPath(); c.moveTo(-hw, yy); c.quadraticCurveTo(0, yy + 18, hw, yy); c.lineTo(hw, yy + th); c.quadraticCurveTo(0, yy + th + 18, -hw, yy + th); c.closePath(); c.fill(); }
    c.fillStyle = CB.band; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*hw*.66, 96, 20*hood + 3, 28*hood + 3, 0, 0, TAU); c.fill(); }
    c.strokeStyle = CB.backD; c.lineWidth = 40; hoodPath(); c.stroke(); c.strokeStyle = 'rgba(255,236,190,.16)'; c.lineWidth = 3; const R2 = rng(5); for (let i = 0; i < 60; i++){ const px = (R2() - .5)*hw*2, py = R2()*hh - 40; if (Math.abs(px) < hw*.5) continue; c.beginPath(); c.arc(px, py, 9, Math.PI + .4, -.4); c.stroke(); }
  } else {
    c.fillStyle = CB.backL; c.beginPath(); c.ellipse(0, 120, hw*.62, 190, 0, 0, TAU); c.globalAlpha = .45; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(10,6,2,.3)'; c.lineWidth = 2.5; const R = rng(11); for (let i = 0; i < 110; i++){ const px = (R() - .5)*hw*2, py = R()*hh - 40; c.beginPath(); c.arc(px, py, 10, .3, Math.PI - .3); c.stroke(); }
    // the spectacle (binocellate) marking: two big pale rings with dark centres, joined below by a curved band
    if (hood > .3){ const k = clamp((hood - .3)/.7), sx = hw*.46, ry = 70;
      c.save(); c.globalAlpha = k; c.lineCap = 'round';
      c.strokeStyle = OL; c.lineWidth = 40; c.beginPath(); c.moveTo(-sx, ry + 30); c.bezierCurveTo(-sx*.7, ry + 150, sx*.7, ry + 150, sx, ry + 30); c.stroke();
      c.strokeStyle = CB.spec; c.lineWidth = 26; c.stroke();
      for (const d of [-1, 1]){ c.beginPath(); c.ellipse(d*sx, ry, 48, 52, 0, 0, TAU); fo(c, CB.spec, 7); c.beginPath(); c.ellipse(d*sx, ry, 24, 27, 0, 0, TAU); fo(c, CB.backD, 5); }
      c.restore(); }
  }
  c.restore();
  hoodPath(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.restore();
  // ---- head (wedge-shaped, heavy brow ridges over slit-pupil eyes, gaping jaws with long fangs)
  c.save(); c.translate(hx, hy); c.rotate((o.tilt || 0) + Math.sin(t*1.9 + (o.ph || 0))*.05); c.scale(1.2, 1.2);
  const hiss = o.hiss === false ? 0 : .32*Math.pow(Math.max(0, Math.sin(t*1.3 + (o.ph || 0)*2)), 6);
  const mouth = clamp(Math.max(o.mouth || 0, hiss));
  const headPath = () => { c.beginPath(); c.moveTo(0, -80); c.bezierCurveTo(56, -80, 78, -30, 72, 10); c.bezierCurveTo(66, 48, 34, 70, 0, 72); c.bezierCurveTo(-34, 70, -66, 48, -72, 10); c.bezierCurveTo(-78, -30, -56, -80, 0, -80); c.closePath(); };
  const gape = mouth*86;
  if (front && mouth > .02){
    // lower jaw drops open
    c.beginPath(); c.moveTo(-60, 30); c.quadraticCurveTo(-58, 70 + gape, 0, 86 + gape); c.quadraticCurveTo(58, 70 + gape, 60, 30); c.closePath(); fo(c, CB.back, 7);
    c.beginPath(); c.moveTo(-50, 34); c.quadraticCurveTo(-48, 62 + gape*.95, 0, 74 + gape*.95); c.quadraticCurveTo(48, 62 + gape*.95, 50, 34); c.closePath(); fo(c, '#4A0E10', 5);
    c.fillStyle = '#C9505A'; c.beginPath(); c.ellipse(0, 50 + gape*.75, 30, 10 + gape*.18, 0, 0, TAU); c.fill();
  }
  headPath(); fo(c, CB.back, 8);
  c.save(); headPath(); c.clip();
  c.fillStyle = CB.backL; c.beginPath(); c.ellipse(-12, -44, 40, 26, -.2, 0, TAU); c.globalAlpha = .7; c.fill(); c.globalAlpha = 1;
  c.fillStyle = 'rgba(255,240,200,.18)'; c.beginPath(); c.ellipse(-24, -56, 16, 8, -.4, 0, TAU); c.fill();
  // head shields (big scales)
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -80); c.lineTo(0, -24); c.moveTo(-42, -54); c.quadraticCurveTo(0, -36, 42, -54); c.moveTo(-26, -24); c.quadraticCurveTo(0, -12, 26, -24); c.moveTo(-60, 30); c.quadraticCurveTo(0, 46, 60, 30); c.stroke();
  c.restore();
  headPath(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  if (front){
    if (o.dead) { xEye(c, -38, 0, 16); xEye(c, 38, 0, 16); }
    else {
      const lk = o.look || [0, 0];
      cEye(c, -40, 2, 17, {glow:o.glow, lx:lk[0]}); cEye(c, 40, 2, 17, {glow:o.glow, lx:lk[0]});
      // heavy brow ridges slanting down to the snout: a permanent glare
      for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*76, -22); c.lineTo(sx*14, 2); c.lineTo(sx*12, -14); c.quadraticCurveTo(sx*44, -34, sx*74, -36); c.closePath(); fo(c, CB.backD, 4.5); }
    }
    // upper jaw edge, nostrils, fangs
    if (mouth > .02){
      for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*26, 38); c.quadraticCurveTo(sx*24, 60 + mouth*30, sx*17, 70 + mouth*42); c.quadraticCurveTo(sx*14, 56, sx*12, 40); c.closePath(); fo(c, '#FFFDF2', 3.5); }
    } else ln(c, [[-56, 40], [-20, 44], [0, 42], [20, 44], [56, 40]], 5, OL);
    c.fillStyle = OL; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*11, 26, 4, 3, 0, 0, TAU); c.fill(); }
    // tongue flick
    const fl = o.tongue === false ? 0 : (o.tongue === true ? 1 : Math.max(0, Math.sin(t*7 + (o.ph || 0)*3)) > .55 ? 1 : 0);
    if (fl || mouth > .3) tongue(c, 0, 44 + gape*.6, Math.PI/2 + Math.sin(t*23)*.15, 60 + mouth*50 + Math.sin(t*31)*10, 9);
  }
  c.restore();
  c.restore();
  return {hx:x + hx*s*(o.flip ? -1 : 1), hy:y + hy*s};
};

// a cobra in a group: every one gets its own pose, size, sway and threat (some strike with jaws open)
CE.cobraVar = function(c, x, y, s, i, t, o = {}){
  const R = rng(i*97 + 13), k = R();
  const strike = k < .35, back = !strike && R() < .3;
  return CE.cobra(c, x, y, s*(.85 + R()*.35), Object.assign({t:t*(.85 + R()*.3), ph:i*1.7 + R()*3, view:back ? 'back' : 'front', mouth:strike ? .55 + .45*Math.abs(Math.sin(t*2.2 + i)) : R()*.25,
    lean:(R() - .5)*90, tilt:(R() - .5)*.35, sway:12 + R()*22, rise:.8 + R()*.2, flip:R() > .5}, o));
};

// ---------------------------------------------------------------- slithering cobra (side view along the ground)
// (x,y) = head (ground level), dir 1 = moving right. len body length. lift raises the head and a small hood.
CE.snake = function(c, x, y, s, o = {}){
  const t = o.t || 0, dir = o.dir || 1, len = o.len || 520, amp = o.amp ?? 34, lift = o.lift ?? .35;
  c.save(); c.translate(x, y); c.scale(s*dir, s);
  const pts = [], N = 34;
  for (let i = 0; i < N; i++){ const u = i/(N - 1), px = -len + u*len; const w = Math.sin(u*Math.PI*2.4 - t*7)*amp*(.4 + .6*(1 - u));
    const py = w*.35 - Math.pow(Math.max(0, u - .78)/.22, 2)*lift*120; pts.push([px, py]); }
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(-len/2, 18, len*.55, 16, 0, 0, TAU); c.fill();
  CE.tube(c, pts, u => u < .12 ? lerp(6, 30, u/.12) : u > .92 ? 32 : 32, {colF:u => (Math.floor(u*12) % 2) ? CB.back : CB.backL});
  // small side hood + head
  const h = pts[N - 1];
  c.save(); c.translate(h[0], h[1]);
  if (lift > .2){ c.beginPath(); c.ellipse(-26, 30, 20 + lift*14, 46 + lift*20, .1, 0, TAU); fo(c, CB.back, 6); c.beginPath(); c.ellipse(-18, 38, 8 + lift*4, 30 + lift*10, .1, 0, TAU); c.fillStyle = CB.belly; c.fill(); }
  c.beginPath(); c.moveTo(-30, -22); c.bezierCurveTo(10, -34, 52, -22, 60, -2); c.bezierCurveTo(54, 18, 20, 24, -30, 20); c.closePath(); fo(c, CB.back, 6);
  c.beginPath(); c.moveTo(-26, 10); c.bezierCurveTo(10, 16, 40, 14, 58, 2); c.lineTo(58, 8); c.bezierCurveTo(40, 22, 0, 24, -26, 18); c.closePath(); c.fillStyle = CB.belly; c.fill();
  if (o.dead) xEye(c, 22, -8, 9); else cEye(c, 22, -8, 10, {glow:o.glow});
  if (!o.dead){ c.fillStyle = CB.backD; c.beginPath(); c.moveTo(8, -18); c.lineTo(40, -14); c.lineTo(36, -22); c.lineTo(10, -26); c.closePath(); c.fill(); }
  if (o.dead) { ln(c, [[52, 6], [70, 30]], 10, OL); ln(c, [[52, 6], [70, 30]], 5, CB.tongue); }
  else if (Math.sin(t*8 + (o.ph || 0)) > .3) tongue(c, 58, 4, Math.sin(t*25)*.2, 44, 6);
  c.restore();
  c.restore();
};

// ---------------------------------------------------------------- cartoon "dead" cobra: limp, belly-up-ish, X eyes, tongue out
CE.deadCobra = function(c, x, y, s, o = {}){
  const len = o.len || 520, rot = o.rot || 0, droop = o.droop || 0;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s*(o.flip ? -1 : 1), s);
  const pts = []; const N = 30;
  for (let i = 0; i < N; i++){ const u = i/(N - 1), px = -len/2 + u*len, py = Math.sin(u*Math.PI*2 + (o.ph || 0))*22 + droop*Math.pow(Math.abs(u - .5)*2, 2)*120; pts.push([px, py]); }
  CE.tube(c, pts, u => u < .14 ? lerp(5, 28, u/.14) : 30, {colF:u => (Math.floor(u*10) % 2) ? CB.back : CB.backL});
  const h = pts[N - 1];
  c.save(); c.translate(h[0] + 10, h[1]); c.rotate(.15);
  c.beginPath(); c.moveTo(-26, -22); c.bezierCurveTo(14, -32, 54, -20, 60, 0); c.bezierCurveTo(54, 20, 14, 26, -26, 20); c.closePath(); fo(c, CB.back, 6);
  c.beginPath(); c.moveTo(-22, 10); c.bezierCurveTo(14, 16, 44, 14, 58, 4); c.lineTo(58, 10); c.bezierCurveTo(40, 24, 0, 24, -22, 18); c.closePath(); c.fillStyle = CB.belly; c.fill();
  xEye(c, 22, -6, 10);
  ln(c, [[56, 8], [62, 34], [56, 44]], 12, OL); ln(c, [[56, 8], [62, 34], [56, 44]], 6, CB.tongue);
  c.restore();
  c.restore();
};

// ---------------------------------------------------------------- rat (cute-creepy). (x,y) = feet, dir 1 = facing right
CE.rat = function(c, x, y, s, o = {}){
  const t = o.t || 0, dir = o.dir || 1, ph = o.ph || 0, run = o.run ? Math.sin(t*22 + ph) : 0, col = o.col || '#7B6F66', colD = shade(col, .75);
  c.save(); c.translate(x, y + (o.run ? -Math.abs(run)*8 : 0)); c.scale(s*dir, s);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 4, 90, 12, 0, 0, TAU); c.fill();
  // tail: long, pink, curling, ringed
  const tw = Math.sin(t*5 + ph);
  const tail = bez([-70, -30], [-170, -10 + tw*20], [-210, -120 - tw*30], [-140 - tw*20, -150], 18);
  for (let i = 0; i < tail.length - 1; i++){ const w = lerp(13, 4, i/(tail.length - 1)); ln(c, [tail[i], tail[i + 1]], w + 6, OL, 'round'); }
  for (let i = 0; i < tail.length - 1; i++){ const w = lerp(13, 4, i/(tail.length - 1)); ln(c, [tail[i], tail[i + 1]], w, '#F0A1A8', 'round'); }
  // feet
  c.fillStyle = '#F0A1A8'; for (const fx of [-40, 30]){ c.beginPath(); c.ellipse(fx + run*10, -4, 16, 8, 0, 0, TAU); fo(c, '#F0A1A8', 4); }
  // body
  c.beginPath(); c.moveTo(-86, -30); c.bezierCurveTo(-90, -100, 0, -120, 46, -84); c.bezierCurveTo(70, -70, 96, -56, 118, -40); c.bezierCurveTo(100, -18, 60, -10, 30, -10); c.lineTo(-60, -10); c.bezierCurveTo(-80, -12, -86, -20, -86, -30); c.closePath(); fo(c, col, 7);
  c.fillStyle = shade(col, 1.25); c.beginPath(); c.ellipse(-10, -28, 54, 16, 0, 0, TAU); c.fill();
  // fur tufts
  c.strokeStyle = colD; c.lineWidth = 4; for (const [a, b] of [[-60, -86], [-30, -100], [0, -102]]){ c.beginPath(); c.moveTo(a, b); c.lineTo(a + 10, b - 10); c.lineTo(a + 16, b + 2); c.stroke(); }
  // ear
  c.beginPath(); c.ellipse(36, -96, 24, 28, -.3, 0, TAU); fo(c, col, 6); c.beginPath(); c.ellipse(36, -94, 13, 17, -.3, 0, TAU); c.fillStyle = '#F0A1A8'; c.fill();
  // eye (beady, red glint), nose, teeth, whiskers
  c.beginPath(); c.arc(76, -66, 10, 0, TAU); c.fillStyle = o.glow ? '#FF4D4D' : '#120A08'; c.fill(); c.beginPath(); c.arc(73, -69, 3.5, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
  if (o.glow) glow(c, 76, -66, 40, 'rgba(255,60,60,.5)');
  c.beginPath(); c.arc(120, -40, 9, 0, TAU); fo(c, '#F37C8A', 4);
  c.beginPath(); c.rect(98, -28, 9, 12); fo(c, '#FFF8E0', 3); c.beginPath(); c.rect(107, -29, 9, 12); fo(c, '#FFF8E0', 3);
  c.strokeStyle = OL; c.lineWidth = 2.5; for (const a of [-.35, -.1, .15]){ c.beginPath(); c.moveTo(110, -44); c.lineTo(110 + Math.cos(a)*56, -44 + Math.sin(a)*56 + Math.sin(t*9 + ph)*3); c.stroke(); }
  c.restore();
};
// a rat tail on its own (the "receipt")
CE.ratTail = function(c, x, y, s, t = 0, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const pts = bez([0, 0], [20, 80], [-40, 160], [10 + Math.sin(t*4)*14, 260], 16);
  for (let i = 0; i < pts.length - 1; i++){ const w = lerp(14, 4, i/(pts.length - 1)); ln(c, [pts[i], pts[i + 1]], w + 6, OL); }
  for (let i = 0; i < pts.length - 1; i++){ const w = lerp(14, 4, i/(pts.length - 1)); ln(c, [pts[i], pts[i + 1]], w, '#F0A1A8'); }
  c.strokeStyle = 'rgba(160,70,80,.5)'; c.lineWidth = 2; for (let i = 2; i < pts.length - 2; i += 2){ c.beginPath(); c.arc(pts[i][0], pts[i][1], 6, 0, Math.PI); c.stroke(); }
  c.restore();
};

// ---------------------------------------------------------------- props
CE.coin = function(c, x, y, r, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.sx ?? 1, 1);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); fo(c, '#F2C14E', Math.max(3, r*.14));
  c.beginPath(); c.arc(0, 0, r*.74, 0, TAU); c.strokeStyle = '#C98E1E'; c.lineWidth = r*.1; c.stroke();
  if (r > 22) text(c, o.label || '₹', 0, r*.04, r*.9, {font:FONT_T, weight:400, color:'#B06F10'});
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-r*.35, -r*.4, r*.22, r*.12, -.6, 0, TAU); c.fill();
  c.restore();
};
// burlap money bag with a rupee sign; k = how full / bulge
CE.bag = function(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s*(o.squash || 1));
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 6, 170, 26, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-60, -230); c.bezierCurveTo(-120, -170, -190, -110, -170, -40); c.bezierCurveTo(-150, 10, 150, 10, 170, -40); c.bezierCurveTo(190, -110, 120, -170, 60, -230); c.closePath(); fo(c, '#C9A26A', 9);
  c.fillStyle = 'rgba(120,80,30,.25)'; c.beginPath(); c.ellipse(70, -90, 60, 90, .2, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(110,75,30,.35)'; c.lineWidth = 3; for (let i = -150; i < 160; i += 22){ c.beginPath(); c.moveTo(i, -200); c.lineTo(i*.9, 0); c.stroke(); }
  // neck + tie
  c.beginPath(); c.moveTo(-60, -230); c.lineTo(-90, -300); c.lineTo(-30, -280); c.lineTo(0, -310); c.lineTo(30, -280); c.lineTo(90, -300); c.lineTo(60, -230); c.closePath(); fo(c, '#C9A26A', 8);
  c.beginPath(); c.roundRect(-70, -246, 140, 30, 12); fo(c, '#8A3B12', 6);
  text(c, '₹', 0, -100, 130, {font:FONT_T, weight:400, color:'#7A1E12'});
  if (o.coins) for (let i = 0; i < 3; i++) CE.coin(c, -40 + i*40, -300 - i*8, 26, {rot:i});
  c.restore();
};
// round wicker snake-charmer basket with lid
CE.basket = function(c, x, y, s, o = {}){
  const lid = o.lid ?? 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 4, 130, 22, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-110, -150); c.bezierCurveTo(-140, -90, -130, -20, -90, 0); c.lineTo(90, 0); c.bezierCurveTo(130, -20, 140, -90, 110, -150); c.closePath(); fo(c, o.col || '#C7954F', 8);
  c.save(); c.clip(); c.strokeStyle = 'rgba(110,70,25,.55)'; c.lineWidth = 5; for (let yy = -140; yy < 0; yy += 18){ c.beginPath(); c.moveTo(-140, yy); c.quadraticCurveTo(0, yy + 12, 140, yy); c.stroke(); }
  for (let xx = -120; xx < 130; xx += 26){ c.beginPath(); c.moveTo(xx, -150); c.lineTo(xx*.85, 0); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(40, -160, 120, 170); c.restore();
  c.beginPath(); c.ellipse(0, -150, 112, 26, 0, 0, TAU); fo(c, '#2A1A10', 7);
  if (o.inside) { o.inside(c); }
  // lid
  c.save(); c.translate(-100, -160 - lid*40); c.rotate(-lid*1.1);
  c.beginPath(); c.ellipse(100, 0, 122, 30, 0, 0, TAU); fo(c, shade(o.col || '#C7954F', 1.08), 7);
  c.beginPath(); c.ellipse(100, -18, 60, 26, 0, Math.PI, 0); c.closePath(); fo(c, shade(o.col || '#C7954F', .95), 6);
  c.beginPath(); c.arc(100, -42, 12, 0, TAU); fo(c, '#8A3B12', 5);
  c.restore();
  c.restore();
};
CE.ledger = function(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  c.beginPath(); c.roundRect(-200, -130, 400, 260, 10); fo(c, '#7A1E12', 8);
  c.beginPath(); c.roundRect(-188, -120, 186, 240, 6); fo(c, '#FBF3DC', 5); c.beginPath(); c.roundRect(2, -120, 186, 240, 6); fo(c, '#FBF3DC', 5);
  c.strokeStyle = 'rgba(60,40,20,.45)'; c.lineWidth = 3; for (let i = 0; i < 8; i++){ const yy = -96 + i*28; c.beginPath(); c.moveTo(-170, yy); c.lineTo(-20, yy); c.moveTo(20, yy); c.lineTo(170, yy); c.stroke(); }
  c.strokeStyle = '#2A1A10'; c.lineWidth = 4; for (let i = 0; i < Math.min(8, o.ticks ?? 8); i++){ const yy = -100 + i*28; c.beginPath(); c.moveTo(-170, yy); c.lineTo(-90 + (i*37 % 50), yy - 4); c.stroke(); text(c, '₹1', 140, yy - 2, 22, {font:FONT_T, weight:400, color:'#7A1E12'}); }
  c.restore();
};
// a simple scarf knotted at the neck, for Mauricio as a local (drawn in his head space, under the chin)
CE.scarfOver = col => (c, t) => {
  c.save();
  c.beginPath(); c.moveTo(-74, 96); c.quadraticCurveTo(0, 136, 74, 96); c.lineTo(80, 122); c.quadraticCurveTo(0, 168, -80, 122); c.closePath(); fo(c, col, 6);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-64, 116); c.quadraticCurveTo(0, 150, 64, 116); c.stroke();
  const sw = Math.sin(t*3)*6;
  c.beginPath(); c.moveTo(30, 128); c.lineTo(58 + sw, 236); c.lineTo(28 + sw, 240); c.lineTo(12, 134); c.closePath(); fo(c, shade(col, .88), 6);
  c.beginPath(); c.arc(24, 132, 16, 0, TAU); fo(c, col, 5);
  c.restore();
};

// ---------------------------------------------------------------- people
// pith helmet + hair under it + sideburns + big handlebar mustache, in head space (head radius 100)
const pith = (hair, o = {}) => (c, t) => {
  // hair visible under the helmet: sideburns and the back
  for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*80, -66); c.quadraticCurveTo(sx*104, -30, sx*98, 30); c.lineTo(sx*84, 34); c.quadraticCurveTo(sx*86, -10, sx*62, -52); c.closePath(); fo(c, hair, 5); }
  c.beginPath(); c.moveTo(-82, -60); c.quadraticCurveTo(-40, -44, -10, -60); c.quadraticCurveTo(20, -42, 64, -58); c.lineTo(80, -70); c.lineTo(-90, -74); c.closePath(); fo(c, hair, 5);
  // helmet dome
  c.beginPath(); c.moveTo(-100, -66); c.bezierCurveTo(-104, -200, 104, -200, 100, -66); c.closePath(); fo(c, o.col || '#EFE4C4', 7);
  c.fillStyle = 'rgba(150,120,70,.25)'; c.beginPath(); c.moveTo(40, -170); c.bezierCurveTo(90, -150, 100, -100, 98, -70); c.lineTo(60, -70); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(120,95,55,.45)'; c.lineWidth = 3; for (const a of [-50, 0, 50]){ c.beginPath(); c.moveTo(a*.3, -182); c.quadraticCurveTo(a*1.3, -130, a*1.7, -70); c.stroke(); }
  c.beginPath(); c.ellipse(0, -186, 16, 8, 0, 0, TAU); fo(c, o.col || '#EFE4C4', 5);
  // band + brim
  c.beginPath(); c.roundRect(-102, -92, 204, 26, 6); fo(c, o.band || '#8A6A3A', 5);
  c.beginPath(); c.moveTo(-134, -62); c.quadraticCurveTo(0, -88, 134, -62); c.quadraticCurveTo(140, -50, 124, -46); c.quadraticCurveTo(0, -70, -124, -46); c.quadraticCurveTo(-140, -50, -134, -62); c.closePath(); fo(c, o.col || '#EFE4C4', 6);
  // chin strap
  c.strokeStyle = '#6B4A22'; c.lineWidth = 6; c.beginPath(); c.moveTo(-92, -46); c.quadraticCurveTo(-70, 70, 0, 96); c.quadraticCurveTo(70, 70, 92, -46); c.globalAlpha = .0; c.stroke(); c.globalAlpha = 1;
};
const handlebar = (col) => (c, t) => {
  const w = Math.sin(t*2)*2;
  c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-30, 16, -64, 26, -80, 44); c.bezierCurveTo(-96, 58, -112, 40, -104, 24 + w); c.bezierCurveTo(-100, 46, -78, 54, -60, 46); c.bezierCurveTo(-36, 40, -16, 46, 0, 42);
  c.bezierCurveTo(16, 46, 36, 40, 60, 46); c.bezierCurveTo(78, 54, 100, 46, 104, 24 + w); c.bezierCurveTo(112, 40, 96, 58, 80, 44); c.bezierCurveTo(64, 26, 30, 16, 0, 30); c.closePath(); fo(c, col, 5);
  c.strokeStyle = shade(col, 1.6); c.lineWidth = 3; c.beginPath(); c.moveTo(-14, 34); c.quadraticCurveTo(-40, 28, -66, 38); c.moveTo(14, 34); c.quadraticCurveTo(40, 28, 66, 38); c.stroke();
};
// French kepi (red top, navy band, black visor) + hair under it
const kepi = (hair) => (c, t) => {
  for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*82, -60); c.quadraticCurveTo(sx*104, -20, sx*96, 26); c.lineTo(sx*84, 28); c.quadraticCurveTo(sx*84, -10, sx*64, -48); c.closePath(); fo(c, hair, 5); }
  c.beginPath(); c.moveTo(-84, -70); c.lineTo(-74, -190); c.quadraticCurveTo(0, -206, 74, -190); c.lineTo(84, -70); c.closePath(); fo(c, '#C92A2A', 7);
  c.beginPath(); c.moveTo(-84, -70); c.lineTo(-80, -112); c.lineTo(80, -112); c.lineTo(84, -70); c.closePath(); fo(c, '#1E2A5A', 6);
  c.strokeStyle = '#E8B931'; c.lineWidth = 5; c.beginPath(); c.moveTo(-82, -104); c.lineTo(82, -104); c.stroke(); c.beginPath(); c.moveTo(0, -112); c.lineTo(0, -190); c.stroke();
  c.beginPath(); c.ellipse(0, -194, 74, 12, 0, 0, TAU); fo(c, '#B02020', 5);
  c.beginPath(); c.moveTo(-86, -70); c.quadraticCurveTo(0, -60, 86, -70); c.quadraticCurveTo(70, -40, 0, -42); c.quadraticCurveTo(-70, -40, -86, -70); c.closePath(); fo(c, '#111111', 5);
};
// a turban (pagri) wrapped over the hair; hair still shows at the temples
const turban = (col, hair) => (c, t) => {
  for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*84, -50); c.quadraticCurveTo(sx*102, -10, sx*96, 30); c.lineTo(sx*84, 30); c.quadraticCurveTo(sx*84, -8, sx*66, -40); c.closePath(); fo(c, hair, 5); }
  c.beginPath(); c.moveTo(-104, -50); c.bezierCurveTo(-120, -190, 120, -190, 104, -50); c.quadraticCurveTo(0, -80, -104, -50); c.closePath(); fo(c, col, 7);
  c.strokeStyle = shade(col, .72); c.lineWidth = 6; for (const k of [0, 1, 2]){ c.beginPath(); c.moveTo(-100 + k*10, -64 - k*34); c.quadraticCurveTo(0, -96 - k*40, 100 - k*10, -64 - k*34 - 20); c.stroke(); }
  c.beginPath(); c.ellipse(-20, -120, 26, 34, -.5, 0, TAU); fo(c, shade(col, 1.12), 5);
};
CE.pith = pith; CE.kepi = kepi; CE.turban = turban;

// red-coat uniform details drawn over the jacket (buttons, belt, epaulettes, collar), then the arms again on top
const uniform = (o) => (c, {AL, AR, G}) => {
  const {shY, hemY, sw, hw} = G, gold = '#E8B931';
  // collar
  c.beginPath(); c.roundRect(-34, shY - 12, 68, 26, 6); fo(c, o.collar || '#1E2A46', 5);
  // cover the default shirt V and tie with the coat
  c.beginPath(); c.moveTo(-sw + 16, shY + 4); c.lineTo(sw - 16, shY + 4); c.lineTo(hw - 2, hemY - 4); c.lineTo(-hw + 2, hemY - 4); c.closePath(); c.fillStyle = o.coat; c.fill();
  c.fillStyle = shade(o.coat, .82); c.fillRect(sw - 34, shY + 4, 30, hemY - shY - 8);
  // front placket + brass buttons
  ln(c, [[0, shY + 14], [0, hemY]], 4, OL);
  for (let i = 0; i < 5; i++){ const yy = shY + 30 + i*(hemY - shY - 40)/4.4; c.beginPath(); c.arc(-14, yy, 7, 0, TAU); fo(c, gold, 3); }
  // pockets
  for (const sx of [-1, 1]){ c.beginPath(); c.roundRect(sx*36 - 18, shY + 40, 36, 30, 4); fo(c, shade(o.coat, .9), 4); c.beginPath(); c.arc(sx*36, shY + 46, 4, 0, TAU); fo(c, gold, 2); }
  // Sam Browne belt: waist belt + cross strap
  c.beginPath(); c.rect(-hw - 2, hemY - 34, 2*hw + 4, 22); fo(c, '#6B4A22', 5);
  c.beginPath(); c.roundRect(-14, hemY - 38, 28, 30, 4); fo(c, gold, 4);
  c.beginPath(); c.moveTo(sw - 22, shY + 2); c.lineTo(sw - 2, shY + 8); c.lineTo(-hw + 22, hemY - 30); c.lineTo(-hw + 2, hemY - 34); c.closePath(); fo(c, '#6B4A22', 4);
  // re-draw the arms over the coat details, with cuffs
  for (const A of [AL, AR]){
    ln(c, [[A.sx, A.sy], [A.ex, A.ey]], 26 + 12, OL); ln(c, [[A.sx, A.sy], [A.ex, A.ey]], 26, o.coat);
    ln(c, [[A.ex, A.ey], [A.hx, A.hy]], 22 + 12, OL); ln(c, [[A.ex, A.ey], [A.hx, A.hy]], 22, o.coat);
    const u = .8, cx = A.ex + (A.hx - A.ex)*u, cy = A.ey + (A.hy - A.ey)*u, dx = A.hx - A.ex, dy = A.hy - A.ey, L = Math.hypot(dx, dy) || 1;
    ln(c, [[cx - dx/L*7, cy - dy/L*7], [cx + dx/L*7, cy + dy/L*7]], 26, o.cuff || '#1E2A46', 'butt');
  }
  // epaulettes on top
  for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*(sw - 14), shY + 6, 30, 13, sx*.15, 0, TAU); fo(c, gold, 4); c.strokeStyle = '#B8891A'; c.lineWidth = 3; for (let i = -3; i <= 3; i++){ c.beginPath(); c.moveTo(sx*(sw - 14) + i*8, shY + 14); c.lineTo(sx*(sw - 14) + i*8, shY + 26); c.stroke(); } }
  if (o.hold) o.hold(c, {AL, AR, G});
};
CE.uniform = uniform;

CE.OFFICER = {outfit:'jacket', top:'#C1272D', pants:'#1E2A46', shoes:'#1A1A1A', hair:'side', hairCol:'#7A4A26', skinTone:'#F2C9AE',
  over:(c, t) => { pith('#7A4A26')(c, t); handlebar('#7A4A26')(c, t); }};
CE.FRENCH = {outfit:'jacket', top:'#F4F1E6', pants:'#F4F1E6', shoes:'#2A1A10', hair:'side', hairCol:'#2A1E16', skinTone:'#EBC1A0',
  over:(c, t) => { kepi('#2A1E16')(c, t); handlebar('#2A1E16')(c, t); }};
CE.OFF_UNI = {coat:'#C1272D', collar:'#1E2A46', cuff:'#1E2A46'};
CE.FR_UNI = {coat:'#F4F1E6', collar:'#1E2A5A', cuff:'#1E2A5A'};
// villagers: each has one fixed skin tone, hair, and their own clothes
CE.V = {
  ravi:  {outfit:'kurta', top:'#E8DCC0', trim:'#B89A60', pants:'#EFE6D2', sandals:true, hair:'side', hairCol:'#1E1612', mustache:true, skinTone:'#B97A57', over:turban('#E8590C', '#1E1612')},
  arjun: {outfit:'kurta', top:'#7FA7C9', trim:'#4C6F91', pants:'#EFE6D2', sandals:true, hair:'curly', hairCol:'#1E1612', mustache:true, skinTone:'#8D5A3B'},
  dev:   {outfit:'kurta', top:'#5E8C61', trim:'#3D6440', pants:'#E8DCC0', sandals:true, hair:'side', hairCol:'#2A1E16', beard:true, skinTone:'#D9A27A', over:turban('#F2F2F2', '#2A1E16')},
  sunil: {outfit:'kurta', top:'#D9A441', trim:'#A87A22', pants:'#EFE6D2', sandals:true, hair:'side', hairCol:'#BDB5AA', mustache:true, skinTone:'#5E3A26'},
  meera: {outfit:'kameez', top:'#C2577A', trim:'#8E2F55', pants:'#F2E6EA', sandals:true, hair:'scarf', scarf:'#F2C14E', trim2:'#E8590C', lashes:true, skinTone:'#C68A5E'},
  asha:  {outfit:'kameez', top:'#4C9F70', trim:'#2F6B4A', pants:'#EAF2EC', sandals:true, hair:'long', hairCol:'#1E1612', sash:'#F2C14E', lashes:true, skinTone:'#A0694A'},
  lata:  {outfit:'kameez', top:'#3A86FF', trim:'#1F4FA8', pants:'#F1F3F5', sandals:true, hair:'scarf', scarf:'#E03131', trim2:'#FFD43B', lashes:true, skinTone:'#7A4A30'},
  kabir: {kid:true, outfit:'kurta', top:'#F2A93B', trim:'#C9741A', pants:'#F4F1E8', sandals:true, hair:'kid', skinTone:'#B97A57'},
};
// Hanoi locals (non la conical hats drawn over dark hair)
const nonla = (hair) => (c, t) => {
  for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*84, -56); c.quadraticCurveTo(sx*104, -10, sx*96, 34); c.lineTo(sx*84, 34); c.quadraticCurveTo(sx*84, -6, sx*66, -46); c.closePath(); fo(c, hair, 5); }
  c.beginPath(); c.moveTo(0, -210); c.lineTo(170, -60); c.quadraticCurveTo(0, -36, -170, -60); c.closePath(); fo(c, '#E9D59A', 7);
  c.strokeStyle = 'rgba(140,110,50,.5)'; c.lineWidth = 3; for (const k of [.35, .6, .82]){ c.beginPath(); c.moveTo(-170*k, -210 + 150*k); c.quadraticCurveTo(0, -200 + 160*k, 170*k, -210 + 150*k); c.stroke(); }
};
CE.HN = {
  tuan: {outfit:'kurta', top:'#3E6FA8', trim:'#2A4E7A', pants:'#1E1E24', sandals:true, hair:'side', hairCol:'#141010', skinTone:'#E2B48C', over:nonla('#141010'), centerTrim:false},
  lan:  {outfit:'kameez', top:'#F2F2EE', trim:'#BFC5CC', pants:'#1E1E24', sandals:true, hair:'long', hairCol:'#141010', lashes:true, skinTone:'#EBC1A0', over:nonla('#141010')},
  minh: {outfit:'kurta', top:'#8A5A33', trim:'#6B4423', pants:'#2A2A30', sandals:true, hair:'side', hairCol:'#1A1410', mustache:true, skinTone:'#C99470'},
};
})();
