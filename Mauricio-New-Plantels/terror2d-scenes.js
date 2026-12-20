// terror2d-scenes.js: the scenes of "parakeet → terror bird" v2 (2D, terror2d-art.js). Word times from window.TBT (parakeet-terror-bird/gen.js).
(function(){
'use strict';
const T = T2D, W = 1080, H = 1920, TAU = Math.PI*2;
const S = (window.ANI = window.ANI || {scenes: {}}).scenes;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a)*u;
// camera: keys [t, x, y, z, curve]; o.p punches [[t, a]], o.sh shakes [[t, px]]
const EZ = {io: u => u*u*(3 - 2*u), o: u => 1 - Math.pow(1 - u, 3), i: u => u*u*u, l: u => u};
function kf(t, K){ if (t <= K[0][0]) return K[0].slice(1, 4); for (let i = 1; i < K.length; i++){ const a = K[i - 1], b = K[i]; if (t <= b[0]){ const f = EZ[b[4] || 'io'](clamp((t - a[0])/((b[0] - a[0]) || 1)));
  return [lerp(a[1], b[1], f), lerp(a[2], b[2], f), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), f))]; } } const L = K[K.length - 1]; return L.slice(1, 4); }
const pk = d => d < 0 ? 0 : d < .07 ? d/.07 : Math.exp(-(d - .07)/.22);
function camAt(t, K, o = {}){ let [x, y, z] = typeof K === 'function' ? K(t) : kf(t, K); for (const [t0, a] of o.p || []) z *= 1 + a*pk(t - t0);
  let sx = 0, sy = 0; for (const [t0, a] of o.sh || []){ const d = t - t0; if (d >= 0 && d < .45){ const k = a*(1 - d/.45); sx += Math.sin(d*90)*k; sy += Math.cos(d*77)*k; } } return {x, y, z, sx, sy}; }
const apply = (c, cm) => { c.translate(W/2 + cm.sx, H/2 + cm.sy); c.scale(cm.z, cm.z); c.translate(-cm.x, -cm.y); };
// frame a box (world x0..x1, y0..y1) so it fills frac of the screen height (or width), centred at screen y sy
function fit(x0, x1, y0, y1, frac = .62, sy = 1080){ const z = Math.min(H*frac/(y1 - y0), W*.9/(x1 - x0)); return [(x0 + x1)/2, (y0 + y1)/2 - (sy - H/2)/z, z]; }
window.T2S = {kf, camAt, apply, fit};

const A = k => { const v = (window.TBT || {})[k]; if (v == null) throw new Error('TBT.' + k); return v; };
const ease = EZ.io, easeOut = EZ.o, easeIn = EZ.i, tin = (t, a, b) => clamp((t - a)/(b - a));
const backOut = u => { u = clamp(u); return 1 + 2.7*Math.pow(u - 1, 3) + 1.7*Math.pow(u - 1, 2); };
const popIn = (t, a, d) => backOut((t - a)/d), bump = (t, a, d) => Math.sin(clamp((t - a)/d)*Math.PI);
const opn = (t, a, da, b, db) => tin(t, a, a + da)*(1 - tin(t, b, b + db));
const U = () => window.D3S, I = () => window.TB3UI;
const lab = (...a) => U().label(...a);
const key = (t, f, e) => [t, f[0], f[1], f[2], e];

// ---------------------------------------------------------------- the transformation through the video (same timeline as the 3D version)
function stepper(t, ts, vals){ let v = vals[0]; for (let i = 0; i < ts.length; i++) if (t >= ts[i]) v = lerp(vals[i], vals[i + 1], clamp(popIn(t, ts[i], .28), 0, 1.12)); return v; }
function stateAt(t){
  if (t < A('so1') - .02) return {...T.STATE(0), hl: {}};
  const g = stepper(t, [A('grows'), A('past'), A('two'), A('meters')], [0, .3, .55, .8, 1]);
  const st = {g: Math.min(1.05, g), wings: ease(tin(t, A('wings'), A('shrink') + .45)), legs: ease(tin(t, A('legs'), A('stretch') + .45)),
    head: stepper(t, [A('head3'), A('grows3'), A('seventy'), A('centimeters')], [0, .25, .5, .8, 1]),
    skull: ease(tin(t, A('fuses'), A('solid') + .3)), kick: ease(tin(t, A('become'), A('weapons') + .4))};
  st.cg = ease(tin(t, A('lab1'), A('lab1') + .55)); st.cw = st.cl = ease(tin(t, A('lab2'), A('lab2') + .55)); st.ch = ease(tin(t, A('lab3'), A('lab3') + .55));
  st.cs = ease(tin(t, A('lab4'), A('lab4') + .55)); st.ck = ease(tin(t, A('lab5'), A('lab5') + .55));
  const pul = .85 + .15*Math.sin(t*9);
  st.hl = {body: opn(t, A('so1') - .05, .2, A('lab1') + .25, .4)*pul, legs: opn(t, A('so2') - .05, .2, A('lab2') + .25, .4)*pul, head: opn(t, A('so3') - .05, .2, A('lab3') + .25, .4)*pul,
    skull: opn(t, A('so4') - .05, .2, A('lab4') + .25, .4)*pul, kick: opn(t, A('so5') - .05, .2, A('lab5') + .25, .4)*pul};
  if (t >= A('andso')){ const f0 = A('fix9'), step = (A('turned9') - f0)/5; ['body', 'legs', 'head', 'skull', 'kick'].forEach((k, i) => { st.hl[k] = bump(t, f0 + i*step*.9, step*1.4)*.9; }); }
  return st;
}
const FIN = () => ({...T.STATE(5), hl: {}});
const hOf = st => T.sizePx(st);
// a box around the bird at x (facing dir)
function fb(st, x, frac = .6, sy = 1110, dx = 0){ const h = hOf(st); return fit(x - h*.52 + dx, x + h*.64 + dx, -h*1.02, h*.05, frac, sy); }
function frame(c, t, cm, fn, o = {}){ c.save(); apply(c, cm); T.pampa(c, cm, t, o); fn(cm.z); c.restore(); }
const P2 = (cm, p) => T.scr2(cm, p[0], p[1]);
const ROCK = 120;   // the parakeet's rock (width px)
const rockTop = -ROCK*.42*.97;

// =====================================================================================================
//  0 – turn: the parakeet falls onto its rock; at "terror bird" the terror bird, fully formed, lands beside it
// =====================================================================================================
const LAND = .95, TBX = 400;
S.t2Open = (c, t) => {
  const st0 = {...T.STATE(0), hl: {}}, fall = clamp(t/LAND), by = t < LAND ? lerp(-1500, rockTop, fall*fall) : rockTop;
  const fallCam = tt => { const f = clamp(tt/LAND), yy = lerp(-1500, rockTop, f*f); return [0, Math.min(yy - 35, -110), lerp(7.5, 6, ease(f))]; };
  const tT = A('turn'), tL = A('terror0') - .04, tbY = t < tT ? -3000 : lerp(-1500, 0, easeIn(tin(t, tT, tL)));
  const wide = fit(-150, TBX + 420, -850, 30, .62, 1030);
  const C = camAt(t, tt => { if (tt < LAND) return fallCam(tt);
      const k = [[LAND, ...fallCam(LAND)], [LAND + .3, 0, -112, 5.6, 'o'], [1.6, 0, -114, 5.0], [tT, 0, rockTop - 45 - 150/3.4, 3.4]], kk = tt < tT ? kf(tt, k) : kf(tt, [[tT, 0, rockTop - 45 - 150/3.4, 3.4], [tL + .05, ...wide, 'o'], [A('p1'), wide[0], wide[1], wide[2]*1.04]]); return kk; },
    {p: [[LAND, .06], [tL, .05]], sh: [[LAND, 16], [tL, 30]]});
  frame(c, t, C, z => {
    if (t < LAND + .3){ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const dk = 1 - tin(t, LAND - .25, LAND + .1);   // high in the sky: a deeper blue, and clouds rushing up past the falling bird
      if (dk > 0){ const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(16,80,180,${.85*dk})`); g.addColorStop(1, `rgba(60,140,220,${.35*dk})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      for (let i = 0; i < 7; i++){ const ys = ((i*430 - C.y*C.z*.34) % 3010 + 3010) % 3010 - 450, xs = [120, 900, 380, 1010, 60, 640, 860][i], sc = [1.5, 1.2, 1.0, 1.6, 1.1, 1.3, .9][i];
        c.fillStyle = 'rgba(160,190,225,.9)'; for (const [dx, dy, rx, ry] of [[0, 0, 230, 70], [90, -50, 140, 70], [-110, -20, 110, 55]]){ c.beginPath(); c.ellipse(xs + dx*sc, ys + dy*sc + 14*sc, rx*sc, ry*sc, 0, 0, TAU); c.fill(); }
        c.fillStyle = '#FFFFFF'; for (const [dx, dy, rx, ry] of [[0, 0, 230, 70], [90, -50, 140, 70], [-110, -20, 110, 55]]){ c.beginPath(); c.ellipse(xs + dx*sc, ys + dy*sc, rx*sc, ry*sc, 0, 0, TAU); c.fill(); } } c.restore(); }
    T.rock(c, 0, 0, ROCK, z);
    if (t < LAND){ c.save(); c.translate(0, by - 30); c.rotate(.28*Math.sin(t*9)); c.translate(0, -(by - 30)); }
    T.bird2d(c, 0, by, st0, {t, z, flap: t < LAND ? 1 : 0, fph: t*38, gape: t > tL ? .5*bump(t, tL, .6) : .15, look: t > tL ? [.8, -.7] : [.5 - .4*Math.sin(t*2), -.1], noShadow: t < LAND}); if (t < LAND) c.restore();
    if (t >= tT) T.bird2d(c, TBX, tbY, FIN(), {t, z, dir: -1, gape: ease(tin(t, A('bird0'), A('bird0') + .2))*(1 - .6*tin(t, A('bird0') + .6, A('p1'))), pitch: 8, look: [.5, .6], noShadow: tbY < -5});
  });
  if (t < LAND) U().vig(c, .7);
  if (t < LAND){ c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 5; i++){ const x = 340 + i*100, y = 300 + ((t*1800 + i*170) % 500); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 120); c.stroke(); } c.restore(); }
  { const q = P2(C, [0, 0]); I().dust(c, q[0], q[1] - 10, t, LAND, 260); const q2 = P2(C, [TBX, 0]); I().dust(c, q2[0], q2[1], t, tL, 420, 6); }
  U().flash(c, t, tL, .35, .15);
};

// =====================================================================================================
//  Problem one: "your parakeet fits in your hand, and the hunters here have saber teeth. It's a snack."
// =====================================================================================================
const SAB = SMILOART;
S.t2P1 = (c, t) => {
  const tH = A('hunters') - .25, tS = A('snack0') - .1, st0 = {...T.STATE(0), hl: {}};
  if (t < tH){ const HY = -420, top = HY - 18;   // the hand, in the air; the parakeet stands on the palm
    const C = camAt(t, [[A('p1'), 0, top - 40 - 120/5.2, 5.2], [tH, 0, top - 38 - 120/5.8, 5.8]], {p: [[A('p1'), .06], [A('fits'), .05]]});
    frame(c, t, C, z => { T.hand(c, 0, HY + 4, .55, z); T.bird2d(c, -4, top, st0, {t, z, look: [.3, .2], noShadow: true}); });
    const a = P2(C, [-48, top]), b = P2(C, [-48, top - 62]); U().mline(c, a, b, tin(t, A('hand'), A('hand') + .3), {w: 9, tick: 24}); lab(c, '18 CM', a[0] + 10, b[1] - 85, 96, tin(t, A('hand'), A('hand') + .3));
    return; }
  if (t < tS){ // the saber-tooth, close on its head: it growls and the sabers glint
    const C = camAt(t, [[tH, -170, -330, 2.0], [tS, -190, -340, 2.5]], {p: [[A('saber'), .08]], sh: [[A('saber'), 12]]});
    const jaw = .55*ease(tin(t, A('saber') - .15, A('saber') + .1));
    frame(c, t, C, z => { SAB.felid(c, 120, 0, 1, SAB.M1, {t, dir: -1, eye: 'angry', jaw, look: [-.4, .2]}); });
    const q = P2(C, [-235, -265]); U().sparks(c, q[0], q[1], t, A('saber') + .08, 10, 160); return; }
  // "It's a snack": the saber-tooth looms over the tiny parakeet on its rock
  const C = camAt(t, [[tS, 120, -300, 1.45], [A('so1'), 110, -290, 1.6]], {p: [[A('snack'), .07]]});
  frame(c, t, C, z => { T.rock(c, -150, 0, ROCK, z); T.bird2d(c, -150, rockTop, st0, {t, z, look: [.8, -.8], gape: .3}); SAB.felid(c, 330, 0, 1, SAB.M1, {t, dir: -1, eye: 'angry', jaw: .25, crouch: .3, look: [-.5, .6]}); });
  const q = P2(C, [-150, -110]); U().qmarks(c, q[0] - 60, q[1] - 40, t, A('snack') + .1);
};

// =====================================================================================================
//  FIX 1  "So it grows past two meters, taller than you…"
// =====================================================================================================
S.t2Grow = (c, t) => { const st = stateAt(t), h = hOf(st), tP = A('taller');
  const C = camAt(t, tt => { const hl = hOf(stateAt(tt - .22)), f = fit(-hl*.62, hl*.62 + (tt > tP ? hl*.25*ease(tin(tt, tP, tP + .4)) : 0), -hl*1.02, hl*.05, .55, 1120); return f; },
    {p: [[A('grows'), .05], [A('past'), .05], [A('two'), .05], [A('meters'), .07]], sh: [[A('two'), 10], [A('meters'), 16]]});
  frame(c, t, C, z => { T.bird2d(c, 0, 0, st, {t, z, look: [.3, -.4], gape: .15}); if (t > tP) T.person(c, h*.62, 0, 1, tin(t, tP, tP + .3)); });
  const a = P2(C, [-h*.55, 0]), b = P2(C, [-h*.55, -h*.98]), u = tin(t, A('grows'), A('grows') + .25), m = T.sizeM(st)*1.1;
  U().mline(c, a, b, u, {w: 9, tick: 26}); lab(c, m < .995 ? Math.round(m*100) + ' CM' : m.toFixed(1) + ' M', Math.max(170, a[0] - 120), (a[1] + b[1])/2, 110, u);
  if (t > tP){ const q = P2(C, [h*.62, -1.8*T.PX_M]); lab(c, '1.8 M', q[0], q[1] - 50, 64, tin(t, tP, tP + .3), {pal: [[0, '#FFFFFF'], [1, '#E6EEF5']]}); }
};
S.t2GrowL = (c, t) => { const st = stateAt(t), h = hOf(st), k = tin(t, A('growth'), A('but1')); // "GROWTH SPURT": the giant parakeet; the saber-tooth backs off
  const C = camAt(t, [key(A('lab1'), fit(-h*.6, h*1.5, -h*1.02, h*.05, .58, 1130)), key(A('but1'), fit(-h*.55, h*1.4, -h*1.02, h*.05, .62, 1130))], {p: [[A('growth'), .07]]});
  frame(c, t, C, z => { SAB.felid(c, lerp(h*1.05, h*1.35, ease(k)), 0, 1, SAB.M1, {t, dir: -1, eye: 'wide', walk: k > 0 && k < 1 ? .5 : 0, ph: -t*9, crouch: .5, look: [-.5, -.8]});
    T.bird2d(c, 0, 0, st, {t, z, look: [.5, .1], gape: .5*bump(t, A('growth'), .6), pitch: -6}); });
  if (t > A('growth')){ const q = P2(C, [h*1.2, -380]); I().bang(c, q[0], q[1], t, A('growth') + .1); }
};
S.t2Fly = (c, t) => { const t0 = A('but1'), st = stateAt(t), h = hOf(st), hop = Math.max(0, Math.sin(clamp((t - t0 - .2)/.9)*Math.PI))*h*.12, land = t0 + 1.1;
  const C = camAt(t, [key(t0, fb(st, 0, .5, 1150)), key(A('its0'), fb(st, 0, .48, 1150))], {sh: [[land, 22]]});
  frame(c, t, C, z => T.bird2d(c, 0, -hop, st, {t, z, flap: 1, fph: t*22, gape: .3, look: [.2, -.8]}));
  const q = P2(C, [0, 0]); I().dust(c, q[0], q[1], t, land, 320);
  if (t > land){ const p = P2(C, [h*.3, -h*1.05]); lab(c, '✗', p[0] + 90, p[1], 220, tin(t, land, land + .2), {pal: [[0, '#FF6A5A'], [1, '#E2241A']]}); }
};
S.t2Plane = (c, t) => { const st = stateAt(t), C = camAt(t, [key(A('its0'), fb(st, 0, .48, 1150)), key(A('so2'), fb(st, 0, .5, 1150))]);
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, flap: .35, fph: t*14, look: [.2, .3]}));
  U().shade(c, .25*tin(t, A('its0'), A('its0') + .2)); U().inset(c, W/2, 660, 250, tin(t, A('grounded') - .3, A('grounded') + .05), (g, R) => I().iconPlane(g, R, t));
};

// =====================================================================================================
//  FIX 2  "So its wings shrink and its legs stretch to run fifty kilometers an hour…"
// =====================================================================================================
S.t2Legs = (c, t) => { const t0 = A('so2'), tRun = A('run') - .1, st = stateAt(t), stF = {...st, wings: 1, legs: 1};
  if (t < tRun){ const h = hOf(stF);
    const C = camAt(t, [key(t0, fit(-h*.25, h*.35, -h*.95, -h*.4, .55, 1000)), key(A('legs') - .05, fit(-h*.25, h*.35, -h*.95, -h*.4, .6, 1000)), key(A('legs') + .05, fb(stF, 0, .62, 1130)), key(tRun, fb(stF, 0, .6, 1130))],
      {p: [[A('wings'), .06], [A('shrink'), .06], [A('legs'), .07], [A('stretch'), .06]]});
    frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, look: [.2, .3]}));
    if (t > A('legs')){ const P = T.birdPts(st, 0, 0), a = P2(C, [P.hip[0] + h*.32, 0]), b = P2(C, [P.hip[0] + h*.32, P.hip[1]]); U().mline(c, a, b, tin(t, A('stretch'), A('stretch') + .3), {w: 9, tick: 24}); }
    return; }
  // running right: the camera tracks it; a speedometer fills up to 50 km/h
  const vx = 1500, x = (t - tRun)*vx, h = hOf(st);
  const C = camAt(t, tt => { const xx = (tt - tRun)*vx, f = fb(st, 0, .56, 1120); return [xx + f[0] + h*.1, f[1], f[2]]; });
  frame(c, t, C, z => T.bird2d(c, x, 0, st, {t, z, ph: t*15, stride: .55, gape: .2, neck: -10, look: [.6, 0]}));
  const v = Math.round(50*easeOut(tin(t, A('fifty'), A('hour') + .1))); lab(c, v + ' KM/H', W/2, 1520, 140, tin(t, tRun, tRun + .25));
  c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 7; i++){ const yy = 620 + i*120, xx = ((t*2600 + i*317) % 1500) - 200; c.beginPath(); c.moveTo(1080 - xx, yy); c.lineTo(1080 - xx - 180, yy); c.stroke(); } c.restore();
};
S.t2Stilts = (c, t) => { const t0 = A('lab2'), st = stateAt(t), h = hOf(st), k = easeOut(tin(t, t0 - .1, t0 + .5)), x = lerp(-h*1.6, 0, k); // it skids to a halt; low camera on the long legs
  const C = camAt(t, [key(t0, fit(-h*.6, h*.6, -h*1.02, h*.05, .7, 1180)), key(A('but2'), fit(-h*.55, h*.55, -h*1.02, h*.05, .76, 1190))], {p: [[A('stilts'), .07]], sh: [[t0 + .45, 12]]});
  frame(c, t, C, z => T.bird2d(c, x, 0, st, {t, z, ph: t*15, stride: .55*(1 - k), look: [.5, .2], neck: -10*(1 - k)}));
  const q = P2(C, [x, 0]); I().dust(c, q[0] - 40, q[1], t, t0 + .3, 240, 3);
};
S.t2Seeds = (c, t) => { const t0 = A('but2'), st = stateAt(t), pose = {gape: .5*Math.abs(Math.sin(t*9)), pitch: 10, look: [.6, .5]}, P = T.birdPts(st, 0, 0, pose), L = Math.hypot(P.tip[0] - P.head[0], P.tip[1] - P.head[1]);
  const m = [(P.head[0] + P.tip[0])/2, (P.head[1] + P.tip[1])/2];
  const C = camAt(t, [[t0, m[0], m[1] - 30/2.5, H*.32/(L*2.4)], [A('its3'), m[0], m[1] - 20, H*.36/(L*2.4)]], {p: [[A('seeds'), .08]]});
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, ...pose}));
  const q = P2(C, P.tip); c.save(); c.fillStyle = '#E8C878'; c.strokeStyle = '#5A4020'; c.lineWidth = 5; c.beginPath(); c.ellipse(q[0] + 8, q[1] + 14, 22, 13, .4, 0, TAU); c.fill(); c.stroke(); c.restore();
  U().sparks(c, q[0], q[1] + 10, t, A('seeds'), 6, 100);
};
S.t2Lion = (c, t) => { const st = stateAt(t), C = camAt(t, [key(A('its3'), fb(st, 0, .55, 1150)), key(A('so3'), fb(st, 0, .58, 1150))]);
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, look: [.3, .3]}));
  U().shade(c, .25*tin(t, A('its3'), A('its3') + .2)); U().inset(c, W/2, 660, 250, tin(t, A('feeding') - .2, A('feeding') + .1), (g, R) => I().iconLion(g, R, t));
};

// =====================================================================================================
//  FIX 3  "So its head grows seventy centimeters, the biggest bird skull ever, with a hooked tip…"
// =====================================================================================================
S.t2Head = (c, t) => { const st = stateAt(t), pose = {look: [.4, .1], pitch: -4}, P = T.birdPts(st, 0, 0, pose), Pb = T.birdPts({...st, head: 1}, 0, 0, pose), Pa = T.birdPts({...st, head: 0}, 0, 0, pose);
  if (t < A('with3') - .05){ const x0 = Math.min(Pa.head[0], Pb.head[0]) - Pb.p.hx*Pb.s*1.3, x1 = Pb.tip[0] + Pb.p.hx*Pb.s*.4, y0 = Pb.head[1] - Pb.p.hy*Pb.s*2.2, y1 = Pa.head[1] + Pa.p.hy*Pa.s*2.5;
    const C = camAt(t, [key(A('so3'), fit(x0, x1, y0, y1, .46, 1080)), key(A('centimeters') + .3, fit(x0, x1, y0, y1, .5, 1080)), key(A('with3'), fit(x0, x1, y0, y1, .52, 1080))],
      {p: [[A('head3'), .05], [A('grows3'), .05], [A('seventy'), .06], [A('centimeters'), .06], [A('biggest'), .07]]});
    frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, ...pose}));
    const yb = P.head[1] - P.p.hy*P.s*1.5, a = P2(C, [P.head[0] - P.p.hx*P.s*1.05, yb]), b = P2(C, [P.tip[0], yb]), u = tin(t, A('seventy') - .1, A('seventy') + .2);
    U().mline(c, a, b, u, {w: 9, tick: 24}); lab(c, Math.round(70*clamp(st.head)) + ' CM', (a[0] + b[0])/2, a[1] - 95, 110, u);
    if (t > A('biggest') - .05){ lab(c, '#1', 220, 1420, 200, tin(t, A('biggest') - .05, A('biggest') + .25), {rot: -.12}); lab(c, 'BIGGEST BIRD SKULL', 540, 1600, 84, tin(t, A('skull3') - .1, A('skull3') + .2)); }
    return; }
  const L = Math.hypot(P.tip[0] - P.head[0], P.tip[1] - P.head[1]);   // "with a hooked tip": close on the hook
  const C = camAt(t, [[A('with3') - .05, P.tip[0] - L*.45, P.tip[1] - L*.15, W*.62/(L*1.25)], [A('lab3'), P.tip[0] - L*.42, P.tip[1] - L*.15, W*.7/(L*1.25)]], {p: [[A('hooked'), .08]]});
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, ...pose}));
  const q = P2(C, P.tip); U().sparks(c, q[0], q[1], t, A('hooked') + .05, 12, 170); U().burst(c, q[0], q[1], t, A('tip3'), 100, '255,190,90');
};
S.t2Hook = (c, t) => { const st = stateAt(t); // "This is its MEAT HOOK": it screams at the camera
  const C = camAt(t, [key(A('lab3'), fb(st, 0, .62, 1180, 40)), key(A('you4'), fb(st, 0, .7, 1230, 60))], {p: [[A('meat'), .08]], sh: [[A('meat'), 14]]});
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, gape: ease(tin(t, A('meat') - .15, A('meat') + .1))*(1 - .5*tin(t, A('hook') + .3, A('you4'))), pitch: -14, look: [.5, -.2]}));
};
S.t2Sixty = (c, t) => { const st = stateAt(t), C = camAt(t, [key(A('you4'), fb(st, 0, .55, 1200)), key(A('but3'), fb(st, 0, .58, 1200))]);
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, look: [.3, 0]}));
  I().pbar(c, W/2, 560, .6*easeOut(tin(t, A('sixty'), A('percent') + .3)), tin(t, A('you4') + .05, A('you4') + .3));
};
S.t2Crack = (c, t) => { const st = stateAt(t); // "but swing that head sideways and it cracks"
  const sw = Math.sin(clamp((t - A('swing'))/.9)*Math.PI*1.5)*.5*tin(t, A('swing') - .1, A('swing') + .2), pose = {gape: .3, swing: sw, look: [.2, 0]};
  const P0 = T.birdPts(st, 0, 0, {}), L = Math.hypot(P0.tip[0] - P0.head[0], P0.tip[1] - P0.head[1]), P = T.birdPts(st, 0, 0, pose);
  const C = camAt(t, [[A('but3'), P0.head[0] + L*.35, P0.head[1] + L*.2, H*.42/(L*3)], [A('its5'), P0.head[0] + L*.35, P0.head[1] + L*.2, H*.46/(L*3)]], {sh: [[A('cracks'), 26]], p: [[A('cracks'), .1]]});
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, ...pose}));
  if (Math.abs(sw) > .1 && t < A('cracks')){ const q = P2(C, P.tip); c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 3; i++){ c.beginPath(); c.arc(q[0] - 80, q[1] + 40, 180 + i*40, -1.2 - sw, -.4 - sw); c.stroke(); } c.restore(); }
  const q = P2(C, P.head); I().cracks(c, q[0], q[1], 240, tin(t, A('cracks') - .05, A('cracks') + .3)); U().flash(c, t, A('cracks'), .45, .25, '255,60,40');
};
S.t2Glass = (c, t) => { const st = stateAt(t), C = camAt(t, [key(A('its5'), fb(st, 0, .55, 1150)), key(A('so4'), fb(st, 0, .58, 1150))]);
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, gape: .15, pitch: 12, look: [0, .4]}));
  U().shade(c, .25*tin(t, A('its5'), A('its5') + .2)); U().inset(c, W/2, 660, 250, tin(t, A('hammering') - .25, A('hammering') + .05), (g, R) => I().iconGlass(g, R, t, A('glass') - .2));
};

// =====================================================================================================
//  FIX 4  "So its skull fuses solid, and it strikes straight down, again and again…"
// =====================================================================================================
const strikePose = k => ({dip: .7*k, neck: -75*k, pitch: lerp(-8, 0, k), gape: .15 + .25*(1 - k), look: [.6, .6]});
S.t2Skull = (c, t) => { const st = stateAt(t);
  if (t < A('and4') - .05){ const pose = {look: [.3, 0]}, P = T.birdPts(st, 0, 0, pose), L = Math.hypot(P.tip[0] - P.head[0], P.tip[1] - P.head[1]), m = [(P.head[0] + P.tip[0])/2, P.head[1]];
    const C = camAt(t, [[A('so4'), m[0], m[1] + 20, H*.34/(L*1.9)], [A('and4'), m[0], m[1] + 20, H*.38/(L*1.9)]], {p: [[A('fuses'), .07], [A('solid'), .09]]});
    const xr = tin(t, A('so4') + .05, A('so4') + .3), fuse = ease(tin(t, A('fuses'), A('solid') + .25));
    frame(c, t, C, z => { c.save(); if (xr > 0){ c.fillStyle = `rgba(10,24,48,${.55*xr})`; c.fillRect(-1e5, -1e5, 2e5, 2e5); } T.bird2dX(c, 0, 0, st, {t, z, ...pose, xray: {fuse}}, xr); c.restore(); });
    if (fuse > .97){ const q = P2(C, P.head); U().burst(c, q[0], q[1], t, A('solid') + .25, 170, '255,170,80'); }
    lab(c, 'X-RAY', 230, 600, 86, xr, {pal: [[0, '#E6F7FF'], [1, '#8FD6FF']]}); return; }
  // the strikes: the head comes straight down on the prey, again and again
  const hits = [A('strikes'), A('down4'), A('again1'), A('again2')], hk = hits.reduce((v, h) => Math.max(v, bump(t, h - .14, .38)), 0), pose = strikePose(hk);
  const tipD = T.birdPts(st, 0, 0, strikePose(1)).tip, prey = tipD[0] + 10;
  const C = camAt(t, [key(A('and4') - .05, fb(st, 0, .5, 1160, 120)), key(A('lab4'), fb(st, 0, .52, 1160, 120))], {sh: hits.map(h => [h + .06, 18]), p: hits.map(h => [h + .06, .04])});
  frame(c, t, C, z => { T.rodent(c, prey, 0, 1.1, {t, z, dir: -1, squash: hk > .8 ? (hk - .8)*5 : 0}); T.bird2d(c, 0, 0, st, {t, z, ...pose}); });
  hits.forEach(h => { const q = P2(C, [prey, -90]); if (t > h && t < h + .6) I().pow(c, 'TOK!', q[0] + 60, q[1] - 140, t, h + .06, 110); });
};
S.t2Hatchet = (c, t) => { const st = stateAt(t), k = bump(t, A('hatchet') - .12, .5); // "This is its HATCHET": low, the chop
  const h = hOf(st), C = camAt(t, [[A('lab4'), ...fit(-h*.45, h*.8, -h*1.0, h*.05, .62, 1180)], [A('but4'), ...fit(-h*.4, h*.78, -h*1.0, h*.05, .66, 1200)]], {p: [[A('hatchet') + .05, .09]], sh: [[A('hatchet') + .05, 20]]});
  frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, ...strikePose(k*.75)}));
  U().flash(c, t, A('hatchet') + .05, .3, .15);
};
// "but big prey fights back": a horse rears and strikes the bird
const HX = 860;
S.t2Fight = (c, t) => { const st = stateAt(t), rear = ease(tin(t, A('fights') - .35, A('fights'))) *(1 - tin(t, A('its6') - .3, A('its6'))), hitT = A('back4'), stag = bump(t, hitT, .7);
  const h = hOf(st), C = camAt(t, [[A('but4'), ...fit(-h*.5, HX + 330, -h*1.02, h*.05, .55, 1100)], [A('its6'), ...fit(-h*.46, HX + 310, -h*1.02, h*.05, .58, 1100)]], {sh: [[hitT, 24]], p: [[hitT, .07]]});
  frame(c, t, C, z => { T.bird2d(c, -60*stag, 0, st, {t, z, gape: .3, pitch: -10 - 20*stag, look: [.6, -.2], ph: stag*2, stride: .2*stag}); T.horse(c, HX, 0, 1, {t, z, dir: -1, rear, kick: rear, angry: true}); });
  const q = P2(C, [h*.6, -h*.72]); I().pow(c, 'BAM!', q[0], q[1], t, hitT, 120, '#FF8A1F');
};
S.t2Box = (c, t) => { const st = stateAt(t), h = hOf(st), C = camAt(t, [[A('its6'), ...fit(-h*.46, HX + 310, -h*1.02, h*.05, .58, 1100)]]);
  frame(c, t, C, z => { T.bird2d(c, -40, 0, st, {t, z, gape: .2, pitch: -10}); T.horse(c, HX, 0, 1, {t, z, dir: -1}); });
  U().shade(c, .25*tin(t, A('its6'), A('its6') + .2)); U().inset(c, W/2, 660, 250, tin(t, A('boxing') - .2, A('boxing') + .1), (g, R) => I().iconBox(g, R, t, A('horse') - .1));
};

// =====================================================================================================
//  FIX 5  "So its legs become weapons that could break bones…"
// =====================================================================================================
S.t2Kick = (c, t) => { const st = stateAt(t), h = hOf(st);
  if (t < A('break5') - .2){ const xr = tin(t, A('legs5') - .1, A('legs5') + .15)*(1 - tin(t, A('weapons') + .35, A('weapons') + .6));
    const C = camAt(t, [key(A('so5'), fit(-h*.45, h*.45, -h*.62, h*.05, .6, 1150)), key(A('break5') - .2, fit(-h*.4, h*.4, -h*.6, h*.05, .64, 1150))], {p: [[A('legs5'), .06], [A('become'), .06], [A('weapons'), .08]]});
    frame(c, t, C, z => { c.save(); if (xr > 0){ c.fillStyle = `rgba(10,24,48,${.5*xr})`; c.fillRect(-1e5, -1e5, 2e5, 2e5); } T.bird2dX(c, 0, 0, st, {t, z, look: [.3, 0], xray: {leg: st.kick}}, xr); c.restore(); });
    const P = T.birdPts(st, 0, 0), q = P2(C, [P.foot[0] + h*.1, -10]); if (t > A('become')) U().sparks(c, q[0], q[1], t, A('weapons'), 10, 160);
    if (xr > .5) lab(c, 'X-RAY', 230, 600, 86, xr, {pal: [[0, '#E6F7FF'], [1, '#8FD6FF']]}); return; }
  // the kick: the horse's leg takes it — CRACK
  const hitT = A('break5') + .05, k = bump(t, A('break5') - .2, .55), back = clamp((t - hitT)*2);
  const C = camAt(t, [[A('break5') - .2, ...fit(-h*.5, HX + 200, -h*1.02, h*.05, .55, 1100)], [A('lab5'), ...fit(-h*.45, HX + 180, -h*1.02, h*.05, .58, 1100)]], {sh: [[hitT, 30]], p: [[hitT, .09]]});
  frame(c, t, C, z => { T.horse(c, 540 + 220*easeOut(back), 0, 1, {t, z, dir: 1, walk: .5, ph: t*9, angry: true}); T.bird2d(c, 0, 0, st, {t, z, kick: k, gape: .35, pitch: -6, look: [.6, .3]}); });
  const q = P2(C, [330, -210]); I().pow(c, 'CRACK!', q[0] + 40, q[1] - 120, t, hitT, 120); U().burst(c, q[0], q[1], t, hitT, 130, '255,230,150'); U().flash(c, t, hitT, .35, .15);
};
S.t2Breaker = (c, t) => { const st = stateAt(t), h = hOf(st), P = T.birdPts(st, 0, 0); // "This is its BONE BREAKER": close on the foot and its claws; the horse limps off
  const fx = P.foot[0] + h*.06, C = camAt(t, [[A('lab5'), ...fit(fx - h*.22, fx + h*.26, -h*.42, 25, .4, 1050)], [A('what'), ...fit(fx - h*.25, fx + h*.29, -h*.45, 25, .4, 1050)]], {p: [[A('bone6'), .07]]});
  frame(c, t, C, z => { T.horse(c, lerp(900, 1900, tin(t, A('lab5'), A('what'))), 0, 1, {t, z, dir: 1, walk: .7, ph: t*7}); T.bird2d(c, 0, 0, st, {t, z, look: [.5, .2]}); });
};

// =====================================================================================================
//  The real part: "What if I told you that after the dinosaurs, birds like this hunted in Florida?
//  In 1961, two divers found its bone in a river there, and it was named after one of them."
// =====================================================================================================
S.t2Real = (c, t) => { const st = FIN(), tD = A('after') - .1, tB = A('birds') - .1, tF = A('hunted') - .1;
  if (t < tB){ const C = camAt(t, [key(A('what'), fb(st, 0, .55, 1170)), key(tB, fb(st, 0, .58, 1170))]);
    frame(c, t, C, z => { if (t < tD) T.bird2d(c, 0, 0, st, {t, z, look: [.3, 0]}); }, {dusk: tin(t, tD, tD + .3)});
    if (t < tD){ const q = P2(C, [0, -hOf(st)*1.05]); U().qmarks(c, q[0] + 120, q[1] - 40, t, A('what') + .15); }
    else { const a = tin(t, tD, tD + .2); U().shade(c, .25*a); I().rex(c, 560, 1290, 1.7, a*(1 - tin(t, tB - .25, tB)));
      const m = tin(t, tD, tB); c.save(); c.strokeStyle = 'rgba(255,210,130,.95)'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(1000 - m*520, 200 + m*520); c.lineTo(1110 - m*520, 110 + m*520); c.stroke(); c.restore();
      lab(c, 'DINOSAURS', 540, 1660, 100, a, {pal: [[0, '#FFE1B0'], [1, '#FF8A1F']]}); }
    return; }
  if (t < A('in7') - .02){ const C = camAt(t, [key(tB, fb(st, 0, .58, 1170)), key(A('in7'), fb(st, 0, .6, 1170))], {p: [[A('birds'), .06]]});
    frame(c, t, C, z => T.bird2d(c, 0, 0, st, {t, z, ph: t*7, stride: t < tF ? .3 : 0, gape: .25, look: [.4, .1]}));
    if (t > tF){ U().shade(c, .4*tin(t, tF, tF + .2)); I().americas(c, W/2, 1030, 1.05, tin(t, tF, tF + .3), t, A('florida') - .3); }
    return; }
  // 1961, the Santa Fe River: two divers with lamps find a big leg bone in the mud
  c.save(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5E7A4E'); g.addColorStop(.55, '#2E4A30'); g.addColorStop(1, '#1C2A1A'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(200,230,170,.08)'; for (let i = 0; i < 6; i++){ c.beginPath(); c.moveTo(150 + i*170 + Math.sin(t + i)*30, 0); c.lineTo(230 + i*170, 0); c.lineTo(120 + i*170, 1300); c.lineTo(60 + i*170, 1300); c.closePath(); c.fill(); }
  c.fillStyle = '#4A4430'; c.beginPath(); c.moveTo(0, 1380); for (let x = 0; x <= W; x += 60) c.lineTo(x, 1380 + Math.sin(x*.01)*30); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  const zz = lerp(1, 1.25, ease(tin(t, A('in7'), A('now')))); c.translate(W/2, 1360); c.scale(zz, zz); c.translate(-W/2, -1360);
  c.save(); c.translate(W/2, 1350); c.rotate(-.12); const bk = .5*bump(t, A('bone7'), .9);
  c.beginPath(); T.curve(c, [[-260, -30], [-210, -60], [-150, -28], [150, -26], [210, -62], [270, -30], [250, 20], [200, 50], [150, 22], [-150, 22], [-210, 56], [-262, 24]]);
  c.fillStyle = '#E9DFC6'; c.fill(); c.strokeStyle = '#2B2230'; c.lineWidth = 6; c.stroke(); if (bk > 0){ c.shadowColor = 'rgba(255,150,40,.95)'; c.shadowBlur = 40; c.strokeStyle = `rgba(255,190,110,${bk*2})`; c.lineWidth = 10; c.stroke(); } c.restore();
  c.restore();
  const dk = tin(t, A('two7'), A('divers') + .3); I().diver(c, lerp(-300, 200, dk), 900, 1.4, .35, t); I().diver(c, lerp(1400, 900, dk), 760, -1.3, -.3, t);
  lab(c, '1961 · FLORIDA', 540, 540, 110, tin(t, A('in7'), A('in7') + .25));
  if (t > A('named') - .1){ const u = tin(t, A('named') - .1, A('named') + .2); U().shade(c, .3*u); lab(c, 'Titanis walleri', 540, 1120, 120, u, {pal: [[0, '#FFFFFF'], [1, '#FFE6C8']]});
    lab(c, '= BEN WALLER', 540, 1290, 92, tin(t, A('one8') - .1, A('one8') + .2), {pal: [[0, '#FFE1B0'], [1, '#FF8A1F']]}); }
};

// =====================================================================================================
//  "Now that saber-tooth comes back… and it's the one that runs." / the end
// =====================================================================================================
S.t2Back = (c, t) => { const st = FIN(), h = hOf(st), see = A('andR'), tR = A('runs') - .3;
  const cx = t < tR ? lerp(h*2.4, h*1.15, easeOut(tin(t, A('now'), see))) : h*1.15 + (t - tR)*1400, cdir = t < tR + .1 ? -1 : 1;
  const C = camAt(t, [[A('now'), ...fit(h*.9, h*2.6, -560, 40, .38, 1150)], [see - .02, ...fit(h*.6, h*2.0, -560, 40, .42, 1150)], [see, ...fit(-h*.55, h*1.9, -h*1.02, h*.05, .55, 1150)], [A('andso'), ...fit(-h*.5, h*1.9, -h*1.02, h*.05, .58, 1150)]],
    {p: [[see, .07], [A('runs'), .05]], sh: [[see, 16]]});
  frame(c, t, C, z => { SAB.felid(c, cx, 0, 1, SAB.M1, {t, dir: cdir, eye: t > see ? 'wide' : 'angry', walk: t > tR ? 1 : t < see ? .6 : 0, ph: t*(t > tR ? 16 : 8), jaw: t < see ? .2 : 0});
    T.bird2d(c, 0, 0, st, {t, z, gape: ease(tin(t, see, see + .2))*(.9 - .4*tin(t, tR, tR + .5)), pitch: -14, look: [.6, .2]}); });
  if (t > see){ const q = P2(C, [cx, -420]); I().bang(c, q[0], q[1], t, see + .25); }
};
S.t2End = (c, t) => { const st = stateAt(t), h = hOf(FIN()), tp = A('parakeet9'), px = h*.62, pose = {look: t > tp ? [.4, .9] : [.3, 0], pitch: t > tp ? 22 : 0, neck: t > tp ? -12 : 0};
  const C = camAt(t, [key(A('andso'), fb(FIN(), 0, .56, 1150)), key(tp - .05, fb(FIN(), 0, .6, 1150)), [tp, ...fit(-h*.55, px + 120, -h*1.02, h*.05, .6, 1150), 'o'], [A('total'), ...fit(-h*.52, px + 110, -h*1.02, h*.05, .63, 1150)]]);
  frame(c, t, C, z => { T.bird2d(c, 0, 0, st, {t, z, ...pose}); if (t > tp){ T.rock(c, px, 0, ROCK, z); T.bird2d(c, px, rockTop, {...T.STATE(0), hl: {}}, {t, z, dir: -1, look: [.5, -.9], gape: .15}); } });
  if (t > tp){ const q = P2(C, [px, rockTop - 70]); lab(c, '18 CM', q[0], q[1] - 70, 70, tin(t, tp, tp + .25)); }
};

// =====================================================================================================
//  The 5 problems along the top (screen space, between the phone's top icons and the captions): they pop in on
//  "Problem one", each lights up orange when its problem starts ("Problem one", then each "but") and gets a green
//  check on its fix's nickname. They leave on "What if I told you" and come back, all ticked, on "fix by fix".
// =====================================================================================================
function slotTimes(){ return {inT: A('p1'), on: [A('p1') + .3, A('but1'), A('but2'), A('but3'), A('but4')],
  done: [A('growth'), A('stilts'), A('meat'), A('hatchet'), A('bone6')].map(v => v + .08), out: A('what'), back: A('andso'), f0: A('fix9'), f1: A('turned9')}; }
function slots(c, t){ const S5 = slotTimes(); let vis, out = 0, backK = 0;
  if (t >= S5.inT && t < S5.out + .5){ vis = 'main'; out = easeIn(tin(t, S5.out, S5.out + .45)); }
  else if (t >= S5.back){ vis = 'end'; backK = 1; } else return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const step = (S5.f1 - S5.f0)/5;
  for (let i = 0; i < 5; i++){
    const inU = vis === 'main' ? popIn(t, S5.inT + i*.07, .3) : popIn(t, S5.back + i*.05, .3); if (inU <= 0) continue;
    const x = 540 + (i - 2)*136, y = 168 - out*330 + Math.sin(t*2.2 + i)*3;
    const on = vis === 'end' || t >= S5.on[i], done = vis === 'end' || t >= S5.done[i], cur = on && !done;
    const ping = vis === 'end' ? .3*bump(t, S5.f0 + i*step*.9, .35) : .18*bump(t, S5.on[i], .3) + .25*bump(t, S5.done[i], .3);
    const sc = inU*(1 + ping + (cur ? .05*Math.sin(t*9) : 0));
    c.save(); c.translate(x, y); c.scale(sc, sc);
    c.shadowColor = cur ? 'rgba(255,150,30,.95)' : 'rgba(0,0,0,.35)'; c.shadowBlur = cur ? 34 : 12; c.shadowOffsetY = cur ? 0 : 5;
    const g = c.createLinearGradient(0, -56, 0, 56);
    if (done){ g.addColorStop(0, '#8CFF96'); g.addColorStop(1, '#2FB84A'); } else if (cur){ g.addColorStop(0, '#FFD460'); g.addColorStop(1, '#FF8A1E'); } else { g.addColorStop(0, 'rgba(255,255,255,.92)'); g.addColorStop(1, 'rgba(226,232,238,.92)'); }
    c.fillStyle = g; c.beginPath(); c.roundRect(-54, -54, 108, 108, 24); c.fill(); c.shadowColor = 'rgba(0,0,0,0)';
    c.lineWidth = 7; c.strokeStyle = '#2B2230'; c.stroke();
    if (done){ const k = vis === 'end' ? 1 : tin(t, S5.done[i], S5.done[i] + .22); c.strokeStyle = '#FFFFFF'; c.lineWidth = 15; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-27, 2); c.lineTo(lerp(-27, -8, clamp(k*2)), lerp(2, 22, clamp(k*2))); if (k > .5) c.lineTo(lerp(-8, 28, (k - .5)*2), lerp(22, -24, (k - .5)*2)); c.stroke(); }
    else { c.font = '800 68px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cur ? '#FFFFFF' : 'rgba(43,34,48,.6)';
      if (cur){ c.lineWidth = 8; c.strokeStyle = '#B4520E'; c.lineJoin = 'round'; c.strokeText(String(i + 1), 0, 6); } c.fillText(String(i + 1), 0, 6); }
    c.restore(); }
  c.restore(); }
for (const k of Object.keys(S)) if (/^t2(?!Thumb|Test)/.test(k)){ const f = S[k]; S[k] = (c, t, ...r) => { f(c, t, ...r); slots(c, t); }; }
// the thumbnail: the terror bird lowers its open beak over the tiny parakeet on its rock; "×12" (18 cm → 2.3 m)
S.t2Thumb = (c) => { const t = 1.2, cm = {x: 30, y: -500, z: 1.38, sx: 0, sy: 0}, px = -240;
  c.save(); c.filter = 'contrast(1.18) saturate(1.2)';
  frame(c, t, cm, z => { T.rock(c, px, 0, ROCK, z); T.bird2d(c, px, rockTop, {...T.STATE(0), hl: {}}, {t, z, look: [.7, -.9], gape: .35});
    T.bird2d(c, 400, 0, FIN(), {t, z, dir: -1, ...strikePose(.5), gape: .95, look: [.6, .9]}); }, {dusk: .2});
  c.restore(); U().vig(c, .55);
  const q = P2(cm, [px, -80]); c.save(); c.strokeStyle = '#FF2A1A'; c.lineWidth = 14; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 10;
  c.beginPath(); c.ellipse(q[0], q[1], 105, 95, 0, 0, TAU); c.stroke();
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(q[0] - 30, q[1] - 290); c.lineTo(q[0] - 8, q[1] - 125); c.moveTo(q[0] - 52, q[1] - 170); c.lineTo(q[0] - 8, q[1] - 125); c.lineTo(q[0] + 30, q[1] - 178); c.stroke(); c.restore();
  lab(c, '×12', 540, 360, 330, 1, {rot: -.04});
};
window.T2S.stateAt = stateAt;

S.t2Test = (c, t) => {
  const n = Math.min(5, Math.floor(t)), st = {...T.STATE(t >= 7 ? 3 : n), hl: t >= 7 ? {head: 1} : {}}, h = T.sizePx(st);
  let [x, y, z] = fit(-h*.6, h*.6, -h*1.05, h*.05, .6); if (t >= 6 && t < 7) [x, y, z] = fit(-700, 700, -700, 50, .5);
  const cm = {x, y, z, sx: 0, sy: 0};
  c.save(); apply(c, cm); T.pampa(c, cm, t);
  if (t >= 6 && t < 7){ T.horse(c, -250, 0, 1, {t, z}); T.rodent(c, 520, 0, 1, {t, z}); SMILOART.felid(c, 330, 0, .7, SMILOART.M1, {t, dir: -1, eye: 'angry'}); }
  else T.bird2d(c, 0, 0, st, {t, z, look: [.4, .1]});
  c.restore();
};
})();
