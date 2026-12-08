// Thumbnail "TURTLE INVASION" (vertical 1080x1920): tiny turtle on a coin → red arrow → GIANT frowning turtle, the pond full of turtles behind, shocked Mauricio at the side.
// Render: cd ../Mauricio-New-Plantels && node tools/thumb.js ../tortuga-estanque-v2/thumb.js ../tortuga-estanque-v2/out/thumbnail.png
const crowd = (() => { let sd = 11; const R = () => (sd = (sd*16807)%2147483647)/2147483647, out = [];
  for (let i = 0; i < 46; i++){ const x = -7 + R()*13.5, z = -6.5 + R()*9.5; if (Math.hypot(x - 1.0, z - 3.6) < 2.3 || Math.hypot(x + 2.2, z + 3.2) < 1.0) continue; out.push({t:'turtle', kind:'slider', x, z, s:1.0 + R()*.7, swim:true, y:.05, flip:R() < .5, mini:true, phase:R()*9, brow:.4}); }
  for (const a of [-1.9, -.9, .2, 1.3, 2.1]) out.push({t:'turtle', kind:'slider', x:-2.2 + a*Math.cos(.35), z:-3.2 + a*Math.sin(.35), base:.36, s:.6, flip:a > 0, mini:true, brow:.4});
  return out; })();
VIDEO({
  title: 'thumbnail', total: 1, noFade: true, captions: false,
  shots: [{tpl:'pond', dur:1, sway:0, grade:'rgba(255,140,0,.30)', bloom:1.7, vig:.5,
    cam:[[0, [1.1, 2.5, 9.7], [.5, .4, 1.5], 50], [1, [1.1, 2.5, 9.7], [.5, .4, 1.5], 50]],
    things:[{t:'turtle', kind:'slider', x:.9, z:4.4, s:2.5, swim:true, y:.05, brow:1, mouth:.18, flip:true}, ...crowd],
    ov:[{t:'coin', x:.19, y:.84, sc:1.15}, {t:'turtle', kind:'baby', x:.19, y:.808, sc:.4, ay:420}, {t:'arrow', x:.47, y:.78, sc:.55, rot:-.5},
        {t:'mauBust', x:.85, y:.80, sc:.62, expr:'shock', cap:true}],
    title:{lines:['TURTLE', 'INVASION'], y:.105, size:212, rot:-.035}}],
});
