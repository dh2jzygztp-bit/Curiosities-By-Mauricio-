'use strict';
// =====================================================================
//  Props + environments for the traffic-light short (crisp vector).
//  Exposes window.SFP.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, clamp, lerp, prog, ease, easeOut, rng, text} = FX;
const {poly, fs, circle, ell, line, limb, soft, shadowEll, gasPuffs, FONT_TW} = SF;
const LAMP = {red:['#FF3B2F', 'rgba(255,60,40,.75)', '#5A1512'], yellow:['#FFC21A', 'rgba(255,190,30,.75)', '#5A4410'], green:['#2EE06A', 'rgba(40,230,110,.7)', '#0F4A24'], white:['#FFFBEA', 'rgba(255,250,225,.8)', '#555048'], amber:['#FFAA1A', 'rgba(255,170,30,.8)', '#5A3A10']};
function lamp(c, x, y, r, col, on, o = {}){
  const L = LAMP[col];
  c.fillStyle = '#0B0B0D'; circle(c, x, y, r + 8); c.fill();
  const g = c.createRadialGradient(x - r*.3, y - r*.3, r*.1, x, y, r);
  if (on > 0){ g.addColorStop(0, '#FFFFFF'); g.addColorStop(.35, L[0]); g.addColorStop(1, L[0]); }
  else { g.addColorStop(0, L[2]); g.addColorStop(1, '#0E0E10'); }
  c.fillStyle = g; circle(c, x, y, r); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  if (on < 1 && on > 0){ c.save(); c.globalAlpha = 1 - on; c.fillStyle = L[2]; circle(c, x, y, r); c.fill(); c.restore(); }
  if (on > 0 && !o.noGlow) soft(c, x, y, r*(o.glow || 5), L[1], on);
}

// ---------------------------------------------------------------- modern traffic light: (x,y) = centre of the middle lamp
function modernLight(c, x, y, s, p = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  if (p.pole !== false){ c.fillStyle = '#2A2C33'; c.fillRect(-16, 250, 32, p.pole || 1400); c.lineWidth = 6; c.strokeStyle = OL; c.strokeRect(-16, 250, 32, p.pole || 1400); }
  c.fillStyle = '#17181C'; c.beginPath(); c.roundRect(-100, -260, 200, 520, 28); c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#26282F'; c.beginPath(); c.roundRect(-84, -244, 30, 488, 14); c.fill();
  const cols = ['red', 'yellow', 'green'];
  cols.forEach((col, i) => {
    const ly = -160 + i*160;
    lamp(c, 0, ly, 62, col, p[col[0]] || 0, {glow:p.glow || 5});
    // visor
    c.fillStyle = '#111215'; c.beginPath(); c.moveTo(-82, ly - 56); c.quadraticCurveTo(0, ly - 104, 82, ly - 56); c.lineTo(76, ly - 46); c.quadraticCurveTo(0, ly - 84, -76, ly - 46); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  });
  if (p.count != null){ c.fillStyle = '#0B0B0D'; c.beginPath(); c.roundRect(120, -60, 170, 120, 16); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); text(c, String(p.count), 205, 4, 96, {color:'#FFC21A', font:'Anton, Impact, sans-serif', weight:400}); }
  c.restore();
}

// ---------------------------------------------------------------- 1868 gas signal (Knight): (x,y) = foot of the plinth
// p: arm 0 (horizontal STOP) .. 1.2 (lowered), lamp 'red'|'green', flame 0..1, leak 0..1, broken, lever (rad), t
function gasSignal(c, x, y, s, p = {}){
  const t = p.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  shadowEll(c, 0, 0, 200, 26, .4);
  const IR = '#1C2620', IRL = '#2E3D33', GOLD = '#C9A44A';
  // plinth
  c.fillStyle = IR; c.beginPath(); c.moveTo(-130, 0); c.lineTo(130, 0); c.lineTo(110, -60); c.lineTo(90, -70); c.lineTo(80, -170); c.lineTo(-80, -170); c.lineTo(-90, -70); c.lineTo(-110, -60); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.fillStyle = GOLD; c.fillRect(-82, -132, 164, 14); c.strokeRect(-82, -132, 164, 14);
  // lever on the plinth
  if (p.lever != null){ c.save(); c.translate(96, -110); c.rotate(p.lever); line(c, [[0, 0], [0, -190]], 22, OL); line(c, [[0, 0], [0, -190]], 12, '#6B6E76'); c.fillStyle = '#C9A44A'; circle(c, 0, -196, 18); c.fill(); c.lineWidth = 6; c.stroke(); c.restore(); c.fillStyle = '#3A3F48'; circle(c, 96, -110, 16); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  // column
  const top = p.broken ? -760 : -1000;
  c.fillStyle = IR; c.beginPath(); c.moveTo(-58, -170); c.lineTo(58, -170); c.lineTo(40, top); c.lineTo(-40, top); c.closePath(); c.fill(); c.lineWidth = 8; c.stroke();
  c.fillStyle = IRL; c.beginPath(); c.moveTo(-40, -170); c.lineTo(-20, -170); c.lineTo(-12, top); c.lineTo(-28, top); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 4; for (const dx of [-14, 8, 26]){ c.beginPath(); c.moveTo(dx*1.3, -180); c.lineTo(dx, top + 10); c.stroke(); }
  for (const ry of [-300, -560, -820]) if (ry > top){ const w = lerp(58, 40, (ry + 170)/(top + 170)) + 10; c.fillStyle = GOLD; c.beginPath(); c.roundRect(-w, ry - 10, w*2, 20, 6); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); }
  if (p.broken){
    // jagged blown-off top, scorch, embers
    c.fillStyle = '#121212'; c.beginPath(); c.moveTo(-44, top + 20); c.lineTo(-30, top - 40); c.lineTo(-10, top); c.lineTo(6, top - 60); c.lineTo(20, top - 10); c.lineTo(44, top - 30); c.lineTo(44, top + 20); c.closePath(); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.ellipse(0, top + 120, 60, 160, 0, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++){ const k = (t*.8 + i/6) % 1; c.fillStyle = `rgba(255,${120 + i*20},40,${1 - k})`; circle(c, Math.sin(i*3 + t*2)*30, top - 20 - k*200, 5); c.fill(); }
    c.restore(); return;
  }
  // capital
  c.fillStyle = IR; c.beginPath(); c.moveTo(-70, top); c.lineTo(70, top); c.lineTo(84, top - 50); c.lineTo(-84, top - 50); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.fillStyle = GOLD; c.fillRect(-84, top - 62, 168, 14); c.strokeRect(-84, top - 62, 168, 14);
  // semaphore arms (both sides)
  const ay = top - 120;
  for (const sx of [-1, 1]){
    c.save(); c.translate(sx*40, ay); c.rotate(sx*(p.arm || 0)); c.scale(sx, 1);
    c.fillStyle = '#D42A22'; c.beginPath(); c.moveTo(0, -24); c.lineTo(420, -30); c.lineTo(420, 30); c.lineTo(0, 24); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
    c.fillStyle = '#F4F0E6'; c.fillRect(340, -26, 30, 52); c.strokeRect(340, -26, 30, 52);
    c.restore();
  }
  c.fillStyle = IR; c.beginPath(); c.roundRect(-46, ay - 60, 92, 120, 10); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#C9A44A'; circle(c, 0, ay, 16); c.fill(); c.lineWidth = 5; c.stroke();
  // lamp housing
  const ly = ay - 160;
  c.fillStyle = IR; c.beginPath(); c.moveTo(-90, ly + 70); c.lineTo(90, ly + 70); c.lineTo(80, ly - 70); c.lineTo(-80, ly - 70); c.closePath(); c.fill(); c.lineWidth = 8; c.stroke();
  const fl = p.flame ?? 1;
  const col = p.lamp || 'red';
  lamp(c, 0, ly, 54, col, fl, {glow:6});
  // flame visible behind the glass
  if (fl > 0){ const fk = 1 + Math.sin(t*23)*.12 + Math.sin(t*37)*.08; c.save(); c.translate(0, ly + 26); c.scale(fk, fk); c.fillStyle = '#FFF4C2'; c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(22, -6, 0, 8); c.quadraticCurveTo(-22, -6, 0, -46); c.fill(); c.restore(); }
  // roof + crown
  c.fillStyle = IR; c.beginPath(); c.moveTo(-110, ly - 66); c.lineTo(110, ly - 66); c.lineTo(0, ly - 170); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.fillStyle = GOLD; c.beginPath(); for (let i = 0; i < 5; i++){ const a = -Math.PI/2 + (i - 2)*.45; c.lineTo(Math.cos(a)*40, ly - 200 + Math.sin(a)*40 + 20); c.lineTo(Math.cos(a + .22)*18, ly - 190 + Math.sin(a + .22)*18 + 20); } c.closePath(); c.fill(); c.lineWidth = 5; c.stroke();
  // gas leak
  if (p.leak){ c.save(); c.globalAlpha = clamp(p.leak); gasPuffs(c, t, 0, ly + 70, {n:6, w:100, rise:220, seed:3}); gasPuffs(c, t, 0, -560, {n:4, w:60, rise:160, seed:8, r:20}); gasPuffs(c, t, 0, -300, {n:3, w:50, rise:120, seed:12, r:16}); c.restore(); }
  c.restore();
}
// cross-section version of the pillar: pipe inside fills with gas (k 0..1)
function gasSection(c, x, y, s, k, t){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = '#1C2620'; c.beginPath(); c.moveTo(-160, 0); c.lineTo(160, 0); c.lineTo(120, -1500); c.lineTo(-120, -1500); c.closePath(); c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#0D1210'; c.beginPath(); c.moveTo(-110, -30); c.lineTo(110, -30); c.lineTo(80, -1470); c.lineTo(-80, -1470); c.closePath(); c.fill();
  // pipe
  c.fillStyle = '#5B5F66'; c.fillRect(-22, -1480, 44, 1460); c.lineWidth = 6; c.strokeStyle = OL; c.strokeRect(-22, -1480, 44, 1460);
  // gas inside, rising
  const gh = 1440*clamp(k);
  const g = c.createLinearGradient(0, -20, 0, -20 - gh); g.addColorStop(0, 'rgba(120,230,90,.95)'); g.addColorStop(1, 'rgba(160,255,120,.7)');
  c.fillStyle = g; c.fillRect(-14, -20 - gh, 28, gh);
  // leaks out of a cracked joint
  c.strokeStyle = '#F4F0E6'; c.lineWidth = 5; c.beginPath(); c.moveTo(22, -700); c.lineTo(10, -712); c.lineTo(22, -724); c.lineTo(8, -740); c.stroke();
  if (k > .35){ c.save(); c.globalAlpha = clamp((k - .35)*3); gasPuffs(c, t, 60, -700, {n:9, w:40, rise:420, seed:4, r:30}); c.restore(); }
  // valve wheel at the bottom
  c.save(); c.translate(0, -120); c.rotate(t*2); c.lineWidth = 10; c.strokeStyle = '#B23A2E'; circle(c, 0, 0, 60); c.stroke(); for (let i = 0; i < 4; i++){ const a = i*TAU/4; line(c, [[0, 0], [Math.cos(a)*60, Math.sin(a)*60]], 8, '#B23A2E'); } c.restore();
  c.restore();
}

// ---------------------------------------------------------------- railway: semaphore signal post, hand lantern, tracks, locomotive
function railSignal(c, x, y, s, p = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  shadowEll(c, 0, 0, 90, 14, .35);
  c.fillStyle = '#E9E3D3'; c.fillRect(-18, -1100, 36, 1100); c.lineWidth = 7; c.strokeStyle = OL; c.strokeRect(-18, -1100, 36, 1100);
  for (let yy = -1050; yy < -50; yy += 140){ c.fillStyle = '#20232A'; c.fillRect(-18, yy, 36, 14); }
  c.fillStyle = '#20232A'; c.beginPath(); c.moveTo(-30, -1100); c.lineTo(30, -1100); c.lineTo(0, -1160); c.closePath(); c.fill(); c.stroke();
  c.save(); c.translate(0, -1000); c.rotate(-(p.arm || 0));
  c.fillStyle = '#D42A22'; c.beginPath(); c.moveTo(-20, -30); c.lineTo(380, -36); c.lineTo(400, 0); c.lineTo(380, 36); c.lineTo(-20, 30); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#F4F0E6'; c.fillRect(300, -32, 28, 64); c.strokeRect(300, -32, 28, 64);
  c.restore();
  lamp(c, -60, -1000, 34, p.lamp || 'red', p.on ?? 1, {glow:7});
  c.restore();
}
function lantern(c, x, y, s, col, on = 1, t = 0){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  c.lineWidth = 10; c.strokeStyle = OL; c.beginPath(); c.arc(0, -150, 60, Math.PI, 0); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#6B6E76'; c.stroke();
  c.fillStyle = '#2B2E35'; c.beginPath(); c.roundRect(-70, -150, 140, 200, 14); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#3B3F48'; c.fillRect(-70, -150, 140, 24); c.strokeRect(-70, -150, 140, 24); c.fillRect(-70, 26, 140, 24); c.strokeRect(-70, 26, 140, 24);
  c.fillStyle = '#2B2E35'; c.beginPath(); c.moveTo(-50, -150); c.lineTo(0, -200); c.lineTo(50, -150); c.closePath(); c.fill(); c.stroke();
  lamp(c, 0, -50, 52, col, on, {glow:6});
  c.restore();
}
function rails(c, yTop, yBot, o = {}){
  const cx = o.cx ?? 540, wTop = o.wTop ?? 60, wBot = o.wBot ?? 900;
  c.save();
  c.fillStyle = o.bed || '#3A342E'; c.beginPath(); c.moveTo(cx - wTop*1.6, yTop); c.lineTo(cx + wTop*1.6, yTop); c.lineTo(cx + wBot*1.6, yBot); c.lineTo(cx - wBot*1.6, yBot); c.closePath(); c.fill();
  for (let i = 0; i < 26; i++){ const k = Math.pow(i/25, 1.8), yy = lerp(yTop, yBot, k), ww = lerp(wTop, wBot, k)*1.25, hh = lerp(3, 40, k); c.fillStyle = '#4A3424'; c.fillRect(cx - ww, yy, ww*2, hh); c.lineWidth = lerp(1, 4, k); c.strokeStyle = OL; c.strokeRect(cx - ww, yy, ww*2, hh); }
  for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(cx + sx*wTop, yTop); c.lineTo(cx + sx*wBot, yBot); c.lineWidth = 16; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#9EA3AD'; c.stroke(); }
  c.restore();
}
// side-view Victorian steam locomotive facing right; (x,y) = rail level under the middle
function locomotive(c, x, y, s, p = {}){
  const t = p.t || 0, roll = p.roll || 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; if (p.flip) c.scale(-1, 1);
  const G = '#1F3A2C', GL = '#2E5A42', BR = '#C9A44A';
  // smoke
  for (let i = 0; i < 8; i++){ const k = (t*.6 + i/8) % 1; c.save(); c.globalAlpha = (1 - k)*.9; c.fillStyle = i % 2 ? '#D8D6D2' : '#BDBAB5'; circle(c, 230 - k*520, -560 - k*260 - Math.sin(k*4 + i)*30, 40 + k*90); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(40,40,40,.6)'; c.stroke(); c.restore(); }
  // frame
  c.fillStyle = '#16161A'; c.fillRect(-420, -170, 820, 40); c.lineWidth = 7; c.strokeStyle = OL; c.strokeRect(-420, -170, 820, 40);
  // cab
  c.fillStyle = G; c.beginPath(); c.moveTo(-420, -170); c.lineTo(-420, -470); c.lineTo(-230, -470); c.lineTo(-230, -170); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#16161A'; c.beginPath(); c.moveTo(-440, -470); c.quadraticCurveTo(-325, -520, -210, -470); c.lineTo(-210, -455); c.lineTo(-440, -455); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#FFD27A'; c.beginPath(); c.roundRect(-390, -430, 120, 90, 10); c.fill(); c.lineWidth = 6; c.stroke(); soft(c, -330, -385, 200, 'rgba(255,190,90,.35)');
  // boiler
  c.fillStyle = G; c.beginPath(); c.roundRect(-230, -390, 560, 220, 40); c.fill(); c.lineWidth = 8; c.stroke();
  c.fillStyle = GL; c.fillRect(-210, -380, 520, 40);
  for (const bx of [-120, 40, 200]){ c.fillStyle = BR; c.fillRect(bx, -390, 18, 220); c.lineWidth = 4; c.strokeRect(bx, -390, 18, 220); }
  // smokebox + chimney + dome
  c.fillStyle = '#16161A'; c.beginPath(); c.roundRect(300, -400, 90, 240, 20); c.fill(); c.lineWidth = 8; c.stroke();
  c.beginPath(); c.moveTo(300, -390); c.lineTo(320, -560); c.lineTo(280, -600); c.lineTo(400, -600); c.lineTo(360, -560); c.lineTo(370, -390); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = BR; c.beginPath(); c.ellipse(60, -400, 50, 40, 0, Math.PI, 0); c.fill(); c.stroke();
  // headlamp
  c.fillStyle = '#16161A'; c.beginPath(); c.roundRect(380, -460, 60, 60, 8); c.fill(); c.stroke(); lamp(c, 440, -430, 22, p.headCol || 'white', 1, {glow:9});
  // cowcatcher
  c.fillStyle = '#7A1E22'; c.beginPath(); c.moveTo(400, -130); c.lineTo(480, -20); c.lineTo(380, -20); c.closePath(); c.fill(); c.lineWidth = 6; c.stroke();
  // wheels
  const wheel = (wx, r) => { c.save(); c.translate(wx, -r); c.rotate(roll*(130/r)); c.fillStyle = '#B23A2E'; circle(c, 0, 0, r); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); for (let i = 0; i < 10; i++){ const a = i*TAU/10; line(c, [[0, 0], [Math.cos(a)*(r - 8), Math.sin(a)*(r - 8)]], 6, OL); } c.fillStyle = BR; circle(c, 0, 0, r*.22); c.fill(); c.stroke(); c.restore(); };
  wheel(-330, 90); wheel(-80, 125); wheel(180, 125); wheel(340, 70);
  // connecting rod
  const ra = roll*(130/125);
  line(c, [[-80 + Math.cos(ra)*60, -125 + Math.sin(ra)*60], [180 + Math.cos(ra)*60, -125 + Math.sin(ra)*60]], 14, OL); line(c, [[-80 + Math.cos(ra)*60, -125 + Math.sin(ra)*60], [180 + Math.cos(ra)*60, -125 + Math.sin(ra)*60]], 7, '#C9CED8');
  // brake sparks
  if (p.brake){ const r2 = rng(Math.floor(t*30)); c.strokeStyle = '#FFE14D'; c.lineWidth = 5; for (let i = 0; i < 18; i++){ const wx = [-80, 180][i % 2], a = Math.PI + .2 + r2()*.9, L = 60 + r2()*160; c.globalAlpha = p.brake; c.beginPath(); c.moveTo(wx - 20, -6); c.lineTo(wx - 20 + Math.cos(a)*L, -6 + Math.sin(a)*L*.5); c.stroke(); } c.globalAlpha = 1; }
  c.restore();
}

// ---------------------------------------------------------------- 1910s–1920s: car, electric signals, bulb
function car(c, x, y, s, p = {}){
  const roll = p.roll || 0;
  c.save(); c.translate(x, y); c.scale(s, s); if (p.flip) c.scale(-1, 1); c.rotate(p.tilt || 0); c.lineJoin = 'round';
  shadowEll(c, 0, 0, 280, 22, .35);
  const B = p.col || '#16171C';
  c.fillStyle = B; c.strokeStyle = OL; c.lineWidth = 8;
  c.beginPath(); c.moveTo(-260, -110); c.lineTo(-250, -250); c.lineTo(-70, -250); c.lineTo(-60, -400); c.lineTo(110, -400); c.lineTo(120, -250); c.lineTo(220, -230); c.lineTo(270, -200); c.lineTo(270, -110); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#9FC3E0'; c.beginPath(); c.moveTo(-40, -380); c.lineTo(90, -380); c.lineTo(98, -270); c.lineTo(-48, -270); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke();
  c.fillStyle = '#26272E'; c.fillRect(-270, -150, 560, 30); c.strokeRect(-270, -150, 560, 30);
  c.fillStyle = '#C9CED8'; c.beginPath(); c.roundRect(230, -250, 40, 80, 6); c.fill(); c.lineWidth = 5; c.stroke();
  lamp(c, 282, -230, 20, 'white', p.lights ?? 1, {glow:8});
  const wheel = wx => { c.save(); c.translate(wx, -95); c.rotate(roll); c.fillStyle = '#111'; circle(c, 0, 0, 95); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.fillStyle = '#D8CBA8'; circle(c, 0, 0, 62); c.fill(); c.stroke(); for (let i = 0; i < 12; i++){ const a = i*TAU/12; line(c, [[0, 0], [Math.cos(a)*60, Math.sin(a)*60]], 5, OL); } c.fillStyle = '#B8902E'; circle(c, 0, 0, 14); c.fill(); c.stroke(); c.restore(); };
  wheel(-170); wheel(180);
  if (p.smoke){ for (let i = 0; i < 5; i++){ const k = (p.t*1.4 + i/5) % 1; c.save(); c.globalAlpha = (1 - k)*.7*p.smoke; c.fillStyle = '#CFCBC4'; circle(c, -300 - k*200, -60 - k*60, 20 + k*40); c.fill(); c.restore(); } }
  c.restore();
}
function signal1914(c, x, y, s, p = {}){ // (x,y) = foot of the post
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  shadowEll(c, 0, 0, 90, 14, .35);
  c.fillStyle = '#3A3F48'; c.fillRect(-16, -900, 32, 900); c.lineWidth = 6; c.strokeStyle = OL; c.strokeRect(-16, -900, 32, 900);
  c.fillStyle = '#2A4A3A'; c.beginPath(); c.roundRect(-110, -1260, 220, 380, 20); c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  lamp(c, 0, -1160, 60, 'red', p.r || 0, {glow:6}); lamp(c, 0, -980, 60, 'green', p.g || 0, {glow:6});
  text(c, 'STOP', 0, -1225, 30, {color:'#F4F0E6', stroke:OL, strokeW:6}); text(c, 'MOVE', 0, -905, 30, {color:'#F4F0E6', stroke:OL, strokeW:6});
  // buzzer
  c.fillStyle = '#C9A44A'; c.beginPath(); c.arc(0, -1270, 30, Math.PI, 0); c.closePath(); c.fill(); c.lineWidth = 6; c.stroke();
  if (p.buzz){ c.strokeStyle = '#FFE14D'; c.lineWidth = 6; for (let i = 1; i <= 3; i++){ c.globalAlpha = p.buzz*(1 - i*.2); c.beginPath(); c.arc(0, -1290, 30 + i*22, Math.PI*1.15, Math.PI*1.85); c.stroke(); } c.globalAlpha = 1; }
  c.restore();
}
function signal1920(c, x, y, s, p = {}){ // three-colour tower; p.empty = no middle bulb yet
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  shadowEll(c, 0, 0, 100, 14, .35);
  c.fillStyle = '#3A3F48'; c.fillRect(-18, -820, 36, 820); c.lineWidth = 6; c.strokeStyle = OL; c.strokeRect(-18, -820, 36, 820);
  c.fillStyle = '#2B2E35'; c.beginPath(); c.roundRect(-110, -1380, 220, 560, 26); c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#C9A44A'; c.beginPath(); c.moveTo(-90, -1380); c.lineTo(0, -1450); c.lineTo(90, -1380); c.closePath(); c.fill(); c.lineWidth = 7; c.stroke();
  lamp(c, 0, -1270, 62, 'red', p.r || 0, {glow:6});
  if (p.empty){ c.fillStyle = '#0B0B0D'; circle(c, 0, -1100, 64); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.fillStyle = '#6B6E76'; circle(c, 0, -1100, 22); c.fill(); c.stroke(); }
  else lamp(c, 0, -1100, 62, 'amber', p.y || 0, {glow:7});
  lamp(c, 0, -930, 62, 'green', p.g || 0, {glow:6});
  c.restore();
}
function bulb(c, x, y, s, on = 0, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  if (on > 0) soft(c, 0, -20, 360, 'rgba(255,170,30,.8)', on);
  const g = c.createRadialGradient(-20, -50, 10, 0, -20, 110); g.addColorStop(0, on > 0 ? '#FFF6D0' : '#E8D9B0'); g.addColorStop(1, on > 0 ? '#FFAA1A' : '#B98A3A');
  c.fillStyle = g; c.beginPath(); c.moveTo(-40, 60); c.bezierCurveTo(-46, 20, -96, -10, -96, -70); c.bezierCurveTo(-96, -140, -40, -170, 0, -170); c.bezierCurveTo(40, -170, 96, -140, 96, -70); c.bezierCurveTo(96, -10, 46, 20, 40, 60); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = on > 0 ? '#FFF' : '#6B4A20'; c.lineWidth = 5; c.beginPath(); c.moveTo(-18, 50); c.lineTo(-18, -40); c.lineTo(-6, -60); c.lineTo(6, -40); c.lineTo(18, -60); c.lineTo(18, 50); c.stroke();
  c.fillStyle = '#B8BCC6'; c.beginPath(); c.roundRect(-44, 56, 88, 70, 8); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.lineWidth = 4; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(-44, 70 + i*15); c.lineTo(44, 64 + i*15); c.stroke(); }
  c.fillStyle = '#2A2A2A'; c.beginPath(); c.moveTo(-26, 126); c.lineTo(26, 126); c.lineTo(10, 150); c.lineTo(-10, 150); c.closePath(); c.fill(); c.stroke();
  c.restore();
}

// ---------------------------------------------------------------- London 1868
function bigBen(c, x, gy, s, t = 0, lit = 1){
  c.save(); c.translate(x, gy); c.scale(s, s); c.lineJoin = 'round';
  const SIL = '#232234', SILL = '#2F2E44';
  c.fillStyle = SIL; c.strokeStyle = OL; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-90, 0); c.lineTo(-90, -1150); c.lineTo(90, -1150); c.lineTo(90, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = SILL; c.fillRect(-90, -1150, 40, 1150);
  for (let yy = -1100; yy < -100; yy += 90){ c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-60, yy, 20, 50); c.fillRect(40, yy, 20, 50); }
  // clock stage
  c.fillStyle = SIL; c.beginPath(); c.roundRect(-115, -1450, 230, 300, 6); c.fill(); c.stroke();
  soft(c, 0, -1300, 260, 'rgba(255,220,140,.4)', lit);
  c.fillStyle = lit ? '#F6E7B8' : '#5A5560'; circle(c, 0, -1300, 92); c.fill(); c.lineWidth = 8; c.stroke();
  c.lineWidth = 3; for (let i = 0; i < 12; i++){ const a = i*TAU/12; c.beginPath(); c.moveTo(Math.cos(a)*78, -1300 + Math.sin(a)*78); c.lineTo(Math.cos(a)*88, -1300 + Math.sin(a)*88); c.stroke(); }
  line(c, [[0, -1300], [Math.cos(-1.9)*50, -1300 + Math.sin(-1.9)*50]], 8, OL); line(c, [[0, -1300], [Math.cos(t*.2 - 1)*72, -1300 + Math.sin(t*.2 - 1)*72]], 5, OL);
  // belfry + spire
  c.fillStyle = SIL; c.beginPath(); c.moveTo(-105, -1450); c.lineTo(105, -1450); c.lineTo(85, -1600); c.lineTo(-85, -1600); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-95, -1600); c.lineTo(95, -1600); c.lineTo(0, -1900); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(0, -1900); c.lineTo(0, -1990); c.lineWidth = 8; c.stroke();
  for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*105, -1450); c.lineTo(sx*112, -1560); c.lineTo(sx*92, -1450); c.closePath(); c.fillStyle = SIL; c.fill(); c.lineWidth = 5; c.stroke(); }
  c.restore();
}
function parliament(c, x0, x1, gy, s = 1, seed = 3){
  const r = rng(seed); const SIL = '#1E1D2D';
  c.save(); c.lineJoin = 'round'; c.fillStyle = SIL; c.strokeStyle = OL; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x0, gy); let x = x0;
  while (x < x1){ const w = (40 + r()*70)*s, h = (260 + r()*220)*s; c.lineTo(x, gy - h); c.lineTo(x + w*.2, gy - h - 60*s); c.lineTo(x + w*.4, gy - h); c.lineTo(x + w, gy - h + r()*40*s); x += w; }
  c.lineTo(x1, gy); c.closePath(); c.fill(); c.stroke();
  // lit windows
  const r2 = rng(seed + 9);
  for (let i = 0; i < (x1 - x0)/30; i++){ const wx = x0 + r2()*(x1 - x0), wy = gy - (60 + r2()*200)*s; if (r2() < .5){ c.fillStyle = '#FFCF6B'; c.fillRect(wx, wy, 12*s, 24*s); soft(c, wx + 6*s, wy + 12*s, 40*s, 'rgba(255,190,90,.35)'); } }
  c.restore();
}
function rowHouses(c, x0, x1, gy, s = 1, seed = 5, o = {}){
  const r = rng(seed);
  c.save(); c.lineJoin = 'round';
  let x = x0;
  while (x < x1){
    const w = (170 + r()*90)*s, h = (420 + r()*260)*s, col = o.cols ? o.cols[Math.floor(r()*o.cols.length)] : ['#3A2F3B', '#33303F', '#3D3436', '#2F3140'][Math.floor(r()*4)];
    c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 6; c.fillRect(x, gy - h, w, h); c.strokeRect(x, gy - h, w, h);
    c.fillStyle = '#211E28'; c.beginPath(); c.moveTo(x - 10*s, gy - h); c.lineTo(x + w/2, gy - h - 90*s); c.lineTo(x + w + 10*s, gy - h); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2A2630'; c.fillRect(x + w*.7, gy - h - 120*s, 30*s, 80*s); c.strokeRect(x + w*.7, gy - h - 120*s, 30*s, 80*s);
    for (let fy = gy - h + 50*s; fy < gy - 120*s; fy += 130*s) for (let fx = x + 26*s; fx < x + w - 50*s; fx += 70*s){
      const on = r() < (o.lit ?? .45);
      c.fillStyle = on ? (o.win || '#FFC766') : '#141320'; c.fillRect(fx, fy, 40*s, 66*s); c.lineWidth = 4; c.strokeRect(fx, fy, 40*s, 66*s);
      c.beginPath(); c.moveTo(fx + 20*s, fy); c.lineTo(fx + 20*s, fy + 66*s); c.moveTo(fx, fy + 33*s); c.lineTo(fx + 40*s, fy + 33*s); c.lineWidth = 3; c.stroke();
      if (on) soft(c, fx + 20*s, fy + 33*s, 70*s, 'rgba(255,190,90,.3)');
    }
    if (o.shop && r() < .7){ const sc = ['#7A1E22', '#1F3A2C', '#2A3762', '#6B4A20'][Math.floor(r()*4)]; c.fillStyle = sc; c.fillRect(x + 10*s, gy - 150*s, w - 20*s, 50*s); c.lineWidth = 5; c.strokeRect(x + 10*s, gy - 150*s, w - 20*s, 50*s); for (let k = 0; k < 6; k++){ c.fillStyle = k % 2 ? '#F4F0E6' : sc; c.beginPath(); c.moveTo(x + 10*s + k*(w - 20*s)/6, gy - 100*s); c.lineTo(x + 10*s + (k + 1)*(w - 20*s)/6, gy - 100*s); c.lineTo(x + 10*s + (k + .5)*(w - 20*s)/6, gy - 70*s); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); } }
    c.fillStyle = '#1A1720'; c.fillRect(x + w/2 - 26*s, gy - 110*s, 52*s, 110*s); c.lineWidth = 5; c.strokeRect(x + w/2 - 26*s, gy - 110*s, 52*s, 110*s);
    x += w;
  }
  c.restore();
}
function streetLamp(c, x, gy, s = 1, on = 1, col = 'rgba(255,200,110,.55)'){
  c.save(); c.translate(x, gy); c.scale(s, s); c.lineJoin = 'round';
  c.fillStyle = '#1C1E24'; c.fillRect(-10, -520, 20, 520); c.lineWidth = 5; c.strokeStyle = OL; c.strokeRect(-10, -520, 20, 520);
  c.beginPath(); c.moveTo(-36, -520); c.lineTo(36, -520); c.lineTo(46, -600); c.lineTo(-46, -600); c.closePath(); c.fillStyle = on ? '#FFE3A0' : '#3A3A44'; c.fill(); c.stroke();
  c.fillStyle = '#1C1E24'; c.beginPath(); c.moveTo(-56, -600); c.lineTo(56, -600); c.lineTo(0, -640); c.closePath(); c.fill(); c.stroke();
  if (on) soft(c, 0, -560, 260, col, on);
  c.restore();
}
// ---------------------------------------------------------------- small cards
function calendar(c, x, y, s, mon, day, year, k = 1){
  c.save(); c.translate(x, y); c.scale(s*k, s*k); c.rotate(-.05); c.lineJoin = 'round';
  c.fillStyle = '#F4F0E6'; c.beginPath(); c.roundRect(-170, -190, 340, 380, 18); c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  c.fillStyle = '#C8241D'; c.beginPath(); c.roundRect(-170, -190, 340, 110, [18, 18, 0, 0]); c.fill(); c.stroke();
  text(c, mon, 0, -134, 70, {font:'Anton, Impact, sans-serif', weight:400, color:'#FFF'});
  text(c, String(day), 0, 30, 190, {font:'Anton, Impact, sans-serif', weight:400, color:'#17120F'});
  text(c, String(year), 0, 150, 52, {font:FONT_TW, weight:400, color:'#17120F'});
  for (const sx of [-1, 1]){ c.fillStyle = '#6B6E76'; c.beginPath(); c.roundRect(sx*90 - 12, -214, 24, 60, 10); c.fill(); c.lineWidth = 6; c.stroke(); }
  c.restore();
}
function speedSign(c, x, y, s, n){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#6B6E76'; c.fillRect(-10, 120, 20, 500); c.lineWidth = 5; c.strokeStyle = OL; c.strokeRect(-10, 120, 20, 500);
  c.fillStyle = '#FAFAF5'; c.beginPath(); c.roundRect(-110, -140, 220, 270, 16); c.fill(); c.lineWidth = 9; c.stroke();
  c.lineWidth = 5; c.beginPath(); c.roundRect(-94, -124, 188, 238, 10); c.stroke();
  text(c, 'SPEED', 0, -88, 40, {color:'#17120F', font:'Anton, Impact, sans-serif', weight:400}); text(c, 'LIMIT', 0, -46, 40, {color:'#17120F', font:'Anton, Impact, sans-serif', weight:400});
  text(c, String(n), 0, 40, 120, {color:'#17120F', font:'Anton, Impact, sans-serif', weight:400});
  c.restore();
}

window.SFP = {lamp, modernLight, gasSignal, gasSection, railSignal, lantern, rails, locomotive, car, signal1914, signal1920, bulb, bigBen, parliament, rowHouses, streetLamp, calendar, speedSign};
})();
