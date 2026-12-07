'use strict';
// =====================================================================
//  NO PAIN — props, body diagrams and Comandante-style graphics.
//  Everything is flat colour + thick outline, no blur.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, fitSize, glow, burst, stamp} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade} = NP;
const P = NP.P = {};

// ---------------------------------------------------------------- Comandante graphics
// cream banner with red caps (the channel's signature title box)
P.cbanner = function(c, s, x, y, k, o = {}){
  if (k <= 0) return;
  const size = o.size || 110; c.save(); c.font = `400 ${size}px ${FONT_T}`; const w = Math.min(o.maxW || 980, c.measureText(s).width + 90), h = size*1.32;
  const sz = fitSize(c, s, size, w - 70, FONT_T, 400);
  c.translate(x, y); c.rotate(o.rot ?? -.025); const sc = lerp(.3, 1, easeBack(clamp(k))); c.scale(sc, sc);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-w/2 + 10, -h/2 + 14, w, h, 22); c.fill();
  c.fillStyle = o.bg || '#FFF4D6'; c.strokeStyle = OL; c.lineWidth = 11; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 22); c.fill(); c.stroke();
  text(c, s, 0, size*.05, sz, {font:FONT_T, weight:400, color:o.color || '#D7261E', ls:2});
  if (o.sub) text(c, o.sub, 0, h/2 + 44, 46, {color:'#FFFFFF', stroke:OL, strokeW:12});
  c.restore();
};
// red tag on a string ("AGE 10")
P.tag = function(c, s, x, y, k, o = {}){
  if (k <= 0) return; const size = o.size || 64;
  c.save(); c.translate(x, y); c.rotate((o.rot ?? .08) + Math.sin((o.t || 0)*3)*.04); c.scale(easeBack(clamp(k)), easeBack(clamp(k)));
  c.font = `400 ${size}px ${FONT_T}`; const w = c.measureText(s).width + 60, h = size*1.3;
  if (o.to){ line(c, [[0, 0], [o.to[0] - x, o.to[1] - y]], 5); }
  c.fillStyle = o.color || '#E03131'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 14); c.fill(); c.stroke(); dot(c, -w/2 + 20, 0, 8, '#FFF4D6', 4);
  text(c, s, 10, size*.05, size, {font:FONT_T, weight:400, color:'#FFFFFF'}); c.restore();
};
// "PAIN" dial
P.gauge = function(c, x, y, s, v, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -230, -230, 460, 300, '#FFF4D6', 10, 30);
  const segs = ['#2FB344', '#94D82D', '#FFD43B', '#FF922B', '#E03131'];
  segs.forEach((col, i) => { const a0 = Math.PI + i*Math.PI/5, a1 = a0 + Math.PI/5; c.beginPath(); c.arc(0, 20, 180, a0, a1); c.arc(0, 20, 110, a1, a0, true); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); });
  const a = Math.PI + clamp(v)*Math.PI + Math.sin(t*30)*(o.jitter || 0);
  line(c, [[0, 20], [Math.cos(a)*160, 20 + Math.sin(a)*160]], 16); line(c, [[0, 20], [Math.cos(a)*156, 20 + Math.sin(a)*156]], 8, '#C92A2A'); dot(c, 0, 20, 22, OL, 0);
  text(c, o.label || 'PAIN', 0, -140, 60, {font:FONT_T, weight:400, color:OL});
  c.restore();
};
// paper file card with a red header (Comandante "ficha")
P.fileCard = function(c, x, y, k, t, o = {}){
  if (k <= 0) return; const w = 760, h = 760;
  c.save(); c.translate(x, y + (1 - easeOut(k))*600); c.rotate(-.03 + (1 - k)*.2);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(-w/2 + 16, -h/2 + 22, w, h, 26); c.fill();
  box(c, -w/2, -h/2, w, h, '#FFFDF5', 10, 26);
  c.save(); c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 26); c.clip(); c.fillStyle = '#D7261E'; c.fillRect(-w/2, -h/2, w, 120); c.restore(); line(c, [[-w/2, -h/2 + 120], [w/2, -h/2 + 120]], 10);
  text(c, o.title || 'MEDICAL FILE', 0, -h/2 + 64, 70, {font:FONT_T, weight:400, color:'#FFFFFF'});
  // photo
  box(c, -w/2 + 40, -h/2 + 160, 220, 240, '#DDEFF5', 8, 10); c.save(); c.beginPath(); c.rect(-w/2 + 40, -h/2 + 160, 220, 240); c.clip(); CAST.ball(c, 'boy', -w/2 + 150, -h/2 + 640, .78, {t, expr:o.expr || 'happy', noShadow:true}); c.restore();
  for (let i = 0; i < 3; i++) line(c, [[-w/2 + 300, -h/2 + 190 + i*60], [w/2 - 40 - (i % 2)*80, -h/2 + 190 + i*60]], 10, '#CED4DA');
  text(c, o.name || 'CIPA', -w/2 + 300, -h/2 + 370, 72, {font:FONT_T, weight:400, color:OL, align:'left'});
  (o.rows || []).forEach(([label, ok, at], i) => { const ky = -h/2 + 470 + i*96, kk = pop(t, at ?? 0, .25);
    text(c, label, -w/2 + 60, ky, 62, {font:FONT_T, weight:400, color:OL, align:'left', alpha:clamp(kk*2)});
    if (kk > 0){ c.save(); c.translate(w/2 - 110, ky); c.scale(kk*.42, kk*.42); FX.icon(c, ok ? 'check' : 'cross', 0, 0, 1); c.restore(); } });
  c.restore();
};
// comic "BONK" impact
P.impact = function(c, x, y, k, word = 'BONK!', o = {}){
  if (k <= 0 || k >= 1) return; const s = easeBack(prog(k, 0, .35))*(1 - prog(k, .8, 1)*.3);
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.12); c.scale(s, s); burst(c, 0, 0, o.r || 170, {color:o.color || '#FFE14D', spikes:12, seed:o.seed || 4});
  text(c, word, 0, 6, o.size || 80, {font:FONT_T, weight:400, color:o.ink || '#E03131', stroke:OL, strokeW:12}); c.restore();
};
P.stars = function(c, x, y, r, t, n = 4){ for (let i = 0; i < n; i++){ const a = t*5 + i*TAU/n; c.save(); c.fillStyle = '#FFE14D'; c.strokeStyle = OL; c.lineWidth = 5; MAU.star(c, x + Math.cos(a)*r, y + Math.sin(a)*r*.35, 22, 9, 5); c.fill(); c.stroke(); c.restore(); } };
P.motion = function(c, x, y, ang, n, len, col = OL){ c.save(); c.translate(x, y); c.rotate(ang); for (let i = 0; i < n; i++) line(c, [[-len/2 + (i % 2)*20, (i - (n - 1)/2)*26], [len/2, (i - (n - 1)/2)*26]], 7, col); c.restore(); };
P.qmarks = function(c, x, y, t, n = 3){ for (let i = 0; i < n; i++){ const a = -1.2 + i*1.2, r = 150 + Math.sin(t*4 + i)*10; text(c, '?', x + Math.cos(a)*r, y - 100 + Math.sin(a)*r*.5 - Math.abs(Math.sin(t*5 + i))*20, 90, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:14, rot:a*.2}); } };

// ---------------------------------------------------------------- everyday props
P.brick = function(c, x, y, s, o = {}){ c.save(); c.translate(x, y); c.scale(s, s); box(c, -70, -40, 140, 60, o.col || '#E03131', 7, 6); for (let k = 0; k < 3; k++){ box(c, -56 + k*44, -60, 28, 22, o.col || '#E03131', 6, 4); } c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-60, -32, 110, 10); c.restore(); };
P.syringe = function(c, x, y, s, ang, push = 0){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  line(c, [[-150, 0], [-260, 0]], 6, '#ADB5BD'); line(c, [[-150, 0], [-262, 0]], 3, '#E9ECEF');
  box(c, -150, -38, 240, 76, 'rgba(220,240,255,.85)', 8, 10); c.fillStyle = '#7CC8FF'; c.fillRect(-146, -30, 150 - push*100, 60);
  for (let k = 0; k < 5; k++) line(c, [[-120 + k*40, -38], [-120 + k*40, -16]], 4);
  box(c, 90, -50, 20, 100, '#ADB5BD', 6, 4); box(c, 110 - push*100, -16, 140, 32, '#CED4DA', 6, 4); box(c, 250 - push*100, -46, 22, 92, '#ADB5BD', 6, 6); c.restore(); };
P.knife = function(c, x, y, s, ang){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  poly(c, [[0, -24], [250, -24], [310, 14], [0, 24]], '#DEE2E6', 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(20, -16, 220, 8);
  box(c, -150, -30, 150, 60, '#8A5A33', 7, 14); for (const k of [-110, -60]) dot(c, k, 0, 7, '#F2C14E', 3); c.restore(); };
P.crate = function(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); box(c, -150, -180, 300, 180, '#C9A27E', 8, 6); for (let k = 0; k < 3; k++) line(c, [[-150, -150 + k*60], [150, -150 + k*60]], 5); line(c, [[-150, -180], [150, 0]], 7); line(c, [[-150, 0], [150, -180]], 7); box(c, -150, -180, 300, 180, null, 8, 6); c.restore(); };
P.cup = function(c, x, y, s, n){ c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-50, -90], [50, -90], [40, 0], [-40, 0]], '#ADB5BD', 7); for (let k = 0; k < n; k++){ const r = rng(k + 3); c.save(); c.translate(-30 + r()*60, -96 - k*6); c.scale(1, .45); dot(c, 0, 0, 22, '#F2C14E', 6); c.restore(); } c.restore(); };
P.coin = function(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(Math.cos(t*12)*s, s); dot(c, 0, 0, 26, '#F2C14E', 6); dot(c, 0, 0, 14, null, 3); c.restore(); };
P.feather = function(c, x, y, s, ang){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 160); c.bezierCurveTo(-90, 60, -70, -100, 0, -170); c.bezierCurveTo(70, -100, 90, 60, 0, 160); c.closePath(); c.fillStyle = '#F8F0FF'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = '#C5B3E6'; c.lineWidth = 4; for (let k = 0; k < 8; k++){ const yy = -120 + k*30; c.beginPath(); c.moveTo(0, yy); c.lineTo(-50 + Math.abs(k - 3)*4, yy - 24); c.moveTo(0, yy); c.lineTo(50 - Math.abs(k - 3)*4, yy - 24); c.stroke(); }
  line(c, [[0, -170], [0, 220]], 7); c.restore(); };
P.ice = function(c, x, y, s, t){ c.save(); c.translate(x, y); c.rotate(.15); c.scale(s, s); box(c, -60, -60, 120, 120, '#BDE9FF', 7, 18); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(-40, -44, 30, 12); c.fillRect(-40, -26, 14, 30);
  c.strokeStyle = '#7CC8FF'; c.lineWidth = 5; for (let k = 0; k < 3; k++){ const a = -2.2 + k*.6, r = 100 + Math.sin(t*6 + k)*8; c.beginPath(); c.moveTo(Math.cos(a)*80, Math.sin(a)*80); c.lineTo(Math.cos(a)*r, Math.sin(a)*r); c.stroke(); }
  for (let k = 0; k < 3; k++) { c.save(); c.translate(-90 + k*90, 110 + ((t*60 + k*30) % 60)); c.fillStyle = '#7CC8FF'; c.beginPath(); c.arc(0, 0, 8, 0, Math.PI); c.lineTo(0, -16); c.closePath(); c.fill(); c.restore(); } c.restore(); };
P.mug = function(c, x, y, s, t, col = '#E03131'){ c.save(); c.translate(x, y); c.scale(s, s); box(c, -60, -70, 120, 140, col, 7, 14); line(c, [[60, -40], [96, -20], [60, 30]], 12); c.fillStyle = '#6B3F1F'; c.beginPath(); c.ellipse(0, -66, 52, 12, 0, 0, TAU); c.fill();
  for (let k = 0; k < 3; k++){ const u = (t*.7 + k/3) % 1; c.globalAlpha = (1 - u)*.8; c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.beginPath(); c.moveTo(-20 + k*20, -90 - u*80); c.bezierCurveTo(-40 + k*20, -120 - u*80, 0 + k*20, -140 - u*80, -20 + k*20, -170 - u*80); c.stroke(); } c.globalAlpha = 1; c.restore(); };
P.rose = function(c, x, y, s, ang){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); line(c, [[0, 0], [0, 300]], 16); line(c, [[0, 0], [0, 300]], 9, '#2F9E44');
  for (const [yy, sx] of [[80, 1], [150, -1], [220, 1]]) poly(c, [[0, yy], [sx*26, yy - 14], [0, yy - 10]], '#2F9E44', 5);
  c.save(); c.translate(-50, 160); c.rotate(-.6); c.fillStyle = '#40C057'; c.beginPath(); c.ellipse(0, 0, 40, 18, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore();
  for (let k = 0; k < 5; k++){ c.save(); c.rotate(k*TAU/5); c.fillStyle = '#E03131'; c.beginPath(); c.ellipse(0, -34, 30, 40, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); } dot(c, 0, 0, 26, '#C92A2A', 6); c.restore(); };
P.pan = function(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#2B2D42'; c.beginPath(); c.ellipse(0, 0, 170, 50, 0, 0, TAU); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); line(c, [[160, -10], [360, -40]], 22); line(c, [[160, -10], [360, -40]], 12, '#5C3B1E');
  c.fillStyle = '#495057'; c.beginPath(); c.ellipse(0, -6, 140, 34, 0, 0, TAU); c.fill(); dot(c, -20, -6, 40, '#FFFFFF', 5); dot(c, -14, -6, 18, '#FFD43B', 4);
  for (let k = 0; k < 4; k++){ const u = (t*1.5 + k/4) % 1; c.globalAlpha = 1 - u; line(c, [[-80 + k*50, -40 - u*90], [-70 + k*50, -60 - u*90], [-84 + k*50, -80 - u*90]], 7, '#FFFFFF'); } c.globalAlpha = 1;
  for (let k = 0; k < 7; k++){ const fl = Math.sin(t*20 + k)*14; poly(c, [[-120 + k*40, 60], [-100 + k*40, 60], [-110 + k*40, 20 - fl]], k % 2 ? '#FF922B' : '#FFD43B', 4); } c.restore(); };
P.flower = function(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [0, 260]], 14); line(c, [[0, 0], [0, 260]], 7, '#2F9E44'); for (let k = 0; k < 8; k++){ c.save(); c.rotate(k*TAU/8 + Math.sin(t)*.05); c.fillStyle = '#FF8FB1'; c.beginPath(); c.ellipse(0, -50, 24, 46, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); } dot(c, 0, 0, 30, '#FFD43B', 6);
  c.strokeStyle = '#FF8FB1'; c.lineWidth = 5; for (let k = 0; k < 3; k++){ const u = (t*.6 + k/3) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.moveTo(40 + k*14, -60 - u*120); c.bezierCurveTo(70 + k*14, -80 - u*120, 20 + k*14, -110 - u*120, 50 + k*14, -130 - u*120); c.stroke(); } c.globalAlpha = 1; c.restore(); };
P.fish = function(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*3)*.05);
  c.beginPath(); c.moveTo(-160, 0); c.bezierCurveTo(-100, -80, 80, -80, 130, 0); c.bezierCurveTo(80, 80, -100, 80, -160, 0); c.closePath(); c.fillStyle = '#8FA8B2'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  poly(c, [[120, 0], [210, -60], [200, 60]], '#8FA8B2', 8); for (let k = 0; k < 4; k++){ c.beginPath(); c.arc(-20 + k*36, 0, 26, -1, 1); c.lineWidth = 4; c.stroke(); }
  line(c, [[-120, -14], [-100, 6]], 6); line(c, [[-100, -14], [-120, 6]], 6);
  c.strokeStyle = '#82C91E'; c.lineWidth = 9; for (let k = 0; k < 4; k++){ const u = (t*.8 + k/4) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.moveTo(-80 + k*60, -70 - u*140); c.bezierCurveTo(-110 + k*60, -100 - u*140, -50 + k*60, -130 - u*140, -80 + k*60, -170 - u*140); c.stroke(); } c.globalAlpha = 1;
  for (let k = 0; k < 3; k++){ const a = t*4 + k*2.1; dot(c, Math.cos(a)*190, -60 + Math.sin(a)*40, 7, OL, 0); } c.restore(); };
P.pill = function(c, x, y, s, ang, a = '#E03131', b = '#FFFFFF'){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.save(); c.beginPath(); c.roundRect(-70, -30, 140, 60, 30); c.clip(); c.fillStyle = a; c.fillRect(-70, -30, 70, 60); c.fillStyle = b; c.fillRect(0, -30, 70, 60); c.restore(); c.beginPath(); c.roundRect(-70, -30, 140, 60, 30); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); line(c, [[0, -30], [0, 30]], 5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-50, -18, 40, 8); c.restore(); };
P.bottle = function(c, x, y, s, t, o = {}){ c.save(); c.translate(x, y); c.scale(s, s); box(c, -110, -230, 220, 290, '#FF922B', 9, 24); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-90, -210, 26, 240); box(c, -126, -300, 252, 80, '#FFFFFF', 9, 14); for (let k = 0; k < 7; k++) line(c, [[-106 + k*36, -290], [-106 + k*36, -230]], 4, '#CED4DA');
  box(c, -100, -170, 200, 150, '#FFFDF5', 7, 10); text(c, o.label || 'PAIN', 0, -128, 46, {font:FONT_T, weight:400, color:'#D7261E'}); text(c, o.label2 || 'RELIEF', 0, -74, 40, {font:FONT_T, weight:400, color:OL}); c.restore(); };
P.chain = function(c, x, y, s, k, t){ c.save(); c.translate(x, y); c.scale(s, s); for (let i = -4; i <= 4; i++){ const sp = k*Math.sign(i || 1)*(40 + Math.abs(i)*20), dy = k*Math.abs(i)*20 + k*k*200*Math.abs(i)/4;
  c.save(); c.translate(i*70 + sp, dy); c.rotate(i % 2 ? Math.PI/2 + k*i*.3 : k*i*.3); c.beginPath(); c.ellipse(0, 0, 44, 24, 0, 0, TAU); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#ADB5BD'; c.stroke(); c.restore(); } c.restore(); };
P.flagUS = function(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s); line(c, [[-180, -160], [-180, 300]], 14); const wv = (u, v) => [-180 + u*360, -150 + v*220 + Math.sin(u*5 - t*6)*14*u];
  for (let k = 0; k < 7; k++){ c.beginPath(); for (let u = 0; u <= 1.001; u += .1){ const p = wv(u, k/7); u ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let u = 1; u >= -.001; u -= .1){ const p = wv(u, (k + 1)/7); c.lineTo(p[0], p[1]); } c.closePath(); c.fillStyle = k % 2 ? '#FFFFFF' : '#E03131'; c.fill(); }
  c.beginPath(); for (let u = 0; u <= .451; u += .05){ const p = wv(u, 0); u ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let u = .45; u >= -.001; u -= .05){ const p = wv(u, 4/7); c.lineTo(p[0], p[1]); } c.closePath(); c.fillStyle = '#2F4FA8'; c.fill();
  c.fillStyle = '#FFFFFF'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++){ const p = wv(.06 + i*.11, .1 + j*.15); MAU.star(c, p[0], p[1], 10, 4, 5); c.fill(); }
  c.beginPath(); for (let u = 0; u <= 1.001; u += .1){ const p = wv(u, 0); u ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let u = 1; u >= -.001; u -= .1){ const p = wv(u, 1); c.lineTo(p[0], p[1]); } c.closePath(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.restore(); };
P.cape = function(c, x, y, s, t, k = 1){ // behind a mauFull at (x, y feet) scale s
  c.save(); c.translate(x, y); c.scale(s, s); const w1 = Math.sin(t*7), w2 = Math.sin(t*7 + 1.4);
  c.beginPath(); c.moveTo(-56, -350); c.lineTo(56, -350); c.bezierCurveTo(120, -250, 170 + w1*20, -140, 230 + w2*30, -40); c.quadraticCurveTo(150, -60 + w1*20, 90 + w2*10, -20); c.quadraticCurveTo(30, -50, -40, -10); c.bezierCurveTo(-90, -120, -90, -250, -56, -350); c.closePath();
  c.fillStyle = '#E03131'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.strokeStyle = '#B02525'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, -330); c.quadraticCurveTo(90, -200, 150 + w1*20, -60); c.stroke(); c.restore(); };
P.hardhat = function(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-110, 0); c.bezierCurveTo(-110, -120, 110, -120, 110, 0); c.closePath(); c.fillStyle = '#FFD43B'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); box(c, -140, -10, 280, 26, '#FAB005', 7, 10); line(c, [[0, -96], [0, -6]], 6); dot(c, 0, -70, 18, '#FFF3BF', 5); c.restore(); };
P.explorer = function(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#B08452'; c.beginPath(); c.ellipse(0, 0, 160, 34, 0, 0, TAU); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.moveTo(-90, 0); c.bezierCurveTo(-96, -110, 96, -110, 90, 0); c.closePath(); c.fillStyle = '#C69C6D'; c.fill(); c.stroke(); box(c, -92, -30, 184, 24, '#6B3F1F', 6, 4); c.restore(); };
P.bandage = function(c, x, y, s, ang){ c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); box(c, -60, -20, 120, 40, '#F2C9A0', 6, 18); box(c, -20, -16, 40, 32, '#E8B488', 4, 6); c.fillStyle = 'rgba(0,0,0,.25)'; for (const [dx, dy] of [[-44, -6], [-44, 6], [44, -6], [44, 6]]){ c.beginPath(); c.arc(dx, dy, 3, 0, TAU); c.fill(); } c.restore(); };

// ---------------------------------------------------------------- the coals
P.coals = function(c, x, y, w, t){
  c.save(); c.translate(x, y);
  c.fillStyle = '#3B2A22'; c.beginPath(); c.ellipse(0, 0, w/2, 70, 0, 0, TAU); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  const R = rng(21);
  for (let i = 0; i < 46; i++){ const a = R()*TAU, r = Math.sqrt(R()), cx = Math.cos(a)*r*(w/2 - 40), cy = Math.sin(a)*r*50 - 6, s = 18 + R()*20, hot = .5 + .5*Math.sin(t*3 + i);
    c.save(); c.translate(cx, cy); c.rotate(R()*3); c.beginPath(); c.moveTo(-s, 0); c.lineTo(-s*.4, -s*.7); c.lineTo(s*.6, -s*.6); c.lineTo(s, s*.1); c.lineTo(s*.2, s*.6); c.closePath();
    c.fillStyle = `rgb(${200 + hot*55},${70 + hot*90},${20 + hot*30})`; c.fill(); c.lineWidth = 4; c.strokeStyle = '#2A1A12'; c.stroke(); c.restore(); }
  // embers rising and heat ripples
  for (let i = 0; i < 26; i++){ const u = (t*.7 + i/26) % 1, ex = (R() - .5)*w*.9 + Math.sin(u*8 + i)*20; c.globalAlpha = 1 - u; dot(c, ex, -u*520, 5 + (i % 3)*2, i % 2 ? '#FFD43B' : '#FF6B1A', 0); }
  c.globalAlpha = .35; c.strokeStyle = '#FFE8CC'; c.lineWidth = 5;
  for (let k = 0; k < 6; k++){ const xx = -w/2 + 80 + k*(w - 160)/5; c.beginPath(); for (let yy = 0; yy < 300; yy += 10){ const px = xx + Math.sin(yy*.05 - t*6 + k)*12; yy ? c.lineTo(px, -60 - yy) : c.moveTo(px, -60); } c.stroke(); }
  c.globalAlpha = 1; c.restore();
};

// ---------------------------------------------------------------- the brain (a character)
P.brain = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  const mood = o.mood || 'happy', shake = mood === 'ouch' ? Math.sin(t*70)*6 : 0; c.translate(shake, 0);
  if (o.glow) glow(c, 0, 0, 320, `rgba(255,${mood === 'ouch' ? 60 : 220},${mood === 'ouch' ? 60 : 120},${o.glow})`);
  const col = mood === 'ouch' ? '#FF7A8A' : '#F7A8C0', dk = shade(col, .78);
  c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(-90, -170, -200, -120, -200, -20); c.bezierCurveTo(-210, 70, -150, 140, -60, 130); c.quadraticCurveTo(0, 150, 60, 130); c.bezierCurveTo(150, 140, 210, 70, 200, -20); c.bezierCurveTo(200, -120, 90, -170, 0, -150); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = dk; c.lineWidth = 7; c.lineCap = 'round';
  for (const q of [[-150, -60, -110, -100, -60, -70], [-170, 20, -120, -10, -90, 30], [150, -60, 110, -100, 60, -70], [170, 20, 120, -10, 90, 30], [-60, -120, -30, -90, -50, -50], [60, -120, 30, -90, 50, -50]]){ c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); }
  line(c, [[0, -150], [0, 120]], 7, dk);
  // face
  const ey = 10;
  if (mood === 'sleep'){ for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*60, ey, 22, .2, Math.PI - .2); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); } c.beginPath(); c.ellipse(0, 70, 16, 10 + Math.sin(t*2)*4, 0, 0, TAU); c.fillStyle = '#5A1414'; c.fill(); c.lineWidth = 5; c.stroke();
    // nightcap + zzz
    c.beginPath(); c.moveTo(-150, -110); c.quadraticCurveTo(0, -260, 160, -120); c.quadraticCurveTo(230, -60, 250, 30); c.quadraticCurveTo(160, -40, 100, -60); c.quadraticCurveTo(0, -120, -150, -110); c.closePath(); c.fillStyle = '#3A86FF'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); dot(c, 250, 34, 26, '#FFFFFF', 6);
    for (let k = 0; k < 3; k++){ const u = (t*.6 + k/3) % 1; text(c, 'Z', 190 + u*120, -180 - u*200, 50 + k*16, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:10, alpha:1 - u}); } }
  else { for (const sx of [-1, 1]){ if (mood === 'ouch'){ c.lineWidth = 10; c.strokeStyle = OL; c.beginPath(); c.moveTo(sx*80, ey - 20); c.lineTo(sx*44, ey); c.lineTo(sx*80, ey + 20); c.stroke(); } else { dot(c, sx*60, ey, 30, '#FFFFFF', 7); dot(c, sx*60 + (o.look || 0)*10, ey + 4, 13, OL, 0); dot(c, sx*60 + 5, ey - 4, 4, '#FFFFFF', 0); } }
    if (mood === 'ouch'){ c.beginPath(); c.ellipse(0, 78, 46, 40 + Math.sin(t*40)*4, 0, 0, TAU); c.fillStyle = '#5A1414'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.ellipse(0, 100, 26, 14, 0, 0, TAU); c.fillStyle = '#E8706B'; c.fill(); }
    else { c.beginPath(); c.arc(0, 60, 34, .15, Math.PI - .15); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); } }
  c.restore();
};
// alarm bell
P.bell = function(c, x, y, s, t, o = {}){
  const ring = o.ring ? Math.sin(t*50)*.22 : 0; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(ring);
  if (o.ring) for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) line(c, [[sx*(130 + k*24), -60 + k*30], [sx*(160 + k*24), -80 + k*30]], 8);
  c.beginPath(); c.moveTo(-110, 60); c.bezierCurveTo(-100, -40, -80, -120, 0, -120); c.bezierCurveTo(80, -120, 100, -40, 110, 60); c.closePath(); c.fillStyle = o.off ? '#8D8D8D' : '#E03131'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-46, -50, 14, 40, .3, 0, TAU); c.fill();
  box(c, -130, 50, 260, 30, o.off ? '#6C6C6C' : '#C92A2A', 8, 10); dot(c, Math.sin(t*50)*(o.ring ? 20 : 0), 100, 22, '#F2C14E', 7); box(c, -20, -150, 40, 32, '#ADB5BD', 6, 6);
  if (o.off){ // taped shut with an OFF tag
    for (const a of [-.5, .5]){ c.save(); c.rotate(a); box(c, -150, -20, 300, 40, '#E9D8A6', 6, 4); c.restore(); }
    P.tag(c, 'OFF', 150, 100, 1, {t, rot:.2, size:52, color:'#495057'}); }
  c.restore();
};

// ---------------------------------------------------------------- skin cross-section with "alarm wires"
P.skin = function(c, t, o = {}){
  const sy = o.surf ?? 760;
  fillAll(c, grad(c, 0, -400, 0, sy, [[0, '#A5D8FF'], [1, '#E7F5FF']]));
  // layers
  const bands = [[sy, '#FFD8C2', '#F2B9A0'], [sy + 150, '#F7A8A8', '#E58C8C'], [sy + 660, '#FFE8A3', '#F2CF6B']];
  bands.forEach(([y, col], i) => { c.fillStyle = col; c.fillRect(-1600, y, 4300, 3000); line(c, [[-1600, y + Math.sin(i)*4], [2700, y]], 8); });
  // epidermis cells
  c.strokeStyle = '#E8A98E'; c.lineWidth = 4; for (let r = 0; r < 3; r++) for (let k = -20; k < 50; k++){ c.beginPath(); c.ellipse(k*46 + (r % 2)*23, sy + 30 + r*42, 20, 16, 0, 0, TAU); c.stroke(); }
  // fat blobs
  for (let k = -10; k < 30; k++) for (let r = 0; r < 3; r++){ dot(c, k*90 + (r % 2)*45, bands[2][0] + 70 + r*90, 40, '#FFF0BF', 5); }
  // blood vessels
  line(c, [[-1600, sy + 520], [300, sy + 480], [1200, sy + 540], [2700, sy + 500]], 40); line(c, [[-1600, sy + 520], [300, sy + 480], [1200, sy + 540], [2700, sy + 500]], 28, '#E03131');
  line(c, [[-1600, sy + 590], [300, sy + 560], [1200, sy + 610], [2700, sy + 580]], 36); line(c, [[-1600, sy + 590], [300, sy + 560], [1200, sy + 610], [2700, sy + 580]], 24, '#4263EB');
  // hair follicles + hairs
  for (const hx of [140, 620, 1010]){ c.fillStyle = '#E58C8C'; c.beginPath(); c.ellipse(hx, sy + 300, 34, 160, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); line(c, [[hx, sy + 420], [hx + 10, sy - 200 + Math.sin(t*2 + hx)*10]], 10); line(c, [[hx, sy + 420], [hx + 10, sy - 200 + Math.sin(t*2 + hx)*10]], 4, '#3B2A20'); }
  // nerve wires with bells at the ends
  const nerves = o.nerves || [[-80, 380], [330, 260], [800, 330], [1180, 230]];
  nerves.forEach(([nx, top], i) => {
    const pts = [[nx - 200, sy + 900], [nx - 80, sy + 640], [nx, sy + top + 60], [nx + 10, sy + 40]];
    line(c, pts, 22); line(c, pts, 12, '#FFD43B');
    line(c, [[nx, sy + top + 60], [nx - 70, sy + 90]], 16); line(c, [[nx, sy + top + 60], [nx - 70, sy + 90]], 8, '#FFD43B');
    if (o.pulse != null){ const u = clamp((o.pulse - i*.05)); if (u > 0 && u < 1){ const p = [lerp(nx + 10, nx - 200, u), lerp(sy + 40, sy + 900, u)]; glow(c, p[0], p[1], 70, 'rgba(255,255,200,.9)'); dot(c, p[0], p[1], 18, '#FFFFFF', 5); } }
    P.bell(c, nx + 10, sy + 70, .28, t + i, {ring:o.ring && (o.ringMask ? o.ringMask[i] : true), off:o.off});
  });
  // labels
  if (o.labels) [['EPIDERMIS', sy + 90], ['DERMIS', sy + 230], ['FAT', bands[2][0] + 60]].forEach(([s, y]) => text(c, s, 1040, y, 40, {font:FONT_T, weight:400, color:'rgba(23,18,15,.55)', align:'right'}));
};

// ---------------------------------------------------------------- a nerve fibre with its little gates
// o: {open: 0..1 or fn(i), rust, cousin, key (0..1 pill-key slide-in), pulse (x of the signal or null), sparks}
P.nerve = function(c, t, o = {}){
  fillAll(c, grad(c, 0, -400, 0, 2300, [[0, '#FDE2E4'], [1, '#F7C6CE']]));
  // tissue cells behind everything (pale blobs with a nucleus) so the outside never reads as empty
  const RC = rng(29);
  for (let i = 0; i < 26; i++){
    const x = RC()*1700 - 300, y = RC()*2300 - 200, r = 90 + RC()*80;
    if (y > 560 && y < 1360) continue;
    const wob = Math.sin(t*.8 + i)*6;
    c.save(); c.translate(x, y + wob); c.rotate(RC()*TAU);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.strokeStyle = 'rgba(214,51,108,.22)'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(0, 0, r, r*.78, 0, 0, TAU); c.fill(); c.stroke();
    dot(c, r*.18, -r*.1, r*.26, 'rgba(214,51,108,.16)', 0); c.restore();
  }
  // a second fibre further back (lower contrast) for depth
  for (const [yy, hh, a] of [[1640, 230, .55], [250, 150, .4]]){
    c.save(); c.globalAlpha = a;
    c.fillStyle = '#9775FA'; c.fillRect(-1600, yy, 4300, hh);
    for (const ww of [yy, yy + hh]){ c.fillStyle = '#FFE066'; c.fillRect(-1600, ww - 20, 4300, 40); line(c, [[-1600, ww - 20], [2700, ww - 20]], 5); line(c, [[-1600, ww + 20], [2700, ww + 20]], 5); }
    for (let x = -1400 + ((t*60) % 300); x < 2600; x += 300){ box(c, x - 40, yy - 44, 80, 50, '#F08C00', 5, 8); }
    c.restore();
  }
  // floating salt ions outside (blue dots marked +) — they rush in when gates open
  const R = rng(13);
  for (let i = 0; i < 120; i++){
    const x = R()*1700 - 300, yy = R()*2200 - 150; if (yy > 600 && yy < 1320) continue;
    const ix = x + Math.sin(t*1.5 + i)*16, iy = yy + Math.cos(t*1.2 + i)*16, big = i % 3 === 0;
    dot(c, ix, iy, big ? 20 : 13, '#4DABF7', 5);
    if (big){ line(c, [[ix - 9, iy], [ix + 9, iy]], 4, '#FFFFFF'); line(c, [[ix, iy - 9], [ix, iy + 9]], 4, '#FFFFFF'); }
  }
  // the fibre: a tube from left to right
  const top = 700, bot = 1220;
  c.fillStyle = grad(c, 0, top, 0, bot, [[0, '#6741D9'], [.5, '#5F3DC4'], [1, '#4C2FA8']]); c.fillRect(-1600, top, 4300, bot - top);
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-1600, top + 40, 4300, 60);
  // inside: a faint lane down the middle and drifting organelles
  c.save(); c.setLineDash([60, 50]); c.lineDashOffset = -t*120; line(c, [[-1600, (top + bot)/2], [2700, (top + bot)/2]], 8, 'rgba(255,255,255,.14)'); c.restore();
  const RO = rng(41);
  for (let i = 0; i < 16; i++){
    const x = ((RO()*2600 + t*40*(.5 + RO())) % 2600) - 700, y = top + 90 + RO()*(bot - top - 180), rot = RO()*TAU;
    c.save(); c.translate(x, y + Math.sin(t*2 + i)*8); c.rotate(rot + Math.sin(t + i)*.2);
    if (i % 3){ c.fillStyle = 'rgba(177,151,252,.55)'; c.strokeStyle = 'rgba(35,15,90,.55)'; c.lineWidth = 5; c.beginPath(); c.roundRect(-44, -18, 88, 36, 18); c.fill(); c.stroke();
      c.beginPath(); for (let k = 0; k <= 6; k++){ const xx = -32 + k*10.7, yy2 = k % 2 ? -7 : 7; k ? c.lineTo(xx, yy2) : c.moveTo(xx, yy2); } c.lineWidth = 4; c.stroke(); }
    else { dot(c, 0, 0, 14, 'rgba(255,212,59,.5)', 0); dot(c, 0, 0, 6, 'rgba(255,255,255,.5)', 0); }
    c.restore();
  }
  for (const yy of [top, bot]){ c.fillStyle = '#FFD43B'; c.fillRect(-1600, yy - 36, 4300, 72); line(c, [[-1600, yy - 36], [2700, yy - 36]], 8); line(c, [[-1600, yy + 36], [2700, yy + 36]], 8);
    c.fillStyle = '#FAB005'; for (let x = -1600; x < 2700; x += 48){ dot(c, x, yy - 18, 10, '#FAB005', 0); dot(c, x + 24, yy + 18, 10, '#FAB005', 0); } }
  // gates on the bottom wall mirror the top ones (same state, no key)
  const gxb = (o.gates || [80, 330, 580, 830, 1080]).map(x => x + 125);
  gxb.forEach((x, i) => {
    const op = typeof o.open === 'function' ? o.open(i) : (o.open || 0), col = o.rust ? '#A0522D' : '#E8590C';
    c.save(); c.translate(x, bot); c.scale(1, -1);
    box(c, -60, -70, 120, 140, o.rust ? '#8B4513' : '#D9480F', 8, 14);
    for (const sx of [-1, 1]){ c.save(); c.translate(sx*52, -60); c.rotate(sx*-op*1.25); box(c, sx < 0 ? 0 : -52, 0, 52, 120, col, 7, 8); c.restore(); }
    if (o.rust){ line(c, [[-60, -10], [60, 40]], 14); line(c, [[-60, -10], [60, 40]], 7, '#868E96'); line(c, [[-60, 40], [60, -10]], 14); line(c, [[-60, 40], [60, -10]], 7, '#868E96'); box(c, -30, 0, 60, 50, '#F2C14E', 7, 8); }
    if (op > .3 && !o.rust){ for (let k = 0; k < 4; k++){ const u = (t*2.5 + k/4 + .3) % 1; dot(c, Math.sin(k*2)*20, -200 + u*400, 13, '#4DABF7', 5); } }
    c.restore();
  });
  // gates (top wall)
  const gx = o.gates || [80, 330, 580, 830, 1080];
  gx.forEach((x, i) => {
    const isC = o.cousin === i, op = typeof o.open === 'function' ? o.open(i) : (o.open || 0);
    const col = isC ? '#20C997' : (o.rust ? '#A0522D' : '#E8590C');
    c.save(); c.translate(x, top);
    box(c, -60, -70, 120, 140, isC ? '#12B886' : (o.rust ? '#8B4513' : '#D9480F'), 8, 14);
    for (const sx of [-1, 1]){ c.save(); c.translate(sx*52, -60); c.rotate(sx*-op*1.25); box(c, sx < 0 ? 0 : -52, 0, 52, 120, col, 7, 8); if (o.rust){ c.fillStyle = 'rgba(90,40,10,.5)'; for (let k = 0; k < 4; k++) dot(c, (sx < 0 ? 16 : -36) + (k % 2)*16, 20 + k*24, 6, 'rgba(90,40,10,.6)', 0); } c.restore(); }
    if (o.rust){ // chains + padlock
      line(c, [[-60, -10], [60, 40]], 14); line(c, [[-60, -10], [60, 40]], 7, '#868E96'); line(c, [[-60, 40], [60, -10]], 14); line(c, [[-60, 40], [60, -10]], 7, '#868E96');
      c.beginPath(); c.arc(0, 0, 22, Math.PI, 0); c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); box(c, -30, 0, 60, 50, '#F2C14E', 7, 8); dot(c, 0, 22, 7, OL, 0); }
    // ions rushing in when open
    if (op > .3 && !o.rust){ for (let k = 0; k < 5; k++){ const u = (t*2.5 + k/5) % 1; dot(c, Math.sin(k*2)*20, -200 + u*400, 13, '#4DABF7', 5); }
      for (let k = 0; k < 6; k++){ const a = t*6 + k; c.save(); c.fillStyle = '#A5D8FF'; c.strokeStyle = OL; c.lineWidth = 4; MAU.star(c, Math.cos(a)*90, -90 + Math.sin(a)*40, 16*op, 6*op, 4); c.fill(); c.stroke(); c.restore(); } }
    if (isC && o.key != null){ const kk = clamp(o.key); P.pill(c, 0, -260 + easeOut(kk)*200, .9, Math.PI/2, '#20C997', '#FFFFFF'); }
    c.restore();
  });
  // the signal running along the inside
  if (o.pulse != null){ const px = o.pulse, py = (top + bot)/2;
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, px - 500, 0, px + 60, 0, [[0, 'rgba(255,240,120,0)'], [1, 'rgba(255,240,120,.8)']]); c.fillRect(px - 500, py - 90, 560, 180); c.restore();
    c.lineWidth = 16; c.strokeStyle = OL; c.beginPath(); for (let k = 0; k < 9; k++){ const xx = px - 360 + k*45, yy = py + (k % 2 ? -50 : 50); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
    c.lineWidth = 8; c.strokeStyle = '#FFF3BF'; c.stroke(); dot(c, px + 20, py, 34, '#FFF3BF', 7); }
};

// ---------------------------------------------------------------- X-ray body with the nerve path hand → spine → brain
P.xray = function(c, t, o = {}){
  fillAll(c, grad(c, 0, -500, 0, 2400, [[0, '#0B1E3A'], [1, '#13335E']]));
  c.strokeStyle = 'rgba(120,200,255,.12)'; c.lineWidth = 3; for (let x = -800; x < 1900; x += 60){ c.beginPath(); c.moveTo(x, -800); c.lineTo(x, 2800); c.stroke(); } for (let y = -800; y < 2800; y += 60){ c.beginPath(); c.moveTo(-800, y); c.lineTo(1900, y); c.stroke(); }
  // body outline (Mauricio-shaped: ball head, jacket body, one arm stretched out to the right)
  const blue = 'rgba(150,215,255,.9)';
  c.lineWidth = 10; c.strokeStyle = blue; c.fillStyle = 'rgba(80,160,230,.18)';
  c.beginPath(); c.arc(540, 360, 190, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(420, 580); c.lineTo(660, 580); c.lineTo(1500, 760); c.lineTo(1500, 900); c.lineTo(700, 820); c.lineTo(720, 1500); c.lineTo(360, 1500); c.lineTo(380, 820); c.lineTo(-300, 1000); c.lineTo(-300, 880); c.closePath(); c.fill(); c.stroke();
  // brain + spine
  c.save(); c.globalAlpha = .9; P.brain(c, 540, 330, .62, t, {mood:o.brainMood || 'happy', glow:o.brainGlow || 0}); c.restore();
  for (let k = 0; k < 16; k++) box(c, 520, 560 + k*58, 40, 44, 'rgba(220,240,255,.9)', 5, 10);
  // the nerve: fingertip (far right) → arm → spine → brain
  const N = [[1480, 830], [1200, 790], [900, 750], [680, 720], [560, 700], [540, 1300], [540, 860], [540, 560], [540, 470]];
  const route = o.route || [[1480, 830], [1200, 790], [900, 750], [680, 720], [560, 680], [550, 600], [545, 470]];
  line(c, route, 22, '#0B1E3A'); line(c, route, 10, '#FFD43B');
  line(c, [[560, 700], [550, 1450]], 18, '#0B1E3A'); line(c, [[560, 700], [550, 1450]], 8, '#FFD43B');
  // pulse along the route (u 0..1)
  if (o.u != null){ const u = clamp(o.u); let L = 0; const seg = []; for (let i = 1; i < route.length; i++){ const d = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]); seg.push(d); L += d; }
    let d = u*L, i = 0; while (i < seg.length - 1 && d > seg[i]){ d -= seg[i]; i++; } const f = clamp(d/seg[i]); const px = lerp(route[i][0], route[i + 1][0], f), py = lerp(route[i][1], route[i + 1][1], f);
    glow(c, px, py, 160, 'rgba(255,250,170,.85)'); dot(c, px, py, 30, '#FFFFFF', 7);
    for (let k = 1; k < 6; k++){ const uu = clamp(u - k*.025); let dd = uu*L, j = 0; while (j < seg.length - 1 && dd > seg[j]){ dd -= seg[j]; j++; } const ff = clamp(dd/seg[j]); dot(c, lerp(route[j][0], route[j + 1][0], ff), lerp(route[j][1], route[j + 1][1], ff), 22 - k*3, `rgba(255,240,150,${.8 - k*.13})`, 0); } }
  // the thorn at the fingertip
  if (o.thorn){ poly(c, [[1510, 690], [1540, 690], [1525, 800]], '#2F9E44', 7); }
};

// ---------------------------------------------------------------- DNA helix (rotating), with an optional broken rung
P.dna = function(c, x, y, h, t, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0);
  const n = o.n || 14, amp = o.amp || 150, sp = h/n, ph = t*(o.spin ?? 2.2);
  const cols = ['#3A86FF', '#FFD43B', '#2FB344', '#E03131'];
  const items = [];
  for (let i = 0; i <= n; i++){ const a = i*.55 + ph, yy = -h/2 + i*sp, x1 = Math.sin(a)*amp, x2 = Math.sin(a + Math.PI)*amp, z = Math.cos(a); items.push({i, yy, x1, x2, z}); }
  // back strand, rungs, front strand
  const strand = (k, front) => { c.beginPath(); items.forEach((it, j) => { const xx = k ? it.x2 : it.x1; j ? c.lineTo(xx, it.yy) : c.moveTo(xx, it.yy); }); c.lineWidth = 30; c.strokeStyle = OL; c.stroke(); c.lineWidth = 18; c.strokeStyle = front ? '#F1F3F5' : '#ADB5BD'; c.stroke(); };
  strand(1, false);
  items.forEach(it => { if (it.i === n) return; const broken = o.broken === it.i, mid = (it.x1 + it.x2)/2, yy = it.yy + sp/2;
    const fl = broken ? (.5 + .5*Math.sin(t*12)) : 0;
    if (broken){ glow(c, mid, yy, 120, `rgba(255,60,60,${.4 + .4*fl})`); line(c, [[it.x1, yy], [mid - 14, yy - 10]], 22); line(c, [[it.x1, yy], [mid - 14, yy - 10]], 12, '#FF3B3B'); line(c, [[mid + 14, yy + 10], [it.x2, yy]], 22); line(c, [[mid + 14, yy + 10], [it.x2, yy]], 12, '#FF3B3B');
      poly(c, [[mid - 20, yy - 30], [mid + 6, yy - 6], [mid - 10, yy + 4], [mid + 18, yy + 32]], null, 6); }
    else { line(c, [[it.x1, yy], [mid, yy]], 20); line(c, [[it.x1, yy], [mid, yy]], 10, cols[it.i % 4]); line(c, [[mid, yy], [it.x2, yy]], 20); line(c, [[mid, yy], [it.x2, yy]], 10, cols[(it.i + 2) % 4]); } });
  strand(0, true);
  c.restore();
};

// ---------------------------------------------------------------- treasure map (the gene as a map to new painkillers)
P.map = function(c, x, y, w, h, k, t, o = {}){
  c.save(); c.translate(x, y); c.rotate(-.04);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-w/2 + 16, -h/2 + 20, w, h);
  c.beginPath(); c.moveTo(-w/2, -h/2); for (let i = 1; i <= 10; i++) c.lineTo(-w/2 + i*w/10, -h/2 + (i % 2 ? 10 : -6)); c.lineTo(w/2, h/2); for (let i = 9; i >= 0; i--) c.lineTo(-w/2 + i*w/10, h/2 + (i % 2 ? -8 : 8)); c.closePath();
  c.fillStyle = '#F3DFA2'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(160,110,40,.18)'; for (let i = 0; i < 12; i++){ const r = rng(i + 9); dot(c, (r() - .5)*w, (r() - .5)*h, 30 + r()*60, 'rgba(160,110,40,.12)', 0); } c.restore();
  // doodles: mountains, palms, compass, sea
  for (const [mx, my] of [[-w*.3, -h*.25], [-w*.18, -h*.3]]) poly(c, [[mx - 60, my + 50], [mx, my - 50], [mx + 60, my + 50]], '#C9A27E', 6);
  c.save(); c.translate(w*.3, -h*.28); line(c, [[0, 60], [10, -20]], 10, '#8A5A33'); for (let k = 0; k < 4; k++){ c.save(); c.translate(10, -20); c.rotate(-2.2 + k*.9); c.fillStyle = '#4C9F70'; c.beginPath(); c.ellipse(36, 0, 40, 12, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); } c.restore();
  c.save(); c.translate(-w*.32, h*.3); c.rotate(t*.3); for (let k = 0; k < 4; k++){ c.rotate(Math.PI/2); poly(c, [[0, -70], [14, 0], [-14, 0]], k % 2 ? '#FFFFFF' : '#E03131', 5); } c.restore(); text(c, 'N', -w*.32, h*.3 - 96, 40, {font:FONT_T, weight:400, color:OL});
  c.strokeStyle = '#4DABF7'; c.lineWidth = 5; for (let k = 0; k < 3; k++){ c.beginPath(); c.arc(w*.25 + k*40, h*.32, 20, Math.PI, 0); c.stroke(); }
  // the dashed route, drawn progressively, ending in an X (with the prize)
  const pts = o.route || [[-w*.36, -h*.05], [-w*.12, h*.12], [w*.02, -h*.08], [w*.18, h*.05], [w*.3, h*.18]];
  FX.arrow(c, pts, k, {color:'#D7261E', width:14, dash:[26, 22]});
  if (k > .95){ const s = easeBack(prog(k, .95, 1)); c.save(); c.translate(pts[pts.length - 1][0], pts[pts.length - 1][1]); c.scale(s, s); line(c, [[-40, -40], [40, 40]], 20, '#D7261E'); line(c, [[40, -40], [-40, 40]], 20, '#D7261E'); c.restore(); }
  c.restore();
};

// ---------------------------------------------------------------- family tree corkboard
P.familyBoard = function(c, x, y, w, h, t, k = 1){
  c.save(); c.translate(x, y);
  box(c, -w/2 - 20, -h/2 - 20, w + 40, h + 40, '#8A5A33', 9, 10); box(c, -w/2, -h/2, w, h, '#D4A373', 6, 4);
  c.fillStyle = 'rgba(120,70,30,.25)'; const R = rng(6); for (let i = 0; i < 80; i++) dot(c, (R() - .5)*w, (R() - .5)*h, 3, 'rgba(120,70,30,.3)', 0);
  const nodes = [[-w*.2, -h*.33], [w*.2, -h*.33], [-w*.32, 0], [0, 0], [w*.32, 0], [-w*.18, h*.32], [w*.18, h*.32]], red = [1, 3, 6];
  const links = [[0, 3], [1, 3], [0, 2], [1, 4], [3, 5], [3, 6]];
  links.forEach(([a, b], i) => { const kk = clamp(k*7 - i); if (kk <= 0) return; const A = nodes[a], B = nodes[b]; line(c, [A, [lerp(A[0], B[0], kk), lerp(A[1], B[1], kk)]], 6, '#C92A2A'); });
  nodes.forEach(([nx, ny], i) => { const kk = pop(k*1.4, i*.08, .2); if (kk <= 0) return; c.save(); c.translate(nx, ny); c.rotate((i % 3 - 1)*.08); c.scale(kk, kk);
    box(c, -60, -66, 120, 132, '#FFFDF5', 6, 4); c.save(); c.beginPath(); c.rect(-48, -54, 96, 90); c.clip(); c.fillStyle = '#DDEFF5'; c.fillRect(-48, -54, 96, 90); c.save(); c.translate(0, 10); c.scale(.36, .36); MAU.mauHead(c, {t, expr:'neutral'}); c.restore(); c.restore();
    dot(c, 0, -66, 10, '#E03131', 4);
    if (red.includes(i) && k > .6){ c.beginPath(); c.ellipse(0, 0, 84, 92, 0, 0, TAU); c.lineWidth = 8; c.strokeStyle = '#E03131'; c.stroke(); }
    c.restore(); });
  c.restore();
};

// ---------------------------------------------------------------- baby in a crib
P.crib = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -300, -230, 600, 230, '#F8F0E3', 8, 10); c.fillStyle = '#A5D8FF'; c.fillRect(-292, -120, 584, 110);
  // baby (ball head + bonnet)
  c.save(); c.translate(0, -230 + Math.sin(t*3)*4); c.scale(.95, .95);
  MAU.mauHead(c, {t, expr:o.expr || 'happy', talk:o.chew ? .3 + .3*Math.abs(Math.sin(t*9)) : 0, blink:(t % 3) > 2.85,
    hair:(cc) => { cc.beginPath(); cc.moveTo(-110, 40); cc.bezierCurveTo(-130, -130, 130, -130, 110, 40); cc.lineTo(92, 30); cc.bezierCurveTo(100, -90, -100, -90, -92, 30); cc.closePath(); cc.fillStyle = '#FFC9DE'; cc.fill(); cc.lineWidth = 7; cc.strokeStyle = OL; cc.stroke(); cc.fillStyle = '#FFFFFF'; for (let k = 0; k < 7; k++){ cc.beginPath(); cc.arc(-90 + k*30, -62 - Math.sin(k/6*Math.PI)*36, 7, 0, TAU); cc.fill(); } line(cc, [[0, -118], [-10, -140], [10, -150]], 6); },
    over:(cc) => { if (o.band) P.bandage(cc, 0, 80, .5, .1); }});
  c.restore();
  // bars + rail
  box(c, -320, -330, 640, 30, '#C98B4B', 8, 10); for (let k = 0; k < 11; k++){ if (k > 2 && k < 8) continue; box(c, -300 + k*58, -310, 22, 300, '#D9A066', 6, 8); }
  box(c, -340, -20, 680, 40, '#C98B4B', 8, 10);
  // mobile
  line(c, [[0, -560], [0, -460]], 5); line(c, [[-120, -460], [120, -460]], 6); c.save(); c.translate(0, -460); c.rotate(Math.sin(t)*.1); for (const [mx, col] of [[-110, '#FFD43B'], [0, '#FF8FB1'], [110, '#74C0FC']]){ line(c, [[mx, 0], [mx, 50]], 3); c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 5; MAU.star(c, mx, 70, 26, 11, 5); c.fill(); c.stroke(); } c.restore();
  c.restore();
};

// ---------------------------------------------------------------- X-ray film of a leg with a crack
P.legFilm = function(c, x, y, s, t, k = 1){
  c.save(); c.translate(x, y); c.scale(s, s);
  box(c, -230, -420, 460, 840, '#F1F3F5', 10, 18); box(c, -200, -390, 400, 780, '#0E1A2B', 6, 8);
  c.save(); c.beginPath(); c.rect(-200, -390, 400, 780); c.clip();
  c.fillStyle = 'rgba(120,180,230,.18)'; c.beginPath(); c.moveTo(-110, -400); c.bezierCurveTo(-150, 0, -120, 300, -90, 400); c.lineTo(90, 400); c.bezierCurveTo(120, 300, 150, 0, 110, -400); c.closePath(); c.fill();
  const bone = '#E9F4FF';
  c.fillStyle = bone; c.strokeStyle = '#9CC8EE'; c.lineWidth = 6;
  c.beginPath(); c.roundRect(-36, -380, 72, 330, 30); c.fill(); c.stroke(); dot(c, -26, -40, 40, bone, 6); dot(c, 26, -40, 40, bone, 6);
  c.beginPath(); c.roundRect(-40, 0, 52, 360, 24); c.fill(); c.stroke(); c.beginPath(); c.roundRect(24, 10, 26, 340, 12); c.fill(); c.stroke();
  // the crack
  const f = .5 + .5*Math.sin(t*10); glow(c, -14, 170, 110, `rgba(255,50,50,${(.35 + .45*f)*k})`);
  c.lineWidth = 9; c.strokeStyle = '#FF3B3B'; c.globalAlpha = k; c.beginPath(); c.moveTo(-44, 140); c.lineTo(-20, 160); c.lineTo(-34, 180); c.lineTo(-4, 196); c.lineTo(-18, 214); c.lineTo(16, 226); c.stroke(); c.globalAlpha = 1;
  c.restore(); dot(c, -170, -390, 12, '#ADB5BD', 4); dot(c, 170, -390, 12, '#ADB5BD', 4);
  c.restore();
};

// ---------------------------------------------------------------- "PAIN" as a bodyguard (red spiky mane, shades, black suit)
CAST.HAIR.spiky = () => ({back(c, t){ burst(c, 0, -6, 150 + Math.sin(t*6)*4, {spikes:13, color:'#E03131', lw:9, seed:12, rot:t*.2}); }});
CAST.GUESTS.guard = {outfit:'jacket', tie:'#111111', top:'#1E1E24', pants:'#1E1E24', shoes:'#111111', hair:'spiky', shades:true,
  over(c, t){ line(c, [[96, 10], [104, 60], [70, 110]], 6, '#DEE2E6'); dot(c, 98, 8, 9, '#DEE2E6', 4); }};
CAST.GUESTS.baby = {kid:true};
})();
