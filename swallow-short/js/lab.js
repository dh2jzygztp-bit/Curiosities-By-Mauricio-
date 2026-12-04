// The Body Lab: a museum hall at night with one giant cut-away model (newborn ⇄ adult) on a marble pedestal.
// World units = metres (Mauricio 1.75). The model is in cm, scaled by S.
import { THREE, TIME, clamp, lerp, smooth, V3, rng, wet, matte, Stream, canvasOf, texFrom, noiseTex, labelTex } from './util.js';
import { buildSection, airCurve, milkCurve } from './section.js';
import { envMap } from './env.js';

const S = .18, TOP = 2.3;
const bottomOf = nb => .5 + (-17.4 - .5) * (1 - .38 * nb);

export function buildLab(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1416);
  scene.fog = new THREE.Fog(0x0b1416, 22, 60);
  if (renderer) { scene.environment = envMap(renderer, { sky: 0x203034, horizon: 0x141c1e, ground: 0x0a0806, panels: [[[0, 1, .3], 0xfff0d8, 16, 16, 5], [[-1, .4, .2], 0x9ac8ff, 12, 24, 2], [[1, .3, -.4], 0xffd8a0, 14, 20, 2]] }); scene.environmentIntensity = .6; }

  // ---------- room ----------
  const tiles = (() => { const c = canvasOf(1024, 1024), x = c.getContext('2d'); const R = rng(4);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const w = (i + j) % 2; x.fillStyle = w ? '#d9d3c4' : '#1d2224'; x.fillRect(i * 128, j * 128, 128, 128); x.globalAlpha = .12; for (let k = 0; k < 6; k++) { x.strokeStyle = w ? '#8a8270' : '#5a6468'; x.lineWidth = 1 + R() * 2; x.beginPath(); x.moveTo(i * 128 + R() * 128, j * 128); x.lineTo(i * 128 + R() * 128, j * 128 + 128); x.stroke(); } x.globalAlpha = 1; }
    x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 1024); x.moveTo(0, i * 128); x.lineTo(1024, i * 128); x.stroke(); }
    const t = texFrom(c); t.repeat.set(6, 6); return t; })();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshPhysicalMaterial({ map: tiles, roughness: .2, clearcoat: 1, clearcoatRoughness: .06 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const paper = (() => { const c = canvasOf(512, 512), x = c.getContext('2d'); x.fillStyle = '#1f3d3a'; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(200,170,90,.16)'; x.lineWidth = 3;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * 128 + 64 + (j % 2) * 64, cy = j * 128 + 64; x.beginPath(); x.ellipse(cx, cy, 24, 40, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(cx, cy - 56); x.lineTo(cx, cy + 56); x.moveTo(cx - 40, cy); x.lineTo(cx + 40, cy); x.stroke(); }
    const t = texFrom(c); t.repeat.set(10, 4); return t; })();
  const wallM = new THREE.MeshStandardMaterial({ map: paper, roughness: .85 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: .55, map: noiseTex('woodgrain', { base: 3, oct: 4, seed: 6, contrast: .6 }) });
  const woodD = new THREE.MeshStandardMaterial({ color: 0x2e1a0e, roughness: .6 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4a84a, metalness: 1, roughness: .3 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), wallM); back.position.set(0, 6, -10); scene.add(back);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(34, 12), wallM); w.position.set(16 * sx, 6, 6); w.rotation.y = -sx * Math.PI / 2; scene.add(w); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 34), new THREE.MeshStandardMaterial({ color: 0x101414, roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 12, 6); scene.add(ceil);
  // wainscoting + crown moulding
  const wain = new THREE.Mesh(new THREE.BoxGeometry(40, 2.4, .2), wood); wain.position.set(0, 1.2, -9.9); scene.add(wain);
  for (let i = -9; i <= 9; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, .06), woodD); p.position.set(i * 2.1, 1.25, -9.78); scene.add(p); }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(40, .14, .3), brass); rail.position.set(0, 2.45, -9.85); scene.add(rail);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(40, .5, .5), wood); crown.position.set(0, 11.7, -9.8); scene.add(crown);

  // bookcases with books + specimen jars
  const R = rng(21);
  const bookCols = [0x7a1f1f, 0x1f4a7a, 0x2f6b3a, 0x8a6a1f, 0x5a2a6a, 0x3a3a3a, 0xa04a2a, 0x1f6a6a, 0xc8b88a];
  const jarGlass = new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: .05, transparent: true, opacity: .28, clearcoat: 1, depthWrite: false });
  const liquids = [0xc8e070, 0xe0b060, 0x90d0b0, 0xe08a6a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .3, transparent: true, opacity: .55, emissive: c, emissiveIntensity: .08 }));
  const blobM = wet(0xd98a7a, { bumpScale: 2 });
  function bookcase(cx, cz, ry, w = 5.5, h = 8.5) {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; scene.add(g);
    const box = (bw, bh, bd, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
    box(w, h, .12, 0, h / 2, -.45, woodD); box(.18, h, 1, -w / 2, h / 2, 0, wood); box(.18, h, 1, w / 2, h / 2, 0, wood); box(w + .4, .3, 1.15, 0, h + .15, 0, wood);
    const shelves = 6; for (let s = 0; s < shelves; s++) {
      const y = .3 + s * (h - .3) / shelves; box(w, .1, .95, 0, y, 0, wood);
      let x = -w / 2 + .2; while (x < w / 2 - .3) {
        if (R() < .16) { // jar with a specimen
          const r = .22 + R() * .12, jh = .55 + R() * .35; const jar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, jh, 24), jarGlass); jar.position.set(x + r, y + .05 + jh / 2, 0); g.add(jar);
          const liq = new THREE.Mesh(new THREE.CylinderGeometry(r * .92, r * .92, jh * .82, 24), liquids[Math.floor(R() * 4)]); liq.position.set(x + r, y + .05 + jh * .42, 0); g.add(liq);
          const bl = new THREE.Mesh(new THREE.IcosahedronGeometry(r * .55, 2), blobM); bl.position.set(x + r, y + .05 + jh * .42, 0); bl.scale.set(1, 1.3, .8); g.add(bl);
          const lid = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, .07, 24), brass); lid.position.set(x + r, y + .05 + jh + .03, 0); g.add(lid);
          x += r * 2 + .12;
        } else { const bw = .08 + R() * .1, bh = (h - .3) / shelves * (.55 + R() * .3); const b = box(bw, bh, .6 + R() * .2, x + bw / 2, y + .05 + bh / 2, .05, new THREE.MeshStandardMaterial({ color: bookCols[Math.floor(R() * bookCols.length)], roughness: .7 })); if (R() < .1) b.rotation.z = .25; x += bw + .01; }
      }
    }
    return g;
  }
  bookcase(-9.5, -9.3, 0); bookcase(9.5, -9.3, 0); bookcase(-15.3, -2, Math.PI / 2); bookcase(15.3, 1, -Math.PI / 2, 6);
  // chalkboard behind the model
  const cb = canvasOf(2048, 1024), cx = cb.getContext('2d'); cx.fillStyle = '#1c2b25'; cx.fillRect(0, 0, 2048, 1024);
  cx.strokeStyle = 'rgba(240,240,230,.85)'; cx.fillStyle = 'rgba(240,240,230,.85)'; cx.lineWidth = 9; cx.lineCap = 'round';
  cx.font = '110px "Special Elite", monospace'; cx.fillText('AIR', 260, 230); cx.fillText('FOOD', 1500, 230);
  cx.beginPath(); cx.moveTo(1024, 120); cx.lineTo(1024, 520); cx.moveTo(1024, 520); cx.lineTo(700, 900); cx.moveTo(1024, 520); cx.lineTo(1350, 900); cx.stroke();
  cx.beginPath(); cx.moveTo(700, 900); cx.lineTo(730, 820); cx.moveTo(700, 900); cx.lineTo(780, 880); cx.moveTo(1350, 900); cx.lineTo(1270, 880); cx.moveTo(1350, 900); cx.lineTo(1320, 820); cx.stroke();
  cx.font = '70px "Special Elite", monospace'; cx.fillText('lungs', 560, 980); cx.fillText('stomach', 1260, 980); cx.fillText('600× / day', 1600, 620); cx.fillText('apnea ≈ 0.8 s', 160, 640);
  cx.strokeStyle = 'rgba(255,220,120,.8)'; cx.beginPath(); cx.arc(1024, 520, 60, 0, 7); cx.stroke();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshStandardMaterial({ map: texFrom(cb), roughness: .9 })); board.position.set(0, 6.4, -9.85); scene.add(board);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(9.4, 4.9, .12), wood); frame.position.set(0, 6.4, -9.93); scene.add(frame);
  // arched night windows on the left wall
  const winC = canvasOf(256, 512), wx = winC.getContext('2d'); const wg = wx.createLinearGradient(0, 0, 0, 512); wg.addColorStop(0, '#0e1e3a'); wg.addColorStop(1, '#2a4a6e'); wx.fillStyle = wg; wx.fillRect(0, 0, 256, 512);
  wx.fillStyle = 'rgba(255,255,230,.9)'; wx.beginPath(); wx.arc(170, 110, 26, 0, 7); wx.fill(); for (let i = 0; i < 60; i++) { wx.fillStyle = `rgba(255,255,255,${R() * .7})`; wx.fillRect(R() * 256, R() * 300, 2, 2); }
  wx.strokeStyle = '#1a1208'; wx.lineWidth = 10; wx.strokeRect(0, 0, 256, 512); wx.beginPath(); wx.moveTo(128, 0); wx.lineTo(128, 512); wx.moveTo(0, 256); wx.lineTo(256, 256); wx.stroke();
  const winT = texFrom(winC);
  for (const z of [7, 13]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2), new THREE.MeshBasicMaterial({ map: winT, toneMapped: false })); w.position.set(-15.95, 6, z); w.rotation.y = Math.PI / 2; scene.add(w); }
  // posters on the right wall
  const poster = (title, draw) => { const c = canvasOf(512, 720), x = c.getContext('2d'); x.fillStyle = '#efe4c8'; x.fillRect(0, 0, 512, 720); x.strokeStyle = '#2a1a0a'; x.lineWidth = 8; x.strokeRect(14, 14, 484, 692); x.fillStyle = '#2a1a0a'; x.font = '64px Anton'; x.textAlign = 'center'; x.fillText(title, 256, 100); draw(x); return texFrom(c); };
  const lungs = poster('LUNGS', x => { x.fillStyle = '#d0605a'; x.beginPath(); x.ellipse(180, 400, 80, 170, .1, 0, 7); x.fill(); x.beginPath(); x.ellipse(332, 400, 80, 170, -.1, 0, 7); x.fill(); x.strokeStyle = '#7a2a2a'; x.lineWidth = 14; x.beginPath(); x.moveTo(256, 150); x.lineTo(256, 280); x.lineTo(200, 330); x.moveTo(256, 280); x.lineTo(312, 330); x.stroke(); });
  const skull = poster('LARYNX', x => { x.fillStyle = '#c9d3d8'; x.beginPath(); x.moveTo(170, 180); x.lineTo(342, 180); x.lineTo(310, 420); x.lineTo(202, 420); x.closePath(); x.fill(); x.strokeStyle = '#2a1a0a'; x.lineWidth = 6; x.stroke(); for (let i = 0; i < 7; i++) { x.fillStyle = '#c9d3d8'; x.fillRect(206, 440 + i * 34, 100, 22); x.strokeRect(206, 440 + i * 34, 100, 22); } });
  [[lungs, 4], [skull, 10]].forEach(([t, z]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); p.position.set(15.9, 5.6, z); p.rotation.y = -Math.PI / 2; scene.add(p); });

  // ---------- pedestal + velvet ropes ----------
  const marble = new THREE.MeshPhysicalMaterial({ color: 0xf2efe8, roughness: .2, clearcoat: 1, map: noiseTex('marbleL', { base: 3, oct: 6, seed: 8, contrast: .5, bias: .25 }) });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, TOP, 64), marble); ped.position.y = TOP / 2; ped.castShadow = ped.receiveShadow = true; scene.add(ped);
  for (const y of [.12, TOP - .1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(y < 1 ? 2.62 : 2.32, .07, 10, 80), brass); r.rotation.x = Math.PI / 2; r.position.y = y; scene.add(r); }
  const rope = new THREE.MeshStandardMaterial({ color: 0x9c1020, roughness: .6 });
  const posts = []; for (let i = 0; i < 8; i++) { const a = Math.PI * .1 + i / 7 * Math.PI * .8, p = [Math.cos(a) * 4.4, Math.sin(a) * 4.4 + .5]; const post = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 1.05, 12), brass); post.position.set(p[0], .52, p[1]); scene.add(post); const ball = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), brass); ball.position.set(p[0], 1.07, p[1]); scene.add(ball); posts.push(p); }
  for (let i = 0; i < posts.length - 1; i++) { const A = V3(posts[i][0], 1.0, posts[i][1]), B = V3(posts[i + 1][0], 1.0, posts[i + 1][1]), M = A.clone().lerp(B, .5); M.y -= .35; scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 20, .035, 8), rope)); }

  // ---------- the model ----------
  const model = new THREE.Group(); scene.add(model);
  const sec = buildSection({ newborn: 1, shell: true }); sec.root.scale.setScalar(S); model.add(sec.root);
  const air = new Stream(airCurve(1), { n: 200, size: .06, color: 0x7ff3ff, spread: .3, seed: 2 }); sec.root.add(air.points);
  const milkA = new Stream(milkCurve(1, 1), { n: 130, size: .065, color: 0xffffff, spread: .28, additive: false, opacity: .95, seed: 4 });
  const milkB = new Stream(milkCurve(1, -1), { n: 130, size: .065, color: 0xffffff, spread: .28, additive: false, opacity: .95, seed: 6 });
  sec.root.add(milkA.points, milkB.points);
  const snork = new THREE.Mesh(new THREE.TorusGeometry(1.25, .12, 10, 60), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, transparent: true, opacity: 0, toneMapped: false, depthTest: false })); snork.position.set(1.0, -.2, .4); snork.renderOrder = 20; sec.root.add(snork);

  // ---------- Mauricio's hover platform ----------
  const plat = new THREE.Group(); scene.add(plat);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.62, .5, .14, 40), new THREE.MeshStandardMaterial({ color: 0xe8edf2, metalness: .6, roughness: .25 })); plat.add(disc);
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(.5, .04, 8, 48), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, toneMapped: false })); glowRing.rotation.x = Math.PI / 2; glowRing.position.y = -.08; plat.add(glowRing);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, transparent: true, opacity: .18, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.y = -.8; beam.rotation.x = Math.PI; plat.add(beam);
  const platLight = new THREE.PointLight(0x9ff6ff, 6, 4, 2); platLight.position.y = -.3; plat.add(platLight);

  // ---------- lights: three pendant lamps with visible beams ----------
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2a1a10, .45));
  const keyS = new THREE.SpotLight(0xfff0dc, 420, 30, .5, .6, 1.5); keyS.position.set(5, 11, 9); keyS.target.position.set(0, 4.5, 0); keyS.castShadow = true; keyS.shadow.mapSize.set(2048, 2048); keyS.shadow.bias = -.0004; scene.add(keyS, keyS.target);
  const rimS = new THREE.SpotLight(0x8fd0ff, 260, 30, .55, .7, 1.5); rimS.position.set(-7, 9, -6); rimS.target.position.set(0, 4.5, 0); scene.add(rimS, rimS.target);
  const coneM = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: .05, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const [x, z] of [[-6.5, 2], [0, -3.5], [6.5, 2]]) {
    const shade = new THREE.Mesh(new THREE.ConeGeometry(.6, .6, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x1f3a2a, metalness: .5, roughness: .4, side: THREE.DoubleSide })); shade.position.set(x, 9.6, z); scene.add(shade);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 2.2, 6), woodD); cord.position.set(x, 11, z); scene.add(cord);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 10), new THREE.MeshBasicMaterial({ color: 0xfff4d8, toneMapped: false })); bulb.position.set(x, 9.35, z); scene.add(bulb);
    const L = new THREE.SpotLight(0xffe2b8, 120, 18, .55, .8, 1.6); L.position.set(x, 9.3, z); L.target.position.set(x * .6, 0, z); scene.add(L, L.target);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(3.6, 9.2, 40, 1, true), coneM); cone.position.set(x, 9.3 - 4.6, z); scene.add(cone);
  }
  const fill = new THREE.PointLight(0xffd8c8, 30, 0, 2); fill.position.set(3, 5.5, 5); scene.add(fill);
  // dust in the light
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: .035, color: 0xfff0d0, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  { const P = []; for (let i = 0; i < 900; i++) P.push((R() - .5) * 20, R() * 10, -6 + R() * 18); motes.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); motes.userData.base = P; }
  motes.frustumCulled = false; scene.add(motes);

  let nbNow = 1;
  return {
    scene, sec,
    point(x, y) { return sec.root.localToWorld(V3(x, y, .2)); },
    platform(y) { const p = [2.15, y, 2.0]; plat.position.set(p[0], y - .07, p[2]); return p; },
    update(t, o = {}) {
      TIME.value = t;
      const nb = o.nb ?? 1;
      model.position.set(0, TOP - .05 - S * bottomOf(nb), 0); model.updateMatrixWorld(true);
      sec.set({ newborn: nb, dock: o.dock ?? 1, bolus: null });
      if (Math.abs(nb - nbNow) > 1e-4) { air.curve = airCurve(nb); milkA.curve = milkCurve(nb, 1); milkB.curve = milkCurve(nb, -1); nbNow = nb; }
      air.update(t * .45, { t }); air.points.visible = (o.air ?? 1) > 0;
      const m = o.milk || 0; milkA.points.visible = milkB.points.visible = m > 0;
      if (m > 0) { milkA.update(t * .4, { t, fill: m }); milkB.update(t * .4 + .5, { t, fill: m }); }
      snork.material.opacity = (o.glow || 0) * (.6 + .4 * Math.sin(t * 10)); snork.scale.setScalar(1 + .15 * Math.sin(t * 10));
      glowRing.material.color.setHSL(.52, 1, .6 + .1 * Math.sin(t * 6)); beam.material.opacity = .14 + .05 * Math.sin(t * 9);
      const a = motes.geometry.attributes.position, B = motes.userData.base; for (let i = 0; i < a.count; i++) a.setXYZ(i, B[i * 3] + Math.sin(t * .15 + i) * .3, B[i * 3 + 1] + Math.sin(t * .1 + i * 2) * .2, B[i * 3 + 2]); a.needsUpdate = true;
    },
  };
}
