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
  sailor2:  {kind:'sailor', skin:'#E2A97E', hair:'#1C1410', cheek:'#D98870', brow:'#1C1410', stripes:'#22307A', pants:'#2C3550', sw:70, hw:66, legW:26, nose:true},
};

// arm presets: [shoulder angle (0 = straight down, + = outward/up), elbow bend]
const ARMS = {
  down:[.16,.04], relax:[.22,-.18], hips:[.75,-1.9], book:[.32,-2.05], point:[2.05,-.15], pointHi:[2.5,-.1],
  fwd:[1.62,.1], wipe:[2.8,1.5], fist:[.4,-.9], up:[2.75,.15], wave:[2.3,.45], chin:[.3,-2.5],
  whoa:[2.35,1.35], shrug:[.8,1.3], explain:[.55,-1.6], hush:[.25,-2.75], torch:[1.35,-.25],
  pin:[.3,-2.41], pointDown:[.55,.2], pointSide:[1.75,-.05], tap:[1.0,-1.0], drink:[2.4,-3.97], conduct:[1.9,-.9], hold:[.5,-1.25], present:[1.25,-.55], cling:[2.9,.05], ride:[1.15,.35],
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
function shadeHex(h, k){ const A=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]; const B=k>=0?[255,255,255]:[0,0,0]; const t=Math.abs(k); return 'rgb('+A.map((a,i)=>Math.round(a+(B[i]-a)*t)).join(',')+')'; }
function rrectT(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function ln(c, pts, w, col){ c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.lineWidth=w; c.strokeStyle=col; c.lineCap='round'; c.lineJoin='round'; c.stroke(); }
function limb(c, pts, w, col){ ln(c, pts, w+10, OUTLINE); ln(c, pts, w, col); }

function toon(c, sp, x, y, s, p = {}){
  const S = typeof sp === 'string' ? CH[sp] : sp;
  const E = EXPR[p.expr || 'neutral'] || EXPR.neutral;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (p.flip) c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const crew = S.kind === 'crew';
  const off = S.kind !== 'mau' && !crew;
  const sw = S.sw, hw = S.hw;
  const shY = -345, hemY = off ? -160 : -170;
  // shadow
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, 90, 14, 0, 0, Math.PI*2); c.fill(); }
  // legs
  const legCol = (S.kind === 'mau' || crew) ? S.pants : (S.kind === 'sailor' ? S.pants : S.uni);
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
  const sleeve = crew ? S.shirt : S.kind === 'mau' ? S.jacket : (S.kind === 'sailor' ? '#F4F4F4' : S.uni);
  const fore = crew ? (S.short ? S.skin : S.shirt) : S.kind === 'mau' ? S.skin : (S.kind === 'sailor' ? S.skin : S.uni);
  const armW = off ? 30 : crew ? 18 : 16;
  const drawArm = A => { limb(c, [[A.sx, A.sy], [A.ex, A.ey]], armW+ (off?0:6), sleeve); limb(c, [[A.ex, A.ey], [A.hx, A.hy]], armW, fore);
   };
  // torso
  c.fillStyle = crew ? S.shirt : off ? (S.kind === 'sailor' ? '#F4F4F4' : S.uni) : S.jacket;
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-sw+14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY+20);
  c.lineTo(-hw, hemY); c.lineTo(hw, hemY); c.lineTo(sw, shY+20); c.quadraticCurveTo(sw, shY, sw-14, shY); c.closePath();
  c.fill();
  if (S.kind === 'sailor'){ c.save(); c.clip(); c.fillStyle = S.stripes; for (let yy = shY+8; yy < hemY; yy += 22) c.fillRect(-sw-4, yy, sw*2+8, 9); c.restore(); }
  c.stroke();
  if (crew){ crewBody(c, S, sw, hw, shY, hemY); }
  else if (S.kind === 'mau'){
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
  if (p.pointer || p.pointerL){
    const A = p.pointerL ? AL : AR, L = p.pointerLen || 260; const tx = A.hx + A.dir[0]*L, ty = A.hy + A.dir[1]*L;
    limb(c, [[A.hx - A.dir[0]*20, A.hy - A.dir[1]*20], [tx, ty]], 7, CH.mauricio.pointer);
    ln(c, [[A.hx + A.dir[0]*(L-26), A.hy + A.dir[1]*(L-26)], [tx, ty]], 9, OUTLINE);
  }
  for (const A of [AL, AR]){ c.fillStyle = S.kind === 'mau' ? '#FFFFFF' : S.skin; c.lineWidth = 5; if (p.hold && A === AR) p.hold(c, A.hx, A.hy); if (p.holdL && A === AL) p.holdL(c, A.hx, A.hy); c.strokeStyle = OUTLINE; c.beginPath(); c.arc(A.hx, A.hy, off ? 17 : 15, 0, Math.PI*2); c.fill(); c.stroke(); }
  // neck
  c.fillStyle = S.skin; c.lineWidth = 5; c.beginPath(); c.rect(-13, shY-28, 26, 30); c.fill(); c.stroke();
  // head
  c.save(); c.translate(p.headX || 0, -450 + (p.headY || 0)); c.rotate(p.tilt || 0);
  head(c, S, E, p);
  c.restore();
  c.restore();
}

function head(c, S, E, p){
  const crew = S.kind === 'crew';
  const off = S.kind !== 'mau' && !crew;
  c.strokeStyle = OUTLINE; c.lineWidth = 5;
  if (off){ for (const sx of [-1, 1]){ c.fillStyle = S.skin; c.beginPath(); c.ellipse(sx*86, 6, 15, 20, 0, 0, Math.PI*2); c.fill(); c.stroke(); } }
  c.fillStyle = S.skin; c.beginPath();
  if (off) c.ellipse(0, 0, 84, 92, 0, 0, Math.PI*2); else c.arc(0, 0, 90, 0, Math.PI*2);
  c.fill(); c.stroke();
  // hair
  if (crew){ crewHair(c, S); }
  else if (S.kind === 'mau'){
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
    const by = ey - er - 14 + E.brow[2] + (sx > 0 ? -5 : 0) - (p.browUp || 0);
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
  // ---- viseme lip sync: parametric lips [w,h,c,r,tT,tB] (tools/lipsync.py) tinted by the expression ----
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
    if (b.c < 0){ c.lineWidth = 3; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*(w - 1), cy + cc - 1); c.lineTo(sx*(w + 3), cy + cc - 4); c.stroke(); } }
    m = null;
  } else if (V && p.mouth && V[1] <= 1.6 && V[0] < 18.5 && !['grin','o','shout','teeth'].includes(E.mouth)){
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
  if (crew) crewHat(c, S, p);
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


// ---------- crew extras (hard hats, miners, fishermen) ----------
function crewBody(c, S, sw, hw, shY, hemY){
  c.save(); c.lineWidth = 5; c.strokeStyle = OUTLINE;
  // collar
  c.fillStyle = S.collar || S.shirt; c.beginPath(); c.moveTo(-26, shY); c.lineTo(0, shY+30); c.lineTo(26, shY); c.closePath(); c.fill(); c.stroke();
  if (S.overall){ // bib overalls
    c.fillStyle = S.overall; c.beginPath(); c.moveTo(-hw+12, hemY); c.lineTo(-38, shY+96); c.lineTo(38, shY+96); c.lineTo(hw-12, hemY); c.closePath(); c.fill(); c.stroke();
    ln(c, [[-34, shY+100], [-sw+20, shY+6]], 9, OUTLINE); ln(c, [[-34, shY+100], [-sw+20, shY+6]], 5, S.overall);
    ln(c, [[34, shY+100], [sw-20, shY+6]], 9, OUTLINE); ln(c, [[34, shY+100], [sw-20, shY+6]], 5, S.overall);
    c.fillStyle = '#E8B931'; for (const sx of [-1,1]){ c.beginPath(); c.arc(sx*30, shY+104, 6, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke(); }
    c.lineWidth = 4; c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.rect(-20, shY+120, 40, 30); c.fill(); c.stroke();
  }
  if (S.vest){ // hi-vis vest with reflective bands
    for (const sx of [-1,1]){ c.fillStyle = S.vest; c.beginPath(); c.moveTo(sx*24, shY); c.lineTo(sx*(sw-6), shY+14); c.lineTo(sx*(hw-2), hemY); c.lineTo(sx*10, hemY); c.lineTo(sx*10, shY+40); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#E9EEF2'; for (const yy of [shY+110, shY+150]){ c.fillRect(-hw+4, yy, hw*2-8, 10); }
    c.strokeStyle = OUTLINE; c.lineWidth = 3; for (const yy of [shY+110, shY+150]){ c.strokeRect(-hw+4, yy, hw*2-8, 10); }
  }
  if (S.flannel){ c.globalAlpha = .28; c.strokeStyle = S.flannel; c.lineWidth = 6; for (let x = -sw; x < sw; x += 22){ c.beginPath(); c.moveTo(x, shY); c.lineTo(x, hemY); c.stroke(); } for (let y = shY+10; y < hemY; y += 22){ c.beginPath(); c.moveTo(-sw, y); c.lineTo(sw, y); c.stroke(); } c.globalAlpha = 1; }
  if (S.suit){ // jacket over a white shirt and tie
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-28, shY); c.lineTo(0, shY+96); c.lineTo(28, shY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.tie || '#8E1B1B'; c.beginPath(); c.moveTo(-9, shY+8); c.lineTo(9, shY+8); c.lineTo(13, shY+86); c.lineTo(0, shY+100); c.lineTo(-13, shY+86); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = shadeHex(S.shirt, -.18); for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*28, shY); c.lineTo(sx*4, shY+104); c.lineTo(sx*22, shY+70); c.lineTo(sx*44, shY+26); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#111'; for (const by of [shY+130, shY+158]){ c.beginPath(); c.arc(0, by, 5, 0, Math.PI*2); c.fill(); }
    ln(c, [[0, shY+104], [0, hemY]], 3, OUTLINE);
    if (S.pocket){ c.fillStyle = S.pocket; c.beginPath(); c.moveTo(-50, shY+66); c.lineTo(-30, shY+60); c.lineTo(-34, shY+74); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); }
  }
  if (S.sweater){ // ribbed roll neck + hem
    c.fillStyle = shadeHex(S.shirt, -.15); rrectT(c, -34, shY-10, 68, 26, 10); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 3; for (let x = -26; x <= 26; x += 9){ c.beginPath(); c.moveTo(x, shY-6); c.lineTo(x, shY+12); c.stroke(); }
    c.fillStyle = shadeHex(S.shirt, -.15); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillRect(-hw+2, hemY-20, hw*2-4, 20); c.strokeRect(-hw+2, hemY-20, hw*2-4, 20);
  }
  if (S.uniform){ // police / guard shirt: pockets, badge, epaulettes
    c.fillStyle = S.collar || shadeHex(S.shirt, -.2); c.beginPath(); c.moveTo(-30, shY); c.lineTo(0, shY+34); c.lineTo(30, shY); c.closePath(); c.fill(); c.stroke();
    if (S.tie){ c.fillStyle = S.tie; c.beginPath(); c.moveTo(-7, shY+10); c.lineTo(7, shY+10); c.lineTo(9, shY+70); c.lineTo(0, shY+80); c.lineTo(-9, shY+70); c.closePath(); c.fill(); c.stroke(); }
    c.lineWidth = 4; for (const sx of [-1, 1]){ c.fillStyle = shadeHex(S.shirt, -.1); c.beginPath(); c.rect(sx*44 - 18, shY+60, 36, 30); c.fill(); c.stroke(); }
    c.fillStyle = S.badge || '#E8B931'; c.beginPath(); c.moveTo(-44, shY+42); c.lineTo(-34, shY+50); c.lineTo(-37, shY+62); c.lineTo(-51, shY+62); c.lineTo(-54, shY+50); c.closePath(); c.fill(); c.stroke();
    for (const sx of [-1, 1]){ c.save(); c.translate(sx*(sw-24), shY+4); c.rotate(sx*.12); c.fillStyle = shadeHex(S.shirt, -.3); c.fillRect(-22, -7, 44, 14); c.strokeRect(-22, -7, 44, 14); c.restore(); }
    if (S.patch){ c.fillStyle = S.patch; c.beginPath(); c.arc(sw-6, shY+50, 12, 0, Math.PI*2); c.fill(); c.stroke(); }
  }
  if (S.jumpsuit){ // prison jumpsuit: collar, zip, number tag
    c.fillStyle = shadeHex(S.shirt, -.12); c.beginPath(); c.moveTo(-34, shY); c.lineTo(0, shY+40); c.lineTo(34, shY); c.lineTo(22, shY-4); c.lineTo(0, shY+22); c.lineTo(-22, shY-4); c.closePath(); c.fill(); c.stroke();
    ln(c, [[0, shY+40], [0, hemY]], 3, OUTLINE);
    c.fillStyle = '#FFFFFF'; c.lineWidth = 4; c.beginPath(); c.rect(14, shY+64, 44, 24); c.fill(); c.stroke();
    c.fillStyle = '#111'; c.font = 'bold 15px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.num || '2003', 36, shY+77);
  }
  if (S.coat){ // field jacket with pockets
    c.lineWidth = 4; for (const sx of [-1, 1]){ c.fillStyle = shadeHex(S.shirt, -.12); c.beginPath(); c.rect(sx*36 - 22, shY+110, 44, 36); c.fill(); c.stroke(); c.beginPath(); c.moveTo(sx*36-22, shY+122); c.lineTo(sx*36+22, shY+122); c.stroke(); }
    ln(c, [[0, shY+30], [0, hemY]], 3, OUTLINE);
    c.fillStyle = S.collar || '#6B4F2A'; c.beginPath(); c.moveTo(-40, shY-4); c.lineTo(0, shY+30); c.lineTo(40, shY-4); c.lineTo(30, shY-14); c.lineTo(0, shY+12); c.lineTo(-30, shY-14); c.closePath(); c.fill(); c.stroke();
  }
  if (S.belt){ c.fillStyle = '#3B2A1E'; c.fillRect(-hw+2, hemY-22, hw*2-4, 16); c.strokeStyle = OUTLINE; c.lineWidth = 4; c.strokeRect(-hw+2, hemY-22, hw*2-4, 16); c.fillStyle = '#E8B931'; c.fillRect(-8, hemY-22, 16, 16); }
  c.restore();
}
function crewHair(c, S){
  c.fillStyle = S.hair; c.strokeStyle = OUTLINE; c.lineWidth = 5;
  // sideburns + back hair peeking under the hat
  for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*88, -46); c.quadraticCurveTo(sx*98, -8, sx*84, 22); c.quadraticCurveTo(sx*74, -10, sx*62, -46); c.closePath(); c.fill(); c.stroke(); }
  if (S.bangs){ c.beginPath(); c.moveTo(-60, -52); c.quadraticCurveTo(-40, -22, -18, -44); c.quadraticCurveTo(0, -20, 20, -46); c.quadraticCurveTo(44, -26, 62, -52); c.closePath(); c.fill(); c.stroke(); }
  if (S.beard){ c.fillStyle = S.hair; c.beginPath(); c.moveTo(-82, 20); c.quadraticCurveTo(-70, 96, 0, 98); c.quadraticCurveTo(70, 96, 82, 20); c.quadraticCurveTo(60, 62, 30, 60); c.quadraticCurveTo(0, 50, -30, 60); c.quadraticCurveTo(-60, 62, -82, 20); c.closePath(); c.fill(); c.stroke(); }
}
function crewHat(c, S, p){
  c.save(); c.lineWidth = 5; c.strokeStyle = OUTLINE;
  const col = S.hatC || '#F4C430', dk = S.hatD || 'rgba(0,0,0,.18)';
  if (S.hat === 'hard' || S.hat === 'miner'){
    c.fillStyle = col; c.beginPath(); c.moveTo(-90, -46); c.bezierCurveTo(-96, -150, 96, -150, 90, -46); c.closePath(); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.moveTo(-90, -46); c.bezierCurveTo(-96, -150, 96, -150, 90, -46); c.closePath(); c.clip();
    c.fillStyle = dk; c.fillRect(-13, -150, 26, 110); c.restore();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-44, -106, 22, 9, -.6, 0, Math.PI*2); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(0, -46, 112, 18, 0, 0, Math.PI*2); c.fill(); c.stroke();
    if (S.hat === 'miner'){
      const on = p.lamp ?? 1;
      if (on > 0){ const g = c.createRadialGradient(0, -86, 0, 0, -86, 120); g.addColorStop(0, `rgba(255,240,170,${.75*on})`); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(-120, -206, 240, 240); }
      c.fillStyle = '#555'; c.beginPath(); c.rect(-24, -108, 48, 40); c.fill(); c.stroke();
      c.fillStyle = on > 0 ? '#FFF6C8' : '#BFC4C8'; c.beginPath(); c.arc(0, -88, 15, 0, Math.PI*2); c.fill(); c.stroke();
    }
    if (S.logo){ c.fillStyle = S.logo; c.beginPath(); c.arc(40, -84, 12, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke(); }
  } else if (S.hat === 'cap'){
    c.fillStyle = col; c.beginPath(); c.moveTo(-90, -40); c.bezierCurveTo(-96, -142, 96, -142, 90, -40); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.hatD || '#FFFFFF'; c.beginPath(); c.moveTo(-60, -112); c.bezierCurveTo(-30, -136, 30, -136, 60, -112); c.lineTo(52, -70); c.lineTo(-52, -70); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = col; c.beginPath(); c.moveTo(-96, -42); c.quadraticCurveTo(0, -60, 96, -42); c.quadraticCurveTo(118, -30, 132, -18); c.quadraticCurveTo(40, -36, -96, -42); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = OUTLINE; c.beginPath(); c.arc(0, -128, 6, 0, Math.PI*2); c.fill();
    if (S.capText){ c.fillStyle = S.capTextC || '#FFFFFF'; c.font = '900 40px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.capText, 0, -96); }
  } else if (S.hat === 'bucket'){
    c.fillStyle = col; c.beginPath(); c.moveTo(-70, -60); c.bezierCurveTo(-74, -150, 74, -150, 70, -60); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = dk; c.fillRect(-71, -78, 142, 16);
    c.fillStyle = col; c.beginPath(); c.moveTo(-72, -64); c.lineTo(72, -64); c.lineTo(118, -28); c.quadraticCurveTo(0, -12, -118, -28); c.closePath(); c.fill(); c.stroke();
    // fishing lures
    c.fillStyle = '#E74C3C'; c.beginPath(); c.ellipse(36, -98, 10, 6, .5, 0, Math.PI*2); c.fill(); c.lineWidth = 3; c.stroke();
    c.fillStyle = '#F1C40F'; c.beginPath(); c.ellipse(-30, -104, 9, 5, -.4, 0, Math.PI*2); c.fill(); c.stroke();
  } else if (S.hat === 'beanie'){
    const rib = S.hatD || shadeHex(col, -.25);
    c.fillStyle = col; c.beginPath(); c.moveTo(-92, -40); c.bezierCurveTo(-100, -168, 100, -168, 92, -40); c.closePath(); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.moveTo(-92, -40); c.bezierCurveTo(-100, -168, 100, -168, 92, -40); c.closePath(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 4; for (let x = -80; x <= 80; x += 20){ c.beginPath(); c.moveTo(x, -150); c.quadraticCurveTo(x*1.06, -90, x*1.04, -40); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-36, -118, 26, 10, -.5, 0, Math.PI*2); c.fill(); c.restore();
    c.strokeStyle = OUTLINE; c.fillStyle = rib; c.beginPath(); c.moveTo(-98, -36); c.quadraticCurveTo(0, -56, 98, -36); c.lineTo(96, -72); c.quadraticCurveTo(0, -92, -96, -72); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let x = -88; x <= 88; x += 12){ c.beginPath(); c.moveTo(x, -42 - (1-(x/96)**2)*16); c.lineTo(x, -70 - (1-(x/96)**2)*16); c.stroke(); }
    if (S.pom){ c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillStyle = S.pom; c.beginPath(); c.arc(0, -150, 22, 0, Math.PI*2); c.fill(); c.stroke(); }
  } else if (S.hat === 'fedora'){
    const band = S.hatD || '#1E1A18';
    c.fillStyle = col; c.beginPath(); c.moveTo(-150, -52); c.quadraticCurveTo(-120, -30, 0, -32); c.quadraticCurveTo(120, -30, 150, -52); c.quadraticCurveTo(120, -74, 0, -72); c.quadraticCurveTo(-120, -74, -150, -52); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-72, -60); c.bezierCurveTo(-80, -150, -40, -168, -12, -150); c.quadraticCurveTo(0, -140, 12, -150); c.bezierCurveTo(40, -168, 80, -150, 72, -60); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = band; c.beginPath(); c.moveTo(-74, -62); c.quadraticCurveTo(0, -50, 74, -62); c.lineTo(76, -86); c.quadraticCurveTo(0, -74, -76, -86); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -142); c.quadraticCurveTo(4, -116, 0, -92); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-40, -124, 18, 8, -.6, 0, Math.PI*2); c.fill();
    if (S.feather){ c.fillStyle = S.feather; c.strokeStyle = OUTLINE; c.lineWidth = 3; c.beginPath(); c.ellipse(56, -88, 8, 20, .6, 0, Math.PI*2); c.fill(); c.stroke(); }
  } else if (S.hat === 'police' || S.hat === 'guard'){
    const top = col, band = S.hatD || (S.hat === 'police' ? '#E9E9E9' : '#1A1F2C');
    c.translate(0, -12);
    c.fillStyle = top; c.beginPath(); c.moveTo(-98, -56); c.bezierCurveTo(-128, -116, -60, -142, 0, -140); c.bezierCurveTo(60, -142, 128, -116, 98, -56); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-30, -114, 40, 10, -.15, 0, Math.PI*2); c.fill();
    c.fillStyle = band; c.beginPath(); c.rect(-88, -76, 176, 24); c.fill(); c.stroke();
    if (S.hat === 'police'){ c.fillStyle = '#1F2D5C'; for (let x = -84; x < 88; x += 24){ c.fillRect(x, -76, 12, 12); c.fillRect(x+12, -64, 12, 12); } c.strokeRect(-88, -76, 176, 24); }
    c.fillStyle = S.badge || '#E8B931'; c.beginPath(); c.moveTo(0, -112); c.lineTo(14, -100); c.lineTo(10, -84); c.lineTo(-10, -84); c.lineTo(-14, -100); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke();
    c.lineWidth = 5; c.fillStyle = '#0B0E14'; c.beginPath(); c.moveTo(-82, -54); c.quadraticCurveTo(0, -24, 82, -54); c.closePath(); c.fill(); c.stroke();
  } else if (S.hat === 'flat'){
    c.fillStyle = col; c.beginPath(); c.moveTo(-94, -40); c.bezierCurveTo(-104, -120, -30, -134, 30, -124); c.bezierCurveTo(90, -116, 112, -84, 96, -44); c.closePath(); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.moveTo(-94, -40); c.bezierCurveTo(-104, -120, -30, -134, 30, -124); c.bezierCurveTo(90, -116, 112, -84, 96, -44); c.closePath(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 3; for (let i = -6; i < 8; i++){ c.beginPath(); c.moveTo(-110 + i*24, -140); c.lineTo(-60 + i*24, -30); c.stroke(); c.beginPath(); c.moveTo(-110, -130 + i*14); c.lineTo(110, -100 + i*14); c.stroke(); } c.restore();
    c.strokeStyle = OUTLINE; c.lineWidth = 5; c.fillStyle = S.hatD || shadeHex(col, -.2); c.beginPath(); c.moveTo(-40, -42); c.quadraticCurveTo(60, -58, 120, -40); c.quadraticCurveTo(70, -22, -30, -30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = OUTLINE; c.beginPath(); c.arc(-6, -122, 5, 0, Math.PI*2); c.fill();
  } else if (S.hat === 'beret'){
    c.fillStyle = col; c.beginPath(); c.ellipse(-14, -84, 104, 40, -.18, 0, Math.PI*2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-44, -100, 30, 9, -.3, 0, Math.PI*2); c.fill();
    c.fillStyle = col; c.beginPath(); c.moveTo(-6, -122); c.lineTo(0, -140); c.lineTo(6, -122); c.closePath(); c.fill(); c.stroke();
  } else if (S.hat === 'hair'){
    const hc = S.hair, hl = S.hairL || shadeHex(S.hair, .25);
    c.fillStyle = hc; c.beginPath(); c.moveTo(-90, -4); c.bezierCurveTo(-104, -96, -40, -124, 10, -118); c.bezierCurveTo(70, -122, 108, -92, 92, -6);
    c.quadraticCurveTo(82, -50, 50, -62); c.quadraticCurveTo(10, -50, -20, -66); c.quadraticCurveTo(-60, -56, -78, -38); c.quadraticCurveTo(-86, -24, -90, -4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = hl; c.lineWidth = 7; c.beginPath(); c.moveTo(-50, -96); c.quadraticCurveTo(0, -112, 46, -104); c.stroke();
    c.strokeStyle = OUTLINE; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, -66); c.quadraticCurveTo(-26, -90, -10, -112); c.stroke();
  } else if (S.hat === 'cowboy'){
    c.fillStyle = col; c.beginPath(); c.moveTo(-64, -60); c.bezierCurveTo(-70, -170, -10, -140, 0, -150); c.bezierCurveTo(10, -140, 70, -170, 64, -60); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = dk; c.fillRect(-64, -84, 128, 18);
    c.fillStyle = col; c.beginPath(); c.moveTo(-150, -70); c.quadraticCurveTo(-120, -46, 0, -52); c.quadraticCurveTo(120, -46, 150, -70); c.quadraticCurveTo(120, -30, 0, -34); c.quadraticCurveTo(-120, -30, -150, -70); c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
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
// cast for this short: YOU (the viewer's body) and a baby — nobody is bald
Object.assign(CH, {
  you:  {kind:'crew', skin:'#FFFFFF', hair:'#3A2618', cheek:'#F2A08F', shirt:'#8A9099', pants:'#2F3B52', sweater:true, hat:'cap', hatC:'#E0322B', hatD:'#E0322B', capText:'YOU', sw:66, hw:64, legW:22, shoes:'#F2F2F2'},
  baby: {kind:'crew', skin:'#FFFFFF', hair:'#C8A060', cheek:'#F7A6A0', shirt:'#8FD3F4', pants:'#8FD3F4', hat:'beanie', hatC:'#FFD23F', pom:'#FFFFFF', sw:62, hw:66, legW:20, shoes:'#8FD3F4'},
});
window.toon = toon; window.CH = CH; window.mouthAt = mouthAt; window.blinkAt = blinkAt;
