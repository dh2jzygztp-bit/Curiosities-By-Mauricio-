'use strict';
// =====================================================================
//  MAURICIO NEW PLANTELS — character rig
//  Mauricio in two framings, same design as the Arkhipov short
//  (white round head, swoopy dark hair, green jacket with "?" pin,
//  orange trousers), pushed toward the punchy cut-out explainer style:
//  big faces, extreme expressions, big mitten hands, snappy pose swaps.
//
//    mauBust(c, x, y, s, p)  close-up / medium shot. (x,y) = head centre,
//                            head radius = 100*s.  s≈2.6 fills a 1080 frame.
//    mauFull(c, x, y, s, p)  full body. (x,y) = feet.  s=1 → ~560px tall.
//    mauHead(c, p)           just the head (radius 100) at the origin.
//    hand(c, x, y, s, rot, gesture, mirror)
//
//  p (pose/state):
//    expr    one of Object.keys(EXPR)          (default 'neutral')
//    talk    0..1 mouth opening (from the voice envelope)
//    t       time in seconds (drives sweat, tears, sparkles, waving)
//    pose    bust arm pose name, Object.keys(POSES)  or {L:..., R:...}
//    look    [x,y] pupil direction -1..1      blink true/false
//    tilt    head rotation (rad)  headX, headY  head offset
//    lean    whole-body rotation  squash  vertical squash/stretch (1 = none)
//    shake   0..1 tremble          prop(c)  draw something held, before hands
//    (mauFull) hold(c, {AL, AR}) draws a prop at the hands; legL/legR/kneeL/kneeR pose the legs
//    skin    (guests only) a skin colour '#D9A27A' or MAU.skinTone(...): face, hands, cel shade and
//            blush take that tone; ears  true adds small ears in a slightly darker shade.
//            Mauricio himself never passes it, so he keeps his white head.
//  MAU.withSkin(tone, fn) runs fn with that skin tone (heads + hands), then restores white.
// =====================================================================
(function(){
const OL = '#17120F';
const TAU = Math.PI * 2;
const M = {
  skin:'#FFFFFF', shade:'#E2E6EE', hair:'#1E1612', hairL:'#4A382C',
  jacket:'#2F7D55', jacketL:'#3A9265', jacketD:'#215C3E', shirt:'#FFFFFF',
  pants:'#F28C28', pantsD:'#D9741A', pin:'#A3E635', pocket:'#CFE86A',
  cheek:'#F79C94', mouth:'#5A1414', tongue:'#E8706B', tongueL:'#F7A49C',
  tear:'#7CC8FF', tearD:'#3D97DA', shoes:'#1A1A1A', pointer:'#C68B4E',
};

// ---------------------------------------------------------------- expressions
// eyes: n w tiny c squeeze cry half narrow evil flat x spiral star heart wink odd joy
// laughing:1 makes the head bounce and the mouth pump in a "ha-ha-ha" rhythm (see LAUGH_HZ)
// brow: [leftAngle, rightAngle, yOffset]  (+angle = angry, -angle = worried)
const EXPR = {
  neutral:   {eyes:'n',  brow:[0,0,0],          mouth:'smile'},
  talk:      {eyes:'n',  brow:[0,0,0],          mouth:'smile'},
  happy:     {eyes:'c',  brow:[-.1,-.1,-8],     mouth:'grin',  blush:1},
  laugh:     {eyes:'joy', brow:[-.24,-.24,-18], mouth:'laugh', blush:1.4, joyTears:1, laughing:1},
  wow:       {eyes:'w',  brow:[-.15,-.15,-20],  mouth:'o'},
  shock:     {eyes:'tiny', brow:[-.28,-.28,-26], mouth:'scream', dread:1},
  scream:    {eyes:'squeeze', brow:[-.35,-.35,-10], mouth:'scream', sweat:1},
  cry:       {eyes:'cry', brow:[-.5,-.5,-6],    mouth:'wobble', tears:1},
  sad:       {eyes:'n',  brow:[-.42,-.42,-4],   mouth:'frown', look:[0,.7], dread:.6},
  angry:     {eyes:'n',  brow:[.55,.55,10],     mouth:'teeth', vein:1},
  rage:      {eyes:'tiny', brow:[.65,.65,12],   mouth:'shout', vein:1, red:1},
  smug:      {eyes:'half', brow:[.12,-.22,-6],  mouth:'smirk', look:[.3,.2]},
  evil:      {eyes:'evil', brow:[.6,.6,8],      mouth:'evil',  shadow:1},
  think:     {eyes:'n',  brow:[.22,-.22,-2],    mouth:'side',  look:[.6,-.75]},
  suspicious:{eyes:'narrow', brow:[.32,.32,6],  mouth:'flat',  look:[.85,0]},
  nervous:   {eyes:'n',  brow:[-.38,-.38,-8],   mouth:'wavy',  sweat:1, look:[-.6,.1]},
  oops:      {eyes:'w',  brow:[-.32,-.32,-12],  mouth:'eek',   sweat:1},
  deadpan:   {eyes:'flat', brow:[0,0,-2],       mouth:'flat'},
  dead:      {eyes:'x',  brow:[0,0,0],          mouth:'tongue'},
  dizzy:     {eyes:'spiral', brow:[-.22,.22,-8], mouth:'wavy'},
  starstruck:{eyes:'star', brow:[-.15,-.15,-18], mouth:'laugh', blush:1, sparkle:1},
  love:      {eyes:'heart', brow:[-.15,-.15,-12], mouth:'grin', blush:1.4},
  wink:      {eyes:'wink', brow:[-.05,.2,-6],   mouth:'grin'},
  confused:  {eyes:'odd', brow:[.38,-.38,-4],   mouth:'squig', qmark:1},
  disgust:   {eyes:'narrow', brow:[.35,-.12,4], mouth:'disgust', green:1},
  determined:{eyes:'n',  brow:[.38,.38,6],      mouth:'flat'},
  calm:      {eyes:'half', brow:[.05,.05,-2],   mouth:'smile'},
};

// ---------------------------------------------------------------- helpers
// "ha-ha-ha" rhythm for the laugh: 0 (mouth closing) .. 1 (each "ha")
const LAUGH_HZ = 4.6;
function laughK(t){ return Math.pow(Math.abs(Math.sin(t*Math.PI*LAUGH_HZ)), .8); }
function laughing(p){ return !!(EXPR[p.expr] || {}).laughing; }
function ln(c, pts, w, col){ c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.lineWidth=w; c.strokeStyle=col; c.lineCap='round'; c.lineJoin='round'; c.stroke(); }
function limb(c, pts, w, col, ow=12){ ln(c, pts, w+ow, OL); ln(c, pts, w, col); }
function circ(c, x, y, r){ c.beginPath(); c.arc(x, y, r, 0, TAU); }
// ---------------------------------------------------------------- skin tones (for guest characters)
const hexMix = (a, b, k) => { const ch = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = ch(a), B = ch(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v)*k).toString(16).padStart(2, '0')).join(''); };
// one base colour -> {skin, shade (cel shade, ears, neck), cheek (blush)}
function skinTone(hex){ if (!hex || typeof hex === 'object') return hex;
  return {skin:hex, shade:hexMix(hex, '#6E3820', .2), ear:hexMix(hex, '#6E3820', .12), cheek:hexMix(hex, '#E0455A', .5)}; }
function withSkin(tone, fn){
  const T = skinTone(tone); if (!T) return fn();
  const keep = [M.skin, M.shade, M.cheek];
  M.skin = T.skin; M.shade = T.shade; M.cheek = T.cheek;
  try { return fn(); } finally { [M.skin, M.shade, M.cheek] = keep; }
}
function star(c, x, y, r1, r2, n=5, rot=-Math.PI/2){ c.beginPath(); for (let i=0;i<n*2;i++){ const r=i%2?r2:r1, a=rot+i*Math.PI/n; i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);} c.closePath(); }
function heart(c, x, y, s){ c.beginPath(); c.moveTo(x, y+s*.9); c.bezierCurveTo(x-s*1.4, y, x-s*.9, y-s*1.1, x, y-s*.35); c.bezierCurveTo(x+s*.9, y-s*1.1, x+s*1.4, y, x, y+s*.9); c.closePath(); }

// ---------------------------------------------------------------- hands
// Mitten hands, drawn fingers-up, palm centre at the origin, ~84 px wide.
// Shapes are merged: all outlines first, then all fills, so the silhouette reads as one blob.
const GEST = {
  open:  {palm:[0,0,40,42], caps:[[-28,-22,-38,-86],[-10,-28,-12,-100],[9,-28,13,-96],[26,-20,37,-76],[-34,8,-74,-26]], creases:[[-19,-30,-19,-44],[0,-32,0,-46],[18,-28,18,-40]]},
  fist:  {palm:[0,2,46,42], bumps:[[-29,-32],[-10,-38],[10,-38],[29,-32]], front:[[-40,4,2,-10]]},
  point: {palm:[0,6,44,40], bumps:[[-5,-34],[14,-32],[31,-24]], caps:[[-24,-26,-27,-116]], front:[[-40,10,-4,-6]]},
  thumb: {palm:[6,10,40,40], caps:[[-4,-22,32,-22],[-4,0,35,0],[-4,22,32,22],[-22,-14,-26,-82,32]], creases:[[2,-11,30,-11],[2,11,31,11]]},
  peace: {palm:[0,6,42,40], bumps:[[18,-30],[33,-20]], caps:[[-24,-26,-46,-106],[-2,-30,10,-108]], front:[[-40,10,-4,-4]]},
  chin:  {palm:[0,2,44,40], bumps:[[-2,-36],[16,-33],[32,-24]], caps:[[-26,-24,-52,-62]], front:[[-40,8,-6,-6]]},
  claw:  {palm:[0,0,40,42], caps:[[-28,-22,-44,-74],[-10,-28,-16,-90],[9,-28,16,-88],[26,-20,42,-66],[-34,8,-70,-14]], tips:true},
};
function hand(c, x, y, s, rot, g='open', mirror=false, ow=7){
  const G = GEST[g] || GEST.open;
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(mirror ? -s : s, s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const body = (col, grow) => {
    c.fillStyle = col; c.strokeStyle = col;
    const [px, py, rx, ry] = G.palm;
    c.beginPath(); c.ellipse(px, py, rx + grow, ry + grow, 0, 0, TAU); c.fill();
    for (const [bx, by] of (G.bumps || [])){ circ(c, bx, by, 15 + grow); c.fill(); }
    for (const [x1, y1, x2, y2, cw] of (G.caps || [])){ c.lineWidth = (cw || 25) + grow*2; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  };
  body(OL, ow); body(M.skin, 0);
  // soft cel shade on the palm
  c.save(); const [px, py, rx, ry] = G.palm; c.beginPath(); c.ellipse(px, py, rx, ry, 0, 0, TAU); c.clip();
  c.fillStyle = M.shade; c.beginPath(); c.ellipse(px + rx*.55, py + ry*.5, rx, ry*.8, -.4, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = OL; c.lineWidth = 5;
  for (const [x1, y1, x2, y2] of (G.creases || [])){ c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  if (G.bumps && G.bumps.length > 1) for (let i = 0; i < G.bumps.length - 1; i++){ const a = G.bumps[i], b = G.bumps[i+1]; const mx = (a[0]+b[0])/2, my = (a[1]+b[1])/2; c.beginPath(); c.moveTo(mx, my - 8); c.lineTo(mx + (b[1]-a[1])*.3, my + 10); c.stroke(); }
  for (const [x1, y1, x2, y2] of (G.front || [])){ limb(c, [[x1, y1], [x2, y2]], 25, M.skin, ow*2); }
  c.restore();
}

// ---------------------------------------------------------------- head
function hairPath(c){
  c.beginPath();
  c.moveTo(-89, -6);
  c.bezierCurveTo(-98, -78, -44, -114, 8, -106);
  c.bezierCurveTo(52, -132, 104, -128, 122, -92);
  c.bezierCurveTo(104, -98, 90, -90, 84, -56);
  c.bezierCurveTo(72, -70, 44, -72, 24, -60);
  c.bezierCurveTo(-8, -48, -48, -54, -70, -30);
  c.bezierCurveTo(-80, -20, -85, -12, -89, -6);
  c.closePath();
}

function mauHead(c, p = {}){
  if (p.skin && !p._skinned) return withSkin(p.skin, () => mauHead(c, Object.assign({}, p, {_skinned:true})));
  const E = EXPR[p.expr] || EXPR.neutral;
  const t = p.t || 0;
  const R = 100;
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  // guest characters (CAST.ball) reuse this face: p.hairBack(c,t) draws behind the skull,
  // p.hair = 'none' | function(c,t) replaces Mauricio's hair, p.over(c,t) draws on top (glasses, mustache)
  if (p.hairBack){ c.save(); p.hairBack(c, t); c.restore(); }
  if (p.ears){ const T = skinTone(p.skin); for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*97, 6, 15, 21, sx*.12, 0, TAU); c.fillStyle = (T && T.ear) || M.shade; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke();
    c.beginPath(); c.arc(sx*99, 6, 8, sx < 0 ? Math.PI*.6 : -Math.PI*.4, sx < 0 ? Math.PI*1.4 : Math.PI*.4); c.lineWidth = 4; c.strokeStyle = M.shade === '#E2E6EE' ? '#C9CED8' : hexMix(M.shade, '#3A1C10', .3); c.stroke(); } }
  // skull + cel shade
  c.fillStyle = M.skin; c.strokeStyle = OL; c.lineWidth = 7;
  circ(c, 0, 0, R); c.fill();
  c.save(); circ(c, 0, 0, R); c.clip();
  c.fillStyle = M.shade; c.beginPath(); c.arc(0, 0, R + 2, 0, TAU); c.arc(-20, -16, R, 0, TAU, true); c.fill('evenodd');
  if (E.red){ const g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, 'rgba(230,40,30,.55)'); g.addColorStop(.7, 'rgba(230,40,30,.12)'); g.addColorStop(1, 'rgba(230,40,30,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, 2*R); }
  if (E.green){ const g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, 'rgba(120,190,60,0)'); g.addColorStop(.45, 'rgba(120,190,60,.15)'); g.addColorStop(1, 'rgba(110,180,50,.6)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, 2*R); }
  if (E.dread){ c.globalAlpha = E.dread; const g = c.createLinearGradient(0, -R, 0, 0); g.addColorStop(0, 'rgba(70,60,160,.55)'); g.addColorStop(1, 'rgba(70,60,160,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, R);
    c.strokeStyle = 'rgba(60,50,140,.85)'; c.lineWidth = 4; for (let i = -3; i <= 3; i++){ const xx = i*15, h = 34 + (i%2)*12; c.beginPath(); c.moveTo(xx, -R+4); c.lineTo(xx, -R + 18 + h); c.stroke(); } c.globalAlpha = 1; }
  c.restore();
  c.strokeStyle = OL; c.lineWidth = 7; circ(c, 0, 0, R); c.stroke();

  // hair (scaled from the original 90-radius design)
  if (p.hair === 'none'){} else if (typeof p.hair === 'function'){ c.save(); p.hair(c, t); c.restore(); } else {
  c.save(); c.scale(1.11, 1.11);
  c.fillStyle = M.hair; c.lineWidth = 6.3; hairPath(c); c.fill(); c.stroke();
  c.save(); hairPath(c); c.clip(); c.strokeStyle = M.hairL; c.lineWidth = 8; c.beginPath(); c.moveTo(-50, -86); c.quadraticCurveTo(10, -112, 70, -108); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(60, -118); c.quadraticCurveTo(92, -116, 112, -98); c.stroke(); c.restore();
  c.restore(); }

  // evil shadow over the upper face
  if (E.shadow){ c.save(); circ(c, 0, 0, R - 3); c.clip(); const g = c.createLinearGradient(0, -R, 0, 30); g.addColorStop(0, 'rgba(20,10,40,.85)'); g.addColorStop(.75, 'rgba(20,10,40,.55)'); g.addColorStop(1, 'rgba(20,10,40,0)'); c.fillStyle = g; c.fillRect(-R, -R, 2*R, R + 30); c.restore(); }

  // ---- eyes
  const look = p.look || E.look || [0, 0];
  const ex = 36, ey = -8, er = 24;
  const blink = p.blink && ['n','w','tiny','half','narrow','odd','star','heart'].includes(E.eyes);
  for (const sx of [-1, 1]){
    const x = sx*ex, y = ey;
    let type = E.eyes;
    if (type === 'wink') type = sx < 0 ? 'c' : 'n';
    if (blink){ c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(x - er*.9, y + 4); c.quadraticCurveTo(x, y + 12, x + er*.9, y + 4); c.stroke(); continue; }
    c.strokeStyle = OL; c.fillStyle = '#FFFFFF'; c.lineWidth = 6;
    const ball = (r) => { circ(c, x, y, r); c.fill(); c.stroke(); };
    const pupil = (r, ox = 0, oy = 0) => { c.fillStyle = OL; circ(c, x + look[0]*9 + ox, y + look[1]*9 + 2 + oy, r); c.fill(); c.fillStyle = '#FFFFFF'; circ(c, x + look[0]*9 + ox + r*.35, y + look[1]*9 + oy - r*.25, Math.max(2, r*.3)); c.fill(); };
    switch (type){
      case 'n': ball(er); pupil(10.5); break;
      case 'w': ball(er + 6); pupil(8); break;
      case 'tiny': { const j = p.shake ? Math.sin(t*90 + sx)*1.6 : 0; ball(er + 8); c.fillStyle = OL; circ(c, x + j, y + 1, 4); c.fill(); break; }
      case 'odd': ball(sx < 0 ? er + 7 : er - 5); pupil(sx < 0 ? 9 : 6); break;
      case 'c': c.lineWidth = 8; c.beginPath(); c.arc(x, y + 10, er*.82, Math.PI*1.12, Math.PI*1.88); c.stroke(); break;
      case 'cry': c.lineWidth = 8; c.beginPath(); c.arc(x, y - 8, er*.8, Math.PI*.15, Math.PI*.85); c.stroke(); break;
      case 'squeeze': c.lineWidth = 8; c.beginPath(); c.moveTo(x - sx*16, y - 14); c.lineTo(x + sx*12, y); c.lineTo(x - sx*16, y + 14); c.stroke(); break;
      case 'joy': { // laughing squint: a thick happy arc, with the cheek pushing up underneath
        const sq = laughK(t)*3;
        c.lineWidth = 9; c.beginPath(); c.arc(x, y + 14 + sq, er*.9, Math.PI*1.1, Math.PI*1.9); c.stroke();
        c.lineWidth = 5; c.beginPath(); c.arc(x + sx*2, y + 30 + sq, er*.55, Math.PI*1.2, Math.PI*1.8); c.stroke();
        c.lineWidth = 4; c.beginPath(); c.moveTo(x + sx*er*.95, y + 4 + sq); c.lineTo(x + sx*(er*.95 + 9), y - 3 + sq); c.stroke();
        break; }
      case 'half': c.save(); c.beginPath(); c.rect(x - er - 8, y - 2 + sx*2, 2*er + 16, er + 12); c.clip(); ball(er); pupil(10, 0, 6); c.restore(); c.lineWidth = 7; ln(c, [[x - er - 2, y - 2 + sx*2], [x + er + 2, y - 2 - sx*1]], 7, OL); break;
      case 'narrow': c.save(); c.beginPath(); c.rect(x - er - 8, y - 10, 2*er + 16, 19); c.clip(); ball(er); pupil(9, 0, 0); c.restore(); ln(c, [[x - er, y - 10 - sx*3], [x + er, y - 10 + sx*3]], 7, OL); ln(c, [[x - er + 4, y + 9], [x + er - 4, y + 9]], 5, OL); break;
      case 'evil': { c.fillStyle = '#FFF6B0'; c.shadowColor = 'rgba(255,220,80,.9)'; c.shadowBlur = 18; c.beginPath(); c.moveTo(x - sx*26, y - 14); c.quadraticCurveTo(x, y + 18, x + sx*24, y + 6); c.quadraticCurveTo(x + sx*2, y - 2, x - sx*26, y - 14); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#C0392B'; circ(c, x + sx*2, y + 3, 4); c.fill(); break; }
      case 'flat': ln(c, [[x - 20, y + 2], [x + 20, y + 2]], 8, OL); break;
      case 'x': ln(c, [[x - 15, y - 15], [x + 15, y + 15]], 8, OL); ln(c, [[x + 15, y - 15], [x - 15, y + 15]], 8, OL); break;
      case 'spiral': { ball(er + 2); c.lineWidth = 4; c.beginPath(); for (let a = 0; a < 14; a += .2){ const r = a*1.6, aa = a*sx + t*8*sx; const X = x + Math.cos(aa)*r, Y = y + Math.sin(aa)*r; a ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); break; }
      case 'star': ball(er + 4); c.fillStyle = '#FFD43B'; star(c, x, y, 20, 9); c.fill(); c.lineWidth = 3; c.stroke(); break;
      case 'heart': c.fillStyle = '#FF3B5C'; heart(c, x, y, 20 + Math.sin(t*10)*2); c.fill(); c.lineWidth = 5; c.stroke(); break;
    }
  }
  // brows
  c.strokeStyle = OL; c.lineWidth = 8;
  if (!['evil'].includes(E.eyes)) for (const sx of [-1, 1]){
    const a = sx < 0 ? E.brow[0] : E.brow[1];
    const by = ey - er - 18 + E.brow[2] + (sx > 0 ? -4 : 0);
    const bx = sx*ex, d = Math.tan(a)*22;
    const yl = sx < 0 ? by - d : by + d, yr = sx < 0 ? by + d : by - d;
    c.beginPath(); c.moveTo(bx - 22, yl); c.quadraticCurveTo(bx, (yl + yr)/2 - 8, bx + 22, yr);
    c.strokeStyle = M.skin; c.lineWidth = 17; c.stroke(); c.strokeStyle = OL; c.lineWidth = 8; c.stroke();
  } else { c.strokeStyle = '#2a1a3a'; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*62, -44); c.lineTo(sx*12, -26); c.stroke(); } }
  // cheeks
  const blush = E.blush || 0;
  c.fillStyle = M.cheek; c.globalAlpha = .55 + blush*.3;
  for (const sx of [-1, 1]){ c.beginPath(); c.ellipse(sx*62, 30, 17 + blush*4, 10 + blush*2, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  if (blush){ c.strokeStyle = '#E0645C'; c.lineWidth = 3; for (const sx of [-1, 1]) for (let i = -1; i <= 1; i++){ c.beginPath(); c.moveTo(sx*62 + i*9 - 3, 36); c.lineTo(sx*62 + i*9 + 3, 24); c.stroke(); } }

  // ---- mouth
  const my = 52, k = p.talk || 0;
  let m = E.mouth;
  const openSet = ['grin','laugh','o','scream','shout','wobble','eek','tongue','evil'];
  if (k > .06 && !openSet.includes(m) && m !== 'teeth') m = 'talk';
  const amp = E.laughing ? (.62 + .5*laughK(t) + k*.15) : openSet.includes(m) ? (.8 + k*.45) : 1;
  c.strokeStyle = OL; c.lineWidth = 7;
  const openMouth = (pathFn, w, h, teethTop, teethBot) => {
    pathFn(); c.fillStyle = M.mouth; c.fill();
    c.save(); pathFn(); c.clip();
    const tw = w*.66, ty = my + h*.55;
    c.fillStyle = M.tongue; c.beginPath(); c.ellipse(0, ty + h*.25, tw, h*.42, 0, 0, TAU); c.fill();
    c.strokeStyle = M.tongueL; c.lineWidth = 3; c.beginPath(); c.moveTo(0, ty - h*.1); c.lineTo(0, ty + h*.12); c.stroke();
    if (teethTop != null){ c.fillStyle = '#FFFFFF'; c.fillRect(-w - 4, teethTop - 6, 2*w + 8, Math.min(14, h*.28) + 6); }
    if (teethBot != null){ c.fillStyle = '#FFFFFF'; c.fillRect(-w - 4, teethBot - Math.min(12, h*.22), 2*w + 8, 20); }
    c.restore();
    pathFn(); c.lineWidth = 7; c.strokeStyle = OL; c.stroke();
  };
  switch (m){
    case 'smile': c.beginPath(); c.arc(0, my - 30, 34, Math.PI*.22, Math.PI*.78); c.stroke(); break;
    case 'smirk': c.beginPath(); c.moveTo(-26, my + 2); c.quadraticCurveTo(8, my + 14, 32, my - 10); c.stroke(); break;
    case 'flat': ln(c, [[-22, my + 2], [22, my + 2]], 7, OL); break;
    case 'side': ln(c, [[-6, my + 4], [28, my - 4]], 7, OL); break;
    case 'frown': c.beginPath(); c.arc(0, my + 26, 26, Math.PI*1.2, Math.PI*1.8); c.stroke(); break;
    case 'wavy': c.beginPath(); c.moveTo(-28, my); for (let i = 1; i <= 7; i++) c.lineTo(-28 + i*8, my + (i%2 ? -6 : 5)); c.stroke(); break;
    case 'squig': c.beginPath(); c.moveTo(-22, my + 2); c.quadraticCurveTo(-8, my - 10, 4, my + 2); c.quadraticCurveTo(14, my + 10, 24, my - 4); c.stroke(); break;
    case 'disgust': c.beginPath(); c.moveTo(-26, my + 8); c.quadraticCurveTo(-14, my - 4, -2, my + 6); c.quadraticCurveTo(12, my + 14, 26, my - 2); c.stroke(); ln(c, [[22, my - 6], [30, my + 2]], 5, OL); break;
    case 'talk': { const h = 6 + k*20, w = 20 + k*6; openMouth(() => { c.beginPath(); c.moveTo(-w, my - 4); c.quadraticCurveTo(0, my - 2 - h*.25, w, my - 4); c.quadraticCurveTo(w*.85, my + h, 0, my + h + 2); c.quadraticCurveTo(-w*.85, my + h, -w, my - 4); c.closePath(); }, w, h + 6, k > .5 ? my - 4 : null); break; }
    case 'o': { const r = 15*amp; openMouth(() => { c.beginPath(); c.ellipse(0, my + 6, r, r*1.3, 0, 0, TAU); }, r, r*2.6); break; }
    case 'grin': { const h = 34*amp; openMouth(() => { c.beginPath(); c.moveTo(-40, my - 8); c.quadraticCurveTo(0, my - 2, 40, my - 8); c.quadraticCurveTo(36, my + h, 0, my + h + 2); c.quadraticCurveTo(-36, my + h, -40, my - 8); c.closePath(); }, 40, h + 8, my - 8); break; }
    case 'laugh': { const h = 50*amp; openMouth(() => { c.beginPath(); c.moveTo(-46, my - 14); c.quadraticCurveTo(0, my - 6, 46, my - 14); c.quadraticCurveTo(44, my + h, 0, my + h + 4); c.quadraticCurveTo(-44, my + h, -46, my - 14); c.closePath(); }, 46, h + 14, my - 13); break; }
    case 'scream': { const h = 62*amp; openMouth(() => { c.beginPath(); c.ellipse(0, my + h*.38, 30, h*.62, 0, 0, TAU); }, 30, h); break; }
    case 'shout': { const h = 44*amp; openMouth(() => { c.beginPath(); c.moveTo(-44, my - 12); c.lineTo(44, my - 12); c.quadraticCurveTo(34, my + h, 0, my + h + 2); c.quadraticCurveTo(-34, my + h, -44, my - 12); c.closePath(); }, 44, h + 12, my - 12); break; }
    case 'wobble': { const h = 40*amp; openMouth(() => { c.beginPath(); c.moveTo(-30, my + 4); for (let i = 1; i <= 6; i++) c.lineTo(-30 + i*10, my + (i%2 ? -4 : 4) + Math.sin(t*30 + i)*1.5); c.quadraticCurveTo(28, my + h, 0, my + h + 2); c.quadraticCurveTo(-28, my + h, -30, my + 4); c.closePath(); }, 30, h + 4); break; }
    case 'eek': { const pth = () => { c.beginPath(); c.moveTo(-42, my - 8); c.quadraticCurveTo(0, my - 14, 42, my - 8); c.quadraticCurveTo(46, my + 20, 0, my + 22); c.quadraticCurveTo(-46, my + 20, -42, my - 8); c.closePath(); };
      pth(); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 4; c.beginPath(); c.moveTo(-44, my + 6); c.lineTo(44, my + 6); for (let i = -30; i <= 30; i += 15){ c.moveTo(i, my - 10); c.lineTo(i, my + 22); } c.stroke(); c.lineWidth = 7; pth(); c.stroke(); break; }
    case 'teeth': { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-36, my - 12, 72, 30, 8); c.fill(); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-36, my + 3); c.lineTo(36, my + 3); for (let i = -24; i <= 24; i += 12){ c.moveTo(i, my - 12); c.lineTo(i, my + 18); } c.stroke(); break; }
    case 'tongue': { c.beginPath(); c.moveTo(-26, my); c.quadraticCurveTo(0, my + 10, 26, my); c.stroke(); c.fillStyle = M.tongue; c.beginPath(); c.moveTo(-4, my + 5); c.quadraticCurveTo(-6, my + 34, 10, my + 32); c.quadraticCurveTo(24, my + 30, 18, my + 3); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke(); break; }
    case 'evil': { const pth = () => { c.beginPath(); c.moveTo(-60, my - 26); c.quadraticCurveTo(0, my + 6, 60, my - 26); c.quadraticCurveTo(30, my + 40, 0, my + 42); c.quadraticCurveTo(-30, my + 40, -60, my - 26); c.closePath(); };
      pth(); c.fillStyle = M.mouth; c.fill(); c.save(); pth(); c.clip(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-64, my - 30); for (let i = 0; i <= 10; i++){ const xx = -60 + i*12; c.lineTo(xx, my - 14 + (i%2)*16 - Math.abs(xx)*.28); } c.lineTo(64, my - 30); c.closePath(); c.fill(); c.restore(); c.lineWidth = 7; pth(); c.stroke(); break; }
  }

  // ---- extras
  if (E.tears){ c.save(); circ(c, 0, 0, R + 40); c.clip();
    for (const sx of [-1, 1]){ const x0 = sx*(ex + 6); const g = c.createLinearGradient(0, ey, 0, R + 40); g.addColorStop(0, 'rgba(124,200,255,.95)'); g.addColorStop(1, 'rgba(124,200,255,.55)');
      c.fillStyle = g; c.strokeStyle = M.tearD; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 - 11, ey + 4);
      for (let yy = ey + 4; yy < R + 50; yy += 12) c.lineTo(x0 - 11 + Math.sin(yy*.15 - t*18)*4, yy);
      for (let yy = R + 50; yy > ey + 4; yy -= 12) c.lineTo(x0 + 11 + Math.sin(yy*.15 - t*18 + 1)*4, yy);
      c.closePath(); c.fill(); c.stroke(); }
    c.restore(); }
  if (E.joyTears){ // tears of joy: well up at the outer eye corners, then run down the cheeks
    c.fillStyle = M.tear; c.strokeStyle = OL; c.lineWidth = 3.5;
    for (const sx of [-1, 1]){
      const k2 = (t/1.25 + (sx > 0 ? .45 : 0)) % 1, grow = Math.min(1, k2/.3), run = Math.max(0, (k2 - .3)/.7);
      const x = sx*(ex + er*.95 + run*10), y = ey + 14 + run*46, r = 4 + grow*4.5;
      c.globalAlpha = 1 - Math.pow(run, 3);
      c.beginPath(); c.moveTo(x, y - r*1.9); c.quadraticCurveTo(x + r*1.2, y - r*.2, x, y + r); c.quadraticCurveTo(x - r*1.2, y - r*.2, x, y - r*1.9); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x - r*.3, y - r*.3, r*.25, r*.45, .3, 0, TAU); c.fill(); c.fillStyle = M.tear;
    }
    c.globalAlpha = 1; }
  if (E.laughing){ // little motion strokes beside the head on each "ha"
    const lk = laughK(t); if (lk > .3){ c.strokeStyle = OL; c.lineWidth = 6; c.globalAlpha = Math.min(1, (lk - .3)*2.2);
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++){ const a = (sx < 0 ? Math.PI : 0) + sx*(-.55 + i*.32), r0 = R + 16 + lk*6, r1 = r0 + 22 - Math.abs(i - 1)*6;
        c.beginPath(); c.moveTo(Math.cos(a)*r0, Math.sin(a)*r0 - 20); c.lineTo(Math.cos(a)*r1, Math.sin(a)*r1 - 20); c.stroke(); }
      c.globalAlpha = 1; } }
  if (E.tearDrop){ c.fillStyle = M.tear; c.strokeStyle = OL; c.lineWidth = 3; for (const sx of [-1, 1]){ const k2 = (t*1.4 + (sx > 0 ? .5 : 0)) % 1; const x = sx*(62 + k2*40), y = -16 - Math.sin(k2*Math.PI)*24 + k2*30; c.globalAlpha = 1 - k2; c.beginPath(); c.ellipse(x, y, 7, 9, 0, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1; }
  if (E.sweat || p.sweat){ const k2 = (t*.7) % 1; const x = 92, y = -58 + k2*40; c.globalAlpha = Math.min(1, (1 - k2)*2.5); c.fillStyle = M.tear; c.strokeStyle = OL; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, y - 26); c.quadraticCurveTo(x + 18, y + 2, x, y + 10); c.quadraticCurveTo(x - 18, y + 2, x, y - 26); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - 4, y - 2, 3, 6, .3, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (E.vein){ const pulse = 1 + Math.sin(t*14)*.12; c.save(); c.translate(-58, -58); c.scale(pulse, pulse); c.strokeStyle = '#E02424'; c.lineWidth = 6;
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]){ const ang = a*Math.PI/2 + Math.PI/4; c.beginPath(); c.arc(Math.cos(ang)*16, Math.sin(ang)*16, 10, ang + Math.PI*.6, ang + Math.PI*1.4); c.stroke(); } c.restore(); }
  if (E.sparkle){ c.fillStyle = '#FFD43B'; c.strokeStyle = OL; c.lineWidth = 3; for (const [x, y, ph] of [[-128, -70, 0], [130, -40, .4], [118, 70, .8], [-120, 60, .2]]){ const s = .6 + .4*Math.abs(Math.sin(t*5 + ph*6)); star(c, x, y, 18*s, 6*s, 4); c.fill(); c.stroke(); } }
  if (E.qmark){ c.font = '900 54px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = OL; c.fillStyle = '#FFD43B';
    for (const [x, y, r, ph] of [[118, -118, .25, 0], [150, -60, .4, .5], [-120, -126, -.3, .3]]){ c.save(); c.translate(x, y + Math.sin(t*4 + ph*5)*6); c.rotate(r); c.strokeText('?', 0, 0); c.fillText('?', 0, 0); c.restore(); } }
  if (p.over){ c.save(); p.over(c, t); c.restore(); }
  c.restore();
}

// ---------------------------------------------------------------- bust rig
// arm pose presets for the bust (head radius 100, head centre at 0,0)
// w = wrist position, r = hand rotation (0 = fingers up), g = gesture, f = draw in front of the head, s = hand scale
const ARMP = {
  down:     {w:[0, 640], r:0, g:'fist', hide:true},
  chin:     {w:[78, 196], r:-.08, g:'chin', f:true},
  point:    {w:[196, -40], r:.12, g:'point'},
  pointUp:  {w:[196, -120], r:-.05, g:'point'},
  pointOut: {w:[330, 150], r:1.5, g:'point'},
  pointCam: {w:[110, 250], r:0, g:'point', s:1.5, f:true},
  wave:     {w:[214, -40], r:.22, g:'open', wave:true},
  shrug:    {w:[262, 250], r:1.1, g:'open'},
  facepalm: {w:[44, 70], r:-.3, g:'open', f:true, s:1.15},
  cheek:    {w:[132, 126], r:-.18, g:'open', f:true},
  stop:     {w:[150, 260], r:-.05, g:'open', s:1.5, f:true},
  thumb:    {w:[150, 250], r:.08, g:'thumb', s:1.1},
  peace:    {w:[180, -10], r:.12, g:'peace'},
  fist:     {w:[206, 150], r:.1, g:'fist'},
  present:  {w:[262, 220], r:1.0, g:'open'},
  mouth:    {w:[50, 82], r:-1.1, g:'open', f:true},
  temple:   {w:[262, -14], r:-1.45, g:'point', f:true},
  hold:     {w:[150, 330], r:.15, g:'fist', f:true},
  claw:     {w:[196, 160], r:.2, g:'claw'},
  rub:      {w:[118, 300], r:-1.3, g:'open', f:true, rub:true},
};
const POSES = {
  idle:{L:'down', R:'down'},   chin:{L:'down', R:'chin'},        point:{L:'down', R:'point'},
  pointUp:{L:'down', R:'pointUp'}, pointOut:{L:'down', R:'pointOut'}, pointLeft:{L:'pointOut', R:'down'},
  pointCam:{L:'down', R:'pointCam'}, wave:{L:'down', R:'wave'}, shrug:{L:'shrug', R:'shrug'},
  facepalm:{L:'down', R:'facepalm'}, cheeks:{L:'cheek', R:'cheek'}, stop:{L:'down', R:'stop'},
  thumbs:{L:'down', R:'thumb'}, peace:{L:'down', R:'peace'}, fists:{L:'fist', R:'fist'},
  present:{L:'down', R:'present'}, presentLeft:{L:'present', R:'down'}, mouth:{L:'down', R:'mouth'},
  temple:{L:'down', R:'temple'}, hold:{L:'hold', R:'hold'}, claws:{L:'claw', R:'claw'},
  scheme:{L:'rub', R:'rub'},
};
function armOf(a){ return typeof a === 'string' ? (ARMP[a] || ARMP.down) : (a || ARMP.down); }
function poseOf(p){ return typeof p === 'string' ? (POSES[p] || POSES.idle) : (p || POSES.idle); }
// blend two arm poses (k 0..1); gesture flips at the half-way point (snappy cut-out swap)
function mixArm(a, b, k){ a = armOf(a); b = armOf(b); return {w:[a.w[0] + (b.w[0]-a.w[0])*k, a.w[1] + (b.w[1]-a.w[1])*k], r:a.r + (b.r-a.r)*k, s:(a.s||1) + ((b.s||1)-(a.s||1))*k, g:k < .5 ? a.g : b.g, f:k < .5 ? a.f : b.f, wave:k < .5 ? a.wave : b.wave, rub:k < .5 ? a.rub : b.rub, hide:a.hide && b.hide}; }
function mixPose(a, b, k){ a = poseOf(a); b = poseOf(b); return {L:mixArm(a.L, b.L, k), R:mixArm(a.R, b.R, k)}; }

function bustBody(c){
  c.lineJoin = 'round'; c.strokeStyle = OL; c.lineWidth = 8;
  // jacket
  const jacket = () => { c.beginPath(); c.moveTo(-48, 112); c.bezierCurveTo(-120, 130, -176, 150, -200, 210); c.bezierCurveTo(-222, 262, -228, 400, -236, 980); c.lineTo(236, 980); c.bezierCurveTo(228, 400, 222, 262, 200, 210); c.bezierCurveTo(176, 150, 120, 130, 48, 112); c.closePath(); };
  c.fillStyle = M.jacket; jacket(); c.fill();
  c.save(); jacket(); c.clip(); c.fillStyle = M.jacketD; c.beginPath(); c.moveTo(150, 140); c.bezierCurveTo(200, 200, 210, 400, 200, 980); c.lineTo(260, 980); c.lineTo(260, 120); c.closePath(); c.fill();
  c.fillStyle = M.jacketL; c.beginPath(); c.ellipse(-140, 200, 40, 14, -.5, 0, TAU); c.fill(); c.restore();
  jacket(); c.stroke();
  // shirt V + lapels
  c.fillStyle = M.shirt; c.beginPath(); c.moveTo(-54, 112); c.lineTo(0, 250); c.lineTo(54, 112); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = M.jacketD; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*54, 112); c.lineTo(sx*92, 128); c.lineTo(sx*60, 220); c.lineTo(sx*96, 236); c.lineTo(sx*8, 340); c.lineTo(0, 252); c.closePath(); c.fill(); c.stroke(); }
  ln(c, [[0, 252], [0, 980]], 6, OL);
  // "?" pin and pocket
  c.fillStyle = M.pin; circ(c, -120, 300, 28); c.fill(); c.lineWidth = 7; c.stroke();
  c.fillStyle = OL; c.font = '900 38px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -120, 302);
  c.fillStyle = M.pocket; c.lineWidth = 6; c.beginPath(); c.rect(92, 300, 60, 40); c.fill(); c.stroke();
  // neck
  c.fillStyle = M.skin; c.lineWidth = 7; c.beginPath(); c.rect(-30, 70, 60, 52); c.fill(); c.stroke();
  c.fillStyle = M.shade; c.fillRect(-26, 74, 52, 20);
}
function bustArm(c, side, A, t){
  if (A.hide) return;
  const sx = side*186, sy = 220;
  let [wx, wy] = A.w; wx *= side;
  if (A.wave) wx += Math.sin(t*14)*14*side;
  if (A.rub) { wx += Math.sin(t*16)*10*side; wy += Math.cos(t*16)*4; }
  const dx = wx - sx, dy = wy - sy, L = Math.hypot(dx, dy) || 1;
  // elbow hangs down/out from the shoulder→wrist line
  const bend = Math.max(0, 300 - L*.45);
  let exx = sx + dx*.5 + side*bend*.35, eyy = sy + dy*.5 + bend*.9;
  limb(c, [[sx, sy], [exx, eyy], [wx, wy]], 74, M.jacket, 16);
  ln(c, [[sx + side*8, sy + 10], [exx + side*10, eyy - 6]], 10, M.jacketL);
  // cuff, then the hand continuing from the wrist along its own direction
  const s = A.s || 1, th = side*A.r;
  c.save(); c.translate(wx, wy); c.rotate(th); c.fillStyle = M.jacketD; c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.roundRect(-40*Math.min(s,1.2), -14, 80*Math.min(s,1.2), 28, 9); c.fill(); c.stroke(); c.restore();
  const hx = wx + Math.sin(th)*50*s, hy = wy - Math.cos(th)*50*s;
  hand(c, hx, hy, 1.05*s, th, A.g, side < 0);
}
function mauBust(c, x, y, s, p = {}){
  const t = p.t || 0;
  const pose = p.poseObj || poseOf(p.pose);
  const L = armOf(pose.L), Rr = armOf(pose.R);
  const shake = p.shake ? [Math.sin(t*83)*5*p.shake, Math.cos(t*71)*4*p.shake] : [0, 0];
  c.save(); c.translate(x + shake[0]*s, y + shake[1]*s); c.scale(s, s);
  if (p.lean) c.rotate(p.lean);
  if (p.squash && p.squash !== 1){ c.translate(0, 600); c.scale(1/Math.sqrt(p.squash), p.squash); c.translate(0, -600); }
  const breath = Math.sin(t*2.4)*3, lk = laughing(p) ? laughK(t) : 0;
  c.save(); c.translate(0, breath*.5 + lk*4);
  bustBody(c);
  c.restore();
  for (const [side, A] of [[-1, L], [1, Rr]]) if (!A.f) bustArm(c, side, A, t);
  c.save(); c.translate(p.headX || 0, (p.headY || 0) + breath*.2 - lk*10); c.rotate((p.tilt || 0) + (laughing(p) ? -.05 + lk*.03 : 0));
  mauHead(c, p);
  c.restore();
  if (p.prop) p.prop(c);
  for (const [side, A] of [[-1, L], [1, Rr]]) if (A.f) bustArm(c, side, A, t);
  c.restore();
}

// ---------------------------------------------------------------- full-body rig
// arm presets: [shoulder angle (0 = down, + = out/up), elbow bend, gesture]
const ARMS = {
  down:[.16,.04,'fist'], relax:[.22,-.18,'open'], hips:[.75,-1.9,'fist'], point:[2.05,-.15,'point'], pointHi:[2.5,-.1,'point'],
  fwd:[1.62,.1,'open'], up:[2.75,.15,'open'], wave:[2.3,.45,'open'], chin:[.3,-2.5,'chin'], fist:[.4,-.9,'fist'], thumb:[.5,-1.6,'thumb'],
  shrug:[1.2,-1.0,'open'], cheer:[2.7,.1,'fist'],
};
function fArm(a){ return typeof a === 'string' ? ARMS[a] || ARMS.down : a; }
function mauFull(c, x, y, s, p = {}){
  const t = p.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (p.flip) c.scale(-1, 1);
  if (p.lean) c.rotate(p.lean);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const sw = 64, hw = 58, shY = -350, hemY = -170;
  const hop = p.hop ? -Math.abs(Math.sin(t*8))*30 : 0;
  if (!p.noShadow){ c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, 100 + hop*.5, 16, 0, 0, TAU); c.fill(); }
  c.translate(0, hop);
  const step = p.walk ? Math.sin(p.walk)*16 : 0;
  // legs: legL/legR swing the leg outward (rad), kneeL/kneeR (0..1) lift the foot (bent knee, foreshortened)
  for (const sx of [-1, 1]){
    const a = (sx < 0 ? p.legL : p.legR) || 0, b = (sx < 0 ? p.kneeL : p.kneeR) || 0, st = sx < 0 ? step : -step;
    const hx = sx*26, hy = hemY + 6;
    const kx = hx + Math.sin(sx*a)*74 + sx*2 + st*.5, ky = hy + Math.cos(a)*74;
    const sh = 1 - b*.55, fx = kx + Math.sin(sx*a)*76*sh + sx*(2 + b*16) + st*.5, fy = ky + Math.cos(a)*76*sh - b*10;
    limb(c, [[hx, hy], [kx, ky], [fx, fy]], 24, M.pants, 12);
    c.save(); c.translate(fx + sx*8, fy + 7); c.rotate(sx*a*.8 - b*sx*.3); c.fillStyle = M.shoes; c.strokeStyle = OL; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 34, 14, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
  }
  const arm = side => {
    const a = fArm(side < 0 ? (p.armL || 'down') : (p.armR || 'down'));
    const sx = side*(sw - 12), sy = shY + 18;
    const ex = sx + side*Math.sin(a[0])*92, ey = sy + Math.cos(a[0])*92;
    const aa = a[0] + a[1];
    const hx = ex + side*Math.sin(aa)*86, hy = ey + Math.cos(aa)*86;
    return {sx, sy, ex, ey, hx, hy, ang:Math.atan2(side*Math.sin(aa), Math.cos(aa)), g:a[2], side};
  };
  const AL = arm(-1), AR = arm(1);
  // torso
  c.fillStyle = M.jacket; c.strokeStyle = OL; c.lineWidth = 7;
  const torso = () => { c.beginPath(); c.moveTo(-sw + 14, shY); c.quadraticCurveTo(-sw, shY, -sw, shY + 20); c.lineTo(-hw, hemY); c.lineTo(hw, hemY); c.lineTo(sw, shY + 20); c.quadraticCurveTo(sw, shY, sw - 14, shY); c.closePath(); };
  torso(); c.fill(); c.save(); torso(); c.clip(); c.fillStyle = M.jacketD; c.fillRect(sw - 30, shY, 40, 200); c.restore(); torso(); c.stroke();
  c.fillStyle = M.shirt; c.beginPath(); c.moveTo(-22, shY); c.lineTo(0, shY + 46); c.lineTo(22, shY); c.closePath(); c.fill(); c.stroke();
  ln(c, [[0, shY + 46], [0, hemY]], 4, OL);
  c.fillStyle = M.pin; circ(c, -30, shY + 76, 15); c.fill(); c.lineWidth = 5; c.stroke();
  c.fillStyle = OL; c.font = '900 20px "Inter Display", Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', -30, shY + 77);
  c.fillStyle = M.pocket; c.beginPath(); c.rect(16, shY + 70, 28, 22); c.fill(); c.stroke();
  if (p.book){ c.save(); c.translate(0, shY + 96); c.rotate(p.bookTilt || 0); c.fillStyle = '#7A2E2E'; c.lineWidth = 6; c.beginPath(); c.moveTo(-96, -52); c.lineTo(96, -52); c.lineTo(100, 46); c.lineTo(-100, 46); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFFDF5'; for (const sx of [-1, 1]){ c.beginPath(); c.moveTo(sx*88, -46); c.quadraticCurveTo(sx*42, -58, 0, -42); c.lineTo(0, 40); c.quadraticCurveTo(sx*42, 30, sx*90, 40); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
  for (const A of [AL, AR]){ limb(c, [[A.sx, A.sy], [A.ex, A.ey]], 26, M.jacket, 12); limb(c, [[A.ex, A.ey], [A.hx, A.hy]], 22, M.jacket, 12); }
  if (p.pointer){ const A = AR, dx = Math.sin(A.ang), dy = Math.cos(A.ang); const Lp = 270; limb(c, [[A.hx - dx*20, A.hy - dy*20], [A.hx + dx*Lp, A.hy + dy*Lp]], 8, M.pointer, 10); ln(c, [[A.hx + dx*(Lp - 26), A.hy + dy*(Lp - 26)], [A.hx + dx*Lp, A.hy + dy*Lp]], 10, OL); }
  if (p.hold){ c.save(); p.hold(c, {AL, AR}); c.restore(); }   // a prop held in the hands (drawn over the arms, under the gloves)
  for (const A of [AL, AR]){ const g = (p.pointer && A.side > 0) ? 'fist' : A.g; hand(c, A.hx, A.hy, .5, Math.PI - A.ang + (A.side < 0 ? 0 : 0), g, A.side < 0, 8); }
  // neck + head
  c.fillStyle = M.skin; c.lineWidth = 6; c.beginPath(); c.rect(-14, shY - 30, 28, 32); c.fill(); c.stroke();
  const lkf = laughing(p) ? laughK(t) : 0;
  c.save(); c.translate(p.headX || 0, -455 + (p.headY || 0) - lkf*9); c.rotate((p.tilt || 0) + (lkf ? -.05 + lkf*.03 : 0)); c.scale(.92, .92);
  mauHead(c, p);
  c.restore();
  c.restore();
}

window.MAU = {OL, M, skinTone, withSkin, EXPR, GEST, ARMP, POSES, ARMS, mauHead, mauBust, mauFull, hand, mixPose, mixArm, poseOf, star, heart, limb, ln, circ};
})();
