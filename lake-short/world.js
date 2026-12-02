'use strict';
// ============================================================
//  LAKE WORLD — Lake Peigneur, Louisiana, Nov 20 1980.
//  Units ≈ metres (stylised). Lake centred at origin, rig at origin.
//  x = east, z = south. Canal leaves the lake to the south-west.
// ============================================================
const RW = mulberry32(1980);
const LAKE_K = 72;
function lakeR(a){ return 70*(1+0.10*Math.sin(3*a+1)+0.06*Math.cos(5*a+.5)+0.04*Math.sin(7*a)); }
const CANAL_A = 2.45, CANAL_W = 7;
const CRATER_D = 46;              // ≈150 ft deep once drained
const ISL = [122, 0, -4];         // Jefferson Island (salt dome hill)
const angOf = (x,z)=>Math.atan2(z,x);
const inCanal = (x,z)=>{ const d=[Math.cos(CANAL_A),Math.sin(CANAL_A)]; const along=x*d[0]+z*d[1]; const perp=Math.abs(-x*d[1]+z*d[0]); return along>40 && perp<CANAL_W+5; };
const nearLake = (x,z,m=0)=>Math.hypot(x,z) < lakeR(angOf(x,z))+m;

// ---------- static scatter ----------
const TREES = [];
for (let i = 0; i < 420 && TREES.length < 150; i++){
  const a = RW()*TAU, r = lakeR(a) + 9 + Math.pow(RW(),1.6)*170;
  const x = Math.cos(a)*r, z = Math.sin(a)*r;
  if (inCanal(x,z) || Math.hypot(x-ISL[0],z-ISL[2]) < 22 || Math.abs(x-175) < 9) continue;
  TREES.push({p:[x,0,z], kind: RW() < .62 ? 'oak' : 'cypress', s: .8+RW()*.55, seed: RW()*1000, a, r});
}
// cypress standing in shallow water along the west shore
for (let i = 0; i < 16; i++){ const a = 1.6 + RW()*2.6; const r = lakeR(a) - 2 - RW()*5; TREES.push({p:[Math.cos(a)*r,0,Math.sin(a)*r], kind:'cypress', s:.7+RW()*.4, seed:RW()*1000, a, r, wet:true}); }
// far tree line
const FAR = Array.from({length:110},()=>{const a=RW()*TAU, r=430+RW()*420; return {p:[Math.cos(a)*r,0,Math.sin(a)*r], s:1.8+RW()*1.6, seed:RW()*1000, kind:RW()<.6?'oak':'cypress'};}).filter(f=>!inCanal(f.p[0],f.p[2]));
const REEDS = Array.from({length:90},()=>{const a=RW()*TAU, r=lakeR(a)+RW()*4-1; return {p:[Math.cos(a)*r,0,Math.sin(a)*r], s:.8+RW()*.6, seed:RW()*10, a};});
const TUFTS = [];
for (let i = 0; i < 1600 && TUFTS.length < 700; i++){ const a=RW()*TAU, r=lakeR(a)+3+RW()*170; const x=Math.cos(a)*r, z=Math.sin(a)*r; if(!inCanal(x,z)) TUFTS.push([x,0,z,RW()]); }
const PADS = Array.from({length:40},()=>{const a=RW()*TAU, r=lakeR(a)*(.55+RW()*.38); return {x:Math.cos(a)*r, z:Math.sin(a)*r, r:.7+RW()*.9, f:RW()<.25};});
const FIELDS = [];
for (let i = 0; i < 46; i++){
  const a = RW()*TAU, r = 260+RW()*700, w = 60+RW()*90, d = 50+RW()*90, yaw = RW()*Math.PI;
  const x = Math.cos(a)*r, z = Math.sin(a)*r; if (inCanal(x,z)) continue;
  FIELDS.push({x, z, w, d, yaw, col: ['#93C947','#A8D35A','#7DB83E','#C4D86A','#B5CC52','#6FAF3A'][i%6], rows: RW()<.6});
}
const HOUSES = [[-190,0,120,0.4,'#F4E9D8','#B23A2E'],[230,0,170,1.2,'#D9534F','#5A2E1E'],[-240,0,-160,2.0,'#F2D16B','#3A5A7A'],[60,0,-230,0.2,'#FFFFFF','#2E4A6B'],[-110,0,250,1.7,'#E9E3D3','#7A3A2A'],[300,0,-80,0.9,'#C8553D','#40312A']];
const CLOUDS = Array.from({length:16},()=>{const a=RW()*TAU; return {p:[Math.cos(a)*1500, 230+RW()*260, Math.sin(a)*1500], s:2+RW()*2.2, seed:RW()*100};});
const BIRDS = Array.from({length:9},(_,i)=>({o:[RW()*120-60, 26+RW()*14, RW()*120-60], ph:RW()*TAU, sp:.6+RW()*.4}));
const DUCKS = Array.from({length:7},()=>{const a=RW()*TAU, r=lakeR(a)*(.4+RW()*.45); return {x:Math.cos(a)*r, z:Math.sin(a)*r, ph:RW()*TAU, col:RW()<.5?'#FFFFFF':'#8B5A2B'};});
const EGRETS = Array.from({length:8},()=>{const a=RW()*TAU, r=lakeR(a)+1.5; return {p:[Math.cos(a)*r,0,Math.sin(a)*r], ph:RW()*TAU};});
// barges moored in a line near the east shore (salt company dock)
const BARGES = Array.from({length:11},(_,i)=>{const a=-1.25+i*.13, r=lakeR(a)-9-(i%2)*4.5; return {x:Math.cos(a)*r, z:Math.sin(a)*r, yaw:-a+Math.PI/2, a, r, col:['#9C3D2A','#3F5E8C','#2E6E4E','#8C6A2E'][i%4]};});

// ---------- state (filled per shot) ----------
function lakeState(o = {}){
  return Object.assign({t:0, drain:0, whirl:0, spin:0, rig:{k:0}, barges:null, tug:{k:0}, fisher:{x:-28, z:-16, row:0, expr:'calm', look:[0,0]}, crew:{expr:'happy', jump:0}, collapse:0, pads:1, canalFlow:0, waterfall:0, popped:0, popT:[], salt:false}, o);
}

// ---------- water / crater geometry ----------
const rho = u => 1 - 0.92*u;
const cy = u => -CRATER_D*Math.pow(u, 1.25);
function waterLevelU(st){ return st.drain; }
function surfY(st, x, z){
  // height of the water surface at (x,z) incl. whirlpool funnel
  const uw = waterLevelU(st), yw = cy(uw);
  const a = angOf(x,z), rw = lakeR(a)*rho(uw), r = Math.hypot(x,z);
  const q = clamp(1 - r/rw);
  return yw - st.whirl*16*Math.pow(q, 2.4);
}
// a point spiralling into the hole: k 0..1
function spiralPos(st, x0, z0, k, turns = 1.6){
  const a0 = angOf(x0,z0), r0 = Math.hypot(x0,z0);
  const a = a0 + turns*TAU*Math.pow(k, .8), r = r0*(1 - Math.pow(k, 1.15));
  const x = Math.cos(a)*r, z = Math.sin(a)*r;
  return [x, surfY(st, x, z) - Math.pow(k,4)*12, z];
}

// ---------- drawing: sprites ----------
function drawOak(c, seed, s, wet){
  c.save(); c.scale(s, s);
  c.lineJoin = 'round'; c.strokeStyle = '#1f1a14'; c.lineWidth = 14;
  c.fillStyle = '#5B4127'; c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-30, -150, -40, -420); c.lineTo(40, -420); c.quadraticCurveTo(30, -150, 80, 0); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 34; c.strokeStyle = '#5B4127'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-20, -380); c.quadraticCurveTo(-180, -470, -360, -520); c.moveTo(20, -390); c.quadraticCurveTo(200, -480, 380, -500); c.stroke();
  const R2 = mulberry32(seed|0);
  const blobs = [[0,-720,300],[-280,-620,230],[290,-610,240],[-150,-860,210],[170,-860,220],[0,-950,170],[-420,-520,150],[430,-510,150]];
  c.lineWidth = 14; c.strokeStyle = '#1f1a14';
  for (const [x,y,r] of blobs){ c.fillStyle = '#3E7D32'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); }
  for (const [x,y,r] of blobs){ c.fillStyle = '#3E7D32'; c.beginPath(); c.arc(x, y, r-8, 0, TAU); c.fill(); }
  for (const [x,y,r] of blobs){ c.fillStyle = '#5FA84A'; c.beginPath(); c.arc(x-r*.25, y-r*.3, r*.55, 0, TAU); c.fill(); c.fillStyle = '#86C661'; c.beginPath(); c.arc(x-r*.38, y-r*.45, r*.22, 0, TAU); c.fill(); }
  // spanish moss
  c.strokeStyle = '#A9B79A'; c.lineWidth = 16;
  for (let i = 0; i < 11; i++){ const x = -420 + i*84 + R2()*30, y0 = -520 - R2()*120, L = 90 + R2()*160; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x+12, y0+L*.5, x-4, y0+L); c.stroke(); }
  c.restore();
}
function drawCypress(c, seed, s){
  c.save(); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = '#1f1a14'; c.lineWidth = 14;
  c.fillStyle = '#6B4A2E'; c.beginPath(); c.moveTo(-110, 0); c.quadraticCurveTo(-40, -60, -30, -500); c.lineTo(30, -500); c.quadraticCurveTo(40, -60, 110, 0); c.closePath(); c.fill(); c.stroke();
  const tiers = 5; for (let i = 0; i < tiers; i++){ const y = -380 - i*230, w = 260 - i*36; c.fillStyle = i%2 ? '#2F6B3A' : '#357A40';
    c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(-w*.6, y-200, 0, y-330); c.quadraticCurveTo(w*.6, y-200, w, y); c.quadraticCurveTo(0, y+40, -w, y); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5DA352'; c.beginPath(); c.ellipse(-w*.35, y-110, w*.22, 50, -.5, 0, TAU); c.fill(); }
  c.restore();
}
function drawReeds(c, seed, t){
  c.lineCap = 'round';
  for (let i = 0; i < 7; i++){ const x = (i-3)*22, h = 160 + ((seed*97+i*31)%90), sw = Math.sin(t*1.7+seed+i)*10;
    c.strokeStyle = '#1f1a14'; c.lineWidth = 16; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x+sw*.5, -h*.5, x+sw, -h); c.stroke();
    c.strokeStyle = i%2 ? '#6E9E3A' : '#86B347'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x+sw*.5, -h*.5, x+sw, -h); c.stroke();
    if (i%3 === 0){ c.fillStyle = '#6B3E1E'; c.strokeStyle = '#1f1a14'; c.lineWidth = 6; rrect(c, x+sw-9, -h-10, 18, 48, 9); c.fill(); c.stroke(); } }
}
function drawCloud(c, seed){
  const R2 = mulberry32(seed*100|0);
  const b = [[0,0,260],[-260,40,190],[260,40,200],[-120,-90,200],[140,-80,210],[-420,90,120],[430,90,130]];
  c.fillStyle = '#FFFFFF'; for (const [x,y,r] of b){ c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); }
  c.fillStyle = '#DCEBF7'; c.beginPath(); c.ellipse(0, 160, 560, 70, 0, 0, TAU); c.fill();
  c.fillStyle = '#FFFFFF'; for (const [x,y,r] of b){ c.beginPath(); c.arc(x,y-20,r*.9,0,TAU); c.fill(); }
}
function drawBird(c, flap){ c.strokeStyle = '#222'; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(-90, -flap*40); c.quadraticCurveTo(-40, -30, 0, 0); c.quadraticCurveTo(40, -30, 90, -flap*40); c.stroke(); }
function drawDuck(c, col, t, ph){
  const bob = Math.sin(t*3+ph)*4; c.save(); c.translate(0, bob); c.lineWidth = 7; c.strokeStyle = '#1a1a1a';
  c.fillStyle = col; c.beginPath(); c.ellipse(0, -20, 46, 24, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = col === '#FFFFFF' ? '#FFFFFF' : '#2E6E3E'; c.beginPath(); c.arc(34, -54, 20, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#F4A11D'; c.beginPath(); c.moveTo(50, -56); c.lineTo(74, -50); c.lineTo(50, -46); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#111'; c.beginPath(); c.arc(40, -60, 4, 0, TAU); c.fill(); c.restore();
}
function drawEgret(c, t, ph){
  c.lineWidth = 7; c.strokeStyle = '#1a1a1a'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -70); c.moveTo(8, 0); c.lineTo(8, -70); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, -96, 40, 28, -.3, 0, TAU); c.fill(); c.stroke();
  const nk = Math.sin(t*1.3+ph)*6; c.beginPath(); c.moveTo(24, -110); c.quadraticCurveTo(40+nk, -150, 26, -176); c.lineWidth = 14; c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; c.stroke();
  c.fillStyle = '#FFFFFF'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 6; c.beginPath(); c.arc(28, -180, 13, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#F4B41D'; c.beginPath(); c.moveTo(38, -184); c.lineTo(70, -178); c.lineTo(38, -174); c.closePath(); c.fill(); c.stroke();
}
function drawJonBoat(c, back){
  // aluminium jon boat, 4.6 units long (drawn front half / back half for layering)
  c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = '#1a1a1a';
  if (back){ c.fillStyle = '#7E8C96'; c.beginPath(); c.moveTo(-230, -70); c.lineTo(230, -70); c.lineTo(250, -96); c.lineTo(-250, -96); c.closePath(); c.fill(); c.stroke(); return; }
  c.fillStyle = '#A9B6BF'; c.beginPath(); c.moveTo(-250, -96); c.lineTo(250, -96); c.lineTo(270, -60); c.lineTo(210, 0); c.lineTo(-230, 0); c.lineTo(-250, -40); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#2E6FB7'; c.fillRect(-246, -66, 512, 14);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; for (let x = -200; x < 240; x += 60){ c.beginPath(); c.moveTo(x, -50); c.lineTo(x, -6); c.stroke(); }
  // outboard motor
  c.lineWidth = 8; c.strokeStyle = '#1a1a1a'; c.fillStyle = '#2B2B2B'; rrect(c, -312, -150, 70, 80, 16); c.fill(); c.stroke(); c.fillStyle = '#E74C3C'; c.fillRect(-306, -134, 58, 12);
  c.fillStyle = '#3A3A3A'; c.fillRect(-286, -72, 18, 90); c.strokeRect(-286, -72, 18, 90);
}
function drawTug(c, t){
  c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#1a1a1a';
  c.fillStyle = '#C0392B'; c.beginPath(); c.moveTo(-330, -120); c.lineTo(330, -120); c.lineTo(370, -80); c.lineTo(300, 0); c.lineTo(-300, 0); c.lineTo(-340, -60); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#1F1F1F'; c.fillRect(-330, -48, 690, 30);
  c.fillStyle = '#F4F1E8'; c.fillRect(-150, -300, 300, 180); c.strokeRect(-150, -300, 300, 180);
  c.fillStyle = '#F4F1E8'; c.fillRect(-90, -400, 200, 100); c.strokeRect(-90, -400, 200, 100);
  c.fillStyle = '#7EC8E3'; for (const x of [-120, -40, 40]) { c.fillRect(x, -270, 60, 50); c.strokeRect(x, -270, 60, 50); }
  c.fillRect(-60, -380, 140, 50); c.strokeRect(-60, -380, 140, 50);
  c.fillStyle = '#2B2B2B'; c.fillRect(160, -380, 60, 260); c.strokeRect(160, -380, 60, 260); c.fillStyle = '#C0392B'; c.fillRect(160, -380, 60, 30);
  c.fillStyle = '#222'; for (const x of [-300, -200, 220, 300]) { c.beginPath(); c.arc(x, -70, 22, 0, TAU); c.fill(); }
}
function drawSign(c, title, sub){
  c.lineJoin = 'round'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 10;
  c.fillStyle = '#6B4A2E'; c.fillRect(-170, -260, 34, 260); c.strokeRect(-170, -260, 34, 260); c.fillRect(136, -260, 34, 260); c.strokeRect(136, -260, 34, 260);
  c.fillStyle = '#2E6B3A'; rrect(c, -260, -470, 520, 230, 22); c.fill(); c.stroke();
  c.strokeStyle = '#F4F1E8'; c.lineWidth = 6; rrect(c, -244, -454, 488, 198, 16); c.stroke();
  txt(c, title, 0, -392, 92, {color:'#F4F1E8', stroke:false, shadow:false, ls:3});
  txt(c, sub, 0, -300, 46, {color:'#F4F1E8', stroke:false, shadow:false, ls:6, font:FC, weight:900});
}
function drawDepthPole(c){
  c.lineWidth = 8; c.strokeStyle = '#1a1a1a';
  for (let i = 0; i < 10; i++){ c.fillStyle = i%2 ? '#E8231B' : '#FFFFFF'; c.fillRect(-18, -i*100-100, 36, 100); c.strokeRect(-18, -i*100-100, 36, 100); }
}

// ---------- rig (3D lattice derrick on a barge platform) ----------
const DERRICK = (()=>{const L=[]; const lv=[1.4,4,7,10,13,16,19]; const w=h=>lerp(2.7,.65,(h-1.4)/(19-1.4));
  for (let i=0;i<lv.length;i++){const h=lv[i], a=w(h); const P=[[-a,h,-a],[a,h,-a],[a,h,a],[-a,h,a]]; for(let k=0;k<4;k++) L.push([P[k],P[(k+1)%4],i===0?.32:.16]);
    if(i<lv.length-1){const h2=lv[i+1], b=w(h2); const Q2=[[-b,h2,-b],[b,h2,-b],[b,h2,b],[-b,h2,b]]; for(let k=0;k<4;k++){L.push([P[k],Q2[k],.28]); L.push([P[k],Q2[(k+1)%4],.11]);}}}
  return L;})();
function drawRig(c, st, pos, yaw, tilt, t){
  const T = p => xf(p, pos, yaw, 0, tilt);
  // pilings (only visible while above water)
  // platform deck
  meshDraw(c, boxV(10, 1.4, 10, 0).map(T), boxF('#5E6670', '#3E454D', '#4A525B'), {lw:.05});
  // shack + generator + pipe rack
  meshDraw(c, boxV(3.6, 2.8, 3, 1.4).map(p=>T([p[0]+3, p[1], p[2]+3])), boxF('#E9E3D3', '#D8CDB5', '#C9BFA8'), {lw:.05});
  meshDraw(c, boxV(3.8, .4, 3.4, 4.2).map(p=>T([p[0]+3, p[1], p[2]+3])), boxF('#2E6FB7', '#245C99'), {lw:.05});
  meshDraw(c, boxV(2.6, 1.6, 1.8, 1.4).map(p=>T([p[0]-3.2, p[1], p[2]+3.4])), boxF('#F4C430', '#D9A91E'), {lw:.05});
  for (let i = 0; i < 5; i++) line3(c, T([-4.2, 1.7+i*.001, -3.8+i*.45]), T([-1.2, 1.7, -3.8+i*.45]), .32, '#8E9AA6');
  // derrick, red & white bands
  DERRICK.forEach(([a,b,w],i)=>{ const hh=(a[1]+b[1])/2; line3(c, T(a), T(b), w+.14, '#151515'); line3(c, T(a), T(b), w, Math.floor(hh/3)%2 ? '#E8231B' : '#F4F1E8'); });
  // crown block + flag
  meshDraw(c, boxV(1.8, 1, 1.8, 19).map(T), boxF('#F4C430', '#C99A1A'), {lw:.04});
  line3(c, T([0,20,0]), T([0,23,0]), .12, '#222');
  const fl = Math.sin(t*6)*.3; poly3(c, [T([0,23,0]), T([2.2,22.6+fl*.3,0]), T([0,22,0])], '#E8231B', '#151515', 2);
  // drill string down the middle
  line3(c, T([0,19,0]), T([0,1.5,0]), .3, '#3A3A3A');
}

// ---------- the big draw ----------
function drawLakeWorld(c, st, extra){
  const t = st.t;
  withRoll(c, c=>{
    // sky
    const hy = horizonY();
    const g = c.createLinearGradient(0, hy-1600, 0, hy); g.addColorStop(0, '#3D9BE9'); g.addColorStop(.7, '#8FD0FF'); g.addColorStop(1, '#D9F1FF');
    c.fillStyle = g; c.fillRect(-600, -1200, W+1200, H+2400);
    // sun
    const sp = proj(V3.add(CAM.p, [-900, 700, -1500])); if (sp){ glow(c, sp.x, sp.y, 420, 'rgba(255,250,215,.85)'); c.fillStyle = '#FFFBEA'; c.beginPath(); c.arc(sp.x, sp.y, 70, 0, TAU); c.fill(); }
    // distant ground under horizon
    c.fillStyle = '#7DB047'; c.fillRect(-600, hy, W+1200, H*3); c.fillStyle = 'rgba(200,235,255,.55)'; c.fillRect(-600, hy-6, W+1200, 14);
    // clouds (far billboards, behind everything)
    for (const cl of CLOUDS) bb(c, V3.add([cl.p[0], cl.p[1], cl.p[2]], [Math.sin(t*.05+cl.seed)*30, 0, 0]), c=>drawCloud(c, cl.seed), {minPx:.1});
    // ground
    const G = []; for (let i = 0; i < 40; i++){ const a = i/40*TAU; G.push([Math.cos(a)*2600, 0, Math.sin(a)*2600]); }
    poly3(c, G, '#6DB33F');
    // fields
    for (const f of FIELDS){
      const cs=Math.cos(f.yaw), sn=Math.sin(f.yaw), P=[[-f.w/2,-f.d/2],[f.w/2,-f.d/2],[f.w/2,f.d/2],[-f.w/2,f.d/2]].map(([u,v])=>[f.x+u*cs-v*sn, 0, f.z+u*sn+v*cs]);
      poly3(c, P, f.col);
      if (f.rows) for (let k = 1; k < 6; k++){ const v = -f.d/2 + k*f.d/6; line3(c, [f.x+(-f.w/2)*cs-v*sn,0,f.z+(-f.w/2)*sn+v*cs], [f.x+(f.w/2)*cs-v*sn,0,f.z+(f.w/2)*sn+v*cs], .9, 'rgba(60,110,40,.45)'); }
    }
    // road
    poly3(c, [[171,0,-2600],[179,0,-2600],[179,0,2600],[171,0,2600]], '#5B5F63');
    for (let z = -600; z < 600; z += 14) line3(c, [175,0.01,z], [175,0.01,z+6], .35, '#F4D35E');
    // island hill (salt dome) — stacked terraces
    for (let k = 0; k < 7; k++){ const rr = 34 - k*4.2, yy = k*1.15, P = []; for (let i = 0; i < 28; i++){ const a=i/28*TAU; P.push([ISL[0]+Math.cos(a)*rr*1.25, yy, ISL[2]+Math.sin(a)*rr]); } poly3(c, P, k%2 ? '#5FA83B' : '#69B544', 'rgba(40,80,30,.35)', 1.5); }
    // canal
    const d = [Math.cos(CANAL_A), Math.sin(CANAL_A)], n = [-d[1], d[0]], r0 = lakeR(CANAL_A) - 6;
    const cw = CANAL_W;
    const canal = [[d[0]*r0+n[0]*cw,0,d[1]*r0+n[1]*cw],[d[0]*2600+n[0]*cw,0,d[1]*2600+n[1]*cw],[d[0]*2600-n[0]*cw,0,d[1]*2600-n[1]*cw],[d[0]*r0-n[0]*cw,0,d[1]*r0-n[1]*cw]];
    poly3(c, canal.map(p=>[p[0]+n[0]*1.6*Math.sign(V3.dot([p[0],0,p[2]],[n[0],0,n[1]])),0,p[2]+n[1]*1.6*Math.sign(V3.dot([p[0],0,p[2]],[n[0],0,n[1]]))]), '#B99B6B');
    poly3(c, canal, '#3FA0C4');
    // canal flow chevrons (+1 = towards the gulf, -1 = backwards into the lake)
    if (st.canalFlow){ for (let k = 0; k < 26; k++){ const s = (((k*9 + t*st.canalFlow*-12) % 234) + 234) % 234 + r0 + 4; const pL=[d[0]*s+n[0]*4,0.02,d[1]*s+n[1]*4], pR=[d[0]*s-n[0]*4,0.02,d[1]*s-n[1]*4], tip=[d[0]*(s-3.5*Math.sign(st.canalFlow)),0.02,d[1]*(s-3.5*Math.sign(st.canalFlow))]; line3(c,pL,tip,.7,'rgba(255,255,255,.85)'); line3(c,pR,tip,.7,'rgba(255,255,255,.85)'); } }
    else { for (let k = 0; k < 18; k++){ const s = r0 + 8 + k*13 + (t*1.2)%13; line3(c, [d[0]*s+n[0]*2,0.02,d[1]*s+n[1]*2], [d[0]*(s+3)+n[0]*2,0.02,d[1]*(s+3)+n[1]*2], .3, 'rgba(255,255,255,.5)'); } }
    // shore ring (mud/sand)
    const shore = [], lake = [];
    for (let i = 0; i < LAKE_K; i++){ const a = i/LAKE_K*TAU, r = lakeR(a); shore.push([Math.cos(a)*(r+3.2),0,Math.sin(a)*(r+3.2)]); lake.push([Math.cos(a)*r,0,Math.sin(a)*r]); }
    poly3(c, shore, '#C9AE78');
    const uw = waterLevelU(st);
    if (uw > 0.001){
      // crater walls above the water line
      const K = 12, N = 48, quads = [];
      for (let k = 0; k < K; k++){ const u0 = k/K, u1 = (k+1)/K; if (u0 >= uw) break; const uu1 = Math.min(u1, uw);
        for (let i = 0; i < N; i++){ const a0 = i/N*TAU, a1 = (i+1)/N*TAU;
          const P = [[a0,u0],[a1,u0],[a1,uu1],[a0,uu1]].map(([a,u])=>[Math.cos(a)*lakeR(a)*rho(u), cy(u), Math.sin(a)*lakeR(a)*rho(u)]);
          const z = toCam(P[0])[2] + toCam(P[2])[2];
          const lit = Math.cos(a0 - 2.4)*.16;
          quads.push({P, z, col: k > 7 ? shade('#CFC6B4', lit - (k-8)*.05) : shade(k%2 ? '#8A6844' : '#7B5B3B', lit - k*.025)}); } }
      quads.sort((a,b)=>b.z-a.z); for (const q of quads) poly3(c, q.P, q.col, q.col, 1.2);
    } else {
      poly3(c, lake, '#3A9FC6');
    }
    // water disc + whirlpool funnel
    const yw = cy(uw);
    const disc = []; for (let i = 0; i < LAKE_K; i++){ const a=i/LAKE_K*TAU, r=lakeR(a)*rho(uw); disc.push([Math.cos(a)*r, yw, Math.sin(a)*r]); }
    if (uw > 0.001) poly3(c, disc, mixc('#3A9FC6', '#5E5A44', clamp(uw*1.2)));
    // shimmering highlights on calm water
    if (st.whirl < .2 && uw < .02){ for (let i = 0; i < 46; i++){ const a=(i*2.399)%TAU, r=lakeR(a)*((i*0.137)%0.9+.05); const x=Math.cos(a)*r+Math.sin(t*.3+i)*1.5, z=Math.sin(a)*r; const w=.6+((i*7)%5)*.25; line3(c,[x-w*1.6,0.03,z],[x+w*1.6,0.03,z],.18,'rgba(255,255,255,.55)'); } }
    if (st.whirl > 0){
      const J = 9; for (let j = 0; j < J; j++){ const q = j/J; const P = []; for (let i = 0; i < 40; i++){ const a=i/40*TAU, rr=lakeR(a)*rho(uw)*(1-q*.97); P.push([Math.cos(a)*rr, surfY(st, Math.cos(a)*rr, Math.sin(a)*rr), Math.sin(a)*rr]); }
        poly3(c, P, mixc('#3A9FC6', '#0B2A3C', Math.pow(q, 1.3)*clamp(st.whirl*1.4))); }
      const hr = 3.2*st.whirl; const Hh = []; for (let i = 0; i < 24; i++){ const a=i/24*TAU; Hh.push([Math.cos(a)*hr, surfY(st,0,0)-.5, Math.sin(a)*hr]); } poly3(c, Hh, '#04121A');
      // foam spiral arms
      for (let arm = 0; arm < 5; arm++){ const P = []; for (let s = 0; s <= 30; s++){ const q=s/30; const a = arm*TAU/5 + q*5.2 + st.spin; const rr = lakeR(a)*rho(uw)*(1 - q*.95); P.push([Math.cos(a)*rr, surfY(st, Math.cos(a)*rr, Math.sin(a)*rr)+.05, Math.sin(a)*rr]); }
        c.globalAlpha = clamp(st.whirl*1.5)*.9; polyline3(c, P, .9, '#EAF7FF'); c.globalAlpha = 1; }
    }
    // lily pads
    if (st.pads > 0 && uw < .01){ for (const p of PADS){ const P=[]; for(let i=0;i<10;i++){const a=i/10*TAU+(i===0?0:0); P.push([p.x+Math.cos(a)*p.r, .02, p.z+Math.sin(a)*p.r]);} c.globalAlpha=st.pads; poly3(c, P, '#4E9B3A', '#2C5E22', 1.5); if(p.f){const f=proj([p.x,.15,p.z]); if(f&&f.s>8){c.fillStyle='#FF9EC4'; c.beginPath(); c.arc(f.x,f.y,f.s*.35,0,TAU); c.fill();}} c.globalAlpha=1; } }
    // ---------- queued objects ----------
    const near = (p, lim) => { const q = toCam(p); return q[2] > NEAR && q[2] < lim ? q[2] : -1; };
    for (const tr of TREES){
      let p = tr.p, tilt = 0, hide = false;
      if (st.collapse > 0 && tr.a > -0.9 && tr.a < 0.6 && tr.r < lakeR(tr.a) + 40){
        const k = clamp((st.collapse*1.6 - (tr.r - lakeR(tr.a))/40*.6 - (tr.seed%1)*.2));
        if (k > 0){ const u = Math.min(1, k); p = [Math.cos(tr.a)*lerp(tr.r, lakeR(tr.a)*.3, easeIn(u)), lerp(0, -CRATER_D*.8, easeIn(u)), Math.sin(tr.a)*lerp(tr.r, lakeR(tr.a)*.3, easeIn(u))]; tilt = u*1.3; if (u >= 1) hide = true; }
      }
      if (tr.wet && uw > .02){ const u = clamp(uw*3); p = [p[0], -u*10, p[2]]; tilt = u*.6; if (u >= 1) hide = true; }
      if (hide) continue;
      const z = near(p, 900); if (z < 0) continue;
      qpush(z, c=>bb(c, p, c=>{ if (tilt) c.rotate(tilt); tr.kind === 'oak' ? drawOak(c, tr.seed, tr.s*1.25) : drawCypress(c, tr.seed, tr.s*1.15); }));
    }
    for (const f of FAR){ const z = near(f.p, 2400); if (z < 0) continue; qpush(z, c=>bb(c, f.p, c=>f.kind==='oak'?drawOak(c,f.seed,f.s*1.3):drawCypress(c,f.seed,f.s*1.2), {minPx:.15})); }
    for (const r of REEDS){ if (uw > .05 && r.a > -1 && r.a < 1) {} const z = near(r.p, 160); if (z < 0) continue; qpush(z, c=>bb(c, r.p, c=>{c.scale(r.s,r.s); drawReeds(c, r.seed, t);})); }
    for (const tf of TUFTS){ const p=[tf[0],0,tf[2]]; const z = near(p, 70); if (z < 0) continue; qpush(z, c=>{ const pp = proj(p); if(!pp) return; const k = pp.s/100; c.strokeStyle = tf[3] < .5 ? '#4E9A2E' : '#7CC243'; c.lineWidth = Math.max(1, 7*k); c.lineCap='round'; c.beginPath(); for (const dx of [-14, 0, 14]){ c.moveTo(pp.x+dx*k, pp.y); c.lineTo(pp.x+dx*k*2.2+Math.sin(t*2+tf[3]*9)*4*k, pp.y-(28+tf[3]*20)*k); } c.stroke(); }); }
    for (const e of EGRETS){ const z = near(e.p, 200); if (z < 0) continue; qpush(z, c=>bb(c, e.p, c=>drawEgret(c, t, e.ph))); }
    if (uw < .01 && st.whirl < .15) for (const dk of DUCKS){ const p=[dk.x+Math.sin(t*.2+dk.ph)*3, 0, dk.z+Math.cos(t*.2+dk.ph)*3]; const z = near(p, 220); if (z < 0) continue; qpush(z, c=>bb(c, p, c=>drawDuck(c, dk.col, t, dk.ph))); }
    for (const b of BIRDS){ const a = t*.12*b.sp + b.ph; const p = [b.o[0]+Math.cos(a)*60, b.o[1]+Math.sin(t*.7+b.ph)*2, b.o[2]+Math.sin(a)*60]; const z = near(p, 600); if (z < 0) continue; qpush(z, c=>bb(c, p, c=>drawBird(c, Math.sin(t*9+b.ph)))); }
    // houses / barns
    for (const [x,y,z0,yaw,wall,roof] of HOUSES){ const p=[x,0,z0]; const z = near(p, 2000); if (z < 0) continue; qpush(z, c=>{ box3(c, p, [14,7,10], [wall, wall], {yaw, lw:.06}); prismRoof(c, [x,7,z0], 15.5, 5, 11.5, roof, wall, {yaw, lw:.06}); }); }
    // mansion on the island + salt mine headframe and mill
    { const p=[ISL[0]-6, 8, ISL[2]-4]; const z = near(p, 2400); if (z > 0) qpush(z, c=>{ box3(c, p, [18,7,12], ['#FFFFFF','#F1ECE2','#E6DFD2'], {lw:.06}); prismRoof(c, [p[0],15,p[2]], 19.5, 4.5, 13.5, '#B23A2E', '#FFFFFF', {lw:.06}); for (let i=0;i<5;i++) line3(c,[p[0]-7+i*3.5,8,p[2]+6.2],[p[0]-7+i*3.5,15,p[2]+6.2],.5,'#FFFFFF'); }); }
    { const hp=[ISL[0]+18, 3.5, ISL[2]+22]; const z = near(hp, 2400); if (z > 0) qpush(z, c=>{ box3(c, [hp[0]+9,3.5,hp[2]+3], [14,9,10], ['#9AA3AB','#7F8890','#8C959D'], {lw:.06}); prismRoof(c, [hp[0]+9,12.5,hp[2]+3], 15, 3, 11, '#6B747C', '#8C959D', {lw:.06});
      const L=[[-2.5,0,-2.5],[2.5,0,-2.5],[2.5,0,2.5],[-2.5,0,2.5]]; for (const q of L){ line3(c, V3.add(hp,q), V3.add(hp,[q[0]*.4,26,q[2]*.4]), .5, '#3A3F44'); } for (let h=4;h<26;h+=5.5){ const s=lerp(1,.4,h/26)*2.5; poly3(c,[[hp[0]-s,hp[1]+h,hp[2]-s],[hp[0]+s,hp[1]+h,hp[2]-s],[hp[0]+s,hp[1]+h,hp[2]+s],[hp[0]-s,hp[1]+h,hp[2]+s]],null,'#3A3F44',2); }
      const wh = proj(V3.add(hp,[0,27,0])); if (wh){ c.fillStyle='#E8231B'; c.strokeStyle='#151515'; c.lineWidth=Math.max(2,wh.s*.2); c.beginPath(); c.arc(wh.x, wh.y, wh.s*1.6, 0, TAU); c.fill(); c.stroke(); } }); }
    // dock on east shore
    { const p=[lakeR(-.6)*Math.cos(-.6)+1, .4, lakeR(-.6)*Math.sin(-.6)]; const z=near(p,1500); if(z>0) qpush(z, c=>box3(c, p, [14,.8,4], ['#9B7A52','#7B5E3D'], {yaw:.6+Math.PI/2, lw:.05})); }
    // pickup on the road
    { const p=[175, 0, ((t*14)%300)-150]; const z=near(p,900); if(z>0) qpush(z, c=>{ box3(c,[p[0],.7,p[2]],[2.2,1.2,5],['#2E6FB7','#245C99'],{lw:.05}); box3(c,[p[0],1.9,p[2]-.6],[2,1.1,2.2],['#2E6FB7','#9CD3F0'],{lw:.05}); }); }
    // depth pole near rig
    if (uw < .01 && st.whirl < .3){ const p=[-9, 0, 9]; const z=near(p,500); if (z>0) qpush(z, c=>bb(c, p, c=>drawDepthPole(c))); }
    // sign
    if (extra && extra.sign){ const p = extra.sign; const z=near(p,500); if(z>0) qpush(z, c=>bb(c, p, c=>drawSign(c, 'LAKE PEIGNEUR', 'LOUISIANA'))); }
    // RIG
    if (st.rig.k < 1){ const k = st.rig.k; let pos=[0, surfY(st,0,0), 0], yaw=.4, tilt=0;
      if (k > 0){ pos = [Math.sin(k*9)*k*3, surfY(st,0,0) - Math.pow(k,1.6)*40, Math.cos(k*9)*k*3]; yaw = .4 + k*7; tilt = k*1.1; }
      const z = near(pos, 3000); if (z > 0) qpush(z, c=>{ drawRig(c, st, pos, yaw, tilt, t);
        // crew on deck
        if (k < .15 && !(st.crew.hide)) { const cr = st.crew; const T2 = q=>xf(q, pos, yaw, 0, tilt);
          [['boss',[-2.2,1.4,-1.5]],['rough1',[1.6,1.4,-2.6]],['rough2',[-3.6,1.4,1.4]]].forEach(([who,q],i)=>{ const jp = cr.jump ? Math.max(0, Math.sin(t*9+i)*.3) : 0; bbToon(c, V3.add(T2(q),[0,jp,0]), who, Object.assign({expr:cr.expr, talk:0, armR:cr.armR||'down', armL:cr.armL||'down', blink:(t+i)%3.4>3.28, look:cr.look||[0,0], tilt:Math.sin(t*2+i)*.04}, cr.pose&&cr.pose[i]||{})); }); }
      }); }
    // BARGES
    BARGES.forEach((b,i)=>{
      let p=[b.x, surfY(st,b.x,b.z), b.z], yaw=b.yaw, tilt=0, vis=true;
      const k = st.barges ? st.barges[i] : 0;
      if (k > 0){ p = spiralPos(st, b.x, b.z, Math.min(k,1), 1.2); yaw = b.yaw + k*5; tilt = k*.9; if (k >= 1) vis = false; }
      if (st.popped > i){ const pk = clamp((t - st.popT[i])/.5); p = [-6 + (i%5)*7.5 + (i>4?3:0), lerp(-4, 0, easeBack(pk)) + Math.sin(t*2+i)*.15, -10 + Math.floor(i/5)*11 + (i%2)*2]; yaw = b.yaw + i; tilt = (1-pk)*.6; vis = true; }
      if (!vis) return;
      const z = near(p, 3000); if (z < 0) return;
      qpush(z, c=>{ box3(c, p, [8,1.6,3.2], ['#5A5A5A', b.col, shade(b.col,-.15)], {yaw, tiltZ:tilt, y0:-.4, lw:.05}); box3(c, xf([0,1.2,0],p,yaw,0,tilt), [6,1.2,2.4], ['#E8E2D0','#CFC8B4'], {yaw, tiltZ:tilt, lw:.04}); });
    });
    // TUGBOAT
    if (st.tug.k < 1){ let p=[36, 0, 30], k=st.tug.k; if (k>0) p = spiralPos(st, 36, 30, k, 1); else p[1]=surfY(st,36,30);
      const z=near(p,3000); if(z>0) qpush(z, c=>bb(c, p, c=>{ c.rotate(k*1.4 + Math.sin(t*2)*.03); c.scale(1.1,1.1); drawTug(c,t); })); }
    // FISHERMAN
    if (!st.fisher.hide){ const F = st.fisher; const p=[F.x, (uw>.01?cy(uw):surfY(st,F.x,F.z)), F.z]; const z=near(p,1500);
      if (z>0) qpush(z, c=>{ const pp = proj(p); if(!pp) return; const k = pp.s/100; const bob = Math.sin(t*2.2)*4*k;
        c.save(); c.translate(pp.x, pp.y+bob); c.scale(k, k); c.rotate(Math.sin(t*1.6)*.025 + (F.tip||0));
        drawJonBoat(c, true);
        const row = F.row ? Math.sin(t*F.row*TAU) : 0;
        toon(c, 'fisher', 30, -16, 2.7/TOON_H*100, {expr:F.expr, talk:F.talk||0, armR:F.row?mixArm('fwd','up',.5+.5*row):(F.armR||'fwd'), armL:F.row?mixArm('fwd','up',.5-.5*row):(F.armL||'down'), look:F.look, blink:(t%3.9)>3.78, sweat:F.sweat?t:0, noShadow:true, tilt:F.headTilt||0});
        if (!F.row && F.rod !== false){ c.strokeStyle='#1a1a1a'; c.lineWidth=7; c.beginPath(); c.moveTo(60,-150); c.lineTo(300,-430); c.stroke(); c.strokeStyle='#6B4A2E'; c.lineWidth=4; c.stroke(); c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=2; c.beginPath(); c.moveTo(300,-430); c.quadraticCurveTo(420,-200,470,-6+Math.sin(t*3)*6); c.stroke(); c.fillStyle='#E8231B'; c.beginPath(); c.arc(470,-6+Math.sin(t*3)*6,12,Math.PI,0); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(470,-6+Math.sin(t*3)*6,12,0,Math.PI); c.fill(); }
        drawJonBoat(c, false);
        c.restore(); }); }
    if (extra && extra.objs) extra.objs(c, near);
    qflush(c);
    // spray around the funnel when violent
    if (st.whirl > .5){ for (let i = 0; i < 60; i++){ const a = i*2.4 + st.spin*1.3, r = 4 + (i%7)*1.4; const p = [Math.cos(a)*r, surfY(st, Math.cos(a)*r, Math.sin(a)*r) + ((t*3+i*.37)%1)*4, Math.sin(a)*r]; const pp = proj(p); if (pp){ c.fillStyle='rgba(235,248,255,.85)'; c.beginPath(); c.arc(pp.x, pp.y, Math.max(1.5, pp.s*.25), 0, TAU); c.fill(); } } }
    if (extra && extra.after) extra.after(c);
  });
}
