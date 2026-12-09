// Thumbnail for "Why Can Goldfish REMEMBER You for Months?", drawn with the kit at full sharpness.
// Render:  node ../goldfish-memory/thumbnail/render.js   (from the Mauricio-New-Plantels folder)
// Same pattern as the goldfish short's thumbnail: one huge fish face with a strong emotion, 2–4 words of
// yellow text with a thick black outline at the top, a bright burst behind the fish (orange on blue),
// a busy, detailed background and two small story props at the bottom.
(function(){
const {OL, TAU, text, glow, speedLines, menacing, sparkles, fitSize} = FX;
const FT = FX.FONT_T, WORDS = '3 SECONDS?', TRUTH = 'MONTHS!';

// light rays + glow + speed lines behind the subject
function burstLight(c, cx, cy, r){
  c.save(); c.translate(cx, cy); c.fillStyle = 'rgba(255,255,255,.17)';
  for (let i = 0; i < 22; i++){ const a0 = i*TAU/22; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r*4, a0, a0 + TAU/44); c.closePath(); c.fill(); }
  c.restore();
  glow(c, cx, cy, r*1.25, 'rgba(255,255,235,.85)');
  speedLines(c, 1.3, cx, cy, {n:44, inner:r*.95, color:'rgba(255,255,255,.75)'});
}
// the myth (white), crossed out with one red slash, then the truth (huge yellow) under it
function mythText(c, x, y, maxW, size0, rot = -.03){
  c.save(); c.translate(x, y); c.rotate(rot);
  const size = fitSize(c, WORDS, size0, maxW, FT, 400);
  text(c, WORDS, 0, 0, size, {font:FT, weight:400, color:'#FFFFFF', stroke:OL, strokeW:size*.17, shadow:'rgba(0,0,0,.55)'});
  c.font = `400 ${size}px ${FT}`; const w = c.measureText(WORDS).width;
  c.lineCap = 'round';
  for (const [col, lw] of [[OL, size*.16], ['#E03131', size*.09]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-w/2 - size*.1, size*.24); c.lineTo(w/2 + size*.1, -size*.2); c.stroke(); }
  c.restore();
}
function truthText(c, x, y, maxW, size0, rot = -.03){
  const size = fitSize(c, TRUTH, size0, maxW, FT, 400);
  text(c, TRUTH, x, y, size, {font:FT, weight:400, color:'#FFE14D', stroke:OL, strokeW:size*.15, shadow:'rgba(0,0,0,.55)', rot});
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
    mythText(c, 540, 190, 860, 200);
    truthText(c, 540, 450, 990, 340);
    wanted(c, 855, 1640, .85);
    MAU.mauBust(c, 235, 1610, .9, {t:0, expr:'shock', pose:'stop'});
  } else {    // 1280 x 720 (video / search)
    const k = w/1080; c.save(); c.translate(0, -1000*k); c.scale(k, k); FX.bg(c, 2.0, {type:'aquarium'}); c.restore();
    topShade(c, w, 420);
    burstLight(c, 860, 400, 330);
    menacing(c, 1.0, {spots:[[1210, 150], [1225, 600], [700, 120]], size:.6});
    FISH.goldfish(c, 900, 420, 1.75, {t:0, expr:'glare', look:[-.15, .1], swim:0, flip:true});
    mythText(c, 320, 95, 540, 120, -.04);
    truthText(c, 320, 255, 600, 220, -.04);
    wanted(c, 130, 560, .5);
    MAU.mauBust(c, 400, 610, .52, {t:0, expr:'shock', pose:'stop'});
  }
  c.restore();
};
})();
