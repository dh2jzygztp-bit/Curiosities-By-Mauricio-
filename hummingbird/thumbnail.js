// YouTube thumbnail for "Hummingbird" (1080×1920).
// Render from the kit folder:
//   node tools/stills.js ../hummingbird/thumbnail.js ../hummingbird/out/thumb 0.5
VIDEO({
  title: 'Hummingbird — thumbnail',
  include: ['base.js', 'chars.js', 'sets.js', 'shots1.js', 'shots2.js', 'thumb.js'],
  total: 1,
  noBlur: true,
  fade: false,
  captions: false,
  cutSfx: false,
  vignette: 0,
  grain: 0,
  punch: 0,
  shots: [{tpl:'hb_thumb', dur:1}],
});
