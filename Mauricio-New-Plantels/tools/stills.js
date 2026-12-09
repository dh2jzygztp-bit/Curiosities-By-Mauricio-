// Render still frames of a video script.
//   node tools/stills.js videos/showreel.js out/stills            -> one frame per shot (at 60%) + contact sheet
//   node tools/stills.js videos/showreel.js out/stills 1.5 9 14   -> frames at those seconds
//   add --nocap for frames without captions (thumbnails)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
(async () => {
  const argv = process.argv.slice(2), nocap = argv.includes('--nocap'); const [video, dir, ...times] = argv.filter(a => a !== '--nocap');
  if (!video || !dir) { console.log('usage: node tools/stills.js <video.js> <outdir> [seconds...]'); process.exit(1); }
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('PAGEERROR:', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  const relVideo = path.relative(path.resolve(__dirname, '..'), path.resolve(video)).split(path.sep).join('/');
  await page.goto('file://' + path.resolve(__dirname, '..', 'player.html') + '?render=1' + (nocap ? '&nocap=1' : '') + '&v=' + encodeURIComponent(relVideo));
  await page.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  await page.evaluate(() => window.warmUp && window.warmUp());
  let ts = times.map(Number);
  if (!ts.length) ts = await page.evaluate(() => CFG.shots.map((s, i) => { let t = 0; for (let j = 0; j < i; j++) t += CFG.shots[j].dur ?? TPL[CFG.shots[j].tpl].dur; return +(t + (s.dur ?? TPL[s.tpl].dur) * .6).toFixed(2); }));
  const files = [];
  for (const t of ts) {
    await page.evaluate(t => window.renderAt(t), t);
    const f = path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 85 }); files.push(f);
  }
  await browser.close();
  if (!times.length) {
    const cols = Math.min(5, files.length), rows = Math.ceil(files.length / cols);
    const args = []; files.forEach(f => args.push('-i', f));
    const pads = files.map((_, i) => `[${i}]scale=360:640[s${i}]`).join(';');
    const blanks = cols * rows - files.length;
    let chain = pads; let inputs = files.map((_, i) => `[s${i}]`).join('');
    for (let b = 0; b < blanks; b++) { chain += `;color=c=black:s=360x640:d=1[b${b}]`; inputs += `[b${b}]`; }
    const layout = Array.from({ length: cols * rows }, (_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 640}`).join('|');
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, '-filter_complex', `${chain};${inputs}xstack=inputs=${cols * rows}:layout=${layout}`, '-frames:v', '1', path.join(dir, 'sheet.jpg')]);
    console.log('sheet:', path.join(dir, 'sheet.jpg'));
  }
})();
