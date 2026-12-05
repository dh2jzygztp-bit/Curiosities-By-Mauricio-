// Orca vs Great White: the real fight off San Francisco (October 1997).
// Made with Mauricio New Plantels + the sea pack (sea.js). Mauricio narrates AND is in the story:
// he is on the whale-watching boat, betting his sandwich on the shark.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../orca-vs-shark/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../orca-vs-shark/video.js --music ../orca-vs-shark/music.mp3 --music-vol 0.2
(function(){
const {W, H, TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, text, bigWord, banner, stamp, burst, speedLines, glow, icon, arrow, sparkles, rng, menacing} = FX;

// ------------------------------------------------------------------ helpers
function cam(c, X, lt, o = {}){
  const u = ease(clamp(lt/X.d));
  let z = typeof o.z === 'function' ? o.z(lt) : lerp(o.z0 ?? 1, o.z1 ?? 1.07, u);
  z *= 1 + (o.hz ?? .12)*kick(lt, o.hits, .3);
  const sh = shakeXY(X.t, (o.shake || 0) + 26*kick(lt, o.hits, .45));
  const cx = o.cx ?? 540, cy = o.cy ?? 960;
  const px = typeof o.px === 'function' ? o.px(lt) : (o.px || 0), py = typeof o.py === 'function' ? o.py(lt) : (o.py || 0);
  c.translate(cx + sh[0] + px, cy + sh[1] + py); c.scale(z, z); c.rotate(typeof o.rot === 'function' ? o.rot(lt) : (o.rot || 0)); c.translate(-cx, -cy);
}
function flash(c, k, col = '255,255,255', a = .85){ if (k <= 0 || k >= 1) return; c.fillStyle = `rgba(${col},${(1 - k)*a})`; c.fillRect(-200, -200, W + 400, H + 400); }
function tint(c, col){ c.fillStyle = col; c.fillRect(-800, -800, W + 1600, H + 1600); }
const HOLD = {L:'down', R:{w:[180, -70], r:.15, g:'fist'}};      // right fist up (holding the sandwich)
function mau(c, lt, s, X, x, y, sc, extra = {}){ const st = TPLX.mau(lt, s, X, {expr:'talk', pose:'idle'}); MAU.mauBust(c, x, y, sc, {...st, ...extra}); return st; }
function sandwichProp(X){ return c => SEA.sandwich(c, 200, -178, .95, -.12 + Math.sin(X.t*5)*.06); }
// boat deck behind Mauricio: rail, life ring, spray
function deck(c, t, o = {}){
  SEA.surface(c, t, {hy:o.hy ?? 1060, islandX:o.islandX ?? 170, islandS:o.islandS ?? .75, px:o.px || 0});
  const y = o.railY ?? 1190;
  c.save(); c.strokeStyle = OL; c.lineWidth = 7;
  for (let x = -60; x <= 1140; x += 170){ c.fillStyle = '#DEE2E6'; c.beginPath(); c.roundRect(x - 13, y - 10, 26, 900, 8); c.fill(); c.stroke(); }
  for (const [yy, w] of [[y, 34], [y + 150, 20]]){ c.fillStyle = '#F8F9FA'; c.beginPath(); c.roundRect(-120, yy - w/2, W + 240, w, w/2); c.fill(); c.stroke(); }
  // life ring hanging on the rail
  const rx = o.ringX ?? 120, ry = y + 120; c.lineWidth = 8;
  c.fillStyle = '#F8F9FA'; c.beginPath(); c.arc(rx, ry, 84, 0, TAU); c.arc(rx, ry, 44, 0, TAU, true); c.fill('evenodd'); c.stroke(); c.beginPath(); c.arc(rx, ry, 44, 0, TAU); c.stroke();
  c.strokeStyle = '#E03131'; c.lineWidth = 36; for (let i = 0; i < 4; i++){ c.beginPath(); c.arc(rx, ry, 64, i*TAU/4 + .2, i*TAU/4 + .75); c.stroke(); }
  c.restore();
  // drifting spray
  c.fillStyle = 'rgba(230,240,250,.5)'; const r = rng(5); for (let i = 0; i < 18; i++){ const sx = (r()*1300 + t*90) % 1300 - 110, sy = 300 + r()*900 + Math.sin(t*2 + i)*20; c.beginPath(); c.arc(sx, sy, 2 + r()*3, 0, TAU); c.fill(); }
}
function speedH(c, t, o = {}){ // horizontal speed streaks
  const r = rng(Math.floor(t*14) + 2); c.save(); c.strokeStyle = o.color || 'rgba(220,240,255,.5)'; c.lineCap = 'round';
  for (let i = 0; i < (o.n || 18); i++){ const y = (o.y0 ?? 200) + r()*((o.y1 ?? 1700) - (o.y0 ?? 200)), x = r()*1400 - 160, L = 120 + r()*380; c.lineWidth = 3 + r()*7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (o.dir || -1)*L, y); c.stroke(); }
  c.restore();
}
function infoCard(c, str, x, y, k, o = {}){
  if (k <= 0) return; const sc = easeBack(clamp(k)); c.save(); c.translate(x, y); c.rotate(o.rot ?? -.04); c.scale(sc, sc);
  c.font = `900 ${o.size || 46}px "Inter Display"`; const w = c.measureText(str).width + 70, h = (o.size || 46)*1.7;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(-w/2 + 10, -h/2 + 12, w, h, 20); c.fill();
  c.fillStyle = o.bg || '#FFFDF5'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 20); c.fill(); c.stroke();
  text(c, str, 0, 2, o.size || 46, {color:o.color || OL}); c.restore();
}
function topSea(c, t){
  const g = c.createRadialGradient(540, 960, 120, 540, 960, 1400); g.addColorStop(0, '#22749E'); g.addColorStop(1, '#0A2740'); c.fillStyle = g; c.fillRect(-800, -800, W + 1600, H + 1600);
  c.strokeStyle = 'rgba(200,235,255,.22)'; c.lineWidth = 5; c.lineCap = 'round'; const r = rng(12);
  for (let i = 0; i < 60; i++){ const x = r()*1600 - 260, y = (r()*2400 - 240 + t*30) % 2400 - 240, w = 30 + r()*50; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 14, x + w, y); c.stroke(); }
}
function vsBurst(c, x, y, k, t, size = 1){
  if (k <= 0) return; const sc = easeBack(clamp(k))*size; c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(Math.sin(t*6)*.04);
  burst(c, 0, 0, 170, {color:'#FFD43B', spikes:16, lw:12}); text(c, 'VS', 0, 8, 150, {font:'Anton, Impact, sans-serif', weight:400, color:'#E03131', stroke:OL, strokeW:22});
  c.restore();
}

// ------------------------------------------------------------------ shots
const SH = [];
const at = (t0, o) => SH.push({t0, ...o});

// 1. HOOK — orca and great white crash head-first, crash zoom, standoff
at(0, {noCutSfx:true, capY:1640, sfx:[[0, 'whoosh', .8], [.19, 'boom', 1], [.21, 'bass', .9], [.22, 'thud', .9], [.26, 'bubbles', .7], [.12, 'hit', .6], [.3, 'whoosh', .5]],
  draw(c, lt, s, X){
    const T0 = .22, a = easeIn(prog(lt, 0, T0)), af = lt - T0, hit = af >= 0;
    const z = !hit ? lerp(1.12, 1.26, a) : 1.34 + .08*ease(prog(lt, T0, X.d)) + .16*Math.exp(-af*10);
    const sh = shakeXY(X.t, hit ? 34*Math.exp(-af*6) + 4 : 3);
    c.save(); c.translate(540 + sh[0], 1000 + sh[1]); c.scale(z, z); c.rotate(hit ? Math.sin(af*3)*.012 : 0); c.translate(-540, -1000);
    SEA.water(c, X.t, {dark:.4, px:lt*60, a:'#1A5579', mid:'#0A2E48', b:'#01070D', fishY:380});
    glow(c, 540, 1000, 760, `rgba(210,20,30,${hit ? .38 + .1*Math.sin(X.t*9) : .3})`);
    if (!hit) speedLines(c, X.t, 540, 1000, {color:'rgba(255,255,255,.28)', inner:300, n:40});
    SEA.bubbles(c, 540, 2000, 1.6, X.t, .8, {n:26, w:700, h:1500, speed:1.2, seed:31});
    const rec = hit ? 70*Math.exp(-af*7) : 0, strug = hit ? Math.sin(af*8)*9 : 0;
    const gap = (1 - a)*120 + rec - 16;
    const so = .95, ss = .92;
    const jo = hit ? .55 + .4*Math.sin(af*9) : .95, js = hit ? .55 + .4*Math.sin(af*9 + Math.PI) : .95;
    SEA.shark(c, 540 + gap + 545*ss + strug, 960, ss, {t:X.t, flip:true, jaw:js, mood:'angry', eyeGlow:'rgba(120,200,255,.55)', rim:'#9ED8FF', rot:.06, shake:hit ? 3 : 0, swim:2});
    SEA.orca(c, 540 - gap - 572*so + strug, 1060, so, {t:X.t, jaw:jo, mood:'evil', eyeGlow:'rgba(255,40,40,.85)', rim:'#FF7A7A', rot:-.05, shake:hit ? 3 : 0, swim:2});
    if (hit){
      SEA.shock(c, 540, 1000, af/.55, {r:820});
      SEA.splash(c, 540, 1000, 1.1, af/.8, {color:'rgba(225,245,255,.9)', seed:4});
      SEA.bubbles(c, 540, 1080, 1.2, X.t, 1, {n:34, w:360, h:820, speed:1.8});
    }
    c.restore();
    flash(c, hit ? af/.16 : 0, '255,255,255', .7);
    // title stack
    banner(c, 'ORCA', 540, 190, prog(lt, -.1, .16), {size:118, from:-1, edge:'#F1F3F5', rot:-.05});
    vsBurst(c, 540, 365, prog(lt, .2, .36), X.t, .78);
    banner(c, 'GREAT WHITE', 540, 545, prog(lt, .02, .3), {size:104, from:1, edge:'#4DABF7', rot:-.05});
  }});

// 2. the most feared shark in the ocean — hero pass, fish flee
at(2.20, {in:'slam', noCutSfx:true, capY:1640, sfx:[[.0, 'hit', .7], [.12, 'whoosh', .6], [1.05, 'thud', .6], [1.5, 'pop', .8]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.12, z1:1.0, hits:[.46]});
    SEA.water(c, X.t, {px:lt*-260, dark:.12, fishY:300});
    // fish scattering away from the shark
    const r = rng(21); for (let i = 0; i < 16; i++){ const fx = 200 + r()*700, fy = 650 + r()*700, ang = r()*TAU, v = 250 + r()*350, k = easeOut(prog(lt, .1 + r()*.3, 1.4)); SEA.smallFish(c, fx + Math.cos(ang)*v*k, fy + Math.sin(ang)*v*k*.6, .8 + r()*.4, ['#FFB84D', '#FFD43B', '#FF8787', '#74C0FC'][i % 4], X.t, Math.cos(ang) < 0); }
    const x = lerp(760, 470, ease(lt/X.d)), jaw = clamp(prog(lt, .95, 1.2)) - clamp(prog(lt, 1.6, 1.9));
    SEA.shark(c, x, 1010, .95, {t:X.t, flip:true, jaw:jaw*.9, mood:'angry', eyeGlow:'rgba(150,210,255,.4)', rim:'#9ED8FF', swim:1.3});
    const k = pop(lt, 1.5, .3); if (k > 0){ c.save(); c.translate(x - 380, 640 + Math.sin(X.t*3)*10); c.rotate(-.18); c.scale(k*.9, k*.9); icon(c, 'crown', 0, 0, 1, X.t); c.restore(); }
    c.restore();
    banner(c, 'GREAT WHITE', 540, 300, prog(lt, .08, .36), {size:118, from:1, edge:'#E03131'});
    infoCard(c, '#1 PREDATOR?', 540, 470, prog(lt, .5, .75), {size:52, bg:'#FFD43B'});
  }});

// 3. and it has no idea what's coming — smug shark above, orca rising from the dark
at(4.45, {capY:300, noCutSfx:true, sfx:[[.05, 'heartbeat', .9], [.9, 'heartbeat', .9], [.5, 'rumble', .7], [1.6, 'heartbeat', 1]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.1, py:l => -ease(l/X.d)*90});
    SEA.water(c, X.t, {px:lt*80, dark:.22, b:'#000306'});
    const g = c.createLinearGradient(0, 1100, 0, 2100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.75)'); c.fillStyle = g; c.fillRect(-800, 1100, W + 1600, 1200);
    const oy = lerp(1900, 1500, easeOut(prog(lt, 0, 2.0)));
    glow(c, 640, oy - 60, 420, `rgba(200,0,20,${.18 + .12*Math.sin(X.t*5)})`);
    SEA.orca(c, 560, oy, 1.0, {t:X.t, swim:.6, mood:'evil', jaw:.18, eyeGlow:`rgba(255,30,30,${.75 + .25*Math.sin(X.t*6)})`, tint:'rgba(2,5,12,.72)', rot:-.1});
    const sx = lerp(330, 640, lt/X.d);
    SEA.shark(c, sx, 640, .55, {t:X.t, mood:'smug', swim:.8});
    // whistling notes
    for (let i = 0; i < 3; i++){ const k = (lt*1.1 + i*.33) % 1; text(c, '♪', sx + 330 + k*60 + i*20, 610 - k*160, 70, {color:'#FFFFFF', stroke:OL, strokeW:12, alpha:Math.sin(k*Math.PI)}); }
    c.restore();
  }});

// 4. October 1997 — stormy sea, Farallon Islands, date slam
at(6.70, {in:'swipe', capY:1640, sfx:[[.2, 'pop', .9], [.62, 'boom', .7]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.1, px:l => -l*30, hits:[.62]});
    SEA.surface(c, X.t, {hy:1180, islandX:560, islandS:1.55, px:lt*40});
    SEA.boat(c, 900, 1215, .28, X.t);
    c.restore();
    const k = pop(lt, .18, .3); if (k > 0){ c.save(); c.translate(540, 470); c.rotate(-.06); c.scale(k*1.5, k*1.5); icon(c, 'calendar', 0, 0, 1, X.t, {month:'OCT', day:4}); c.restore(); }
    bigWord(c, '1997', 540, 790, pop(lt, .6, .25), {size:240, color:'#FFD43B', t:X.t});
  }});

// 5. off San Francisco — quick map with the route to the islands
at(8.70, {capY:1640, sfx:[[.08, 'pop', .8], [.5, 'pop', .8], [.3, 'whoosh', .5]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.18, z1:1.0});
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1C5A86'); g.addColorStop(1, '#0B2D4A'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 3; for (let x = -400; x < W + 400; x += 90){ c.beginPath(); c.moveTo(x, -400); c.lineTo(x, H + 400); c.stroke(); } for (let y = -400; y < H + 400; y += 90){ c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
    // coast of California with the Golden Gate
    c.beginPath(); c.moveTo(1500, -400); c.lineTo(760, -400); c.lineTo(780, 200); c.lineTo(730, 480); c.lineTo(800, 760); c.lineTo(860, 800); c.lineTo(980, 790); c.lineTo(1000, 860); c.lineTo(880, 880); c.lineTo(790, 900); c.lineTo(760, 1150); c.lineTo(800, 1500); c.lineTo(740, 2300); c.lineTo(1500, 2300); c.closePath();
    c.fillStyle = '#C9B98C'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
    c.fillStyle = '#7FA35A'; c.beginPath(); c.ellipse(1060, 300, 140, 260, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(1040, 1300, 160, 300, 0, 0, TAU); c.fill();
    // bridge
    c.strokeStyle = '#E8590C'; c.lineWidth = 10; c.beginPath(); c.moveTo(800, 768); c.lineTo(800, 892); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(788, 770); c.lineTo(812, 770); c.moveTo(788, 892); c.lineTo(812, 892); c.stroke();
    text(c, 'SAN FRANCISCO', 850, 965, 40, {color:'#FFFFFF', stroke:OL, strokeW:12, rot:-.02});
    arrow(c, [[780, 830], [620, 760], [430, 760], [300, 800]], prog(lt, .25, .8), {color:'#FFD43B', width:20, dash:[34, 26]});
    SEA.islands(c, X.t, 860, {islandX:240, islandS:.45});
    const k1 = pop(lt, .05, .25), k2 = pop(lt, .48, .25);
    if (k1 > 0){ c.save(); c.translate(800, 830); c.scale(k1, k1); c.fillStyle = '#E03131'; c.beginPath(); c.arc(0, -60, 34, 0, TAU); c.lineTo(0, 0); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(0, -60, 12, 0, TAU); c.fill(); c.restore(); }
    if (k2 > 0){ c.save(); c.translate(250, 790); c.scale(k2, k2); c.fillStyle = '#FFD43B'; c.beginPath(); c.arc(0, -60, 34, 0, TAU); c.lineTo(0, 0); c.closePath(); c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.restore(); text(c, 'FARALLON ISLANDS', 330, 650, 50, {color:'#FFD43B', stroke:OL, strokeW:13, scale:k2}); }
    c.restore();
    infoCard(c, '27 MILES OUT', 540, 420, prog(lt, .75, .95), {size:54});
  }});

// 6. a boat full of tourists
at(10.05, {in:'swipeL', capY:1660, sfx:[[.3, 'splash', .25]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.14, z1:1.0, px:l => l*40});
    SEA.surface(c, X.t, {hy:820, islandX:250, islandS:1.15, px:lt*30});
    SEA.boat(c, 560, 1260, 1.4, X.t);
    for (const [fx, fy, sz] of [[180, 1500, .7], [900, 1560, .6]]){ SEA.splash(c, fx, fy, sz, ((X.t*.8 + fx) % 1.6)/1.6, {seed:fx}); }
    c.restore();
    banner(c, 'WHALE TOUR', 540, 330, prog(lt, .1, .38), {size:96, from:-1, edge:'#FFD43B'});
  }});

// 7. and me, betting my sandwich on the shark
at(11.62, {capY:1690, beats:[[0, 'happy', HOLD], [.75, 'smug', HOLD], [1.82, 'laugh', {L:'thumb', R:HOLD.R}]], sfx:[[1.78, 'pop', .9]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.07, hits:[1.82], hz:.08});
    deck(c, X.t, {px:lt*20});
    mau(c, lt, s, X, 500, 860, 1.9, {prop:sandwichProp(X)});
    c.restore();
    // bet ticket
    const k = prog(lt, 1.72, 2.0); if (k > 0){ const sc = easeBack(k); c.save(); c.translate(215, 470); c.rotate(-.1); c.scale(sc, sc);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(-160, -130, 340, 290, 22); c.fill();
      c.fillStyle = '#FFFDF5'; c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.roundRect(-170, -145, 340, 290, 22); c.fill(); c.stroke();
      c.fillStyle = '#E03131'; c.beginPath(); c.roundRect(-170, -145, 340, 70, [22, 22, 0, 0]); c.fill(); c.stroke();
      text(c, 'MY BET', 0, -108, 48, {color:'#FFFFFF'});
      SEA.shark(c, 0, 10, .22, {t:X.t, mood:'angry'}); text(c, 'SHARK WINS', 0, 105, 42, {color:OL});
      c.restore(); }
  }});

// 8. Then, a black fin.
at(14.15, {noCutSfx:true, capY:1700, sfx:[[0, 'riser', .5], [.15, 'splash', .35], [.35, 'rumble', .8], [1.1, 'boom', .35]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.14, cy:1250});
    SEA.surface(c, X.t, {hy:760, islandX:820, islandS:.7, sky:'#141C2C', sky2:'#3A465C', sky3:'#6C7486', sunCol:'rgba(255,170,120,.2)'});
    SEA.boat(c, 240, 790, .32, X.t);
    SEA.fin(c, lerp(780, 560, ease(lt/X.d)), 1320, 1.15, X.t, {rise:ease(prog(lt, .08, .8)), flip:true});
    c.restore();
    tint(c, 'rgba(6,10,22,.18)');
    flash(c, prog(lt, 1.1, 1.3), '200,215,255', .5);
  }});

// 9. She's an orca — spyhop out of the water
at(15.82, {in:'flash', capY:1720, sfx:[[0, 'splash', 1], [.18, 'whoosh', .6], [.24, 'boom', .8]],
  draw(c, lt, s, X){
    const up = easeOut(prog(lt, 0, .32));
    c.save(); cam(c, X, lt, {z0:1.16, z1:1.05, shake:6*Math.exp(-lt*3)});
    const hy = 1260;
    SEA.surface(c, X.t, {hy, islandX:860, islandS:.8, sky:'#141C2C', sky2:'#3A465C', sky3:'#6C7486'});
    const oy = lerp(2100, 980, up) + Math.sin(X.t*2)*8;
    SEA.orca(c, 560, oy, .98, {t:X.t, rot:-1.45, jaw:clamp(prog(lt, .3, .5))*.75, mood:'evil', rim:'#BFD4EA', swim:.5});
    // water over the submerged part
    c.save(); c.globalAlpha = .88; const sg = c.createLinearGradient(0, hy + 40, 0, H + 300); sg.addColorStop(0, '#24445F'); sg.addColorStop(1, '#0A1C2C'); c.fillStyle = sg; c.fillRect(-500, hy + 40, W + 1000, H); c.restore();
    c.strokeStyle = 'rgba(235,245,250,.9)'; c.lineWidth = 9; c.beginPath(); for (let x = 260; x <= 860; x += 20){ const yy = hy + 40 + Math.sin(x*.05 + X.t*6)*8; x === 260 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
    SEA.splash(c, 560, hy + 30, 1.5, lt/.9, {seed:7});
    c.restore();
    banner(c, 'ORCA', 540, 300, prog(lt, .18, .42), {size:150, from:-1, edge:'#F1F3F5'});
  }});

// 10. bigger, heavier, smarter — the orca grows, the shark shrinks
at(16.85, {in:'slam', capY:1720, hits:[.07, .87, 1.67],
  draw(c, lt, s, X){
    const b = lt < .87 ? 0 : lt < 1.67 ? 1 : 2;
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.06, hits:s.hits, hz:.06});
    SEA.water(c, X.t, {px:lt*140, dark:.05});
    const os = .6*(1 + .07*b) + .03*kick(lt, s.hits, .3), ss = .5 - .06*b;
    SEA.orca(c, 540, 800 + (b >= 1 ? 30 : 0), os, {t:X.t, mood:'angry', jaw:.15 + .3*kick(lt, s.hits, .4), rim:'#BFE3FF'});
    SEA.shark(c, 560, 1370, ss, {t:X.t, mood:b >= 2 ? 'scared' : 'angry', sweat:b >= 1, swim:1.4});
    if (b >= 2){ const k = pop(lt, 1.75, .25); text(c, '?', 760, 1170, 130, {color:'#FFD43B', stroke:OL, strokeW:20, scale:k}); sparkles(c, X.t, [[300, 560], [420, 500], [740, 520], [860, 600]], {size:30}); }
    c.restore();
    const words = ['BIGGER', 'HEAVIER', 'SMARTER'], cols = ['#FFD43B', '#FF922B', '#69DB7C'];
    bigWord(c, words[b], 540, 300, pop(lt, s.hits[b], .2), {size:200, color:cols[b], t:X.t});
  }});

// 11. She doesn't wait — from below, the orca rockets up at the shark
at(19.12, {capY:1720, noCutSfx:true, sfx:[[0, 'riser', .7], [.65, 'whoosh', .8]],
  draw(c, lt, s, X){
    const u = easeIn(prog(lt, 0, X.d));
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.12, shake:u*8});
    SEA.water(c, X.t, {a:'#4FB0E0', mid:'#1A5C88', b:'#04121F', fish:false, floor:2100});
    SEA.shark(c, lerp(470, 600, lt/X.d), 430, .58, {t:X.t, tint:'rgba(8,24,40,.6)', mood:'calm', swim:.8});
    speedLines(c, X.t, 540, 380, {color:'rgba(255,255,255,.22)', inner:420, n:30});
    const oy = lerp(2050, 1180, u);
    SEA.bubbles(c, 500, oy + 520, 1.3, X.t, 1, {n:26, w:200, h:900, speed:2});
    SEA.orca(c, lerp(470, 530, u), oy, .82, {t:X.t, rot:-1.25, mood:'evil', jaw:.4, eyeGlow:'rgba(255,40,40,.8)', swim:2.4, rim:'#9FD8FF'});
    c.restore();
  }});

// 12. she rams it from below — impact
at(20.30, {in:'flash', capY:1720, noCutSfx:true, sfx:[[0, 'hit', .6], [.26, 'thud', 1], [.27, 'boom', .9], [.3, 'bubbles', .7]],
  draw(c, lt, s, X){
    const T0 = .27, af = lt - T0, hit = af >= 0, up = hit ? easeOut(prog(af, 0, .9)) : 0;
    c.save(); cam(c, X, lt, {z0:1.05, z1:1.14, hits:[T0], hz:.16});
    SEA.water(c, X.t, {px:lt*50, dark:.15});
    const sk = {t:X.t, mood:hit ? 'scared' : 'calm', jaw:hit ? .8 : 0, rot:-.45*up, shake:hit ? 4*Math.exp(-af*3) : 0};
    SEA.shark(c, 600, 820 - 330*up, .62, sk);
    const a = easeIn(prog(lt, 0, T0));
    SEA.orca(c, lerp(300, 520, a) + 40*up, lerp(1600, 1150, a) - 160*up, .78, {t:X.t, rot:-.95, jaw:hit ? .7 : .3, mood:'evil', eyeGlow:'rgba(255,40,40,.8)', swim:2.4});
    if (hit){ SEA.shock(c, 610, 960 - 200*up, af/.5, {r:700}); SEA.bubbles(c, 600, 1050, 1.3, X.t, 1, {n:30, w:420, h:800, speed:1.6}); speedLines(c, X.t, 610, 900, {color:'rgba(255,255,255,.4)', inner:360, n:36}); }
    c.restore();
    flash(c, hit ? af/.18 : 0);
    bigWord(c, 'BAM!', 540, 330, pop(lt, T0 + .02, .2), {size:230, color:'#FF6B6B', t:X.t, wobble:.04});
  }});

// 13. like a torpedo!
at(21.62, {in:'swipe', capY:1720, sfx:[[.38, 'slice', .9], [.4, 'hit', .5]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.06, z1:1.0, shake:4});
    SEA.water(c, X.t, {px:lt*1500, fishY:1250});
    speedH(c, X.t, {n:22, color:'rgba(220,240,255,.45)'});
    const ox = lerp(420, 600, ease(lt/X.d));
    SEA.bubbles(c, ox - 520, 1030, 1, X.t, 1, {n:20, w:300, h:220, speed:2});
    SEA.orca(c, ox, 1000, .72, {t:X.t, rot:-.04, mood:'evil', jaw:.2, swim:3, rim:'#BFE3FF'});
    const k = pop(lt, .36, .25); if (k > 0){ c.save(); c.translate(ox + 10, 560 + Math.sin(X.t*20)*4); c.scale(k*1.25, k*1.25); icon(c, 'torpedo', 0, 0, 1, X.t); c.restore(); speedH(c, X.t + 3, {n:6, y0:500, y1:620, color:'rgba(255,255,255,.7)'}); }
    c.restore();
  }});

// 14. Then she flips it upside down
at(22.85, {capY:1720, sfx:[[.6, 'whoosh', .8], [1.4, 'thud', .6]],
  draw(c, lt, s, X){
    const roll = ease(prog(lt, .6, 1.4));
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.1, rot:l => Math.sin(l*2)*.02});
    SEA.water(c, X.t, {px:lt*40, dark:.25});
    SEA.orca(c, 500, 1260 - 60*roll, .72, {t:X.t, rot:-.22, mood:'evil', jaw:.3, eyeGlow:'rgba(255,40,40,.85)', swim:1.2});
    SEA.shark(c, 580, 760, .62, {t:X.t, roll, mood:roll > .6 ? 'frozen' : 'scared', jaw:.4*(1 - roll), shake:roll > 0 && roll < 1 ? 4 : 0});
    const ka = prog(lt, .45, 1.3); if (ka > 0){ const pts = []; for (let i = 0; i <= 12; i++){ const a = -2.7 + i*3.2/12; pts.push([580 + Math.cos(a)*420, 760 + Math.sin(a)*260]); } arrow(c, pts, ka, {color:'#FFD43B', width:22}); }
    c.restore();
    bigWord(c, 'FLIP!', 540, 300, pop(lt, 1.0, .22), {size:210, color:'#FFD43B', t:X.t});
  }});

// 15. and a shark upside down... freezes
at(24.95, {in:'slam', capY:1720, sfx:[[1.48, 'ding', .8], [1.5, 'hit', .7], [1.75, 'pop', .6]],
  draw(c, lt, s, X){
    const F = 1.5, ice = ease(prog(lt, F, F + .3)), frozen = lt >= F;
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.12, hits:[F], hz:.08});
    SEA.water(c, X.t, {px:frozen ? 0 : lt*40, dark:.3});
    SEA.orca(c, 760, 1500, .8, {t:X.t, mood:'evil', tint:'rgba(2,5,12,.7)', eyeGlow:'rgba(255,30,30,.8)', swim:.6, rot:-.08});
    SEA.shark(c, 520, 880, .86, {t:frozen ? F + 24.95 : X.t, roll:1, mood:frozen ? 'frozen' : 'scared', ice, still:frozen});
    if (frozen) tint(c, `rgba(120,200,255,${.16*ice})`);
    c.restore();
    flash(c, frozen ? (lt - F)/.25 : 0, '190,235,255', .8);
    bigWord(c, 'FREEZES', 540, 320, pop(lt, F + .02, .22), {size:200, color:'#A5E8FF', t:X.t});
    infoCard(c, 'TONIC IMMOBILITY', 540, 1290, prog(lt, 1.75, 2.0), {size:44, bg:'#E7F5FF'});
  }});

// 16. can't swim, can't breathe
at(27.55, {capY:1720, sfx:[[.38, 'stamp', .7], [1.31, 'stamp', .7]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.04, z1:1.12});
    SEA.water(c, 25, {dark:.35, fish:false});
    tint(c, 'rgba(120,200,255,.12)');
    SEA.orca(c, 760, 1700, .9, {t:X.t, rot:-1.2, mood:'evil', tint:'rgba(2,5,12,.55)', eyeGlow:'rgba(255,30,30,.8)', swim:.4});
    SEA.shark(c, 330, 960, 1.12, {t:26.5, roll:1, mood:'frozen', ice:1, still:true});
    c.restore();
    for (const [i, t0, label] of [[0, .38, 'SWIM'], [1, 1.31, 'BREATHE']]){ const k = pop(lt, t0, .25); if (k <= 0) continue; c.save(); c.translate(300 + i*30, 330 + i*170); c.rotate(-.05); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(-150, -62, 520, 130, 26); c.fill(); c.fillStyle = '#FFFDF5'; c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.roundRect(-160, -70, 520, 130, 26); c.fill(); c.stroke(); icon(c, 'cross', -90, -5, .45, X.t); text(c, label, 110, -2, 70, {font:'Anton, Impact, sans-serif', weight:400, color:OL}); c.restore(); }
  }});

// 17. I drop my sandwich.
at(29.42, {in:'swipeL', capY:1700, beats:[[0, 'shock', HOLD], [.23, 'scream', 'cheeks']], hits:[.23], sfx:[[.25, 'whoosh', .6], [1.05, 'splash', .6]],
  draw(c, lt, s, X){
    const D = .23;
    c.save(); cam(c, X, lt, {z0:1.06, z1:1.12, hits:s.hits, hz:.1});
    deck(c, X.t, {hy:1000, railY:1150, ringX:930, islandX:860});
    if (lt >= D) speedLines(c, X.t, 470, 820, {color:'rgba(255,255,255,.4)', inner:420, n:34});
    mau(c, lt, s, X, 470, 900, 2.3, lt < D ? {prop:sandwichProp(X)} : {});
    if (lt >= D){ const u = lt - D; SEA.sandwich(c, 470 + 200*2.3 + u*120, 900 - 178*2.3 - 300*u + 2100*u*u, 2.1, -.12 + u*9); }
    c.restore();
  }});

// 18. Then she eats just one thing
at(30.82, {capY:1700, sfx:[[.1, 'heartbeat', .9], [1.0, 'heartbeat', .9], [1.15, 'hit', .5]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.16, cy:900});
    SEA.water(c, X.t, {dark:.5, px:lt*30, b:'#000206'});
    SEA.shark(c, 640, 640 + lt*25, .6, {t:31, roll:1, mood:'dead', still:true, tint:'rgba(10,20,40,.35)'});
    SEA.orca(c, lerp(260, 420, ease(lt/X.d)), 1250, .78, {t:X.t, rot:-.28, mood:'evil', jaw:.25 + .25*Math.sin(X.t*4)**2, eyeGlow:'rgba(255,30,30,.95)', swim:.9, rim:'#FF8A8A'});
    c.restore();
    const k = pop(lt, 1.15, .25); if (k > 0) text(c, '1', 840, 1060, 330, {font:'Anton, Impact, sans-serif', weight:400, color:'#FFD43B', stroke:OL, strokeW:40, scale:k, rot:.08, shadow:'rgba(0,0,0,.4)'});
  }});

// 19. the liver
at(32.98, {in:'slam', capY:1720, noCutSfx:true, sfx:[[0, 'hit', .6], [.06, 'ding', .8]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.18, z1:1.04});
    FX.bg(c, X.t, {type:'sunburst', a:'#5C1A20', b:'#2A080C', spin:.5, cy:860});
    SEA.orca(c, 120, 1560, .85, {t:X.t, rot:-.55, jaw:.9, mood:'evil', eyeGlow:'rgba(255,40,40,.9)', swim:.8});
    SEA.liver(c, 560, 860, 1.5, X.t, {glow:'rgba(255,200,120,.45)'});
    sparkles(c, X.t, [[300, 600], [820, 640], [360, 1120], [800, 1100], [560, 520]], {size:34});
    c.restore();
    banner(c, 'THE LIVER', 540, 330, prog(lt, .05, .3), {size:130, from:1, edge:'#FFD43B'});
  }});

// 20. and leaves the rest — Mauricio grossed out
at(33.92, {capY:1690, beats:[[0, 'disgust', 'stop']], hits:[0], sfx:[[.25, 'pop', .7]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.1, z1:1.0, hits:s.hits, hz:.08});
    deck(c, X.t, {islandX:900, ringX:150});
    mau(c, lt, s, X, 560, 860, 2.35);
    c.restore();
    bigWord(c, 'EWW!', 840, 420, pop(lt, .25, .22), {size:170, color:'#8CE99A', t:X.t, rot:.1});
  }});

// 21. But the real twist?
at(35.10, {capY:1690, beats:[[0, 'suspicious', 'pointUp'], [.55, 'suspicious', 'pointUp']], noCutSfx:true, sfx:[[0, 'rumble', .7], [.15, 'riser', .45]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.1, cy:880});
    FX.bg(c, X.t, {type:'dark', a:'#5A1218', b:'#0C0306'});
    menacing(c, X.t, {color:'#FF4D4D', outline:'#1A0507', spots:[[140, 420], [950, 380], [120, 1100], [960, 1050]]});
    mau(c, lt, s, X, 540, 880, 2.55);
    c.restore();
  }});

// 22. After that day, every great white around those islands... (top view)
at(36.32, {in:'swipe', capY:1700, sfx:[[.08, 'whoosh', .6]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.12, rot:l => l*.02});
    topSea(c, X.t);
    SEA.topIsland(c, 540, 960, 1.05, X.t);
    for (let i = 0; i < 8; i++){ const r = 400 + (i % 3)*110, a = X.t*(.5 + (i % 2)*.15) + i*TAU/8; SEA.topShark(c, 540 + Math.cos(a)*r*1.05, 960 + Math.sin(a)*r*.95, .55, a + Math.PI/2, X.t); }
    c.restore();
    banner(c, 'AFTER THAT DAY...', 540, 300, prog(lt, .08, .36), {size:100, from:-1, edge:'#E03131'});
  }});

// 23. vanished.
at(39.05, {in:'slam', capY:1700, noCutSfx:true, sfx:[[0, 'hit', .5], [.1, 'whoosh', .9], [.16, 'slice', .7], [.4, 'stamp', 1]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.3, z1:1.18});
    topSea(c, X.t);
    SEA.topIsland(c, 540, 960, 1.05, X.t);
    const go = easeIn(prog(lt, .08, .55));
    for (let i = 0; i < 8; i++){ const r = 400 + (i % 3)*110, a = 36.32 + 2.73 + i*TAU/8 + X.t*0, aa = (39.05)*(.5 + (i % 2)*.15) + i*TAU/8; const R = r + go*1500; const x = 540 + Math.cos(aa)*R*1.05, y = 960 + Math.sin(aa)*R*.95; SEA.topShark(c, x, y, .55, go > .02 ? aa : aa + Math.PI/2, X.t); if (go > .02 && go < 1){ c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x - Math.cos(aa)*80, y - Math.sin(aa)*80); c.lineTo(x - Math.cos(aa)*(80 + 400*go), y - Math.sin(aa)*(80 + 400*go)); c.stroke(); c.restore(); } }
    c.restore();
    stamp(c, 'GONE', 540, 1300, prog(lt, .4, .6), {size:200});
  }});

// 24. Scientists found out why — tracking radar, Mauricio explains
at(40.40, {in:'swipeL', capY:1170, beats:[[0, 'think', 'pointLeft'], [.7, 'talk', 'pointLeft']], sfx:[[.3, 'pop', .5], [.65, 'pop', .5], [1.0, 'pop', .5]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.06, z1:1.0});
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16263A'); g.addColorStop(1, '#070D16'); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
    c.strokeStyle = 'rgba(120,200,255,.08)'; c.lineWidth = 3; for (let x = -300; x < W + 300; x += 80){ c.beginPath(); c.moveTo(x, -300); c.lineTo(x, H + 300); c.stroke(); }
    const bl = []; for (let i = 0; i < 7; i++){ const a = X.t*.6 + i*TAU/7, r = 120 + (i % 3)*60; bl.push({x:Math.cos(a)*r, y:Math.sin(a)*r*.8, r:12, alpha:pop(lt, .25 + i*.12, .2)}); }
    SEA.radar(c, 540, 680, 330, X.t, {island:true, blips:bl});
    text(c, 'SHARK TRACKING', 540, 270, 64, {font:'Anton, Impact, sans-serif', weight:400, color:'#7CFFB0', stroke:OL, strokeW:14});
    mau(c, lt, s, X, 800, 1470, 1.65);
    c.restore();
  }});

// 25. When orcas show up
at(41.92, {capY:1700, sfx:[[.25, 'alarm', .3], [.25, 'hit', .6]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.1, hits:[.25], hz:.06});
    FX.bg(c, X.t, {type:'solid', color:'#070D16'});
    const ox = lerp(-560, -170, easeOut(prog(lt, .2, .8))), flee = easeIn(prog(lt, .7, X.d));
    const bl = []; for (let i = 0; i < 7; i++){ const a = 41.92*.6 + i*TAU/7 + lt*.3, r = (120 + (i % 3)*60) + flee*300; bl.push({x:Math.cos(a)*r + flee*120, y:Math.sin(a)*r*.8, r:14}); }
    bl.push({x:ox, y:60, r:30, color:'#FF4D4D', label:'ORCA'});
    SEA.radar(c, 540, 900, 450, X.t, {island:true, blips:bl});
    c.restore();
    const pulse = .5 + .5*Math.sin(X.t*12); if (lt > .25) FX.vignette(c, .5*pulse, '200,0,0');
  }});

// 26. great whites run
at(43.15, {in:'swipe', capY:1720, noCutSfx:true, sfx:[[0, 'whoosh', .8], [.3, 'slice', .6]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.08, z1:1.0, shake:5});
    SEA.water(c, X.t, {px:lt*1700, dark:.1});
    SEA.orca(c, 150, 1500, .6, {t:X.t, tint:'rgba(2,5,12,.7)', eyeGlow:'rgba(255,30,30,.9)', swim:1});
    speedH(c, X.t, {n:20});
    SEA.shark(c, 760, 1180, .34, {t:X.t, mood:'scared', sweat:true, swim:4, rot:.04});
    SEA.shark(c, 300, 560, .3, {t:X.t + 1, mood:'scared', sweat:true, swim:4, rot:-.03});
    SEA.shark(c, lerp(480, 620, lt), 860, .62, {t:X.t, mood:'scared', sweat:true, swim:4.5, jaw:.3, rot:Math.sin(X.t*20)*.03});
    c.restore();
  }});

// 27. and stay away for months
at(44.15, {capY:1720, sfx:[[.25, 'tick', .8], [.6, 'tick', .8], [.95, 'tick', .8], [1.3, 'tick', .8], [1.12, 'ding', .5]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.0, z1:1.07});
    SEA.water(c, X.t, {dark:.2, px:lt*30});
    SEA.shark(c, 720, 1340, .42, {t:X.t, flip:true, mood:'scared', sweat:true, shake:2, swim:.5});
    SEA.rock(c, 930, 1520, 1.05);
    const months = ['OCT', 'NOV', 'DEC', 'JAN', 'FEB'], i = Math.min(4, Math.floor(Math.max(0, lt - .25)/.35)), f = ((lt - .25)/.35) % 1;
    const sq = lt > .25 && i < 4 ? 1 - Math.max(0, 1 - Math.abs(f - .95)*20)*.6 : 1;
    c.save(); c.translate(500, 620); c.rotate(-.05); c.scale(2.2, 2.2*sq); icon(c, 'calendar', 0, 0, 1, X.t, {month:months[i], day:''}); text(c, i < 3 ? '1997' : '1998', 0, 30, 72, {font:'Anton, Impact, sans-serif', weight:400, color:OL}); c.restore();
    c.restore();
  }});

// 28. So, orca or great white? — split-screen standoff
at(46.12, {in:'slam', capY:1720, noCutSfx:true, sfx:[[0, 'boom', .8], [.08, 'hit', .8], [1.25, 'hit', .5]],
  draw(c, lt, s, X){
    c.save(); cam(c, X, lt, {z0:1.06, z1:1.0, shake:3 + 20*Math.exp(-lt*6)});
    const top = () => { c.beginPath(); c.moveTo(-400, -400); c.lineTo(W + 400, -400); c.lineTo(W + 400, 880); c.lineTo(-400, 1060); c.closePath(); };
    c.save(); top(); c.clip(); SEA.water(c, X.t, {a:'#8A2430', mid:'#3E0B12', b:'#120206', fish:false}); SEA.orca(c, 470, 640, .62, {t:X.t, mood:'evil', jaw:.4 + .4*Math.sin(X.t*7)**2, eyeGlow:'rgba(255,60,60,.9)', rim:'#FF9A9A', rot:.06}); c.restore();
    c.save(); top(); c.rect(-400, -400, W + 800, H + 800); c.clip('evenodd'); SEA.water(c, X.t, {a:'#1F6FA8', mid:'#0A3156', b:'#020A14', fish:false}); SEA.shark(c, 600, 1330, .6, {t:X.t, flip:true, mood:'angry', jaw:.4 + .4*Math.cos(X.t*7)**2, eyeGlow:'rgba(150,215,255,.6)', rim:'#9ED8FF', rot:.06}); c.restore();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 26; c.beginPath(); c.moveTo(-400, 1067); c.lineTo(W + 400, 873); c.stroke(); c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.moveTo(-400, 1082); c.lineTo(W + 400, 888); c.stroke(); c.beginPath(); c.moveTo(-400, 1052); c.lineTo(W + 400, 858); c.stroke();
    c.restore();
    banner(c, 'ORCA', 300, 230, prog(lt, .05, .3), {size:110, from:-1, edge:'#F1F3F5'});
    banner(c, 'GREAT WHITE', 700, 1620, prog(lt, 1.2, 1.45), {size:96, from:1, edge:'#4DABF7'});
    vsBurst(c, 540, 965, prog(lt, .1, .32), X.t);
  }});

// 29. Ask the shark that met her. — Mauricio points at the hiding shark; her eyes open in the dark (loops to the clash)
at(48.12, {capY:1690, beats:[[0, 'deadpan', 'pointOut'], [.7, 'smug', 'pointOut']], sfx:[[1.12, 'heartbeat', 1]],
  draw(c, lt, s, X){
    const E = prog(lt, 1.1, 1.4);
    c.save(); cam(c, X, lt, {z:l => 1 + .04*ease(l/X.d) + .22*easeIn(prog(l, 1.3, X.d)), cy:700});
    SEA.water(c, X.t, {dark:.3 + .3*E, px:lt*30});
    glow(c, 820, 520, 420, `rgba(220,0,20,${.45*E})`);
    if (E > 0) SEA.orca(c, 880, 560, .9, {t:X.t, flip:true, mood:'evil', tint:'rgba(1,3,8,.85)', eyeGlow:`rgba(255,30,30,${E})`, swim:.5});
    SEA.shark(c, 900, 1070, .42, {t:X.t, flip:true, mood:'scared', sweat:true, shake:3, swim:.4});
    SEA.rock(c, 930, 1390, .85);
    mau(c, lt, s, X, 230, 1150, 1.35);
    c.restore();
  }});

// ------------------------------------------------------------------ timeline
const END = 49.68;
const shots = SH.map((o, i) => ({tpl:'custom', ...o, dur:+((SH[i + 1] ? SH[i + 1].t0 : END) - o.t0).toFixed(3)}));

VIDEO({
  title: 'Orca vs Great White',
  voice: 'voice.mp3',
  env:   'voice_env.js',
  total: END,
  fade: false,                       // seamless loop: the last frame cuts straight back to the clash
  captionStyle: {size:84},
  captions: [
  [0.00, 1.68, "12|twelve FEET OF *TEETH*"],
  [2.32, 3.08, "THE MOST *FEARED*"],
  [3.08, 4.07, "SHARK IN THE OCEAN"],
  [4.58, 5.67, "AND IT HAS NO IDEA"],
  [5.67, 6.45, "WHAT'S *COMING.*"],
  [6.88, 8.08, "*OCTOBER* 1997|nineteenninetyseven"],
  [8.82, 9.68, "OFF *SAN* *FRANCISCO*"],
  [10.18, 11.21, "A BOAT FULL OF *TOURISTS*"],
  [11.76, 12.10, "AND *ME,*"],
  [12.41, 13.21, "BETTING MY *SANDWICH*"],
  [13.21, 13.84, "ON THE *SHARK.*"],
  [14.29, 15.55, "THEN, A *BLACK* *FIN.*"],
  [15.95, 16.62, "SHE'S AN *ORCA,*"],
  [16.92, 17.21, "*BIGGER,*"],
  [17.72, 18.08, "*HEAVIER,*"],
  [18.52, 18.81, "*SMARTER.*"],
  [19.27, 20.09, "SHE DOESN'T WAIT,"],
  [20.40, 21.50, "SHE *RAMS* IT FROM BELOW,"],
  [21.73, 22.38, "LIKE A *TORPEDO!*"],
  [22.95, 24.02, "THEN SHE *FLIPS* IT"],
  [24.02, 24.76, "UPSIDE DOWN,"],
  [25.04, 26.45, "AND A SHARK UPSIDE DOWN"],
  [26.45, 27.12, "*FREEZES,*"],
  [27.70, 28.16, "CAN'T *SWIM,*"],
  [28.56, 29.09, "CAN'T *BREATHE.*"],
  [29.53, 30.43, "I DROP MY *SANDWICH.*"],
  [30.92, 31.68, "THEN SHE EATS"],
  [31.68, 32.71, "JUST *ONE* THING,"],
  [33.07, 33.57, "THE *LIVER,*"],
  [34.03, 34.85, "AND LEAVES THE REST."],
  [35.23, 36.03, "BUT THE REAL *TWIST?*"],
  [36.42, 37.18, "AFTER THAT DAY,"],
  [37.41, 38.23, "EVERY *GREAT* *WHITE*"],
  [38.23, 39.13, "AROUND THOSE ISLANDS"],
  [39.13, 39.89, "*VANISHED.*"],
  [40.52, 41.66, "SCIENTISTS FOUND OUT WHY."],
  [42.02, 42.95, "WHEN *ORCAS* SHOW UP,"],
  [43.26, 44.00, "GREAT WHITES *RUN,*"],
  [44.25, 44.94, "AND STAY AWAY"],
  [44.94, 45.55, "FOR *MONTHS.*"],
  [46.25, 46.99, "SO, *ORCA*"],
  [46.99, 47.85, "OR *GREAT* *WHITE?*"],
  [48.23, 48.82, "ASK THE SHARK"],
  [48.82, 49.39, "THAT MET *HER.*"],
  ],
  shots,
});
})();
