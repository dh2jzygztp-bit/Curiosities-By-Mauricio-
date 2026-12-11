'use strict';
// =====================================================================
//  RABBITS — YouTube thumbnail, Mauricio layer (1080×1920, transparent background).
//  The toon Mauricio (mauricio-tall.js) laughing with his arms spread, in his outback hat, standing where the old
//  character stood in the picture.
//  The picture itself (thumbnail/background_clean.png) is not drawn here: thumbnail.js renders this layer alone
//  and thumbnail/compose.py pastes it on the picture.
//  To try another pose, set window.THUMB_P before the render (see thumbnail/render_mau.js), e.g. {"s":1.5,"x":520}.
// =====================================================================
(function(){
const {S} = NP;

S.T('rb_thumb', (c, lt, s, X) => {
  const P = Object.assign({
    x:540, y:1812, s:1.43,                              // feet position and size: the hat stops just under the red banner
    armL:[1.8, .72, 'open'], armR:[1.8, .72, 'open'],   // arms spread wide, gloves open and inside the frame
    legL:-.04, legR:.07,                                // legs nearly straight; the right boot lands in front of the crate
    tilt:0,
    hatY:-12,                                           // lift the hat a little so the eyebrows show under the brim
  }, window.THUMB_P || {});
  // wide eyes + the big laugh with the tongue (the "can you believe it?" face)
  MAU.EXPR.thumb = {eyes:'w', brow:[-.15, -.15, -8], mouth:'laugh'};
  const hat = (cc, t) => { cc.save(); cc.translate(0, P.hatY); RB.hat(cc, t); cc.restore(); };
  MAU.tallFull(c, P.x, P.y, P.s, {t:2.3, expr:'thumb', armL:P.armL, armR:P.armR, legL:P.legL, legR:P.legR, tilt:P.tilt,
    talk:0, blink:false, noShadow:true, hair:'none', over:hat});
});
})();
