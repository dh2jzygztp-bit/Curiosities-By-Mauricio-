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
const CAPS_LIST = [[0.0, 1.09, "She tossed a piece"], [0.98, 1.87, "of *bread* to a"], [1.76, 2.78, "hungry duck."], [2.98, 4.03, "Kind thing to do,"], [3.92, 4.41, "right?"], [4.6, 5.29, "*Wrong.*"], [5.75, 6.72, "Years later,"], [6.61, 7.57, "I went back to"], [7.46, 8.71, "that same pond."], [8.9, 10.12, "The water was thick"], [10.01, 10.77, "and *green.*"], [11.15, 12.32, "*Hundreds* of ducks,"], [12.21, 13.69, "all fighting over *bread.*"], [13.81, 14.61, "And one of them"], [14.5, 15.44, "couldn't *fly.*"], [15.7, 16.3, "How?"], [16.57, 17.63, "*Bread* is *junk* food"], [17.52, 18.22, "for ducks."], [18.27, 19.26, "It fills them up,"], [19.15, 20.18, "but it has almost"], [20.07, 21.11, "no *nutrition.*"], [21.18, 22.29, "So they stop eating"], [22.18, 23.21, "the plants and bugs"], [23.1, 24.15, "they really need."], [24.24, 25.32, "Baby ducks that eat"], [25.21, 26.26, "too much *bread* can"], [26.15, 27.48, "grow a *twisted* wing."], [27.52, 28.87, "It's called *angel* wing."], [28.96, 29.83, "And they may never"], [29.72, 30.35, "*fly.*"], [30.53, 31.64, "And the leftover *bread?*"], [31.76, 32.57, "It *rots* in the"], [32.46, 33.05, "water."], [33.1, 34.14, "It feeds the *algae,*"], [34.03, 35.0, "and the pond turns"], [34.89, 36.04, "into *green* *soup.*"], [36.2, 37.34, "*Rats* love it too."], [37.4, 38.62, "Soon the whole park"], [38.51, 39.5, "smells like a *trash*"], [39.39, 39.88, "can."], [40.04, 41.23, "And the *weirdest* twist?"], [41.26, 42.53, "Ducks don't know *bread*"], [42.42, 43.28, "is bad for them."], [43.33, 44.12, "To a duck,"], [44.01, 45.25, "*bread* is like *candy.*"], [45.33, 46.08, "Want to feed them?"], [46.17, 46.85, "*Peas,*"], [46.74, 47.21, "*oats,*"], [47.1, 47.8, "or *corn.*"], [47.86, 49.02, "Or just watch."], [49.17, 49.93, "So if she had"], [49.82, 50.7, "asked me,"], [50.59, 51.34, "I'd have said:"], [51.39, 52.2, "*keep* the *bread.*"], [52.22, 53.12, "Make a *sandwich.*"], [53.24, 54.04, "Now you know."]];
// =====================================================================
//  PAN PARA LOS PATOS — storyboard (30 shots, word-aligned to words.json)
//  Every shot: moving camera (cam keys + handheld), hit/zoom kicks, crisp vector art, no blur.
//  Times written as ABSOLUTE seconds of the voice so they line up with words.json.
// =====================================================================
(function(){
const A = ART;
const {W, H, TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, bigWord, banner, stamp, burst, speedLines, sparkles, icon, glow, rr} = FX;

// shot boundaries (seconds) — each one starts on a word of the narration
const B = [0, 2.9, 4.5, 5.8, 7.3, 8.85, 11.1, 13.7, 15.6, 16.55, 18.25, 21.15, 24.15, 27.4, 28.95, 30.45, 31.75, 33.05, 36.15, 37.35, 39.95, 41.25, 43.2, 45.2, 46.2, 47.85, 49.15, 51.35, 52.15, 53.2, 54.3];
const TOTAL = 54.3;
const rel = (i, arr) => arr.map(a => Array.isArray(a) ? [a[0] - B[i], ...a.slice(1)] : a - B[i]);   // absolute → shot-local
function S(i, o){ return {tpl: 'park', dur: B[i + 1] - B[i], ...o, hits: rel(i, o.hits || []), sfx: rel(i, o.sfx || [])}; }
const K = (t, x, y, z, e, r) => ({t, x, y, z, e, r});

// ------------------------------------------------------------ shared pieces
const R = rng(7), CROWD = [];
for (let i = 0; i < 70; i++){ const k = R(); CROWD.push({x: -60 + R()*1200, y: 950 + k*480, s: .2 + .5*k*k + .06, col: (R()*4) | 0, dir: R() < .5 ? -1 : 1, ph: R()*9, fl: R() < .3, ex: R() < .55 ? 'greedy' : 'idle'}); }
CROWD.sort((a, b) => a.y - b.y);
function crowd(c, X, o = {}){
  const n = o.n || CROWD.length;
  CROWD.slice(0, n).forEach((d, i) => A.duck(c, d.x, d.y, d.s, {water: true, col: d.col, dir: d.dir, bob: d.ph, t: X.t, expr: o.calm ? 'idle' : d.ex, open: o.calm ? 0 : .5 + .5*Math.abs(Math.sin(X.t*9 + d.ph)), flap: !o.calm && d.fl ? Math.abs(Math.sin(X.t*13 + d.ph)) : 0}));
  if (!o.calm) for (let i = 0; i < 9; i++){ const d = CROWD[i*7 % n]; A.breadFloat(c, d.x + 70, d.y + 6, d.s*1.3, X.t, i, {rotten: o.rot || 0}); }
}
const maul = (c, X, lt, x, y, s, o = {}) => MAU.mauFull(c, x, y, s, {t: X.t, expr: 'talk', talk: X.talk(lt), blink: X.blink(lt), ...o});
function hearts(c, X, x, y, n = 6, sp = 1){ for (let i = 0; i < n; i++){ const ph = (X.t*.55*sp + i/n) % 1; c.save(); c.globalAlpha = Math.sin(ph*Math.PI); A.heart(c, x + Math.sin(ph*7 + i*2)*70 + (i - n/2)*22, y - ph*420, .55 + .5*ph); c.restore(); } }
function badge(c, X, lt, a, b, o = {}){            // Mauricio's round narrator badge, pops in at a, out at b (absolute seconds)
  const t = X.t; if (t < a || t > b + .25) return;
  const k = pop(t, a, .22)*(1 - prog(t, b, b + .22)); if (k <= .01) return;
  const x = o.x ?? 150, y = o.y ?? 330, r = 112;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; c.fillStyle = '#F2EEE6'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.save(); c.beginPath(); c.arc(0, 0, r - 5, 0, TAU); c.clip(); c.fillStyle = o.bg || '#7BD3F7'; c.fillRect(-r, -r, 2*r, 2*r);
  MAU.mauBust(c, 0, -2, .62, {t: X.t, expr: o.expr || 'talk', talk: X.talk(lt), blink: X.blink(lt), pose: o.pose || 'idle'});
  c.restore(); c.lineWidth = 10; c.strokeStyle = OL; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#A3E635'; c.beginPath(); c.arc(0, 0, r - 9, 0, TAU); c.stroke();
  c.restore();
}
const popAt = (c, t, a, x, y, s, fn, d = .25) => { const k = pop(t, a, d); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s*k, s*k); fn(); c.restore(); };
const spot = (c, a = .55) => { const g = c.createRadialGradient(W/2, 900, 260, W/2, 900, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const tint = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };

// the opening scene: bread in mid-air, hungry duck — used by shot 1 AND the very last frame (loop)
function throwScene(c, X, tt){
  A.park(c, X.t, {});
  const sw = prog(tt, .3, .9);
  A.girl(c, 240, 1800, 1.15, {t: X.t, expr: 'happy', R: [lerp(150, 60, sw), lerp(-140, 70, sw)], blink: false});
  const caught = tt >= 1.4, u = .35 + clamp(tt/1.4)*.65;
  A.duck(c, 760, 1800, 1.0, {col: 1, dir: -1, t: X.t, expr: caught ? 'love' : 'greedy', open: caught ? .5 + .5*Math.abs(Math.sin(tt*16)) : 1, bob: 2, belly: caught ? .2 : 0});
  if (!caught){ const bx = lerp(440, 585, u), by = lerp(1390, 1640, u) - 300*Math.sin(Math.PI*u); A.breadSlice(c, bx, by, .5, {rot: -.4 + u*7}); }
  else { for (let i = 0; i < 5; i++){ const k = prog(tt, 1.4, 2.2) , a = i*1.3; if (k < 1) A.crumb(c, 585 + Math.cos(a)*90*k, 1640 - 70*Math.sin(k*Math.PI) + 120*k*k + Math.sin(a)*30, .22*(1 - k*.5), a + k*4); } hearts(c, X, 680, 1500, 4); }
}
// calm "eating" scene (girl proud + duck in love)
function eatScene(c, X, bw){
  A.park(c, X.t, {});
  A.girl(c, 240, 1800, 1.15, {t: X.t, expr: bw ? 'shock' : 'proud', R: [70, 80], blink: X.blink(0)});
  A.duck(c, 760, 1800, 1.0, {col: 1, dir: -1, t: X.t, expr: bw ? 'sad' : 'love', open: bw ? 0 : .3 + .3*Math.abs(Math.sin(X.t*12)), bob: 2, belly: .35});
  if (!bw) hearts(c, X, 690, 1520, 6);
}

const shots = [];
// ---- 1  0.0–2.9  "She tossed a piece of bread to a hungry duck."  HOOK: frame 0 = bread in the air, camera slammed in tight, pulls out hard
shots.push(S(0, {cam: [K(0, 600, 1400, 2.2), K(1.45, 520, 1520, 1.25, 'out'), K(2.9, 520, 1540, 1.12, 'lin')], hits: [1.45], punch: .12, sfx: [[.02, 'whoosh', .9], [1.42, 'crunch'], [1.45, 'squeak', .7]],
  world(c, lt, X){ throwScene(c, X, lt); }}));
// ---- 2  2.9–4.5  "Kind thing to do, right?"
shots.push(S(1, {cam: [K(0, 560, 1580, 1.3), K(1.6, 500, 1560, 1.95, 'lin')], sfx: [[3.0, 'pop', .6], [3.9, 'squeak', .5]],
  world(c, lt, X){ eatScene(c, X, false); }}));
// ---- 3  4.5–5.8  "Wrong."  black & white, stamp, hard zoom
shots.push(S(2, {bw: 1, cam: [K(0, 500, 1560, 1.5), K(.5, 500, 1560, 1.85, 'out'), K(1.3, 500, 1560, 2.05, 'lin')], hits: [4.62], shake: 6, sfx: [[4.6, 'stamp', 1], [4.62, 'boom', .6]],
  world(c, lt, X){ eatScene(c, X, true); },
  ui(c, lt, X){ spot(c, .6); const k = prog(X.t, 4.6, 4.76); stamp(c, 'WRONG', 540, 760, k, {size: 260, rot: -.14}); }}));
// ---- 4  5.8–7.3  "Years later, I went back to that same pond."  Mauricio walks, camera tracks
shots.push(S(3, {cam: [K(0, 270, 1400, 1.35), K(1.5, 560, 1400, 1.5, 'lin')], sfx: [[5.82, 'whoosh', .8], [6.0, 'ding', .6]],
  world(c, lt, X){ A.park(c, X.t, {algae: .25}); const mx = lerp(120, 560, ease(lt/1.5)); for (const [x, y, s, col] of [[260, 1010, .3, 0], [640, 1090, .4, 1], [900, 1180, .5, 3]]) A.duck(c, x, y, s, {water: true, col, bob: x, t: X.t, expr: 'idle'}); maul(c, X, lt, mx, 1800, 1.05, {walk: X.t*9, armR: 'down', armL: 'down'}); },
  ui(c, lt, X){ banner(c, 'YEARS LATER', 540, 330, pop(X.t, 5.82, .25), {size: 150}); }}));
// ---- 5  7.3–8.85  "I went back to that same pond." — he points at the water, camera swings to the pond
shots.push(S(4, {cam: [K(0, 540, 1300, 1.2), K(1.55, 600, 1130, 1.55, 'out')], sfx: [[7.3, 'pop', .6]],
  world(c, lt, X){ A.park(c, X.t, {algae: .35}); for (const [x, y, s, col] of [[200, 1000, .3, 0], [720, 1040, .35, 1], [420, 1160, .5, 2], [900, 1260, .65, 3]]) A.duck(c, x, y, s, {water: true, col, bob: x, t: X.t, expr: 'idle'}); maul(c, X, lt, 330, 1800, 1.1, {armR: 'point', armL: 'down'}); }}));
// ---- 6  8.85–11.1  "The water was thick and green."  close on the sludge
shots.push(S(5, {cam: [K(0, 540, 1120, 1.5), K(2.25, 540, 1300, 2.35, 'lin')], hits: [10.2], sfx: [[8.9, 'splash', .6], [9.6, 'splash', .5], [10.2, 'squeak', .8]],
  world(c, lt, X){ A.park(c, X.t, {algae: 1}); A.duck(c, 300, 1110, .42, {water: true, col: 1, bob: 1, t: X.t, expr: 'sad'}); A.duck(c, 800, 1280, .62, {water: true, col: 0, bob: 5, t: X.t, expr: 'sad'}); },
  ui(c, lt, X){ tint(c, `rgba(110,150,30,${.18*prog(X.t, 9.3, 10.2)})`); badge(c, X, lt, 10.1, 11.05, {expr: 'disgust', y: 330, x: 150, bg: '#B7D36A'}); }}));
// ---- 7  11.1–13.7  "Hundreds of ducks, all fighting over bread."  tight → huge pull-back reveal
shots.push(S(6, {cam: [K(0, 540, 1180, 2.9), K(1.05, 540, 1200, 1.04, 'out'), K(2.6, 560, 1190, 1.0, 'lin')], hits: [11.2, 12.5], punch: .08, sfx: [[11.15, 'whoosh', .9], [11.3, 'quack'], [11.8, 'quack', .8], [12.4, 'quack', .9], [12.55, 'splash'], [13.0, 'quack', .8]],
  world(c, lt, X){ A.park(c, X.t, {algae: .8}); crowd(c, X, {rot: .3}); },
  ui(c, lt, X){ { const kk = pop(X.t, 11.2, .22)*(1 - prog(X.t, 12.4, 12.62)); if (kk > .02) bigWord(c, 'HUNDREDS!', 540, 330, kk, {t: X.t, size: 210, wobble: .02}); } if (X.t < 12.2) speedLines(c, X.t, W/2, 900, {color: 'rgba(255,255,255,.55)', inner: 560}); }}));
// ---- 8  13.7–15.6  "And one of them couldn't fly."  spotlight on the angel-wing duck
shots.push(S(7, {cam: [K(0, 540, 1480, 1.1), K(1.9, 560, 1600, 1.9, 'out')], hits: [14.55], shake: 3, sfx: [[13.75, 'whoosh', .7], [14.2, 'flap', .8], [14.4, 'flap', .8], [14.55, 'stamp'], [15.1, 'squeak', .6]],
  world(c, lt, X){ A.park(c, X.t, {algae: .6}); for (let i = 0; i < 5; i++){ const k = prog(X.t, 13.75 + i*.12, 15.2); A.duck(c, 130 + i*200 + k*80, 1260 - k*620 - i*50, .34, {col: i % 4, t: X.t, expr: 'happy', flap: Math.abs(Math.sin(X.t*14 + i)), tilt: -.4, dir: 1}); }
    A.duck(c, 540, 1760, 1.25, {col: 1, wing: 1, expr: 'sad', t: X.t, flap: X.t > 14.15 && X.t < 14.6 ? Math.abs(Math.sin(X.t*18)) : 0, twitch: 1, dir: 1}); },
  ui(c, lt, X){ spot(c, .55); stamp(c, "CAN'T FLY", 540, 430, prog(X.t, 14.55, 14.72), {size: 190, rot: -.1}); }}));
// ---- 9  15.6–16.55  "How?"  Mauricio thinks (kit template)
shots.push({tpl: 'think', dur: B[9] - B[8], icon: 'question', bg: {type: 'paper'}, cloudAt: .08});
// ---- 10  16.55–18.25  "Bread is junk food for ducks."
shots.push(S(9, {cam: [K(0, 520, 1450, 1.1), K(1.7, 520, 1440, 1.55, 'lin')], hits: [17.0], sfx: [[16.55, 'whoosh', .8], [16.62, 'pop'], [17.02, 'stamp']],
  world(c, lt, X){ A.park(c, X.t, {}); A.duck(c, 830, 1800, .85, {col: 0, dir: -1, t: X.t, expr: 'greedy', open: .6 + .4*Math.abs(Math.sin(X.t*9)), bob: 3});
    const k = pop(X.t, 16.6, .3); c.save(); c.translate(400, 1450); c.rotate(-.18 + Math.sin(X.t*2)*.03); c.scale(1.75*k, 1.75*k); A.breadSlice(c, 0, 0, 1, {}); c.restore(); },
  ui(c, lt, X){ banner(c, 'JUNK FOOD', 540, 520, prog(X.t, 17.0, 17.22), {size: 160, rot: -.05}); }}));
// ---- 11  18.25–21.15  "It fills them up, but it has almost no nutrition."  belly puffs, bars: FULL vs 5 %
shots.push(S(10, {cam: [K(0, 540, 1520, 1.65), K(2.9, 540, 1440, 1.1, 'lin')], hits: [20.4], sfx: [[18.4, 'squeak', .6], [18.9, 'squeak', .6], [19.05, 'pop'], [19.95, 'pop'], [20.4, 'hit']],
  world(c, lt, X){ A.park(c, X.t, {}); const b = ease(prog(X.t, 18.3, 19.3)); A.duck(c, 540, 1790, 1.3, {col: 0, t: X.t, expr: X.t > 20.2 ? 'dizzy' : 'happy', belly: b, bob: 1}); },
  ui(c, lt, X){ const k1 = prog(X.t, 19.0, 19.6), k2 = prog(X.t, 19.9, 20.45);
    if (k1 > 0){ A.bar(c, 540, 330, 760, 74, ease(k1), '#2FB344', 'STOMACH'); text(c, '100%', 540, 330, 44, {color: '#fff', stroke: OL, strokeW: 10}); }
    if (k2 > 0){ A.bar(c, 540, 520, 760, 74, ease(k2)*.05 + .0001, '#E03131', 'NUTRITION'); text(c, '5%', 540 + 250, 520, 46, {color: '#FFE14D', stroke: OL, strokeW: 10}); } }}));
// ---- 12  21.15–24.15  "So they stop eating the plants and bugs they really need."
shots.push(S(11, {cam: [K(0, 330, 1580, 1.55), K(3.0, 790, 1580, 1.5, 'lin')], sfx: [[22.3, 'pop'], [22.35, 'squeak', .5], [22.75, 'pop'], [22.8, 'squeak', .5]],
  world(c, lt, X){ A.park(c, X.t, {}); A.plantW(c, 250, 1790, 1.6, X.t); A.beetle(c, 830, 1760, 1.5, X.t); A.duck(c, 540, 1800, .95, {col: 3, dir: X.t < 22.9 ? -1 : 1, t: X.t, expr: 'idle', bob: 2});
    const k = pop(X.t, 21.3, .3); c.save(); c.translate(540, 1300); c.scale(k, k); c.beginPath(); c.ellipse(0, 0, 130, 100, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); A.breadSlice(c, 0, 4, .5, {}); for (const [bx, by, r] of [[-30, 120, 14], [-50, 160, 9]]){ c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.stroke(); } c.restore();
    popAt(c, X.t, 22.3, 250, 1520, 1.2, () => icon(c, 'cross', 0, 0, .9, X.t)); popAt(c, X.t, 22.75, 830, 1560, 1.2, () => icon(c, 'cross', 0, 0, .9, X.t)); },
  ui(c, lt, X){ badge(c, X, lt, 21.3, 24.0, {expr: 'think', y: 330, x: 150}); }}));
// ---- 13  24.15–27.4  "Baby ducks that eat too much bread can grow a twisted wing."
shots.push(S(12, {cam: [K(0, 540, 1520, 1.2), K(1.6, 560, 1520, 1.5, 'lin'), K(3.25, 520, 1500, 2.3, 'out')], hits: [26.4], sfx: [[24.7, 'crunch', .8], [25.0, 'crunch', .8], [25.35, 'crunch', .8], [25.65, 'crunch', .8], [26.4, 'squeak'], [26.45, 'hit', .8]],
  world(c, lt, X){ A.park(c, X.t, {}); A.breadSlice(c, 380, 1780, .55, {rot: -.1}); const w = ease(prog(X.t, 26.1, 26.95)); A.duck(c, 620, 1810, 1.45, {col: 3, baby: true, dir: -1, t: X.t, expr: w > .5 ? 'sad' : 'greedy', open: w < .3 ? .5 + .5*Math.abs(Math.sin(X.t*14)) : 0, belly: ease(prog(X.t, 24.3, 26)), wing: w, bob: 4});
    for (let i = 0; i < 4; i++){ const k = (X.t*2 + i*.25) % 1; if (X.t < 26) A.crumb(c, 470 + i*20, 1730 + k*50, .16, k*6 + i); } },
  ui(c, lt, X){ badge(c, X, lt, 26.0, 27.3, {expr: 'shock', y: 330, x: 930, bg: '#FFC6C6'}); }}));
// ---- 14  27.4–28.95  "It's called angel wing."
shots.push(S(13, {cam: [K(0, 540, 1520, 1.25), K(1.55, 540, 1470, 1.95, 'out')], hits: [28.1], sfx: [[27.45, 'whoosh', .6], [28.1, 'ding'], [28.12, 'stamp', .7]],
  world(c, lt, X){ A.park(c, X.t, {}); A.duck(c, 540, 1800, 1.3, {col: 1, wing: 1, expr: 'sad', halo: true, t: X.t, bob: 1}); sparkles(c, X.t, [[290, 1250], [800, 1290], [540, 1100], [250, 1500], [860, 1560]], {size: 34}); },
  ui(c, lt, X){ banner(c, 'ANGEL WING', 540, 430, prog(X.t, 28.1, 28.32), {size: 170, rot: -.05, edge: '#FFE14D'}); }}));
// ---- 15  28.95–30.45  "And they may never fly."  camera tilts up to the free flock
shots.push(S(14, {cam: [K(0, 540, 1700, 1.3), K(.5, 540, 1700, 1.3), K(1.5, 540, 760, 1.12, 'out')], sfx: [[29.3, 'whoosh', .8], [29.5, 'flap', .6], [29.75, 'flap', .6], [30.05, 'squeak', .6]],
  world(c, lt, X){ A.park(c, X.t, {}); A.duck(c, 540, 1810, 1.2, {col: 1, wing: 1, expr: 'sad', t: X.t, bob: 1});
    for (let i = 0; i < 7; i++){ const row = i % 2 ? 1 : -1, n = (i + 1) >> 1; A.duck(c, 540 + row*n*150 + Math.sin(X.t*2 + i)*10, 430 + n*70 + Math.sin(X.t*3 + i)*14, .42, {col: i % 4, t: X.t, expr: 'happy', flap: Math.abs(Math.sin(X.t*11 + i*.7)), tilt: -.05, dir: 1}); } }}));
// ---- 16  30.45–31.75  "And the leftover bread?"  soggy slices float on the pond
shots.push(S(15, {cam: [K(0, 280, 1210, 1.55), K(1.3, 760, 1240, 1.35, 'lin')], sfx: [[30.5, 'splash', .7], [30.8, 'pop', .5]],
  world(c, lt, X){ A.park(c, X.t, {algae: .5}); for (const [x, y, s, ph] of [[180, 1060, .9, 0], [480, 1180, 1.2, 1], [820, 1100, 1.0, 2], [650, 1330, 1.5, 3], [260, 1340, 1.4, 4], [980, 1290, 1.2, 5]]) A.breadFloat(c, x, y, s, X.t, ph, {rotten: .3}); },
  ui(c, lt, X){ badge(c, X, lt, 30.5, 31.7, {expr: 'suspicious', y: 330, x: 930}); }}));
// ---- 17  31.75–33.05  "It rots in the water."  mould grows, flies, stink
shots.push(S(16, {cam: [K(0, 540, 1250, 1.6), K(1.3, 540, 1300, 2.35, 'lin')], hits: [32.0], sfx: [[31.8, 'whoosh', .5], [32.0, 'pop'], [32.4, 'squeak', .4]],
  world(c, lt, X){ A.park(c, X.t, {algae: .6}); const r = ease(prog(X.t, 31.9, 32.95)); A.breadFloat(c, 540, 1420, 2.3, X.t, 0, {rotten: r}); A.stink(c, 540, 1150, 1.6, X.t); for (let i = 0; i < 3; i++) A.fly(c, 540 + (i - 1)*150, 1050, X.t, i*2); },
  ui(c, lt, X){ popAt(c, X.t, 32.0, 880, 400, 1.2, () => icon(c, 'clock', 0, 0, 1, X.t)); }}));
// ---- 18  33.05–36.15  "It feeds the algae, and the pond turns into green soup."
shots.push(S(17, {cam: [K(0, 540, 1250, 2.2), K(2.0, 540, 1180, 1.0, 'out'), K(3.1, 540, 1170, 1.12, 'lin')], hits: [35.0], punch: .1, sfx: [[33.3, 'splash', .6], [33.8, 'splash', .6], [34.4, 'pop', .6], [35.0, 'boom', .7], [35.05, 'splash']],
  world(c, lt, X){ const a = ease(prog(X.t, 33.2, 35.0)); A.park(c, X.t, {algae: a}); A.breadFloat(c, 300, 1250, 1.3, X.t, 1, {rotten: .9}); A.breadFloat(c, 780, 1340, 1.6, X.t, 2, {rotten: 1}); if (a > .6) A.duck(c, 520, 1150, .4, {water: true, col: 2, t: X.t, expr: 'x', bob: 2}); },
  ui(c, lt, X){ tint(c, `rgba(100,150,20,${.14*prog(X.t, 34.0, 35.0)})`); bigWord(c, 'GREEN SOUP', 540, 380, pop(X.t, 35.0, .25), {t: X.t, size: 200, color: '#B7F05A', wobble: .02}); }}));
// ---- 19  36.15–37.35  "Rats love it too."
shots.push(S(18, {cam: [K(0, 540, 1650, 1.25), K(1.2, 500, 1650, 1.85, 'lin')], hits: [36.2], sfx: [[36.2, 'squeak'], [36.55, 'squeak', .7], [36.9, 'squeak', .8], [36.2, 'hit', .6]],
  world(c, lt, X){ A.park(c, X.t, {algae: .9}); A.rat(c, 250, 1780, .95, {bread: true, t: X.t}); A.rat(c, 620, 1850, 1.1, {dir: -1, t: X.t, sneaky: true}); A.rat(c, 900, 1770, .8, {dir: -1, bread: true, t: X.t}); A.crumb(c, 450, 1800, .3, .5); A.crumb(c, 740, 1870, .25, 1.4); },
  ui(c, lt, X){ bigWord(c, 'RATS!', 540, 380, pop(X.t, 36.2, .22), {t: X.t, size: 230, color: '#FF6B6B', wobble: .02}); }}));
// ---- 20  37.35–39.95  "Soon the whole park smells like a trash can."
shots.push(S(19, {cam: [K(0, 560, 1560, 1.1), K(2.6, 540, 1500, 1.6, 'lin')], shake: 4, hits: [39.0], sfx: [[37.4, 'whoosh', .6], [38.0, 'squeak', .4], [39.0, 'hit', .8]],
  world(c, lt, X){ A.park(c, X.t, {algae: .9}); A.trashCan(c, 810, 1800, 1.6, X.t); A.stink(c, 810, 1480, 1.6, X.t, 4); A.fly(c, 800, 1350, X.t); A.fly(c, 880, 1300, X.t, 2); maul(c, X, lt, 270, 1800, 1.0, {expr: 'disgust', armR: 'up', armL: 'down', lean: -.04}); },
  ui(c, lt, X){ tint(c, `rgba(110,150,20,${.16*prog(X.t, 37.4, 38.6)})`); }}));
// ---- 21  39.95–41.25  "And the weirdest twist?" (kit react)
shots.push({tpl: 'react', dur: B[21] - B[20], expr: 'wow', word: 'THE TWIST!', in: 'cut'});
// ---- 22  41.25–43.2  "Ducks don't know bread is bad for them."
shots.push(S(21, {cam: [K(0, 540, 1500, 1.3), K(1.95, 540, 1450, 2.05, 'lin')], hits: [42.4], sfx: [[41.3, 'quack', .7], [41.8, 'crunch', .6], [42.4, 'pop'], [42.45, 'ding', .8]],
  world(c, lt, X){ A.park(c, X.t, {}); A.duck(c, 540, 1790, 1.25, {col: 3, t: X.t, expr: 'love', open: .3 + .3*Math.abs(Math.sin(X.t*12)), bread: true, bob: 1}); hearts(c, X, 540, 1380, 5); },
  ui(c, lt, X){ popAt(c, X.t, 42.4, 830, 480, 1.4, () => icon(c, 'warning', 0, 0, 1, X.t)); badge(c, X, lt, 41.3, 43.1, {expr: 'think', y: 330, x: 150}); }}));
// ---- 23  43.2–45.2  "To a duck, bread is like candy."  bread = candy equation
shots.push(S(22, {cam: [K(0, 540, 980, 1.08), K(2.0, 540, 940, 1.26, 'lin')], hits: [44.6], sfx: [[43.5, 'pop'], [44.05, 'pop'], [44.35, 'tick', .8], [44.6, 'ding'], [44.62, 'hit', .6]],
  world(c, lt, X){ FX.bg(c, X.t, {type: 'sunburst', a: '#FFD6EC', b: '#FF9BD0'});
    popAt(c, X.t, 43.5, 540, 430, 1.1, () => A.duck(c, 0, 150, .85, {col: 3, t: X.t, expr: 'love', open: .4, bob: 1, noShadow: true}));
    popAt(c, X.t, 44.0, 290, 1000, 1.25, () => A.breadSlice(c, 0, 0, 1.15, {rot: -.08}));
    popAt(c, X.t, 44.3, 540, 1000, 1, () => text(c, '=', 0, 0, 220, {color: '#FFE14D', stroke: OL, strokeW: 26}));
    popAt(c, X.t, 44.6, 790, 960, 1.2, () => { A.lolli(c, -40, -30, 1.35, '#FF6FA5', .15); A.wrapped(c, 60, 150, 1.2, '#7AD3F7', -.3); }, .3);
    if (X.t > 44.6) sparkles(c, X.t, [[700, 840], [920, 900], [820, 1130]], {size: 36}); }}));
// ---- 24  45.2–46.2  "Want to feed them?"  Mauricio asks the viewer, hard push-in
shots.push(S(23, {cam: [K(0, 540, 1480, 1.25), K(1.0, 540, 1290, 2.1, 'out')], sfx: [[45.25, 'whoosh', .7]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .1}); for (const [x, y, s, col] of [[200, 1030, .3, 0], [880, 1090, .4, 1], [640, 1200, .5, 3]]) A.duck(c, x, y, s, {water: true, col, bob: x, t: X.t, expr: 'idle'}); maul(c, X, lt, 540, 1800, 1.15, {armR: 'fwd', armL: 'hips'}); }}));
// ---- 25  46.2–47.85  "Peas, oats, or corn."  three foods pop one by one while the camera pans
shots.push(S(24, {cam: [K(0, 300, 1620, 1.5), K(1.65, 790, 1620, 1.5, 'lin')], hits: [46.2, 46.7, 47.2], punch: .05, sfx: [[46.2, 'pop'], [46.7, 'pop'], [47.2, 'pop'], [46.45, 'ding', .5]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .1});
    const it = [[200, 46.2, 'PEAS', () => A.peasBowl(c, 0, 0, 1.15)], [540, 46.7, 'OATS', () => A.oats(c, 0, 0, 1.15)], [880, 47.2, 'CORN', () => A.corn(c, 0, -20, 1.3)]];
    for (const [x, at, lab, fn] of it){ const k = pop(X.t, at, .28); if (k <= 0) continue; c.save(); c.translate(x, 1760); c.scale(k, k); fn(); c.restore(); text(c, lab, x, 1590 - 20*k, 72, {color: '#fff', stroke: OL, strokeW: 16, scale: k}); popAt(c, X.t, at + .15, x + 110, 1860, .8, () => icon(c, 'check', 0, 0, .6, X.t)); } }}));
// ---- 26  47.85–49.15  "Or just watch."  sunset, thumbs up, pull-back
shots.push(S(25, {cam: [K(0, 380, 1500, 1.75), K(1.3, 540, 1260, 1.0, 'out')], sfx: [[47.9, 'whoosh', .6], [48.5, 'ding', .5]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .55}); crowd(c, X, {calm: true, n: 22}); maul(c, X, lt, 250, 1800, 1.0, {expr: 'smug', armR: 'thumb', armL: 'down'}); sparkles(c, X.t, [[760, 600], [900, 480]], {size: 30}); }}));
// ---- 27  49.15–51.35  "So if she had asked me, I'd have said:"  two characters face to face
shots.push(S(26, {cam: [K(0, 540, 1500, 1.0), K(2.2, 540, 1450, 1.5, 'lin')], sfx: [[49.2, 'pop', .5]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .55}); A.girl(c, 250, 1800, 1.1, {t: X.t, expr: 'sad', hold: 'bread', R: [70, -40], blink: X.blink(lt)}); maul(c, X, lt, 800, 1800, 1.0, {flip: true, armR: 'hips', armL: 'shrug'}); }}));
// ---- 28  51.35–52.15  "keep the bread."  bread goes back into her bag — hard punch
shots.push(S(27, {cam: [K(0, 540, 1480, 1.5), K(.8, 540, 1450, 2.0, 'out')], hits: [51.4, 51.7], punch: .12, sfx: [[51.4, 'hit'], [51.7, 'hit', .8], [51.45, 'whoosh', .6]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .55}); A.girl(c, 330, 1800, 1.15, {t: X.t, expr: 'shock', hold: 'bread', R: [lerp(90, 20, prog(lt, 0, .3)), lerp(-60, 60, prog(lt, 0, .3))], blink: false}); maul(c, X, lt, 800, 1800, 1.05, {flip: true, expr: 'determined', armR: 'fwd', armL: 'hips'}); sparkles(c, X.t, [[560, 1250], [650, 1330]], {size: 30}); }}));
// ---- 29  52.15–53.2  "Make a sandwich."
shots.push(S(28, {cam: [K(0, 540, 1520, 1.3), K(1.05, 540, 1450, 1.95, 'out')], hits: [52.2], sfx: [[52.2, 'pop'], [52.22, 'ding', .8], [52.7, 'squeak', .5]],
  world(c, lt, X){ A.park(c, X.t, {dusk: .55}); A.girl(c, 330, 1800, 1.15, {t: X.t, expr: 'happy', hold: 'sandwich', R: [80, -20], bounce: 14, blink: false}); maul(c, X, lt, 800, 1800, 1.0, {flip: true, expr: 'happy', armR: 'cheer', armL: 'cheer', hop: 1}); sparkles(c, X.t, [[360, 1200], [520, 1130], [250, 1280]], {size: 34}); }}));
// ---- 30  53.2–54.3  "Now you know."  thumbs up, then the last 0.2 s IS frame 0 (seamless loop)
const LOOP_AT = B[30] - B[29] - .2;
shots.push(S(29, {cam: [K(0, 540, 1620, 1.9), K(LOOP_AT - .02, 540, 1500, 1.2, 'out'), K(LOOP_AT, 600, 1400, 2.2, 'lin'), K(B[30] - B[29], 600, 1400, 2.2, 'lin')], sfx: [[53.25, 'ding', .8], [53.3, 'whoosh', .5]],
  world(c, lt, X){ if (lt >= LOOP_AT){ throwScene(c, X, 0); return; } A.park(c, X.t, {dusk: .55}); maul(c, X, lt, 540, 1800, 1.35, {expr: 'smug', armR: 'thumb', armL: 'hips'}); sparkles(c, X.t, [[250, 1100], [860, 1150], [700, 900]], {size: 34}); }}));

VIDEO({title: 'Why Feeding Bread to Ducks Is So Bad', voice: 'voice.mp3', env: 'voice_env.js', total: TOTAL, fade: false, captions: CAPS_LIST, captionStyle: {y: 1560, size: 86, maxW: 960}, shots});
})();
