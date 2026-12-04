// Render still frames at given times: node tools/stills.js out/stills 1.5 9 14 ...
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const [dir, ...times] = process.argv.slice(2);
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('console:', m.text()));
  page.on('pageerror', e => console.log('PAGEERROR:', e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?render=1');
  await page.waitForFunction(() => window.ready === true);
  for (const t of times) {
    await page.evaluate(t => window.renderAt(t), +t);
    await page.screenshot({ path: path.join(dir, `t${String(t).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 85 });
  }
  await browser.close();
})();
