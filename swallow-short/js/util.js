// Shared 3D helpers: procedural textures, wet-tissue materials, spline shapes, particles.
import * as THREE from '../lib/three.module.min.js';
export { THREE };

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeIO = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = t => Math.pow(clamp(t), 3);
export const easeBack = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const bell = (t, a, b, c, d) => Math.min(smooth(a, b, t), 1 - smooth(c, d, t));
export function rng(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- value noise (tileable) ----------
function makeNoise(size, cells, seed) {
  const R = rng(seed), g = [];
  for (let i = 0; i < cells * cells; i++) g.push(R());
  const at = (x, y) => g[((y % cells + cells) % cells) * cells + ((x % cells + cells) % cells)];
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * cells, fy = y / size * cells, ix = Math.floor(fx), iy = Math.floor(fy);
    let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    const a = at(ix, iy), b = at(ix + 1, iy), c = at(ix, iy + 1), d = at(ix + 1, iy + 1);
    out[y * size + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }
  return out;
}
export function fbm(size, base, oct, seed, gain = .5) {
  const out = new Float32Array(size * size); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) { const n = makeNoise(size, base << o, seed + o * 31); for (let i = 0; i < out.length; i++) out[i] += n[i] * amp; tot += amp; amp *= gain; }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
export function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function texFrom(canvas, { repeat = 1, color = true } = {}) {
  const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// grayscale noise texture (bump / roughness)
const _cache = {};
export function noiseTex(key, { size = 512, base = 4, oct = 5, seed = 1, contrast = 1, bias = 0, cells = null, warp = 0 } = {}) {
  if (_cache[key]) return _cache[key];
  const n = fbm(size, base, oct, seed);
  let cv = null;
  if (cells) { // cellular bumps (papillae / mucosa pits)
    const R = rng(seed + 7), pts = []; for (let i = 0; i < cells; i++) pts.push([R() * size, R() * size]);
    const grid = {}; const gs = size / Math.sqrt(cells) * 1.0;
    for (const p of pts) { const k = Math.floor(p[0] / gs) + ',' + Math.floor(p[1] / gs); (grid[k] = grid[k] || []).push(p); }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let best = 1e9; const gx = Math.floor(x / gs), gy = Math.floor(y / gs);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const L = grid[(((gx + dx) % Math.ceil(size / gs)) + Math.ceil(size / gs)) % Math.ceil(size / gs) + ',' + ((((gy + dy) % Math.ceil(size / gs)) + Math.ceil(size / gs)) % Math.ceil(size / gs))];
        if (!L) continue; for (const p of L) { let ddx = Math.abs(p[0] - x); ddx = Math.min(ddx, size - ddx); let ddy = Math.abs(p[1] - y); ddy = Math.min(ddy, size - ddy); const d = ddx * ddx + ddy * ddy; if (d < best) best = d; }
      }
      const d = Math.sqrt(best) / gs; n[y * size + x] = n[y * size + x] * .45 + clamp(1 - d * 1.6) * .55;
    }
  }
  cv = canvasOf(size, size); const cx = cv.getContext('2d'); const im = cx.createImageData(size, size);
  for (let i = 0; i < n.length; i++) { const v = clamp((n[i] - .5) * contrast + .5 + bias) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  cx.putImageData(im, 0, 0);
  return _cache[key] = texFrom(cv, { color: false });
}

// ---------- "alive" tissue: vertex breathing + slow mucus shimmer ----------
export const TIME = { value: 0 };
export function alive(mat, { amp = .03, freq = 1.2, speed = 1.4, axis = null } = {}) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = TIME;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 wp = position;
      float w = sin(wp.x*${freq.toFixed(3)} + uTime*${speed.toFixed(3)}) * cos(wp.y*${(freq * .8).toFixed(3)} - uTime*${(speed * .7).toFixed(3)}) + .5*sin(wp.z*${(freq * 1.7).toFixed(3)} + uTime*${(speed * 1.3).toFixed(3)});
      transformed += normal * w * ${amp.toFixed(4)};`);
  };
  mat.customProgramCacheKey = () => 'alive' + amp + freq + speed;
  return mat;
}

// wet tissue: glossy clearcoat, pink sheen (fake subsurface), bumpy mucosa
export function wet(color, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: o.rough ?? .38, metalness: 0, clearcoat: o.coat ?? 1, clearcoatRoughness: o.coatRough ?? .16,
    sheen: o.sheen ?? .8, sheenColor: new THREE.Color(o.sheenColor ?? 0xff9a8a), sheenRoughness: .45,
    bumpMap: o.bump === false ? null : (o.bumpTex || noiseTex('mucosa', { base: 6, oct: 5, seed: 3, contrast: 1.4, cells: 900 })),
    bumpScale: o.bumpScale ?? 1.2, side: o.side ?? THREE.FrontSide, vertexColors: !!o.vc,
    emissive: new THREE.Color(o.emissive ?? 0x000000), emissiveIntensity: o.ei ?? 1,
    transparent: !!o.transparent, opacity: o.opacity ?? 1,
  });
  if (o.map) m.map = o.map;
  if (o.alive) alive(m, o.alive);
  return m;
}
export function matte(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? .7, metalness: o.metal ?? 0, map: o.map || null, bumpMap: o.bumpTex || null, bumpScale: o.bumpScale ?? 1, side: o.side ?? THREE.FrontSide, vertexColors: !!o.vc, emissive: new THREE.Color(o.emissive ?? 0), emissiveIntensity: o.ei ?? 1, transparent: !!o.transparent, opacity: o.opacity ?? 1 });
  if (o.normalScale) m.bumpScale = o.normalScale;
  return m;
}

// ---------- closed Catmull-Rom outlines ----------
export function crPoints(pts, n = 120, tension = .5) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], 0)), true, 'centripetal', tension);
  return c.getSpacedPoints(n).slice(0, n).map(v => new THREE.Vector2(v.x, v.y));
}
export function crOpen(pts, n = 80) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2] || 0)), false, 'centripetal');
  return c;
}
// offset a closed polygon outward by d (approximate, along vertex normals)
export function offsetPts(pts, d) {
  const n = pts.length, out = [];
  let area = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const p = pts[(i - 1 + n) % n], q = pts[(i + 1) % n];
    let tx = q[0] - p[0], ty = q[1] - p[1]; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
    out.push([pts[i][0] + ty * d * s, pts[i][1] - tx * d * s]);
  }
  return out;
}
export function shapeOf(pts, holes = [], n = 140) {
  const sh = new THREE.Shape(crPoints(pts, n));
  for (const h of holes) sh.holes.push(new THREE.Path(crPoints(h, n)));
  return sh;
}
// extrude a closed outline from z = z0 (back) to z = z1 (front)
export function slab(pts, z0, z1, { holes = [], n = 140, bevel = .06 } = {}) {
  const g = new THREE.ExtrudeGeometry(shapeOf(pts, holes, n), { depth: Math.max(.01, z1 - z0 - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * .8, bevelSegments: 2, curveSegments: 1 });
  g.translate(0, 0, z0 + bevel);
  return g;
}
// map world-space cap UVs (x,y in cm) to a texture covering [x0,x1]x[y0,y1]
export function capTex(tex, x0, x1, y0, y1) { tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.repeat.set(1 / (x1 - x0), 1 / (y1 - y0)); tex.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0)); return tex; }

// ---------- particle streams (air, milk, sparkles) ----------
let _dot = null;
export function dotTex() {
  if (_dot) return _dot; const c = canvasOf(64, 64), x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); _dot = new THREE.CanvasTexture(c); return _dot;
}
export class Stream {
  constructor(curve, { n = 160, size = .3, color = 0x7ff3ff, spread = .3, opacity = .95, additive = true, seed = 1 } = {}) {
    this.curve = curve; this.n = n; this.spread = spread; const R = rng(seed);
    this.ph = Array.from({ length: n }, () => R()); this.off = Array.from({ length: n }, () => [R() - .5, R() - .5, R() - .5]); this.sp = Array.from({ length: n }, () => .7 + R() * .6);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.mat = new THREE.PointsMaterial({ size, map: dotTex(), color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true, toneMapped: false });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false;
  }
  // phase: advancing time*speed; frozen streams just keep the phase; fill 0..1 limits how far along the curve particles exist
  update(phase, { fill = 1, start = 0, wobble = 1, t = 0 } = {}) {
    const a = this.points.geometry.attributes.position, p = V3();
    for (let i = 0; i < this.n; i++) {
      let u = (this.ph[i] + phase * this.sp[i]) % 1; if (u < 0) u += 1;
      const uu = start + u * (fill - start);
      this.curve.getPointAt(clamp(uu, 0, 1), p);
      const o = this.off[i], s = this.spread * (1 + .3 * Math.sin(t * 3 + i));
      a.setXYZ(i, p.x + o[0] * s + Math.sin(t * 2 + i) * .02 * wobble, p.y + o[1] * s, p.z + o[2] * s);
    }
    a.needsUpdate = true;
  }
}

// small helpers for building props
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent = null) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m; }
export function lathe(profile, seg = 48) { return new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), seg); }
export function labelTex(text, { w = 512, h = 256, bg = '#C8A26A', fg = '#2B1B0E', font = 'Anton', size = 130, border = '#5A3A1E', arrow = 0, arrowC = '#111' } = {}) {
  const c = canvasOf(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  // wood grain
  const R = rng(text.length * 13); x.globalAlpha = .18; x.strokeStyle = '#5A3A1E';
  for (let i = 0; i < 26; i++) { x.lineWidth = 1 + R() * 3; x.beginPath(); const y0 = R() * h; x.moveTo(0, y0); for (let k = 0; k <= 8; k++) x.lineTo(k * w / 8, y0 + Math.sin(k + i) * 6); x.stroke(); }
  x.globalAlpha = 1; x.lineWidth = 14; x.strokeStyle = border; x.strokeRect(7, 7, w - 14, h - 14);
  x.fillStyle = fg; x.font = `${size}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const tx = arrow ? w / 2 - arrow * 50 : w / 2; x.fillText(text, tx, h / 2 + 6);
  if (arrow) { x.fillStyle = arrowC; x.beginPath(); const ax = arrow > 0 ? w - 70 : 70, d = arrow; x.moveTo(ax + d * 45, h / 2); x.lineTo(ax - d * 15, h / 2 - 50); x.lineTo(ax - d * 15, h / 2 - 20); x.lineTo(ax - d * 55, h / 2 - 20); x.lineTo(ax - d * 55, h / 2 + 20); x.lineTo(ax - d * 15, h / 2 + 20); x.lineTo(ax - d * 15, h / 2 + 50); x.closePath(); x.fill(); }
  return texFrom(c);
}
