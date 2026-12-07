'use strict';
// Thumbnail-only art: a huge word that fills a width, with a thick outline and a hard drop shadow.
(function(){
const {OL, text, fitSize, FONT} = FX;
DIO.art('bigword', (c, a) => {
  const probe = document.createElement('canvas').getContext('2d');
  const size = fitSize(probe, a.text, a.size || 300, a.maxW || 980, FONT, 900);
  text(c, a.text, 0, 0, size, {color:a.color || '#FFE01B', stroke:OL, strokeW:size*.2, shadow:'rgba(0,0,0,.55)'});
});
})();
// a spotlight drawn inside the world (so the words, drawn after it, stay bright)
DIO.art('shade', (c, a) => {
  const g = c.createRadialGradient(a.cx, a.cy, a.r*.5, a.cx, a.cy, a.r*1.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a.dark ?? .6})`);
  c.fillStyle = g; c.fillRect(-200, -200, 1480, 2320);
});
