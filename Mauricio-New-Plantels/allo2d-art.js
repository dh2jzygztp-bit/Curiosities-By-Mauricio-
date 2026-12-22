// allo2d-art.js: 2D drawings for "gecko → Allosaurus" (flat cartoon, same family as smilo-art.js and terror2d-art.js).
// dino(c, x, y, st, o): side view facing right (o.dir -1 = left); (x, y) = ground under the feet, in world px (1 m = 160 px, the body is st-dependent).
// st = {g, legs, teeth, head} shape progress 0..1 (size, two legs + tail, teeth + jaws, skull + neck + horns), colours {cg, cl, ct, ch} (default = shape),
//      hl {g, legs, teeth, head} orange glow.
// o: t, z (camera zoom, keeps the outline ~6 screen px), ph + walk (steps), gape (rad), pitch (deg, + = down), neck (deg, + = up), dip (rad, body leans forward),
//    look [x, y], blink, tail (rad), sag (0..1 belly on the ground), arm (0..1 arms reach forward), sil (flat colour silhouette), noShadow.
// stego(c, x, y, s, o): the Stegosaurus (s = 1 → 7 m). o: t, z, dir, ph + walk, tail (rad, swing), look, wide (scared eye), angry, sq (squash), noShadow.
(function(){
'use strict';
const TAU = Math.PI*2, DEG = Math.PI/180, W = 1080, H = 1920;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a)*u;
const ease = u => { u = clamp(u); return u*u*(3 - 2*u); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };
const rng = s => { let v = (s*7919 + 13) % 233280; return () => (v = (v*9301 + 49297) % 233280)/233280; };
const INK = '#241F33', ORANGE = '#FF8A1E', PX_M = 160;
// gecko (leopard gecko) and Allosaurus colours. The Allosaurus keeps the gecko's spots.
const CG = {back: '#F4B62E', backL: '#FFD95E', side: '#FFCB48', belly: '#FFF4DC', spot: '#5B3716', leg: '#FFD062', claw: '#8A6034', eye: '#F0A020', band: '#FFF1D6', bandD: '#A9784A', lip: '#FFE9B8'};
const CM = {back: '#2E9F6E', backL: '#7FE09A', side: '#5AC48E', belly: '#EEF7DC', spot: '#17493F', leg: '#62C892', claw: '#5A5A48', eye: '#F6B222', band: '#D9F5D2', bandD: '#237A5C', lip: '#CDEFD0'};
const CA = {back: '#2450C4', backL: '#4E8BF2', side: '#5670B8', belly: '#D3D6E4', spot: '#142A78', leg: '#5C72B4', claw: '#47435A', eye: '#FFC62E', band: '#2450C4', bandD: '#142A78', lip: '#8FA0CE',
  horn: '#EE3B4A', hornL: '#FF8A6A', hornD: '#A81E38'};

// ---------------------------------------------------------------- shapes. Spine nodes [x, y, radius up, radius down], tail tip → neck; unit = body length
const NG = [[-.57, -.014, .001, .001], [-.47, -.036, .022, .02], [-.36, -.052, .038, .034], [-.25, -.062, .028, .026], [-.15, -.085, .042, .042], [0, -.095, .054, .054], [.14, -.1, .05, .046], [.22, -.112, .042, .038], [.285, -.126, .042, .036]];
const NA = [[-.6, -.44, .001, .001], [-.48, -.365, .013, .013], [-.35, -.318, .028, .029], [-.215, -.305, .05, .053], [-.065, -.318, .075, .08], [.055, -.328, .084, .108], [.165, -.366, .078, .096], [.232, -.436, .066, .072], [.262, -.512, .062, .06]];
const SG = {hip: [-.15, -.075], foot: -.125, th: .078, sh: .07, mt: .012, wT: .05, wS: .028, wM: .022, toe: .04, claw: .006, sho: [.15, -.082], hand: [.175, 0], ua: .062, fa: .056, wU: .034, wF: .024, fin: .03, fclaw: .005};
const SA = {hip: [-.05, -.3], foot: -.005, th: .165, sh: .165, mt: .095, wT: .135, wS: .07, wM: .038, toe: .078, claw: .026, sho: [.19, -.318], hand: [.255, -.232], ua: .078, fa: .07, wU: .05, wF: .03, fin: .04, fclaw: .034};
// head outline in head units (origin = jaw joint, +x = snout, unit = head length)
const UG = [[-.2, .03], [-.18, -.2], [.12, -.37], [.4, -.37], [.68, -.25], [.93, -.11], [1, -.01], [.8, .045], [.45, .06], [.1, .07]];
const UA = [[-.24, .06], [-.25, -.17], [.04, -.4], [.36, -.43], [.66, -.36], [.94, -.25], [1.02, -.07], [.9, .02], [.5, .03], [.1, .06]];
const LG = [[-.14, .0], [.2, .03], [.6, .03], [.93, .0], [.95, .055], [.62, .13], [.2, .18], [-.12, .14]];
const LA = [[-.16, -.02], [.2, .02], [.6, .02], [.94, -.01], [.98, .09], [.66, .17], [.2, .23], [-.14, .18]];
// T. rex (only for the jaw comparison): deeper skull, no horns, brown
const UR = [[-.24, .06], [-.27, -.2], [.0, -.47], [.34, -.47], [.68, -.4], [.95, -.29], [1.03, -.07], [.9, .03], [.5, .05], [.1, .07]];
const CR = {back: '#7A4526', backL: '#A8683A', side: '#A5703F', belly: '#E9D3A8', spot: '#4E2A16', leg: '#A5703F', claw: '#3A302A', eye: '#E8762A', band: '#7A4526', bandD: '#4E2A16', lip: '#C79A66'};
const sizeM = st => Math.exp(lerp(Math.log(.22), Math.log(8.5), clamp(st.g || 0, 0, 1.06)));   // body length in metres
const sizePx = st => sizeM(st)*PX_M;
const STATE = n => ({g: +(n >= 1), legs: +(n >= 2), teeth: +(n >= 3), head: +(n >= 4)});
function geom(st, o = {}){
  const L = ease(st.legs || 0), T = ease(st.teeth || 0), K = ease(st.head || 0), sag = (o.sag || 0)*(1 - L);
  const N = NG.map((g, i) => g.map((v, j) => lerp(v, NA[i][j], L)));
  const nk = lerp(1, lerp(.8, 1.12, K), L); for (const i of [7, 8]){ N[i][2] *= nk; N[i][3] *= nk; }
  if (sag) for (let i = 3; i < 9; i++){ N[i][1] += .04*sag*(i < 7 ? 1 : .55); N[i][3] += .004*sag; }
  const P = {}; for (const k in SG) P[k] = Array.isArray(SG[k]) ? SG[k].map((v, j) => lerp(v, SA[k][j], L)) : lerp(SG[k], SA[k], L);
  if (sag){ P.hip[1] += .036*sag; P.sho[1] += .036*sag; }
  // pose: tail sway, neck bend, the whole upper body leans about the hip
  const t = o.t || 0, hip = P.hip, tl = o.tail || 0;
  for (let i = 0; i < 4; i++){ const k = (4 - i)/4, a = tl*k + Math.sin(t*2.6 + i*.7)*.05*k*k, dx = N[i][0] - N[4][0], dy = N[i][1] - N[4][1]; N[i][0] = N[4][0] + dx*Math.cos(a) - dy*Math.sin(a); N[i][1] = Math.min(-.006, N[4][1] + dx*Math.sin(a) + dy*Math.cos(a)); }
  if (o.neck){ const q = [N[6][0], N[6][1]]; rot(N[7], q, -o.neck*DEG*.6); rot(N[8], q, -o.neck*DEG); }
  if (o.dip){ for (const n of N) rot(n, hip, o.dip); rot(P.sho, hip, o.dip); if (L > .5) rot(P.hand, hip, o.dip); }
  const br = Math.sin(t*2.2)*.0035; for (const i of [5, 6, 7, 8]) N[i][1] += br;
  const hl = lerp(.2, lerp(.235, .285, K), T), J = [N[8][0], N[8][1]], pit = (o.pitch || 0)*DEG + (o.dip || 0)*.55 + lerp(.02, .06, L);
  return {N, P, L, T, K, J, hl, pit};
}
function pts(st, x, y, o = {}){ const G = geom(st, o), s = sizePx(st), dir = o.dir || 1, w = q => [x + q[0]*s*dir, y + q[1]*s], up = -(o.gape || 0)*.4, a = G.pit + up;
  const h = (hx, hy, an = G.pit) => w([G.J[0] + (hx*Math.cos(an) - hy*Math.sin(an))*G.hl, G.J[1] + (hx*Math.sin(an) + hy*Math.cos(an))*G.hl]);
  return {s, G, joint: w(G.J), snout: h(1, -.05, a), eye: h(.33, -.24, a), mouth: h(.6, .05), head: h(.45, -.1), chin: h(.8, .1, G.pit + (o.gape || 0)*.6), hip: w(G.P.hip), foot: w([G.P.foot, 0]), hand: w(G.P.hand), tail: w(G.N[0]), tail2: w(G.N[2]), mid: w(G.N[5]), belly: w([G.N[5][0], G.N[5][1] + G.N[5][3]]),
    top: -(Math.min(...G.N.map(n => n[1])) - G.hl*.45)*s, len: 1.1*s}; }

// ---------------------------------------------------------------- drawing helpers
let LW = .005, SIL = null;
function curve(c, P, closed = true){ const n = P.length, Q = i => P[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  c.moveTo(P[0][0], P[0][1]); for (let i = 0; i < (closed ? n : n - 1); i++){ const p0 = Q(i - 1), p1 = Q(i), p2 = Q(i + 1), p3 = Q(i + 2);
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0])/6, p1[1] + (p2[1] - p0[1])/6, p2[0] - (p3[0] - p1[0])/6, p2[1] - (p3[1] - p1[1])/6, p2[0], p2[1]); } if (closed) c.closePath(); }
const path = (c, P, closed = true) => { c.beginPath(); curve(c, P, closed); };
const fill = (c, col) => { c.fillStyle = SIL || col; c.fill(); };
function ink(c, w = 1, col = INK, a = 1){ if (SIL) return; c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = LW*w; c.stroke(); c.restore(); }
const rot = (p, q, a) => { const dx = p[0] - q[0], dy = p[1] - q[1]; p[0] = q[0] + dx*Math.cos(a) - dy*Math.sin(a); p[1] = q[1] + dx*Math.sin(a) + dy*Math.cos(a); };
function inkFade(c, w, y0, y1){ if (SIL) return; c.save(); c.lineJoin = c.lineCap = 'round'; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(36,31,51,0)'); g.addColorStop(1, 'rgba(36,31,51,1)'); c.strokeStyle = g; c.lineWidth = LW*w; c.stroke(); c.restore(); }
function glow(c, k, w = 1){ if (!(k > .01) || SIL) return; c.save(); c.globalAlpha = k*.34; c.fillStyle = ORANGE; c.fill(); c.globalAlpha = k; c.shadowColor = 'rgba(255,150,40,.95)'; c.shadowBlur = 30; c.strokeStyle = '#FFC870'; c.lineWidth = LW*1.5*w; c.lineJoin = 'round'; c.stroke(); c.restore(); }
// a tube along spine nodes [x, y, ru, rd]: smooth samples, with at(u, v) → point (v -1 = back … 1 = belly)
function tube(N, M = 72){
  const n = N.length, C = [], cr = (a, b, d, e, u) => .5*(2*b + (d - a)*u + (2*a - 5*b + 4*d - e)*u*u + (3*b - a - 3*d + e)*u*u*u);
  for (let k = 0; k <= M; k++){ const f = k/M*(n - 1), i = Math.min(n - 2, Math.floor(f)), u = f - i, q = j => N[clamp(j, 0, n - 1)]; C.push([0, 1, 2, 3].map(j => cr(q(i - 1)[j], q(i)[j], q(i + 1)[j], q(i + 2)[j], u))); }
  const D = C.map((_, k) => { const a = C[Math.max(0, k - 1)], b = C[Math.min(M, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx/l, dy/l]; });
  const pt = (k, v) => { const p = C[k], d = D[k], r = v < 0 ? p[2] : p[3]; return [p[0] - d[1]*v*r, p[1] + d[0]*v*r]; };
  const at = (u, v) => { const f = clamp(u)*M, k = Math.min(M - 1, Math.floor(f)), a = pt(k, v), b = pt(k + 1, v), w = f - k; return [lerp(a[0], b[0], w), lerp(a[1], b[1], w)]; };
  const dirAt = u => D[Math.round(clamp(u)*M)], rAt = u => { const p = C[Math.round(clamp(u)*M)]; return (p[2] + p[3])/2; };
  const band = (c, v0, v1, u0 = 0, u1 = 1) => { const a = Math.round(u0*M), b = Math.round(u1*M); c.beginPath(); for (let k = a; k <= b; k++) c.lineTo(...pt(k, v0)); for (let k = b; k >= a; k--) c.lineTo(...pt(k, v1)); c.closePath(); };
  return {at, band, dirAt, rAt, outline: c => { band(c, -1, 1); }, capEnd: c => { const p = C[M]; c.moveTo(p[0] + p[2], p[1]); c.arc(p[0], p[1], (p[2] + p[3])/2, 0, TAU); }}; }
// limb segments drawn as one silhouette: all outlines first, then all fills
function seg(c, a, b, wa, wb){ const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6, nx = -dy/L, ny = dx/L, an = Math.atan2(ny, nx); c.beginPath();
  c.arc(a[0], a[1], wa/2, an, an + Math.PI); c.arc(b[0], b[1], wb/2, an + Math.PI, an + TAU); c.closePath(); }
function chain(c, S, col, w = 1){ if (!SIL) for (const s of S){ seg(c, ...s); ink(c, 2*w); } for (const s of S){ seg(c, ...s); fill(c, typeof col === 'function' ? col(s) : col); } }
// a thigh / a shank: smooth muscle outlines from joint a to joint b (front = the +x side of a downward limb)
function limbPts(a, b, Q){ const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1e-6, d = [dx/D, dy/D], n = [d[1], -d[0]]; return Q(D).map(([u, v]) => [a[0] + d[0]*u + n[0]*v, a[1] + d[1]*u + n[1]*v]); }
const thighPts = (a, b, wT, wK) => limbPts(a, b, D => [[-wT*.42, 0], [-wT*.12, wT*.46], [D*.34, wT*.54], [D*.74, lerp(wT, wK, .6)*.52], [D, wK*.54], [D + wK*.4, 0], [D*.98, -wK*.5], [D*.66, -lerp(wT, wK, .55)*.5], [D*.28, -wT*.56], [-wT*.14, -wT*.46]]);
const shankPts = (a, b, wS, wM) => limbPts(a, b, D => [[-wS*.35, 0], [0, wS*.5], [D*.36, wS*.46], [D*.72, wM*.5], [D, wM*.52], [D + wM*.4, 0], [D, -wM*.54], [D*.7, -wM*.62], [D*.3, -wS*.74], [0, -wS*.52]]);
// two-bone IK: the joint between a and b (bend +1 = to the right of a→b on screen, i.e. forward for a leg)
function ik(a, b, l1, l2, bend){ let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6; const m = (l1 + l2)*.999; if (d > m){ dx *= m/d; dy *= m/d; d = m; } const q = (l1*l1 - l2*l2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, l1*l1 - q*q)); return [a[0] + dx/d*q + dy/d*h*bend, a[1] + dy/d*q - dx/d*h*bend]; }
function claw(c, x, y, a, l, w, col){ c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -w/2); c.quadraticCurveTo(l*.7, -w*.55, l, w*.75); c.quadraticCurveTo(l*.45, w*.35, 0, w/2); c.closePath(); ink(c, 1.5); fill(c, col); if (!SIL){ c.globalAlpha *= .5; c.strokeStyle = '#FFFFFF'; c.lineWidth = LW*.6; c.beginPath(); c.moveTo(l*.1, -w*.2); c.quadraticCurveTo(l*.55, -w*.25, l*.8, w*.2); c.stroke(); } c.restore(); }
function spot(c, p, r, a, col, al = 1){ c.save(); c.globalAlpha *= al; c.translate(p[0], p[1]); c.rotate(a); c.beginPath(); c.ellipse(0, 0, r*1.25, r, 0, 0, TAU); c.fillStyle = col; c.fill(); c.restore(); }
// small scale marks along a tube (texture)
function scales(c, tb, col, a, u0, u1, nu, vs){ c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = LW*.55; c.beginPath();
  for (let i = 0; i < nu; i++) vs.forEach((v, j) => { const u = lerp(u0, u1, (i + (j % 2)*.5)/nu), p = tb.at(u, v), d = tb.dirAt(u), r = tb.rAt(u)*.13, an = Math.atan2(d[1], d[0]); c.moveTo(p[0] + Math.cos(an - 1.9)*r, p[1] + Math.sin(an - 1.9)*r); c.arc(p[0], p[1], r, an - 1.9, an + 1.9); }); c.stroke(); c.restore(); }

// ---------------------------------------------------------------- THE GECKO THAT BECOMES AN ALLOSAURUS
const SPOTS = (() => { const r = rng(5), S = []; for (let i = 0; i < 46; i++){ const u = .34 + .66*((i + .5)/46); S.push([u + (r() - .5)*.012, -.82 + [0, .5, .95, .28, .72][i % 5] + (r() - .5)*.12, .8 + r()*.55, r()*3]); } return S; })();
function dino(c, x, y, st, o = {}){
  const G = geom(st, o), {N, P, L, T, K, hl} = G, s = sizePx(st), dir = o.dir || 1, t = o.t || 0, hg = st.hl || {};
  const cg = clamp(st.cg ?? st.g ?? 0), cl = clamp(st.cl ?? st.legs ?? 0), ct = clamp(st.ct ?? st.teeth ?? 0), ch = clamp(st.ch ?? st.head ?? 0);
  const prev = [LW, SIL]; LW = (o.lw || 6)/(s*(o.z || 1)); SIL = o.sil || null;
  const mx3 = (k, a, b) => o.rex ? CR[k] : mix(mix(CG[k], CM[k], a), CA[k], b), cBody = k => mx3(k, cg, cl), cHead = k => mx3(k, cg, ct), cLeg = cBody;
  c.save(); c.translate(x, y); c.scale(s*dir, s);
  if (!SIL && !o.noShadow){ c.fillStyle = 'rgba(30,24,50,.2)'; c.beginPath(); c.ellipse(-.02, .002, lerp(.42, .36, L), lerp(.018, .03, L), 0, 0, TAU); c.fill(); }
  const ph = o.ph || 0, wk = o.walk || 0;
  // ---- hind legs
  const hind = sd => { const p = ph + (sd > 0 ? 0 : Math.PI), str = lerp(.045, .13, L)*wk, off = sd > 0 ? 0 : lerp(.02, .055, L)*(1 - wk*.6);
    const hp = [P.hip[0] + (sd > 0 ? 0 : lerp(.012, .02, L)), P.hip[1] + (sd > 0 ? 0 : -.004)];
    let F = [P.foot + off + Math.sin(p)*str, -Math.max(0, Math.cos(p))*str*.5]; const lift = -F[1]/(str*.5 || 1);
    const A = [F[0] - P.mt*(.5 + .25*lift), F[1] - Math.max(P.wM*.5, P.mt*.86)], Kn = ik(hp, A, P.th, P.sh, L > .5 ? 1 : 1); return {F, A, Kn, hp, lift, sd}; };
  const drawHind = g => { const dark = g.sd < 0, col = cLeg('leg'), cD = dark ? mix(col, '#1E2350', .3) : col, back = dark ? mix(cBody('back'), '#1A1F48', .3) : mix(cBody('back'), cBody('side'), .45), k = Math.max(hg.legs || 0, 0);
    const toeY = g.F[1] - P.wM*.42, tl = P.toe;
    // toes, back to front, then their claws
    const toes = L < .5 ? [[-.5, .75], [.1, .95], [.7, 1.05]] : [[-.62, .5], [.55, .86], [1, 1]];
    for (const [k2, m] of toes){ const tip = [g.F[0] + tl*k2*m, g.F[1] - P.wM*.34 + g.lift*tl*.35*Math.max(0, k2)]; chain(c, [[[g.F[0], toeY], tip, P.wM*.95, P.wM*.62]], cD); if (P.claw > .008) claw(c, tip[0] + Math.sign(k2)*P.wM*.18, tip[1] - P.wM*.02, k2 < 0 ? Math.PI - .5 : .25 + g.lift*.4, P.claw*1.1, P.wM*.55*(k2 < 0 ? -1 : 1), CA.claw); else if (!SIL){ c.beginPath(); c.arc(tip[0], tip[1], P.wM*.42, 0, TAU); fill(c, mix(cD, '#FFFFFF', .25)); } }
    chain(c, [[g.A, [g.F[0], toeY], P.wM*1.12, P.wM]], cD); const SP = shankPts(g.Kn, g.A, P.wS, P.wM); path(c, SP); ink(c, 2); path(c, SP); fill(c, cD); if (k){ path(c, SP); glow(c, k); seg(c, g.A, [g.F[0], toeY], P.wM*1.1, P.wM); glow(c, k); }
    // calf shading + scutes
    if (!SIL){ c.save(); path(c, SP); c.clip(); c.globalAlpha = .2; c.strokeStyle = '#0E1440'; c.lineWidth = P.wS*.5; c.beginPath(); c.moveTo(g.Kn[0] - P.wS*.45, g.Kn[1]); c.lineTo(g.A[0] - P.wM*.45, g.A[1]); c.stroke(); c.restore();
      if (L > .5){ c.save(); c.globalAlpha = .3; c.strokeStyle = '#141B4C'; c.lineWidth = LW*.7; for (let i = 1; i < 6; i++){ const u = i/6, q = [lerp(g.A[0], g.F[0], u), lerp(g.A[1], toeY, u)]; c.beginPath(); c.moveTo(q[0] + P.wM*.05, q[1] - P.wM*.1); c.lineTo(q[0] + P.wM*.5, q[1] + P.wM*.05); c.stroke(); } c.restore(); } }
    // thigh: a big drumstick; its top melts into the body, only the lower part has an outline
    const wK = P.wS*1.05, TP = thighPts(g.hp, g.Kn, P.wT, wK);
    if (dark || SIL){ path(c, TP); ink(c, 2); path(c, TP); fill(c, back); }
    else { const y0 = g.hp[1] - P.wT*.45, y1 = lerp(g.hp[1], g.Kn[1], .55), gr = c.createLinearGradient(0, y0, 0, y1), h3 = hex(back).join(','); gr.addColorStop(0, `rgba(${h3},0)`); gr.addColorStop(.7, `rgba(${h3},.95)`); gr.addColorStop(1, `rgba(${h3},1)`);
      path(c, TP.slice(1, 10), false); inkFade(c, 2, g.hp[1] - P.wT*.1, g.hp[1] + P.wT*.35); path(c, TP); c.fillStyle = gr; c.fill();
      c.save(); path(c, TP); c.clip(); const g2 = c.createLinearGradient(g.hp[0] - P.wT*.6, 0, g.hp[0] + P.wT*.8, 0); g2.addColorStop(0, 'rgba(10,14,60,.26)'); g2.addColorStop(.45, 'rgba(10,14,60,0)'); g2.addColorStop(1, 'rgba(255,255,255,.2)'); c.fillStyle = g2; c.fillRect(-1, g.hp[1], 2, 2);
      const sc = cBody('spot'); for (const [u, v, r] of [[.1, -.25, .09], [.2, .16, .085], [.42, -.12, .1], [.5, .26, .07], [.68, -.06, .075], [.82, .14, .06]]){ const q = limbPts(g.hp, g.Kn, D => [[D*u, v*P.wT]])[0]; spot(c, q, r*P.wT, .5, sc, .85); } c.restore();
      path(c, TP.slice(1, 10), false); inkFade(c, 1, g.hp[1] - P.wT*.1, g.hp[1] + P.wT*.35); }
    if (k){ path(c, TP); glow(c, k); } };
  // ---- arms
  const arm = sd => { const p = ph + (sd > 0 ? Math.PI : 0), str = .04*wk*(1 - L), sho = [P.sho[0] + (sd > 0 ? 0 : .018), P.sho[1]], rc = (o.arm || 0)*L;
    const air = [P.hand[0] + (sd > 0 ? 0 : lerp(.02, .04, L)) + rc*.05, P.hand[1] - (sd > 0 ? 0 : .03*L) - rc*.05 + Math.sin(t*3 + sd)*.004*L], H1 = [air[0] + Math.sin(p)*str, air[1] - Math.max(0, Math.cos(p))*str*.6*(1 - L)]; const hd = L < .5 ? [H1[0], H1[1] - P.wF*.4] : H1;
    return {sho, hd, E: ik(sho, hd, P.ua, P.fa, L < .5 && o.sag > .3 ? 1 : -1), sd}; };
  const drawArm = a => { const dark = a.sd < 0, col = dark ? mix(cLeg('leg'), '#1E2350', .32) : cLeg('leg'), k = hg.legs || 0;
    const base = L > .5 ? Math.atan2(a.hd[1] - a.E[1], a.hd[0] - a.E[0]) + .35 : .05;
    for (const f of (L > .5 ? [-.55, 0, .55] : [-.9, 0, .5])){ const an = base + f*(L > .5 ? 1 : .35), tip = L > .5 ? [a.hd[0] + Math.cos(an)*P.fin, a.hd[1] + Math.sin(an)*P.fin] : [a.hd[0] + P.fin*(.55 + f), a.hd[1] + P.wF*.12];
      chain(c, [[a.hd, tip, P.wF*.75, P.wF*.5]], col); if (P.fclaw > .008) claw(c, tip[0], tip[1], an + .35, P.fclaw, P.wF*.52, CA.claw); }
    { const U = thighPts(a.sho, a.E, P.wU*1.1, P.wF*1.15), Fp = shankPts(a.E, a.hd, P.wF*1.2, P.wF*.85); path(c, Fp); ink(c, 2); path(c, U); ink(c, 2); path(c, Fp); fill(c, col); path(c, U); fill(c, col); } if (k){ seg(c, a.E, a.hd, P.wF*1.25, P.wF*.9); glow(c, k*.8); }
    if (!SIL){ c.save(); c.globalAlpha = .22; c.strokeStyle = '#FFFFFF'; c.lineWidth = LW; c.lineCap = 'round'; c.beginPath(); c.moveTo(lerp(a.sho[0], a.E[0], .3) + P.wU*.2, lerp(a.sho[1], a.E[1], .3)); c.lineTo(a.E[0] + P.wF*.3, a.E[1] - P.wF*.3); c.stroke(); c.restore(); } };
  const tb = tube(N), HN = hind(1), HF = hind(-1);
  drawHind(HF); drawArm(arm(-1));
  // ---- spikes along the back (they come with the last fix)
  if (K > .02 && !o.noSpikes && !o.rex) for (let i = 0; i < 17; i++){ const u = lerp(.34, .985, i/16), p = tb.at(u, -.85), d = tb.dirAt(u), a = Math.atan2(d[1], d[0]) - Math.PI/2 - .35, h = K*(.03 + .018*Math.sin(u*Math.PI*1.1))*(u > .9 ? .85 : 1);
    c.save(); c.translate(p[0], p[1]); c.rotate(a); c.beginPath(); c.moveTo(0, -.014); c.quadraticCurveTo(h*.7, -.009, h, .002); c.quadraticCurveTo(h*.5, .008, 0, .014); c.closePath(); ink(c, 2); fill(c, mix(cBody('back'), '#122262', .45)); glow(c, hg.head || 0, .7); c.restore(); }
  // ---- head geometry
  const gape = o.gape || 0, up = -gape*.4, dn = gape*.6, UP = UG.map((p, i) => [lerp(p[0], (o.rex ? UR : UA)[i][0], T), lerp(p[1], (o.rex ? UR : UA)[i][1], T)*lerp(1, 1.06, K)]), LO = LG.map((p, i) => [lerp(p[0], LA[i][0], T), lerp(p[1], LA[i][1], T)]);
  const hw = LW/hl, inHead = fn => { c.save(); c.translate(G.J[0], G.J[1]); c.rotate(G.pit); c.scale(hl, hl); const l0 = LW; LW = hw; fn(); LW = l0; c.restore(); };
  // outlines of body + skull first, so the parts merge without inner lines
  if (!SIL){ tb.outline(c); ink(c, 2); inHead(() => { c.save(); c.rotate(up); path(c, UP); ink(c, 2); c.restore(); }); }
  // throat: soft skin from the neck to the lower jaw (its outline goes under the body and the jaw, its fill over them)
  const throat = (() => { const hp = (px, py, a) => { const q = [px*hl, py*hl]; rot(q, [0, 0], a + G.pit); return [G.J[0] + q[0], G.J[1] + q[1]]; }, n0 = tb.at(.84, .9), n1 = tb.at(.98, .82), j1 = hp(.46, .085, dn), jc = hp(.12, .17, dn*.8);
    return {n0, j1, j0: hp(.34, .035, dn), jm: hp(.12, 0, dn*.6), k0: hp(.02, -.1, 0), edge(){ c.moveTo(...n0); c.bezierCurveTo(lerp(n0[0], n1[0], .7), lerp(n0[1], n1[1], .7), jc[0], jc[1], j1[0], j1[1]); }}; })();
  if (!SIL){ c.beginPath(); throat.edge(); ink(c, 2); }
  // lower jaw, mouth, tongue
  inHead(() => {
    if (gape > .04){ const a = [Math.cos(up)*.9, Math.sin(up)*.9 + .02], b = [Math.cos(dn)*.86, Math.sin(dn)*.86]; c.beginPath(); c.moveTo(-.02, 0); c.lineTo(a[0], a[1]); c.quadraticCurveTo(lerp(a[0], b[0], .5)*.62, lerp(a[1], b[1], .5), b[0], b[1]); c.closePath(); fill(c, '#5E1226');
      if (!SIL){ c.save(); c.rotate(dn - .06); c.beginPath(); curve(c, [[.12, -.02], [.4, -.07 - gape*.03], [.72, -.045], [.78, .0], [.4, .05]]); fill(c, '#F0697E'); ink(c, .8, '#A02A44'); c.restore(); } }
    c.save(); c.rotate(dn); path(c, LO); ink(c, 2);
    // lower teeth
    const tl = lerp(.03, .1, T)*(st.tooth ?? 1); if (gape > .1 || T > .4) for (let i = 0; i < 9; i++){ const xx = lerp(.36, .93, i/8), yy = .022 - .012*Math.abs(i/8 - .5), h = tl*(.75 + .35*((i*7) % 3)/2); c.beginPath(); c.moveTo(xx - .022, yy + .02); c.quadraticCurveTo(xx - .016, yy - h*.6, xx - .014 - .01*T, yy - h); c.quadraticCurveTo(xx + .014, yy - h*.4, xx + .024, yy + .02); c.closePath(); ink(c, .9); fill(c, '#FFFBEA'); }
    path(c, LO); fill(c, mix(cHead('belly'), cHead('side'), .35)); if (!SIL){ c.save(); path(c, LO); c.clip(); c.fillStyle = cHead('belly'); c.globalAlpha = .85; c.beginPath(); c.ellipse(.45, .22, .75, .12, -.04, 0, TAU); c.fill(); c.globalAlpha = .5; c.strokeStyle = cHead('lip'); c.lineWidth = .05; c.beginPath(); c.moveTo(.0, .035); c.lineTo(.96, .02); c.stroke(); c.restore(); }
    path(c, LO); glow(c, hg.teeth || 0); c.restore(); });
  // ---- body + tail + neck
  tb.outline(c); fill(c, cBody('side'));
  if (!SIL){ c.save(); tb.outline(c); c.clip();
    tb.band(c, .2, 1.3); c.fillStyle = mix(cBody('belly'), cBody('side'), .5); c.fill(); tb.band(c, .42, 1.3); c.fillStyle = cBody('belly'); c.fill();
    tb.band(c, -1.3, -.12); c.fillStyle = mix(cBody('back'), cBody('side'), .5); c.fill(); tb.band(c, -1.3, -.34); c.fillStyle = cBody('back'); c.fill(); tb.band(c, -1.3, -.72); c.fillStyle = mix(cBody('back'), cBody('backL'), .55); c.fill();
    // gecko tail rings, fading into the Allosaurus' bars
    for (let i = 0; i < 7; i++){ const u = .05 + i*.05; tb.band(c, -1.3, lerp(1.3, .2, cl), u, u + .022); c.globalAlpha = .9; c.fillStyle = cBody('bandD'); c.fill(); if (cl < .9){ tb.band(c, -1.3, 1.3, u + .024, u + .046); c.globalAlpha = .8*(1 - cl); c.fillStyle = cBody('band'); c.fill(); } } c.globalAlpha = 1;
    // scales, belly folds, shade under the belly, a soft light along the back
    scales(c, tb, '#0E1648', .16, .2, .98, 34, [-.62, -.38, -.14, .1]);
    c.save(); c.globalAlpha = .2; c.strokeStyle = '#3A3560'; c.lineWidth = LW*.7; for (let i = 0; i < 26; i++){ const u = lerp(.36, .97, i/25), a = tb.at(u, .5), b = tb.at(u - .008, .98); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } c.restore();
    tb.band(c, .74, 1.3); c.fillStyle = 'rgba(28,26,80,.17)'; c.fill();
    for (const [u, v, r, a] of SPOTS){ const R = tb.rAt(u)*.15*r*lerp(1, .95, L); spot(c, tb.at(u, v), R, a, cBody('spot'), .88); }
    c.restore(); }
  tb.outline(c); glow(c, hg.g || 0);
  if (hg.legs && !SIL){ tb.band(c, -1, 1, 0, .42); glow(c, hg.legs); }
  if (!SIL){ const Q = throat; c.beginPath(); Q.edge(); c.lineTo(...Q.j0); c.quadraticCurveTo(...Q.jm, ...Q.k0); c.lineTo(...tb.at(.9, .3)); c.closePath(); const g = c.createLinearGradient(Q.n0[0], Q.n0[1], Q.j1[0], Q.j1[1]); g.addColorStop(0, cBody('belly')); g.addColorStop(.45, cBody('belly')); g.addColorStop(1, cHead('belly')); c.fillStyle = g; c.fill(); }
  // ---- skull
  inHead(() => { c.save(); c.rotate(up);
    const horn = (dx, dy, k, dark) => { const hh = .235*k; c.save(); c.translate(.29 + dx, -.395 + dy); c.beginPath(); c.moveTo(-.115, .07); c.bezierCurveTo(-.12, -hh*.35, -.07, -hh*1.02, .02, -hh); c.bezierCurveTo(.075, -hh*.95, .07, -hh*.3, .2, .05); c.quadraticCurveTo(.04, .1, -.115, .07); c.closePath(); ink(c, 2); fill(c, dark ? CA.hornD : CA.horn);
      if (!SIL && !dark){ c.save(); c.clip(); c.fillStyle = CA.hornL; c.globalAlpha = .75; c.beginPath(); c.ellipse(-.03, -hh*.4, .035, hh*.5, .35, 0, TAU); c.fill(); c.restore(); } glow(c, hg.head || 0, .8); c.restore(); };
    if (K > .02 && !o.rex) horn(.09, .0, K*.86, true);
    // upper teeth, behind the lip
    const tl = lerp(.028, .15, T)*(st.tooth ?? 1); if (gape > .1 || T > .4) for (let i = 0; i < 10; i++){ const xx = lerp(.34, .97, i/9), yy = .03, h = tl*(.7 + .45*((i*5) % 4)/3)*(i > 8 ? .75 : 1); c.beginPath(); c.moveTo(xx - .028, yy - .03); c.quadraticCurveTo(xx - .02, yy + h*.5, xx - .03 - .012*T, yy + h); c.quadraticCurveTo(xx + .012, yy + h*.45, xx + .026, yy - .03); c.closePath(); ink(c, .9); fill(c, '#FFFDF2'); }
    path(c, UP); fill(c, cHead('side'));
    if (!SIL){ c.save(); path(c, UP); c.clip(); c.fillStyle = mix(cHead('back'), cHead('side'), .45); c.beginPath(); c.ellipse(.3, -.42, .95, .25, .13, 0, TAU); c.fill(); c.fillStyle = cHead('back'); c.beginPath(); c.ellipse(.26, -.47, .9, .22, .13, 0, TAU); c.fill();
      // the opening in front of the eye (it gives the skull its shape), cheek and lip
      c.globalAlpha = .17*T*ct; c.fillStyle = '#18225E'; c.beginPath(); curve(c, [[.5, -.25], [.74, -.17], [.7, -.07], [.5, -.07]]); c.fill(); c.globalAlpha = .8; c.fillStyle = cHead('lip'); c.beginPath(); curve(c, [[-.1, .1], [.1, .0], [.5, -.035], [.95, -.05], [1.1, .1]]); c.fill();
      c.globalAlpha = .16; c.strokeStyle = '#0E1648'; c.lineWidth = LW*.55; const r = rng(9); c.beginPath(); for (let i = 0; i < 46; i++){ const q = [-.1 + r()*1.05, -.38 + r()*.34]; c.moveTo(q[0] + .016, q[1]); c.arc(q[0], q[1], .016, 0, 3.6); } c.stroke(); c.globalAlpha = 1;
      for (const [sx, sy, r] of [[-.02, -.28, .034], [.08, -.36, .03], [.58, -.31, .026], [.72, -.27, .022], [-.06, -.13, .028], [.05, -.2, .022], [.13, -.09, .02], [.47, -.37, .024]]) spot(c, [sx, sy], r, .3, cHead('spot'), .85);
      c.restore(); }
    // a coloured ridge from the horn to the nose
    if (K > .02 && !o.rex){ c.beginPath(); c.moveTo(.4, -.44); c.quadraticCurveTo(.66, -.44 - .05*K, .95, -.27); c.quadraticCurveTo(.7, -.33, .42, -.36); c.closePath(); ink(c, 1.6); fill(c, CA.horn); glow(c, hg.head || 0, .6); }
    path(c, UP); glow(c, Math.max(hg.head || 0, (hg.teeth || 0)*.9));
    if (!SIL){ // nostril, eye (slit pupil), brow
      c.fillStyle = INK; c.beginPath(); c.ellipse(.915, -.135, .022, .014, -.5, 0, TAU); c.fill();
      if (gape < .1 && T < .4){ c.strokeStyle = INK; c.lineWidth = LW*.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(.97, .005); c.quadraticCurveTo(.5, .06, .12, .04); c.quadraticCurveTo(.06, .03, .03, -.02); c.stroke(); }
      const E = [lerp(.42, .3, T), lerp(-.2, -.235, T)], er = lerp(.112, .078, T), lk = o.look || [.2, 0], bl = o.blink || 0;
      c.fillStyle = mix('#FFF3D8', '#0F1746', Math.min(1, ct*1.2)); c.beginPath(); c.arc(E[0], E[1], er*1.32, 0, TAU); c.fill();
      c.beginPath(); c.arc(E[0], E[1], er, 0, TAU); const ig = c.createRadialGradient(E[0], E[1], er*.1, E[0], E[1], er); ig.addColorStop(0, '#FFE680'); ig.addColorStop(1, o.rex ? CR.eye : mix(CG.eye, CA.eye, ct)); c.fillStyle = ig; c.fill(); ink(c, 1);
      const pw = o.pupil ?? lerp(.42, .24, ct), px = E[0] + lk[0]*er*.32, py = E[1] + lk[1]*er*.3; c.fillStyle = '#0C0A14'; c.beginPath(); c.ellipse(px, py, er*pw, er*.8, 0, 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(E[0] - er*.32, E[1] - er*.38, er*.26, 0, TAU); c.fill(); c.beginPath(); c.arc(E[0] + er*.35, E[1] + er*.35, er*.11, 0, TAU); c.fill();
      if (bl > 0){ c.save(); c.beginPath(); c.arc(E[0], E[1], er*1.1, 0, TAU); c.clip(); c.fillStyle = cHead('back'); c.fillRect(E[0] - er*1.2, E[1] - er*1.2, er*2.4, er*2.4*bl); c.restore(); }
      const br = Math.max(ct, o.angry || 0); if (br > .05){ c.globalAlpha = br; c.fillStyle = mix(cHead('back'), '#101A56', .55); c.beginPath(); c.moveTo(E[0] - er*1.7, E[1] - er*1.5); c.quadraticCurveTo(E[0] + er*.2, E[1] - er*1.55, E[0] + er*1.75, E[1] - er*.35); c.lineTo(E[0] + er*1.6, E[1] - er*.05); c.quadraticCurveTo(E[0], E[1] - er*.95, E[0] - er*1.6, E[1] - er*.95); c.closePath(); c.fill(); c.globalAlpha = 1; } }
    if (K > .02 && !o.rex) horn(0, 0, K, false);
    c.restore(); });
  drawHind(HN); drawArm(arm(1));
  c.restore(); [LW, SIL] = prev;
}

// ---------------------------------------------------------------- STEGOSAURUS (unit = body length, 7 m)
const NS = [[-.6, -.302, .002, .002], [-.47, -.285, .018, .018], [-.35, -.285, .034, .036], [-.215, -.32, .064, .068], [-.07, -.355, .1, .12], [.075, -.315, .098, .12], [.2, -.245, .07, .085], [.3, -.2, .042, .046], [.375, -.185, .033, .034]];
const CS = {back: '#5E8F3C', backL: '#8DBB57', side: '#82AE50', belly: '#E8E4B4', spot: '#3F6A2A', leg: '#77A248', legD: '#4F7A38', plate: '#F0813A', plateL: '#FFC069', plateD: '#B4502A', spike: '#F4E9CF', spikeD: '#C9B48C', claw: '#3A3026'};
const STEGO = 7*PX_M;
function stegoGeom(o){ const N = NS.map(n => n.slice()), t = o.t || 0, tl = o.tail || 0;
  for (let i = 0; i < 4; i++){ const k = (4 - i)/4, a = tl*(.35 + .65*k) + Math.sin(t*2 + i*.6)*.03*k, dx = N[i][0] - N[4][0], dy = N[i][1] - N[4][1]; N[i][0] = N[4][0] + dx*Math.cos(a) - dy*Math.sin(a); N[i][1] = N[4][1] + dx*Math.sin(a) + dy*Math.cos(a); }
  const nk = o.neck || 0; N[7][1] -= .03*nk; N[8][1] -= .075*nk; for (const i of [4, 5, 6]) N[i][1] += Math.sin(t*2)*.002; return N; }
function stegoPts(x, y, s, o = {}){ const N = stegoGeom(o), S = STEGO*s, d = o.dir || 1, w = q => [x + q[0]*S*d, y + q[1]*S]; return {S, tail: w(N[0]), tail1: w(N[1]), hip: w(N[4]), mid: w(N[5]), head: w([N[8][0] + .06, N[8][1]]), top: .56*S}; }
function stego(c, x, y, s, o = {}){
  const S = STEGO*s, dir = o.dir || 1, t = o.t || 0, prev = [LW, SIL]; LW = (o.lw || 6)/(S*(o.z || 1)); SIL = o.sil || null;
  c.save(); c.translate(x, y); c.scale(S*dir, S*(1 - (o.sq || 0)*.2));
  if (!SIL && !o.noShadow){ c.fillStyle = 'rgba(30,24,50,.2)'; c.beginPath(); c.ellipse(.02, .002, .4, .032, 0, 0, TAU); c.fill(); }
  const N = stegoGeom(o), tb = tube(N), ph = o.ph || 0, wk = o.walk || 0;
  const leg = (hx, hy, fx, w, k, off, dark, hindl) => { const p = ph + off, F = [fx + Math.sin(p)*.055*wk, -Math.max(0, Math.cos(p))*.03*wk], Kn = [lerp(hx, F[0], .5) + (hindl ? .03 : -.022), lerp(hy, F[1], .52)], col = dark ? CS.legD : CS.leg;
const TP = thighPts([hx, hy], Kn, w*k, w*1.05), Sh = shankPts(Kn, [F[0], F[1] - w*.4], w*1.02, w*.98); path(c, Sh); ink(c, 2);
    if (dark || SIL){ path(c, TP); ink(c, 2); path(c, Sh); fill(c, col); path(c, TP); fill(c, col); }
    else { path(c, TP.slice(1, 10), false); inkFade(c, 2, hy + w*k*.05, hy + w*k*.5); path(c, Sh); fill(c, col); const h3 = hex(col).join(','), gr = c.createLinearGradient(0, hy - w*k*.2, 0, lerp(hy, Kn[1], .75)); gr.addColorStop(0, `rgba(${h3},0)`); gr.addColorStop(.7, `rgba(${h3},.96)`); gr.addColorStop(1, `rgba(${h3},1)`); path(c, TP); c.fillStyle = gr; c.fill();
      for (const [u, v, r] of [[.25, -.1, .1], [.45, .2, .07], [.7, -.15, .08]]) spot(c, limbPts([hx, hy], Kn, D => [[D*u, v*w*k]])[0], r*w*k, .4, CS.spot, .55); }
    for (const d of [.42, .06, -.3]){ c.beginPath(); c.ellipse(F[0] + w*d + w*.06, F[1] - w*.12, w*.17, w*.15, 0, 0, TAU); ink(c, 1.6); fill(c, '#E9DDB4'); }
    if (!SIL){ c.save(); c.globalAlpha = .25; c.strokeStyle = '#22401A'; c.lineWidth = LW*.7; for (let i = 0; i < 3; i++){ const yy = Kn[1] + (i - .5)*w*.24; c.beginPath(); c.moveTo(Kn[0] - w*.3, yy); c.quadraticCurveTo(Kn[0], yy + w*.1, Kn[0] + w*.3, yy); c.stroke(); } c.restore(); } };
  leg(-.03, -.26, -.01, .066, 1.9, Math.PI, true, true); leg(.225, -.19, .235, .05, 1.5, 0, true, false);
  // plates: far row, then the near row between them
  const plates = (row) => { for (let i = 0; i < 9; i++){ const u = lerp(.2, .945, (i + (row ? 0 : .5))/9), sz = (.05 + .125*Math.pow(Math.sin(clamp((u - .1)/.88)*Math.PI), .9)), p = tb.at(u, -.86), d = tb.dirAt(u), a = Math.atan2(d[1], d[0]) - Math.PI/2 - .12;
      c.save(); c.translate(p[0], p[1]); c.rotate(a); path(c, [[-.012, -sz*.26], [sz*.4, -sz*.46], [sz*.78, -sz*.26], [sz*1.1, .0], [sz*.74, sz*.3], [sz*.35, sz*.44], [-.012, sz*.26]]); ink(c, 2);
      if (SIL) fill(c, SIL); else { const g = c.createLinearGradient(0, 0, sz, 0); const D = row ? 0 : .35; g.addColorStop(0, mix(CS.plateD, '#5A2420', D)); g.addColorStop(.45, mix(CS.plate, '#7A3A20', D)); g.addColorStop(1, mix(CS.plateL, '#A85A2A', D)); c.fillStyle = g; c.fill();
        c.save(); c.globalAlpha = .35; c.strokeStyle = '#8A3418'; c.lineWidth = LW*.7; c.lineCap = 'round'; for (const k of [-.55, 0, .55]){ c.beginPath(); c.moveTo(.01, k*sz*.3); c.quadraticCurveTo(sz*.4, k*sz*.45, sz*.82, k*sz*.2); c.stroke(); } c.restore(); }
      c.restore(); } };
  plates(0); if (!SIL){ tb.outline(c); ink(c, 2); } plates(1);
  // tail spikes (the thagomizer): two far, two near
  const spike = (u, a, l, dark) => { const p = tb.at(u, -.5), d = tb.dirAt(u), an = Math.atan2(d[1], d[0]) + a; c.save(); c.translate(p[0], p[1]); c.rotate(an); c.beginPath(); c.moveTo(0, -.016); c.quadraticCurveTo(l*.55, -.013, l, 0); c.quadraticCurveTo(l*.5, .012, 0, .016); c.closePath(); ink(c, 2); if (SIL) fill(c, SIL); else { const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, dark ? '#A08A64' : CS.spikeD); g.addColorStop(1, dark ? '#D2C29C' : '#FFF9EA'); c.fillStyle = g; c.fill(); } c.restore(); };
  spike(.075, -2.55, .15, true); spike(.15, -2.2, .16, true);
  // head: small, a beak
  const J = N[8], ha = .1 + (o.pitch || 0)*DEG; const head = fn => { c.save(); c.translate(J[0], J[1]); c.rotate(ha); fn(); c.restore(); }, HP = [[-.03, .0], [-.02, -.034], [.03, -.044], [.075, -.03], [.122, -.012], [.135, .008], [.118, .024], [.05, .034], [-.01, .032]];
  if (!SIL) head(() => { path(c, HP); ink(c, 2); });
  tb.outline(c); fill(c, CS.side);
  if (!SIL){ c.save(); tb.outline(c); c.clip(); tb.band(c, .3, 1.3); c.fillStyle = mix(CS.belly, CS.side, .5); c.fill(); tb.band(c, .5, 1.3); c.fillStyle = CS.belly; c.fill(); tb.band(c, -1.3, -.05); c.fillStyle = mix(CS.back, CS.side, .5); c.fill(); tb.band(c, -1.3, -.3); c.fillStyle = CS.back; c.fill();
    scales(c, tb, '#21401A', .22, .1, .98, 36, [-.6, -.35, -.1, .15]); for (let i = 0; i < 16; i++){ const u = .14 + i*.053; spot(c, tb.at(u, -.02 + .32*((i*3) % 4 - 1.5)/1.5), tb.rAt(u)*.13, .3, CS.spot, .6); } tb.band(c, .78, 1.3); c.fillStyle = 'rgba(40,44,20,.2)'; c.fill(); c.restore(); }
  head(() => { path(c, HP); fill(c, CS.side); if (SIL) return; c.save(); path(c, HP); c.clip(); c.fillStyle = CS.back; c.beginPath(); c.ellipse(.03, -.045, .09, .022, .15, 0, TAU); c.fill(); c.fillStyle = '#C9B06A'; c.beginPath(); c.ellipse(.128, .01, .03, .03, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = LW*.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(.13, .012); c.quadraticCurveTo(.08, .018, .035, .012); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(.112, -.004, .003, 0, TAU); c.fill();
    const er = o.wide ? .0165 : .0125, lk = o.look || [.3, 0]; c.fillStyle = '#FFFDF2'; c.beginPath(); c.arc(.04, -.016, er, 0, TAU); c.fill(); ink(c, .8); c.fillStyle = '#1A1220'; c.beginPath(); c.arc(.04 + lk[0]*er*.4, -.016 + lk[1]*er*.4, er*(o.wide ? .42 : .58), 0, TAU); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(.037, -.02, er*.24, 0, TAU); c.fill();
    if (o.angry){ c.strokeStyle = '#2E5220'; c.lineWidth = LW*2.4; c.beginPath(); c.moveTo(.018, -.038); c.lineTo(.062, -.024); c.stroke(); } });
  leg(-.075, -.27, -.06, .076, 2.0, 0, false, true); leg(.19, -.2, .185, .056, 1.6, Math.PI, false, false);
  spike(.055, -2.25, .17, false); spike(.13, -1.85, .175, false);
  c.restore(); [LW, SIL] = prev;
}

// ---------------------------------------------------------------- the late Jurassic (world px, ground y = 0): parallax in screen space
function jura(c, cm, t, o = {}){ const z = cm.z, gy = H/2 + cm.sy + (0 - cm.y)*z, px = -cm.x*z, d = o.dusk || 0; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, Math.max(300, gy)); g.addColorStop(0, mix('#38A6D8', '#4A3A7A', d)); g.addColorStop(.62, mix('#A6E0DA', '#E8806A', d)); g.addColorStop(1, mix('#FFF0C4', '#FFC27A', d)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const sx = 250 + px*.015, sy = Math.min(gy - 560, 560); c.fillStyle = 'rgba(255,248,214,.45)'; c.beginPath(); c.arc(sx, sy, 170, 0, TAU); c.fill(); c.fillStyle = '#FFF9E2'; c.beginPath(); c.arc(sx, sy, 96, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; for (const [x0, y0, s] of [[500, .3, 1], [980, .2, .8], [1500, .33, .9], [-100, .24, .7]]){ const xx = ((x0 + px*.04 + t*7) % 1900 + 1900) % 1900 - 400, yy = gy*y0 + 170; for (const [a, b, q, r] of [[0, 0, 150, 34], [70, -26, 86, 40], [-60, -14, 70, 30]]){ c.beginPath(); c.ellipse(xx + a*s, yy + b*s, q*s, r*s, 0, 0, TAU); c.fill(); } }
  // volcano + far hills
  const zf = Math.pow(z, .1), vx = 800 + px*.03; c.fillStyle = mix('#7FA8B8', '#7A5480', d); c.beginPath(); c.moveTo(vx - 420*zf, gy + 4); c.quadraticCurveTo(vx - 130*zf, gy - 170*zf, vx - 70*zf, gy - 400*zf); c.lineTo(vx + 70*zf, gy - 400*zf); c.quadraticCurveTo(vx + 140*zf, gy - 160*zf, vx + 430*zf, gy + 4); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,120,60,.8)'; c.beginPath(); c.ellipse(vx, gy - 400*zf, 70*zf, 11*zf, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(240,240,246,.6)'; for (let i = 0; i < 5; i++){ const u = ((t*.12 + i*.2) % 1); c.globalAlpha = .7*(1 - u); c.beginPath(); c.arc(vx + 30*u + Math.sin(i*4 + t)*12, gy - 410*zf - u*260, 34 + u*70, 0, TAU); c.fill(); } c.globalAlpha = 1;
  const hill = (k, h, col, sd) => { c.fillStyle = col; c.beginPath(); c.moveTo(-20, gy + 4); for (let x = -20; x <= W + 20; x += 40){ const q = (x - px*k)*.0042 + sd; c.lineTo(x, gy - h*zf*(.62 + .28*Math.sin(q) + .18*Math.sin(q*2.3 + sd))); } c.lineTo(W + 20, gy + 4); c.closePath(); c.fill(); };
  hill(.06, 190, mix('#8CC3A0', '#94607A', d), 1); 
  // conifers in two rows, then ferns along the horizon
  const tree = (x, h, col) => { c.fillStyle = mix('#6A5038', '#4A3040', d); c.fillRect(x - h*.022, gy - h, h*.044, h); c.fillStyle = col; for (let i = 0; i < 5; i++){ const y = gy - h*(.5 + i*.125), w = h*(.25 - i*.036); c.beginPath(); c.ellipse(x, y, w, h*.05, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w*.2, y - h*.1, x, y - h*.13); c.quadraticCurveTo(x + w*.2, y - h*.1, x + w, y); c.closePath(); c.fill(); } };
  const row = (k, h, col, n, sd) => { const r = rng(sd), sp = 1900/n; for (let i = 0; i < n; i++){ const xx = ((i*sp + r()*sp*.6 + px*k) % 1900 + 1900) % 1900 - 410; tree(xx, h*(.75 + .5*r())*Math.pow(z, .14), col); } };
  row(.1, 260, mix('#5FA98A', '#6E4468', d), 11, 4); hill(.12, 70, mix('#6BB07A', '#7A4A66', d), 5); if (!o.open) row(.2, 420, mix('#2F8463', '#4E3056', d), 6, 8);
  c.restore();
  const gg = c.createLinearGradient(0, 0, 0, 1100/z + 60); gg.addColorStop(0, mix('#A6CF62', '#A87A56', d)); gg.addColorStop(1, mix('#5E9C44', '#6A4448', d)); c.fillStyle = gg; c.fillRect(cm.x - 3000/z, 0, 6000/z, 4000/z);
  c.fillStyle = 'rgba(255,255,220,.28)'; c.fillRect(cm.x - 3000/z, 0, 6000/z, 8/z);
  // ferns (sizes in screen px so they never blow up in close-ups)
  const st = 150/z*Math.pow(z, .0), x0 = Math.floor((cm.x - 800/z)/st), x1 = Math.ceil((cm.x + 800/z)/st); c.lineCap = 'round';
  for (let k = x0; k <= x1; k++){ const r = rng(300 + ((k % 997) + 997) % 997), xx = (k + r()*.8)*st, yy = (24 + r()*r()*560)/z, m = (.7 + yy*z/420)/z; c.strokeStyle = mix(['#4C8F3A', '#3F8246', '#75AC48'][((k % 3) + 3) % 3], '#5A3846', d); c.lineWidth = 7*m; c.beginPath(); for (let j = -3; j <= 3; j++){ c.moveTo(xx, yy); c.quadraticCurveTo(xx + j*11*m, yy - 40*m, xx + j*19*m + Math.sin(t*1.6 + k)*3*m, yy - (48 - Math.abs(j)*10)*m); } c.stroke(); }
}

// ---------------------------------------------------------------- props (screen px; lw = outline)
const lgv = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const st = (c, w = 7, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
// a white rhino, side view facing right; unit px: 420 long, ground at y
function rhino(c, x, y, s, o = {}){ const d = o.dir || 1, t = o.t || 0; c.save(); c.translate(x, y); c.scale(s*d, s); const G = '#8E939E', GL = '#B3B8C2', GD = '#6C717D';
  const leg = (x0, col) => { c.beginPath(); c.moveTo(x0 - 30, -110); c.lineTo(x0 + 32, -110); c.quadraticCurveTo(x0 + 24, -50, x0 + 28, -6); c.lineTo(x0 - 26, -6); c.quadraticCurveTo(x0 - 22, -50, x0 - 30, -110); c.closePath(); st(c, 12); c.fillStyle = col; c.fill(); for (const k of [-14, 4, 21]){ c.beginPath(); c.ellipse(x0 + k, -7, 10, 9, 0, 0, TAU); st(c, 5); c.fillStyle = '#E3E0D6'; c.fill(); } };
  leg(-115, GD); leg(88, GD);
  c.beginPath(); c.moveTo(-190, -170); c.quadraticCurveTo(-222, -120, -206, -84); st(c, 14); st(c, 6, GD);
  const B = [[-196, -150], [-160, -222], [-60, -238], [30, -222], [86, -246], [140, -214], [190, -170], [236, -120], [250, -84], [214, -62], [150, -84], [98, -96], [40, -74], [-60, -66], [-160, -80]];
  path(c, B); st(c, 12); c.fillStyle = lgv(c, -240, -60, GL, G); c.fill();
  c.save(); path(c, B); c.clip(); c.fillStyle = 'rgba(40,44,60,.18)'; c.beginPath(); c.ellipse(0, -60, 220, 34, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(50,54,70,.4)'; c.lineWidth = 5; c.beginPath(); c.moveTo(92, -232); c.quadraticCurveTo(66, -160, 92, -96); c.moveTo(-96, -232); c.quadraticCurveTo(-72, -150, -104, -72); c.stroke(); c.restore();
  c.beginPath(); c.moveTo(214, -146); c.quadraticCurveTo(262, -170, 270, -232); c.quadraticCurveTo(284, -160, 246, -112); c.closePath(); st(c, 11); c.fillStyle = '#EFE8D4'; c.fill(); c.beginPath(); c.moveTo(184, -176); c.quadraticCurveTo(206, -190, 206, -214); c.quadraticCurveTo(220, -180, 208, -154); c.closePath(); st(c, 11); c.fillStyle = '#EFE8D4'; c.fill();
  c.beginPath(); c.ellipse(126, -236, 13, 26, -.35, 0, TAU); st(c, 10); c.fillStyle = GL; c.fill(); c.fillStyle = '#1C1824'; c.beginPath(); c.arc(178, -146, 7, 0, TAU); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(176, -149, 2.6, 0, TAU); c.fill(); c.fillStyle = '#4A4E5A'; c.beginPath(); c.ellipse(236, -96, 6, 4, 0, 0, TAU); c.fill(); c.strokeStyle = '#4A4E5A'; c.lineWidth = 5; c.beginPath(); c.moveTo(242, -76); c.quadraticCurveTo(214, -72, 196, -82); c.stroke();
  leg(-150, G); leg(48, G); c.restore(); }
// the tail bone (a vertebra seen from the side) with the hole; (x, y) = centre, s = 1 → ~640 px wide. o: heal 0..1 (new bone round the hole), spike 0..1 (the Stegosaurus spike goes in), glow 0..1
const VERT = [[-250, 40], [-262, 128], [-226, 190], [-120, 168], [0, 158], [120, 168], [226, 190], [262, 128], [250, 40], [186, 6], [150, -30], [196, -96], [214, -190], [150, -262], [84, -238], [40, -120], [-20, -70], [-110, -72], [-196, -84], [-230, -40]];
function vertebra(c, x, y, s, o = {}){ c.save(); c.translate(x, y); c.scale(s, s); if (o.rot) c.rotate(o.rot);
  path(c, VERT); if (o.glow > 0){ c.save(); c.shadowColor = `rgba(255,170,60,${o.glow})`; c.shadowBlur = 60; c.fillStyle = '#E9D7AE'; c.fill(); c.restore(); } st(c, 16); c.fillStyle = lgv(c, -260, 190, '#FBF0D2', '#D3B884'); c.fill();
  c.save(); path(c, VERT); c.clip(); c.fillStyle = 'rgba(140,100,50,.2)'; c.beginPath(); c.ellipse(0, 190, 240, 58, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,84,44,.42)'; c.lineWidth = 6; c.lineCap = 'round'; for (const [a, b, d, e] of [[-214, 70, -210, 150], [214, 70, 210, 150], [120, -200, 96, -110], [160, -220, 150, -130], [-180, -40, -120, -30], [-150, 110, -60, 118], [70, 120, 160, 112]]){ c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d)/2 + 8, (b + e)/2, d, e); c.stroke(); } c.restore();
  // the hole
  const hx = 0, hy = 42, sp = o.spike || 0, hl = o.heal || 0;
  const rim = (R, wob, col) => { c.beginPath(); for (let i = 0; i <= 24; i++){ const a = i/24*TAU, q = R*(1 + wob*Math.sin(a*5 + 1)); c.lineTo(hx + Math.cos(a)*q, hy + Math.sin(a)*q*.9); } c.closePath(); c.fillStyle = col; c.fill(); };
  if (hl > 0){ c.save(); c.shadowColor = 'rgba(120,255,150,.9)'; c.shadowBlur = 50*hl; rim(66 + 26*hl, .07, '#FFF8E2'); c.restore(); rim(66 + 26*hl, .07, '#FFF8E2'); c.lineWidth = 6; c.strokeStyle = '#7ECF86'; c.stroke(); }
  rim(64 - 14*hl, .05, '#3A2414'); st(c, 8, '#5E3E20'); rim(46 - 10*hl, .04, '#160C08');
  if (sp > 0){ const off = (1 - sp)*560; c.save(); c.beginPath(); c.rect(hx - 1200, hy - 1200, 2400, 2400); c.clip(); c.translate(hx, hy); c.rotate(-.62); c.beginPath(); c.moveTo(off + lerp(0, -20, sp), 0); c.quadraticCurveTo(off + 210, -62, off + 520, -84); c.lineTo(off + 548, 84); c.quadraticCurveTo(off + 220, 56, off + lerp(0, -20, sp), 0); c.closePath(); st(c, 14); const g = c.createLinearGradient(off, 0, off + 540, 0); g.addColorStop(0, '#FFFDF4'); g.addColorStop(1, '#C9AE78'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(120,84,44,.45)'; c.lineWidth = 5; for (const k of [-.4, .1, .5]){ c.beginPath(); c.moveTo(off + 150, k*30); c.lineTo(off + 480, k*110); c.stroke(); } c.restore(); }
  c.restore(); }
// "a truck on roller skates", "steak with a toothpick", "an axe with no swing": drawn for a round inset of radius R
function sky(c, R, a, b){ c.fillStyle = lgv(c, -R, R, a, b); c.fillRect(-R, -R, 2*R, 2*R); }
function iconTruck(c, R, t, u){ const k = R/250; c.save(); c.scale(k, k); sky(c, 260, '#FFE9A8', '#FFC46B'); c.fillStyle = '#8A8F9A'; c.fillRect(-260, 128, 520, 140); c.fillStyle = '#FFF'; for (let i = -3; i < 4; i++) c.fillRect(((i*120 - t*260) % 840 + 1260) % 840 - 420, 186, 66, 12);
  const wob = Math.sin(t*15)*.05, sl = Math.sin(t*7)*16; c.translate(sl, 0); c.translate(0, 80); c.rotate(wob); c.translate(0, -80);
  c.beginPath(); c.roundRect(-200, -118, 250, 176, 14); st(c, 13); c.fillStyle = '#E8473E'; c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-184, -98, 218, 16); c.beginPath(); c.moveTo(58, 58); c.lineTo(58, -60); c.lineTo(140, -60); c.quadraticCurveTo(158, -56, 168, -14); c.lineTo(196, 2); c.lineTo(196, 58); c.closePath(); st(c, 13); c.fillStyle = '#3E7CE8'; c.fill(); c.beginPath(); c.moveTo(82, -42); c.lineTo(136, -42); c.lineTo(152, -8); c.lineTo(82, -8); c.closePath(); st(c, 8); c.fillStyle = '#D9F2FF'; c.fill(); c.beginPath(); c.arc(190, 26, 10, 0, TAU); c.fillStyle = '#FFF3A0'; c.fill(); st(c, 5);
  for (const x of [-140, 120]){ c.beginPath(); c.moveTo(x - 48, 56); c.lineTo(x + 26, 56); c.lineTo(x + 30, 76); c.quadraticCurveTo(x + 62, 80, x + 60, 102); c.lineTo(x - 48, 102); c.closePath(); st(c, 11); c.fillStyle = '#FFFFFF'; c.fill(); c.fillStyle = '#FF7FB0'; c.fillRect(x - 42, 86, 98, 12); for (const w of [-32, 40]){ c.beginPath(); c.arc(x + w, 116, 17, 0, TAU); st(c, 9); c.fillStyle = '#5BE08A'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x + w, 116); c.lineTo(x + w + Math.cos(t*20)*14, 116 + Math.sin(t*20)*14); c.stroke(); } }
  c.restore(); }
function iconSteak(c, R, t, tb){ const k = R/250; c.save(); c.scale(k, k); sky(c, 260, '#FFF4DC', '#F0C48E'); c.beginPath(); c.ellipse(0, 90, 214, 92, 0, 0, TAU); st(c, 11); c.fillStyle = '#FFFFFF'; c.fill(); c.beginPath(); c.ellipse(0, 84, 170, 66, 0, 0, TAU); c.fillStyle = '#E6EBF2'; c.fill();
  const S1 = [[-150, 60], [-110, -10], [-10, -26], [90, -14], [152, 40], [120, 104], [20, 116], [-90, 110]]; path(c, S1.map(p => [p[0], p[1] + 14])); st(c, 11); c.fillStyle = '#7A2C1E'; c.fill(); path(c, S1); st(c, 8); c.fillStyle = '#C4553A'; c.fill(); c.save(); path(c, S1); c.clip(); c.strokeStyle = '#F6D9B0'; c.lineWidth = 17; path(c, S1); c.stroke(); c.strokeStyle = 'rgba(90,30,16,.6)'; c.lineWidth = 9; for (const x of [-90, -20, 50]){ c.beginPath(); c.moveTo(x - 24, 96); c.lineTo(x + 52, -10); c.stroke(); } c.restore();
  const br = clamp((t - tb)/.12), sw = t < tb ? Math.sin(t*20)*13 : 0; c.lineCap = 'round'; const stick = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); st(c, 18); st(c, 9, '#F2CE8C'); };
  if (br <= 0) stick(-10 + sw, 40, 96 + sw, -170); else { stick(-10, 40, 34, -46); c.save(); c.translate(60, -90 - 40*br); c.rotate(br*1.0); stick(-20, 44, 28, -50); c.restore(); } c.restore(); }
function iconAxe(c, R, t, tb){ const k = R/250; c.save(); c.scale(k, k); sky(c, 260, '#D9F0C4', '#8CC078'); c.fillStyle = '#6EA25C'; c.fillRect(-260, 150, 520, 120);
  c.beginPath(); c.roundRect(-150, 40, 300, 150, 20); st(c, 12); c.fillStyle = '#9A6238'; c.fill(); c.beginPath(); c.ellipse(0, 44, 150, 38, 0, 0, TAU); st(c, 10); c.fillStyle = '#E7BE86'; c.fill(); c.strokeStyle = '#B98750'; c.lineWidth = 6; for (const q of [.72, .42]){ c.beginPath(); c.ellipse(0, 44, 150*q, 38*q, 0, 0, TAU); c.stroke(); }
  const drop = Math.max(0, Math.sin(clamp((t - tb)/.3)*Math.PI))*9; c.save(); c.translate(-6, 26 - drop); c.rotate(-.1); c.beginPath(); c.roundRect(-14, -230, 28, 206, 12); st(c, 11); c.fillStyle = '#C98A4C'; c.fill(); c.beginPath(); c.moveTo(-26, -78); c.lineTo(30, -78); c.lineTo(34, -34); c.quadraticCurveTo(76, -14, 84, 12); c.quadraticCurveTo(0, 34, -80, 12); c.quadraticCurveTo(-60, -20, -30, -34); c.closePath(); st(c, 11); c.fillStyle = lgv(c, -80, 20, '#8D97A6', '#EEF3F8'); c.fill(); c.restore(); c.restore(); }
// the balance for "weighs as much as a rhino": centre (x, y) = top of the post; a = tilt; fnL / fnR draw what stands on each pan
function balance(c, x, y, w, a, fnL, fnR){ c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(40, 620); c.lineTo(-40, 620); c.closePath(); st(c, 14); c.fillStyle = '#E9A93A'; c.fill(); c.beginPath(); c.roundRect(-170, 600, 340, 56, 20); st(c, 14); c.fillStyle = '#C9832A'; c.fill();
  const E = sd => [Math.cos(a)*w*sd, Math.sin(a)*w*sd]; for (const [sd, fn] of [[-1, fnL], [1, fnR]]){ const e = E(sd), py = e[1] + 370; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[0] - 215, py); c.moveTo(e[0], e[1]); c.lineTo(e[0] + 215, py); c.stroke(); fn(e[0], py); c.beginPath(); c.moveTo(e[0] - 238, py); c.quadraticCurveTo(e[0], py + 104, e[0] + 238, py); c.closePath(); st(c, 14); c.fillStyle = lgv(c, py, py + 60, '#FFDE7A', '#D9932E'); c.fill(); }
  c.beginPath(); const p = E(-1), q = E(1); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); st(c, 40); st(c, 26, '#F6C04E'); c.beginPath(); c.arc(0, 0, 38, 0, TAU); st(c, 14); c.fillStyle = '#FFDE7A'; c.fill(); c.restore(); }
// the gecko's living room (screen px): wall, window, sofa, its terrarium with the lamp, wooden floor from gy, a rug
function room(c, t, o = {}){ const gy = o.gy ?? 1180, dk = o.dark || 0, m = (a, b) => mix(a, b, dk);
  c.fillStyle = lgv(c, -200, gy, m('#FFF6E2', '#5B4A7A'), m('#FCE0B4', '#7A5A78')); c.fillRect(-2500, -2500, 6100, gy + 2500); c.fillStyle = m('#F9D29C', '#6E5272'); for (let i = -12; i < 26; i++){ c.globalAlpha = .28; c.fillRect(i*140, -2500, 46, gy + 2500); } c.globalAlpha = 1;
  const wx = o.wx ?? 800; c.save(); c.translate(wx, 640); c.beginPath(); c.roundRect(-190, -240, 380, 470, 18); st(c, 10); c.fillStyle = m('#FFFFFF', '#C9BEDC'); c.fill(); c.beginPath(); c.roundRect(-164, -214, 328, 418, 10); c.fillStyle = lgv(c, -214, 204, m('#6FC6F2', '#1E2450'), m('#D8F3FB', '#4A4A8A')); c.fill(); if (dk < .5){ c.fillStyle = '#FFF'; c.beginPath(); c.ellipse(-50 + Math.sin(t*.4)*10, -90, 70, 24, 0, 0, TAU); c.ellipse(-20 + Math.sin(t*.4)*10, -108, 44, 26, 0, 0, TAU); c.fill(); c.fillStyle = '#74BF63'; c.beginPath(); c.ellipse(-60, 210, 150, 66, 0, Math.PI, TAU); c.ellipse(110, 208, 110, 84, 0, Math.PI, TAU); c.fill(); } else { c.fillStyle = '#FFF6D0'; c.beginPath(); c.arc(70, -110, 34, 0, TAU); c.fill(); } c.fillStyle = m('#FFFFFF', '#C9BEDC'); c.fillRect(-9, -214, 18, 418); c.fillRect(-164, -14, 328, 18); c.restore();
  if (!o.noSofa){ c.save(); c.translate(o.sx ?? 210, gy + 14); c.beginPath(); c.roundRect(-330, -300, 560, 250, 46); st(c, 10); c.fillStyle = m('#2F9C95', '#2A4E6E'); c.fill(); c.beginPath(); c.roundRect(-340, -160, 580, 140, 34); st(c, 10); c.fillStyle = m('#45B8AE', '#35608A'); c.fill(); c.beginPath(); c.roundRect(190, -220, 92, 210, 40); st(c, 10); c.fillStyle = m('#2F9C95', '#2A4E6E'); c.fill(); c.fillStyle = m('#FFD15C', '#A8864E'); c.beginPath(); c.roundRect(30, -262, 130, 120, 26); c.fill(); st(c, 9); c.restore(); }
  c.fillStyle = m('#FFF1DA', '#8A7A9A'); c.fillRect(-2500, gy - 38, 6100, 40); c.fillStyle = lgv(c, gy, gy + 760, m('#D98F52', '#5E4258'), m('#A85F32', '#3A2A44')); c.fillRect(-2500, gy, 6100, 3000); c.strokeStyle = 'rgba(90,40,16,.28)'; c.lineWidth = 5; for (let i = 1; i < 9; i++){ const y = gy + i*i*12 + 26; c.beginPath(); c.moveTo(-2500, y); c.lineTo(3600, y); c.stroke(); } for (let i = -14; i < 18; i++){ c.beginPath(); c.moveTo(540 + i*120, gy); c.lineTo(540 + i*330, gy + 900); c.stroke(); }
  if (!o.noRug){ const ry = o.ry ?? 1560; c.fillStyle = m('#E8473E', '#7A3450'); c.beginPath(); c.ellipse(540, ry, 640, 175, 0, 0, TAU); c.fill(); c.strokeStyle = m('#FFE0A8', '#B08AA0'); c.lineWidth = 16; c.beginPath(); c.ellipse(540, ry, 580, 148, 0, 0, TAU); c.stroke(); c.lineWidth = 7; c.beginPath(); c.ellipse(540, ry, 520, 126, 0, 0, TAU); c.stroke(); } }
// the gecko's face from the front, staring at you; (x, y) = between the eyes, s = 1 → 520 px wide. o: t, blink, tilt, pupil (slit width .15 – .9), mean 0..1
function geckoFront(c, x, y, s, o = {}){ const t = o.t || 0; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.tilt || 0); const br = Math.sin(t*2.4)*4;
  // body behind + front feet
  c.beginPath(); c.moveTo(-150, 120); c.bezierCurveTo(-250, 200, -238, 420, -150, 430 + br); c.lineTo(150, 430 + br); c.bezierCurveTo(238, 420, 250, 200, 150, 120); c.closePath(); st(c, 14); c.fillStyle = lgv(c, 120, 430, CG.back, CG.side); c.fill(); c.save(); c.clip(); c.beginPath(); c.ellipse(0, 330, 128, 210, 0, 0, TAU); c.fillStyle = CG.belly; c.fill(); c.strokeStyle = 'rgba(150,110,50,.28)'; c.lineWidth = 5; for (let i = 0; i < 6; i++){ c.beginPath(); c.moveTo(-112, 214 + i*38); c.quadraticCurveTo(0, 232 + i*38, 112, 214 + i*38); c.stroke(); } c.fillStyle = 'rgba(90,50,10,.22)'; c.beginPath(); c.ellipse(0, 170, 190, 44, 0, 0, TAU); c.fill(); c.restore();
  for (const d of [-1, 1]){ c.save(); c.scale(d, 1); c.beginPath(); c.moveTo(150, 230); c.quadraticCurveTo(276, 250, 262, 420); c.lineTo(196, 424); c.quadraticCurveTo(196, 330, 140, 320); c.closePath(); st(c, 13); c.fillStyle = CG.leg; c.fill(); for (const [a, l] of [[-.7, 50], [-.25, 62], [.2, 64], [.62, 54]]){ c.save(); c.translate(230, 424); c.rotate(a); c.beginPath(); c.roundRect(-13, -8, 26, l, 13); st(c, 11); c.fillStyle = CG.leg; c.fill(); c.restore(); } c.beginPath(); c.ellipse(229, 418, 38, 22, 0, 0, TAU); c.fillStyle = CG.leg; c.fill(); for (const [q, w] of [[250, 300], [236, 352]]) spot(c, [q - 26, w], 11, 0, CG.spot, .9); c.restore(); }
  // head
  const HD = [[0, -150], [130, -146], [226, -80], [262, 14], [214, 100], [110, 156], [0, 172], [-110, 156], [-214, 100], [-262, 14], [-226, -80], [-130, -146]]; path(c, HD); st(c, 15); c.fillStyle = lgv(c, -150, 170, CG.back, CG.side); c.fill(); c.save(); path(c, HD); c.clip(); c.fillStyle = CG.lip; c.beginPath(); c.ellipse(0, 172, 236, 96, 0, 0, TAU); c.fill(); for (const [a, b, r] of [[0, -96, 17], [-54, -118, 13], [56, -112, 14], [-20, -52, 11], [28, -34, 10], [-118, -128, 12], [122, -126, 12], [-232, 66, 12], [232, 62, 12], [-190, 88, 9], [188, 92, 9], [-6, -8, 8]]) spot(c, [a, b], r, .2, CG.spot, .92); c.restore();
  c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(-196, 66 - 10*(o.mean || 0)); c.quadraticCurveTo(-110, 118, 0, 110); c.quadraticCurveTo(110, 118, 196, 66 - 10*(o.mean || 0)); c.stroke(); c.fillStyle = INK; for (const d of [-1, 1]){ c.beginPath(); c.ellipse(d*26, 58, 8, 6, d*.5, 0, TAU); c.fill(); }
  for (const d of [-1, 1]){ const ex = d*142, ey = -28, R = 84; c.beginPath(); c.arc(ex, ey, R + 12, 0, TAU); st(c, 13); c.fillStyle = '#FFF3D8'; c.fill(); const g = c.createRadialGradient(ex, ey, 8, ex, ey, R); g.addColorStop(0, '#FFE98A'); g.addColorStop(1, '#EE8E12'); c.beginPath(); c.arc(ex, ey, R, 0, TAU); c.fillStyle = g; c.fill(); st(c, 7); c.fillStyle = '#0C0A14'; c.beginPath(); c.ellipse(ex - d*10, ey, R*(o.pupil ?? .3), R*.84, 0, 0, TAU); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(ex - 28, ey - 32, 20, 0, TAU); c.fill(); c.beginPath(); c.arc(ex + 28, ey + 30, 9, 0, TAU); c.fill();
    const lid = Math.max(o.blink || 0, (o.mean || 0)*.24); if (lid > 0){ c.save(); c.beginPath(); c.arc(ex, ey, R + 5, 0, TAU); c.clip(); c.translate(ex, ey - R - 10); c.rotate(d*.22*(o.mean || 0)); c.fillStyle = CG.back; c.fillRect(-R*1.6, -60, R*3.2, 60 + (R*2 + 14)*lid); c.fillStyle = INK; c.fillRect(-R*1.6, (R*2 + 14)*lid - 4, R*3.2, 9); c.restore(); } }
  c.restore(); }
window.A2D = {rhino, vertebra, iconTruck, iconSteak, iconAxe, balance, room, geckoFront, st, lgv, dino, pts, geom, sizePx, sizeM, STATE, stego, stegoPts, STEGO, jura, tube, curve, path, seg, chain, claw, spot, mix, rng, CG, CM, CA, CS, INK, ORANGE, PX_M, setLW: v => { LW = v; }, ink, fill};
})();
