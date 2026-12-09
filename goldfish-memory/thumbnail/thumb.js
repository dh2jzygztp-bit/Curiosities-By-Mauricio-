// Thumbnail for "Why Can Goldfish REMEMBER You for Months?", drawn with the kit at full sharpness.
// Render:  node ../goldfish-memory/thumbnail/render.js   (from the Mauricio-New-Plantels folder)
// Same pattern as the goldfish short's thumbnail: one huge fish face with a strong emotion, 2–4 words of
// text at the top (the myth crossed out, then WRONG! in yellow with a thick black outline; never a word
// from the title; every text line >= 60 px from every edge, measured on its pixels), a bright burst behind the fish (orange on blue),
// a busy, detailed background and two small story props at the bottom.
(function(){
const {OL, TAU, text, glow, speedLines, menacing, sparkles, fitSize} = FX;
const FT = FX.FONT_T, WORDS = '3 SECONDS?', TRUTH = 'WRONG!', MARGIN = 60;

// light rays + glow + speed lines behind the subject
function burstLight(c, cx, cy, r){
  c.save(); c.translate(cx, cy); c.fillStyle = 'rgba(255,255,255,.17)';
  for (let i = 0; i < 22; i++){ const a0 = i*TAU/22; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r*4, a0, a0 + TAU/44); c.closePath(); c.fill(); }
  c.restore();
  glow(c, cx, cy, r*1.25, 'rgba(255,255,235,.85)');
  speedLines(c, 1.3, cx, cy, {n:44, inner:r*.95, color:'rgba(255,255,255,.75)'});
}
// the myth (white), crossed out with one red slash, then the truth (huge yellow) under it
function mythText(c, x, y, size, rot = -.03){
  c.save(); c.translate(x, y); c.rotate(rot);
  text(c, WORDS, 0, 0, size, {font:FT, weight:400, color:'#FFFFFF', stroke:OL, strokeW:size*.17, shadow:'rgba(0,0,0,.55)'});
  c.font = `400 ${size}px ${FT}`; const w = c.measureText(WORDS).width;
  c.lineCap = 'round';
  for (const [col, lw] of [[OL, size*.16], ['#E03131', size*.09]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-w/2 - size*.1, size*.24); c.lineTo(w/2 + size*.1, -size*.2); c.stroke(); }
  c.restore();
}
function truthText(c, x, y, size, rot = -.03){
  text(c, TRUTH, x, y, size, {font:FT, weight:400, color:'#FFE14D', stroke:OL, strokeW:size*.15, shadow:'rgba(0,0,0,.55)', rot});
}
// bounding box of the pixels a drawing puts on an empty w x h canvas (stroke and shadow included)
function inkBox(w, h, draw){
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g);
  const d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y*w + x)*4 + 3] > 8){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return {x0, x1, y0, y1};
}
// the two text lines as one block, centred in the column [colL, colR], then pushed in to keep MARGIN from every edge;
// the real margins of each line are left in window.THUMB_MARGINS
function textBlock(c, w, h, L){
  const d1 = (g, dx, dy) => mythText(g, L.cx + dx, L.y1 + dy, L.s1, L.rot), d2 = (g, dx, dy) => truthText(g, L.cx + dx, L.y2 + dy, L.s2, L.rot);
  const b1 = inkBox(w, h, g => d1(g, 0, 0)), b2 = inkBox(w, h, g => d2(g, 0, 0));
  const x0 = Math.min(b1.x0, b2.x0), x1 = Math.max(b1.x1, b2.x1), y0 = Math.min(b1.y0, b2.y0);
  let dx = Math.round((L.colL + L.colR)/2 - (x0 + x1 + 1)/2), dy = 0;
  if (x0 + dx < MARGIN) dx = MARGIN - x0; if (w - 1 - (x1 + dx) < MARGIN) dx = w - 1 - MARGIN - x1;
  if (y0 < MARGIN) dy = MARGIN - y0;
  d1(c, dx, dy); d2(c, dx, dy);
  const m = b => ({left:b.x0 + dx, right:w - 1 - (b.x1 + dx), top:b.y0 + dy, bottom:h - 1 - (b.y1 + dy)});
  (window.THUMB_MARGINS = window.THUMB_MARGINS || {})[w + 'x' + h] = {[WORDS]:m(b1), [TRUTH]:m(b2)};
}
// darker water behind the words, for contrast
function topShade(c, w, hh){ const g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(8,40,70,.55)'); g.addColorStop(1, 'rgba(8,40,70,0)'); c.fillStyle = g; c.fillRect(0, 0, w, hh); }
function wanted(c, x, y, s){ FISH.poster(c, x, y, s, 1, (c2) => CAST.toon(c2, 'boy', 0, 470, 1.15, {expr:'mischief', noShadow:true})); }

window.drawThumb = function(c, w, h){
  c.save();
  if (h > w){ // 1080 x 1920 (Shorts)
    FX.bg(c, 2.0, {type:'aquarium'});
    topShade(c, w, 760);
    burstLight(c, 540, 1090, 540);
    menacing(c, 1.0, {spots:[[110, 800], [975, 760], [115, 1380], [985, 1330]], size:1.0});
    FISH.goldfish(c, 530, 1090, 2.6, {t:0, expr:'glare', look:[.15, .1], swim:0});
    sparkles(c, 0, [[900, 760], [190, 1260], [940, 1400]], {size:34});
    // text 7 % smaller than the first version (its second line was MONTHS!, which sets the size), centred on the frame
    const s1 = fitSize(c, WORDS, 200, 860, FT, 400)*.93, s2 = Math.min(fitSize(c, 'MONTHS!', 340, 990, FT, 400)*.93, fitSize(c, TRUTH, 400, 900, FT, 400));
    textBlock(c, w, h, {cx:540, colL:0, colR:w, y1:195, y2:437, s1, s2, rot:-.03});
    wanted(c, 855, 1640, .85);
    MAU.mauBust(c, 235, 1610, .9, {t:0, expr:'shock', pose:'stop'});
  } else {    // 1280 x 720 (video / search)
    const k = w/1080; c.save(); c.translate(0, -1000*k); c.scale(k, k); FX.bg(c, 2.0, {type:'aquarium'}); c.restore();
    topShade(c, w, 420);
    burstLight(c, 860, 400, 330);
    menacing(c, 1.0, {spots:[[1210, 150], [1225, 600], [700, 120]], size:.6});
    FISH.goldfish(c, 900, 420, 1.75, {t:0, expr:'glare', look:[-.15, .1], swim:0, flip:true});
    // text 7 % smaller than the first version (its second line was MONTHS!), centred in the column left of the fish
    const s1 = fitSize(c, WORDS, 120, 540, FT, 400)*.93, s2 = Math.min(fitSize(c, 'MONTHS!', 220, 600, FT, 400)*.93, fitSize(c, TRUTH, 300, 520, FT, 400));
    textBlock(c, w, h, {cx:320, colL:0, colR:640, y1:100, y2:249, s1, s2, rot:-.04});
    wanted(c, 130, 560, .5);
    MAU.mauBust(c, 400, 610, .52, {t:0, expr:'shock', pose:'stop'});
  }
  c.restore();
};
})();
