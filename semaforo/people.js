'use strict';
// =====================================================================
//  Story cast for the traffic-light short — crisp vector, kit outline style,
//  slightly sinister (sunken eyes, crooked grins, under-lighting).
//  Everyone has hair (visible under every hat).
//    SFC.person(c, who, x, feetY, s, p)   who: bobby | knight | potts
//    SFC.horse(c, x, feetY, s, p)          profile, facing right, gallop
//    SFC.carriage(c, x, groundY, s, p)     hansom cab (wheel spins with p.roll)
//    SFC.crow(c, x, feetY, s, p)           perched or flying (p.fly)
//    SFC.mau(c, x, feetY, s, p)            Mauricio (kit rig) + soot / singed-hair overlay
// =====================================================================
(function(){
const {TAU, OL, clamp, lerp} = FX;
const {poly, fs, circle, ell, line, limb, soft, shadowEll, wisps} = SF;

const SPEC = {
  bobby:  {skin:'#E9C3A5', skinD:'#B98A73', hair:'#1C1512', hairL:'#3B2C24', coat:'#1B2440', coatL:'#2A3762', trousers:'#161D33', hat:'custodian', stache:'handlebar', burns:true, gloves:'#F1F1EA', buttons:'#D8DCE6', sw:66, len:-232, thin:1},
  knight: {skin:'#EBC9AE', skinD:'#BE927A', hair:'#2A1C14', hairL:'#55392A', coat:'#26232A', coatL:'#3A3540', vest:'#6B1F27', trousers:'#3D3A42', stripes:true, hat:null, chops:true, swept:true, gloves:null, buttons:'#C9A44A', sw:70, len:-150, cravat:'#111'},
  potts:  {skin:'#E4BC9C', skinD:'#B48468', hair:'#3A2518', hairL:'#5E3E2A', coat:'#1E2C4A', coatL:'#2C3F68', trousers:'#1A2440', hat:'cap', stache:'walrus', gloves:null, buttons:'#E8B931', sw:72, len:-170, badge:true},
};
const ARM = {down:[.12,.05], relax:[.2,-.25], hips:[.8,-1.9], point:[2.0,-.1], pointHi:[2.5,-.1], fwd:[1.5,0], up:[2.8,.1], lever:[1.1,-.9], hold:[.7,-1.5], hold2:[1.0,-1.3], chin:[.3,-2.6], shrug:[1.2,-1.1], wave:[2.3,.4], rub:[.9,-2.1], fist:[.4,-1.0], out:[1.4,.3]};
const armOf = a => (typeof a === 'string' ? ARM[a] : a) || ARM.down;

function facePath(c){ c.beginPath(); c.moveTo(0, -80); c.bezierCurveTo(48, -80, 64, -42, 62, 0); c.bezierCurveTo(60, 42, 30, 78, 0, 84); c.bezierCurveTo(-30, 78, -60, 42, -62, 0); c.bezierCurveTo(-64, -42, -48, -80, 0, -80); c.closePath(); }

function head(c, S, p){
  const t = p.t || 0, ex = p.expr || 'sinister';
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // --- hair behind
  c.fillStyle = S.hair; c.strokeStyle = OL; c.lineWidth = 6;
  if (S.swept){ c.beginPath(); c.moveTo(-66, 10); c.bezierCurveTo(-84, -70, -60, -128, 0, -126); c.bezierCurveTo(70, -128, 90, -70, 68, 10); c.closePath(); c.fill(); c.stroke(); }
  else { c.beginPath(); c.moveTo(-64, 20); c.bezierCurveTo(-74, -60, -50, -98, 0, -98); c.bezierCurveTo(52, -98, 76, -60, 66, 20); c.closePath(); c.fill(); c.stroke(); }
  // ears
  for (const sx of [-1, 1]){ c.fillStyle = S.skin; ell(c, sx*62, 4, 13, 20); c.fill(); c.lineWidth = 5; c.stroke(); }
  // face
  c.fillStyle = S.skin; facePath(c); c.fill();
  c.save(); facePath(c); c.clip();
  // cel shade + hollow cheeks
  c.fillStyle = S.skinD; c.globalAlpha = .55; c.beginPath(); c.moveTo(20, -90); c.bezierCurveTo(70, -40, 70, 60, 10, 90); c.lineTo(80, 90); c.lineTo(80, -90); c.closePath(); c.fill(); c.globalAlpha = 1;
  // under-light (lantern / gas): warm from below, dark above
  if (p.light){ const g = c.createLinearGradient(0, 90, 0, -90); g.addColorStop(0, p.light); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,5,20,.35)'); c.fillStyle = g; c.fillRect(-80, -90, 160, 180); }
  // eye sockets
  c.fillStyle = 'rgba(70,25,40,.42)'; for (const sx of [-1, 1]){ ell(c, sx*25, -6, 23, 16, sx*.15); c.fill(); }
  if (p.soot){ c.globalAlpha = clamp(p.soot); c.fillStyle = '#1E1A1A'; for (const [x, y, rx, ry] of [[-30, 30, 26, 14], [24, 46, 30, 12], [36, -30, 20, 11], [-8, -54, 26, 10], [-44, 2, 14, 18]]){ ell(c, x, y, rx, ry, .3); c.fill(); } c.globalAlpha = 1; }
  c.restore();
  c.lineWidth = 6; c.strokeStyle = OL; facePath(c); c.stroke();
  c.lineWidth = 3; c.strokeStyle = 'rgba(60,25,30,.6)'; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*40, 16); c.quadraticCurveTo(sx*34, 34, sx*42, 50); c.stroke(); }
  // eyes
  const blink = p.blink ? .1 : 1;
  const open = ({sinister:.55, smirk:.7, neutral:1, shock:1.45, hurt:.12, squint:.35, glare:.6, calm:.8})[ex] ?? .7;
  for (const sx of [-1, 1]){
    const ox = sx*25, oy = -6, ry = 9*open*blink;
    c.fillStyle = '#FBF6EA'; ell(c, ox, oy, 13, Math.max(1.2, ry)); c.fill(); c.lineWidth = 3.5; c.strokeStyle = OL; c.stroke();
    if (ry > 2){ const lk = p.look || [0, 0]; c.save(); ell(c, ox, oy, 13, ry); c.clip(); c.fillStyle = p.redEyes ? '#C0161B' : '#2A1410'; circle(c, ox + lk[0]*5, oy + lk[1]*3, 5.2); c.fill(); c.fillStyle = '#0A0505'; circle(c, ox + lk[0]*5, oy + lk[1]*3, 2.6); c.fill(); c.fillStyle = '#FFFFFF'; circle(c, ox + lk[0]*5 - 2, oy + lk[1]*3 - 2, 1.6); c.fill(); c.restore(); }
    // heavy upper lid
    c.lineWidth = 5; c.beginPath(); c.moveTo(ox - 15, oy - ry*.6); c.quadraticCurveTo(ox, oy - ry - 3, ox + 15, oy - ry*.6); c.stroke();
  }
  // brows
  const bA = ({sinister:.42, smirk:.25, neutral:.05, shock:-.35, hurt:-.3, squint:.38, glare:.5, calm:.1})[ex] ?? .3;
  for (const sx of [-1, 1]){
    const lift = (ex === 'smirk' && sx > 0) ? -10 : 0, ang = (ex === 'smirk' && sx > 0) ? -.15 : bA;
    c.save(); c.translate(sx*26, -32 + lift + (ex === 'shock' ? -10 : 0)); c.rotate(sx*ang); c.fillStyle = S.hair; c.beginPath(); c.roundRect(-22, -6, 44, 12, 6); c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); c.restore();
  }
  // nose (long, hooked)
  c.lineWidth = 5; c.strokeStyle = OL; c.fillStyle = S.skin; c.beginPath(); c.moveTo(-3, -8); c.quadraticCurveTo(4, 14, 13, 26); c.quadraticCurveTo(4, 33, -7, 27); c.stroke();
  // mouth
  const my = 50, talk = p.talk || 0;
  c.lineWidth = 5; c.strokeStyle = OL;
  if (ex === 'sinister' || ex === 'glare'){
    // crooked wide grin with teeth
    const pth = () => { c.beginPath(); c.moveTo(-38, my - 12); c.quadraticCurveTo(0, my - 2, 40, my - 18); c.quadraticCurveTo(26, my + 20 + talk*12, 0, my + 20 + talk*12); c.quadraticCurveTo(-26, my + 18, -38, my - 12); c.closePath(); };
    pth(); c.fillStyle = '#3A0E10'; c.fill(); c.save(); pth(); c.clip(); c.fillStyle = '#F3EBD6'; c.fillRect(-40, my - 22, 82, 16); c.lineWidth = 2.5; for (let x = -30; x <= 32; x += 10){ c.beginPath(); c.moveTo(x, my - 22); c.lineTo(x + 1, my - 6); c.stroke(); } c.restore(); c.lineWidth = 5; pth(); c.stroke();
    c.beginPath(); c.moveTo(40, my - 18); c.lineTo(48, my - 26); c.stroke();
  } else if (ex === 'smirk' || ex === 'squint'){
    c.beginPath(); c.moveTo(-26, my + 2); c.quadraticCurveTo(6, my + 10, 34, my - 12); c.stroke();
  } else if (ex === 'shock'){
    c.fillStyle = '#3A0E10'; ell(c, 0, my + 6, 16, 20 + talk*6); c.fill(); c.stroke();
  } else if (ex === 'hurt'){
    c.fillStyle = '#F3EBD6'; c.beginPath(); c.roundRect(-28, my - 4, 56, 18, 5); c.fill(); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-28, my + 5); c.lineTo(28, my + 5); c.stroke();
  } else { c.beginPath(); c.moveTo(-24, my + 2); c.quadraticCurveTo(0, my + 6 + talk*10, 24, my + 2); c.stroke(); }
  // facial hair
  c.fillStyle = S.hair; c.lineWidth = 4; c.strokeStyle = OL;
  if (S.burns){ for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*58, -46); c.lineTo(sx*64, -46); c.quadraticCurveTo(sx*66, 20, sx*50, 46); c.quadraticCurveTo(sx*46, 10, sx*48, -40); c.closePath(); c.fill(); c.stroke(); } }
  if (S.chops){ for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*60, -40); c.quadraticCurveTo(sx*76, 20, sx*56, 66); c.quadraticCurveTo(sx*40, 72, sx*30, 56); c.quadraticCurveTo(sx*44, 40, sx*44, 10); c.quadraticCurveTo(sx*46, -20, sx*52, -42); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = S.hairL; c.lineWidth = 3; for (let i = 0; i < 3; i++){ c.beginPath(); c.moveTo(sx*(52 + i*4), -10 + i*16); c.lineTo(sx*(58 + i*3), 10 + i*16); c.stroke(); } c.strokeStyle = OL; c.lineWidth = 4; } }
  if (S.stache === 'handlebar'){ c.beginPath(); c.moveTo(0, 32); c.quadraticCurveTo(-20, 28, -34, 38); c.quadraticCurveTo(-44, 30, -40, 22); c.quadraticCurveTo(-36, 34, -22, 33); c.quadraticCurveTo(-8, 30, 0, 36); c.quadraticCurveTo(8, 30, 22, 33); c.quadraticCurveTo(36, 34, 40, 22); c.quadraticCurveTo(44, 30, 34, 38); c.quadraticCurveTo(20, 28, 0, 32); c.closePath(); c.fill(); c.stroke(); }
  if (S.stache === 'walrus'){ c.beginPath(); c.moveTo(-34, 44); c.quadraticCurveTo(-30, 24, 0, 26); c.quadraticCurveTo(30, 24, 34, 44); c.lineTo(26, 40); c.lineTo(18, 46); c.lineTo(8, 40); c.lineTo(0, 46); c.lineTo(-8, 40); c.lineTo(-18, 46); c.lineTo(-26, 40); c.closePath(); c.fill(); c.stroke(); }
  // hair front (always visible)
  c.fillStyle = S.hair; c.strokeStyle = OL; c.lineWidth = 5;
  if (S.swept){
    c.beginPath(); c.moveTo(-60, -40); c.bezierCurveTo(-70, -110, -10, -150, 40, -132); c.bezierCurveTo(78, -118, 82, -70, 62, -40); c.bezierCurveTo(48, -70, 20, -84, -10, -76); c.bezierCurveTo(-34, -70, -50, -58, -60, -40); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = S.hairL; c.lineWidth = 4; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(-40 + i*24, -86 + Math.abs(i - 1.5)*4); c.quadraticCurveTo(-20 + i*24, -124, 20 + i*18, -126); c.stroke(); }
  } else {
    // fringe strands under the hat brim
    c.beginPath(); c.moveTo(-60, -40); c.quadraticCurveTo(-56, -76, -20, -78); c.lineTo(30, -78); c.quadraticCurveTo(58, -76, 62, -40); c.lineTo(50, -46); c.lineTo(40, -30); c.lineTo(28, -50); c.lineTo(10, -36); c.lineTo(-4, -54); c.lineTo(-22, -38); c.lineTo(-36, -52); c.lineTo(-48, -34); c.closePath(); c.fill(); c.stroke();
  }
  if (p.soot){ // singed tips (hair stays!)
    c.fillStyle = '#FF8A1F'; for (const [x, y] of [[-40, -44], [10, -50], [44, -40]]){ circle(c, x, y, 4); c.fill(); }
  }
  // hats
  if (S.hat === 'custodian'){
    c.fillStyle = S.coat; c.lineWidth = 6; c.strokeStyle = OL;
    c.beginPath(); c.moveTo(-70, -60); c.quadraticCurveTo(-74, -200, 0, -214); c.quadraticCurveTo(74, -200, 70, -60); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.coatL; c.beginPath(); c.moveTo(-50, -80); c.quadraticCurveTo(-52, -180, -6, -200); c.quadraticCurveTo(-30, -160, -34, -80); c.closePath(); c.fill();
    c.fillStyle = S.coat; ell(c, 0, -60, 82, 14); c.fill(); c.stroke();
    c.fillStyle = '#C9CED8'; circle(c, 0, -226, 10); c.fill(); c.stroke();
    // badge (star)
    c.fillStyle = '#D9DEE8'; c.beginPath(); for (let i = 0; i < 16; i++){ const a = -Math.PI/2 + i*Math.PI/8, r = i % 2 ? 13 : 26; c.lineTo(Math.cos(a)*r, -120 + Math.sin(a)*r); } c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
    c.fillStyle = S.coat; circle(c, 0, -120, 8); c.fill(); c.stroke();
  }
  if (S.hat === 'cap'){
    c.fillStyle = S.coat; c.lineWidth = 6; c.strokeStyle = OL;
    c.beginPath(); c.moveTo(-66, -64); c.lineTo(-84, -128); c.quadraticCurveTo(0, -152, 84, -128); c.lineTo(66, -64); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#0E0E12'; c.beginPath(); c.moveTo(-70, -66); c.quadraticCurveTo(0, -84, 70, -66); c.quadraticCurveTo(40, -40, 0, -42); c.quadraticCurveTo(-40, -40, -70, -66); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#E8B931'; c.beginPath(); c.moveTo(0, -122); c.lineTo(14, -104); c.lineTo(0, -88); c.lineTo(-14, -104); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
  }
  c.restore();
}

function person(c, who, x, y, s, p = {}){
  const S = SPEC[who]; const t = p.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s); if (p.flip) c.scale(-1, 1); if (p.lean) c.rotate(p.lean);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (!p.noShadow) shadowEll(c, 0, 0, 110, 18, .3);
  if (p.down){ c.rotate(-Math.PI/2*p.down); c.translate(0, -60*p.down); }
  const st = p.walk ? Math.sin(p.walk)*20 : 0;
  // legs
  limb(c, [[-24, -250], [-28 + st, -14]], 30, S.trousers, 10);
  limb(c, [[24, -250], [28 - st, -14]], 30, S.trousers, 10);
  if (S.stripes){ c.save(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (const sx of [-1, 1]) for (const dx of [-6, 6]){ c.beginPath(); c.moveTo(sx*24 + dx, -240); c.lineTo(sx*28 + dx + (sx < 0 ? st : -st), -24); c.stroke(); } c.restore(); }
  for (const sx of [-1, 1]){ c.fillStyle = '#0E0D10'; ell(c, sx*36 + (sx < 0 ? st : -st), -8, 34, 14); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); }
  const sw = S.sw, shY = -440;
  const arm = side => { const a = armOf(side < 0 ? p.armL : p.armR); const sx = side*(sw - 10), sy = shY + 20; const ex = sx + side*Math.sin(a[0])*110, ey = sy + Math.cos(a[0])*110; const aa = a[0] + a[1]; const hx = ex + side*Math.sin(aa)*100, hy = ey + Math.cos(aa)*100; return {sx, sy, ex, ey, hx, hy, side}; };
  const AL = arm(-1), AR = arm(1);
  // coat / torso
  const hem = S.len;
  const g = c.createLinearGradient(0, shY, 0, hem); g.addColorStop(0, S.coatL); g.addColorStop(1, S.coat);
  c.fillStyle = g; c.strokeStyle = OL; c.lineWidth = 7;
  c.beginPath(); c.moveTo(-sw + 10, shY); c.quadraticCurveTo(-sw - 6, shY + 6, -sw, shY + 30); c.lineTo(-sw - (hem > -200 ? 16 : 2), hem); c.lineTo(sw + (hem > -200 ? 16 : 2), hem); c.lineTo(sw, shY + 30); c.quadraticCurveTo(sw + 6, shY + 6, sw - 10, shY); c.closePath(); c.fill(); c.stroke();
  if (S.vest){ c.fillStyle = S.vest; c.beginPath(); c.moveTo(-26, shY + 6); c.lineTo(26, shY + 6); c.lineTo(22, -250); c.lineTo(0, -236); c.lineTo(-22, -250); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke();
    c.fillStyle = '#F4F0E6'; c.beginPath(); c.moveTo(-18, shY + 4); c.lineTo(0, shY + 56); c.lineTo(18, shY + 4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = S.cravat; c.beginPath(); c.moveTo(-16, shY + 10); c.lineTo(16, shY + 10); c.lineTo(4, shY + 26); c.lineTo(10, shY + 56); c.lineTo(-10, shY + 56); c.lineTo(-4, shY + 26); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#E8B931'; c.lineWidth = 4; c.beginPath(); c.moveTo(-18, -320); c.quadraticCurveTo(0, -296, 20, -316); c.stroke();
    // lapels
    c.fillStyle = S.coatL; c.strokeStyle = OL; c.lineWidth = 5; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*24, shY + 2); c.lineTo(sx*44, shY + 4); c.lineTo(sx*30, -300); c.lineTo(sx*24, -250); c.closePath(); c.fill(); c.stroke(); }
  } else {
    c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(0, shY + 18); c.lineTo(0, hem); c.stroke();
    c.fillStyle = S.buttons; for (let i = 0; i < 5; i++){ circle(c, 10, shY + 40 + i*38, 6.5); c.fill(); c.lineWidth = 3; c.stroke(); }
    // high collar
    c.fillStyle = S.coat; c.beginPath(); c.roundRect(-30, shY - 22, 60, 30, 8); c.fill(); c.lineWidth = 5; c.stroke();
    if (who === 'bobby'){ c.fillStyle = '#C9CED8'; c.font = '900 16px Inter Display'; c.textAlign = 'center'; c.fillText('A 47', -16, shY - 4); c.fillStyle = '#0F0F12'; c.fillRect(-sw - 2, -290, sw*2 + 4, 24); c.lineWidth = 4; c.strokeRect(-sw - 2, -290, sw*2 + 4, 24); c.fillStyle = '#C9CED8'; c.fillRect(-14, -288, 28, 20); }
    if (S.badge){ c.fillStyle = '#E8B931'; c.beginPath(); for (let i = 0; i < 12; i++){ const a = -Math.PI/2 + i*Math.PI/6, r = i % 2 ? 11 : 20; c.lineTo(-34 + Math.cos(a)*r, shY + 70 + Math.sin(a)*r); } c.closePath(); c.fill(); c.lineWidth = 3.5; c.stroke(); }
  }
  if (p.hold && p.holdBack) p.hold(c, AR.hx, AR.hy, AL.hx, AL.hy);
  // arms
  for (const A of [AL, AR]){ limb(c, [[A.sx, A.sy], [A.ex, A.ey]], 30, S.coat, 10); limb(c, [[A.ex, A.ey], [A.hx, A.hy]], 26, S.coat, 10); c.fillStyle = S.coatL; circle(c, A.hx, A.hy, 1); }
  if (p.hold && !p.holdBack) p.hold(c, AR.hx, AR.hy, AL.hx, AL.hy);
  for (const A of [AL, AR]){ c.fillStyle = S.gloves || S.skin; c.lineWidth = 5; c.strokeStyle = OL; ell(c, A.hx - A.side*14, A.hy - 6, 9, 13, A.side*.5); c.fill(); c.stroke(); circle(c, A.hx, A.hy, 19); c.fill(); c.stroke(); c.lineWidth = 2.5; for (const dy of [-6, 4]){ c.beginPath(); c.moveTo(A.hx + A.side*4, A.hy + dy); c.lineTo(A.hx + A.side*14, A.hy + dy); c.stroke(); } }
  // neck + head
  c.fillStyle = S.skin; c.beginPath(); c.rect(-15, shY - 50, 30, 40); c.fill(); c.lineWidth = 5; c.stroke();
  c.save(); c.translate(p.headX || 0, -535 + (p.headY || 0)); c.rotate(p.tilt || 0); head(c, S, p); c.restore();
  if (p.soot) wisps(c, 0, -650, t, 1.1, 3);
  c.restore();
}

// ---------------------------------------------------------------- horse (profile, facing right)
function horse(c, x, y, s, p = {}){
  const t = p.t || 0, ph = p.gallop != null ? p.gallop : 0, rear = p.rear || 0;
  c.save(); c.translate(x, y); c.scale(s, s); if (p.flip) c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (!p.noShadow) shadowEll(c, 0, 0, 260, 26, .35);
  c.translate(-150, 0); c.rotate(-rear*.55); c.translate(150, 0);
  const bob = p.gallop != null ? Math.sin(ph*2)*10 : 0;
  c.translate(0, bob);
  const BK = '#121217', BKL = '#2C3040', RIM = '#6F7FA8';
  // legs (far pair first, darker)
  const leg = (bx, by, a1, a2, far) => {
    const kx = bx + Math.sin(a1)*150, ky = by + Math.cos(a1)*150, fx = kx + Math.sin(a1 + a2)*150, fy = ky + Math.cos(a1 + a2)*150;
    limb(c, [[bx, by], [kx, ky]], 44, far ? '#0B0B0F' : BK, 10); limb(c, [[kx, ky], [fx, fy]], 28, far ? '#0B0B0F' : BK, 10);
    c.fillStyle = '#2A2420'; c.beginPath(); c.save(); c.translate(fx, fy); c.rotate(a1 + a2); c.roundRect(-20, -6, 40, 24, 5); c.restore(); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  };
  const G = k => p.gallop != null ? Math.sin(ph + k) : 0;
  const fA = (k, far) => [(.55*G(k)) - rear*.9, Math.max(0, -G(k + 1.2))*1.5 + (rear ? 1.2*rear : 0)];
  const hA = k => [(-.55*G(k)) , -Math.max(0, G(k + 1.0))*1.2];
  let a;
  a = hA(.0); leg(-150, -300, a[0], a[1], true);
  a = fA(.8, true); leg(130, -300, a[0], a[1], true);
  // tail
  c.save(); c.translate(-215, -360); for (let i = 0; i < 7; i++){ const w = Math.sin(t*9 + i*.7)*18; line(c, [[0, 0], [-70, 30 + i*8 + w*.4], [-150 - i*6, 90 + i*14 + w], [-190 - i*4, 170 + i*12 + w*1.4]], 14, OL); line(c, [[0, 0], [-70, 30 + i*8 + w*.4], [-150 - i*6, 90 + i*14 + w], [-190 - i*4, 170 + i*12 + w*1.4]], 8, i % 2 ? BK : BKL); } c.restore();
  // body
  c.fillStyle = BK; c.strokeStyle = OL; c.lineWidth = 8;
  c.beginPath(); c.moveTo(-230, -340); c.bezierCurveTo(-240, -440, -120, -470, 0, -450); c.bezierCurveTo(110, -470, 200, -450, 210, -360); c.bezierCurveTo(220, -280, 150, -250, 60, -260); c.lineTo(-120, -260); c.bezierCurveTo(-210, -250, -226, -290, -230, -340); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = RIM; c.lineWidth = 6; c.beginPath(); c.moveTo(-200, -420); c.bezierCurveTo(-120, -462, 20, -455, 120, -458); c.stroke();
  // harness
  c.strokeStyle = '#3B2A1E'; c.lineWidth = 16; c.beginPath(); c.moveTo(150, -450); c.quadraticCurveTo(200, -360, 160, -265); c.stroke(); c.beginPath(); c.moveTo(-60, -458); c.lineTo(-60, -258); c.stroke();
  c.fillStyle = '#E8B931'; for (const [hx, hy] of [[176, -400], [184, -330], [-60, -400], [-60, -320]]){ circle(c, hx, hy, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
  // neck + head
  c.save(); c.translate(170, -420); c.rotate(-.18 - rear*.4 + (p.gallop != null ? Math.sin(ph*2 + .5)*.05 : 0) + (p.headUp || 0));
  c.fillStyle = BK; c.strokeStyle = OL; c.lineWidth = 8;
  c.beginPath(); c.moveTo(-100, 0); c.bezierCurveTo(-70, -120, 0, -200, 70, -222); c.lineTo(150, -168); c.bezierCurveTo(120, -90, 100, 20, 70, 140); c.lineTo(-40, 120); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = RIM; c.lineWidth = 5; c.beginPath(); c.moveTo(-80, -30); c.bezierCurveTo(-50, -120, 0, -186, 60, -212); c.stroke();
  // head (long skull)
  c.save(); c.translate(120, -185); c.rotate(.9);
  c.beginPath(); c.moveTo(-40, -40); c.bezierCurveTo(20, -60, 140, -40, 190, -10); c.bezierCurveTo(205, 10, 195, 40, 170, 44); c.bezierCurveTo(110, 50, 40, 50, -10, 40); c.bezierCurveTo(-50, 30, -60, -20, -40, -40); c.closePath(); c.fillStyle = BK; c.fill(); c.stroke();
  c.strokeStyle = RIM; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(60, -54, 130, -38, 180, -16); c.stroke();
  // bared teeth
  if (p.teeth){ c.fillStyle = '#EDE3C8'; c.beginPath(); c.moveTo(120, 36); c.lineTo(186, 30); c.lineTo(184, 46); c.lineTo(122, 50); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); for (let i = 0; i < 6; i++){ c.beginPath(); c.moveTo(128 + i*10, 34); c.lineTo(129 + i*10, 48); c.stroke(); } }
  // nostril
  c.fillStyle = '#05050A'; ell(c, 178, 8, 10, 7, .4); c.fill(); c.lineWidth = 3; c.strokeStyle = RIM; c.stroke();
  // eye: white rim, blood-red iris
  c.fillStyle = '#F4EEDF'; ell(c, 28, -12, 17, 13, -.2); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#C8141A'; circle(c, 31, -11, 8); c.fill(); c.fillStyle = '#000'; circle(c, 32, -11, 3.5); c.fill(); c.fillStyle = '#FFF'; circle(c, 28, -14, 2); c.fill();
  c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(6, -30); c.lineTo(50, -24); c.stroke();
  soft(c, 31, -11, 40, 'rgba(255,40,30,.5)');
  // bridle
  c.strokeStyle = '#3B2A1E'; c.lineWidth = 9; c.beginPath(); c.moveTo(70, -44); c.lineTo(70, 46); c.moveTo(70, 0); c.lineTo(150, 6); c.stroke(); c.fillStyle = '#E8B931'; circle(c, 70, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
  c.restore();
  // ears
  c.fillStyle = BK; c.strokeStyle = OL; c.lineWidth = 6; for (const dx of [0, 16]){ c.beginPath(); c.moveTo(70 + dx, -186); c.lineTo(66 + dx, -250); c.lineTo(100 + dx, -196); c.closePath(); c.fill(); c.stroke(); }
  // mane: jagged flowing shape along the crest
  { const base = [], tips = []; const n = 11;
    for (let i = 0; i <= n; i++){ const k = i/n; const bx = lerp(66, -96, k) - Math.sin(k*Math.PI)*34, by = lerp(-220, -6, k) - Math.sin(k*Math.PI)*18; base.push([bx, by]);
      if (i < n){ const w = Math.sin(t*11 + i*.9)*14; tips.push([bx - 70 - w - k*20, by + 26 + k*30 + w*.5]); } }
    c.beginPath(); c.moveTo(base[0][0], base[0][1]); for (let i = 0; i < n; i++){ c.lineTo(tips[i][0], tips[i][1]); c.lineTo(base[i + 1][0], base[i + 1][1]); }
    for (let i = n; i >= 0; i--) c.lineTo(base[i][0] + 10, base[i][1] + 14);
    c.closePath(); c.fillStyle = '#1D2030'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  c.restore();
  // near legs
  a = hA(1.6); leg(-170, -290, a[0], a[1], false);
  a = fA(2.4, false); leg(150, -290, a[0], a[1], false);
  // steam from the nostrils
  if (p.steam){ for (let i = 0; i < 4; i++){ const k = (t*1.6 + i/4) % 1; c.save(); c.globalAlpha = (1 - k)*.7; c.fillStyle = '#E8ECF4'; circle(c, 420 + k*120, -560 + rear*-200 + k*40 + i*6, 12 + k*30); c.fill(); c.restore(); } }
  c.restore();
}

// ---------------------------------------------------------------- hansom cab
function carriage(c, x, y, s, p = {}){
  const roll = p.roll || 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  shadowEll(c, 0, 0, 260, 26, .35);
  // shafts toward the horse (right)
  line(c, [[120, -260], [520, -300]], 22, OL); line(c, [[120, -260], [520, -300]], 12, '#2A1F18');
  // body
  c.fillStyle = '#121216'; c.strokeStyle = OL; c.lineWidth = 8;
  c.beginPath(); c.moveTo(-210, -620); c.lineTo(90, -620); c.quadraticCurveTo(140, -560, 150, -330); c.lineTo(-180, -300); c.quadraticCurveTo(-230, -460, -210, -620); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#7A1E22'; c.beginPath(); c.moveTo(-180, -560); c.lineTo(60, -560); c.lineTo(90, -380); c.lineTo(-160, -360); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke();
  c.fillStyle = '#2B2F3A'; c.beginPath(); c.moveTo(-150, -540); c.lineTo(30, -540); c.lineTo(46, -440); c.lineTo(-140, -430); c.closePath(); c.fill(); c.stroke();
  // lamp
  c.fillStyle = '#1A1A1E'; c.beginPath(); c.roundRect(110, -560, 44, 60, 6); c.fill(); c.stroke(); c.fillStyle = '#FFD27A'; c.fillRect(118, -548, 28, 34); soft(c, 132, -530, 160, 'rgba(255,200,110,.55)');
  // wheel
  c.save(); c.translate(-40, -170); c.rotate(roll);
  c.lineWidth = 16; c.strokeStyle = OL; circle(c, 0, 0, 165); c.stroke(); c.lineWidth = 9; c.strokeStyle = '#4A3020'; c.stroke();
  for (let i = 0; i < 12; i++){ const a = i*TAU/12; line(c, [[0, 0], [Math.cos(a)*158, Math.sin(a)*158]], 11, OL); line(c, [[0, 0], [Math.cos(a)*158, Math.sin(a)*158]], 5, '#6B4A2E'); }
  c.fillStyle = '#B8902E'; circle(c, 0, 0, 22); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.restore();
  c.restore();
}

// ---------------------------------------------------------------- crow
function crow(c, x, y, s, p = {}){
  const t = p.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s); if (p.flip) c.scale(-1, 1); c.lineJoin = 'round'; c.lineCap = 'round';
  const BK = '#101015', SH = '#2E3A66';
  if (!p.fly){ line(c, [[-6, -40], [-10, 0]], 6, '#3A3A40'); line(c, [[10, -40], [12, 0]], 6, '#3A3A40'); line(c, [[-22, 0], [4, 0]], 5, '#3A3A40'); line(c, [[0, 0], [26, 0]], 5, '#3A3A40'); }
  // tail
  c.fillStyle = BK; c.strokeStyle = OL; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-40, -60); c.lineTo(-118, -30); c.lineTo(-112, -14); c.lineTo(-30, -44); c.closePath(); c.fill(); c.stroke();
  // far wing (flying)
  const flap = p.fly ? Math.sin(t*22) : 0;
  if (p.fly){ c.save(); c.translate(-6, -70); c.rotate(-1.1*flap - .2); c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, -120); c.lineTo(-10, -110); c.lineTo(0, -128); c.lineTo(12, -104); c.lineTo(30, -112); c.lineTo(36, -10); c.closePath(); c.fillStyle = '#0A0A0E'; c.fill(); c.stroke(); c.restore(); }
  // body
  c.fillStyle = BK; ell(c, 0, -62, 56, 34, -.25); c.fill(); c.stroke();
  c.strokeStyle = SH; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -62, 44, 24, -.25, Math.PI*1.1, Math.PI*1.8); c.stroke();
  // head
  c.fillStyle = BK; c.strokeStyle = OL; c.lineWidth = 5; const hb = p.fly ? 0 : Math.sin(t*3)*.15 + (Math.floor(t*1.3) % 2 ? .12 : -.08);
  c.save(); c.translate(42, -96); c.rotate(hb);
  circle(c, 0, 0, 26); c.fill(); c.stroke();
  c.fillStyle = '#2A2A30'; c.beginPath(); c.moveTo(18, -8); c.lineTo(66, 4); c.lineTo(18, 12); c.closePath(); c.fill(); c.stroke(); line(c, [[20, 4], [60, 4]], 2.5, OL);
  soft(c, 8, -6, 34, 'rgba(255,30,30,.55)');
  c.fillStyle = '#E3191F'; circle(c, 8, -6, 6.5); c.fill(); c.lineWidth = 3; c.stroke(); c.fillStyle = '#000'; circle(c, 9, -6, 2.6); c.fill(); c.fillStyle = '#FFF'; circle(c, 6, -8, 1.4); c.fill();
  c.restore();
  // near wing
  c.save(); c.translate(-4, -66); c.rotate(p.fly ? 1.2*flap + .2 : -.15);
  c.beginPath(); c.moveTo(-10, -18); c.quadraticCurveTo(40, -30, 50, 0); c.lineTo(-60, 26); c.lineTo(-50, 14); c.lineTo(-66, 10); c.lineTo(-48, 0); c.closePath(); c.fillStyle = '#16161D'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = SH; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, 6); c.lineTo(30, -8); c.stroke();
  c.restore();
  c.restore();
}

// ---------------------------------------------------------------- Mauricio (kit rig) + extras
function mau(c, x, y, s, p = {}){
  MAU.mauFull(c, x, y, s, p);
  if (p.soot){
    const hx = x + (p.headX || 0)*s, hy = y + (-455 + (p.headY || 0))*s, R = 92*s;
    c.save(); circle(c, hx, hy, R - 4*s); c.clip(); c.globalAlpha = .55*clamp(p.soot); c.fillStyle = '#1E1A1A';
    for (const [dx, dy, rx, ry] of [[-.5, .45, .35, .16], [.45, .55, .3, .14], [.55, -.2, .2, .12], [-.2, -.6, .3, .12]]){ ell(c, hx + dx*R, hy + dy*R, rx*R, ry*R, .3); c.fill(); }
    c.restore();
    if (!p.noWisps) wisps(c, hx, hy - R*1.05, p.t || 0, s*1.4, 3);
  }
}

window.SFC = {person, horse, carriage, crow, mau, SPEC};
})();
