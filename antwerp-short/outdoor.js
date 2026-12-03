'use strict';
// ============================================================
//  Outdoors: E19 motorway at dawn, and the forest where the trash was dumped.
// ============================================================
const RO = mulberry32(2003);
function dawnSky(c, t, o = {}){
  const hy = horizonY();
  const g = c.createLinearGradient(0, hy - 1600, 0, hy + 20);
  g.addColorStop(0, '#3B5FA8'); g.addColorStop(.45, '#8E8BC4'); g.addColorStop(.75, '#F2A27A'); g.addColorStop(1, '#FFD9A0');
  c.fillStyle = g; c.fillRect(-700, -1500, W + 1400, H + 3000);
  const sp = proj(V3.add(CAM.p, [o.sunX ?? 140, 18, -600])); if (sp){ glow(c, sp.x, sp.y, 420, 'rgba(255,214,150,.55)'); c.fillStyle = '#FFE7B0'; c.beginPath(); c.arc(sp.x, sp.y, 64, 0, TAU); c.fill(); }
  for (const cl of OCLOUDS) bb(c, V3.add(cl.p, [Math.sin(t*.05 + cl.seed)*15, 0, 0]), c=>{ c.scale(cl.s, cl.s); c.globalAlpha = .9; drawCloud(c, cl.seed); }, {minPx:.05});
}
const OCLOUDS = Array.from({length:10}, (_, i)=>({p:[(RO()-.5)*900, 120 + RO()*120, -300 - RO()*500], s:2.5 + RO()*2.5, seed:i*7 + 3}));

// ---------------- MOTORWAY (road along z; driving direction -z on lanes x>0) ----------------
const HW_TREES = Array.from({length:120}, (_, i)=>{ const side = i%2 ? 1 : -1; return {p:[side*(16 + RO()*30), 0, -400 + RO()*800], pine:RO() < .55, seed:i*13 + 1, s:.8 + RO()*.6}; });
const HW_TRAFFIC = Array.from({length:14}, (_, i)=>({lane:[-5.25, -1.75, 1.75, 5.25, -3.5, 3.5][i%6], z0:RO()*400 - 200, v:(i%6 === 2 || i%6 === 3 || i%6 === 5 ? -1 : 1)*(20 + RO()*8), truck:i%4 === 0, col:['#C0392B', '#F4F4F4', '#2E86C1', '#F4C430', '#7E8890', '#27AE60'][i%6], tcol:['#E9ECEE', '#1F3B5C', '#C0392B', '#F4F1E8'][i%4]}));
function drawTruck(c, pos, yaw, col, cab){
  box3(c, xf([-1.2, 0, 0], pos, yaw), [7.5, 3.0, 2.5], [shade(col, .1), col, shade(col, -.12)], {y0:.9, yaw, lw:.06});
  box3(c, xf([3.3, 0, 0], pos, yaw), [1.9, 2.4, 2.4], [shade(cab, .1), cab, shade(cab, -.15)], {y0:.6, yaw, lw:.06});
  for (const dx of [-4, -3, 3.4]) for (const dz of [-1.2, 1.2]){ const q = proj(xf([dx, .5, dz], pos, yaw)); if (q){ c.fillStyle = '#141414'; c.beginPath(); c.arc(q.x, q.y, .5*q.s, 0, TAU); c.fill(); } }
}
function drawHighwayWorld(c, st){
  const t = st.t;
  withRoll(c, c=>{
    dawnSky(c, t, st);
    // fields + distant tree lines
    poly3(c, [[-900, 0, -900], [900, 0, -900], [900, 0, 900], [-900, 0, 900]], '#6E8E4E');
    for (const [x0, x1, z0, z1, col] of [[-900, -13, -900, 900, '#7A9A52'], [13, 900, -900, 900, '#7A9A52'], [-300, -60, -700, -200, '#A8B060'], [60, 400, -650, -250, '#C9B66A']]) poly3(c, [[x0, .01, z0], [x1, .01, z0], [x1, .01, z1], [x0, .01, z1]], col);
    for (let k = 0; k < 40; k++){ const x = -600 + k*30, z = -560 - (k%3)*40; bb(c, [x, 0, z], c=>drawTree(c, k, 2.4, {leaf:'#5E7E46', trunk:'#4A3A2A'}), {minPx:.02}); }
    // asphalt + shoulders + median
    poly3(c, [[-9.2, .02, -900], [9.2, .02, -900], [9.2, .02, 900], [-9.2, .02, 900]], '#5A5E66');
    for (const s of [-1, 1]){ poly3(c, [[s*9.2, .02, -900], [s*11.5, .02, -900], [s*11.5, .02, 900], [s*9.2, .02, 900]], '#8A8E7A');
      line3(c, [s*7.2, .03, -500], [s*7.2, .03, 500], .14, '#F4F4F4');
      line3(c, [s*.7, .03, -500], [s*.7, .03, 500], .12, '#F4C430');
      for (const lx of [s*2.6, s*4.9]) for (let z = Math.floor((CAM.p[2] - 140)/12)*12; z < CAM.p[2] + 140; z += 12) line3(c, [lx, .03, z], [lx, .03, z + 6], .13, '#F4F4F4'); }
    // median barrier (box strip near the camera)
    for (let z = Math.floor((CAM.p[2] - 160)/8)*8; z < CAM.p[2] + 80; z += 8){ box3(c, [0, 0, z + 4], [.6, .8, 8], ['#C9CED3', '#9AA4AC', '#B3BCC3'], {lw:.03}); }
    // guard rails on the shoulders
    for (const s of [-1, 1]){ line3(c, [s*9.6, .75, -400], [s*9.6, .75, 400], .25, '#C9CED3'); for (let z = Math.floor((CAM.p[2] - 80)/4)*4; z < CAM.p[2] + 60; z += 4) line3(c, [s*9.6, 0, z], [s*9.6, .75, z], .1, '#7E8890'); }
    // lamp posts on the median
    for (let z = Math.floor((CAM.p[2] - 200)/40)*40; z < CAM.p[2] + 60; z += 40) qFn([0, 6, z], c=>{ line3(c, [0, .8, z], [0, 10, z], .22, '#7E8890'); for (const s of [-1, 1]) line3(c, [0, 10, z], [s*2.4, 10.4, z], .14, '#7E8890'); });
    // gantry sign
    const gz = st.gantryZ ?? -60;
    qFn([0, 7, gz], c=>{ for (const s of [-1, 1]) box3(c, [s*10.4, 0, gz], [.5, 8, .5], ['#9AA4AC', '#7E8890', '#8E989F'], {lw:.04}); box3(c, [0, 7.4, gz], [21.4, .6, .6], ['#9AA4AC', '#7E8890', '#8E989F'], {lw:.04});
      onPlane(c, [1.2, 7.2, gz + .35], [7.4, 0, 0], [0, -2.6, 0], 740, 260, c=>{ c.fillStyle = '#1E6B3A'; rrect(c, 0, 0, 740, 260, 18); c.fill(); c.strokeStyle = '#FFF'; c.lineWidth = 8; rrect(c, 10, 10, 720, 240, 12); c.stroke(); c.fillStyle = '#FFF'; c.font = '900 70px Anton'; c.textBaseline = 'middle'; c.fillText('BRUSSEL', 40, 80); c.font = '900 48px Anton'; c.fillText('ANTWERPEN-ZUID', 40, 180); c.fillStyle = '#E8231B'; rrect(c, 560, 40, 150, 80, 10); c.fill(); c.fillStyle = '#FFF'; c.font = '900 60px Anton'; c.textAlign = 'center'; c.fillText('E19', 635, 82); });
      onPlane(c, [-8.6, 7.2, gz + .35], [7.0, 0, 0], [0, -2.6, 0], 700, 260, c=>{ c.fillStyle = '#1F4E9A'; rrect(c, 0, 0, 700, 260, 18); c.fill(); c.strokeStyle = '#FFF'; c.lineWidth = 8; rrect(c, 10, 10, 680, 240, 12); c.stroke(); c.fillStyle = '#FFF'; c.font = '900 70px Anton'; c.textBaseline = 'middle'; c.fillText('ANTWERPEN', 40, 80); c.font = '900 48px Anton'; c.fillText('CENTRUM  ↓', 40, 180); });
    });
    // trees along the verges
    for (const T of HW_TREES){ if (Math.abs(T.p[2] - CAM.p[2]) > 220) continue; qBB(T.p, c=>T.pine ? drawPine(c, T.seed, T.s) : drawTree(c, T.seed, T.s*1.2)); }
    for (let i = 0; i < 50; i++){ const s = i%2 ? 1 : -1; const z = Math.floor((CAM.p[2] - 120)/6)*6 + i*6; qBB([s*(12.5 + (i*7)%5), 0, z], c=>drawBush(c, i*3, 1.4, i%3 ? '#4E8A3A' : '#5E9A42')); }
    // traffic
    for (const V of HW_TRAFFIC){ const z = ((V.z0 + V.v*t - CAM.p[2] + 300) % 600 + 600) % 600 - 300 + CAM.p[2]; const yaw = V.v > 0 ? -Math.PI/2 : Math.PI/2; const pos = [V.lane, 0, z]; if (st.traffic === false) break; if (st.clear && Math.abs(z - st.clear[1]) < 14 && Math.abs(V.lane - st.clear[0]) < 2.5) continue; if (depth(pos) < 4) continue;
      if (V.truck) qFn(V3.add(pos, [0, 1.5, 0]), c=>drawTruck(c, pos, yaw, V.tcol, V.col)); else qFn(V3.add(pos, [0, .8, 0]), c=>drawCar(c, pos, yaw, V.col, {spin:t*20})); }
    if (st.objs) st.objs(c);
    qflush(c);
    // low warm light over everything
    c.fillStyle = 'rgba(255,170,110,.08)'; c.fillRect(-700, -1500, W + 1400, H + 3000);
  });
}

// ---------------- FOREST (clearing around the origin, dirt track along x at z = 6) ----------------
const FOR_TREES = []; (()=>{ for (let i = 0; i < 260; i++){ const a = RO()*TAU, d = 5 + RO()*60; const p = [Math.cos(a)*d, 0, Math.sin(a)*d - 6]; if (Math.abs(p[2] - 6) < 3.2 && Math.abs(p[0]) < 70) continue; if (Math.hypot(p[0], p[2] + 1) < 4.5) continue; FOR_TREES.push({p, pine:RO() < .5, seed:i*11 + 5, s:.7 + RO()*.7, lean:(RO()-.5)*.04}); } })();
const FOR_FERNS = Array.from({length:120}, (_, i)=>{ const a = RO()*TAU, d = 2.5 + RO()*24; return {p:[Math.cos(a)*d, 0, Math.sin(a)*d - 2], seed:i*5 + 2, s:.6 + RO()*.6, bush:RO() < .35}; }).filter(f=>Math.abs(f.p[2] - 6) > 2.2);
const LEAVES = Array.from({length:60}, (_, i)=>({x:(RO()-.5)*16, z:-10 + RO()*16, ph:RO()*20, col:['#E8A33D', '#D9662B', '#F4C430', '#B5452B'][i%4], sp:.5 + RO()*.6}));
const FBIRDS = Array.from({length:7}, (_, i)=>({y:9 + RO()*6, z:-25 - RO()*20, x0:RO()*60 - 30, v:3 + RO()*3, ph:RO()*6}));
function drawForestWorld(c, st){
  const t = st.t;
  withRoll(c, c=>{
    const hy = horizonY();
    const g = c.createLinearGradient(0, hy - 1500, 0, hy); g.addColorStop(0, '#6FB2E8'); g.addColorStop(1, '#E6F3D8');
    c.fillStyle = g; c.fillRect(-700, -1500, W + 1400, H + 3000);
    // distant forest wall (layered silhouettes)
    for (let L = 0; L < 3; L++){ const z = -90 + L*12, col = ['#5E8A6A', '#4E7A52', '#3E6A42'][L]; for (let k = -14; k <= 14; k++){ bb(c, [k*9 + L*4, 0, z], c=>{ c.fillStyle = col; c.beginPath(); c.moveTo(-500, 0); c.lineTo(-500, -900 - (k*37 % 5)*90); c.quadraticCurveTo(0, -1500 - (k*13 % 4)*120, 500, -900); c.lineTo(500, 0); c.closePath(); c.fill(); }, {minPx:.02}); } }
    for (let L = 0; L < 2; L++) for (let k = -14; k <= 14; k++){ const z = 90 - L*12; bb(c, [k*9 + L*4, 0, z], c=>{ c.fillStyle = ['#5E8A6A', '#4E7A52'][L]; c.beginPath(); c.moveTo(-500, 0); c.lineTo(-500, -900); c.quadraticCurveTo(0, -1500, 500, -900); c.lineTo(500, 0); c.closePath(); c.fill(); }, {minPx:.02}); }
    for (const s of [-1, 1]) for (let k = -14; k <= 14; k++) bb(c, [s*85, 0, k*9], c=>{ c.fillStyle = '#4E7A52'; c.beginPath(); c.moveTo(-500, 0); c.lineTo(-500, -900); c.quadraticCurveTo(0, -1500, 500, -900); c.lineTo(500, 0); c.closePath(); c.fill(); }, {minPx:.02});
    // ground
    poly3(c, [[-200, 0, -200], [200, 0, -200], [200, 0, 200], [-200, 0, 200]], '#6B7E3A');
    pool(c, [0, .01, -1], 9, 'rgba(255,240,170,.35)');
    for (let i = 0; i < 160; i++){ const x = ((i*7.31) % 40) - 20, z = ((i*4.77) % 36) - 22; if (Math.abs(z - 6) < 2) continue; const q = proj([x, .01, z]); if (!q || q.s < 4) continue; c.fillStyle = ['#8A6A2E', '#A6782E', '#5E7A30', '#C98A3A'][i%4]; c.beginPath(); c.ellipse(q.x, q.y, .25*q.s, .1*q.s, (i%5)*.6, 0, TAU); c.fill(); }
    // dirt track along x (with wheel ruts) + grass tufts
    poly3(c, [[-200, .015, 4.4], [200, .015, 4.4], [200, .015, 7.6], [-200, .015, 7.6]], '#A98A5E');
    for (const z of [5.2, 6.8]) line3(c, [-150, .02, z], [150, .02, z], .3, '#8E7048');
    for (let i = 0; i < 60; i++){ const x = -30 + i, z = 6 + Math.sin(i*1.7)*.2; qBB([x, 0, z], c=>{ c.strokeStyle = '#5E7A30'; c.lineWidth = 5; c.lineCap = 'round'; for (let k = -2; k <= 2; k++){ c.beginPath(); c.moveTo(k*5, 0); c.lineTo(k*9, -22 - (k*k)%3*5); c.stroke(); } }); }
    // the "PRIVÉ" sign + fence along the track (forest side z < 4.4)
    for (let x = -26; x <= 26; x += 2.5) qFn([x, .6, 4.1], c=>{ line3(c, [x, 0, 4.1], [x, 1.1, 4.1], .1, '#6B4A2E'); line3(c, [x, .9, 4.1], [x + 2.5, .9, 4.1], .05, '#555'); line3(c, [x, .5, 4.1], [x + 2.5, .5, 4.1], .05, '#555'); });
    qFn([3.6, 1.2, 4.0], c=>{ line3(c, [3.6, 0, 4.0], [3.6, 1.9, 4.0], .12, '#6B4A2E'); onPlane(c, [2.9, 2.2, 4.06], [1.4, 0, 0], [0, -.65, 0], 280, 130, c=>{ c.fillStyle = '#F4F1E8'; c.fillRect(0, 0, 280, 130); c.strokeStyle = '#C0392B'; c.lineWidth = 10; c.strokeRect(5, 5, 270, 120); c.font = '900 58px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#C0392B'; c.fillText('PRIVÉ', 140, 50); c.font = '900 26px Anton'; c.fillStyle = '#111'; c.fillText('VERBODEN TOEGANG', 140, 100); }); });
    // trees, ferns, bushes
    for (const T of FOR_TREES){ if (V3.len(V3.sub(T.p, CAM.p)) > 70 || depth(T.p) < 3.5) continue; qBB(T.p, c=>{ c.rotate(T.lean); T.pine ? drawPine(c, T.seed, T.s) : drawTree(c, T.seed, T.s*1.25, {leaf:T.seed%3 ? '#4E9A3A' : '#6AA83E'}); }); }
    for (const F of FOR_FERNS) if (depth(F.p) > 2.6) qBB(F.p, c=>F.bush ? drawBush(c, F.seed, F.s*1.3, F.seed%2 ? '#3F8A3A' : '#5A9A3A') : drawFern(c, F.seed, F.s*1.4, t));
    // garbage bags
    for (const b of (st.bags || [])) qBB(b.p, c=>{ c.rotate(b.rot || 0); drawBag(c, b.col || '#1E1E1E', true, b.s || 1.1); if (b.open){ c.fillStyle = '#F4F1E8'; c.strokeStyle = '#555'; c.lineWidth = 2; for (let k = 0; k < 4; k++){ c.save(); c.translate(-30 + k*22, -110 - k*10 - b.open*40); c.rotate(-.3 + k*.25); c.fillRect(-16, -12, 32, 24); c.strokeRect(-16, -12, 32, 24); c.restore(); } } }, b.zb || 0);
    if (st.objs) st.objs(c);
    qflush(c);
    // sun shafts through the canopy
    for (let k = 0; k < 5; k++){ const x = -8 + k*4 + Math.sin(t*.3 + k)*.4; shaft(c, [x - .6, 18, -14], [x + .6, 18, -14], [x + 3.6, 0, 2], [x + 1.4, 0, 2], 'rgba(255,245,200,.22)'); }
    // falling leaves
    for (const L of LEAVES){ const y = 6 - ((t*L.sp + L.ph) % 6); const x = L.x + Math.sin(t*1.5 + L.ph)*.6; const q = proj([x, y, L.z]); if (!q || q.s < 8) continue; c.save(); c.translate(q.x, q.y); c.rotate(t*2 + L.ph); c.scale(q.s/100, q.s/100*Math.cos(t*3 + L.ph)); c.fillStyle = L.col; c.strokeStyle = '#3A2410'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 10, 5, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    for (const B of FBIRDS){ const x = ((B.x0 + B.v*t + 40) % 80) - 40; bb(c, [x, B.y + Math.sin(t*2 + B.ph)*.4, B.z], c=>{ c.scale(.25, .25); drawBird(c, t, B.ph); }, {minPx:.05}); }
  });
}
