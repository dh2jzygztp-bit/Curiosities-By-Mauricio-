'use strict';
// =====================================================================
//  ONION TEARS — the cast of this video (Diorama pack)
//    onion    the villain: purple onion, sprout hair, slit pupils, sadistic grin
//    gremlin  the two enzymes: kind:'scissors' (spiky hair, blade arms) and kind:'twin' (braids, cold eyes)
//    ghost    the tear gas: purple smoke ghost with flowing smoky hair and glowing eyes
//    rabbit   the animal that tries to eat the onion (hair tuft on its head)
//    sulfur   the sulfur substance (yellow "S" blobs)
//    glass    the wall inside the cell (breaks into shards)
//    faucet   the eye's tear faucet
//    dirt     a mound of soil (to bury the onion in the field)
//  Every character has hair. Everything is drawn with crisp outlines: no blur anywhere.
// =====================================================================
(function(){
const {TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow, rr} = FX;
const pop = (lt, t0, d) => lt < t0 ? 0 : easeBack(prog(lt, t0, t0 + d));

// expression timeline helper: a.beats = [[t, expr], ...] → {cur, prev, k (0..1 blend since the change), at}
function exprAt(a, lt, def){
  const B = a.beats || [[0, a.expr || def]];
  let i = 0; for (let j = 0; j < B.length; j++) if (lt >= B[j][0]) i = j;
  const cur = B[i][1], prev = i ? B[i - 1][1] : cur;
  return {cur, prev, k:i ? easeOut(prog(lt, B[i][0], B[i][0] + .14)) : 1, at:B[i][0]};
}
function limb(c, pts, w, col, ow = 8){ for (const [ww, cc] of [[w + ow, OL], [w, col]]){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = ww; c.strokeStyle = cc; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); } }

// =====================================================================
//  ONION — (0,0) = bottom of the roots. Bulb ≈ 420 wide, 455 tall; sprouts reach ~760 up at s:1.
//  expr: sleep peek awake grin evil laugh wink innocent cold angry   ·  beats:[[t, expr]]
//  bristle 0..1 (hair stands up), slash 0..1 + slashAt (a knife cut opens), shadow:false
// =====================================================================
const ON = {
  sleep:    {lid:[1, 1],     mouth:'calm',    brow:-.05},
  peek:     {lid:[1, .38],   mouth:'smirk',   brow:.4},
  awake:    {lid:[.4, .4],   mouth:'smirk',   brow:.45},
  grin:     {lid:[.42, .42], mouth:'grin',    brow:.6, bristle:.5},
  evil:     {lid:[.5, .5],   mouth:'grin',    brow:.8, bristle:1, shade:1},
  laugh:    {lid:['h', 'h'], mouth:'laugh',   brow:.35, shake:1, bristle:.6},
  wink:     {lid:[1, .4],    mouth:'grin',    brow:.5},
  innocent: {lid:['h', 'h'], mouth:'o',       brow:-.35, blush:1},
  cold:     {lid:[.15, .15], mouth:'chatter', brow:-.45, cold:1, shiver:1},
  angry:    {lid:[.3, .3],   mouth:'teeth',   brow:.9, bristle:1},
  crazy:    {lid:[.1, .1],   mouth:'grin',    brow:1, bristle:1},   // wide, mad eyes (thumbnail)
};
const lidNum = v => v === 'h' ? .5 : v;
function bulbPath(c){
  c.beginPath(); c.moveTo(0, -30);
  c.bezierCurveTo(-150, -30, -215, -140, -210, -250);
  c.bezierCurveTo(-205, -360, -95, -405, -30, -452);
  c.lineTo(30, -452);
  c.bezierCurveTo(95, -405, 205, -360, 210, -250);
  c.bezierCurveTo(215, -140, 150, -30, 0, -30);
  c.closePath();
}
function leaf(c, x0, y0, ang, len, wid, col, t, i){
  const bend = .18 + .05*Math.sin(t*1.7 + i);
  c.save(); c.translate(x0, y0); c.rotate(ang);
  c.beginPath(); c.moveTo(-wid/2, 0);
  c.quadraticCurveTo(-wid*.7 + len*bend*.3, -len*.55, len*bend, -len);
  c.quadraticCurveTo(wid*.7 + len*bend*.3, -len*.5, wid/2, 0); c.closePath();
  c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(len*bend*.25, -len*.5, len*bend*.9, -len*.92); c.stroke();
  c.restore();
}
DIO.art('onion', (c, a, t, lt) => {
  const E = exprAt(a, lt, 'sleep'), P = ON[E.cur] || ON.sleep, Q = ON[E.prev] || P;
  const bristle = Math.max(a.bristle || 0, P.bristle || 0);
  const shake = (P.shake ? Math.sin(t*38)*4 : 0) + (P.shiver ? Math.sin(t*61)*3 : 0) + (a.shake ? Math.sin(t*47)*a.shake*4 : 0);
  const br = Math.sin(t*2.1);
  c.save(); c.translate(shake, 0);
  if (a.shadow !== false){ c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, -14, 175, 24, 0, 0, TAU); c.fill(); }
  c.scale(1 + .012*br, 1 - .01*br);
  // roots (his beard)
  for (let k = 0; k < 7; k++){ const x = -48 + k*16, w = Math.sin(t*2.6 + k)*6; limb(c, [[x*.8, -34], [x + w, -14], [x*1.5 + w*1.4, 6 + (k % 3)*8]], 5, '#E3C9A0', 7); }
  // sprout hair (behind the bulb neck)
  const base = [[-.62, 205], [-.3, 262], [.02, 300], [.33, 255], [.66, 200]];
  base.forEach(([ang, len], k) => {
    const sw = Math.sin(t*1.6 + k*1.3)*.07 + (bristle ? Math.sin(t*23 + k)*.025*bristle : 0);
    leaf(c, -16 + k*8, -440, ang*(1 - .4*bristle) + sw, len*(1 + .15*bristle), 30, k % 2 ? '#3E9A36' : '#5DBB4A', t, k);
  });
  // bulb
  const g = c.createRadialGradient(-60, -300, 30, 0, -230, 260); g.addColorStop(0, '#D46AA8'); g.addColorStop(.55, '#A63F7E'); g.addColorStop(1, '#6E1E50');
  bulbPath(c); c.fillStyle = g; c.fill();
  c.save(); bulbPath(c); c.clip();
  c.strokeStyle = 'rgba(70,10,45,.35)'; c.lineWidth = 5;
  for (const k of [-2, -1, 1, 2]){ c.beginPath(); c.moveTo(k*8, -450); c.bezierCurveTo(k*70, -380, k*100, -200, k*42, -36); c.stroke(); }
  if (P.cold || a.cold){ c.fillStyle = 'rgba(130,190,255,.38)'; c.fillRect(-260, -480, 520, 480); }
  if (P.shade){ const sg = c.createLinearGradient(0, -460, 0, -200); sg.addColorStop(0, 'rgba(25,0,20,.55)'); sg.addColorStop(1, 'rgba(25,0,20,0)'); c.fillStyle = sg; c.fillRect(-260, -480, 520, 300); }
  c.fillStyle = 'rgba(255,255,255,.26)'; c.beginPath(); c.ellipse(-120, -320, 34, 86, .5, 0, TAU); c.fill();
  c.restore();
  // papery skin at the neck
  c.fillStyle = '#E6C79C'; c.strokeStyle = OL; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-34, -452); c.lineTo(-58, -405); c.lineTo(-30, -418); c.lineTo(-14, -392); c.lineTo(4, -420); c.lineTo(30, -398); c.lineTo(52, -410); c.lineTo(34, -452); c.closePath(); c.fill(); c.stroke();
  bulbPath(c); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  // knife cut opening
  const sl = a.slashAt != null ? easeOut(prog(lt, a.slashAt, a.slashAt + .25))*(a.slash ?? 1) : (a.slash || 0);
  if (sl > 0){ c.save(); c.beginPath(); c.moveTo(60, -446); c.quadraticCurveTo(60 + 26*sl, -330, 66, -205); c.quadraticCurveTo(60 - 14*sl, -330, 60, -446); c.closePath();
    c.fillStyle = '#F6E7F1'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.strokeStyle = 'rgba(166,63,126,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(62, -420); c.quadraticCurveTo(62 + 12*sl, -330, 64, -240); c.stroke(); c.restore(); }
  // ---- face
  const brow = lerp(Q.brow, P.brow, E.k);
  for (const [sx, idx] of [[-1, 0], [1, 1]]){
    const ex = sx*78, ey = -262;
    const lidV = lerp(lidNum(Q.lid[idx]), lidNum(P.lid[idx]), E.k), happy = P.lid[idx] === 'h' && E.k > .5;
    if (happy){ c.lineWidth = 10; c.strokeStyle = OL; c.lineCap = 'round'; c.beginPath(); c.arc(ex, ey + 14, 34, Math.PI*1.12, Math.PI*1.88); c.stroke(); }
    else if (lidV > .88){ // closed: a sleepy curved lid line with lashes hanging down
      c.lineWidth = 10; c.strokeStyle = OL; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 50, ey - 2); c.quadraticCurveTo(ex, ey + 30, ex + 50, ey - 2); c.stroke();
      c.lineWidth = 6; for (let k = 0; k < 4; k++){ const u = (k + .5)/4, x = ex - 50 + 100*u, y = ey - 2 + 32*u*(1 - u)*2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (u - .5)*14, y + 18); c.stroke(); }
      c.beginPath(); c.moveTo(ex + sx*48, ey - 2); c.lineTo(ex + sx*68, ey - 14); c.stroke();
    }
    else {
      const eye = () => { c.beginPath(); c.ellipse(ex, ey, 54, 42, sx*.08, 0, TAU); };
      eye(); c.fillStyle = '#FFF4D2'; c.fill();
      c.save(); eye(); c.clip();
      const lk = a.look || [0, 0];
      const ix = ex + lk[0]*18, iy = ey + 4 + lk[1]*10;
      const ir = 23*(a.irisScale || 1);
      c.fillStyle = '#D7261E'; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#5A0A08'; c.stroke();
      c.fillStyle = '#0B0507'; c.beginPath(); c.ellipse(ix, iy, 5.5*ir/23, 18*ir/23, 0, 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ix - 9, iy - 10, 6, 0, TAU); c.fill();
      // eyelid comes down from the top
      if (lidV > .01){ const ly = ey - 42 + 84*lidV; c.fillStyle = '#8E2F68'; c.fillRect(ex - 60, ey - 50, 120, ly - (ey - 50));
        c.lineWidth = 9; c.strokeStyle = OL; c.beginPath(); c.moveTo(ex - 56, ly + 4*sx*0); c.quadraticCurveTo(ex, ly + 10, ex + 56, ly); c.stroke(); }
      c.restore();
      eye(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
      // lashes at the outer corner
      c.lineWidth = 6; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(ex + sx*(44 + k*4), ey - 22 + k*10); c.lineTo(ex + sx*(70 + k*6), ey - 34 + k*12); c.stroke(); }
    }
    // brows: + = sadistic (inner end down)
    c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = '#3B0F2A';
    c.beginPath(); c.moveTo(ex - sx*46, ey - 62 + brow*22); c.quadraticCurveTo(ex, ey - 74 - brow*4, ex + sx*50, ey - 70 - brow*20); c.stroke();
  }
  if (P.blush){ c.fillStyle = 'rgba(255,140,170,.55)'; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*120, -200, 28, 14, 0, 0, TAU); c.fill(); } }
  // mouth
  const my = -168, M = P.mouth;
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (M === 'calm'){ c.lineWidth = 8; c.strokeStyle = OL; c.beginPath(); c.moveTo(-34, my); c.quadraticCurveTo(0, my + 12, 34, my); c.stroke(); }
  if (M === 'smirk'){ c.lineWidth = 9; c.strokeStyle = OL; c.beginPath(); c.moveTo(-60, my + 4); c.quadraticCurveTo(10, my + 24, 74, my - 22); c.stroke(); }
  if (M === 'o'){ c.fillStyle = '#2A0716'; c.beginPath(); c.ellipse(0, my, 16, 20, 0, 0, TAU); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    const k = (t*.8) % 1; c.globalAlpha = 1 - k; text(c, '♪', 70 + k*60, my - 30 - k*90, 64, {color:'#FFFFFF', stroke:OL, strokeW:10}); c.globalAlpha = 1; }
  if (M === 'grin' || M === 'teeth' || M === 'laugh'){
    const open = M === 'laugh' ? 70 + Math.abs(Math.sin(t*14))*20 : M === 'teeth' ? 34 : 62, w = M === 'teeth' ? 100 : 132;
    const mouth = () => { c.beginPath(); c.moveTo(-w, my - 22); c.quadraticCurveTo(0, my + 6, w, my - 22); c.quadraticCurveTo(w*.55, my + open, 0, my + open + 6); c.quadraticCurveTo(-w*.55, my + open, -w, my - 22); c.closePath(); };
    mouth(); c.fillStyle = '#2A0716'; c.fill();
    c.save(); mouth(); c.clip();
    c.fillStyle = '#C2185B'; c.beginPath(); c.ellipse(0, my + open + 10, w*.45, 26, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFF8E8'; c.strokeStyle = OL; c.lineWidth = 3;
    const n = 11; for (let k = 0; k < n; k++){ const u = k/(n - 1), x = lerp(-w*.92, w*.92, u), y = my - 22 + 28*(1 - Math.pow(2*u - 1, 2)); c.beginPath(); c.moveTo(x - w/n, y - 6); c.lineTo(x + w/n, y - 6); c.lineTo(x, y + 26); c.closePath(); c.fill(); c.stroke(); }
    for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*w*.5 - 12, my + open + 4); c.lineTo(sx*w*.5 + 12, my + open + 4); c.lineTo(sx*w*.5, my + open - 20); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
    mouth(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  }
  if (M === 'chatter'){ const j = Math.sin(t*40)*5; c.fillStyle = '#FFF8E8'; c.strokeStyle = OL; c.lineWidth = 6; rr(c, -60, my - 18 + j, 120, 40 - j, 10); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-60, my + 2); for (let k = 0; k <= 8; k++) c.lineTo(-60 + k*15, my + 2 + (k % 2 ? -8 : 8)); c.stroke(); }
  if (P.cold || a.cold){ c.fillStyle = '#FFFFFF'; const R = rng(5); for (let k = 0; k < 10; k++){ c.beginPath(); c.arc(-150 + R()*300, -440 + R()*120, 4 + R()*5, 0, TAU); c.fill(); }
    c.fillStyle = '#CFEFFF'; c.strokeStyle = OL; c.lineWidth = 4; for (const x of [-120, -60, 50, 110]){ c.beginPath(); c.moveTo(x - 12, -78); c.lineTo(x + 12, -78); c.lineTo(x, -40 - (x % 3)*4); c.closePath(); c.fill(); c.stroke(); } }
  c.restore();
});

// =====================================================================
//  GREMLIN (the enzymes) — (0,0) = feet. ≈ 340 tall at s:1.
//  kind:'scissors' (spiky hair, blade arms that snap) or 'twin' (long braids, cold half-closed eyes)
//  snap 0..1 speed of the scissors, swirl:true (twin twists a purple swirl), cold:true, walk:true
// =====================================================================
DIO.art('gremlin', (c, a, t, lt) => {
  const twin = a.kind === 'twin', cold = !!a.cold;
  const moving = a.walk && (!a.to || (lt > (a.moveAt ?? 0) && lt < (a.moveAt ?? 0) + (a.moveDur ?? 1.2)));
  const swirl = a.swirlAt != null ? lt >= a.swirlAt : !!a.swirl, medal = a.medalAt != null ? pop(lt, a.medalAt, .3) : (a.medal ? 1 : 0);
  const hop = moving ? -Math.abs(Math.sin(lt*10))*16 : 0, shiver = cold ? Math.sin(t*55)*3 : 0;
  c.save(); c.translate(shiver, hop);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, -hop + 2, 95, 15, 0, 0, TAU); c.fill();
  // legs + pointy slippers
  const st = moving ? Math.sin(lt*10)*10 : 0;
  for (const sx of [-1, 1]){ limb(c, [[sx*34, -50], [sx*40 + sx*st*.5, -10]], 16, twin ? '#5B2A4C' : '#3A3F48'); c.fillStyle = twin ? '#5B2A4C' : '#3A3F48'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(sx*20, -2); c.quadraticCurveTo(sx*48, -26, sx*78, -6); c.lineTo(sx*20, 4); c.closePath(); c.fill(); c.stroke(); }
  // braids behind the body (twin)
  if (twin) for (const sx of [-1, 1]){ const sw = Math.sin(t*2 + sx)*8; for (let k = 0; k < 6; k++){ const x = sx*(96 + k*3) + sw*k/5, y = -250 + k*34; c.fillStyle = '#4A1F3D'; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, 22 - k, 20, 0, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#E03131'; c.beginPath(); c.ellipse(sx*(111) + sw, -58, 18, 10, 0, 0, TAU); c.fill(); c.stroke(); }
  // body
  const body = () => { c.beginPath(); c.moveTo(0, -300); c.bezierCurveTo(70, -300, 100, -230, 98, -165); c.bezierCurveTo(96, -90, 70, -42, 0, -42); c.bezierCurveTo(-70, -42, -96, -90, -98, -165); c.bezierCurveTo(-100, -230, -70, -300, 0, -300); c.closePath(); };
  const g = c.createLinearGradient(-90, -300, 90, -40);
  if (twin){ g.addColorStop(0, '#F2C6E1'); g.addColorStop(1, '#A65F8E'); } else { g.addColorStop(0, '#E3E8EF'); g.addColorStop(1, '#7D8796'); }
  body(); c.fillStyle = g; c.fill();
  c.save(); body(); c.clip(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-46, -230, 20, 46, .4, 0, TAU); c.fill();
  if (cold){ c.fillStyle = 'rgba(140,200,255,.35)'; c.fillRect(-110, -310, 220, 280); }
  c.restore();
  body(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  if (!twin){ c.fillStyle = '#9AA3AE'; c.lineWidth = 4; for (const [x, y] of [[-60, -110], [60, -110], [0, -70]]){ c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); c.stroke(); } }
  // hair
  if (!twin){
    c.fillStyle = '#2B2F36'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-78, -262);
    const sp = [[-70, -360], [-44, -300], [-28, -392], [-6, -308], [14, -404], [30, -310], [52, -384], [64, -300], [86, -346]];
    sp.forEach(([x, y], k) => c.lineTo(x + Math.sin(t*3 + k)*3, y)); c.lineTo(80, -262); c.quadraticCurveTo(0, -300, -78, -262); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, -300); c.lineTo(-26, -370); c.stroke();
  } else {
    c.fillStyle = '#4A1F3D'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-96, -200); c.bezierCurveTo(-110, -330, 110, -330, 96, -200);
    for (let k = 6; k >= 0; k--){ const x = -96 + k*32; c.quadraticCurveTo(x + 16, -236, x, -250 + (k % 2)*8); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#E03131'; c.beginPath(); c.moveTo(40, -300); c.lineTo(78, -326); c.lineTo(76, -284); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, -300); c.lineTo(8, -332); c.lineTo(10, -286); c.closePath(); c.fill(); c.stroke();
  }
  // eyes
  for (const sx of [-1, 1]){
    const ex = sx*38, ey = -206, r = twin ? 26 : 31;
    c.fillStyle = twin ? '#FFFFFF' : '#FFE14D'; c.beginPath(); c.arc(ex, ey, r, 0, TAU); c.fill();
    if (!twin){ c.strokeStyle = 'rgba(200,40,30,.7)'; c.lineWidth = 2.5; for (let k = 0; k < 3; k++){ const an = sx*.6 + k*.9; c.beginPath(); c.moveTo(ex + Math.cos(an)*r, ey + Math.sin(an)*r); c.lineTo(ex + Math.cos(an)*r*.55, ey + Math.sin(an)*r*.55); c.stroke(); } }
    const jx = twin ? 0 : Math.sin(t*9 + sx)*2;
    c.fillStyle = twin ? '#7FD3FF' : '#0B0507'; c.beginPath(); c.arc(ex + jx + (a.look ? a.look[0]*8 : 0), ey + 2, twin ? 12 : 6.5, 0, TAU); c.fill();
    if (twin){ c.fillStyle = '#0B0507'; c.beginPath(); c.arc(ex, ey + 2, 5, 0, TAU); c.fill(); c.fillStyle = '#C46FA2'; c.fillRect(ex - r - 2, ey - r - 2, 2*r + 4, r*.95); c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(ex - r, ey - 4); c.lineTo(ex + r, ey - 4); c.stroke();
      c.lineWidth = 4; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(ex + sx*(r - 6 - k*12), ey - 4); c.lineTo(ex + sx*(r + 6 - k*12), ey + 10); c.stroke(); } }
    c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.arc(ex, ey, r, 0, TAU); c.stroke();
    c.lineWidth = twin ? 6 : 11; c.lineCap = 'round'; c.beginPath();
    if (twin){ c.moveTo(ex - 22, ey - 44 - (sx > 0 ? 8 : 0)); c.quadraticCurveTo(ex, ey - 54, ex + 22, ey - 46); }
    else { c.moveTo(ex - sx*26, ey - 30); c.lineTo(ex + sx*28, ey - 52); }
    c.stroke();
  }
  // mouth
  const my = -140;
  if (!twin){
    const open = 26 + (a.snap ? Math.abs(Math.sin(lt*10*(a.snap || 1)))*6 : 0) - (cold ? 12 : 0);
    c.fillStyle = '#2A0716'; c.beginPath(); c.moveTo(-62, my - 10); c.quadraticCurveTo(0, my + 2, 62, my - 10); c.quadraticCurveTo(30, my + open, 0, my + open); c.quadraticCurveTo(-30, my + open, -62, my - 10); c.closePath(); c.fill();
    c.fillStyle = '#FFF8E8'; c.strokeStyle = OL; c.lineWidth = 3;
    for (let k = 0; k < 7; k++){ const x = -50 + k*16.6; c.beginPath(); c.moveTo(x - 8, my - 6); c.lineTo(x + 8, my - 6); c.lineTo(x, my + 10); c.closePath(); c.fill(); c.stroke(); }
    for (let k = 0; k < 5; k++){ const x = -30 + k*15; c.beginPath(); c.moveTo(x - 7, my + open); c.lineTo(x + 7, my + open); c.lineTo(x, my + open - 12); c.closePath(); c.fill(); c.stroke(); }
    c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(-62, my - 10); c.quadraticCurveTo(0, my + 2, 62, my - 10); c.quadraticCurveTo(30, my + open, 0, my + open); c.quadraticCurveTo(-30, my + open, -62, my - 10); c.stroke();
  } else {
    c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(-34, my - 4); c.quadraticCurveTo(4, my + 12, 40, my - 14); c.stroke();
    c.fillStyle = '#FFFFFF'; c.lineWidth = 3; c.beginPath(); c.moveTo(18, my + 2); c.lineTo(30, my - 2); c.lineTo(25, my + 16); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,120,170,.5)'; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*62, -170, 16, 9, 0, 0, TAU); c.fill(); }
  }
  // arms
  if (!twin){
    // scissor blades: open/close in front of the body
    const sp = a.snap ?? .6, o = sp ? .5 + .5*Math.sin(lt*TAU*1.6*sp*(cold ? .25 : 1)) : (a.open ?? .6);
    for (const sx of [-1, 1]){
      const shx = sx*88, shy = -170;
      limb(c, [[sx*70, -160], [shx, shy]], 16, '#7D8796');
      c.save(); c.translate(shx, shy); c.rotate(sx*(-.25 - o*.55) + (sx < 0 ? 0 : 0));
      c.fillStyle = '#C9CFD8'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 26, 20, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#4A4F58'; c.beginPath(); c.ellipse(0, 0, 13, 9, 0, 0, TAU); c.fill();
      const bg = c.createLinearGradient(0, -20, 0, 20); bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(1, '#A3ACB8');
      c.fillStyle = bg; c.beginPath(); c.moveTo(-sx*10, -16); c.lineTo(-sx*170, -54); c.lineTo(-sx*14, 14); c.closePath(); c.fill(); c.lineWidth = 6; c.stroke();
      if (cold){ c.fillStyle = '#E6F6FF'; c.lineWidth = 3; for (const k of [.3, .55, .8]){ const x = -sx*170*k, y = -54*k + 6; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.lineTo(x, y + 22); c.closePath(); c.fill(); c.stroke(); } }
      c.restore();
    }
    c.fillStyle = '#9AA3AE'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.arc(0, -190, 0, 0, TAU); c.fill();
  } else {
    for (const sx of [-1, 1]){
      const up = swirl ? 1 : 0, hx = sx*(swirl ? 70 : 120), hy = swirl ? -330 : -120;
      limb(c, [[sx*84, -170], [sx*120, -200 + (1 - up)*60], [hx, hy]], 12, '#C46FA2');
      c.strokeStyle = OL; c.lineWidth = 5; for (let k = -1; k <= 1; k++){ c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + sx*14 + k*10, hy - 18); c.stroke(); }
    }
    if (swirl){ c.save(); c.translate(0, -370); c.rotate(t*5); c.strokeStyle = '#9B6BD3'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k < 60; k++){ const an = k*.22, r = 4 + k*1.2; k ? c.lineTo(Math.cos(an)*r, Math.sin(an)*r) : c.moveTo(0, 0); } c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.stroke(); c.restore(); }
  }
  if (medal > 0){ c.save(); c.translate(0, -78); c.translate(0, -60); c.scale(medal, medal); c.translate(0, 60); c.strokeStyle = '#E03131'; c.lineWidth = 10; c.beginPath(); c.moveTo(-40, -170); c.lineTo(0, -40); c.lineTo(40, -170); c.stroke(); c.fillStyle = '#F2C14E'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.arc(0, -20, 34, 0, TAU); c.fill(); c.stroke(); text(c, '1', 0, -18, 40, {color:OL}); c.restore(); }
  if (cold){ c.fillStyle = '#FFFFFF'; const R = rng(9); for (let k = 0; k < 14; k++){ const y = -460 + ((t*40 + R()*500) % 500); c.beginPath(); c.arc(-160 + R()*320, y, 3 + R()*4, 0, TAU); c.fill(); } }
  c.restore();
});

// =====================================================================
//  GHOST (the tear gas) — (0,0) = centre of the head. Head r≈110, tail ≈ 320 down.
//  hunt 0..1 (eyes narrow, leans in), opacity
// =====================================================================
DIO.art('ghost', (c, a, t, lt) => {
  const hunt = a.huntAt != null ? easeOut(prog(lt, a.huntAt, a.huntAt + .3)) : (a.hunt || 0);
  c.save(); c.rotate(Math.sin(t*1.4)*.04 + hunt*.06);
  // smoky hair flowing back
  for (let k = 0; k < 7; k++){
    const ph = t*2.2 + k*.8, x0 = -70 + k*22, y0 = -95 + Math.abs(k - 3)*10;
    c.beginPath(); c.moveTo(x0, y0);
    for (let j = 1; j <= 12; j++){ const u = j/12; c.lineTo(x0 - u*(150 + k*12) + Math.sin(ph - u*5)*18*u, y0 - 40*u + u*u*(150 + k*20) + Math.cos(ph - u*4)*10*u); }
    c.lineWidth = 30*(1 - k*.05); c.strokeStyle = '#3D1F5E'; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    c.lineWidth = 20*(1 - k*.05); c.strokeStyle = k % 2 ? '#7C4FC0' : '#946AD6'; c.stroke();
  }
  // body with a waving tail
  const body = () => { c.beginPath(); c.moveTo(-110, 0); c.arc(0, 0, 110, Math.PI, 0);
    for (let j = 0; j <= 16; j++){ const u = j/16, y = 30 + u*300, w = 110*(1 - u*.8); c.lineTo(w + Math.sin(t*4 - u*7)*18*u, y); }
    for (let j = 16; j >= 0; j--){ const u = j/16, y = 30 + u*300, w = 110*(1 - u*.8); c.lineTo(-w + Math.sin(t*4 - u*7 + .8)*18*u, y + (j === 16 ? 30 : 0)); }
    c.closePath(); };
  const g = c.createLinearGradient(0, -110, 0, 330); g.addColorStop(0, 'rgba(176,128,236,.95)'); g.addColorStop(.6, 'rgba(150,100,215,.85)'); g.addColorStop(1, 'rgba(130,85,200,.45)');
  c.globalAlpha *= a.opacity ?? 1;
  body(); c.fillStyle = g; c.fill(); c.lineWidth = 7; c.strokeStyle = '#3D1F5E'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-50, -60, 22, 40, .5, 0, TAU); c.fill();
  // glowing eyes (crisp shapes + a soft halo)
  for (const sx of [-1, 1]){
    const ex = sx*42, ey = -10, h = lerp(26, 13, hunt);
    glow(c, ex, ey, 70, 'rgba(240,255,140,.45)');
    c.save(); c.translate(ex, ey); c.rotate(sx*.32);
    c.fillStyle = '#F6FF8A'; c.beginPath(); c.ellipse(0, 0, 32, h, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2A0F40'; c.stroke();
    c.fillStyle = '#1A0A26'; c.beginPath(); c.ellipse(a.look ? a.look[0]*8 : 0, 0, 4.5, h*.8, 0, 0, TAU); c.fill();
    c.restore();
  }
  // little wisps drifting off
  const R = rng(13); for (let k = 0; k < 6; k++){ const u = (t*.5 + R()) % 1; c.globalAlpha = (1 - u)*.8; c.fillStyle = '#A98BE0'; c.strokeStyle = '#3D1F5E'; c.lineWidth = 3; c.beginPath(); c.arc(-140 + R()*280 + Math.sin(t + k)*20, 260 - u*420, 8 + R()*8, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
});

// =====================================================================
//  RABBIT — (0,0) = feet. ≈ 420 tall (ears included) at s:1.
//  mood: curious | bite | cry | run    · beats:[[t, mood]]
// =====================================================================
DIO.art('rabbit', (c, a, t, lt) => {
  const E = exprAt(a, lt, 'curious'), m = E.cur;
  const hop = m === 'run' ? -Math.abs(Math.sin(lt*12))*40 : 0, lean = m === 'run' ? -.18 : 0;
  c.save(); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 2, 110, 16, 0, 0, TAU); c.fill();
  c.translate(0, hop); c.rotate(lean);
  const fur = '#B07A52', furD = '#7A4F30', belly = '#EEDCC6';
  // tail
  c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.arc(92, -70, 28, 0, TAU); c.fill(); c.stroke();
  // feet + body
  for (const sx of [-1, 1]){ c.fillStyle = fur; c.beginPath(); c.ellipse(sx*48, -14, 44, 20, 0, 0, TAU); c.fill(); c.stroke(); }
  c.fillStyle = fur; c.beginPath(); c.ellipse(0, -110, 92, 100, 0, 0, TAU); c.fill(); c.lineWidth = 7; c.stroke();
  c.fillStyle = belly; c.beginPath(); c.ellipse(0, -96, 56, 74, 0, 0, TAU); c.fill();
  // ears (droop when crying)
  const droop = m === 'cry' ? 1.1 : m === 'run' ? .9 : 0;
  for (const sx of [-1, 1]){
    const tw = m === 'curious' ? Math.max(0, Math.sin(t*3 + sx))*.12 : 0;
    c.save(); c.translate(sx*34, -280); c.rotate(sx*(.16 + droop) + tw);
    c.fillStyle = fur; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.ellipse(0, -96, 30, 100, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#F2A7B8'; c.beginPath(); c.ellipse(0, -90, 15, 76, 0, 0, TAU); c.fill();
    c.restore();
  }
  // head
  c.fillStyle = fur; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.arc(0, -250, 86, 0, TAU); c.fill(); c.stroke();
  // hair tuft
  c.fillStyle = furD; c.beginPath(); c.moveTo(-34, -322); c.lineTo(-26, -372); c.lineTo(-8, -336); c.lineTo(6, -384); c.lineTo(16, -338); c.lineTo(36, -366); c.lineTo(34, -320); c.quadraticCurveTo(0, -334, -34, -322); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke();
  c.fillStyle = belly; c.beginPath(); c.ellipse(0, -214, 52, 38, 0, 0, TAU); c.fill();
  // eyes
  for (const sx of [-1, 1]){
    const ex = sx*36, ey = -262;
    if (m === 'cry'){ c.lineWidth = 8; c.strokeStyle = OL; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 18, ey - 4); c.lineTo(ex + 18, ey + 4*sx); c.stroke();
      c.fillStyle = 'rgba(124,200,255,.9)'; c.strokeStyle = '#3D97DA'; c.lineWidth = 3; const k = (t*2) % 1; c.beginPath(); c.ellipse(ex + sx*6, ey + 20 + k*120, 10, 16, 0, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(ex - 6, ey + 6); c.lineTo(ex + 6, ey + 6); c.lineTo(ex + 6 + sx*4, ey + 120); c.lineTo(ex - 6 + sx*4, ey + 120); c.closePath(); c.fillStyle = 'rgba(124,200,255,.65)'; c.fill(); }
    else { c.fillStyle = '#0B0507'; c.beginPath(); c.ellipse(ex, ey, 16, 22, 0, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex - 5, ey - 8, 6, 0, TAU); c.fill(); }
  }
  c.fillStyle = '#E86A8A'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(-12, -226); c.lineTo(12, -226); c.lineTo(0, -212); c.closePath(); c.fill(); c.stroke();
  // mouth + buck teeth
  const chomp = m === 'bite' ? Math.abs(Math.sin(lt*16)) : 0;
  if (m === 'bite'){ c.fillStyle = '#2A0716'; c.beginPath(); c.ellipse(0, -186, 26, 12 + chomp*14, 0, 0, TAU); c.fill(); c.stroke(); }
  c.lineWidth = 5; c.strokeStyle = OL; c.beginPath(); c.moveTo(-22, -204); c.quadraticCurveTo(-10, -194, 0, -206); c.quadraticCurveTo(10, -194, 22, -204); c.stroke();
  c.fillStyle = '#FFFFFF'; c.lineWidth = 4; rr(c, -14, -204, 13, 22 - chomp*8, 3); c.fill(); c.stroke(); rr(c, 1, -204, 13, 22 - chomp*8, 3); c.fill(); c.stroke();
  if (m === 'cry'){ c.lineWidth = 6; c.beginPath(); c.moveTo(-20, -176); c.quadraticCurveTo(0, -192, 20, -176); c.stroke(); }
  // whiskers
  c.lineWidth = 3; for (const sx of [-1, 1]) for (const dy of [-6, 6]){ c.beginPath(); c.moveTo(sx*40, -214 + dy); c.lineTo(sx*96, -222 + dy*2.2); c.stroke(); }
  // front paws
  for (const sx of [-1, 1]){ c.fillStyle = fur; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(sx*34, -120 + (m === 'bite' ? -30 : 0), 20, 30, sx*.3, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
});

// =====================================================================
//  SMALL THINGS
// =====================================================================
// sulfur blob: (0,0) = centre, r≈44. cutAt: splits in two
DIO.art('sulfur', (c, a, t, lt) => {
  const k = a.cutAt != null ? easeOut(prog(lt, a.cutAt, a.cutAt + .3)) : 0, wob = Math.sin(t*3 + (a.seed || 0))*.05;
  const half = (sx) => { c.save(); c.translate(sx*k*40, k*10); c.rotate(sx*k*.4); c.beginPath(); c.arc(0, 0, 44, sx < 0 ? Math.PI/2 : -Math.PI/2, sx < 0 ? Math.PI*1.5 : Math.PI/2); if (k > 0) c.closePath();
    c.fillStyle = '#F5D142'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); };
  c.save(); c.scale(1 + wob, 1 - wob);
  if (k > 0){ half(-1); half(1); }
  else { c.fillStyle = '#F5D142'; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-16, -18, 10, 14, .5, 0, TAU); c.fill();
    text(c, 'S', 2, 4, 50, {color:'#7A5A00'}); }
  c.restore();
});
// glass wall: (0,0) = bottom centre, 640 tall. breakAt: cracks, then shards fly
DIO.art('glass', (c, a, t, lt) => {
  const h = a.h || 640, w = 46, b = a.breakAt;
  const crack = b != null ? prog(lt, b - .12, b) : 0, gone = b != null && lt >= b;
  if (!gone){
    c.fillStyle = 'rgba(190,235,255,.55)'; c.strokeStyle = '#4F97C4'; c.lineWidth = 6; rr(c, -w/2, -h, w, h, 8); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-8, -h + 30); c.lineTo(-8, -h + 240); c.moveTo(6, -h + 280); c.lineTo(6, -h + 330); c.stroke();
    if (crack > 0){ c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; const R = rng(2); for (let k = 0; k < 8; k++){ const an = R()*TAU, L = 60 + R()*220; c.beginPath(); c.moveTo(0, -h*.55); c.lineTo(Math.cos(an)*L*crack*.2, -h*.55 + Math.sin(an)*L*crack); c.stroke(); } }
  } else {
    const u = lt - b, R = rng(4);
    for (let k = 0; k < 16; k++){
      const x0 = (R() - .5)*w, y0 = -R()*h, vx = (R() - .3)*520, vy = -R()*380, sz = 16 + R()*30, rot = (R() - .5)*12;
      const x = x0 + vx*u, y = y0 + vy*u + 1400*u*u; if (y > 40) continue;
      c.save(); c.translate(x, y); c.rotate(rot*u); c.globalAlpha *= clamp(1 - u*.6);
      c.fillStyle = 'rgba(200,240,255,.8)'; c.strokeStyle = '#4F97C4'; c.lineWidth = 3; c.beginPath(); c.moveTo(-sz/2, sz/3); c.lineTo(0, -sz/2); c.lineTo(sz/2, sz/2); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
  }
});
// faucet: (0,0) = where it attaches; spout points right/down. onAt: water starts
DIO.art('faucet', (c, a, t, lt) => {
  const on = a.onAt != null ? easeOut(prog(lt, a.onAt, a.onAt + .25)) : (a.on || 0);
  const turn = a.onAt != null ? easeOut(prog(lt, a.onAt - .3, a.onAt)) : on;
  if (on > 0){ const L = 420*on; c.fillStyle = 'rgba(124,200,255,.85)'; c.strokeStyle = '#3D97DA'; c.lineWidth = 4; c.beginPath(); c.moveTo(150, 52);
    for (let j = 0; j <= 10; j++){ const u = j/10; c.lineTo(166 + Math.sin(t*20 + u*9)*3, 52 + u*L); } for (let j = 10; j >= 0; j--){ const u = j/10; c.lineTo(134 + Math.sin(t*20 + u*9 + 1)*3, 52 + u*L); } c.closePath(); c.fill(); c.stroke(); }
  const g = c.createLinearGradient(0, -40, 0, 60); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#9AA3AE');
  c.fillStyle = g; c.strokeStyle = OL; c.lineWidth = 7;
  rr(c, -30, -30, 50, 80, 10); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(10, -10); c.lineTo(120, -10); c.quadraticCurveTo(170, -10, 170, 40); c.lineTo(170, 56); c.lineTo(130, 56); c.lineTo(130, 40); c.quadraticCurveTo(130, 24, 112, 24); c.lineTo(10, 24); c.closePath(); c.fill(); c.stroke();
  c.save(); c.translate(-5, -40); c.rotate(-turn*1.2); c.fillStyle = '#E03131'; rr(c, -40, -18, 80, 26, 12); c.fill(); c.stroke(); c.restore();
});
// dirt mound: (0,0) = bottom centre
DIO.art('dirt', (c, a) => {
  c.fillStyle = '#7A5230'; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-240, 0); c.quadraticCurveTo(-200, -120, 0, -130); c.quadraticCurveTo(200, -120, 240, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#5E3D22'; const R = rng(3); for (let k = 0; k < 14; k++){ c.beginPath(); c.arc(-180 + R()*360, -10 - R()*90, 5 + R()*7, 0, TAU); c.fill(); }
});

// =====================================================================
//  SET: inside one onion cell (a room with membrane walls)
// =====================================================================
DIO.set('cellroom', (c, t, o) => {
  c.fillStyle = '#C792D3'; c.fillRect(-700, -900, 2480, 3720);
  const R = rng(17); c.fillStyle = '#D9B0E0'; for (let k = 0; k < 60; k++){ rr(c, -700 + R()*2480, -900 + R()*3720, 160 + R()*120, 90 + R()*60, 40); c.fill(); }
  const x0 = o.x0 ?? -260, x1 = o.x1 ?? 1340, y0 = o.y0 ?? 260, y1 = o.y1 ?? 1560;
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, o.a || '#F7E4F4'); g.addColorStop(1, o.b || '#EBCDEB'); c.fillStyle = g;
  rr(c, x0, y0, x1 - x0, y1 - y0, 120); c.fill();
  c.lineWidth = 46; c.strokeStyle = '#A766B9'; rr(c, x0, y0, x1 - x0, y1 - y0, 120); c.stroke();
  c.lineWidth = 8; c.strokeStyle = OL; rr(c, x0 - 23, y0 - 23, x1 - x0 + 46, y1 - y0 + 46, 140); c.stroke(); rr(c, x0 + 23, y0 + 23, x1 - x0 - 46, y1 - y0 - 46, 100); c.stroke();
  // organelles and drifting bubbles
  const Q = rng(o.seed || 8);
  for (let k = 0; k < 9; k++){ const x = x0 + 120 + Q()*(x1 - x0 - 240), y = y0 + 100 + Q()*(y1 - y0 - 400); c.fillStyle = 'rgba(190,120,200,.28)'; c.beginPath(); c.ellipse(x + Math.sin(t*.6 + k)*8, y, 40 + Q()*40, 24 + Q()*20, Q()*3, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 22; k++){ const x = x0 + 60 + Q()*(x1 - x0 - 120), sp = 20 + Q()*30, y = y1 - 60 - ((t*sp + Q()*1000) % (y1 - y0 - 120)); c.beginPath(); c.arc(x, y, 4 + Q()*6, 0, TAU); c.fill(); }
  // floor
  c.fillStyle = 'rgba(167,102,185,.35)'; c.fillRect(x0 + 23, (o.floor ?? 1450), x1 - x0 - 46, y1 - (o.floor ?? 1450) - 23);
  c.strokeStyle = 'rgba(80,30,100,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + 40, o.floor ?? 1450); c.lineTo(x1 - 40, o.floor ?? 1450); c.stroke();
  if (o.snow){ c.fillStyle = '#FFFFFF'; const S = rng(6); for (let k = 0; k < 50; k++){ const x = -200 + S()*1500, y = ((t*60*(0.6 + S()) + S()*2000) % 2000) - 100; c.beginPath(); c.arc(x + Math.sin(t + k)*20, y, 3 + S()*5, 0, TAU); c.fill(); } }
});
})();
