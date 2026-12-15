'use strict';
// =====================================================================
//  ANIMALS: layered vector animals and scenes: the "illustrated documentary" look
//  (saturated subject on a dark teal scene, thin gold rim light, light shafts, dust, fog, grain).
//  Used by TPL.still with  art:'<scene name>'  and by any template as  bg:{type:'art', name:'<scene>', dim:.4}
//    ANI.horse(c, o)  {x, y, s, neck, head, coat:'chestnut'|'night'|'dawn'|'ghost', flip, t, blink, blaze, organs}
//    ANI.scenes[name](c, t, lt, k, s)   whole 1080x1920 scene; k = camera progress 0..1 (parallax)
//  Scenes: horseHead noVomit grazing badFood cutaway valve colic clock skull burrito dawn  (+ horseEat horseSick horseDawn)
// =====================================================================
(function(){
const {W, H, TAU, rng} = FX;
const GOLD = '255,205,120';

const COATS = {
  chestnut: {top:'#D4803E', mid:'#99501F', low:'#4F250F', mane:'#2A130A', hoof:'#1A0F0A', rim:GOLD, nose:'#5A3018', belly:'#E7B07A'},
  night:    {top:'#7385AE', mid:'#46567C', low:'#1E2842', mane:'#0C1020', hoof:'#0A0C14', rim:'150,190,255', nose:'#222A40', belly:'#8EA0C8'},
  dawn:     {top:'#4A2A1C', mid:'#2E1912', low:'#170C08', mane:'#0F0705', hoof:'#0A0504', rim:'255,170,90', nose:'#1E100A', belly:'#6A3C28'},
  ghost:    {top:'#16414A', mid:'#0F313A', low:'#08202A', mane:'#0B2A33', hoof:'#0B2A33', rim:GOLD, nose:'#0B2A33', belly:'#16414A'},
};
let G = false; // ghost (see-through) drawing: every shape gets a thin gold outline
const lg = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
let TEXP = null;
function texPat(c){ // mottled grunge tile drawn over every shape (the hand-textured look)
  if (!TEXP){ const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), r = rng(123);
    for (let i = 0; i < 160; i++){ const x = r()*S, y = r()*S, R = 14 + r()*70, dark = r() > .45;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]){ const X0 = x + dx, Y0 = y + dy; if (X0 < -R || X0 > S + R || Y0 < -R || Y0 > S + R) continue;
        const gr = g.createRadialGradient(X0, Y0, 0, X0, Y0, R); gr.addColorStop(0, dark ? 'rgba(0,0,0,.24)' : 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X0 - R, Y0 - R, R*2, R*2); } }
    for (let i = 0; i < 2600; i++){ g.fillStyle = r() > .5 ? 'rgba(255,255,255,.11)' : 'rgba(0,0,0,.16)'; g.fillRect(r()*S, r()*S, 1 + r()*2.2, 1 + r()*2.2); }
    TEXP = c.createPattern(cv, 'repeat'); }
  return TEXP;
}
const OUTL = 'rgba(24,10,4,.82)';
// fill + texture + thin dark contour (ghost drawing = gold contour only)
const F = c => { c.fill(); c.save(); c.lineJoin = 'round';
  if (G){ c.strokeStyle = `rgba(${GOLD},.85)`; c.lineWidth = 3; c.stroke(); }
  else { c.fillStyle = texPat(c); c.globalAlpha = .42; c.fill(); c.globalAlpha = 1; c.strokeStyle = OUTL; c.lineWidth = 3.6; c.stroke(); }
  c.restore(); };
const T = (c, w = 4, ol = OUTL) => { c.fill(); c.save(); c.lineJoin = 'round'; c.fillStyle = texPat(c); c.globalAlpha = .4; c.fill(); c.globalAlpha = 1; if (ol){ c.strokeStyle = ol; c.lineWidth = w; c.stroke(); } c.restore(); };
const blinkAt = t => { const m = t % 4.2; return m > 4 ? Math.sin((m - 4)/.2*Math.PI) : 0; };

// variable-width limb along a polyline (organic, tapered)
function limb(c, pts, ws, fill){
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++){ const p = pts[i], q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)]; let dx = q[0] - o[0], dy = q[1] - o[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    L.push([p[0] - dy*ws[i]/2, p[1] + dx*ws[i]/2]); R.push([p[0] + dy*ws[i]/2, p[1] - dx*ws[i]/2]); }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < n; i++) c.quadraticCurveTo(L[i - 1][0], L[i - 1][1], (L[i - 1][0] + L[i][0])/2, (L[i - 1][1] + L[i][1])/2);
  c.lineTo(L[n - 1][0], L[n - 1][1]); c.lineTo(R[n - 1][0], R[n - 1][1]);
  for (let i = n - 2; i >= 0; i--) c.quadraticCurveTo(R[i + 1][0], R[i + 1][1], (R[i + 1][0] + R[i][0])/2, (R[i + 1][1] + R[i][1])/2);
  c.closePath(); c.fillStyle = fill; F(c);
}
function hoof(c, x, y, K, w = 44){
  c.fillStyle = K.hoof; c.beginPath(); c.moveTo(x - w/2 + 2, y - 16); c.lineTo(x + w/2 - 2, y - 16); c.lineTo(x + w/2 + 8, y + 20); c.lineTo(x - w/2 - 6, y + 20); c.closePath(); F(c);
  if (!G){ c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x - w/2 + 6, y - 12, 8, 26); }
}

function headPath(c){
  c.beginPath(); c.moveTo(-45, -38);
  c.bezierCurveTo(40, -72, 160, -52, 270, -14);
  c.bezierCurveTo(300, -6, 322, 14, 320, 38);
  c.bezierCurveTo(318, 56, 296, 66, 272, 64);
  c.bezierCurveTo(255, 63, 248, 58, 238, 60);
  c.bezierCurveTo(215, 66, 180, 70, 150, 84);
  c.bezierCurveTo(110, 104, 30, 106, -10, 80);
  c.bezierCurveTo(-35, 60, -52, 10, -45, -38);
  c.closePath();
}

// ---------------------------------------------------------------- the horse
function horse(c, o = {}){
  const K = COATS[o.coat || 'chestnut'], t = o.t || 0, neck = o.neck ?? -.95, head = o.head ?? .75;
  G = o.coat === 'ghost';
  c.save(); c.translate(o.x || 0, o.y || 0); c.scale((o.flip ? -1 : 1)*(o.s || 1), o.s || 1);
  const body = lg(c, 0, -190, 0, 150, [[0, K.top], [.42, K.mid], [1, K.low]]);
  const far = lg(c, 0, -60, 0, 340, [[0, K.low], [1, K.mid]]);
  // far legs (darker)
  limb(c, [[165, -6], [178, 90], [188, 205], [186, 262], [190, 306], [198, 332]], [84, 62, 40, 30, 32, 26], far); hoof(c, 200, 338, K, 40);
  limb(c, [[-222, -30], [-232, 62], [-290, 205], [-268, 272], [-262, 312], [-258, 334]], [120, 96, 50, 30, 32, 26], far); hoof(c, -256, 340, K, 40);
  // tail: flowing strands
  c.fillStyle = K.mane; const sw = Math.sin(t*1.6)*16;
  for (let i = 0; i < 8; i++){ const d = i*7 - 24; c.beginPath(); c.moveTo(-376, -128 + i*6);
    c.bezierCurveTo(-462 + sw + d, -80, -492 + sw*1.5 + d*2, 90, -458 + sw*2 + d*3, 250 + i*14); c.bezierCurveTo(-440 + sw + d*2, 160, -418 + d, 20, -366, -60 + i*8); c.closePath(); F(c); }
  // body
  c.fillStyle = body; c.beginPath(); c.moveTo(232, -180);
  c.bezierCurveTo(100, -206, -100, -186, -250, -174); c.bezierCurveTo(-345, -168, -394, -112, -388, -28);
  c.bezierCurveTo(-382, 66, -330, 114, -250, 118); c.bezierCurveTo(-130, 140, 40, 140, 150, 128);
  c.bezierCurveTo(250, 116, 308, 50, 306, -30); c.bezierCurveTo(304, -114, 286, -164, 232, -180); c.closePath(); F(c);
  if (!G){
    c.save(); c.clip();
    const hg = c.createRadialGradient(-285, -70, 10, -285, -70, 200); hg.addColorStop(0, `rgba(${K.rim},.34)`); hg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = hg; c.fillRect(-470, -250, 580, 440);
    const sg = c.createRadialGradient(190, -50, 10, 190, -50, 160); sg.addColorStop(0, `rgba(${K.rim},.26)`); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(0, -210, 350, 360);
    c.fillStyle = lg(c, 0, 40, 0, 145, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]); c.fillRect(-420, 40, 780, 120);
    c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 3; c.beginPath(); c.moveTo(135, -120); c.bezierCurveTo(110, -30, 130, 40, 170, 92); c.stroke(); // shoulder line
    c.beginPath(); c.moveTo(-250, -150); c.bezierCurveTo(-210, -40, -240, 40, -300, 92); c.stroke();                                          // flank line
    c.fillStyle = 'rgba(0,0,0,.13)'; for (let i = 0; i < 16; i++){ c.beginPath(); c.ellipse(-330 + (i*53)%520, -120 + ((i*37)%150), 24 + (i%3)*9, 17, .3, 0, TAU); c.fill(); }  // dapples
    c.fillStyle = `rgba(${K.rim},.18)`; c.beginPath(); c.ellipse(-60, -150, 150, 22, .02, 0, TAU); c.fill();                                                           // back highlight
    c.fillStyle = `rgba(${K.rim},.07)`; for (let i = 0; i < 26; i++){ c.beginPath(); c.ellipse(-380 + i*28, -150 + (i % 5)*60, 22, 5, .3, 0, TAU); c.fill(); }
    c.restore();
    c.strokeStyle = lg(c, 0, -210, 0, -60, [[0, `rgba(${K.rim},.95)`], [1, `rgba(${K.rim},0)`]]); c.lineWidth = 4.5; c.beginPath(); c.moveTo(232, -180);
    c.bezierCurveTo(100, -206, -100, -186, -250, -174); c.bezierCurveTo(-345, -168, -394, -112, -388, -30); c.stroke();
  }
  // near legs
  const lc = lg(c, -80, 0, 330, 0, [[0, K.mid], [1, K.top]]);
  limb(c, [[205, -10], [218, 92], [232, 205], [230, 262], [234, 306], [244, 332]], [100, 76, 48, 34, 36, 28], lc); hoof(c, 246, 338, K, 46);
  if (!G){ c.fillStyle = K.mid; c.beginPath(); c.arc(232, 206, 15, 0, TAU); c.fill(); }
  limb(c, [[-300, -30], [-306, 70], [-346, 214], [-322, 278], [-318, 314], [-316, 334]], [150, 120, 56, 32, 34, 28], lg(c, -420, 0, -200, 0, [[0, K.mid], [1, K.top]])); hoof(c, -314, 340, K, 46);
  // neck (rotates about the withers); crest arches
  c.save(); c.translate(250, -118); c.rotate(neck);
  c.fillStyle = lg(c, 0, -100, 0, 110, [[0, K.top], [.5, K.mid], [1, K.low]]); c.beginPath(); c.moveTo(-70, -96);
  c.bezierCurveTo(70, -132, 220, -90, 342, -46); c.lineTo(342, 52); c.bezierCurveTo(230, 72, 110, 96, -10, 122); c.lineTo(-70, 106); c.closePath(); F(c);
  if (o.organs) o.organs(c, neck);
  if (!G){
    c.save(); c.clip(); c.fillStyle = lg(c, 0, 20, 0, 120, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]); c.fillRect(-80, 20, 440, 120); c.restore();
    c.strokeStyle = lg(c, 0, -130, 0, -40, [[0, `rgba(${K.rim},.95)`], [1, `rgba(${K.rim},0)`]]); c.lineWidth = 4; c.beginPath(); c.moveTo(-70, -96); c.bezierCurveTo(70, -132, 220, -90, 342, -46); c.stroke();
  }
  // mane: flowing locks along the crest
  c.fillStyle = K.mane;
  for (let i = 0; i < 11; i++){ const u = i/10, x = -50 + u*370, y = -100 + (x + 70)/412*54 - 26*Math.sin(Math.PI*(x + 70)/412), w = Math.sin(t*2.2 + i*.9)*7;
    c.beginPath(); c.moveTo(x + 34, y + 16); c.bezierCurveTo(x + 24 + w, y - 56, x - 56 + w, y - 56, x - 86 + w*1.5, y + 8 + (i % 2)*10); c.bezierCurveTo(x - 44, y + 8, x - 12, y + 36, x + 8, y + 50); c.closePath(); F(c); }
  // head
  c.translate(342, 0); c.rotate(head - neck);
  c.fillStyle = lg(c, 0, -80, 0, 100, [[0, K.top], [.5, K.mid], [1, K.low]]); headPath(c); F(c);
  if (!G){
    c.save(); headPath(c); c.clip();
    c.fillStyle = K.nose; c.beginPath(); c.ellipse(296, 30, 54, 44, 0, 0, TAU); c.fill();
    if (o.blaze){ c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(78, -62); c.bezierCurveTo(140, -50, 210, -30, 290, -6); c.lineTo(292, 6); c.bezierCurveTo(210, -14, 140, -32, 66, -42); c.closePath(); c.fill(); }
    c.fillStyle = lg(c, 0, 10, 0, 100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); c.fillRect(-60, 10, 420, 110);
    const ch = c.createRadialGradient(40, 36, 4, 40, 36, 90); ch.addColorStop(0, `rgba(${K.rim},.22)`); ch.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = ch; c.fillRect(-60, -40, 200, 160);
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, -4); c.bezierCurveTo(70, 8, 110, 36, 130, 72); c.stroke();          // cheek line
    c.beginPath(); c.moveTo(250, 58); c.quadraticCurveTo(284, 60, 312, 50); c.stroke();                                                                // mouth
    c.restore();
    c.strokeStyle = `rgba(${K.rim},.9)`; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-45, -38); c.bezierCurveTo(40, -72, 160, -52, 270, -14); c.bezierCurveTo(300, -6, 322, 14, 320, 38); c.stroke();
    c.fillStyle = '#0c0604'; c.beginPath(); c.ellipse(302, 16, 8, 15, -.55, 0, TAU); c.fill();                                                          // nostril
    c.fillStyle = K.mid; c.beginPath(); c.moveTo(-30, -46); c.quadraticCurveTo(-18, -134 + Math.sin(t*3)*3, 28, -56); c.closePath(); c.fill();           // ear
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(-16, -52); c.quadraticCurveTo(-12, -104, 14, -58); c.closePath(); c.fill();
    c.fillStyle = K.mane; c.beginPath(); c.moveTo(-36, -54); c.quadraticCurveTo(34, -66, 82, -20); c.quadraticCurveTo(26, -38, -36, -30); c.closePath(); c.fill(); // forelock
    const bl = o.blink ?? 0;
    c.fillStyle = '#1a0c06'; c.beginPath(); c.ellipse(86, -14, 16, 13*(1 - bl) + 1, -.15, 0, TAU); c.fill();
    c.fillStyle = '#3a1d0e'; c.beginPath(); c.ellipse(88, -13, 9, 8*(1 - bl) + .5, -.15, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(93, -18, 3.6, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 3; c.beginPath(); c.ellipse(86, -14, 20, 16, -.15, Math.PI*1.05, Math.PI*1.95); c.stroke();                // upper lid
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(86, -14, 28, 24, -.15, Math.PI*1.1, Math.PI*1.9); c.stroke();
    c.strokeStyle = 'rgba(255,230,200,.5)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(118, -48); c.quadraticCurveTo(160, -42, 214, -20); c.stroke();                 // brow/bridge highlight
    c.strokeStyle = 'rgba(20,8,4,.7)'; c.lineWidth = 2; for (let i = 0; i < 5; i++){ c.beginPath(); c.moveTo(280 + i*4, 52); c.quadraticCurveTo(300 + i*5, 74 + i*5, 296 + i*8, 98 + i*4); c.stroke(); } // chin whiskers
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(58, 38, 46, 30, .5, 0, TAU); c.fill();                                                                    // cheek shade
  }
  c.restore(); // neck+head
  c.restore();
  G = false;
}

// ---------------------------------------------------------------- shared scene bits
function rays(c, t, x0, y0, n, len, o = {}){
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){
    const a = (o.a0 ?? 1.9) + i*(o.da ?? .14) + Math.sin(t*.4 + i)*.015, w = (o.w ?? 70) + (i % 3)*30, col = o.col || GOLD;
    const g = c.createLinearGradient(x0, y0, x0 + Math.cos(a)*len, y0 + Math.sin(a)*len); g.addColorStop(0, `rgba(${col},${o.alpha ?? .2})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a - w/len)*len, y0 + Math.sin(a - w/len)*len); c.lineTo(x0 + Math.cos(a + w/len)*len, y0 + Math.sin(a + w/len)*len); c.closePath(); c.fill();
  }
  c.restore();
}
function dust(c, t, n, col = '255,225,170', seed = 5){
  const r = rng(seed); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const x = r()*W, y0 = r()*H, sp = 10 + r()*30, sz = 2 + r()*5; c.fillStyle = `rgba(${col},${.15 + r()*.5})`; c.beginPath(); c.arc((x + Math.sin(t*.7 + i)*40 + W)%W, (y0 - t*sp + H*10)%H, sz, 0, TAU); c.fill(); }
  c.restore();
}
function bokeh(c, t, n, col, seed = 31){ const r = rng(seed); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const x = r()*W, y = r()*H*.7, R = 20 + r()*50; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${col},${.12 + r()*.18})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x + Math.sin(t*.5 + i)*12, y, R, 0, TAU); c.fill(); } c.restore(); }
function fog(c, y, a, col = '255,205,160'){ const g = c.createLinearGradient(0, y - 170, 0, y + 170); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-100, y - 170, W + 200, 340); }
function planks(c, x0, x1, y0, y1, base, dark, seed = 3){
  const r = rng(seed), n = Math.ceil((x1 - x0)/110);
  for (let i = 0; i < n; i++){ const x = x0 + i*110; c.fillStyle = r() > .5 ? base : dark; c.fillRect(x, y0, 110, y1 - y0); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 104, y0, 6, y1 - y0);
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let j = 0; j < 4; j++){ const gx = x + 20 + r()*70; c.beginPath(); c.moveTo(gx, y0); c.bezierCurveTo(gx + 8, y0 + (y1 - y0)*.3, gx - 8, y0 + (y1 - y0)*.6, gx + 3, y1); c.stroke(); } }
}
function hay(c, x0, x1, y, h, seed = 9, col = ['#E8C060', '#C9993A', '#A8742A']){
  const r = rng(seed); c.lineCap = 'round';
  for (let i = 0; i < 520; i++){ const x = x0 + r()*(x1 - x0), yy = y - r()*h*Math.pow(r(), .6), len = 30 + r()*70, a = -.6 - r()*1.9; c.strokeStyle = col[i % 3]; c.lineWidth = 2 + r()*3; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + Math.cos(a)*len, yy + Math.sin(a)*len*.6); c.stroke(); }
}
function grass(c, y0, y1, seed, cols, t = 0, n = 380){
  const r = rng(seed); c.lineCap = 'round';
  for (let i = 0; i < n; i++){ const x = r()*W, y = y0 + (y1 - y0)*Math.pow(r(), .7), h = 40 + (y - y0)/(y1 - y0)*150*(.5 + r()), sw = Math.sin(t*1.2 + i)*6; c.strokeStyle = cols[i % cols.length]; c.lineWidth = 3 + (y - y0)/(y1 - y0)*5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sw, y - h*.6, x + sw*2 + (r() - .5)*30, y - h); c.stroke(); }
}
function window_(c, x, y, w, h, glow, sky){
  c.fillStyle = '#1a0f08'; c.fillRect(x - 18, y - 18, w + 36, h + 36); c.fillStyle = sky; c.fillRect(x, y, w, h);
  const g = c.createRadialGradient(x + w*.5, y + h*.4, 10, x + w*.5, y + h*.4, w); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#1a0f08'; c.fillRect(x + w/2 - 7, y, 14, h); c.fillRect(x, y + h/2 - 7, w, 14);
}
function vig(c, a){ const g = c.createRadialGradient(W/2, H/2, 480, W/2, H/2, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function forest(c, k, t){
  [[1230, 'rgba(18,62,68,.7)', .3, 7, 330], [1420, 'rgba(8,36,42,.85)', .6, 6, 420], [1600, 'rgba(3,18,22,.97)', 1, 5, 520]].forEach(([y, col, p, n, hh], li) => {
    const r = rng(40 + li); c.fillStyle = col;
    for (let i = 0; i < n; i++){ const x = i*(W + 300)/n - 150 - k*70*p + r()*90, w = 26 + r()*30 + li*12, h = hh*(.8 + r()*.5);
      c.fillRect(x - w/2, y - h, w, h + 500);
      for (let j = 0; j < 4; j++){ c.beginPath(); c.ellipse(x + (r() - .5)*170, y - h + (r() - .3)*130, 90 + r()*80 + li*20, 60 + r()*50, 0, 0, TAU); c.fill(); } }
    fog(c, y + 20, .16 + li*.04, '170,215,215'); });
}
function tealBg(c, t, k, warmX = 900, a = .5, trees = false){
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#123A44'], [.55, '#0B2229'], [1, '#050F14']]); c.fillRect(-300, -300, W + 600, H + 600);
  const gl = c.createRadialGradient(warmX - k*60, 250, 20, warmX - k*60, 250, 900); gl.addColorStop(0, `rgba(255,170,80,${a})`); gl.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
  if (trees){ forest(c, k, t); litter(c, 1560, H, 21); }
  rays(c, t, warmX + 80 - k*60, -40, 7, 1900, {a0: 1.95, da: .13, alpha: .17});
}
// dark foreground framing (leaves + trunk edge, blurry-dark like the crab scene) for depth
function fgFrame(c, t, k, side = 3){
  c.save(); c.fillStyle = 'rgba(2,12,15,.94)'; const _fg = (side & 1) && (side & 2) ? 0 : 0;
  const sw = Math.sin(t*1.1)*10;
  if (side & 1){ c.save(); c.translate(-95, -60); c.beginPath(); c.moveTo(-40, -40); c.lineTo(190 + sw*.3, -40); c.bezierCurveTo(130, 200, 210 + sw, 330, 90, 520); c.bezierCurveTo(60, 700, 10, 800, -40, 880); c.closePath(); c.fill();
    for (let i = 0; i < 5; i++){ c.beginPath(); c.moveTo(60, 120 + i*110); c.quadraticCurveTo(250 + sw + i*30, 150 + i*100, 330 + i*20 + sw*2, 300 + i*120); c.quadraticCurveTo(200 + sw, 250 + i*100, 60, 200 + i*110); c.fill(); } c.restore(); }
  if (side & 2){ c.save(); c.translate(140, -60); c.beginPath(); c.moveTo(W + 40, -40); c.lineTo(W - 220 + sw*.3, -40); c.bezierCurveTo(W - 120, 200, W - 250 - sw, 300, W - 100, 480); c.bezierCurveTo(W - 40, 600, W - 60, 700, W + 40, 760); c.closePath(); c.fill();
    for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(W - 80, 80 + i*120); c.quadraticCurveTo(W - 300 - sw - i*30, 120 + i*110, W - 380 - i*20 - sw*2, 280 + i*120); c.quadraticCurveTo(W - 220 - sw, 220 + i*110, W - 80, 170 + i*120); c.fill(); } c.restore(); }
  c.restore(); }
function litter(c, y0, y1, seed = 21){ const r = rng(seed); for (let i = 0; i < 70; i++){ const x = r()*W, y = y0 + (y1 - y0)*Math.pow(r(), .8), sz = 14 + (y - y0)/(y1 - y0)*34*(.6 + r());
  c.fillStyle = ['#7A5A2A', '#5E4420', '#8F6A32', '#3F2E16'][i % 4]; c.globalAlpha = .55; c.beginPath(); c.ellipse(x, y, sz*1.6, sz*.6, r()*3, 0, TAU); c.fill(); c.globalAlpha = 1; } }
// label pill with a leader line (like the labelled diagrams in documentaries)
function tag(c, txt, x, y, tx, ty, col = '255,205,120', p = 1){
  if (p <= 0) return; tx = x + (tx - x)*Math.min(1, p*1.4); ty = y + (ty - y)*Math.min(1, p*1.4);
  c.save(); c.globalAlpha = Math.min(1, p*2); c.strokeStyle = `rgba(${col},.95)`; c.lineWidth = 4; c.setLineDash([2, 12]); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke(); c.setLineDash([]);
  c.fillStyle = `rgba(${col},1)`; c.beginPath(); c.arc(tx, ty, 11, 0, TAU); c.fill();
  c.font = '900 50px "Arial Black", Arial, sans-serif'; const w = c.measureText(txt).width + 56;
  c.fillStyle = 'rgba(6,20,26,.88)'; c.beginPath(); c.roundRect(x - w/2, y - 38, w, 76, 38); c.fill(); c.strokeStyle = `rgba(${col},1)`; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 3); c.restore(); }
// measure bracket (like the "40 cm" line)
function measure(c, x0, y0, x1, y1, txt){ c.save(); c.strokeStyle = 'rgba(255,225,170,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  for (const [x, y] of [[x0, y0], [x1, y1]]){ c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x, y + 18); c.stroke(); }
  if (txt){ c.font = '900 44px "Arial Black", Arial, sans-serif'; c.fillStyle = 'rgba(255,225,170,.9)'; c.textAlign = 'center'; c.fillText(txt, (x0 + x1)/2, (y0 + y1)/2 - 30); } c.restore(); }
function goldLine(c, w = 4){ c.strokeStyle = `rgba(${GOLD},.9)`; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; }
function arrow(c, x0, y0, x1, y1, col, w = 14, head = 44){
  const a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a)*head*.6, y1 - Math.sin(a)*head*.6); c.stroke();
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - .45)*head, y1 - Math.sin(a - .45)*head); c.lineTo(x1 - Math.cos(a + .45)*head, y1 - Math.sin(a + .45)*head); c.closePath(); c.fill(); c.restore();
}
function cross(c, x, y, r, col, w = 16){ c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); c.restore(); }
function noSign(c, x, y, r, col = '#E8342F', w = 22){ c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x - r*.7, y - r*.7); c.lineTo(x + r*.7, y + r*.7); c.stroke(); c.restore(); }
let SMU = null;
function smudge(c){ if (!SMU){ SMU = document.createElement('canvas'); SMU.width = 270; SMU.height = 480; const g = SMU.getContext('2d'), r = rng(9); g.fillStyle = '#808080'; g.fillRect(0, 0, 270, 480);
    for (let i = 0; i < 90; i++){ const x = r()*270, y = r()*480, R = 14 + r()*70, d = r() > .5; const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, d ? 'rgba(0,0,0,.38)' : 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, R*2, R*2); }
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; for (let i = 0; i < 40; i++){ g.beginPath(); const x = r()*270, y = r()*480; g.moveTo(x, y); g.lineTo(x + (r() - .5)*60, y + (r() - .5)*60); g.stroke(); } }
  c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .7; c.drawImage(SMU, -20, -20, W + 40, H + 40); c.restore(); }
function grain(c){ smudge(c); const r = rng(77); c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .1; for (let i = 0; i < 420; i++){ c.fillStyle = r() > .5 ? '#fff' : '#000'; c.fillRect(r()*W, r()*H, 2 + r()*3, 2 + r()*3); } c.restore(); }
function pop2(lt, at, d){ const u = Math.max(0, Math.min(1, (lt - at)/d)); return u < 1 ? 1.25 - .25*u + Math.sin(u*Math.PI)*.15 : 1; }

// ---------------------------------------------------------------- scenes
const scenes = {};

// 1. big horse head, warm rim light on deep teal
scenes.horseHead = (c, t, lt, k) => {
  tealBg(c, t, k, 900, .55, true);
  bokeh(c, t, 9, '255,190,110', 4);
  horse(c, {x: -770 - k*70, y: 1180 + Math.sin(t*2)*6, s: 2.1, neck: -.42 + Math.sin(t*1.7)*.03, head: .62 + Math.sin(t*2.4)*.03, blink: blinkAt(t), t, blaze: false});
  c.fillStyle = lg(c, 0, 1500, 0, H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.65)']]); c.fillRect(0, 1500, W, 420);
  measure(c, 160, 360, 920, 360, '~ 500 kg'); fgFrame(c, t, k, 2);
  dust(c, t, 36, '255,210,140', 11); vig(c, .6); grain(c);
};

// 2. a horse can't throw up: big head, a green splash at the mouth, red prohibition over it
scenes.noVomit = (c, t, lt, k) => {
  tealBg(c, t, k, 900, .45, true);
  horse(c, {x: -800 - k*50, y: 1020, s: 2.1, neck: -.5 + Math.sin(lt*14)*.05*Math.min(1, lt*3), head: .8 + Math.sin(lt*14 + 1)*.06*Math.min(1, lt*3), blink: blinkAt(t), t});
  c.save(); c.translate(870, 1330); const p = 1 + Math.sin(t*5)*.03; c.scale(p, p);
  c.fillStyle = '#8FD14F'; c.beginPath(); for (let i = 0; i < 16; i++){ const a = i/16*TAU, r = (i % 2 ? 70 : 120) + Math.sin(i*3.1)*12; c.lineTo(Math.cos(a)*r, Math.sin(a)*r); } c.closePath(); c.fill();
  c.fillStyle = '#5E9E2E'; for (let i = 0; i < 7; i++){ c.beginPath(); c.arc(Math.cos(i*2.1)*46, Math.sin(i*1.7)*40, 13 + (i % 3)*5, 0, TAU); c.fill(); } c.restore();
  noSign(c, 870, 1330, 175*pop2(lt, .5, .3), '#E8342F', 28); fgFrame(c, t, k, 2);
  dust(c, t, 30, '255,210,140', 12); vig(c, .6); grain(c);
};

// 3. grazing in a golden field (saturated, sunny)
scenes.grazing = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#2C5F7A'], [.3, '#6E9FB0'], [.5, '#D9C48F'], [.51, '#4F7F34'], [1, '#1F4012']]); c.fillRect(-300, -300, W + 600, H + 600);
  const sun = c.createRadialGradient(850 - k*40, 260, 10, 850 - k*40, 260, 520); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(.2, 'rgba(255,230,150,.7)'); sun.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, 900);
  [['#6FA3C8', 1040, 120, .4], ['#4E8A55', 1120, 150, .8]].forEach(([col, y, amp, p], i) => { c.fillStyle = col; c.beginPath(); c.moveTo(-100, H); for (let x = -100; x <= W + 100; x += 40) c.lineTo(x - k*40*p, y + Math.sin(x*.004 + i*2)*amp*.3 + Math.sin(x*.012 + i)*amp*.1); c.lineTo(W + 100, H); c.closePath(); c.fill(); });
  rays(c, t, 850 - k*40, 260, 6, 1500, {a0: 1.5, da: .16, alpha: .1, col: '255,240,190'});
  grass(c, 1250, 1560, 5, ['#4E9A2C', '#5FB236', '#3E8222'], t, 240);
  horse(c, {x: 400 + k*40, y: 1400 + Math.sin(t*1.5)*2, s: .95, neck: .55 + Math.sin(t*1.3)*.07, head: 1.2 + Math.sin(t*4.5)*.05 + Math.max(0, Math.sin(t*1.3))*.08, blink: blinkAt(t), t, blaze: true});
  grass(c, 1640, 1960, 8, ['#6FBE3E', '#4E9A2C', '#8ACF4A'], t, 300);
  fgFrame(c, t, k, 1); dust(c, t, 22, '255,245,200', 3); vig(c, .6); grain(c);
};

// 4. bad food: a rotten apple with mould, fumes and flies
scenes.badFood = (c, t, lt, k) => {
  tealBg(c, t, k, 760, .4);
  c.save(); c.translate(540, 1030 + Math.sin(t*1.5)*8); c.scale(1.5, 1.5);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(0, 270, 230, 36, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, -200, -200, 200, 240, [[0, '#E0483A'], [.55, '#A5231F'], [1, '#5A100E']]); c.beginPath(); c.moveTo(0, -150);
  c.bezierCurveTo(130, -220, 270, -90, 240, 70); c.bezierCurveTo(215, 220, 110, 270, 0, 240); c.bezierCurveTo(-110, 270, -215, 220, -240, 70); c.bezierCurveTo(-270, -90, -130, -220, 0, -150); c.closePath(); T(c, 5);
  c.save(); c.clip(); c.fillStyle = '#5B3A1A'; c.beginPath(); c.ellipse(60, 60, 130, 110, .4, 0, TAU); c.fill(); c.fillStyle = '#3B2410'; c.beginPath(); c.ellipse(80, 80, 80, 66, .4, 0, TAU); c.fill();
  const r = rng(5); for (let i = 0; i < 46; i++){ c.fillStyle = i % 3 ? '#9ACD50' : '#C8E88A'; c.beginPath(); c.arc(60 + (r() - .5)*230, 60 + (r() - .5)*190, 5 + r()*9, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-110, -90, 36, 70, .6, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = '#4A2E14'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -150); c.quadraticCurveTo(10, -210, 40, -250); c.stroke();
  c.fillStyle = '#4C8F2A'; c.beginPath(); c.ellipse(86, -230, 60, 24, -.5, 0, TAU); c.fill();
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (let i = 0; i < 6; i++){ c.strokeStyle = `rgba(150,230,90,${.22 - i*.02})`; c.lineWidth = 22 - i*2; c.beginPath(); const x0 = 380 + i*70; c.moveTo(x0, 900); for (let y = 0; y < 8; y++) c.lineTo(x0 + Math.sin(t*2 + y*.9 + i)*40, 900 - y*80 - ((t*60 + i*30) % 40)); c.stroke(); } c.restore();
  for (let i = 0; i < 6; i++){ const a = t*2.2 + i*1.1, x = 540 + Math.cos(a*(1 + i*.1))*(260 + i*14), y = 760 + Math.sin(a*1.3)*(120 + i*10); c.fillStyle = '#0a0a0a'; c.beginPath(); c.ellipse(x, y, 9, 6, a, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(x - 3, y - 7, 8, 4, a + .5, 0, TAU); c.fill(); }
  dust(c, t, 26, '190,240,130', 6); vig(c, .65); grain(c);
};

// 5. cutaway: see-through horse, gut highlighted, gold arrow going in one way
scenes.cutaway = (c, t, lt, k) => {
  tealBg(c, t, k, 240, .25);
  c.save(); c.translate(430 + k*30, 1060); c.scale(.92, .92);
  const organs = cc => { // esophagus inside the neck
    cc.save(); cc.strokeStyle = 'rgba(232,120,130,.95)'; cc.lineWidth = 26; cc.lineCap = 'round'; cc.beginPath(); cc.moveTo(300, 8); cc.bezierCurveTo(200, 24, 80, 50, -30, 80); cc.stroke();
    cc.strokeStyle = 'rgba(255,200,200,.5)'; cc.lineWidth = 6; cc.beginPath(); cc.moveTo(300, 2); cc.bezierCurveTo(200, 18, 80, 44, -30, 74); cc.stroke(); cc.restore(); };
  horse(c, {coat: 'ghost', neck: -.95, head: .75, t, organs});
  c.save(); c.lineCap = 'round';
  c.strokeStyle = 'rgba(236,160,150,.92)'; c.lineWidth = 46; c.beginPath(); c.moveTo(-340, 20); c.bezierCurveTo(-310, 120, -200, 120, -170, 40); c.bezierCurveTo(-140, -40, -60, -30, -40, 60); c.bezierCurveTo(-20, 126, 70, 116, 92, 40); c.stroke();
  c.strokeStyle = 'rgba(205,120,120,.8)'; c.lineWidth = 36; c.beginPath(); c.moveTo(-330, -40); c.bezierCurveTo(-250, -90, -150, -80, -90, -30); c.bezierCurveTo(-30, 20, 30, 0, 60, -40); c.stroke();
  c.strokeStyle = 'rgba(255,225,215,.55)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-336, 6); c.bezierCurveTo(-306, 100, -204, 104, -176, 26); c.stroke();
  const a = -.95, nx = (x, y) => [250 + x*Math.cos(a) - y*Math.sin(a), -118 + x*Math.sin(a) + y*Math.cos(a)]; const p0 = nx(-30, 80);
  c.strokeStyle = 'rgba(232,120,130,.95)'; c.lineWidth = 26; c.beginPath(); c.moveTo(p0[0], p0[1]); c.bezierCurveTo(p0[0] - 30, p0[1] + 40, 190, 0, 176, 40); c.stroke();
  c.save(); c.translate(176, 70); c.scale(1.45, 1.45); c.translate(-176, -70);
  c.fillStyle = lg(c, 100, -10, 250, 150, [[0, '#F29AA0'], [1, '#B3454F']]); c.beginPath(); c.moveTo(150, 30); c.bezierCurveTo(210, 10, 270, 50, 250, 100); c.bezierCurveTo(230, 150, 130, 150, 108, 100); c.bezierCurveTo(95, 60, 110, 40, 150, 30); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,230,200,.9)'; c.lineWidth = 4; c.stroke();
  const pulse = .5 + .5*Math.sin(t*4); const gl = c.createRadialGradient(176, 44, 4, 176, 44, 70 + pulse*14); gl.addColorStop(0, 'rgba(255,205,120,.95)'); gl.addColorStop(1, 'rgba(255,205,120,0)'); c.fillStyle = gl; c.fillRect(90, -30, 180, 150);
  c.restore();
  c.restore();
  c.save(); c.strokeStyle = `rgba(${GOLD},1)`; c.lineWidth = 8; c.setLineDash([18, 30]); c.lineDashOffset = -t*80; c.lineCap = 'round';
  const q0 = [250 + 300*Math.cos(a) - 8*Math.sin(a), -118 + 300*Math.sin(a) + 8*Math.cos(a)]; const q1 = nx(-30, 80);
  c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.lineTo(176, 40); c.stroke(); c.restore();
  c.restore();
  tag(c, 'STOMACH', 800, 1270, 590 + k*30, 1190, '255,170,170', (lt - 1.1)/.35); tag(c, 'ONE WAY IN', 330, 330, 470 + k*30, 700, undefined, (lt - .4)/.35);
  dust(c, t, 24, '255,210,140', 14); vig(c, .55); grain(c);
};

// 6. valve close-up: food goes down, can't come back
scenes.valve = (c, t, lt, k) => {
  tealBg(c, t, k, 880, .3);
  const cx = 540, cy = 1100;
  c.save(); c.translate(cx, cy); const br = 1 + Math.sin(t*2)*.012; c.scale(br, br);
  c.fillStyle = lg(c, -300, -100, 300, 400, [[0, '#F7A1A6'], [.6, '#D4616C'], [1, '#8E2C3A']]); c.beginPath(); c.moveTo(-60, -170);
  c.bezierCurveTo(200, -230, 440, -60, 380, 190); c.bezierCurveTo(320, 420, -120, 470, -280, 300); c.bezierCurveTo(-400, 160, -300, -120, -60, -170); c.closePath(); T(c, 6);
  c.save(); c.clip(); c.strokeStyle = 'rgba(120,20,40,.25)'; c.lineWidth = 6; for (let i = 0; i < 9; i++){ c.beginPath(); c.moveTo(-300 + i*80, -150); c.bezierCurveTo(-240 + i*70, 40, -320 + i*90, 220, -240 + i*80, 420); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-130, 20, 70, 150, .5, 0, TAU); c.fill(); c.restore();
  c.restore();
  c.save(); c.strokeStyle = '#E0707C'; c.lineWidth = 120; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 40, 280); c.lineTo(cx - 40, 900); c.stroke();
  c.strokeStyle = 'rgba(255,215,215,.45)'; c.lineWidth = 16; c.beginPath(); c.moveTo(cx - 76, 280); c.lineTo(cx - 76, 900); c.stroke();
  c.strokeStyle = `rgba(${GOLD},.85)`; c.lineWidth = 4; for (const dx of [-100, 20]){ c.beginPath(); c.moveTo(cx + dx, 280); c.lineTo(cx + dx, 880); c.stroke(); } c.restore();
  c.fillStyle = '#9E2F3E'; c.strokeStyle = `rgba(${GOLD},.95)`; c.lineWidth = 5;
  c.beginPath(); c.moveTo(cx - 110, 905); c.quadraticCurveTo(cx - 90, 990, cx - 28, 1010); c.lineTo(cx - 40, 920); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx + 30, 905); c.quadraticCurveTo(cx + 10, 990, cx - 52, 1010); c.lineTo(cx - 40, 920); c.closePath(); c.fill(); c.stroke();
  const f = (t*.7) % 1, fy = 330 + f*720, fa = f < .85 ? 1 : 1 - (f - .85)/.15;
  c.save(); c.globalAlpha = fa; c.fillStyle = '#7A5B2E'; c.beginPath(); c.ellipse(cx - 40, fy, 46, 40, 0, 0, TAU); c.fill(); c.fillStyle = '#9CCB4A'; c.beginPath(); c.ellipse(cx - 52, fy - 8, 20, 14, .4, 0, TAU); c.fill(); c.restore();
  if (lt > .3) arrow(c, 160, 420, 160, 420 + 340*Math.min(1, (lt - .3)/.4), `rgba(${GOLD},1)`, 18, 56);
  if (lt > 1.2){ const q = pop2(lt, 1.2, .3); c.save(); c.translate(920, 700); c.scale(q, q); c.translate(-920, -700); arrow(c, 920, 900, 920, 520, '#E8342F', 18, 56); cross(c, 920, 700, 44, '#E8342F', 18); c.restore(); }
  tag(c, 'ONE-WAY VALVE', 330, 1010, cx - 20, 960, undefined, (lt - .9)/.35); tag(c, 'STOMACH', 640, 1560, 700, 1330, '255,170,170', (lt - 1.5)/.35);
  dust(c, t, 22, '255,200,160', 16); vig(c, .55); grain(c);
};

// 7. colic: night stable, horse in pain
scenes.colic = (c, t, lt, k) => {
  planks(c, -100 - k*30, W + 200, -100, 1520, '#1A2234', '#131A2A', 6);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, 'rgba(0,0,10,.5)'], [.5, 'rgba(0,0,10,.15)'], [1, 'rgba(0,0,10,.7)']]); c.fillRect(0, 0, W, H);
  window_(c, 640 + k*20, 200, 300, 400, 'rgba(160,200,255,.85)', '#5B7FB8');
  rays(c, t, 790 + k*20, 400, 6, 1800, {a0: 2.3, da: .09, w: 100, alpha: .16, col: '150,190,255'});
  c.fillStyle = lg(c, 0, 1520, 0, H, [[0, '#0D1220'], [1, '#05070E']]); c.fillRect(0, 1520, W, 400);
  hay(c, -50, W + 50, 1800, 120, 14, ['#6E7A8C', '#56627A', '#414C63']);
  c.save(); c.translate(520 - k*40, 1450 + Math.sin(t*2.6)*6); c.rotate(Math.sin(t*2.6)*.012); c.scale(.92, .92);
  horse(c, {coat: 'night', neck: .5 + Math.sin(t*2.2)*.1, head: 1.25 + Math.sin(t*3.3)*.12, blink: .7, t: t*.9});
  const pulse = .5 + .5*Math.sin(t*5); const g = c.createRadialGradient(-70, 50, 10, -70, 50, 190); g.addColorStop(0, `rgba(255,60,50,${.55 + pulse*.3})`); g.addColorStop(1, 'rgba(255,60,50,0)'); c.fillStyle = g; c.fillRect(-300, -140, 480, 380);
  c.strokeStyle = 'rgba(255,90,70,.7)'; c.lineWidth = 6; for (let i = 0; i < 3; i++){ const r = 90 + ((t*60 + i*45) % 135); c.globalAlpha = 1 - (r - 90)/135; c.beginPath(); c.arc(-70, 50, r, .3, Math.PI*2 - .3); c.stroke(); } c.globalAlpha = 1;
  c.fillStyle = 'rgba(190,220,255,.8)'; for (let i = 0; i < 6; i++){ const u = ((t*.8 + i*.17) % 1); c.beginPath(); c.ellipse(-120 + i*50, -150 + u*120, 6, 11, 0, 0, TAU); c.fill(); }
  c.restore();
  fgFrame(c, t, k, 2); dust(c, t, 30, '170,200,255', 13); vig(c, .7); grain(c);
};

// 8. deadly fast: a clock sweeping
scenes.clock = (c, t, lt, k) => {
  tealBg(c, t, k, 540, .35);
  c.save(); c.translate(540, 980); const R = 380;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(14, 24, R + 40, 0, TAU); c.fill();
  c.fillStyle = lg(c, 0, -R, 0, R, [[0, '#F6EBD0'], [1, '#CDBB93']]); c.beginPath(); c.arc(0, 0, R, 0, TAU); T(c, 5);
  c.strokeStyle = '#B98B2E'; c.lineWidth = 34; c.stroke(); c.strokeStyle = `rgba(${GOLD},.9)`; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, R + 18, 0, TAU); c.stroke();
  const sweep = (lt*2.2)*TAU; c.fillStyle = 'rgba(232,52,47,.55)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R - 30, -Math.PI/2, -Math.PI/2 + sweep % TAU); c.closePath(); c.fill();
  c.strokeStyle = '#2A1A10'; c.lineCap = 'round'; for (let i = 0; i < 60; i++){ const a = i/60*TAU, l = i % 5 ? 20 : 46; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(Math.cos(a)*(R - 34), Math.sin(a)*(R - 34)); c.lineTo(Math.cos(a)*(R - 34 - l), Math.sin(a)*(R - 34 - l)); c.stroke(); }
  const a1 = -Math.PI/2 + (lt*2.2)*TAU; c.strokeStyle = '#E8342F'; c.lineWidth = 12; c.beginPath(); c.moveTo(-Math.cos(a1)*50, -Math.sin(a1)*50); c.lineTo(Math.cos(a1)*(R - 60), Math.sin(a1)*(R - 60)); c.stroke();
  c.strokeStyle = '#2A1A10'; c.lineWidth = 20; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R*.55); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(R*.4, R*.1); c.stroke();
  c.fillStyle = '#E8342F'; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill(); c.restore();
  dust(c, t, 24, '255,210,140', 18); vig(c, .6); grain(c);
};

// 9. biggest killers: a horse skull in the dark
scenes.skull = (c, t, lt, k) => {
  tealBg(c, t, k, 760, .3); fog(c, 1500, .22, '140,200,210');
  c.save(); c.translate(560 - k*30, 1000); c.scale(1.9, 1.9);
  const bone = lg(c, 0, -120, 0, 140, [[0, '#F1E7CB'], [.6, '#CDBE98'], [1, '#8F8062']]);
  c.fillStyle = bone; c.beginPath(); c.moveTo(-140, -30); c.bezierCurveTo(-150, -112, -60, -124, 6, -106); c.bezierCurveTo(90, -84, 180, -30, 262, -6); c.bezierCurveTo(288, 6, 288, 50, 262, 64);
  c.lineTo(112, 74); c.bezierCurveTo(70, 80, 40, 96, 10, 100); c.bezierCurveTo(-70, 104, -140, 70, -140, -30); c.closePath(); T(c, 3.4);
  c.fillStyle = lg(c, 0, 60, 0, 170, [[0, '#E4D8B8'], [1, '#8A7B5E']]); c.beginPath(); c.moveTo(110, 82); c.lineTo(258, 74); c.lineTo(254, 94); c.bezierCurveTo(216, 118, 130, 118, 60, 150); c.bezierCurveTo(10, 172, -70, 150, -86, 96); c.bezierCurveTo(-30, 116, 44, 110, 110, 82); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.restore();
  c.fillStyle = '#1B1209'; c.beginPath(); c.ellipse(-28, -22, 36, 40, -.2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,200,120,.35)'; c.beginPath(); c.ellipse(-36, -32, 10, 14, -.2, 0, TAU); c.fill();
  c.fillStyle = '#1B1209'; c.beginPath(); c.ellipse(246, 22, 10, 18, -.4, 0, TAU); c.fill();
  c.fillStyle = '#F6EFD8'; for (let i = 0; i < 7; i++){ c.beginPath(); c.roundRect(118 + i*20, 62, 14, 24, 3); c.fill(); }
  c.strokeStyle = 'rgba(80,60,30,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-100, -90); c.bezierCurveTo(-40, -60, -10, -30, 10, -10); c.stroke(); c.beginPath(); c.moveTo(60, -20); c.lineTo(180, 14); c.stroke();
  c.restore();
  const g = c.createRadialGradient(540, 1000, 50, 540, 1000, 700); g.addColorStop(0, 'rgba(232,52,47,.12)'); g.addColorStop(1, 'rgba(232,52,47,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  dust(c, t, 28, '200,230,230', 19); vig(c, .7); grain(c);
};

// 10. a bad burrito
scenes.burrito = (c, t, lt, k) => {
  tealBg(c, t, k, 300, .35);
  c.save(); c.translate(540, 1050 + Math.sin(t*2)*8); c.rotate(-.35); c.scale(1.5, 1.5);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(10, 190, 300, 30, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, 0, -90, 0, 120, [[0, '#F2D49A'], [1, '#C8A05C']]); c.beginPath(); c.roundRect(-290, -100, 520, 200, 100); T(c, 5);
  c.fillStyle = '#C9CED6'; c.beginPath(); c.roundRect(-290, -100, 190, 200, 70); c.fill(); c.strokeStyle = '#8E95A3'; c.lineWidth = 3; for (let i = 0; i < 6; i++){ c.beginPath(); c.moveTo(-280 + i*28, -92); c.lineTo(-270 + i*28, 92); c.stroke(); }
  c.fillStyle = '#7A3E1D'; for (let i = 0; i < 5; i++){ c.beginPath(); c.ellipse(240 + (i % 2)*18, -50 + i*28, 26, 16, .4, 0, TAU); c.fill(); }
  c.fillStyle = '#E8342F'; c.beginPath(); c.ellipse(262, 30, 18, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#6FBF3A'; c.beginPath(); c.ellipse(236, -14, 22, 12, .3, 0, TAU); c.fill();
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (let i = 0; i < 5; i++){ c.strokeStyle = `rgba(150,230,90,${.24 - i*.02})`; c.lineWidth = 26 - i*3; c.beginPath(); const x0 = 380 + i*80; c.moveTo(x0, 880); for (let y = 0; y < 8; y++) c.lineTo(x0 + Math.sin(t*2.4 + y*.9 + i)*46, 880 - y*85 - ((t*70 + i*30) % 40)); c.stroke(); } c.restore();
  dust(c, t, 26, '190,240,130', 6); vig(c, .65); grain(c);
};

// 11. misty dawn, silhouette
scenes.dawn = (c, t, lt, k) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#3B2E4E'], [.3, '#B5566A'], [.52, '#F59A4B'], [.62, '#FFD27A'], [1, '#2A1A14']]); c.fillRect(-300, -300, W + 600, H + 600);
  const sun = c.createRadialGradient(560, 1000, 10, 560, 1000, 420); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(.25, 'rgba(255,214,130,.8)'); sun.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = sun; c.fillRect(0, 400, W, 1200);
  [['#6B3A4A', 1080, 140, .6], ['#4A2A38', 1160, 200, .8], ['#2E1A24', 1260, 260, 1]].forEach(([col, y, amp, p], i) => { c.fillStyle = col; c.beginPath(); c.moveTo(-100, H); for (let x = -100; x <= W + 100; x += 40) c.lineTo(x - k*40*p, y + Math.sin(x*.004 + i*2)*amp*.35 + Math.sin(x*.011 + i)*amp*.12); c.lineTo(W + 100, H); c.closePath(); c.fill(); });
  c.fillStyle = 'rgba(40,16,30,.55)'; [[80, 1000, 120, 300], [960, 960, 90, 260]].forEach(([x, y, w, h]) => { c.beginPath(); c.ellipse(x - k*30, y, w, h, 0, 0, TAU); c.fill(); });
  fog(c, 1560 + Math.sin(t*.5)*14, .35);
  horse(c, {x: 450 + k*30, y: 1560, s: .9, neck: -.85 + Math.sin(t*1.1)*.04, head: .45 + Math.sin(t*1.8)*.04, coat: 'dawn', t, blink: blinkAt(t)});
  fog(c, 1800, .45); dust(c, t, 30, '255,230,180', 17); vig(c, .5); grain(c);
};

// older aliases (first version)
scenes.horseEat = scenes.grazing; scenes.horseDawn = scenes.dawn; scenes.horseSick = scenes.colic;

// background type for any template: bg:{type:'art', name:'valve', dim:.45}  (always soft/blurred, drawn once)
const _artBg = {};
FX.BG.art = (c, t, o) => {
  let cv = _artBg[o.name];
  if (!cv){ cv = document.createElement('canvas'); cv.width = W/4; cv.height = H/4; const g = cv.getContext('2d'); g.scale(.25, .25); scenes[o.name](g, 1.5, 1.5, .5, {}); _artBg[o.name] = cv; }
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cv, -60, -100, W + 120, H + 200); c.restore();
  if (o.dim){ c.fillStyle = `rgba(0,8,16,${o.dim})`; c.fillRect(-300, -300, W + 600, H + 600); }
};

window.ANI = {horse, scenes, H:{lg, F, T, texPat, limb, rays, dust, bokeh, fog, vig, grain, tealBg, forest, fgFrame, litter, tag, measure, arrow, cross, noSign, pop2, blinkAt, grass, GOLD, OUTL}};
})();
