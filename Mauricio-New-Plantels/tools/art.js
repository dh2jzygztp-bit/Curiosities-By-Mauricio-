// Draw one animals.js scene to a PNG:  node tools/art.js horseHead out.png [t]
const { chromium } = require('playwright'); const path = require('path');
(async () => { const [name, out, t = '1'] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'player.html') + '?render=1&v=../horse-art/video.js');
  await p.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  await p.evaluate(([n, t]) => { const c = document.querySelector('canvas').getContext('2d'); c.save(); c.clearRect(0, 0, 1080, 1920); ANI.scenes[n](c, +t, +t, .5, {}); c.restore(); }, [name, t]);
  await p.locator('canvas').screenshot({ path: out }); await b.close(); })();
