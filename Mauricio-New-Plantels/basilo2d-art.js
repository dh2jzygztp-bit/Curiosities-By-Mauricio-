// basilo2d-art.js: 2D drawings for "dog → Basilosaurus" (flat cartoon, same family as allo2d-art.js).
// pup(c, x, y, st, o): side view facing right (o.dir -1 = left). Unit = the dog's head length; o.s = px per unit (default 150).
//   (x, y) = the ground under the chest while it stands; when it swims, the ground line is only a reference (body axis ≈ 1.75 units above it).
// st = {len, fin, nose, bite} shape progress 0..1: long body · flippers + tail fin · nostrils up the snout · jaws. st.hl = {len, fin, nose, bite} orange glow.
// o: t, z (camera zoom, keeps the outline ~6 screen px), ph + walk (steps), paddle (0..1 doggy paddle), swim (0..1 body wave), bend (rad, the body curves), gape (rad),
//    pitch (deg, + = nose down), wag (0..1), look [x, y], blink, angry, happy (tongue out), sil (flat colour), noShadow, noBandana.
// pupPts(x, y, st, o) → screen points {snout, eye, nose, mouth, head, neck, mid, rump, tail, fin}. The red bandana never comes off.
(function(){
'use strict';
const {tube, path, mix, INK, ORANGE} = A2D, TAU = Math.PI*2, DEG = Math.PI/180;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a)*u, ease = u => { u = clamp(u); return u*u*(3 - 2*u); };
const CD = {back: '#D98A2B', backL: '#F2B457', side: '#EBA947', belly: '#FFF0D2', leg: '#EBA947', paw: '#FFF6E4', ear: '#8A4B1E', earD: '#6A3614', muzzle: '#FFF0D2', patch: '#A85F26'};
const CB = {back: '#2F5F86', backL: '#5E9CC4', side: '#4D86AE', belly: '#E6F0F2', leg: '#3D7299', paw: '#5E9CC4', ear: '#23486A', earD: '#1B3A57', muzzle: '#D5E5EA', patch: '#23486A'};
const CMID = {back: '#2C9186', backL: '#74D3BE', side: '#4DB3A2', belly: '#F1F7E6', leg: '#48AB9C', paw: '#BFE8DA', ear: '#24665F', earD: '#1B4F4A', muzzle: '#EAF5E6', patch: '#24776D'};   // sea green on the way, so the halfway colours stay clean
const RED = '#E8303E', REDD = '#B01C30';
// spine nodes, tail tip → neck: [x, y, radius up, radius down, how much of the extra length moves it]
const ND = [[-2.42, -3.02, .035, .035, 1], [-2.28, -2.62, .075, .075, 1], [-2.0, -2.22, .1, .1, 1], [-1.62, -1.95, .2, .2, 1], [-1.22, -1.8, .4, .42, .94], [-.78, -1.72, .41, .42, .78], [-.34, -1.68, .4, .4, .58], [.08, -1.68, .42, .46, .38], [.5, -1.7, .46, .56, .16], [.9, -1.78, .47, .58, 0], [1.24, -2.0, .4, .48, 0], [1.48, -2.32, .33, .34, 0], [1.66, -2.6, .3, .3, 0], [1.86, -2.8, .12, .06, 0]];
const NB = [[-2.62, -1.72, .012, .012, 1], [-2.34, -1.72, .1, .1, 1], [-2.0, -1.73, .19, .19, 1], [-1.62, -1.74, .28, .28, 1], [-1.22, -1.75, .36, .37, .94], [-.78, -1.76, .43, .45, .78], [-.34, -1.77, .48, .5, .58], [.08, -1.77, .52, .55, .38], [.5, -1.77, .53, .58, .16], [.9, -1.78, .5, .57, 0], [1.24, -1.8, .44, .5, 0], [1.52, -1.82, .37, .42, 0], [1.76, -1.83, .32, .35, 0], [2.1, -1.86, .12, .05, 0]];
const EXTRA = 6.2;   // extra trunk length at len = 1, in head lengths
const UD = [[-.3, .12], [-.37, -.16], [-.16, -.44], [.14, -.47], [.38, -.35], [.52, -.22], [.8, -.21], [1.0, -.15], [1.04, -.01], [.8, .07], [.4, .11]];
const UB = [[-.36, .12], [-.42, -.12], [-.16, -.31], [.14, -.33], [.42, -.27], [.66, -.21], [1.04, -.15], [1.36, -.1], [1.42, .0], [1.12, .06], [.5, .1]];
const LD = [[-.2, .02], [.2, .07], [.6, .06], [.9, .03], [.92, .1], [.62, .19], [.2, .26], [-.18, .2]];
const LB = [[-.26, .0], [.24, .06], [.8, .05], [1.3, .0], [1.33, .07], [.84, .18], [.24, .27], [-.24, .2]];
const ARM_D = [[-.26, -.2], [-.23, .42], [-.14, .85], [-.14, 1.25], [-.16, 1.46], [.1, 1.48], [.3, 1.45], [.27, 1.28], [.12, 1.22], [.11, .85], [.2, .42], [.28, -.2]];
const ARM_B = [[-.24, -.1], [-.4, .3], [-.62, .62], [-.86, .9], [-1.0, 1.06], [-.93, 1.14], [-.72, 1.08], [-.44, .94], [-.16, .74], [.06, .5], [.2, .24], [.24, -.1]];
const LEG_D = [[-.4, -.24], [-.44, .24], [-.34, .6], [-.48, .92], [-.36, 1.3], [-.36, 1.48], [-.1, 1.5], [.12, 1.46], [.09, 1.31], [-.13, 1.24], [-.22, .94], [.08, .6], [.34, .22], [.34, -.24]];
const mixP = (A, B, u) => A.map((p, i) => p.map((v, j) => lerp(v, B[i][j], u)));
// even resampling along the spine (tangents by real distance), so the stretched trunk joins the neck without a bump. uOf(node index) → position 0..1
function smooth(R, M = 48){ const n = R.length, h = [0]; for (let i = 1; i < n; i++) h.push(h[i - 1] + Math.max(.02, Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]))); const T = h[n - 1];
  const m = R.map((q, i) => [0, 1, 2, 3].map(j => { if (!i) return (R[1][j] - q[j])/(h[1] - h[0]); if (i === n - 1) return (q[j] - R[i - 1][j])/(h[i] - h[i - 1]); const a = h[i] - h[i - 1], b = h[i + 1] - h[i]; return ((R[i + 1][j] - q[j])/b*a + (q[j] - R[i - 1][j])/a*b)/(a + b); }));
  const N = []; for (let k = 0; k <= M; k++){ const d = k/M*T; let i = 0; while (i < n - 2 && d > h[i + 1]) i++; const L = h[i + 1] - h[i], u = (d - h[i])/L, u2 = u*u, u3 = u2*u; N.push([0, 1, 2, 3].map(j => Math.max(j > 1 ? .004 : -1e9, (2*u3 - 3*u2 + 1)*R[i][j] + (u3 - 2*u2 + u)*L*m[i][j] + (3*u2 - 2*u3)*R[i + 1][j] + (u3 - u2)*L*m[i + 1][j]))); }
  return {N, uOf: q => { const i = Math.min(n - 2, Math.floor(q)); return lerp(h[i], h[i + 1], q - i)/T; }}; }
function pose(st, o){
  const L = ease(st.len || 0), F = ease(st.fin || 0), N = ease(st.nose || 0), B = ease(st.bite || 0), t = o.t || 0, sw = o.swim || 0, ex = EXTRA*L;
  const R = ND.map((d, i) => { const b = NB[i], w = d[4]; return [lerp(d[0], b[0], F) - ex*w, lerp(d[1], b[1], F), lerp(d[2], b[2], F)*lerp(1, .93, L*w), lerp(d[3], b[3], F), w, i]; });
  const wag = (o.wag || 0)*(1 - F); if (wag) for (let i = 0; i < 3; i++){ const k = (3 - i)/3; R[i][0] += Math.sin(t*16)*.2*k*wag; }
  const sagB = L*(1 - F)*(1 - sw)*.2; for (const n of R) n[1] += sagB*Math.sin(clamp(n[4])*Math.PI) + Math.sin(t*2.2)*.012*(n[5] > 5 ? 1 : .3);   // the long dog sags in the middle
  if (sw) for (const n of R){ const u = clamp((1.7 - n[0])/(4.2 + ex)); n[1] += Math.sin(t*3.4 - u*(3.2 + 2.4*L))*sw*lerp(.04, .5, u*u)*lerp(.5, 1, L); }
  if (o.bend){ const a0 = o.bend, len = 4.2 + ex; for (const n of R){ const u = clamp((1.2 - n[0])/len); if (u <= 0) continue; const a = a0*u*1.0, r = len*u, dy = n[1] + 1.76; n[0] = 1.2 - r*Math.cos(a*.5)*(1 - Math.abs(a)*.04) + Math.sin(a)*dy; n[1] = -1.76 + r*Math.sin(a*.5) + dy*Math.cos(a); } }
  const n = R[12], J = [lerp(n[0] + .08, n[0] + .2, F), lerp(n[1] - .06, n[1] - .02, F)], pit = (o.pitch || 0)*DEG;
  return {R, L, F, N, B, J, pit};
}
function pupPts(x, y, st, o = {}){ const P = pose(st, o), s = o.s || 150, d = o.dir || 1, w = (a, b) => [x + a*s*d, y + b*s], up = -(o.gape || 0)*.4, h = (a, b, r = 0) => { const an = P.pit + r; return w(P.J[0] + a*Math.cos(an) - b*Math.sin(an), P.J[1] + a*Math.sin(an) + b*Math.cos(an)); };
  const T = P.R; return {snout: h(lerp(1.04, 1.42, P.N), -.04, up), nose: h(...noseAt(P.N), up), eye: h(.22, -.22, up), mouth: h(.7, .06), head: h(.3, -.15), ear: h(-.1, -.36, up), neck: w(T[11][0], T[11][1]), chest: w(T[9][0], T[9][1]), mid: w(T[6][0], T[6][1]), rump: w(T[4][0], T[4][1]), tail: w(T[0][0], T[0][1]), fin: w(T[9][0] - .5, T[9][1] + 1.1)}; }
const noseAt = N => N < .5 ? [lerp(1.0, .9, N*2) + .1*N, lerp(-.15, -.2, N*2)] : [lerp(.95, .74, (N - .5)*2), lerp(-.2, -.215, (N - .5)*2)];
function pup(c, x, y, st, o = {}){
  const P = pose(st, o), {R, L, F, N, B, J} = P, s = o.s || 150, dir = o.dir || 1, t = o.t || 0, hg = st.hl || {}, SIL = o.sil || null, lw = (o.lw || 6)/(s*(o.z || 1));
  const k = clamp(st.col ?? (.5*F + .2*N + .3*B)), col = q => k < .5 ? mix(CD[q], CMID[q], k*2) : mix(CMID[q], CB[q], k*2 - 1), gape = o.gape || 0, up = -gape*.4, dn = gape*.6;
  const fill = q => { c.fillStyle = SIL || q; c.fill(); }, ink = (w = 1, q = INK, a = 1) => { if (SIL) return; c.save(); c.lineJoin = c.lineCap = 'round'; c.globalAlpha *= a; c.strokeStyle = q; c.lineWidth = lw*w; c.stroke(); c.restore(); };
  const glow = (g, w = 1) => { if (!(g > .01) || SIL) return; c.save(); c.globalAlpha = g*.34; c.fillStyle = ORANGE; c.fill(); c.globalAlpha = g; c.shadowColor = 'rgba(255,150,40,.95)'; c.shadowBlur = 30; c.strokeStyle = '#FFC870'; c.lineWidth = lw*1.5*w; c.lineJoin = 'round'; c.stroke(); c.restore(); };
  c.save(); c.translate(x, y); c.scale(s*dir, s);
  const rump = R[4], chest = R[9], stand = 1 - F;
  if (!SIL && !o.noShadow && stand > .02){ c.fillStyle = `rgba(30,24,50,${.2*stand})`; c.beginPath(); c.ellipse((rump[0] + chest[0])/2, .02, (chest[0] - rump[0])/2 + .75, .13, 0, 0, TAU); c.fill(); }
  const SM = smooth(R), uOf = SM.uOf, tb = tube(SM.N, 144), ph = o.ph || 0, wk = o.walk || 0, pd = o.paddle || 0;
  // ---- limbs: the dog's legs become flippers (front) and two tiny legs (back)
  const limb = (front, near) => { const A = front ? mixP(ARM_D, ARM_B, F) : LEG_D, sc = front ? lerp(1, .82, F) : lerp(1, .32, F), org = front ? [chest[0] + .02 + (near ? 0 : .2), chest[1] + lerp(.3, .36, F)] : [rump[0] + (near ? 0 : .24), rump[1] + lerp(.3, .3, F)];
    const p = ph + (front ? 0 : Math.PI*.9) + (near ? 0 : Math.PI), a = Math.sin(p)*(.34*wk + .62*pd)*(1 - F) + (front ? Math.sin(t*3.4 + (near ? 0 : .7))*.16*F : (.5 + Math.sin(t*5 + (near ? 0 : 1))*.16)*F), lift = Math.max(0, Math.cos(p))*(.16*wk + .4*pd)*(1 - F);
    const cc = near ? col('leg') : mix(col('leg'), '#1A1F48', .3), pts = A.map(([u, v]) => { v = v > .5 ? v - lift*(v - .5) : v; u *= sc; v *= sc; return [org[0] + u*Math.cos(a) - v*Math.sin(a), org[1] + u*Math.sin(a) + v*Math.cos(a)]; });
    path(c, pts); ink(2); path(c, pts); fill(cc);
    if (!SIL){ c.save(); path(c, pts); c.clip(); const tip = [org[0] - Math.sin(a)*1.44*sc, org[1] + Math.cos(a)*(1.44 - lift)*sc];
      if (F < .6){ c.globalAlpha = 1 - F/.6; c.fillStyle = near ? CD.paw : mix(CD.paw, '#1A1F48', .3); c.beginPath(); c.ellipse(tip[0], tip[1], .42, .24, a, 0, TAU); c.fill(); c.globalAlpha = 1; }
      if (front && F > .3){ c.globalAlpha = (F - .3)/.7*.35; c.strokeStyle = '#12263C'; c.lineWidth = lw*.9; for (const q of [.28, .5, .72]){ c.beginPath(); c.moveTo(lerp(pts[1][0], pts[10][0], q), lerp(pts[1][1], pts[10][1], q)); c.lineTo(lerp(pts[4][0], pts[7][0], q), lerp(pts[4][1], pts[7][1], q)); c.stroke(); } c.globalAlpha = 1; }
      const g = c.createLinearGradient(org[0] - .4, 0, org[0] + .4, 0); g.addColorStop(0, 'rgba(20,14,50,.2)'); g.addColorStop(.5, 'rgba(20,14,50,0)'); c.fillStyle = g; c.fillRect(org[0] - 2, org[1] - 1, 4, 4); c.restore();
      if (F < .5 && near){ c.save(); c.globalAlpha = 1 - F*2; c.strokeStyle = INK; c.lineWidth = lw*.7; c.lineCap = 'round'; const q = pts[front ? 6 : 7]; for (const e of [.1, .2]){ c.beginPath(); c.moveTo(q[0] - e, q[1] - .1); c.lineTo(q[0] - e + .02, q[1] - .01); c.stroke(); } c.restore(); } }
    path(c, pts); glow(hg.fin || 0); return {pts, org}; };
  limb(false, false); limb(true, false);
  // ---- tail fin (small, as in the reconstructions)
  if (F > .02){ const e = R[0], b = R[1], a = Math.atan2(e[1] - b[1], e[0] - b[0]), q = F*.95; c.save(); c.translate(e[0], e[1]); c.rotate(a);
    const pts = [[-.3, -.075], [-.04, -.15], [.26, -.5], [.52, -.68], [.5, -.42], [.4, -.14], [.38, 0], [.4, .13], [.48, .38], [.48, .6], [.24, .44], [-.04, .14], [-.3, .075]].map(v => [v[0]*q, v[1]*q]); path(c, pts); ink(2); path(c, pts); fill(col('back')); glow(hg.fin || 0); c.restore(); }
  // ---- head (outlines first, so skull and body merge)
  const UP = mixP(UD, UB, Math.max(N, B*.6)), LO = mixP(LD, LB, Math.max(N, B*.6)), inHead = (r, fn) => { c.save(); c.translate(J[0], J[1]); c.rotate(P.pit + r); fn(); c.restore(); };
  if (!SIL){ tb.outline(c); ink(2); inHead(up, () => { path(c, UP); ink(2); }); }
  const len = lerp(1, 1.36, Math.max(N, B*.6)), T1 = lerp(.07, .17, B);
  inHead(0, () => {
    if (gape > .04){ const a = [Math.cos(up)*.95*len, Math.sin(up)*.95*len + .02], b = [Math.cos(dn)*.88*len, Math.sin(dn)*.88*len + .04]; c.beginPath(); c.moveTo(-.16, .0); c.lineTo(...a); c.quadraticCurveTo(lerp(a[0], b[0], .5)*.62, lerp(a[1], b[1], .5), b[0], b[1] + .03); c.lineTo(.1, .24); c.closePath(); fill('#5E1226');
      if (!SIL){ c.save(); c.rotate(dn - .05); path(c, [[.14, .0], [.42*len, -.07 - gape*.03], [.74*len, -.04], [.8*len, .02], [.42*len, .07]]); fill('#F0697E'); ink(.8, '#A02A44'); c.restore(); } }
    c.save(); c.rotate(dn); path(c, LO); ink(2);
    if (gape > .1) for (let i = 0; i < 9; i++){ const u = i/8, xx = lerp(.3, .9, u)*len, back = u < .55, h = T1*(back ? lerp(.8, 1.05, B) : .8), ww = back ? lerp(.026, .062, B) : .026; c.beginPath(); c.moveTo(xx - ww, .07); c.lineTo(xx, .05 - h*.8); c.lineTo(xx + ww, .07); c.closePath(); ink(.9); fill('#FFFBEA'); }
    path(c, LO); fill(mix(col('muzzle'), col('side'), .18)); path(c, LO); glow(hg.bite || 0); c.restore(); });
  // ---- body
  tb.outline(c); fill(col('side'));
  if (!SIL){ c.save(); tb.outline(c); c.clip();
    tb.band(c, .16, 1.3); c.fillStyle = mix(col('belly'), col('side'), .55); c.fill(); tb.band(c, .4, 1.3); c.fillStyle = col('belly'); c.fill();
    tb.band(c, -1.3, -.16); c.fillStyle = mix(col('back'), col('side'), .5); c.fill(); tb.band(c, -1.3, -.42); c.fillStyle = col('back'); c.fill(); tb.band(c, -1.3, -.78); c.fillStyle = mix(col('back'), col('backL'), .5); c.fill();
    if (F < .7){ c.globalAlpha = 1 - F/.7; tb.band(c, -1.3, 1.3, 0, uOf(.8)); c.fillStyle = CD.paw; c.fill(); c.globalAlpha = 1; }   // white tail tip
    // the brown saddle of the dog stays as dark patches on the whale
    for (const [u, w, h] of [[uOf(5.8), .62, .34], [uOf(8.9), .5, .3], [uOf(3.7), .34, .24]]){ const q = tb.at(u, -.92), d = tb.dirAt(u), wL = w*(1 + 1.5*L); c.save(); c.globalAlpha = .75; c.translate(q[0], q[1]); c.rotate(Math.atan2(d[1], d[0])); c.beginPath(); c.ellipse(0, 0, wL, h, 0, 0, TAU); c.fillStyle = col('patch'); c.fill(); c.restore(); }
    // fur ticks → smooth skin with thin throat lines
    if (F < 1){ c.save(); c.globalAlpha = .4*(1 - F); c.strokeStyle = CD.earD; c.lineWidth = lw*.7; c.lineCap = 'round'; const nT = Math.round(9 + 16*L); c.beginPath(); for (let i = 0; i < nT; i++){ const u = lerp(uOf(4.4), uOf(9.6), (i + .5)/nT), v = [-.2, .16, -.02][i % 3], a = tb.at(u, v), b = tb.at(u - .012, v + .12); c.moveTo(...a); c.lineTo(...b); } c.stroke(); c.restore(); }
    tb.band(c, .76, 1.3); c.fillStyle = 'rgba(28,26,80,.16)'; c.fill(); c.restore(); }
  tb.outline(c); glow(hg.len || 0);
  limb(false, true); limb(true, true);
  // ---- bandana: a band round the neck and a triangle that hangs on the chest
  if (!o.noBandana && !SIL){ const q0 = uOf(lerp(10.75, 10.05, F)), q1 = uOf(lerp(11.5, 10.95, F)), a = tb.at(q0, -1.1), b = tb.at(q0, 1.1), a2 = tb.at(q1, -1.1), b2 = tb.at(q1, 1.1), fl = Math.sin(t*4)*.05 + (o.swim || 0)*-.3, m = [(b[0] + b2[0])/2, (b[1] + b2[1])/2];
    const tri = [[lerp(a[0], b[0], .55), lerp(a[1], b[1], .55)], [m[0] - .16 + fl, m[1] + lerp(.52, .34, F)], [lerp(a2[0], b2[0], .62) + .06, lerp(a2[1], b2[1], .62)]];
    c.beginPath(); c.moveTo(...tri[0]); c.quadraticCurveTo(b[0] - .1, b[1] + .1, ...tri[1]); c.quadraticCurveTo(b2[0] + .12, b2[1] + .16, ...tri[2]); c.closePath(); ink(2); fill(RED);
    c.save(); c.clip(); c.fillStyle = '#FFFFFF'; for (const [u, v] of [[-.12, .16], [.06, .12], [-.06, .32], [-.24, .0], [.12, -.06], [-.02, -.04]]){ c.beginPath(); c.arc(m[0] + u + fl*.6, m[1] + v, .032, 0, TAU); c.fill(); } c.restore();
    c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(lerp(a[0], b[0], .5) - .07, lerp(a[1], b[1], .5) + .04, ...b); c.lineTo(...b2); c.quadraticCurveTo(lerp(a2[0], b2[0], .5) - .07, lerp(a2[1], b2[1], .5) + .04, ...a2); c.closePath(); ink(2); fill(RED); c.save(); c.clip(); c.fillStyle = REDD; c.globalAlpha = .55; c.beginPath(); c.ellipse(m[0], m[1] - .02, .3, .16, 0, 0, TAU); c.fill(); c.restore(); }
  // ---- skull
  inHead(up, () => {
    if (gape > .1) for (let i = 0; i < 9; i++){ const u = i/8, xx = lerp(.34, .95, u)*len, back = u < .55, h = T1*(back ? 1.15 : .95), ww = back ? lerp(.026, .066, B) : .028; c.beginPath(); c.moveTo(xx - ww, .03); if (back && B > .4){ c.lineTo(xx - ww*.6, .03 + h*.55); c.lineTo(xx - ww*.35, .03 + h*.5); c.lineTo(xx, .03 + h); c.lineTo(xx + ww*.35, .03 + h*.5); c.lineTo(xx + ww*.6, .03 + h*.55); } else c.lineTo(xx - .008, .03 + h); c.lineTo(xx + ww, .03); c.closePath(); ink(.9); fill('#FFFDF2'); }
    path(c, UP); fill(col('side'));
    if (!SIL){ c.save(); path(c, UP); c.clip(); c.fillStyle = col('back'); c.beginPath(); c.ellipse(.0, -.5, .62, .22, .12, 0, TAU); c.fill(); if (N > .2){ c.globalAlpha = N; c.beginPath(); c.ellipse(.75, -.3, .9, .16, .08, 0, TAU); c.fill(); c.globalAlpha = 1; }
      c.fillStyle = col('muzzle'); c.beginPath(); c.ellipse(lerp(.86, 1.05, N), lerp(.04, .1, N), lerp(.42, .85, N), lerp(.2, .13, N), 0, 0, TAU); c.fill();
      c.fillStyle = col('patch'); c.globalAlpha = .85; c.beginPath(); c.ellipse(.2, -.25, .21, .2, .2, 0, TAU); c.fill(); c.restore(); }
    path(c, UP); glow(Math.max(hg.bite || 0, (hg.nose || 0)*.6));
    if (!SIL){
      if (gape < .1){ c.strokeStyle = INK; c.lineWidth = lw*.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(.98*len, .03); c.quadraticCurveTo(.6*len, .12, .26, .06); c.quadraticCurveTo(.18, .03, .17, -.02); c.stroke();
        if (B > .5) for (let i = 0; i < 6; i++){ const xx = lerp(.45, 1.22, i/5); c.beginPath(); c.moveTo(xx - .035, .055); c.lineTo(xx, .055 + .09*B); c.lineTo(xx + .035, .055); c.closePath(); ink(.9); fill('#FFFDF2'); } }
      // nose: a black dog nose that slides up the snout and becomes a nostril
      const q = noseAt(N), nr = lerp(1, .55, N); c.save(); c.translate(q[0], q[1]); c.rotate(lerp(.25, .1, N)); c.beginPath(); c.ellipse(0, 0, .115*nr, .09*nr*lerp(1, .62, N), 0, 0, TAU); ink(1.4); fill('#1B1622'); glow(hg.nose || 0, .8); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-.02, -.035*nr, .035*nr, .016*nr, -.2, 0, TAU); c.fill(); c.restore();
      // eye
      const E = [lerp(.24, .2, N), lerp(-.24, -.17, N)], er = lerp(.108, .082, N), lk = o.look || [.25, 0], bl = o.blink || 0;
      c.beginPath(); c.arc(E[0], E[1], er*1.16, 0, TAU); fill('#FFFFFF'); ink(.9); c.beginPath(); c.arc(E[0] + lk[0]*er*.35, E[1] + lk[1]*er*.35, er*.78, 0, TAU); fill('#2A1A12'); c.beginPath(); c.arc(E[0] + lk[0]*er*.35 - er*.24, E[1] + lk[1]*er*.35 - er*.28, er*.27, 0, TAU); fill('#FFFFFF');
      if (bl > 0){ c.save(); c.beginPath(); c.arc(E[0], E[1], er*1.2, 0, TAU); c.clip(); c.fillStyle = col('patch'); c.fillRect(E[0] - er*1.3, E[1] - er*1.3, er*2.6, er*2.6*bl); c.restore(); }
      const br = Math.max(B*.9, o.angry || 0); if (br > .05){ c.globalAlpha = br; c.strokeStyle = INK; c.lineWidth = lw*2; c.lineCap = 'round'; c.beginPath(); c.moveTo(E[0] - er*1.3, E[1] - er*1.7); c.lineTo(E[0] + er*1.5, E[1] - er*.75); c.stroke(); c.globalAlpha = 1; }
      if (o.happy && gape < .1){ c.save(); c.translate(.72, .08); c.rotate(.15 + Math.sin(t*9)*.08); c.beginPath(); c.moveTo(-.07, 0); c.quadraticCurveTo(-.09, .3, .01, .32); c.quadraticCurveTo(.11, .3, .08, 0); c.closePath(); ink(1.6); fill('#F0697E'); c.restore(); } }
    // floppy ear: it shrinks as the body turns into a swimmer
    const es = clamp(1 - .4*F - .35*N - .25*B); if (es > .03){ c.save(); c.translate(-.12, -.34); c.rotate(.12 + Math.sin(t*3)*.04 + (o.earUp || 0)*1.6 + (o.swim || 0)*.5); c.scale(es, es); const EP = [[-.14, -.05], [.06, -.1], [.19, .02], [.2, .3], [.1, .56], [-.06, .62], [-.2, .46], [-.22, .16]]; path(c, EP); ink(2); fill(col('ear')); if (!SIL){ c.save(); path(c, EP); c.clip(); c.fillStyle = col('earD'); c.globalAlpha = .6; c.beginPath(); c.ellipse(-.14, .36, .14, .34, .1, 0, TAU); c.fill(); c.restore(); } c.restore(); }
  });
  c.restore();
}
window.B2D = {pup, pupPts, CD, CB, RED};
})();
