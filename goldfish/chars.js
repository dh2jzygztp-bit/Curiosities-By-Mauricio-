'use strict';
// =====================================================================
//  GOLDFISH — cast and props for this story.
//    P.fish      the goldfish (side view): any size, many expressions, a white
//                heart-shaped spot on its side (the "same little spot"), bib,
//                lashes (the egg-laying female), dark silhouette mode
//    P.bowl      the fishbowl (tiny fish inside, murky water, squeeze)
//    GF.rod      Mauricio's fishing rod, held with mauFull's `hold`
//    GF.bucket / GF.mask / GF.beanie   hats drawn on Mauricio's head (p.over)
//    guests      the girl, two city workers, the city official, the pet-store clerk,
//                two joggers (CAST.ball, Comandante white round heads)
//    props       football, eggs, water plant, bug, sunfish, park sign, phone post,
//                O2 meter, "hic!" bubble, tape measure, aquarium, ladle, ripples, splash
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const GF = window.GF = window.GF || {};
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };

// ---------------------------------------------------------------- THE GOLDFISH
// (x, y) = body centre, facing right. s = 1 -> body ~340 px long (tail adds ~150).
// o: expr happy|wow|chomp|evil|tipsy|sad|scared|love|wink|smug|calm, t, wag (tail speed), flip, rot,
//    spot (default true), bib, lashes, blush, dark (silhouette with a glowing eye), look [x,y], chomp (0..1 open), col
const FISH = {body:'#FF8A1F', light:'#FFC56B', dark:'#E8590C', fin:'#FFA94D', finD:'#F76707'};
P.fish = function(c, x, y, s, t, o = {}){
  const ex = o.expr || 'happy', wag = Math.sin(t*(o.wag || 7))*(o.wagAmt ?? .22), dark = !!o.dark;
  const col = dark ? {body:'#241710', light:'#2E1E14', dark:'#160E09', fin:'#2A1B12', finD:'#120B07'} : (o.col || FISH);
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s);
  if (o.squash) c.scale(1 + o.squash*.12, 1 - o.squash*.12);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const ga = dark ? (o.alpha ?? .85) : 1; c.globalAlpha *= ga;
  // tail (two flowing lobes) — hinged at the tail base
  c.save(); c.translate(-150, 0); c.rotate(wag);
  for (const sy of [-1, 1]){
    const fl = Math.sin(t*(o.wag || 7)*1.3 + sy)*10;
    c.beginPath(); c.moveTo(0, sy*8); c.bezierCurveTo(-60, sy*30, -110, sy*(60 + fl), -170, sy*(120 + fl));
    c.bezierCurveTo(-150, sy*(80 + fl), -165, sy*(40 + fl*.5), -150, sy*6); c.lineTo(-20, sy*2); c.closePath();
    c.fillStyle = col.fin; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    if (!dark){ c.strokeStyle = col.finD; c.lineWidth = 4; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(-20 - k*8, sy*6); c.quadraticCurveTo(-80 - k*14, sy*(30 + k*16), -130 - k*8, sy*(60 + k*22 + fl)); c.stroke(); } }
  }
  c.restore();
  // back pectoral + dorsal fin
  const fl2 = Math.sin(t*9)*.25;
  c.save(); c.translate(20, 70); c.rotate(.5 + fl2); c.beginPath(); c.ellipse(-30, 18, 46, 20, .3, 0, TAU); fillOL(c, shade(col.fin, .85), 6); c.restore();
  c.beginPath(); c.moveTo(50, -104); c.bezierCurveTo(20, -170 - fl2*30, -60, -175, -110, -120); c.quadraticCurveTo(-60, -112, 50, -104); c.closePath(); fillOL(c, col.fin, 7);
  if (!dark){ c.strokeStyle = col.finD; c.lineWidth = 4; for (const k of [-60, -20, 15]){ c.beginPath(); c.moveTo(k, -108); c.lineTo(k - 14, -150 - (k > 0 ? -10 : 0)); c.stroke(); } }
  // little belly fins
  c.beginPath(); c.moveTo(-40, 100); c.quadraticCurveTo(-60, 150 + fl2*20, -100, 140); c.quadraticCurveTo(-80, 112, -70, 96); c.closePath(); fillOL(c, col.fin, 6);
  // body
  const body = () => { c.beginPath(); c.moveTo(172, 18); c.bezierCurveTo(168, -88, 50, -124, -36, -112); c.bezierCurveTo(-120, -100, -168, -46, -152, 0);
    c.bezierCurveTo(-168, 44, -120, 98, -36, 106); c.bezierCurveTo(56, 118, 166, 96, 172, 18); c.closePath(); };
  body(); c.fillStyle = dark ? col.body : grad(c, 0, -120, 0, 110, [[0, col.dark], [.35, col.body], [.75, col.light], [1, '#FFE3A8']]); c.fill();
  if (!dark){
    c.save(); body(); c.clip();
    // scales
    c.strokeStyle = 'rgba(255,236,190,.55)'; c.lineWidth = 4;
    for (let r = -2; r <= 2; r++) for (let k = -3; k <= 2; k++){ const sx = k*44 + (r % 2 ? 22 : 0), sy = r*40; c.beginPath(); c.arc(sx, sy, 24, -.9, .9); c.stroke(); }
    // cel shade on the back + rim light on the belly
    c.fillStyle = 'rgba(190,60,0,.22)'; c.beginPath(); c.ellipse(-10, -120, 220, 70, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(40, -70, 90, 18, -.15, 0, TAU); c.fill();
    c.restore();
  }
  body(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  // gill line
  c.strokeStyle = dark ? 'rgba(0,0,0,.4)' : col.dark; c.lineWidth = 6; c.beginPath(); c.moveTo(78, -66); c.quadraticCurveTo(54, 6, 80, 74); c.stroke();
  // the white heart spot (her goldfish's mark)
  if (o.spot !== false && !dark){ c.save(); c.translate(-38, 6); c.rotate(-.12); c.scale(o.spotS || 1, o.spotS || 1); c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, 0, 0, 26); c.fill(); c.stroke(); c.restore(); }
  if (o.bib){ c.beginPath(); c.moveTo(150, 40); c.lineTo(178, 116); c.lineTo(108, 128); c.closePath(); fillOL(c, '#FFFFFF', 5); c.save(); c.beginPath(); c.moveTo(150, 40); c.lineTo(178, 116); c.lineTo(108, 128); c.closePath(); c.clip(); c.fillStyle = '#E03131'; for (let i = 0; i < 4; i++) c.fillRect(110 + i*20, 40, 10, 100); c.restore(); }
  // cheeks
  if (!dark && (o.blush || ex === 'tipsy' || ex === 'love')){ c.fillStyle = ex === 'tipsy' ? 'rgba(255,70,90,.7)' : 'rgba(255,110,120,.55)'; c.beginPath(); c.ellipse(118, 30, 26, 15, 0, 0, TAU); c.fill(); }
  // eye
  const eyX = 104, eyY = -30, big = ex === 'wow' || ex === 'scared' ? 1.18 : 1;
  const R = 36*big;
  if (dark){ glow(c, eyX, eyY, 70, 'rgba(255,214,60,.55)'); dot(c, eyX, eyY, 22, '#FFD43B', 0); dot(c, eyX + 4, eyY, 8, '#1A0F08', 0); }
  else {
    dot(c, eyX, eyY, R, '#FFFFFF', 7);
    const lk = o.look || [0, 0], wob = ex === 'tipsy' ? [Math.sin(t*3)*.5, Math.cos(t*2.4)*.4] : [0, 0];
    const pr = ex === 'scared' ? 10 : ex === 'wow' ? 15 : 20, px = eyX + 8 + (lk[0] + wob[0])*12, py = eyY + 2 + (lk[1] + wob[1])*12;
    if (ex === 'love'){ c.fillStyle = '#E03131'; MAU.heart(c, px, py, 18); c.fill(); }
    else if (ex === 'wink' || (o.blink && ex !== 'evil')){ line(c, [[eyX - 22, eyY + 4], [eyX, eyY - 6], [eyX + 22, eyY + 4]], 7); }
    else { dot(c, px, py, pr, '#1A0F08', 0); dot(c, px + pr*.35, py - pr*.4, pr*.32, '#FFFFFF', 0); }
    // lids
    if (ex === 'evil' || ex === 'smug'){ c.save(); c.beginPath(); c.arc(eyX, eyY, R - 3, 0, TAU); c.clip(); c.fillStyle = col.dark; c.beginPath(); c.moveTo(eyX - 50, eyY - 50); c.lineTo(eyX + 50, eyY - 50); c.lineTo(eyX + 50, eyY - (ex === 'evil' ? 2 : 8)); c.lineTo(eyX - 50, eyY - (ex === 'evil' ? 22 : 8)); c.closePath(); c.fill(); c.restore();
      line(c, [[eyX - 40, eyY - (ex === 'evil' ? 24 : 8)], [eyX + 40, eyY - (ex === 'evil' ? 0 : 8)]], 7); }
    if (ex === 'tipsy' || ex === 'calm'){ c.save(); c.beginPath(); c.arc(eyX, eyY, R - 3, 0, TAU); c.clip(); c.fillStyle = col.dark; c.fillRect(eyX - 50, eyY - 50, 100, 46 + (ex === 'tipsy' ? Math.sin(t*2)*4 : 0)); c.restore(); line(c, [[eyX - 36, eyY - 4], [eyX + 36, eyY - 4]], 6); }
    if (ex === 'sad'){ line(c, [[eyX - 30, eyY - 50], [eyX + 22, eyY - 62]], 7); }
    if (ex === 'wow' || ex === 'scared'){ line(c, [[eyX - 26, eyY - R - 18], [eyX + 26, eyY - R - 24]], 7); }
    if (ex === 'evil' || ex === 'chomp') line(c, [[eyX - 34, eyY - R - 6], [eyX + 30, eyY - R + 12]], 8);
    if (o.lashes){ for (const a of [-2.3, -1.9, -1.5]){ line(c, [[eyX + Math.cos(a)*R, eyY + Math.sin(a)*R], [eyX + Math.cos(a)*(R + 18), eyY + Math.sin(a)*(R + 18)]], 6); } }
  }
  // mouth at the nose
  const mx = 168, my = 22;
  if (ex === 'chomp' || o.chomp != null){
    const op = o.chomp != null ? o.chomp : Math.abs(Math.sin(t*14));
    c.save(); c.translate(mx - 6, my); c.beginPath(); c.moveTo(0, 0); c.lineTo(40, -50*op - 6); c.quadraticCurveTo(10, 0, 40, 50*op + 6); c.closePath();
    c.fillStyle = '#7A1E1E'; c.fill(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
    if (op > .25 && (ex === 'chomp' || ex === 'evil')){ c.fillStyle = '#FFFFFF'; for (const sy of [-1, 1]) for (let k = 0; k < 2; k++){ c.beginPath(); const bx = 14 + k*14, by = sy*(op*36 + 4)*(bx/40); c.moveTo(bx, by); c.lineTo(bx + 6, by - sy*12); c.lineTo(bx + 12, by); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); } }
    c.restore();
  } else if (ex === 'wow' || ex === 'scared'){ c.beginPath(); c.ellipse(mx - 2, my + 6, 12, ex === 'wow' ? 18 : 10, 0, 0, TAU); fillOL(c, '#7A1E1E', 6); }
  else if (ex === 'sad'){ c.beginPath(); c.arc(mx - 16, my + 30, 18, -2.4, -.7); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
  else if (ex === 'evil' || ex === 'smug'){ c.beginPath(); c.moveTo(mx - 50, my + 4); c.quadraticCurveTo(mx - 20, my + 34, mx + 4, my - 4); c.lineTo(mx - 6, my + 8); c.quadraticCurveTo(mx - 24, my + 18, mx - 50, my + 4); c.closePath(); fillOL(c, '#FFFFFF', 6); }
  else if (ex === 'tipsy'){ c.beginPath(); c.moveTo(mx - 40, my + 10); c.bezierCurveTo(mx - 30, my + 24, mx - 20, my, mx - 8, my + 16); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); }
  else { c.beginPath(); c.arc(mx - 28, my - 6, 26, .5, 1.6); c.lineWidth = 7; c.strokeStyle = OL; c.stroke(); dot(c, mx - 2, my + 4, 8, '#C2410C', 5); }
  // front pectoral fin (flaps)
  c.save(); c.translate(48, 52); c.rotate(.6 + Math.sin(t*10 + 1)*.35); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-40, 50, -80, 34); c.quadraticCurveTo(-60, 8, 0, 0); c.closePath(); fillOL(c, col.fin, 6); c.restore();
  c.restore();
};
// a far, tiny goldfish (cheap, for swarms)
P.minifish = function(c, x, y, s, t, o = {}){
  const wag = Math.sin(t*10 + (o.ph || 0))*.35;
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s); c.lineJoin = 'round';
  const col = o.col || (o.dark ? '#3A2416' : '#FF8A1F');
  c.save(); c.translate(-40, 0); c.rotate(wag); poly(c, [[0, 0], [-50, -34], [-40, 0], [-50, 34]], o.dark ? '#2A1A10' : '#FFA94D', 6); c.restore();
  c.beginPath(); c.ellipse(0, 0, 54, 34, 0, 0, TAU); fillOL(c, col, 6);
  if (o.dark){ dot(c, 28, -8, 9, '#FFD43B', 0); } else { dot(c, 28, -8, 11, '#FFFFFF', 4); dot(c, 31, -7, 6, '#1A0F08', 0); if (o.evil) line(c, [[16, -22], [40, -14]], 5); }
  if (o.chomp != null){ const op = o.chomp; c.beginPath(); c.moveTo(42, 6); c.lineTo(58, 6 - 14*op); c.lineTo(58, 6 + 14*op); c.closePath(); fillOL(c, '#7A1E1E', 4); }
  c.restore();
};

// ---------------------------------------------------------------- the fishbowl
// (x, y) = centre of the glass ball, radius 120*s.  o: fish (tiny goldfish inside), murk 0..1, squeeze 0..1, flakes, t, tilt, water 0..1
P.bowl = function(c, x, y, s, t, o = {}){
  const r = 120, sq = 1 - (o.squeeze || 0)*.38, mk = o.murk || 0;
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s*sq, s);
  // stand shadow
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, r - 4, r*.8, 16, 0, 0, TAU); c.fill();
  // glass body: open top at y = -r*.72
  const glass = () => { c.beginPath(); c.moveTo(-r*.5, -r*.86); c.bezierCurveTo(-r*1.38, -r*.6, -r*1.3, r*.98, 0, r); c.bezierCurveTo(r*1.3, r*.98, r*1.38, -r*.6, r*.5, -r*.86); c.closePath(); };
  glass(); c.fillStyle = 'rgba(214,240,255,.35)'; c.fill();
  c.save(); glass(); c.clip();
  const wl = -r*.55 + (1 - (o.water ?? 1))*r*1.2 + Math.sin(t*2.2)*3;
  const wc = mk > 0 ? `rgb(${Math.round(lerp(120, 120, mk))},${Math.round(lerp(200, 140, mk))},${Math.round(lerp(240, 80, mk))})` : '#8FD3F4';
  c.fillStyle = wc; c.globalAlpha = .82; c.fillRect(-r*2, wl, r*4, r*3); c.globalAlpha = 1;
  // gravel + a little plant + castle-ish rock
  const R = rng(5); for (let i = 0; i < 26; i++) dot(c, -r + R()*r*2, r*.82 + R()*30, 9 + R()*6, ['#F783AC', '#74C0FC', '#FFE066', '#B2F2BB'][i % 4], 3);
  c.strokeStyle = '#2F9E44'; c.lineWidth = 10; c.lineCap = 'round'; for (const k of [-1, 0, 1]){ c.beginPath(); c.moveTo(-60 + k*16, r*.8); c.quadraticCurveTo(-70 + k*16 + Math.sin(t*2 + k)*14, r*.4, -60 + k*20, r*.05 + k*8); c.stroke(); }
  if (o.fish !== false){ const fx = Math.sin(t*1.6)*48*sq, fy = 20 + Math.sin(t*2.3)*14; P.fish(c, fx, fy, .2/sq*(o.fishS || 1), t, {expr:o.fishExpr || 'happy', flip:Math.cos(t*1.6) < 0, wag:12}); }
  // floating flakes
  (o.flakes || []).forEach(([fx, fy]) => { c.save(); c.translate(fx, fy); c.rotate(t*2 + fx); box(c, -9, -6, 18, 12, '#F08C00', 3, 2); c.restore(); });
  // murk particles
  if (mk > 0){ const RR = rng(9); c.fillStyle = `rgba(90,70,30,${.5*mk})`; for (let i = 0; i < 30; i++){ c.beginPath(); c.arc(-r + RR()*r*2, wl + RR()*r*1.6 + Math.sin(t + i)*6, 4 + RR()*6, 0, TAU); c.fill(); } }
  // water surface line
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); for (let xx = -r*1.4; xx <= r*1.4; xx += 10){ const yy = wl + Math.sin(xx*.05 + t*4)*3; xx === -r*1.4 ? c.moveTo(xx, yy) : c.lineTo(xx, yy); } c.stroke();
  c.restore();
  glass(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  // rim
  c.beginPath(); c.ellipse(0, -r*.86, r*.5, r*.12, 0, 0, TAU); c.fillStyle = 'rgba(214,240,255,.6)'; c.fill(); c.lineWidth = 7; c.stroke();
  // highlight
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 12; c.beginPath(); c.arc(0, r*.1, r*.92, -2.7, -2.1); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(0, r*.1, r*.92, -1.95, -1.8); c.stroke();
  c.restore();
};

// ---------------------------------------------------------------- Mauricio's gear (drawn on his head: radius-100 head coordinates)
GF.bucket = (cc, t) => {
  cc.beginPath(); cc.moveTo(-82, -62); cc.bezierCurveTo(-92, -160, 92, -160, 82, -62); cc.closePath(); fillOL(cc, '#C9B27C', 6);
  cc.fillStyle = '#7A5C2E'; cc.beginPath(); cc.moveTo(-84, -72); cc.quadraticCurveTo(0, -92, 84, -72); cc.lineTo(83, -60); cc.quadraticCurveTo(0, -80, -83, -60); cc.closePath(); cc.fill(); cc.lineWidth = 4; cc.strokeStyle = OL; cc.stroke();
  cc.beginPath(); cc.moveTo(-132, -40); cc.quadraticCurveTo(0, -96, 132, -40); cc.quadraticCurveTo(140, -24, 124, -22); cc.quadraticCurveTo(0, -70, -124, -22); cc.quadraticCurveTo(-140, -24, -132, -40); cc.closePath(); fillOL(cc, '#D8C391', 6);
  cc.strokeStyle = 'rgba(120,90,40,.5)'; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(-120, -32); cc.quadraticCurveTo(0, -82, 120, -32); cc.stroke();
  // a red-and-white bobber pinned to the band
  dot(cc, 50, -84, 13, '#FFFFFF', 4); cc.save(); cc.beginPath(); cc.arc(50, -84, 13, Math.PI, 0); cc.closePath(); cc.fillStyle = '#E03131'; cc.fill(); cc.lineWidth = 4; cc.strokeStyle = OL; cc.stroke(); cc.restore();
};
GF.mask = (cc, t) => {
  // strap, glass, frame, snorkel
  line(cc, [[-100, -24], [-70, -30]], 18, OL); line(cc, [[-100, -24], [-70, -30]], 10, '#1C7ED6');
  line(cc, [[100, -24], [70, -30]], 18, OL); line(cc, [[100, -24], [70, -30]], 10, '#1C7ED6');
  cc.beginPath(); cc.roundRect(-84, -54, 168, 84, 34); cc.fillStyle = 'rgba(170,225,255,.28)'; cc.fill(); cc.lineWidth = 14; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 8; cc.strokeStyle = '#FF6B6B'; cc.stroke();
  line(cc, [[-52, -36], [-30, -44]], 6, 'rgba(255,255,255,.85)');
  line(cc, [[96, 10], [112, -40], [112, -150]], 22, OL); line(cc, [[96, 10], [112, -40], [112, -150]], 13, '#FFD43B');
  cc.beginPath(); cc.roundRect(100, -176, 24, 34, 6); fillOL(cc, '#FF922B', 5);
};
GF.beanie = (cc, t) => {
  cc.beginPath(); cc.moveTo(-96, -40); cc.bezierCurveTo(-104, -170, 104, -170, 96, -40); cc.closePath(); fillOL(cc, '#E03131', 6);
  cc.strokeStyle = '#B02525'; cc.lineWidth = 5; for (let i = -3; i <= 3; i++){ cc.beginPath(); cc.moveTo(i*24, -54); cc.lineTo(i*20, -128 + Math.abs(i)*8); cc.stroke(); }
  cc.beginPath(); cc.roundRect(-104, -62, 208, 34, 14); fillOL(cc, '#F8F9FA', 6);
  const R = rng(3); for (let i = 0; i < 9; i++) dot(cc, (R() - .5)*26, -160 + (R() - .5)*26, 14, '#FFFFFF', 0); cc.beginPath(); cc.arc(0, -160, 26, 0, TAU); cc.lineWidth = 5; cc.strokeStyle = OL; cc.stroke();
};
GF.HAT = {over:GF.bucket};

// fishing rod held in the right hand (mauFull hold). The line runs to a point given in WORLD coordinates.
// mx, my, ms = where Mauricio is drawn (feet) and his scale, so the line can be aimed in world space.
GF.rod = (o = {}) => (c, {AL, AR}) => {
  const bend = o.bend || 0, ang = o.ang ?? -.9, L = o.len || 560;
  const hx = AR.hx, hy = AR.hy, dx = Math.cos(ang), dy = Math.sin(ang);
  const tx = hx + dx*L + bend*120, ty = hy + dy*L + bend*260;
  const cx = hx + dx*L*.55, cy = hy + dy*L*.55;
  // handle (cork) + reel
  line(c, [[hx - dx*70, hy - dy*70], [hx + dx*30, hy + dy*30]], 26, OL); line(c, [[hx - dx*70, hy - dy*70], [hx + dx*30, hy + dy*30]], 16, '#C08A5B');
  dot(c, hx + dx*48 + dy*22, hy + dy*48 - dx*22, 18, '#ADB5BD', 5); line(c, [[hx + dx*48 + dy*22, hy + dy*48 - dx*22], [hx + dx*48 + dy*36, hy + dy*48 - dx*36]], 6);
  // rod (bends toward the fish)
  c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(cx, cy, tx, ty); c.lineWidth = 15; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#2B2D42'; c.stroke();
  c.lineWidth = 4; c.strokeStyle = '#E03131'; c.beginPath(); c.moveTo(hx + dx*90, hy + dy*90); c.lineTo(hx + dx*110, hy + dy*110); c.stroke();
  // line to the water
  if (o.to){ const lx = (o.to[0] - (o.mx || 0))/(o.ms || 1), ly = (o.to[1] - (o.my || 0))/(o.ms || 1); const sag = o.taut ? 0 : 60;
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + lx)/2, Math.max(ty, ly) + sag, lx, ly); c.lineWidth = 3.5; c.strokeStyle = 'rgba(30,30,30,.85)'; c.stroke(); }
  GF.tip = [tx, ty];
};

// ---------------------------------------------------------------- props
P.football = function(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-150, 0); c.bezierCurveTo(-110, -96, 110, -96, 150, 0); c.bezierCurveTo(110, 96, -110, 96, -150, 0); c.closePath(); fillOL(c, '#8B4A24', 8);
  c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-20, -40, 90, 22, -.1, 0, TAU); c.fill(); c.fillStyle = '#F8F9FA'; c.fillRect(-118, -80, 16, 160); c.fillRect(102, -80, 16, 160); c.restore();
  line(c, [[-56, -30], [56, -30]], 10, '#F8F9FA'); for (let i = -2; i <= 2; i++) line(c, [[i*22, -44], [i*22, -16]], 8, '#F8F9FA');
  c.restore();
};
P.eggs = function(c, x, y, s, k, t, seed = 2){
  if (k <= 0) return; const R = rng(seed), n = Math.floor(70*k);
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < n; i++){ const a = R()*TAU, d = Math.sqrt(R())*120, ex = Math.cos(a)*d*1.3, ey = Math.sin(a)*d*.8, sc = clamp((k*70 - i)/4);
    c.fillStyle = 'rgba(255,248,220,.75)'; c.strokeStyle = 'rgba(80,60,30,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(ex, ey, 11*sc, 0, TAU); c.fill(); c.stroke(); dot(c, ex + 3, ey + 2, 3.5*sc, '#3B2A1A', 0); }
  c.restore();
};
P.plant = function(c, x, y, s, t, o = {}){
  const eaten = o.eaten || 0, col = o.col || '#37B24D';
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  for (let k = 0; k < (o.n || 3); k++){
    const sx = (k - 1)*36, h = 360 + k*50, sw = Math.sin(t*1.4 + k)*26;
    c.beginPath(); c.moveTo(sx, 0); c.quadraticCurveTo(sx + sw, -h*.5, sx + sw*1.4, -h*(1 - eaten*.75)); c.lineWidth = 16; c.strokeStyle = OL; c.stroke(); c.lineWidth = 9; c.strokeStyle = shade(col, .8); c.stroke();
    const leaves = 6, keep = Math.round(leaves*(1 - eaten));
    for (let i = 0; i < keep; i++){ const u = (i + 1)/(leaves + 1), lx = sx + sw*u*1.2, ly = -h*u, sd = i % 2 ? 1 : -1;
      c.save(); c.translate(lx, ly); c.rotate(sd*(.9 + Math.sin(t*2 + i)*.15)); c.beginPath(); c.ellipse(0, -36, 18, 40, 0, 0, TAU); fillOL(c, col, 5); c.restore(); }
  }
  c.restore();
};
P.bug = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) line(c, [[i*20 - 20, 0], [i*24 - 30, sx*(40 + Math.sin(t*20 + i)*6)]], 6);
  c.beginPath(); c.ellipse(0, 0, 50, 32, 0, 0, TAU); fillOL(c, '#2F9E44', 6); line(c, [[-6, -30], [-6, 30]], 4); dot(c, 46, 0, 20, '#1B5E20', 5);
  dot(c, 54, -8, 6, '#FFFFFF', 0); dot(c, 54, 8, 6, '#FFFFFF', 0);
  c.restore();
};
// bluegill parent (another fish species) — guards its nest
P.sunfish = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s);
  const wag = Math.sin(t*8)*.2;
  c.save(); c.translate(-110, 0); c.rotate(wag); poly(c, [[0, 0], [-80, -70], [-60, 0], [-80, 70]], '#5C940D', 7); c.restore();
  c.beginPath(); c.ellipse(0, 0, 130, 100, 0, 0, TAU); fillOL(c, '#74B816', 8);
  c.save(); c.beginPath(); c.ellipse(0, 0, 130, 100, 0, 0, TAU); c.clip(); c.fillStyle = 'rgba(30,80,40,.35)'; for (let i = -3; i <= 3; i++) c.fillRect(i*40 - 8, -110, 16, 220); c.fillStyle = '#FF922B'; c.beginPath(); c.ellipse(20, 70, 90, 40, 0, 0, TAU); c.fill(); c.restore();
  c.beginPath(); c.ellipse(0, 0, 130, 100, 0, 0, TAU); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  dot(c, 78, -22, 14, '#1F3B6E', 0);
  dot(c, 70, -30, 26, '#FFFFFF', 6); dot(c, 74, -26, 12, '#1A0F08', 0);
  if (o.sad){ line(c, [[48, -64], [92, -54]], 6); c.beginPath(); c.arc(100, 30, 16, -2.4, -.7); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    const ph = (t*1.5) % 1; c.fillStyle = '#74C0FC'; c.beginPath(); c.ellipse(62, -6 + ph*60, 7, 11, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke(); }
  else { c.beginPath(); c.arc(98, 16, 14, .3, 1.4); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  c.restore();
};
// park sign: "PLEASE DON'T RELEASE YOUR GOLDFISH" with a crossed goldfish
P.sign = function(c, x, y, s, t, k = 1){
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s*easeBack(clamp(k)), s*easeBack(clamp(k))); c.rotate(Math.sin(t*2)*.01);
  for (const sx of [-1, 1]) box(c, sx*220 - 16, 60, 32, 520, '#8C6239', 7, 4);
  box(c, -330, -330, 660, 460, '#2F6B4A', 10, 26); box(c, -306, -306, 612, 412, '#2F6B4A', 5, 18);
  c.strokeStyle = '#F8F9FA'; c.lineWidth = 6; c.beginPath(); c.roundRect(-306, -306, 612, 412, 18); c.stroke();
  text(c, 'PLEASE DON\'T', 0, -250, 64, {font:FONT_T, weight:400, color:'#FFFFFF'});
  text(c, 'RELEASE', 0, -180, 74, {font:FONT_T, weight:400, color:'#FFE14D'});
  P.fish(c, -10, -20, .42, t, {expr:'happy'});
  c.save(); c.translate(-10, -20); dot(c, 0, 0, 110, null, 0); c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.lineWidth = 22; c.strokeStyle = '#E03131'; c.stroke(); line(c, [[-78, -78], [78, 78]], 22, '#E03131'); c.restore();
  text(c, 'YOUR GOLDFISH', 0, 64, 62, {font:FONT_T, weight:400, color:'#FFFFFF'});
  c.restore();
};
// a social-media style post on a phone (generic "CITY" account)
P.phone = function(c, x, y, s, t, k = 1, o = {}){
  if (k <= 0) return;
  c.save(); c.translate(x, y + (1 - easeOut(k))*500); c.rotate(-.05 + (1 - k)*.3); c.scale(s, s);
  box(c, -210, -380, 420, 760, '#212529', 10, 52); box(c, -188, -340, 376, 680, '#FFFFFF', 5, 26);
  dot(c, -140, -290, 30, '#3A86FF', 5); text(c, 'CITY', -140, -290, 22, {font:FONT_T, weight:400, color:'#FFFFFF'});
  text(c, o.name || 'Your City', -96, -302, 30, {color:OL, align:'left'}); text(c, '@city · now', -96, -268, 22, {color:'#868E96', align:'left', weight:600});
  text(c, 'PLEASE don\'t', -160, -200, 34, {color:OL, align:'left'}); text(c, 'release your', -160, -160, 34, {color:OL, align:'left'}); text(c, 'goldfish!', -160, -120, 34, {color:'#E03131', align:'left'});
  box(c, -166, -80, 332, 280, '#8FB996', 5, 14); c.save(); c.beginPath(); c.roundRect(-166, -80, 332, 280, 14); c.clip(); c.fillStyle = '#5C8D63'; c.fillRect(-166, 120, 332, 80);
  P.fish(c, 10, 50, .55, t, {expr:'wow'}); c.restore();
  const lk = clamp(o.likes ?? 1); text(c, '♥ ' + Math.round(lerp(0, 24800, lk)).toLocaleString('en-US'), -160, 250, 30, {color:'#E03131', align:'left'});
  c.restore();
};
// oxygen meter (bar drains to zero)
P.o2 = function(c, x, y, s, v, t, k = 1){
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s*easeBack(clamp(k)), s*easeBack(clamp(k)));
  box(c, -120, -300, 240, 600, '#FFF4D6', 10, 30);
  text(c, 'O₂', 0, -236, 80, {font:FONT_T, weight:400, color:OL});
  box(c, -70, -170, 140, 400, '#E9ECEF', 7, 16);
  const hh = 380*clamp(v), col = v > .5 ? '#2FB344' : v > .2 ? '#FFD43B' : '#E03131';
  c.save(); c.beginPath(); c.roundRect(-60, 220 - hh, 120, hh, 10); c.fillStyle = col; c.fill(); c.restore();
  for (let i = 1; i < 4; i++) line(c, [[-70, -170 + i*100], [-40, -170 + i*100]], 5);
  if (v < .08 && Math.sin(t*14) > 0) text(c, '0%', 0, 120, 70, {font:FONT_T, weight:400, color:'#E03131', stroke:OL, strokeW:10});
  c.restore();
};
// "hic!" bubble
P.hic = function(c, x, y, k, t, s = 1){
  if (k <= 0 || k >= 1) return; const sc = easeBack(prog(k, 0, .3))*s, a = 1 - prog(k, .75, 1);
  c.save(); c.globalAlpha = a; c.translate(x, y - k*80); c.scale(sc, sc);
  c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fillStyle = 'rgba(220,245,255,.9)'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  line(c, [[-30, -30], [-14, -40]], 6, 'rgba(255,255,255,.95)');
  text(c, 'HIC!', 0, 6, 46, {font:FONT_T, weight:400, color:'#E03131'}); c.restore();
};
// yellow tape measure between two points with tick marks
P.tape = function(c, x0, y0, x1, y1, t){
  const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
  c.save(); c.translate(x0, y0); c.rotate(a); box(c, 0, -22, L, 44, '#FFD43B', 6, 4);
  for (let d = 20; d < L; d += 20) line(c, [[d, -22], [d, d % 100 < 20 ? 6 : -8]], 3, OL);
  c.restore();
  box(c, x0 - 70, y0 - 60, 120, 120, '#E03131', 8, 26); dot(c, x0 - 10, y0, 26, '#FFFFFF', 6);
};
// an aquarium for the pet store wall
P.tank = function(c, x, y, w, h, t, seed = 1, o = {}){
  box(c, x, y, w, h, o.water || '#4DABF7', 8, 10);
  c.save(); c.beginPath(); c.rect(x + 4, y + 4, w - 8, h - 8); c.clip();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, y, w, 30);
  const R = rng(seed);
  for (let i = 0; i < 9; i++) dot(c, x + R()*w, y + h - 8 + R()*12, 14, ['#FFE066', '#F783AC', '#B2F2BB'][i % 3], 3);
  P.plant(c, x + w*.82, y + h, .32, t + seed, {n:2});
  for (let i = 0; i < (o.n || 3); i++){ const sp = .5 + R()*.8, ph = R()*10, fx = x + w/2 + Math.sin(t*sp + ph)*(w*.36), fy = y + h*(.3 + R()*.4) + Math.sin(t*1.7 + ph)*12;
    P.minifish(c, fx, fy, .5, t, {flip:Math.cos(t*sp + ph) < 0, col:['#FF8A1F', '#4C6EF5', '#E64980', '#FCC419'][(i + seed) % 4], ph}); }
  for (let i = 0; i < 6; i++){ const ph = (t*.6 + R()) % 1; c.beginPath(); c.arc(x + w*.15 + R()*10, y + h - ph*h, 6 + R()*5, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.stroke(); }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(x + 20, y + 10); c.lineTo(x + 70, y + 10); c.lineTo(x + 20, y + h - 20); c.closePath(); c.fill();
  box(c, x - 10, y - 24, w + 20, 28, '#343A40', 6, 6);
  glow(c, x + w/2, y + h/2, Math.max(w, h)*.7, 'rgba(120,200,255,.18)');
};
P.ladle = function(c, x, y, s, rot = 0, soup = false){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  line(c, [[0, 0], [0, -260]], 22, OL); line(c, [[0, 0], [0, -260]], 12, '#ADB5BD');
  c.beginPath(); c.arc(0, 30, 60, 0, Math.PI); c.closePath(); fillOL(c, '#CED4DA', 7);
  if (soup){ c.beginPath(); c.ellipse(0, 30, 54, 12, 0, 0, TAU); c.fillStyle = '#7CB518'; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
  c.restore();
};
// expanding rings on the water surface (perspective-flattened)
P.ripples = function(c, x, y, s, k, n = 3, col = 'rgba(255,255,255,.85)'){
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s*.28);
  for (let i = 0; i < n; i++){ const u = clamp(k*1.4 - i*.22); if (u <= 0 || u >= 1) continue; c.globalAlpha = 1 - u; c.beginPath(); c.arc(0, 0, 40 + u*360, 0, TAU); c.lineWidth = 14 - u*8; c.strokeStyle = col; c.stroke(); }
  c.restore();
};
// rising bubbles in a column
P.bubbles = function(c, x, y, h, t, n = 6, s = 1, seed = 2){
  const R = rng(seed); c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4*s;
  for (let i = 0; i < n; i++){ const ph = (t*(.4 + R()*.4) + R()) % 1, bx = x + Math.sin(t*3 + i)*14*s + (R() - .5)*40*s, by = y - ph*h, r = (6 + R()*10)*s;
    c.globalAlpha = 1 - ph*.6; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(bx - r*.3, by - r*.3, r*.25, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
  c.restore();
};
// music notes (Mauricio whistling)
P.notes = function(c, x, y, t, n = 3){
  for (let i = 0; i < n; i++){ const ph = (t*.8 + i/n) % 1, nx = x + Math.sin(ph*6 + i)*30 + ph*60, ny = y - ph*200;
    c.save(); c.globalAlpha = 1 - ph; text(c, i % 2 ? '♫' : '♪', nx, ny, 64, {color:'#FFFFFF', stroke:OL, strokeW:10}); c.restore(); }
};

// ---------------------------------------------------------------- guests (CAST.ball, Comandante white round heads)
Object.assign(CAST.GUESTS, {
  girl:     {kid:true, outfit:'tshirt', top:'#FF6B9A', pants:'#4263EB', shoes:'#E03131', hair:'ponytail', hairCol:'#7A3E1D', ribbon:'#FFD43B', lashes:true, print:'star', print2:'#FFFFFF'},
  workerA:  {outfit:'tshirt', top:'#FF922B', pants:'#364FC7', hair:'cap', capCol:'#FFD43B', print:'stripe', print2:'#D8F35A', mustache:true},
  workerB:  {outfit:'tshirt', top:'#C0EB34', pants:'#343A40', hair:'ponytail', hairCol:'#2A1A12', ribbon:'#FF922B', lashes:true, print:'stripe', print2:'#FF922B'},
  official: {outfit:'jacket', top:'#364FC7', tie:'#E03131', pants:'#212529', hair:'bob', hairCol:'#E0B866', lashes:true},
  clerk:    {outfit:'tshirt', top:'#2FB344', pants:'#343A40', hair:'curly', hairCol:'#3A2A20', glasses:true, print:'star', print2:'#FFD43B'},
  jogA:     {outfit:'tshirt', top:'#3A86FF', pants:'#212529', hair:'side', hairCol:'#2A1E16', print:'stripe', print2:'#FFFFFF'},
  jogB:     {outfit:'tshirt', top:'#F06595', pants:'#495057', hair:'long', hairCol:'#E0B866', lashes:true},
});
// the girl holding the fishbowl in both hands (body coordinates of CAST.ball)
GF.girlBowl = (o = {}) => (c, {AL, AR}) => { const bx = (AL.hx + AR.hx)/2, by = (AL.hy + AR.hy)/2 - 40; P.bowl(c, bx + (o.dx || 0), by + (o.dy || 0), o.s || .55, o.t || 0, {fish:o.fish !== false, water:o.water ?? 1, tilt:o.tilt || 0, fishExpr:o.fishExpr}); };
// one-handed: the bowl sits on her right palm (for the throw)
GF.girlBowl1 = (o = {}) => (c, {AR}) => { c.save(); c.translate(AR.hx, AR.hy); c.rotate(o.tilt || 0); P.bowl(c, 0, -62, o.s || .5, o.t || 0, {fish:o.fish !== false, water:o.water ?? 1}); c.restore(); };
// splash: a crown of water spikes with drops flying off the tips
P.wsplash = function(c, x, y, s, k, o = {}){
  if (k <= 0 || k >= 1) return; const R = rng(o.seed || 3), col = o.col || '#D0EBFF';
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  const grow = Math.sin(Math.min(1, k*1.5)*Math.PI*.5), fall = clamp((k - .55)/.45), w = 90 + easeOut(k)*120;
  // spikes
  for (let i = 0; i < 9; i++){ const u = i/8, a = lerp(-1.05, 1.05, u) + (R() - .5)*.15, len = (160 + R()*170)*grow*(1 - fall*.8)*(1 - Math.abs(u - .5)*.6), bx = lerp(-w, w, u);
    const tx = bx + Math.sin(a)*len, ty = -Math.cos(a)*len, bw = 26 - Math.abs(u - .5)*16;
    c.beginPath(); c.moveTo(bx - bw, 4); c.quadraticCurveTo(bx - bw*.3 + Math.sin(a)*len*.5, -Math.cos(a)*len*.5, tx, ty); c.quadraticCurveTo(bx + bw*.3 + Math.sin(a)*len*.5, -Math.cos(a)*len*.5, bx + bw, 4); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    if (len > 40){ c.beginPath(); c.ellipse(tx + Math.sin(a)*24, ty - Math.cos(a)*24 + fall*120, 12, 15, a, 0, TAU); c.fill(); c.stroke(); } }
  // foam base
  c.beginPath(); c.ellipse(0, 6, w + 30, 34, 0, 0, TAU); c.fillStyle = '#F1F8FF'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  // flying droplets
  for (let i = 0; i < 12; i++){ const a = -Math.PI*(.12 + R()*.76), v = 280 + R()*380, px = Math.cos(a)*v*k*1.2, py = Math.sin(a)*v*k*1.5 + k*k*760, r = (9 + R()*12)*(1 - k*.5);
    c.beginPath(); c.ellipse(px, py, r*.8, r, 0, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
  c.restore();
};
})();
