// avatar.js: the profile picture of the channel, to go with banner.js (runs after it, see make.js). window.AVATAR
// YouTube cuts the square into a circle and shows it as small as 36 px (Shorts, comments). So: one face, thick lines, two
// strong colours, the whole head inside the circle. Teeth or a mouth around him turn into noise at that size (tried, dropped).
(function(){
'use strict';
const {mk, poly, TAU} = BANNER.kit, S = 1080, C = S/2;
MAU.EXPR.avatar = {eyes: 'n', brow: [-.12, -.12, -24], mouth: 'laugh'}; // amazed and happy (the banner already has him screaming); big pupils and a wide mouth: what is left of a face at 36 px
const hq = cv => { const c = cv.getContext('2d', {alpha: false}); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; return c; };

function draw(size = S){ const cv = mk(S, S), c = hq(cv);
  // rays in the colours of the title of the banner
  const g = c.createRadialGradient(C, 560, 40, C, 560, 800); ['#FFF59A', '#FFD21E', '#FF9A14', '#FF6A14'].forEach((k, i) => g.addColorStop(i/3, k)); c.fillStyle = g; c.fillRect(0, 0, S, S);
  c.save(); c.translate(C, 560); c.fillStyle = 'rgba(255,90,0,.42)'; for (let i = 0; i < 11; i++){ const a = i/11*TAU + .1, b = a + .5/11*TAU; poly(c, [[0, 0], [Math.cos(a)*1200, Math.sin(a)*1200], [Math.cos(b)*1200, Math.sin(b)*1200]]); c.fill(); } c.restore();
  // Mauricio with a white sticker rim
  const M = mk(1080, 1920); MAU.mauBust(M.getContext('2d'), 494, 558, 3.16, {t: 1.2, expr: 'avatar', look: [.25, .1], tilt: -.07, pose: 'idle'});
  { const m = M.getContext('2d'), v = m.createLinearGradient(0, 930, 0, S); v.addColorStop(0, 'rgba(24,30,74,0)'); v.addColorStop(1, 'rgba(24,30,74,.5)'); m.globalCompositeOperation = 'source-atop'; m.fillStyle = v; m.fillRect(0, 930, 1080, 990); } // shade on the clothes: the white shirt does not melt into a white page
  const W = mk(1080, 1920), w = W.getContext('2d'); w.drawImage(M, 0, 0); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#FFF'; w.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 48; i++) c.drawImage(W, Math.cos(i/48*TAU)*18, Math.sin(i/48*TAU)*18); c.drawImage(M, 0, 0);
  if (size === S) return cv; const o = mk(size, size); hq(o).drawImage(cv, 0, 0, size, size); return o; }

// how it looks: next to the banner, on a Short, and at the small sizes (dark and white pages). short = a picture of one of the videos
function preview(short){ const P = mk(1600, 1010), c = hq(P), B = BANNER.draw(), A = draw(), [sx, sy, sw, sh] = BANNER.SAFE; c.fillStyle = '#0F0F0F'; c.fillRect(0, 0, 1600, 1010);
  const small = w => { let q = A; while (q.width/2 > w){ const n = mk(q.width/2, q.height/2); hq(n).drawImage(q, 0, 0, n.width, n.height); q = n; } return q; };
  const av = (x, y, w) => { c.save(); c.beginPath(); c.arc(x + w/2, y + w/2, w/2, 0, TAU); c.clip(); c.drawImage(small(w), x, y, w, w); c.restore(); };
  const box = (x, y, w, h, r, fn) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); fn(); c.restore(); };
  const tx = (s, x, y, f, k = '#FFF') => { c.font = f + ' Arial, sans-serif'; c.fillStyle = k; c.fillText(s, x, y); };
  tx('EN TU CANAL', 40, 60, 'bold 24px'); box(40, 84, 940, 257, 24, () => c.drawImage(B, sx, sy, sw, sh, 40, 84, 940, 257)); av(40, 372, 200); tx('Curiosities By Mauricio', 272, 462, 'bold 50px'); tx('@curiositiesbymauricio', 272, 512, '30px', '#AAA');
  tx('EN UN SHORT', 1040, 60, 'bold 24px'); box(1040, 84, 500, 886, 28, () => { c.drawImage(short, 1040, 84, 500, 889); const g = c.createLinearGradient(0, 760, 0, 970); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.75)'); c.fillStyle = g; c.fillRect(1040, 760, 500, 210); }); av(1062, 900, 48); tx('@curiositiesbymauricio', 1122, 932, 'bold 22px');
  tx('EN CHIQUITO', 40, 660, 'bold 24px'); for (const [x, k] of [[40, '#212121'], [520, '#FFFFFF']]){ box(x, 684, 460, 286, 24, () => { c.fillStyle = k; c.fillRect(x, 684, 460, 286); }); let q = x + 24; for (const w of [176, 88, 48, 36]){ av(q, 827 - w/2, w); q += w + 21; } }
  return P; }
window.AVATAR = {draw, preview};
})();
