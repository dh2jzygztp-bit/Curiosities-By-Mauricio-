'use strict';
// =====================================================================
//  "Why are traffic lights red, yellow and green?" — drawing library
//  2.5D diorama look: parallax layers + camera moves, crisp vector art
//  (no blur filters), headline + data-label overlays like the reference.
//  Exposes window.SF.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, text, fitSize, rng} = FX;
const FONT_TW = '"Special Elite", "Courier New", monospace';
const RED = '#FF3B2F';

// ---------------------------------------------------------------- camera (2.5D)
// keys: [[t, x, y, z, r], ...]  x,y = world point at screen centre, z = zoom
function camAt(lt, keys){
  if (!keys || !keys.length) return {x:540, y:960, z:1, r:0};
  let a = keys[0], b = keys[keys.length - 1];
  if (lt <= a[0]) return {x:a[1], y:a[2], z:a[3], r:a[4] || 0};
  if (lt >= b[0]) return {x:b[1], y:b[2], z:b[3], r:b[4] || 0};
  for (let i = 0; i < keys.length - 1; i++) if (lt >= keys[i][0] && lt < keys[i + 1][0]){ a = keys[i]; b = keys[i + 1]; break; }
  const k = (b[5] === 'snap') ? easeOut(prog(lt, a[0], a[0] + Math.min(.35, b[0] - a[0]))) : (b[5] === 'lin' ? prog(lt, a[0], b[0]) : ease(prog(lt, a[0], b[0])));
  return {x:lerp(a[1], b[1], k), y:lerp(a[2], b[2], k), z:a[3]*Math.pow(b[3]/a[3], k), r:lerp(a[4] || 0, b[4] || 0, k)};
}
// full camera state for a shot: keyframes + punch zooms (hits/zooms) + shake
function cam(lt, s){
  const C = camAt(lt, s.cam);
  const kz = kick(lt, s.zooms, .45), kh = kick(lt, s.bangs, .5);
  C.z *= 1 + .16*kz + .1*kh;
  const sh = shakeXY(lt + (s.seed || 0), (s.shake || 0) + 34*kick(lt, s.bangs, .6) + (s.quake ? s.quake(lt) : 0));
  C.sx = sh[0]; C.sy = sh[1];
  return C;
}
// draw fn in a parallax layer: d = 1 main plane, d < 1 farther, d > 1 nearer
function layer(c, C, d, fn){
  c.save();
  const z = Math.pow(C.z, d);
  c.translate(W/2 + C.sx*Math.min(1, d), H/2 + C.sy*Math.min(1, d)); c.scale(z, z); if (C.r) c.rotate(C.r*d);
  c.translate(-(540 + (C.x - 540)*d), -(960 + (C.y - 960)*d));
  fn(); c.restore();
}

// ---------------------------------------------------------------- overlays
// headline at the top (reference style): [[t, 'LINE 1', 'LINE *2*'], ...]
function headline(c, lt, list, o = {}){
  if (!list || !list.length) return;
  let cur = null; for (const h of list) if (lt >= h[0]) cur = h; if (!cur) return;
  const since = cur[0] <= 0 ? 1 : lt - cur[0];
  const k = easeBack(prog(since, 0, .22));
  const lines = cur.slice(1).filter(l => typeof l === 'string');
  const size0 = o.size || 112, y0 = o.y || 250;
  c.save();
  c.translate(W/2, y0 + (lines.length - 1)*size0*.5); c.scale(lerp(.55, 1, k), lerp(.55, 1, k)); c.rotate((1 - clamp(since/.22))*-.05); c.translate(-W/2, -(y0 + (lines.length - 1)*size0*.5));
  c.globalAlpha = clamp(since/.08);
  lines.forEach((ln, i) => {
    const words = ln.split(' ').map(w => { const m = w.match(/^\[(#[0-9A-Fa-f]{6})\](.*)$/); return m ? {t:m[2], col:m[1]} : {t:w.replace(/\*/g, ''), hot:/\*/.test(w)}; });
    c.font = `900 ${size0}px ${FONT}`;
    const plain = words.map(w => w.t).join(' ');
    const size = fitSize(c, plain, size0, 990);
    c.font = `900 ${size}px ${FONT}`;
    const sp = c.measureText(' ').width, tw = c.measureText(plain).width;
    let x = W/2 - tw/2; const y = y0 + i*size0*1.02;
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const w of words){
      const ww = c.measureText(w.t).width;
      c.lineWidth = size*.2; c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeText(w.t, x, y + size*.07);
      c.lineWidth = size*.17; c.strokeStyle = '#0B0B0B'; c.strokeText(w.t, x, y);
      c.fillStyle = w.col || (w.hot ? RED : '#FFFFFF'); c.fillText(w.t, x, y);
      x += ww + sp;
    }
  });
  c.restore();
}
// data label: black tag + leader line to (px,py)
function label(c, lt, L){
  if (!L) return;
  const k = prog(lt, L.at ?? .3, (L.at ?? .3) + .25); if (k <= 0) return;
  const out = L.until != null ? 1 - prog(lt, L.until, L.until + .2) : 1; if (out <= 0) return;
  c.save(); c.globalAlpha = out;
  const size = L.size || 46;
  c.font = `${size}px ${FONT_TW}`;
  const tw = c.measureText(L.text).width, bw = tw + 44, bh = size + 30;
  const bx = L.x - bw/2, by = L.y - bh/2;
  if (L.px != null){
    const kk = easeOut(k);
    c.strokeStyle = '#0B0B0B'; c.lineWidth = 7; c.beginPath(); c.moveTo(L.x, L.y); c.lineTo(lerp(L.x, L.px, kk), lerp(L.y, L.py, kk)); c.stroke();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.stroke();
    if (k > .9){ c.fillStyle = '#FFFFFF'; c.strokeStyle = '#0B0B0B'; c.lineWidth = 4; c.beginPath(); c.arc(L.px, L.py, 10, 0, TAU); c.fill(); c.stroke(); }
  }
  const sk = easeBack(prog(lt, L.at ?? .3, (L.at ?? .3) + .2));
  c.translate(L.x, L.y); c.scale(sk, sk); c.translate(-L.x, -L.y);
  c.fillStyle = 'rgba(12,12,12,.94)'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(bx, by, bw, bh, 8); c.fill(); c.stroke();
  // typewriter reveal
  const n = Math.ceil(L.text.length*clamp(prog(lt, (L.at ?? .3) + .05, (L.at ?? .3) + .05 + L.text.length*.025)));
  c.fillStyle = '#FFFFFF'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(L.text.slice(0, n), bx + 22, L.y + 2);
  c.restore();
}
function flash(c, lt, at, dur = .3, col = '255,255,255', peak = 1){
  const d = lt - at; if (d < 0 || d > dur) return;
  c.save(); c.fillStyle = `rgba(${col},${peak*(1 - d/dur)})`; c.fillRect(0, 0, W, H); c.restore();
}
function letterbox(c, a = 1){ /* unused hook */ }

// ---------------------------------------------------------------- generic shapes
function poly(c, pts){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
function fs(c, fill, lw = 6, stroke = OL){ if (fill){ c.fillStyle = fill; c.fill(); } if (lw){ c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
function circle(c, x, y, r){ c.beginPath(); c.arc(x, y, r, 0, TAU); }
function ell(c, x, y, rx, ry, rot = 0){ c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); }
function line(c, pts, w, col = OL){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function limb(c, pts, w, col, ow = 10){ line(c, pts, w + ow, OL); line(c, pts, w, col); }
function soft(c, x, y, r, col, a = 1){ // soft light (radial gradient — a light, not a blur)
  if (r <= 0 || a <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, 2*r, 2*r); c.restore();
}
function shadowEll(c, x, y, rx, ry, a = .35){ c.save(); c.fillStyle = `rgba(0,0,0,${a})`; ell(c, x, y, rx, ry); c.fill(); c.restore(); }

// ---------------------------------------------------------------- skies, fog, ground
function sky(c, top, bot, x0 = -1400, y0 = -1400, w = 3900, h = 4700){
  const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, top); g.addColorStop(1, bot);
  c.fillStyle = g; c.fillRect(x0, y0, w, h);
}
const STAR = Array.from({length:120}, (_, i) => { const r = rng(300 + i); return [r()*3000 - 1000, r()*1400 - 600, r()*2.2 + .6, r()*TAU]; });
function stars(c, t, a = 1){ c.save(); for (const [x, y, r, p] of STAR){ c.globalAlpha = a*(.45 + .55*Math.abs(Math.sin(t*1.3 + p))); c.fillStyle = '#FFF6D8'; circle(c, x, y, r); c.fill(); } c.restore(); }
function moon(c, x, y, r){ soft(c, x, y, r*4, 'rgba(255,240,200,.35)'); c.fillStyle = '#F6EBC8'; circle(c, x, y, r); c.fill(); c.fillStyle = 'rgba(200,185,150,.5)'; circle(c, x - r*.3, y - r*.2, r*.22); c.fill(); circle(c, x + r*.25, y + r*.3, r*.15); c.fill(); }
// drifting fog bands: translucent shapes (flat, no blur)
function fog(c, t, y, col = '200,210,225', a = .22, speed = 20, seed = 1, wid = 3600){
  const r = rng(seed);
  c.save();
  for (let i = 0; i < 9; i++){
    const x = ((r()*wid + t*speed*(.6 + r()*.8)) % wid) - 1300, yy = y + r()*160 - 80, rx = 380 + r()*420, ry = 50 + r()*50;
    const g = c.createRadialGradient(x, yy, 0, x, yy, rx);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.save(); c.translate(x, yy); c.scale(1, ry/rx); c.translate(-x, -yy); c.fillRect(x - rx, yy - rx, rx*2, rx*2); c.restore();
  }
  c.restore();
}
// cobblestone street in perspective between yTop (horizon side) and yBot
function cobbles(c, yTop, yBot, o = {}){
  const g = c.createLinearGradient(0, yTop, 0, yBot); g.addColorStop(0, o.far || '#2A2B33'); g.addColorStop(1, o.near || '#4A4550');
  c.fillStyle = g; c.fillRect(-1400, yTop, 3900, yBot - yTop + 1400);
  c.save(); c.strokeStyle = o.line || 'rgba(15,12,18,.55)';
  let y = yTop, row = 0;
  while (y < yBot + 1200){
    const k = (y - yTop)/(yBot - yTop + 1), hgt = 6 + k*46; const bw = 18 + k*120;
    c.lineWidth = 1.5 + k*3.5; c.beginPath(); c.moveTo(-1400, y); c.lineTo(2500, y); c.stroke();
    for (let x = -1400 + (row % 2)*bw/2; x < 2500; x += bw){ c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + hgt); c.stroke(); }
    y += hgt; row++;
  }
  c.restore();
  if (o.wet){ c.save(); c.globalAlpha = .18; const g2 = c.createLinearGradient(0, yTop, 0, yBot); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(1, 'rgba(160,180,220,.5)'); c.fillStyle = g2; c.fillRect(-1400, yTop, 3900, yBot - yTop + 1400); c.restore(); }
}
function asphalt(c, yTop, yBot, o = {}){
  const g = c.createLinearGradient(0, yTop, 0, yBot); g.addColorStop(0, o.far || '#1B1D24'); g.addColorStop(1, o.near || '#2F313B');
  c.fillStyle = g; c.fillRect(-1400, yTop, 3900, yBot - yTop + 1400);
  if (o.zebra){ c.save(); c.fillStyle = 'rgba(235,235,225,.85)'; for (let i = -6; i < 10; i++){ const x = 540 + i*110; c.beginPath(); c.moveTo(x - 30, yTop + 40); c.lineTo(x + 30, yTop + 40); c.lineTo(x + 70 + (x - 540)*.5, yBot); c.lineTo(x - 10 + (x - 540)*.5, yBot); c.closePath(); c.fill(); } c.restore(); }
}

// ---------------------------------------------------------------- explosion
function explosion(c, x, y, k, o = {}){
  if (k < 0) return;
  const S = o.s || 1, r = rng(o.seed || 11);
  c.save(); c.translate(x, y); c.scale(S, S);
  // shockwave
  const sw = easeOut(clamp(k/.55));
  if (k < .6){ c.save(); c.globalAlpha = 1 - sw; c.lineWidth = 40*(1 - sw) + 4; c.strokeStyle = '#FFF4C2'; circle(c, 0, 0, 80 + sw*1300); c.stroke(); c.restore(); }
  // smoke (grows, lingers)
  const sk = easeOut(clamp((k - .12)/1.4));
  if (k > .12){
    const sr = rng(7);
    for (let i = 0; i < 14; i++){
      const a = sr()*TAU, d = (120 + sr()*260)*sk, rr2 = (90 + sr()*120)*(.4 + sk);
      c.fillStyle = i % 2 ? '#2B2626' : '#3A3433'; c.globalAlpha = clamp(1.6 - k*.35);
      circle(c, Math.cos(a)*d, Math.sin(a)*d*.8 - sk*120*(sr() + .3), rr2); c.fill();
      c.lineWidth = 6; c.strokeStyle = '#141111'; c.stroke();
    }
    c.globalAlpha = 1;
  }
  // fireball layers (jagged, crisp)
  const fk = easeOut(clamp(k/.3)), fade = 1 - clamp((k - .55)/.7);
  if (fade > 0){
    const layers = [['#C81E1E', 1, 9], ['#FF7A1A', .78, 5], ['#FFC93C', .56, 3], ['#FFF6D6', .3, 2]];
    layers.forEach(([col, rk, sd], li) => {
      const R = 420*rk*fk*(.55 + .45*fade), lr = rng(sd + Math.floor(k*14));
      c.beginPath();
      const n = 22;
      for (let i = 0; i <= n*2; i++){ const a = i*Math.PI/n + k*.6*(li % 2 ? 1 : -1); const rad = i % 2 ? R*(.68 + lr()*.12) : R*(1 + lr()*.18); const px = Math.cos(a)*rad, py = Math.sin(a)*rad*.92; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.closePath(); c.fillStyle = col; c.fill();
      if (li === 0){ c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); }
    });
    soft(c, 0, 0, 900*fk, 'rgba(255,160,60,.55)', fade);
  }
  // debris + glass shards
  const dr = rng(o.seed || 23);
  for (let i = 0; i < 34; i++){
    const a = dr()*TAU, v = 700 + dr()*1500, rot = dr()*8 - 4, sz = 10 + dr()*26, typ = dr();
    const tt = clamp(k, 0, 2.2);
    const px = Math.cos(a)*v*tt, py = Math.sin(a)*v*tt*.8 + 900*tt*tt - 200*tt;
    c.save(); c.translate(px, py); c.rotate(rot*tt + a);
    if (typ < .55){ c.fillStyle = '#26282C'; c.beginPath(); c.moveTo(-sz, -sz*.5); c.lineTo(sz*.8, -sz*.7); c.lineTo(sz, sz*.4); c.lineTo(-sz*.6, sz*.7); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
    else { c.fillStyle = typ < .78 ? '#FF3B2F' : '#3BD16F'; c.beginPath(); c.moveTo(0, -sz); c.lineTo(sz*.5, sz*.6); c.lineTo(-sz*.5, sz*.4); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
    c.restore();
  }
  // sparks
  if (k < 1.2){ const spr = rng(41); c.strokeStyle = '#FFE14D'; c.lineCap = 'round'; for (let i = 0; i < 30; i++){ const a = spr()*TAU, v = 900 + spr()*1400, d0 = v*k, d1 = v*Math.max(0, k - .06); c.globalAlpha = 1 - k/1.2; c.lineWidth = 6; c.beginPath(); c.moveTo(Math.cos(a)*d1, Math.sin(a)*d1 + 500*k*k); c.lineTo(Math.cos(a)*d0, Math.sin(a)*d0 + 500*k*k); c.stroke(); } c.globalAlpha = 1; }
  c.restore();
}
// rising smoke wisps (e.g. from singed hair) — flat outlined puffs
function wisps(c, x, y, t, s = 1, n = 3){
  for (let i = 0; i < n; i++){
    const k = ((t*.7 + i/n) % 1);
    c.save(); c.globalAlpha = (1 - k)*.9; c.fillStyle = '#5B5552'; c.strokeStyle = '#2A2626'; c.lineWidth = 3*s;
    circle(c, x + Math.sin(k*6 + i*2)*18*s + (i - 1)*26*s, y - k*130*s, (10 + k*22)*s); c.fill(); c.stroke(); c.restore();
  }
}
// gas puffs (translucent green, outlined)
function gasPuffs(c, t, x, y, o = {}){
  const n = o.n || 8, r = rng(o.seed || 5);
  for (let i = 0; i < n; i++){
    const ph = r(), sp = .35 + r()*.4, k = (t*sp + ph) % 1;
    const px = x + (r() - .5)*(o.w || 60) + Math.sin(t*2 + i)*14*k, py = y - k*(o.rise || 260), rr2 = (o.r || 26)*(.5 + k*1.3);
    c.save(); c.globalAlpha = (o.a ?? .55)*Math.sin(k*Math.PI);
    c.fillStyle = o.col || '#9BE36B'; circle(c, px, py, rr2); c.fill();
    c.lineWidth = 3; c.strokeStyle = 'rgba(40,90,30,.8)'; c.stroke(); c.restore();
  }
}

window.SF = {FONT_TW, RED, camAt, cam, layer, headline, label, flash, poly, fs, circle, ell, line, limb, soft, shadowEll, sky, stars, moon, fog, cobbles, asphalt, explosion, wisps, gasPuffs};
})();
