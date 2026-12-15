'use strict';
// =====================================================================
//  ANIMALS: layered vector animals and scenes (the "illustrated documentary" look:
//  flat-ish shapes with gradients, rim light, light shafts, dust and parallax).
//  Used by TPL.still with  art:'horseHead' | 'horseEat' | 'horseSick' | 'horseDawn'.
//    ANI.horse(c, o)   draw a horse: {x, y, s, neck, head, coat, flip, t, eye}
//    ANI.scenes[name](c, t, lt, k, s)   whole 1080x1920 scene; k = camera progress 0..1 (parallax)
// =====================================================================
(function(){
const {W, H, TAU, rng} = FX;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const COATS = {
  chestnut: {top:'#C9763A', mid:'#8E4A22', low:'#4B230F', mane:'#2A130A', hoof:'#1A0F0A', rim:'255,190,110', nose:'#5A3018'},
  night:    {top:'#7385AE', mid:'#46567C', low:'#1E2842', mane:'#0C1020', hoof:'#0A0C14', rim:'150,190,255', nose:'#222A40'},
  dawn:     {top:'#4A2A1C', mid:'#2E1912', low:'#170C08', mane:'#0F0705', hoof:'#0A0504', rim:'255,170,90', nose:'#1E100A'},
};

function lg(c, x0, y0, x1, y1, stops){ const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }

// a limb as two tapered round segments + hoof
function limb(c, pts, widths, col, hoof){
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col;
  for (let i = 0; i < pts.length - 1; i++){ c.lineWidth = widths[i]; c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke(); }
  const [hx, hy] = pts[pts.length - 1]; c.fillStyle = hoof; c.beginPath(); c.moveTo(hx - 24, hy - 14); c.lineTo(hx + 26, hy - 14); c.lineTo(hx + 34, hy + 22); c.lineTo(hx - 28, hy + 22); c.closePath(); c.fill();
}

function headPath(c){
  c.beginPath(); c.moveTo(-40, -40);
  c.bezierCurveTo(60, -72, 180, -48, 285, -12);
  c.bezierCurveTo(316, 0, 324, 30, 308, 48);
  c.bezierCurveTo(290, 62, 262, 62, 245, 52);
  c.bezierCurveTo(200, 46, 150, 72, 90, 82);
  c.bezierCurveTo(40, 90, -22, 72, -48, 28);
  c.closePath();
}

// ---------------------------------------------------------------- the horse
// neck: neck rotation (rad, negative = up).  head: absolute head direction (rad, positive = pointing down).
function horse(c, o = {}){
  const K = COATS[o.coat || 'chestnut'], t = o.t || 0, neck = o.neck ?? -.95, head = o.head ?? .75;
  c.save(); c.translate(o.x || 0, o.y || 0); c.scale((o.flip ? -1 : 1)*(o.s || 1), o.s || 1);
  const body = lg(c, 0, -190, 0, 140, [[0, K.top], [.45, K.mid], [1, K.low]]);
  const far = lg(c, 0, -100, 0, 340, [[0, K.low], [1, K.mid]]);
  // far legs
  limb(c, [[170, 50], [180, 190], [172, 300], [176, 335]], [56, 34, 28], far, K.hoof);
  limb(c, [[-215, 30], [-262, 170], [-246, 300], [-243, 335]], [78, 32, 26], far, K.hoof);
  // tail
  c.fillStyle = K.mane; c.beginPath(); const sw = Math.sin(t*1.6)*18; c.moveTo(-378, -122);
  c.bezierCurveTo(-470 + sw, -70, -500 + sw*1.6, 110, -462 + sw*2, 262); c.bezierCurveTo(-430 + sw, 170, -412, 40, -366, -40); c.closePath(); c.fill();
  // body
  c.fillStyle = body; c.beginPath(); c.moveTo(230, -178);
  c.bezierCurveTo(100, -204, -100, -184, -250, -172); c.bezierCurveTo(-342, -166, -392, -110, -386, -30);
  c.bezierCurveTo(-380, 62, -330, 112, -250, 116); c.bezierCurveTo(-120, 138, 60, 138, 170, 122);
  c.bezierCurveTo(262, 106, 304, 40, 304, -30); c.bezierCurveTo(304, -112, 284, -162, 230, -178); c.closePath(); c.fill();
  // muscle highlights + belly shadow
  c.save(); c.clip(); const hg = c.createRadialGradient(-280, -60, 10, -280, -60, 190); hg.addColorStop(0, `rgba(${K.rim},.28)`); hg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = hg; c.fillRect(-460, -240, 560, 420);
  const sg = c.createRadialGradient(180, -40, 10, 180, -40, 150); sg.addColorStop(0, `rgba(${K.rim},.22)`); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(0, -200, 340, 340);
  c.fillStyle = lg(c, 0, 40, 0, 140, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); c.fillRect(-420, 40, 760, 120); c.restore();
  // rim light along the back
  c.strokeStyle = lg(c, 0, -200, 0, -60, [[0, `rgba(${K.rim},.95)`], [1, `rgba(${K.rim},0)`]]); c.lineWidth = 5; c.beginPath(); c.moveTo(230, -178);
  c.bezierCurveTo(100, -204, -100, -184, -250, -172); c.bezierCurveTo(-342, -166, -392, -110, -386, -30); c.stroke();
  // near legs
  limb(c, [[225, 50], [255, 190], [250, 300], [255, 335]], [66, 38, 30], lg(c, -300, 0, 300, 0, [[0, K.mid], [1, K.top]]), K.hoof);
  limb(c, [[-300, 30], [-352, 165], [-326, 300], [-320, 335]], [88, 36, 28], lg(c, -400, 0, -200, 0, [[0, K.mid], [1, K.top]]), K.hoof);
  // neck (rotates about the withers)
  c.save(); c.translate(250, -118); c.rotate(neck);
  const nk = lg(c, 0, -90, 0, 100, [[0, K.top], [.5, K.mid], [1, K.low]]);
  c.fillStyle = nk; c.beginPath(); c.moveTo(-60, -92); c.bezierCurveTo(100, -78, 220, -60, 340, -40); c.lineTo(340, 48); c.bezierCurveTo(220, 62, 120, 88, 0, 112); c.lineTo(-60, 100); c.closePath(); c.fill();
  // mane along the neck crest
  c.fillStyle = K.mane; c.beginPath(); c.moveTo(-70, -100); c.bezierCurveTo(90, -108, 230, -78, 352, -58); c.lineTo(352, -36); c.bezierCurveTo(230, -52, 100, -66, -70, -70); c.closePath(); c.fill();
  for (let i = 0; i < 9; i++){ const x = -40 + i*42, w = Math.sin(t*2 + i)*5; c.beginPath(); c.moveTo(x, -100 + i*3); c.quadraticCurveTo(x + 30 + w, -128 + i*3, x + 6 + w*2, -70 + i*3); c.lineTo(x + 18, -80 + i*3); c.closePath(); c.fill(); }
  c.strokeStyle = lg(c, 0, -100, 0, -30, [[0, `rgba(${K.rim},.9)`], [1, `rgba(${K.rim},0)`]]); c.lineWidth = 4; c.beginPath(); c.moveTo(-60, -94); c.bezierCurveTo(100, -80, 220, -62, 340, -42); c.stroke();
  // head
  c.translate(340, 0); c.rotate(head - neck);
  c.fillStyle = lg(c, 0, -70, 0, 90, [[0, K.top], [.5, K.mid], [1, K.low]]); headPath(c); c.fill();
  c.save(); headPath(c); c.clip();
  c.fillStyle = K.nose; c.beginPath(); c.ellipse(292, 26, 48, 40, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.moveTo(70, -58); c.bezierCurveTo(130, -46, 200, -28, 285, -8); c.lineTo(285, 4); c.bezierCurveTo(200, -16, 130, -34, 60, -40); c.closePath(); if (o.blaze) c.fill();
  c.fillStyle = lg(c, 0, 20, 0, 90, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]); c.fillRect(-60, 20, 400, 80); c.restore();
  c.strokeStyle = `rgba(${K.rim},.85)`; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-40, -40); c.bezierCurveTo(60, -72, 180, -48, 285, -12); c.stroke();
  // ear, forelock, eye, nostril
  c.fillStyle = K.mid; c.beginPath(); c.moveTo(-28, -46); c.quadraticCurveTo(-18, -128 + Math.sin(t*3)*3, 26, -54); c.closePath(); c.fill();
  c.fillStyle = K.mane; c.beginPath(); c.moveTo(-34, -52); c.quadraticCurveTo(30, -62, 74, -22); c.quadraticCurveTo(24, -36, -34, -30); c.closePath(); c.fill();
  const bl = (o.blink ?? 0); c.fillStyle = '#120905'; c.beginPath(); c.ellipse(92, -16, 13, 11*(1 - bl), -.2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(97, -20, 3.4, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(92, -16, 17, 14, -.2, Math.PI*1.1, Math.PI*1.95); c.stroke();
  c.fillStyle = '#0c0604'; c.beginPath(); c.ellipse(300, 14, 8, 13, -.5, 0, TAU); c.fill();
  c.restore(); // neck+head
  c.restore();
}

// ---------------------------------------------------------------- shared scene bits
function rays(c, t, x0, y0, n, len, o = {}){ // light shafts fanning out from a source
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){
    const a = (o.a0 ?? 1.9) + i*(o.da ?? .14) + Math.sin(t*.4 + i)*.015, w = (o.w ?? 70) + (i % 3)*30;
    const g = c.createLinearGradient(x0, y0, x0 + Math.cos(a)*len, y0 + Math.sin(a)*len); g.addColorStop(0, `rgba(${o.col || '255,200,120'},${o.alpha ?? .2})`); g.addColorStop(1, `rgba(${o.col || '255,200,120'},0)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a - w/len)*len, y0 + Math.sin(a - w/len)*len); c.lineTo(x0 + Math.cos(a + w/len)*len, y0 + Math.sin(a + w/len)*len); c.closePath(); c.fill();
  }
  c.restore();
}
function dust(c, t, n, col = '255,225,170', seed = 5){
  const r = rng(seed); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const x = r()*W, y0 = r()*H, sp = 10 + r()*30, sz = 2 + r()*5; c.fillStyle = `rgba(${col},${.15 + r()*.5})`; c.beginPath(); c.arc((x + Math.sin(t*.7 + i)*40 + W)%W, (y0 - t*sp + H*10)%H, sz, 0, TAU); c.fill(); }
  c.restore();
}
function planks(c, x0, x1, y0, y1, base, dark, seed = 3){
  const r = rng(seed), n = Math.ceil((x1 - x0)/110);
  for (let i = 0; i < n; i++){ const x = x0 + i*110; c.fillStyle = r() > .5 ? base : dark; c.fillRect(x, y0, 110, y1 - y0); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 104, y0, 6, y1 - y0);
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let j = 0; j < 4; j++){ const gx = x + 20 + r()*70; c.beginPath(); c.moveTo(gx, y0); c.bezierCurveTo(gx + 8, y0 + (y1 - y0)*.3, gx - 8, y0 + (y1 - y0)*.6, gx + 3, y1); c.stroke(); } }
}
function hay(c, x0, x1, y, h, seed = 9, col = ['#E8C060', '#C9993A', '#A8742A']){
  const r = rng(seed); c.lineCap = 'round';
  for (let i = 0; i < 520; i++){ const x = x0 + r()*(x1 - x0), yy = y - r()*h*Math.pow(r(), .6), len = 30 + r()*70, a = -.6 - r()*1.9; c.strokeStyle = col[i % 3]; c.lineWidth = 2 + r()*3; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + Math.cos(a)*len, yy + Math.sin(a)*len*.6); c.stroke(); }
}
function window_(c, x, y, w, h, glow, sky){
  c.fillStyle = '#1a0f08'; c.fillRect(x - 18, y - 18, w + 36, h + 36); c.fillStyle = sky; c.fillRect(x, y, w, h);
  const g = c.createRadialGradient(x + w*.5, y + h*.4, 10, x + w*.5, y + h*.4, w); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#1a0f08'; c.fillRect(x + w/2 - 7, y, 14, h); c.fillRect(x, y + h/2 - 7, w, 14);
}
function vig(c, a){ const g = c.createRadialGradient(W/2, H/2, 480, W/2, H/2, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function blinkAt(t){ const m = (t % 4.2); return m > 4 ? Math.sin((m - 4)/.2*Math.PI) : 0; }

// ---------------------------------------------------------------- scenes
const scenes = {};

// big horse head in profile, warm rim light on a deep teal background
scenes.horseHead = (c, t, lt, k, s) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#123A44'], [.55, '#0B2229'], [1, '#050F14']]); c.fillRect(-300, -300, W + 600, H + 600);
  const gl = c.createRadialGradient(900 - k*60, 250, 20, 900 - k*60, 250, 900); gl.addColorStop(0, 'rgba(255,170,80,.55)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
  rays(c, t, 980 - k*60, -40, 7, 1900, {a0: 1.95, da: .13, alpha: .16});
  // far foliage silhouettes
  c.fillStyle = 'rgba(4,20,24,.75)'; for (let i = 0; i < 6; i++){ const x = 80 + i*190 - k*30; c.beginPath(); c.ellipse(x, 1500 + (i % 2)*40, 150, 360, 0, 0, TAU); c.fill(); }
  horse(c, {x: -770 - k*70, y: 1180, s: 2.1, neck: -.42, head: .62, blink: blinkAt(t), t, blaze: false});
  c.fillStyle = lg(c, 0, 1500, 0, H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.65)']]); c.fillRect(0, 1500, W, 420);
  dust(c, t, 36, '255,210,140', 11); vig(c, .6);
};

// stable, warm window light, horse with its head down in the hay
scenes.horseEat = (c, t, lt, k, s) => {
  planks(c, -100 - k*30, W + 200, -100, 1500, '#3A2414', '#2E1B0E', 4);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, 'rgba(0,0,0,.45)'], [.5, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.6)']]); c.fillRect(0, 0, W, H);
  window_(c, 90 - k*20, 220, 330, 440, 'rgba(255,214,140,.95)', '#F7C66B');
  rays(c, t, 250 - k*20, 440, 6, 1700, {a0: .55, da: .1, w: 110, alpha: .2});
  c.fillStyle = lg(c, 0, 1500, 0, H, [[0, '#2A1A0E'], [1, '#150B05']]); c.fillRect(0, 1500, W, 420);
  hay(c, -50, W + 50, 1760, 200, 9);
  horse(c, {x: 410 + k*30, y: 1500, s: .88, neck: .55, head: 1.2, blink: blinkAt(t), t, blaze: true});
  hay(c, 500, W + 60, 1830, 150, 21);
  dust(c, t, 44, '255,225,170', 7); vig(c, .55);
};

// cold night stable, a horse standing with its head hanging low
scenes.horseSick = (c, t, lt, k, s) => {
  planks(c, -100 - k*30, W + 200, -100, 1520, '#1A2234', '#131A2A', 6);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, 'rgba(0,0,10,.5)'], [.5, 'rgba(0,0,10,.15)'], [1, 'rgba(0,0,10,.7)']]); c.fillRect(0, 0, W, H);
  window_(c, 640 + k*20, 200, 300, 400, 'rgba(160,200,255,.85)', '#5B7FB8');
  rays(c, t, 790 + k*20, 400, 6, 1800, {a0: 2.3, da: .09, w: 100, alpha: .16, col: '150,190,255'});
  c.fillStyle = lg(c, 0, 1520, 0, H, [[0, '#0D1220'], [1, '#05070E']]); c.fillRect(0, 1520, W, 400);
  hay(c, -50, W + 50, 1800, 120, 14, ['#6E7A8C', '#56627A', '#414C63']);
  horse(c, {x: 410 - k*40, y: 1500, s: .88, neck: .62, head: 1.3, coat: 'night', blink: .6, t: t*.5});
  dust(c, t, 30, '170,200,255', 13); vig(c, .7);
};

// misty dawn field, silhouette of a horse with its head up
scenes.horseDawn = (c, t, lt, k, s) => {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#3B2E4E'], [.3, '#B5566A'], [.52, '#F59A4B'], [.62, '#FFD27A'], [1, '#2A1A14']]); c.fillRect(-300, -300, W + 600, H + 600);
  const sun = c.createRadialGradient(560, 1000, 10, 560, 1000, 420); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(.25, 'rgba(255,214,130,.8)'); sun.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = sun; c.fillRect(0, 400, W, 1200);
  [['#6B3A4A', 1080, 140, .6], ['#4A2A38', 1160, 200, .8], ['#2E1A24', 1260, 260, 1]].forEach(([col, y, amp, p], i) => { c.fillStyle = col; c.beginPath(); c.moveTo(-100, H); for (let x = -100; x <= W + 100; x += 40) c.lineTo(x - k*40*p, y + Math.sin(x*.004 + i*2)*amp*.35 + Math.sin(x*.011 + i)*amp*.12); c.lineTo(W + 100, H); c.closePath(); c.fill(); });
  c.fillStyle = 'rgba(40,16,30,.55)'; [[80, 1000, 120, 300], [960, 960, 90, 260]].forEach(([x, y, w, h]) => { c.beginPath(); c.ellipse(x - k*30, y, w, h, 0, 0, TAU); c.fill(); });
  const fog = (y, a) => { const g = c.createLinearGradient(0, y - 160, 0, y + 160); g.addColorStop(0, 'rgba(255,200,150,0)'); g.addColorStop(.5, `rgba(255,205,160,${a})`); g.addColorStop(1, 'rgba(255,200,150,0)'); c.fillStyle = g; c.fillRect(0, y - 160, W, 320); };
  fog(1560 + Math.sin(t*.5)*14, .35);
  horse(c, {x: 450 + k*30, y: 1560, s: .9, neck: -.85, head: .45, coat: 'dawn', t, blink: blinkAt(t)});
  fog(1800, .45);
  dust(c, t, 30, '255,230,180', 17); vig(c, .5);
};

// background type for any template: bg:{type:'art', name:'horseEat', dim:.45}  (always soft/blurred)
const _artBg = {};
FX.BG.art = (c, t, o) => { // drawn once at 1/4 size and scaled up: cheap, and the upscale is the blur
  const key = o.name; let cv = _artBg[key];
  if (!cv){ cv = document.createElement('canvas'); cv.width = W/4; cv.height = H/4; const g = cv.getContext('2d'); g.scale(.25, .25); scenes[o.name](g, 1.5, 1.5, .5, {}); _artBg[key] = cv; }
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cv, -60, -100, W + 120, H + 200); c.restore();
  if (o.dim){ c.fillStyle = `rgba(0,8,16,${o.dim})`; c.fillRect(-300, -300, W + 600, H + 600); }
};
window.ANI = {horse, scenes};
})();
