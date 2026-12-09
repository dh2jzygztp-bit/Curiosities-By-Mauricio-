'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — "life" template (TPL.life): Warren Buffett's life in the 3D "Rick" style.
//  Flat 2D billboards (Buffett at any age, from buffett.js) inside real 3D worlds, camera always moving.
//  Same shot language as pond.js: cam keys, things, punch, shake, dof, bloom, grade, tint, big, flash, sfx.
//
//  Scenes (s.scene):
//   street  — Omaha street: road, sidewalk, lawns, a row of houses, THE house (x 0) and a mansion (x −34).  s.time: 'day'|'dawn'|'sepia'|'sunset'
//   office  — 1940s stock room with an animated ticker board (s.room:'ticker') or a boardroom with a city window (s.room:'board')
//   mill    — the Berkshire Hathaway textile mill at dusk (brick, chimneys, smoke, sign)
//   vault   — a money vault: round door, piles of gold coins, falling bills
//   diner   — breakfast counter, stools, menu board with the price (s.price)
//   hill    — snowy slope with pines and a rolling money snowball (s.ball:{at,dur,r0,r1})
//   globe   — space, the Earth, a round platform for Buffett
//   gallery — museum hall with framed portraits of Buffett at different ages and a plaque
//   stage   — dark studio stage, spotlight, big screen (s.screen:{lines:[...]}) and 3D bars (s.bars:{at,dur})
//
//  Things (s.things):
//   {t:'buf', x, z, s, age, ageTo, ageAt, ageDur, beats:[[t, expr, armL, armR]], hold:'cert'|'paper'|'burger'|'key'|'cal'|'coin',
//    bike, cane, walk, to:[x,z], at, toDur, sil:'#0b0b12', op, opTo, opAt, opDur, fit:false, hi:true, flip}
//   props: coin, bill, heart, cert, paper, burger, key, cal, sign (text, col, fg), spark — with x, z, y, base, baseTo, s, to, at, toDur, arc, spin, at0, until
// =====================================================================
(function(){
const {W, H, clamp, lerp, ease, easeOut, beatAt, rng, FONT} = FX;
const {camAt, fbm, sstep, glowTex, cloudTex} = WK;
const TAU = Math.PI*2, OL = '#111111';

// ------------------------------------------------------------ helpers
function ctex(w, h, draw, rep){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.userData = {cv, g}; return t; }
const lam = (col, map, o = {}) => new THREE.MeshLambertMaterial(Object.assign({color:col, map:map || null}, o));
const basic = (col, map, o = {}) => new THREE.MeshBasicMaterial(Object.assign({color:col, map:map || null}, o));
function add(par, geo, mat, x = 0, y = 0, z = 0, ry = 0){ const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; }
const box = (par, w, h, d, mat, x, y, z, ry) => add(par, new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);
const cyl = (par, rt, rb, h, mat, x, y, z, seg = 18) => add(par, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
const plane = (par, w, h, mat, x, y, z, ry = 0) => add(par, new THREE.PlaneGeometry(w, h), mat, x, y, z, ry);
function floor(par, w, d, mat, y = 0){ const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI/2; m.position.y = y; par.add(m); return m; }
function roof(w, h, d){ const s = new THREE.Shape(); s.moveTo(-w/2, 0); s.lineTo(0, h); s.lineTo(w/2, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth:d, bevelEnabled:false}); g.translate(0, 0, -d/2); return g; }
function noiseFill(g, w, h, base, n, cols, rmin, rmax, seed){ g.fillStyle = base; g.fillRect(0, 0, w, h); const R = rng(seed); for (let i = 0; i < n; i++){ g.fillStyle = cols[Math.floor(R()*cols.length)]; g.beginPath(); g.ellipse(R()*w, R()*h, rmin + R()*(rmax - rmin), rmin + R()*(rmax - rmin)*.6, R()*3, 0, TAU); g.fill(); } }

// ------------------------------------------------------------ textures
const TX = {};
function textures(){
  if (TX.ok) return TX; TX.ok = true;
  TX.grass = ctex(512, 512, (g, w, h) => { g.fillStyle = '#7bb83f'; g.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 2600; i++){ const x = R()*w, y = R()*h, l = 6 + R()*14; g.strokeStyle = `hsl(${88 + R()*28},${48 + R()*22}%,${34 + R()*26}%)`; g.lineWidth = 1.6 + R()*1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5)*6, y - l); g.stroke(); } }, [60, 60]);
  TX.road = ctex(512, 512, (g, w, h) => { noiseFill(g, w, h, '#55565c', 1400, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.08)'], 1, 4, 8); g.fillStyle = '#f2d24a'; for (let x = 0; x < w; x += 128) g.fillRect(x + 20, h/2 - 8, 80, 16); }, [24, 1]);
  TX.walk = ctex(512, 256, (g, w, h) => { g.fillStyle = '#cfcac0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,70,60,.45)'; g.lineWidth = 4; for (let x = 0; x <= w; x += 128){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } noiseFill(g, 0, 0, 'rgba(0,0,0,0)', 0, [], 1, 1, 1); }, [60, 1]);
  TX.wood = ctex(512, 512, (g, w, h) => { const R = rng(4); for (let i = 0; i < 8; i++){ g.fillStyle = `hsl(28,${45 + R()*10}%,${40 + R()*10}%)`; g.fillRect(0, i*64, w, 64); g.strokeStyle = 'rgba(40,20,8,.55)'; g.lineWidth = 3; g.strokeRect(0, i*64, w, 64); for (let k = 0; k < 12; k++){ g.strokeStyle = `rgba(60,30,10,${.1 + R()*.12})`; g.lineWidth = 1.5; const y = i*64 + R()*64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y + (R() - .5)*8, 350, y + (R() - .5)*8, w, y); g.stroke(); } } }, [6, 6]);
  TX.brick = ctex(512, 512, (g, w, h) => { g.fillStyle = '#8f8070'; g.fillRect(0, 0, w, h); const R = rng(9); for (let r = 0; r < 16; r++) for (let q = -1; q < 9; q++){ g.fillStyle = `hsl(${8 + R()*10},${45 + R()*15}%,${32 + R()*12}%)`; g.fillRect(q*64 + (r%2)*32 + 3, r*32 + 3, 58, 26); } }, [6, 3]);
  TX.siding = cols => ctex(256, 256, (g, w, h) => { g.fillStyle = cols[0]; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 22){ g.fillStyle = cols[1]; g.fillRect(0, y + 17, w, 5); } }, [3, 2]);
  TX.stucco = ctex(256, 256, (g, w, h) => noiseFill(g, w, h, '#e6d3ae', 900, ['rgba(255,255,255,.18)', 'rgba(120,90,50,.10)'], 1, 4, 21), [3, 3]);
  TX.green = ctex(256, 512, (g, w, h) => { g.fillStyle = '#2f5a45'; g.fillRect(0, 0, w, h); g.fillStyle = '#244a38'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 8, h); g.fillStyle = '#3d6e56'; g.fillRect(0, h*.62, w, 14); g.fillStyle = '#6b4a2b'; g.fillRect(0, h*.7, w, h*.3); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 4; for (let x = 0; x < w; x += 64) g.strokeRect(x + 8, h*.74, 48, h*.22); }, [6, 1]);
  TX.checker = ctex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++){ g.fillStyle = (x + y)%2 ? '#f4f1e8' : '#1e1e22'; g.fillRect(x*64, y*64, 64, 64); } }, [8, 8]);
  TX.snow = ctex(512, 512, (g, w, h) => noiseFill(g, w, h, '#f4f8fc', 2400, ['rgba(150,180,215,.12)', 'rgba(255,255,255,.6)', 'rgba(180,200,230,.15)'], 1, 7, 404), [40, 40]);
  TX.curtain = ctex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 16; i++) gr.addColorStop(i/16, i%2 ? '#7a0f1c' : '#b3202f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [3, 1]);
  TX.damask = ctex(256, 256, (g, w, h) => { g.fillStyle = '#6b1d24'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,200,150,.09)'; for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64){ g.beginPath(); g.ellipse(x + 32, y + 32, 14, 24, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); } }, [8, 3]);
  TX.dirt = ctex(512, 512, (g, w, h) => noiseFill(g, w, h, '#7d6a4c', 1800, ['rgba(60,45,30,.25)', 'rgba(160,140,100,.2)', 'rgba(90,120,60,.25)'], 2, 10, 77), [30, 30]);
  return TX;
}

// a billboard sign texture (text on a board)
function signTex(lines, o = {}){ return ctex(1024, 512, (g, w, h) => { g.fillStyle = o.bg || '#1d2a6b'; g.fillRect(0, 0, w, h); g.strokeStyle = o.fg || '#ffd23c'; g.lineWidth = 18; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = o.fg || '#ffd23c'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length; lines.forEach((l, i) => { let sz = o.size || (n > 1 ? 150 : 210); g.font = `900 ${sz}px ${o.font || FONT}`; while (g.measureText(l).width > w - 90 && sz > 40){ sz -= 6; g.font = `900 ${sz}px ${o.font || FONT}`; } g.fillText(l, w/2, h/2 + (i - (n - 1)/2)*sz*1.05); }); }); }

// sky dome with three colours and a sun
function sky(par, cols){ const mat = new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{top:{value:new THREE.Color(cols[0])}, mid:{value:new THREE.Color(cols[1])}, hor:{value:new THREE.Color(cols[2])}, sun:{value:new THREE.Vector3(-.4, .25, -1).normalize()}, sunC:{value:new THREE.Color(cols[3] || '#fff0c8')}},
    vertexShader:'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`varying vec3 vP; uniform vec3 top, mid, hor, sun, sunC; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, mid, smoothstep(0., .22, h)); c = mix(c, top, smoothstep(.18, .8, h)); float s = max(dot(normalize(vP), normalize(sun)), 0.); c += sunC*pow(s, 14.)*.45 + sunC*pow(s, 300.)*1.4; gl_FragColor = vec4(c, 1.); }`});
  const m = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 20), mat); par.add(m); return m; }
function clouds(par, n, seed, tint = 0xffffff, hmin = 60){ const mat = new THREE.SpriteMaterial({map:cloudTex(), fog:false, depthWrite:false, transparent:true, color:tint}), R = rng(seed), out = [];
  for (let i = 0; i < n; i++){ const s = new THREE.Sprite(mat); const a = -1.6 + R()*3.2, d = 500 + R()*400; s.position.set(Math.sin(a)*d, hmin + R()*140, -Math.cos(a)*d); s.scale.set(300 + R()*280, 140 + R()*100, 1); par.add(s); out.push(s); } return out; }
function tree(par, x, z, s = 1, col = 0x5f9e3a, R = Math.random){ const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g);
  cyl(g, .16, .24, 2.2, lam(0x6b4a2b), 0, 1.1, 0, 8);
  const fm = lam(col); for (let i = 0; i < 4; i++){ const m = add(g, new THREE.IcosahedronGeometry(1 + R()*.5, 1), fm, (R() - .5)*1.4, 2.6 + R()*1.2, (R() - .5)*1.2); m.scale.y = .85; } return g; }
function pine(par, x, z, s = 1, snowy = false){ const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); cyl(g, .12, .18, 1, lam(0x5a3d24), 0, .5, 0, 6);
  for (let i = 0; i < 3; i++){ add(g, new THREE.ConeGeometry(1.3 - i*.32, 1.5, 9), lam(snowy ? [0x3f6b55, 0x4b7a62, 0x5b8a72][i] : 0x2f6b3a), 0, 1.3 + i*.8, 0); if (snowy) add(g, new THREE.ConeGeometry(.9 - i*.25, .6, 9), lam(0xf4f8fc), 0, 1.75 + i*.8, 0); } return g; }

// ------------------------------------------------------------ the worlds
function buildAll(){
  const R = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
  R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.3;
  const cam = new THREE.PerspectiveCamera(42, W/H, .04, 3500);
  const G = {R, cam, scenes:{}, pools:{}, boards:[]}; const T = textures();
  const board = (sc, w, h, cw, ch, draw, x, y, z, ry = 0, emis = true) => { const tx = ctex(cw, ch, () => {}); const m = plane(sc, w, h, emis ? basic(0xffffff, tx) : lam(0xffffff, tx), x, y, z, ry); const b = {tx, draw, sc}; G.boards.push(b); return m; };

  // ================= STREET (Omaha)
  { const sc = new THREE.Scene(); sc.fog = new THREE.Fog(new THREE.Color('#dfe8ee'), 60, 420); G.scenes.street = sc;
    G.stSky = sky(sc, ['#2f6fd6', '#7fb7ef', '#fbe3c0']); G.stClouds = clouds(sc, 22, 5);
    G.stHemi = new THREE.HemisphereLight(0xe6f2ff, 0xb5cf80, 1.6); sc.add(G.stHemi); G.stSun = new THREE.DirectionalLight(0xfff0d0, 2.6); G.stSun.position.set(-40, 30, 60); sc.add(G.stSun);
    const sunS = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(), blending:THREE.AdditiveBlending, depthWrite:false, fog:false, transparent:true})); sunS.position.set(-480, 300, -1000); sunS.scale.setScalar(520); sc.add(sunS); G.stSunS = sunS;
    floor(sc, 900, 900, lam(0xffffff, T.grass), -.01);
    const rd = floor(sc, 200, 6, lam(0xffffff, T.road), .005); rd.position.z = 4.2;
    const wk = floor(sc, 200, 1.6, lam(0xffffff, T.walk), .02); wk.position.z = .3;
    box(sc, 200, .14, .18, lam(0xbfb8aa), 0, .07, 1.15);
    const R0 = rng(31), houseCols = [['#e8d6b0', '#cdb68a', 0x8a3b2a], ['#cfe0ea', '#a9c1cf', 0x3f4a5a], ['#f2e6c4', '#d8c79c', 0x6b3a2a], ['#e6c9c0', '#c9a69c', 0x4a3a33], ['#d9e6cf', '#b5c9a6', 0x7a2f2a]];
    G.windows = []; const winMat = basic(0xbfe3f5), winLit = new THREE.MeshBasicMaterial({color:0xffd27a}); G.winMat = winMat; G.winLit = winLit;
    const mkHouse = (x, z, w, h, d, cols, two, special) => { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g);
      const wall = special ? lam(0xffffff, T.stucco) : lam(0xffffff, T.siding(cols)); box(g, w, h, d, wall, 0, h/2, 0);
      const rf = add(g, roof(w + .8, h*.45, d + .6), lam(cols[2] ?? 0x6b3a2a), 0, h, 0); rf.rotation.y = 0;
      const dm = lam(0x7a2f2a); box(g, .9, 1.9, .08, dm, 0, .95, d/2 + .02);
      box(g, 2.6, .18, 1.6, lam(0xbfa98a), 0, .09, d/2 + .8); box(g, 2.6, .12, 1.6, lam(0x8a5a3a), 0, 2.3, d/2 + .8); for (const sx of [-1.2, 1.2]) cyl(g, .07, .07, 2.2, lam(0xf2efe6), sx, 1.15, d/2 + 1.5, 8);
      const rows = two ? [1.5, h - 1.1] : [1.5]; for (const wy of rows) for (const wx of [-w*.3, w*.3]){ const m = plane(g, .95, .95, winMat, wx, wy, d/2 + .03); G.windows.push(m); box(g, 1.15, .1, .1, lam(0xf6f2ea), wx, wy - .55, d/2 + .06); }
      if (two) for (const wx of [0]){ const m = plane(g, .8, .8, winMat, wx, h - 1.1, d/2 + .03); G.windows.push(m); }
      return g; };
    // THE house (x 0): tan stucco, two storeys, the one he bought in 1958 and kept
    G.house = mkHouse(0, -8.5, 7.2, 5.6, 6, ['#e6d3ae', '#d0bb90', 0x5a3a2a], true, true);
    for (const x of [-26, -17, -9.5, 9.5, 17, 26]){ const c = houseCols[Math.floor(R0()*houseCols.length)]; mkHouse(x, -8 - R0()*1.2, 5.6 + R0()*1.2, 3.4 + R0()*1.6, 5.2, c, R0() < .4); }
    for (let x = -60; x <= 60; x += 5.2){ if (Math.abs(x) < 4.6) continue; for (let i = 0; i < 1; i++) tree(sc, x + R0()*2 - 1, -3.6 - R0()*1.5, .7 + R0()*.3, [0x5f9e3a, 0x4f8f34, 0x76ab44][Math.floor(R0()*3)], R0); }
    for (let x = -80; x <= 80; x += 3.3) tree(sc, x + R0()*2, -22 - R0()*14, 1.2 + R0()*.8, [0x4f8f34, 0x3f7f30, 0x6aa040][Math.floor(R0()*3)], R0);
    // picket fences along the lawns
    const fm = lam(0xf6f2ea); for (let x = -30; x <= 30; x += .5){ if (Math.abs(x) < 1.2 || Math.abs(x + 34) < 8) continue; box(sc, .09, .8, .05, fm, x, .4, -1.2); } box(sc, 60, .07, .05, fm, 0, .62, -1.21);
    // street lamps (glow at sunset)
    G.lamps = []; for (const x of [-12, 12, -36]){ cyl(sc, .06, .08, 4.2, lam(0x2a2a2a), x, 2.1, 1.0, 8); const l = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(255,230,160,1)', 'rgba(255,190,90,.5)'), blending:THREE.AdditiveBlending, depthWrite:false, transparent:true})); l.position.set(x, 4.25, 1.0); l.scale.setScalar(1.6); sc.add(l); G.lamps.push(l); box(sc, .4, .3, .4, lam(0xfff2c8), x, 4.25, 1.0); }
    // street sign
    G.stSign = board(sc, 2.2, 1.1, 1024, 512, (g, w, h, lt, s) => { g.fillStyle = '#1f6b3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 16; g.strokeRect(16, 16, w - 32, h - 32); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const L = (s.sign || ['OMAHA', 'NEBRASKA']); L.forEach((l, i) => { g.font = `900 ${i ? 120 : 190}px ${FONT}`; g.fillText(l, w/2, h/2 + (i - (L.length - 1)/2)*170); }); }, 3.2, 3.2, .9, -.35, false);
    cyl(sc, .06, .06, 3.2, lam(0x777777), 3.2, 1.6, .85, 8);
    // the mansion (x −34): white columns, gold gate
    { const g = new THREE.Group(); g.position.set(-34, 0, -11); sc.add(g); const wm = lam(0xf4f1ea); box(g, 15, 7, 8, wm, 0, 3.5, 0); add(g, roof(16, 2.6, 8.6), lam(0x3a4a5a), 0, 7, 0);
      box(g, 7, .5, 3, wm, 0, 6.6, 5.2); add(g, roof(7.4, 1.8, 3.2), wm, 0, 6.85, 5.2); for (let i = 0; i < 6; i++) cyl(g, .32, .36, 6.4, wm, -3 + i*1.2, 3.2, 6.2, 14);
      for (let r = 0; r < 2; r++) for (let q = 0; q < 6; q++) plane(g, 1.1, 1.5, winMat, -6.3 + q*2.5 + (q > 2 ? 1 : 0), 1.8 + r*3, 4.03);
      const gm = lam(0xd4a72c, null, {emissive:0x3a2a00}); for (let x = -7; x <= 7; x += .45) box(g, .07, 2.2, .07, gm, x, 1.1, 10.5); box(g, 14.5, .12, .12, gm, 0, 2.1, 10.5); for (const sx of [-7.4, 7.4]) box(g, .9, 3, .9, wm, sx, 1.5, 10.5);
      for (const sx of [-4.5, 4.5]) cyl(g, .7, .85, .5, wm, sx, .25, 7.6, 18); }
    G.street = sc; }

  // ================= OFFICE (ticker room / boardroom)
  { const sc = new THREE.Scene(); sc.background = new THREE.Color('#2a2016'); G.scenes.office = sc;
    sc.add(new THREE.HemisphereLight(0xfff0d8, 0x6a4a2a, 1.25)); const pl = new THREE.PointLight(0xffd9a0, 120, 40, 1.5); pl.position.set(2, 4.2, 3); sc.add(pl); G.ofL = pl;
    floor(sc, 30, 30, lam(0xffffff, T.wood));
    plane(sc, 30, 6, lam(0xffffff, T.green), 0, 3, -6); plane(sc, 30, 6, lam(0xffffff, T.green), -8, 3, 0, Math.PI/2); plane(sc, 30, 6, lam(0xffffff, T.green), 8, 3, 0, -Math.PI/2);
    floor(sc, 30, 30, lam(0xe8dcc0), 6).rotation.x = Math.PI/2;
    // ticker board (animated)
    G.tickerG = new THREE.Group(); sc.add(G.tickerG);
    box(G.tickerG, 6.8, 4.0, .2, lam(0x3a2a1a), 0, 3.3, -5.88);
    G.ticker = board(G.tickerG, 6.4, 3.6, 1600, 900, (g, w, h, lt, s, t) => { g.fillStyle = '#16231b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 24; i++) g.fillRect(0, i*38, w, 2);
      g.textBaseline = 'middle'; g.textAlign = 'center';
      g.fillStyle = '#0a110d'; g.fillRect(0, 0, w, 96); g.fillStyle = '#ffd23c'; g.font = `900 54px ${FONT}`; g.textAlign = 'left'; const msg = (s.tape || 'CITIES SVC 38 ▲   DOW 107 ▲   GM 41 ▼   KO 87 ▲   AT&T 154 ▲   '); const per = g.measureText(msg).width; const off = -(t*240)%per; for (let k = 0; k < Math.ceil(w/per) + 2; k++) g.fillText(msg, off + k*per, 50); g.textAlign = 'center';
      const hi = s.tickerHi || ['CITIES SERVICE', '$38', '▲']; g.fillStyle = `rgba(255,210,60,${.18 + .1*Math.sin(t*6)})`; g.fillRect(60, 150, w - 120, 420); g.strokeStyle = '#ffd23c'; g.lineWidth = 10; g.strokeRect(60, 150, w - 120, 420);
      g.fillStyle = '#ffe27a'; g.font = `900 120px ${FONT}`; g.fillText(hi[0], w/2, 270); g.fillStyle = '#6dff8a'; g.font = `900 190px ${FONT}`; g.fillText(hi[2] + ' ' + hi[1], w/2, 455);
      const rows = s.ticker || [['GM', '41', -1], ['KO', '87', 1], ['RCA', '6', -1], ['U.S. STEEL', '62', 1]]; g.font = `900 70px ${FONT}`;
      rows.forEach((r, i) => { const x = w*(i%2 ? .74 : .26), y = 660 + Math.floor(i/2)*100; g.fillStyle = '#e9f2e6'; g.fillText(r[0] + ' ', x - 90, y); g.fillStyle = r[2] > 0 ? '#6dff8a' : '#ff6b6b'; g.fillText((r[2] > 0 ? '▲' : '▼') + r[1], x + 150, y); }); }, 0, 3.3, -5.76);
    // railing + desk + lamp
    const brass = lam(0xc9a44a, null, {emissive:0x2a1d00}); for (let x = -6; x <= 6; x += .8) cyl(sc, .04, .04, 1, brass, x, .5, -3.2, 8); box(sc, 12.4, .08, .08, brass, 0, 1.0, -3.2);
    G.desk = new THREE.Group(); sc.add(G.desk); box(G.desk, 3.2, .12, 1.4, lam(0x6b3f22), 3.8, 1.0, -1.2); for (const [dx, dz] of [[-1.4, -.6], [1.4, -.6], [-1.4, .6], [1.4, .6]]) box(G.desk, .1, 1, .1, lam(0x4a2a16), 3.8 + dx, .5, -1.2 + dz); cyl(G.desk, .02, .2, .4, lam(0x2f6b3a), 3.3, 1.4, -1.4, 12);
    // boardroom: long table, chairs, the city at dusk through a big window
    G.boardG = new THREE.Group(); sc.add(G.boardG);
    box(G.boardG, 2.2, .12, 9, lam(0x4a2a16), 0, .95, -1.8); for (let i = 0; i < 4; i++) for (const sx of [-1.5, 1.5]){ box(G.boardG, .7, .9, .7, lam(0x1e1e24), sx, .45, -5 + i*2); box(G.boardG, .7, .9, .12, lam(0x1e1e24), sx*1.25, 1.2, -5 + i*2); }
    board(G.boardG, 12, 4.4, 2048, 768, (g, w, h, lt, s, t) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b2350'); gr.addColorStop(.55, '#c8614a'); gr.addColorStop(1, '#f2b25a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const R = rng(5);
      for (let i = 0; i < 28; i++){ const bw = 50 + R()*90, bh = 150 + R()*420, x = i*76 - 20; g.fillStyle = `rgba(${20 + R()*20},${16 + R()*16},${40 + R()*20},.95)`; g.fillRect(x, h - bh, bw, bh); g.fillStyle = 'rgba(255,214,120,.8)'; for (let y = h - bh + 14; y < h - 10; y += 26) for (let xx = x + 8; xx < x + bw - 8; xx += 18) if (R() < .45) g.fillRect(xx, y, 8, 12); }
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, w, 10); g.strokeStyle = '#1a1410'; g.lineWidth = 22; for (let x = 0; x <= w; x += w/4){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, 0, 2.9, -5.9);
    G.office = sc; }

  // ================= MILL (Berkshire Hathaway, 1965, dusk)
  { const sc = new THREE.Scene(); sc.fog = new THREE.Fog(new THREE.Color('#8a6a7a'), 40, 300); G.scenes.mill = sc;
    sky(sc, ['#2a2550', '#8a5a8a', '#f0a070', '#ffb070']); clouds(sc, 14, 9, 0xf2b0a0, 40);
    sc.add(new THREE.HemisphereLight(0xd8c0ff, 0x6a5040, 1.2)); const sl = new THREE.DirectionalLight(0xffb070, 2.2); sl.position.set(-40, 12, 30); sc.add(sl);
    floor(sc, 600, 600, lam(0xffffff, T.dirt), -.01); const lot = floor(sc, 60, 14, lam(0x8a8478), .01); lot.position.z = -2;
    const mill = new THREE.Group(); mill.position.set(0, 0, -14); sc.add(mill); const bm = lam(0xffffff, T.brick);
    box(mill, 24, 8, 10, bm, 0, 4, 0); for (let i = 0; i < 6; i++) add(mill, roof(4, 1.6, 10.2), lam(0x4a4440), -10 + i*4, 8, 0);
    G.millWin = []; const litW = new THREE.MeshBasicMaterial({color:0xffc864}), darkW = lam(0x2a2c3a), RW = rng(12); for (let r = 0; r < 2; r++) for (let q = 0; q < 9; q++){ const m = plane(mill, 1.3, 1.9, RW() < .3 ? litW : darkW, -10.4 + q*2.6, 2 + r*3.4, 5.03); G.millWin.push(m); box(mill, 1.5, .12, .2, lam(0x6a5a4a), -10.4 + q*2.6, 1.0 + r*3.4, 5.1); }
    G.chimneys = [[-8, -2], [7, 1]].map(([x, z]) => { cyl(mill, .9, 1.2, 17, bm, x, 8.5, z, 16); return [x, 17.5, z - 14]; });
    G.smoke = []; const smM = new THREE.SpriteMaterial({map:cloudTex(), transparent:true, depthWrite:false, color:0x9a8f9a, opacity:.6}); for (let i = 0; i < 24; i++){ const s = new THREE.Sprite(smM.clone()); sc.add(s); G.smoke.push(s); }
    G.millSign = board(mill, 8, 3.6, 1600, 720, (g, w, h, lt, s, t) => { g.fillStyle = '#16120e'; g.fillRect(0, 0, w, h); const on = Math.sin(t*13) > -.75 ? 1 : .35; g.globalAlpha = on; g.fillStyle = '#ffd23c'; g.shadowColor = '#ffb01f'; g.shadowBlur = 40; g.font = `900 250px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BERKSHIRE', w/2, h*.3); g.fillText('HATHAWAY', w/2, h*.72); g.globalAlpha = 1; g.shadowBlur = 0; }, 0, 11.4, 5.75);
    box(mill, 8.5, 4.1, .3, lam(0x2a2018), 0, 11.4, 5.55); for (const sx of [-3.2, 3.2]) cyl(mill, .12, .12, 3, lam(0x444444), sx, 8.6, 5.4, 8);
    const cm = lam(0x8a5a32); const R1 = rng(61); for (let i = 0; i < 12; i++) box(sc, 1, 1, 1, cm, -11 + R1()*22, .5, -6.5 + R1()*2.5, R1()*3); for (let i = 0; i < 6; i++) cyl(sc, .45, .45, 1.2, lam(0x5a6a7a), -9 + i*3.5, .6, -7.6, 14);
    for (let x = -60; x <= 60; x += 6) pine(sc, x + R1()*3, -40 - R1()*20, 2 + R1()*1.5);
    G.mill = sc; }

  // ================= VAULT (billions)
  { const sc = new THREE.Scene(); sc.background = new THREE.Color('#0d2a1f'); sc.fog = new THREE.Fog(new THREE.Color('#0d2a1f'), 14, 40); G.scenes.vault = sc;
    sc.add(new THREE.HemisphereLight(0xfff0c8, 0x1a3a2a, 1.1)); const sp = new THREE.PointLight(0xffe0a0, 200, 30, 1.4); sp.position.set(0, 6, 3); sc.add(sp);
    floor(sc, 40, 40, lam(0x3a4a42)); plane(sc, 40, 12, lam(0x24483a), 0, 6, -7); plane(sc, 40, 12, lam(0x1f4034), -9, 6, 0, Math.PI/2); plane(sc, 40, 12, lam(0x1f4034), 9, 6, 0, -Math.PI/2);
    const steel = lam(0xb8bec6, null, {emissive:0x111418}); const door = cyl(sc, 2.6, 2.6, .5, steel, 0, 3.0, -6.6, 48); door.rotation.x = Math.PI/2; const hub = cyl(sc, .7, .7, .3, lam(0xd4a72c, null, {emissive:0x2a1d00}), 0, 3.0, -6.2, 24); hub.rotation.x = Math.PI/2;
    for (let i = 0; i < 6; i++){ const a = i/6*TAU, sp2 = box(sc, .16, 1.6, .16, lam(0xd4a72c), Math.cos(a)*.9, 3 + Math.sin(a)*.9, -6.1); sp2.rotation.z = a + Math.PI/2; }
    for (let i = 0; i < 16; i++){ const a = i/16*TAU; cyl(sc, .14, .14, .3, steel, Math.cos(a)*2.3, 3 + Math.sin(a)*2.3, -6.25, 10).rotation.x = Math.PI/2; }
    // coin piles (instanced) and cash stacks
    const gold = lam(0xf2c13a, null, {emissive:0x5a3a00}); const coinG = new THREE.CylinderGeometry(.18, .18, .05, 16); const N = 1400, im = new THREE.InstancedMesh(coinG, gold, N); const R2 = rng(88), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    const piles = [[-4.2, -3.5, 2.2], [4.4, -3, 2.4], [-6, 1, 1.6], [6.2, .5, 1.8], [0, -5, 1.4]]; for (let i = 0; i < N; i++){ const p = piles[i%piles.length], rr = Math.sqrt(R2())*p[2], a = R2()*TAU, hgt = Math.max(0, (1 - rr/p[2]))*p[2]*.55; E.set((R2() - .5)*.9, R2()*3, (R2() - .5)*.9); Q.setFromEuler(E); M4.compose(new THREE.Vector3(p[0] + Math.cos(a)*rr, hgt*R2() + .03, p[1] + Math.sin(a)*rr), Q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, M4); } sc.add(im);
    const cashM = lam(0x6fb07a); for (let i = 0; i < 10; i++){ const x = (i%2 ? 1 : -1)*(2.6 + R2()*1.2), z = -1 - R2()*4; for (let k = 0; k < 4; k++) box(sc, .9, .25, .45, cashM, x, .13 + k*.26, z, R2()*.4); }
    // falling bills (animated)
    const billT = ctex(256, 112, (g, w, h) => { g.fillStyle = '#7cc48a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f5130'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#2f7a45'; g.beginPath(); g.arc(w/2, h/2, 30, 0, TAU); g.fill(); g.fillStyle = '#e8f6ea'; g.font = `900 52px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w/2, h/2 + 2); g.fillStyle = '#1f5130'; g.font = `900 34px ${FONT}`; g.fillText('100', 40, 30); g.fillText('100', w - 40, h - 28); });
    const bm2 = new THREE.MeshLambertMaterial({map:billT, side:THREE.DoubleSide}); G.bills = new THREE.InstancedMesh(new THREE.PlaneGeometry(.62, .27), bm2, 260); G.bills.frustumCulled = false; sc.add(G.bills); G.billSeed = Array.from({length:260}, (_, i) => { const r = rng(i + 7); return [r()*14 - 7, r()*10, r()*10 - 6, r()*TAU, .6 + r()*.8, r()*TAU]; });
    G.vault = sc; }

  // ================= DINER (breakfast)
  { const sc = new THREE.Scene(); sc.background = new THREE.Color('#f6e7c8'); G.scenes.diner = sc;
    sc.add(new THREE.HemisphereLight(0xfff6e4, 0xb08a5a, 1.35)); const dl = new THREE.PointLight(0xfff0d0, 140, 40, 1.4); dl.position.set(-2, 4.6, 3); sc.add(dl);
    floor(sc, 30, 30, lam(0xffffff, T.checker));
    const wallT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#f7f0e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d63a3a'; g.fillRect(0, h*.62, w, h*.06); g.fillStyle = '#e9ddc4'; g.fillRect(0, h*.68, w, h*.32); }, [8, 1]);
    plane(sc, 30, 7, lam(0xffffff, wallT), 0, 3.5, -5); plane(sc, 30, 7, lam(0xffffff, wallT), -7, 3.5, 0, Math.PI/2);
    const red = lam(0xd63a3a), chrome = lam(0xdfe4ea, null, {emissive:0x202428});
    box(sc, 10, 1.05, 1.1, red, 1, .52, -2.2); box(sc, 10.3, .1, 1.4, lam(0xf2efe8), 1, 1.1, -2.2); box(sc, 10, .08, 1.12, chrome, 1, .06, -2.2);
    for (let i = 0; i < 6; i++){ cyl(sc, .06, .08, .72, chrome, -3 + i*1.6, .36, -.9, 10); cyl(sc, .34, .34, .14, red, -3 + i*1.6, .78, -.9, 20); }
    // back counter, coffee machine, pie stand
    box(sc, 10, 1, .8, lam(0xc9b28a), 1, .5, -4.5); box(sc, 1.2, 1.3, .6, chrome, -2.5, 1.65, -4.5); for (let i = 0; i < 3; i++) cyl(sc, .3, .3, .5, lam(0xe8c070), 1 + i*.9, 1.3, -4.5, 16);
    // menu board with the price
    G.menu = board(sc, 3.8, 2.5, 1520, 1000, (g, w, h, lt, s, t) => { g.fillStyle = '#1e2a24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a44a'; g.lineWidth = 20; g.strokeRect(10, 10, w - 20, h - 20); g.textBaseline = 'middle';
      g.fillStyle = '#f6f2e6'; g.font = `900 140px ${FONT}`; g.textAlign = 'center'; g.fillText('BREAKFAST', w/2, 140); g.font = `800 76px ${FONT}`; g.textAlign = 'left';
      const L = s.menu || [['Bacon, Egg & Cheese', '$3.17'], ['Sausage, Egg & Cheese', '$2.95'], ['2 Sausage Patties', '$2.61']]; L.forEach((r, i) => { const y = 340 + i*200, hl = i === 0; g.fillStyle = hl ? '#ffd23c' : '#e6efe8'; g.fillText(r[0], 80, y); g.textAlign = 'right'; g.font = `900 ${hl ? 110 : 80}px ${FONT}`; g.fillText(r[1], w - 80, y); g.font = `800 76px ${FONT}`; g.textAlign = 'left'; if (hl){ g.strokeStyle = '#ff4b3e'; g.lineWidth = 12; g.beginPath(); g.ellipse(w - 230, y, 190, 80, -.05, 0, TAU); g.stroke(); } }); }, 1, 3.9, -4.95);
    plane(sc, 3, 2.2, basic(0xbfe8ff), -6.95, 2.6, -1, Math.PI/2);
    G.diner = sc; }

  // ================= HILL (patience: the snowball)
  { const sc = new THREE.Scene(); sc.fog = new THREE.Fog(new THREE.Color('#dfe9f4'), 30, 260); G.scenes.hill = sc;
    sky(sc, ['#4a7ac8', '#a8c8ec', '#eef4fb', '#fff6e0']); clouds(sc, 16, 13);
    sc.add(new THREE.HemisphereLight(0xeaf2ff, 0xb8c8dc, 1.5)); const hl = new THREE.DirectionalLight(0xfff4e0, 1.9); hl.position.set(-30, 40, 20); sc.add(hl);
    const SL = .16; G.hillY = (x, z) => -z*SL + fbm(x*.05, z*.05, 3, 2)*1.6 - .8;               // slope: down towards +z (same formula as the mesh)
    const hg = new THREE.PlaneGeometry(300, 300, 60, 60); hg.rotateX(-Math.PI/2); const P = hg.attributes.position; for (let i = 0; i < P.count; i++){ const x = P.getX(i), z = P.getZ(i); P.setY(i, G.hillY(x, z)); } hg.computeVertexNormals();
    add(sc, hg, lam(0xffffff, T.snow)); const R3 = rng(17); for (let i = 0; i < 70; i++){ const x = (R3() < .5 ? -1 : 1)*(6 + R3()*40), z = -40 + R3()*70; const t = pine(sc, x, z, 1.2 + R3()*1.4, true); t.position.y = G.hillY(x, z) - .1; }
    G.trail = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), lam(0xd8e2ee)); G.trail.rotation.x = -Math.PI/2; sc.add(G.trail);
    const ballT = ctex(1024, 512, (g, w, h) => { noiseFill(g, w, h, '#f6f9fd', 1400, ['rgba(160,190,225,.25)', 'rgba(255,255,255,.7)'], 2, 12, 5); g.fillStyle = '#2f9a4a'; g.font = `900 260px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const x of [w*.25, w*.75]){ g.lineWidth = 18; g.strokeStyle = '#1b5a2a'; g.strokeText('$', x, h/2); g.fillText('$', x, h/2); } });
    G.ball = add(sc, new THREE.SphereGeometry(1, 48, 32), lam(0xffffff, ballT));
    G.hill = sc; }

  // ================= GLOBE (giving)
  { const sc = new THREE.Scene(); sc.background = new THREE.Color('#070b2a'); G.scenes.globe = sc;
    sc.add(new THREE.HemisphereLight(0xbcd4ff, 0x203050, 1.1)); const gl = new THREE.DirectionalLight(0xfff2da, 2.4); gl.position.set(5, 4, 8); sc.add(gl);
    const gT = ctex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f86d8'); gr.addColorStop(.5, '#1f6fc4'); gr.addColorStop(1, '#2f86d8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const R = rng(44);
      for (let k = 0; k < 9; k++){ const cx = R()*w, cy = h*.2 + R()*h*.6, r = 80 + R()*170; g.beginPath(); for (let i = 0; i < 18; i++){ const a = i/18*TAU, rr = r*(.6 + R()*.55); g.lineTo(cx + Math.cos(a)*rr*1.4, cy + Math.sin(a)*rr); } g.closePath(); g.fillStyle = '#58b04a'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#2a6b2c'; g.stroke(); }
      g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, 36); g.fillRect(0, h - 50, w, 50); });
    G.globe = add(sc, new THREE.SphereGeometry(2.3, 96, 64), lam(0xffffff, gT), 0, 3.4, -5);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex('rgba(120,180,255,.0)', 'rgba(90,160,255,.45)'), blending:THREE.AdditiveBlending, depthWrite:false, transparent:true})); halo.scale.setScalar(7.6); halo.position.set(0, 3.4, -5.2); sc.add(halo);
    { const sN = 800, sG = new THREE.BufferGeometry(), sP = new Float32Array(sN*3), Ro = rng(71); for (let i = 0; i < sN; i++){ const a = Ro()*TAU, b = Math.acos(2*Ro() - 1), r = 60; sP[i*3] = r*Math.sin(b)*Math.cos(a); sP[i*3 + 1] = r*Math.cos(b); sP[i*3 + 2] = r*Math.sin(b)*Math.sin(a); } sG.setAttribute('position', new THREE.BufferAttribute(sP, 3)); sc.add(new THREE.Points(sG, new THREE.PointsMaterial({color:0xffffff, size:.16, sizeAttenuation:false}))); }
    cyl(sc, 1.6, 1.8, .4, lam(0x2a3a6a, null, {emissive:0x0a1430}), 0, -.2, 0, 40); const ring = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.95, 48), basic(0x8fd0ff, null, {transparent:true, opacity:.7, side:THREE.DoubleSide})); ring.rotation.x = -Math.PI/2; ring.position.y = .02; sc.add(ring);
    G.globeS = sc; G.scenes.globe = sc; }

  // ================= GALLERY (legacy)
  { const sc = new THREE.Scene(); sc.background = new THREE.Color('#1a0d10'); G.scenes.gallery = sc;
    sc.add(new THREE.HemisphereLight(0xffe8d0, 0x3a2020, .9));
    floor(sc, 40, 40, lam(0xffffff, T.wood)); plane(sc, 40, 8, lam(0xffffff, T.damask), 0, 4, -4); plane(sc, 40, 8, lam(0xffffff, T.damask), -10, 4, 6, Math.PI/2);
    floor(sc, 40, 40, lam(0x2a1a14), 8).rotation.x = Math.PI/2;
    const goldM = lam(0xd4a72c, null, {emissive:0x3a2600});
    const portrait = (age, expr, x, y, w, h, z = -3.9, ry = 0) => { const tx = ctex(800, 1000, (g, cw, ch) => { const gr = g.createRadialGradient(cw/2, ch*.35, 40, cw/2, ch*.4, ch*.7); gr.addColorStop(0, '#f6f1e2'); gr.addColorStop(1, '#a89870'); g.fillStyle = gr; g.fillRect(0, 0, cw, ch); BUF.full(g, cw/2, ch*1.3, 1.85, {age, expr, armL:'down', armR:'down'}); });
      const gp = new THREE.Group(); gp.position.set(x, y, z); gp.rotation.y = ry; sc.add(gp); box(gp, w + .5, h + .5, .16, goldM, 0, 0, 0); box(gp, w + .2, h + .2, .18, lam(0x8a6a1a), 0, 0, .02); plane(gp, w, h, lam(0xffffff, tx), 0, 0, .12);
      const sp = new THREE.SpotLight(0xfff0d0, 60, 12, .5, .6, 1.2); sp.position.set(x, 7, z + 3); sp.target.position.set(x, y, z); sc.add(sp, sp.target); return gp; };
    portrait(66, 'proud', 0, 3.4, 2.6, 3.25); portrait(11, 'happy', -4.6, 3.3, 1.4, 1.75); portrait(35, 'smug', 4.6, 3.3, 1.4, 1.75); portrait(96, 'calm', -8, 3.3, 1.4, 1.75); portrait(15, 'grin', 8, 3.3, 1.4, 1.75);
    G.plaque = board(sc, 1.9, .44, 1024, 236, (g, w, h) => { g.fillStyle = '#1b1410'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd23c'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#ffd23c'; g.font = `900 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE ORACLE OF OMAHA', w/2, 90); g.font = `800 54px ${FONT}`; g.fillStyle = '#f6e6c0'; g.fillText('1930 — 2026', w/2, 172); }, 0, 1.58, -3.7);
    for (const x of [-2.4, 2.4]){ cyl(sc, .06, .08, 1, goldM, x, .5, -1.6, 10); add(sc, new THREE.SphereGeometry(.1, 12, 8), goldM, x, 1.02, -1.6); } const rope = add(sc, new THREE.TorusGeometry(2.4, .045, 8, 40, Math.PI), lam(0xa3262c), 0, 1.0, -1.6); rope.rotation.z = Math.PI;
    G.gallery = sc; }

  // ================= STAGE (intro, 99 %, outro)
  { const sc = new THREE.Scene(); sc.background = new THREE.Color('#0b0a14'); sc.fog = new THREE.Fog(new THREE.Color('#0b0a14'), 12, 40); G.scenes.stage = sc;
    sc.add(new THREE.HemisphereLight(0xc8c0ff, 0x201828, .8)); const key = new THREE.SpotLight(0xffe6c0, 260, 30, .55, .5, 1.3); key.position.set(0, 9, 5); key.target.position.set(0, 0, 0); sc.add(key, key.target);
    const rim = new THREE.PointLight(0x7a8cff, 60, 20, 1.6); rim.position.set(-5, 3, -3); sc.add(rim); const rim2 = new THREE.PointLight(0xff7a9a, 50, 20, 1.6); rim2.position.set(5, 3, -3); sc.add(rim2);
    const fT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#17141f'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 3; for (let x = 0; x < w; x += 64){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, [10, 10]);
    floor(sc, 60, 60, lam(0xffffff, fT)); const pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), new THREE.MeshBasicMaterial({map:glowTex('rgba(255,236,200,.55)', 'rgba(255,214,150,.18)'), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending})); pool.rotation.x = -Math.PI/2; pool.position.y = .02; sc.add(pool);
    plane(sc, 40, 12, lam(0xffffff, T.curtain), 0, 6, -9); box(sc, 18, .5, 5, lam(0x221c2a), 0, .25, -6.5);
    G.screen = board(sc, 10, 5.6, 1920, 1080, (g, w, h, lt, s, t) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0e1c4a'); gr.addColorStop(1, '#2a0f3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 2; for (let y = 0; y < h; y += 8){ g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      let L = (s.screen && s.screen.lines) || ['WARREN', 'BUFFETT']; ((s.screen && s.screen.seq) || []).forEach(q => { if (lt >= q[0]) L = q[1]; }); g.textAlign = 'center'; g.textBaseline = 'middle';
      // screen.scale: size of each line (default all 1) · screen.colors: fill of each line (default white, the last one gold)
      const SC = (s.screen && s.screen.scale) || L.map(() => 1), CO = s.screen && s.screen.colors, wid = z => Math.max(...L.map((l, i) => { g.font = `900 ${z*SC[i]}px ${FONT}`; return g.measureText(l).width; }));
      let sz = (s.screen && s.screen.size) || 300; while (wid(sz) > w*(s.screen && s.screen.fit || .62) && sz > 60) sz -= 6;
      const LH = L.map((l, i) => sz*SC[i]*1.02), tot = LH.reduce((a, b) => a + b, 0); let yy = h/2 - tot/2;
      L.forEach((l, i) => { g.font = `900 ${sz*SC[i]}px ${FONT}`; g.lineWidth = 26*Math.max(.5, SC[i]); g.strokeStyle = '#000'; const y = yy + LH[i]/2; yy += LH[i]; g.strokeText(l, w/2, y); g.fillStyle = (CO && CO[i]) || (i === L.length - 1 ? '#ffd23c' : '#ffffff'); g.fillText(l, w/2, y); }); }, 0, 3.6, -6.6);
    box(sc, 10.4, 6, .2, lam(0x111111), 0, 3.6, -6.8);
    // 3D bars for "99 % after 50": 9 bars, ages 15..95
    G.bars = []; const bmA = lam(0x4dabf7, null, {emissive:0x0a2a44}), bmB = lam(0xffc43a, null, {emissive:0x4a2a00}); for (let i = 0; i < 9; i++){ const m = box(sc, .44, 1, .44, i < 4 ? bmA : bmB, -2.2 + i*.55, .5, -2.4); G.bars.push(m); }
    G.barLbl = []; for (let i = 0; i < 9; i++){ const tx = ctex(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(15 + i*10, w/2, h/2); }); const m = plane(sc, .46, .23, basic(0xffffff, tx, {transparent:true}), -2.2 + i*.55, .16, -2.15); G.barLbl.push(m); }
    G.stageMoney = new THREE.InstancedMesh(new THREE.PlaneGeometry(.5, .22), new THREE.MeshLambertMaterial({map:G.bills ? G.bills.material.map : null, side:THREE.DoubleSide}), 160); G.stageMoney.frustumCulled = false; sc.add(G.stageMoney);
    G.stage = sc; }

  // sprite pools (billboards)
  const CLS = {charHi:{w:1600, h:2000, ph:2.12, base:'char'}, char:{w:800, h:1000, ph:2.12, base:'char'}, crit:{w:2000, h:1250, ph:1.0, base:'crit'}, mini:{w:600, h:375, ph:1.0, base:'crit'}};
  G.CLS = CLS;
  G.blobTex = ctex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.55, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  G.sprite = (cls, i) => { const k = cls + i; if (G.pools[k]) return G.pools[k]; const C = CLS[cls]; const cvs = document.createElement('canvas'); cvs.width = C.w; cvs.height = C.h; const cx = cvs.getContext('2d');
    const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 8;
    const PW = C.ph*C.w/C.h; const gg = new THREE.PlaneGeometry(PW, C.ph); gg.translate(0, C.base === 'char' ? C.ph/2 - C.ph*.04 : C.ph*.3, 0);
    const mat = new THREE.MeshBasicMaterial({map:tex, transparent:true, alphaTest:.05, side:THREE.DoubleSide, fog:false}); const mesh = new THREE.Mesh(gg, mat); mesh.rotation.order = 'YXZ';
    const blob = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), new THREE.MeshBasicMaterial({map:G.blobTex, color:0x000000, transparent:true, opacity:.62, depthWrite:false, fog:false})); blob.rotation.x = -Math.PI/2;
    const shadow = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({map:tex, color:0x000000, transparent:true, opacity:.3, depthWrite:false, side:THREE.DoubleSide, fog:false})); shadow.rotation.order = 'YXZ';
    const o = {cvs, cx, tex, mesh, blob, shadow, C}; G.pools[k] = o; return o; };
  G.actors = new THREE.Group();
  return G;
}
let GW = null; const gw = () => GW || (GW = buildAll(), window.__G = GW, GW);

// ------------------------------------------------------------ props (units: 1000 wide, ground line y = 500)
function fs(c, fill, lw = 9){ c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
function txt(c, s, x, y, size, col, o = {}){ c.font = `900 ${size}px ${o.font || FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (o.stroke){ c.lineWidth = o.stroke; c.strokeStyle = OL; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
const DRAW = {
  coin(c, p, t){ c.save(); c.translate(500, 300); c.scale(Math.abs(Math.cos(t*(p.spinV ?? 4) + (p.ph || 0)))*.85 + .15, 1); c.beginPath(); c.arc(0, 0, 190, 0, TAU); fs(c, '#ffd23c', 14); c.beginPath(); c.arc(0, 0, 140, 0, TAU); c.lineWidth = 8; c.strokeStyle = '#c9961a'; c.stroke(); txt(c, '$', 0, 8, 230, '#b8860b'); c.restore(); },
  bill(c, p, t){ c.save(); c.translate(500, 300); c.rotate(Math.sin(t*3 + (p.ph || 0))*.4); c.beginPath(); c.roundRect(-300, -130, 600, 260, 14); fs(c, '#7cc48a', 12); c.beginPath(); c.arc(0, 0, 80, 0, TAU); fs(c, '#2f7a45', 8); txt(c, '$', 0, 6, 110, '#e8f6ea'); c.restore(); },
  heart(c, p, t){ c.save(); c.translate(500, 320); const k = 1 + Math.sin(t*8 + (p.ph || 0))*.06; c.scale(k*1.6, k*1.6); c.beginPath(); c.moveTo(0, 90); c.bezierCurveTo(-170, -20, -90, -150, 0, -60); c.bezierCurveTo(90, -150, 170, -20, 0, 90); fs(c, '#ff4f6d', 9); c.restore(); },
  cert(c, p){ c.save(); c.translate(500, 300); c.rotate(-.05); c.beginPath(); c.roundRect(-400, -230, 800, 460, 18); fs(c, '#fbf4dc', 12); c.lineWidth = 9; c.strokeStyle = '#b8860b'; c.strokeRect(-360, -192, 720, 384); txt(c, 'STOCK CERTIFICATE', 0, -120, 62, '#7a5a14'); txt(c, '3 SHARES', 0, 0, 150, OL); txt(c, 'CITIES SERVICE · $38', 0, 120, 64, '#2f7a45'); c.restore(); },
  paper(c, p){ c.save(); c.translate(500, 300); c.rotate(-.08); c.beginPath(); c.roundRect(-330, -220, 660, 440, 10); fs(c, '#f2eee2', 12); txt(c, 'THE OMAHA', 0, -150, 64, OL); txt(c, 'DAILY NEWS', 0, -80, 84, OL); c.fillStyle = '#9a958a'; for (let i = 0; i < 6; i++) c.fillRect(-280, -10 + i*36, i%3 === 2 ? 340 : 560, 16); c.restore(); },
  burger(c, p, t){ c.save(); c.translate(500, 330); const L = (y, h, col, w = 330, r = 60) => { c.beginPath(); c.roundRect(-w, y, w*2, h, r); fs(c, col, 11); };
    L(-200, 120, '#d99a3c', 320, 140); L(-84, 40, '#5bbf4a', 345, 20); L(-46, 46, '#e63946', 338, 20); L(-2, 70, '#6b3a1e', 338, 30); L(66, 40, '#ffd43b', 345, 16); L(104, 86, '#d99a3c', 325, 50);
    c.fillStyle = '#fff3c4'; for (let i = 0; i < 9; i++){ c.beginPath(); c.ellipse(-210 + i*52, -160 + (i%3)*14, 10, 5, .3, 0, TAU); c.fill(); } c.restore(); },
  key(c, p, t){ c.save(); c.translate(500, 300); c.rotate(-.2); c.beginPath(); c.arc(-230, 0, 120, 0, TAU); fs(c, '#ffd23c', 14); c.beginPath(); c.arc(-230, 0, 50, 0, TAU); fs(c, '#8a5a00', 10); c.beginPath(); c.roundRect(-120, -36, 420, 72, 20); fs(c, '#ffd23c', 12); c.beginPath(); c.rect(200, 30, 50, 90); fs(c, '#ffd23c', 10); c.beginPath(); c.rect(110, 30, 40, 70); fs(c, '#ffd23c', 10); c.restore(); },
  cal(c, p){ c.save(); c.translate(500, 270); c.beginPath(); c.roundRect(-300, -240, 600, 480, 30); fs(c, '#fbfaf5', 12); c.beginPath(); c.roundRect(-300, -240, 600, 130, [30, 30, 0, 0]); fs(c, '#d62828', 12); txt(c, p.month || 'DECEMBER', 0, -175, 90, '#fff'); if (p.day == null){ txt(c, String(p.year ?? 2026), 0, 60, 200, OL); } else { txt(c, String(p.day), 0, 40, 250, OL); txt(c, String(p.year ?? 2026), 0, 190, 74, '#555'); } c.restore(); },
  sign(c, p){ c.save(); c.translate(500, 0); c.lineWidth = 24; c.strokeStyle = '#6b4a2b'; c.beginPath(); c.moveTo(0, 500); c.lineTo(0, 200); c.stroke(); const lines = (p.text || 'SIGN').split('\n'); c.beginPath(); c.roundRect(-380, 0, 760, 240, 24); fs(c, p.col || '#1f6b3a', 12);
    lines.forEach((l, i) => txt(c, l, 0, 120 + (i - (lines.length - 1)/2)*100, lines.length > 1 ? 92 : 130, p.fg || '#fff')); c.restore(); },
  spark(c, p, t){ c.save(); c.translate(500, 300); c.rotate(t*2); c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++){ const r = i%2 ? 50 : 200; c.lineTo(Math.cos(i/8*TAU)*r, Math.sin(i/8*TAU)*r); } c.closePath(); c.fill(); c.restore(); },
};
const HOLD = {cert:[.24, -.15, 0], paper:[.24, -.2, -.25], burger:[.22, -.05, 0], key:[.18, 0, -.4], cal:[.2, -.1, .05], coin:[.14, 0, 0]};

// ------------------------------------------------------------ the template
const half = document.createElement('canvas'); half.width = W/4; half.height = H/4;
const dofC = document.createElement('canvas'); dofC.width = W; dofC.height = H;
const TIMES = {
  day:   {sky:['#2f6fd6', '#7fb7ef', '#fbe3c0', '#fff0c8'], hemi:[0xe6f2ff, 0xb5cf80, 1.15], sun:[0xfff0d0, 1.9], fog:'#dfe8ee', lamps:0, win:0, exp:1.15, grade:'rgba(255,190,100,.16)'},
  dawn:  {sky:['#5a7ad0', '#f0a8b8', '#ffd8a0', '#ffd090'], hemi:[0xffe0e8, 0xb5a070, 1.15], sun:[0xffc080, 2.0], exp:1.15, fog:'#f2d8d0', lamps:.3, win:.3, grade:'rgba(255,160,120,.22)'},
  sepia: {sky:['#c89a5a', '#e8c890', '#f6e2b8', '#fff0c8'], hemi:[0xfff0d0, 0xb09060, 1.2], sun:[0xffe0b0, 1.9], fog:'#ecd8b0', lamps:0, win:0, exp:1.1, grade:'rgba(200,140,60,.42)'},
  sunset:{sky:['#2a2560', '#c0587a', '#ffb060', '#ffb060'], hemi:[0xf0b0c0, 0x6a5040, 1.1], sun:[0xff9050, 2.6], fog:'#c08080', lamps:1, win:1, grade:'rgba(255,140,80,.26)'},
};

TPL.life = {dur:2.5, draw(c, lt, s, X){
  const g = gw(), t = X.t, {R, cam} = g; const scene = s.scene || 'street', sc = g.scenes[scene];
  if (g.actors.parent !== sc) sc.add(g.actors);
  // ---------------- camera
  const cp = camAt(s.cam || [[0, [0, 1.4, 6], [0, 1.1, 0], 42], [1, [0, 1.4, 6], [0, 1.1, 0], 42]], lt), sway = s.sway ?? 1;
  let pz = 0, sh = 0; (s.punch || []).forEach(p => { const a = lt - p; if (a >= 0 && a < .6) pz = Math.max(pz, Math.exp(-a*8)); }); (s.shake || []).forEach(p => { const a = lt - p; if (a >= 0 && a < .6) sh = Math.max(sh, Math.exp(-a*7)); });
  cam.position.set(cp.pos[0] + Math.sin(t*1.3)*.03*sway + Math.sin(t*47)*.04*sh, cp.pos[1] + Math.sin(t*1.9 + 1)*.025*sway + Math.sin(t*53)*.04*sh, cp.pos[2] + Math.sin(t*.9 + 2)*.03*sway);
  cam.up.set(0, 1, 0); cam.lookAt(cp.look[0], cp.look[1], cp.look[2]); cam.rotateZ((s.roll || 0) + Math.sin(t*.8)*.01*sway + Math.sin(t*41)*.01*sh); cam.fov = cp.fov*(1 - (s.punchK ?? .11)*pz); cam.updateProjectionMatrix();
  // ---------------- per-scene animation
  if (scene === 'street'){ const T = TIMES[s.time || 'day']; const u = g.stSky.material.uniforms; u.top.value.set(T.sky[0]); u.mid.value.set(T.sky[1]); u.hor.value.set(T.sky[2]); u.sunC.value.set(T.sky[3]);
    g.stHemi.color.setHex(T.hemi[0]); g.stHemi.groundColor.setHex(T.hemi[1]); g.stHemi.intensity = T.hemi[2]; g.stSun.color.setHex(T.sun[0]); g.stSun.intensity = T.sun[1]; sc.fog.color.set(T.fog);
    g.lamps.forEach(l => { l.visible = T.lamps > 0; l.material.opacity = T.lamps; }); g.windows.forEach(w => { w.material = T.win > .5 ? g.winLit : g.winMat; }); R.toneMappingExposure = T.exp ?? 1.3; } else R.toneMappingExposure = s.exposure ?? 1.3;
  if (scene === 'office'){ const board = (s.room || 'ticker') === 'board'; g.boardG.visible = board; g.tickerG.visible = !board; g.desk.visible = !board; }
  if (scene === 'mill'){ g.smoke.forEach((sp, i) => { const ch = g.chimneys[i%2], a = ((t*.22 + i/g.smoke.length*2) % 1); sp.position.set(ch[0] + a*6 + Math.sin(i)*.5, ch[1] + a*12, ch[2] + Math.cos(i)*.4); sp.scale.setScalar(1.5 + a*7); sp.material.opacity = .55*(1 - a)*(s.smoke ?? 1); }); }
  if (scene === 'vault' || scene === 'stage'){ const im = scene === 'vault' ? g.bills : g.stageMoney, n = im.count, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1);
    const rate = scene === 'vault' ? (s.rain ?? 1) : (s.rain ?? 0);
    for (let i = 0; i < n; i++){ const b = g.billSeed[i%g.billSeed.length], fall = ((b[1] - t*b[4]*1.3) % 10 + 10) % 10; const on = i < n*rate; const bx = scene === 'stage' ? Math.sign(b[0] || 1)*(2.1 + Math.abs(b[0])*.6) : b[0], bz = scene === 'stage' ? b[2]*.45 + 1.6 : (s.rainBehind ? -1.3 - (b[2] + 6)*.45 : b[2]); V.set(bx + Math.sin(t*1.3 + b[3])*.3, on ? fall - .5 : -50, bz); E.set(Math.sin(t*2 + b[5])*1.2, t*b[4] + b[3], Math.cos(t*1.7 + b[3])*.8); Q.setFromEuler(E); M4.compose(V, Q, S1); im.setMatrixAt(i, M4); } im.instanceMatrix.needsUpdate = true; }
  if (scene === 'hill'){ const b = s.ball || {at:0, dur:s.dur, r0:.25, r1:2.4, z0:-8, z1:8, x:0}; const k = clamp((lt - (b.at ?? 0))/(b.dur ?? s.dur)), r = (b.r0 ?? .25)*Math.pow((b.r1 ?? 2.4)/(b.r0 ?? .25), k), z = lerp(b.z0 ?? -8, b.z1 ?? 8, easeOut(k)*.4 + k*.6);
    g.ball.position.set(b.x ?? 0, g.hillY(b.x ?? 0, z) + r*.9, z); g.ball.scale.setScalar(r); g.ball.rotation.x = z/r; g.trail.position.set(b.x ?? 0, g.hillY(b.x ?? 0, (z + (b.z0 ?? -8))/2) + .06, (z + (b.z0 ?? -8))/2); g.trail.scale.set(r*1.6, Math.max(.01, z - (b.z0 ?? -8)), 1); g.trail.rotation.x = -Math.PI/2 + Math.atan(.16); }
  if (scene === 'globe'){ g.globe.rotation.y = t*.25; }
  if (scene === 'stage'){ const B = s.bars; g.bars.forEach((m, i) => { const vis = !!B; m.visible = vis; g.barLbl[i].visible = vis; if (!vis) return; const k = clamp((lt - (B.at ?? 0) - i*(B.step ?? .22))/.5), hv = i < 4 ? .08 + i*.05 : .5*Math.pow(1.62, i - 3); const hh = Math.max(.02, hv*easeOut(k)); m.scale.y = hh; m.position.y = hh/2; }); }
  g.boards.forEach(b => { if (b.sc && !isIn(b.sc, sc)) return; const {cv, g: g2} = b.tx.userData; g2.setTransform(1, 0, 0, 1, 0, 0); b.draw(g2, cv.width, cv.height, lt, s, t); b.tx.needsUpdate = true; });
  // ---------------- things (billboards)
  const things = s.things || [], used = {}; Object.values(g.pools).forEach(o => { o.mesh.visible = false; o.blob.visible = false; o.shadow.visible = false; });
  const ground = (x, z) => scene === 'hill' ? g.hillY(x, z) - .02 : 0;
  for (let ti = 0; ti < things.length; ti++){ const th = things[ti];
    if (th.at0 != null && lt < th.at0) continue; if (th.until != null && lt >= th.until) continue;
    const isChar = th.t === 'buf', cls = isChar ? (th.hi ? 'charHi' : 'char') : (th.mini ? 'mini' : 'crit');
    const idx = used[cls] = (used[cls] ?? -1) + 1, o = g.sprite(cls, idx), C = o.C;
    if (o.mesh.parent !== g.actors) g.actors.add(o.mesh, o.blob, o.shadow);
    const kk = th.to ? (th.lin ? clamp((lt - (th.at ?? 0))/(th.toDur ?? s.dur)) : ease(clamp((lt - (th.at ?? 0))/(th.toDur ?? s.dur)))) : 0;
    let x = lerp(th.x ?? 0, th.to ? th.to[0] : th.x ?? 0, kk), z = lerp(th.z ?? 0, th.to ? th.to[1] : th.z ?? 0, kk);
    const sca = lerp(th.s ?? 1, th.sTo ?? th.s ?? 1, ease(clamp((lt - (th.sAt ?? 0))/(th.sDur ?? s.dur))));
    const base = th.base != null ? lerp(th.base, th.baseTo ?? th.base, kk) : ground(x, z);
    const y = base + (th.y ?? 0) + (th.arc ? Math.sin(Math.PI*kk)*th.arc : 0) + (th.bob ? Math.sin(t*2 + ti)*th.bob : 0);
    o.mesh.visible = true; o.mesh.position.set(x, y, z); o.mesh.scale.setScalar(sca);
    const yaw = Math.atan2(cam.position.x - x, cam.position.z - z); o.mesh.rotation.set(0, yaw, (th.spin ?? 0)*kk + (th.tilt ?? 0));
    const op = th.opTo != null ? lerp(th.op ?? 1, th.opTo, ease(clamp((lt - (th.opAt ?? 0))/(th.opDur ?? 1)))) : (th.op ?? 1); o.mesh.material.opacity = op; o.mesh.material.alphaTest = op < .99 ? .001 : .05;
    const tn = s.tintChars || [1, 1, 1]; o.mesh.material.color.setRGB(...tn);
    o.cx.setTransform(1, 0, 0, 1, 0, 0); o.cx.clearRect(0, 0, C.w, C.h);
    if (isChar){
      const bt = th.beats || [[0, 'neutral', 'down', 'down']]; const b = beatAt(bt, lt, .14), cur = b.cur, bump = 1 - clamp(b.since/.14);
      const age = th.ageTo != null ? lerp(th.age ?? 66, th.ageTo, ease(clamp((lt - (th.ageAt ?? 0))/(th.ageDur ?? s.dur)))) : (th.age ?? 66);
      const hp = th.hold && (th.holdUntil == null || lt < th.holdUntil) ? HOLD[th.hold] : null;
      const holdFn = hp ? (cc, hx, hy) => { cc.save(); cc.translate(hx, hy); cc.rotate(hp[2]); cc.scale(hp[0], hp[0]); cc.translate(-500, -300 + hp[1]*1000); DRAW[th.hold](cc, th, t, lt); cc.restore(); } : null;
      const mscale = cls === 'charHi' ? 3 : 1.5;
      BUF.full(o.cx, C.w/2, C.h*.96, mscale, {age, t, expr:cur[1] || 'neutral', armL:cur[2] || 'down', armR:cur[3] || 'down', talk:th.talk ? X.talk(lt) : 0, blink:X.blink(lt + idx), tilt:Math.sin(t*2.1 + idx)*.035 + (th.tiltBody || 0), headY:-bump*10 + Math.sin(t*3.1)*3, look:th.look, hold:holdFn, walk:th.walk ? t*th.walk : 0, bike:th.bike, cane:th.cane, flip:th.flip});
      o.blob.visible = !th.noBlob; o.blob.position.set(x, base + .014, z); o.blob.scale.set(sca*(th.bike ? 2.3 : 1.5), sca*(th.bike ? 1.1 : .9), 1); o.blob.material.opacity = .62*op;
      // cast shadow: the sprite's silhouette lying on the ground, pointing away from the camera and a little to the side (key light front-left)
      if (!th.noBlob && s.castShadow !== false){ const sh = o.shadow; sh.visible = true; sh.position.set(x, base + .01, z); sh.scale.set(sca, sca*(s.shadowLen ?? .5), sca); sh.rotation.set(-Math.PI/2 + (scene === 'hill' ? Math.atan(.16) : 0), yaw + (s.shadowAng ?? .55), 0); sh.material.opacity = (s.shadowOp ?? .3)*op; }
    } else {
      o.cx.save(); o.cx.scale(C.w/1000, C.w/1000); if (th.flip){ o.cx.translate(1000, 0); o.cx.scale(-1, 1); } DRAW[th.t](o.cx, th, t, lt); o.cx.restore();
      if (!th.noBlob && th.base == null){ o.blob.visible = true; o.blob.position.set(x, base + .012, z); o.blob.scale.setScalar(sca*.8); }
    }
    if (th.sil){ o.cx.save(); o.cx.setTransform(1, 0, 0, 1, 0, 0); o.cx.globalCompositeOperation = 'source-atop'; o.cx.fillStyle = th.sil; o.cx.fillRect(0, 0, C.w, C.h); o.cx.restore(); }
    o.tex.needsUpdate = true; (g.last = g.last || [])[ti] = o;
  }
  // ---------------- hero-safe framing: Buffett (every 'buf' without fit:false) is never cut by the frame
  { const V = THREE.Vector3, v = new V(), fwd = new V(), rgt = new V(), upv = new V(), fits = [];
    const CP = [[-.42, .04], [.42, .04], [-.42, 1.94], [.42, 1.94]];
    things.forEach((th, ti) => { if ((th.at0 != null && lt < th.at0) || (th.until != null && lt >= th.until) || th.fit === false || th.t !== 'buf') return; const o = g.last && g.last[ti]; if (o && o.mesh.visible) fits.push({th, o}); });
    const meas = () => { cam.updateMatrixWorld(true); fits.forEach(f => { f.o.mesh.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9, dz = 0; const kh = BUF.look(f.th.age ?? 66).k*(f.th.bike ? 1.2 : 1);
      for (const [lx, ly] of CP){ v.set(lx*(f.th.bike ? 1.9 : 1)*(f.th.wide ?? 1), ly*kh, 0); f.o.mesh.localToWorld(v); const zv = v.clone().applyMatrix4(cam.matrixWorldInverse).z; dz += -zv/4; if (zv > -.05){ x0 = -9; x1 = 9; y0 = -9; y1 = 9; continue; } v.project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      f.b = {x0, x1, y0, y1, dz}; }); };
    if (fits.length){ const LX = .9, LY = s.lowY ?? .86;
      for (let it = 0; it < 4; it++){ meas(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9, dc = 0; fits.forEach(f => { x0 = Math.min(x0, f.b.x0); x1 = Math.max(x1, f.b.x1); y0 = Math.min(y0, f.b.y0); y1 = Math.max(y1, f.b.y1); dc += f.b.dz/fits.length; });
        const k = Math.max((x1 - x0)/(2*LX), (y1 - y0)/(2*LY)); cam.getWorldDirection(fwd); rgt.set(1, 0, 0).applyQuaternion(cam.quaternion); upv.set(0, 1, 0).applyQuaternion(cam.quaternion);
        if (k > 1.002) cam.position.addScaledVector(fwd, -(k - 1)*dc*1.03);
        const hh = Math.tan(cam.fov*Math.PI/360)*dc, hw = hh*cam.aspect, kk2 = Math.max(k, 1);
        const sx = (x1/kk2 > LX) ? LX - x1/kk2 : (x0/kk2 < -LX ? -LX - x0/kk2 : 0), sy = (y1/kk2 > LY) ? LY - y1/kk2 : (y0/kk2 < -LY ? -LY - y0/kk2 : 0);
        if (Math.abs(sx) < .004 && Math.abs(sy) < .004 && k <= 1.002) break;
        cam.position.addScaledVector(rgt, -sx*hw*kk2); cam.position.addScaledVector(upv, -sy*hh*kk2); }
      meas(); fits.forEach(f => { const p = f.o.mesh.position; f.o.mesh.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); });
      meas(); window.__QA = fits.map(f => ({i:0, kind:'buf', hero:true, occ:0, m:Math.max(Math.abs(f.b.x0), Math.abs(f.b.x1), Math.abs(f.b.y0), Math.abs(f.b.y1))}));
    } else window.__QA = [];
    window.__DBG = {cam:cam.position.toArray().map(v => +v.toFixed(2)), fov:cam.fov};
  }
  R.render(sc, cam);
  // ---------------- composite (same look as pond.js)
  const ctx = c; ctx.save(); ctx.drawImage(R.domElement, 0, 0);
  { const h2 = half.getContext('2d'); h2.clearRect(0, 0, half.width, half.height); h2.filter = 'blur(7px)'; h2.drawImage(R.domElement, 0, 0, half.width, half.height); h2.filter = 'none'; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .12*(s.bloom ?? 1); ctx.drawImage(half, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (s.dof){ const d = s.dof, dc = dofC.getContext('2d'); dc.clearRect(0, 0, W, H); dc.filter = `blur(${d.blur ?? 12}px)`; dc.drawImage(R.domElement, 0, 0); dc.filter = 'none';
    dc.globalCompositeOperation = 'destination-in'; const f = d.focus ?? .62, bw = d.band ?? .16, gr = dc.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(clamp(f - bw*1.6), 'rgba(0,0,0,1)'); gr.addColorStop(clamp(f - bw*.4), 'rgba(0,0,0,0)'); gr.addColorStop(clamp(f + bw*.4), 'rgba(0,0,0,0)'); gr.addColorStop(clamp(f + bw*1.6), 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); dc.fillStyle = gr; dc.fillRect(0, 0, W, H); dc.globalCompositeOperation = 'source-over'; ctx.drawImage(dofC, 0, 0); }
  { const vg = ctx.createRadialGradient(W/2, H*.5, H*.35, W/2, H*.5, H*.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(10,12,20,${s.vig ?? .25})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
  const grade = s.grade || (scene === 'street' ? TIMES[s.time || 'day'].grade : 'rgba(255,190,100,.16)');
  ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = grade; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.restore();
  if (s.tint){ ctx.fillStyle = s.tint; ctx.fillRect(0, 0, W, H); }
  (s.big || []).forEach(([bt, bd, tx, col, by]) => { const a = lt - bt; if (a < 0 || a > bd) return; const k = Math.min(1, a/.16), z = .55 + .45*easeOut(k) + (a < .16 ? Math.sin(k*Math.PI)*.12 : 0), fade = clamp((bd - a)/.2);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(W/2, H*(by ?? .40)); ctx.rotate(-.05); ctx.scale(z, z); ctx.font = `900 ${tx.length > 6 ? 200 : 290}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; ctx.lineWidth = 60; ctx.strokeStyle = '#000'; ctx.strokeText(tx, 0, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = col || '#FF2A2A'; ctx.fillText(tx, 0, 0); ctx.restore(); });
  (s.tags || []).forEach(tg => { const a = lt - (tg.at ?? 0); if (a < 0 || (tg.dur != null && a > tg.dur)) return; const k = Math.min(1, a/.22), z = k < 1 ? .6 + .4*easeOut(k) + Math.sin(k*Math.PI)*.12 : 1;
    ctx.save(); ctx.translate(W*(tg.x ?? .5), H*(tg.y ?? .12)); ctx.rotate(tg.rot ?? -.04); ctx.scale(z, z); ctx.font = `900 ${tg.size ?? 96}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(tg.text).width + 70, hh = (tg.size ?? 96)*1.35;
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.roundRect(-w/2 + 8, -hh/2 + 10, w, hh, 24); ctx.fill(); ctx.fillStyle = tg.bg || '#FFD21F'; ctx.beginPath(); ctx.roundRect(-w/2, -hh/2, w, hh, 24); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.fillStyle = tg.fg || '#111'; ctx.fillText(tg.text, 0, 6); ctx.restore(); });
  if (s.count){ const cn = s.count, a = clamp((lt - (cn.at ?? 0))/(cn.dur ?? 1.2)); if (lt >= (cn.at ?? 0)){ const v = Math.round(lerp(cn.from ?? 0, cn.to, easeOut(a))); const txt2 = (cn.prefix || '') + (cn.raw ? String(v) : v.toLocaleString('en-US')) + (cn.suffix || ''); const k = Math.min(1, (lt - (cn.at ?? 0))/.2);
    ctx.save(); ctx.translate(W/2, H*(cn.y ?? .16)); ctx.scale(.7 + .3*easeOut(k), .7 + .3*easeOut(k)); ctx.font = `900 ${cn.size ?? 170}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; ctx.lineWidth = 44; ctx.strokeStyle = '#000'; ctx.strokeText(txt2, 0, 0); ctx.shadowColor = 'transparent'; const gr = ctx.createLinearGradient(0, -90, 0, 90); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(1, '#ffb01f'); ctx.fillStyle = gr; ctx.fillText(txt2, 0, 0); ctx.restore(); } }
  (s.flash || []).forEach(([ft, fd, fc]) => { const a = lt - ft; if (a >= 0 && a < (fd ?? .15)){ ctx.globalAlpha = 1 - a/(fd ?? .15); ctx.fillStyle = fc || '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } });
  if (s.glowOut){ const go = s.glowOut, a = clamp((lt - go.at)/(go.dur ?? 1)); if (a > 0){ const gr = ctx.createRadialGradient(W/2, H*.4, 0, W/2, H*.4, H*.8); gr.addColorStop(0, `rgba(255,236,190,${a})`); gr.addColorStop(1, `rgba(255,200,140,${a*.6})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); } }
}};
function isIn(obj, sc){ let p = obj; while (p){ if (p === sc) return true; p = p.parent; } return false; }
})();
