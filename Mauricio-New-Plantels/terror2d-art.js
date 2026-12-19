// terror2d-art.js: 2D drawings for "parakeet → terror bird" (v2, flat cartoon like smilo-art.js).
// bird2d(c, x, y, st, o): side view facing right (o.dir -1 = left), (x, y) = ground under the feet, in world px (1 m = 330 px).
// st = {g, wings, legs, head, skull, kick} shape progress 0..1, colour progress {cg, cw, cl, ch, cs, ck} (default = shape), hl {body, legs, head, skull, kick} orange glow.
// o: t, z (camera zoom, keeps the outline ~5 screen px), ph + stride (walk), flap + fph, gape, pitch (deg, + = down), swing (head rotation, rad),
//    kick (near leg forward), look, xray {k, fuse, leg}, ghost (orange see-through).
(function(){
'use strict';
const TAU = Math.PI*2, DEG = Math.PI/180, W = 1080, H = 1920;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a)*u;
const ease = u => { u = clamp(u); return u*u*(3 - 2*u); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };
const INK = '#2B2230', ORANGE = '#FF8A1E', PX_M = 330;
const CP = {back: '#4E9E3A', backL: '#7CC255', belly: '#B9D34E', crown: '#4F86D0', front: '#F58A2A', ring: '#F4D35A', beak: '#EADFCB', beakD: '#C9B99E',
  flight: '#2D5FB8', wing: '#45922F', wingL: '#6DB648', tail: '#3F8C3A', tailT: '#2D5FB8', leg: '#A9A3A0', claw: '#4A4440', eye: '#2A1C14', cheek: '#9CC74A'};
const CT = {back: '#5B4636', backL: '#7A604A', belly: '#B3A28A', neck: '#DCCDB0', neckD: '#B9A98C', head: '#4C3E35', headL: '#6A5646', beak: '#3E3F48', beakL: '#62636E',
  beakT: '#2A2A30', eye: '#E0A030', brow: '#2E2621', wing: '#4A3A2E', wingL: '#6B5642', tail: '#4A3A2E', leg: '#8E836C', legD: '#6E6452', claw: '#211C19', cheek: '#5E4C40'};
// shapes (unit = the bird's height): P0 parakeet, P1 terror bird
const P0 = {legH: .15, hipX: -.03, cUp: .27, cX: .04, bodyL: .58, bodyR: .175, tilt: 62, neckL: .04, neckA: 80, neckW: .2, hx: .16, hy: .135, beakL: .12, beakD: .135, hook: 1,
  wingL: .5, wingW: .15, tailL: .42, tailA: 112, tailW: .065, thighW: .075, shankW: .024, toeL: .075, clawL: .02, brow: 0, eyeR: .034};
const P1 = {legH: .5, hipX: -.06, cUp: .08, cX: .0, bodyL: .5, bodyR: .125, tilt: 18, neckL: .27, neckA: 68, neckW: .085, hx: .165, hy: .1, beakL: .29, beakD: .21, hook: .62,
  wingL: .16, wingW: .06, tailL: .25, tailA: 172, tailW: .055, thighW: .1, shankW: .032, toeL: .12, clawL: .04, brow: 1, eyeR: .022};
const OWN = {legH: 'legs', hipX: 'legs', cUp: 'legs', cX: 'legs', tilt: 'legs', tailA: 'legs', shankW: 'legs', toeL: 'legs', bodyL: 'g', bodyR: 'g', tailL: 'g', tailW: 'g',
  wingL: 'wings', wingW: 'wings', neckL: 'head', neckA: 'head', neckW: 'head', hx: 'head', hy: 'head', beakL: 'head', beakD: 'head', hook: 'head', eyeR: 'head',
  brow: 'skull', thighW: 'kick', clawL: 'kick'};
function shapeOf(st){ const p = {}; for (const k in P0){ const own = OWN[k] || 'g'; let u = ease(st[own] || 0);
    if (k === 'thighW') u = lerp(ease(st.legs || 0)*.5, 1, ease(st.kick || 0))*Math.max(ease(st.legs || 0), ease(st.kick || 0));
    p[k] = lerp(P0[k], P1[k], u); } if (st.kick) p.thighW += .02*ease(st.kick); return p; }
// height in world px
const sizeM = st => lerp(.2, 1.9, ease(st.g || 0))*(1 + .14*ease(st.legs || 0))*(1 + .06*ease(st.head || 0));
const sizePx = st => sizeM(st)*PX_M;
const STATE = n => ({g: +(n >= 1), wings: +(n >= 2), legs: +(n >= 2), head: +(n >= 3), skull: +(n >= 4), kick: +(n >= 5)});

// ---------------------------------------------------------------- the skeleton (unit coords, canvas y down, foot at 0,0)
function geom(p, o = {}){
  const t = p.tilt*DEG, d = [Math.cos(t), -Math.sin(t)], n = [d[1], -d[0]];   // body axis (to the head end) and its back side
  const hip = [p.hipX, -p.legH], C = [hip[0] + p.cX, hip[1] - p.cUp - p.bodyR*.2];
  const NB = [C[0] + d[0]*p.bodyL*.36 + n[0]*p.bodyR*.25, C[1] + d[1]*p.bodyL*.36 + n[1]*p.bodyR*.25];
  const na = (p.neckA + (o.neck || 0))*DEG, NE = [NB[0] + Math.cos(na)*p.neckL, NB[1] - Math.sin(na)*p.neckL];
  const HC = [NE[0] + p.hx*.25, NE[1] - p.hy*.35];
  return {d, n, hip, C, NB, NE, HC, top: HC[1] - p.hy, back: C[0] - d[0]*p.bodyL*.5};
}
function birdPts(st, x, y, o = {}){ const p = shapeOf(st), G = geom(p, o), s = sizePx(st), dir = o.dir || 1, pt = q => [x + q[0]*s*dir, y + q[1]*s];
  const pitch = (o.pitch || 0)*DEG + (o.swing || 0), cs = Math.cos(pitch), sn = Math.sin(pitch), tipL = [p.hx*.75 + p.beakL*.92, p.beakD*(.15 + .55*p.hook)];
  let tip = [G.HC[0] + tipL[0]*cs - tipL[1]*sn, G.HC[1] + tipL[0]*sn + tipL[1]*cs], HC = G.HC;
  const dp = o.dip || 0, rot = q => { const dx = q[0] - G.hip[0], dy = q[1] - G.hip[1]; return [G.hip[0] + dx*Math.cos(dp) - dy*Math.sin(dp), G.hip[1] + dx*Math.sin(dp) + dy*Math.cos(dp)]; };
  if (dp){ tip = rot(tip); HC = rot(HC); }
  return {head: pt(HC), tip: pt(tip), hip: pt(G.hip), foot: pt([0, 0]), top: pt([G.HC[0], G.top]), C: pt(G.C), s, p, G, h: -G.top*s}; }

// ---------------------------------------------------------------- drawing helpers
let LW = 5, XR = null;   // outline width (unit coords) and the X-ray / ghost override for the current bird
function ink(c, w = 1, col = INK, a = .9){ c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha *= a; c.strokeStyle = XR ? XR.line : col; c.lineWidth = LW*w; c.stroke(); c.restore(); }
function fillP(c, col){ c.fillStyle = XR ? XR.fill : col; c.fill(); }
function glow(c, k, w = 1){ if (k <= .01 || XR) return; c.save(); c.globalAlpha = k*.42; c.fillStyle = ORANGE; c.fill(); c.globalAlpha = k; c.shadowColor = 'rgba(255,150,40,.95)'; c.shadowBlur = 30;
  c.strokeStyle = '#FFD08A'; c.lineWidth = LW*1.6*w; c.lineJoin = 'round'; c.stroke(); c.restore(); }
function lgr(c, x0, y0, x1, y1, a, b){ if (XR) return XR.fill; const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
// a smooth closed (or open) curve through points (Catmull-Rom → Bézier)
function curve(c, pts, closed = true){ const n = pts.length, P = i => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  c.moveTo(...pts[0]); for (let i = 0; i < (closed ? n : n - 1); i++){ const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0])/6, p1[1] + (p2[1] - p0[1])/6, p2[0] - (p3[0] - p1[0])/6, p2[1] - (p3[1] - p1[1])/6, p2[0], p2[1]); } if (closed) c.closePath(); }
// a tapered limb from a to b with widths wa, wb
function limb(c, a, b, wa, wb, bend = 0){ const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy/L, ny = dx/L, m = [(a[0] + b[0])/2 + nx*bend, (a[1] + b[1])/2 + ny*bend], wm = (wa + wb)/2*1.08;
  c.beginPath(); curve(c, [[a[0] + nx*wa/2, a[1] + ny*wa/2], [m[0] + nx*wm/2, m[1] + ny*wm/2], [b[0] + nx*wb/2, b[1] + ny*wb/2], [b[0] + dx/L*wb*.45, b[1] + dy/L*wb*.45],
    [b[0] - nx*wb/2, b[1] - ny*wb/2], [m[0] - nx*wm/2, m[1] - ny*wm/2], [a[0] - nx*wa/2, a[1] - ny*wa/2], [a[0] - dx/L*wa*.45, a[1] - dy/L*wa*.45]]); }

// ---------------------------------------------------------------- THE BIRD
function bird2d(c, x, y, st, o = {}){
  const p = shapeOf(st), G = geom(p, o), s = sizePx(st), dir = o.dir || 1, t = o.t || 0;
  const cg = st.cg ?? st.g ?? 0, cw = st.cw ?? st.wings ?? 0, cl = st.cl ?? st.legs ?? 0, ch = st.ch ?? st.head ?? 0, cs = st.cs ?? st.skull ?? 0, ck = st.ck ?? st.kick ?? 0, hl = st.hl || {};
  const prevLW = LW; LW = 5.2/(s*(o.z || 1)); XR = o.xray && o.xray.k >= 1 ? {fill: '#9ED9FF', line: '#E8F7FF'} : o.ghost ? {fill: '#FF9A3A', line: '#FFE2C0'} : null;
  c.save(); c.translate(x, y); c.scale(s*dir, s);
  if (!XR && !o.noShadow){ c.fillStyle = 'rgba(40,40,20,.18)'; c.beginPath(); c.ellipse(-.02, 0, p.bodyL*.55, p.bodyL*.06, 0, 0, TAU); c.fill(); }
  // ---- legs: hip → ankle (bends back) → foot; far leg first and darker
  const legs = [];
  for (const sd of [-1, 1]){ const ph = (o.ph || 0) + (sd < 0 ? Math.PI : 0), str = (o.stride || 0)*p.legH, kick = sd > 0 ? (o.kick || 0) : 0;
    let F = [Math.sin(ph)*str + .01, -Math.max(0, Math.cos(ph))*str*.45];
    if (kick > 0) F = [lerp(F[0], p.legH*.75, kick), lerp(F[1], -p.legH*.55, kick)];
    const hp = [G.hip[0] + (sd < 0 ? -.015 : .0), G.hip[1]], L = Math.hypot(F[0] - hp[0], F[1] - hp[1]);
    const K = [lerp(hp[0], F[0], .5) - Math.max(.0, p.legH*.95 - L*.55)*.6 - p.legH*.12, lerp(hp[1], F[1], .55)];
    legs.push({sd, hp, K, F, kick}); }
  const legCol = (dark) => { const a = mix(CP.leg, CT.leg, cl), b = mix(a, CT.legD, ck*.5); return dark ? mix(b, '#3A3028', .35) : b; };
  const thighCol = dark => { const a = mix(mix(CP.back, CT.back, cg), mix(CT.backL, CT.back, .3), Math.max(cl, ck)*.6); return dark ? mix(a, '#2A2018', .3) : a; };
  const drawLeg = (L, dark) => { const kHl = Math.max(hl.legs || 0, hl.kick || 0);
    // toes and claws
    const toes = p.toeL, zyg = 1 - cl, toeList = [[-8, 1], [12, .85], [-170, .55 + .25*zyg]];
    if (zyg > .5) toeList.push([-150, .6]);
    for (const [ang, k] of toeList){ const a = ang*DEG, T = [L.F[0] + Math.cos(a)*toes*k, L.F[1] + Math.sin(a)*toes*k*.25 + (ang < -90 ? 0 : .002)];
      limb(c, L.F, T, p.shankW*.9, p.shankW*.55); fillP(c, legCol(dark)); ink(c, .6); glow(c, (hl.kick || 0)*.8, .6);
      const cl2 = p.clawL*(ang > -90 ? 1.25 : .8), dx = Math.cos(a) >= 0 ? 1 : -1;
      c.beginPath(); c.moveTo(T[0] - dx*p.shankW*.1, T[1] - p.shankW*.3); c.quadraticCurveTo(T[0] + dx*cl2, T[1] - cl2*.4, T[0] + dx*cl2*.9, T[1] + cl2*.45); c.lineTo(T[0], T[1] + p.shankW*.2); c.closePath();
      fillP(c, mix(CP.claw, CT.claw, ck)); ink(c, .4); glow(c, hl.kick || 0, .5); }
    // shank (tarsus): scaly
    limb(c, L.K, L.F, p.shankW*1.05, p.shankW*.9); fillP(c, legCol(dark)); ink(c, .8); glow(c, kHl);
    if (!XR && cl > .3){ c.save(); c.strokeStyle = 'rgba(40,30,20,.25)'; c.lineWidth = LW*.5; for (let i = 1; i < 7; i++){ const u = i/7, q = [lerp(L.K[0], L.F[0], u), lerp(L.K[1], L.F[1], u)];
        c.beginPath(); c.moveTo(q[0] - p.shankW*.45, q[1]); c.lineTo(q[0] + p.shankW*.45, q[1] + p.shankW*.15); c.stroke(); } c.restore(); }
    // thigh (feathered drumstick)
    limb(c, [L.hp[0] + .01, L.hp[1] - p.thighW*.3], L.K, p.thighW*1.5, p.shankW*1.4, -p.thighW*.25); c.fillStyle = XR ? XR.fill : lgr(c, 0, L.hp[1], 0, L.K[1], thighCol(dark), mix(thighCol(dark), '#2A2018', .2)); c.fill(); ink(c, .85); glow(c, kHl);
    if (o.xray && o.xray.leg && L.sd > 0){ const k = o.xray.leg; c.save(); c.globalAlpha = clamp(o.xray.k)*1;   // muscle + bones inside the near leg
      limb(c, [L.hp[0] + .01, L.hp[1]], [lerp(L.hp[0], L.K[0], .75), lerp(L.hp[1], L.K[1], .75)], p.thighW*(.8 + .4*k), p.thighW*.45); c.fillStyle = '#E2453A'; c.fill(); c.strokeStyle = '#7A1E16'; c.lineWidth = LW*.6; c.stroke();
      c.strokeStyle = '#FFFFFF'; c.lineCap = 'round'; c.lineWidth = p.shankW*.45; c.beginPath(); c.moveTo(L.hp[0], L.hp[1]); c.lineTo(L.K[0], L.K[1]); c.lineTo(L.F[0], L.F[1]); c.stroke(); c.restore(); } };
  drawLeg(legs[0], true);
  const dip = o.dip || 0, rotUp = () => { if (dip){ c.translate(G.hip[0], G.hip[1]); c.rotate(dip); c.translate(-G.hip[0], -G.hip[1]); } };
  c.save(); rotUp();
  // ---- tail
  { const T0 = [G.C[0] - G.d[0]*p.bodyL*.4, G.C[1] - G.d[1]*p.bodyL*.4 + p.bodyR*.1];
    const ang = Math.atan2(-G.d[1], -G.d[0]) + lerp(-.1, .06, cl), TT = [T0[0] + Math.cos(ang)*p.tailL, T0[1] + Math.sin(ang)*p.tailL];
    const nrm = [-Math.sin(ang), Math.cos(ang)], fan = lerp(.35, 1, cg);
    for (const [k, off] of (cg > .5 ? [[.82, -1], [.92, 1], [1, 0]] : [[1, 0]])){ const tip = [T0[0] + Math.cos(ang + off*.16*fan)*p.tailL*k, T0[1] + Math.sin(ang + off*.16*fan)*p.tailL*k];
      c.beginPath(); curve(c, [[T0[0] + nrm[0]*p.tailW, T0[1] + nrm[1]*p.tailW], [lerp(T0[0], tip[0], .55) + nrm[0]*p.tailW*.75, lerp(T0[1], tip[1], .55) + nrm[1]*p.tailW*.75], tip,
        [lerp(T0[0], tip[0], .55) - nrm[0]*p.tailW*.75, lerp(T0[1], tip[1], .55) - nrm[1]*p.tailW*.75], [T0[0] - nrm[0]*p.tailW, T0[1] - nrm[1]*p.tailW]]);
      c.fillStyle = XR ? XR.fill : lgr(c, T0[0], T0[1], tip[0], tip[1], mix(CP.tail, CT.tail, cg), mix(CP.tailT, mix(CT.tail, CT.back, .5), cg)); c.fill(); ink(c, .8); glow(c, hl.body || 0); } }
  // ---- body
  { const L = p.bodyL/2, R = p.bodyR, a = -p.tilt*DEG, C = G.C;
    const pts = []; for (let i = 0; i < 16; i++){ const u = i/16*TAU, cu = Math.cos(u), su = Math.sin(u), chest = 1 + .14*Math.max(0, cu)*Math.max(0, su)*(1 - cl) + .1*Math.max(0, -cu)*Math.max(0, -su)*cl;
      const lx = cu*L*(cu > 0 ? 1 : .96), ly = su*R*chest*(su > 0 ? 1.05 : 1); pts.push([C[0] + lx*Math.cos(a) - ly*Math.sin(a), C[1] + lx*Math.sin(a) + ly*Math.cos(a)]); }
    c.beginPath(); curve(c, pts); const top = mix(mix(CP.backL, CP.back, .3), CT.backL, cg), bot = mix(CP.back, CT.back, cg);
    c.fillStyle = XR ? XR.fill : lgr(c, C[0] + G.n[0]*R, C[1] + G.n[1]*R, C[0] - G.n[0]*R, C[1] - G.n[1]*R, top, bot); c.fill();
    if (!XR){ c.save(); c.clip(); c.fillStyle = mix(CP.belly, CT.belly, cg); c.globalAlpha = .95; c.beginPath(); c.ellipse(C[0] + G.d[0]*L*.25 - G.n[0]*R*.75, C[1] + G.d[1]*L*.25 - G.n[1]*R*.75, L*.75, R*.6, a, 0, TAU); c.fill();
      c.globalAlpha = .18; c.strokeStyle = '#1E1610'; c.lineWidth = LW*.55; for (let i = 0; i < 7; i++){ const u = -.6 + i*.2, q = [C[0] + G.d[0]*L*u + G.n[0]*R*.2, C[1] + G.d[1]*L*u + G.n[1]*R*.2];
        c.beginPath(); c.arc(q[0], q[1], R*.32, a + Math.PI*.2, a + Math.PI*.8); c.stroke(); } c.restore(); }
    c.beginPath(); curve(c, pts); ink(c, 1); glow(c, hl.body || 0); }
  c.restore();
  // ---- near leg
  drawLeg(legs[1], false);
  c.save(); rotUp();
  // ---- wing (folded on the side; flap raises it)
  { const W0 = [G.NB[0] - G.d[0]*p.bodyL*.12 + G.n[0]*p.bodyR*.25, G.NB[1] - G.d[1]*p.bodyL*.12 + G.n[1]*p.bodyR*.25], fl = (o.flap || 0)*(.5 + .5*Math.sin(o.fph || 0));
    const base = Math.atan2(-G.d[1], -G.d[0]) - .22 - fl*1.6, tip = [W0[0] + Math.cos(base)*p.wingL, W0[1] + Math.sin(base)*p.wingL], nw = [-Math.sin(base), Math.cos(base)];
    const pts = [W0, [lerp(W0[0], tip[0], .3) - nw[0]*p.wingW*1.0, lerp(W0[1], tip[1], .3) - nw[1]*p.wingW*1.0], [lerp(W0[0], tip[0], .75) - nw[0]*p.wingW*.6, lerp(W0[1], tip[1], .75) - nw[1]*p.wingW*.6], tip,
      [lerp(W0[0], tip[0], .6) + nw[0]*p.wingW*.55, lerp(W0[1], tip[1], .6) + nw[1]*p.wingW*.55], [lerp(W0[0], tip[0], .2) + nw[0]*p.wingW*.7, lerp(W0[1], tip[1], .2) + nw[1]*p.wingW*.7]];
    c.beginPath(); curve(c, pts); c.fillStyle = XR ? XR.fill : lgr(c, W0[0], W0[1], tip[0], tip[1], mix(CP.wingL, CT.wingL, cw), mix(CP.wing, CT.wing, cw)); c.fill();
    if (!XR){ c.save(); c.clip(); c.fillStyle = mix(CP.flight, CT.wing, cw); c.beginPath(); c.arc(tip[0], tip[1], p.wingL*.48, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(20,20,30,.3)'; c.lineWidth = LW*.6; for (let i = 1; i <= 4; i++){ const u = .45 + i*.11, q = [lerp(W0[0], tip[0], u), lerp(W0[1], tip[1], u)];
        c.beginPath(); c.moveTo(q[0] - nw[0]*p.wingW, q[1] - nw[1]*p.wingW); c.quadraticCurveTo(q[0] + Math.cos(base)*p.wingW*.5, q[1] + Math.sin(base)*p.wingW*.5, q[0] + nw[0]*p.wingW*.6, q[1] + nw[1]*p.wingW*.6); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(lerp(W0[0], tip[0], .25), lerp(W0[1], tip[1], .25), p.wingL*.18, p.wingW*.45, base, 0, TAU); c.fill(); c.restore(); }
    c.beginPath(); curve(c, pts); ink(c, .9); glow(c, hl.legs || 0); }
  // ---- neck
  { const a = G.NB, b = G.HC, w0 = p.neckW*1.25, w1 = p.neckW*.9;
    limb(c, [a[0] - G.d[0]*.02, a[1] + .01], b, w0, w1, -p.neckL*.12*ch); c.fillStyle = XR ? XR.fill : lgr(c, a[0] - w0, 0, a[0] + w0, 0, mix(CP.back, CT.neckD, ch), mix(CP.cheek, CT.neck, ch)); c.fill();
    if (!XR && ch > .4){ c.save(); c.clip(); c.strokeStyle = 'rgba(90,70,50,.22)'; c.lineWidth = LW*.5; for (let i = 1; i < 6; i++){ const u = i/6, q = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; c.beginPath(); c.moveTo(q[0] - w0*.5, q[1]); c.lineTo(q[0] + w0*.5, q[1] - .015); c.stroke(); } c.restore(); }
    ink(c, .9); glow(c, hl.head || 0); }
  // ---- head (cranium, beak, eye) in the head frame: pitch + swing
  c.save(); c.translate(G.HC[0], G.HC[1]); c.rotate((o.pitch || 0)*DEG + (o.swing || 0)); const hx = p.hx, hy = p.hy, gape = (o.gape || 0)*lerp(.45, .6, ch);
  const BF = [hx*.72, hy*.05];   // beak base
  // lower mandible (behind the upper)
  { c.save(); c.translate(BF[0] - p.beakL*.08, BF[1] + p.beakD*.3); c.rotate(gape); const Lm = p.beakL*lerp(.55, .8, ch);
    if (gape > .05 && !XR){ c.fillStyle = '#5A1A22'; c.beginPath(); c.moveTo(0, -p.beakD*.15); c.lineTo(Lm*.95, -p.beakD*.05); c.lineTo(Lm*.9, p.beakD*.18); c.lineTo(0, p.beakD*.25); c.closePath(); c.fill(); }
    c.beginPath(); curve(c, [[-p.beakD*.1, -p.beakD*.12], [Lm*.55, -p.beakD*.06], [Lm, p.beakD*.08], [Lm*.55, p.beakD*.3], [-p.beakD*.05, p.beakD*.28]]);
    fillP(c, mix(CP.beakD, CT.beak, ch)); ink(c, .7); glow(c, hl.head || 0); c.restore(); }
  if (gape > .05 && !XR){ c.fillStyle = '#5A1A22'; c.beginPath(); c.moveTo(BF[0], BF[1] + p.beakD*.1); c.lineTo(BF[0] + p.beakL*.7, BF[1] + p.beakD*.3); c.lineTo(BF[0] + Math.cos(gape)*p.beakL*.6, BF[1] + p.beakD*.3 + Math.sin(gape)*p.beakL*.6); c.closePath(); c.fill(); }
  // cranium
  { c.beginPath(); curve(c, [[-hx, hy*.1], [-hx*.8, -hy*.8], [hx*.05, -hy*1.04], [hx*.78, -hy*.6], [hx*.98, hy*.15], [hx*.55, hy*.82], [-hx*.35, hy*.95], [-hx*.92, hy*.6]]);
    c.fillStyle = XR ? XR.fill : lgr(c, 0, -hy, 0, hy, mix(CP.back, CT.headL, ch), mix(CP.cheek, CT.head, ch)); c.fill();
    if (!XR){ c.save(); c.clip();
      c.globalAlpha = 1 - ch; c.fillStyle = CP.crown; c.beginPath(); c.ellipse(-hx*.2, -hy*.95, hx*.75, hy*.45, -.15, 0, TAU); c.fill();   // blue crown
      c.fillStyle = CP.front; c.beginPath(); c.ellipse(hx*.72, -hy*.45, hx*.42, hy*.36, .5, 0, TAU); c.fill();                      // orange forehead
      c.fillStyle = CP.belly; c.globalAlpha = (1 - ch)*.55; c.beginPath(); c.ellipse(hx*.2, hy*.75, hx*.75, hy*.4, 0, 0, TAU); c.fill();
      c.globalAlpha = ch*.45; c.fillStyle = CT.cheek; c.beginPath(); c.ellipse(hx*.15, hy*.55, hx*.8, hy*.45, 0, 0, TAU); c.fill(); c.restore(); }
    c.beginPath(); curve(c, [[-hx, hy*.1], [-hx*.8, -hy*.8], [hx*.05, -hy*1.04], [hx*.78, -hy*.6], [hx*.98, hy*.15], [hx*.55, hy*.82], [-hx*.35, hy*.95], [-hx*.92, hy*.6]]); ink(c, 1); glow(c, Math.max(hl.head || 0, hl.skull || 0)); }
  // upper beak: deep at the base, hooked at the tip
  { const L = p.beakL, D = p.beakD, hk = p.hook, tip = [BF[0] + L*.92, BF[1] + D*(.15 + .55*hk)];
    const pts = [[BF[0] - L*.12, BF[1] - D*.55], [BF[0] + L*.45, BF[1] - D*(.52 - .1*hk)], [BF[0] + L*.85, BF[1] - D*(.25 - .25*hk)], [BF[0] + L*1.0, BF[1] + D*(.05 + .2*hk)], tip,
      [BF[0] + L*.8, BF[1] + D*(.12 + .2*hk)], [BF[0] + L*.45, BF[1] + D*.2], [BF[0] - L*.05, BF[1] + D*.32]];
    c.beginPath(); curve(c, pts); c.fillStyle = XR ? XR.fill : lgr(c, 0, BF[1] - D*.6, 0, BF[1] + D*.4, mix(CP.beak, CT.beakL, ch), mix(CP.beakD, CT.beak, ch)); c.fill();
    if (!XR){ c.save(); c.clip(); c.fillStyle = mix(CP.beakD, CT.beakT, ch); c.globalAlpha = .55 + .35*ch; c.beginPath(); c.arc(tip[0], tip[1] - D*.2, L*.22, 0, TAU); c.fill();
      c.globalAlpha = .25; c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(BF[0] + L*.35, BF[1] - D*.32, L*.3, D*.07, -.05, 0, TAU); c.fill(); c.restore(); }
    c.beginPath(); curve(c, pts); ink(c, .9); glow(c, hl.head || 0);
    if (!XR && ch > .5){ c.fillStyle = INK; c.globalAlpha = .6; c.beginPath(); c.ellipse(BF[0] + L*.12, BF[1] - D*.2, D*.06, D*.035, -.2, 0, TAU); c.fill(); c.globalAlpha = 1; } }
  // eye: the parakeet's yellow ring; the terror bird's amber eye under a heavy brow
  { const E = [hx*.18, -hy*.22], er = p.eyeR, lk = o.look || [.3, 0];
    if (!XR){ c.fillStyle = CP.ring; c.globalAlpha = 1 - ch; c.beginPath(); c.arc(E[0], E[1], er*1.75, 0, TAU); c.fill(); c.globalAlpha = 1;
      c.fillStyle = mix('#1A120C', CT.eye, Math.max(ch, cs)); c.beginPath(); c.arc(E[0], E[1], er, 0, TAU); c.fill(); ink(c, .5);
      c.fillStyle = '#0E0A08'; c.beginPath(); c.arc(E[0] + lk[0]*er*.3, E[1] + lk[1]*er*.3, er*lerp(.75, .45, ch), 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(E[0] - er*.3, E[1] - er*.35, er*.3, 0, TAU); c.fill();
      if (p.brow > .02){ c.fillStyle = mix(CT.head, CT.brow, cs); c.beginPath(); c.moveTo(E[0] - er*2.2, E[1] - er*1.1); c.quadraticCurveTo(E[0], E[1] - er*(1.6 + .6*p.brow), E[0] + er*2.4, E[1] - er*(.4 + .5*p.brow));
        c.lineTo(E[0] + er*2.2, E[1] - er*.2); c.quadraticCurveTo(E[0], E[1] - er*1.05, E[0] - er*2.2, E[1] - er*.6); c.closePath(); c.globalAlpha = p.brow; c.fill(); c.globalAlpha = 1; glow(c, hl.skull || 0, .6); } } }
  // X-ray skull (bones in the head frame; fuse 0 = three bones with gaps, 1 = one block)
  if (o.xray && o.xray.k > 0 && o.xray.fuse != null){ const f = ease(o.xray.fuse), gap = (1 - f)*hx*.16; c.save(); c.globalAlpha = clamp(o.xray.k);
    const bone = (pts, dx, dy) => { c.save(); c.translate(dx, dy); c.beginPath(); curve(c, pts); c.fillStyle = '#F6F3EA'; c.fill(); c.strokeStyle = f > .97 ? ORANGE : '#5A6A78'; c.lineWidth = LW*(f > .97 ? 1.2 : .7); c.stroke(); c.restore(); };
    bone([[-hx*.8, 0], [-hx*.6, -hy*.75], [hx*.2, -hy*.85], [hx*.62, -hy*.35], [hx*.55, hy*.35], [-hx*.3, hy*.6]], -gap, -gap*.4);
    bone([[hx*.6, -hy*.4], [BF[0] + p.beakL*.5, BF[1] - p.beakD*.38], [BF[0] + p.beakL*.88, BF[1] + p.beakD*.4], [BF[0] + p.beakL*.4, BF[1] + p.beakD*.05], [hx*.62, hy*.25]], gap, 0);
    bone([[-hx*.55, hy*.45], [BF[0] + p.beakL*.3, BF[1] + p.beakD*.26], [BF[0] + p.beakL*.62, BF[1] + p.beakD*.36], [-hx*.4, hy*.75]], 0, gap*.8);
    if (f < .97){ c.strokeStyle = '#FF5A4E'; c.lineWidth = LW*.8; c.setLineDash([LW*1.5, LW*1.2]); c.beginPath(); c.moveTo(hx*.6, -hy*.5); c.lineTo(hx*.62, hy*.3); c.moveTo(-hx*.5, hy*.5); c.lineTo(hx*.5, hy*.45); c.stroke(); c.setLineDash([]); }
    c.restore(); }
  c.restore();   // head
  c.restore();   // dip
  c.restore(); LW = prevLW; XR = null;
}
// the bird with the X-ray look: the normal bird fading into a blue see-through one with bones inside
function bird2dX(c, x, y, st, o, k){ if (k < 1) bird2d(c, x, y, st, {...o, xray: null}); if (k <= 0) return;
  c.save(); c.globalAlpha *= k*.92; bird2d(c, x, y, st, {...o, xray: {...o.xray, k: 1}, noShadow: true}); c.restore(); }

// ---------------------------------------------------------------- other animals
// a horse (Hippidion, South America's own horse): side view facing right; (x, y) = ground; s = 1 → 1.3 m at the shoulder. o: t, ph/walk, rear 0..1, kick 0..1 (front hooves strike), z
function horse(c, x, y, s, o = {}){ const t = o.t || 0, dir = o.dir || 1, rear = o.rear || 0, ph = o.ph ?? 0, walk = o.walk || 0, z = o.z || 1;
  const col = '#9A6A42', colL = '#C08F62', colD = '#6E4A2C', mane = '#3A2618', hoof = '#2A1E16', lw = 5/(s*z);
  const ol = (w = 1) => { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.globalAlpha = .9; c.lineWidth = lw*w; c.stroke(); c.globalAlpha = 1; };
  c.save(); c.translate(x, y); c.scale(s*dir, s);
  c.fillStyle = 'rgba(40,40,20,.18)'; c.beginPath(); c.ellipse(0, 0, 330, 30, 0, 0, TAU); c.fill();
  c.translate(-200, -230); c.rotate(-.55*rear); c.translate(200, 230);
  const legL = (hx, hy, fx, fy, w, cl, kn) => { c.beginPath(); c.moveTo(hx - w*.6, hy); c.quadraticCurveTo(lerp(hx, fx, .5) + kn - w*.6, lerp(hy, fy, .5), fx - w*.4, fy - 26); c.lineTo(fx + w*.4, fy - 26);
    c.quadraticCurveTo(lerp(hx, fx, .5) + kn + w*.6, lerp(hy, fy, .5), hx + w*.6, hy); c.closePath(); c.fillStyle = cl; c.fill(); ol(.8);
    c.beginPath(); c.moveTo(fx - w*.45, fy - 28); c.lineTo(fx + w*.5, fy - 28); c.lineTo(fx + w*.55, fy); c.lineTo(fx - w*.5, fy); c.closePath(); c.fillStyle = hoof; c.fill(); ol(.6); };
  const sw = k => Math.sin(ph + k)*walk*60, up = k => Math.max(0, Math.cos(ph + k))*walk*30;
  const fk = o.kick || 0, frontF = k => rear > .2 ? [190 + 90*fk*Math.sin(t*14 + k), -150 - 120*rear - 60*fk*Math.cos(t*14 + k)] : [190 + sw(k), -up(k)];
  // far legs
  legL(-190, -250, -210 + sw(Math.PI), -up(Math.PI), 46, colD, -20); { const f = frontF(1.5); legL(170, -260, f[0] - 20, f[1], 40, colD, 25); }
  // tail
  c.beginPath(); c.moveTo(-275, -330); c.quadraticCurveTo(-360, -280 + Math.sin(t*3)*10, -330, -140); c.quadraticCurveTo(-300, -240, -262, -300); c.closePath(); c.fillStyle = mane; c.fill(); ol(.7);
  // body
  c.beginPath(); curve(c, [[-280, -300], [-200, -380], [0, -372], [170, -390], [255, -330], [235, -240], [120, -215], [-60, -210], [-230, -225]]);
  const g = c.createLinearGradient(0, -390, 0, -210); g.addColorStop(0, colL); g.addColorStop(1, col); c.fillStyle = g; c.fill(); ol();
  // near legs
  legL(-170, -240, -175 + sw(0), -up(0), 52, col, -26); { const f = frontF(0); legL(195, -250, f[0], f[1], 44, col, 30); }
  // neck + head
  c.beginPath(); curve(c, [[150, -360], [230, -500], [300, -590], [360, -600], [380, -560], [300, -470], [260, -330], [190, -300]]); c.fillStyle = col; c.fill(); ol();
  c.beginPath(); curve(c, [[300, -600], [350, -630], [470, -560], [480, -520], [440, -505], [330, -545]]); c.fillStyle = colL; c.fill(); ol();
  c.fillStyle = mane; c.beginPath(); c.moveTo(165, -370); c.quadraticCurveTo(220, -520, 300, -615); c.lineTo(320, -600); c.quadraticCurveTo(250, -500, 205, -360); c.closePath(); c.fill();
  c.fillStyle = colD; c.beginPath(); c.moveTo(318, -612); c.lineTo(330, -670); c.lineTo(350, -618); c.closePath(); c.fill(); ol(.6);
  c.fillStyle = '#1A120C'; c.beginPath(); c.arc(375, -585, 9, 0, TAU); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(372, -588, 3, 0, TAU); c.fill();
  c.fillStyle = '#3A2618'; c.beginPath(); c.arc(462, -530, 6, 0, TAU); c.fill();
  if (o.angry){ c.fillStyle = colD; c.beginPath(); c.moveTo(355, -600); c.lineTo(395, -592); c.lineTo(392, -604); c.lineTo(355, -612); c.closePath(); c.fill(); }
  c.restore(); }
// a small rodent (prey), facing right; s = 1 → ~45 cm long
function rodent(c, x, y, s, o = {}){ const t = o.t || 0, dir = o.dir || 1, z = o.z || 1, lw = 4.5/(s*z), sq = o.squash || 0;
  c.save(); c.translate(x, y); c.scale(s*dir, s*(1 - sq*.35));
  c.fillStyle = 'rgba(40,40,20,.18)'; c.beginPath(); c.ellipse(0, 0, 80, 10, 0, 0, TAU); c.fill();
  const ol = () => { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.globalAlpha = .9; c.stroke(); c.globalAlpha = 1; };
  for (const fx of [-40, 45]){ c.beginPath(); c.roundRect(fx - 7, -30, 14, 30, 6); c.fillStyle = '#6A4A30'; c.fill(); ol(); }
  c.beginPath(); curve(c, [[-80, -40], [-40, -78], [40, -80], [80, -55], [70, -28], [-60, -24]]); c.fillStyle = '#9C7048'; c.fill(); ol();
  c.beginPath(); curve(c, [[60, -70], [100, -78], [128, -52], [100, -38], [62, -40]]); c.fillStyle = '#A87C52'; c.fill(); ol();
  c.beginPath(); c.ellipse(78, -82, 12, 16, -.3, 0, TAU); c.fillStyle = '#8A5E3C'; c.fill(); ol();
  c.fillStyle = '#1A120C'; c.beginPath(); c.arc(98, -62, 5, 0, TAU); c.fill(); c.fillStyle = '#E8B0A0'; c.beginPath(); c.arc(127, -52, 4, 0, TAU); c.fill();
  c.restore(); }
// a person, 1.8 m, black silhouette with a white outline; (x, y) = ground
function person(c, x, y, s = 1, a = 1){ if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); const h = 1.8*PX_M*s; c.scale(h/180, h/180);
  c.fillStyle = 'rgba(30,40,55,.88)'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 3;
  c.beginPath(); c.arc(0, -166, 13, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-19, -150); c.lineTo(19, -150); c.lineTo(23, -84); c.lineTo(13, -84); c.lineTo(11, 0); c.lineTo(2, 0); c.lineTo(0, -74); c.lineTo(-2, 0); c.lineTo(-11, 0); c.lineTo(-13, -84); c.lineTo(-23, -84); c.closePath(); c.fill(); c.stroke();
  c.restore(); }
// an open hand from below (for "fits in your hand"): palm centre at (x, y), s = 1 → palm 9 cm wide
function hand(c, x, y, s, z = 1){ const lw = 5/(s*z); c.save(); c.translate(x, y); c.scale(s, s);
  const skin = '#F2C29C', skinD = '#D99E76'; const ol = () => { c.strokeStyle = '#6A3E2A'; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); };
  c.beginPath(); c.moveTo(-42, 10); c.quadraticCurveTo(-48, 120, -36, 260); c.lineTo(36, 260); c.quadraticCurveTo(44, 120, 40, 10); c.closePath(); c.fillStyle = skinD; c.fill(); ol();   // wrist
  c.beginPath(); curve(c, [[-50, -6], [-30, -22], [30, -22], [52, -4], [44, 30], [0, 40], [-44, 30]]); c.fillStyle = skin; c.fill(); ol();
  for (const [fx, a] of [[-38, -.25], [-14, -.08], [10, .08], [32, .22]]){ c.save(); c.translate(fx, -16); c.rotate(a); c.beginPath(); c.roundRect(-9, -34, 18, 38, 9); c.fillStyle = skin; c.fill(); ol(); c.restore(); }
  c.save(); c.translate(52, 6); c.rotate(.9); c.beginPath(); c.roundRect(-9, -30, 18, 36, 9); c.fillStyle = skin; c.fill(); ol(); c.restore();
  c.restore(); }
// a rock: (x, y) = ground centre, w = width (px); returns the top y
function rock(c, x, y, w, z = 1, col = '#9A8F80'){ const h = w*.42; c.save(); c.translate(x, y);
  c.beginPath(); curve(c, [[-w*.5, 0], [-w*.45, -h*.6], [-w*.2, -h], [w*.15, -h*.95], [w*.45, -h*.55], [w*.52, 0]]); const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#B8AE9F'); g.addColorStop(1, col); c.fillStyle = g; c.fill();
  c.strokeStyle = INK; c.lineWidth = 5/z; c.lineJoin = 'round'; c.globalAlpha = .85; c.stroke(); c.globalAlpha = .25; c.beginPath(); c.moveTo(-w*.1, -h*.9); c.lineTo(-w*.02, -h*.5); c.lineTo(w*.12, -h*.35); c.stroke(); c.restore(); return y - h*.97; }

// ---------------------------------------------------------------- the pampa (world px, ground y = 0): sky and mountains in screen space with parallax
const RN = s => { let v = s; return () => (v = (v*9301 + 49297) % 233280)/233280; };
function pampa(c, cm, t, o = {}){ const z = cm.z, gyS = H/2 + cm.sy + (0 - cm.y)*z, px = -cm.x*z;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const dusk = o.dusk || 0, sky = c.createLinearGradient(0, 0, 0, Math.max(200, gyS)); sky.addColorStop(0, mix('#5FAAE6', '#3B4A8A', dusk)); sky.addColorStop(1, mix('#F3EFD6', '#F2B27A', dusk)); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // sun + clouds
  const sx = 820 + px*.02, sy = Math.min(gyS - 520, 520); c.fillStyle = 'rgba(255,250,225,.5)'; c.beginPath(); c.arc(sx, sy, 170, 0, TAU); c.fill(); c.fillStyle = '#FFF8E0'; c.beginPath(); c.arc(sx, sy, 95, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.8)'; for (const [x0, y0, s] of [[160, .25, 1], [700, .14, .8], [1250, .3, .9], [-400, .2, .7]]){ const xx = ((x0 + px*.04 + t*6) % 1900 + 1900) % 1900 - 400, yy = Math.min(gyS - 300, gyS*y0 + 150);
    c.beginPath(); c.ellipse(xx, yy, 140*s, 34*s, 0, 0, TAU); c.ellipse(xx + 60*s, yy - 22*s, 80*s, 34*s, 0, 0, TAU); c.fill(); }
  // far mountains (the Andes), hills
  const layer = (k, hgt, col, seed, step) => { const R = RN(seed), off = px*k, sc = Math.pow(z, k*.6); c.fillStyle = col; c.beginPath(); c.moveTo(-50, gyS + 2);
    let x0 = ((off % (step*2)) + step*2) % (step*2) - step*2;
    for (let xx = x0; xx < W + step*2; xx += step){ const k2 = Math.floor((xx - off)/step), hh = hgt*sc*(.55 + .45*Math.abs(Math.sin(k2*1.7 + seed)) + .2*Math.sin(k2*.6 + seed*2)); c.lineTo(xx, gyS - hh); }
    c.lineTo(W + 50, gyS + 2); c.closePath(); c.fill(); };
  layer(.04, 300, mix('#A9B7CC', '#7A6A8A', dusk), 3, 150); layer(.1, 140, mix('#BFC48E', '#A07858', dusk), 7, 120);
  // distant umbrella trees
  const R = RN(11); for (let i = 0; i < 7; i++){ const xx = ((i*260 + px*.18 + R()*120) % 1820 + 1820) % 1820 - 370, hh = (60 + R()*40)*Math.pow(z, .12);
    c.fillStyle = mix('#7E8A4A', '#5A4A3A', dusk); c.fillRect(xx - 4, gyS - hh, 8, hh); c.beginPath(); c.ellipse(xx, gyS - hh, 48*Math.pow(z, .12), 16*Math.pow(z, .12), 0, 0, TAU); c.fill(); }
  c.restore();
  // ground (world)
  const gw = 40000; const gg = c.createLinearGradient(0, 0, 0, 900); gg.addColorStop(0, mix('#BFC872', '#9C8A50', dusk)); gg.addColorStop(1, mix('#97A64E', '#6E6036', dusk)); c.fillStyle = gg; c.fillRect(-gw/2, 0, gw, 6000);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-gw/2, 0, gw, 6);
  // tufts (world), spread around the camera's x
  const x0 = cm.x - W/z, x1 = cm.x + W/z, step = 140, lw = Math.max(2.5, 5/z); c.lineCap = 'round'; c.strokeStyle = mix('#7E8C3A', '#5A4A2A', dusk); c.lineWidth = lw*1.4;
  for (let k = Math.floor(x0/step); k <= Math.ceil(x1/step); k++){ const r = RN(1000 + k*7)(), r2 = RN(77 + k*13)(), xx = k*step + r*100, yy = 10 + r2*r2*Math.min(500, 900/z), sc = (.7 + yy/400)/Math.sqrt(Math.max(1, z));
    c.beginPath(); for (let j = -2; j <= 2; j++){ c.moveTo(xx + j*6*sc, yy); c.lineTo(xx + j*13*sc + Math.sin(t*1.5 + k)*3, yy - (20 + (2 - Math.abs(j))*10)*sc); } c.stroke(); }
}
// screen point of a world point
const scr2 = (cm, x, y) => [W/2 + cm.sx + (x - cm.x)*cm.z, H/2 + cm.sy + (y - cm.y)*cm.z];

window.T2D = {bird2d, bird2dX, birdPts, shapeOf, sizePx, sizeM, STATE, horse, rodent, person, hand, rock, pampa, scr2, mix, ORANGE, CP, CT, PX_M, curve};
})();
