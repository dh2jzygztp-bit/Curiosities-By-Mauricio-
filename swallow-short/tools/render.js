// Render a frame range to an H.264 segment: node tools/render.js <startFrame> <endFrame> <out.mp4>
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const { serve } = require('./serve');
const FPS = 30;
(async () => {
  const [a, b, out] = process.argv.slice(2); const srv = await serve();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGEERROR:', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?render=1`);
  await page.waitForFunction(() => window.ready === true, { timeout: 300000 });
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = +a; f < +b; f++) {
    await page.evaluate(t => window.renderAt(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 60 === 0) console.log(`${out}: frame ${f} (${((Date.now() - t0) / 1000 / Math.max(1, f - a + 1)).toFixed(2)} s/f)`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); srv.close();
})();
