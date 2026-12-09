'use strict';
// =====================================================================
//  OCEAN SIZES — one world going down, drawn in 2.5D parallax layers (no blur).
//    SET.sea(c, t, cam, o)   o.depth: 0 bright coral reef · 1 open blue · 2 twilight · 3 total darkness
//                            o.reef (coral floor), o.floor (y of the sand), o.fish (reef fish), o.school (far school),
//                            o.jellies, o.red (0..1 blood-red prehistoric water), o.mid / o.front (callbacks in world space)
//    SET.lamp(c, x, y, ang, len, k)   Mauricio's dive-lamp beam + the darkness around it (screen space)
//    SET.dark(c, x, y, r, k)          a spotlight hole in the darkness (screen space)
//    corals: SET.fan (pink sea fan, home of the pygmy seahorse), SET.branch, SET.brain, SET.anemone, SET.kelp, SET.rock
// =====================================================================
(function(){
const {W, H, TAU, OL, clamp, lerp, prog, ease, rng, glow} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade, P} = NP;
const L = (c, cam, f, fn) => NP.layer(c, cam, f, fn);
const SET = NP.SET = NP.SET || {};
const fs = OS.fs;
const mix = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255]; const A = ch(pa), B = ch(pb);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
const ramp = (cols, d) => { d = clamp(d, 0, cols.length - 1); const i = Math.min(cols.length - 2, Math.floor(d)); return mix(cols[i], cols[i + 1], d - i); };
SET.mix = mix; SET.ramp = ramp;
const TOP = ['#62D8F2', '#2A8DD2', '#123C78', '#040A1C'], BOT = ['#178AB8', '#0C4C8E', '#061A40', '#010308'];
SET.water = d => ramp(BOT, d);

// ---------------------------------------------------------------- corals and plants
SET.fan = function(c, x, y, s, t, col = '#FF6F91'){
  c.save(); c.translate(x, y); c.rotate(Math.sin(t*.9 + x)*.04); c.scale(s, s); c.lineCap = 'round';
  const br = (x0, y0, a, len, w, d, R) => { const x1 = x0 + Math.cos(a)*len, y1 = y0 + Math.sin(a)*len;
    c.strokeStyle = OL; c.lineWidth = w + 7; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
    if (d > 0){ br(x1, y1, a - .38 - R()*.2, len*.78, w*.78, d - 1, R); br(x1, y1, a + .38 + R()*.2, len*.78, w*.78, d - 1, R); }
    else { c.beginPath(); c.arc(x1, y1, w*.9 + 3, 0, TAU); c.fillStyle = OL; c.fill(); c.beginPath(); c.arc(x1, y1, w*.9, 0, TAU); c.fillStyle = shade(col, 1.25); c.fill(); } };
  br(0, 0, -Math.PI/2, 130, 22, 5, rng(Math.floor(x) + 3));
  c.restore();
};
SET.branch = function(c, x, y, s, t, col = '#FFA94D'){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  const R = rng(Math.floor(x*7) + 11);
  const br = (x0, y0, a, len, w, d) => { const x1 = x0 + Math.cos(a)*len, y1 = y0 + Math.sin(a)*len;
    c.strokeStyle = OL; c.lineWidth = w + 8; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
    c.strokeStyle = shade(col, 1.25); c.lineWidth = w*.3; c.beginPath(); c.moveTo(x0 - w*.15, y0); c.lineTo(x1 - w*.15, y1); c.stroke();
    if (d > 0){ br(x1, y1, a - .5 + R()*.2, len*.75, w*.82, d - 1); br(x1, y1, a + .45 + R()*.2, len*.75, w*.82, d - 1); } };
  br(0, 0, -Math.PI/2, 120, 40, 3);
  c.restore();
};
SET.brain = function(c, x, y, s, col = '#C0EB75'){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.ellipse(0, 0, 170, 120, 0, Math.PI, 0); c.closePath(); fs(c, grad(c, 0, -120, 0, 0, [[0, shade(col, 1.1)], [1, shade(col, .78)]]), 8);
  c.save(); c.clip(); c.strokeStyle = shade(col, .65); c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 6; i++){ c.beginPath(); for (let k = 0; k <= 24; k++){ const xx = -170 + k*14.5, yy = -14 - i*18 + Math.sin(k*1.1 + i*1.7)*7; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  c.restore(); c.restore();
};
SET.anemone = function(c, x, y, s, t, col = '#B197FC', tip = '#F3D9FA'){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  for (let i = 0; i < 15; i++){ const a = -Math.PI/2 + (i - 7)*.17, sw = Math.sin(t*1.8 + i*.6)*.25, L0 = 120 + (i % 3)*20;
    const pts = []; for (let k = 0; k <= 8; k++){ const u = k/8, aa = a + sw*u; pts.push([Math.cos(a)*30*(1 - u) + Math.cos(aa)*L0*u, -10 + Math.sin(aa)*L0*u]); }
    OS.tube(c, pts, 13, 9, col, 5); const e = pts[pts.length - 1]; dot(c, e[0], e[1], 10, tip, 4); }
  c.beginPath(); c.ellipse(0, 0, 70, 30, 0, 0, TAU); fs(c, shade(col, .75), 7);
  c.restore();
};
SET.kelp = function(c, x, y, h, t, col = '#2F9E44'){
  c.save(); c.lineCap = 'round';
  const pts = []; for (let k = 0; k <= 12; k++){ const u = k/12; pts.push([x + Math.sin(t*1.2 + u*3 + x*.01)*30*u, y - h*u]); }
  c.strokeStyle = OL; c.lineWidth = 26; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.strokeStyle = col; c.lineWidth = 16; c.stroke();
  for (let k = 2; k < 12; k += 2){ const q = pts[k], sd = k % 4 ? 1 : -1; c.save(); c.translate(q[0], q[1]); c.rotate(sd*.9 + Math.sin(t*1.5 + k)*.2); c.beginPath(); c.ellipse(sd*38, 0, 44, 16, 0, 0, TAU); fs(c, shade(col, 1.15), 5); c.restore(); }
  c.restore();
};
SET.rock = function(c, x, y, s, col = '#5C6B7A', o = {}){
  c.save(); c.translate(x, y); c.scale(s*(o.flip ? -1 : 1), s);
  c.beginPath(); c.moveTo(-280, 40); c.bezierCurveTo(-300, -110, -210, -250, -60, -280); c.bezierCurveTo(70, -310, 210, -230, 260, -110); c.bezierCurveTo(300, -20, 280, 40, 270, 40); c.closePath();
  fs(c, grad(c, 0, -300, 0, 40, [[0, shade(col, 1.2)], [1, shade(col, .6)]]), 9);
  c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(-80, -220, 100, 30, -.3, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-130, -150); c.lineTo(-50, -60); c.moveTo(90, -210); c.lineTo(130, -100); c.stroke();
  c.restore();
};

// ---------------------------------------------------------------- the world
const SNOW = Array.from({length:90}, (_, i) => { const r = rng(300 + i); return {x:r()*2600 - 760, y:r()*2400, z:r(), r:1.5 + r()*3.5}; });
const SCHOOL = Array.from({length:34}, (_, i) => { const r = rng(500 + i); return {x:(i % 9)*44 + r()*30, y:Math.floor(i/9)*34 + r()*26, p:r()*TAU}; });
SET.sea = function(c, t, cam, o = {}){
  const d = o.depth ?? 0, red = o.red || 0, fl = o.floor ?? 1640;
  // 1) water + surface + light rays
  L(c, cam, .06, c => {
    let top = ramp(TOP, d), bot = ramp(BOT, d);
    if (red){ top = mix(top, '#3A0610', red); bot = mix(bot, '#0C0104', red); }
    fillAll(c, grad(c, 0, -500, 0, 2300, [[0, top], [1, bot]]));
    const sa = clamp(1 - d*1.1);
    if (sa > 0){ c.save(); c.globalAlpha = sa;
      c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-1600, -260); for (let x = -1600; x <= 2700; x += 40) c.lineTo(x, -260 + Math.sin(x*.012 + t*2)*18 + Math.sin(x*.031 - t*1.3)*8); c.lineTo(2700, -900); c.lineTo(-1600, -900); c.closePath(); c.fill();
      glow(c, 700, -300, 700, 'rgba(255,255,220,.35)'); c.restore(); }
    const ba = clamp(1 - d*.55)*(1 - red);
    if (ba > 0) NP.beams(c, t, -400, -320, .2, 10, 2300, `rgba(220,250,255,${.2*ba})`);
  });
  // 2) far life: reef ridge / distant school / jellies / bioluminescence
  L(c, cam, .2, c => {
    const hz = mix(ramp(BOT, d), ramp(TOP, d), .45);
    if (d < 1.6 && o.ridge !== false){ c.fillStyle = mix(hz, '#0A3A5A', .35); c.beginPath(); c.moveTo(-1400, 2200); for (let i = 0; i <= 26; i++){ const x = -1400 + i*160; c.lineTo(x, fl - 120 - Math.abs(Math.sin(i*1.9))*220 - (i % 5 === 0 ? 160 : 0) + d*260); } c.lineTo(2800, 2200); c.closePath(); c.fill(); }
    if (o.school !== false && d < 2.4){ c.save(); c.fillStyle = `rgba(10,40,70,${.55*(1 - d/2.6)})`; const x0 = ((t*70) % 2600) - 900, y0 = o.schoolY ?? 520;
      for (const f of SCHOOL){ const x = x0 + f.x, y = y0 + f.y + Math.sin(t*2 + f.p)*10; c.beginPath(); c.ellipse(x, y, 16, 6, 0, 0, TAU); c.moveTo(x - 14, y); c.lineTo(x - 27, y - 7); c.lineTo(x - 27, y + 7); c.closePath(); c.fill(); } c.restore(); }
    if (o.jellies || (d > 1.4 && d < 2.8 && o.jellies !== false)){ for (let i = 0; i < 4; i++){ const R = rng(70 + i); OS.jelly(c, -200 + R()*1500, 300 + R()*1100, .7 + R()*.5, t + i*2, `rgba(${170 + i*20},150,255,.45)`); } }
    if (d > 2.2){ c.save(); const k = clamp(d - 2.2); for (let i = 0; i < 46; i++){ const R = rng(900 + i), x = -500 + R()*2100, y = -200 + R()*2300, tw = .5 + .5*Math.sin(t*(1 + R()*2) + i*2);
      c.globalAlpha = k*tw*.9; glow(c, x, y, 18, i % 3 ? 'rgba(90,220,255,.9)' : 'rgba(170,255,170,.9)'); dot(c, x, y, 3, '#CFFFFF', 0); } c.restore(); }
  });
  // 3) mid: rocks, corals and kelp (the reef), or the drop-off cliff
  L(c, cam, .5, c => {
    const tint = mix('#4E6A86', ramp(BOT, d), clamp(.25 + d*.3));
    if (o.reef){
      for (const [x, s, f] of [[-520, 1.1, 0], [1500, 1.2, 1], [560, .8, 0]]) SET.rock(c, x, fl - 40, s, tint, {flip:f});
      for (const [x, h] of [[-300, 700], [-180, 560], [1260, 760], [1380, 600]]) SET.kelp(c, x, fl, h, t, mix('#2F9E44', ramp(BOT, d), .3));
      SET.branch(c, 120, fl - 20, .9, t, mix('#FFA94D', tint, .35)); SET.fan(c, 930, fl - 30, 1.1, t, mix('#F06595', tint, .35)); SET.brain(c, 380, fl - 10, .7, mix('#C0EB75', tint, .35));
    } else if (o.cliff){ c.fillStyle = mix('#2D4A66', ramp(BOT, d), clamp(.3 + d*.3)); c.beginPath(); c.moveTo(-1400, -800); c.lineTo(-300, -800);
      for (let i = 0; i <= 20; i++){ const y = -800 + i*170; c.lineTo(-300 + Math.sin(i*1.7)*90 + (i % 3)*40, y); } c.lineTo(-1400, 2800); c.closePath(); fs(c, c.fillStyle, 9); }
    if (o.mid) o.mid(c);
  });
  // 4) near: sand + big corals + reef fish
  L(c, cam, 1, c => {
    if (o.reef){
      const sand = mix('#F4D58D', ramp(BOT, d), .25);
      c.fillStyle = sand; c.beginPath(); c.moveTo(-1600, fl); for (let x = -1600; x <= 2700; x += 100) c.lineTo(x, fl + Math.sin(x*.004)*34); c.lineTo(2700, 3400); c.lineTo(-1600, 3400); c.closePath(); c.fill();
      c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); for (let x = -1600; x <= 2700; x += 100){ const y = fl + Math.sin(x*.004)*34; x === -1600 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; for (let i = 0; i < 9; i++){ const y = fl + 60 + i*40; c.beginPath(); for (let x = -900; x <= 2000; x += 60) c.lineTo(x, y + Math.sin(x*.01 + t*1.5 + i)*8); c.stroke(); }
      const R = rng(19); for (let i = 0; i < 16; i++) dot(c, -600 + R()*2300, fl + 50 + R()*260, 7 + R()*12, shade(sand, .8 + R()*.25), 4);
      SET.branch(c, -120, fl + 60, 1.25, t, '#FF8787'); SET.anemone(c, 1180, fl + 70, 1.2, t, '#B197FC'); SET.brain(c, 700, fl + 70, 1, '#94D82D'); SET.fan(c, 330, fl + 50, 1.0, t, '#FF922B');
      SET.anemone(c, -420, fl + 90, 1.0, t + 2, '#F783AC', '#FFF0F6');
    }
    if (o.fish !== false && (o.reef || o.fish)){ const n = o.fishN ?? 10; for (let i = 0; i < n; i++){ const R = rng(40 + i), dir = i % 2 ? 1 : -1, sp = 60 + R()*90, span = 2600;
      let x = ((R()*span + t*sp*dir) % span + span) % span - 800; if (o.scatter){ const k = o.scatter, ang = R()*TAU; x += Math.cos(ang)*k*1600; }
      const y = (o.fishY ?? 900) + R()*700 + Math.sin(t*2 + i)*20 + (o.scatter ? Math.sin(R()*TAU)*o.scatter*1400 : 0);
      OS.reefFish(c, x, y, .8 + R()*.6, t + i, i, dir < 0); } }
    if (o.front) o.front(c);
  });
  // 5) marine snow + plankton, closest layer (bigger, faster)
  L(c, cam, 1.35, c => {
    const k = o.snow ?? 1; if (k <= 0) return;
    c.save(); for (const s of SNOW){ const y = ((s.y - t*(12 + s.z*26)) % 2400 + 2400) % 2400 - 240, x = s.x + Math.sin(t*.8 + s.y)*14;
      c.globalAlpha = (.25 + s.z*.5)*k; c.fillStyle = red ? 'rgba(255,190,180,.8)' : 'rgba(225,245,255,.9)'; c.beginPath(); c.arc(x, y, s.r*(.6 + s.z), 0, TAU); c.fill(); }
    c.restore();
    if (d < 1.5) { P.bubbles(c, 140, 1900, 2100, t, 6, 1, 3); P.bubbles(c, 980, 1900, 2100, t + 2, 5, .9, 8); }
  });
};

// ---------------------------------------------------------------- darkness and the dive lamp (screen space)
SET.dark = function(c, x, y, r, k = 1, col = '2,4,12'){
  if (k <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const g = c.createRadialGradient(x, y, r*.35, x, y, r); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.7, `rgba(${col},${.7*k})`); g.addColorStop(1, `rgba(${col},${.97*k})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
};
SET.lamp = function(c, x, y, ang, len, k = 1, o = {}){
  if (k <= 0) return;
  const spread = o.spread || .32, ex = x + Math.cos(ang)*len, ey = y + Math.sin(ang)*len;
  // darkness everywhere except the cone
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.beginPath(); c.rect(0, 0, W, H); c.moveTo(x, y); c.lineTo(x + Math.cos(ang - spread)*len*1.6, y + Math.sin(ang - spread)*len*1.6); c.lineTo(x + Math.cos(ang + spread)*len*1.6, y + Math.sin(ang + spread)*len*1.6); c.closePath();
  c.fillStyle = `rgba(2,4,12,${.93*k})`; c.fill('evenodd');
  // soft edge of the cone + the light itself
  const g = c.createRadialGradient(x, y, 20, x, y, len*1.5); g.addColorStop(0, `rgba(255,250,215,${.42*k})`); g.addColorStop(.6, `rgba(220,240,255,${.12*k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang - spread)*len*1.6, y + Math.sin(ang - spread)*len*1.6); c.lineTo(x + Math.cos(ang + spread)*len*1.6, y + Math.sin(ang + spread)*len*1.6); c.closePath(); c.fill();
  c.globalCompositeOperation = 'source-over';
  const g2 = c.createRadialGradient(ex, ey, 0, ex, ey, len*.9); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, `rgba(2,4,12,${.5*k})`);
  c.fillStyle = g2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang - spread)*len*1.6, y + Math.sin(ang - spread)*len*1.6); c.lineTo(x + Math.cos(ang + spread)*len*1.6, y + Math.sin(ang + spread)*len*1.6); c.closePath(); c.fill();
  glow(c, x, y, 70, `rgba(255,250,210,${.9*k})`);
  c.restore();
};
// the dive lamp held in a hand (drawn in world space)
SET.torch = function(c, x, y, s, ang, on = true){
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.beginPath(); c.roundRect(-70, -22, 120, 44, 12); fs(c, '#343A40', 6); c.beginPath(); c.moveTo(50, -30); c.lineTo(84, -38); c.lineTo(84, 38); c.lineTo(50, 30); c.closePath(); fs(c, '#FFD43B', 6);
  if (on){ c.beginPath(); c.ellipse(84, 0, 8, 34, 0, 0, TAU); c.fillStyle = '#FFFBE6'; c.fill(); }
  c.restore();
};
})();
