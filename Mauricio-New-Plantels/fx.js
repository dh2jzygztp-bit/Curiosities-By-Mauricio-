'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — effects: easing, backgrounds, camera, overlays,
//  icons, captions.  Everything draws on a 1080x1920 canvas and is a pure
//  function of time, so any frame can be rendered in any order.
// =====================================================================
(function(){
const W = 1080, H = 1920, TAU = Math.PI*2;
const OL = '#17120F';
const FONT = '"Inter Display", Inter, sans-serif';
const FONT_T = 'Anton, Impact, sans-serif';

// ---------------------------------------------------------------- math
const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a)*t;
const prog = (t, a, b) => clamp((t - a)/(b - a));
const ease = t => { t = clamp(t); return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = t => Math.pow(clamp(t), 3);
const easeBack = t => { t = clamp(t); const c1 = 2.2, c3 = c1 + 1; return 1 + c3*Math.pow(t - 1, 3) + c1*Math.pow(t - 1, 2); };
const elastic = t => { t = clamp(t); return t === 0 || t === 1 ? t : Math.pow(2, -10*t)*Math.sin((t*10 - .75)*TAU/3) + 1; };
const pop = (t, t0, d = .2) => easeBack(prog(t, t0, t0 + d));
function rng(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const R0 = rng(7);
// decaying punch, e.g. zoom kick or shake strength, for each hit time
function kick(t, times, dur = .35){ let v = 0; for (const t0 of times || []){ const d = t - t0; if (d >= 0 && d < dur) v = Math.max(v, Math.pow(1 - d/dur, 2)); } return v; }
function shakeXY(t, amt){ return [Math.sin(t*91)*amt + Math.sin(t*37)*amt*.5, Math.cos(t*73)*amt + Math.cos(t*29)*amt*.4]; }

// "beats": [[time, value...], ...] → current entry and snap progress (cut-out style pose swaps)
function beatAt(beats, lt, snap = .12){
  let i = 0; for (let j = 0; j < beats.length; j++) if (lt >= beats[j][0]) i = j;
  const cur = beats[i], prev = beats[Math.max(0, i - 1)];
  const k = i === 0 ? 1 : easeBack(prog(lt, cur[0], cur[0] + snap));
  return {cur, prev, k, i, since:lt - cur[0]};
}

// ---------------------------------------------------------------- canvas helpers
function rr(c, x, y, w, h, r){ c.beginPath(); c.roundRect(x, y, w, h, r); }
function glow(c, x, y, r, col, a = 1){ const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, 2*r, 2*r); c.restore(); }
function text(c, s, x, y, size, o = {}){
  if ((o.alpha ?? 1) <= .001) return;
  c.save(); c.globalAlpha *= o.alpha ?? 1;
  c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.scale != null) c.scale(o.scale, o.scale);
  c.font = `${o.weight || 900} ${size}px ${o.font || FONT}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.ls) c.letterSpacing = o.ls + 'px';
  c.lineJoin = 'round';
  if (o.shadow){ c.save(); c.translate(0, size*.08); c.fillStyle = o.shadow; if (o.stroke){ c.lineWidth = o.strokeW || size*.2; c.strokeStyle = o.shadow; c.strokeText(s, 0, 0); } c.fillText(s, 0, 0); c.restore(); }
  if (o.stroke){ c.lineWidth = o.strokeW || size*.2; c.strokeStyle = o.stroke; c.strokeText(s, 0, 0); }
  c.fillStyle = o.color || '#fff'; c.fillText(s, 0, 0);
  c.restore();
}
function fitSize(c, s, size, maxW, font = FONT, weight = 900){ c.save(); c.font = `${weight} ${size}px ${font}`; const w = c.measureText(s).width; c.restore(); return w > maxW ? size*maxW/w : size; }

// ---------------------------------------------------------------- backgrounds
// BG[name](c, t, o) — every background fills (and over-fills) the frame so camera moves never show edges
const STARS = Array.from({length:160}, () => ({x:R0()*1400 - 160, y:R0()*1300 - 100, r:R0()*2.6 + .6, p:R0()*TAU}));
const BLOBS = Array.from({length:14}, () => ({x:R0()*W, y:R0()*H, r:R0()*260 + 160, p:R0()*TAU, k:R0()}));
const BG = {
  solid(c, t, o){ c.fillStyle = o.color || '#2B6CB0'; c.fillRect(-600, -600, W + 1200, H + 1200); },
  gradient(c, t, o){ const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.a || '#3A7BD5'); g.addColorStop(1, o.b || '#1B3A7A'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200); },
  sunburst(c, t, o){
    const cx = o.cx ?? W/2, cy = o.cy ?? H*.42, n = o.rays || 18, a = o.a || '#FFC93C', b = o.b || '#FFB01F';
    c.fillStyle = b; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.save(); c.translate(cx, cy); c.rotate(t*(o.spin ?? .12)); c.fillStyle = a;
    for (let i = 0; i < n; i++){ const a0 = i*TAU/n; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 2600, a0, a0 + TAU/n/2); c.closePath(); c.fill(); }
    c.restore();
    const g = c.createRadialGradient(cx, cy, 80, cx, cy, 1300); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  },
  dots(c, t, o){
    c.fillStyle = o.color || '#5B4BDB'; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.fillStyle = o.dot || 'rgba(255,255,255,.13)'; const s = o.size || 46, off = (t*(o.speed ?? 20)) % s;
    for (let y = -s*2; y < H + s*2; y += s) for (let x = -s*2; x < W + s*2; x += s){ const xx = x + ((y/s) % 2 ? s/2 : 0) + off, yy = y + off; c.beginPath(); c.arc(xx, yy, s*.16, 0, TAU); c.fill(); }
  },
  paper(c, t, o){
    c.fillStyle = o.color || '#F4EBD8'; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.strokeStyle = o.line || 'rgba(70,110,170,.16)'; c.lineWidth = 3;
    for (let x = -600; x < W + 600; x += 60){ c.beginPath(); c.moveTo(x, -600); c.lineTo(x, H + 600); c.stroke(); }
    for (let y = -600; y < H + 600; y += 60){ c.beginPath(); c.moveTo(-600, y); c.lineTo(W + 600, y); c.stroke(); }
  },
  night(c, t, o){
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.a || '#0E1A4F'); g.addColorStop(1, o.b || '#2A2F8F'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
    for (const s of STARS){ c.globalAlpha = .45 + .55*Math.abs(Math.sin(t*1.6 + s.p)); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    if (o.moon !== false){ glow(c, 820, 300, 260, 'rgba(255,250,220,.35)'); c.fillStyle = '#FFF8DC'; c.beginPath(); c.arc(820, 300, 120, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,190,150,.35)'; for (const [x, y, r] of [[780, 270, 22], [860, 340, 16], [840, 250, 10]]){ c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
  },
  ocean(c, t, o){
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.sky || '#7EC8F2'); g.addColorStop(.42, o.sky2 || '#CFEFFF'); g.addColorStop(.42, o.sea || '#2D8BD6'); g.addColorStop(1, o.deep || '#123E8C'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 8; c.lineCap = 'round';
    for (let r = 0; r < 9; r++){ const y = H*.45 + r*r*14 + r*30; c.beginPath(); for (let x = -100; x < W + 100; x += 20){ const yy = y + Math.sin(x*.012 + t*1.6 + r)*8; x < -90 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.globalAlpha = .5 - r*.04; c.stroke(); }
    c.globalAlpha = 1;
  },
  alarm(c, t, o){
    const pulse = .5 + .5*Math.sin(t*TAU*1.6);
    c.fillStyle = `rgb(${150 + pulse*80},${20 + pulse*10},${30})`; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.save(); c.translate(W/2, H*.4); c.rotate(t*3); for (let i = 0; i < 2; i++){ c.rotate(Math.PI); const g = c.createLinearGradient(0, 0, 1600, 0); g.addColorStop(0, 'rgba(255,200,120,.55)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(1800, -420); c.lineTo(1800, 420); c.closePath(); c.fill(); }
    c.restore();
    c.fillStyle = 'rgba(0,0,0,.18)'; for (let y = -200; y < H + 200; y += 160){ c.save(); c.translate(0, y + (t*120) % 160); c.rotate(-.35); c.fillRect(-600, 0, W + 1200, 60); c.restore(); }
  },
  dark(c, t, o){
    const g = c.createRadialGradient(W/2, H*.4, 50, W/2, H*.45, 1300); g.addColorStop(0, o.a || '#4B2A7B'); g.addColorStop(1, o.b || '#0D0618'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
  },
  blur(c, t, o){
    c.fillStyle = o.color || '#1D2333'; c.fillRect(-600, -600, W + 1200, H + 1200);
    const cols = o.cols || ['#E8453C', '#F2C14E', '#3A86FF', '#8338EC'];
    c.save(); c.filter = 'blur(60px)';
    BLOBS.forEach((b, i) => { c.globalAlpha = .45; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(b.x + Math.sin(t*.5 + b.p)*60, b.y + Math.cos(t*.4 + b.p)*60, b.r, 0, TAU); c.fill(); });
    c.restore();
  },
  wall(c, t, o){
    c.fillStyle = o.color || '#7A2E2E'; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.fillStyle = o.pattern || 'rgba(0,0,0,.12)';
    for (let y = -400; y < H + 400; y += 120) for (let x = -400; x < W + 400; x += 120){ const xx = x + ((y/120) % 2 ? 60 : 0); c.beginPath(); c.moveTo(xx, y - 26); c.lineTo(xx + 18, y); c.lineTo(xx, y + 26); c.lineTo(xx - 18, y); c.closePath(); c.fill(); }
    const wy = o.floor ?? H*.72; c.fillStyle = o.wood || '#5A3A22'; c.fillRect(-600, wy, W + 1200, H); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-600, wy, W + 1200, 18);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; for (let x = -600; x < W + 600; x += 170){ c.beginPath(); c.moveTo(x, wy + 18); c.lineTo(x, H + 600); c.stroke(); }
  },
  sky(c, t, o){
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.a || '#4FA3F7'); g.addColorStop(1, o.b || '#BDE6FF'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.fillStyle = 'rgba(255,255,255,.95)';
    for (const [x0, y, s, v] of [[100, 300, 1.2, 14], [700, 560, .9, 10], [300, 900, 1.4, 18], [900, 1250, 1, 12]]){ const x = ((x0 + t*v) % (W + 500)) - 250; for (const [dx, dy, r] of [[0, 0, 70], [70, -30, 80], [150, 0, 66], [75, 20, 70]]){ c.beginPath(); c.arc(x + dx*s, y + dy*s, r*s, 0, TAU); c.fill(); } }
  },
  sub(c, t, o){   // submarine interior: pipes, gauges, porthole, optional red alarm light
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.a || '#2F4F4C'); g.addColorStop(1, o.b || '#14262A'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.fillStyle = 'rgba(0,0,0,.18)'; for (let x = -600; x < W + 600; x += 220) c.fillRect(x, -600, 8, H + 1200);
    c.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 140; y < H; y += 300) for (let x = -560; x < W + 600; x += 44){ c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
    for (const [y, r, col] of [[210, 34, '#7A8C87'], [300, 22, '#A0522D'], [1560, 40, '#6B7F7A']]){ c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 8; c.fillRect(-600, y - r, W + 1200, 2*r); c.strokeRect(-600, y - r, W + 1200, 2*r); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-600, y - r + 6, W + 1200, r*.35); c.fillStyle = col; for (let x = -500; x < W + 500; x += 260){ c.fillRect(x, y - r - 10, 30, 2*r + 20); c.strokeRect(x, y - r - 10, 30, 2*r + 20); } }
    for (const [x, y] of [[180, 560], [900, 640]]){ c.fillStyle = '#DEE2E6'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.arc(x, y, 62, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 6; const a = -2.2 + Math.sin(t*3 + x)*.25 + (o.alarm ? Math.sin(t*20)*.3 : 0); c.strokeStyle = '#E03131'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a)*46, y + Math.sin(a)*46); c.stroke(); c.fillStyle = OL; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); }
    c.save(); c.translate(540, 520); c.fillStyle = '#8D9A96'; c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); c.stroke();
    const wg = c.createLinearGradient(0, -90, 0, 90); wg.addColorStop(0, '#0B4F6C'); wg.addColorStop(1, '#02131F'); c.fillStyle = wg; c.beginPath(); c.arc(0, 0, 88, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(190,235,255,.6)'; for (let i = 0; i < 6; i++){ const by = 80 - ((t*40 + i*37) % 170); c.beginPath(); c.arc(-50 + i*20, by, 4 + (i % 3)*2, 0, TAU); c.fill(); }
    c.fillStyle = OL; for (let i = 0; i < 8; i++){ const a = i*TAU/8; c.beginPath(); c.arc(Math.cos(a)*104, Math.sin(a)*104, 7, 0, TAU); c.fill(); } c.restore();
    c.fillStyle = '#1B2B2E'; c.fillRect(-600, 1640, W + 1200, H); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 6; for (let x = -600; x < W + 600; x += 50){ c.beginPath(); c.moveTo(x, 1640); c.lineTo(x - 80, H + 600); c.stroke(); }
    if (o.alarm){ const p = .5 + .5*Math.sin(t*TAU*1.4); c.fillStyle = `rgba(255,30,30,${.12 + .22*p})`; c.fillRect(-600, -600, W + 1200, H + 1200); glow(c, 900, 120, 380, `rgba(255,40,40,${.5*p})`); c.fillStyle = '#C92A2A'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.arc(900, 120, 44, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
    if (o.hot){ c.fillStyle = 'rgba(255,120,40,.16)'; c.fillRect(-600, -600, W + 1200, H + 1200); }
  },
  deep(c, t, o){  // deep ocean with light rays, bubbles and marine snow
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.a || '#1D6FA3'); g.addColorStop(.5, o.mid || '#0B3B5C'); g.addColorStop(1, o.b || '#020E1A'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++){ const x = 100 + i*190 + Math.sin(t*.5 + i)*40; const rg = c.createLinearGradient(0, -100, 0, 1300); rg.addColorStop(0, 'rgba(160,220,255,.18)'); rg.addColorStop(1, 'rgba(160,220,255,0)'); c.fillStyle = rg; c.beginPath(); c.moveTo(x - 30, -100); c.lineTo(x + 30, -100); c.lineTo(x + 160, 1300); c.lineTo(x - 60, 1300); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = 'rgba(200,235,250,.5)'; STARS.forEach((s, i) => { const y = ((s.y + 400 + t*(20 + s.r*8)) % (H + 200)) - 100; c.beginPath(); c.arc(s.x, y, s.r*.8, 0, TAU); c.fill(); });
    c.strokeStyle = 'rgba(200,240,255,.55)'; c.lineWidth = 3; for (let i = 0; i < 14; i++){ const x = (i*137) % W, y = H - ((t*140 + i*211) % (H + 200)); c.beginPath(); c.arc(x + Math.sin(t*3 + i)*10, y, 6 + (i % 4)*3, 0, TAU); c.stroke(); }
  },
  image(c, t, o){ const img = IMG(o.src); BG.solid(c, t, {color:o.color || '#222'}); if (img && img.complete && img.naturalWidth){ const k = Math.max(W/img.naturalWidth, H/img.naturalHeight)*(o.zoom || 1); const w = img.naturalWidth*k, h = img.naturalHeight*k; c.save(); if (o.blur) c.filter = `blur(${o.blur}px)`; c.drawImage(img, (W - w)/2, (H - h)/2, w, h); c.restore(); } },
  // ---- detailed rooms (sharp, busy, outlined): kitchen, kidroom, lab, bedroom, aquarium
  kitchen(c, t, o){   // breakfast kitchen: window with morning sky, cabinets, fridge with magnets, counter, table with breakfast, tiled floor
    const fy = o.floor ?? 1380;
    c.fillStyle = '#FFF0D2'; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.fillStyle = 'rgba(230,170,90,.16)'; for (let x = -600; x < W + 600; x += 70) c.fillRect(x, -600, 30, fy + 600);
    roomWindow(c, t, 300, 250, 420, 430, {curtain:'#E8484F', check:true});
    for (const [x, w] of [[-120, 390], [790, 420]]) cabinets(c, x, 110, w, 300);
    if (window.FISH) FISH.clock(c, 540, 150, 78, 7.8 + t/600, {rim:'#2F9E44'});
    tiles(c, -120, 700, W + 240, 300, '#FFFFFF', '#8EC5FC');
    c.strokeStyle = OL; c.lineWidth = 8;
    c.fillStyle = '#F1F3F5'; c.fillRect(-120, 990, W + 240, 46); c.strokeRect(-120, 990, W + 240, 46);
    cabinets(c, -120, 1036, 940, fy - 1036, {doors:5});
    fridge(c, 800, 400, 300, fy - 400, t);
    toaster(c, 170, 992, t); kettle(c, 470, 992, t); fruitBowl(c, 650, 992);
    for (const [px, col] of [[340, '#E8590C'], [420, '#2F9E44'], [520, '#1971C2']]){ pot(c, px, 690, col); }
    floorTiles(c, fy, o.tiles || ['#F4E3C3', '#D9822B']);
    if (o.table !== false) breakfastTable(c, o.tableX ?? 540, o.tableY ?? 1420, t);
  },
  kidroom(c, t, o){   // a kid's bedroom: starry wallpaper, window, toy shelves, posters, bunting, rug, wooden floor
    const fy = o.floor ?? 1300;
    c.fillStyle = o.wall || '#BFE3F7'; c.fillRect(-600, -600, W + 1200, H + 1200);
    const r = rng(21); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 46; i++){ const x = r()*(W + 200) - 100, y = r()*fy; MAU.star(c, x, y, 12 + r()*8, 5 + r()*3); c.fill(); }
    bunting(c, t, -40, 70, W + 80);
    const wx = o.windowX ?? 70; roomWindow(c, t, wx, 230, 380, 470, {curtain:'#FFC93C'});
    shelves(c, t, o.shelfX ?? 600, 230);
    posterDino(c, o.posterX ?? 520, 840); posterSpace(c, o.poster2X ?? 870, 840, t);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 8; c.fillRect(-120, fy - 40, W + 240, 40); c.strokeRect(-120, fy - 40, W + 240, 40);
    woodFloor(c, fy, '#D9A066', '#B9803F');
    rug(c, 540, fy + 330, 470, 150, ['#FF8787', '#FFD43B', '#74C0FC']);
    toyBox(c, o.toyX ?? 120, fy + 60);
  },
  lab(c, t, o){       // a science lab in Israel: flag, whiteboard, monitors, beakers, shelves, tiled floor
    const fy = o.floor ?? 1180;
    c.fillStyle = '#DDE8F0'; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.strokeStyle = 'rgba(80,110,140,.18)'; c.lineWidth = 4; for (let y = 60; y < fy; y += 120){ c.beginPath(); c.moveTo(-600, y); c.lineTo(W + 600, y); c.stroke(); }
    for (let x = 60; x < W; x += 320){ c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 6; c.fillRect(x, -10, 200, 34); c.strokeRect(x, -10, 200, 34); glow(c, x + 100, 30, 200, 'rgba(255,255,220,.45)'); }
    c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(90, 210); c.lineTo(90, 520); c.stroke();
    if (window.FISH) FISH.israelFlag(c, 90, 220, 230, t);
    whiteboard(c, 380, 190, 420, 330, t);
    labShelf(c, 840, 220, t);
    if (window.FISH) FISH.clock(c, 960, 640, 60, 10 + t/600, {rim:'#1C7ED6'});
    c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#ADB5BD'; c.fillRect(-120, 880, W + 240, 40); c.strokeRect(-120, 880, W + 240, 40);
    c.fillStyle = '#E9ECEF'; c.fillRect(-120, 920, W + 240, fy - 920); c.strokeRect(-120, 920, W + 240, fy - 920);
    for (let x = -60; x < W; x += 200){ c.strokeRect(x, 940, 180, fy - 960); c.fillStyle = '#868E96'; c.fillRect(x + 150, 960 + (fy - 980)/2 - 20, 10, 40); c.fillStyle = '#E9ECEF'; }
    monitor(c, 150, 880, t, 'graph'); monitor(c, 470, 880, t, 'fish'); beakers(c, 700, 880, t); microscope(c, 930, 880);
    labFloor(c, fy);
    if (o.target){ const [tx, ty] = o.target; c.save(); c.translate(tx, ty); c.scale(1, .32); for (let i = 0; i < 4; i++){ c.fillStyle = i % 2 ? '#FFFFFF' : '#F03E3E'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 170 - i*42, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
  },
  bedroom(c, t, o){   // a cosy bedroom wall (frames jump on o.bangs), window, nightstand, rug — for the fish's "bedroom" gag
    const fy = o.floor ?? 1420, bang = kick(t, o.bangs || [], .5);
    c.fillStyle = '#F7D6E0'; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.fillStyle = 'rgba(214,51,108,.12)'; for (let x = -600; x < W + 600; x += 90) c.fillRect(x, -600, 44, fy + 600);
    roomWindow(c, t, 620, 260, 360, 420, {curtain:'#845EF7'});
    const fr = (x, y, w, h, k, draw) => { c.save(); c.translate(x, y - Math.abs(Math.sin(t*40))*bang*24); c.rotate(k*bang*.35 + k*.03); c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -h/2 - 40); c.lineTo(-w*.3, -h/2); c.moveTo(0, -h/2 - 40); c.lineTo(w*.3, -h/2); c.stroke(); c.fillStyle = '#C08A3E'; c.lineWidth = 8; c.fillRect(-w/2 - 18, -h/2 - 18, w + 36, h + 36); c.strokeRect(-w/2 - 18, -h/2 - 18, w + 36, h + 36); c.save(); c.beginPath(); c.rect(-w/2, -h/2, w, h); c.clip(); draw(); c.restore(); c.strokeRect(-w/2, -h/2, w, h); c.restore(); };
    fr(200, 420, 220, 260, -1, () => { c.fillStyle = '#8FE0EE'; c.fillRect(-200, -200, 400, 400); if (window.FISH){ FISH.goldfish(c, -30, 10, .42, {t:0, expr:'happy', swim:0}); FISH.goldfish(c, 50, -60, .28, {t:0, expr:'love', swim:0, flip:true}); } });
    fr(330, 820, 200, 150, 1, () => { c.fillStyle = '#74C0FC'; c.fillRect(-200, -200, 400, 400); c.fillStyle = '#2F9E44'; c.beginPath(); c.moveTo(-120, 80); c.lineTo(-20, -40); c.lineTo(40, 30); c.lineTo(90, -10); c.lineTo(140, 80); c.closePath(); c.fill(); c.fillStyle = '#FFE066'; c.beginPath(); c.arc(60, -40, 22, 0, TAU); c.fill(); });
    fr(880, 860, 150, 190, -1, () => { c.fillStyle = '#FFF3BF'; c.fillRect(-200, -200, 400, 400); text(c, 'HOME', 0, -40, 40, {color:'#C2255C'}); text(c, 'SWEET', 0, 4, 40, {color:'#C2255C'}); text(c, 'BOWL', 0, 48, 40, {color:'#C2255C'}); });
    if (bang > .05){ c.save(); c.strokeStyle = OL; c.lineWidth = 6; c.globalAlpha = bang; for (const [x, y, a] of [[60, 640, -.4], [1000, 560, .5], [540, 120, 1.4]]){ c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a)*70, y + Math.sin(a)*70); c.lineTo(x + Math.cos(a + .5)*110, y + Math.sin(a + .5)*110); c.stroke(); } c.restore(); }
    c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 8; c.fillRect(-120, fy - 36, W + 240, 36); c.strokeRect(-120, fy - 36, W + 240, 36);
    woodFloor(c, fy, '#C98A4B', '#A86B32');
    rug(c, 540, fy + 300, 480, 140, ['#B197FC', '#FFFFFF', '#F783AC']);
    nightstand(c, o.standX ?? 900, fy + 40, t, bang);
  },
  aquarium(c, t, o){  // inside an aquarium, full frame: water, light rays, plants, rocks, pebbles, bubbles
    const fy = o.floor ?? 1560;
    const g = c.createLinearGradient(0, -200, 0, H); g.addColorStop(0, '#9EE6F2'); g.addColorStop(.5, '#3DB3CF'); g.addColorStop(1, '#1D7EA3'); c.fillStyle = g; c.fillRect(-600, -600, W + 1200, H + 1200);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++){ const x = -100 + i*230 + Math.sin(t*.6 + i)*40; c.fillStyle = 'rgba(210,250,255,.11)'; c.beginPath(); c.moveTo(x, -200); c.lineTo(x + 90, -200); c.lineTo(x + 320, H); c.lineTo(x + 120, H); c.closePath(); c.fill(); } c.restore();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 5; for (let i = 0; i < 9; i++){ const y = 40 + (i % 3)*26; c.beginPath(); for (let x = -100 + i*140; x < -100 + i*140 + 120; x += 10) c.lineTo(x, y + Math.sin(x*.05 + t*2)*6); c.stroke(); }
    c.fillStyle = 'rgba(20,90,110,.45)'; c.beginPath(); c.moveTo(-200, fy - 120); for (let x = -200; x <= W + 200; x += 60) c.lineTo(x, fy - 160 - Math.sin(x*.006 + 1)*60 - Math.sin(x*.017)*25); c.lineTo(W + 200, fy); c.lineTo(-200, fy); c.closePath(); c.fill();
    if (window.FISH){
      for (const [x, h, col] of [[70, 620, '#1F7A4D'], [210, 420, '#2B8A3E'], [880, 700, '#1F7A4D'], [1010, 480, '#2B8A3E']]) FISH.plant(c, x, fy + 10, h, t, col, {blades:6, seed:x});
      rock(c, 330, fy + 20, 150, 90, '#868E96'); rock(c, 760, fy + 30, 190, 110, '#6C757D');
      FISH.gravel(c, -120, W + 120, fy, H + 200, 11);
      for (const [x, h, col] of [[-10, 360, '#40C057'], [470, 220, '#51CF66'], [1080, 380, '#37B24D']]) FISH.plant(c, x, fy + 120, h, t, col, {blades:5, seed:x + 3});
    }
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; const r = rng(5);
    for (let i = 0; i < 22; i++){ const bx = r()*W, sp = 90 + r()*120, ph = r()*H; const by = H - ((t*sp + ph) % (H + 100)); c.beginPath(); c.arc(bx + Math.sin(t*2 + i)*12, by, 5 + r()*10, 0, TAU); c.stroke(); }
  },
};
// ---- room parts used by the backgrounds above
function roomWindow(c, t, x, y, w, h, o = {}){
  c.save(); c.strokeStyle = OL; c.lineWidth = 8;
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#7CC6F2'); g.addColorStop(.75, '#CDEBFF'); g.addColorStop(1, '#FFE3B3'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  glow(c, x + w*.72, y + h*.62, 160, 'rgba(255,230,140,.8)'); c.fillStyle = '#FFE066'; c.beginPath(); c.arc(x + w*.72, y + h*.62, 46, 0, TAU); c.fill(); c.lineWidth = 5; c.stroke();
  c.fillStyle = '#FFFFFF'; for (const [cx, cy, s] of [[.25, .2, 1], [.7, .3, .8]]){ const xx = x + ((cx*w + t*12) % (w + 160)) - 60, yy = y + cy*h; for (const [dx, dy, rr2] of [[0, 0, 34], [34, -14, 40], [70, 0, 32]]){ c.beginPath(); c.arc(xx + dx*s, yy + dy*s, rr2*s, 0, TAU); c.fill(); } }
  c.fillStyle = '#8CC152'; c.beginPath(); c.moveTo(x - 10, y + h); c.quadraticCurveTo(x + w*.3, y + h*.8, x + w*.6, y + h*.9); c.quadraticCurveTo(x + w*.85, y + h*.78, x + w + 10, y + h*.86); c.lineTo(x + w + 10, y + h + 10); c.closePath(); c.fill();
  c.restore();
  c.lineWidth = 16; c.strokeStyle = '#FFFFFF'; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w/2, y); c.lineTo(x + w/2, y + h); c.moveTo(x, y + h*.45); c.lineTo(x + w, y + h*.45); c.stroke();
  c.lineWidth = 6; c.strokeStyle = OL; c.strokeRect(x - 8, y - 8, w + 16, h + 16); c.strokeRect(x + 8, y + 8, w - 16, h - 16);
  c.fillStyle = '#FFFFFF'; c.lineWidth = 6; c.fillRect(x - 30, y + h + 6, w + 60, 26); c.strokeRect(x - 30, y + h + 6, w + 60, 26);
  const col = o.curtain || '#E8484F';
  for (const sx of [-1, 1]){ const cx0 = sx < 0 ? x - 46 : x + w + 46; c.fillStyle = col; c.beginPath(); c.moveTo(cx0 - 50*sx*-1, y - 40); c.lineTo(cx0 + 70*(sx < 0 ? 1 : -1), y - 40); c.quadraticCurveTo(cx0 + 20*(sx < 0 ? 1 : -1), y + h*.5, cx0 + 60*(sx < 0 ? 1 : -1), y + h + 40); c.lineTo(cx0 - 50*(sx < 0 ? 1 : -1), y + h + 40); c.closePath(); c.fill(); c.stroke();
    if (o.check){ c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.45)'; for (let yy = y - 40; yy < y + h + 40; yy += 36) for (let xx = cx0 - 80; xx < cx0 + 80; xx += 36) if (((yy + xx)/36|0) % 2) c.fillRect(xx, yy, 18, 18); c.restore(); }
    c.save(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 5; for (let k = -1; k <= 1; k++){ c.beginPath(); c.moveTo(cx0 + k*24, y - 30); c.quadraticCurveTo(cx0 + k*16 + 10*(sx < 0 ? 1 : -1), y + h*.5, cx0 + k*22, y + h + 30); c.stroke(); } c.restore(); }
  c.fillStyle = '#A0522D'; c.fillRect(x - 110, y - 56, w + 220, 18); c.strokeRect(x - 110, y - 56, w + 220, 18);
  c.restore();
}
function cabinets(c, x, y, w, h, o = {}){
  c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#D9A066'; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h);
  const n = o.doors || Math.max(2, Math.round(w/190)), dw = (w - 20)/n;
  for (let i = 0; i < n; i++){ const dx = x + 10 + i*dw; c.fillStyle = '#E8B57A'; c.beginPath(); c.roundRect(dx + 8, y + 14, dw - 16, h - 28, 10); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(dx + 20, y + 26, 14, h - 52); c.fillStyle = '#5C3D1E'; c.beginPath(); c.arc(dx + (i % 2 ? 30 : dw - 30), y + h/2, 10, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); c.lineWidth = 8; }
  c.restore();
}
function tiles(c, x, y, w, h, a, b){ c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const s = 60; for (let yy = y; yy < y + h; yy += s) for (let xx = x; xx < x + w; xx += s){ c.fillStyle = (((xx - x)/s + (yy - y)/s) % 2) ? a : b; c.fillRect(xx, yy, s, s); } c.strokeStyle = 'rgba(23,18,15,.25)'; c.lineWidth = 3; for (let yy = y; yy < y + h; yy += s){ c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); } for (let xx = x; xx < x + w; xx += s){ c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + h); c.stroke(); } c.restore(); }
function floorTiles(c, fy, cols){ c.save(); c.fillStyle = cols[0]; c.fillRect(-600, fy, W + 1200, H + 600); c.beginPath(); c.rect(-600, fy, W + 1200, H + 600); c.clip(); const rows = 9; for (let r = 0; r < rows; r++){ const y0 = fy + (r*r)*9 + r*40, y1 = fy + ((r + 1)*(r + 1))*9 + (r + 1)*40; const n = 8; for (let i = -6; i < n + 6; i++){ if ((i + r) % 2) continue; const sx = W/2 + (i - n/2)*150*(1 + r*.18), sx2 = W/2 + (i + 1 - n/2)*150*(1 + (r + 1)*.18); const sx3 = W/2 + (i - n/2)*150*(1 + (r + 1)*.18), sx4 = W/2 + (i + 1 - n/2)*150*(1 + r*.18); c.fillStyle = cols[1]; c.beginPath(); c.moveTo(sx, y0); c.lineTo(sx4, y0); c.lineTo(sx2, y1); c.lineTo(sx3, y1); c.closePath(); c.fill(); } } c.restore(); c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-600, fy); c.lineTo(W + 600, fy); c.stroke(); }
function woodFloor(c, fy, a, b){ c.save(); c.fillStyle = a; c.fillRect(-600, fy, W + 1200, H + 600); c.strokeStyle = b; c.lineWidth = 6; for (let i = 0; i < 12; i++){ const y = fy + i*i*6 + i*30; c.beginPath(); c.moveTo(-600, y); c.lineTo(W + 600, y); c.stroke(); for (let k = 0; k < 6; k++){ const x = ((i*173 + k*260) % (W + 300)) - 150; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + i*12 + 30); c.stroke(); } } c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-600, fy); c.lineTo(W + 600, fy); c.stroke(); c.restore(); }
function labFloor(c, fy){ c.save(); c.fillStyle = '#CED4DA'; c.fillRect(-600, fy, W + 1200, H + 600); c.strokeStyle = 'rgba(23,18,15,.3)'; c.lineWidth = 4; for (let i = 0; i < 12; i++){ const y = fy + i*i*7 + i*34; c.beginPath(); c.moveTo(-600, y); c.lineTo(W + 600, y); c.stroke(); } for (let i = -10; i <= 10; i++){ c.beginPath(); c.moveTo(W/2 + i*120, fy); c.lineTo(W/2 + i*420, H + 200); c.stroke(); } c.strokeStyle = '#FFD43B'; c.lineWidth = 16; c.setLineDash([60, 40]); c.beginPath(); c.moveTo(-100, fy + 520); c.lineTo(W + 100, fy + 440); c.stroke(); c.setLineDash([]); c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-600, fy); c.lineTo(W + 600, fy); c.stroke(); c.restore(); }
function fridge(c, x, y, w, h, t){
  c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#E7F5FF'; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x, y + h*.36); c.lineTo(x + w, y + h*.36); c.stroke();
  c.fillStyle = '#ADB5BD'; for (const yy of [y + h*.12, y + h*.46]){ c.beginPath(); c.roundRect(x + 24, yy, 18, 120, 8); c.fill(); c.stroke(); }
  c.fillStyle = '#FFFFFF'; c.save(); c.translate(x + 150, y + 120); c.rotate(-.06); c.fillRect(-70, -60, 140, 120); c.strokeRect(-70, -60, 140, 120); if (window.FISH) FISH.goldfish(c, -6, 6, .3, {t:0, expr:'happy', swim:0}); c.restore();
  c.save(); c.translate(x + 150, y + h*.55); c.rotate(.05); c.fillRect(-80, -70, 160, 140); c.strokeRect(-80, -70, 160, 140); c.lineWidth = 5; c.fillStyle = '#FF8787'; c.beginPath(); c.moveTo(-56, 0); c.lineTo(-14, -40); c.lineTo(28, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFE066'; c.fillRect(-48, 0, 68, 50); c.strokeRect(-48, 0, 68, 50); c.fillStyle = '#8B5A2B'; c.fillRect(-22, 18, 18, 32); c.strokeRect(-22, 18, 18, 32); c.strokeStyle = '#2F9E44'; c.beginPath(); c.moveTo(-76, 58); c.lineTo(76, 58); c.stroke(); c.strokeStyle = OL; c.fillStyle = '#FFD43B'; c.beginPath(); c.arc(46, -40, 18, 0, TAU); c.fill(); c.stroke(); c.restore();
  for (const [mx, my, col] of [[x + 90, y + 50, '#F03E3E'], [x + 220, y + 70, '#37B24D'], [x + 210, y + h*.45, '#1C7ED6'], [x + 90, y + h*.5, '#F59F00']]){ c.fillStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(mx, my, 14, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
function toaster(c, x, y, t){ c.save(); c.strokeStyle = OL; c.lineWidth = 7; const up = Math.max(0, Math.sin(t*1.2))*30; c.fillStyle = '#D9A066'; for (const dx of [-30, 18]){ c.beginPath(); c.roundRect(x + dx, y - 120 - up, 44, 60, 10); c.fill(); c.stroke(); } c.fillStyle = '#CED4DA'; c.beginPath(); c.roundRect(x - 70, y - 100, 140, 100, 22); c.fill(); c.stroke(); c.fillStyle = '#343A40'; c.fillRect(x + 50, y - 60, 24, 12); c.restore(); }
function kettle(c, x, y, t){ c.save(); c.strokeStyle = OL; c.lineWidth = 7; c.fillStyle = '#FF6B6B'; c.beginPath(); c.moveTo(x - 60, y); c.quadraticCurveTo(x - 70, y - 110, x, y - 110); c.quadraticCurveTo(x + 70, y - 110, x + 60, y); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + 50, y - 60); c.lineTo(x + 100, y - 90); c.stroke(); c.beginPath(); c.arc(x, y - 110, 40, Math.PI, 0); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 8; for (let i = 0; i < 3; i++){ const k = (t*.7 + i/3) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.arc(x + 110 + Math.sin(k*6 + i)*12, y - 110 - k*120, 10 + k*14, 0, TAU); c.stroke(); } c.restore(); }
function fruitBowl(c, x, y){ c.save(); c.strokeStyle = OL; c.lineWidth = 7; for (const [dx, dy, col] of [[-40, -70, '#E03131'], [10, -84, '#F59F00'], [50, -66, '#E03131'], [-10, -60, '#69DB7C']]){ c.fillStyle = col; c.beginPath(); c.arc(x + dx, y + dy, 30, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = '#FFD43B'; c.beginPath(); c.moveTo(x - 80, y - 90); c.quadraticCurveTo(x - 20, y - 40, x + 70, y - 110); c.quadraticCurveTo(x - 10, y - 70, x - 80, y - 90); c.fill(); c.stroke(); c.fillStyle = '#4DABF7'; c.beginPath(); c.moveTo(x - 90, y - 60); c.quadraticCurveTo(x, y + 10, x + 90, y - 60); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function pot(c, x, y, col){ c.save(); c.strokeStyle = OL; c.lineWidth = 6; for (let i = 0; i < 4; i++){ c.fillStyle = i % 2 ? '#40C057' : '#2F9E44'; c.beginPath(); c.ellipse(x - 18 + i*12, y - 60 - (i % 2)*16, 12, 30, -.5 + i*.33, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = col; c.beginPath(); c.moveTo(x - 30, y - 50); c.lineTo(x + 30, y - 50); c.lineTo(x + 22, y); c.lineTo(x - 22, y); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function breakfastTable(c, x, y, t){
  c.save(); c.strokeStyle = OL; c.lineWidth = 9;
  c.fillStyle = '#8D5A2B'; for (const lx of [x - 360, x + 330]){ c.beginPath(); c.rect(lx, y + 40, 30, 300); c.fill(); c.stroke(); }
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x - 430, y); c.lineTo(x + 430, y); c.lineTo(x + 450, y + 80); c.lineTo(x - 450, y + 80); c.closePath(); c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(224,49,49,.55)'; for (let i = -10; i < 12; i++) c.fillRect(x + i*70, y, 34, 90); for (let k = 0; k < 2; k++) c.fillRect(x - 460, y + 10 + k*40, 920, 18); c.restore();
  c.beginPath(); c.moveTo(x - 430, y); c.lineTo(x + 430, y); c.lineTo(x + 450, y + 80); c.lineTo(x - 450, y + 80); c.closePath(); c.stroke();
  // cereal bowl, toast, juice, milk
  c.fillStyle = '#FFE066'; for (let i = 0; i < 7; i++){ c.beginPath(); c.arc(x - 250 + (i % 4)*22, y - 30 - (i > 3 ? 14 : 0), 12, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); }
  c.lineWidth = 8; c.fillStyle = '#74C0FC'; c.beginPath(); c.moveTo(x - 310, y - 30); c.quadraticCurveTo(x - 220, y + 40, x - 130, y - 30); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#F1F3F5'; c.beginPath(); c.ellipse(x - 20, y - 6, 100, 24, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#E8A85C'; c.beginPath(); c.roundRect(x - 70, y - 70, 90, 70, [30, 30, 8, 8]); c.fill(); c.stroke(); c.fillStyle = '#FFE8C2'; c.beginPath(); c.roundRect(x - 58, y - 58, 66, 50, [22, 22, 6, 6]); c.fill();
  c.fillStyle = '#FFA94D'; c.beginPath(); c.moveTo(x + 150, y - 120); c.lineTo(x + 210, y - 120); c.lineTo(x + 200, y); c.lineTo(x + 160, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 165, y - 110, 10, 90);
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(x + 260, y); c.lineTo(x + 260, y - 140); c.lineTo(x + 300, y - 180); c.lineTo(x + 340, y - 140); c.lineTo(x + 340, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#4DABF7'; c.fillRect(x + 262, y - 100, 76, 50); c.lineWidth = 5; c.strokeRect(x + 262, y - 100, 76, 50); text(c, 'MILK', x + 300, y - 75, 26, {color:'#FFFFFF'});
  c.restore();
}
function bunting(c, t, x, y, w){ c.save(); c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w/2, y + 60, x + w, y); c.stroke(); const n = 13, cols = ['#FF6B6B', '#FFD43B', '#51CF66', '#4DABF7', '#CC5DE8']; for (let i = 0; i < n; i++){ const u = (i + .5)/n, px = x + u*w, py = y + 4*60*u*(1 - u)*.5*2/2 + 0; const sw = Math.sin(t*2 + i)*.08; c.save(); c.translate(px, py + (60*4*u*(1 - u))/2); c.rotate(sw); c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(-30, 0); c.lineTo(30, 0); c.lineTo(0, 60); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.restore(); }
function shelves(c, t, x, y){
  c.save(); c.strokeStyle = OL; c.lineWidth = 8;
  for (const k of [0, 1, 2]){ const sy = y + 180 + k*190; c.fillStyle = '#B9803F'; c.fillRect(x - 20, sy, 470, 22); c.strokeRect(x - 20, sy, 470, 22); }
  // row 1: rocket, books, trophy
  const r1 = y + 180, r2 = y + 370, r3 = y + 560;
  c.save(); c.translate(x + 50, r1); c.fillStyle = '#F8F9FA'; c.beginPath(); c.moveTo(0, -170); c.quadraticCurveTo(40, -110, 30, 0); c.lineTo(-30, 0); c.quadraticCurveTo(-40, -110, 0, -170); c.fill(); c.stroke(); c.fillStyle = '#E03131'; c.beginPath(); c.moveTo(0, -170); c.quadraticCurveTo(22, -140, 26, -120); c.lineTo(-26, -120); c.quadraticCurveTo(-22, -140, 0, -170); c.fill(); c.stroke(); c.fillStyle = '#4DABF7'; c.beginPath(); c.arc(0, -80, 14, 0, TAU); c.fill(); c.stroke(); c.restore();
  const bc = ['#E03131', '#1C7ED6', '#2F9E44', '#F59F00', '#7048E8', '#E64980']; for (let i = 0; i < 6; i++){ c.fillStyle = bc[i]; const bh = 110 + (i*37) % 40; c.fillRect(x + 110 + i*34, r1 - bh, 30, bh); c.strokeRect(x + 110 + i*34, r1 - bh, 30, bh); }
  c.save(); c.translate(x + 380, r1 - 70); c.scale(.55, .55); icon(c, 'trophy', 0, 0, 1, t); c.restore();
  // row 2: robot, ball, car
  c.save(); c.translate(x + 70, r2); c.fillStyle = '#ADB5BD'; c.fillRect(-40, -90, 80, 90); c.strokeRect(-40, -90, 80, 90); c.fillRect(-32, -150, 64, 56); c.strokeRect(-32, -150, 64, 56); c.fillStyle = '#FFD43B'; for (const sx of [-14, 14]){ c.beginPath(); c.arc(sx, -124, 9, 0, TAU); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(0, -150); c.lineTo(0, -176); c.stroke(); c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, -180, 9, 0, TAU); c.fill(); c.stroke(); c.restore();
  c.save(); c.translate(x + 210, r2 - 56); c.rotate(t*.3); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, 0, 54, -.5, .5); c.lineTo(0, 0); c.fill(); c.beginPath(); c.arc(0, 0, 54, 2.6, 3.6); c.lineTo(0, 0); c.fill(); c.restore();
  c.save(); c.translate(x + 360, r2); c.fillStyle = '#F76707'; c.beginPath(); c.roundRect(-70, -60, 140, 44, 12); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-36, -96, 70, 40, 12); c.fill(); c.stroke(); c.fillStyle = OL; for (const wx of [-40, 40]){ c.beginPath(); c.arc(wx, -14, 16, 0, TAU); c.fill(); } c.restore();
  // row 3: dino, piggy bank, plant
  c.save(); c.translate(x + 90, r3); c.fillStyle = '#51CF66'; c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-60, -80, 10, -70); c.quadraticCurveTo(40, -140, 80, -130); c.quadraticCurveTo(100, -110, 70, -100); c.quadraticCurveTo(60, -50, 50, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = OL; c.beginPath(); c.arc(78, -118, 5, 0, TAU); c.fill(); c.restore();
  c.save(); c.translate(x + 250, r3 - 50); c.fillStyle = '#FCC2D7'; c.beginPath(); c.ellipse(0, 0, 70, 50, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(64, 0, 18, 22, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = OL; c.beginPath(); c.arc(30, -16, 5, 0, TAU); c.fill(); c.fillRect(-16, -50, 32, 6); c.restore();
  pot(c, x + 390, r3, '#E64980');
  c.restore();
}
function posterDino(c, x, y){ c.save(); c.translate(x, y); c.rotate(-.04); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#FFF3BF'; c.fillRect(-110, -150, 220, 300); c.strokeRect(-110, -150, 220, 300); c.fillStyle = '#FF922B'; c.beginPath(); c.moveTo(-80, 90); c.quadraticCurveTo(-70, -10, 10, -20); c.quadraticCurveTo(30, -100, 80, -90); c.quadraticCurveTo(100, -60, 60, -50); c.quadraticCurveTo(70, 40, 40, 90); c.closePath(); c.fill(); c.stroke(); c.fillStyle = OL; c.beginPath(); c.arc(74, -76, 6, 0, TAU); c.fill(); text(c, 'T-REX', 0, 124, 34, {color:'#C92A2A'}); c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, -150, 9, 0, TAU); c.fill(); c.stroke(); c.restore(); }
function posterSpace(c, x, y, t){ c.save(); c.translate(x, y); c.rotate(.05); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#1B1F5E'; c.fillRect(-110, -150, 220, 300); c.strokeRect(-110, -150, 220, 300); c.fillStyle = '#FFFFFF'; for (const [sx, sy] of [[-80, -110], [60, -120], [-50, 40], [80, 60], [-90, 100]]){ c.beginPath(); c.arc(sx, sy, 4, 0, TAU); c.fill(); } c.fillStyle = '#FF922B'; c.beginPath(); c.arc(0, -10, 60, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#FFD43B'; c.lineWidth = 10; c.beginPath(); c.ellipse(0, -10, 100, 24, -.3, 0, TAU); c.stroke(); text(c, 'SPACE', 0, 118, 36, {color:'#FFD43B'}); c.restore(); }
function rug(c, x, y, rx, ry, cols){ c.save(); c.strokeStyle = OL; c.lineWidth = 8; cols.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx*(1 - i*.28), ry*(1 - i*.28), 0, 0, TAU); c.fill(); c.stroke(); }); c.restore(); }
function toyBox(c, x, y){ c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#4DABF7'; c.fillRect(x - 110, y - 130, 220, 130); c.strokeRect(x - 110, y - 130, 220, 130); c.fillStyle = '#FFD43B'; c.beginPath(); c.arc(x - 30, y - 150, 40, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#E03131'; c.fillRect(x + 10, y - 200, 60, 80); c.strokeRect(x + 10, y - 200, 60, 80); text(c, 'TOYS', x, y - 60, 44, {color:'#FFFFFF', stroke:OL, strokeW:8}); c.restore(); }
function whiteboard(c, x, y, w, h, t){ c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); c.fillStyle = '#ADB5BD'; c.fillRect(x - 10, y + h, w + 20, 14); c.strokeRect(x - 10, y + h, w + 20, 14);
  c.strokeStyle = '#1C7ED6'; c.lineWidth = 6; c.beginPath(); c.roundRect(x + 30, y + 40, 150, 100, 10); c.stroke(); c.beginPath(); c.ellipse(x + 105, y + 92, 40, 22, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(x + 145, y + 92); c.lineTo(x + 170, y + 76); c.lineTo(x + 170, y + 108); c.closePath(); c.stroke();
  c.strokeStyle = '#E03131'; c.beginPath(); c.moveTo(x + 200, y + 90); c.lineTo(x + 280, y + 90); c.lineTo(x + 266, y + 78); c.moveTo(x + 280, y + 90); c.lineTo(x + 266, y + 102); c.stroke();
  c.strokeStyle = '#2F9E44'; c.beginPath(); c.arc(x + 350, y + 90, 40, 0, TAU); c.stroke(); c.beginPath(); c.arc(x + 350, y + 90, 16, 0, TAU); c.stroke();
  c.strokeStyle = '#343A40'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 40, y + h - 40); for (let i = 0; i <= 10; i++) c.lineTo(x + 40 + i*34, y + h - 50 - i*12 - Math.sin(i)*12); c.stroke(); c.beginPath(); c.moveTo(x + 40, y + 170); c.lineTo(x + 40, y + h - 30); c.lineTo(x + w - 30, y + h - 30); c.stroke();
  c.restore(); }
function labShelf(c, x, y, t){ c.save(); c.strokeStyle = OL; c.lineWidth = 7; for (const k of [0, 1]){ const sy = y + 150 + k*170; c.fillStyle = '#868E96'; c.fillRect(x - 20, sy, 250, 18); c.strokeRect(x - 20, sy, 250, 18); const cols = ['#69DB7C', '#4DABF7', '#FF8787', '#FFD43B']; for (let i = 0; i < 4; i++){ const bx = x + 10 + i*56, bh = 70 + (i*29 + k*17) % 50; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.roundRect(bx, sy - bh, 40, bh, 6); c.fill(); c.stroke(); c.fillStyle = cols[(i + k) % 4]; c.fillRect(bx + 4, sy - bh*.55, 32, bh*.55 - 4); } } c.restore(); }
function monitor(c, x, y, t, kind){ c.save(); c.strokeStyle = OL; c.lineWidth = 7; c.fillStyle = '#495057'; c.fillRect(x - 12, y - 60, 24, 60); c.strokeRect(x - 12, y - 60, 24, 60); c.fillStyle = '#212529'; c.beginPath(); c.roundRect(x - 120, y - 250, 240, 190, 12); c.fill(); c.stroke(); c.fillStyle = '#0B7285'; c.fillRect(x - 104, y - 234, 208, 158);
  c.save(); c.beginPath(); c.rect(x - 104, y - 234, 208, 158); c.clip();
  if (kind === 'graph'){ c.strokeStyle = '#69DB7C'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 26; i++){ const xx = x - 104 + i*8; c.lineTo(xx, y - 150 + Math.sin(i*.7 + t*4)*30 + Math.sin(i*1.9)*10); } c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; for (let i = 1; i < 4; i++){ c.beginPath(); c.moveTo(x - 104, y - 234 + i*40); c.lineTo(x + 104, y - 234 + i*40); c.stroke(); } }
  else { c.fillStyle = '#3BC9DB'; c.fillRect(x - 104, y - 234, 208, 158); const fx = x + Math.sin(t*1.3)*50, fy = y - 160 + Math.cos(t)*20; if (window.FISH) FISH.goldfish(c, fx, fy, .22, {t, expr:'normal', flip:Math.cos(t*1.3) < 0}); c.strokeStyle = '#FF3B30'; c.lineWidth = 4; c.strokeRect(fx - 50, fy - 40, 100, 80); }
  c.restore(); c.restore(); }
function beakers(c, x, y, t){ c.save(); c.strokeStyle = OL; c.lineWidth = 7; for (const [dx, h, col] of [[0, 120, '#B197FC'], [80, 90, '#69DB7C'], [150, 150, '#FF8787']]){ const bx = x + dx; c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(bx - 30, y - h); c.lineTo(bx - 30, y - h*.45); c.lineTo(bx - 46, y); c.lineTo(bx + 46, y); c.lineTo(bx + 30, y - h*.45); c.lineTo(bx + 30, y - h); c.closePath(); c.fill(); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(bx - 36, y - h*.3); c.lineTo(bx - 44, y - 4); c.lineTo(bx + 44, y - 4); c.lineTo(bx + 36, y - h*.3); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; for (let i = 0; i < 3; i++){ const k = (t*.8 + i/3 + dx*.01) % 1; c.beginPath(); c.arc(bx - 10 + i*10, y - h*.3 - k*h*.6, 5, 0, TAU); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 7; } c.restore(); }
function microscope(c, x, y){ c.save(); c.strokeStyle = OL; c.lineWidth = 7; c.fillStyle = '#F1F3F5'; c.fillRect(x - 60, y - 20, 120, 20); c.strokeRect(x - 60, y - 20, 120, 20); c.beginPath(); c.moveTo(x + 30, y - 20); c.quadraticCurveTo(x + 50, y - 120, x - 10, y - 150); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#F1F3F5'; c.stroke(); c.strokeStyle = OL; c.lineWidth = 7; c.save(); c.translate(x - 20, y - 150); c.rotate(-.5); c.fillStyle = '#343A40'; c.fillRect(-16, -70, 32, 110); c.strokeRect(-16, -70, 32, 110); c.restore(); c.restore(); }
function nightstand(c, x, y, t, bang){ c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.fillStyle = '#B7773F'; c.fillRect(x - 110, y - 200, 220, 200); c.strokeRect(x - 110, y - 200, 220, 200); c.fillStyle = '#C98A4B'; c.fillRect(x - 90, y - 180, 180, 70); c.strokeRect(x - 90, y - 180, 180, 70); c.fillStyle = '#F2C14E'; c.beginPath(); c.arc(x, y - 145, 9, 0, TAU); c.fill(); c.stroke();
  const jump = Math.abs(Math.sin(t*40))*bang*30; c.fillStyle = '#FFD8A8'; c.beginPath(); c.moveTo(x - 80, y - 380 - jump); c.lineTo(x + 20, y - 380 - jump); c.lineTo(x + 40, y - 300 - jump); c.lineTo(x - 100, y - 300 - jump); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#868E96'; c.fillRect(x - 38, y - 300 - jump, 16, 100 + jump); c.strokeRect(x - 38, y - 300 - jump, 16, 100 + jump);
  glow(c, x - 30, y - 300, 200, 'rgba(255,220,140,.35)');
  c.save(); c.translate(x + 60, y - 240 - jump*1.3); c.rotate(Math.sin(t*50)*bang*.3); c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -16); c.moveTo(0, 0); c.lineTo(12, 4); c.stroke(); for (const sx of [-1, 1]){ c.fillStyle = '#FFD43B'; c.lineWidth = 6; c.beginPath(); c.arc(sx*26, -34, 14, 0, TAU); c.fill(); c.stroke(); } c.restore();
  c.restore(); }
function rock(c, x, y, w, h, col){ c.save(); c.strokeStyle = OL; c.lineWidth = 7; c.fillStyle = col; c.beginPath(); c.moveTo(x - w/2, y); c.quadraticCurveTo(x - w*.5, y - h*.8, x - w*.1, y - h); c.quadraticCurveTo(x + w*.4, y - h*1.05, x + w/2, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(x - w*.15, y - h*.7, w*.16, h*.1, -.4, 0, TAU); c.fill(); c.restore(); }
const _imgs = {};
function IMG(src){ if (!src) return null; if (!_imgs[src]){ const i = new Image(); i.src = src; _imgs[src] = i; } return _imgs[src]; }
function bg(c, t, o){ const spec = typeof o === 'string' ? {type:o} : (o || {}); (BG[spec.type] || BG.sunburst)(c, t, spec); }

// ---------------------------------------------------------------- overlays
function speedLines(c, t, cx, cy, o = {}){
  const n = o.n || 46, rnd = rng(Math.floor(t*12) + 3);
  c.save(); c.fillStyle = o.color || 'rgba(255,255,255,.85)'; c.globalAlpha = o.alpha ?? 1;
  for (let i = 0; i < n; i++){ const a = rnd()*TAU, r0 = (o.inner || 420) + rnd()*220, w = rnd()*.02 + .006; c.beginPath(); c.moveTo(cx + Math.cos(a)*r0, cy + Math.sin(a)*r0); c.lineTo(cx + Math.cos(a - w)*2400, cy + Math.sin(a - w)*2400); c.lineTo(cx + Math.cos(a + w)*2400, cy + Math.sin(a + w)*2400); c.closePath(); c.fill(); }
  c.restore();
}
function burst(c, cx, cy, r, o = {}){
  const n = o.spikes || 14, rnd = rng(o.seed || 5);
  c.save(); c.translate(cx, cy); c.rotate(o.rot || 0); c.beginPath();
  for (let i = 0; i < n*2; i++){ const a = i*Math.PI/n, rr2 = i % 2 ? r*(.62 + rnd()*.08) : r*(.95 + rnd()*.15); i ? c.lineTo(Math.cos(a)*rr2, Math.sin(a)*rr2) : c.moveTo(Math.cos(a)*rr2, Math.sin(a)*rr2); }
  c.closePath(); c.fillStyle = o.color || '#FFE14D'; c.fill(); c.lineJoin = 'round'; c.lineWidth = o.lw || 12; c.strokeStyle = o.stroke || OL; c.stroke(); c.restore();
}
// floating "menacing" katakana-style glyphs, drawn as paths (no font needed)
function menacing(c, t, o = {}){
  const spots = o.spots || [[150, 420], [930, 360], [120, 1050], [960, 980], [880, 1500]];
  spots.forEach(([x, y], i) => {
    const k = (t*.9 + i*.37) % 1, s = (o.size || 1)*(.9 + .2*Math.sin(t*6 + i));
    c.save(); c.translate(x + Math.sin(t*3 + i)*8, y - k*60); c.scale(s, s); c.rotate(-.12 + Math.sin(t*2 + i)*.05); c.globalAlpha = Math.min(1, Math.sin(k*Math.PI)*1.6);
    const glyph = () => { c.beginPath(); c.moveTo(-40, -44); c.lineTo(34, -44); c.lineTo(34, 40); c.lineTo(-44, 40); c.moveTo(42, -70); c.lineTo(52, -50); c.moveTo(58, -76); c.lineTo(68, -56); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    glyph(); c.strokeStyle = o.outline || '#14061F'; c.lineWidth = 34; c.stroke();
    glyph(); c.strokeStyle = o.color || '#9B4DFF'; c.lineWidth = 18; c.stroke();
    c.restore();
  });
}
// rubber stamp that slams down; the worn-ink speckles are cut out of the stamp only (drawn on its own
// layer at 3x so it stays sharp), never out of the picture underneath
const STAMP_LAYER = typeof document !== 'undefined' ? document.createElement('canvas') : null;
function stamp(c, s, x, y, k, o = {}){
  if (k <= 0) return;
  const sc = lerp(2.6, 1, easeOut(k)), a = clamp(k*3), R = 3;
  const size = o.size || 130; c.save(); c.font = `400 ${size}px ${FONT_T}`; const w = c.measureText(s).width + 70, h = size*1.25; c.restore();
  const col = o.color || '#E03131', L = STAMP_LAYER;
  L.width = Math.ceil((w + 40)*R); L.height = Math.ceil((h + 40)*R);
  const g = L.getContext('2d'); g.setTransform(R, 0, 0, R, L.width/2, L.height/2);
  g.strokeStyle = col; g.lineWidth = 14; rr(g, -w/2, -h/2, w, h, 18); g.stroke(); g.lineWidth = 5; rr(g, -w/2 + 16, -h/2 + 16, w - 32, h - 32, 10); g.stroke();
  g.font = `400 ${size}px ${FONT_T}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 6);
  g.globalCompositeOperation = 'destination-out'; const rnd = rng(s.length*31 + 1); for (let i = 0; i < 70; i++){ g.globalAlpha = .5; g.beginPath(); g.arc((rnd() - .5)*w, (rnd() - .5)*h, rnd()*7 + 2, 0, TAU); g.fill(); }
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.18); c.scale(sc/R, sc/R); c.globalAlpha *= a;
  c.drawImage(L, -L.width/2, -L.height/2);
  c.restore();
}
// slanted title banner (black box, white Anton text, coloured edge) — slams in from the side
function banner(c, s, x, y, k, o = {}){
  if (k <= 0) return;
  const size = o.size || 150, from = o.from || -1;
  c.save(); c.font = `400 ${size}px ${FONT_T}`; const w = c.measureText(s).width + 80, h = size*1.12;
  c.translate(x + (1 - easeOut(k))*from*1400, y); c.rotate(o.rot ?? -.06); c.scale(1, 1);
  c.fillStyle = o.edge || '#E03131'; c.beginPath(); c.moveTo(-w/2 - 14, -h/2 - 12); c.lineTo(w/2 + 30, -h/2 - 12); c.lineTo(w/2 + 14, h/2 + 12); c.lineTo(-w/2 - 30, h/2 + 12); c.closePath(); c.fill();
  c.fillStyle = o.bg || '#111111'; c.beginPath(); c.moveTo(-w/2, -h/2); c.lineTo(w/2 + 16, -h/2); c.lineTo(w/2, h/2); c.lineTo(-w/2 - 16, h/2); c.closePath(); c.fill();
  c.fillStyle = o.color || '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, size*.04);
  c.restore();
}
// big popping word with thick outline (e.g. "WHAT?!")
function bigWord(c, s, x, y, k, o = {}){
  if (k <= 0) return;
  const size = fitSize(c, s, o.size || 170, o.maxW || 960, FONT_T, 400);
  text(c, s, x, y, size, {font:FONT_T, weight:400, color:o.color || '#FFE14D', stroke:o.stroke || OL, strokeW:size*.16, rot:(o.rot ?? -.06) + Math.sin((o.t || 0)*20)*(o.wobble || 0), scale:lerp(.2, 1, easeBack(k)), shadow:'rgba(0,0,0,.35)', ls:2});
}
function card(c, x, y, w, h, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0);
  c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, -w/2 + 14, -h/2 + 18, w, h, o.r ?? 26); c.fill();
  c.fillStyle = o.fill || '#FFFDF5'; c.strokeStyle = OL; c.lineWidth = o.lw || 10; rr(c, -w/2, -h/2, w, h, o.r ?? 26); c.fill(); c.stroke();
  c.restore();
}
function arrow(c, pts, k, o = {}){
  if (k <= 0 || pts.length < 2) return;
  // sample a smooth curve through the points, draw the first k of it
  const S = []; for (let i = 0; i < pts.length - 1; i++){ const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < 20; j++){ const u = j/20, u2 = u*u, u3 = u2*u; S.push([.5*((2*p1[0]) + (-p0[0] + p2[0])*u + (2*p0[0] - 5*p1[0] + 4*p2[0] - p3[0])*u2 + (-p0[0] + 3*p1[0] - 3*p2[0] + p3[0])*u3), .5*((2*p1[1]) + (-p0[1] + p2[1])*u + (2*p0[1] - 5*p1[1] + 4*p2[1] - p3[1])*u2 + (-p0[1] + 3*p1[1] - 3*p2[1] + p3[1])*u3)]); } }
  S.push(pts[pts.length - 1]);
  const n = Math.max(2, Math.floor(S.length*clamp(k))); const P = S.slice(0, n);
  const w = o.width || 26;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.dash) c.setLineDash(o.dash);
  for (const [col, lw] of [[OL, w + 14], [o.color || '#E03131', w]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  c.setLineDash([]);
  const a = P[n - 1], b = P[Math.max(0, n - 4)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
  c.translate(a[0], a[1]); c.rotate(ang); c.beginPath(); c.moveTo(w*1.7, 0); c.lineTo(-w*.6, -w*1.5); c.lineTo(-w*.6, w*1.5); c.closePath(); c.fillStyle = o.color || '#E03131'; c.lineWidth = 7; c.strokeStyle = OL; c.fill(); c.stroke();
  c.restore();
}
function sparkles(c, t, pts, o = {}){ c.save(); c.fillStyle = o.color || '#FFE14D'; c.strokeStyle = OL; c.lineWidth = 4; pts.forEach(([x, y], i) => { const s = (o.size || 26)*(.5 + .5*Math.abs(Math.sin(t*4 + i*1.7))); MAU.star(c, x, y, s, s*.35, 4); c.fill(); c.stroke(); }); c.restore(); }
function vignette(c, a = .5, col = '0,0,0'){ const g = c.createRadialGradient(W/2, H/2, 520, W/2, H/2, 1250); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function halftoneFrame(c, o = {}){ // dotted frame like comic panels
  c.save(); c.fillStyle = o.color || 'rgba(0,0,0,.22)'; const s = 22;
  for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s){ const dx = Math.min(x, W - x), dy = Math.min(y, H - y), d = Math.min(dx, dy); if (d > 170) continue; const r = (1 - d/170)*s*.42; c.beginPath(); c.arc(x + (y/s % 2)*s/2, y, r, 0, TAU); c.fill(); }
  c.restore();
}
const GRAIN = (() => { const g = document.createElement('canvas'); g.width = 270; g.height = 480; const gc = g.getContext('2d'); const id = gc.createImageData(270, 480); const r = rng(99); for (let i = 0; i < id.data.length; i += 4){ const v = r()*255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); return g; })();
function grain(c, t, a = .05){ c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; const o = ((Math.floor(t*24) % 4) + 4) % 4; c.drawImage(GRAIN, -o*20, -o*30, W + 120, H + 160); c.restore(); }

// ---------------------------------------------------------------- icons
// icon(c, name, x, y, s, t, o) — simple outlined props for bubbles, versus cards, charts...
// Other kit files add their own props to ICONX (e.g. fish.js adds 'goldfish', 'castle', 'foodcan'...).
const ICONX = {};
function icon(c, name, x, y, s = 1, t = 0, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 9;
  const F = (col) => { c.fillStyle = col; c.fill(); c.stroke(); };
  switch (name){
    case 'skull': c.beginPath(); c.arc(0, -20, 90, Math.PI*.85, Math.PI*2.15); c.lineTo(52, 60); c.lineTo(-52, 60); c.closePath(); F('#F4F1E8'); c.fillStyle = OL; for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*36, -10, 24, 28, 0, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(0, 22); c.lineTo(-12, 42); c.lineTo(12, 42); c.closePath(); c.fill(); c.lineWidth = 6; for (const xx of [-24, 0, 24]){ c.beginPath(); c.moveTo(xx, 60); c.lineTo(xx, 84); c.stroke(); } c.lineWidth = 9; c.beginPath(); c.moveTo(-52, 60); c.lineTo(-52, 86); c.lineTo(52, 86); c.lineTo(52, 60); c.stroke(); break;
    case 'crown': c.beginPath(); c.moveTo(-100, 60); c.lineTo(-110, -50); c.lineTo(-50, 0); c.lineTo(0, -80); c.lineTo(50, 0); c.lineTo(110, -50); c.lineTo(100, 60); c.closePath(); F('#FFC93C'); for (const [xx, col] of [[-50, '#E03131'], [0, '#3A86FF'], [50, '#2FB344']]){ c.beginPath(); c.arc(xx, 30, 14, 0, TAU); F(col); } break;
    case 'clock': c.beginPath(); c.arc(0, 0, 100, 0, TAU); F('#FFFDF5'); c.lineWidth = 6; for (let i = 0; i < 12; i++){ const a = i*TAU/12; c.beginPath(); c.moveTo(Math.cos(a)*78, Math.sin(a)*78); c.lineTo(Math.cos(a)*90, Math.sin(a)*90); c.stroke(); } c.lineWidth = 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t*.5 - 1.6)*50, Math.sin(t*.5 - 1.6)*50); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t*6 - 1.6)*76, Math.sin(t*6 - 1.6)*76); c.stroke(); c.fillStyle = OL; c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); break;
    case 'bomb': c.beginPath(); c.arc(0, 16, 92, 0, TAU); F('#2B2D42'); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-34, -20, 22, 14, -.6, 0, TAU); c.fill(); c.beginPath(); c.rect(-24, -96, 48, 30); F('#4A4E69'); c.lineWidth = 8; c.beginPath(); c.moveTo(0, -96); c.quadraticCurveTo(30, -140, 64, -126); c.stroke(); burst(c, 70, -128, 30 + Math.sin(t*30)*6, {spikes:8, color:'#FFB01F', lw:5}); break;
    case 'bulb': c.beginPath(); c.arc(0, -30, 84, Math.PI*.78, Math.PI*2.22); c.lineTo(30, 70); c.lineTo(-30, 70); c.closePath(); F(o.on === false ? '#E9ECEF' : '#FFE14D'); c.beginPath(); c.rect(-34, 70, 68, 40); F('#ADB5BD'); c.lineWidth = 6; c.beginPath(); c.moveTo(-34, 84); c.lineTo(34, 84); c.moveTo(-34, 98); c.lineTo(34, 98); c.stroke(); if (o.on !== false){ c.strokeStyle = '#FFB01F'; c.lineWidth = 10; for (let i = 0; i < 7; i++){ const a = -Math.PI*.95 + i*Math.PI*.15; c.beginPath(); c.moveTo(Math.cos(a)*112, -30 + Math.sin(a)*112); c.lineTo(Math.cos(a)*140, -30 + Math.sin(a)*140); c.stroke(); } } break;
    case 'money': c.beginPath(); c.moveTo(-30, -80); c.lineTo(30, -80); c.lineTo(20, -56); c.bezierCurveTo(110, -20, 110, 96, 0, 96); c.bezierCurveTo(-110, 96, -110, -20, -20, -56); c.closePath(); F('#C9A227'); c.font = `900 110px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFF3BF'; c.fillText('$', 0, 26); break;
    case 'fire': { const f = Math.sin(t*14)*6; c.beginPath(); c.moveTo(0, 100); c.bezierCurveTo(-110, 90, -90, -10, -40, -50); c.bezierCurveTo(-30, -10, -10, -20, -10, -40); c.bezierCurveTo(-10, -80, 20, -110 + f, 10, -130 + f); c.bezierCurveTo(80, -80, 100, 0, 80, 40); c.bezierCurveTo(70, 90, 40, 100, 0, 100); c.closePath(); F('#FF6B1A'); c.beginPath(); c.moveTo(0, 96); c.bezierCurveTo(-50, 90, -50, 30, -10, -10 - f); c.bezierCurveTo(10, 30, 50, 30, 40, 70); c.bezierCurveTo(30, 90, 20, 96, 0, 96); c.closePath(); c.fillStyle = '#FFD43B'; c.fill(); break; }
    case 'globe': c.beginPath(); c.arc(0, 0, 100, 0, TAU); F('#3A86FF'); c.save(); c.beginPath(); c.arc(0, 0, 96, 0, TAU); c.clip(); c.fillStyle = '#2FB344'; for (const [xx, yy, rx, ry] of [[-40, -30, 46, 34], [40, 30, 40, 50], [-30, 60, 24, 18], [70, -50, 30, 20]]){ c.beginPath(); c.ellipse(xx + Math.sin(t*.4)*10, yy, rx, ry, .3, 0, TAU); c.fill(); } c.restore(); c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.stroke(); break;
    case 'book': c.beginPath(); c.moveTo(-110, -70); c.lineTo(0, -50); c.lineTo(110, -70); c.lineTo(110, 70); c.lineTo(0, 90); c.lineTo(-110, 70); c.closePath(); F('#7A2E2E'); for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*100, -60); c.quadraticCurveTo(sx*50, -66, 0, -44); c.lineTo(0, 80); c.quadraticCurveTo(sx*50, 58, sx*100, 62); c.closePath(); F('#FFFDF5'); } break;
    case 'question': c.beginPath(); c.arc(0, 0, 100, 0, TAU); F('#FFC93C'); text(c, '?', 0, 8, 150, {color:OL}); break;
    case 'warning': c.beginPath(); c.moveTo(0, -100); c.lineTo(112, 90); c.lineTo(-112, 90); c.closePath(); F('#FFC93C'); text(c, '!', 0, 30, 120, {color:OL}); break;
    case 'check': c.beginPath(); c.arc(0, 0, 100, 0, TAU); F('#2FB344'); c.strokeStyle = '#FFFFFF'; c.lineWidth = 24; c.beginPath(); c.moveTo(-46, 4); c.lineTo(-12, 40); c.lineTo(50, -36); c.stroke(); break;
    case 'cross': c.beginPath(); c.arc(0, 0, 100, 0, TAU); F('#E03131'); c.strokeStyle = '#FFFFFF'; c.lineWidth = 24; c.beginPath(); c.moveTo(-40, -40); c.lineTo(40, 40); c.moveTo(40, -40); c.lineTo(-40, 40); c.stroke(); break;
    case 'flag': c.lineWidth = 12; c.beginPath(); c.moveTo(-90, 110); c.lineTo(-90, -110); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(-90, -106); for (let i = 0; i <= 8; i++) c.lineTo(-90 + i*24, -106 + Math.sin(i*.8 + t*5)*10); for (let i = 8; i >= 0; i--) c.lineTo(-90 + i*24, -6 + Math.sin(i*.8 + t*5)*10); c.closePath(); F(o.color || '#E03131'); if (o.color2){ c.save(); c.clip(); c.fillStyle = o.color2; c.fillRect(-90, -60, 200, 22); c.restore(); } break;
    case 'trophy': c.beginPath(); c.moveTo(-70, -90); c.lineTo(70, -90); c.bezierCurveTo(70, 10, 30, 30, 0, 34); c.bezierCurveTo(-30, 30, -70, 10, -70, -90); c.closePath(); F('#FFC93C'); for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*82, -50, 26, sx < 0 ? Math.PI*.5 : -Math.PI*.5, sx < 0 ? Math.PI*1.5 : Math.PI*.5); c.stroke(); } c.beginPath(); c.rect(-14, 34, 28, 34); F('#E0A800'); c.beginPath(); c.rect(-54, 68, 108, 30); F('#7A4A1E'); break;
    case 'ship': c.save(); c.rotate(Math.sin(t*1.5)*.04); c.beginPath(); c.moveTo(-130, 0); c.lineTo(130, 0); c.lineTo(100, 60); c.lineTo(-110, 60); c.closePath(); F('#2B2D42'); c.fillStyle = '#C92A2A'; c.fillRect(-108, 40, 210, 16); c.beginPath(); c.rect(-80, -50, 150, 50); F('#F8F9FA'); for (const xx of [-50, 0, 50]){ c.beginPath(); c.rect(xx - 12, -110, 24, 60); F('#E8590C'); } c.fillStyle = OL; for (let xx = -60; xx < 60; xx += 26){ c.beginPath(); c.arc(xx, -26, 6, 0, TAU); c.fill(); } c.restore(); break;
    case 'emu': { const b = Math.sin(t*10)*6; c.lineWidth = 9; c.beginPath(); c.moveTo(-20, 50); c.lineTo(-34, 130 + b); c.moveTo(20, 50); c.lineTo(30, 130 - b); c.stroke(); c.beginPath(); c.ellipse(0, 10, 90, 64, 0, 0, TAU); F('#6B5B4B'); c.fillStyle = '#4E4236'; for (let i = 0; i < 9; i++){ c.beginPath(); c.arc(-60 + i*15, 10 + Math.sin(i*2)*20, 10, 0, TAU); c.fill(); } c.lineWidth = 22; c.strokeStyle = OL; c.beginPath(); c.moveTo(60, -20); c.quadraticCurveTo(90, -80, 70, -140); c.stroke(); c.lineWidth = 12; c.strokeStyle = '#4C6EB1'; c.stroke(); c.lineWidth = 9; c.strokeStyle = OL; c.beginPath(); c.ellipse(76, -150, 30, 24, 0, 0, TAU); F('#4E4236'); c.beginPath(); c.moveTo(100, -156); c.lineTo(136, -146); c.lineTo(100, -138); c.closePath(); F('#2B2D42'); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(84, -158, 10, 0, TAU); c.fill(); c.fillStyle = '#E8590C'; c.beginPath(); c.arc(86, -158, 5, 0, TAU); c.fill(); break; }
    case 'soldier': c.lineWidth = 9; c.beginPath(); c.rect(-40, -30, 80, 100); F('#5C6B3A'); c.beginPath(); c.arc(0, -70, 42, 0, TAU); F('#F2C4A0'); c.beginPath(); c.ellipse(0, -96, 60, 22, 0, Math.PI, 0); c.lineTo(46, -86); c.lineTo(-46, -86); c.closePath(); F('#6B7B44'); c.fillStyle = OL; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*14, -66, 5, 0, TAU); c.fill(); } c.lineWidth = 14; c.beginPath(); c.moveTo(-60, 10); c.lineTo(80, -40); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(-20, 70); c.lineTo(-24, 130); c.moveTo(20, 70); c.lineTo(24, 130); c.stroke(); break;
    case 'sub': { c.save(); c.rotate(Math.sin(t*1.2)*.02);
      c.lineWidth = 8; c.beginPath(); c.moveTo(-40, -70); c.lineTo(-40, -120); c.lineTo(-10, -120); c.stroke();
      c.beginPath(); c.moveTo(-90, -40); c.lineTo(-70, -95); c.lineTo(40, -95); c.quadraticCurveTo(60, -95, 64, -40); c.closePath(); F(o.color || '#3B4252');
      c.fillStyle = '#E03131'; MAU.star(c, -12, -66, 16, 7); c.fill();
      c.beginPath(); c.moveTo(-230, 0); c.bezierCurveTo(-230, -50, -190, -52, -150, -52); c.lineTo(150, -52); c.bezierCurveTo(220, -52, 250, -20, 250, 0); c.bezierCurveTo(250, 20, 220, 52, 150, 52); c.lineTo(-150, 52); c.bezierCurveTo(-190, 52, -230, 50, -230, 0); c.closePath(); F(o.color || '#3B4252');
      c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(20, -30, 170, 10, 0, 0, TAU); c.fill();
      for (const xx of [-120, -60, 0, 60, 120]){ c.beginPath(); c.arc(xx, 6, 11, 0, TAU); F('#FFD43B'); }
      c.save(); c.translate(-236, 0); c.rotate(t*12); c.lineWidth = 6; for (let i = 0; i < 3; i++){ c.rotate(TAU/3); c.beginPath(); c.ellipse(0, -20, 9, 22, 0, 0, TAU); F('#ADB5BD'); } c.restore();
      c.restore(); break; }
    case 'torpedo': { c.beginPath(); c.moveTo(-220, -40); c.lineTo(150, -40); c.quadraticCurveTo(240, -40, 250, 0); c.quadraticCurveTo(240, 40, 150, 40); c.lineTo(-220, 40); c.closePath(); F(o.color || '#5C677D');
      for (const sy of [-1, 1]){ c.beginPath(); c.moveTo(-200, sy*40); c.lineTo(-250, sy*84); c.lineTo(-170, sy*40); c.closePath(); F('#3B4252'); }
      c.fillStyle = '#E03131'; c.fillRect(120, -38, 22, 76); c.strokeRect(120, -38, 22, 76);
      if (o.nuke !== false){ c.beginPath(); c.arc(-20, 0, 34, 0, TAU); F('#FFD43B'); c.fillStyle = OL; for (let i = 0; i < 3; i++){ const a = -Math.PI/2 + i*TAU/3; c.beginPath(); c.moveTo(-20, 0); c.arc(-20, 0, 28, a - .5, a + .5); c.closePath(); c.fill(); } c.beginPath(); c.arc(-20, 0, 8, 0, TAU); c.fillStyle = '#FFD43B'; c.fill(); c.lineWidth = 4; c.stroke(); }
      break; }
    case 'nuke': c.beginPath(); c.arc(0, 0, 100, 0, TAU); F('#FFD43B'); c.fillStyle = OL; for (let i = 0; i < 3; i++){ const a = -Math.PI/2 + i*TAU/3 + t*.6; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 86, a - .52, a + .52); c.closePath(); c.fill(); } c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fillStyle = '#FFD43B'; c.fill(); c.lineWidth = 8; c.stroke(); c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fillStyle = OL; c.fill(); break;
    case 'mushroom': { const g = 1 + Math.sin(t*2)*.03; c.save(); c.scale(g, g);
      c.beginPath(); c.moveTo(-34, 120); c.quadraticCurveTo(-20, 20, -40, -30); c.lineTo(40, -30); c.quadraticCurveTo(20, 20, 34, 120); c.closePath(); F('#C9A27E');
      c.beginPath(); c.ellipse(0, 122, 150, 30, 0, 0, TAU); F('#A0785A');
      for (const [x, y, r, col] of [[-90, -70, 60, '#E8590C'], [90, -70, 60, '#E8590C'], [0, -110, 80, '#FF922B'], [-50, -40, 50, '#FFA94D'], [50, -40, 50, '#FFA94D'], [0, -60, 60, '#FFD8A8']]){ c.beginPath(); c.arc(x, y, r, 0, TAU); F(col); }
      c.restore(); break; }
    case 'thermometer': { const lv = clamp(o.level ?? .9); c.beginPath(); c.roundRect(-30, -130, 60, 200, 30); F('#FFFFFF'); c.beginPath(); c.arc(0, 90, 50, 0, TAU); F('#E03131'); c.fillStyle = '#E03131'; c.fillRect(-14, 60 - lv*170, 28, lv*170 + 20); c.lineWidth = 5; for (let i = 0; i < 5; i++){ c.beginPath(); c.moveTo(14, -100 + i*34); c.lineTo(30, -100 + i*34); c.stroke(); } break; }
    case 'calendar': { c.beginPath(); c.roundRect(-110, -110, 220, 220, 22); F('#FFFFFF'); c.save(); c.beginPath(); c.roundRect(-110, -110, 220, 70, [22, 22, 0, 0]); c.fillStyle = '#E03131'; c.fill(); c.stroke(); c.restore();
      text(c, o.month || 'OCT', 0, -74, 46, {color:'#FFFFFF'}); text(c, String(o.day ?? 27), 0, 34, 110, {color:OL}); for (const sx of [-1, 1]){ c.lineWidth = 12; c.beginPath(); c.moveTo(sx*55, -128); c.lineTo(sx*55, -92); c.stroke(); } break; }
    case 'ear': c.beginPath(); c.moveTo(20, -100); c.bezierCurveTo(120, -100, 110, 40, 40, 60); c.bezierCurveTo(10, 70, 20, 110, -20, 110); c.bezierCurveTo(-60, 110, -60, 60, -40, 40); c.bezierCurveTo(-90, 0, -60, -100, 20, -100); c.closePath(); F('#F2C4A0'); c.beginPath(); c.moveTo(0, -50); c.bezierCurveTo(60, -60, 60, 10, 20, 20); c.stroke(); break;
    case 'radio': c.beginPath(); c.roundRect(-120, -70, 240, 160, 20); F('#6B5B4B'); c.beginPath(); c.arc(-50, 10, 46, 0, TAU); F('#ADB5BD'); c.beginPath(); c.roundRect(20, -30, 80, 30, 6); F('#FFE14D'); c.lineWidth = 8; c.beginPath(); c.moveTo(80, -70); c.lineTo(120, -150); c.stroke(); if (o.dead){ c.strokeStyle = '#E03131'; c.lineWidth = 18; c.beginPath(); c.moveTo(-140, -110); c.lineTo(140, 120); c.stroke(); } break;
    default: if (ICONX[name]) { ICONX[name](c, t, o); break; } c.beginPath(); c.arc(0, 0, 90, 0, TAU); F('#ADB5BD'); text(c, String(name).slice(0, 2).toUpperCase(), 0, 6, 80, {color:OL});
  }
  c.restore();
}

// ---------------------------------------------------------------- captions
// Lines are written with *asterisks* around keywords → drawn red.
// Words appear one by one (progressive reveal) within a chunk of up to ~2 lines.
// "1962.|nineteensixtytwo" → shows 1962. but is timed like the spoken words (for numbers)
function tokenize(str){ return str.split(/\s+/).filter(Boolean).map(w => { const [disp, spoken] = w.split('|'); const hot = /^\*.*\*[.,!?:;]*$/.test(disp); return {d:disp.replace(/\*/g, ''), hot, wl:(spoken || disp).replace(/[^A-Za-z0-9]/g, '').length}; }); }
function buildCaptions(list){
  // list: [[start, end, "text"], ...] → chunks with per-word times
  const out = [];
  for (const [s, e, line] of list){
    const toks = tokenize(line); const tot = toks.reduce((a, b) => a + b.wl + 2, 0); let acc = s;
    toks.forEach(k => { k.s = acc; acc += (e - s)*(k.wl + 2)/tot; k.e = acc; });
    let cur = []; const flush = () => { if (cur.length){ out.push({words:cur, s:cur[0].s, e:cur[cur.length - 1].e}); cur = []; } };
    for (const k of toks){ const len = cur.reduce((a, b) => a + b.d.length + 1, 0) + k.d.length; if (cur.length >= 6 || (cur.length && len > 30)) flush(); cur.push(k); if (/[.!?]$/.test(k.d) && cur.length >= 2) flush(); }
    flush();
  }
  out.forEach((ch, i) => { const n = out[i + 1]; ch.vis = n ? Math.min(n.s, ch.e + .5) : ch.e + .7; });
  return out;
}
function drawCaptions(c, t, chunks, o = {}){
  const ch = chunks.find(k => t >= k.s - .02 && t < k.vis); if (!ch) return;
  const size = o.size || 76, y0 = o.y || 1230, maxW = o.maxW || 900;
  c.save(); c.font = `900 ${size}px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  const sp = c.measureText(' ').width*1.05;
  // lay out ALL words of the chunk (so lines don't jump as words appear), then draw the revealed ones
  const lines = [[]]; let lw = 0;
  for (const w of ch.words){ const ww = c.measureText(w.d.toUpperCase()).width; if (lines[lines.length - 1].length && lw + sp + ww > maxW){ lines.push([]); lw = 0; } const L = lines[lines.length - 1]; L.push({w, ww}); lw += (L.length > 1 ? sp : 0) + ww; }
  lines.forEach((L, li) => {
    const total = L.reduce((a, b) => a + b.ww, 0) + sp*(L.length - 1); let x = W/2 - total/2; const y = y0 + (li - (lines.length - 1)/2)*size*1.08;
    for (const {w, ww} of L){
      if (t >= w.s - .03){
        const k = pop(t, w.s - .03, .16), word = w.d.toUpperCase();
        c.save(); c.translate(x + ww/2, y); c.scale(lerp(.6, 1, k), lerp(.6, 1, k)); c.translate(-ww/2, 0);
        c.lineWidth = size*.24; c.strokeStyle = '#000'; c.strokeText(word, 0, 0);
        c.fillStyle = w.hot ? (o.hot || '#FF3B30') : '#FFFFFF'; c.fillText(word, 0, 0);
        c.restore();
      }
      x += ww + sp;
    }
  });
  c.restore();
}

window.FX = {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, elastic, pop, rng, kick, shakeXY, beatAt,
  rr, glow, text, fitSize, BG, bg, IMG, ICONX, speedLines, burst, menacing, stamp, banner, bigWord, card, arrow, sparkles, vignette, halftoneFrame, grain, icon,
  buildCaptions, drawCaptions};
})();
