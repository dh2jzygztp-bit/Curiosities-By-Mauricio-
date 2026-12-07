'use strict';
// ============================================================
//  MINE WORLD — room-and-pillar salt mine, 1,300 ft under the lake.
//  Floor y=0, ceiling y=14. Drill punches through at (0,14,0).
// ============================================================
const RM = mulberry32(55);
const MCEIL = 14, PSTEP = 26, PW = 13;
const PILLARS = [];
for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++){ if (Math.abs(i) + Math.abs(j) === 0) continue; PILLARS.push({x:i*PSTEP + PSTEP/2, z:j*PSTEP + PSTEP/2, lamp: RM() < .55, s: RM()}); }
const MDEBRIS = Array.from({length:70},()=>({x:(RM()-.5)*300, z:(RM()-.5)*300, r:.3+RM()*.9}));
const TRUCKS = [[-30,0,8,0.3,'#F4C430'],[22,0,-40,1.6,'#F4C430'],[-60,0,-30,0.9,'#E8851B']];
function mineState(o = {}){ return Object.assign({t:0, crack:0, drill:0, water:0, flood:0, miners:[], rocks:0, shake:0}, o); }
function drawLampSprite(c, on, t){
  glow(c, 0, -40, 260, `rgba(255,210,120,${.55*on})`);
  c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; c.fillStyle = '#3A3A3A'; rrect(c, -26, -80, 52, 70, 10); c.fill(); c.stroke();
  c.fillStyle = on ? '#FFE9A8' : '#777'; rrect(c, -16, -70, 32, 46, 8); c.fill();
}
function drawBit(c, t){
  // tricone drill bit pointing down, pipe above
  c.lineJoin='round'; c.strokeStyle='#151515'; c.lineWidth=10;
  c.fillStyle='#4A4F55'; c.fillRect(-40,-600,80,420); c.strokeRect(-40,-600,80,420);
  c.fillStyle='#6B7178'; c.fillRect(-60,-200,120,70); c.strokeRect(-60,-200,120,70);
  const sp=t*14; for (let i=0;i<3;i++){ const a=sp+i*TAU/3, x=Math.sin(a)*48; const zf=Math.cos(a);
    c.fillStyle=zf>0?'#C9A24A':'#A88435'; c.beginPath(); c.ellipse(x,-60,46,78,0,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#EDE6CF'; for(let k=0;k<4;k++){c.beginPath(); c.arc(x+Math.sin(a*2+k)*18,-90+k*30,8,0,TAU); c.fill();} }
}
function drawMineWorld(c, st, extra){
  const t = st.t;
  withRoll(c, c=>{
    c.fillStyle = '#2A2118'; c.fillRect(-600,-600,W+1200,H+1200);
    const floor = [], ceil = []; for (let i = 0; i < 32; i++){ const a=i/32*TAU; floor.push([Math.cos(a)*400,0,Math.sin(a)*400]); ceil.push([Math.cos(a)*400,MCEIL,Math.sin(a)*400]); }
    poly3(c, floor, '#B7AD9A'); poly3(c, ceil, '#8C8272');
    // ceiling bolts grid + floor tracks
    for (let x = -156; x <= 156; x += 26) for (let z = -156; z <= 156; z += 26){ const pp = proj([x, MCEIL-.01, z]); if (pp && pp.s > 1){ c.fillStyle='#5E5649'; c.beginPath(); c.arc(pp.x,pp.y,pp.s*.18,0,TAU); c.fill(); } }
    for (const dx of [-2.2, 2.2]) line3(c, [dx,.01,-200], [dx,.01,200], .5, 'rgba(90,80,64,.5)');
    for (const dz of [-2.2, 2.2]) line3(c, [-200,.01,dz], [200,.01,dz], .5, 'rgba(90,80,64,.5)');
    // floor flood
    if (st.flood > 0){ const R0 = 6 + st.flood*150; const P=[]; for (let i=0;i<40;i++){ const a=i/40*TAU; P.push([Math.cos(a)*R0*(1+.06*Math.sin(a*5+t*3)), .05, Math.sin(a)*R0*(1+.06*Math.sin(a*5+t*3))]); } poly3(c, P, 'rgba(46,140,190,.92)', '#EAF7FF', 3);
      for (let k = 0; k < 4; k++){ const rr = ((t*12 + k*9) % 40) + 3; if (rr < R0){ const P2=[]; for(let i=0;i<30;i++){const a=i/30*TAU; P2.push([Math.cos(a)*rr,.08,Math.sin(a)*rr]);} poly3(c,P2,null,'rgba(255,255,255,.55)',2);} } }
    // fog band at the vanishing line
    const hy = horizonY(); const fg = c.createLinearGradient(0, hy-500, 0, hy+500); fg.addColorStop(0,'rgba(42,33,24,0)'); fg.addColorStop(.5,'rgba(42,33,24,.9)'); fg.addColorStop(1,'rgba(42,33,24,0)'); c.fillStyle = fg; c.fillRect(-600, hy-500, W+1200, 1000);
    // cracks in the ceiling
    if (st.crack > 0){ const R2 = mulberry32(7); for (let i = 0; i < 9; i++){ const a = i/9*TAU + R2()*.4; let p = [0, MCEIL-.02, 0]; const L = st.crack*(6 + R2()*10); const segs = 4; for (let k = 0; k < segs; k++){ const aa = a + (R2()-.5)*.8; const q = [p[0]+Math.cos(aa)*L/segs, MCEIL-.02, p[2]+Math.sin(aa)*L/segs]; line3(c, p, q, .35, '#1E1914'); p = q; } }
      const hp = proj([0,MCEIL-.02,0]); if (hp){ c.fillStyle='#15110D'; c.beginPath(); c.ellipse(hp.x,hp.y,hp.s*1.3*st.crack,hp.s*.5*st.crack,0,0,TAU); c.fill(); } }
    const near = (p, lim) => { const q = toCam(p); return q[2] > NEAR && q[2] < lim ? q[2] : -1; };
    for (const pl of PILLARS){ const p = [pl.x, 0, pl.z]; const z = near(p, 260); if (z < 0) continue;
      qpush(z, c=>{ box3(c, p, [PW, MCEIL, PW], ['#8C8272', '#E3DBCB', '#D3CAB8'], {lw:.05, oc:'#3a3026'});
        // strata bands
        for (const hh of [3.5, 7.2, 10.6]) for (const [ax,az,bx,bz] of [[-1,1,1,1],[1,-1,1,1],[-1,-1,-1,1],[-1,-1,1,-1]]) line3(c, [p[0]+ax*PW/2, hh+pl.s*.6, p[2]+az*PW/2], [p[0]+bx*PW/2, hh+pl.s*.6, p[2]+bz*PW/2], .18, fogc('#B5AA95', z));
        if (pl.lamp){ const lp = [p[0]-PW/2-.15, 9.5, p[2]+PW/2-.2]; bb(c, lp, c=>drawLampSprite(c, 1, t)); } }); }
    for (const [x,y,z0,yaw,col] of TRUCKS){ const p=[x,0,z0]; const z=near(p,260); if(z<0) continue; qpush(z, c=>{ box3(c,[x,.8,z0],[4.4,2.2,8],[col,shade(col,-.1)],{yaw,lw:.05}); box3(c,xf([0,3,-2.2],[x,0,z0],yaw),[3.6,1.8,2.6],['#333','#9CD3F0'],{yaw,lw:.05}); for(const [wx,wz] of [[-2.3,-2.6],[2.3,-2.6],[-2.3,2.6],[2.3,2.6]]){ const wp=xf([wx,0,wz],[x,0,z0],yaw); box3(c,wp,[.8,1.7,1.7],['#1a1a1a','#222'],{yaw,lw:.04}); } }); }
    for (const d of MDEBRIS){ const p=[d.x,0,d.z]; const z=near(p,120); if(z<0) continue; qpush(z, c=>{ const pp=proj(p); if(!pp) return; c.fillStyle='#8E8471'; c.beginPath(); c.ellipse(pp.x,pp.y,pp.s*d.r,pp.s*d.r*.45,0,0,TAU); c.fill(); }); }
    // drill bit + water column
    if (st.drill > 0){ const by = MCEIL + 1 - st.drill*5; const p=[0, by, 0]; const z=near(p, 400); if (z>0) qpush(z-.5, c=>bb(c, p, c=>{ c.scale(.9,.9); drawBit(c, t); })); }
    if (st.water > 0){ const z=near([0,7,0],400); if (z>0) qpush(z-1, c=>{
      const wv = st.water, top=[0,MCEIL,0], bot=[0,0,0];
      line3(c, top, bot, 1.2+wv*3.4, 'rgba(60,160,210,.95)');
      for (let i=0;i<10;i++){ const off=((t*2.2 + i*.1)%1); const dx=(i%5-2)*.55*wv; line3(c,[dx,MCEIL-off*MCEIL,0],[dx,Math.max(0,MCEIL-off*MCEIL-2.5),0],.22,'rgba(235,250,255,.9)'); }
      for (let i=0;i<40;i++){ const a=i*2.4+t*3, k=((t*1.8+i*.13)%1), r=k*7*wv; const p=[Math.cos(a)*r, Math.sin(k*Math.PI)*3.5*wv, Math.sin(a)*r]; const pp=proj(p); if(pp){ c.fillStyle='rgba(225,245,255,.9)'; c.beginPath(); c.arc(pp.x,pp.y,Math.max(1.5,pp.s*.2),0,TAU); c.fill(); } }
    }); }
    // falling rocks
    if (st.rocks > 0){ for (let i=0;i<18;i++){ const k=((t*1.3+i*.17)%1); const p=[(i%6-2.5)*1.2+Math.sin(i)*.8, MCEIL-k*MCEIL, (Math.floor(i/6)-1)*1.4]; const z=near(p,400); if(z<0) continue; qpush(z, c=>{ const pp=proj(p); if(!pp) return; c.fillStyle='#6E6455'; c.strokeStyle='#1a1a1a'; c.lineWidth=Math.max(1,pp.s*.05); c.beginPath(); c.arc(pp.x,pp.y,pp.s*(.1+(i%3)*.06),0,TAU); c.fill(); c.stroke(); }); } }
    for (const m of st.miners){ const p = m.p; const z = near(p, 300); if (z < 0) continue; qpush(z, c=>bbToon(c, p, m.who, Object.assign({blink:(t+m.p[0])%3.6>3.48, lamp:1}, m.pose), m.h||1.8)); }
    if (extra && extra.objs) extra.objs(c, near);
    qflush(c);
  });
}
