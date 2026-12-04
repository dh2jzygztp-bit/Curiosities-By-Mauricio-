'use strict';
// =====================================================================
//  YAMAGUCHI — 2.5D sets. Each set is drawn in parallax layers
//  (NP.layer(c, cam, f, fn): far layers move slowly, near ones fast).
//  No blur anywhere. Every set keeps something alive: birds, clouds,
//  fans, steam, swinging lamps, passing poles, dust in the light.
//    office  — Nagasaki shipyard drafting office, 1945 (hook + ending)
//    street  — Hiroshima street, morning of August 6
//    sky     — looking up: wires, clouds, a tiny plane
//    lab     — Mauricio's den (copied from ../no-pain, the channel's set)
//    train   — night train compartment
//    rails   — the train crossing the countryside (outside)
//    hall    — an assembly hall (his talks, later in life)
//    paper   — Comandante paper desk for graphics
// =====================================================================
(function(){
const {W, H, TAU, OL, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, rng, text, glow} = FX;
const {path, poly, box, dot, line, grad, fillAll, shade, P} = NP;
const haze = (c, col) => fillAll(c, col);
const SET = NP.SET = {};
SET.lab = function(c, t, cam, o = {}){
  NP.layer(c, cam, .35, c => {
    fillAll(c, grad(c, 0, -300, 0, 1500, [[0, '#2F7177'], [1, '#245A5F']]));
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = -600; y < 1600; y += 80) for (let x = -800 + ((y/80) % 2)*40; x < 1900; x += 80){ c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); }
    box(c, -800, 1060, 2700, 800, '#1E4C50', 8);
    // bookshelf
    box(c, -260, 220, 420, 840, '#7A4E2D', 9, 8); const bc = ['#E03131', '#3A86FF', '#F2C14E', '#2FB344', '#8E6BBF', '#E8590C', '#F1F3F5'];
    for (let sh = 0; sh < 4; sh++){ const y = 250 + sh*200; box(c, -240, y + 170, 380, 18, '#5A3A22', 5); let bx = -230; for (let k = 0; bx < 120; k++){ const bw = 26 + ((k*7 + sh*3) % 20), bh = 110 + ((k*13 + sh) % 50); if (sh === 1 && k === 3){ dot(c, bx + 40, y + 120, 48, '#F4F1E8', 6); dot(c, bx + 24, y + 116, 10, OL, 0); dot(c, bx + 56, y + 116, 10, OL, 0); bx += 96; continue; } box(c, bx, y + 170 - bh, bw, bh, bc[(k + sh) % bc.length], 5, 3); bx += bw + 3; } }
    // chalkboard with doodles
    box(c, 260, 260, 560, 400, '#7A4E2D', 9, 10); box(c, 284, 284, 512, 352, '#26403C', 6, 4);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.arc(420, 400, 58, Math.PI*.8, Math.PI*2.2); c.stroke(); c.beginPath(); c.moveTo(360, 420); c.bezierCurveTo(380, 480, 460, 480, 480, 420); c.stroke();
    c.beginPath(); c.moveTo(420, 460); c.lineTo(430, 600); c.stroke(); for (let k = 0; k < 4; k++){ c.beginPath(); c.moveTo(428, 480 + k*30); c.lineTo(470 + k*10, 470 + k*30); c.stroke(); }
    text(c, '?', 640, 380, 120, {color:'rgba(255,255,255,.85)'}); c.beginPath(); c.moveTo(560, 540); c.lineTo(740, 540); c.moveTo(560, 590); c.lineTo(700, 590); c.stroke();
    c.strokeStyle = '#FFD43B'; c.beginPath(); c.moveTo(500, 420); for (let k = 0; k < 6; k++) c.lineTo(520 + k*14, 410 + (k % 2 ? -22 : 22)); c.stroke();
    // poster (skeleton) + clock + window
    box(c, 880, 240, 260, 380, '#FFF7E6', 8, 6); c.strokeStyle = OL; c.lineWidth = 5; dot(c, 1010, 320, 36, '#FFFFFF', 5); line(c, [[1010, 356], [1010, 500]], 6); for (let k = 0; k < 4; k++) line(c, [[970, 384 + k*22], [1050, 384 + k*22]], 4); line(c, [[1010, 500], [970, 590]], 6); line(c, [[1010, 500], [1050, 590]], 6); line(c, [[1010, 380], [950, 470]], 5); line(c, [[1010, 380], [1070, 470]], 5);
    FX.icon(c, 'clock', -100, 140, .45, t*6);
    haze(c, 'rgba(20,60,70,.12)');
  });
  NP.layer(c, cam, .7, c => {
    // desk with props
    box(c, -500, 1240, 2100, 70, '#8A5A33', 8, 8); box(c, -500, 1310, 2100, 600, '#6B4423', 8);
    // lamp
    line(c, [[880, 1240], [940, 1020], [820, 900]], 14); box(c, 830, 1222, 110, 26, '#3B3F4A', 6, 6);
    c.save(); c.translate(820, 900); c.rotate(-.6); c.beginPath(); c.moveTo(-70, 30); c.quadraticCurveTo(0, -70, 70, 30); c.closePath(); c.fillStyle = '#F2C14E'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, 760, 940, 620, 1260, [[0, 'rgba(255,220,140,.35)'], [1, 'rgba(255,220,140,0)']]); c.beginPath(); c.moveTo(770, 930); c.lineTo(830, 960); c.lineTo(760, 1250); c.lineTo(440, 1250); c.closePath(); c.fill(); c.restore();
    // brain in a jar, glowing softly
    box(c, 40, 1030, 170, 210, 'rgba(160,230,220,.55)', 7, 30); box(c, 30, 1010, 190, 34, '#ADB5BD', 6, 8);
    glow(c, 125, 1140, 110, `rgba(255,150,190,${.35 + .2*Math.sin(t*3)})`); dot(c, 125, 1140, 56, '#F7A8C0', 6); c.strokeStyle = '#D9708F'; c.lineWidth = 5; c.beginPath(); c.moveTo(80, 1130); c.bezierCurveTo(100, 1100, 130, 1170, 160, 1120); c.stroke();
    for (let k = 0; k < 4; k++){ const by = 1220 - ((t*60 + k*50) % 180); dot(c, 70 + k*30, by, 6, 'rgba(255,255,255,.7)', 0); }
    // mug with steam, papers
    box(c, 600, 1150, 80, 90, '#E03131', 7, 10); line(c, [[680, 1170], [704, 1186], [680, 1214]], 8); for (let k = 0; k < 3; k++){ const u = (t*.5 + k/3) % 1; c.globalAlpha = (1 - u)*.6; dot(c, 640 + Math.sin(u*6 + k)*12, 1130 - u*150, 10 + u*16, '#FFFFFF', 0); } c.globalAlpha = 1;
    poly(c, [[300, 1240], [520, 1240], [540, 1210], [320, 1206]], '#FFFDF5', 5);
    // plant
    box(c, -380, 1110, 120, 130, '#E8590C', 7, 12); for (let k = 0; k < 6; k++){ c.save(); c.translate(-320, 1110); c.rotate(-1.2 + k*.48 + Math.sin(t*1.2 + k)*.04); c.fillStyle = '#4C9F70'; c.beginPath(); c.ellipse(0, -80, 22, 76, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); }
  });
  NP.layer(c, cam, 1, c => { NP.motes(c, t, -100, 300, 1300, 1200, 30, 'rgba(255,240,200,.6)', 5); });
};


// ---------------------------------------------------------------- shared: clouds, cranes in the harbour, roofs
function cloud(c, x, y, s, col = '#FFFFFF', ol = 'rgba(120,150,180,.55)'){
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = ol; c.lineWidth = 6;
  c.beginPath(); for (const [dx, dy, r] of [[0, 0, 60], [64, -30, 74], [146, -6, 62], [80, 20, 64], [-50, 18, 44]]){ c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); } c.fill(); c.stroke();
  c.fill(); c.restore();
}
SET.cloud = cloud;
function clouds(c, t, list, col, ol){ for (const [x0, y, s, v] of list){ const x = ((x0 + t*v) % 2000 + 2000) % 2000 - 500; cloud(c, x, y, s, col, ol); } }
function gantry(c, x, y, s, t, ph){ // shipyard crane
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t*.6 + ph)*.04;
  line(c, [[-40, 0], [-20, -420], [20, -420], [40, 0]], 10, '#3B3F4A'); for (let k = 0; k < 6; k++) line(c, [[-36 + k*3, -k*70], [36 - k*3, -k*70 - 60]], 5, '#3B3F4A');
  c.save(); c.translate(0, -420); c.rotate(sw - .05); line(c, [[-80, 0], [300, -10]], 14, '#C9573A'); line(c, [[-80, 0], [300, -10]], 6, '#E8774D'); line(c, [[0, 0], [0, -80], [300, -10]], 5, '#3B3F4A');
  const hx = 240; line(c, [[hx, -6], [hx, 140 + Math.sin(t*1.3 + ph)*10]], 4, '#2A2A2A'); box(c, hx - 16, 140 + Math.sin(t*1.3 + ph)*10, 32, 22, '#F2C14E', 4, 4); c.restore();
  c.restore();
}
SET.roofHouse = (...a) => roofHouse(...a);
function roofHouse(c, x, y, w, h, wall, roof, t, o = {}){ // Japanese wooden house: tiled roof, lattice windows
  box(c, x, y - h, w, h + 400, wall, 7);
  for (let k = 0; k < Math.floor(w/46); k++) line(c, [[x + 23 + k*46, y - h + 10], [x + 23 + k*46, y + 380]], 3, shade(wall, .82));
  const wy = y - h + 40; box(c, x + 24, wy, w - 48, 90, '#F6EBD2', 5, 4); for (let k = 1; k < 5; k++) line(c, [[x + 24 + k*(w - 48)/5, wy], [x + 24 + k*(w - 48)/5, wy + 90]], 3); line(c, [[x + 24, wy + 45], [x + w - 24, wy + 45]], 3);
  // roof (kawara) with upturned eaves
  c.beginPath(); c.moveTo(x - 40, y - h + 6); c.quadraticCurveTo(x - 20, y - h - 8, x + 10, y - h - 30); c.lineTo(x + w*.2, y - h - 90 - (o.peak || 0)); c.lineTo(x + w*.8, y - h - 90 - (o.peak || 0)); c.lineTo(x + w - 10, y - h - 30); c.quadraticCurveTo(x + w + 20, y - h - 8, x + w + 40, y - h + 6); c.closePath();
  c.fillStyle = roof; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.save(); c.clip(); c.strokeStyle = shade(roof, 1.35); c.lineWidth = 3; for (let k = 0; k < w + 80; k += 18){ c.beginPath(); c.moveTo(x - 40 + k, y - h + 10); c.lineTo(x - 40 + k + (k < (w + 80)/2 ? 30 : -30), y - h - 100); c.stroke(); } c.restore();
  line(c, [[x + w*.2 - 4, y - h - 90 - (o.peak || 0)], [x + w*.8 + 4, y - h - 90 - (o.peak || 0)]], 12);
}

// ---------------------------------------------------------------- OFFICE (Nagasaki shipyard drafting office, August 1945)
// o: white (0..1 the window turns white), wreck (0..1 aftermath), workers (false hides them), fans, ppl (custom background people)
SET.office = function(c, t, cam, o = {}){
  const wh = o.white || 0, wr = o.wreck || 0;
  // outside the window: sky, hills, harbour, cranes, a ship
  NP.layer(c, cam, .22, c => {
    fillAll(c, grad(c, 0, 200, 0, 1100, [[0, '#7DBBE6'], [1, '#D7EEF6']]));
    clouds(c, t, [[100, 430, .9, 10], [700, 360, 1.2, 7], [1300, 520, .7, 12], [1700, 410, 1, 9]]);
    for (let i = 0; i < 3; i++){ const x = ((t*80 + i*500) % 1900) - 400; NP.bird(c, x, 470 + i*50 + Math.sin(t*2 + i)*14, .35, t + i, '#4A4F5E'); }
    poly(c, [[-600, 900], [-200, 700], [150, 790], [420, 650], [820, 760], [1100, 640], [1700, 820], [1700, 1100], [-600, 1100]], '#5E9C76', 7);
    poly(c, [[-600, 960], [0, 860], [500, 930], [900, 850], [1700, 940], [1700, 1100], [-600, 1100]], '#447F5D', 7);
    for (let i = 0; i < 18; i++){ const R = rng(i + 3), hx = -500 + i*120 + R()*40, hy = 900 + R()*30; box(c, hx, hy, 40, 26, '#EFE3C8', 3); poly(c, [[hx - 6, hy], [hx + 20, hy - 18], [hx + 46, hy]], '#556070', 3); }
    box(c, -600, 960, 2300, 300, '#3D8BB8', 0); line(c, [[-600, 960], [1700, 960]], 6);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; for (let k = 0; k < 14; k++){ const wx = ((k*170 + t*30) % 2200) - 600, wy = 990 + (k % 4)*28; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 20, wy - 10, wx + 40, wy); c.stroke(); }
    // ship on the slipway + cranes
    poly(c, [[760, 980], [1160, 980], [1120, 1040], [800, 1040]], '#6B7280', 6); box(c, 860, 930, 120, 50, '#9AA3AE', 5); line(c, [[920, 930], [920, 880]], 8, '#3B3F4A');
    gantry(c, 640, 980, .7, t, 0); gantry(c, 1240, 980, .8, t, 2); gantry(c, 40, 990, .6, t, 4);
    if (wh > 0){ c.save(); c.fillStyle = `rgba(255,253,240,${clamp(wh*1.4)})`; c.fillRect(-600, 0, 2400, 1400); c.restore(); }
  });
  // the room: wall, window frame, wall clock, calendar, blueprints, shelves
  NP.layer(c, cam, .4, c => {
    c.save(); c.beginPath(); c.rect(-1400, -800, 3800, 3600); c.rect(150, 330, 780, 700); c.clip('evenodd');
    fillAll(c, grad(c, 0, -200, 0, 1300, [[0, '#E8D3A8'], [1, '#D6BC8A']]));
    c.fillStyle = 'rgba(140,100,50,.12)'; for (let x = -1400; x < 2400; x += 70) c.fillRect(x, -800, 6, 2000);
    box(c, -1400, 1120, 3800, 900, '#8A5A33', 8); for (let x = -1400; x < 2400; x += 140) line(c, [[x, 1130], [x, 1700]], 4, '#6E4626');
    line(c, [[-1400, 1120], [2400, 1120]], 10, '#5C3B1E');
    c.restore();
    // window frame (6 panes) + sill
    box(c, 150, 330, 780, 700, null, 12); for (const x of [410, 670]) line(c, [[x, 330], [x, 1030]], 16, '#6E4626'); line(c, [[150, 680], [930, 680]], 16, '#6E4626');
    for (const x of [410, 670]) line(c, [[x, 330], [x, 1030]], 16 + 0, null);
    c.strokeStyle = OL; c.lineWidth = 12; c.strokeRect(150, 330, 780, 700);
    box(c, 110, 1030, 860, 40, '#7A4E2D', 8, 6);
    if (wr > 0){ c.strokeStyle = OL; c.lineWidth = 5; for (const [cx, cy] of [[280, 500], [800, 860], [540, 420]]){ for (let k = 0; k < 6; k++){ const a = k*1.05 + .3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a)*90*wr, cy + Math.sin(a)*90*wr); c.stroke(); } } }
    // window light pouring in
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = grad(c, 540, 1030, 540, 1900, [[0, `rgba(255,235,190,${.16 + wh*.6})`], [1, 'rgba(255,235,190,0)']]);
    c.beginPath(); c.moveTo(150, 1030); c.lineTo(930, 1030); c.lineTo(1300, 1950); c.lineTo(-220, 1950); c.closePath(); c.fill(); c.restore();
    // left wall: shelf of binders, calendar
    box(c, -560, 360, 560, 520, '#7A4E2D', 9, 6); const bc = ['#C92A2A', '#3A5A80', '#E8B931', '#4C7F5E', '#8E6BBF', '#D9822B'];
    for (let sh = 0; sh < 3; sh++){ const y = 380 + sh*165; box(c, -545, y + 140, 530, 14, '#5A3A22', 4); for (let k = 0; k < 13; k++){ const bh = 112 + (k*13 % 26), tilt = wr*((k % 3) - 1)*.25; c.save(); c.translate(-530 + k*39, y + 140); c.rotate(tilt); box(c, 0, -bh, 34, bh, bc[(k + sh) % 6], 4, 3); line(c, [[8, -bh + 20], [26, -bh + 20]], 4, 'rgba(255,255,255,.6)'); c.restore(); } }
    P.calendar(c, -170, 1000 - 70, .5, 1, 'AUG', o.day ?? 9, 1945, {rot:.03 + wr*.2});
    // right wall: big blueprint, wall clock, coat rack with hats
    c.save(); c.translate(1080, 360); c.rotate(.02 + wr*.15); box(c, 0, 0, 440, 330, '#2E5C9A', 9, 4); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(40, 230); c.lineTo(400, 230); c.lineTo(360, 280); c.lineTo(80, 280); c.closePath(); c.stroke(); c.strokeRect(150, 150, 120, 80); c.beginPath(); c.moveTo(210, 150); c.lineTo(210, 70); c.stroke();
    for (let k = 0; k < 8; k++){ c.beginPath(); c.arc(70 + k*42, 100, 8, 0, TAU); c.stroke(); } c.restore();
    P.clock(c, 1300, 860, 86, 11, o.min ?? 1, {});
    line(c, [[-900, 300], [-900, 1110]], 12, '#5C3B1E'); for (const [hx, hc] of [[-940, '#3A4656'], [-860, '#7A6A52']]){ dot(c, hx, 330, 46, hc, 6); box(c, hx - 60, 336, 120, 16, hc, 5, 6); }
    haze(c, 'rgba(120,80,30,.06)');
  });
  // ceiling: beams, fans, hanging lamps
  NP.layer(c, cam, .55, c => {
    box(c, -1400, -400, 3800, 520, '#B98E58', 0); for (let x = -1400; x < 2400; x += 360) box(c, x, -400, 60, 540, '#7A4E2D', 6);
    line(c, [[-1400, 120], [2400, 120]], 10, '#5C3B1E');
    for (const [fx, ph] of [[200, 0], [900, 1.3]]){ line(c, [[fx, 120], [fx, 220]], 8); c.save(); c.translate(fx, 230); dot(c, 0, 0, 26, '#3B3F4A', 6);
      const sp = o.fans === false ? 0 : t*9 + ph; for (let k = 0; k < 3; k++){ const a = sp + k*TAU/3, cx = Math.cos(a)*120; c.save(); c.scale(1, .22); c.beginPath(); c.ellipse(cx*.55, Math.sin(a)*120*.55, 70, 26, a, 0, TAU); c.fillStyle = '#6E4626'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); c.restore(); }
      c.restore(); }
    for (const lx of [-300, 560, 1500]){ const sw = Math.sin(t*1.4 + lx)*.05 + wr*.3*Math.sin(t*9); c.save(); c.translate(lx, 120); c.rotate(sw); line(c, [[0, 0], [0, 200]], 5); c.translate(0, 200);
      c.beginPath(); c.moveTo(-70, 40); c.quadraticCurveTo(0, -50, 70, 40); c.closePath(); c.fillStyle = '#2F5C4E'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); glow(c, 0, 46, 70, 'rgba(255,230,160,.8)'); dot(c, 0, 44, 16, '#FFF3BF', 4); c.restore(); }
  });
  // the drafting room: desks with blueprints and coworkers
  NP.layer(c, cam, .7, c => {
    const ppl = o.ppl || (o.workers === false ? [] : [
      ['clerk', -150, 'happy', 'down|tickle', 0], ['clerk2', 430, 'talk', 'down|down', 1], ['draft', 1010, 'think', 'chin|down', 2], ['clerk3', 1560, 'happy', 'down|fwd', 3]]);
    for (const [who, x, expr, arms, ph] of ppl){
      const [al, ar] = arms.split('|'), look = o.lookWin ? [-.6, -.3] : [Math.sin(t*.7 + ph)*.6, .2];
      const ex = o.pplExpr || expr;
      CAST.ball(c, who, x, 1560, .78, {t:t + ph, expr:ex, armL:NP.S ? NP.S.ARM[al] || al : al, armR:NP.S ? NP.S.ARM[ar] || ar : ar, look, blink:((t + ph*1.3) % 3.9) > 3.76, talk:o.lookWin ? 0 : (Math.sin(t*9 + ph) > .2 && ph % 2 ? .6 : 0), tilt:Math.sin(t*2 + ph)*.04 + wr*.2*(ph % 2 ? 1 : -1), lean:wr*.15*(ph % 2 ? 1 : -1)});
    }
    for (const dx of [-420, 160, 740, 1300]){ const jit = wr ? (dx % 3)*.06 : 0;
      c.save(); c.translate(dx + 60, 1400); c.rotate(jit);
      poly(c, [[-170, -120], [170, -150], [190, 10], [-150, 30]], '#F2EAD8', 8); c.save(); path(c, [[-170, -120], [170, -150], [190, 10], [-150, 30]]); c.clip(); c.fillStyle = '#2E5C9A'; c.fillRect(-120, -110, 260, 120); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.strokeRect(-90, -90, 120, 70); c.beginPath(); c.moveTo(40, -90); c.lineTo(120, -30); c.stroke(); c.restore();
      line(c, [[-120, 30], [-140, 330]], 14, '#5C3B1E'); line(c, [[150, 20], [170, 330]], 14, '#5C3B1E'); box(c, -200, 160, 400, 24, '#7A4E2D', 6, 6);
      c.restore(); }
    // filing cabinet + plant + kettle on a little stove
    box(c, 520 - 40, 1110, 140, 330, '#6B7280', 8, 6); for (let k = 0; k < 3; k++){ box(c, 500, 1130 + k*100, 100, 80, '#868E96', 5, 4); line(c, [[530, 1170 + k*100], [570, 1170 + k*100]], 7, '#DEE2E6'); }
    if (wr <= 0){ box(c, 1660, 1220, 120, 130, '#C9573A', 7, 12); for (let k = 0; k < 6; k++){ c.save(); c.translate(1720, 1220); c.rotate(-1.2 + k*.48 + Math.sin(t*1.2 + k)*.04); c.fillStyle = '#4C9F70'; c.beginPath(); c.ellipse(0, -90, 26, 90, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); } }
  });
  // floor (main layer)
  NP.layer(c, cam, 1, c => {
    const fy = 1560; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, '#B58A5A');
    for (let k = -30; k < 30; k++){ line(c, [[540 + k*60, fy], [540 + k*220, fy + 1400]], 4, 'rgba(90,55,25,.35)'); }
    for (let y = fy + 60, k = 0; y < 3400; y += 50 + k*30, k++) line(c, [[-1600, y], [2700, y]], 3, 'rgba(90,55,25,.25)');
    c.restore(); line(c, [[-1600, fy], [2700, fy]], 8);
    if (wr > 0) P.debris(c, 0, -300, 1600, 1700, 300, 10, 9, {fall:0});
    NP.motes(c, t, 100, 500, 900, 1200, 34, 'rgba(255,240,200,.75)', 4);
    if (wr > 0){ c.save(); c.globalAlpha = wr*.5; P.debris(c, t*.3, -200, 200, 1500, 1500, 16, 12, {fall:40}); c.restore(); haze(c, `rgba(220,200,170,${wr*.3})`); }
  });
  if (wh > 0) P.white(c, wh*wh*.85);
};

// ---------------------------------------------------------------- HIROSHIMA STREET, morning (tram, wires, kites, people)
SET.street = function(c, t, cam, o = {}){
  const fl = o.flash || 0;
  NP.layer(c, cam, .1, c => {
    fillAll(c, grad(c, 0, -400, 0, 1200, [[0, '#6FB2E0'], [.6, '#BFE3F2'], [1, '#FCEBC8']]));
    glow(c, 160, 360, 300, 'rgba(255,245,200,.7)'); dot(c, 160, 360, 70, '#FFF6D2', 0);
    clouds(c, t, [[0, 260, 1, 8], [600, 180, 1.3, 6], [1200, 330, .8, 10]]);
    poly(c, [[-700, 960], [-300, 640], [100, 760], [400, 600], [800, 720], [1200, 580], [1800, 760], [1800, 1200], [-700, 1200]], '#86B5A2', 7);
    poly(c, [[-700, 1000], [0, 830], [500, 900], [1000, 800], [1800, 900], [1800, 1200], [-700, 1200]], '#6A9C86', 7);
  });
  NP.layer(c, cam, .18, c => {
    if (o.kites !== false){ NP.kite(c, 860, 330, .55, t, '#E03131', '#FFFFFF', 1); NP.kite(c, 420, 220, .4, t, '#3A86FF', '#FFD43B', 2); }
    for (let i = 0; i < 5; i++){ const x = ((t*100 + i*360) % 1900) - 400, y = 420 + i*44 + Math.sin(t*2 + i)*16; NP.bird(c, x, y, .4, t + i); }
    if (o.plane) o.plane(c);
  });
  // far roofs of the city
  NP.layer(c, cam, .32, c => {
    for (let row = 0; row < 2; row++) for (let i = 0; i < 16; i++){ const x = -600 + i*150 + row*70, h = 70 + ((i*37 + row*11) % 60); roofHouse(c, x, 1020 + row*60, 130, h, ['#E9DCC0', '#DCCBA8', '#F1E6CF'][i % 3], ['#4A5568', '#5A6476', '#3E4757'][(i + row) % 3], t); }
    haze(c, 'rgba(200,225,240,.28)');
  });
  // the street: houses on both sides, shop curtains, lanterns, poles + wires, tram
  NP.layer(c, cam, .6, c => {
    let x = -760, i = 0; const walls = ['#EFE2C6', '#E4D2AE', '#F4EAD6', '#E9D9BA'], roofs = ['#4A5568', '#3E4757', '#5A6476'], noren = ['#2F4B7C', '#9C3D54', '#2F7D55', '#B5651D', '#4A3B6B'];
    while (x < 1900){ const w = 330 + (i*53) % 90, h = 300 + (i*71) % 120;
      roofHouse(c, x, 1300, w, h, walls[i % 4], roofs[i % 3], t, {peak:i % 2 ? 30 : 0});
      // shop front with a fluttering noren curtain
      box(c, x + 30, 1140, w - 60, 200, '#3A2A22', 6);
      const nc = noren[i % noren.length]; for (let k = 0; k < 4; k++){ const nw = (w - 60)/4, sw = Math.sin(t*3 + i + k)*8; poly(c, [[x + 30 + k*nw + 2, 1140], [x + 30 + (k + 1)*nw - 2, 1140], [x + 30 + (k + 1)*nw - 2 + sw, 1250], [x + 30 + k*nw + 2 + sw, 1250]], nc, 4); }
      dot(c, x + w/2, 1190, 20, '#FFFFFF', 4);
      // paper lantern
      const lx = x + w - 40, ls = Math.sin(t*2 + i)*.08; c.save(); c.translate(lx, 1100); c.rotate(ls); line(c, [[0, -30], [0, 0]], 4); c.beginPath(); c.ellipse(0, 40, 30, 42, 0, 0, TAU); c.fillStyle = i % 2 ? '#E03131' : '#FFF3D6'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); box(c, -16, -4, 32, 10, OL, 0); box(c, -16, 78, 32, 10, OL, 0); c.restore();
      x += w + 40; i++; }
    // telephone poles + sagging wires
    for (const px of [-200, 620, 1450]){ box(c, px, 560, 26, 800, '#5C3B1E', 6); box(c, px - 70, 600, 166, 16, '#5C3B1E', 5); for (const dx of [-56, 0, 70]) dot(c, px + 13 + dx, 594, 8, '#E9ECEF', 3); }
    for (const [y0, sag] of [[600, 70], [606, 100], [612, 50]]) line(c, [[-900, y0], [-187, y0 + 4], [220, y0 + sag], [633, y0], [1050, y0 + sag], [1463, y0], [2000, y0 + sag]], 4, '#2A2020');
    for (let k = 0; k < 3; k++){ const hop = Math.max(0, Math.sin(t*2 + k*2))*8; NP.bird(c, 330 + k*80, 626 + k*4 - hop, .45, 0, '#6C7086'); }
    haze(c, 'rgba(255,240,215,.08)');
  });
  // tram + bicycle passing on the street
  NP.layer(c, cam, .8, c => {
    if (o.tram !== false){ const tx = ((o.tramX ?? 1500) - t*(o.tramV ?? 160)) % 3600 + (t*(o.tramV ?? 160) > 3600 ? 3600 : 0); const bob = Math.sin(t*14)*2;
      c.save(); c.translate(tx, 1420 + bob);
      line(c, [[60, -430], [120, -560], [210, -566]], 6); line(c, [[120, -560], [180, -430]], 6);
      box(c, -10, -440, 440, 40, '#2F6B4E', 7, 14); box(c, 0, -400, 420, 330, '#3E8E64', 8, 16); box(c, 0, -230, 420, 160, '#F1E4C3', 7, 6);
      for (let k = 0; k < 4; k++){ box(c, 22 + k*100, -380, 80, 120, '#BDE6F2', 6, 8); c.save(); c.beginPath(); c.rect(22 + k*100, -380, 80, 120); c.clip(); CAST.ball(c, ['clerk', 'lady', 'kid1', 'oldman'][k], 62 + k*100, -170, .36, {t:t + k, expr:'neutral', noShadow:true, blink:((t + k) % 3.9) > 3.76}); c.restore(); }
      text(c, '7', 360, -150, 60, {font:FX.FONT_T, weight:400, color:'#C92A2A'}); for (const wx of [70, 350]){ dot(c, wx, -60, 34, '#2B2D42', 7); dot(c, wx, -60, 10, '#ADB5BD', 3); }
      c.restore(); }
    if (o.bike !== false){ const bx = ((t*260 + (o.bikeX ?? 0)) % 2400) - 600; c.save(); c.translate(bx, 1560);
      for (const wx of [-70, 70]){ dot(c, wx, -50, 48, null, 7); c.save(); c.translate(wx, -50); c.rotate(t*12); for (let k = 0; k < 3; k++){ c.rotate(Math.PI/3); line(c, [[-44, 0], [44, 0]], 3, '#868E96'); } c.restore(); }
      line(c, [[-70, -50], [-10, -120], [60, -120], [70, -50]], 8, '#C92A2A'); line(c, [[-10, -120], [-20, -150]], 8, '#C92A2A'); line(c, [[60, -120], [64, -160], [40, -168]], 7);
      CAST.ball(c, 'clerk3', -10, -110, .46, {t, expr:'happy', noShadow:true, armL:[1.2, -.3, 'fist'], armR:[1.3, -.4, 'fist'], kneeL:.4 + Math.sin(t*12)*.3, kneeR:.4 - Math.sin(t*12)*.3});
      c.restore(); }
  });
  // ground: packed earth street with tram rails, stones
  NP.layer(c, cam, 1, c => {
    const fy = 1340; c.save(); c.beginPath(); c.rect(-1600, fy, 4300, 2000); c.clip(); fillAll(c, '#D9C39A');
    for (const ry of [1440, 1500]) { line(c, [[-1600, ry], [2700, ry]], 10, '#8A8F99'); line(c, [[-1600, ry + 4], [2700, ry + 4]], 3, '#E9ECEF'); }
    for (let k = -30; k < 60; k++) line(c, [[k*60, 1430], [k*60 - 10, 1512]], 8, 'rgba(110,80,50,.35)');
    const R = rng(21); for (let k = 0; k < 40; k++){ const sx = -1400 + R()*3800, sy = 1560 + R()*600; c.fillStyle = 'rgba(150,115,75,.35)'; c.beginPath(); c.ellipse(sx, sy, 20 + R()*20, 8 + R()*6, 0, 0, TAU); c.fill(); }
    c.restore(); line(c, [[-1600, fy], [2700, fy]], 7);
    NP.beams(c, t, -300, 100, -.55, 5, 1800, `rgba(255,230,170,${.1 + fl*.5})`);
    NP.motes(c, t, -100, 600, 1300, 1000, 30, 'rgba(255,240,200,.8)', 13);
  });
  if (fl > 0){ P.flash(c, o.fx ?? 900, o.fy ?? 200, fl, {a:1}); P.white(c, fl*.8); }
};

// ---------------------------------------------------------------- SKY, looking up (wires, clouds, birds; the plane is drawn by the shot)
SET.sky = function(c, t, cam, o = {}){
  NP.layer(c, cam, .15, c => {
    fillAll(c, grad(c, 0, -400, 0, 2000, [[0, '#3D8FD1'], [.7, '#8CC8EE'], [1, '#D3EEF8']]));
    clouds(c, t, [[0, 500, 1.4, 14], [700, 900, 1.1, 11], [1300, 300, .9, 16], [300, 1300, 1.6, 9]]);
    for (let i = 0; i < 4; i++){ const x = ((t*120 + i*430) % 1900) - 400; NP.bird(c, x, 1100 + i*60 + Math.sin(t*3 + i)*20, .6, t + i, '#4A4F5E'); }
    if (o.plane) o.plane(c);
  });
  NP.layer(c, cam, .6, c => {
    // looking straight up: two poles leaning in from the bottom corners, wires across
    for (const [x0, x1] of [[-200, 160], [1300, 940]]){ c.save(); line(c, [[x0, 2300], [x1, 1500]], 52, OL); line(c, [[x0, 2300], [x1, 1500]], 38, '#6E4626'); c.restore(); }
    for (const [a, b, sag] of [[1480, 1530, 60], [1520, 1560, 90], [1560, 1600, 40]]) line(c, [[-400, a], [160, a + 20], [540, b + sag], [940, b - 20], [1600, b]], 5, '#2A2020');
  });
};

// ---------------------------------------------------------------- TRAIN compartment at night (two benches face each other, window between)
SET.train = function(c, t, cam, o = {}){
  const v = o.speed ?? 1;
  NP.layer(c, cam, .2, c => { // outside
    fillAll(c, grad(c, 0, 200, 0, 1300, [[0, '#0F1A3A'], [1, '#2C3E6E']]));
    const R = rng(4); for (let i = 0; i < 40; i++){ c.globalAlpha = .3 + .6*Math.abs(Math.sin(t*2 + i)); dot(c, R()*1800 - 400, 200 + R()*600, 1.5 + R()*2.5, '#FFFFFF', 0); } c.globalAlpha = 1;
    glow(c, 780, 420, 160, 'rgba(255,250,220,.35)'); dot(c, 780, 420, 60, '#FFF6D6', 0);
    const sc = (t*120*v) % 900; poly(c, [[-800 - sc, 1000], [-500 - sc, 760], [-200 - sc, 860], [100 - sc, 700], [400 - sc, 840], [700 - sc, 720], [1000 - sc, 860], [1300 - sc, 740], [1600 - sc, 880], [1900 - sc, 760], [2200 - sc, 900], [2200, 1300], [-800, 1300]], '#1E2B4F', 6);
    for (let k = 0; k < 6; k++){ const px = ((k*420 - t*900*v) % 2520 + 2520) % 2520 - 700; line(c, [[px, 640], [px, 1300]], 18, '#0B1022'); line(c, [[px - 40, 670], [px + 40, 670]], 8, '#0B1022'); }
    if (o.map) o.map(c);
  });
  NP.layer(c, cam, .55, c => { // wall with window cut-out, luggage rack, lamps
    c.save(); c.beginPath(); c.rect(-1400, -800, 3800, 3600); c.roundRect(170, 330, 740, 560, 40); c.clip('evenodd');
    fillAll(c, grad(c, 0, 0, 0, 1800, [[0, '#7A4E2D'], [1, '#5C3B1E']])); c.fillStyle = 'rgba(255,255,255,.05)'; for (let x = -1400; x < 2400; x += 90) c.fillRect(x, -800, 30, 3000);
    c.restore(); c.beginPath(); c.roundRect(170, 330, 740, 560, 40); c.lineWidth = 16; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#B5843C'; c.stroke();
    // reflection streaks on the glass
    c.save(); c.globalAlpha = .12; c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(260, 340); c.lineTo(340, 340); c.lineTo(220, 880); c.lineTo(180, 880); c.closePath(); c.fill(); c.restore();
    box(c, -400, 180, 1900, 22, '#B5843C', 6, 6); for (let x = -380; x < 1500; x += 70) line(c, [[x, 202], [x + 10, 250]], 5, '#B5843C'); box(c, -400, 246, 1900, 14, '#B5843C', 5, 6);
    for (const [bx, col, w] of [[-60, '#9C3D54', 200], [180, '#2F4B7C', 150], [700, '#D9822B', 190], [980, '#2F7D55', 170]]){ const sw = Math.sin(t*5*v + bx)*3; c.save(); c.translate(bx + w/2, 180 + sw); dot(c, 0, -60, w/2, col, 7); poly(c, [[-20, -110], [0, -140], [20, -110]], shade(col, .8), 5); line(c, [[-w/3, -50], [w/3, -70]], 4, shade(col, 1.4)); c.restore(); }
    for (const lx of [100, 980]){ const sw = Math.sin(t*3*v + lx)*.07; c.save(); c.translate(lx, -20); c.rotate(sw); line(c, [[0, 0], [0, 120]], 5); dot(c, 0, 150, 34, '#FFE8A3', 6); glow(c, 0, 150, 120, 'rgba(255,220,140,.35)'); c.restore(); }
    // hanging straps
    for (let k = 0; k < 6; k++){ const sx = -200 + k*300, sw = Math.sin(t*4*v + k)*.12; c.save(); c.translate(sx, 260); c.rotate(sw); line(c, [[0, 0], [0, 130]], 8, '#C9A27E'); dot(c, 0, 160, 30, null, 9); c.restore(); }
  });
  NP.layer(c, cam, .85, c => { // benches + small table under the window
    box(c, 260, 900, 560, 40, '#8A5A33', 8, 8); line(c, [[540, 940], [540, 1400]], 22); 
    if (o.cup !== false){ P.teacup(c, 640, 900, .55, Math.sin(t*8*v)*.02); P.steam(c, 640, 852, .45, t, 2, .7); }
    for (const [x0, flip] of [[-40, 1], [1120, -1]]){ c.save(); c.translate(x0, 0); c.scale(flip, 1);
      box(c, -200, 560, 420, 1300, '#3F6B5A', 9, 40); for (let k = 0; k < 4; k++) box(c, -170, 600 + k*240, 360, 200, '#4E8270', 5, 30); c.restore(); }
  });
  NP.layer(c, cam, 1, c => { NP.motes(c, t, 100, 300, 900, 1200, 20, 'rgba(255,230,170,.5)', 7); });
};

// ---------------------------------------------------------------- RAILS: the train crossing the countryside at dusk (camera tracks the train)
SET.rails = function(c, t, cam, o = {}){
  const sc = t*(o.speed ?? 520);
  NP.layer(c, cam, .08, c => {
    fillAll(c, grad(c, 0, -400, 0, 1400, [[0, '#4A5FA8'], [.55, '#F2A36B'], [1, '#FFD9A0']]));
    glow(c, 820, 860, 380, 'rgba(255,220,160,.7)'); dot(c, 820, 860, 110, '#FFE7B8', 0);
    clouds(c, t, [[0, 300, 1.2, 10], [800, 200, 1, 8], [1400, 420, .8, 12]], '#FFE3C8', 'rgba(200,120,90,.5)');
  });
  NP.layer(c, cam, .2, c => { const s2 = sc*.08 % 1400; for (let k = -1; k < 3; k++){ const ox = k*1400 - s2; poly(c, [[ox - 200, 1100], [ox + 200, 760], [ox + 500, 900], [ox + 800, 700], [ox + 1200, 960], [ox + 1400, 1100]], '#7C6A9E', 7); } });
  NP.layer(c, cam, .4, c => { const s2 = sc*.25 % 1200; for (let k = -1; k < 3; k++){ const ox = k*1200 - s2; poly(c, [[ox - 100, 1200], [ox + 250, 980], [ox + 600, 1080], [ox + 900, 960], [ox + 1300, 1200]], '#5E8C61', 7);
      for (let j = 0; j < 5; j++) roofHouse(c, ox + 80 + j*230, 1150, 90, 40, '#EFE2C6', '#4A5568', t); } });
  NP.layer(c, cam, .7, c => { // rice paddies with reflections + poles
    box(c, -1600, 1230, 4300, 900, '#8FBF6A', 8);
    const s3 = sc*.6 % 300; for (let k = -2; k < 14; k++){ const px = k*300 - s3 - 600; line(c, [[px, 1240], [px - 200, 2100]], 6, 'rgba(60,100,40,.4)'); }
    for (let k = 0; k < 7; k++){ c.fillStyle = 'rgba(255,220,170,.35)'; const px = ((k*380 - sc*.6) % 2660 + 2660) % 2660 - 800; c.fillRect(px, 1300 + (k % 3)*120, 260, 30); }
    for (let k = 0; k < 5; k++){ const px = ((k*600 - sc*.75) % 3000 + 3000) % 3000 - 900; box(c, px, 820, 22, 430, '#5C3B1E', 5); box(c, px - 50, 850, 122, 12, '#5C3B1E', 4); }
    line(c, [[-1600, 860], [2700, 880]], 4, '#2A2020');
  });
  NP.layer(c, cam, 1, c => { // embankment + rails (the train is drawn by the shot on this layer)
    poly(c, [[-1600, 1640], [2700, 1640], [2700, 1760], [-1600, 1760]], '#8A7356', 7);
    for (let k = -2; k < 60; k++){ const px = k*70 - (sc % 70); box(c, px, 1630, 46, 18, '#5C3B1E', 4, 3); }
    line(c, [[-1600, 1622], [2700, 1622]], 12, '#6C7086'); line(c, [[-1600, 1617], [2700, 1617]], 3, '#E9ECEF');
    c.save(); c.beginPath(); c.rect(-1600, 1760, 4300, 1000); c.clip(); fillAll(c, '#6E9E52'); for (let k = 0; k < 40; k++){ const gx = ((k*90 - sc) % 3600 + 3600) % 3600 - 1000; line(c, [[gx, 1800 + (k % 4)*40], [gx + 14, 1770 + (k % 4)*40]], 6, '#4C7F3A'); } c.restore();
    if (o.train) o.train(c);
  });
};

// ---------------------------------------------------------------- HALL: a big assembly hall (globe emblem, flags, podium, audience)
SET.hall = function(c, t, cam, o = {}){
  NP.layer(c, cam, .3, c => {
    fillAll(c, grad(c, 0, -300, 0, 1500, [[0, '#1F3A66'], [1, '#2D5288']]));
    for (let k = -6; k < 12; k++) box(c, k*180, -400, 90, 1700, 'rgba(255,255,255,.04)', 0);
    // emblem: globe + laurel (generic)
    c.save(); c.translate(540, 520); dot(c, 0, 0, 210, '#E9C46A', 10); dot(c, 0, 0, 172, '#5FA8D3', 8);
    c.strokeStyle = '#E9F5FB'; c.lineWidth = 6; for (const r of [60, 120]){ c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-172, 0); c.lineTo(172, 0); c.moveTo(0, -172); c.lineTo(0, 172); c.stroke();
    for (const sx of [-1, 1]) for (let k = 0; k < 9; k++){ const a = Math.PI/2 + sx*(.5 + k*.27); c.save(); c.translate(Math.cos(a)*250, Math.sin(a)*250); c.rotate(a + sx*1.2); c.fillStyle = '#E9C46A'; c.beginPath(); c.ellipse(0, 0, 34, 14, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore(); }
    c.restore();
    // row of (generic) flags on poles
    const fc = [['#E03131', '#FFFFFF'], ['#2F7D55', '#F2C14E'], ['#3A86FF', '#FFFFFF'], ['#F2C14E', '#C92A2A'], ['#8E6BBF', '#FFFFFF'], ['#FFFFFF', '#E03131'], ['#2B2D42', '#F2C14E'], ['#4C9F70', '#FFFFFF']];
    for (let k = 0; k < 8; k++){ const fx = -420 + k*140 + (k >= 4 ? 640 : 0); line(c, [[fx, 760], [fx, 1180]], 8); const [a, b] = fc[k];
      c.save(); c.translate(fx, 770); const wv = u => Math.sin(u*5 - t*4 + k)*10*u; c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= 10; i++) c.lineTo(i*11, wv(i/10)); for (let i = 10; i >= 0; i--) c.lineTo(i*11, 80 + wv(i/10)); c.closePath(); c.fillStyle = a; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
      c.save(); c.clip(); c.fillStyle = b; c.fillRect(0, 28, 120, 24); c.restore(); c.restore(); }
    haze(c, 'rgba(20,40,80,.1)');
  });
  NP.layer(c, cam, .6, c => { // stage + spotlights
    box(c, -1400, 1180, 3800, 120, '#6E4626', 8); box(c, -1400, 1300, 3800, 900, '#3B2A20', 8);
    c.save(); c.globalCompositeOperation = 'lighter'; for (const [sx, a] of [[-200, .5], [1300, -.5]]){ c.save(); c.translate(sx, -200); c.rotate(a + Math.sin(t*.8 + sx)*.04); c.fillStyle = grad(c, 0, 0, 0, 1500, [[0, 'rgba(255,240,200,.35)'], [1, 'rgba(255,240,200,0)']]); c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.lineTo(260, 1500); c.lineTo(-260, 1500); c.closePath(); c.fill(); c.restore(); } c.restore();
    if (o.podium !== false){ // the podium is drawn by the shot when a speaker stands at it
    }
  });
  NP.layer(c, cam, 1, c => { if (o.cranes !== false) for (let k = 0; k < 7; k++){ const R = rng(k + 30), cx = ((R()*1500 + t*(60 + R()*60)) % 1700) - 300, cy = 200 + R()*700 + Math.sin(t*1.3 + k)*30; P.crane(c, cx, cy, .5 + R()*.3, t, ['#F06595', '#FFD43B', '#4DABF7', '#FFFFFF', '#69DB7C', '#FF922B', '#E599F7'][k], k); }
    NP.motes(c, t, -100, 200, 1300, 1200, 30, 'rgba(255,240,200,.6)', 17); });
};

// ---------------------------------------------------------------- PAPER desk for graphics (cream paper, halftone, pins)
SET.paper = function(c, t, cam, o = {}){
  NP.layer(c, cam, .5, c => {
    fillAll(c, o.col || '#F1E3C4');
    c.fillStyle = 'rgba(160,110,50,.12)'; for (let y = -600; y < 2600; y += 46) for (let x = -800 + ((y/46) % 2)*23; x < 1900; x += 46){ c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(160,110,50,.25)'; c.lineWidth = 3; for (let k = 0; k < 7; k++){ c.beginPath(); c.arc(540, 960, 300 + k*180 + Math.sin(t + k)*6, 0, TAU); c.stroke(); }
  });
};
})();
