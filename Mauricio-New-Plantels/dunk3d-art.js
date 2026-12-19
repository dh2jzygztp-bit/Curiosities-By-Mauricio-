// dunk3d-art.js: goldfish → Dunkleosteus (v2) in the toon-3D look of the @CapaOcultaYT shorts, drawn with low3d.js.
// One Devonian sea, one fish that morphs from a goldfish into a 4 m armoured predator, real cameras (close-ups, low angles,
// push-ins, hard cuts). Scenes are registered in ANI.scenes as d3*; video: ../goldfish-dunkleosteus/video.js.
(function(){
'use strict';
const {M, rgb, css, vmix, clamp, lerp, norm, hash} = L3;
const W = 1080, H = 1920, TAU = Math.PI*2;
const ease = k => (k = clamp(k), k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2);
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeIn = k => Math.pow(clamp(k), 3);
const backOut = k => { k = clamp(k); const c1 = 1.9, c3 = c1 + 1; return 1 + c3*Math.pow(k - 1, 3) + c1*Math.pow(k - 1, 2); };
const tin = (t, a, b) => clamp((t - a)/(b - a));
const popIn = (t, t0, d = .25) => backOut(tin(t, t0, t0 + d));
const bump = (t, t0, d = .3) => { const k = (t - t0)/d; return k < 0 || k > 1 ? 0 : Math.sin(k*Math.PI); };
// smooth piecewise curve through control values at evenly spaced u
function curve(vals, u){ const n = vals.length - 1, x = clamp(u)*n, i = Math.min(n - 1, Math.floor(x)), k = x - i;
  const p0 = vals[Math.max(0, i - 1)], p1 = vals[i], p2 = vals[i + 1], p3 = vals[Math.min(n, i + 2)];
  return .5*((2*p1) + (-p0 + p2)*k + (2*p0 - 5*p1 + 4*p2 - p3)*k*k + (-p0 + 3*p1 - 3*p2 + p3)*k*k*k); }
const mixAny = (a, b, k) => Array.isArray(a) ? a.map((x, i) => mixAny(x, b[i], k)) : typeof a === 'number' ? lerp(a, b, k) : (k < .5 ? a : b);
function mixSp(A, B, k){ const o = {}; for (const key in A) o[key] = mixAny(A[key], B[key], k); return o; }

// =====================================================================================================
//  SPECIES. Body length 1 along x (tail base x = -.5, nose x = +.5). h/w/yc: half-height, half-width, centre line,
//  at u = 0, .1, ... 1. Fins: median fins as [u, dy above the back (or below the belly)]; tail as [dx, y] from the tail base;
//  paired fins as [along, out, down] from their root. Colours: back, side, belly, fin, plate.
// =====================================================================================================
const GOLD = {
  h:  [.045, .07, .12, .17, .2, .205, .195, .175, .14, .095, .03],
  w:  [.02, .03, .05, .07, .085, .092, .092, .088, .078, .058, .022],
  yc: [0, 0, 0, 0, .005, .01, .01, .01, .005, 0, -.01],
  belly: 1.05, ex: 1, exHead: 1, topTaper: 0,
  uM: .955, lip: -.12, mouthLen: .06,
  eye: [.83, .55, .052],                 // u, angle (rad above side), radius
  back: rgb('#E2621B'), side: rgb('#F28A26'), belly2: rgb('#FFC766'), fin: rgb('#FFA04A'), plate: rgb('#F28A26'), seam: rgb('#F28A26'),
  iris: rgb('#E9A416'), irisR: .72, pupil: .52, brow: 0, bands: 0,
  tail: [[0, .055], [-.1, .17], [-.22, .3], [-.36, .32], [-.4, .2], [-.3, .06], [-.25, 0], [-.3, -.06], [-.4, -.2], [-.36, -.32], [-.22, -.3], [-.1, -.17], [0, -.055]],
  dorsal: [[.3, -.02], [.36, .14], [.46, .2], [.58, .16], [.66, .07], [.7, -.02]],
  anal: [[.18, -.01], [.22, -.1], [.3, -.12], [.34, -.01]],
  pect: {u: .66, a: -.55, pts: [[.02, 0, 0], [-.04, .05, .06], [-.13, .06, .1], [-.16, .02, .08], [-.08, -.01, .02]], flap: .5},
  pelv: {u: .48, a: -1.2, pts: [[.02, 0, 0], [-.04, .03, .06], [-.1, .03, .1], [-.08, 0, .04]], flap: .3},
  spots: 0, stripes: .15,
};
const DUNK = {
  h:  [.022, .034, .05, .066, .082, .096, .108, .118, .122, .105, .055],
  w:  [.014, .022, .036, .052, .068, .082, .094, .104, .106, .09, .05],
  yc: [.012, .01, .006, .003, 0, 0, .002, .006, .01, .006, -.01],
  belly: .78, ex: .92, exHead: .72, topTaper: .55,
  uM: .76, lip: -.22, mouthLen: .24,
  eye: [.9, .6, .0095],
  back: rgb('#0F1922'), side: rgb('#27384A'), belly2: rgb('#9AA6A6'), fin: rgb('#111C26'), plate: rgb('#2E3C4A'), seam: rgb('#070C11'),
  iris: rgb('#F2D35A'), irisR: .8, pupil: .5, brow: 1, bands: 0,
  tail: [[0, .03], [-.08, .09], [-.18, .19], [-.31, .33], [-.3, .25], [-.2, .1], [-.13, 0], [-.18, -.06], [-.24, -.13], [-.27, -.19], [-.2, -.14], [-.1, -.07], [0, -.03]],
  dorsal: [[.4, -.01], [.44, .05], [.48, .12], [.53, .11], [.56, .05], [.6, -.01]],
  anal: [[.2, -.005], [.22, -.03], [.27, -.04], [.29, -.005]],
  pect: {u: .66, a: -.75, pts: [[.02, 0, 0], [-.03, .02, .05], [-.09, .02, .1], [-.11, 0, .09], [-.05, -.01, .02]], flap: .25},
  pelv: {u: .4, a: -1.2, pts: [[.01, 0, 0], [-.02, .02, .03], [-.05, .02, .05], [-.04, 0, .02]], flap: .15},
  spots: 0, stripes: 0,
};
const SHARK = {
  h:  [.025, .035, .05, .065, .08, .09, .092, .085, .07, .045, .008],
  w:  [.015, .022, .035, .048, .06, .068, .07, .066, .055, .036, .008],
  yc: [.012, .01, .008, .006, .004, .004, .004, .006, .01, .014, .02],
  belly: .9, ex: 1, exHead: .95, topTaper: .1,
  uM: .9, lip: -.3, mouthLen: .1,
  eye: [.88, .35, .018],
  back: rgb('#5D6A74'), side: rgb('#7F8B92'), belly2: rgb('#E2E2D8'), fin: rgb('#56636D'), plate: rgb('#7F8B92'), seam: rgb('#7F8B92'),
  iris: rgb('#111418'), irisR: .9, pupil: .85, brow: 0, bands: 0,
  tail: [[0, .025], [-.06, .08], [-.14, .18], [-.25, .3], [-.24, .22], [-.15, .08], [-.11, 0], [-.15, -.08], [-.24, -.22], [-.25, -.3], [-.14, -.18], [-.06, -.08], [0, -.025]],
  dorsal: [[.5, -.01], [.53, .07], [.57, .15], [.62, .13], [.65, .05], [.68, -.01]],
  anal: [[.22, -.005], [.24, -.02], [.27, -.03], [.29, -.005]],
  pect: {u: .7, a: -.8, pts: [[.02, 0, 0], [-.04, .04, .08], [-.14, .05, .18], [-.16, .02, .17], [-.06, -.01, .03]], flap: .12},
  pelv: {u: .38, a: -1.1, pts: [[.01, 0, 0], [-.02, .02, .03], [-.06, .02, .05], [-.05, 0, .02]], flap: .1},
  dorsal2: [[.26, -.01], [.28, .04], [.31, .07], [.34, .06], [.36, .02], [.37, -.01]],
  spots: 0, stripes: 0, teeth: 1,
};
const MINNOW = {
  h:  [.04, .06, .09, .12, .14, .15, .15, .14, .12, .08, .02],
  w:  [.02, .03, .045, .06, .07, .075, .075, .07, .06, .045, .015],
  yc: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], belly: 1, ex: 1, exHead: 1, topTaper: 0,
  uM: .96, lip: -.1, mouthLen: .04, eye: [.84, .45, .05],
  back: rgb('#5E7F6E'), side: rgb('#C9D7B8'), belly2: rgb('#EEF2DD'), fin: rgb('#A9BFA0'), plate: rgb('#C9D7B8'), seam: rgb('#C9D7B8'),
  iris: rgb('#E9E3B5'), irisR: .8, pupil: .55, brow: 0, bands: 0,
  tail: [[0, .04], [-.08, .12], [-.2, .22], [-.22, .15], [-.15, .04], [-.12, 0], [-.15, -.04], [-.22, -.15], [-.2, -.22], [-.08, -.12], [0, -.04], [0, -.02], [0, 0]],
  dorsal: [[.42, -.01], [.46, .07], [.52, .1], [.58, .07], [.6, .03], [.62, -.01]],
  anal: [[.25, -.01], [.27, -.05], [.32, -.06], [.34, -.01]],
  pect: {u: .7, a: -.5, pts: [[.02, 0, 0], [-.03, .03, .05], [-.09, .03, .07], [-.08, 0, .04], [-.03, -.01, .01]], flap: .4},
  pelv: {u: .45, a: -1.2, pts: [[.01, 0, 0], [-.02, .02, .03], [-.05, .02, .05], [-.04, 0, .02]], flap: .3},
  spots: 0, stripes: 0,
};
// a Devonian armoured fish (an antiarch, like Bothriolepis): boxy armour on the front half, little jointed "arms"
const ARMOR = {
  h:  [.03, .04, .055, .07, .09, .13, .17, .19, .18, .14, .05],
  w:  [.02, .03, .04, .05, .07, .14, .19, .2, .19, .14, .05],
  yc: [0, 0, 0, 0, 0, .01, .02, .02, .015, .005, -.02], belly: .55, ex: 1, exHead: .55, topTaper: .3,
  uM: .97, lip: -.2, mouthLen: .03, eye: [.93, 1.2, .03],
  back: rgb('#6F6247'), side: rgb('#8E7D57'), belly2: rgb('#C9BB8C'), fin: rgb('#5E5440'), plate: rgb('#A8946A'), seam: rgb('#3A3226'),
  iris: rgb('#E8D27A'), irisR: .8, pupil: .5, brow: 0, bands: 0,
  tail: [[0, .03], [-.06, .07], [-.15, .12], [-.2, .08], [-.12, .02], [-.1, 0], [-.12, -.02], [-.2, -.06], [-.15, -.09], [-.06, -.05], [0, -.03], [0, -.02], [0, 0]],
  dorsal: [[.32, -.01], [.35, .05], [.4, .08], [.45, .06], [.47, .02], [.48, -.01]],
  anal: [[.2, -.01], [.22, -.02], [.25, -.03], [.27, -.01]],
  pect: {u: .72, a: -.2, pts: [[.03, 0, 0], [-.02, .02, .14], [-.1, .02, .24], [-.13, 0, .25], [-.06, -.02, .12]], flap: .2},
  pelv: {u: .45, a: -1.2, pts: [[0, 0, 0], [0, 0, .001], [0, 0, .002], [0, 0, .003]], flap: 0},
  spots: 0, stripes: 0, armorFish: 1,
};

// =====================================================================================================
//  THE FISH BUILDER. sp: species (or a mix), o: {gape 0..1, armor [5 plate pops 0..1], blades 0..1, ph (swim phase),
//  swim amplitude, bend (turn), ghost, fossil, glow:{part:k}, look}. Returns parts in the fish's local frame (length 1).
//  v3 extras: hl = lime highlight {body, head, plates:[5], neck, jaw, blades} 0..1 each; lift 0..1 = the skull tips up on the neck joint.
// =====================================================================================================
const NU_B = 28, NU_H = 14, NV = 28;
function bodyAt(sp, u, a, ex){ // point on the body surface (before swim bending)
  const h = curve(sp.h, u), w = curve(sp.w, u), yc = curve(sp.yc, u);
  const s = Math.sin(a), c = Math.cos(a), e = lerp(sp.ex, sp.exHead, clamp((u - .55)/.3));
  const sy = Math.sign(s)*Math.pow(Math.abs(s), e), cz = Math.sign(c)*Math.pow(Math.abs(c), e);
  const tt = (sp.topTaper || 0)*clamp((u - .5)/.3)*Math.max(0, s);
  return [u - .5, yc + h*sy*(s < 0 ? sp.belly : 1), w*cz*(1 - tt)];
}
function swimOff(u, o){ // sideways (z) offset of the body at u: a travelling wave stronger towards the tail, plus a bend
  const A = (o.swim ?? .06), k = 1 - u;
  return A*k*k*Math.sin((o.ph || 0) - u*5.5) + (o.bend || 0)*(u - .6)*(u - .6)*(u < .6 ? 1 : -.3);
}
function plateZone(u, a){ // which armour plate (0..4) covers this point, or -1
  const s = Math.sin(a), side = Math.cos(a);
  if (s < -.35) return -1;
  if (u > .94) return 0;                          // snout
  if (u > .8) return s > .45 ? 1 : 2;             // skull roof / cheek
  if (u > .62) return s > .3 ? 3 : (s > -.25 ? 4 : -1); // shoulder roof / flank
  return -1;
}
const SEAMS = [.62, .8, .94];
// v3: the lime highlight of the part that is changing (as in the @CapaOcultaYT shorts) and the neck joint the skull lifts on
const LIME = rgb('#C9F160'), NECK_U = .8;
function uList(a, b, n){ const L = []; for (let i = 0; i <= n; i++) L.push(lerp(a, b, i/n));
  for (const q of SEAMS) if (q > a + .01 && q < b - .01) L.push(q - .004, q + .004);
  return L.sort((x, y) => x - y); }
function buildFish(sp, o = {}){
  const gape = clamp(o.gape || 0), arm = o.armor || [0, 0, 0, 0, 0], parts = [], uM = sp.uM;
  const aL = sp.lip, aR = Math.PI - sp.lip;                  // lip line on the right (z>0) and left side
  const hingeU = uM - .03, hp = bodyAt(sp, hingeU, aL, 1), hinge = [hp[0], hp[1]];
  const jawA = gape*(.3 + .4*clamp((sp.mouthLen - .04)/.2)) + gape*.1;  // big mouths open wider
  const rotJ = (p, k) => { if (k <= 0) return p; const ang = -jawA*k, c = Math.cos(ang), s = Math.sin(ang), dx = p[0] - hinge[0], dy = p[1] - hinge[1];
    return [hinge[0] + dx*c - dy*s, hinge[1] + dx*s + dy*c, p[2]]; };
  const isLow = a => { const s = Math.sin(a); return s < Math.sin(aL) - 1e-9; };
  const bulge = (u, a) => { const z = plateZone(u, a); return z < 0 ? 0 : backOut(clamp(arm[z]))*.06*(sp.plateBulge ?? 1); };
  const liftA = Math.max(clamp(o.lift || 0), (o.liftGape || 0)*gape)*.34, pv = [NECK_U - .5, curve(sp.yc, NECK_U) + curve(sp.h, NECK_U)];   // the skull pivots on the top of the neck
  const rotL = (p, k) => { const ang = liftA*k, c = Math.cos(ang), s = Math.sin(ang), dx = p[0] - pv[0], dy = p[1] - pv[1]; return [pv[0] + dx*c - dy*s, pv[1] + dx*s + dy*c, p[2]]; };
  const P = (u, a, jawK) => { let p = bodyAt(sp, u, a);
    const b = bulge(u, a); if (b){ const s = Math.sin(a), c = Math.cos(a); p = [p[0], p[1] + s*b*curve(sp.h, u), p[2] + c*b*curve(sp.w, u)]; }
    if (jawK) p = rotJ(p, jawK); else if (liftA && !isLow(a)) p = rotL(p, clamp((u - (NECK_U - .025))/.05));
    p[2] += swimOff(u, o); return p; };
  const colAt = (u, a, i, j) => {
    const s = Math.sin(a); let c = s > .5 ? sp.back : s > -.25 ? sp.side : sp.belly2;
    if (o.fossil){ const z = plateZone(u, a); let fc = z < 0 ? rgb('#8F8373') : rgb([1, 1.06, .96, 1.03, .98][z] > 1 ? '#CFC4A8' : '#BFB498'); if (SEAMS.some(q => Math.abs(u - q) < .004) && z >= 0) fc = rgb('#4A4238'); return fc; }
    if (s > .3 && s <= .5) c = vmix(sp.back, sp.side, .5);
    if (sp.spots && s > -.1 && u < .6 && hash(i*3 + 1, j*7 + 2) > .9) c = vmix(c, sp.belly2, .08*sp.spots);
    if (sp.stripes && (i % 3 === 0) && s > -.2) c = vmix(c, sp.back, sp.stripes);
    if (sp.bands > .02 && s > -.15 && u < .62){ const bnd = Math.sin(u*62 + Math.sin(a*2)*1.2); if (bnd > .45) c = vmix(c, L3.scl(sp.back, .55), .8*sp.bands); }
    const z = plateZone(u, a), ak = z < 0 ? 0 : clamp(arm[z]);
    if (ak > 0){ let pc = vmix(L3.scl(c, [1.18, 1.3, 1.12, 1.24, 1.1][z]), sp.plate, .25); 
      if (SEAMS.some(q => Math.abs(u - q) < .004)) pc = sp.seam;
      c = vmix(c, pc, ak); }
    if (o.glow){ for (const g in o.glow){ const k = o.glow[g]; if (!k) continue;
      const hit = g === 'size' ? true : g === 'helmet' ? z >= 0 : g === 'mouth' ? (u > uM - .04 && s < .2) : false; if (hit) c = vmix(c, rgb('#9BFF5A'), .75*k); } }
    if (o.hl){ const h = o.hl; let k = h.body || 0;
      if (h.head && u > Math.min(uM - .02, NECK_U - .01) && (s > -.35 || u > uM - .02)) k = Math.max(k, h.head);
      if (h.plates && z >= 0) k = Math.max(k, h.plates[z] || 0);
      if (h.neck && Math.abs(u - NECK_U) < .028 && s > -.35) k = Math.max(k, h.neck);
      if (h.jaw && u > uM - .12 && s < Math.sin(sp.lip) + .02) k = Math.max(k, h.jaw);
      if (k > 0){ const sm = SEAMS.some(q => Math.abs(u - q) < .004) && z >= 0; c = vmix(c, sm ? L3.scl(LIME, .55) : LIME, clamp(k)); } }
    return c; };
  // rear body: tail base to the hinge; its lower half follows the jaw near the hinge (the throat stretches)
  { const UL = uList(o.u0 || 0, uM, NU_B), n = UL.length - 1, v = [], f = [], cl = [];
    for (let i = 0; i <= n; i++){ const u = UL[i]; for (let j = 0; j < NV; j++){ const a = j/NV*TAU; const k = isLow(a) ? clamp((u - (uM - .1))/.1)*clamp((u - hingeU + .1)/.1) : 0; const p = P(u, a, k*.85); v.push(p[0], p[1], p[2]); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < NV; j++){ const j2 = (j + 1) % NV; f.push([i*NV + j, (i + 1)*NV + j, (i + 1)*NV + j2, i*NV + j2]);
      cl.push(colAt((UL[i] + UL[i + 1])/2, (j + .5)/NV*TAU, i, j)); }
    parts.push({mesh: {v, f, c: cl}, part: 'body'}); }
  // upper head (arc from the right lip over the top to the left lip) and lower jaw (arc under), with the inside of the mouth
  const ring = (u, a0, a1, nv, jawK) => { const r = []; for (let j = 0; j <= nv; j++) r.push(P(u, lerp(a0, a1, j/nv), jawK)); return r; };
  const HL = uList(uM, 1, NU_H), NH = HL.length - 1;
  const mkShell = (a0, a1, nv, jawK, name) => { const v = [], f = [], cl = [], rings = [];
    for (let i = 0; i <= NH; i++){ const u = HL[i], r = ring(u, a0, a1, nv, jawK); rings.push(r); for (const p of r) v.push(p[0], p[1], p[2]); }
    const nn = nv + 1;
    for (let i = 0; i < NH; i++) for (let j = 0; j < nv; j++){ f.push([i*nn + j, (i + 1)*nn + j, (i + 1)*nn + j + 1, i*nn + j + 1]);
      cl.push(colAt((HL[i] + HL[i + 1])/2, lerp(a0, a1, (j + .5)/nv), i + 40, j)); }
    parts.push({mesh: {v, f, c: cl}, part: name}); return rings; };
  const upR = mkShell(aL, aR, 18, 0, 'head');
  const loR = mkShell(aR, TAU + aL, 12, 1, 'jaw');
  if (gape > .02 || liftA > .01){
    const mouthIn = rgb('#2E0A10'), tongue = rgb('#6B2333');
    const pal = [], flo = [];
    for (let i = 0; i <= NH; i++){ pal.push([upR[i][0], upR[i][upR[i].length - 1]]); flo.push([loR[i][loR[i].length - 1], loR[i][0]]); }
    for (let i = 0; i < NH; i++){
      const dk = .35 + .65*i/NH;   // darker towards the throat
      parts.push({mesh: L3.poly([pal[i][0], pal[i + 1][0], pal[i + 1][1], pal[i][1]]), col: L3.scl(mouthIn, .55 + .6*dk), noLine: true, noDots: true, inner: 1});
      parts.push({mesh: L3.poly([flo[i][0], flo[i + 1][0], flo[i + 1][1], flo[i][1]]), col: L3.scl(i < NH - 3 ? tongue : mouthIn, .5 + .6*dk), noLine: true, noDots: true, inner: 1}); }
    // the throat wall and the cheeks (dark), so the open mouth reads as a deep hole
    parts.push({mesh: L3.poly([pal[0][0], pal[0][1], flo[0][1], flo[0][0]]), col: rgb('#120306'), noLine: true, noDots: true, inner: 1});
    for (const side of [0, 1]){ const pts = []; const kk = Math.round(NH*.55);
      for (let i = 0; i <= kk; i++) pts.push(pal[i][side]); for (let i = kk; i >= 0; i--) pts.push(flo[i][side]);
      parts.push({mesh: L3.poly(pts), col: rgb('#3A0D13'), noLine: true, noDots: true, inner: 1}); }
    // teeth: sharks get rows of little white teeth
    if (sp.teeth){ for (const [R, dir] of [[upR, -1], [loR, 1]]) for (const side of [0, 1]) for (let i = 2; i < NH; i++){
      const a = R[i][side === 0 ? 0 : R[i].length - 1], b = R[i + 1][side === 0 ? 0 : R[i + 1].length - 1], m = [(a[0] + b[0])/2, (a[1] + b[1])/2 + dir*.018, (a[2] + b[2])/2*.92];
      parts.push({mesh: L3.poly([a, b, m]), col: rgb('#F4F1E6'), noDots: true, front: true}); } }
  }
  // Dunkleosteus' bony blades: a fang that hangs from the snout, a fang that rises from the chin, and serrated edges between
  const bl = clamp(o.blades ?? 0);
  if (bl > .01){
    let bone = o.glow && o.glow.blades ? vmix(rgb('#E9E2C6'), rgb('#9BFF5A'), .8*o.glow.blades) : o.fossil ? rgb('#D8CFB6') : rgb('#D6CCAE');
    if (o.hl && o.hl.blades) bone = vmix(bone, LIME, clamp(o.hl.blades));
    for (const side of [0, 1]){
      const up = i => upR[i][side === 0 ? 0 : upR[i].length - 1], lo = i => loR[i][side === 0 ? loR[i].length - 1 : 0];
      const zs = side === 0 ? 1 : -1, out = p => [p[0], p[1], p[2] + zs*.004];
      // upper fang near the tip
      const a1 = up(NH - 4), a2 = up(NH), tip = [lerp(a1[0], a2[0], .62), lerp(a1[1], a2[1], .5) - .06*bl, lerp(a1[2], a2[2], .5)*.9];
      parts.push({mesh: L3.poly([out(a1), out(a2), out(tip)]), col: bone, front: true, noDots: false, blade: 1});
      // lower fang rising from the chin
      const b1 = lo(NH - 4), b2 = lo(NH), tip2 = [lerp(b1[0], b2[0], .7), lerp(b1[1], b2[1], .5) + .05*bl, lerp(b1[2], b2[2], .5)*.9];
      parts.push({mesh: L3.poly([out(b1), out(b2), out(tip2)]), col: bone, front: true, blade: 1});
      // serrated shearing edges along the lips
      { const i0 = 3, i1 = NH - 4, p1 = up(i0), p2 = up(i1), q1 = lo(i0), q2 = lo(i1);  // the shearing blades: long, low, sharp
        parts.push({mesh: L3.poly([out(p1), out(p2), [lerp(p1[0], p2[0], .8), lerp(p1[1], p2[1], .8) - .022*bl, lerp(p1[2], p2[2], .8)*.95]]), col: bone, front: true, blade: 1});
        parts.push({mesh: L3.poly([out(q1), out(q2), [lerp(q1[0], q2[0], .75), lerp(q1[1], q2[1], .75) + .02*bl, lerp(q1[2], q2[2], .75)*.95]]), col: bone, front: true, blade: 1}); }
    }
  }
  if (o.headOnly) return parts.filter(p => !p.eyeX);
  // fins
  const finC = o.hl && o.hl.body ? vmix(vmix(sp.fin, sp.side, .15), L3.scl(LIME, .92), clamp(o.hl.body)) : vmix(sp.fin, sp.side, .15);
  const backY = u => curve(sp.yc, u) + curve(sp.h, u), bellyY = u => curve(sp.yc, u) - curve(sp.h, u)*sp.belly;
  const median = (pts, top) => pts.map(([u, dy]) => [u - .5, (top ? backY(u) + dy : bellyY(u) - dy), swimOff(u, o)]);
  parts.push({mesh: L3.poly(median(sp.dorsal, true)), col: finC, part: 'fin'});
  if (sp.dorsal2) parts.push({mesh: L3.poly(median(sp.dorsal2, true)), col: finC, part: 'fin'});
  parts.push({mesh: L3.poly(median(sp.anal, false)), col: finC, part: 'fin'});
  { const t0 = swimOff(0, o), tw = (o.swim ?? .06)*Math.sin((o.ph || 0) - .6)*1.6;
    parts.push({mesh: L3.poly(sp.tail.map(([dx, y]) => [-.5 + dx, curve(sp.yc, 0) + y, t0 + tw*(-dx/.3)])), col: finC, part: 'tail'}); }
  for (const pf of [sp.pect, sp.pelv]) for (const side of [1, -1]){
    const r = bodyAt(sp, pf.u, side > 0 ? pf.a : Math.PI - pf.a), fl = Math.sin((o.ph || 0)*1.3 + (side > 0 ? 0 : 1))*pf.flap;
    const pts = pf.pts.map(([al, ou, dn]) => { const oz = ou*Math.cos(fl), oy = -ou*Math.sin(fl)*.6 - dn*.5; return [r[0] + al, r[1] + oy - dn*.3, side*(Math.abs(r[2]) + oz) + swimOff(pf.u, o)]; });
    parts.push({mesh: L3.poly(pts), col: finC, part: 'fin'}); }
  // the eye: iris and pupil on the head surface, a heavy bony brow for the predator
  if (!o.fossil && !o.noEyes){ const [eu, ea, er] = sp.eye;
    for (const side of [1, -1]){
      const aa = side > 0 ? ea : Math.PI - ea, c0 = P(eu, aa, 0), c1 = P(eu + .01, aa, 0), c2 = P(eu, aa + .05*side, 0);
      const t1r = norm(L3.sub(c1, c0)), t2r = norm(L3.sub(c2, c0)), nrm = norm(L3.cross(t1r, t2r)), nO = L3.scl(nrm, Math.sign(nrm[2]) === side ? 1 : -1);
      const t1 = norm([1 - nO[0]*nO[0], -nO[0]*nO[1], -nO[0]*nO[2]]); let t2 = norm(L3.cross(nO, t1)); if (t2[1] < 0) t2 = L3.scl(t2, -1);
      const orient = pts => { const nn = L3.newell(pts); return L3.dot(nn, nO) < 0 ? pts.slice().reverse() : pts; };
      const disc = (r, ry, off, dx = 0, dy = 0, n = 16) => { const pts = []; for (let k = 0; k < n; k++){ const q = k/n*TAU;
          pts.push(L3.add(L3.add(c0, L3.scl(nO, off)), L3.add(L3.scl(t1, Math.cos(q)*r + dx), L3.scl(t2, Math.sin(q)*ry + dy)))); } return orient(pts); };
      const R = er, look = o.look || [0, 0];
      parts.push({mesh: {v: disc(R*(sp.brow ? 1.12 : 1.25), R*(sp.brow ? 1.08 : 1.2), .002).flat(), f: [[...Array(16).keys()]]}, col: vmix(sp.side, [0, 0, 0], .55), noLine: true, eye: 1, bias: .02, noDots: true});
      parts.push({mesh: {v: disc(R*sp.irisR, R*sp.irisR, .004).flat(), f: [[...Array(16).keys()]]}, col: sp.iris, noLine: true, eye: 1, bias: .03, noDots: true, hi: false, th: -2});
      const pr = R*sp.irisR*sp.pupil, pd = R*sp.irisR*(1 - sp.pupil)*.8;
      parts.push({mesh: {v: disc(pr*(sp.brow ? .62 : 1), pr, .006, look[0]*pd, look[1]*pd).flat(), f: [[...Array(16).keys()]]}, col: rgb('#07090B'), noLine: true, eye: 1, bias: .04, noDots: true, th: -2});
      parts.push({mesh: {v: disc(pr*.28, pr*.28, .007, pr*.35 + look[0]*pd, pr*.4 + look[1]*pd, 8).flat(), f: [[...Array(8).keys()]]}, col: rgb('#FFFFFF'), noLine: true, eye: 1, bias: .05, noDots: true, th: -2});
      if (sp.brow > .05){ const b = sp.brow; // a bony ridge over the eye, slanting down to the front: the angry look
        const pts = [[-1.9, .95], [-.6, 1.55], [1.1, 1.2], [2.4, -.05], [1.0, .5], [-.6, .85]].map(([x, y]) => L3.add(L3.add(c0, L3.scl(nO, .008*b)), L3.add(L3.scl(t1, x*R), L3.scl(t2, y*R*b))));
        parts.push({mesh: {v: orient(pts).flat(), f: [[0, 1, 2, 3, 4, 5]]}, col: vmix(sp.plate, sp.seam, .55), eye: 1, bias: .06, noDots: true, stroke: true}); }
    } }
  return parts;
}
// place a built fish in the world: pos, yaw (heading, 0 = facing +x), pitch, roll, size (body length in metres)
function fishObj(sp, pos, yaw, size, o = {}){
  const Mw = M.chain(M.T(pos[0], pos[1], pos[2]), M.RY(-yaw), M.RZ(o.pitch || 0), M.RX(o.roll || 0), M.S(size));
  const parts = buildFish(sp, o).map(p => ({mesh: p.mesh, M: Mw, col: p.col, noLine: p.noLine, noDots: p.noDots, bias: (p.bias || 0)*size, front: p.front, stroke: p.stroke,
    hi: false, th: p.th, emit: o.emit, emitK: o.emitK, alpha: o.alpha}));
  return {parts, line: o.line ?? 4, at: pos, lineCol: o.lineCol, zb: o.zb};
}
// the morphing fish: m = {len, armor[5], mouth, blades, dark} each 0..1. len stretches the body; dark/mouth/blades mix the species
function morphSp(m){
  const k = clamp(m.len), d = clamp(m.dark ?? m.len), mo = clamp(m.mouth);
  const sp = mixSp(GOLD, DUNK, d);
  sp.h = GOLD.h.map((v, i) => lerp(v, DUNK.h[i], clamp(k*.85 + mo*.15)));
  sp.w = GOLD.w.map((v, i) => lerp(v, DUNK.w[i], clamp(k*.7 + mo*.3)));
  sp.uM = lerp(GOLD.uM, DUNK.uM, mo); sp.mouthLen = lerp(GOLD.mouthLen, DUNK.mouthLen, mo); sp.lip = lerp(GOLD.lip, DUNK.lip, mo);
  sp.exHead = lerp(GOLD.exHead, DUNK.exHead, Math.max(mo, clamp(m.armorAll || 0)));
  sp.eye = [lerp(GOLD.eye[0], DUNK.eye[0], Math.max(mo, d*.5)), lerp(GOLD.eye[1], DUNK.eye[1], d), lerp(GOLD.eye[2], DUNK.eye[2], Math.max(d, mo))];
  sp.brow = clamp((m.armorAll || 0)*.6 + mo*.4)*(d > .3 ? 1 : 0);
  sp.irisR = lerp(GOLD.irisR, DUNK.irisR, d); sp.pupil = lerp(GOLD.pupil, DUNK.pupil, Math.max(d, mo));
  sp.tail = GOLD.tail.map((p, i) => mixAny(p, DUNK.tail[i], k)); sp.dorsal = GOLD.dorsal.map((p, i) => mixAny(p, DUNK.dorsal[i], k));
  return sp;
}
const F0 = {len: 0, armor: [0, 0, 0, 0, 0], mouth: 0, blades: 0, dark: 0};
const F1 = {len: 1, armor: [1, 1, 1, 1, 1], mouth: 1, blades: 1, dark: 1};
function morphObj(m, pos, yaw, o = {}){
  if (window.D3 && D3.OVR) o = {...o, ...D3.OVR};   // v3 sets extra options (lime highlight, skull lift) while it replays a v2 scene
  const sp = morphSp({...m, armorAll: m.armor.reduce((a, b) => a + b, 0)/5});
  const size = o.size ?? lerp(.1, 4, m.lenM ?? m.len);    // 10 cm goldfish → 4 m
  return fishObj(sp, pos, yaw, size, {...o, armor: m.armor, blades: m.blades});
}

// =====================================================================================================
//  SEA FLOOR LIFE: rocks, sponges and corals (meshes); seagrass, crinoids and ammonoids (sprites); marine snow
// =====================================================================================================
const ROCKS = new Map();
function rockMesh(seed, n = 7){ const key = seed + '|' + n; if (ROCKS.has(key)) return ROCKS.get(key);
  const m = L3.sphere(1, n, n + 3, (p, u, v) => { const k = .75 + .45*hash(Math.round(u*n)*3 + seed, Math.round(v*(n + 3))%(n + 3) + seed*7); return [p[0]*k, p[1]*k*.7, p[2]*k]; });
  ROCKS.set(key, m); return m; }
function rock(pos, r, col, seed, o = {}){ return {parts: [{mesh: rockMesh(seed), M: M.chain(M.T(pos[0], pos[1] + r*.25, pos[2]), M.RY(seed), M.S(r, r*(o.flat ?? .8), r)), col: rgb(col)}], line: o.line ?? 3, at: pos, rad: r}; }
const CYL = new Map(); const cylM = (n) => CYL.get(n) || (CYL.set(n, L3.cyl(1, .8, 1, n)), CYL.get(n));
function sponge(pos, r, h, col, seed){ // a cluster of tube sponges / horn corals
  const parts = []; const R = L3.rng(seed*13 + 5);
  for (let i = 0; i < 4; i++){ const a = R()*TAU, d = R()*r*1.4, hh = h*(.5 + R()*.7), rr = r*(.35 + R()*.3), lean = (R() - .5)*.5;
    parts.push({mesh: cylM(9), M: M.chain(M.T(pos[0] + Math.cos(a)*d, pos[1], pos[2] + Math.sin(a)*d), M.RZ(lean), M.S(rr, hh, rr)), col: rgb(col)}); }
  return {parts, line: 3, at: pos};
}
// sprites (billboards) are drawn in depth order with the meshes
function grassSprite(list, t){ return list.map(g => ({at: g.p, draw(c, C, env){
  const q0 = L3.toCam(C, g.p); if (q0[2] < 1.2) return; const fk = L3.fogK(env, q0[2]); if (fk > .97) return;
  const col = css(vmix(rgb(g.col), env.fog, fk));
  c.save(); c.fillStyle = col; c.strokeStyle = css(vmix(env.line, env.fog, fk)); c.lineWidth = 1.4;
  for (let b = 0; b < g.n; b++){ const ph = t*1.6 + g.ph + b*.7, bx = (b - g.n/2)*g.w*.6, pts = [];
    for (let s = 0; s <= 4; s++){ const k = s/4, sw = Math.sin(ph + k*1.5)*g.h*.12*k*k; pts.push(L3.proj(C, [g.p[0] + bx + sw + g.lean*k*g.h, g.p[1] + k*g.h, g.p[2] + Math.cos(ph*.7)*g.h*.05*k])); }
    if (pts.some(p => p[2] < C.near)) continue;
    const wpx = Math.max(1.5, g.w*C.F/q0[2]);
    c.beginPath(); for (let s = 0; s <= 4; s++){ const p = pts[s], k = 1 - s/4; s ? c.lineTo(p[0] + wpx*k*.5, p[1]) : c.moveTo(p[0] + wpx*.5, p[1]); }
    for (let s = 4; s >= 0; s--){ const p = pts[s], k = 1 - s/4; c.lineTo(p[0] - wpx*k*.5, p[1]); } c.closePath(); c.fill(); }
  c.restore(); }})); }
function crinoidSprite(p, h, col, t, ph = 0){ return {at: p, draw(c, C, env){
  const q0 = L3.toCam(C, p); if (q0[2] < 3) return; const fk = L3.fogK(env, q0[2]); if (fk > .97) return;
  const sw = Math.sin(t*.9 + ph)*.06*h, pts = []; for (let s = 0; s <= 6; s++){ const k = s/6; pts.push(L3.proj(C, [p[0] + sw*k*k, p[1] + k*h, p[2]])); }
  if (pts.some(q => q[2] < C.near)) return;
  const col2 = css(vmix(rgb(col), env.fog, fk)), lc = css(vmix(env.line, env.fog, fk)), sc = C.F/q0[2];
  c.save(); c.lineCap = 'round'; c.strokeStyle = lc; c.lineWidth = Math.max(2, .035*h*sc) + 3; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
  c.strokeStyle = col2; c.lineWidth = Math.max(1.5, .035*h*sc); c.stroke();
  const top = pts[6], R = .28*h*sc; // the crown: feathery arms
  for (let a = 0; a < 9; a++){ const ang = -Math.PI/2 + (a - 4)*.3 + Math.sin(t*1.3 + a + ph)*.06, ex = top[0] + Math.cos(ang)*R, ey = top[1] + Math.sin(ang)*R*1.1;
    c.strokeStyle = lc; c.lineWidth = Math.max(2, .02*h*sc) + 2.5; c.beginPath(); c.moveTo(top[0], top[1]); c.quadraticCurveTo((top[0] + ex)/2 + Math.cos(ang + 1.2)*R*.15, (top[1] + ey)/2, ex, ey); c.stroke();
    c.strokeStyle = col2; c.lineWidth = Math.max(1.5, .02*h*sc); c.stroke(); }
  c.restore(); }}; }
function ammoSprite(p, r, t, ph = 0){ return {at: p, draw(c, C, env){
  const pp = [p[0] + Math.sin(t*.4 + ph)*.3, p[1] + Math.sin(t*.7 + ph)*.15, p[2]], q = L3.proj(C, pp); if (q[2] < C.near*3) return; const fk = L3.fogK(env, q[2]); if (fk > .97) return;
  const R = r*C.F/q[2]; const sh = css(vmix(rgb('#E3C79A'), env.fog, fk)), ln = css(vmix(env.line, env.fog, fk)), st = css(vmix(rgb('#B98B5B'), env.fog, fk));
  c.save(); c.translate(q[0], q[1]); c.lineWidth = Math.max(1.5, R*.06); c.strokeStyle = ln;
  c.fillStyle = css(vmix(rgb('#C49A8A'), env.fog, fk)); for (let i = 0; i < 6; i++){ c.beginPath(); c.ellipse(-R*.9 - i*R*.12, R*.2 + (i - 2.5)*R*.12, R*.35, R*.06, -.2 + i*.08, 0, TAU); c.fill(); c.stroke(); }
  c.fillStyle = sh; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = st; c.beginPath(); for (let a = 0; a < 5*TAU; a += .2){ const rr = R*(1 - a/(5*TAU))*.95; a ? c.lineTo(Math.cos(a)*rr, Math.sin(a)*rr) : c.moveTo(rr, 0); } c.stroke();
  c.restore(); }}; }
function snow(c, C, env, t, n = 70, seed = 3, span = 8){ // marine snow: drifting specks around the camera
  const R = L3.rng(seed); c.save();
  for (let i = 0; i < n; i++){ const p = [C.e[0] + (R() - .5)*span*2, C.e[1] + ((R()*span*2 + t*.15) % (span*2)) - span, C.e[2] + (R() - .5)*span*2];
    const q = L3.proj(C, p); if (q[2] < .2 || q[2] > span*1.5) continue; const r = Math.max(1.2, .012*C.F/q[2]);
    c.globalAlpha = (1 - L3.fogK(env, q[2]))*.55; c.fillStyle = '#E8F6FF'; c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); c.fill(); }
  c.restore(); }
function bubbles(c, C, env, t, at, n = 12, spread = .3, seed = 5, t0 = -99){ // a rising column of bubbles from a world point
  const R = L3.rng(seed); c.save(); c.lineWidth = 2.5;
  for (let i = 0; i < n; i++){ const life = (t - t0 - R()*.6), k = ((t*.5 + R()) % 1); if (t0 > -99 && life < 0) continue;
    const p = [at[0] + (R() - .5)*spread + Math.sin(t*3 + i)*.02*spread*4, at[1] + k*spread*4, at[2] + (R() - .5)*spread];
    const q = L3.proj(C, p); if (q[2] < C.near*2) continue; const r = Math.max(2, (.008 + R()*.012)*spread*12*C.F/q[2]);
    c.globalAlpha = (1 - k)*(1 - L3.fogK(env, q[2]))*.9; c.strokeStyle = '#EAF8FF'; c.fillStyle = 'rgba(220,245,255,.25)';
    c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); c.fill(); c.stroke(); }
  c.restore(); }
function rays(c, t, a = .1){ // light shafts from the surface
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++){ const x = (i*340 + t*14) % 1600 - 300, w = 160 + (i*57) % 120;
    const g = c.createLinearGradient(0, 0, 0, H*.8); g.addColorStop(0, `rgba(190,235,255,${a*.7})`); g.addColorStop(1, 'rgba(190,235,255,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x, -50); c.lineTo(x + w, -50); c.lineTo(x + w + 420, H); c.lineTo(x + 380, H); c.closePath(); c.fill(); }
  c.restore(); }

// a Devonian reef around a centre point: returns objects (rocks, sponges, sprites) to render with the fish
const REEF = new Map();
function reef(ctr, R0, n, seed){
  const key = ctr.join(',') + '|' + R0 + '|' + n + '|' + seed; if (REEF.has(key)) return REEF.get(key);
  const R = L3.rng(seed), items = {rocks: [], grass: [], crin: [], amm: []};
  const rockCols = ['#7F8FB3', '#8C7FB0', '#6E9AA8', '#9A8CA8', '#7C9BB8'], spCols = ['#B06AA8', '#D07A9A', '#E39A6A', '#7D6BC0', '#5FA3A8'];
  for (let i = 0; i < n; i++){ const a = R()*TAU, kind = R();
    if (kind < .35){ const d = 7 + R()*R0, p = [ctr[0] + Math.cos(a)*d, 0, ctr[2] + Math.sin(a)*d]; items.rocks.push({p, r: .5 + R()*1.4, col: rockCols[i % 5], seed: i + seed, type: 'rock'}); continue; }
    if (kind < .45){ const d = 2.5 + R()*5, p = [ctr[0] + Math.cos(a)*d, 0, ctr[2] + Math.sin(a)*d]; items.rocks.push({p, r: .15 + R()*.2, col: rockCols[i % 5], seed: i + seed, type: 'rock'}); continue; }
    const d = R0*(.15 + R()*1.2), p = [ctr[0] + Math.cos(a)*d, 0, ctr[2] + Math.sin(a)*d];
    if (kind < .62) items.rocks.push({p: d < 6 ? [p[0]*6/d, 0, p[2]*6/d] : p, r: .12 + R()*.2, h: .5 + R()*1.2, col: spCols[i % 5], seed: i + seed, type: 'sponge'});
    else if (kind < .88) items.grass.push({p, h: .3 + R()*.6, w: .03 + R()*.03, n: 3 + Math.floor(R()*4), ph: R()*6, lean: (R() - .5)*.2, col: ['#3E7A5A', '#4E8A55', '#356E62'][i % 3]});
    else items.crin.push({p: d < 7 ? [p[0]*(7 + d)/d, 0, p[2]*(7 + d)/d] : p, h: .6 + R()*1.0, col: ['#D9A0B8', '#E8C0A0', '#C8A0D8'][i % 3], ph: R()*6}); }
  REEF.set(key, items); return items;
}
function reefObjs(items, t){ const out = [];
  for (const r of items.rocks) out.push(r.type === 'rock' ? rock(r.p, r.r, r.col, r.seed) : sponge(r.p, r.r, r.h, r.col, r.seed));
  out.push(...grassSprite(items.grass, t)); for (const cr of items.crin) out.push(crinoidSprite(cr.p, cr.h, cr.col, t, cr.ph));
  return out; }

// the standard sea frame: background rows, far ridges, caustics, floor decals, then the objects, then snow and rays
function seaFrame(c, C, t, objs, o = {}){
  const env = o.env || L3.ENV;
  objs = objs.filter(ob => !ob || !ob.rad || Math.hypot(ob.at[0] - C.e[0], ob.at[1] - C.e[1], ob.at[2] - C.e[2]) > ob.rad*1.5 + .3);   // no rock around the lens
  c.save(); L3.rollFrame(c, C);
  L3.sea(c, C, env, t, {ridges: o.ridges ?? [{R: 70, h: 14, seed: 1}, {R: 42, h: 6, seed: 4, col: '#6C8FA3'}], center: o.center || [0, 0, 0]});
  if (o.caustics !== false) L3.caustics(c, C, env, t, {center: o.cc || C.e, cell: o.cell || .9, n: o.cn || 22, a: o.ca ?? .3});
  if (o.decals) o.decals(c, C, env);
  L3.render(c, objs, C, env);
  if (o.after) o.after(c, C, env);
  if (o.snow !== false) snow(c, C, env, t, 70, 3, o.snowSpan || 8);
  c.restore();
  if (o.rays !== false) rays(c, t, o.rayA ?? .07);
}

// ---------- the green ghost of the final form, rendered into its own layer so it is evenly see-through
let GL = null;
function ghostLayer(c){ if (!GL || GL.width !== c.canvas.width){ GL = document.createElement('canvas'); GL.width = c.canvas.width; GL.height = c.canvas.height; } return GL; }
const GENV = {...L3.ENV, fog: rgb('#7CFF4A'), fogD: 1e9, fogMax: 0, shadowK: .78, shadowTint: rgb('#3FAF2A'), dotA: .1, line: rgb('#D8FF9A')};
function ghost(c, C, objFn, a){ if (a <= 0) return; const L = ghostLayer(c), g = L.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, L.width, L.height); g.save(); L3.rollFrame(g, C);
  const ob = objFn(); ob.parts.forEach(p => { p.col = rgb('#8DFF52'); p.emit = null; p.mono = true; }); ob.parts = ob.parts.filter(p => !p.noLine || true);
  L3.render(g, [ob], C, GENV); g.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a*.55; c.drawImage(L, 0, 0); c.restore(); }

// expose the builders for scenes and tests
window.D3 = {GOLD, DUNK, SHARK, MINNOW, ARMOR, F0, F1, buildFish, fishObj, morphSp, morphObj, mixSp, rock, sponge, reef, reefObjs, grassSprite, crinoidSprite, ammoSprite,
  snow, bubbles, rays, seaFrame, ghost, ease, easeOut, easeIn, backOut, tin, popIn, bump, curve, LIME, NECK_U, OVR: null};

})();
