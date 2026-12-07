// YouTube thumbnail for "The Cobra Effect" (1080×1920).
// Render from the kit folder:
//   node tools/stills.js ../cobra-effect/thumbnail.js ../cobra-effect/out/thumb 0.5
VIDEO({
  title: 'The Cobra Effect — thumbnail',
  include: ['base.js', 'chars.js', 'sets.js', 'shots1.js', 'shots2.js', 'thumb.js'],
  total: 1,
  noBlur: true,
  fade: false,
  captions: false,
  cutSfx: false,
  vignette: 0,     // keep both words exactly the same yellow
  grain: 0,
  punch: 0,
  shots: [{tpl:'ce_thumb', dur:1}],
});
