// 2D overlay drawn on top of the WebGL frame: captions, stamps, anatomy labels, timer, poll cards, subscribe button.
// Uses the helpers from common.js (txt, stamp, rrect, glow, easing).
export const HUD = { c: null, x: null };
const W = 1080, H = 1920;
const FCAP = '"Inter Display", Inter, sans-serif';
export function hudInit(canvas) { HUD.c = canvas; HUD.x = canvas.getContext('2d'); }
export function hudClear() { HUD.x.setTransform(1, 0, 0, 1, 0, 0); HUD.x.clearRect(0, 0, W, H); }

const capWord = s => s.replace(/[.,?!]/g, '').toUpperCase();
export function captions(t, y = 1395) {
  const c = HUD.x, CAPS = window.CAPS || [];
  let g = null;
  for (let i = 0; i < CAPS.length; i++) { const s = CAPS[i][0][0], nx = CAPS[i + 1] ? CAPS[i + 1][0][0] : 99; const e = Math.min(nx, CAPS[i][CAPS[i].length - 1][1] + .45); if (t >= s - .04 && t < e) { g = CAPS[i]; break; } }
  if (!g) return;
  const words = g.map(w => [capWord(w[2]), w[3], w[0], w[1]]);
  const size = 104; c.save(); c.font = `900 ${size}px ${FCAP}`; c.textBaseline = 'middle';
  const sp = c.measureText(' ').width, ws = words.map(w => c.measureText(w[0]).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const fit = Math.min(1, 980 / tot);
  const pop = easeBack(prog(t, g[0][0] - .04, g[0][0] + .09));
  c.translate(540, y); c.scale(lerp(.72, 1, pop) * fit, lerp(.72, 1, pop) * fit); c.translate(-540, -y);
  let x = 540 - tot / 2;
  words.forEach((w, i) => {
    const active = t >= w[2] - .03;
    c.lineJoin = 'round'; c.lineWidth = 24; c.strokeStyle = '#000'; c.strokeText(w[0], x, y + 6);
    c.lineWidth = 20; c.strokeStyle = '#111'; c.strokeText(w[0], x, y);
    c.fillStyle = w[1] === 'r' ? '#FF3B30' : w[1] === 'y' ? '#FFD43B' : '#FFFFFF'; c.globalAlpha = active ? 1 : .55; c.fillText(w[0], x, y); c.globalAlpha = 1;
    x += ws[i] + sp;
  });
  c.restore();
}
// projected anatomy label with a leader line; p = {x, y} in pixels (or null)
export function label(text, p, t, t0, t1, o = {}) {
  if (!p || t < t0 || t > t1 + .2) return;
  const c = HUD.x, a = easeBack(prog(t, t0, t0 + .25)), out = 1 - prog(t, t1, t1 + .2);
  const lx = o.lx ?? (p.x > 540 ? p.x - 260 : p.x + 260), ly = o.ly ?? p.y - 170;
  c.save(); c.globalAlpha = Math.min(1, a) * out;
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(lerp(p.x, lx, a), lerp(p.y, ly, a)); c.stroke();
  c.fillStyle = '#FFD43B'; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y, 13, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
  txt(c, text, lx, ly - 4, o.size || 66, { color: o.col || '#FFFFFF', scale: Math.max(.01, a), alpha: out, ls: 2, strokeW: 16 });
}
export function bigStamp(text, x, y, size, t, t0, t1, o = {}) {
  if (t < t0 || t > t1) return; const out = 1 - prog(t, t1 - .15, t1);
  stamp(HUD.x, text, x, y, size, t0, t, Object.assign({ col: '#FFD43B', stroke: '#111', rot: -.06, alpha: out }, o));
}
export function timer(t, t0, t1, value, frozen) {
  if (t < t0 || t > t1) return; const c = HUD.x, a = easeBack(prog(t, t0, t0 + .25)), out = 1 - prog(t, t1 - .2, t1);
  c.save(); c.globalAlpha = out; c.translate(540, 260); c.scale(a, a);
  c.fillStyle = 'rgba(10,14,20,.78)'; c.strokeStyle = frozen ? '#7FF3FF' : '#FFD43B'; c.lineWidth = 8; rrect(c, -230, -78, 460, 156, 40); c.fill(); c.stroke();
  // progress ring
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 12; c.beginPath(); c.arc(-150, 0, 44, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = frozen ? '#7FF3FF' : '#FFD43B'; c.beginPath(); c.arc(-150, 0, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, value)); c.stroke();
  c.restore();
  txt(c, value.toFixed(2) + ' s', 540 + 60 * a, 262, 96, { color: frozen ? '#7FF3FF' : '#FFFFFF', alpha: out, scale: a, strokeW: 14 });
}
export function flash(t, times, dur = .25, col = '255,255,255', amax = .85) {
  let v = 0; for (const t0 of times) { const d = t - t0; if (d >= 0 && d < dur) v = Math.max(v, (1 - d / dur) ** 2 * amax); }
  if (v > 0) { HUD.x.fillStyle = `rgba(${col},${v})`; HUD.x.fillRect(0, 0, W, H); }
}
export function vignette(a = .55) { const c = HUD.x, g = c.createRadialGradient(540, 900, 520, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function alarmEdges(t, a) { if (a <= 0) return; const c = HUD.x, on = .5 + .5 * Math.sin(t * 22); const g = c.createRadialGradient(540, 960, 500, 540, 960, 1150); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(255,20,20,${.55 * a * on})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function frost(a) { if (a <= 0) return; const c = HUD.x, g = c.createRadialGradient(540, 960, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(127,243,255,0)'); g.addColorStop(1, `rgba(127,243,255,${.38 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function blackIn(a) { if (a <= 0) return; HUD.x.fillStyle = `rgba(0,0,0,${Math.min(1, a)})`; HUD.x.fillRect(0, 0, W, H); }
export function iris(cx, cy, r) { const c = HUD.x; c.save(); c.fillStyle = '#000'; c.beginPath(); c.rect(0, 0, W, H); c.arc(cx, cy, Math.max(0, r), 0, Math.PI * 2, true); c.fill('evenodd'); c.restore(); }
// poll cards for the closing question
export function pollCards(t, tA, tB, tOut) {
  if (t < tA || t > tOut) return; const c = HUD.x, out = 1 - prog(t, tOut - .2, tOut);
  const card = (x, y, t0, title, icon, col) => {
    const a = easeBack(prog(t, t0, t0 + .3)); if (a <= 0) return;
    c.save(); c.globalAlpha = out; c.translate(x, y); c.scale(a, a); c.rotate(Math.sin(t * 2 + x) * .02);
    c.fillStyle = 'rgba(12,14,20,.86)'; c.strokeStyle = col; c.lineWidth = 9; rrect(c, -230, -120, 460, 240, 36); c.fill(); c.stroke();
    icon(c); c.restore();
    txt(c, title, x, y + 70 * a, 56, { color: col, alpha: out, scale: a, strokeW: 12, ls: 1 });
  };
  card(285, 1640, tA, 'MY VOICE', c2 => { // microphone
    c2.save(); c2.translate(0, -34); c2.fillStyle = '#e9edf2'; c2.strokeStyle = '#111'; c2.lineWidth = 6; rrect(c2, -30, -62, 60, 92, 30); c2.fill(); c2.stroke();
    c2.strokeStyle = '#9aa3ad'; c2.lineWidth = 4; for (let i = -42; i < 26; i += 12) { c2.beginPath(); c2.moveTo(-24, i); c2.lineTo(24, i); c2.stroke(); }
    c2.strokeStyle = '#e9edf2'; c2.lineWidth = 9; c2.beginPath(); c2.arc(0, 0, 44, .15 * Math.PI, .85 * Math.PI); c2.stroke(); c2.fillStyle = '#e9edf2'; c2.fillRect(-5, 42, 10, 24); c2.restore(); }, '#FFD43B');
  card(795, 1640, tB, 'NEVER CHOKE', c2 => { // shield
    c2.save(); c2.translate(0, -34); c2.fillStyle = '#4cc9f0'; c2.strokeStyle = '#111'; c2.lineWidth = 7; c2.beginPath(); c2.moveTo(0, -66); c2.quadraticCurveTo(46, -50, 56, -44); c2.quadraticCurveTo(56, 30, 0, 64); c2.quadraticCurveTo(-56, 30, -56, -44); c2.quadraticCurveTo(-46, -50, 0, -66); c2.fill(); c2.stroke();
    c2.strokeStyle = '#fff'; c2.lineWidth = 9; c2.beginPath(); c2.moveTo(-22, 0); c2.lineTo(-4, 18); c2.lineTo(26, -18); c2.stroke(); c2.restore(); }, '#7FF3FF');
  if (t > tB + .2) txt(c, 'OR', 540, 1640, 70, { color: '#FFFFFF', alpha: out * prog(t, tB + .2, tB + .4), strokeW: 14 });
}
export function subscribe(t, t0, tPress, tOut) {
  if (t < t0 || t > tOut) return; const c = HUD.x, a = easeBack(prog(t, t0, t0 + .3)), press = Math.max(0, 1 - Math.abs(t - tPress) / .12), done = t > tPress;
  const out = 1 - prog(t, tOut - .25, tOut);
  c.save(); c.globalAlpha = out; c.translate(540, 1640); c.scale(a * (1 - press * .08), a * (1 - press * .08));
  c.fillStyle = done ? '#2b2f36' : '#E62117'; c.strokeStyle = '#111'; c.lineWidth = 10; rrect(c, -300, -86, 600, 172, 86); c.fill(); c.stroke();
  // bell
  c.save(); c.translate(-205, 0); c.rotate(done ? Math.sin((t - tPress) * 30) * .4 * Math.exp(-(t - tPress) * 3) : 0); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-30, 26); c.quadraticCurveTo(-30, -36, 0, -40); c.quadraticCurveTo(30, -36, 30, 26); c.closePath(); c.fill(); c.beginPath(); c.arc(0, 32, 9, 0, Math.PI * 2); c.fill(); c.restore();
  c.restore();
  txt(c, done ? 'SUBSCRIBED' : 'SUBSCRIBE', 540 + 45 * a, 1642, 74, { color: '#FFFFFF', alpha: out, scale: a * (1 - press * .08), strokeW: 0.01, stroke: false, shadow: false, ls: 2 });
  if (done) { const k = prog(t, tPress, tPress + .5); for (let i = 0; i < 14; i++) { const ang = i / 14 * Math.PI * 2, r = 120 + k * 240; c.fillStyle = ['#FFD43B', '#FF5FA2', '#7FF3FF', '#A3E635'][i % 4]; c.globalAlpha = (1 - k) * out; c.beginPath(); c.arc(540 + Math.cos(ang) * r * 1.6, 1640 + Math.sin(ang) * r, 12, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; }
}
// film grain + slight warm grade so every set reads as one film
const GR = []; export function grain(t, a = .05) {
  let sd = 12345; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  if (!GR.length) for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = 270; g.height = 480; const x = g.getContext('2d'); const im = x.createImageData(270, 480); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); GR.push(g); }
  const c = HUD.x; c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; c.imageSmoothingEnabled = false; c.drawImage(GR[Math.floor(t * 24) % 4], 0, 0, W, H); c.restore();
}
