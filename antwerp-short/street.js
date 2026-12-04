'use strict';
// ============================================================
//  Antwerp diamond district street (day / night)
//  street runs along Z; facades at x = ±7.5; Diamond Centre on the right (x>0) around z = 0
// ============================================================
const RS = mulberry32(2003);
const FAC = 7.5;
const PALETTE = [['#B5523B','#8E3B2A'],['#C9A27E','#9C7A58'],['#E8E0D0','#B9AE98'],['#8E5A3C','#6B4029'],['#D7C9A8','#A99A78'],['#A94436','#7E2F24'],['#F0EBE1','#C6BCA8'],['#6E7B85','#515C64']];
const SHOPS = ['DIAMONDS','GOLD','JEWELRY','DIAMANT','BIJOUTERIE','GEMS','DIAMONDS','GOLD & SILVER','JUWELEN'];
const BUILD = [];
for (const side of [-1, 1]){
  let z = -170;
  while (z < 170){
    const w = 7 + RS()*6, h = 11 + RS()*10;
    const isDC = side > 0 && z < 0 && z + w > 0;
    if (isDC){ BUILD.push({side, z0:-9, z1:9, h:24, dc:true}); z = 9; continue; }
    const pal = PALETTE[Math.floor(RS()*PALETTE.length)];
    BUILD.push({side, z0:z, z1:z+w, h, col:pal[0], dk:pal[1], roof:['#5A4A44','#7A3E2E','#4E5560','#6B5A4E'][Math.floor(RS()*4)], gable:RS() < .45, shop:SHOPS[Math.floor(RS()*SHOPS.length)], awn:['#C0392B','#1F6F50','#2E4A7A','#7A2E5A','#D68910'][Math.floor(RS()*5)], lit:Array.from({length:40},()=>RS()<.55)});
    z += w;
  }
}
const BLOCKS = []; for (let i = 0; i < 160; i++){ const sx = RS() < .5 ? -1 : 1; const x = sx*(24 + RS()*190), z = (RS()-.5)*420; BLOCKS.push({p:[x, 0, z], s:[10+RS()*14, 9+RS()*14, 10+RS()*16], col:PALETTE[Math.floor(RS()*PALETTE.length)][0], roof:['#5A4A44','#7A3E2E','#4E5560','#6B5A4E','#8A4A36'][Math.floor(RS()*5)]}); }
const LAMPS = []; for (let z = -150; z <= 150; z += 17) for (const s of [-1, 1]) LAMPS.push([s*5.2, z + (s > 0 ? 8 : 0)]);
const STREES = []; for (let z = -140; z <= 140; z += 23) for (const s of [-1, 1]) if (!(s > 0 && Math.abs(z) < 12)) STREES.push({p:[s*6.3, 0, z + (s > 0 ? 11 : 0)], seed:Math.floor(RS()*1000), s:.75 + RS()*.2});
const WALK = Array.from({length:46}, (_, i)=>({who:WALKERS[i % WALKERS.length], x:(i%2 ? 1 : -1)*(5.4 + RS()*1.6), z0:RS()*240 - 120, v:(RS() < .5 ? -1 : 1)*(1.0 + RS()*.5), ph:RS()*10, stand:RS() < .22}));
const PIGEONS = Array.from({length:14}, ()=>({x:(RS()-.5)*7, z:(RS()-.5)*40, ph:RS()*6, flip:RS()<.5}));
const PARKED = [[-3.6, -40, '#C0392B'], [-3.6, -28, '#2E4A7A'], [3.6, 22, '#F4F4F4'], [3.6, 36, '#1F6F50'], [-3.6, 30, '#F4C430'], [3.6, -34, '#555B66'], [-3.6, 60, '#7A2E5A'], [3.6, -60, '#2E6FB7']];
const CLOUDS2 = Array.from({length:10}, (_, i)=>({p:[(RS()-.5)*900, 160 + RS()*120, -500 - RS()*600], s:1.6 + RS()*1.4, seed:i*17}));
const STARS = Array.from({length:120}, ()=>[RS()*W, RS()*H*.55, RS()]);

function wrapZ(z, a = -120, b = 120){ const L = b - a; return ((z - a) % L + L) % L + a; }

function facadeDetail(c, B, night, t){
  const x = B.side*FAC - B.side*.02, z0 = B.z0, z1 = B.z1, w = z1 - z0, sx = B.side;
  const at = (zz, y)=>[x, y, zz];
  // ground floor shop: glass + sign band + awning
  const g0 = z0 + .5, g1 = z1 - .5;
  poly3(c, [at(g0, .2), at(g1, .2), at(g1, 3.2), at(g0, 3.2)], night ? '#FFCF7A' : '#7FB5D6', '#1a1a1a', 2);
  if (!night){ polyG(c, [at(g0, .2), at(g1, .2), at(g1, 3.2), at(g0, 3.2)], at(g0, 3.2), at(g1, .2), [[0,'rgba(255,255,255,.55)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,.25)']]); }
  else glowQuad(c, at((g0+g1)/2, 1.6), 3.2, 'rgba(255,200,110,.35)');
  // shop interior hints: counter + shelves
  for (let k = 1; k < 4; k++){ const zz = g0 + (g1-g0)*k/4; line3(c, at(zz, .2), at(zz, 3.2), .05, night ? 'rgba(120,70,20,.5)' : 'rgba(40,70,100,.35)'); }
  poly3(c, [at(g0, 3.2), at(g1, 3.2), at(g1, 4.0), at(g0, 4.0)], '#1E2228', '#111', 2);
  onPlane(c, at(sx > 0 ? g0 : g1, 4.0), [0, 0, (sx > 0 ? 1 : -1)*(g1-g0)], [0, -.8, 0], 1000, 80, c=>{ c.font = '900 58px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = night ? '#FFE08A' : '#F4D35E'; c.fillText(B.shop, 500, 44); });
  // awning (slanted)
  const ay = 4.1, ad = sx*-1.3; const a0 = [x, ay, g0], a1 = [x, ay, g1], b1 = [x+ad, ay-.9, g1], b0 = [x+ad, ay-.9, g0];
  poly3(c, [a0, a1, b1, b0], B.awn, '#111', 2);
  for (let k = 0; k < 8; k += 2){ const f0 = k/8, f1 = (k+1)/8; poly3(c, [V3.lerp(a0,a1,f0), V3.lerp(a0,a1,f1), V3.lerp(b0,b1,f1), V3.lerp(b0,b1,f0)], 'rgba(255,255,255,.75)'); }
  // upper windows
  const floors = Math.floor((B.h - 5)/3.1), cols = Math.max(2, Math.floor(w/2.4));
  let n = 0;
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++){
    const zc = z0 + (k + .5)*w/cols, yb = 5 + f*3.1; const ww = .55, hh = .95;
    const lit = night ? B.lit[n % 40] : false; n++;
    poly3(c, [at(zc-ww-.12, yb-.14), at(zc+ww+.12, yb-.14), at(zc+ww+.12, yb+hh*2+.12), at(zc-ww-.12, yb+hh*2+.12)], night ? '#2A2F3A' : '#F4F1E8');
    poly3(c, [at(zc-ww, yb), at(zc+ww, yb), at(zc+ww, yb+hh*2), at(zc-ww, yb+hh*2)], lit ? '#FFD27A' : night ? '#1A2238' : '#8DC3E6', '#1a1a1a', 1.5);
    if (!night) polyG(c, [at(zc-ww, yb), at(zc+ww, yb), at(zc+ww, yb+hh*2), at(zc-ww, yb+hh*2)], at(zc-ww, yb+hh*2), at(zc+ww, yb), [[0,'rgba(255,255,255,.6)'],[.45,'rgba(255,255,255,0)'],[1,'rgba(20,60,90,.15)']]);
    line3(c, at(zc, yb), at(zc, yb+hh*2), .05, '#F4F1E8'); line3(c, at(zc-ww, yb+hh), at(zc+ww, yb+hh), .05, '#F4F1E8');
    if (lit && (n*7)%5 === 0) poly3(c, [at(zc-ww, yb+hh*.2), at(zc-ww*.2, yb+hh*.2), at(zc-ww*.2, yb+hh*1.6), at(zc-ww, yb+hh*1.6)], 'rgba(60,40,20,.55)');
  }
  // cornice
  poly3(c, [at(z0, B.h-.5), at(z1, B.h-.5), at(z1, B.h), at(z0, B.h)], shade(B.col, .25), '#111', 1.5);
}
function glowQuad(c, p, r, col){ const q = proj(p); if (!q) return; glow(c, q.x, q.y, r*q.s, col); }

function drawBuilding(c, B, night){
  const sx = B.side, x0 = sx*FAC, x1 = sx*(FAC + 14);
  const P = (x, y, z)=>[x, y, z];
  if (B.dc){
    // modern block: stone base, glass ribbons, canopy + sign
    const col = night ? '#5E6670' : '#C9CDD2';
    box3(c, [sx*(FAC+7), 0, 0], [14, B.h, B.z1-B.z0], ['#5E646C', col, shade(col,-.12)], {lw:.04});
    for (let f = 0; f < 6; f++){ const y = 5.2 + f*3.1; const pts = [P(x0-sx*.02, y, B.z0+.6), P(x0-sx*.02, y, B.z1-.6), P(x0-sx*.02, y+1.6, B.z1-.6), P(x0-sx*.02, y+1.6, B.z0+.6)];
      poly3(c, pts, night ? (f%2 ? '#FFD27A' : '#24324F') : '#5E9BC8', '#1a1a1a', 2);
      if (!night) polyG(c, pts, pts[3], pts[1], [[0,'rgba(255,255,255,.55)'],[.4,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,.2)']]); }
    // entrance
    poly3(c, [P(x0-sx*.02, 0, -3), P(x0-sx*.02, 0, 3), P(x0-sx*.02, 3.4, 3), P(x0-sx*.02, 3.4, -3)], night ? '#FFE3A0' : '#7FB5D6', '#111', 2);
    line3(c, P(x0-sx*.03, 0, 0), P(x0-sx*.03, 3.4, 0), .06, '#2B2F33');
    poly3(c, [P(x0, 3.6, -4), P(x0, 3.6, 4), P(x0-sx*2.2, 3.6, 4), P(x0-sx*2.2, 3.6, -4)], '#2B2F33', '#111', 2);
    onPlane(c, P(x0-sx*.04, 4.6, sx > 0 ? -7 : 7), [0, 0, (sx > 0 ? 14 : -14)], [0, -.9, 0], 1400, 90, c=>{ c.font = '900 76px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#0E1A2B'; c.strokeText('ANTWERP DIAMOND CENTRE', 700, 48); c.fillStyle = night ? '#9BD7FF' : '#FFFFFF'; c.fillText('ANTWERP DIAMOND CENTRE', 700, 48); });
    return;
  }
  const col = B.col; const side = shade(col, -.15);
  box3(c, [sx*(FAC+7), 0, (B.z0+B.z1)/2], [14, B.h, B.z1-B.z0], [B.roof, col, side], {lw:.04});
  if (B.gable){ // Flemish stepped gable on the street facade
    const w = B.z1 - B.z0, steps = 4, x = x0 - sx*.01; const pts = [];
    for (let k = 0; k <= steps; k++){ const zz = B.z0 + k*w/(2*steps+1), y = B.h + k*1.1; pts.push(P(x, y, zz)); pts.push(P(x, y, zz + w/(2*steps+1))); pts[pts.length-1][1] = y; }
    const L = []; for (let k = 0; k < steps; k++){ const a = B.z0 + k*w/(2*steps+1)*1.0; }
    const poly = [P(x, B.h, B.z0)]; const sw = w/(2*steps+1);
    for (let k = 0; k < steps; k++){ poly.push(P(x, B.h + (k+1)*1.05, B.z0 + k*sw)); poly.push(P(x, B.h + (k+1)*1.05, B.z0 + (k+1)*sw)); }
    poly.push(P(x, B.h + (steps+1)*1.05, B.z0 + steps*sw)); poly.push(P(x, B.h + (steps+1)*1.05, B.z1 - steps*sw));
    for (let k = steps-1; k >= 0; k--){ poly.push(P(x, B.h + (k+1)*1.05, B.z1 - (k+1)*sw)); poly.push(P(x, B.h + (k+1)*1.05, B.z1 - k*sw)); }
    poly.push(P(x, B.h, B.z1));
    poly3(c, poly, col, '#111', 2);
    const wq = [P(x-sx*.01, B.h+.8, (B.z0+B.z1)/2-.5), P(x-sx*.01, B.h+.8, (B.z0+B.z1)/2+.5), P(x-sx*.01, B.h+2.4, (B.z0+B.z1)/2+.5), P(x-sx*.01, B.h+2.4, (B.z0+B.z1)/2-.5)];
    poly3(c, wq, night ? '#FFD27A' : '#8DC3E6', '#111', 2);
  }
}

function drawStreetWorld(c, st){
  const t = st.t, night = !!st.night;
  withRoll(c, c=>{
    const hy = horizonY();
    const g = c.createLinearGradient(0, hy-1700, 0, hy);
    if (night){ g.addColorStop(0, '#060B1E'); g.addColorStop(.7, '#16244A'); g.addColorStop(1, '#2E3F6E'); }
    else { g.addColorStop(0, '#3D8FE0'); g.addColorStop(.7, '#8CCBF5'); g.addColorStop(1, '#DDF2FF'); }
    c.fillStyle = g; c.fillRect(-700, -1500, W+1400, H+3000);
    if (night){ for (const [x, y, k] of STARS){ c.fillStyle = `rgba(255,255,255,${.4+k*.6})`; c.fillRect(x, y + hy - 1100, 2 + k*2, 2 + k*2); }
      const mp = proj(V3.add(CAM.p, [120, 260, -700])); if (mp){ glow(c, mp.x, mp.y, 300, 'rgba(200,220,255,.35)'); c.fillStyle = '#F4F1DE'; c.beginPath(); c.arc(mp.x, mp.y, 70, 0, TAU); c.fill(); c.fillStyle = 'rgba(180,180,160,.5)'; c.beginPath(); c.arc(mp.x-20, mp.y-12, 14, 0, TAU); c.arc(mp.x+18, mp.y+20, 10, 0, TAU); c.fill(); } }
    else { for (const cl of CLOUDS2) bb(c, V3.add(cl.p, [Math.sin(t*.04 + cl.seed)*20, 0, 0]), c=>{ c.scale(cl.s, cl.s); drawCloud(c, cl.seed); }, {minPx:.05}); }
    // cathedral spire far down the street
    bb(c, [-2, 0, -420], c=>{ c.fillStyle = night ? '#1B2238' : '#B7B0A0'; c.strokeStyle = night ? '#0B0F1E' : '#7E7766'; c.lineWidth = 30;
      c.beginPath(); c.moveTo(-900, 0); c.lineTo(-900, -5200); c.lineTo(-600, -5600); c.lineTo(-400, -9800); c.lineTo(-200, -12300); c.lineTo(0, -12600); c.lineTo(200, -12300); c.lineTo(400, -9800); c.lineTo(600, -5600); c.lineTo(900, -5200); c.lineTo(900, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = night ? '#FFD27A' : '#E9E2CF'; c.beginPath(); c.arc(0, -6500, 340, 0, TAU); c.fill(); c.stroke(); }, {minPx:.02});
    // ground: road, tracks, sidewalks
    poly3(c, [[-400, 0, -600], [400, 0, -600], [400, 0, 600], [-400, 0, 600]], night ? '#2A2E36' : '#6E6A64');
    poly3(c, [[-4.6, .01, -600], [4.6, .01, -600], [4.6, .01, 600], [-4.6, .01, 600]], night ? '#23262D' : '#5E636B');
    // cobble hint stripes + tram rails
    for (const rx of [-2.1, -.9, .9, 2.1]){ line3(c, [rx, .02, -300], [rx, .02, 300], .09, night ? '#15171C' : '#3E434A'); line3(c, [rx, .025, -300], [rx, .025, 300], .04, night ? '#5E6470' : '#AEB4BC'); }
    for (let z = Math.floor((CAM.p[2]-60)/1.2)*1.2; z < CAM.p[2] + 60; z += 1.2) line3(c, [-4.5, .012, z], [4.5, .012, z], .02, night ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,.08)');
    for (const s of [-1, 1]){ poly3(c, [[s*4.6, .12, -600], [s*7.5, .12, -600], [s*7.5, .12, 600], [s*4.6, .12, 600]], night ? '#4A4E57' : '#B9B4AA'); line3(c, [s*4.6, .12, -300], [s*4.6, .12, 300], .12, night ? '#6E717A' : '#E6E1D6');
      for (let z = Math.floor((CAM.p[2]-50)/1.5)*1.5; z < CAM.p[2]+50; z += 1.5) line3(c, [s*4.7, .125, z], [s*7.45, .125, z], .025, night ? 'rgba(0,0,0,.25)' : 'rgba(0,0,0,.12)'); }
    // surrounding city blocks (visible from high cameras)
    if (CAM.p[1] > 12){ const bl = BLOCKS.slice().sort((a,b)=>V3.len(V3.sub(b.p,CAM.p)) - V3.len(V3.sub(a.p,CAM.p))); for (const b of bl){ box3(c, b.p, b.s, [b.roof, b.col, shade(b.col,-.15)], {lw:.05}); } }
    // buildings: back to front by distance (both sides)
    const vis = BUILD.filter(B=>Math.abs((B.z0+B.z1)/2 - CAM.p[2]) < 190).sort((a,b)=>Math.abs((b.z0+b.z1)/2 - CAM.p[2]) - Math.abs((a.z0+a.z1)/2 - CAM.p[2]));
    for (const B of vis){ drawBuilding(c, B, night); if (!B.dc && Math.abs((B.z0+B.z1)/2 - CAM.p[2]) < 90 && Math.sign(CAM.p[0] - B.side*FAC) !== B.side) facadeDetail(c, B, night, t); }
    // street-level life (queued)
    for (const [x, z] of LAMPS){ if (Math.abs(z - CAM.p[2]) > 120) continue; qFn([x, 2.5, z], c=>{ line3(c, [x, 0, z], [x, 5.2, z], .14, '#1E2226'); const lp = proj([x, 5.2, z]); if (lp) { c.save(); c.translate(lp.x, lp.y); c.scale(lp.s/100, lp.s/100); drawLamp(c, night); c.restore(); } if (night) pool(c, [x, .14, z], 3.4, 'rgba(255,214,140,.32)'); }); }
    for (const T of STREES){ if (Math.abs(T.p[2] - CAM.p[2]) > 110) continue; qFn(T.p, c=>{ box3(c, T.p, [1.2, .5, 1.2], ['#7A6A58', '#5E5244', '#6E5E4E'], {lw:.04}); bb(c, V3.add(T.p, [0, .5, 0]), c=>drawTree(c, T.seed, T.s, {leaf: night ? '#2E5A2A' : '#4E9A3A', trunk: night ? '#3E2C1C' : '#6B4A2E'})); }); }
    for (const [x, z, col] of PARKED){ if (Math.abs(z - CAM.p[2]) > 120 || depth([x, .8, z]) < 4) continue; qFn([x, .8, z], c=>drawCar(c, [x, .12, z], Math.PI/2, col, {night})); }
    // tram
    const tz = wrapZ(-80 + t*9, -160, 160);
    if (!night || st.tram){ qFn([1.5, 1.8, tz], c=>{ box3(c, [1.5, .15, tz], [2.5, 3.2, 28], ['#E9E9E9', '#F4F4F4', '#F4F4F4'], {lw:.05}); for (const s of [-1, 1]){ const x = 1.5 + s*1.26; for (let k = -6; k <= 6; k++){ poly3(c, [[x, 1.5, tz+k*2-.8], [x, 1.5, tz+k*2+.8], [x, 2.7, tz+k*2+.8], [x, 2.7, tz+k*2-.8]], night ? '#FFE3A0' : '#2D4B6B', '#111', 1.5); } poly3(c, [[x, .5, tz-14], [x, .5, tz+14], [x, .9, tz+14], [x, .9, tz-14]], '#F4C430'); } line3(c, [1.5, 3.35, tz], [1.5, 4.6, tz+1], .06, '#222'); }); }
    // pedestrians
    for (const P0 of WALK){ const z = P0.stand ? P0.z0 : wrapZ(P0.z0 + P0.v*t, CAM.p[2]-110, CAM.p[2]+110); const p = [P0.x, .12, z]; const dz = z - CAM.p[2]; if (Math.abs(dz) > 100) continue;
      const pose = P0.stand ? {expr:'talk', talk:Math.max(0, Math.sin(t*6+P0.ph))*.5, armR:'chin', look:[P0.x > 0 ? -.5 : .5, 0], blink:(t+P0.ph)%3.6>3.45} : {walk:t*7 + P0.ph, armL:[.2+Math.sin(t*7+P0.ph)*.25, -.2], armR:[.2-Math.sin(t*7+P0.ph)*.25, -.2], expr:'happy', look:[P0.v > 0 ? .5 : -.5, 0], flip:P0.v < 0, blink:(t+P0.ph)%3.6>3.45};
      qToon(p, P0.who, pose, 1.75); }
    for (const pg of PIGEONS){ const p = [pg.x, .02, CAM.p[2] - 8 + pg.z*.3]; if (night || depth(p) < 3) continue; qBB(p, c=>{ if (pg.flip) c.scale(-1, 1); drawPigeon(c, t, pg.ph); }); }
    if (st.objs) st.objs(c);
    qflush(c);
    if (night){ c.fillStyle = 'rgba(10,20,60,.18)'; c.fillRect(-700, -1500, W+1400, H+3000); }
  });
}
