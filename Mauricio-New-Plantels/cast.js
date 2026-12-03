'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — guest cast (from the Arkhipov short)
//  Full-body characters drawn in the same style as Mauricio:
//  arkhipov, captain, politruk, sailor, sailor2.
//  Mauricio himself is NOT here: CAST.toon(c, 'mauricio', ...) draws the new Mauricio (MAU.mauFull).
//    CAST.toon(c, who, x, feetY, scale, {expr, talk, armL, armR, flip, blink, tilt, sweat, medal})
//  Add a new guest by adding an entry to CH (kind 'off' = officer, 'sailor', 'robe' = ancient robes).
//  Robe characters (Babylon): belshazzar, nabonidus, daniel, noble1-3, lady1-2, magus1-2, persian1-2, explorer.
//    extra pose options: hold:'cup'|'spear'|'torch'|'scroll'|'cylinder'|'shovel' (holdL for the left hand), armsFront (arms over the head),
//    knock (knees knocking), walk, lean.
//  expr: neutral happy talk wow think blown nope haha uhoh ohno trust huh determined angry sad relief no calm horror
//  arms: down relax hips book point pointHi fwd wipe fist up wave chin
// =====================================================================
(function(){

// ============================================================
//  Toon characters — "Curiosities By Mauricio" explainer style
//  Black outline on everything, head ≈ 1/3 of height.
//  toon(c, spec, x, feetY, scale, pose)
// ============================================================
const OUTLINE = '#111111';
const CH = {
  arkhipov: {kind:'off', skin:'#F2C4A0', hair:'#4A3222', cheek:'#EE9B86', brow:'#2E1F14', uni:'#1E2A46', uniL:'#2C3C62', gold:'#E8B931', cap:'#1A1F2C', sw:76, hw:70, legW:30, nose:true},
  captain:  {kind:'off', skin:'#EDB48E', hair:'#222222', cheek:'#E58C78', brow:'#141414', uni:'#1E2A46', uniL:'#2C3C62', gold:'#E8B931', cap:'#1A1F2C', sw:82, hw:76, legW:32, nose:true, mustache:true, browW:13},
  politruk: {kind:'off', skin:'#F3CDB0', hair:'#7A5634', cheek:'#EE9B86', brow:'#5A3E24', uni:'#1E2A46', uniL:'#2C3C62', gold:'#E8B931', cap:'#1A1F2C', sw:76, hw:72, legW:30, nose:true, glasses:true},
  sailor:   {kind:'sailor', skin:'#F0C29C', hair:'#3A2A1C', cheek:'#EE9B86', brow:'#2E1F14', stripes:'#22307A', pants:'#2C3550', sw:66, hw:62, legW:26, nose:true},
  sailor2:  {kind:'sailor', skin:'#E2A97E', hair:'#1C1410', cheek:'#D98870', brow:'#1C1410', stripes:'#22307A', pants:'#2C3550', sw:70, hw:66, legW:26, nose:true},
  // --- Babylon, 539 BC (kind 'robe': long fringed robes, sashes, beards, hats) ---
  belshazzar:{kind:'robe', skin:'#E9B98F', cheek:'#E08E78', brow:'#1C130E', browW:12, hair:'#1C130E', hairStyle:'curls', beard:'#1C130E', beardL:'#3E2C20', beardStyle:'long', mustache2:true,
    robe:'#6B2D90', robeL:'#8C4DB5', robeD:'#4B1D66', trim:'#F2C14E', sash:'#F2C14E', shawl:'#B3262E', shawlD:'#8A1C22', pattern:'rosette', patternCol:'rgba(255,214,90,.42)',
    hat:'crown', hatCol:'#FFC93C', necklace:true, earring:true, sw:80, hw:120, hem:-74, legW:24, armW:30, shoes:'#8A5A2B', nose:true},
  nabonidus:{kind:'robe', skin:'#DFAE84', cheek:'#D98870', brow:'#C9C9C9', browW:13, browOutline:true, hair:'#A8A8A8', hairStyle:'curls', beard:'#B5B5B5', beardL:'#8E8E8E', beardStyle:'long', mustache2:true, old:true,
    robe:'#8E2424', robeL:'#B03A3A', robeD:'#661818', trim:'#F2C14E', sash:'#F2C14E', pattern:'rosette', patternCol:'rgba(255,214,90,.35)',
    hat:'tiara', hatCol:'#F3E9CF', hatCol2:'#E8B931', necklace:true, sw:82, hw:122, hem:-70, legW:24, armW:30, shoes:'#8A5A2B', nose:true},
  daniel:   {kind:'robe', skin:'#D9A47A', cheek:'#D08068', brow:'#F4F4F4', browW:14, browOutline:true, hair:'#F2F2F2', hairStyle:'sides', beard:'#F7F7F7', beardL:'#D6D6D6', beardStyle:'full', old:true,
    robe:'#2F5E7A', robeL:'#3F7A9C', robeD:'#224760', trim:'#D9C28A', sash:'#8A5A2B', mantle:'#EFE3C8', mantleD:'#D8C7A2', mantleStripe:'#3A6EA5',
    hat:'mantle', sw:76, hw:112, hem:-44, legW:22, armW:28, shoes:'#7A4E2A', nose:true, noEars:true},
  noble1:   {kind:'robe', skin:'#D9A47A', cheek:'#D08068', brow:'#1C140E', browW:11, hair:'#1C140E', hairStyle:'curls', beard:'#1C140E', beardL:'#3A2A1E', beardStyle:'long', mustache2:true,
    robe:'#1F7A6B', robeL:'#2E9A88', robeD:'#155A4F', trim:'#F2C14E', sash:'#B3262E', pattern:'dots', patternCol:'rgba(255,255,255,.22)', hat:'cone', hatCol:'#C2410C', hatCol2:'#F2C14E', sw:74, hw:108, hem:-70, legW:22, armW:28, shoes:'#7A4E2A', nose:true},
  noble2:   {kind:'robe', skin:'#E8B88E', cheek:'#E08E78', brow:'#4A2E1C', browW:11, hair:'#4A2E1C', hairStyle:'curls', beard:'#4A2E1C', beardL:'#6B4A30', beardStyle:'short', mustache2:true,
    robe:'#C2410C', robeL:'#E0601F', robeD:'#94300A', trim:'#F2C14E', sash:'#1F4E79', hat:'cone', hatCol:'#1F4E79', hatCol2:'#F2C14E', sw:76, hw:110, hem:-70, legW:22, armW:28, shoes:'#7A4E2A', nose:true},
  noble3:   {kind:'robe', skin:'#CF9A6E', cheek:'#C97E66', brow:'#5A5A5A', browW:12, hair:'#6A6A6A', hairStyle:'curls', beard:'#7A7A7A', beardL:'#9A9A9A', beardStyle:'long', mustache2:true, old:true,
    robe:'#2B6A2E', robeL:'#3C8A40', robeD:'#1E4C21', trim:'#E8D8B0', sash:'#E8B931', hat:'turban', hatCol:'#E8D8B0', hatCol2:'#C9A96E', sw:78, hw:114, hem:-66, legW:22, armW:28, shoes:'#7A4E2A', nose:true},
  lady1:    {kind:'robe', female:true, skin:'#E2B48C', cheek:'#EE8A8A', brow:'#1C120C', browW:8, hair:'#1C120C', lashes:true, lips:'#B5364A', earring:true,
    robe:'#B83280', robeL:'#D6559F', robeD:'#8C2161', trim:'#F2C14E', sash:'#F2C14E', veil:'#F2C14E', veilD:'#D9A632', hat:'veil', necklace:true, sw:60, hw:110, hem:-34, legW:18, armW:22, shoes:'#7A4E2A', nose:true, noEars:true},
  lady2:    {kind:'robe', female:true, skin:'#D9A47A', cheek:'#E08A80', brow:'#3A2618', browW:8, hair:'#3A2618', lashes:true, lips:'#A8323E', earring:true,
    robe:'#2563EB', robeL:'#4B83F2', robeD:'#1A47B0', trim:'#F2C14E', sash:'#F2C14E', veil:'#F8F9FA', veilD:'#DDE2E8', hat:'veil', sw:60, hw:108, hem:-34, legW:18, armW:22, shoes:'#7A4E2A', nose:true, noEars:true},
  magus1:   {kind:'robe', skin:'#DDA97C', cheek:'#D08068', brow:'#EDEDED', browW:13, browOutline:true, hair:'#DADADA', hairStyle:'curls', beard:'#ECECEC', beardL:'#C8C8C8', beardStyle:'long', mustache2:true, old:true,
    robe:'#1E2A6B', robeL:'#2D3E93', robeD:'#141C4A', trim:'#F2C14E', sash:'#F2C14E', pattern:'stars', patternCol:'#F2C14E', hat:'wizard', hatCol:'#1E2A6B', hatCol2:'#F2C14E', sw:72, hw:112, hem:-44, legW:22, armW:28, shoes:'#7A4E2A', nose:true},
  magus2:   {kind:'robe', skin:'#C98E62', cheek:'#C27A62', brow:'#2A2A2A', browW:12, hair:'#2A2A2A', hairStyle:'curls', beard:'#3A3A3A', beardL:'#5A5A5A', beardStyle:'long', mustache2:true,
    robe:'#5B2C83', robeL:'#7442A3', robeD:'#3F1E5C', trim:'#7CE0C3', sash:'#7CE0C3', pattern:'stars', patternCol:'#7CE0C3', hat:'wizard', hatCol:'#5B2C83', hatCol2:'#7CE0C3', sw:72, hw:110, hem:-44, legW:22, armW:28, shoes:'#7A4E2A', nose:true},
  persian1: {kind:'robe', skin:'#D9A47A', cheek:'#D08068', brow:'#1C140E', browW:12, hair:'#1C140E', beard:'#1C140E', beardL:'#3A2A1E', beardStyle:'short', mustache2:true,
    robe:'#D4A017', robeL:'#E8B931', robeD:'#A67C10', trim:'#7A1F1F', sash:'#7A1F1F', pattern:'dots', patternCol:'rgba(122,31,31,.5)', pants:'#7A1F1F', hat:'persian', hatCol:'#E9DFC6', hatCol2:'#7A1F1F', sw:74, hw:84, hem:-150, legW:26, armW:28, shoes:'#3B2A1A', nose:true, noEars:true, noFringe:true},
  persian2: {kind:'robe', skin:'#C98E62', cheek:'#C27A62', brow:'#2A1A10', browW:12, hair:'#2A1A10', beard:'#2A1A10', beardL:'#4A3020', beardStyle:'short', mustache2:true,
    robe:'#2F6B4F', robeL:'#3E8A66', robeD:'#214C38', trim:'#E8B931', sash:'#E8B931', pattern:'dots', patternCol:'rgba(232,185,49,.45)', pants:'#E8B931', hat:'persian', hatCol:'#E9DFC6', hatCol2:'#2F6B4F', sw:76, hw:86, hem:-150, legW:26, armW:28, shoes:'#3B2A1A', nose:true, noEars:true, noFringe:true},
  explorer: {kind:'robe', skin:'#F2C4A0', cheek:'#EE9B86', brow:'#6B4423', browW:11, hair:'#6B4423', hairStyle:'short', beard:'#6B4423', beardStyle:'sideburns', mustache2:true,
    robe:'#C8B07A', robeL:'#DCC690', robeD:'#A8915E', trim:'#8A6A3A', sash:'#5A3A1E', pants:'#EDE6D3', hat:'pith', hatCol:'#EFE6CF', hatCol2:'#8A6A3A', sw:72, hw:70, hem:-172, legW:26, armW:26, shoes:'#3B2A1A', nose:true, noFringe:true, centerTrim:false, jacket:true},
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
  scared:    {brow:[-.42,-.42,-14], eyes:'w', mouth:'wavy'},
  terror:    {brow:[-.5,-.5,-16], eyes:'w', mouth:'shout'},
  proud:     {brow:[.12,.12,-2], eyes:'h', mouth:'smirk'},
  merry:     {brow:[-.12,-.12,-8], eyes:'c', mouth:'grin'},
  wise:      {brow:[-.08,-.08,-2], eyes:'h', mouth:'smile'},
  stern:     {brow:[.3,.3,4], eyes:'n', mouth:'flat'},
  horror:    {brow:[-.55,-.55,-20], eyes:'w', mouth:'o'},
};

function ln(c, pts, w, col){ c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.lineWidth=w; c.strokeStyle=col; c.lineCap='round'; c.lineJoin='round'; c.stroke(); }
function limb(c, pts, w, col){ ln(c, pts, w+10, OUTLINE); ln(c, pts, w, col); }

const CH_ARM = a => ({book:'fwd', wipe:'chin'})[a] || a;
function toon(c, sp, x, y, s, p = {}){
  if (sp === 'mauricio') return MAU.mauFull(c, x, y, s, Object.assign({}, p, {armL:CH_ARM(p.armL), armR:CH_ARM(p.armR)}));
  const S = typeof sp === 'string' ? CH[sp] : sp;
  if (S.kind === 'robe') return robeToon(c, S, x, y, s, p);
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
  const legCol = S.kind === 'mau' ? S.pants : (S.kind === 'sailor' ? S.pants : S.uni);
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
  const sleeve = S.kind === 'mau' ? S.jacket : (S.kind === 'sailor' ? '#F4F4F4' : S.uni);
  const fore = S.kind === 'mau' ? S.skin : (S.kind === 'sailor' ? S.skin : S.uni);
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
  if (p.pointer){
    const A = AR, L = 260; const tx = A.hx + A.dir[0]*L, ty = A.hy + A.dir[1]*L;
    limb(c, [[A.hx - A.dir[0]*20, A.hy - A.dir[1]*20], [tx, ty]], 7, '#C68B4E');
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

function head(c, S, E, p){
  const off = S.kind !== 'mau';
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  if (S.kind === 'robe') robeBackHead(c, S, p);
  if (off && !S.noEars){ for (const sx of [-1, 1]){ c.fillStyle = S.skin; c.beginPath(); c.ellipse(sx*86, 6, 15, 20, 0, 0, Math.PI*2); c.fill(); c.stroke(); } }
  c.fillStyle = S.skin; c.beginPath();
  if (off) c.ellipse(0, 0, 84, 92, 0, 0, Math.PI*2); else c.arc(0, 0, 90, 0, Math.PI*2);
  c.fill(); c.stroke();
  if (S.kind === 'robe') robeFrontHair(c, S);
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
  // lashes (ladies)
  if (S.lashes && !p.blink && E.eyes !== 'c'){ c.lineWidth = 4; c.strokeStyle = OUTLINE; for (const sx of [-1, 1]){ const ex = sx*32; for (const a of [-.5, 0, .5]){ const ang = -Math.PI/2 + a + sx*.35; c.beginPath(); c.moveTo(ex + Math.cos(ang)*er, ey + Math.sin(ang)*er); c.lineTo(ex + Math.cos(ang)*(er + 9), ey + Math.sin(ang)*(er + 9)); c.stroke(); } } }
  // brows (right brow sits a bit higher)
  for (const pass of (S.browOutline ? [0, 1] : [1])){
  c.strokeStyle = pass ? (off ? S.brow : OUTLINE) : OUTLINE; c.lineWidth = (off ? (S.browW || 10) : 6) + (pass ? 0 : 7);
  for (const sx of [-1, 1]){
    const a = sx < 0 ? E.brow[0] : E.brow[1];
    const by = ey - er - 14 + E.brow[2] + (sx > 0 ? -5 : 0);
    const bx = sx*32, d = Math.tan(a)*20;
    const yl = sx < 0 ? by - d : by + d, yr = sx < 0 ? by + d : by - d;
    c.beginPath(); c.moveTo(bx - 20, yl); c.quadraticCurveTo(bx, (yl + yr)/2 - 7, bx + 20, yr);
    c.stroke();
  }
  }
  c.strokeStyle = OUTLINE;
  // glasses
  if (S.glasses){ c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*32, ey, er+8, 0, Math.PI*2); c.stroke(); } c.beginPath(); c.moveTo(-6, ey); c.lineTo(6, ey); c.stroke(); }
  // cheeks
  c.fillStyle = S.cheek; c.globalAlpha = .75; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*56, 30, 15, 9, 0, 0, Math.PI*2); c.fill(); } c.globalAlpha = 1;
  // nose
  if (S.nose){ c.strokeStyle = 'rgba(120,60,40,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(2, 4); c.quadraticCurveTo(-10, 26, 6, 28); c.stroke(); c.strokeStyle = OUTLINE; }
  if (S.mustache){ c.fillStyle = '#1b1b1b'; c.beginPath(); c.moveTo(-34, 44); c.quadraticCurveTo(0, 26, 34, 44); c.quadraticCurveTo(0, 38, -34, 44); c.fill(); }
  if (S.kind === 'robe') robeBeard(c, S, p);
  // mouth
  const my = 50, k = p.talk || 0;
  if (S.lips) c.strokeStyle = S.lips;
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
    pathFn(); c.lineWidth = 5; c.strokeStyle = S.lips || OUTLINE; c.stroke();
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
  // sweat
  if (p.sweat){
    const tt = p.sweat;
    c.fillStyle = '#7CC8FF'; c.strokeStyle = OUTLINE; c.lineWidth = 3;
    for (const [sx, ph] of [[-1, 0], [1, .5]]){
      const k2 = ((tt*0.8 + ph) % 1); const dx = sx*(70 + k2*10), dy = -40 + k2*70;
      c.globalAlpha = 1 - k2*.6; c.beginPath(); c.moveTo(dx, dy-14); c.quadraticCurveTo(dx+9, dy+2, dx, dy+8); c.quadraticCurveTo(dx-9, dy+2, dx, dy-14); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
  }
  if (S.kind === 'robe') robeHat(c, S, p);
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
// ---------------------------------------------------------------- robe characters (Babylon)
function robeToon(c, S, x, y, s, p){
  const E = EXPR[p.expr || 'neutral'] || EXPR.neutral;
  const t = p.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (p.flip) c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const sw = S.sw || 74, hw = S.hw || 104, shY = -345, hemY = S.hem ?? -60;
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, Math.max(96, hw*.8), 16, 0, 0, Math.PI*2); c.fill(); }
  if (p.lean){ c.rotate(p.lean); }
  // legs and sandals below the hem (knees knock together when scared)
  const step = p.walk ? Math.sin(p.walk)*16 : 0;
  const kn = p.knock ? Math.sin(p.knock*24) : 0;
  const legCol = S.pants || S.skin;
  for (const sx of [-1, 1]){
    const top = [sx*26, hemY - 12], foot = [sx*32 + (sx < 0 ? step : -step), -14];
    const knee = [(top[0] + foot[0])/2 - sx*(p.knock ? 12 + 12*(sx < 0 ? Math.max(0, kn) : Math.max(0, -kn)) : 0), (top[1] + foot[1])/2];
    limb(c, [top, knee, foot], S.legW || 24, legCol);
    c.fillStyle = S.shoes || '#7A4E2A'; c.strokeStyle = OUTLINE; c.lineWidth = 5;
    c.beginPath(); c.ellipse(foot[0] + sx*4, -8, 30, 12, 0, 0, Math.PI*2); c.fill(); c.stroke();
    if (!S.pants){ c.lineWidth = 4; c.beginPath(); c.moveTo(foot[0] - 14, -20); c.lineTo(foot[0] + 14, -24); c.stroke(); }
  }
  if (p.knock && Math.abs(kn) > .75){ c.strokeStyle = OUTLINE; c.lineWidth = 5; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++){ const a = -.6 + i*.6; c.beginPath(); c.moveTo(sx*(70 + 10*i), (hemY - 14)/2 - 10 + a*30); c.lineTo(sx*(96 + 14*i), (hemY - 14)/2 - 18 + a*44); c.stroke(); } }
  // arm geometry
  const arm = side => {
    const [a1, a2] = side < 0 ? armOf(p.armL || 'down') : armOf(p.armR || 'down');
    const sx = side*(sw - 12), sy = shY + 18;
    const ex = sx + side*Math.sin(a1)*88, ey = sy + Math.cos(a1)*88;
    const a = a1 + a2;
    const hx = ex + side*Math.sin(a)*82, hy = ey + Math.cos(a)*82;
    return {sx, sy, ex, ey, hx, hy, dir:[side*Math.sin(a), Math.cos(a)], ang:a, side};
  };
  const AL = arm(-1), AR = arm(1);
  // mantle / veil hanging down the back (behind the body)
  if (S.mantle || S.veil){ const col = S.mantle || S.veil, d = S.mantleD || S.veilD; c.fillStyle = col; c.strokeStyle = OUTLINE; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-sw - 8, shY - 70); c.quadraticCurveTo(-sw - 40, shY + 120, -hw + 10, hemY - 40); c.lineTo(hw - 10, hemY - 40); c.quadraticCurveTo(sw + 40, shY + 120, sw + 8, shY - 70); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = d; c.beginPath(); c.moveTo(sw - 4, shY - 40); c.quadraticCurveTo(sw + 30, shY + 120, hw - 14, hemY - 44); c.lineTo(hw - 50, hemY - 44); c.quadraticCurveTo(sw, shY + 100, sw - 30, shY - 40); c.closePath(); c.fill(); }
  // robe body
  const robePath = () => { c.beginPath(); c.moveTo(-sw + 14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY + 22); c.lineTo(-hw, hemY); c.quadraticCurveTo(0, hemY + 16, hw, hemY); c.lineTo(sw, shY + 22); c.quadraticCurveTo(sw, shY, sw - 14, shY); c.closePath(); };
  robePath(); c.fillStyle = S.robe; c.fill();
  c.save(); robePath(); c.clip();
  c.fillStyle = S.robeD; c.beginPath(); c.moveTo(sw - 26, shY); c.lineTo(hw - 46, hemY + 20); c.lineTo(hw + 30, hemY + 20); c.lineTo(sw + 30, shY); c.closePath(); c.fill();
  c.fillStyle = S.robeL; c.globalAlpha = .6; c.beginPath(); c.moveTo(-sw + 10, shY + 30); c.lineTo(-hw + 6, hemY); c.lineTo(-hw + 34, hemY); c.lineTo(-sw + 34, shY + 30); c.closePath(); c.fill(); c.globalAlpha = 1;
  if (S.pattern){ c.fillStyle = S.patternCol; c.strokeStyle = S.patternCol;
    for (let yy = shY + 60, r = 0; yy < hemY - 20; yy += 54, r++) for (let xx = -hw + 20 + (r % 2)*27; xx < hw; xx += 54){
      if (S.pattern === 'dots'){ c.beginPath(); c.arc(xx, yy, 6, 0, Math.PI*2); c.fill(); }
      else if (S.pattern === 'stars'){ c.save(); c.translate(xx, yy); c.beginPath(); for (let i = 0; i < 10; i++){ const rr = i % 2 ? 4 : 11, a = -Math.PI/2 + i*Math.PI/5; c.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); } c.closePath(); c.fill(); c.restore(); }
      else { c.save(); c.translate(xx, yy); for (let i = 0; i < 6; i++){ c.rotate(Math.PI/3); c.beginPath(); c.ellipse(0, -8, 4, 8, 0, 0, Math.PI*2); c.fill(); } c.restore(); }
    } }
  if (S.centerTrim !== false){ c.fillStyle = S.trim; c.fillRect(-9, shY + 30, 18, hemY - shY); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(4, shY + 30, 5, hemY - shY); }
  if (!S.jacket){ c.fillStyle = S.trim; c.beginPath(); c.moveTo(-hw - 20, hemY - 22); c.quadraticCurveTo(0, hemY - 6, hw + 20, hemY - 22); c.lineTo(hw + 20, hemY + 30); c.lineTo(-hw - 20, hemY + 30); c.closePath(); c.fill(); }
  c.restore();
  robePath(); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.stroke();
  // fringe on the hem (Babylonian fringed robes)
  if (!S.noFringe){ c.strokeStyle = S.trim; c.lineWidth = 6; for (let xx = -hw + 12; xx <= hw - 12; xx += 16){ const yb = hemY + 16*(1 - Math.pow(xx/hw, 2)) - 4; c.beginPath(); c.moveTo(xx, yb); c.lineTo(xx + Math.sin(t*3 + xx)*2, yb + 16); c.stroke(); } c.strokeStyle = OUTLINE; }
  // sash
  const wy = shY + 150, wk = (wy - shY)/(hemY - shY), ww = sw + (hw - sw)*wk;
  c.fillStyle = S.sash; c.lineWidth = 5; c.beginPath(); c.rect(-ww + 4, wy, 2*ww - 8, 22); c.fill(); c.stroke();
  if (!S.jacket){ c.beginPath(); c.moveTo(20, wy + 20); c.lineTo(14 + Math.sin(t*2.5)*3, wy + 96); c.lineTo(34 + Math.sin(t*2.5)*3, wy + 96); c.lineTo(32, wy + 20); c.closePath(); c.fill(); c.stroke(); }
  // neckline
  if (S.jacket){ c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-24, shY); c.lineTo(0, shY + 54); c.lineTo(24, shY); c.closePath(); c.fill(); c.stroke(); ln(c, [[-24, shY], [-6, shY + 96]], 4, OUTLINE); ln(c, [[24, shY], [6, shY + 96]], 4, OUTLINE);
    for (const by of [shY + 110, shY + 170]){ c.fillStyle = '#5A3A1E'; c.beginPath(); c.arc(0, by, 6, 0, Math.PI*2); c.fill(); }
    c.fillStyle = S.robeD; c.fillRect(-sw + 16, shY + 80, 34, 26); c.strokeRect(-sw + 16, shY + 80, 34, 26); }
  else { c.fillStyle = S.skin; c.beginPath(); c.moveTo(-26, shY); c.quadraticCurveTo(0, shY + 40, 26, shY); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = S.trim; c.lineWidth = 9; c.beginPath(); c.moveTo(-30, shY + 2); c.quadraticCurveTo(0, shY + 46, 30, shY + 2); c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5; }
  // royal shawl wrapped from the left shoulder to the right hip
  if (S.shawl){ c.fillStyle = S.shawl; c.beginPath(); c.moveTo(-sw + 6, shY + 4); c.lineTo(-sw + 60, shY - 2); c.lineTo(ww - 4, wy + 10); c.lineTo(ww - 14, wy + 74); c.lineTo(-sw + 4, shY + 90); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.shawlD; c.beginPath(); c.moveTo(-sw + 4, shY + 70); c.lineTo(ww - 14, wy + 54); c.lineTo(ww - 14, wy + 74); c.lineTo(-sw + 4, shY + 90); c.closePath(); c.fill();
    c.strokeStyle = S.trim; c.lineWidth = 5; for (let i = 0; i <= 10; i++){ const u = i/10, fx = lerp(-sw + 4, ww - 14, u), fy = lerp(shY + 90, wy + 74, u); c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy + 14); c.stroke(); } c.strokeStyle = OUTLINE; }
  if (S.necklace){ c.strokeStyle = '#F2C14E'; c.lineWidth = 7; c.beginPath(); c.arc(0, shY - 10, 40, Math.PI*.18, Math.PI*.82); c.stroke(); c.fillStyle = '#E03131'; c.strokeStyle = OUTLINE; c.lineWidth = 3; c.beginPath(); c.arc(0, shY + 30, 9, 0, Math.PI*2); c.fill(); c.stroke(); c.lineWidth = 5; }
  // arms: sleeves to the wrist, gold cuff, hand
  const armW = S.armW || 28;
  const arms = () => {
    for (const A of [AL, AR]){
      limb(c, [[A.sx, A.sy], [A.ex, A.ey]], armW + 4, S.robe);
      limb(c, [[A.ex, A.ey], [A.hx, A.hy]], armW, S.robe);
      c.save(); c.translate(A.hx - A.dir[0]*14, A.hy - A.dir[1]*14); c.rotate(Math.atan2(A.dir[1], A.dir[0])); c.fillStyle = S.trim; c.lineWidth = 4; c.beginPath(); c.rect(-8, -armW/2 - 5, 14, armW + 10); c.fill(); c.stroke(); c.restore();
    }
    if (p.hold){ const A = p.holdL ? AL : AR; c.save(); c.translate(A.hx, A.hy); c.rotate(p.holdRot || 0); FX.icon(c, p.hold, 0, -40*(p.holdS ?? .45)/.45, p.holdS ?? .45, t, {}); c.restore(); }
    for (const A of [AL, AR]){ c.fillStyle = S.skin; c.lineWidth = 5; c.strokeStyle = OUTLINE; c.beginPath(); c.arc(A.hx, A.hy, 17, 0, Math.PI*2); c.fill(); c.stroke(); }
  };
  if (!p.armsFront) arms();
  // neck + head
  c.fillStyle = S.skin; c.lineWidth = 5; c.beginPath(); c.rect(-14, shY - 28, 28, 30); c.fill(); c.stroke();
  c.save(); c.translate(p.headX || 0, -450 + (p.headY || 0)); c.rotate(p.tilt || 0);
  head(c, S, E, p);
  c.restore();
  if (p.armsFront) arms(); // arms in front of the head (drinking from a cup, hand over the mouth)
  c.restore();
}
function robeBackHead(c, S, p){
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  if (S.hat === 'mantle' || S.hat === 'veil'){ const col = S.mantle || S.veil;
    if (S.hair && S.female){ c.fillStyle = S.hair; c.beginPath(); c.moveTo(-90, -20); c.bezierCurveTo(-112, 60, -100, 150, -92, 200); c.lineTo(92, 200); c.bezierCurveTo(100, 150, 112, 60, 90, -20); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = col; c.beginPath(); c.moveTo(-112, 210); c.bezierCurveTo(-130, 80, -124, -120, 0, -124); c.bezierCurveTo(124, -120, 130, 80, 112, 210); c.closePath(); c.fill(); c.stroke();
    if (S.mantleStripe){ c.strokeStyle = S.mantleStripe; c.lineWidth = 9; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*104, 0); c.quadraticCurveTo(sx*118, 100, sx*108, 200); c.stroke(); } c.strokeStyle = OUTLINE; c.lineWidth = 5; }
    return; }
  if (S.hairStyle === 'curls' && S.hat !== 'persian'){ c.fillStyle = S.hair; c.beginPath(); c.moveTo(-86, -40); c.bezierCurveTo(-112, 20, -108, 92, -80, 118); c.lineTo(80, 118); c.bezierCurveTo(108, 92, 112, 20, 86, -40); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 4; for (const sx of [-1, 1]) for (let yy = 10; yy < 110; yy += 24){ c.beginPath(); c.arc(sx*92, yy, 9, 0, Math.PI); c.stroke(); } c.strokeStyle = OUTLINE; c.lineWidth = 5; }
}
function robeFrontHair(c, S){
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  if (S.hairStyle === 'sides'){ c.fillStyle = S.hair; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*84, -36); c.quadraticCurveTo(sx*100, 0, sx*82, 30); c.quadraticCurveTo(sx*70, 0, sx*72, -36); c.closePath(); c.fill(); c.stroke(); } }
  if (S.hairStyle === 'short'){ c.fillStyle = S.hair; c.beginPath(); c.moveTo(-84, -10); c.bezierCurveTo(-88, -84, 88, -84, 84, -10); c.bezierCurveTo(60, -54, -60, -54, -84, -10); c.closePath(); c.fill(); c.stroke(); }
  if (S.old){ c.strokeStyle = 'rgba(110,60,40,.55)'; c.lineWidth = 3; for (const sx of [-1, 1]){ for (const a of [-.3, 0, .3]){ c.beginPath(); c.moveTo(sx*58, -10 + a*20); c.lineTo(sx*70, -12 + a*30); c.stroke(); } } c.beginPath(); c.moveTo(-26, -62); c.quadraticCurveTo(0, -68, 26, -62); c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5; }
}
function robeBeard(c, S, p){
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  const k = p.talk || 0;
  if (S.beardStyle === 'long' || S.beardStyle === 'full'){
    const L = S.beardStyle === 'full' ? 210 : 190, wb = S.beardStyle === 'full' ? 86 : 80;
    c.fillStyle = S.beard; c.beginPath(); c.moveTo(-wb, -4);
    if (S.beardStyle === 'full'){ c.bezierCurveTo(-100, 80, -70, 150, -30, L); c.quadraticCurveTo(0, L + 30, 30, L); c.bezierCurveTo(70, 150, 100, 80, wb, -4); }
    else { c.quadraticCurveTo(-94, 70, -72, 140); c.lineTo(-60, L); c.quadraticCurveTo(0, L + 18, 60, L); c.lineTo(72, 140); c.quadraticCurveTo(94, 70, wb, -4); }
    c.quadraticCurveTo(64, 30, 40, 34); c.quadraticCurveTo(0, 26, -40, 34); c.quadraticCurveTo(-64, 30, -wb, -4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = S.beardL; c.lineWidth = 4;
    if (S.beardStyle === 'long'){ for (let yy = 86, r = 0; yy < L; yy += 26, r++) for (let xx = -56 + (r % 2)*12; xx <= 56; xx += 24){ c.beginPath(); c.arc(xx, yy, 9, .2, Math.PI - .2); c.stroke(); } }
    else { for (let i = -3; i <= 3; i++){ c.beginPath(); c.moveTo(i*18, 70); c.quadraticCurveTo(i*22 + 8, 130, i*14, L - 20 + Math.abs(i)*-8); c.stroke(); } }
    c.strokeStyle = OUTLINE; c.lineWidth = 5;
    c.fillStyle = S.skin; c.beginPath(); c.ellipse(0, 54 + k*6, 30, 16 + k*12, 0, 0, Math.PI*2); c.fill();
  } else if (S.beardStyle === 'short'){
    c.fillStyle = S.beard; c.beginPath(); c.moveTo(-82, 0); c.quadraticCurveTo(-84, 96, 0, 118); c.quadraticCurveTo(84, 96, 82, 0); c.quadraticCurveTo(60, 34, 36, 34); c.quadraticCurveTo(0, 26, -36, 34); c.quadraticCurveTo(-60, 34, -82, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.skin; c.beginPath(); c.ellipse(0, 54 + k*6, 30, 16 + k*12, 0, 0, Math.PI*2); c.fill();
  } else if (S.beardStyle === 'sideburns'){
    c.fillStyle = S.beard; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*80, -20); c.quadraticCurveTo(sx*90, 40, sx*62, 64); c.quadraticCurveTo(sx*56, 30, sx*66, -20); c.closePath(); c.fill(); c.stroke(); }
  }
  if (S.mustache2){ c.fillStyle = S.beard; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(0, 36); c.quadraticCurveTo(sx*22, 24, sx*42, 40); c.quadraticCurveTo(sx*50, 50, sx*40, 52); c.quadraticCurveTo(sx*22, 40, 0, 44); c.closePath(); c.fill(); c.stroke(); } }
  if (S.earring && !S.female){ c.strokeStyle = '#F2C14E'; c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*88, 30, 9, 0, Math.PI*2); c.stroke(); } c.strokeStyle = OUTLINE; }
}
function robeHat(c, S, p){
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  const t = p.t || 0;
  switch (S.hat){
    case 'crown': {
      c.fillStyle = S.hatCol; c.beginPath(); c.moveTo(-84, -48); c.lineTo(-92, -150); c.lineTo(-52, -108); c.lineTo(-28, -176); c.lineTo(0, -116); c.lineTo(28, -176); c.lineTo(52, -108); c.lineTo(92, -150); c.lineTo(84, -48); c.quadraticCurveTo(0, -30, -84, -48); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-70, -60); c.lineTo(-76, -120); c.lineTo(-60, -104); c.lineTo(-58, -62); c.closePath(); c.fill();
      c.fillStyle = '#C98A1A'; c.beginPath(); c.moveTo(-86, -70); c.quadraticCurveTo(0, -54, 86, -70); c.lineTo(86, -48); c.quadraticCurveTo(0, -30, -86, -48); c.closePath(); c.fill(); c.stroke();
      for (const [xx, col] of [[-50, '#E03131'], [0, '#3A86FF'], [50, '#2FB344']]){ c.fillStyle = col; c.beginPath(); c.arc(xx, -58, 9, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke(); }
      c.lineWidth = 5; const sp = .5 + .5*Math.sin(t*5); c.fillStyle = `rgba(255,255,240,${sp})`; c.beginPath(); c.arc(28, -160, 6, 0, Math.PI*2); c.fill(); break; }
    case 'tiara': {
      c.fillStyle = S.hatCol; c.beginPath(); c.moveTo(-82, -44); c.lineTo(-74, -150); c.quadraticCurveTo(0, -196, 74, -150); c.lineTo(82, -44); c.quadraticCurveTo(0, -28, -82, -44); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S.hatCol2; for (const yy of [-70, -116]){ c.beginPath(); c.moveTo(-82, yy); c.quadraticCurveTo(0, yy + 14, 82, yy); c.lineTo(80, yy + 16); c.quadraticCurveTo(0, yy + 30, -80, yy + 16); c.closePath(); c.fill(); c.stroke(); }
      c.beginPath(); c.arc(0, -178, 12, 0, Math.PI*2); c.fill(); c.stroke(); break; }
    case 'cone': {
      c.fillStyle = S.hatCol; c.beginPath(); c.moveTo(-80, -48); c.lineTo(-62, -150); c.quadraticCurveTo(0, -164, 62, -150); c.lineTo(80, -48); c.quadraticCurveTo(0, -32, -80, -48); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S.hatCol2; c.beginPath(); c.moveTo(-82, -74); c.quadraticCurveTo(0, -60, 82, -74); c.lineTo(80, -52); c.quadraticCurveTo(0, -36, -80, -52); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(-50, -84); c.lineTo(-40, -140); c.lineTo(-26, -140); c.lineTo(-34, -84); c.closePath(); c.fill(); break; }
    case 'turban': {
      c.fillStyle = S.hatCol; c.beginPath(); c.moveTo(-96, -30); c.bezierCurveTo(-120, -130, 120, -130, 96, -30); c.quadraticCurveTo(0, -56, -96, -30); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = S.hatCol2; c.lineWidth = 6; for (const yy of [-56, -80]){ c.beginPath(); c.moveTo(-96, yy + 20); c.quadraticCurveTo(0, yy - 30, 96, yy + 14); c.stroke(); }
      c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, -66, 11, 0, Math.PI*2); c.fill(); c.stroke(); break; }
    case 'wizard': {
      const sway = Math.sin(t*2)*6;
      c.fillStyle = S.hatCol; c.beginPath(); c.moveTo(-90, -48); c.quadraticCurveTo(-40, -150, 20 + sway, -250); c.quadraticCurveTo(40, -150, 90, -48); c.quadraticCurveTo(0, -30, -90, -48); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S.hatCol2; c.beginPath(); c.moveTo(-94, -70); c.quadraticCurveTo(0, -56, 94, -70); c.lineTo(92, -46); c.quadraticCurveTo(0, -30, -92, -46); c.closePath(); c.fill(); c.stroke();
      for (const [xx, yy, r] of [[-20, -120, 13], [20, -170, 10], [0, -94, 8]]){ c.save(); c.translate(xx, yy); c.beginPath(); for (let i = 0; i < 10; i++){ const rr = i % 2 ? r*.4 : r, a = -Math.PI/2 + i*Math.PI/5; c.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); } c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); c.restore(); }
      c.lineWidth = 5; break; }
    case 'persian': {
      c.fillStyle = S.hatCol; c.beginPath(); c.moveTo(-96, 40); c.bezierCurveTo(-112, -70, -70, -128, 0, -128); c.bezierCurveTo(70, -128, 112, -70, 96, 40); c.quadraticCurveTo(84, 10, 80, -30); c.quadraticCurveTo(0, -66, -80, -30); c.quadraticCurveTo(-84, 10, -96, 40); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S.hatCol2; c.beginPath(); c.moveTo(-84, -40); c.quadraticCurveTo(0, -76, 84, -40); c.lineTo(84, -20); c.quadraticCurveTo(0, -56, -84, -20); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S.hatCol; c.beginPath(); c.moveTo(-30, -124); c.quadraticCurveTo(-10, -170, 24, -176); c.quadraticCurveTo(20, -150, 30, -124); c.closePath(); c.fill(); c.stroke(); break; }
    case 'pith': {
      c.fillStyle = S.hatCol; c.beginPath(); c.ellipse(0, -56, 124, 22, 0, 0, Math.PI*2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-80, -58); c.bezierCurveTo(-84, -150, 84, -150, 80, -58); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S.hatCol2; c.beginPath(); c.moveTo(-80, -70); c.quadraticCurveTo(0, -60, 80, -70); c.lineTo(80, -56); c.quadraticCurveTo(0, -46, -80, -56); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-30, -112, 26, 10, -.4, 0, Math.PI*2); c.fill(); break; }
    case 'mantle': case 'veil': {
      const col = S.mantle || S.veil;
      c.fillStyle = col; c.beginPath(); c.moveTo(-96, 10); c.bezierCurveTo(-104, -110, 104, -110, 96, 10); c.quadraticCurveTo(84, -40, 70, -56); c.quadraticCurveTo(0, -90, -70, -56); c.quadraticCurveTo(-84, -40, -96, 10); c.closePath(); c.fill(); c.stroke();
      if (S.mantleStripe){ c.strokeStyle = S.mantleStripe; c.lineWidth = 8; c.beginPath(); c.moveTo(-74, -62); c.quadraticCurveTo(0, -100, 74, -62); c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5; }
      if (S.female){ c.fillStyle = S.hair; c.beginPath(); c.moveTo(-68, -54); c.quadraticCurveTo(0, -84, 68, -54); c.quadraticCurveTo(40, -40, 0, -50); c.quadraticCurveTo(-40, -40, -68, -54); c.closePath(); c.fill(); c.stroke();
        if (S.earring){ c.fillStyle = '#F2C14E'; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*80, 40, 9, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke(); } c.lineWidth = 5; }
        c.fillStyle = '#F2C14E'; c.beginPath(); c.arc(0, -64, 8, 0, Math.PI*2); c.fill(); c.stroke(); }
      break; }
  }
}
function lerp(a, b, k){ return a + (b - a)*k; }
window.CAST = {toon, CH, EXPR, ARMS, mixArm, armOf};

})();
