// "The machine": the adult sagittal cut-away (cm units) displayed on a museum plinth in a dark studio.
import { THREE, TIME, clamp, lerp, prog, smooth, V3, rng, wet, matte, Stream, canvasOf, texFrom, noiseTex } from './util.js';
import { buildSection, airCurve } from './section.js';
import { envMap } from './env.js';

export function buildStudio(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1a20);
  scene.fog = new THREE.Fog(0x0a1a20, 60, 190);
  if (renderer) { scene.environment = envMap(renderer, { sky: 0x1f3a44, horizon: 0x10222a, ground: 0x050a0c, panels: [[[1, .8, 1], 0xfff2e0, 30, 30, 5], [[-1, .5, -.6], 0x8fd8ff, 20, 30, 3], [[0, 1, 0], 0xffffff, 30, 30, 2]] }); scene.environmentIntensity = .55; }
  const sec = buildSection({ newborn: 0, shell: true }); scene.add(sec.root);

  // plinth the neck stands in (hides the bottom of the cut)
  const marble = (() => { const c = canvasOf(1024, 1024), x = c.getContext('2d'); x.fillStyle = '#16191c'; x.fillRect(0, 0, 1024, 1024); const R = rng(12);
    for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${200 + R() * 55},${200 + R() * 55},${210 + R() * 45},${.05 + R() * .12})`; x.lineWidth = .5 + R() * 2.5; x.beginPath(); let px = R() * 1024, py = R() * 1024; x.moveTo(px, py); for (let k = 0; k < 12; k++) { px += (R() - .3) * 110; py += (R() - .5) * 80; x.lineTo(px, py); } x.stroke(); }
    return texFrom(c); })();
  const plM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: marble, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4a84a, metalness: 1, roughness: .28 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(26, 26, 14), plM); plinth.position.set(.8, -16.6 - 13, -2.2); scene.add(plinth);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(27, .7, 15), brass); lip.position.set(.8, -16.6 + .1, -2.2); scene.add(lip);
  const step = new THREE.Mesh(new THREE.BoxGeometry(34, 4, 22), plM); step.position.set(.8, -44, -2.2); scene.add(step);
  // brass plaque
  const pc = canvasOf(1024, 256), px = pc.getContext('2d'); px.fillStyle = '#c99a3c'; px.fillRect(0, 0, 1024, 256); px.strokeStyle = '#6b4a14'; px.lineWidth = 10; px.strokeRect(12, 12, 1000, 232);
  px.fillStyle = '#3a2606'; px.font = '120px Anton'; px.textAlign = 'center'; px.textBaseline = 'middle'; px.fillText('THE SWALLOW MACHINE', 512, 134);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(14, 3.5, .3), [brass, brass, brass, brass, new THREE.MeshStandardMaterial({ map: texFrom(pc), metalness: .7, roughness: .35 }), brass]); plaque.position.set(.8, -20.6, 4.95); scene.add(plaque);
  // polished floor + back wall with light strips, a halo ring behind the head
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshPhysicalMaterial({ color: 0x0c1418, roughness: .18, clearcoat: 1, clearcoatRoughness: .1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -46; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(150, 150, 220, 64, 1, true, Math.PI * .65, Math.PI * .7), new THREE.MeshStandardMaterial({ color: 0x14303a, roughness: .9, side: THREE.BackSide })); wall.position.set(0, 50, 60); scene.add(wall);
  const stripM = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, toneMapped: false, fog: true });
  for (let i = -6; i <= 6; i++) { const a = Math.PI * 1.5 + i * .09; const s = new THREE.Mesh(new THREE.BoxGeometry(1.2, 140, 1.2), stripM); s.position.set(Math.cos(a) * 146, 30, 60 + Math.sin(a) * 146); s.material = stripM.clone(); s.material.color.setHSL(.53, .7, .45 + .2 * Math.abs(Math.sin(i))); scene.add(s); }
  const halo = new THREE.Mesh(new THREE.TorusGeometry(24, .35, 12, 160), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, toneMapped: false, transparent: true, opacity: .55 })); halo.position.set(1, -1, -26); scene.add(halo);
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(27, .12, 8, 160), halo.material.clone()); halo2.material.opacity = .3; halo2.position.copy(halo.position); scene.add(halo2);
  // tick marks around the halo (a measuring dial, slowly turning)
  const ticks = new THREE.Group(); ticks.position.copy(halo.position); scene.add(ticks);
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, L = i % 6 ? 1.2 : 2.6; const m = new THREE.Mesh(new THREE.BoxGeometry(.18, L, .1), halo.material); m.position.set(Math.cos(a) * 25.6, Math.sin(a) * 25.6, 0); m.rotation.z = a - Math.PI / 2; ticks.add(m); }
  // floating motes
  const motes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: .12, color: 0xbfefff, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  { const R = rng(3), P = []; for (let i = 0; i < 700; i++) P.push((R() - .5) * 70, (R() - .5) * 60, -30 + R() * 50); motes.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); motes.userData.base = P; }
  motes.frustumCulled = false; scene.add(motes);

  // lights
  const key = new THREE.DirectionalLight(0xfff1e0, 2.5); key.position.set(12, 16, 24); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); key.shadow.bias = -.0005; scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fd0ff, 1.5); rim.position.set(-16, 8, -12); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffe6dc, 0x201010, .55));
  const pl = new THREE.PointLight(0xffd0c0, 50, 0, 2); pl.position.set(3, -3, 7); scene.add(pl);
  const pl2 = new THREE.PointLight(0xffe0d0, 30, 0, 2); pl2.position.set(1, -11, 6); scene.add(pl2);

  // air flowing in through the nose and down the windpipe
  const air = new Stream(airCurve(0), { n: 220, size: .3, color: 0x7ff3ff, spread: .35, seed: 5 }); sec.root.add(air.points);
  const frozenC = new THREE.Color(0xd8fbff), liveC = new THREE.Color(0x7ff3ff);

  return {
    scene, sec,
    update(t, s, o = {}) {
      TIME.value = t;
      // air: flows until the palate seals (29.0), freezes, resumes at 38.0
      const ph = t < 29.0 ? t * .5 : t < 38.0 ? 29.0 * .5 : (29.0 + (t - 38.0)) * .5;
      const frozen = t >= 29.0 && t < 38.0;
      air.update(ph, { t: frozen ? 29 : t, wobble: frozen ? 0 : 1 });
      air.mat.color.copy(frozen ? frozenC : liveC); air.mat.opacity = frozen ? .55 + .2 * Math.sin(t * 5) : .9; air.mat.size = frozen ? .26 : .3;
      halo.rotation.z = t * .05; ticks.rotation.z = -t * .03; halo.material.opacity = .45 + .1 * Math.sin(t * 2);
      const a = motes.geometry.attributes.position, B = motes.userData.base; for (let i = 0; i < a.count; i++) a.setXYZ(i, B[i * 3] + Math.sin(t * .2 + i) * .6, B[i * 3 + 1] + ((t * .4 + i * .13) % 6) - 3, B[i * 3 + 2]); a.needsUpdate = true;
    },
  };
}
