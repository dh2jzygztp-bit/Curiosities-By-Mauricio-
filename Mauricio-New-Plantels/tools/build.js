// Build a video script into MP4s.
//   node tools/build.js videos/NAME.js [--workers 4] [--music song.mp3 --music-start 0 --music-vol 0.22] [--bed clock|none --bed-vol 0.3] [--no-sfx] [--name N] [--out DIR]
//   (a video script can also ask for a bed itself: VIDEO({bed:'clock', bedVol:.3, ...}). Audio is normalised to -14 LUFS.)
//   node tools/build.js ../emu-war/video.js             (a video in its own folder → ../emu-war/out/emu-war.mp4)
//   a script can name its song too: VIDEO({music:'audio/song.mp3', musicStart:0, musicVol:.14, ...}) (path relative to the script);
//   with a song the clock bed is left out of the music mix (--bed-with-music keeps it).
//   --audio-only: keep the frames of the existing out/NAME.mp4 and only remake the sound (voice, SFX, bed, music) — seconds, not minutes.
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
const url = 'file://' + path.join(ROOT, 'player.html') + '?render=1&v=' + encodeURIComponent(relVideo);

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGEERROR:', e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  return page;
}
async function renderRange(browser, a, b, file, fps) {
  const page = await openPage(browser);
  await page.evaluate(() => window.warmUp && window.warmUp());
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(fps), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) {
    await page.evaluate(t => window.renderAt(t), f / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 150 === 0) console.log(`  ${path.basename(file)}: frame ${f}/${b}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await page.close();
}

(async () => {
  const t0 = Date.now();
  const browser = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const page = await openPage(browser);
  const info = await page.evaluate(() => ({ total: window.TOTAL, fps: window.FPS, events: window.SFX_EVENTS, voice: CFG.voice || null, title: CFG.title || '', bed: CFG.bed || null, bedVol: CFG.bedVol ?? null,
    music: CFG.music || null, musicStart: CFG.musicStart ?? null, musicVol: CFG.musicVol ?? null }));
  await page.close();
  const frames = Math.round(info.total * info.fps);
  console.log(`${name}: "${info.title}" ${info.total.toFixed(2)} s, ${frames} frames, ${WORKERS} workers`);
  const evFile = path.join(OUT, `${name}_events.json`);
  fs.writeFileSync(evFile, JSON.stringify(has('no-sfx') ? [] : info.events));

  // frames, in parallel (or, with --audio-only, the frames of the existing out/NAME.mp4)
  const segs = [], audioOnly = has('audio-only'), vOnly = path.join(OUT, `${name}_video.mp4`);
  if (audioOnly) {
    const prev = path.join(OUT, `${name}.mp4`);
    if (!fs.existsSync(prev)) { console.log(`--audio-only needs ${prev}: build once without it`); process.exit(1); }
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', prev, '-an', '-c', 'copy', vOnly]); await browser.close();
  } else {
    const step = Math.ceil(frames / WORKERS), jobs = [];
    for (let i = 0; i < WORKERS; i++) {
      const a = i * step, b = Math.min(frames, (i + 1) * step); if (a >= b) break;
      const f = path.join(OUT, `${name}_seg${i}.mp4`); segs.push(f); jobs.push(renderRange(browser, a, b, f, info.fps));
    }
    await Promise.all(jobs); await browser.close();
    fs.writeFileSync(path.join(OUT, `${name}_segs.txt`), segs.map(s => `file '${s}'`).join('\n'));
  }

  // sound
  const mix = path.join(OUT, `${name}_mix.wav`), mixM = path.join(OUT, `${name}_mix_music.wav`);
  const py = ['tools/mix.py', '--events', evFile, '--total', String(info.total), '--out', mix];
  if (info.voice) py.push('--voice', path.join(ROOT, info.voice));
  const bed = opt('bed', info.bed); if (bed && bed !== 'none') py.push('--bed', bed, '--bed-vol', String(opt('bed-vol', info.bedVol ?? 0.3)));
  const music = opt('music') ? path.resolve(opt('music')) : (info.music ? path.resolve(path.dirname(absVideo), info.music) : null);
  if (music) py.push('--music', music, '--music-start', opt('music-start', String(info.musicStart ?? 0)), '--music-vol', opt('music-vol', String(info.musicVol ?? 0.22)), '--out-music', mixM);
  if (music && has('bed-with-music')) py.push('--bed-with-music');
  execFileSync('python3', py, { cwd: ROOT, stdio: 'inherit' });

  // loudness: measure, apply gain + a peak limiter, measure again (two passes land on -14 LUFS even with sparse audio; one loudnorm pass did not)
  const measure = f => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }); const m = (r.stderr || '').match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : {}; };
  const toLufs = (src, target = -14) => { const dst = src.replace(/\.wav$/, '_n.wav'); let gain = 0, I = parseFloat(measure(src).input_i);
    for (let k = 0; k < 3 && isFinite(I) && Math.abs(target - I) > .25; k++){ gain += target - I;
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.76:attack=4:release=60:level=0`, dst]); I = parseFloat(measure(dst).input_i); }
    if (!fs.existsSync(dst)) fs.copyFileSync(src, dst); console.log(`  loudness ${isFinite(I) ? I.toFixed(1) : '?'} LUFS (target ${target})`); return dst; };
  const vin = audioOnly ? ['-i', vOnly] : ['-f', 'concat', '-safe', '0', '-i', path.join(OUT, `${name}_segs.txt`)];
  const venc = audioOnly ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p'];
  const mux = (audio, out) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...vin, '-i', toLufs(audio),
    '-map', '0:v', '-map', '1:a', ...venc, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out], { stdio: 'inherit' });
  const outClean = path.join(OUT, `${name}.mp4`); mux(mix, outClean); console.log('→', outClean);
  if (music) { const outM = path.join(OUT, `${name}_with_music.mp4`); mux(mixM, outM); console.log('→', outM); }
  for (const s of segs) fs.unlinkSync(s);
  for (const f of [`${name}_video.mp4`, `${name}_segs.txt`, `${name}_mix.wav`, `${name}_mix_music.wav`, `${name}_mix_n.wav`, `${name}_mix_music_n.wav`, `${name}_events.json`]) { try { fs.unlinkSync(path.join(OUT, f)); } catch (e) {} }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
