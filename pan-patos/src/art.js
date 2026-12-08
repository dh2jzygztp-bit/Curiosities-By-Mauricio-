'use strict';
// =====================================================================
//  PAN PARA LOS PATOS — art library + camera template
//  2D cut-out style, black outlines, flat colours. Built on Mauricio New Plantels.
//  (generated into video.js by make.sh: src/art.js + src/shots.js)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, elastic, pop, rng, kick, shakeXY, text, bigWord, banner, stamp, burst, speedLines, sparkles, arrow, icon, glow, card, rr} = FX;

// ---------------------------------------------------------------- small helpers
const hex = h => h[0] === 'r' ? h.match(/\d+/g).map(Number) : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${Math.round(A[0] + (B[0] - A[0])*k)},${Math.round(A[1] + (B[1] - A[1])*k)},${Math.round(A[2] + (B[2] - A[2])*k)})`; };
const stk = (c, w = 8) => { c.lineWidth = w; c.strokeStyle = OL; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
const ln = (c, pts, w, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
const limb = (c, pts, w, col, ol = 10) => { ln(c, pts, w + ol*2, OL); ln(c, pts, w, col); };
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const heart = (c, x, y, s, col = '#FF4D6D') => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-60, -10, -34, -52, 0, -22); c.bezierCurveTo(34, -52, 60, -10, 0, 26); c.closePath(); c.fillStyle = col; c.fill(); stk(c, 7); c.restore(); };
const star5 = (c, x, y, r, col = '#FFE14D') => { c.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, rr_ = i % 2 ? r*.45 : r; c.lineTo(x + Math.cos(a)*rr_, y + Math.sin(a)*rr_); } c.closePath(); c.fillStyle = col; c.fill(); stk(c, 5); };

// ---------------------------------------------------------------- the world: sky, trees, pond, bank
const HZ = 860, BANK = 1450;       // far shore line, water/bank edge
function tree(c, x, y, s, t, seed = 0){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#7A4B28'; c.beginPath(); c.roundRect(-18, -150, 36, 150, 8); c.fill(); stk(c, 8);
  const sway = Math.sin(t*.9 + seed)*5;
  for (const [bx, by, r, col] of [[-62 + sway, -190, 78, '#2E9A45'], [64 + sway, -196, 74, '#2E9A45'], [0 + sway, -262, 92, '#3FB35A'], [-30 + sway, -168, 66, '#3FB35A'], [40 + sway, -170, 60, '#46BC62']]){
    circ(c, bx, by, r); c.fillStyle = col; c.fill(); stk(c, 8);
  }
  c.restore();
}
function cloud(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#FFFFFF'; c.globalAlpha = .96; for (const [dx, dy, r] of [[-50, 6, 34], [-10, -12, 44], [42, 4, 38], [78, 12, 26]]){ circ(c, dx, dy, r); c.fill(); } c.beginPath(); c.roundRect(-84, 6, 190, 32, 16); c.fill(); c.restore(); }
function lily(c, x, y, s, t, ph = 0){
  c.save(); c.translate(x, y + Math.sin(t*1.4 + ph)*2); c.scale(s, s*.38);
  c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 70, .35, TAU - .25); c.closePath(); c.fillStyle = '#3FB04C'; c.fill(); stk(c, 7/s);
  c.beginPath(); c.arc(-14, -10, 20, 0, TAU); c.fillStyle = '#58CB63'; c.globalAlpha = .6; c.fill(); c.restore();
}
function reed(c, x, y, s, t, ph = 0){
  c.save(); c.translate(x, y); const sw = Math.sin(t*1.2 + ph)*.05; c.rotate(sw); c.scale(s, s);
  ln(c, [[0, 0], [0, -190]], 9, '#2F7D32'); c.beginPath(); c.roundRect(-11, -250, 22, 74, 11); c.fillStyle = '#7A4B28'; c.fill(); stk(c, 6);
  ln(c, [[0, 0], [24, -120]], 7, '#3A9A3A'); c.restore();
}
function tuft(c, x, y, s, col = '#2F8F3A'){ c.save(); c.translate(x, y); c.scale(s, s); for (const a of [-.5, -.15, .2, .55]){ c.save(); c.rotate(a); ln(c, [[0, 0], [0, -46]], 8, col); c.restore(); } c.restore(); }
function flower(c, x, y, s, col){ c.save(); c.translate(x, y); c.scale(s, s); ln(c, [[0, 0], [0, 34]], 5, '#2F8F3A'); for (let i = 0; i < 5; i++){ circ(c, Math.cos(i*TAU/5)*9, Math.sin(i*TAU/5)*9, 8); c.fillStyle = col; c.fill(); } circ(c, 0, 0, 6); c.fillStyle = '#FFE14D'; c.fill(); c.restore(); }

// the whole park: o.algae 0..1 (pond turns green), o.dusk 0..1 (warm evening), o.sunny
function park(c, t, o = {}){
  const alg = o.algae || 0, dusk = o.dusk || 0;
  const X0 = -800, X1 = 1880, Y0 = -1100, Y1 = 2900;
  // sky
  let g = c.createLinearGradient(0, Y0, 0, HZ + 20);
  g.addColorStop(0, mix(mix('#4FB3F5', '#7A8E55', alg*.55), '#E8814A', dusk)); g.addColorStop(1, mix(mix('#D2F0FF', '#C9D88A', alg*.55), '#FFD99A', dusk));
  c.fillStyle = g; c.fillRect(X0, Y0, X1 - X0, HZ + 20 - Y0);
  c.fillStyle = mix('#FFF7B8', '#FFB347', dusk); circ(c, 860, 430 + dusk*140, 96); c.fill();
  glow(c, 860, 430 + dusk*140, 340, 'rgba(255,240,170,.45)');
  cloud(c, ((t*6 + 120) % 1900) - 400, 330, 1.7); cloud(c, ((t*4 + 900) % 1900) - 400, 560, 1.2); cloud(c, ((t*5 + 1500) % 1900) - 400, 190, 1.0);
  // hills
  c.fillStyle = mix('#7CC57A', '#9AA85A', alg*.4); c.beginPath(); c.moveTo(X0, HZ); for (let x = X0; x <= X1; x += 40) c.lineTo(x, HZ - 130 - Math.sin(x*.0042)*70 - Math.sin(x*.011)*22); c.lineTo(X1, HZ); c.closePath(); c.fill(); stk(c, 8);
  c.fillStyle = mix('#5FB866', '#8A9B4A', alg*.4); c.beginPath(); c.moveTo(X0, HZ); for (let x = X0; x <= X1; x += 40) c.lineTo(x, HZ - 58 - Math.sin(x*.006 + 2)*40); c.lineTo(X1, HZ); c.closePath(); c.fill(); stk(c, 8);
  // far trees
  [[-220, .8, 0], [30, 1.0, 1], [250, .7, 2], [760, .85, 3], [1000, 1.05, 4], [1230, .8, 5], [1480, .9, 6]].forEach(([x, s, sd]) => tree(c, x, HZ + 14, s, t, sd));
  // water
  g = c.createLinearGradient(0, HZ, 0, BANK + 40);
  g.addColorStop(0, mix(mix('#63C6F4', '#9DBB45', alg), '#F5B26B', dusk*.55)); g.addColorStop(1, mix(mix('#2A82CC', '#4C7C22', alg), '#C0643A', dusk*.4));
  c.fillStyle = g; c.fillRect(X0, HZ, X1 - X0, BANK + 40 - HZ);
  // far shore
  c.fillStyle = mix('#4DAA4A', '#7C9A3C', alg*.5); c.fillRect(X0, HZ - 6, X1 - X0, 34); c.beginPath(); c.moveTo(X0, HZ + 28); c.lineTo(X1, HZ + 28); stk(c, 6);
  for (let x = -700; x < 1800; x += 70) tuft(c, x + (x*7 % 23), HZ + 6, .8, '#2F7D32');
  // ripples (perspective: rows get wider apart toward the viewer)
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < 30; i++){
    const y = HZ + 22 + Math.pow(i/29, 1.55)*(BANK - HZ - 10), k = (y - HZ)/(BANK - HZ), len = 40 + k*130;
    for (let j = 0; j < 9; j++){
      const x = ((j*217 + i*131 + t*(10 + k*22)*(i % 2 ? 1 : -1)) % 1900) - 400;
      c.globalAlpha = .18 + .18*k; c.strokeStyle = alg > .5 ? '#E7F5A8' : '#FFFFFF'; c.lineWidth = 3 + k*4;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len*.5, y - 5 - k*6, x + len, y); c.stroke();
    }
  }
  c.restore();
  // sun glints
  c.save(); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 14; i++){ c.globalAlpha = .25 + .45*Math.abs(Math.sin(t*2 + i*1.7)); const y = HZ + 40 + (i*53 % 280); c.fillRect(600 + (i*97 % 500) + Math.sin(t + i)*12, y, 46 + (i % 3)*20, 6); } c.restore();
  // lily pads
  [[160, 1010, 1.1], [420, 1180, 1.6], [900, 1040, 1.2], [700, 1300, 1.9], [60, 1330, 2.2], [1010, 1380, 2.0], [560, 960, .8]].forEach(([x, y, s], i) => lily(c, x, y, s, t, i));
  [[-60, HZ + 28, 1.0], [140, HZ + 30, 1.3], [980, HZ + 30, 1.2], [1180, HZ + 28, 1.0]].forEach(([x, y, s], i) => reed(c, x, y, s, t, i));
  // algae: scum, blobs and bubbles
  if (alg > 0){
    const R = rng(5);
    for (let i = 0; i < 70; i++){
      const y = HZ + 40 + R()*(BANK - HZ - 20), k = (y - HZ)/(BANK - HZ), x = R()*1800 - 360, r = (30 + R()*90)*(.5 + k)*alg;
      const a = clamp(alg*1.6 - R()*.5);
      c.save(); c.globalAlpha = a*.85; c.fillStyle = i % 3 ? '#8DB62E' : '#B6C83A'; c.beginPath(); c.ellipse(x + Math.sin(t*.8 + i)*10, y, r, r*.28, 0, 0, TAU); c.fill(); c.globalAlpha = a*.5; c.strokeStyle = '#4C7C22'; c.lineWidth = 4; c.stroke(); c.restore();
    }
    for (let i = 0; i < 40; i++){
      const x = ((i*173) % 1800) - 360, y0 = HZ + 60 + ((i*89) % (BANK - HZ - 80)), ph = (t*.45 + i*.37) % 1;
      c.save(); c.globalAlpha = alg*.9*(1 - ph); circ(c, x + Math.sin(t*2 + i)*8, y0 - ph*50, 6 + (i % 4)*3); c.strokeStyle = '#E9F7A0'; c.lineWidth = 4; c.stroke(); c.restore();
    }
  }
  // bank
  g = c.createLinearGradient(0, BANK, 0, Y1); g.addColorStop(0, '#66C650'); g.addColorStop(.35, '#4DB046'); g.addColorStop(1, '#3A9440');
  c.fillStyle = g; c.beginPath(); c.moveTo(X0, BANK + 30); for (let x = X0; x <= X1; x += 60) c.lineTo(x, BANK + 6 + Math.sin(x*.012)*14 + Math.sin(x*.031)*6); c.lineTo(X1, Y1); c.lineTo(X0, Y1); c.closePath(); c.fill(); stk(c, 9);
  c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(X0, BANK + 36, X1 - X0, 16);
  for (let i = 0; i < 40; i++){ const x = -700 + (i*113 % 2500), y = BANK + 80 + (i*157 % 900); tuft(c, x, y, .9 + (i % 3)*.25); }
  [[120, 1760, '#FF6F91'], [470, 1860, '#FFD93D'], [830, 1790, '#FFFFFF'], [980, 1900, '#FF6F91'], [-100, 1830, '#FFD93D']].forEach(([x, y, col]) => flower(c, x, y, 1.3, col));
  if (dusk > 0){ c.fillStyle = `rgba(255,120,40,${dusk*.18})`; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
}
// ---------------------------------------------------------------- bread
function breadSlice(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  const rot = o.rotten || 0, path = k => { c.beginPath(); c.moveTo(-80*k, -10*k); c.bezierCurveTo(-112*k, -22*k, -112*k, -82*k, -70*k, -94*k); c.bezierCurveTo(-50*k, -114*k, -20*k, -110*k, 0, -102*k); c.bezierCurveTo(20*k, -110*k, 50*k, -114*k, 70*k, -94*k); c.bezierCurveTo(112*k, -82*k, 112*k, -22*k, 80*k, -10*k); c.lineTo(80*k, 80*k); c.quadraticCurveTo(80*k, 96*k, 64*k, 96*k); c.lineTo(-64*k, 96*k); c.quadraticCurveTo(-80*k, 96*k, -80*k, 80*k); c.closePath(); };
  path(1); c.fillStyle = mix('#C98A3B', '#6B5A2A', rot); c.fill(); stk(c, 9);
  path(.84); c.fillStyle = mix('#F8E1AB', '#B7B06A', rot); c.fill();
  c.fillStyle = mix('#EBCB8E', '#9A9456', rot); for (const [dx, dy, r] of [[-34, -50, 6], [20, -62, 5], [-8, -10, 7], [38, 6, 5], [-40, 34, 6], [10, 48, 5], [44, 50, 4]]){ circ(c, dx, dy, r); c.fill(); }
  if (rot > 0){ // mould
    const R = rng(3); for (let i = 0; i < 16; i++){ const px = (R() - .5)*130, py = (R() - .5)*150 - 5, r = (5 + R()*14)*rot; c.globalAlpha = clamp(rot*1.6 - R()*.5); circ(c, px, py, r); c.fillStyle = i % 2 ? '#5E9A3A' : '#3D6E5A'; c.fill(); c.globalAlpha = 1; }
  }
  c.restore();
}
function crumb(c, x, y, s, rot = 0){ c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.beginPath(); c.moveTo(-26, -8); c.lineTo(-8, -24); c.lineTo(20, -18); c.lineTo(28, 6); c.lineTo(8, 24); c.lineTo(-20, 18); c.closePath(); c.fillStyle = '#F2D49B'; c.fill(); stk(c, 7); c.fillStyle = '#C98A3B'; c.beginPath(); c.moveTo(-8, -24); c.lineTo(20, -18); c.lineTo(22, -10); c.lineTo(-6, -15); c.closePath(); c.fill(); c.restore(); }
function sandwich(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  breadSlice(c, 0, 20, 1.0, {});                      // bottom
  c.save(); c.translate(0, -6); c.fillStyle = '#5DC24A'; c.beginPath(); c.moveTo(-100, 0); for (let i = 0; i <= 8; i++) c.lineTo(-100 + i*25, i % 2 ? 22 : -2); c.lineTo(100, 6); c.lineTo(100, -10); c.lineTo(-100, -10); c.closePath(); c.fill(); stk(c, 7); c.fillStyle = '#EF4B3F'; c.beginPath(); c.roundRect(-70, -16, 140, 22, 11); c.fill(); stk(c, 7); c.fillStyle = '#FFD84D'; c.beginPath(); c.roundRect(-84, -2, 168, 14, 7); c.fill(); stk(c, 6); c.restore();
  breadSlice(c, 0, -96, 1.0, {rot: .03});             // top
  c.restore();
}
function breadFloat(c, x, y, s, t, ph = 0, o = {}){
  const b = Math.sin(t*2.2 + ph)*4;
  c.save(); c.globalAlpha = .35; c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(x, y + 8*s, 80*s, 18*s, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.beginPath(); c.rect(x - 200*s, y - 260*s, 400*s, 260*s + 6); c.clip(); breadSlice(c, x, y - 40*s + b, s*.62, {rot: Math.sin(t + ph)*.12, rotten: o.rotten || 0}); c.restore();
}

// ---------------------------------------------------------------- ducks
const DUCKS = [
  {head:'#1E9E68', body:'#B9B4A8', chest:'#8C5B3B', wing:'#8C867A', ring:true},
  {head:'#B98457', body:'#C99C6E', chest:'#AA784C', wing:'#9B6C43', ring:false},
  {head:'#FFFFFF', body:'#FFFFFF', chest:'#F1F1F1', wing:'#DDE2E8', ring:false},
  {head:'#F6D544', body:'#F8DE6E', chest:'#F6D544', wing:'#E8BE3E', ring:false},
];
// duck: origin = waterline/feet line, faces right (dir:-1 flips). o: {col, dir, water, expr, open, flap, wing:0..1 angel, bread, belly, baby, halo, t, bob, walk, tilt}
function duck(c, x, y, s, o = {}){
  const P = DUCKS[o.col || 0], d = o.dir || 1, t = o.t || 0, baby = o.baby ? 1 : 0;
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(d*s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  const lw = Math.max(7, 2.4/s); c.translate(0, o.bob != null ? Math.sin(t*3 + o.bob)*5 : 0);
  if (o.water){ c.beginPath(); c.rect(-600, -900, 1200, 900); c.clip(); }
  const bs = baby ? .82 : 1, belly = 1 + (o.belly || 0)*.38;
  const O = () => { c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };
  if (!o.water){ // legs + feet
    const w = o.walk ? Math.sin(o.walk)*22 : 0;
    for (const [lx, ph] of [[-24, 1], [26, -1]]){ ln(c, [[lx, -14], [lx + w*ph, 22]], 16 + lw*2, OL); ln(c, [[lx, -14], [lx + w*ph, 22]], 11, '#F28C1C'); c.beginPath(); c.moveTo(lx + w*ph - 8, 20); c.lineTo(lx + w*ph + 40, 24); c.lineTo(lx + w*ph + 6, 38); c.lineTo(lx + w*ph - 20, 36); c.closePath(); c.fillStyle = '#F28C1C'; c.fill(); O(); }
  }
  // tail
  c.beginPath(); c.moveTo(-96*bs, -78*bs); c.lineTo(-166*bs, -122*bs + (baby ? 14 : 0)); c.lineTo(-124*bs, -44*bs); c.closePath(); c.fillStyle = P.body; c.fill(); O();
  // body
  c.save(); c.translate(0, -62*bs); c.scale(1, belly); c.beginPath(); c.ellipse(0, 0, 118*bs, 64*bs, 0, 0, TAU); c.fillStyle = P.body; c.fill(); O();
  c.save(); c.clip(); c.fillStyle = P.chest; c.beginPath(); c.ellipse(80*bs, 6*bs, 52*bs, 64*bs, 0, 0, TAU); c.fill(); c.restore(); c.restore();
  // wing
  const flap = o.flap || 0, wq = o.wing || 0;
  c.save(); c.translate(-18*bs, -92*bs*(1 + (belly - 1)*.5));
  if (wq > .02){ // ANGEL WING: the wing sticks out, feathers fanned and twisted
    const n = 6; c.rotate(-.35*wq + Math.sin(t*14)*.04*(o.twitch || 0));
    for (let i = 0; i < n; i++){
      const a = lerp(-2.95, -1.35, i/(n - 1)) + (i > 3 ? .24*wq : 0), L = lerp(150, 118, i/(n - 1))*lerp(.7, 1, wq);
      c.save(); c.rotate(a*wq + (1 - wq)*(-3.05)); c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(L*.55, -30, L, 0); c.quadraticCurveTo(L*.55, 30, 0, 12); c.closePath();
      c.fillStyle = i % 2 ? P.wing : mix(P.wing, '#FFFFFF', .35); c.fill(); O(); c.restore();
    }
    circ(c, 0, 0, 18); c.fillStyle = P.wing; c.fill(); O();
  } else { c.rotate(-flap*1.15); c.beginPath(); c.moveTo(14, -6); c.quadraticCurveTo(-60, -52, -118*bs, -10); c.quadraticCurveTo(-60, 40, 14, 24); c.closePath(); c.fillStyle = P.wing; c.fill(); O(); ln(c, [[-6, 6], [-84, 0]], 5, 'rgba(0,0,0,.25)'); }
  c.restore();
  // neck + ring + head
  const hx = 104*bs, hy = -170*bs, hr = (baby ? 52 : 44);
  c.beginPath(); c.moveTo(60*bs, -96*bs); c.quadraticCurveTo(64*bs, -150*bs, hx - 20, hy + 6); c.lineTo(hx + 24, hy + 22); c.quadraticCurveTo(hx + 14, -110*bs, 112*bs, -84*bs); c.closePath(); c.fillStyle = P.head; c.fill(); O();
  if (P.ring){ c.save(); c.beginPath(); c.moveTo(60*bs, -96*bs); c.quadraticCurveTo(64*bs, -150*bs, hx - 20, hy + 6); c.lineTo(hx + 24, hy + 22); c.quadraticCurveTo(hx + 14, -110*bs, 112*bs, -84*bs); c.closePath(); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(40*bs, -124*bs, 100*bs, 16*bs); c.restore(); }
  circ(c, hx, hy, hr); c.fillStyle = P.head; c.fill(); O();
  if (o.sick){ circ(c, hx, hy, hr); c.fillStyle = 'rgba(120,170,40,.5)'; c.fill(); }
  // bill
  const op = o.open || 0, bx = hx + hr*.78, by = hy + 6;
  c.save(); c.translate(bx, by); c.rotate(-op*.3); c.beginPath(); c.moveTo(0, -10); c.lineTo(52, -6); c.quadraticCurveTo(68, 2, 52, 10); c.lineTo(0, 10); c.closePath(); c.fillStyle = '#FFB321'; c.fill(); O(); c.restore();
  c.save(); c.translate(bx, by + 6); c.rotate(op*.3); c.beginPath(); c.moveTo(0, -2); c.lineTo(44, 0); c.quadraticCurveTo(56, 8, 42, 14); c.lineTo(0, 12); c.closePath(); c.fillStyle = '#F39A10'; c.fill(); O(); c.restore();
  if (op > .3){ c.save(); c.translate(bx + 6, by + 8); c.rotate(op*.3*.5); c.beginPath(); c.ellipse(14, 8, 22*op, 8*op, 0, 0, TAU); c.fillStyle = '#E8566A'; c.fill(); c.restore(); }
  // eye
  const ex = hx + 10, ey = hy - 12, e = o.expr || 'idle';
  const eyeWhite = (r) => { circ(c, ex, ey, r); c.fillStyle = '#FFFFFF'; c.fill(); O(); };
  if (e === 'happy'){ c.beginPath(); c.arc(ex, ey + 6, 13, Math.PI + .3, TAU - .3); c.lineWidth = lw + 2; c.strokeStyle = OL; c.stroke(); }
  else if (e === 'love'){ heart(c, ex, ey + 2, .5); }
  else if (e === 'star'){ star5(c, ex, ey, 18); }
  else if (e === 'dizzy'){ eyeWhite(15); c.beginPath(); for (let a = 0; a < 14; a += .3) c.lineTo(ex + Math.cos(a + t*6)*a*1.1, ey + Math.sin(a + t*6)*a*1.1); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
  else if (e === 'greedy'){ eyeWhite(17); circ(c, ex + 5, ey, 5.5); c.fillStyle = OL; c.fill(); c.beginPath(); c.moveTo(ex - 22, ey - 24); c.lineTo(ex + 18, ey - 10); c.lineWidth = lw + 3; c.strokeStyle = OL; c.stroke(); }
  else if (e === 'sad'){ eyeWhite(16); circ(c, ex + 2, ey + 4, 8); c.fillStyle = OL; c.fill(); circ(c, ex + 5, ey + 1, 3); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(ex - 18, ey - 14); c.lineTo(ex + 14, ey - 36); c.lineWidth = lw - 1; c.strokeStyle = OL; c.stroke(); const tk = (t*1.3 + (o.bob || 0)) % 1; c.save(); c.globalAlpha = 1 - tk*.5; c.translate(ex + 4, ey + 20 + tk*34); c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(10, 2, 0, 8); c.quadraticCurveTo(-10, 2, 0, -12); c.fillStyle = '#7AD3F7'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
  else if (e === 'x'){ c.beginPath(); c.moveTo(ex - 11, ey - 11); c.lineTo(ex + 11, ey + 11); c.moveTo(ex + 11, ey - 11); c.lineTo(ex - 11, ey + 11); c.lineWidth = lw + 3; c.strokeStyle = OL; c.stroke(); }
  else { eyeWhite(13); circ(c, ex + 4, ey + 1, 6.5); c.fillStyle = OL; c.fill(); circ(c, ex + 6, ey - 2, 2.2); c.fillStyle = '#fff'; c.fill(); }
  if (o.bread) crumb(c, bx + 58, by + 6, .9, .4);
  if (o.halo){ c.save(); c.translate(hx - 4, hy - hr - 30 + Math.sin(t*3)*4); c.beginPath(); c.ellipse(0, 0, 46, 14, -.1, 0, TAU); c.lineWidth = 14; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#FFE14D'; c.stroke(); c.restore(); }
  c.restore();
  if (o.water){ // little ripple ring around the waterline
    c.save(); c.globalAlpha = .55; c.strokeStyle = '#FFFFFF'; c.lineWidth = Math.max(3, 4*s); const rp = ((t*.9 + (o.bob || 0)) % 1);
    c.beginPath(); c.ellipse(x, y, 140*s*(1 + rp*.25), 20*s*(1 + rp*.25), 0, 0, TAU); c.globalAlpha = .55*(1 - rp); c.stroke(); c.restore();
  }
}

// ---------------------------------------------------------------- rat
function rat(c, x, y, s, o = {}){
  const d = o.dir || 1, t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(d*s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  const O = () => { c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); };
  ln(c, [[-80, -40], [-130, -20], [-170, -50], [-210, -20]], 9 + 12, OL); ln(c, [[-80, -40], [-130, -20], [-170, -50], [-210, -20]], 9, '#E7A6B0'); // tail
  c.beginPath(); c.ellipse(0, -46, 92, 48, 0, 0, TAU); c.fillStyle = '#8B8D9B'; c.fill(); O();
  for (const lx of [-40, 40]){ c.beginPath(); c.ellipse(lx, -4, 20, 12, 0, 0, TAU); c.fillStyle = '#E7A6B0'; c.fill(); O(); }
  c.beginPath(); c.moveTo(60, -80); c.quadraticCurveTo(110, -96, 150, -52); c.quadraticCurveTo(110, -20, 60, -22); c.closePath(); c.fillStyle = '#9C9EAC'; c.fill(); O();
  circ(c, 154, -52, 11); c.fillStyle = '#F08FA0'; c.fill(); O();
  circ(c, 76, -96, 30); c.fillStyle = '#9C9EAC'; c.fill(); O(); circ(c, 76, -96, 17); c.fillStyle = '#F4B5C0'; c.fill();
  circ(c, 118, -62, 9); c.fillStyle = '#fff'; c.fill(); O(); circ(c, 121, -61, 5); c.fillStyle = OL; c.fill();
  if (o.sneaky){ c.beginPath(); c.moveTo(104, -80); c.lineTo(130, -68); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); }
  for (const dy of [-8, 4]) ln(c, [[132, -44 + dy], [178, -52 + dy*2]], 3, OL);
  if (o.bread) crumb(c, 160, -30, .9, .3);
  c.restore();
}
// ---------------------------------------------------------------- girl
function arm2(c, sx, sy, hx, hy, col, w, bend){
  const L = 92; let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1; const mx = 2*L - 3; if (d > mx){ const k = mx/d; hx = sx + dx*k; hy = sy + dy*k; dx *= k; dy *= k; d = mx; }
  const a = Math.sqrt(Math.max(1, L*L - (d/2)**2)), nx = -dy/d, ny = dx/d, ex = sx + dx/2 + nx*a*bend, ey = sy + dy/2 + ny*a*bend;
  limb(c, [[sx, sy], [ex, ey], [hx, hy]], w, col, 8); return [hx, hy];
}
// girl: feet at (x,y), ~560 px tall at s=1.  o: {expr, R:[dx,dy], L:[dx,dy] (hand targets from the shoulders), hold:'bread'|'sandwich', blink, look:[x,y], flip, bounce, t, talk}
function girl(c, x, y, s, o = {}){
  const t = o.t || 0, bounce = o.bounce ? -Math.abs(Math.sin(t*8))*o.bounce : 0;
  c.save(); c.translate(x, y + bounce); c.scale((o.flip ? -1 : 1)*s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, 96, 15, 0, 0, TAU); c.fill();
  const SK = '#FFE3CE', O = (w = 7) => { c.lineWidth = w; c.strokeStyle = OL; c.stroke(); };
  for (const sx of [-1, 1]){ limb(c, [[sx*28, -36], [sx*28, -152]], 20, SK, 7); limb(c, [[sx*28, -36], [sx*28, -74]], 21, '#FFFFFF', 7); c.beginPath(); c.ellipse(sx*32, -12, 36, 16, 0, 0, TAU); c.fillStyle = '#E5383B'; c.fill(); O(); }
  // back hair + pigtails
  c.fillStyle = '#6A3B22'; circ(c, 0, -446, 98); c.fill(); O(8);
  for (const sx of [-1, 1]){ c.save(); c.translate(sx*116, -388 + Math.sin(t*3 + sx)*4); c.rotate(sx*.25); c.beginPath(); c.ellipse(0, 0, 38, 66, 0, 0, TAU); c.fill(); O(8); c.restore(); }
  // dress
  c.beginPath(); c.moveTo(-60, -338); c.lineTo(60, -338); c.lineTo(114, -138); c.quadraticCurveTo(0, -112, -114, -138); c.closePath(); c.fillStyle = '#FF6FA5'; c.fill(); O(8);
  star5(c, 0, -246, 28, '#FFFFFF'); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-26, -338); c.lineTo(0, -310); c.lineTo(26, -338); c.closePath(); c.fill(); O(6);
  // arms
  const sh = [[-60, -316], [60, -316]], tgt = [o.L || [-70, 150], o.R || [70, 150]];
  const hands = [0, 1].map(i => arm2(c, sh[i][0], sh[i][1], sh[i][0] + tgt[i][0], sh[i][1] + tgt[i][1], SK, 22, i ? -1 : 1));
  for (let i = 0; i < 2; i++){ circ(c, sh[i][0], sh[i][1], 26); c.fillStyle = '#FF6FA5'; c.fill(); O(7); circ(c, hands[i][0], hands[i][1], 21); c.fillStyle = SK; c.fill(); O(7); }
  if (o.hold){ const h = hands[1]; if (o.hold === 'bread') breadSlice(c, h[0] + 6, h[1] - 18, .34, {rot: .25}); else if (o.hold === 'sandwich') sandwich(c, h[0] + 4, h[1] - 24, .3, {rot: .1}); else if (o.hold === 'crumb') crumb(c, h[0] + 6, h[1] - 8, .8, .3); }
  // head
  c.save(); c.translate(0, -446); c.rotate(Math.sin(t*2)*.03 + (o.tilt || 0));
  circ(c, 0, 0, 92); c.fillStyle = SK; c.fill(); O(8);
  c.fillStyle = '#6A3B22'; c.beginPath(); c.moveTo(-95, -8); c.bezierCurveTo(-100, -90, -50, -104, 0, -104); c.bezierCurveTo(50, -104, 100, -90, 95, -8); c.bezierCurveTo(84, -50, 70, -62, 46, -58); c.bezierCurveTo(40, -36, 12, -36, 2, -64); c.bezierCurveTo(-14, -36, -48, -42, -50, -62); c.bezierCurveTo(-70, -60, -88, -48, -95, -8); c.closePath(); c.fill(); O(8);
  for (const sx of [-1, 1]){ c.save(); c.translate(sx*70, -84); c.rotate(sx*.5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, -26); c.lineTo(-30, 26); c.closePath(); c.fillStyle = '#E5383B'; c.fill(); O(6); c.beginPath(); c.moveTo(0, 0); c.lineTo(30, -26); c.lineTo(30, 26); c.closePath(); c.fill(); O(6); circ(c, 0, 0, 9); c.fillStyle = '#C42B2E'; c.fill(); O(5); c.restore(); }
  const ex = o.expr || 'happy', look = o.look || [0, 0], bl = o.blink;
  for (const sx of [-1, 1]){
    c.save(); c.translate(sx*34, 8);
    if (ex === 'happy' || ex === 'proud' || bl){ c.beginPath(); c.arc(0, 4, 15, Math.PI + .25, TAU - .25); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); }
    else { const big = ex === 'shock' ? 1.35 : 1; c.beginPath(); c.ellipse(0, 0, 21*big, 25*big, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); O(6); circ(c, look[0]*7 + 1, look[1]*7 + 2, ex === 'shock' ? 6.5 : 11); c.fillStyle = OL; c.fill(); if (ex !== 'shock'){ circ(c, look[0]*7 + 5, look[1]*7 - 4, 3.6); c.fillStyle = '#fff'; c.fill(); } }
    c.restore();
  }
  c.fillStyle = 'rgba(255,120,140,.55)'; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*60, 42, 20, 12, 0, 0, TAU); c.fill(); }
  c.save(); c.translate(0, 52);
  if (ex === 'happy' || ex === 'proud'){ c.beginPath(); c.arc(0, -8, 24, .15, Math.PI - .15); c.fillStyle = '#7A1F2B'; c.fill(); O(6); c.beginPath(); c.arc(0, 4, 12, .3, Math.PI - .3); c.fillStyle = '#F07A86'; c.fill(); }
  else if (ex === 'shock'){ c.beginPath(); c.ellipse(0, 8, 16, 24, 0, 0, TAU); c.fillStyle = '#7A1F2B'; c.fill(); O(6); }
  else if (ex === 'sad'){ c.beginPath(); c.arc(0, 22, 20, Math.PI + .4, TAU - .4); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
  else if (o.talk != null){ c.beginPath(); c.ellipse(0, 6, 16, 6 + o.talk*16, 0, 0, TAU); c.fillStyle = '#7A1F2B'; c.fill(); O(6); }
  else { c.beginPath(); c.arc(0, -4, 18, .2, Math.PI - .2); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
  c.restore();
  if (ex === 'sad' || ex === 'shock'){ for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*56, -26); c.lineTo(sx*14, -38 - (ex === 'shock' ? 8 : -4)*sx*-1); c.lineWidth = 8; c.strokeStyle = '#4A2A18'; c.stroke(); } }
  c.restore(); c.restore();
}
// ---------------------------------------------------------------- misc props
function lolli(c, x, y, s, col, rot = 0){ c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); ln(c, [[0, 0], [0, 130]], 12 + 14, OL); ln(c, [[0, 0], [0, 130]], 12, '#FFFFFF'); circ(c, 0, 0, 62); c.fillStyle = col; c.fill(); stk(c, 9); c.beginPath(); for (let a = 0; a < 14; a += .2) c.lineTo(Math.cos(a)*a*4.2, Math.sin(a)*a*4.2); c.lineWidth = 9; c.strokeStyle = '#FFFFFF'; c.stroke(); c.restore(); }
function wrapped(c, x, y, s, col, rot = 0){ c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*40, 0); c.lineTo(sx*92, -34); c.lineTo(sx*92, 34); c.closePath(); c.fillStyle = col; c.fill(); stk(c, 8); } c.beginPath(); c.roundRect(-52, -34, 104, 68, 34); c.fillStyle = col; c.fill(); stk(c, 9); c.beginPath(); c.moveTo(-14, -30); c.lineTo(8, 30); c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); c.restore(); }
function pea(c, x, y, s){ circ(c, x, y, 22*s); c.fillStyle = '#6BD04A'; c.fill(); stk(c, 6*s); circ(c, x - 7*s, y - 7*s, 6*s); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); }
function corn(c, x, y, s, rot = 0){ c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(0, 40); c.quadraticCurveTo(sx*50, -10, sx*18, -90); c.quadraticCurveTo(sx*6, -30, 0, 40); c.fillStyle = '#58B947'; c.fill(); stk(c, 7); } c.beginPath(); c.ellipse(0, -30, 30, 76, 0, 0, TAU); c.fillStyle = '#FFD93D'; c.fill(); stk(c, 8); for (let i = -3; i <= 3; i++) for (let j = 0; j < 5; j++){ c.beginPath(); c.arc(i*8, -76 + j*24, 6, 0, TAU); c.fillStyle = '#F2B91A'; c.fill(); } c.restore(); }
function bowl(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-90, -40); c.lineTo(90, -40); c.quadraticCurveTo(80, 60, 0, 62); c.quadraticCurveTo(-80, 60, -90, -40); c.closePath(); c.fillStyle = '#E8D5B5'; c.fill(); stk(c, 9); c.fillStyle = '#C9B28F'; c.beginPath(); c.ellipse(0, -40, 90, 18, 0, 0, TAU); c.fill(); stk(c, 8); c.restore(); }
function oats(c, x, y, s){ bowl(c, x, y, s); c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.ellipse(0, -40, 80, 14, 0, 0, TAU); c.fillStyle = '#F3E2B6'; c.fill(); for (let i = 0; i < 14; i++){ c.save(); c.translate(-62 + i*9.5, -48 - (i*37 % 22)); c.rotate(i*.7); c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, TAU); c.fillStyle = i % 2 ? '#E6CC8E' : '#F7EBC8'; c.fill(); stk(c, 3); c.restore(); } c.restore(); }
function peasBowl(c, x, y, s){ bowl(c, x, y, s); for (let i = 0; i < 11; i++) pea(c, x + (-56 + (i*23) % 112)*s, y + (-62 - (i*17 % 30))*s, s*.9); }
function beetle(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s); for (const sx of [-1, 1]) for (const dy of [-18, 0, 18]) ln(c, [[sx*24, dy], [sx*52, dy + Math.sin(t*10 + dy)*6 + 6]], 6, OL); c.beginPath(); c.ellipse(0, 0, 34, 46, 0, 0, TAU); c.fillStyle = '#2E7D5B'; c.fill(); stk(c, 7); ln(c, [[0, -44], [0, 44]], 4, OL); circ(c, 0, -52, 16); c.fillStyle = '#1D4F3A'; c.fill(); stk(c, 6); circ(c, -6, -56, 3); circ(c, 6, -56, 3); c.fillStyle = '#fff'; c.fill(); c.restore(); }
function plantW(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s); for (const [a, L] of [[-.6, 110], [-.2, 150], [.2, 130], [.6, 100]]){ c.save(); c.rotate(a + Math.sin(t*1.5 + a)*.05); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-30, -L*.5, 0, -L); c.quadraticCurveTo(30, -L*.5, 0, 0); c.fillStyle = '#4CC25A'; c.fill(); stk(c, 6); c.restore(); } c.restore(); }
function stink(c, x, y, s, t, n = 3){ c.save(); for (let i = 0; i < n; i++){ const ph = (t*.7 + i/n) % 1, xx = x + (i - (n - 1)/2)*60*s + Math.sin(ph*8 + i)*16*s, yy = y - ph*220*s; c.globalAlpha = Math.sin(ph*Math.PI)*.85; c.beginPath(); c.moveTo(xx, yy); c.bezierCurveTo(xx + 28*s, yy - 26*s, xx - 28*s, yy - 52*s, xx, yy - 80*s); c.lineWidth = 12*s; c.strokeStyle = '#7DBB2E'; c.lineCap = 'round'; c.stroke(); c.lineWidth = 5*s; c.strokeStyle = '#C5E86C'; c.stroke(); } c.restore(); }
function fly(c, x, y, t, ph = 0){ const a = t*5 + ph, fx = x + Math.cos(a)*50, fy = y + Math.sin(a*1.3)*30; c.save(); c.translate(fx, fy); circ(c, 0, 0, 7); c.fillStyle = OL; c.fill(); c.globalAlpha = .8; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*7, -7, 9, 5, sx*.5 + Math.sin(t*60)*.4, 0, TAU); c.fillStyle = '#E6F4FF'; c.fill(); stk(c, 2); } c.restore(); }
function trashCan(c, x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-70, -170); c.lineTo(70, -170); c.lineTo(58, 0); c.lineTo(-58, 0); c.closePath(); c.fillStyle = '#7C8794'; c.fill(); stk(c, 9); for (const dx of [-30, 0, 30]) ln(c, [[dx, -150], [dx*.85, -20]], 6, '#5C6670'); for (const [dx, dy, r] of [[-30, -190, 34], [14, -204, 40], [44, -184, 30]]){ circ(c, dx, dy, r); c.fillStyle = ['#C94F4F', '#E8C45A', '#7A9BD0'][(dx + 100) % 3 | 0]; c.fill(); stk(c, 7); } c.beginPath(); c.roundRect(-82, -190, 164, 26, 10); c.fillStyle = '#9AA5B1'; c.fill(); stk(c, 8); c.restore(); }
function bar(c, x, y, w, h, k, col, label, size = 44){ c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x - w/2 + 8, y - h/2 + 10, w, h, h/2); c.fill(); c.fillStyle = '#FFFDF5'; rr(c, x - w/2, y - h/2, w, h, h/2); c.fill(); stk(c, 10); c.save(); rr(c, x - w/2 + 8, y - h/2 + 8, w - 16, h - 16, (h - 16)/2); c.clip(); c.fillStyle = col; c.fillRect(x - w/2 + 8, y - h/2 + 8, (w - 16)*clamp(k), h - 16); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - w/2 + 8, y - h/2 + 12, (w - 16)*clamp(k), (h - 16)*.28); c.restore(); text(c, label, x, y - h/2 - 36, size, {color: '#FFFFFF', stroke: OL, strokeW: size*.22}); c.restore(); }

// ---------------------------------------------------------------- the camera template
// one shot = {world(c, lt, X), ui(c, lt, X), cam:[{t,x,y,z,r}], hits:[t], bw:0..1, shake}
const off = document.createElement('canvas'); off.width = W; off.height = H; const octx = off.getContext('2d');
function camAt(keys, lt){
  if (!keys || !keys.length) return {x: 540, y: 960, z: 1, r: 0};
  if (lt <= keys[0].t) return {r: 0, ...keys[0]};
  for (let i = 0; i < keys.length - 1; i++){ const a = keys[i], b = keys[i + 1]; if (lt <= b.t){ const k0 = prog(lt, a.t, b.t), k = (b.e === 'lin') ? k0 : (b.e === 'out' ? easeOut(k0) : ease(k0)); return {x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), r: lerp(a.r || 0, b.r || 0, k)}; } }
  const l = keys[keys.length - 1]; return {r: 0, ...l};
}
TPL.park = {dur: 2, draw(c, lt, s, X){
  const cam = camAt(s.cam, lt), kk = kick(lt, s.hits, .32), sh = shakeXY(X.t, (s.shake || 0) + 20*kick(lt, s.hits, .4));
  const hand = [Math.sin(X.t*1.3)*5, Math.cos(X.t*1.7)*5];          // gentle handheld drift: the camera is never still
  const z = cam.z*(1 + (s.punch ?? .09)*kk);
  const g = s.bw ? octx : c; if (s.bw){ octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); }
  g.save(); g.translate(W/2 + sh[0] + hand[0], H/2 + sh[1] + hand[1]); g.scale(z, z); g.rotate(cam.r); g.translate(-cam.x, -cam.y);
  s.world(g, lt, X);
  g.restore();
  if (s.bw){ c.save(); c.filter = `grayscale(${s.bw}) contrast(1.2) brightness(.78)`; c.drawImage(off, 0, 0); c.restore(); }
  if (s.ui) s.ui(c, lt, X);
}};

window.ART = {hex, mix, stk, ln, limb, circ, heart, star5, park, tree, cloud, lily, tuft, breadSlice, crumb, sandwich, breadFloat, duck, rat, girl, lolli, wrapped, pea, corn, bowl, oats, peasBowl, beetle, plantW, stink, fly, trashCan, bar, camAt, HZ, BANK};
})();
