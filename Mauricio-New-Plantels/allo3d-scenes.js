// allo3d-scenes.js: "gecko → Allosaurus" in 3D. The pictures come from Blender (gecko-allosaurus-3d/scene.py); this file puts the kit's
// labels, counters and the 4 problem boxes on top. gecko-allosaurus-3d/build3d.js loads the right picture into window.F3 before each frame.
(function(){
'use strict';
const W = 1080, H = 1920, S = (window.ANI = window.ANI || {scenes: {}}).scenes;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a)*u, A = k => { const v = (window.ALT || {})[k]; if (v == null) throw new Error('ALT.' + k); return v; };
const tin = (t, a, b) => clamp((t - a)/((b - a) || 1e-6)), easeOut = u => 1 - Math.pow(1 - clamp(u), 3), backOut = u => { u = clamp(u); return 1 + 2.7*Math.pow(u - 1, 3) + 1.7*Math.pow(u - 1, 2); };
const U = () => window.D3S, I = () => window.TB3UI, lab = (...a) => U().label(...a), WHITE = {pal: [[0, '#FFFFFF'], [1, '#E3ECF6']]}, RED = {pal: [[0, '#FF7A66'], [1, '#E2241A']]}, GREEN = {pal: [[0, '#A8FFB0'], [1, '#2FB84A']]};
const nice = v => v < 100 ? Math.round(v) : v < 1000 ? Math.round(v/10)*10 : Math.round(v/100)*100, CH = .56, LAND = .75, on = (t, a, b) => tin(t, a, a + .14)*(1 - tin(t, b - .1, b));
window.F3 = window.F3 || {img: null, an: {}, src: 0};
S.g3 = (c, t) => { const f = window.F3, P = k => f.an[k] || null; if (f.img) c.drawImage(f.img, 0, 0, W, H); else { c.fillStyle = '#223'; c.fillRect(0, 0, W, H); }
  const tC = A('this0'), RW = tC + CH, tR = A('it0') - .03, tJ = A('stego0'), fl = (a, k, d) => U().flash(c, t, a, k, d); let q;
  if (t < A('p1')){
    if (t >= RW){ const u = tin(t, RW, A('p1') - .02); FX.vhsRewind(c, t, 1 - .5*tin(u, .85, 1), {y: 560, size: 66}); return; }
    if ((q = P('gecko')) && t > LAND && t < LAND + .5) lab(c, '!', q[0] + 40, q[1] - 170, 190, on(t, LAND, LAND + .5), WHITE);
    if (t > tJ + .42 && t < tR - .36) lab(c, '?', 860, 640, 200, tin(t, tJ + .42, tJ + .56), WHITE);
    if (t > tC) window.A2S.radial(c, t, .5); fl(LAND, .35, .16); fl(tR + .07, .5, .16); return; }
  if (t > A('as1') && t < A('as2') - .02 && (q = P('pan2'))) lab(c, '?', q[0], q[1] - 40, 230, tin(t, A('as1'), A('as1') + .25), WHITE);
  if (t > A('rhino') + .1 && t < A('so1')) lab(c, '=', 540, 610, 250, tin(t, A('rhino') + .1, A('rhino') + .32));
  if (t > A('grows') - .05 && t < A('lab1')){ const ks = [0, .25, .45, .65, .83, 1]; let k = 0; ['grows', 'thirty', 'thousand', 'times', 'heavier'].forEach((w, i) => { if (t >= A(w)) k = lerp(ks[i], ks[i + 1], easeOut(tin(t, A(w), A(w) + .24))); }); lab(c, '×' + (k > .995 ? '30,000' : nice(Math.pow(30000, clamp(k))).toLocaleString('en-US')), 540, 590, k > .995 ? 240 : 190, tin(t, A('grows') - .05, A('grows') + .15), {rot: -.03}); }
  U().sparks(c, 640, 900, t, A('giant'), 14, 420);
  if (t > A('thats') && t < A('but2')) I().pbar(c, W/2, 590, .5*easeOut(tin(t, A('half'), A('dinosaur') + .3)), tin(t, A('thats') + .02, A('thats') + .25));
  if (t > A('tiny') - .05 && t < A('its2') - .01 && (q = P('mouth'))){ c.save(); c.lineCap = 'round'; for (const [w, col] of [[26, '#FFFFFF'], [15, '#FF2A1E']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(q[0] + 30, q[1] + 60, 330, 250, .3, -.6, -.6 + Math.PI*2*tin(t, A('tiny') - .05, A('tiny') + .2)); c.stroke(); } c.restore(); }
  if (t > A('toothpick') + .1 && t < A('so3') && (q = P('snap'))) U().burst(c, q[0], q[1], t, A('toothpick') + .18, 150, '255,240,190', 12);
  if (t > A('broken') - .1 && t < A('lab3')){ U().burst(c, 540, 860, t, A('broken'), 230, '255,240,190', 14); U().sparks(c, 540, 1050, t, A('back3') + .1, 14, 320); fl(A('broken'), .3, .14); }
  if (t > A('steakK') - .05 && t < A('but3')) U().sparks(c, 700, 860, t, A('steakK') + .06, 16, 420);
  if (t > A('bite') - .2 && t < A('its3')){ const tb = A('bite'), u = tin(t, tb - .2, tb), v = .17 + .03*Math.sin(t*14); c.save(); c.translate(540, 520); const k = .4 + .6*backOut(u); c.scale(k, k); c.beginPath(); c.roundRect(-330, -46, 660, 92, 46); c.lineWidth = 18; c.strokeStyle = '#14202B'; c.stroke(); c.fillStyle = '#FFFFFF'; c.fill(); c.beginPath(); c.roundRect(-318, -34, 636, 68, 34); c.clip(); c.fillStyle = '#E6E9F0'; c.fillRect(-330, -46, 660, 92); c.fillStyle = '#FF3B2A'; c.fillRect(-330, -46, 660*lerp(.9, v, easeOut(tin(t, tb, A('weak') + .05))), 92); c.restore(); lab(c, 'BITE', 540, 640, 100, u, WHITE); }
  if (t > A('than') && t < A('and4')){ lab(c, 'ALLOSAURUS', 300, 1420, 82, tin(t, A('than') + .02, A('than') + .2), {pal: [[0, '#D8ECFF'], [1, '#6FB4FF']]}); lab(c, 'T. REX', 825, 1420, 82, tin(t, A('tee') - .05, A('tee') + .15), {pal: [[0, '#FFE8C8'], [1, '#F0A860']]}); }
  if (t > A('slams') && t < A('lab4')){ const h = A('down') + .02; if (t < h) window.A2S.lines(c, t, .6); if (t >= h) I().pow(c, 'CHOP!', 420, 620, t, h, 190); if (q = P('hit')) U().burst(c, q[0], q[1], t, h, 260, '255,226,160', 14); fl(h, .4, .16); }
  if (t > A('lab4') && t < A('but4')){ U().sparks(c, 620, 900, t, A('guillotine') + .03, 18, 460); fl(A('guillotine') + .56, .25, .14); }
  if (t > A('hits') && t < A('and5')){ const h = A('back4') + .04; I().pow(c, 'BAM!', 330, 1480, t, h, 210, '#FFE14A'); if (q = P('hit')) U().burst(c, q[0], q[1], t, h, 280, '255,240,180', 16); fl(h, .5, .18); }
  if (t > A('really') && t < A('this5') - .04) lab(c, 'REAL', 540, 1560, 240, tin(t, A('really'), A('really') + .16), {rot: -.08, ...RED});
  if (t > A('fits') && t < A('the7')){ const h = A('fits') + .08; fl(h, .35, .16); lab(c, '✓', 250, 720, 300, tin(t, h, h + .18), GREEN); }
  if (t > A('healing') - .1 && t < A('it8') - .06 && (q = P('hole'))) for (let i = 0; i < 4; i++){ const u = ((t*.9 + i*.27) % 1); lab(c, '+', q[0] + [-300, 290, -230, 250][i], q[1] - 60 - 300*u, 130, tin(t, A('healing') - .1, A('healing') + .1)*(1 - u*.7), GREEN); }
  if (t > A('it8') - .06 && t < A('so9')) window.A2S.run(c, t, .5);
  window.A2S.slots(c, t); };
})();
