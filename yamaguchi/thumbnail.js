// YouTube thumbnail for "Bombed twice" (1080×1920).
// Render from the kit folder:
//   node tools/stills.js ../yamaguchi/thumbnail.js ../yamaguchi/out/thumb 0.5
VIDEO({
  title: 'Yamaguchi — thumbnail',
  include: ['base.js', 'chars.js', 'sets.js', 'shots1.js', 'shots2.js', 'thumb.js'],
  total: 1,
  noBlur: true,
  fade: false,
  captions: false,
  cutSfx: false,
  vignette: 0,     // keep both words exactly the same yellow
  grain: 0,
  punch: 0,
  shots: [{tpl:'ym_thumb', dur:1}],
});
