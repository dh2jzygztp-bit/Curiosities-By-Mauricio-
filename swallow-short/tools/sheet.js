// Contact sheet: node tools/sheet.js out.png t1 t2 t3 ...   (renders each time in one page, tiles 4 per row at 270x480)
const { chromium } = require('playwright'); const { serve } = require('./serve'); const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => {
  const [out, ...ts] = process.argv.slice(2); const srv = await serve();
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction(() => window.ready === true, { timeout: 180000 });
  const dir = fs.mkdtempSync('/tmp/claude-0/-home-user-Curiosities-By-Mauricio-/f73e4550-20e5-5101-82e0-3c4a8119ab71/scratchpad/sheet-');
  const files = [];
  for (const t of ts) { const t0 = Date.now(); await p.evaluate(t => window.renderAt(t), +t); const f = path.join(dir, `f_${t}.png`); await p.screenshot({ path: f }); files.push(f); console.log('t', t, (Date.now() - t0) + 'ms'); }
  await b.close(); srv.close();
  const py = `import sys\nfrom PIL import Image, ImageDraw\nfs=sys.argv[2:]\nW,H=270,480\ncols=min(4,len(fs))\nrows=(len(fs)+cols-1)//cols\nS=Image.new('RGB',(cols*W,rows*H),'black')\nfor i,f in enumerate(fs):\n  im=Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS)\n  d=ImageDraw.Draw(im); d.text((6,6),f.split('_')[-1][:-4],fill='yellow')\n  S.paste(im,((i%cols)*W,(i//cols)*H))\nS.save(sys.argv[1])\n`;
  fs.writeFileSync(dir + '/tile.py', py); execFileSync('python3', [dir + '/tile.py', out, ...files]);
})();
