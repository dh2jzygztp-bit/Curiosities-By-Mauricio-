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
  // --- Samson & the Philistines (kind 'robe': tunic/dress, bare forearms, sandals) ---
  samson:   {kind:'robe', style:'samson', skin:'#D9A06E', hair:'#2A1A10', hairL:'#4A3020', cheek:'#D9826A', brow:'#2A1A10', tunic:'#9C6B3C', tunicL:'#B8854F', belt:'#5A3A1E', shoes:'#6B4423', sw:96, hw:84, legW:34, armW:34, nose:true, hem:-150, browW:12},
  delilah:  {kind:'robe', style:'delilah', skin:'#E2B48C', hair:'#1C120C', hairL:'#3A2618', cheek:'#EE8A8A', brow:'#1C120C', tunic:'#7B3FA0', tunicL:'#9A5CC0', belt:'#E8B931', veil:'#B07AD0', shoes:'#6B4423', sw:62, hw:110, legW:22, armW:22, nose:true, hem:-40, lashes:true, lips:'#C0424A'},
  soldier:  {kind:'robe', style:'soldier', skin:'#E8B88E', hair:'#3A2416', cheek:'#E08E78', brow:'#2A1A10', tunic:'#B5432F', tunicL:'#CC5A44', belt:'#B08A3A', armor:'#C9A04A', shoes:'#5A3A1E', sw:74, hw:72, legW:28, armW:28, nose:true, hem:-150},
  soldier2: {kind:'robe', style:'soldier', skin:'#D9A47A', hair:'#1C140E', cheek:'#D08068', brow:'#1C140E', tunic:'#A23A2A', tunicL:'#BA5140', belt:'#B08A3A', armor:'#BF9440', shoes:'#5A3A1E', sw:76, hw:74, legW:28, armW:28, nose:true, hem:-150, mustache:true},
  lord:     {kind:'robe', style:'lord', skin:'#E6B58C', hair:'#5A5A5A', cheek:'#DE8C78', brow:'#4A4A4A', tunic:'#1F5F7A', tunicL:'#2E7C9C', belt:'#E8B931', turban:'#E8D8B0', beard:'#6A6A6A', shoes:'#5A3A1E', sw:84, hw:104, legW:28, armW:30, nose:true, hem:-30},
  villager: {kind:'robe', style:'villager', skin:'#D9A47A', hair:'#2A1A10', cheek:'#D08068', brow:'#2A1A10', tunic:'#C9B48A', tunicL:'#DCCAA0', belt:'#7A5A34', shoes:'#6B4423', sw:70, hw:80, legW:26, armW:26, nose:true, hem:-90, scarf:'#6E8F4E'},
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

// how each expression colours the talking mouth (corner lift, width, height, roundness, teeth)
const MOUTH_BIAS = {
  smile:{w:1,h:1,c:-4,r:0}, smirk:{w:1,h:.9,c:-3,r:0}, flat:{w:1,h:.95,c:0,r:0}, side:{w:.95,h:.9,c:-1,r:0},
  frown:{w:.95,h:.9,c:5,r:0}, wavy:{w:.95,h:.95,c:3,r:0}, squig:{w:.95,h:.9,c:1,r:0},
  o:{w:.85,h:1.15,c:1,r:.3}, no:{w:.9,h:1.15,c:2,r:.2}, grin:{w:1.15,h:1.05,c:-7,r:-.1,tT:.25},
  shout:{w:1.15,h:1.3,c:2,r:-.05,tT:.3}, teeth:{w:1.1,h:.9,c:1,r:-.1,tT:.4,tB:.35},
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
  const shY = -345, hemY = S.hem ?? (off ? -160 : -170);
  const robe = S.kind === 'robe';
  // shadow
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 90, 14, 0, 0, Math.PI*2); c.fill(); }
  // legs
  const legCol = robe ? S.skin : (S.kind === 'mau' ? S.pants : (S.kind === 'sailor' ? S.pants : S.uni));
  const step = p.walk ? Math.sin(p.walk) * 14 : 0;
  limb(c, [[-24, hemY+6], [-28+step, -14]], S.legW, legCol);
  limb(c, [[24, hemY+6], [28-step, -14]], S.legW, legCol);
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
  const sleeve = robe ? S.tunic : (S.kind === 'mau' ? S.jacket : (S.kind === 'sailor' ? '#F4F4F4' : S.uni));
  const fore = robe ? S.skin : (S.kind === 'mau' ? S.skin : (S.kind === 'sailor' ? S.skin : S.uni));
  const armW = S.armW || (off ? 30 : 16);
  const drawArm = A => { limb(c, [[A.sx, A.sy], [A.ex, A.ey]], armW+ (off?0:6), sleeve); limb(c, [[A.ex, A.ey], [A.hx, A.hy]], armW, fore);
   };
  // long hair hangs behind the body
  if (S.style === 'samson' || S.style === 'delilah'){ c.save(); c.translate(p.headX || 0, -450 + (p.headY || 0)); c.rotate(p.tilt || 0); backHair(c, S, p); c.restore(); }
  // torso
  c.fillStyle = robe ? S.tunic : (off ? (S.kind === 'sailor' ? '#F4F4F4' : S.uni) : S.jacket);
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
  } else if (robe){
    // light side panel, neckline, belt
    c.save(); c.beginPath(); c.moveTo(-sw+14, shY); c.lineTo(-hw, hemY); c.lineTo(-hw+28, hemY); c.lineTo(-sw+36, shY); c.closePath(); c.fillStyle = S.tunicL; c.globalAlpha = .55; c.fill(); c.restore();
    c.fillStyle = S.skin; c.beginPath(); c.moveTo(-22, shY); c.lineTo(0, shY+38); c.lineTo(22, shY); c.closePath(); c.fill(); c.stroke();
    if (S.style === 'soldier'){
      c.fillStyle = S.armor; c.beginPath(); c.moveTo(-sw+10, shY+20); c.lineTo(sw-10, shY+20); c.lineTo(sw-16, shY+150); c.lineTo(-sw+16, shY+150); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = 3; for (let yy = shY+52; yy < shY+150; yy += 30){ c.beginPath(); c.moveTo(-sw+14, yy); c.lineTo(sw-14, yy); c.stroke(); }
      c.lineWidth = 5;
      // pleated kilt strips
      for (let xx = -hw+12; xx < hw-8; xx += 24){ c.beginPath(); c.moveTo(xx, shY+160); c.lineTo(xx, hemY-4); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.stroke(); }
      c.strokeStyle = OUTLINE; c.lineWidth = 5;
    }
    const by = S.style === 'delilah' ? shY+120 : shY+150;
    c.fillStyle = S.belt; c.beginPath(); c.rect(-(sw+ (hw-sw)*((by-shY)/(hemY-shY)))+4, by, 2*(sw+(hw-sw)*((by-shY)/(hemY-shY)))-8, 20); c.fill(); c.stroke();
    if (S.style === 'lord'){ c.fillStyle = S.belt; for (let i = -2; i <= 2; i++){ c.beginPath(); c.arc(i*14, shY+40 + Math.abs(i)*-4, 6, 0, Math.PI*2); c.fill(); c.lineWidth = 2.5; c.stroke(); } c.lineWidth = 5;
      c.strokeStyle = S.belt; c.lineWidth = 6; c.beginPath(); c.moveTo(0, shY+40); c.lineTo(0, hemY); c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5; }
    if (S.scarf){ c.fillStyle = S.scarf; c.beginPath(); c.moveTo(-sw+6, shY+4); c.quadraticCurveTo(0, shY+40, sw-6, shY+4); c.lineTo(sw-14, shY+26); c.quadraticCurveTo(0, shY+62, -sw+14, shY+26); c.closePath(); c.fill(); c.stroke(); }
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
  drawArm(AL); drawArm(AR);
  if (p.hold){ const A = p.holdL ? AL : AR; c.save(); c.translate(A.hx, A.hy); c.rotate(Math.atan2(A.dir[1], A.dir[0]) - Math.PI/2 + (p.holdRot||0)); PROPS[p.hold] && PROPS[p.hold](c); c.restore(); }
  if (p.pointer){
    const A = AR, L = 260; const tx = A.hx + A.dir[0]*L, ty = A.hy + A.dir[1]*L;
    limb(c, [[A.hx - A.dir[0]*20, A.hy - A.dir[1]*20], [tx, ty]], 7, CH.mauricio.pointer);
    ln(c, [[A.hx + A.dir[0]*(L-26), A.hy + A.dir[1]*(L-26)], [tx, ty]], 9, OUTLINE);
  }
  for (const A of [AL, AR]){ c.fillStyle = S.kind === 'mau' ? '#FFFFFF' : S.skin; c.lineWidth = 5; c.strokeStyle = OUTLINE; c.beginPath(); c.arc(A.hx, A.hy, off ? 17 : 15, 0, Math.PI*2); c.fill(); c.stroke(); }
  // neck
  c.fillStyle = S.skin; c.lineWidth = 5; c.beginPath(); c.rect(-13, shY-28, 26, 30); c.fill(); c.stroke();
  // head
  c.save(); c.translate(p.headX || 0, -450 + (p.headY || 0)); c.rotate(p.tilt || 0);
  head(c, S, E, p);
  c.restore();
  c.restore();
}

function backHair(c, S, p){
  if (S.style === 'samson'){ const L = p.hairLen ?? 1; if (L > .05){
      const len = 40 + 230*L;
      c.fillStyle = S.hair; c.beginPath(); c.moveTo(-96, -30); c.bezierCurveTo(-136, 40, -130, len*.7, -118, len); c.lineTo(118, len); c.bezierCurveTo(130, len*.7, 136, 40, 96, -30); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = S.hairL; c.lineWidth = 6; for (let i = 0; i < 7; i++){ const bx = -96 + i*32; c.beginPath(); c.moveTo(bx, 10); for (let yy = 10; yy < len - 6; yy += 18) c.lineTo(bx + ((yy/18)%2 ? 6 : -6), yy); c.stroke(); }
      c.strokeStyle = OUTLINE; c.lineWidth = 5; } }
  if (S.style === 'delilah'){ c.fillStyle = S.veil; c.beginPath(); c.moveTo(-104, -50); c.bezierCurveTo(-150, 60, -140, 200, -126, 290); c.lineTo(126, 290); c.bezierCurveTo(140, 200, 150, 60, 104, -50); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.hair; c.beginPath(); c.moveTo(-92, -10); c.bezierCurveTo(-112, 80, -104, 170, -96, 230); c.lineTo(96, 230); c.bezierCurveTo(104, 170, 112, 80, 92, -10); c.closePath(); c.fill(); c.stroke(); }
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
  } else if (S.kind === 'robe'){
    const L = S.style === 'samson' ? (p.hairLen ?? 1) : 1;
    if (S.style === 'samson' && L > .15){ const len = 30 + 190*L;
      for (const sx of [-1, 1]){ const pts = []; for (let yy = -10; yy <= len; yy += 6) pts.push([sx*(90 + yy*.08) + Math.sin(yy*.05 + (p.sway||0))*4, yy]);
        ln(c, pts, 30, OUTLINE); ln(c, pts, 21, S.hair); c.strokeStyle = S.hairL; c.lineWidth = 4; for (let yy = 6; yy < len - 8; yy += 16){ const xx = sx*(90 + yy*.08); c.beginPath(); c.moveTo(xx - 8, yy); c.lineTo(xx + 8, yy + 8); c.stroke(); }
        c.fillStyle = '#E8B931'; c.strokeStyle = OUTLINE; c.lineWidth = 3; c.beginPath(); c.rect(sx*(90 + len*.08) - 10, len - 4, 20, 10); c.fill(); c.stroke(); }
      c.lineWidth = 5; c.strokeStyle = OUTLINE; }
    if (S.style === 'delilah'){
      // full head of hair with a centre part and side bangs, veil draped over the crown
      c.fillStyle = S.hair; c.beginPath(); c.moveTo(-90, 10); c.bezierCurveTo(-104, -130, 104, -130, 90, 10);
      c.bezierCurveTo(80, -44, 44, -62, 6, -66); c.lineTo(0, -58); c.lineTo(-6, -66); c.bezierCurveTo(-44, -62, -80, -44, -90, 10); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = S.hairL; c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*10, -70); c.quadraticCurveTo(sx*60, -66, sx*80, -20); c.stroke(); }
      c.strokeStyle = OUTLINE; c.lineWidth = 5;
      c.fillStyle = S.veil; c.beginPath(); c.moveTo(-112, -20); c.bezierCurveTo(-120, -128, 120, -128, 112, -20); c.bezierCurveTo(96, -76, -96, -76, -112, -20); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S.belt; for (let i = -4; i <= 4; i++){ c.beginPath(); c.arc(i*22, -66 + Math.abs(i)*i*0 + Math.abs(i)*3.2, 5, 0, Math.PI*2); c.fill(); }
    } else if (S.style !== 'lord'){
      // fringe / crown of hair
      c.fillStyle = S.hair; c.beginPath(); c.moveTo(-90, -4); c.bezierCurveTo(-100, -128, 100, -128, 90, -4);
      if (S.style === 'samson' && L > .05){ c.bezierCurveTo(82, -40, 50, -64, 8, -68); c.lineTo(0, -60); c.lineTo(-8, -68); c.bezierCurveTo(-50, -64, -82, -40, -88, -4); }
      else c.bezierCurveTo(70, -58, -70, -58, -88, -4);
      c.closePath(); c.fill(); c.stroke();
      if (S.style === 'samson' && L <= .05){ c.fillStyle = 'rgba(42,26,16,.35)'; c.beginPath(); c.ellipse(0, -50, 70, 34, 0, 0, Math.PI*2); c.fill(); }
    }
    if (S.style === 'soldier'){
      // Philistine feathered crown
      c.fillStyle = '#E9DFC6'; for (let i = -5; i <= 5; i++){ c.save(); c.translate(i*15, -70); c.rotate(i*.06); c.beginPath(); c.ellipse(0, -34, 8, 34, 0, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke(); c.restore(); }
      c.fillStyle = S.armor; c.beginPath(); c.rect(-90, -78, 180, 22); c.fill(); c.lineWidth = 4; c.stroke();
      c.fillStyle = '#B5432F'; for (let i = -3; i <= 3; i++){ c.beginPath(); c.arc(i*24, -67, 5, 0, Math.PI*2); c.fill(); }
    }
    if (S.style === 'lord'){
      c.fillStyle = S.turban; c.beginPath(); c.moveTo(-94, -24); c.bezierCurveTo(-112, -120, 112, -120, 94, -24); c.quadraticCurveTo(0, -48, -94, -24); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = 3; for (const yy of [-50, -74]){ c.beginPath(); c.moveTo(-88, yy+8); c.quadraticCurveTo(0, yy-12, 88, yy+8); c.stroke(); }
      c.fillStyle = S.belt; c.beginPath(); c.arc(0, -66, 10, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke(); c.lineWidth = 5;
    }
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
  if (S.lashes && !p.blink){ c.lineWidth = 4; for (const sx of [-1, 1]){ const ex = sx*32; for (const a of [-.5, 0, .5]){ const ang = -Math.PI/2 + a + sx*.35; c.beginPath(); c.moveTo(ex + Math.cos(ang)*er, ey + Math.sin(ang)*er); c.lineTo(ex + Math.cos(ang)*(er+9), ey + Math.sin(ang)*(er+9)); c.stroke(); } } }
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
  if (p.blind){ c.fillStyle = '#5B4A3A'; c.beginPath(); c.moveTo(-100, ey-26); c.quadraticCurveTo(0, ey-34, 100, ey-26); c.lineTo(100, ey+20); c.quadraticCurveTo(0, ey+12, -100, ey+20); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-96, ey-4); c.quadraticCurveTo(0, ey-12, 96, ey-4); c.stroke(); c.lineWidth = 5; }
  // cheeks
  c.fillStyle = S.cheek; c.globalAlpha = .75; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*56, 30, 15, 9, 0, 0, Math.PI*2); c.fill(); } c.globalAlpha = 1;
  // nose
  if (S.nose){ c.strokeStyle = 'rgba(120,60,40,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(2, 4); c.quadraticCurveTo(-10, 26, 6, 28); c.stroke(); c.strokeStyle = OUTLINE; }
  if (S.beard){ c.fillStyle = S.beard; c.beginPath(); c.moveTo(-74, 18); c.quadraticCurveTo(-80, 110, 0, 128); c.quadraticCurveTo(80, 110, 74, 18); c.quadraticCurveTo(40, 40, 0, 34); c.quadraticCurveTo(-40, 40, -74, 18); c.closePath(); c.fill(); c.stroke(); c.fillStyle = S.skin; c.beginPath(); c.ellipse(0, 52, 30, 18, 0, 0, Math.PI*2); c.fill(); }
  if (S.mustache){ c.fillStyle = '#1b1b1b'; c.beginPath(); c.moveTo(-34, 44); c.quadraticCurveTo(0, 26, 34, 44); c.quadraticCurveTo(0, 38, -34, 44); c.fill(); }
  // mouth
  const my = 50, k = p.talk || (p.mouth ? Math.min(1, p.mouth[1]/26) : 0);
  let m = E.mouth;
  if (k > 0.05 && !['grin', 'teeth', 'shout', 'o'].includes(m)) m = 'talk';
  c.lineWidth = 5; c.strokeStyle = OUTLINE;
  const dark = '#5A1010', tongueC = '#E46A6A', tongueL = '#F59A92';
  if (S.lips) c.strokeStyle = S.lips;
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
  // ---- viseme lip sync: parametric lips [w,h,c,r,tT,tB] (from tools/lipsync.py) tinted by the expression ----
  let V = p.mouth;
  if (!V && k > 0.05 && !['grin', 'teeth', 'shout', 'o'].includes(E.mouth)) V = [18 + k*5, k*28, 0, .7, k > .55 ? .25 : 0, 0];
  if (V && V[1] > 1.6){
    const b = MOUTH_BIAS[E.mouth] || MOUTH_BIAS.smile;
    const w = V[0]*b.w, h = V[1]*b.h, cy = my + 2, cc = V[2] + b.c, r = Math.max(.4, Math.min(1.1, V[3] + b.r));
    const top = cy - h*.42, bot = cy + h*.58, av = .55*r, ah = .55 + (1 - r)*.4;
    const path = () => { c.beginPath(); c.moveTo(-w, cy + cc);
      c.bezierCurveTo(-w, cy + cc - av*(cy + cc - top), -ah*w, top, 0, top);
      c.bezierCurveTo(ah*w, top, w, cy + cc - av*(cy + cc - top), w, cy + cc);
      c.bezierCurveTo(w, cy + cc + av*(bot - cy - cc), ah*w, bot, 0, bot);
      c.bezierCurveTo(-ah*w, bot, -w, cy + cc + av*(bot - cy - cc), -w, cy + cc); c.closePath(); };
    path(); c.fillStyle = dark; c.fill();
    c.save(); path(); c.clip();
    if (h > 10){ const tw = w*.6, th = Math.min(h*.38, 14); c.fillStyle = tongueC; c.beginPath(); c.ellipse(0, bot - th*.2, tw, th, 0, Math.PI, 0); c.lineTo(tw, bot + 4); c.lineTo(-tw, bot + 4); c.closePath(); c.fill(); }
    const tT = Math.max(V[4], b.tT || 0), tB = Math.max(V[5], b.tB || 0);
    c.fillStyle = '#FFFFFF';
    if (tT > 0.02) c.fillRect(-w, top - 2, w*2, h*tT + 2);
    if (tB > 0.02) c.fillRect(-w, bot - h*tB, w*2, h*tB + 2);
    c.restore();
    path(); c.lineWidth = 5; c.strokeStyle = OUTLINE; c.stroke();
    // corner dimples make the lips read as soft, not a hole
    if (b.c < 0){ c.lineWidth = 3; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*(w - 1), cy + cc - 1); c.lineTo(sx*(w + 3), cy + cc - 4); c.stroke(); } }
    m = null;
  } else if (V && p.mouth && V[1] <= 1.6 && V[0] < 18.5){
    // pressed lips (M/B/P)
    c.lineWidth = 6; c.beginPath(); c.moveTo(-V[0], my + 1); c.quadraticCurveTo(0, my + 4, V[0], my + 1); c.stroke(); m = null;
  }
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
  // sweat
  if (p.sweat){
    const tt = p.sweat;
    c.fillStyle = '#7CC8FF'; c.strokeStyle = OUTLINE; c.lineWidth = 3;
    for (const [sx, ph] of [[-1, 0], [1, .5]]){
      const k2 = ((tt*0.8 + ph) % 1); const dx = sx*(70 + k2*10), dy = -40 + k2*70;
      c.globalAlpha = 1 - k2*.6; c.beginPath(); c.moveTo(dx, dy-14); c.quadraticCurveTo(dx+9, dy+2, dx, dy+8); c.quadraticCurveTo(dx-9, dy+2, dx, dy-14); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
  }
  // officer cap (drawn over the head)
  if (S.kind === 'off'){
    c.save(); c.translate(0, -16);
    c.lineWidth = 5; c.strokeStyle = OUTLINE;
    c.fillStyle = S.cap; c.beginPath(); c.moveTo(-98, -56); c.bezierCurveTo(-128, -118, -60, -146, 0, -144); c.bezierCurveTo(60, -146, 128, -118, 98, -56); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-30, -118, 40, 10, -.15, 0, Math.PI*2); c.fill();
    c.fillStyle = '#0B0E14'; c.beginPath(); c.rect(-88, -74, 176, 24); c.fill(); c.stroke();
    c.fillStyle = S.gold; c.beginPath(); c.ellipse(0, -90, 16, 13, 0, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke();
    c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, -90, 5, 0, Math.PI*2); c.fill();
    c.strokeStyle = S.gold; c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*14, -82); c.quadraticCurveTo(sx*34, -86, sx*40, -100); c.stroke(); }
    c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillStyle = '#07090D'; c.beginPath(); c.moveTo(-80, -52); c.quadraticCurveTo(0, -24, 80, -52); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = S.gold; c.lineWidth = 4; c.beginPath(); c.moveTo(-82, -54); c.lineTo(82, -54); c.stroke(); c.strokeStyle = OUTLINE;
    c.restore();
  }
}
// lip-sync lookup: mouthAt(t) -> [w,h,c,r,tT,tB] interpolated between analysis frames (null if no data)
function mouthAt(t, M = window.VOICE_MOUTH){
  if (!M || !M.f.length) return null;
  const x = t*M.fps, i = Math.floor(x), f = x - i, A = M.f[Math.max(0, Math.min(M.f.length-1, i))], B = M.f[Math.max(0, Math.min(M.f.length-1, i+1))];
  return A.map((v, j) => v + (B[j] - v)*f);
}
// natural blinking: irregular gaps (2.2–5.5 s), 4-frame blink, occasional double blink
function blinkAt(t, seed = 1){
  let s = 0, n = seed*7919;
  const rnd = () => { n = (n*16807) % 2147483647; return n/2147483647; };
  while (s < t + 1){ const gap = 2.2 + rnd()*3.3; s += gap; if (t >= s && t < s + .13) return true; if (rnd() < .2 && t >= s + .3 && t < s + .43) return true; }
  return false;
}
// ---- props held in the hand (drawn in hand space: +y = along the forearm) ----
const PROPS = {
  jaw(c){ c.lineWidth = 5; c.strokeStyle = OUTLINE; c.fillStyle = '#F1E6CC';
    c.beginPath(); c.moveTo(-10, -20); c.quadraticCurveTo(-30, 60, -16, 150); c.quadraticCurveTo(10, 170, 40, 150); c.quadraticCurveTo(22, 140, 14, 120); c.quadraticCurveTo(6, 60, 14, -20); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 5; i++){ c.beginPath(); c.rect(12 + i*0, 20 + i*22, 14, 12); c.fill(); c.lineWidth = 3; c.stroke(); } },
  bag(c){ c.lineWidth = 5; c.strokeStyle = OUTLINE; c.fillStyle = '#A9A9B8'; c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-56, 60, -40, 100); c.quadraticCurveTo(0, 124, 40, 100); c.quadraticCurveTo(56, 60, 10, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7A5A34'; c.fillRect(-14, 4, 28, 10); c.fillStyle = '#E8E8F0'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.fillText('$', 0, 82); },
  spear(c){ limb(c, [[0, -160], [0, 240]], 9, '#8A5A2E'); c.fillStyle = '#C9A04A'; c.beginPath(); c.moveTo(-14, -160); c.lineTo(0, -214); c.lineTo(14, -160); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke(); },
  scissors(c){ c.lineWidth = 5; c.strokeStyle = OUTLINE; c.fillStyle = '#CFD6DE'; for (const s of [-1, 1]){ c.save(); c.rotate(s*.18); c.beginPath(); c.moveTo(-6, 10); c.lineTo(0, 120); c.lineTo(8, 10); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#C0392B'; for (const s of [-1, 1]){ c.beginPath(); c.arc(s*14, -8, 13, 0, Math.PI*2); c.fill(); c.stroke(); } },
  lamp(c){ c.lineWidth = 5; c.strokeStyle = OUTLINE; c.fillStyle = '#B06A2E'; c.beginPath(); c.ellipse(0, 30, 34, 18, 0, 0, Math.PI*2); c.fill(); c.stroke(); c.fillStyle = '#FFD45A'; c.beginPath(); c.moveTo(26, 20); c.quadraticCurveTo(40, -10, 34, -24); c.quadraticCurveTo(24, 0, 20, 20); c.fill(); },
};
// ---- cartoon lion (side view), feet at (0,0); leap 0..1 lifts and stretches it ----
function lion(c, x, y, s, p = {}){
  const k = p.leap || 0;
  c.save(); c.translate(x, y - k*160); c.scale(s*(p.flip ? -1 : 1), s); c.rotate(-k*.35);
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OUTLINE; c.lineWidth = 5;
  const body = '#E0A040', dark = '#B9762A', mane = '#8A4A1E';
  // tail
  ln(c, [[-150, -140], [-210, -170 - Math.sin(p.t*4||0)*20], [-230, -210]], 18, OUTLINE); ln(c, [[-150, -140], [-210, -170 - Math.sin(p.t*4||0)*20], [-230, -210]], 9, body);
  c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillStyle = mane; c.beginPath(); c.arc(-232, -214, 16, 0, Math.PI*2); c.fill(); c.stroke();
  // legs
  const legs = [[-110, k*40], [-60, -k*30], [70, -k*60], [120, k*50]];
  for (const [lx, sw] of legs){ limb(c, [[lx, -110], [lx + sw, -18]], 30, lx < 0 ? dark : body); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillStyle = body; c.beginPath(); c.ellipse(lx + sw + 8, -12, 24, 13, 0, 0, Math.PI*2); c.fill(); c.stroke(); }
  // body
  c.fillStyle = body; c.beginPath(); c.ellipse(0, -150, 165, 72, 0, 0, Math.PI*2); c.fill(); c.stroke();
  c.fillStyle = '#F2C77A'; c.beginPath(); c.ellipse(10, -118, 110, 26, 0, 0, Math.PI*2); c.fill();
  // mane + head
  c.save(); c.translate(150, -210); c.rotate(p.headRot || 0);
  c.fillStyle = mane; c.beginPath(); for (let i = 0; i < 18; i++){ const a = i/18*Math.PI*2, r = i%2 ? 98 : 118; i ? c.lineTo(Math.cos(a)*r, Math.sin(a)*r) : c.moveTo(Math.cos(a)*r, Math.sin(a)*r); } c.closePath(); c.fill(); c.stroke();
  c.fillStyle = body; c.beginPath(); c.ellipse(10, 0, 72, 66, 0, 0, Math.PI*2); c.fill(); c.stroke();
  for (const sx of [-1, 1]){ c.fillStyle = body; c.beginPath(); c.arc(sx*44, -56, 18, 0, Math.PI*2); c.fill(); c.stroke(); }
  c.fillStyle = '#FFF'; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*26 + 14, -12, 17, 0, Math.PI*2); c.fill(); c.stroke(); c.fillStyle = OUTLINE; c.beginPath(); c.arc(sx*26 + 18, -10, 6, 0, Math.PI*2); c.fill(); c.fillStyle = '#FFF'; }
  c.lineWidth = 7; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*26 + 2, -34 - (p.angry ? 0 : 4)); c.lineTo(sx*26 + 26, -30 + (p.angry ? 8 : 0)*sx*-1 + (p.angry ? 4 : 0)); c.stroke(); } c.lineWidth = 5;
  c.fillStyle = '#F6DDB0'; c.beginPath(); c.ellipse(30, 26, 40, 30, 0, 0, Math.PI*2); c.fill(); c.stroke();
  c.fillStyle = '#4A2A1A'; c.beginPath(); c.moveTo(18, 8); c.lineTo(46, 8); c.lineTo(32, 22); c.closePath(); c.fill();
  const roar = p.roar || 0;
  if (roar > .05){ c.fillStyle = '#5A1010'; c.beginPath(); c.ellipse(32, 44, 22, 6 + roar*18, 0, 0, Math.PI*2); c.fill(); c.stroke(); c.fillStyle = '#FFF'; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(32 + sx*14, 34); c.lineTo(32 + sx*10, 44); c.lineTo(32 + sx*6, 34); c.fill(); } }
  else { c.beginPath(); c.moveTo(16, 40); c.quadraticCurveTo(32, 50, 48, 40); c.stroke(); }
  c.restore();
  c.restore();
}
window.lion = lion; window.PROPS = PROPS;
window.toon = toon; window.CH = CH; window.mouthAt = mouthAt; window.blinkAt = blinkAt;
