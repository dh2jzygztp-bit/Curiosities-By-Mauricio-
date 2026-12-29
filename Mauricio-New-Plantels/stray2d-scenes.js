// stray2d-scenes.js: the scenes of "Never Give a Freezing Cat a Blanket" (../cat-blanket/video.js). Names: st*. Word times come from window.STX. One shot per sentence. Drawings: stray2d-art.js (ST2). Camera: T2S.
(function(){
'use strict';
const {inked, line, lg, rg, clamp, lerp, ease, easeOut, easeIn, backOut, tin, popIn, bump, shadow} = CH, {stray, ice, yard} = ST2, {camAt, apply} = T2S, S = (window.ANI = window.ANI || {scenes: {}}).scenes, OL = MAU.OL, TAU = Math.PI*2;
const A = k => { const v = (window.STX || {})[k]; if (v == null) throw new Error('STX.' + k); return v; }, osc = (t, f, p = 0) => Math.sin(t*f + p);
const view = (c, t, K, o, fn) => { const cm = camAt(t, K, o || {}); c.save(); apply(c, cm); fn(cm); c.restore(); };

// ---------------------------------------------------------------- 1. frame 0: a cat in a block of ice, wrapped in your blanket. It shivers and it stares at you
S.stOpen = (c, t) => { const end = A('with'), gl = tin(t, .62, .8), bl = bump(t, .5, .16), sh = 5*osc(t, 58)*(1 - .5*gl), X = 540, Y = 1262;
  view(c, t, [[0, 540, 900, 1], [.5, 540, 916, 1.13, 'o'], [end, 540, 934, 1.21, 'l']], {sh: [[0, 26]]}, () => { yard(c, t, {gy: 1236, sky: ['#A9E1FF', '#2C7FD0', 'rgba(255,255,255,.17)']}); shadow(c, X, Y + 10, 480, .26); ice(c, X + sh, Y, .95, g => stray(g, 0, 0, .95, {t, wrap: 1, hem: 0, eye: gl > .5 ? 'angry' : 'wide', look: gl > .5 ? [0, .1] : [.75*osc(t, 7.5), 0], blink: bl, mouth: 'grit', cold: .35, w: 8}), {}); }); };
})();
