'use strict';
// =====================================================================
//  Shot templates for "Why are traffic lights red, yellow and green?"
//  Every time below is ABSOLUTE (seconds in the voiceover), so shots can be
//  re-cut without touching the animation. T = absolute time in a draw.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, rng, text} = FX;
const {layer, headline, label, flash, circle, ell, line, soft, sky, stars, moon, fog, cobbles, asphalt, explosion, wisps, gasPuffs, FONT_TW, RED} = SF;
const P = SFP, C_ = SFC;

function toScreen(C, wx, wy, d = 1){ const z = Math.pow(C.z, d); return [W/2 + C.sx + (wx - (540 + (C.x - 540)*d))*z, H/2 + C.sy + (wy - (960 + (C.y - 960)*d))*z]; }
function def(name, fn){
  TPL[name] = {dur:1, draw(c, lt, s, X){
    const T = lt + s.s, C = SF.cam(T, s);
    const M = (x, y, sc, p = {}) => C_.mau(c, x, y, sc, Object.assign({t:T, talk:s.mute ? 0 : X.talk(lt), blink:X.blink(lt)}, p));
    fn(c, T, C, s, M, X);
    for (const L of s.labels || []){ const LL = Object.assign({}, L); if (L.w){ const [px, py] = toScreen(C, L.w[0], L.w[1], L.d || 1); LL.px = px; LL.py = py; } label(c, T, LL); }
    headline(c, T, s.head, s.headStyle);
  }};
}
const ph = (T, a, b) => prog(T, a, b);

// ---------------------------------------------------------------- environments
function london(c, C, T, o = {}){
  layer(c, C, .12, () => { sky(c, o.top || '#0B0E26', o.bot || '#3D2B55'); stars(c, T, o.stars ?? .8); if (o.moon !== false) moon(c, 830, 380, 58); });
  layer(c, C, .3, () => { P.parliament(c, -900, 2000, 1330, 1, 3); P.bigBen(c, o.benX ?? 760, 1330, .62, T); c.fillStyle = '#1A1828'; c.fillRect(-1400, 1330, 3900, 1500); });
  layer(c, C, .42, () => fog(c, T, 1260, '190,200,235', .3, 26, 2));
  layer(c, C, .72, () => { P.rowHouses(c, -1000, 150, 1420, .9, 5); P.rowHouses(c, 930, 2200, 1420, .9, 8); c.fillStyle = '#24222C'; c.fillRect(-1400, 1420, 3900, 1500); P.streetLamp(c, 140, 1440, .9, 1); P.streetLamp(c, 940, 1440, .9, 1); });
  layer(c, C, 1, () => cobbles(c, 1420, 1920, {wet:true}));
  if (o.fogFront !== false) layer(c, C, 1.15, () => fog(c, T, 1760, '200,210,240', .16, 40, 7));
}
function railYard(c, C, T, o = {}){
  layer(c, C, .12, () => { sky(c, '#0A0C1E', '#24203E'); stars(c, T, .9); });
  layer(c, C, .35, () => { const r = rng(4); c.fillStyle = '#121220'; c.beginPath(); c.moveTo(-1400, 1250); for (let x = -1400; x < 2500; x += 60) c.lineTo(x, 1250 - 40 - r()*90); c.lineTo(2500, 1250); c.lineTo(2500, 2600); c.lineTo(-1400, 2600); c.closePath(); c.fill(); });
  layer(c, C, .5, () => fog(c, T, 1230, '170,180,215', .25, 18, 4));
  layer(c, C, 1, () => { c.fillStyle = '#1E1B22'; c.fillRect(-1400, 1240, 3900, 1600); P.rails(c, 1240, 2100, {cx:o.cx ?? 540, wTop:30, wBot:520}); });
}
function modernStreet(c, C, T, o = {}){
  layer(c, C, .12, () => { sky(c, '#070A18', '#1D2240'); stars(c, T, .5); });
  layer(c, C, .3, () => { const r = rng(21); for (let i = 0; i < 26; i++){ const x = -900 + i*130 + r()*40, h = 400 + r()*700, w = 110 + r()*60; c.fillStyle = '#121528'; c.fillRect(x, 1380 - h, w, h + 600); c.lineWidth = 4; c.strokeStyle = OL; c.strokeRect(x, 1380 - h, w, h + 600); for (let wy = 1380 - h + 30; wy < 1340; wy += 46) for (let wx = x + 14; wx < x + w - 20; wx += 30) if (r() < .35){ c.fillStyle = r() < .5 ? '#FFD98A' : '#9FD0FF'; c.fillRect(wx, wy, 14, 22); } } });
  layer(c, C, .5, () => fog(c, T, 1340, '120,140,200', .18, 14, 9));
  layer(c, C, 1, () => { asphalt(c, 1400, 1920, {zebra:o.zebra}); c.fillStyle = '#2B2D35'; c.fillRect(-1400, 1380, 3900, 30); c.lineWidth = 5; c.strokeStyle = OL; c.strokeRect(-1400, 1380, 3900, 30); });
}
function town1910(c, C, T, o = {}){
  layer(c, C, .12, () => { sky(c, o.top || '#F2A25C', o.bot || '#FFE0A8'); });
  layer(c, C, .3, () => { c.fillStyle = 'rgba(120,70,60,.55)'; const r = rng(6); for (let i = 0; i < 22; i++){ const x = -900 + i*160, h = 300 + r()*500; c.fillRect(x, 1300 - h, 140, h + 800); } });
  layer(c, C, .7, () => { P.rowHouses(c, -1000, 2200, 1420, .9, o.seed || 12, {cols:['#8A3B2E', '#7A3428', '#94503A', '#6E3A30'], lit:.25, win:'#FFE7A8', shop:true}); c.fillStyle = '#5A5450'; c.fillRect(-1400, 1420, 3900, 1500);
    for (const px of [-300, 420, 1180]){ c.fillStyle = '#3A2A20'; c.fillRect(px, 800, 18, 640); c.lineWidth = 4; c.strokeStyle = OL; c.strokeRect(px, 800, 18, 640); c.fillRect(px - 70, 830, 158, 14); c.strokeRect(px - 70, 830, 158, 14); }
    c.strokeStyle = '#1C1C1C'; c.lineWidth = 3; for (let k = 0; k < 2; k++){ c.beginPath(); c.moveTo(-1400, 836 + k*20); c.quadraticCurveTo(-60, 900 + k*20, 429, 836 + k*20); c.quadraticCurveTo(800, 900 + k*20, 1189, 836 + k*20); c.quadraticCurveTo(1700, 900, 2500, 836); c.stroke(); } });
  layer(c, C, 1, () => { const g = c.createLinearGradient(0, 1420, 0, 1920); g.addColorStop(0, '#6E665E'); g.addColorStop(1, '#8C8378'); c.fillStyle = g; c.fillRect(-1400, 1420, 3900, 1500); c.strokeStyle = 'rgba(40,30,20,.4)'; c.lineWidth = 3; for (let y = 1440; y < 2400; y += 40 + (y - 1420)*.12){ c.beginPath(); c.moveTo(-1400, y); c.lineTo(2500, y); c.stroke(); } c.fillStyle = '#E8E0C8'; for (let x = -1300; x < 2400; x += 220) c.fillRect(x, 1640, 120, 14); });
  if (o.dust) layer(c, C, 1.1, () => fog(c, T, 1700, '230,200,150', .15, 30, 5));
}

// ---------------------------------------------------------------- 1 · HOOK: the modern light (0 – 3.45)
def('sf_hook', (c, T, C, s, M) => {
  modernStreet(c, C, T, {zebra:true});
  layer(c, C, 1, () => {
    const on = {r:T < 1.3 ? .75 + .25*Math.abs(Math.sin(T*9)) : 1, y:ph(T, 1.9, 2.0), g:ph(T, 2.5, 2.6)};
    if (T > 3.05){ const f = (Math.floor(T*16) % 2) ? 1 : .2; on.r *= f; on.y *= f; on.g *= f; }
    P.modernLight(c, 640, 760, 1.25, on);
    M(250, 1860, .9, {expr:T < 1.3 ? 'wow' : (T < 3.0 ? 'talk' : 'shock'), armL:'point', armR:'down', look:[.6, -.8]});
  });
});
// ---------------------------------------------------------------- 2 · "the very first one… exploded" (3.45 – 6.40)
def('sf_first', (c, T, C, s, M) => {
  london(c, C, T, {benX:880});
  const ex = T - 5.3;
  layer(c, C, 1, () => {
    P.gasSignal(c, 540, 1760, 1.05, {t:T, lamp:'red', flame:1, leak:ph(T, 3.6, 4.4), arm:0, lever:-.2, broken:ex > .12});
    if (ex <= 0) C_.crow(c, 540, 220, 1.2, {t:T}); else if (ex < 2) C_.crow(c, 540 + ex*900, 220 - ex*500, 1.2, {t:T, fly:true});
    if (ex > 0) explosion(c, 540, 420, ex, {s:1.25, seed:9});
  });
  flash(c, T, 5.3, .16, '255,250,235', .85);
});
// ---------------------------------------------------------------- 3 · rewind → London 1868 (6.40 – 8.75)
def('sf_london', (c, T, C, s, M) => {
  london(c, C, T);
  layer(c, C, 1, () => {
    M(300 + (T - 6.4)*60, 1760, .55, {expr:'talk', walk:T*8, armL:'relax', armR:'relax'});
    C_.horse(c, 1200 - (T - 6.4)*120, 1640, .35, {t:T, gallop:T*9, noShadow:false, flip:true});
  });
  const rw = 1 - ph(T, 6.4, 6.85);
  if (rw > 0){ // rewind overlay: scanlines + ◀◀
    c.save(); c.globalAlpha = rw; c.fillStyle = 'rgba(10,10,30,.55)'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.08)'; for (let y = (T*900) % 24; y < H; y += 24) c.fillRect(0, y, W, 6);
    text(c, '◀◀', 540, 960, 260, {color:'#FFFFFF', stroke:OL, strokeW:24}); c.restore();
  }
});
// ---------------------------------------------------------------- 4 · runaway carriages (8.75 – 12.05)
def('sf_chaos', (c, T, C, s, M) => {
  if (T < 10.9){
    london(c, C, T);
    layer(c, C, 1, () => {
      const hx = lerp(-700, 1900, ph(T, 8.75, 10.75));
      const jump = ph(T, 9.35, 9.6);
      M(560 + jump*-220, 1820 - Math.sin(jump*Math.PI)*120, .72, {expr:T < 9.3 ? 'talk' : 'shock', armL:jump > 0 ? 'up' : 'relax', armR:jump > 0 ? 'up' : 'relax', lean:-jump*.3});
      C_.carriage(c, hx - 560, 1900, .95, {roll:T*9});
      C_.horse(c, hx, 1900, .95, {t:T, gallop:T*14, steam:true, teeth:true});
    });
  } else {
    layer(c, C, .2, () => { sky(c, '#0B0E26', '#3D2B55'); fog(c, T, 900, '190,200,235', .3, 120, 3); });
    layer(c, C, 1, () => { C_.horse(c, -150 + (T - 10.9)*40, 2350, 2.4, {t:T, gallop:T*14, steam:true, teeth:true, headUp:.05}); });
    flash(c, T, 10.9, .12, '255,255,255', .5);
  }
});
// ---------------------------------------------------------------- 5 · John Peake Knight (12.05 – 17.25)
def('sf_knight', (c, T, C, s, M) => {
  railYard(c, C, T);
  layer(c, C, .55, () => { P.railSignal(c, 980, 1300, .55, {lamp:'red'}); if (T > 15.8){ const k = ph(T, 15.8, 17.2); P.lamp(c, 540, 1240, 10 + k*30, 'white', 1, {glow:10}); } });
  layer(c, C, 1, () => {
    C_.person(c, 'knight', 600, 2050, 1.45, {t:T, expr:T > 14.3 ? 'smirk' : 'sinister', armR:'hold2', armL:'relax', light:'rgba(255,70,40,.6)', look:[-.3, 0],
      hold:(cc, hx, hy) => { P.lantern(cc, hx + 6, hy + 150, .5, 'red', 1); }});
    M(170, 2000, .9, {expr:'talk', armL:'relax', armR:'point', look:[.7, -.4]});
  });
});
// ---------------------------------------------------------------- 6 · red = stop: speeding train, signal slams to red, hard brake (17.25 – 20.10)
const TR = {v:2600, decelAt:18.95, decelDur:.75};
TR.S0 = TR.v*(TR.decelAt - 17.25); TR.D = TR.v*TR.decelDur/3; TR.Send = TR.S0 + TR.D;
const trainS = T => T < TR.decelAt ? TR.v*(T - 17.25) : TR.S0 + TR.D*easeOut(prog(T, TR.decelAt, TR.decelAt + TR.decelDur));
const trainV = T => T < TR.decelAt ? TR.v : TR.v*Math.pow(1 - prog(T, TR.decelAt, TR.decelAt + TR.decelDur), 2);
const wrapX = (x, span) => ((x % span) + span) % span;
def('sf_redstop', (c, T, C, s, M) => {
  if (T >= 18.45 && T < 18.95){
    // close-up: the signal arm slams down, the lamp goes red
    layer(c, C, .2, () => { sky(c, '#0A0C1E', '#2A2442'); stars(c, T, .9); moon(c, 860, 380, 60); });
    const k = clamp((T - 18.45)/.09), arm = T < 18.51 ? lerp(-.75, -.75, 0) : -.75*Math.pow(1 - clamp((T - 18.51)/.12), 2)*Math.cos((T - 18.51)*40)*(T < 18.7 ? 1 : 0);
    layer(c, C, 1, () => { P.railSignal(c, 470, 2700, 1.9, {lamp:'red', on:T > 18.51 ? 1 : 0, arm:-arm}); });
    if (T > 18.51){ const f = 1 - clamp((T - 18.51)/.3); c.save(); c.fillStyle = `rgba(255,40,30,${.35*f})`; c.fillRect(0, 0, W, H); c.restore(); }
    flash(c, T, 18.45, .08, '255,255,255', .6);
    return;
  }
  const S = trainS(T), v = trainV(T);
  layer(c, C, .12, () => { sky(c, '#0A0C1E', '#2A2442'); stars(c, T, .8); moon(c, 300, 420, 50); });
  // far hills + telegraph poles (parallax)
  layer(c, C, .4, () => { c.fillStyle = '#141320'; c.beginPath(); c.moveTo(-1400, 1380); for (let x = -1400; x <= 2500; x += 100){ const xx = x + wrapX(S*.15, 200) - 200; c.lineTo(xx, 1300 - 60*Math.sin(x*.01)); } c.lineTo(2500, 2600); c.lineTo(-1400, 2600); c.closePath(); c.fill(); fog(c, T, 1300, '170,180,215', .2, 20, 6); });
  layer(c, C, .75, () => { for (let i = 0; i < 6; i++){ const x = wrapX(i*520 + S*.6, 3120) - 1000; c.fillStyle = '#2A1F18'; c.fillRect(x, 980, 16, 560); c.lineWidth = 4; c.strokeStyle = OL; c.strokeRect(x, 980, 16, 560); c.fillRect(x - 50, 1000, 116, 12); c.strokeRect(x - 50, 1000, 116, 12); } });
  layer(c, C, 1, () => {
    c.fillStyle = '#2A241F'; c.fillRect(-1400, 1500, 3900, 900);
    for (let i = 0; i < 40; i++){ const x = wrapX(i*90 + S, 3600) - 1300; c.fillStyle = '#4A3424'; c.fillRect(x, 1528, 50, 24); c.lineWidth = 3; c.strokeStyle = OL; c.strokeRect(x, 1528, 50, 24); }
    line(c, [[-1400, 1520], [2500, 1520]], 14, '#9EA3AD');
    // the signal post arrives with the deceleration, stopping just past the nose
    const sx = 140 - (TR.Send - S); if (sx > -300) P.railSignal(c, sx, 1515, 1, {lamp:'red', arm:0, on:1});
    // train fixed in frame, everything else streams past
    const brk = T > TR.decelAt && T < TR.decelAt + TR.decelDur + .1 ? 1 : 0;
    const jolt = T > 19.68 && T < 19.95 ? Math.sin((T - 19.68)*60)*10*(1 - (T - 19.68)/.27) : 0;
    P.locomotive(c, 720 + jolt, 1520, .95, {t:T, roll:-S/130, flip:true, brake:brk});
    // steam burst when it stops
    if (T > 19.62){ const k = prog(T, 19.62, 20.1); for (let i = 0; i < 9; i++){ const a = Math.PI + (i/8 - .5)*1.6; c.save(); c.globalAlpha = (1 - k)*.85; c.fillStyle = '#E8ECF4'; circle(c, 720 + Math.cos(a)*(80 + k*420), 1440 + Math.sin(a)*(40 + k*160) - k*60, 40 + k*70); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(60,60,70,.6)'; c.stroke(); c.restore(); } }
  });
  // speed lines (crisp streaks), strength follows the speed
  const sl = v/TR.v;
  if (sl > .05){ const r = rng(Math.floor(T*30)); c.save(); c.strokeStyle = `rgba(255,255,255,${.55*sl})`; c.lineCap = 'round'; for (let i = 0; i < 18; i++){ const y = 500 + r()*1300, x = r()*W, L = 180 + r()*420*sl; c.lineWidth = 3 + r()*4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y); c.stroke(); } c.restore(); }
});
// ---------------------------------------------------------------- 7 · "but why red?" (20.10 – 21.95)
def('sf_whyred', (c, T, C, s, M) => {
  layer(c, C, .2, () => { sky(c, '#14070C', '#3A0E14'); for (let i = 0; i < 3; i++) P.lamp(c, 780 - i*60, 760 + i*40, 140 - i*30, 'red', .9 - i*.25, {glow:4}); });
  layer(c, C, 1, () => {
    M(470, 2280, 1.65, {expr:T < 20.8 ? 'think' : 'confused', armL:'chin', armR:'shrug', look:[.5, -.6]});
    const q = pop(T, 21.25, .25); if (q > 0){ text(c, '?', 840, 1050, 260, {color:RED, stroke:OL, strokeW:24, scale:q, rot:.15}); }
  });
});
// ---------------------------------------------------------------- 8 · sunsets → the light race: red travels farthest (21.95 – 26.95)
function sunDisk(c, x, y, r, T, redK){
  const core = `rgb(255,${Math.round(lerp(236, 92, redK))},${Math.round(lerp(170, 50, redK))})`;
  soft(c, x, y, r*4, `rgba(255,${Math.round(lerp(190, 70, redK))},60,.75)`);
  c.save(); c.translate(x, y); c.rotate(T*.35);
  for (let i = 0; i < 18; i++){ c.rotate(TAU/18); c.fillStyle = i % 2 ? `rgba(255,${Math.round(lerp(220, 90, redK))},80,.45)` : `rgba(255,${Math.round(lerp(240, 140, redK))},120,.25)`; c.beginPath(); c.moveTo(0, 0); c.lineTo(r*3.4, -r*.32); c.lineTo(r*3.4, r*.32); c.closePath(); c.fill(); }
  c.restore();
  c.fillStyle = core; circle(c, x, y, r); c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; circle(c, x - r*.3, y - r*.3, r*.35); c.fill();
}
def('sf_sunset', (c, T, C, s, M) => {
  const redK = ease(prog(T, 23.4, 24.3));
  if (T < 24.45){
    layer(c, C, .12, () => { const g = c.createLinearGradient(0, -400, 0, 1500); g.addColorStop(0, lerp(0, 1, redK) > .5 ? '#3A1030' : '#2A1A4A'); g.addColorStop(.55, redK > .5 ? '#D8304A' : '#C2456A'); g.addColorStop(.85, redK > .5 ? '#FF5A2A' : '#FF8A3A'); g.addColorStop(1, '#FFB45A'); c.fillStyle = g; c.fillRect(-1400, -1400, 3900, 4700); });
    layer(c, C, .2, () => sunDisk(c, 540, 860, 230*(1 + .06*Math.sin(T*6)), T, redK));
    layer(c, C, .3, () => { P.parliament(c, -900, 2000, 1330, 1, 3); P.bigBen(c, 170, 1330, .62, T, 0); c.fillStyle = '#1A1828'; c.fillRect(-1400, 1330, 3900, 1500); });
    layer(c, C, .5, () => { for (let i = 0; i < 5; i++){ const k = (T*.08 + i*.21) % 1; c.fillStyle = '#20182A'; const x = -300 + k*1800, y = 700 + i*90; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 14, x + 36, y); c.quadraticCurveTo(x + 54, y - 14, x + 72, y); c.lineWidth = 6; c.strokeStyle = '#20182A'; c.stroke(); } });
    layer(c, C, 1, () => M(820, 2050, 1.0, {expr:T < 23.0 ? 'talk' : 'wow', armL:'pointHi', armR:'relax', look:[-.5, -.9]}));
    return;
  }
  // the light race (diagram): sun left, Mauricio right, three lanes through the air
  layer(c, C, .2, () => { const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#1A0E2A'); g.addColorStop(1, '#3A1A3A'); c.fillStyle = g; c.fillRect(-1400, -1400, 3900, 4700); });
  layer(c, C, 1, () => {
    sunDisk(c, -40, 1180, 260, T, 1);
    // air band + molecules
    c.fillStyle = 'rgba(160,190,255,.08)'; c.fillRect(200, 820, 700, 720);
    const mr = rng(12); for (let i = 0; i < 46; i++){ const x = 230 + mr()*640, y = 840 + mr()*680; c.fillStyle = '#B8C8F0'; circle(c, x + Math.sin(T*5 + i)*6, y + Math.cos(T*4 + i)*6, 9); c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
    const lanes = [['#3B8BFF', 960, 24.85, 400], ['#2EE06A', 1180, 25.15, 600], ['#FF3B2F', 1400, 25.57, 840]];
    for (const [col, y, hitT, stopX] of lanes){
      const x0 = 200, head = T < hitT ? lerp(x0, stopX, prog(T, 24.5, hitT)) : stopX;
      const alive = col === '#FF3B2F' || T < hitT + .05;
      if (alive){ c.save(); c.lineCap = 'round'; c.lineWidth = 62; c.strokeStyle = OL; c.beginPath(); c.moveTo(x0, y); c.lineTo(head, y); c.stroke(); c.lineWidth = 48; c.strokeStyle = col; c.stroke(); c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); soft(c, head, y, 170, col === '#FF3B2F' ? 'rgba(255,60,40,.8)' : (col === '#2EE06A' ? 'rgba(40,230,110,.7)' : 'rgba(60,140,255,.7)')); c.restore(); }
      if (col !== '#FF3B2F' && T >= hitT){ // shatter + scatter in random directions
        const k = T - hitT, r = rng(Math.round(y));
        for (let i = 0; i < 14; i++){ const a = r()*TAU, d = 60 + 700*k*(.4 + r()*.6); c.save(); c.globalAlpha = clamp(1.3 - k); c.fillStyle = col; circle(c, stopX + Math.cos(a)*d, y + Math.sin(a)*d, 20); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
        const xk = pop(T, hitT, .2); if (xk > 0 && T < hitT + 1.2) text(c, '✕', stopX, y - 90, 90, {color:col, stroke:OL, strokeW:14, scale:xk});
      }
    }
    // Mauricio receives the red light
    const got = T > 25.57;
    M(950, 1760, .78, {flip:true, expr:got ? 'starstruck' : 'wow', armL:'relax', armR:got ? 'up' : 'relax', look:[-1, 0]});
    if (got){ const k = T - 25.57; soft(c, 860, 1400, 420*(1 - clamp(k*.8)) + 100, 'rgba(255,80,50,.8)'); if (k < .25){ c.save(); c.fillStyle = `rgba(255,60,40,${.3*(1 - k/.25)})`; c.fillRect(-1400, -1400, 3900, 4700); c.restore(); } }
  });
});
// ---------------------------------------------------------------- 9 · the 20-ft iron pillar rises (26.95 – 29.85)
def('sf_pillar', (c, T, C, s, M) => {
  london(c, C, T, {top:'#1A1A3A', bot:'#6A4A6A', stars:.3});
  layer(c, C, 1, () => {
    const g = easeOut(ph(T, 27.1, 28.7));
    c.save(); c.beginPath(); c.rect(-400, 1760 - 1500*g, 1900, 1500*g + 40); c.clip();
    P.gasSignal(c, 540, 1760, 1.05, {t:T, lamp:'red', flame:0, arm:0});
    c.restore();
    // height ruler
    const rh = 1360*g, RX = 760; c.save(); line(c, [[RX, 1760], [RX, 1760 - rh]], 10, OL); line(c, [[RX, 1760], [RX, 1760 - rh]], 5, '#FFFFFF');
    for (let i = 0; i <= 20; i++){ const yy = 1760 - i*68; if (yy < 1760 - rh) break; line(c, [[RX, yy], [i % 5 ? RX + 25 : RX + 50, yy]], 4, '#FFFFFF'); }
    if (g > .9) text(c, '20 FT', RX + 90, 1760 - rh + 60, 96, {color:'#FFE14D', stroke:OL, strokeW:14, font:'Anton, Impact, sans-serif', weight:400, scale:pop(T, 28.25, .25)});
    c.restore();
    C_.person(c, 'knight', 220, 1840, .7, {t:T, expr:'smirk', armL:'hips', armR:'point', look:[.6, -.4]});
    M(420, 1880, .5, {expr:'wow', look:[.3, -1], armL:'relax', armR:'relax'});
  });
});
// ---------------------------------------------------------------- 10 · night falls, the policeman lights the gas (29.85 – 32.50)
def('sf_light', (c, T, C, s, M) => {
  const nk = ph(T, 30.1, 30.6);
  london(c, C, T, {top:nk > .5 ? '#070818' : '#1A1A3A', bot:nk > .5 ? '#241A36' : '#6A4A6A'});
  layer(c, C, 1, () => {
    const lit = ph(T, 31.7, 31.85);
    c.save(); c.fillStyle = `rgba(0,0,20,${.45*nk*(1 - lit*.6)})`; c.fillRect(-1400, -1400, 3900, 4700); c.restore();
    P.gasSignal(c, 540, 1760, 1.05, {t:T, lamp:'red', flame:lit, arm:0, lever:lerp(-.2, .6, easeOut(ph(T, 31.0, 31.5)))});
    C_.person(c, 'bobby', 760, 1860, .85, {t:T, expr:lit > 0 ? 'sinister' : 'squint', armL:'lever', armR:'hips', light:lit > 0 ? 'rgba(255,70,40,.7)' : null, look:[-.5, -.8]});
    if (lit > 0 && T < 32.2){ const k = ph(T, 31.73, 32.2); soft(c, 540, 405, 900*(1 - k*.5), 'rgba(255,190,120,.8)', 1 - k); }
  });
});
// ---------------------------------------------------------------- 11 · "Gas." (32.50 – 33.60)
def('sf_gas', (c, T, C, s, M) => {
  c.fillStyle = '#050505'; c.fillRect(0, 0, W, H);
  layer(c, C, 1, () => {
    const fk = 1 + Math.sin(T*23)*.1 + Math.sin(T*41)*.06;
    soft(c, 540, 1000, 520, 'rgba(255,120,60,.55)');
    c.save(); c.translate(540, 1150); c.scale(fk*2.6, (2 - fk)*2.6);
    c.fillStyle = '#FF5A1F'; c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(70, -60, 70, 20, 0, 40); c.bezierCurveTo(-70, 20, -70, -60, 0, -150); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    c.fillStyle = '#FFC93C'; c.beginPath(); c.moveTo(0, -100); c.bezierCurveTo(44, -40, 44, 10, 0, 30); c.bezierCurveTo(-44, 10, -44, -40, 0, -100); c.fill();
    c.fillStyle = '#FFF6D6'; c.beginPath(); c.moveTo(0, -50); c.bezierCurveTo(22, -16, 22, 10, 0, 22); c.bezierCurveTo(-22, 10, -22, -16, 0, -50); c.fill();
    c.fillStyle = '#3B8BFF'; ell(c, 0, 36, 26, 10); c.fill(); c.restore();
    gasPuffs(c, T, 540, 1300, {n:8, w:300, rise:600, seed:2, r:40, a:.45});
  });
});
// ---------------------------------------------------------------- 12 · inside: the gas is leaking (33.60 – 36.45)
def('sf_inside', (c, T, C, s, M) => {
  layer(c, C, .2, () => { sky(c, '#05070E', '#121826'); });
  layer(c, C, 1, () => {
    P.gasSection(c, 540, 1950, .95, ph(T, 33.8, 36.2), T);
    const crow = ph(T, 34.6, 35.2); if (crow > 0) C_.crow(c, lerp(1300, 560, easeOut(crow)), lerp(0, 520, easeOut(crow)), 1.3, {t:T, fly:crow < 1});
  });
});
// ---------------------------------------------------------------- 13 · January 2nd, 1869 — tension (36.45 – 39.65)
def('sf_tension', (c, T, C, s, M) => {
  london(c, C, T, {top:'#05060F', bot:'#1C1428'});
  layer(c, C, 1, () => {
    c.save(); c.fillStyle = 'rgba(0,0,15,.35)'; c.fillRect(-1400, -1400, 3900, 4700); c.restore();
    P.gasSignal(c, 540, 1760, 1.05, {t:T, lamp:'red', flame:1 - (T > 39.37 ? .5 : 0), leak:1, arm:0, lever:.6});
    C_.crow(c, 540, 220, 1.2, {t:T});
    C_.person(c, 'bobby', 790, 1860, .85, {t:T, expr:'sinister', armL:'lever', armR:'hips', light:'rgba(255,70,40,.7)', look:[-.5, -.9]});
    M(170, 1900, .62, {expr:'nervous', armL:'relax', armR:'relax', lean:-.1, sweat:true, look:[.6, -.8]});
  });
  const k = pop(T, 36.9, .3);
  if (k > 0) P.calendar(c, 830, 700, .8, 'JAN', 2, 1869, k);
  if (T > 39.37){ c.save(); c.fillStyle = 'rgba(255,40,20,.18)'; c.fillRect(0, 0, W, H); c.restore(); }
});
// ---------------------------------------------------------------- 14 · BOOM (39.65 – 41.05)
def('sf_boom', (c, T, C, s, M) => {
  london(c, C, T, {top:'#1A0A08', bot:'#5A2412'});
  const ex = T - 39.78;
  layer(c, C, 1, () => {
    P.gasSignal(c, 540, 1760, 1.05, {t:T, lamp:'red', broken:ex > .05});
    C_.person(c, 'bobby', 790 + clamp(ex)*160, 1860, .85, {t:T, expr:'shock', armL:'up', armR:'up', lean:clamp(ex*2)*.5, soot:clamp(ex*3)});
    M(170 - clamp(ex)*80, 1900, .62, {expr:'scream', armL:'up', armR:'up', lean:-clamp(ex*2)*.25, soot:clamp(ex*3)});
    C_.crow(c, 540 + Math.max(0, ex)*1100, 220 - Math.max(0, ex)*600, 1.2, {t:T, fly:ex > 0});
    explosion(c, 540, 420, ex, {s:1.6, seed:31});
    if (ex > 0){ c.save(); c.fillStyle = `rgba(255,120,40,${.35*(1 - clamp(ex))})`; c.fillRect(-1400, -1400, 3900, 4700); c.restore(); }
  });
  flash(c, T, 39.78, .18, '255,250,235', .9);
});
// ---------------------------------------------------------------- 15 · aftermath: the policeman is injured (41.05 – 43.05)
def('sf_after', (c, T, C, s, M) => {
  london(c, C, T, {top:'#0E0A10', bot:'#3A2020', fogFront:true});
  layer(c, C, 1, () => {
    P.gasSignal(c, 540, 1760, 1.05, {t:T, broken:true});
    const r = rng(8); for (let i = 0; i < 16; i++){ c.save(); c.translate(r()*1080, 1720 + r()*180); c.rotate(r()*3); c.fillStyle = r() < .6 ? '#26282C' : (r() < .5 ? '#FF3B2F' : '#3BD16F'); c.beginPath(); c.moveTo(-18, -8); c.lineTo(16, -12); c.lineTo(20, 10); c.lineTo(-12, 12); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); c.restore(); }
    C_.person(c, 'bobby', 860, 1880, .85, {t:T, expr:'hurt', armL:'relax', armR:'relax', down:1, soot:1, noShadow:true});
    M(1000, 1900, .66, {flip:true, expr:T < 42.4 ? 'deadpan' : 'shock', armL:'relax', armR:'relax', soot:1, look:[.6, .3]});
  });
  layer(c, C, 1.1, () => { for (let i = 0; i < 6; i++){ const k = (T*.25 + i/6) % 1; c.save(); c.globalAlpha = .5*(1 - k); c.fillStyle = '#4A4444'; circle(c, 100 + i*180, 1500 - k*900, 120 + k*120); c.fill(); c.restore(); } });
});
// ---------------------------------------------------------------- 16 · London gives up for almost 60 years (43.05 – 46.55)
def('sf_years', (c, T, C, s, M) => {
  const dn = .5 + .5*Math.sin((T - 43.05)*9);
  const lerpCol = (a, b, k) => { const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16)); return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], k)).toString(16).padStart(2, '0')).join(''); };
  london(c, C, T, {top:lerpCol('0B0E26', '6FA8DC', dn), bot:lerpCol('3D2B55', 'F2D0A0', dn), stars:1 - dn, moon:false});
  layer(c, C, 1, () => {
    P.gasSignal(c, 540, 1760, 1.05, {t:T, broken:true});
    const sp = ph(T, 43.3, 44.2); for (let i = 0; i < 6; i++){ const wx = 540 + Math.sin(i*2.3)*80, wy = 1000 + i*100; c.save(); c.globalAlpha = .7*sp; c.strokeStyle = '#E8E8E8'; c.lineWidth = 2; c.beginPath(); c.moveTo(wx - 60, wy); c.quadraticCurveTo(wx, wy + 30, wx + 60, wy); c.stroke(); c.restore(); }
  });
  const yr = Math.round(lerp(1869, 1926, easeIn(ph(T, 43.4, 45.7))));
  c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(170, 820, 740, 300, 30); c.fill(); c.restore();
  text(c, String(yr), 540, 975, 250, {color:T > 45.7 ? '#FFE14D' : '#FFFFFF', stroke:OL, strokeW:30, font:'Anton, Impact, sans-serif', weight:400, scale:1 + .12*kick(T, [45.75], .4)});
});
// ---------------------------------------------------------------- 17 · railway colours: green = caution, white = go (46.55 – 52.40)
function lanternTable(c, C, T, o){
  layer(c, C, .2, () => { sky(c, '#0A0C1E', '#1E1A30'); });
  layer(c, C, 1, () => {
    c.fillStyle = '#3A2A20'; c.beginPath(); c.moveTo(-600, 1420); c.lineTo(1700, 1420); c.lineTo(2000, 2400); c.lineTo(-900, 2400); c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 4; for (let i = 1; i < 9; i++){ c.beginPath(); c.moveTo(-600 + i*260, 1420); c.lineTo(-900 + i*330, 2400); c.stroke(); }
    o.draw();
  });
}
def('sf_lanterns', (c, T, C, s, M) => {
  lanternTable(c, C, T, {draw:() => {
    P.lantern(c, 230, 1500, 1, 'red', 1); P.lantern(c, 540, 1500, 1, 'green', ph(T, 47.7, 47.85)*.9 + .1); P.lantern(c, 850, 1500, 1, 'white', ph(T, 51.6, 51.75)*.9 + .1);
    // tags on the table
    const tag = (x, str, col, at) => { const k = pop(T, at, .25); if (k <= 0) return; c.save(); c.translate(x, 1660); c.scale(k, k); c.rotate(-.04); c.fillStyle = '#F4F0E6'; c.beginPath(); c.roundRect(-120, -40, 240, 80, 10); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); text(c, str, 0, 4, 46, {color:col, font:'Anton, Impact, sans-serif', weight:400}); c.restore(); };
    tag(230, 'STOP', '#D42A22', 46.8); tag(540, 'CAUTION', '#1E9E4A', 49.96); tag(850, 'GO', '#17120F', 51.76);
    const x = pop(T, 48.79, .2); if (x > 0 && T < 49.9){ c.save(); c.translate(540, 1180); c.scale(x, x); text(c, 'GO?', 0, 0, 110, {color:'#FFFFFF', stroke:OL, strokeW:16, font:'Anton, Impact, sans-serif', weight:400}); c.strokeStyle = RED; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(-110, -60); c.lineTo(110, 60); c.moveTo(110, -60); c.lineTo(-110, 60); c.stroke(); c.restore(); }
  }});
});
// ---------------------------------------------------------------- 18 · a white light looks like any street lamp (52.40 – 55.60)
def('sf_confuse', (c, T, C, s, M) => {
  railYard(c, C, T, {cx:540});
  layer(c, C, .55, () => {
    P.rowHouses(c, -900, 200, 1250, .55, 31, {lit:.8, win:'#FFF6DA'}); P.rowHouses(c, 880, 2000, 1250, .55, 33, {lit:.8, win:'#FFF6DA'});
    for (const x of [60, 330, 760, 1010]) P.streetLamp(c, x, 1270, .7, 1, 'rgba(255,250,225,.6)');
    P.railSignal(c, 640, 1280, .6, {lamp:'white'});
    const r = rng(5); [[60, 850], [330, 850], [760, 850], [1010, 850], [604, 680], [-200, 1050], [1250, 1020]].forEach(([x, y], i) => { const k = pop(T, 53.9 + i*.12, .25); if (k > 0) text(c, '?', x, y - 40, 120, {color:i === 4 ? RED : '#FFFFFF', stroke:OL, strokeW:16, scale:k, rot:(r() - .5)*.4}); });
  });
  layer(c, C, 1, () => M(830, 2050, 1.05, {expr:'confused', armL:'chin', armR:'relax', look:[-.6, -.5]}));
});
// ---------------------------------------------------------------- 19 · so green took its place (55.60 – 57.75)
def('sf_greengo', (c, T, C, s, M) => {
  lanternTable(c, C, T, {draw:() => {
    P.lantern(c, 230, 1500, 1, 'red', 1);
    const wk = easeIn(ph(T, 55.8, 56.3)); P.lantern(c, 850 + wk*700, 1500 + wk*300, 1, 'white', .3);
    const gk = easeOut(ph(T, 56.0, 56.35)); P.lantern(c, lerp(540, 850, gk), 1500, 1, 'green', 1);
    const tag = (x, str, col, at) => { const k = pop(T, at, .25); if (k <= 0) return; c.save(); c.translate(x, 1660); c.scale(k, k); c.rotate(-.04); c.fillStyle = '#F4F0E6'; c.beginPath(); c.roundRect(-120, -40, 240, 80, 10); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); text(c, str, 0, 4, 46, {color:col, font:'Anton, Impact, sans-serif', weight:400}); c.restore(); };
    tag(230, 'STOP', '#D42A22', 55.6); tag(850, 'GO', '#1E9E4A', 56.4);
    M(560, 1960, .75, {expr:T > 57.0 ? 'happy' : 'talk', armL:'thumb', armR:'relax'});
  }});
});
// ---------------------------------------------------------------- 20 · Cleveland 1914: first electric lights (57.75 – 63.75)
def('sf_cleveland', (c, T, C, s, M) => {
  town1910(c, C, T, {dust:true});
  layer(c, C, 1, () => {
    const on = T > 60.96 ? 1 : 0, fl = T < 61.3 && on ? (Math.floor(T*20) % 2 ? 1 : .3) : 1;
    const red = T > 62.5 && T < 63.15 ? 1 : (T >= 63.15 ? 0 : .25*on);
    const grn = T >= 63.15 ? 1 : (T < 62.5 ? .25*on : 0);
    P.signal1914(c, 540, 1800, .95, {r:red*fl, g:grn*fl, buzz:(T > 62.45 && T < 62.9) || (T > 63.1 && T < 63.5) ? 1 : 0});
    P.car(c, lerp(-500, 1700, ph(T, 57.9, 60.6)), 1880, .75, {roll:T*8, smoke:1, t:T});
    const ck = ph(T, 61.2, 62.55); const cx = T < 63.2 ? lerp(1700, 900, easeOut(ck)) : lerp(900, -600, easeIn(ph(T, 63.2, 63.75)));
    P.car(c, cx, 1950, .85, {roll:-cx/95, flip:true, col:'#2A1F18', t:T, smoke:1});
    M(150, 1900, .7, {expr:'wow', armL:'relax', armR:'point', look:[.6, -.8]});
  });
});
// ---------------------------------------------------------------- 21 · where's yellow? (63.75 – 65.45)
def('sf_whereyellow', (c, T, C, s, M) => {
  town1910(c, C, T, {top:'#E58A4C', bot:'#FFD49A'});
  layer(c, C, 1, () => {
    P.signal1914(c, 800, 2050, .8, {r:.25, g:1});
    const k = pop(T, 64.6, .3); if (k > 0){ c.save(); c.translate(800, 2050 - 1070*.8); c.scale(k, k); c.setLineDash([22, 16]); c.lineWidth = 12; c.strokeStyle = '#FFC21A'; circle(c, -240, 0, 80); c.stroke(); c.setLineDash([]); text(c, '?', -240, 6, 120, {color:'#FFC21A', stroke:OL, strokeW:16}); c.restore(); }
    M(380, 2250, 1.5, {expr:'confused', armL:'shrug', armR:'shrug', look:[.7, -.6]});
  });
});
// ---------------------------------------------------------------- 22 · Detroit 1920: William Potts (65.45 – 71.50)
def('sf_potts', (c, T, C, s, M) => {
  town1910(c, C, T, {top:'#9FB8D8', bot:'#F0E2C0', seed:44});
  layer(c, C, 1, () => {
    P.signal1914(c, 900, 1720, .8, {r:0, g:1});
    P.car(c, lerp(-600, 1800, ph(T, 65.6, 67.6)), 1800, .7, {roll:T*9, t:T, smoke:1});
    const sk = ph(T, 69.6, 70.82);
    C_.person(c, 'potts', 520, 1900, 1.0, {t:T, expr:T > 70.82 ? 'glare' : (T > 69.2 ? 'squint' : 'smirk'), armL:'hips', armR:T > 70.2 && T < 70.9 ? 'fwd' : 'hips', look:T > 69.4 ? [.8, .2] : [0, 0]});
    const cx = lerp(1900, 860, easeOut(sk));
    P.car(c, cx, 1960, .95, {roll:-cx/95, flip:true, tilt:sk > 0 && sk < 1 ? -.04 : 0, col:'#5A1414', t:T, smoke:1});
    if (sk > .2 && sk < 1){ const r = rng(Math.floor(T*30)); for (let i = 0; i < 6; i++){ c.save(); c.globalAlpha = .7; c.fillStyle = '#D8D2C6'; circle(c, cx + 200 + r()*160, 1940 - r()*80, 30 + r()*30); c.fill(); c.restore(); } }
    M(140, 1920, .62, {expr:T > 70.5 ? 'scream' : 'talk', armL:T > 70.5 ? 'up' : 'relax', armR:T > 70.5 ? 'up' : 'relax', look:[.8, -.2]});
  });
});
// ---------------------------------------------------------------- 23 · he adds the middle light (71.50 – 73.62)
def('sf_amber', (c, T, C, s, M) => {
  town1910(c, C, T, {top:'#5A6A9A', bot:'#E8B88A', seed:44});
  const on = ph(T, 73.05, 73.2);
  layer(c, C, 1, () => {
    if (on > 0){ c.save(); c.fillStyle = `rgba(255,170,30,${.18*on})`; c.fillRect(-1400, -1400, 3900, 4700); c.restore(); }
    const placed = T > 72.6;
    P.signal1920(c, 540, 2100, 1.0, {r:0, g:0, empty:!placed, y:on});
    if (!placed){ const k = ph(T, 71.6, 72.55); P.bulb(c, lerp(900, 540, easeOut(k)), lerp(1300, 1000, easeOut(k)), .7, 0, k*6); }
    C_.person(c, 'potts', 860, 2130, 1.0, {t:T, expr:on > 0 ? 'sinister' : 'smirk', armL:'pointHi', armR:'hips', light:on > 0 ? 'rgba(255,170,30,.6)' : null, look:[-.6, -.8]});
  });
});
// ---------------------------------------------------------------- 24 · today: 3 to 6 seconds (73.62 – 78.50)
def('sf_today', (c, T, C, s, M) => {
  modernStreet(c, C, T, {zebra:true});
  layer(c, C, 1, () => {
    const cnt = T > 76.01 ? 6 : (T > 75.56 ? 3 : null);
    P.modernLight(c, 540, 820, 1.15, {y:1, count:cnt});
    const k1 = pop(T, 77.72, .3), k2 = pop(T, 77.95, .3);
    if (k1 > 0){ c.save(); c.translate(180, 1500); c.scale(k1, k1); P.speedSign(c, 0, 0, .75, 25); text(c, '≈ 3 s', 0, -170, 58, {color:'#FFC21A', stroke:OL, strokeW:12, font:'Anton, Impact, sans-serif', weight:400}); c.restore(); }
    if (k2 > 0){ c.save(); c.translate(900, 1500); c.scale(k2, k2); P.speedSign(c, 0, 0, .75, 55); text(c, '≈ 6 s', 0, -170, 58, {color:'#FFC21A', stroke:OL, strokeW:12, font:'Anton, Impact, sans-serif', weight:400}); c.restore(); }
    M(540, 2100, .7, {expr:'talk', armL:'relax', armR:'chin', look:[0, -1]});
  });
});
// ---------------------------------------------------------------- 25 · red, yellow, green (78.50 – 80.85)
def('sf_ryg', (c, T, C, s, M) => {
  modernStreet(c, C, T);
  const r = T > 78.7 ? 1 : 0, y = T > 79.33 ? 1 : 0, g = T > 80.06 ? 1 : 0;
  const tint = g ? 'rgba(40,230,110,.16)' : (y ? 'rgba(255,190,30,.16)' : (r ? 'rgba(255,60,40,.16)' : null));
  layer(c, C, 1, () => { P.modernLight(c, 540, 940, 1.6, {r, y, g}); });
  if (tint){ c.save(); c.fillStyle = tint; c.fillRect(0, 0, W, H); c.restore(); }
});
// ---------------------------------------------------------------- 26 · recap: trains, mistakes, one explosion (80.85 – 85.95)
def('sf_recap', (c, T, C, s, M) => {
  if (T < 82.2){
    modernStreet(c, C, T);
    layer(c, C, 1, () => { P.modernLight(c, 540, 940, 1.6, {r:1, y:1, g:1}); });
  } else if (T < 83.2){
    railYard(c, C, T);
    layer(c, C, 1, () => { P.locomotive(c, lerp(1500, 600, easeOut(ph(T, 82.2, 83.1))), 1700, 1.0, {t:T, flip:true, roll:T*-6, headCol:'red'}); });
    flash(c, T, 82.2, .14, '255,255,255', .7);
  } else if (T < 84.35){
    railYard(c, C, T);
    layer(c, C, .55, () => { P.rowHouses(c, -900, 2000, 1250, .55, 31, {lit:.8, win:'#FFF6DA'}); P.railSignal(c, 640, 1280, .6, {lamp:'white'}); });
    layer(c, C, 1, () => { const k = pop(T, 83.3, .25); if (k > 0) text(c, '?', 600, 1100, 300, {color:RED, stroke:OL, strokeW:30, scale:k}); });
    flash(c, T, 83.2, .14, '255,255,255', .7);
  } else {
    london(c, C, T, {top:'#05060F', bot:'#1C1428'});
    const ex = T - 84.92;
    layer(c, C, 1, () => { P.gasSignal(c, 540, 1760, 1.05, {t:T, lamp:'red', leak:1, broken:ex > .05}); if (ex > 0) explosion(c, 540, 420, ex, {s:1.4, seed:77}); });
    flash(c, T, 84.35, .14, '255,255,255', .7); flash(c, T, 84.92, .16, '255,250,235', .85);
  }
});
// ---------------------------------------------------------------- 27 · outro: brake or speed up? (85.95 – 89.55)
def('sf_outro', (c, T, C, s, M) => {
  modernStreet(c, C, T, {zebra:true});
  layer(c, C, 1, () => {
    const yon = T > 87.5 ? (Math.floor(T*3) % 2 ? 1 : .35) : 0;
    P.modernLight(c, 760, 700, 1.0, {g:T < 87.5 ? 1 : 0, y:yon});
    const ck = ph(T, 86.0, 86.6); C_.crow(c, lerp(1300, 760, easeOut(ck)), lerp(100, 700 - 270, easeOut(ck)), 1.0, {t:T, fly:ck < 1, flip:true});
    M(220, 1950, 1.0, {expr:T > 88.5 ? 'smug' : (T > 87.2 ? 'wink' : 'talk'), armL:'relax', armR:'point', look:[.3, -.3]});
  });
  const btn = (x, y, str, col, at) => { const k = pop(T, at, .3); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(-215, -70, 430, 150, 40); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(-215, -82, 430, 150, 40); c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); text(c, str, 0, -6, 82, {color:'#FFFFFF', stroke:OL, strokeW:14}); c.restore(); };
  btn(700, 1420, 'BRAKE', '#E03131', 87.25); btn(700, 1620, 'SPEED UP', '#2FB344', 88.61);
});
})();
