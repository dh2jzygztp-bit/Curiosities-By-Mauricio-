// make.js: draws the channel's pictures with the characters of the kit.
//   node make.js                     -> everything, into this folder
//   node make.js OUTDIR banner       -> banner.png (2560x1440, to upload) + preview.jpg (how phones, computers and TVs crop it)
//   node make.js OUTDIR avatar       -> avatar.png (800x800, to upload) + avatar-preview.jpg (next to the banner, on a Short, tiny)
// YouTube shows only a part of the banner on each screen: phones 1546x423 in the middle, computers 2560x423, TVs everything.
// So the title, Mauricio's face and the T. rex's face stay inside x 507-2053, y 509-931 (SAFE). The avatar is cut into a circle.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const KIT = path.resolve(__dirname, '..', 'Mauricio-New-Plantels'), out = process.argv[2] || __dirname, only = process.argv[3];
const SHORT = path.resolve(__dirname, '..', 'mosquito-bite', 'thumbnail.jpg'); // the Short of the avatar's preview
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => console.log(m.text()));
  await p.goto('file://' + KIT + '/player.html?render=1&v=../mosquito-bite/video.js');
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.load('100px "Luckiest Guy"'));
  for (const f of ['banner.js', 'avatar.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
  const put = (f, url) => { fs.writeFileSync(path.join(out, f), Buffer.from(url.split(',')[1], 'base64')); console.log(f, Math.round(fs.statSync(path.join(out, f)).size/1024) + ' KB'); };
  if (only !== 'avatar'){
    put('banner.png', await p.evaluate(() => BANNER.draw().toDataURL('image/png'))); console.log(await p.evaluate(() => BANNER.boxes()));
    put('preview.jpg', await p.evaluate(() => BANNER.preview().toDataURL('image/jpeg', .92))); }
  if (only !== 'banner'){
    put('avatar.png', await p.evaluate(() => AVATAR.draw(800).toDataURL('image/png')));
    const pic = 'data:image/jpeg;base64,' + fs.readFileSync(SHORT).toString('base64');
    put('avatar-preview.jpg', await p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); return AVATAR.preview(i).toDataURL('image/jpeg', .93); }, pic)); }
  await b.close(); })();
