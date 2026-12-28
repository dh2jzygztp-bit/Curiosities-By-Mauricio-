// make-thumb.js: node make-thumb.js  ->  thumbnail.jpg (1920 x 1080), the first frame of the video with three words. The spider comes in bigger than in the video, so it still reads at phone size
const { chromium } = require('playwright'); const path = require('path'), KIT = path.resolve(__dirname, '..', 'Mauricio-New-Plantels');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
  await p.goto('file://' + KIT + '/player.html?render=1&size=1920x1080&v=../eight-bugs-night/video.js'); await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.load('900 50px "Inter Display"'));
  await p.evaluate(() => { const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; cv.style.cssText = 'position:fixed;left:0;top:0;width:1920px;height:1080px;z-index:9'; document.body.appendChild(cv);
    const c = cv.getContext('2d'), { full, txt, lg, W, H, OL, view } = NK, { top } = NT, { LU, LL } = NX, S = 158, x = LU[0] + 236, y = LU[1] + 40;
    const spider = () => NA.spiderTop(c, x, y, S, 3.02, { t: .2, look: [1, .05], wide: 1.08, front: [[[x - S*.8, y + S*1.05], [LL[0] - 70, LL[1] + 2]], [[x - S*.82, y - S*.78], [LU[0] - 60, LU[1] - 10]]] });
    view(c, 0, [[0, 640, 556, 1.05]], {}, () => top(c, .4, { k: 1, k2: 1.14, br: 0, face: spider }));
    full(c, () => { c.fillStyle = lg(c, 0, 0, 1000, 0, [[0, 'rgba(18,20,80,.97)'], [.56, 'rgba(18,20,80,.93)'], [.8, 'rgba(18,20,80,.25)'], [1, 'rgba(18,20,80,0)']]); c.fillRect(0, 0, W, H);
      c.translate(376, 296); c.rotate(-.05); txt(c, 'CLOSE', 14, 0, 236, '#FFFFFF', { st: OL, w: 46, max: 700 }); txt(c, 'YOUR', 14, 238, 236, '#FFFFFF', { st: OL, w: 46, max: 700 }); txt(c, 'MOUTH', 14, 490, 262, '#FFD43B', { st: OL, w: 50, max: 720 }); }); });
  await p.screenshot({ path: path.join(__dirname, 'thumbnail.jpg'), type: 'jpeg', quality: 93 }); await b.close(); })();
