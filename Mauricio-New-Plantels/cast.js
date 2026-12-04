'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — guest cast (from the Arkhipov short)
//  Full-body characters drawn in the same style as Mauricio:
//  arkhipov, captain, politruk, sailor, sailor2.
//  Mauricio himself is NOT here: CAST.toon(c, 'mauricio', ...) draws the new Mauricio (MAU.mauFull).
//    CAST.toon(c, who, x, feetY, scale, {expr, talk, armL, armR, flip, blink, tilt, sweat, medal})
//  Add a new guest by adding an entry to CH (kind 'off' = officer, 'sailor').
//  expr: neutral happy talk wow think blown nope haha uhoh ohno trust huh determined angry sad relief no calm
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

const CH_ARM = a => ({book:'fwd', wipe:'chin'})[a] || a;
function toon(c, sp, x, y, s, p = {}){
  if (sp === 'mauricio') return MAU.mauFull(c, x, y, s, Object.assign({}, p, {armL:CH_ARM(p.armL), armR:CH_ARM(p.armR)}));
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
  if (S.mustache){ c.fillStyle = '#1b1b1b'; c.beginPath(); c.moveTo(-34, 44); c.quadraticCurveTo(0, 26, 34, 44); c.quadraticCurveTo(0, 38, -34, 44); c.fill(); }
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
window.CAST = {toon, CH, EXPR, ARMS, mixArm, armOf};

})();

// =====================================================================
//  BALL GUESTS — round white heads like Mauricio's (same face rig: all of
//  MAU.EXPR, talk, blink, look), with their own hair, outfits and props.
//    CAST.ball(c, spec, x, feetY, scale, p)
//      spec: a name from CAST.GUESTS or an object:
//        {outfit:'kurta'|'kameez'|'jacket'|'labcoat'|'tshirt', top, topD, trim, pants, shoes, sandals,
//         hair:'kid'|'topi'|'side'|'curly'|'cap'|'tufts'|'long'|'ponytail'|'braid'|'bob'|'bun'|'scarf'|'none',
//         hairCol, capCol, scarf, ribbon, sash, print, steth, beard, mustache, glasses, lashes, kid}
//      p: {t, expr, talk, blink, look, armL, armR (MAU.ARMS names or [shoulder, elbow, gesture]),
//          legL, legR, kneeL, kneeR, walk, hop, flip, tilt, lean, headX, headY, sweat, shake, clap,
//          phase (breathing offset), noShadow, hold(c, {AL, AR, G})}
// =====================================================================
(function(){
const OL = '#17120F', TAU = Math.PI*2;
function ln(c, pts, w, col){ c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function limb(c, pts, w, col, ow = 12){ ln(c, pts, w + ow, OL); ln(c, pts, w, col); }
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = v => k <= 1 ? v*k : v + (255 - v)*(k - 1)*.3; return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(f(v)))).toString(16).padStart(2, '0')).join(''); };
function fillOL(c, col, lw = 6){ c.fillStyle = col; c.fill(); c.strokeStyle = OL; c.lineWidth = lw; c.stroke(); }
function strands(c, col, paths, w = 4){ c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; for (const q of paths){ c.beginPath(); c.moveTo(q[0], q[1]); if (q.length === 6) c.quadraticCurveTo(q[2], q[3], q[4], q[5]); else c.bezierCurveTo(q[2], q[3], q[4], q[5], q[6], q[7]); c.stroke(); } c.restore(); }

// ---- hair styles (head coordinates: radius 100, centre 0,0) → {back(c,t), front(c,t)}
// front hair is drawn over the skull but under the eyes, brows and mouth, so faces always read.
const HAIR = {
  // ------------------------------------------------ men & boys
  kid(S){ const col = S.hairCol || '#1E1612', hi = shade(col, 1.9); return {front(c){
    c.beginPath(); c.moveTo(-97, 10); c.bezierCurveTo(-110, -70, -50, -122, 10, -118); c.bezierCurveTo(70, -118, 110, -78, 97, 10);
    c.lineTo(92, -22);
    for (const q of [[78, -58], [62, -52], [48, -78], [26, -64], [8, -84], [-12, -66], [-34, -84], [-52, -66], [-72, -74], [-88, -44], [-92, -14]]) c.lineTo(q[0], q[1]);
    c.closePath(); fillOL(c, col);
    strands(c, hi, [[-54, -94, 0, -114, 52, -100], [-70, -70, -66, -88, -52, -98]], 6);
    if (!S.noSpikes) for (const [x0, y0, x1, y1] of [[-20, -118, -34, -138], [6, -119, 2, -142], [30, -116, 46, -136]]){ ln(c, [[x0, y0 + 4], [x1, y1]], 10, OL); ln(c, [[x0, y0 + 6], [x1, y1 + 2]], 4, col); }
  }}; },
  topi(S){ const k = HAIR.kid({...S, noSpikes:true}).front; const cap = S.capCol || '#F4EEDC', band = S.capBand || '#C92A2A'; return {front(c, t){
    k(c, t);
    c.beginPath(); c.moveTo(-82, -64); c.bezierCurveTo(-84, -130, 84, -130, 82, -64); c.quadraticCurveTo(0, -84, -82, -64); c.closePath(); fillOL(c, cap);
    c.save(); c.clip(); c.fillStyle = band; c.beginPath(); c.moveTo(-90, -62); c.quadraticCurveTo(0, -84, 90, -62); c.lineTo(90, -84); c.quadraticCurveTo(0, -106, -90, -84); c.closePath(); c.fill();
    c.strokeStyle = '#F2C14E'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 18; i++){ const xx = -86 + i*9.6, yy = -80 + Math.pow(xx/90, 2)*14 + (i % 2 ? 6 : -4); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore();
    c.beginPath(); c.moveTo(-82, -64); c.bezierCurveTo(-84, -130, 84, -130, 82, -64); c.quadraticCurveTo(0, -84, -82, -64); c.closePath(); c.strokeStyle = OL; c.lineWidth = 6; c.stroke();
    c.fillStyle = shade(cap, .85); for (let i = -2; i <= 2; i++){ c.beginPath(); c.arc(i*22, -112 + Math.abs(i)*2, 4, 0, TAU); c.fill(); }
    c.strokeStyle = shade(cap, .72); c.lineWidth = 4; c.beginPath(); c.moveTo(-76, -94); c.quadraticCurveTo(0, -110, 76, -94); c.stroke();
    c.beginPath(); c.moveTo(-60, -112); c.quadraticCurveTo(0, -124, 60, -112); c.stroke();
  }}; },
  side(S){ const col = S.hairCol || '#2A1E16', hi = shade(col, 1.9); return {front(c){
    c.beginPath(); c.moveTo(-97, 6); c.bezierCurveTo(-104, -84, -36, -124, 26, -118); c.bezierCurveTo(86, -112, 108, -66, 98, 6);
    c.lineTo(92, -24); c.quadraticCurveTo(84, -70, 40, -78); c.quadraticCurveTo(-6, -82, -32, -94); c.quadraticCurveTo(-60, -68, -90, -40); c.closePath(); fillOL(c, col);
    strands(c, hi, [[-26, -106, 20, -118, 68, -98], [20, -84, 56, -88, 80, -62]], 6);
  }}; },
  curly(S){ const col = S.hairCol || '#2B1D14', hi = shade(col, 1.8); return {front(c){
    c.beginPath(); c.moveTo(-98, 6); c.bezierCurveTo(-112, -80, -50, -124, 0, -122); c.bezierCurveTo(50, -124, 112, -80, 98, 6);
    c.quadraticCurveTo(80, -62, 0, -68); c.quadraticCurveTo(-80, -62, -98, 6); c.closePath(); c.fillStyle = col; c.fill();
    const pts = []; for (let i = 0; i <= 14; i++){ const a = Math.PI*(1.0 + i/14); pts.push([Math.cos(a)*104, Math.sin(a)*104 - 6, 23 + (i % 2)*4]); }
    for (let i = 0; i < 5; i++) pts.push([-48 + i*24, -76 - (i % 2)*8, 20]);
    c.strokeStyle = OL; c.lineWidth = 6; for (const [x, y, r] of pts){ c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
    c.fillStyle = col; for (const [x, y, r] of pts){ c.beginPath(); c.arc(x, y, r - 2.5, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(-90, 0); c.bezierCurveTo(-100, -80, -40, -110, 0, -108); c.bezierCurveTo(40, -110, 100, -80, 90, 0); c.quadraticCurveTo(70, -56, 0, -62); c.quadraticCurveTo(-70, -56, -90, 0); c.fill();
    c.strokeStyle = hi; c.lineWidth = 4; for (const [x, y, r] of pts.filter((_, i) => i % 2)){ c.beginPath(); c.arc(x - 2, y - 2, r*.5, Math.PI*1.1, Math.PI*1.9); c.stroke(); }
  }}; },
  cap(S){ const k = HAIR.side(S).front, col = S.capCol || '#2F6FD6'; return {front(c, t){ k(c, t);
    c.beginPath(); c.moveTo(-94, -38); c.bezierCurveTo(-94, -132, 94, -132, 94, -38); c.quadraticCurveTo(0, -58, -94, -38); c.closePath(); fillOL(c, col);
    c.strokeStyle = shade(col, .75); c.lineWidth = 4; c.beginPath(); c.moveTo(0, -118); c.lineTo(0, -54); c.stroke(); c.fillStyle = shade(col, .75); c.beginPath(); c.arc(0, -120, 7, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(30, -48); c.quadraticCurveTo(120, -62, 156, -36); c.quadraticCurveTo(112, -22, 30, -36); c.closePath(); fillOL(c, shade(col, .8)); }}; },
  tufts(S){ const col = S.hairCol || '#B9B4AA'; return {front(c){
    for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*93, 0); c.bezierCurveTo(sx*114, -30, sx*110, -72, sx*80, -84); c.bezierCurveTo(sx*88, -62, sx*80, -42, sx*90, -30); c.closePath(); fillOL(c, col, 5); strands(c, shade(col, .8), [[sx*96, -20, sx*104, -50, sx*90, -70]], 3); }
    c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 5; c.beginPath(); c.arc(-30, -70, 22, Math.PI*1.1, Math.PI*1.6); c.stroke();
    c.beginPath(); c.arc(-36, -78, 10, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }}; },

  // ------------------------------------------------ women & girls
  // long, side-swept hair: locks fall in front of the shoulders, the fringe sweeps across the forehead
  long(S){ const col = S.hairCol || '#2A1A12', hi = shade(col, 1.9), dk = shade(col, .7); return {
    back(c, t){ for (const sx of [-1, 1]){ const sw = Math.sin(t*1.8 + sx)*3;
      c.beginPath(); c.moveTo(sx*30, -100); c.bezierCurveTo(sx*118, -96, sx*130, -10, sx*126, 70);
      c.bezierCurveTo(sx*124, 120, sx*134 + sw, 150, sx*118 + sw, 178); c.quadraticCurveTo(sx*104 + sw, 166, sx*92 + sw, 180); c.quadraticCurveTo(sx*76 + sw, 164, sx*64 + sw, 172);
      c.bezierCurveTo(sx*58, 140, sx*64, 100, sx*58, 40); c.closePath(); fillOL(c, col);
      strands(c, dk, [[sx*110, 20, sx*116, 90, sx*100 + sw, 160], [sx*84, 80, sx*86, 120, sx*80 + sw, 158]], 4); } },
    front(c){
      c.beginPath(); c.moveTo(-99, 18); c.bezierCurveTo(-112, -76, -52, -124, 6, -122); c.bezierCurveTo(70, -122, 112, -80, 99, 18);
      c.bezierCurveTo(94, -20, 88, -46, 70, -62); c.bezierCurveTo(40, -48, -10, -50, -52, -70); c.bezierCurveTo(-70, -56, -88, -30, -99, 18); c.closePath(); fillOL(c, col);
      // the swoop: a big lock of fringe falling from the parting across the forehead
      c.beginPath(); c.moveTo(34, -116); c.bezierCurveTo(-10, -96, -60, -84, -86, -34); c.bezierCurveTo(-60, -70, -20, -74, 26, -70); c.bezierCurveTo(46, -74, 52, -96, 34, -116); c.closePath(); fillOL(c, col, 5);
      strands(c, hi, [[-40, -100, -4, -116, 40, -112], [20, -96, -20, -86, -60, -58]], 5);
      strands(c, dk, [[34, -112, 40, -92, 30, -76]], 4);
    }}; },
  // ponytail: hair pulled back with a middle parting, the tail swings behind the head
  ponytail(S){ const col = S.hairCol || '#6B3A1E', hi = shade(col, 1.8), dk = shade(col, .7), rib = S.ribbon || '#E03131'; return {
    back(c, t){ const sw = Math.sin(t*2.4)*10;
      c.beginPath(); c.moveTo(70, -96); c.bezierCurveTo(150, -110, 170 + sw, -20, 150 + sw, 70); c.bezierCurveTo(146 + sw, 110, 126 + sw, 140, 112 + sw*1.3, 150);
      c.bezierCurveTo(126 + sw, 100, 120, 20, 84, -50); c.closePath(); fillOL(c, col);
      strands(c, dk, [[118, -70, 146 + sw, -20, 136 + sw, 60]], 4); },
    front(c){
      c.beginPath(); c.moveTo(-99, 14); c.bezierCurveTo(-112, -80, -50, -124, 0, -122); c.bezierCurveTo(50, -124, 112, -80, 99, 14);
      c.bezierCurveTo(92, -30, 70, -60, 34, -70); c.quadraticCurveTo(10, -72, 0, -86); c.quadraticCurveTo(-10, -72, -34, -70); c.bezierCurveTo(-70, -60, -92, -30, -99, 14); c.closePath(); fillOL(c, col);
      strands(c, hi, [[-8, -110, -50, -104, -78, -64], [8, -110, 50, -104, 78, -64]], 5);
      ln(c, [[0, -120], [0, -88]], 4, dk);
      c.fillStyle = rib; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(86, -86, 14, 20, .7, 0, TAU); c.fill(); c.stroke();
    }}; },
  // a thick plait over one shoulder, tied with a ribbon
  braid(S){ const base = HAIR.ponytail({...S}).front, col = S.hairCol || '#2A1A12', hi = shade(col, 1.8), rib = S.ribbon || '#FF6B9A'; return {
    front(c, t){ base(c, t);
      const sw = Math.sin(t*1.6)*3;
      for (let i = 0; i < 6; i++){ const y = 30 + i*30, x = -92 + sw*i/5 - i*1.5, w = 26 - i*1.2;
        c.beginPath(); c.ellipse(x + (i % 2 ? 5 : -5), y, w, 20, (i % 2 ? .5 : -.5), 0, TAU); fillOL(c, col, 5);
        strands(c, hi, [[x - 8, y - 8, x, y - 12, x + 8, y - 6]], 3); }
      const ex = -100 + sw, ey = 208; c.fillStyle = rib; c.strokeStyle = OL; c.lineWidth = 5;
      for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + sx*26, ey - 14); c.lineTo(ex + sx*26, ey + 14); c.closePath(); c.fill(); c.stroke(); }
      c.beginPath(); c.arc(ex, ey, 8, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(ex - 12, ey + 8); c.lineTo(ex - 16, ey + 40); c.lineTo(ex, ey + 30); c.lineTo(ex + 14, ey + 42); c.lineTo(ex + 10, ey + 8); c.closePath(); fillOL(c, col, 5);
    }}; },
  // chin-length bob with a blunt fringe
  bob(S){ const col = S.hairCol || '#1E1612', hi = shade(col, 1.9); return {
    back(c){ c.beginPath(); c.moveTo(-60, -100); c.bezierCurveTo(-130, -96, -128, 20, -118, 82); c.quadraticCurveTo(-90, 96, -60, 84); c.lineTo(60, 84); c.quadraticCurveTo(90, 96, 118, 82); c.bezierCurveTo(128, 20, 130, -96, 60, -100); c.closePath(); fillOL(c, col); },
    front(c){ c.beginPath(); c.moveTo(-100, 20); c.bezierCurveTo(-112, -80, -50, -124, 0, -122); c.bezierCurveTo(50, -124, 112, -80, 100, 20);
      c.bezierCurveTo(96, -20, 90, -50, 76, -58); for (let i = 0; i <= 6; i++) c.lineTo(76 - i*25.3, -60 + (i % 2 ? 6 : 0)); c.bezierCurveTo(-90, -50, -96, -20, -100, 20); c.closePath(); fillOL(c, col);
      strands(c, hi, [[-60, -96, -10, -116, 50, -104]], 6); }}; },
  // bun on top with a hair tie, side fringe and loose wisps
  bun(S){ const col = S.hairCol || '#2A1A12', hi = shade(col, 1.9), tie = S.ribbon || '#3A86FF'; return {
    back(c){ c.beginPath(); c.arc(0, -126, 44, 0, TAU); fillOL(c, col); strands(c, hi, [[-26, -140, -4, -160, 22, -146]], 5); },
    front(c){
      c.beginPath(); c.moveTo(-99, 14); c.bezierCurveTo(-112, -80, -50, -124, 0, -122); c.bezierCurveTo(50, -124, 112, -80, 99, 14);
      c.bezierCurveTo(92, -30, 74, -58, 40, -68); c.bezierCurveTo(10, -60, -30, -62, -50, -76); c.bezierCurveTo(-72, -56, -92, -30, -99, 14); c.closePath(); fillOL(c, col);
      c.fillStyle = tie; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -96, 30, 9, 0, 0, TAU); c.fill(); c.stroke();
      strands(c, hi, [[-60, -100, -30, -112, -4, -106], [20, -110, 54, -104, 76, -76]], 5);
      ln(c, [[-92, -6], [-100, 30], [-92, 56]], 7, OL); ln(c, [[-92, -6], [-100, 30], [-92, 56]], 3, col);
      ln(c, [[92, -6], [100, 30], [92, 56]], 7, OL); ln(c, [[92, -6], [100, 30], [92, 56]], 3, col);
    }}; },
  // dupatta worn loosely over the hair: a parting shows under the scarf, the cloth hangs to the shoulders
  scarf(S){ const col = S.scarf || '#C2577A', d = shade(col, .78), trim = S.trim2 || '#F2C14E', hcol = S.hairCol || '#1E1612'; return {
    back(c, t){ const sw = Math.sin(t*1.7)*4;
      c.beginPath(); c.moveTo(-118, -30); c.bezierCurveTo(-132, -130, 132, -130, 118, -30);
      c.bezierCurveTo(128, 60, 148, 140, 132 + sw, 206); c.quadraticCurveTo(100 + sw, 220, 74 + sw, 204); c.bezierCurveTo(78, 150, 70, 110, 52, 90);
      c.lineTo(-52, 90); c.bezierCurveTo(-70, 110, -78, 150, -74 - sw, 204); c.quadraticCurveTo(-100 - sw, 220, -132 - sw, 206); c.bezierCurveTo(-148, 140, -128, 60, -118, -30); c.closePath(); fillOL(c, col);
      strands(c, d, [[-112, 40, -126, 110, -110 - sw, 190], [112, 40, 126, 110, 110 + sw, 190], [-92, 120, -96, 160, -90 - sw, 196]], 5);
      c.strokeStyle = trim; c.lineWidth = 6; c.setLineDash([2, 12]); c.beginPath(); c.moveTo(-128 - sw, 200); c.quadraticCurveTo(-100 - sw, 212, -78 - sw, 200); c.moveTo(78 + sw, 200); c.quadraticCurveTo(100 + sw, 212, 128 + sw, 200); c.stroke(); c.setLineDash([]); },
    front(c){
      // hair visible under the scarf, parted in the middle
      c.beginPath(); c.moveTo(-96, 20); c.bezierCurveTo(-104, -50, -60, -96, 0, -96); c.bezierCurveTo(60, -96, 104, -50, 96, 20); c.bezierCurveTo(90, -20, 60, -56, 6, -62); c.lineTo(0, -76); c.lineTo(-6, -62); c.bezierCurveTo(-60, -56, -90, -20, -96, 20); c.closePath(); fillOL(c, hcol, 5);
      strands(c, shade(hcol, 1.9), [[-10, -84, -50, -78, -76, -46], [10, -84, 50, -78, 76, -46]], 4);
      // the scarf's front edge, framing the face
      c.beginPath(); c.moveTo(-108, 36); c.bezierCurveTo(-122, -118, 122, -118, 108, 36); c.lineTo(96, 30); c.bezierCurveTo(108, -60, 50, -94, 0, -94); c.bezierCurveTo(-50, -94, -108, -60, -96, 30); c.closePath(); fillOL(c, col);
      c.strokeStyle = trim; c.lineWidth = 5; c.setLineDash([2, 11]); c.beginPath(); c.moveTo(-98, 20); c.bezierCurveTo(-108, -60, -50, -90, 0, -90); c.bezierCurveTo(50, -90, 108, -60, 98, 20); c.stroke(); c.setLineDash([]);
      strands(c, d, [[-70, -96, -30, -112, 20, -110], [40, -104, 70, -96, 92, -70]], 5);
    }}; },
  none(){ return {}; },
};
function beard(c, col){ // full beard along the jaw; the mouth sits in a bare patch so every expression still reads
  c.beginPath(); c.moveTo(-99, 8); c.bezierCurveTo(-102, 84, -62, 132, 0, 132); c.bezierCurveTo(62, 132, 102, 84, 99, 8);
  c.bezierCurveTo(90, 30, 74, 40, 56, 36); c.quadraticCurveTo(0, 22, -56, 36); c.bezierCurveTo(-74, 40, -90, 30, -99, 8); c.closePath(); fillOL(c, col, 6);
  c.strokeStyle = shade(col, 1.9); c.lineWidth = 4; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*80, 60); c.quadraticCurveTo(sx*60, 100, sx*24, 116); c.stroke(); }
  c.beginPath(); c.ellipse(0, 62, 46, 30, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 62, 46, 30, 0, Math.PI*.15, Math.PI*.85); c.stroke(); }
function mustache(c, col){ c.beginPath(); c.moveTo(-42, 44); c.quadraticCurveTo(-22, 20, 0, 33); c.quadraticCurveTo(22, 20, 42, 44); c.quadraticCurveTo(20, 34, 0, 40); c.quadraticCurveTo(-20, 34, -42, 44); c.closePath(); fillOL(c, col, 4); }
function glasses(c){ c.strokeStyle = OL; c.lineWidth = 6; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*36, -8, 33, 0, TAU); c.fillStyle = 'rgba(200,230,255,.18)'; c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(sx*36 - 18, -26); c.lineTo(sx*36 - 6, -34); c.stroke(); c.strokeStyle = OL; c.lineWidth = 6; }
  c.beginPath(); c.moveTo(-4, -10); c.quadraticCurveTo(0, -16, 4, -10); c.stroke(); for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*69, -14); c.lineTo(sx*96, -22); c.stroke(); } }
function shades(c){ c.fillStyle = '#111111'; c.strokeStyle = OL; c.lineWidth = 6; for (const sx of [-1, 1]){ c.beginPath(); c.roundRect(sx*36 - 34, -30, 68, 40, [6, 6, 20, 20]); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(sx*36 - 22, -24); c.lineTo(sx*36 - 8, -24); c.lineTo(sx*36 - 20, -4); c.closePath(); c.fill(); c.fillStyle = '#111111'; }
  c.beginPath(); c.moveTo(-4, -18); c.lineTo(4, -18); c.stroke(); for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*70, -22); c.lineTo(sx*98, -26); c.stroke(); } }
// eyelashes that follow the eye shape of the current expression
function lashes(c, expr, blink){
  const E = (MAU.EXPR[expr] || MAU.EXPR.neutral), ty = blink ? 'shut' : E.eyes;
  const open = {n:24, w:30, tiny:32, odd:28, star:28, half:24, narrow:24, spiral:26}[ty];
  c.strokeStyle = OL; c.lineCap = 'round';
  for (const sx of [-1, 1]){ const x = sx*36, y = -8;
    if (open && ty !== 'half' && ty !== 'narrow'){ c.lineWidth = 5; for (const a of [-.55, -.25, .02]){ const aa = sx > 0 ? a : Math.PI - a, px = x + Math.cos(aa)*open, py = y + Math.sin(aa)*open; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(aa)*11 + sx*4, py + Math.sin(aa)*11 - 5); c.stroke(); } }
    else if (open){ c.lineWidth = 5; c.beginPath(); c.moveTo(x + sx*26, y - 2); c.lineTo(x + sx*38, y - 10); c.stroke(); }
    else { const yy = ty === 'joy' ? y + 6 : ty === 'c' ? y + 2 : ty === 'cry' ? y - 2 : y + 4; c.lineWidth = 5; c.beginPath(); c.moveTo(x + sx*22, yy); c.lineTo(x + sx*34, yy - 9); c.stroke(); }
  }
}

// ---- body
const ARMX = {clap:[.95, -1.75, 'open'], hold:[.55, -1.5, 'fist'], mouth:[.35, -2.75, 'open'], eyes:[.4, -2.95, 'open'], cross:[.6, -2.1, 'fist'], cheer:[2.7, .1, 'fist'], beg:[1.0, -1.2, 'open']};
const armP = a => typeof a === 'string' ? (ARMX[a] || MAU.ARMS[a] || MAU.ARMS.down) : (a || MAU.ARMS.down);
function ball(c, sp, x, y, s, p = {}){
  const S = typeof sp === 'string' ? (GUESTS[sp] || GUESTS.man) : sp;
  const kid = !!S.kid, t = p.t || 0;
  const G = kid ? {shY:-262, hemY:-128, head:-362, hs:1.0, sw:50, hw:46, legW:20, up:70, fo:66, th:58, sh:60}
                : {shY:-350, hemY:-170, head:-455, hs:.94, sw:64, hw:58, legW:24, up:92, fo:86, th:74, sh:76};
  const top = S.top || '#5E8C61', topD = S.topD || shade(top, .8), pants = S.pants || '#3A3F4A', shoes = S.shoes || '#1A1A1A';
  const fit = S.outfit || 'kurta';
  const br = Math.sin(t*2.6 + (p.phase ?? (x*.013)));          // breathing
  c.save(); c.translate(x, y); c.scale(s, s); if (p.flip) c.scale(-1, 1); if (p.lean) c.rotate(p.lean);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const hop = p.hop ? -Math.abs(Math.sin(t*8 + (p.phase || 0)))*30 : 0;
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, (kid ? 80 : 100) + hop*.5, 15, 0, 0, TAU); c.fill(); }
  c.translate(0, hop);
  const step = p.walk ? Math.sin(p.walk)*14 : 0;
  const loose = fit === 'kurta' || fit === 'kameez';
  // legs
  for (const sx of [-1, 1]){
    const a = (sx < 0 ? p.legL : p.legR) || 0, b = (sx < 0 ? p.kneeL : p.kneeR) || 0, st = sx < 0 ? step : -step;
    const hx = sx*(G.hw - 32), hy = G.hemY + 6;
    const kx = hx + Math.sin(sx*a)*G.th + st*.5, ky = hy + Math.cos(a)*G.th;
    const k = 1 - b*.55, fx = kx + Math.sin(sx*a)*G.sh*k + sx*(3 + b*14) + st*.5, fy = Math.min(-12, ky + Math.cos(a)*G.sh*k - b*10);
    limb(c, [[hx, hy], [kx, ky], [fx, fy]], G.legW + (loose ? 8 : 0), pants, 11);
    if (loose){ c.strokeStyle = shade(pants, .82); c.lineWidth = 3; c.beginPath(); c.moveTo(fx - 8, fy - 14); c.quadraticCurveTo(fx, fy - 20, fx + 8, fy - 14); c.stroke(); }
    c.save(); c.translate(fx + sx*7, fy + 6); c.rotate(sx*a*.8);
    if (S.sandals){ c.fillStyle = '#8A5A33'; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 4, kid ? 28 : 32, 9, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(-2, -3, kid ? 20 : 24, 9, 0, Math.PI, 0); c.fill(); c.stroke(); ln(c, [[-12, -4], [12, -4]], 5, '#6B3F1F'); }
    else { c.fillStyle = shoes; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, kid ? 28 : 34, kid ? 12 : 14, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -6); c.lineTo(6, -8); c.stroke(); }
    c.restore();
  }
  // upper body breathes (scaled from the hem)
  c.save(); c.translate(0, G.hemY); c.scale(1 + br*.006, 1 + br*.012); c.translate(0, -G.hemY);
  // arms geometry
  const clap = p.clap ? Math.abs(Math.sin(t*9)) : 0;
  const arm = side => {
    let a = armP(side < 0 ? (p.armL || 'down') : (p.armR || 'down'));
    if (p.clap) a = [a[0] - clap*.25, a[1] + clap*.35, a[2]];
    const sx = side*(G.sw - 12), sy = G.shY + 18;
    const ex = sx + side*Math.sin(a[0])*G.up, ey = sy + Math.cos(a[0])*G.up;
    const aa = a[0] + a[1];
    const hx = ex + side*Math.sin(aa)*G.fo, hy = ey + Math.cos(aa)*G.fo;
    return {sx, sy, ex, ey, hx, hy, ang:Math.atan2(side*Math.sin(aa), Math.cos(aa)), g:a[2], side};
  };
  const AL = arm(-1), AR = arm(1);
  // torso
  const {shY, hemY, sw, hw} = G;
  const long = loose || fit === 'labcoat', bot = long ? hemY + (kid ? 62 : 84) : hemY, bw = fit === 'kameez' ? hw + 30 : long ? hw + 14 : hw;
  const torso = () => { c.beginPath(); c.moveTo(-sw + 14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY + 20);
    if (fit === 'kameez'){ c.bezierCurveTo(-sw + 4, shY + 90, -bw + 6, bot - 70, -bw, bot); c.quadraticCurveTo(0, bot + 10, bw, bot); c.bezierCurveTo(bw - 6, bot - 70, sw - 4, shY + 90, sw, shY + 20); }
    else { c.lineTo(-bw, bot); c.lineTo(bw, bot); c.lineTo(sw, shY + 20); }
    c.quadraticCurveTo(sw, shY, sw - 14, shY); c.closePath(); };
  const coat = fit === 'labcoat' ? '#F7F7F2' : top;
  c.strokeStyle = OL; c.lineWidth = 7; c.fillStyle = coat; torso(); c.fill();
  c.save(); torso(); c.clip(); c.fillStyle = fit === 'labcoat' ? '#DDE1E6' : topD; c.fillRect(sw - 26, shY, 90, bot - shY + 20);
  if (fit === 'kameez'){ c.fillStyle = shade(top, .86); for (const xx of [-bw*.45, bw*.1]){ c.beginPath(); c.moveTo(xx, hemY - 20); c.lineTo(xx + 14, bot + 10); c.lineTo(xx - 14, bot + 10); c.closePath(); c.fill(); } }
  c.restore();
  torso(); c.stroke();
  const trim = S.trim || shade(top, .7);
  if (fit === 'kurta'){
    c.fillStyle = trim; c.beginPath(); c.roundRect(-20, shY - 8, 40, 16, 6); c.fill(); c.lineWidth = 5; c.stroke();
    ln(c, [[0, shY + 8], [0, shY + (kid ? 92 : 120)]], 9, trim); for (let i = 0; i < 3; i++){ c.fillStyle = '#F4E3B5'; c.beginPath(); c.arc(0, shY + 32 + i*26*(kid ? .8 : 1), 5, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke(); }
    if (!kid){ c.lineWidth = 5; c.strokeStyle = OL; c.fillStyle = shade(top, .92); c.beginPath(); c.roundRect(-sw + 16, shY + 46, 30, 32, [2, 2, 8, 8]); c.fill(); c.stroke(); ln(c, [[-sw + 16, shY + 54], [-sw + 46, shY + 54]], 3, OL); }
    for (const sx of [-1, 1]) ln(c, [[sx*(bw - 4), bot - (kid ? 40 : 56)], [sx*(bw - 2), bot]], 5, OL);
    c.lineWidth = 7;
  } else if (fit === 'kameez'){
    // embroidered yoke + hem band
    const gold = S.trim2 || '#F2C14E';
    c.fillStyle = trim; c.beginPath(); c.moveTo(-30, shY); c.quadraticCurveTo(-30, shY + (kid ? 46 : 60), 0, shY + (kid ? 56 : 72)); c.quadraticCurveTo(30, shY + (kid ? 46 : 60), 30, shY); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-16, shY); c.quadraticCurveTo(-14, shY + 26, 0, shY + 32); c.quadraticCurveTo(14, shY + 26, 16, shY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = gold; for (let i = 0; i < 7; i++){ const a = Math.PI*(.1 + i*.8/6); c.beginPath(); c.arc(Math.cos(a)*24, shY + Math.sin(a)*(kid ? 44 : 56) - 2, 4, 0, TAU); c.fill(); }
    c.save(); torso(); c.clip(); c.fillStyle = trim; c.fillRect(-bw - 20, bot - (kid ? 16 : 22), 2*bw + 40, 40); c.fillStyle = gold; for (let xx = -bw; xx <= bw; xx += 22){ c.beginPath(); c.arc(xx, bot - (kid ? 8 : 11), 4, 0, TAU); c.fill(); } c.restore();
    torso(); c.lineWidth = 7; c.stroke();
    if (S.sash){ c.save(); torso(); c.clip(); c.fillStyle = S.sash; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(-sw - 10, shY + 6); c.lineTo(-sw + 30, shY - 6); c.lineTo(bw + 20, bot - 70); c.lineTo(bw + 20, bot - 20); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = shade(S.sash, .75); c.lineWidth = 4; c.beginPath(); c.moveTo(-sw + 10, shY + 14); c.lineTo(bw, bot - 40); c.stroke(); c.restore(); torso(); c.lineWidth = 7; c.stroke(); }
  } else if (fit === 'labcoat'){
    c.fillStyle = S.top || '#7FA7C9'; c.beginPath(); c.moveTo(-26, shY); c.lineTo(0, shY + 70); c.lineTo(26, shY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.tie || '#C92A2A'; c.beginPath(); c.moveTo(-7, shY + 10); c.lineTo(7, shY + 10); c.lineTo(9, shY + 58); c.lineTo(0, shY + 70); c.lineTo(-9, shY + 58); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
    c.fillStyle = '#F7F7F2'; c.lineWidth = 6; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*26, shY); c.lineTo(sx*50, shY + 6); c.lineTo(sx*18, shY + 120); c.lineTo(sx*4, shY + 86); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#E9ECEF'; c.beginPath(); c.rect(-48, shY + 110, 30, 26); c.fill(); c.stroke(); ln(c, [[-40, shY + 112], [-42, shY + 92]], 5, '#3A86FF'); ln(c, [[-30, shY + 112], [-28, shY + 96]], 5, '#E03131');
    c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.rect(18, hemY - 6, 34, 30); c.stroke();
    ln(c, [[0, shY + 120], [0, bot]], 4, OL); c.lineWidth = 7;
    if (S.steth){ ln(c, [[-30, shY - 4], [-40, shY + 60], [-14, shY + 120]], 10, OL); ln(c, [[-30, shY - 4], [-40, shY + 60], [-14, shY + 120]], 5, '#4A4E69'); ln(c, [[30, shY - 4], [36, shY + 50]], 10, OL); ln(c, [[30, shY - 4], [36, shY + 50]], 5, '#4A4E69');
      c.fillStyle = '#ADB5BD'; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.arc(-12, shY + 128, 13, 0, TAU); c.fill(); c.stroke(); }
  } else if (fit === 'tshirt'){
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, shY + 2, 20, 0, Math.PI); c.fill(); c.lineWidth = 6; c.stroke();
    if (S.print === 'stripe'){ c.save(); torso(); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-sw - 10, shY + 60, 2*sw + 20, 16); c.fillStyle = S.print2 || '#E03131'; c.fillRect(-sw - 10, shY + 76, 2*sw + 20, 10); c.restore(); torso(); c.stroke(); }
    else if (S.print){ c.fillStyle = S.print2 || '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 4; MAU.star(c, -6, shY + 66, 22, 9); c.fill(); c.stroke(); }
  } else { // jacket
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-22, shY); c.lineTo(0, shY + 46); c.lineTo(22, shY); c.closePath(); c.fill(); c.stroke(); ln(c, [[0, shY + 46], [0, hemY]], 4, OL);
    if (S.tie){ c.fillStyle = S.tie; c.lineWidth = 4; c.beginPath(); c.moveTo(-6, shY + 6); c.lineTo(6, shY + 6); c.lineTo(8, shY + 40); c.lineTo(0, shY + 50); c.lineTo(-8, shY + 40); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 7; }
  }
  // arms + hands (cuffs on long sleeves)
  const sleeve = fit === 'labcoat' ? '#F7F7F2' : top, fore = fit === 'tshirt' ? '#FFFFFF' : sleeve;
  for (const A of [AL, AR]){ limb(c, [[A.sx, A.sy], [A.ex, A.ey]], kid ? 22 : 26, sleeve, 12); limb(c, [[A.ex, A.ey], [A.hx, A.hy]], kid ? 19 : 22, fore, 12);
    if (loose){ const u = .78, cx = A.ex + (A.hx - A.ex)*u, cy = A.ey + (A.hy - A.ey)*u, dx = A.hx - A.ex, dy = A.hy - A.ey, L = Math.hypot(dx, dy) || 1; ln(c, [[cx - dx/L*6, cy - dy/L*6], [cx + dx/L*6, cy + dy/L*6]], kid ? 22 : 25, trim); } }
  if (p.hold) { c.save(); p.hold(c, {AL, AR, G}); c.restore(); }
  for (const A of [AL, AR]) MAU.hand(c, A.hx, A.hy, kid ? .44 : .5, Math.PI - A.ang, A.g, A.side < 0, 8);
  // neck + head
  c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.rect(-14, shY - 30, 28, 32); c.fill(); c.stroke();
  const H = (HAIR[S.hair || 'kid'] || HAIR.kid)(S);
  const hairCol = S.hairCol || '#1E1612';
  c.save(); c.translate(p.headX || 0, G.head + (p.headY || 0) + br*2); c.rotate(p.tilt || 0); c.scale(G.hs, G.hs);
  MAU.mauHead(c, {t, expr:p.expr || 'neutral', talk:p.talk || 0, blink:p.blink, look:p.look, shake:p.shake, sweat:p.sweat,
    hairBack:H.back, hair:(cc, tt) => { if (S.beard) beard(cc, hairCol); if (H.front) H.front(cc, tt); },
    over:(cc) => { if (S.lashes) lashes(cc, p.expr || 'neutral', p.blink); if (S.mustache) mustache(cc, hairCol); if (S.glasses) glasses(cc); if (S.shades) shades(cc); if (S.over) S.over(cc, t, p); }});
  c.restore();
  c.restore();
  c.restore();
}

// ---- ready-made guests
const GUESTS = {
  boy:      {kid:true, outfit:'kurta', top:'#F2A93B', trim:'#C9741A', pants:'#F4F1E8', sandals:true, hair:'kid'},
  friend1:  {kid:true, outfit:'tshirt', top:'#3A86FF', pants:'#2B3A55', hair:'cap', capCol:'#E03131', print:'star', print2:'#FFD43B'},
  friend2:  {kid:true, outfit:'kurta', top:'#2FB3A0', pants:'#F4F1E8', sandals:true, hair:'curly'},
  friend3:  {kid:true, outfit:'tshirt', top:'#FFD43B', pants:'#5A3A22', hair:'side', print:'stripe', print2:'#3A86FF'},
  sister:   {kid:true, outfit:'kameez', top:'#E86A92', trim:'#B83C68', pants:'#F4F1E8', sandals:true, hair:'braid', ribbon:'#FFD43B', lashes:true},
  girl2:    {kid:true, outfit:'kameez', top:'#7C5CC4', trim:'#5B3FA0', pants:'#F4F1E8', sandals:true, hair:'ponytail', hairCol:'#1E1612', ribbon:'#FF6B9A', lashes:true},
  man:      {outfit:'kurta', top:'#E8DCC0', pants:'#E8DCC0', sandals:true, hair:'topi', capCol:'#FFFFFF', capBand:'#2F7D55', beard:true},
  man2:     {outfit:'kurta', top:'#7FA7C9', pants:'#7FA7C9', sandals:true, hair:'side', mustache:true},
  man3:     {outfit:'kurta', top:'#B5543C', pants:'#EFE6D2', sandals:true, hair:'tufts', glasses:true, beard:true, hairCol:'#CFC8BC'},
  man4:     {outfit:'kurta', top:'#5E8C61', pants:'#5E8C61', sandals:true, hair:'curly', mustache:true},
  vendor:   {outfit:'kurta', top:'#D9A441', pants:'#EFE6D2', sandals:true, hair:'topi', capCol:'#FFFFFF', capBand:'#C92A2A', mustache:true},
  woman:    {outfit:'kameez', top:'#C2577A', trim:'#8E2F55', pants:'#F2E6EA', sandals:true, hair:'scarf', scarf:'#F2C14E', trim2:'#E8590C', lashes:true},
  woman2:   {outfit:'kameez', top:'#4C9F70', trim:'#2F6B4A', pants:'#EAF2EC', sandals:true, hair:'long', hairCol:'#2A1A12', sash:'#F2C14E', lashes:true},
  woman3:   {outfit:'kameez', top:'#3A86FF', trim:'#1F4FA8', pants:'#F1F3F5', sandals:true, hair:'scarf', scarf:'#E03131', trim2:'#FFD43B', lashes:true},
  doctor:   {outfit:'labcoat', top:'#9EC5E8', tie:'#2F7D55', pants:'#3A3F4A', hair:'tufts', glasses:true, mustache:true, hairCol:'#CFC8BC', steth:true},
  scientist:{outfit:'labcoat', top:'#F2C14E', tie:'#3A86FF', pants:'#2B2D42', hair:'ponytail', hairCol:'#8A4B22', ribbon:'#3A86FF', glasses:true, lashes:true},
  nurse:    {outfit:'labcoat', top:'#A3E635', tie:'#E03131', pants:'#3A3F4A', hair:'bun', hairCol:'#2A1A12', ribbon:'#E03131', lashes:true, steth:true},
  mom:      {outfit:'kameez', top:'#F28C28', trim:'#B85C10', pants:'#FFF4E6', sandals:true, hair:'bob', hairCol:'#1E1612', lashes:true},
};
Object.assign(window.CAST, {ball, GUESTS, HAIR, shade, lashes});
})();
