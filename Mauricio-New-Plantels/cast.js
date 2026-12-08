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
  if (S && S.kind === 'folk') return folk(c, S, x, y, s, p);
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
  } else if (S.kind === 'folk'){
    folkHair(c, S, p);   // hair, beard and hat, drawn under the eyes and brows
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
    if (E.eyes === 's'){   // dizzy spiral eyes
      c.fillStyle = '#FFFFFF'; c.lineWidth = 5; c.beginPath(); c.arc(ex, ey, er + 2, 0, Math.PI*2); c.fill(); c.stroke();
      c.lineWidth = 3.5; c.beginPath(); for (let a = 0; a < 12; a += .25){ const r = a*1.45, aa = a*sx + (p.t || 0)*7*sx; const X = ex + Math.cos(aa)*r, Y = ey + Math.sin(aa)*r; a ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); continue;
    }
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
// =====================================================================
//  PERIOD FOLK (Strasbourg 1518): townspeople, dancers, musicians, council.
//  Specs with kind:'folk' are drawn by folk(): same head, outline and
//  proportions as the cast above, plus clothes of the period and a body
//  that can dance. Everybody has hair or a hat/headscarf (never bald).
//    spec: sex 'f'|'m', skin, cheek, hair, brow, hairStyle (short curly long braid bun),
//          hat (coif kerchief beret feather brim straw council square | null), hatCol,
//          top (bodice / tunic / robe colour), skirt, apron, sleeve, cuff, legs, shoes, belt,
//          robe:true (long robe) + fur + chain, beard, stache, glasses, inst ('drum' 'fife' 'trumpet')
//    pose (on top of toon's): legL/legR [hip angle, knee bend] or 'kick' 'knee' 'wide' 'step',
//          arm {to:[x,y]} (reach a point, body coords), bob (px, - = up), lean (rad), turn (-1..1 spin),
//          swirl (-1..1 skirt sway), fall (0..1 collapse), redShoes, hold ('torch' 'bowl' 'book' 'stick'), play, t
// =====================================================================
const TAU = Math.PI*2;
const clampF = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
Object.assign(EXPR, {
  manic:  {brow:[-.34,-.34,-14], eyes:'w', mouth:'grin'},     // can't stop dancing
  dizzy:  {brow:[-.22,.22,-6],   eyes:'s', mouth:'wavy'},
  tired:  {brow:[-.32,-.32,-2],  eyes:'h', mouth:'frown'},
  scared: {brow:[-.42,-.42,-12], eyes:'w', mouth:'wavy'},
  shock:  {brow:[-.18,-.18,-20], eyes:'w', mouth:'o'},
  smug:   {brow:[.22,-.16,-2],   eyes:'h', mouth:'smirk'},
  scheme: {brow:[.44,.44,4],     eyes:'h', mouth:'grin'},
  play:   {brow:[-.06,-.06,-6],  eyes:'c', mouth:'o'},
  joy:    {brow:[-.12,-.12,-10], eyes:'c', mouth:'grin'},
});
const LEGS = {stand:[.06, 0], kick:[.95, .25], knee:[1.15, -1.55], wide:[.32, 0], step:[.24, -.4], flat:[.1, 0]};
const legOf = a => (typeof a === 'string' ? LEGS[a] : a) || LEGS.stand;
function ik(sx, sy, tx, ty, l1, l2, side){   // two-bone reach, elbow bends outward
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1; const m = l1 + l2 - 1;
  if (d > m){ dx *= m/d; dy *= m/d; d = m; }
  const A = Math.acos(clampF((l1*l1 + d*d - l2*l2)/(2*l1*d), -1, 1)), a = Math.atan2(dy, dx) + side*A;
  return {ex:sx + Math.cos(a)*l1, ey:sy + Math.sin(a)*l1, hx:sx + dx, hy:sy + dy};
}
function shadeHex(h, k){ // k<0 darker, k>0 lighter
  const n = parseInt(h.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v*(1 + k) : v + (255 - v)*k);
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

// ---- hair, beard and hats (head coordinates: face ellipse 84x92 at 0,0)
function capPath(c, low = -60){
  c.beginPath(); c.moveTo(-90, 12);
  c.bezierCurveTo(-102, -74, -58, -112, 0, -110); c.bezierCurveTo(58, -112, 102, -74, 90, 12);
  c.quadraticCurveTo(86, -26, 70, -50); c.quadraticCurveTo(46, low + 2, 22, low - 10); c.quadraticCurveTo(0, low + 6, -24, low - 10);
  c.quadraticCurveTo(-46, low + 2, -70, -50); c.quadraticCurveTo(-86, -26, -90, 12); c.closePath();
}
function folkHair(c, S, p){
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  const st = S.hairStyle || 'short';
  // hair cap with fringe
  c.fillStyle = S.hair; capPath(c, st === 'curly' ? -64 : -60); c.fill(); c.stroke();
  if (st === 'curly'){ for (let i = 0; i < 7; i++){ const a = Math.PI*(1.08 + i*.14); c.beginPath(); c.arc(Math.cos(a)*84, -12 + Math.sin(a)*92, 20, 0, TAU); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(0, -60, 78, 52, 0, Math.PI, 0); c.fill(); }
  // side locks framing the face (women, and men with a brimmed hat)
  if (S.sex === 'f' || ['brim', 'straw', 'council', 'square'].includes(S.hat)){
    const len = S.sex === 'f' ? 64 : 34;
    for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*70, -52); c.quadraticCurveTo(sx*100, -10, sx*94, len); c.quadraticCurveTo(sx*84, len + 10, sx*76, len - 4); c.quadraticCurveTo(sx*84, 0, sx*62, -46); c.closePath(); c.fill(); c.stroke(); }
  }
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-50, -92); c.quadraticCurveTo(0, -106, 46, -96); c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5;
  // beard / moustache (under the mouth, which is drawn later)
  if (S.beard){ c.fillStyle = S.beard; c.beginPath(); c.moveTo(-84, -4); c.quadraticCurveTo(-92, 80, -40, 116); c.quadraticCurveTo(0, 140, 40, 116); c.quadraticCurveTo(92, 80, 84, -4);
    c.quadraticCurveTo(76, 32, 52, 44); c.quadraticCurveTo(0, 92, -52, 44); c.quadraticCurveTo(-76, 32, -84, -4); c.closePath(); c.fill(); c.stroke(); }
  if (S.stache || S.beard){ c.fillStyle = S.stache || S.beard; c.beginPath(); c.moveTo(-38, 48); c.quadraticCurveTo(-20, 28, 0, 38); c.quadraticCurveTo(20, 28, 38, 48); c.quadraticCurveTo(18, 42, 0, 46); c.quadraticCurveTo(-18, 42, -38, 48); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); c.lineWidth = 5; }
  // hats
  const hc = S.hatCol;
  switch (S.hat){
    case 'coif': {
      c.fillStyle = hc || '#FAF7F0'; c.beginPath(); c.moveTo(-97, 4); c.bezierCurveTo(-110, -88, -60, -126, 0, -124); c.bezierCurveTo(60, -126, 110, -88, 97, 4);
      c.quadraticCurveTo(94, -38, 80, -62); c.quadraticCurveTo(0, -86, -80, -62); c.quadraticCurveTo(-94, -38, -97, 4); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.35)'; for (let i = -3; i <= 3; i++){ const x = i*22, y = -73 + Math.abs(i)*3.6; c.beginPath(); c.arc(x, y - 6, 9, .2, Math.PI - .2); c.stroke(); }
      c.beginPath(); c.moveTo(-40, -112); c.quadraticCurveTo(0, -100, 40, -112); c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5; break; }
    case 'kerchief': {
      const col = hc || '#C0392B';
      const path = () => { c.beginPath(); c.moveTo(-95, -8); c.bezierCurveTo(-106, -90, -58, -122, 0, -120); c.bezierCurveTo(58, -122, 106, -90, 95, -8); c.quadraticCurveTo(92, -44, 76, -64); c.quadraticCurveTo(0, -90, -76, -64); c.quadraticCurveTo(-92, -44, -95, -8); c.closePath(); };
      c.fillStyle = col; path(); c.fill();
      c.save(); path(); c.clip(); c.fillStyle = 'rgba(255,255,255,.55)'; for (let yy = -116; yy < -50; yy += 22) for (let xx = -100; xx < 100; xx += 24){ c.beginPath(); c.arc(xx + (yy % 44 ? 12 : 0), yy, 4.5, 0, TAU); c.fill(); } c.restore();
      path(); c.stroke();
      c.fillStyle = col; for (const [a, l] of [[.5, 46], [.95, 40]]){ c.save(); c.translate(90, -40); c.rotate(a); c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(l*.6, -18, l, 4); c.quadraticCurveTo(l*.6, 12, 0, 10); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      c.beginPath(); c.arc(90, -40, 13, 0, TAU); c.fill(); c.stroke(); break; }
    case 'beret': case 'feather': {
      c.save(); c.translate(8, -96); c.rotate(-.13); c.fillStyle = hc || '#3D3D52';
      c.beginPath(); c.ellipse(0, 0, 104, 30, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(-24, -10, 46, 9, 0, 0, TAU); c.fill();
      c.fillStyle = shadeHex(hc || '#3D3D52', -.35); c.beginPath(); c.moveTo(-90, 12); c.quadraticCurveTo(0, 34, 90, 12); c.lineTo(84, 22); c.quadraticCurveTo(0, 44, -84, 22); c.closePath(); c.fill(); c.stroke();
      if (S.hat === 'feather'){ c.strokeStyle = OUTLINE; c.lineWidth = 16; c.beginPath(); c.moveTo(56, -6); c.quadraticCurveTo(110, -40, 150, -110); c.stroke(); c.strokeStyle = S.feather || '#FFFFFF'; c.lineWidth = 9; c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 2; c.beginPath(); c.moveTo(60, -8); c.quadraticCurveTo(110, -42, 148, -106); c.stroke(); c.lineWidth = 5; }
      c.restore(); break; }
    case 'brim': case 'straw': {
      const col = hc || (S.hat === 'straw' ? '#E3C16F' : '#5A4632');
      c.fillStyle = col; c.beginPath(); c.ellipse(0, -84, 128, 26, -.04, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-62, -86); c.quadraticCurveTo(-66, -150, -30, -160); c.quadraticCurveTo(0, -166, 30, -160); c.quadraticCurveTo(66, -150, 62, -86); c.quadraticCurveTo(0, -78, -62, -86); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = S.hat === 'straw' ? '#B5651D' : shadeHex(col, -.45); c.beginPath(); c.moveTo(-63, -100); c.quadraticCurveTo(0, -90, 63, -100); c.lineTo(62, -86); c.quadraticCurveTo(0, -76, -62, -86); c.closePath(); c.fill(); c.stroke();
      if (S.hat === 'straw'){ c.strokeStyle = 'rgba(120,80,20,.45)'; c.lineWidth = 2.5; for (let i = -4; i <= 4; i++){ c.beginPath(); c.moveTo(i*14, -104); c.lineTo(i*12, -156); c.stroke(); } c.strokeStyle = OUTLINE; c.lineWidth = 5; }
      break; }
    case 'council': {
      const col = hc || '#1E1A22';
      c.fillStyle = col; c.beginPath(); c.moveTo(-74, -78); c.lineTo(-80, -176); c.quadraticCurveTo(0, -196, 80, -176); c.lineTo(74, -78); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-60, -170, 18, 80);
      c.fillStyle = S.fur || '#D9B98C'; c.beginPath(); c.moveTo(-86, -64); for (let i = 0; i <= 12; i++){ const xx = -86 + i*172/12; c.lineTo(xx, -104 + (i % 2)*-6); } c.lineTo(86, -64); c.quadraticCurveTo(0, -50, -86, -64); c.closePath(); c.fill(); c.stroke(); break; }
    case 'square': {
      c.fillStyle = hc || '#7A1F2B'; c.beginPath(); c.moveTo(-80, -70); c.lineTo(-92, -122); c.lineTo(-30, -158); c.lineTo(30, -158); c.lineTo(92, -122); c.lineTo(80, -70); c.quadraticCurveTo(0, -86, -80, -70); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-30, -158); c.lineTo(0, -116); c.lineTo(30, -158); c.moveTo(0, -116); c.lineTo(0, -82); c.stroke(); break; }
  }
}
// hair behind the head and braid over the shoulder (head coordinates)
function backHair(c, S){
  const st = S.hairStyle; c.fillStyle = S.hair; c.strokeStyle = OUTLINE; c.lineWidth = 5;
  if (st === 'long'){ c.beginPath(); c.moveTo(-90, -40); c.quadraticCurveTo(-112, 90, -96, 170); c.quadraticCurveTo(0, 190, 96, 170); c.quadraticCurveTo(112, 90, 90, -40); c.closePath(); c.fill(); c.stroke(); }
  if (st === 'bun' && S.hat !== 'coif'){ c.beginPath(); c.arc(0, -108, 38, 0, TAU); c.fill(); c.stroke(); }
  if (st === 'braid'){ c.beginPath(); c.moveTo(-88, -30); c.quadraticCurveTo(-100, 60, -84, 96); c.lineTo(84, 96); c.quadraticCurveTo(100, 60, 88, -30); c.closePath(); c.fill(); c.stroke(); }
}
function braid(c, S, sway = 0){
  c.fillStyle = S.hair; c.strokeStyle = OUTLINE; c.lineWidth = 4;
  for (let i = 0; i < 6; i++){ const k = i/5, x = 80 + k*16 + sway*k*k*40, y = 30 + i*27; c.beginPath(); c.ellipse(x, y, 17 - k*4, 19, -.15 - sway*.4*k, 0, TAU); c.fill(); c.stroke(); }
  c.fillStyle = S.ribbon || '#C0392B'; const ex = 96 + sway*40, ey = 30 + 5*27 + 16; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 16, ey + 18); c.lineTo(ex + 14, ey + 20); c.closePath(); c.fill(); c.stroke();
}
function handsGlow(c, x, y, r, col){ const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2*r, 2*r); }
function holdProp(c, kind, H, t, side){
  c.save(); c.strokeStyle = OUTLINE; c.lineWidth = 5;
  if (kind === 'torch'){
    c.save(); c.globalCompositeOperation = 'lighter'; handsGlow(c, H.hx, H.hy - 110, 170, 'rgba(255,170,60,.35)'); c.restore();
    c.lineWidth = 18; c.beginPath(); c.moveTo(H.hx - 6, H.hy + 46); c.lineTo(H.hx + 4, H.hy - 74); c.stroke(); c.strokeStyle = '#7A4A1E'; c.lineWidth = 9; c.stroke(); c.strokeStyle = OUTLINE;
    c.fillStyle = '#5A3A22'; c.lineWidth = 4; c.beginPath(); c.rect(H.hx - 13, H.hy - 92, 30, 22); c.fill(); c.stroke();
    const f = Math.sin(t*17)*6 + Math.sin(t*29)*3;
    c.fillStyle = '#FF7A1A'; c.beginPath(); c.moveTo(H.hx - 22, H.hy - 92); c.quadraticCurveTo(H.hx - 30, H.hy - 140, H.hx + 2 + f, H.hy - 176); c.quadraticCurveTo(H.hx + 34, H.hy - 136, H.hx + 26, H.hy - 92); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFD43B'; c.beginPath(); c.moveTo(H.hx - 10, H.hy - 94); c.quadraticCurveTo(H.hx - 12, H.hy - 124, H.hx + 2 + f*.6, H.hy - 142); c.quadraticCurveTo(H.hx + 18, H.hy - 122, H.hx + 14, H.hy - 94); c.closePath(); c.fill();
  } else if (kind === 'bowl'){
    c.fillStyle = '#8B5A2B'; c.beginPath(); c.moveTo(H.hx - 46, H.hy - 18); c.quadraticCurveTo(H.hx, H.hy + 46, H.hx + 46, H.hy - 18); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5A3A1E'; c.beginPath(); c.ellipse(H.hx, H.hy - 18, 46, 10, 0, 0, TAU); c.fill(); c.stroke();
  } else if (kind === 'stick'){
    c.lineWidth = 16; c.beginPath(); c.moveTo(H.hx, H.hy - 60); c.lineTo(H.hx + side*6, H.hy + 170); c.stroke(); c.strokeStyle = '#8B5A2B'; c.lineWidth = 8; c.stroke();
  } else if (kind === 'book'){
    c.save(); c.translate(H.hx, H.hy - 26); c.rotate(side*.12); c.fillStyle = '#7A2E2E'; c.beginPath(); c.rect(-48, -60, 96, 120); c.fill(); c.stroke(); c.fillStyle = '#E8B931'; c.beginPath(); c.rect(-30, -34, 60, 12); c.fill(); c.restore();
  }
  c.restore();
}

function folk(c, S, x, y, s, p = {}){
  const E = EXPR[p.expr || 'neutral'] || EXPR.neutral;
  const t = p.t || 0, F = S.sex === 'f', robe = !!S.robe;
  const sw = S.sw || (robe ? 72 : F ? 60 : 66), shY = -345, waY = -236, hipY = -176;
  const fall = clampF(p.fall || 0), fe = fall*fall*(3 - 2*fall), bob = (p.bob || 0)*(1 - fe);
  c.save(); c.translate(x, y); c.scale(s, s); if (p.flip) c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.25)'; const k = 1 + bob/320; c.beginPath(); c.ellipse(-(p.fallDir || 1)*fe*230, 0, (90 + fe*230)*k, 14 + fe*8, 0, 0, TAU); c.fill(); }
  if (fe > 0){ c.translate(0, -74*fe); c.rotate(-(p.fallDir || 1)*Math.PI/2*fe); }
  c.translate(0, bob);
  if (p.turn != null && p.turn !== 1) c.scale(Math.sign(p.turn || 1)*(.42 + .58*Math.abs(p.turn)), 1);
  const headXf = () => { c.translate(p.headX || 0, -450 + (p.headY || 0)); c.rotate(p.tilt || 0); };
  // hair behind everything
  c.save(); c.translate(0, hipY); c.rotate(p.lean || 0); c.translate(0, -hipY); c.save(); headXf(); backHair(c, S); c.restore(); c.restore();
  // legs and shoes
  const legW = S.legW || 24, legCol = S.legs || (F ? '#EFE7D6' : '#3B3B4F');
  const LG = side => { const [a1, a2] = legOf(side < 0 ? p.legL : p.legR); const hx = side*22, hy = hipY; const kx = hx + side*Math.sin(a1)*82, ky = hy + Math.cos(a1)*82, a = a1 + a2; return {hx, hy, kx, ky, fx:kx + side*Math.sin(a)*80, fy:ky + Math.cos(a)*80, a, side}; };
  const legs = [LG(-1), LG(1)];
  for (const L of legs) limb(c, [[L.hx, L.hy], [L.kx, L.ky], [L.fx, L.fy]], legW, legCol);
  const shoe = p.redShoes ? '#E8262B' : (S.shoes || '#4A2E1C');
  for (const L of legs){ c.save(); c.translate(L.fx + L.side*9, L.fy + 3); c.rotate(-L.side*L.a*.55); c.fillStyle = shoe; c.strokeStyle = OUTLINE; c.lineWidth = p.redShoes ? 6 : 5; c.beginPath(); c.ellipse(0, 0, 31, 13, 0, 0, TAU); c.fill(); c.stroke();
    if (p.redShoes){ c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-8, -5, 10, 3.5, -.2, 0, TAU); c.fill(); }
    c.restore(); }
  // upper body (leans from the hips)
  c.save(); c.translate(0, hipY); c.rotate(p.lean || 0); c.translate(0, -hipY);
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  const top = S.top || '#7A4A1E';
  if (robe){
    const hw = S.hw || 98, hem = -20;
    const body = () => { c.beginPath(); c.moveTo(-sw + 14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY + 20); c.lineTo(-hw, hem); c.quadraticCurveTo(0, hem + 12, hw, hem); c.lineTo(sw, shY + 20); c.quadraticCurveTo(sw, shY, sw - 14, shY); c.closePath(); };
    c.fillStyle = top; body(); c.fill(); c.save(); body(); c.clip(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(sw - 26, shY); c.lineTo(hw - 30, hem + 20); c.lineTo(hw + 20, hem + 20); c.lineTo(sw + 20, shY); c.fill();
    c.fillStyle = S.fur || '#D9B98C'; c.fillRect(-13, shY + 30, 26, 400); c.restore(); body(); c.stroke();
    c.beginPath(); c.moveTo(-13, shY + 40); c.lineTo(-13, hem + 6); c.moveTo(13, shY + 40); c.lineTo(13, hem + 6); c.stroke();
    c.fillStyle = S.fur || '#D9B98C'; c.beginPath(); c.moveTo(-sw - 8, shY + 34); c.quadraticCurveTo(-sw + 4, shY - 14, -20, shY - 6); c.lineTo(0, shY + 46); c.lineTo(20, shY - 6); c.quadraticCurveTo(sw - 4, shY - 14, sw + 8, shY + 34);
    for (let i = 0; i <= 10; i++){ const xx = sw + 8 - i*(2*sw + 16)/10; c.lineTo(xx, shY + 46 + (i % 2)*8 - Math.abs(xx)*.1); } c.closePath(); c.fill(); c.stroke();
    if (S.chain){ c.fillStyle = '#E8B931'; c.lineWidth = 3; for (let i = 0; i <= 12; i++){ const u = i/12, xx = -50 + u*100, yy = shY + 40 + Math.sin(u*Math.PI)*84; c.beginPath(); c.arc(xx, yy, 6.5, 0, TAU); c.fill(); c.stroke(); } c.lineWidth = 4; c.beginPath(); c.arc(0, shY + 140, 17, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, shY + 140, 7, 0, TAU); c.fill(); c.lineWidth = 5; }
  } else if (F){
    const sway = clampF(p.swirl || 0, -1, 1), hwF = S.hw || 92, fl = hwF + Math.abs(sway)*26 + (p.flare || 0), hem = -30 - Math.abs(sway)*10, off = sway*34;
    const skirt = () => { c.beginPath(); c.moveTo(-sw + 10, waY); c.quadraticCurveTo(-fl*.8 + off*.4, (waY + hem)/2 + 24, -fl + off, hem - sway*14); c.quadraticCurveTo(off, hem + 16, fl + off, hem + sway*14); c.quadraticCurveTo(fl*.8 + off*.4, (waY + hem)/2 + 24, sw - 10, waY); c.closePath(); };
    const sk = S.skirt || '#2E86AB';
    c.fillStyle = sk; skirt(); c.fill(); c.save(); skirt(); c.clip();
    c.fillStyle = shadeHex(sk, -.25); c.beginPath(); c.moveTo(-fl - 60 + off, hem - 20); c.quadraticCurveTo(off, hem - 4, fl + 60 + off, hem - 20); c.lineTo(fl + 60, hem + 40); c.lineTo(-fl - 60, hem + 40); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.moveTo(sw - 24, waY); c.quadraticCurveTo(fl*.7 + off*.4, (waY + hem)/2, fl - 20 + off, hem + 10); c.lineTo(fl + 60, hem + 10); c.lineTo(sw + 40, waY); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3.5; for (const k of [-.55, -.18, .2, .56]){ c.beginPath(); c.moveTo(k*40, waY + 30); c.quadraticCurveTo(k*fl*.6 + off*.3, (waY + hem)/2 + 10, k*fl*.92 + off, hem - 2); c.stroke(); }
    c.restore(); c.strokeStyle = OUTLINE; c.lineWidth = 5; skirt(); c.stroke();
    if (S.apron){ c.fillStyle = S.apron; c.beginPath(); c.moveTo(-36, waY + 2); c.lineTo(36, waY + 2); c.lineTo(44 + off*.75, hem - 30 + sway*6); c.quadraticCurveTo(off*.75, hem - 22, -44 + off*.75, hem - 30 - sway*6); c.closePath(); c.fill(); c.stroke(); }
    const bod = () => { c.beginPath(); c.moveTo(-sw + 14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY + 20); c.lineTo(-sw + 12, waY + 6); c.lineTo(sw - 12, waY + 6); c.lineTo(sw, shY + 20); c.quadraticCurveTo(sw, shY, sw - 14, shY); c.closePath(); };
    c.fillStyle = top; bod(); c.fill(); c.save(); bod(); c.clip(); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(sw - 24, shY, 40, 200); c.restore(); bod(); c.stroke();
    c.fillStyle = S.cuff || '#F4F1E8'; c.beginPath(); c.moveTo(-34, shY); c.lineTo(-30, shY + 24); c.quadraticCurveTo(0, shY + 36, 30, shY + 24); c.lineTo(34, shY); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = S.lace || '#F4EBD8'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 6; i++){ const yy = shY + 44 + i*12; c.moveTo(-9, yy); c.lineTo(9, yy + 6); } c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5;
    if (S.belt){ c.fillStyle = S.belt; c.beginPath(); c.rect(-sw + 10, waY - 6, 2*sw - 20, 16); c.fill(); c.stroke(); }
  } else {
    const hw = S.hw || 80, sway = clampF(p.swirl || 0, -1, 1), hem = -118, off = sway*14;
    const tun = () => { c.beginPath(); c.moveTo(-sw + 14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY + 20); c.lineTo(-sw + 8, waY); c.lineTo(-hw + off, hem); c.quadraticCurveTo(off, hem + 12, hw + off, hem); c.lineTo(sw - 8, waY); c.lineTo(sw, shY + 20); c.quadraticCurveTo(sw, shY, sw - 14, shY); c.closePath(); };
    c.fillStyle = top; tun(); c.fill(); c.save(); tun(); c.clip(); c.fillStyle = 'rgba(0,0,0,.17)'; c.fillRect(sw - 26, shY, 70, 300); if (S.trim){ c.fillStyle = S.trim; c.fillRect(-12, shY, 24, 300); } c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-200, hem - 14, 400, 40); c.restore(); tun(); c.stroke();
    c.fillStyle = S.cuff || '#F4F1E8'; c.beginPath(); c.moveTo(-26, shY); c.lineTo(0, shY + 40); c.lineTo(26, shY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.belt || '#4A2E1C'; c.beginPath(); c.rect(-sw + 6, waY - 9, 2*sw - 12, 18); c.fill(); c.stroke(); c.fillStyle = '#E8B931'; c.beginPath(); c.rect(-10, waY - 11, 20, 22); c.fill(); c.lineWidth = 3; c.stroke(); c.lineWidth = 5;
    if (S.pouch !== false){ c.fillStyle = '#8B5A2B'; c.beginPath(); c.moveTo(sw - 44, waY + 8); c.lineTo(sw - 14, waY + 8); c.quadraticCurveTo(sw - 10, waY + 50, sw - 29, waY + 52); c.quadraticCurveTo(sw - 48, waY + 50, sw - 44, waY + 8); c.closePath(); c.fill(); c.stroke(); }
  }
  // instrument (body part)
  const playing = S.inst && p.play !== false;
  if (S.inst === 'drum'){
    const dx = -6, dy = -226; c.fillStyle = '#B5651D'; c.beginPath(); c.rect(dx - 64, dy - 34, 128, 70); c.fill(); c.stroke();
    c.strokeStyle = '#F2E3C6'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 6; i++){ const xx = dx - 60 + i*20; c.moveTo(xx, dy - 30); c.lineTo(xx + 10, dy + 32); } c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5;
    c.fillStyle = '#F2E3C6'; c.beginPath(); c.ellipse(dx, dy - 34, 64, 15, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#C0392B'; c.fillRect(dx - 64, dy + 26, 128, 10); c.strokeRect(dx - 64, dy + 26, 128, 10);
  }
  // arms
  const armSpec = side => { if (playing){ const w = Math.sin(t*13);
      if (S.inst === 'drum') return side > 0 ? {to:[36 + w*8, -296 - Math.max(0, w)*54]} : {to:[-64, -262]};
      if (S.inst === 'fife') return side < 0 ? {to:[50, -374 + Math.sin(t*21)*2]} : {to:[106, -350 + Math.sin(t*19 + 1)*2]};
      if (S.inst === 'trumpet') return side < 0 ? {to:[64, -448]} : {to:[124, -496]}; }
    return side < 0 ? p.armL : p.armR; };
  const AR = side => { const spec = armSpec(side), sx = side*(sw - 10), sy = shY + 16;
    if (spec && spec.to){ const r = ik(sx, sy, spec.to[0], spec.to[1], 86, 80, side); return {sx, sy, ...r, side}; }
    const [a1, a2] = armOf(spec || 'down'); const ex = sx + side*Math.sin(a1)*86, ey = sy + Math.cos(a1)*86, a = a1 + a2;
    return {sx, sy, ex, ey, hx:ex + side*Math.sin(a)*80, hy:ey + Math.cos(a)*80, side}; };
  const arms = [AR(-1), AR(1)];
  const sleeve = S.sleeve || top, cuff = S.cuff2 || (F ? (S.cuff || '#F4F1E8') : sleeve);
  const drawArms = () => {
    for (const A of arms){ limb(c, [[A.sx, A.sy], [A.ex, A.ey]], robe ? 34 : F ? 30 : 27, sleeve); limb(c, [[A.ex, A.ey], [A.hx, A.hy]], robe ? 28 : 22, cuff); }
    if (S.inst === 'drum' && playing){ const A = arms[1]; c.lineWidth = 14; c.beginPath(); c.moveTo(A.hx + 18, A.hy - 26); c.lineTo(A.hx - 34, A.hy + 30); c.stroke(); c.strokeStyle = '#E9D8A6'; c.lineWidth = 7; c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5; }
    for (const A of arms){ c.fillStyle = S.skin; c.lineWidth = 5; c.strokeStyle = OUTLINE; c.beginPath(); c.arc(A.hx, A.hy, 16, 0, TAU); c.fill(); c.stroke(); }
    if (p.hold) holdProp(c, p.hold, arms[1], t, 1);
    if (p.holdL) holdProp(c, p.holdL, arms[0], t, -1);
  };
  const faceInst = playing && (S.inst === 'fife' || S.inst === 'trumpet');
  if (!faceInst) drawArms();
  // neck + head (+ braid in front of the shoulder)
  c.fillStyle = S.skin; c.lineWidth = 5; c.beginPath(); c.rect(-13, shY - 28, 26, 30); c.fill(); c.stroke();
  c.save(); headXf(); head(c, S, E, p); if (S.hairStyle === 'braid') braid(c, S, (p.swirl || 0)*.8); c.restore();
  if (faceInst){
    const wob = Math.sin(t*6)*.04;
    c.save(); c.translate(0, -398); c.rotate(wob);
    if (S.inst === 'fife'){ c.rotate(.42); c.lineWidth = 16; c.beginPath(); c.moveTo(-8, 0); c.lineTo(170, 0); c.stroke(); c.strokeStyle = '#C68B4E'; c.lineWidth = 8; c.stroke(); c.fillStyle = OUTLINE; for (const xx of [70, 92, 114, 136]){ c.beginPath(); c.arc(xx, 0, 2.6, 0, TAU); c.fill(); } }
    else { c.rotate(-.72); c.lineWidth = 16; c.beginPath(); c.moveTo(-6, 0); c.lineTo(230, 0); c.stroke(); c.strokeStyle = '#E8B931'; c.lineWidth = 8; c.stroke(); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillStyle = '#E8B931'; c.beginPath(); c.moveTo(220, -8); c.lineTo(290, -38); c.quadraticCurveTo(300, 0, 290, 38); c.lineTo(220, 8); c.closePath(); c.fill(); c.stroke();
      c.save(); c.translate(150, 6); c.rotate(.72 - wob*3); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-34, 0); c.lineTo(34, 0); c.lineTo(34, 70); c.lineTo(0, 86); c.lineTo(-34, 70); c.closePath(); c.fill(); c.stroke(); c.save(); c.clip(); c.strokeStyle = '#C0392B'; c.lineWidth = 16; c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 86); c.stroke(); c.restore(); c.restore(); }
    c.restore(); c.strokeStyle = OUTLINE; c.lineWidth = 5;
    drawArms();
  }
  c.restore(); // upper body
  c.restore();
}

// random townsperson (deterministic per seed): varied clothes, hair and hats
const FOLK_PAL = {
  skin:[['#F2C4A0','#EE9B86'],['#EDB48E','#E58C78'],['#F3CDB0','#EE9B86'],['#E2A97E','#D98870'],['#C68A5E','#B9705A'],['#F0C29C','#EE9B86'],['#D9A07A','#C98068'],['#A8714E','#9A5E44']],
  hair:['#3A2A1C','#1C1410','#7A5634','#A0522D','#C9A15A','#5A3A22','#8E8E8E','#D8B26E','#6B3A1E','#2B1D14'],
  dress:['#C0392B','#2E86AB','#6A994E','#8E5572','#D4A017','#B5651D','#4A6FA5','#A23E48','#2F6F4F','#7B5EA7','#E07A5F'],
  top:['#7A2E2E','#2C3E50','#4E3B2A','#5C4B8A','#2F4F4F','#8B2E2E','#1F5F7A','#6B4226'],
  tunic:['#7A4A1E','#3D5A80','#6B8E23','#8B2E2E','#5C4B8A','#A0522D','#2F4F4F','#B8860B','#4E6E58','#9C4F2E','#C0392B'],
  hose:['#3B3B4F','#6B2E2E','#2E4A3B','#4A3B2E','#8B2E2E','#E6D5B8','#3D5A80','#5C4B8A'],
  scarf:['#C0392B','#2E86AB','#D4A017','#6A994E','#E07A5F','#8E5572','#F4F1DE','#4A6FA5'],
  apron:['#F4EBD8','#EDE3CC','#FAF7F0','#E8DCC2'],
  hat:['#3D3D52','#7A1F2B','#2F4F4F','#5A4632','#1F3A5F','#6B4226'],
};
function folkRandom(seed, o = {}){
  let a = (seed*2654435761) >>> 0; const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
  const pick = A => A[Math.floor(r()*A.length)];
  const F = o.sex ? o.sex === 'f' : r() < .5; const [skin, cheek] = pick(FOLK_PAL.skin); const hair = pick(FOLK_PAL.hair);
  const base = {kind:'folk', sex:F ? 'f' : 'm', skin, cheek, hair, brow:shadeHex(hair, -.35), nose:r() < .7, legW:24};
  if (F){ const h = r(), hat = h < .42 ? 'coif' : h < .84 ? 'kerchief' : null;
    return Object.assign(base, {hat, hatCol:hat === 'kerchief' ? pick(FOLK_PAL.scarf) : '#FAF7F0', hairStyle:hat === 'coif' ? pick(['braid', 'short']) : pick(['braid', 'long', 'bun']), top:pick(FOLK_PAL.top), skirt:pick(FOLK_PAL.dress), apron:r() < .6 ? pick(FOLK_PAL.apron) : null, legs:'#EFE7D6', shoes:pick(['#4A2E1C', '#2B2B2B', '#6B4226']), ribbon:pick(FOLK_PAL.scarf)}, o);
  }
  const h = r(), hat = h < .3 ? 'beret' : h < .48 ? 'brim' : h < .64 ? 'straw' : h < .74 ? 'feather' : null;
  const beard = r() < .3 ? hair : null;
  return Object.assign(base, {hat, hatCol:pick(FOLK_PAL.hat), feather:pick(['#FFFFFF', '#C0392B', '#D4A017']), hairStyle:hat ? 'short' : pick(['short', 'curly']), beard, stache:!beard && r() < .25 ? hair : null, top:pick(FOLK_PAL.tunic), legs:pick(FOLK_PAL.hose), shoes:pick(['#4A2E1C', '#2B2B2B']), trim:r() < .3 ? pick(FOLK_PAL.scarf) : null}, o);
}

// named characters for the Dancing Plague
Object.assign(CH, {
  troffea:  {kind:'folk', sex:'f', skin:'#F3CDB0', cheek:'#EE9B86', hair:'#B5562A', brow:'#7A3A1A', hairStyle:'braid', hat:'coif', top:'#1F4E79', skirt:'#2E86AB', sleeve:'#2E86AB', apron:'#F7F0E0', belt:'#C0392B', ribbon:'#C0392B', legs:'#EFE7D6', shoes:'#5A3A22', nose:true},
  townsman: {kind:'folk', sex:'m', skin:'#EDB48E', cheek:'#E58C78', hair:'#5A3A22', brow:'#3A2416', hairStyle:'short', hat:'beret', hatCol:'#7A1F2B', top:'#6B8E23', legs:'#4A3B2E', beard:'#5A3A22', nose:true},
  townswoman:{kind:'folk', sex:'f', skin:'#E2A97E', cheek:'#D98870', hair:'#2B1D14', brow:'#1C1410', hairStyle:'bun', hat:'kerchief', hatCol:'#D4A017', top:'#7A2E2E', skirt:'#6A994E', apron:'#F4EBD8', nose:true},
  baker:    {kind:'folk', sex:'m', skin:'#F2C4A0', cheek:'#EE9B86', hair:'#C9A15A', brow:'#8A6A30', hairStyle:'curly', hat:'brim', hatCol:'#8B5A2B', top:'#A0522D', legs:'#3B3B4F', stache:'#C9A15A', nose:true},
  drummer:  {kind:'folk', sex:'m', skin:'#F0C29C', cheek:'#EE9B86', hair:'#3A2A1C', brow:'#2E1F14', hairStyle:'short', hat:'feather', hatCol:'#1F3A5F', feather:'#FFFFFF', top:'#C0392B', sleeve:'#E8B931', trim:'#E8B931', legs:'#E8B931', inst:'drum', nose:true},
  fifer:    {kind:'folk', sex:'m', skin:'#E2A97E', cheek:'#D98870', hair:'#1C1410', brow:'#1C1410', hairStyle:'curly', hat:'feather', hatCol:'#7A1F2B', feather:'#E8B931', top:'#2E86AB', sleeve:'#F4F1E8', legs:'#C0392B', inst:'fife', nose:true},
  trumpeter:{kind:'folk', sex:'m', skin:'#F3CDB0', cheek:'#EE9B86', hair:'#A0522D', brow:'#6B3A1E', hairStyle:'short', hat:'beret', hatCol:'#2F6F4F', top:'#D4A017', sleeve:'#2F6F4F', legs:'#2F6F4F', stache:'#A0522D', inst:'trumpet', nose:true},
  mayor:    {kind:'folk', sex:'m', robe:true, skin:'#F2C4A0', cheek:'#EE9B86', hair:'#9A9A9A', brow:'#6E6E6E', hairStyle:'short', hat:'council', hatCol:'#1E1A22', fur:'#E2C79A', top:'#9B1B30', chain:true, beard:'#A8A8A8', nose:true, sw:76},
  councilor:{kind:'folk', sex:'m', robe:true, skin:'#E2A97E', cheek:'#D98870', hair:'#3A2A1C', brow:'#2E1F14', hairStyle:'short', hat:'beret', hatCol:'#7A1F2B', fur:'#B08D5A', top:'#2B2B3A', stache:'#3A2A1C', nose:true},
  councilor2:{kind:'folk', sex:'m', robe:true, skin:'#F3CDB0', cheek:'#EE9B86', hair:'#C9A15A', brow:'#8A6A30', hairStyle:'curly', hat:'council', hatCol:'#2F4A3A', fur:'#D9B98C', top:'#2F4A3A', beard:'#C9A15A', nose:true},
  doctor:   {kind:'folk', sex:'m', robe:true, skin:'#F0C29C', cheek:'#EE9B86', hair:'#5A3A22', brow:'#3A2416', hairStyle:'short', hat:'square', hatCol:'#7A1F2B', fur:'#7A1F2B', top:'#1E1A22', glasses:true, beard:'#5A3A22', nose:true},
});

// dance moves: pose fields for folk() as a looping function of time.
//   style: wild jig twirl sway flail stomp tired;  ph = phase (radians), sp = speed multiplier
function dance(style, t, ph = 0, sp = 1, amp = 1){
  const a = t*(style === 'tired' ? 4.2 : 8.6)*sp + ph, s1 = Math.sin(a), c1 = Math.cos(a), s2 = Math.sin(a*.5), up = Math.max(0, s1), dn = Math.max(0, -s1);
  switch (style){
    case 'jig':   return {armL:'hips', armR:'hips', legL:[.12 + 1.05*up, -1.45*up], legR:[.12 + 1.05*dn, -1.45*dn], bob:-Math.abs(s1)*26*amp, lean:.1*s1, swirl:.6*s1, tilt:.06*s1, headY:-Math.abs(c1)*4};
    case 'twirl': { const k = Math.cos(a*.22); return {armL:[1.75 + .25*s1, .25], armR:[1.75 - .25*s1, .25], legL:[.1 + .2*up, 0], legR:[.1 + .2*dn, 0], bob:-Math.abs(s1)*16*amp, turn:k, swirl:Math.sin(a*.22)*.95, flare:24, tilt:.08*s2}; }
    case 'sway':  return {armL:[2.6 + .2*s2, .35*s2], armR:[2.6 - .2*s2, -.35*s2], legL:[.1 + .25*up, -.3*up], legR:[.1 + .25*dn, -.3*dn], bob:-Math.abs(s1)*14*amp, lean:.2*s2, swirl:.8*s2, tilt:-.1*s2};
    case 'flail': return {armL:[2.2 + .7*s1, .6*c1], armR:[1.3 - .7*s1, -.5*c1], legL:[.16 + .7*up, -.2], legR:[.16 + .7*dn, -.2], bob:-Math.abs(s1)*30*amp, lean:.14*c1, swirl:.9*c1, tilt:.12*s1, headY:-Math.abs(s1)*6};
    case 'stomp': return {armL:[.9 + .7*up, -1.7], armR:[.9 + .7*dn, -1.7], legL:[.1 + .5*up, -.9*up], legR:[.1 + .5*dn, -.9*dn], bob:-Math.abs(s1)*18*amp, lean:.06*s1, swirl:.4*s1};
    case 'tired': return {armL:[.3 + .15*s1, .25], armR:[.3 - .15*s1, .25], legL:[.08 + .14*up, -.2*up], legR:[.08 + .14*dn, -.2*dn], bob:-Math.abs(s1)*7*amp, lean:.12 + .05*s1, swirl:.3*s1, tilt:.14 + .05*s2, headY:8};
    default:      return {armL:[2.35 + .5*s1, .5*c1], armR:[2.35 - .5*s1, -.5*c1], legL:[.14 + .6*up, -.25*up], legR:[.14 + .6*dn, -.25*dn], bob:-Math.abs(s1)*36*amp, lean:.16*s2, swirl:.85*s1, tilt:.1*s1, headY:-Math.abs(s1)*6};  // wild
  }
}
// the same for Mauricio's full-body rig (MAU.mauFull arms carry a gesture)
function danceMau(style, t, ph = 0, sp = 1){
  const a = t*8.6*sp + ph, s1 = Math.sin(a), s2 = Math.sin(a*.5);
  if (style === 'tired') return {armL:[.3 + .1*s1, .2, 'open'], armR:[.3 - .1*s1, .2, 'open'], lean:.08 + .04*s1, tilt:.1};
  return {armL:[2.5 + .35*s1, .3*s1, 'fist'], armR:[2.5 - .35*s1, -.3*s1, 'fist'], lean:.1*s2, tilt:.08*s1, headY:-Math.abs(s1)*8, bob:-Math.abs(s1)*26};
}

window.CAST = {toon, CH, EXPR, ARMS, mixArm, armOf, folk, folkRandom, dance, danceMau, LEGS, FOLK_PAL, shadeHex};

})();
