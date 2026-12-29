// chick2d-scenes.js: the scenes of "You Gave Your Chicken a Dinosaur Tail" (../chicken-tail/video.js). Names: ck*. Word times come from window.CKX (../chicken-tail/gen.js). One shot per sentence.
// Drawings: chick2d-art.js (CK: the hen, the red tail, the chick, the dog, the nuggets), chick2d-sets.js (CKS: places, props), cathunt-art.js (CH), bite2d-art.js (BI: the scientist). Camera: T2S.
(function(){
'use strict';
const {inked, line, lg, rg, clamp, lerp, ease, easeOut, easeIn, backOut, tin, popIn, bump, shadow, full, ring, sparks, radial, flash, cloud, confetti} = CH, {txt, poly} = ROS, {camAt, apply} = T2S, {mix, rng, path, seg} = A2D, K = CKS;
const S = (window.ANI = window.ANI || {scenes: {}}).scenes, OL = MAU.OL, TAU = Math.PI*2, W = 1080, H = 1920;
const A = k => { const v = (window.CKX || {})[k]; if (v == null) throw new Error('CKX.' + k); return v; }, osc = (t, f, p = 0) => Math.sin(t*f + p);
const view = (c, t, Q, o, fn) => { const cm = camAt(t, Q, o || {}); c.save(); apply(c, cm); fn(cm); c.restore(); };
// a cloud that opens and fades · a wobble that dies out (1 → 0) after t0 · from x to y with a curve
const puff = (c, x, y, t, t0, R = 200, n = 10, col = '255,255,255', seed = 5) => { const u = (t - t0)/.42; if (u < 0 || u >= 1) return; const r = rng(seed); cloud(c, col, u < .3 ? 1 : 1 - (u - .3)/.7, g => { for (let i = 0; i < n; i++){ const a = i/n*TAU + r()*.5, d = R*(.16 + .66*easeOut(u)); g.beginPath(); g.arc(x + Math.cos(a)*d, y + Math.sin(a)*d*.86, R*(.5 - .2*u)*(.78 + .44*r())*clamp(u*7, .25, 1), 0, TAU); g.fill(); } g.beginPath(); g.arc(x, y, R*(.5 - .1*u)*clamp(u*7, .25, 1), 0, TAU); g.fill(); }); };
const wob = (t, t0, f = 28, d = 6) => t < t0 ? 0 : Math.exp(-(t - t0)*d)*Math.cos((t - t0)*f), go = (t, a, b, x, y, e = easeOut) => lerp(x, y, e(tin(t, a, b)));
const obj = (c, x, y, s, rot, fn, w = 9) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); Array.isArray(s) ? c.scale(...s) : c.scale(s, s); inked(c, fn, {w, col: OL}); c.restore(); };

// ---------------------------------------------------------------- 1. frame 0: your chicken opens its beak and a live T. rex comes out. (0, 0) = between its eyes
const HOOKBG = c => { c.fillStyle = rg(c, 0, 60, 80, 1150, [[0, '#8FE3F2'], [.55, '#2FA3C8'], [1, '#14628F']]); c.fillRect(-2600, -2600, 5200, 5200); };
// o: rex 'side' | 'front' | 0, rot, dx, jaw, sx (squash while it turns), gape, eye, look, gulp 0..1 (a lump going down the neck)
const mouthful = (c, t, o) => { const q = o.gape ?? 1; c.save(); c.rotate((o.rot || 0)*-.22); inked(c, g => { CK.faceF(g, {t, eye: o.eye || 'wide', look: o.look, blink: o.blink, gape: q, tongue: 0, wat: .16*osc(t, 17), comb: .05*osc(t, 21), out: g => {
    if (o.gulp > 0 && o.gulp < 1){ const y = lerp(470, 860, o.gulp), r = 190*Math.min(1, 6*o.gulp, 5*(1 - o.gulp) + .3); g.save(); g.fillStyle = rg(g, -30, y - 30, 10, r*1.1, [[0, 'rgba(255,255,255,.95)'], [.6, 'rgba(246,249,255,.8)'], [1, 'rgba(230,237,251,0)']]); g.fillRect(-r*1.2, y - r*1.2, r*2.4, r*2.4); for (const q of [-1, 1]){ g.beginPath(); g.ellipse(0, y, r, r*.72, 0, q > 0 ? -.75 : Math.PI - .75, q > 0 ? .75 : Math.PI + .75); line(g, 11, OL); } g.restore(); }
    if (!o.rex) return; const s = o.sx ?? 1; g.save(); g.translate((o.rex === 'side' ? 26 : 20) + (o.dx || 0), (o.rex === 'side' ? 236 : 190) + (o.dy || 0));
    if (o.rex === 'side'){ g.rotate(o.rot || 0); g.scale(s, 1); path(g, [[-120, -84], [-130, 20], [-80, 104], [60, 96], [70, -120], [-30, -130]]); g.fillStyle = lg(g, 0, -130, 0, 104, [[0, '#8C0F14'], [.5, '#DB2720'], [1, '#FCE4CB']]); g.fill(); line(g, 8, OL); CH.head(g, 430, {t, P: CH.REX, j: 1, teeth: 1, jaw: o.jaw, eye: 'angry', ears: 0, look: [.2, 0]}); }
    else { g.scale(s, 1); CK.rexF(g, -20, 0, 1.12*(o.rs || 1), {jaw: o.jaw, t, eye: o.reye || 'angry', rot: o.rot, look: o.rlook || [0, 0]}); } g.restore();
    if (o.claws !== 0) for (const [x, y, z, r] of o.rex === 'side' ? [[-150, 268, -1, .5], [96, 330, 1, -.5]] : [[-196, 214, -1, .35], [196, 214, 1, -.35]]) CK.claws(g, x + 5*osc(t, 23, x), y, 1.05, z, {rot: r}); }}); }, {w: 10, col: OL}); c.restore(); };
const hook = (c, t, bg = HOOKBG) => { const r = A('remembered'), d = A('dinosaur'), end = A('you'), g0 = d + .36, sd = t < r + .02, fr = tin(t, r - .1, r + .02), fr2 = tin(t, r + .02, r + .14), out = t < 0 ? backOut(1 + t/.26) : 1;
  view(c, t, [[-.34, 40, 40, .98], [0, 118, 130, 1.2, 'i'], [r - .1, 128, 146, 1.32, 'l'], [r + .14, 0, 150, 1.3, 'o'], [d, 0, 156, 1.38, 'l'], [d + .16, 0, 250, 1.95, 'o'], [g0, 0, 256, 2.06, 'l'], [g0 + .14, 0, 60, 1.08, 'o'], [end, 0, 40, 1.2, 'l']], {sh: [[0, 22], [d, 26], [g0 + .1, 30]]}, () => { bg(c);
    if (t < g0){ const k = osc(t, 13.5), y = Math.max(0, osc(t, 27, .8)); sd ? mouthful(c, t, {gape: t < 0 ? clamp(.12 + .88*out) : 1, rex: t < 0 && out < .1 ? 0 : 'side', claws: t < -.06 ? 0 : 1, rot: .02 + .13*k, dx: 16*k + 26*tin(t, 0, .8) - 190*(1 - out), dy: 10*osc(t, 19), jaw: .34 + .42*(.5 + .5*osc(t, 21, 1.3)), sx: lerp(1, .3, easeIn(fr))*clamp(out, .2, 1.1), look: [.62, .62 + .14*k]})
        : mouthful(c, t, {rex: 'front', sx: lerp(.4, 1, backOut(fr2)), rot: .05*osc(t, 15), jaw: t < d - .04 ? .06 + .1*Math.max(0, osc(t, 9)) : lerp(.1, 1, easeOut(tin(t, d - .04, d + .12))) - .1*y, rs: 1 + .12*tin(t, d - .04, d + .14), reye: t < d - .04 ? 'n' : 'angry', rlook: [0, .1], look: [.0, .95]}); }
    else { const u = tin(t, g0, g0 + .1), sq = wob(t, g0 + .1, 30, 9); c.save(); c.scale(1 + .1*sq, 1 - .12*sq); mouthful(c, t, {gape: 1 - easeIn(u), rex: 0, eye: t < g0 + .1 ? 'shut' : 'flat', blink: bump(t, g0 + .24, .1), gulp: tin(t, g0 + .1, g0 + .34)}); c.restore(); } }); };
S.ckOpen = (c, t) => hook(c, t);
S.ckLoop = (c, t) => hook(c, t - A('total'));
})();
