// Draw animals.js scenes to PNGs + a contact sheet:  node tools/art.js outdir [t] [name ...]   (no names = all)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
(async () => { const [dir, t = '1.2', ...names0] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'player.html') + '?render=1&v=../horse-art/video.js');
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  const names = names0.length ? names0 : ['horseHead', 'noVomit', 'grazing', 'badFood', 'cutaway', 'valve', 'colic', 'clock', 'skull', 'burrito', 'dawn'];
  const files = [];
  for (const n of names) {
    const err = await p.evaluate(([n, t]) => { try { const c = document.querySelector('canvas').getContext('2d'); c.save(); c.clearRect(0, 0, 1080, 1920); ANI.scenes[n](c, +t, +t, .5, {}); c.restore(); return ''; } catch (e) { return e.stack.slice(0, 300); } }, [n, t]);
    if (err) console.log(n, 'ERR', err);
    const f = path.join(dir, n + '.png'); await p.locator('canvas').screenshot({ path: f }); files.push(f);
  }
  await b.close();
  const cols = Math.min(6, files.length), rows = Math.ceil(files.length / cols); const args = []; files.forEach(f => args.push('-i', f));
  const pads = files.map((_, i) => `[${i}]scale=300:533[s${i}]`).join(';'); const lay = files.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${files.length}:layout=` + files.map((_, i) => `${(i % cols) * 300}_${Math.floor(i / cols) * 533}`).join('|');
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...args, '-filter_complex', pads + ';' + lay, '-frames:v', '1', path.join(dir, 'sheet.png')]); console.log('sheet', path.join(dir, 'sheet.png'));
})();
