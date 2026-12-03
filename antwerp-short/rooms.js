'use strict';
// ============================================================
//  Interiors: lobby, office, vault antechamber (+ the round door),
//  vault interior (safe-deposit boxes), prison cell.
// ============================================================
const RR = mulberry32(1503);

// ---------- generic room shell ----------
// walls: {floor, ceil, back, front, left, right} colours; each wall gets a vertical light gradient
function roomShell(c, B, o){
  const [x0, x1, y0, y1, z0, z1] = B;
  const f = (pts, col, a3, b3, k1 = .1, k2 = -.12)=>{ if (!col) return; polyG(c, pts, a3, b3, [[0, shade(col, k1)], [1, shade(col, k2)]], 'rgba(0,0,0,.35)', 1.5); };
  f([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]], o.ceil, [0,y1,z0], [0,y1,z1], .05, -.2);
  f([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]], o.back, [0,y1,z0], [0,y0,z0], .12, -.1);
  f([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]], o.front, [0,y1,z1], [0,y0,z1], .1, -.1);
  f([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]], o.left, [x0,y1,(z0+z1)/2], [x0,y0,(z0+z1)/2], .1, -.14);
  f([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]], o.right, [x1,y1,(z0+z1)/2], [x1,y0,(z0+z1)/2], .1, -.14);
  f([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]], o.floor, [0,y0,z0], [0,y0,z1], .06, -.1);
}
function gridFloor(c, x0, x1, z0, z1, y, step, col, w = .02){ for (let x = Math.ceil(x0/step)*step; x <= x1; x += step) line3(c, [x, y, z0], [x, y, z1], w, col); for (let z = Math.ceil(z0/step)*step; z <= z1; z += step) line3(c, [x0, y, z], [x1, y, z], w, col); }
function checker(c, x0, x1, z0, z1, y, step, cA, cB){ for (let x = x0; x < x1 - 1e-6; x += step) for (let z = z0; z < z1 - 1e-6; z += step){ const k = (Math.round((x-x0)/step) + Math.round((z-z0)/step)) % 2; poly3(c, [[x, y, z], [x+step, y, z], [x+step, y, z+step], [x, y, z+step]], k ? cA : cB); } }
function wallTiles(c, axis, at, a0, a1, y0, y1, step, col){ // grid lines on a wall (axis 'x' = wall at x=at, running along z)
  for (let a = Math.ceil(a0/step)*step; a <= a1; a += step) line3(c, axis === 'x' ? [at, y0, a] : [a, y0, at], axis === 'x' ? [at, y1, a] : [a, y1, at], .012, col);
  for (let y = y0; y <= y1 + 1e-6; y += step) line3(c, axis === 'x' ? [at, y, a0] : [a0, y, at], axis === 'x' ? [at, y, a1] : [a1, y, at], .012, col);
}
// circle polygon in the plane z = const (facing +z)
function circZ(cx, cy, z, r, n = 40){ const P = []; for (let i = 0; i < n; i++){ const a = i/n*TAU; P.push([cx + Math.cos(a)*r, cy + Math.sin(a)*r, z]); } return P; }
function ceilLight(c, p, len, on = 1){ box3(c, p, [.5, .08, len], ['#D9DEE2', '#C9CED3', '#C9CED3'], {y0:-.08, lw:.03}); if (on){ poly3(c, [[p[0]-.2, p[1]-.081, p[2]-len/2+.05], [p[0]+.2, p[1]-.081, p[2]-len/2+.05], [p[0]+.2, p[1]-.081, p[2]+len/2-.05], [p[0]-.2, p[1]-.081, p[2]+len/2-.05]], '#FFFDF0'); const q = proj([p[0], p[1]-.1, p[2]]); if (q) glow(c, q.x, q.y, q.s*1.6, `rgba(255,250,225,${.45*on})`); } }
function steelDoor(c, x, z0, z1, h, exit = false){ // door on a side wall at x (between z0..z1)
  const s = Math.sign(-x) * .02;
  poly3(c, [[x+s, 0, z0], [x+s, 0, z1], [x+s, h, z1], [x+s, h, z0]], '#7D8A94', '#111', 2);
  poly3(c, [[x+s*1.5, 1.4, z0+.25], [x+s*1.5, 1.4, z0+.6], [x+s*1.5, 1.9, z0+.6], [x+s*1.5, 1.9, z0+.25]], '#9FC6DE', '#111', 1.5);
  line3(c, [x+s*3, 1.05, z1-.25], [x+s*3, 1.05, z1-.5], .05, '#C9CED3');
  if (exit){ const p = [x+s*1.2, h+.3, (z0+z1)/2]; box3(c, [p[0], p[1], p[2]], [.06, .26, .7], ['#1E8E3E','#2ECC71','#1E8E3E'], {lw:.02}); onPlane(c, [x+s*4, h+.43, x > 0 ? z0+.12 : z1-.12], [0, 0, x > 0 ? (z1-z0)-.24 : -(z1-z0)+.24], [0, -.26, 0], 300, 60, c=>{ c.font = '900 40px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('EXIT', 150, 32); }); }
}
function sign3(c, o, u, v, w, h, fn){ onPlane(c, o, u, v, w, h, fn); }
function warnTri(c){ c.fillStyle = '#F4C430'; c.strokeStyle = '#111'; c.lineWidth = 10; c.beginPath(); c.moveTo(100, 10); c.lineTo(190, 180); c.lineTo(10, 180); c.closePath(); c.fill(); c.stroke(); c.font = '900 110px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#111'; c.fillText('!', 100, 118); }

// ============================================================
//  VAULT ANTECHAMBER  (back wall z = -6, round door centred at x=0, y=2.0)
// ============================================================
const VD = {cx:0, cy:2.0, r:1.75, zw:-6, zf:-5.55};
const HEAT_S = [-5.9, 2.75, -3.4], RADAR_S = [0, 4.12, -2.2], MAG_A = [-2.15, 2.55, -5.78], CCTV = [5.7, 3.85, -5.6], SEIS = [0, .02, -4.6];
function vaultDoor(c, st){
  const {cx, cy, r, zw} = VD; const open = st.doorOpen || 0, t = st.t;
  const hinge = [cx + r + .12, 0, zw + .3];
  const T = p=>{ const a = -open*1.75; const dx = p[0] - hinge[0], dz = p[2] - hinge[2]; return [hinge[0] + dx*Math.cos(a) - dz*Math.sin(a), p[1], hinge[2] + dx*Math.sin(a) + dz*Math.cos(a)]; };
  const zf = VD.zf, zb = zw + .02;
  const front = circZ(cx, cy, zf, r - .06, 48).map(T), back = circZ(cx, cy, zb, r - .06, 48).map(T);
  // rim (thick steel cylinder) — draw visible side quads
  const n = front.length; const sides = [];
  for (let i = 0; i < n; i++){ const j = (i+1)%n; const P = [front[i], front[j], back[j], back[i]]; const z = (toCam(P[0])[2] + toCam(P[2])[2])/2; sides.push({P, z, lit:Math.cos(i/n*TAU - 2.2)}); }
  sides.sort((a,b)=>b.z-a.z); for (const s of sides) poly3(c, s.P, shade('#9AA4AC', s.lit*.18), 'rgba(0,0,0,.3)', 1);
  // bolts on the rim edge (visible when open)
  if (open > .05) for (let k = 0; k < 10; k++){ const a = k/10*TAU; const p = T([cx + Math.cos(a)*(r-.06), cy + Math.sin(a)*(r-.06), (zf+zb)/2]); const q = proj(p); if (q){ c.fillStyle = '#C9CED3'; c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, .1*q.s, 0, TAU); c.fill(); c.stroke(); } }
  // front face
  const A = proj(T([cx, cy + r*.8, zf])), B = proj(T([cx, cy - r*.8, zf]));
  if (polyPath(c, front) && A && B){ const g = c.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, '#E9EDF0'); g.addColorStop(.45, '#AEB7BE'); g.addColorStop(.55, '#C7CED4'); g.addColorStop(1, '#848E96'); c.fillStyle = g; c.fill(); c.strokeStyle = '#111'; c.lineWidth = Math.max(2, .03*(A.s)); c.stroke(); }
  // brushed rings + gold trim
  for (const [rr, col, w] of [[r*.86, '#E8B931', .07], [r*.78, 'rgba(0,0,0,.25)', .02], [r*.5, 'rgba(0,0,0,.2)', .02]]){ const P = circZ(cx, cy, zf - .01, rr, 48).map(T); for (let i = 0; i < P.length; i++) line3(c, P[i], P[(i+1)%P.length], w, col); }
  // bolt heads around the face
  for (let k = 0; k < 16; k++){ const a = k/16*TAU; const q = proj(T([cx + Math.cos(a)*r*.93, cy + Math.sin(a)*r*.93, zf - .02])); if (q){ c.fillStyle = '#D9DEE2'; c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, .07*q.s, 0, TAU); c.fill(); c.stroke(); } }
  // gauges (top) like a submarine hatch
  for (let k = -1; k <= 1; k++){ const gp = T([cx + k*.42, cy + r*.62, zf - .03]); const q = proj(gp); if (!q) continue; const rr = .15*q.s; c.fillStyle = '#F4F1E8'; c.strokeStyle = '#3A2A00'; c.lineWidth = Math.max(2, rr*.18); c.beginPath(); c.arc(q.x, q.y, rr, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#C0392B'; c.lineWidth = Math.max(1.5, rr*.12); const a = -2.2 + Math.sin(t*2 + k)*.3 + (st.needle||0); c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(a)*rr*.8, q.y + Math.sin(a)*rr*.8); c.stroke(); }
  // hinges
  for (const hy of [cy + .9, cy - .9]) box3(c, T([cx + r + .02, hy, zf + .1]), [.3, .38, .5], ['#6E7880', '#5E6870', '#7E8890'], {y0:-.19, lw:.03});
  // handle wheel: hub + spokes + ring, sticking out
  const zh = zf - .28, rot = (st.wheel || 0) + .3;
  const hub = T([cx + .35, cy - .05, zh]);
  const ring = circZ(cx + .35, cy - .05, zh, .55, 36).map(T);
  for (let k = 0; k < 4; k++){ const a = rot + k*Math.PI/2; line3(c, hub, T([cx + .35 + Math.cos(a)*.55, cy - .05 + Math.sin(a)*.55, zh]), .07, '#2B2F33'); line3(c, T([cx + .35, cy - .05, zf]), hub, .12, '#3A3F44'); }
  for (let i = 0; i < ring.length; i++) line3(c, ring[i], ring[(i+1)%ring.length], .085, '#2B2F33');
  for (let i = 0; i < ring.length; i++) line3(c, ring[i], ring[(i+1)%ring.length], .04, '#6E7880');
  const hq = proj(hub); if (hq){ c.fillStyle = '#C99A1A'; c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.arc(hq.x, hq.y, .12*hq.s, 0, TAU); c.fill(); c.stroke(); }
  // combination dial (left) with numbers
  const dc = T([cx - .78, cy + .2, zf - .05]);
  onPlane(c, T([cx - .78 - .3, cy + .2 + .3, zf - .06]), V3.sub(T([cx - .78 + .3, cy + .5, zf - .06]), T([cx - 1.08, cy + .5, zf - .06])), [0, -.6, 0], 200, 200, c=>{
    c.translate(100, 100); c.fillStyle = '#1E2226'; c.beginPath(); c.arc(0, 0, 98, 0, TAU); c.fill(); c.fillStyle = '#E9E2CF'; c.beginPath(); c.arc(0, 0, 86, 0, TAU); c.fill();
    c.rotate(st.dial || 0); c.strokeStyle = '#111'; for (let k = 0; k < 50; k++){ c.lineWidth = k%5 ? 2 : 5; c.beginPath(); c.moveTo(0, -84); c.lineTo(0, k%5 ? -74 : -66); c.stroke(); c.rotate(TAU/50); }
    c.fillStyle = '#C99A1A'; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = '#7A5A00'; c.fillRect(-6, -30, 12, 60); });
  const dq = proj(dc); if (dq){ c.fillStyle = '#E8231B'; c.beginPath(); c.moveTo(dq.x, dq.y - .36*dq.s); c.lineTo(dq.x - .05*dq.s, dq.y - .44*dq.s); c.lineTo(dq.x + .05*dq.s, dq.y - .44*dq.s); c.fill(); }
  // keyhole plate
  const kp = T([cx - .78, cy - .55, zf - .03]); const kq = proj(kp); if (kq){ c.fillStyle = '#C99A1A'; c.strokeStyle = '#111'; c.lineWidth = 2; rrect(c, kq.x - .1*kq.s, kq.y - .16*kq.s, .2*kq.s, .32*kq.s, .04*kq.s); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(kq.x, kq.y - .04*kq.s, .035*kq.s, 0, TAU); c.fill(); c.fillRect(kq.x - .015*kq.s, kq.y - .04*kq.s, .03*kq.s, .1*kq.s); }
  // maker plate
  onPlane(c, T([cx - .55, cy - .95, zf - .02]), V3.sub(T([cx + .55, cy - .95, zf - .02]), T([cx - .55, cy - .95, zf - .02])), [0, -.22, 0], 400, 80, c=>{ c.fillStyle = '#C99A1A'; c.fillRect(0, 0, 400, 80); c.strokeStyle = '#4A3000'; c.lineWidth = 6; c.strokeRect(3, 3, 394, 74); c.font = '900 44px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4A3000'; c.fillText('VAULT  · LEVEL -2', 200, 42); });
}
function drawAnteWorld(c, st){
  const t = st.t, night = !!st.night, fx = st.fx || {};
  withRoll(c, c=>{
    c.fillStyle = '#20262B'; c.fillRect(-700, -1500, W+1400, H+3000);
    const X0 = -6, X1 = 6, Y1 = 4.2, Z0 = -6, Z1 = 9;
    // if the door is open we see the vault interior through the hole
    if ((st.doorOpen || 0) > .02){ drawVaultInside(c, Object.assign({}, st.inside || {}, {t, inner:true})); }
    // back wall with a round hole (even-odd)
    const wall = [[X0, 0, Z0+.001], [X1, 0, Z0+.001], [X1, Y1, Z0+.001], [X0, Y1, Z0+.001]];
    const hole = circZ(VD.cx, VD.cy, Z0+.001, VD.r + .38, 48);
    if (polyPath(c, wall)){ const q = clipNear(hole.map(toCam)); if (q.length > 2){ c.moveTo(projC(q[0]).x, projC(q[0]).y); for (let i = q.length-1; i > 0; i--){ const p = projC(q[i]); c.lineTo(p.x, p.y); } c.closePath(); }
      const A = proj([0, Y1, Z0]), B = proj([0, 0, Z0]); if (A && B){ const g = c.createLinearGradient(A.x, A.y, B.x, B.y); g.addColorStop(0, '#D3DADE'); g.addColorStop(.655, '#C3CCD1'); g.addColorStop(.665, '#5E8FA8'); g.addColorStop(.675, '#E4EBEE'); g.addColorStop(1, '#D2DADE'); c.fillStyle = g; } c.fill('evenodd'); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5; c.stroke(); }
    roomShell(c, [X0, X1, 0, Y1, Z0, Z1], {floor:'#8E979D', ceil:'#E3E7EA', left:'#D3DADE', right:'#D3DADE', front:'#C9D0D4'});
    // tiles on the lower walls + back wall
    wallTiles(c, 'x', X0+.01, Z0, Z1, 0, 1.4, .35, 'rgba(90,110,120,.35)'); wallTiles(c, 'x', X1-.01, Z0, Z1, 0, 1.4, .35, 'rgba(90,110,120,.35)');
    for (const x of [X0+.01, X1-.01]) line3(c, [x, 1.42, Z0], [x, 1.42, Z1], .05, '#5E8FA8');
    for (let x = X0; x <= X1 + 1e-6; x += .35){ if (Math.abs(x) < VD.r + .45) continue; line3(c, [x, 0, Z0+.01], [x, 1.4, Z0+.01], .012, 'rgba(90,110,120,.35)'); }
    for (let y = .35; y < 1.4; y += .35){ line3(c, [X0, y, Z0+.01], [-VD.r-.42, y, Z0+.01], .012, 'rgba(90,110,120,.35)'); line3(c, [VD.r+.42, y, Z0+.01], [X1, y, Z0+.01], .012, 'rgba(90,110,120,.35)'); }
    // cable trays + conduits along both walls, upper
    for (const x of [X0+.12, X1-.12]){ line3(c, [x, 3.05, Z0], [x, 3.05, Z1], .05, '#5E6870'); line3(c, [x, 3.2, Z0], [x, 3.2, Z1], .05, '#5E6870'); for (let z = Z0 + .5; z < Z1; z += 1.2) line3(c, [x, 3.05, z], [x, 3.2, z], .03, '#5E6870'); }
    for (const z of [Z0+.06]) for (const [x, col] of [[-5.6, '#E8B931'], [-5.45, '#7E8890'], [5.5, '#2E86C1']]) line3(c, [x, 0, z], [x, Y1, z], .07, col);
    gridFloor(c, X0, X1, Z0, Z1, .004, 1.0, 'rgba(40,50,60,.28)', .015);
    // floor reflections of the ceiling lights
    for (const z of [-3.5, .5, 4.5]) pool(c, [0, .006, z], 2.6, night ? 'rgba(0,0,0,0)' : 'rgba(255,255,255,.35)');
    // frame ring around the door (steel collar on the wall)
    const outer = circZ(VD.cx, VD.cy, Z0 + .05, VD.r + .38, 48), inner = circZ(VD.cx, VD.cy, Z0 + .05, VD.r + .02, 48);
    if (polyPath(c, outer)){ const q = clipNear(inner.map(toCam)); if (q.length > 2){ c.moveTo(projC(q[0]).x, projC(q[0]).y); for (let i = q.length-1; i > 0; i--){ const p = projC(q[i]); c.lineTo(p.x, p.y); } c.closePath(); } c.fillStyle = '#7E8890'; c.fill('evenodd'); c.strokeStyle = '#111'; c.lineWidth = 2; c.stroke(); }
    for (let k = 0; k < 24; k++){ const a = k/24*TAU; const q = proj([VD.cx + Math.cos(a)*(VD.r+.2), VD.cy + Math.sin(a)*(VD.r+.2), Z0 + .04]); if (q){ c.fillStyle = '#B9C1C7'; c.beginPath(); c.arc(q.x, q.y, .05*q.s, 0, TAU); c.fill(); } }
    if ((st.doorOpen||0) <= .02){ const hq = circZ(VD.cx, VD.cy, Z0 + .02, VD.r + .02, 48); poly3(c, hq, '#14181B'); }
    // hazard stripes on the floor in front of the door
    for (let k = -10; k < 10; k++){ const x = k*.3; poly3(c, [[x, .008, -4.35], [x+.15, .008, -4.35], [x+.3, .008, -4.6], [x+.15, .008, -4.6]], '#F4C430'); }
    poly3(c, [[-3, .007, -4.6], [3, .007, -4.6], [3, .007, -4.35], [-3, .007, -4.35]], 'rgba(20,20,20,.0)', '#111', 1);
    // ceiling: lights + pipes
    for (const z of [-3.5, .5, 4.5]) ceilLight(c, [0, Y1, z], 2.4, night ? 0 : 1);
    for (const [y, col, r] of [[3.75, '#C0392B', .09], [3.95, '#7E8890', .07], [3.6, '#2E86C1', .06]]){ line3(c, [X0+.25, y, Z0], [X0+.25, y, Z1], r*2, '#111'); line3(c, [X0+.25, y, Z0], [X0+.25, y, Z1], r*1.6, col); }
    // signs on the back wall
    sign3(c, [-3.6, 3.3, Z0+.03], [1.0, 0, 0], [0, -.9, 0], 200, 190, warnTri);
    sign3(c, [2.6, 3.45, Z0+.03], [1.9, 0, 0], [0, -.7, 0], 380, 140, c=>{ c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 380, 140); c.fillStyle = '#C0392B'; c.fillRect(0, 0, 380, 44); c.strokeStyle = '#111'; c.lineWidth = 6; c.strokeRect(3, 3, 374, 134); c.font = '900 34px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('VERBODEN TOEGANG', 190, 24); c.fillStyle = '#111'; c.font = '900 30px Anton'; c.fillText('AUTHORISED', 190, 70); c.fillText('PERSONNEL ONLY', 190, 108); });
    // alarm bell
    const ab = proj([-2.7, 3.7, Z0+.1]); if (ab){ c.fillStyle = '#C0392B'; c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.arc(ab.x, ab.y, .2*ab.s, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#F4F1E8'; c.beginPath(); c.arc(ab.x, ab.y, .06*ab.s, 0, TAU); c.fill(); }
    // keypad panel left of the door
    box3(c, [-2.75, 1.2, Z0+.06], [.35, .5, .08], ['#3A3F44', '#2B2F33', '#2B2F33'], {lw:.02});
    onPlane(c, [-2.9, 1.66, Z0+.11], [.3, 0, 0], [0, -.4, 0], 120, 160, c=>{ c.fillStyle = '#9BE7A0'; c.fillRect(10, 8, 100, 26); for (let i = 0; i < 9; i++){ c.fillStyle = '#D9DEE2'; c.fillRect(14 + (i%3)*34, 44 + Math.floor(i/3)*36, 26, 26); } c.fillStyle = (Math.floor(t*2)%2) ? '#E8231B' : '#5A1010'; c.beginPath(); c.arc(100, 150, 8, 0, TAU); c.fill(); });
    // right wall: exit door to the stairs + guard desk + clock
    steelDoor(c, X1 - .01, 4.0, 5.3, 2.3, true);
    sign3(c, [X1-.02, 3.2, 1.6], [0, 0, -.7], [0, -.7, 0], 200, 200, c=>{ c.fillStyle = '#F4F1E8'; c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.arc(100, 100, 90, 0, TAU); c.fill(); c.stroke(); c.lineCap = 'round'; c.lineWidth = 10; const hh = st.clockH ?? 2.2, mm = st.clockM ?? (t*.3); c.beginPath(); c.moveTo(100, 100); c.lineTo(100 + Math.sin(hh)*45, 100 - Math.cos(hh)*45); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(100, 100); c.lineTo(100 + Math.sin(mm)*70, 100 - Math.cos(mm)*70); c.stroke(); });
    // left wall: poster + fire extinguisher
    sign3(c, [X0+.02, 2.6, 2.6], [0, 0, 1.0], [0, -1.2, 0], 200, 240, c=>{ c.fillStyle = '#1F3B5C'; c.fillRect(0, 0, 200, 240); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, 192, 232); drawDiamond(c, 50, 0, '#BFEFFF'); c.save(); c.translate(100, 110); drawDiamond(c, 50, t); c.restore(); c.font = '900 34px Anton'; c.textAlign = 'center'; c.fillStyle = '#F4D35E'; c.fillText('A.D.C.', 100, 210); });
    // queued props
    qCyl([X0+.35, 0, 5.6], .16, .7, ['#C0392B', '#8E1B1B', '#8E1B1B'], {n:12});
    for (let k = 0; k < 6; k++){ const z = -3.2 + k*.62; qFn([X0+.3, 1, z], c=>{ box3(c, [X0+.3, 0, z], [.6, 2.1, .6], ['#5D7FA3', '#4A6A8E', '#56789C'], {lw:.025}); for (const y of [1.75, 1.6]) line3(c, [X0+.61, y, z-.2], [X0+.61, y, z+.2], .02, '#2B3F55'); line3(c, [X0+.61, 1.1, z+.2], [X0+.61, .9, z+.2], .03, '#C9CED3'); }); }
    qBox([X0+.45, 0, 1.1], [.5, .45, 1.6], ['#7A5236', '#6B4426', '#7A4E2E'], {lw:.025});
    qFn([2.9, .5, 2.6], c=>{ box3(c, [2.9, .75, 2.6], [.9, .05, .55], ['#C9CED3', '#9AA4AC', '#9AA4AC'], {lw:.02}); box3(c, [2.9, .2, 2.6], [.9, .05, .55], ['#C9CED3', '#9AA4AC', '#9AA4AC'], {lw:.02}); for (const [dx, dz] of [[-.42, -.25], [.42, -.25], [-.42, .25], [.42, .25]]) line3(c, [2.9+dx, .05, 2.6+dz], [2.9+dx, .8, 2.6+dz], .03, '#5E6870'); box3(c, [2.7, .8, 2.6], [.35, .22, .3], ['#C0392B', '#A93226', '#A93226'], {lw:.02}); box3(c, [3.1, .8, 2.55], [.25, .12, .2], ['#F4C430', '#D4A010', '#D4A010'], {lw:.02}); box3(c, [3.0, .25, 2.6], [.5, .25, .35], ['#2E86C1', '#21618C', '#21618C'], {lw:.02}); });
    qCyl([3.9, 0, 6.6], .25, .65, ['#5E6870', '#3A3F44', '#3A3F44'], {n:12});
    qFn([-5.9, 3.85, 5.5], c=>{ line3(c, [-5.98, 4.05, 5.5], [-5.8, 3.85, 5.5], .05, '#3A3F44'); box3(c, [-5.6, 3.85, 5.5], [.4, .16, .2], ['#F4F4F4', '#D9DEE2', '#D9DEE2'], {y0:-.08, yaw:-2.4, lw:.02}); });
    qFn([X1-.05, 1.2, -2.6], c=>{ box3(c, [X1-.1, .9, -2.6], [.2, .8, .7], ['#C0392B', '#A93226', '#A93226'], {lw:.02}); onPlane(c, [X1-.21, 1.62, -2.3], [0, 0, -.6], [0, -.6, 0], 120, 120, c=>{ c.strokeStyle = '#FFF'; c.lineWidth = 10; c.beginPath(); c.arc(60, 60, 34, 0, TAU); c.stroke(); c.beginPath(); c.arc(60, 60, 14, 0, TAU); c.stroke(); }); });
    qBox([4.7, 0, 0], [1.4, .8, 2.4], ['#6E5A46', '#5A4836', '#7A6650'], {lw:.03});
    qFn([4.7, 1.0, 0], c=>{ box3(c, [4.9, .8, -.4], [.3, .45, .55], ['#2B2F33', '#1E2226', '#1E2226'], {lw:.02}); onPlane(c, [4.73, 1.2, -.62], [0, 0, .44], [0, -.34, 0], 160, 120, c=>{ c.fillStyle = '#20302A'; c.fillRect(0, 0, 160, 120); c.strokeStyle = '#7CFC9A'; c.lineWidth = 4; c.beginPath(); c.arc(80, 60, 34, 0, TAU); c.stroke(); c.fillStyle = '#E8231B'; c.beginPath(); c.arc(140, 16, 7, 0, TAU); c.fill(); }); });
    // sensors (always visible)
    qFn(HEAT_S, c=>{ box3(c, [HEAT_S[0]+.08, HEAT_S[1]-.14, HEAT_S[2]], [.16, .28, .26], ['#F4F4F4', '#E2E6E9', '#E2E6E9'], {lw:.02}); const q = proj([HEAT_S[0]+.17, HEAT_S[1]-.05, HEAT_S[2]]); if (q){ const on = fx.heatOff ? 0 : 1; c.fillStyle = on ? (Math.floor(t*3)%2 ? '#FF2A2A' : '#7A0E0E') : '#333'; c.beginPath(); c.arc(q.x, q.y, Math.max(2, .03*q.s), 0, TAU); c.fill(); } });
    qFn(RADAR_S, c=>{ box3(c, [RADAR_S[0], RADAR_S[1]-.18, RADAR_S[2]], [.4, .18, .4], ['#E9ECEE', '#C9CED3', '#C9CED3'], {lw:.02}); cyl3(c, [RADAR_S[0], RADAR_S[1]-.32, RADAR_S[2]], .12, .14, ['#3A3F44', '#2B2F33', '#2B2F33'], {n:12}); });
    if (st.plate) qFn(V3.add(MAG_A, [0, 0, .2]), c=>{ const k = st.plate; const p = V3.add(MAG_A, [-.05, -.12, .12 + (1 - k)*.8]); box3(c, p, [.42, .3, .03], ['#C9CED3', '#AEB7BE', '#E2E6E9'], {lw:.015}); }, -.2);
    qFn(MAG_A, c=>{ box3(c, MAG_A, [.18, .1, .1], ['#2B2F33', '#3A3F44', '#3A3F44'], {lw:.02}); box3(c, [MAG_A[0]-.16, MAG_A[1]-.12, MAG_A[2]+.2], [.12, .1, .1], ['#2B2F33', '#3A3F44', '#3A3F44'], {lw:.02, zb:-1}); });
    qFn(CCTV, c=>{ line3(c, [CCTV[0]+.25, CCTV[1]+.25, CCTV[2]], CCTV, .05, '#3A3F44'); box3(c, CCTV, [.4, .16, .2], ['#F4F4F4', '#D9DEE2', '#D9DEE2'], {y0:-.08, yaw:.7, lw:.02}); const q = proj(V3.add(CCTV, [-.2, 0, .15])); if (q){ c.fillStyle = '#E8231B'; c.beginPath(); c.arc(q.x, q.y, Math.max(2, .025*q.s), 0, TAU); c.fill(); } });
    qBox([SEIS[0], 0, SEIS[2]], [.5, .03, .5], ['#4A5056', '#3A3F44', '#3A3F44'], {lw:.02});
    // hidden camera above the door (once planted)
    if (st.spycam){ qFn([.3, VD.cy + VD.r + .55, Z0 + .12], c=>{ box3(c, [.3, VD.cy + VD.r + .5, Z0 + .1], [.1, .07, .09], ['#1E2226', '#2B2F33', '#2B2F33'], {lw:.012}); const q = proj([.3, VD.cy + VD.r + .535, Z0 + .16]); if (q){ c.fillStyle = '#5DADE2'; c.beginPath(); c.arc(q.x, q.y, Math.max(1.5, .02*q.s), 0, TAU); c.fill(); if (st.spycam > 1 && Math.floor(t*3)%2){ c.fillStyle = '#E8231B'; c.beginPath(); c.arc(q.x + .05*q.s, q.y - .03*q.s, Math.max(1.5, .012*q.s), 0, TAU); c.fill(); } } }); }
    // the door itself (queued so characters in front draw on top)
    qFn([VD.cx, VD.cy, VD.zf - (st.doorOpen ? 1.2 : 0)], c=>vaultDoor(c, st), .4);
    if (st.objs) st.objs(c);
    qflush(c);
    // ---- security layer FX ----
    if (fx.heat){ cone(c, [HEAT_S[0]+.2, HEAT_S[1]-.2, HEAT_S[2]], [-1.5, 0, -4.2], 2.6, `rgba(255,40,40,${.38*fx.heat})`); }
    if (fx.radar){ const q = proj(RADAR_S); if (q){ for (let k = 0; k < 4; k++){ const ph = ((t*1.2 + k/4) % 1); const pts = []; for (let i = 0; i <= 24; i++){ const a = Math.PI*(i/24); pts.push([RADAR_S[0] + Math.cos(a)*ph*5, RADAR_S[1] - Math.sin(a)*ph*4, RADAR_S[2] + ph*1.2]); } c.globalAlpha = fx.radar*(1-ph)*.9; polyline3(c, pts, .05, '#39FF88'); c.globalAlpha = 1; } } }
    if (fx.mag){ for (let k = 0; k < 6; k++){ const pts = []; for (let i = 0; i <= 20; i++){ const s = i/20; const a = s*Math.PI; pts.push([MAG_A[0] - s*.3 + Math.sin(a)*(.2 + k*.09), MAG_A[1] - .06 + Math.sin(a)*(.15 + k*.07), MAG_A[2] + .1]); } c.globalAlpha = fx.mag*(.5 + .5*Math.sin(t*8 + k)); polyline3(c, pts, .025, '#4FC3FF'); c.globalAlpha = 1; } }
    if (fx.seis){ for (let k = 0; k < 3; k++){ const ph = (t*1.5 + k/3) % 1; const P = []; for (let i = 0; i < 28; i++){ const a = i/28*TAU; P.push([SEIS[0] + Math.cos(a)*ph*2.2, .03, SEIS[2] + Math.sin(a)*ph*2.2]); } c.globalAlpha = fx.seis*(1-ph); for (let i = 0; i < P.length; i++) line3(c, P[i], P[(i+1)%P.length], .04, '#FFB347'); c.globalAlpha = 1; } }
    if (fx.laser){ for (let k = 0; k < 6; k++){ const y = .35 + k*.42; c.globalAlpha = fx.laser; line3(c, [X0, y, -4.9 + (k%2)*.2], [X1, y + .3, -4.9 + (k%2)*.2], .02, '#FF1E1E'); c.globalAlpha = fx.laser*.35; line3(c, [X0, y, -4.9 + (k%2)*.2], [X1, y + .3, -4.9 + (k%2)*.2], .07, '#FF1E1E'); c.globalAlpha = 1; } }
    if (fx.cctv){ cone(c, V3.add(CCTV, [-.2, 0, .1]), [0, 0, -3], 3, `rgba(255,255,200,${.22*fx.cctv})`); }
    // night: darkness, flashlights, glowing bits
    if (night){
      c.fillStyle = 'rgba(8,14,36,.5)'; c.fillRect(-700, -1500, W+1400, H+3000);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const f of (st.torches || [])) cone(c, f.from, f.to, f.r || 1.1, 'rgba(255,236,170,.32)');
      for (const f of (st.torches || [])){ const q = proj([f.to[0], .02, f.to[2]]); if (q) glow(c, q.x, q.y, 1.4*q.s, 'rgba(255,230,160,.25)'); }
      const ex = proj([X1-.05, 2.6, 4.65]); if (ex) glow(c, ex.x, ex.y, 1.2*ex.s, 'rgba(46,204,113,.35)');
      if (!fx.heatOff){ const q = proj([HEAT_S[0]+.17, HEAT_S[1]-.05, HEAT_S[2]]); if (q) glow(c, q.x, q.y, .5*q.s, 'rgba(255,40,40,.5)'); }
      c.restore();
    }
  });
}

// ============================================================
//  VAULT INTERIOR  (x -5..5, z -15..-6.2, y 0..3.1)
// ============================================================
const VI = {x0:-5, x1:5, z0:-15, z1:-6.2, y1:3.1};
const BOXES = []; // safe-deposit boxes on back + side walls
(()=>{ const cw = .46, ch = .3; let id = 0;
  for (let i = 0; i < 21; i++) for (let j = 0; j < 9; j++) BOXES.push({wall:'b', a:VI.x0 + .2 + i*cw, y:.25 + j*ch, w:cw, h:ch, ord:RR(), id:id++});
  for (const s of [-1, 1]) for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) BOXES.push({wall:s < 0 ? 'l' : 'r', a:VI.z0 + .2 + i*cw, y:.25 + j*ch, w:cw, h:ch, ord:RR(), id:id++});
})();
const LOOT = Array.from({length:80}, ()=>({x:(RR()-.5)*8.4, z:-14.4 + RR()*7.6, k:Math.floor(RR()*5), s:.5 + RR()*.6, ph:RR()*6, w:RR()}));
function boxQuad(B, du = 0, dv = 0, dw = 0, dh = 0, off = .01){
  const a0 = B.a + du, a1 = B.a + B.w - dw, y0 = B.y + dv, y1 = B.y + B.h - dh;
  if (B.wall === 'b') return [[a0, y0, VI.z0 + off], [a1, y0, VI.z0 + off], [a1, y1, VI.z0 + off], [a0, y1, VI.z0 + off]];
  const x = B.wall === 'l' ? VI.x0 + off : VI.x1 - off; return [[x, y0, a0], [x, y0, a1], [x, y1, a1], [x, y1, a0]];
}
function drawBoxes(c, openK, night){
  for (const B of BOXES){
    const op = openK > 0 && B.ord < openK;
    poly3(c, boxQuad(B, .015, .015, .015, .015), op ? '#3A3F44' : (B.id % 7 === 0 ? '#C9CED3' : '#B3BCC3'), '#2B2F33', 1);
    if (!op){ const q = proj(V3.lerp(boxQuad(B)[0], boxQuad(B)[2], .5)); if (q && q.s > 40){ c.fillStyle = '#C99A1A'; c.beginPath(); c.arc(q.x - .1*q.s, q.y, .022*q.s, 0, TAU); c.arc(q.x + .1*q.s, q.y, .022*q.s, 0, TAU); c.fill(); c.fillStyle = '#5A6066'; c.fillRect(q.x - .05*q.s, q.y - .1*q.s, .1*q.s, .035*q.s); } }
    else { // door hanging open (swung ~110° around its left edge)
      const Q = boxQuad(B, .015, .015, .015, .015); const hingeA = Q[0], hingeB = Q[3]; const ang = 1.9;
      const n = B.wall === 'b' ? [0, 0, 1] : B.wall === 'l' ? [1, 0, 0] : [-1, 0, 0]; const along = V3.norm(V3.sub(Q[1], Q[0])); const w = B.w - .03;
      const dir = V3.add(V3.mul(along, Math.cos(ang)), V3.mul(n, Math.sin(ang)));
      poly3(c, [hingeA, V3.add(hingeA, V3.mul(dir, w)), V3.add(hingeB, V3.mul(dir, w)), hingeB], '#C9CED3', '#2B2F33', 1);
      const q = proj(V3.lerp(Q[0], Q[2], .5)); if (q && q.s > 30 && B.id % 3 === 0){ c.fillStyle = 'rgba(255,240,200,.6)'; c.fillRect(q.x - .12*q.s, q.y + .02*q.s, .24*q.s, .05*q.s); }
    }
  }
}
// brilliant-cut diamond mesh
function gemMesh(cen, R, spin, tilt = .25){
  const n = 8, V = []; const rot = p=>{ let [x, y, z] = p; const cs = Math.cos(spin), sn = Math.sin(spin); [x, z] = [x*cs + z*sn, -x*sn + z*cs]; const ct = Math.cos(tilt), st2 = Math.sin(tilt); [y, z] = [y*ct - z*st2, y*st2 + z*ct]; return [x + cen[0], y + cen[1], z + cen[2]]; };
  for (let i = 0; i < n; i++){ const a = i/n*TAU; V.push(rot([Math.cos(a)*R*.55, R*.42, Math.sin(a)*R*.55])); }
  for (let i = 0; i < n; i++){ const a = (i+.5)/n*TAU; V.push(rot([Math.cos(a)*R, R*.08, Math.sin(a)*R])); }
  V.push(rot([0, -R*1.05, 0]));
  const F = []; const cols = ['#E8FBFF', '#BFEFFF', '#9EDCF5', '#D6F6FF', '#7CC8EE', '#F4FDFF', '#A9E4FA', '#CFF3FF'];
  F.push([[...Array(n).keys()], '#F2FDFF']);
  for (let i = 0; i < n; i++){ const j = (i+1)%n; F.push([[i, j, n + i], cols[i%8]]); F.push([[j, n + j, n + i], cols[(i+3)%8]]); F.push([[n + i, n + j, 2*n], cols[(i+5)%8]]); }
  return {V, F};
}
function drawVaultInside(c, st){
  const t = st.t, night = !!st.night;
  const {x0, x1, z0, z1, y1} = VI;
  roomShell(c, [x0, x1, 0, y1, z0, z1], {floor:'#5E666D', ceil:'#C9CFD4', back:'#8E989F', left:'#8E989F', right:'#8E989F'});
  gridFloor(c, x0, x1, z0, z1, .004, .8, 'rgba(0,0,0,.22)', .012);
  drawBoxes(c, st.open || 0, night);
  for (const z of [-12.5, -8.5]) ceilLight(c, [0, y1, z], 3, night ? .25 : 1);
  if (!night) for (const z of [-12.5, -8.5]) pool(c, [0, .006, z], 2.4, 'rgba(255,255,255,.28)');
  if (st.inner) return;   // seen through the door: shell + boxes only
  // fill the floor: cabinets, chairs, trolley, ladder, papers
  qBox([-3.9, 0, -12.6], [1.2, 1.0, .7], ['#9AA4AC', '#7E8890', '#8E989F'], {lw:.03});
  qBox([3.9, 0, -12.6], [1.2, 1.0, .7], ['#9AA4AC', '#7E8890', '#8E989F'], {lw:.03});
  qFn([-3.9, 1.0, -12.3], c=>{ for (let k = 0; k < 3; k++){ const y = .12 + k*.3; poly3(c, [[-4.45, y, -12.24], [-3.35, y, -12.24], [-3.35, y + .24, -12.24], [-4.45, y + .24, -12.24]], '#B3BCC3', '#333', 1); } }, -.1);
  for (const [x, z, yaw] of [[-4.3, -10.4, 1.4], [4.2, -10.9, -1.6], [-1.6, -13.9, .2]]) qFn([x, .5, z], c=>{ box3(c, [x, .45, z], [.5, .06, .5], ['#3A3F44', '#2B2F33', '#2B2F33'], {yaw, lw:.02}); box3(c, xf([0, .5, -.24], [x, 0, z], yaw), [.5, .5, .05], ['#3A3F44', '#2B2F33', '#2B2F33'], {yaw, lw:.02}); for (const [dx, dz] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) line3(c, xf([dx, 0, dz], [x, 0, z], yaw), xf([dx, .45, dz], [x, 0, z], yaw), .03, '#2B2F33'); });
  qFn([4.1, 1, -8.4], c=>{ for (const dz of [-.3, .3]) line3(c, [4.6, 0, -8.4 + dz], [4.75, 2.6, -8.4 + dz], .04, '#C9CED3'); for (let k = 1; k < 8; k++){ const y = k*.32; line3(c, [4.6 + y*.058, y, -8.7], [4.6 + y*.058, y, -8.1], .03, '#C9CED3'); } });
  qFn([-3.6, .5, -8.0], c=>{ box3(c, [-3.6, .8, -8], [.9, .05, .55], ['#C9CED3', '#9AA4AC', '#9AA4AC'], {lw:.02}); box3(c, [-3.6, .25, -8], [.9, .05, .55], ['#C9CED3', '#9AA4AC', '#9AA4AC'], {lw:.02}); for (const [dx, dz] of [[-.42, -.25], [.42, -.25], [-.42, .25], [.42, .25]]) line3(c, [-3.6+dx, .05, -8+dz], [-3.6+dx, .85, -8+dz], .03, '#5E6870'); for (let k = 0; k < 3; k++) box3(c, [-3.85 + k*.25, .85, -8], [.22, .12, .3], ['#B3BCC3', '#9AA4AC', '#9AA4AC'], {lw:.015}); });
  if ((st.open || 0) > .2) for (let i = 0; i < 26; i++){ const x = -4.4 + ((i*2.71)%8.8), z = -14.5 + ((i*3.17)%8); qFn([x, .01, z], c=>poly3(c, [[x, .012, z], [x + .3, .012, z + .05], [x + .27, .012, z + .25], [x - .03, .012, z + .2]], i%3 ? '#F4F1E8' : '#E9DFC6', '#888', 1), 2); }
  // table
  qFn([0, .8, -10.6], c=>{ for (const [dx, dz] of [[-1.1, -.55], [1.1, -.55], [-1.1, .55], [1.1, .55]]) box3(c, [dx, 0, -10.6 + dz], [.08, .8, .08], ['#5E666D', '#4A5056', '#4A5056'], {lw:.02}); box3(c, [0, .8, -10.6], [2.4, .06, 1.3], ['#C9CED3', '#9AA4AC', '#9AA4AC'], {lw:.03}); });
  // loot
  const L = st.loot || 0;
  for (const it of LOOT){ const pop = st.lootFn ? st.lootFn(it) : (it.w > L ? 0 : easeBack(clamp((L - it.w)*8))); if (pop <= 0) continue; const p = [it.x, .02, it.z];
    qBB(p, c=>{ c.scale(pop, pop); if (it.k === 0) drawDiamond(c, 14*it.s, t + it.ph); else if (it.k === 1) drawGoldBar(c, .5*it.s); else if (it.k === 2) drawNecklace(c, .45*it.s); else if (it.k === 3){ c.fillStyle = '#F4F1E8'; c.strokeStyle = '#111'; c.lineWidth = 2; for (let i = 0; i < 6; i++){ c.beginPath(); c.arc((i-3)*9, -6 - (i%2)*6, 6, 0, TAU); c.fill(); c.stroke(); } } else { c.fillStyle = '#F4F1E8'; c.strokeStyle = '#555'; c.lineWidth = 2; c.save(); c.rotate(it.ph); c.fillRect(-22, -14, 44, 28); c.strokeRect(-22, -14, 44, 28); c.restore(); } }); }
  // duffel bags
  for (const [x, z, col] of (st.bags || [])) qBB([x, 0, z], c=>{ c.strokeStyle = '#111'; c.lineWidth = 5; c.fillStyle = col; rrect(c, -70, -60, 140, 60, 26); c.fill(); c.stroke(); c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -60); c.quadraticCurveTo(0, -95, 30, -60); c.stroke(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-56, -50, 60, 8); });
  if (st.gem){ const g = st.gem; qFn(g.p, c=>{ const {V, F} = gemMesh(g.p, g.r, g.spin, g.tilt ?? .3); meshDraw(c, V, F, {lw:.02, oc:'#1B3A4B'}); for (let k = 0; k < 5; k++){ const a = t*1.7 + k*1.3; const sp = proj(V3.add(g.p, [Math.cos(a)*g.r*.7, g.r*.3 + Math.sin(a*1.3)*g.r*.4, Math.sin(a)*g.r*.5])); if (sp) sparkle(c, sp.x, sp.y, Math.max(0, Math.sin(t*5 + k*2))**4 * g.r*.35*sp.s); } }); }
  if (st.objs) st.objs(c);
  qflush(c);
  if (st.gem && st.gem.beam){ shaft(c, [-.4, y1, st.gem.p[2]-.4], [.4, y1, st.gem.p[2]-.4], [1.2, 0, st.gem.p[2]+.6], [-1.2, 0, st.gem.p[2]+.6], 'rgba(220,245,255,.35)'); }
  if (night){ c.fillStyle = 'rgba(8,14,36,.5)'; c.fillRect(-700, -1500, W+1400, H+3000); c.save(); c.globalCompositeOperation = 'lighter'; for (const f of (st.torches || [])) cone(c, f.from, f.to, f.r || 1.1, 'rgba(255,236,170,.3)'); c.restore(); }
}
function drawVaultWorld(c, st){ withRoll(c, c=>{ c.fillStyle = '#1A1E22'; c.fillRect(-700, -1500, W+1400, H+3000); drawVaultInside(c, st); }); }

// ============================================================
//  OFFICE  (x -3..3, z -3.2..3, y 0..3)
// ============================================================
function windowView(c, t, w, h){ // painted street outside the office window
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5DADEC'); g.addColorStop(1, '#CDEBFF'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const cols = ['#B5523B','#E8E0D0','#C9A27E','#8E5A3C','#D7C9A8'];
  for (let i = 0; i < 6; i++){ const x = i*w/5.4 - 20, bw = w/5.6, bh = h*(.55 + (i%3)*.12); c.fillStyle = cols[i%5]; c.strokeStyle = '#222'; c.lineWidth = 4; c.fillRect(x, h - bh, bw, bh); c.strokeRect(x, h - bh, bw, bh);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++){ c.fillStyle = '#8DC3E6'; c.fillRect(x + 14 + k*bw/3.2, h - bh + 20 + r*bh/4.6, bw/5, bh/8); } }
  const tx = ((t*120) % (w + 700)) - 600; c.fillStyle = '#F4F4F4'; c.strokeStyle = '#222'; c.lineWidth = 5; rrect(c, tx, h - 120, 600, 100, 14); c.fill(); c.stroke(); c.fillStyle = '#F4C430'; c.fillRect(tx, h - 50, 600, 12); for (let k = 0; k < 7; k++){ c.fillStyle = '#2D4B6B'; c.fillRect(tx + 20 + k*82, h - 104, 60, 36); }
  // window cross frame
  c.fillStyle = '#F4F1E8'; c.fillRect(w/2 - 10, 0, 20, h); c.fillRect(0, h*.42, w, 16);
}
function drawOfficeWorld(c, st){
  const t = st.t;
  withRoll(c, c=>{
    c.fillStyle = '#2B2520'; c.fillRect(-700, -1500, W+1400, H+3000);
    const X0 = -3, X1 = 3, Y1 = 3, Z0 = -3.2, Z1 = 3;
    roomShell(c, [X0, X1, 0, Y1, Z0, Z1], {floor:'#A9774A', ceil:'#EFE9DE', back:'#E9DFC8', left:'#E3D6B8', right:'#E3D6B8', front:'#E3D6B8'});
    // wainscot
    for (const [a, b] of [[[X0, 0, Z0+.01], [X1, 0, Z0+.01]]]) poly3(c, [a, b, [b[0], 1, b[2]], [a[0], 1, a[2]]], '#7A5236', '#3A2414', 1.5);
    for (const x of [X0+.01, X1-.01]) poly3(c, [[x, 0, Z0], [x, 0, Z1], [x, 1, Z1], [x, 1, Z0]], '#7A5236', '#3A2414', 1.5);
    // floor planks
    for (let x = X0; x <= X1; x += .22) line3(c, [x, .003, Z0], [x, .003, Z1], .012, 'rgba(60,30,10,.35)');
    for (let i = 0; i < 40; i++){ const x = X0 + (i%27)*.22, z = Z0 + ((i*1.37)%6.2); line3(c, [x, .004, z], [x + .22, .004, z], .01, 'rgba(60,30,10,.35)'); }
    poly3(c, [[-1.8, .006, -1.6], [1.8, .006, -1.6], [1.8, .006, 1.6], [-1.8, .006, 1.6]], '#8E2C2C', '#4A1010', 2);
    poly3(c, [[-1.6, .007, -1.4], [1.6, .007, -1.4], [1.6, .007, 1.4], [-1.6, .007, 1.4]], 'rgba(0,0,0,0)', '#E8B931', 2);
    // window on the back wall + sunlight shaft
    const wx0 = -1.6, wx1 = 1.6, wy0 = 1.05, wy1 = 2.6;
    onPlane(c, [wx0, wy1, Z0+.02], [wx1-wx0, 0, 0], [0, -(wy1-wy0), 0], 800, 380, c=>windowView(c, t, 800, 380));
    poly3(c, [[wx0-.08, wy0-.08, Z0+.015], [wx1+.08, wy0-.08, Z0+.015], [wx1+.08, wy0, Z0+.015], [wx0-.08, wy0, Z0+.015]], '#F4F1E8', '#111', 1.5);
    for (const [a, b] of [[[wx0, wy0, Z0+.02], [wx1, wy0, Z0+.02]], [[wx1, wy0, Z0+.02], [wx1, wy1, Z0+.02]], [[wx1, wy1, Z0+.02], [wx0, wy1, Z0+.02]], [[wx0, wy1, Z0+.02], [wx0, wy0, Z0+.02]]]) line3(c, a, b, .06, '#F4F1E8');
    pool(c, [0, .01, -.6], 2.2, 'rgba(255,236,180,.35)');
    // calendar + clock + certificate on the right wall
    const cal = st.cal || {};
    sign3(c, [X1-.02, 2.35, -.3], [0, 0, -.7], [0, -.9, 0], 280, 360, c=>{ c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 280, 360); c.fillStyle = '#C0392B'; c.fillRect(0, 0, 280, 90); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, 272, 352); c.font = '900 54px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFF'; c.fillText(cal.month || 'JAN', 140, 48); c.fillStyle = '#111'; c.font = '900 120px Anton'; c.fillText(cal.year || '2001', 140, 210); c.font = '900 28px Anton'; c.fillStyle = '#7A7A7A'; for (let i = 0; i < 14; i++) c.fillText('·', 30 + (i%7)*36, 300 + Math.floor(i/7)*30); });
    sign3(c, [X1-.02, 2.75, 1.7], [0, 0, -.6], [0, -.6, 0], 200, 200, c=>{ c.fillStyle = '#F4F1E8'; c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.arc(100, 100, 92, 0, TAU); c.fill(); c.stroke(); for (let k = 0; k < 12; k++){ const a = k/12*TAU; c.lineWidth = 6; c.beginPath(); c.moveTo(100 + Math.sin(a)*72, 100 - Math.cos(a)*72); c.lineTo(100 + Math.sin(a)*84, 100 - Math.cos(a)*84); c.stroke(); } c.lineCap = 'round'; const hh = st.clock ?? t*.05, mm = hh*12; c.lineWidth = 12; c.beginPath(); c.moveTo(100, 100); c.lineTo(100 + Math.sin(hh)*44, 100 - Math.cos(hh)*44); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#C0392B'; c.beginPath(); c.moveTo(100, 100); c.lineTo(100 + Math.sin(mm)*72, 100 - Math.cos(mm)*72); c.stroke(); });
    sign3(c, [X0+.02, 2.5, .2], [0, 0, 1.0], [0, -.75, 0], 300, 225, c=>{ c.fillStyle = '#6B4A2E'; c.fillRect(0, 0, 300, 225); c.fillStyle = '#F4EBD3'; c.fillRect(18, 18, 264, 189); c.font = '900 30px Anton'; c.textAlign = 'center'; c.fillStyle = '#1F3B5C'; c.fillText('CERTIFIED', 150, 70); c.fillText('DIAMOND DEALER', 150, 110); c.fillStyle = '#C0392B'; c.beginPath(); c.arc(150, 160, 22, 0, TAU); c.fill(); });
    // ceiling light
    ceilLight(c, [0, Y1, .4], 1.4, 1);
    // props
    qBox([-2.55, 0, -2.2], [.75, 1.4, .7], ['#9AA4AC', '#7E8890', '#8E989F'], {lw:.03});
    qFn([-2.55, .7, -1.84], c=>{ for (let k = 0; k < 4; k++){ const y = .15 + k*.33; poly3(c, [[-2.85, y, -1.84], [-2.25, y, -1.84], [-2.25, y + .28, -1.84], [-2.85, y + .28, -1.84]], '#A9B2B9', '#333', 1.2); line3(c, [-2.65, y + .2, -1.83], [-2.45, y + .2, -1.83], .03, '#333'); } }, -.1);
    qCyl([-2.4, 0, 1.6], .22, .4, ['#B85C38', '#8E3E22', '#8E3E22'], {n:12});
    qBB([-2.4, .4, 1.6], c=>drawBush(c, 7, .9, '#3F8A3A'));
    qBB([-2.4, 1.1, 1.6], c=>drawBush(c, 9, .7, '#4E9A3A'));
    qBox([2.55, 0, -2.1], [.8, 2.0, .9], ['#7A5236', '#6B4A2E', '#7A5236'], {lw:.03});
    qFn([2.12, 1, -2.1], c=>{ const bc = ['#C0392B', '#2E86C1', '#F4C430', '#27AE60', '#8E44AD', '#E67E22']; for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++){ box3(c, [2.18, .25 + r*.6, -2.45 + k*.13], [.22, .42, .1], [bc[(k+r)%6], bc[(k+r)%6], shade(bc[(k+r)%6], -.2)], {lw:.015}); } }, -.2);
    // desk
    qFn([0, .4, -1.0], c=>{
      box3(c, [0, 0, -1.0], [2.5, .72, .95], ['#8A5A36', '#6B4426', '#7A4E2E'], {lw:.03});
      box3(c, [0, .72, -1.0], [2.65, .06, 1.05], ['#A86F44', '#7A4E2E', '#8A5A36'], {lw:.03});
      for (const dx of [-.8, 0, .8]){ poly3(c, [[dx-.32, .5, -.475], [dx+.32, .5, -.475], [dx+.32, .68, -.475], [dx-.32, .68, -.475]], '#7A4E2E', '#3A2414', 1.2); line3(c, [dx-.08, .59, -.47], [dx+.08, .59, -.47], .025, '#E8B931'); }
    }, .3);
    qFn([0, 1.0, -1.1], c=>{
      // CRT monitor
      box3(c, [-.7, .78, -1.25], [.5, .42, .45], ['#E2DDD0', '#CFC9BA', '#D9D3C4'], {lw:.02});
      poly3(c, [[-.92, .84, -1.02], [-.48, .84, -1.02], [-.48, 1.16, -1.02], [-.92, 1.16, -1.02]], '#1F4A6B', '#111', 1.5);
      onPlane(c, [-.9, 1.14, -1.015], [.4, 0, 0], [0, -.28, 0], 200, 140, c=>{ c.fillStyle = '#9BE7FF'; c.font = '900 26px Anton'; c.fillText('PRICES', 20, 40); for (let i = 0; i < 4; i++) c.fillRect(20, 60 + i*18, 60 + ((i*37 + Math.floor(t*2)*13)%100), 8); });
      // lamp
      cyl3(c, [.95, .78, -1.2], .1, .04, ['#C99A1A', '#E8B931', '#C99A1A'], {n:10}); line3(c, [.95, .8, -1.2], [.95, 1.1, -1.2], .03, '#C99A1A');
      box3(c, [.95, 1.08, -1.2], [.5, .14, .2], ['#1E8449', '#196F3D', '#1E8449'], {lw:.02});
      const lq = proj([.95, 1.0, -1.1]); if (lq) glow(c, lq.x, lq.y, .6*lq.s, 'rgba(255,236,160,.45)');
      // diamond scale + papers + phone + mug
      box3(c, [.35, .78, -1.0], [.3, .08, .22], ['#2B2F33', '#1E2226', '#1E2226'], {lw:.015}); cyl3(c, [.35, .86, -1.0], .08, .02, ['#C9CED3', '#E9ECEE', '#C9CED3'], {n:12});
      const gq = proj([.35, .9, -1.0]); if (gq){ c.save(); c.translate(gq.x, gq.y); c.scale(gq.s/100, gq.s/100); drawDiamond(c, 4, t); c.restore(); }
      poly3(c, [[-.3, .785, -.85], [.05, .785, -.88], [.08, .785, -.62], [-.27, .785, -.6]], '#FFFFFF', '#999', 1);
      poly3(c, [[-.25, .787, -.8], [.1, .787, -.82], [.12, .787, -.58], [-.22, .787, -.56]], '#F4F1E8', '#999', 1);
      box3(c, [-.15, .78, -1.3], [.22, .07, .18], ['#1E2226', '#111', '#111'], {lw:.015});
      cyl3(c, [.62, .78, -.78], .045, .1, ['#FFFFFF', '#E8231B', '#E8231B'], {n:10});
    }, -.3);
    if (st.objs) st.objs(c);
    qflush(c);
    shaft(c, [wx0, wy1, Z0], [wx1, wy1, Z0], [wx1 + .6, .01, -.2], [wx0 + .6, .01, -.2], 'rgba(255,240,190,.32)');
  });
}

// ============================================================
//  LOBBY  (x -11..11, z -14..8, y 0..5)
// ============================================================
const LOB_PEOPLE = Array.from({length:12}, (_, i)=>({who:WALKERS[(i*3) % WALKERS.length], x:-9 + RR()*12, z0:-12 + RR()*18, v:(RR() < .5 ? -1 : 1)*(.6 + RR()*.5), ph:RR()*9, axis:RR() < .5 ? 'x' : 'z'}));
function drawLobbyWorld(c, st){
  const t = st.t;
  withRoll(c, c=>{
    c.fillStyle = '#2B2F33'; c.fillRect(-700, -1500, W+1400, H+3000);
    const X0 = -11, X1 = 11, Y1 = 5, Z0 = -14, Z1 = 8;
    roomShell(c, [X0, X1, 0, Y1, Z0, Z1], {ceil:'#E9E6DF', back:'#D8CFC0', right:'#D8CFC0', front:'#D8CFC0', left:'#A9C8DE'});
    checker(c, X0, X1, Z0, Z1, 0, 1, '#EDE7DA', '#8E7A66');
    for (const [x, z] of [[-6, -8], [4, -8], [-6, 0], [4, 0], [-1, 4]]) pool(c, [x, .01, z], 3, 'rgba(255,255,255,.28)');
    // glass facade on the left wall with the street outside
    for (let z = Z0; z < Z1; z += 3){ onPlane(c, [X0+.02, 4.6, z + 3], [0, 0, -3], [0, -4.6, 0], 300, 460, c=>{ const g = c.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, '#7EC2F2'); g.addColorStop(1, '#E8F6FF'); c.fillStyle = g; c.fillRect(0, 0, 300, 460); c.fillStyle = '#C9A27E'; c.fillRect(0, 140, 300, 320); c.fillStyle = '#8DC3E6'; for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) c.fillRect(24 + k*96, 170 + r*70, 50, 44); c.fillStyle = '#7A7F86'; c.fillRect(0, 400, 300, 60); c.strokeStyle = '#2B2F33'; c.lineWidth = 14; c.strokeRect(0, 0, 300, 460); }); }
    // back wall: elevators + sign
    for (const ex of [-5, 0, 5]){ poly3(c, [[ex-1, 0, Z0+.02], [ex+1, 0, Z0+.02], [ex+1, 2.6, Z0+.02], [ex-1, 2.6, Z0+.02]], '#B9C1C7', '#111', 2); line3(c, [ex, 0, Z0+.03], [ex, 2.6, Z0+.03], .03, '#6E7880');
      poly3(c, [[ex-1.15, 2.6, Z0+.02], [ex+1.15, 2.6, Z0+.02], [ex+1.15, 2.85, Z0+.02], [ex-1.15, 2.85, Z0+.02]], '#2B2F33'); onPlane(c, [ex-.3, 2.82, Z0+.03], [.6, 0, 0], [0, -.2, 0], 120, 40, c=>{ c.fillStyle = '#FF7A1A'; c.font = '900 32px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['-2', '0', '3', '5', '1'][Math.floor(t*.7 + ex) % 5 + (Math.floor(t*.7+ex)%5 < 0 ? 5 : 0)] || '0', 60, 22); }); }
    onPlane(c, [-7, 4.55, Z0+.03], [14, 0, 0], [0, -1.0, 0], 1400, 100, c=>{ c.font = '900 84px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1F3B5C'; c.fillText('ANTWERP  DIAMOND  CENTRE', 700, 52); });
    onPlane(c, [-.6, 3.85, Z0+.03], [1.2, 0, 0], [0, -.75, 0], 120, 75, c=>{ c.translate(60, 30); drawDiamond(c, 34, t); });
    // ceiling downlights
    for (let x = -8; x <= 8; x += 4) for (let z = -11; z <= 5; z += 4){ const q = proj([x, Y1-.01, z]); if (q){ c.fillStyle = '#FFFDF0'; c.beginPath(); c.ellipse(q.x, q.y, .25*q.s, .1*q.s, 0, 0, TAU); c.fill(); glow(c, q.x, q.y, .9*q.s, 'rgba(255,250,220,.35)'); } }
    // columns
    for (const [x, z] of [[-7.5, -9], [7.5, -9], [-7.5, -1], [7.5, -1], [-7.5, 6], [7.5, 6]]) qCyl([x, 0, z], .5, Y1, ['#E9E1D2', '#C9BFAE', '#C9BFAE'], {n:16});
    // turnstiles (z = -5)
    for (let k = 0; k < 6; k++){ const x = -5 + k*1.6; qBox([x, 0, -5], [.28, 1.0, 1.4], ['#E9ECEE', '#B9C1C7', '#C9CED3'], {lw:.03});
      if (k < 5) qFn([x + .8, .8, -5], c=>{ const op = st.gate && (k === st.gate.k || k === st.gate.k2) ? st.gate.v : 0; const a = op*1.4; poly3(c, [[x + .14, .55, -5], [x + .14 + .66*Math.cos(a), .55, -5 + .66*Math.sin(a)], [x + .14 + .66*Math.cos(a), 1.15, -5 + .66*Math.sin(a)], [x + .14, 1.15, -5]], 'rgba(160,210,240,.45)', '#3A5A70', 1.5); const q = proj([x, 1.02, -5.4]); if (q){ c.fillStyle = op > .1 ? '#2ECC71' : '#E8231B'; c.beginPath(); c.arc(q.x, q.y, .05*q.s, 0, TAU); c.fill(); } }); }
    // reception / security desk (right)
    qFn([8.2, .6, -4], c=>{ box3(c, [8.2, 0, -4], [1.2, 1.15, 6], ['#3A3F44', '#5E4A3A', '#6E5A46'], {lw:.03}); box3(c, [8.2, 1.15, -4], [1.4, .06, 6.2], ['#E9E1D2', '#C9BFAE', '#C9BFAE'], {lw:.03}); onPlane(c, [7.58, 1.0, -2.0], [0, 0, -4], [0, -.4, 0], 800, 80, c=>{ c.font = '900 56px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#E8B931'; c.fillText('SECURITY', 400, 42); }); for (const z of [-6, -2.2]){ box3(c, [8.6, 1.2, z], [.15, .45, .6], ['#2B2F33', '#1E2226', '#1E2226'], {lw:.02}); } }, .4);
    // plants
    for (const [x, z] of [[-9.6, -12.5], [9.6, -12.5], [-9.6, 6.5], [9.6, 6.5]]){ qCyl([x, 0, z], .45, .8, ['#2B2F33', '#1E2226', '#1E2226'], {n:12}); qBB([x, .8, z], c=>{ drawBush(c, x*3+z, 1.5, '#2E7D32'); c.translate(0, -90); drawBush(c, x*5, 1.2, '#43A047'); }); }
    // centre display: diamond on a pedestal under glass
    qFn([0, .6, 1.5], c=>{ cyl3(c, [0, 0, 1.5], .7, .9, ['#2B2F33', '#1E2226', '#1E2226'], {n:16}); const {V, F} = gemMesh([0, 1.35, 1.5], .32, t*.8, .3); meshDraw(c, V, F, {lw:.015, oc:'#1B3A4B'}); { const a = .45, y0 = .9, y1 = 1.8, E = [[-a,-a],[a,-a],[a,a],[-a,a]]; poly3(c, E.map(([x, z])=>[x, y1, 1.5 + z]), 'rgba(210,240,255,.12)'); for (let i = 0; i < 4; i++){ const [x, z] = E[i], [x2, z2] = E[(i+1)%4]; line3(c, [x, y0, 1.5+z], [x, y1, 1.5+z], .015, 'rgba(150,200,230,.9)'); line3(c, [x, y1, 1.5+z], [x2, y1, 1.5+z2], .015, 'rgba(150,200,230,.9)'); } } const q = proj([0, 1.4, 1.5]); if (q) sparkle(c, q.x + .15*q.s, q.y - .1*q.s, Math.max(0, Math.sin(t*4))**4*.25*q.s); });
    for (const [x, z] of [[-1.2, .3], [1.2, .3], [-1.2, 2.7], [1.2, 2.7]]) qFn([x, .5, z], c=>{ cyl3(c, [x, 0, z], .06, .95, ['#E8B931', '#C99A1A', '#C99A1A'], {n:8}); cyl3(c, [x, 0, z], .18, .04, ['#E8B931', '#C99A1A', '#C99A1A'], {n:10}); });
    qFn([0, .8, .3], c=>{ const P = []; for (let i = 0; i <= 12; i++){ const u = i/12; P.push([-1.2 + 2.4*u, .85 - Math.sin(u*Math.PI)*.15, .3]); } polyline3(c, P, .04, '#8E1B1B'); });
    qFn([0, .8, 2.7], c=>{ const P = []; for (let i = 0; i <= 12; i++){ const u = i/12; P.push([-1.2 + 2.4*u, .85 - Math.sin(u*Math.PI)*.15, 2.7]); } polyline3(c, P, .04, '#8E1B1B'); });
    for (const [x, z] of [[-9.8, -2], [-9.8, 2.5], [9.8, 3]]) qBox([x, 0, z], [.7, .45, 2.2], ['#6E5A46', '#5A4836', '#7A6650'], {lw:.03});
    for (const [x, z] of [[-4, 6.8], [4, 6.8]]) qFn([x, 1, z], c=>{ for (const dx of [-.5, .5]) line3(c, [x+dx, 0, z], [x+dx, 2.2, z], .04, '#C9CED3'); onPlane(c, [x-.6, 2.4, z], [1.2, 0, 0], [0, -.8, 0], 240, 160, c=>{ c.fillStyle = '#1F3B5C'; c.fillRect(0, 0, 240, 160); c.strokeStyle = '#E8B931'; c.lineWidth = 8; c.strokeRect(4, 4, 232, 152); c.font = '900 44px Anton'; c.textAlign = 'center'; c.fillStyle = '#E8B931'; c.fillText('WELCOME', 120, 70); c.fillStyle = '#FFF'; c.font = '900 30px Anton'; c.fillText('FLOOR -2: VAULT', 120, 120); }); });
    // people walking around
    for (const P0 of LOB_PEOPLE){ const d = ((P0.z0 + P0.v*t*1.2) % 18 + 18) % 18 - 12; const p = P0.axis === 'z' ? [P0.x, 0, d] : [((P0.x + P0.v*t) % 18 + 18) % 18 - 9, 0, P0.z0 > -5 ? P0.z0 : P0.z0 + 9]; if (st.people === false) break; if (depth(V3.add(p, [0, 1, 0])) < 2.2) continue;
      qToon(p, P0.who, {walk:t*7 + P0.ph, armL:[.2+Math.sin(t*7+P0.ph)*.25, -.2], armR:[.2-Math.sin(t*7+P0.ph)*.25, -.2], hold:(c, x, y)=>{ c.fillStyle = '#3B2A1E'; c.strokeStyle = '#111'; c.lineWidth = 4; rrect(c, x - 30, y + 4, 60, 44, 6); c.fill(); c.stroke(); }, expr:'happy', flip:P0.v < 0, blink:(t+P0.ph)%3.6>3.45}, 1.75); }
    if (st.objs) st.objs(c);
    qflush(c);
  });
}

// ============================================================
//  PRISON CELL (x -2..2, z -3..0, y 0..3) — camera outside the bars (z>0)
// ============================================================
function drawCellWorld(c, st){
  const t = st.t;
  withRoll(c, c=>{
    c.fillStyle = '#1E2226'; c.fillRect(-700, -1500, W+1400, H+3000);
    const X0 = -2, X1 = 2, Y1 = 3, Z0 = -3, Z1 = 0;
    // corridor outside
    roomShell(c, [-6, 6, 0, 3.4, 0, 5], {floor:'#8E8E86', ceil:'#D9D6CE', left:'#E8E6E0', right:'#E8E6E0', front:'#E8E6E0'});
    for (const P of [[[-6, 0, 0], [X0, 0, 0], [X0, 3.4, 0], [-6, 3.4, 0]], [[X1, 0, 0], [6, 0, 0], [6, 3.4, 0], [X1, 3.4, 0]], [[X0, Y1, 0], [X1, Y1, 0], [X1, 3.4, 0], [X0, 3.4, 0]]]) poly3(c, P, '#E8E6E0', 'rgba(0,0,0,.3)', 1);
    for (const x of [-6, 6]) poly3(c, [[x < 0 ? x : X1, 0, .01], [x < 0 ? X0 : x, 0, .01], [x < 0 ? X0 : x, 1.2, .01], [x < 0 ? x : X1, 1.2, .01]], '#4F7FAA', '#2B4A6B', 1.5);
    gridFloor(c, -6, 6, 0, 5, .003, .6, 'rgba(0,0,0,.15)', .012);
    line3(c, [-6, .005, .6], [6, .005, .6], .06, '#F4C430');
    sign3(c, [2.6, 2.6, .02], [1.2, 0, 0], [0, -.5, 0], 240, 100, c=>{ c.fillStyle = '#1F2B3D'; c.fillRect(0, 0, 240, 100); c.font = '900 60px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFF'; c.fillText('C-14', 120, 52); });
    const lq = proj([-3.5, 3.38, 2]); if (lq){ c.fillStyle = '#FFFDF0'; c.beginPath(); c.ellipse(lq.x, lq.y, .4*lq.s, .12*lq.s, 0, 0, TAU); c.fill(); }
    roomShell(c, [X0, X1, 0, Y1, Z0, Z1], {floor:'#9A9A92', ceil:'#E6E4DE', back:'#EFEDE6', left:'#EFEDE6', right:'#EFEDE6'});
    // blue lower band
    poly3(c, [[X0, 0, Z0+.01], [X1, 0, Z0+.01], [X1, 1.2, Z0+.01], [X0, 1.2, Z0+.01]], '#5B8DB8', '#2B4A6B', 1.5);
    for (const x of [X0+.01, X1-.01]) poly3(c, [[x, 0, Z0], [x, 0, Z1], [x, 1.2, Z1], [x, 1.2, Z0]], '#4F7FAA', '#2B4A6B', 1.5);
    // window with bars + light shaft
    poly3(c, [[-.5, 2.1, Z0+.02], [.5, 2.1, Z0+.02], [.5, 2.7, Z0+.02], [-.5, 2.7, Z0+.02]], '#BFE6FF', '#111', 2);
    for (let k = -2; k <= 2; k++) line3(c, [k*.2, 2.1, Z0+.03], [k*.2, 2.7, Z0+.03], .035, '#2B2F33');
    shaft(c, [-.5, 2.7, Z0], [.5, 2.7, Z0], [1.2, .01, -.6], [.2, .01, -.6], 'rgba(255,250,220,.45)');
    pool(c, [.7, .012, -.8], .9, 'rgba(255,250,220,.4)');
    // bunk bed (left)
    qFn([-1.45, .8, -1.6], c=>{ for (const y of [.45, 1.5]){ box3(c, [-1.45, y, -1.6], [.95, .12, 2.6], ['#3A3F44', '#2B2F33', '#2B2F33'], {lw:.02}); box3(c, [-1.45, y + .12, -1.6], [.88, .16, 2.5], ['#F4F4F4', '#D9DEE2', '#D9DEE2'], {lw:.02}); box3(c, [-1.45, y + .28, -2.6], [.7, .12, .4], ['#FFFFFF', '#E9ECEE', '#E9ECEE'], {lw:.02}); }
      for (const dz of [-1.25, 1.25]) for (const dx of [-.45, .45]) line3(c, [-1.45 + dx, 0, -1.6 + dz], [-1.45 + dx, 1.9, -1.6 + dz], .05, '#2B2F33'); });
    // toilet + sink (right)
    qFn([1.5, .4, -2.4], c=>{ cyl3(c, [1.5, 0, -2.5], .22, .4, ['#E9ECEE', '#C9CED3', '#C9CED3'], {n:12}); box3(c, [1.5, .4, -2.82], [.4, .4, .15], ['#E9ECEE', '#C9CED3', '#C9CED3'], {lw:.02}); box3(c, [1.75, .85, -1.3], [.4, .12, .45], ['#C9CED3', '#9AA4AC', '#9AA4AC'], {lw:.02}); });
    if (st.objs) st.objs(c);
    qflush(c);
    // bars (front wall z = 0) — fixed part + sliding door
    const slide = st.slide ?? 0; // 0 = open (door slid to the right), 1 = closed
    const barsAt = (xa, xb, dx)=>{ for (let x = xa; x <= xb + 1e-6; x += .16) line3(c, [x + dx, 0, .02], [x + dx, Y1, .02], .045, '#2B2F33'); for (const y of [.15, 1.4, 2.8]) line3(c, [xa + dx - .04, y, .02], [xb + dx + .04, y, .02], .07, '#3A3F44'); };
    barsAt(X0, -.7, 0); barsAt(.9, X1, 0);
    barsAt(-.7, .9, (1 - slide)*1.5);
  });
}
