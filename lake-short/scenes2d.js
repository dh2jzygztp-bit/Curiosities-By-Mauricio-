'use strict';
// ============================================================
//  2D scenes: macro drill (hook), parchment map, cross-section.
// ============================================================
const R2D = mulberry32(1228);
const ROCKS = Array.from({length:60},()=>({x:R2D()*1300-110, y:R2D()*4000, r:10+R2D()*40, c:R2D()}));
const CHIPS = Array.from({length:40},()=>({a:R2D()*TAU, v:300+R2D()*600, p:R2D(), r:6+R2D()*12}));

// ---------- macro: the drill bit chewing down through the ground ----------
function sceneMacro(c, lt, t, o = {}){
  const sh = shake(t, [0.05, 0.9], 14, .5);
  c.save(); c.translate(sh.x, sh.y);
  c.translate(540, 960); c.rotate(Math.sin(lt*1.3)*.04 + (o.roll||0)); c.scale(1+lt*.08, 1+lt*.08); c.translate(-540, -960);
  // strata scrolling upward (we are descending)
  const off = (lt*900) % 400;
  const cols = ['#8B5E3C','#7A5233','#A0714A','#6E4A2D','#B08356','#5E3F26'];
  for (let i = -1; i < 7; i++){ const y = i*400 - off; c.fillStyle = cols[(i + Math.floor(lt*900/400)) % 6 < 0 ? 0 : (i + Math.floor(lt*900/400)) % 6]; c.fillRect(-200, y, W+400, 402);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-200, y); for (let x = -200; x < W+260; x += 60) c.lineTo(x, y + Math.sin(x*.02+i)*16); c.stroke(); }
  for (const r of ROCKS){ const y = ((r.y - lt*900) % 4000 + 4000) % 4000 - 200; if (y > 2100) continue; c.fillStyle = r.c < .5 ? '#C9B79C' : '#4A3220'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 5; c.beginPath(); c.ellipse(r.x, y, r.r*1.3, r.r, r.c*3, 0, TAU); c.fill(); c.stroke(); }
  // bore hole (dark channel above the bit)
  c.fillStyle = '#2A1B10'; c.fillRect(390, -200, 300, 1300);
  // the bit
  c.save(); c.translate(540, 1180 + Math.sin(lt*40)*6); c.scale(2.3, 2.3); drawBit(c, t); c.restore();
  // chips flying
  for (const ch of CHIPS){ const k = (lt*1.6 + ch.p) % 1; const x = 540 + Math.cos(ch.a)*ch.v*k, y = 1250 + Math.sin(ch.a)*ch.v*k*.6 + 600*k*k; c.fillStyle = '#C9A77E'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, ch.r*(1-k*.5), 0, TAU); c.fill(); c.stroke(); }
  // headlamp light cone from above
  const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(380, -100); c.lineTo(700, -100); c.lineTo(900, 1300); c.lineTo(180, 1300); c.closePath(); c.fill();
  c.restore();
}

// ---------- parchment map of Louisiana ----------
const LA = [[-94.04,33.02],[-91.17,33.0],[-91.05,32.6],[-91.3,32.1],[-91.6,31.6],[-91.55,31.0],[-89.73,31.0],[-89.6,30.6],[-89.6,30.18],[-89.4,30.05],[-89.7,29.75],[-89.3,29.4],[-89.0,29.2],[-89.4,28.95],[-89.9,29.3],[-90.2,29.08],[-90.7,29.1],[-91.3,29.25],[-91.8,29.5],[-92.3,29.55],[-93.0,29.75],[-93.8,29.72],[-93.9,30.05],[-93.7,30.4],[-93.6,31.0],[-94.04,31.99]];
const mapXY = ([lon,lat]) => [(lon+95.0)*185 + 40, (33.6-lat)*215 + 300];
function sceneMap(c, lt, t, o = {}){
  const zoomK = ease(prog(lt, 1.35, 2.0));
  const pin = mapXY([-91.98, 30.0]);
  c.save();
  c.translate(540, 960); c.scale(lerp(1.0, 3.2, zoomK), lerp(1.0, 3.2, zoomK)); c.rotate(lerp(-.03, .06, zoomK));
  c.translate(-lerp(540, pin[0], zoomK), -lerp(960, pin[1], zoomK));
  // sea
  c.fillStyle = '#8FD3CF'; c.fillRect(-500, -500, W+1000, H+1000);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4;
  for (let i = 0; i < 26; i++){ const y = 1100 + i*40; c.beginPath(); for (let x = -400; x < W+400; x += 40) c.lineTo(x, y + Math.sin(x*.02 + i + lt)*8); c.stroke(); }
  // neighbours (land above the coast)
  const coast = LA.slice(9, 23).map(mapXY);
  c.fillStyle = '#E9D9A6'; c.beginPath(); c.moveTo(-500, -500); c.lineTo(W+500, -500); c.lineTo(W+500, coast[0][1]-40); coast.forEach(p=>c.lineTo(p[0], p[1]+(p[0]>800?-10:0))); c.lineTo(-500, coast[coast.length-1][1]); c.closePath(); c.fill();
  // texas/mississippi tints
  c.fillStyle = '#D9C6E8'; c.fillRect(-500, -500, mapXY([-94.04,0])[0]+500, H+600);
  c.fillStyle = '#F4C7A1'; c.fillRect(mapXY([-89.73,0])[0], -500, 900, mapXY([0,30.25])[1]+500);
  c.fillStyle = '#CDE3B0'; c.fillRect(mapXY([-94.04,0])[0], -500, mapXY([-91.17,0])[0]-mapXY([-94.04,0])[0]+400, mapXY([0,33.02])[1]+500);
  // Louisiana
  c.beginPath(); LA.map(mapXY).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath();
  c.fillStyle = '#F7E27C'; c.fill(); c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#6B4A2E'; c.stroke();
  c.save(); c.clip(); c.strokeStyle = 'rgba(107,74,46,.12)'; c.lineWidth = 10; for (let i = -40; i < 60; i++){ c.beginPath(); c.moveTo(i*40, 0); c.lineTo(i*40+900, 1900); c.stroke(); } c.restore();
  // Mississippi river
  c.strokeStyle = '#4FA7D8'; c.lineWidth = 9; c.beginPath(); [[-91.15,33.0],[-91.1,32.4],[-91.45,31.8],[-91.6,31.1],[-91.3,30.6],[-90.9,30.2],[-90.1,29.95],[-89.6,29.5],[-89.2,29.1]].map(mapXY).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke();
  // compass rose
  c.save(); c.translate(900, 470); c.rotate(lt*.2); c.fillStyle = '#6B4A2E'; for (let i = 0; i < 4; i++){ c.rotate(Math.PI/2); c.beginPath(); c.moveTo(0, -80); c.lineTo(14, 0); c.lineTo(-14, 0); c.closePath(); c.fill(); } c.restore();
  txt(c, 'N', 900, 370, 40, {color:'#6B4A2E', stroke:'#F4EBD3', strokeW:8});
  // labels
  const lab = (s, ll, size, col='#6B3E1E') => { const p = mapXY(ll); txt(c, s, p[0], p[1], size, {font:FS, weight:900, color:col, stroke:'#F4EBD3', strokeW:size*.22, ls:3}); };
  lab('TEXAS', [-94.6, 31.4], 46, '#5E3F7A'); lab('ARKANSAS', [-92.6, 33.35], 42, '#3F6B2A'); lab('MISSISSIPPI', [-89.5, 31.9], 42, '#9A4A1E');
  lab('LOUISIANA', [-92.4, 31.4], 64); lab('GULF OF MEXICO', [-91.6, 28.7], 40, '#2E6B78');
  const no = mapXY([-90.07,29.95]); c.fillStyle='#6B3E1E'; c.beginPath(); c.arc(no[0], no[1], 10, 0, TAU); c.fill(); txt(c, 'New Orleans', no[0]+10, no[1]+38, 30, {font:FS, weight:900, color:'#6B3E1E', stroke:'#F4EBD3', strokeW:6});
  // pin drop
  const pa = easeBack(prog(lt, .55, .9));
  if (pa > 0){ c.save(); c.translate(pin[0], pin[1] - (1-pa)*300); const ps = 1/lerp(1, 3.2, zoomK)*1.4;
    c.scale(ps, ps); c.fillStyle = '#E8231B'; c.strokeStyle = '#151515'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-40, -60, -60, -90, -60, -120); c.arc(0, -120, 60, Math.PI, 0); c.bezierCurveTo(60, -90, 40, -60, 0, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFF'; c.beginPath(); c.arc(0, -122, 24, 0, TAU); c.fill(); c.stroke(); c.restore();
    const pulse = (lt*1.5) % 1; c.strokeStyle = `rgba(232,35,27,${1-pulse})`; c.lineWidth = 6/lerp(1,3.2,zoomK); c.beginPath(); c.arc(pin[0], pin[1], 20 + pulse*60, 0, TAU); c.stroke(); }
  c.restore();
  // paper vignette edges (crisp, no blur)
  c.strokeStyle = '#6B4A2E'; c.lineWidth = 18; c.strokeRect(9, 9, W-18, H-18);
}

// ---------- cross-section: lake on top, salt dome and the mine below ----------
// world: x 0..1080, y=0 lake surface; 1 ft ≈ 1.15 px below the lake bed
const SEC_MINE_Y = 1480;
function ftToY(ft){ return 70 + ft*1.15; }
function sceneSection(c, lt, t, cam, st){
  c.save();
  c.translate(540, 960); c.rotate(cam.r||0); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  // sky + far trees
  const g = c.createLinearGradient(0, -900, 0, 0); g.addColorStop(0, '#5DB4F5'); g.addColorStop(1, '#CFEFFF'); c.fillStyle = g; c.fillRect(-1500, -1600, 4000, 1600);
  for (let i = -8; i < 20; i++){ c.fillStyle = i%2 ? '#3E7D32' : '#4E9A3E'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 5; c.beginPath(); c.arc(i*90, -12, 70 + (i*37)%30, Math.PI, 0); c.fill(); c.stroke(); }
  // ground layers
  const layers = [['#8B5E3C', 70], ['#9C6B45', 300], ['#7A5233', 560], ['#A57A4E', 820], ['#6E4A2D', 1100]];
  for (let i = 0; i < layers.length; i++){ const [col, y0] = layers[i]; const y1 = i < layers.length-1 ? layers[i+1][1] : 3000; c.fillStyle = col; c.beginPath(); c.moveTo(-1500, y0); for (let x = -1500; x <= 2600; x += 80) c.lineTo(x, y0 + Math.sin(x*.006 + i)*18); c.lineTo(2600, y1+40); c.lineTo(-1500, y1+40); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 6; c.stroke(); }
  for (const r of ROCKS){ const y = 120 + (r.y % 1700); c.fillStyle = 'rgba(40,25,15,.35)'; c.beginPath(); c.ellipse(r.x, y, r.r, r.r*.6, 0, 0, TAU); c.fill(); }
  // salt dome
  c.fillStyle = '#ECE6DA'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(-300, 3000); c.bezierCurveTo(-200, 1500, 80, 1080, 540, 1060); c.bezierCurveTo(1000, 1080, 1280, 1500, 1380, 3000); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(160,150,130,.35)'; c.lineWidth = 6; for (let i = 0; i < 9; i++){ c.beginPath(); c.moveTo(-100, 1200+i*110); c.quadraticCurveTo(540, 1080+i*110, 1180, 1200+i*110); c.stroke(); }
  txt(c, 'SALT DOME', 540, 1170, 46, {color:'#9A8F7A', stroke:false, shadow:false, ls:10, alpha:.8});
  // mine levels (room-and-pillar)
  for (const [y0, x0, x1] of [[SEC_MINE_Y, 180, 900], [SEC_MINE_Y+180, 120, 960]]){
    c.fillStyle = '#3A2E22'; c.fillRect(x0, y0, x1-x0, 110); c.strokeStyle = '#1a1a1a'; c.lineWidth = 6; c.strokeRect(x0, y0, x1-x0, 110);
    for (let x = x0+50; x < x1-40; x += 120){ c.fillStyle = '#E3DBCB'; c.fillRect(x, y0, 46, 110); c.strokeRect(x, y0, 46, 110); }
    for (let x = x0+100; x < x1-40; x += 120){ glow(c, x+10, y0+30, 50, 'rgba(255,210,120,.7)'); c.fillStyle = '#FFE9A8'; c.beginPath(); c.arc(x+10, y0+22, 7, 0, TAU); c.fill(); }
    for (let k = 0; k < 4; k++){ const mx = x0 + 120 + k*170 + Math.sin(t*.8+k)*20; toon(c, ['miner1','miner2','miner3','miner4'][k], mx, y0+108, .13, {expr: st.minerExpr||'neutral', lamp:1, walk: t*6+k, noShadow:true}); }
  }
  // shaft to the surface (east)
  c.fillStyle = '#3A2E22'; c.fillRect(940, -20, 40, SEC_MINE_Y+120); c.strokeStyle='#1a1a1a'; c.lineWidth=6; c.strokeRect(940, -20, 40, SEC_MINE_Y+120);
  // headframe on the hill
  c.strokeStyle = '#2B2B2B'; c.lineWidth = 8; c.beginPath(); c.moveTo(920, -10); c.lineTo(960, -200); c.lineTo(1000, -10); c.moveTo(930, -70); c.lineTo(990, -70); c.moveTo(940, -130); c.lineTo(980, -130); c.stroke(); c.fillStyle='#E8231B'; c.beginPath(); c.arc(960, -200, 16, 0, TAU); c.fill(); c.stroke();
  // lake water (exaggerated depth) + rig
  c.fillStyle = '#3A9FC6'; c.beginPath(); c.moveTo(60, 0); c.lineTo(860, 0); c.quadraticCurveTo(820, 70, 740, 70); c.lineTo(180, 70); c.quadraticCurveTo(100, 70, 60, 0); c.closePath(); c.fill(); c.strokeStyle = '#1a1a1a'; c.lineWidth = 6; c.stroke();
  c.strokeStyle='rgba(255,255,255,.6)'; c.lineWidth=4; for (let i=0;i<8;i++){ const x=120+i*90+Math.sin(t+i)*10; c.beginPath(); c.moveTo(x,14); c.lineTo(x+40,14); c.stroke(); }
  // rig (2D)
  c.save(); c.translate(540, 0); c.fillStyle = '#5E6670'; c.fillRect(-70, -24, 140, 24); c.strokeRect(-70, -24, 140, 24);
  c.lineWidth = 6; for (let k = 0; k < 7; k++){ const y = -24 - k*36, w0 = lerp(56, 14, k/7), w1 = lerp(56, 14, (k+1)/7); c.strokeStyle = k%2 ? '#E8231B' : '#F4F1E8'; c.beginPath(); c.moveTo(-w0, y); c.lineTo(-w1, y-36); c.moveTo(w0, y); c.lineTo(w1, y-36); c.moveTo(-w0, y); c.lineTo(w1, y-36); c.stroke(); }
  c.fillStyle='#F4C430'; c.fillRect(-18,-282,36,22); c.restore();
  // drill string
  const tipY = st.drillY;
  if (tipY > 0){ c.strokeStyle = '#151515'; c.lineWidth = 16; c.beginPath(); c.moveTo(540, -20); c.lineTo(540, tipY); c.stroke(); c.strokeStyle = '#8E9AA6'; c.lineWidth = 8; c.stroke();
    c.save(); c.translate(540, tipY); c.scale(.14, .14); drawBit(c, st.stuck ? 0 : t); c.restore();
    if (st.stuck){ for (let i = 0; i < 14; i++){ const a = i*.9 + t*7, r = 20 + ((t*6+i*.3)%1)*60; c.strokeStyle = '#FFD43B'; c.lineWidth = 5; c.beginPath(); c.moveTo(540+Math.cos(a)*r*.3, tipY+Math.sin(a)*r*.3); c.lineTo(540+Math.cos(a)*r, tipY+Math.sin(a)*r); c.stroke(); } } }
  c.restore();
}
