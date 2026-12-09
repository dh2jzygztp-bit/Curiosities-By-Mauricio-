// Sagittal cut-away of the head and neck (museum-model style), in centimetres.
// x = forward (face looks to +x), y = up, the cut plane is z = 0 and the tissue goes back to z = -D.
// Moving parts: tongue, soft palate, epiglottis, larynx (+hyoid, trachea), esophagus lumen, bolus.
// newborn: 0 = adult, 1 = newborn (short neck, high larynx docked behind the soft palate) — morphable.
import { THREE, clamp, lerp, smooth, crPoints, offsetPts, slab, capTex, canvasOf, texFrom, noiseTex, wet, matte, fbm, rng, V3 } from './util.js';

// ---------------- adult anatomy (cm) ----------------
const OUTLINE = [[0.5,15.8],[4.6,15.0],[7.4,12.6],[8.5,9.6],[8.25,7.7],[9.3,6.2],[10.9,4.2],[11.05,3.6],[10.5,3.0],[9.6,2.8],[9.95,2.2],[10.05,1.6],[9.75,1.0],[9.95,0.5],[9.9,-0.1],[9.25,-1.25],[9.55,-2.4],[9.6,-3.5],[9.1,-4.6],[7.6,-5.4],[5.6,-6.1],[4.5,-6.9],[4.35,-8.2],[4.75,-9.5],[4.45,-10.8],[4.5,-13.5],[4.7,-17.5],[2.0,-17.55],[-2.0,-17.55],[-5.6,-17.5],[-5.7,-13.0],[-6.1,-8.5],[-7.0,-5.5],[-8.6,-2.4],[-9.7,1.5],[-9.8,6.0],[-8.4,11.0],[-5.0,14.6]];
const HOLE = [[10.15,3.25],[9.5,4.6],[8.0,6.0],[5.6,6.8],[3.0,6.75],[0.9,6.0],[-0.6,4.6],[-1.2,2.6],[-1.35,0.0],[-1.4,-3.0],[-1.35,-6.0],[-1.55,-8.6],[-1.85,-11.0],[-1.95,-14.0],[-2.0,-17.2],[0.6,-17.25],[3.3,-17.2],[3.35,-14.0],[3.4,-11.0],[3.75,-9.4],[3.7,-7.4],[3.75,-6.3],[4.6,-5.75],[6.4,-4.9],[7.8,-3.8],[8.5,-2.2],[8.85,-0.7],[9.25,0.4],[9.3,1.0],[8.9,1.38],[7.4,1.46],[5.4,1.5],[3.6,1.43],[3.22,1.74],[3.6,2.06],[5.4,2.15],[7.4,2.25],[8.9,2.45],[9.7,2.75]];
const BRAIN = [[6.6,11.2],[5.3,13.1],[2.6,14.3],[-1.0,14.4],[-4.6,13.3],[-7.3,10.9],[-8.5,7.2],[-8.4,3.9],[-7.6,2.6],[-6.0,2.9],[-4.2,3.2],[-3.0,4.4],[-1.6,5.6],[0.6,6.7],[3.4,7.45],[5.6,8.0],[6.7,9.4]];
const CEREBELLUM = [[-7.9,3.9],[-8.1,2.5],[-7.0,1.35],[-5.2,1.3],[-4.2,2.2],[-4.6,3.0],[-6.2,3.35]];
const BRAINSTEM = [[-2.9,5.0],[-2.3,4.4],[-2.6,2.6],[-3.25,1.0],[-3.95,0.9],[-3.95,2.6],[-3.7,4.4]];
const HARD_PALATE = [[8.85,1.48],[7.4,1.56],[5.4,1.6],[3.6,1.52],[3.32,1.75],[3.6,1.97],[5.4,2.06],[7.4,2.15],[8.6,2.3],[9.15,1.95]];
const TEETH_UP = [[9.0,1.65],[9.35,1.55],[9.5,0.85],[9.3,0.6],[9.05,0.75],[8.95,1.2]];
const TEETH_LO = [[8.85,0.62],[9.1,0.75],[9.22,0.1],[9.1,-0.55],[8.8,-0.6],[8.7,-0.1]];
const MANDIBLE = [[8.65,-0.65],[9.05,-0.8],[9.2,-1.8],[9.4,-3.3],[9.05,-4.35],[8.15,-4.55],[7.65,-3.6],[7.75,-2.2],[8.25,-1.1]];
const NASAL_BONE = [[8.25,7.6],[9.0,6.6],[9.5,5.9],[9.35,5.72],[8.8,6.35],[8.0,7.25]];
const NASAL_CART = [[9.5,5.9],[10.6,4.3],[10.78,3.7],[10.5,3.62],[10.2,4.2],[9.33,5.72]];
const TURB = [
  [[8.2,3.05],[6.0,3.45],[3.6,3.2],[3.0,2.75],[3.7,2.45],[6.0,2.62],[8.0,2.6]],
  [[7.6,4.7],[5.6,5.0],[3.6,4.6],[3.35,4.1],[5.4,4.15],[7.4,4.05]],
  [[5.8,6.2],[4.2,6.35],[3.2,5.85],[3.6,5.5],[4.9,5.62]],
];
const HYOID = [[3.25,-5.6],[3.75,-5.5],[3.95,-5.8],[3.7,-6.05],[3.25,-5.95]];
const THYROID = [[3.2,-6.35],[3.55,-6.55],[3.85,-7.4],[3.95,-8.1],[3.75,-9.0],[3.5,-9.55],[3.25,-9.5],[3.45,-8.6],[3.55,-7.8],[3.4,-7.0],[3.05,-6.6]];
const LAR_ANT = [[2.95,-6.0],[3.15,-6.4],[3.05,-6.7],[3.3,-7.4],[3.35,-8.4],[3.2,-9.6],[3.05,-10.15],[2.85,-10.6],[2.62,-9.5],[2.2,-9.12],[2.62,-8.9],[2.66,-8.6],[2.32,-8.25],[2.66,-7.9],[2.6,-7.0],[2.5,-6.3]];
const VFOLD = [[2.95,-8.95],[2.22,-9.1],[2.95,-9.32]];
const CRIC_POST = [[0.75,-8.9],[1.25,-8.8],[1.35,-10.0],[1.25,-10.9],[0.7,-10.95],[0.6,-9.8]];
const CRIC_ANT = [[2.95,-10.25],[3.35,-10.1],[3.45,-10.55],[3.0,-10.8]];
const ARYT = [[0.85,-8.85],[1.3,-8.8],[1.55,-7.9],[1.2,-7.55],[0.9,-7.9]];
const LAR_POST = [[0.5,-7.45],[1.05,-7.2],[1.7,-7.7],[1.6,-8.8],[1.5,-10.2],[1.3,-11.0],[0.55,-11.05],[0.42,-9.0]];
const AE_FOLD = [[1.0,-7.3],[1.6,-6.85],[2.3,-6.4],[2.75,-6.12],[2.6,-6.45],[1.9,-6.85],[1.35,-7.4]];
const TONGUE = [[8.75,-0.25],[8.1,0.12],[7.0,0.35],[5.8,0.45],[4.6,0.4],[3.6,0.1],[2.85,-0.6],[2.5,-1.6],[2.45,-2.8],[2.6,-3.9],[2.85,-4.7],[3.15,-5.2],[3.55,-5.45],[4.6,-5.25],[5.9,-4.7],[7.0,-3.9],[7.75,-2.9],[8.0,-1.8],[8.3,-0.95]];
const SOFT_PALATE = [[3.7,2.0],[2.8,1.95],[2.0,1.45],[1.4,0.6],[1.1,-0.4],[0.95,-1.2],[0.97,-1.65],[1.25,-1.6],[1.45,-0.75],[1.85,0.15],[2.5,0.9],[3.2,1.35],[3.7,1.45]];
const EPI_C = [[2.95,-5.85],[2.75,-4.7],[2.35,-3.5],[1.85,-2.7],[1.45,-2.35]];
const VERT = [[1.4,-2.3],[-2.65,-4.15],[-4.55,-6.05],[-6.45,-7.95],[-8.35,-9.85],[-10.25,-11.75],[-12.15,-13.7],[-14.1,-15.65],[-16.05,-17.45]];

// ---------------- newborn transform ----------------
// part: 'head' (default), 'lar' (larynx, trachea, hyoid, esophagus), 'epi' (epiglottis, s = 0 base … 1 tip), 'tongue'
export function nbT(p, k, part = 'head', s = 0, dock = 1) {
  let [x, y] = p;
  if (k <= 0) return [x, y];
  const yc = .5;
  if (y < yc) y = yc + (y - yc) * (1 - .38 * k);                      // short neck
  const wf = smooth(3.2, 5.5, x) * (1 - smooth(5.5, 8.0, y));           // face below the brow shrinks a little
  if (wf > 0) { const f = 1 - .16 * k * wf; x = 4.0 + (x - 4.0) * f; y = 1.0 + (y - 1.0) * f; }
  if (part === 'lar' || part === 'epi') { y += 1.25 * k; x -= .1 * k; }  // larynx sits high (C1–C3)
  if (part === 'epi') { y -= (1 - dock) * .7 * k * s; x -= (.55 * k * s) * (.4 + .6 * dock); }   // tip tucked behind the soft palate
  if (part === 'tongue') { x = 5.2 + (x - 5.2) * (1 + .06 * k); y = -1.6 + (y + 1.6) * (1 + .1 * k); }
  return [x, y];
}

// ---------------- textures for the cut surfaces ----------------
const BOX = [-10.5, 11.8, -18.2, 16.6]; // x0 x1 y0 y1 of the painted cap texture
function paintFlesh(outline, hole, nb) {
  const Wc = 2000, Hc = Math.round(Wc * (BOX[3] - BOX[2]) / (BOX[1] - BOX[0]));
  const c = canvasOf(Wc, Hc), x = c.getContext('2d');
  const sx = Wc / (BOX[1] - BOX[0]), P = p => [(p[0] - BOX[0]) * sx, (BOX[3] - p[1]) * sx];
  const path = pts => { x.beginPath(); crPoints(pts, 200).forEach((v, i) => { const q = P([v.x, v.y]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); };
  // deep muscle with fibre streaks
  x.fillStyle = '#b5524a'; x.fillRect(0, 0, Wc, Hc);
  const R = rng(5 + nb * 9);
  for (let i = 0; i < 900; i++) { const px = R() * Wc, py = R() * Hc, L = 20 + R() * 70, a = -1.25 + (R() - .5) * .5; x.strokeStyle = R() < .5 ? 'rgba(120,30,30,.22)' : 'rgba(230,140,120,.16)'; x.lineWidth = 1 + R() * 2.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
  // fascia lines between muscles
  x.strokeStyle = 'rgba(245,215,190,.35)'; x.lineWidth = 3;
  for (let i = 0; i < 14; i++) { x.beginPath(); let px = R() * Wc, py = R() * Hc; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R() - .5) * 90; py += 40 + R() * 40; x.lineTo(px, py); } x.stroke(); }
  // thyroid gland + strap muscles in front of the trachea
  x.fillStyle = '#9c3f3c'; const tg = P([3.95, -11.6 + nb * 3.2]); x.beginPath(); x.ellipse(tg[0], tg[1], .5 * sx, 1.4 * sx, 0, 0, 7); x.fill();
  // subcutaneous fat + skin bands (stroke clipped inside the outline)
  x.save(); path(outline); x.clip();
  x.lineJoin = 'round';
  x.strokeStyle = '#f2d7a0'; x.lineWidth = 1.25 * sx; path(outline); x.stroke();
  x.strokeStyle = '#efc0a6'; x.lineWidth = .55 * sx; path(outline); x.stroke();
  x.strokeStyle = '#f7d9c8'; x.lineWidth = .22 * sx; path(outline); x.stroke();
  // lips
  x.fillStyle = '#d9776f'; const lp = P(nbT([9.75, 1.0], nb)); x.beginPath(); x.ellipse(lp[0] + .1 * sx, lp[1], .42 * sx, .95 * sx, 0, 0, 7); x.fill();
  x.restore();
  // mucosa lining around the cavities
  x.save(); path(outline); x.clip(); x.strokeStyle = '#e7928a'; x.lineWidth = .45 * sx; path(hole); x.stroke(); x.restore();
  const t = texFrom(c); return capTex(t, BOX[0], BOX[1], BOX[2], BOX[3]);
}
function patternTex(key, w, h, draw) { const c = canvasOf(w, h); draw(c.getContext('2d'), w, h); return texFrom(c); }
let TX = null;
function textures() {
  if (TX) return TX;
  const bone = patternTex('bone', 256, 256, (x, w, h) => { x.fillStyle = '#eadcc0'; x.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 520; i++) { x.fillStyle = `rgba(${150 + R() * 40},${110 + R() * 30},${80},${.25 + R() * .3})`; x.beginPath(); x.ellipse(R() * w, R() * h, 2 + R() * 7, 2 + R() * 5, R() * 3, 0, 7); x.fill(); } });
  const brain = patternTex('brain', 512, 512, (x, w, h) => { const n = fbm(256, 3, 4, 17); const im = x.createImageData(256, 256); for (let i = 0; i < n.length; i++) { const v = n[i] * 11, b = Math.abs(v - Math.round(v)); const d = smooth(.06, .2, b); im.data[i * 4] = 150 + 70 * d; im.data[i * 4 + 1] = 112 + 62 * d; im.data[i * 4 + 2] = 118 + 58 * d; im.data[i * 4 + 3] = 255; } const c2 = canvasOf(256, 256); c2.getContext('2d').putImageData(im, 0, 0); x.drawImage(c2, 0, 0, w, h); });
  const muscle = patternTex('muscle', 256, 256, (x, w, h) => { x.fillStyle = '#a63a3a'; x.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 420; i++) { const px = R() * w, py = R() * h, L = 14 + R() * 50, a = .6 + (R() - .5) * .3; x.strokeStyle = R() < .55 ? 'rgba(90,18,22,.35)' : 'rgba(225,120,110,.22)'; x.lineWidth = 1 + R() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); } });
  const cart = patternTex('cart', 128, 128, (x, w, h) => { x.fillStyle = '#e9eef0'; x.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(170,190,205,${R() * .35})`; x.fillRect(R() * w, R() * h, 2, 2); } });
  const cbl = patternTex('cbl', 256, 256, (x, w, h) => { x.fillStyle = '#c99a8f'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(110,60,60,.55)'; x.lineWidth = 3; for (let i = 0; i < 24; i++) { x.beginPath(); for (let k = 0; k <= 30; k++) { const px = k / 30 * w, py = i * 11 + Math.sin(k * .7 + i) * 4; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } });
  for (const t of [bone, muscle, cart]) t.repeat.set(.5, .5);
  brain.repeat.set(.09, .09); cbl.repeat.set(.4, .4);
  return TX = { bone, brain, muscle, cart, cbl };
}

// ---------------- half tube (trachea / esophagus) ----------------
// profile: [{y, cx, ro, ri, zs}] — ro/ri outer/inner radius, zs flattening of the depth axis
function halfTube(prof, seg = 22) {
  const pos = [], nor = [], uv = [], idx = [], grp = [];
  const ring = (P, r, sgn) => { const out = []; for (let j = 0; j <= seg; j++) { const a = Math.PI / 2 + j / seg * Math.PI; out.push([P.cx + Math.sin(a) * r * -1, P.y, Math.cos(a) * r * P.zs, Math.sin(a) * -sgn, 0, Math.cos(a) * sgn]); } return out; };
  const surf = (useOuter, sgn) => {
    const base = pos.length / 3, rows = prof.map(P => ring(P, useOuter ? P.ro : P.ri, sgn));
    rows.forEach((row, i) => row.forEach(v => { pos.push(v[0], v[1], v[2]); nor.push(v[3], v[4], v[5]); uv.push(v[0], v[1]); }));
    const start = idx.length;
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < seg; j++) {
      const a = base + i * (seg + 1) + j, b = a + seg + 1;
      if (sgn > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    return [start, idx.length - start];
  };
  // cut faces: strips at z = 0 on both sides (front wall at +x side, back wall at -x side)
  const capStart = idx.length;
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    prof.forEach(P => { for (const r of [P.ri, P.ro]) { pos.push(P.cx + side * r, P.y, 0); nor.push(0, 0, 1); uv.push(P.cx + side * r, P.y); } });
    for (let i = 0; i < prof.length - 1; i++) { const a = base + i * 2, b = a + 2; if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const capCount = idx.length - capStart, capVerts = pos.length / 3;
  const [os, oc] = surf(true, 1), [is, ic] = surf(false, -1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.addGroup(capStart, capCount, 0); g.addGroup(os, oc, 1); g.addGroup(is, ic, 2);
  g.computeVertexNormals();
  const nA = g.attributes.normal; for (let i = 0; i < capVerts; i++) nA.setXYZ(i, 0, 0, 1);
  return g;
}

// ---------------- the model ----------------
export function buildSection({ newborn = 0, D = 4.2, shell = true, bolusColor = 0xe8a25a } = {}) {
  const tx = textures();
  const root = new THREE.Group();
  const M = {
    skin: wet(0xf1c8b4, { coat: .5, rough: .5, sheen: .4, bumpScale: .3 }),
    inner: wet(0xd97c76, { alive: { amp: .02, freq: 2, speed: 1.6 } }),
    back: wet(0xc8615f, { bumpScale: 1.6, alive: { amp: .04, freq: 1.5, speed: 1.3 } }),
    filler: matte(0x8e3434, { rough: .8 }),
    boneCap: matte(0xffffff, { map: tx.bone, rough: .75 }), bone: wet(0xeadfc8, { coat: .4, sheen: .1, bumpScale: .4, rough: .5 }),
    cart: wet(0xdfe8ec, { map: tx.cart, coat: .9, sheen: .2, sheenColor: 0xd0e8ff, bumpScale: .3 }),
    brainCap: matte(0xffffff, { map: tx.brain, rough: .6 }), brain: wet(0xd9b2b4, { sheen: .4, bumpScale: .8 }),
    cblCap: matte(0xffffff, { map: tx.cbl, rough: .6 }),
    muscleCap: matte(0xffffff, { map: tx.muscle, rough: .6 }),
    tongue: wet(0xd46a6a, { bumpTex: noiseTex('papillae', { base: 8, oct: 3, seed: 9, cells: 2600, contrast: 1.8 }), bumpScale: 2.2, alive: { amp: .02, freq: 2.2, speed: 2 } }),
    mucosa: wet(0xe48a86, { alive: { amp: .015, freq: 2.5, speed: 1.8 } }),
    enamel: wet(0xfbfaf4, { coat: 1, rough: .2, sheen: 0, bump: false }),
    cord: wet(0xf3e6cf, { sheen: .2, bumpScale: .2 }), disc: wet(0xcfdbe6, { sheen: .1, bumpScale: .2 }),
    tube: wet(0xeaa59c, { side: THREE.DoubleSide, emissive: 0x2a0a08, alive: { amp: .01, freq: 3, speed: 2 } }), ring: wet(0xf0d8d2, { coat: 1, sheen: .1, bumpScale: .2 }),
    eso: wet(0xd8857c, { side: THREE.DoubleSide, emissive: 0x200806 }), esoIn: wet(0xec9a92, { side: THREE.DoubleSide, emissive: 0x300c0a }),
    vfold: wet(0xf4efe8, { coat: 1, sheen: .1, bump: false }),
    bolus: wet(bolusColor, { coat: .8, rough: .45, sheen: .2, bumpTex: noiseTex('food', { base: 10, oct: 4, seed: 21, contrast: 2 }), bumpScale: 3 }),
  };
  M.skin.vertexColors = true;
  const parts = {};
  const put = (name, geo, mat, parent = root) => {
    if (parts[name]) { parts[name].geometry.dispose(); parts[name].geometry = geo; parts[name].material = mat; return parts[name]; }
    const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); parts[name] = m; return m;
  };
  const lar = new THREE.Group(); root.add(lar);       // larynx group (moves up/forward)
  const st = { newborn, dock: 1, palate: 0, larynx: 0, epi: 0, push: 0, base: 0, bolus: null, built: -1 };

  // --- static anatomy (rebuilt only when the newborn amount changes) ---
  function buildStatic() {
    const k = st.newborn, T = (pts, part = 'head') => pts.map(p => nbT(p, k, part));
    const out = T(OUTLINE), hole = T(HOLE).map((p, i) => {
      const q = HOLE[i]; if (k > 0 && q[1] < -5.4 && q[0] > 2.4) { const w = smooth(2.4, 3.2, q[0]); return [p[0], p[1] + 1.25 * k * w * smooth(-17, -11, q[1])]; } return p;
    });
    // base slab = flesh with the airway/food space cut out; inner walls get mucosa colour, outer sides skin colour
    const g = slab(out, -D, 0, { holes: [hole], n: 220, bevel: .12 });
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
    const hp = crPoints(hole, 160);
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i); let dmin = 1e9; for (const h of hp) dmin = Math.min(dmin, (h.x - px) ** 2 + (h.y - py) ** 2);
      const inner = Math.sqrt(dmin) < .3; const c = inner ? [.86, .5, .48] : [1, 1, 1]; col.set(c, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const fleshCap = matte(0xffffff, { map: paintFlesh(out, hole, k), rough: .55 });
    fleshCap.roughness = .5;
    put('flesh', g, [fleshCap, M.skin]);
    put('back', slab(hole, -D - .5, -D + .05, { n: 200, bevel: .05 }), M.back);
    // deep neck tissue behind the tubes
    const fill = T([[-2.1, -9.9], [3.85, -9.9], [3.85, -17.3], [-2.1, -17.3]]);
    put('filler', slab(fill, -D + .02, -1.25, { n: 8, bevel: 0 }), M.filler);
    // skull band, brain, cerebellum, brainstem, cord
    const br = T(BRAIN);
    put('skull', slab(offsetPts(br, .62), -D + .3, .02, { holes: [offsetPts(br, .06)], n: 160, bevel: .1 }), [M.boneCap, M.bone]);
    put('brain', slab(br, -D + .3, .06, { n: 160, bevel: .15 }), [M.brainCap, M.brain]);
    put('cbl', slab(T(CEREBELLUM), -D + .3, .07, { n: 80, bevel: .1 }), [M.cblCap, M.brain]);
    put('stem', slab(T(BRAINSTEM), -D + .3, .07, { n: 80, bevel: .1 }), [M.cord, M.cord]);
    const cordC = T([[-3.65, 1.0], [-4.1, -2.0], [-4.3, -6], [-4.35, -12], [-4.4, -17.45]]);
    const cordPts = [...cordC.map(p => [p[0] + .38, p[1]]), ...cordC.slice().reverse().map(p => [p[0] - .38, p[1]])];
    put('cord', slab(cordPts, -D + .3, .06, { n: 60, bevel: .08 }), [M.cord, M.cord]);
    // vertebrae (bodies + discs + spinous processes)
    VERT.forEach(([y0, y1], i) => {
      const fx = -2.0 - .25 * Math.sin((y0 + 17) / 19 * Math.PI) + .05 * i;
      const body = i === 0 ? [[-1.95, 1.3], [-2.4, 1.95], [-3.05, 1.7], [-3.45, .5], [-3.6, y1], [fx, y1 - .05], [-1.95, -.6]]
        : [[fx, y0], [fx - 1.6, y0 + .05], [fx - 1.7, (y0 + y1) / 2], [fx - 1.6, y1], [fx + .05, y1 - .05], [fx + .12, (y0 + y1) / 2]];
      put('vb' + i, slab(T(body), -D + .2, .04, { n: 40, bevel: .08 }), [M.boneCap, M.bone]);
      if (i > 0) { const dy = y0 + .2; put('disc' + i, slab(T([[fx + .02, dy + .02], [fx - 1.62, dy + .02], [fx - 1.62, y0 - .06], [fx + .02, y0 - .06]]), -D + .2, .03, { n: 12, bevel: .05 }), M.disc); }
      const sp = [[-5.0, y0 - .1], [-6.2, y0 - .5], [-6.35, y1 - .2], [-5.0, y1 + .2]];
      if (i < 7) put('sp' + i, slab(T(sp), -D + .2, .02, { n: 24, bevel: .08 }), [M.boneCap, M.bone]);
    });
    put('atlas', slab(T([[-1.85, 2.2], [-2.45, 2.3], [-2.55, 1.35], [-1.9, 1.25]]), -D + .2, .04, { n: 16, bevel: .06 }), [M.boneCap, M.bone]);
    // face bones, teeth, nasal turbinates
    put('palate', slab(T(HARD_PALATE), -D + .1, .04, { n: 60, bevel: .06 }), [M.boneCap, M.bone]);
    put('mand', slab(T(MANDIBLE), -D + .1, .04, { n: 60, bevel: .08 }), [M.boneCap, M.bone]);
    put('nbone', slab(T(NASAL_BONE), -D + 2.4, .04, { n: 30, bevel: .05 }), [M.boneCap, M.bone]);
    put('ncart', slab(T(NASAL_CART), -D + 2.4, .04, { n: 30, bevel: .05 }), M.cart);
    put('tup', slab(T(TEETH_UP), -2.2, .06, { n: 30, bevel: .06 }), M.enamel);
    put('tlo', slab(T(TEETH_LO), -2.2, .06, { n: 30, bevel: .06 }), M.enamel);
    TURB.forEach((t, i) => put('turb' + i, slab(T(t), -D + .05, -D + 1.9 - i * .3, { n: 60, bevel: .15 }), M.mucosa));
    // larynx pieces (inside the moving group)
    const L = pts => T(pts, 'lar');
    put('hyoid', slab(L(HYOID), -1.8, .05, { n: 30, bevel: .08 }), [M.boneCap, M.bone], lar);
    put('thyroid', slab(L(THYROID), -2.0, .06, { n: 50, bevel: .06 }), M.cart, lar);
    put('larAnt', slab(L(LAR_ANT), -1.9, .03, { n: 80, bevel: .08 }), M.mucosa, lar);
    put('vfold', slab(L(VFOLD), -1.2, .05, { n: 20, bevel: .05 }), M.vfold, lar);
    put('cricP', slab(L(CRIC_POST), -1.6, .06, { n: 30, bevel: .06 }), M.cart, lar);
    put('cricA', slab(L(CRIC_ANT), -1.6, .06, { n: 20, bevel: .05 }), M.cart, lar);
    put('aryt', slab(L(ARYT), -1.4, .06, { n: 30, bevel: .06 }), M.cart, lar);
    put('larPost', slab(L(LAR_POST), -1.9, .03, { n: 60, bevel: .08 }), M.mucosa, lar);
    put('aeFold', slab(L(AE_FOLD), -1.5, .02, { n: 40, bevel: .1 }), M.mucosa, lar);
    // trachea: half tube with cartilage rings
    const tp = []; for (let y = -10.55; y >= -19.6; y -= .25) { const [cx, yy] = nbT([1.85, y], k, 'lar'); tp.push({ y: yy, cx, ro: 1.22 * (1 - .25 * k), ri: .98 * (1 - .25 * k), zs: 1 }); }
    if (!M.trIn) { const rc = canvasOf(64, 256), rx = rc.getContext('2d'); rx.fillStyle = '#f2b8ad'; rx.fillRect(0, 0, 64, 256); const g2 = rx.createLinearGradient(0, 0, 0, 256); g2.addColorStop(0, 'rgba(255,240,235,.0)'); g2.addColorStop(.25, 'rgba(255,240,235,.85)'); g2.addColorStop(.55, 'rgba(255,240,235,.85)'); g2.addColorStop(.8, 'rgba(160,70,70,.25)'); g2.addColorStop(1, 'rgba(255,240,235,0)'); rx.fillStyle = g2; rx.fillRect(0, 0, 64, 256); const rt = texFrom(rc); rt.repeat.set(.2, 1 / .48); M.trIn = wet(0xffffff, { map: rt, side: THREE.DoubleSide, emissive: 0x2a0e0c }); }
    put('trachea', halfTube(tp), [M.tube, M.tube, M.trIn], lar);
    for (let i = 0; i < 18; i++) {
      const [cx, y] = nbT([1.85, -10.95 - i * .48], k, 'lar'), r = 1.24 * (1 - .25 * k);
      put('ring' + i, new THREE.TorusGeometry(r - .02, .09 * (1 - .2 * k), 8, 30, Math.PI * .8), M.ring, lar);
      const rg = parts['ring' + i]; rg.position.set(cx, y, -.02); rg.rotation.set(-Math.PI / 2, 0, 0); rg.scale.set(1, 1, 1);
    }
    // shell (ghost of the other half of the head)
    if (shell) put('shell', shellGeo(out), new THREE.MeshPhysicalMaterial({ color: 0xcfe8ff, transparent: true, opacity: .1, roughness: .15, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color(0x9fd8ff) }));
    st.built = k;
  }
  // ghost head: elliptical cross-sections lofted from the profile, behind the cut plane
  function shellGeo(out) {
    const P = crPoints(out, 260); const ys = []; for (let y = 15.6; y >= -17.2; y -= .35) ys.push(y);
    const rows = ys.map(y => { let xs = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) xs.push(a.x + (y - a.y) / (b.y - a.y) * (b.x - a.x)); } if (xs.length < 2) return null; const x0 = Math.min(...xs), x1 = Math.max(...xs); const wz = y > 6 ? 7.4 : y > -1 ? 6.6 : y > -5 ? 5.8 : 5.2; return [x0, x1, y, Math.min(wz, (x1 - x0) * .55)]; }).filter(Boolean);
    const seg = 28, pos = [], idx = [];
    rows.forEach(([x0, x1, y, wz]) => { const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI; pos.push(cx + Math.cos(a) * rx, y, -Math.sin(a) * wz - .05); } });
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  // --- moving anatomy (rebuilt every frame) ---
  function tonguePts() {
    const k = st.newborn, xb = lerp(8.6, 2.4, st.push), up = st.push > 0 && st.push < 1.05 ? 1 : 0;
    return TONGUE.map((p, i) => {
      let [x, y] = p;
      if (i >= 1 && i <= 6 && st.push > 0) { const w = smooth(xb - .2, xb + .5, x); y = lerp(y, 1.32, w * up * Math.min(1, st.push * 3)); }
      if (i >= 5 && i <= 10) { const w = i === 5 ? .4 : i === 6 ? .8 : i <= 9 ? 1 : .5; x -= 2.5 * st.base * w; y -= .2 * st.base * w; }
      return nbT([x, y], k, 'tongue');
    });
  }
  function softPalatePts() {
    const a = -63 * Math.PI / 180 * st.palate, px = 3.35, py = 1.75;
    return SOFT_PALATE.map(([x, y]) => { const d = Math.hypot(x - px, y - py), w = smooth(.2, 1.4, d), aa = a * w, dx = x - px, dy = y - py; return nbT([px + dx * Math.cos(aa) - dy * Math.sin(aa), py + dx * Math.sin(aa) + dy * Math.cos(aa) + .15 * st.palate * w], st.newborn); });
  }
  function epiPts() {
    // bend the centre line, then thicken
    const f = st.epi, c = [EPI_C[0].slice()]; let s = 0; const segs = EPI_C.length - 1;
    for (let i = 1; i < EPI_C.length; i++) {
      const dx = EPI_C[i][0] - EPI_C[i - 1][0], dy = EPI_C[i][1] - EPI_C[i - 1][1], L = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx);
      s = i / segs; const a = a0 + (35 * Math.min(1, s / .5) + 70 * smooth(.35, .85, s)) * Math.PI / 180 * f;
      const q = c[i - 1]; c.push([q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L]);
    }
    const fine = new THREE.CatmullRomCurve3(c.map(p => V3(p[0], p[1], 0)), false, 'centripetal').getSpacedPoints(16);
    const A = [], B = [];
    fine.forEach((p, i) => {
      const s2 = i / 16, q = fine[Math.min(16, i + 1)], o = fine[Math.max(0, i - 1)]; let tx = q.x - o.x, ty = q.y - o.y; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      const th = (.3 - .17 * s2) * (s2 > .92 ? Math.sqrt(Math.max(0, (1 - s2) / .08)) : 1) / 2 + .02;
      A.push(nbT([p.x - ty * th, p.y + tx * th], st.newborn, 'epi', s2, st.dock)); B.push(nbT([p.x + ty * th, p.y - tx * th], st.newborn, 'epi', s2, st.dock));
    });
    return [...A, ...B.reverse()];
  }
  function esophagus() {
    const k = st.newborn, b = st.bolus, prof = [];
    for (let y = -8.85; y >= -19.6; y -= .18) {
      const [cx, yy] = nbT([-.72, y], k, 'lar');
      let open = 0; if (b && b.eso) { const d = (yy - b.y) / (b.r * 1.6); open = Math.exp(-d * d * 1.6); }
      const squeeze = b && b.eso ? .25 * Math.exp(-(((yy - (b.y + b.r * 2.4)) / .8) ** 2)) : 0;
      const ri = .06 + (b ? b.r * 1.02 : 0) * open, ro = .58 + (b ? b.r * .95 : 0) * open - squeeze;
      prof.push({ y: yy, cx: cx * (1 - .05 * k), ro: ro * (1 - .2 * k), ri: ri * (1 - .1 * k), zs: .85 + .4 * open });
    }
    return halfTube(prof, 18);
  }
  // bolus: a lumpy, squashy ball of chewed food
  const bolus = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), M.bolus); bolus.castShadow = true; root.add(bolus);
  { const p = bolus.geometry.attributes.position, R = rng(4); for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const n = 1 + .08 * Math.sin(v.x * 5 + v.y * 3) + .06 * Math.cos(v.z * 7 - v.x * 2) + .02 * Math.sin(v.x * 23 + v.z * 19 - v.y * 17); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); } bolus.geometry.computeVertexNormals(); }

  function set(s) {
    Object.assign(st, s);
    if (Math.abs(st.built - st.newborn) > 1e-4) buildStatic();
    put('tongue', slab(tonguePts(), -D + .02, .05, { n: 120, bevel: .14 }), [M.muscleCap, M.tongue]);
    put('soft', slab(softPalatePts(), -D + .02, .04, { n: 80, bevel: .12 }), [M.muscleCap, M.mucosa]);
    put('epi', slab(epiPts(), -1.7, .06, { n: 70, bevel: .07 }), M.cart);
    put('eso', esophagus(), [M.eso, M.eso, M.esoIn]);
    const e = st.larynx; lar.position.set(.32 * e, 1.6 * e, 0); parts.epi.position.set(.3 * e, 1.5 * e, 0);
    parts.hyoid.position.set(.25 * e, -.1 * e, 0);
    if (st.bolus && st.bolus.show !== false) {
      const b = st.bolus; bolus.visible = true; bolus.position.set(b.x, b.y, b.z ?? -1.4);
      bolus.scale.set(b.r * (b.sx || 1), b.r * (b.sy || 1), b.r * 1.1); bolus.rotation.z = b.rot || 0;
      if (b.color) M.bolus.color.set(b.color);
    } else bolus.visible = false;
  }
  set({});
  return { root, set, st, parts, M, lar, bolus, D };
}

// path the food follows (adult), u = 0 … 1, returns {x, y, eso}
export const FOOD_PATH = [[5.5, .95], [4.2, 1.0], [2.9, .85], [1.6, .2], [.6, -1.0], [.35, -2.6], [.6, -4.2], [.35, -5.6], [-.3, -7.4], [-.65, -9.2], [-.72, -11.5], [-.72, -14], [-.72, -17]];
const _fp = new THREE.CatmullRomCurve3(FOOD_PATH.map(p => V3(p[0], p[1], 0)), false, 'centripetal');
export function foodAt(u) { const p = _fp.getPointAt(clamp(u)); return { x: p.x, y: p.y, eso: p.y < -8.9 }; }

// ---------- particle paths in cut-away coordinates (cm) ----------
export function airCurve(nb = 0) {
  const pts = [[10.4, 3.25], [8.6, 3.85], [6.2, 3.95], [3.4, 4.2], [1.0, 3.7], [-.35, 2.0], [-.3, -.6], [.25, -3.2], [1.2, -5.4], [1.95, -7.2], [1.95, -9.4], [1.9, -12.5], [1.9, -16]];
  return new THREE.CatmullRomCurve3(pts.map((p, i) => { const q = nbT(p, nb, i >= 8 ? 'lar' : 'head'); return V3(q[0], q[1], -.5); }), false, 'centripetal');
}
export function milkCurve(nb = 1, side = 1) {
  const pts = [[9.6, .95], [7.6, .9], [5.2, .85], [3.2, .4], [2.0, -.9], [1.6, -2.6], [1.3, -4.6], [.2, -6.8], [-.6, -8.8], [-.7, -11], [-.7, -15]];
  return new THREE.CatmullRomCurve3(pts.map((p, i) => { const q = nbT(p, nb, i >= 5 ? 'lar' : 'head'); const z = i >= 4 && i <= 8 ? (side > 0 ? .9 : -3.2) : -1.6; return V3(q[0], q[1], z); }), false, 'centripetal');
}
