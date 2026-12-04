'use strict';
// =====================================================================
//  YAMAGUCHI — the hook (shots 1–4) and the loop ending (last shot).
//    1  ym_drop    low angle: a bomb breaks out of the clouds over the city
//    2  ym_boom1   wide: a giant cartoon fireball over the rooftops
//    3  ym_alive   Yamaguchi bursts out of the dust, bandaged, thumbs up
//    4  ym_second  he relaxes... the camera tilts up: a SECOND, bigger bomb
//   52  ym_know    "Now you know!" under the same sky, the bomb comes out
//                  of the clouds again, so the last frame runs into frame 0
//  No blood and nobody hurt on screen. Sound: only low booms/rumbles, kept
//  under the voice.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, kick, shakeXY, rng, text, glow, speedLines} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T;

// a cartoon bomb falling nose-down, with a burning trail behind it
P.bomb = function(c, x, y, s, rot, t, o = {}){
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  const tr = o.trail || 0;
  if (tr > 0){
    c.save(); c.globalAlpha = tr;
    const g = c.createLinearGradient(0, -220, 0, -1200); g.addColorStop(0, 'rgba(255,214,90,.95)'); g.addColorStop(.45, 'rgba(255,128,32,.65)'); g.addColorStop(1, 'rgba(255,80,20,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-160, -150); c.quadraticCurveTo(-230 + Math.sin(t*31)*14, -720, 0, -1200); c.quadraticCurveTo(230 + Math.sin(t*27)*14, -720, 160, -150); c.closePath(); c.fill();
    const R = rng(o.seed || 3); for (let i = 0; i < 10; i++){ const ph = (t*1.6 + i/10) % 1; dot(c, (R() - .5)*240 + Math.sin(i + t*2)*20, -300 - ph*950, (46 + R()*40)*(.6 + ph), `rgba(88,78,74,${(1 - ph)*.8})`, 0); }
    c.restore();
  }
  const col = o.col || '#5B6857', dk = o.dark || '#3E4A3C';
  // tail fins
  poly(c, [[-100, -300], [-178, -372], [-160, -196], [-92, -214]], dk, 10); poly(c, [[100, -300], [178, -372], [160, -196], [92, -214]], dk, 10);
  box(c, -104, -372, 208, 96, dk, 10, 12); line(c, [[0, -372], [0, -280]], 8, OL);
  // body: an egg, nose down
  const body = () => { c.beginPath(); c.moveTo(0, 262); c.bezierCurveTo(176, 250, 182, -40, 146, -150); c.quadraticCurveTo(112, -258, 0, -258); c.quadraticCurveTo(-112, -258, -146, -150); c.bezierCurveTo(-182, -40, -176, 250, 0, 262); c.closePath(); };
  body(); c.fillStyle = col; c.fill();
  c.save(); body(); c.clip(); c.fillStyle = dk; c.beginPath(); c.ellipse(120, 20, 90, 320, 0, 0, TAU); c.fill();
  c.fillStyle = '#E8B931'; c.fillRect(-220, -96, 440, 50); c.strokeStyle = OL; c.lineWidth = 7; c.strokeRect(-220, -96, 440, 50); c.restore();
  body(); c.lineWidth = 11; c.strokeStyle = OL; c.stroke();
  line(c, [[-96, -176], [-118, 40]], 20, 'rgba(255,255,255,.35)');
  c.restore();
};

// ---------------------------------------------------------------- LOW-ANGLE SKY (shots 1, 4 and the ending)
// u: seconds since the bomb is due; e = u + lead is the time since it broke out of the clouds.
// The whole shot runs on e (not on the video clock) so the end of the reel matches frame 0 exactly.
S.bombSky = function(c, lt, s, X, u, o = {}){
  const e = u + (o.lead ?? .5), sec = !!o.second, big = sec ? 1.25 : 1;
  const XX = Object.assign({}, X, {t:(sec ? 60 : 30) + e});
  const tt = XX.t, dc = camAt([[0, 0, 0, 1.0], [2.2, 0, -20, 1.06]], e + 1);
  let cam = o.cam || dc;
  if (o.from){ const w = ease(prog(e, o.from[0], o.from[1])), f = o.from[2]; cam = {x:lerp(f.x, dc.x, w), y:lerp(f.y, dc.y, w), z:lerp(f.z, dc.z, w), r:0}; }
  // sky, far clouds, birds
  layer(c, cam, .12, c => {
    fillAll(c, grad(c, 0, -300, 0, 2100, sec ? [[0, '#3B3350'], [.5, '#A9603F'], [1, '#E6AE78']] : [[0, '#2C7BC2'], [.6, '#7CBCE7'], [1, '#CDEBF7']]));
    if (sec) P.mushroom(c, 190, 1560, 1.15, 1, tt, {seed:280, col:'#E5CFB2', dark:'#C4A47D'});
    const cc = sec ? '#CBBFB6' : '#FFFFFF';
    for (const [x0, y, sc, v] of [[0, 700, 1.3, 14], [700, 1020, 1.0, 11], [1300, 460, .9, 16], [300, 1300, 1.4, 9]]){ const x = ((x0 + tt*v) % 2000 + 2000) % 2000 - 500; SET.cloud(c, x, y, sc, cc); }
    for (let i = 0; i < 5; i++){ const bx = ((tt*260 + i*330) % 1700) - 300; NP.bird(c, bx, 1150 + i*55 + Math.sin(tt*5 + i)*20, .55, tt*1.6 + i, '#3A3F4A'); }
  });
  // the plane that carries it crosses high up, just before
  if (!sec && e < 1.2) layer(c, cam, .2, c => { const px = lerp(-260, 1300, prog(e, -1.4, 1.2));
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(px - 640, 600); c.lineTo(px - 40, 545); c.stroke(); P.plane(c, px, 535, .3, tt); });
  // kites from the rooftops
  layer(c, cam, .3, c => { for (const [kx, ky, kc] of [[120, 1080, '#E03131'], [930, 940, '#3A86FF']]){ const sw = Math.sin(tt*2 + kx)*.15;
    c.save(); c.translate(kx, ky); c.rotate(sw); poly(c, [[0, -60], [44, 0], [0, 70], [-44, 0]], kc, 6); line(c, [[0, -60], [0, 70]], 4); line(c, [[-44, 0], [44, 0]], 4);
    line(c, [[0, 70], [20, 140], [-10, 210], [16, 280]], 4, OL); c.restore(); line(c, [[kx, ky + 70], [kx + (kx < 540 ? -200 : 200), 1700]], 3, 'rgba(40,30,30,.6)'); } });
  // the bomb's shadow darkens the sky (drawn under the bomb so it stays bright)
  const bk = clamp(e*1.6);
  if (e > 0){ c.save(); c.fillStyle = `rgba(28,14,44,${.3*bk})`; c.fillRect(0, 0, W, H); c.restore(); }
  const by = -150 + Math.max(0, e)*650, bs = (1.25 + Math.max(0, e)*.6)*big, bx = 560 + Math.sin(e*2)*18;
  if (e > 0) layer(c, cam, .35, c => {
    glow(c, bx, by - 200*bs, 520*bs, `rgba(255,150,60,${.45*bk})`);
    P.bomb(c, bx, by, bs, .05 + Math.sin(tt*3)*.02, tt, {trail:clamp(e*3), seed:sec ? 7 : 3});
  });
  if (e > .15) speedLines(c, tt, bx, by, {n:34, inner:360*bs, color:`rgba(255,255,255,${.22*clamp((e - .15)*3)})`});
  // the cloud bank it breaks out of (glows just before)
  layer(c, cam, .4, c => {
    const gk = clamp((e + .35)*2.2);
    if (gk > 0) glow(c, bx, 60, 460, `rgba(255,140,50,${.55*gk*(1 - clamp((e - .6)*2))})`);
    const cc = sec ? '#B9ACA3' : '#F4F7FA';
    for (let i = 0; i < 9; i++){ const x = -220 + i*170, y = -70 + (i % 3)*46 + Math.sin(tt*.8 + i)*8; SET.cloud(c, x, y, 1.55, cc, 'rgba(110,120,140,.6)'); }
  });
  // looking straight up: poles leaning in from the bottom corners, wires across
  layer(c, cam, .6, c => {
    for (const [x0, x1] of [[-200, 160], [1300, 940]]){ line(c, [[x0, 2400], [x1, 1520]], 52, OL); line(c, [[x0, 2400], [x1, 1520]], 38, '#6E4626'); }
    for (const [a, b, sag] of [[1500, 1550, 60], [1540, 1580, 90], [1580, 1620, 40]]) line(c, [[-400, a], [160, a + 20], [540, b + sag], [940, b - 20], [1600, b]], 5, '#2A2020');
  });
  // the two of them at the bottom, looking up
  layer(c, cam, 1, c => {
    S.g(c, o.yWho || 'yama', 790, 2330, 1.9, s, lt, XX, o.yB || [[-9, 'wow', 'shade|down', [.3, -1]]], {seed:4});
    S.mB(c, 280, 1600, 1.45, s, lt, XX, o.mB || [[-9, 'shock', 'cheeks', [.3, -1]]]);
  });
};

// ================================================================= 1 — "What would YOU do…" (the bomb breaks out of the clouds)
T('ym_drop', (c, lt, s, X) => S.bombSky(c, lt, s, X, lt, {
  mB:[[-9, 'shock', 'cheeks', [.3, -1]]],
  yB:[[-9, 'wow', 'shade|down', [.3, -1]], [.5, 'scream', 'cover|cover', [.2, -1]]]}), null);

// ================================================================= 2 — "…if you…" (a giant fireball over the city)
T('ym_boom1', (c, lt, s, X) => {
  const kk = easeOut(prog(lt, 0, .55)), quake = 1 - clamp(lt/.7);
  const sh = shakeXY(X.t, 34*quake);
  c.save(); c.translate(sh[0], sh[1]);
  const cam = camAt([[0, 0, 60, 1.16], [s.d, 0, 0, 1.0]], lt);
  layer(c, cam, .1, c => fillAll(c, grad(c, 0, -300, 0, 1500, [[0, '#4A7FC0'], [.65, '#F4C489'], [1, '#FFE6B5']])));
  // the fireball, high over the rooftops
  layer(c, cam, .25, c => {
    const fx = 540, fy = 780 - kk*70, r = 140 + kk*440;
    c.save(); c.globalAlpha = quake; c.lineWidth = 28; c.strokeStyle = '#FFFFFF'; c.beginPath(); c.arc(fx, fy, r*1.5 + Math.max(0, lt)*1100, 0, TAU); c.stroke(); c.restore();
    if (kk > .3){ const sw = 150*clamp((kk - .3)*2); box(c, fx - sw/2, fy + r*.5, sw, 1500 - fy - r*.5, '#F2A35C', 9, 40); }
    for (let i = 0; i < 14; i++){ const a = i*TAU/14 + X.t*.5, br = r*(.2 + .05*Math.sin(X.t*8 + i)); dot(c, fx + Math.cos(a)*r*.96, fy + Math.sin(a)*r*.9, br, i % 2 ? '#E04E17' : '#FF8A1F', 9); }
    for (const [f, col] of [[1, '#E85A1B'], [.78, '#FF8F22'], [.56, '#FFC43F'], [.32, '#FFF4C2']]){
      c.beginPath(); for (let i = 0; i <= 28; i++){ const a = i*TAU/28, w = 1 + Math.sin(a*5 + X.t*9 + f*4)*.05 + (i % 2 ? .04 : 0), px = fx + Math.cos(a)*r*f*w, py = fy + Math.sin(a)*r*f*w*.92; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); }
  });
  // hills, then three rows of rooftops that shake as the wave rolls through
  layer(c, cam, .4, c => { poly(c, [[-700, 1330], [-200, 1120], [250, 1240], [700, 1100], [1200, 1230], [1800, 1140], [1800, 1700], [-700, 1700]], '#6E8F7E', 8); });
  const rows = [[.6, 1380, .55, 10, '#E9DCC4', '#59647A'], [.8, 1560, .8, 7, '#E3D2B2', '#4D576B'], [1, 1820, 1.15, 5, '#DCC7A2', '#454E60']];
  for (const [f, gy, sc, n, wall, roof] of rows) layer(c, cam, f, c => {
    for (let i = 0; i < n; i++){ const w = 260*sc, x = -300 + i*(w + 40*sc), lean = Math.sin(X.t*40 + i*1.7)*.035*quake*(1 + f);
      c.save(); c.translate(x + w/2, gy); c.rotate(lean); SET.roofHouse(c, -w/2, 0, w, 150*sc, wall, roof, X.t); c.restore(); }
    // ground wave
    c.save(); c.globalAlpha = quake*.9; c.lineWidth = 20*f; c.strokeStyle = '#FFF6E0'; c.beginPath(); c.ellipse(540, gy - 40, 200 + Math.max(0, lt)*2400*f, 40 + Math.max(0, lt)*200*f, 0, 0, TAU); c.stroke(); c.restore();
  });
  // roof tiles flying
  const R = rng(5); for (let i = 0; i < 14; i++){ const a = -Math.PI*(.1 + R()*.8), d = lt*(700 + R()*900), x = 540 + Math.cos(a)*d*1.3, y = 1500 + Math.sin(a)*d + lt*lt*900;
    c.save(); c.translate(x, y); c.rotate(lt*(6 + R()*8) + i); box(c, -26, -14, 52, 28, '#59647A', 5, 4); c.restore(); }
  c.restore();
  P.white(c, (1 - clamp(lt/.16))*.95);
}, s => [[.02, 'boom', .4]]);

// ================================================================= 3 — "…survived an atomic bomb," (he bursts out of the dust, alive)
function rubble(c, t){
  const R = rng(21);
  for (let i = 0; i < 16; i++){ const x = -80 + i*80 + R()*40, y = 1780 + R()*90, w = 160 + R()*140, a = (R() - .5)*.7;
    c.save(); c.translate(x, y); c.rotate(a); box(c, -w/2, -18, w, 36, i % 3 ? '#8A5A33' : '#6E4626', 7, 6); c.restore(); }
  for (let i = 0; i < 10; i++){ const x = R()*1080, y = 1830 + R()*80; c.save(); c.translate(x, y); c.rotate(R()*3); box(c, -30, -16, 60, 32, '#59647A', 6, 5); c.restore(); }
  box(c, -100, 1880, 1300, 200, '#7A5434', 0);
}
T('ym_alive', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 200, 1.14], [s.d, 10, 190, 1.2]], lt);
  SET.street(c, X.t, cam, {tram:false, bike:false});
  c.save(); c.fillStyle = `rgba(226,206,170,${.62 - lt*.25})`; c.fillRect(0, 0, W, H); c.restore();
  layer(c, cam, 1, c => {
    for (let i = 0; i < 7; i++){ const R = rng(i + 40), ph = (lt*.5 + R()) % 1; dot(c, R()*1100, 1300 + R()*400 - ph*200, 120 + R()*80, `rgba(233,220,196,${.7*(1 - ph)})`, 0); }
    const mu = easeBack(prog(gt, s.s + .28, s.s + .55));
    S.mF(c, 240, 1960 + (1 - mu)*800, 1.35, s, lt, X, [[-9, 'dizzy', 'down|down'], [s.s + .62, 'starstruck', 'down|point', [.8, -.2]]]);
    const up = easeBack(prog(gt, s.s + .02, s.s + .3));
    S.yama(c, 660, 1930 + (1 - up)*800, 1.55, s, lt, X, [[-9, 'dizzy', 'up|up'], [s.s + .55, 'happy', 'down|thumb', [-.1, 0]]], {band:true});
    // a little cough of dust
    for (let i = 0; i < 3; i++){ const ph = ((lt - .35)*1.6 + i/3) % 1; if (lt > .35) dot(c, 720 + ph*120, 1150 - ph*160, 26 + ph*30, `rgba(150,130,110,${.7*(1 - ph)})`, 0); }
    rubble(c, X.t);
    P.tag(c, 'ALIVE!', 860, 900, prog(gt, s.s + .55, s.s + .75), {t:X.t, size:78, color:'#2F9E44'});
  });
}, null);

// ================================================================= 4 — "and then a second one…" (relief… tilt up: a bigger bomb)
T('ym_second', (c, lt, s, X) => {
  const gt = s.s + lt, rev = 3.28;
  const cam = camAt([[0, 0, 330, 1.12], [.4, 0, 320, 1.12], [.72, 0, -40, 1.0], [s.d, 0, -60, 1.05]], lt);
  S.bombSky(c, lt, s, X, gt - rev - .5, {second:true, cam, yWho:'yamaB',
    mB:[[-9, 'relief', 'idle', [0, 0]], [3.42, 'shock', 'cheeks', [.3, -1]]],
    yB:[[-9, 'relief', 'down|down', [0, 0]], [3.42, 'scream', 'cover|cover', [-.2, -1]]]});
}, s => [[.5, 'rumble', .4]]);

// ================================================================= 52 — "NOW YOU KNOW!" (same sky: the bomb comes out again → frame 0)
T('ym_know', (c, lt, s, X) => S.bombSky(c, lt, s, X, lt - s.d, {from:[-.05, .45, {x:0, y:300, z:1.16}],
  mB:[[-9, 'wink', 'thumbs', [0, 0]], [70.46, 'shock', 'cheeks', [.3, -1]]],
  yB:[[-9, 'happy', 'down|down', [-.6, -.1]], [70.46, 'wow', 'shade|down', [.3, -1]]]}), null);
})();
