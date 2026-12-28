// Build a video script into MP4s.
//   node tools/build.js videos/NAME.js [--workers 4] [--music song.mp3 --music-start 0 --music-vol 0.22] [--no-sfx] [--name N] [--out DIR]
//        [--music2 other.mp3 --music2-at 22.9 --music2-start 0 --music2-vol 0.22 --music-end 22.7]   (switch songs at a second of the video)
//        [--music-gaps 26.1-27.1,44.1-49.2]   (the song goes silent there: a dead stop, a whisper)
//   node tools/build.js ../emu-war/video.js             (a video in its own folder → ../emu-war/out/emu-war.mp4)
//        [--cache DIR]                   keep the rendered seconds in DIR (outside the repository)
//        [--cache DIR --only 32-34,43-45] after a small fix: draw only those seconds again and take the rest from DIR
// Produces
//   out/NAME.mp4             voice + sound effects, NO music  → upload this, add the song inside the app
//   out/NAME_with_music.mp4  only with --music: the song mixed under the voice (preview / songs you have rights to)
const { chromium } = require('playwright');
const { spawn, spawnSync, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const video = args.find(a => !a.startsWith('--') && /\.js$/.test(a));
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const has = k => args.includes('--' + k);
if (!video) { console.log('usage: node tools/build.js videos/NAME.js [--workers 4] [--music song.mp3 --music-start 0 --music-vol 0.22] [--no-sfx]'); process.exit(1); }
// a video can live anywhere (e.g. ../emu-war/video.js); its MP4 goes to an out/ folder next to it
const absVideo = path.resolve(video);
const relVideo = path.relative(ROOT, absVideo).split(path.sep).join('/');
const inKit = absVideo.startsWith(path.join(ROOT, 'videos') + path.sep);
const base = path.basename(absVideo, '.js');
const name = opt('name') || (base === 'video' ? path.basename(path.dirname(absVideo)) : base);
const OUT = opt('out') ? path.resolve(opt('out')) : (inKit ? path.join(ROOT, 'out') : path.join(path.dirname(absVideo), 'out'));
fs.mkdirSync(OUT, { recursive: true });
const WORKERS = +opt('workers', 4);
const { size, query } = require('./size')(absVideo);
const url = 'file://' + path.join(ROOT, 'player.html') + '?render=1&v=' + encodeURIComponent(relVideo) + query;

async function openPage(browser) {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGEERROR:', e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  return page;
}
// pieces are temporary: a light, almost lossless encode (the real one happens once, at the end)
async function renderRange(page, a, b, file, fps) {
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'superfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', String(fps), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) {
    await page.evaluate(t => window.renderAt(t), f / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}

(async () => {
  const t0 = Date.now();
  const browser = await chromium.launch();
  const page = await openPage(browser);
  const info = await page.evaluate(() => ({ total: window.TOTAL, fps: window.FPS, events: window.SFX_EVENTS, voice: CFG.voice || null, title: CFG.title || '' }));
  await page.close();
  const frames = Math.round(info.total * info.fps);
  console.log(`${name}: "${info.title}" ${info.total.toFixed(2)} s, ${frames} frames, ${WORKERS} workers`);
  const evFile = path.join(OUT, `${name}_events.json`);
  fs.writeFileSync(evFile, JSON.stringify(has('no-sfx') ? [] : info.events));

  // frames, in parallel: one-second pieces that the workers take one by one, so a slow scene does not leave the others waiting
  const cache = opt('cache') ? path.resolve(opt('cache')) : null, dir = cache || OUT, step = cache ? info.fps : Math.max(info.fps, Math.ceil(frames / (WORKERS * 12)));
  if (cache) fs.mkdirSync(cache, { recursive: true });
  const only = opt('only') ? opt('only').split(',').map(r => r.split('-').map(Number)) : null; if (only && !cache) throw new Error('--only needs --cache DIR');
  const segs = [], todo = [];
  for (let a = 0; a < frames; a += step) {
    const b = Math.min(frames, a + step), f = path.join(dir, `${name}_seg${String(a).padStart(5, '0')}.mp4`); segs.push(f);
    if (!only || !fs.existsSync(f) || only.some(([p, q]) => a / info.fps < q && b / info.fps > p)) todo.push([a, b, f]);
  }
  let done = 0; const N = todo.length;
  await Promise.all(Array.from({ length: Math.min(WORKERS, N) }, async () => {
    const page = await openPage(browser);
    while (todo.length) { const [a, b, f] = todo.shift(), tmp = f.replace(/\.mp4$/, '_part.mp4'); await renderRange(page, a, b, tmp, info.fps); fs.renameSync(tmp, f); done++; if (done % 6 === 0 || done === N) console.log(`  ${done}/${N} pieces, ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
    await page.close();
  }));
  await browser.close();
  fs.writeFileSync(path.join(OUT, `${name}_segs.txt`), segs.map(s => `file '${s}'`).join('\n'));

  // sound
  const mix = path.join(OUT, `${name}_mix.wav`), mixM = path.join(OUT, `${name}_mix_music.wav`);
  const py = ['tools/mix.py', '--events', evFile, '--total', String(info.total), '--out', mix];
  if (info.voice) py.push('--voice', path.join(ROOT, info.voice));
  const music = opt('music');
  if (music) py.push('--music', path.resolve(music), '--music-start', opt('music-start', '0'), '--music-vol', opt('music-vol', '0.22'), '--out-music', mixM);
  if (music && opt('music2')) { py.push('--music2', path.resolve(opt('music2')), '--music2-at', opt('music2-at', '0'), '--music2-start', opt('music2-start', '0'));
    if (opt('music2-vol')) py.push('--music2-vol', opt('music2-vol'));
    if (opt('music-end')) py.push('--music-end', opt('music-end')); }
  if (music && opt('music-gaps')) py.push('--music-gaps', opt('music-gaps'));
  execFileSync('python3', py, { cwd: ROOT, stdio: 'inherit' });

  // the picture is encoded once; then each mix is brought to -14 LUFS (measured, corrected, limited) and joined to it
  const pic = path.join(OUT, `${name}_picture.mp4`);
  const long = info.total > 180;   // a long video is packed tighter: 8 minutes with the settings of a Short weigh 250 MB, and like this about 110, with the same look
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, `${name}_segs.txt`), '-map', '0:v', '-c:v', 'libx264', ...(long ? ['-preset', 'slow', '-tune', 'animation'] : ['-preset', 'medium']), '-crf', opt('crf', long ? '26' : '23'), '-pix_fmt', 'yuv420p', '-an', pic], { stdio: 'inherit' });
  const chain = db => `loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,volume=${db}dB,alimiter=limit=0.82:level=false`;
  const lufs = (audio, db) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', audio, '-af', chain(db) + ',ebur128', '-f', 'null', '-'], { encoding: 'utf8' }); const m = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(); return m ? +m[1] : -14; };
  const mux = (audio, out) => { let db = 0; for (let i = 0; i < 2; i++) db += -14 - lufs(audio, db); db = Math.max(-3, Math.min(3, db));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', pic, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', chain(db.toFixed(2)), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out], { stdio: 'inherit' });
    console.log('→', out, `(${lufs(audio, db.toFixed(2)).toFixed(1)} LUFS)`); };
  mux(mix, path.join(OUT, `${name}.mp4`)); if (music) mux(mixM, path.join(OUT, `${name}_with_music.mp4`));
  if (!cache) for (const s of segs) fs.unlinkSync(s);
  for (const f of [`${name}_segs.txt`, `${name}_mix.wav`, `${name}_mix_music.wav`, `${name}_picture.mp4`]) { try { fs.unlinkSync(path.join(OUT, f)); } catch (e) {} }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
