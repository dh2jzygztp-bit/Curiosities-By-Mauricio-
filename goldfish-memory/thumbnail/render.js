// Render the thumbnails as PNG at full sharpness:  node ../goldfish-memory/thumbnail/render.js  (from Mauricio-New-Plantels)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const KIT = path.resolve(__dirname, '../../Mauricio-New-Plantels'), OUT = __dirname;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + path.join(KIT, 'player.html') + '?render=1&v=' + encodeURIComponent('../goldfish-memory/video.js'));
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await p.addScriptTag({ path: path.join(OUT, 'thumb.js') });
  for (const [w, h] of [[1080, 1920], [1280, 720]]) {
    const url = await p.evaluate(([w, h]) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; drawThumb(cv.getContext('2d'), w, h); return cv.toDataURL('image/png'); }, [w, h]);
    const file = path.join(OUT, `thumb_${w}x${h}.png`); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(file, (fs.statSync(file).size/1e6).toFixed(2), 'MB');
  }
  console.log(JSON.stringify(await p.evaluate(() => window.THUMB_MARGINS)));
  await b.close();
})();
