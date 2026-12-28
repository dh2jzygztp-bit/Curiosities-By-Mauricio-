// cathunt-art.js: the shared drawings of the "What if your cat had to hunt ___?" Shorts (../trex-cat/, ../homotherium-cat/), the recipe of
// ../sabertooth-cat/ with a cleaner cartoon line. window.CH:
//   inked(c, fn, o)            draws fn(g) as one sprite with a thick ink contour round the whole figure (o.w px, o.col)
//   ghost(c, fn, a, o)         the same sprite as a neon-green hologram (the promise of the final form)
//   cat(c, x, y, s, o)         YOUR CAT, side view facing right (o.dir -1 = left); (x, y) = ground under the middle; s = 1 → ~640 px long
//                              o: t, walk + ph, crouch, wig (hips wiggle before the pounce), eye, look, headRot, jaw, ears, tail, m (morph, see HOMO)
//   head(g, hl, o)             the head alone, origin = jaw joint, unit = hl px. o.j: 0 = cat → 1 = Tyrannosaurus jaws
//   heldCat(t, stare)          front view for MAU.mauBust's prop
//   slots(c, t, o)             the 4 problem slots along the top; num() big gold numbers; fx: ring, sparks, dust, cracks, speed, flash …
(function(){
'use strict';
const TAU = Math.PI*2, [W, H] = window.KIT_SIZE || [1080, 1920], {path, seg, mix, rng, tube} = A2D, INK = A2D.INK;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a)*u;
const ease = u => { u = clamp(u); return u*u*(3 - 2*u); }, easeOut = u => 1 - Math.pow(1 - clamp(u), 3), easeIn = u => Math.pow(clamp(u), 3);
const backOut = u => { u = clamp(u); return 1 + 2.7*Math.pow(u - 1, 3) + 1.7*Math.pow(u - 1, 2); };
const tin = (t, a, b) => clamp((t - a)/((b - a) || 1e-6)), popIn = (t, a, d = .3) => t < a ? 0 : backOut((t - a)/d), bump = (t, a, d = .3) => Math.sin(clamp((t - a)/d)*Math.PI);
const lp2 = (A, B, u) => A.map((p, i) => [lerp(p[0], B[i][0], u), lerp(p[1], B[i][1], u)]);
const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const rg = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const px = c => { const m = c.getTransform(); return 1/(Math.hypot(m.a, m.b) || 1); };                       // one screen px in local units
const line = (c, w = 5, col = INK, a = 1) => { c.save(); c.lineJoin = c.lineCap = 'round'; c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w*px(c); c.stroke(); c.restore(); };
const full = (c, fn) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); fn(c); c.restore(); };                    // draw in screen px

// ---------------------------------------------------------------- sprites with one contour round the whole figure
const OC = []; const oc = i => { if (!OC[i]){ OC[i] = document.createElement('canvas'); OC[i].width = W; OC[i].height = H; } const g = OC[i].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.shadowColor = 'rgba(0,0,0,0)'; g.clearRect(0, 0, W, H); return g; };
function silh(src, col){ const h = oc(1); h.drawImage(src.canvas, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = col; h.fillRect(0, 0, W, H); return h; }
function stamp(d, h, w, n = 20){ for (let k = 0; k < n; k++){ const a = k/n*TAU; d.drawImage(h.canvas, Math.cos(a)*w, Math.sin(a)*w); } }
// where something was drawn (screen px, with room for the contour): the contour is stamped only there, which is many times faster for small figures
let TINY = null; function extent(g, pad){ const w = W > H ? 120 : 68, h = W > H ? 68 : 120; if (!TINY){ TINY = document.createElement('canvas'); TINY.width = w; TINY.height = h; } const q = TINY.getContext('2d', {willReadFrequently: true}); q.clearRect(0, 0, w, h); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'medium'; q.drawImage(g.canvas, 0, 0, w, h); const D = q.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) if (D[i]){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return null;
  const X0 = Math.max(0, Math.floor((x0 - 1)*W/w - pad)), Y0 = Math.max(0, Math.floor((y0 - 1)*H/h - pad)); return [X0, Y0, Math.min(W, Math.ceil((x1 + 2)*W/w + pad)) - X0, Math.min(H, Math.ceil((y1 + 2)*H/h + pad)) - Y0]; }
function inked(c, fn, o = {}){ const lw = o.w || 7, g = oc(0); g.setTransform(c.getTransform()); fn(g); const R = extent(g, lw + 4); if (!R) return; const only = q => { q.save(); q.beginPath(); q.rect(...R); q.clip(); return q; };
  const h = only(oc(1)); h.drawImage(g.canvas, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = o.col || INK; h.fillRect(0, 0, W, H); const d = only(oc(2)); stamp(d, h, lw); d.drawImage(g.canvas, 0, 0);
  if (o.tint){ d.globalCompositeOperation = 'source-atop'; d.fillStyle = o.tint; d.fillRect(0, 0, W, H); } h.restore(); d.restore();
  full(c, () => { if (o.glow){ c.shadowColor = o.glow; c.shadowBlur = o.blur || 36; c.drawImage(d.canvas, 0, 0); } else c.drawImage(d.canvas, ...R, ...R); }); }
function ghost(c, fn, a, o = {}){ if (a <= .01) return; const g = oc(0); g.setTransform(c.getTransform()); fn(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(70,236,96,.8)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  const h = silh(g, '#D9FFD2'), d = oc(2); stamp(d, h, o.w || 6); d.globalCompositeOperation = 'destination-out'; d.drawImage(g.canvas, 0, 0); d.globalCompositeOperation = 'source-over'; d.globalAlpha = o.fill ?? .6; d.drawImage(g.canvas, 0, 0);
  full(c, () => { c.globalAlpha *= clamp(a)*(o.alpha ?? .8)*(.93 + .07*Math.sin((o.t || 0)*6)); c.shadowColor = 'rgba(92,242,106,.95)'; c.shadowBlur = 46; c.drawImage(d.canvas, 0, 0); }); }
function shadow(c, x, y, w, a = .2, h = .085){ c.save(); c.fillStyle = `rgba(40,24,30,${a})`; c.beginPath(); c.ellipse(x, y, w, w*h, 0, 0, TAU); c.fill(); c.restore(); }

// ---------------------------------------------------------------- YOUR CAT
const CC = {back: '#EE8526', side: '#FBA744', light: '#FFC67E', belly: '#FFEFD3', stripe: '#B4501A', dark: '#D4702A', earIn: '#F7A9A4', nose: '#EF8395', eye: '#C3EB52', eyeD: '#7DB52A', claw: '#FFF8EA', mouth: '#6A1626', tongue: '#F0697E'};
// colour sets a cat can turn into
const HOMO = {back: '#A98152', side: '#CBA573', light: '#E8CDA0', belly: '#F6E8CC', stripe: '#7A5630', dark: '#8E6A40', earIn: '#C99A7C', nose: '#8A5A50', eye: '#FFCB3A', eyeD: '#D98A1A', claw: '#FFF8EA', mouth: '#6A1626', tongue: '#F0697E'};
const REX = {back: '#8C0F14', side: '#DB2720', light: '#F7614A', belly: '#FCE4CB', stripe: '#4A070D', dark: '#A51518', earIn: '#C9402E', nose: '#4A070D', eye: '#FFD93A', eyeD: '#F09A1A', claw: '#33201F', mouth: '#4A0A20', tongue: '#F0697E'};
const pal = (A, B, u) => { if (!B || u <= 0) return A; const o = {}; for (const k in A) o[k] = mix(A[k], B[k], u); return o; };

// head outlines (unit = hl; origin = jaw joint; +x = nose)
const UC = [[-.2, .13], [-.35, -.15], [-.2, -.46], [.09, -.57], [.36, -.46], [.52, -.28], [.63, -.13], [.57, .04], [.34, .1], [.06, .15]];
const UR = [[-.25, .07], [-.29, -.21], [-.02, -.49], [.33, -.51], [.68, -.45], [.98, -.33], [1.08, -.1], [.95, .03], [.5, .055], [.1, .08]];
const LC = [[-.14, .02], [.1, .06], [.34, .06], [.5, .02], [.53, .09], [.41, .17], [.16, .22], [-.1, .19]];
const LR = [[-.17, -.02], [.2, .02], [.6, .02], [.97, -.01], [1.02, .1], [.7, .21], [.2, .27], [-.15, .21]];
// o: j (cat → rex), jaw (rad), ears 0..1, earRot, eye ('n','wide','angry','happy','flat','cross','shut'), look [x, y], P (palette), teeth 0..1 (rex teeth), fang 0..1 (sabers), saw 0..1, snout 0..1, glow {jaw, teeth}
function head(c, hl, o = {}){
  const P = o.P || CC, j = o.j || 0, jaw = o.jaw || 0, up = -jaw*lerp(.25, .4, j), dn = jaw*lerp(.75, .6, j), t = o.t || 0, sn = (o.snout || 0)*(1 - j), T = o.teeth ?? j, F = o.fang || 0;
  const U = lp2(UC, UR, j).map(p => [p[0] + (p[0] > .2 ? sn*.2*(p[0] - .2)/.4 : 0), p[1] + (p[0] > .3 ? sn*.03 : 0)]), L = lp2(LC, LR, j).map(p => [p[0] + (p[0] > .2 ? sn*.19*(p[0] - .2)/.3 : 0), p[1]]);
  const ears = o.ears ?? 1, eX = lerp(.2, .29, j) + sn*.02, eY = lerp(-.2, -.3, j), nose = [lerp(.61, 1.03, j) + sn*.19, lerp(-.13, -.2, j) + sn*.02];
  c.save(); c.scale(hl, hl);
  // far ear
  const ear = (x, y, r, far) => { if (ears <= .02) return; c.save(); c.translate(x, y); c.rotate(r + (o.earRot || 0)); c.scale(1, ears); path(c, [[-.155, .06], [-.13, -.13], [-.03, -.4], [.02, -.41], [.13, -.12], [.15, .06]]); c.fillStyle = far ? P.dark : P.side; c.fill(); line(c, 5);
    path(c, [[-.085, .02], [-.07, -.12], [-.012, -.3], [.07, -.1], [.08, .02]]); c.fillStyle = far ? mix(P.earIn, P.dark, .5) : P.earIn; c.fill(); c.restore(); };
  ear(lerp(.2, .13, j), lerp(-.5, -.46, j), .3, true);
  // inside of the mouth, tongue, lower jaw
  if (jaw > .03){ const a = [Math.cos(up)*U[7][0]*.96, Math.sin(up)*U[7][0]*.96 + .04], b = [Math.cos(dn)*L[3][0]*.95, Math.sin(dn)*L[3][0]*.95]; c.beginPath(); c.moveTo(-.04, .02); c.lineTo(a[0], a[1]); c.quadraticCurveTo(lerp(a[0], b[0], .5)*.6, lerp(a[1], b[1], .5), b[0], b[1]); c.lineTo(-.02, .1); c.closePath(); c.fillStyle = P.mouth; c.fill();
    c.save(); c.rotate(dn - .05); const q = lerp(.5, .8, j) + sn*.15; path(c, [[.06, .03], [q*.5, -.05 - jaw*.03], [q*.92, -.02], [q, .03], [q*.5, .08]]); c.fillStyle = P.tongue; c.fill(); c.restore(); }
  c.save(); c.rotate(dn);
  const lowT = lerp(.05, .1, T); if (jaw > .08 || j > .4){ const n = Math.round(lerp(2, 9, j)); for (let i = 0; i < n; i++){ const xx = lerp(lerp(.4, .34, j), L[3][0]*.95, n > 1 ? i/(n - 1) : 1), h = lowT*(.75 + .35*((i*7) % 3)/2)*(j < .3 && i < n - 1 ? .5 : 1), yy = .035; c.beginPath(); c.moveTo(xx - .03, yy + .02); c.quadraticCurveTo(xx - .02, yy - h*.6, xx - .012, yy - h); c.quadraticCurveTo(xx + .018, yy - h*.4, xx + .03, yy + .02); c.closePath(); c.fillStyle = '#FFFBEA'; c.fill(); line(c, 3.5); } }
  path(c, L); c.fillStyle = lg(c, 0, -.02, 0, .26, [[0, mix(P.belly, P.side, .25)], [1, P.belly]]); c.fill(); line(c, 5); c.restore();
  // sabers of the far side
  const saber = (dx, dark) => { if (F <= .01) return; const x = .5 + sn*.17 + dx, y = .05, l = lerp(.06, .5, F), w = lerp(.03, .075, F); c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-w, -.06); c.quadraticCurveTo(-w*1.15, l*.55, -w*.15 - l*.05, l); c.quadraticCurveTo(w*.62, l*.5, w*.8, -.06); c.closePath(); c.fillStyle = dark ? '#D9C8A6' : lg(c, -w, 0, w, 0, [[0, '#FFFDF4'], [1, '#E6D5B2']]); c.fill(); line(c, 4.5);
    if (o.saw > 0 && !dark){ const n = 11; c.fillStyle = '#FFFDF4'; for (let i = 0; i < n; i++){ const u = .12 + .8*i/n, r = o.saw*l*.034, xl = lerp(-w, -w*.15 - l*.05, u*u) - w*.12*Math.sin(u*Math.PI), xr = lerp(w*.8, -w*.15 - l*.05, u*u) + w*.04*Math.sin(u*Math.PI); for (const [q, d] of [[xl, -1], [xr, 1]]){ c.beginPath(); c.moveTo(q, l*u - l*.036); c.lineTo(q + d*r*1.6, l*u); c.lineTo(q, l*u + l*.036); c.closePath(); c.fill(); line(c, 3); } } }
    c.restore(); };
  c.save(); c.rotate(up); saber(.07, true); c.restore();
  // skull
  c.save(); c.rotate(up);
  if (T > .02 && (jaw > .08 || j > .4)) for (let i = 0; i < 10; i++){ const xx = lerp(.33, U[7][0] + .03, i/9), h = lerp(.03, .19, T)*(.68 + .45*((i*5) % 4)/3)*(i > 8 ? .7 : 1), yy = .03; c.beginPath(); c.moveTo(xx - .036, yy - .04); c.quadraticCurveTo(xx - .03, yy + h*.5, xx - .035*T - .012, yy + h); c.quadraticCurveTo(xx + .018, yy + h*.45, xx + .032, yy - .04); c.closePath(); c.fillStyle = '#FFFDF2'; c.fill(); line(c, 3.5); if (o.glow) { c.save(); c.globalAlpha = o.glow*.6; c.fillStyle = '#FFC24A'; c.fill(); c.restore(); } }
  path(c, U); c.fillStyle = lg(c, 0, -.55, 0, .12, [[0, P.back], [.45, P.side], [1, mix(P.side, P.light, .6)]]); c.fill();
  c.save(); path(c, U); c.clip();
  // muzzle (cream), cheek light, lip, stripes
  c.fillStyle = P.belly; c.globalAlpha = lerp(1, .85, j); path(c, lp2([[.2, .13], [.28, -.06], [.44, -.15], [.6, -.13], [.72, 0], [.6, .16], [.3, .22]], [[-.1, .14], [.1, .0], [.5, -.05], [.96, -.07], [1.16, .06], [.9, .16], [.3, .18]], j).map(p => [p[0] + sn*.19*clamp((p[0] - .2)/.4), p[1]])); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = P.stripe; c.lineCap = 'round'; for (const [x, y, x2, y2, w] of [[-.1, -.56, -.04, -.38, .05], [.06, -.62, .08, -.42, .055], [.22, -.6, .19, -.43, .048]]){ c.lineWidth = w; c.beginPath(); c.moveTo(lerp(x, x + .02, j), y); c.lineTo(x2, lerp(y2, y2 - .02, j)); c.stroke(); } for (const [x, y, x2, y2] of [[-.36, -.2, -.18, -.17], [-.34, -.04, -.17, -.05]]){ c.lineWidth = .045; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); }
  if (j > .3){ c.globalAlpha = (j - .3)*.9; c.lineWidth = .05; for (const [x, y, x2, y2] of [[.52, -.56, .54, -.37], [.72, -.52, .73, -.34], [.9, -.44, .9, -.29]]){ c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); } c.globalAlpha = .16*j; c.fillStyle = '#3A1008'; path(c, [[.5, -.27], [.76, -.2], [.72, -.09], [.5, -.09]]); c.fill(); c.globalAlpha = 1; }
  c.restore(); path(c, U); line(c, 5);
  // nose / nostril, mouth line
  const catN = 1 - clamp((j - .55)/.35)*(o.noseKeep ? 0 : 1);
  if (catN > .02){ c.save(); c.globalAlpha *= catN; c.translate(nose[0], nose[1]); c.rotate(.35); path(c, [[-.075, -.035], [.0, -.055], [.05, -.02], [.02, .035], [-.045, .02]]); c.fillStyle = P.nose; c.fill(); line(c, 4); c.restore(); }
  if (j > .5){ c.fillStyle = INK; c.globalAlpha = clamp((j - .5)*2)*(1 - catN*.9); c.beginPath(); c.ellipse(.96, -.2, .026, .015, -.5, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (jaw < .06 && j < .5){ c.beginPath(); c.moveTo(nose[0] - .03, nose[1] + .04); c.quadraticCurveTo(nose[0] - .05, .07, lerp(.36, .3, j) + sn*.1, .06); c.quadraticCurveTo(.27 + sn*.08, .05, .24 + sn*.08, .01); line(c, 4.5); }
  // eye
  const er = lerp(.128, .094, j)*(o.eyeS || 1), ey = o.eye || 'n', lk = o.look || [.25, 0]; c.save(); c.translate(eX, eY);
  if (ey === 'happy' || ey === 'shut'){ c.beginPath(); if (ey === 'happy') c.arc(0, er*.4, er*.95, Math.PI*1.12, Math.PI*1.88); else { c.moveTo(-er, 0); c.quadraticCurveTo(0, er*.7, er, 0); } line(c, 8); }
  else { const w = ey === 'wide' ? 1.16 : 1, hh = ey === 'wide' ? 1.16 : ey === 'flat' ? .92 : 1; c.beginPath(); c.ellipse(0, 0, er*w, er*hh, 0, 0, TAU); c.fillStyle = rg(c, 0, 0, er*.1, er*1.1, [[0, mix(P.eye, '#FFFFFF', .45)], [1, P.eyeD]]); c.fill(); line(c, 5);
    if (ey === 'cross'){ c.beginPath(); c.moveTo(-er*.5, -er*.5); c.lineTo(er*.5, er*.5); c.moveTo(er*.5, -er*.5); c.lineTo(-er*.5, er*.5); line(c, 7); }
    else { c.save(); c.beginPath(); c.ellipse(0, 0, er*w, er*hh, 0, 0, TAU); c.clip(); c.fillStyle = '#120C18'; c.beginPath(); c.ellipse(lk[0]*er*.36, lk[1]*er*.36, er*(o.pupil ?? (ey === 'wide' ? .62 : lerp(.34, .24, j))), er*(ey === 'wide' ? .7 : .8), 0, 0, TAU); c.fill();
      c.fillStyle = '#FFF'; c.beginPath(); c.arc(-er*.34, -er*.4, er*.27, 0, TAU); c.fill(); c.beginPath(); c.arc(er*.36, er*.36, er*.12, 0, TAU); c.fill();
      const lid = ey === 'flat' ? .5 : (o.blink || 0); if (lid > 0){ c.fillStyle = mix(P.side, P.back, .6); c.fillRect(-er*1.3, -er*1.3, er*2.6, er*2.6*lid); c.beginPath(); c.moveTo(-er*1.3, -er*1.3 + er*2.6*lid); c.lineTo(er*1.3, -er*1.3 + er*2.6*lid); line(c, 5); } c.restore(); } }
  if (ey === 'angry' || (o.brow || 0) > 0){ c.beginPath(); c.moveTo(-er*1.35, -er*1.35); c.quadraticCurveTo(er*.2, -er*1.35, er*1.45, -er*.35); c.lineTo(er*1.3, -er*.05); c.quadraticCurveTo(0, -er*.85, -er*1.25, -er*.85); c.closePath(); c.fillStyle = mix(P.back, P.stripe, .55); c.fill(); line(c, 3.5); }
  c.restore(); saber(0, false); c.restore();
  ear(lerp(-.1, -.12, j), lerp(-.44, -.42, j), lerp(-.18, -.35, j), false);
  c.restore(); }
// whiskers go on top of the inked sprite, so they stay thin
function whiskers(c, hl, a, o = {}){ if (a <= .02) return; const t = o.t || 0, j = o.j || 0, x = lerp(.48, .86, j) + (o.snout || 0)*.17; c.save(); c.scale(hl, hl); c.rotate(-(o.jaw || 0)*.3); c.globalAlpha *= a; for (let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(x, -.03 + k*.035); c.quadraticCurveTo(x + .2, -.07 + k*.06, x + .4, -.13 + k*.13 + Math.sin(t*2.4 + k)*.012); line(c, 7, INK, .55); line(c, 3.4, '#FFFFFF'); } c.restore(); }

function ik(a, b, l1, l2, bend){ let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6; const m = (l1 + l2)*.999; if (d > m){ dx *= m/d; dy *= m/d; d = m; } const q = (l1*l1 - l2*l2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, l1*l1 - q*q)); return [a[0] + dx/d*q + dy/d*h*bend, a[1] + dy/d*q - dx/d*h*bend]; }
// m: {wild (coat), legs (longer), bulk (deeper chest, sloping back), fang, saw, tail (1 = bobtail), snout} all 0..1
function catGeom(o){ const m = o.m || {}, cr = o.crouch || 0, lk = m.legs || 0, B = m.bulk || 0, t = o.t || 0, wig = (o.wig || 0)*Math.sin(t*26)*16, br = Math.sin(t*2.6)*3;
  const Hs = lerp(300, 318, B) + lk*105 - cr*(128 + lk*60), Hh = lerp(292, 262, B) + lk*92 - cr*(48 + lk*40);
  const N = [[-270 + wig, -Hh + 74, 10, 10], [-246 + wig, -Hh + 70, 52, 60], [-176 + wig, -Hh + 66, 78, 92], [-60, -(Hh*.62 + Hs*.38) + 66 + br, 74, 84], [60, -(Hh*.3 + Hs*.7) + 68 + br, 78, lerp(92, 112, B)], [150, -Hs + 70 + br, 88, lerp(104, 128, B)], [214, -Hs + 34 + cr*16, 80, 90], [258, -Hs - 14 + cr*34, 68, 70]];
  return {Hs, Hh, N, wig, J: [262 + cr*26, -Hs - 36 + cr*42 + br]}; }
function cat(c, x, y, s, o = {}){ const m = o.m || {}, P = pal(CC, o.to || HOMO, m.wild || 0), t = o.t || 0, G = catGeom(o), dir = o.dir || 1, hl = lerp(300, 262, m.bulk || 0);
  c.save(); c.translate(x, y); if (o.rot){ c.translate(0, -180*s); c.rotate(o.rot); c.translate(0, 180*s); } c.scale(s*dir, s*(o.sq || 1));
  if (!o.noShadow) shadow(c, 0, 4, 330, .22);
  const hr = (o.headRot || 0) + Math.sin(t*1.8)*.02, hp = {t, P, jaw: o.jaw, eye: o.eye, look: o.look, ears: lerp(1, .5, m.wild || 0), earRot: o.earRot, fang: m.fang, saw: m.saw, snout: m.snout, blink: o.blink, pupil: o.pupil, brow: o.brow};
  const at = (g, fn) => { g.save(); g.translate(G.J[0], G.J[1]); g.rotate(hr); fn(g); g.restore(); };
  const draw = g => { const tb = tube(G.N), wk = o.walk || 0, ph = o.ph ?? t*10, lk = m.legs || 0;
    // tail
    const tl = lerp(1, .28, m.tail || 0), tw = (o.tail ?? Math.sin(t*2.3)*.35), R = [-252 + G.wig, -G.Hh + 48], low = o.crouch || 0, TN = [[R[0] + 30, R[1] + 10, 26, 26], [R[0] - 60*tl, R[1] - 6 + 30*low, 24, 24], [R[0] - 128*tl, R[1] - 70*tl + 90*low, 22, 22], [R[0] - 140*tl - tw*34, R[1] - 168*tl + 150*low, 20, 20], [R[0] - 96*tl - tw*96, R[1] - 252*tl + 170*low, 17, 17], [R[0] - 78*tl - tw*116, R[1] - 276*tl + 170*low, 5, 5]], tt = tube(TN);
    tt.outline(g); g.fillStyle = P.side; g.fill(); g.save(); tt.outline(g); g.clip(); g.fillStyle = P.stripe; for (let i = 0; i < 6; i++){ tt.band(g, -1.4, 1.4, .3 + i*.11, .345 + i*.11); g.fill(); } g.restore(); tt.outline(g); line(g, 5);
    // legs: hip/shoulder → knee/elbow → hock/wrist → paw
    const leg = (hx, hy, fx, near, front, off) => { const p = ph + off, F = [fx + Math.sin(p)*78*wk, -Math.max(0, Math.cos(p))*46*wk], w = lerp(48, 54, m.bulk || 0)*(front ? .92 : 1), col = near ? P.side : P.dark, k = 1 + lk*.38;
      const A = front ? [F[0] - 4 - (o.crouch || 0)*26, F[1] - 52 + (o.crouch || 0)*22] : [F[0] - 30, F[1] - 84*k], K = ik([hx, hy], A, (front ? 104 : 112)*k, (front ? 96 : 108)*k, front ? -1 : 1); if (K[1] > -w*.66) K[1] = -w*.66;
      const segs = [[[hx, hy], K, w*(front ? 1.75 : 2.2), w*1.3], [K, A, w*1.28, w*.86], [A, [F[0], F[1] - 22], w*.86, w*.82]];
      if (near){ for (const q of segs.slice(front ? 0 : 0)){ seg(g, ...q); line(g, 10); } }
      g.fillStyle = col; for (const q of segs){ seg(g, ...q); g.fill(); }
      g.beginPath(); g.ellipse(F[0] + 16, F[1] - 19, w*.78, w*.42, 0, 0, TAU); g.fillStyle = near ? P.belly : mix(P.belly, P.dark, .45); g.fill(); line(g, 5); for (const d of [6, 26]){ g.beginPath(); g.moveTo(F[0] + d + 8, F[1] - 18); g.lineTo(F[0] + d + 11, F[1] - 6); line(g, 3.5); }
      if (near){ g.fillStyle = P.stripe; g.globalAlpha = .9*(1 - (m.wild || 0)*.6); for (const [q, v] of front ? [[1, .25], [1, .62]] : [[1, .3], [1, .7]]){ const [a, b] = segs[q], u = [lerp(a[0], b[0], v), lerp(a[1], b[1], v)], an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.save(); g.translate(u[0], u[1]); g.rotate(an); g.beginPath(); g.ellipse(0, w*.28, 8, w*.34, 0, 0, TAU); g.fill(); g.restore(); } g.globalAlpha = 1; }
      return segs; };
    const hipY = -G.Hh + 92, shY = -G.Hs + 104;
    leg(-160 + G.wig, hipY, -128, false, false, Math.PI); leg(168, shY, 206, false, true, 0);
    tb.outline(g); g.fillStyle = lg(g, 0, -G.Hs - 20, 0, -100, [[0, P.back], [.42, P.side], [1, P.side]]); g.fill();
    g.save(); tb.outline(g); g.clip(); tb.band(g, .5, 1.4); g.fillStyle = P.belly; g.fill(); g.fillStyle = P.stripe; g.globalAlpha = 1 - (m.wild || 0)*.55;
    for (let i = 0; i < 7; i++){ const u = .2 + i*.1, a = tb.at(u, -1.2), b = tb.at(u + .035, -1.2), e = tb.at(u + .03, .06 + .12*(i % 2)); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...tb.at(u - .004, -.4), ...e); g.quadraticCurveTo(...tb.at(u + .05, -.4), ...b); g.closePath(); g.fill(); }
    if (m.wild > .2){ g.globalAlpha = m.wild*.5; const r = rng(31); for (let i = 0; i < 26; i++){ const q = tb.at(.12 + r()*.8, -.8 + r()*1.1); g.beginPath(); g.ellipse(q[0], q[1], 9 + r()*7, 6 + r()*4, r(), 0, TAU); g.fill(); } } g.restore(); tb.outline(g); line(g, 5);
    leg(-186 + G.wig, hipY, -176, true, false, 0); leg(136, shY, 158, true, true, Math.PI);
    // the haunch and the shoulder melt into the body (cover the leg outline at the top)
    for (const [cx, cy, rx, ry] of [[-190 + G.wig, hipY - 22, 62, 56], [134, shY - 26, 52, 54]]){ g.fillStyle = rg(g, cx, cy, 10, Math.max(rx, ry), [[0, P.side], [.5, P.side], [1, mix(P.side, P.side, 0) + '00']]); g.beginPath(); g.ellipse(cx, cy, rx*1.25, ry*1.25, 0, 0, TAU); g.fill(); }
    at(g, () => head(g, hl, hp)); };
  if (o.raw) draw(c); else { inked(c, draw, {w: o.w || 7}); at(c, () => whiskers(c, hl, 1 - .4*(m.wild || 0), {t, jaw: o.jaw, snout: m.snout})); }
  c.restore(); }

// ---------------------------------------------------------------- the cat Mauricio holds (front view, in MAU.mauBust units), staring at you
function heldCat(t, stare = 0, o = {}){ return g => { const P = CC; g.save(); g.lineJoin = g.lineCap = 'round'; const L = (w = 9) => line(g, w*1.0, '#17120F');
  g.beginPath(); g.moveTo(-120, 372); g.bezierCurveTo(-240, 420, -250, 520, -176, 566 + Math.sin(t*2.2)*14); g.lineWidth = 52; g.strokeStyle = '#17120F'; g.stroke(); g.lineWidth = 38; g.strokeStyle = P.side; g.stroke();
  path(g, [[-150, 300], [-196, 372], [-120, 452], [0, 470], [120, 452], [196, 372], [150, 300], [0, 262]]); g.fillStyle = lg(g, 0, 260, 0, 470, [[0, P.side], [1, P.back]]); g.fill(); L(); path(g, [[-70, 330], [-84, 400], [0, 452], [84, 400], [70, 330], [0, 306]]); g.fillStyle = P.belly; g.fill();
  g.fillStyle = P.stripe; for (const d of [-1, 1]) for (const [x, y, a] of [[150, 350, .5], [140, 396, .3]]){ g.save(); g.translate(d*x, y); g.rotate(d*a); g.beginPath(); g.ellipse(0, 0, 30, 9, 0, 0, TAU); g.fill(); g.restore(); }
  g.translate(0, 196); g.rotate(Math.sin(t*1.7)*.045*(1 - stare)); const k = 1.08; g.scale(k, k);
  for (const d of [-1, 1]){ g.save(); g.scale(d, 1); path(g, [[34, -66], [62, -142], [84, -152], [118, -84], [112, -22]]); g.fillStyle = P.side; g.fill(); L(); path(g, [[56, -68], [74, -122], [98, -80], [94, -44]]); g.fillStyle = P.earIn; g.fill(); g.restore(); }
  const HD = [[0, -92], [66, -84], [116, -34], [126, 22], [92, 74], [0, 94], [-92, 74], [-126, 22], [-116, -34], [-66, -84]]; path(g, HD); g.fillStyle = lg(g, 0, -92, 0, 94, [[0, P.back], [.45, P.side], [1, P.light]]); g.fill(); L();
  g.save(); path(g, HD); g.clip(); g.fillStyle = P.belly; g.beginPath(); g.ellipse(0, 70, 66, 50, 0, 0, TAU); g.fill(); g.strokeStyle = P.stripe; g.lineWidth = 13; for (const x of [-30, 0, 30]){ g.beginPath(); g.moveTo(x, -98); g.lineTo(x*.8, -56); g.stroke(); } g.lineWidth = 10; for (const d of [-1, 1]) for (const y of [12, 40]){ g.beginPath(); g.moveTo(d*128, y); g.lineTo(d*96, y - 3); g.stroke(); } g.restore();
  for (const d of [-1, 1]){ const x = d*51, y = -10, r = 34 + stare*8; g.beginPath(); g.ellipse(x, y, r, r*lerp(.94, 1.02, stare), 0, 0, TAU); g.fillStyle = rg(g, x, y, 4, r, [[0, '#EDFFA8'], [1, P.eyeD]]); g.fill(); L(8); g.fillStyle = '#120C18'; g.beginPath(); g.ellipse(x + (1 - stare)*Math.sin(t*1.3)*7, y + 1, lerp(13, 6, stare), r*.78, 0, 0, TAU); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(x - 11, y - 13, 8, 0, TAU); g.fill();
    if (stare > 0){ g.save(); g.beginPath(); g.ellipse(x, y, r + 2, r + 2, 0, 0, TAU); g.clip(); g.translate(x, y - r); g.rotate(-d*.34); g.fillStyle = P.back; g.fillRect(-70, -40, 140, 40 + 21*stare); g.fillStyle = '#17120F'; g.fillRect(-70, 21*stare - 3, 140, 8); g.restore(); } }
  path(g, [[-14, 34], [0, 30], [14, 34], [0, 50]]); g.fillStyle = P.nose; g.fill(); L(6); g.beginPath(); g.moveTo(0, 50); g.quadraticCurveTo(-4, 66, -26, 62); g.moveTo(0, 50); g.quadraticCurveTo(4, 66, 26, 62); L(6.5);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(d*46, 42 + i*11); g.lineTo(d*146, 26 + i*22); g.strokeStyle = 'rgba(23,18,15,.5)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#FFF'; g.lineWidth = 4; g.stroke(); }
  g.restore(); }; }
// a tiny cat for the pile on the scale
function mini(c, x, y, r, k){ const a = [CC.side, '#F28C33', '#FFBC6B'][k % 3]; c.save(); c.translate(x, y); if (k % 2) c.scale(-1, 1); c.beginPath(); c.ellipse(0, 0, r*1.35, r*.95, 0, 0, TAU); c.moveTo(r*1.9, -r*.7); c.arc(r*1.1, -r*.7, r*.8, 0, TAU); c.moveTo(r*.45, -r*1.1); c.lineTo(r*.6, -r*2); c.lineTo(r*1.15, -r*1.4); c.lineTo(r*1.65, -r*1.95); c.lineTo(r*1.8, -r*1); c.closePath(); c.lineWidth = r*.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = a; c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(r*1.4, -r*.8, r*.17, 0, TAU); c.arc(r*.95, -r*.8, r*.17, 0, TAU); c.fill(); c.restore(); }

// ---------------------------------------------------------------- the 4 problem slots (screen px). o: on [4], done [4], in, out, y
function slots(c, t, o){ if (t < o.in || t > o.out + .6) return; const lw = 8; full(c, () => { const out = easeIn(tin(t, o.out, o.out + .5));
  for (let i = 0; i < 4; i++){ const u = popIn(t, o.in + i*.07, .3); if (u <= 0) continue; const on = t >= o.on[i], done = t >= o.done[i], cur = on && !done, sc = u*(1 + .14*bump(t, o.on[i], .3) + .22*bump(t, o.done[i], .3)); c.save(); c.translate(540 + (i - 1.5)*176, (o.y || 190) - out*420 + Math.sin(t*2 + i)*3); c.scale(sc, sc);
    if (cur){ c.shadowColor = 'rgba(255,160,40,.95)'; c.shadowBlur = 44; } c.beginPath(); c.roundRect(-68, -68, 136, 136, 30); c.fillStyle = done ? lg(c, 0, -68, 0, 68, [[0, '#7DF08C'], [1, '#22A946']]) : cur ? lg(c, 0, -68, 0, 68, [[0, '#FFD460'], [1, '#FF8A1E']]) : 'rgba(255,255,255,.9)'; c.fill(); c.shadowBlur = 0; c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    if (done){ const k = tin(t, o.done[i], o.done[i] + .2); c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-32, 2); c.lineTo(-9, 27); if (k > .5) c.lineTo(lerp(-9, 34, (k - .5)*2), lerp(27, -29, (k - .5)*2)); c.lineWidth = 18; c.strokeStyle = '#FFF'; c.stroke(); }
    else { c.font = '900 84px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cur ? '#FFF' : 'rgba(36,31,51,.5)'; c.fillText(String(i + 1), 0, 6); } c.restore(); } }); }

// ---------------------------------------------------------------- effects (screen px unless the camera is applied)
const GOLD = [[0, '#FFF3B0'], [.5, '#FFC93C'], [1, '#FF8A1E']], GREEN = [[0, '#E6FFE0'], [.5, '#6DF07C'], [1, '#22A946']], REDP = [[0, '#FFC2B4'], [.5, '#FF6A55'], [1, '#D9241A']], WHITE = [[0, '#FFFFFF'], [1, '#DCE6F2']];
function num(c, txt, x, y, size, u = 1, o = {}){ if (u <= 0) return; const sc = o.flat ? 1 : .4 + .6*u; c.save(); c.globalAlpha *= clamp(u*3)*(o.a ?? 1); c.translate(x, y); c.scale(sc, sc); if (o.rot) c.rotate(o.rot); let z = size; const f = q => `900 ${q}px "Inter Display", Inter, sans-serif`; c.font = f(z); const w = c.measureText(txt).width; if (w > (o.max || 940)){ z *= (o.max || 940)/w; c.font = f(z); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = z*.12; c.shadowOffsetY = z*.06; c.strokeStyle = INK; c.lineWidth = z*.17; c.strokeText(txt, 0, 0); c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = lg(c, 0, -z*.4, 0, z*.4, o.pal || GOLD); c.fillText(txt, 0, 0); c.restore(); }
function ring(c, x, y, t, t0, R = 260, col = '255,255,255', d = .5, w = 16){ const u = (t - t0)/d; if (u < 0 || u > 1) return; c.save(); c.strokeStyle = `rgba(${col},${.95*(1 - u)})`; c.lineWidth = (w*(1 - u) + 2)*px(c); c.beginPath(); c.arc(x, y, R*easeOut(u) + 1, 0, TAU); c.stroke(); c.restore(); }
function sparks(c, x, y, t, t0, n = 10, spread = 220, col = '255,225,120', seed = 3, size = 1){ const u = (t - t0)/.6; if (u < 0 || u > 1) return; const r = rng(seed), k = px(c)*size; c.save(); c.fillStyle = `rgba(${col},${1 - u})`; for (let i = 0; i < n; i++){ const a = r()*TAU, d = spread*(.4 + .6*r())*easeOut(u), R = (12 + r()*14)*(1 - u*.5)*k; c.beginPath(); for (let q = 0; q < 8; q++){ const rr = q % 2 ? R*.3 : R, an = q*Math.PI/4; c.lineTo(x + Math.cos(a)*d + Math.cos(an)*rr, y + Math.sin(a)*d + Math.sin(an)*rr); } c.closePath(); c.fill(); } c.restore(); }
function cloud(c, col, a, fn, w = 6){ const [r, g, b] = col.split(',').map(Number); c.save(); c.globalAlpha *= clamp(a); inked(c, q => { q.fillStyle = `rgb(${col})`; fn(q); }, {w, col: `rgb(${Math.round(r*.6)},${Math.round(g*.55)},${Math.round(b*.55)})`}); c.restore(); }
function dust(c, x, y, t, t0, n = 9, spread = 420, col = '246,228,196', seed = 7, h = 1, T = .85){ const u = (t - t0)/T; if (u < 0 || u > 1) return; const r = rng(seed), q = spread/420; cloud(c, col, u < .5 ? .96 : .96*(1 - (u - .5)/.5), g => { for (let i = 0; i < n; i++){ const dir = (i/(n - 1) - .5)*2, d = spread*(.5 + .5*r())*easeOut(u), R = (74 + r()*62)*(1 - .62*u)*q*(.55 + .45*Math.min(1, u*6)); g.beginPath(); g.arc(x + dir*d, y - (12 + r()*70*easeOut(u) + (1 - Math.abs(dir))*24)*q*h, R*(.6 + .4*h), 0, TAU); g.fill(); } }); }
function puff(c, x, y, t, t0, R = 200, n = 10, col = '255,255,255', seed = 5){ const u = (t - t0)/.46; if (u < 0 || u > 1) return; const r = rng(seed); cloud(c, col, u < .55 ? 1 : 1 - (u - .55)/.45, g => { for (let i = 0; i < n; i++){ const a = i/n*TAU + r()*.5, d = R*(.15 + .95*easeOut(u)); g.beginPath(); g.arc(x + Math.cos(a)*d, y + Math.sin(a)*d*.85, R*(.62*(1 - easeOut(u)) + .025)*(.75 + .5*r()), 0, TAU); g.fill(); } if (u < .3){ g.beginPath(); g.arc(x, y, R*.8*(1 - u*1.6), 0, TAU); g.fill(); } }, 7); }
function cracks(c, x, y, s, a, col = 'rgba(70,30,16,.8)'){ if (a <= 0) return; c.save(); c.translate(x, y); c.scale(s, s*.36); c.globalAlpha *= clamp(a); c.strokeStyle = col; c.lineWidth = 10; c.lineCap = c.lineJoin = 'round'; for (const p of [[[0, 0], [-90, -30], [-170, 30], [-300, 0]], [[0, 0], [90, 50], [190, 10], [310, 60]], [[0, 0], [-40, 100], [-130, 150]], [[0, 0], [40, -90], [140, -130]], [[0, 0], [60, 130], [30, 220]], [[0, 0], [-70, -110], [-180, -140]]]){ c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); } c.restore(); }
function radial(c, t, a, o = {}){ if (a <= 0) return; full(c, () => { const r = rng(o.seed || 4), cx = o.x ?? 540, cy = o.y ?? 900; c.globalAlpha = clamp(a); c.lineCap = 'round'; for (let i = 0; i < 46; i++){ const an = r()*TAU, r0 = (o.r || 420) + r()*260 + ((t*900 + i*77) % 90), r1 = r0 + 300 + r()*600; c.strokeStyle = o.col || 'rgba(255,255,255,.8)'; c.lineWidth = 3 + r()*8; c.beginPath(); c.moveTo(cx + Math.cos(an)*r0, cy + Math.sin(an)*r0); c.lineTo(cx + Math.cos(an)*r1, cy + Math.sin(an)*r1); c.stroke(); } }); }
function falling(c, x, y0, w, a, col = 'rgba(110,80,60,.5)', seed = 6){ if (a <= 0) return; const r = rng(seed); c.save(); c.globalAlpha *= clamp(a); c.lineCap = 'round'; c.strokeStyle = col; for (let i = 0; i < 14; i++){ const xx = x + (i/13 - .5)*w + (r() - .5)*30, L = 140 + r()*280, yy = y0 - r()*180; c.lineWidth = 6 + r()*8; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy - L); c.stroke(); } c.restore(); }
const flash = (c, t, t0, a = .5, d = .22, col = '255,255,255') => { if (t < t0) return; const k = a*(1 - (t - t0)/d); if (k > 0) full(c, () => { c.fillStyle = `rgba(${col},${k})`; c.fillRect(0, 0, W, H); }); };
const vig = (c, a = .4, col = '40,18,8') => full(c, () => { c.fillStyle = rg(c, 540, 930, 460, 1260, [[0, `rgba(${col},0)`], [1, `rgba(${col},${a})`]]); c.fillRect(0, 0, W, H); });
const rays = (c, t, a, b, o = {}) => full(c, () => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.translate(o.x ?? 540, o.y ?? 900); c.rotate(t*.12); c.fillStyle = b; for (let i = 0; i < 14; i++){ c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i/14*TAU)*2200, Math.sin(i/14*TAU)*2200); c.lineTo(Math.cos((i + .5)/14*TAU)*2200, Math.sin((i + .5)/14*TAU)*2200); c.closePath(); c.fill(); } });
function confetti(c, t, t0, seed = 77){ const u = tin(t, t0, t0 + .7); if (u <= 0 || u >= 1) return; full(c, () => { const r = rng(seed); for (let i = 0; i < 46; i++){ const x = 540 + (r() - .5)*900*easeOut(u), y = 200 + (r()*620 - 180)*easeOut(u) + 620*u*u; c.save(); c.translate(x, y); c.rotate(r()*6 + u*8); c.fillStyle = ['#FFC93C', '#5CF26A', '#FF8A1E', '#FFFFFF', '#6FC6F2'][i % 5]; c.globalAlpha = 1 - u; c.fillRect(-11, -6, 22, 12); c.restore(); } }); }
// a hand-lettered tag with a pointer line (screen px or world px; size in local units)
function tag(c, txt, x, y, size, u, o = {}){ if (u <= 0) return; c.save(); c.globalAlpha *= clamp(u*3); if (o.to){ c.beginPath(); c.moveTo(x, y); c.lineTo(lerp(x, o.to[0], clamp(u)), lerp(y, o.to[1], clamp(u))); line(c, 12); line(c, 6, o.col || '#FFF'); c.beginPath(); c.arc(o.to[0], o.to[1], 11*px(c), 0, TAU); c.fillStyle = o.col || '#FFF'; if (u > .8) c.fill(); } c.translate(x, y); c.scale(.5 + .5*u, .5 + .5*u); if (o.rot) c.rotate(o.rot); c.font = `900 ${size}px "Inter Display", Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(txt).width + size*.8; c.beginPath(); c.roundRect(-w/2, -size*.72, w, size*1.44, size*.4); c.fillStyle = o.bg || '#FFFFFF'; c.fill(); line(c, 7); c.fillStyle = o.fg || INK; c.fillText(txt, 0, size*.05); c.restore(); }

window.CH = {inked, ghost, cat, catGeom, head, whiskers, heldCat, mini, slots, num, ring, sparks, dust, puff, cloud, cracks, radial, falling, flash, vig, rays, confetti, tag, shadow, line, px, full, ik, pal, CC, HOMO, REX, GOLD, GREEN, REDP, WHITE, INK, lg, rg, clamp, lerp, ease, easeOut, easeIn, backOut, tin, popIn, bump, lp2, UC, UR, LC, LR};
})();
