'use strict';
// =====================================================================
//  CARACOLES — cast and props for this story.
//    P.snail      the giant African land snail (side view, facing right): any size,
//                 expressions (happy wow scared chomp evil smug sad love sleepy),
//                 eye stalks that stretch and droop, a PINK HEART on the shell
//                 (her snail's mark), bib, dark silhouette mode with glowing eyes
//    P.miniSnail  a cheap little snail for swarms
//    P.jar        the girl's glass jar (holes in the lid, a leaf, the tiny snail)
//    P.banana, P.snailEggs, P.cash, P.brain, P.rotary, P.flashBeam, P.dust
//    SN.cap       Mauricio's inspector cap (p.over); S.mFi / S.mBi dress him as the inspector
//    guests       the girl (1966), the neighbor lady (1973), two inspectors (CAST.ball)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst} = FX;
const {path, poly, box, dot, line, grad, shade, P, S} = NP;
const SN = window.SN = window.SN || {};
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };

// ---------------------------------------------------------------- THE SNAIL
// (x, y) = middle of the foot ON THE GROUND, facing right. s = 1 -> ~480 px from tail to nose, shell ~250 px tall.
// o: expr, t, flip, rot, crawl (0..1 ripple), stalk (eye-stalk length, 1 = normal), droop (0..1), look [x,y],
//    heart (true), heartS, bib, dark (silhouette), blush, chomp (0..1 mouth open), squash, col (body colour)
const SNC = {body:'#D9AE80', bodyD:'#B07F52', bodyL:'#F2D3AE', shell:'#C8702E', shellL:'#F0A85C', shellD:'#7A3A14', band:'#5A2A0E'};
P.snail = function(c, x, y, s, t, o = {}){
  const ex = o.expr || 'happy', dark = !!o.dark;
  const col = dark ? {body:'#1E1610', bodyD:'#120C08', bodyL:'#2A1F16', shell:'#2A1C12', shellL:'#3A281A', shellD:'#140C06', band:'#0E0804'} : Object.assign({}, SNC, o.col || {});
  const cr = (o.crawl ?? 1)*Math.sin(t*5)*.035;
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s);
  if (o.squash) c.scale(1 + o.squash*.14, 1 - o.squash*.14);
  c.scale(1 + cr, 1 - cr*.5);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (dark) c.globalAlpha *= o.alpha ?? .92;
  // shadow
  if (!o.noShadow && !dark){ c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 4, 250, 18, 0, 0, TAU); c.fill(); }
  // ---- the foot / body
  const body = () => { c.beginPath(); c.moveTo(-250, -4); c.quadraticCurveTo(-170, -16, -80, -58); c.lineTo(120, -66);
    c.bezierCurveTo(158, -78, 172, -150, 218, -150); c.bezierCurveTo(262, -150, 276, -86, 266, -36); c.quadraticCurveTo(262, -2, 228, 0); c.lineTo(-180, 2); c.quadraticCurveTo(-230, 2, -250, -4); c.closePath(); };
  body(); c.fillStyle = dark ? col.body : grad(c, 0, -150, 0, 4, [[0, col.bodyL], [.55, col.body], [1, col.bodyD]]); c.fill();
  if (!dark){ c.save(); body(); c.clip();
    // skin wrinkles + speckles
    const R = rng(7); c.fillStyle = 'rgba(120,70,30,.35)'; for (let i = 0; i < 34; i++){ c.beginPath(); c.ellipse(-220 + R()*470, -6 - R()*110, 5 + R()*8, 3 + R()*4, R()*3, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(120,70,30,.4)'; c.lineWidth = 4; for (let i = 0; i < 9; i++){ const xx = -190 + i*48; c.beginPath(); c.moveTo(xx, -8); c.quadraticCurveTo(xx + 10, -24, xx + 4, -40); c.stroke(); }
    // the darker skirt along the ground
    c.fillStyle = col.bodyD; c.fillRect(-260, -16, 540, 24);
    // glossy rim light
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 7; c.beginPath(); c.moveTo(150, -110); c.quadraticCurveTo(190, -142, 230, -138); c.stroke();
    c.restore(); }
  body(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  // ---- the shell (a big spiral, a little conical, tipped back)
  c.save(); c.translate(-30, -150); c.rotate(-.22); c.scale(1.12, 1);
  const R0 = 128;
  c.beginPath(); c.ellipse(0, 0, R0, R0*.96, 0, 0, TAU);
  c.fillStyle = dark ? col.shell : (() => { const g = c.createRadialGradient(-30, -40, 10, 0, 0, R0); g.addColorStop(0, col.shellL); g.addColorStop(.6, col.shell); g.addColorStop(1, col.shellD); return g; })(); c.fill();
  if (!dark){ c.save(); c.beginPath(); c.ellipse(0, 0, R0, R0*.96, 0, 0, TAU); c.clip();
    // dark zig-zag bands (the giant African land snail's flame stripes)
    c.strokeStyle = col.band; c.globalAlpha = .45; c.lineWidth = 14;
    for (let i = 0; i < 9; i++){ const a = i*TAU/9 + .3; c.beginPath(); for (let r = 20; r <= R0 + 10; r += 18){ const z = (r/18) % 2 ? .12 : -.12, px = Math.cos(a + z)*r, py = Math.sin(a + z)*r; r === 20 ? c.moveTo(px, py) : c.lineTo(px, py); } c.stroke(); }
    c.globalAlpha = 1;
    // cel shade at the bottom-right
    c.fillStyle = 'rgba(70,25,5,.25)'; c.beginPath(); c.ellipse(50, 60, 120, 80, -.5, 0, TAU); c.fill();
    c.restore(); }
  // spiral groove
  c.beginPath(); for (let th = 0; th <= 3.3*Math.PI; th += .08){ const r = 6 + th*11.6, px = Math.cos(th + 2.2)*r - 6, py = Math.sin(th + 2.2)*r*.96 - 6; th === 0 ? c.moveTo(px, py) : c.lineTo(px, py); }
  c.lineWidth = 9; c.strokeStyle = dark ? 'rgba(0,0,0,.6)' : OL; c.stroke();
  c.beginPath(); c.ellipse(0, 0, R0, R0*.96, 0, 0, TAU); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  if (!dark){ c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, R0*.82, -2.6, -1.9); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, R0*.82, -1.75, -1.55); c.stroke(); }
  // the pink heart (her snail's mark)
  if (o.heart !== false && !dark){ c.save(); c.translate(-58, 46); c.rotate(.2); const hs = 28*(o.heartS || 1); c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 6; MAU.heart(c, 0, 0, hs); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-hs*.4, -hs*.25, hs*.22, hs*.12, -.6, 0, TAU); c.fill(); c.restore(); }
  c.restore();
  // ---- bib
  if (o.bib){ c.save(); c.translate(236, -30); poly(c, [[-34, -26], [34, -26], [26, 40], [-26, 40]], '#FFFFFF', 5); c.save(); path(c, [[-34, -26], [34, -26], [26, 40], [-26, 40]]); c.clip(); c.fillStyle = '#E03131'; for (let i = 0; i < 4; i++) c.fillRect(-34 + i*20, -26, 10, 70); c.restore(); c.restore(); }
  // ---- lower tentacles (little nubs at the nose)
  const nub = (x0, y0, x1, y1) => { line(c, [[x0, y0], [x1, y1]], 22, OL); line(c, [[x0, y0], [x1, y1]], 12, col.body); };
  nub(250, -70, 292, -60 + Math.sin(t*4)*4); nub(240, -64, 280, -44 + Math.sin(t*4 + 1)*4);
  // ---- eye stalks
  const L = 150*(o.stalk ?? 1), dr = o.droop || (ex === 'sad' ? .8 : ex === 'sleepy' ? .5 : 0), wob = Math.sin(t*3)*.06;
  const stalk = (bx, by, ang, far) => {
    const a = ang + dr*1.2 + wob*(far ? -1 : 1), ex2 = bx + Math.sin(a)*L, ey2 = by - Math.cos(a)*L, cx = bx + Math.sin(a*.6)*L*.5, cy = by - Math.cos(a*.6)*L*.55;
    c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(cx, cy, ex2, ey2); c.lineWidth = 26; c.strokeStyle = OL; c.stroke(); c.lineWidth = 15; c.strokeStyle = far ? shade(col.body, .86) : col.body; c.stroke();
    return [ex2, ey2];
  };
  const eF = stalk(206, -140, .08, true), eN = stalk(236, -136, .42, false);
  // eyes at the tips
  const big = ex === 'wow' || ex === 'scared' ? 1.22 : 1, ER = 30*big;
  const eye = ([ex2, ey2], far) => {
    if (dark){ glow(c, ex2, ey2, 60, 'rgba(255,214,60,.55)'); dot(c, ex2, ey2, 18, '#FFD43B', 0); dot(c, ex2 + 3, ey2, 7, '#1A0F08', 0); return; }
    dot(c, ex2, ey2, ER, far ? '#F1F3F5' : '#FFFFFF', 7);
    const lk = o.look || [.3, 0], pr = ex === 'scared' ? 8 : ex === 'wow' ? 12 : 15, px = ex2 + lk[0]*11, py = ey2 + lk[1]*11;
    if (ex === 'love'){ c.fillStyle = '#E03131'; MAU.heart(c, px, py, 14); c.fill(); }
    else if (ex === 'sleepy' || o.blink){ line(c, [[ex2 - 18, ey2 + 2], [ex2, ey2 + 8], [ex2 + 18, ey2 + 2]], 6); }
    else { dot(c, px, py, pr, '#1A0F08', 0); dot(c, px + pr*.35, py - pr*.4, pr*.32, '#FFFFFF', 0); }
    if (ex === 'evil' || ex === 'smug'){ c.save(); c.beginPath(); c.arc(ex2, ey2, ER - 3, 0, TAU); c.clip(); c.fillStyle = col.bodyD; c.fillRect(ex2 - 40, ey2 - 40, 80, ex === 'evil' ? 34 : 38); c.restore(); line(c, [[ex2 - 30, ey2 - (ex === 'evil' ? 10 : 2)], [ex2 + 30, ey2 + (ex === 'evil' ? 4 : -2)]], 6); }
    if (ex === 'wow' || ex === 'scared'){ line(c, [[ex2 - 20, ey2 - ER - 14], [ex2 + 20, ey2 - ER - 18]], 6); }
    if (ex === 'sad'){ line(c, [[ex2 - 22, ey2 - ER - 8], [ex2 + 16, ey2 - ER - 16]], 6); }
  };
  eye(eF, true); eye(eN, false);
  // ---- mouth + cheeks
  if (!dark){
    const mx = 252, my = -58;
    if (o.blush || ex === 'love' || ex === 'happy'){ c.fillStyle = 'rgba(255,110,120,.5)'; c.beginPath(); c.ellipse(222, -92, 20, 12, 0, 0, TAU); c.fill(); }
    if (ex === 'chomp' || o.chomp != null){ const op = o.chomp != null ? o.chomp : Math.abs(Math.sin(t*14));
      c.beginPath(); c.ellipse(mx - 4, my + 8, 20, 6 + op*20, 0, 0, TAU); fillOL(c, '#7A1E1E', 6); }
    else if (ex === 'wow' || ex === 'scared'){ c.beginPath(); c.ellipse(mx - 6, my + 8, 11, ex === 'wow' ? 17 : 10, 0, 0, TAU); fillOL(c, '#7A1E1E', 6); }
    else if (ex === 'sad'){ c.beginPath(); c.arc(mx - 12, my + 22, 16, -2.5, -.6); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
    else if (ex === 'evil' || ex === 'smug'){ c.beginPath(); c.moveTo(mx - 40, my); c.quadraticCurveTo(mx - 16, my + 26, mx + 6, my - 6); c.lineTo(mx - 4, my + 4); c.quadraticCurveTo(mx - 20, my + 12, mx - 40, my); c.closePath(); fillOL(c, '#FFFFFF', 5); }
    else if (ex === 'sleepy'){ line(c, [[mx - 26, my + 6], [mx, my + 8]], 6); }
    else { c.beginPath(); c.arc(mx - 22, my - 8, 22, .5, 1.7); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
  }
  c.restore();
};
// cheap little snail for swarms. (x,y) = foot on the ground, s=1 -> 120 px long. o.flip, o.dark, o.hue (0..1 colour shift), o.heart
P.miniSnail = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s); c.lineJoin = 'round';
  const wob = Math.sin(t*5 + x*.07)*.05; c.scale(1 + wob, 1 - wob*.5);
  const body = o.dark ? '#1E1610' : (o.hue ? '#C99A6C' : '#D9AE80'), sh = o.dark ? '#2A1C12' : (o.hue ? '#A85A22' : '#C8702E');
  c.beginPath(); c.moveTo(-62, -2); c.quadraticCurveTo(-30, -16, 20, -18); c.quadraticCurveTo(52, -40, 66, -20); c.quadraticCurveTo(70, 0, 50, 0); c.closePath(); fillOL(c, body, 5);
  line(c, [[50, -30], [58, -62]], 9, OL); line(c, [[50, -30], [58, -62]], 4, body); line(c, [[56, -28], [74, -56]], 9, OL); line(c, [[56, -28], [74, -56]], 4, body);
  if (o.dark){ dot(c, 58, -64, 6, '#FFD43B', 0); dot(c, 74, -58, 6, '#FFD43B', 0); } else { dot(c, 58, -64, 7, '#FFFFFF', 3); dot(c, 74, -58, 7, '#FFFFFF', 3); dot(c, 60, -63, 3, OL, 0); dot(c, 76, -57, 3, OL, 0); }
  c.beginPath(); c.ellipse(-8, -46, 40, 37, -.2, 0, TAU); fillOL(c, sh, 6);
  c.beginPath(); for (let th = 0; th <= 3*Math.PI; th += .2){ const r = 3 + th*3.6, px = Math.cos(th + 2)*r - 8, py = Math.sin(th + 2)*r - 46; th === 0 ? c.moveTo(px, py) : c.lineTo(px, py); } c.lineWidth = 4; c.strokeStyle = OL; c.stroke();
  if (o.heart){ c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 3; MAU.heart(c, -26, -32, 9); c.fill(); c.stroke(); }
  c.restore();
};
// many little snails scattered over a rectangle (sorted by y, so nearer ones overlap farther ones)
P.swarm = function(c, t, x0, y0, w, h, n, o = {}){
  const R = rng(o.seed || 5), pts = [];
  for (let i = 0; i < n; i++){ const at = o.at != null ? o.at + R()*(o.spread ?? .5) : -1, px = x0 + R()*w + Math.sin(t*.6 + i)*6*(o.move ?? 1) + (o.drift || 0)*t*(.5 + R()), py = y0 + R()*h, sc = (o.s || .5)*(.7 + R()*.6)*(o.persp ? lerp(.55, 1.25, (py - y0)/h) : 1);
    pts.push([px, py, sc, at, R() < .5, R() < .3]); }
  pts.sort((a, b) => a[1] - b[1]);
  for (const [px, py, sc, at, fl, hu] of pts){ const k = o.k != null && at >= 0 ? pop(o.k, at, .25) : 1; if (k <= 0) continue; P.miniSnail(c, px, py, sc*k, t, {flip:fl, hue:hu, dark:o.dark}); }
};

// ---------------------------------------------------------------- the jar
// (x, y) = bottom centre. s = 1 -> 170 x 230 px. o: snail (true), lid (true, false, or 0..1 lifted), tilt, t, leaf (true)
P.jar = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s, s); c.lineJoin = 'round';
  const glass = () => { c.beginPath(); c.moveTo(-60, -230); c.lineTo(-60, -205); c.quadraticCurveTo(-86, -196, -86, -170); c.lineTo(-86, -18); c.quadraticCurveTo(-86, 0, -66, 0); c.lineTo(66, 0); c.quadraticCurveTo(86, 0, 86, -18); c.lineTo(86, -170); c.quadraticCurveTo(86, -196, 60, -205); c.lineTo(60, -230); c.closePath(); };
  glass(); c.fillStyle = 'rgba(205,236,255,.45)'; c.fill();
  c.save(); glass(); c.clip();
  // soil + a leaf + the tiny snail
  c.fillStyle = '#6B4423'; c.fillRect(-90, -30, 180, 40); const R = rng(4); c.fillStyle = '#4A2E17'; for (let i = 0; i < 12; i++){ c.beginPath(); c.arc(-80 + R()*160, -22 + R()*20, 4 + R()*4, 0, TAU); c.fill(); }
  if (o.leaf !== false){ c.save(); c.translate(-30, -40); c.rotate(-.5); c.beginPath(); c.ellipse(0, -40, 22, 50, 0, 0, TAU); fillOL(c, '#51CF66', 5); line(c, [[0, 8], [0, -86]], 3, '#2B8A3E'); c.restore(); }
  if (o.snail !== false) P.snail(c, 20, -30, .2, t, {expr:o.snailExpr || 'happy', noShadow:true});
  c.restore();
  glass(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  // ridges on the neck + highlights
  line(c, [[-62, -220], [62, -220]], 4, 'rgba(23,18,15,.45)'); line(c, [[-62, -212], [62, -212]], 4, 'rgba(23,18,15,.3)');
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 12; c.beginPath(); c.moveTo(-64, -160); c.lineTo(-64, -40); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(-44, -170); c.lineTo(-44, -140); c.stroke();
  // lid with air holes
  if (o.lid !== false){ const lk = typeof o.lid === 'number' ? o.lid : 0; c.save(); c.translate(lk*70, -232 - lk*120); c.rotate(lk*.8);
    box(c, -68, -30, 136, 34, '#ADB5BD', 7, 8); box(c, -64, -40, 128, 14, '#CED4DA', 5, 6); for (const hx of [-36, 0, 36]) dot(c, hx, -14, 5, OL, 0); c.restore(); }
  c.restore();
};

// ---------------------------------------------------------------- props
// tape measure from (x0,y0) to (x1,y1)
P.tape = function(c, x0, y0, x1, y1, t){
  const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
  c.save(); c.translate(x0, y0); c.rotate(a); box(c, 0, -22, L, 44, '#FFD43B', 6, 4);
  for (let d = 20; d < L; d += 20) line(c, [[d, -22], [d, d % 100 < 20 ? 6 : -8]], 3, OL);
  c.restore();
  box(c, x0 - 70, y0 - 60, 120, 120, '#E03131', 8, 26); dot(c, x0 - 10, y0, 26, '#FFFFFF', 6);
};
P.banana = function(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-230, -20); c.bezierCurveTo(-120, 90, 120, 90, 230, -30); c.bezierCurveTo(130, 30, -110, 30, -230, -20); c.closePath();
  c.fillStyle = grad(c, 0, -20, 0, 70, [[0, '#FFE066'], [1, '#F2B705']]); c.fill(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  line(c, [[-180, 6], [0, 46], [180, 4]], 4, 'rgba(160,110,0,.5)');
  box(c, -262, -40, 40, 26, '#6B4423', 6, 6); dot(c, 236, -32, 12, '#4A2E17', 5);
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-120, 30); c.quadraticCurveTo(0, 56, 110, 28); c.stroke();
  c.restore();
};
// a clutch of snail eggs (small cream pearls). k 0..1 = how many are out
P.snailEggs = function(c, x, y, s, k, t, seed = 2){
  const R = rng(seed), n = Math.floor(60*clamp(k)); c.save(); c.translate(x, y); c.scale(s, s);
  const pts = []; for (let i = 0; i < 60; i++){ const a = R()*TAU, r = Math.sqrt(R())*120; pts.push([Math.cos(a)*r, Math.sin(a)*r*.45 - R()*40*(1 - r/120)]); }
  pts.slice(0, n).sort((a, b) => a[1] - b[1]).forEach(([px, py], i) => { dot(c, px, py, 15, '#FFF3BF', 4); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(px - 5, py - 5, 4, 0, TAU); c.fill(); });
  c.restore();
};
// a stack of cash: n bundles high (x,y = bottom centre)
P.cash = function(c, x, y, s, n, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s);
  const cols = Math.max(1, o.cols || 1);
  for (let k = 0; k < cols; k++) for (let i = 0; i < n; i++){ const bx = (k - (cols - 1)/2)*170, by = -i*42 - 42, jit = Math.sin(i*1.7 + k)*6;
    box(c, bx - 78 + jit, by, 156, 42, '#69B34C', 6, 6); box(c, bx - 18 + jit, by, 36, 42, '#F4E3B5', 4, 0); text(c, '$', bx - 50 + jit, by + 22, 30, {font:FONT_T, weight:400, color:'#2B6A1E'}); }
  c.restore();
};
// a cartoon brain with a tiny worm peeking out (kid-safe "parasite")
P.brain = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); for (const [dx, dy, r] of [[-70, -10, 80], [0, -50, 86], [70, -10, 80], [-30, 40, 70], [40, 40, 70]]){ c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU); }
  c.fillStyle = '#FFA8C5'; c.fill(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); c.fill();
  c.strokeStyle = '#D6336C'; c.lineWidth = 7; for (const [x0, y0] of [[-90, -30], [-20, -80], [40, -40], [-40, 30], [60, 40]]){ c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + 20, y0 - 30, x0 + 40, y0 + 20, x0 + 60, y0 - 10); c.stroke(); }
  line(c, [[0, -130], [0, 100]], 6, '#D6336C');
  // the worm
  const wk = o.worm ?? 1; if (wk > 0){ const wx = 90, wy = -70 - wk*60; c.save(); c.translate(wx, wy); c.rotate(Math.sin(t*6)*.2);
    c.beginPath(); c.moveTo(0, 70); c.quadraticCurveTo(-24, 30, 0, 0); c.lineWidth = 26; c.strokeStyle = OL; c.stroke(); c.lineWidth = 16; c.strokeStyle = '#FFE8CC'; c.stroke();
    dot(c, -6, -4, 8, '#FFFFFF', 3); dot(c, 10, -2, 8, '#FFFFFF', 3); dot(c, -5, -3, 3, OL, 0); dot(c, 11, -1, 3, OL, 0); line(c, [[-14, -16], [-2, -10]], 4); line(c, [[18, -14], [6, -10]], 4);
    c.restore(); }
  c.restore();
};
// rotary phone (x,y = bottom centre). ring 0..1 makes it shake
P.rotary = function(c, x, y, s, t, ring = 0, o = {}){
  const sh = ring ? Math.sin(t*60)*6*ring : 0; c.save(); c.translate(x + sh, y); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-130, 0); c.lineTo(-100, -120); c.quadraticCurveTo(0, -150, 100, -120); c.lineTo(130, 0); c.closePath(); fillOL(c, o.col || '#E03131', 8);
  c.beginPath(); c.ellipse(0, -70, 62, 44, 0, 0, TAU); fillOL(c, '#FFF4D6', 6); for (let i = 0; i < 10; i++){ const a = i*TAU/12 - 1; dot(c, Math.cos(a)*44, -70 + Math.sin(a)*30, 8, '#FFFFFF', 3); } dot(c, 0, -70, 14, o.col || '#E03131', 4);
  if (o.handset !== false){ c.save(); c.translate(0, -150 - ring*Math.abs(Math.sin(t*30))*14); c.beginPath(); c.moveTo(-150, 0); c.quadraticCurveTo(0, -40, 150, 0); c.lineTo(160, 30); c.quadraticCurveTo(120, 40, 100, 14); c.quadraticCurveTo(0, -14, -100, 14); c.quadraticCurveTo(-120, 40, -160, 30); c.closePath(); fillOL(c, o.col || '#E03131', 8); c.restore(); }
  if (ring){ for (const sx of [-1, 1]){ const k = (t*3) % 1; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = OL; c.lineWidth = 7; for (let i = 0; i < 2; i++){ c.beginPath(); c.arc(0, -150, 190 + i*40 + k*30, sx > 0 ? -.6 : Math.PI - .4, sx > 0 ? -.2 : Math.PI + .0); c.stroke(); } c.restore(); } }
  c.restore();
};
// a warm flashlight cone from (x,y) toward angle ang
P.flashBeam = function(c, x, y, ang, len = 900, w = .32, a = .55){
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(ang);
  const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, `rgba(255,240,170,${a})`); g.addColorStop(1, 'rgba(255,240,170,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(len, -len*w); c.quadraticCurveTo(len*1.08, 0, len, len*w); c.closePath(); c.fill(); c.restore();
};
// a puffing dust cloud (k 0..1)
P.dust = function(c, x, y, s, k, seed = 3, col = '#E9DCC6'){
  if (k <= 0 || k >= 1) return; const R = rng(seed); c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = 1 - k*k;
  for (let i = 0; i < 14; i++){ const a = R()*TAU, v = 120 + R()*220, r = (40 + R()*60)*(.5 + k); dot(c, Math.cos(a)*v*easeOut(k), Math.sin(a)*v*easeOut(k)*.6 - k*80, r, col, 6); }
  c.restore();
};
// rolling number ("18,000"), drawn big with thick outline
P.counter = function(c, n, x, y, size, o = {}){
  const s = (o.prefix || '') + Math.round(n).toLocaleString('en-US') + (o.suffix || '');
  text(c, s, x, y, size, {font:FONT_T, weight:400, color:o.color || '#FFE14D', stroke:OL, strokeW:size*.16, rot:o.rot ?? -.04});
};
// male / female symbols (thick cartoon signs)
P.sexSign = function(c, x, y, s, female, col){
  c.save(); c.translate(x, y); c.scale(s, s);
  const ring = () => { c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.lineWidth = 34; c.strokeStyle = OL; c.stroke(); c.lineWidth = 20; c.strokeStyle = col; c.stroke(); };
  if (female){ line(c, [[0, 60], [0, 170]], 34); line(c, [[-50, 120], [50, 120]], 34); line(c, [[0, 60], [0, 170]], 20, col); line(c, [[-50, 120], [50, 120]], 20, col); }
  else { line(c, [[42, -42], [120, -120]], 34); line(c, [[70, -128], [128, -128], [128, -70]], 34); line(c, [[42, -42], [120, -120]], 20, col); line(c, [[70, -128], [128, -128], [128, -70]], 20, col); }
  ring(); c.restore();
};
// little safe / vault with a heart on the door (k = door open 0..1)
P.vault = function(c, x, y, s, k, t, o = {}){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  box(c, -150, -300, 300, 300, '#868E96', 9, 26); box(c, -126, -276, 252, 252, '#495057', 7, 18);
  for (let i = 0; i < 6; i++){ c.fillStyle = '#FF6B9A'; c.strokeStyle = OL; c.lineWidth = 5; MAU.heart(c, -70 + (i % 3)*70, -200 + Math.floor(i/3)*80 + Math.sin(t*3 + i)*6, 24); c.fill(); c.stroke(); }
  c.save(); c.translate(-126, -150); c.scale(Math.cos(k*Math.PI*.8), 1); box(c, 0, -126, 252, 252, '#ADB5BD', 8, 18); dot(c, 126, 0, 46, '#CED4DA', 7); for (let i = 0; i < 8; i++){ const a = i*TAU/8 + t; line(c, [[126 + Math.cos(a)*20, Math.sin(a)*20], [126 + Math.cos(a)*42, Math.sin(a)*42]], 5); }
  c.fillStyle = '#FF6B9A'; c.lineWidth = 6; MAU.heart(c, 126, -80, 30); c.fill(); c.stroke(); c.restore();
  if (o.label) text(c, o.label, 0, 50, 56, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:12});
  c.restore();
};

// ---------------------------------------------------------------- guests
Object.assign(CAST.GUESTS, {
  girl66:   {kid:true, outfit:'tshirt', top:'#4DABF7', pants:'#F06595', shoes:'#FFFFFF', hair:'ponytail', hairCol:'#7A3E1D', ribbon:'#FF6B9A', lashes:true, print:'star', print2:'#FFE066'},
  lady73:   {outfit:'tshirt', top:'#F783AC', pants:'#5F3DC4', hair:'curly', hairCol:'#CED4DA', glasses:true, lashes:true, print:'stripe', print2:'#FFFFFF'},
  insp1:    {outfit:'tshirt', top:'#C9A66B', pants:'#5C4A2E', hair:'cap', capCol:'#8A6D3B', mustache:true, print:'stripe', print2:'#E9D8A6'},
  insp2:    {outfit:'tshirt', top:'#C9A66B', pants:'#5C4A2E', hair:'cap', capCol:'#8A6D3B', lashes:true, print:'stripe', print2:'#E9D8A6'},
  man66:    {outfit:'tshirt', top:'#FFD43B', pants:'#495057', hair:'side', hairCol:'#2A1E16', print:'stripe', print2:'#FF922B'},
});
// the girl holding the jar: in both hands (in front of her chest) / in her right hand
SN.girlJar = (o = {}) => (c, {AL, AR}) => { const bx = (AL.hx + AR.hx)/2, by = (AL.hy + AR.hy)/2 + 70; P.jar(c, bx + (o.dx || 0), by + (o.dy || 0), o.s || .55, o.t || 0, {snail:o.snail !== false, lid:o.lid ?? true, tilt:o.tilt || 0}); };
SN.girlJar1 = (o = {}) => (c, {AR}) => { c.save(); c.translate(AR.hx, AR.hy); c.rotate(o.tilt || 0); P.jar(c, 0, 60, o.s || .5, o.t || 0, {snail:o.snail !== false, lid:o.lid ?? false}); c.restore(); };
S.girl = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, 'girl66', x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign(o.jar ? {hold:SN.girlJar(Object.assign({t:X.t}, o.jar))} : {}, o.p || {})}));

// ---------------------------------------------------------------- Mauricio the inspector (khaki uniform + cap + badge)
SN.cap = (cc, t) => {
  cc.beginPath(); cc.moveTo(-96, -50); cc.bezierCurveTo(-100, -150, 100, -150, 96, -50); cc.closePath(); fillOL(cc, '#8A6D3B', 6);
  cc.fillStyle = '#6E5530'; cc.beginPath(); cc.moveTo(-96, -62); cc.quadraticCurveTo(0, -80, 96, -62); cc.lineTo(96, -50); cc.quadraticCurveTo(0, -68, -96, -50); cc.closePath(); cc.fill(); cc.lineWidth = 4; cc.strokeStyle = OL; cc.stroke();
  cc.beginPath(); cc.moveTo(40, -58); cc.quadraticCurveTo(130, -64, 160, -40); cc.quadraticCurveTo(120, -30, 50, -44); cc.closePath(); fillOL(cc, '#5C4520', 6);
  // badge: a snail in a red ring
  dot(cc, -6, -104, 26, '#FFD43B', 5); cc.save(); cc.translate(-6, -100); cc.scale(.12, .12); P.miniSnail(cc, 0, 30, 2.4, t, {}); cc.restore(); cc.beginPath(); cc.arc(-6, -104, 26, 0, TAU); cc.lineWidth = 5; cc.strokeStyle = '#E03131'; cc.stroke(); line(cc, [[-24, -86], [12, -122]], 5, '#E03131');
};
const KHAKI = {jacket:'#B8955A', jacketL:'#CDAE74', jacketD:'#8F6F3A', pin:'#FFD43B', pocket:'#D9BE85', pants:'#6E5A3A', pantsD:'#58482E'};
SN.dress = (fn) => { const M = MAU.M, keep = {}; for (const k in KHAKI){ keep[k] = M[k]; M[k] = KHAKI[k]; } try { fn(); } finally { Object.assign(M, keep); } };
S.mFi = (c, x, y, sc, s, lt, X, B, o = {}) => SN.dress(() => S.mF(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:SN.cap, hair:'none'}, o.p || {})})));
S.mBi = (c, x, y, sc, s, lt, X, B, o = {}) => SN.dress(() => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:SN.cap, hair:'none'}, o.p || {})})));
// a flashlight in the right hand (mauFull hold): o.ang = beam angle (world), o.beam = draw the light cone
SN.torch = (o = {}) => (c, {AR}) => {
  const a = o.ang ?? .5; c.save(); c.translate(AR.hx, AR.hy); c.rotate(a);
  if (o.beam !== false) P.flashBeam(c, 60, 0, 0, o.len || 900, .3, o.alpha ?? .5);
  box(c, -40, -18, 100, 36, '#343A40', 6, 8); box(c, 50, -26, 26, 52, '#ADB5BD', 6, 6); dot(c, 76, 0, 16, '#FFF3BF', 4);
  c.restore();
};
})();
