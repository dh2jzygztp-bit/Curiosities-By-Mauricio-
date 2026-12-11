// YouTube thumbnail for "He Dumped a Tiny Koi Into a Lake" (1080×1920).
// Render from the kit folder:
//   cd Mauricio-New-Plantels
//   node tools/stills.js ../koi-giant/thumbnail.js ../koi-giant/out/thumb 0.5
//   cp ../koi-giant/out/thumb/t000.50.jpg ../koi-giant/thumbnail.jpg
VIDEO({
  title: 'Koi giant — thumbnail',
  style: 'tall',
  include: ['base.js', 'koi.js', 'chars.js', 'sets.js', 'shots1.js', 'thumb.js'],
  total: 1,
  noBlur: true,
  fade: false,
  captions: false,
  cutSfx: false,
  vignette: 0,     // keep both words exactly the same yellow
  grain: 0,
  punch: 0,
  shots: [{tpl:'kj_thumb', dur:1}],
});
