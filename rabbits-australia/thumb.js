'use strict';
// =====================================================================
//  RABBITS — YouTube thumbnail, Mauricio layer (1080×1920, transparent background).
//  Mauricio laughing with his arms up, in his outback hat, standing where the old character stood in the picture.
//  The picture itself (thumbnail/background_clean.png) is not drawn here: thumbnail.js renders this layer alone
//  and thumbnail/compose.py pastes it on the picture.
//  To try another pose, set window.THUMB_P before the render (see thumbnail/render_mau.js), e.g. {"s":2.0,"x":520}.
// =====================================================================
(function(){
const {S} = NP;

S.T('rb_thumb', (c, lt, s, X) => {
  const P = Object.assign({
    x:545, y:1802, s:2.15,                          // feet position and size: the hat just touches the red banner
    armL:[1.8, .6, 'open'], armR:[1.8, .6, 'open'],   // arms up and open, gloves inside the frame
    legL:.14, legR:.30,                             // legs apart; the right foot lands next to the crate
    tilt:0,
  }, window.THUMB_P || {});
  // wide eyes + the big laugh with the tongue (the "can you believe it?" face)
  MAU.EXPR.thumb = {eyes:'w', brow:[-.15, -.15, -14], mouth:'laugh', blush:1};
  MAU.mauFull(c, P.x, P.y, P.s, {t:2.3, expr:'thumb', armL:P.armL, armR:P.armR, legL:P.legL, legR:P.legR, tilt:P.tilt,
    talk:0, blink:false, noShadow:true, hair:'none', over:RB.hat});
});
})();
