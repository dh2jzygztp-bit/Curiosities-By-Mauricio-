// make-sketch.js: node make-sketch.js  ->  sketch.jpg (1920 x 1080), a sketch of the thumbnail (and of frame 0, without the words): you open your jacket and the car's check-engine light is on in your chest
const { chromium } = require('playwright'); const path = require('path'), KIT = path.resolve(__dirname, '..', 'Mauricio-New-Plantels');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => console.log(m.text()));
  await p.goto('file://' + KIT + '/player.html?render=1&v=../ear-roach/video.js'); await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.load('900 50px "Inter Display"'));
  await p.evaluate(() => { const W = 1920, H = 1080, TAU = Math.PI*2, OL = MAU.OL, M = MAU.M; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:fixed;left:0;top:0;width:1920px;height:1080px;z-index:9'; document.body.appendChild(cv); const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round';
    const AM = '#FF9A1F', AL = '#FFD66B', X = 1345, Y = 366, S = 2.46, LX = 0, LY = 228;
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#24327F'); g.addColorStop(1, '#161D52'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // the light reaches the wall behind you
    g = c.createRadialGradient(X, Y + LY*S, 60, X, Y + LY*S, 980); g.addColorStop(0, 'rgba(255,150,30,.75)'); g.addColorStop(.45, 'rgba(255,130,30,.28)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const engine = (w, fill, line, lw) => { // the dashboard symbol, centred at 0,0, w wide
      c.save(); c.scale(w/100, w/100); c.translate(-51, -35); const P = new Path2D('M27 20 H46 V12 H35 V3 H70 V12 H59 V20 H69 L79 30 H85 V22 H98 V62 H85 V53 H79 L69 66 H39 L28 55 H21 V60 H8 V27 H21 V33 H27 Z');
      if (lw){ c.lineWidth = lw; c.strokeStyle = line; c.stroke(P); } c.fillStyle = fill; c.fill(P); if (!lw){ c.clip(P); const q = c.createRadialGradient(53, 40, 4, 53, 40, 52); q.addColorStop(0, '#FFF3B0'); q.addColorStop(.42, '#FFC93C'); q.addColorStop(1, '#FF8A12'); c.fillStyle = q; c.fillRect(0, 0, 110, 80); } c.restore(); };
    // body (kit units: head radius 100)
    c.save(); c.translate(X, Y); c.scale(S, S); c.strokeStyle = OL; c.lineWidth = 8;
    MAU.EXPR.luz = Object.assign({}, MAU.EXPR.oops, { mouth: 'teeth' }); MAU.mauBust(c, 0, 0, 1, { expr: 'luz', look: [0, 1], pose: 'idle', t: 0 });
    // the jacket pulled open: white shirt and two flaps
    const shirt = () => { c.beginPath(); c.moveTo(-60, 108); c.bezierCurveTo(-120, 146, -142, 210, -150, 300); c.lineTo(-150, 420); c.lineTo(150, 420); c.lineTo(150, 300); c.bezierCurveTo(142, 210, 120, 146, 60, 108); c.quadraticCurveTo(38, 152, 0, 152); c.quadraticCurveTo(-38, 152, -60, 108); c.closePath(); };
    g = c.createLinearGradient(0, 96, 0, 152); g.addColorStop(0, '#F2C48D'); g.addColorStop(1, '#FFDFA6'); c.fillStyle = g; const nk = () => { c.beginPath(); c.moveTo(-64, 112); c.quadraticCurveTo(-32, 112, -32, 84); c.lineTo(32, 84); c.quadraticCurveTo(32, 112, 64, 112); }; nk(); c.quadraticCurveTo(40, 156, 0, 156); c.quadraticCurveTo(-40, 156, -64, 112); c.fill(); c.lineWidth = 8; nk(); c.stroke(); shirt(); c.fillStyle = '#8E98D0'; c.fill(); c.save(); shirt(); c.clip(); g = c.createRadialGradient(LX, LY, 40, LX, LY, 160); g.addColorStop(0, '#FFC65A'); g.addColorStop(.45, 'rgba(255,170,64,.9)'); g.addColorStop(.75, 'rgba(255,150,70,.45)'); g.addColorStop(1, 'rgba(255,140,80,0)'); c.fillStyle = g; c.fillRect(-200, 100, 400, 340); c.restore(); shirt(); c.stroke();
    c.fillStyle = M.jacketD; for (const q of [-1, 1]){ c.beginPath(); c.moveTo(q*54, 111); c.bezierCurveTo(q*96, 128, q*128, 170, q*140, 225); c.lineTo(q*152, 300); c.lineTo(q*214, 330); c.lineTo(q*222, 250); c.lineTo(q*176, 212); c.lineTo(q*190, 190); c.bezierCurveTo(q*160, 140, q*110, 112, q*70, 100); c.closePath(); c.fill(); c.stroke(); }
    // neck again, over the shirt
    c.restore();
    // head on top, lit from below
    c.save(); c.translate(X, Y); c.scale(S, S); MAU.mauHead(c, { expr: 'luz', look: [0, 1], t: 0 });
    c.save(); c.beginPath(); c.arc(0, 0, 97, 0, TAU); c.clip(); c.globalCompositeOperation = 'multiply'; g = c.createLinearGradient(0, 100, 0, -20); g.addColorStop(0, 'rgba(255,170,70,.85)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(-100, -20, 200, 120); c.restore(); c.restore();
    // the light
    c.save(); c.translate(X + LX*S, Y + LY*S); g = c.createRadialGradient(0, 0, 30, 0, 0, 330); g.addColorStop(0, 'rgba(255,190,60,.95)'); g.addColorStop(.5, 'rgba(255,150,30,.45)'); g.addColorStop(1, 'rgba(255,140,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 330, 0, TAU); c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3; c.fill(); c.restore(); engine(384, AM, OL, 11.5); engine(384, AM); c.restore();
    // your hands hold the jacket open
    c.save(); c.translate(X, Y); c.scale(S, S); for (const q of [-1, 1]){ const e = [[q*192, 214], [q*268, 330], [q*186, 262]]; c.lineCap = c.lineJoin = 'round'; c.beginPath(); e.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.lineWidth = 90; c.strokeStyle = OL; c.stroke(); c.lineWidth = 74; c.strokeStyle = M.jacket; c.stroke(); MAU.hand(c, q*170, 236, 1.05, q*-.5, 'fist', q < 0); } c.restore();
    // words
    const word = (t, x, y, s, col) => { c.font = `900 ${s}px "Inter Display"`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineWidth = s*.2; c.strokeStyle = OL; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); return c.measureText(t).width; };
    c.save(); c.translate(70, 440); c.rotate(-.045); word('YOURS', 0, 0, 214, '#FFFFFF'); const w2 = word('IS ', 0, 232, 250, '#FFFFFF'); word('ON', w2, 232, 250, '#FFB52E'); c.restore(); });
  await p.screenshot({ path: path.join(__dirname, 'sketch.jpg'), type: 'jpeg', quality: 93 }); await b.close(); })();
