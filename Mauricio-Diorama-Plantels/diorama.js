'use strict';
// =====================================================================
//  MAURICIO DIORAMA PLANTELS — template pack for calm "world" explainers
//
//  A second animation type on top of Mauricio New Plantels (same rig,
//  same player, same renderer). Instead of fast talking-head cut-outs,
//  the story happens inside ONE continuous world (a kitchen, the inside
//  of a cell, an eye...). Mauricio is a character walking around in it,
//  not a corner badge. The camera drifts slowly, the narration is calm,
//  and each phrase gets a 2–3 word HEADLINE at the top with one red word.
//
//  Load it from a video script:
//    VIDEO({ use:['../Mauricio-Diorama-Plantels/diorama.js', 'characters.js'],
//            headlines:true, quietCuts:true, shots:[ {tpl:'world', ...}, ... ] })
//
//  Templates:  world · dive · split · evidence
//  Registries: DIO.SET (backgrounds), DIO.ART (characters and objects).
//  A video adds its own characters with DIO.art('name', fn) in its own file.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, fitSize, glow, rr, icon, IMG, bg: fxBg} = FX;

// ---------------------------------------------------------------- fonts used only by this pack
const FONT_MONO = '"Special Elite", "Courier New", monospace';
const FONT_SERIF = '"Playfair Black", Georgia, serif';
window.PACK_WAIT = window.PACK_WAIT || [];
for (const [fam, file] of [['Special Elite', 'fonts/SpecialElite.ttf'], ['Playfair Black', 'fonts/PlayfairBlack.ttf']]){
  try { const f = new FontFace(fam, `url(${file})`); document.fonts.add(f); window.PACK_WAIT.push(f.load().catch(() => {})); } catch (e) {}
}

// ---------------------------------------------------------------- palette
const PAL = {
  ink:'#1C1A18',          // headline words
  inkStroke:'#FFFFFF',    // outline around dark headline words
  hot:'#EB4A1E',          // the red keyword
  tag:'#121212',          // info tag box
  tagText:'#F4F1EA',
  dot:'#F3E24B',          // tag pointer dot
  arrow:'#F3E94F',        // flow arrows
  ring:'#D7261E',         // highlight circle
};

const DIO = {SET:{}, ART:{}, PAL, FONT_MONO, FONT_SERIF};
DIO.set = (name, fn) => { DIO.SET[name] = fn; };
DIO.art = (name, fn) => { DIO.ART[name] = fn; };

// ---------------------------------------------------------------- small helpers
const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
function beatsOf(list, lt){ let cur = null; for (const b of list || []) if (lt >= b[0]) cur = b; return cur; }
// smooth path through points (Catmull-Rom), sampled
function spline(pts, n = 18){
  if (pts.length < 3) { const S = []; for (let j = 0; j <= n; j++) S.push(lerp2(pts[0], pts[pts.length - 1], j/n)); return S; }
  const S = [];
  for (let i = 0; i < pts.length - 1; i++){
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++){ const u = j/n, u2 = u*u, u3 = u2*u;
      S.push([0, 1].map(k => .5*((2*p1[k]) + (-p0[k] + p2[k])*u + (2*p0[k] - 5*p1[k] + 4*p2[k] - p3[k])*u2 + (-p0[k] + 3*p1[k] - 3*p2[k] + p3[k])*u3))); }
  }
  S.push(pts[pts.length - 1]); return S;
}
function pathLen(S){ let L = 0; for (let i = 1; i < S.length; i++) L += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); return L; }
function cut(S, k){ // first k (0..1) of a sampled path
  const L = pathLen(S)*k; let acc = 0; const out = [S[0]];
  for (let i = 1; i < S.length; i++){ const d = Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]);
    if (acc + d >= L){ const f = d ? (L - acc)/d : 0; out.push(lerp2(S[i - 1], S[i], f)); return out; } acc += d; out.push(S[i]); }
  return out;
}
function poly(c, S){ c.beginPath(); S.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }

// ---------------------------------------------------------------- camera
// cam: {from:[cx, cy, zoom], to:[cx, cy, zoom], at, dur}  — (cx, cy) is the world point at the centre of the screen.
// Default: a slow push-in of 6 % on the centre. `sway` adds a tiny hand-held drift (px).
// keys: [[t, cx, cy, zoom], ...] — the camera moves (eased) from key to key; a 5th item 'snap' jumps there instantly (a cut).
// punch: [t, ...] — a quick, crisp zoom-in kick (no blur, no shake) to wake the viewer up. punchAmt (default .09).
function camState(lt, d, cam = {}){
  if (cam.keys && cam.keys.length){
    const K = cam.keys; let i = 0; while (i < K.length - 1 && lt >= K[i + 1][0]) i++;
    const A = K[i], B = K[i + 1];
    if (!B || lt <= A[0] || B[4] === 'snap') return [A[1], A[2], A[3]];
    const k = (cam.ease === 'linear' ? x => x : ease)(prog(lt, A[0], B[0]));
    return [lerp(A[1], B[1], k), lerp(A[2], B[2], k), A[3]*Math.pow(B[3]/A[3], k)];
  }
  const from = cam.from || [540, 960, 1], to = cam.to || [from[0], from[1], from[2]*(1 + (cam.push ?? .06))];
  const k = (cam.ease === 'linear' ? x => clamp(x) : ease)(prog(lt, cam.at ?? 0, (cam.at ?? 0) + (cam.dur ?? d)));
  return [lerp(from[0], to[0], k), lerp(from[1], to[1], k), lerp(from[2], to[2], k)];
}
function punchAt(lt, cam = {}){
  let v = 0; for (const p of cam.punch || []){ const u = lt - p; if (u >= 0 && u < .45) v = Math.max(v, u < .07 ? easeOut(u/.07) : 1 - ease((u - .07)/.38)); }
  return 1 + (cam.punchAmt ?? .09)*v;
}
function applyCam(c, X, lt, d, cam = {}){
  const [cx, cy, z0] = camState(lt, d, cam), z = z0*punchAt(lt, cam), sw = cam.sway ?? 3;
  c.translate(W/2 + Math.sin(X.t*.7)*sw, H/2 + Math.cos(X.t*.53)*sw); c.scale(z, z); c.translate(-cx, -cy);
}

// ---------------------------------------------------------------- headline (2–3 words, top of screen)
// "DON'T *CUT IT*"  → stars make the red word(s). "|" forces a line break.
function headLines(c, str, size, maxW){
  const forced = String(str).split('|').map(x => x.trim());
  const lines = [];
  let hot = false;
  for (const fl of forced){
    const words = []; let cur = {t:'', hot};
    for (const ch of fl){
      if (ch === '*'){ hot = !hot; cur.hot = cur.hot || true; continue; }
      if (ch === ' '){ if (cur.t) words.push(cur); cur = {t:'', hot}; continue; }
      cur.t += ch; if (hot) cur.hot = true;
    }
    if (cur.t) words.push(cur);
    words.forEach(w => { w.t = w.t.toUpperCase(); });
    c.font = `900 ${size}px ${FONT}`;
    const width = ws => ws.reduce((a, w) => a + c.measureText(w.t).width, 0) + Math.max(c.measureText(' ').width, size*.3)*(ws.length - 1);
    if (forced.length === 1 && words.length > 1 && width(words) > maxW){ // balance into two lines
      let best = 1, bestD = 1e9; for (let i = 1; i < words.length; i++){ const d = Math.abs(width(words.slice(0, i)) - width(words.slice(i))); if (d < bestD){ bestD = d; best = i; } }
      lines.push(words.slice(0, best), words.slice(best));
    } else lines.push(words);
  }
  return lines;
}
function drawHead(c, str, lt, o = {}){
  if (!str) return;
  const k = easeBack(prog(lt, 0, .32)), a = clamp(lt/.12)*(o.alpha ?? 1); if (a <= 0) return;
  let size = o.size || 112; const maxW = o.maxW || 940;
  c.save(); c.font = `900 ${size}px ${FONT}`;
  let lines = headLines(c, str, size, maxW);
  const widest = Math.max(...lines.map(L => L.reduce((s, w) => s + c.measureText(w.t).width, 0) + Math.max(c.measureText(' ').width, size*.3)*(L.length - 1)));
  if (widest > maxW){ size *= maxW/widest; c.font = `900 ${size}px ${FONT}`; }
  const y0 = o.y ?? 250, lh = size*1.04, sp = Math.max(c.measureText(' ').width, size*.3);
  c.globalAlpha = a; c.translate(W/2, y0 + (lines.length - 1)*lh/2); c.scale(lerp(.86, 1, k), lerp(.86, 1, k)); c.translate(-W/2, -(y0 + (lines.length - 1)*lh/2));
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  lines.forEach((L, i) => {
    const tw = L.reduce((s, w) => s + c.measureText(w.t).width, 0) + sp*(L.length - 1);
    let x = W/2 - tw/2; const y = y0 + i*lh;
    for (const w of L){
      const ww = c.measureText(w.t).width;
      // soft drop shadow, then outline, then fill
      c.fillStyle = 'rgba(0,0,0,.28)'; c.fillText(w.t, x + 4, y + 7);
      c.lineWidth = size*.15; c.strokeStyle = w.hot ? OL : (o.stroke || PAL.inkStroke); c.strokeText(w.t, x, y);
      c.fillStyle = w.hot ? (o.hot || PAL.hot) : (o.ink || PAL.ink); c.fillText(w.t, x, y);
      x += ww + sp;
    }
  });
  c.restore();
}
function headAt(s, lt){
  if (s.heads){ const b = beatsOf(s.heads, lt); return b ? {str:b[1], lt:lt - b[0]} : null; }
  return s.head ? {str:s.head, lt:lt - (s.headAt ?? 0)} : null;
}

// ---------------------------------------------------------------- overlays: tags, rings, arrows
// tag: {text:'JAPAN · 2002', x, y (box centre), to:[px, py] (what it points at), at}
function drawTag(c, g, lt){
  const t0 = g.at ?? .4; if (lt < t0) return;
  const kl = easeOut(prog(lt, t0, t0 + .28)), kb = easeOut(prog(lt, t0 + .18, t0 + .42));
  c.save(); c.font = `400 ${g.size || 34}px ${FONT_MONO}`;
  const label = String(g.text).toUpperCase(), tw = c.measureText(label).width, bw = tw + 40, bh = (g.size || 34)*1.55;
  if (g.to){ // leader line from the box towards the point
    const [px, py] = g.to, sx = g.x, sy = g.y + (py > g.y ? bh/2 : -bh/2);
    const ex = lerp(sx, px, kl), ey = lerp(sy, py, kl);
    c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
    if (kl > .95){ c.fillStyle = PAL.dot; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 9, 0, TAU); c.fill(); c.stroke(); }
  }
  if (kb > 0){
    c.globalAlpha = kb; c.translate(g.x, g.y); c.scale(lerp(.8, 1, kb), lerp(.8, 1, kb));
    c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -bw/2 + 4, -bh/2 + 6, bw, bh, 8); c.fill();
    c.fillStyle = g.bg || PAL.tag; rr(c, -bw/2, -bh/2, bw, bh, 8); c.fill();
    c.fillStyle = g.color || PAL.tagText; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 2);
  }
  c.restore();
}
// ring: {x, y, r, at, dur, color, w} — a hand-drawn circle that draws itself
function drawRing(c, g, lt, X){
  const t0 = g.at ?? .3, k = easeOut(prog(lt, t0, t0 + (g.dur ?? .55))); if (k <= 0) return;
  const r = g.r || 150, rx = g.rx || r, ry = g.ry || r;
  c.save(); c.strokeStyle = g.color || PAL.ring; c.lineWidth = g.w || 9; c.lineCap = 'round';
  for (const [off, ph] of [[0, 0], [5, 1.7]]){
    c.globalAlpha = off ? .55 : 1; c.beginPath();
    const a0 = -2.2 + ph*.1, a1 = a0 + TAU*1.04*k;
    for (let a = a0; a <= a1; a += .05){ const wob = 1 + .025*Math.sin(a*3 + ph); const x = g.x + Math.cos(a)*(rx + off)*wob, y = g.y + Math.sin(a)*(ry + off)*wob; a === a0 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke();
  }
  c.restore();
}
// arrow: {pts:[[x,y],...], at, dur, color, w, flow:true (dashes keep moving), head:true}
function drawArrow(c, g, lt, X){
  const t0 = g.at ?? .3, k = easeOut(prog(lt, t0, t0 + (g.dur ?? .7))); if (k <= 0) return;
  const S = cut(spline(g.pts), k); if (S.length < 2) return;
  const w = g.w || 10, dash = g.dash ?? [w*3.2, w*2.2];
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  poly(c, S); c.setLineDash(dash); c.lineDashOffset = g.flow === false ? 0 : -X.t*60;
  c.strokeStyle = OL; c.lineWidth = w + 7; c.stroke();
  c.strokeStyle = g.color || PAL.arrow; c.lineWidth = w; c.stroke();
  c.setLineDash([]);
  if (g.head !== false && k > .98){
    const a = S[S.length - 1], b = S[Math.max(0, S.length - 4)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = w*3.2;
    c.beginPath(); c.moveTo(a[0] + Math.cos(ang)*w*.6, a[1] + Math.sin(ang)*w*.6);
    c.lineTo(a[0] - Math.cos(ang - .55)*L, a[1] - Math.sin(ang - .55)*L); c.lineTo(a[0] - Math.cos(ang + .55)*L, a[1] - Math.sin(ang + .55)*L); c.closePath();
    c.fillStyle = g.color || PAL.arrow; c.strokeStyle = OL; c.lineWidth = 5; c.fill(); c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- actors (characters + objects)
// {art:'mauricio', x, y, s, rot, flip, at (pop in), fade (fade in instead of pop), out (fade out at), to:[x,y], moveAt, moveDur,
//  bob, wobble, alpha, z, ...anything the art itself reads (expr, armL, armR, beats, open, color...)}
function actorPos(a, lt){
  let x = a.x ?? 540, y = a.y ?? 1500;
  if (a.path){ const t0 = a.moveAt ?? 0, m = ease(prog(lt, t0, t0 + (a.moveDur ?? 1.5))); const S = spline(a.path); const P = cut(S, Math.max(.0001, m)); [x, y] = P[P.length - 1]; }
  else if (a.to){ const t0 = a.moveAt ?? 0, m = (a.ease === 'in' ? easeIn : a.ease === 'out' ? easeOut : ease)(prog(lt, t0, t0 + (a.moveDur ?? 1.2))); x = lerp(x, a.to[0], m); y = lerp(y, a.to[1], m); }
  return [x, y];
}
function isMoving(a, lt){ if (!a.to && !a.path) return false; const t0 = a.moveAt ?? 0; return lt > t0 && lt < t0 + (a.moveDur ?? 1.2); }
function drawActor(c, a, lt, X, i){
  const fn = DIO.ART[a.art || 'mauricio']; if (!fn){ console.error('Unknown art: ' + a.art); return; }
  let k = 1, alpha = a.alpha ?? 1;
  if (a.at != null){ if (a.fade){ alpha *= clamp((lt - a.at)/a.fade); } else k = pop(lt, a.at, .3); }
  if (a.out != null) alpha *= 1 - clamp((lt - a.out)/(a.outDur ?? .3));
  if (k <= 0 || alpha <= 0) return;
  const [x, y] = actorPos(a, lt);
  let s = a.s ?? 1; if (a.grow) s = lerp(a.grow[0], a.grow[1], ease(prog(lt, a.growAt ?? 0, (a.growAt ?? 0) + (a.growDur ?? 1))));
  c.save(); c.globalAlpha *= alpha;
  c.translate(x, y + (a.bob ? Math.sin(X.t*2.2 + i)*a.bob : 0));
  let rot = a.rot || 0; if (a.spin) rot += a.spin*lt; if (a.wobble) rot += Math.sin(X.t*3 + i)*a.wobble;
  if (a.rotTo != null) rot = lerp(a.rot || 0, a.rotTo, ease(prog(lt, a.rotAt ?? 0, (a.rotAt ?? 0) + (a.rotDur ?? .6))));
  c.rotate(rot); c.scale(k*s*(a.flip ? -1 : 1), k*s);
  fn(c, a, X.t, lt, X, i);
  c.restore();
}

// Mauricio himself (actions + outfits) lives in mauricio-dio.js, loaded right after this file.
const ME = document.currentScript && document.currentScript.src;
if (ME){ const el = document.createElement('script'); el.src = ME.replace(/diorama\.js(\?.*)?$/, 'mauricio-dio.js');
  window.PACK_WAIT.push(new Promise(r => { el.onload = r; el.onerror = () => { console.error('Could not load mauricio-dio.js'); r(); }; }));
  document.head.appendChild(el); }

// any FX icon: {art:'icon', icon:'bulb'}
DIO.art('icon', (c, a, t) => icon(c, a.icon, 0, 0, 1, t, a.opt || {}));
// big text in the world: {art:'text', text:'30 MIN', size, color}
DIO.art('text', (c, a) => text(c, a.text, 0, 0, a.size || 90, {font:a.font === 'mono' ? FONT_MONO : FONT, weight:a.font === 'mono' ? 400 : 900, color:a.color || '#FFFFFF', stroke:a.stroke ?? OL, strokeW:(a.size || 90)*.16}));
// a picture: {art:'image', img:'pics/x.jpg', w:600}
DIO.art('image', (c, a) => { const im = IMG(a.img); if (!im || !im.complete || !im.naturalWidth) return; const w = a.w || 600, h = w*im.naturalHeight/im.naturalWidth; c.drawImage(im, -w/2, -h/2, w, h); if (a.frame !== false){ c.lineWidth = 8; c.strokeStyle = OL; c.strokeRect(-w/2, -h/2, w, h); } });

// chef's knife, blade to the right. (0,0) = where blade meets handle. Length ≈ 560.
DIO.art('knife', (c, a, t) => {
  c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = OL;
  // handle
  c.fillStyle = a.handle || '#3A2418'; rr(c, -230, -34, 230, 68, 30); c.fill(); c.stroke();
  c.fillStyle = '#C9CED6'; for (const x of [-170, -100, -35]){ c.beginPath(); c.arc(x, 0, 9, 0, TAU); c.fill(); c.stroke(); }
  // bolster + blade
  c.fillStyle = '#9AA3AE'; rr(c, -8, -44, 26, 88, 8); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(18, -40); c.lineTo(330, -40); c.quadraticCurveTo(320, 10, 250, 44); c.lineTo(18, 46); c.closePath();
  const g = c.createLinearGradient(0, -40, 0, 46); g.addColorStop(0, '#F2F4F7'); g.addColorStop(.6, '#C7CDD6'); g.addColorStop(1, '#A3ACB8'); c.fillStyle = g; c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(40, 30); c.lineTo(240, 30); c.stroke();
  if (a.dull){ c.strokeStyle = '#7A808A'; c.lineWidth = 3; for (let x = 40; x < 250; x += 26){ c.beginPath(); c.moveTo(x, 44); c.lineTo(x + 8, 38); c.lineTo(x + 14, 45); c.stroke(); } }
  if (a.sharp){ const k = (t*.8) % 1, x = 30 + k*240; c.save(); c.globalAlpha = Math.sin(k*Math.PI); c.fillStyle = '#FFFFFF'; MAU.star(c, x, 34, 26, 6, 4); c.fill(); c.restore(); }
});
// cutting board, seen from the front at a slight angle. (0,0) = centre of the top surface. ~760 wide.
DIO.art('board', (c, a) => {
  c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 7;
  c.fillStyle = '#A8682F'; rr(c, -380, -10, 760, 70, 26); c.fill(); c.stroke();
  c.fillStyle = a.color || '#D59A57'; rr(c, -380, -120, 760, 150, 30); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(120,70,30,.35)'; c.lineWidth = 4; for (const [y, w] of [[-80, 520], [-40, 600], [-2, 460]]){ c.beginPath(); c.moveTo(-w/2, y); c.quadraticCurveTo(0, y - 12, w/2, y); c.stroke(); }
  c.fillStyle = '#7A4A22'; c.beginPath(); c.ellipse(300, -60, 24, 16, 0, 0, TAU); c.fill();
});
// fridge, front view. (0,0) = bottom centre. ~460 wide, ~1000 tall. open: 0..1, light: inside glow
DIO.art('fridge', (c, a, t, lt, X) => {
  const w = 460, h = 1000, top = -h, split = -h + 300;
  const open = a.openAt != null ? ease(prog(lt, a.openAt, a.openAt + (a.openDur ?? .6)))*(a.open ?? 1) : (a.open || 0);
  const close = a.closeAt != null ? ease(prog(lt, a.closeAt, a.closeAt + .5)) : 0; const o = open*(1 - close);
  c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 8;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 6, w*.62, 22, 0, 0, TAU); c.fill();
  c.fillStyle = '#DDE3EA'; rr(c, -w/2, top, w, h, 34); c.fill(); c.stroke();
  // inside (lower compartment)
  if (o > 0){
    c.save(); rr(c, -w/2 + 18, split + 18, w - 36, h - 300 - 36, 20); c.clip();
    c.fillStyle = '#EAF6FF'; c.fillRect(-w/2, split, w, h); glow(c, 0, split + 120, 420, 'rgba(200,240,255,.95)');
    c.strokeStyle = '#9FB8CC'; c.lineWidth = 6; for (const y of [split + 230, split + 450]){ c.beginPath(); c.moveTo(-w/2, y); c.lineTo(w/2, y); c.stroke(); }
    if (a.inside) a.inside(c, t, lt, split); (a.items || []).forEach((it, k) => drawActor(c, it, lt, X, k + 7)); c.restore();
    if (a.light !== false){ c.save(); c.globalCompositeOperation = 'lighter'; glow(c, w*.6, split + 300, 520, 'rgba(170,225,255,.35)', o); c.restore(); }
  }
  // doors (the lower door swings toward us: drawn as a narrowing panel on the right)
  c.fillStyle = '#F1F4F7'; c.strokeStyle = OL; c.lineWidth = 7;
  rr(c, -w/2 + 8, top + 8, w - 16, 290, 28); c.fill(); c.stroke();

  if (o <= 0){ c.fillStyle = '#F1F4F7'; rr(c, -w/2 + 8, split + 10, w - 16, h - 300 - 18, 28); c.fill(); c.stroke(); c.fillStyle = '#9AA5B1'; rr(c, -w/2 + 40, split + 60, 18, 200, 9); c.fill(); c.stroke(); }
  else { // the door swings out to the right, seen in perspective
    const ex = w/2 + 230*o, y1 = split + 10, y2 = -8;
    c.fillStyle = '#E3E8EE'; c.beginPath(); c.moveTo(w/2 - 4, y1); c.lineTo(ex, y1 - 60*o); c.lineTo(ex, y2 + 60*o); c.lineTo(w/2 - 4, y2); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#A9B6C3'; c.lineWidth = 6; for (const f of [.3, .62]){ c.beginPath(); c.moveTo(w/2 + 20*o, lerp(y1, y2, f)); c.lineTo(ex - 20*o, lerp(y1 - 60*o, y2 + 60*o, f)); c.stroke(); }
    c.strokeStyle = OL; c.lineWidth = 7;
  }
  c.fillStyle = '#9AA5B1'; rr(c, -w/2 + 40, top + 110, 18, 120, 9); c.fill(); c.stroke();
  if (a.frost){ c.fillStyle = 'rgba(255,255,255,.8)'; const R = rng(3); for (let i = 0; i < 26; i++){ c.beginPath(); c.arc(-w/2 + R()*w, top + R()*h, 2 + R()*5, 0, TAU); c.fill(); } }
});
// a document / journal page. (0,0) = centre. title, sub, year, lines, by
DIO.art('paper', (c, a) => {
  const w = a.w || 640, h = a.h || 820;
  c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, -w/2 + 14, -h/2 + 18, w, h, 6); c.fill();
  c.fillStyle = a.color || '#F3EEDF'; c.strokeStyle = OL; c.lineWidth = 6; rr(c, -w/2, -h/2, w, h, 6); c.fill(); c.stroke();
  c.fillStyle = OL; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (a.title){ c.font = `400 ${fitSize(c, a.title, 74, w - 80, FONT_SERIF, 400)}px ${FONT_SERIF}`; c.fillText(a.title, 0, -h/2 + 92); }
  if (a.sub){ c.font = `400 30px ${FONT_MONO}`; c.fillText(a.sub, 0, -h/2 + 160); }
  c.fillRect(-w/2 + 40, -h/2 + 192, w - 80, 4);
  c.fillStyle = 'rgba(28,26,24,.55)'; const R = rng(11);
  for (let y = -h/2 + 240, i = 0; y < h/2 - (a.by ? 160 : 60); y += 34, i++){ const ww = (w - 100)*(.55 + R()*.45); c.fillRect(-w/2 + 50, y, ww, 12); }
  if (a.by){ c.save(); c.translate(0, h/2 - 100); c.rotate(-.04); c.fillStyle = '#FFFFFF'; c.strokeStyle = OL; c.lineWidth = 5; rr(c, -w/2 + 30, -50, w - 60, 100, 4); c.fill(); c.stroke(); c.fillStyle = OL; c.font = `400 ${fitSize(c, a.by, 46, w - 110, FONT_MONO, 400)}px ${FONT_MONO}`; c.fillText(a.by, 0, 2); c.restore(); }
});
// cloud of gas / smoke. color, eyes:false. (0,0) = centre, ~300 wide
DIO.art('puff', (c, a, t) => {
  const col = a.color || '#9B6BD3', R = rng(a.seed || 4), blobs = Array.from({length:7}, () => [R()*2 - 1, R()*2 - 1, .45 + R()*.4, R()*TAU]);
  c.save(); c.globalAlpha *= a.opacity ?? .88;
  for (const pass of [0, 1]) for (const [bx, by, br, ph] of blobs){ const r = 110*br*(1 + .08*Math.sin(t*2.4 + ph)); c.beginPath(); c.arc(bx*90 + Math.sin(t*1.3 + ph)*8, by*55 + Math.cos(t*1.1 + ph)*8, r + (pass ? 0 : 7), 0, TAU); c.fillStyle = pass ? col : OL; c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.22)'; for (const [bx, by, br, ph] of blobs.slice(0, 3)){ c.beginPath(); c.arc(bx*90 - 20, by*55 - 25, 34*br, 0, TAU); c.fill(); }
  c.restore();
});
// tear / water drop. (0,0) = centre
DIO.art('drop', (c, a) => {
  c.fillStyle = a.color || '#7CC8FF'; c.strokeStyle = OL; c.lineWidth = 6;
  c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(30, -26, 52, 0, 52, 26); c.arc(0, 26, 52, 0, Math.PI); c.bezierCurveTo(-52, 0, -30, -26, 0, -70); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-18, 14, 10, 18, .4, 0, TAU); c.fill();
});
// a big eye, close-up. (0,0) = centre, ~640 wide. iris colour, look:[x,y], wet 0..1 (tears), red 0..1 (irritation), lid 0..1 (closed)
DIO.art('eye', (c, a, t, lt) => {
  const w = 320, h = 170, lid = a.lid ?? 0, look = a.look || [0, 0];
  const red = a.redAt != null ? clamp((lt - a.redAt)/.8)*(a.red ?? 1) : (a.red || 0);
  c.save(); c.lineJoin = 'round';
  const shape = () => { c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w*.5, -h*1.25*(1 - lid), w*.5, -h*1.25*(1 - lid), w, 0); c.bezierCurveTo(w*.5, h*1.1, -w*.5, h*1.1, -w, 0); c.closePath(); };
  c.fillStyle = '#F4D2BC'; c.beginPath(); c.ellipse(0, 0, w*1.25, h*1.9, 0, 0, TAU); c.fill(); // skin around
  shape(); c.fillStyle = '#FFFFFF'; c.fill();
  c.save(); shape(); c.clip();
  if (red > 0){ c.strokeStyle = `rgba(220,40,40,${.75*red})`; c.lineWidth = 4; const R = rng(9); for (let i = 0; i < 14; i++){ const sx = R() < .5 ? -w*.95 : w*.95, sy = (R() - .5)*h; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx*.75, sy + (R() - .5)*60, sx*(.45 + R()*.2), sy + (R() - .5)*80); c.stroke(); } }
  const ix = look[0]*90, iy = look[1]*40;
  c.fillStyle = a.iris || '#6B4A2B'; c.beginPath(); c.arc(ix, iy, 118, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let k = 0; k < 18; k++){ const an = k/18*TAU; c.beginPath(); c.moveTo(ix + Math.cos(an)*55, iy + Math.sin(an)*55); c.lineTo(ix + Math.cos(an)*110, iy + Math.sin(an)*110); c.stroke(); }
  c.fillStyle = '#0E0B0A'; c.beginPath(); c.arc(ix, iy, 52 + (a.pupil || 0)*20, 0, TAU); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ix - 38, iy - 40, 22, 0, TAU); c.fill(); c.beginPath(); c.arc(ix + 30, iy + 30, 9, 0, TAU); c.fill();
  c.fillStyle = 'rgba(20,10,10,.18)'; c.fillRect(-w, -h*1.3, 2*w, 60 + lid*h);
  c.restore();
  shape(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  // lashes
  c.lineWidth = 7; c.lineCap = 'round'; for (let k = 0; k < 9; k++){ const u = k/8, x = lerp(-w*.8, w*.8, u), y = -h*1.0*(1 - lid)*Math.sin(Math.PI*(.1 + .8*u))*.92; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (u - .5)*40, y - 46); c.stroke(); }
  // tears welling at the lower lid and running down
  const wet = a.wetAt != null ? clamp((lt - a.wetAt)/.8)*(a.wet ?? 1) : (a.wet || 0);
  if (wet > 0){
    c.fillStyle = 'rgba(124,200,255,.65)'; c.beginPath(); c.moveTo(-w*.85, 8); c.bezierCurveTo(-w*.4, h*.95 + 14*wet, w*.4, h*.95 + 14*wet, w*.85, 8); c.bezierCurveTo(w*.4, h*.8, -w*.4, h*.8, -w*.85, 8); c.fill();
    for (const [sx, ph] of [[-.55, 0], [.4, .45]]){ const k = ((t*.55 + ph) % 1); if (wet < .6) break; c.save(); c.translate(sx*w, h*.85 + k*420); c.scale(.55, .55); c.globalAlpha *= 1 - k*.6; DIO.ART.drop(c, {}, t); c.restore(); }
  }
  c.restore();
});

// ---------------------------------------------------------------- sets (backgrounds), drawn in world space
// Each set covers well beyond the frame so the camera can move. o = the shot's `set` object.
const BIG = [-700, -900, W + 1400, H + 1800];
DIO.set('kitchen', (c, t, o) => {
  const night = o.night !== false, counter = o.counter ?? 1250;
  const g = c.createLinearGradient(0, -900, 0, counter); g.addColorStop(0, night ? '#1E2536' : '#BFD3DC'); g.addColorStop(1, night ? '#2E3A50' : '#E4ECEC'); c.fillStyle = g; c.fillRect(...BIG);
  // wall tiles
  c.strokeStyle = night ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; c.lineWidth = 3;
  for (let y = counter - 520; y < counter; y += 86){ c.beginPath(); c.moveTo(-700, y); c.lineTo(W + 700, y); c.stroke(); }
  for (let x = -700; x < W + 700; x += 130){ c.beginPath(); c.moveTo(x, counter - 520); c.lineTo(x, counter); c.stroke(); }
  // window with moon
  const wx = o.windowX ?? 250, wy = counter - 1050;
  c.fillStyle = night ? '#0C1224' : '#9ED3F5'; c.strokeStyle = OL; c.lineWidth = 10; rr(c, wx - 210, wy - 230, 420, 380, 10); c.fill();
  if (night){ glow(c, wx + 70, wy - 110, 200, 'rgba(255,248,214,.35)'); c.fillStyle = '#FFF6D6'; c.beginPath(); c.arc(wx + 70, wy - 110, 56, 0, TAU); c.fill(); c.fillStyle = '#0C1224'; c.beginPath(); c.arc(wx + 92, wy - 126, 50, 0, TAU); c.fill(); }
  c.strokeStyle = OL; rr(c, wx - 210, wy - 230, 420, 380, 10); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(wx, wy - 230); c.lineTo(wx, wy + 150); c.moveTo(wx - 210, wy - 40); c.lineTo(wx + 210, wy - 40); c.stroke();
  // upper cabinets
  c.fillStyle = night ? '#33425A' : '#7E9AAE'; c.lineWidth = 8; for (const x of [600, 860]){ rr(c, x - 125, wy - 330, 250, 360, 14); c.fill(); c.stroke(); c.fillStyle = '#C9B38A'; rr(c, x - 12, wy - 10, 24, 60, 8); c.fill(); c.stroke(); c.fillStyle = night ? '#33425A' : '#7E9AAE'; }
  // counter + lower cabinets
  c.fillStyle = night ? '#26324A' : '#6F8EA6'; c.fillRect(-700, counter + 60, W + 1400, H + 900);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; for (let x = -700; x < W + 700; x += 300){ c.strokeRect(x + 20, counter + 110, 260, 520); }
  c.fillStyle = '#D8C6A3'; c.fillRect(-700, counter - 20, W + 1400, 80); c.fillStyle = '#EADCC0'; c.fillRect(-700, counter - 20, W + 1400, 24);
  c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-700, counter - 20); c.lineTo(W + 700, counter - 20); c.moveTo(-700, counter + 60); c.lineTo(W + 700, counter + 60); c.stroke();
  // warm under-cabinet light pooling on the counter
  if (night && o.lamp !== false){ c.save(); c.globalCompositeOperation = 'lighter'; glow(c, o.lampX ?? 620, counter - 60, 620, 'rgba(255,200,120,.28)'); c.restore(); }
});
DIO.set('table', (c, t, o) => { // top-down tiled surface (like a model sitting on a table)
  c.fillStyle = o.color || '#E9E5DC'; c.fillRect(...BIG);
  c.strokeStyle = o.grout || '#CFC9BD'; c.lineWidth = 6; const s = o.tile || 230;
  c.save(); c.translate(540, 960); c.rotate(o.rot ?? -.18); for (let x = -2400; x < 2400; x += s){ c.beginPath(); c.moveTo(x, -2400); c.lineTo(x, 2400); c.stroke(); } for (let y = -2400; y < 2400; y += s){ c.beginPath(); c.moveTo(-2400, y); c.lineTo(2400, y); c.stroke(); } c.restore();
});
DIO.set('cells', (c, t, o) => { // microscopic plant cells (like onion skin under a microscope)
  const fill = o.color || '#EBD3EE', wall = o.wall || '#B07CC4', R = rng(o.seed || 21), cw = o.cell || 300, ch = cw*.55;
  c.fillStyle = wall; c.fillRect(...BIG);
  for (let row = -6; row < 22; row++){ const off = (row % 2) * cw*.5; for (let col = -4; col < 8; col++){
    const x = col*cw + off - 200, y = row*ch - 600, j = (R() - .5)*20;
    c.fillStyle = fill; rr(c, x + 10 + j, y + 10, cw - 20, ch - 20, 40); c.fill();
    c.strokeStyle = 'rgba(80,30,100,.45)'; c.lineWidth = 5; c.stroke();
    if (o.nuclei !== false){ c.fillStyle = 'rgba(120,60,140,.45)'; c.beginPath(); c.ellipse(x + cw*(.3 + R()*.4), y + ch*(.35 + R()*.3), 22, 16, R()*3, 0, TAU); c.fill(); }
  } }
  c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 40; i++){ c.beginPath(); c.arc(R()*W, R()*H, 4 + R()*10 + Math.sin(t + i)*2, 0, TAU); c.fill(); }
});
DIO.set('field', (c, t, o) => {
  const ground = o.ground ?? 1250;
  const g = c.createLinearGradient(0, -900, 0, ground); g.addColorStop(0, o.sky || '#8FCBEA'); g.addColorStop(1, o.sky2 || '#E3F2F4'); c.fillStyle = g; c.fillRect(...BIG);
  c.fillStyle = '#9CC98A'; c.beginPath(); c.moveTo(-700, ground - 60); c.quadraticCurveTo(200, ground - 260, 700, ground - 90); c.quadraticCurveTo(1200, ground - 220, W + 700, ground - 70); c.lineTo(W + 700, ground + 10); c.lineTo(-700, ground + 10); c.closePath(); c.fill();
  c.fillStyle = o.grass || '#6FAE5A'; c.fillRect(-700, ground, W + 1400, H + 900);
  c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-700, ground); c.lineTo(W + 700, ground); c.stroke();
  const R = rng(5); c.strokeStyle = '#4E8A3E'; c.lineWidth = 5; for (let i = 0; i < 70; i++){ const x = R()*(W + 1000) - 500, y = ground + 40 + R()*900; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x - 16, y - 26); c.moveTo(x, y); c.lineTo(x, y - 34); c.moveTo(x + 10, y); c.lineTo(x + 18, y - 24); c.stroke(); }
});
DIO.set('dark', (c, t, o) => { const g = c.createRadialGradient(o.x ?? 540, o.y ?? 900, 60, o.x ?? 540, o.y ?? 900, 1400); g.addColorStop(0, o.a || '#3A2E4F'); g.addColorStop(1, o.b || '#0B0910'); c.fillStyle = g; c.fillRect(...BIG); });
DIO.set('paper', (c, t, o) => { c.fillStyle = o.color || '#EFE8D8'; c.fillRect(...BIG); const R = rng(2); c.fillStyle = 'rgba(120,100,70,.06)'; for (let i = 0; i < 260; i++){ c.fillRect(R()*(W + 1400) - 700, R()*(H + 1800) - 900, 3 + R()*6, 3 + R()*6); } });
DIO.set('solid', (c, t, o) => { c.fillStyle = o.color || '#222'; c.fillRect(...BIG); });

function drawSet(c, t, set){
  const spec = typeof set === 'string' ? {type:set} : (set || {type:'paper'});
  const fn = DIO.SET[spec.type];
  if (fn) fn(c, t, spec); else { c.save(); fxBg(c, t, spec); c.restore(); } // any New Plantels background works too
}

// ---------------------------------------------------------------- one world frame
// spec: {set, cam, cast:[...], tags, rings, arrows, tint, dark}
function drawWorld(c, lt, spec, X, d){
  c.save();
  applyCam(c, X, lt, d, spec.punch ? {...(spec.cam || {}), punch:spec.punch} : spec.cam);
  drawSet(c, X.t, spec.set);
  const cast = (spec.cast || []).map((a, i) => [a, i]).sort((p, q) => (p[0].z || 0) - (q[0].z || 0));
  for (const [a, i] of cast) drawActor(c, a, lt, X, i);
  (spec.rings || []).forEach(g => drawRing(c, g, lt, X));
  (spec.arrows || []).forEach(g => drawArrow(c, g, lt, X));
  (spec.tags || []).forEach(g => drawTag(c, g, lt));
  c.restore();
  if (spec.tint){ c.fillStyle = spec.tint; c.fillRect(0, 0, W, H); }
  if (spec.spot){ // darken everything except a soft circle (dramatic light)
    const [sx, sy, sr] = spec.spot; const g = c.createRadialGradient(sx, sy, sr*.5, sx, sy, sr*1.6); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${spec.spotDark ?? .6})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
}
function overlays(c, lt, s){
  const h = headAt(s, lt); if (h) drawHead(c, h.str, h.lt, {y:s.headY, size:s.headSize, ink:s.headInk, hot:s.headHot, stroke:s.headStroke});
  if (s.stamp){ const t0 = s.stampAt ?? .5; FX.stamp(c, s.stamp, s.stampX ?? 540, s.stampY ?? 900, prog(lt, t0, t0 + .2), {size:s.stampSize || 150, color:s.stampColor || '#D7261E'}); }
}
// sound cues shared by all templates in this pack (kept soft on purpose)
function cues(s, add){
  if (s.heads) s.heads.forEach(h => add(h[0], 'pop', .22)); else if (s.head) add(s.headAt ?? 0, 'pop', .22);
  const one = w => {
    (w.tags || []).forEach(g => add((g.at ?? .4) + .2, 'pop', .3));
    (w.rings || []).forEach(g => add(g.at ?? .3, 'whoosh', .22));
    (w.arrows || []).forEach(g => add(g.at ?? .3, 'whoosh', .18));
    (w.cast || []).forEach(a => { if (a.sfx && a.at != null) add(a.at, a.sfx, a.sfxGain ?? .6); if (a.sfxMove) add(a.moveAt ?? 0, a.sfxMove, a.sfxGain ?? .6); });
    (w.sfx || []).forEach(e => add(e[0], e[1], e[2] ?? .6));
  };
  one(s); if (s.a) one(s.a); if (s.b) one(s.b);
  if (s.stamp) add(s.stampAt ?? .5, 'stamp', .8);
}

// =====================================================================
//  TEMPLATES
// =====================================================================
// 1. WORLD — the workhorse. One place, slow camera, Mauricio + characters/objects, tags, rings, arrows, headline.
//    {tpl:'world', dur:3.5, set:{type:'kitchen'}, cam:{from:[540,960,1], to:[600,900,1.15]},
//     cast:[{art:'mauricio', x:300, y:1250, s:1.1, beats:[[0,'calm','relax','relax'],[1.2,'think','chin','relax']]}],
//     tags:[{text:'JAPAN · 2002', x:540, y:1500, to:[700,1200], at:.6}], rings:[...], arrows:[...],
//     head:"DON'T *CUT IT*"}
TPL.world = {dur:3.5, quiet:true, sfx:cues, draw(c, lt, s, X){
  drawWorld(c, lt, s, X, X.d);
  overlays(c, lt, s);
}};

// 2. DIVE — the camera flies INTO a point of world `a` and comes out inside world `b` (kitchen → inside the onion).
//    {tpl:'dive', dur:3, a:{set, cast, ...}, b:{set, cast, ...}, x:620, y:1180 (dive point in a), at:1.2, head}
TPL.dive = {dur:3, quiet:true, sfx:(s, add) => { cues(s, add); add(s.at ?? 1.2, 'whoosh', .7); }, draw(c, lt, s, X){
  const at = s.at ?? X.d*.45, len = s.len ?? .9, k = prog(lt, at - len*.6, at + len*.4);
  const A = s.a || {}, B = s.b || {};
  if (k < 1){
    const px = s.x ?? 540, py = s.y ?? 960, z0 = A.cam?.from?.[2] ?? 1, z = z0*Math.pow(s.depth ?? 9, easeIn(prog(lt, at - len*.6, at)));
    const camA = {...(A.cam || {}), from:[lerp(A.cam?.from?.[0] ?? 540, px, easeIn(prog(lt, 0, at))), lerp(A.cam?.from?.[1] ?? 960, py, easeIn(prog(lt, 0, at))), z], to:null, push:0, sway:0};
    c.save(); if (s.blur && lt > at - len*.3) c.filter = `blur(${prog(lt, at - len*.3, at)*14}px)`; drawWorld(c, lt, {...A, cam:camA}, X, X.d); c.restore();
  }
  if (k > 0){
    const lb = lt - (at - len*.2), zb = lerp(.45, 1, easeOut(prog(lt, at - len*.2, at + len)));
    const cb = B.cam?.from || [540, 960, 1];
    c.save(); c.globalAlpha = easeOut(prog(lt, at - len*.25, at + len*.2));
    drawWorld(c, Math.max(0, lb), {...B, cam:{...(B.cam || {}), from:[cb[0], cb[1], cb[2]*zb], to:[cb[0], cb[1], cb[2]*zb*(1 + .04*clamp(lb/2))]}}, X, X.d);
    c.restore();
  }
  overlays(c, lt, s);
}};

// 3. SPLIT — two worlds stacked (top/bottom) to compare: dull vs sharp knife, warm vs cold...
//    {tpl:'split', a:{set, cast, label:'DULL', mark:'cross'}, b:{..., label:'SHARP', mark:'check'}, zoom:.62, head}
TPL.split = {dur:4, quiet:true, sfx:(s, add) => { cues(s, add); ['a', 'b'].forEach((k, i) => { if (s[k]?.mark) add((s.markAt ?? 1.4) + i*.35, 'ding', .5); }); }, draw(c, lt, s, X){
  c.fillStyle = OL; c.fillRect(0, 0, W, H);
  const top = s.top ?? 460, gap = 16, hh = (H - top - 80 - gap)/2;
  [['a', top], ['b', top + hh + gap]].forEach(([key, y0], i) => {
    const w = s[key] || {}, z = w.zoom ?? s.zoom ?? .6, from = w.cam?.from || [540, 960, 1];
    c.save(); c.beginPath(); c.roundRect(24, y0, W - 48, hh, 26); c.clip();
    // map the world so its (from) point sits in the centre of this panel
    c.translate(0, y0 + hh/2 - H/2);
    c.translate(W/2, H/2); c.scale(z, z); c.translate(-W/2, -H/2);
    drawWorld(c, Math.max(0, lt - (w.delay ?? i*.15)), {...w, tint:null}, X, X.d);
    c.restore();
    c.save(); c.lineWidth = 10; c.strokeStyle = OL; c.beginPath(); c.roundRect(24, y0, W - 48, hh, 26); c.stroke(); c.restore();
    if (w.label){ const kl = easeOut(prog(lt, .2 + i*.15, .5 + i*.15)); c.save(); c.globalAlpha = kl; c.font = `400 40px ${FONT_MONO}`; const tw = c.measureText(w.label).width + 44; c.fillStyle = PAL.tag; rr(c, 56, y0 + 30, tw, 64, 8); c.fill(); c.fillStyle = PAL.tagText; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(w.label, 78, y0 + 64); c.restore(); }
    if (w.mark){ const km = pop(lt, (s.markAt ?? 1.4) + i*.35, .3); if (km > 0){ c.save(); c.translate(W - 130, y0 + 110); c.scale(km*1.1, km*1.1); icon(c, w.mark === 'check' ? 'check' : 'cross', 0, 0, .8, X.t); c.restore(); } }
  });
  overlays(c, lt, {...s, headY:s.headY ?? 250});
}};

// 4. EVIDENCE — the "proof" card: a journal / document on a table with tags (year, place, source) and an optional stamp.
//    {tpl:'evidence', doc:{title:'Nature', sub:'VOL. 419 · 2002', by:'IMAI ET AL.'}, tags:[...], stamp:'IG NOBEL', head:'*2002*'}
TPL.evidence = {dur:3.5, quiet:true, sfx:(s, add) => { cues(s, add); add(.05, 'whoosh', .45); }, draw(c, lt, s, X){
  const d = s.doc || {}, k = easeOut(prog(lt, 0, .7));
  const spec = {set:s.set || {type:'table'}, cam:s.cam || {from:[540, 1000, 1], to:[540, 1040, 1.1]}, tags:s.tags, rings:s.rings, arrows:s.arrows,
    cast:[...(s.cast || []), {art:'paper', ...d, x:lerp(540, d.x ?? 540, k), y:lerp(2300, d.y ?? 1080, k), rot:lerp(.35, d.rot ?? -.12, k), s:d.s ?? 1.05, z:-1}]};
  drawWorld(c, lt, spec, X, X.d);
  overlays(c, lt, s);
}};

window.DIO = DIO;
window.DIOX = {camState, punchAt, drawWorld, drawHead, drawTag, drawRing, drawArrow, drawActor, applyCam, spline, cut, poly};
})();
