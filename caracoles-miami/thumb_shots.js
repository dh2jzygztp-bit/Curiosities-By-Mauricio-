'use strict';
// Thumbnail shot: "1 PET SNAIL = 18,000" — built with the caracoles cast (night garden, inspector Mauricio, the heart snail)
(function(){
const {W, H, TAU, OL, FONT_T, text, clamp, prog, easeOut} = FX;
const {layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM;
T('sn_thumb', (c, lt, s, X) => {
  S.frame(c, s, lt, X, [], () => {
    const cam = {x:0, y:60, z:1.0, r:0};
    SET.garden(c, 3, cam, {night:1, overgrown:1, damage:.3, wallSnails:90, lawnSnails:190, snailK:99, snailAt:0, snailSpread:.8, sprinkler:false});
    layer(c, cam, 1, c => {
      P.swarm(c, 3, -200, 1700, 1500, 300, 40, {s:.75, seed:33, persp:true, k:99, at:0, spread:.7});
      S.mFi(c, 330, 1700, 1.25, s, lt, X, [[0, 'scream', 'hug|hug', [-.6, -.6]]],
        {p:{hold:(cc, {AL, AR}) => { const fx = (AL.hx + AR.hx)/2, fy = (AL.hy + AR.hy)/2 + 70; P.snail(cc, fx - 20, fy, .62, 3, {expr:'smug', noShadow:true}); }}});
    });
    // text — white line + big yellow line, same recipe as the channel we studied
    text(c, '1 PET SNAIL', 540, 250, 150, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:26});
    P.counter(c, 18000, 540, 520, 270);
    P.cbanner(c, 'MIAMI 1966', 690, 1230, 1, {size:80});
  });
}, s => []);
})();
