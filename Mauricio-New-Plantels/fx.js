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
};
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
function stamp(c, s, x, y, k, o = {}){
  if (k <= 0) return;
  const sc = lerp(2.6, 1, easeOut(k)), a = clamp(k*3);
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.18); c.scale(sc, sc); c.globalAlpha = a;
  const size = o.size || 130; c.font = `400 ${size}px ${FONT_T}`; const w = c.measureText(s).width + 70, h = size*1.25;
  const col = o.color || '#E03131';
  c.strokeStyle = col; c.lineWidth = 14; rr(c, -w/2, -h/2, w, h, 18); c.stroke(); c.lineWidth = 5; rr(c, -w/2 + 16, -h/2 + 16, w - 32, h - 32, 10); c.stroke();
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 6);
  c.globalCompositeOperation = 'destination-out'; const rnd = rng(s.length*31 + 1); for (let i = 0; i < 70; i++){ c.globalAlpha = .5; c.beginPath(); c.arc((rnd() - .5)*w, (rnd() - .5)*h, rnd()*7 + 2, 0, TAU); c.fill(); }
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
function grain(c, t, a = .05){ c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; const o = Math.floor(t*24) % 4; c.drawImage(GRAIN, -o*20, -o*30, W + 120, H + 160); c.restore(); }

// ---------------------------------------------------------------- icons
// icon(c, name, x, y, s, t, o) — simple outlined props for bubbles, versus cards, charts...
// extra icons registered by other files (sets.js): ICONS[name] = (c, t, o, F) => { ... }  drawn at the origin, ~200 px across
const ICONS = {};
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
    case 'dog': { // Laika-style mutt, front face. o.helmet: space helmet, o.sad: worried brows, o.tongue:false
      c.save(); c.rotate(Math.sin(t*3)*.05);
      for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*34, -64); c.lineTo(sx*92, -150); c.lineTo(sx*104, -26); c.closePath(); F(sx < 0 ? '#6B4F3A' : '#C08A5B'); c.fillStyle = 'rgba(255,190,190,.7)'; c.beginPath(); c.moveTo(sx*52, -62); c.lineTo(sx*88, -120); c.lineTo(sx*94, -50); c.closePath(); c.fill(); }
      const head = () => { c.beginPath(); c.ellipse(0, 0, 100, 92, 0, 0, TAU); };
      head(); c.fillStyle = '#F8F4EC'; c.fill();
      c.save(); head(); c.clip(); c.fillStyle = '#6B4F3A'; c.beginPath(); c.ellipse(-50, -40, 54, 58, -.3, 0, TAU); c.fill(); c.fillStyle = '#C08A5B'; c.beginPath(); c.ellipse(58, -54, 42, 36, .3, 0, TAU); c.fill(); c.restore();
      head(); c.stroke();
      c.beginPath(); c.ellipse(0, 42, 54, 40, 0, 0, TAU); F('#FFFFFF');
      c.fillStyle = OL; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*36, -12, 13, 0, TAU); c.fill(); } c.fillStyle = '#FFFFFF'; for (const sx of [-1, 1]){ c.beginPath(); c.arc(sx*36 + 4, -17, 4.5, 0, TAU); c.fill(); }
      if (o.sad){ c.lineWidth = 7; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*20, -40); c.lineTo(sx*52, -32); c.stroke(); } c.lineWidth = 9; }
      c.fillStyle = OL; c.beginPath(); c.ellipse(0, 22, 19, 13, 0, 0, TAU); c.fill();
      if (o.tongue !== false && !o.sad){ c.beginPath(); c.moveTo(-14, 56); c.quadraticCurveTo(-16, 92, 0, 92); c.quadraticCurveTo(16, 92, 14, 56); c.closePath(); c.lineWidth = 6; F('#FF8FA3'); }
      c.lineWidth = 6; c.beginPath(); c.moveTo(0, 34); c.lineTo(0, 50); if (o.sad){ c.moveTo(-22, 62); c.quadraticCurveTo(0, 46, 22, 62); } else { c.moveTo(-24, 54); c.quadraticCurveTo(-10, 64, 0, 50); c.quadraticCurveTo(10, 64, 24, 54); } c.stroke(); c.lineWidth = 9;
      if (o.helmet){ c.beginPath(); c.arc(0, -16, 162, 0, TAU); c.fillStyle = 'rgba(190,230,255,.22)'; c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 12; c.beginPath(); c.arc(0, -16, 132, -2.6, -1.9); c.stroke(); c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.roundRect(-120, 128, 240, 44, 16); F('#ADB5BD'); }
      c.restore(); break; }
    case 'rocket': { const f = Math.sin(t*30)*10; c.save(); c.rotate(o.rot || 0);
      if (o.flame !== false){ c.beginPath(); c.moveTo(-32, 106); c.quadraticCurveTo(0, 214 + f, 32, 106); c.closePath(); F('#FF922B'); c.beginPath(); c.moveTo(-17, 106); c.quadraticCurveTo(0, 168 + f, 17, 106); c.closePath(); c.fillStyle = '#FFE14D'; c.fill(); }
      for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*38, 20); c.lineTo(sx*92, 112); c.lineTo(sx*40, 98); c.closePath(); F('#E03131'); }
      const body = () => { c.beginPath(); c.moveTo(0, -160); c.bezierCurveTo(64, -104, 54, 40, 44, 110); c.lineTo(-44, 110); c.bezierCurveTo(-54, 40, -64, -104, 0, -160); c.closePath(); };
      body(); c.fillStyle = '#F1F3F5'; c.fill(); c.save(); body(); c.clip(); c.fillStyle = '#E03131'; c.fillRect(-80, -170, 160, 70); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(14, -170, 60, 300); c.restore(); body(); c.stroke();
      c.beginPath(); c.moveTo(-48, -100); c.lineTo(48, -100); c.stroke();
      c.beginPath(); c.arc(0, -36, 26, 0, TAU); F('#74C0FC'); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-8, -44, 8, 0, TAU); c.fill();
      text(c, o.label ?? 'CCCP', 0, 48, 30, {color:'#E03131'});
      c.restore(); break; }
    case 'sputnik': { c.save(); c.rotate(Math.sin(t*.8)*.12); c.lineWidth = 7;
      for (const a of [2.55, 2.85, 3.45, 3.75]){ c.beginPath(); c.moveTo(Math.cos(a)*60, Math.sin(a)*60); c.lineTo(Math.cos(a)*200, Math.sin(a)*200); c.stroke(); c.beginPath(); c.arc(Math.cos(a)*200, Math.sin(a)*200, 6, 0, TAU); c.fillStyle = OL; c.fill(); }
      c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 84, 0, TAU); F('#D0D5DB'); c.save(); c.beginPath(); c.arc(0, 0, 80, 0, TAU); c.clip(); c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.arc(30, 24, 84, 0, TAU); c.fill(); c.restore();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-30, -32, 22, 14, -.6, 0, TAU); c.fill(); c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 84, 20, 0, 0, TAU); c.stroke();
      c.fillStyle = '#E03131'; MAU.star(c, 18, -40, 16, 7); c.fill();
      c.restore(); break; }
    case 'komodo': { // big monitor lizard, side view facing right, flicking a forked tongue
      c.save(); c.scale(.52, .52); c.lineWidth = 16; const body = o.color || '#7D7A55', dark = 'rgba(40,30,10,.22)';
      const step = Math.sin(t*6)*10, flick = (t*1.3 % 1) < .3;
      const leg = (lx, ph) => { const s1 = Math.sin(t*6 + ph)*12; c.beginPath(); c.moveTo(lx - 22, 0); c.quadraticCurveTo(lx - 44 + s1, 50, lx - 34 + s1, 96); c.lineTo(lx + 6 + s1, 96); c.quadraticCurveTo(lx + 10, 50, lx + 26, 0); c.closePath(); F(body); c.lineWidth = 8; for (const k of [-1, 0, 1]){ c.beginPath(); c.moveTo(lx - 14 + s1 + k*14, 96); c.lineTo(lx - 10 + s1 + k*18, 110); c.stroke(); } c.lineWidth = 16; };
      leg(-90, Math.PI); leg(130, 0);
      c.beginPath(); c.moveTo(-120, -40); c.quadraticCurveTo(-300, -50 + step, -430, 40 + step*2); c.quadraticCurveTo(-300, 10, -120, 40); c.closePath(); F(body);
      c.beginPath(); c.ellipse(10, 0, 170, 62, 0, 0, TAU); F(body);
      c.beginPath(); c.moveTo(150, -46); c.quadraticCurveTo(250, -72, 330, -46); c.quadraticCurveTo(372, -30, 362, -4); c.quadraticCurveTo(280, 18, 150, 44); c.closePath(); F(body);
      c.fillStyle = dark; for (const [x, y, r] of [[-60, -20, 14], [0, -30, 12], [60, -18, 14], [-120, -6, 10], [100, -30, 10], [-20, 10, 10], [40, 12, 9], [-230, -8, 9], [-320, 14, 7]]){ c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,240,200,.25)'; c.beginPath(); c.ellipse(20, 34, 130, 16, 0, 0, TAU); c.fill();
      c.lineWidth = 9; c.beginPath(); c.moveTo(360, -6); c.quadraticCurveTo(300, 4, 250, -6); c.stroke();
      c.fillStyle = '#FFE14D'; c.beginPath(); c.arc(286, -38, 15, 0, TAU); c.fill(); c.lineWidth = 7; c.stroke(); c.fillStyle = OL; c.beginPath(); c.ellipse(288, -38, 4, 11, 0, 0, TAU); c.fill();
      c.lineWidth = 8; c.beginPath(); c.moveTo(262, -60); c.lineTo(310, -52); c.stroke();
      if (flick && o.tongue !== false){ c.strokeStyle = '#F2C744'; c.lineWidth = 12; c.beginPath(); c.moveTo(356, -8); c.lineTo(424, -8); c.lineTo(446, -26); c.moveTo(424, -8); c.lineTo(446, 10); c.stroke(); }
      leg(-40, 0); leg(180, Math.PI);
      c.restore(); break; }
    case 'bacteria': { const col = o.color || '#69DB7C'; c.save(); c.rotate(-.35 + Math.sin(t*4)*.08); c.lineWidth = 6;
      for (let i = 0; i < 4; i++){ const y0 = -36 + i*24; c.beginPath(); c.moveTo(-104, y0*.7); for (let k = 1; k <= 7; k++) c.lineTo(-104 - k*13, y0*.7 + y0*k*.07 + Math.sin(k*1.5 + t*12 + i)*9); c.stroke(); }
      c.lineWidth = 9; c.beginPath(); c.roundRect(-112, -58, 224, 116, 58); F(col);
      c.fillStyle = 'rgba(0,70,20,.25)'; for (const [x, y, r] of [[-50, -14, 14], [10, 18, 11], [56, -20, 9], [-10, -30, 7], [70, 24, 7]]){ c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.roundRect(-80, -42, 120, 16, 8); c.fill();
      c.restore(); break; }
    case 'drop': case 'venom': case 'blood': { const col = o.color || ({blood:'#E03131', venom:'#9B4DFF'}[name] || '#4DABF7');
      c.save(); c.scale(1 + Math.sin(t*4)*.03, 1 - Math.sin(t*4)*.03);
      c.beginPath(); c.moveTo(0, -126); c.bezierCurveTo(30, -64, 92, -12, 92, 38); c.arc(0, 38, 92, 0, Math.PI); c.bezierCurveTo(-92, -12, -30, -64, 0, -126); c.closePath(); F(col);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-44, 22, 14, 28, .3, 0, TAU); c.fill();
      if (name === 'venom') icon(c, 'skull', 6, 46, .42, t);
      c.restore(); break; }
    case 'egg': { c.save(); c.rotate(Math.sin(t*5)*(o.crack ? .1 : .03)); c.beginPath(); c.ellipse(0, 10, 80, 104, 0, 0, TAU); F(o.color || '#F8F1DC');
      c.fillStyle = 'rgba(120,90,50,.3)'; for (const [x, y, r] of [[-30, -40, 9], [24, -10, 7], [-10, 40, 8], [40, 50, 6], [-46, 20, 6], [10, -64, 6]]){ c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      if (o.crack){ c.lineWidth = 7; c.beginPath(); c.moveTo(-78, 0); c.lineTo(-40, -20); c.lineTo(-14, 6); c.lineTo(14, -22); c.lineTo(40, 4); c.lineTo(78, -10); c.stroke(); }
      c.restore(); break; }
    default: if (ICONS[name]){ ICONS[name](c, t, o, F); break; } c.beginPath(); c.arc(0, 0, 90, 0, TAU); F('#ADB5BD'); text(c, String(name).slice(0, 2).toUpperCase(), 0, 6, 80, {color:OL});
  }
  c.restore();
}

// ---------------------------------------------------------------- captions
// Lines are written with *asterisks* around keywords → drawn red.
// Words appear one by one (progressive reveal) within a chunk of up to ~2 lines.
// "1962.|nineteensixtytwo" → shows 1962. but is timed like the spoken words (for numbers)
// a token may end in @seconds to pin its exact start (word timestamps from a transcript)
function tokenize(str){ return str.split(/\s+/).filter(Boolean).map(w => { let at = null; const m = w.match(/^(.*)@(\d+(?:\.\d+)?)$/); if (m){ w = m[1]; at = +m[2]; } const [disp, spoken] = w.split('|'); const hot = /^\*.*\*[.,!?:;]*$/.test(disp); return {d:disp.replace(/\*/g, ''), hot, at, wl:(spoken || disp).replace(/[^\p{L}\p{N}]/gu, '').length}; }); }
function buildCaptions(list){
  // list: [[start, end, "text"], ...] → chunks with per-word times
  const out = [];
  for (const [s, e, line] of list){
    const toks = tokenize(line); const tot = toks.reduce((a, b) => a + b.wl + 2, 0); let acc = s;
    toks.forEach(k => { k.s = acc; acc += (e - s)*(k.wl + 2)/tot; k.e = acc; });
    if (toks.some(k => k.at != null)) toks.forEach((k, i) => { if (k.at != null) k.s = k.at; k.e = toks[i + 1]?.at ?? e; });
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
  const sp = c.measureText(' ').width*1.05 + (o.gap || 0);   // o.gap: extra space between words (captionStyle)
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
  rr, glow, text, fitSize, BG, bg, IMG, speedLines, burst, menacing, stamp, banner, bigWord, card, arrow, sparkles, vignette, halftoneFrame, grain, icon,
  buildCaptions, drawCaptions, ICONS};
})();
