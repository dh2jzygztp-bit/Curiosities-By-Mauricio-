// Screenshot any page: node tools/shot.js <path?query> <out.png> [scale]
const { chromium } = require('playwright'); const { serve } = require('./serve');
(async () => { const [url, out] = process.argv.slice(2); const srv = await serve();
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/${url}`); await p.waitForFunction(() => window.ready === true, { timeout: 120000 });
  await p.screenshot({ path: out }); await b.close(); srv.close(); })();
