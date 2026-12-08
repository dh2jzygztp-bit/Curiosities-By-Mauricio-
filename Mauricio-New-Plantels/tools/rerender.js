// Re-render ONLY a frame range of a video (after fixing one shot) so the rest does not need re-rendering (a full render takes ~20 min).
//   node tools/rerender.js ../video/video.js <startFrame> <endFrame> <out.mp4> [--workers 4]
// Then splice it into the finished mp4 at KEYFRAMES (hard cuts are keyframes): see tools/splice.sh
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; };
const WORKERS = +opt('workers', 4); const [video, f0, f1, out] = a; if (!video || !out) { console.log('usage: node tools/rerender.js <video.js> <startFrame> <endFrame> <out.mp4> [--workers 4]'); process.exit(1); }
const ROOT = path.resolve(__dirname, '..'); const rel = path.relative(ROOT, path.resolve(video)).split(path.sep).join('/');
const url = 'file://' + path.join(ROOT, 'player.html') + '?render=1&v=' + encodeURIComponent(rel);
async function openPage(b){ const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.error('PAGEERROR:', e.message)); await p.goto(url); await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 }); return p; }
async function range(b, s, e, file, fps){ const p = await openPage(b); await p.evaluate(() => window.warmUp && window.warmUp());
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(fps), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = s; f < e; f++){ await p.evaluate(t => window.renderAt(t), f / fps); const buf = await p.screenshot({ type: 'jpeg', quality: 94 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.close(); }
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p0 = await openPage(b); const fps = await p0.evaluate(() => window.FPS); await p0.close();
  const s = +f0, e = +f1, step = Math.ceil((e - s) / WORKERS), files = [], jobs = [];
  for (let i = 0; i < WORKERS; i++){ const x = s + i * step, y = Math.min(e, x + step); if (x >= y) break; const f = out.replace(/\.mp4$/, `_part${i}.mp4`); files.push(f); jobs.push(range(b, x, y, f, fps)); }
  await Promise.all(jobs); await b.close();
  const list = out.replace(/\.mp4$/, '_parts.txt'); fs.writeFileSync(list, files.map(f => `file '${path.resolve(f)}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]); for (const f of files.concat([list])) fs.unlinkSync(f); console.log('→', out, `(frames ${s}..${e - 1})`); })();
