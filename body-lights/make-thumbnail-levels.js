// node body-lights/make-thumbnail-levels.js [arm|levels|scream|pressure|shades|nail] ['{"option":value}'] [OUT.jpg]   (1280x720)
//   arm     THE ONE WE USE: four small steps, and level 5 is an arm with a vein about to burst, with SILENT KILLER over it (arm-art.js)  ->  thumbnail.jpg
//   levels  four small steps and a giant level 5: he smiles while a skull with claws tears his face open from inside  ->  thumbnail-skull.jpg
//           (the big face is thumb-eyes/level5.jpg: make-level5.js draws it over the vidIQ picture; '{"sketch":1}' draws the first sketch, '{"mark":"white"}' puts a white 5 on his hair)
//   scream  the same, but he knows it                                                           ->  thumbnail-scream.jpg
//   pressure  the skull has swollen arteries and a pressure gauge for an eye (it gives a hint of the answer) ->  thumbnail-pressure.jpg
//   shades  he lowers his sunglasses and his eyes are yellow                                    ->  thumbnail-shades.jpg
//   nail    the nail with the white spots (level 1) against the torn face (level 5)            ->  thumbnail-nail.jpg
// The drawings are in thumb-art.js.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const D = __dirname + '/', b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const kind = process.argv[2] || 'arm', O = JSON.parse(process.argv[3] || '{}'), OUT = process.argv[4] || D + { arm: 'thumbnail.jpg', levels: 'thumbnail-skull.jpg', scream: 'thumbnail-scream.jpg', pressure: 'thumbnail-pressure.jpg', shades: 'thumbnail-shades.jpg', nail: 'thumbnail-nail.jpg' }[kind];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => console.log(m.text()));
  await p.setContent(`<style>@font-face{font-family:LG;src:url(${b64(path.join(D, '../Mauricio-New-Plantels/fonts/LuckiestGuy.woff2'), 'font/woff2')})}body{margin:0;background:#fff}</style><body></body>`); await p.addScriptTag({ path: D + 'thumb-art.js' }); await p.addScriptTag({ path: D + 'arm-art.js' });
  await p.evaluate(async ({ hair, five5, kind, O }) => { const load = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, i = await load(hair), five = await load(five5); await document.fonts.load('80px LG'); const A = ART({ hair: i }), OL = A.OL, TAU = Math.PI*2, [cv, c] = A.layer(); document.body.appendChild(cv); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 1280, 720);
    const text = (s, x, y, size, fill, o = {}) => { c.save(); c.translate(x, y); if (o.turn) c.rotate(o.turn); c.font = `${size}px LG`; c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; if (o.line !== 0){ c.lineWidth = o.line || size*.16; c.strokeStyle = o.edge || OL; c.strokeText(s, 0, 0); } c.fillStyle = fill; c.fillText(s, 0, 0); const w = c.measureText(s).width; c.restore(); return w; };
    const box = (x, y, w, h, top, low, draw) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, top); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(x, y, w, h); draw && draw(); c.restore(); };
    const put = (x, y, z, f, turn = 0) => { c.save(); A.at(c, x, y, z, turn); f(c); c.restore(); };
    if (kind === 'levels' || kind === 'scream' || kind === 'pressure' || kind === 'arm'){ // four small steps and a giant level 5: his face is torn like paper and something is coming out. "Half of you", half a face
      const X = O.x || [0, 136, 284, 436, 604], Y = O.y || [520, 470, 418, 362], C = [['#5BD66F', '#21A443'], ['#FFE14A', '#F7B500'], ['#FFB03A', '#F57C00'], ['#FF5A4C', '#C8140F']], W = i => X[i + 1] - X[i], M = i => X[i] + W(i)/2, P = O.p || 940, PY = O.py || 402, Z = O.z || 1.4;
      if (kind === 'arm'){ c.save(); c.beginPath(); c.moveTo(O.cut0 ?? 640, -10); c.lineTo(O.cut1 ?? 566, 730); c.lineTo(1290, 730); c.lineTo(1290, -10); c.closePath(); c.save(); c.clip(); c.drawImage(ARM(O), 520, 0, 760, 720); c.restore(); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.restore(); } else if (!O.sketch) c.drawImage(five, O.fivex ?? 524, O.fivey ?? -40, O.five || 760, O.five || 760); else {   // the picture made with vidIQ from this sketch
      const T = []; let sd = O.seed || 7; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647; for (let k = 0; k <= 27; k++) T.push([P + 6 + (k % 2 ? 13 : -13)*(.35 + rnd()*.95) + Math.sin(k*.5)*9, k*28 - 8]); const edge = () => T.forEach(([x, y]) => c.lineTo(x, y));
      put(P, PY, Z, q => { A.body(q); A.head(q, 'fine'); });
      c.save(); c.beginPath(); edge(); c.lineTo(1300, 760); c.lineTo(1300, -20); c.closePath(); c.clip(); let g = c.createLinearGradient(P, 0, 1280, 720); g.addColorStop(0, '#D01A12'); g.addColorStop(1, '#4A0000'); c.fillStyle = g; c.fillRect(P - 40, 0, 400, 720);
      g = c.createRadialGradient(P + 90, 330, 0, P + 90, 330, 430); g.addColorStop(0, 'rgba(255,120,30,.85)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(P - 40, 0, 400, 720); put(P, PY, Z, q => { A.body(q); A.skull(q); });
      c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 28; c.shadowOffsetX = 14; c.beginPath(); c.moveTo(P - 200, -20); edge(); c.lineTo(P - 200, 760); c.closePath(); c.fillStyle = '#000'; c.fill(); c.restore();
      c.beginPath(); T.forEach(([x, y], k) => c.lineTo(x + 9 + (k % 3)*5, y)); T.slice().reverse().forEach(([x, y], k) => c.lineTo(x - 9 - (k % 4)*3, y + 6)); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); }
      // every step is a different thing: a finger, an eye, a toilet, a face
      box(X[0], Y[0], W(0), 720 - Y[0], ...C[0], () => A.finger(c, M(0), Y[0] + 80, 100, 220)); box(X[1], Y[1], W(1), 720 - Y[1], ...C[1], () => A.bigEye(c, M(1), Y[1] + 184, 59));
      box(X[2], Y[2], W(2), 720 - Y[2], ...C[2], () => A.toilet(c, M(2), Y[2] + 208, 122)); box(X[3], Y[3], W(3), 720 - Y[3], ...C[3], () => put(M(3) + 9, Y[3] + 224, .54, q => { A.body(q); A.head(q, 'scared', { sweat: 0 }); }));
      c.fillStyle = OL; for (let k = 0; k < 4; k++){ if (k) c.fillRect(X[k] - 4, Y[k] - 4, 8, 724 - Y[k]); c.fillRect(X[k] - 4, Y[k] - 4, W(k) + 8, 8); } c.fillRect(X[4] - 4, Y[3] - 4, 8, 724 - Y[3]);
      const S = [66, 70, 74, 84]; for (let k = 0; k < 4; k++) text(String(k + 1), M(k), Y[k] + S[k] - (k === 3 ? 2 : 0), S[k], '#FFFFFF'); if (O.mark === 'white') text('5', O.fx || 784, O.fy || 186, O.fs || 186, O.fc || '#FFFFFF', { line: O.fl ?? 24 });
      else { const z = kind === 'arm' ? O.z5 ?? 210 : 196; c.save(); c.translate(...(kind === 'arm' ? [O.x5 ?? 1172, O.y5 ?? 300] : [1052, 214])); c.rotate(.03); c.font = z + 'px LG'; c.textAlign = 'center'; c.lineJoin = 'round'; c.shadowColor = '#FF2A00'; c.shadowBlur = 46; c.lineWidth = 26; c.strokeStyle = '#140203'; c.strokeText('5', 0, 0); c.strokeText('5', 0, 0); c.shadowBlur = 0; const g = c.createLinearGradient(0, -z*.76, 0, 0); g.addColorStop(0, '#FFF3A6'); g.addColorStop(.42, '#FFB31F'); g.addColorStop(1, '#FF3A0A'); c.fillStyle = g; c.fillText('5', 0, 0); c.restore(); }   // the number burns on its forehead
      if (kind === 'arm') text('SILENT KILLER', O.kx ?? 1066, O.ky ?? 82, O.ks ?? 58, '#FFFFFF', { line: 12, edge: '#140203' });
      text(O.a || 'HALF OF YOU', 22, 112, O.sa || 98, '#0B0808', { align: 'left', line: 0 }); text(O.b || 'ARE HERE', 22, 224, O.sb || 118, '#E5190F', { align: 'left', line: 0 });
      c.strokeStyle = c.fillStyle = '#E5190F'; c.lineWidth = 24; c.beginPath(); c.moveTo(60, 292); c.quadraticCurveTo(290, 326, 508, 280); c.stroke(); c.save(); c.translate(546, 270); c.rotate(-.22); c.beginPath(); c.moveTo(34, 0); c.lineTo(-36, -42); c.lineTo(-36, 42); c.closePath(); c.fill(); c.restore();
    }
    if (kind === 'shades'){ // one character, one action: he lowers the sunglasses
      put(O.x || 905, O.y || 330, O.z || 1.36, q => { A.body(q); A.head(q, 'scared', { mouth: 0, look: [0, 3] }); A.shades(q, O.down || 84); A.hand(q, 1088, 262 + (O.down || 84)); });
      text('LEVEL', 282, 236, 172, '#0B0808', { line: 0 }); text('4', 282, 624, 440, '#E5190F', { line: 0 });
    }
    if (kind === 'nail'){ // the two ends of the scale
      box(0, 0, 640, 720, '#5BD66F', '#21A443', () => A.finger(c, 320, 214, 330, 700)); box(640, 0, 640, 720, '#FFFFFF', '#FFFFFF', () => c.drawImage(five, O.nx ?? 590, O.ny ?? 0, O.n || 720, O.n || 720)); c.fillStyle = OL; c.fillRect(634, 0, 12, 720);
      text('LEVEL 1', 320, 150, 150, '#FFFFFF'); text('LEVEL 5', 960, 150, 150, '#FFFFFF');   // 1 = the lightest, 5 = the one you cannot see
    }
  }, { hair: b64(D + 'thumb-eyes/hair.png', 'image/png'), five5: b64(D + (kind === 'scream' || kind === 'pressure' ? `thumb-eyes/level5-${kind}.jpg` : 'thumb-eyes/level5.jpg'), 'image/jpeg'), kind, O });
  await p.screenshot(Object.assign({ path: OUT }, OUT.endsWith('jpg') ? { type: 'jpeg', quality: 95 } : {})); await b.close(); })();
