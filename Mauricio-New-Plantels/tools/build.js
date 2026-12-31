// Build a video script into MP4s.
//   node tools/build.js videos/NAME.js [--workers 4] [--music song.mp3 --music-start 0 --music-vol 0.22] [--no-sfx] [--name N] [--out DIR]
//        [--music2 other.mp3 --music2-at 22.9 --music2-start 0 --music2-vol 0.22 --music-end 22.7]   (switch songs at a second of the video)
//        [--music-gaps 26.1-27.1,44.1-49.2]   (the song goes silent there: a dead stop, a whisper)
//        [--music-muffle 20.3-41.5]   (the song is heard there as through a wall: a plugged ear, under water)
//        [--music-fade .4,1.2]   (seconds to come in and to go out; 0,0 for music written for the video with tools/band.py)
//   node tools/build.js ../emu-war/video.js             (a video in its own folder → ../emu-war/out/emu-war.mp4)
//        [--best]                        (for a video at 60 fps, or made of pictures of Blender: hardly any loss before the last encode, and that one slower)
//        [--cache DIR]                   keep the rendered seconds in DIR (outside the repository)
//        [--cache DIR --only 32-34,43-45] after a small fix: draw only those seconds again and take the rest from DIR
//        [--only 32-34 --patch OLD.mp4]  ... and also pack only those seconds again: the rest of the picture is copied from OLD.mp4, a finished build of the
//                                        same length (an 8 minute video takes a quarter of an hour to pack; a patch, about a minute)
// Produces
//   out/NAME.mp4             voice + sound effects, NO music  → upload this, add the song inside the app
//   out/NAME_with_music.mp4  only with --music: the song mixed under the voice (preview / songs you have rights to)
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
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
const WORKERS = +opt('workers', 4), BEST = has('best');
const HD = BEST ? ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'] : [];   // the colour standard of HD video, so that every player shows the same colours (the screenshots come in the one of photos)
const { size, query } = require('./size')(absVideo);
const url = 'file://' + path.join(ROOT, 'player.html') + '?render=1&v=' + encodeURIComponent(relVideo) + query;

async function openPage(browser) {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGEERROR:', e.message));
  page.on('console', m => { if (m.type() === 'error' && m.text().startsWith('seq:')) { console.error(m.text()); process.exit(1); } });   // a picture that is not there would come out black
  await page.goto(url);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  return page;
}
// pieces are temporary: a light, almost lossless encode (the real one happens once, at the end)
async function renderRange(page, a, b, file, fps) {
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'superfast', '-crf', BEST ? '5' : '12', ...(BEST ? ['-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int'] : []), '-pix_fmt', 'yuv420p', ...HD, '-r', String(fps), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) {
    await page.evaluate(t => window.renderAt(t), f / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: BEST ? 100 : 94 });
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
  if (only) console.log('  drawing only: ' + todo.map(([a, b]) => `${a / info.fps}-${+(b / info.fps).toFixed(2)} s`).join(', '));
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
  if (music && opt('music-muffle')) py.push('--music-muffle', opt('music-muffle'));
  if (music && opt('music-fade')) py.push('--music-fade', opt('music-fade'));
  execFileSync('python3', py, { cwd: ROOT, stdio: 'inherit' });

  // the picture is encoded once; then each mix is brought to -14 LUFS (measured, corrected, limited) and joined to it
  const pic = path.join(OUT, `${name}_picture.mp4`);
  const long = info.total > 180;   // a long video is packed tighter: 8 minutes with the settings of a Short weigh 250 MB, and like this about 110, with the same look
  const H264 = ['-c:v', 'libx264', ...(long || BEST ? ['-preset', 'slow', '-tune', 'animation'] : ['-preset', 'medium']), '-crf', opt('crf', long ? '26' : '23'), '-pix_fmt', 'yuv420p', ...HD, '-an'];
  const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a.flat()], { stdio: 'inherit' }), list = (f, files) => { fs.writeFileSync(f, files.map(x => `file '${x}'`).join('\n')); return ['-f', 'concat', '-safe', '0', '-i', f]; };
  const packets = f => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', f], { encoding: 'utf8', maxBuffer: 1 << 28 }).trim().split('\n').map(l => [Math.round(l.split(',')[0] * info.fps), /K/.test(l.split(',')[1])]);
  const old = opt('patch');
  if (!old) ff(list(path.join(OUT, `${name}_segs.txt`), segs), '-map', '0:v', H264, pic);
  else {
    if (!only) throw new Error('--patch needs --only: the seconds that change');
    const P = packets(path.resolve(old)); if (P.length !== frames) throw new Error(`--patch: ${old} has ${P.length} frames and this video ${frames}`);
    // each changed stretch grows to the key frames around it; the old file is cut there without touching it, and those stretches are packed from the new pieces
    const keys = P.filter(q => q[1]).map(q => q[0]).sort((a, b) => a - b), R = [];
    for (const [p, q] of only.map(([p, q]) => [Math.max(...keys.filter(k => k <= p * info.fps)), Math.min(frames, ...keys.filter(k => k >= q * info.fps))]).sort((a, b) => a[0] - b[0])) { const l = R[R.length - 1]; if (l && p <= l[1]) l[1] = Math.max(l[1], q); else R.push([p, q]); }
    const cuts = [...new Set(R.flat())].filter(f => f > 0 && f < frames), D = fs.mkdtempSync(path.join(OUT, '_patch')), at = [0, ...cuts, frames];
    ff('-i', path.resolve(old), '-map', '0:v', '-c', 'copy', '-f', 'segment', '-segment_times', cuts.map(f => (f / info.fps).toFixed(4)).join(','), '-segment_time_delta', '0.012', '-reset_timestamps', '1', path.join(D, 'old%03d.mp4'));
    const parts = at.slice(0, -1).map((a, i) => { const b = at[i + 1], o = path.join(D, `old${String(i).padStart(3, '0')}.mp4`); if (!R.some(([p, q]) => a >= p && b <= q)) return o;
      const s0 = Math.floor(a / step), n = path.join(D, `new${i}.mp4`); ff(list(path.join(D, `l${i}.txt`), segs.slice(s0, Math.ceil(b / step))), '-map', '0:v', '-vf', `trim=start_frame=${a - s0 * step}:end_frame=${b - s0 * step},setpts=PTS-STARTPTS`, H264, n); console.log(`  packed again: ${(a / info.fps).toFixed(1)}-${(b / info.fps).toFixed(1)} s`); return n; });
    ff(list(path.join(D, 'all.txt'), parts), '-map', '0:v', '-c', 'copy', pic);
    const N = packets(pic).map(q => q[0]).sort((a, b) => a - b); if (N.length !== frames || N.some((f, i) => f - N[0] !== i)) throw new Error(`the patched picture is wrong: ${N.length} frames of ${frames}`);
    fs.rmSync(D, { recursive: true });
  }
  const chain = db => `loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,volume=${db}dB,alimiter=limit=0.82:level=false`;
  const run = a => new Promise((ok, no) => { let e = ''; const r = spawn('ffmpeg', a); r.stderr.on('data', d => { e += d; }); r.on('close', c => c ? no(new Error('ffmpeg: ' + e.slice(-600))) : ok(e)); });
  const lufs = async (audio, db) => { const m = [...(await run(['-hide_banner', '-nostats', '-i', audio, '-af', chain(db) + ',ebur128', '-f', 'null', '-'])).matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(); return m ? +m[1] : -14; };
  const mux = async (audio, out) => { let db = 0; for (let i = 0; i < 2; i++) db += -14 - await lufs(audio, db); db = Math.max(-3, Math.min(3, db));
    await run(['-y', '-v', 'error', '-i', pic, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', chain(db.toFixed(2)), '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out]);
    console.log('→', out, `(${(await lufs(audio, db.toFixed(2))).toFixed(1)} LUFS)`); };
  await Promise.all([mux(mix, path.join(OUT, `${name}.mp4`)), music && mux(mixM, path.join(OUT, `${name}_with_music.mp4`))]);   // both at the same time
  if (!cache) for (const s of segs) fs.unlinkSync(s);
  for (const f of [`${name}_segs.txt`, `${name}_mix.wav`, `${name}_mix_music.wav`, `${name}_picture.mp4`]) { try { fs.unlinkSync(path.join(OUT, f)); } catch (e) {} }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
