// Thumbnail base frames (no captions): Buffett on his stage, pointing up at "99% / AFTER 50" in lights on the giant screen.
//   shot 1 (t 0.5) = vertical 1080x1920 · shot 2 (t 1.5) = wide framing: its middle 1080x608 band becomes the 1280x720 thumbnail
//   cd ../Mauricio-New-Plantels && node tools/thumb.js ../buffett-3d/thumb.js ../buffett-3d/thumb_src/stage_v.png 0.5
//   cd ../Mauricio-New-Plantels && node tools/thumb.js ../buffett-3d/thumb.js ../buffett-3d/thumb_src/stage_h.png 1.5
//   node ../buffett-3d/thumb_compose.js   → out/thumbnail_vertical_1080x1920.png, out/thumbnail_horizontal_1280x720.png
const SCREEN = {lines:['99%', 'AFTER 50', ''], scale:[1, .5, .62], colors:['#ffd23c', '#ffffff'], size:760, fit:.47};
const HERO = (x, z) => ({t:'buf', x, z, s:1, age:80, hi:true, talk:false, fit:false, beats:[[0, 'smug', 'hips', 'pointHi']]});
const still = (p, l, f) => [[0, p, l, f], [1, p, l, f]];
VIDEO({
  title: 'Buffett thumbnail',
  noFade: true,
  captions: [],
  shots: [
    {tpl:'life', dur:1, scene:'stage', bloom:1.3, grade:'rgba(255,180,110,.18)', screen:SCREEN,
     cam:still([0, 1.5, 3.25], [0, 2.4, -2], 48), things:[HERO(-.15, .5)]},
    {tpl:'life', in:'cut', dur:1, scene:'stage', bloom:1.3, grade:'rgba(255,180,110,.18)', screen:{...SCREEN, lines:['99%', 'AFTER 50'], scale:[1, .5], fit:.36},
     cam:still([-.6, 1.5, 4.4], [-.4, 2.3, -2], 76), things:[HERO(-1.0, .6)]},
  ],
});
