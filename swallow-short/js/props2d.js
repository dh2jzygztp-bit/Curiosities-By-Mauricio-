// Hand-held 2D props drawn on the toon cards (toon units, hand centre = (x, y)).
const O = '#111111';
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function glass(rot = -.6, fill = .7) {
  return (c, x, y) => {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.lineWidth = 5; c.strokeStyle = O;
    c.fillStyle = 'rgba(200,235,255,.55)'; c.beginPath(); c.moveTo(-26, -70); c.lineTo(26, -70); c.lineTo(20, 40); c.lineTo(-20, 40); c.closePath(); c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(80,180,255,.75)'; c.save(); c.rotate(-rot); c.fillRect(-80, 40 - 110 * fill, 160, 200); c.restore(); c.restore();
    c.beginPath(); c.moveTo(-26, -70); c.lineTo(26, -70); c.lineTo(20, 40); c.lineTo(-20, 40); c.closePath(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-15, -58); c.lineTo(-11, 26); c.stroke();
    c.restore();
  };
}
export function jug(rot = -.9) {
  return (c, x, y) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.lineWidth = 5; c.strokeStyle = O;
    c.fillStyle = 'rgba(200,235,255,.5)'; rr(c, -40, -96, 80, 140, 18); c.fill();
    c.save(); rr(c, -40, -96, 80, 140, 18); c.clip(); c.save(); c.rotate(-rot); c.fillStyle = 'rgba(80,180,255,.7)'; c.fillRect(-120, -30, 240, 200); c.restore(); c.restore();
    rr(c, -40, -96, 80, 140, 18); c.stroke(); c.beginPath(); c.arc(46, -26, 26, -1.3, 1.3); c.stroke();
    c.restore();
  };
}
export function tally(clicks = 0) {
  return (c, x, y) => {
    c.save(); c.translate(x, y - 30); c.lineWidth = 5; c.strokeStyle = O;
    c.fillStyle = '#C9CED3'; c.beginPath(); c.arc(0, 0, 40, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#1B1F24'; rr(c, -28, -14, 56, 26, 5); c.fill();
    c.fillStyle = '#7CFC9A'; c.font = 'bold 22px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(clicks).padStart(3, '0'), 0, 0);
    c.fillStyle = '#C9CED3'; c.beginPath(); c.rect(-8, -62 + (clicks % 2 ? 6 : 0), 16, 22); c.fill(); c.stroke();
    c.restore();
  };
}
export function bottle(rot = -.5) {
  return (c, x, y) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.lineWidth = 5; c.strokeStyle = O;
    c.fillStyle = 'rgba(255,255,255,.95)'; rr(c, -24, -60, 48, 96, 14); c.fill(); c.stroke();
    c.fillStyle = '#8FD3F4'; rr(c, -27, -76, 54, 20, 6); c.fill(); c.stroke();
    c.fillStyle = '#F2C49A'; c.beginPath(); c.moveTo(-12, -76); c.quadraticCurveTo(0, -116, 12, -76); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let i = -40; i < 30; i += 16) { c.beginPath(); c.moveTo(-24, i); c.lineTo(-10, i); c.stroke(); }
    c.restore();
  };
}
export function shield(a = 1) {
  return (c, x, y) => {
    if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y - 20); c.lineWidth = 6; c.strokeStyle = O;
    c.fillStyle = '#4cc9f0'; c.beginPath(); c.moveTo(0, -100); c.quadraticCurveTo(70, -76, 84, -66); c.quadraticCurveTo(84, 40, 0, 96); c.quadraticCurveTo(-84, 40, -84, -66); c.quadraticCurveTo(-70, -76, 0, -100); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.font = '900 30px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SAFETY', 0, -6);
    c.restore();
  };
}
export function mic() {
  return (c, x, y) => {
    c.save(); c.translate(x, y); c.rotate(-.25); c.lineWidth = 5; c.strokeStyle = O;
    c.fillStyle = '#2B2F36'; rr(c, -12, -10, 24, 70, 8); c.fill(); c.stroke();
    c.fillStyle = '#d9dee4'; c.beginPath(); c.arc(0, -36, 30, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = '#8b95a1'; c.lineWidth = 3; for (let i = -54; i < -16; i += 9) { c.beginPath(); c.moveTo(-22, i); c.lineTo(22, i); c.stroke(); }
    c.restore();
  };
}
export function sandwich() {
  return (c, x, y) => {
    c.save(); c.translate(x, y - 10); c.lineWidth = 5; c.strokeStyle = O;
    c.fillStyle = '#E0A85A'; rr(c, -62, -38, 124, 26, 10); c.fill(); c.stroke();
    c.fillStyle = '#7CC142'; c.beginPath(); c.moveTo(-66, -12); for (let i = 0; i <= 8; i++) c.lineTo(-66 + i * 16.5, -12 + (i % 2 ? 8 : -2)); c.lineTo(66, 0); c.lineTo(-66, 0); c.fill(); c.stroke();
    c.fillStyle = '#E2402C'; c.fillRect(-56, -2, 112, 9); c.strokeRect(-56, -2, 112, 9);
    c.fillStyle = '#E0A85A'; rr(c, -62, 6, 124, 26, 10); c.fill(); c.stroke();
    c.restore();
  };
}
export function sparkle(c, x, y, r, t) {
  c.save(); c.translate(x, y); c.rotate(t * 3); c.fillStyle = '#FFF6B0'; c.strokeStyle = O; c.lineWidth = 3;
  c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr2 = i % 2 ? r * .35 : r; c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.closePath(); c.fill(); c.stroke(); c.restore();
}
