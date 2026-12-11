'use strict';
// =====================================================================
//  KOI — the star of the story. NOT the goldfish: a long torpedo body, a forked tail, big scales, whiskers.
//    P.koi(c, x, y, s, t, o)   side view, facing right; s = 1 -> body ~360 px long (tail adds ~150)
//      o.kind   'baby'  the tiny pet: cream body, red-orange cap, a red HEART on its flank (the "same little koi" mark)
//               'giant' the monster: charcoal body, blood-orange blotches, moss on the back, scars, ragged fins, sunken yellow eyes,
//                       a huge jaw full of little teeth, long dripping whiskers. Still carries the (faded) heart.
//               'carp'  a silver (Asian) carp, for the "wild cousins" shot.   'hanako' the old scarlet koi (white whiskers)
//      o.expr   baby: happy wow scared love sad smug calm wink      giant: calm grin gape sleepy smug angry wow
//      o.dark   silhouette (0..1 alpha) with only a glowing eye      o.chomp 0..1 opens the jaw (overrides the expression)
//      o.flip, o.rot, o.wag (tail speed), o.wagAmt, o.squash, o.look [x, y], o.glow (eye glow), o.heart (default true),
//      o.lashes, o.hat 'party', o.bib, o.alpha, o.seed
//    P.minikoi   a tiny hatchling for swarms          P.fin   the dorsal fin cutting the water (+ wake)
//    P.silhouette  a huge dark koi seen from the side under the water (glowing eye)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow, burst} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const GF = window.GF = window.GF || {};
const fillOL = (c, col, lw = 7) => { c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.stroke(); };

const KC = {
  baby:  {body:'#FFF3DF', belly:'#FFE2C2', patch:'#FF5A2C', patch2:'#FF8A47', fin:'#FFE9CF', ray:'#FF9C5E', lip:'#FF8FA3', bar:'#FFB45E', scale:'rgba(200,110,60,.22)'},
  giant: {body:'#262A31', belly:'#6F7986', patch:'#B3361C', patch2:'#D6CFB8', fin:'#6B241D', ray:'#190909', lip:'#5E3436', bar:'#1B1F25', scale:'rgba(0,0,0,.42)', moss:'#5F7E33'},
  carp:  {body:'#AFC0C9', belly:'#EEF3F5', patch:null, fin:'#9DB0BA', ray:'#56707C', lip:'#8FA2AB', bar:'#56707C', scale:'rgba(50,80,95,.28)'},
  hanako:{body:'#EB5A2C', belly:'#F8A777', patch:'#FF7A3D', patch2:'#C93C1B', fin:'#F4864B', ray:'#C93C1B', lip:'#F7B08A', bar:'#FFFFFF', scale:'rgba(120,20,0,.22)'},
};
const DARK = {body:'#0A1318', belly:'#0A1318', fin:'#0C171D', ray:'#050B0E', lip:'#0A1318', bar:'#050B0E', scale:'rgba(255,255,255,.05)'};
const qd = (p0, p1, p2, k) => { const a = 1 - k; return [a*a*p0[0] + 2*a*k*p1[0] + k*k*p2[0], a*a*p0[1] + 2*a*k*p1[1] + k*k*p2[1]]; };

P.koi = function(c, x, y, s, t, o = {}){
  const kind = o.kind || 'baby', G = kind === 'giant', B = kind === 'baby';
  const ex = o.expr || (G ? 'calm' : 'happy'), dk = !!o.dark;
  const K = dk ? Object.assign({}, KC[kind] || KC.baby, DARK) : (KC[kind] || KC.baby);
  const wag = o.wag ?? (G ? 3.4 : 8), amp = (o.wagAmt ?? 1)*(G ? 13 : 17);
  const LEN = G ? 410 : 360, X0 = -LEN*.46, X1 = X0 + LEN, HM = G ? 94 : kind === 'carp' ? 80 : 100, hump = G ? .7 : .6;
  const spine = u => Math.sin(t*wag - u*3.4)*amp*Math.pow(1 - u, 1.35);
  const prof = u => u < hump ? .13 + .87*Math.pow(Math.sin(u/hump*Math.PI/2), 1.15) : Math.sqrt(Math.max(0, 1 - Math.pow((u - hump)/(1 - hump), G ? 2.5 : 2.1)));
  const top = u => prof(u)*HM*(1 + (G ? .13 : .04)*Math.sin(Math.PI*clamp(u*1.1)) + (G && u > .7 ? .09*Math.sin(Math.PI*clamp((u - .7)/.3)) : 0))*(G && u > .93 ? .92 : 1);
  const bot = u => prof(u)*HM*(G ? .86 : .92);
  const pt = (u, v) => [X0 + u*LEN, spine(u) + (v < 0 ? v*top(u) : v*bot(u))];
  const ga = (dk ? (o.dark === true ? .9 : o.dark) : 1)*(o.alpha ?? 1);
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s);
  if (o.squash) c.scale(1 + o.squash*.12, 1 - o.squash*.12);
  c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha *= ga;
  const OLc = dk ? 'rgba(0,0,0,.9)' : OL, lw = G ? 8 : 7;
  const stroke = (w = lw) => { c.lineWidth = w; c.strokeStyle = OLc; c.stroke(); };

  // ------------------------------------------------ expression -> numbers
  const mouth = o.chomp ?? ({wow:.55, scared:.3, gape:1, grin:.28, angry:.22}[ex] ?? 0), lid = {sleepy:.72, smug:.45, grin:.3, angry:.38, calm:G ? .3 : 0, sad:.25}[ex] ?? 0;
  const brow = {angry:1, grin:.8, calm:G ? .6 : 0, sad:-.8, scared:-.6, wow:-.2, smug:.2}[ex] ?? 0;
  const happyEye = ex === 'happy' || ex === 'wink', blink = ((t + (o.seed || 0)) % 3.7) > 3.58 && !dk;
  const lookX = o.look ? o.look[0] : 0, lookY = o.look ? o.look[1] : 0;

  // ------------------------------------------------ tail: forked, pointed lobes (ragged on the giant), hinged at the tail base
  { const s0 = spine(0), s1 = spine(.1), tailA = Math.atan2(s1 - s0, .1*LEN)*1.6 + Math.sin(t*wag - .6)*.18;
    const TL = G ? 175 : kind === 'carp' ? 140 : 130, TH = G ? 98 : 84;
    c.save(); c.translate(X0 + 6, s0); c.rotate(tailA);
    const A = [0, -20], Tu = [-TL, -TH], Nt = [-TL*.6, 0], Tl = [-TL*.94, TH], Bb = [0, 20];
    c.beginPath(); c.moveTo(A[0], A[1]);
    if (!G){ c.quadraticCurveTo(-TL*.5, -TH*.85, Tu[0], Tu[1]); c.quadraticCurveTo(-TL*.62, -TH*.3, Nt[0], Nt[1]); c.quadraticCurveTo(-TL*.62, TH*.3, Tl[0], Tl[1]); c.quadraticCurveTo(-TL*.5, TH*.85, Bb[0], Bb[1]); }
    else { const edge = (p0, p1, p2, rev) => { const n = 8, L = []; for (let i = 1; i <= n; i++){ const q = qd(p0, p1, p2, i/n); if (i < n && i % 2) { q[0] += 14; q[1] += (q[1] < 0 ? 16 : -16)*(i > 4 ? .6 : 1); } L.push(q); } (rev ? L.reverse() : L).forEach(q => c.lineTo(q[0], q[1])); };
      edge(A, [-TL*.5, -TH*.85], Tu); c.lineTo(Nt[0] + 10, Nt[1] - 6); c.lineTo(Nt[0], Nt[1] + Math.sin(t*3)*3); c.lineTo(Nt[0] + 10, Nt[1] + 6);
      { const n = 8, L = [Tl]; for (let i = 1; i < n; i++){ const q = qd(Tl, [-TL*.5, TH*.85], Bb, i/n); if (i % 2) { q[0] += 14; q[1] -= 16*(i > 4 ? .6 : 1); } L.push(q); } L.push(Bb); L.forEach(q => c.lineTo(q[0], q[1])); } }
    c.closePath(); c.fillStyle = K.fin; c.fill(); stroke(lw);
    c.save(); c.globalAlpha *= .8; c.strokeStyle = K.ray; c.lineWidth = G ? 4 : 3.5;
    for (let i = -3; i <= 3; i++){ c.beginPath(); c.moveTo(-6, i*5); c.quadraticCurveTo(-TL*.4, i*TH*.2 + (i < 0 ? -8 : 8), -TL*(.74 + Math.abs(i)*.04), i*TH*.28 + (i ? Math.sign(i)*12 : 0)); c.stroke(); }
    c.restore(); c.restore(); }

  // ------------------------------------------------ dorsal fin + pelvic fin (behind the body)
  { const sw = Math.sin(t*wag*.8)*7, dh = G ? 150 : kind === 'carp' ? 90 : 78, b0 = pt(.72, -1), b1 = pt(.3, -1);
    c.beginPath(); c.moveTo(b0[0], b0[1] + 6);
    const tipX = lerp(b0[0], b1[0], .14) + sw, tipY = b0[1] - dh;
    c.quadraticCurveTo(b0[0] - 6 + sw*.3, b0[1] - dh*.95, tipX, tipY);                                    // leading edge
    if (G){ const n = 6; for (let i = 1; i <= n; i++){ const k = i/n, fx = lerp(tipX, b1[0], k) + sw*(1 - k)*.5, fy = lerp(tipY, b1[1] - 4, Math.pow(k, .85)) - (i < n ? (i % 2 ? 26 : -10) : 0); c.lineTo(fx, fy); } }
    else c.quadraticCurveTo(lerp(tipX, b1[0], .45), b0[1] - dh*.55, b1[0], b1[1] - 4);
    c.lineTo(b1[0], b1[1] + 8); c.closePath(); c.fillStyle = K.fin; c.fill(); stroke(lw);
    c.save(); c.globalAlpha *= .75; c.strokeStyle = K.ray; c.lineWidth = 3.5; for (let i = 0; i < 6; i++){ const k = i/5; c.beginPath(); c.moveTo(lerp(b0[0] - 8, b1[0], k), b0[1] + 2); c.lineTo(lerp(tipX, b1[0], k*.95) + sw*(1 - k)*.5, lerp(tipY + 12, b1[1] - 10, k)); c.stroke(); } c.restore(); }
  { const b = pt(.46, 1), sw = Math.sin(t*wag*.9 + 1)*6; c.beginPath(); c.moveTo(b[0] + 14, b[1] - 6); c.quadraticCurveTo(b[0] - 20 + sw, b[1] + 50, b[0] - 70 + sw, b[1] + (G ? 66 : 48)); c.quadraticCurveTo(b[0] - 40, b[1] + 8, b[0] - 20, b[1] - 8); c.closePath(); c.fillStyle = K.fin; c.fill(); stroke(lw - 1); }

  // ------------------------------------------------ the body
  const N = 26, Tp = [], Bt = [];
  for (let i = 0; i <= N; i++){ const u = i/N; Tp.push(pt(u, -1)); Bt.push(pt(u, 1)); }
  const bodyPath = () => { c.beginPath(); c.moveTo(Tp[0][0], Tp[0][1]); for (let i = 1; i <= N; i++) c.lineTo(Tp[i][0], Tp[i][1]); for (let i = N; i >= 0; i--) c.lineTo(Bt[i][0], Bt[i][1]); c.closePath(); };
  bodyPath(); c.fillStyle = dk ? K.body : grad(c, 0, -HM, 0, HM, [[0, K.body], [.62, K.body], [1, K.belly]]); c.fill();
  if (!dk){
    c.save(); bodyPath(); c.clip();
    const blob = (u, v, ru, rv, rot, col) => { const p = pt(u, v), sd = u*37 + v*91, n = 11, Q = [];
      for (let i = 0; i < n; i++){ const a = i*TAU/n, r = 1 + .3*Math.sin(i*2.3 + sd) + .2*Math.sin(i*4.1 + sd*2), ca = Math.cos(rot), sa = Math.sin(rot), lx = Math.cos(a)*ru*LEN*r, ly = Math.sin(a)*rv*HM*r; Q.push([p[0] + lx*ca - ly*sa, p[1] + lx*sa + ly*ca]); }
      c.fillStyle = col; c.beginPath(); c.moveTo((Q[0][0] + Q[n - 1][0])/2, (Q[0][1] + Q[n - 1][1])/2); for (let i = 0; i < n; i++){ const a = Q[i], b = Q[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0])/2, (a[1] + b[1])/2); } c.closePath(); c.fill(); };
    if (B){ for (const [u, v, ru, rv, r] of [[.9, -.55, .12, .85, .3], [.8, -.8, .1, .55, 0], [.52, -.85, .17, .6, .1], [.4, -.7, .09, .5, -.2], [.12, -.1, .1, .45, .2], [.62, -.55, .08, .35, .5]]) blob(u, v, ru, rv, r, K.patch);
      for (const [u, v, ru, rv, r] of [[.88, -.7, .06, .45, .3], [.52, -.95, .1, .3, 0]]) blob(u, v, ru, rv, r, K.patch2); }
    if (G){ for (const [u, v, ru, rv, r] of [[.8, -.78, .06, .28, .2], [.62, -.55, .11, .3, .3], [.36, -.32, .07, .3, -.3], [.2, .15, .05, .22, .3]]) blob(u, v, ru, rv, r, K.patch);
      for (const [u, v, ru, rv, r] of [[.5, .38, .09, .24, .1], [.77, .35, .04, .2, 0], [.3, .55, .05, .16, .2]]) blob(u, v, ru, rv, r, K.patch2);
      for (const [u, v, ru, rv, r] of [[.5, -.98, .22, .22, 0], [.3, -.9, .12, .2, .2], [.78, -.9, .07, .16, 0]]) blob(u, v, ru, rv, r, K.moss);
      c.fillStyle = 'rgba(40,70,20,.5)'; for (let i = 0; i < 7; i++){ const p = pt(.25 + i*.09, -.92 + (i % 2)*.1); c.beginPath(); c.ellipse(p[0], p[1], 14, 5, .2, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(245,245,235,.85)'; for (const [u, v, r] of [[.84, -.1, 6], [.8, .15, 5], [.6, -.2, 7], [.34, .05, 5], [.7, .4, 6], [.45, -.5, 5]]){ const p = pt(u, v); c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); } }   // cotton-wool fungus
    if (kind === 'hanako'){ for (const [u, v, ru, rv, r] of [[.55, -.6, .22, .5, .1], [.25, -.3, .1, .4, 0]]) blob(u, v, ru, rv, r, K.patch2); blob(.9, -.4, .1, .5, 0, K.patch); }
    // scales: a crescent per scale, free edge toward the tail
    c.strokeStyle = K.scale; c.lineWidth = G ? 3 : 3.2; const sr = G ? 17 : 15; if (G) c.globalAlpha *= .6;
    for (let row = -3; row <= 3; row++) for (let i = 0; i < 12; i++){ const u = .12 + i*.065 + (row % 2 ? .032 : 0); if (u > .86) continue; const p = pt(u, row*.27 + (row < 0 ? .05 : -.02)); c.beginPath(); c.arc(p[0] + 4, p[1], sr, Math.PI*.55, Math.PI*1.45); c.stroke(); }
    if (G){ c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 3; for (let row = -3; row <= 3; row++) for (let i = 0; i < 12; i += 2){ const u = .12 + i*.065 + (row % 2 ? .032 : 0); if (u > .86) continue; const p = pt(u, row*.27 + .02); c.beginPath(); c.arc(p[0] - 1, p[1] - 3, sr - 4, Math.PI*.6, Math.PI*.95); c.stroke(); } }
    if (B || kind === 'hanako'){ c.fillStyle = 'rgba(255,255,255,.4)'; const p = pt(.58, -.78); c.beginPath(); c.ellipse(p[0], p[1], LEN*.2, 9, 0, 0, TAU); c.fill(); }
    if (G){ // old scars: a pale stitched line across the flank and a crooked one on the back
      const a = pt(.22, -.1), b = pt(.46, .5); c.strokeStyle = 'rgba(235,225,210,.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0])/2 + 14, (a[1] + b[1])/2 - 10, b[0], b[1]); c.stroke();
      c.lineWidth = 3.5; for (let i = 1; i < 6; i++){ const k = i/6, px = lerp(a[0], b[0], k) + 4, py = lerp(a[1], b[1], k) - Math.sin(k*Math.PI)*8; c.beginPath(); c.moveTo(px - 9, py - 9); c.lineTo(px + 9, py + 9); c.stroke(); }
      const a2 = pt(.58, -.7), b2 = pt(.7, -.2); c.lineWidth = 4; c.beginPath(); c.moveTo(a2[0], a2[1]); c.lineTo(lerp(a2[0], b2[0], .5) + 6, lerp(a2[1], b2[1], .5) - 4); c.lineTo(b2[0], b2[1]); c.stroke(); }
    c.fillStyle = grad(c, 0, -HM, 0, HM, [[0, 'rgba(255,255,255,0)'], [.6, 'rgba(0,0,0,0)'], [1, G ? 'rgba(0,0,0,.35)' : 'rgba(120,60,20,.18)']]); c.fillRect(X0 - 40, -HM*1.2, LEN + 120, HM*2.5);
    c.restore();
  }
  bodyPath(); stroke(lw + (G ? 1 : 0));

  // ------------------------------------------------ the heart mark (the "same little koi" proof)
  if (o.heart !== false && !dk && kind !== 'carp'){ const p = pt(.55, .28); c.save(); c.translate(p[0], p[1]); const hs = G ? 1.1 : .85; c.scale(hs, hs); c.rotate(-.1);
    c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-46, -8, -22, -44, 0, -18); c.bezierCurveTo(22, -44, 46, -8, 0, 22); c.closePath();
    c.fillStyle = G ? '#F4A3B5' : '#E8193C'; c.fill(); c.lineWidth = 5; c.strokeStyle = G ? 'rgba(60,10,20,.9)' : OL; c.stroke();
    if (G){ c.strokeStyle = 'rgba(60,10,20,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -14); c.lineTo(-4, 4); c.lineTo(-12, 10); c.stroke(); }
    else { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-12, -16, 7, 4, -.6, 0, TAU); c.fill(); }
    c.restore(); }

  // ------------------------------------------------ gill cover, pectoral fin
  { const a = pt(.8, -.88), m = pt(.68, -.05), b = pt(.78, .72); c.strokeStyle = dk ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.55)'; c.lineWidth = G ? 6 : 5; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0] - 18, m[1], b[0], b[1]); c.stroke(); }
  { const b = pt(.74, .5), sw = Math.sin(t*wag*.9 + 2)*.28, L = G ? 150 : 100, wd = G ? 56 : 44;
    c.save(); c.translate(b[0], b[1]); c.rotate(2.35 + sw); c.beginPath(); c.moveTo(0, -12);
    if (G){ c.lineTo(L*.4, -wd*.7); c.lineTo(L*.7, -wd*.5); c.lineTo(L*.85, -wd*.9); c.lineTo(L, -wd*.15); c.lineTo(L*.8, wd*.35); c.lineTo(L*.5, wd*.2); c.lineTo(L*.3, wd*.8); c.lineTo(0, 12); }
    else { c.quadraticCurveTo(L*.5, -wd*1.1, L, -wd*.2); c.quadraticCurveTo(L*.55, wd*.8, 0, 12); }
    c.closePath(); c.fillStyle = K.fin; c.fill(); stroke(lw - 1);
    c.save(); c.globalAlpha *= .7; c.strokeStyle = K.ray; c.lineWidth = 3; for (let i = -2; i <= 2; i++){ c.beginPath(); c.moveTo(2, i*4); c.lineTo(L*.86, i*wd*.2 - wd*.1); c.stroke(); } c.restore(); c.restore(); }

  // ------------------------------------------------ head: eye
  const E = pt(.855, -.3), eR = G ? 23 : 27;
  if (G && !dk){ c.fillStyle = 'rgba(10,10,14,.55)'; c.beginPath(); c.ellipse(E[0] - 2, E[1] + 2, eR + 12, eR + 9, -.2, 0, TAU); c.fill(); }
  const gl = o.glow ?? (G ? .6 : 0);
  if ((gl > 0 || dk) && !blink){ const gg = (dk ? 1 : gl)*(.8 + .2*Math.sin(t*5)), gr = eR*(dk ? 6 : 3.6); c.save(); c.globalCompositeOperation = 'lighter'; const rg = c.createRadialGradient(E[0], E[1], 4, E[0], E[1], gr); rg.addColorStop(0, `rgba(230,255,110,${.8*gg})`); rg.addColorStop(1, 'rgba(230,255,110,0)'); c.fillStyle = rg; c.beginPath(); c.arc(E[0], E[1], gr, 0, TAU); c.fill(); c.restore(); }
  if (blink || (ex === 'sleepy' && lid > .7)){
    c.strokeStyle = dk ? '#000' : OL; c.lineWidth = 7; c.beginPath(); c.moveTo(E[0] - eR, E[1]); c.quadraticCurveTo(E[0], E[1] + 9, E[0] + eR, E[1] - 2); c.stroke();
  } else if (happyEye){
    c.strokeStyle = OL; c.lineWidth = 8; c.beginPath(); c.arc(E[0], E[1] + 8, eR*.8, Math.PI*1.12, Math.PI*1.88); c.stroke();
  } else if (ex === 'love' && B){
    c.save(); c.translate(E[0], E[1]); const pl = 1 + Math.sin(t*9)*.08; c.scale(pl, pl); c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-34, -4, -16, -32, 0, -12); c.bezierCurveTo(16, -32, 34, -4, 0, 20); c.closePath(); c.fillStyle = '#FF3B6B'; c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke(); c.restore();
  } else {
    c.beginPath(); c.arc(E[0], E[1], eR + (ex === 'wow' || ex === 'scared' ? 3 : 0), 0, TAU);
    c.fillStyle = dk ? '#E6FF7A' : G ? '#E7E46A' : '#FFFFFF'; c.fill(); if (!dk){ c.lineWidth = 6.5; c.strokeStyle = OLc; c.stroke(); }
    if (G && !dk){ c.strokeStyle = 'rgba(160,40,20,.55)'; c.lineWidth = 2.5; for (let i = 0; i < 5; i++){ const a = i*1.25 + .4; c.beginPath(); c.moveTo(E[0] + Math.cos(a)*eR, E[1] + Math.sin(a)*eR); c.lineTo(E[0] + Math.cos(a)*eR*.55, E[1] + Math.sin(a)*eR*.55); c.stroke(); } }
    const px = E[0] + lookX*eR*.35 + 3, py = E[1] + lookY*eR*.3;
    if (G || dk){ c.fillStyle = '#080808'; c.beginPath(); c.ellipse(px, py, ex === 'wow' ? 7 : 4.5, ex === 'wow' ? 17 : 19, 0, 0, TAU); c.fill(); }
    else { const pr = ex === 'scared' ? 6 : ex === 'wow' ? 8 : 14; dot(c, px, py, pr, '#1A1A1A', 0); if (ex !== 'scared') dot(c, px - 4, py - 5, 4.6, '#FFFFFF', 0); }
    const lk = G ? Math.max(lid, .26) : lid;
    if (!dk && (lk > 0 || brow)){ c.save(); c.beginPath(); c.arc(E[0], E[1], eR + 1, 0, TAU); c.clip();
      const slope = brow*(G ? 15 : 9), ly = E[1] - eR + 2*eR*lk;
      c.fillStyle = G ? '#1F2229' : K.body; c.beginPath(); c.moveTo(E[0] - eR - 4, E[1] - eR - 6); c.lineTo(E[0] + eR + 4, E[1] - eR - 6); c.lineTo(E[0] + eR + 4, ly + slope); c.lineTo(E[0] - eR - 4, ly - slope); c.closePath(); c.fill();
      c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.moveTo(E[0] - eR - 4, ly - slope); c.lineTo(E[0] + eR + 4, ly + slope); c.stroke(); c.restore(); }
    if (ex === 'scared' && B){ c.fillStyle = '#9FD9FF'; c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(E[0] + 8, E[1] - 52); c.quadraticCurveTo(E[0] + 26, E[1] - 26, E[0] + 8, E[1] - 20); c.quadraticCurveTo(E[0] - 10, E[1] - 26, E[0] + 8, E[1] - 52); c.fill(); c.stroke(); }
  }
  if (o.lashes){ c.strokeStyle = OL; c.lineWidth = 5; for (const a of [-2.3, -1.9, -1.5]){ c.beginPath(); c.moveTo(E[0] + Math.cos(a)*eR, E[1] + Math.sin(a)*eR); c.lineTo(E[0] + Math.cos(a - .2)*(eR + 14), E[1] + Math.sin(a - .2)*(eR + 14)); c.stroke(); } }
  if (G && !dk){ c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(E[0] - 30, E[1] - 34); c.quadraticCurveTo(E[0] + 6, E[1] - 44, E[0] + 44, E[1] - 20); c.stroke();
    c.lineWidth = 3.5; c.beginPath(); c.moveTo(E[0] - 18, E[1] - 48); c.quadraticCurveTo(E[0] + 10, E[1] - 56, E[0] + 30, E[1] - 38); c.stroke(); }

  const nose = pt(1, .1), mY = nose[1] + 10, mo = clamp(mouth);
  // ------------------------------------------------ whiskers (barbels): two pairs from the lip corners, hanging and swaying
  { const bl = G ? 210 : kind === 'hanako' ? 150 : kind === 'carp' ? 40 : 66, bw = G ? 7 : 4.5;
    for (const [dx, dy, dr, dv] of [[-14, 14, .3, 1], [-62, 22, 1.2, -1]]){ const sx = nose[0] + dx - 4, sy = mY + dy; c.beginPath(); c.moveTo(sx, sy);
      const seg = 12; for (let i = 1; i <= seg; i++){ const k = i/seg, wv = Math.sin(t*2.4 - k*5 + dr*3)*(G ? 26 : 8)*k; c.lineTo(sx + dv*k*(G ? 46 : 20) - k*bl*(G ? .2 : .1) + wv*dv, sy + Math.pow(k, .8)*bl*(G ? .95 : .55)); }
      c.lineWidth = bw + 6; c.strokeStyle = OLc; c.stroke(); c.lineWidth = bw; c.strokeStyle = K.bar; c.stroke(); } }
  // ------------------------------------------------ head: mouth
  if (G && !dk){
    const hx = X1 - 84, hy = mY + 22, ja = mo*.7 + (ex === 'calm' ? .035 : 0) + Math.max(0, Math.sin(t*2.2))*.025, ca = Math.cos(ja), sa = Math.sin(ja);
    const R = (px, py) => [hx + px*ca - py*sa, hy + px*sa + py*ca];
    // dark cavity: a wedge between the upper lip and the lower jaw (does not rotate)
    { const q = [[X1 - 92, mY - 2], [X1 + 10, mY + 4], R(108, 2), R(-2, 0)]; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#2B0A10'; c.fill(); }
    // lower jaw (rotates), with tongue and a row of needles
    c.save(); c.translate(hx, hy); c.rotate(ja);
    if (mo > .05 || ex === 'grin' || ex === 'calm'){ c.fillStyle = '#D14B5A'; c.beginPath(); c.ellipse(46, 8, 38, 8 + mo*8, 0, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(0, -8); c.lineTo(86, -12); c.quadraticCurveTo(114, -8, 110, 14); c.quadraticCurveTo(102, 44, 58, 48); c.quadraticCurveTo(16, 50, 0, 34); c.closePath(); c.fillStyle = grad(c, 0, -12, 0, 48, [[0, '#3C4150'], [1, '#1F2229']]); c.fill(); stroke(lw - 1);
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 4; c.beginPath(); c.moveTo(18, 34); c.quadraticCurveTo(60, 42, 96, 22); c.stroke();
    if (mo > .05 || ex === 'grin' || ex === 'calm'){ c.fillStyle = '#EFEBDD'; c.strokeStyle = 'rgba(30,20,20,.8)'; c.lineWidth = 2; for (let i = 0; i < 7; i++){ const px = 12 + i*13; c.beginPath(); c.moveTo(px - 6, -6); c.lineTo(px, -22 - (i % 2)*5); c.lineTo(px + 6, -6); c.closePath(); c.fill(); c.stroke(); } }
    c.restore();
    // upper teeth hanging from the upper lip, then the thick lip itself
    if (mo > .05 || ex === 'grin' || ex === 'calm'){ c.fillStyle = '#F3EFE0'; c.strokeStyle = 'rgba(30,20,20,.85)'; c.lineWidth = 2.5; for (let i = 0; i < 8; i++){ const px = X1 - 86 + i*13, py = mY - 6; c.beginPath(); c.moveTo(px - 6, py); c.lineTo(px, py + 15 + (i % 2)*5 + mo*2); c.lineTo(px + 6, py); c.closePath(); c.fill(); c.stroke(); } }
    c.beginPath(); c.moveTo(X1 - 90, mY - 12); c.quadraticCurveTo(X1 - 20, mY - 22, X1 + 12, mY - 4); c.quadraticCurveTo(X1 + 16, mY + 8, X1 + 6, mY + 8); c.quadraticCurveTo(X1 - 40, mY - 4, X1 - 90, mY + 2); c.closePath(); c.fillStyle = K.lip; c.fill(); stroke(6); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(X1 - 70, mY - 12); c.quadraticCurveTo(X1 - 20, mY - 19, X1 + 6, mY - 5); c.stroke();
  } else if (!dk){
    c.beginPath(); c.ellipse(nose[0] - 6, mY + 6 + mo*10, 20 + (kind === 'carp' ? 4 : 0), (B ? 15 : 13) + mo*14, 0, 0, TAU); c.fillStyle = mo > .1 ? '#5A1A22' : K.lip; c.fill(); stroke(6);
    if (mo > .1){ c.fillStyle = '#FF8FA3'; c.beginPath(); c.ellipse(nose[0] - 6, mY + 14 + mo*10, 11, 6, 0, 0, TAU); c.fill(); }
    else if (ex === 'sad' || ex === 'scared'){ c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(nose[0] - 42, mY + 20); c.quadraticCurveTo(nose[0] - 22, mY + 8, nose[0] - 4, mY + 20); c.stroke(); }
    else { c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(nose[0] - 46, mY + 6); c.quadraticCurveTo(nose[0] - 26, mY + 24, nose[0] - 8, mY + 10); c.stroke(); }
    if (B || ex === 'happy' || ex === 'love'){ c.fillStyle = 'rgba(255,90,120,.45)'; c.beginPath(); c.ellipse(E[0] - 4, E[1] + 40, 20, 12, 0, 0, TAU); c.fill(); }
  }
  // hanging pond weed on the giant
  if (G && !dk){ for (let i = 0; i < 3; i++){ const p = pt(.3 + i*.18, .95), sw = Math.sin(t*2.3 + i*1.7); c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[0] + 14*sw, p[1] + 20, p[0] - 16*sw, p[1] + 42, p[0] + 10*sw, p[1] + 58 + i*8); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#6C8F36'; c.stroke(); } }
  // ------------------------------------------------ accessories
  if (o.bib){ const p = pt(.84, .6); c.save(); c.translate(p[0], p[1]); c.rotate(.1); c.beginPath(); c.moveTo(-30, -6); c.lineTo(30, -10); c.lineTo(38, 52); c.lineTo(-22, 58); c.closePath(); fillOL(c, '#FFFFFF', 6); c.strokeStyle = '#E03131'; c.lineWidth = 5; for (let i = 0; i < 3; i++){ c.beginPath(); c.moveTo(-20 + i*2, 8 + i*14); c.lineTo(28 + i*2, 4 + i*14); c.stroke(); } c.restore(); }
  if (o.hat === 'party'){ const p = pt(.78, -1); c.save(); c.translate(p[0], p[1] - 4); c.rotate(.18); c.beginPath(); c.moveTo(-34, 6); c.lineTo(0, -92); c.lineTo(34, 6); c.closePath(); fillOL(c, '#FF4D8D', 6);
    c.strokeStyle = '#FFE14D'; c.lineWidth = 6; for (let i = 0; i < 3; i++){ c.beginPath(); c.moveTo(-26 + i*4, -6 - i*28); c.lineTo(26 - i*4, -6 - i*28 - 10); c.stroke(); } dot(c, 0, -96, 11, '#FFE14D', 5); c.restore(); }
  c.restore();
};

// a tiny hatchling (swarms of them)
P.minikoi = function(c, x, y, s, t, o = {}){
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(o.flip ? -s : s, s); const w = Math.sin(t*(o.wag || 14) + (o.seed || 0)*2)*.35;
  c.save(); c.translate(-38, 0); c.rotate(w); c.beginPath(); c.moveTo(6, 0); c.lineTo(-34, -22); c.lineTo(-26, 0); c.lineTo(-34, 22); c.closePath(); fillOL(c, o.fin || '#FFB27A', 5); c.restore();
  c.beginPath(); c.ellipse(0, 0, 46, 28, 0, 0, TAU); fillOL(c, o.col || '#FFF0DA', 6);
  c.fillStyle = '#FF5A2C'; c.beginPath(); c.ellipse(20, -10, 20, 14, .3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-8, -14, 12, 8, 0, 0, TAU); c.fill();
  dot(c, 28, -4, 7, '#FFFFFF', 4); dot(c, 30, -4, 3.4, OL, 0); c.restore();
};

// the dorsal fin slicing across the water surface, with a V wake ((x, y) = where the fin meets the water; faces right)
P.fin = function(c, x, y, s, t, o = {}){
  const sw = Math.sin(t*3)*3; c.save(); c.translate(x, y); c.scale(o.flip ? -s : s, s);
  c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 9; c.lineCap = 'round';
  for (const sy of [-1, 1]){ c.beginPath(); c.moveTo(-40, 4); c.quadraticCurveTo(-200, 26*sy + 14, -420 - Math.sin(t*4)*20, 54*sy + 22); c.stroke(); }
  c.lineWidth = 5; for (const sy of [-1, 1]){ c.beginPath(); c.moveTo(-70, 10); c.quadraticCurveTo(-190, 36*sy + 16, -330, 70*sy + 30); c.stroke(); }
  c.restore();
  c.beginPath(); c.moveTo(-62, 10); c.quadraticCurveTo(-30 + sw, -150, 60 + sw*1.5, -230); c.lineTo(46 + sw, -150); c.lineTo(74, -118 + sw*.3); c.lineTo(58, -86); c.lineTo(86, -50); c.quadraticCurveTo(50, -10, 70, 10); c.closePath();
  fillOL(c, '#2B2F37', 8); c.strokeStyle = '#6B241D'; c.lineWidth = 6; c.beginPath(); c.moveTo(-34, -10); c.quadraticCurveTo(-4 + sw, -120, 52 + sw, -214); c.stroke();
  c.strokeStyle = '#190909'; c.lineWidth = 4; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(-30 + i*18, 4); c.lineTo(10 + i*14 + sw*.5, -90 + i*14); c.stroke(); }
  c.fillStyle = '#F1F8FF'; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.ellipse(4, 12, 96, 16, 0, 0, TAU); c.fill(); c.stroke();
  c.restore();
};

// a huge dark koi passing far behind, under the water (side view). (x, y) = body centre.
P.silhouette = function(c, x, y, s, t, o = {}){ P.koi(c, x, y, s, t, {kind:'giant', dark:o.alpha ?? .7, flip:o.flip, wag:o.wag ?? 2.4, wagAmt:o.wagAmt ?? 1.2, rot:o.rot}); };
})();
