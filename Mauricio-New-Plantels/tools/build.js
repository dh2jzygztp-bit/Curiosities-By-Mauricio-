// Build a video script into MP4s.
//   node tools/build.js videos/NAME.js [--workers 4] [--music song.mp3 --music-start 0 --music-vol 0.22] [--no-sfx] [--name N] [--out DIR]
//   node tools/build.js ../emu-war/video.js             (a video in its own folder → ../emu-war/out/emu-war.mp4)
//   A video can also name its own licensed track: music:{src:'music/song.mp3', start:0, vol:.2, tempo:1, cuts:[[8.1, 8.8]]}
//   (cuts = moments the song drops out, for a gag or a dramatic pause)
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
  const browser = await chromium.launch();
  const page = await openPage(browser);
  const info = await page.evaluate(() => ({ total: window.TOTAL, fps: window.FPS, events: window.SFX_EVENTS, voice: CFG.voice || null, title: CFG.title || '', music: CFG.music || null }));
  await page.close();
  const frames = Math.round(info.total * info.fps);
  console.log(`${name}: "${info.title}" ${info.total.toFixed(2)} s, ${frames} frames, ${WORKERS} workers`);
  const evFile = path.join(OUT, `${name}_events.json`);
  fs.writeFileSync(evFile, JSON.stringify(has('no-sfx') ? [] : info.events));
  // Guard: sound effects piled up in the first seconds almost always mean a shot's sfx() gave times in the wrong
  // convention (global video times where seconds-from-the-shot-start were expected, or the reverse). That sounds
  // like a burst of noise at the start, so stop here before spending minutes on frames. --allow-sfx-pileup skips it.
  const evs = has('no-sfx') ? [] : (info.events || []);
  const early = evs.filter(e => e[0] < 2.5).length;
  if (!has('allow-sfx-pileup') && info.total > 15 && evs.length >= 12 && early > Math.max(10, evs.length * .3)) {
    console.error(`\n✗ ${early} of ${evs.length} sound effects start in the first 2.5 s of a ${info.total.toFixed(1)} s video.\n` +
      `  A shot's sfx() is probably giving global times where times from the shot start are expected (or the reverse).\n` +
      `  Check the S.T / TPL sfx convention in this video's base.js and ${path.basename(evFile)}. (--allow-sfx-pileup to render anyway)`);
    await browser.close(); process.exit(1);
  }

  // frames, in parallel
  const step = Math.ceil(frames / WORKERS), segs = [];
  const jobs = [];
  for (let i = 0; i < WORKERS; i++) {
    const a = i * step, b = Math.min(frames, (i + 1) * step); if (a >= b) break;
    const f = path.join(OUT, `${name}_seg${i}.mp4`); segs.push(f); jobs.push(renderRange(browser, a, b, f, info.fps));
  }
  await Promise.all(jobs); await browser.close();
  fs.writeFileSync(path.join(OUT, `${name}_segs.txt`), segs.map(s => `file '${s}'`).join('\n'));

  // sound
  const mix = path.join(OUT, `${name}_mix.wav`), mixM = path.join(OUT, `${name}_mix_music.wav`);
  const py = ['tools/mix.py', '--events', evFile, '--total', String(info.total), '--out', mix];
  if (info.voice) py.push('--voice', path.join(ROOT, info.voice));
  // music: --music flag, or the video's own music:{src, start, vol, tempo, cuts:[[a, b], ...]} (a licensed track next to the video)
  const M = info.music || {};
  const music = opt('music') ? path.resolve(opt('music')) : (M.src ? path.join(ROOT, M.src) : null);
  if (music) {
    py.push('--music', music, '--music-start', opt('music-start', String(M.start ?? 0)), '--music-vol', opt('music-vol', String(M.vol ?? 0.22)), '--out-music', mixM);
    if (M.tempo) py.push('--music-tempo', String(M.tempo));
    if (M.duck != null) py.push('--music-duck', String(M.duck));
    if (M.cuts && !opt('music')) py.push('--music-cuts', JSON.stringify(M.cuts));
    if (M.fadeIn != null) py.push('--music-fade-in', String(M.fadeIn));
    if (M.fadeOut != null) py.push('--music-fade-out', String(M.fadeOut));
    if (M.duckAttack != null) py.push('--duck-attack', String(M.duckAttack));
    if (M.duckRelease != null) py.push('--duck-release', String(M.duckRelease));
  }
  execFileSync('python3', py, { cwd: ROOT, stdio: 'inherit' });

  // loudness to about -14 LUFS: measure, apply ONE fixed gain (so the level never pumps or swells at the start),
  // then a fast look-ahead limiter at -2 dBFS that only touches the loudest peaks (no clipping after AAC)
  const loud = audio => {
    const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', audio, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
    const I = parseFloat((r.stderr.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop().match(/-?[\d.]+/)[0]);
    return `volume=${(-13.6 - I).toFixed(2)}dB,alimiter=limit=0.79:attack=4:release=60:level=disabled`;
  };
  const mux = (audio, out) => execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, `${name}_segs.txt`), '-i', audio,
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-af', loud(audio), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out], { stdio: 'inherit' });
  const outClean = path.join(OUT, `${name}.mp4`); mux(mix, outClean); console.log('→', outClean);
  if (music) { const outM = path.join(OUT, `${name}_with_music.mp4`); mux(mixM, outM); console.log('→', outM); }
  for (const s of segs) fs.unlinkSync(s);
  for (const f of [`${name}_segs.txt`, `${name}_mix.wav`, `${name}_mix_music.wav`]) { try { fs.unlinkSync(path.join(OUT, f)); } catch (e) {} }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
