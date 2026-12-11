'use strict';
// KOI: icons for the koi-giant short. Loaded with VIDEO({include:['koi.js']}).
//   icon:'koi'     the little koi (white, orange patches, the red HEART mark on its side = "same little koi")
//   icon:'koiBig'  the same koi, now huge: fat body, open mouth, a bit smug
// Drawn at the origin, facing right, about 260 px long, so they work as `icon` in present/versus/year/frame/think
// and as scene props (`{icon:'koi', x, y, s, to, rot}`).
(function(){
const {OL, TAU} = FX;
function heart(c, x, y, r){
  c.beginPath(); c.moveTo(x, y + r*.9);
  c.bezierCurveTo(x - r*1.6, y - r*.1, x - r*.9, y - r*1.2, x, y - r*.45);
  c.bezierCurveTo(x + r*.9, y - r*1.2, x + r*1.6, y - r*.1, x, y + r*.9); c.closePath();
}
function koi(c, t, o, big){
  const wag = Math.sin(t*(big ? 4 : 8))*(big ? .12 : .24), fat = big ? 1.28 : 1, ORANGE = '#FF6B1A', WHITE = '#FFF8EC';
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 8;
  if (o.flip) c.scale(-1, 1); if (o.rot) c.rotate(o.rot);
  c.scale(big ? 1.15 : 1, 1);
  // tail (two soft lobes)
  c.save(); c.translate(-108, 0); c.rotate(wag);
  c.beginPath(); c.moveTo(6, 0); c.bezierCurveTo(-30, -30*fat, -70, -62*fat, -96, -70*fat); c.bezierCurveTo(-84, -30, -92, 14, -96, 70*fat);
  c.bezierCurveTo(-70, 56*fat, -30, 30*fat, 6, 0); c.closePath(); c.fillStyle = '#FFD7B0'; c.fill(); c.stroke();
  c.lineWidth = 4; c.strokeStyle = '#F08A4B'; for (const k of [-40, -14, 14, 40]){ c.beginPath(); c.moveTo(-10, k*.15); c.lineTo(-78, k*1.3); c.stroke(); }
  c.restore();
  c.strokeStyle = OL; c.lineWidth = 8;
  // dorsal fin
  c.beginPath(); c.moveTo(-60, -50*fat); c.bezierCurveTo(-30, -108*fat, 30, -104*fat, 52, -52*fat); c.quadraticCurveTo(-4, -64*fat, -60, -50*fat); c.closePath(); c.fillStyle = '#FFD7B0'; c.fill(); c.stroke();
  // body
  const body = () => { c.beginPath(); c.moveTo(118, 6); c.bezierCurveTo(112, -62*fat, 40, -76*fat, -20, -72*fat); c.bezierCurveTo(-80, -66*fat, -118, -30, -112, 0);
    c.bezierCurveTo(-118, 30, -80, 66*fat, -20, 70*fat); c.bezierCurveTo(44, 76*fat, 112, 62*fat, 118, 6); c.closePath(); };
  body(); c.fillStyle = WHITE; c.fill();
  c.save(); body(); c.clip();
  c.fillStyle = ORANGE; // kohaku patches
  c.beginPath(); c.ellipse(-70, -44*fat, 62, 34*fat, .2, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(24, -56*fat, 52, 28*fat, -.15, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(-92, 40*fat, 40, 22*fat, -.2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(20, -28*fat, 70, 10, -.08, 0, TAU); c.fill(); // shine
  c.fillStyle = 'rgba(120,60,20,.12)'; c.beginPath(); c.ellipse(0, 62*fat, 130, 18, 0, 0, TAU); c.fill();
  c.restore();
  body(); c.stroke();
  // the heart mark: "the same little koi"
  c.save(); c.translate(-18, 10); c.rotate(-.12); c.fillStyle = '#E03131'; c.lineWidth = 5; heart(c, 0, 0, 20*(big ? 1.1 : 1)); c.fill(); c.stroke(); c.restore();
  // gill + pectoral fin
  c.lineWidth = 5; c.beginPath(); c.moveTo(58, -42*fat); c.quadraticCurveTo(44, 4, 58, 44*fat); c.stroke();
  c.save(); c.translate(30, 40*fat); c.rotate(.5 + Math.sin(t*9)*.25); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-30, 36, -64, 22); c.quadraticCurveTo(-44, 4, 0, 0); c.closePath();
  c.fillStyle = '#FFD7B0'; c.fill(); c.lineWidth = 6; c.stroke(); c.restore();
  // eye
  const ex = 86, ey = -18, R = big ? 17 : 19;
  c.lineWidth = 6; c.beginPath(); c.arc(ex, ey, R, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.stroke();
  c.fillStyle = '#1A0F08'; c.beginPath(); c.arc(ex + 4, ey + 1, R*.5, 0, TAU); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + 7, ey - 3, R*.17, 0, TAU); c.fill();
  if (big){ c.lineWidth = 7; c.beginPath(); c.moveTo(ex - 24, ey - R - 4); c.lineTo(ex + 22, ey - R + 8); c.stroke(); } // smug lid
  // mouth + barbels (whiskers)
  c.lineWidth = 6;
  if (big || o.open){
    const op = big ? 1 : .7; c.beginPath(); c.moveTo(112, 6); c.lineTo(140, -22*op); c.quadraticCurveTo(128, 8, 140, 36*op); c.closePath(); c.fillStyle = '#7A1E1E'; c.fill(); c.stroke();
  } else { c.beginPath(); c.moveTo(112, 8); c.quadraticCurveTo(122, 18, 130, 10); c.stroke(); }
  c.lineWidth = 5; c.beginPath(); c.moveTo(116, 0); c.quadraticCurveTo(138, -6 + Math.sin(t*5)*4, 150, 10 + Math.sin(t*5)*4); c.stroke();
  c.beginPath(); c.moveTo(114, 14); c.quadraticCurveTo(134, 24 + Math.sin(t*5 + 1)*4, 138, 42); c.stroke();
  c.restore();
}
FX.ICONS.koi = (c, t, o) => koi(c, t, o || {}, false);
FX.ICONS.koiBig = (c, t, o) => koi(c, t, o || {}, true);
})();
