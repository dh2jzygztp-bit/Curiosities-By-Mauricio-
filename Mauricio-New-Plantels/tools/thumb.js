// node tools/thumb.js video.js out.png scene
const { chromium } = require('playwright'); const path = require('path');
(async () => { const [v, out, sc = 'thumb'] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'player.html') + '?render=1&v=' + v);
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await p.evaluate(() => Promise.all([document.fonts.load('100px "Luckiest Guy"'), ...(window.COVER || []).map(i => i.decode())]));   // window.COVER: pictures the scene draws (a 3D render)
  const err = await p.evaluate(sc => { try { const c = document.querySelector('canvas').getContext('2d'); c.save(); c.clearRect(0, 0, 1080, 1920); ANI.scenes[sc](c, 2, 2, .5, {}, null, {talk: 0, blink: 0, expr: 'wow', pose: 'idle'}); c.restore(); return ''; } catch (e) { return e.stack.slice(0, 400); } }, sc);
  if (err) console.log('ERR', err);
  await p.locator('canvas').screenshot({ path: out }); await b.close(); })();
