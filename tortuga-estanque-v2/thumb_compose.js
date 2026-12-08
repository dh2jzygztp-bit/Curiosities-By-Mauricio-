// Thumbnail composer: REAL frames of the video (no new drawings) + Anton text + panels + red arrow + the kit's Mauricio (shock / cheeks).
//   node tortuga-estanque-v2/thumb_compose.js <frames-dir> <out-dir>
// <frames-dir> must hold: baseB.png (giant turtle + glow, from glow_mask.py), crowd.jpg (video frame ~15.0 s, no captions), coin.jpg (frame ~16.7 s, no captions), baseB.png (giant turtle render, optional)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const KIT = path.resolve(__dirname, '../Mauricio-New-Plantels');
const [FR, OUT] = [path.resolve(process.argv[2]), path.resolve(process.argv[3])]; fs.mkdirSync(OUT, { recursive: true });
const url = p => 'file://' + p;
const html = `<!doctype html><meta charset=utf8><style>@font-face{font-family:Anton;src:url(${url(KIT + '/fonts/Anton.ttf')})}body{margin:0;background:#000}</style>
<canvas id=c></canvas><script src="${url(KIT + '/mauricio.js')}"></script><script>
const YEL = '#FFD21F', RED = '#E5252A';
const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function bg(c, W, H, img, sx, sy, sw, sh){ c.save(); c.filter = 'blur(16px) brightness(.5) saturate(1.5)'; c.drawImage(img, sx, sy, sw, sh, -40, -40, W + 80, H + 80); c.restore();
  let g = c.createRadialGradient(W/2, H*.52, Math.min(W, H)*.12, W/2, H*.52, Math.max(W, H)*.75); g.addColorStop(0, 'rgba(255,150,30,.62)'); g.addColorStop(.55, 'rgba(255,120,20,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
  g = c.createRadialGradient(W/2, H/2, Math.min(W, H)*.3, W/2, H/2, Math.max(W, H)*.72); g.addColorStop(0, 'rgba(0,30,8,0)'); g.addColorStop(1, 'rgba(0,28,6,.82)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function vig(c, W, H, a){ const g = c.createRadialGradient(W/2, H/2, Math.min(W, H)*.3, W/2, H/2, Math.max(W, H)*.72); g.addColorStop(0, 'rgba(0,30,8,0)'); g.addColorStop(1, 'rgba(0,28,6,' + a + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
// panel: white frame + black outline + soft shadow, image cropped from (sx,sy,sw,sh)
function panel(c, img, sx, sy, sw, sh, x, y, w, h, rot, fw = 16){ c.save(); c.translate(x + w/2, y + h/2); c.rotate(rot || 0);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 38; c.shadowOffsetY = 16; c.fillStyle = '#000'; rr(c, -w/2 - fw - 7, -h/2 - fw - 7, w + 2*fw + 14, h + 2*fw + 14, 18); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = '#fff'; rr(c, -w/2 - fw, -h/2 - fw, w + 2*fw, h + 2*fw, 12); c.fill();
  c.save(); rr(c, -w/2, -h/2, w, h, 4); c.clip(); c.drawImage(img, sx, sy, sw, sh, -w/2, -h/2, w, h); c.restore(); c.restore(); }
function arrow(c, x1, y1, x2, y2, th){ const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), hl = th*1.5, hw = th*1.35; c.save(); c.translate(x1, y1); c.rotate(a); c.lineJoin = 'round';
  const path = () => { c.beginPath(); c.moveTo(0, -th/2); c.lineTo(L - hl, -th/2); c.lineTo(L - hl, -hw); c.lineTo(L, 0); c.lineTo(L - hl, hw); c.lineTo(L - hl, th/2); c.lineTo(0, th/2); c.closePath(); };
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 24; c.shadowOffsetY = 10; path(); c.lineWidth = 26; c.strokeStyle = '#000'; c.stroke(); c.shadowColor = 'transparent'; c.fillStyle = RED; path(); c.fill();
  const g = c.createLinearGradient(0, -th/2, 0, th/2); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = g; path(); c.fill(); c.restore(); }
function word(c, txt, cx, top, maxW, maxH, align){ c.font = '100px Anton'; const m = c.measureText(txt); let size = Math.min(100*maxW/m.width, 100*maxH/(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
  c.font = size + 'px Anton'; const mm = c.measureText(txt), w = mm.width, h = mm.actualBoundingBoxAscent + mm.actualBoundingBoxDescent, x = align === 'left' ? cx : cx - w/2, y = top + mm.actualBoundingBoxAscent;
  c.save(); c.lineJoin = 'round'; c.miterLimit = 2; c.textBaseline = 'alphabetic'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 22; c.shadowOffsetY = 12; c.lineWidth = 50; c.strokeStyle = '#000'; c.strokeText(txt, x, y); c.shadowColor = 'transparent';
  c.fillStyle = YEL; c.fillText(txt, x, y); c.restore(); return {size, w, h, bottom: top + h}; }
function mau(c, x, y, u, rot){ const o = document.createElement('canvas'); o.width = 1600; o.height = 1600; const k = o.getContext('2d'); k.translate(800, 800); k.scale(u, u); k.rotate(rot || 0);
  const HND = {w:[235, 140], r:-.4, g:'open', f:true};           // open hands beside the face: face, eyes and mouth fully visible
  MAU.mauBust(k, 0, 0, 1, {t:0, expr:'shock', poseObj:{L:HND, R:HND}, cap:true}); c.save(); c.translate(x, y); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30; c.shadowOffsetY = 14;
  c.filter = 'drop-shadow(8px 0 0 #fff) drop-shadow(-8px 0 0 #fff) drop-shadow(0 8px 0 #fff) drop-shadow(0 -8px 0 #fff) drop-shadow(0 0 3px #000)'; c.drawImage(o, -800, -800); c.restore(); }
window.render = async (cfg) => { const cv = document.getElementById('c'); cv.width = cfg.W; cv.height = cfg.H; const c = cv.getContext('2d'); await document.fonts.load('100px Anton');
  const crowd = await load(cfg.crowd), coin = await load(cfg.coin), base = cfg.base ? await load(cfg.base) : null;
  // coin crop (tight): the coin and the tiny turtle fill almost the whole frame
  const CX = [300, 758, 580, 414];
  if (cfg.kind === 'V'){ bg(c, 1080, 1920, crowd, 0, 0, 1080, 1920);
    const t1 = word(c, 'TURTLE', 540, 30, 880, 300), t2 = word(c, 'INVASION', 540, t1.bottom + 40, 1010, 270);
    panel(c, crowd, 0, 150, 1080, 960, 90, 700, 900, 800, -.012, 18); panel(c, coin, ...CX, 52, 1478, 556, 397, -.055, 16);
    arrow(c, 485, 1560, 402, 1350, 62); mau(c, 840, 1625, .83, .04); }
  if (cfg.kind === 'H'){ bg(c, 1280, 720, crowd, 0, 330, 1080, 608);
    const t1 = word(c, 'TURTLE', 46, 34, 505, 190, 'left'), t2 = word(c, 'INVASION', 46, t1.bottom + 22, 520, 150, 'left');
    panel(c, crowd, 0, 200, 1080, 800, 640, 50, 600, 444, .012, 14); panel(c, coin, ...CX, 46, 410, 410, 292, -.06, 12);
    arrow(c, 470, 520, 680, 440, 52); mau(c, 1125, 625, .55, .04); }
  // B: ONE giant angry turtle with a soft glow (baked into base.png by glow_mask.py), the pond full of turtles behind
  if (cfg.kind === 'VB'){ c.save(); c.translate(548, 1205); c.scale(1.15, 1.15); c.translate(-548, -1145); c.drawImage(base, 0, 0, 1080, 1920); c.restore(); vig(c, 1080, 1920, .75); const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, 'rgba(0,25,5,.7)'); g.addColorStop(1, 'rgba(0,25,5,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 720);
    const t1 = word(c, 'TURTLE', 540, 30, 880, 300), t2 = word(c, 'INVASION', 540, t1.bottom + 40, 1010, 270);
    panel(c, coin, ...CX, 52, 1478, 556, 397, -.055, 16); arrow(c, 335, 1520, 372, 1318, 66); mau(c, 840, 1625, .83, .04); }
  if (cfg.kind === 'HB'){ c.drawImage(base, 0, 680, 1080, 608, 0, 0, 1280, 720); vig(c, 1280, 720, .7); const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(0,25,5,.7)'); g.addColorStop(1, 'rgba(0,25,5,0)'); c.fillStyle = g; c.fillRect(0, 0, 1280, 420);
    const t1 = word(c, 'TURTLE', 46, 30, 560, 200, 'left'), t2 = word(c, 'INVASION', 46, t1.bottom + 24, 600, 165, 'left');
    panel(c, coin, ...CX, 862, 38, 380, 271, .06, 12); arrow(c, 1005, 345, 905, 452, 50); mau(c, 1140, 635, .5, .04); }
  return true; };
</script>`;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const f = path.join(OUT, '_compose.html'); fs.writeFileSync(f, html); await pg.goto(url(f)); await pg.waitForTimeout(400);
  const jobs = [['V', 1080, 1920, 'thumb_vertical_A.png'], ['H', 1280, 720, 'thumb_horizontal_A.png']]; if (fs.existsSync(path.join(FR, 'baseB.png'))) jobs.push(['VB', 1080, 1920, 'thumb_vertical_B.png']); if (fs.existsSync(path.join(FR, 'baseB.png'))) jobs.push(['HB', 1280, 720, 'thumb_horizontal_B.png']);
  for (const [kind, W, H, name] of jobs){ await pg.setViewportSize({ width: W, height: H }); await pg.evaluate(cfg => window.render(cfg), { kind, W, H, crowd: url(path.join(FR, 'crowd.jpg')), coin: url(path.join(FR, 'coin.jpg')), base: url(path.join(FR, 'baseB.png')) });
    await pg.locator('#c').screenshot({ path: path.join(OUT, name) }); console.log('→', path.join(OUT, name)); }
  fs.unlinkSync(f); await b.close();
})();
