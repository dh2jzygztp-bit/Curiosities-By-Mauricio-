// Render a one-shot video script as a TRANSPARENT 1080×1920 PNG (the canvas is read straight from the player).
//   cd Mauricio-New-Plantels
//   node ../rabbits-australia/thumbnail/render_mau.js ../rabbits-australia/thumbnail.js ../rabbits-australia/thumbnail/mauricio.png ['{"s":2.0}']
// The optional 3rd argument is JSON for window.THUMB_P (pose overrides read by thumb.js).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [video, out, params] = process.argv.slice(2);
  if (!video || !out) { console.log('usage: node render_mau.js <video.js> <out.png> [\'{"s":2.0}\']'); process.exit(1); }
  const kit = path.resolve(__dirname, '../../Mauricio-New-Plantels');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('PAGEERROR:', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  if (params) await page.addInitScript(p => { window.THUMB_P = JSON.parse(p); }, params);
  const relVideo = path.relative(kit, path.resolve(video)).split(path.sep).join('/');
  await page.goto('file://' + path.join(kit, 'player.html') + '?render=1&v=' + encodeURIComponent(relVideo));
  await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  await page.evaluate(() => window.renderAt(0.5));
  const data = await page.evaluate(() => document.getElementById('c').toDataURL('image/png'));
  fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  await browser.close();
  console.log('wrote', out);
})();
