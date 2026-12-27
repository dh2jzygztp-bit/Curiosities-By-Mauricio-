// Joins the Blender pictures (frames/) with the kit's captions, labels and progress bar.
//   node build3d.js stills t1,t2,… OUT.jpg       a contact sheet to check
//   node build3d.js video a b OUT.mp4            seconds a to b, no sound (30 fps)
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const HERE = __dirname, KIT = path.join(HERE, '..', 'Mauricio-New-Plantels'), FR = process.env.FRAMES || path.join(HERE, 'frames');
const ALT = JSON.parse(fs.readFileSync(path.join(HERE, 'alt.json'))), CUTS = JSON.parse(fs.readFileSync(path.join(HERE, 'cuts.json'))), RW = ALT.this0 + .56, clamp = v => Math.max(0, Math.min(1, v));
const HAVE = fs.readdirSync(FR).filter(f => /^f_\d+\.jpg$/.test(f)).map(f => +f.slice(2, 8)/1000 - 1).sort((a, b) => a - b), cutOf = t => CUTS.filter(c => t >= c[1]).length;
// which picture goes at second t: the last one at or before t of the same shot; the rewind plays the opening backwards
function src(t){ if (t >= RW && t < ALT.p1){ const u = clamp((t - RW)/(ALT.p1 - .02 - RW)), q = clamp(u*1.12); t = RW + (-.33 - RW)*q*q*(3 - 2*q); return HAVE.reduce((b, f) => Math.abs(f - t) < Math.abs(b - t) ? f : b); }
  const n = cutOf(t), S = HAVE.filter(f => cutOf(f) === n); if (!S.length) throw new Error('no picture for ' + t); let b = S[0]; for (const f of S) if (f <= t + .002) b = f; return b; }
const file = f => 'f_' + String(Math.round(f*1000) + 1000).padStart(6, '0') + '.jpg';
async function open(b){ const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('PAGEERROR', e.message)); await p.goto('file://' + path.join(KIT, 'player.html') + '?render=1&v=' + encodeURIComponent('../' + path.basename(HERE) + '/video.js')); await p.waitForFunction(() => window.ready === true); return p; }
async function draw(p, t){ const f = src(t), j = path.join(FR, file(f).replace('f_', 'a_').replace('.jpg', '.json')), an = fs.existsSync(j) ? JSON.parse(fs.readFileSync(j)) : {};
  await p.evaluate(async ([u, an, src, t]) => { const F = window.F3; if (F.u !== u){ const i = new Image(); i.src = u; await i.decode(); F.img = i; F.u = u; } F.an = an; F.src = src; const c = document.getElementById('c').getContext('2d'); c.imageSmoothingQuality = 'high'; window.renderAt(t); }, ['file://' + path.join(FR, file(f)), an, f, t]); }
(async () => { const [mode, x, y, z] = process.argv.slice(2), b = await chromium.launch(), p = await open(b);
  if (mode === 'stills'){ const T = x.split(',').map(Number), cols = Math.min(6, T.length), pics = []; for (const t of T){ await draw(p, t); pics.push((await p.screenshot({ type: 'jpeg', quality: 90 })).toString('base64')); }
    const q = await b.newPage({ viewport: { width: cols*320, height: Math.ceil(T.length/cols)*569 } }); await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},320px)">` + pics.map((s, i) => `<div style="position:relative;height:569px"><img style="width:320px" src="data:image/jpeg;base64,${s}"><b style="position:absolute;left:4px;bottom:4px;background:#fff">${T[i]}</b></div>`).join('')); await q.waitForTimeout(200); await q.screenshot({ path: y, type: 'jpeg', quality: 88 }); }
  else { const a = Math.round(x*30), e = Math.round(y*30), ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', z], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < e; f++){ await draw(p, f/30); const s = await p.screenshot({ type: 'jpeg', quality: 94 }); if (!ff.stdin.write(s)) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', z, e - a, 'frames'); }
  await b.close(); })();
