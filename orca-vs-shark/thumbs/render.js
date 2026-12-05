// node thumbs/render.js  → thumbnail_youtube.jpg (1280x720) and cover_tiktok.jpg (1080x1920)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const [v, w, h, out] of [['yt', 1280, 720, 'thumbnail_youtube.jpg'], ['tt', 1080, 1920, 'cover_tiktok.jpg']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto('file://' + path.join(__dirname, 'thumb.html') + '?v=' + v);
    await p.waitForFunction(() => window.ready === true);
    await p.screenshot({ path: path.join(__dirname, out), type: 'jpeg', quality: 93 }); console.log('→', out);
  }
  await b.close();
})();
