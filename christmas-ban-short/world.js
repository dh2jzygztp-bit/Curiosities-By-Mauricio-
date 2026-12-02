'use strict';
// ============================================================
//  World props for "England Banned Christmas" — flat cartoon style,
//  dark outlines like the toon characters, no blur anywhere.
// ============================================================
const OL = '#14161c', TAU = Math.PI*2;
function rng(seed){ let a = seed|0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function sfill(c, fill, lw = 5){ c.fillStyle = fill; c.fill(); if (lw){ c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke(); } }
function poly(c, pts){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
function radGlow(c, x, y, r, col, a = 1){ if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2); c.restore(); }
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---------- sky ----------
const STARS = (() => { const r = rng(11); return Array.from({length: 160}, () => ({x: r()*1600 - 260, y: r()*1100 - 200, s: r()*2 + .6, p: r()*TAU})); })();
function nightSky(c, t, o = {}){
  const g = c.createLinearGradient(0, -300, 0, 1700);
  g.addColorStop(0, o.top || '#0B1430'); g.addColorStop(.55, o.mid || '#1C2F5A'); g.addColorStop(1, o.bot || '#3A4F7E');
  c.fillStyle = g; c.fillRect(-900, -900, 2900, 3700);
  if (o.stars !== false) for (const s of STARS){ c.globalAlpha = .4 + .6*Math.abs(Math.sin(t*1.3 + s.p)); c.fillStyle = '#FFFFFF'; c.fillRect(s.x, s.y, s.s, s.s); }
  c.globalAlpha = 1;
  if (o.moon !== false){ const mx = o.mx ?? 800, my = o.my ?? 260; radGlow(c, mx, my, 260, 'rgba(220,230,255,.35)'); c.beginPath(); c.arc(mx, my, 70, 0, TAU); sfill(c, '#F4F1E1', 0);
    c.fillStyle = 'rgba(180,180,160,.35)'; for (const [dx, dy, r] of [[-20, -14, 14], [18, 10, 10], [-6, 26, 8]]){ c.beginPath(); c.arc(mx + dx, my + dy, r, 0, TAU); c.fill(); } }
}
function daySky(c, o = {}){
  const g = c.createLinearGradient(0, -300, 0, 1700);
  g.addColorStop(0, o.top || '#8C9BB0'); g.addColorStop(1, o.bot || '#D9DEE6');
  c.fillStyle = g; c.fillRect(-900, -900, 2900, 3700);
}
function cloudBank(c, y, col, seed, t = 0, speed = 6){
  const r = rng(seed); c.fillStyle = col;
  for (let i = 0; i < 9; i++){ const x = ((i*190 + t*speed + r()*80) % 1700) - 300, w = 160 + r()*160;
    c.beginPath(); c.ellipse(x, y + r()*40, w, 50 + r()*30, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + w*.4, y - 30 + r()*20, w*.6, 50, 0, 0, TAU); c.fill(); }
}

// ---------- snow ----------
function mkSnow(n, r0, r1, v0, v1, seed){ const r = rng(seed); return Array.from({length: n}, () => ({x: r()*1700 - 310, y: r()*2600, r: r0 + r()*(r1 - r0), v: v0 + r()*(v1 - v0), p: r()*TAU, w: .5 + r()})); }
const SNOW_BACK = mkSnow(220, 1.4, 3, 40, 80, 1), SNOW_MID = mkSnow(120, 3, 5.5, 90, 150, 2), SNOW_FRONT = mkSnow(34, 7, 12, 220, 320, 3);
function snowfall(c, t, arr, wind = 30, alpha = .9, density = 1){
  c.fillStyle = `rgba(255,255,255,${alpha})`;
  const n = Math.floor(arr.length*density);
  for (let i = 0; i < n; i++){ const s = arr[i];
    const y = ((s.y + t*s.v) % 2600 + 2600) % 2600 - 340;
    const x = ((s.x + t*wind*s.w + Math.sin(t*1.4 + s.p)*18*s.w) % 1700 + 1700) % 1700 - 310;
    c.beginPath(); c.arc(x, y, s.r, 0, TAU); c.fill(); }
}
function snowGround(c, y, o = {}){
  const g = c.createLinearGradient(0, y - 40, 0, y + 600); g.addColorStop(0, o.top || '#EEF3FB'); g.addColorStop(1, o.bot || '#B9C6DC');
  c.beginPath(); c.moveTo(-900, y + 30);
  for (let x = -900; x <= 2000; x += 90) c.quadraticCurveTo(x + 45, y - 18 + Math.sin(x*.013)*10, x + 90, y + Math.sin(x*.021)*12);
  c.lineTo(2000, 3000); c.lineTo(-900, 3000); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(20,22,28,.35)'; c.stroke();
}
// snow cap with drips on top of a shape's top edge from (x0,y) to (x1,y)
function snowCap(c, x0, x1, y, th = 16, seed = 1){
  const r = rng(seed); c.beginPath(); c.moveTo(x0 - 6, y + 4);
  c.quadraticCurveTo(x0 - 4, y - th, x0 + 20, y - th*.9);
  for (let x = x0 + 20; x < x1 - 20; x += 40) c.quadraticCurveTo(x + 20, y - th - r()*6, x + 40, y - th*.85);
  c.quadraticCurveTo(x1 + 6, y - th, x1 + 6, y + 4);
  for (let x = x1; x > x0; x -= 26){ const d = r() < .35 ? 8 + r()*12 : 2; c.quadraticCurveTo(x - 6, y + d + 4, x - 13, y + 3); c.lineTo(x - 26, y + 4); }
  c.closePath(); sfill(c, '#F7FAFF', 4);
}

// ---------- buildings ----------
const WALLS = ['#EFE2C4', '#E8D3AE', '#F0DCC8', '#E4D8BE', '#EAD9B0'];
// Tudor timber-framed house. x = centre, gy = ground y.
function house(c, x, gy, w, h, o = {}){
  const r = rng(o.seed || 1), wall = o.wall || WALLS[Math.floor(r()*WALLS.length)], timber = o.timber || '#3B2A20', roof = o.roof || '#5A3A2E';
  const lit = o.lit ?? 1, t = o.t || 0;
  const hu = h*.48, yU = gy - h, yL = gy - h*.52;
  // chimney (behind roof)
  const chx = x + w*.22, roofTop = yU - w*.55;
  c.beginPath(); c.rect(chx - 22, roofTop + 20, 44, (yU - roofTop) - 10); sfill(c, '#7A4A3A');
  c.beginPath(); c.rect(chx - 28, roofTop + 8, 56, 16); sfill(c, '#6A3E30'); snowCap(c, chx - 28, chx + 28, roofTop + 8, 10, o.seed);
  if (o.smoke !== false && lit > .2){ for (let k = 0; k < 3; k++){ const ph = (t*.3 + k/3 + (o.seed||0)*.17) % 1; const a = Math.min(1, ph*5)*(1 - ph);
      c.save(); c.globalAlpha *= .85*a; c.beginPath(); c.arc(chx + Math.sin(ph*4 + k)*10 + ph*36, roofTop - 10 - ph*200, 10 + ph*20, 0, TAU); sfill(c, '#DCE2EE', 3); c.restore(); } }
  // lower storey
  c.beginPath(); c.rect(x - w/2, yL, w, h*.52); sfill(c, wall);
  // jettied upper storey
  c.beginPath(); c.rect(x - w/2 - 14, yU, w + 28, hu); sfill(c, wall);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x - w/2, yL, w, 14);
  // timbers
  c.strokeStyle = timber; c.lineCap = 'butt';
  c.lineWidth = 12; c.beginPath(); c.moveTo(x - w/2 - 14, yL); c.lineTo(x + w/2 + 14, yL); c.moveTo(x - w/2 - 14, yU + 6); c.lineTo(x + w/2 + 14, yU + 6); c.stroke();
  c.lineWidth = 10; const n = Math.max(2, Math.round(w/70));
  for (let i = 0; i <= n; i++){ const bx = x - w/2 - 8 + (w + 16)*i/n; c.beginPath(); c.moveTo(bx, yU); c.lineTo(bx, yL); c.stroke(); }
  for (let i = 0; i < n; i++){ const a = x - w/2 - 8 + (w + 16)*i/n, b = x - w/2 - 8 + (w + 16)*(i + 1)/n; if ((i + (o.seed||0)) % 2){ c.beginPath(); c.moveTo(a, yL); c.lineTo(b, yU + 6); c.stroke(); } else { c.beginPath(); c.moveTo(a, yU + 6); c.lineTo(b, yL); c.stroke(); } }
  for (const bx of [x - w/2 + 6, x + w/2 - 6]){ c.beginPath(); c.moveTo(bx, yL); c.lineTo(bx, gy); c.stroke(); }
  c.lineCap = 'round';
  c.lineWidth = 5; c.strokeStyle = OL; c.strokeRect(x - w/2 - 14, yU, w + 28, hu); c.strokeRect(x - w/2, yL, w, h*.52);
  // roof
  poly(c, [[x - w/2 - 40, yU + 4], [x, roofTop], [x + w/2 + 40, yU + 4]]); sfill(c, roof);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let k = 1; k < 5; k++){ const yy = roofTop + (yU - roofTop)*k/5, hw2 = (w/2 + 40)*k/5; c.beginPath(); c.moveTo(x - hw2, yy); c.lineTo(x + hw2, yy); c.stroke(); }
  // roof snow: a blanket on the upper part with a wavy edge
  c.beginPath(); c.moveTo(x, roofTop - 10); c.lineTo(x + w/2 + 46, yU - 2);
  const rr = rng((o.seed || 1)*7);
  for (let k = 0; k <= 8; k++){ const fx = x + w/2 + 46 - (w + 92)*k/8, fy = yU - 2 - (k % 2 ? 22 + rr()*14 : 0) - Math.sin(k*1.3)*6; c.lineTo(fx, fy); }
  c.closePath(); sfill(c, '#F7FAFF', 4);
  // windows
  const win = (wx, wy, ww, wh, l) => {
    if (l > 0) radGlow(c, wx, wy, ww*2.2, `rgba(255,190,90,${.45*l})`);
    c.beginPath(); c.rect(wx - ww/2, wy - wh/2, ww, wh);
    const g = c.createLinearGradient(0, wy - wh/2, 0, wy + wh/2);
    g.addColorStop(0, l > 0 ? `rgba(255,214,120,${.35 + .65*l})` : '#1C2840'); g.addColorStop(1, l > 0 ? `rgba(255,160,60,${.35 + .65*l})` : '#121A2C');
    c.fillStyle = '#1C2840'; c.fill(); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    c.save(); c.beginPath(); c.rect(wx - ww/2, wy - wh/2, ww, wh); c.clip(); c.strokeStyle = 'rgba(40,30,20,.6)'; c.lineWidth = 2.5;
    for (let d = -ww; d < ww*2; d += 16){ c.beginPath(); c.moveTo(wx - ww/2 + d, wy - wh/2); c.lineTo(wx - ww/2 + d - wh, wy + wh/2); c.stroke(); c.beginPath(); c.moveTo(wx - ww/2 + d - wh, wy - wh/2); c.lineTo(wx - ww/2 + d, wy + wh/2); c.stroke(); }
    c.restore();
    c.lineWidth = 6; c.strokeStyle = timber; c.beginPath(); c.moveTo(wx, wy - wh/2); c.lineTo(wx, wy + wh/2); c.stroke();
    c.beginPath(); c.rect(wx - ww/2 - 8, wy + wh/2, ww + 16, 9); sfill(c, '#F7FAFF', 3);
  };
  const ww = Math.min(70, w*.26);
  const lits = o.lits || [lit, lit*(r() < .7 ? 1 : 0), lit];
  win(x - w*.24, yU + hu*.5, ww, hu*.5, lits[0]); win(x + w*.24, yU + hu*.5, ww, hu*.5, lits[1]);
  if (o.shop){ shopFront(c, x + w*.18, gy, w*.5, h*.36, o.shutter ?? 0, lit); }
  else win(x + w*.24, yL + h*.22, ww, h*.2, lits[2]);
  // door
  const dx = o.shop ? x - w*.26 : x - w*.18, dw = Math.min(64, w*.24), dh = h*.36;
  c.beginPath(); c.moveTo(dx - dw/2, gy); c.lineTo(dx - dw/2, gy - dh + 14); c.quadraticCurveTo(dx, gy - dh - 10, dx + dw/2, gy - dh + 14); c.lineTo(dx + dw/2, gy); c.closePath(); sfill(c, o.doorCol || '#5C3A24');
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; for (const k of [-.25, 0, .25]){ c.beginPath(); c.moveTo(dx + dw*k, gy - dh + 6); c.lineTo(dx + dw*k, gy); c.stroke(); }
  c.fillStyle = '#C9A040'; c.beginPath(); c.arc(dx + dw*.3, gy - dh*.45, 4, 0, TAU); c.fill();
  if (o.holly) wreath(c, dx, gy - dh*.62, 22*Math.min(1, o.holly), o.holly);
  if (o.garland) doorGarland(c, dx, gy - dh - 6, dw*.9, o.garland);
  return {doorX: dx, doorY: gy - dh*.62, roofTop, chx};
}
function shopFront(c, x, gy, w, h, shutter, lit){
  const y0 = gy - h - 20;
  c.beginPath(); c.rect(x - w/2, y0, w, h); c.fillStyle = lit > .2 ? '#E9B86A' : '#3A3226'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  // goods on shelves
  const r = rng(Math.round(x)); for (let k = 0; k < 2; k++){ const sy = y0 + h*(.42 + .4*k); c.fillStyle = '#6A4A30'; c.fillRect(x - w/2, sy, w, 7);
    for (let i = 0; i < 5; i++){ const bx = x - w/2 + 14 + i*(w - 28)/4; c.fillStyle = ['#C0392B', '#E8B931', '#6E8B3D', '#D98C4A', '#8E5A9E'][(i + k*2) % 5]; c.beginPath(); c.roundRect(bx - 9, sy - 24 - r()*8, 18, 24 + r()*8, 4); c.fill(); c.lineWidth = 2.5; c.stroke(); } }
  // wooden shutter (1 = fully open / lifted)
  const sh = h*(1 - cl(shutter));
  if (sh > 2){ c.beginPath(); c.rect(x - w/2, y0, w, sh); sfill(c, '#6B4A2E'); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (let k = 1; k < 6; k++){ const yy = y0 + sh*k/6; c.beginPath(); c.moveTo(x - w/2, yy); c.lineTo(x + w/2, yy); c.stroke(); } }
  c.beginPath(); c.rect(x - w/2 - 10, y0 - 22, w + 20, 22); sfill(c, '#2E5E4A'); snowCap(c, x - w/2 - 10, x + w/2 + 10, y0 - 22, 10, 5);
}
function wreath(c, x, y, r, a = 1){
  c.save(); c.translate(x, y); c.scale(a, a);
  for (let k = 0; k < 14; k++){ const an = k/14*TAU; c.save(); c.translate(Math.cos(an)*r, Math.sin(an)*r); c.rotate(an + 1.2); hollyLeaf(c, 0, 0, 13); c.restore(); }
  c.fillStyle = '#D42A2A'; for (let k = 0; k < 5; k++){ const an = k/5*TAU + .3; c.beginPath(); c.arc(Math.cos(an)*r, Math.sin(an)*r, 5, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); }
  c.fillStyle = '#C0392B'; poly(c, [[0, r - 4], [-12, r + 18], [0, r + 10], [12, r + 18]]); c.fill();
  c.restore();
}
function hollyLeaf(c, x, y, s){
  c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-s, 0);
  c.quadraticCurveTo(-s*.6, -s*.6, -s*.3, -s*.25); c.quadraticCurveTo(0, -s*.7, s*.3, -s*.25); c.quadraticCurveTo(s*.6, -s*.6, s, 0);
  c.quadraticCurveTo(s*.6, s*.6, s*.3, s*.25); c.quadraticCurveTo(0, s*.7, -s*.3, s*.25); c.quadraticCurveTo(-s*.6, s*.6, -s, 0); c.closePath();
  c.fillStyle = '#1F6B3A'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#0D2E18'; c.stroke(); c.restore();
}
function doorGarland(c, x, y, w, a){
  c.save(); c.globalAlpha *= cl(a);
  for (let k = 0; k <= 8; k++){ const u = k/8, gx = x - w/2 + w*u, gy = y + Math.sin(u*Math.PI)*22; hollyLeaf(c, gx, gy, 12); }
  c.fillStyle = '#D42A2A'; for (let k = 1; k < 8; k += 2){ const u = k/8; c.beginPath(); c.arc(x - w/2 + w*u, y + Math.sin(u*Math.PI)*22 + 6, 4.5, 0, TAU); c.fill(); }
  c.restore();
}
// string of holly + lanterns between two points. lit: 0..1, or a function(index) -> 0..1
function garland(c, x0, y0, x1, y1, sag, t, lit, n = 6){
  const P = u => [x0 + (x1 - x0)*u, y0 + (y1 - y0)*u + Math.sin(u*Math.PI)*sag];
  c.strokeStyle = '#2B2219'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 30; k++){ const [px, py] = P(k/30); k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  for (let k = 0; k <= 24; k++){ const [px, py] = P(k/24); hollyLeaf(c, px, py + 3, 10); }
  for (let i = 1; i < n; i++){ const [px, py] = P(i/n); const l = typeof lit === 'function' ? lit(i) : lit; lantern(c, px, py + 6, 1, l, t + i); }
}
function lantern(c, x, y, s, l, t){
  const fl = .85 + .15*Math.sin(t*13) * Math.sin(t*7.3);
  if (l > 0) radGlow(c, x, y + 30*s, 120*s, `rgba(255,180,80,${.55*l*fl})`);
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t*1.7)*.06);
  c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 12); c.stroke();
  poly(c, [[-14, 12], [14, 12], [10, 4]]); c.beginPath(); c.moveTo(-16, 14); c.lineTo(16, 14); c.lineTo(0, 2); c.closePath(); sfill(c, '#2B2B30', 3);
  c.beginPath(); c.rect(-13, 14, 26, 30); c.fillStyle = l > 0 ? `rgba(255,${190 + 40*l},${90 + 60*l},${.25 + .75*l})` : '#25304A'; c.fill(); c.lineWidth = 3; c.stroke();
  if (l > 0){ c.fillStyle = `rgba(255,250,200,${l})`; c.beginPath(); c.ellipse(0, 31, 4*fl, 8*fl, 0, 0, TAU); c.fill(); }
  c.beginPath(); c.rect(-15, 44, 30, 6); sfill(c, '#2B2B30', 3);
  c.restore();
}

// ---------- church / cathedral ----------
function church(c, x, gy, s, o = {}){
  c.save(); c.translate(x, gy); c.scale(s, s);
  const stone = o.stone || '#B9B3A6', dark = '#8D877A';
  // tower
  c.beginPath(); c.rect(-90, -760, 180, 760); sfill(c, stone);
  for (let yy = -740; yy < 0; yy += 46){ c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-90, yy); c.lineTo(90, yy); c.stroke(); }
  for (const bx of [-90, -30, 30]) { c.beginPath(); c.rect(bx, -800, 60, 40); sfill(c, stone); }
  snowCap(c, -90, 90, -800, 14, 3);
  // spire
  poly(c, [[-70, -800], [0, -1150], [70, -800]]); sfill(c, '#5E6672'); c.beginPath(); c.moveTo(-50, -800); c.lineTo(0, -1100); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke();
  c.beginPath(); c.moveTo(0, -1150); c.lineTo(0, -1210); c.moveTo(-20, -1185); c.lineTo(20, -1185); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  // belfry window + clock
  c.beginPath(); c.moveTo(-34, -560); c.lineTo(-34, -640); c.quadraticCurveTo(0, -690, 34, -640); c.lineTo(34, -560); c.closePath(); sfill(c, '#1E2333');
  c.beginPath(); c.arc(0, -440, 46, 0, TAU); sfill(c, '#F2EEDC'); c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -440); c.lineTo(0, -474); c.moveTo(0, -440); c.lineTo(22, -430); c.stroke();
  // nave
  c.beginPath(); c.rect(90, -380, 360, 380); sfill(c, stone);
  poly(c, [[70, -370], [270, -520], [470, -370]]); sfill(c, '#5E6672'); snowCap(c, 70, 470, -372, 14, 9);
  for (const wx of [170, 370]){ c.beginPath(); c.moveTo(wx - 26, -140); c.lineTo(wx - 26, -250); c.quadraticCurveTo(wx, -290, wx + 26, -250); c.lineTo(wx + 26, -140); c.closePath();
    c.fillStyle = o.lit ? '#F2B45A' : '#2A3146'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); if (o.lit) radGlow(c, wx, -200, 90, 'rgba(255,190,90,.4)'); }
  // big door: o.door 1 = open, 0 = shut. o.chain 0..1, o.planks 0..1
  const dW = 120, dH = 230, open = cl(o.door ?? 0);
  c.beginPath(); c.moveTo(-dW/2, 0); c.lineTo(-dW/2, -dH + 50); c.quadraticCurveTo(0, -dH - 20, dW/2, -dH + 50); c.lineTo(dW/2, 0); c.closePath(); sfill(c, '#F2B45A');
  if (open > 0) radGlow(c, 0, -80, 220, `rgba(255,180,80,${.5*open})`);
  c.save(); c.beginPath(); c.moveTo(-dW/2, 0); c.lineTo(-dW/2, -dH + 50); c.quadraticCurveTo(0, -dH - 20, dW/2, -dH + 50); c.lineTo(dW/2, 0); c.closePath(); c.clip();
  // candles inside
  if (open > 0){ for (const cx of [-30, 0, 30]){ c.fillStyle = '#FFF4D0'; c.fillRect(cx - 4, -70, 8, 30); c.fillStyle = '#FFD060'; c.beginPath(); c.ellipse(cx, -78, 4, 8, 0, 0, TAU); c.fill(); } }
  const leaf = (sx) => { const wv = dW/2*(1 - open*.85); c.beginPath(); c.rect(sx < 0 ? -dW/2 : dW/2 - wv, -dH - 30, wv, dH + 30); sfill(c, '#5A3520', 4);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (let k = 1; k < 3; k++){ const lx = (sx < 0 ? -dW/2 : dW/2 - wv) + wv*k/3; c.beginPath(); c.moveTo(lx, -dH); c.lineTo(lx, 0); c.stroke(); }
    c.strokeStyle = '#2A2A2A'; c.lineWidth = 7; for (const hy of [-160, -50]){ c.beginPath(); c.moveTo(sx < 0 ? -dW/2 : dW/2, hy); c.lineTo(sx < 0 ? -dW/2 + wv*.8 : dW/2 - wv*.8, hy); c.stroke(); } };
  leaf(-1); leaf(1); c.restore();
  c.beginPath(); c.moveTo(-dW/2, 0); c.lineTo(-dW/2, -dH + 50); c.quadraticCurveTo(0, -dH - 20, dW/2, -dH + 50); c.lineTo(dW/2, 0); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  if (o.planks > 0){ const k = cl(o.planks); for (const [a, b, d] of [[-.5, .5, 0], [.5, -.5, .15]]){ const kk = cl((k - d)/.85); if (kk <= 0) continue; c.save(); c.translate(0, -110 - (1 - kk)*260); c.rotate(a*.9); c.beginPath(); c.rect(-100, -14, 200, 28); sfill(c, '#7A5434'); for (const nx of [-80, 80]){ c.fillStyle = '#333'; c.beginPath(); c.arc(nx, 0, 5, 0, TAU); c.fill(); } c.restore(); } }
  if (o.chain > 0){ const k = cl(o.chain); c.strokeStyle = '#8A8F99'; c.lineWidth = 8; for (let i = 0; i < 9; i++){ const u = i/8; c.beginPath(); c.ellipse(-56 + 112*u, -110 + Math.sin(u*Math.PI)*24, 9, 6, i % 2 ? 1.2 : 0, 0, TAU); c.stroke(); }
    c.save(); c.translate(0, -84 - (1 - k)*120); c.beginPath(); c.arc(0, -10, 16, Math.PI, 0); c.lineWidth = 7; c.strokeStyle = '#6A6F78'; c.stroke(); c.beginPath(); c.roundRect(-22, -10, 44, 38, 6); sfill(c, '#C9A040'); c.fillStyle = OL; c.beginPath(); c.arc(0, 6, 5, 0, TAU); c.fill(); c.fillRect(-2, 6, 4, 12); c.restore(); }
  c.restore();
}
// Canterbury Cathedral, simplified: Bell Harry tower + nave + west towers
function cathedral(c, x, gy, s, o = {}){
  c.save(); c.translate(x, gy); c.scale(s, s);
  const st = o.stone || '#C9BFA6', glow = o.glow || 0;
  if (glow > 0) radGlow(c, 0, -500, 900, `rgba(255,140,60,${.35*glow})`);
  const tower = (tx, w, h, pin) => { c.beginPath(); c.rect(tx - w/2, -h, w, h); sfill(c, st);
    for (let k = 1; k < 4; k++){ c.beginPath(); c.moveTo(tx - w/2 + w*k/4, -h + 30); c.lineTo(tx - w/2 + w*k/4, -h*.35); c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.18)'; c.stroke(); }
    for (let k = 0; k < 2; k++){ const wy = -h*.82 + k*h*.26; for (const wx of [-w*.22, w*.22]){ c.beginPath(); c.moveTo(tx + wx - 12, wy + 70); c.lineTo(tx + wx - 12, wy + 10); c.quadraticCurveTo(tx + wx, wy - 8, tx + wx + 12, wy + 10); c.lineTo(tx + wx + 12, wy + 70); c.closePath(); c.fillStyle = o.lit ? '#F2B45A' : '#262C3E'; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); } }
    for (const px of [-w/2, w/2]){ poly(c, [[tx + px - 14, -h], [tx + px, -h - pin], [tx + px + 14, -h]]); sfill(c, st, 4); c.beginPath(); c.rect(tx + px - 14, -h - 10, 28, 12); sfill(c, st, 4); }
    for (let k = 0; k < 5; k++){ c.beginPath(); c.rect(tx - w/2 + k*w/5 + 4, -h - 22, w/5 - 8, 22); sfill(c, st, 3); }
    snowCap(c, tx - w/2, tx + w/2, -h - 22, 12, tx|0); };
  // nave & roof
  c.beginPath(); c.rect(-520, -360, 1040, 360); sfill(c, st);
  poly(c, [[-540, -350], [-500, -470], [500, -470], [540, -350]]); sfill(c, '#5E6672'); snowCap(c, -500, 500, -470, 14, 8);
  for (let k = 0; k < 9; k++){ const wx = -440 + k*110; c.beginPath(); c.moveTo(wx - 22, -90); c.lineTo(wx - 22, -230); c.quadraticCurveTo(wx, -268, wx + 22, -230); c.lineTo(wx + 22, -90); c.closePath(); c.fillStyle = o.lit ? '#F2B45A' : '#262C3E'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
  for (let k = 0; k < 10; k++){ const bx = -500 + k*111; poly(c, [[bx - 14, -360], [bx, -440], [bx + 14, -360]]); sfill(c, st, 3); }
  tower(-430, 170, 760, 80); tower(430, 170, 760, 80);
  tower(0, 250, 1050, 120); // Bell Harry
  c.restore();
}

// ---------- fire, torches, smoke ----------
function flame(c, x, y, s, t, k = 1){
  if (k <= 0) return;
  radGlow(c, x, y - 30*s, 160*s*k, `rgba(255,150,50,${.5*k})`);
  const layers = [['#E8541E', 1], ['#F39A2B', .72], ['#FFE07A', .42]];
  for (const [col, m] of layers){ c.beginPath(); const h = 110*s*m*k*(1 + .12*Math.sin(t*11 + m*5)), w = 46*s*m*Math.sqrt(k);
    c.moveTo(x - w, y); c.quadraticCurveTo(x - w*1.1, y - h*.5, x + Math.sin(t*7 + m)*w*.4, y - h); c.quadraticCurveTo(x + w*1.1, y - h*.45, x + w, y); c.closePath(); c.fillStyle = col; c.fill(); }
}
function bonfire(c, x, y, s, t, k){
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const [a, col] of [[-.35, '#5A3520'], [.35, '#6B4228'], [0, '#4A2C1A']]){ c.save(); c.rotate(a); c.beginPath(); c.roundRect(-110, -18, 220, 36, 16); sfill(c, col); c.fillStyle = '#C9A57A'; c.beginPath(); c.ellipse(108, 0, 10, 16, 0, 0, TAU); c.fill(); c.restore(); }
  flame(c, 0, -10, 1.5, t, k);
  if (k > 0) for (let i = 0; i < 14; i++){ const ph = (t*.6 + i/14) % 1; c.fillStyle = `rgba(255,${180 + i*5},80,${(1 - ph)*k})`; c.fillRect(Math.sin(i*7 + t)*60*ph + (i - 7)*6, -40 - ph*360, 5, 5); }
  if (k < 1) for (let i = 0; i < 4; i++){ const ph = (t*.4 + i/4) % 1; c.save(); c.globalAlpha *= .8*(1 - k)*(1 - ph); c.beginPath(); c.arc(Math.sin(ph*4 + i)*30, -40 - ph*300, 18 + ph*40, 0, TAU); sfill(c, '#B9BFCC', 4); c.restore(); }
  c.restore();
}
function torchProp(t, seed = 0){ return (c, dir) => { c.save(); c.rotate(Math.atan2(dir[1], dir[0]) - Math.PI/2); c.beginPath(); c.roundRect(-7, -150, 14, 190, 5); sfill(c, '#5A3520', 4); c.beginPath(); c.rect(-12, -160, 24, 22); sfill(c, '#2A2A2A', 4); flame(c, 0, -160, .55, t + seed); c.restore(); }; }
function smokePuff(c, x, y, ph, s = 1){ if (ph <= 0 || ph >= 1) return; c.save(); c.globalAlpha *= .9*(1 - ph); for (let k = 0; k < 3; k++){ c.beginPath(); c.arc(x + Math.sin(ph*6 + k*2)*16*s, y - ph*180*s - k*30*s, (12 + ph*26 + k*5)*s, 0, TAU); sfill(c, '#C9CED9', 3); } c.restore(); }

// ---------- stamp / signs ----------
function stampMark(c, text, x, y, size, k, rot = -.12, col = '#D01818', sub = null){
  if (k <= 0) return;
  const kk = cl(k), sc = 1 + (1 - Math.min(1, kk*1.8))*1.6;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.globalAlpha *= Math.min(1, kk*2.2);
  c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = (size*.06) + 'px';
  const w = c.measureText(text).width + size*.7, h = size*(sub ? 1.75 : 1.3);
  c.strokeStyle = col; c.lineWidth = size*.09; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, size*.12); c.stroke();
  c.lineWidth = size*.035; c.beginPath(); c.roundRect(-w/2 + size*.12, -h/2 + size*.12, w - size*.24, h - size*.24, size*.08); c.stroke();
  c.fillStyle = col; c.fillText(text, 0, sub ? -size*.18 : 0);
  if (sub){ c.font = `${size*.32}px Anton`; c.letterSpacing = (size*.08) + 'px'; c.fillText(sub, 0, size*.5); }
  // ink wear
  c.globalCompositeOperation = 'destination-out'; const r = rng(text.length*13); for (let i = 0; i < 60; i++){ c.globalAlpha = .5; c.beginPath(); c.arc((r() - .5)*w, (r() - .5)*h, r()*size*.05 + 1, 0, TAU); c.fill(); }
  c.restore();
}
function plaque(c, text, x, y, size, k, o = {}){
  if (k <= 0) return; const a = cl(k);
  c.save(); c.translate(x, y + (1 - a)*60); c.globalAlpha *= a; c.rotate(o.rot || 0);
  c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = (size*.05) + 'px';
  const w = c.measureText(text).width + size*.9, h = size*1.35;
  c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 14); sfill(c, o.bg || '#F5EFE2', 6);
  c.fillStyle = o.col || '#7A1E1E'; c.fillText(text, 0, size*.04); c.restore();
}

// ---------- England map (lon/lat → plane) ----------
const ENG = [[-2.0,55.77],[-1.43,55.0],[-1.1,54.6],[-0.6,54.49],[-0.08,54.12],[0.12,53.58],[0.34,53.14],[0.2,52.85],[0.49,52.95],[1.3,52.93],[1.73,52.6],[1.76,52.47],[1.6,52.1],[1.35,51.96],[1.15,51.79],[0.95,51.62],[0.71,51.54],[0.6,51.47],[1.44,51.38],[1.32,51.13],[0.97,50.91],[0.25,50.73],[-0.14,50.82],[-1.09,50.79],[-1.88,50.72],[-2.45,50.52],[-3.4,50.62],[-3.64,50.22],[-4.14,50.37],[-5.2,49.96],[-5.71,50.07],[-5.48,50.21],[-5.07,50.41],[-4.53,51.02],[-4.12,51.21],[-3.47,51.2],[-2.98,51.35],[-2.7,51.55],[-3.17,51.46],[-3.94,51.62],[-4.7,51.67],[-5.3,51.88],[-4.66,52.1],[-4.08,52.41],[-4.05,52.72],[-4.41,52.89],[-4.79,52.76],[-4.63,53.31],[-4.4,53.42],[-3.83,53.33],[-3.1,53.35],[-3.0,53.42],[-3.01,53.65],[-3.05,53.82],[-2.87,54.07],[-3.23,54.11],[-3.64,54.5],[-3.55,54.64],[-3.1,54.95],[-2.7,55.1],[-2.2,55.45]];
const KENT = [[0.03,51.47],[0.6,51.47],[1.44,51.38],[1.32,51.13],[0.97,50.91],[0.75,51.0],[0.4,51.07],[0.05,51.15]];
const MP = (lon, lat) => [(lon + 6)*0.62*300, (56 - lat)*300];
