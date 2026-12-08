// Render ONE frame of a video script as a PNG (thumbnails).   node tools/thumb.js ../video/thumb.js ../video/out/thumbnail.png [seconds]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  const [video, out, t = '0.3'] = process.argv.slice(2);
  if (!video || !out) { console.log('usage: node tools/thumb.js <video.js> <out.png> [seconds]'); process.exit(1); }
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('PAGEERROR:', e.message));
  const rel = path.relative(path.resolve(__dirname, '..'), path.resolve(video)).split(path.sep).join('/');
  await page.goto('file://' + path.resolve(__dirname, '..', 'player.html') + '?render=1&v=' + encodeURIComponent(rel));
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await page.evaluate(() => window.warmUp && window.warmUp());
  await page.evaluate(t => window.renderAt(t), +t);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  await page.screenshot({ path: out, type: 'png' }); await browser.close(); console.log('→', out);
})();
