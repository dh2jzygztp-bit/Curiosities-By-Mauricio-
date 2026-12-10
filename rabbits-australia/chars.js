'use strict';
// =====================================================================
//  RABBITS — cast and props for this story.
//    P.rabbit    the rabbit (side view): any size, many expressions, a brown heart-shaped patch on its side
//                (the "same little rabbit"), ears that react, hop pose, chewing mouth
//    P.mini      a small simple rabbit for swarms;  P.swarm draws hundreds of them hopping
//    P.crate     the wooden crate (lid opens), P.wombat (a native burrower), P.virus, P.vial, P.cash (money with wings),
//                P.fence, P.handset, P.dust, P.hearts, P.xeyes
//    RB.hat / RB.helmet / RB.coat   gear drawn on Mauricio's head (p.over)
//    guests      the farmer (Thomas Austin, 1859), the neighbour, the scientist (CAST.ball)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const RB = window.RB = window.RB || {};
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };
const RAB = {body:'#CFC4B2', light:'#F6F0E4', dark:'#A59A88', ear:'#F5A9B9', spot:'#8A5A3B'};
RB.RAB = RAB;

// ---------------------------------------------------------------- THE RABBIT
// (x, y) = body centre, facing right. s = 1 -> body ~330 px long, ears reach ~330 px above the haunch.
// o: expr happy|wow|chomp|evil|sad|scared|love|smug|dizzy|wink, t, hop (0 sitting .. 1 stretched in the air), flip, rot, spot (true),
//    chew (0..1 speed), ears (-1 flat back .. 1 straight up), look [x,y], col, sleepy
P.rabbit = function(c, x, y, s, t, o = {}){
  const ex = o.expr || 'happy', col = o.col || RAB, hop = o.hop || 0;
  const earK = o.ears ?? ({wow:1, scared:-.6, sad:-.9, evil:.25, smug:.3, love:.55, dizzy:-.2}[ex] ?? .5);
  const chew = o.chew ? Math.abs(Math.sin(t*o.chew*6)) : (ex === 'chomp' ? Math.abs(Math.sin(t*14)) : 0);
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  // hind leg (far side) + hind foot
  const hx = -70 - hop*40, hy = 40 + hop*20;
  c.beginPath(); c.ellipse(hx - 24, hy + 54 + hop*26, 80 + hop*30, 22, hop*.5, 0, TAU); fillOL(c, shade(col.dark, .9), 7);
  // cotton tail
  dot(c, -150, -8 - hop*10, 32, '#FFFFFF', 7);
  // far front leg
  c.beginPath(); c.ellipse(72, 76 + hop*14, 24, 46, .1 - hop*.9, 0, TAU); fillOL(c, shade(col.dark, .9), 7);
  // body
  c.beginPath(); c.moveTo(-160, 12); c.bezierCurveTo(-170, -96, -40, -116, 36, -100); c.bezierCurveTo(116, -92, 142, -30, 124, 28);
  c.bezierCurveTo(112, 92, -28, 118, -108, 100); c.bezierCurveTo(-150, 90, -160, 60, -160, 12); c.closePath();
  c.fillStyle = grad(c, 0, -110, 0, 110, [[0, col.dark], [.4, col.body], [1, col.light]]); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 5;
  for (let k = 0; k < 9; k++){ c.beginPath(); c.moveTo(-130 + k*26, -70 + (k % 2)*24); c.lineTo(-114 + k*26, -52 + (k % 2)*24); c.stroke(); }
  c.restore();
  // the heart patch
  if (o.spot !== false){ c.save(); c.translate(-6, -6); c.fillStyle = col.spot; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, 0, 0, 34); c.fill(); c.stroke(); c.restore(); }
  // haunch
  c.beginPath(); c.ellipse(hx + 10, hy - 6, 82, 70, -.15 - hop*.3, 0, TAU); fillOL(c, col.body, 7);
  c.beginPath(); c.ellipse(hx + 30, hy - 26, 38, 30, -.3, 0, TAU); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  // near hind foot
  c.beginPath(); c.ellipse(hx + 40 + hop*30, hy + 62 + hop*26, 78 + hop*26, 22, hop*.4, 0, TAU); fillOL(c, col.light, 7);
  // near front leg
  c.beginPath(); c.ellipse(100, 82 + hop*14, 26, 48, .15 - hop*1.0, 0, TAU); fillOL(c, col.body, 7);
  // head
  c.save(); c.translate(118, -64 + (ex === 'chomp' ? Math.sin(t*14)*4 : 0)); c.rotate((o.headTilt || 0) + (ex === 'sad' ? .18 : ex === 'smug' ? -.1 : 0));
  // ears (behind, then front)
  for (const [i, ex0] of [[0, -22], [1, 14]]){
    const wig = Math.sin(t*(3 + i) + i*2)*.05, base = lerp(-1.55 - i*.3, -.25 + i*.25, (earK + 1)/2) + wig;
    c.save(); c.translate(ex0, -34); c.rotate(base + Math.PI/2 - Math.PI/2); c.beginPath(); c.ellipse(0, -86, 30, 98, 0, 0, TAU); fillOL(c, i ? col.body : shade(col.dark, .95), 7);
    c.beginPath(); c.ellipse(0, -82, 15, 78, 0, 0, TAU); c.fillStyle = col.ear; c.fill(); c.restore();
  }
  c.beginPath(); c.ellipse(0, 0, 74, 62, 0, 0, TAU); c.fillStyle = grad(c, 0, -60, 0, 60, [[0, col.body], [1, col.light]]); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.ellipse(60, 14, 40, 32, .1, 0, TAU); fillOL(c, col.light, 7);
  // nose + mouth + teeth
  c.beginPath(); c.ellipse(94, -2, 13, 10, 0, 0, TAU); fillOL(c, '#F28BA1', 5);
  const mo = ex === 'wow' ? .9 : chew;
  if (mo > .08){ c.beginPath(); c.ellipse(78, 28, 22, 6 + mo*16, 0, 0, TAU); fillOL(c, '#7A2E3A', 5); c.fillStyle = '#FFFFFF'; c.fillRect(70, 18, 12, 10); c.strokeStyle = OL; c.lineWidth = 3; c.strokeRect(70, 18, 12, 10); }
  else { line(c, [[94, 8], [88, 26], [66, 30]], 5); if (ex !== 'sad' && ex !== 'scared'){ c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.rect(74, 26, 14, 14); c.fill(); c.stroke(); } }
  if (ex === 'evil'){ c.fillStyle = '#FFFFFF'; c.lineWidth = 4; for (let k = 0; k < 4; k++){ c.beginPath(); c.moveTo(56 + k*12, 28); c.lineTo(62 + k*12, 44); c.lineTo(68 + k*12, 28); c.closePath(); c.fill(); c.stroke(); } }
  // whiskers
  line(c, [[80, 8], [140, -4]], 3, 'rgba(40,30,30,.7)'); line(c, [[80, 14], [142, 18]], 3, 'rgba(40,30,30,.7)');
  // cheek
  c.beginPath(); c.ellipse(36, 22, 16, 10, 0, 0, TAU); c.fillStyle = 'rgba(255,120,140,.5)'; c.fill();
  // eye
  const lk = o.look || [0, 0], ey = -18;
  if (ex === 'love'){ c.fillStyle = '#E8365D'; c.strokeStyle = OL; c.lineWidth = 4; MAU.heart(c, 50, ey, 20); c.fill(); c.stroke(); }
  else if (ex === 'dizzy'){ c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); for (let k = 0; k < 40; k++){ const a = k*.5 + t*8, r = 3 + k*.45; c.lineTo(50 + Math.cos(a)*r, ey + Math.sin(a)*r); } c.stroke(); }
  else if (ex === 'wink'){ c.lineWidth = 7; c.strokeStyle = OL; c.beginPath(); c.arc(50, ey, 14, .2, Math.PI - .2); c.stroke(); }
  else {
    const big = ex === 'wow' || ex === 'scared' ? 1.3 : 1, blink = (t % 3.6) > 3.5;
    if (blink){ c.lineWidth = 7; c.strokeStyle = OL; c.beginPath(); c.moveTo(36, ey); c.lineTo(64, ey); c.stroke(); }
    else { dot(c, 50, ey, 19*big, '#FFFFFF', 6); const pr = ex === 'wow' || ex === 'scared' ? 6 : (ex === 'evil' ? 7 : 10); dot(c, 54 + lk[0]*6, ey + lk[1]*6, pr, OL, 0); dot(c, 57 + lk[0]*6, ey - 4 + lk[1]*6, 3, '#FFFFFF', 0);
      if (ex === 'smug' || ex === 'sleepy' || o.sleepy){ c.fillStyle = col.body; c.beginPath(); c.rect(30, ey - 22*big, 42, 24*big); c.fill(); line(c, [[30, ey + 2*big], [72, ey + 2*big]], 6); }
      if (ex === 'evil'){ line(c, [[26, ey - 26], [76, ey - 10]], 9); }
      if (ex === 'sad'){ line(c, [[28, ey - 8], [74, ey - 28]], 7); c.fillStyle = '#8ED1FC'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.ellipse(48, ey + 34 + (t*40 % 30), 6, 9, 0, 0, TAU); c.fill(); c.stroke(); }
      if (ex === 'scared'){ c.fillStyle = '#8ED1FC'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.ellipse(20, -48 + (t*50 % 30), 8, 12, 0, 0, TAU); c.fill(); c.stroke(); } }
  }
  c.restore(); // head
  c.restore();
};

// small simple rabbit for crowds. (x, y) = feet-ish centre; ph = hop phase offset; o.flip
P.mini = function(c, x, y, s, t, ph = 0, o = {}){
  const hopK = Math.abs(Math.sin(t*(o.rate || 4) + ph)), up = o.still ? 0 : hopK*44, st = o.still ? 0 : hopK;
  const col = o.col || RAB.body;
  c.save(); c.translate(x, y - up*s); c.scale(o.flip ? -s : s, s); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = OL;
  c.beginPath(); c.ellipse(-26 - st*10, 38, 36 + st*14, 11, 0, 0, TAU); fillOL(c, shade(col, .85), 5);
  dot(c, -66, -2, 15, '#FFFFFF', 5);
  c.beginPath(); c.ellipse(0, 0, 66, 46, -.08, 0, TAU); fillOL(c, col, 6);
  c.beginPath(); c.ellipse(-26, 14, 32, 28, 0, 0, TAU); fillOL(c, shade(col, 1.05), 5);
  c.beginPath(); c.ellipse(46, 36, 12, 26, .2 - st*.8, 0, TAU); fillOL(c, col, 5);
  c.save(); c.translate(56, -34); c.rotate(.12);
  for (const [dx, a] of [[-14, -.3], [8, .1]]){ c.save(); c.translate(dx, -14); c.rotate(a + Math.sin(t*3 + ph + dx)*.05); c.beginPath(); c.ellipse(0, -44, 13, 50, 0, 0, TAU); fillOL(c, col, 6); c.beginPath(); c.ellipse(0, -42, 6, 38, 0, 0, TAU); c.fillStyle = RAB.ear; c.fill(); c.restore(); }
  c.beginPath(); c.ellipse(0, 0, 38, 32, 0, 0, TAU); fillOL(c, col, 6); dot(c, 26, 4, 7, '#F28BA1', 3); dot(c, 14, -8, 6, OL, 0);
  c.restore(); c.restore();
};
// a crowd of mini rabbits (depth-sorted). area x0,y0,w,h; n rabbits; s = size at the front row
P.swarm = function(c, t, x0, y0, w, h, n, seed = 1, s = .5, o = {}){
  const R = rng(seed), L = [];
  for (let i = 0; i < n; i++) L.push({u:R(), v:R(), ph:R()*TAU, fl:R() < .5, col:R() < .15 ? '#E4DACB' : (R() < .2 ? '#B7AA96' : RAB.body)});
  L.sort((a, b) => a.v - b.v);
  const drift = o.drift || 0;
  for (const r of L){ const k = .45 + r.v*.75, px = x0 + (((r.u*w + t*drift*(r.fl ? -1 : 1)*(.5 + r.v)) % w) + w) % w, py = y0 + r.v*h; P.mini(c, px, py, s*k, t, r.ph, {flip:r.fl, col:r.col, rate:o.rate, still:o.still}); }
};

// ---------------------------------------------------------------- the wooden crate (front view). lid: 0 closed .. 1 wide open
P.crate = function(c, x, y, s, lid, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  if (o.inside) { c.save(); c.beginPath(); c.rect(-150, -260, 300, 260); c.clip(); o.inside(c); c.restore(); }
  box(c, -160, -190, 320, 190, '#B98A52', 9, 6);
  for (const yy of [-130, -70]) line(c, [[-158, yy], [158, yy]], 6, 'rgba(60,30,10,.7)');
  for (const xx of [-110, 0, 110]) line(c, [[xx, -188], [xx, -4]], 3, 'rgba(60,30,10,.35)');
  box(c, -160, -190, 24, 190, '#8E6535', 8, 4); box(c, 136, -190, 24, 190, '#8E6535', 8, 4);
  text(c, o.label || '24', 0, -96, 80, {font:FONT_T, weight:400, color:'#D7261E', stroke:'rgba(0,0,0,.0)'});
  text(c, 'RABBITS', 0, -40, 34, {font:FONT_T, weight:400, color:'#5A3A1C'});
  // lid hinged at the back edge
  c.save(); c.translate(-170, -190); c.rotate(-lid*1.55);
  box(c, 0, -26, 340, 30, '#C99C62', 9, 6); line(c, [[0, -11], [340, -11]], 4, 'rgba(60,30,10,.45)'); c.restore();
  c.restore();
};

// ---------------------------------------------------------------- Australian wombat (native, digs burrows). facing right
P.wombat = function(c, x, y, s, t, o = {}){
  const ex = o.expr || 'happy', col = '#8B6B4E';
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s); c.lineJoin = 'round';
  for (const [lx, fl] of [[-70, 1], [60, 1]]){ c.beginPath(); c.ellipse(lx, 78, 30, 24, 0, 0, TAU); fillOL(c, shade(col, .8), 7); }
  c.beginPath(); c.ellipse(0, 0, 130, 88, 0, 0, TAU); c.fillStyle = grad(c, 0, -90, 0, 90, [[0, shade(col, .85)], [1, shade(col, 1.2)]]); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.ellipse(112, -18, 70, 58, 0, 0, TAU); fillOL(c, col, 8);
  for (const ex0 of [88, 126]){ c.beginPath(); c.ellipse(ex0, -72, 16, 20, 0, 0, TAU); fillOL(c, shade(col, .8), 6); }
  c.beginPath(); c.ellipse(166, -4, 26, 22, 0, 0, TAU); fillOL(c, '#2B2D42', 5);
  dot(c, 130, -34, 15, '#FFFFFF', 5); dot(c, 134, -32, 7, OL, 0);
  if (ex === 'sad' || ex === 'scared'){ line(c, [[112, -58], [148, -48]], 6); c.fillStyle = '#8ED1FC'; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.ellipse(128, 0 + (t*40 % 30), 6, 9, 0, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
};

// ---------------------------------------------------------------- the virus (a friendly-looking green blob with a grumpy face; no gore)
P.virus = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*1.4)*.1); c.lineJoin = 'round';
  for (let k = 0; k < 14; k++){ const a = k*TAU/14 + t*.3; c.save(); c.rotate(a); line(c, [[0, 0], [0, -150]], 14, OL); line(c, [[0, 0], [0, -150]], 6, '#74B816'); dot(c, 0, -160, 18, '#E8590C', 6); c.restore(); }
  c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fillStyle = grad(c, 0, -120, 0, 120, [[0, '#A9E34B'], [1, '#5C940D']]); c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  for (const sx of [-1, 1]){ dot(c, sx*42, -20, 24, '#FFFFFF', 6); dot(c, sx*42 + sx*-4, -14, 10, OL, 0); line(c, [[sx*18, -62], [sx*72, -44]], 9); }
  c.beginPath(); c.moveTo(-50, 58); c.quadraticCurveTo(0, 20, 50, 58); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.restore();
};
P.vial = function(c, x, y, s, rot = 0, o = {}){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.roundRect(-34, -90, 68, 170, [10, 10, 34, 34]); c.fillStyle = 'rgba(210,240,255,.85)'; c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.save(); c.beginPath(); c.roundRect(-34, -90, 68, 170, [10, 10, 34, 34]); c.clip(); c.fillStyle = '#74C80F'; c.fillRect(-40, -10, 90, 100); c.restore();
  box(c, -40, -110, 80, 26, '#D7261E', 7, 8); c.restore();
};
// banknote with little wings (money flying away)
P.cash = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*3 + (o.ph || 0))*.12); const f = Math.sin(t*14 + (o.ph || 0))*.5;
  for (const sx of [-1, 1]){ c.save(); c.translate(sx*70, 0); c.rotate(sx*(-.5 + f)); c.beginPath(); c.ellipse(sx*38, -10, 52, 20, sx*.3, 0, TAU); fillOL(c, '#FFFFFF', 6); c.restore(); }
  box(c, -78, -44, 156, 88, '#7BC96F', 7, 8); dot(c, 0, 0, 26, '#CFF5C6', 5); text(c, '$', 0, 4, 40, {font:FONT_T, weight:400, color:'#2B6B2A'}); c.restore();
};
P.handset = function(c, x, y, s, rot, t, ring){
  c.save(); c.translate(x, y); c.rotate(rot + (ring ? Math.sin(t*40)*.06 : 0)); c.scale(s, s);
  c.beginPath(); c.roundRect(-110, -26, 220, 52, 24); fillOL(c, '#2B2D42', 8); for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*92, 0, 40, 44, 0, 0, TAU); fillOL(c, '#E03131', 8); } c.restore();
};
P.hearts = function(c, x, y, t, n = 3, s = 1){ for (let i = 0; i < n; i++){ const ph = (t*.9 + i/n) % 1; c.save(); c.globalAlpha = 1 - ph; c.translate(x + Math.sin(ph*6 + i*2)*40*s, y - ph*180*s); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, 0, 0, 30*s); c.fill(); c.stroke(); c.restore(); } };
P.dust = function(c, x, y, s, k, n = 7, seed = 2){ if (k <= 0 || k >= 1) return; const R = rng(seed); for (let i = 0; i < n; i++){ const a = -Math.PI*(.05 + R()*.9), d = (60 + R()*160)*easeOut(k)*s; c.save(); c.globalAlpha = (1 - k)*.9; dot(c, x + Math.cos(a)*d, y + Math.sin(a)*d*.55, (28 + R()*34)*s*(.6 + k*.7), '#E3C9A0', 5); c.restore(); } };

// ---------------------------------------------------------------- fence: a post-and-wire fence from x0 to x1 along ground line y. k = how much is built (0..1)
P.fence = function(c, x0, x1, y, k, t, o = {}){
  const step = o.step || 150, h = o.h || 210, n = Math.ceil((x1 - x0)/step), upto = x0 + (x1 - x0)*clamp(k);
  const wires = [.25, .55, .85];
  c.save(); c.lineJoin = 'round';
  for (const w of wires){ const yy = y - h*w; c.beginPath(); c.moveTo(x0, yy); for (let xx = x0; xx <= upto; xx += step/4) c.lineTo(xx, yy + Math.sin(xx*.05 + w*5)*2); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#D9D9D9'; c.stroke(); }
  if (o.mesh !== false){ c.strokeStyle = 'rgba(40,40,40,.5)'; c.lineWidth = 2; for (let xx = x0; xx <= upto; xx += 26){ c.beginPath(); c.moveTo(xx, y - h*.85); c.lineTo(xx + 13, y - h*.2); c.stroke(); } }
  for (let i = 0; i <= n; i++){ const px = x0 + i*step; if (px > upto) break; const grow = o.grow ? easeOut(clamp((upto - px)/(step*1.2) + 0.2)) : 1; box(c, px - 11, y - h*grow, 22, h*grow + 16, '#8C5A30', 6, 3); }
  c.restore();
};
// an X over the eyes (knocked out, cartoon style, no gore)
P.xeyes = function(c, x, y, s){ for (const sx of [-1, 1]) line(c, [[x + sx*30 - 12*s, y - 12*s], [x + sx*30 + 12*s, y + 12*s]], 7), line(c, [[x + sx*30 + 12*s, y - 12*s], [x + sx*30 - 12*s, y + 12*s]], 7); };

// ---------------------------------------------------------------- Mauricio's gear (drawn on his head: radius-100 head coordinates)
RB.hat = (cc, t) => {  // outback hat: felt crown with a centre dent, dark band, a wide lens-shaped brim with the tips curled up a little. Sits above the brows so every expression stays readable.
  const BR = '#B07B45', BRD = '#8A5A2D', BAND = '#3F2A19', BANDL = '#7A5535';
  cc.save(); cc.lineJoin = 'round'; cc.lineCap = 'round';
  // the soft shadow the brim throws on the forehead (clipped to the head)
  cc.save(); cc.beginPath(); cc.arc(0, 0, 96, 0, TAU); cc.clip();
  const g = cc.createLinearGradient(0, -72, 0, -44); g.addColorStop(0, 'rgba(40,30,70,.30)'); g.addColorStop(1, 'rgba(40,30,70,0)');
  cc.fillStyle = g; cc.beginPath(); cc.moveTo(-152, -84); cc.bezierCurveTo(-130, -72, -64, -64, 0, -64); cc.bezierCurveTo(64, -64, 130, -72, 152, -84); cc.lineTo(152, -20); cc.lineTo(-152, -20); cc.closePath(); cc.fill(); cc.restore();
  // brim: the front edge dips a little in the middle, the tips are rounded
  const brim = () => { cc.beginPath(); cc.moveTo(-148, -86);
    cc.bezierCurveTo(-128, -72, -64, -64, 0, -64); cc.bezierCurveTo(64, -64, 128, -72, 148, -86);
    cc.quadraticCurveTo(160, -94, 146, -102);
    cc.bezierCurveTo(124, -112, 70, -118, 0, -118); cc.bezierCurveTo(-70, -118, -124, -112, -146, -102);
    cc.quadraticCurveTo(-160, -94, -148, -86); cc.closePath(); };
  brim(); cc.fillStyle = BR; cc.fill();
  cc.save(); brim(); cc.clip();
  cc.fillStyle = BRD; cc.globalAlpha = .5; cc.beginPath(); cc.moveTo(36, -130); cc.bezierCurveTo(80, -100, 120, -90, 170, -86); cc.lineTo(170, -50); cc.lineTo(56, -50); cc.closePath(); cc.fill(); cc.globalAlpha = 1;
  cc.strokeStyle = 'rgba(255,255,255,.2)'; cc.lineWidth = 5; cc.beginPath(); cc.moveTo(-136, -92); cc.bezierCurveTo(-112, -102, -80, -108, -48, -110); cc.stroke();
  cc.strokeStyle = BRD; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(-138, -87); cc.bezierCurveTo(-118, -75, -62, -71, 0, -71); cc.bezierCurveTo(62, -71, 118, -75, 138, -87); cc.stroke();
  cc.restore();
  brim(); cc.lineWidth = 6; cc.strokeStyle = OL; cc.stroke();
  // crown with the pinch in the middle of the top
  const crown = () => { cc.beginPath(); cc.moveTo(-70, -92); cc.bezierCurveTo(-73, -110, -67, -128, -57, -139); cc.bezierCurveTo(-49, -149, -30, -149, -20, -143); cc.quadraticCurveTo(0, -133, 20, -143); cc.bezierCurveTo(30, -149, 49, -149, 57, -139); cc.bezierCurveTo(67, -128, 73, -110, 70, -92); cc.quadraticCurveTo(0, -68, -70, -92); cc.closePath(); };
  crown(); cc.fillStyle = BR; cc.fill();
  cc.save(); crown(); cc.clip();
  cc.fillStyle = BRD; cc.globalAlpha = .5; cc.beginPath(); cc.moveTo(34, -165); cc.bezierCurveTo(60, -136, 54, -108, 66, -66); cc.lineTo(100, -66); cc.lineTo(100, -165); cc.closePath(); cc.fill(); cc.globalAlpha = 1;
  cc.fillStyle = BAND; cc.beginPath(); cc.moveTo(-90, -88); cc.quadraticCurveTo(0, -64, 90, -88); cc.lineTo(90, -106); cc.quadraticCurveTo(0, -82, -90, -106); cc.closePath(); cc.fill();
  cc.strokeStyle = BANDL; cc.lineWidth = 2.5; cc.beginPath(); cc.moveTo(-90, -106); cc.quadraticCurveTo(0, -82, 90, -106); cc.stroke();
  cc.strokeStyle = 'rgba(255,255,255,.28)'; cc.lineWidth = 5; cc.beginPath(); cc.moveTo(-58, -126); cc.bezierCurveTo(-52, -137, -42, -143, -30, -143); cc.stroke();
  cc.restore();
  crown(); cc.lineWidth = 6; cc.strokeStyle = OL; cc.stroke();
  cc.restore();
};
RB.helmet = (cc, t) => {  // army helmet for the "declared WAR" shot
  cc.beginPath(); cc.moveTo(-100, -30); cc.bezierCurveTo(-110, -150, 110, -150, 100, -30); cc.quadraticCurveTo(0, -52, -100, -30); cc.closePath(); fillOL(cc, '#6B7B44', 7);
  cc.beginPath(); cc.moveTo(-116, -28); cc.quadraticCurveTo(0, -60, 116, -28); cc.quadraticCurveTo(120, -14, 106, -12); cc.quadraticCurveTo(0, -40, -106, -12); cc.quadraticCurveTo(-120, -14, -116, -28); cc.closePath(); fillOL(cc, '#556B2F', 6);
  cc.fillStyle = '#FFD43B'; cc.strokeStyle = OL; cc.lineWidth = 4; MAU.star(cc, 0, -92, 22, 9, 5); cc.fill(); cc.stroke();
};
RB.farmHat = (cc, t) => {  // the farmer's straw hat
  cc.beginPath(); cc.moveTo(-70, -58); cc.bezierCurveTo(-78, -150, 78, -150, 70, -58); cc.closePath(); fillOL(cc, '#E8C877', 6);
  cc.fillStyle = '#B04A2F'; cc.beginPath(); cc.moveTo(-72, -68); cc.quadraticCurveTo(0, -86, 72, -68); cc.lineTo(71, -56); cc.quadraticCurveTo(0, -74, -71, -56); cc.closePath(); cc.fill(); cc.lineWidth = 4; cc.strokeStyle = OL; cc.stroke();
  cc.beginPath(); cc.moveTo(-138, -38); cc.quadraticCurveTo(0, -92, 138, -38); cc.quadraticCurveTo(146, -20, 128, -18); cc.quadraticCurveTo(0, -62, -128, -18); cc.quadraticCurveTo(-146, -20, -138, -38); cc.closePath(); fillOL(cc, '#F0D78C', 6);
};

// ---------------------------------------------------------------- guests (CAST.ball, Comandante white round heads)
Object.assign(CAST.GUESTS, {
  farmer:   {outfit:'jacket', top:'#8A6A44', pants:'#3E3126', hair:'tufts', hairCol:'#6B4423', beard:true, over:(cc, t) => RB.farmHat(cc, t)},
  neighbor: {outfit:'tshirt', top:'#E8590C', pants:'#2B3A55', hair:'long', hairCol:'#3A2A20', lashes:true, print:'stripe', print2:'#FFD43B'},
});
})();
