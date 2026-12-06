'use strict';
// ============================================================
//  Flat (2D) inserts: sandwich macro, building cross-section,
//  face close-up, calendar pages. Sharp shapes only, no blur.
// ============================================================
const R2 = mulberry32(77);
const MAC_LEAVES = Array.from({length:46}, (_, i)=>({x:(R2()-.5)*1800, y:(R2()-.5)*2600, r:R2()*TAU, s:.8 + R2()*1.2, col:['#C9822E', '#B5452B', '#E8A33D', '#7A8A3A', '#9A5A2A', '#D9662B'][i%6], z:.6 + R2()*.8}));
const CRUMBS = Array.from({length:40}, ()=>({x:(R2()-.5)*700, y:(R2()-.5)*360, r:3 + R2()*9, a:R2()*TAU}));
const ANTS = Array.from({length:7}, (_, i)=>({ph:R2()*TAU, rad:330 + R2()*160, v:(R2() < .5 ? -1 : 1)*(.25 + R2()*.2)}));
function drawLeaf(c, L){ c.save(); c.translate(L.x, L.y); c.rotate(L.r); c.scale(L.s, L.s); c.fillStyle = L.col; c.strokeStyle = '#2A1A0A'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-110, 0); c.quadraticCurveTo(-40, -70, 110, 0); c.quadraticCurveTo(-40, 70, -110, 0); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = shadeHex(L.col, -.3); c.lineWidth = 4; c.beginPath(); c.moveTo(-110, 0); c.lineTo(100, 0); for (let k = -2; k <= 2; k++){ c.moveTo(k*30, 0); c.lineTo(k*30 + 26, -24); c.moveTo(k*30, 0); c.lineTo(k*30 + 26, 24); } c.stroke(); c.restore(); }
function drawAnt(c, x, y, a, t){ c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#1A0E08'; for (const [dx, r] of [[-18, 9], [0, 7], [16, 10]]){ c.beginPath(); c.arc(dx, 0, r, 0, TAU); c.fill(); } c.strokeStyle = '#1A0E08'; c.lineWidth = 3; for (let k = -1; k <= 1; k++) for (const s of [-1, 1]){ const w = Math.sin(t*18 + k*2)*5*s; c.beginPath(); c.moveTo(k*6, 0); c.lineTo(k*8 + w, s*16); c.stroke(); } c.beginPath(); c.moveTo(22, -4); c.lineTo(34, -14); c.moveTo(22, 4); c.lineTo(34, 14); c.stroke(); c.restore(); }
// a half-eaten salami sandwich (sub roll), centred at 0,0, ~800 px long
function drawSandwichBig(c, t, bite = 1){
  c.save(); c.lineJoin = 'round';
  // shadow
  c.fillStyle = 'rgba(30,15,0,.35)'; c.beginPath(); c.ellipse(20, 120, 430, 70, 0, 0, TAU); c.fill();
  // bitten end: clip with circles on the right side
  c.save(); c.beginPath(); c.rect(-600, -400, 1200, 800);
  if (bite > 0) for (const [bx, by, br] of [[400, -40, 90], [430, 60, 95], [380, 140, 70]]){ c.moveTo(bx + br*bite, by); c.arc(bx, by, br*bite, 0, TAU, true); }
  c.clip('evenodd');
  // bottom bun
  c.fillStyle = '#D9953F'; c.strokeStyle = '#4A2A0A'; c.lineWidth = 10; c.beginPath(); c.moveTo(-420, 40); c.quadraticCurveTo(-440, 130, -360, 140); c.lineTo(360, 140); c.quadraticCurveTo(440, 130, 420, 40); c.closePath(); c.fill(); c.stroke();
  // lettuce
  c.fillStyle = '#6CC24A'; c.beginPath(); c.moveTo(-440, 40); for (let i = 0; i <= 24; i++){ const x = -440 + i*36.6; c.quadraticCurveTo(x + 18, 70 + (i%2)*18, x + 36, 40); } c.lineTo(440, 10); c.lineTo(-440, 10); c.closePath(); c.fill(); c.stroke();
  // cheese
  c.fillStyle = '#F6C945'; c.beginPath(); c.moveTo(-400, 0); c.lineTo(400, 0); c.lineTo(420, 34); c.lineTo(250, 34); c.lineTo(230, 70); c.lineTo(200, 34); c.lineTo(-30, 34); c.lineTo(-60, 76); c.lineTo(-90, 34); c.lineTo(-410, 34); c.closePath(); c.fill(); c.stroke();
  // salami slices sticking out
  for (let k = 0; k < 7; k++){ const x = -360 + k*120, y = -6 + (k%2)*10; c.fillStyle = '#B8323A'; c.beginPath(); c.ellipse(x, y, 74, 26, (k%3 - 1)*.08, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#F2D0C8'; for (let d = 0; d < 5; d++){ c.beginPath(); c.ellipse(x - 40 + d*20, y - 4 + (d%2)*8, 6, 3, 0, 0, TAU); c.fill(); } }
  // top bun
  const g = c.createLinearGradient(0, -200, 0, 0); g.addColorStop(0, '#E8A84E'); g.addColorStop(1, '#C97E2E'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-440, -10); c.bezierCurveTo(-460, -150, -300, -210, 0, -210); c.bezierCurveTo(300, -210, 460, -150, 440, -10); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,240,200,.7)'; c.lineWidth = 12; c.lineCap = 'round'; for (const x of [-250, -80, 90, 260]){ c.beginPath(); c.moveTo(x - 50, -150); c.quadraticCurveTo(x, -175, x + 50, -150); c.stroke(); }
  c.fillStyle = '#F4E3B8'; for (let k = 0; k < 18; k++){ c.beginPath(); c.ellipse(-330 + k*38, -120 - (k%3)*20, 7, 4, k, 0, TAU); c.fill(); }
  c.restore();
  // bite edge crumb texture
  if (bite > 0){ c.strokeStyle = '#F4E3B8'; c.lineWidth = 12; for (const [bx, by, br] of [[400, -40, 90], [430, 60, 95]]){ c.beginPath(); c.arc(bx, by, br*bite + 4, Math.PI*.55, Math.PI*1.45); c.stroke(); } }
  c.restore();
}
function sandwichMacro(c, t, lt, o = {}){
  c.save();
  c.fillStyle = '#5E4A2A'; c.fillRect(0, 0, W, H);
  const spin = (o.spin0 || 0) + lt*(o.spinV ?? .18), zoom = (o.z0 || 1) + lt*(o.zV ?? .05);
  // ground layers (parallax)
  const cy = o.cy ?? 1060; c.translate(540, cy); c.rotate(spin);
  for (const L of MAC_LEAVES){ if (L.z > 1.1) continue; c.save(); c.scale(zoom*L.z, zoom*L.z); drawLeaf(c, L); c.restore(); }
  // sun dapples: hard-edged soft-coloured ellipses
  for (let k = 0; k < 9; k++){ c.fillStyle = 'rgba(255,240,170,.16)'; c.beginPath(); c.ellipse(((k*317) % 1400) - 700 + Math.sin(t*.7 + k)*20, ((k*541) % 2000) - 1000, 160 + (k%3)*60, 80, k, 0, TAU); c.fill(); }
  c.save(); c.scale(zoom, zoom);
  for (const C of CRUMBS){ c.fillStyle = '#E8C27A'; c.strokeStyle = '#6A4A1A'; c.lineWidth = 2; c.beginPath(); c.ellipse(C.x, C.y + 160, C.r, C.r*.7, C.a, 0, TAU); c.fill(); c.stroke(); }
  drawSandwichBig(c, t, 1);
  if (o.mau) o.mau(c);
  for (const A of ANTS){ const a = A.ph + t*A.v; drawAnt(c, Math.cos(a)*A.rad, Math.sin(a)*A.rad*.55 + 60, a + (A.v > 0 ? Math.PI/2 : -Math.PI/2), t); }
  c.restore();
  for (const L of MAC_LEAVES){ if (L.z <= 1.1 || Math.hypot(L.x, L.y) < 520) continue; c.save(); c.scale(zoom*L.z, zoom*L.z); drawLeaf(c, L); c.restore(); }
  c.restore();
  // a fly buzzing around (screen space)
  const fx = 540 + Math.sin(t*3.1)*300 + Math.sin(t*7.3)*60, fy = 620 + Math.cos(t*2.3)*160;
  c.save(); c.translate(fx, fy); c.fillStyle = 'rgba(220,240,255,.7)'; c.strokeStyle = '#333'; c.lineWidth = 3; const wf = Math.sin(t*60)*.4; for (const s of [-1, 1]){ c.save(); c.rotate(s*(.5 + wf)); c.beginPath(); c.ellipse(s*16, -16, 18, 9, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#1A1A1A'; c.beginPath(); c.ellipse(0, 0, 14, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#B22'; c.beginPath(); c.arc(10, -3, 5, 0, TAU); c.fill(); c.restore();
  if (o.evidence) evidenceFX(c, t, lt, Object.assign({cy:1060}, o));
}
function evidenceFX(c, t, lt, o){
  // evidence tag
  const a = easeBack(prog(lt, .2, .5)); if (a > 0){ c.save(); c.translate(250, 1640); c.rotate(-.12); c.scale(a, a); c.fillStyle = '#F4D35E'; c.strokeStyle = '#111'; c.lineWidth = 8; rrect(c, -150, -60, 300, 120, 14); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(-118, 0, 12, 0, TAU); c.fill(); txt(c, 'EVIDENCE', 20, -14, 48, {color:'#111', stroke:false, shadow:false}); txt(c, '#7', 20, 32, 36, {color:'#C0392B', stroke:false, shadow:false}); c.restore(); }
  // magnifier sweeping over the bite
  const m = easeOut(prog(lt, .6, 1.2)); if (m > 0){ const mx = lerp(1300, 760, m) + Math.sin(t*2)*12, my = o.cy + Math.cos(t*1.6)*10, R = 210;
    c.save(); c.beginPath(); c.arc(mx, my, R, 0, TAU); c.clip(); c.fillStyle = '#5E4A2A'; c.fillRect(mx - R, my - R, 2*R, 2*R); c.translate(mx, my); c.scale(2.0, 2.0); c.translate(-(mx - 540)/2 - 400*.9, -(my - o.cy)/2 - 20); drawSandwichBig(c, t, 1); c.restore();
    c.save(); c.translate(mx, my); c.strokeStyle = '#2B2F33'; c.lineWidth = 34; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.strokeStyle = '#C9CED3'; c.lineWidth = 12; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, R - 40, -2.6, -1.9); c.stroke();
    c.rotate(.7); c.fillStyle = '#5A3A1E'; c.strokeStyle = '#111'; c.lineWidth = 8; rrect(c, R + 6, -30, 230, 60, 24); c.fill(); c.stroke(); c.restore(); }
  // DNA helix rising
  const d = prog(t, o.dnaT || 1e9, (o.dnaT || 1e9) + .6); if (d > 0){ const x0 = 760, y0 = o.cy + 60, Hh = 720*easeOut(d);
    c.save(); c.translate(x0, y0); for (let i = 0; i < 26; i++){ const y = -i*30; if (-y > Hh) break; const a = i*.5 + t*3; const x1 = Math.sin(a)*90, x2 = -x1, z = Math.cos(a);
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
      for (const [x, col] of [[x1, z > 0 ? '#3DDC97' : '#1E8E5A'], [x2, z > 0 ? '#2E86DE' : '#1B4F8A']]){ c.fillStyle = col; c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 16, 0, TAU); c.fill(); c.stroke(); } }
    c.restore(); }
}

// ---------------- building cross-section (dolls-house cut) ----------------
// world units: px. Ground at y=0, floors 260 px high; building x -420..420. Floors 0..5 above, -1, -2 below.
const BS_PEOPLE = Array.from({length:22}, (_, i)=>({f:i % 6, x:-360 + R2()*720, v:(R2() < .5 ? -1 : 1)*(20 + R2()*30), who:WALKERS[i % WALKERS.length], ph:R2()*9}));
function buildingSection(c, t, lt, cam){
  c.save();
  const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3D8FE0'); sky.addColorStop(1, '#BFE4FF'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  c.translate(540 + cam.x, cam.y); c.scale(cam.s, cam.s);
  const FH = 260;
  // ground cut (earth layers)
  const eg = c.createLinearGradient(0, 0, 0, 1000); eg.addColorStop(0, '#8A6A44'); eg.addColorStop(1, '#5A4028'); c.fillStyle = eg; c.fillRect(-3000, 0, 6000, 3000);
  c.strokeStyle = 'rgba(40,25,10,.35)'; c.lineWidth = 6; for (let k = 1; k < 8; k++){ c.beginPath(); c.moveTo(-3000, k*120); for (let x = -3000; x <= 3000; x += 200) c.lineTo(x, k*120 + Math.sin(x*.01 + k)*14); c.stroke(); }
  for (let i = 0; i < 70; i++){ c.fillStyle = 'rgba(60,40,20,.5)'; c.beginPath(); c.ellipse(((i*271) % 5000) - 2500, 60 + (i*97) % 900, 18 + i%14, 10 + i%7, i, 0, TAU); c.fill(); }
  // street + neighbours
  c.fillStyle = '#5E636B'; c.fillRect(-3000, -14, 6000, 18); c.fillStyle = '#B9B4AA'; c.fillRect(-3000, -24, 6000, 12);
  for (const [x, w, h, col] of [[-1500, 600, 1500, '#B5523B'], [-900, 420, 1100, '#E8E0D0'], [520, 460, 1300, '#C9A27E'], [1020, 600, 1700, '#8E5A3C']]){ c.fillStyle = col; c.strokeStyle = '#222'; c.lineWidth = 8; c.fillRect(x, -24 - h, w, h); c.strokeRect(x, -24 - h, w, h); c.fillStyle = '#8DC3E6'; for (let r = 0; r < h/160 - 1; r++) for (let k = 0; k < w/120 - 1; k++){ c.fillRect(x + 40 + k*120, -24 - h + 60 + r*160, 60, 80); c.strokeRect(x + 40 + k*120, -24 - h + 60 + r*160, 60, 80); } }
  // tram passing
  const tx = ((t*260) % 4000) - 2000; c.fillStyle = '#F4F4F4'; c.strokeStyle = '#222'; c.lineWidth = 8; rrect(c, tx, -150, 700, 120, 18); c.fill(); c.stroke(); c.fillStyle = '#F4C430'; c.fillRect(tx, -60, 700, 14); for (let k = 0; k < 7; k++){ c.fillStyle = '#2D4B6B'; c.fillRect(tx + 30 + k*95, -130, 70, 44); }
  // the building
  c.fillStyle = '#D9DEE2'; c.strokeStyle = '#1A1A1A'; c.lineWidth = 10; c.fillRect(-440, -24 - FH*6, 880, FH*6); c.strokeRect(-440, -24 - FH*6, 880, FH*6);
  c.fillStyle = '#7E8890'; c.fillRect(-440, -24, 880, FH*2 + 24); c.strokeRect(-440, -24, 880, FH*2 + 24);
  c.fillStyle = '#1F3B5C'; c.fillRect(-300, -24 - FH*6 - 70, 600, 70); txt(c, 'ANTWERP DIAMOND CENTRE', 0, -24 - FH*6 - 34, 40, {color:'#F4D35E', stroke:false, shadow:false});
  const rooms = [['#F4EBD3', 'OFFICE'], ['#E9DFC8', 'OFFICE'], ['#EFE9DE', 'OFFICE'], ['#E3D6B8', 'TRADING'], ['#F4EBD3', 'LOBBY'], ['#EDE7DA', 'LOBBY']];
  for (let f = 0; f < 6; f++){ const y = -24 - FH*(f + 1); c.fillStyle = rooms[5 - f][0]; c.fillRect(-420, y + 14, 700, FH - 24); c.strokeStyle = '#1A1A1A'; c.lineWidth = 6; c.strokeRect(-420, y + 14, 700, FH - 24);
    c.fillStyle = '#A9774A'; c.fillRect(-420, y + FH - 22, 700, 12);
    // furniture
    c.fillStyle = '#8A5A36'; c.fillRect(-300, y + FH - 90, 160, 70); c.fillRect(60, y + FH - 90, 160, 70); c.fillStyle = '#E2DDD0'; c.fillRect(-270, y + FH - 130, 60, 40); c.fillRect(90, y + FH - 130, 60, 40);
    c.fillStyle = '#3F8A3A'; c.beginPath(); c.arc(-380, y + FH - 70, 34, 0, TAU); c.fill(); c.fillStyle = '#F4C430'; c.beginPath(); c.arc(-50, y + 50, 14, 0, TAU); c.fill(); }
  // stairs/elevator shaft on the right
  c.fillStyle = '#B9C1C7'; c.fillRect(290, -24 - FH*6 + 14, 130, FH*8 + 10); c.strokeStyle = '#1A1A1A'; c.lineWidth = 6; c.strokeRect(290, -24 - FH*6 + 14, 130, FH*8 + 10);
  const ey = cam.lift != null ? lerp(-24 - FH*6 + 24, FH + 24, cam.lift) : -24 - FH*6 + 14 + ((Math.sin(t*.8)*.5 + .5)*FH*7); line2(c, 355, -24 - FH*6, 355, ey, 4, '#333'); c.fillStyle = '#FFF3C4'; c.fillRect(300, ey, 110, FH - 40); c.strokeStyle = '#E8B931'; c.lineWidth = 10; c.strokeRect(300, ey, 110, FH - 40);
  if (cam.mau) cam.mau(c, 355, ey + FH - 46);
  // people in the floors
  for (const P of BS_PEOPLE){ const y = -24 - FH*P.f - 22; let x = ((P.x + P.v*t + 360) % 700 + 700) % 700 - 400; toon(c, P.who, x, y, .32, {walk:t*8 + P.ph, flip:P.v < 0, expr:'happy', armL:[.2 + Math.sin(t*8 + P.ph)*.25, -.2], armR:[.2 - Math.sin(t*8 + P.ph)*.25, -.2], blink:(t + P.ph) % 3.6 > 3.45}); }
  // -1 : storage / parking
  c.fillStyle = '#9AA4AC'; c.fillRect(-420, 14, 700, FH - 24); c.strokeStyle = '#1A1A1A'; c.lineWidth = 6; c.strokeRect(-420, 14, 700, FH - 24);
  for (let k = 0; k < 6; k++){ c.fillStyle = ['#C9A27E', '#B58A5E'][k%2]; c.fillRect(-380 + k*70, FH - 90, 60, 70); c.strokeRect(-380 + k*70, FH - 90, 60, 70); }
  c.fillStyle = '#2D4B6B'; rrect(c, 40, FH - 100, 200, 70, 14); c.fill(); c.stroke(); txt(c, '-1', -340, 70, 60, {color:'#FFFFFF'});
  // -2 : the vault (glowing)
  const vy = FH + 14; c.fillStyle = '#C9D1D5'; c.fillRect(-420, vy, 700, FH - 24); c.strokeStyle = '#1A1A1A'; c.lineWidth = 6; c.strokeRect(-420, vy, 700, FH - 24);
  c.save(); c.translate(-60, vy + 118); c.fillStyle = '#7E8890'; c.beginPath(); c.arc(0, 0, 104, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#C9CED3'; c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#E8B931'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.stroke(); c.strokeStyle = '#2B2F33'; c.lineWidth = 8; c.rotate(t); for (let k = 0; k < 4; k++){ c.rotate(Math.PI/2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.stroke(); } c.restore();
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++){ c.fillStyle = '#B3BCC3'; c.strokeStyle = '#2B2F33'; c.lineWidth = 3; c.fillRect(100 + k*42, vy + 40 + r*52, 38, 46); c.strokeRect(100 + k*42, vy + 40 + r*52, 38, 46); }
  c.fillStyle = '#C9CED3'; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++){ c.fillRect(-400 + k*42, vy + 40 + r*52, 38, 46); c.strokeRect(-400 + k*42, vy + 40 + r*52, 38, 46); }
  txt(c, '-2', -340, vy - 30 + 0, 60, {color:'#FFD43B'});
  // lasers in the vault corridor
  c.strokeStyle = 'rgba(255,30,30,.8)'; c.lineWidth = 4; for (let k = 0; k < 4; k++){ c.beginPath(); c.moveTo(-420, vy + 60 + k*45); c.lineTo(280, vy + 40 + k*45 + 30); c.stroke(); }
  c.restore();
}
function line2(c, x0, y0, x1, y1, w, col){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }

// ---------------- face close-up (spotlight, wink) ----------------
function faceCloseup(c, t, lt, who, o = {}){
  c.fillStyle = '#121620'; c.fillRect(0, 0, W, H);
  // spotlight cone (hard edged, translucent)
  c.fillStyle = 'rgba(255,236,170,.13)'; c.beginPath(); c.moveTo(380, -50); c.lineTo(700, -50); c.lineTo(1080, 1500); c.lineTo(0, 1500); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,236,170,.10)'; c.beginPath(); c.ellipse(540, 1520, 560, 120, 0, 0, TAU); c.fill();
  // drifting dust in the light
  for (let i = 0; i < 30; i++){ const x = 200 + ((i*137 + t*20) % 700), y = ((i*211 + t*35) % 1500); c.fillStyle = 'rgba(255,240,200,.5)'; c.fillRect(x, y, 4, 4); }
  const s = o.s ?? lerp(3.3, 3.7, easeOut(prog(lt, 0, 2))); const y = 2650 + (o.dy || 0) - lerp(0, 60, easeOut(prog(lt, 0, 2)));
  toon(c, who, 540, y, s, Object.assign({noShadow:true, blink:false}, o.pose || {}));
}

// ---------------- flying calendar pages overlay ----------------
function calendarPages(c, t, lt, t0, months){
  for (let i = 0; i < months.length; i++){ const lt2 = lt - i*.07; if (lt2 < 0) continue; const k = Math.min(1, lt2/.7); const R = mulberry32(i + 3);
    const x = 540 + (R() - .5)*200 + k*(R() < .5 ? -1 : 1)*(700 + R()*300), y = 760 - k*900 + k*k*1300*(R()*.5), rot = k*(R() - .5)*6;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1.1, 1.1);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = '#111'; c.lineWidth = 8; c.fillRect(-150, -180, 300, 360); c.strokeRect(-150, -180, 300, 360); c.fillStyle = '#C0392B'; c.fillRect(-150, -180, 300, 80); c.strokeRect(-150, -180, 300, 80);
    txt(c, months[i][0], 0, -140, 50, {color:'#FFFFFF', stroke:false, shadow:false}); txt(c, months[i][1], 0, 30, 110, {color:'#111', stroke:false, shadow:false});
    c.restore(); }
}
