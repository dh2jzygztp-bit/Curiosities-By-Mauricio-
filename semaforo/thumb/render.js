const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch();
  for (const [m, w, h, f] of [['v', 1080, 1920, 'thumbnail_1080x1920.png'], ['h', 1280, 720, 'thumbnail_1280x720.png']]){
    const p = await b.newPage({viewport:{width:w, height:h}}); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('file://' + path.join(__dirname, 'thumb.html') + '?m=' + m); await p.waitForFunction(() => window.done === true);
    await p.screenshot({path:path.join(__dirname, f)}); await p.close(); }
  await b.close(); })();
