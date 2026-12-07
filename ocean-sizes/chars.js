'use strict';
// =====================================================================
//  OCEAN SIZES — the creatures, Mauricio's dive gear and the size props.
//  Every creature faces RIGHT, (x, y) = body centre, s = scale, p.t = time.
//    OS.seahorse   pygmy seahorse: pink, knobbly (tubercles) like its coral, curled tail.  s=1 → ~300 px tall
//    OS.turtle     green sea turtle: olive shell with plates, scaly pale skin, beak, flippers.  s=1 → ~640 px long
//    OS.salmon     king (Chinook) salmon: silver, blue-green back with black spots, hooked jaw.  s=1 → ~720 px long
//    OS.shark      great white (adapted from the sea pack): rows of teeth, eyes roll back.  s=1 → ~1150 px long
//    OS.squid      giant squid: red mantle + fins, plate eye, 8 arms + 2 club tentacles with sucker rings.  s=1 → ~1500 px
//    OS.whale      blue whale: mottled blue-grey, throat pleats, tiny dorsal fin, baleen when the mouth opens.  s=1 → ~2200 px
//    OS.whaleEye   the whale's eye in close-up (skin folds, glossy eye, blink)
//    OS.mega       megalodon teaser (a huge shark silhouette with a red rim and a glowing eye)
//    OS.krill, OS.reefFish, OS.jelly
//    Mauricio:     OS.diverBust (bust: wetsuit, twin tanks, mask, snorkel — his hair stays visible)
//                  OS.diverFull (full body: wetsuit, tanks, fins, mask), OS.diverSwim (the same, horizontal)
//    size props:   OS.finger (a real-skin fingertip with its nail), OS.handR (an open hand), OS.tooth,
//                  OS.bus, OS.elephant, OS.scale, OS.kid (a ten-year-old with hair and a real skin tone),
//                  OS.measure (dimension line + label), OS.sil (draw anything as a flat silhouette)
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, rng, text, glow} = FX;
const {path, poly, box, dot, line, grad, shade, P} = NP;
const OS = window.OS = window.OS || {};
const fs = (c, fill, lw = 7, stroke = OL) => { c.fillStyle = fill; c.fill(); if (lw){ c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke(); } };
OS.fs = fs;

// ---------------------------------------------------------------- flat silhouettes (crisp: drawn at the final pixel transform)
const SILC = document.createElement('canvas'); SILC.width = W; SILC.height = H; const sx = SILC.getContext('2d');
OS.sil = function(c, color, fn, o = {}){
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, W, H);
  sx.setTransform(c.getTransform()); fn(sx);
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = color; sx.fillRect(0, 0, W, H); sx.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= (o.alpha ?? 1); c.drawImage(SILC, 0, 0); c.restore();
};

// a cartoon eye (white, pupil, glint, blinking lid). r = radius
function eye(c, x, y, r, o = {}){
  const look = o.look || [0, 0];
  c.beginPath(); c.arc(x, y, r, 0, TAU); fs(c, o.white || '#FFFFFF', Math.max(3, r*.22));
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  const pr = r*(o.pupil || .62);
  if (o.iris){ c.beginPath(); c.arc(x + look[0]*r*.3, y + look[1]*r*.3, pr*1.25, 0, TAU); c.fillStyle = o.iris; c.fill(); }
  c.beginPath(); c.arc(x + look[0]*r*.32, y + look[1]*r*.32, pr, 0, TAU); c.fillStyle = OL; c.fill();
  c.beginPath(); c.arc(x + look[0]*r*.32 + pr*.35, y + look[1]*r*.32 - pr*.4, pr*.36, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
  const lid = o.blink ? 1 : (o.lid || 0);
  if (lid > 0){ c.fillStyle = o.lidCol || '#E8A0B0'; c.fillRect(x - r - 2, y - r - 2, 2*r + 4, (2*r + 4)*lid); c.lineWidth = Math.max(3, r*.2); c.strokeStyle = OL; c.beginPath(); c.moveTo(x - r, y - r + 2*r*lid); c.lineTo(x + r, y - r + 2*r*lid); c.stroke(); }
  c.restore();
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = Math.max(3, r*.22); c.strokeStyle = OL; c.stroke();
}
OS.eye = eye;
// a tube drawn as a chain of circles (outline pass, then fill pass) so it reads as one tapered limb
function tube(c, pts, w0, w1, fill, lw = 6){
  const n = pts.length;
  c.fillStyle = OL; for (let i = 0; i < n; i++){ const r = lerp(w0, w1, i/(n - 1)) + lw*.5; c.beginPath(); c.arc(pts[i][0], pts[i][1], r, 0, TAU); c.fill(); }
  c.fillStyle = fill; for (let i = 0; i < n; i++){ const r = lerp(w0, w1, i/(n - 1)) - lw*.5; if (r > 0){ c.beginPath(); c.arc(pts[i][0], pts[i][1], r, 0, TAU); c.fill(); } }
}
OS.tube = tube;

// ================================================================= PYGMY SEAHORSE
OS.seahorse = function(c, x, y, s, p = {}){
  const t = p.t || 0, col = p.col || '#FF7096', light = '#FFB3C6', dark = '#D63E68', knob = p.knob || '#FFC9D6';
  c.save(); c.translate(x, y + Math.sin(t*2.3 + (p.ph || 0))*6); c.rotate((p.rot || 0) + Math.sin(t*1.6 + (p.ph || 0))*.05); c.scale(s*(p.flip ? -1 : 1), s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // the curled tail (curls forward, under the belly)
  const pts = [];
  for (let i = 0; i <= 30; i++){ const u = i/30;
    if (u < .3){ const k = u/.3; pts.push([lerp(0, -4, k), lerp(56, 116, k)]); }
    else { const k = (u - .3)/.7, a = 3.55 - k*4.9 - Math.sin(t*1.4 + (p.ph || 0))*.18*k, r = lerp(25, 6, k); pts.push([22 + Math.cos(a)*r, 125 + Math.sin(a)*r]); } }
  tube(c, pts, 15, 5, col, 6);
  for (let i = 4; i < 28; i += 5){ const [px, py] = pts[i]; c.beginPath(); c.arc(px - 4, py - 3, 4.5, 0, TAU); fs(c, knob, 2.5); }
  // dorsal fin (fluttering fast, translucent)
  c.save(); c.translate(-44, -6); c.scale(.65 + .35*Math.abs(Math.sin(t*22)), 1);
  c.beginPath(); c.moveTo(4, -26); c.quadraticCurveTo(-40, -20, -42, 4); c.quadraticCurveTo(-36, 24, 4, 26); c.closePath(); fs(c, 'rgba(255,214,226,.85)', 4);
  c.strokeStyle = 'rgba(214,62,104,.6)'; c.lineWidth = 2.5; for (let i = -2; i <= 2; i++){ c.beginPath(); c.moveTo(2, i*9); c.lineTo(-36, i*12); c.stroke(); } c.restore();
  // body
  const body = () => { c.beginPath(); c.moveTo(-18, -128);
    c.bezierCurveTo(-4, -152, 30, -148, 38, -122); c.bezierCurveTo(52, -116, 70, -112, 84, -104); c.quadraticCurveTo(95, -98, 86, -87);
    c.bezierCurveTo(72, -85, 52, -88, 40, -82); c.bezierCurveTo(30, -74, 30, -64, 34, -56); c.bezierCurveTo(80, -36, 76, 30, 30, 56);
    c.bezierCurveTo(22, 62, 14, 66, 8, 66); c.lineTo(-14, 62); c.bezierCurveTo(-46, 40, -52, -30, -28, -70); c.bezierCurveTo(-36, -90, -34, -114, -18, -128); c.closePath(); };
  body(); c.fillStyle = grad(c, -40, 0, 70, 0, [[0, dark], [.45, col], [1, light]]); c.fill();
  c.save(); body(); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; for (let i = 0; i < 7; i++){ const yy = -48 + i*15; c.beginPath(); c.moveTo(-50, yy - 8); c.quadraticCurveTo(10, yy + 4, 80, yy - 2); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(36, -10, 16, 40, -.2, 0, TAU); c.fill();
  c.restore();
  body(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  // knobs (tubercles), the pygmy's camouflage
  for (const [kx, ky, kr] of [[-6, -148, 9], [12, -150, 8], [-30, -84, 8], [-42, -40, 9], [-44, 4, 8], [-36, 40, 8], [50, -40, 7], [58, -6, 8], [50, 30, 7], [-4, -30, 7], [16, 10, 7], [20, -110, 0]]){
    if (!kr) continue; c.beginPath(); c.arc(kx, ky, kr, 0, TAU); fs(c, knob, 3); c.beginPath(); c.arc(kx - kr*.3, ky - kr*.3, kr*.35, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); }
  // pectoral fin behind the head
  c.save(); c.translate(-6, -74); c.rotate(Math.sin(t*20)*.3); c.beginPath(); c.ellipse(-12, 0, 14, 8, 0, 0, TAU); fs(c, 'rgba(255,214,226,.9)', 3); c.restore();
  // cheek blush + smile at the snout
  c.fillStyle = 'rgba(255,90,130,.55)'; c.beginPath(); c.ellipse(40, -98, 11, 7, 0, 0, TAU); c.fill();
  c.lineWidth = 3.5; c.strokeStyle = OL; c.beginPath(); c.moveTo(76, -90); c.quadraticCurveTo(82, -86, 88, -90); c.stroke();
  // eye (wink option)
  if (p.wink){ c.lineWidth = 5; c.beginPath(); c.moveTo(10, -114); c.quadraticCurveTo(22, -124, 34, -114); c.stroke(); }
  else eye(c, 22, -114, 15, {look:p.look || [.4, 0], blink:p.blink, lidCol:col, iris:'#3A1A2A'});
  c.restore();
};

// ================================================================= GREEN SEA TURTLE
OS.turtle = function(c, x, y, s, p = {}){
  const t = p.t || 0, sw = p.swim ?? 1, f = Math.sin(t*2.4*sw);
  const shellA = '#8A7A3E', shellB = '#5A4E26', plate = '#9C8A48', plateL = '#B4A15C', skin = '#C8BA86', skinD = '#8F8152', scale = '#7E7044';
  c.save(); c.translate(x, y + Math.sin(t*1.8)*8); c.rotate((p.rot || 0) + f*.03); c.scale(s*(p.flip ? -1 : 1), s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const flipper = (bx, by, ang, len, w, col) => { c.save(); c.translate(bx, by); c.rotate(ang);
    c.beginPath(); c.moveTo(0, -w*.5); c.bezierCurveTo(len*.4, -w*.9, len*.85, -w*.5, len, 0); c.bezierCurveTo(len*.8, w*.35, len*.35, w*.6, 0, w*.5); c.closePath(); fs(c, col, 7);
    c.save(); c.clip(); c.fillStyle = shade(col, .8); for (let i = 0; i < 6; i++){ c.beginPath(); c.ellipse(len*(.18 + i*.13), -w*.05 + (i % 2)*w*.1, w*.14, w*.11, 0, 0, TAU); c.fill(); } c.restore();
    c.restore(); };
  // far flippers (behind the shell, darker)
  flipper(150, 10, -.55 - f*.5, 250, 70, skinD);
  flipper(-190, 30, 2.55 + f*.2, 110, 56, skinD);
  // neck + head
  c.beginPath(); c.moveTo(190, -30); c.quadraticCurveTo(250, -40, 280, -36); c.lineTo(286, 34); c.quadraticCurveTo(240, 40, 190, 40); c.closePath(); fs(c, skin, 7);
  c.save(); c.translate(318, -6); c.rotate(Math.sin(t*1.3)*.04);
  c.beginPath(); c.moveTo(-46, -34); c.bezierCurveTo(-10, -62, 52, -56, 70, -18); c.quadraticCurveTo(84, 0, 72, 16); c.bezierCurveTo(50, 40, -20, 46, -48, 30); c.closePath(); fs(c, skin, 7);
  c.save(); c.clip(); c.fillStyle = scale; for (const [hx, hy, hw, hh] of [[0, -38, 22, 12], [28, -40, 16, 11], [-24, -24, 16, 12], [10, -22, 12, 9], [46, -26, 12, 8], [-30, 4, 12, 9]]){ c.beginPath(); c.roundRect(hx - hw/2, hy - hh/2, hw, hh, 4); c.fill(); } c.restore();
  // beak
  c.beginPath(); c.moveTo(70, -18); c.quadraticCurveTo(90, -4, 76, 14); c.quadraticCurveTo(66, 6, 56, 6); c.closePath(); fs(c, '#6B5E36', 5);
  c.lineWidth = 4; c.strokeStyle = OL; c.beginPath(); c.moveTo(74, 10); c.quadraticCurveTo(40, 22, 6, 14); c.stroke();
  // calm, wise eye (half lid)
  eye(c, 26, -12, 15, {look:p.look || [.5, .1], lid:p.blink ? 1 : (p.lid ?? .42), lidCol:skinD, iris:'#5A3A1E'});
  c.restore();
  // shell
  const shell = () => { c.beginPath(); c.moveTo(-250, 18); c.bezierCurveTo(-232, -150, 220, -170, 252, 6); c.bezierCurveTo(200, 66, -190, 72, -250, 18); c.closePath(); };
  shell(); c.fillStyle = grad(c, 0, -150, 0, 60, [[0, shellA], [1, shellB]]); c.fill();
  c.save(); shell(); c.clip();
  // plastron edge (the pale belly plate)
  c.fillStyle = '#E3D49C'; c.beginPath(); c.moveTo(-260, 26); c.bezierCurveTo(-200, 60, 200, 62, 262, 12); c.lineTo(262, 90); c.lineTo(-260, 90); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
  // scutes: central row + side row + marginal plates
  const sc = (pts, col) => { poly(c, pts, col, 5, '#3E3518'); };
  for (let i = 0; i < 5; i++){ const cx = -170 + i*85; sc([[cx - 38, -106 + Math.abs(i - 2)*10], [cx + 38, -108 + Math.abs(i - 2)*10], [cx + 46, -70], [cx + 34, -40], [cx - 34, -40], [cx - 46, -70]], i % 2 ? plate : plateL); }
  for (let i = 0; i < 4; i++){ const cx = -130 + i*90; sc([[cx - 44, -40], [cx + 44, -40], [cx + 40, 4], [cx - 40, 4]], i % 2 ? plateL : plate); }
  for (let i = 0; i < 11; i++){ const cx = -230 + i*46; sc([[cx - 20, 6 + Math.abs(i - 5)*1.5], [cx + 22, 6 + Math.abs(i - 5)*1.5], [cx + 20, 30], [cx - 18, 30]], plate); }
  c.fillStyle = 'rgba(255,255,230,.22)'; c.beginPath(); c.ellipse(-30, -110, 170, 24, -.05, 0, TAU); c.fill();
  c.restore();
  shell(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  // near flippers
  flipper(-180, 34, 2.2 - f*.25, 120, 58, skin);
  flipper(130, 34, .5 + f*.55, 290, 78, skin);
  c.restore();
};

// ================================================================= KING (CHINOOK) SALMON
OS.salmon = function(c, x, y, s, p = {}){
  const t = p.t || 0, sw = p.swim ?? 1, tail = Math.sin(t*7*sw)*.22, jaw = clamp(p.jaw ?? .35);
  c.save(); c.translate(x, y + Math.sin(t*2.6)*5); c.rotate(p.rot || 0); c.scale(s*(p.flip ? -1 : 1), s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const finC = '#5E7F86', finD = '#3E5A62';
  // tail (forked)
  c.save(); c.translate(-280, 0); c.rotate(tail);
  c.beginPath(); c.moveTo(10, -26); c.quadraticCurveTo(-60, -60, -120, -120); c.quadraticCurveTo(-96, -40, -80, 0); c.quadraticCurveTo(-96, 40, -120, 120); c.quadraticCurveTo(-60, 60, 10, 26); c.closePath();
  fs(c, grad(c, 0, -120, 0, 120, [[0, '#3D6A74'], [.5, '#8FAAB2'], [1, '#5E7F86']]), 7);
  c.save(); c.clip(); const RT = rng(5); c.fillStyle = '#1A1A1A'; for (let i = 0; i < 12; i++){ c.beginPath(); c.arc(-20 - RT()*90, (RT() - .5)*180, 4 + RT()*4, 0, TAU); c.fill(); } c.restore();
  c.restore();
  // dorsal + adipose + anal + pelvic fins
  c.beginPath(); c.moveTo(40, -96); c.quadraticCurveTo(-10, -170, -70, -158); c.quadraticCurveTo(-60, -120, -70, -86); c.closePath(); fs(c, finC, 6);
  c.beginPath(); c.moveTo(-190, -56); c.quadraticCurveTo(-210, -84, -230, -76); c.quadraticCurveTo(-222, -60, -216, -48); c.closePath(); fs(c, finC, 5);
  c.beginPath(); c.moveTo(-150, 56); c.quadraticCurveTo(-190, 100, -220, 96); c.quadraticCurveTo(-210, 70, -200, 44); c.closePath(); fs(c, finD, 5);
  c.beginPath(); c.moveTo(-10, 80); c.quadraticCurveTo(-40, 124, -70, 118); c.quadraticCurveTo(-64, 96, -60, 74); c.closePath(); fs(c, finD, 5);
  // body
  const body = () => { c.beginPath(); c.moveTo(316, -4);
    c.bezierCurveTo(300, -70, 200, -104, 60, -104); c.bezierCurveTo(-80, -104, -200, -64, -282, -24); c.lineTo(-282, 24);
    c.bezierCurveTo(-200, 66, -60, 100, 80, 96); c.bezierCurveTo(200, 92, 290, 50, 316, -4); c.closePath(); };
  body(); c.fillStyle = grad(c, 0, -104, 0, 96, [[0, '#2B6470'], [.35, '#6E98A3'], [.5, '#C9D6DC'], [.75, '#EEF2F4'], [1, '#D7DEE2']]); c.fill();
  c.save(); body(); c.clip();
  // rosy spawning flush along the side + black spots on the back
  c.fillStyle = 'rgba(214,92,110,.28)'; c.beginPath(); c.ellipse(-20, 14, 240, 26, -.02, 0, TAU); c.fill();
  const R = rng(9); c.fillStyle = '#141414'; for (let i = 0; i < 46; i++){ const sx = -270 + R()*480, sy = -100 + R()*70 + (sx < -100 ? 20 : 0); c.beginPath(); c.ellipse(sx, sy, 4 + R()*4, 3 + R()*3, 0, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-270, 0); c.quadraticCurveTo(0, -18, 230, -24); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(40, -40, 200, 12, -.04, 0, TAU); c.fill();
  c.restore();
  // gill cover
  c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(196, -70); c.bezierCurveTo(166, -30, 166, 30, 200, 70); c.stroke();
  c.lineWidth = 4; c.strokeStyle = 'rgba(160,60,70,.6)'; c.beginPath(); c.moveTo(186, -50); c.bezierCurveTo(166, -10, 168, 30, 190, 56); c.stroke();
  body(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  // mouth: a dark wedge that opens, teeth on both jaws, and the hooked upper jaw (kype) curling over it
  const cx0 = 236, cy0 = 16, ut = [322, 0], lt = [306, 26 + jaw*44];
  c.beginPath(); c.moveTo(cx0, cy0); c.lineTo(ut[0], ut[1]); c.quadraticCurveTo(lt[0] + 14, (ut[1] + lt[1])/2, lt[0], lt[1]); c.closePath(); c.fillStyle = '#4A1018'; c.fill();
  c.save(); c.clip(); c.fillStyle = '#B8344E'; c.beginPath(); c.ellipse(cx0 + 40, lt[1] - 4, 50, 12, .2, 0, TAU); c.fill(); c.restore();
  for (let i = 0; i < 5; i++){ const u = .2 + i*.17, tx = lerp(cx0, ut[0], u), ty = lerp(cy0, ut[1], u); poly(c, [[tx - 6, ty - 1], [tx + 1, ty + 13], [tx + 6, ty - 1]], '#FFFDF2', 2.5); }
  for (let i = 0; i < 4; i++){ const u = .25 + i*.2, tx = lerp(cx0, lt[0], u), ty = lerp(cy0, lt[1], u); poly(c, [[tx - 6, ty + 1], [tx + 1, ty - 12], [tx + 6, ty + 1]], '#FFFDF2', 2.5); }
  c.beginPath(); c.moveTo(cx0, cy0); c.lineTo(lt[0], lt[1]); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
  c.beginPath(); c.moveTo(cx0 + 10, cy0 - 4); c.lineTo(ut[0] - 4, ut[1] - 2); c.lineWidth = 5; c.stroke();
  c.beginPath(); c.moveTo(270, -14); c.bezierCurveTo(300, -20, 326, -16, 334, 4); c.quadraticCurveTo(338, 24, 322, 30); c.quadraticCurveTo(322, 14, 306, 8); c.lineTo(272, 6); c.closePath(); fs(c, '#93AAB3', 6);
  // pectoral fin
  c.save(); c.translate(160, 50); c.rotate(.5 + Math.sin(t*5)*.15); c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(-70, 10, -96, 44); c.quadraticCurveTo(-40, 30, 0, 12); c.closePath(); fs(c, finC, 5); c.restore();
  // mean stare: yellow iris, heavy brow
  eye(c, 248, -30, 19, {look:p.look || [.6, .1], iris:'#E8C547', pupil:.5, blink:p.blink});
  c.beginPath(); c.moveTo(218, -58); c.quadraticCurveTo(250, -60, 276, -38); c.lineTo(274, -28); c.quadraticCurveTo(248, -46, 218, -46); c.closePath(); fs(c, '#244F5A', 5);
  c.restore();
};

// ================================================================= GREAT WHITE SHARK (adapted from the sea pack)
const SK = {top:'#4C5D72', mid:'#7489A0', belly:'#F4F1EA', bellyS:'#D8D3C8', mouth:'#3A0A10', gum:'#B8344E', tooth:'#FFFDF2', fin:'#56687E'};
function sharkBody(c){ c.beginPath(); c.moveTo(545, -4); c.bezierCurveTo(515, -78, 395, -138, 205, -152); c.bezierCurveTo(15, -168, -225, -124, -365, -58); c.bezierCurveTo(-405, -40, -432, -28, -455, -20);
  c.lineTo(-455, 20); c.bezierCurveTo(-412, 30, -332, 72, -182, 112); c.bezierCurveTo(-22, 152, 232, 142, 362, 96); c.bezierCurveTo(445, 66, 505, 42, 545, -4); c.closePath(); }
function sharkTail(c, ang, cols){ c.save(); c.translate(-448, 0); c.rotate(ang); c.beginPath(); c.moveTo(4, -24); c.quadraticCurveTo(-70, -120, -175, -268); c.quadraticCurveTo(-148, -130, -118, -8); c.quadraticCurveTo(-140, 95, -168, 205); c.quadraticCurveTo(-66, 112, 4, 24); c.closePath();
  fs(c, grad(c, 0, -260, 0, 200, [[0, cols.top], [1, cols.mid]]), 10); c.restore(); }
function sharkEye(c, p){
  const x = 398, y = -50, mood = p.mood || 'angry';
  c.save();
  if (p.eyeGlow) glow(c, x, y, 80, p.eyeGlow, .9);
  if (mood === 'roll'){ // attacking: the eye rolls back, white
    c.beginPath(); c.ellipse(x, y, 26, 23, 0, 0, TAU); fs(c, '#F2F4F7', 5); c.beginPath(); c.ellipse(x - 14, y + 6, 10, 9, 0, 0, TAU); c.fillStyle = '#9AA5B1'; c.fill();
  } else {
    c.beginPath(); c.ellipse(x, y, 26, 23, 0, 0, TAU); c.fillStyle = '#07090C'; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke();
    c.beginPath(); c.arc(x + 8, y - 8, 6.5, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
    if (mood === 'smug'){ c.beginPath(); c.ellipse(x, y, 23, 21, 0, Math.PI, TAU); c.closePath(); fs(c, SK.mid, 5); }
  }
  const k = mood === 'calm' ? 0 : mood === 'smug' ? -.4 : 1;
  c.beginPath(); c.moveTo(x - 50, y - 40 - 8*k); c.quadraticCurveTo(x, y - 46 + 2*k, x + 44, y - 26 + 14*k); c.lineTo(x + 42, y - 14 + 14*k); c.quadraticCurveTo(x, y - 30, x - 50, y - 28 - 6*k); c.closePath(); fs(c, '#26303D', 5);
  c.restore();
}
function teethRow(c, x0, y0, x1, y1, n, len, dir){
  for (let i = 0; i < n; i++){ const u0 = i/n, u1 = (i + 1)/n, um = (u0 + u1)/2, ax = lerp(x0, x1, u0), ay = lerp(y0, y1, u0), bx = lerp(x0, x1, u1), by = lerp(y0, y1, u1), L = len*(.75 + .35*Math.sin(um*Math.PI)), mx = lerp(x0, x1, um), my = lerp(y0, y1, um);
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(mx + (bx - ax)*.08, my + dir*L); c.lineTo(bx, by); c.closePath(); c.fillStyle = SK.tooth; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OL; c.stroke();
    c.strokeStyle = 'rgba(120,110,90,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(lerp(ax, bx, .3), lerp(ay, by, .3) + dir*L*.2); c.lineTo(mx, my + dir*L*.7); c.stroke(); }
}
function sharkMouth(c, p){
  const jaw = clamp(p.jaw || 0), hx = 300, hy = 66;
  if (jaw < .04){ c.save(); c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(400, 66, 492, 34); c.strokeStyle = OL; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 7; i++){ const u = .12 + i*.12, x = lerp(hx, 492, u), y = lerp(hy, 34, u*u) + 2; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x - 1, y - 16); c.lineTo(x + 8, y); c.closePath(); c.fillStyle = SK.tooth; c.fill(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
    c.restore(); return; }
  const a = jaw*.62, lx = hx + Math.cos(a)*205, ly = hy + Math.sin(a)*205;
  const cav = () => { c.beginPath(); c.moveTo(hx - 6, hy - 4); c.quadraticCurveTo(410, 60, 505, 26); c.lineTo(lx + 10, ly - 4); c.quadraticCurveTo(hx + 90, hy + 70*jaw, hx - 6, hy + 6); c.closePath(); };
  c.save(); cav(); c.fillStyle = SK.mouth; c.fill();
  c.save(); cav(); c.clip(); c.fillStyle = SK.gum; c.beginPath(); c.ellipse(lerp(hx, lx, .5), lerp(hy, ly, .5) + 26, 120, 34, a*.5, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(hx + 20, hy + 10, 50, 0, TAU); c.fill();
  // back rows of teeth (the "300 teeth")
  teethRow(c, 330, 70, 480, 42, 7, 22, 1); teethRow(c, hx + 30, hy + 30, lx - 20, ly - 22, 6, 20, -1);
  c.restore();
  teethRow(c, 312, 62, 498, 30, 9, 34, 1); teethRow(c, hx + 16, hy + 12, lx - 4, ly - 6, 8, 30, -1);
  c.beginPath(); c.moveTo(hx - 30, hy + 30); c.lineTo(hx + 10, hy + 10); c.lineTo(lx + 12, ly - 2); c.quadraticCurveTo(lx - 30, ly + 34, hx + 40, hy + 60 + 30*jaw); c.closePath(); fs(c, SK.belly, 8);
  cav(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.restore();
}
OS.shark = function(c, x, y, s, p = {}){
  const t = p.t || 0, sw = p.swim ?? 1, tail = Math.sin(t*5.5*sw)*.2 + (p.tail || 0), cols = p.cols || SK;
  c.save(); c.translate(x, y + Math.sin(t*2.2)*6); c.rotate(p.rot || 0); c.scale(s*(p.flip ? -1 : 1), s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-318, -54); c.lineTo(-350, -104); c.lineTo(-384, -46); c.closePath(); fs(c, cols.fin, 7);
  c.beginPath(); c.moveTo(-322, 62); c.lineTo(-354, 112); c.lineTo(-380, 54); c.closePath(); fs(c, cols.fin, 7);
  c.beginPath(); c.moveTo(138, -142); c.quadraticCurveTo(40, -248, -36, -346); c.quadraticCurveTo(-58, -254, -130, -128); c.closePath(); fs(c, grad(c, 0, -346, 0, -130, [[0, '#3C4A5C'], [1, cols.mid]]), 10);
  sharkTail(c, tail, cols);
  sharkBody(c); c.fillStyle = grad(c, 0, -168, 0, 60, [[0, cols.top], [1, cols.mid]]); c.fill();
  c.save(); sharkBody(c); c.clip();
  c.beginPath(); c.moveTo(560, 8); const R = rng(4); let px = 560;
  for (const [qx, qy] of [[470, 4], [400, 34], [330, 22], [262, 44], [190, 30], [120, 52], [40, 38], [-40, 50], [-120, 36], [-200, 44], [-290, 28], [-380, 22], [-470, 18]]){ c.lineTo((px + qx)/2, qy + (R() - .5)*16); c.lineTo(qx, qy); px = qx; }
  c.lineTo(-470, 260); c.lineTo(560, 260); c.closePath(); c.fillStyle = cols.belly; c.fill();
  c.fillStyle = cols.bellyS; c.beginPath(); c.ellipse(60, 150, 420, 50, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(190,210,230,.28)'; c.beginPath(); c.ellipse(120, -118, 300, 22, -.05, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(230,238,245,.55)'; c.lineWidth = 5; for (const [a1, b1, a2, b2] of [[90, -72, 30, -36], [62, -88, 4, -52], [460, -40, 430, -10], [480, -30, 452, 4]]){ c.beginPath(); c.moveTo(a1, b1); c.lineTo(a2, b2); c.stroke(); }
  if (p.tint){ c.fillStyle = p.tint; c.fillRect(-600, -400, 1300, 800); }
  c.restore();
  sharkBody(c); c.lineWidth = 10; c.strokeStyle = OL; c.stroke();
  // gills (flex while breathing)
  c.strokeStyle = OL; c.lineWidth = 5; const gb = Math.sin(t*4)*3; for (let i = 0; i < 5; i++){ const gx = 262 - i*22; c.beginPath(); c.moveTo(gx + 6, -64 + i*3); c.quadraticCurveTo(gx - 14 - gb, -8, gx - 2, 46 - i*2); c.stroke(); }
  sharkMouth(c, p); sharkEye(c, p);
  c.fillStyle = OL; c.beginPath(); c.ellipse(500, 4, 8, 4, -.4, 0, TAU); c.fill();
  c.save(); c.translate(160, 98); c.rotate(Math.sin(t*3*sw)*.06); c.beginPath(); c.moveTo(70, -6); c.quadraticCurveTo(-10, 130, -175, 238); c.quadraticCurveTo(-120, 120, -96, 16); c.closePath(); fs(c, grad(c, 0, 0, -100, 240, [[0, cols.mid], [1, '#3C4A5C']]), 10); c.restore();
  c.restore();
};
OS.SK = SK;
// a crown that sits on the shark's head ("king of the ocean")
OS.crown = function(c, x, y, s, rot = 0){
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-90, 40); c.lineTo(-100, -50); c.lineTo(-50, -10); c.lineTo(0, -70); c.lineTo(50, -10); c.lineTo(100, -50); c.lineTo(90, 40); c.closePath(); fs(c, '#FFD43B', 9);
  c.fillStyle = '#F59F00'; c.fillRect(-88, 18, 176, 18); c.lineWidth = 5; c.strokeStyle = OL; c.strokeRect(-88, 18, 176, 18);
  for (const [gx, gy, col] of [[-50, 10, '#E03131'], [0, 4, '#1C7ED6'], [50, 10, '#2FB344']]){ dot(c, gx, gy, 12, col, 5); }
  for (const [gx, gy] of [[-100, -50], [0, -70], [100, -50]]) dot(c, gx, gy, 10, '#FFF3BF', 5);
  c.restore();
};

// ================================================================= GIANT SQUID
// body axis along +x: fins + mantle tip on the left, the huge eye, arms reaching right (toward the camera when p.toCam)
OS.squid = function(c, x, y, s, p = {}){
  const t = p.t || 0, un = clamp(p.uncoil ?? 1), red = '#B3302B', redD = '#6E1715', redL = '#D9574A', suck = '#F3D2BE';
  c.save(); c.translate(x, y + Math.sin(t*1.3)*10); c.rotate(p.rot || 0); c.scale(s*(p.flip ? -1 : 1), s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // an arm: tapered, waving, curling at the tip until it uncoils; suckers along the lower edge
  const arm = (bx, by, ang, len, w0, ph, col, o = {}) => {
    const n = 26, L = [], Rr = [], mid = [];
    let ax = bx, ay = by, a = ang;
    for (let i = 0; i <= n; i++){ const u = i/n;
      const curl = (1 - un)*u*u*6.5*(o.dir || 1), wave = Math.sin(t*1.7 + ph - u*4)*.42*u;
      a = ang + wave + curl + (o.bend || 0)*u;
      if (i){ ax += Math.cos(a)*len/n; ay += Math.sin(a)*len/n; }
      let w = w0*(1 - u*.92); if (o.club && u > .76) w = w0*(.22 + .55*Math.sin(prog(u, .76, 1)*Math.PI));
      mid.push([ax, ay, a, w]); L.push([ax + Math.cos(a - Math.PI/2)*w, ay + Math.sin(a - Math.PI/2)*w]); Rr.push([ax + Math.cos(a + Math.PI/2)*w, ay + Math.sin(a + Math.PI/2)*w]); }
    c.beginPath(); L.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); for (let i = Rr.length - 1; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]); c.closePath();
    fs(c, col, 6);
    c.strokeStyle = 'rgba(255,170,150,.35)'; c.lineWidth = 3; c.beginPath(); mid.forEach((q, i) => { const xx = q[0] + Math.cos(q[2] - Math.PI/2)*q[3]*.45, yy = q[1] + Math.sin(q[2] - Math.PI/2)*q[3]*.45; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }); c.stroke();
    // suckers with toothed rings
    for (let i = 2; i < n; i += (o.club ? 1 : 2)){ const q = mid[i], u = i/n; if (o.club && u < .74) { if (i % 4) continue; }
      const r = Math.max(2.5, q[3]*.42), sxp = q[0] + Math.cos(q[2] + Math.PI/2)*q[3]*.55, syp = q[1] + Math.sin(q[2] + Math.PI/2)*q[3]*.55;
      c.beginPath(); c.arc(sxp, syp, r, 0, TAU); fs(c, suck, 2.5); c.beginPath(); c.arc(sxp, syp, r*.45, 0, TAU); c.fillStyle = '#B5655A'; c.fill(); }
  };
  // far arms (dark)
  for (let i = 0; i < 4; i++) arm(150, -30 + i*14, -.42 + i*.2, 560, 30, i*1.3 + 2, redD, {dir:i % 2 ? 1 : -1});
  // the two long feeding tentacles with clubs
  arm(150, 0, -.12, 1000, 20, .3, red, {club:true, dir:-1}); arm(150, 16, .16, 980, 20, 1.7, red, {club:true, dir:1});
  // fins at the mantle tip
  c.beginPath(); c.moveTo(-560, 0); c.bezierCurveTo(-600, -140, -470, -170, -400, -40); c.lineTo(-400, 40); c.bezierCurveTo(-470, 170, -600, 140, -560, 0); c.closePath(); fs(c, redD, 7);
  // mantle
  const mantle = () => { c.beginPath(); c.moveTo(-600, 0); c.bezierCurveTo(-520, -70, -220, -130, 20, -118); c.quadraticCurveTo(70, -110, 76, -70); c.lineTo(76, 74); c.quadraticCurveTo(70, 112, 20, 118); c.bezierCurveTo(-220, 130, -520, 70, -600, 0); c.closePath(); };
  mantle(); c.fillStyle = grad(c, 0, -130, 0, 130, [[0, redL], [.5, red], [1, redD]]); c.fill();
  c.save(); mantle(); c.clip(); const R = rng(17); for (let i = 0; i < 90; i++){ c.fillStyle = i % 3 ? 'rgba(120,20,20,.5)' : 'rgba(255,140,120,.45)'; c.beginPath(); c.arc(-580 + R()*650, -120 + R()*240, 3 + R()*7, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,220,210,.22)'; c.beginPath(); c.ellipse(-230, -70, 300, 20, -.04, 0, TAU); c.fill(); c.restore();
  mantle(); c.lineWidth = 8; c.strokeStyle = OL; c.stroke();
  // head
  c.beginPath(); c.ellipse(120, 0, 82, 92, 0, 0, TAU); fs(c, grad(c, 0, -90, 0, 90, [[0, redL], [1, redD]]), 8);
  // THE EYE (biggest eye of any animal): glowing ring, dark pupil
  const er = 54, ex = 118, ey = -6, op = clamp(p.eyeOpen ?? 1);
  if (p.eyeGlow !== false) glow(c, ex, ey, 160, 'rgba(255,240,170,.35)');
  c.save(); c.beginPath(); c.ellipse(ex, ey, er + 10, (er + 10)*Math.max(.05, op), 0, 0, TAU); c.clip();
  c.beginPath(); c.arc(ex, ey, er + 10, 0, TAU); c.fillStyle = '#F0E6C8'; c.fill();
  c.beginPath(); c.arc(ex + (p.look?.[0] || 0)*12, ey + (p.look?.[1] || 0)*12, er, 0, TAU); c.fillStyle = grad(c, ex, ey - er, ex, ey + er, [[0, '#3E5C6E'], [1, '#0E1A24']]); c.fill();
  c.beginPath(); c.arc(ex + (p.look?.[0] || 0)*14, ey + (p.look?.[1] || 0)*14, er*.55, 0, TAU); c.fillStyle = '#04070A'; c.fill();
  c.beginPath(); c.arc(ex + 16, ey - 20, 12, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.beginPath(); c.arc(ex - 18, ey + 18, 5, 0, TAU); c.fill();
  c.restore();
  c.beginPath(); c.ellipse(ex, ey, er + 10, (er + 10)*Math.max(.05, op), 0, 0, TAU); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  // near arms
  for (let i = 0; i < 4; i++) arm(170, -40 + i*26, -.5 + i*.34, 620, 34, i*1.1, red, {dir:i % 2 ? -1 : 1});
  c.restore();
};

// ================================================================= BLUE WHALE
// s=1 → ~2200 px long. p.jaw (0..1) opens the mouth (baleen, throat ballooning); p.blink
const WH = {top:'#4F6F8E', mid:'#6F8DAA', belly:'#9FB3C4', pleat:'#B7C7D3', spot:'#93ABC2', dark:'#2E4560'};
function whaleBody(c){ c.beginPath(); c.moveTo(1000, 0);
  c.bezierCurveTo(990, -120, 780, -180, 500, -190); c.bezierCurveTo(200, -215, -50, -215, -300, -200); c.bezierCurveTo(-560, -170, -780, -70, -880, -40); c.lineTo(-930, -22); c.lineTo(-930, 22);
  c.lineTo(-880, 40); c.bezierCurveTo(-760, 90, -560, 170, -300, 190); c.bezierCurveTo(-50, 230, 150, 262, 300, 250); c.bezierCurveTo(650, 230, 960, 120, 1000, 0); c.closePath(); }
OS.whale = function(c, x, y, s, p = {}){
  const t = p.t || 0, sw = p.swim ?? 1, fl = Math.sin(t*1.3*sw)*.22, jaw = clamp(p.jaw || 0), cols = p.cols || WH;
  c.save(); c.translate(x, y + Math.sin(t*.9)*10); c.rotate((p.rot || 0) + Math.sin(t*1.3*sw - 1)*.012); c.scale(s*(p.flip ? -1 : 1), s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // far flipper
  c.save(); c.translate(300, 150); c.rotate(.55 + Math.sin(t*.9)*.08); c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(-60, 120, -150, 300, -210, 340); c.bezierCurveTo(-170, 260, -90, 100, -50, 10); c.closePath(); fs(c, cols.dark, 9); c.restore();
  // flukes (horizontal, seen a little from above), pitching up and down
  c.save(); c.translate(-925, 0); c.rotate(fl); c.scale(1, .36);
  c.beginPath(); c.moveTo(10, -24); c.bezierCurveTo(-60, -40, -150, -120, -250, -150); c.bezierCurveTo(-220, -80, -230, -30, -200, 0); c.bezierCurveTo(-230, 30, -220, 80, -250, 150); c.bezierCurveTo(-150, 120, -60, 40, 10, 24); c.closePath();
  c.fillStyle = grad(c, 0, -150, 0, 150, [[0, cols.top], [1, cols.dark]]); c.fill(); c.restore();
  c.save(); c.translate(-925, 0); c.rotate(fl); c.scale(1, .36); c.beginPath(); c.moveTo(10, -24); c.bezierCurveTo(-60, -40, -150, -120, -250, -150); c.bezierCurveTo(-220, -80, -230, -30, -200, 0); c.bezierCurveTo(-230, 30, -220, 80, -250, 150); c.bezierCurveTo(-150, 120, -60, 40, 10, 24); c.closePath(); c.restore(); c.lineWidth = 9; c.strokeStyle = OL; c.stroke();
  // body (with the lower jaw cut out when the mouth opens)
  const HX = 430, HY = 52;
  const jawShape = () => { c.beginPath(); c.moveTo(HX - 40, HY + 6); c.quadraticCurveTo(720, 70, 1000, 10); c.bezierCurveTo(960, 120, 650, 230, 300, 250); c.lineTo(HX - 60, 240); c.closePath(); };
  c.save();
  if (jaw > .02){ c.beginPath(); c.rect(-2000, -800, 4000, 1600); c.moveTo(HX - 40, HY + 6); c.quadraticCurveTo(720, 70, 1000, 10); c.lineTo(1200, 10); c.lineTo(1200, 600); c.lineTo(HX - 60, 600); c.closePath(); c.clip('evenodd'); }
  whaleBody(c); c.fillStyle = grad(c, 0, -215, 0, 250, [[0, cols.top], [.55, cols.mid], [1, cols.belly]]); c.fill();
  c.save(); whaleBody(c); c.clip();
  const R = rng(23); for (let i = 0; i < 120; i++){ c.fillStyle = i % 4 ? 'rgba(170,195,215,.45)' : 'rgba(40,60,85,.35)'; c.beginPath(); c.ellipse(-900 + R()*1850, -200 + R()*300, 8 + R()*22, 5 + R()*12, R()*3, 0, TAU); c.fill(); }
  // throat pleats
  c.strokeStyle = 'rgba(70,95,120,.55)'; c.lineWidth = 6; for (let i = 0; i < 9; i++){ const yy = 110 + i*18; c.beginPath(); c.moveTo(980 - i*18, 30 + i*14); c.bezierCurveTo(700, yy + 20, 300, yy + 60, -150, 170 + i*6); c.stroke(); }
  c.fillStyle = 'rgba(200,225,240,.25)'; c.beginPath(); c.ellipse(100, -180, 600, 22, -.02, 0, TAU); c.fill();
  if (p.tint){ c.fillStyle = p.tint; c.fillRect(-1300, -400, 2600, 800); }
  c.restore();
  whaleBody(c); c.lineWidth = 12; c.strokeStyle = OL; c.stroke();
  c.restore();
  // mouth line, splash guard + blowholes, dorsal fin
  if (jaw <= .02){ c.beginPath(); c.moveTo(1000, 6); c.quadraticCurveTo(720, 70, HX - 40, HY + 6); c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); }
  c.beginPath(); c.ellipse(640, -186, 70, 22, -.08, Math.PI, TAU); fs(c, cols.top, 8);
  c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(600, -200); c.lineTo(626, -194); c.moveTo(650, -202); c.lineTo(676, -196); c.stroke();
  c.beginPath(); c.moveTo(-520, -160); c.quadraticCurveTo(-560, -200, -610, -204); c.quadraticCurveTo(-590, -170, -600, -136); c.closePath(); fs(c, cols.top, 8);
  // open mouth: dark cavity, baleen comb, lower jaw + ballooning throat
  if (jaw > .02){
    const a = jaw*.42;
    const lowTip = [HX + Math.cos(a)*(1000 - HX), HY + Math.sin(a)*(1000 - HX)];
    c.beginPath(); c.moveTo(HX - 40, HY + 6); c.quadraticCurveTo(720, 70, 1000, 10); c.lineTo(lowTip[0] + 10, lowTip[1] - 10); c.closePath(); c.fillStyle = '#1A0D12'; c.fill();
    c.save(); c.beginPath(); c.moveTo(HX - 40, HY + 6); c.quadraticCurveTo(720, 70, 1000, 10); c.lineTo(lowTip[0] + 10, lowTip[1] - 10); c.closePath(); c.clip();
    for (let i = 0; i < 46; i++){ const u = i/45, bx = lerp(HX, 990, u), by = HY + 4 - u*30 + Math.sin(u*Math.PI)*24; c.fillStyle = i % 2 ? '#2B2A30' : '#3D3B44'; c.fillRect(bx - 7, by, 14, 70 + jaw*90*(1 - Math.abs(u - .5))); }
    c.fillStyle = 'rgba(200,120,130,.5)'; c.beginPath(); c.ellipse(lerp(HX, lowTip[0], .5), lerp(HY, lowTip[1], .5) + 30, 220, 50, a, 0, TAU); c.fill();
    if (p.mouthFn) p.mouthFn(c);
    c.restore();
    c.save(); c.translate(HX - 40, HY + 6); c.rotate(a); c.translate(-(HX - 40), -(HY + 6));
    const bal = 1 + jaw*.5;
    c.beginPath(); c.moveTo(HX - 40, HY + 6); c.quadraticCurveTo(720, 70, 1000, 10); c.bezierCurveTo(960, 120*bal, 650, 230*bal, 300, 250 + 40*jaw); c.bezierCurveTo(200, 250, 100, 200, HX - 60, 120); c.closePath();
    fs(c, grad(c, 0, 0, 0, 300, [[0, cols.mid], [1, cols.pleat]]), 11);
    c.save(); c.clip(); c.strokeStyle = 'rgba(70,95,120,.55)'; c.lineWidth = 6; for (let i = 0; i < 9; i++){ c.beginPath(); c.moveTo(990 - i*30, 30 + i*16*bal); c.bezierCurveTo(700, 110 + i*22*bal, 450, 140 + i*14*bal, 300, 200 + i*8); c.stroke(); } c.restore();
    c.restore();
  }
  // the eye: small (real proportion), heavy lid, just above the corner of the mouth
  const ex = 380, ey = 20;
  c.beginPath(); c.ellipse(ex, ey, 34, 22, 0, 0, TAU); fs(c, cols.dark, 6);
  if (!p.blink){ c.beginPath(); c.ellipse(ex + 2, ey + 2, 17, 15, 0, 0, TAU); c.fillStyle = '#0A0F16'; c.fill(); c.beginPath(); c.arc(ex + 8, ey - 4, 5, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); }
  c.lineWidth = 6; c.strokeStyle = OL; c.beginPath(); c.moveTo(ex - 34, ey - 6); c.quadraticCurveTo(ex, ey - (p.blink ? -10 : 18), ex + 34, ey - 4); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(ex - 40, ey - 24); c.quadraticCurveTo(ex, ey - 40, ex + 40, ey - 22); c.stroke();
  // near flipper
  c.save(); c.translate(320, 160); c.rotate(.35 + Math.sin(t*.9 + 1)*.1); c.beginPath(); c.moveTo(20, -20); c.bezierCurveTo(-40, 130, -120, 310, -190, 370); c.bezierCurveTo(-120, 280, -60, 120, -40, 10); c.closePath(); fs(c, grad(c, 0, 0, 0, 360, [[0, cols.mid], [1, cols.belly]]), 9);
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++){ c.beginPath(); c.arc(-30 - i*24, 80 + i*48, 6, 0, TAU); c.fill(); } c.restore();
  c.restore();
};
OS.WH = WH;
// the whale's eye in extreme close-up: wrinkled skin around a dark glossy eye. r = eye radius. p.open 0..1
OS.whaleEye = function(c, x, y, r, p = {}){
  const t = p.t || 0, op = clamp(p.open ?? 1);
  c.save(); c.translate(x, y);
  // skin folds
  c.strokeStyle = 'rgba(25,40,60,.7)'; c.lineCap = 'round';
  for (let i = 0; i < 6; i++){ const rr = r*(1.25 + i*.28); c.lineWidth = 10 - i; c.beginPath(); c.ellipse(0, 0, rr*1.5, rr*(.85 + Math.sin(t*.8 + i)*.02), 0, Math.PI*1.08, Math.PI*1.92); c.stroke(); c.beginPath(); c.ellipse(0, 0, rr*1.45, rr*.8, 0, Math.PI*.12, Math.PI*.88); c.stroke(); }
  c.beginPath(); c.ellipse(0, 0, r*1.55, r*1.05, 0, 0, TAU); c.fillStyle = '#2E4560'; c.fill(); c.lineWidth = 12; c.strokeStyle = OL; c.stroke();
  c.save(); c.beginPath(); c.ellipse(0, 0, r*1.3, r*.88*Math.max(.04, op), 0, 0, TAU); c.clip();
  c.fillStyle = '#5C3A24'; c.fillRect(-r*1.4, -r, r*2.8, r*2);
  c.beginPath(); c.arc(0, 0, r*.9, 0, TAU); c.fillStyle = grad(c, 0, -r, 0, r, [[0, '#3A2416'], [1, '#120A06']]); c.fill();
  c.beginPath(); c.ellipse(0, 0, r*.55, r*.42, 0, 0, TAU); c.fillStyle = '#020203'; c.fill();
  c.beginPath(); c.ellipse(r*.32, -r*.36, r*.22, r*.16, -.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill();
  c.beginPath(); c.arc(-r*.36, r*.3, r*.08, 0, TAU); c.fill();
  if (p.reflect) p.reflect(c, r);
  c.restore();
  c.beginPath(); c.ellipse(0, 0, r*1.3, r*.88*Math.max(.04, op), 0, 0, TAU); c.lineWidth = 12; c.strokeStyle = OL; c.stroke();
  c.lineWidth = 9; c.beginPath(); c.ellipse(0, -r*.06, r*1.38, r*1.0, 0, Math.PI*1.1, Math.PI*1.9); c.stroke();
  c.restore();
};

// ================================================================= MEGALODON (teaser silhouette)
const MEGA = {top:'#1C0A10', mid:'#2C1218', belly:'#3E1E22', bellyS:'#341A1E', fin:'#220C12'};
OS.mega = function(c, x, y, s, p = {}){
  const t = p.t || 0;
  if (p.teeth) OS.shark(c, x, y, s, {t, jaw:p.jaw || 0, swim:.7, flip:p.flip, cols:MEGA, mood:'roll'});
  else OS.sil(c, p.col || '#12060A', cc => OS.shark(cc, x, y, s, {t, jaw:p.jaw || 0, swim:.7, flip:p.flip}), {alpha:p.alpha ?? 1});
  // red rim along the back + glowing eye
  c.save(); c.translate(x, y + Math.sin(t*2.2)*6); c.scale(s*(p.flip ? -1 : 1), s);
  c.globalAlpha = p.alpha ?? 1;
  c.strokeStyle = 'rgba(255,60,60,.65)'; c.lineWidth = 9; c.beginPath(); c.moveTo(520, -40); c.bezierCurveTo(395, -138, 205, -152, 205, -152); c.bezierCurveTo(15, -168, -225, -124, -365, -58); c.stroke();
  glow(c, 398, -50, 90, 'rgba(255,40,40,.75)'); dot(c, 398, -50, 16, '#FF5A5A', 0); dot(c, 402, -54, 6, '#FFFFFF', 0);
  c.restore();
};

// ================================================================= small life
P.bubbles = function(c, x, y, h, t, n = 6, s = 1, seed = 2){
  const R = rng(seed); c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4*s;
  for (let i = 0; i < n; i++){ const ph = (t*(.4 + R()*.4) + R()) % 1, bx = x + Math.sin(t*3 + i)*14*s + (R() - .5)*40*s, by = y - ph*h, r = (6 + R()*10)*s;
    c.globalAlpha = 1 - ph*.6; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(bx - r*.3, by - r*.3, r*.25, 0, TAU); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
  c.restore();
};
OS.krill = function(c, x, y, s, t = 0, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s*(o.flip ? -1 : 1), s);
  const kick = Math.sin(t*18 + x*.05)*.3;
  c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 3;
  for (let i = 0; i < 5; i++){ c.beginPath(); c.moveTo(-10 + i*9, 8); c.lineTo(-12 + i*9 + Math.sin(kick + i)*5, 22); c.stroke(); }
  c.beginPath(); c.moveTo(34, -2); c.quadraticCurveTo(60, -24, 76, -30); c.moveTo(34, 0); c.quadraticCurveTo(64, -10, 80, -8); c.lineWidth = 2.5; c.stroke();
  c.beginPath(); c.moveTo(-40, 0); c.bezierCurveTo(-34, -18, 20, -20, 38, -4); c.quadraticCurveTo(40, 8, 30, 10); c.bezierCurveTo(0, 16, -30, 14, -40, 0); c.closePath(); fs(c, o.col || '#FF8A65', 4);
  c.save(); c.translate(-40, 0); c.rotate(kick*.6); c.beginPath(); c.moveTo(0, -4); c.lineTo(-20, -12); c.lineTo(-16, 0); c.lineTo(-20, 12); c.lineTo(0, 4); c.closePath(); fs(c, o.col || '#FF8A65', 3); c.restore();
  c.strokeStyle = 'rgba(180,40,30,.6)'; c.lineWidth = 2; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(-26 + i*14, -12); c.lineTo(-28 + i*14, 10); c.stroke(); }
  dot(c, 28, -6, 5, OL, 0); dot(c, 29.5, -7.5, 1.6, '#FFFFFF', 0);
  c.restore();
};
const REEF = [['#FF922B', '#FFFFFF'], ['#339AF0', '#FFD43B'], ['#FFD43B', '#FFD43B'], ['#F06595', '#FFF0F6'], ['#51CF66', '#FFFFFF'], ['#845EF7', '#FFD43B']];
OS.reefFish = function(c, x, y, s, t = 0, kind = 0, flip = false){
  const [a, b] = REEF[kind % REEF.length]; const w = Math.sin(t*14 + x*.03)*.3;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-30, 0); c.lineTo(-58, -22 + w*16); c.lineTo(-50, 0); c.lineTo(-58, 22 + w*16); c.closePath(); fs(c, a, 4);
  c.beginPath(); c.moveTo(10, -24); c.quadraticCurveTo(-10, -40, -26, -22); c.lineTo(-10, -18); c.closePath(); fs(c, a, 3.5);
  c.beginPath(); c.moveTo(44, 0); c.bezierCurveTo(36, -30, -10, -32, -34, -6); c.lineTo(-34, 6); c.bezierCurveTo(-10, 32, 36, 30, 44, 0); c.closePath(); fs(c, a, 4.5);
  if (kind % REEF.length === 0){ c.save(); c.clip(); c.fillStyle = b; c.fillRect(8, -40, 12, 80); c.fillRect(-20, -40, 10, 80); c.restore(); c.beginPath(); c.moveTo(44, 0); c.bezierCurveTo(36, -30, -10, -32, -34, -6); c.lineTo(-34, 6); c.bezierCurveTo(-10, 32, 36, 30, 44, 0); c.closePath(); c.lineWidth = 4.5; c.strokeStyle = OL; c.stroke(); }
  else if (b !== a){ c.fillStyle = b; c.beginPath(); c.ellipse(-4, 4, 18, 8, 0, 0, TAU); c.fill(); }
  dot(c, 26, -6, 6.5, '#FFFFFF', 3); dot(c, 27.5, -6, 3.2, OL, 0);
  c.restore();
};
OS.jelly = function(c, x, y, s, t = 0, col = 'rgba(190,150,255,.55)'){
  const pulse = 1 + Math.sin(t*2.5 + x*.01)*.08;
  c.save(); c.translate(x, y + Math.sin(t*1.2 + x)*12); c.scale(s*pulse, s/pulse);
  c.strokeStyle = 'rgba(220,200,255,.7)'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 6; i++){ c.beginPath(); c.moveTo(-36 + i*14, 10); for (let k = 1; k <= 6; k++) c.lineTo(-36 + i*14 + Math.sin(t*2 + k + i)*8, 10 + k*22); c.stroke(); }
  c.beginPath(); c.moveTo(-50, 12); c.bezierCurveTo(-52, -50, 52, -50, 50, 12); c.quadraticCurveTo(0, 22, -50, 12); c.closePath(); fs(c, col, 4, 'rgba(60,30,110,.8)');
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-14, -18, 14, 8, -.4, 0, TAU); c.fill();
  c.restore();
};

// ================================================================= MAURICIO, THE DIVER
const DIVE = {jacket:'#24384D', jacketL:'#3F5F80', jacketD:'#162333', shirt:'#FFD43B', pocket:'#24384D', pants:'#24384D', pantsD:'#162333', shoes:'#FFD43B'};
// mask + snorkel, drawn in head coordinates (radius 100). Glass is clear so his eyes and brows read; the strap sits low so his hair stays visible.
OS.mask = (cc, t) => {
  cc.save(); cc.beginPath(); cc.arc(0, 0, 104, 0, TAU); cc.clip();
  cc.lineCap = 'butt'; for (const sx of [-1, 1]){ cc.strokeStyle = OL; cc.lineWidth = 22; cc.beginPath(); cc.moveTo(sx*84, -6); cc.lineTo(sx*120, -2); cc.stroke(); cc.strokeStyle = '#2B2F36'; cc.lineWidth = 12; cc.stroke(); } cc.restore();
  cc.beginPath(); cc.moveTo(-22, 34); cc.lineTo(-14, 54); cc.lineTo(14, 54); cc.lineTo(22, 34); cc.closePath(); fs(cc, '#FFD43B', 6);
  cc.beginPath(); cc.roundRect(-88, -62, 176, 100, 38); cc.lineWidth = 17; cc.strokeStyle = OL; cc.stroke(); cc.lineWidth = 8; cc.strokeStyle = '#FFD43B'; cc.stroke();
  cc.beginPath(); cc.roundRect(-82, -58, 164, 92, 32); cc.fillStyle = 'rgba(160,228,255,.14)'; cc.fill();
  cc.save(); cc.beginPath(); cc.roundRect(-82, -58, 164, 92, 32); cc.clip(); cc.strokeStyle = 'rgba(255,255,255,.7)'; cc.lineCap = 'round'; cc.lineWidth = 7; cc.beginPath(); cc.moveTo(-74, 6); cc.lineTo(-62, -40); cc.stroke(); cc.lineWidth = 4; cc.beginPath(); cc.moveTo(-64, 18); cc.lineTo(-58, -2); cc.stroke(); cc.restore();
  // snorkel clipped to the strap
  for (const [col, lw] of [[OL, 30], ['#FF8A2A', 18]]){ cc.strokeStyle = col; cc.lineWidth = lw; cc.lineCap = 'round'; cc.lineJoin = 'round'; cc.beginPath(); cc.moveTo(112, -190); cc.lineTo(118, -40); cc.quadraticCurveTo(116, 30, 70, 60); cc.stroke(); }
  cc.beginPath(); cc.roundRect(96, -212, 36, 30, 9); fs(cc, '#FFD43B', 6);
  cc.beginPath(); cc.roundRect(104, -10, 28, 18, 6); fs(cc, '#2B2F36', 5);
};
function withDive(fn){ const M = MAU.M, keep = {}; for (const k in DIVE){ keep[k] = M[k]; M[k] = DIVE[k]; } try { fn(); } finally { Object.assign(M, keep); } }
function bubblesUp(c, x, y, s, t, n = 5){
  for (let i = 0; i < n; i++){ const k = ((t*.7 + i*.21) % 1), bx = x + Math.sin(t*3 + i*2)*14*s, by = y - k*300*s, r = (8 + i*3)*s*(.7 + k*.5);
    c.globalAlpha = 1 - k*.6; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fillStyle = 'rgba(200,240,255,.25)'; c.fill(); c.lineWidth = Math.max(2, 5*s); c.strokeStyle = 'rgba(230,250,255,.9)'; c.stroke(); }
  c.globalAlpha = 1;
}
// bust: (x, y) = head centre, same options as MAU.mauBust (expr, pose/poseObj, talk, blink, look, tilt, shake...)
OS.diverBust = function(c, x, y, s, p = {}){
  withDive(() => {
    c.save(); c.translate(x, y); c.scale(s, s); if (p.lean) c.rotate(p.lean);
    for (const sx of [-1, 1]){ c.save(); c.translate(sx*172, 40); c.beginPath(); c.roundRect(-36, 20, 72, 400, 32); fs(c, '#FFC94A', 8); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(8, 40, 18, 360);
      c.beginPath(); c.roundRect(-15, -12, 30, 36, 6); fs(c, '#9AA5B1', 7); c.beginPath(); c.roundRect(-24, -26, 48, 16, 6); fs(c, '#5C6773', 6); c.restore(); }
    c.restore();
    const over = p.p?.over;
    MAU.mauBust(c, x, y, s, Object.assign({}, p, {over:(cc, t) => { OS.mask(cc, t); if (over) over(cc, t); },
      prop(cc){ // yellow chest stripe on the wetsuit
        cc.save(); cc.beginPath(); cc.moveTo(-48, 112); cc.bezierCurveTo(-120, 130, -176, 150, -200, 210); cc.bezierCurveTo(-222, 262, -228, 400, -236, 980); cc.lineTo(236, 980); cc.bezierCurveTo(228, 400, 222, 262, 200, 210); cc.bezierCurveTo(176, 150, 120, 130, 48, 112); cc.closePath(); cc.clip();
        cc.fillStyle = grad(cc, -240, 0, 240, 0, [[0, '#2E4660'], [.6, DIVE.jacket], [1, DIVE.jacketD]]); cc.fillRect(-260, 100, 520, 900);
        cc.fillStyle = 'rgba(120,160,200,.25)'; cc.beginPath(); cc.ellipse(-130, 210, 50, 16, -.5, 0, TAU); cc.fill();
        cc.fillStyle = '#FFD43B'; cc.beginPath(); cc.moveTo(-240, 420); cc.lineTo(240, 330); cc.lineTo(240, 372); cc.lineTo(-240, 462); cc.closePath(); cc.fill(); cc.lineWidth = 6; cc.strokeStyle = OL; cc.stroke();
        for (const sx of [-1, 1]){ cc.fillStyle = '#2B2F36'; cc.fillRect(sx*150 - 16, 140, 32, 500); cc.lineWidth = 5; cc.strokeStyle = OL; cc.strokeRect(sx*150 - 16, 140, 32, 500); }
        cc.strokeStyle = '#9AA5B1'; cc.lineWidth = 6; cc.setLineDash([12, 9]); cc.beginPath(); cc.moveTo(0, 130); cc.lineTo(0, 990); cc.stroke(); cc.setLineDash([]);
        cc.restore();
        cc.beginPath(); cc.moveTo(-48, 112); cc.bezierCurveTo(-120, 130, -176, 150, -200, 210); cc.bezierCurveTo(-222, 262, -228, 400, -236, 980); cc.lineTo(236, 980); cc.bezierCurveTo(228, 400, 222, 262, 200, 210); cc.bezierCurveTo(176, 150, 120, 130, 48, 112); cc.lineWidth = 8; cc.strokeStyle = OL; cc.stroke();
        cc.beginPath(); cc.roundRect(-60, 100, 120, 32, 15); fs(cc, DIVE.jacketD, 7);
        cc.beginPath(); cc.arc(-96, 300, 28, 0, TAU); fs(cc, '#A3E635', 7); text(cc, '?', -96, 302, 40, {font:FONT_T, weight:400, color:OL});
        if (p.prop) p.prop(cc); }}));
  });
  if (p.bubbles !== false) bubblesUp(c, x + 118*s, y - 200*s, s, p.t || 0);
};
// full body: (x, y) = feet. p: MAU.mauFull options + kick (0..1 flutter-kicking fins)
OS.diverFull = function(c, x, y, s, p = {}){
  const t = p.t || 0, kick = p.kick ?? 1, k1 = Math.sin(t*7)*.22*kick;
  const legL = (p.legL ?? 0) + k1, legR = (p.legR ?? 0) - k1, kneeL = p.kneeL ?? Math.max(0, Math.sin(t*7))*.35*kick, kneeR = p.kneeR ?? Math.max(0, -Math.sin(t*7))*.35*kick;
  withDive(() => {
    c.save(); c.translate(x, y); c.scale(s*(p.flip ? -1 : 1), s); if (p.lean) c.rotate(p.lean);
    if (p.tanks !== false) for (const sx of [-1, 1]){ c.save(); c.translate(sx*74, -370); c.beginPath(); c.roundRect(-24, 0, 48, 210, 22); fs(c, '#FFC94A', 6); c.beginPath(); c.roundRect(-10, -18, 20, 22, 4); fs(c, '#9AA5B1', 5); c.restore(); }
    // fins behind the feet (replicates mauFull's leg geometry)
    for (const sx of [-1, 1]){
      const a = sx < 0 ? legL : legR, b = sx < 0 ? kneeL : kneeR, hx = sx*26, hy = -164;
      const kx = hx + Math.sin(sx*a)*74 + sx*2, ky = hy + Math.cos(a)*74, sh = 1 - b*.55, fx = kx + Math.sin(sx*a)*76*sh + sx*(2 + b*16), fy = ky + Math.cos(a)*76*sh - b*10;
      c.save(); c.translate(fx + sx*8, fy + 4); c.rotate(sx*a*.8 - b*sx*.3 + Math.sin(t*7 + (sx < 0 ? 0 : Math.PI))*.25*kick);
      c.beginPath(); c.moveTo(-26, -6); c.lineTo(26, -6); c.lineTo(sx*10 + 48, 110); c.quadraticCurveTo(sx*10, 128, sx*10 - 48, 110); c.closePath(); fs(c, '#FFD43B', 6);
      c.strokeStyle = '#F08C00'; c.lineWidth = 5; for (const dx of [-22, 0, 22]){ c.beginPath(); c.moveTo(dx*.5, 6); c.lineTo(sx*10 + dx*1.4, 104); c.stroke(); }
      c.restore();
    }
    c.restore();
    MAU.mauFull(c, x, y, s, Object.assign({noShadow:true}, p, {legL, legR, kneeL, kneeR, over:(cc, tt) => { OS.mask(cc, tt); if (p.over) p.over(cc, tt); }}));
  });
  if (p.bubbles !== false){ const hx = x + (p.flip ? -1 : 1)*108*s*.92, hy = y - 455*s - 190*s*.92; bubblesUp(c, hx, hy, s*.6, t, 4); }
};
// horizontal swimmer: (x, y) = body centre, p.ang = heading (0 = swimming right)
OS.diverSwim = function(c, x, y, s, p = {}){
  c.save(); c.translate(x, y); c.rotate((p.ang || 0) + Math.sin((p.t || 0)*3)*.03);
  OS.diverFull(c, -300*s, 0, s, Object.assign({}, p, {lean:Math.PI/2, bubbles:false, tanks:false, look:p.look || [.6, -.1]}));
  c.restore();
  bubblesUp(c, x + Math.cos(p.ang || 0)*260*s, y - 120*s, s*.6, p.t || 0, 4);
};

// ================================================================= size props
// a real fingertip (the viewer's) with its nail, pointing left. (x, y) = nail centre. s=1 → nail ~120 px long
OS.finger = function(c, x, y, s, o = {}){
  const sk = o.skin || '#EBC1A0', skD = shade(sk, .82);
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(900, -95); c.lineTo(40, -95); c.bezierCurveTo(-60, -95, -110, -40, -110, 10); c.bezierCurveTo(-110, 70, -50, 100, 40, 100); c.lineTo(900, 100); c.closePath(); fs(c, grad(c, 0, -95, 0, 100, [[0, shade(sk, 1.06)], [1, skD]]), 8);
  c.strokeStyle = 'rgba(140,80,50,.45)'; c.lineWidth = 5; for (const xx of [330, 350, 372]){ c.beginPath(); c.moveTo(xx, -80); c.quadraticCurveTo(xx - 20, 0, xx, 80); c.stroke(); }
  c.beginPath(); c.moveTo(130, -66); c.lineTo(-20, -66); c.bezierCurveTo(-74, -66, -84, -12, -84, -2); c.bezierCurveTo(-84, 30, -60, 44, -20, 44); c.lineTo(130, 44); c.quadraticCurveTo(150, -10, 130, -66); c.closePath(); fs(c, '#F7D9D0', 6);
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(-60, -10); c.bezierCurveTo(-60, -40, -30, -50, 0, -50); c.lineTo(60, -50); c.lineTo(60, -40); c.lineTo(-10, -40); c.bezierCurveTo(-40, -40, -50, -26, -52, -10); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-70, -16); c.bezierCurveTo(-70, 20, -50, 34, -20, 34); c.stroke();
  c.restore();
};
// an open hand (palm toward us, fingers up). (x, y) = palm centre. s=1 → ~420 px tall
OS.handR = function(c, x, y, s, o = {}){
  const sk = o.skin || '#D9A27A';
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  const fing = [[-80, -40, -120, -300, 27], [-28, -60, -44, -360, 29], [26, -60, 36, -350, 28], [76, -40, 112, -280, 25]];
  c.fillStyle = OL; for (const [x0, y0, x1, y1, w] of fing){ c.lineWidth = w*2 + 12; c.strokeStyle = OL; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  c.lineWidth = 92; c.strokeStyle = OL; c.beginPath(); c.moveTo(-90, 20); c.lineTo(-170, -90); c.stroke();
  c.beginPath(); c.roundRect(-118, -90, 236, 250, 80); c.fill(); c.fillRect(-90, 100, 180, 200);
  c.strokeStyle = sk; for (const [x0, y0, x1, y1, w] of fing){ c.lineWidth = w*2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  c.lineWidth = 80; c.beginPath(); c.moveTo(-90, 20); c.lineTo(-170, -90); c.stroke();
  c.fillStyle = sk; c.beginPath(); c.roundRect(-112, -84, 224, 238, 74); c.fill(); c.fillRect(-84, 100, 168, 206);
  c.strokeStyle = 'rgba(120,60,30,.4)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-70, 20); c.quadraticCurveTo(0, 50, 80, 0); c.moveTo(-60, 70); c.quadraticCurveTo(10, 60, 60, 110); c.stroke();
  for (const [x0, y0, x1, y1] of fing){ c.fillStyle = 'rgba(255,235,220,.8)'; c.beginPath(); c.ellipse(x1 + (x1 - x0)*.02, y1 + 14, 16, 20, Math.atan2(y1 - y0, x1 - x0) + Math.PI/2, 0, TAU); c.fill(); }
  c.restore();
};
// a megalodon tooth (up to ~18 cm): triangle, serrated, dark root. (x, y) = centre, s=1 → ~420 px tall
OS.tooth = function(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.lineJoin = 'round';
  if (o.glow) glow(c, 0, 0, 420, o.glow);
  c.beginPath(); c.moveTo(-170, 110); c.quadraticCurveTo(-180, 190, -120, 220); c.lineTo(120, 220); c.quadraticCurveTo(180, 190, 170, 110); c.closePath(); fs(c, '#3B2A20', 9);
  c.beginPath(); c.moveTo(-170, 110); for (let i = 0; i <= 18; i++){ const u = i/18, px = lerp(-170, 0, u), py = lerp(110, -260, u); c.lineTo(px + (i % 2 ? -6 : 0), py); } for (let i = 0; i <= 18; i++){ const u = i/18, px = lerp(0, 170, u), py = lerp(-260, 110, u); c.lineTo(px + (i % 2 ? 6 : 0), py); } c.closePath();
  fs(c, grad(c, -170, 0, 170, 0, [[0, '#8A8C86'], [.45, '#D9D4C4'], [1, '#6E6F6A']]), 9);
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(-40, 80); c.lineTo(-6, -200); c.lineTo(10, -200); c.lineTo(-10, 80); c.closePath(); c.fill();
  c.restore();
};
// school bus, side view. (x, y) = centre of the body, s=1 → ~1000 px long
OS.bus = function(c, x, y, s, o = {}){
  c.save(); c.translate(x, y); c.scale(s*(o.flip ? -1 : 1), s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-500, 110); c.lineTo(-500, -150); c.quadraticCurveTo(-500, -180, -470, -180); c.lineTo(330, -180); c.quadraticCurveTo(370, -180, 380, -140); c.lineTo(400, -40); c.lineTo(500, -30); c.quadraticCurveTo(520, -28, 520, 0); c.lineTo(520, 110); c.closePath(); fs(c, o.col || '#FFC425', 10);
  c.fillStyle = '#1A1A1A'; c.fillRect(-500, 50, 1020, 14); c.fillRect(-500, -34, 1020, 10);
  for (let i = 0; i < 8; i++){ c.beginPath(); c.roundRect(-470 + i*100, -150, 80, 100, 10); fs(c, '#9ED8F5', 6); }
  c.beginPath(); c.moveTo(330, -150); c.lineTo(360, -150); c.lineTo(378, -50); c.lineTo(330, -50); c.closePath(); fs(c, '#9ED8F5', 6);
  text(c, 'SCHOOL BUS', -60, 14, 50, {font:FONT_T, weight:400, color:'#1A1A1A'});
  for (const wx of [-330, 330]){ dot(c, wx, 110, 70, '#2B2B2B', 8); dot(c, wx, 110, 30, '#ADB5BD', 6); }
  dot(c, 500, 40, 14, '#FFF3BF', 5); c.fillStyle = '#E03131'; c.beginPath(); c.roundRect(-510, -120, 20, 40, 6); c.fill();
  c.restore();
};
// an elephant, side view, facing right. (x, y) = feet centre, s=1 → ~600 px tall
OS.elephant = function(c, x, y, s, o = {}){
  const t = o.t || 0, g = '#9AA0A8', gD = '#7A8088';
  c.save(); c.translate(x, y); c.scale(s*(o.flip ? -1 : 1), s); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [lx, col] of [[-170, gD], [110, gD]]){ c.beginPath(); c.roundRect(lx, -230, 80, 230, 26); fs(c, col, 8); }
  c.beginPath(); c.moveTo(-250, -260); c.lineTo(-290, -150); c.lineWidth = 12; c.strokeStyle = OL; c.stroke(); c.lineWidth = 6; c.strokeStyle = gD; c.stroke();
  c.beginPath(); c.ellipse(-20, -330, 250, 170, 0, 0, TAU); fs(c, g, 9);
  for (const [lx, col] of [[-230, g], [50, g]]){ c.beginPath(); c.roundRect(lx, -230, 84, 230, 26); fs(c, col, 8); c.fillStyle = '#EDE6D6'; for (let k = 0; k < 3; k++){ c.beginPath(); c.arc(lx + 18 + k*24, -6, 9, Math.PI, TAU); c.fill(); } }
  // head, trunk (swinging), ear (flapping), tusk, eye
  c.beginPath(); c.arc(230, -420, 120, 0, TAU); fs(c, g, 9);
  const sw = Math.sin(t*2)*.12;
  c.beginPath(); c.moveTo(300, -380); c.bezierCurveTo(380 + sw*100, -300, 380 + sw*160, -150, 330 + sw*200, -90); c.lineWidth = 64; c.strokeStyle = OL; c.stroke(); c.lineWidth = 50; c.strokeStyle = g; c.stroke();
  c.strokeStyle = 'rgba(80,85,95,.5)'; c.lineWidth = 4; for (let k = 0; k < 6; k++){ const u = .2 + k*.13; c.beginPath(); c.arc(lerp(300, 330 + sw*200, u) + 50*Math.sin(u*Math.PI), lerp(-380, -90, u), 18, -.5, .9); c.stroke(); }
  c.beginPath(); c.moveTo(310, -350); c.quadraticCurveTo(380, -320, 400, -360); c.lineWidth = 22; c.strokeStyle = OL; c.stroke(); c.lineWidth = 14; c.strokeStyle = '#FFF8E6'; c.stroke();
  c.save(); c.translate(170, -430); c.scale(.85 + .15*Math.sin(t*3), 1); c.beginPath(); c.moveTo(0, -90); c.bezierCurveTo(-170, -130, -190, 80, -40, 100); c.quadraticCurveTo(10, 40, 0, -90); c.closePath(); fs(c, gD, 8); c.restore();
  eye(c, 268, -450, 14, {look:[.4, 0]});
  c.restore();
};
// balance scale: left pan (tongue) vs right pan (elephant), tipping by `tip` (-1..1)
OS.scale = function(c, x, y, s, tip, left, right){
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-160, 40); c.lineTo(160, 40); c.lineTo(100, -20); c.lineTo(-100, -20); c.closePath(); fs(c, '#8C5A30', 9);
  c.beginPath(); c.roundRect(-24, -620, 48, 610, 14); fs(c, '#C9A26B', 8);
  c.save(); c.translate(0, -620); c.rotate(tip*.12);
  c.beginPath(); c.roundRect(-560, -18, 1120, 36, 14); fs(c, '#E0B872', 8); dot(c, 0, 0, 30, '#FFD43B', 8);
  for (const sx of [-1, 1]){ c.save(); c.translate(sx*520, 0); c.rotate(-tip*.12);
    line(c, [[0, 0], [-170, 330]], 6); line(c, [[0, 0], [170, 330]], 6);
    c.beginPath(); c.moveTo(-220, 330); c.lineTo(220, 330); c.quadraticCurveTo(200, 400, 0, 400); c.quadraticCurveTo(-200, 400, -220, 330); c.closePath(); fs(c, '#E0B872', 8);
    if (sx < 0 && left) left(c); if (sx > 0 && right) right(c);
    c.restore(); }
  c.restore(); c.restore();
};
// the whale's tongue on a plate: a big pink blob (≈ 2.7 t)
OS.tongue = function(c, x, y, s, t = 0){
  c.save(); c.translate(x, y); c.scale(s*(1 + Math.sin(t*3)*.02), s*(1 - Math.sin(t*3)*.02));
  c.beginPath(); c.moveTo(-210, 0); c.bezierCurveTo(-230, -150, -60, -190, 40, -170); c.bezierCurveTo(200, -150, 240, -40, 210, 0); c.closePath(); fs(c, grad(c, 0, -180, 0, 0, [[0, '#F7A1B0'], [1, '#D6576F']]), 9);
  c.strokeStyle = 'rgba(160,40,60,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-120, -60); c.quadraticCurveTo(0, -110, 130, -50); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-60, -130, 50, 16, -.3, 0, TAU); c.fill();
  c.restore();
};
// a ten-year-old (real skin tone, hair), standing. (x, y) = feet
OS.kid = function(c, x, y, s, t = 0, o = {}){
  CAST.ball(c, 'friend3', x, y, s, Object.assign({t, expr:o.expr || 'wow', skinTone:'#B97A57', armL:'down', armR:o.armR || 'wave', blink:(t % 3.6) > 3.48, noShadow:true}, o.p || {}));
};
// dimension line with end ticks and a label (k = 0..1 draw-on)
OS.measure = function(c, x0, y0, x1, y1, label, k, o = {}){
  if (k <= 0) return; const e = easeOut(clamp(k)), xm = lerp(x0, x1, e), ym = lerp(y0, y1, e), ang = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(ang)*30, ny = Math.cos(ang)*30;
  const col = o.col || '#FFE14D';
  for (const [w, cc] of [[16, OL], [8, col]]){ line(c, [[x0, y0], [xm, ym]], w, cc); line(c, [[x0 - nx, y0 - ny], [x0 + nx, y0 + ny]], w, cc); if (e > .98) line(c, [[x1 - nx, y1 - ny], [x1 + nx, y1 + ny]], w, cc); }
  if (label && e > .5) P.tag(c, label, (x0 + x1)/2 + (o.dx || 0), (y0 + y1)/2 + (o.dy ?? -80), easeBack(prog(k, .5, 1)), {size:o.size || 80, rot:o.rot ?? -.04, color:o.tagCol || '#E03131', t:o.t});
};
// a size tag that slams in with a little ring
OS.sizeTag = function(c, label, x, y, k, o = {}){ if (k <= 0) return; P.tag(c, label, x, y, k, Object.assign({size:96, rot:-.06, color:'#E03131'}, o)); };
})();
