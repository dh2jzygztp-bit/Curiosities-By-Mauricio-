// make.js: draws the channel banner (YouTube channel art) with the characters of the kit.
//   node make.js            -> banner.png (2560x1440, the file to upload) and preview.jpg (how phones, computers and TVs crop it)
// YouTube shows only a part of the picture on each screen: phones 1546x423 in the middle, computers 2560x423, TVs everything.
// So the title, Mauricio's face and the T. rex's face stay inside x 507-2053, y 509-931 (SAFE).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const KIT = path.resolve(__dirname, '..', 'Mauricio-New-Plantels'), out = process.argv[2] || __dirname, only = process.argv[3];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => console.log(m.text()));
  await p.goto('file://' + KIT + '/player.html?render=1&v=../mosquito-bite/video.js');
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.load('100px "Luckiest Guy"'));
  await p.addScriptTag({ path: path.join(__dirname, 'banner.js') });
  const get = (what, type, q) => p.evaluate(([w, t, k]) => BANNER[w]().toDataURL(t, k), [what, type, q]);
  const put = (f, url) => { fs.writeFileSync(path.join(out, f), Buffer.from(url.split(',')[1], 'base64')); console.log(f, Math.round(fs.statSync(path.join(out, f)).size/1024) + ' KB'); };
  if (only !== 'preview') put('banner.png', await get('draw', 'image/png')); console.log(await p.evaluate(() => BANNER.boxes()));
  put('preview.jpg', await get('preview', 'image/jpeg', .92));
  await b.close(); })();
