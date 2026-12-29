// node body-lights/make-thumbnail-eyes.js  ->  body-lights/thumbnail-eyes.jpg (1280x720)
// The character of the vidIQ picture ("el personaje esta perfecto"), closer, without the light on the chest: the warning light is now his eyes, number six of the video and its first sentence.
// White background, as the user asked; the blue one: node make-thumbnail-eyes.js '{"bg":"blue"}' other.jpg
// thumb-eyes/: head.png (hair and face, no pupils), words-white.png, words.png and back.jpg (the last two for the blue one) are cut from that picture; the eyes, the teeth, the clothes and the light are drawn here.
const { chromium } = require('playwright'); const fs = require('fs'); const D = __dirname + '/thumb-eyes/'; const url = f => `data:image/${f.endsWith('jpg') ? 'jpeg' : 'png'};base64,` + fs.readFileSync(D + f).toString('base64');
const O = Object.assign({ z: 1.36, hx: 948, hy: 322, tz: .87, tx: 14, ty: 116, dim: 0, pr: 15.5, lookx: 0, looky: 0, glow: 1.15, y0: '#FFF04A', y1: '#FFC400', eye: 1.04, bg: 'white', rim: '#FFC93A', rimA: .85, halo: 0 }, JSON.parse(process.argv[2] || '{}')), OUT = process.argv[3] || __dirname + '/thumbnail-eyes.jpg';
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => console.log(m.text()));
  await p.setContent('<body style="margin:0;background:#000"></body>');
  await p.evaluate(async ({ I, O }) => { const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }; const head = await img(I.head), words = await img(I.words), wordsW = await img(I.wordsW), back = await img(I.back), white = O.bg === 'white'; const TAU = Math.PI*2, OL = '#0B0808';
    const mk = () => { const v = document.createElement('canvas'); v.width = 1280; v.height = 720; const c = v.getContext('2d'); c.imageSmoothingQuality = 'high'; c.lineJoin = c.lineCap = 'round'; return [v, c]; };
    const [cv, c] = mk(); document.body.appendChild(cv); if (white){ c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 1280, 720); } else c.drawImage(back, 0, 0);
    const T = q => q.setTransform(O.z, 0, 0, O.z, O.hx - 942*O.z, O.hy - 252*O.z);
    // ---- the character, on its own layer
    const [pv, q] = mk(); T(q);
    { // body: green jacket and white shirt, the ones Mauricio wears in the video
      const G = '#2C6247', GD = '#214B37', GL = '#3D7A5B', st = (w = 9) => { q.lineWidth = w; q.strokeStyle = OL; q.stroke(); };
      const jacket = () => { q.beginPath(); q.moveTo(872, 430); q.bezierCurveTo(800, 462, 738, 478, 702, 520); q.bezierCurveTo(672, 560, 660, 640, 652, 760); q.lineTo(1262, 760); q.bezierCurveTo(1256, 640, 1238, 552, 1200, 508); q.bezierCurveTo(1160, 468, 1092, 454, 1020, 430); q.closePath(); };
      jacket(); q.fillStyle = G; q.fill(); q.save(); jacket(); q.clip(); q.fillStyle = GD; q.beginPath(); q.moveTo(1150, 440); q.bezierCurveTo(1206, 520, 1214, 600, 1210, 760); q.lineTo(1290, 760); q.lineTo(1290, 440); q.closePath(); q.fill();
      q.fillStyle = GL; q.beginPath(); q.ellipse(748, 512, 40, 11, -.62, 0, TAU); q.fill(); q.restore(); jacket(); st();
      q.beginPath(); q.moveTo(862, 440); q.lineTo(950, 594); q.lineTo(1040, 440); q.closePath(); q.fillStyle = '#E9ECF6'; q.fill(); q.save(); q.clip(); const g = q.createLinearGradient(0, 462, 0, 520); g.addColorStop(0, 'rgba(60,66,110,.62)'); g.addColorStop(1, 'rgba(60,66,110,0)'); q.fillStyle = g; q.fillRect(860, 440, 190, 160); q.restore();
      for (const L of [[[866, 440], [822, 464], [846, 520], [812, 528], [944, 660], [950, 590]], [[1036, 440], [1080, 462], [1058, 518], [1092, 526], [956, 660], [950, 590]]]){ q.beginPath(); L.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); q.fillStyle = GD; q.fill(); st(8); }
      // the head's shadow on the clothes
      q.save(); q.globalCompositeOperation = 'source-atop'; q.filter = 'blur(7px)'; q.fillStyle = 'rgba(8,14,30,.5)'; q.beginPath(); q.arc(942, 268, 222, 0, TAU); q.fill(); q.restore(); }
    // head
    q.save(); T(q); q.drawImage(head, 640, 0, 580, 480); q.restore();
    const E = [[830, 325, 52.5*O.eye], [1004.5, 297.5, 60.5*O.eye]];
    { // a face in the dark: the only light comes from the eyes
      const [fv, f] = mk(); T(f); f.drawImage(head, 640, 0, 580, 480); f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = `rgba(16,24,66,${O.dim})`; f.fillRect(0, 0, 1280, 720); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.drawImage(fv, 0, 0); q.restore(); }
    // outline of the face again, clean
    { const EDGE = [[3, 217.5], [20, 218], [35, 219], [50, 217.5], [65, 215.5], [80, 214], [95, 214.5], [110, 217], [125, 221.5], [140, 225], [155, 226], [164, 226]]; const P = EDGE.map(([a, r]) => [942 + (r - 5)*Math.cos(a*TAU/360), 252 + (r - 5)*Math.sin(a*TAU/360)]); q.beginPath(); q.moveTo(...P[0]); for (let i = 0; i < P.length - 1; i++){ const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; q.bezierCurveTo(b[0] + (d[0] - a[0])/6, b[1] + (d[1] - a[1])/6, d[0] - (e[0] - b[0])/6, d[1] - (e[1] - b[1])/6, d[0], d[1]); } q.lineWidth = 10.5; q.strokeStyle = OL; q.stroke(); }
    // the teeth again: the picture came with a broken one
    { const M = [[890.5, 415.5], [893, 410], [904, 404], [916, 398.5], [933.5, 389.2], [951, 381], [966, 375.5], [978, 373], [990, 372.5], [1004.5, 375], [1016, 379.8], [1025, 388], [1029.5, 399.5], [1029, 409], [1025.5, 415], [1019, 419], [1010, 420.2], [990, 420.2], [970, 421.2], [954, 423.3], [939, 428.3], [924, 433.3], [912.5, 436.2], [906, 435.8], [900, 431.5], [894, 423.5]]; const n = M.length, path = () => { q.beginPath(); q.moveTo((M[0][0] + M[n-1][0])/2, (M[0][1] + M[n-1][1])/2); for (let i = 0; i < n; i++){ const a = M[i], b = M[(i + 1) % n]; q.quadraticCurveTo(a[0], a[1], (a[0] + b[0])/2, (a[1] + b[1])/2); } q.closePath(); };
      path(); q.fillStyle = '#FFFFFF'; q.fill(); q.save(); path(); q.clip(); q.strokeStyle = 'rgba(150,146,190,.42)'; q.lineWidth = 15; q.beginPath(); M.slice(1, 13).forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); q.strokeStyle = OL; q.lineWidth = 4.6; for (const [x1, y1, x2, y2] of [[902, 398, 920, 440], [934, 382, 952, 430], [967, 368, 984, 428], [1000, 366, 1011, 428]]){ q.beginPath(); q.moveTo(x1, y1); q.lineTo(x2, y2); q.stroke(); } q.restore(); path(); q.lineWidth = 7; q.strokeStyle = OL; q.stroke(); }
    // light of the eyes on the skin
    { const [lv, l] = mk(); T(l); for (const [x, y, r] of E){ const g = l.createRadialGradient(x, y, r*.9, x, y, r*2.15); g.addColorStop(0, `rgba(255,226,60,${.62*O.glow})`); g.addColorStop(.45, `rgba(255,230,90,${.26*O.glow})`); g.addColorStop(1, 'rgba(255,232,110,0)'); l.fillStyle = g; l.fillRect(x - r*2.2, y - r*2.2, r*4.4, r*4.4); }
      l.globalCompositeOperation = 'destination-in'; l.fillStyle = '#000'; l.beginPath(); l.arc(940, 252, 207, 0, TAU); l.fill(); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'multiply'; q.drawImage(lv, 0, 0); q.restore(); }   // multiply: the black lines stay black
    // eyes
    for (const [x, y, r] of E){ const g = q.createRadialGradient(x - r*.1, y - r*.12, r*.1, x, y, r); g.addColorStop(0, O.y0); g.addColorStop(.62, O.y0); g.addColorStop(1, O.y1); q.beginPath(); q.arc(x, y, r, 0, TAU); q.fillStyle = g; q.fill();
      q.beginPath(); q.arc(x, y, r + 2.6, 0, TAU); q.arc(x + 1.2, y + 1.8, r - 2.2, 0, TAU, true); q.fillStyle = OL; q.fill('evenodd');
      const px = x + O.lookx, py = y + O.looky, pr = O.pr*r/57; q.beginPath(); q.arc(px, py, pr, 0, TAU); q.fillStyle = OL; q.fill(); q.beginPath(); q.arc(px + pr*.32, py - pr*.36, pr*.3, 0, TAU); q.fillStyle = '#FFFFFF'; q.fill(); }
    if (white){   // ---- on white: nothing behind him but a soft shadow (and, with halo, a little of the light)
      const [sv, s] = mk(); s.filter = 'blur(26px)'; s.globalAlpha = .34; s.drawImage(pv, -6, 12); s.filter = 'none'; s.globalAlpha = 1; s.globalCompositeOperation = 'source-in'; s.fillStyle = '#5B6478'; s.fillRect(0, 0, 1280, 720); c.drawImage(sv, 0, 0);
      if (O.halo){ const [hv, h] = mk(); for (const [bl, al] of [[46, .9], [18, .8]]){ h.filter = `blur(${bl}px)`; h.globalAlpha = al; h.drawImage(pv, 0, 0); h.drawImage(pv, 0, 0); } h.filter = 'none'; h.globalAlpha = 1; h.globalCompositeOperation = 'source-in'; h.fillStyle = '#FFD93A'; h.fillRect(0, 0, 1280, 720); c.globalAlpha = O.halo; c.drawImage(hv, 0, 0); c.globalAlpha = 1; }
      c.save(); c.translate(O.tx - 14*O.tz, O.ty - 14*O.tz); c.scale(O.tz/2, O.tz/2); c.drawImage(wordsW, 0, 0); c.restore(); c.drawImage(pv, 0, 0); return; }
    // ---- the light round him
    const [gv, g2] = mk(); for (const [bl, al] of [[40, .9], [16, .85]]){ g2.filter = `blur(${bl}px)`; g2.globalAlpha = al; g2.drawImage(pv, 0, 0); g2.drawImage(pv, 0, 0); } g2.filter = 'none'; g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-in'; g2.fillStyle = O.rim; g2.fillRect(0, 0, 1280, 720);
    c.globalAlpha = O.rimA; c.drawImage(gv, 0, 0); c.globalAlpha = 1;
    c.save(); c.translate(O.tx, O.ty); c.scale(O.tz, O.tz); c.drawImage(words, 0, 0); c.restore(); c.drawImage(pv, 0, 0);
  }, { I: { head: url('head.png'), words: url('words.png'), wordsW: url('words-white.png'), back: url('back.jpg') }, O });
  await p.screenshot(Object.assign({ path: OUT }, OUT.endsWith('jpg') ? { type: 'jpeg', quality: 95 } : {})); await b.close(); })();
