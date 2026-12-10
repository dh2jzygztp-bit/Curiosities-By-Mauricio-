'use strict';
// =====================================================================
//  RABBITS — 2.5D sets, each drawn in parallax layers (NP.layer). No blur.
//    farm     — 1859 Victoria: green paddock, red barn, windmill, gum trees, rail fence, clouds, birds
//    outback  — the Australian plain: red earth, gum trees, dust, heat shimmer.
//               o.green (lush grass) .. o.bare (eaten to bare dirt), o.dusk, o.fence (long wire fence), o.k (camera drift)
//    burrow   — cutaway of the ground: grass line, soil layers, tunnels, roots, worms
//    paper    — Comandante paper backdrop for graphics
//  Every set keeps something alive: clouds, birds, windmill, dust, grass, glints.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade, P} = NP;
const L = (c, cam, f, fn) => NP.layer(c, cam, f, fn);
const SET = NP.SET = {};
const mix = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255]; const A = ch(pa), B = ch(pb);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
RB.mix = mix;

function cloud(c, x, y, s, col = '#FFFFFF', ol = 'rgba(120,150,190,.5)'){
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = ol; c.lineWidth = 6;
  c.beginPath(); for (const [dx, dy, r] of [[0, 0, 60], [64, -30, 74], [146, -6, 62], [80, 20, 64], [-50, 18, 44]]){ c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); } c.fill(); c.stroke(); c.fill(); c.restore();
}
function clouds(c, t, list, col, ol){ for (const [x, y, s, sp] of list){ const xx = ((x + t*sp) % 2600 + 2600) % 2600 - 800; cloud(c, xx, y, s, col, ol); } }
function birds(c, t, n, y, sp = 70, seed = 1, col = '#3B3F4A'){ for (let i = 0; i < n; i++){ const x = ((t*sp + i*560 + seed*300) % 2600) - 700; NP.bird(c, x, y + i*44 + Math.sin(t*2 + i)*14, .3, t + i, col); } }
// gum tree (side view): trunk + wide canopy
function gum(c, x, y, s, col, t, seed = 1){
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t*.8 + seed)*.012;
  c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-18, -160, -34, -300); c.lineTo(34, -300); c.quadraticCurveTo(14, -150, 28, 0); c.closePath(); c.fillStyle = '#E9E2D0'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  line(c, [[-6, -20], [-10, -120]], 4, 'rgba(120,100,70,.6)'); line(c, [[10, -60], [8, -190]], 4, 'rgba(120,100,70,.6)');
  c.rotate(sw); for (const [dx, dy, r] of [[-70, -340, 70], [20, -390, 86], [96, -330, 66], [-10, -300, 66]]){ dot(c, dx, dy, r, col, 7); }
  c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.arc(0, -400, 50, 0, TAU); c.fill();
  c.restore();
}
function tuft(c, x, y, s, col, t, seed = 0){ c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.strokeStyle = OL; c.lineCap = 'round'; for (let k = -2; k <= 2; k++){ c.beginPath(); c.moveTo(k*8, 0); c.quadraticCurveTo(k*12 + Math.sin(t*2 + seed + k)*7, -30, k*18 + Math.sin(t*2 + seed + k)*10, -56 + Math.abs(k)*8); c.stroke(); } c.lineWidth = 2.5; c.strokeStyle = col; for (let k = -2; k <= 2; k++){ c.beginPath(); c.moveTo(k*8, 0); c.quadraticCurveTo(k*12 + Math.sin(t*2 + seed + k)*7, -30, k*18 + Math.sin(t*2 + seed + k)*10, -56 + Math.abs(k)*8); c.stroke(); } c.restore(); }
function windmill(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-50, 0], [50, 0], [26, -330], [-26, -330]], '#B8895C', 7); line(c, [[-34, -110], [34, -230]], 4, 'rgba(60,30,10,.5)'); line(c, [[34, -110], [-34, -230]], 4, 'rgba(60,30,10,.5)');
  c.translate(0, -340); c.rotate(t*1.3); for (let k = 0; k < 8; k++){ c.rotate(TAU/8); poly(c, [[0, 0], [14, -150], [-14, -150]], k % 2 ? '#F1EBDD' : '#D8D2C2', 5); } dot(c, 0, 0, 16, '#7A4A1E', 6); c.restore();
}
function barn(c, x, y, s){
  c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-170, 0], [170, 0], [170, -190], [0, -300], [-170, -190]], '#B93A32', 8);
  c.save(); path(c, [[-170, 0], [170, 0], [170, -190], [0, -300], [-170, -190]]); c.clip(); c.strokeStyle = 'rgba(80,10,10,.35)'; c.lineWidth = 5; for (let k = -160; k < 170; k += 34) { c.beginPath(); c.moveTo(k, -300); c.lineTo(k, 0); c.stroke(); } c.restore();
  poly(c, [[-170, -190], [0, -300], [170, -190], [150, -186], [0, -274], [-150, -186]], '#F4EDE0', 6);
  poly(c, [[-62, 0], [62, 0], [62, -130], [-62, -130]], '#8E2A24', 7); line(c, [[-62, -130], [62, 0]], 6); line(c, [[62, -130], [-62, 0]], 6);
  c.restore();
}
function railFence(c, x0, x1, y, h = 140){
  for (let x = x0; x <= x1; x += 220) box(c, x - 12, y - h, 24, h + 14, '#8C5A30', 6, 3);
  for (const k of [.3, .75]) { box(c, x0, y - h*k - 10, x1 - x0, 20, '#A8713E', 6, 3); }
}

// ---------------------------------------------------------------- THE FARM (1859). Horizon at y 940. o: dusk 0..1, mid(c), front(c), barn, flock
SET.farm = function(c, t, cam, o = {}){
  const dusk = o.dusk || 0, gold = o.gold || 0;
  L(c, cam, .06, c => {
    fillAll(c, grad(c, 0, -900, 0, 950, [[0, mix(mix('#4FA3E0', '#FF9F5A', gold*.6), '#3B2F6B', dusk)], [1, mix(mix('#CDEBFF', '#FFE3A3', gold), '#FF9F7A', dusk)]]));
    glow(c, 840, 300 + gold*200 + dusk*260, 380, 'rgba(255,240,200,.65)'); dot(c, 840, 300 + gold*200 + dusk*260, 76, gold || dusk ? '#FFD08A' : '#FFF6C9', 6);
    clouds(c, t, [[0, 220, 1.1, 14], [900, 130, 1.4, 9], [1700, 340, .9, 18], [500, 430, .7, 12]], dusk ? '#F6D3C8' : '#FFFFFF');
  });
  L(c, cam, .14, c => {
    poly(c, [[-900, 960], [-500, 640], [-200, 760], [160, 580], [520, 760], [820, 640], [1240, 790], [1600, 650], [2100, 800], [2100, 960]], mix('#7C93B8', '#6B5B8A', dusk), 6);
    birds(c, t, 3, 400, 80, 2);
  });
  L(c, cam, .26, c => {
    const gc = mix('#5FA84B', '#4A6E4A', dusk);
    c.fillStyle = gc; c.beginPath(); c.moveTo(-1000, 960); for (let x = -1000; x <= 2200; x += 80) c.lineTo(x, 900 + Math.sin(x*.004)*34 + Math.cos(x*.011)*14); c.lineTo(2200, 1100); c.lineTo(-1000, 1100); c.closePath(); fillOL2(c, gc);
    for (let i = 0; i < 7; i++){ const R = rng(i + 3); gum(c, -700 + i*400 + R()*90, 940 + R()*30, .55 + R()*.15, mix('#5C9D52', '#3A5E44', dusk), t, i); }
    if (o.barn !== false) barn(c, 1180, 960, .9); windmill(c, 380, 960, .85, t);
  });
  L(c, cam, .5, c => { const gc = mix('#7DC55E', '#557A4E', dusk); fillAll2(c, grad(c, 0, 960, 0, 2400, [[0, gc], [1, shade(gc, .78)]]), 960);
    const R = rng(7); for (let i = 0; i < 48; i++) tuft(c, -800 + R()*2800, 1000 + R()*1100, .5 + R()*.4, mix('#9BE070', '#6E9A5E', dusk), t, i);
    railFence(c, -900, 2300, 1100, 120); if (o.mid) o.mid(c); });
  L(c, cam, 1, c => { const R = rng(9); for (let i = 0; i < 16; i++) tuft(c, -900 + R()*2800, 1400 + R()*900, .9 + R()*.6, mix('#9BE070', '#6E9A5E', dusk), t, i + 4);
    for (const [fx, fy, fs, ph] of [[100, 1380, .6, 0], [880, 1300, .5, 2]]) for (let k = 0; k < 4; k++) { c.save(); c.translate(fx + k*30, fy - Math.abs(Math.sin(t*2 + ph + k))*4); c.fillStyle = ['#FFD43B', '#FF6B9A', '#FFFFFF', '#FFA94D'][k]; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 8*fs*1.5, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    if (o.front) o.front(c); });
};
function fillOL2(c, col){ c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
function fillAll2(c, style, y0){ c.fillStyle = style; c.fillRect(-1600, y0, W + 3200, 3200); }

// ---------------------------------------------------------------- THE OUTBACK. horizon ~ y 900
// o: green 0..1 (lush), bare 0..1 (eaten bare), dusk, fence (draw the long fence), fenceK, dust (heat haze), mid(c), front(c)
SET.outback = function(c, t, cam, o = {}){
  const green = o.green ?? 0, bare = o.bare ?? 0, dusk = o.dusk || 0;
  L(c, cam, .06, c => {
    fillAll(c, grad(c, 0, -900, 0, 960, [[0, mix(mix('#3B9BE8', '#4B3A7C', dusk), '#8E8E96', bare*.3)], [.7, mix(mix('#FFD9A0', '#FF8A5C', dusk), '#C9B9A5', bare*.3)], [1, mix('#FFE9C0', '#FF9F7A', dusk)]]));
    glow(c, 760, 340 + dusk*260, 420, 'rgba(255,230,160,.8)'); dot(c, 760, 340 + dusk*260, 90, dusk ? '#FFB36B' : '#FFF1B8', 6);
    clouds(c, t, [[100, 230, 1, 12], [1300, 150, 1.2, 8], [1900, 360, .8, 16]], dusk ? '#F5C7B8' : '#FFFFFF');
  });
  L(c, cam, .15, c => { poly(c, [[-900, 940], [-400, 720], [-120, 820], [300, 690], [700, 820], [1100, 740], [1500, 850], [2100, 760], [2100, 940]], mix('#C4795B', '#7A4A5A', dusk), 6); birds(c, t, 3, 380, 90, 4, '#4B2E2E'); });
  L(c, cam, .28, c => {
    for (let i = 0; i < 9; i++){ const R = rng(i + 21); gum(c, -800 + i*340 + R()*90, 930 + R()*24, .4 + R()*.12, mix(mix('#7FA35E', '#A59A5E', bare), '#4A5A4A', dusk), t, i); }
    // rocks
    for (const [rx, rs] of [[200, 1], [1250, .8]]) poly(c, [[rx - 120*rs, 940], [rx - 60*rs, 860], [rx + 20*rs, 840], [rx + 110*rs, 900], [rx + 130*rs, 940]], mix('#B5543C', '#6A3A3A', dusk), 6);
    if (o.fence) P.fence(c, -900, 2300, 960, o.fenceK ?? 1, t, {step:90, h:120, mesh:false});
  });
  L(c, cam, .55, c => {
    const earth = mix('#D9824A', '#7A4A3A', dusk), gr = mix(mix('#8DCB5A', '#A8B060', .3), '#4A6A3A', dusk);
    fillAll2(c, grad(c, 0, 940, 0, 2400, [[0, mix(gr, earth, bare)], [1, mix(shade(gr, .8), shade(earth, .8), bare)]]), 940);
    const R = rng(5); for (let i = 0; i < 70; i++){ const g = 1 - bare; if (R() > g + .05) continue; tuft(c, -800 + R()*2800, 980 + R()*1200, .45 + R()*.5, mix('#B6E26B', '#8A9A5A', dusk), t, i); }
    c.fillStyle = 'rgba(120,50,20,.18)'; for (let i = 0; i < 50; i++){ c.beginPath(); c.ellipse(-800 + R()*2800, 1000 + R()*1200, 40 + R()*90, 8 + R()*14, 0, 0, TAU); c.fill(); }
    if (o.mid) o.mid(c);
  });
  L(c, cam, 1, c => {
    const R = rng(13); for (let i = 0; i < 14; i++){ if (R() > 1 - bare + .2) continue; tuft(c, -900 + R()*2800, 1500 + R()*800, 1 + R()*.6, '#B6E26B', t, i + 9); }
    if (bare > .3) for (let i = 0; i < 10; i++){ const rx = -700 + R()*2600, ry = 1500 + R()*700; c.fillStyle = 'rgba(80,30,10,.35)'; c.beginPath(); c.ellipse(rx, ry, 60 + R()*40, 14, 0, 0, TAU); c.fill(); }
    // drifting dust
    const D = rng(31); c.save(); for (let i = 0; i < 18; i++){ const px = (((D()*2600 + t*(40 + D()*60)) % 2800) - 700), py = 1100 + D()*1000; c.globalAlpha = (o.dust ?? .35)*(.4 + .6*Math.abs(Math.sin(t + i))); dot(c, px, py, 20 + D()*40, '#F0C9A0', 0); } c.restore();
    if (o.front) o.front(c);
  });
};

// ---------------------------------------------------------------- THE BURROW (cutaway). ground line at y 760. o: mid(c)
SET.burrow = function(c, t, cam, o = {}){
  L(c, cam, .08, c => { fillAll(c, grad(c, 0, -900, 0, 780, [[0, '#4FA3E0'], [1, '#CDEBFF']])); clouds(c, t, [[0, 220, .9, 12], [1100, 300, 1.1, 9]], '#FFFFFF'); birds(c, t, 2, 420, 80, 3); });
  L(c, cam, .6, c => {
    fillAll2(c, grad(c, 0, 760, 0, 2600, [[0, '#9C6B3E'], [.45, '#7A4F2B'], [1, '#4E3019']]), 760);
    // grass strip on top
    c.fillStyle = '#6DBE45'; c.fillRect(-1600, 730, W + 3200, 40); c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(-1600, 770); c.lineTo(2600, 770); c.stroke();
    const R = rng(4); for (let i = 0; i < 50; i++) tuft(c, -800 + i*70, 740, .5 + R()*.4, '#9BE070', t, i);
    // soil stones + roots
    for (let i = 0; i < 40; i++){ const x = -700 + R()*2500, y = 840 + R()*1500; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y, 14 + R()*28, 10 + R()*16, 0, 0, TAU); c.fill(); }
    c.strokeStyle = '#D9B77A'; c.lineWidth = 7; for (let i = 0; i < 6; i++){ const x = -400 + i*420; c.beginPath(); c.moveTo(x, 772); c.bezierCurveTo(x + 40, 900, x - 60, 1000, x + 20, 1120); c.stroke(); }
    // tunnels: a cosy dark network
    c.fillStyle = '#2E1B0E'; c.lineWidth = 7; c.strokeStyle = OL;
    for (const [x, y, w, h] of [[150, 1150, 700, 200], [900, 1500, 760, 220], [-200, 1700, 600, 180], [560, 1900, 620, 190]]){ c.beginPath(); c.roundRect(x, y, w, h, 100); c.fill(); c.stroke(); }
    c.fillStyle = '#2E1B0E'; for (const [x, y, w, h] of [[420, 770, 140, 420], [1140, 770, 140, 740], [240, 1290, 130, 430], [640, 1650, 130, 270]]){ c.beginPath(); c.roundRect(x, y, w, h, 60); c.fill(); c.stroke(); }
    if (o.mid) o.mid(c);
  });
};

SET.paper = function(c, t, cam, o = {}){
  L(c, cam, .5, c => {
    fillAll(c, o.bg || '#FFF1D6');
    c.save(); c.translate(540, 900); c.rotate(t*.08); c.fillStyle = o.ray || 'rgba(255,190,90,.22)'; for (let i = 0; i < 16; i++){ c.rotate(TAU/16); c.beginPath(); c.moveTo(0, 0); c.lineTo(-180, -2400); c.lineTo(180, -2400); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = 'rgba(160,110,50,.08)'; const R = rng(3); for (let i = 0; i < 160; i++){ c.beginPath(); c.arc(-400 + R()*1900, -400 + R()*2700, 2 + R()*4, 0, TAU); c.fill(); }
  });
};
})();
