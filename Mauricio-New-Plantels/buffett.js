'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — Warren Buffett, full body, in the guest-cast style
//  (same proportions and outline as cast.js: feet at y=0, shoulders −345, head centre −450, head ≈ 1/3 of height).
//  One character that ages from 6 to 96: the look changes with `age`.
//
//    BUF.full(c, x, feetY, s, {age, expr, armL, armR, talk, blink, t, tilt, look, hold, walk, cane})
//      age   6..96 · 8 boy (vest) · 15 paperboy (newsboy cap + satchel) · 23–40 dark hair, heavy black glasses
//            45–60 greying · 66 grey, the classic navy suit + red tie · 82–96 white hair, hunched, bigger ears
//      expr  neutral happy grin talk wow think smug proud sad calm deadpan
//      arms  down relax hips point pointHi wave fwd hold give thumbs up chin present
//      hold  (c, handX, handY) => {...} draws a prop in the right hand (in body units)
//    BUF.look(age)  → the palette/outfit for that age (used by the thumbnail/portrait code)
// =====================================================================
(function(){
const OL = '#111111', TAU = Math.PI*2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a)*t;
const sm = (a, b, x) => { const t = clamp((x - a)/(b - a)); return t*t*(3 - 2*t); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };

const ARMS = {
  down:[.16,.04], relax:[.22,-.18], hips:[.75,-1.9], point:[2.05,-.15], pointHi:[2.5,-.1], wave:[2.3,.45],
  fwd:[1.62,.1], hold:[.42,-1.62], give:[1.3,-.35], thumbs:[.55,-1.75], up:[2.75,.15], chin:[.3,-2.5], present:[1.15,-.25], cane:[.42,-.55], bikeR:[.32,.93], bikeL:[-1.08,.1],
};
const EXPR = {
  neutral:{brow:[0,0,0], eyes:'n', mouth:'smile'},
  happy:  {brow:[-.06,-.06,-5], eyes:'n', mouth:'smile2'},
  grin:   {brow:[-.08,-.08,-8], eyes:'happy', mouth:'grin'},
  talk:   {brow:[0,0,-2], eyes:'n', mouth:'smile'},
  wow:    {brow:[-.12,-.12,-18], eyes:'w', mouth:'o'},
  think:  {brow:[.16,-.22,-6], eyes:'n', mouth:'flat', look:[.6,-.6]},
  smug:   {brow:[.1,-.18,-2], eyes:'half', mouth:'smirk'},
  proud:  {brow:[-.05,-.05,-4], eyes:'half', mouth:'smile2'},
  sad:    {brow:[-.38,-.38,2], eyes:'n', mouth:'sad'},
  calm:   {brow:[.04,.04,0], eyes:'half', mouth:'smile'},
  deadpan:{brow:[.22,.22,6], eyes:'half', mouth:'flat'},
};

function look(age){
  const kid = age < 13, paper = age >= 13 && age < 19, oldK = sm(50, 92, age);
  const hair = age < 30 ? '#5C3A22' : age < 46 ? mixc('#4E3A2C', '#857A70', sm(30, 46, age)) : age < 64 ? mixc('#857A70', '#C9C9C9', sm(46, 64, age)) : mixc('#CFCFCF', '#F5F5F2', sm(64, 86, age));
  return {
    kid, paper, oldK, hair, hairL: mixc(hair, '#ffffff', .25),
    skin: mixc('#F6CBA8', '#EDBE9C', oldK), cheek: '#EE9B86',
    brow: age < 50 ? mixc(hair, '#000000', .35) : mixc('#5a4a3e', '#E2E2E2', sm(50, 84, age)),
    glasses: age >= 17,
    jacket: kid ? '#8A6845' : paper ? '#E9E1CC' : age < 50 ? '#3A4254' : age < 80 ? '#2F3A55' : '#4D5566',
    jacketL: kid ? '#A07D57' : paper ? '#F4EEDD' : age < 50 ? '#4A5367' : age < 80 ? '#3C4868' : '#5E6677',
    shirt: kid ? '#F4F1E6' : '#FFFFFF', tie: kid ? '#B3343A' : paper ? null : '#C0262D',
    pants: kid ? '#6E5536' : paper ? '#56657A' : age < 50 ? '#333A4A' : age < 80 ? '#28324A' : '#454C5C',
    shoes: kid ? '#4A2E1A' : '#141414',
    sw: kid ? 58 : paper ? 66 : lerp(74, 70, oldK), hw: kid ? 62 : 68, legW: kid ? 22 : 26,
    k: kid ? lerp(.74, .86, sm(6, 12, age)) : paper ? .94 : 1,                 // overall height
  };
}

function ln(c, pts, w, col){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function limb(c, pts, w, col){ ln(c, pts, w + 10, OL); ln(c, pts, w, col); }
const armOf = a => (Array.isArray(a) ? a : ARMS[a]) || ARMS.down;

function full(c, x, y, s, p = {}){
  const age = clamp(p.age ?? 66, 6, 96), L = look(age), E = EXPR[p.expr || 'neutral'] || EXPR.neutral, t = p.t || 0;
  const hunch = L.oldK*22;
  c.save(); c.translate(x, y); c.scale(s*L.k, s*L.k); if (p.flip) c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const shY = -345 + hunch*.4, hemY = L.kid ? -170 : -160, sw = L.sw, hw = L.hw;
  // ---------- bicycle (paperboy): wheels on the ground, body lifted onto the saddle, legs pedal
  if (p.bike){ const ph = t*9, wr = 92;
    for (const wx of [-150, 150]){ c.lineWidth = 10; c.strokeStyle = OL; c.beginPath(); c.arc(wx, -wr, wr, 0, TAU); c.stroke(); c.lineWidth = 3; for (let k = 0; k < 8; k++){ const a = k/8*TAU + ph*.5; c.beginPath(); c.moveTo(wx, -wr); c.lineTo(wx + Math.cos(a)*wr, -wr + Math.sin(a)*wr); c.stroke(); } }
    limb(c, [[-150, -wr], [-20, -wr - 10], [110, -250], [-60, -250], [-20, -wr - 10]], 9, '#C0392B'); limb(c, [[110, -250], [150, -wr]], 9, '#C0392B');
    limb(c, [[110, -250], [124, -300], [150, -300]], 8, '#555555'); limb(c, [[-60, -250], [-66, -270]], 8, '#555555'); c.fillStyle = '#222'; c.beginPath(); c.ellipse(-70, -274, 34, 11, 0, 0, TAU); c.fill(); }
  if (p.bike) c.translate(-40, -110);
  // ---------- legs + shoes
  const step = p.walk ? Math.sin(p.walk)*16 : 0;
  if (p.bike){ const ph = t*9; for (const sx of [-1, 1]){ const a = ph + (sx > 0 ? Math.PI : 0), px = 20 + Math.cos(a)*34, py = 30 + Math.sin(a)*34; const hx = sx*18, hy = hemY + 10, kx = (hx + px)/2 + 46, ky = (hy + py)/2 - 20;
      limb(c, [[hx, hy], [kx, ky], [px, py]], L.legW, L.pants); c.fillStyle = L.shoes; c.lineWidth = 5; c.strokeStyle = OL; c.beginPath(); c.ellipse(px + 12, py + 4, 28, 14, 0, 0, TAU); c.fill(); c.stroke(); } }
  else for (const sx of [-1, 1]){ const st = sx*step; limb(c, [[sx*26, hemY + 10], [sx*28 + st, -26]], L.legW, L.pants);
    if (L.kid){ limb(c, [[sx*28 + st, -64], [sx*28 + st, -26]], L.legW - 2, '#F4F1E6'); }
    c.fillStyle = L.shoes; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(sx*34 + st + sx*6, -12, 34, 17, 0, 0, TAU); c.fill(); c.stroke(); }
  if (p.cane){ limb(c, [[118, -2], [112, -210]], 9, '#6B4A2B'); }
  // ---------- torso (jacket / vest / paperboy shirt)
  c.fillStyle = L.jacket; c.strokeStyle = OL; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-sw + 8, shY + 6); c.quadraticCurveTo(-sw - 4, shY + 50, -hw, hemY); c.lineTo(hw, hemY); c.quadraticCurveTo(sw + 4, shY + 50, sw - 8, shY + 6); c.quadraticCurveTo(0, shY - 14, -sw + 8, shY + 6); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = L.jacketL; c.globalAlpha = .55; c.fillRect(-hw, shY - 20, 22, hemY - shY + 30); c.globalAlpha = 1;
  if (L.paper){ c.fillStyle = '#C9BEA4'; for (let yy = shY + 20; yy < hemY; yy += 26) c.fillRect(-hw, yy, hw*2, 3); }                // shirt stripes
  c.restore();
  // shirt V, tie, lapels
  if (L.kid){
    c.fillStyle = L.shirt; c.beginPath(); c.moveTo(-26, shY); c.lineTo(0, shY + 52); c.lineTo(26, shY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = L.tie; c.beginPath(); c.moveTo(0, shY + 12); c.lineTo(-18, shY + 2); c.lineTo(-18, shY + 22); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, shY + 12); c.lineTo(18, shY + 2); c.lineTo(18, shY + 22); c.closePath(); c.fill(); c.stroke();
    for (const by of [shY + 80, shY + 120]){ c.fillStyle = '#E8D6A8'; c.beginPath(); c.arc(0, by, 6, 0, TAU); c.fill(); c.stroke(); }
  } else if (L.paper){
    c.fillStyle = L.shirt; c.beginPath(); c.moveTo(-24, shY); c.lineTo(0, shY + 40); c.lineTo(24, shY); c.closePath(); c.fill(); c.stroke();
    for (const sx of [-1, 1]) limb(c, [[sx*30, shY + 4], [sx*34, hemY]], 8, '#7A3B2A');                        // suspenders
    limb(c, [[-sw + 14, shY + 10], [hw - 6, hemY - 30]], 14, '#6B4A2B');                                       // satchel strap
    c.save(); c.translate(hw + 4, hemY - 30); c.rotate(-.1); c.fillStyle = '#8E6A40'; c.lineWidth = 5; c.beginPath(); c.roundRect(-46, -10, 96, 86, 12); c.fill(); c.stroke();
    c.fillStyle = '#F2EEE2'; for (let i = 0; i < 2; i++){ c.beginPath(); c.roundRect(-38 + i*12, -38 - i*4, 70, 40, 4); c.fill(); c.stroke(); } c.fillStyle = '#8E6A40'; c.beginPath(); c.roundRect(-46, -10, 96, 30, 10); c.fill(); c.stroke(); c.restore();
  } else {
    c.fillStyle = L.shirt; c.beginPath(); c.moveTo(-30, shY); c.lineTo(0, shY + 96); c.lineTo(30, shY); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = L.tie; c.beginPath(); c.moveTo(-9, shY + 16); c.lineTo(9, shY + 16); c.lineTo(14, shY + 104); c.lineTo(0, shY + 124); c.lineTo(-14, shY + 104); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = L.jacketL; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*30, shY - 2); c.lineTo(sx*6, shY + 112); c.lineTo(sx*40, shY + 140); c.lineTo(sx*56, shY + 40); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#E8C547'; for (const by of [shY + 150, shY + 178]){ c.beginPath(); c.arc(-8, by, 5.5, 0, TAU); c.fill(); c.stroke(); }
    if (age > 55){ c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(30, shY + 52); c.lineTo(54, shY + 46); c.lineTo(50, shY + 60); c.closePath(); c.fill(); c.stroke(); }
  }
  // ---------- arms
  const arm = (side, a) => { const A = armOf(a), wob = Math.sin(t*2.2 + side)*.025; const a1 = A[0] + wob, a2 = A[1]; const sx = side*(sw - 10), sy = shY + 22;
    const ex = sx + Math.sin(a1)*side*108, ey = sy + Math.cos(a1)*108, hx = ex + Math.sin(a1 + a2)*side*100, hy = ey + Math.cos(a1 + a2)*100;
    limb(c, [[sx, sy], [ex, ey], [hx, hy]], 24, L.paper ? L.skin : L.jacket);
    if (!L.paper){ const dx = hx - ex, dy = hy - ey, dl = Math.hypot(dx, dy) || 1; ln(c, [[hx - dx/dl*16, hy - dy/dl*16], [hx - dx/dl*4, hy - dy/dl*4]], 22, L.shirt); }
    return {hx, hy, dir:[(hx - ex)/100, (hy - ey)/100]}; };
  const AL = arm(-1, p.armL || 'down'), AR = arm(1, p.armR || 'down');
  for (const A of [AL, AR]){ c.fillStyle = L.skin; c.lineWidth = 5; c.strokeStyle = OL; c.beginPath(); c.arc(A.hx, A.hy, 17, 0, TAU); c.fill(); c.stroke();
    if ((p.armR === 'thumbs' && A === AR) || (p.armL === 'thumbs' && A === AL)){ c.beginPath(); c.roundRect(A.hx - 6, A.hy - 42, 13, 30, 6); c.fill(); c.stroke(); } }
  if (p.hold) p.hold(c, AR.hx, AR.hy, AR, AL);
  // ---------- neck + head
  c.fillStyle = L.skin; c.lineWidth = 5; c.beginPath(); c.rect(-13, shY - 28, 26, 30); c.fill(); c.stroke();
  c.save(); c.translate((p.headX || 0) + hunch*.25, -450 + hunch + (p.headY || 0)); c.rotate((p.tilt || 0) + L.oldK*.04); head(c, age, L, E, p); c.restore();
  c.restore();
}

function head(c, age, L, E, p){
  const t = p.t || 0, oldK = L.oldK, earS = lerp(1, 1.28, oldK)*(L.kid ? .92 : 1);
  c.strokeStyle = OL; c.lineWidth = 5;
  // ears
  for (const sx of [-1, 1]){ c.fillStyle = L.skin; c.beginPath(); c.ellipse(sx*86, 8, 16*earS, 22*earS, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 3.5; c.beginPath(); c.arc(sx*88, 9, 8*earS, sx > 0 ? -1.2 : 1.9, sx > 0 ? 1.2 : 4.3); c.stroke(); c.lineWidth = 5; }
  // face (jowls grow with age)
  const jw = oldK*10;
  c.fillStyle = L.skin; c.beginPath(); c.moveTo(-84, -6); c.bezierCurveTo(-86, -70, -48, -94, 0, -94); c.bezierCurveTo(48, -94, 86, -70, 84, -6);
  c.bezierCurveTo(84 + jw*.4, 46, 60 + jw, 88, 0, 94); c.bezierCurveTo(-60 - jw, 88, -84 - jw*.4, 46, -84, -6); c.closePath(); c.fill(); c.stroke();
  // hair
  const thin = lerp(1, .5, oldK), hl = lerp(-58, -78, sm(36, 92, age));
  if (L.paper){
    c.fillStyle = L.hair; c.beginPath(); c.moveTo(-86, -10); c.bezierCurveTo(-90, -40, -80, -56, -60, -60); c.lineTo(60, -60); c.bezierCurveTo(80, -56, 90, -40, 86, -10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#69788A'; c.beginPath(); c.moveTo(-94, -40); c.bezierCurveTo(-100, -120, -30, -140, 14, -134); c.bezierCurveTo(80, -132, 112, -96, 100, -40); c.bezierCurveTo(40, -58, -40, -58, -94, -40); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#54616F'; c.beginPath(); c.moveTo(-94, -40); c.bezierCurveTo(-30, -60, 50, -58, 100, -40); c.bezierCurveTo(70, -14, -60, -16, -94, -40); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#54616F'; c.beginPath(); c.arc(10, -134, 8, 0, TAU); c.fill(); c.stroke();
  } else {
    c.fillStyle = L.hair; c.beginPath(); c.moveTo(-86, -6);
    c.bezierCurveTo(-96, -84*(.9 + .1*thin), -46, -118*(.86 + .14*thin), 8, -112*(.88 + .12*thin));
    c.bezierCurveTo(64, -114*(.88 + .12*thin), 100, -84, 86, -6);
    c.bezierCurveTo(80, -36, 62, hl + 6, 20, hl);
    c.bezierCurveTo(-10, hl - 8, -36, hl + 4, -52, hl + 14);
    c.bezierCurveTo(-70, -30, -80, -22, -86, -6); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = L.hairL; c.lineWidth = 7; c.beginPath(); c.moveTo(-20, -100*(.88 + .12*thin)); c.quadraticCurveTo(30, -106*(.88 + .12*thin), 66, -88); c.stroke();
    c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(-26, -108*(.88 + .12*thin)); c.quadraticCurveTo(-36, hl - 18, -52, hl + 12); c.stroke();      // side part
    if (L.kid){ c.lineWidth = 4; c.beginPath(); c.moveTo(30, hl); c.quadraticCurveTo(40, hl - 22, 52, hl - 30); c.stroke(); }           // cowlick
    c.lineWidth = 5;
  }
  // wrinkles (forehead, cheeks) with age
  const wa = clamp((age - 34)/56);
  if (wa > 0){ c.strokeStyle = `rgba(17,17,17,${.25 + .45*wa})`; c.lineWidth = 3.5;
    for (let i = 0; i < 1 + Math.floor(wa*2.6); i++){ c.beginPath(); c.moveTo(-28 + i*3, hl + 18 + i*9); c.quadraticCurveTo(0, hl + 13 + i*9, 28 - i*3, hl + 18 + i*9); c.stroke(); }
    for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*30, 24); c.quadraticCurveTo(sx*46, 44, sx*40, 66); c.stroke(); }
    c.strokeStyle = OL; c.lineWidth = 5; }
  // brows
  const [bl, br, by] = E.brow, bw = L.kid ? 9 : lerp(11, 15, oldK);
  c.strokeStyle = L.brow; c.lineWidth = bw;
  c.beginPath(); c.moveTo(-58, -36 + by - bl*22); c.lineTo(-18, -38 + by + bl*22); c.stroke();
  c.beginPath(); c.moveTo(18, -38 + by + br*22); c.lineTo(58, -36 + by - br*22); c.stroke();
  c.strokeStyle = OL;
  // eyes
  const lk = p.look || E.look || [0, 0], blink = p.blink, ey = -10;
  for (const sx of [-1, 1]){ const ex = sx*36;
    if (blink || E.eyes === 'happy'){ c.lineWidth = 6; c.beginPath(); if (E.eyes === 'happy') c.arc(ex, ey + 6, 12, Math.PI + .3, -.3); else { c.moveTo(ex - 13, ey); c.lineTo(ex + 13, ey); } c.stroke(); c.lineWidth = 5; continue; }
    const r = E.eyes === 'w' ? 17 : 14;
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(ex, ey, r, r + 2, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke();
    c.fillStyle = OL; c.beginPath(); c.arc(ex + lk[0]*5, ey + lk[1]*5 + 1, E.eyes === 'w' ? 6 : 7.5, 0, TAU); c.fill();
    if (E.eyes === 'half'){ c.fillStyle = L.skin; c.beginPath(); c.rect(ex - r - 2, ey - r - 4, r*2 + 4, r + 2); c.fill(); c.lineWidth = 5; c.beginPath(); c.moveTo(ex - r, ey - 2); c.lineTo(ex + r, ey - 2); c.stroke(); }
    if (oldK > .25){ c.strokeStyle = `rgba(17,17,17,${oldK*.7})`; c.lineWidth = 3; c.beginPath(); c.arc(ex, ey + 6, r + 3, .5, Math.PI - .5); c.stroke(); c.strokeStyle = OL; }
    c.lineWidth = 5; }
  // nose (Buffett's: round, a bit big)
  const ns = L.kid ? .8 : lerp(1, 1.18, oldK);
  c.fillStyle = L.skin; c.beginPath(); c.moveTo(-6*ns, 6); c.quadraticCurveTo(-24*ns, 34*ns + 8, -4, 38*ns + 6); c.quadraticCurveTo(14*ns, 42*ns + 6, 18*ns, 26*ns + 8); c.stroke();
  // glasses: the identifying accessory (heavy black frames)
  if (L.glasses){ const gw = 40, gh = lerp(30, 34, oldK); c.lineWidth = 8; c.strokeStyle = '#141414';
    for (const sx of [-1, 1]){ c.fillStyle = 'rgba(190,220,255,.18)'; c.beginPath(); c.roundRect(sx*36 - gw/2 - 4, -10 - gh/2 - 2, gw + 8, gh + 4, 9); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(-12, -14); c.quadraticCurveTo(0, -20, 12, -14); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(-60, -16); c.lineTo(-84, -18); c.moveTo(60, -16); c.lineTo(84, -18); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.5; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*36 - 14, -20); c.lineTo(sx*36 - 6, -26); c.stroke(); }
    c.strokeStyle = OL; c.lineWidth = 5; }
  // cheeks
  c.fillStyle = L.cheek; c.globalAlpha = L.kid ? .55 : .35; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*54, 30, 13, 8, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  // mouth
  const talk = clamp(p.talk || 0), my = 60;
  c.lineWidth = 5; c.strokeStyle = OL;
  if (talk > .08 || E.mouth === 'o' || E.mouth === 'grin'){
    const op = E.mouth === 'o' ? .9 : E.mouth === 'grin' ? .7 : talk, w = E.mouth === 'grin' ? 30 : 20;
    c.fillStyle = '#6B1F1F'; c.beginPath();
    if (E.mouth === 'grin'){ c.moveTo(-w, my - 6); c.quadraticCurveTo(0, my - 2, w, my - 6); c.quadraticCurveTo(w*.7, my + 22 + op*8, 0, my + 26 + op*8); c.quadraticCurveTo(-w*.7, my + 22 + op*8, -w, my - 6); }
    else c.ellipse(0, my + 2, w*(E.mouth === 'o' ? .8 : 1), 5 + op*16, 0, 0, TAU);
    c.closePath(); c.fill(); c.stroke();
    if (E.mouth === 'grin'){ c.save(); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-w, my - 8, w*2, 12); c.restore(); c.beginPath(); c.moveTo(-w, my - 6); c.quadraticCurveTo(0, my - 2, w, my - 6); c.stroke(); }
  } else if (E.mouth === 'smile2'){ c.beginPath(); c.moveTo(-26, my - 6); c.quadraticCurveTo(0, my + 18, 26, my - 6); c.stroke(); }
  else if (E.mouth === 'smirk'){ c.beginPath(); c.moveTo(-20, my + 2); c.quadraticCurveTo(6, my + 8, 26, my - 8); c.stroke(); }
  else if (E.mouth === 'sad'){ c.beginPath(); c.moveTo(-22, my + 8); c.quadraticCurveTo(0, my - 6, 22, my + 8); c.stroke(); }
  else if (E.mouth === 'flat'){ c.beginPath(); c.moveTo(-18, my + 2); c.lineTo(18, my + 2); c.stroke(); }
  else { c.beginPath(); c.moveTo(-22, my - 2); c.quadraticCurveTo(0, my + 12, 22, my - 2); c.stroke(); }
  if (age > 84){ c.fillStyle = 'rgba(150,100,70,.45)'; for (const [px, py] of [[-56, -58], [50, -40], [-62, 6]]){ c.beginPath(); c.arc(px, py, 4, 0, TAU); c.fill(); } }
}

// a waist-up portrait (for frames, thumbnails, photos): same drawing, cropped by the caller
function portrait(c, x, y, s, p){ full(c, x, y + 520*s, s, p); }

window.BUF = {full, portrait, look, ARMS, EXPR};
})();
