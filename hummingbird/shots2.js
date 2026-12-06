'use strict';
// =====================================================================
//  HUMMINGBIRD — shot templates, part 2 ("But at night" -> the loop).
//  Same rules as part 1: global voice times, Mauricio acts in the scenes,
//  sound effects in seconds from the start of each shot.
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, HB = window.HB;
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
const garden = (c, X, cam, o) => SET.garden(c, X.t, cam, o);
const night = {night:1};
// perched upright on the feeder's perch bar: feet at the perch point
S.perchBird = (c, X, sway, s, o = {}) => { const [px, py] = S.perch(o.dx ?? -60, sway); P.hb(c, px + 5*s, py - 100*s, s, X.t, Object.assign({feet:'grip', look:[.3, .2]}, o)); return [px + 5*s, py - 100*s]; };
// a "CLOSED" sign swinging on a string
P.closed = function(c, x, y, k, t){ if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(Math.sin(t*3)*.08 + (1 - easeBack(clamp(k)))*.8); c.scale(easeBack(clamp(k)), easeBack(clamp(k)));
  line(c, [[-60, 0], [0, -70], [60, 0]], 5); box(c, -130, 0, 260, 96, '#8C5A3C', 7, 12); text(c, 'CLOSED', 0, 50, 62, {font:FONT_T, weight:400, color:'#FFF4D6'}); c.restore(); };
// confetti rain
P.confetti = function(c, t, k, seed = 4){ if (k <= 0) return; const R = rng(seed); for (let i = 0; i < 60; i++){ const x = R()*1200 - 60, sp = 500 + R()*500, y = -100 + ((t*sp*.6 + R()*1900) % 2000), col = ['#FFD43B', '#FF6B9A', '#4DABF7', '#69DB7C', '#FF922B'][i % 5];
  c.save(); c.globalAlpha = k; c.translate(x + Math.sin(t*3 + i)*30, y); c.rotate(t*5 + i); c.fillStyle = col; c.fillRect(-10, -6, 20, 12); c.restore(); } };

// ================================================================= 19 — "But at night, there are no flowers." (time-lapse to night; the flowers fold up; CLOSED)
T('hb_night', (c, lt, s, X) => {
  const gt = s.s + lt, nk = ease(prog(lt, .05, .85));
  const cam = camAt([[0, 40, 60, 1.12], [2.1, 60, 120, 1.3]], lt);
  garden(c, X, cam, {night:nk, closed:nk, main:c => {
    P.redBush(c, 760, 1660, 1.25, X.t, {seed:7, closed:nk});
    const look = Math.sin(gt*3) > 0, bx = 420 + Math.sin(gt*1.6)*60, by = 880 + Math.sin(gt*2.4)*30;
    P.hb(c, bx, by, .72, X.t, {fly:true, flap:44, expr:nk < .5 ? 'happy' : gt > 22.6 ? 'cold' : 'tired', flip:look, look:[.8, .2]});
    if (gt > 22.2) P.qmarks(c, bx, by - 40, X.t, 2);
    P.closed(c, 760, 1140, pop(gt, 22.62, .3), X.t);
  }});
}, s => [[.1, 'whoosh', .35], [1.32, 'pop', .45]]);

// ================================================================= 20 — "And she can starve in just a few hours." (her ENERGY drains; the clock spins; GRRR)
T('hb_starve', (c, lt, s, X) => {
  const gt = s.s + lt, grr = 24.0;
  const cam = camAt([[0, 170, 80, 1.3], [2.24, 190, 40, 1.55]], lt);
  garden(c, X, cam, Object.assign({}, night, {fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:S.swayOf(X, .01), level:.65});
    const [bx, by] = S.perchBird(c, X, sw, .62, {expr:gt > grr ? 'cold' : 'tired', fluff:.2, shiver:gt > grr && gt < grr + .5 ? .5 : 0});
    P.growl(c, bx - 40, by + 150, X.t, gt > grr ? 1 - prog(gt, grr + .7, grr + 1.1) : 0);
    S.mB(c, 545, 1270, .86, s, lt, X, [[0, 'nervous', 'idle', [.8, -.6]], [grr, 'scream', 'cheeks', [.8, -.6]], [24.8, 'nervous', 'cheeks', [.8, -.6]]], {p:{over:HB.nightcap, hair:'none'}});
  }}));
  P.fuel(c, 300, 430, .85, lerp(.6, .04, ease(prog(gt, 23.6, 25.2))), X.t, {k:pop(lt, .05, .25), label:'ENERGY'});
  P.clockSpin(c, 820, 400, .85, X.t*3, 8, pop(lt, .2, .25));
  if (gt > 24.9) P.tag(c, 'HOURS!', 820, 600, pop(gt, 24.9, .2), {t:X.t, size:58});
}, s => [[.06, 'pop', .35], [.58, 'rumble', .25], [1.5, 'piano', .3]]);

// ================================================================= 21 — "So she shuts down." (a big power button: click. Lights out, she fluffs into a ball)
T('hb_shut', (c, lt, s, X) => {
  const gt = s.s + lt, press = 26.5;
  const cam = camAt([[0, 220, 30, 1.7, 0], [1.58, 230, 20, 2.0, .04]], lt);
  const fl = ease(prog(gt, press, press + .45));
  garden(c, X, cam, Object.assign({}, night, {fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:0, level:.65});
    S.perchBird(c, X, sw, .62, {expr:gt > 26.1 ? 'sleep' : 'tired', fluff:fl});
  }}));
  c.fillStyle = `rgba(0,0,20,${.35*fl})`; c.fillRect(0, 0, W, H);
  P.power(c, 760, 480, .9, pop(gt, 25.85, .25) * (1 - prog(gt, press + .5, press + .75)), prog(gt, press, press + .08));
  if (gt > press) P.zzz(c, 640, 760, X.t, 1.1);
}, s => [[.2, 'pop', .4], [.84, 'hit', .5], [.95, 'piano', .25]]);

// ================================================================= 22 — "Her heart drops from twelve hundred to fifty." (the monitor winds down; Dr. Mauricio worries)
T('hb_drop', (c, lt, s, X) => {
  const gt = s.s + lt, k = ease(prog(gt, 27.9, 29.3)), bpm = Math.round(lerp(1200, 50, k)), rate = lerp(9, .9, k);
  const cam = camAt([[0, 0, 60, 1.0, .01], [2.38, 0, 20, 1.12, -.01]], lt);
  SET.paper(c, X.t, cam, {col:'#C9D6F5', seed:9});
  layer(c, cam, 1, c => {
    c.fillStyle = 'rgba(20,30,80,.18)'; c.fillRect(-200, -200, 1500, 2400);
    P.monitor(c, 540, 780, 1.4, X.t, {bpm, rate, k:pop(lt, 0, .25)});
    // she sleeps on top of the monitor, heart glowing slower and slower
    P.hb(c, 600, 370, .62, X.t, {expr:'sleep', fluff:.9, heart:1, bpm:rate*.6, feet:'grip'});
    P.zzz(c, 720, 280, X.t, .9);
    // a red arrow pointing down beside the screen
    const ak = ease(prog(gt, 27.7, 28.1)); if (ak > 0) FX.arrow(c, [[960, 1080], [990, 1250], [960, 1420]], ak, {color:'#E03131', width:30});
    S.mB(c, 330, 1380, 1.0, s, lt, X, [[0, 'nervous', 'idle', [.5, -.9]], [28.6, 'sad', 'idle', [.5, -.9]]], {p:{over:c2 => { HB.nightcap(c2, X.t); }, hair:'none'}});
  });
  slam(c, '50', 780, 1330, prog(gt, 29.14, 29.34), {size:200, color:'#74C0FC', t:X.t});
}, s => [[.08, 'whoosh', .35], [1.0, 'heart', .45], [1.9, 'heart', .35]]);

// ================================================================= 23 — "Her body goes cold." (moonlight; frost crawls over her as she hangs; the thermometer sinks)
T('hb_goescold', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT(), fr = ease(prog(gt, 29.8, 30.8));
  const cam = camAt([[0, bx - 540 + 80, by - 960 + 200, 2.2, -.06], [1.52, bx - 540 + 90, by - 960 + 180, 2.55, .04]], lt);
  garden(c, X, cam, Object.assign({}, night, {frost:fr, fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:S.swayOf(X, .012), pole:false});
    S.hangBird(c, X, sw, {b:{frost:fr, expr:fr > .5 ? 'cold' : 'sleep'}});
    for (let i = 0; i < 7; i++){ const a = i*TAU/7 + X.t*.5, r = 200 + Math.sin(X.t*2 + i)*20; c.globalAlpha = fr; P.flake(c, bx + 90 + Math.cos(a)*r, by + 130 + Math.sin(a)*r*1.2, 12 + (i % 3)*6, X.t + i); } c.globalAlpha = 1;
  }}));
  c.save(); c.translate(900, 1060); c.rotate(.1); const tk = pop(lt, .05, .25); c.scale(tk*1.35, tk*1.35); icon(c, 'thermometer', 0, 0, 1, X.t, {level:lerp(.9, .08, fr)}); c.restore();
  c.fillStyle = `rgba(120,180,255,${.12*fr})`; c.fillRect(0, 0, W, H);
}, s => [[.15, 'twinkle', .45], [.8, 'twinkle', .3]]);

// ================================================================= 24 — "If you were her," (POOF: Mauricio turns into a hummingbird, hanging upside down from a branch)
const BRANCH_Y = 560;
const branch = (c, X) => { c.beginPath(); c.moveTo(-300, BRANCH_Y - 60); c.quadraticCurveTo(400, BRANCH_Y + 30, 1300, BRANCH_Y - 40); c.lineWidth = 64; c.strokeStyle = OL; c.stroke(); c.lineWidth = 50; c.strokeStyle = '#7A4E2D'; c.stroke();
  for (const [lx, ly, r] of [[100, BRANCH_Y - 40, -.6], [820, BRANCH_Y - 20, .4], [1040, BRANCH_Y - 40, -.2]]){ c.save(); c.translate(lx, ly); c.rotate(r + Math.sin(X.t*1.2 + lx)*.05); c.beginPath(); c.ellipse(0, -60, 34, 70, 0, 0, TAU); c.fillStyle = '#2F6B3A'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); } };
// Mauricio in the costume, hanging by his feet from the branch (full body, upside down)
S.mauHang = function(c, x, y, sc, s, lt, X, B, o = {}){
  const sw = Math.sin(X.t*1.6)*.06 + (o.swing || 0);
  c.save(); c.translate(x, y); c.rotate(Math.PI + sw);
  // little green wings on his back, buzzing weakly
  const fa = Math.sin(X.t*30)*.25;
  for (const sx of [-1, 1]){ c.save(); c.translate(sx*30*sc, -330*sc); c.rotate(sx*(.9 + fa)); c.beginPath(); c.ellipse(0, -70*sc, 30*sc, 80*sc, 0, 0, TAU); c.fillStyle = 'rgba(76,214,138,.85)'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); c.restore(); }
  S.mF(c, 0, 0, sc, s, lt, X, B, {p:{over:HB.beak, hair:'none', noShadow:true, kneeL:.15, kneeR:.15}});
  c.restore();
};
T('hb_ifyou', (c, lt, s, X) => {
  const gt = s.s + lt, poof = 31.6;
  const cam = camAt([[0, 0, 40, 1.08], [1.48, 0, 60, 1.18]], lt);
  garden(c, X, cam, Object.assign({}, night, {main:c => {
    branch(c, X);
    if (gt < poof) S.mF(c, 540, 1660, 1.35, s, lt, X, [[0, 'neutral', 'down|down', [0, 0]], [31.42, 'happy', 'down|point', [0, 0]]], {p:{over:HB.nightcap, hair:'none'}});
    else S.mauHang(c, 540, BRANCH_Y + 10, 1.35, s, lt, X, [[0, 'nervous', 'hang|hang', [0, .3]], [32.2, 'sad', 'hang|hang', [0, .3]]]);
    const pk = prog(gt, poof - .08, poof + .4);
    if (pk > 0 && pk < 1){ for (let i = 0; i < 8; i++){ const a = i*TAU/8, r = 120 + pk*260; c.globalAlpha = 1 - pk; dot(c, 540 + Math.cos(a)*r, 1180 + Math.sin(a)*r*1.3, 110*(1 - pk*.4), '#F1F3F5', 7); } c.globalAlpha = 1;
      P.impact(c, 540, 1100, pk, 'POOF!', {r:170, size:84, color:'#FFFFFF', ink:'#1FA35C'}); }
  }}));
}, s => [[.46, 'pop', .6], [.5, 'sparkle', .4]]);

// ================================================================= 25 — "every night you'd almost starve to death." (close-up: upside-down Mauricio shivers; ENERGY on empty; GRRR)
T('hb_everynight', (c, lt, s, X) => {
  const gt = s.s + lt, grr = 33.14;
  const cam = camAt([[0, 0, 190, 1.5, .04], [1.44, 0, 170, 1.7, -.03]], lt);
  garden(c, X, cam, Object.assign({}, night, {frost:.8, fg:false, main:c => {
    branch(c, X);
    S.mauHang(c, 540, BRANCH_Y + 10, 1.35, s, lt, X, [[0, 'nervous', 'hang|hang', [0, .3]], [grr, 'cry', 'hang|hang', [0, .2]], [33.7, 'sad', 'hang|hang', [0, .3]]], {swing:Math.sin(X.t*60)*.008});
    for (let i = 0; i < 9; i++){ const R = rng(i + 3), x = R()*1100, y = ((X.t*(80 + R()*60) + R()*1600) % 1600) + 300; P.flake(c, x, y, 10 + R()*10, X.t + i); }
  }}));
  P.fuel(c, 300, 1500, .8, .03, X.t, {k:pop(lt, .05, .25), label:'ENERGY', jitter:.03});
  P.growl(c, 760, 1450, X.t, gt > grr ? 1 : 0);
  c.fillStyle = 'rgba(120,180,255,.1)'; c.fillRect(0, 0, W, H);
}, s => [[.52, 'rumble', .3]]);

// ================================================================= 26 — "And the weirdest twist?" (the frame spins in; Mauricio's eyes pop)
T('hb_twist', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 34.76;
  S.frame(c, s, lt, X, [hit], () => {
    const sp = easeOut(prog(lt, 0, .45)), cam = {x:0, y:0, z:lerp(1.6, 1.05, sp) + lt*.05, r:lerp(.9, 0, sp)};
    c.save(); c.translate(W/2, H/2); c.rotate(cam.r); c.translate(-W/2, -H/2);
    SET.paper(c, X.t, {x:0, y:0, z:cam.z, r:0}, {col:'#FFD8A8', seed:11});
    layer(c, {x:0, y:0, z:cam.z, r:0}, 1, c => { S.mB(c, 540, 1060, 2.0, s, lt, X, [[0, 'wow', 'pointUp', [.3, -.6]], [hit, 'starstruck', 'pointUp', [0, 0]]]); P.qmarks(c, 540, 780, X.t, 3); });
    c.restore();
    slam(c, 'TWIST?', 540, 420, prog(gt, hit, hit + .2), {size:200, color:'#FFE14D', t:X.t, wobble:.05});
  });
}, s => [[.02, 'whoosh', .5], [.7, 'hit', .5]]);

// ================================================================= 27 — "One in the Andes" (crane down the snowy peaks to a tiny sleeping bird on a ledge)
T('hb_andes', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -420, 1.0], [1.18, 0, 160, 1.12]], lt);
  SET.andes(c, X.t, cam, {main:c => {
    poly(c, [[360, 1560], [380, 1330], [440, 1200], [520, 1150], [610, 1160], [690, 1230], [730, 1380], [760, 1560]], '#8C939C', 8);
    poly(c, [[450, 1210], [520, 1162], [605, 1170], [660, 1215], [560, 1200]], '#F8F9FA', 0);
    line(c, [[470, 1330], [540, 1290], [600, 1350]], 6, 'rgba(0,0,0,.25)');
    P.hb(c, 545, 1080, .55, X.t, {expr:'sleep', fluff:1, frost:.6, feet:'grip'});
    P.zzz(c, 640, 980, X.t, .9);
  }});
  P.cbanner(c, 'THE ANDES', 540, 330, prog(gt, 35.7, 35.92), {size:120, sub:'SOUTH AMERICA'});
}, s => [[.1, 'whoosh', .4], [.5, 'twinkle', .25]]);

// ================================================================= 28 — "got as cold as a fridge." (a fridge on the mountain: the door opens, she sleeps inside)
T('hb_fridge', (c, lt, s, X) => {
  const gt = s.s + lt, open = 36.48;
  const cam = camAt([[0, 0, 220, 1.12], [1.2, 0, 200, 1.24]], lt);
  SET.andes(c, X.t, cam, {main:c => {
    P.fridge(c, 470, 1560, 1.15, prog(gt, open, open + .3), X.t, c => {
      box(c, -130, -440, 60, 120, '#FFFFFF', 5, 6); box(c, -130, -470, 60, 30, '#4DABF7', 5, 4); text(c, 'MILK', -100, -380, 22, {font:FONT_T, weight:400, color:'#1C7ED6'});
      for (let k = 0; k < 3; k++) dot(c, 60 + k*36, -300, 16, '#FFF4D6', 4);
      line(c, [[-20, -600], [100, -600]], 6, '#ADB5BD');
      P.hbHang(c, 20, -600, .48, X.t, {expr:'cold', frost:1});
    });
    S.mF(c, 900, 1580, 1.25, s, lt, X, [[0, 'nervous', 'hug|hug', [-.8, 0]], [open, 'shock', 'hug|hug', [-.8, -.1]]], {p:{over:HB.beanie, hair:'none', shake:.4}});
    for (let i = 0; i < 3; i++){ const u = (X.t*.8 + i/3) % 1; c.globalAlpha = 1 - u; dot(c, 840 - u*60, 960 - u*80, 16 + u*24, '#FFFFFF', 4); } c.globalAlpha = 1;
  }});
  if (gt > 37.0) P.tag(c, '3°C · 38°F', 760, 520, pop(gt, 37.0, .22), {t:X.t, size:70, color:'#1C7ED6'});
}, s => [[.1, 'pop', .4], [.64, 'twinkle', .35]]);

// ================================================================= 29 — "A world record for a bird." (gold medal, WORLD RECORD stamp, confetti; Mauricio claps)
T('hb_record', (c, lt, s, X) => {
  const gt = s.s + lt, med = 37.9, rec = 38.14;
  S.frame(c, s, lt, X, [rec], () => {
    const cam = camAt([[0, 0, 160, 1.15], [1.76, 0, 130, 1.3]], lt);
    SET.andes(c, X.t, cam, {main:c => {
      box(c, 340, 1240, 280, 280, '#FFC93C', 9, 10); text(c, '1', 480, 1390, 170, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14});
      P.hb(c, 480, 1140, .62, X.t, {expr:gt > rec + .1 ? 'happy' : 'sleep', fluff:.9, frost:.5, feet:'grip', look:[.2, .4]});
      P.medal(c, 500, 1150 - (1 - easeOut(prog(gt, med, med + .3)))*500, .75, prog(gt, med, med + .05), X.t);
      const clap = Math.sin(X.t*18) > 0;
      S.mF(c, 860, 1560, 1.2, s, lt, X, [[0, 'happy', clap ? 'clapA|clapA' : 'clapB|clapB', [-.6, 0]], [rec, 'laugh', clap ? 'clapA|clapA' : 'clapB|clapB']], {p:{over:HB.beanie, hair:'none'}});
    }});
    P.confetti(c, X.t, prog(gt, rec, rec + .1));
    stamp(c, 'WORLD RECORD', 540, 520, prog(gt, rec, rec + .16), {color:'#D7261E', size:120, rot:-.1});
  });
}, s => [[.3, 'ding', .45], [.54, 'stamp', .9], [.7, 'sparkle', .4]]);

// ================================================================= 30 — "At sunrise," (time-lapse: the sun pops up behind the garden; frost glitters)
T('hb_sunrise', (c, lt, s, X) => {
  const gt = s.s + lt, su = ease(prog(lt, 0, .9));
  const cam = camAt([[0, 330, -260, 1.05], [.94, 350, 40, 1.22]], lt);
  garden(c, X, cam, {gold:1, dawn:.4, night:lerp(.6, 0, su), sunUp:su, frost:1, main:c => {
    const sw = S.feederRig(c, X, {sway:0});
    S.hangBird(c, X, sw, {b:{frost:1, expr:'cold'}});
  }});
  glow(c, 760, 400, 700, `rgba(255,200,110,${.35*su})`);
  sparkles(c, X.t, [[200, 1200], [900, 1500], [500, 1700], [820, 1100]], {size:24, color:'#FFFFFF'});
}, s => [[.1, 'twinkle', .45]]);

// ================================================================= 31 — "she shivered" (close-up: she vibrates, frost cracks off, her heart glows back)
T('hb_shiver', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT(), fr = lerp(1, .15, ease(prog(gt, 40.5, 41.4)));
  const cam = camAt([[0, bx - 540 + 70, by - 960 + 90, 2.5, .05], [1.2, bx - 540 + 80, by - 960 + 80, 2.75, -.03]], lt);
  garden(c, X, cam, {gold:1, dawn:.3, sunUp:1, frost:fr, fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:Math.sin(X.t*40)*.01, pole:false});
    const [px, py] = S.hangBird(c, X, sw, {b:{frost:fr, expr:'cold', shiver:1, heart:prog(gt, 40.6, 41.2), bpm:lerp(1, 5, prog(gt, 40.6, 41.4))}});
    // ice chips flying off
    const R = rng(3); for (let i = 0; i < 14; i++){ const u = ((X.t*1.3 + R()) % 1), a = R()*TAU; c.globalAlpha = (1 - u)*(1 - fr*.5); c.save(); c.translate(px + 80 + Math.cos(a)*(60 + u*260), py + 120 + Math.sin(a)*(60 + u*260) + u*u*200); c.rotate(u*8); c.fillStyle = '#E7F5FF'; c.strokeStyle = OL; c.lineWidth = 3; c.fillRect(-9, -6, 18, 12); c.strokeRect(-9, -6, 18, 12); c.restore(); } c.globalAlpha = 1;
    for (const sx of [-1, 1]) P.motion(c, px + 80 + sx*170, py + 140, sx < 0 ? 0 : Math.PI, 3, 70, 'rgba(255,255,255,.9)');
  }});
  text(c, 'SHIVER', 540, 1380 + Math.sin(X.t*50)*5, 110, {font:FONT_T, weight:400, color:'#FFE14D', stroke:OL, strokeW:16, rot:-.08, alpha:prog(gt, 40.45, 40.55)});
}, s => [[.15, 'sparkle', .3], [.6, 'heart', .35]]);

// ================================================================= 32 — "until her heart was racing again." (the monitor shoots back to 1,200; her eyes snap open)
T('hb_racing', (c, lt, s, X) => {
  const gt = s.s + lt, k = easeIn(prog(gt, 41.6, 42.15)), bpm = Math.round(lerp(50, 1200, k)), rate = lerp(.9, 9, k), wake = 41.75;
  S.frame(c, s, lt, X, [42.15], () => {
    const cam = camAt([[0, 0, 0, 1.0, .02], [1.16, 0, -10, 1.14, -.02]], lt);
    SET.paper(c, X.t, cam, {col:'#FFE8B0', seed:13});
    layer(c, cam, 1, c => {
      P.monitor(c, 540, 900, 1.4, X.t, {bpm, rate, k:pop(lt, 0, .2)});
      const fly = gt > wake;
      P.hb(c, 600, fly ? 470 + Math.sin(X.t*3)*10 : 490, .66, X.t, fly ? {fly:true, flap:46, expr:'wow', heart:1, bpm:9} : {expr:'tired', fluff:.6, feet:'grip', heart:1, bpm:1});
      if (fly) P.impact(c, 820, 360, prog(gt, wake, wake + .5), 'ZING!', {r:120, size:60});
      S.mBmug(c, 270, 1470, .95, s, lt, X, [[0, 'calm', 'mug', [.5, -.7]], [42.1, 'starstruck', 'mugUp', [.5, -.7]]]);
    });
    slam(c, '1,200!', 760, 1380, prog(gt, 42.15, 42.35), {size:190, color:'#FFE14D', t:X.t, wobble:.04});
  });
}, s => [[.25, 'twinkle', .4], [.65, 'ding', .5]]);

// ================================================================= 33 — "Then she zipped past my nose," (she rockets past Mauricio's nose; his head whips round)
T('hb_zip', (c, lt, s, X) => {
  const gt = s.s + lt, z0 = 43.42, z1 = 43.86, zk = prog(gt, z0, z1);
  const cam = camAt([[0, 0, 80, 1.15], [1.48, 0, 60, 1.28]], lt);
  S.frame(c, s, lt, X, [43.7], () => {
    garden(c, X, cam, {gold:.5, sunUp:1, main:c => {
      const whip = zk > 0 ? Math.sin(zk*Math.PI)*.25 : 0;
      S.mBmug(c, 540, 1080, 1.75, s, lt, X, [[0, 'happy', 'mug', [-.4, 0]], [z0, 'shock', 'mugUp', [-.9, -.1]], [43.95, 'laugh', 'mugUp', [.9, 0]]], {tilt:whip, headX:whip*60});
      if (zk > 0 && zk < 1){ const bx = lerp(-200, 1300, zk), by = 1020 - Math.sin(zk*Math.PI)*30;
        P.hb(c, bx, by, .7, X.t, {fly:true, flap:50, expr:'happy', rot:-.05});
        for (let i = 0; i < 5; i++) line(c, [[bx - 220 - i*70, by - 60 + i*30], [bx - 520 - i*70, by - 60 + i*30]], 10, 'rgba(255,255,255,.9)'); }
      if (gt > z1){ for (let i = 0; i < 6; i++){ const u = clamp((gt - z1)*2.4); dot(c, 760 + i*30 + u*120, 1300 - Math.sin(u*Math.PI)*160 + u*u*300 - i*12, 12, '#7A3E1D', 4); } }
    }});
  });
  if (zk > 0 && zk < 1) speedLines(c, X.t, 540, 960, {n:24, inner:480, color:'rgba(255,255,255,.55)'});
}, s => [[.76, 'whoosh', .7]]);

// ================================================================= 34 — "straight to breakfast." (she dives into a red flower: nectar, hearts; Mauricio laughs)
T('hb_breakfast', (c, lt, s, X) => {
  const gt = s.s + lt, dive = 44.8;
  const cam = camAt([[0, 60, 60, 1.35], [1.36, 90, 40, 1.55]], lt);
  SET.garden(c, X.t, cam, {gold:.4, sunUp:1, main:c => {
    S.mFmug(c, 470, 1700, 1.15, s, lt, X, [[0, 'laugh', 'down|mug', [.8, -.4]], [45.0, 'happy', 'wave|mug', [.8, -.4]]]);
    P.redBush(c, 1040, 1660, 1.15, X.t, {seed:5, flowers:[[-170, -330, -2.6], [80, -420, -1.2], [170, -230, -.4], [-40, -170, -2.2]]});
    const FLx = 840, FLy = 1010, rot = Math.PI + .18;
    c.beginPath(); c.moveTo(FLx + 10, FLy + 6); c.quadraticCurveTo(FLx + 120, FLy + 150, FLx + 160, FLy + 420); c.lineWidth = 18; c.strokeStyle = OL; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#4C9F38'; c.stroke();
    const k = easeOut(prog(gt, 44.3, dive)), stop = S.birdPath(1.0), bx = lerp(stop.x - 300, stop.x, k), by = lerp(stop.y - 420, stop.y, k);
    P.hb(c, bx, by, .85, X.t, {fly:true, flap:46, expr:gt > dive + .1 ? 'love' : 'determined', rot:lerp(.7, .18, k)});
    P.trumpet(c, FLx, FLy, 1.15, rot, X.t, {nod:gt > dive ? Math.sin((gt - dive)*22)*.1*Math.exp(-(gt - dive)*4) : 0});
    P.pollen(c, HB.mouth(FLx, FLy, 1.15, rot)[0], HB.mouth(FLx, FLy, 1.15, rot)[1], 1.1, prog(gt, dive, dive + .6), 7);
    P.hearts(c, bx + 60, by - 120, prog(gt, dive + .1, dive + .9), X.t, 3, 1);
  }});
}, s => [[.1, 'whoosh', .4], [.5, 'pop', .45], [.62, 'heart', .35]]);

// ================================================================= 35 — "So if you ever find one" (dawn again: Mauricio presents the sleeping bird to us)
T('hb_find', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 220, 220, 1.2], [1.24, 240, 200, 1.32]], lt);
  garden(c, X, cam, Object.assign({dawn:.85, frost:.5}, {main:c => {
    const sw = S.feederRig(c, X, {sway:S.swayOf(X, .015)});
    S.hangBird(c, X, sw, {b:{frost:.3}});
    P.zzz(c, 1010, 980, X.t, .9);
    S.mF(c, 1140, 1700, 1.2, s, lt, X, [[0, 'talk', 'down|down', [-.3, 0]], [45.9, 'smug', 'present|hipF', [-.8, -.3]], [46.4, 'talk', 'present|hipF', [0, 0]]], {p:{flip:true}});
  }}));
}, s => [[.1, 'pop', .3]]);

// ================================================================= 36 — "hanging upside down," (the whole frame flips upside down: now SHE looks the right way up)
T('hb_upside', (c, lt, s, X) => {
  const gt = s.s + lt, fk = ease(prog(gt, 46.95, 47.45)), [bx, by] = S.BIRDPT();
  const cx = bx + 100, cy = by + 180;
  c.save(); c.translate(W/2, H/2); c.rotate(fk*Math.PI); c.translate(-W/2, -H/2);
  const cam = {x:cx - 540, y:cy - 960, z:lerp(1.45, 1.75, fk), r:0};
  garden(c, X, cam, Object.assign({dawn:.85, frost:.5}, {fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:S.swayOf(X, .015)});
    const [px, py] = S.hangBird(c, X, sw, {b:{frost:.25, expr:fk > .9 ? 'happy' : 'sleep'}});
    S.mF(c, 1150, 1700, 1.2, s, lt, X, [[0, 'talk', 'point|hipF', [-.8, -.4]], [47.4, 'laugh', 'point|hipF', [-.8, -.4]]], {p:{flip:true}});
  }}));
  c.restore();
  if (fk > 0 && fk < 1) speedLines(c, X.t, 540, 960, {n:22, inner:520, color:'rgba(255,255,255,.5)'});
}, s => [[.2, 'whoosh', .5]]);

// ================================================================= 37 — "let her sleep." (Mauricio: shhh. He tucks a leaf over her like a blanket)
T('hb_sleep', (c, lt, s, X) => {
  const gt = s.s + lt, [bx, by] = S.BIRDPT();
  const cam = camAt([[0, bx - 540 + 260, by - 960 + 240, 1.7], [.64, bx - 540 + 270, by - 960 + 230, 1.8]], lt);
  garden(c, X, cam, Object.assign({dawn:.85, frost:.4}, {fg:false, main:c => {
    const sw = S.feederRig(c, X, {sway:0});
    const [px, py] = S.hangBird(c, X, sw, {b:{frost:.15, expr:'sleep'}});
    const [lx, ly] = HB.hangPt(px, py, .62, sw, -10, 10);
    c.save(); c.translate(lx, ly); c.rotate(HB.HANGA + sw + .2); c.scale(pop(gt, 47.95, .25), pop(gt, 47.95, .25)); c.beginPath(); c.ellipse(0, 0, 70, 44, 0, 0, TAU); c.fillStyle = '#69DB7C'; c.fill(); c.lineWidth = 6; c.strokeStyle = OL; c.stroke(); line(c, [[-60, 0], [60, 0]], 4, 'rgba(20,80,30,.6)'); c.restore();
    P.zzz(c, px + 160, py + 30, X.t, 1.0);
    S.mB(c, bx + 470, by + 300, .78, s, lt, X, [[0, 'calm', 'shh', [-.7, -.2]]]);
  }}));
  text(c, 'SHHH...', 760, 520, 90, {font:FONT_T, weight:400, color:'#FFFFFF', stroke:OL, strokeW:14, rot:-.08, alpha:prog(gt, 48.0, 48.12)});
}, s => [[.08, 'pop', .3]]);

// ================================================================= 38 — the loop: the moment just before the first frame (she darts in toward the flower)
T('hb_loop', (c, lt, s, X) => S.hook(c, lt, s, X, lt - s.d), s => [[0, 'whoosh', .3]]);
})();
