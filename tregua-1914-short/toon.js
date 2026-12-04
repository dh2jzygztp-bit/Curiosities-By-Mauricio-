'use strict';
// ============================================================
//  Toon characters — "Curiosities By Mauricio" explainer style
//  Black outline on everything, head ≈ 1/3 of height.
//  toon(c, spec, x, feetY, scale, pose)
// ============================================================
const OUTLINE = '#111111';
const CH = {
  mauricio: {kind:'mau', skin:'#FFFFFF', hair:'#1E1612', hairL:'#3A2B22', jacket:'#2F7D55', jacketD:'#246346', pants:'#F28C28', shoes:'#1A1A1A', cheek:'#F28B82', pin:'#A3E635', pointer:'#C68B4E', sw:60, hw:56, legW:20},
  arkhipov: {kind:'off', skin:'#F2C4A0', hair:'#4A3222', cheek:'#EE9B86', brow:'#2E1F14', uni:'#1E2A46', uniL:'#2C3C62', gold:'#E8B931', cap:'#1A1F2C', sw:76, hw:70, legW:30, nose:true},
  captain:  {kind:'off', skin:'#EDB48E', hair:'#222222', cheek:'#E58C78', brow:'#141414', uni:'#1E2A46', uniL:'#2C3C62', gold:'#E8B931', cap:'#1A1F2C', sw:82, hw:76, legW:32, nose:true, mustache:true, browW:13},
  politruk: {kind:'off', skin:'#F3CDB0', hair:'#7A5634', cheek:'#EE9B86', brow:'#5A3E24', uni:'#1E2A46', uniL:'#2C3C62', gold:'#E8B931', cap:'#1A1F2C', sw:76, hw:72, legW:30, nose:true, glasses:true},
  sailor:   {kind:'sailor', skin:'#F0C29C', hair:'#3A2A1C', cheek:'#EE9B86', brow:'#2E1F14', stripes:'#22307A', pants:'#2C3550', sw:66, hw:62, legW:26, nose:true},
  tommy:  {kind:'sold', army:'gb', skin:'#F2C4A0', hair:'#5A3A22', cheek:'#EE9B86', brow:'#3A2616', uni:'#7D7046', uniL:'#958658', uniD:'#5E5434', belt:'#7A4E2A', hat:'cap', hatC:'#6E6340', sw:70, hw:66, legW:28, nose:true},
  tommy2: {kind:'sold', army:'gb', skin:'#F5CFB2', hair:'#B8662E', cheek:'#F09A86', brow:'#9A4E1E', uni:'#7D7046', uniL:'#958658', uniD:'#5E5434', belt:'#7A4E2A', hat:'cap', hatC:'#6E6340', sw:68, hw:64, legW:28, nose:true, scarf:'#B3262E', freckles:true},
  tommy3: {kind:'sold', army:'gb', skin:'#E6B08A', hair:'#2A1C14', cheek:'#DE8E76', brow:'#1E140E', uni:'#7D7046', uniL:'#958658', uniD:'#5E5434', belt:'#7A4E2A', hat:'cap', hatC:'#6E6340', sw:74, hw:70, legW:30, nose:true, mustache:true, scarf:'#2E5E8C'},
  fritz:  {kind:'sold', army:'de', skin:'#F0C4A2', hair:'#8A6A3A', cheek:'#EE9B86', brow:'#5A3E20', uni:'#6F7864', uniL:'#859079', uniD:'#535A4A', belt:'#2A2420', hat:'pickel', hatC:'#8F8868', sw:72, hw:68, legW:30, nose:true, mustache:true},
  fritz2: {kind:'sold', army:'de', skin:'#F3CDB0', hair:'#3A2A1C', cheek:'#EE9B86', brow:'#2A1C10', uni:'#6F7864', uniL:'#859079', uniD:'#535A4A', belt:'#2A2420', hat:'mutze', hatC:'#6F7864', band:'#B0262A', sw:68, hw:64, legW:28, nose:true, scarf:'#D9C9A3'},
  fritz3: {kind:'sold', army:'de', skin:'#EBB994', hair:'#D9B36A', cheek:'#E8917A', brow:'#9C7A3A', uni:'#6F7864', uniL:'#859079', uniD:'#535A4A', belt:'#2A2420', hat:'pickel', hatC:'#8F8868', sw:70, hw:66, legW:28, nose:true},
  general:{kind:'off', skin:'#EDB48E', hair:'#D8D8D8', cheek:'#E58C78', brow:'#BDBDBD', uni:'#8A7A4E', uniL:'#9C8C5E', gold:'#D9B23A', cap:'#7A6C44', capBand:'#B3262E', badge:'gb', sw:84, hw:80, legW:32, nose:true, mustache:true, mustC:'#E0E0E0', browW:12},
  sailor2:  {kind:'sailor', skin:'#E2A97E', hair:'#1C1410', cheek:'#D98870', brow:'#1C1410', stripes:'#22307A', pants:'#2C3550', sw:70, hw:66, legW:26, nose:true},
};

// arm presets: [shoulder angle (0 = straight down, + = outward/up), elbow bend]
const ARMS = {
  down:[.16,.04], relax:[.22,-.18], hips:[.75,-1.9], book:[.32,-2.05], point:[2.05,-.15], pointHi:[2.5,-.1],
  fwd:[1.62,.1], wipe:[2.8,1.5], fist:[.4,-.9], up:[2.75,.15], wave:[2.3,.45], chin:[.3,-2.5],
};
const armOf = a => (typeof a === 'string' ? ARMS[a] : a) || ARMS.down;
function mixArm(a, b, k){ a = armOf(a); b = armOf(b); return [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k]; }

// expression presets
const EXPR = {
  neutral:   {brow:[0,0,0],     eyes:'n', mouth:'smile'},
  happy:     {brow:[-.05,-.05,-4], eyes:'n', mouth:'smile'},
  talk:      {brow:[0,0,0],     eyes:'n', mouth:'smile'},
  wow:       {brow:[-.1,-.1,-16], eyes:'w', mouth:'o'},
  think:     {brow:[.18,-.12,0], eyes:'h', mouth:'side'},
  blown:     {brow:[-.12,-.12,-12], eyes:'w', mouth:'grin'},
  nope:      {brow:[.42,.42,6],  eyes:'n', mouth:'teeth'},
  haha:      {brow:[-.1,-.1,-6], eyes:'c', mouth:'grin'},
  uhoh:      {brow:[-.32,-.32,-6], eyes:'n', mouth:'wavy'},
  ohno:      {brow:[-.38,-.38,-4], eyes:'n', mouth:'frown'},
  trust:     {brow:[.1,-.15,-2], eyes:'wink', mouth:'smirk'},
  huh:       {brow:[.3,-.25,0],  eyes:'n', mouth:'squig'},
  determined:{brow:[.3,.3,4],    eyes:'n', mouth:'flat'},
  angry:     {brow:[.5,.5,8],    eyes:'n', mouth:'shout'},
  sad:       {brow:[-.35,-.35,-2], eyes:'n', mouth:'frown', look:[0,.6]},
  relief:    {brow:[-.15,-.15,-6], eyes:'c', mouth:'smile'},
  no:        {brow:[.45,.45,6],  eyes:'n', mouth:'no'},
  calm:      {brow:[.08,.08,0],  eyes:'n', mouth:'flat'},
};

function ln(c, pts, w, col){ c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.lineWidth=w; c.strokeStyle=col; c.lineCap='round'; c.lineJoin='round'; c.stroke(); }
function limb(c, pts, w, col){ ln(c, pts, w+10, OUTLINE); ln(c, pts, w, col); }

function toon(c, sp, x, y, s, p = {}){
  const S = typeof sp === 'string' ? CH[sp] : sp;
  const E = EXPR[p.expr || 'neutral'] || EXPR.neutral;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (p.flip) c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const off = S.kind !== 'mau';
  const sw = S.sw, hw = S.hw;
  const shY = -345, hemY = off ? -160 : -170;
  // shadow
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 90, 14, 0, 0, Math.PI*2); c.fill(); }
  // legs
  const sold = S.kind === 'sold';
  if (p.lean){ c.rotate(p.lean); }
  const legCol = S.kind === 'mau' ? S.pants : (S.kind === 'sailor' ? S.pants : S.uni);
  const step = p.walk ? Math.sin(p.walk) * 14 : 0;
  limb(c, [[-24, hemY+6], [-28+step, -14]], S.legW, legCol);
  limb(c, [[24, hemY+6], [28-step, -14]], S.legW, legCol);
  if (sold){ // puttees (GB) or jackboots (DE)
    for (const [sx, st] of [[-1, step], [1, -step]]){
      const x0 = sx*24 + (sx*4 + st)*.55, x1 = sx*28 + st;
      if (S.army === 'de') limb(c, [[x0, -78], [x1, -14]], S.legW+4, '#1C1A18');
      else { limb(c, [[x0, -80], [x1, -14]], S.legW+2, S.uniD); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3;
        for (let k = 0; k < 4; k++){ const yy = -70 + k*14, xx = x0 + (x1-x0)*((yy+80)/66); c.beginPath(); c.moveTo(xx-14, yy+5); c.lineTo(xx+14, yy-5); c.stroke(); } }
    }
  }
  for (const sx of [-1, 1]){
    c.fillStyle = S.shoes || '#141414'; c.strokeStyle = OUTLINE; c.lineWidth = 5;
    c.beginPath(); c.ellipse(sx*(34)+(sx<0?step:-step), -8, 32, 13, 0, 0, Math.PI*2); c.fill(); c.stroke();
  }
  // arms (behind torso: upper part) — compute geometry
  const arm = side => {
    const [a1, a2] = side < 0 ? armOf(p.armL || 'down') : armOf(p.armR || 'down');
    const sx = side*(sw-10), sy = shY+16;
    const ex = sx + side*Math.sin(a1)*88, ey = sy + Math.cos(a1)*88;
    const a = a1 + a2;
    const hx = ex + side*Math.sin(a)*82, hy = ey + Math.cos(a)*82;
    return {sx, sy, ex, ey, hx, hy, dir:[side*Math.sin(a), Math.cos(a)]};
  };
  const AL = arm(-1), AR = arm(1);
  const sleeve = S.kind === 'mau' ? S.jacket : (S.kind === 'sailor' ? '#F4F4F4' : S.uni);
  const fore = S.kind === 'mau' ? S.skin : (S.kind === 'sailor' ? S.skin : S.uni);
  const handC = S.kind === 'mau' ? '#FFFFFF' : S.skin;
  const armW = off ? 30 : 16;
  const drawArm = A => { limb(c, [[A.sx, A.sy], [A.ex, A.ey]], armW+ (off?0:6), sleeve); limb(c, [[A.ex, A.ey], [A.hx, A.hy]], armW, fore);
   };
  // torso
  c.fillStyle = off ? (S.kind === 'sailor' ? '#F4F4F4' : S.uni) : S.jacket;
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-sw+14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY+20);
  c.lineTo(-hw, hemY); c.lineTo(hw, hemY); c.lineTo(sw, shY+20); c.quadraticCurveTo(sw, shY, sw-14, shY); c.closePath();
  c.fill();
  if (S.kind === 'sailor'){ c.save(); c.clip(); c.fillStyle = S.stripes; for (let yy = shY+8; yy < hemY; yy += 22) c.fillRect(-sw-4, yy, sw*2+8, 9); c.restore(); }
  c.stroke();
  if (S.kind === 'mau'){
    // collar V + zip line + pin + pocket (left chest)
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-20, shY); c.lineTo(0, shY+42); c.lineTo(20, shY); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = S.jacketD; c.lineWidth = 6; ln(c, [[-30, shY+2], [-6, shY+60], [-12, hemY+20]], 6, S.jacketD); ln(c, [[30, shY+2], [6, shY+60]], 6, S.jacketD);
    c.strokeStyle = OUTLINE; c.lineWidth = 4; ln(c, [[0, shY+44], [0, hemY]], 3, OUTLINE);
    c.fillStyle = '#CFE86A'; c.lineWidth = 4; c.beginPath(); c.rect(14, shY+70, 26, 20); c.fill(); c.stroke();
    c.fillStyle = S.pin; c.beginPath(); c.arc(-26, shY+70, 13, 0, Math.PI*2); c.fill(); c.stroke();
    c.fillStyle = OUTLINE; c.font = 'bold 18px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -26, shY+71);
  } else if (S.kind === 'off'){
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-24, shY); c.lineTo(0, shY+56); c.lineTo(24, shY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(-6, shY+8); c.lineTo(6, shY+8); c.lineTo(4, shY+50); c.lineTo(0, shY+56); c.lineTo(-4, shY+50); c.closePath(); c.fill();
    ln(c, [[-24, shY], [-8, shY+90]], 4, OUTLINE); ln(c, [[24, shY], [8, shY+90]], 4, OUTLINE);
    c.fillStyle = S.uniL; c.globalAlpha = .5; c.fillRect(-hw+8, shY+30, 18, hemY-shY-40); c.globalAlpha = 1;
    for (const bx of [-20, 20]) for (const by of [shY+96, shY+136, shY+176]){ c.fillStyle = S.gold; c.beginPath(); c.arc(bx, by, 7, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke(); }
    for (const sx of [-1, 1]){ c.save(); c.translate(sx*(sw-24), shY+4); c.rotate(sx*.12); c.fillStyle = S.gold; c.lineWidth = 4; c.fillRect(-24, -8, 48, 16); c.strokeRect(-24, -8, 48, 16); c.fillStyle = '#B8860B'; c.fillRect(-24, -2, 48, 3); c.restore(); }
    if (p.medal){ c.fillStyle = '#C0392B'; c.fillRect(-48, shY+70, 22, 10); }
  } else if (sold){
    c.fillStyle = S.uniL; c.globalAlpha = .45; c.fillRect(-hw+10, shY+30, 16, hemY-shY-40); c.globalAlpha = 1;
    // collar
    c.fillStyle = S.uniD; c.lineWidth = 4; c.beginPath(); c.moveTo(-26, shY); c.quadraticCurveTo(0, shY+18, 26, shY); c.lineTo(22, shY-8); c.quadraticCurveTo(0, shY+6, -22, shY-8); c.closePath(); c.fill(); c.stroke();
    if (S.army === 'de'){ c.fillStyle = '#B0262A'; for (const sx of [-1, 1]){ c.fillRect(sx*14-5, shY-4, 10, 8); } }
    // buttons
    ln(c, [[0, shY+14], [0, hemY]], 3, 'rgba(0,0,0,.45)');
    for (const by of [shY+40, shY+80, shY+120]){ c.fillStyle = S.army === 'de' ? '#9A9A8C' : '#C8A24A'; c.beginPath(); c.arc(0, by, 6, 0, Math.PI*2); c.fill(); c.lineWidth = 2.5; c.stroke(); }
    // chest pockets (GB)
    if (S.army === 'gb') for (const sx of [-1, 1]){ c.lineWidth = 3.5; c.strokeStyle = S.uniD; c.beginPath(); c.rect(sx*36-18, shY+40, 36, 34); c.stroke(); c.beginPath(); c.moveTo(sx*36-20, shY+40); c.lineTo(sx*36+20, shY+40); c.lineTo(sx*36, shY+54); c.closePath(); c.fillStyle = S.uniL; c.fill(); c.stroke(); c.strokeStyle = OUTLINE; }
    // belt + buckle + ammo pouches
    c.fillStyle = S.belt; c.lineWidth = 4; c.beginPath(); c.rect(-hw+2, hemY-46, hw*2-4, 18); c.fill(); c.stroke();
    c.fillStyle = S.army === 'de' ? '#8C8C80' : '#C8A24A'; c.beginPath(); c.rect(-11, hemY-49, 22, 24); c.fill(); c.stroke();
    for (const sx of [-1, 1]){ c.fillStyle = S.belt; c.beginPath(); c.rect(sx*40-13, hemY-50, 26, 26); c.fill(); c.stroke(); }
  } else {
    c.fillStyle = S.stripes; c.beginPath(); c.moveTo(-30, shY); c.lineTo(0, shY+46); c.lineTo(30, shY); c.closePath(); c.fill(); c.stroke();
    ln(c, [[-22, shY+4], [0, shY+36], [22, shY+4]], 3, '#FFFFFF');
  }
  if (p.book){
    // open book held in front of chest
    const bx = 0, by = shY + 92;
    c.save(); c.translate(bx, by); c.rotate(p.bookTilt || 0);
    c.fillStyle = '#7A2E2E'; c.lineWidth = 5; c.beginPath(); c.moveTo(-92, -50); c.lineTo(92, -50); c.lineTo(96, 44); c.lineTo(-96, 44); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFFDF5';
    c.beginPath(); c.moveTo(-84, -44); c.quadraticCurveTo(-40, -56, 0, -40); c.lineTo(0, 38); c.quadraticCurveTo(-40, 28, -86, 38); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(84, -44); c.quadraticCurveTo(40, -56, 0, -40); c.lineTo(0, 38); c.quadraticCurveTo(40, 28, 86, 38); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#B9B2A2'; c.lineWidth = 3; for (let i = 0; i < 4; i++){ const yy = -24 + i*15; c.beginPath(); c.moveTo(-70, yy); c.lineTo(-14, yy-2); c.stroke(); c.beginPath(); c.moveTo(14, yy-2); c.lineTo(70, yy); c.stroke(); }
    c.restore();
  }
  if (p.rifle !== undefined){
    const A = AR, a = p.rifle; const dx = Math.cos(a), dy = Math.sin(a);
    const b0 = [A.hx - dx*110, A.hy - dy*110], b1 = [A.hx + dx*330, A.hy + dy*330];
    limb(c, [b0, [A.hx + dx*120, A.hy + dy*120]], 14, '#7A4E2A');
    limb(c, [[A.hx + dx*100, A.hy + dy*100], b1], 6, '#3A3A3A');
  }
  drawArm(AL); drawArm(AR);
  if (p.pointer){
    const A = AR, L = 260; const tx = A.hx + A.dir[0]*L, ty = A.hy + A.dir[1]*L;
    limb(c, [[A.hx - A.dir[0]*20, A.hy - A.dir[1]*20], [tx, ty]], 7, CH.mauricio.pointer);
    ln(c, [[A.hx + A.dir[0]*(L-26), A.hy + A.dir[1]*(L-26)], [tx, ty]], 9, OUTLINE);
  }
  for (const A of [AL, AR]){ c.fillStyle = handC; c.lineWidth = 5; c.strokeStyle = OUTLINE; c.beginPath(); c.arc(A.hx, A.hy, off ? 17 : 15, 0, Math.PI*2); c.fill(); c.stroke(); }
  if (p.hold) for (const [side, A] of [['L', AL], ['R', AR]]){ const it = p.hold[side]; if (it){ const sgn = side === 'L' ? -1 : 1; item(c, it, A.hx, A.hy - 8, p.flip ? -sgn : sgn, p.t || 0); } }
  if (S.kind === 'sold' && p.snow !== false){ c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(120,140,170,.8)'; c.lineWidth = 2.5;
    for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*(sw-30), shY+2); c.quadraticCurveTo(sx*(sw-8), shY-14, sx*(sw+2), shY+14); c.quadraticCurveTo(sx*(sw-18), shY+6, sx*(sw-30), shY+2); c.fill(); c.stroke(); } c.strokeStyle = OUTLINE; }
  if (S.scarf){ c.fillStyle = S.scarf; c.strokeStyle = OUTLINE; c.lineWidth = 4;
    c.beginPath(); c.ellipse(0, shY-6, 40, 16, 0, 0, Math.PI*2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(14, shY+2); c.lineTo(34, shY+70); c.lineTo(14, shY+74); c.lineTo(4, shY+6); c.closePath(); c.fill(); c.stroke(); }
  // neck
  c.fillStyle = S.skin; c.lineWidth = 5; c.beginPath(); c.rect(-13, shY-28, 26, 30); c.fill(); c.stroke();
  // head
  c.save(); c.translate(p.headX || 0, -450 + (p.headY || 0)); c.rotate(p.tilt || 0);
  head(c, S, E, p);
  c.restore();
  c.restore();
}

function head(c, S, E, p){
  const off = S.kind !== 'mau';
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  if (off){ for (const sx of [-1, 1]){ c.fillStyle = S.skin; c.beginPath(); c.ellipse(sx*86, 6, 15, 20, 0, 0, Math.PI*2); c.fill(); c.stroke(); } }
  c.fillStyle = S.skin; c.beginPath();
  if (off) c.ellipse(0, 0, 84, 92, 0, 0, Math.PI*2); else c.arc(0, 0, 90, 0, Math.PI*2);
  c.fill(); c.stroke();
  // hair
  if (S.kind === 'mau'){
    c.fillStyle = S.hair; c.beginPath();
    c.moveTo(-89, -6);
    c.bezierCurveTo(-98, -78, -44, -114, 8, -106);
    c.bezierCurveTo(52, -132, 104, -128, 122, -92);
    c.bezierCurveTo(104, -98, 90, -90, 84, -56);
    c.bezierCurveTo(72, -70, 44, -72, 24, -60);
    c.bezierCurveTo(-8, -48, -48, -54, -70, -30);
    c.bezierCurveTo(-80, -20, -85, -12, -89, -6);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = S.hairL; c.lineWidth = 7; c.beginPath(); c.moveTo(-40, -92); c.quadraticCurveTo(10, -110, 60, -110); c.stroke();
    c.strokeStyle = OUTLINE;
  } else if (S.kind === 'sailor'){
    c.fillStyle = S.hair; c.beginPath(); c.moveTo(-84, -10); c.bezierCurveTo(-86, -80, 86, -80, 84, -10); c.bezierCurveTo(60, -50, -60, -50, -84, -10); c.closePath(); c.fill(); c.stroke();
    // pilotka cap
    c.fillStyle = S.stripes; c.beginPath(); c.moveTo(-70, -56); c.lineTo(70, -56); c.lineTo(52, -96); c.quadraticCurveTo(0, -84, -52, -96); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, -72, 7, 0, Math.PI*2); c.fill();
  } else if (S.kind === 'sold'){
    c.fillStyle = S.hair; c.beginPath(); c.moveTo(-90, 0); c.bezierCurveTo(-112, -140, 112, -150, 92, 0);
    c.bezierCurveTo(82, -36, 66, -52, 48, -48); c.quadraticCurveTo(34, -30, 22, -50); c.quadraticCurveTo(4, -30, -10, -52); c.quadraticCurveTo(-28, -32, -40, -52); c.bezierCurveTo(-66, -54, -84, -36, -90, 0); c.closePath(); c.fill(); c.stroke();
    for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*84, -40); c.quadraticCurveTo(sx*92, -10, sx*82, 10); c.lineTo(sx*72, -40); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-50, -96); c.quadraticCurveTo(0, -116, 46, -100); c.stroke(); c.strokeStyle = OUTLINE;
  } else {
    c.fillStyle = S.hair; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*84, -40); c.quadraticCurveTo(sx*92, -10, sx*80, 8); c.lineTo(sx*70, -40); c.closePath(); c.fill(); }
  }
  // eyes
  const look = p.look || E.look || [0, 0];
  const wide = E.eyes === 'w';
  const er = off ? 19 : 22, pr = wide ? 7 : (off ? 9 : 10);
  const ey = off ? -6 : -8;
  for (const sx of [-1, 1]){
    const ex = sx*32;
    if (p.blink || E.eyes === 'c' || (E.eyes === 'wink' && sx < 0)){
      c.lineWidth = 6; c.beginPath(); c.arc(ex, ey+6, er*.8, Math.PI*1.15, Math.PI*1.85); c.stroke(); continue;
    }
    c.fillStyle = '#FFFFFF'; c.lineWidth = 5; c.beginPath(); c.arc(ex, ey, er + (wide ? 3 : 0), 0, Math.PI*2); c.fill(); c.stroke();
    c.fillStyle = OUTLINE; c.beginPath(); c.arc(ex + look[0]*8, ey + look[1]*8 + 2, pr, 0, Math.PI*2); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + look[0]*8 + 3, ey + look[1]*8 - 2, 2.5, 0, Math.PI*2); c.fill();
    if (E.eyes === 'h'){ c.fillStyle = S.skin; c.beginPath(); c.rect(ex-er-4, ey-er-6, er*2+8, er+2); c.fill(); c.lineWidth = 5; c.beginPath(); c.moveTo(ex-er, ey-4); c.lineTo(ex+er, ey-4); c.stroke(); }
  }
  // brows (right brow sits a bit higher)
  c.strokeStyle = off ? S.brow : OUTLINE; c.lineWidth = off ? (S.browW || 10) : 6;
  for (const sx of [-1, 1]){
    const a = sx < 0 ? E.brow[0] : E.brow[1];
    const by = ey - er - 14 + E.brow[2] + (sx > 0 ? -5 : 0);
    const bx = sx*32, d = Math.tan(a)*20;
    const yl = sx < 0 ? by - d : by + d, yr = sx < 0 ? by + d : by - d;
    c.beginPath(); c.moveTo(bx - 20, yl); c.quadraticCurveTo(bx, (yl + yr)/2 - 7, bx + 20, yr);
    c.stroke();
  }
  c.strokeStyle = OUTLINE;
  // glasses
  if (S.glasses){ c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*32, ey, er+8, 0, Math.PI*2); c.stroke(); } c.beginPath(); c.moveTo(-6, ey); c.lineTo(6, ey); c.stroke(); }
  // cheeks
  c.fillStyle = S.cheek; c.globalAlpha = .75; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*56, 30, 15, 9, 0, 0, Math.PI*2); c.fill(); } c.globalAlpha = 1;
  // nose
  if (S.nose){ c.strokeStyle = 'rgba(120,60,40,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(2, 4); c.quadraticCurveTo(-10, 26, 6, 28); c.stroke(); c.strokeStyle = OUTLINE; }
  if (S.freckles){ c.fillStyle = 'rgba(150,80,40,.55)'; for (const [fx, fy] of [[-50,18],[-40,26],[-58,28],[50,18],[40,26],[58,28]]){ c.beginPath(); c.arc(fx, fy, 2.6, 0, Math.PI*2); c.fill(); } }
  if (false){ c.beginPath(); c.moveTo(-34, 44); c.quadraticCurveTo(0, 26, 34, 44); c.quadraticCurveTo(0, 38, -34, 44); c.fill(); }
  // mouth
  const my = 50, k = p.talk || 0;
  let m = E.mouth;
  if (k > 0.05 && !['grin', 'teeth', 'shout', 'o'].includes(m)) m = 'talk';
  c.lineWidth = 5; c.strokeStyle = OUTLINE;
  const dark = '#5A1010', tongueC = '#E46A6A', tongueL = '#F59A92';
  // open mouth: dark interior, tongue resting at the bottom, optional upper teeth, outline on the lips only
  const openMouth = (pathFn, w, h, teeth, top) => {
    pathFn(); c.fillStyle = dark; c.fill();
    c.save(); pathFn(); c.clip();
    if (h > 9){
      const tw = w*.62, th = Math.min(h*.42, 16), ty = my + h*.5 + 2;
      c.fillStyle = tongueC; c.beginPath(); c.ellipse(0, ty + th*.35, tw, th, 0, Math.PI, 0); c.lineTo(tw, ty + h); c.lineTo(-tw, ty + h); c.closePath(); c.fill();
      c.strokeStyle = tongueL; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, ty - th*.45); c.lineTo(0, ty + th*.2); c.stroke();
    }
    if (teeth && h > 14){ const ty0 = top ?? (my - h*.5); c.fillStyle = '#FFFFFF'; c.fillRect(-w, ty0 - 4, w*2, Math.min(9, h*.22) + 5); }
    c.restore();
    pathFn(); c.lineWidth = 5; c.strokeStyle = OUTLINE; c.stroke();
  };
  const ell = (rx, ry, cy) => () => { c.beginPath(); c.ellipse(0, cy, rx, ry, 0, 0, Math.PI*2); };
  switch (m){
    case 'smile': c.beginPath(); c.arc(0, my-26, 30, Math.PI*.2, Math.PI*.8); c.stroke(); break;
    case 'smirk': c.beginPath(); c.moveTo(-22, my); c.quadraticCurveTo(6, my+12, 26, my-6); c.stroke(); break;
    case 'flat': c.beginPath(); c.moveTo(-20, my); c.lineTo(20, my); c.stroke(); break;
    case 'side': c.beginPath(); c.moveTo(-6, my+2); c.lineTo(24, my-4); c.stroke(); break;
    case 'frown': c.beginPath(); c.arc(0, my+20, 22, Math.PI*1.2, Math.PI*1.8); c.stroke(); break;
    case 'wavy': c.beginPath(); c.moveTo(-24, my); for (let i = 1; i <= 6; i++) c.lineTo(-24 + i*8, my + (i%2 ? -6 : 4)); c.stroke(); break;
    case 'squig': c.beginPath(); c.moveTo(-18, my+2); c.quadraticCurveTo(-6, my-8, 4, my+2); c.quadraticCurveTo(12, my+8, 20, my-2); c.stroke(); break;
    case 'o': { const r = 12 + k*5; openMouth(ell(r, r*1.3, my+4), r, r*2.6, false); break; }
    case 'no': { const h = 10 + k*12; openMouth(ell(14, h, my+4), 14, h*2, false); break; }
    case 'talk': { const h = 4 + k*15, w = 18 + k*5; openMouth(ell(w, h, my+2), w, h*2, k > .55, my+2-h); break; }
    case 'grin': { const p = () => { c.beginPath(); c.moveTo(-36, my-6); c.quadraticCurveTo(0, my-2, 36, my-6); c.quadraticCurveTo(32, my+30, 0, my+32); c.quadraticCurveTo(-32, my+30, -36, my-6); c.closePath(); };
      openMouth(p, 36, 38, true, my-6); break; }
    case 'shout': { const h = 24 + k*10; const p = () => { c.beginPath(); c.moveTo(-32, my-10); c.quadraticCurveTo(0, my-14, 32, my-10); c.quadraticCurveTo(28, my+h, 0, my+h+2); c.quadraticCurveTo(-28, my+h, -32, my-10); c.closePath(); };
      openMouth(p, 30, h+12, true, my-12); break; }
    case 'teeth': c.fillStyle = '#FFF'; c.beginPath(); c.rect(-30, my-10, 60, 26); c.fill(); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-30, my+3); c.lineTo(30, my+3); for (let i = -20; i <= 20; i += 10){ c.moveTo(i, my-10); c.lineTo(i, my+16); } c.stroke(); break;
  }
  if (S.mustache){ c.fillStyle = S.mustC || S.hair || '#1b1b1b'; c.strokeStyle = OUTLINE; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(-22, 24, -40, 40); c.quadraticCurveTo(-20, 44, 0, 38); c.quadraticCurveTo(20, 44, 40, 40); c.quadraticCurveTo(22, 24, 0, 30); c.fill(); c.stroke(); c.lineWidth = 5; }
  // sweat
  if (p.sweat){
    const tt = p.sweat;
    c.fillStyle = '#7CC8FF'; c.strokeStyle = OUTLINE; c.lineWidth = 3;
    for (const [sx, ph] of [[-1, 0], [1, .5]]){
      const k2 = ((tt*0.8 + ph) % 1); const dx = sx*(70 + k2*10), dy = -40 + k2*70;
      c.globalAlpha = 1 - k2*.6; c.beginPath(); c.moveTo(dx, dy-14); c.quadraticCurveTo(dx+9, dy+2, dx, dy+8); c.quadraticCurveTo(dx-9, dy+2, dx, dy-14); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
  }
  if (S.kind === 'sold' && !p.noHat) hat(c, S, p);
  if (S.kind === 'mau' && p.xmas) xmasHat(c, p.t || 0);
  // officer cap (drawn over the head)
  if (S.kind === 'off'){
    c.save(); c.translate(0, -16);
    c.lineWidth = 5; c.strokeStyle = OUTLINE;
    c.fillStyle = S.cap; c.beginPath(); c.moveTo(-98, -56); c.bezierCurveTo(-128, -118, -60, -146, 0, -144); c.bezierCurveTo(60, -146, 128, -118, 98, -56); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-30, -118, 40, 10, -.15, 0, Math.PI*2); c.fill();
    c.fillStyle = S.capBand || '#0B0E14'; c.beginPath(); c.rect(-88, -74, 176, 24); c.fill(); c.stroke();
    c.fillStyle = S.gold; c.beginPath(); c.ellipse(0, -90, 16, 13, 0, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke();
    if (S.badge !== 'gb'){ c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, -90, 5, 0, Math.PI*2); c.fill(); }
    c.strokeStyle = S.gold; c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*14, -82); c.quadraticCurveTo(sx*34, -86, sx*40, -100); c.stroke(); }
    c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillStyle = '#07090D'; c.beginPath(); c.moveTo(-80, -52); c.quadraticCurveTo(0, -24, 80, -52); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = S.gold; c.lineWidth = 4; c.beginPath(); c.moveTo(-82, -54); c.lineTo(82, -54); c.stroke(); c.strokeStyle = OUTLINE;
    c.restore();
  }
}
function hat(c, S, p){
  c.save(); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.lineJoin = 'round';
  if (S.hat === 'cap'){ // British 1914 soft service cap
    c.fillStyle = S.hatC; c.beginPath(); c.moveTo(-88, -66); c.bezierCurveTo(-120, -110, -70, -140, 0, -138); c.bezierCurveTo(70, -140, 122, -112, 90, -66); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(-80, -72); c.quadraticCurveTo(0, -92, 82, -72); c.lineTo(82, -66); c.lineTo(-80, -66); c.closePath(); c.fill();
    c.fillStyle = S.hatC; c.beginPath(); c.rect(-84, -78, 168, 20); c.fill(); c.stroke();
    c.fillStyle = '#4A3420'; c.beginPath(); c.moveTo(-72, -58); c.quadraticCurveTo(0, -30, 72, -58); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#C8A24A'; c.beginPath(); c.moveTo(0, -112); c.lineTo(11, -98); c.lineTo(0, -84); c.lineTo(-11, -98); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke();
  } else if (S.hat === 'pickel'){ // Pickelhaube with field cover + regiment number
    c.fillStyle = S.hatC; c.beginPath(); c.moveTo(-96, -40); c.bezierCurveTo(-104, -150, 104, -150, 96, -40); c.quadraticCurveTo(0, -66, -96, -40); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2A2420'; c.beginPath(); c.moveTo(-74, -54); c.quadraticCurveTo(0, -74, 74, -54); c.quadraticCurveTo(0, -40, -74, -54); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#9A9A8C'; c.beginPath(); c.moveTo(-14, -128); c.lineTo(14, -128); c.lineTo(10, -142); c.lineTo(-10, -142); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(-7, -142); c.lineTo(0, -192); c.lineTo(7, -142); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#B0262A'; c.font = 'bold 26px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (p && p.flip) c.scale(-1, 1); c.fillText('133', 0, -92);
  } else if (S.hat === 'mutze'){ // round field cap with red band + cockade
    c.fillStyle = S.hatC; c.beginPath(); c.moveTo(-90, -70); c.bezierCurveTo(-112, -130, 112, -130, 90, -70); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.band; c.beginPath(); c.rect(-88, -80, 176, 22); c.fill(); c.stroke();
    for (const [r, col] of [[10, '#111'], [7, '#FFF'], [4, '#C0392B']]){ c.fillStyle = col; c.beginPath(); c.arc(0, -69, r, 0, Math.PI*2); c.fill(); }
    c.fillStyle = '#111'; c.beginPath(); c.arc(0, -98, 5, 0, Math.PI*2); c.fill();
  }
  if (p && p.snow !== false){ c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(120,140,170,.9)'; c.lineWidth = 3;
    const top = S.hat === 'pickel' ? -126 : (S.hat === 'cap' ? -136 : -116), w = S.hat === 'cap' ? 70 : 56;
    c.beginPath(); c.moveTo(-w, top + 20); c.quadraticCurveTo(-w*.6, top - 10, -w*.2, top - 2); c.quadraticCurveTo(0, top - 14, w*.3, top - 4); c.quadraticCurveTo(w*.7, top - 8, w, top + 18); c.quadraticCurveTo(0, top + 10, -w, top + 20); c.fill(); c.stroke(); }
  c.restore();
}
function xmasHat(c, t){
  c.save(); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.lineJoin = 'round';
  const sw = Math.sin(t*2.2)*6;
  c.fillStyle = '#D42A2A'; c.beginPath(); c.moveTo(-84, -80); c.bezierCurveTo(-60, -170, 30, -220, 96 + sw, -186); c.bezierCurveTo(118 + sw, -150, 112, -120, 104, -96); c.bezierCurveTo(90, -140, 60, -150, 40, -138); c.lineTo(86, -82); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.moveTo(20, -150); c.bezierCurveTo(50, -185, 80, -190, 96 + sw, -186); c.bezierCurveTo(70, -170, 50, -150, 40, -130); c.closePath(); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-98, -86); c.quadraticCurveTo(0, -116, 100, -84); c.quadraticCurveTo(104, -64, 96, -58); c.quadraticCurveTo(0, -88, -96, -60); c.quadraticCurveTo(-104, -70, -98, -86); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(104 + sw, -92, 20, 0, Math.PI*2); c.fill(); c.stroke();
  c.restore();
}
function item(c, k, x, y, s, t){
  c.save(); c.translate(x, y); c.strokeStyle = OUTLINE; c.lineWidth = 4; c.lineJoin = 'round';
  if (k === 'ball'){ c.fillStyle = '#8B5A2B'; c.beginPath(); c.arc(0, -10, 32, 0, Math.PI*2); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(40,20,10,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, -18); c.quadraticCurveTo(0, -2, 30, -18); c.moveTo(-6, -42); c.quadraticCurveTo(4, -10, -4, 22); c.stroke();
    c.strokeStyle = '#F2E2C0'; c.lineWidth = 2.5; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(-6, -32 + i*8); c.lineTo(6, -32 + i*8); c.stroke(); } }
  else if (k === 'choc'){ c.rotate(-.2*s); c.fillStyle = '#5A2E1A'; c.fillRect(-34, -22, 68, 40); c.strokeRect(-34, -22, 68, 40); c.fillStyle = '#D8D8D8'; c.fillRect(-34, -22, 20, 40); c.strokeRect(-34, -22, 20, 40); c.fillStyle = '#E8C04A'; c.fillRect(-10, -8, 40, 12); }
  else if (k === 'cig'){ c.rotate(.15*s); c.fillStyle = '#C9B37A'; c.fillRect(-30, -20, 60, 36); c.strokeRect(-30, -20, 60, 36); c.fillStyle = '#7A1F1F'; c.fillRect(-30, -6, 60, 10); c.fillStyle = '#FFF'; c.fillRect(-18, -30, 6, 12); c.fillRect(-8, -30, 6, 12); }
  else if (k === 'pudding'){ c.fillStyle = '#5A2E1A'; c.beginPath(); c.arc(0, -16, 30, Math.PI, 0); c.lineTo(30, 6); c.lineTo(-30, 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFF'; c.beginPath(); c.moveTo(-24, -30); c.quadraticCurveTo(0, -52, 24, -30); c.quadraticCurveTo(10, -24, 0, -32); c.quadraticCurveTo(-10, -24, -24, -30); c.fill(); c.fillStyle = '#2E7D32'; c.beginPath(); c.ellipse(-6, -46, 10, 5, -.5, 0, Math.PI*2); c.fill(); c.fillStyle = '#C62828'; c.beginPath(); c.arc(4, -46, 4, 0, Math.PI*2); c.fill(); }
  else if (k === 'candle'){ c.fillStyle = '#F4EBD0'; c.fillRect(-7, -46, 14, 40); c.strokeRect(-7, -46, 14, 40); flame(c, 0, -50, t, 1); }
  else if (k === 'tree'){ fir(c, 0, 10, .55, t, 1); }
  else if (k === 'cap'){ c.fillStyle = '#6E6340'; c.beginPath(); c.ellipse(0, -10, 40, 18, 0, 0, Math.PI*2); c.fill(); c.stroke(); c.fillStyle = '#4A3420'; c.beginPath(); c.ellipse(s*26, 0, 22, 9, 0, 0, Math.PI*2); c.fill(); c.stroke(); }
  c.restore();
}
function flame(c, x, y, t, a){
  const f = 1 + Math.sin(t*23 + x)*.12 + Math.sin(t*37 + y)*.08;
  const g = c.createRadialGradient(x, y, 0, x, y, 60*a); g.addColorStop(0, 'rgba(255,200,90,.55)'); g.addColorStop(1, 'rgba(255,160,40,0)');
  c.fillStyle = g; c.fillRect(x-60, y-60, 120, 120);
  c.fillStyle = '#FFB020'; c.beginPath(); c.moveTo(x, y-20*f); c.quadraticCurveTo(x+9, y-4, x, y+4); c.quadraticCurveTo(x-9, y-4, x, y-20*f); c.fill();
  c.fillStyle = '#FFF4C0'; c.beginPath(); c.ellipse(x, y-2, 3, 6*f, 0, 0, Math.PI*2); c.fill();
}
// small fir tree with candles (lit = 0..1 fraction of candles lit)
function fir(c, x, y, s, t, lit){
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.lineJoin = 'round';
  c.fillStyle = '#5A3A22'; c.fillRect(-10, -30, 20, 34); c.strokeRect(-10, -30, 20, 34);
  const tiers = [[-30, 80], [-90, 64], [-145, 46]];
  for (const [ty, w] of tiers){ c.fillStyle = '#2F6B3A'; c.beginPath(); c.moveTo(-w, ty); c.lineTo(0, ty-80); c.lineTo(w, ty); c.quadraticCurveTo(0, ty+12, -w, ty); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#F4F7FA'; c.beginPath(); c.moveTo(-w*.55, ty-30); c.lineTo(0, ty-78); c.lineTo(w*.45, ty-34); c.quadraticCurveTo(0, ty-46, -w*.55, ty-30); c.fill(); }
  const cs = [[-56, -42], [52, -40], [-38, -100], [40, -102], [0, -160], [-12, -60], [20, -128]];
  cs.forEach(([cx, cy], i) => { c.fillStyle = '#F4EBD0'; c.fillRect(cx-5, cy-22, 10, 22); c.lineWidth = 3; c.strokeRect(cx-5, cy-22, 10, 22); if (i < lit*cs.length) flame(c, cx, cy-26, t, .7); });
  c.restore();
}
window.toon = toon; window.CH = CH; window.fir = fir; window.flame = flame; window.item = item;
