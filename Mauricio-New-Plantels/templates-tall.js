'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — shots for the TALL Mauricio (mauricio-tall.js)
//
//    hero     Mauricio big in the middle, full body, like a thumbnail: laughing with his arms wide, a big word above.
//    walk     Mauricio walks (long legs, chunky boots, bounce) over a scrolling countryside.
//    present  Mauricio stands to one side and points at a big picture / icon / text card.
//
//  Shared parameters:
//    beats:[[time, expr, armL, armR], ...]   expression + arm presets (MAU.TALL_ARMS) that change during the shot;
//                                            the arms swing from one preset to the next with a little overshoot.
//    expr, armL, armR     where the shot starts      over:(c,t)=>{…}  a hat or glasses drawn on the head (head coordinates)
//    scale, x, y          size (1 = the same head size as the classic Mauricio) and where his FEET are
//    word / name          big word and slanted banner on top (wordAt, nameAt, wordY, nameY)
//    bg, props, fg, hits, push, shake, hop, tilt, look, mute
//
//  Other templates can use him too: `style:'tall'` on a `scene` cast member or on a `board` shot, or
//  VIDEO({style:'tall'}) to make every full-body Mauricio tall (a cast member / shot can still say style:'classic').
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, pop, kick, beatAt, text, fitSize, bg, card, icon, banner, bigWord, rr, rng} = FX;
const {camera, prop, para, img, mauBody} = TPLX;

// Mauricio's state for this frame: beat-driven expression + arm presets (mixed with overshoot), talk, blink, little head bump
function who(lt, s, X, def, aim){
  let e = s.expr || def.expr || 'talk', l = s.armL || def.armL || 'down', r = s.armR || def.armR || 'down';
  const fix = a => a === 'aim' ? aim : a;
  const B = (s.beats || [[0, e, l, r]]).map(b => { e = b[1] || e; l = b[2] || l; r = b[3] || r; return [b[0], e, fix(l), fix(r)]; });
  const b = beatAt(B, lt, .18);
  const bump = 1 - clamp(b.since/.14);
  return {t:X.t, expr:b.cur[1], armL:MAU.tallMixArm(b.prev[2], b.cur[2], b.k), armR:MAU.tallMixArm(b.prev[3], b.cur[3], b.k),
    talk:s.mute ? 0 : X.talk(lt), blink:X.blink(lt), headY:-bump*16, tilt:Math.sin(X.t*2.1)*.03 + (s.tilt || 0), look:s.look, over:s.over, hair:s.hair,
    shake:(s.tremble || 0) + (['shock', 'scream', 'rage'].includes(b.cur[1]) ? .5 : 0), hop:s.hop, flip:s.flip, noShadow:s.noShadow};
}
function topLine(c, lt, s, X){
  if (s.name) banner(c, s.name, 540, s.nameY ?? 250, prog(lt, s.nameAt ?? .15, (s.nameAt ?? .15) + .3), {size:s.nameSize || 104, from:-1, edge:s.nameEdge || '#E03131'});
  if (s.word) bigWord(c, s.word, W/2, s.wordY ?? 300, pop(lt, s.wordAt ?? .1, .22), {t:X.t, color:s.wordColor, wobble:s.wobble});
}

// 1. HERO — full-body presenter pose in the middle of the frame
TPL.hero = {dur:3, draw(c, lt, s, X){
  camera(c, X, lt, {push:s.push ?? .05, hits:s.hits, shake:s.shake});
  bg(c, X.t, s.bg || {type:'sunburst', a:'#7BD3F7', b:'#5BBDEB'});
  const props = s.props || [];
  props.filter(p => p.back).forEach(p => prop(c, p, lt, X));
  const x = s.x ?? 540, y = s.y ?? 1800, k = s.pop === false ? 1 : pop(lt, 0, .3);
  c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
  mauBody(c, 'tall', x, y, s.scale ?? 1.6, who(lt, s, X, {expr:'laugh', armL:'wide', armR:'wide'}));
  c.restore();
  props.filter(p => !p.back).forEach(p => prop(c, p, lt, X));
  (s.fg || []).forEach(p => prop(c, p, lt, X));
  topLine(c, lt, s, X);
}};

// 2. WALK — Mauricio walks over a scrolling countryside (hills, trees, grass).  He stays at x while the scenery slides past;
//    give from:[x,y] / to:[x,y] to make him cross the frame instead.
//    dir:1 right / -1 left, speed (px/s of the ground), floor (y of the horizon of the grass), ground / hills colours,
//    deco:'trees' | 'cacti' | 'none'  (use ground:'#E2B65C', hills:'#F0D18A', deco:'cacti' for a desert)
function scenery(c, t, o){
  const fl = o.floor, sx = -(o.dir)*t*o.speed, hills = o.hills || '#9AD67A', ground = o.ground || '#5DBB4A';
  const wave = (k, amp, y0, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-60, fl + 4);
    for (let x = -60; x <= W + 60; x += 20){ const u = x - sx*k; c.lineTo(x, y0 - amp*(.5 + .5*Math.sin(u*.0042)) - amp*.45*Math.sin(u*.0113 + 1.3)); }
    c.lineTo(W + 60, fl + 4); c.closePath(); c.fill(); };
  wave(.10, 170, fl - 70, hills); wave(.22, 120, fl - 10, o.hills2 || '#7CC85A');
  // trees / cacti: one every 560 px, sliding at half the speed of the ground
  const gap = 560, deco = o.deco || 'trees', off = ((sx*.55) % gap + gap) % gap;
  if (deco !== 'none') for (let i = -1; i <= Math.ceil(W/gap) + 1; i++){
    const x = i*gap + off, n = Math.floor((x - sx*.55)/gap), r = rng(n*97 + 5)(), h = 230 + r*120;
    c.save(); c.translate(x, fl + 12); c.lineWidth = 9; c.strokeStyle = OL; c.lineJoin = 'round'; c.lineCap = 'round';
    if (deco === 'cacti'){
      c.fillStyle = '#4FA55A'; c.beginPath(); c.roundRect(-24, -h*.8, 48, h*.8, 24); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-24, -h*.4); c.lineTo(-62, -h*.4); c.lineTo(-62, -h*.62); c.stroke(); c.beginPath(); c.moveTo(24, -h*.52); c.lineTo(60, -h*.52); c.lineTo(60, -h*.72); c.stroke();
    } else {
      c.fillStyle = '#8A5A2B'; c.beginPath(); c.roundRect(-20, -h*.62, 40, h*.62, 8); c.fill(); c.stroke();
      c.fillStyle = '#2FA84F'; c.beginPath(); c.arc(0, -h*.78, 100 + r*20, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-30, -h*.88, 40, 24, -.5, 0, TAU); c.fill();
    }
    c.restore();
  }
  c.fillStyle = ground; c.fillRect(-60, fl, W + 120, H - fl + 60);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-60, fl, W + 120, 14);
  // grass tufts on the ground, sliding at full speed
  const g2 = 230, off2 = ((sx) % g2 + g2) % g2;
  c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 8; c.lineCap = 'round';
  for (let i = -1; i <= Math.ceil(W/g2) + 1; i++){ const x = i*g2 + off2, n = Math.floor((x - sx)/g2), r = rng(n*53 + 9)(); const y = fl + 90 + r*(H - fl - 160);
    for (const dx of [-14, 0, 14]){ c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x + dx*1.6, y - 28 - Math.abs(dx)*.3); c.stroke(); } }
}
TPL.walk = {dur:3.4, draw(c, lt, s, X){
  camera(c, X, lt, {push:s.push ?? .04, hits:s.hits, shake:s.shake});
  bg(c, X.t, s.bg || {type:'sky'});
  const dir = s.dir ?? 1, fl = s.floor ?? 1450;
  scenery(c, X.t, {floor:fl, dir:s.from ? 0 : dir, speed:s.speed ?? 360, ground:s.ground, hills:s.hills, hills2:s.hills2, deco:s.deco});
  const props = s.props || [];
  props.filter(p => p.back).forEach(p => prop(c, p, lt, X));
  let x = s.x ?? 540, y = s.y ?? fl + 300;
  if (s.from && s.to){ const m = ease(prog(lt, s.moveAt ?? 0, (s.moveAt ?? 0) + (s.moveDur ?? X.d))); x = lerp(s.from[0], s.to[0], m); y = lerp(s.from[1], s.to[1], m); }
  const d = s.from && s.to ? Math.sign(s.to[0] - s.from[0]) || 1 : dir;
  const st = who(lt, s, X, {expr:'happy', armL:'down', armR:'down'});
  mauBody(c, 'tall', x, y, s.scale ?? 1.45, {...st, walk:s.stand ? 0 : X.t*(s.step ?? 9), lean:s.stand ? 0 : .05*d, look:s.look || [.5*d, 0]});
  props.filter(p => !p.back).forEach(p => prop(c, p, lt, X));
  (s.fg || []).forEach(p => prop(c, p, lt, X));
  topLine(c, lt, s, X);
}};

// 3. PRESENT — Mauricio on one side points at a big card: a picture (img), an icon, or text.
//    side:'left'|'right' = where HE stands; aim:[x,y] = where his finger points (default: the card);
//    img / icon (iconScale, iconOpt) / text, w, h, cardX, cardY, cardFill, cardAt.  His arms default to a point + hand on hip.
TPL.present = {dur:3.4, draw(c, lt, s, X){
  camera(c, X, lt, {push:s.push ?? .05, hits:s.hits, shake:s.shake});
  bg(c, X.t, s.bg || {type:'dots', color:'#C92A2A'});
  const left = (s.side || 'left') === 'left', dirn = left ? 1 : -1;
  const sc = s.scale ?? 1.3, mx = s.x ?? (left ? 290 : 790), y = s.y ?? 1800;
  const w = s.w ?? 620, h = s.h ?? 700, cx = s.cardX ?? (left ? 670 : 410), cy = s.cardY ?? 660;
  const props = s.props || [];
  props.filter(p => p.back).forEach(p => prop(c, p, lt, X));
  const kc = pop(lt, s.cardAt ?? .15, .3);
  if (kc > 0){
    c.save(); c.translate(cx, cy + Math.sin(X.t*2)*8); c.rotate(left ? .03 : -.03); c.scale(kc, kc);
    card(c, 0, 0, w, h, {fill:s.cardFill || '#FFFDF5'});
    c.save(); rr(c, -w/2 + 18, -h/2 + 18, w - 36, h - 36, 14); c.clip();
    if (!(s.img && img(c, s.img, 0, 0, w - 36, h - 36, lt, X.d))){
      if (s.icon) icon(c, s.icon, 0, s.text ? -70 : 0, s.iconScale ?? 2, X.t, s.iconOpt || {});
      if (s.text) para(c, s.text, 0, s.icon ? h*.27 : 0, s.icon ? 78 : 104, w - 90, {color:OL});
    }
    c.restore(); c.restore();
  }
  // his finger aims at the card
  const K = MAU.TALL, scl = sc*MAU.TALL_K, sxp = mx + dirn*K.SX*scl, syp = y + K.SY*scl;
  const ax = s.aim ? s.aim[0] : cx - dirn*w*.2, ay = s.aim ? s.aim[1] : cy + h*.3;      // default: the lower corner of the card nearest to him
  const aim = [Math.atan2(dirn*(ax - sxp), ay - syp), -.08, 'point'];
  mauBody(c, 'tall', mx, y, sc, {...who(lt, s, X, {expr:'talk', armL:'hips', armR:'aim'}, aim), flip:!left});
  props.filter(p => !p.back).forEach(p => prop(c, p, lt, X));
  (s.fg || []).forEach(p => prop(c, p, lt, X));
  topLine(c, lt, s, X);
}};
// sound cues (the player adds `word` and `hits` itself): the shot pops in, the card pops, the banner whooshes, props pop in at their `at`
const cues = (s, first) => [...first, ...(s.name ? [[s.nameAt ?? .15, 'whoosh', .6]] : []), ...(s.props || []).filter(p => p.at != null).map(p => [p.at, p.sfx || 'pop', .8])];
TPL.hero.sfx = s => cues(s, s.pop === false ? [] : [[0, 'pop', .8]]);
TPL.walk.sfx = s => cues(s, []);
TPL.present.sfx = s => cues(s, [[s.cardAt ?? .15, 'pop', .8]]);
})();
