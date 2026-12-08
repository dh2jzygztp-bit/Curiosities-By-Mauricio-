// "What Happens If You Dump Your TURTLE in a Pond?" — v2 (retention rebuild). Ricks-Clips style: 3D world + 2D Mauricio.
// Brief: see GUION_ELEVENLABS.md · rules: ../investigacion/lecciones-aprendidas.md
//  - frame 0 = the girl's throw (turtle already in the air, camera follows it), ONE shot, no cuts in the first 3.8 s, never a black frame; splash on the word "pond"
//  - "Wrong." = hard cut to a DARK, red-tinted shot + hit + big red word + still half-second pause · REVEAL (giant turtle + plate/natives for scale, "HERS" photo, then 2.5 s of pond full of turtles)
//  - Mauricio in FIRST PERSON, on the same dock as shot 1 (cap + binoculars, seen from the water) · captions at the bottom (y 1520), white/black, key words RED · weirdest fact at the end
//  - last shot = EXACT frame 0 (girl, same camera, turtle in the air at her hand) → perfect loop
// TIMES: real ElevenLabs voice (voice.mp3 + voice_env.js). align.json = word times from tools/align.py; the captions list below comes from tools/caps.py.
//   voice.mp3 = takeA ×1.15 (ffmpeg atempo) + 0.25 s of silence inserted at 15.135 s (pause after "alone"). Cut points = word start − ~0.08 s.
// Preview: ../Mauricio-New-Plantels/player.html?v=../tortuga-estanque-v2/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../tortuga-estanque-v2/video.js --workers 4 --music ../tortuga-estanque-v2/audio/sneaky-snitch.mp3 --music-start 8 --music-vol 0.13
const A = {s1:0, s2:3.80, wrong:5.0, arrive:6.05, sil:8.85, revA:11.15, revB:13.6, coin:16.15, grow:18.3, cal:20.35, steal:22.1, eat:24.62, vanish:27.32,
           tv:29.4, shop:32.45, bags:33.57, globe:34.88, sign:37.24, twist:40.12, dig:42.15, buried:43.55, spring:44.85, rescue:46.17, tank:49.09, loop:52.1, end:53.2};
const KEYS = Object.keys(A);
const d = k => +(A[KEYS[KEYS.indexOf(k) + 1]] - A[k]).toFixed(3);
const MZ = 12.4;
const mau = (x, beats, o = {}) => ({t:'mau', x, z:o.z ?? MZ, s:1, beats, base:.14, cap:true, ...o});
const girl = (x, beats, o = {}) => ({t:'cast', who:'girl', x, z:o.z ?? MZ, s:1, beats, base:.14, ...o});
const nat = (a, o = {}) => ({t:'turtle', kind:'painted', x:-2.2 + a*Math.cos(.35), z:-3.2 + a*Math.sin(.35), base:.36, s:.4, flip:a > 0, ...o});
const big = (a, o = {}) => ({t:'turtle', kind:'slider', x:-2.2 + a*Math.cos(.35), z:-3.2 + a*Math.sin(.35), base:.36, s:1.0, ...o});
const hero = (x, z, o = {}) => ({t:'turtle', kind:'slider', x, z, s:.8, swim:true, y:.05, ...o});
const onDock = (x, z, o = {}) => ({t:'turtle', kind:'slider', x, z, base:.15, s:.5, ...o});
// pond full of turtles (reveal B): deterministic scatter in the water + along the log
const crowd = (() => { let sd = 7; const R = () => (sd = (sd*16807)%2147483647)/2147483647, out = [];
  for (let i = 0; i < 56; i++){ const x = -6.5 + R()*12, z = -6.0 + R()*10.4; if (Math.hypot(x + 1.2, z - 3.2) < 3.2 || Math.hypot(x + 2.2, z + 3.2) < 1.0) continue; out.push({t:'turtle', kind:'slider', x, z, s:1.0 + R()*.6, swim:true, y:.05, flip:R() < .5, mini:true, phase:R()*9, brow:.3}); }
  for (const a of [-1.9, -.9, .2, 1.3, 2.1]) out.push({t:'turtle', kind:'slider', x:-2.2 + a*Math.cos(.35), z:-3.2 + a*Math.sin(.35), base:.36, s:.55, flip:a > 0, mini:true, brow:.3});
  return out; })();
// big turtles in the foreground of the "pond full of turtles" shot (they sit off the camera's path so it never brushes past one)
const fore = [[1.3, 2.8, 1.5, 0], [-1.9, 3.0, 1.5, 1], [-3.6, 3.7, 1.8, 1], [-3.4, 5.6, 1.5, 0], [3.0, 5.0, 1.6, 1], [-3.8, 2.6, 1.7, 1], [2.6, 2.2, 1.8, 0], [.6, .2, 1.8, 1], [-2.4, -1.0, 1.7, 0]]
  .map(([x, z, s, f], i) => ({t:'turtle', kind:'slider', x, z, s, swim:true, y:.05, flip:!!f, phase:i*1.7, brow:.35, fit:false}));
VIDEO({
  title: 'What Happens If You Dump Your TURTLE in a Pond?',
  total: A.end,
  noFade: true,
  voice: 'voice.mp3', env: 'voice_env.js',
  captionStyle: {mode:'ricks', y:1520, size:88, red:['tiny', 'wrong', 'huge', 'dinner', 'plate', 'thirty', 'worst', 'twist', 'never']},
  captions: [
    [0.10, 0.86, 'She dropped her'],
    [0.86, 2.06, 'tiny turtle into'],
    [2.06, 2.49, 'a pond.'],
    [2.75, 3.63, 'Set it free.'],
    [3.89, 4.53, 'Happy ending,'],
    [4.53, 4.72, 'right?'],
    [5.03, 5.68, '!Wrong.'],
    [6.15, 6.80, 'Years later,'],
    [6.80, 7.69, 'I went back'],
    [7.69, 8.42, 'to that same'],
    [8.42, 8.66, 'pond.'],
    [8.95, 9.83, 'Something huge'],
    [9.83, 10.58, 'slid off a'],
    [10.58, 10.84, 'log.'],
    [11.22, 12.04, 'Same turtle.'],
    [12.25, 12.78, 'Now the size'],
    [12.78, 13.49, 'of a dinner'],
    [13.49, 13.67, 'plate.'],
    [13.98, 14.62, 'And it wasn\'t'],
    [14.62, 14.98, 'alone.'],
    [15.54, 15.96, 'How?'],
    [16.26, 16.82, 'In the pet'],
    [16.82, 17.03, 'shop,'],
    [17.03, 17.58, 'it\'s the size'],
    [17.58, 18.15, 'of a coin.'],
    [18.39, 19.04, 'But in a'],
    [19.04, 19.34, 'pond,'],
    [19.34, 20.20, 'it keeps growing.'],
    [20.44, 21.15, 'And it can'],
    [21.15, 22.02, 'live thirty years.'],
    [22.21, 22.86, 'It steals the'],
    [22.86, 23.60, 'sunny logs from'],
    [23.60, 24.52, 'the native turtles.'],
    [24.72, 25.45, 'It eats their'],
    [25.45, 25.66, 'food.'],
    [25.85, 26.76, 'It even eats'],
    [26.76, 27.22, 'frog eggs.'],
    [27.42, 27.82, 'Slowly,'],
    [27.82, 29.23, 'the locals disappear.'],
    [29.50, 30.37, 'And it spread.'],
    [30.58, 31.51, 'In the nineties,'],
    [31.51, 32.38, 'a cartoon turtle'],
    [32.38, 33.08, 'craze sold millions'],
    [33.08, 33.45, 'of them.'],
    [33.65, 34.47, 'Then people dumped'],
    [34.47, 34.71, 'them.'],
    [34.96, 35.51, 'Now they live'],
    [35.51, 36.58, 'on almost every'],
    [36.58, 37.04, 'continent.'],
    [37.32, 37.95, 'They\'re on the'],
    [37.95, 38.57, 'list of the'],
    [38.57, 39.00, 'world\'s worst'],
    [39.00, 39.90, 'invasive species.'],
    [40.16, 40.92, 'And the weirdest'],
    [40.92, 41.12, 'twist?'],
    [41.32, 41.92, 'When the pond'],
    [41.92, 42.25, 'freezes,'],
    [42.25, 43.25, 'it buries itself'],
    [43.25, 44.01, 'in the mud,'],
    [44.01, 45.00, 'barely breathing,'],
    [45.00, 45.68, 'and waits for'],
    [45.68, 45.87, 'spring.'],
    [46.25, 47.00, 'Can\'t keep yours?'],
    [47.20, 47.89, 'Call a rescue.'],
    [48.10, 48.89, 'Never a pond.'],
    [49.17, 49.80, 'So if she'],
    [49.80, 50.43, 'had asked me,'],
    [50.43, 51.05, 'I\'d have said:'],
    [51.05, 51.92, 'keep the tank.'],
    [52.18, 52.83, 'Now you know.'],
  ],
  shots: [
    // 1 — FRAME 0: the girl's throw, TIGHT. The turtle is already in the air and BIG (~38 % of the width) with the girl behind it; the camera TRACKS the turtle (backs away as it flies at the lens, rises and falls with it);
    //      on the word "pond" (2.28 s) the SPLASH + a ~18 % push-in toward the water; then it slowly pulls back (zoom out) until "Set it free". ONE continuous shot, 3.8 s, no cuts.
    {tpl:'pond', dur:d('s1'), cam:[[0, [-.5, 1.5, 8.0], [-.65, 1.6, 12.0], 46], [.57, [-.45, 1.7, 7.2], [-.7, 1.9, 11.2], 46], [1.14, [-.4, 1.65, 6.4], [-.55, 1.8, 10.4], 46], [1.71, [-.35, 1.4, 5.7], [-.45, 1.2, 9.6], 46], [2.2, [-.3, 1.0, 5.0], [-.42, .15, 8.85], 46],
                                [2.28, [-.3, .98, 5.0], [-.42, .15, 8.8], 46], [2.55, [-.27, .8, 5.7], [-.4, .15, 8.8], 38], [3.8, [-.1, 1.1, 4.2], [-.1, .7, 9.4], 46]],
     things:[girl(-.35, [[0, 'happy', 'down', 'throw'], [.65, 'happy', 'down', 'wave'], [2.4, 'happy', 'relax', 'wave']], {s:1.05, fit:false}),
             {t:'turtle', kind:'slider', x:-1.0, z:12.0, base:1.55, baseTo:-.12, s:.9, to:[-.4, 8.8], at:0, toDur:2.28, lin:true, arc:1.2, spin:4.2, until:2.28, brow:.1},
             hero(-.4, 8.8, {to:[.4, 8.5], at:2.28, toDur:1.35, s:.8, at0:2.28, flip:true})],
     splash:[[2.28, -.4, -.12, 8.8, 1.7], [2.30, -.55, -.12, 8.7, 1.4], [2.32, -.25, -.12, 8.9, 1.4], [2.34, -.4, -.12, 8.6, 1.1]], rip:[[2.28, -.4, 8.8, 1.8], [2.45, -.4, 8.8, 1.2]], shake:[2.28], sfx:[[0, 'whoosh', .8], [2.28, 'splash', 1]]},
    // 2 — "Set it free. Happy ending, right?" she waves on the dock, THE END sign, the turtle swims happily
    {tpl:'pond', dur:d('s2'), in:'cut', cam:[[0, [.05, 1.55, 17.0], [.05, 1.15, 10.2], 47], [1.5, [.05, 1.5, 16.2], [.05, 1.1, 10.0], 44]],
     things:[girl(.55, [[0, 'happy', 'relax', 'wave'], [.7, 'happy', 'up', 'wave']], {s:1, fit:false}), {t:'sign', text:'THE END', col:'#ff7fb2', x:-.6, z:11.8, base:.15, s:.55, at:.25, rot:-.05},
             hero(-.5, 7.0, {s:1.5, to:[.2, 7.3], toDur:1.5, flip:false}), {t:'sparkle', x:0, z:7.0, base:.1, s:1.4, noBlob:true, n:10}],
     sfx:[[.25, 'pop', .7], [.4, 'ding', .6]]},
    // 3 — "Wrong." HARD CUT: the happy dock goes DARK and red (heavy vignette), hit + boom, a big red "Wrong." (caption), then a STILL half-second pause (camera stops at .45 s)
    {tpl:'pond', dur:d('wrong'), in:'cut', cam:[[0, [.05, 1.5, 16.8], [.05, 1.1, 10.0], 44], [.45, [.05, 1.48, 16.2], [.05, 1.1, 10.0], 42], [1.05, [.05, 1.48, 16.2], [.05, 1.1, 10.0], 42]], tint:'rgba(2,3,8,.8)', grade:'rgba(190,24,24,.5)', vig:.92, punch:[0], shake:[0],
     things:[girl(.55, [[0, 'happy', 'relax', 'wave']], {s:1, fit:false}), {t:'sign', text:'THE END', col:'#ff7fb2', x:-.6, z:11.8, base:.15, s:.55, rot:-.05}],
     sfx:[[0, 'hit', 1], [0, 'boom', 1]]},
    // 4 — "Years later, I went back to that same pond." FIRST PERSON: Mauricio (cap + binoculars) stands on the SAME dock as shot 1, seen from the water so he faces the pond; binoculars up, then he lowers them and points; rings spread = something huge is coming
    {tpl:'pond', dur:d('arrive'), in:'cut', cam:[[0, [-.35, 1.4, 8.4], [-.05, 1.35, 11.9], 46], [2.8, [-.2, 1.35, 7.4], [-.05, 1.4, 11.9], 42]],
     things:[mau(.05, [[0, 'huh', 'scope', 'scope']], {until:1.6, binos:'eyes', fit:false}), mau(.05, [[0, 'wow', 'point', 'hips']], {at0:1.6, binos:'neck', fit:false})],
     rip:[[1.7, -.4, 9.0, 1.2], [2.2, -.2, 8.8, 1.5]], sfx:[[.1, 'whoosh', .4], [1.6, 'rumble', .6]]},
    // 5 — "Something huge slid off a log." low shot, a huge dark silhouette slides into the water (no face yet); all action done 1.5 s before the cut
    {tpl:'pond', dur:d('sil'), in:'cut', cam:[[0, [-1.2, .6, .8], [-2.2, .55, -3.2], 42], [2.9, [-1.6, .5, .2], [-2.2, .5, -3.2], 38]], grade:'rgba(40,60,120,.30)', vig:.5,
     things:[big(.3, {s:1.6, to:[-1.0, -1.6], baseTo:-.12, at:.4, toDur:1.0, arc:.12, flip:false, sil:'#04070a', silA:.96})],
     splash:[[1.35, -1.0, -.12, -1.6, 1.5]], rip:[[1.35, -1.0, -1.6, 1.2]], shake:[1.35], sfx:[[0, 'rumble', .55], [1.35, 'splash', .9]]},
    // 6 — REVEAL: "Same turtle. Now the size of a dinner plate." the giant turtle fills ~60 % of the width, a dinner plate right beside it (a bit smaller, in full view), HUGE, the photo of HER
    {tpl:'pond', dur:d('revA'), in:'cut', cam:[[0, [-2.07, .8, 3.6], [-2.07, .66, -3.1], 40], [2.45, [-2.07, .84, 3.45], [-2.07, .68, -3.1], 39]], punch:[0], shake:[0], bloom:1.4, grade:'rgba(255,160,60,.30)', flash:[[0, .1, '#ffffff']], big:[[0, 1.0, 'HUGE']], photo:{at:1.0, x:.74, y:.25, sc:.72, rot:-.12},
     things:[big(-.3, {s:1.5, brow:.9, mouth:.05, flip:true}), {t:'plate', x:-1.74, z:-2.82, base:.36, s:.6, at:1.9}],
     sfx:[[0, 'hit', 1], [0, 'boom', 1], [1.0, 'pop', .8], [1.0, 'ding', .6], [1.9, 'pop', .7]]},
    // 7 — "And it wasn't alone." (2.55 s) the camera RISES and opens up: a pond FULL of turtles with big ones in the foreground; deep hit when it lands (1.4 s, on the end of "alone"), then it stays STILL (the half-second pause + "How?")
    {tpl:'pond', dur:d('revB'), in:'cut', cam:[[0, [-.8, 1.0, 4.4], [-2.0, .5, -3.0], 44], [1.4, [.3, 4.6, 7.2], [-.2, -.2, -1.0], 46], [2.55, [.3, 4.6, 7.2], [-.2, -.2, -1.0], 46]], bloom:1.2, punch:[1.4], shake:[1.4],
     things:[big(0, {s:1.5, brow:.9, flip:true}), ...fore, ...crowd],
     sfx:[[0, 'hit', .7], [.05, 'riser', .6], [.5, 'pop', .5], [.8, 'pop', .5], [1.1, 'pop', .5], [1.4, 'boom', 1], [1.4, 'hit', 1]]},
    // 8a — "How? In the pet shop, it's the size of a coin." coin + baby turtle, both whole
    {tpl:'pond', dur:d('coin'), in:'cut', cam:[[0, [0, .65, 15.9], [-.02, .22, 12.9], 42], [2.15, [0, .55, 15.4], [-.02, .22, 12.9], 41]],
     things:[{t:'coin', x:-.18, z:12.9, base:.15, s:.5}, {t:'turtle', kind:'baby', x:.14, z:12.9, base:.15, s:.32}], sfx:[[.1, 'ding', .8]]},
    // 8b — "But in a pond, it keeps growing." coin → red arrow → the grown turtle next to a dinner plate
    {tpl:'pond', dur:d('grow'), in:'cut', cam:[[0, [0, .95, 17.4], [0, .32, 12.6], 44], [2.05, [0, .92, 17.4], [0, .33, 12.6], 44]],
     things:[{t:'coin', x:-.42, z:12.9, base:.15, s:.6}, {t:'turtle', kind:'baby', x:-.24, z:12.8, base:.15, s:.3}, {t:'arrow', x:.06, z:12.8, base:.28, s:.5, at:.4, dur:.6, noBlob:true},
             {t:'plate', x:.5, z:12.95, base:.15, s:.55}, {t:'turtle', kind:'slider', x:.5, z:12.85, base:.17, s:.3, sTo:.55, sAt:.9, sDur:1.0, brow:.3}],
     sfx:[[.4, 'whoosh', .6], [.9, 'riser', .4], [1.9, 'ding', .7]]},
    // 9 — "And it can live thirty years." calendar flips to 30
    {tpl:'pond', dur:d('cal'), in:'cut', cam:[[0, [.04, 1.0, 17.3], [.04, .72, 12.9], 44], [1.75, [.04, 1.0, 16.7], [.04, .72, 12.9], 42]],
     things:[{t:'calendar', x:-.1, z:12.7, base:.3, s:.62, num:1, numTo:30, numDur:1.25}, onDock(.36, 12.8, {s:.5, brow:.3})],
     sfx:[[.1, 'tick', .6], [.3, 'tick', .6], [.5, 'tick', .6], [.7, 'tick', .6], [.9, 'tick', .6], [1.1, 'tick', .6], [1.3, 'ding', .8]]},
    // 10 — "It steals the sunny logs from the native turtles." it climbs the log, the natives splash off (action done 1.1 s before the cut)
    {tpl:'pond', dur:d('steal'), in:'cut', cam:[[0, [-1.2, 1.0, .5], [-2.2, .55, -3.2], 40], [2.6, [-2.5, .8, -.2], [-2.2, .55, -3.2], 38]], shake:[.75],
     things:[nat(-1.3, {to:[-5.0, -2.0], baseTo:-.12, at:.75, toDur:.55, arc:1.3, spin:5, lin:true}), nat(1.4, {to:[1.0, -1.2], baseTo:-.12, at:.8, toDur:.55, arc:1.3, spin:-5, lin:true}),
             {t:'turtle', kind:'slider', x:-1.0, z:-2.1, base:-.1, baseTo:.36, s:.9, to:[-2.2, -3.2], at:.15, toDur:.7, arc:.45, brow:.9, mouth:.1}],
     splash:[[1.25, -5.0, -.12, -2.0, .9], [1.3, 1.0, -.12, -1.2, .9]], rip:[[1.25, -5.0, -2.0, .8], [1.3, 1.0, -1.2, .8]], sfx:[[.15, 'whoosh', .5], [.75, 'pop', .6], [1.25, 'splash', .8], [1.3, 'splash', .8]]},
    // 11 — "It eats their food. It even eats frog eggs." one shot: lettuce on a pad, then a jelly of frog eggs; chomp, chomp
    {tpl:'pond', dur:d('eat'), in:'cut', cam:[[0, [-1.6, .65, 8.4], [-1.6, .2, 4.6], 42], [1.3, [-.8, .7, 8.6], [-.4, .2, 4.6], 42], [2.8, [1.4, .65, 8.2], [1.8, .2, 4.6], 42]],
     things:[{t:'pad', x:-1.6, z:4.6, swim:true, s:.9}, {t:'food', x:-1.6, z:4.5, base:-.07, s:.5, n:4, eatAt:.5, eatDur:.5, noBlob:true}, {t:'jelly', x:1.9, z:4.6, y:.02, swim:true, s:.8, eatAt:1.8, eatDur:.4},
             hero(-3.0, 5.4, {to:[-1.9, 5.1], at:0, toDur:.5, s:.8, chomp:9, brow:.9, until:.5}), hero(-1.9, 5.1, {to:[1.2, 5.4], at:.9, toDur:.8, s:.8, chomp:9, brow:.9, at0:.5})],
     sfx:[[.1, 'whoosh', .4], [.55, 'chomp', 1], [.75, 'chomp', .9], [1.0, 'whoosh', .4], [1.85, 'chomp', 1], [2.05, 'chomp', .9]]},
    // 12 — "Slowly, the locals disappear." the natives vanish from the log one by one; the invader stays; the camera pulls back
    {tpl:'pond', dur:d('vanish'), in:'cut', cam:[[0, [-1.1, 1.5, 3.2], [-2.1, .45, -3.2], 40], [1.9, [-.4, 2.1, 5.2], [-2.0, .4, -3.0], 40]], grade:'rgba(120,120,160,.28)',
     things:[nat(-1.7, {s:.45, sTo:0, sAt:.05, sDur:.25}), nat(-.7, {s:.45, sTo:0, sAt:.3, sDur:.25}), nat(.4, {s:.45, sTo:0, sAt:.55, sDur:.25}), big(1.5, {s:.85, brow:.8, flip:true})],
     sfx:[[.1, 'pop', .7], [.35, 'pop', .7], [.6, 'pop', .7]]},
    // 13 — "And it spread. In the nineties, a cartoon turtle craze…" TV: TURBO! (whoosh on every cut)
    {tpl:'pond', dur:d('tv'), in:'cut', scene:'room', room:'tv', cam:[[0, [0, 1.35, 5.2], [0, .8, -3], 46], [2.7, [.05, 1.25, 4.2], [0, .85, -3], 43]],
     things:[{t:'cast', who:'kid', x:-1.0, z:-1.7, s:1, fit:false, beats:[[0, 'wow', 'up', 'up']]}, {t:'cast', who:'kid2', x:1.0, z:-1.7, s:1, fit:false, beats:[[0, 'blown', 'up', 'up']]}, {t:'turtle', kind:'slider', x:0, z:-.9, base:0, s:.8}],
     sfx:[[0, 'whoosh', .8], [.9, 'ding', .6]]},
    // 14 — "…sold millions of them." PET SHOP
    {tpl:'pond', dur:d('shop'), in:'cut', scene:'room', room:'shop', cam:[[0, [0, 1.3, 4.5], [0, 1.05, -1.2], 44], [1.12, [.08, 1.27, 4.1], [0, 1.05, -1.2], 43]],
     things:[{t:'cast', who:'kid', x:-.6, z:-1.2, s:1, fit:false, beats:[[0, 'happy', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:-.25, z:-.7, y:.95, base:0, s:.7},
             {t:'cast', who:'kid2', x:.7, z:-1.2, s:1, fit:false, beats:[[0, 'wow', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:.35, z:-.7, y:.95, base:0, s:.7, flip:true}],
     sfx:[[0, 'whoosh', .8], [.3, 'pop', .5], [.55, 'pop', .5], [.8, 'pop', .5]]},
    // 15 — "Then people dumped them." bags of turtles, kids tip them into the pond (all splashes done .95 s before the cut)
    {tpl:'pond', dur:d('bags'), in:'cut', cam:[[0, [0, 1.6, 17.6], [0, .7, 9.6], 46], [1.4, [0, 1.45, 16.4], [0, .6, 9.4], 43]],
     things:[{t:'bags', x:-.45, z:12.2, base:.15, s:.42, n:3, at:0, gap:0, noBlob:true},
             {t:'cast', who:'kid', x:.55, z:12.4, s:1, base:.14, fit:false, beats:[[0, 'ohno', 'throw', 'down']]},
             {t:'turtle', kind:'baby', x:.2, z:12.0, base:1.1, baseTo:-.12, s:.4, to:[-.5, 7.4], at:0, toDur:.35, lin:true, arc:.7, spin:3, until:.35},
             {t:'turtle', kind:'baby', x:.3, z:12.0, base:1.2, baseTo:-.12, s:.4, to:[.7, 7.0], at:0, toDur:.45, lin:true, arc:.8, spin:-3, until:.45},
             hero(-.5, 7.4, {to:[-1.1, 6.6], at:.35, toDur:.9, s:.55, at0:.35}), hero(.7, 7.0, {to:[1.2, 6.2], at:.45, toDur:.9, s:.55, at0:.45, flip:false})],
     splash:[[.35, -.5, -.12, 7.4, .9], [.45, .7, -.12, 7.0, .9]], rip:[[.35, -.5, 7.4, .8], [.45, .7, 7.0, .8]], sfx:[[0, 'whoosh', .8], [.35, 'splash', .8], [.45, 'splash', .8]]},
    // 16 — "Now they live on almost every continent." the globe lights up
    {tpl:'pond', dur:d('globe'), in:'cut', scene:'globe', cam:[[0, [-7.8, 1.6, 6.2], [0, 0, 0], 40], [1.1, [0, 1.3, 10.2], [0, 0, 0], 40], [2.2, [7.6, 1.0, 6.6], [0, 0, 0], 40]], globe:{r0:1.2, spin:.55, d0:.15, dStep:.1}, things:[],
     sfx:[[0, 'whoosh', .8], [.2, 'pop', .5], [.5, 'pop', .5], [.8, 'pop', .5], [1.1, 'pop', .5], [1.4, 'pop', .5], [1.7, 'pop', .5]]},
    // 17 — "They're on the list of the world's worst invasive species." the sign and the culprit
    {tpl:'pond', dur:d('sign'), in:'cut', cam:[[0, [0, 1.0, 16.6], [0, .8, 12.7], 46], [3.1, [0, 1.0, 15.9], [0, .8, 12.7], 44]], vig:.34,
     things:[{t:'sign', text:'TOP 100\nWORST INVASIVE', col:'#b3121b', hl:1, x:-.05, z:12.1, base:.15, s:.6, at:.5, bw:960, bh:380}, onDock(.26, 12.9, {s:.5, flip:true, brow:1, mouth:.1})],
     sfx:[[.5, 'stamp', 1], [.5, 'hit', .7]]},
    // 18 — "And the weirdest twist?" winter: the frozen pond, Mauricio asks
    {tpl:'pond', dur:d('twist'), in:'fade', winter:true, snow:1, cam:[[0, [.1, 1.5, 17.8], [0, 1.1, 10.8], 44], [1.8, [.1, 1.4, 16.8], [.05, 1.0, 10.8], 41]],
     things:[mau(.05, [[0, 'huh', 'chin', 'hips']], {z:12.4, tiltBody:.03, fit:false})], sfx:[[0, 'wind', .6]]},
    // 19 — winter: it digs into the mud at the shore
    {tpl:'pond', dur:d('dig'), in:'fade', winter:true, snow:1, cam:[[0, [4.4, 1.3, 14.8], [3.55, .55, 11.2], 42], [1.2, [3.9, .75, 13.8], [3.55, .5, 11.2], 38]],
     things:[{t:'turtle', kind:'slider', x:3.5, z:11.2, s:1.0, base:0, baseTo:-.2, flip:true, brow:.5}], sfx:[[0, 'wind', .6], [.1, 'whoosh', .5]]},
    // 20 — "buries itself in the mud, barely breathing" under the snow: Zzz
    {tpl:'pond', dur:d('buried'), in:'cut', winter:true, snow:1, cam:[[0, [3.5, .6, 14.0], [3.5, .62, 11.2], 36], [1.5, [3.5, .55, 13.4], [3.5, .62, 11.2], 34]],
     things:[{t:'turtle', kind:'slider', x:3.5, z:11.2, s:1.0, flip:false, clipY:470, brow:.8, lookx:10}, {t:'zzz', x:3.3, z:11.0, base:.62, s:.9, noBlob:true}], sfx:[[0, 'wind', .5]]},
    // 21 — "…and waits for spring." the snow is gone, the head peeks out of the mud
    {tpl:'pond', dur:d('spring'), in:'fade', cam:[[0, [3.5, .7, 14.0], [3.5, .62, 11.2], 36], [2.1, [3.5, .6, 13.2], [3.5, .62, 11.2], 32]], bloom:1.5,
     things:[{t:'turtle', kind:'slider', x:3.5, z:11.2, s:1.0, flip:false, clipY:430, clipTo:505, clipAt:.15, clipDur:.9, brow:.1, lookx:12, neck:1.15}, {t:'sparkle', x:3.4, z:11.0, base:.5, s:1.0, noBlob:true, n:8, seed:9}], sfx:[[.3, 'pop', .6], [.4, 'ding', .6]]},
    // 22 — "Can't keep yours? Call a rescue. Never a pond." Mauricio carries the turtle to the rescue centre
    {tpl:'pond', dur:d('rescue'), in:'cut', cam:[[0, [.1, 1.0, 17.4], [0, 1.0, 12.4], 46], [2.8, [.1, 1.0, 16.4], [0, 1.0, 12.4], 43]],
     things:[mau(-.4, [[0, 'happy', 'carry', 'carry'], [1.2, 'determined', 'carry', 'carry']], {z:12.4, hold:'box', binos:'neck', fit:false}), {t:'sign', text:'TURTLE\nRESCUE', col:'#1f9d55', x:.72, z:12.0, base:.15, s:.5, at:.2, size:100, bw:800, bh:330}],
     sfx:[[.2, 'pop', .7], [1.6, 'ding', .6]]},
    // 23 — "So if she had asked me, I'd have said: keep the tank." the girl and the fish tank
    {tpl:'pond', dur:d('tank'), in:'cut', cam:[[0, [.1, 1.0, 17.8], [0, .95, 12.4], 46], [3.0, [.05, 1.0, 16.6], [0, .95, 12.4], 42]],
     things:[girl(-.35, [[0, 'happy', 'relax', 'hold'], [1.2, 'happy', 'up', 'hold']], {s:1, fit:false}), {t:'tank', x:.55, z:12.5, base:.15, s:.68, at:.2}],
     sfx:[[.2, 'pop', .7], [1.0, 'ding', .6]]},
    // 24 — "Now you know." LOOP: EXACTLY the first frame of the video (same camera, same pose, the turtle hovering at her hand where frame 0 has it) → the Short loops seamlessly
    {tpl:'pond', dur:d('loop'), in:'cut', cam:[[0, [-.5, 1.5, 8.0], [-.65, 1.6, 12.0], 46], [1.1, [-.5, 1.5, 8.0], [-.65, 1.6, 12.0], 46]],
     things:[girl(-.35, [[0, 'happy', 'down', 'throw']], {s:1.05, fit:false}),
             {t:'turtle', kind:'slider', x:-1.0, z:12.0, base:1.55, baseTo:-.12, s:.9, to:[-.4, 8.8], at:99, toDur:2.28, lin:true, arc:1.2, spin:4.2, until:2.28, brow:.1}],
     sfx:[[.05, 'whoosh', .5]]},
  ],
});
