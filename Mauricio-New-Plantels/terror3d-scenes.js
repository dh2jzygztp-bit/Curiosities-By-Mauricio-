// terror3d-scenes.js: the scenes of "parakeet → terror bird" (toon 3D, terror3d-art.js). Word times come from window.TBT (written by
// parakeet-terror-bird/gen.js). Each fix: the part that changes is orange while it changes, then takes the terror bird's colour when it is named.
(function(){
'use strict';
const {M, rgb, css, vmix, clamp, lerp} = L3;
const T = T3D, D = D3, X = D3S;
const {ease, easeOut, easeIn, backOut, tin, popIn, bump} = D;
const {camAt, scr, label, mline, qmarks, burst, flash, vig, shade, sparks, inset, FNT} = X;
const W = 1080, H = 1920, TAU = Math.PI*2, DEG = Math.PI/180;
const S = (window.ANI = window.ANI || {scenes: {}}).scenes;
const A = k => { const v = (window.TBT || {})[k]; if (v == null) throw new Error('TBT.' + k); return v; };
const dec = (t, t0, d) => t < t0 ? 0 : Math.exp(-(t - t0)/d);
const opn = (t, a, da, b, db) => tin(t, a, a + da)*(1 - tin(t, b, b + db));
const ENV = T.ENV_PAMPA;

// ---------------------------------------------------------------- the transformation through the video
function stepper(t, ts, vals){ let v = vals[0]; for (let i = 0; i < ts.length; i++) if (t >= ts[i]) v = lerp(vals[i], vals[i + 1], clamp(popIn(t, ts[i], .28), 0, 1.12)); return v; }
function stateAt(t){
  const tot = A('total');
  if (t < .5 || t >= tot - .8) return {...T.STATE(5), hl: {}};
  const g = stepper(t, [A('grows'), A('past'), A('two'), A('meters')], [0, .3, .55, .8, 1]);
  const st = {g: Math.min(1.06, g),
    wings: ease(tin(t, A('wings'), A('shrink') + .45)), legs: ease(tin(t, A('legs'), A('stretch') + .45)),
    head: stepper(t, [A('head3'), A('grows3'), A('seventy'), A('centimeters')], [0, .25, .5, .8, 1]),
    skull: ease(tin(t, A('fuses'), A('solid') + .3)), kick: ease(tin(t, A('become'), A('weapons') + .4))};
  st.cg = ease(tin(t, A('lab1'), A('lab1') + .55)); st.cw = st.cl = ease(tin(t, A('lab2'), A('lab2') + .55)); st.ch = ease(tin(t, A('lab3'), A('lab3') + .55));
  st.cs = ease(tin(t, A('lab4'), A('lab4') + .55)); st.ck = ease(tin(t, A('lab5'), A('lab5') + .55));
  const pul = .85 + .15*Math.sin(t*9);
  st.hl = {body: opn(t, A('so1') - .05, .2, A('lab1') + .25, .4)*pul, legs: opn(t, A('so2') - .05, .2, A('lab2') + .25, .4)*pul, head: opn(t, A('so3') - .05, .2, A('lab3') + .25, .4)*pul,
    skull: opn(t, A('so4') - .05, .2, A('lab4') + .25, .4)*pul, kick: opn(t, A('so5') - .05, .2, A('lab5') + .25, .4)*pul};
  if (t >= A('andso')){ const f0 = A('fix9'), f1 = A('turned9'), step = (f1 - f0)/5; ['body', 'legs', 'head', 'skull', 'kick'].forEach((k, i) => { st.hl[k] = bump(t, f0 + i*step*.9, step*1.4)*.9; }); }
  return st;
}
// framing: a camera key {p, l, fov} that fits a box (centre m, vertical extent hv, horizontal extent hh) seen from az (deg around y; 90 = from +z) and el (deg up)
function fitK(m, hv, hh, az, el, fov = 44, marg = 1.15){ const need = Math.max(hv, hh*16/9)*marg, d = need/(2*Math.tan(fov*DEG/2)), a = az*DEG, ce = Math.cos(el*DEG);
  return {p: [m[0] + Math.cos(a)*ce*d, Math.max(.12, m[1] + Math.sin(el*DEG)*d), m[2] + Math.sin(a)*ce*d], l: m, fov}; }
const key = (t, k, e, cut) => [t, k.p, k.l, k.fov, e, cut];
const camK = k => L3.cam(k.p, k.l, k.fov);
const yd = y => y/DEG;   // a yaw in degrees (the bird faces az = yd(yaw))
// the whole bird
function fullK(P, pos, az, el, fov = 44, marg = 1.15, o = {}){ const top = P.top[1] - pos[1], hh = Math.hypot(P.front[0] - P.back[0], P.front[2] - P.back[2]);
  return fitK([pos[0] + (o.dx || 0), pos[1] + top*(o.ly ?? .52), pos[2] + (o.dz || 0)], top*(o.hv ?? 1.05), hh*(o.hh ?? .9), az, el, fov, marg); }
// the head and beak
const mid = (a, b) => [(a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function headK(P, az, el, fov = 38, marg = 1.3){ const L = dist(P.head, P.tip); return fitK(mid(P.head, P.tip), L*1.4, L*1.6, az, el, fov, marg); }
const bird = (t, pos, yaw, pose = {}, o = {}) => T.birdObj(o.st || stateAt(t), pos, yaw, pose, o);
const bpts = (t, pos, yaw, pose = {}, st) => T.birdPts(st || stateAt(t), pos, yaw, pose);
// camera key orbiting a target point: az = degrees around y from +x, el = degrees up
function orb(t, P, az, el, d, fov, e, cut, look){ const a = az*DEG, c = Math.cos(el*DEG); return [t, [P[0] + Math.cos(a)*c*d, P[1] + Math.sin(el*DEG)*d, P[2] + Math.sin(a)*c*d], look || P, fov, e, cut]; }
const world = (t, o = {}) => T.pampa(t, o.ctr || [0, 0, 0], o);
function frame(c, C, t, objs, o = {}){ T.landFrame(c, C, t, objs, {...o, decals: (g, CC, env) => { (o.shadows || []).forEach(s => T.shadowOf(g, CC, env, ...s)); if (o.decals) o.decals(g, CC, env); }}); }
function dust(c, x, y, t, t0, R = 260, seed = 4){ const u = (t - t0)/1.1; if (u < 0 || u > 1) return; const r = L3.rng(seed); c.save();
  for (let i = 0; i < 18; i++){ const a = Math.PI + r()*Math.PI, d = R*(.3 + r()*.9)*easeOut(u), rr = (30 + r()*70)*(.5 + u);
    c.globalAlpha = .5*(1 - u)*(.5 + r()*.5); c.fillStyle = '#D8C9A0'; c.beginPath(); c.arc(x + Math.cos(a)*d*1.5, y + Math.sin(a)*d*.3 - u*50, rr, 0, TAU); c.fill(); } c.restore(); }
function pow(c, txt, x, y, t, t0, size = 150, col = '#FFE14A'){ const u = tin(t, t0, t0 + .12)*(1 - tin(t, t0 + .5, t0 + .7)); if (u <= 0) return;
  c.save(); c.translate(x, y); c.rotate(-.12); c.scale(.6 + .4*backOut(tin(t, t0, t0 + .2)), .6 + .4*backOut(tin(t, t0, t0 + .2))); c.globalAlpha = clamp(u*3);
  c.beginPath(); for (let i = 0; i < 24; i++){ const a = i/24*TAU, r = (i % 2 ? .62 : 1)*size*1.25; c.lineTo(Math.cos(a)*r*1.25, Math.sin(a)*r*.8); } c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 10; c.strokeStyle = '#1A1A1A'; c.stroke();
  c.font = `900 ${size*.62}px ${FNT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#1A1A1A'; c.strokeText(txt, 0, 6); c.fillStyle = '#FFFFFF'; c.fillText(txt, 0, 6); c.restore(); }
function bang(c, x, y, t, t0){ label(c, '!', x, y - 30*easeOut(tin(t, t0, t0 + .2)), 220, tin(t, t0, t0 + .18), {pal: [[0, '#FFFFFF'], [1, '#FFE0A0']]}); }
// a measuring line between two world points with a label (live text)
function measure(c, C, a, b, txt, u, o = {}){ if (u <= 0) return; const A2 = scr(C, a), B2 = scr(C, b); mline(c, A2, B2, u, {w: 9, tick: 26}); label(c, txt, (A2[0] + B2[0])/2 + (o.dx || 0), (A2[1] + B2[1])/2 + (o.dy ?? 110), o.size || 120, u); }
// a person's silhouette, 1.8 m, standing at world point p (for "taller than you")
function person(c, C, p, u, o = {}){ if (u <= 0) return; const f = scr(C, p), hd = scr(C, [p[0], p[1] + 1.8, p[2]]), h = f[1] - hd[1]; if (h < 10) return;
  c.save(); c.globalAlpha *= clamp(u*3); c.translate(f[0], f[1]); const s = h/180*(.4 + .6*backOut(u)); c.scale(s, s);
  c.fillStyle = o.col || 'rgba(255,255,255,.92)'; c.strokeStyle = '#1A2430'; c.lineWidth = 5;
  c.beginPath(); c.arc(0, -165, 14, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-20, -148); c.lineTo(20, -148); c.lineTo(24, -82); c.lineTo(14, -82); c.lineTo(12, 0); c.lineTo(2, 0); c.lineTo(0, -72); c.lineTo(-2, 0); c.lineTo(-12, 0); c.lineTo(-14, -82); c.lineTo(-24, -82); c.closePath(); c.fill(); c.stroke();
  c.restore(); label(c, '1.8 M', f[0], hd[1] - 60, 70, u, {pal: [[0, '#FFFFFF'], [1, '#E6EEF5']]}); }
// a big orange progress bar ("sixty percent")
function pbar(c, x, y, k, u){ if (u <= 0) return; const w = 640, h = 70, sc = .3 + .7*backOut(u);
  c.save(); c.globalAlpha *= clamp(u*4); c.translate(x, y); c.scale(sc, sc);
  const rr = () => { c.beginPath(); c.roundRect(-w/2, -h/2, w, h, h/2); };
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 6; rr(); c.fillStyle = '#FFFFFF'; c.fill(); c.shadowColor = 'rgba(0,0,0,0)';
  if (k > .01){ c.save(); rr(); c.clip(); const g = c.createLinearGradient(0, -h/2, 0, h/2); g.addColorStop(0, '#FFC06A'); g.addColorStop(1, '#FF7A12'); c.fillStyle = g; c.fillRect(-w/2, -h/2, w*k, h); c.restore(); }
  c.lineWidth = 9; c.strokeStyle = '#14202B'; rr(); c.stroke(); c.restore();
  label(c, Math.round(k*100) + ' %', x + (k - .5)*w*sc, y + 110, 100, u, {pal: [[0, '#FFE1B0'], [1, '#FF8A1F']]}); }
// cracks over a screen point (the skull cracking)
function cracks(c, x, y, R, u, seed = 3){ if (u <= 0) return; const r = L3.rng(seed); c.save(); c.strokeStyle = '#FF3B2A'; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 6; i++){ let a = r()*TAU, px = x, py = y; c.lineWidth = 9*(1 - i*.08); c.beginPath(); c.moveTo(px, py);
    for (let k = 0; k < 4; k++){ const l = R*(.25 + r()*.2)*clamp(u*4 - k); if (l <= 0) break; a += (r() - .5)*1.1; px += Math.cos(a)*l; py += Math.sin(a)*l; c.lineTo(px, py); } c.stroke(); } c.restore(); }

// the orange ghost of the final form (its own layer, evenly see-through)
let GL2 = null;
function oghost(c, C, ob, a){ if (a <= 0) return; if (!GL2 || GL2.width !== c.canvas.width){ GL2 = document.createElement('canvas'); GL2.width = c.canvas.width; GL2.height = c.canvas.height; }
  const g = GL2.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, GL2.width, GL2.height); g.save(); L3.rollFrame(g, C);
  const E = {...ENV, fog: rgb('#FFB060'), fogD: 1e9, fogMax: 0, shadowK: .72, shadowTint: rgb('#C8560E'), dotA: 0, line: rgb('#FFF2DE')};
  ob.parts.forEach(p => { p.col = rgb('#FF9A3A'); p.emit = null; p.emitK = 0; p.mono = true; }); L3.render(g, [ob], C, E); g.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, a)*.6; c.drawImage(GL2, 0, 0); c.restore(); }

// ---------------------------------------------------------------- 2D icons for the "It's like…" circles
function iconPlane(c, R, t){ c.fillStyle = '#BFE6FF'; c.fillRect(-R, -R, 2*R, 2*R); c.fillStyle = '#8B6A44'; c.fillRect(-R, 70, 2*R, R);
  c.save(); c.translate(0, 10); c.rotate(.04*Math.sin(t*20)); c.fillStyle = '#F4F7FA'; c.strokeStyle = '#22303C'; c.lineWidth = 7;
  c.beginPath(); c.ellipse(0, 0, 170, 34, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-20, -10); c.lineTo(-80, -110); c.lineTo(-40, -110); c.lineTo(50, -10); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-150, -5); c.lineTo(-180, -70); c.lineTo(-150, -70); c.lineTo(-115, -10); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4A90C8'; for (let i = 0; i < 5; i++){ c.beginPath(); c.arc(-60 + i*36, -6, 9, 0, TAU); c.fill(); } c.restore();
  for (const x of [-60, 70]){ c.save(); c.translate(x, 70); c.rotate(t*14); c.fillStyle = '#2A2A2A'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); c.strokeStyle = '#888'; c.lineWidth = 5; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke(); c.restore();
    c.fillStyle = 'rgba(90,60,30,.8)'; for (let i = 0; i < 4; i++){ const k = (t*3 + i*.25) % 1; c.beginPath(); c.arc(x - 30 - k*60, 60 - k*50, 10*(1 - k), 0, TAU); c.fill(); } } }
function iconLion(c, R, t){ c.fillStyle = '#FFE9C2'; c.fillRect(-R, -R, 2*R, 2*R);
  c.save(); c.translate(-40, -10); c.fillStyle = '#B8742C'; c.beginPath(); c.arc(0, 0, 105, 0, TAU); c.fill(); c.fillStyle = '#E8A84C'; c.beginPath(); c.arc(0, 8, 66, 0, TAU); c.fill();
  c.fillStyle = '#2A1A10'; c.beginPath(); c.arc(-24, -6, 8, 0, TAU); c.arc(24, -6, 8, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-14, 22); c.lineTo(14, 22); c.lineTo(0, 36); c.closePath(); c.fill();
  c.strokeStyle = '#2A1A10'; c.lineWidth = 5; c.beginPath(); c.arc(-26, -16, 12, Math.PI*1.1, Math.PI*1.9); c.stroke(); c.beginPath(); c.arc(26, -16, 12, Math.PI*1.1, Math.PI*1.9); c.stroke(); c.restore();
  c.save(); c.translate(90, 120); c.fillStyle = '#E04A3A'; c.strokeStyle = '#3A1A14'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 90, 26, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#E8C878'; for (let i = 0; i < 14; i++){ c.beginPath(); c.ellipse(-60 + (i*37 % 120), -8 - (i % 3)*6, 7, 4, i, 0, TAU); c.fill(); } c.restore();
  label(c, '?', 120, -90, 120, 1, {pal: [[0, '#FFFFFF'], [1, '#FFE0A0']], rot: .15 + Math.sin(t*4)*.08}); }
function iconGlass(c, R, t, t0){ c.fillStyle = '#E2F2FA'; c.fillRect(-R, -R, 2*R, 2*R); const k = clamp((t - t0)/.6), hit = k > .45;
  c.save(); c.translate(-20, 0); c.rotate(-.9 + .9*easeIn(Math.min(1, k/.45))); c.fillStyle = '#8A5A34'; c.fillRect(-12, -10, 24, 190);
  c.fillStyle = 'rgba(170,225,255,.75)'; c.strokeStyle = '#2C6E9A'; c.lineWidth = 6; c.beginPath(); c.roundRect(-70, -60, 140, 60, 12); c.fill(); c.stroke();
  if (hit){ c.strokeStyle = '#FF3B2A'; c.lineWidth = 6; c.beginPath(); c.moveTo(-50, -50); c.lineTo(-10, -20); c.lineTo(-30, -5); c.moveTo(10, -60); c.lineTo(30, -25); c.lineTo(55, -15); c.stroke(); } c.restore();
  c.fillStyle = '#5A5A62'; c.fillRect(60, 60, 18, 120); c.fillRect(40, 52, 58, 14);
  if (hit){ c.fillStyle = 'rgba(170,225,255,.9)'; for (let i = 0; i < 8; i++){ const a = -2.4 + i*.5, d = 40 + (k - .45)*300; c.beginPath(); c.moveTo(60 + Math.cos(a)*d, 40 + Math.sin(a)*d); c.lineTo(70 + Math.cos(a)*d, 52 + Math.sin(a)*d); c.lineTo(54 + Math.cos(a)*d, 56 + Math.sin(a)*d); c.fill(); } } }
function iconBox(c, R, t, t0){ c.fillStyle = '#FFE2D6'; c.fillRect(-R, -R, 2*R, 2*R); const k = clamp((t - t0)/.8);
  c.save(); c.translate(80, 40); c.fillStyle = '#7A5638'; c.strokeStyle = '#2A1A10'; c.lineWidth = 6; c.beginPath(); c.ellipse(40, 0, 90, 46, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-30, -20); c.lineTo(-80, -100); c.lineTo(-50, -120); c.lineTo(0, -40); c.closePath(); c.fill(); c.stroke();
  const kick = Math.sin(clamp(k*2)*Math.PI); c.save(); c.translate(-40, 20); c.rotate(-.3 - kick*1.1); c.fillRect(-10, 0, 20, 100); c.fillStyle = '#222'; c.fillRect(-14, 92, 28, 18); c.restore();
  for (const x of [60, 110]){ c.fillStyle = '#7A5638'; c.fillRect(x, 30, 18, 90); } c.restore();
  c.save(); c.translate(-110 + 40*kick, -10 - 30*kick); c.rotate(-.4 - kick); c.fillStyle = '#E2342A'; c.strokeStyle = '#4A0E0A'; c.lineWidth = 6; c.beginPath(); c.roundRect(-55, -50, 110, 95, 40); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.fillRect(-55, 30, 110, 26); c.restore();
  if (k > .35 && k < .7) pow(c, 'POW', -40, -110, k, .35, 70); }
function iconHand(c, x, y, s, u){ if (u <= 0) return; c.save(); c.globalAlpha *= clamp(u*3); c.translate(x, y); c.scale(s*(.5 + .5*backOut(u)), s*(.5 + .5*backOut(u)));
  c.fillStyle = '#F2C9A6'; c.strokeStyle = '#5A3A28'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(-160, 30); c.quadraticCurveTo(-170, -40, -120, -50); c.lineTo(120, -50); c.quadraticCurveTo(170, -40, 160, 20); c.quadraticCurveTo(150, 80, 60, 90); c.lineTo(-60, 90); c.quadraticCurveTo(-150, 80, -160, 30); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 4; i++){ c.beginPath(); c.ellipse(-100 + i*62, -50, 28, 40, 0, Math.PI, TAU); c.fill(); c.stroke(); } c.restore(); }
// map of the Americas: the terror birds' range in the south, and Florida
function americas(c, x, y, s, u, t, t0){ if (u <= 0) return; c.save(); c.globalAlpha *= clamp(u*3); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(18,40,64,.86)'; c.beginPath(); c.roundRect(-400, -560, 800, 1120, 50); c.fill();
  const land = (pts, col) => { c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#0E1A24'; c.lineWidth = 6; c.stroke(); };
  land([[-260, -500], [-60, -520], [120, -470], [240, -380], [200, -300], [120, -250], [150, -180], [110, -150], [60, -170], [0, -120], [-40, -60], [-20, -10], [-70, -30], [-150, -120], [-230, -220], [-300, -330], [-320, -430]], '#C9B98A');
  land([[-20, 30], [60, 10], [170, 60], [260, 150], [250, 250], [170, 360], [80, 470], [20, 520], [-10, 450], [-20, 330], [-70, 230], [-90, 130], [-60, 60]], '#B9A672');
  const k = easeOut(tin(t, t0, t0 + 1.2));
  c.fillStyle = 'rgba(255,138,31,.55)'; c.beginPath(); c.ellipse(80, 300, 140, 170, .2, 0, TAU); c.fill();
  c.strokeStyle = '#FF8A1F'; c.lineWidth = 12; c.setLineDash([24, 18]); c.beginPath(); c.moveTo(60, 200); c.quadraticCurveTo(60, -40, lerp(60, 118, k), lerp(200, -158, k)); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#FF8A1F'; c.beginPath(); c.arc(118, -158, 22*clamp(k*2 - .8), 0, TAU); c.fill(); c.restore();
  label(c, 'FLORIDA', x + 210*s, y - 230*s, 80, clamp(k*2 - .8)); }
// a dinosaur silhouette (T. rex) for "after the dinosaurs"
function rex(c, x, y, s, a, col = '#2C2A30'){ if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.fillStyle = col;
  c.beginPath(); c.moveTo(-300, -40); c.quadraticCurveTo(-120, -110, 40, -120); c.lineTo(120, -190); c.lineTo(230, -180); c.lineTo(240, -130); c.lineTo(170, -120); c.lineTo(190, -95); c.lineTo(110, -90);
  c.quadraticCurveTo(80, -40, 60, 0); c.lineTo(30, 40); c.lineTo(50, 140); c.lineTo(80, 150); c.lineTo(0, 160); c.lineTo(-10, 60); c.lineTo(-60, 40); c.lineTo(-90, 150); c.lineTo(-60, 160); c.lineTo(-140, 165); c.lineTo(-130, 40); c.quadraticCurveTo(-220, 10, -300, -40); c.fill();
  c.beginPath(); c.moveTo(70, -60); c.lineTo(110, -40); c.lineTo(100, -30); c.fill(); c.restore(); }
// a scuba diver silhouette with a lamp
function diver(c, x, y, s, rot, t, lamp = true){ c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (lamp){ const g = c.createRadialGradient(120, 10, 10, 260, 40, 260); g.addColorStop(0, 'rgba(255,245,200,.55)'); g.addColorStop(1, 'rgba(255,245,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(110, 0); c.lineTo(420, -120); c.lineTo(420, 180); c.closePath(); c.fill(); }
  c.fillStyle = '#16232A'; c.strokeStyle = '#0A1014'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(0, 0, 95, 26, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(100, -6, 24, 0, TAU); c.fill();
  c.fillStyle = '#E8C23A'; c.beginPath(); c.roundRect(-60, -46, 90, 22, 10); c.fill(); c.fillStyle = '#9FD0E0'; c.beginPath(); c.ellipse(112, -8, 12, 9, 0, 0, TAU); c.fill();
  c.fillStyle = '#16232A'; const k = Math.sin(t*5); for (const sd of [-1, 1]){ c.save(); c.translate(-95, sd*6); c.rotate(sd*.15 + k*.25*sd); c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -14); c.lineTo(-120, 4); c.lineTo(-90, 18); c.closePath(); c.fill(); c.restore(); }
  c.beginPath(); c.moveTo(60, 10); c.lineTo(110, 30); c.lineTo(112, 22); c.lineTo(70, 2); c.fill(); c.restore();
  c.save(); c.fillStyle = 'rgba(220,240,255,.6)'; for (let i = 0; i < 5; i++){ const k2 = (t*.8 + i*.2) % 1; c.beginPath(); c.arc(x + 100*s + Math.sin(i*3 + t)*10, y - 30*s - k2*300, 6 + i, 0, TAU); c.fill(); } c.restore(); }

// =====================================================================================================
//  HERO: the last shot and frame 0 (rewound). The terror bird screams over the fleeing saber-tooth. h in [-1.4, 0].
// =====================================================================================================
const HB = [0, 0, 0], HY = -.35;
function heroObjs(h, t){ const u = clamp((h + 1.4)/1.4), st = {...T.STATE(5), hl: {}}, k = easeOut(u);
  const thy = T.quadObj(T.THYLA, [lerp(-1.3, -2.6, k), 0, lerp(-1.2, -2.9, k)], Math.PI + .5, {ph: t*12, stride: .45, headP: 10}, {line: 3});
  return [...world(t, {n: 70, seed: 5}), bird(t, HB, HY, {gape: lerp(.2, 1, ease(u/.8)), pitch: lerp(5, -18, ease(u)), neck: lerp(0, -8, u), look: [.5, .1]}, {st}), thy]; }
function heroCam(h){ const u = clamp((h + 1.4)/1.4), P = T.birdPts(T.STATE(5), HB, HY, {}); return camK(fullK(P, HB, yd(HY) + 40, 1, lerp(48, 44, ease(u)), lerp(1.25, 1.08, ease(u)), {ly: .56})); }
function heroObjs(h, t){ const u = clamp((h + 1.4)/1.4), st = {...T.STATE(5), hl: {}};
  const thy = T.quadObj(T.THYLA, [lerp(1.6, 4.2, easeOut(u)), 0, lerp(-1.2, -2.8, easeOut(u))], -2.3, {ph: t*12, stride: .45, headP: 10}, {line: 3});
  return [...world(t, {n: 70, seed: 5}), bird(t, HB, -.35, {ph: 0, gape: lerp(.2, 1, ease(u/.8)), pitch: lerp(5, -18, ease(u)), neck: lerp(0, -8, u)}, {st}), thy]; }
function heroCam(h){ const u = clamp((h + 1.4)/1.4); return L3.cam([lerp(-2.6, -2.2, u), lerp(.5, .45, u), lerp(3.6, 3.1, u)], [.6, 1.55, -.3], lerp(48, 44, ease(u))); }
function hero(c, h, t){ const C = heroCam(h); frame(c, C, t, heroObjs(h, t), {shadows: [[0, 0, .7, .35, .4]]});
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'contrast(1.35) saturate(1.2)'; c.drawImage(c.canvas, 0, 0); c.restore(); vig(c, .6); }

// =====================================================================================================
//  0 – turn  "If your parakeet had to survive in prehistoric South America…"
// =====================================================================================================
const PK = [0, .3, 0];   // the parakeet's rock
const pkRock = () => T.rock([0, 0, 0], .32, 11, '#8E8272');
S.tbOpen = (c, t) => {
  if (t < .5){ hero(c, -2.8*t, t); FX.vhsRewind(c, t, t < .42 ? 1 : 1 - (t - .42)/.08); flash(c, t, .44, .45, .1); return; }
  const land = .95, k = tin(t, .5, land), st = {...T.STATE(0), hl: {}};
  const pos = t < land ? [lerp(-.9, 0, easeOut(k)), PK[1] + .45*(1 - easeOut(k)) + Math.sin(k*Math.PI)*.1, lerp(.5, 0, k)] : PK;
  const C = camAt(t, [[.5, [.3, .42, .62], [-.2, .45, 0], 42], [land, [.22, .38, .48], [0, .38, 0], 40], [1.35, [.2, .37, .44], [0, .37, 0], 38], [1.6, [.5, .45, 1.2], [0, .4, 0], 40, 'o'],
    [A('turn') - .02, [2.2, 1.3, 4.6], [-.6, .8, -2], 46, 'io']], {shake: [[land, 22, .3]], punch: [[land, .08, .25], [A('prehistoric'), .05, .3]]});
  const objs = [...world(t, {n: 80, gh: .45}), pkRock(), bird(t, pos, -.3 + Math.sin(t*1.5)*.1, {ph: 0, flap: t < land ? 1 : 0, fph: t*40, gape: .2, look: [.6, .2]}, {st}),
    T.quadObj(T.GLYPTO, [lerp(-3, -1.6, tin(t, 1.2, 3.3)), 0, -3.4], .2, {ph: t*4, stride: .15}), T.quadObj(T.MACRA, [-6, 0, -9], .4, {ph: t*5, stride: .3}), T.quadObj(T.MACRA, [-8, 0, -11], .5, {ph: t*5 + 1, stride: .3})];
  frame(c, C, t, objs, {shadows: [[0, 0, .4, .3, .3], [-2, -3.4, 1.4, .8, .3]]});
  if (t >= land){ const q = scr(C, [0, .05, 0]); dust(c, q[0], q[1], t, land, 200); }
  flash(c, t, .5, .5, .15);
};
// "…it would turn into a terror bird" — the orange ghost of the terror bird towers behind the parakeet
S.tbTurn = (c, t) => {
  const C = camAt(t, [[A('turn'), [.25, .34, .38], [0, .4, 0], 40], [A('terror0') - .05, [.24, .33, .36], [0, .42, 0], 38], [A('terror0'), [.9, .25, 1.9], [-.3, .9, -.4], 50, 'o'], [A('p1'), [.8, .25, 1.7], [-.3, 1.0, -.4], 48]],
    {punch: [[A('terror0'), .08, .3]]});
  const objs = [...world(t, {n: 80, gh: .45}), pkRock(), bird(t, PK, -.15, {gape: .15, look: t < A('terror0') ? [.3, .2] : [-.6, .6], neck: t < A('terror0') ? 0 : -10}, {st: {...T.STATE(0), hl: {}}})];
  frame(c, C, t, objs, {shadows: [[0, 0, .4, .3, .3]]});
  oghost(c, C, T.birdObj({...T.STATE(5), hl: {}}, [-.55, 0, -.6], .25, {gape: .5 + .3*Math.sin(t*3), pitch: -10}), tin(t, A('turn') + .15, A('turn') + .6)*(1 + .4*bump(t, A('terror0'), .4)));
};

// =====================================================================================================
//  Problem one: "your parakeet fits in your hand, and the hunters here have saber teeth. It's a snack."
// =====================================================================================================
S.tbP1 = (c, t) => {
  const tH = A('hunters') - .25, st = {...T.STATE(0), hl: {}};
  if (t < tH){ const C = camAt(t, [[A('p1'), [.3, .3, .5], [0, .35, 0], 40], [tH, [.24, .32, .42], [0, .33, 0], 36]], {punch: [[A('p1'), .1, .25], [A('fits'), .06, .25]]});
    frame(c, C, t, [...world(t, {n: 60, gh: .45}), pkRock(), bird(t, PK, -.3, {gape: .1, look: [.5, -.2]}, {st})], {shadows: [[0, 0, .4, .3, .3]]});
    const q = scr(C, [0, .3, 0]); iconHand(c, q[0], q[1] + 120, 1.4, tin(t, A('fits'), A('fits') + .3)); measure(c, C, [-.09, .32, .06], [.09, .32, .06], '18 CM', tin(t, A('hand'), A('hand') + .3), {dy: 260}); return; }
  const tS = A('snack0') - .1;
  if (t < tS){ // the saber-tooth's face, low and close: the sabers glint on "saber teeth"
    const P0 = [1.6, 0, -.3], Y = Math.PI + .25, fd = [Math.cos(Y), Math.sin(Y)], HD = [P0[0] + fd[0]*.9, .74, P0[2] + fd[1]*.9];
    const C = camAt(t, [[tH, [HD[0] + fd[0]*1.6 - .5, .5, HD[2] + fd[1]*1.6 + 1.1], HD, 42], [tS, [HD[0] + fd[0]*1.2 - .35, .5, HD[2] + fd[1]*1.2 + .8], HD, 38]], {punch: [[A('saber'), .1, .3]], shake: [[A('saber'), 10, .4]]});
    const thy = T.quadObj(T.THYLA, P0, Y, {ph: t*3, stride: .12, headP: -10 + 8*bump(t, A('saber'), .5)});
    frame(c, C, t, [...world(t, {n: 60, gh: .45}), thy], {shadows: [[P0[0], P0[2], .8, .35, .3]]});
    const s1 = scr(C, [P0[0] + fd[0]*1.02, .5, P0[2] + fd[1]*1.02]); sparks(c, s1[0], s1[1], t, A('saber') + .1, 10, 140); flash(c, t, A('saber'), .25, .15); return; }
  // "It's a snack": the saber-tooth looms over the little parakeet
  const C = camAt(t, [[tS, [.12, .45, 2.4], [.2, .52, -.05], 46], [A('so1'), [.12, .43, 2.1], [.2, .52, -.05], 42]], {punch: [[A('snack'), .1, .3]]});
  const thy = T.quadObj(T.THYLA, [1.3, 0, -.15], Math.PI + .1, {ph: t*3, stride: .05, headP: -18});
  frame(c, C, t, [...world(t, {n: 60, gh: .45}), thy, pkRock(), bird(t, PK, .3, {gape: .35, look: [-.4, .8], neck: -12}, {st})], {shadows: [[0, 0, .4, .3, .3], [1.3, -.15, .8, .35, .3]]});
  const q = scr(C, [0, .62, 0]); qmarks(c, q[0] - 60, q[1] - 40, t, A('snack') + .1);
};
// =====================================================================================================
//  FIX 1  "So it grows past two meters, taller than you…" — the whole body orange, growing in pops; a live counter and a person for scale
// =====================================================================================================
S.tbGrow = (c, t) => {
  const st = stateAt(t), P = bpts(t, [0, 0, 0], .15, {}, st), sz = P.top[1], d = Math.max(.6, sz*2.2);
  const C = camAt(t, tt => { const s2 = bpts(tt, [0, 0, 0], .15, {}, stateAt(tt)).top[1], dd = Math.max(.65, s2*2.25); return {p: [dd*.42, s2*.42 + .05, dd], l: [0, s2*.5, 0], fov: 42}; },
    {punch: [[A('grows'), .06, .25], [A('past'), .06, .25], [A('two'), .06, .25], [A('meters'), .08, .3]], shake: [[A('two'), 12, .3], [A('meters'), 18, .35]]});
  const objs = [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .15, {gape: .2, look: [.3, -.3]}, {st})];
  if (t < A('grows') + .3) objs.push(pkRock());
  frame(c, C, t, objs, {shadows: [[0, 0, sz*.35, sz*.2, .35]]});
  const txt = sz < .995 ? Math.round(sz*100) + ' CM' : sz.toFixed(1).replace('.0', '') + ' M';
  const a = scr(C, [-.3*sz, .02, sz*.35]), b = scr(C, [-.3*sz, sz, sz*.35]); mline(c, a, b, tin(t, A('grows'), A('grows') + .25), {w: 9, tick: 26});
  label(c, txt, Math.min(a[0], b[0]) - 40 > 200 ? a[0] - 150 : a[0] + 180, (a[1] + b[1])/2, 120, tin(t, A('grows'), A('grows') + .25));
  person(c, C, [sz*.55, 0, sz*.3], tin(t, A('taller'), A('taller') + .3));
};
S.tbGrowL = (c, t) => { // "This is its GROWTH SPURT": a giant parakeet from below; the saber-tooth backs off
  const st = stateAt(t), yaw = .5, pose = {gape: .4*bump(t, A('growth'), .6), look: [.6, -.4], pitch: -8}, P = bpts(t, [0, 0, 0], yaw, pose, st);
  const C = camAt(t, [key(A('lab1'), fullK(P, [0, 0, 0], yd(yaw) + 55, -5, 48, 1.5, {ly: .55, hh: 1.3})), key(A('but1'), fullK(P, [0, 0, 0], yd(yaw) + 45, -4, 46, 1.35, {ly: .55, hh: 1.3}))], {punch: [[A('growth'), .08, .3]]});
  const k = tin(t, A('growth'), A('but1')), thy = T.quadObj(T.THYLA, [lerp(1.4, 2.0, k), 0, lerp(-1.6, -2.8, k)], Math.PI - .6 + Math.PI*tin(t, A('growth') + .3, A('but1')), {ph: t*8, stride: .3});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], yaw, pose, {st}), thy], {shadows: [[0, 0, .8, .5, .35]]});
};
S.tbFly = (c, t) => { // "but now it can't fly": it flaps, hops, and drops back with a thud
  const t0 = A('but1'), hop = Math.max(0, Math.sin(clamp((t - t0 - .2)/.9)*Math.PI))*.25, land = t0 + 1.1, st = stateAt(t), P = bpts(t, [0, 0, 0], .4, {}, st);
  const C = camAt(t, [key(t0, fullK(P, [0, 0, 0], yd(.4) + 62, 10, 44, 1.45)), key(A('its0'), fullK(P, [0, 0, 0], yd(.4) + 55, 8, 46, 1.55))], {shake: [[land, 22, .4]]});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, hop, 0], .4, {flap: 1, fph: t*22, gape: .3, look: [.2, .8]}, {st})], {shadows: [[0, 0, .8, .5, .35]]});
  const q = scr(C, [0, .05, 0]); dust(c, q[0], q[1], t, land, 320);
  if (t > land){ const h = scr(C, P.head); label(c, '✗', h[0] + 230, h[1] - 40, 220, tin(t, land, land + .2), {pal: [[0, '#FF6A5A'], [1, '#E2241A']]}); }
};
S.tbPlane = (c, t) => { const t0 = A('its0'), st = stateAt(t), P = bpts(t, [0, 0, 0], .4, {}, st);
  const C = camK(fullK(P, [0, 0, 0], yd(.4) + 55, 8, 46, 1.55));
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .4, {flap: .4, fph: t*16, gape: .1}, {st})], {shadows: [[0, 0, .8, .5, .35]]});
  shade(c, .25*tin(t, t0, t0 + .2)); inset(c, W/2, 1180, 260, tin(t, A('grounded') - .3, A('grounded') + .05), (g, R) => iconPlane(g, R, t));
};
// =====================================================================================================
//  FIX 2  "So its wings shrink and its legs stretch to run fifty kilometers an hour…"
// =====================================================================================================
S.tbLegs = (c, t) => {
  const t0 = A('so2'), tRun = A('run') - .1, st = stateAt(t);
  if (t < tRun){ const yaw = .3, P = bpts(t, [0, 0, 0], yaw, {}, st), Pf = bpts(t, [0, 0, 0], yaw, {}, {...st, wings: 1, legs: 1});
    const C = camAt(t, [key(t0, fullK(Pf, [0, 0, 0], yd(yaw) + 80, 8, 44, 1.3)), key(A('legs') - .05, fullK(Pf, [0, 0, 0], yd(yaw) + 75, 8, 42, 1.22)),
      key(A('legs'), fullK(Pf, [0, 0, 0], yd(yaw) + 60, 2, 44, 1.2, {ly: .45})), key(tRun, fullK(Pf, [0, 0, 0], yd(yaw) + 55, 2, 46, 1.25, {ly: .48}))],
      {punch: [[A('wings'), .07, .25], [A('shrink'), .06, .25], [A('legs'), .07, .25], [A('stretch'), .06, .25]]});
    frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], yaw, {gape: .15, look: [.2, -.5]}, {st})], {shadows: [[0, 0, .8, .5, .35]]});
    if (t > A('legs')) measure(c, C, [P.hip[0], .02, P.hip[2] + .5], [P.hip[0], P.hip[1], P.hip[2] + .5], '', tin(t, A('stretch'), A('stretch') + .3), {dy: 0});
    return; }
  // running: tracking from the side, a speedometer filling up to 50 km/h
  const x = (t - tRun)*7, ph = t*15, pos = [x, 0, 0];
  const C = camAt(t, tt => { const xx = (tt - tRun)*7; return {p: [xx - 1.6, 1.0, 5.0], l: [xx + .2, 1.15, 0], fov: 46}; }, {});
  frame(c, C, t, [...world(t, {n: 120, gh: .45, span: 30, ctr: [x, 0, 0]}), bird(t, pos, 0, {ph, stride: .55, gape: .2, neck: 6, pitch: 4}, {st})], {shadows: [[x, 0, .8, .45, .35]]});
  const v = Math.round(50*easeOut(tin(t, A('fifty'), A('hour') + .1))); label(c, v + ' KM/H', W/2, 1450, 140, tin(t, tRun, tRun + .25));
  c.save(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; for (let i = 0; i < 6; i++){ const yy = 700 + i*110, xx = ((t*2400 + i*317) % 1400) - 200; c.beginPath(); c.moveTo(1080 - xx, yy); c.lineTo(1080 - xx - 160, yy); c.stroke(); } c.restore();
};
S.tbStilts = (c, t) => { // "These are its STILTS": it skids to a halt in front of a low camera
  const t0 = A('lab2'), st = stateAt(t), k = easeOut(tin(t, t0 - .1, t0 + .5)), x = lerp(-3.5, 0, k), pose = {ph: t*15, stride: .55*(1 - k), gape: .25, neck: 6*(1 - k), look: [.6, -.3]};
  const Pf = bpts(t, [0, 0, 0], 0, {}, st);
  const C = camAt(t, [key(t0, fullK(Pf, [0, 0, 0], 38, -4, 50, 1.4, {ly: .5, hh: 1.3})), key(A('but2'), fullK(Pf, [0, 0, 0], 48, -3, 46, 1.28, {ly: .5, hh: 1.3}))], {punch: [[A('stilts'), .08, .3]], shake: [[t0 + .45, 12, .3]]});
  frame(c, C, t, [...world(t, {n: 120, gh: .45, span: 30}), bird(t, [x, 0, 0], 0, pose, {st})], {shadows: [[x, 0, .8, .45, .35]]});
  const q = scr(C, [x, .05, 0]); dust(c, q[0] - 60, q[1], t, t0 + .3, 220, 3);
};
S.tbSeeds = (c, t) => { const t0 = A('but2'), st = stateAt(t), pose = {gape: .5*Math.abs(Math.sin(t*9)), pitch: 25, look: [.6, -.6], neck: 8};
  const P = bpts(t, [0, 0, 0], .3, pose, st);
  const C = camAt(t, [key(t0, headK(P, yd(.3) + 90, 4, 38, 1.6)), key(A('its3'), headK(P, yd(.3) + 85, 3, 36, 1.25))], {punch: [[A('seeds'), .1, .3]]});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .3, pose, {st})]);
  const q = scr(C, P.tip); c.save(); c.fillStyle = '#E8C878'; c.strokeStyle = '#5A4020'; c.lineWidth = 4; c.beginPath(); c.ellipse(q[0] + 10, q[1] + 18, 16, 10, .4, 0, TAU); c.fill(); c.stroke(); c.restore();
  sparks(c, q[0], q[1] + 10, t, A('seeds'), 6, 90);
};
S.tbLion = (c, t) => { const t0 = A('its3'), st = stateAt(t), P = bpts(t, [0, 0, 0], .5, {}, st);
  const C = camK(fullK(P, [0, 0, 0], yd(.5) + 60, 8, 46, 1.2));
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .5, {gape: .1, look: [.3, -.3]}, {st})], {shadows: [[0, 0, .8, .45, .35]]});
  shade(c, .25*tin(t, t0, t0 + .2)); inset(c, W/2, 1180, 260, tin(t, A('feeding') - .2, A('feeding') + .1), (g, R) => iconLion(g, R, t));
};
// =====================================================================================================
//  FIX 3  "So its head grows seventy centimeters, the biggest bird skull ever, with a hooked tip…"
// =====================================================================================================
S.tbHead = (c, t) => { const t0 = A('so3'), st = stateAt(t), yaw = Math.PI*.5 - .2, az = yd(yaw) - 90;
  const pose = {gape: .1, look: [.4, 0], pitch: -4}, P = bpts(t, [0, 0, 0], yaw, pose, st);
  if (t < A('with3') - .05){ const Pa = bpts(t, [0, 0, 0], yaw, pose, {...st, head: 0}), Pb = bpts(t, [0, 0, 0], yaw, pose, {...st, head: 1}), Lb = dist(Pb.head, Pb.tip);
    const m = mid(mid(Pa.head, Pa.tip), mid(Pb.head, Pb.tip)), hv = Math.abs(Pb.head[1] - Pa.tip[1]) + Lb*.8;
    const C = camAt(t, [key(t0, fitK(m, hv, Lb*1.5, az, 6, 42, 1.25)), key(A('centimeters') + .3, fitK(m, hv, Lb*1.5, az - 8, 6, 40, 1.15)), key(A('with3'), fitK(m, hv, Lb*1.5, az - 12, 6, 40, 1.1))],
      {punch: [[A('head3'), .06, .25], [A('grows3'), .06, .25], [A('seventy'), .07, .25], [A('centimeters'), .07, .25], [A('biggest'), .08, .3]]});
    frame(c, C, t, [...world(t, {n: 70, gh: .45}), bird(t, [0, 0, 0], yaw, pose, {st})]);
    const L = dist(P.head, P.tip), up = [0, P.p.headR*P.S*1.6, 0], back = [P.head[0] - (P.tip[0] - P.head[0])/L*P.p.headL*.45*P.S, P.head[1] + up[1], P.head[2] - (P.tip[2] - P.head[2])/L*P.p.headL*.45*P.S], tip = [P.tip[0], back[1], P.tip[2]];
    const cm = Math.round(70*clamp(st.head)); measure(c, C, back, tip, cm + ' CM', tin(t, A('seventy') - .1, A('seventy') + .2), {dy: 105});
    if (t > A('biggest') - .05){ const u = tin(t, A('biggest') - .05, A('biggest') + .25); label(c, '#1', 220, 620, 200, u, {rot: -.12}); label(c, 'BIGGEST BIRD SKULL', 540, 1500, 84, tin(t, A('skull3') - .1, A('skull3') + .2)); }
    return; }
  // "with a hooked tip": close on the hook
  const L = dist(P.head, P.tip), C = camAt(t, [key(A('with3') - .05, fitK(P.tip, L*.8, L*1.0, az - 15, 4, 36, 1.6)), key(A('lab3'), fitK(P.tip, L*.8, L*1.0, az - 20, 4, 34, 1.4))], {punch: [[A('hooked'), .1, .3]]});
  frame(c, C, t, [...world(t, {n: 70, gh: .45}), bird(t, [0, 0, 0], yaw, pose, {st})]);
  const q = scr(C, P.tip); sparks(c, q[0], q[1], t, A('hooked') + .05, 12, 160); burst(c, q[0], q[1], t, A('tip3'), 90, '255,190,90');
};
S.tbHook = (c, t) => { const t0 = A('lab3'), st = stateAt(t), P = bpts(t, [0, 0, 0], .9, {}, st); // "This is its MEAT HOOK": it turns to the camera and screams
  const C = camAt(t, [key(t0, fullK(P, [0, 0, 0], yd(.9) + 38, 2, 46, 1.3, {ly: .56, hh: 1.2})), key(A('you4'), fullK(P, [0, 0, 0], yd(.9) + 32, 1, 42, 1.16, {ly: .58, hh: 1.2}))], {punch: [[A('meat'), .1, .3]], shake: [[A('meat'), 14, .5]]});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .9, {gape: ease(tin(t, A('meat') - .15, A('meat') + .1))*(1 - .4*tin(t, A('hook') + .3, A('you4'))), pitch: -15, look: [.4, -.2], neck: -6}, {st})], {shadows: [[0, 0, .8, .45, .35]]});
};
S.tbSixty = (c, t) => { const t0 = A('you4'), st = stateAt(t), P = bpts(t, [0, 0, 0], Math.PI, {}, st); // "You already have sixty percent of your terror bird"
  const C = camAt(t, [key(t0, fullK(P, [0, 0, 0], 95, 8, 44, 1.3, {ly: .46})), key(A('but3'), fullK(P, [0, 0, 0], 92, 7, 42, 1.22, {ly: .46}))], {});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], Math.PI, {gape: .1, look: [.2, 0]}, {st})], {shadows: [[0, 0, .8, .45, .35]]});
  pbar(c, W/2, 560, .6*easeOut(tin(t, A('sixty'), A('percent') + .3)), tin(t, t0 + .05, t0 + .3));
};
S.tbCrack = (c, t) => { const t0 = A('but3'), st = stateAt(t); // "but swing that head sideways and it cracks"
  const sw = Math.sin(clamp((t - A('swing'))/.9)*Math.PI*1.5)*.26*tin(t, A('swing') - .1, A('swing') + .2), pose = {gape: .3, swingZ: sw, yawH: sw*60, look: [.2, 0]};
  const P = bpts(t, [0, 0, 0], Math.PI*.5, pose, st), P0 = bpts(t, [0, 0, 0], Math.PI*.5, {}, st), L = dist(P0.head, P0.tip);
  const C = camAt(t, [key(t0, fitK(P0.head, L*1.6, L*2.4, 112, 8, 40, 1.7)), key(A('its5'), fitK(P0.head, L*1.6, L*2.4, 106, 7, 38, 1.5))], {shake: [[A('cracks'), 26, .5]], punch: [[A('cracks'), .12, .35]]});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], Math.PI*.5, pose, {st})]);
  const q = scr(C, P.head); cracks(c, q[0], q[1], 260, tin(t, A('cracks') - .05, A('cracks') + .3)); flash(c, t, A('cracks'), .45, .25, '255,60,40');
};
S.tbGlass = (c, t) => { const t0 = A('its5'), st = stateAt(t), P = bpts(t, [0, 0, 0], .9, {}, st);
  const C = camK(fullK(P, [0, 0, 0], yd(.9) + 35, 6, 44, 1.2));
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .9, {gape: .2, pitch: 10, look: [0, .3]}, {st})], {shadows: [[0, 0, .8, .45, .35]]});
  shade(c, .25*tin(t, t0, t0 + .2)); inset(c, W/2, 1180, 260, tin(t, A('hammering') - .25, A('hammering') + .05), (g, R) => iconGlass(g, R, t, A('glass') - .2));
};
// =====================================================================================================
//  FIX 4  "So its skull fuses solid, and it strikes straight down, again and again…" — X-ray of the head, then the strikes
// =====================================================================================================

S.tbSkull = (c, t) => { const t0 = A('so4'), st = stateAt(t), yaw = Math.PI*.5;
  if (t < A('and4') - .05){ const pose = {gape: .1, look: [.3, 0]}, P = bpts(t, [0, 0, 0], yaw, pose, st), m = mid(P.head, P.tip);
    const C = camAt(t, [key(t0, headK(P, yd(yaw) + 90, 4, 38, 1.45)), key(A('and4'), headK(P, yd(yaw) + 90, 4, 36, 1.3))], {punch: [[A('fuses'), .08, .3], [A('solid'), .1, .3]]});
    const xr = tin(t, t0 + .05, t0 + .3), fuse = ease(tin(t, A('fuses'), A('solid') + .25));
    frame(c, C, t, [...world(t, {n: 70, gh: .45}), ...(xr < 1 ? [bird(t, [0, 0, 0], yaw, pose, {st})] : [])]);
    T.xray(c, C, bird(t, [0, 0, 0], yaw, pose, {st}), T.skullObjs(st, [0, 0, 0], yaw, pose, fuse, .8*bump(t, A('solid'), .6) + .5*(1 - fuse)*tin(t, A('skull4'), A('skull4') + .2)), xr);
    if (fuse > .97){ const q = scr(C, m); burst(c, q[0], q[1], t, A('solid') + .25, 160, '255,170,80'); }
    label(c, 'X-RAY', 220, 560, 80, tin(t, t0 + .05, t0 + .3), {pal: [[0, '#E6F7FF'], [1, '#8FD6FF']]}); return; }
  // the strikes: head straight down on the prey, again and again
  const hits = [A('strikes'), A('down4'), A('again1'), A('again2')], hk = hits.reduce((v, h) => Math.max(v, bump(t, h - .12, .36)), 0);
  const pose = {gape: .1 + .2*(1 - hk), pitch: lerp(-25, 55, hk), neck: lerp(-10, 25, hk), look: [.6, -.6]}, Y = .15, P = bpts(t, [0, 0, 0], Y, {}, st);
  const tip = bpts(t, [0, 0, 0], Y, {pitch: 55, neck: 25}, st).tip, PREY = [tip[0] + .1, 0, tip[2]];
  const m = [PREY[0]*.5, P.top[1]*.5, PREY[2]*.5];
  const C = camAt(t, [key(A('and4') - .05, fitK(m, P.top[1]*1.15, 1.6, yd(Y) + 70, 6, 44, 1.25)), key(A('lab4'), fitK(m, P.top[1]*1.15, 1.6, yd(Y) + 62, 5, 44, 1.2))], {shake: hits.map(h => [h + .06, 18, .3]), punch: hits.map(h => [h + .06, .05, .2])});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], Y, pose, {st}), T.quadObj(T.RODENT, PREY, 2.6, {ph: t*20, stride: .3})], {shadows: [[0, 0, .8, .45, .35]]});
  hits.forEach(h => { const q = scr(C, [PREY[0], .3, PREY[2]]); if (t > h && t < h + .6) pow(c, 'TOK!', q[0], q[1] - 160, t, h + .06, 110); });
};
S.tbHatchet = (c, t) => { const t0 = A('lab4'), st = stateAt(t), P = bpts(t, [0, 0, 0], .2, {}, st); // "This is its HATCHET": from below, the head high, then the chop
  const k = bump(t, A('hatchet') - .1, .5), pose = {gape: .15, pitch: lerp(-30, 50, k), neck: lerp(-15, 20, k), look: [.6, -.4]};
  const C = camAt(t, [key(t0, fullK(P, [0, 0, 0], yd(.2) + 42, -5, 50, 1.35, {ly: .55, hh: 1.3})), key(A('but4'), fullK(P, [0, 0, 0], yd(.2) + 38, -4, 46, 1.22, {ly: .55, hh: 1.3}))], {punch: [[A('hatchet') + .05, .1, .3]], shake: [[A('hatchet') + .05, 20, .35]]});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .2, pose, {st})], {shadows: [[0, 0, .8, .45, .35]]});
  flash(c, t, A('hatchet') + .05, .3, .15);
};
const MAC = [2.3, 0, -.3];
S.tbFight = (c, t) => { const t0 = A('but4'), st = stateAt(t), rear = bump(t, A('fights') - .2, .9), hitT = A('back4');
  const C = camAt(t, [[t0, [-3.2, 1.3, 3.0], [1.2, 1.3, -.2], 46], [A('its6'), [-2.9, 1.25, 2.7], [1.2, 1.3, -.2], 44]], {shake: [[hitT, 24, .4]], punch: [[hitT, .08, .3]]});
  const stag = clamp(bump(t, hitT, .6)), mac = T.quadObj(T.MACRA, MAC, Math.PI + .1, {rear, kick: 1, ph: t*10, neck: -15*rear});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [-.35*stag, 0, 0], .05, {gape: .3, pitch: -10 - 20*stag, look: [.6, .3], ph: stag*2, stride: .2*stag}, {st}), mac], {shadows: [[0, 0, .8, .45, .35], [MAC[0], MAC[2], .9, .4, .3]]});
  const q = scr(C, [.9, 1.5, -.1]); pow(c, 'BAM!', q[0], q[1], t, hitT, 120, '#FF8A1F');
};
S.tbBox = (c, t) => { const t0 = A('its6'), st = stateAt(t);
  const C = L3.cam([-2.9, 1.25, 2.7], [1.2, 1.3, -.2], 44);
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [-.3, 0, 0], .05, {gape: .2, pitch: -10}, {st}), T.quadObj(T.MACRA, MAC, Math.PI + .1, {ph: t*3, stride: .05})]);
  shade(c, .25*tin(t, t0, t0 + .2)); inset(c, W/2, 1180, 260, tin(t, A('boxing') - .2, A('boxing') + .1), (g, R) => iconBox(g, R, t, A('horse') - .1));
};
// =====================================================================================================
//  FIX 5  "So its legs become weapons that could break bones…" — X-ray of the leg (muscle grows), then the kick
// =====================================================================================================
S.tbKick = (c, t) => { const t0 = A('so5'), st = stateAt(t), yaw = 0;
  if (t < A('break5') - .15){ const P = bpts(t, [0, 0, 0], yaw, {}, st), hip = P.hip, m = [hip[0], hip[1]*.55, hip[2]];
    const C = camAt(t, [key(t0, fullK(P, [0, 0, 0], 95, 5, 42, 1.3, {ly: .48})), key(A('break5') - .15, fullK(P, [0, 0, 0], 88, 4, 40, 1.18, {ly: .45}))], {punch: [[A('legs5'), .07, .25], [A('become'), .07, .25], [A('weapons'), .09, .3]]});
    const xr = tin(t, A('legs5') - .1, A('legs5') + .15)*(1 - tin(t, A('weapons') + .35, A('weapons') + .6));
    frame(c, C, t, [...world(t, {n: 70, gh: .45}), bird(t, [0, 0, 0], yaw, {look: [.3, 0]}, {st})], {shadows: [[0, 0, .8, .45, .35]]});
    const ob = bird(t, [0, 0, 0], yaw, {look: [.3, 0]}, {st}), ek = .6*bump(t, A('weapons'), .6);
    const inner = [{parts: ob.parts.slice(-20).map(q => ({...q, col: rgb('#D8473A'), emit: T.ORANGE, emitK: ek, mono: true, noDots: true})), line: 3, lineCol: '#6A1A14', at: ob.at}];
    T.xray(c, C, bird(t, [0, 0, 0], yaw, {look: [.3, 0]}, {st}), inner, xr);
    const ft = scr(C, P.foot); if (t > A('become')) sparks(c, ft[0] + 40, ft[1], t, A('weapons'), 10, 150);
    return; }
  // the kick: the Macrauchenia gets hit, CRACK
  const hitT = A('break5') + .05, k = bump(t, A('break5') - .2, .55);
  const C = camAt(t, [[A('break5') - .15, [-2.2, .8, 3.4], [1.3, .9, -.2], 46], [A('lab5'), [-2.0, .75, 3.1], [1.3, .9, -.2], 44]], {shake: [[hitT, 30, .45]], punch: [[hitT, .1, .3]]});
  const mac = T.quadObj(T.MACRA, [MAC[0] + .4*clamp((t - hitT)*2), 0, MAC[2]], Math.PI + .1 + .4*clamp((t - hitT)*2), {ph: t*10, stride: .2, neck: -20*clamp((t - hitT)*3)});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .05, {ph: -1.2 + 2.6*k, stride: .9*k, gape: .3, pitch: -5}, {st}), mac], {shadows: [[0, 0, .8, .45, .35], [MAC[0], MAC[2], .9, .4, .3]]});
  const q = scr(C, [1.6, .8, -.2]); pow(c, 'CRACK!', q[0], q[1] - 80, t, hitT, 120); flash(c, t, hitT, .35, .15);
};
S.tbBreaker = (c, t) => { const t0 = A('lab5'), st = stateAt(t); // "This is its BONE BREAKER": low, the foot and its claws; the Macrauchenia limps off
  const C = camAt(t, [[t0, [1.5, .2, 2.1], [.2, .55, 0], 50], [A('what'), [1.6, .22, 2.3], [.2, .65, 0], 46]], {punch: [[A('bone6'), .08, .3]]});
  const mac = T.quadObj(T.MACRA, [lerp(3.5, 6.5, tin(t, t0, A('what'))), 0, -1.5], -.2, {ph: t*12, stride: .4});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .5, {gape: .3*bump(t, A('bone6'), .6), pitch: -10, look: [.5, -.3]}, {st}), mac], {shadows: [[0, 0, .8, .45, .35]]});
};

// =====================================================================================================
//  The real part: "What if I told you that after the dinosaurs, birds like this hunted in Florida?
//  In 1961, two divers found its bone in a river there, and it was named after one of them."
// =====================================================================================================
S.tbReal = (c, t) => { const t0 = A('what'), st = {...T.STATE(5), hl: {}};
  const tD = A('after') - .1, tB = A('birds') - .1, tF = A('hunted') - .1;
  if (t < tB){ // dinosaurs: a T. rex silhouette at sunset, a falling meteor; then it fades
    const C = camK(fullK(bpts(t, [0, 0, 0], .3, {}, st), [0, 0, 0], yd(.3) + 60, 6, 46, 1.25));
    frame(c, C, t, [...world(t, {n: 70, gh: .45}), ...(t < tD ? [bird(t, [0, 0, 0], .3, {gape: .1, look: [.3, 0]}, {st})] : [])], {env: T.ENV_DUSK});
    if (t < tD){ const q = scr(C, [0, 2.4, 0]); qmarks(c, q[0] + 120, q[1] - 40, t, t0 + .15); }
    else { const a = tin(t, tD, tD + .2); shade(c, .35*a); rex(c, 560, 1250, 1.6, a*(1 - tin(t, tB - .25, tB)));
      const m = tin(t, tD, tB); c.save(); c.strokeStyle = 'rgba(255,200,120,.9)'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(1000 - m*500, 200 + m*500); c.lineTo(1100 - m*500, 120 + m*500); c.stroke(); c.restore();
      label(c, 'DINOSAURS', 540, 1650, 100, a, {pal: [[0, '#FFE1B0'], [1, '#FF8A1F']]}); }
    return; }
  if (t < tF){ // "birds like this": the terror bird steps out where the dinosaur was
    const P = bpts(t, [0, 0, 0], .4, {}, st), C = camAt(t, [key(tB, fullK(P, [0, 0, 0], yd(.4) + 55, 4, 46, 1.2)), key(tF, fullK(P, [0, 0, 0], yd(.4) + 50, 4, 44, 1.12))], {punch: [[A('birds'), .07, .3]]});
    frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .4, {ph: t*6, stride: .25, gape: .25, look: [.4, -.2]}, {st})], {shadows: [[0, 0, .8, .45, .35]]}); return; }
  if (t < A('in7') - .02){ // "hunted in Florida": the map of the Americas
    const C = camK(fullK(bpts(t, [0, 0, 0], .4, {}, st), [0, 0, 0], yd(.4) + 50, 4, 44, 1.12)); frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], .4, {gape: .1}, {st})]);
    shade(c, .4*tin(t, tF, tF + .2)); americas(c, W/2, 1020, 1.05, tin(t, tF, tF + .3), t, A('florida') - .3); return; }
  // 1961, the river: two divers with lamps, and a big bird bone in the mud
  const C = camAt(t, [[A('in7'), [0, 1.3, 3.6], [0, .4, 0], 46], [A('named'), [0, 1.0, 2.8], [0, .3, 0], 42], [A('named') + .01, [0, 1.0, 2.8], [0, .3, 0], 42], [A('now'), [0, .9, 2.6], [0, .3, 0], 40]]);
  const RIV = {...L3.ENV, fog: rgb('#3F5A3A'), fogD: 5, deep: rgb('#1E2E1C'), up: rgb('#5C7A4A'), sand: rgb('#5A5438'), sandFar: rgb('#3A3E2A'), surfY: 3, shadowTint: rgb('#1A2414')};
  c.save(); L3.sea(c, C, RIV, t, {}); L3.caustics(c, C, RIV, t, {cell: .7, n: 16, a: .2, col: '#CFE0B0'});
  const bone = T.tube([[-.45, .12, 0], [0, .1, 0], [.45, .14, 0]], [[.11, .1], [.06, .06], [.12, .1]], 10, (u, v, i) => rgb(u > .1 && u < .9 ? '#E9DFC6' : '#D6CAA8'));
  L3.render(c, [{parts: [{mesh: bone, M: M.chain(M.T(0, 0, 0), M.RY(.3)), col: rgb('#E9DFC6'), emit: T.ORANGE, emitK: .5*bump(t, A('bone7'), .8)}], line: 4, at: [0, .1, 0]}, T.rock([.9, 0, -.6], .4, 3, '#4A4A34'), T.rock([-1.1, 0, -.4], .5, 4, '#4A4A34')], C, RIV); c.restore();
  const dk = tin(t, A('two7'), A('divers') + .3); diver(c, lerp(-300, 180, dk), 760, 1.3, .35, t); diver(c, lerp(1400, 980, dk), 640, -1.25, -.25, t);
  label(c, '1961 · FLORIDA', 540, 520, 110, tin(t, A('in7'), A('in7') + .25));
  if (t > A('named') - .1){ const u = tin(t, A('named') - .1, A('named') + .2); shade(c, .3*u); label(c, 'Titanis walleri', 540, 1150, 120, u, {pal: [[0, '#FFFFFF'], [1, '#FFE6C8']]});
    label(c, '= BEN WALLER', 540, 1320, 90, tin(t, A('one8') - .1, A('one8') + .2), {pal: [[0, '#FFE1B0'], [1, '#FF8A1F']]}); }
};

// =====================================================================================================
//  "Now that saber-tooth comes back… and it's the one that runs."
// =====================================================================================================
S.tbBack = (c, t) => { const t0 = A('now'), st = {...T.STATE(5), hl: {}}, tR = A('runs') - .3, see = A('andR');
  const thyX = t < see ? lerp(5, 2.6, easeOut(tin(t, t0, see))) : 2.6 + Math.max(0, t - tR)*6, thyYaw = t < tR ? Math.PI + .15 : -.2;
  const C = camAt(t, [[t0, [5.4, .5, 3.0], [3.3, .65, -.2], 40], [see - .02, [5.0, .45, 2.6], [3.1, .65, -.2], 38], [see, [-3.0, 1.8, 2.8], [1.8, 1.0, -.2], 46, 'o', 1], [A('andso'), [-2.7, 1.7, 2.5], [2.2, 1.0, -.2], 44]],
    {punch: [[see, .08, .3], [A('runs'), .06, .25]]});
  const thy = T.quadObj(T.THYLA, [thyX, 0, -.2], thyYaw, {ph: t*(t > tR ? 16 : 7), stride: t > tR ? .5 : .25, headP: t > see ? -5 : 5});
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], -.1, {gape: ease(tin(t, see, see + .2))*(.9 - .4*tin(t, tR, tR + .5)), pitch: -15, look: [.6, 0]}, {st}), thy], {shadows: [[0, 0, .8, .45, .35]]});
  if (t > see){ const q = scr(C, [thyX, 1.1, -.2]); bang(c, q[0], q[1], t, see + .25); }
};
// "And so, fix by fix, your parakeet turned into a terror bird." — each part glows in turn; the parakeet beside it; the hero shot
S.tbEnd = (c, t) => { const t0 = A('andso'), tot = A('total'), tH = tot - .8;
  if (t >= tH){ hero(c, lerp(-1.4, 0, ease(tin(t, tH, tot - .1))), t); return; }
  const st = stateAt(t), tp = A('parakeet9'), P = bpts(t, [0, 0, 0], Math.PI, {}, st);
  const C = camAt(t, [key(t0, fullK(P, [0, 0, 0], 97, 6, 44, 1.2)), key(tp - .05, fullK(P, [0, 0, 0], 95, 6, 42, 1.12)),
    key(tp, fitK([-.45, P.top[1]*.5, .15], P.top[1]*1.08, 1.6, 72, 4, 46, 1.12), 'io', 1), key(tH, fitK([-.45, P.top[1]*.5, .15], P.top[1]*1.08, 1.6, 78, 4, 46, 1.06))]);
  frame(c, C, t, [...world(t, {n: 80, gh: .45}), bird(t, [0, 0, 0], Math.PI, {gape: .15, look: [.3, .6], pitch: t > tp ? 18 : 0, neck: t > tp ? 10 : 0}, {st}),
    T.rock([-1.0, 0, .35], .32, 11, '#8E8272'), T.birdObj({...T.STATE(0), hl: {}}, [-1.0, .3, .35], -.3, {gape: .2, look: [.5, .8]})], {shadows: [[0, 0, .8, .45, .35]]});
  if (t > tp){ const q = scr(C, [-1.0, .5, .35]); label(c, '18 CM', q[0], q[1] - 170, 70, tin(t, tp, tp + .25)); }
};
S.tbThumb = (c, t) => hero(c, 0, 1.2);
window.TBS = {stateAt, hero};
window.TB3UI = {iconPlane, iconLion, iconGlass, iconBox, americas, rex, diver, pow, pbar, cracks, dust, bang, iconHand};
})();
