// dunk3d-scenes.js: the scenes of goldfish → Dunkleosteus v2 (toon 3D). Times are absolute seconds of the voice (words.json).
// Each scene is a chain of camera shots with hard cuts on the beats; 2D overlays (numbers, measuring lines, comparison circles) on top.
(function(){
'use strict';
const {M, rgb, css, vmix, clamp, lerp, norm} = L3;
const D = D3, D2 = window.DUNK2D;
const {GOLD, DUNK, SHARK, MINNOW, ARMOR, F0, F1, fishObj, morphObj, reef, reefObjs, ammoSprite, bubbles, seaFrame, ghost, ease, easeOut, easeIn, backOut, tin, popIn, bump} = D;
const W = 1080, H = 1920, TAU = Math.PI*2, TOTAL = 59.9;
const S = (window.ANI = window.ANI || {scenes: {}}).scenes;
const yawTo = (dx, dz) => Math.atan2(dz, dx);
const dec = (t, t0, d) => t < t0 ? 0 : Math.exp(-(t - t0)/d);
const opn = (t, a, da, b, db) => tin(t, a, a + da)*(1 - tin(t, b, b + db));   // open at a (over da), close at b (over db)

// ---------------------------------------------------------------- the morph through the video
const PLATE_T = [19.51, 19.79, 20.18, 20.27, 20.55];
function stage(t){
  if (t < .5 || t >= 58.5) return {...F1, armor: [1, 1, 1, 1, 1]};
  if (t >= 57.47 && t < 58.5){ if (t < 57.9) return {...F0, armor: [0, 0, 0, 0, 0]};
    const k = ease(tin(t, 57.9, 58.45)); return {len: k, lenM: k, armor: [0, 1, 2, 3, 4].map(i => tin(t, 57.95 + i*.07, 58.15 + i*.07)), mouth: k, blades: k, dark: k}; }
  if (t >= 53.27) return {...F1, armor: [1, 1, 1, 1, 1]};
  const L = t < 11.25 ? 0 : t < 11.68 ? clamp(popIn(t, 11.25, .25), 0, 1.15)/3 : t < 12.03 ? (1 + clamp(popIn(t, 11.68, .25), 0, 1.15))/3 : (2 + clamp(popIn(t, 12.03, .3), 0, 1.1))/3;
  const armor = PLATE_T.map(x => tin(t, x, x + .22));
  const mouth = tin(t, 28.13, 28.4), blades = tin(t, 40.13, 40.55);
  const dark = Math.min(1, .8*tin(t, 11.25, 12.3) + .15*tin(t, 19.5, 20.6) + .05*tin(t, 28.1, 28.5));
  return {len: Math.min(1, L), lenM: L, armor, mouth, blades, dark};
}
const fishM = (t, pos, yaw, o = {}) => morphObj(stage(t), pos, yaw, o);

// ---------------------------------------------------------------- camera: keys + punch zooms + shakes
function camAt(t, K, o = {}){
  const k = typeof K === 'function' ? K(t) : L3.keys(t, K); let fov = k.fov;
  for (const [t0, a, d] of (o.punch || [])) fov *= 1 - a*dec(t, t0, d ?? .3);
  let dx = 0, dy = 0;
  for (const [t0, px, d] of (o.shake || [])){ const A = px*dec(t, t0, d ?? .25); if (A > .3){ dx += Math.sin(t*91 + t0)*A; dy += Math.cos(t*77 + t0*3)*A; } }
  return L3.cam(k.p, k.l, fov, {dx, dy, roll: o.roll ? o.roll(t) : 0});
}
// a camera key that orbits the head of a fish at P (heading yaw, 4 m long): az = degrees from straight ahead (90 = its right side), el = degrees up
const DEG = Math.PI/180;
function ok(t, P, az, el, d, fov, e, cut, o = {}){ const hx = o.hx ?? 1.4, hy = o.hy ?? .05, yaw = o.yaw || 0, H0 = [P[0] + Math.cos(yaw)*hx, P[1] + hy, P[2] + Math.sin(yaw)*hx];
  const a = yaw + az*DEG, ce = Math.cos(el*DEG);
  return [t, [H0[0] + Math.cos(a)*ce*d, H0[1] + Math.sin(el*DEG)*d, H0[2] + Math.sin(a)*ce*d], o.look || H0, fov, e, cut]; }
// screen point of a world point (with the frame roll), for overlays
function scr(C, p){ const q = L3.proj(C, p); if (!C.roll) return q; const c = Math.cos(C.roll), s = Math.sin(C.roll), x = q[0] - W/2, y = q[1] - H/2; return [W/2 + x*c - y*s, H/2 + x*s + y*c, q[2]]; }

// ---------------------------------------------------------------- 2D overlays in the CapaOculta look
const FNT = '"Baloo 2", "Inter Display", sans-serif';
function label(c, txt, x, y, size, u, o = {}){ if (u <= 0) return; const sc = .3 + .7*backOut(u);
  c.save(); c.globalAlpha *= clamp(u*4); c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot);
  c.font = `800 ${size}px ${FNT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = size*.1; c.shadowOffsetY = size*.06; c.strokeStyle = o.stroke || '#14202B'; c.lineWidth = size*.16; c.strokeText(txt, 0, 0);
  c.shadowColor = 'rgba(0,0,0,0)'; const g = c.createLinearGradient(0, -size*.4, 0, size*.4);
  (o.pal || [[0, '#FFF6A8'], [.5, '#FFD23A'], [1, '#FF9F1A']]).forEach(([k, col]) => g.addColorStop(k, col)); c.fillStyle = o.fill || g; c.fillText(txt, 0, 0); c.restore(); }
function mline(c, a, b, u, o = {}){ if (u <= 0) return; const k = easeOut(u), ex = lerp(a[0], b[0], k), ey = lerp(a[1], b[1], k), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang), T = o.tick || 30;
  c.save(); c.lineCap = 'round'; for (const [col, w] of [['rgba(10,20,30,.55)', (o.w || 9) + 7], [o.col || '#FFFFFF', o.w || 9]]){ c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(ex, ey); c.moveTo(a[0] + nx*T, a[1] + ny*T); c.lineTo(a[0] - nx*T, a[1] - ny*T); if (u >= 1){ c.moveTo(b[0] + nx*T, b[1] + ny*T); c.lineTo(b[0] - nx*T, b[1] - ny*T); } c.stroke(); }
  c.restore(); }
function qmarks(c, x, y, t, t0){ [[0, 0, -.2], [120, -40, .25]].forEach(([dx, dy, r], i) => { const u = tin(t, t0 + i*.18, t0 + i*.18 + .25); if (u <= 0) return;
  label(c, '?', x + dx, y + dy + Math.sin(t*5 + i)*8, 190, u, {rot: r + Math.sin(t*4 + i)*.05, pal: i ? [[0, '#FFF6A8'], [1, '#FFC21A']] : [[0, '#FFFFFF'], [1, '#E8EEF2']]}); }); }
function burst(c, x, y, t, t0, R = 120, col = '255,255,255', n = 10){ D2.clank(c, x, y, t, t0, R, n, col); }
function sandCloud(c, x, y, t, t0, R = 300, seed = 4){ const u = (t - t0)/1.4; if (u < 0 || u > 1) return; const r = L3.rng(seed); c.save();
  for (let i = 0; i < 22; i++){ const a = Math.PI + r()*Math.PI, d = R*(.3 + r()*.9)*easeOut(u), rr = (40 + r()*90)*(.5 + u);
    c.globalAlpha = .55*(1 - u)*(.5 + r()*.5); c.fillStyle = '#BCD2D3'; c.beginPath(); c.arc(x + Math.cos(a)*d*1.6, y + Math.sin(a)*d*.35 - u*60, rr, 0, TAU); c.fill(); }
  c.restore(); }
function splash(c, x, y, t, t0, s = 1){ const u = (t - t0)/.8; if (u < 0 || u > 1) return; const r = L3.rng(9); c.save(); c.fillStyle = '#FFFFFF'; c.strokeStyle = '#1B4E6B'; c.lineWidth = 5;
  for (let i = 0; i < 16; i++){ const a = -Math.PI*(.1 + .8*r()), sp = (300 + r()*500)*s, px = x + Math.cos(a)*sp*u, py = y + Math.sin(a)*sp*u + 900*s*u*u, rr = (14 + r()*22)*s*(1 - u*.6);
    c.globalAlpha = 1 - u*.7; c.beginPath(); c.ellipse(px, py, rr*.7, rr, a + Math.PI/2, 0, TAU); c.fill(); c.stroke(); }
  c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(x, y, 160*s*(.5 + u), 40*s*(.5 + u), 0, 0, TAU); c.lineWidth = 12; c.strokeStyle = '#FFFFFF'; c.stroke(); c.restore(); }
function shade(c, a){ if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(5,18,32,${a})`; c.fillRect(0, 0, W, H); c.restore(); }
function vig(c, a = .5){ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(W/2, H*.55, H*.25, W/2, H*.55, H*.75); g.addColorStop(0, 'rgba(4,16,30,0)'); g.addColorStop(1, `rgba(4,16,30,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
function flash(c, t, t0, a = .6, d = .25, col = '255,255,255'){ if (t < t0) return; const k = a*(1 - (t - t0)/d); if (k <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${k})`; c.fillRect(0, 0, W, H); c.restore(); }
function sparks(c, x, y, t, t0, n = 12, sp = 220, seed = 3){ D2.sparks(c, x, y, t, t0, n, sp, '255,232,150', seed); }
function inset(c, x, y, R, u, fn, o){ D2.inset(c, x, y, R, u, fn, o); }
// the mouth tip of a fish object in world space (for sparks and suction)
function mouthW(pos, yaw, size, sp, fwd = .5){ return [pos[0] + Math.cos(yaw)*size*fwd, pos[1] + (sp ? D.curve(sp.yc, 1) : 0)*size, pos[2] + Math.sin(yaw)*size*fwd]; }

// ---------------------------------------------------------------- the world
const REEF0 = () => reef([0, 0, 0], 10, 70, 11);
function world(t, o = {}){ const L = reefObjs(REEF0(), t); if (o.amm !== false) L.push(ammoSprite([4, 3.2, -6], .25, t, 1), ammoSprite([-5, 2.5, 5], .2, t, 2), ammoSprite([2, 4, -9], .3, t, 3));
  if (o.school !== false) L.push(...school(t, [-3 + Math.sin(t*.2)*2, 3.8, -7], 9, .18, 1.2, 21));
  return L; }
function school(t, ctr, n, size, spread, seed, o = {}){ const R = L3.rng(seed), out = [];
  for (let i = 0; i < n; i++){ const a = R()*TAU, ph = R()*6, p = [ctr[0] + Math.cos(a)*spread*R() + Math.sin(t*1.3 + ph)*.2, ctr[1] + (R() - .5)*spread*.6 + Math.sin(t*2 + ph)*.08, ctr[2] + Math.sin(a)*spread*R()];
    out.push(fishObj(MINNOW, p, (o.yaw ?? .2) + Math.sin(t + ph)*.15, size*(.8 + R()*.4), {ph: t*14 + ph, swim: .09, line: 2.5})); }
  return out; }
const ENV = L3.ENV;
const ENV_WIDE = {...L3.ENV, fogD: 24};
const ENV_DARK = {...L3.ENV, fog: rgb('#123250'), fogD: 7, deep: rgb('#081C30'), up: rgb('#1B4568'), sand: rgb('#2E4A5E'), sandFar: rgb('#16304A'), shadowTint: rgb('#0B1A2C')};
const ENV_AIR = {...L3.ENV, light: norm([.3, 1, .6]), fog: rgb('#CFE9F2'), fogD: 60, fogMax: .75, deep: rgb('#F2F7F4'), up: rgb('#5DB3E2'), sand: rgb('#2E8DB8'), sandFar: rgb('#9AD2E2'),
  shadowTint: rgb('#5A4A6A'), shadowK: .72, dotA: .12, line: rgb('#2A1A10'), groundY: 0};
const SURF = 2.8;   // the surface in the opening shots
const ENV_TOP = {...L3.ENV, surfY: SURF};

// =====================================================================================================
//  HERO: the last shot, also frame 0 (rewound). h in [-1.4, 0]; h = 0 is the final pose (and frame 0)
// =====================================================================================================
const HP = [0, 1.7, 0];
function heroObjs(h, t){ const u = clamp((h + 1.4)/1.4);
  const yaw = .05 + .05*Math.sin(t*.8), sp = D.morphSp({...F1, armorAll: 1});
  const dunk = fishObj(sp, HP, yaw, 4, {ph: t*3.5, swim: .045, gape: lerp(.2, .95, ease(u/.85)), armor: [1, 1, 1, 1, 1], blades: 1, look: [.5, .1], line: 5});
  const sh = fishObj(SHARK, [lerp(1.6, .35, easeOut(u)), lerp(2.9, 4.7, easeOut(u)), lerp(-.4, -2.05, easeOut(u))], yawTo(-1.25, -1.65) + .15*Math.sin(t*3), 2, {ph: t*16, swim: .1, gape: .15, pitch: .35, line: 3.5});
  return [...world(t, {school: false}), dunk, sh, ...school(t, [lerp(1.5, 4, u), lerp(2.6, 3.2, u), lerp(-1, -3, u)], 7, .2, .9, 5, {yaw: -.9})]; }
function heroCam(h){ const u = clamp((h + 1.4)/1.4); return L3.cam([lerp(3.7, 3.25, u), lerp(.85, .95, u), lerp(3.3, 2.9, u)], [1.25, 1.95, .2], lerp(46, 42, ease(u))); }
const ENV_HERO = {...L3.ENV, fogD: 26, up: rgb('#BCE8F7'), deep: rgb('#2C6E9E'), fog: rgb('#5C9AC4'), sand: rgb('#3F6577'), sandFar: rgb('#33586E'), shadowK: .55};
function hero(c, h, t){ const C = heroCam(h); seaFrame(c, C, t, heroObjs(h, t), {env: ENV_HERO, rayA: .22}); vig(c, .75); }

// =====================================================================================================
//  0–2.64  "If your goldfish had to survive in a prehistoric sea"
// =====================================================================================================
const GP = [0, 2.25, 0];  // where the goldfish lives in the opening
S.d3Open = (c, t) => {
  if (t < .5){ hero(c, -2.8*t, t); FX.vhsRewind(c, t, t < .42 ? 1 : 1 - (t - .42)/.08); flash(c, t, .44, .45, .1); return; }
  if (t < .95){ // above the water: it falls from the sky (its bowl was tipped) towards the sea
    const k = tin(t, .5, .92), y = lerp(.8, .0, k*k), C = L3.cam([.32, .42, .95], [0, .36, 0], 42);
    c.save(); L3.sea(c, C, ENV_AIR, t); L3.caustics(c, C, ENV_AIR, t, {cell: .25, n: 14, a: .35, col: '#E6F7FF', y: .001});
    if (t < .92) L3.render(c, [fishObj(GOLD, [0, y, 0], -.4 + k*.6, .1, {ph: t*20, swim: .12, gape: .5, look: [0, -.8], roll: Math.sin(t*14)*.4, pitch: -.5 - k*.6, line: 3})], C, ENV_AIR); c.restore();
    const q = L3.proj(C, [0, 0, 0]); splash(c, q[0], q[1], t, .9, .8);
    return; }
  // under water: the plunge, then a pull back that shows the prehistoric sea
  const pl = easeOut(tin(t, .95, 1.4)), y = lerp(SURF + .05, GP[1], pl), gy = [GP[0], y, GP[2]];
  const C = camAt(t, [[.95, [.32, 2.3, .5], [0, 2.72, 0], 46], [1.6, [.28, 2.26, .44], [0, 2.25, 0], 42, 'o'], [1.88, [.3, 2.27, .42], [0, 2.25, 0], 42], [2.64, [.95, 2.55, 1.55], [0, 2.1, 0], 46, 'o']],
    {shake: [[.95, 26, .3]], punch: [[1.88, .08, .25]]});
  const look = t < 1.6 ? [0, .6] : [Math.sin(t*3)*.7, .1];
  const objs = [...world(t), fishObj(GOLD, gy, Math.sin(t*1.3)*.3 - (1 - pl)*.6, .1, {ph: t*9, swim: .07, gape: .25 + .15*Math.sin(t*6), look, pitch: (1 - pl)*-.9, line: 3.5}),
    fishObj(SHARK, [lerp(4, -1.5, tin(t, 1.88, 2.64)), 3.0, -4.5], Math.PI, 2, {ph: t*14, line: 3})];
  seaFrame(c, C, t, objs, {env: ENV_TOP, after: (g, CC, env) => { bubbles(g, CC, env, t, [gy[0], gy[1] - .02, gy[2]], 16, .06, 7, .95); }});
  flash(c, t, .95, .5, .18);
};

// =====================================================================================================
//  2.64–5.04  "it would turn into Dunkleosteus" — the green ghost of the final form behind it
// =====================================================================================================
const GH = {pos: [-.62, 2.2, -.35], yaw: .3, size: 1.7};
S.d3Turn = (c, t) => {
  const spin = ease(tin(t, 3.40, 3.75)), yaw = lerp(.15, .85, spin) + Math.sin(t)*.05;
  const C = camAt(t, [[2.64, [.34, 2.3, .34], [0, 2.25, 0], 40], [3.4, [.3, 2.28, .3], [0, 2.25, 0], 38], [3.62, [1.25, 2.45, 2.5], [-.45, 2.2, -.1], 44, 'o'], [5.04, [1.05, 2.4, 2.15], [-.45, 2.2, -.1], 42]],
    {punch: [[3.80, .06, .3]]});
  const objs = [...world(t), fishObj(GOLD, GP, yaw, .1, {ph: t*9, swim: .07, gape: .2, look: t < 3.5 ? [-.4, .2] : [-.8, .3], line: 3.5}),
    fishObj(SHARK, [lerp(-3, 3.5, tin(t, 2.64, 5.04)), 3.1, -3.8], .05, 2, {ph: t*14, line: 3})];
  seaFrame(c, C, t, objs, {env: ENV_TOP});
  ghost(c, C, () => fishObj(D.morphSp({...F1, armorAll: 1}), GH.pos, GH.yaw, GH.size, {ph: t*3, swim: .03, gape: .35 + .2*Math.sin(t*2), armor: [1, 1, 1, 1, 1], blades: 1, line: 4}),
    tin(t, 2.8, 3.3)*(1 + .5*bump(t, 3.8, .4)));
};

// =====================================================================================================
//  5.04–6.46  "Problem one, your goldfish" — close on the goldfish; a shark's shadow slides past behind it
// =====================================================================================================
S.d3P1 = (c, t) => {
  const C = camAt(t, [[5.04, [.24, 2.26, .2], [0, 2.25, 0], 40], [6.46, [.2, 2.25, .16], [0, 2.25, 0], 36]], {punch: [[5.04, .1, .25], [5.45, .05, .2]]});
  const shX = lerp(-2.5, 3.0, tin(t, 5.2, 6.4));
  const objs = [...world(t), fishObj(GOLD, GP, .55, .1, {ph: t*9, swim: .07, gape: .25, look: [lerp(-.9, .9, tin(t, 5.2, 6.4)), .3], line: 3.5}),
    fishObj(SHARK, [shX, 2.35, -1.3], 0, 2, {ph: t*14, gape: .3, line: 4})];
  seaFrame(c, C, t, objs, {env: ENV_TOP});
};

// =====================================================================================================
//  6.46–10.73  "is ten centimeters, and the sharks here grow to two meters. It's a snack."
// =====================================================================================================
S.d3Size = (c, t) => {
  if (t < 7.74){ // side view, a ruler line under it
    const C = camAt(t, [[6.46, [-.01, 2.25, .62], [-.01, 2.25, 0], 34], [7.74, [-.01, 2.255, .56], [-.01, 2.25, 0], 33]], {punch: [[6.64, .06, .25]]});
    const gf = fishObj(GOLD, GP, 0, .1, {ph: t*9, swim: .05, gape: .2, line: 3.5});
    seaFrame(c, C, t, [...world(t), gf], {env: ENV_TOP});
    const a = scr(C, [GP[0] - .062, GP[1] - .075, 0]), b = scr(C, [GP[0] + .052, GP[1] - .075, 0]);
    mline(c, a, b, tin(t, 6.64, 7.0)); label(c, '10 CM', (a[0] + b[0])/2, a[1] + 110, 130, tin(t, 6.64, 6.9));
    return; }
  if (t < 9.80){ // the shark sweeps in past the camera, the camera backs off: 2 m against 10 cm
    const C = camAt(t, [[7.74, [.25, 2.32, .9], [0, 2.3, 0], 44], [8.77, [.4, 2.45, 6.6], [.4, 2.3, 0], 44, 'o'], [9.80, [.35, 2.45, 6.3], [.35, 2.3, 0], 42]], {shake: [[7.8, 14, .5]], punch: [[8.77, .05, .25]]});
    const sx = lerp(3.4, .1, easeOut(tin(t, 7.74, 9.8))), shP = [sx, 2.75, -.6];
    const objs = [...world(t), fishObj(GOLD, GP, .2, .1, {ph: t*10, swim: .07, gape: .2, look: [.8, 0], line: 3.5}), fishObj(SHARK, shP, Math.PI, 2, {ph: t*13, gape: .2, swim: .07, line: 4})];
    seaFrame(c, C, t, objs, {env: ENV_TOP});
    const a = scr(C, [sx + 1.0, 2.75 + .42, -.6]), b = scr(C, [sx - 1.0, 2.75 + .42, -.6]);
    mline(c, a, b, tin(t, 8.77, 9.15)); label(c, '2 M', (a[0] + b[0])/2, a[1] - 110, 150, tin(t, 8.77, 9.05));
    const g1 = scr(C, [GP[0] - .05, GP[1] + .07, 0]), g2 = scr(C, [GP[0] + .05, GP[1] + .07, 0]); label(c, '10 CM', (g1[0] + g2[0])/2, g1[1] + 70, 64, tin(t, 8.9, 9.1));
    return; }
  // "It's a snack": behind the goldfish, the shark turns and opens its mouth at us
  const k = easeOut(tin(t, 9.8, 10.6)), shP = [lerp(3.4, 1.75, k), lerp(2.45, 2.3, k), lerp(-.5, -.08, k)];
  const C = camAt(t, [[9.80, [-.34, 2.22, .14], [.9, 2.3, -.1], 50], [10.73, [-.3, 2.22, .12], [.7, 2.28, -.05], 44]], {punch: [[9.97, .14, .3]], shake: [[9.97, 10, .4]]});
  const objs = [...world(t), fishObj(GOLD, GP, -.1, .1, {ph: t*14, swim: .1, gape: .4, look: [.9, 0], line: 3.5}),
    fishObj(SHARK, shP, Math.PI + .15*(1 - k), 2, {ph: t*13, gape: lerp(.2, .95, tin(t, 9.85, 10.1)), swim: .06, line: 4.5})];
  seaFrame(c, C, t, objs, {env: ENV_TOP});
  vig(c, .35);
};

// =====================================================================================================
//  10.73–14.88  "So it grows forty times longer, up to four meters. Its growth spurt."
// =====================================================================================================
const GR = [0, 2.2, 0];
S.d3Grow = (c, t) => {
  if (t < 13.81){
    const st = stage(t), size = lerp(.1, 4, Math.max(0, st.lenM));
    const cp = d => [GR[0] + .64*d + .02, GR[1] + .08 + .05*d, GR[2] + .77*d], lk = d => [GR[0] + .05*d, GR[1], GR[2]];
    const K = [[10.73, .26, 40], [11.25, .24, 40], [11.45, 3.0, 44, 'oo'], [11.68, 3.1, 44], [11.88, 5.9, 44, 'oo'], [12.03, 6.0, 44], [12.3, 8.6, 44, 'oo'], [13.81, 8.0, 42]].map(([tt, d, f, e]) => [tt, cp(d), lk(d), f, e]);
    const C = camAt(t, K, {shake: [[11.25, 14, .25], [11.68, 16, .25], [12.03, 22, .3]]});
    const objs = [...world(t), morphObj(st, GR, 0, {size, ph: t*(9 - 5*st.len), swim: lerp(.07, .045, st.len), gape: .2, look: [.3, .2], line: 4.5}),
      fishObj(SHARK, [lerp(4, -2, tin(t, 12.3, 13.81)), 1.0, 1.2], Math.PI, 2, {ph: t*13, line: 3.5})];
    seaFrame(c, C, t, objs, {env: ENV_WIDE});
    ghost(c, C, () => fishObj(D.morphSp({...F1, armorAll: 1}), GR, 0, 4, {ph: t*3, swim: .03, gape: .2, armor: [1, 1, 1, 1, 1], blades: 1, line: 4}), tin(t, 11.1, 11.5)*(1 - tin(t, 12.4, 12.9))*.9);
    label(c, '×40', W/2, 620, 230, tin(t, 11.25, 11.5)*(1 - tin(t, 12.45, 12.6)));
    if (t > 12.48){ const a = scr(C, [GR[0] - 2.2, GR[1] - .6, 0]), b = scr(C, [GR[0] + 2.0, GR[1] - .6, 0]); mline(c, a, b, tin(t, 12.73, 13.1)); label(c, '4 M', (a[0] + b[0])/2, a[1] + 120, 160, tin(t, 12.73, 13.0)); }
    return; }
  // "Its growth spurt": from below, the long fish glides over us against the light
  const C = camAt(t, [[13.81, [1.4, .45, 2.0], [-.2, 2.4, 0], 52], [14.88, [.9, .5, 1.8], [-.6, 2.4, 0], 50]], {punch: [[13.98, .08, .3]]});
  const p = [lerp(-1.6, 1.0, tin(t, 13.81, 14.88)), 2.6, 0];
  seaFrame(c, C, t, [...world(t), morphObj(stage(t), p, -.1, {size: 4, ph: t*4, swim: .05, gape: .15, line: 5})], {env: ENV_WIDE, rayA: .12});
};

// =====================================================================================================
//  14.88–18.98  "But big and slow is easy to bite. It's a pool float in a shark tank."
// =====================================================================================================
const BP = [0, 2.2, 0];
function bitePos(t){ return [BP[0] + (t - 14.88)*.25, BP[1], BP[2]]; }
S.d3Bite = (c, t) => {
  const p = bitePos(t), st = stage(t);
  const fish = sh => morphObj(st, p, 0, {size: 4, ph: t*2.5, swim: .03 + .05*sh, gape: .15 + .4*sh, look: [.6, .2], line: 4.5});
  if (t < 16.0){ // slow and big; the sharks come
    const C = camAt(t, [[14.88, [3.2, 2.5, 6.4], [.4, 2.2, 0], 44], [16.0, [3.6, 2.45, 5.6], [.9, 2.2, 0], 42]], {punch: [[15.12, .05, .25], [15.51, .05, .25]]});
    const objs = [...world(t), fish(0), fishObj(SHARK, [lerp(6, 3.2, tin(t, 14.88, 16)), 2.6, 1.8], Math.PI + .5, 2, {ph: t*14, line: 4}),
      fishObj(SHARK, [lerp(-5, -2.2, tin(t, 14.88, 16)), 1.9, -1.6], .4, 2, {ph: t*14 + 2, line: 3.5})];
    seaFrame(c, C, t, objs, {env: ENV_WIDE}); return; }
  if (t < 17.16){ // the bites: close, the camera jolts with each one
    const b1 = easeOut(tin(t, 16.0, 16.3)) - .4*tin(t, 16.45, 16.9), b2 = easeOut(tin(t, 16.25, 16.6)) - .4*tin(t, 16.75, 17.1);
    const hit = Math.max(bump(t, 16.3, .3), bump(t, 16.6, .3));
    const C = camAt(t, [ok(16.0, BP, 72, 8, 5.4, 46), ok(17.16, BP, 78, 8, 5.0, 44, 'io', false, {hx: 1.6})], {shake: [[16.3, 26, .3], [16.6, 30, .3]], punch: [[16.3, .08, .25], [16.6, .1, .25]]});
    const sA = [lerp(2.4, p[0] + .9, b1), lerp(2.7, 2.45, b1), lerp(1.8, .55, b1)], sB = [lerp(-1.4, p[0] - .4, b2), lerp(1.0, 1.85, b2), lerp(1.6, .5, b2)];
    const objs = [...world(t), fish(hit), fishObj(SHARK, sA, yawTo(p[0] + .9 - 2.4, .55 - 1.8), 2, {ph: t*16, gape: .9 - .8*bump(t, 16.3, .25), line: 4.5}),
      fishObj(SHARK, sB, yawTo(p[0] - .4 + 1.4, .5 - 1.6) - .3, 2, {ph: t*16 + 1, gape: .9 - .8*bump(t, 16.6, .25), pitch: .35, line: 4.5})];
    seaFrame(c, C, t, objs, {env: ENV_WIDE});
    for (const [t0, w] of [[16.3, [p[0] + .9, 2.4, .25]], [16.6, [p[0] - .3, 1.95, .25]]]){ const q = scr(C, w); burst(c, q[0], q[1], t, t0, 90, '255,235,235', 9); }
    vig(c, .3); return; }
  // "a pool float in a shark tank": wide and dimmed behind the circle
  const C = camAt(t, [[17.16, [4.2, 3.2, 7.2], [.8, 2.2, 0], 46], [18.98, [3.8, 3.0, 6.6], [.8, 2.2, 0], 44]]);
  const ang = t*1.2, objs = [...world(t), fish(.3), fishObj(SHARK, [p[0] + Math.cos(ang)*3, 2.8, Math.sin(ang)*3], ang + Math.PI/2, 2, {ph: t*14, line: 3.5}),
    fishObj(SHARK, [p[0] + Math.cos(ang + 3)*2.6, 1.6, Math.sin(ang + 3)*2.6], ang + 3 + Math.PI/2, 2, {ph: t*14 + 3, line: 3.5})];
  seaFrame(c, C, t, objs, {env: ENV_WIDE});
  shade(c, .35*tin(t, 17.16, 17.4));
  inset(c, 540, 1060, 330, tin(t, 17.2, 17.5), (g, R) => D2.poolFloat(g, R, t, 1));
};

// =====================================================================================================
//  18.98–23.27  "So its head grows a shell of bone, up to five centimeters thick. Its helmet."
// =====================================================================================================
const HF = [0, 2.2, 0];
function slab(c, R, t){ // a cut through a head plate: 5 cm of bone
  c.fillStyle = '#DDEFF7'; c.fillRect(-R, -R, 2*R, 2*R);
  c.save(); c.rotate(-.12); c.fillStyle = '#9AA6AE'; c.strokeStyle = '#18222B'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(-R*.9, -60); c.quadraticCurveTo(0, -120, R*.9, -60); c.lineTo(R*.9, 60); c.quadraticCurveTo(0, 0, -R*.9, 60); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 18; i++){ c.beginPath(); c.arc(-R*.75 + i*R*.09, -40 + Math.sin(i)*20, 6, 0, TAU); c.fill(); } c.restore();
  const u = tin(t, 21.01, 21.4); mline(c, [R*.35, -95], [R*.35, 40], u, {w: 8, tick: 22});
  label(c, '5 CM', -R*.1, 150, 110, tin(t, 21.01, 21.3)); }
S.d3Helmet = (c, t) => {
  const st = stage(t);
  if (t < 22.08){
    const pp = PLATE_T.map(x => [x, .05, .22]);
    const C = camAt(t, [ok(18.98, HF, 70, 18, 4.4, 40), ok(19.51, HF, 62, 15, 3.8, 40), ok(20.6, HF, 48, 12, 3.4, 38), ok(22.08, HF, 40, 10, 3.2, 38)],
      {punch: pp, shake: PLATE_T.map(x => [x, 12, .2])});
    seaFrame(c, C, t, [...world(t), morphObj(st, HF, 0, {size: 4, ph: t*2.5, swim: .03, gape: .12, look: [.5, .4], line: 5})], {env: ENV_WIDE});
    const PZ = [[1.95, 2.3, .1], [1.5, 2.62, .1], [1.55, 2.25, .5], [.9, 2.7, .1], [.95, 2.2, .55]];
    PLATE_T.forEach((x, i) => { const q = scr(C, PZ[i]); burst(c, q[0], q[1], t, x, 70, '255,255,255', 8); sparks(c, q[0], q[1], t, x, 7, 150, 30 + i); });
    if (t > 20.82){ shade(c, .3*tin(t, 20.82, 21.0)); inset(c, 540, 1080, 320, tin(t, 20.82, 21.1), (g, R) => slab(g, R, t)); }
    return; }
  // "Its helmet": a shark bites the head and bounces off
  const k = easeIn(tin(t, 22.1, 22.66)), bo = easeOut(tin(t, 22.66, 23.27));
  const shP = t < 22.66 ? [lerp(4.6, 2.35, k), lerp(2.6, 2.45, k), lerp(-1.6, -.2, k)] : [lerp(2.35, 3.9, bo), lerp(2.45, 3.3, bo), lerp(-.2, -1.9, bo)];
  const C = camAt(t, [ok(22.08, HF, 72, 8, 5.4, 44, 'io', false, {look: [1.8, 2.35, -.2]}), ok(23.27, HF, 78, 8, 5.0, 42, 'io', false, {look: [1.9, 2.4, -.3]})], {shake: [[22.66, 34, .35]], punch: [[22.66, .12, .3]]});
  const objs = [...world(t), morphObj(st, HF, 0, {size: 4, ph: t*2.5, swim: .03, gape: .1, look: [.8, .3], line: 5}),
    fishObj(SHARK, shP, t < 22.66 ? yawTo(2.35 - 4.6, -.2 + 1.6) : yawTo(1.5, -1.7) + Math.sin(t*20)*.3, 2, {ph: t*16, gape: t < 22.66 ? .9 : .3, roll: t > 22.66 ? bo*1.2 : 0, line: 4.5})];
  seaFrame(c, C, t, objs, {env: ENV_WIDE});
  const q = scr(C, [2.0, 2.45, -.05]); burst(c, q[0], q[1], t, 22.66, 130, '255,255,255', 11); sparks(c, q[0], q[1], t, 22.66, 14, 260, 7);
  flash(c, t, 22.66, .4, .15);
};

// =====================================================================================================
//  23.27–27.87  "But all that bone is heavy, and it can't chase anything. It's like sprinting in a suit of armor."
// =====================================================================================================
const RP = [.6, .6, 0];   // where it ends up, lying on the sand
function heavyPos(t){ const k = easeIn(tin(t, 23.6, 24.5)); return [lerp(0, RP[0], k), lerp(2.2, RP[1], k), 0]; }
S.d3Heavy = (c, t) => {
  const st = stage(t);
  if (t < 24.53){ // it starts to sink, then drops onto the sand: THUD
    const p = heavyPos(t), pitch = -.35*bump(t, 23.6, .9) - .1*tin(t, 23.3, 23.8)*(1 - tin(t, 24.3, 24.5));
    const C = camAt(t, [ok(23.27, [0, 2.2, 0], 78, 10, 6.8, 42, 'io', false, {hx: .7}), ok(24.09, [.2, 1.5, 0], 82, 2, 6.8, 44, 'io', false, {hx: .7}), ok(24.5, RP, 72, -2, 5.6, 48, 'oo', false, {hx: .9}), ok(24.53, RP, 72, -2, 5.6, 48, 'io', false, {hx: .9})],
      {shake: [[24.5, 40, .4]], punch: [[24.09, .06, .25]]});
    seaFrame(c, C, t, [...world(t), morphObj(st, p, 0, {size: 4, ph: t*2, swim: .02, gape: .1, look: [0, -.6], pitch, line: 5})], {env: ENV_WIDE});
    const q = scr(C, [RP[0], 0, 0]); sandCloud(c, q[0], q[1], t, 24.5, 360);
    return; }
  if (t < 26.01){ // a school darts past; it lunges, far too slow
    const lu = easeOut(tin(t, 24.79, 25.6))*.7, p = [RP[0] + lu, RP[1] + .12*bump(t, 24.79, .8), 0];
    const sx = lerp(-4, 9, tin(t, 24.53, 25.6)), sc = [sx, 1.0, 1.6];
    const C = camAt(t, [[24.53, [-.6, 1.0, 6.6], [-1.5, .9, 1.4], 50], [25.0, [.2, 1.05, 6.8], [2.0, .9, 1.0], 50, 'o'], [25.45, [.6, 1.05, 6.8], [4.0, 1.0, 1.0], 50], ok(25.46, [1.2, .62, 0], 35, 5, 3.6, 40, 'io', true), ok(26.01, [1.2, .62, 0], 33, 4, 3.3, 38)], {shake: [[24.79, 12, .4]]});
    const objs = [...world(t, {school: false}), morphObj(st, p, 0, {size: 4, ph: t*3, swim: .04, gape: .3*bump(t, 24.79, .7), look: t < 25.46 ? [.8, 0] : [.9, .5], line: 5}),
      ...school(t, sc, 16, .22, 1.0, 31, {yaw: 0})];
    seaFrame(c, C, t, objs, {env: ENV_WIDE, after: (g, CC, env) => { if (t > 25.46) bubbles(g, CC, env, t, mouthW(p, 0, 4, null, .48), 10, .25, 3, 25.5); }});
    const q = scr(C, [RP[0], 0, 0]); sandCloud(c, q[0], q[1], t, 24.85, 260, 8);
    return; }
  // "It's like sprinting in a suit of armor": the knight; behind, it tries to swim up and sinks back
  const p = [RP[0] + .7, RP[1] + .35*bump(t, 26.1, 1.6), 0];
  const C = camAt(t, [[26.01, [4.6, 2.0, 5.6], [1.2, .8, 0], 44], [27.87, [4.2, 1.8, 5.2], [1.2, .8, 0], 42]]);
  seaFrame(c, C, t, [...world(t), morphObj(st, p, 0, {size: 4, ph: t*5, swim: .05, gape: .2, pitch: .1*bump(t, 26.1, 1.6), line: 5})], {env: ENV_WIDE});
  shade(c, .35*tin(t, 26.01, 26.2));
  inset(c, 540, 1060, 330, tin(t, 26.05, 26.35), (g, R) => D2.knight(g, R, t, 1));
};

// =====================================================================================================
//  27.87–32.83  "So it opens its mouth in a fiftieth of a second, sucking prey right in. Its vacuum."
// =====================================================================================================
const VP = [0, 1.5, 0];
function vacGape(t){ return Math.max(opn(t, 28.45, .03, 28.8, .08), opn(t, 29.04, .03, 29.18, .06), opn(t, 29.75, .03, 29.89, .06), opn(t, 30.35, .06, 31.40, .06)*.98); }
const PREY = [[2.8, 1.6, .15, 1], [3.1, 1.3, -.25, 2], [3.4, 1.75, .3, 3], [3.2, 1.45, .55, 4]];
S.d3Vacuum = (c, t) => {
  const st = stage(t), g = vacGape(t);
  const dunk = (o = {}) => morphObj(st, VP, 0, {size: 4, ph: t*2.5, swim: .025, gape: g, look: [.9, 0], line: 5, ...o});
  if (t < 30.35){ // face to face; the snap; the stopwatch
    const C = camAt(t, [ok(27.87, VP, 28, 4, 4.6, 40), ok(28.45, VP, 25, 3, 3.8, 40), ok(28.46, VP, 65, 10, 4.6, 44, 'io', true), ok(29.7, VP, 70, 10, 4.3, 42), ok(29.75, VP, 18, 0, 3.8, 38, 'io', true), ok(30.35, VP, 16, 0, 3.6, 38)], {punch: [[28.45, .16, .3], [29.04, .08, .2], [29.75, .1, .2]], shake: [[28.45, 30, .3], [29.04, 12, .2], [29.75, 14, .2]]});
    seaFrame(c, C, t, [...world(t), dunk(), ...school(t, [3.6, 1.6, .4], 6, .22, .6, 13, {yaw: Math.PI})], {env: ENV_WIDE});
    flash(c, t, 28.45, .55, .12); vig(c, .35);
    if (t > 29.0){ D2.stopwatch(c, 800, 760, 120, t, tin(t, 29.04, 29.3)); label(c, '1/50 S', 800, 980, 120, tin(t, 29.04, 29.3)); }
    return; }
  if (t < 31.82){ // side on: water and prey rush into the mouth
    const C = camAt(t, [ok(30.35, VP, 95, 5, 5.6, 46, 'io', false, {look: [1.6, 1.5, 0]}), ok(31.4, VP, 95, 5, 5.1, 44, 'io', false, {look: [1.6, 1.5, 0]}), ok(31.82, VP, 95, 5, 5.0, 44, 'io', false, {look: [1.6, 1.5, 0]})], {shake: [[31.40, 22, .3]], punch: [[31.40, .08, .25]]});
    const mw = mouthW(VP, 0, 4, null, .5), objs = [...world(t), dunk()];
    PREY.forEach(([x, y, z, i]) => { const k = easeIn(tin(t, 30.4 + i*.12, 31.3)); if (k >= 1) return;
      objs.push(fishObj(MINNOW, [lerp(x, mw[0] - .3, k), lerp(y, mw[1], k), lerp(z, mw[2], k)], Math.PI + k*6*(i % 2 ? 1 : -1), .3*(1 - .5*k), {ph: t*20 + i, swim: .12, line: 2.5})); });
    seaFrame(c, C, t, objs, {env: ENV_WIDE});
    const mq = scr(C, mw); D2.flowLines(c, mq[0], mq[1], t, tin(t, 30.35, 30.5)*(1 - tin(t, 31.35, 31.45)), 16, 9);
    return; }
  // "Its vacuum": from below, it glides over us, cheeks still full
  const C = camAt(t, [[31.82, [3.0, .45, 1.6], [.8, 1.7, 0], 50], [32.83, [2.6, .5, 1.4], [.4, 1.8, 0], 48]], {punch: [[31.99, .08, .3]]});
  const p = [lerp(-.5, .8, tin(t, 31.82, 32.83)), 1.8, 0];
  seaFrame(c, C, t, [...world(t), morphObj(st, p, -.05, {size: 4, ph: t*3, swim: .05, gape: .05, line: 5})], {env: ENV_WIDE, rayA: .12});
};

// =====================================================================================================
//  32.83–38.87  "But the fish here wear armor too, and your goldfish has no teeth in its mouth. It's like opening a can with your lips."
// =====================================================================================================
const AF = [[3.6, .45, .2], [4.6, .5, -.9], [5.4, .4, .9]];
S.d3Teeth = (c, t) => {
  const st = stage(t);
  const arm = (i, o = {}) => { const [x, y, z] = AF[i]; return fishObj(ARMOR, [x + Math.sin(t*.7 + i)*.1, y + Math.sin(t*2 + i)*.04, z], Math.PI + .2*Math.sin(t*.5 + i), .9, {ph: t*7 + i, swim: .05, line: 4, ...o}); };
  if (t < 34.66){ // armoured fish on the sea floor; their shells glint
    const C = camAt(t, [[32.83, [6.6, 1.0, 3.0], [4.6, .5, 0], 40], [33.57, [5.6, .9, 2.6], [4.4, .5, 0], 38], [33.78, [5.2, .85, 2.4], [4.3, .5, 0], 36, 'o'], [34.66, [5.0, .85, 2.3], [4.3, .5, 0], 35]],
      {punch: [[33.03, .05, .25], [33.78, .08, .25]]});
    seaFrame(c, C, t, [...world(t), arm(0), arm(1), arm(2)], {env: ENV_WIDE});
    AF.forEach(([x, y, z], i) => { const q = scr(C, [x + .15, y + .2, z]); burst(c, q[0], q[1], t, 33.78 + i*.08, 55, '255,250,220', 8); sparks(c, q[0], q[1], t, 33.78 + i*.08, 6, 120, 40 + i); });
    return; }
  // it bites one: CLANK, nothing happens
  const lunge = easeIn(tin(t, 34.79, 35.38))*(1 - easeOut(tin(t, 35.45, 36.2))), p = [lerp(.6, 1.4, lunge), .75, .1];
  const C = camAt(t, [[34.66, [3.9, 1.3, 4.3], [2.9, .7, 0], 44], [35.38, [3.9, 1.2, 3.9], [3.0, .7, 0], 42], [36.95, [3.9, 1.25, 4.0], [2.9, .7, 0], 42]], {shake: [[35.38, 34, .35]], punch: [[35.38, .12, .3]]});
  seaFrame(c, C, t, [...world(t), morphObj(st, p, 0, {size: 4, ph: t*3, swim: .03, gape: opn(t, 34.79, .25, 35.32, .06)*.9, look: [.9, 0], line: 5}), arm(0, {roll: .3*bump(t, 35.38, .4)}), arm(1)], {env: ENV_WIDE});
  const q = scr(C, [3.35, .8, .2]); burst(c, q[0], q[1], t, 35.38, 120, '255,255,255', 11); sparks(c, q[0], q[1], t, 35.38, 14, 240, 61); flash(c, t, 35.38, .3, .12);
  inset(c, 360, 760, 250, tin(t, 35.56, 35.86)*(1 - tin(t, 36.88, 36.98)), (g, R) => D2.xrayJaw(g, R, t, 1, {}), {bg: '#0B1B33'});
  shade(c, .45*tin(t, 36.9, 37.1));
  inset(c, 540, 1060, 330, tin(t, 36.95, 37.25), (g, R) => D2.canLips(g, R, t, 1));
};

// =====================================================================================================
//  38.87–43.75  "So its jaw bones turn into blades that sharpen themselves with every bite. Its scissors."
// =====================================================================================================
const BL = [0, 1.45, 0];
const SNAPS = [40.87, 41.31, 41.98, 42.26];
function bladeGape(t){ return Math.max(.18*tin(t, 39.0, 39.4), ...SNAPS.map(x => opn(t, x - .16, .08, x, .05)), .95*opn(t, 42.55, .14, 42.89, .05)); }
S.d3Blades = (c, t) => {
  const st = stage(t), g = bladeGape(t), glow = clamp(bump(t, 39.15, .5) + bump(t, 39.44, .5) + bump(t, 40.13, .6));
  const dunk = (p = BL, o = {}) => morphObj(st, p, 0, {size: 4, ph: t*2.5, swim: .025, gape: g, look: [.9, -.1], line: 5, glow: {blades: glow}, ...o});
  if (t < 40.75){
    const C = camAt(t, [ok(38.87, BL, 60, 0, 3.1, 36, 'io', false, {hx: 1.6, hy: -.1}), ok(39.78, BL, 55, -3, 2.8, 34, 'io', false, {hx: 1.6, hy: -.1}), ok(39.79, BL, 25, -18, 3.6, 42, 'io', true), ok(40.75, BL, 22, -15, 3.4, 40)],
      {punch: [[39.15, .05, .2], [39.44, .05, .2], [40.13, .14, .3]], shake: [[40.13, 18, .3]]});
    seaFrame(c, C, t, [...world(t), dunk()], {env: ENV_WIDE});
    flash(c, t, 40.13, .5, .15, '200,255,170'); vig(c, .3);
    return; }
  if (t < 42.55){ // head-on: it snaps at us; the blades grind and spark
    const C = camAt(t, [ok(40.75, BL, 14, 2, 3.8, 38), ok(42.55, BL, 12, 2, 3.4, 36)], {punch: SNAPS.map(x => [x, .1, .22]), shake: SNAPS.map(x => [x, 24, .25])});
    seaFrame(c, C, t, [...world(t), dunk()], {env: ENV_WIDE});
    SNAPS.forEach((x, i) => { const q = scr(C, [2.05, 1.35, i % 2 ? .25 : -.25]); sparks(c, q[0], q[1], t, x, 14, 240, 70 + i); burst(c, q[0], q[1], t, x, 70, '255,240,190', 8); });
    vig(c, .35); return; }
  // "Its scissors": it bites an armoured fish clean through
  const C = camAt(t, [ok(42.55, BL, 80, 5, 4.4, 40, 'io', false, {look: [2.3, 1.35, 0]}), ok(43.75, BL, 82, 5, 4.0, 38, 'io', false, {look: [2.3, 1.35, 0]})], {shake: [[42.89, 34, .35]], punch: [[42.89, .14, .3]]});
  const objs = [...world(t), dunk()];
  const cut = t > 42.89, k = easeOut(tin(t, 42.89, 43.6));
  if (!cut) objs.push(fishObj(ARMOR, [2.55, 1.3, 0], Math.PI, .9, {ph: t*9, swim: .08, line: 4}));
  else { objs.push(fishObj(ARMOR, [2.7 + k*.6, 1.3 - k*.9, .1 + k*.3], Math.PI + k*2, .9, {ph: t*9, swim: 0, line: 4, u0: .55}));
    objs.push(fishObj(ARMOR, [2.3 - k*.2, 1.3 - k*1.0, -.2 - k*.4], Math.PI - k*2.5, .9, {ph: t*9, swim: 0, line: 4})); }
  seaFrame(c, C, t, objs, {env: ENV_WIDE});
  const q = scr(C, [2.45, 1.35, 0]); burst(c, q[0], q[1], t, 42.89, 150, '255,255,255', 12); sparks(c, q[0], q[1], t, 42.89, 18, 300, 88); flash(c, t, 42.89, .45, .14);
};

// =====================================================================================================
//  43.75–45.22  "What if I told you this was real?" — out of the dark, it comes at us; on "real" it turns to stone
// =====================================================================================================
S.d3Real = (c, t) => {
  const k = easeOut(tin(t, 43.75, 44.6)), p = [lerp(-3.5, -.4, k), 1.5, lerp(-.6, 0, k)], stone = tin(t, 44.62, 44.95);
  const C = camAt(t, [[43.75, [4.2, 1.8, 2.4], [0, 1.5, 0], 40], [44.62, [3.9, 1.75, 2.15], [.6, 1.55, 0], 38], [45.22, [3.9, 1.75, 2.15], [.6, 1.55, 0], 35]], {punch: [[44.62, .1, .3]], shake: [[44.62, 16, .3]]});
  const env = {...ENV_DARK, fog: vmix(ENV_DARK.fog, rgb('#2C2A28'), stone), deep: vmix(ENV_DARK.deep, rgb('#1E1C1A'), stone), up: vmix(ENV_DARK.up, rgb('#3A3631'), stone)};
  const sp = D.morphSp({...F1, armorAll: 1});
  seaFrame(c, C, t, [fishObj(sp, p, 0, 4, {ph: t*3*(1 - stone), swim: .04*(1 - stone), gape: .35*(1 - stone), armor: [1, 1, 1, 1, 1], blades: 1, look: [.9, 0], fossil: stone > .5, line: 5})],
    {env, ridges: [], caustics: false, rays: false, snowSpan: 6});
  qmarks(c, 760, 700, t, 43.9);
  flash(c, t, 44.62, .5, .2);
  vig(c, .55);
};

// =====================================================================================================
//  45.22–53.27  "In 1965, a highway dig in Cleveland cut into the rock where it's buried, and a 22-year-old had to save the fossils
//  before the road covered them." — on land, in 1965, toon 3D
// =====================================================================================================
const ENV_LAND = {...L3.ENV, light: norm([.45, 1, .6]), fog: rgb('#E6EEF0'), fogD: 160, fogMax: .8, deep: rgb('#F5EBD5'), up: rgb('#7EC4EA'),
  sand: rgb('#B59C76'), sandFar: rgb('#A7AE8C'), shadowTint: rgb('#5A4E6E'), shadowK: .7, dotA: .13, line: rgb('#2A2018'), groundY: 0};
const PIT = {x0: -2.6, x1: 2.6, z0: -1.3, z1: 1.3, d: 2.3};
const BOXM = L3.box(1, 1, 1), SPHM = L3.sphere(1, 7, 10), HATM = L3.cyl(1, .9, 1, 10), DRUMM = L3.cyl(1, 1, 1, 14);
const bx = (p, s, col, rot = 0, o = {}) => ({mesh: BOXM, M: M.chain(M.T(p[0], p[1], p[2]), M.RY(rot), o.rz ? M.RZ(o.rz) : M.id(), M.S(s[0], s[1], s[2])), col: rgb(col)});
function excavator(p, dig){ // tracks, cab, boom, stick, bucket (yellow 1960s machine)
  const parts = [bx([p[0], p[1] + .35, p[2]], [3.2, .7, 2.0], '#3A3A36'), bx([p[0], p[1] + 1.2, p[2]], [2.2, 1.0, 1.8], '#E8B23A'), bx([p[0] - .3, p[1] + 2.1, p[2]], [1.2, .9, 1.4], '#E8B23A'),
    bx([p[0] - .3, p[1] + 2.15, p[2] + .71], [.9, .5, .02], '#9FD3E8')];
  const a1 = -.55 + .35*Math.sin(dig*TAU), a2 = 1.0 + .45*Math.sin(dig*TAU + 1);
  const b0 = [p[0] + .8, p[1] + 1.6, p[2]], b1 = [b0[0] + Math.cos(a1)*3.2, b0[1] - Math.sin(a1)*3.2, p[2]], b2 = [b1[0] + Math.cos(a1 + a2)*2.4, b1[1] - Math.sin(a1 + a2)*2.4, p[2]];
  const seg = (a, b, w, col) => { const mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return {mesh: BOXM, M: M.chain(M.T(mx, my, a[2]), M.RZ(ang), M.S(L, w, w*.8)), col: rgb(col)}; };
  parts.push(seg(b0, b1, .45, '#E8B23A'), seg(b1, b2, .35, '#E8B23A'), bx([b2[0], b2[1] - .25, b2[2]], [.8, .6, .9], '#5A554C', 0, {rz: a1 + a2}));
  return {parts, line: 4, at: p, tip: b2}; }
function roller(p){ return {parts: [{mesh: DRUMM, M: M.chain(M.T(p[0], p[1] + .8, p[2] - 1.0), M.RX(Math.PI/2), M.S(.8, 2.0, .8)), col: rgb('#6E6A62')},
  bx([p[0] + 1.3, p[1] + 1.2, p[2]], [1.8, 1.2, 1.6], '#D8572A'), bx([p[0] + 1.5, p[1] + 2.2, p[2]], [1.0, .8, 1.2], '#D8572A'), bx([p[0] + 2.0, p[1] + .5, p[2]], [.9, 1.0, 1.0], '#3A3A36')], line: 4, at: p}; }
function person(p, yaw, t, o = {}){ // a young man in 1960s clothes; run: 0..1; carry: holds a plate in front
  const run = o.run || 0, ph = t*11, sw = Math.sin(ph)*.7*run, by = Math.abs(Math.cos(ph))*.08*run, crouch = o.crouch || 0, R = M.chain(M.T(p[0], p[1] + by, p[2]), M.RY(-yaw));
  const P = (x, y, z, s, col, rz = 0, rx = 0) => ({mesh: BOXM, M: M.chain(R, M.T(x, y, z), M.RZ(rz), M.RX(rx), M.S(s[0], s[1], s[2])), col: rgb(col)});
  const hip = .95 - crouch*.35, parts = [
    P(0, hip - .45, .12, [.2, .9, .18], '#2E3A55', sw*.8 + crouch*.6), P(0, hip - .45, -.12, [.2, .9, .18], '#2E3A55', -sw*.8 + crouch*.6),
    P(.02 + crouch*.1, hip + .38, 0, [.34, .72, .46], '#E4E0D2', -.15*run - crouch*.5),
    P(o.carry ? .25 : 0, hip + .45, .3, [.14, .62, .14], '#E4E0D2', o.carry ? 1.2 : -sw), P(o.carry ? .25 : 0, hip + .45, -.3, [.14, .62, .14], '#E4E0D2', o.carry ? 1.2 : sw)];
  parts.push({mesh: SPHM, M: M.chain(R, M.T(.04 + crouch*.25, hip + .95 - crouch*.08, 0), M.S(.19, .21, .19)), col: rgb('#E9B48C')});
  parts.push({mesh: HATM, M: M.chain(R, M.T(.04 + crouch*.25, hip + 1.08 - crouch*.08, 0), M.S(.2, .09, .2)), col: rgb('#5A3A22')});
  if (o.carry) parts.push(P(.5, hip + .5, 0, [.1, .45, .55], '#C9BEA4', .2));
  return {parts, line: 3.5, at: p}; }
function pitWalls(C, env){ // the inside of the trench: layered shale, drawn through the hole
  const {x0, x1, z0, z1, d} = PIT, bands = ['#4A4E52', '#5D6166', '#3E4246', '#6A6458', '#45494D', '#585C60'];
  const quads = [];
  const wall = (a, b, n) => { for (let i = 0; i < 6; i++){ const y0 = -d*i/6, y1 = -d*(i + 1)/6; quads.push({pts: [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], col: bands[i]}); } };
  wall([x0, z0], [x1, z0]); wall([x1, z0], [x1, z1]); wall([x1, z1], [x0, z1]); wall([x0, z1], [x0, z0]);
  quads.push({pts: [[x0, -d, z0], [x1, -d, z0], [x1, -d, z1], [x0, -d, z1]], col: '#33373A'});
  return {parts: quads.map(q => ({mesh: L3.poly(q.pts), M: M.id(), col: rgb(q.col), noLine: true, front: true})), line: 0, z: 1e6}; }
function holeClip(c, C){ const {x0, x1, z0, z1} = PIT, S2 = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]].map(p => L3.toCam(C, p));
  if (S2.some(q => q[2] < C.near)) return false; const P = S2.map(q => L3.projC(C, q)); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip(); return true; }
function landFrame(c, C, t, objs, o = {}){
  c.save(); L3.rollFrame(c, C);
  L3.sea(c, C, ENV_LAND, t, {ridges: [{R: 160, h: 8, seed: 2, col: '#9AA889'}, {R: 90, h: 4, seed: 5, col: '#A9A585'}], center: [0, 0, 0]});
  // grass verge, the road bed and the asphalt that comes in from the right; from inside the trench only its walls
  const road = o.road ?? 14, inside = C.e[1] < 0;
  if (!inside) L3.render(c, [{parts: [{mesh: L3.poly([[-60, .005, -6], [60, .005, -6], [60, .005, 6], [-60, .005, 6]]), M: M.id(), col: rgb('#A08860'), noLine: true}], line: 0, z: 1e5},
    {parts: [{mesh: L3.poly([[road, .02, -2.2], [30, .02, -2.2], [30, .02, 2.2], [road, .02, 2.2]]), M: M.id(), col: rgb('#3A3A3C'), noLine: true}], line: 0, z: 9e4},
    ...skyline()], C, ENV_LAND);
  c.save(); if (inside || holeClip(c, C)){ L3.render(c, [pitWalls(C, ENV_LAND), ...(o.inPit || [])], C, ENV_LAND); } c.restore();
  if (!inside && road < PIT.x1){ L3.render(c, [{parts: [{mesh: L3.poly([[Math.max(road, PIT.x0 - .1), .03, PIT.z0 - .1], [PIT.x1 + .1, .03, PIT.z0 - .1], [PIT.x1 + .1, .03, PIT.z1 + .1], [Math.max(road, PIT.x0 - .1), .03, PIT.z1 + .1]]), M: M.id(), col: rgb('#3A3A3C'), noLine: true}], line: 0, z: 8e4}], C, ENV_LAND); }
  L3.render(c, objs, C, ENV_LAND);
  c.restore();
}
const SKY = (() => { const R = L3.rng(77), L = []; for (let i = 0; i < 26; i++){ const x = -140 + i*11 + R()*6, h = 12 + R()*38, w = 6 + R()*8; L.push([x, h, w]); } L.push([-20, 95, 9]); return L; })();
function skyline(){ return SKY.map(([x, h, w]) => ({parts: [bx([x, h/2, -260], [w, h, w], '#B9C4CC')], line: 2, at: [x, 0, -260]})); }
const DIG = [-5.2, 0, -.2];
S.d3Dig = (c, t) => {
  const dig = t*.55, ex = excavator(DIG, dig);
  if (t < 47.91){
    const C = t < 46.61 ? camAt(t, [[45.22, [9, 6.5, 11], [-.5, .5, 0], 40], [46.61, [8, 5.5, 9.5], [-1, .5, 0], 38]], {punch: [[45.32, .06, .25]]})
                       : camAt(t, [[46.61, [6.5, 2.2, 9.5], [-2.5, 2.5, -12], 46], [47.91, [6.0, 2.1, 8.8], [-2.5, 2.4, -12], 44]], {punch: [[47.44, .05, .25]]});
    landFrame(c, C, t, [ex, person([3.2, 0, 2.6], -2.2, t)], {inPit: [fossil(t, 0)]});
    label(c, '1965', W/2, 640, 200, tin(t, 45.32, 45.6)); label(c, 'CLEVELAND', W/2, 820, 120, tin(t, 47.44, 47.7));
    return; }
  if (t < 49.67){ // down into the trench: the shale, and in it the skull
    const C = camAt(t, [[47.91, [.8, 3.2, 5.0], [.2, -.8, -1.2], 44], [49.05, [1.0, -.55, 1.15], [.2, -1.45, -1.2], 46, 'io'], [49.67, [.95, -.6, 1.05], [.2, -1.45, -1.2], 42]], {shake: [[47.91, 14, .4]], punch: [[49.05, .06, .3]]});
    landFrame(c, C, t, [ex], {inPit: [fossil(t, bump(t, 49.05, .6))]});
    return; }
  // the 22-year-old runs in, saves a plate and runs; the asphalt and the roller arrive behind him
  const road = t < 51.99 ? 14 : lerp(14, PIT.x0 - .2, easeIn(tin(t, 51.99, 53.1)));
  if (t < 51.99){
    const k = tin(t, 49.67, 50.8), carry = t > 51.01, pp = t < 51.01 ? [lerp(5.5, 1.4, easeOut(k)), 0, lerp(3.4, 1.65, easeOut(k))] : [lerp(1.4, 3.6, tin(t, 51.2, 51.99)), 0, lerp(1.65, 3.0, tin(t, 51.2, 51.99))];
    const C = camAt(t, [[49.67, [7.4, 2.6, 8.2], [2.4, .8, 1.4], 42], [50.81, [6.4, 2.2, 7.2], [1.8, .7, 1.4], 40], [51.99, [6.8, 2.3, 7.6], [2.4, .8, 1.2], 42]], {punch: [[49.85, .06, .25], [51.01, .06, .25]]});
    landFrame(c, C, t, [ex, person(pp, t < 51.01 ? yawTo(1.4 - 5.5, 1.65 - 3.4) : yawTo(2.2, 1.35), t, {run: t < 50.8 || t > 51.2 ? 1 : 0, crouch: bump(t, 50.8, .45), carry})], {inPit: [fossil(t, 0)]});
    label(c, '22', 300, 700, 260, tin(t, 49.85, 50.1)*(1 - tin(t, 51.8, 51.99)));
    return; }
  const C = camAt(t, [[51.99, [11, 6, 8.5], [1, 0, 0], 40], [53.27, [10, 5.4, 7.6], [0, 0, 0], 38]], {shake: [[52.6, 10, .4]]});
  const pp = [lerp(3.6, 6.5, tin(t, 51.99, 53.27)), 0, lerp(3.0, -1.5, tin(t, 51.99, 53.27))];
  landFrame(c, C, t, [ex, roller([road + .2, 0, 0]), person(pp, yawTo(2.9, -4.5), t, {run: 1, carry: true})], {road, inPit: [fossil(t, 0)]});
};
function fossil(t, glow){ const sp = D.morphSp({...F1, armorAll: 1});
  const ob = fishObj(sp, [-.6, -1.5, -1.69], .5, 2.6, {gape: .25, armor: [1, 1, 1, 1, 1], blades: 1, fossil: true, headOnly: true, u0: .7, swim: 0, ph: 0, line: 4, emit: glow > .01 ? '#9BFF5A' : null, emitK: .35*glow});
  ob.z = 5e5; return ob; }

// =====================================================================================================
//  53.27–55.65  "Now that shark tries a bite… and gives up."
// =====================================================================================================
const KP = [0, 2.0, 0];
S.d3Shark = (c, t) => {
  const k = easeIn(tin(t, 53.6, 54.22)), bo = easeOut(tin(t, 54.22, 54.9)), fl = easeIn(tin(t, 54.88, 55.65));
  let shP = t < 54.22 ? [lerp(5.0, 2.2, k), lerp(2.6, 2.3, k), lerp(-2.6, -.25, k)] : [lerp(2.2, 3.2, bo), lerp(2.3, 2.7, bo), lerp(-.25, -1.2, bo)];
  if (t > 54.88) shP = [lerp(3.2, -3.5, fl), lerp(2.7, 4.6, fl), lerp(-1.2, -6.5, fl)];
  const yaw = t < 54.22 ? yawTo(-2.8, 2.35) : t < 54.88 ? yawTo(1, -1) + Math.sin(t*25)*.4 : yawTo(-6.7, -5.3);
  const C = camAt(t, [ok(53.27, KP, 60, 8, 5.2, 44), ok(54.22, KP, 65, 6, 4.6, 40), ok(55.65, KP, 75, 10, 5.8, 42)], {shake: [[54.22, 34, .35]], punch: [[54.22, .12, .3]]});
  const objs = [...world(t), fishObj(D.morphSp({...F1, armorAll: 1}), KP, 0, 4, {ph: t*2.5, swim: .03, gape: .15 + .3*bump(t, 54.4, .8), armor: [1, 1, 1, 1, 1], blades: 1, look: [.7, .2], line: 5}),
    fishObj(SHARK, shP, yaw, 2, {ph: t*(t > 54.88 ? 24 : 15), gape: t < 54.22 ? .9 : .2, swim: t > 54.88 ? .12 : .07, line: 4.5})];
  seaFrame(c, C, t, objs, {env: ENV_WIDE});
  const q = scr(C, [1.95, 2.3, -.1]); burst(c, q[0], q[1], t, 54.22, 140, '255,255,255', 11); sparks(c, q[0], q[1], t, 54.22, 16, 260, 91); flash(c, t, 54.22, .35, .14);
};

// =====================================================================================================
//  55.65–58.59  "And so, fix by fix, your goldfish turned into…" — each fix glows in turn; then the goldfish, and the whole change at once
// =====================================================================================================
S.d3Recap = (c, t) => {
  if (t < 57.47){
    const C2 = camAt(t, tt => { const ang = lerp(1.15, .45, ease(tin(tt, 55.65, 57.47))); return {p: [HP[0] + Math.cos(ang)*6.2, 2.4, HP[2] + Math.sin(ang)*6.2], l: [.5, 1.8, 0], fov: 44}; },
      {punch: [[56.26, .05, .2], [56.67, .05, .2], [56.84, .05, .2], [57.05, .05, .2]]});
    const glow = {size: bump(t, 56.26, .45), helmet: bump(t, 56.67, .45), mouth: bump(t, 56.84, .45), blades: bump(t, 57.05, .45)};
    seaFrame(c, C2, t, [...world(t), fishObj(D.morphSp({...F1, armorAll: 1}), HP, .1, 4, {ph: t*2.5, swim: .03, gape: .25 + .5*bump(t, 56.84, .5), armor: [1, 1, 1, 1, 1], blades: 1, glow, line: 5})], {env: ENV_WIDE});
    return; }
  // the goldfish again for a beat, then the whole change at once as the camera flies back
  const st = stage(t), size = lerp(.1, 4, st.lenM || 0);
  const C = camAt(t, [[57.47, [.16, 1.72, .5], [0, 1.7, 0], 40], [57.9, [.15, 1.72, .46], [0, 1.7, 0], 40], [58.5, [3.65, .9, 3.25], [1.25, 1.95, .2], 45, 'oo'], [58.59, [3.67, .86, 3.27], [1.25, 1.95, .2], 45.7]],
    {punch: [[57.47, .1, .25]], shake: [[57.9, 18, .5]]});
  seaFrame(c, C, t, [...world(t), morphObj(st, HP, .05*tin(t, 57.9, 58.5), {size, ph: t*6, swim: .05, gape: .3, look: [.6, .2], line: 5})], {env: ENV_WIDE});
  ghost(c, C, () => fishObj(D.morphSp({...F1, armorAll: 1}), HP, .05*tin(t, 57.9, 58.5), 4, {ph: t*3, swim: .03, gape: .3, armor: [1, 1, 1, 1, 1], blades: 1, line: 4}), tin(t, 57.95, 58.05)*(1 - tin(t, 58.25, 58.5))*.9);
  flash(c, t, 57.47, .5, .15);
};
S.d3Loop = (c, t) => { hero(c, Math.min(0, t - TOTAL), t); };
// shared with dunk3d-v3.js (v3 replays some of these scenes on a new voice, and reuses the helpers)
window.D3S = {stage, camAt, ok, scr, label, mline, qmarks, burst, sandCloud, splash, shade, vig, flash, sparks, inset, mouthW, world, school, slab, fossil,
  yawTo, dec, opn, ENV_WIDE, ENV_DARK, ENV_TOP, ENV_HERO, ENV_AIR, hero, heroCam, heroObjs, HP, GP, GH, PLATE_T, FNT};

// the thumbnail: the goldfish in front of the predator's open jaws, "×40"
S.d3Thumb = (c, t) => {
  const C = L3.cam([4.3, 1.0, 3.9], [1.1, 1.95, .25], 42);
  const objs = [...world(1, {school: false}), fishObj(D.morphSp({...F1, armorAll: 1}), HP, .05, 4, {ph: 3.5, swim: .045, gape: .95, armor: [1, 1, 1, 1, 1], blades: 1, look: [.6, .1], line: 5}),
    fishObj(GOLD, [3.0, 1.44, 2.2], 2.42, .3, {ph: 2, swim: .06, gape: .45, look: [-.9, .1], line: 5})];
  seaFrame(c, C, 1, objs, {rayA: .1}); vig(c, .4);
  label(c, '×40', W/2, 520, 300, 1);
};
})();
