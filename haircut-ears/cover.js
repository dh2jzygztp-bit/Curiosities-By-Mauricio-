// The cover: the picture from Blender (python3 scene.py cover cover3d --size 1080x1920 --spp 16 --at 0) and its words.
//   cd Mauricio-New-Plantels && node tools/thumb.js ../haircut-ears/cover.js ../haircut-ears/thumbnail.png hcCover
const pic = new Image(); pic.src = '../haircut-ears/cover3d/cover_0000.jpg'; window.COVER = [pic];
ANI.scenes.hcCover = c => { c.drawImage(pic, 0, 0, 1080, 1920);
  const word = (q, x, y, sz, a, b, mw) => { c.save(); c.font = `${sz}px "Luckiest Guy", "Baloo 2"`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText(q).width; c.translate(x, y); if (m > mw) c.scale(mw/m, mw/m); c.lineJoin = 'round'; c.strokeStyle = '#1A1230'; c.lineWidth = sz*.21; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 12; c.strokeText(q, 0, 0); c.shadowColor = 'rgba(0,0,0,0)'; const g = c.createLinearGradient(0, -sz*.8, 0, 0); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillText(q, 0, 0); c.restore(); };
  word('JUST A', 540, 262, 224, '#FFFFFF', '#DCE6FF', 900); word('TRIM', 540, 508, 276, '#FF6B62', '#E3142B', 900); };
VIDEO({title: 'cover', total: 1, shots: [{tpl: 'seq', pics: '../haircut-ears/cover3d/cover_', n: 1, fps: 15, dur: 1}]});
