// node tools/hook.js ../my-video/video.js [strip.png]
// Checks the first second of a video against the hook rule (ESTILO_ILUSTRADO.md, "Resultados reales"):
// frame 0 bright, with contrast, and already moving. Run it before build.js: it takes seconds, not minutes.
// Reference, measured on the real uploads: goldfish (75 % stayed) luz 133, contraste 58, movimiento 38;
// Greenland shark (60 % stayed) luz 67, contraste 38, movimiento 10.
const { chromium } = require('playwright'); const path = require('path');
const RULES = { luz: 110, contraste: 50, movimiento: 25 };
const TIMES = [0, .25, .5, 1, 1.5, 2];
(async () => {
  const [v, outArg] = process.argv.slice(2);
  if (!v) { console.log('usage: node tools/hook.js ../my-video/video.js [strip.png]'); process.exit(2); }
  const out = outArg || path.join(path.dirname(path.resolve(__dirname, '..', v)), 'hook.png');
  const { size, query } = require('./size')(path.resolve(__dirname, '..', v));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: size });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'player.html') + '?render=1&v=' + v + query);
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  const shots = [];
  for (const t of TIMES) { await p.evaluate(t => window.renderAt(t), t); shots.push((await p.locator('canvas').screenshot()).toString('base64')); }
  // Measure from the screenshots (data: URLs never taint the canvas, even if the video uses pictures).
  const res = await p.evaluate(async ([shots, wide]) => {
    const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const imgs = await Promise.all(shots.map(load)), [w, h] = wide ? [480, 270] : [270, 480];
    const px = imgs.map(i => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; });
    const stats = px.map(d => { let s = 0, s2 = 0, sat = 0; const n = d.length / 4;
      for (let k = 0; k < d.length; k += 4) { const L = (d[k]*299 + d[k+1]*587 + d[k+2]*114)/1000, mx = Math.max(d[k], d[k+1], d[k+2]), mn = Math.min(d[k], d[k+1], d[k+2]); s += L; s2 += L*L; sat += mx ? (mx - mn)/mx*255 : 0; }
      const m = s/n; return { luz: m, contraste: Math.sqrt(Math.max(0, s2/n - m*m)), sat: sat/n }; });
    const L = d => { const o = new Float32Array(d.length/4); for (let k = 0; k < o.length; k++) o[k] = (d[k*4]*299 + d[k*4+1]*587 + d[k*4+2]*114)/1000; return o; };
    const a = L(px[0]), b2 = L(px[2]); let diff = 0; for (let k = 0; k < a.length; k++) diff += Math.abs(a[k] - b2[k]);
    // Contact strip of every checked frame.
    const sc = document.createElement('canvas'); sc.width = w*imgs.length; sc.height = h; const sx = sc.getContext('2d');
    imgs.forEach((i, k) => sx.drawImage(i, k*w, 0, w, h));
    return { stats, movimiento: diff/a.length, strip: sc.toDataURL('image/png').split(',')[1] };
  }, [shots, size.width > size.height]);
  await b.close();
  require('fs').writeFileSync(out, Buffer.from(res.strip, 'base64'));
  if (errs.length) console.log('PAGEERROR', [...new Set(errs)].slice(0, 5).join('\n'));
  console.log('t (s)  luz  contraste  saturación');
  res.stats.forEach((s, k) => console.log(String(TIMES[k]).padEnd(5), String(Math.round(s.luz)).padStart(4), String(Math.round(s.contraste)).padStart(9), String(Math.round(s.sat)).padStart(11)));
  const f0 = res.stats[0], checks = [
    ['luz del fotograma 0', f0.luz, RULES.luz],
    ['contraste del fotograma 0', f0.contraste, RULES.contraste],
    ['movimiento 0 → 0,5 s', res.movimiento, RULES.movimiento]];
  let ok = true;
  for (const [name, val, min] of checks) { const pass = val >= min; ok = ok && pass; console.log(`${pass ? 'OK      ' : 'NO CUMPLE'} ${name}: ${val.toFixed(0)} (mínimo ${min})`); }
  console.log(ok ? 'Gancho OK.' : 'El gancho no cumple la regla del primer segundo: ver ESTILO_ILUSTRADO.md.', '\nTira:', out);
  process.exitCode = ok ? 0 : 1;
})();
