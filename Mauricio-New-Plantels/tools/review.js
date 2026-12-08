// Contact sheets for a 3D video script: start / middle / end of EVERY shot, 4 shots per sheet (3 rows × 4 columns).
//   node tools/review.js ../my-video/video.js out/rev        -> out/rev/sheet1.jpg, sheet2.jpg, ...
// Look at every tile: hero whole + sharp, nothing cut at the edges, nothing in front of the camera, no action about to be interrupted.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
(async () => {
  const [video, dir = 'out/rev'] = process.argv.slice(2);
  if (!video) { console.log('usage: node tools/review.js <video.js> [outdir]'); process.exit(1); }
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('PAGEERROR:', e.message));
  const rel = path.relative(path.resolve(__dirname, '..'), path.resolve(video)).split(path.sep).join('/');
  await page.goto('file://' + path.resolve(__dirname, '..', 'player.html') + '?render=1&v=' + encodeURIComponent(rel));
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await page.evaluate(() => window.warmUp && window.warmUp());
  const shots = await page.evaluate(() => { let t = 0; return CFG.shots.map(s => { const d = s.dur ?? TPL[s.tpl].dur, o = { s: t, d }; t += d; return o; }); });
  const tiles = [];
  for (let i = 0; i < shots.length; i++) {
    const { s, d } = shots[i], row = [];
    for (const tt of [s + .08, s + d / 2, s + d - .08]) {
      await page.evaluate(t => window.renderAt(t), tt);
      const f = path.join(dir, `s${String(i + 1).padStart(2, '0')}_${tt.toFixed(2)}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 85 }); row.push(f);
    }
    tiles.push(row);
  }
  await browser.close();
  for (let k = 0; k < tiles.length; k += 4) {
    const grp = tiles.slice(k, k + 4), files = []; for (let r = 0; r < 3; r++) grp.forEach(c => files.push(c[r]));
    // column-major layout: shot j in column j, start/mid/end down the rows
    const cols = grp.length, args = [], order = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < cols; c++) order.push(grp[c][r]);
    order.forEach(f => args.push('-i', f));
    const sc = order.map((_, i) => `[${i}]scale=270:480[s${i}]`).join(';'), ins = order.map((_, i) => `[s${i}]`).join('');
    const layout = order.map((_, i) => `${(i % cols) * 270}_${Math.floor(i / cols) * 480}`).join('|');
    const out = path.join(dir, `sheet${k / 4 + 1}.jpg`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, '-filter_complex', `${sc};${ins}xstack=inputs=${order.length}:layout=${layout}`, '-frames:v', '1', out]);
    console.log('sheet:', out, `(shots ${k + 1}–${k + grp.length})`);
  }
})();
