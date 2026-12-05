// node thumbs/render.js  → thumbs/cover_vs.jpg (1080x1920 cover for YouTube Shorts and TikTok)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + path.join(__dirname, 'thumb.html'));
  await p.waitForFunction(() => window.ready === true);
  await p.screenshot({ path: path.join(__dirname, 'cover_vs.jpg'), type: 'jpeg', quality: 93 }); console.log('→ cover_vs.jpg');
  await b.close();
})();
