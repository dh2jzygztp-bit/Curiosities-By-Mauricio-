// Thumbnail (1080x1920): the swallow machine at the instant the trap door slams, Mauricio shocked in front, two huge words.
// thumb.html?v=1 → "NO AIR!"   v=2 → "TRAP DOOR"
import { THREE, TIME, V3 } from './util.js';
import { buildStudio } from './studio.js';
import { foodAt } from './section.js';

const W = 1080, H = 1920, q = new URLSearchParams(location.search), V = +(q.get('v') || 1);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const St = buildStudio(renderer), sec = St.sec;
const b = foodAt(+(q.get('u') || .6));
const s = { push: 1, base: .9, palate: 1, larynx: 1, epi: 1, bolus: { x: b.x, y: b.y, r: +(q.get('r') || .6), eso: b.eso, z: -1.6, sy: 1.15, sx: .95 } };
sec.set(s); St.update(33.6, s);
St.scene.fog.near = 120; St.scene.fog.far = 400;
// extra punch light on the flap
const pop = new THREE.PointLight(0xfff0e0, 60, 0, 2); pop.position.set(3.5, -4, 6); St.scene.add(pop);
const cam = new THREE.PerspectiveCamera(31, W / H, .1, 500);
cam.position.set(+(q.get('cx') || 4.4), +(q.get('cy') || -5.4), +(q.get('cz') || 25)); cam.lookAt(+(q.get('lx') || 2.4), +(q.get('ly') || -5.0), -1); cam.updateMatrixWorld();
const P = v => { const p = v.clone().project(cam); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; };

const c = document.getElementById('hud').getContext('2d');
function words(lines, y0) {
  c.save(); c.translate(540, y0); c.rotate(-.045);
  lines.forEach(([t, size, col], i) => {
    c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const y = i * size * .98;
    c.lineJoin = 'round';
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(t, 14, y + 18);                          // drop shadow
    c.strokeStyle = '#000'; c.lineWidth = size * .14; c.strokeText(t, 0, y);
    const g = c.createLinearGradient(0, y - size * .8, 0, y); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    c.fillStyle = g; c.fillText(t, 0, y);
  });
  c.restore();
}
function arrow(x0, y0, x1, y1, col = '#FF2D2D') {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  c.save(); c.translate(x0, y0); c.rotate(a); c.lineJoin = 'round';
  const path = () => { c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(L * .5, -40, L - 90, -26); c.lineTo(L - 100, -70); c.lineTo(L, 0); c.lineTo(L - 100, 70); c.lineTo(L - 90, 26); c.quadraticCurveTo(L * .5, 10, 0, 16); c.closePath(); };
  c.fillStyle = 'rgba(0,0,0,.45)'; c.save(); c.translate(8, 10); path(); c.fill(); c.restore();
  path(); c.strokeStyle = '#000'; c.lineWidth = 16; c.stroke(); c.fillStyle = col; c.fill();
  c.restore();
}
function cross(x, y, r) {
  c.save(); c.translate(x, y); c.lineCap = 'round';
  for (const [w, col] of [[r * .42, '#000'], [r * .28, '#FF2D2D']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.moveTo(r, -r); c.lineTo(-r, r); c.stroke(); }
  c.restore();
}
function glowRing(x, y, r, col) { const g = c.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, col.replace('A', '.45')); g.addColorStop(1, col.replace('A', '0')); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

document.fonts.load('100px Anton').then(() => {
  TIME.value = 33.6; renderer.render(St.scene, cam); renderer.render(St.scene, cam);
  // vignette + punchy contrast
  const vg = c.createRadialGradient(540, 980, 420, 540, 980, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  const tr = P(V3(2.27, -8.4, 0)), bol = P(V3(b.x, b.y, 0));
  glowRing(tr[0], tr[1], 230, 'rgba(127,243,255,A)'); glowRing(bol[0], bol[1], 200, 'rgba(255,220,120,A)');
  // Mauricio, huge and shocked, bottom right, pointing at the trap door
  const mx = +(q.get('mx') || 835), mf = mx < 540; window.toon(c, 'mauricio', mx, +(q.get('my') || 2140), +(q.get('ms') || 1.85), { expr: 'wow', armL: 'whoa', armR: 'pointHi', pointer: true, pointerLen: 230, look: [mf ? .7 : -.7, -.6], browUp: 10, tilt: mf ? .08 : -.08, flip: !mf });
  if (V === 1) cross(tr[0], tr[1], 92);
  if (V === 1) arrow(+(q.get('ax') || 930), +(q.get('ay') || 520), bol[0] + 70, bol[1] - 40);
  else { const ex = +(q.get('tx') || 430), ey = +(q.get('ty') || 985); glowRing(ex, ey, 170, 'rgba(255,240,120,A)'); arrow(+(q.get('ax') || 930), +(q.get('ay') || 640), ex + 60, ey - 30); }
  if (V === 1) words([['NO AIR!', 330, ['#FFF27A', '#FFC400']]], 420);
  else words([['TRAP', 270, ['#FFFFFF', '#E6E6E6']], ['DOOR', 270, ['#FFF27A', '#FFC400']]], 330);
  window.ready = true;
});
