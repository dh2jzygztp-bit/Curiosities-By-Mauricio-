// Thumbnail for "You Are Warren Buffett": the video's own 3D stage (thumb.js) — Buffett pointing up at "99% / AFTER 50" in lights.
// This only finishes the two renders: a warm glow behind him, a dark vignette, and the 16:9 crop of the wide framing.
//   node thumb_compose.js        (needs thumb_src/stage_v.png and thumb_src/stage_h.png, see thumb.js)
//   → out/thumbnail_vertical_1080x1920.png, out/thumbnail_horizontal_1280x720.png
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const SRC = path.join(__dirname, 'thumb_src'), OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const url = p => 'file://' + p;
const html = `<!doctype html><meta charset=utf8><body style="margin:0;background:#000"><canvas id=c></canvas><script>
const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
function glow(c, x, y, r, a){ const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,200,80,' + a + ')'); g.addColorStop(1, 'rgba(255,170,40,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalCompositeOperation = 'source-over'; }
function vig(c, W, H, a){ const g = c.createRadialGradient(W/2, H*.48, Math.min(W, H)*.35, W/2, H*.48, Math.max(W, H)*.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + a + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
window.render = async (kind, src) => { const img = await load(src), cv = document.getElementById('c'), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
  if (kind === 'V'){ cv.width = 1080; cv.height = 1920; c.drawImage(img, 0, 0); glow(c, 470, 1450, 560, .22); vig(c, 1080, 1920, .55); }
  if (kind === 'H'){ cv.width = 1280; cv.height = 720; c.drawImage(img, 0, 690, 1080, 608, 0, 0, 1280, 720); glow(c, 420, 560, 420, .2); vig(c, 1280, 720, .5); }
  return true; };
</script>`;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const f = path.join(OUT, '_compose.html'); fs.writeFileSync(f, html); await pg.goto(url(f));
  for (const [kind, W, H, src, name] of [['V', 1080, 1920, 'stage_v.png', 'thumbnail_vertical_1080x1920.png'], ['H', 1280, 720, 'stage_h.png', 'thumbnail_horizontal_1280x720.png']]){
    await pg.setViewportSize({ width: W, height: H }); await pg.evaluate(([k, s]) => window.render(k, s), [kind, url(path.join(SRC, src))]);
    await pg.locator('#c').screenshot({ path: path.join(OUT, name) }); console.log('→', path.join(OUT, name)); }
  fs.unlinkSync(f); await b.close();
})();
