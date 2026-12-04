// "Why can't you breathe and swallow at the same time?" — 3D short, 1080x1920.
// Deterministic: window.renderAt(seconds) draws one frame (WebGL scene + 2D HUD overlay).
import { THREE, TIME, clamp, lerp, prog, ease, easeIO, easeOut, easeBack, smooth, bell, V3 } from './util.js';
import { Toon3D, mauPose, extraPose, venv } from './toon3d.js';
import * as hud from './hud.js';
import { SHOTS, setupShots } from './shots.js';

const W = 1080, H = 1920;
export const TOTAL = 62.3;
const glc = document.getElementById('gl'), hc = document.getElementById('hud');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
hud.hudInit(hc);

const camera = new THREE.PerspectiveCamera(40, W / H, .01, 400);
export function aim(cam, p, l, fov = 40, roll = 0) {
  cam.position.set(p[0], p[1], p[2]); cam.up.set(0, 1, 0); cam.lookAt(l[0], l[1], l[2]);
  if (roll) cam.rotateZ(roll); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
// keyframed camera move: keys = [[time, pos, look, fov, roll], ...] in shot-local seconds, eased between
export function camPath(lt, keys, ez = easeIO) {
  let i = 0; while (i < keys.length - 2 && lt > keys[i + 1][0]) i++;
  const A = keys[i], B = keys[Math.min(i + 1, keys.length - 1)];
  const k = B[0] > A[0] ? ez(prog(lt, A[0], B[0])) : 0;
  const L = (a, b) => a.map((v, j) => lerp(v, b[j], k));
  return { p: L(A[1], B[1]), l: L(A[2], B[2]), fov: lerp(A[3] ?? 40, B[3] ?? 40, k), roll: lerp(A[4] || 0, B[4] || 0, k) };
}
// gentle hand-held drift so no frame is ever dead still
export function drift(t, amt = 1) { return [Math.sin(t * .9) * .012 * amt, Math.sin(t * 1.3 + 1) * .008 * amt, Math.cos(t * .7) * .01 * amt]; }
export function project(v, cam = camera) { const p = v.clone().project(cam); if (p.z > 1) return null; return { x: (p.x * .5 + .5) * W, y: (-p.y * .5 + .5) * H }; }

const ctx = { THREE, renderer, camera, aim, camPath, drift, project, hud, Toon3D, mauPose, extraPose, venv, W, H };
setupShots(ctx);

function renderAt(t) {
  t = clamp(t, 0, TOTAL - 1e-3);
  TIME.value = t;
  let shot = SHOTS[0]; for (const s of SHOTS) if (t >= s.t0) shot = s;
  const lt = t - shot.t0;
  hud.hudClear();
  const scene = shot.run(t, lt);
  renderer.setRenderTarget(null);
  renderer.render(scene, camera);
  if (shot.hud) shot.hud(t, lt);
  hud.captions(t);
  hud.vignette(.5);
  hud.grain(t, .045);
  if (window.GLOBAL_HUD) window.GLOBAL_HUD(t);
  const fade = Math.max(1 - prog(t, 0, .12), prog(t, TOTAL - .35, TOTAL));
  if (fade > 0) hud.blackIn(fade);
}
window.renderAt = renderAt; window.TOTAL = TOTAL;
document.fonts.load('900 100px "Inter Display"').then(() => document.fonts.load('100px Anton')).then(() => {
  const q = new URLSearchParams(location.search);
  if (q.has('t')) renderAt(+q.get('t'));
  window.ready = true;
});
