// Inside the throat, at giant scale (Mauricio = 1.75 units tall).
// +z points out of the mouth, y up. The oral cavity is a horizontal tunnel (z 16.6 → -1),
// the pharynx a tall vertical chamber behind it (centre z = -2.2) whose floor (y = -8.3)
// holds the larynx inlet (front, z = -1.0) and the esophagus (back, z = -4.1).
import { THREE, TIME, clamp, lerp, prog, smooth, bell, easeOut, easeIn, easeBack, V3, rng, wet, matte, noiseTex, Stream, labelTex, canvasOf, texFrom } from './util.js';
import { envMap } from './env.js';
import { venv } from './toon3d.js';

const FLOOR = -8.3, PH_Z = -2.2, LAR_Z = -1.0, ESO_Z = -4.1;

// generic parametric surface: f(u, v) → [x, y, z]; skip(u0, v0, u1, v1) → true removes that quad
function surface(f, nu, nv, skip = null, uvScale = [1, 1]) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(j / nv * uvScale[0], i / nu * uvScale[1]); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    if (skip && skip(i / nu, j / nv, (i + 1) / nu, (j + 1) / nv)) continue;
    const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// value noise in 3D (cheap, deterministic) for organic lumps
const R0 = rng(77), PERM = Array.from({ length: 512 }, () => R0());
function n3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const h = (a, b, c) => PERM[((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) & 511];
  const s = t => t * t * (3 - 2 * t), u = s(xf), v = s(yf), w = s(zf);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h(xi, yi, zi), h(xi + 1, yi, zi), u), L(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v), L(L(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), L(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w);
}
const lump = (x, y, z, f = .6) => (n3(x * f, y * f, z * f) - .5) + .5 * (n3(x * f * 2.3 + 9, y * f * 2.3, z * f * 2.3) - .5);
function vcolor(g, fn) { const p = g.attributes.position, c = []; const col = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), col); c.push(col.r, col.g, col.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }

// tongue mid-line (y, z) from the tip to the vallecula
const TONGUE_MID = [[.2, 15.0], [.95, 13.6], [1.35, 10.5], [1.3, 6.5], [.95, 3.5], [.25, 2.0], [-1.2, 1.15], [-3.6, .78], [-6.0, .62], [-7.15, .5]];

export function buildThroat(renderer) {
  const scene = new THREE.Scene();
  const FOG = new THREE.Color(0x2a0504);
  scene.background = FOG.clone(); scene.fog = new THREE.FogExp2(FOG.clone(), .03);
  if (renderer) { scene.environment = envMap(renderer, { sky: 0x6a1a14, horizon: 0x2a0806, ground: 0x0a0202, panels: [[[0, .3, 1], 0xfff0dc, 26, 12, 6], [[.6, 1, .2], 0xffb4a0, 18, 18, 2], [[-1, .4, -.3], 0xff8070, 14, 20, 1.5]] }); scene.environmentIntensity = .45; }
  const root = new THREE.Group(); scene.add(root);

  const mucoMap = (() => { const N = 1024, c = canvasOf(N, N), x = c.getContext('2d'), Rr = rng(17); x.fillStyle = '#ffffff'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 420; i++) { const px = Rr() * N, py = Rr() * N, r = 20 + Rr() * 90; const g = x.createRadialGradient(px, py, 0, px, py, r); const a = .05 + Rr() * .12; g.addColorStop(0, `rgba(150,30,40,${a})`); g.addColorStop(1, 'rgba(150,30,40,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    for (let i = 0; i < 160; i++) { const px = Rr() * N, py = Rr() * N, r = 10 + Rr() * 50; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(255,235,225,${.08 + Rr() * .12})`); g.addColorStop(1, 'rgba(255,235,225,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    x.lineCap = 'round'; const vein = (px, py, a, w, d) => { if (d > 5 || w < .4) return; let L = 30 + Rr() * 80; x.strokeStyle = `rgba(${120 + Rr() * 40},20,40,${.25 + Rr() * .25})`; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 8; k++) { a += (Rr() - .5) * .7; px += Math.cos(a) * L / 8; py += Math.sin(a) * L / 8; x.lineTo(px, py); } x.stroke(); vein(px, py, a + .5, w * .7, d + 1); if (Rr() < .7) vein(px, py, a - .6, w * .6, d + 1); };
    for (let i = 0; i < 46; i++) vein(Rr() * N, Rr() * N, Rr() * 7, 2.5 + Rr() * 2.5, 0);
    return texFrom(c); })();
  const mapRep = (rx, ry) => { const t = mucoMap.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
  const mucosaBump = noiseTex('throatMucosa', { base: 7, oct: 5, seed: 31, contrast: 1.6, cells: 1400 });
  const wallM = wet(0xffffff, { vc: true, side: THREE.FrontSide, map: mucoMap, bumpTex: mucosaBump, bumpScale: 2.2, sheen: .9, coatRough: .12, alive: { amp: .07, freq: .6, speed: 1.1 } });
  const wallTint = (x, y, z, c) => { const n = n3(x * .35, y * .35, z * .35), v = n3(x * 1.4 + 5, y * 1.4, z * 1.4); c.setRGB(lerp(.8, .95, n) * (1 - .12 * v), lerp(.3, .4, n) - .08 * v, lerp(.31, .38, n) - .06 * v); };

  // ---- oral cavity tunnel ----
  const oralR = z => { const m = smooth(14.5, 16.6, z), e = smooth(2.0, -1.0, z); return { rx: lerp(lerp(4.6, 3.95, e), 3.2, m), up: lerp(3.0, 1.7, m), dn: lerp(2.9, 1.5, m) }; };
  const oral = surface((u, v) => {
    const z = lerp(16.6, -1.0, u), a = v * Math.PI * 2, R = oralR(z), s = Math.sin(a), c = Math.cos(a);
    let x = R.rx * c, y = 2.0 + (s > 0 ? R.up : R.dn) * s;
    const L = 1 + .07 * lump(x, y, z, .7); x *= L; y = 2.0 + (y - 2.0) * L;
    if (s > .45 && z > 6 && z < 13.5) y += .07 * Math.sin(z * 3.2 + Math.abs(x) * .6) * (s - .45);   // palate rugae
    return [x, y, z];
  }, 150, 64, null, [7, 6]);
  vcolor(oral, (x, y, z, c) => { wallTint(x, y, z, c); if (y > 4.2 && z > 4) c.offsetHSL(.0, -.05, .06); });
  const oralMesh = new THREE.Mesh(oral, wallM); root.add(oralMesh);

  // ---- pharynx chamber (vertical, domed top, opening at the front into the mouth) ----
  const phR = y => ({ rx: lerp(3.7, 4.25, smooth(-8.6, -3, y)), rz: lerp(3.1, 3.4, smooth(-8.6, -3, y)) });
  const ph = surface((u, v) => {
    const y = lerp(-8.9, 8.2, u), a = Math.PI / 2 + v * Math.PI * 2, R = phR(y), dome = y > 5 ? Math.sqrt(Math.max(0, 1 - ((y - 5) / 3.2) ** 2)) : 1;
    let x = R.rx * dome * Math.cos(a), z = PH_Z + R.rz * dome * Math.sin(a);
    const L = 1 + .09 * lump(x, y, z, .55) + (z < PH_Z - 2 ? .04 * Math.sin(y * 2.4) : 0); x *= L; z = PH_Z + (z - PH_Z) * L;
    return [x, y, z];
  }, 150, 72, (u0, v0, u1, v1) => { const y0 = lerp(-8.9, 8.2, u0), y1 = lerp(-8.9, 8.2, u1); const am = (v0 + v1) / 2; const d = Math.min(am, 1 - am) * Math.PI * 2; return y0 > -1.15 && y1 < 5.0 && d < 1.12; }, [7, 6]);
  vcolor(ph, (x, y, z, c) => { wallTint(x, y, z, c); const deep = smooth(-2, -9, y); c.multiplyScalar(1 - .25 * deep); });
  root.add(new THREE.Mesh(ph, wallM));

  // ---- tongue ----
  const tMid = new THREE.CatmullRomCurve3(TONGUE_MID.map(([y, z]) => V3(0, y, z)), false, 'centripetal');
  const tWidth = s => lerp(lerp(2.3, 4.3, smooth(0, .18, s)), 3.85, smooth(.42, .62, s));
  const tFrame = s => { const p = tMid.getPointAt(clamp(s)), T = tMid.getTangentAt(clamp(s)); const N = V3(1, 0, 0).cross(T).normalize(); return { p, N }; };
  const tongueAt = (s, w) => {
    const { p, N } = tFrame(s), aw = Math.abs(w);
    let h = -.75 * w * w - 2.2 * smooth(.84, 1, aw) - .2 * Math.exp(-((w / .09) ** 2)) * (1 - smooth(.35, .55, s));
    h += .08 * lump(w * 6, s * 30, 0, .5);
    return [w * tWidth(s), p.y + N.y * h, p.z + N.z * h];
  };
  const tongueG = surface((u, v) => tongueAt(u, v * 2 - 1), 160, 56, null, [3, 14]);
  vcolor(tongueG, (x, y, z, c) => { const n = n3(x * 1.2, y * 1.2, z * 1.2); c.setRGB(.8 + .08 * n, .3 + .06 * n, .33 + .05 * n); if (z < 1.6) c.multiplyScalar(.9); });
  const tongueM = wet(0xffffff, { vc: true, side: THREE.DoubleSide, bumpTex: noiseTex('papillaeBig', { base: 10, oct: 3, seed: 12, cells: 3200, contrast: 1.9 }), map: mapRep(2, 6), bumpScale: 1.8, sheen: .2, rough: .6, coat: .35, coatRough: .3, alive: { amp: .05, freq: .9, speed: 1.6 } });
  const tongue = new THREE.Mesh(tongueG, tongueM); root.add(tongue);
  // circumvallate papillae: a V of bumps near the back of the tongue
  const papM = wet(0xf0a29a, { bumpScale: 1 });
  for (let i = -4; i <= 4; i++) { const s = .4 - Math.abs(i) * .022, w = i * .1, p = tongueAt(s, w); const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 10), papM); m.position.set(p[0], p[1] + .04, p[2]); m.scale.set(1, .45, 1); root.add(m); }

  // ---- teeth ----
  const enamel = wet(0xfaf6ec, { coat: 1, rough: .22, coatRough: .08, sheen: 0, bump: false });
  const toothG = new THREE.CapsuleGeometry(.3, .7, 6, 14);
  const arch = (up) => {
    for (let i = 0; i < 14; i++) {
      const k = (i + .5) / 14 * 2 - 1, x = k * 3.35, z = 15.15 - .36 * x * x, front = 1 - Math.abs(k);
      const m = new THREE.Mesh(toothG, enamel); const w = lerp(1.25, .85, front), h = lerp(.9, 1.25, front);
      m.scale.set(w, h, lerp(1.2, .55, front)); m.rotation.y = Math.atan2(-.72 * x, 1) * -1;
      m.position.set(x, up ? 4.35 - h * .25 : -.05 + h * .25 + .2 * (1 - front), z); root.add(m);
    }
  };
  arch(true); arch(false);
  // the bright world outside the open mouth
  const outC = canvasOf(512, 256), ox = outC.getContext('2d'); const og = ox.createRadialGradient(256, 110, 10, 256, 128, 300); og.addColorStop(0, '#fff6e2'); og.addColorStop(.35, '#ffd9a6'); og.addColorStop(1, '#6a3a24'); ox.fillStyle = og; ox.fillRect(0, 0, 512, 256);
  ox.fillStyle = 'rgba(255,255,240,.9)'; [[150, 60], [360, 60]].forEach(([x, y]) => { ox.beginPath(); ox.arc(x, y, 26, 0, 7); ox.fill(); });
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: texFrom(outC), toneMapped: false, fog: false }));
  outside.position.set(0, 2.1, 17.6); outside.rotation.y = Math.PI; root.add(outside);

  // ---- soft palate gateway: uvula, arches, tonsils ----
  const softM = wet(0xe07a74, { map: mapRep(3, 1), bumpTex: mucosaBump, bumpScale: 1.6, alive: { amp: .04, freq: 1.4, speed: 1.8 } });
  const uv = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.35, .15], [.5, .7], [.42, 1.3], [.3, 1.8], [.32, 2.05], [0, 2.15]].map(([r, y]) => new THREE.Vector2(r, y)), 32), softM);
  const uvula = new THREE.Group(); uvula.position.set(0, 4.95, 1.75); uv.rotation.x = Math.PI; uvula.add(uv); root.add(uvula);
  const archTube = (pts, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'centripetal'), 60, r, 14), softM);
  for (const sx of [-1, 1]) {
    root.add(archTube([[3.95 * sx, -.6, 3.0], [3.55 * sx, 1.6, 2.9], [2.7 * sx, 3.9, 2.5], [1.3 * sx, 4.8, 2.0], [.35 * sx, 4.95, 1.8]], .42));
    root.add(archTube([[3.75 * sx, -1.8, 1.1], [3.5 * sx, 1.4, 1.0], [2.6 * sx, 3.8, 1.25], [1.2 * sx, 4.7, 1.55], [.35 * sx, 4.92, 1.7]], .36));
    const ton = new THREE.Mesh(new THREE.SphereGeometry(.72, 28, 18), wet(0xd8706c, { bumpTex: noiseTex('tonsil', { base: 5, oct: 4, seed: 41, cells: 260, contrast: 2.4 }), bumpScale: 4 }));
    ton.position.set(3.55 * sx, 1.3, 2.05); ton.scale.set(.6, 1.15, .75); root.add(ton);
  }

  // ---- floor of the pharynx with the two exits ----
  const fl = new THREE.Shape(); { const N = 72; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; const p = [4.2 * Math.cos(a), -PH_Z + 3.6 * Math.sin(a)]; i ? fl.lineTo(...p) : fl.moveTo(...p); } }
  const holePath = (cz, rx, rz, star = 0) => { const h = new THREE.Path(); const N = 64; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = 1 + star * Math.cos(a * 7); const p = [rx * r * Math.cos(a), -cz + rz * r * Math.sin(a)]; i ? h.lineTo(...p) : h.moveTo(...p); } return h; };
  fl.holes.push(holePath(LAR_Z, 1.25, 1.05), holePath(ESO_Z, 1.3, .72, .12));
  const floorG = new THREE.ShapeGeometry(fl, 24); floorG.rotateX(-Math.PI / 2);
  const floorM = wet(0xd06a62, { map: mapRep(.3, .3), bumpTex: mucosaBump, bumpScale: 2.6, alive: { amp: .03, freq: 1, speed: 1.3 } });
  const floor = new THREE.Mesh(floorG, floorM); floor.position.y = FLOOR; root.add(floor);
  // puffy rims + arytenoid bumps + aryepiglottic folds
  const rimM = wet(0xe0847c, { map: mapRep(4, 1), bumpTex: mucosaBump, bumpScale: 1.4, alive: { amp: .03, freq: 2, speed: 2 } });
  const rim = (cz, rx, rz, r) => { const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; pts.push(V3(rx * Math.cos(a), FLOOR + .05, cz + rz * Math.sin(a))); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, r, 14, true), rimM); root.add(m); return m; };
  const larRim = rim(LAR_Z, 1.32, 1.1, .2), esoRim = rim(ESO_Z, 1.38, .8, .26);
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 16), rimM); b.position.set(.62 * sx, FLOOR + .12, -2.2); b.scale.set(1, .7, 1.1); root.add(b); }
  // piriform recesses glisten: dark pools
  // ---- larynx tube (down from the inlet) with vocal folds ----
  const larM = wet(0xffffff, { vc: true, side: THREE.FrontSide, map: mucoMap, bumpTex: mucosaBump, bumpScale: 1.6 });
  const larG = surface((u, v) => { const y = lerp(FLOOR + .02, -24, u), a = v * Math.PI * 2, rr = 1 + .06 * Math.sin(y * 5.5) * smooth(-11.5, -13, y); return [1.22 * rr * Math.cos(a), y, LAR_Z + 1.02 * rr * Math.sin(a)]; }, 90, 40, null, [2, 8]);
  vcolor(larG, (x, y, z, c) => { const r = .5 + .5 * Math.sin(y * 5.5); c.setRGB(.95, .6 + .12 * r * smooth(-11.5, -13, y), .58 + .1 * r * smooth(-11.5, -13, y)); });
  root.add(new THREE.Mesh(larG, larM));
  const foldM = wet(0xfbf3ea, { coat: 1, sheen: .2, bump: false });
  const folds = [];
  for (const sx of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(0, -1.0); sh.quadraticCurveTo(.55 * sx, 0, 0, 1.0); sh.lineTo(1.25 * sx, 1.0); sh.lineTo(1.25 * sx, -1.0); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 3 }); g.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, foldM); m.position.set(0, -10.6, LAR_Z); root.add(m); folds.push(m);
    const vf = new THREE.Mesh(g, rimM); vf.position.set(.35 * sx, -9.8, LAR_Z); vf.scale.set(1, 1, .7); root.add(vf);
  }
  // ---- esophagus tube (closed star-fold lumen that opens for food) ----
  const esoM = wet(0xffffff, { vc: true, side: THREE.FrontSide, map: mucoMap, bumpTex: mucosaBump, bumpScale: 2 });
  const esoG = surface((u, v) => { const y = lerp(FLOOR + .02, -24, u), a = v * Math.PI * 2, f = 1 + .16 * Math.cos(a * 7 + y * .3); return [1.3 * f * Math.cos(a), y, ESO_Z + .78 * f * Math.sin(a)]; }, 90, 56, null, [3, 8]);
  vcolor(esoG, (x, y, z, c) => { const f = .5 + .5 * Math.cos(Math.atan2(z - ESO_Z, x) * 7 + y * .3); c.setRGB(.86 + .1 * f, .44 + .12 * f, .42 + .1 * f); });
  const esoTube = new THREE.Mesh(esoG, esoM); root.add(esoTube);

  // ---- epiglottis (leaf on a hinge at the tongue base) ----
  const epiM = wet(0xe49a92, { side: THREE.DoubleSide, bumpTex: mucosaBump, bumpScale: 1.2, sheen: .6 });
  const epiW = s => 1.55 * Math.pow(Math.sin(Math.min(1, s * 1.1) * Math.PI / 2), .55) * Math.sqrt(Math.max(0, 1 - Math.pow(s, 7))) + .35 * (1 - s);
  const epiAt = (s, w) => [w * epiW(s), s * 3.3, -.65 * Math.pow(s, 1.4) - .5 * w * w * smooth(0, .4, s)];
  const epiG = surface((u, v) => epiAt(u, v * 2 - 1), 40, 30);
  const epi = new THREE.Group(); epi.position.set(0, FLOOR + .55, .32); root.add(epi);
  epi.add(new THREE.Mesh(epiG, epiM));
  { const pts = []; for (let i = 0; i <= 40; i++) pts.push(V3(...epiAt(i / 40, -1))); for (let i = 40; i >= 0; i--) pts.push(V3(...epiAt(i / 40, 1))); epi.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false), 120, .1, 10), epiM)); }
  const aeFolds = [];
  for (const sx of [-1, 1]) { const m = archTube([[1.25 * sx, FLOOR + 1.2, .25], [1.25 * sx, FLOOR + .55, -.8], [.75 * sx, FLOOR + .3, -2.0]], .2); m.material = rimM; root.add(m); aeFolds.push(m); }

  // ---- life: mucus strands, droplets, drips, floating motes ----
  const strandM = new THREE.MeshPhysicalMaterial({ color: 0xffe2da, roughness: .08, clearcoat: 1, transparent: true, opacity: .55, sheen: 1, sheenColor: new THREE.Color(0xffffff) });
  const strand = (a, b, sag, r = .035) => { const A = V3(...a), B = V3(...b), M = A.clone().lerp(B, .5); M.y -= sag; const c = new THREE.QuadraticBezierCurve3(A, M, B); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 30, r, 6), strandM); root.add(m); const bead = new THREE.Mesh(new THREE.SphereGeometry(r * 2.4, 12, 8), strandM); bead.position.copy(c.getPoint(.5)); root.add(bead); return m; };
  strand([-2.9, 3.6, 2.3], [-3.2, .9, 2.6], .5); strand([2.6, 3.9, 2.4], [3.5, .4, 2.7], .6, .03); strand([.2, 3.0, 1.75], [1.4, 1.35, 2.6], .4, .025);
  strand([-3.4, -2.5, -3.6], [-2.6, -5.5, -5.0], .4); strand([3.3, -1.0, -4.2], [3.6, -4.5, -1.9], .5, .03); strand([-2.6, -6.6, .4], [-3.3, -7.9, -1.5], .2, .028);
  strand([2.4, 4.4, 6.5], [3.6, 1.0, 7.4], .7, .03); strand([-2.2, 4.5, 9.5], [-3.8, 1.3, 9.0], .8, .028); strand([3.0, -6.8, -3.0], [2.7, -8.1, -4.9], .2, .026);
  const dropM = new THREE.MeshPhysicalMaterial({ color: 0xfff4f0, roughness: .03, clearcoat: 1, transparent: true, opacity: .7 });
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), dropM, 260); root.add(drops);
  { const R = rng(91), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(), p = V3();
    for (let i = 0; i < 260; i++) {
      let pt;
      if (i < 50) { const ss = R() * .95, w = (R() * 2 - 1) * .8; pt = tongueAt(ss, w); pt[1] += .03; }
      else if (i < 190) { const z = lerp(14, 0, R()), a = R() * Math.PI * 2, Rr = oralR(z); pt = [Rr.rx * .97 * Math.cos(a), 2 + (Math.sin(a) > 0 ? Rr.up : Rr.dn) * .97 * Math.sin(a), z]; }
      else { const y = lerp(-8, 4, R()), a = R() * Math.PI * 2, Rr = phR(y); pt = [Rr.rx * .96 * Math.cos(a), y, PH_Z + Rr.rz * .96 * Math.sin(a)]; }
      const r = .02 + R() * R() * .07; p.set(...pt); s.set(r, r * .55, r); m4.compose(p, q, s); drops.setMatrixAt(i, m4);
    } }
  const drips = []; for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 10), dropM); d.scale.set(1, 1.6, 1); root.add(d); drips.push({ m: d, x: [-1.8, 2.2, .6, -3.0, 2.9][i], z: [6, 9, 3.2, -3.5, -1.0][i], y0: [4.7, 4.75, 4.6, 6.2, 5.6][i], y1: [1.2, 1.4, .9, -8.2, -8.2][i], per: 2.2 + i * .37, off: i * .61 }); }
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: .045, color: 0xff9a88, transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending, map: null, sizeAttenuation: true, toneMapped: false }));
  { const R = rng(5), P = []; for (let i = 0; i < 500; i++) { if (i < 250) P.push((R() - .5) * 7, lerp(-.5, 4.6, R()), lerp(15, 0, R())); else P.push((R() - .5) * 6.5, lerp(-8, 6, R()), PH_Z + (R() - .5) * 5.5); } motes.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); motes.userData.base = P.slice(); }
  motes.frustumCulled = false; root.add(motes);

  // ---- flows ----
  const AIR = new THREE.CatmullRomCurve3([V3(0, 2.6, 17), V3(0, 2.9, 10), V3(0, 2.7, 4), V3(0, 1.4, .2), V3(0, -2.6, -1.2), V3(0, -6.5, -1.05), V3(0, -9.5, LAR_Z), V3(0, -16, LAR_Z)], false, 'centripetal');
  const FOOD = new THREE.CatmullRomCurve3([V3(0, 1.9, 15.5), V3(0, 2.0, 10), V3(0, 1.95, 5), V3(0, 1.0, 1.6), V3(0, -1.8, -1.2), V3(0, -5.0, -3.4), V3(0, -7.6, ESO_Z), V3(0, -10.5, ESO_Z), V3(0, -16, ESO_Z)], false, 'centripetal');
  const COUGH = new THREE.CatmullRomCurve3([V3(0, -12, LAR_Z), V3(0, -8.3, LAR_Z), V3(0, -4.5, -1.2), V3(0, 0, -.5), V3(0, 2.6, 4), V3(0, 2.8, 12), V3(0, 2.6, 18)], false, 'centripetal');
  const air = new Stream(AIR, { n: 200, size: .15, color: 0x7fe8ff, spread: 1.0, opacity: .6, seed: 3 }); root.add(air.points);
  const cough = new Stream(COUGH, { n: 420, size: .16, color: 0xbff8ff, spread: 1.8, opacity: .55, seed: 8 }); root.add(cough.points);
  const foodM = wet(0xe0a050, { coat: .6, rough: .5, sheen: .3, bumpTex: noiseTex('crumb', { base: 9, oct: 4, seed: 15, contrast: 2.2 }), bumpScale: 4 });
  const crumbGeo = new THREE.SphereGeometry(1, 28, 18); { const p = crumbGeo.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + .5 * lump(v.x * 2.2, v.y * 2.2, v.z * 2.2, 1)); p.setXYZ(i, v.x, v.y * .8, v.z); } crumbGeo.computeVertexNormals(); }
  const FN = 46, food = new THREE.InstancedMesh(crumbGeo, foodM, FN); root.add(food); food.frustumCulled = false;
  const foodCol = [0xe2a352, 0xc9803a, 0xf0c070, 0xd4904a, 0x9c5a2c]; { const c = new THREE.Color(); for (let i = 0; i < FN; i++) food.setColorAt(i, c.set(foodCol[i % 5])); }
  const crumb = new THREE.Mesh(crumbGeo, foodM.clone()); crumb.material.color.set(0xe8b060); crumb.scale.setScalar(.28); root.add(crumb);
  const glow = (cz, rx, rz, col) => { const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; pts.push(V3(rx * Math.cos(a), FLOOR + .12, cz + rz * Math.sin(a))); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, .08, 8, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, toneMapped: false, fog: false })); root.add(m); return m; };
  const larGlow = glow(LAR_Z, 1.45, 1.25, 0x7ff3ff), esoGlow = glow(ESO_Z, 1.55, .98, 0xffb050);

  // ---- signs ----
  const sign = (text, arrow, bg, fg, pos, face) => {
    const g = new THREE.Group(); g.position.set(...pos);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, 1.0, 10), matte(0x6b4422, { rough: .8 })); post.position.y = .5; g.add(post);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, .72, .08), [matte(0x5a3a1e), matte(0x5a3a1e), matte(0x5a3a1e), matte(0x5a3a1e), new THREE.MeshStandardMaterial({ map: labelTex(text, { bg, fg, size: 110, arrow }), roughness: .6 }), matte(0x5a3a1e)]);
    board.position.y = .95; g.add(board); g.rotation.y = Math.atan2(face[0] - pos[0], face[2] - pos[2]); root.add(g); return g;
  };
  const signA = sign('LUNGS', 0, '#BDEBFF', '#0E3B57', [-1.15, FLOOR, .2], [2.4, -6.6, .4]);
  const signB = sign('STOMACH', 0, '#FFD7A0', '#5A2A0A', [-1.55, FLOOR, -4.95], [2.4, -6.6, .4]);

  // ---- voice: golden sound rings + floating vowels ----
  const ringM = new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: .0, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const rings = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 8, 80), ringM.clone()); m.rotation.x = Math.PI / 2; root.add(m); return m; });
  const letters = 'AEIOU'.split('').map((L, i) => {
    const c = canvasOf(256, 256), x = c.getContext('2d'); x.font = '200px Anton'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.strokeStyle = '#3a1a00'; x.strokeText(L, 128, 140); x.fillStyle = '#FFD84A'; x.fillText(L, 128, 140);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFrom(c), transparent: true, toneMapped: false, fog: false, depthWrite: false })); s.scale.set(1.1, 1.1, 1); root.add(s); return s;
  });
  // the shield he drops (3D, lands with a clang)
  const shG = new THREE.Shape(); shG.moveTo(0, .55); shG.quadraticCurveTo(.4, .42, .46, .36); shG.quadraticCurveTo(.46, -.2, 0, -.52); shG.quadraticCurveTo(-.46, -.2, -.46, .36); shG.quadraticCurveTo(-.4, .42, 0, .55);
  const shieldMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shG, { depth: .06, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: 0x4cc9f0, roughness: .35, metalness: .4 })); root.add(shieldMesh); shieldMesh.visible = false;

  // ---- lights ----
  const mouthSpot = new THREE.SpotLight(0xfff0dc, 300, 60, .62, .9, 1.6); mouthSpot.position.set(0, 3.2, 17.5); mouthSpot.target.position.set(0, -3, -2); scene.add(mouthSpot, mouthSpot.target);
  const hemi = new THREE.HemisphereLight(0xffb4a4, 0x3a0606, .32); scene.add(hemi);
  const phLight = new THREE.PointLight(0xff9a88, 22, 26, 1.6); phLight.position.set(1.5, -2, -.5); scene.add(phLight);
  const lowLight = new THREE.PointLight(0xffb0a0, 16, 16, 1.5); lowLight.position.set(2.2, -5.4, .8); scene.add(lowLight);
  const alarmL = new THREE.PointLight(0xff1a10, 0, 30, 1.2); alarmL.position.set(0, -4, -2.4); scene.add(alarmL);
  const goldL = new THREE.PointLight(0xffc24a, 0, 22, 1.4); goldL.position.set(0, -8.0, LAR_Z); scene.add(goldL);
  const fillL = new THREE.PointLight(0xffe0d0, 10, 10, 1.5); scene.add(fillL);
  const teethL = new THREE.PointLight(0xffe8e0, 18, 9, 1.4); teethL.position.set(0, 2.4, 10.5); scene.add(teethL);

  const SPOTS = { floor: [-2.2, FLOOR, -2.45], voice: [-1.95, FLOOR, -.75], cling: [-.9, FLOOR + 1.6, -.2], ledge: [-.6, .32, 1.95] };
  let shieldState = 0;
  const api = {
    scene,
    tonguePoint(u) { const p = tongueAt(lerp(0, .56, u), 0); return [p[0], p[1] + .02, p[2]]; },
    spot(n) { return SPOTS[n].slice(); },
    shieldDrop(d, t) { shieldMesh.visible = d > 0; if (d <= 0) return; const p = SPOTS.voice, k = easeIn(Math.min(1, d * 1.15)), b = d > .87 ? Math.sin((d - .87) / .13 * Math.PI) * .12 : 0; shieldMesh.position.set(p[0] + .55 + d * .3, lerp(FLOOR + 1.0, FLOOR + .06, k) + b, p[2] + .25); shieldMesh.rotation.set(-Math.PI / 2 * k, 0, .4 * d); },
    update(t, o = {}) {
      const mode = o.mode || 'calm';
      TIME.value = t;
      // breathing walls: the whole chamber swells a touch
      const br = Math.sin(t * 1.4) * .012; root.scale.set(1 + br, 1, 1 + br);
      // drips
      for (const d of drips) { const k = ((t + d.off) % d.per) / d.per; const fall = smooth(.55, 1, k); d.m.position.set(d.x, lerp(d.y0, d.y1, fall * fall), d.z); d.m.scale.set(1, 1.2 + fall * 1.2, 1); d.m.visible = k > .2; }
      // motes drift
      { const a = motes.geometry.attributes.position, B = motes.userData.base; for (let i = 0; i < a.count; i++) a.setXYZ(i, B[i * 3] + Math.sin(t * .3 + i) * .25, B[i * 3 + 1] + Math.sin(t * .2 + i * 1.7) * .3, B[i * 3 + 2] + Math.cos(t * .25 + i * .7) * .25); a.needsUpdate = true; }
      // epiglottis
      let flip = 0; if (mode === 'split') flip = 0; if (mode === 'choke') flip = 0;
      epi.rotation.x = -1.85 * flip + Math.sin(t * 1.7) * .02;
      // flows
      const showAir = mode !== 'voice'; air.points.visible = showAir; if (showAir) air.update(t * (mode === 'choke' && o.cough > 0 ? -.4 : .16), { t });
      food.visible = mode === 'split' || mode === 'signs';
      if (food.visible) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V3(), p = V3(), R = rng(4); for (let i = 0; i < FN; i++) { const ph = R(), sp = .8 + R() * .4, sz = .16 + R() * .2, off = [(R() - .5) * 1.6, (R() - .5) * .8, (R() - .5) * 1.6]; const u = ((ph + t * .11 * sp) % 1); FOOD.getPointAt(u, p); p.x += off[0]; p.y += off[1] * (1 - smooth(.6, .7, u)); p.z += off[2] * (1 - smooth(.6, .7, u)) * .5; e.set(t * sp * 2 + i, t * sp + i * 2, 0); q.setFromEuler(e); s.setScalar(sz); m4.compose(p, q, s); food.setMatrixAt(i, m4); } food.instanceMatrix.needsUpdate = true; }
      larGlow.material.opacity = (mode === 'split' ? o.split || 0 : 0) * (.6 + .4 * Math.sin(t * 8)) + (mode === 'signs' ? .7 * (o.signA || 0) : 0);
      esoGlow.material.opacity = (mode === 'split' ? o.split || 0 : 0) * (.6 + .4 * Math.sin(t * 8 + 1)) + (mode === 'signs' ? .7 * (o.signB || 0) : 0);
      // signs pop out of the floor
      const pop = (g, k) => { g.visible = k > 0; g.scale.setScalar(Math.max(.001, easeBack(k))); g.rotation.z = (1 - k) * .3; };
      pop(signA, mode === 'signs' ? o.signA || 0 : 0); pop(signB, mode === 'signs' ? o.signB || 0 : 0);
      // choke: crumb bounces off Mauricio's head and drops into the larynx; cough blasts it back up
      crumb.visible = mode === 'choke'; cough.points.visible = mode === 'choke' && (o.cough || 0) > 0 && o.cough < 1;
      if (mode === 'choke') {
        const k = o.crumb || 0, c = o.cough || 0, head = V3(SPOTS.floor[0] + .05, FLOOR + 1.85, SPOTS.floor[2]);
        let p;
        if (c > 0) { p = COUGH.getPointAt(clamp(.18 + easeOut(c) * .8)); crumb.rotation.set(t * 20, t * 14, 0); }
        else if (k < .45) { const a = k / .45; p = V3(lerp(-1.2, head.x, a), lerp(1.5, head.y, a * a), lerp(-1.6, head.z, a)); }
        else if (k < .8) { const a = (k - .45) / .35; p = V3(lerp(head.x, -.2, a), head.y + Math.sin(a * Math.PI) * 1.4 - a * 1.2, lerp(head.z, LAR_Z + .2, a)); }
        else { const a = (k - .8) / .2; p = V3(lerp(-.2, 0, a), lerp(head.y - 1.2, -10.2, a * a), lerp(LAR_Z + .2, LAR_Z, a)); }
        crumb.position.copy(p); if (!c) crumb.rotation.set(t * 6, t * 4, 0);
        cough.update(t * 1.6, { t, fill: clamp(c * 1.6), start: 0 });
        alarmL.intensity = (o.alarm || 0) * (1 - c * .3) * (90 + 70 * Math.sin(t * 22));
        folds.forEach((f, i) => f.position.x = (i ? 1 : -1) * Math.sin(t * 60) * .05 * (c > 0 && c < 1 ? 1 : 0));
      } else alarmL.intensity = 0;
      // voice: rings rise out of the larynx, vowels float up, vocal folds buzz
      const v = mode === 'voice' ? o.voice ?? 1 : 0, env = venv(t);
      rings.forEach((r, i) => { const k = ((t * .45 + i / rings.length) % 1); r.visible = v > 0; r.position.set(0, lerp(-10.4, 3.0, k), lerp(LAR_Z, -1.6, k)); r.scale.setScalar(lerp(.9, 4.2, Math.sqrt(k))); r.material.opacity = v * (1 - k) * Math.min(1, k * 8) * (.45 + env * .9); });
      letters.forEach((s, i) => { const k = ((t * .22 + i / 5) % 1); s.visible = v > 0; s.position.set(Math.sin(i * 2.1 + t * .8) * 2.1, lerp(-7.2, 1.5, k), PH_Z + Math.cos(i * 1.7 + t * .6) * 1.6); s.material.opacity = v * Math.min(1, k * 6) * (1 - smooth(.75, 1, k)); s.material.rotation = Math.sin(t * 2 + i) * .2; });
      goldL.intensity = v * (60 + 140 * env); folds.forEach((f, i) => { if (v > 0) f.position.x = (i ? 1 : -1) * (Math.sin(t * 90) * .04 * env + .02); });
      scene.fog.color.copy(FOG).lerp(new THREE.Color(0x3a1c06), v * .8); scene.background.copy(scene.fog.color);
      hemi.color.set(0xffb4a4).lerp(new THREE.Color(0xffd890), v * .7);
      // keep a soft fill near whoever is on screen
      fillL.position.set(o.fill ? o.fill[0] : 2, o.fill ? o.fill[1] : -6, o.fill ? o.fill[2] : 2);
      if (!shieldState) shieldMesh.visible = false;
    },
  };
  return api;
}
