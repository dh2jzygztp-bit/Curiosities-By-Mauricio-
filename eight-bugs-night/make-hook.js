// make-hook.js: node make-hook.js  ->  hook.png, the first frame and the freeze at second 4 (drawn by hook.js inside the kit's page)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), KIT = path.resolve(__dirname, '..', 'Mauricio-New-Plantels');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => console.log(m.text()));
  await p.goto('file://' + KIT + '/player.html?render=1&v=../ear-roach/video.js'); await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.load('900 50px "Inter Display"')); await p.addScriptTag({ path: path.join(__dirname, 'hook.js') });
  const u = await p.evaluate(() => HOOK.strip().toDataURL('image/png')); fs.writeFileSync(path.join(__dirname, 'hook.png'), Buffer.from(u.split(',')[1], 'base64'));
  await b.close(); })();
