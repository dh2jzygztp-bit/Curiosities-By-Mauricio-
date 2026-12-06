// Shot list: every cut lands in a pause of the narration (word times from tools/words.json).
import { THREE, TIME, clamp, lerp, prog, ease, easeIO, easeOut, easeIn, easeBack, smooth, bell, V3, Stream, rng } from './util.js';
import { buildKitchen } from './kitchen.js';
import { buildSection, foodAt, airCurve, milkCurve } from './section.js';
import { buildThroat } from './throat.js';
import { buildStudio } from './studio.js';
import { buildLab } from './lab.js';
import * as P2 from './props2d.js';

export const SHOTS = [];
export function setupShots(C) {
  const { camera, aim, camPath, drift, project, hud, Toon3D, mauPose, extraPose, renderer } = C;
  const cam = (o, t, amt = 1) => { const d = drift(t, amt); aim(camera, [o.p[0] + d[0], o.p[1] + d[1], o.p[2] + d[2]], o.l, o.fov, o.roll); };

  // ================= KITCHEN =================
  const K = buildKitchen(renderer);
  const kMau = new Toon3D('mauricio', { height: 1.72 }); K.scene.add(kMau.group);
  const kYou = new Toon3D('you', { height: 1.84, seed: 7 }); K.scene.add(kYou.group);
  const kBaby = new Toon3D('baby', { height: .66, seed: 9, shadow: 0 }); K.scene.add(kBaby.group);
  kYou.group.position.set(-.3, 0, -.15); kBaby.group.position.set(-1.78, .78, .3);
  // X-ray lenses (render targets showing a live cut-away of the neck)
  const mkLens = (r) => {
    const rt = new THREE.WebGLRenderTarget(1024, 1024, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false })); g.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * .07, 16, 64), new THREE.MeshStandardMaterial({ color: 0xd8dde3, metalness: .9, roughness: .25 })); g.add(rim);
    const glow = new THREE.Mesh(new THREE.RingGeometry(r * 1.07, r * 1.22, 64), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, transparent: true, opacity: .35, toneMapped: false, depthWrite: false })); g.add(glow);
    g.renderOrder = 10; disc.renderOrder = 10; return { rt, g, disc, glow };
  };
  const lensY = mkLens(.15), lensB = mkLens(.13);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 8), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, toneMapped: false })); K.scene.add(tail); K.scene.add(lensY.g); K.scene.add(lensB.g);
  // lens scenes: adult (YOU) and newborn (baby) cut-aways
  const mkLensScene = (nb) => {
    const s = new THREE.Scene(); s.background = new THREE.Color(0x0e2a33);
    const sec = buildSection({ newborn: nb, shell: false }); s.add(sec.root);
    const key = new THREE.DirectionalLight(0xfff1e0, 2.4); key.position.set(10, 14, 22); s.add(key);
    s.add(new THREE.HemisphereLight(0xffe6dc, 0x301010, .9)); const pl = new THREE.PointLight(0xffd0c0, 40, 0, 2); pl.position.set(3, -2, 7); s.add(pl);
    const c = new THREE.PerspectiveCamera(30, 1, .1, 200);
    const air = new Stream(airCurve(nb), { n: 140, size: .32, color: 0x7ff3ff, spread: .35 }); s.add(air.points);
    const milk = nb ? [new Stream(milkCurve(1, 1), { n: 90, size: .3, color: 0xffffff, spread: .25, additive: false, opacity: .95 }), new Stream(milkCurve(1, -1), { n: 90, size: .3, color: 0xffffff, spread: .25, additive: false, opacity: .95, seed: 3 })] : [];
    milk.forEach(m => s.add(m.points));
    return { s, sec, c, air, milk };
  };
  const LY = mkLensScene(0), LB = mkLensScene(1);
  function lensRender(L, lens, look, dist) {
    L.c.position.set(look[0] + 4, look[1] + 1, dist); L.c.lookAt(look[0], look[1], -1);
    renderer.setRenderTarget(lens.rt); renderer.render(L.s, L.c); renderer.setRenderTarget(null);
  }
  // adult swallow cycle used by the lens: k = 0…1 through one swallow
  function swallowState(k, water = true) {
    const b = foodAt(smooth(.0, .95, k) * .78);
    return {
      push: smooth(0, .35, k), base: bell(k, .25, .45, .7, .95), palate: bell(k, .15, .3, .75, .95), larynx: bell(k, .25, .42, .72, .95), epi: bell(k, .35, .48, .7, .9),
      bolus: k > 0 && k < .98 ? { x: b.x, y: b.y, r: .5, eso: b.eso, color: water ? 0x7fd0ff : 0xe8a25a, z: -1.4 } : null,
    };
  }
  const airPhase = (t, frozen) => frozen ? frozen * .55 : t * .55;

  // ---- kitchen helper: place + draw everyone ----
  function kitchenChars(t, o) {
    lensY.g.visible = lensB.g.visible = tail.visible = false;
    const m = o.mau || {}; kMau.group.visible = m.show !== false;
    kMau.group.position.set(...(m.pos || [.36, 0, -.06])); kMau.group.scale.setScalar(m.scale ?? 1);
    kMau.draw(mauPose(t, m.pose || {}), camera, m.card || {});
    const y = o.you || {}; kYou.group.visible = y.show !== false;
    const yc = Object.assign({}, y.card || {}); if (y.glass) yc.after = c => P2.glass(y.glass[0], y.glass[1])(c, 74, -380);
    if (y.jug) yc.after = c => P2.jug(-1.0)(c, 96, -363);
    kYou.draw(extraPose(t, y.pose || {}, 7), camera, yc);
    const b = o.baby || {}; kBaby.group.visible = b.show !== false;
    kBaby.draw(extraPose(t, b.pose || {}, 9), camera, b.bottle ? { after: c => P2.bottle(-1.1)(c, 113, -365) } : {});
  }
  function placeLens(L, ch, yNeck, open, toCam = .06) {
    L.g.visible = open > .01;
    const p = ch.group.position.clone(); p.y += yNeck;
    const dir = camera.position.clone().sub(p).normalize(); p.add(dir.multiplyScalar(toCam));
    L.g.position.copy(p); L.g.lookAt(camera.position); L.g.scale.setScalar(Math.max(.001, easeBack(open)));
    L.glow.material.opacity = .25 + .15 * Math.sin(TIME.value * 6);
  }
  const youDrink = (t, k = 1) => ({ armR: 'drink', armL: 'relax', expr: 'calm', blink: true, tilt: -.06, headY: Math.sin(t * 9) * 3 });
  const glassK = (k = 1) => [-.75 - k * .35, .62 - k * .22];

  const K1 = (t, lt, o = {}) => { K.update(t); return K.scene; };

  // 0.00 — HOOK: YOU chugging water, Mauricio points at the throat
  SHOTS.push({ t0: 0, run(t, lt) {
    K1(t, lt);
    cam(camPath(lt, [[0, [.16, 1.42, 3.8], [.03, 1.28, -.1], 38], [3.0, [.04, 1.4, 2.9], [-.02, 1.27, -.1], 36, -.015]], easeOut), t);
    const tap = bell(lt, 1.0, 1.25, 2.4, 2.8);
    kitchenChars(t, { mau: { pose: { armL: 'pointSide', pointerL: true, armR: 'hips', look: [-.9, .1], tilt: -.05, browUp: tap * 6 } }, you: { pose: youDrink(t), glass: glassK(1) } });
    placeLens(lensY, kYou, 1.04, 0);
    lensB.g.visible = false; tail.visible = false;
    return K.scene;
  }, hud(t, lt) { hud.bigStamp('WHY?', 540, 330, 190, t, 0.02, 1.25, { rot: -.08 }); } });

  // 3.00 — the X-ray lens opens on the throat
  SHOTS.push({ t0: 3.0, run(t, lt) {
    K1(t, lt);
    cam(camPath(lt, [[0, [.28, 1.27, 2.6], [-.08, 1.13, -.1], 36], [2.0, [.18, 1.22, 2.1], [-.14, 1.1, -.1], 34, .02]]), t);
    kitchenChars(t, { mau: { pos: [.3, 0, -.02], pose: { armL: 'pointSide', pointerL: true, armR: 'hips', look: [-.8, .2] } }, you: { pose: youDrink(t, .8), glass: glassK(.8) } });
    placeLens(lensY, kYou, 1.04, prog(lt, .05, .45));
    const k = prog(t, 4.75, 6.6); LY.sec.set(swallowState(k)); const frozen = t > 5.9 && t < 6.9;
    LY.air.update(airPhase(t, frozen ? 5.9 : 0), { t });
    lensRender(LY, lensY, [1.3, -3.2], 26);
    return K.scene;
  } });
  // 5.00 — tight on the lens: the flap slams, the air freezes
  SHOTS.push({ t0: 5.0, run(t, lt) {
    K1(t, lt);
    cam(camPath(lt, [[0, [-.1, 1.17, 1.3], [-.28, 1.13, -.12], 33], [2.1, [-.16, 1.15, 1.08], [-.29, 1.12, -.12], 31]]), t, .6);
    kitchenChars(t, { mau: { pos: [.12, 0, .1], pose: { armL: 'hush', armR: 'hips', look: [-.4, .3], expr: t > 6.0 ? 'trust' : 'wow' } }, you: { pose: youDrink(t, .9), glass: glassK(.9) } });
    placeLens(lensY, kYou, 1.04, 1);
    const k = prog(t, 4.75, 6.6); LY.sec.set(swallowState(k)); const frozen = t > 5.9 && t < 6.9;
    LY.air.update(airPhase(t, frozen ? 5.9 : 0), { t: frozen ? 5.9 : t, wobble: frozen ? 0 : 1 });
    lensRender(LY, lensY, [1.0, -3.4], 22);
    return K.scene;
  }, hud(t, lt) { hud.frost(bell(t, 5.85, 6.0, 6.7, 6.95)); } });
  // 7.10 — 600 times a day: rapid swallows, Mauricio clicks a tally counter
  SHOTS.push({ t0: 7.1, run(t, lt) {
    K1(t, lt);
    cam(camPath(lt, [[0, [-1.9, .85, 2.7], [-.05, 1.22, -.1], 42, .04], [2.1, [-1.55, .95, 2.3], [-.05, 1.25, -.1], 40, .02]]), t);
    const clicks = Math.floor(Math.max(0, t - 7.25) / .07) * 13 % 600 + (t > 8.3 ? 600 - 13 * 15 + Math.floor((t - 8.3) / .03) * 13 : 0);
    const n = Math.min(600, Math.floor(prog(t, 7.25, 8.6) ** 1.4 * 600));
    kitchenChars(t, { mau: { pose: { armR: 'tap', hold: P2.tally(n), armL: 'hips', look: [-.6, .2], expr: 'wow' } }, you: { jug: true, pose: { armR: 'drink', armL: 'relax', expr: 'calm', blink: true, headY: Math.sin(t * 15) * 4 } } });
    placeLens(lensY, kYou, 1.04, 1, .07);
    const k = ((t - 7.1) / .42) % 1; LY.sec.set(swallowState(k)); LY.air.update(airPhase(t), { t });
    lensRender(LY, lensY, [1.3, -3.4], 27);
    return K.scene;
  }, hud(t, lt) { hud.bigStamp('600×', 540, 250, 200, t, 7.32, 9.15, { rot: -.07 }); hud.bigStamp('A DAY', 540, 420, 110, t, 8.4, 9.15, { rot: .04, col: '#FFFFFF' }); } });
  // 9.20 — whip to the baby: newborns breathe while they drink
  SHOTS.push({ t0: 9.2, run(t, lt) {
    K1(t, lt);
    const w = easeOut(prog(lt, 0, .32));
    const look = [lerp(-.3, -1.45, w), lerp(1.2, 1.02, w), lerp(-.1, .15, w)];
    cam({ p: [lerp(-.4, -1.0, w), lerp(1.25, 1.18, w), lerp(2.4, 2.25, w) - prog(lt, .3, 2.2) * .3], l: look, fov: 38, roll: (1 - w) * .06 }, t);
    kitchenChars(t, { mau: { pos: [-1.08, 0, -.32], pose: { armL: 'pointSide', pointerL: true, pointerLen: 200, armR: 'hips', look: [-.8, .3], expr: 'uhoh' } }, you: { pose: { armR: 'relax', armL: 'relax', look: [-.8, .1] } }, baby: { bottle: true, pose: { armR: 'drink', armL: 'relax', expr: 'happy', blink: true, headY: Math.sin(t * 7) * 2 } } });
    placeLens(lensY, kYou, 1.04, 0); placeLens(lensB, kBaby, .38, prog(lt, .35, .7), .05);
    { const neck = kBaby.group.position.clone(); neck.y += .37; const right = new THREE.Vector3().subVectors(camera.position, neck).cross(new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(-1);
      lensB.g.position.copy(neck).addScaledVector(right, .3).add(new THREE.Vector3(0, .2, 0)); lensB.g.lookAt(camera.position);
      const a = neck.clone().addScaledVector(right, .03), b = lensB.g.position.clone().addScaledVector(right, -.12).add(new THREE.Vector3(0, -.06, 0)); tail.visible = lensB.g.visible; tail.position.copy(a).lerp(b, .5); tail.scale.set(1, a.distanceTo(b), 1); tail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
    LB.sec.set({ bolus: null, dock: 1 }); LB.air.update(t * .5, { t }); LB.milk.forEach((m, i) => m.update(t * .45 + i * .3, { t }));
    lensRender(LB, lensB, [2.0, -.8], 24);
    return K.scene;
  } });
  // 11.40 — close on Mauricio: "You traded that away."
  SHOTS.push({ t0: 11.4, run(t, lt) {
    K1(t, lt);
    cam(camPath(lt, [[0, [.48, 1.34, 1.55], [.36, 1.24, -.06], 30], [1.7, [.45, 1.33, 1.3], [.36, 1.25, -.06], 28]]), t, .5);
    kitchenChars(t, { mau: { pose: { armR: 'chin', armL: 'hips', expr: 'trust', look: [0, 0], tilt: .08, browUp: 4 } }, you: { pose: {} } });
    lensY.g.visible = lensB.g.visible = false;
    return K.scene;
  } });
  // 13.10 — he twists his pin, shrinks, and dives into YOU's mouth
  SHOTS.push({ t0: 13.1, run(t, lt) {
    K1(t, lt);
    const sh = easeIn(prog(t, 13.75, 14.15)), jump = prog(t, 14.15, 14.75), dive = easeIn(prog(t, 14.6, 15.45));
    const mpos = [lerp(.36, -.3, easeIO(jump)), lerp(0, 1.24, easeIO(jump)) + Math.sin(jump * Math.PI) * .35 * (jump > 0 && jump < 1 ? 1 : 0), lerp(-.06, -.1, jump)];
    const mouth = [-.3, 1.29, -.12];
    const base = camPath(lt, [[0, [.12, 1.34, 2.95], [.07, 1.22, -.1], 36], [1.4, [.02, 1.34, 2.45], [-.04, 1.25, -.1], 34]]);
    const p = base.p.map((v, i) => lerp(v, mouth[i] + (i === 2 ? .06 : 0), dive * .97)), l = base.l.map((v, i) => lerp(v, mouth[i], Math.min(1, dive * 1.4)));
    cam({ p, l, fov: lerp(base.fov, 22, dive), roll: dive * .25 }, t, 1 - dive);
    kitchenChars(t, {
      mau: { pos: mpos, scale: lerp(1, .07, sh), pose: { armL: t < 13.85 ? 'pin' : 'up', armR: t < 13.85 ? 'hips' : 'up', expr: t < 13.75 ? 'trust' : 'blown', look: [-.5, -.2] }, card: { roll: jump > 0 ? -jump * 6.3 : 0 } },
      you: { pose: { armR: 'relax', armL: 'relax', expr: t > 14.25 ? 'wow' : 'huh', talk: t > 14.25 ? 1 : 0, look: [.6, -.2], sweat: t > 14.4 ? t : 0 } },
    });
    return K.scene;
  }, hud(t, lt) { hud.flash(t, [13.78], .3, '255,250,200', .8); hud.blackIn(prog(t, 15.15, 15.45)); } });

  // ================= INSIDE THE THROAT =================
  const T = buildThroat(renderer);
  const tMau = new Toon3D('mauricio', { height: 1.75, tint: 0xfff2ee }); T.scene.add(tMau.group);
  const throatMau = (t, pos, pose, card = {}, scale = 1) => { tMau.group.position.set(...pos); tMau.group.scale.setScalar(scale); tMau.draw(mauPose(t, pose), camera, card); };
  SHOTS.push({ t0: 15.5, run(t, lt) { // "Welcome to your throat." — he slides down the tongue towards us
    const slide = easeOut(prog(lt, 0, 1.05));
    const pos = T.tonguePoint(lerp(.12, .8, slide));
    T.update(t, { mode: 'calm', fill: [pos[0] + .8, pos[1] + 1.6, pos[2] - 1.2] });
    cam(camPath(lt, [[0, [.55, 2.25, 2.7], [0, 1.6, 10], 56, .03], [1.9, [.7, 2.05, 2.2], [0, 1.9, 8], 52, -.02]]), t);
    throatMau(t, pos, { armL: lt < 1.0 ? 'up' : 'wave', armR: 'up', expr: lt < .9 ? 'blown' : 'happy', look: [0, 0] }, { roll: (1 - slide) * .22, squash: bell(lt, .95, 1.02, 1.08, 1.25) * .6 });
    return T.scene;
  }, hud(t, lt) { hud.blackIn(1 - prog(lt, 0, .35)); } });
  SHOTS.push({ t0: 17.4, run(t, lt) { // one tunnel… then it splits: crane down the shaft to the fork
    const sp = T.spot('floor');
    T.update(t, { mode: 'split', split: prog(t, 19.6, 20.3), fill: [sp[0] + 1, sp[1] + 1.8, sp[2] + 1] });
    cam(camPath(lt, [[0, [1.6, 3.6, -1.0], [-.6, -8.3, -2.3], 62, .04], [2.3, [2.6, -4.4, -1.5], [-1.2, -8.3, -2.4], 56, -.03], [3.3, [2.7, -5.2, -1.55], [-1.3, -8.25, -2.4], 54, -.03]]), t);
    throatMau(t, sp, { armR: t > 19.5 ? 'pointSide' : 'explain', pointer: t > 19.5, armL: t > 19.5 ? 'hips' : 'explain', expr: t > 19.5 ? 'wow' : 'talk', look: [.4, .2] });
    return T.scene;
  } });
  SHOTS.push({ t0: 20.7, run(t, lt) { // lungs in front, stomach behind — signs pop up
    const sp = T.spot('floor');
    T.update(t, { mode: 'signs', signA: prog(t, 20.95, 21.3), signB: prog(t, 22.1, 22.45), fill: [sp[0] + 1.2, sp[1] + 1.8, sp[2] + .8] });
    cam(camPath(lt, [[0, [2.6, -5.9, -1.4], [-1.0, -7.7, -.1], 50], [1.25, [2.6, -5.9, -1.5], [-1.1, -8.1, -1.1], 50], [2.4, [2.6, -5.9, -2.3], [-1.4, -8.1, -4.3], 50]]), t);
    throatMau(t, sp, { armR: 'pointSide', pointer: true, armL: t < 21.3 ? 'up' : 'hips', expr: 'happy', look: t < 21.9 ? [-.6, .2] : [.6, .2] }, { scaleX: t < 21.9 ? 1 : -1 });
    return T.scene;
  } });
  SHOTS.push({ t0: 23.1, run(t, lt) { // one wrong turn… and you choke
    const alarm = prog(t, 24.35, 24.5), cough = prog(t, 24.72, 25.2), sp = T.spot('floor');
    T.update(t, { mode: 'choke', crumb: prog(t, 23.2, 24.6), alarm, cough, fill: [sp[0] + 1.2, sp[1] + 1.8, sp[2] + 1] });
    const sh = cough > 0 && cough < 1 ? (1 - cough) * .12 : 0;
    cam(camPath(lt, [[0, [2.9, -6.1, -.9], [-1.0, -7.6, -1.9], 50], [2.3, [2.5, -6.4, -1.0], [-1.0, -7.7, -1.9], 46]]), t, 1);
    camera.position.x += Math.sin(t * 90) * sh; camera.position.y += Math.cos(t * 77) * sh;
    const blown = cough > 0;
    throatMau(t, sp, { armR: blown ? 'cling' : 'hips', armL: blown ? 'cling' : 'whoa', expr: t < 24.3 ? 'uhoh' : 'ohno', look: [.6, .4], sweat: t > 24.3 ? t : 0, tilt: blown ? -.2 : 0 }, { roll: blown ? -.32 + Math.sin(t * 40) * .05 : 0, scaleX: blown ? 1 + Math.sin(t * 33) * .04 : 1 });
    return T.scene;
  }, hud(t, lt) { hud.alarmEdges(t, bell(t, 24.35, 24.5, 25.0, 25.35)); } });

  // ================= THE MACHINE (cut-away studio) =================
  const St = buildStudio(renderer);
  const sMau = new Toon3D('mauricio', { height: 1.05, shadow: 0 }); St.scene.add(sMau.group);
  const studioMau = (t, pos, pose, card = {}) => { sMau.group.position.set(...pos); sMau.draw(mauPose(t, pose), camera, card); };
  // the big swallow, mapped onto the narration
  function machineState(t) {
    const u = t < 27.5 ? 0 : t < 29.6 ? lerp(0, .3, easeIO(prog(t, 27.5, 29.6))) : t < 32.3 ? lerp(.3, .44, prog(t, 29.6, 32.3)) : t < 34.4 ? lerp(.44, .72, easeIO(prog(t, 32.3, 34.4))) : lerp(.72, .9, easeOut(prog(t, 34.4, 38.6)));
    const b = foodAt(u);
    return {
      push: prog(t, 27.4, 29.3), base: bell(t, 31.8, 32.6, 35.2, 36.2), palate: bell(t, 28.55, 29.35, 36.4, 37.4), larynx: bell(t, 30.75, 31.25, 37.0, 37.8), epi: bell(t, 33.25, 33.6, 37.2, 38.0),
      bolus: { x: b.x, y: b.y, r: .55, eso: b.eso, z: -1.6, sy: b.eso ? 1.25 : 1, sx: b.eso ? .9 : 1 }, u,
    };
  }
  const studioShot = (t0, keys, extra = {}) => SHOTS.push({ t0, run(t, lt) {
    const s = machineState(t); St.sec.set(s); St.update(t, s, extra);
    cam(camPath(lt, keys), t, .4);
    const b = s.bolus, ride = [b.x - .05, b.y + b.r * (b.eso ? 1.15 : .95) - .05, .35];
    studioMau(t, ride, Object.assign({ armL: 'ride', armR: 'ride', expr: undefined, look: [.3, .2] }, extra.pose ? extra.pose(t) : {}), extra.card ? extra.card(t) : {});
    return St.scene;
  }, hud: extra.hud });
  studioShot(25.4, [[0, [6.6, 1.6, 5.5], [5.4, 1.3, -1], 30], [1.3, [5.0, 0, 30], [2.4, -.8, -1], 34], [2.7, [4.0, -1.5, 64], [.9, -3.0, -1], 34]], {
    pose: t => ({ armR: t < 26.5 ? 'wave' : 'ride', armL: 'ride', expr: t < 26.6 ? 'happy' : 'wow', look: [-.2, -.4] }),
    hud: (t) => { hud.timer(t, 26.9, 38.25, Math.min(.8, Math.max(0, (t - 27.5) / 10.5 * .8)), t > 35.3); },
  });
  studioShot(28.1, [[0, [3.4, 2.6, 15], [2.0, 1.4, -1], 30], [2.4, [2.4, 2.2, 13], [1.5, 1.0, -1], 30]], {
    pose: t => ({ armR: 'ride', armL: t > 28.9 ? 'whoa' : 'ride', expr: t > 28.9 ? 'wow' : 'talk', look: [-.4, -.7] }), card: t => ({ squash: bell(t, 28.9, 29.1, 29.4, 29.7) * .5 }),
    hud: (t) => { hud.timer(t, 26.9, 38.25, Math.min(.8, Math.max(0, (t - 27.5) / 10.5 * .8)), t > 35.3); hud.label('SOFT PALATE', project(St.sec.root.localToWorld(V3(1.6, 1.2, 0))), t, 28.6, 30.3, { lx: 760, ly: 700 }); },
  });
  studioShot(30.5, [[0, [6.5, -6.5, 15], [2.6, -6.0, -1], 32], [1.6, [6.0, -5.5, 13], [2.6, -5.3, -1], 30]], {
    pose: t => ({ armR: 'ride', armL: 'ride', expr: 'wow', look: [.6, .5] }),
    hud: (t) => { hud.timer(t, 26.9, 38.25, Math.min(.8, Math.max(0, (t - 27.5) / 10.5 * .8)), t > 35.3); hud.label('VOICE BOX', project(St.sec.lar.localToWorld(V3(3.6, -8.0, 0))), t, 30.65, 32.1, { lx: 780, ly: 1150 }); },
  });
  studioShot(32.1, [[0, [3.0, -2.5, 13], [1.2, -3.6, -1], 32], [1.5, [2.4, -5.2, 12], [.8, -5.8, -1], 32], [3.1, [1.6, -8.6, 11], [.2, -9.3, -1], 32]], {
    pose: t => ({ armR: t > 33.5 ? 'up' : 'ride', armL: t > 33.5 ? 'up' : 'ride', expr: 'blown', look: [-.2, -.6] }), card: t => ({ roll: t > 33.5 && t < 34.6 ? Math.sin((t - 33.5) * 6) * .25 : 0 }),
    hud: (t) => { hud.timer(t, 26.9, 38.25, Math.min(.8, Math.max(0, (t - 27.5) / 10.5 * .8)), t > 35.3); hud.label('EPIGLOTTIS', project(St.sec.parts.epi.localToWorld(V3(2.3, -3.6, 0))), t, 32.35, 35.0, { lx: 820, ly: 600 }); },
  });
  studioShot(35.2, [[0, [1.6, -10.8, 9.5], [-.05, -11.4, -1], 30], [3.1, [1.4, -12.4, 8.8], [-.1, -12.9, -1], 30]], {
    pose: t => ({ armL: 'hush', armR: 'ride', expr: 'uhoh', look: [.9, .1] }),
    hud: (t) => { hud.timer(t, 26.9, 38.25, Math.min(.8, Math.max(0, (t - 27.5) / 10.5 * .8)), t > 35.3); hud.frost(bell(t, 35.3, 35.6, 37.8, 38.2)); hud.bigStamp('NO AIR', 540, 520, 120, t, 36.6, 38.2, { col: '#7FF3FF', rot: -.05 }); },
  });

  // ================= THE BODY LAB =================
  const L = buildLab(renderer);
  const lMau = new Toon3D('mauricio', { height: 1.75 }); L.scene.add(lMau.group);
  const labMau = (t, pos, pose, card = {}) => { lMau.group.position.set(...pos); lMau.draw(mauPose(t, pose), camera, card); };
  SHOTS.push({ t0: 38.3, run(t, lt) { // a newborn's voice box docks behind the nose like a snorkel
    L.update(t, { nb: 1, dock: smooth(40.75, 41.1, t), milk: 0, air: 1, glow: bell(t, 40.9, 41.1, 42.6, 43.1) });
    cam(camPath(lt, [[0, [-4.5, 3.2, 15], [0, 4.0, 0], 46, .03], [1.6, [-1.2, 4.4, 10.5], [.7, 4.6, 0], 40], [4.9, [1.15, 4.9, 10.2], [1.1, 4.6, 0], 36]]), t);
    labMau(t, L.platform(3.9 + Math.sin(t * 1.5) * .05), { armR: t > 40.6 ? 'pointSide' : 'explain', pointer: t > 40.6, armL: 'hips', expr: 'huh', look: [-.7, -.2] }, { scaleX: -1 });
    return L.scene;
  }, hud(t, lt) { hud.flash(t, [38.3], .3); hud.bigStamp('NEWBORN', 540, 300, 120, t, 38.5, 40.5, { col: '#FFFFFF', rot: -.04 }); hud.label('SNORKEL', project(L.point(1.0, -.2)), t, 41.0, 43.15, { lx: 300, ly: 620 }); } });
  SHOTS.push({ t0: 43.2, run(t, lt) { // milk flows around it while air keeps flowing
    L.update(t, { nb: 1, dock: 1, milk: prog(t, 43.3, 43.8), air: 1 });
    cam(camPath(lt, [[0, [2.8, 4.4, 9.4], [1.15, 4.45, 0], 34], [3.0, [.2, 4.3, 9.8], [1.15, 4.4, 0], 34]]), t);
    labMau(t, L.platform(3.75 + Math.sin(t * 1.5) * .05), { armR: 'pointSide', pointer: true, armL: 'whoa', expr: 'wow', look: [-.7, .1] }, { scaleX: -1 });
    return L.scene;
  }, hud(t, lt) { hud.label('MILK', project(L.point(5.6, .6)), t, 43.4, 46.1, { lx: 820, ly: 760, col: '#FFFFFF' }); hud.label('AIR', project(L.point(5.4, 3.3)), t, 44.9, 46.1, { lx: 300, ly: 600, col: '#7FF3FF' }); } });
  SHOTS.push({ t0: 46.3, run(t, lt) { // as we grow, it drops down the neck
    const g = easeIO(prog(t, 46.5, 48.7));
    L.update(t, { nb: 1 - g, dock: 1 - smooth(47.3, 47.7, t), milk: 0, air: 1 });
    cam(camPath(lt, [[0, [6.5, 4.5, 13], [.5, 3.5, 0], 40], [3.0, [7.5, 1.0, 17], [.5, 1.2, 0], 44]]), t);
    labMau(t, L.platform(lerp(3.75, 2.75, g)), { armR: 'pointSide', pointer: true, armL: 'hips', expr: 'determined', look: [-.7, .4] }, { scaleX: -1 });
    return L.scene;
  }, hud(t, lt) { hud.label('VOICE BOX', project(L.point(2.0, -7.6 + 6.0 * (1 - easeIO(prog(t, 46.5, 48.7))))), t, 46.5, 49.2, { lx: 300, ly: 1100 }); hud.bigStamp('ADULT', 540, 300, 120, t, 48.6, 49.25, { col: '#FFFFFF', rot: .04 }); } });

  // ================= THE VOICE (back inside the throat, golden light) =================
  SHOTS.push({ t0: 49.3, run(t, lt) {
    T.update(t, { mode: 'voice', voice: prog(t, 49.4, 50.0) });
    cam(camPath(lt, [[0, [2.7, -7.3, -3.0], [-.9, -6.2, -1.0], 54, .04], [2.7, [2.5, -7.0, -2.6], [-.9, -5.4, -1.1], 56, -.02]]), t);
    throatMau(t, T.spot('voice'), { armR: 'conduct', pointer: true, armL: 'conduct', expr: t < 50.8 ? 'think' : 'happy', look: [0, -.6], tilt: Math.sin(t * 5) * .06 });
    return T.scene;
  }, hud(t, lt) { hud.flash(t, [49.3], .3, '255,230,160'); } });
  SHOTS.push({ t0: 52.0, run(t, lt) {
    T.update(t, { mode: 'voice', voice: 1 });
    cam(camPath(lt, [[0, [1.2, -6.9, -2.6], [-1.95, -7.25, -.75], 40], [2.7, [.9, -7.0, -2.2], [-1.95, -7.3, -.75], 36]]), t, .5);
    const drop = prog(t, 53.75, 54.1);
    throatMau(t, T.spot('voice'), { armL: 'hold', holdL: P2.shield(1 - drop), armR: t > 53.7 ? 'pointHi' : 'hold', hold: P2.mic(), expr: t < 53.6 ? 'calm' : 'happy', look: t < 52.9 ? [-.6, .2] : t < 53.6 ? [.6, .2] : [0, 0] });
    T.shieldDrop(drop, t);
    return T.scene;
  } });

  // ================= BACK IN THE KITCHEN =================
  SHOTS.push({ t0: 54.7, run(t, lt) { // cough! he pops out, grows back, asks the question
    K1(t, lt);
    const out = prog(t, 54.78, 55.35), land = prog(t, 55.35, 55.6);
    const mpos = [lerp(-.3, .36, easeOut(out)), lerp(1.26, 0, easeIn(out)) + Math.sin(out * Math.PI) * .5, -.06];
    const wide = camPath(lt, [[0, [.1, 1.32, 2.6], [.0, 1.25, -.1], 38], [1.0, [.15, 1.35, 2.3], [.2, 1.3, -.1], 36], [2.0, [.44, 1.36, 1.3], [.36, 1.29, -.06], 30], [4.2, [.43, 1.35, 1.1], [.36, 1.28, -.06], 30]]);
    cam(wide, t, .6);
    kitchenChars(t, {
      mau: { pos: mpos, scale: lerp(.07, 1, easeOut(out)), pose: { armL: t < 55.6 ? 'up' : t < 56.2 ? 'hips' : 'pointDown', armR: t < 55.6 ? 'up' : 'explain', expr: t < 55.6 ? 'blown' : undefined, look: t > 56.2 ? [0, .7] : [0, 0], browUp: t > 55.8 ? 5 : 0 }, card: { squash: bell(t, 55.35, 55.45, 55.55, 55.75) * .7, roll: out < 1 ? out * 6.28 : 0 } },
      you: { pose: { armR: 'fist', armL: 'relax', expr: t < 55.4 ? 'angry' : 'relief', talk: 1, look: [.6, 0] } },
    });
    lensY.g.visible = lensB.g.visible = false;
    return K.scene;
  }, hud(t, lt) { hud.flash(t, [54.78], .2, '255,255,255', .6); hud.pollCards(t, 56.35, 57.85, 58.95); } });
  SHOTS.push({ t0: 58.9, run(t, lt) { // subscribe… and next time we go even deeper
    K1(t, lt);
    cam(camPath(lt, [[0, [.08, 1.3, 3.15], [.04, 1.18, -.1], 38], [3.4, [.02, 1.28, 2.8], [.02, 1.17, -.1], 36]]), t, .6);
    kitchenChars(t, {
      mau: { pose: { armL: t < 59.9 ? 'pointDown' : 'hips', armR: t > 60.8 ? 'pointSide' : 'wave', pointer: t > 60.8, expr: t > 61.3 ? 'trust' : 'happy', look: t > 60.8 ? [-.8, .6] : [0, .4] } },
      you: { pose: { armR: 'relax', armL: 'relax', expr: t > 61.4 ? 'uhoh' : 'neutral', look: t > 61.2 ? [.7, 0] : [.3, 0], sweat: t > 61.4 ? t : 0 } },
    });
    return K.scene;
  }, hud(t, lt) { hud.subscribe(t, 59.15, 59.75, 62.3); } });
}

