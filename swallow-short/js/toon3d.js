// 2D toon characters (Rick-style: flat, black outline) living as camera-facing cards inside the 3D sets.
// The card is redrawn every frame at the resolution it covers on screen, so close-ups stay razor sharp.
import { THREE, clamp, lerp, rng } from './util.js';

const BOXW = 1040, BOXH = 1060, TOPY = 1020, BOTY = 40;     // toon units covered by the card
const BUCKETS = [160, 320, 640, 1024, 1536, 2048];
let shadowTex = null;
function blobShadow() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return shadowTex = new THREE.CanvasTexture(c);
}

export class Toon3D {
  constructor(spec, { height = 1.75, tint = 0xffffff, shadow = .5, seed = 1 } = {}) {
    this.spec = spec; this.seed = seed;
    this.u = height / 590;
    this.group = new THREE.Group();
    this.pivot = new THREE.Group(); this.group.add(this.pivot);
    this.inner = new THREE.Group(); this.pivot.add(this.inner);
    const g = new THREE.PlaneGeometry(BOXW * this.u, BOXH * this.u); g.translate(0, (TOPY - BOTY) / 2 * this.u, 0);
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .02, side: THREE.DoubleSide, toneMapped: false, color: tint, fog: true });
    this.card = new THREE.Mesh(g, this.mat); this.card.renderOrder = 5; this.inner.add(this.card);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobShadow(), transparent: true, depthWrite: false, opacity: shadow, toneMapped: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = .004; this.shadow.scale.set(260 * this.u, 70 * this.u, 1); this.group.add(this.shadow);
    this.tex = {};
    this.v1 = new THREE.Vector3(); this.v2 = new THREE.Vector3();
  }
  bucket(px) { for (const b of BUCKETS) if (b >= px) return b; return BUCKETS[BUCKETS.length - 1]; }
  canvasFor(b) {
    if (!this.tex[b]) { const c = document.createElement('canvas'); c.height = b; c.width = Math.round(b * BOXW / BOXH); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.tex[b] = { c, t, x: c.getContext('2d') }; }
    return this.tex[b];
  }
  // pose: toon pose; o: {roll, lean, scaleX, squash}
  draw(pose, camera, o = {}) {
    if (!this.group.visible) return;
    this.group.updateWorldMatrix(true, false);
    // face the camera (upright in world, so floors stay floors)
    const wp = this.v1.setFromMatrixPosition(this.group.matrixWorld);
    const q = new THREE.Quaternion(); this.group.getWorldQuaternion(q);
    const target = camera.position.clone();
    if (o.upright !== false) {   // turn towards the camera around the vertical axis, plus only a gentle tilt
      const s0 = this.group.getWorldScale(this.v2).y, mid = wp.clone(); mid.y += 300 * this.u * s0;
      const d = target.sub(mid), yaw = Math.atan2(d.x, d.z), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
      this.pivot.rotation.set(-pitch * (o.tilt ?? .3), yaw, 0, 'YXZ');
    }
    this.inner.rotation.set(0, 0, o.roll || 0);
    const sq = o.squash || 0; this.inner.scale.set((o.scaleX || 1) * (1 + sq * .25), 1 - sq * .25, 1);
    // resolution from on-screen size
    const s = this.group.getWorldScale(this.v2).y;
    const top = wp.clone().add(new THREE.Vector3(0, 620 * this.u * s, 0)).project(camera), bot = wp.clone().project(camera);
    if (bot.z > 1 && top.z > 1) return;
    const px = Math.abs(top.y - bot.y) * 960 * (BOXH / 620) * 1.05;
    const b = this.bucket(Math.min(2048, Math.max(64, px || 64)));
    const T = this.canvasFor(b), x = T.x, k = b / BOXH;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, T.c.width, T.c.height);
    x.setTransform(k, 0, 0, k, (BOXW / 2) * k, TOPY * k);
    window.toon(x, this.spec, 0, 0, 1, Object.assign({ noShadow: true }, pose));
    if (o.after) o.after(x);
    T.t.needsUpdate = true;
    if (this.mat.map !== T.t) { this.mat.map = T.t; this.mat.needsUpdate = true; }
  }
}

// ---------- Mauricio's acting: expression track, lip sync, blinks, brows, eye darts, breathing ----------
// expression per narration line (the ElevenLabs tags)
export const NARR = [
  [0, 'huh'], [3.0, 'trust'], [7.2, 'wow'], [9.25, 'uhoh'], [11.55, 'trust'], [13.15, 'haha'],
  [15.6, 'happy'], [17.5, 'talk'], [20.9, 'talk'], [23.1, 'uhoh'], [24.7, 'ohno'], [25.45, 'wow'], [28.05, 'talk'], [30.55, 'wow'], [32.15, 'blown'],
  [35.2, 'uhoh'], [38.35, 'huh'], [43.25, 'wow'], [46.3, 'determined'], [49.3, 'think'], [52.0, 'calm'], [54.65, 'huh'], [57.4, 'trust'], [59.5, 'happy'], [61.3, 'trust'],
];
export function narrExpr(t) { let e = NARR[0][1]; for (const [s, x] of NARR) if (t >= s) e = x; return e; }
const ENV = () => window.VOICE_ENV || [];
export function venv(t) { const E = ENV(); const i = Math.floor(t * 30); return E[Math.max(0, Math.min(E.length - 1, i))] || 0; }
// brow emphasis: rises on stressed syllables (loudness above its recent average)
export function emph(t) { let a = 0, m = 0; for (let k = 1; k <= 12; k++) { m += venv(t - k / 30); } m /= 12; a = venv(t) - m; return clamp(a * 2.6) * 9; }
// eye darts: small, irregular gaze shifts every 0.4–1.3 s
export function darts(t, seed = 3) { const R = rng(seed); let s = 0, cur = [0, 0]; while (s <= t) { const nx = s + .4 + R() * .9; cur = [(R() - .5) * .35, (R() - .5) * .22]; if (nx > t) break; s = nx; } return cur; }
export function mauPose(t, o = {}) {
  const k = venv(t), talking = window.NARR_ON ? window.NARR_ON(t) : true;
  const d = darts(t);
  const base = o.look || [0, 0];
  const p = {
    expr: o.expr || narrExpr(t),
    talk: talking ? k : 0,
    mouth: talking && !o.mute ? window.mouthAt(t) : null,
    blink: o.blink ?? window.blinkAt(t, 2),
    browUp: (o.browUp || 0) + (talking ? emph(t) : 0),
    look: [clamp(base[0] + d[0], -1, 1), clamp(base[1] + d[1], -1, 1)],
    headY: -k * 6 + Math.sin(t * 2.1) * 2.2 + (o.headY || 0),
    tilt: (o.tilt ?? 0) + Math.sin(t * 1.3) * .025 + k * .05 * Math.sin(t * 6.3),
  };
  return Object.assign({}, o, p, { expr: p.expr, look: p.look, headY: p.headY, tilt: p.tilt });
}
// generic acting for side characters (no voice)
export function extraPose(t, o = {}, seed = 5) {
  const d = darts(t, seed);
  return Object.assign({ blink: window.blinkAt(t, seed), headY: Math.sin(t * 2 + seed) * 2.5, tilt: Math.sin(t * 1.1 + seed) * .03 }, o, { look: [(o.look ? o.look[0] : 0) + d[0] * .6, (o.look ? o.look[1] : 0) + d[1] * .6] });
}
