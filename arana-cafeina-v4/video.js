// "They Gave a Spider Caffeine… and Its Web Fell Apart" — v4 = NEW SCRIPT (the owner's 3 anchor questions + the vidIQ beat map, see GUION_v2.md) read by a NEW VOICE (ElevenLabs "Adam", take A, x1.04 and the sentence silences trimmed: build_voice.sh).
// Same world as v3 (60 fps · neon spider in EVERY shot · toxic yard + lab · Mauricio first person with the "?" cap) but: the spider has NO radiation trefoil (mark:false, the symbol made no sense for a caffeine video; neon colours stay),
// 35 shots (one per sentence, some split in two), word times = speech-recogniser stamps snapped to the real energy dips (align_words.json) · cuts = word start - ~0.08 s.
// Retention questions (the owner's anchors s29 / s35 / s45): Q1 "But was caffeine worse than speed?" 28.83 · Q2 "But was NASA the first?" 35.46 · Q3 "Did any drug help her?" 45.02 (+ the answers "Yes." 30.83 · "No." 37.00 · "Yes." 46.35)
// Frame 0 = the spider weaving (beans, drops, steam and spores already in the air) · last shot = EXACT frame 0 (loop; the last caption ends early so the final frame has no caption, like frame 0).
// Kit options first used here: signFront:true (the NASA sign is whole, not hidden behind the peg wall) · toxic:{mural:false} (no big radiation symbol on the lab wall) · a display box rotated to face +x (rot:[0, π/2, 0]) · the 'clock' prop in the garden.
// 1948 sequence (shots 23–28): 4 AM → 9 AM is told by the wall clock + a "4 AM / 9 AM" counter; shot 26 is a cutaway to a bright morning garden so that six shots in a row are not the same room.
// Preview: ../Mauricio-New-Plantels/player.html?v=../arana-cafeina-v4/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../arana-cafeina-v4/video.js --workers 4
const B = [0, 1.31, 2.78, 3.73, 5.13, 6.64, 7.77, 8.61, 9.68, 11.07, 13.07, 15.09, 17.87, 20.17, 22.32, 24.72, 27.26, 28.75, 30.75, 31.39, 33.78, 35.38, 36.92, 37.45, 38.70, 40.54, 41.73, 43.54, 44.94, 46.27, 46.90, 48.54, 50.18, 51.86, 53.05, 54.16];
const dd = i => +(B[i] - B[i - 1]).toFixed(3);                       // duration of shot i (1-based)
const sh = (i, o) => ({tpl:'pond', scene:'web', dur:dd(i), in:'cut', fit:false, ...o});
const mauT = (x, z, beats, o = {}) => ({t:'mau', x, z, s:.8, beats, base:0, cap:true, fit:false, ...o});
const calT = (x, z, beats, o = {}) => ({t:'cast', who:'calhoun', x, z, s:.85, beats, base:0, fit:false, ...o});
// the spider is RADIOACTIVE: one neon colour per drug (the same colours as the labels on the lab wall); mark:false = no radiation trefoil on the abdomen
const HUE = {caffeine:{pal:'rad', aura:'#9dff2a', mark:false}, marijuana:{pal:'neon', hue:185, aura:'#40f6ff', mark:false}, speed:{pal:'neon', hue:28, aura:'#ff9a3c', mark:false}, sedative:{pal:'neon', hue:272, aura:'#b48cff', mark:false}, lsd:{pal:'neon', hue:48, aura:'#ffd23c', mark:false}};
const spd = (drug = 'caffeine', o = {}) => ({t:'spider', web:0, on:'hub', pose:'weave', s:.5, hero:true, ...HUE[drug], ...o});
// toxic-yard looks: light preset + neon silk + spores
const Y = {
  g:{light:'toxic',   silk:{col:'#d8ff7a', glow:.45, glowCol:'rgba(150,255,60,.9)'}, mote:'#b6ff3c'},
  r:{light:'toxred',  silk:{col:'#ffb0a0', glow:.5,  glowCol:'rgba(255,80,60,.9)'},  mote:'#ff8a5a'},
  y:{light:'toxgold', silk:{col:'#fff0b0', glow:.55, glowCol:'rgba(255,190,60,.9)'}, mote:'#ffd23c'},
};
const MOTE = (k, seed = 4, n = 16) => ({k:'mote', n, c:[0, 1.6, 0], spread:[3, 1.4, 3], v:[0, .1, 0], g:-.05, t0:[-3, 0], life:6, size:[.12, .24], alpha:.9, col:Y[k].mote, seed});
const yard = (k, i, o = {}) => sh(i, {set:'garden', light:Y[k].light, fly:[MOTE(k, i)], ...o});
const lab = (i, o = {}) => sh(i, {set:'lab', light:'toxlab', toxic:{mural:false}, ...o});   // mural:false = no big radiation symbol on the lab wall (a caffeine video has nothing radioactive to say)
const web = (k, o = {}) => ({pos:[0, 1.5, 0], size:1.2, kind:'normal', dew:.7, outline:false, frame:'none', rot:[0, .12, 0], ...Y[k].silk, ...o});
// a lit display box with a web inside (the lab "terrariums"); the spider rides on it (web index)
const disp = (x, y, z, label, col, o = {}) => ({pos:[x, y, z], size:.8, kind:'normal', frame:'box', label, labelCol:col, res:1024, outline:false, ...o});
// the wall of four framed webs (camera ≥ 8.6 m from the wall to see all four) — each frame has a coloured spotlight cone + its own neon spider
const frames = (brk = 1, extra = {}) => [
  {pos:[-1.05, 3.97, -7.3], size:.7, kind:'marijuana', brk, label:'MARIJUANA', labelCol:'#7fe0ff', spot:'#7fe0ff', spotK:.2, frame:'box', res:1024, sway:0, outline:false, ...extra},
  {pos:[ 1.05, 3.97, -7.3], size:.7, kind:'speed',     brk, label:'SPEED',     labelCol:'#ff9a3c', spot:'#ff9a3c', spotK:.2, frame:'box', res:1024, sway:0, outline:false, ...extra},
  {pos:[-1.05, 1.6,  -7.3], size:.7, kind:'sedative',  brk, label:'SEDATIVE',  labelCol:'#b79cff', spot:'#b79cff', spotK:.2, frame:'box', res:1024, sway:0, outline:false, ...extra},
  {pos:[ 1.05, 1.6,  -7.3], size:.7, kind:'caffeine',  brk, label:'CAFFEINE',  labelCol:'#9dff2a', spot:'#9dff2a', spotK:.2, frame:'box', res:1024, sway:0, outline:false, ...extra},
];
// camera rigs (portrait 1080×1920): the look target sits LOW so faces land above the caption line · Mauricio left / neon spider right (A) · spider+web above, Mauricio below (B) · lab duo (L)
const camA = (d, z0 = 5.3, z1 = 5.0, ly = 1.0, x0 = .05, x1 = .1) => [[0, [x0, 1.5, z0], [0, ly, 0], 40], [d, [x1, 1.5, z1], [0, ly, 0], 40]];
const camB = (d, z0 = 6.0, z1 = 5.4) => [[0, [0, 1.0, z0], [0, 2.0, 0], 40], [d, [.1, 1.05, z1], [0, 2.0, 0], 40]];
const camL = (d, z0 = 5.4, z1 = 4.9, ly = 1.05) => [[0, [.15, 1.6, z0], [0, ly, 0], 42], [d, [.2, 1.6, z1], [0, ly, 0], 42]];
const MA = (beats, o = {}) => mauT(-.35, 1.2, beats, {s:.7, ...o});                                                 // Mauricio of frame A
const WA = (k, o = {}) => web(k, {pos:[.36, 1.45, 0], size:.9, rot:[0, .1, 0], ...o});                    // the web of frame A (its spider: s .65 → the hero box stays inside the frame, so the camera never auto-pans)
const DL1 = (o = {}) => disp(.5, 1.5, -2.2, 'CAFFEINE', '#9dff2a', {size:.7, kind:'caffeine', brk:1, ...o});   // the spider display of the lab duo
const OF = (o = {}) => ({pos:[0, 2.6, -7.3], size:1.0, kind:'normal', frame:'box', label:'1948', labelCol:'#ffd23c', res:1024, outline:false, ...o});   // the framed web of the 1948 lab
const WALL = [['marijuana', 'tired'], ['speed', 'buzz'], ['sedative', 'sleep'], ['caffeine', 'confused']];
const wallSp = (s = .4, o = {}, only = null, pose4 = null) => WALL.map(([d, pose], i) => spd(d, {web:i, pose:(i === 3 && pose4) ? pose4 : pose, s, ...(only != null && only !== i ? {hero:false, fit:false} : {}), ...o}));   // only = index of the one frame the camera frames (the other spiders are not heroes, so the auto-framing does not pull the camera back)
const vials = (z = -2.2, y = .55, s = .55, at0 = 0, gap = .18, sp = .55, dx = 0) => [['MARIJUANA', '#7fe0ff', -1.2], ['SPEED', '#ff9a3c', -.4], ['SEDATIVE', '#b79cff', .4], ['CAFFEINE', '#9dff2a', 1.2]].map(([label, col, x], i) => ({t:'vial', x:x*sp + dx, z, y, s, label, col, at0:at0 + i*gap}));
const PILLS = (seed = 9, n = 10) => ({k:'pill', n, c:[.4, 2.2, 1.4], spread:[1.4, 1, .4], g:.7, t0:[-1, .8], life:3.2, size:[.14, .22], spin:4, seed});

// ---- frame 0: the spider weaving (spokes done, spiral going round). The last shot re-uses the SAME camera / web / spider / flyers so the Short loops.
const W1 = web('g', {size:1.2, build:[0, 4, .56, .58]});
const FOLLOW = {t:[0, 3.96], n:16, dist:2.6, fov:36, lag:.12, off:[0, -.1, 0]};
const F1 = WEB.follow(W1, FOLLOW);
const FLY0 = [{k:'bean', n:10, c:[0, 2.4, 1.2], spread:[1.4, 1, .5], v:[0, -.1, 0], g:.8, t0:[-2.4, .8], life:4, size:[.16, .24], spin:3, seed:3},
              {k:'drop', n:8, c:[.2, 2.6, 1.4], spread:[1.2, .8, .4], g:.9, t0:[-2, .8], life:4, size:[.1, .16], seed:5},
              {k:'steam', n:6, c:[0, 1.6, 1.6], spread:[1.2, .8, .3], v:[0, .25, 0], t0:[-1.5, .6], life:3, size:[.3, .5], alpha:.6, seed:7},
              MOTE('g', 1, 22)];
const DL = dd(35);
const FLYL = FLY0.map(f => ({...f, t0:[f.t0[0] + DL, f.t0[1] + DL]}));                     // same particles, shifted so that at the END of the loop shot they sit where they sit at t = 0
const TILT0 = WEB.spiderCore({on:'tip', web:0, s:.5}, {webs:[W1], dur:3.96}, 0, 0).tilt;   // heading of the weaving spider at frame 0
const k0 = F1[0], LOOPCAM = [[0, [k0[1][0] + .12, k0[1][1] + .05, k0[1][2] + .3], k0[2], k0[3] + 1.5], [DL, k0[1], k0[2], k0[3]]];

// ---- HOOK (shot 1: "In nineteen ninety-five,"). Frame 0 is EXACTLY the v2/v3 frame 0 (close follow-cam on the weaving spider).
//   0.30–0.84 s the camera whips back and reveals Mauricio's face (a person with a face in the first second) under her web, looking at her; the shot ends on the cut to the NASA lab at 1.31 s.
const DENSE = ks => Array.from({length:45}, (_, i) => { const t = i*3.96/44, c = WK.camAt(ks, t); return [t, c.pos, c.look, c.fov]; });   // a camera spline re-sampled every .09 s (so two cameras can be blended key by key)
const NEAR = DENSE(F1);                                                                         // EXACTLY the v2 follow-cam (key 0 identical → frame 0 identical)
const XW = -.1;                                                                                    // the wide camera keeps this x (she dashes across the web, the stage stays still)
const WIDE = DENSE(WEB.follow(W1, {...FOLLOW, n:16, dist:4.4, fov:40, lag:.2, off:[0, -.6, 0]})).map(k => [k[0], [XW + .527, k[1][1], k[1][2]], [XW, k[2][1], k[2][2]], k[3]]);   // the same path seen from 4.4 m: her in the top third, room for Mauricio below
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a)/(b - a))); return k*k*(3 - 2*k); };
const wgt = t => sm(.30, .84, t);                                                                  // 0 = close follow-cam · 1 = wide reveal
const HOOKCAM = NEAR.map((k, i) => { const w = wgt(k[0]), q = WIDE[i], L = (a, b) => a + (b - a)*w; return [k[0], k[1].map((v, j) => L(v, q[1][j])), k[2].map((v, j) => L(v, q[2][j])), L(k[3], q[3])]; });
const MX = XW + .237, MZ = 2.0;
const HOOKTH = [spd('caffeine', {on:'tip', heading:false, rot:TILT0}),
  mauT(MX, MZ, [[0, 'neutral', 'hips', 'hips'], [.9, 'smug', 'hips', 'hips']], {s:.62, base:-1.6, baseTo:.67, to:[MX, MZ], at:.4, toDur:.4, look:[-.3, -.85]})];       // Mauricio pops up from below the frame (.4–.8)

// ---- the caffeine DROP (shot 5, "A dose of caffeine."): a dropper hangs over the spider; the golden drop is released at HK.rel and lands on her body exactly on the word "caffeine" (HK.hit)
const HK = {rel:.44, hit:.71};                                                                        // shot-relative: the word starts at 5.84 = shot start 5.13 + .71
const HIT = [.36, 1.45, .05];                                                                         // her body centre (the spider is on the hub of the frame-A web)
const DS = .6, DROT = -.2, DX = .0795*DS, DY = .072*DS;                                               // dropper scale / lean · mesh-origin → tip offset
const TIP = [HIT[0] + .02, HIT[1] + .34, .4];                                                         // the dropper tip (the drop hangs here)
const DROPPER = {t:'dropper', x:TIP[0] - DX, z:TIP[2], y:TIP[1] + DY, s:DS, col:'#ffd23c', rot:DROT, dropAt:HK.rel, dropGrow:.4, dropBig:3.2, fit:false, to:[TIP[0] - DX, TIP[2]], base:2.2, baseTo:0, at:0, toDur:.3};
const TF = HK.hit - HK.rel, FALL = TIP[1] - .02 - HIT[1];                                             // the fall: duration · height
const FALLP = {spread:[0, 0, 0], v:[0, -.5, 0], vj:[0, 0, 0], g:2*(FALL - .5*TF)/(TF*TF), seed:21};  // one ballistic path shared by the drop, its halo and its trail
const DROPC = [TIP[0], TIP[1] - .02, TIP[2]];
const HITFX = [{...FALLP, k:'dew', n:1, c:DROPC, t0:[HK.rel, HK.rel], life:TF + .03, size:[.26, .26], fin:.01, fade:.03, col:'#ffe266'},                                              // the caffeine drop
  {...FALLP, k:'mote', n:1, c:DROPC, t0:[HK.rel, HK.rel], life:TF + .03, size:[.55, .55], fin:.01, fade:.03, col:'#ffcf40', alpha:.75},                                   // its golden halo
  {...FALLP, k:'mote', n:7, c:DROPC, t0:[HK.rel + .02, HK.hit - .03], life:.15, size:[.16, .3], fin:.01, fade:.14, col:'#ffd23c', alpha:.9, seed:22},                     // its trail
  {k:'spark', n:1, c:[HIT[0], HIT[1], TIP[2] + .05], spread:[0, 0, 0], v:[0, 0, 0], vj:[0, 0, 0], g:0, t0:[HK.hit, HK.hit], life:.4, size:[1.6, 1.6], spin:0, col:'#e6ff8a', fade:.35, seed:31},   // the impact flare
  {k:'drop', n:10, c:[HIT[0], HIT[1] + .05, TIP[2] + .05], spread:[.05, .04, .02], v:[0, .9, .2], vj:[1.5, 1.2, .3], g:8, t0:[HK.hit, HK.hit + .03], life:.8, size:[.08, .16], seed:25},      // coffee splash
  {k:'spark', n:16, c:[HIT[0], HIT[1], TIP[2] + .08], spread:[.1, .1, .03], v:[0, .2, .2], vj:[1.8, 1.8, .5], g:1.6, t0:[HK.hit, HK.hit + .05], life:.9, size:[.1, .22], col:'#d8ff7a', seed:23}];   // radioactive sparks

VIDEO({
  title: 'They Gave a Spider Caffeine… and Its Web Fell Apart',
  total: 54.16,
  fps: 60,
  noFade: true,
  voice: 'voice.mp3', env: 'voice_env.js',
  captionStyle: {mode:'ricks', y:1520, size:88, bigSize:270, red:['nasa', 'nasa\'s', 'spiders', 'caffeine', 'perfect', 'apart', 'four', 'damage', 'broken', 'halfway', 'holes', 'asleep', 'dead', 'last', 'random', 'first', 'zoologist', 'hour', 'stimulants', 'wrong', 'drug', 'lsd', 'regular', 'worst', 'cup', 'coffees', 'number', 'ninetyfive', 'fortyeight']},
  captions: [
    [0.03, 1.18, 'In nineteen ninety-five,'],
    [1.39, 2.14, 'NASA needed a'],
    [2.21, 2.86, 'cheap way to'],
    [2.86, 3.61, 'test drugs.'],
    [3.81, 5.01, 'They used spiders.'],
    [5.21, 5.84, 'A dose of'],
    [5.84, 6.52, 'caffeine.'],
    [6.72, 7.71, 'Her perfect wheel'],
    [7.85, 8.48, 'fell apart.'],
    [8.69, 9.56, 'Four drugs.'],
    [9.76, 10.31, 'Where would caffeine'],
    [10.41, 10.95, 'rank?'],
    [11.15, 11.79, 'A web is'],
    [11.94, 12.95, 'perfect geometry.'],
    [13.15, 13.70, 'So a computer'],
    [13.76, 14.50, 'can score the'],
    [14.50, 14.98, 'damage.'],
    [15.17, 15.64, 'The more toxic'],
    [15.74, 16.28, 'the drug,'],
    [16.50, 17.12, 'the more broken'],
    [17.18, 17.75, 'the web.'],
    [17.95, 18.38, 'Normally,'],
    [18.52, 19.17, 'she spins a'],
    [19.36, 20.05, 'perfect wheel.'],
    [20.25, 21.01, 'On marijuana,'],
    [21.19, 22.20, 'she quit halfway.'],
    [22.40, 23.07, 'On speed,'],
    [23.20, 24.02, 'she left giant'],
    [24.16, 24.60, 'holes.'],
    [24.80, 25.38, 'On a sedative,'],
    [25.66, 26.45, 'she fell asleep'],
    [26.52, 27.12, 'mid-web.'],
    [27.34, 28.64, 'Three broken webs.'],
    [28.83, 29.39, 'But was caffeine'],
    [29.50, 30.60, 'worse than speed?'],
    [30.83, 31.35, '!Yes.'],
    [31.47, 32.05, 'NASA\'s computer'],
    [32.12, 33.04, 'ranked it dead'],
    [33.04, 34.10, 'last: just a'],
    [34.10, 35.31, 'few random threads.'],
    [35.46, 36.05, 'But was NASA'],
    [36.13, 36.78, 'the first?'],
    [37.00, 37.33, '!No.'],
    [37.53, 38.52, 'In nineteen forty-eight,'],
    [38.76, 39.73, 'a zoologist wanted'],
    [39.90, 40.62, 'spiders to weave'],
    [40.62, 41.15, 'at a decent'],
    [41.21, 41.61, 'hour.'],
    [41.81, 42.56, 'Peter Witt gave'],
    [42.56, 43.41, 'them stimulants.'],
    [43.62, 44.18, 'The webs came'],
    [44.18, 44.82, 'out wrong.'],
    [45.02, 45.74, 'Did any drug'],
    [45.74, 46.13, 'help her?'],
    [46.35, 46.82, '!Yes.'],
    [46.98, 48.06, 'Witt\'s tiny LSD'],
    [48.18, 49.10, 'doses made her'],
    [49.10, 50.04, 'web more regular.'],
    [50.26, 50.94, 'The worst one'],
    [50.94, 51.31, 'is in your'],
    [51.46, 51.72, 'cup.'],
    [51.94, 52.52, 'How many coffees'],
    [52.62, 52.90, 'today?'],
    [53.13, 53.48, 'Tell me the'],
    [53.48, 53.59, 'number.'],                                                      // ends early on purpose: the last chunk stays on screen e + .5 s → gone at 54.09, so the LAST frame has no caption, exactly like frame 0 (loop)
  ],
  shots: [
    // 1 — "In nineteen ninety-five," HOOK. FRAME 0 (the loop target): the neon spider weaving a glowing web in the toxic yard, beans/drops/steam/spores already in the air. 0.3 s in, the camera whips back and Mauricio's face pops up under her web.
    sh(1, {set:'garden', light:'toxic', cam:HOOKCAM, webs:[W1], fly:FLY0, things:HOOKTH, sfx:[[.3, 'whoosh', .6]]}),
    // 2 — "NASA needed a cheap way" the NASA lab: sign + the wall of four (intact) webs, each with its neon spider; push-in
    lab(2, {sign:'NASA · 1995', signFront:true, cam:[[0, [0, 3.0, 3.8], [0, 2.4, -7.5], 46], [1.47, [0, 3.0, 2.4], [0, 2.4, -7.5], 44]], webs:frames(0), things:wallSp(.42, {pose:'weave'}), sfx:[[0, 'whoosh', .6], [.7, 'tick', .8]]}),
    // 3 — "to test drugs." money + skull + vial around a lit test display with the spider
    lab(3, {cam:[[0, [0, 1.5, 3.0], [0, 1.45, -3], 40], [.95, [.1, 1.5, 2.5], [0, 1.45, -3], 38]], webs:[disp(0, 1.6, -3.4, 'TEST', '#9dff2a', {size:.6, kind:'caffeine', brk:.5})],
      things:[spd('caffeine', {pose:'confused', s:.55}), {t:'icon', icon:'money', x:-.55, z:-2.4, y:1.1, s:.5, at:.1}, {t:'icon', icon:'skull', x:.55, z:-2.4, y:1.2, s:.5, at:.4}, {t:'vial', x:.78, z:-2.1, y:.8, s:.5, label:'TEST', col:'#9dff2a', at0:.2}], sfx:[[.1, 'pop', .8], [.4, 'pop', .8]]}),
    // 4 — "They used spiders." Mauricio presents the neon spider
    yard('g', 4, {skyRot:1.4, cam:camA(1.40, 5.3, 5.0), webs:[WA('g')],
      things:[spd('caffeine', {pose:'weave', s:.65}), MA([[0, 'smug', 'hips', 'hips'], [.4, 'wow', 'relax', 'point'], [1.0, 'smug', 'relax', 'point']])], sfx:[[.1, 'pop', .7]]}),
    // 5 — "A dose of caffeine." a dropper over her, the golden drop lands on her body exactly on the word "caffeine" (zoom punch + soft flash + splash + sparks), she goes into overdrive
    yard('g', 5, {skyRot:2.2, cam:camA(1.51, 5.3, 5.0), punch:[HK.hit], flash:[[HK.hit, .14, 'rgba(200,255,90,.5)']], webs:[WA('g', {glow:[HK.hit, HK.hit + .5, .45, .85]})],
      fly:[MOTE('g', 5), ...HITFX], things:[spd('caffeine', {pose:'weave', until:HK.hit}), spd('caffeine', {pose:'buzz', eye:'wide', jit:.5, amp:.85, at0:HK.hit, aura:false}), DROPPER,
        MA([[0, 'neutral', 'hips', 'hips'], [HK.hit, 'wow', 'relax', 'relax'], [1.2, 'smug', 'hips', 'hips']])], sfx:[[0, 'whoosh', .4], [HK.hit, 'ding', .8]]}),
    // 6 — "Her perfect wheel" gold: a perfect wheel, the big neon spider happy; Mauricio smug beside it
    yard('y', 6, {skyRot:1, cam:camA(1.13, 5.3, 5.1), webs:[WA('y')],
      fly:[MOTE('y', 6), {k:'spark', n:14, c:[.4, 1.6, 1], spread:[1.5, 1.2, .5], g:-.1, t0:[-1, 1], life:2.4, size:[.1, .22], spin:1, seed:4}],
      things:[spd('caffeine', {pose:'happy', s:.65}), MA([[0, 'happy', 'relax', 'relax'], [.7, 'smug', 'hips', 'hips']])], sfx:[[.1, 'ding', .8]]}),
    // 7 — "fell apart." HARD CUT: red yard, the golden web breaks, hit + boom + flash + shake; Mauricio shocked
    yard('r', 7, {skyRot:3.4, vig:.85, flash:[[0, .14, '#ff3a2a']], shake:[0], punch:[0], cam:camA(.84, 5.3, 5.0),
      webs:[WA('r', {kind:'caffeine', brk:[0, .5, 0, 1], sway:2})],
      fly:[MOTE('r', 7), {k:'spark', n:12, c:[.4, 1.5, .8], spread:[1.2, 1, .4], g:.4, t0:[0, .3], life:1.4, size:[.08, .16], seed:5}],
      things:[spd('caffeine', {pose:'buzz', s:.65, on:[.05, -.1], aura:'#ff5a3a'}), MA([[0, 'shock', 'up', 'up']])], sfx:[[0, 'hit', 1], [0, 'boom', 1]]}),
    // 8 — "Four drugs." four vials pop up in a row under the test spider
    lab(8, {cam:[[0, [0, 1.4, 2.8], [0, 1.4, -1.6], 42], [1.07, [0, 1.35, 2.3], [0, 1.4, -1.6], 40]], webs:[disp(0, 2.25, -2.6, 'TEST SUBJECT', '#9dff2a', {size:.6, kind:'caffeine', brk:.8})],
      things:[spd('caffeine', {pose:'confused', s:.5}), ...vials(-1.6, .75, .6, .05, .2, .5)], ov:[{t:'counter', x:.5, y:.14, sc:.6, from:0, to:4, dur:.8, fmt:'plain'}], sfx:[[.05, 'pop', .8], [.25, 'pop', .8], [.45, 'pop', .8], [.65, 'pop', .8]]}),
    // 9 — "Where would caffeine rank?" mini-question: Mauricio thinking, the spider in its display, a big "?" pops up
    lab(9, {cam:camL(1.39, 5.4, 4.9), webs:[DL1()],
      things:[spd('caffeine', {pose:'confused', s:.6}), mauT(-.15, 2.1, [[0, 'think', 'chin', 'down'], [.7, 'suspicious', 'chin', 'down']], {s:.75}), {t:'icon', icon:'question', x:.95, z:-1.9, y:2.55, s:.5, at:.4}], sfx:[[0, 'riser', .6], [.4, 'pop', .8]]}),
    // 10 — "A web is perfect geometry." a perfect wheel seen head-on, her happy on the hub
    yard('g', 10, {skyRot:2.6, cam:[[0, [0, 1.5, 5.6], [0, 1.5, 0], 40], [2.0, [.05, 1.5, 4.7], [0, 1.5, 0], 40]], webs:[web('g', {size:.95, outline:true, glow:.6, rot:[0, .04, 0]})],
      things:[spd('caffeine', {pose:'happy', s:.5})], sfx:[[.1, 'ding', .7]]}),
    // 11 — "So a computer can score the damage." the lab computer: its screen fills with the web-damage bars; the test spider sits in a lit display above it (so she is on screen)
    lab(11, {cam:[[0, [-.2, 1.95, -3.2], [-5.14, 1.95, -3.2], 40], [2.02, [-1.0, 1.95, -3.2], [-5.14, 1.95, -3.2], 38]], screen:{title:'WEB DAMAGE', rows:[{label:'WEB 1', v:.3, col:'#46e06a'}, {label:'WEB 2', v:.62, col:'#ffb000'}, {label:'WEB 3', v:.85, col:'#ff3a2a'}], delay:.3},
      webs:[disp(-5.4, 3.08, -3.2, 'TEST', '#9dff2a', {size:.42, kind:'caffeine', brk:.5, rot:[0, Math.PI/2, 0]})],
      things:[spd('caffeine', {pose:'confused', s:.42})], sfx:[[0, 'beep', .6], [.5, 'beep', .6], [.9, 'beep', .6]]}),
    // 12 — "The more toxic the drug, the more broken the web." the web breaks while the toxicity meter fills; the spider gets confused
    yard('g', 12, {skyRot:4.4, cam:[[0, [0, 1.5, 5], [0, 1.5, 0], 38], [1.4, [.2, 1.55, 4.4], [0, 1.5, 0], 38], [2.78, [0, 1.5, 3.9], [0, 1.5, 0], 38]], webs:[web('g', {size:1.3, kind:'caffeine', brk:[.3, 2.5, 0, 1]})],
      ov:[{t:'meter', x:.5, y:.18, sc:.9, title:'TOXICITY', dur:2.5}], things:[spd('caffeine', {pose:'weave', s:.55, until:1.6}), spd('caffeine', {pose:'confused', s:.55, at0:1.6, aura:false})], sfx:[[0, 'riser', .6], [1.7, 'twang', .7]]}),
    // 13 — "Normally, she spins a perfect wheel." the perfect web high above, the big spider happy, Mauricio looking up in awe
    yard('g', 13, {skyRot:5.2, cam:camB(2.30), webs:[web('g', {pos:[0, 2.5, 0], size:.9, rot:[0, .08, 0]})],
      things:[spd('caffeine', {pose:'happy', s:.85}), mauT(0, 3.0, [[0, 'wow', 'relax', 'relax'], [1.0, 'starstruck', 'up', 'up']], {s:.7})], sfx:[[.1, 'ding', .7]]}),
    // 14 — "On marijuana, she quit halfway." half a web, a cyan spider yawns and wanders off; Mauricio shrugs
    yard('g', 14, {skyRot:.6, cam:camA(2.15, 5.3, 5.1), webs:[WA('g', {kind:'marijuana', brk:1, size:1.0, pos:[.32, 1.45, 0]})],
      things:[spd('marijuana', {pose:'tired', s:.58, on:[.1, .05], to:[.16, -.25], at:.2, toDur:1.6, heading:false}), {t:'zzz', x:.9, z:.4, y:2.1, s:.7, at0:.5}, MA([[0, 'neutral', 'down', 'down'], [.8, 'deadpan', 'shrug', 'shrug']])], sfx:[[.2, 'squeak', .6]]}),
    // 15 — "On speed, she left giant holes." an orange spider buzzes on a web full of holes, pills; Mauricio points
    yard('y', 15, {skyRot:2.0, cam:camA(2.40, 5.3, 5.0), webs:[WA('y', {kind:'speed', brk:1, size:1.0, sway:1})],
      fly:[MOTE('y', 15), PILLS(9, 10)],
      things:[spd('speed', {pose:'buzz', s:.65, jit:.6, on:[.05, -.05]}), MA([[0, 'wow', 'relax', 'point'], [1.0, 'shock', 'relax', 'point']])], sfx:[[.2, 'pop', .8], [.9, 'pop', .8], [1.5, 'pop', .8]]}),
    // 16 — "On a sedative, she fell asleep mid-web." a few threads, a violet spider asleep, zzz, Mauricio giggles
    yard('g', 16, {skyRot:3.0, cam:camA(2.54, 5.3, 5.1), webs:[WA('g', {kind:'sedative', brk:1, size:1.0, glow:.9})],
      things:[spd('sedative', {pose:'sleep', s:.7}), {t:'zzz', x:.55, z:.3, y:2.0, s:.8, at0:.3}, MA([[0, 'neutral', 'relax', 'relax'], [1.2, 'laugh', 'relax', 'relax']])], sfx:[[1.2, 'snore', .8]]}),
    // 17 — "Three broken webs." the wall: three ruined webs (marijuana, speed, sedative) with a neon spider each; the caffeine frame is still intact (the mystery)
    lab(17, {bloom:1.2, flash:[[0, .12, '#ffffff']], punch:[0], cam:[[0, [0, 2.4, 4.7], [0, 2.25, -7], 46], [1.49, [0, 2.5, 3.9], [0, 2.25, -7], 44]], webs:frames(1).map(f => f.kind === 'caffeine' ? {...f, brk:0} : f), things:wallSp(.75, {}, null, 'idle'),
      ov:[{t:'counter', x:.5, y:.12, sc:1.0, from:0, to:3, dur:.5, fmt:'plain', label:'BROKEN WEBS', lcol:'#ff4a3a'}], sfx:[[0, 'hit', 1], [0, 'riser', .7]]}),
    // 18 — Q1 "But was caffeine worse than speed?" the ranking with "?" + Mauricio thinking + the two rival spiders
    lab(18, {cam:[[0, [0, 1.8, 5.8], [0, 1.2, 0], 44], [2.0, [0, 1.8, 5.2], [0, 1.2, 0], 44]], webs:[disp(-.68, 2.1, -.4, 'SPEED', '#ff9a3c', {size:.48, kind:'speed', brk:1}), disp(.68, 2.1, -.4, 'CAFFEINE', '#9dff2a', {size:.48, kind:'caffeine', brk:1})],
      ov:[{t:'rank', x:.5, y:.14, sc:.62, rows:[{label:'SPEED', v:.55, col:'#ff9a3c'}, {label:'CAFFEINE', v:.14, col:'#8a93a8', tag:'?'}]}],
      things:[spd('speed', {web:0, pose:'buzz', s:.55}), spd('caffeine', {web:1, pose:'confused', s:.55}), mauT(0, 2.4, [[0, 'think', 'chin', 'down'], [1.2, 'suspicious', 'chin', 'down']], {s:.7})], sfx:[[0, 'riser', .7]]}),
    // 19 — "Yes." HARD CUT: red yard, the caffeine web in ruins, hit + flash; the giant word sits above the action
    yard('r', 19, {skyRot:3.9, vig:.8, flash:[[0, .12, '#ff3a2a']], shake:[0], punch:[0], cam:camA(.64, 5.3, 5.0, 1.7), webs:[WA('r', {kind:'caffeine', brk:1, size:1.0, sway:2})],
      things:[spd('caffeine', {pose:'buzz', s:.65, on:[.05, -.05], aura:'#ff5a3a'}), MA([[0, 'shock', 'pointHi', 'down']])], sfx:[[0, 'hit', 1], [0, 'boom', .8]]}),
    // 20 — "NASA's computer ranked it dead last:" the ranking fills up, the WORST stamp lands on "last" (33.04)
    yard('r', 20, {skyRot:4.6, vig:.8, cam:[[0, [.05, 1.5, 5.4], [0, 1.0, 0], 40], [2.39, [.12, 1.5, 4.9], [0, 1.0, 0], 40]], webs:[WA('r', {kind:'caffeine', brk:1, size:1.0, sway:2})],
      ov:[{t:'rank', x:.5, y:.1, sc:.62, rows:[{label:'SPEED', v:.55, col:'#ff9a3c'}, {label:'CAFFEINE', v:.95, col:'#ff3a2a', tag:'WORST'}]}, {t:'ovstamp', x:.72, y:.27, sc:.62, at:1.6, text:'WORST', col:'#ffffff'}],
      things:[spd('caffeine', {pose:'buzz', s:.65, on:[.05, -.05], aura:'#ff5a3a'}), MA([[0, 'shock', 'pointHi', 'down'], [1.6, 'scream', 'up', 'up']])], sfx:[[0, 'riser', .6], [1.6, 'stamp', 1]]}),
    // 21 — "just a few random threads." close on the CAFFEINE frame: its confused spider among the tangle (the other three frames only peek in at the edges)
    lab(21, {cam:[[0, [1.2, 1.3, .3], [1.2, 1.2, -7.3], 36], [1.6, [1.2, 1.3, -.8], [1.2, 1.2, -7.3], 34]], webs:frames(1), things:wallSp(.55, {}, 3), sfx:[[.1, 'twang', .6]]}),
    // 22 — Q2 "But was NASA the first?" Mauricio puzzled; the NASA sign behind; the spider display
    lab(22, {cam:camL(1.54, 5.2, 4.7), webs:[DL1()],
      ov:[{t:'counter', x:.5, y:.13, sc:.8, from:1995, to:1930, dur:1.0, until:1.1, fmt:'plain', label:'WAS NASA FIRST?', lcol:'#ffd23c'}, {t:'counter', x:.5, y:.13, sc:.8, at:1.1, text:'?', label:'WAS NASA FIRST?', lcol:'#ffd23c'}],
      things:[spd('caffeine', {pose:'confused', s:.6}), mauT(-.15, 2.1, [[0, 'think', 'hold', 'chin'], [.8, 'suspicious', 'hold', 'chin']], {s:.75})], sfx:[[0, 'riser', .6]]}),
    // 23 — "No." HARD CUT: the old sepia lab, flash, the giant word above
    lab(23, {era:'old', light:'sepia', clock:{hour:4, min:5}, flash:[[0, .12, '#fff2b0']], shake:[0], punch:[0], cam:[[0, [.4, 2.0, 1.6], [.2, 3.0, -7], 42], [.53, [.5, 2.0, 1.1], [.25, 3.0, -7], 41]],
      webs:[OF()], things:[spd('caffeine', {pose:'happy', s:.6})], sfx:[[0, 'hit', .9], [0, 'boom', .7]]}),
    // 24 — "In nineteen forty-eight," the 1948 lab, the year counter, the spider in its frame
    lab(24, {era:'old', light:'sepia', clock:{hour:4, min:5}, cam:[[0, [.4, 1.8, 3.4], [.2, 1.8, -6], 44], [1.25, [.9, 1.8, 2.4], [.4, 1.8, -6], 42]],
      webs:[OF()], things:[spd('caffeine', {pose:'weave', s:.6})], ov:[{t:'counter', x:.5, y:.15, sc:.75, from:1900, to:1948, dur:.9, fmt:'plain'}], sfx:[[0, 'tick', .8]]}),
    // 25 — "a zoologist wanted spiders to weave" the scientist, the wall clock at 4 AM (spiders weave at night), the spider on its web
    lab(25, {era:'old', light:'sepia', clock:{hour:4, min:5}, cam:[[0, [3.0, 1.7, 2.8], [3.3, 2.3, -7], 46], [1.84, [3.2, 1.7, 2.0], [3.4, 2.3, -7], 44]],
      webs:[OF({pos:[2.6, 2.5, -7.3], size:1.1})], ov:[{t:'counter', x:.5, y:.11, sc:.7, text:'4 AM', label:'SPIDERS WEAVE AT', lsize:64}],
      things:[spd('caffeine', {pose:'weave', s:.66}), calT(2.65, -3.6, [[0, 'think', 'down', 'hold']])], sfx:[[.2, 'tick', .6]]}),
    // 26 — "at a decent hour." CUTAWAY out of the 1948 lab: a bright morning in the normal garden, the clock at 9, the neon spider weaves happily (breaks the run of lab shots)
    sh(26, {set:'garden', light:'dawn', skyRot:.9, cam:camA(1.19, 5.3, 5.0), webs:[WA('g', {col:'#ffffff', glow:.3, glowCol:'rgba(255,255,255,.7)'})],
      fly:[{k:'mote', n:14, c:[0, 1.6, 0], spread:[3, 1.4, 3], v:[0, .1, 0], g:-.05, t0:[-3, 0], life:6, size:[.12, .24], alpha:.7, col:'#fff2b0', seed:26}],
      ov:[{t:'counter', x:.5, y:.11, sc:.7, text:'9 AM', label:'A DECENT HOUR', lsize:64}],
      things:[spd('caffeine', {pose:'happy', s:.65}), {t:'clock', x:.55, z:.6, y:2.05, s:.8, hour:9, min:0}, MA([[0, 'happy', 'relax', 'relax'], [.6, 'smug', 'hips', 'hips']])], sfx:[[0, 'ding', .7]]}),
    // 27 — "Peter Witt gave them stimulants." the scientist with a dropper, pills in the air, the spider buzzing
    lab(27, {era:'old', light:'sepia', clock:{hour:9, min:0}, cam:[[0, [.4, 1.8, 3.4], [.2, 1.8, -6], 44], [1.81, [.9, 1.8, 2.5], [.3, 1.8, -6], 42]],
      webs:[OF({kind:'speed', brk:[.6, 1.6, 0, .5]})], fly:[PILLS(11, 12)], things:[spd('speed', {pose:'buzz', s:.6, jit:.5}), calT(-.3, -3.4, [[0, 'smug', 'down', 'hold']], {hold:'dropper'})], sfx:[[.3, 'pop', .8], [.9, 'pop', .8]]}),
    // 28 — "The webs came out wrong." the web is ruined, the spider dizzy, WRONG stamp on the word
    lab(28, {era:'old', light:'sepia', clock:{hour:9, min:30}, shake:[.8], cam:[[0, [.9, 1.8, 2.8], [.3, 2.2, -6], 42], [1.4, [.6, 1.9, 2.2], [.3, 2.2, -6], 40]],
      webs:[OF({kind:'speed', brk:[0, .5, .3, 1]})],
      ov:[{t:'ovstamp', x:.5, y:.6, sc:.7, at:.8, text:'WRONG', col:'#ffffff'}], things:[spd('caffeine', {pose:'confused', eye:'dizzy', s:.6}), calT(-.3, -3.4, [[0, 'sad', 'down', 'down']])], sfx:[[.8, 'stamp', 1], [.8, 'hit', .7]]}),
    // 29 — Q3 "Did any drug help her?" the four vials + Mauricio thinking, the spider display above
    lab(29, {cam:[[0, [0, 1.5, 4.6], [0, 1.25, -1.5], 44], [1.33, [.05, 1.47, 4.3], [0, 1.25, -1.5], 43]], webs:[disp(.15, 2.3, -2.2, 'CAFFEINE', '#9dff2a', {size:.65, kind:'caffeine', brk:1})],
      things:[spd('caffeine', {pose:'confused', s:.75}), ...vials(-1.0, .45, .65, 0, 0, .45, .55), mauT(-.2, 1.6, [[0, 'think', 'chin', 'down'], [.7, 'wow', 'relax', 'relax']], {s:.65})], sfx:[[0, 'riser', .7]]}),
    // 30 — "Yes." HARD CUT, golden flash, the spider ecstatic, Mauricio cheers (the giant word sits above them)
    yard('y', 30, {skyRot:.2, flash:[[0, .12, '#fff2b0']], punch:[0], cam:camA(.63, 5.3, 5.1, 1.7), webs:[WA('y', {kind:'lsd', glow:.8, dew:.5, size:1.0})],
      fly:[MOTE('y', 30), {k:'spark', n:16, c:[.4, 1.6, 1], spread:[1.5, 1.2, .5], g:-.1, t0:[-.5, .3], life:1.8, size:[.1, .22], spin:1, seed:29}],
      things:[spd('lsd', {pose:'happy', s:.65}), mauT(-.22, 1.2, [[0, 'starstruck', 'cheer', 'cheer']], {s:.7})], sfx:[[0, 'hit', .9], [0, 'ding', .8]]}),
    // 31 — "Witt's tiny LSD doses" a dropper over the gold spider, a drop falls on "LSD"; Mauricio watches
    yard('y', 31, {skyRot:1.2, cam:camA(1.64, 5.3, 5.1), webs:[WA('y', {kind:'normal', brk:.5})],
      fly:[MOTE('y', 31), {k:'dew', n:5, c:[.45, 1.7, .9], spread:[.04, .06, .04], g:1.4, t0:[.5, 1.3], life:1.0, size:[.12, .18], col:'#ffe266', seed:11}],
      things:[spd('lsd', {pose:'weave', s:.65}), {t:'dropper', x:.45, z:.9, y:1.8, s:.5, col:'#ffd23c', drop:.55}, MA([[0, 'smug', 'hips', 'hips'], [.9, 'wow', 'relax', 'relax']])], sfx:[[.8, 'pop', .8]]}),
    // 32 — "made her web more regular." the web heals and glows, sparks, Mauricio amazed
    yard('y', 32, {skyRot:2.4, bloom:1.2, cam:camB(1.64, 5.9, 5.5), webs:[web('y', {pos:[0, 2.5, 0], size:.9, kind:'speed', brk:[0, 1.0, .8, 0], glow:[0, 1.2, 0, .9]})],
      fly:[MOTE('y', 32), {k:'spark', n:18, c:[0, 2.4, 1], spread:[1.5, 1.2, .5], g:-.1, t0:[0, 1.2], life:2.2, size:[.1, .22], spin:1, seed:6}],
      things:[spd('lsd', {pose:'happy', s:.85}), mauT(0, 3.0, [[0, 'wow', 'relax', 'relax'], [1.0, 'starstruck', 'up', 'up']], {s:.7})], sfx:[[0, 'riser', .7], [1.0, 'ding', .9]]}),
    // 33 — "The worst one is in your cup." WORST stamp, the spider buzzing over a big steaming coffee, Mauricio holds his cup
    yard('g', 33, {skyRot:3.6, cam:camA(1.68, 5.3, 5.1), webs:[WA('g')],
      fly:[MOTE('g', 33), {k:'bean', n:6, c:[.4, 2.6, 1.2], spread:[1.4, .8, .4], g:.6, t0:[-1, 1], life:3.5, size:[.14, .22], spin:3, seed:13}],
      ov:[{t:'ovstamp', x:.7, y:.2, sc:.6, at:.35, text:'WORST', col:'#ffffff'}],
      things:[spd('caffeine', {pose:'buzz', s:.7, amp:.5, jit:.3}), {t:'cup', x:.68, z:.9, y:.8, s:.55, steam:1}, MA([[0, 'neutral', 'hold', 'hold'], [.9, 'laugh', 'hold', 'hold']], {hold:'cup'})], sfx:[[.35, 'stamp', .9], [.9, 'buzz', .6]]}),
    // 34 — "How many coffees today?" Mauricio with a coffee, the coffee counter spins and ends on "?"
    lab(34, {cam:camL(1.19, 5.4, 4.8), webs:[DL1({kind:'normal', brk:0})],
      ov:[{t:'counter', x:.5, y:.13, sc:.8, steps:[[0, 0], [.25, 1], [.45, 2], [.65, 3]], until:.85, label:'COFFEES TODAY', lcol:'#ffd23c'}, {t:'counter', x:.5, y:.13, sc:.8, at:.85, text:'?', label:'COFFEES TODAY', lcol:'#ffd23c'}],
      things:[spd('caffeine', {pose:'happy', s:.6}), mauT(-.15, 2.1, [[0, 'neutral', 'hold', 'hold'], [.8, 'happy', 'hold', 'hold']], {hold:'cup', s:.75})], sfx:[[.25, 'tick', .7], [.45, 'tick', .7], [.65, 'tick', .7], [.85, 'ding', .7]]}),
    // 35 — LOOP: EXACTLY frame 0 (same camera, web, spider heading and flyers; ambClock:-DL → its last frame sees the same ambient time t = 0 as frame 0) under "Tell me the number."
    sh(35, {set:'garden', light:'toxic', cam:LOOPCAM, ambClock:-DL, webs:[{...W1, build:.56}], fly:FLYL, things:[spd('caffeine', {on:'tip', heading:false, rot:TILT0})]}),
  ],
});
