import { envMap } from './env.js';
// Night kitchen (realistic 3D set, metres). Characters stand behind the island, the baby sits in a high chair.
import { THREE, rng, canvasOf, texFrom, noiseTex, matte, wet, mesh, lathe, V3 } from './util.js';

function woodTex() {
  const c = canvasOf(1024, 1024), x = c.getContext('2d'), R = rng(2);
  for (let i = 0; i < 8; i++) {
    const y0 = i * 128, base = [150 + R() * 30, 98 + R() * 20, 62 + R() * 14];
    x.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; x.fillRect(0, y0, 1024, 128);
    for (let k = 0; k < 60; k++) { x.strokeStyle = `rgba(${70 + R() * 40},${40 + R() * 20},${20},${.12 + R() * .2})`; x.lineWidth = 1 + R() * 2.5; x.beginPath(); const yy = y0 + R() * 128; x.moveTo(0, yy); for (let s = 0; s <= 16; s++) x.lineTo(s * 64, yy + Math.sin(s * .8 + k) * 3 * R()); x.stroke(); }
    x.fillStyle = 'rgba(30,18,10,.8)'; x.fillRect(0, y0, 1024, 3);
    const cut = R() * 1024; x.fillRect(cut, y0, 3, 128);
  }
  return texFrom(c);
}
function tileTex() {
  const c = canvasOf(1024, 1024), x = c.getContext('2d'), R = rng(5);
  x.fillStyle = '#c9c3b8'; x.fillRect(0, 0, 1024, 1024);
  for (let r = 0; r < 16; r++) for (let k = -1; k < 9; k++) {
    const w = 128, h = 64, ox = (r % 2) * 64, px = k * w + ox, py = r * h;
    const v = 236 + R() * 14; x.fillStyle = `rgb(${v},${v - 3},${v - 10})`; x.fillRect(px + 3, py + 3, w - 6, h - 6);
    const g = x.createLinearGradient(px, py, px, py + h); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,.08)'); x.fillStyle = g; x.fillRect(px + 3, py + 3, w - 6, h - 6);
  }
  return texFrom(c);
}
function marbleTex() {
  const c = canvasOf(1024, 1024), x = c.getContext('2d'), R = rng(9);
  x.fillStyle = '#f1efea'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(120,120,130,${.06 + R() * .16})`; x.lineWidth = .6 + R() * 2.5; x.beginPath(); let px = R() * 1024, py = R() * 1024; x.moveTo(px, py); for (let k = 0; k < 30; k++) { px += 20 + R() * 25; py += (R() - .5) * 40; x.lineTo(px, py); } x.stroke(); }
  return texFrom(c);
}
function nightTex() {
  const c = canvasOf(1024, 1024), x = c.getContext('2d'), R = rng(12);
  const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#0b1636'); g.addColorStop(.6, '#1d2c5a'); g.addColorStop(1, '#3b3560'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(255,255,255,${R() * .8})`; x.fillRect(R() * 1024, R() * 520, 2, 2); }
  x.fillStyle = '#fff8dc'; x.beginPath(); x.arc(760, 200, 54, 0, 7); x.fill(); x.fillStyle = 'rgba(255,248,220,.12)'; x.beginPath(); x.arc(760, 200, 110, 0, 7); x.fill();
  for (let i = 0; i < 22; i++) { const w = 50 + R() * 90, h = 160 + R() * 380, px = i * 48 - 30 + R() * 20, py = 1024 - h; x.fillStyle = `rgb(${18 + R() * 12},${20 + R() * 12},${40 + R() * 20})`; x.fillRect(px, py, w, h);
    for (let wy = py + 12; wy < 1010; wy += 22) for (let wx = px + 8; wx < px + w - 8; wx += 16) if (R() < .45) { x.fillStyle = R() < .8 ? 'rgba(255,214,120,.9)' : 'rgba(170,220,255,.9)'; x.fillRect(wx, wy, 8, 11); } }
  return texFrom(c);
}
function drawingTex() { // kid drawings + calendar for the fridge door
  const c = canvasOf(512, 1024), x = c.getContext('2d');
  x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(0, 0, 512, 1024);
  const paper = (px, py, w, h, rot, f) => { x.save(); x.translate(px, py); x.rotate(rot); x.fillStyle = '#fffdf3'; x.fillRect(-w / 2, -h / 2, w, h); f(w, h); x.fillStyle = '#e63946'; x.beginPath(); x.arc(0, -h / 2 + 10, 9, 0, 7); x.fill(); x.restore(); };
  paper(150, 260, 210, 260, -.08, (w, h) => { x.strokeStyle = '#2a9d8f'; x.lineWidth = 8; x.beginPath(); x.arc(0, -20, 50, 0, 7); x.stroke(); x.fillStyle = '#f4a261'; x.beginPath(); x.arc(-60, -80, 26, 0, 7); x.fill(); x.strokeStyle = '#264653'; x.beginPath(); x.moveTo(-70, 90); x.lineTo(70, 90); x.stroke(); });
  paper(370, 560, 220, 280, .06, (w, h) => { x.fillStyle = '#457b9d'; x.fillRect(-80, -100, 160, 30); x.fillStyle = '#1d3557'; x.font = '28px Anton'; x.textAlign = 'center'; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { x.strokeStyle = '#bbb'; x.lineWidth = 2; x.strokeRect(-90 + k * 36, -60 + r * 36, 36, 36); } });
  paper(170, 760, 200, 200, .1, (w, h) => { x.fillStyle = '#ffb703'; x.beginPath(); x.moveTo(0, -70); for (let i = 1; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 70; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); });
  return texFrom(c);
}
function clockTex() { const c = canvasOf(256, 256), x = c.getContext('2d'); x.fillStyle = '#fbfaf5'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(128 + Math.cos(a) * 100 - 4, 128 + Math.sin(a) * 100 - 4, 8, 8); } return texFrom(c); }

export function buildKitchen(renderer) {
  const S = new THREE.Scene();
  if (renderer) { S.environment = envMap(renderer, { sky: 0x6a5240, horizon: 0x3a2a20, ground: 0x140e0a, panels: [[[.4, 1, .5], 0xffe0b0, 14, 6, 4], [[-.4, 1, .5], 0xffe0b0, 14, 6, 4], [[0, .3, -1], 0x7088c0, 20, 10, 1.2], [[0, .2, 1], 0xffe6cc, 26, 10, 1.4]] }); S.environmentIntensity = .7; }
  S.background = new THREE.Color(0x120d0a);
  S.fog = new THREE.Fog(0x120d0a, 9, 22);
  const R = rng(31);
  const M = {
    floor: matte(0xffffff, { map: woodTex(), rough: .45, bumpTex: noiseTex('woodb', { base: 16, oct: 3, seed: 2 }), bumpScale: .4 }),
    wall: matte(0xe9dfd0, { rough: .9, bumpTex: noiseTex('plaster', { base: 20, oct: 4, seed: 4 }), bumpScale: .5 }),
    tile: matte(0xffffff, { map: tileTex(), rough: .25 }),
    cab: matte(0x6f8f7a, { rough: .55 }), cabD: matte(0x5d7b67, { rough: .6 }),
    brass: matte(0xd4a24c, { rough: .25, metal: .9 }), steel: matte(0xc9ced3, { rough: .28, metal: .85 }), dark: matte(0x24272b, { rough: .4, metal: .3 }),
    marble: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: marbleTex(), roughness: .2, clearcoat: .8, clearcoatRoughness: .1 }), wood: matte(0xa0703f, { rough: .5 }), woodD: matte(0x6b4526, { rough: .55 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdff2ff, roughness: .05, transmission: 0, transparent: true, opacity: .28, clearcoat: 1, depthWrite: false }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x8fd6ff, roughness: .05, transparent: true, opacity: .45, depthWrite: false }),
    leaf: wet(0x3f8f4a, { coat: .3, sheen: .2, bump: false, rough: .6 }), leaf2: wet(0x2f6f3a, { coat: .3, sheen: .2, bump: false, rough: .6 }),
    pot: matte(0xc8643c, { rough: .7 }), white: matte(0xf6f4ef, { rough: .35 }), red: matte(0xd8362f, { rough: .35 }), yellow: matte(0xf2c230, { rough: .45 }),
    orange: wet(0xf28c28, { coat: .5, sheen: .1, bump: false, rough: .5 }), apple: wet(0xc8242c, { coat: .8, sheen: .1, bump: false, rough: .35 }), banana: matte(0xf3d34a, { rough: .6 }),
    bread: matte(0xe0a85a, { rough: .8, bumpTex: noiseTex('crumb', { base: 24, oct: 3, seed: 6, contrast: 2 }), bumpScale: 1.5 }), crust: matte(0xa8642a, { rough: .7 }),
    lettuce: wet(0x7cc142, { coat: .5, sheen: .2, bump: false }), tomato: wet(0xe2402c, { coat: .8, bump: false }), cheese: matte(0xf6c445, { rough: .5 }),
    night: new THREE.MeshBasicMaterial({ map: nightTex(), toneMapped: false, color: 0x8a94a8 }), lampOn: new THREE.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false }),
    fridgeArt: new THREE.MeshStandardMaterial({ map: drawingTex(), transparent: true, roughness: .8 }), clock: matte(0xffffff, { map: clockTex(), rough: .5 }),
  };
  M.floor.map.repeat.set(3, 3); M.tile.map.repeat.set(2, 1);
  const box = (w, h, d, m, x, y, z, p = S) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
  const cyl = (r1, r2, h, m, x, y, z, seg = 32, p = S) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z, p);
  // room
  const fl = mesh(new THREE.PlaneGeometry(14, 12), M.floor, 0, 0, 0); fl.rotation.x = -Math.PI / 2;
  box(14, 4, .1, M.wall, 0, 2, -2.3);
  const lw = box(.1, 4, 12, M.wall, -3.6, 2, 2); const rw = box(.1, 4, 12, M.wall, 3.6, 2, 2);
  box(14, .1, 12, matte(0xf3eee6, { rough: .95 }), 0, 3.2, 2);
  // back counter run
  box(5.6, .86, .62, M.cab, -.6, .43, -1.95); box(5.65, .05, .66, M.marble, -.6, .885, -1.93);
  for (let i = 0; i < 8; i++) { const x = -3.2 + i * .7; box(.66, .78, .02, M.cabD, x + .35, .44, -1.63); box(.012, .15, .03, M.brass, x + .6, .7, -1.61); }
  box(5.6, .62, .02, M.tile, -.6, 1.22, -2.24); // backsplash
  // upper cabinets with a window gap behind the characters
  for (const [x0, x1] of [[-3.4, -1.15], [1.15, 1.95]]) { const w = x1 - x0; box(w, .8, .36, M.cab, (x0 + x1) / 2, 2.0, -2.06); for (let x = x0; x < x1 - .01; x += w / Math.max(1, Math.round(w / .55))) { const dw = w / Math.max(1, Math.round(w / .55)); box(dw - .02, .76, .02, M.cabD, x + dw / 2, 2.0, -1.87); box(.012, .12, .03, M.brass, x + dw - .06, 1.7, -1.85); } }
  // window
  box(2.3, 1.25, .04, M.night, 0, 1.95, -2.26); box(2.42, .07, .12, M.white, 0, 2.6, -2.2); box(2.42, .07, .16, M.white, 0, 1.31, -2.18); box(.06, 1.3, .1, M.white, -1.18, 1.95, -2.2); box(.06, 1.3, .1, M.white, 1.18, 1.95, -2.2); box(.05, 1.25, .08, M.white, 0, 1.95, -2.21); box(2.3, .05, .08, M.white, 0, 1.95, -2.21);
  // window-sill plants
  for (const [x, s] of [[-.85, 1], [-.35, .7], [.6, .85]]) { cyl(.07 * s, .05 * s, .12 * s, M.pot, x, 1.4 + .06 * s, -2.12); for (let k = 0; k < 7; k++) { const l = mesh(new THREE.SphereGeometry(.05 * s, 10, 8), k % 2 ? M.leaf : M.leaf2, x + (R() - .5) * .12 * s, 1.5 + R() * .14 * s, -2.12 + (R() - .5) * .08); l.scale.set(1, 1.8, .5); l.rotation.z = (R() - .5) * 1.2; } }
  // fridge
  box(.92, 2.0, .7, M.steel, 2.5, 1.0, -1.9); box(.9, .02, .02, M.dark, 2.5, 1.32, -1.54); box(.03, .5, .04, M.dark, 2.12, 1.65, -1.52); box(.03, .4, .04, M.dark, 2.12, 1.0, -1.52);
  const art = mesh(new THREE.PlaneGeometry(.5, 1.0), M.fridgeArt, 2.55, 1.55, -1.539);
  // counter appliances and clutter
  const kettle = mesh(lathe([[0, 0], [.1, 0], [.115, .06], [.11, .18], [.07, .24], [0, .25]]), M.red, -2.6, .91, -1.95);
  box(.32, .2, .2, M.steel, -1.9, 1.0, -1.98); box(.02, .02, .14, M.dark, -1.9, 1.11, -1.98);
  box(.42, .3, .32, M.dark, 1.55, 1.05, -2.0); box(.26, .2, .02, matte(0x223344, { emissive: 0x335577, ei: .4 }), 1.5, 1.06, -1.83);
  for (let i = 0; i < 4; i++) { const h = .16 + i * .03; const j = mesh(lathe([[0, 0], [.055, 0], [.06, .01], [.06, h], [.045, h + .02], [0, h + .02]]), M.glass, -1.35 + i * .14, .905, -2.1); const fill = cyl(.05, .05, h * .7, [M.yellow, M.orange, M.bread, M.leaf][i], -1.35 + i * .14, .905 + h * .35, -2.1, 16); }
  box(.3, .32, .12, M.woodD, -2.25, 1.05, -2.05); for (let i = 0; i < 4; i++) box(.02, .12, .02, M.dark, -2.35 + i * .06, 1.25, -2.05);
  // open shelf with plates and mugs (left)
  box(1.2, .04, .26, M.wood, -2.9, 2.55, -2.1); for (let i = 0; i < 5; i++) { const pl = cyl(.11, .11, .015, M.white, -3.3 + i * .2, 2.68, -2.12); pl.rotation.x = 1.35; } for (let i = 0; i < 3; i++) { cyl(.04, .04, .09, [M.red, M.yellow, M.white][i], -2.6 + i * .13, 2.62, -2.08, 18); }
  // hanging rail with pans
  box(1.0, .015, .015, M.brass, -2.5, 1.62, -2.18); for (let i = 0; i < 3; i++) { const pan = mesh(lathe([[0, 0], [.11 - i * .015, 0], [.12 - i * .015, .05]]), M.steel, -2.85 + i * .32, 1.45 - i * .02, -2.16); pan.rotation.x = Math.PI / 2; }
  // wall clock
  const ck = cyl(.17, .17, .03, M.clock, 2.3, 2.6, -2.2); ck.rotation.x = Math.PI / 2;
  const hands = []; for (const [L, w] of [[.11, .012], [.15, .008]]) { const h = box(w, L, .005, M.dark, 2.3, 2.6, -2.18); h.geometry.translate(0, L / 2, 0); hands.push(h); }
  // pendant lamps over the island
  const lamps = [];
  for (const x of [-.75, .75]) {
    cyl(.004, .004, 1.2, M.dark, x, 2.6, .55, 6);
    const shade = mesh(lathe([[.02, .0], [.06, -.02], [.2, -.2], [.21, -.23]]), M.dark, x, 2.0, .55); shade.material = matte(0x1d1d1d, { rough: .35, metal: .6, side: THREE.DoubleSide });
    const bulb = mesh(new THREE.SphereGeometry(.05, 16, 12), M.lampOn, x, 1.8, .55);
    const L = new THREE.PointLight(0xffd9a0, 5.5, 0, 2); L.position.set(x, 1.72, .55); S.add(L); lamps.push(L);
  }
  lamps[0].castShadow = true; lamps[0].shadow.mapSize.set(1024, 1024); lamps[0].shadow.bias = -.002; lamps[0].shadow.radius = 4;
  // under-cabinet glow
  const strip = box(3.0, .02, .03, M.lampOn, -2.25, 1.58, -1.95); const ul = new THREE.PointLight(0xffc98a, 1.2, 3.5, 2); ul.position.set(-2.2, 1.45, -1.8); S.add(ul);
  // moonlight through the window + room fill
  const moon = new THREE.DirectionalLight(0x8fb0ff, .7); moon.position.set(-1, 3, -6); S.add(moon);
  S.add(new THREE.HemisphereLight(0xffe2c4, 0x2a1a12, .55));
  const fill = new THREE.PointLight(0xffe6cc, 2.2, 0, 2); fill.position.set(.5, 2.0, 3.2); S.add(fill);
  // island with marble top
  box(2.6, .86, 1.0, M.woodD, 0, .43, .6); box(2.68, .05, 1.08, M.marble, 0, .885, .6);
  for (let i = 0; i < 5; i++) box(.5, .7, .02, M.wood, -1.04 + i * .52, .44, 1.105);
  // island props
  const plate = cyl(.15, .12, .02, M.white, .25, .92, .62);
  const sandwich = new THREE.Group(); sandwich.position.set(.25, .93, .62); S.add(sandwich);
  box(.2, .03, .12, M.bread, 0, .02, 0, sandwich); box(.21, .012, .13, M.lettuce, 0, .04, 0, sandwich); box(.19, .012, .11, M.cheese, 0, .052, 0, sandwich); box(.18, .01, .1, M.tomato, 0, .062, 0, sandwich); box(.2, .03, .12, M.bread, 0, .08, 0, sandwich);
  const bowl = mesh(lathe([[0, 0], [.1, 0], [.18, .07], [.19, .09]]), matte(0x3a6ea5, { rough: .3, side: THREE.DoubleSide }), -.95, .91, .5);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(new THREE.SphereGeometry(.045, 16, 12), i % 2 ? M.orange : M.apple, -.95 + Math.cos(a) * .09, .99 + (i % 3) * .01, .5 + Math.sin(a) * .09); }
  const ban = mesh(new THREE.TorusGeometry(.12, .022, 8, 20, 1.6), M.banana, -.92, 1.06, .48); ban.rotation.set(.3, .4, 2.2);
  const jug = mesh(lathe([[0, 0], [.08, 0], [.09, .02], [.085, .22], [.06, .27], [.065, .29], [0, .29]]), M.glass, .85, .91, .5);
  const jugW = cyl(.078, .078, .17, M.water, .85, 1.0, .5, 24);
  const board = box(.42, .025, .26, M.wood, -.25, .92, .78); box(.2, .01, .03, M.steel, -.2, .94, .74); box(.08, .02, .03, M.dark, -.36, .94, .74);
  cyl(.02, .025, .09, M.white, 1.1, .96, .75, 12); cyl(.02, .025, .09, M.dark, 1.17, .96, .75, 12);
  const herb = cyl(.06, .05, .1, M.pot, -.6, .96, .88); for (let k = 0; k < 9; k++) { const l = mesh(new THREE.SphereGeometry(.03, 8, 6), M.leaf, -.6 + (R() - .5) * .08, 1.03 + R() * .06, .88 + (R() - .5) * .06); l.scale.set(1, 1.6, .6); }
  // bar stools on the camera side (foreground depth)
  for (const x of [-1.0, 1.0]) { cyl(.19, .19, .05, M.woodD, x, .74, 1.55); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + .78; const leg = cyl(.015, .015, .74, M.dark, x + Math.cos(a) * .13, .37, 1.55 + Math.sin(a) * .13, 8); } }
  // high chair for the baby (left of the island)
  const hc = new THREE.Group(); hc.position.set(-1.78, 0, .35); S.add(hc);
  for (const [dx, dz] of [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]]) { const l = cyl(.018, .022, .78, M.white, dx * 1.2, .39, dz * 1.2, 10, hc); l.rotation.set(dz * .25, 0, -dx * .25); }
  box(.44, .05, .4, M.white, 0, .78, 0, hc); box(.44, .45, .05, M.white, 0, 1.0, -.2, hc); box(.5, .04, .3, matte(0x9ad1e6, { rough: .4 }), 0, .98, .2, hc);
  const tray = box(.5, .03, .26, matte(0x8fc9de, { rough: .3 }), 0, .99, .26, hc);
  const babyBowl = mesh(lathe([[0, 0], [.04, 0], [.07, .04]]), M.yellow, .14, 1.005, .3, hc);
  // rug + dining side clutter on the right
  const rug = mesh(new THREE.PlaneGeometry(3.2, 2.0), matte(0x8c3b2e, { rough: 1 }), 0, .003, 2.4); rug.rotation.x = -Math.PI / 2;
  cyl(.25, .2, .5, M.pot, 3.0, .25, 1.2); for (let k = 0; k < 14; k++) { const l = mesh(new THREE.SphereGeometry(.12, 10, 8), k % 2 ? M.leaf : M.leaf2, 3.0 + (R() - .5) * .5, .7 + R() * .9, 1.2 + (R() - .5) * .5); l.scale.set(.5, 1.8, .9); l.rotation.set(R(), R(), R()); }
  box(.04, 1.8, 1.2, M.woodD, -3.52, 1.6, .8); for (let i = 0; i < 4; i++) { box(.3, .03, 1.1, M.wood, -3.38, .9 + i * .45, .8); for (let k = 0; k < 5; k++) box(.18, .2 + R() * .12, .04 + R() * .03, [M.red, M.yellow, M.cab, M.white, M.orange][k], -3.35, .9 + i * .45 + .13, .4 + k * .18); }
  const frame = box(.6, .45, .03, M.woodD, 3.55, 1.7, .4); frame.rotation.y = -Math.PI / 2; const pic = mesh(new THREE.PlaneGeometry(.5, .36), M.night, 3.53, 1.7, .4); pic.rotation.y = -Math.PI / 2;

  S.traverse(o => { if (o.isMesh && o.material && o.material.transparent) o.castShadow = false; });
  // live bits: clock hands, lamp flicker, plant sway, steam
  function update(t) {
    hands[0].rotation.z = -t * .02 - 1.2; hands[1].rotation.z = -t * .25;
    lamps.forEach((L, i) => L.intensity = 5.5 * (1 + .015 * Math.sin(t * 13 + i * 3)));
  }
  return { scene: S, update, sandwich, jug, lamps, M, highChair: hc };
}
