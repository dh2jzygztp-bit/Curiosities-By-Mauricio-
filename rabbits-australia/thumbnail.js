// YouTube thumbnail for "24 Rabbits Became 200 Million in Australia" (1080×1920): Mauricio layer only.
// Make the whole thumbnail from the kit folder:
//   cd Mauricio-New-Plantels
//   node ../rabbits-australia/thumbnail/render_mau.js ../rabbits-australia/thumbnail.js ../rabbits-australia/thumbnail/mauricio.png
//   python3 ../rabbits-australia/thumbnail/compose.py        ->  ../rabbits-australia/thumbnail.jpg
VIDEO({
  title: 'Rabbits — thumbnail',
  include: ['base.js', 'chars.js', 'thumb.js'],
  total: 1,
  noBlur: true,
  fade: false,
  captions: false,
  cutSfx: false,
  vignette: 0,
  grain: 0,
  punch: 0,
  shots: [{tpl:'rb_thumb', dur:1}],
});
