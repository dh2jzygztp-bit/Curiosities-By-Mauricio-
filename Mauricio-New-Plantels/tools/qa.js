// Framing QA for a video script: renders the video every STEP seconds and reports, per shot,
// every moment the hero turtle (not the baby/painted ones) gets closer than MARGIN to the frame edge or is cut.
//   node tools/qa.js ../tortuga-estanque/video.js [step=0.1]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [video, stepArg] = process.argv.slice(2); const step = +(stepArg || .1);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('PAGEERROR:', e.message));
  const rel = path.relative(path.resolve(__dirname, '..'), path.resolve(video)).split(path.sep).join('/');
  await page.goto('file://' + path.resolve(__dirname, '..', 'player.html') + '?render=1&v=' + encodeURIComponent(rel));
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await page.evaluate(() => window.warmUp && window.warmUp());
  const info = await page.evaluate(() => { let t = 0; return CFG.shots.map(s => { const o = { s: t, e: t + (s.dur ?? 2.5), n: (s.things || []).filter(x => (x.t === 'turtle' && x.kind !== 'painted' && !x.mini) || (x.t === 'buf' && x.fit !== false)).length, in: s.in || 'cut' }; t += s.dur ?? 2.5; return o; }); });
  await page.evaluate(() => { window.__QA_OCC = true; });
  const total = info[info.length - 1].e; const bad = [];
  const shotOf = t => info.findIndex(x => t >= x.s && t < x.e);
  for (let t = 0; t < total - 1e-3; t += step) {
    const qa = await page.evaluate(t => { window.renderAt(t); return window.__QA || []; }, t);
    const sh = shotOf(t), heroes = qa.filter(q => q.hero);
    for (const q of qa.filter(q => !q.hero)) if (q.m > 0.97) bad.push([t, sh + 1, `${q.kind} (Mauricio/cast) cut by the side edge (${q.m.toFixed(2)})`]);
    if (info[sh].n > 0 && heroes.length === 0 && (t - info[sh].s) > .05) bad.push([t, sh + 1, 'hero missing']);
    for (const q of heroes){ if (q.m > 0.96) bad.push([t, sh + 1, `hero near/outside edge (${q.m.toFixed(2)})`]); if (q.occ >= .6) bad.push([t, sh + 1, `hero hidden behind scenery (${Math.round(q.occ*100)}%)`]); }
  }
  const noHero = info.map((x, i) => x.n === 0 ? i + 1 : null).filter(Boolean);
  console.log('shots without a hero (turtle / Buffett):', noHero.join(', ') || 'none');
  if (!bad.length) console.log('QA PASS: the hero is always fully inside the frame.');
  else { const g = {}; bad.forEach(([t, s, m]) => (g[s] = g[s] || []).push(`${t.toFixed(1)}s ${m}`)); for (const s in g) console.log(`shot ${s}: ${g[s].slice(0, 4).join(' | ')}${g[s].length > 4 ? ' ... (' + g[s].length + ' frames)' : ''}`); }
  await browser.close();
})();
