// node render_thumb.js   (from this folder)  -> thumb/thumbnail_1080x1920.jpg, thumb/thumbnail_1280x720.jpg
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const [mode, w, h] of [['v', 1080, 1920], ['h', 1280, 720]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => console.log('PAGEERROR:', e.message));
    await p.goto('file://' + path.resolve(__dirname, 'thumbnail.html') + '?mode=' + mode);
    await p.waitForFunction(() => window.ready === true);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(__dirname, 'thumb', `thumbnail_${w}x${h}.jpg`), type: 'jpeg', quality: 92 });
  }
  await b.close();
})();
