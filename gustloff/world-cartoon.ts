// Wilhelm Gustloff (1945): the whole world, built once. Mauricio (the host, drawn from his model sheet, with lip sync),
// the harbor, the ship, the open sea, the submarine, the torpedoes, the board, and one camera rail for the story.
// Every name starts with GL / gl (all videos share one global scope in the type check).
type GLV = [number, number, number];
type GLP2 = [number, number];
type GLPen = InstanceType<typeof CT.Pen>;

// ---------------- small helpers ----------------
const glC = (x: number) => Math.min(1, Math.max(0, x));
const glE = (x: number) => { const c = glC(x); return c * c * (3 - 2 * c); };
const glLerp = (a: number, b: number, k: number) => a + (b - a) * k;
const glMix = (a: GLV, b: GLV, k: number): GLV => [glLerp(a[0], b[0], k), glLerp(a[1], b[1], k), glLerp(a[2], b[2], k)];
const glAdd = (a: GLV, b: GLV): GLV => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const glQ = (v: number, n = 8) => Math.round(v * n) / n;
/** the time of a key anywhere in the video (falls back to the narration's time in the world test) */
const glK = (id: string, fb: number) => {
  if (typeof SCENES !== 'undefined') for (const s of SCENES.scenes) for (const k of s.keys || []) if (k.id === id) return k.t;
  return fb;
};

// ---------------- Mauricio: drawing ----------------
const GLK = '#111111', GL_SKIN = '#ffffff', GL_HAIR = '#1E1612', GL_HAIR2 = '#3A2B22', GL_JACKET = '#2F7D55',
  GL_LAPEL = '#245f43', GL_PANTS = '#F28C28', GL_SHOE = '#1A1A1A', GL_CHEEK = '#F28B82', GL_PIN = '#A3E635',
  GL_STICK = '#C68B4E', GL_MOUTH = '#5a1e28', GL_TONGUE = '#e86e78';
type GLExpr = 'smile' | 'talk' | 'wow' | 'nope' | 'haha' | 'uhoh' | 'ohno' | 'huh' | 'hmm' | 'trust' | 'mind';
type GLArms = 'rest' | 'explain' | 'pointer' | 'hello' | 'shrug' | 'whoa' | 'point';
interface GLMouth { open: number; wide: number; round: number; smile: number; kind?: 'speech' | 'teeth' | 'wavy' | 'squiggle'; fv?: boolean }
interface GLPose { expr: GLExpr; arms: GLArms; wave?: number; look?: number; lid?: number; say?: GLMouth | null }
type GLEyes = 'open' | 'wide' | 'half' | 'squeeze' | 'winkL';
const GL_FACE: Record<GLExpr, { brow: [number, number, number, number]; eyes: GLEyes; mouth: GLMouth; tilt?: number }> = {
  smile: { brow: [0, 0, 0, 0], eyes: 'open', mouth: { open: 0, wide: 0.4, round: 0, smile: 0.8 } },
  talk: { brow: [0, 0, 0, 0], eyes: 'open', mouth: { open: 0, wide: 0.3, round: 0, smile: 0.45 } },
  wow: { brow: [-16, -16, -16, -16], eyes: 'wide', mouth: { open: 0.7, wide: 0, round: 1, smile: 0 } },
  nope: { brow: [-6, 12, 12, -6], eyes: 'open', mouth: { open: 0, wide: 0.5, round: 0, smile: -0.4, kind: 'teeth' } },
  haha: { brow: [-8, -8, -8, -8], eyes: 'squeeze', mouth: { open: 0.85, wide: 0.8, round: 0, smile: 0.75 } },
  uhoh: { brow: [6, -10, -10, 6], eyes: 'open', mouth: { open: 0, wide: 0.4, round: 0, smile: -0.2, kind: 'wavy' } },
  ohno: { brow: [8, -12, -12, 8], eyes: 'open', mouth: { open: 0.14, wide: 0.15, round: 0, smile: -0.85 } },
  huh: { brow: [2, 2, -14, -20], eyes: 'open', mouth: { open: 0, wide: 0.3, round: 0, smile: -0.2, kind: 'squiggle' }, tilt: -5 },
  hmm: { brow: [0, 5, 5, 0], eyes: 'half', mouth: { open: 0, wide: 0.25, round: 0, smile: -0.15 } },
  trust: { brow: [-2, -2, -6, -8], eyes: 'winkL', mouth: { open: 0, wide: 0.6, round: 0, smile: 0.9 } },
  mind: { brow: [-16, -16, -16, -16], eyes: 'wide', mouth: { open: 0.75, wide: 0.6, round: 0, smile: 0.7 } },
};
/** arm angles in degrees on the canvas (0 = right, 90 = down): [upper arm, forearm] for the viewer-left and -right arm */
const GL_ARMS: Record<GLArms, [[number, number], [number, number]]> = {
  rest: [[100, 95], [80, 85]],
  explain: [[100, 95], [70, -78]],
  pointer: [[115, 10], [-30, -70]],
  hello: [[100, 95], [-40, -95]],
  shrug: [[140, 215], [40, -35]],
  whoa: [[215, -60], [-35, 240]],
  point: [[100, 95], [30, -10]],
};
const glPath = (p: GLPen, pts: GLP2[], fill: string | null, w = 10, col = GLK) => {
  const g = p.g; p.path(pts, true);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (w) { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
};
const glLine = (p: GLPen, pts: GLP2[], w: number, col = GLK) => {
  const g = p.g; p.path(pts, false); g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke();
};
const glEll = (cx: number, cy: number, rx: number, ry: number, n = 40): GLP2[] => {
  const o: GLP2[] = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o;
};
const glBez = (a: GLP2, c: GLP2, b: GLP2, n = 14): GLP2[] => {
  const o: GLP2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
  return o;
};
const glDeg = (d: number) => (d * Math.PI) / 180;

const glEye = (p: GLPen, kind: GLEyes, cx: number, cy: number, look: number, lid: number) => {
  if (kind === 'squeeze') { glLine(p, glBez([cx - 27, cy + 8], [cx, cy - 22], [cx + 27, cy + 8]), 11); return; }
  if (lid >= 0.75) { glLine(p, glBez([cx - 28, cy + 2], [cx, cy + 14], [cx + 28, cy + 2]), 10); return; }
  const wide = kind === 'wide', rx = wide ? 38 : 35, ry = wide ? 43 : 39, pr = wide ? 11 : 16;
  const sc = glEll(cx, cy, rx, ry);
  glPath(p, sc, '#ffffff', 0);
  const px = cx + look * 9, py = cy + (wide ? 2 : 5);
  p.dot(px, py, pr, GLK); p.dot(px - pr * 0.33, py - pr * 0.4, pr * 0.34, '#ffffff');
  if (kind === 'half' || lid > 0.3) {   // upper lid: skin over the top half, a thick lid line
    p.clip(sc, () => { glPath(p, [[cx - rx - 2, cy - ry - 2], [cx + rx + 2, cy - ry - 2], [cx + rx + 2, cy - 1], [cx - rx - 2, cy - 1]], GL_SKIN, 0); });
    glPath(p, sc, null, 9);
    glLine(p, [[cx - rx + 2, cy - 1], [cx + rx - 2, cy - 1]], 10);
    return;
  }
  glPath(p, sc, null, 9);
};
const glMouthDraw = (p: GLPen, m: GLMouth) => {
  const cx = 300, cy = 352, s = m.smile;
  if (m.kind === 'teeth') {
    const r: GLP2[] = [[258, 338], [342, 338], [346, 352], [342, 368], [258, 368], [254, 352]];
    glPath(p, r, '#ffffff', 0);
    glLine(p, [[258, 353], [342, 353]], 5); for (const x of [279, 300, 321]) glLine(p, [[x, 339], [x, 367]], 5);
    glPath(p, r, null, 8); return;
  }
  if (m.kind === 'wavy') { const pts: GLP2[] = []; for (let i = 0; i <= 24; i++) { const x = 262 + (76 * i) / 24; pts.push([x, 356 + 6 * Math.sin((i / 24) * Math.PI * 4)]); } glLine(p, pts, 8); return; }
  if (m.kind === 'squiggle') { const pts: GLP2[] = []; for (let i = 0; i <= 20; i++) { const x = 282 + (54 * i) / 20; pts.push([x, 356 - (i / 20) * 8 + 4 * Math.sin((i / 20) * Math.PI * 3)]); } glLine(p, pts, 8); return; }
  const W = 40 * (1 + 0.5 * m.wide - 0.45 * m.round), H = 3 + 54 * m.open;
  const yc = cy - 10 * s, L: GLP2 = [cx - W, yc], R: GLP2 = [cx + W, yc];
  if (m.open < 0.07) {   // closed: a curve that smiles or frowns, with soft corners
    glLine(p, glBez(L, [cx, cy + 20 * s], R), 9);
    if (s > 0.3) { glLine(p, [[L[0] - 6, L[1] - 4], [L[0] + 2, L[1] + 3]], 6); glLine(p, [[R[0] + 6, R[1] - 4], [R[0] - 2, R[1] + 3]], 6); }
    return;
  }
  let shape: GLP2[];
  if (m.round > 0.5) shape = glEll(cx, cy + H * 0.25, W * 0.85, Math.max(8, H * 0.62));
  else {
    const top = glBez(L, [cx, cy - 0.28 * H - 2 + 6 * s], R), bot = glBez(R, [cx, cy + H * 1.12 + 10 * s], L);
    shape = [...top, ...bot];
  }
  let y0 = Infinity, y1 = -Infinity; for (const q of shape) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  glPath(p, shape, GL_MOUTH, 0);
  p.clip(shape, () => {
    if (m.open > 0.2 && m.round < 0.6) glPath(p, [[cx - W - 4, y0 - 4], [cx + W + 4, y0 - 4], [cx + W + 4, y0 + Math.min(13, H * 0.3)], [cx - W - 4, y0 + Math.min(13, H * 0.3)]], '#ffffff', 0);
    if (m.fv) glPath(p, [[cx - W, y1 - 9], [cx + W, y1 - 9], [cx + W, y1 + 4], [cx - W, y1 + 4]], '#ffffff', 0);
    if (m.open > 0.3) glPath(p, glEll(cx, y1 - (y1 - y0) * 0.12, W * 0.55, (y1 - y0) * 0.3), GL_TONGUE, 0);
  });
  glPath(p, shape, null, 8);
};
const glArm = (p: GLPen, sx: number, sy: number, a: [number, number], o: GLPose, right: boolean) => {
  const L1 = right && o.arms === 'point' ? 110 : 118, L2 = right && o.arms === 'point' ? 95 : 108;
  let a2 = a[1];
  if (right && o.arms === 'hello') a2 += 25 * Math.sin((o.wave ?? 0) * Math.PI * 2);
  const ex = sx + L1 * Math.cos(glDeg(a[0])), ey = sy + L1 * Math.sin(glDeg(a[0]));
  const hx = ex + L2 * Math.cos(glDeg(a2)), hy = ey + L2 * Math.sin(glDeg(a2));
  const arm: GLP2[] = [[sx, sy], [ex, ey], [hx, hy]];
  glLine(p, arm, 30 + 18); glLine(p, arm, 30, GL_JACKET);
  if (right && o.arms === 'pointer') {   // held at the end, black tip
    const d = glDeg(-72), tx = hx + 225 * Math.cos(d), ty = hy + 225 * Math.sin(d), kx = hx + 197 * Math.cos(d), ky = hy + 197 * Math.sin(d);
    glLine(p, [[hx, hy], [tx, ty]], 16); glLine(p, [[hx, hy], [kx, ky]], 8, GL_STICK);
  }
  if (right && o.arms === 'explain') { glLine(p, [[hx, hy], [hx + 2, hy - 30]], 17); glLine(p, [[hx, hy], [hx + 2, hy - 30]], 8, GL_SKIN); }
  glPath(p, glEll(hx, hy, 19, 19, 24), GL_SKIN, 8);
};
const glMauricioDraw = (p: GLPen, light: number, o: GLPose) => {
  const F = GL_FACE[o.expr], A = GL_ARMS[o.arms];
  // legs and shoes
  glPath(p, [[248, 680], [281, 680], [277, 946], [251, 946]], GL_PANTS, 9);
  glPath(p, [[319, 680], [352, 680], [349, 946], [323, 946]], GL_PANTS, 9);
  glPath(p, glEll(250, 954, 40, 19), GL_SHOE, 8); glPath(p, glEll(350, 954, 40, 19), GL_SHOE, 8);
  // neck and jacket
  glPath(p, [[287, 388], [313, 388], [314, 434], [286, 434]], GL_SKIN, 8);
  const torso: GLP2[] = [[252, 425], [348, 425], [372, 442], [377, 520], [376, 692], [224, 692], [223, 520], [228, 442]];
  p.gradFill(torso, GL_JACKET, '#246446', light); glPath(p, torso, null, 10);
  glPath(p, [[284, 426], [316, 426], [300, 472]], '#ffffff', 6);
  glPath(p, [[258, 430], [284, 426], [300, 478], [276, 474]], GL_LAPEL, 6);
  glPath(p, [[342, 430], [316, 426], [300, 478], [324, 474]], GL_LAPEL, 6);
  glLine(p, [[300, 480], [300, 690]], 5);
  glPath(p, glEll(262, 522, 15, 15, 24), GL_PIN, 6);
  glLine(p, [[256, 517], [258, 511], [266, 511], [268, 518], [262, 523], [262, 527]], 4, '#1d3b1d'); p.dot(262, 532, 2.5, '#1d3b1d');
  glPath(p, [[322, 512], [350, 512], [350, 540], [322, 540]], '#2a7350', 5); p.dot(336, 520, 4, '#e7c95a');
  // arms (in front of the jacket)
  glArm(p, 230, 448, A[0], o, false); glArm(p, 370, 448, A[1], o, true);
  // head (tilts as one piece)
  const tilt = F.tilt ?? 0;
  if (tilt) p.rot = [glDeg(tilt), 300, 390];
  const head = glEll(300, 262, 148, 136, 64);
  p.shadedFill(head, GL_SKIN, '#e7e4ee', light, 148); glPath(p, head, null, 11);
  const hair: GLP2[] = [[150, 262], [147, 215], [160, 170], [188, 138], [228, 114], [275, 102], [322, 98], [366, 90], [405, 74],
    [432, 66], [446, 80], [444, 104], [432, 124], [446, 150], [452, 190], [451, 240], [440, 232], [428, 196], [408, 172], [380, 160],
    [350, 168], [318, 176], [285, 170], [255, 172], [226, 184], [200, 204], [178, 232], [165, 262]];
  glPath(p, hair, GL_HAIR, 10);
  glLine(p, glBez([200, 168], [258, 126], [330, 118]), 10, GL_HAIR2); glLine(p, glBez([352, 110], [392, 96], [420, 82]), 9, GL_HAIR2);
  p.g.globalAlpha = 0.85; glPath(p, glEll(198, 324, 22, 13), GL_CHEEK, 0); glPath(p, glEll(402, 324, 22, 13), GL_CHEEK, 0); p.g.globalAlpha = 1;
  const lid = o.lid ?? 0, look = o.look ?? 0;
  glEye(p, F.eyes === 'winkL' ? 'squeeze' : F.eyes, 248, 268, look, F.eyes === 'squeeze' ? 0 : lid);
  glEye(p, F.eyes === 'winkL' ? 'open' : F.eyes, 352, 266, look, F.eyes === 'squeeze' ? 0 : lid);
  const b = F.brow;
  glLine(p, glBez([212, 214 + b[0]], [246, 200 + (b[0] + b[1]) / 2], [282, 210 + b[1]]), 13);
  glLine(p, glBez([318, 202 + b[2]], [354, 189 + (b[2] + b[3]) / 2], [390, 204 + b[3]]), 13);
  const m: GLMouth = o.say && o.say.open > 0.04 ? { ...o.say, smile: F.mouth.kind ? Math.min(0, F.mouth.smile) : F.mouth.smile * 0.7 } : F.mouth;
  glMouthDraw(p, m);
  p.rot = null;
};
/** Mauricio as a `who` for st.person (the key changes with everything that changes the drawing) */
const glMauricio = (o: GLPose) => {
  const q: GLPose = { ...o, wave: glQ(o.wave ?? 0, 12), look: glQ(o.look ?? 0, 4), lid: glQ(o.lid ?? 0, 4),
    say: o.say ? { ...o.say, open: glQ(o.say.open), wide: glQ(o.say.wide, 4), round: glQ(o.say.round, 4) } : null };
  return { key: 'gl-mr|' + JSON.stringify(q), draw: (p: GLPen, light: number) => glMauricioDraw(p, light, q) };
};
/** his own blink: 4 frames every 2.4-4 s, from t alone */
const glLid = (t: number) => {
  const f = Math.round(t * 30), LID = [0.5, 1, 1, 0.5];
  let s = 20;
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; const h = Math.sin(n * 91.7) * 43758.5; s += 72 + Math.round(48 * (h - Math.floor(h))); }
  return 0;
};

// ---------------- lip sync: loudness of the voice (1/30 s) + the letter being said ----------------
const GL_ENV = '0000366433456764322310245665420026763247753100024444212344322210000000000000000003679875688543343246896443367555420010000000000000027766997567777776886100002798778876644788778887655444444687431379876444321000000000000000000035433479998656786554203663321123320000000000000000000000368999999999998888776546789999754699862136765675225765544431000000000004789999878889975347643358998764214444433210000268621111489888877999678754588669977766654323541111379999876555664434788668974114777655665323310223775333203554555432354345434554431000000000002999876787520038973127997421389510013677776447874124336765310267666555775102478511454310000000000003677887765677630023214899874125543333344432222577766775478865444200000000000269999987643124555541000354355456653233321000000000000000014642002565432001210000001247875357887531377446642146446656656642135530000001320222367654434311332475455545555555431002442000000000000145211000599632244444544321455331110000000000000034554457875467742244477447998887654433345532345432234332100000000000000023379999987534699741489864444433334310000000000168999999642148999989987666677520000266423799878764334434899643333454200134422454310000257665456655554334443210000000000037889987766678877776531000266665433444311245411354224665544431000000000000004676788654201343344103321124666654345776654333224445545431246642235543210000000000000023566667765444336643357878886435787786555555667766544443343321111100000000000000167469953588668987765555541036887787588655674003455433310000000000014444566799986433344434420023455542113444312344433333444433220000000000000002577633579865443320000000000000255444555420158867863235554345456664202676445665431134322100157542014665434433334444432134301442355320000000000';
const glAmp = (t: number) => { const i = Math.round(t * 30); return i >= 0 && i < GL_ENV.length ? +GL_ENV[i] / 9 : 0; };
const GL_VOW: Record<string, [number, number, number]> = {   // open, wide, round
  a: [1, 0.55, 0], e: [0.65, 0.85, 0], i: [0.5, 0.95, 0], y: [0.5, 0.9, 0], o: [0.85, 0.1, 0.85], u: [0.55, 0, 1], w: [0.4, 0, 1],
};
const glSay = (t: number): GLMouth | null => {
  if (typeof WORDS === 'undefined' || !WORDS.length) return null;
  const amp = glAmp(t);
  let wd: { w: string; t0: number; t1: number } | null = null;
  for (const w of WORDS) if (t >= w.t0 - 0.03 && t < w.t1 + 0.02) { wd = w; break; }
  if (!wd) return amp > 0.4 ? { open: 0.3 * amp, wide: 0.3, round: 0, smile: 0 } : null;
  let L = wd.w.toLowerCase().replace(/[^a-z]/g, '');
  if (!L) L = /^\D*1945/.test(wd.w) ? 'nineteenfortyfive' : wd.w.includes('000') ? 'thousand' : 'tuu';
  const f = glC((t - wd.t0) / Math.max(0.06, wd.t1 - wd.t0)), i = Math.min(L.length - 1, Math.floor(f * L.length)), ch = L[i];
  let v = 'a';
  for (let d = 0; d < L.length; d++) { const a = L[i - d], b = L[i + d]; if (a && GL_VOW[a] && a !== 'w') { v = a; break; } if (b && GL_VOW[b] && b !== 'w') { v = b; break; } }
  let [op, wi, ro] = GL_VOW[ch === 'w' ? 'w' : v];
  let fv = false;
  if ('mbp'.includes(ch)) op = 0.02;
  else if ('fv'.includes(ch)) { op = 0.2; wi = 0.5; ro = 0; fv = true; }
  op = glC(op * (0.22 + 0.95 * amp));
  return { open: op, wide: wi, round: ro, smile: 0, fv };
};

// ---------------- world pieces ----------------
const GL_MR: GLV = [-4, 1.2, -3];            // Mauricio's spot on the pier (feet)
const GL_DOCKED: GLV = [0, 0, -17];         // the ship's centre when docked
const GL_SEA_X = 500, GL_SUB: GLV = [538, 0, 26];
interface GLWorld {
  st: ReturnType<typeof CT.stage>; ship: THREE.Group; lights: THREE.Object3D[][]; dark: THREE.Object3D[];
  sub: THREE.Group; torps: THREE.Mesh[]; board: THREE.Group; boats: THREE.Group[]; debris: THREE.Mesh[];
}
const GL: { w?: GLWorld } = {};
const glBox = (m: THREE.Material, min: GLV, max: GLV) => {
  const g = new THREE.BoxGeometry(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  const o = new THREE.Mesh(g, m); o.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
  o.castShadow = true; o.receiveShadow = true; return o;
};
const glCyl = (m: THREE.Material, r0: number, r1: number, h: number, at: GLV, seg = 20) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(...at); o.castShadow = true; return o;
};
const glGlow = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.85, 0.95) });
/** the Wilhelm Gustloff: a group centred on the hull (x along the ship, bow at +x, near side +z) */
const glBuildShip = () => {
  const ship = new THREE.Group();
  const hullM = CT.mat('gl-hull', '#5d6873'), whiteM = CT.mat('gl-white', '#ece8de'), deckM = CT.mat('gl-deck', '#b99a6c'),
    funM = CT.mat('gl-funnel', '#e0c46a'), blackM = CT.mat('gl-black', '#26292e'), mastM = CT.mat('gl-mast', '#8a8f94'),
    boatM = CT.mat('gl-boat', '#f4f1e8'), darkWin = CT.mat('gl-win', '#2c3642'), redM = CT.mat('gl-red', '#9b3b33');
  // hull: top-view outline extruded upward (pointed bow at +x, round stern)
  const sh = new THREE.Shape();
  sh.moveTo(-28, -4.5); sh.lineTo(22, -4.5); sh.quadraticCurveTo(30, -3.6, 34, 0); sh.quadraticCurveTo(30, 3.6, 22, 4.5);
  sh.lineTo(-28, 4.5); sh.quadraticCurveTo(-33, 4.2, -33, 0); sh.quadraticCurveTo(-33, -4.2, -28, -4.5);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false, curveSegments: 10 });
  hg.rotateX(-Math.PI / 2); hg.translate(0, -3, 0);
  const hull = new THREE.Mesh(hg, hullM); hull.castShadow = true; hull.receiveShadow = true; ship.add(hull);
  const band = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false, curveSegments: 10 }), redM);
  band.geometry.rotateX(-Math.PI / 2); band.geometry.translate(0, -0.6, 0); band.scale.set(1.004, 1, 1.01); ship.add(band);
  ship.add(glBox(deckM, [-30, 9, -4.3], [22, 9.06, 4.3]));
  ship.add(glBox(whiteM, [-30, 9, 4.2], [24, 9.9, 4.5]), glBox(whiteM, [-30, 9, -4.5], [24, 9.9, -4.2]));
  // superstructure
  ship.add(glBox(whiteM, [-24, 9, -3.3], [16, 12.2, 3.3]), glBox(whiteM, [-24.5, 12.2, -3.6], [16.5, 12.5, 3.6]));
  ship.add(glBox(whiteM, [-18, 12.5, -2.6], [10, 15, 2.6]), glBox(whiteM, [-18.4, 15, -2.9], [10.4, 15.3, 2.9]));
  ship.add(glBox(whiteM, [10, 12.5, -2], [15, 16.6, 2]), glBox(blackM, [10.6, 15.3, 2.01], [14.4, 16.1, 2.05]));
  const fun = glCyl(funM, 2.3, 2.6, 7, [-3, 18.8, 0], 24); fun.scale.set(1, 1, 0.75); ship.add(fun);
  const top = glCyl(blackM, 2.35, 2.35, 1.3, [-3, 22.6, 0], 24); top.scale.set(1, 1, 0.75); ship.add(top);
  ship.add(glCyl(mastM, 0.22, 0.3, 17, [26, 17.5, 0], 8), glCyl(mastM, 0.22, 0.3, 17, [-27, 17.5, 0], 8));
  for (const x of [-21, -14, -7, 0, 7]) for (const z of [3.9, -3.9]) ship.add(glBox(boatM, [x - 2, 12.6, z - 0.6], [x + 2, 13.5, z + 0.6]));
  // windows (near side): dark set + three glowing waves
  const dark: THREE.Object3D[] = [], lights: THREE.Object3D[][] = [[], [], []], on = glGlow();
  const win = (x: number, y: number, z: number, w: number, h: number) => {
    const a = glBox(darkWin, [x - w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z + 0.06]); a.castShadow = false;
    const b = new THREE.Mesh(a.geometry, on); b.position.copy(a.position);
    ship.add(a, b); dark.push(a); lights[Math.abs(Math.round(x * 7 + y * 3)) % 3].push(b);
  };
  for (let x = -22; x <= 14; x += 1.6) win(x, 10.7, 3.3, 0.75, 0.7);
  for (let x = -16; x <= 8.5; x += 1.6) win(x, 13.6, 2.6, 0.75, 0.7);
  for (let x = -27; x <= 20; x += 2) { win(x, 6.6, 4.5, 0.5, 0.5); win(x + 1, 4.4, 4.5, 0.5, 0.5); }
  return { ship, dark, lights };
};
const glBuildSub = () => {
  const g = new THREE.Group(), m = CT.mat('gl-sub', '#3c4a46'), dk = CT.mat('gl-subdk', '#2a3330');
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.7, 26, 6, 16), m); hull.rotation.x = Math.PI / 2; hull.position.set(0, -1.1, 0); g.add(hull);
  g.add(glBox(m, [-1.1, -0.5, -2.5], [1.1, 2.6, 2.2]), glBox(dk, [-1.2, 2.6, -2.6], [1.2, 2.8, 2.3]));
  g.add(glCyl(dk, 0.12, 0.14, 3, [0, 4.2, -1.2], 8), glBox(dk, [-0.2, 5.6, -1.6], [0.2, 5.85, -1.0]));
  return g;
};
const glBuildBoard = () => {
  const g = new THREE.Group(), wood = CT.mat('gl-wood', '#8a5a3c'), face = CT.mat('gl-board', '#2f3b36'), frame = CT.mat('gl-frame', '#6b4630');
  g.add(glBox(wood, [-0.62, 0, -0.1], [-0.52, 2.5, 0]), glBox(wood, [0.52, 0, -0.1], [0.62, 2.5, 0]), glBox(wood, [-0.05, 0, -0.5], [0.05, 2.3, -0.4]));
  g.add(glBox(frame, [-0.72, 1.05, -0.02], [0.72, 2.45, 0.06]), glBox(face, [-0.66, 1.11, 0.06], [0.66, 2.39, 0.08]));
  return g;
};
const glBuildBoat = (key: string, col: string) => {
  const g = new THREE.Group(), m = CT.mat(key, col), w = CT.mat('gl-white', '#ece8de');
  g.add(glBox(m, [-8, -1, -1.6], [8, 2.6, 1.6]), glBox(w, [-3, 2.6, -1.1], [3, 4.6, 1.1]), glCyl(CT.mat('gl-mast', '#8a8f94'), 0.15, 0.15, 6, [1, 6.5, 0], 6));
  const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), glGlow()); l1.position.set(1, 9.5, 0); g.add(l1);
  const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.4, 0.3) })); l2.position.set(7.5, 3, 1.7); g.add(l2);
  return g;
};
const glInit = (w: World) => {
  const st = CT.stage(w, { light: 'day' });
  // the sea: a painted wave texture on one big plane
  const waves = CT.paint.ctex('gl-waves', 512, 512, (g, r) => {
    g.fillStyle = '#3d6e92'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      const x = r() * 512, y = r() * 512, l = 20 + r() * 40;
      g.strokeStyle = r() < 0.5 ? 'rgba(120,170,205,0.55)' : 'rgba(30,70,100,0.5)'; g.lineWidth = 3 + r() * 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke();
    }
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), CT.mat('gl-sea', { map: CT.paint.rep(waves, 220, 220) }));
  sea.position.set(300, 0, 0); sea.receiveShadow = true; st.add(sea);
  // the pier, its edge, bollards, crates, houses
  const b = CT.batch(), stone = CT.mat('gl-pier', { map: CT.paint.stoneHD() }), dark = CT.mat('gl-bollard', '#2b2b30'),
    crate = CT.mat('gl-crate', { map: CT.paint.planksHD() });
  CT.box(b, stone, [-40, -2, -8], [44, 1.2, 40], 3);
  for (let x = -36; x <= 40; x += 6) CT.box(b, dark, [x - 0.3, 1.2, -7.6], [x + 0.3, 1.9, -7.0]);
  for (const [x, z, h] of [[27, 9, 1.2], [28.4, 9.2, 1.2], [27.6, 10.5, 1.1], [31, 2, 1.2], [-14, 2, 1.2], [-15.3, 2.4, 1]] as GLV[]) CT.box(b, crate, [x - 0.6, 1.2, z - 0.6], [x + 0.6, 1.2 + h, z + 0.6], 1.2);
  for (const z of [4, 14, 24]) CT.house(b, -34, z, { yaw: Math.PI / 2, w: 9, d: 7, h: [8.4, 7, 9.8][z % 3], style: z % 5, y: 1.2 });
  for (const z of [8, 18]) CT.house(b, 38, z, { yaw: -Math.PI / 2, w: 9, d: 7, h: 8.4, style: (z + 1) % 5, y: 1.2 });
  CT.build(b, st);
  // gangway
  const gw = new THREE.Group(), plank = CT.mat('gl-plank', '#9a7550');
  const len = Math.hypot(7.8, 4.8), ramp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, len), plank);
  ramp.rotation.x = Math.atan2(7.8, 4.8); ramp.position.set(9.5, 1.2 + 3.9, -7.4 - 2.4); ramp.castShadow = true; gw.add(ramp);
  for (const dx of [-0.75, 0.75]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, len), plank); r.rotation.x = ramp.rotation.x; r.position.set(9.5 + dx, 2.2 + 3.9, -7.4 - 2.4); gw.add(r); }
  st.add(gw);
  const S = glBuildShip(); st.add(S.ship);
  const sub = glBuildSub(); st.add(sub);
  const torpM = CT.mat('gl-torp', '#6f777c');
  const torps = [0, 1, 2].map(() => { const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 2.6, 4, 10), torpM); t.rotation.x = Math.PI / 2; st.add(t); return t; });
  const board = glBuildBoard(); st.add(board);
  const boats = [glBuildBoat('gl-boat1', '#4a5560'), glBuildBoat('gl-boat2', '#55504a')]; boats.forEach((o) => st.add(o));
  const debris = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.4 + (i % 3) * 0.5, 0.35, 0.9), crate); st.add(m); return m; });
  GL.w = { st, ship: S.ship, lights: S.lights, dark: S.dark, sub, torps, board, boats, debris };
  return st;
};

// ---------------- the story: every piece posed from the story time T ----------------
const glShipX = (T: number) => GL_SEA_X + 3 * (Math.min(T, glK('hit', 34.54)) - 25.51);
const GL_GANG: GLV[] = [[40, 1.2, -5], [9.5, 1.2, -6.9], [9.5, 1.3, -7.6], [9.5, 9.0, -12.2]];
const GL_GANG_L: GLV[] = [[-38, 1.2, -6.3], [9.5, 1.2, -6.9], [9.5, 1.3, -7.6], [9.5, 9.0, -12.2]];
/** one refugee on the path pier -> gangway -> deck: position and walking direction for path distance d */
const glCrowdAt = (d: number, path: GLV[] = GL_GANG): { at: GLV; dir: [number, number] } | null => {
  let left = d;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (left <= l) return { at: glMix(a, b, left / l), dir: [b[0] - a[0], b[2] - a[2]] };
    left -= l;
  }
  return null;
};
const GL_PATH_LEN = 31.6 + 0.7 + 9.0, GL_PATH_LEN_L = 47.5 + 0.7 + 9.0;
/** worried faces, each refugee keeps its own */
const GL_WORRY = ['nervous', 'stern', 'pained', 'shock', 'dazed', 'nervous', 'relief_open', 'stern', 'pained', 'neutral', 'shock', 'dazed'];
/** Mauricio's pose in the story */
const glMrPose = (T: number): GLPose => {
  const k = (id: string, fb: number) => glK(id, fb);
  let expr: GLExpr = 'talk', arms: GLArms = 'rest';
  if (T < 4.11) { expr = T > k('wasnt', 1.98) ? 'nope' : 'talk'; arms = 'explain'; }
  else if (T < 9.11) { expr = 'talk'; arms = T > k('gustloff', 8.06) - 0.6 ? 'point' : 'rest'; }
  else if (T < 17.75) { expr = 'ohno'; arms = 'rest'; }
  else if (T < 20.78) { expr = 'talk'; arms = 'pointer'; }
  else if (T < 25.51) { expr = T > k('children', 24.72) - 0.1 ? 'ohno' : 'talk'; arms = 'explain'; }
  else if (T < 42.11) { expr = 'uhoh'; arms = 'whoa'; }
  else if (T < 44.93) { expr = T > k('six', 42.62) ? 'mind' : 'talk'; arms = 'pointer'; }
  else if (T < 47.59) { expr = 'huh'; arms = 'shrug'; }
  else if (T < 52.41) { expr = T > k('silent', 51.7) - 0.1 ? 'hmm' : 'talk'; arms = 'explain'; }
  else { expr = T > k('forget', 56.72) - 0.1 ? 'hmm' : T > 54.2 ? 'huh' : 'talk'; arms = T > 54.2 ? 'shrug' : 'explain'; }
  return { expr, arms };
};
interface GLCam { p: GLV; g: GLV; f: number; r: number; dof: number; focus?: GLV }
const glCamBlend = (a: GLCam, b: GLCam, k: number): GLCam => ({ p: glMix(a.p, b.p, k), g: glMix(a.g, b.g, k), f: glLerp(a.f, b.f, k), r: glLerp(a.r, b.r, k), dof: glLerp(a.dof, b.dof, k), focus: k < 0.5 ? a.focus : b.focus });
const GL_FACE_AT: GLV = glAdd(GL_MR, [0, 1.62, 0]);
const glClose = (T: number, t0: number, push = 0.45, d = 2.8): GLCam => ({ p: glAdd(GL_MR, [0.9, 1.9, d + 2.6 - push * glE((T - t0) / 4)]), g: glAdd(GL_MR, [0.2, 1.3, 0]), f: 36, r: 2, dof: 3, focus: GL_FACE_AT });
const glBoardCam = (T: number, t0: number): GLCam => ({ p: glAdd(GL_MR, [1.2, 2.7, 10.6 - 0.5 * glC((T - t0) / 3)]), g: glAdd(GL_MR, [0.7, 1.2, -1]), f: 36, r: 0, dof: 2, focus: glAdd(GL_MR, [0.5, 1.6, 0]) });
/** the opening: a wide diagonal look down the pier, refugees streaming past behind Mauricio */
const glHook = (T: number): GLCam => ({ p: glAdd(GL_MR, [8.6 - 0.8 * glE(T / 4), 3.0, 6.8 - 0.6 * glE(T / 4)]), g: glAdd(GL_MR, [-3.5, 1.4, -4.2]), f: 38, r: 1.5, dof: 0 });
/** the camera rail: one function of the story time for the whole video */
const glCam = (T: number): GLCam => {
  const W1 = (T: number): GLCam => ({ p: [50 - 1.0 * glC((T - 7.9) / 1.5), 15, 40 - 1.2 * glC((T - 7.9) / 1.5)], g: [-1, 9, -17], f: 40, r: 0, dof: 0 });
  const W2 = (T: number): GLCam => ({ p: [-22 + 1.2 * glC((T - 9.11) / 3.9), 19, 20], g: [2, 1.2, -6], f: 40, r: 0, dof: 0 });
  const D = (T: number): GLCam => ({ p: [25 - 1.2 * (T - 13.3), 3.4, 7.5], g: [15 - 1.2 * (T - 13.3), 2.2, -5], f: 36, r: 1.5, dof: 0 });
  const E = (T: number): GLCam => ({ p: glAdd(GL_MR, [3.2, 2.6, 9.2 - 0.25 * (T - 18)]), g: glAdd(GL_MR, [0.6, 1.4, -3]), f: 38, r: 2, dof: 2, focus: GL_FACE_AT });
  const F = (T: number): GLCam => ({ p: [26 - 0.4 * glC((T - 22.4) / 1.5), 5, 14], g: [3, 8, -13], f: 40, r: 0, dof: 0 });
  const G = (T: number): GLCam => ({ p: [16.5, 5.6, 1.2 - 0.3 * glC((T - 24.9) / 0.9)], g: [9.5, 5.0, -10], f: 38, r: 2, dof: 6, focus: [9.5, 4.5, -9.5] });
  if (T < 4.11) return glHook(T);
  if (T < 9.11) return glCamBlend(glHook(4.11), W1(T), glE((T - 4.4) / 3.4));
  if (T < 13.01) return W2(T);
  if (T < 17.75) return D(T + 0.3);
  if (T < 20.78) return E(T);
  if (T < 25.51) return glCamBlend(glCamBlend(E(20.78), F(T), glE((T - 20.9) / 1.5)), G(T), glE((T - 23.9) / 1.0));
  if (T < 30.38) { const x = glShipX(T); return { p: [x - 14 + 0.6 * (T - 25.51), 6.5, 44 - 0.8 * (T - 25.51)], g: [x + 4, 8.5, -17], f: 38, r: 0, dof: 0 }; }
  if (T < 31.6) return { ...glClose(T, 30.38, 0.3, 3.2), r: -3 };
  const xh = glShipX(99);
  if (T < 33.93) return { p: [GL_SUB[0] + 15, 7.5, 52 - 0.6 * (T - 31.6)], g: [532, 2.5, 2], f: 40, r: 0, dof: 0 };
  if (T < 36.81) return { p: [xh + 30 - 1.2 * (T - 33.93), 8.5 + 1.5 * glE((T - 35.2) / 1.6), 44], g: [xh - 3, 5.5 - 1.5 * glE((T - 35.2) / 1.6), -14], f: 40 - 5 * glE((T - glK('hit', 34.54)) / 0.15) + 5 * glE((T - glK('hit', 34.54) - 0.8) / 1.2), r: 0, dof: 0 };
  const S10 = (T: number): GLCam => ({ p: [xh - 12 + 0.8 * (T - 36.81), 6, 56], g: [xh - 2, 3, -17], f: 40, r: 0, dof: 0 });
  if (T < 39.59) return S10(T);
  if (T < 42.11) return { p: [xh + 14 - 3 * glE((T - 39.59) / 2.5), 9 + 11 * glE((T - 39.59) / 2.5), 30 + 6 * glE((T - 39.59) / 2.5)], g: [xh - 2, 0, -14], f: 40, r: 0, dof: 0 };
  if (T < 44.93) return glBoardCam(T, 42.11);
  if (T < 47.59) return glCamBlend(glBoardCam(44.93, 42.11), glClose(T, 44.93, 0.2, 2.9), glE((T - 45.2) / 1.1));
  if (T < 52.41) return glCamBlend(glClose(47.59, 44.93, 0.2, 2.9), glBoardCam(T, 47.9), glE((T - 47.9) / 1.1));
  const low: GLCam = { p: glAdd(GL_MR, [-3.6, 1.7, 7.4 - 0.4 * glE((T - 52.41) / 2)]), g: glAdd(GL_MR, [0.6, 1.5, -2]), f: 38, r: -2, dof: 0 };
  return glCamBlend(low, { p: glAdd(GL_MR, [2.5, 5.5, 14]), g: glAdd(GL_MR, [-0.5, 2.0, -6]), f: 38, r: 0, dof: 0 }, glE((T - 54.6) / 2.6));
};
/** the board's picture this frame */
const glBoardCard = (st: GLWorld['st'], T: number, at: GLV) => {
  const six = glK('six', 42.62), vic = glK('victory', 49.24), sil = glK('silent', 51.7);
  let kind = '', u = 0;
  if (T < 44.93) { kind = 'bars'; u = glQ(glE((T - six + 0.2) / 0.6), 10); }
  else if (T < 47.59) kind = 'ask';
  else { kind = 'mute'; u = (T > vic ? 1 : 0) + (T > sil ? 1 : 0); }
  const ship = (p: GLPen, x: number, y: number, s: number, col: string) => {
    glPath(p, [[x - 40 * s, y], [x + 46 * s, y], [x + 34 * s, y + 18 * s], [x - 36 * s, y + 18 * s]], col, 4);
    glPath(p, [[x - 26 * s, y - 14 * s], [x + 20 * s, y - 14 * s], [x + 20 * s, y], [x - 26 * s, y]], '#f2efe6', 4);
    glPath(p, [[x - 6 * s, y - 30 * s], [x + 4 * s, y - 30 * s], [x + 4 * s, y - 14 * s], [x - 6 * s, y - 14 * s]], '#e0c46a', 4);
  };
  st.card({ key: `gl-board|${kind}|${u}`, cw: 640, ch: 560, at, w: 1.26, h: 1.1, draw: (p) => {
    const g = p.g;
    if (kind === 'bars') {
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(60, 470, 520, 6);
      const h1 = 52, h6 = 52 + 260 * u;
      glPath(p, [[130, 470 - h1], [250, 470 - h1], [250, 470], [130, 470]], '#9fb4c8', 6);
      glPath(p, [[390, 470 - h6], [510, 470 - h6], [510, 470], [390, 470]], '#e2574c', 6);
      ship(p, 190, 470 - h1 - 34, 1, '#7d8a96'); ship(p, 450, 470 - h6 - 34, 1, '#5d6873');
    } else if (kind === 'ask') {
      glLine(p, [[250, 200], [262, 140], [320, 118], [380, 150], [378, 210], [322, 250], [320, 320]], 34, '#f2efe6'); p.dot(320, 400, 24, '#f2efe6');
    } else {
      if (u >= 1) {
        glPath(p, [[120, 120], [170, 120], [210, 260], [170, 260]], '#c0392b', 6); glPath(p, [[230, 120], [280, 120], [220, 260], [180, 260]], '#2f5fa8', 6);
        glPath(p, glEll(200, 320, 78, 78), '#e8b93a', 8); glPath(p, glEll(200, 320, 50, 50), '#f5d266', 6);
      }
      if (u >= 2) {
        glPath(p, [[360, 200], [560, 200], [560, 360], [450, 360], [400, 410], [410, 360], [360, 360]], '#f2efe6', 8);
        glLine(p, [[380, 180], [540, 390]], 22, '#e2574c'); glLine(p, [[540, 180], [380, 390]], 22, '#e2574c');
      }
    }
  } });
};
/** a hand-drawn fireball: hot core, orange lobes, then dark smoke as it grows */
const glFireball = (st: GLWorld['st'], at: GLV, size: number, u: number, seed: number) => {
  const q = Math.round(u * 12) / 12;
  st.card({ key: `gl-fire|${seed}|${q}`, cw: 512, ch: 512, at, w: size * (0.45 + 0.75 * q), h: size * (0.45 + 0.75 * q), draw: (p) => {
    const g = p.g, a = 1 - glE((q - 0.55) / 0.45);
    const lobes = (r: number, col: string, k: number) => { g.fillStyle = col; g.beginPath();
      for (let s = 0; s <= 48; s++) { const an = (s / 48) * Math.PI * 2, rr = r * (1 + 0.16 * Math.sin(an * 7 + seed * 2 + k) + 0.08 * Math.sin(an * 13 + k)); g.lineTo(256 + rr * Math.cos(an), 256 + rr * Math.sin(an) * 0.9); }
      g.closePath(); g.fill(); };
    g.globalAlpha = a;
    lobes(230, `rgba(${Math.round(70 - 30 * q)},${Math.round(55 - 25 * q)},${Math.round(50 - 20 * q)},0.85)`, 1);
    if (q < 0.8) { lobes(190 * (1 - 0.4 * q), '#e2421f', 2); lobes(140 * (1 - 0.5 * q), '#f58a1f', 3); lobes(85 * (1 - 0.6 * q), '#ffd54a', 4); lobes(40 * (1 - 0.7 * q), '#fff8d0', 5); }
    g.globalAlpha = 1;
  } });
};
/** a warm screen flash in front of the camera */
const glFlash = (st: GLWorld['st'], cam: GLCam, k: number) => {
  const d = [cam.g[0] - cam.p[0], cam.g[1] - cam.p[1], cam.g[2] - cam.p[2]], n = Math.hypot(d[0], d[1], d[2]) || 1, q = Math.round(k * 6) / 6;
  st.card({ key: `gl-flash|${q}`, cw: 64, ch: 64, soft: true, at: [cam.p[0] + d[0] / n * 1.2, cam.p[1] + d[1] / n * 1.2, cam.p[2] + d[2] / n * 1.2], w: 4, h: 4, draw: (p) => {
    p.g.fillStyle = `rgba(255,214,150,${(0.32 * q).toFixed(3)})`; p.g.fillRect(0, 0, 64, 64);
  } });
};
/** the whole story at story time T (t = the real frame time, for blinks) */
const glStory = (T: number, t: number, o: { mrSay?: GLMouth | null; mr?: GLPose; cam?: GLCam } = {}) => {
  const W = GL.w!, st = W.st, golden = T >= 25.51;
  const cam0 = o.cam ?? glCam(T);
  // camera shake on each torpedo hit: 9 frames, sign flips every frame
  let shk = 0;
  for (let i = 0; i < 3; i++) { const h = T - (glK('hit', 34.54) + 0.36 * i); if (h >= 0 && h < 0.3) shk = Math.max(shk, (i === 0 ? 0.9 : 0.6) * (1 - h / 0.3)); }
  const sg = Math.round(T * 30) % 2 ? 1 : -1, sv: GLV = [shk * sg, shk * 0.6 * -sg, 0];
  const cam: GLCam = shk > 0 && !o.cam ? { ...cam0, p: glAdd(cam0.p, sv), g: glAdd(cam0.g, [sv[0] * 0.5, sv[1] * 0.5, 0]) } : cam0;
  st.light(golden ? 'golden' : 'day', golden ? { view: [0, -1], az: 22, el: 7 } : { view: [-0.25, -1] });
  st.look(cam.p, cam.g, cam.f, cam.r);
  if (cam.dof > 0) st.dof(cam.dof, cam.focus);
  // ship
  const sh = W.ship, atSea = golden, lightsT = glK('lights', 29.38), hit0 = glK('hit', 34.54), sink0 = glK('sink', 35.8);
  sh.visible = true; sh.rotation.set(0, 0, 0);
  if (!atSea) sh.position.set(...GL_DOCKED);
  else {
    const f = glE((T - sink0) / 3.8);
    sh.position.set(glShipX(T), 0.15 * Math.sin(T * 1.1) - 30 * f ** 2.4, -17);
    sh.rotation.set(0.012 * Math.sin(T * 0.9) + 0.14 * f, 0, -0.4 * f);
    sh.visible = f < 0.999;
  }
  W.lights.forEach((grp, i) => { const on = atSea && T >= lightsT + 0.12 * i; grp.forEach((m) => { m.visible = on; }); });
  W.dark.forEach((m) => { m.visible = !(atSea && T >= lightsT); });
  // other ships far away
  W.boats[0].position.set(glShipX(T) + 70, 0, -130); W.boats[1].position.set(glShipX(T) - 95, 0, -175);
  W.boats.forEach((b) => { b.visible = atSea && T < 40; });
  // submarine: rises when it starts watching, dives after the attack
  const subUp = glE((T - (glK('sub', 32.34) - 0.5)) / 0.75) * (1 - glE((T - 37.3) / 1.6));
  W.sub.position.set(GL_SUB[0], -6 + 6 * subUp, GL_SUB[2]); W.sub.visible = atSea && subUp > 0.01;
  // torpedoes: launched one after another, each hits the near side of the hull
  const launch = glK('launch', 33.28), travel = hit0 - launch, offs = [-14, -2, 9];
  W.torps.forEach((m, i) => {
    const f = (T - launch - 0.36 * i) / travel, xs = GL_SUB[0] - 0.5 + i * 0.5, xe = glShipX(99) + offs[i];
    m.visible = atSea && f >= 0 && f < 1;
    if (m.visible) {
      const x = glLerp(xs, xe, f), z = glLerp(GL_SUB[2] - 14, -12.2, f);
      m.position.set(x, -0.15, z); m.rotation.set(Math.PI / 2, 0, Math.atan2(xe - xs, -(GL_SUB[2] - 14 + 12.2)));
      for (let k = 1; k <= 5; k++) st.effect('puff', [glLerp(xs, xe, Math.max(0, f - k * 0.035)), 0.25, glLerp(GL_SUB[2] - 14, -12.2, Math.max(0, f - k * 0.035))], 1.6 - k * 0.15, glC(0.35 + k * 0.12));
    }
    const h = T - (hit0 + 0.36 * i), hx = glShipX(99) + offs[i];
    if (atSea && h >= 0 && h < 1.3) st.effect('splash', [hx, 6, -11.6], 24, h / 1.3);
    if (atSea && h >= 0 && h < 1.1) glFireball(st, [hx, 4.5, -11.2], 15 + 3 * i, h / 1.1, i);
    if (atSea && h >= 0 && h < 0.45) st.effect('burst', [hx, 5.5, -10.8], 20, h / 0.45);
    if (atSea && h >= 0.08 && h < 0.5) st.effect('burst', [hx + 3, 8, -11], 11, (h - 0.08) / 0.42);
    for (let k = 0; k < 3; k++) { const hk = h - 0.25 - 0.3 * k; if (atSea && hk >= 0 && hk < 1.6) st.effect('puff', [hx + 1.2 * hk + 2 * (k - 1), 9 + 3 * glC(hk / 2) + 2 * k, -12.8 - k], 8 + 2 * k, glC(hk / 1.6)); }
    if (atSea && h >= 0 && h < 0.25 && !o.cam && i === 0) glFlash(st, cam, 1 - h / 0.25);
  });
  // after the sinking: rings and floating debris
  const xh = glShipX(99), after = T - (sink0 + 2.8);
  W.debris.forEach((m, i) => {
    m.visible = atSea && after > 0;
    m.position.set(xh - 12 + i * 4.1, 0.12 + 0.12 * Math.sin(T * 1.7 + i), -14 + ((i * 37) % 9) - 3);
    m.rotation.set(0.1 * Math.sin(T + i), i * 0.9, 0.08 * Math.cos(T * 1.3 + i));
  });
  if (atSea && after > 0) for (let i = 0; i < 3; i++) st.effect('ring', [xh - 2 + i * 3, 0.05, -15 + i * 1.5], 10 + 6 * i, ((T * 0.35 + i / 3) % 1));
  // the board: only in the golden scenes on the pier
  W.board.visible = T >= 42.11 && T < 52.41; W.board.position.set(GL_MR[0] + 1.25, GL_MR[1], GL_MR[2] - 0.35);
  if (W.board.visible) glBoardCard(st, T, [GL_MR[0] + 1.25, GL_MR[1] + 1.75, GL_MR[2] - 0.2]);
  // refugees on the pier and the gangway (until the ship leaves)
  if (T < 25.51) for (let i = 0; i < 48; i++) {
    const L = i >= 24, j = i % 24, sp = (j * 7) % 5 * 0.04;
    const d = (T * (1.0 + sp) + j * (L ? 2.4 : 1.72) + (L ? 30 : 0)) % (L ? GL_PATH_LEN_L : GL_PATH_LEN), c = glCrowdAt(d, L ? GL_GANG_L : GL_GANG);
    if (!c) continue;
    const lane = L ? ((j * 5) % 3 - 1) * 0.35 : ((j * 5) % 3 - 1) * 0.6, kid = (j + (L ? 1 : 0)) % 3 === 0;
    const ex = (kid ? ['nervous', 'shock', 'pained', 'dazed'][j % 4] : GL_WORRY[(j * 5 + (L ? 3 : 0)) % GL_WORRY.length]) as any;
    st.person({ id: 200 + i, who: kid ? CT.KID : j % 4 === 1 ? CT.PARENT : CT.townsfolk(j + (L ? 11 : 0)), at: [c.at[0], c.at[1], c.at[2] + (c.at[1] < 1.3 ? lane : 0)], walk: c.dir,
      side: { mode: 'march', phase: CT.walkPhase(T + i * 0.37, 1.0 + sp), expr: ex },
      front: { mode: 'stroll', phase: CT.walkPhase(T + i * 0.37, 1.0 + sp), expr: ex, look: ((i % 3) - 1) } });
  }
  // on the golden pier: a few people staring at the sea, faces following the story
  if (golden && T >= 30.38 && (T < 31.6 || T >= 42.11)) {
    const spots: GLV[] = [[-8.2, 1.2, -6.4], [-6.9, 1.2, -6.9], [-0.8, 1.2, -6.6], [0.6, 1.2, -6.2], [2.2, 1.2, -6.8], [-10.5, 1.2, -5.8], [-2.4, 1.2, -7.1]];
    const beat = T < 31.6 ? ['nervous', 'dazed', 'nervous', 'shock', 'stern', 'nervous', 'dazed'] : T < 44.93 ? ['shock', 'pained', 'shock', 'dazed', 'pained', 'shock', 'relief_open'] : T < 47.59 ? ['dazed', 'neutral', 'stern', 'dazed', 'nervous', 'neutral', 'stern'] : ['pained', 'stern', 'dazed', 'pained', 'neutral', 'stern', 'pained'];
    spots.forEach((at, i) => st.person({ id: 130 + i, who: i === 3 || i === 6 ? CT.KID : i === 1 ? CT.PARENT : CT.townsfolk(30 + i), at, front: { mode: 'stand', expr: beat[i] as any, look: i % 2 ? 1 : -1 } }));
  }
  // people on deck: the ship fills up while they climb aboard; a few still on deck at sea
  if (!atSea || T < sink0) {
    const n = atSea ? 26 : Math.round(glLerp(8, 44, glE((T - 20.78) / 3.5)));
    sh.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.set(-28 + ((i * 23) % 44) * 1.2 + ((i * 7) % 3) * 0.2, 9.0, 3.6 + ((i * 3) % 2) * 0.35).applyMatrix4(sh.matrixWorld);
      st.person({ id: 60 + i, who: i % 5 === 0 ? CT.KID : CT.townsfolk(i), at: [v.x, v.y, v.z], blink: false, shadow: false,
        front: { mode: 'stand', expr: (T >= hit0 ? ['shock', 'pained', 'shock', 'dazed'][i % 4] : atSea ? ['relief', 'smile_closed', 'nervous', 'neutral', 'relief_open', 'dazed'][i % 6] : GL_WORRY[(i * 7) % GL_WORRY.length]) as any, look: ((i % 3) - 1) } });
    }
  }
  // Mauricio on the pier (he narrates: lip sync from the voice)
  const pose = o.mr ?? glMrPose(T);
  st.person({ id: 1, who: glMauricio({ ...pose, wave: (t * 1.6) % 1, lid: glLid(t), say: o.mrSay !== undefined ? o.mrSay : glSay(t) }), at: GL_MR, blink: false });
};

// ---------------- world test shots (core/world.ts) ----------------
const GL_TEST_EXPR: GLExpr[] = ['smile', 'talk', 'wow', 'nope', 'haha', 'uhoh', 'ohno', 'huh', 'hmm', 'trust', 'mind'];
const GL_TEST_ARMS: GLArms[] = ['rest', 'explain', 'pointer', 'hello', 'shrug', 'whoa', 'point'];
const GL_TEST_SAY: (GLMouth | null)[] = [null, { open: 1, wide: 0.55, round: 0, smile: 0 }, { open: 0.65, wide: 0.85, round: 0, smile: 0 },
  { open: 0.5, wide: 0.95, round: 0, smile: 0 }, { open: 0.85, wide: 0.1, round: 0.85, smile: 0 }, { open: 0.55, wide: 0, round: 1, smile: 0 },
  { open: 0.2, wide: 0.5, round: 0, smile: 0, fv: true }, { open: 0.02, wide: 0.55, round: 0, smile: 0 }];
const GL_TEST_STORY = [1, 3.5, 6, 10.5, 15, 19.5, 22.5, 28, 30.9, 32.8, 34.3, 34.6, 34.95, 35.5, 37.5, 40.5, 43.8, 46.5, 50, 53, 56.8];
const glFaceCam: GLCam = { p: glAdd(GL_MR, [0.2, 1.62, 2.1]), g: glAdd(GL_MR, [0, 1.52, 0]), f: 34, r: 0, dof: 12, focus: GL_FACE_AT };
const glBodyCam: GLCam = { p: glAdd(GL_MR, [0.2, 1.4, 4.4]), g: glAdd(GL_MR, [0, 1.15, 0]), f: 36, r: 0, dof: 8, focus: GL_FACE_AT };
const st0 = (W: NonNullable<typeof GL.w>, hits: [number, number, number][]) => {
  for (const [dx, u, k] of hits) { glFireball(W.st, [-8 + dx, 5, -81.5], 15 + 3 * k, u, k); W.st.effect('splash', [-8 + dx, 6, -82], 16, 0.3 + 0.1 * k); W.st.effect('burst', [-8 + dx + 2, 7, -81], 12, 0.25); }
};
CT.shots([
  { id: 'thumb' },
  { id: 'test-mr-faces' }, { id: 'test-mr-poses' }, { id: 'test-mr-visemes' }, { id: 'test-story' },
], glInit, (t, u, shot, s) => {
  const lt = t - s.t0;
  if (shot.id === 'test-mr-faces') glStory(2, t, { cam: glFaceCam, mrSay: null, mr: { expr: GL_TEST_EXPR[Math.min(10, Math.floor(lt / 0.5))], arms: 'rest' } });
  else if (shot.id === 'test-mr-poses') glStory(2, t, { cam: glBodyCam, mrSay: null, mr: { expr: 'smile', arms: GL_TEST_ARMS[Math.min(6, Math.floor(lt / 0.5))] } });
  else if (shot.id === 'test-mr-visemes') glStory(2, t, { cam: glFaceCam, mrSay: GL_TEST_SAY[Math.min(7, Math.floor(lt / 0.5))], mr: { expr: 'talk', arms: 'rest' } });
  else if (shot.id === 'thumb') {
    glStory(35.0, t, { mrSay: null, mr: { expr: 'wow', arms: 'whoa' }, cam: { p: [-2.6, 2.1, 4.8], g: [-6, 3.8, -30], f: 40, r: -3, dof: 0 } });
    const W = GL.w!, sh = W.ship; sh.visible = true; sh.position.set(-8, 0, -88); sh.rotation.set(0.05, 0, -0.07);
    W.lights.forEach((g) => g.forEach((m) => { m.visible = true; })); W.dark.forEach((m) => { m.visible = false; });
    st0(W, [[-16, 0.35, 0], [-3, 0.25, 1], [9, 0.5, 2]]);
  }
  else { const T = GL_TEST_STORY[Math.min(GL_TEST_STORY.length - 1, Math.floor(lt / 0.5))]; glStory(T, t, { mrSay: null }); }
});
