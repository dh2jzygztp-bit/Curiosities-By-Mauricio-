// terror3d-art.js: toon-3D models for "parakeet → terror bird" (low3d.js). A bird that changes part by part (size, legs and wings,
// head and beak, skull, kicking legs), each part orange while it changes and then in the terror bird's own colours; prehistoric
// South American animals (Thylacosmilus, glyptodont, Macrauchenia); the pampas. Scenes: terror3d-scenes.js.
(function(){
'use strict';
const {M, rgb, vmix, clamp, lerp, norm, hash} = L3;
const TAU = Math.PI*2, DEG = Math.PI/180;
const ease = k => (k = clamp(k), k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2);
const ORANGE = rgb('#FF8A1F');

// ---------------------------------------------------------------- a tube along a path in the x–y plane (the bird is symmetric in z)
// pts: [[x, y, z]...], rad: [[ry, rz]...]; v = 0 is the top (dorsal) side, v = .5 the belly. colFn(u, v, i) -> rgb per face.
function tube(pts, rad, nv, colFn, o = {}){
  const n = pts.length - 1;
  const m = L3.loft(n, nv, (u, v) => { const i = Math.round(u*n), p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const nx = -ty, ny = tx, ca = Math.cos(v*TAU), sa = Math.sin(v*TAU), [ry, rz] = rad[i];
    return [p[0] + nx*ca*ry, p[1] + ny*ca*ry, p[2] + sa*rz]; });
  if (colFn) m.c = m.fu.map(([u, v], i) => colFn(u, v, i));
  if (o.col) m.col = o.col;
  return m;
}
const smooth = (a, b, x) => { const k = clamp((x - a)/(b - a)); return k*k*(3 - 2*k); };
// feather noise: a small per-face brightness change, so big flat areas read as plumage
const fz = (c, i, amt = .07, seed = 1) => { const k = 1 + (hash(i, seed) - .5)*2*amt; return [c[0]*k, c[1]*k, c[2]*k]; };
const P = s => rgb(s);

// ---------------------------------------------------------------- colours: parakeet (orange-fronted parakeet) and terror bird
const CP = {back: P('#4F9C3B'), belly: P('#B2CC4C'), crown: P('#5D8DC4'), front: P('#F2872A'), ring: P('#F2D25A'), beak: P('#E6D8C2'), beakD: P('#C9B79C'),
  flight: P('#2E61AE'), wing: P('#55A23E'), tail: P('#3F8B5E'), leg: P('#A69690'), claw: P('#6B5E58'), eye: P('#2A2018')};
const CT = {back: P('#5A4636'), belly: P('#A39582'), neck: P('#D3C6AA'), neckB: P('#8C7A62'), head: P('#4E4139'), cheek: P('#7E6C5C'), beak: P('#3E3F46'), beakT: P('#7B7A80'),
  wing: P('#6A5240'), wingT: P('#3B2D24'), tail: P('#4A382C'), thigh: P('#5E4A3A'), leg: P('#8D826A'), legD: P('#5E5646'), claw: P('#2A2420'), eye: P('#D99A2C'), brow: P('#3A302A')};

// ---------------------------------------------------------------- the shape of the bird: parakeet (P0) and terror bird (P1), in parakeet units
const P0 = {legH: .2, bodyL: .5, bodyR: .17, bodyRz: .15, tilt: 48, neckL: .07, neckR: .1, neckA: 10, headR: .12, headL: .17, beakL: .09, beakD: .085, beakW: .06, hook: 1,
  wingL: .46, wingW: .11, tailL: .5, tailW: .06, tailA: 18, thighR: .05, shankR: .022, toeL: .07, clawL: .022, brow: 0};
const P1 = {legH: .56, bodyL: .52, bodyR: .17, bodyRz: .15, tilt: 14, neckL: .3, neckR: .1, neckA: 32, headR: .12, headL: .27, beakL: .27, beakD: .19, beakW: .07, hook: .45,
  wingL: .16, wingW: .065, tailL: .26, tailW: .09, tailA: 8, thighR: .12, shankR: .036, toeL: .13, clawL: .06, brow: 1};
// which change moves which measurement: g = growth (fix 1), legs = wings and legs (fix 2), head = head and beak (fix 3), kick = the legs as weapons (fix 5)
const OWN = {bodyL: 'g', bodyR: 'g', bodyRz: 'g', tailL: 'g', tailW: 'g', tailA: 'g', tilt: 'legs', legH: 'legs', wingL: 'wings', wingW: 'wings', shankR: 'legs', toeL: 'legs',
  neckL: 'head', neckR: 'head', neckA: 'head', headR: 'head', headL: 'head', beakL: 'head', beakD: 'head', beakW: 'head', hook: 'head', brow: 'skull', thighR: 'kick', clawL: 'kick'};
const KICK2 = {shankR: .45, toeL: .4};   // the kick finishes some of the leg's growth
function shapeOf(st){ const o = {};
  for (const k in P0){ let w = st[OWN[k]] || 0; if (KICK2[k] != null) w = (1 - KICK2[k])*w + KICK2[k]*(st.kick || 0); o[k] = lerp(P0[k], P1[k], ease(w)); }
  return o; }
// the bird's size in metres for growth g: 13 cm (parakeet) → 2.1 m, then the longer legs and neck add the rest (about 2.5 m in the end)
const H0 = (() => { const g = geom(P0); return g.top; })();
const sizeOf = g => lerp(.13, 2.1, ease(g));
const sizeK = st => lerp(1, .74, ease(st.legs || 0))*lerp(1, .95, ease(st.head || 0));   // keeps the final bird about 2.4 m tall

// ---------------------------------------------------------------- skeleton points of the side view (unscaled)
function geom(p, pose = {}){
  const t = p.tilt*DEG, dB = [Math.cos(t), Math.sin(t)], dors = [-Math.sin(t), Math.cos(t)];
  const hip = [0, p.legH], C = [hip[0] + dors[0]*p.bodyR*.25 + dB[0]*p.bodyL*.05, hip[1] + p.bodyR*.55];
  const NB = [C[0] + dB[0]*p.bodyL*.4 + dors[0]*p.bodyR*.25, C[1] + dB[1]*p.bodyL*.4 + dors[1]*p.bodyR*.25];
  const na = (p.neckA + (pose.neck || 0))*DEG, dN = [Math.sin(na), Math.cos(na)];
  const NE = [NB[0] + dN[0]*p.neckL, NB[1] + dN[1]*p.neckL];
  const HC = [NE[0] + dN[0]*p.headR*.35 + p.headL*.12, NE[1] + dN[1]*p.headR*.35];
  return {t, dB, dors, hip, C, NB, NE, HC, dN, top: HC[1] + p.headR};
}

// ---------------------------------------------------------------- the bird
// st: {g, legs, head, skull, kick} shape progress 0..1, cg/cl/ch/cs/ck colour progress (default = the shape's), hl: {body, legs, head, skull, kick} orange 0..1
// pose: {ph (walk phase), stride, neck (deg), pitch (head, deg; + = down), gape 0..1, swingZ (head sideways, m), look}
function birdObj(st, pos, yaw, pose = {}, o = {}){
  const p = shapeOf(st), G = geom(p, pose), S = sizeOf(st.g || 0)/H0*sizeK(st);
  const cg = st.cg ?? st.g ?? 0, cl = st.cl ?? st.legs ?? 0, cw = st.cw ?? st.wings ?? cl, ch = st.ch ?? st.head ?? 0, cs = st.cs ?? st.skull ?? 0, ck = st.ck ?? st.kick ?? 0, hl = st.hl || {};
  const parts = [], nvB = o.lo ? 10 : 16, line = o.line ?? 3.5;
  const base = M.chain(M.T(pos[0], pos[1], pos[2]), M.RY(-yaw), M.S(S));
  const add = (mesh, col, k = 'body', extra = {}) => { parts.push({mesh, M: extra.M || base, col, emit: ORANGE, emitK: .82*(hl[k] || 0), ...extra}); };
  // ---- body
  { const n = 14, pts = [], rad = []; for (let i = 0; i <= n; i++){ const u = i/n, x = (u - .5)*p.bodyL, pr = Math.pow(Math.sin(Math.PI*clamp(u*.96 + .02)), .62);
      const bulge = 1 + .12*Math.sin(Math.PI*u)*(1 - cl);   // the round parakeet chest
      pts.push([G.C[0] + G.dB[0]*x, G.C[1] + G.dB[1]*x, 0]); rad.push([p.bodyR*pr*bulge, p.bodyRz*pr*bulge]); }
    add(tube(pts, rad, nvB, (u, v, i) => { const bel = smooth(.25, .5, Math.abs(v - .5) < .25 ? .5 - Math.abs(v - .5) + .25 : 0);
      const a = vmix(CP.back, CP.belly, smooth(.32, .5, 1 - Math.abs(v - .5)*2 + .0)*0 + bel), b = vmix(CT.back, CT.belly, bel*.8);
      return fz(vmix(a, b, cg), i, .06, 3); }), CP.back, 'body'); }
  // ---- tail
  { const ta = (p.tailA + 180)*DEG + G.t, d = [Math.cos(ta), Math.sin(ta)], T0 = [G.C[0] - G.dB[0]*p.bodyL*.42, G.C[1] - G.dB[1]*p.bodyL*.42], n = 6, pts = [], rad = [];
    for (let i = 0; i <= n; i++){ const u = i/n; pts.push([T0[0] + d[0]*p.tailL*u, T0[1] + d[1]*p.tailL*u, 0]); rad.push([p.tailW*.35*(1 - u*.5)*(u < 1 ? 1 : .2), p.tailW*(1 - u*.55)*(u < 1 ? 1 : .2)]); }
    add(tube(pts, rad, 8, (u, v, i) => fz(vmix(vmix(CP.tail, CP.flight, u*.6), vmix(CT.tail, CT.wingT, u*.5), cg), i, .08, 5)), CP.tail, 'body'); }
  // ---- wings (folded on the sides)
  for (const sd of [-1, 1]){ const n = 6, pts = [], rad = [], S0 = [G.NB[0] - G.dB[0]*p.bodyL*.1 + G.dors[0]*p.bodyR*.05, G.NB[1] - G.dB[1]*p.bodyL*.1 + G.dors[1]*p.bodyR*.05];
    const flap = (pose.flap || 0)*Math.sin((pose.fph || 0)), z0 = sd*p.bodyRz*.8;
    for (let i = 0; i <= n; i++){ const u = i/n, x = -p.wingL*u; pts.push([S0[0] + G.dB[0]*x + G.dors[0]*p.wingW*(.2 - .1*u), S0[1] + G.dB[1]*x + G.dors[1]*p.wingW*(.2 - .1*u), z0 + sd*(.01 + flap*p.wingL*.9*u)]);
      rad.push([p.wingW*Math.pow(Math.sin(Math.PI*clamp(u*.92 + .06)), .5)*(u < 1 ? 1 : .2), p.wingW*.12]); }
    add(tube(pts, rad, 8, (u, v, i) => fz(vmix(vmix(CP.wing, CP.flight, smooth(.35, .7, u)), vmix(CT.wing, CT.wingT, smooth(.5, 1, u)), cw), i, .09, 7 + sd)), CP.wing, 'legs'); }
  // ---- neck
  { const n = 6, pts = [], rad = []; for (let i = 0; i <= n; i++){ const u = i/n, bend = Math.sin(Math.PI*u)*p.neckL*.12*ch;
      pts.push([lerp(G.NB[0], G.NE[0], u) - bend*G.dN[1], lerp(G.NB[1], G.NE[1], u) + bend*G.dN[0], 0]); rad.push([p.neckR*lerp(1.35, 1, u), p.neckR*lerp(1.25, .95, u)]); }
    add(tube(pts, rad, nvB, (u, v, i) => fz(vmix(vmix(CP.back, CP.belly, smooth(.3, .5, 1 - Math.abs(v - .5)*2)*.7), vmix(CT.neckB, CT.neck, smooth(.15, .45, 1 - Math.abs(v - .5)*2)), ch), i, .05, 9)), CP.back, 'head'); }
  // ---- head (cranium + upper beak, with the pitch and a sideways swing)
  const pitch = (pose.pitch || 0)*DEG, sw = pose.swingZ || 0, HC = [G.HC[0], G.HC[1], 0];
  const HM = M.chain(base, M.T(HC[0], HC[1], sw), M.RY(-(pose.yawH || 0)*DEG), M.RZ(-pitch), M.T(-HC[0], -HC[1], 0));
  { const n = 8, pts = [], rad = [], hl0 = p.headL; for (let i = 0; i <= n; i++){ const u = i/n, x = (u - .55)*hl0, r = p.headR*Math.sqrt(clamp(1 - Math.pow((u - .55)/.58, 2)))*(u > .8 ? lerp(1, .9, (u - .8)/.2) : 1);
      pts.push([HC[0] + x, HC[1] + p.headR*.05*u, 0]); rad.push([Math.max(r, u === n ? .0 : r), r*lerp(.95, .78, cs*.5 + ch*.4)]); }
    add(tube(pts, rad, nvB, (u, v, i) => { const top = smooth(.25, 0, Math.min(v, 1 - v)), side = smooth(.15, .3, Math.abs(Math.abs(v - .5) - .25) < .1 ? 1 : 0);
      let a = vmix(CP.back, CP.crown, top*smooth(.35, .6, u)); a = vmix(a, CP.front, top*smooth(.8, .95, u)); if (u > .8 && Math.min(v, 1 - v) < .32) a = vmix(a, CP.front, .85);
      let b = vmix(CT.head, CT.cheek, smooth(.3, .55, Math.abs(v - .5) < .3 ? 1 - Math.abs(v - .5) : 0)*.6); b = vmix(b, CT.brow, top*cs*.6);
      return fz(vmix(a, b, Math.max(ch*.85, cs)), i, .05, 11); }), CP.back, 'head', {M: HM}); }
  // upper beak: a curved, laterally flattened cone from the front of the head; parrot = short and hooked, terror bird = long, deep and hooked at the tip
  const BF = [HC[0] + p.headL*.34, HC[1] - p.headR*.12];
  { const n = 10, pts = [], rad = []; for (let i = 0; i <= n; i++){ const u = i/n, x = p.beakL*u, dy = -p.beakD*(.08 + p.hook*1.05*Math.pow(u, 2.2)) - p.beakD*.25*u*(1 - p.hook) - p.beakD*.55*smooth(.78, 1, u)*(1 - p.hook)*ch;
      const ry = p.beakD*.5*Math.pow(1 - u, .75)*(1 + .15*Math.sin(Math.PI*u)) + .004, rz = p.beakW*.5*Math.pow(1 - u, .55) + .002;
      pts.push([BF[0] + x - p.hook*p.beakL*.25*Math.pow(u, 3), BF[1] + dy + p.beakD*.12, 0]); rad.push([ry, rz]); }
    add(tube(pts, rad, nvB, (u, v, i) => fz(vmix(vmix(CP.beak, CP.beakD, u*.4), vmix(CT.beak, CT.beakT, smooth(.75, 1, u)*.7), ch), i, .03, 13)), CP.beak, 'head', {M: HM}); }
  // lower beak (opens with gape)
  { const g = (pose.gape || 0)*(22 + 8*ch)*DEG, J0 = [BF[0] - p.beakL*.05, BF[1] - p.beakD*.38], n = 6, pts = [], rad = [];
    for (let i = 0; i <= n; i++){ const u = i/n, x = p.beakL*.62*u; pts.push([J0[0] + x*Math.cos(g), J0[1] - x*Math.sin(g) - p.beakD*.05*u, 0]); rad.push([p.beakD*.2*(1 - u*.8) + .003, p.beakW*.42*(1 - u*.6) + .002]); }
    add(tube(pts, rad, 8, (u, v, i) => vmix(CP.beakD, CT.beak, ch)), CP.beakD, 'head', {M: HM}); }
  // eyes, the parakeet's yellow ring, the terror bird's brow ridge
  for (const sd of [-1, 1]){ const E = [HC[0] + p.headL*.18, HC[1] + p.headR*.22, sd*p.headR*.74*lerp(.95, .82, ch)], er = p.headR*lerp(.2, .16, ch);
    const ring = L3.sphere(er*1.45, 5, 8); ring.col = vmix(CP.ring, CT.head, ch);
    parts.push({mesh: ring, M: M.chain(HM, M.T(E[0], E[1], E[2] - sd*er*.35), M.S(1, 1, .55)), col: ring.col, noLine: true, emit: ORANGE, emitK: .82*(hl.head || 0)});
    const eye = L3.sphere(er, 5, 8); const ec = vmix(CP.eye, CT.eye, cs);
    parts.push({mesh: eye, M: M.chain(HM, M.T(E[0], E[1], E[2])), col: ec, noLine: true, hi: true});
    const pu = L3.sphere(er*.52, 4, 6); parts.push({mesh: pu, M: M.chain(HM, M.T(E[0] + er*.35*(pose.look ? pose.look[0] : .4), E[1] + er*.25, E[2] + sd*er*.5)), col: P('#0E0A08'), noLine: true});
    const gl = L3.sphere(er*.22, 3, 5); parts.push({mesh: gl, M: M.chain(HM, M.T(E[0] + er*.25, E[1] + er*.55, E[2] + sd*er*.75)), col: P('#FFFFFF'), noLine: true, noDots: true, th: -2});
    if (p.brow > .02){ const b = L3.box(p.headR*.7, p.headR*.09*p.brow, p.headR*.22); b.col = CT.brow;
      parts.push({mesh: b, M: M.chain(HM, M.T(E[0] + er*.2, E[1] + er*1.05, E[2] - sd*er*.1), M.RZ(-.25)), col: CT.brow, emit: ORANGE, emitK: .82*(hl.skull || 0), lineMul: .7}); } }
  // ---- legs: thigh (feathered), shank (scaly), toes and claws; walking with phase ph
  for (const sd of [-1, 1]){ const ph = (pose.ph || 0) + (sd > 0 ? Math.PI : 0), str = (pose.stride ?? 0)*p.legH, lift = Math.max(0, Math.sin(ph))*str*.55;
    const z = sd*p.bodyRz*.55, Hp = [G.hip[0], G.hip[1], z], F = [G.hip[0] + Math.cos(ph)*str + p.legH*.06, lift, z + sd*p.legH*.03];
    const K = [lerp(Hp[0], F[0], .45) - p.legH*.22, lerp(Hp[1], F[1], .52), z];   // the ankle joint (bends backwards)
    const Hq = [Hp[0] + p.thighR*.3, Hp[1] + p.thighR*.9, z*.8];
    const thigh = tube([Hq, [lerp(Hq[0], K[0], .45), lerp(Hq[1], K[1], .45), z], [lerp(Hq[0], K[0], .8), lerp(Hq[1], K[1], .8), z], K], [[p.thighR*1.1, p.thighR], [p.thighR*.95, p.thighR*.85], [p.thighR*.55, p.thighR*.5], [p.shankR*1.3, p.shankR*1.3]], 10,
      (u, v, i) => fz(vmix(CP.back, vmix(CT.thigh, P('#C2402A'), 0), Math.max(cl, ck)), i, .06, 17 + sd));
    add(thigh, CP.back, ck > cl ? 'kick' : 'legs');
    const shank = tube([K, [lerp(K[0], F[0], .5), lerp(K[1], F[1], .5), z], F], [[p.shankR*1.1, p.shankR*1.1], [p.shankR*.85, p.shankR*.85], [p.shankR*.95, p.shankR*.95]], 9, (u, v, i) => vmix(vmix(CP.leg, CT.leg, cl), CT.legD, ck*.6*smooth(0, 1, u)));
    add(shank, CP.leg, ck > 0 && (hl.kick || 0) > 0 ? 'kick' : 'legs');
    for (const [ang, L] of [[-28, .85], [0, 1], [28, .85], [180, .45]]){ const a = ang*DEG, d = [Math.cos(a), 0, Math.sin(a)*sd], tl = p.toeL*L, T = [F[0] + d[0]*tl, F[1] + .002, F[2] + d[2]*tl];
      add(tube([F, T], [[p.shankR*.7, p.shankR*.6], [p.shankR*.45, p.shankR*.4]], 6, () => vmix(vmix(CP.leg, CT.leg, cl), CT.legD, ck*.6)), CP.leg, 'kick');
      const cl2 = p.clawL*(ang === -28*sd || ang === 0 ? 1.25 : 1), cw = L3.cyl(p.shankR*.42, .001, cl2, 5); cw.col = vmix(CP.claw, CT.claw, ck);
      parts.push({mesh: cw, M: M.chain(base, M.T(T[0], T[1], T[2]), M.RY(-a*sd*0 - Math.atan2(d[2], d[0])), M.RZ(-Math.PI/2 - .55)), col: cw.col, emit: ORANGE, emitK: .82*(hl.kick || 0), lineMul: .7}); } }
  return {parts, line, at: [pos[0], pos[1] + S*G.C[1], pos[2]], S, G, p};
}
// world points of the bird (for overlays): head centre, beak tip, foot, hip
function birdPts(st, pos, yaw, pose = {}){
  const p = shapeOf(st), G = geom(p, pose), S = sizeOf(st.g || 0)/H0*sizeK(st), c = Math.cos(yaw), s = Math.sin(yaw);
  const W = (x, y, z = 0) => [pos[0] + (x*c - z*s)*S, pos[1] + y*S, pos[2] + (x*s + z*c)*S];
  const pitch = (pose.pitch || 0)*DEG, tipL = [G.HC[0] + p.headL*.42 + p.beakL*(1 - p.hook*.25), G.HC[1] - p.beakD*(.08 + p.hook*1.05)];
  const rx = tipL[0] - G.HC[0], ry = tipL[1] - G.HC[1], tip = [G.HC[0] + rx*Math.cos(pitch) + ry*Math.sin(pitch), G.HC[1] - rx*Math.sin(pitch) + ry*Math.cos(pitch)];
  return {head: W(G.HC[0], G.HC[1], pose.swingZ || 0), tip: W(tip[0], tip[1], pose.swingZ || 0), hip: W(G.hip[0], G.hip[1]), foot: W(G.hip[0] + p.legH*.06, 0),
    top: W(G.HC[0], G.top), back: W(G.C[0] - G.dB[0]*p.bodyL*.5, G.C[1]), front: W(G.HC[0] + p.headL*.42 + p.beakL, G.HC[1]), S, G, p, size: (G.top)*S}; }

// the states along the video: F(n) = n fixes done
const STATE = n => ({g: +(n >= 1), wings: +(n >= 2), legs: +(n >= 2), head: +(n >= 3), skull: +(n >= 4), kick: +(n >= 5)});

// ---------------------------------------------------------------- four-legged animals of its world (one builder, different measures and colours)
// q: {L, R, legH, legR, neckL, neckA, headL, headR, tailL, col, belly, ...}
function quadObj(q, pos, yaw, pose = {}, o = {}){
  const parts = [], base = M.chain(M.T(pos[0], pos[1], pos[2]), M.RY(-yaw)), line = o.line ?? 3, nv = 12;
  const col = rgb(q.col), bel = rgb(q.belly || q.col), dk = rgb(q.dark || q.col);
  const add = (mesh, c, ex = {}) => parts.push({mesh, M: ex.M || base, col: c, ...ex});
  const by = q.legH + q.R*.7, rear = pose.rear || 0;   // rear: lifts the front (Macrauchenia kicking/rearing)
  const BM = M.chain(base, M.T(-q.L*.45, by, 0), M.RZ(rear*.6), M.T(q.L*.45, -by, 0));
  { const n = 10, pts = [], rad = []; for (let i = 0; i <= n; i++){ const u = i/n, x = (u - .5)*q.L, pr = Math.pow(Math.sin(Math.PI*clamp(u*.94 + .03)), .55);
      pts.push([x, by + (q.hump || 0)*Math.sin(Math.PI*u)*q.R*.4, 0]); rad.push([q.R*pr*(q.shell ? 1.25 : 1), q.R*pr*.86*(q.shell ? 1.15 : 1)]); }
    add(tube(pts, rad, nv, (u, v, i) => { const s = smooth(.2, .45, 1 - Math.abs(v - .5)*2); let c0 = vmix(col, bel, s);
      if (q.stripes && Math.sin(u*40) > .55 && s < .5) c0 = vmix(c0, dk, .55);
      if (q.shell){ const hx = Math.floor(u*16 + (Math.floor(v*24) % 2)*.5), hy = Math.floor(v*24); c0 = (hx + hy) % 3 === 0 ? vmix(col, dk, .45) : vmix(col, P('#E1CFA6'), .15*(hash(hx, hy) - .2)); if (s > .55) c0 = bel; }
      return fz(c0, i, .06, q.seed || 1); }), col, {M: BM}); }
  // neck + head
  { const na = (q.neckA + (pose.neck || 0))*DEG, N0 = [q.L*.42, by + q.R*.3], d = [Math.cos(na), Math.sin(na)], N1 = [N0[0] + d[0]*q.neckL, N0[1] + d[1]*q.neckL];
    add(tube([[N0[0], N0[1], 0], [lerp(N0[0], N1[0], .5), lerp(N0[1], N1[1], .5), 0], [N1[0], N1[1], 0]], [[q.R*.55, q.R*.5], [q.neckR || q.R*.4, (q.neckR || q.R*.4)*.9], [q.headR*.8, q.headR*.75]], nv,
      (u, v, i) => fz(vmix(col, bel, smooth(.2, .5, 1 - Math.abs(v - .5)*2)), i, .05, 3)), col, {M: BM});
    const ha = (q.headA ?? -20)*DEG + (pose.headP || 0)*DEG, hd = [Math.cos(ha), Math.sin(ha)], n = 7, pts = [], rad = [];
    for (let i = 0; i <= n; i++){ const u = i/n, x = q.headL*u; pts.push([N1[0] + hd[0]*x, N1[1] + hd[1]*x, 0]); const r = q.headR*(u < .4 ? Math.sqrt(clamp(1 - Math.pow((.4 - u)/.45, 2))) : lerp(1, q.snout ?? .55, (u - .4)/.6));
      rad.push([i === n ? r*.4 : r, (i === n ? r*.4 : r)*.82]); }
    add(tube(pts, rad, nv, (u, v, i) => fz(vmix(col, bel, smooth(.25, .5, 1 - Math.abs(v - .5)*2)*.6), i, .05, 4)), col, {M: BM});
    const HP = (u, dy = 0, dz = 0) => [N1[0] + hd[0]*q.headL*u - hd[1]*dy, N1[1] + hd[1]*q.headL*u + hd[0]*dy, dz];
    for (const sd of [-1, 1]){ const e = L3.sphere(q.headR*.16, 4, 6), E = HP(.35, q.headR*.45, sd*q.headR*.72);
      add(e, P('#1A120C'), {M: M.chain(BM, M.T(E[0], E[1], E[2])), noLine: true});
      if (q.ears){ const ear = L3.cyl(q.headR*.25, .002, q.headR*.55, 5), Ep = HP(.12, q.headR*.8, sd*q.headR*.5); add(ear, col, {M: M.chain(BM, M.T(Ep[0], Ep[1], Ep[2]), M.RX(sd*.3)), lineMul: .7}); }
      if (q.sabers){ const sb = L3.cyl(q.headR*.11, .002, q.sabers, 6), Sp = HP(.78, -q.headR*.35, sd*q.headR*.28); add(sb, P('#F4EFE2'), {M: M.chain(BM, M.T(Sp[0], Sp[1], Sp[2]), M.RZ(Math.PI + .25 + (pose.headP || 0)*DEG*.5)), lineMul: .7}); } }
    if (q.trunk){ const T0 = HP(1, 0, 0); add(tube([T0, [T0[0] + hd[0]*q.trunk*.6, T0[1] + hd[1]*q.trunk*.6 - q.trunk*.2, 0], [T0[0] + hd[0]*q.trunk*.8, T0[1] - q.trunk*.75, 0]], [[q.headR*.35, q.headR*.32], [q.headR*.25, q.headR*.22], [q.headR*.14, q.headR*.12]], 7, () => vmix(col, dk, .2)), col, {M: BM}); }
    if (q.cap){ const cp = L3.sphere(q.headR*1.05, 5, 8, (pp) => [pp[0], Math.max(pp[1], -q.headR*.05), pp[2]]); add(cp, dk, {M: M.chain(BM, M.T(HP(.3)[0], HP(.3)[1] + q.headR*.1, 0))}); }
  }
  // tail
  { const T0 = [-q.L*.48, by + q.R*.2], n = 5, pts = [], rad = []; for (let i = 0; i <= n; i++){ const u = i/n; pts.push([T0[0] - q.tailL*u, T0[1] - q.tailL*.5*u*u + Math.sin((pose.tph || 0) + u*2)*q.tailL*.08*u, 0]);
      rad.push([q.tailR*(1 - u*.6)*(q.club && u > .8 ? 1.9 : 1), q.tailR*(1 - u*.6)*(q.club && u > .8 ? 1.9 : 1)]); }
    add(tube(pts, rad, 8, (u, v, i) => q.club ? ((i >> 3) % 2 ? dk : col) : fz(col, i, .05, 6)), col, {M: BM}); }
  // legs
  for (const [lx, sd, fr] of [[q.L*.33, -1, 1], [q.L*.33, 1, 1], [-q.L*.33, -1, 0], [-q.L*.33, 1, 0]]){
    const ph = (pose.ph || 0) + (sd > 0 ? Math.PI : 0) + (fr ? Math.PI*.5 : 0), st = (pose.stride || 0)*q.legH, z = sd*q.R*.55;
    const up = fr && rear > 0 ? rear*q.legH*.7 : 0, kick = fr ? (pose.kick || 0)*Math.max(0, Math.sin(ph))*q.legH*.5 : 0;
    const A = [lx, by - q.R*.3, z], F = [lx + Math.cos(ph)*st + up*.3, Math.max(0, Math.sin(ph))*st*.35 + up + kick, z], Kn = [lerp(A[0], F[0], .5) + (fr ? 1 : -1)*q.legR*.6, lerp(A[1], F[1], .5), z];
    const LM = fr ? BM : base;
    add(tube([A, Kn, F], [[q.legR*1.5, q.legR*1.3], [q.legR, q.legR], [q.legR*.85, q.legR*.85]], 7, (u, v, i) => fz(vmix(col, dk, u*.5), i, .05, 8)), col, {M: LM}); }
  return {parts, line, at: [pos[0], pos[1] + by, pos[2]]};
}
const THYLA = {L: 1.25, R: .26, legH: .5, legR: .075, neckL: .25, neckA: 25, headL: .34, headR: .15, headA: -15, snout: .7, tailL: .55, tailR: .06, col: '#B08A5C', belly: '#E3CFA8', dark: '#5E4630', stripes: true, ears: true, sabers: .2, seed: 2};
const GLYPTO = {L: 2.0, R: .62, legH: .3, legR: .14, neckL: .12, neckA: 0, headL: .32, headR: .2, headA: -25, snout: .7, tailL: .8, tailR: .12, col: '#8A6E4C', belly: '#5C4A36', dark: '#5A4632', shell: true, cap: true, club: true, seed: 5};
const MACRA = {L: 1.5, R: .32, legH: 1.0, legR: .07, neckL: .85, neckA: 62, neckR: .12, headL: .36, headR: .12, headA: -35, snout: .6, tailL: .35, tailR: .05, col: '#A0785A', belly: '#D9C1A0', dark: '#6A4E38', trunk: .2, ears: true, seed: 7};
const RODENT = {L: .42, R: .12, legH: .1, legR: .03, neckL: .06, neckA: 20, headL: .15, headR: .07, headA: -10, snout: .5, tailL: .05, tailR: .02, col: '#8C6A4A', belly: '#CDB089', dark: '#5A4430', ears: true, seed: 9};

// ---------------------------------------------------------------- the pampas: environment, grass, trees, rocks, mountains
const ENV_PAMPA = {...L3.ENV, light: norm([.45, .9, .35]), th: .1, shadowK: .62, shadowTint: rgb('#3A3550'), dotA: .1,
  fog: rgb('#D9D2B8'), fogD: 55, fogMax: .8, deep: rgb('#4F8FD0'), up: rgb('#EADCB8'), surf: rgb('#FFFFFF'),
  sand: rgb('#9AA552'), sandFar: rgb('#C2B26E'), groundY: 0, surfY: null, line: rgb('#2A1E14')};
const ENV_DUSK = {...ENV_PAMPA, fog: rgb('#E0A878'), deep: rgb('#3B4A8A'), up: rgb('#F2B27A'), sand: rgb('#8C8A48'), sandFar: rgb('#B89060'), shadowTint: rgb('#3A2848')};
// a grass tuft: 2D blades at a world point (sorted with the 3D objects)
function tuft(p, h, seed, t, o = {}){ return {at: p, draw: (c, C, env) => {
  const q = L3.toCam(C, p); if (q[2] < .15) return; const s = C.F/q[2], b = L3.projC(C, q), R = L3.rng(seed), fk = L3.fogK(env, q[2]);
  if (b[0] < -300 || b[0] > 1380 || b[1] < -300 || b[1] > 2300) return; const n = o.n || 7;
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const hh = h*(.55 + R()*.6)*s, a = (R() - .5)*.9 + Math.sin(t*1.6 + seed + i)*.08, x0 = b[0] + (R() - .5)*h*.5*s, w = Math.max(1.2, .018*s*h*2);
    const col = vmix(vmix(rgb(o.col || '#8FA046'), rgb(o.tip || '#D8C977'), R()*.6), env.fog, fk); c.strokeStyle = L3.css(col); c.lineWidth = w;
    c.beginPath(); c.moveTo(x0, b[1]); c.quadraticCurveTo(x0 + Math.sin(a)*hh*.3, b[1] - hh*.6, x0 + Math.sin(a)*hh*.7, b[1] - hh); c.stroke(); }
  c.restore(); }}; }
function tree(p, h, seed){ const R = L3.rng(seed), parts = [], tr = L3.cyl(h*.035, h*.025, h*.62, 7); tr.col = P('#5A4434');
  parts.push({mesh: tr, M: M.chain(M.T(p[0], p[1], p[2]), M.RZ((R() - .5)*.15)), col: tr.col});
  for (let i = 0; i < 3; i++){ const cp = L3.sphere(h*(.22 + R()*.08), 5, 9, (q) => [q[0]*1.6, q[1]*.45, q[2]*1.5]); const cc = vmix(P('#5E7A34'), P('#8A9A48'), R());
    parts.push({mesh: cp, M: M.chain(M.T(p[0] + (R() - .5)*h*.35, p[1] + h*(.62 + R()*.12), p[2] + (R() - .5)*h*.35)), col: cc}); }
  return {parts, line: 2.5, at: [p[0], p[1] + h*.6, p[2]]}; }
function rock(p, r, seed, col = '#9C8E7A'){ const R = L3.rng(seed), m = L3.sphere(r, 5, 8, (q, u, v) => { const k = .8 + R()*.35; return [q[0]*k*1.2, Math.max(q[1]*k*.75, -r*.1), q[2]*k]; });
  m.col = P(col); return {parts: [{mesh: m, M: M.chain(M.T(p[0], p[1], p[2]), M.RY(R()*6))}], line: 2.5, at: p}; }
// the world: tufts, trees, rocks around a centre, plus mountains as ridges (drawn by L3.sea)
function pampa(t, ctr = [0, 0, 0], o = {}){ const R = L3.rng(o.seed || 3), L = [], n = o.n ?? 90, span = o.span || 16;
  for (let i = 0; i < n; i++){ const a = R()*TAU, d = Math.sqrt(R())*span, p = [ctr[0] + Math.cos(a)*d, 0, ctr[2] + Math.sin(a)*d]; L.push(tuft(p, (o.gh || .5)*(.6 + R()*.8), 100 + i, t)); }
  for (let i = 0; i < (o.trees ?? 5); i++){ const a = R()*TAU, d = 9 + R()*18; L.push(tree([ctr[0] + Math.cos(a)*d, 0, ctr[2] + Math.sin(a)*d], 3.5 + R()*2.5, 40 + i)); }
  for (let i = 0; i < (o.rocks ?? 6); i++){ const a = R()*TAU, d = 3 + R()*12; L.push(rock([ctr[0] + Math.cos(a)*d, 0, ctr[2] + Math.sin(a)*d], .25 + R()*.6, 60 + i)); }
  return L; }
const RIDGES = [{R: 90, h: 16, seed: 2, col: '#9DA7B8'}, {R: 60, h: 6, seed: 5, col: '#B7AE86'}];
// frame: sky + ground rows, mountains, ground decals (shadows), objects, after(); haze and warm light on top
function landFrame(c, C, t, objs, o = {}){ const env = o.env || ENV_PAMPA;
  c.save(); L3.rollFrame(c, C);
  L3.sea(c, C, env, t, {ridges: o.ridges ?? RIDGES, center: o.center || [0, 0, 0]});
  if (o.decals) o.decals(c, C, env);
  L3.render(c, objs, C, env);
  if (o.after) o.after(c, C, env);
  c.restore();
  c.save(); const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, 'rgba(255,236,190,.10)'); g.addColorStop(.5, 'rgba(255,236,190,0)'); g.addColorStop(1, 'rgba(40,30,20,.18)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); }
// soft contact shadow under a body
function shadowOf(c, C, env, x, z, rx, rz, a = .35){ L3.decal(c, C, env, x, z, rx, rz, '#2E3A1C', a); }

// ---------------------------------------------------------------- X-ray: the bird in see-through blue, with bones (white) and muscles (red) drawn inside
let XL = null;
function xray(c, C, ob, inner, a){ if (a <= 0) return; if (!XL || XL.width !== c.canvas.width){ XL = document.createElement('canvas'); XL.width = c.canvas.width; XL.height = c.canvas.height; }
  const g = XL.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, XL.width, XL.height); g.save(); L3.rollFrame(g, C);
  const XE = {...ENV_PAMPA, fog: rgb('#7FD0FF'), fogD: 1e9, fogMax: 0, shadowK: .8, shadowTint: rgb('#3A88C8'), dotA: 0, line: rgb('#DDF4FF')};
  ob.parts.forEach(p => { p.col = rgb('#8FD6FF'); p.emit = null; p.emitK = 0; p.mono = true; });
  L3.render(g, [ob], C, XE); g.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a*.55; c.drawImage(XL, 0, 0); c.restore();
  if (inner){ c.save(); c.globalAlpha = a; L3.rollFrame(c, C); L3.render(c, inner, C, {...ENV_PAMPA, fogMax: 0, dotA: 0}); c.restore(); } }
// skull bones of the terror bird for the X-ray (fuse: 0 = three bones with open joints, 1 = one solid block), in the bird's head frame
function skullObjs(st, pos, yaw, pose, fuse, hlK){
  const b = birdObj(st, pos, yaw, pose), p = b.p, G = b.G, HM = b.parts[5].M, out = [];   // parts[5] = the cranium (body, tail, 2 wings, neck, head)
  const gap = (1 - fuse)*p.headL*.08, bone = (x0, x1, r, dy = 0) => { const m = L3.box(x1 - x0, r*2, r*1.4); return m; };
  const cr = L3.sphere(p.headR*.78, 6, 10, (q) => [q[0]*1.4, q[1]*.95, q[2]*.85]);
  const BF = [G.HC[0] + p.headL*.42, G.HC[1] - p.headR*.12];
  const add = (mesh, M2, col) => out.push({parts: [{mesh, M: M2, col: rgb(col), emit: ORANGE, emitK: hlK, noDots: true}], line: 3, lineCol: '#5A6A78', at: pos});
  add(cr, M.chain(HM, M.T(G.HC[0] - gap, G.HC[1], 0)), '#F4F1E8');
  const bk = tube([[BF[0] - p.headL*.15 + gap*.5, BF[1] + p.beakD*.15, 0], [BF[0] + p.beakL*.5, BF[1] - p.beakD*.05, 0], [BF[0] + p.beakL*.9, BF[1] - p.beakD*.5, 0]], [[p.beakD*.38, p.beakW*.4], [p.beakD*.3, p.beakW*.32], [p.beakD*.08, p.beakW*.1]], 8);
  add(bk, M.chain(HM, M.T(gap, 0, 0)), '#EFEADC');
  const jw = tube([[BF[0] - p.headL*.3, BF[1] - p.beakD*.35 - gap, 0], [BF[0] + p.beakL*.55, BF[1] - p.beakD*.42 - gap, 0]], [[p.beakD*.12, p.beakW*.3], [p.beakD*.06, p.beakW*.18]], 6);
  add(jw, HM, '#E8E2D2');
  return out; }

window.T3D = {ORANGE, CP, CT, P0, P1, shapeOf, sizeOf, geom, birdObj, birdPts, STATE, quadObj, THYLA, GLYPTO, MACRA, RODENT, ENV_PAMPA, ENV_DUSK, tuft, tree, rock, pampa, RIDGES,
  landFrame, shadowOf, xray, skullObjs, tube, ease, smooth};
})();
