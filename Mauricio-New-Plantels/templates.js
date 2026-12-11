'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — shot templates
//  Each template draws one full 1080x1920 shot as a function of local time.
//    TPL[name].draw(c, lt, s, X)
//      lt  seconds since the shot started
//      s   the shot's parameters from the video script
//      X   {t: global time, d: shot duration, talk(lt) 0..1, blink(lt)}
//
//  Parameters every template understands:
//    bg      background: 'sunburst' | {type:'dots', color:'#...'} | ... (see FX.BG)
//    expr    Mauricio's expression    pose   his arm pose (bust templates)
//    beats   [[time, expr, pose], ...] swaps during the shot (snappy, cut-out style)
//    hits    [times] punch-zoom + shake       push   slow camera push-in (0.06)
//    say     caption text, *stars* = red keyword (handled by the player)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, easeBack, pop, kick, shakeXY, beatAt, text, fitSize, bg, card, icon, burst, speedLines, menacing, stamp, banner, bigWord, arrow, sparkles, vignette, glow, rr, rng, IMG} = FX;

// ---------------------------------------------------------------- shared helpers
function normBeats(s, def){
  const src = s.beats || [[0, s.expr || def.expr || 'talk', s.pose || def.pose || 'idle']];
  let e = s.expr || def.expr || 'talk', p = s.pose || def.pose || 'idle';
  return src.map(b => { e = b[1] || e; p = b[2] || p; return [b[0], e, p]; });
}
// Mauricio state for this frame: beat-driven expression/pose + talk + blink + idle sway
function mau(lt, s, X, def = {}){
  const beats = normBeats(s, def);
  const b = beatAt(beats, lt, .15);
  const poseObj = MAU.mixPose(b.prev[2], b.cur[2], b.k);
  const bump = 1 - clamp(b.since/.14);
  return {t:X.t, expr:b.cur[1], poseObj, style:mauStyle(s.style), talk:s.mute ? 0 : X.talk(lt), blink:X.blink(lt), headY:-bump*14,
          tilt:Math.sin(X.t*2.1)*.035 + (s.tilt || 0), look:s.look, shake:(s.tremble || 0) + (['shock', 'scream', 'rage'].includes(b.cur[1]) ? .5 : 0)};
}
function camera(c, X, lt, o = {}){
  const z = (1 + (o.push ?? .06)*ease(lt/X.d))*(1 + .12*kick(lt, o.hits, .3));
  const sh = shakeXY(X.t, (o.shake || 0) + 24*kick(lt, o.hits, .45));
  c.translate(W/2 + sh[0], H/2 + sh[1]); c.scale(z, z); if (o.rot) c.rotate(o.rot); c.translate(-W/2, -H/2);
  if (X.cam) camMove(c, X.cam, lt);
}
// camera keyframes for a shot: cam:[[time, zoom, x, y, rot, 'snap'?], ...]
//   x, y = where the centre of the frame looks (offset from the middle, in frame pixels); zoom >= 1.
//   Between keys the camera glides (eased); a key marked 'snap' cuts to the new angle with a small punch.
function camState(K, lt){
  const k = K.map(a => ({t:a[0], z:a[1] ?? 1, x:a[2] || 0, y:a[3] || 0, r:a[4] || 0, snap:a[5] === 'snap'}));
  if (lt <= k[0].t) return {...k[0], punch:0};
  for (let i = 1; i < k.length; i++){
    if (lt < k[i].t){
      if (k[i].snap) return {...k[i - 1], punch:0};
      const u = ease(prog(lt, k[i - 1].t, k[i].t)); const a = k[i - 1], b = k[i];
      return {z:lerp(a.z, b.z, u), x:lerp(a.x, b.x, u), y:lerp(a.y, b.y, u), r:lerp(a.r, b.r, u), punch:0};
    }
  }
  const last = k[k.length - 1]; return {...last, punch:last.snap ? kick(lt, [last.t], .25) : 0};
}
function camMove(c, K, lt){
  if (!K || !K.length) return;
  let st = camState(K, lt);
  for (const key of K) if (key[5] === 'snap' && lt >= key[0] && lt < key[0] + .25) st = {...st, punch:kick(lt, [key[0]], .25)};
  const z = Math.max(1, st.z)*(1 + .06*st.punch);
  c.translate(W/2, H/2); c.scale(z, z); if (st.r) c.rotate(st.r); c.translate(-W/2 - st.x, -H/2 - st.y);
}
// Mauricio's full body in either style. `style:'tall'` = the long-limbed rig of mauricio-tall.js; anything else = the
// classic chunky one. `sc` means the same in both (same head size on screen), so a shot can switch style without moving.
// A video can make every full-body Mauricio tall with VIDEO({style:'tall'}); a shot or a cast member can override it.
function mauStyle(...o){ const v = o.find(Boolean) || (typeof CFG !== 'undefined' && CFG && CFG.style) || 'classic'; return v === 'toon' ? 'tall' : v; }
function mauBody(c, style, x, y, sc, p){
  if (mauStyle(style) === 'tall' && MAU.tallFull) MAU.tallFull(c, x, y, sc*MAU.TALL_K, p); else MAU.mauFull(c, x, y, sc, p);
}
function wrap(c, str, size, maxW, font = FONT, weight = 900){
  c.save(); c.font = `${weight} ${size}px ${font}`; const words = String(str).split(' '); const lines = []; let cur = '';
  for (const w of words){ const tst = cur ? cur + ' ' + w : w; if (c.measureText(tst).width > maxW && cur){ lines.push(cur); cur = w; } else cur = tst; }
  if (cur) lines.push(cur); c.restore(); return lines;
}
function para(c, str, x, y, size, maxW, o = {}){
  const lines = wrap(c, str, size, maxW, o.font, o.weight);
  lines.forEach((l, i) => text(c, l, x, y + (i - (lines.length - 1)/2)*size*1.15, size, o));
  return lines.length;
}
function sticker(c, s, X, lt){ // optional icon sticker popping in at a corner
  if (!s.icon) return;
  const k = pop(lt, s.iconAt ?? .25, .25); if (k <= 0) return;
  const [x, y] = s.iconPos || [210, 400];
  c.save(); c.translate(x, y + Math.sin(X.t*3)*10); c.rotate(-.12 + Math.sin(X.t*2)*.05); c.scale(k, k);
  c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fill(); c.stroke();
  icon(c, s.icon, 0, 0, s.iconScale ?? 1.05, X.t, s.iconOpt || {}); c.restore();
}
function img(c, src, x, y, w, h, lt, d, o = {}){ // image with a slow Ken-Burns drift, cover-fit
  const im = IMG(src); if (!im || !im.complete || !im.naturalWidth) return false;
  const z = (o.zoom || 1.08) + .06*ease(lt/d), k = Math.max(w/im.naturalWidth, h/im.naturalHeight)*z;
  const iw = im.naturalWidth*k, ih = im.naturalHeight*k;
  c.save(); c.beginPath(); c.rect(x - w/2, y - h/2, w, h); c.clip(); c.drawImage(im, x - iw/2 + (o.pan || 0)*lt*20, y - ih/2, iw, ih); c.restore(); return true;
}
function cloud(c, x, y, w, h, k, t){
  // thought cloud from merged circles
  const n = 12, pts = []; for (let i = 0; i < n; i++){ const a = i/n*TAU; pts.push([x + Math.cos(a)*w/2, y + Math.sin(a)*h/2, 70 + (i % 3)*16]); }
  c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
  for (const [col, g] of [[OL, 10], ['#FFFFFF', 0]]){ c.fillStyle = col; for (const [px, py, r] of pts){ c.beginPath(); c.arc(px, py, r + g, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(x, y, w/2 + g, h/2 + g, 0, 0, TAU); c.fill(); }
  c.restore();
}

// ---------------------------------------------------------------- templates
const TPL = {};

// 1. TALK — Mauricio to camera, medium close-up
TPL.talk = {dur:3, draw(c, lt, s, X){
  camera(c, X, lt, {push:s.push ?? .07, hits:s.hits});
  bg(c, X.t, s.bg || {type:'sunburst', a:'#7BD3F7', b:'#5BBDEB'});
  const x = {left:360, right:720}[s.side] ?? 540;
  MAU.mauBust(c, x, s.headY ?? 800, s.scale ?? 2.2, mau(lt, s, X, {expr:'talk', pose:'idle'}));
  sticker(c, s, X, lt);
  if (s.word) bigWord(c, s.word, W/2, 330, pop(lt, s.wordAt ?? .1, .22), {t:X.t, color:s.wordColor});
}};

// 2. REACT — extreme close-up reaction with punch zoom, speed lines, optional big word
TPL.react = {dur:1.6, draw(c, lt, s, X){
  camera(c, X, lt, {push:.1, hits:[0, ...(s.hits || [])], shake:s.shake ?? 6});
  bg(c, X.t, s.bg || {type:'sunburst', a:'#FF6B6B', b:'#E03131', spin:.8});
  speedLines(c, X.t, W/2, 820, {color:s.lines || 'rgba(255,255,255,.75)', inner:430});
  MAU.mauBust(c, 540, s.headY ?? 900, s.scale ?? 3.5, {...mau(lt, s, X, {expr:'shock', pose:'idle'}), headY:0});
  sticker(c, s, X, lt);
  if (s.word) bigWord(c, s.word, W/2, 300, pop(lt, s.wordAt ?? .05, .2), {t:X.t, color:s.wordColor || '#FFE14D', wobble:.03});
}};

// 3. THINK — chin pose, thought cloud with an icon / text / image
TPL.think = {dur:3, draw(c, lt, s, X){
  camera(c, X, lt, {push:.06, hits:s.hits});
  bg(c, X.t, s.bg || {type:'paper'});
  const k = pop(lt, s.cloudAt ?? .3, .3);
  if (k > 0){
    cloud(c, 540, 560, 820, 560, k, X.t);
    for (const [bx, by, r, d] of [[620, 900, 34, .1], [660, 980, 22, .2]]){ const kk = pop(lt, (s.cloudAt ?? .3) - .2 + d*.5, .2); c.save(); c.globalAlpha = clamp(kk); c.fillStyle = '#FFF'; c.strokeStyle = OL; c.lineWidth = 9; c.beginPath(); c.arc(bx, by, r*kk, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    c.save(); c.translate(540, 560); c.scale(k, k);
    if (s.img){ c.save(); c.beginPath(); c.ellipse(0, 0, 360, 230, 0, 0, TAU); c.clip(); img(c, s.img, 0, 0, 740, 480, lt, X.d); c.restore(); }
    else if (s.icon) icon(c, s.icon, s.text ? 0 : 0, s.text ? -60 : 0, s.text ? 1.15 : 1.6, X.t, s.iconOpt || {});
    if (s.text) para(c, s.text, 0, s.icon ? 150 : 0, s.icon ? 62 : 84, 620, {color:OL});
    if (s.cross){ const kc = easeOut(prog(lt, s.cross, s.cross + .25)); if (kc > 0){ c.strokeStyle = '#E03131'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(-260, -170); c.lineTo(-260 + 520*kc, -170 + 340*kc); c.stroke(); } }
    c.restore();
  }
  MAU.mauBust(c, 470, s.headY ?? 1270, s.scale ?? 2.1, mau(lt, s, X, {expr:'think', pose:'chin'}));
}};

// 4. CHART — bars grow one by one, values count up, Mauricio points at it
TPL.chart = {dur:3.6, draw(c, lt, s, X){
  camera(c, X, lt, {push:.04, hits:s.hits});
  bg(c, X.t, s.bg || {type:'paper'});
  const bars = s.bars || [{label:'A', value:3}, {label:'B', value:10}];
  card(c, 540, 700, 960, 1000, {rot:-.012});
  if (s.title) para(c, s.title, 540, 290, fitSize(c, s.title, 70, 860), 860, {color:OL});
  const n = bars.length, base = 1060, maxH = 520, bw = Math.min(220, 760/n - 40), gap = (800 - bw*n)/(n + 1);
  const vmax = Math.max(...bars.map(b => b.value));
  c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.moveTo(120, 380); c.lineTo(120, base); c.lineTo(980, base); c.stroke();
  bars.forEach((b, i) => {
    const t0 = (s.barAt ?? .35) + i*(s.stagger ?? .45), k = easeBack(prog(lt, t0, t0 + .5));
    const x = 140 + gap*(i + 1) + bw*i, h = Math.max(12, maxH*b.value/vmax)*k;
    if (k > 0){
      c.fillStyle = b.color || ['#E03131', '#3A86FF', '#2FB344', '#FFB01F', '#8338EC'][i % 5]; c.strokeStyle = OL; c.lineWidth = 9;
      rr(c, x, base - h, bw, h, 10); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 12, base - h + 12, 16, Math.max(0, h - 24));
      const v = Math.round(b.value*clamp(k)); text(c, (b.prefix || '') + v.toLocaleString('en-US') + (b.unit || ''), x + bw/2, base - h - 50, fitSize(c, '000000', 56, bw + 60), {color:OL});
      if (b.icon) icon(c, b.icon, x + bw/2, base - h - 150, .6, X.t);
    }
    text(c, b.label, x + bw/2, base + 52, fitSize(c, b.label, 44, bw + 40), {color:OL, alpha:clamp(k*2)});
  });
  if (s.highlight != null){ const i = s.highlight, b = bars[i]; const kk = pop(lt, (s.barAt ?? .35) + n*(s.stagger ?? .45) + .3, .25); if (kk > 0){ const x = 140 + gap*(i + 1) + bw*i + bw/2, h = Math.max(12, maxH*b.value/vmax); c.save(); c.translate(x + bw*.32, base - h - 62); c.rotate(.32); c.scale(kk*.55, kk*.55); icon(c, 'crown', 0, 0, 1, X.t); c.restore(); } }
  MAU.mauBust(c, 850, s.headY ?? 1540, s.scale ?? 1.5, mau(lt, s, X, {expr:'talk', pose:'pointLeft'}));
}};

// 5. MAP — stylised map, pins drop in, route arrow draws, an icon travels along it
TPL.map = {dur:3.6, draw(c, lt, s, X){
  camera(c, X, lt, {push:s.push ?? .08, hits:s.hits});
  bg(c, X.t, s.bg || {type:'solid', color:'#4DA3E0'});
  if (s.waves !== false){ c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 5; } if (s.waves !== false) for (let y = -200; y < H + 200; y += 90){ c.beginPath(); for (let x = -100; x < W + 100; x += 30) c.lineTo(x, y + Math.sin(x*.02 + y + X.t)*6); c.stroke(); }
  if (s.img) img(c, s.img, 540, 760, 1000, 1100, lt, X.d);
  else if (s.lands !== false){
    const r = rng(s.seed || 4); const lands = s.lands || [[560, 720, 420], [180, 260, 150], [900, 1250, 170]];
    for (const [lx, ly, lr] of lands){
      const pts = []; const m = 28; for (let i = 0; i < m; i++){ const a = i/m*TAU; const rr2 = lr*(.75 + r()*.4); pts.push([lx + Math.cos(a)*rr2, ly + Math.sin(a)*rr2*1.1]); }
      const path = () => { c.beginPath(); for (let i = 0; i <= m; i++){ const p = pts[i % m], q = pts[(i + 1) % m]; const mx = (p[0] + q[0])/2, my = (p[1] + q[1])/2; i ? c.quadraticCurveTo(p[0], p[1], mx, my) : c.moveTo(mx, my); } c.closePath(); };
      c.save(); c.translate(10, 16); path(); c.fillStyle = 'rgba(0,40,90,.3)'; c.fill(); c.restore();
      path(); c.fillStyle = s.land || '#F1DCA0'; c.fill(); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
      c.save(); path(); c.clip(); c.fillStyle = s.land2 || '#9CCB6B'; c.beginPath(); c.ellipse(lx - lr*.15, ly - lr*.1, lr*.62, lr*.55, .4, 0, TAU); c.fill(); c.restore();
    }
  }
  if (s.region){ const [rx, ry, rr2] = s.region; const k = easeOut(prog(lt, .2, .6)); c.save(); c.globalAlpha = .55*k; c.fillStyle = s.regionColor || '#E03131'; c.beginPath(); c.arc(rx, ry, rr2*k, 0, TAU); c.fill(); c.restore(); c.save(); c.setLineDash([24, 16]); c.lineDashOffset = -X.t*40; c.strokeStyle = s.regionColor || '#E03131'; c.lineWidth = 9; c.beginPath(); c.arc(rx, ry, rr2*k, 0, TAU); c.stroke(); c.restore(); }
  if (s.route){ const k = ease(prog(lt, s.routeAt ?? .6, (s.routeAt ?? .6) + (s.routeDur ?? 1.4))); arrow(c, s.route, k, {color:s.routeColor || '#E03131', width:22});
    if (s.traveler && k > 0){ const P = s.route; const seg = (P.length - 1)*k, i = Math.min(P.length - 2, Math.floor(seg)), u = seg - i; const x = lerp(P[i][0], P[i + 1][0], u), y = lerp(P[i][1], P[i + 1][1], u); icon(c, s.traveler, x, y - 40, s.travelerScale ?? .55, X.t, s.travelerOpt || {}); } }
  (s.pins || []).forEach(([x, y, label, col], i) => {
    const t0 = (s.pinAt ?? .3) + i*.3, k = pop(lt, t0, .25); if (k <= 0) return;
    c.save(); c.translate(x, y - (1 - clamp(k))*200); c.scale(k, k);
    c.fillStyle = col || '#E03131'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.arc(0, -70, 36, Math.PI*.85, Math.PI*2.15); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(0, -72, 13, 0, TAU); c.fill(); c.stroke();
    if (label){ c.font = `900 44px ${FONT}`; const w = c.measureText(label).width + 40; c.fillStyle = '#FFFFFF'; rr(c, -w/2, -170, w, 62, 14); c.fill(); c.stroke(); text(c, label, 0, -138, 44, {color:OL}); }
    c.restore();
  });
  if (s.title) banner(c, s.title, 540, s.titleY ?? 270, prog(lt, 0, .35), {size:96, from:-1});
  if (s.mau !== false) MAU.mauBust(c, s.mauX ?? 200, s.headY ?? 1560, s.scale ?? 1.35, mau(lt, s, X, {expr:'talk', pose:'pointUp'}));
}};

// 6. TITLE — stat slam: stacked banners hit one after another (e.g. "TITLE" / "DEATH TOLL:" / "1500")
TPL.title = {dur:2.6, draw(c, lt, s, X){
  const lines = s.lines || ['BIG', 'TITLE'];
  const times = lines.map((_, i) => (s.at ?? .05) + i*(s.stagger ?? .4));
  camera(c, X, lt, {push:.05, hits:times});
  bg(c, X.t, s.bg || {type:'blur'});
  if (s.img) { c.save(); c.filter = 'blur(10px) brightness(.6)'; img(c, s.img, 540, 960, 1200, 2100, lt, X.d); c.restore(); }
  const y0 = s.y ?? 520, step = s.step ?? 210;
  lines.forEach((L, i) => { const big = i === lines.length - 1 && /^[\d$€£.,%+]+$/.test(L.replace(/\s/g, '')); banner(c, L, 540 + (i % 2 ? 30 : -20), y0 + i*step, prog(lt, times[i], times[i] + .22), {size:big ? 190 : (s.size || 130), edge:s.edge || '#E03131', from:i % 2 ? 1 : -1, rot:i % 2 ? .05 : -.06, color:big ? '#FFE14D' : '#FFFFFF'}); });
  const fl = kick(lt, times, .18)*.45; if (fl > 0){ c.fillStyle = `rgba(255,255,255,${fl})`; c.fillRect(-200, -200, W + 400, H + 400); }
  if (s.mau !== false) MAU.mauBust(c, s.mauX ?? 540, s.headY ?? 1560, s.scale ?? 2.0, {...mau(lt, s, X, {expr:'shock', pose:'cheeks'}), look:[0, -1]});
}};

// 7. NOPE — a claim on a card gets a WRONG! stamp, Mauricio wags his finger
TPL.nope = {dur:2.6, draw(c, lt, s, X){
  const st = s.stampAt ?? .55;
  camera(c, X, lt, {push:.05, hits:[st, ...(s.hits || [])]});
  bg(c, X.t, s.bg || {type:'dots', color:'#C92A2A', dot:'rgba(0,0,0,.14)'});
  const k = pop(lt, 0, .25);
  c.save(); c.translate(540, 560); c.scale(k, k); card(c, 0, 0, 860, 560, {rot:.02});
  if (s.img) img(c, s.img, 0, 0, 800, 500, lt, X.d);
  else { if (s.icon) icon(c, s.icon, 0, s.claim ? -90 : 0, s.claim ? 1 : 1.5, X.t, s.iconOpt || {}); if (s.claim) para(c, s.claim, 0, s.icon ? 130 : 0, s.icon ? 64 : 84, 740, {color:OL}); }
  c.restore();
  stamp(c, s.stamp || 'WRONG!', 560, 600, prog(lt, st, st + .2), {size:150, color:s.stampColor || '#E03131'});
  const p = mau(lt, s, X, {expr:'smug', pose:'point'});
  const wag = Math.sin(X.t*16)*.35;
  p.poseObj = MAU.mixPose('idle', {L:'down', R:{...MAU.ARMP.point, r:MAU.ARMP.point.r + wag}}, 1);
  MAU.mauBust(c, 760, s.headY ?? 1440, s.scale ?? 1.9, p);
}};

// 8. MENACING — dark, smug/evil Mauricio, floating menacing symbols
TPL.menacing = {dur:2.8, draw(c, lt, s, X){
  camera(c, X, lt, {push:.12, hits:s.hits});
  bg(c, X.t, s.bg || {type:'dark'});
  glow(c, 540, 820, 700, 'rgba(160,80,255,.35)');
  menacing(c, X.t, {color:s.color || '#9B4DFF'});
  MAU.mauBust(c, 540, s.headY ?? 860, s.scale ?? 2.5, mau(lt, s, X, {expr:'evil', pose:'scheme'}));
  vignette(c, .75, '20,0,40');
  if (s.word) bigWord(c, s.word, W/2, 300, pop(lt, s.wordAt ?? .3, .25), {t:X.t, color:s.wordColor || '#C77DFF'});
}};

// 9. PANIC — alarm, sweat, shaking scream
TPL.panic = {dur:2.4, draw(c, lt, s, X){
  camera(c, X, lt, {push:.08, hits:[0, ...(s.hits || [])], shake:10});
  bg(c, X.t, s.bg || {type:'alarm'});
  speedLines(c, X.t, W/2, 820, {color:'rgba(255,255,255,.35)', inner:480});
  const r = rng(3); for (let i = 0; i < 5; i++){ const x = r()*W, y0 = r()*H, sp = 200 + r()*200; const y = ((y0 - X.t*sp) % (H + 300) + H + 300) % (H + 300) - 150; icon(c, s.flyIcon || 'warning', x, y, .45 + r()*.2, X.t); }
  MAU.mauBust(c, 540 + Math.sin(X.t*22)*14, s.headY ?? 840, s.scale ?? 2.5, {...mau(lt, s, X, {expr:'scream', pose:'cheeks'}), shake:1, sweat:true});
  if (s.word) bigWord(c, s.word, W/2, 300, pop(lt, s.wordAt ?? .1, .2), {t:X.t, wobble:.06});
}};

// 10. BOARD — full-body Mauricio with his pointer at a chalkboard
TPL.board = {dur:3.6, draw(c, lt, s, X){
  camera(c, X, lt, {push:.05, hits:s.hits});
  bg(c, X.t, s.bg || {type:'wall', color:'#3D6B8C', pattern:'rgba(255,255,255,.06)', floor:1640});
  c.fillStyle = '#7A4A1E'; c.strokeStyle = OL; c.lineWidth = 10; rr(c, 50, 200, 980, 860, 20); c.fill(); c.stroke();
  c.fillStyle = s.board || '#2F5D50'; rr(c, 84, 234, 912, 792, 10); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 6; i++){ c.beginPath(); c.ellipse(200 + i*150, 400 + (i % 3)*200, 120, 60, .4, 0, TAU); c.fill(); }
  const lines = s.lines || ['LINE ONE', 'LINE TWO']; const big = s.bigLine;
  lines.forEach((L, i) => {
    const t0 = (s.lineAt ?? .3) + i*(s.stagger ?? .6), k = clamp((lt - t0)/.45); if (k <= 0) return;
    const shown = L.slice(0, Math.ceil(L.length*k)); const size = (i === big) ? 120 : fitSize(c, L, 74, 820);
    const y = 340 + i*((s.lineStep) || 150) + (i > big ? 40 : 0);
    text(c, shown, 130, y, size, {align:'left', color:(i === big) ? '#FFE14D' : '#F1F3F5', weight:900, alpha:.95});
    if (s.underline === i && k >= 1){ const ku = easeOut(prog(lt, t0 + .5, t0 + .8)); c.save(); c.strokeStyle = '#FF6B6B'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(130, y + size*.62); c.lineTo(130 + 760*ku, y + size*.62 + Math.sin(ku*9)*6); c.stroke(); c.restore(); }
  });
  const p = mau(lt, s, X, {expr:'talk'});
  const tap = Math.sin(X.t*9)*.06;
  const tall = mauStyle(s.style) === 'tall';
  mauBody(c, s.style, s.mauX ?? (tall ? 770 : 800), tall ? 1850 : 1880, s.scale ?? (tall ? 1.38 : 1.55), {...p, armR:tall ? [2.2 + tap, -.1, 'point'] : [2.35 + tap, -.25, 'point'], armL:s.armL || 'hips', pointer:true, flip:true});
}};

// 11. VERSUS — top vs bottom with a VS badge
TPL.versus = {dur:3, draw(c, lt, s, X){
  camera(c, X, lt, {push:.04, hits:[.55, ...(s.hits || [])]});
  if (s.bg) bg(c, X.t, s.bg); // optional: what shows behind the panels while they slide in (black otherwise)
  const A = s.a || {label:'THIS', icon:'question', color:'#3A86FF'}, B = s.b || {label:'THAT', icon:'question', color:'#E03131'};
  const ka = easeOut(prog(lt, 0, .3)), kb = easeOut(prog(lt, .2, .5));
  c.save(); c.translate(-(1 - ka)*W, 0); c.fillStyle = A.color; c.beginPath(); c.moveTo(-300, -300); c.lineTo(W + 300, -300); c.lineTo(W + 300, 900); c.lineTo(-300, 1060); c.closePath(); c.fill(); c.restore();
  c.save(); c.translate((1 - kb)*W, 0); c.fillStyle = B.color; c.beginPath(); c.moveTo(-300, 1060); c.lineTo(W + 300, 900); c.lineTo(W + 300, H + 300); c.lineTo(-300, H + 300); c.closePath(); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 12; i++){ c.save(); c.translate(0, (X.t*60 + i*170) % (H + 200) - 100); c.rotate(-.15); c.fillRect(-200, 0, W + 400, 30); c.restore(); }
  for (const [S, y, k, ly, x0] of [[A, 420, ka, 680, 540], [B, 1430, kb, 1690, 430]]){
    c.save(); c.translate(x0 + (S === A ? -(1 - k) : (1 - k))*800, y); const bob = Math.sin(X.t*3 + (S === A ? 0 : 2))*10;
    c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.arc(0, bob, 190, 0, TAU); c.fill(); c.stroke();
    if (S.img) { c.save(); c.beginPath(); c.arc(0, bob, 180, 0, TAU); c.clip(); img(c, S.img, 0, bob, 360, 360, lt, X.d); c.restore(); } else icon(c, S.icon || 'question', 0, bob + 10, 1.0, X.t, S.iconOpt || {});
    c.restore();
    text(c, S.label, x0 + (S === A ? -(1 - k) : (1 - k))*800, ly, fitSize(c, S.label, 96, 900, FONT_T, 400), {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:16});
  }
  const kv = pop(lt, .55, .25);
  if (kv > 0){ c.save(); c.translate(540, 985); c.scale(kv, kv); c.rotate(-.1); burst(c, 0, 0, 170, {color:'#FFE14D', spikes:12, rot:X.t*.5}); text(c, 'VS', 0, 8, 130, {font:FONT_T, weight:400, color:'#E03131', stroke:OL, strokeW:18}); c.restore(); }
  if (s.mau !== false) MAU.mauBust(c, s.mauX ?? 940, s.headY ?? 1400, s.scale ?? .85, mau(lt, s, X, {expr:'confused', pose:'shrug'}));
}};

// 12. YEAR — big number rolls up (a year, a count, a death toll) under a clock / icon
TPL.year = {dur:2.8, draw(c, lt, s, X){
  const to = s.to ?? 1987, from = s.from ?? to - 120, k = easeOut(prog(lt, .2, s.roll ?? 1.2));
  camera(c, X, lt, {push:.06, hits:[(s.roll ?? 1.2), ...(s.hits || [])]});
  bg(c, X.t, s.bg || {type:'night', moon:false});
  const ki = pop(lt, 0, .3); if (ki > 0){ c.save(); c.translate(540, 400); c.scale(ki, ki); icon(c, s.icon || 'clock', 0, 0, 1.3, X.t*(1 + 8*(1 - k)), s.iconOpt || {}); c.restore(); }
  const v = Math.round(lerp(from, to, k)); const str = (s.prefix || '') + (s.plain ? String(v) : v.toLocaleString('en-US')) + (s.suffix || '');
  text(c, str, 540, 790, fitSize(c, str, 330, 980, FONT_T, 400), {font:FONT_T, weight:400, color:s.color || '#FF4B3E', stroke:OL, strokeW:26, shadow:'rgba(0,0,0,.4)', scale:1 + .1*kick(lt, [s.roll ?? 1.2], .3)});
  if (s.label) text(c, s.label, 540, 1010, fitSize(c, s.label, 80, 940), {color:'#FFFFFF', stroke:OL, strokeW:16, alpha:clamp((lt - (s.roll ?? 1.2))*4)});
  if (s.mau !== false) MAU.mauBust(c, s.mauX ?? 250, s.headY ?? 1580, s.scale ?? 1.6, mau(lt, s, X, {expr:'wow', pose:'pointUp'}));
}};

// 13. FRAME — a framed picture on a wall (painting / photo / icon), Mauricio reacts from the corner
TPL.frame = {dur:3.2, draw(c, lt, s, X){
  camera(c, X, lt, {push:.06, hits:s.hits});
  bg(c, X.t, s.bg || {type:'wall', floor:1700});
  const fx = 540, fy = s.frameY ?? 610, fw = s.w ?? 720, fh = s.h ?? 780;
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, fx - fw/2 - 50 + 20, fy - fh/2 - 50 + 26, fw + 100, fh + 100, 12); c.fill();
  const g = c.createLinearGradient(fx - fw/2, fy - fh/2, fx + fw/2, fy + fh/2); g.addColorStop(0, '#F5D06F'); g.addColorStop(.5, '#B8862B'); g.addColorStop(1, '#E8B931');
  c.fillStyle = g; c.strokeStyle = OL; c.lineWidth = 10; rr(c, fx - fw/2 - 50, fy - fh/2 - 50, fw + 100, fh + 100, 12); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(90,60,10,.6)'; c.lineWidth = 6; rr(c, fx - fw/2 - 28, fy - fh/2 - 28, fw + 56, fh + 56, 8); c.stroke();
  c.fillStyle = s.inside || '#1E2A46'; c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.rect(fx - fw/2, fy - fh/2, fw, fh); c.fill(); c.stroke();
  if (!(s.img && img(c, s.img, fx, fy, fw, fh, lt, X.d))){ c.save(); c.beginPath(); c.rect(fx - fw/2, fy - fh/2, fw, fh); c.clip(); bg(c, X.t, s.innerBg || {type:'night', moon:false}); c.restore(); if (s.icon) icon(c, s.icon, fx, fy, 2, X.t, s.iconOpt || {}); }
  if (s.label){ c.fillStyle = '#E8B931'; c.strokeStyle = OL; c.lineWidth = 7; c.font = `400 50px ${FONT_T}`; const w = c.measureText(s.label).width + 60; rr(c, fx - w/2, fy + fh/2 + 70, w, 76, 10); c.fill(); c.stroke(); text(c, s.label, fx, fy + fh/2 + 110, 50, {font:FONT_T, weight:400, color:OL}); }
  if (s.mau !== false) MAU.mauBust(c, s.mauX ?? 860, s.headY ?? 1560, s.scale ?? 1.6, {...mau(lt, s, X, {expr:'wow', pose:'presentLeft'}), look:[-.6, -.7]});
}};

// 14. OUTRO — question to the audience with two answer buttons
TPL.outro = {dur:3.4, draw(c, lt, s, X){
  camera(c, X, lt, {push:.05, hits:s.hits});
  bg(c, X.t, s.bg || {type:'sunburst', a:'#A3E635', b:'#7CC22B'});
  const q = s.question || 'WHAT WOULD YOU DO?';
  const kq = pop(lt, .05, .25); c.save(); c.translate(540, 300); c.scale(kq, kq); card(c, 0, 0, 940, 300, {rot:-.02}); para(c, q.toUpperCase(), 0, 0, fitSize(c, q, 76, 1500), 840, {color:OL}); c.restore();
  MAU.mauBust(c, 540, s.headY ?? 900, s.scale ?? 2.0, mau(lt, s, X, {expr:'happy', pose:'pointCam'}));
  const opts = s.options || [['YES', '#2FB344'], ['NO', '#E03131']];
  opts.forEach(([label, col], i) => {
    const k = pop(lt, .4 + i*.2, .25); if (k <= 0) return; const x = opts.length === 1 ? 540 : 290 + i*500, y = 1600 + Math.sin(X.t*5 + i*Math.PI)*14;
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate((i ? .05 : -.05));
    c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -190, -80, 380, 180, 40); c.fill();
    c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 10; rr(c, -200, -100, 400, 180, 40); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, -176, -86, 352, 50, 24); c.fill();
    text(c, label, 0, -6, fitSize(c, label, 110, 340, FONT_T, 400), {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14});
    c.restore();
  });
  if (s.cta){ text(c, s.cta, 540, 1800, 48, {color:'#FFFFFF', stroke:OL, strokeW:12, alpha:clamp((lt - .8)*3)}); }
}};


// ---------------------------------------------------------------- story scenes
// Mauricio as a small narrator badge in the corner (used by `scene`)
function narrator(c, lt, s, X){
  const x = s.narrX ?? 150, y = s.narrY ?? 1500, r = s.narrR ?? 112, k = pop(lt, 0, .2);
  c.save(); c.translate(x, y); c.scale(k, k);
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 26; c.fillStyle = '#F2EEE6'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.shadowBlur = 0;
  c.save(); c.beginPath(); c.arc(0, 0, r - 5, 0, TAU); c.clip(); c.fillStyle = s.narrBg || '#7BD3F7'; c.fillRect(-r, -r, 2*r, 2*r);
  let ne = s.narr || 'talk', since = 9; if (s.narrBeats) for (const [bt, be] of s.narrBeats) if (lt >= bt){ ne = be; since = lt - bt; }
  const bump = 1 - clamp(since/.14);
  MAU.mauBust(c, 0, -2 - bump*10, .62, {t:X.t, style:mauStyle(s.style), expr:ne, talk:X.talk(lt), blink:X.blink(lt), pose:'idle', tilt:Math.sin(X.t*2.3)*.06, shake:['shock', 'scream'].includes(ne) ? .6 : 0});
  c.restore();
  c.lineWidth = 10; c.strokeStyle = OL; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
  c.lineWidth = 4; c.strokeStyle = '#A3E635'; c.beginPath(); c.arc(0, 0, r - 9, 0, TAU); c.stroke();
  c.fillStyle = OL; rr(c, -70, r - 22, 140, 38, 19); c.fill(); text(c, 'MAURICIO', 0, r - 3, 22, {color:'#A3E635'});
  c.restore();
}
function prop(c, p, lt, X){
  const k = p.at != null ? pop(lt, p.at, .25) : 1; if (k <= 0) return;
  let x = p.x ?? 540, y = p.y ?? 900;
  if (p.to){ const t0 = p.moveAt ?? p.at ?? 0, m = (p.ease === 'in' ? FX.easeIn : ease)(prog(lt, t0, t0 + (p.moveDur ?? 1))); x = lerp(x, p.to[0], m); y = lerp(y, p.to[1], m); }
  c.save(); c.translate(x, y + (p.bob ? Math.sin(X.t*3 + x)*p.bob : 0));
  c.rotate((p.rot || 0) + (p.wobble ? Math.sin(X.t*9)*p.wobble : 0)); const sc = k*(p.s || 1); c.scale(p.flip ? -sc : sc, sc);
  if (p.glow) glow(c, 0, 0, 300, p.glow);
  if (p.circle){ c.fillStyle = p.circle === true ? '#FFFFFF' : p.circle; c.strokeStyle = OL; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.fill(); c.stroke(); }
  if (p.write) writeOn(c, p, lt, X);
  else if (p.text){ // text prop: size, font:'title', color, shadow (offset colour under it), maxW (shrink to fit), ls (letter spacing)
    const font = p.font === 'title' ? FONT_T : FONT, weight = p.font === 'title' ? 400 : 900;
    const size = p.maxW ? fitSize(c, p.text, p.size || 90, p.maxW, font, weight) : (p.size || 90);
    text(c, p.text, 0, 0, size, {font, weight, color:p.color || '#FFFFFF', stroke:OL, strokeW:size*(p.strokeK ?? .18), shadow:p.shadow, ls:p.ls}); }
  else icon(c, p.icon, 0, 0, 1, X.t, p.opt || {});
  c.restore();
}
// write-on text: {write:'MENE', at, dur, size, color, glow, hand:true}. Letters appear one by one, a glowing
// hand (no arm) writes them; already written letters keep glowing like hot metal.
function writeOn(c, p, lt, X){
  const str = p.write, size = p.size || 150, t0 = p.writeAt ?? p.at ?? 0, d = p.dur ?? .9;
  const k = clamp((lt - t0)/d); const n = str.length;
  c.save(); c.font = `400 ${size}px ${FONT_T}`; c.textBaseline = 'middle'; c.textAlign = 'left'; if (p.ls) c.letterSpacing = p.ls + 'px';
  const full = c.measureText(str).width; let x0 = -full/2;
  const shown = k*n, col = p.color || '#FFB347';
  let penX = x0, penY = 0;
  for (let i = 0; i < n; i++){
    const ch = str[i], w = c.measureText(ch).width; const kk = clamp(shown - i);
    if (kk > 0){
      const fresh = 1 - clamp((lt - t0 - (i + 1)*d/n)/1.2);
      c.save(); c.translate(x0 + w/2, 0); c.rotate(((i*37) % 7 - 3)*.012);
      c.beginPath(); c.rect(-w/2 - 10, -size, (w + 20)*kk, size*2); c.clip();
      glow(c, 0, 0, size*.9, `rgba(255,170,60,${.28 + .3*fresh + .08*Math.sin(X.t*9 + i)})`);
      c.lineJoin = 'round'; c.lineWidth = size*.2; c.strokeStyle = 'rgba(60,20,0,.85)'; c.strokeText(ch, -w/2, 0);
      c.fillStyle = col; c.fillText(ch, -w/2, 0);
      c.fillStyle = `rgba(255,250,220,${.5*fresh + .2})`; c.fillText(ch, -w/2 + size*.02, -size*.03);
      c.restore();
      if (kk < 1){ penX = x0 + w*kk; penY = -size*.25 + Math.sin(kk*TAU*2)*size*.18; }
      else { penX = x0 + w; penY = size*.1; }
    }
    x0 += w;
  }
  c.restore();
  if (p.hand !== false && lt > t0 - .4 && lt < t0 + d + (p.handStay ?? .6)){
    const hk = Math.min(easeOut(prog(lt, t0 - .4, t0)), 1 - easeOut(prog(lt, t0 + d + (p.handStay ?? .6) - .35, t0 + d + (p.handStay ?? .6))));
    FX.icon(c, 'ghosthand', penX + 20, penY - 10 + (1 - hk)*-120, (p.handScale ?? 1.25)*(.85 + .15*hk), X.t, {alpha:hk, writing:k > 0 && k < 1});
  }
}
function actor(c, ch, lt, X, i, shot = {}){
  const k = ch.at != null ? pop(lt, ch.at, .25) : 1; if (k <= 0) return;
  const isMau = ch.who === 'mauricio';
  let expr = ch.expr || (isMau ? 'talk' : 'neutral'), armL = ch.armL || 'down', armR = ch.armR || 'down';
  if (ch.beats){
    let e = expr, l = armL, r = armR; const B = ch.beats.map(b => { e = b[1] || e; l = b[2] || l; r = b[3] || r; return [b[0], e, l, r]; });
    const b = beatAt(B, lt, .15); expr = b.cur[1];
    if (isMau){ armL = b.cur[2]; armR = b.cur[3]; }
    else { armL = CAST.mixArm(b.prev[2], b.cur[2], b.k); armR = CAST.mixArm(b.prev[3], b.cur[3], b.k); }
  }
  let x = ch.x ?? 540, y = ch.y ?? 1700;
  if (ch.to){ const t0 = ch.moveAt ?? 0, m = ease(prog(lt, t0, t0 + (ch.moveDur ?? 1))); x = lerp(x, ch.to[0], m); y = lerp(y, ch.to[1], m); }
  const sc = ch.s ?? 1.2;
  const talk = ch.shout ? .45 + .55*Math.abs(Math.sin(X.t*12 + i*2)) : (ch.talk ? X.talk(lt) : 0);
  const blink = ((X.t + i*1.3) % 3.7) > 3.58;
  const shake = ch.shake ? Math.sin(X.t*70 + i)*ch.shake : 0;
  c.save(); if (ch.dim) c.filter = 'brightness(.45) saturate(.5)';
  c.translate(x + shake, y); c.scale(k, k); c.translate(-x - shake, -y);
  const tall = isMau && mauStyle(ch.style, shot.style) === 'tall';
  if (isMau) mauBody(c, tall ? 'tall' : 'classic', x + shake, y, sc, {t:X.t, expr, talk, blink, armL, armR, flip:ch.flip, tilt:(ch.tilt || 0) + Math.sin(X.t*2.2)*.04, hop:ch.hop, noShadow:ch.noShadow, pointer:ch.pointer, book:ch.book, look:ch.look, walk:ch.to && lt > (ch.moveAt ?? 0) && lt < (ch.moveAt ?? 0) + (ch.moveDur ?? 1) ? X.t*11 : 0});
  else { const moving = ch.to && lt > (ch.moveAt ?? 0) && lt < (ch.moveAt ?? 0) + (ch.moveDur ?? 1);
    const sway = ch.sway ? Math.sin(X.t*(ch.swaySpeed || 2.4) + i*1.7)*ch.sway : 0;
    CAST.toon(c, ch.who, x + shake, y, sc, {expr, talk, blink, armL, armR, flip:ch.flip, tilt:(ch.tilt || 0) + Math.sin(X.t*2 + i)*.02 + sway, sweat:ch.sweat ? X.t : 0, medal:ch.medal, noShadow:ch.noShadow, look:ch.look,
      headY:(ch.shout ? -talk*6 : 0) + (ch.bob ? -Math.abs(Math.sin(X.t*(ch.bobSpeed || 5) + i))*ch.bob : 0), hold:ch.hold, holdL:ch.holdL, holdS:ch.holdS, holdRot:ch.holdRot, armsFront:ch.armsFront, knock:ch.knock ? X.t : 0, walk:moving || ch.walking ? X.t*11 : 0, lean:ch.lean, t:X.t}); }
  c.restore();
  if (ch.badge){ const kb = pop(lt, ch.badge.at ?? .5, .22); if (kb > 0){ c.save(); c.translate(x, y - (tall ? 840 : 700)*sc + Math.sin(X.t*4 + i)*8); c.scale(kb*sc*.55, kb*sc*.55); icon(c, ch.badge.icon, 0, 0, 1, X.t, ch.badge.opt || {}); c.restore(); } }
  if (ch.label){ const kl = clamp((lt - (ch.labelAt ?? .3))*4); if (kl > 0){ c.save(); c.globalAlpha = kl; c.font = `900 40px ${FONT}`; const w = c.measureText(ch.label).width + 36; c.fillStyle = OL; rr(c, x - w/2, y + 24, w, 56, 28); c.fill(); text(c, ch.label, x, y + 52, 40, {color:'#FFFFFF'}); c.restore(); } }
}

// 15. SCENE — free layout for story moments: background, guest characters (CAST), props, words, stamp, name banner,
//     with Mauricio narrating from a corner badge.
//   cast:  [{who:'captain', x, y (feet), s, expr, armL, armR, beats:[[t, expr, armL, armR]], shout, talk, dim, at, to, badge:{icon, at}, label}]
//   props: [{icon:'sub', x, y, s, at, to:[x,y], moveAt, moveDur, rot, wobble, bob, glow, circle, back, text}]
TPL.scene = {dur:3, draw(c, lt, s, X){
  c.save();
  camera(c, X, lt, {push:s.push ?? .06, hits:s.hits, shake:s.shake});
  bg(c, X.t, s.bg || {type:'sub'});
  const props = s.props || [];
  props.filter(p => p.back).forEach(p => prop(c, p, lt, X));
  (s.cast || []).forEach((ch, i) => actor(c, ch, lt, X, i, s));
  props.filter(p => !p.back).forEach(p => prop(c, p, lt, X));
  if (s.tint){ c.fillStyle = s.tint; c.fillRect(-400, -400, W + 800, H + 800); }
  (s.fg || []).forEach(p => prop(c, p, lt, X));
  if (s.flash){ const f = kick(lt, s.flash, .35); if (f > 0){ c.fillStyle = `rgba(255,236,200,${f*.7})`; c.fillRect(-400, -400, W + 800, H + 800); } }
  // name banner, big word and stamp: on screen (they stay put while the camera moves) when the shot has
  // camera keys or hud:true; otherwise inside the scene, as before
  const hud = s.hud ?? !!s.cam;
  if (hud) c.restore();
  if (s.name) banner(c, s.name, 540, s.nameY ?? 300, prog(lt, s.nameAt ?? .15, (s.nameAt ?? .15) + .3), {size:s.nameSize || 104, from:-1, edge:s.nameEdge || '#E03131'});
  if (s.word) bigWord(c, s.word, W/2, s.wordY ?? 300, pop(lt, s.wordAt ?? .1, .22), {t:X.t, color:s.wordColor, wobble:s.wobble});
  if (s.stamp) stamp(c, s.stamp, s.stampX ?? 540, s.stampY ?? 820, prog(lt, s.stampAt ?? .4, (s.stampAt ?? .4) + .2), {size:s.stampSize || 170, color:s.stampColor || '#E03131'});
  if (!hud) c.restore();
  if (s.narrator !== false) narrator(c, lt, s, X);
}};

window.TPL = TPL;
window.TPLX = {mau, camera, wrap, para, sticker, img, cloud, prop, actor, mauBody, mauStyle};
})();
