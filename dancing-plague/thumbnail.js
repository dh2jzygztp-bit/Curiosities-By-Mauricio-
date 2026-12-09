// Dancing Plague: the custom cover, drawn with the kit (sets, cast, Mauricio rig), no image tools.
//   cd ../Mauricio-New-Plantels && node ../dancing-plague/thumbnail.js          (both)
//   node ../dancing-plague/thumbnail.js cover | wide                            (one)
// Writes thumbnail.jpg (1080x1920, the Shorts cover) and thumbnail_16x9.jpg (1280x720), JPEG quality 92.
// A night Strasbourg square lit by torches: Troffea dancing in red shoes in the middle, the crowd fading into the
// dark behind her, the cathedral spire against the sky, Mauricio shocked in the corner, "CAN'T STOP" on top.
// Depth comes from layers, scale, haze, torch falloff and a vignette. Nothing that matters is blurred.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const KIT = path.resolve(__dirname, '..', 'Mauricio-New-Plantels');
const LIBS = ['mauricio.js', 'cast.js', 'fx.js', 'sets.js', 'templates.js'];

// One composition per format, in world coordinates (the video's street: the ground line is at y 1180).
//   cam [focus x, focus y, zoom] · rows: the crowd, back to front · torches [x, foot y, pole height]
//   sky [y where the purple glow is strongest, y where it ends] (frame pixels) · vig [x, y, r0, r1, alpha] (frame pixels)
const FORMATS = {
  cover: {
    file: 'thumbnail.jpg', W: 1080, H: 1920, cam: [540, 960, 1],
    set: { seed: 5, spire: 830, spireS: .95, moonX: -999 },
    sky: [290, 470], moon: [140, 150, 64],
    rows: [
      { y: 1200, s: .34, n: 15, x: [-40, 1120] },
      { y: 1255, s: .41, n: 13, x: [-50, 1130] },
      { y: 1325, s: .5, n: 11, x: [-60, 1140] },
      { y: 1420, s: .61, n: 8, x: [-80, 1160], skip: [[540, 300]] },
      { y: 1530, s: .74, n: 6, x: [-120, 1200], skip: [[540, 330], [980, 260]] },
    ],
    torches: [[150, 1395, 485], [935, 1395, 485]],
    her: { x: 540, y: 1625, s: 1.58 },
    mau: { x: 965, y: 1720, s: 1.02 },
    words: { y: 462, size: 290, maxW: 1000 },
    vig: [540, 1080, 300, 1150, .9],
  },
  wide: {
    file: 'thumbnail_16x9.jpg', W: 1280, H: 720, cam: [600, 990, .45],
    set: { seed: 5, spire: null, moonX: -999 },   // at this width the houses fill the top: no sky to show
    rows: [
      { y: 1200, s: .34, n: 30, x: [-900, 2100] },
      { y: 1255, s: .41, n: 26, x: [-900, 2100] },
      { y: 1325, s: .5, n: 22, x: [-900, 2100] },
      { y: 1420, s: .61, n: 16, x: [-900, 2100], skip: [[600, 300]] },
      { y: 1530, s: .74, n: 12, x: [-900, 2100], skip: [[600, 330], [1690, 420]] },
    ],
    torches: [[140, 1395, 485], [1060, 1395, 485]],
    her: { x: 600, y: 1625, s: 1.58 },
    mau: { x: 1690, y: 1540, s: 1.75 },
    words: { y: 127, size: 160, maxW: 1150 },
    vig: [640, 430, 160, 720, .9], haze: 1.4,
  },
};

// runs in the page: draws one format and returns it as a JPEG data URL
async function draw(F) {
  await document.fonts.load('400 200px Anton');
  const { W, H, OL, FONT_T, text, fitSize, rng, TAU } = FX;
  const T = 2.19;   // a frozen moment of the dance
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
  const c = cv.getContext('2d');
  const [fx, fy, z] = F.cam;
  const cam = ctx => { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-fx, -fy); };
  const sx = v => (v - fx) * z + W / 2, sy = v => (v - fy) * z + H / 2;   // world -> frame
  const layer = () => { const o = document.createElement('canvas'); o.width = W; o.height = H; return o; };
  const fill = (ctx, col, op = 'source-over') => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); };
  const glowAt = (ctx, x, y, r, col, op = 'lighter') => { ctx.save(); ctx.globalCompositeOperation = op; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); };
  // a light band on the side of a shape that faces a light: pixels inside the shape (past its outline, d1)
  // whose neighbour d2 away toward the light is outside it
  const band = (A, ux, uy, d1, d2, col) => {
    const R = layer(), r = R.getContext('2d');
    r.drawImage(A, ux * d1, uy * d1); r.globalCompositeOperation = 'destination-out'; r.drawImage(A, ux * d2, uy * d2);
    r.globalCompositeOperation = 'destination-in'; r.drawImage(A, 0, 0);
    r.globalCompositeOperation = 'source-in'; r.fillStyle = col; r.fillRect(0, 0, W, H);
    return R;
  };
  // a character on its own layer: tinted, then warm torch rim light, then onto the picture
  const rimLit = (drawFn, k, rims, tint) => {
    const A = layer(), a = A.getContext('2d'); a.save(); cam(a); drawFn(a); a.restore();
    if (tint) fill(a, tint, 'source-atop');
    const bands = rims.map(([ux, uy, col]) => band(A, ux, uy, 6.5 * k, 15 * k, col));
    rims.forEach(([, , , alpha], i) => { a.save(); a.globalAlpha = alpha; a.globalCompositeOperation = 'screen'; a.drawImage(bands[i], 0, 0); a.restore(); });
    c.drawImage(A, 0, 0);
  };
  const B = { type: 'street', light: 'night', onlookers: .55, garland: false, ...F.set, _cam: { fx, fy, z } };
  const setLayer = o => { const L = layer(), x = L.getContext('2d'); x.save(); cam(x); FX.bg(x, T, o); x.restore(); return L; };

  // 1 · the night street (sky, houses with torch-lit windows, cobbles), sunk into the dark
  const S1 = setLayer(B), S2 = setLayer({ ...B, spire: null });
  c.drawImage(S2, 0, 0);
  fill(c, 'rgba(6,8,30,.4)');
  // the cathedral's visible pixels in the sky band (where the set with the spire differs from the one without):
  // drawn in step 6 as a dark silhouette with a thin edge of moonlight (lower down, people stand in front of it)
  const d1 = S1.getContext('2d').getImageData(0, 0, W, H).data, d2 = S2.getContext('2d').getImageData(0, 0, W, H).data;
  const Mk = layer(), mk = Mk.getContext('2d'), md = mk.createImageData(W, H);
  for (let i = 0, n = (F.sky ? F.sky[1] : 0) * W * 4; i < n; i += 4) if (Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2]) > 12) { md.data[i] = 15; md.data[i + 1] = 11; md.data[i + 2] = 36; md.data[i + 3] = 255; }
  mk.putImageData(md, 0, 0);

  // 2 · the crowd, back to front: every row is hazed over (darker, greyer) before the nearer one is drawn
  const r = rng(31 * 977 + 3), DANCES = ['wild', 'jig', 'twirl', 'sway', 'flail', 'stomp', 'wild', 'sway'], EX = ['manic', 'joy', 'manic', 'wow', 'dizzy'];
  const torchAt = (x, yb, h) => {
    c.save(); cam(c); c.lineCap = 'round';
    c.strokeStyle = OL; c.lineWidth = 18; c.beginPath(); c.moveTo(x, yb); c.lineTo(x, yb - h); c.stroke();
    c.strokeStyle = '#4A3020'; c.lineWidth = 9; c.stroke();
    c.fillStyle = '#3A2A1C'; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 26, yb - h); c.lineTo(x + 26, yb - h); c.lineTo(x + 16, yb - h + 40); c.lineTo(x - 16, yb - h + 40); c.closePath(); c.fill(); c.stroke();
    c.restore(); flame(x, yb, h);
  };
  const flame = (x, yb, h) => {
    c.save(); cam(c);
    glowAt(c, x, yb - h - 50, 380, 'rgba(255,140,50,.30)');
    glowAt(c, x, yb - h - 50, 150, 'rgba(255,200,120,.28)');
    SETS.torchFlame(c, x, yb - h + 2, T, 1.55);
    c.restore();
  };
  F.rows.forEach((row, ri) => {
    const [x0, x1] = row.x, step = (x1 - x0) / row.n;
    c.save(); cam(c);
    for (let i = 0; i < row.n; i++) {
      const x = x0 + step * (i + .5) + (r() - .5) * step * .55, y = row.y + (r() - .5) * 24;
      const spec = CAST.folkRandom(31000 + ri * 100 + i), style = DANCES[Math.floor(r() * 8)], ph = r() * TAU, sp = .82 + r() * .4, expr = EX[Math.floor(r() * 5)], flip = r() < .5, s = row.s * (.92 + r() * .16);
      if ((row.skip || []).some(([sx0, sr]) => Math.abs(x - sx0) < sr)) continue;
      CAST.toon(c, spec, x, y, s, { ...CAST.dance(style, T, ph, sp, 1), t: T, expr, flip });
    }
    c.restore();
    fill(c, 'rgba(70,70,100,.22)', 'saturation');
    fill(c, `rgba(8,10,34,${Math.min(.8, ([.4, .34, .3, .26, .3][ri] ?? .3)*(F.haze ?? 1))})`);
    if (ri === 2) F.torches.forEach(([x, yb, h]) => torchAt(x, yb, h));
  });
  F.torches.forEach(([x, yb, h]) => flame(x, yb, h));

  // 3 · Troffea: torchlight pooled on the cobbles at her feet and behind her, warm rim light on both sides
  const Hr = F.her, k = z * Hr.s / 1.58;
  glowAt(c, sx(Hr.x), sy(Hr.y - 560 * Hr.s), 420 * z * Hr.s, 'rgba(255,150,60,.26)');
  c.save(); c.translate(sx(Hr.x), sy(Hr.y)); c.scale(1, .3); glowAt(c, 0, 0, 300 * z * Hr.s, 'rgba(255,170,80,.45)'); c.restore();
  c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(sx(Hr.x + 10), sy(Hr.y + 8), 150 * z * Hr.s, 20 * z * Hr.s, 0, 0, TAU); c.fill(); c.restore();
  rimLit(a => CAST.toon(a, 'troffea', Hr.x, Hr.y, Hr.s, { ...CAST.dance('wild', T, 0, 1, 1), armL: [2.35, .45], armR: [2.5, -.45], legL: [.7, -.3], legR: [.12, 0], bob: -22, tilt: .06, lean: -.05, swirl: .6, t: T, expr: 'manic', redShoes: true, noShadow: true }),
    k, [[1, 0, '#FFB050', .95], [-1, 0, '#FF8A30', .85], [0, 1, '#FFD08A', .5]], 'rgba(255,150,60,.07)');

  // 4 · Mauricio in the foreground, shocked, half out of the frame, in shadow with a torch rim
  const M = F.mau;
  rimLit(a => { a.filter = 'brightness(.92)'; MAU.mauBust(a, M.x, M.y, M.s, { t: .4, expr: 'shock', pose: 'cheeks', lean: -.08 }); a.filter = 'none'; },
    z * M.s / 1.02, [[1, 0, '#FFB45A', .9], [0, 1, '#FFC27A', .45]], 'rgba(16,16,52,.12)');

  // 5 · vignette: the frame falls off into the dark around her
  const [vx, vy, r0, r1, va] = F.vig, g = c.createRadialGradient(vx, vy, r0, vx, vy, r1);
  g.addColorStop(0, 'rgba(4,3,16,0)'); g.addColorStop(1, `rgba(4,3,16,${va})`); c.fillStyle = g; c.fillRect(0, 0, W, H);

  // 6 · the sky, over the vignette: deep blue turning purple toward the roofs, the spire against it, the moon
  if (F.sky) {
    const [sk1, sk2] = F.sky, g0 = c.createLinearGradient(0, 0, 0, sk2);
    g0.addColorStop(0, 'rgba(26,26,84,1)'); g0.addColorStop(sk1 / sk2, 'rgba(86,46,140,1)'); g0.addColorStop(1, 'rgba(86,46,140,0)');
    c.save(); c.globalCompositeOperation = 'lighten'; c.fillStyle = g0; c.fillRect(0, 0, W, sk2); c.restore();
  }
  c.drawImage(Mk, 0, 0);
  c.save(); c.globalAlpha = .7; c.drawImage(band(Mk, 1, .4, 0, 3, '#8C78C8'), 0, 0); c.restore();
  if (F.moon) {   // the moon, crisp, with a soft halo
    const [mx, my, mr] = F.moon;
    glowAt(c, mx, my, mr * 3.4, 'rgba(255,240,200,.22)');
    c.save(); c.fillStyle = '#FFF3CF'; c.strokeStyle = OL; c.lineWidth = 5; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(190,175,135,.5)'; for (const [x, y, rr] of [[-.3, -.2, .22], [.28, .24, .16], [.2, -.36, .1]]) { c.beginPath(); c.arc(mx + x * mr, my + y * mr, rr * mr, 0, TAU); c.fill(); }
    c.restore();
  }

  // 7 · the two words: one colour, thick dark outline and a hard shadow
  const Wd = F.words, str = "CAN'T STOP", size = fitSize(c, str, Wd.size, Wd.maxW, FONT_T, 400);
  text(c, str, W / 2 + size * .035, Wd.y + size * .065, size, { font: FONT_T, weight: 400, color: '#0B0618', stroke: '#0B0618', strokeW: size * .16, rot: -.035, ls: 3 });
  text(c, str, W / 2, Wd.y, size, { font: FONT_T, weight: 400, color: '#FFE14D', stroke: OL, strokeW: size * .13, rot: -.035, ls: 3 });
  return cv.toDataURL('image/jpeg', .92);
}

(async () => {
  const browser = await chromium.launch();
  const only = process.argv[2];
  for (const [key, F] of Object.entries(FORMATS)) {
    if (only && only !== key) continue;
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    page.on('pageerror', e => console.log('PAGEERROR:', e.message));
    // the kit is served from memory, with fx.js set to this format's frame size
    await page.route('http://thumb.local/**', route => {
      const p = new URL(route.request().url()).pathname.slice(1);
      if (p === 'index.html') return route.fulfill({ contentType: 'text/html', body:
        `<!doctype html><style>@font-face{font-family:'Anton';src:url(kit/fonts/Anton.ttf)}@font-face{font-family:'Inter Display';src:url(kit/fonts/InterDisplay-Black.otf);font-weight:900}body{margin:0;background:#000}</style>` +
        LIBS.map(f => `<script src="kit/${f}"></script>`).join('') });
      let body = fs.readFileSync(path.join(KIT, p.replace(/^kit\//, '')));
      if (p === 'kit/fx.js') body = body.toString().replace('const W = 1080, H = 1920', `const W = ${F.W}, H = ${F.H}`);
      route.fulfill({ body, contentType: p.endsWith('.js') ? 'application/javascript' : 'font/ttf' });
    });
    await page.goto('http://thumb.local/index.html');
    const url = await page.evaluate(draw, F);
    const out = path.join(__dirname, F.file);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('→', out, (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
    await page.close();
  }
  await browser.close();
})();
