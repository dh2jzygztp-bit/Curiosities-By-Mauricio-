'use strict';
// =====================================================================
//  THE COBRA EFFECT — shot templates, part 1 (hook -> "BREED them?").
//  Templates read global voice times: gt = s.s + lt (s.s = shot start).
//  Mauricio narrates AND acts inside the scenes (never in a circle).
//  Sound effects: seconds from the START OF THE SHOT (see S.T in base.js).
// =====================================================================
(function(){
const {W, H, TAU, OL, FONT_T, clamp, lerp, prog, ease, easeOut, easeIn, easeBack, pop, kick, shakeXY, rng, text, glow, bigWord, stamp, burst, icon, speedLines, sparkles, menacing} = FX;
const {poly, box, dot, line, grad, fillAll, layer, camAt, SET, P, S} = NP;
const T = S.T, ARM = S.ARM, mixA = S.mixA;
Object.assign(ARM, {raise:[2.55, .35, 'open'], slam:[1.25, -.55, 'fist'], stick:[1.5, -.9, 'fist'], bonk:[2.4, -.4, 'fist'], carry:[2.7, -1.9, 'fist'], bino:[.62, -2.55, 'fist'],
  offer:[1.3, -.4, 'open'], pocket:[.55, .5, 'open'], scared:[2.2, -1.2, 'open'], drop:[1.7, -.6, 'open']});
const slam = (c, s, x, y, k, o = {}) => { if (k > 0) bigWord(c, s, x, y, k, o); };
const SCARF = '#E8590C';
// Mauricio as a local man: his own white head and hair, green jacket, plus an orange scarf
S.mFs = (c, x, y, sc, s, lt, X, B, o = {}) => S.mF(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:CE.scarfOver(SCARF)}, o.p || {})}));
S.mBs = (c, x, y, sc, s, lt, X, B, o = {}) => S.mB(c, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({over:CE.scarfOver(SCARF)}, o.p || {})}));
// the British officer (red coat, buttons, belt, pith helmet, mustache, hair)
S.off = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, CE.OFFICER, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({hold:CE.uniform(Object.assign({}, CE.OFF_UNI, {hold:o.hold}))}, o.p || {})}));
S.fr = (c, x, y, sc, s, lt, X, B, o = {}) => S.g(c, CE.FRENCH, x, y, sc, s, lt, X, B, Object.assign({}, o, {p:Object.assign({hold:CE.uniform(Object.assign({}, CE.FR_UNI, {hold:o.hold}))}, o.p || {})}));
S.v = (c, who, x, y, sc, s, lt, X, B, o = {}) => S.g(c, typeof who === 'string' ? CE.V[who] : who, x, y, sc, s, lt, X, B, o);
// a stick held in the right hand (for hunters); dead cobra draped on it optional
S.stick = (o = {}) => (c, {AR}) => { const a = o.ang ?? -1.1, L = o.len || 300, ex = AR.hx + Math.cos(a)*L, ey = AR.hy + Math.sin(a)*L, bx = AR.hx - Math.cos(a)*60, by = AR.hy - Math.sin(a)*60;
  CE.ln(c, [[bx, by], [ex, ey]], 22, OL); CE.ln(c, [[bx, by], [ex, ey]], 12, '#8A5A2B');
  if (o.cobra) CE.deadCobra(c, (AR.hx + ex)/2 + 20, (AR.hy + ey)/2 + 40, .55, {droop:1.6, rot:a + .1, len:420}); };
// a heap of cartoon "dead" cobras (X eyes)
S.pile = function(c, x, y, w, n, seed = 1, o = {}){
  const R = rng(seed), rows = Math.max(1, Math.ceil(Math.sqrt(n)*.8));
  let i = 0;
  for (let r = 0; r < rows && i < n; r++){ const per = Math.ceil(n/rows); for (let k = 0; k < per && i < n; k++, i++){
    const px = x + (R() - .5)*w*(1 - r/rows*.7), py = y - r*(o.step || 34) - R()*10;
    CE.deadCobra(c, px, py, (o.s || .5)*(.85 + R()*.3), {rot:(R() - .5)*.7, flip:R() > .5, ph:R()*6, len:440}); } }
};
// step badge ("1", "2", "3") top-left
S.step = (c, n, label, k) => { if (k <= 0) return; c.save(); c.translate(170, 330); const sc = easeBack(k); c.scale(sc, sc); burst(c, 0, 0, 120, {color:'#FFE14D', spikes:12, seed:n}); text(c, n, 0, 8, 130, {font:FONT_T, weight:400, color:'#D7261E'}); c.restore(); if (label) P.cbanner(c, label, 600, 330, k, {size:96}); };

// ================================================================= THE HOOK: the officer drops a bag of coins on the desk, a cobra rears up in front, crash zoom into its face.
// u = seconds since the bag hits the desk (negative = before). Shot 1 and the last shot (the loop) both use it.
const OFFX = 600, OFFY = 1660, OFFS = 1.45, CBX = 800, CBY = 1960, CBS = 1.22;
S.hookScene = function(c, lt, s, X, u){
  const z = easeOut(prog(u, .16, .5));
  const rise = lerp(.55, 1, easeOut(prog(u, -.55, .15))), hood = lerp(.6, 1, easeOut(prog(u, -.05, .25)));
  const hx = CBX + 18*Math.sin(X.t*1.9)*CBS, hy = CBY - CBS*lerp(150, 640, ease(rise));
  const fy = hy + 70*1.2*CBS, Z = lerp(1.02, 2.9, z);      // the fangs: the crash zoom lands on them
  const cam = {x:lerp(0, hx - 540, z), y:lerp(40, fy - 960 + (960 - 900)/Z, z), z:Z, r:lerp(0, -.035, z)};
  const sh = shakeXY(X.t, 3 + 22*kick(u, [0], .35));
  c.save(); c.translate(sh[0], sh[1]);
  const bagY = u < 0 ? lerp(760, 1262, easeIn(prog(u, -.5, 0))) : 1262, sq = u < 0 ? 1 : 1 - .22*Math.sin(Math.min(1, u/.25)*Math.PI);
  SET.office(c, X.t, cam, {mid:c => {
    const up = u < -.06;
    S.off(c, OFFX, OFFY, OFFS, s, lt, X, [[-9, up ? 'determined' : u < .5 ? 'haha' : 'proud', up ? 'raise|hips' : 'slam|hips', [-.4, .3]]], {p:{lean:up ? -.04 : .05}});
  }, front:(c, dy) => {
    // the money bag + coins bursting out on impact
    CE.bag(c, 360, bagY, .62, {squash:sq, rot:u < 0 ? -.08 : 0});
    if (u >= 0){ const R = rng(5); for (let i = 0; i < 12; i++){ const a = -Math.PI/2 + (R() - .5)*2.2, v = 700 + R()*600, k = Math.min(u, 1.2), px = 360 + Math.cos(a)*v*k*.6, py = 1100 + Math.sin(a)*v*k + 1400*k*k;
      if (py < 1300) CE.coin(c, px, py, 26 + R()*10, {rot:u*8 + i, sx:Math.cos(u*14 + i)}); } }
    // the cobra rears up in front of the desk, facing YOU
    CE.cobra(c, CBX, CBY, CBS, {t:X.t, rise, hood, view:'front', mouth:lerp(.18, 1, easeOut(prog(u, .2, .42))), sway:18, hiss:false, tongue:u > .3 ? true : undefined});
  }});
  c.restore();
  if (z > .2) speedLines(c, X.t, 540, 900, {n:34, inner:440, color:`rgba(255,255,255,${.6*clamp((z - .2)*3)})`});
  // the rule, on screen from frame 0
  P.cbanner(c, '1 RUPEE PER DEAD COBRA', 540, 250, 1, {size:92, maxW:1000});
};
T('ce_hook', (c, lt, s, X) => S.hookScene(c, lt, s, X, lt - .12), s => [[.13, 'hit', .22], [.62, 'whoosh', .3]]);

// ================================================================= 2 — "is about to make the WORST deal" (low angle from behind the cobra's hood: the spectacle; the officer grins with a coin)
T('ce_deal', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [1.52], () => {
    const cam = camAt([[0, 40, -20, 1.2], [1.06, 30, -60, 1.34]], lt);
    SET.office(c, X.t, cam, {mid:c => {
      S.off(c, 560, 1640, 1.45, s, lt, X, [[0, 'proud', 'hips|point', [0, .2]], [1.5, 'haha', 'hips|thumb', [0, .2]]]);
    }, front:(c, dy) => {
      CE.coin(c, 330 + Math.sin(X.t*3)*6, 1080 + Math.cos(X.t*3)*6, 58, {rot:X.t*2, sx:Math.cos(X.t*5)});
      sparkles(c, X.t, [[270, 1010], [400, 1130]], {size:26});
    }});
    // the cobra, seen from behind: the spectacle marking on its hood fills the bottom-left
    layer(c, cam, 1.2, c => CE.cobra(c, 330, 2160, 1.45, {t:X.t, view:'back', sway:20, hood:1}));
  });
  P.cbanner(c, '1 RUPEE PER DEAD COBRA', 540, 250, 1, {size:92, maxW:1000});
}, s => [[.22, 'pop', .35]]);

// ================================================================= 3 — "in history!" (wide: Mauricio walks in, sees the money, starstruck; WORST DEAL IN HISTORY stamp)
T('ce_history', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 60, 1.0], [.98, 30, 90, 1.08]], lt);
  SET.office(c, X.t, cam, {mid:c => {
    S.off(c, 360, 1640, 1.25, s, lt, X, [[0, 'happy', 'hips|wave', [.8, 0]]]);
  }, front:(c, dy) => {
    CE.bag(c, 640, 1262, .5, {coins:true});
    sparkles(c, X.t, [[560, 1000], [740, 1040], [650, 940]], {size:30});
    const mx = lerp(1120, 860, easeOut(prog(lt, 0, .4)));
    S.mFs(c, mx, 1880, 1.12, s, lt, X, [[0, 'wow', 'down|down', [-.8, 0]], [2.7, 'starstruck', 'cheer|cheer', [-.8, 0]]], {p:{walk:lt < .4 ? X.t*9 : 0}});
  }});
  stamp(c, 'WORST DEAL IN HISTORY', 540, 500, prog(gt, 2.55, 2.75), {size:104, rot:-.1});
}, s => [[.02, 'whoosh', .4], [.2, 'stamp', .7]]);

// ================================================================= 4 — "He'll pay me" (Mauricio close-up, scheming grin, rubbing his hands)
T('ce_payme', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [3.74], () => {
    const cam = camAt([[0, -150, -250, 1.5], [1.1, -150, -270, 1.6]], lt);
    SET.office(c, X.t, cam, {desk:false});
    const z = lerp(1, 1.08, prog(lt, 0, 1.1));
    c.save(); c.translate(540, 960); c.scale(z, z); c.translate(-540, -960);
    S.mBs(c, 540, 880, 2.5, s, lt, X, [[0, 'smug', 'scheme', [.3, 0]], [3.74, 'happy', 'scheme', [0, 0]]]);
    c.restore();
    for (let i = 0; i < 5; i++){ const a = X.t*1.6 + i*TAU/5; CE.coin(c, 540 + Math.cos(a)*420, 760 + Math.sin(a)*120, 40, {rot:a, sx:Math.cos(X.t*4 + i)}); }
  });
}, s => [[.38, 'sparkle', .45]]);

// ================================================================= 5 — "for every DEAD cobra!" (a cartoon dead cobra lands on the desk; the officer flips a coin at you)
T('ce_dead', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 4.87;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 160, 1.28], [1.38, 0, 120, 1.36]], lt);
    SET.office(c, X.t, cam, {mid:c => {
      S.off(c, 540, 1660, 1.45, s, lt, X, [[0, 'happy', 'hips|down', [0, .5]], [hit + .1, 'haha', 'hips|thumb', [0, .5]]]);
    }, front:(c, dy) => {
      const k = easeIn(prog(gt, 4.55, hit)), y = lerp(500, 1230, k);
      CE.deadCobra(c, 520, y, 1.0, {rot:lerp(.5, .04, k), len:640});
      if (gt > hit) P.stars(c, 840, 1150, 70, X.t, 4);
    }});
  });
  // the coin flips toward the camera
  const ck = easeIn(prog(gt, 5.2, 5.8)); if (ck > 0) CE.coin(c, lerp(700, 540, ck), lerp(1000, 960, ck), lerp(50, 520, ck), {rot:gt*9, sx:Math.cos(gt*16), label:'₹1'});
  P.cbanner(c, '1 DEAD COBRA = ₹1', 540, 300, pop(gt, 4.9, .25), {size:96});
}, s => [[.43, 'hit', .4], [.85, 'whoosh', .35]]);

// ================================================================= 6 — "British India." (the bazaar: crane down from the kites)
T('ce_india', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, -420, 1.2], [1.0, 0, 60, 1.02]], lt);
  SET.bazaar(c, X.t, cam, {});
  P.cbanner(c, 'BRITISH INDIA', 540, 330, pop(gt, 5.9, .25), {size:120, sub:'1800s'});
}, s => [[0, 'whoosh', .4], [.12, 'pop', .4]]);

// ================================================================= 7 — "Cobras in the streets." (a cobra rears in the middle of the street, people run)
T('ce_streets', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [7.42], () => {
    const cam = camAt([[0, 0, 260, 1.18], [1.3, 0, 300, 1.3]], lt);
    SET.bazaar(c, X.t, cam, {fear:true, mid:c => {
      S.v(c, 'ravi', lerp(330, -60, prog(lt, .2, 1.3)), 1780, 1.0, s, lt, X, [[0, 'terror', 'up|up', [.8, 0]]], {p:{walk:X.t*12, hop:true, flip:true}});
      S.v(c, 'meera', lerp(760, 1150, prog(lt, .1, 1.3)), 1800, 1.0, s, lt, X, [[0, 'terror', 'scared|scared', [-.8, 0]]], {p:{walk:X.t*12, hop:true}});
      CE.cobra(c, 540, 2260, 1.3, {t:X.t, view:'front', rise:lerp(.6, 1, easeOut(prog(lt, 0, .5))), hood:lerp(.4, 1, easeOut(prog(lt, .2, .6))), mouth:prog(gt, 7.42, 7.6)*.8});
    }});
  });
}, s => [[.1, 'rumble', .3], [.6, 'whoosh', .3]]);

// ================================================================= 8 — "Cobras in your BED." (night, the charpoy in the yard: Mauricio sits up, a cobra pops out of his blanket)
T('ce_bed', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 8.92;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 220, 1.12], [.75, 0, 240, 1.22], [.8, 60, 280, 1.42, 0, 'snap'], [1.58, 60, 290, 1.5]], lt);
    SET.yard(c, X.t, cam, {night:1, bed:true, lantern:[150, 1280], mid:c => {
      // Mauricio sitting up in bed
      S.mBs(c, 420, 1150 - easeOut(prog(gt, 8.3, 8.55))*60, 1.1, s, lt, X, [[0, 'calm', 'idle', [.5, 0]], [8.4, 'confused', 'idle', [.8, .2]], [hit, 'scream', 'cheeks', [.8, 0]]]);
      // the blanket over his legs
      c.save(); c.beginPath(); c.moveTo(180, 1500); c.quadraticCurveTo(240, 1380, 420, 1400); c.quadraticCurveTo(640, 1360, 860, 1420); c.lineTo(900, 2400); c.lineTo(150, 2400); c.closePath(); CE.fo(c, '#8E3B5A', 8);
      c.clip(); c.strokeStyle = '#F2C14E'; c.lineWidth = 6; for (let x = 160; x < 900; x += 60){ c.beginPath(); c.moveTo(x, 1380); c.lineTo(x + 200, 2400); c.stroke(); } c.restore();
      // the cobra bursts out from under the blanket
      const r = easeOut(prog(gt, 8.75, 9.0));
      if (r > 0) CE.cobra(c, 790, 1820, .9, {t:X.t, view:'front', rise:lerp(.2, 1, r), hood:r, glow:1, mouth:prog(gt, 9.0, 9.2)*.9});
    }});
  });
}, s => [[.5, 'pop', .3], [.8, 'sting', .35]]);

// ================================================================= 9 — "The rule is simple." (the officer points at the reward poster)
S.poster = (c, x, y, s, t, o = {}) => { c.save(); c.translate(x, y); c.rotate(o.rot ?? -.03); c.scale(s, s);
  if (o.fall){ c.translate(0, o.fall*900); c.rotate(o.fall*.6); }
  box(c, -230, -300, 460, 600, '#F6E9C4', 9); box(c, -230, -300, 460, 110, '#C92A2A', 9);
  text(c, 'REWARD', 0, -244, 86, {font:FONT_T, weight:400, color:'#FFF4D6'});
  text(c, '₹1', 0, -110, 120, {font:FONT_T, weight:400, color:'#C92A2A'});
  text(c, 'PER DEAD', 0, 0, 60, {font:FONT_T, weight:400, color:'#2A1A10'});
  text(c, 'COBRA', 0, 64, 78, {font:FONT_T, weight:400, color:'#2A1A10'});
  CE.deadCobra(c, 0, 200, .55, {len:520});
  for (const sx of [-1, 1]) dot(c, sx*200, -270, 12, '#C9A227', 4);
  c.restore(); };
T('ce_rule', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -60, -120, 1.25], [1.02, -40, -80, 1.15]], lt);
  SET.office(c, X.t, cam, {mid:c => {
    S.poster(c, 430, 640, 1.0, X.t);
    S.off(c, 800, 1660, 1.4, s, lt, X, [[0, 'proud', 'pointHi|hips', [-.8, -.4]], [10.1, 'happy', 'pointHi|hips', [0, 0]]], {p:{flip:false}});
  }});
}, s => [[.05, 'whoosh', .35]]);

// ================================================================= 10 — "Kill a cobra." (step 1: a man bonks a cobra with a stick: cartoon X eyes)
T('ce_kill', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 11.0;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 260, 1.2], [.82, 20, 280, 1.3]], lt);
    SET.bazaar(c, X.t, cam, {cow:false, mid:c => {
      S.v(c, 'arjun', 330, 1800, 1.1, s, lt, X, [[0, 'determined', 'down|bonk', [.8, .4]], [hit, 'determined', 'down|slam', [.8, .6]]], {p:{hold:S.stick({ang:gt < hit ? -1.4 : -.25, len:320})}});
      if (gt < hit) CE.cobra(c, 760, 1900, .7, {t:X.t, view:'front', sway:14, mouth:.6});
      else { CE.deadCobra(c, 760, 1780, 1.0, {len:560, rot:.05}); P.stars(c, 900, 1700, 70, X.t, 4); }
    }});
  });
  P.impact(c, 760, 1350, prog(gt, hit, hit + .5), 'BONK!');
  S.step(c, '1', 'KILL A COBRA', pop(gt, 10.74, .22));
}, s => [[.28, 'hit', .45]]);

// ================================================================= 11 — "Bring it in." (step 2: he walks into the office with it on his stick)
T('ce_bring', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 60, 120, 1.15], [.56, 0, 120, 1.15]], lt);
  SET.office(c, X.t, cam, {mid:c => { S.off(c, 760, 1660, 1.3, s, lt, X, [[0, 'happy', 'hips|wave', [-.8, 0]]]); },
    front:(c, dy) => { S.v(c, 'arjun', lerp(140, 330, prog(lt, 0, .56)), 1860, 1.15, s, lt, X, [[0, 'happy', 'down|carry', [.8, 0]]], {p:{walk:X.t*9, hold:S.stick({ang:-.3, len:330, cobra:true})}}); }});
  S.step(c, '2', 'BRING IT IN', 1);
}, s => [[.05, 'pop', .35]]);

// ================================================================= 12 — "Get paid." (step 3: the coin spins at you)
T('ce_paid', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 140, 1.3], [.92, 0, 140, 1.4]], lt);
  SET.office(c, X.t, cam, {mid:c => { S.off(c, 540, 1660, 1.45, s, lt, X, [[0, 'happy', 'hips|offer', [0, .4]]]); },
    front:(c, dy) => { CE.deadCobra(c, 420, 1240, .8, {len:520}); }});
  const k = easeOut(prog(gt, 12.12, 12.5));
  glow(c, 540, 1000, 500*k, 'rgba(255,220,100,.6)');
  CE.coin(c, 540, lerp(1200, 1000, k), lerp(60, 300, k), {rot:Math.sin(gt*3)*.2, sx:Math.cos(gt*12), label:'₹1'});
  sparkles(c, X.t, [[300, 800], [780, 820], [700, 1240], [340, 1200]], {size:36});
  S.step(c, '3', 'GET PAID', 1);
}, s => [[.12, 'ding', .5]]);

// ================================================================= 13 — "(laughs) It worked!" (Mauricio laughs; behind him a queue of hunters carries cobras to the office)
T('ce_worked', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, 0, 200, 1.12], [1.2, 0, 160, 1.2]], lt);
  SET.bazaar(c, X.t, cam, {crowd:false, mid:c => {
    const q = ['arjun', 'dev', 'sunil', 'asha', 'ravi'];
    q.forEach((w, i) => S.v(c, w, ((i*230 + lt*120) % 1300) - 130, 1560 - (i % 2)*20, .78, s, lt, X, [[0, 'happy', 'down|carry', [.8, 0]]], {p:{walk:X.t*8 + i, hold:S.stick({ang:-.3, len:280, cobra:true})}}));
    S.mFs(c, 540, 1900, 1.25, s, lt, X, [[0, 'laugh', 'thumb|thumb'], [13.7, 'happy', 'cheer|thumb']]);
  }});
}, s => [[.1, 'pop', .3]]);

// ================================================================= 14-16 — "Ten cobras. A hundred. A THOUSAND!" (the pile on the desk grows, the number slams)
function pileShot(c, lt, s, X, n, num, cam, expr, o = {}){
  const gt = s.s + lt;
  SET.office(c, X.t, cam, {coins:false, mid:c => {
    S.off(c, 560, 1660, 1.45, s, lt, X, [[0, expr, o.arms || 'hips|thumb', [0, .3]]], {p:{shake:o.shake}});
  }, front:(c, dy) => { S.pile(c, 540, 1270, o.w || 600, n, 7, {s:o.ps || .5, step:o.step || 30}); }});
  slam(c, num, 540, 420, pop(gt, s.s + .02, .22), {size:o.size || 260, color:'#FFE14D'});
}
T('ce_ten', (c, lt, s, X) => {
  S.frame(c, s, lt, X, [14.23], () => pileShot(c, lt, s, X, 10, '10', camAt([[0, 0, 220, 1.4], [.96, 0, 220, 1.48]], lt), 'happy'));
}, s => [[.02, 'pop', .45]]);
T('ce_hundred', (c, lt, s, X) => {
  S.frame(c, s, lt, X, [15.36], () => pileShot(c, lt, s, X, 34, '100', camAt([[0, 0, 160, 1.22], [.72, 0, 140, 1.14]], lt), 'wow', {w:900, step:44, ps:.55}));
}, s => [[.18, 'pop', .5]]);
T('ce_thousand', (c, lt, s, X) => {
  const gt = s.s + lt;
  S.frame(c, s, lt, X, [16.08], () => {
    pileShot(c, lt, s, X, 64, '1000!', camAt([[0, 0, 40, 1.0], [.2, 0, 40, 1.0], [.32, 0, -20, 1.32, 0, 'snap'], [1.06, 0, -30, 1.4]], lt), 'shock', {w:1300, step:30, ps:.6, arms:'up|up', size:300, shake:.6});
  }, {shake:4});
}, s => [[.18, 'boom', .45]]);

// ================================================================= 17 — "But then..." (Mauricio alone at dusk, eyes sliding to the side)
T('ce_butthen', (c, lt, s, X) => {
  const cam = camAt([[0, 0, -100, 1.3], [.88, 0, -120, 1.38]], lt);
  SET.yard(c, X.t, cam, {night:.45});
  const z = lerp(1, 1.12, ease(prog(lt, 0, .88)));
  c.save(); c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000);
  S.mBs(c, 540, 900, 2.3, s, lt, X, [[0, 'think', 'chin', [.8, -.3]], [17.4, 'suspicious', 'chin', [.9, 0]]]);
  c.restore();
}, s => [[.1, 'piano', .3]]);

// ================================================================= 18 — "I had an idea." (evil grin, a lightbulb pops, menacing glyphs)
T('ce_idea', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 18.28;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, -100, 1.38], [1.16, 0, -110, 1.42]], lt);
    SET.yard(c, X.t, cam, {night:.8});
    c.fillStyle = 'rgba(60,10,80,.35)'; c.fillRect(0, 0, W, H);
    menacing(c, X.t, {spots:[[140, 520], [940, 460], [120, 1200], [960, 1150]]});
    S.mBs(c, 540, 960, 2.4, s, lt, X, [[0, 'suspicious', 'chin', [.8, 0]], [hit, 'evil', 'scheme', [0, 0]]]);
    const k = pop(gt, hit, .25); if (k > 0){ glow(c, 540, 420, 260*k, 'rgba(255,240,120,.8)'); icon(c, 'bulb', 540, 420, 1.3*k, X.t); }
  });
}, s => [[.44, 'ding', .55]]);

// ================================================================= 19 — "Why hunt cobras" (Mauricio, sweaty, chases a cobra with a stick and misses; red cross)
T('ce_hunt', (c, lt, s, X) => {
  const gt = s.s + lt;
  const cam = camAt([[0, -80, 240, 1.15], [1.3, 80, 240, 1.2]], lt);
  SET.bazaar(c, X.t, cam, {cow:false, mid:c => {
    CE.snake(c, lerp(560, 1250, prog(lt, 0, 1.3)), 1850, 1.0, {t:X.t, lift:.5, len:560});
    S.mFs(c, lerp(150, 560, prog(lt, 0, 1.3)), 1880, 1.1, s, lt, X, [[0, 'scream', 'fist|bonk', [.8, .4]], [19.6, 'scream', 'fist|slam', [.8, .5]]], {p:{walk:X.t*12, hop:true, hold:(c, {AR}) => { const a = gt < 19.6 ? -1.5 : -.3; CE.ln(c, [[AR.hx, AR.hy], [AR.hx + Math.cos(a)*300, AR.hy + Math.sin(a)*300]], 22, OL); CE.ln(c, [[AR.hx, AR.hy], [AR.hx + Math.cos(a)*300, AR.hy + Math.sin(a)*300]], 12, '#8A5A2B'); }}});
  }});
  const k = prog(gt, 19.95, 20.15); if (k > 0){ c.save(); c.globalAlpha = clamp(k*3); CE.ln(c, [[200, 300], [880, 760]], 46, OL); CE.ln(c, [[200, 300], [880, 760]], 30, '#E03131'); CE.ln(c, [[880, 300], [200, 760]], 46, OL); CE.ln(c, [[880, 300], [200, 760]], 30, '#E03131'); c.restore(); }
  P.cbanner(c, 'HUNT?', 540, 360, pop(gt, 19.3, .22), {size:130});
}, s => [[.6, 'whoosh', .4], [1.0, 'pop', .35]]);

// ================================================================= 20 — "when I can BREED them?" (eggs in a basket hatch baby cobras; Mauricio's evil grin)
T('ce_breed', (c, lt, s, X) => {
  const gt = s.s + lt, hit = 20.89;
  S.frame(c, s, lt, X, [hit], () => {
    const cam = camAt([[0, 0, 300, 1.25], [.55, 0, 320, 1.3], [.6, 0, 420, 1.55, 0, 'snap'], [1.52, 0, 430, 1.62]], lt);
    SET.yard(c, X.t, cam, {mid:c => {
      S.mBs(c, 760, 1230, 1.35, s, lt, X, [[0, 'evil', 'scheme', [-.8, .5]], [hit, 'laugh', 'cheer', [-.6, .5]]]);
      // the egg basket
      CE.basket(c, 380, 1720, 1.25, {lid:1, inside:cc => {
        for (let i = 0; i < 7; i++){ const ex = -90 + (i % 4)*60 + (i > 3 ? 30 : 0), ey = -170 - (i > 3 ? 30 : 0), hk = prog(gt, 20.6 + i*.09, 20.9 + i*.09);
          if (hk <= 0){ cc.beginPath(); cc.ellipse(ex, ey, 30, 38, 0, 0, TAU); CE.fo(cc, '#FBF6E8', 5); }
          else { CE.cobra(cc, ex, ey + 20, .22*easeBack(hk), {t:X.t + i, view:'front', ph:i, sway:10, rise:.9});
            cc.beginPath(); cc.ellipse(ex, ey + 14, 32, 20, 0, 0, Math.PI); CE.fo(cc, '#FBF6E8', 5); } } }});
      sparkles(c, X.t, [[200, 1300], [560, 1280], [420, 1180]], {size:28});
    }});
  });
  slam(c, 'BREED!', 540, 480, pop(gt, hit, .2), {size:220, color:'#FFE14D'});
}, s => [[.3, 'pop', .4], [.62, 'sparkle', .45]]);
})();
