'use strict';
// =====================================================================
//  BLUE EYES — cast and props for this story.
//    BE.irisCol(k)   iris palette: k = 0 bright sky blue ... 1 deep brown
//    BE.bigEye       the hero eye for extreme close-ups: almond lids, lashes, a detailed
//                    iris (collarette, fibres, crypts, limbal ring), pupil, reflections,
//                    an optional sky with drifting clouds inside the iris, glow, blink.
//    BE.eyeOver      coloured irises for any CAST.ball guest (species.over) and the baby
//    BE.baby         the swaddled baby girl (pink star blanket, hair curl, huge eyes)
//    species         toddler (the same girl at one), dad, mom, cave people, scientists
//    BE.TONES/BE.SKIN realistic skin tones: every guest keeps one fixed tone in every shot
//                    (Mauricio keeps his own white head from mauricio.js)
//    Mauricio gear   head mirror, stethoscope, lab coat (bust), red phone, fur headband
//    props           crib, mobile, balloons, cake, photo frame, eye cross-section, iris
//                    slice, melanin granules, melanocyte, light beams, DNA with a switch,
//                    scanner, family tree, mini heads, camera flash.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst, sparkles} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const BE = window.BE = window.BE || {};
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };
const mix = (a, b, k) => { const ch = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; const A = ch(a), B = ch(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
BE.mix = mix;

// ================================================================= IRIS COLOURS
BE.irisCol = k => ({b:mix('#38A8FF', '#7A4720', k), l:mix('#D4F3FF', '#C98F52', k), d:mix('#0B4FA8', '#341B08', k), ring:mix('#9FE3FF', '#E0A866', k)});
const BLUE = 0, BROWN = 1;
BE.BLUE = BLUE; BE.BROWN = BROWN;

// a small iris for character faces (r ~ 12..18)
BE.iris = function(c, x, y, r, k, o = {}){
  const C = BE.irisCol(k);
  if (o.glow){ c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, r*3.2, `rgba(120,210,255,${.55*o.glow})`); c.restore(); }
  const g = c.createRadialGradient(x, y, r*.15, x, y, r); g.addColorStop(0, C.l); g.addColorStop(.5, C.b); g.addColorStop(1, C.d);
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = Math.max(1, r*.07);
  for (let i = 0; i < 12; i++){ const a = i*TAU/12 + .2; c.beginPath(); c.moveTo(x + Math.cos(a)*r*.46, y + Math.sin(a)*r*.46); c.lineTo(x + Math.cos(a + .1)*r*.88, y + Math.sin(a + .1)*r*.88); c.stroke(); }
  c.lineWidth = Math.max(1.5, r*.12); c.strokeStyle = C.d; c.beginPath(); c.arc(x, y, r*.94, 0, TAU); c.stroke();
  c.fillStyle = OL; c.beginPath(); c.arc(x, y, r*(o.pupil || .42), 0, TAU); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x + r*.34, y - r*.36, r*.27, 0, TAU); c.fill(); c.beginPath(); c.arc(x - r*.32, y + r*.3, r*.11, 0, TAU); c.fill();
};
// coloured irises over the rig's eyes (head space, radius-100 head). p = the ball's/head's params
BE.eyeOver = function(cc, p, k, glowA = 0){
  if (p.blink) return;
  const E = MAU.EXPR[p.expr || 'neutral'] || MAU.EXPR.neutral, ty = E.eyes, look = p.look || E.look || [0, 0];
  if (!['n', 'w', 'odd'].includes(ty)) return;
  for (const sx of [-1, 1]){
    let r = ty === 'w' ? 17 : 15; if (ty === 'odd') r = sx < 0 ? 17 : 11;
    BE.iris(cc, sx*36 + look[0]*8, -8 + look[1]*8 + 1, r, k, {glow:glowA});
  }
};

// ================================================================= THE HERO EYE (extreme close-ups)
// (x, y) = iris centre, r = iris radius. o: k (0 blue .. 1 brown), look [x,y], lid 0..1 (closed), pupil (0..1 size),
//   sky 0..1 (clouds drifting inside the iris), glow 0..1, lashes (default true), mel 0..1 (extra brown flecks),
//   C {b,l,d,ring} to override the iris colours (e.g. green, for the thumbnail), glowCol 'r,g,b', lidCol (skin of the lid)
BE.bigEye = function(c, x, y, r, t, o = {}){
  const k = o.k ?? 0, C = o.C || BE.irisCol(k), look = o.look || [0, 0];
  const ew = r*2.75, eh = r*1.55, lid = clamp(o.lid || 0);
  c.save(); c.translate(x, y);
  const almond = () => { c.beginPath(); c.moveTo(-ew/2, eh*.05); c.bezierCurveTo(-ew*.3, -eh*.78, ew*.32, -eh*.78, ew/2, -eh*.02); c.bezierCurveTo(ew*.3, eh*.62, -ew*.3, eh*.62, -ew/2, eh*.05); c.closePath(); };
  if (o.glow){ c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, r*3.4, `rgba(${o.glowCol || '110,200,255'},${.6*o.glow})`); glow(c, 0, 0, r*1.9, `rgba(200,240,255,${.5*o.glow})`); c.restore(); }
  // sclera
  almond(); c.fillStyle = grad(c, 0, -eh*.6, 0, eh*.5, [[0, '#E3E9F2'], [.35, '#FFFFFF'], [1, '#F4F6FA']]); c.fill();
  c.save(); almond(); c.clip();
  const ix = look[0]*r*.5, iy = look[1]*r*.32;
  // iris body
  const g = c.createRadialGradient(ix, iy, r*.1, ix, iy, r); g.addColorStop(0, C.l); g.addColorStop(.42, C.ring); g.addColorStop(.62, C.b); g.addColorStop(1, C.d);
  c.beginPath(); c.arc(ix, iy, r, 0, TAU); c.fillStyle = g; c.fill();
  c.save(); c.beginPath(); c.arc(ix, iy, r, 0, TAU); c.clip();
  // sky reflected inside the iris ("two tiny pieces of sky")
  if (o.sky){ c.globalAlpha = o.sky; c.fillStyle = grad(c, 0, iy - r, 0, iy + r, [[0, '#5FB8FF'], [1, '#C9EEFF']]); c.fillRect(ix - r, iy - r, 2*r, 2*r);
    for (let i = 0; i < 4; i++){ const cx = ix - r*1.4 + (((t*.18 + i*.31) % 1.2))*r*2.6, cy = iy - r*.55 + i*r*.36; SET_cloud(c, cx, cy, r*.0042*(1 + (i % 2)*.4)); }
    const bu = (t*.35) % 1; NP.bird(c, ix - r + bu*2*r, iy - r*.2 + Math.sin(bu*9)*r*.08, r*.0028, t, '#2B3A55');
    c.globalAlpha = 1; }
  // radial fibres
  for (let i = 0; i < 46; i++){ const a = i*TAU/46 + Math.sin(i*7.3)*.05, r0 = r*(.36 + (i % 3)*.04), r1 = r*(.86 + (i % 4)*.03);
    c.strokeStyle = i % 2 ? `rgba(255,255,255,${.28 + (o.sky ? -.1 : 0)})` : `rgba(0,20,60,${.2 + k*.15})`; c.lineWidth = r*(i % 2 ? .022 : .016);
    c.beginPath(); c.moveTo(ix + Math.cos(a)*r0, iy + Math.sin(a)*r0); c.quadraticCurveTo(ix + Math.cos(a + .07)*r*.62, iy + Math.sin(a + .07)*r*.62, ix + Math.cos(a + .02)*r1, iy + Math.sin(a + .02)*r1); c.stroke(); }
  // collarette (wavy ring)
  c.beginPath(); for (let i = 0; i <= 60; i++){ const a = i*TAU/60, rr = r*(.52 + .035*Math.sin(a*9)); const px = ix + Math.cos(a)*rr, py = iy + Math.sin(a)*rr; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.lineWidth = r*.05; c.strokeStyle = mix(C.ring, '#FFFFFF', .35); c.stroke();
  // crypts
  const R = rng(17); c.fillStyle = `rgba(0,15,45,${.18 + k*.2})`;
  for (let i = 0; i < 16; i++){ const a = R()*TAU, rr = r*(.58 + R()*.28); c.beginPath(); c.ellipse(ix + Math.cos(a)*rr, iy + Math.sin(a)*rr, r*.05, r*.022, a, 0, TAU); c.fill(); }
  // melanin flecks (brown dots, when the iris is browning)
  if (o.mel){ const M = rng(4); c.fillStyle = `rgba(120,70,25,${.85*o.mel})`; for (let i = 0; i < 70; i++){ const a = M()*TAU, rr = r*(.4 + M()*.55); c.beginPath(); c.arc(ix + Math.cos(a)*rr, iy + Math.sin(a)*rr, r*(.02 + M()*.03), 0, TAU); c.fill(); } }
  c.restore();
  // limbal ring + pupil
  c.lineWidth = r*.1; c.strokeStyle = mix(C.d, '#000000', .25); c.beginPath(); c.arc(ix, iy, r*.95, 0, TAU); c.stroke();
  const pr = r*lerp(.28, .5, o.pupil ?? .45);
  c.fillStyle = '#0B0B12'; c.beginPath(); c.arc(ix, iy, pr, 0, TAU); c.fill();
  // reflections
  c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.ellipse(ix + r*.38, iy - r*.42, r*.2, r*.15, -.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.roundRect(ix + r*.12, iy - r*.62, r*.12, r*.16, r*.03); c.fill();
  c.beginPath(); c.arc(ix - r*.4, iy + r*.36, r*.07, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(ix - r*.1, iy + r*.5, r*.55, r*.16, 0, 0, TAU); c.fill();
  // lid shadow
  c.fillStyle = grad(c, 0, -eh*.7, 0, -eh*.2, [[0, 'rgba(60,70,100,.35)'], [1, 'rgba(60,70,100,0)']]); c.fillRect(-ew, -eh, ew*2, eh);
  // closing lid
  if (lid > 0){ const ly = lerp(-eh*.8, eh*.55, lid); c.fillStyle = o.lidCol || MAU.skinTone(BE.SKIN.girl).skin; c.beginPath(); c.moveTo(-ew, -eh*2); c.lineTo(ew, -eh*2); c.lineTo(ew, ly - eh*.1); c.quadraticCurveTo(0, ly + eh*.25, -ew, ly - eh*.1); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-ew/2, ly - eh*.05); c.quadraticCurveTo(0, ly + eh*.22, ew/2, ly - eh*.05); c.lineWidth = r*.09; c.strokeStyle = OL; c.stroke(); }
  c.restore();
  // outline: upper lid thick, lower thin
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-ew/2, eh*.05); c.bezierCurveTo(-ew*.3, -eh*.78, ew*.32, -eh*.78, ew/2, -eh*.02); c.lineWidth = r*.12; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(ew/2, -eh*.02); c.bezierCurveTo(ew*.3, eh*.62, -ew*.3, eh*.62, -ew/2, eh*.05); c.lineWidth = r*.06; c.stroke();
  // lashes along the upper lid (follow the lid when it closes)
  if (o.lashes !== false){
    const ly = lid > 0 ? lerp(-eh*.8, eh*.55, lid) : null;
    for (let i = 0; i < 7; i++){ const u = .2 + i*.1, bx = lerp(-ew/2, ew/2, u), by = ly != null ? lerp(-eh*.05, -eh*.05, u) + (ly + eh*.22*Math.sin(u*Math.PI) - eh*.05) : -eh*.62*Math.sin(u*Math.PI)*1.0 - eh*.02;
      const a = -Math.PI/2 + (u - .5)*1.6, L = r*(.32 + .1*Math.sin(u*Math.PI));
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + Math.cos(a)*L*.5 + r*.06, by + Math.sin(a)*L*.6, bx + Math.cos(a - .3)*L, by + Math.sin(a - .3)*L); c.lineWidth = r*.06; c.strokeStyle = OL; c.stroke(); }
  }
  c.restore();
};
function SET_cloud(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s*100, s*100); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); for (const [dx, dy, rr] of [[0, 0, 60], [64, -30, 74], [146, -6, 62], [80, 20, 64], [-50, 18, 44]]){ c.moveTo(dx + rr, dy); c.arc(dx, dy, rr, 0, TAU); } c.fill(); c.restore(); }

// ================================================================= SKIN TONES (user's request: realistic, varied faces)
// light -> dark brown. Each character has ONE tone, used in every shot (heads, hands, arms, neck).
BE.TONES = ['#F6D7C3', '#EBC1A0', '#D9A27A', '#B97A57', '#8D5A3B', '#5E3A26'];
BE.SKIN = {
  girl:'#EEC8AA',          // the baby / the same girl at one (between mom and dad)
  dad:'#E3B48F', mom:'#F6D7C3', nurse:'#8D5A3B', sci1:'#D9A27A', sci2:'#5E3A26',
  cave1:'#8D5A3B', cave2:'#B97A57', cave3:'#A06A48', cave4:'#6E4630', caveKid:'#9A6444', caveMom:'#B07450',
  caveBaby:'#B98060',      // the first blue-eyed baby (caveMom's daughter)
  swapBaby:'#B97A57',      // the "other" baby in dad's nightmare
  poster:'#D9A27A',        // the baby on the maternity-room poster
};
// a skin-coloured backdrop for extreme close-ups of a face (soft light from the top left, a little shade at the edges)
BE.skinFill = function(c, hex){ const T = MAU.skinTone(hex || BE.SKIN.girl), g = c.createRadialGradient(W*.4, H*.38, 80, W*.5, H*.5, H*.75);
  g.addColorStop(0, mix(T.skin, '#FFFFFF', .12)); g.addColorStop(.55, T.skin); g.addColorStop(1, T.shade); c.fillStyle = g; c.fillRect(0, 0, W, H); };
BE.toneOf = i => BE.TONES[((i % BE.TONES.length) + BE.TONES.length) % BE.TONES.length];

// ================================================================= THE BABY (swaddled). (x, y) = bottom of the bundle. s = 1 -> ~520 px tall
// o: expr, eye k, glow, look, blink, talk, cry, rot, kick (wiggle)
BE.baby = function(c, x, y, s, t, o = {}){
  const wig = Math.sin(t*3.1)*(o.wiggle ?? .03);
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate((o.rot || 0) + wig);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const blanket = o.blanket || '#FFB3C7', bd = shade(blanket, .82);
  // bundle
  c.beginPath(); c.moveTo(-120, -250); c.bezierCurveTo(-170, -140, -150, -30, -70, 0); c.quadraticCurveTo(0, 18, 70, 0); c.bezierCurveTo(150, -30, 170, -140, 120, -250); c.closePath(); fillOL(c, blanket, 8);
  c.save(); c.clip(); c.fillStyle = bd; c.beginPath(); c.moveTo(60, -260); c.bezierCurveTo(150, -150, 140, -40, 40, 10); c.lineTo(200, 10); c.lineTo(200, -260); c.closePath(); c.fill();
  c.fillStyle = '#FFFFFF'; for (const [sx, sy] of [[-80, -170], [-30, -90], [50, -150], [-90, -60], [80, -70], [10, -30]]){ c.save(); c.globalAlpha = .85; MAU.star(c, sx, sy, 14, 6, 5); c.fill(); c.restore(); }
  c.restore();
  // fold across the chest + tiny fists peeking out
  c.beginPath(); c.moveTo(-138, -200); c.quadraticCurveTo(0, -150, 132, -236); c.quadraticCurveTo(80, -180, 40, -160); c.quadraticCurveTo(-60, -140, -138, -200); c.closePath(); fillOL(c, shade(blanket, 1.08), 6);
  const fk = Math.sin(t*5)*4;
  const tone = MAU.skinTone(o.skin || BE.SKIN.girl);
  dot(c, -46, -196 + fk, 22, tone.skin, 6); dot(c, 46, -200 - fk, 22, tone.skin, 6);
  // head
  c.save(); c.translate(0, -330); c.scale(.92, .92); c.rotate(Math.sin(t*1.7)*.04);
  const ex = o.expr || 'neutral';
  MAU.mauHead(c, {t, expr:ex, talk:o.talk || 0, blink:o.blink, look:o.look, skin:tone, ears:true,
    hair:(cc) => { // a single soft curl on top
      cc.beginPath(); cc.moveTo(-14, -96); cc.bezierCurveTo(-30, -140, 30, -150, 26, -118); cc.bezierCurveTo(22, -100, 0, -104, 4, -118); cc.lineWidth = 9; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 4; cc.strokeStyle = o.hairCol || '#C98A3A'; cc.stroke(); },
    over:(cc) => { BE.eyeOver(cc, {expr:ex, blink:o.blink, look:o.look}, o.k ?? 0, o.glow || 0);
      if (MAU.EXPR[ex] && !['n', 'w', 'odd'].includes(MAU.EXPR[ex].eyes)) return;
      CAST.lashes(cc, ex, o.blink); }});
  c.restore();
  c.restore();
};

// ================================================================= SPECIES (CAST.ball guests with coloured eyes). Pass p.eyeK (0 blue..1 brown) and p.eyeGlow.
const sp = (base, k0, tone) => Object.assign({}, base, {skinTone:tone, over:(cc, t, p) => { BE.eyeOver(cc, p, p.eyeK ?? k0, p.eyeGlow || 0); if (p.extra) p.extra(cc, t); }});
BE.SP = {
  toddler: sp({kid:true, outfit:'tshirt', top:'#FF8FB1', pants:'#845EF7', hair:'ponytail', hairCol:'#B9763A', ribbon:'#FFD43B', lashes:true, print:'star', print2:'#FFFFFF'}, BROWN, BE.SKIN.girl),
  dad:     sp({outfit:'tshirt', top:'#3A86FF', pants:'#2B3A55', hair:'side', hairCol:'#8A5A2E', mustache:false}, BLUE, BE.SKIN.dad),
  mom:     sp({outfit:'tshirt', top:'#E64980', pants:'#5C3D2E', hair:'long', hairCol:'#C98A3A', lashes:true, print:'stripe', print2:'#FFD43B'}, BLUE, BE.SKIN.mom),
  nurse:   sp(Object.assign({}, CAST.GUESTS.nurse), BROWN, BE.SKIN.nurse),
  sci1:    sp(Object.assign({}, CAST.GUESTS.scientist), BLUE, BE.SKIN.sci1),
  sci2:    sp(Object.assign({}, CAST.GUESTS.doctor), BROWN, BE.SKIN.sci2),
  cave1:   sp({outfit:'kurta', top:'#A86B3C', trim:'#6E4321', pants:'#8C5A3C', sandals:true, hair:'curly', hairCol:'#2B1D14', beard:true}, BROWN, BE.SKIN.cave1),
  cave2:   sp({outfit:'kameez', top:'#C08552', trim:'#7A4A22', trim2:'#F2E2C4', pants:'#A0703C', sandals:true, hair:'long', hairCol:'#3A2414', lashes:true}, BROWN, BE.SKIN.cave2),
  cave3:   sp({outfit:'kurta', top:'#8C5A3C', trim:'#5A3820', pants:'#7A4A2A', sandals:true, hair:'tufts', hairCol:'#4A3426'}, BROWN, BE.SKIN.cave3),
  cave4:   sp({outfit:'kameez', top:'#B5835A', trim:'#6E4321', trim2:'#E8D3A8', pants:'#8C5A3C', sandals:true, hair:'bun', hairCol:'#2A1A12', ribbon:'#D9A441', lashes:true}, BROWN, BE.SKIN.cave4),
  caveKid: sp({kid:true, outfit:'kurta', top:'#C9A06B', trim:'#7A4A22', pants:'#A0703C', sandals:true, hair:'curly', hairCol:'#2B1D14'}, BROWN, BE.SKIN.caveKid),
  caveMom: sp({outfit:'kameez', top:'#D29A62', trim:'#7A4A22', trim2:'#F2E2C4', pants:'#A0703C', sandals:true, hair:'braid', hairCol:'#3A2414', ribbon:'#E8590C', lashes:true}, BROWN, BE.SKIN.caveMom),
};

// ================================================================= MAURICIO'S GEAR (head space unless noted)
BE.headMirror = (cc, t) => {
  cc.beginPath(); cc.moveTo(-102, -44); cc.quadraticCurveTo(0, -78, 102, -44); cc.lineWidth = 18; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 10; cc.strokeStyle = '#4C6EF5'; cc.stroke();
  cc.save(); cc.translate(-40, -78); cc.rotate(-.15); cc.beginPath(); cc.arc(0, 0, 34, 0, TAU); fillOL(cc, '#DEE2E6', 6);
  cc.beginPath(); cc.arc(0, 0, 22, 0, TAU); cc.fillStyle = grad(cc, -20, -20, 20, 20, [[0, '#FFFFFF'], [1, '#ADB5BD']]); cc.fill(); dot(cc, 0, 0, 5, OL, 0);
  cc.fillStyle = 'rgba(255,255,255,.9)'; cc.beginPath(); cc.ellipse(-10, -10, 8, 4, -.7, 0, TAU); cc.fill(); cc.restore();
};
BE.steth = (cc, t) => {
  for (const sx of [-1, 1]){ cc.beginPath(); cc.moveTo(sx*96, -6); cc.quadraticCurveTo(sx*76, 96, sx*22, 150); cc.lineWidth = 12; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 6; cc.strokeStyle = '#5C677D'; cc.stroke(); dot(cc, sx*98, -8, 10, '#ADB5BD', 4); }
};
BE.doctorHead = (cc, t) => { BE.steth(cc, t); BE.headMirror(cc, t); };
// fur headband for the trip back in time
BE.furBand = (cc, t) => {
  cc.beginPath(); cc.moveTo(-104, -40); cc.quadraticCurveTo(0, -84, 104, -40); cc.lineTo(100, -10); cc.quadraticCurveTo(0, -56, -100, -10); cc.closePath(); fillOL(cc, '#E8B04B', 6);
  cc.fillStyle = '#6E4321'; for (const [sx, sy] of [[-70, -40], [-30, -56], [16, -58], [60, -46], [86, -30]]){ cc.beginPath(); cc.ellipse(sx, sy, 9, 6, .4, 0, TAU); cc.fill(); }
  cc.save(); cc.translate(70, -66); cc.rotate(.5 + Math.sin(t*3)*.08); cc.beginPath(); cc.moveTo(0, 0); cc.quadraticCurveTo(20, -60, 6, -110); cc.quadraticCurveTo(-10, -60, 0, 0); fillOL(cc, '#F2E2C4', 5); cc.restore();
};
// lab coat over the bust (local bust space; drawn after the head, under the front hands)
BE.coatB = (c) => {
  c.lineJoin = 'round'; c.strokeStyle = OL;
  for (const sx of [-1, 1]){
    c.beginPath(); c.moveTo(sx*58, 116); c.bezierCurveTo(sx*120, 132, sx*176, 152, sx*200, 212); c.bezierCurveTo(sx*222, 264, sx*228, 400, sx*236, 980);
    c.lineTo(sx*92, 980); c.lineTo(sx*70, 420); c.lineTo(sx*112, 300); c.lineTo(sx*62, 210); c.closePath(); c.fillStyle = '#F8F9FA'; c.fill(); c.lineWidth = 8; c.stroke();
    c.fillStyle = '#DEE2E6'; c.beginPath(); c.moveTo(sx*200, 230); c.bezierCurveTo(sx*218, 300, sx*222, 500, sx*230, 980); c.lineTo(sx*236, 980); c.bezierCurveTo(sx*228, 400, sx*222, 264, sx*200, 212); c.closePath(); c.fill();
  }
  c.beginPath(); c.roundRect(-196, 430, 92, 80, 8); c.fillStyle = '#F1F3F5'; c.fill(); c.lineWidth = 6; c.stroke();
  line(c, [[-176, 436], [-178, 396]], 8, '#3A86FF'); line(c, [[-150, 436], [-146, 404]], 8, '#E03131');
  c.beginPath(); c.roundRect(110, 360, 104, 52, 8); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 5; c.stroke(); c.fillStyle = '#3A86FF'; c.fillRect(110, 360, 104, 14); text(c, 'DR. M', 162, 394, 26, {font:FONT_T, weight:400, color:OL});
};
// red retro phone handset at the right ear (local bust space)
BE.phoneB = (c, t, ring = 0) => {
  c.save(); c.translate(150, 20 + Math.sin(t*60)*ring*3); c.rotate(.25);
  c.beginPath(); c.moveTo(-18, -110); c.quadraticCurveTo(10, 0, -18, 110); c.lineWidth = 46; c.strokeStyle = OL; c.stroke(); c.lineWidth = 32; c.strokeStyle = '#E03131'; c.stroke();
  c.beginPath(); c.ellipse(-30, -118, 34, 24, -.3, 0, TAU); fillOL(c, '#E03131', 7); c.beginPath(); c.ellipse(-30, 118, 34, 24, .3, 0, TAU); fillOL(c, '#E03131', 7);
  c.beginPath(); c.moveTo(-10, 130); c.bezierCurveTo(30, 200, -40, 240, 10, 300); c.bezierCurveTo(50, 350, -30, 400, 20, 480); c.lineWidth = 7; c.strokeStyle = '#C92A2A'; c.stroke();
  c.restore();
};
// smartphone (guest hold, at the right hand)
BE.phoneHold = (c, {AR}) => { c.save(); c.translate(AR.hx, AR.hy - 10); c.rotate(-.2); c.beginPath(); c.roundRect(-22, -60, 44, 92, 9); fillOL(c, '#212529', 5); c.fillStyle = '#74C0FC'; c.fillRect(-15, -50, 30, 66); c.restore(); };

// ================================================================= NURSERY / PARTY PROPS
P.crib = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  const col = o.col || '#FFFFFF';
  box(c, -300, -120, 600, 60, '#FFD8E4', 7, 22);
  for (let i = 0; i <= 10; i++){ const bx = -280 + i*56; box(c, bx - 9, -330, 18, 230, col, 6, 6); }
  box(c, -320, -350, 640, 34, col, 8, 14); box(c, -320, -80, 640, 34, col, 8, 14);
  box(c, -330, -380, 40, 380, shade(col, .92), 7, 10); box(c, 290, -380, 40, 380, shade(col, .92), 7, 10);
  if (o.tag){ c.save(); c.translate(0, -300); c.rotate(Math.sin(t*1.5)*.04); line(c, [[-60, -40], [0, 0], [60, -40]], 4); c.beginPath(); c.roundRect(-90, 0, 180, 70, 12); fillOL(c, '#FFF4D6', 6); text(c, o.tag, 0, 38, 40, {font:FONT_T, weight:400, color:'#E64980'}); c.restore(); }
  c.restore();
};
P.mobile = function(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, -300], [0, 0]], 6);
  c.rotate(Math.sin(t*.8)*.1); line(c, [[-180, 0], [180, 0]], 8, '#ADB5BD'); line(c, [[-180, 0], [180, 0]], 4, '#F8F9FA');
  const items = [['star', '#FFE14D'], ['moon', '#FFD8A8'], ['heart', '#FF8FB1'], ['star', '#74C0FC']];
  items.forEach(([k, col], i) => { const ix = -180 + i*120, sw = Math.sin(t*2 + i)*12, iy = 80 + (i % 2)*50; line(c, [[ix, 0], [ix + sw*.3, iy - 30]], 3);
    c.save(); c.translate(ix + sw*.3, iy); c.rotate(Math.sin(t*1.6 + i)*.3); c.fillStyle = col; c.strokeStyle = OL; c.lineWidth = 5;
    if (k === 'star'){ MAU.star(c, 0, 0, 34, 15, 5); c.fill(); c.stroke(); } else if (k === 'heart'){ MAU.heart(c, 0, 0, 30); c.fill(); c.stroke(); }
    else { c.beginPath(); c.arc(0, 0, 32, .5, TAU - .5); c.arc(14, -6, 26, TAU - .7, .7, true); c.closePath(); c.fill(); c.stroke(); } c.restore(); });
  c.restore();
};
P.balloon = function(c, x, y, s, t, col, seed = 0){
  const bx = x + Math.sin(t*1.1 + seed)*14, by = y + Math.sin(t*1.7 + seed)*12;
  c.beginPath(); c.moveTo(bx, by + 92*s); c.bezierCurveTo(bx - 20*s, by + 200*s, bx + 24*s, by + 300*s, bx - 6*s, by + 420*s); c.lineWidth = 3; c.strokeStyle = 'rgba(40,30,30,.6)'; c.stroke();
  c.save(); c.translate(bx, by); c.scale(s, s); c.rotate(Math.sin(t*1.3 + seed)*.08);
  c.beginPath(); c.ellipse(0, 0, 70, 86, 0, 0, TAU); fillOL(c, col, 7);
  poly(c, [[-12, 84], [12, 84], [0, 100]], col, 5);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-24, -30, 14, 26, -.4, 0, TAU); c.fill(); c.restore();
};
P.bunting = function(c, x0, x1, y, sag, t, cols, letters){
  const n = letters ? letters.length : 10;
  c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1)/2, y + sag*2, x1, y); c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
  for (let i = 0; i < n; i++){ const u = (i + .5)/n, px = lerp(x0, x1, u), py = y + sag*4*u*(1 - u)*1.0 + 2, sw = Math.sin(t*2 + i)*.06;
    c.save(); c.translate(px, py); c.rotate(sw); poly(c, [[-34, 0], [34, 0], [0, 76]], cols[i % cols.length], 5);
    if (letters && letters[i] !== ' ') text(c, letters[i], 0, 26, 38, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:6}); c.restore(); }
};
P.cake = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.ellipse(0, 0, 200, 40, 0, 0, TAU); fillOL(c, '#E9ECEF', 6);
  box(c, -150, -150, 300, 150, '#FFC9DE', 7, 20);
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-150, -130); for (let i = 0; i <= 6; i++){ const xx = -150 + i*50; c.quadraticCurveTo(xx - 25, -80, xx, -120); } c.lineTo(150, -150); c.lineTo(-150, -150); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  const R = rng(3); for (let i = 0; i < 14; i++){ c.fillStyle = ['#FF6B6B', '#4DABF7', '#FFD43B', '#69DB7C'][i % 4]; c.save(); c.translate(-130 + R()*260, -60 + R()*50); c.rotate(R()*3); c.fillRect(-7, -3, 14, 6); c.restore(); }
  // the big "1" candle
  c.save(); c.translate(0, -150); box(c, -24, -150, 48, 150, '#74C0FC', 6, 10); c.fillStyle = '#FFFFFF'; for (let k = 0; k < 4; k++){ c.save(); c.beginPath(); c.rect(-24, -150, 48, 150); c.clip(); c.rotate(-.5); c.fillRect(-60, -160 + k*50, 120, 14); c.restore(); }
  text(c, '1', 0, -78, 80, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:10});
  line(c, [[0, -150], [0, -172]], 5);
  if (!o.out){ const f = 1 + Math.sin(t*20)*.12; c.save(); c.translate(0, -186); c.scale(f, 1/f); glow(c, 0, 0, 90, 'rgba(255,200,80,.55)'); c.beginPath(); c.moveTo(0, -40); c.quadraticCurveTo(26, -6, 0, 18); c.quadraticCurveTo(-26, -6, 0, -40); fillOL(c, '#FFC233', 4); c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(10, 0, 0, 10); c.quadraticCurveTo(-10, 0, 0, -18); c.fillStyle = '#FFF3BF'; c.fill(); c.restore(); }
  c.restore();
  c.restore();
};
// a framed photo; o.draw(c, t) paints the picture (centred, inside a 300x380 window)
P.photo = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -.04); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.roundRect(-176, -206, 364, 440, 12); c.fill();
  box(c, -184, -220, 368, 440, o.frame || '#C68B4E', 9, 12);
  box(c, -150, -186, 300, 372, o.bg || '#D0EBFF', 7, 4);
  c.save(); c.beginPath(); c.rect(-150, -186, 300, 372); c.clip(); if (o.draw) o.draw(c, t); c.restore();
  if (o.label) text(c, o.label, 0, 260, 44, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:9});
  c.restore();
};
// camera flash burst
P.flash = function(c, x, y, k){ if (k <= 0 || k >= 1) return; const a = Math.sin(k*Math.PI); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 420*a + 60, `rgba(255,255,240,${.9*a})`); c.restore(); burst(c, x, y, 30 + 40*a, {color:'#FFFFFF', spikes:10, seed:3}); };
P.camera = function(c, x, y, s){ c.save(); c.translate(x, y); c.scale(s, s); box(c, -80, -54, 160, 108, '#343A40', 7, 16); box(c, -40, -78, 50, 30, '#495057', 6, 6); dot(c, 6, 0, 40, '#868E96', 7); dot(c, 6, 0, 24, '#1C1C24', 5); dot(c, 14, -8, 7, '#FFFFFF', 0); box(c, 46, -44, 24, 16, '#FFE14D', 4, 3); c.restore(); };

// ================================================================= SCIENCE PROPS
// melanin granule (brown blob with a shine)
P.granule = function(c, x, y, r, t, seed = 0){
  c.save(); c.translate(x, y); c.rotate(seed + t*.6); c.beginPath(); c.ellipse(0, 0, r, r*.78, 0, 0, TAU); c.fillStyle = grad(c, -r, -r, r, r, [[0, '#A8682E'], [1, '#4A2810']]); c.fill(); c.lineWidth = Math.max(2, r*.18); c.strokeStyle = OL; c.stroke();
  c.fillStyle = 'rgba(255,230,190,.6)'; c.beginPath(); c.ellipse(-r*.3, -r*.3, r*.28, r*.16, -.6, 0, TAU); c.fill(); c.restore();
};
// melanocyte: a pigment-making cell with branching arms; o.pump 0..1 makes it squeeze
P.melanocyte = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  const pu = o.pump ? Math.sin(t*8)*.06*o.pump : 0;
  c.scale(1 + pu, 1 - pu);
  c.lineCap = 'round';
  for (let i = 0; i < 6; i++){ const a = i*TAU/6 + .3, L = 170 + (i % 2)*50, sw = Math.sin(t*1.5 + i)*.1;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a + sw)*L*.5, Math.sin(a + sw)*L*.5 + 20, Math.cos(a + sw*2)*L, Math.sin(a + sw*2)*L);
    c.lineWidth = 46; c.strokeStyle = OL; c.stroke(); c.lineWidth = 32; c.strokeStyle = '#E8C9A8'; c.stroke();
    dot(c, Math.cos(a + sw*2)*L, Math.sin(a + sw*2)*L, 24, '#E8C9A8', 7); }
  c.beginPath(); for (let i = 0; i <= 40; i++){ const a = i*TAU/40, rr = 130 + Math.sin(a*5 + t*2)*8; const px = Math.cos(a)*rr, py = Math.sin(a)*rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); fillOL(c, '#F1D7BC', 8);
  c.beginPath(); c.ellipse(0, 0, 54, 46, .3, 0, TAU); fillOL(c, '#B98CD9', 6); dot(c, -10, -8, 12, '#7E57C2', 0);
  const R = rng(9); for (let i = 0; i < 12; i++){ const a = R()*TAU, rr = 70 + R()*44; P.granule(c, Math.cos(a)*rr, Math.sin(a)*rr, 11 + R()*6, t, i); }
  // face (it's a cute worker)
  if (o.face !== false){ const bl = (t % 3.2) > 3.08; for (const sx of [-1, 1]){ if (bl) line(c, [[sx*34 - 12, -62], [sx*34 + 12, -62]], 6); else { dot(c, sx*34, -64, 14, '#FFFFFF', 5); dot(c, sx*34 + 3, -62, 6, OL, 0); } }
    c.beginPath(); c.arc(0, -36, 18, .2, Math.PI - .2); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  c.restore();
};
// a light beam from (x0,y0) to (x1,y1) with a soft glow; w = width
BE.beam = function(c, x0, y0, x1, y1, w, col, a = 1){
  c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = w*2.6; c.strokeStyle = col.replace(/[\d.]+\)$/, '.18)'); c.stroke();
  c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.lineWidth = w*.35; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); c.restore();
};
// a beam drawn along a polyline, revealed up to fraction k
BE.beamPath = function(c, pts, k, w, col, a = 1){
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++){ const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let left = L*clamp(k), out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++){ const d = seg[i - 1]; if (left >= d){ out.push(pts[i]); left -= d; } else { const u = left/d; out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); left = 0; } }
  for (let i = 1; i < out.length; i++) BE.beam(c, out[i - 1][0], out[i - 1][1], out[i][0], out[i][1], w, col, a);
  return out[out.length - 1];
};
// eye cross-section (side view, light comes from the left). (x,y) = eyeball centre, s = 1 -> eyeball r = 300
// o.k = iris colour (0 blue .. 1 brown), o.hi = 0..1 highlight on the iris, o.labels = 0..1
P.eyeSection = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  const R0 = 300;
  // optic nerve
  c.beginPath(); c.moveTo(250, -70); c.quadraticCurveTo(380, -60, 470, -40); c.lineTo(470, 60); c.quadraticCurveTo(380, 70, 250, 70); c.closePath(); fillOL(c, '#FFE066', 8);
  // muscles
  for (const sy of [-1, 1]){ c.beginPath(); c.moveTo(-60, sy*292); c.quadraticCurveTo(160, sy*340, 360, sy*250); c.lineTo(350, sy*210); c.quadraticCurveTo(160, sy*300, -40, sy*268); c.closePath(); fillOL(c, '#FF8787', 6); }
  // sclera + choroid + retina
  dot(c, 0, 0, R0, '#FFFFFF', 9);
  c.beginPath(); c.arc(0, 0, R0 - 24, -1.95, 1.95); c.lineWidth = 22; c.strokeStyle = '#E8590C'; c.stroke();
  c.beginPath(); c.arc(0, 0, R0 - 40, -1.9, 1.9); c.lineWidth = 12; c.strokeStyle = '#FFA8A8'; c.stroke();
  c.strokeStyle = 'rgba(224,49,49,.5)'; c.lineWidth = 4; for (let i = 0; i < 6; i++){ const a = -1.2 + i*.5; c.beginPath(); c.moveTo(Math.cos(a)*240, Math.sin(a)*240); c.quadraticCurveTo(Math.cos(a + .2)*180, Math.sin(a + .2)*180, Math.cos(a + .1)*120, Math.sin(a + .1)*150); c.stroke(); }
  // vitreous
  c.fillStyle = 'rgba(208,235,255,.45)'; c.beginPath(); c.arc(0, 0, R0 - 50, 0, TAU); c.fill();
  // cornea (clear dome at the front)
  c.beginPath(); c.moveTo(-250, -165); c.bezierCurveTo(-370, -100, -370, 100, -250, 165); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  c.fillStyle = 'rgba(165,216,255,.55)'; c.beginPath(); c.moveTo(-250, -165); c.bezierCurveTo(-370, -100, -370, 100, -250, 165); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-322, -60, 10, 40, .2, 0, TAU); c.fill();
  // iris (two flaps, pupil gap between) — front stroma + dark back layer
  const C = BE.irisCol(o.k ?? 0), hi = o.hi || 0;
  for (const sy of [-1, 1]){
    if (hi > 0){ c.save(); c.globalCompositeOperation = 'lighter'; glow(c, -232, sy*115, 120, `rgba(255,230,120,${.6*hi})`); c.restore(); }
    c.beginPath(); c.roundRect(-250, sy > 0 ? 50 : -180, 26, 130, 10); fillOL(c, C.b, 6);
    c.beginPath(); c.roundRect(-226, sy > 0 ? 50 : -180, 12, 130, 5); c.fillStyle = '#2B1A3A'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
  }
  // lens
  c.beginPath(); c.ellipse(-178, 0, 46, 112, 0, 0, TAU); c.fillStyle = 'rgba(255,236,190,.85)'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-192, -40, 10, 30, 0, 0, TAU); c.fill();
  // labels
  const lk = o.labels ?? 0;
  if (lk > 0){ const lab = [['CORNEA', -330, -240, -300, -130, 0], ['IRIS', -360, 250, -238, 130, .25], ['LENS', -40, 380, -170, 110, .5], ['RETINA', 150, -380, 200, -190, .7]];
    for (const [s0, lx, ly, px, py, d] of lab){ const kk = clamp((lk - d)*3); if (kk <= 0) continue; c.globalAlpha = kk; line(c, [[lx, ly + (ly < 0 ? 30 : -30)], [px, py]], 5); dot(c, px, py, 8, '#E03131', 4);
      text(c, s0, lx, ly, 52, {font:FONT_T, weight:400, color:s0 === 'IRIS' ? '#E03131' : OL, stroke:'#FFFFFF', strokeW:10, scale:lerp(.5, 1, easeBack(kk))}); c.globalAlpha = 1; } }
  c.restore();
};
// DNA double helix with one rung that is a little switch. (x,y) = centre, s = 1 -> 1100 px tall. o.flip 0..1, o.glow
P.dna = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  const N = 22, hh = 1100, ph = t*1.6 + (o.ph || 0), SW = 6; // switch rung index
  const pts = i => { const yy = -hh/2 + i*hh/(N - 1), a = ph + i*.5; return [Math.sin(a)*170, yy, Math.cos(a)]; };
  const cols = ['#FF6B6B', '#4DABF7', '#FFD43B', '#69DB7C'];
  // back strands first, then rungs, then front strands
  const strand = (off, front) => { for (let i = 0; i < N - 1; i++){ const a = pts(i), b = pts(i + 1), za = off ? -a[2] : a[2]; if ((za > 0) !== front) continue;
      const xa = off ? -a[0] : a[0], xb = off ? -b[0] : b[0]; line(c, [[xa, a[1]], [xb, b[1]]], 30, OL); line(c, [[xa, a[1]], [xb, b[1]]], 18, off ? '#845EF7' : '#3BC9DB'); } };
  strand(0, false); strand(1, false);
  for (let i = 1; i < N - 1; i++){ const [px, py] = pts(i);
    if (i === SW){ const fk = clamp(o.flip || 0);
      line(c, [[-px, py], [px, py]], 18, OL); line(c, [[-px, py], [px, py]], 8, fk > .5 ? '#74C0FC' : '#ADB5BD');
      c.save(); c.translate(0, py); const sc = 1.25 + (o.big || 0); c.scale(sc, sc);
      if (o.glow || fk > .5){ c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, 0, 260, `rgba(90,190,255,${.7*Math.max(o.glow || 0, fk > .5 ? 1 : 0)})`); c.restore(); }
      box(c, -70, -56, 140, 112, '#F8F9FA', 8, 18); box(c, -24, -40, 48, 80, '#495057', 5, 10);
      const ly = lerp(18, -18, easeBack(fk)); box(c, -20, ly - 14, 40, 28, fk > .5 ? '#4DABF7' : '#868E96', 5, 8);
      text(c, fk > .5 ? 'ON' : 'OFF', 0, 82, 38, {font:FONT_T, weight:400, color:fk > .5 ? '#1C7ED6' : '#868E96', stroke:'#FFFFFF', strokeW:8});
      c.restore(); continue; }
    const ca = cols[i % 4], cb = cols[(i + 2) % 4];
    line(c, [[-px, py], [0, py]], 18, OL); line(c, [[0, py], [px, py]], 18, OL); line(c, [[-px, py], [0, py]], 9, ca); line(c, [[0, py], [px, py]], 9, cb); }
  strand(0, true); strand(1, true);
  c.restore();
};
// barcode-gun style scanner (for "BLUE PIGMENT 0%"); (x,y) = grip
P.scanner = function(c, x, y, s, t, beam = 0){
  c.save(); c.translate(x, y); c.scale(s, s);
  if (beam > 0){ c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,60,60,${.35*beam})`; c.beginPath(); c.moveTo(-150, -150); c.lineTo(-560, -330 + Math.sin(t*9)*40); c.lineTo(-560, -60 + Math.sin(t*9)*40); c.closePath(); c.fill(); c.restore(); }
  poly(c, [[-40, -40], [30, -40], [50, 130], [0, 140]], '#FFD43B', 7);
  c.beginPath(); c.roundRect(-160, -180, 220, 140, 30); fillOL(c, '#FFD43B', 8); c.beginPath(); c.roundRect(-150, -170, 40, 120, 10); fillOL(c, '#E03131', 5);
  box(c, -90, -160, 120, 70, '#1C2B3A', 5, 8); text(c, beam > 0 ? 'SCAN' : '...', -30, -124, 30, {font:FONT_T, weight:400, color:'#69DB7C'});
  c.restore();
};
// a readout panel "BLUE PIGMENT  0%"
P.readout = function(c, x, y, k, t, v){
  if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(-.03); const sc = easeBack(clamp(k)); c.scale(sc, sc);
  box(c, -330, -150, 660, 300, '#1C2B3A', 10, 30); box(c, -300, -120, 600, 240, '#0B1620', 0, 20);
  text(c, 'BLUE PIGMENT', 0, -60, 64, {font:FONT_T, weight:400, color:'#74C0FC'});
  text(c, `${Math.round(v)}%`, 0, 50, 140, {font:FONT_T, weight:400, color:'#FF6B6B', stroke:OL, strokeW:8});
  c.restore();
};
// a small round face for crowds and the family tree: (x,y) head centre, s = 1 -> radius 100
// o: hair style name (CAST.HAIR), hairCol, k (eye colour), expr, glow, lashes
BE.miniHead = function(c, x, y, s, t, o = {}){
  const S0 = {hair:o.hair || 'side', hairCol:o.hairCol || '#6B3A1E', ribbon:o.ribbon || '#FF6B9A', capCol:'#E03131', scarf:'#4C9F70'};
  const Hh = (CAST.HAIR[S0.hair] || CAST.HAIR.side)(S0);
  const ex = o.expr || 'neutral';
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.tilt || Math.sin(t*2 + x*.01)*.05);
  MAU.mauHead(c, {t, expr:ex, blink:o.blink, look:o.look, skin:o.skin || BE.SKIN.girl, ears:true, hairBack:Hh.back, hair:(cc, tt) => { if (Hh.front) Hh.front(cc, tt); },
    over:(cc) => { if (o.lashes) CAST.lashes(cc, ex, o.blink); BE.eyeOver(cc, {expr:ex, blink:o.blink, look:o.look}, o.k ?? 0, o.glow || 0); if (o.over) o.over(cc, t); }});
  c.restore();
};
BE.HAIRS = [['side', '#8A5A2E', 0], ['long', '#E0B060', 1], ['curly', '#6B3A1E', 0], ['bob', '#C98A3A', 1], ['ponytail', '#F2C66D', 1], ['tufts', '#B9B4AA', 0], ['kid', '#3A2414', 0], ['bun', '#8A4B22', 1], ['braid', '#D9A441', 1], ['cap', '#5A3A22', 0]];
// face i always gets the same hair and the same skin tone (tones cycle at a different rate from the hair)
BE.face = function(c, x, y, s, t, i, o = {}){ const [h, col, l] = BE.HAIRS[i % BE.HAIRS.length]; BE.miniHead(c, x, y, s, t, Object.assign({hair:h, hairCol:col, lashes:!!l, expr:['neutral', 'wow', 'talk'][i % 3], skin:BE.toneOf(i*5 + (i >> 2))}, o)); };
// party hat (head space)
BE.partyHat = (cc, t) => { cc.save(); cc.translate(30, -96); cc.rotate(.25); poly(cc, [[-50, 0], [50, 0], [0, -130]], '#4DABF7', 6); cc.fillStyle = '#FFD43B'; for (const [dx, dy] of [[-16, -30], [14, -64], [-4, -96]]){ cc.beginPath(); cc.arc(dx, dy, 9, 0, TAU); cc.fill(); } dot(cc, 0, -134, 18, '#FF6B6B', 5); cc.restore(); };
// diving mask (head space)
BE.mask = (cc, t) => { cc.beginPath(); cc.moveTo(-100, -20); cc.quadraticCurveTo(0, -40, 100, -20); cc.lineWidth = 14; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 7; cc.strokeStyle = '#212529'; cc.stroke(); cc.beginPath(); cc.roundRect(-82, -50, 164, 84, 30); cc.fillStyle = 'rgba(165,216,255,.35)'; cc.fill(); cc.lineWidth = 12; cc.strokeStyle = '#FFD43B'; cc.stroke(); cc.lineWidth = 4; cc.strokeStyle = OL; cc.stroke(); cc.fillStyle = 'rgba(255,255,255,.7)'; cc.beginPath(); cc.ellipse(-50, -30, 16, 7, -.4, 0, TAU); cc.fill(); };
// mammoth (distant herd)
P.mammoth = function(c, x, y, s, t, seed = 0){
  c.save(); c.translate(x, y); c.scale(s, s); const st = Math.sin(t*3 + seed)*10;
  for (const lx of [-90, -40, 50, 100]) box(c, lx - 22 + (lx % 2 ? st : -st)*.4, -60, 44, 90, '#7A4A2A', 6, 12);
  c.beginPath(); c.ellipse(0, -130, 170, 110, 0, 0, TAU); fillOL(c, '#8C5A3C', 7);
  c.beginPath(); c.arc(140, -170, 80, 0, TAU); fillOL(c, '#8C5A3C', 7);
  c.beginPath(); c.moveTo(200, -150); c.quadraticCurveTo(260, -40 + st, 210, 20); c.lineWidth = 30; c.strokeStyle = OL; c.stroke(); c.lineWidth = 18; c.strokeStyle = '#8C5A3C'; c.stroke();
  c.beginPath(); c.moveTo(170, -120); c.quadraticCurveTo(300, -100, 280, -210); c.lineWidth = 18; c.strokeStyle = OL; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#FFF4E0'; c.stroke();
  dot(c, 160, -190, 9, OL, 0);
  c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 5; for (let i = 0; i < 8; i++){ c.beginPath(); c.moveTo(-120 + i*30, -200); c.lineTo(-130 + i*30, -150); c.stroke(); }
  c.restore();
};
P.fire = function(c, x, y, s, t){
  c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 0, -60, 420, 'rgba(255,150,40,.45)'); c.restore();
  for (const [a, l] of [[-.5, 130], [.4, 140], [.1, 120], [-.2, 150]]){ c.save(); c.rotate(a); box(c, -90, -12, 180, 26, '#7A4A2A', 6, 12); c.restore(); }
  for (let k = 0; k < 3; k++){ const f = 1 + Math.sin(t*14 + k)*.1, hh = [190, 140, 90][k], col = ['#FF6B1A', '#FFB020', '#FFF0A0'][k];
    c.save(); c.scale(f, 1/f); c.beginPath(); c.moveTo(-90 + k*28, 0); c.quadraticCurveTo(-100 + k*30, -hh*.6, Math.sin(t*6 + k)*20, -hh); c.quadraticCurveTo(100 - k*30, -hh*.6, 90 - k*28, 0); c.closePath(); c.fillStyle = col; c.fill(); if (k === 0){ c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); } c.restore(); }
  const R = rng(5); for (let i = 0; i < 10; i++){ const u = (t*.7 + R()) % 1; c.fillStyle = `rgba(255,${180 + R()*60},60,${1 - u})`; c.beginPath(); c.arc(Math.sin(u*8 + i)*60, -100 - u*420, 6*(1 - u) + 2, 0, TAU); c.fill(); }
  c.restore();
};
})();
