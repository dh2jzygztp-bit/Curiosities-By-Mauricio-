'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — "world" template (2D character in a 3D world)
//
//  Learned from the Ricks Clips shorts (see ../investigacion/): flat 2D characters
//  (big white head, stick limbs) standing as cut-outs inside a real 3D scene with
//  sun, haze and shadows, filmed by a camera that never stops moving, a new shot
//  every ~2-2.5 s joined by quick cross-fades, and ONE or TWO words of caption at a time.
//
//  Needs vendor/three.min.js (Three.js bundled as a normal script).
//
//  Shot:
//    {tpl:'world', dur:2.5, scene:'desert', in:'fade',
//     cam:[[t, [x,y,z], [lookX,lookY,lookZ], fov], ...],     camera path (smooth curve through the keys)
//     mau:{x, z, s, beats:[[t, expr, armL, armR], ...], walk, face, prop:'plate'},
//     egg:{at: seconds-in-shot when it drops (negative = already on the ground)},
//     thermo:true, sfx:[[t,'crack',1]]}
//
//  Characters are billboards: MAU.mauFull is drawn to a canvas every frame and
//  shown on a plane that always faces the camera, with a flattened shadow on the ground.
// =====================================================================
(function(){
const {W, H, clamp, lerp, prog, ease, easeOut, pop, FONT, beatAt, rng} = FX;
const TAU = Math.PI * 2;
const sstep = (a, b, x) => { const t = clamp((x - a)/(b - a)); return t*t*(3 - 2*t); };

// ------------------------------------------------------------ value noise
function hash(ix, iz, seed = 1){ let h = ix*374761393 + iz*668265263 + seed*982451653; h = (h ^ (h >> 13))*1274126177; h = h ^ (h >> 16); return (h & 0xffff)/0xffff; }
function vnoise(x, z, seed = 1){ const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz; const u = fx*fx*(3 - 2*fx), v = fz*fz*(3 - 2*fz);
  return lerp(lerp(hash(ix, iz, seed), hash(ix + 1, iz, seed), u), lerp(hash(ix, iz + 1, seed), hash(ix + 1, iz + 1, seed), u), v); }
function fbm(x, z, o = 4, seed = 1){ let a = .5, f = 1, s = 0; for (let i = 0; i < o; i++){ s += a*vnoise(x*f, z*f, seed + i*7); a *= .5; f *= 2.03; } return s; }

// ------------------------------------------------------------ canvas textures
function crackedGround(){
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const R = rng(5), seeds = []; for (let i = 0; i < 70; i++) seeds.push([R()*N, R()*N]);
  const id = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
    let d1 = 1e9, d2 = 1e9, k = 0;
    for (let i = 0; i < seeds.length; i++){ for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]){ const dx = x - seeds[i][0] - ox, dy = y - seeds[i][1] - oy, d = dx*dx + dy*dy; if (d < d1){ d2 = d1; d1 = d; k = i; } else if (d < d2) d2 = d; } }
    const edge = Math.sqrt(d2) - Math.sqrt(d1);
    const tone = .88 + .12*hash(k, 3, 9) + (hash(x >> 1, y >> 1, 4) - .5)*.08;
    const crack = edge < 3.2 ? .42 + .58*(edge/3.2) : 1;
    const v = tone*crack, o = (y*N + x)*4;
    id.data[o] = 255*v; id.data[o + 1] = 244*v; id.data[o + 2] = 226*v; id.data[o + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function cloudTex(){
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); const R = rng(8);
  for (const [dy, col, rad] of [[10, 'rgba(150,175,215,.9)', 1], [0, 'rgba(255,255,255,1)', .94]]){
    g.fillStyle = col; for (let i = 0; i < 16; i++){ const x = 90 + R()*330, y = 150 - Math.sin(i/16*Math.PI)*26 + R()*16 + dy, r = (40 + R()*42)*rad; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.fillRect(70, 150 + dy, 370, 38*rad);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTex(inner = 'rgba(255,248,220,1)', mid = 'rgba(255,214,140,.5)'){
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, inner); r.addColorStop(.18, inner); r.addColorStop(.45, mid); r.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
function signTex(){
  const c = document.createElement('canvas'); c.width = 512; c.height = 768; const g = c.getContext('2d');
  g.fillStyle = '#6b4a2b'; g.fillRect(0, 0, 512, 768); g.strokeStyle = '#3a2614'; g.lineWidth = 14; g.strokeRect(10, 10, 492, 748);
  for (let i = 0; i < 70; i++){ g.strokeStyle = `rgba(40,22,10,${.08 + (i%5)*.03})`; g.lineWidth = 2; g.beginPath(); g.moveTo(0, i*11 + (i%3)*3); g.lineTo(512, i*11 + (i%4)*2); g.stroke(); }
  g.fillStyle = '#f6e7c1'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 78px ${FONT}`; g.fillText('DEATH', 256, 90); g.fillText('VALLEY', 256, 175);
  g.font = `800 40px ${FONT}`; g.fillText('HOTTEST PLACE ON EARTH', 256, 250);
  // thermometer scale
  g.fillStyle = '#f6e7c1'; g.fillRect(222, 300, 68, 400);
  g.fillStyle = '#2b1a0c'; g.font = `900 30px ${FONT}`; g.textAlign = 'left';
  for (let i = 0; i <= 8; i++){ const y = 690 - i*48; g.fillRect(300, y, i%2 ? 22 : 40, 5); if (!(i%2)) g.fillText(String(60 + i*10), 350, y + 3); }
  return new THREE.CanvasTexture(c);
}

// ------------------------------------------------------------ the desert world
function buildDesert(){
  const R = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
  R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.SRGBColorSpace;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .95;
  const scene = new THREE.Scene(); const haze = new THREE.Color('#f7dcae'); scene.fog = new THREE.Fog(haze, 70, 1500);
  const cam = new THREE.PerspectiveCamera(42, W/H, .05, 3000);
  const sunDir = new THREE.Vector3(-.5, .42, -1).normalize();

  // sky dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{sun:{value:sunDir}},
    vertexShader:'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`varying vec3 vP; uniform vec3 sun;
      void main(){ float h = clamp(vP.y, 0., 1.);
        vec3 hor = vec3(.98,.84,.64), mid = vec3(.36,.66,.95), top = vec3(.05,.28,.80);
        vec3 c = mix(hor, mid, smoothstep(0., .22, h)); c = mix(c, top, smoothstep(.18, .8, h));
        float s = max(dot(normalize(vP), normalize(sun)), 0.);
        c += vec3(1.,.86,.55)*pow(s, 18.)*.55 + vec3(1.,.95,.8)*pow(s, 300.)*1.5;
        gl_FragColor = vec4(c, 1.); }`}));
  scene.add(sky);
  const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(), blending:THREE.AdditiveBlending, depthWrite:false, fog:false, transparent:true}));
  sunSprite.position.copy(sunDir).multiplyScalar(1200); sunSprite.scale.setScalar(520); scene.add(sunSprite);

  // clouds
  const cmat = new THREE.SpriteMaterial({map:cloudTex(), fog:false, depthWrite:false, transparent:true});
  const Rr = rng(21), clouds = [];
  for (let i = 0; i < 26; i++){ const s = new THREE.Sprite(cmat); const a = -1.5 + Rr()*2.4, d = 480 + Rr()*420; s.position.set(Math.sin(a)*d, 35 + Rr()*120, -Math.cos(a)*d); s.scale.set(300 + Rr()*260, 140 + Rr()*100, 1); scene.add(s); clouds.push(s); }

  // lights
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0xe0a560, 1.05));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.6); sun.position.copy(sunDir).multiplyScalar(100); scene.add(sun);

  // terrain
  const hgt = (x, z) => { const d = Math.hypot(x, z), fl = sstep(26, 110, d); return fl*(fbm(x*.011, z*.011, 5, 3)*34 - 6 + Math.abs(Math.sin(x*.03 + fbm(x*.02, z*.02)*5))*4) + (1 - fl)*fbm(x*.25, z*.25, 2, 9)*.06; };
  const tg = new THREE.PlaneGeometry(1400, 1400, 220, 220); tg.rotateX(-Math.PI/2);
  const P = tg.attributes.position, col = new Float32Array(P.count*3), cA = new THREE.Color('#f0c27c'), cB = new THREE.Color('#d98d4f'), cC = new THREE.Color('#f7dca0'), tmp = new THREE.Color();
  for (let i = 0; i < P.count; i++){ const x = P.getX(i), z = P.getZ(i), h = hgt(x, z); P.setY(i, h); const n = fbm(x*.03, z*.03, 3, 5);
    tmp.copy(cA).lerp(cB, sstep(.35, .7, n)).lerp(cC, sstep(.55, .9, fbm(x*.07, z*.07, 2, 8))*.6); col[i*3] = tmp.r; col[i*3 + 1] = tmp.g; col[i*3 + 2] = tmp.b; }
  tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.computeVertexNormals();
  const gtex = crackedGround(); gtex.repeat.set(520, 520);
  const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i));
  scene.add(new THREE.Mesh(tg, new THREE.MeshLambertMaterial({vertexColors:true, map:gtex})));

  // layered mountains (banded rock)
  { const NA = 360, NR = 14, pos = [], cols = [], idx = [], Rm = 820, cs = [new THREE.Color('#4a2a22'), new THREE.Color('#8e4328'), new THREE.Color('#b9622f'), new THREE.Color('#d99a57'), new THREE.Color('#e9c58c')];
    for (let r = 0; r <= NR; r++) for (let a = 0; a <= NA; a++){ const ang = a/NA*TAU, k = r/NR; const pk = fbm(Math.cos(ang)*3.2 + 5, Math.sin(ang)*3.2 + 5, 4, 11), H0 = 40 + pk*pk*330;
      const rad = Rm - k*k*210, y = -10 + k*H0 + (k > .9 ? Math.sin(a*1.7)*5 : 0); pos.push(Math.cos(ang)*rad, y, Math.sin(ang)*rad);
      const band = (y + 10)/ (H0 + 10) + hash(Math.floor(y/9), 1, 4)*.18; const ci = clamp(band*4.2, 0, 3.999), c0 = cs[Math.floor(ci)], c1 = cs[Math.floor(ci) + 1]; const m = c0.clone().lerp(c1, ci - Math.floor(ci)); cols.push(m.r, m.g, m.b); }
    for (let r = 0; r < NR; r++) for (let a = 0; a < NA; a++){ const i0 = r*(NA + 1) + a, i1 = i0 + 1, i2 = i0 + NA + 1, i3 = i2 + 1; idx.push(i0, i2, i1, i1, i2, i3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide}))); }

  // props: rocks, cacti, bushes
  const rockM = new THREE.MeshLambertMaterial({color:0xb5693b, flatShading:true}), rockM2 = new THREE.MeshLambertMaterial({color:0xd4985a, flatShading:true});
  const cactM = new THREE.MeshLambertMaterial({color:0x4f8a3b}), Rp = rng(33);
  for (let i = 0; i < 90; i++){ const a = Rp()*TAU, d = 6 + Math.pow(Rp(), 1.5)*190; const x = Math.cos(a)*d, z = Math.sin(a)*d; if (Math.abs(x) < 2.2 && z > -2 && z < 7) continue;
    const g = new THREE.IcosahedronGeometry(.4 + Rp()*1.5, 0); const q = g.attributes.position; for (let k = 0; k < q.count; k++) q.setXYZ(k, q.getX(k)*(1 + (Rp() - .5)*.5), q.getY(k)*(.55 + Rp()*.4), q.getZ(k)*(1 + (Rp() - .5)*.5));
    g.computeVertexNormals(); const m = new THREE.Mesh(g, i%3 ? rockM : rockM2); m.position.set(x, hgt(x, z) + .1, z); m.rotation.y = Rp()*TAU; scene.add(m); }
  const cactus = (x, z, h) => { const grp = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(.26, h, 6, 12), cactM); body.position.y = h/2 + .26; grp.add(body);
    for (const sd of [-1, 1]){ const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.15, h*.35, 5, 10), cactM); arm.position.set(sd*.5, h*(.55 + (sd > 0 ? .05 : -.08)), 0); grp.add(arm); const el = new THREE.Mesh(new THREE.CapsuleGeometry(.15, .5, 5, 10), cactM); el.position.set(sd*.33, h*(.35 + (sd > 0 ? .05 : -.08)), 0); el.rotation.z = Math.PI/2; el.scale.set(1, .8, 1); grp.add(el); }
    grp.position.set(x, hgt(x, z), z); scene.add(grp); };
  [[-4.6, -3.5, 2.2], [6.2, -9, 2.9], [-9, -14, 2.4], [11, 4, 1.8], [-12, 8, 2.6], [3.8, -22, 3.2], [-20, -30, 2.8], [25, -18, 3.1]].forEach(a => cactus(...a));

  // sign + thermometer
  const sign = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.3, .12), new THREE.MeshBasicMaterial({map:signTex()})); b.position.y = 2.8; sign.add(b);
    for (const sx of [-.8, .8]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.16, 2.2, .16), new THREE.MeshLambertMaterial({color:0x4a321c})); p.position.set(sx, 1.1, 0); sign.add(p); }
    const merc = new THREE.Mesh(new THREE.BoxGeometry(.16, 1, .06), new THREE.MeshBasicMaterial({color:0xe5222b})); merc.geometry.translate(0, .5, 0); merc.position.set(-.22 + .0, 1.7, .1); sign.add(merc); sign.userData.merc = merc; // mercury column (scaled in y)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), new THREE.MeshBasicMaterial({color:0xe5222b})); bulb.position.set(-.22, 1.62, .1); sign.add(bulb);
    sign.position.set(2.7, 0, -1.6); sign.rotation.y = -.12; scene.add(sign); }

  // egg set
  const egg = new THREE.Group(); scene.add(egg);
  const shellM = new THREE.MeshLambertMaterial({color:0xf4ead6});
  const eggWhole = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 16), shellM); eggWhole.scale.set(.82, 1.08, .82); egg.add(eggWhole);
  const shellA = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10, 0, TAU, 0, Math.PI*.52), new THREE.MeshLambertMaterial({color:0xf4ead6, side:THREE.DoubleSide})); const shellB = shellA.clone(); egg.add(shellA, shellB);
  const wg = new THREE.CircleGeometry(1, 40); { const q = wg.attributes.position; for (let i = 1; i < q.count; i++){ const a = Math.atan2(q.getY(i), q.getX(i)); const k = 1 + .22*Math.sin(a*3 + 1) + .1*Math.sin(a*5 + 2); q.setXY(i, q.getX(i)*k, q.getY(i)*k); } }
  wg.rotateX(-Math.PI/2);
  const whiteM = new THREE.MeshLambertMaterial({color:0xe9f3ff, transparent:true, opacity:.55}); const white = new THREE.Mesh(wg, whiteM); white.position.y = .004; egg.add(white);
  const yolk = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhongMaterial({color:0xffa800, emissive:0x3d2200, specular:0xffffff, shininess:110})); egg.add(yolk);
  const eg2 = new THREE.RingGeometry(.8, 1, 48, 1); { const q = eg2.attributes.position; for (let i = 0; i < q.count; i++){ const a = Math.atan2(q.getY(i), q.getX(i)); const k = 1 + .22*Math.sin(a*3 + 1) + .1*Math.sin(a*5 + 2); q.setXY(i, q.getX(i)*k, q.getY(i)*k); } } eg2.rotateX(-Math.PI/2);
  const edgeM = new THREE.MeshBasicMaterial({color:0xd8962f, transparent:true, opacity:0, depthWrite:false}); const edge = new THREE.Mesh(eg2, edgeM); edge.position.y = .007; egg.add(edge);
  const bubM = new THREE.MeshLambertMaterial({color:0xffffff}); const bubs = []; const Rb = rng(44);
  for (let i = 0; i < 16; i++){ const b = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), bubM); b.userData = {a:Rb()*TAU, r:Rb()*.8, ph:Rb()*6, sz:.005 + Rb()*.012}; egg.add(b); bubs.push(b); }
  const steamTex = glowTex('rgba(255,255,255,.55)', 'rgba(255,255,255,.18)'); const steam = []; for (let i = 0; i < 14; i++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({map:steamTex, transparent:true, depthWrite:false, opacity:0, fog:false})); s.userData = {ph:i/14, ox:(Rb() - .5)*.5, oz:(Rb() - .5)*.5}; egg.add(s); steam.push(s); }
  egg.visible = false;

  const dustN = 220, dustG = new THREE.BufferGeometry(), dp = new Float32Array(dustN*3), Rd = rng(77); for (let i = 0; i < dustN; i++){ dp[i*3] = (Rd() - .5)*16; dp[i*3 + 1] = Rd()*5; dp[i*3 + 2] = (Rd() - .5)*16; } dustG.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({color:0xfff0c8, size:.035, transparent:true, opacity:.55, depthWrite:false, blending:THREE.AdditiveBlending, fog:false})); scene.add(dust);
  // character billboard
  const CW = 800, CH = 1000, cvs = document.createElement('canvas'); cvs.width = CW; cvs.height = CH; const cx = cvs.getContext('2d');
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const PH = 2.12, PW = PH*CW/CH, MS = 1.5;   // plane height (m); canvas draws Mauricio at scale 1.5
  const pg = new THREE.PlaneGeometry(PW, PH); pg.translate(0, PH/2 - PH*.04, 0);
  const bm = new THREE.MeshBasicMaterial({map:tex, transparent:true, alphaTest:.04, side:THREE.DoubleSide, fog:false}); const bill = new THREE.Mesh(pg, bm); scene.add(bill);
  const sg = new THREE.PlaneGeometry(PW, PH); sg.translate(0, PH/2 - PH*.04, 0);
  const shMat = new THREE.MeshBasicMaterial({map:tex, color:0x000000, transparent:true, opacity:.34, alphaTest:.04, depthWrite:false, side:THREE.DoubleSide, fog:false});
  const shadow = new THREE.Mesh(sg, shMat); shadow.rotation.order = 'YXZ'; scene.add(shadow);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.62, 24), new THREE.MeshBasicMaterial({color:0x5a2f12, transparent:true, opacity:.3, depthWrite:false})); blob.rotation.x = -Math.PI/2; blob.position.y = .012; scene.add(blob);

  return {dust, dustBase:dp.slice(), R, scene, cam, sunDir, sunSprite, clouds, sign, egg, eggParts:{eggWhole, shellA, shellB, white, whiteM, yolk, bubs, steam, edge, edgeM}, bill, shadow, blob, cvs, cx, tex, tmpV:new THREE.Vector3(), hgt, PH, PW, MS, CW, CH};
}

function makeActor(g){
  const cvs = document.createElement('canvas'); cvs.width = g.CW; cvs.height = g.CH; const cx = cvs.getContext('2d');
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const mk = () => { const gg = new THREE.PlaneGeometry(g.PW, g.PH); gg.translate(0, g.PH/2 - g.PH*.04, 0); return gg; };
  const bill = new THREE.Mesh(mk(), new THREE.MeshBasicMaterial({map:tex, transparent:true, alphaTest:.04, side:THREE.DoubleSide, fog:false}));
  const shadow = new THREE.Mesh(mk(), new THREE.MeshBasicMaterial({map:tex, color:0x000000, transparent:true, opacity:.34, alphaTest:.04, depthWrite:false, side:THREE.DoubleSide, fog:false})); shadow.rotation.order = 'YXZ';
  const blob = new THREE.Mesh(new THREE.CircleGeometry(.62, 24), new THREE.MeshBasicMaterial({color:0x5a2f12, transparent:true, opacity:.3, depthWrite:false})); blob.rotation.x = -Math.PI/2;
  g.scene.add(bill, shadow, blob); return {cvs, cx, tex, bill, shadow, blob};
}
function placeActor(g, a, x, z, sc, camPos){
  const y0 = g.hgt(x, z); a.bill.position.set(x, y0, z); a.bill.scale.setScalar(sc); a.bill.rotation.set(0, Math.atan2(camPos.x - x, camPos.z - z), 0);
  a.blob.position.set(x, y0 + .012, z); a.blob.scale.setScalar(sc);
  a.shadow.position.set(x, y0 + .02, z); a.shadow.rotation.set(-Math.PI/2, Math.atan2(g.sunDir.x, g.sunDir.z) + Math.PI, 0); a.shadow.scale.set(sc, sc*1.15, sc);
}

// ------------------------------------------------------------ camera path (Catmull-Rom through keys)
function cr(p0, p1, p2, p3, t){ const t2 = t*t, t3 = t2*t; return .5*((2*p1) + (-p0 + p2)*t + (2*p0 - 5*p1 + 4*p2 - p3)*t2 + (-p0 + 3*p1 - 3*p2 + p3)*t3); }
function camAt(keys, lt){
  let i = 0; while (i < keys.length - 2 && lt >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1] || a, k = b[0] > a[0] ? clamp((lt - a[0])/(b[0] - a[0])) : 0;
  const p0 = keys[Math.max(0, i - 1)], p3 = keys[Math.min(keys.length - 1, i + 2)];
  const out = {pos:[0, 0, 0], look:[0, 0, 0], fov:0};
  for (let j = 0; j < 3; j++){ out.pos[j] = cr(p0[1][j], a[1][j], b[1][j], p3[1][j], k); out.look[j] = cr(p0[2][j], a[2][j], b[2][j], p3[2][j], k); }
  out.fov = cr(p0[3], a[3], b[3], p3[3], k); return out;
}

// ------------------------------------------------------------ the template
let WORLDS = {};
const BUILD = {desert:buildDesert};
function world(name){ return WORLDS[name] || (WORLDS[name] = BUILD[name]()); }
const ARMS_ = () => MAU.ARMS;
function armGeom(a, side){ const A = typeof a === 'string' ? (ARMS_()[a] || ARMS_().down) : a; const sw = 64, shY = -350; const sx = side*(sw - 12), sy = shY + 18; const ex = sx + side*Math.sin(A[0])*92, ey = sy + Math.cos(A[0])*92; const aa = A[0] + A[1]; return {hx:ex + side*Math.sin(aa)*86, hy:ey + Math.cos(aa)*86}; }

function drawEggProp(c, x, y, r = 1, rot = 0){ c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r); c.fillStyle = '#FFF6E4'; c.strokeStyle = '#17120F'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 30, 40, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-10, -14, 6, 11, .4, 0, TAU); c.fill(); c.restore(); }
function drawPlate(c, x, y, t){ c.save(); c.translate(x, y); c.fillStyle = '#FFFFFF'; c.strokeStyle = '#17120F'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 118, 30, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#EDEDED'; c.beginPath(); c.ellipse(0, 3, 82, 17, 0, 0, TAU); c.fill();
  c.fillStyle = '#FFFDF4'; c.lineWidth = 6; c.beginPath(); c.moveTo(-58, -6); c.bezierCurveTo(-70, -34, -20, -42, 6, -34); c.bezierCurveTo(52, -42, 78, -22, 62, -4); c.bezierCurveTo(48, 12, -40, 14, -58, -6); c.fill(); c.stroke();
  c.fillStyle = '#FFAE00'; c.beginPath(); c.arc(4, -20, 19, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-3, -26, 5, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; for (let i = 0; i < 3; i++){ const k = (t*.7 + i/3)%1; c.beginPath(); c.moveTo(-20 + i*26, -50 - k*60); c.quadraticCurveTo(-8 + i*26, -70 - k*60, -20 + i*26, -90 - k*60); c.globalAlpha = 1 - k; c.stroke(); } c.globalAlpha = 1; c.restore(); }
function drawFork(c, hx, hy){ c.save(); c.translate(hx, hy); c.rotate(.5); c.strokeStyle = '#17120F'; c.lineCap = 'round'; c.lineWidth = 16; c.beginPath(); c.moveTo(0, 40); c.lineTo(0, -80); c.stroke(); c.strokeStyle = '#C9CED6'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 40); c.lineTo(0, -80); c.stroke();
  c.strokeStyle = '#17120F'; c.lineWidth = 14; for (const dx of [-14, 0, 14]){ c.beginPath(); c.moveTo(dx, -80); c.lineTo(dx, -128); c.stroke(); } c.strokeStyle = '#C9CED6'; c.lineWidth = 6; for (const dx of [-14, 0, 14]){ c.beginPath(); c.moveTo(dx, -80); c.lineTo(dx, -126); c.stroke(); } c.beginPath(); c.moveTo(-14, -82); c.lineTo(14, -82); c.stroke(); c.restore(); }

const shim = document.createElement('canvas'); shim.width = W; shim.height = H;
const dofC = document.createElement('canvas'); dofC.width = W; dofC.height = H;
const half = document.createElement('canvas'); half.width = W/4; half.height = H/4;

function mauState(s, lt, X){
  const m = s.mau || {}; const beats = (m.beats || [[0, 'neutral', 'down', 'down']]);
  const b = beatAt(beats, lt, .14); const cur = b.cur, bump = 1 - clamp(b.since/.14);
  return {expr:cur[1] || 'neutral', armL:cur[2] || 'down', armR:cur[3] || 'down', talk:X.talk(lt), blink:X.blink(lt), bump};
}

TPL.world = {dur:2.5, draw(c, lt, s, X){
  const g = world(s.scene || 'desert'), {R, scene, cam, bill, shadow, blob, cx, tex} = g, t = X.t;
  // ---- camera: path keys + handheld drift
  const cp = camAt(s.cam || [[0, [0, 1.2, 5], [0, 1, 0], 42], [1, [0, 1.2, 5], [0, 1, 0], 42]], lt);
  const sway = s.sway ?? 1;
  cam.position.set(cp.pos[0] + Math.sin(t*1.3)*.035*sway, cp.pos[1] + Math.sin(t*1.9 + 1)*.03*sway, cp.pos[2] + Math.sin(t*.9 + 2)*.03*sway);
  cam.up.set(0, 1, 0); cam.lookAt(cp.look[0], cp.look[1], cp.look[2]); cam.rotateZ((s.roll || 0) + Math.sin(t*.8)*.012*sway); cam.fov = cp.fov; cam.updateProjectionMatrix();
  // ---- character
  const m = s.mau || {}, st = mauState(s, lt, X), mk_ = m.to ? easeOut(clamp(lt/(m.toDur ?? s.dur))) : 0, mx = lerp(m.x ?? 0, m.to ? m.to[0] : (m.x ?? 0), mk_), mz = lerp(m.z ?? 0, m.to ? m.to[1] : (m.z ?? 0), mk_), ms = m.s ?? 1, moving = m.to && mk_ < .97;
  bill.visible = shadow.visible = blob.visible = m.hide !== true;
  const y0 = g.hgt(mx, mz);
  bill.position.set(mx, y0, mz); bill.scale.setScalar(ms); bill.rotation.set(0, Math.atan2(cam.position.x - mx, cam.position.z - mz), 0);
  blob.position.set(mx, y0 + .012, mz); blob.scale.setScalar(ms);
  // flattened sun shadow lying on the ground, pointing away from the sun
  shadow.position.set(mx, y0 + .02, mz); shadow.scale.set(ms, ms*1.0, ms); shadow.rotation.set(-Math.PI/2 + .02, 0, 0); shadow.rotation.order = 'YXZ'; shadow.rotation.y = Math.atan2(g.sunDir.x, g.sunDir.z) + Math.PI; shadow.rotation.x = -Math.PI/2; shadow.scale.set(ms, ms*1.15, ms);
  cx.clearRect(0, 0, g.CW, g.CH);
  const walk = moving ? t*11 : (m.walk ? t*m.walk : 0), bob = moving ? Math.abs(Math.sin(t*11))*14 : Math.sin(t*3.1)*3 + st.talk*5;
  const mp = {t, expr:st.expr, armL:st.armL, armR:st.armR, talk:st.talk, blink:st.blink, noShadow:true, walk:walk, hop:false, tilt:Math.sin(t*2.1)*.035 + (m.tilt || 0), headY:-st.bump*10 - bob*.6, look:m.look, shake:m.shake || 0, lean:m.lean || 0};
  MAU.mauFull(cx, g.CW/2, g.CH*.96, g.MS, mp);
  // things held / near him, drawn in rig space
  { cx.save(); cx.translate(g.CW/2, g.CH*.96); cx.scale(g.MS, g.MS);
    const eg = s.egg; if (eg && eg.hold && (eg.at == null || lt < eg.at)){ const h = armGeom(st.armR, 1); drawEggProp(cx, h.hx + 6, h.hy - 26, 1.0, .25); }
    if (m.prop === 'plate'){ const h = armGeom(st.armL, -1); drawPlate(cx, h.hx - 4, h.hy + 6, t); const f = armGeom(st.armR, 1); drawFork(cx, f.hx, f.hy - 10); }
    cx.restore(); }
  tex.needsUpdate = true;
  // ---- extra characters (second characters that react)
  g.actors = g.actors || []; const ex_ = s.extras || [];
  g.actors.forEach((a, i) => { const on = !!ex_[i]; a.bill.visible = a.shadow.visible = a.blob.visible = on; });
  ex_.forEach((e, i) => {
    const a = g.actors[i] || (g.actors[i] = makeActor(g)); const kk = e.to ? easeOut(clamp(lt/(e.toDur ?? s.dur))) : 0;
    const exx = lerp(e.x, e.to ? e.to[0] : e.x, kk), ezz = lerp(e.z, e.to ? e.to[1] : e.z, kk);
    placeActor(g, a, exx, ezz, e.s ?? 1, cam.position);
    const b2 = beatAt(e.beats || [[0, 'neutral', 'down', 'down']], lt, .14), cur2 = b2.cur;
    a.cx.clearRect(0, 0, g.CW, g.CH);
    CAST.toon(a.cx, e.who, g.CW/2, g.CH*.96 - Math.sin(t*2.7 + i)*3, g.MS*(e.k ?? 1), {expr:cur2[1] || 'neutral', armL:cur2[2] || 'down', armR:cur2[3] || 'down', talk:0, blink:X.blink(lt + i), flip:e.flip, tilt:Math.sin(t*1.7 + i)*.04 + (e.tilt || 0), sweat:e.sweat});
    a.tex.needsUpdate = true;
  });
  // ---- dust motes drift around the lens
  { const dp = g.dust.geometry.attributes.position, b0 = g.dustBase; for (let i = 0; i < dp.count; i++){ dp.array[i*3] = ((b0[i*3] + t*.12*(1 + (i%5)*.2) + 8)%16) - 8 + cam.position.x; dp.array[i*3 + 1] = (b0[i*3 + 1] + Math.sin(t*.7 + i)*.15 + t*.05*(i%3))%5; dp.array[i*3 + 2] = b0[i*3 + 2] + cam.position.z; } dp.needsUpdate = true; g.dust.material.opacity = .5*(s.dust ?? 1); }
  // ---- sign / thermometer
  g.sign.visible = s.thermo !== false; if (g.sign.userData.merc) g.sign.userData.merc.scale.y = lerp(.5, 2.35, clamp((s.merc ?? 1)));
  // ---- egg
  const E = g.eggParts, eg = s.egg; g.egg.visible = !!eg && !(eg.hold && (eg.at == null || lt < eg.at));
  if (g.egg.visible){
    const ex = eg.x ?? .35, ez = eg.z ?? .75, ey = g.hgt(ex, ez), sc = .13; const tt = lt - (eg.at ?? 0), land = eg.fall ?? .5;
    g.egg.position.set(ex, ey, ez); g.egg.scale.setScalar(1);
    const h0 = armGeom(m.armR || 'fwd', 1); const handY = 1.0, fallH = Math.max(.02, handY*(1 - Math.pow(clamp(tt/land), 2)));
    const falling = tt < land;
    E.eggWhole.visible = falling; E.eggWhole.scale.set(sc*.82*.5*2, sc*1.08*.5*2, sc*.82*.5*2); E.eggWhole.position.set(0, falling ? fallH : 0, 0); E.eggWhole.rotation.set(tt*7, 0, tt*4);
    const sp = falling ? 0 : tt - land; const spread = easeOut(clamp(sp/.7)); const fry = clamp((sp - (eg.fryAfter ?? .8))/(eg.fryDur ?? 2.2));
    E.white.visible = !falling; E.white.scale.set(.05 + .5*spread, 1, .05 + .5*spread);
    E.whiteM.color.setRGB(lerp(.91, 1, fry), lerp(.95, .99, fry), lerp(1, .95, fry)); E.whiteM.opacity = lerp(.55, 1, sstep(0, .6, fry)); E.white.position.y = .005 + .002*fry;
    E.edge.visible = !falling; E.edge.scale.set(.05 + .5*spread, 1, .05 + .5*spread); E.edgeM.opacity = sstep(.25, 1, fry)*.95; E.yolk.visible = !falling; E.yolk.position.set(0, .018 + .006*Math.sin(t*14)*fry, 0); E.yolk.scale.set(.05*spread, .03*spread*(1 + .1*Math.sin(t*10)*fry), .05*spread);
    for (const [i, sh] of [E.shellA, E.shellB].entries()){ sh.visible = !falling; const k = easeOut(clamp(sp/.45)); sh.scale.setScalar(.2); sh.position.set((i ? .24 : -.26)*k*1.6, .02 + Math.sin(k*Math.PI)*.18, (i ? -.06 : .08)); sh.rotation.set(i ? 2.4 : -2.2, 0, (i ? 1 : -1)*(.5 + k*.6)); }
    E.bubs.forEach(b => { const u = b.userData; const on = fry > .08 && fry < .98; b.visible = !falling && on; const cyc = (t*2.2 + u.ph)%1; const r = u.r*.42*spread; b.position.set(Math.cos(u.a)*r, .012 + .02*Math.sin(cyc*Math.PI), Math.sin(u.a)*r); b.scale.setScalar(u.sz*(.4 + .8*Math.sin(cyc*Math.PI))); });
    E.steam.forEach(sp_ => { const u = sp_.userData; const k = (t*.5 + u.ph)%1; const on = (fry > .12 ? 1 : 0)*Math.min(1, fry*3); sp_.position.set(u.ox*(1 + k), .06 + k*.9, u.oz*(1 + k)); sp_.scale.setScalar(.14 + k*.5); sp_.material.opacity = on*(1 - k)*.5*Math.min(1, k*6); });
  }
  // ---- clouds drift
  g.clouds.forEach((cl, i) => { cl.position.x += 0; });
  R.render(scene, cam);
  // ---- composite: heat shimmer on the horizon band, bloom, sun flare, grade
  const sc2 = shim.getContext('2d'); sc2.clearRect(0, 0, W, H); sc2.drawImage(R.domElement, 0, 0);
  c.save(); c.drawImage(shim, 0, 0);
  const hz = s.shimmer ?? 1;
  if (hz){ const hy = cp.look[1] < 1.6 ? H*(.5 + (cp.pos[1] - cp.look[1])*0 ) : H*.5; const band = 380; const y0s = Math.round(clamp(hy - band*.5 + (cam.rotation.x)*-500, 0, H - band));
    for (let y = y0s; y < y0s + band; y += 6){ const k = Math.sin((y - y0s)/band*Math.PI); const off = Math.sin(y*.045 + t*5.5)*5*k*hz; c.drawImage(shim, 0, y, W, 6, off, y, W, 6); } }
  { const h2 = half.getContext('2d'); h2.clearRect(0, 0, half.width, half.height); h2.filter = 'blur(7px)'; h2.drawImage(shim, 0, 0, half.width, half.height); h2.filter = 'none';
    c.globalCompositeOperation = 'screen'; c.globalAlpha = .32*(s.bloom ?? 1); c.drawImage(half, 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  if (s.dof){ const d = s.dof, dc = dofC.getContext('2d'); dc.clearRect(0, 0, W, H); dc.globalCompositeOperation = 'source-over'; dc.filter = `blur(${d.blur ?? 14}px)`; dc.drawImage(shim, 0, 0); dc.filter = 'none';
    dc.globalCompositeOperation = 'destination-in'; const f = d.focus ?? .62, bw = d.band ?? .14, gr = dc.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(clamp(f - bw*1.6), 'rgba(0,0,0,1)'); gr.addColorStop(clamp(f - bw*.4), 'rgba(0,0,0,0)'); gr.addColorStop(clamp(f + bw*.4), 'rgba(0,0,0,0)'); gr.addColorStop(clamp(f + bw*1.6), 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); dc.fillStyle = gr; dc.fillRect(0, 0, W, H); dc.globalCompositeOperation = 'source-over'; c.drawImage(dofC, 0, 0); }
  // sun flare when the sun is in front of the lens
  { const v = g.tmpV.copy(g.sunDir).multiplyScalar(1000).add(cam.position).project(cam); const dir = g.tmpV.set(0, 0, -1).applyQuaternion(cam.quaternion);
    if (dir.dot(g.sunDir) > .2){ const sx = (v.x*.5 + .5)*W, sy = (-v.y*.5 + .5)*H; const dd = Math.hypot(sx - W/2, sy - H/2); const a = clamp(1.2 - dd/2000)*(s.flare ?? 1);
      const gr = c.createRadialGradient(sx, sy, 0, sx, sy, 900); gr.addColorStop(0, `rgba(255,244,214,${.85*a})`); gr.addColorStop(.12, `rgba(255,214,140,${.45*a})`); gr.addColorStop(1, 'rgba(255,190,100,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.globalAlpha = .18*a; c.fillStyle = '#fff3cf'; c.fillRect(0, sy - 5, W, 10); c.globalAlpha = 1;
      for (let r = 0; r < (s.dof ? 0 : 7); r++){ const ang = Math.PI*.5 + (r - 3)*.17 + Math.sin(t*.4 + r)*.03, L = 2600; c.save(); c.translate(sx, sy); c.rotate(ang - Math.PI/2); const rg = c.createLinearGradient(0, 0, 0, L); rg.addColorStop(0, `rgba(255,236,190,${.16*a})`); rg.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = rg; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(150 + r*14, L); c.lineTo(-150 - r*14, L); c.closePath(); c.fill(); c.restore(); } c.globalCompositeOperation = 'source-over'; } }
  // warm grade + contrast
  c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,170,70,.30)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  c.restore();
  if (s.tint){ c.fillStyle = s.tint; c.fillRect(0, 0, W, H); }
}};

// ------------------------------------------------------------ Ricks-style captions: 1-2 words at a time, original case
function buildRicksCaps(list){
  // list: [[start, end, 'text'], ...]  → chunks of 1-3 words, time split by word length. A line starting with '!' is ONE big centred word (e.g. '!HUGE').
  const out = [];
  for (const [s, e, line0] of list){
    if (/^\s*!/.test(line0)){ const tx = line0.replace(/^\s*!/, '').trim(); out.push({text:tx, ws:[tx], words:[{s, e}], s, e, big:true}); continue; }
    const line = line0, words = line.trim().split(/\s+/); const wl = words.map(w => w.replace(/[^\w]/g, '').length + 1.5); const tot = wl.reduce((a, b) => a + b, 0); let acc = s; const timed = words.map((w, i) => { const d = (e - s)*wl[i]/tot, o = {w, s:acc, e:acc + d}; acc += d; return o; });
    let cur = []; const flush = () => { if (cur.length){ out.push({text:cur.map(k => k.w).join(' '), ws:cur.map(k => k.w), words:cur.map(k => ({s:k.s, e:k.e})), s:cur[0].s, e:cur[cur.length - 1].e}); cur = []; } };
    for (const k of timed){ cur.push(k); const strong = /[.!?,…]$/.test(k.w); const chars = cur.map(q => q.w).join(' ').length; if (strong || cur.length >= 3 || chars >= 13) flush(); }
    flush();
  }
  out.sort((a, b) => a.s - b.s);
  out.forEach((ch, i) => { const n = out[i + 1]; ch.vis = n ? Math.min(n.s, ch.e + .35) : ch.e + .5; if (ch.big) ch.vis = Math.min(ch.vis, ch.e + .15); });
  return out;
}
function drawCaptionsRicks(c, t, chunks, o = {}){
  const ch = chunks.find(k => t >= k.s - .02 && t < k.vis); if (!ch) return;
  const red = (o.red || []).map(w => w.toLowerCase()), size = ch.big ? (o.bigSize || 300) : (o.size || 84), y = ch.big ? (o.bigY || H*.45) : (o.y || 1225); const k = pop(t, ch.s - .02, ch.big ? .16 : .1);
  const isRed = w => ch.big || red.includes(w.toLowerCase().replace(/[^a-z0-9']/g, ''));
  c.save(); c.font = `900 ${size}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const sp = c.measureText(' ').width, ws = ch.ws || [ch.text], wd = ws.map(w => c.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + sp*(ws.length - 1);
  c.translate(W/2, y); const z = lerp(ch.big ? .5 : .86, 1, k); c.scale(z, z); if (ch.big) c.rotate(-.05);
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 6; let x = -tot/2;
  ws.forEach((w, i) => { c.lineWidth = size*.2; c.strokeStyle = '#000'; c.strokeText(w, x, 0); x += wd[i] + sp; });
  c.shadowColor = 'transparent'; x = -tot/2;
  ws.forEach((w, i) => { c.fillStyle = isRed(w) ? '#FF2A2A' : '#FFFFFF'; c.fillText(w, x, 0); x += wd[i] + sp; });
  c.restore();
}
window.RICKS = {buildRicksCaps, drawCaptionsRicks};
window.WK = {camAt, mauState, hash, fbm, sstep, glowTex, cloudTex};
})();
