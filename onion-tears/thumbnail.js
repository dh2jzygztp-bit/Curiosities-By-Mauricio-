// THUMBNAIL / COVER for the onion short (1080×1920). Two words, one colour.
// Preview: ../Mauricio-New-Plantels/player.html?v=../onion-tears/thumbnail.js  (out/thumbnail.png is a screenshot of frame 0.5 s)
VIDEO({
  title: 'Onion thumbnail',
  use: ['../Mauricio-Diorama-Plantels/diorama.js', 'characters.js', 'thumb-art.js'],
  headlines: true, quietCuts: true, grain: 0, vignette: 0, fadeIn: false, fadeOut: false,
  shots: [{tpl:'world', dur:1, set:{type:'kitchen', lampX:560},
    cam:{keys:[[0, 540, 960, 1]], sway:0},
    cast:[
      {art:'board', x:560, y:1830, s:1.3},
      {art:'onion', x:560, y:1760, s:1.5, expr:'crazy', irisScale:1.35, look:[.45, -.6]},
      {art:'knife', x:1010, y:790, s:1.7, rot:2.45},
      {art:'shade', x:0, y:0, cx:560, cy:1330, r:600, dark:.6},
      {art:'bigword', text:"DON'T", x:540, y:330, size:300, rot:-.04},
      {art:'bigword', text:'CUT', x:540, y:600, size:360, rot:-.04},
    ]}],
});
