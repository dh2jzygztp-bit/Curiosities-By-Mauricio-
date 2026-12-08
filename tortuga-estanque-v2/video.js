// "What Happens If You Dump Your TURTLE in a Pond?" — v2 (retention rebuild). Ricks-Clips style: 3D world + 2D Mauricio.
// Brief: see ../tortuga-estanque-v2/GUION_ELEVENLABS.md · rules: ../investigacion/lecciones-aprendidas.md
//  - frame 0 = the girl's throw (turtle already in the air, camera follows it), ONE shot, no cuts in the first 3 s, never a black frame
//  - "Wrong." = hard cut to a dark screen + hit + half-second pause · REVEAL (giant turtle, "HERS" photo, pond full of turtles) at ~12-15 s
//  - Mauricio in FIRST PERSON (cap + binoculars) · captions at the bottom (y 1520), white/black, key words RED · weirdest fact at the end
//  - last shot = frame 0 (girl with her arm back, turtle in hand) → loops · 50-55 s
// All the times below come from the anchor table A (seconds). When the real ElevenLabs voice arrives, run tools/voice.py, edit A and the
// caption list to the real phrase times, uncomment voice/env and render. Shot-internal timings are relative to the shot start.
// Preview: ../Mauricio-New-Plantels/player.html?v=../tortuga-estanque-v2/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../tortuga-estanque-v2/video.js --workers 4 --music ../tortuga-estanque-v2/audio/sneaky-snitch.mp3 --music-vol 0.16
const A = {s1:0, s2:3.2, wrong:4.7, arrive:6.0, sil:8.6, revA:11.5, revB:14.0, coin:15.7, grow:18.4, cal:20.6, steal:22.6, eat:25.2, vanish:28.0,
           tv:29.9, shop:32.6, bags:34.3, globe:35.7, sign:37.9, twist:41.0, dig:42.8, buried:44.0, spring:45.5, rescue:47.6, tank:50.4, loop:53.4, end:54.6};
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
  for (let i = 0; i < 40; i++){ const x = -6.5 + R()*12, z = -6.0 + R()*10.4; if (Math.hypot(x + 1.4, z - 1.2) < 2.0 || Math.hypot(x + 2.2, z + 3.2) < 1.0) continue; out.push({t:'turtle', kind:'slider', x, z, s:1.0 + R()*.6, swim:true, y:.05, flip:R() < .5, mini:true, phase:R()*9, brow:.3}); }
  for (const a of [-1.9, -.9, .2, 1.3, 2.1]) out.push({t:'turtle', kind:'slider', x:-2.2 + a*Math.cos(.35), z:-3.2 + a*Math.sin(.35), base:.36, s:.55, flip:a > 0, mini:true, brow:.3});
  return out; })();
VIDEO({
  title: 'What Happens If You Dump Your TURTLE in a Pond?',
  total: A.end,
  noFade: true,
  // voice: 'voice.mp3', env: 'voice_env.js',      // ← uncomment when the ElevenLabs mp3 is in this folder
  captionStyle: {mode:'ricks', y:1520, size:88, red:['tiny', 'wrong', 'huge', 'dinner', 'plate', 'thirty', 'worst', 'twist', 'never']},
  captions: [
    [0.10, 2.10, 'She dropped her tiny turtle into a pond.'],
    [2.30, 3.05, 'Set it free.'],
    [3.25, 4.50, 'Happy ending, right?'],
    [4.75, 5.35, 'Wrong.'],
    [6.05, 8.45, 'Years later, I went back to that same pond.'],
    [8.65, 10.55, 'Something huge slid off a log.'],
    [11.55, 12.30, 'Same turtle.'],
    [12.40, 14.00, 'Now the size of a dinner plate.'],
    [14.10, 15.55, "And it wasn't alone."],
    [15.75, 16.15, 'How?'],
    [16.25, 18.35, "In the pet shop, it's the size of a coin."],
    [18.45, 20.55, 'But in a pond, it keeps growing.'],
    [20.65, 22.50, 'And it can live thirty years.'],
    [22.65, 25.10, 'It steals the sunny logs from the native turtles.'],
    [25.25, 26.25, 'It eats their food.'],
    [26.35, 27.90, 'It even eats frog eggs.'],
    [28.05, 29.80, 'Slowly, the locals disappear.'],
    [29.95, 30.80, 'And it spread.'],
    [30.90, 34.10, 'In the nineties, a cartoon turtle craze sold millions of them.'],
    [34.35, 35.55, 'Then people dumped them.'],
    [35.75, 37.80, 'Now they live on almost every continent.'],
    [37.95, 40.90, "They're on the list of the world's worst invasive species."],
    [41.05, 42.40, 'And the weirdest twist?'],
    [42.85, 47.50, 'When the pond freezes, it buries itself in the mud, barely breathing, and waits for spring.'],
    [47.65, 48.50, "Can't keep yours?"],
    [48.55, 49.30, 'Call a rescue.'],
    [49.35, 50.30, 'Never a pond.'],
    [50.45, 53.30, "So if she had asked me, I'd have said: keep the tank."],
    [53.45, 54.50, 'Now you know.'],
  ],
  shots: [
    // 1 — FRAME 0: the girl's throw. The camera floats over the pond looking back at the dock: the turtle is ALREADY in the air, flying at the lens; splash on "pond"; ONE shot, 3.2 s, ≥1.35 s of calm after the splash
    {tpl:'pond', dur:d('s1'), cam:[[0, [-.25, 1.5, 6.2], [-.4, 1.5, 11.8], 46], [.9, [-.2, 1.55, 6.0], [-.45, 1.1, 10.6], 46], [1.85, [-.15, 1.2, 5.3], [-.4, .35, 8.8], 44], [3.2, [-.1, 1.0, 4.8], [-.05, .4, 8.8], 42]],
     things:[girl(-.35, [[0, 'happy', 'down', 'throw'], [.55, 'happy', 'down', 'wave'], [2.0, 'happy', 'relax', 'wave']], {s:1.05, fit:false}),
             {t:'turtle', kind:'slider', x:-1.0, z:12.0, base:1.55, baseTo:-.12, s:.9, to:[-.4, 8.8], at:0, toDur:1.85, lin:true, arc:1.2, spin:4.2, until:1.85, brow:.1},
             hero(-.4, 8.8, {to:[.4, 8.5], at:1.85, toDur:1.35, s:.8, at0:1.85, flip:true})],
     splash:[[1.85, -.4, -.12, 8.8, 2.2]], rip:[[1.85, -.4, 8.8, 1.4]], shake:[1.85], sfx:[[0, 'whoosh', .8], [1.85, 'splash', 1]]},
    // 2 — "Set it free. Happy ending, right?" she waves on the dock, THE END sign, the turtle swims happily
    {tpl:'pond', dur:d('s2'), in:'cut', cam:[[0, [.05, 1.55, 17.0], [.05, 1.15, 10.2], 47], [1.5, [.05, 1.5, 16.2], [.05, 1.1, 10.0], 44]],
     things:[girl(.55, [[0, 'happy', 'relax', 'wave'], [.7, 'happy', 'up', 'wave']], {s:1, fit:false}), {t:'sign', text:'THE END', col:'#ff7fb2', x:-.6, z:11.8, base:.15, s:.55, at:.25, rot:-.05},
             hero(-.5, 7.0, {s:1.5, to:[.2, 7.3], toDur:1.5, flip:false}), {t:'sparkle', x:0, z:7.0, base:.1, s:1.4, noBlob:true, n:10}],
     sfx:[[.25, 'pop', .7], [.4, 'ding', .6]]},
    // 3 — "Wrong." HARD CUT to a dark screen: hit, white flash, half-second pause
    {tpl:'pond', dur:d('wrong'), in:'cut', cam:[[0, [.3, 1.5, 15], [0, 1.1, 9.8], 42], [1.3, [.3, 1.5, 14.2], [0, 1.1, 9.8], 38]], tint:'rgba(3,4,8,.955)', punch:[0], shake:[0], flash:[[0, .14, '#ffffff']], things:[],
     sfx:[[0, 'hit', 1], [0, 'boom', .9]]},
    // 4 — "Years later, I went back to that same pond." first person: Mauricio (cap + binoculars) walks onto the same dock
    {tpl:'pond', dur:d('arrive'), in:'cut', cam:[[0, [.3, 1.45, 17.8], [0, 1.1, 10.8], 44], [2.6, [.1, 1.35, 15.8], [0, 1.15, 11.2], 40]],
     things:[mau(-2.0, [[0, 'neutral', 'relax', 'relax']], {to:[.1, MZ], at:0, toDur:1.6, lin:true, walk:9, until:1.6, binos:'neck', fit:false}),
             mau(.1, [[0, 'huh', 'scope', 'scope']], {at0:1.6, binos:'eyes', fit:false}),
             nat(-1.4, {s:.32}), nat(.2, {s:.34}), nat(1.5, {s:.3})],
     sfx:[[.1, 'whoosh', .4]]},
    // 5 — "Something huge slid off a log." low shot, a huge dark silhouette slides into the water (no face yet); all action done 1.5 s before the cut
    {tpl:'pond', dur:d('sil'), in:'cut', cam:[[0, [-1.2, .6, .8], [-2.2, .55, -3.2], 42], [2.9, [-1.6, .5, .2], [-2.2, .5, -3.2], 38]], grade:'rgba(40,60,120,.30)', vig:.5,
     things:[big(.3, {s:1.6, to:[-1.0, -1.6], baseTo:-.12, at:.4, toDur:1.0, arc:.12, flip:false, sil:'#04070a', silA:.96})],
     splash:[[1.35, -1.0, -.12, -1.6, 1.5]], rip:[[1.35, -1.0, -1.6, 1.2]], shake:[1.35], sfx:[[0, 'rumble', .55], [1.35, 'splash', .9]]},
    // 6 — REVEAL: "Same turtle. Now the size of a dinner plate." the giant turtle in full colour, HUGE, the photo of HER
    {tpl:'pond', dur:d('revA'), in:'cut', cam:[[0, [-.9, .75, 1.7], [-2.2, .75, -3.2], 40], [2.5, [-1.2, .85, .4], [-2.2, .8, -3.2], 36]], punch:[0], shake:[0], bloom:1.4, grade:'rgba(255,160,60,.30)', flash:[[0, .1, '#ffffff']], big:[[0, 1.0, 'HUGE']], photo:{at:1.0, x:.74, y:.25, sc:.72, rot:-.12},
     things:[big(.5, {s:1.5, brow:.9, mouth:.05, flip:true}), nat(-1.5, {s:.34})],
     sfx:[[0, 'hit', 1], [0, 'boom', 1], [1.0, 'pop', .8], [1.0, 'ding', .6]]},
    // 7 — "And it wasn't alone." the camera RISES and opens: the pond is full of turtles (zoom + hit)
    {tpl:'pond', dur:d('revB'), in:'cut', cam:[[0, [-.8, 1.0, 4.4], [-2.0, .5, -3.0], 44], [1.7, [.6, 3.6, 10.4], [0, .1, -2.6], 44]], punch:[0], shake:[0], bloom:1.2,
     things:[big(0, {s:1.5, brow:.9, flip:true}), ...crowd],
     sfx:[[0, 'hit', 1], [.05, 'riser', .4], [.5, 'pop', .5], [.7, 'pop', .5], [.9, 'pop', .5]]},
    // 8a — "How? In the pet shop, it's the size of a coin." coin + baby turtle, both whole
    {tpl:'pond', dur:d('coin'), in:'cut', cam:[[0, [.05, .6, 15.2], [0, .22, 12.9], 40], [2.7, [0, .5, 14.6], [0, .22, 12.9], 38]],
     things:[{t:'coin', x:-.02, z:12.9, base:.15, s:.5}, {t:'turtle', kind:'baby', x:.3, z:12.9, base:.15, s:.32}], sfx:[[.1, 'ding', .8]]},
    // 8b — "But in a pond, it keeps growing." coin → red arrow → the grown turtle next to a dinner plate
    {tpl:'pond', dur:d('grow'), in:'cut', cam:[[0, [0, .9, 16.2], [0, .32, 12.6], 42], [2.15, [0, .85, 15.8], [0, .34, 12.6], 40]],
     things:[{t:'coin', x:-.5, z:12.9, base:.15, s:.6}, {t:'turtle', kind:'baby', x:-.3, z:12.8, base:.15, s:.3}, {t:'arrow', x:.08, z:12.8, base:.28, s:.5, at:.4, dur:.6, noBlob:true},
             {t:'plate', x:.62, z:12.95, base:.15, s:.55}, {t:'turtle', kind:'slider', x:.62, z:12.85, base:.17, s:.3, sTo:.55, sAt:.9, sDur:1.0, brow:.3}],
     sfx:[[.4, 'whoosh', .6], [.9, 'riser', .4], [1.9, 'ding', .7]]},
    // 9 — "And it can live thirty years." calendar flips to 30
    {tpl:'pond', dur:d('cal'), in:'cut', cam:[[0, [0, 1.0, 16.8], [0, .72, 12.9], 44], [2.0, [.02, 1.0, 15.8], [.02, .72, 12.9], 40]],
     things:[{t:'calendar', x:-.2, z:12.7, base:.3, s:.62, num:1, numTo:30, numDur:1.6}, onDock(.42, 12.8, {s:.5, brow:.3})],
     sfx:[[.1, 'tick', .6], [.3, 'tick', .6], [.5, 'tick', .6], [.7, 'tick', .6], [.9, 'tick', .6], [1.1, 'tick', .6], [1.3, 'tick', .6], [1.6, 'ding', .8]]},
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
    {tpl:'pond', dur:d('shop'), in:'cut', scene:'room', room:'shop', cam:[[0, [0, 1.3, 3.9], [0, 1.05, -1.2], 44], [1.7, [.15, 1.25, 3.2], [0, 1.05, -1.2], 42]],
     things:[{t:'cast', who:'kid', x:-.6, z:-1.2, s:1, fit:false, beats:[[0, 'happy', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:-.25, z:-.7, y:.95, base:0, s:.7},
             {t:'cast', who:'kid2', x:.7, z:-1.2, s:1, fit:false, beats:[[0, 'wow', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:.35, z:-.7, y:.95, base:0, s:.7, flip:true}],
     sfx:[[0, 'whoosh', .8], [.5, 'pop', .5], [.8, 'pop', .5], [1.1, 'pop', .5]]},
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
    {tpl:'pond', dur:d('sign'), in:'cut', cam:[[0, [0, 1.0, 16.4], [0, .8, 12.7], 46], [3.1, [0, 1.0, 15.4], [0, .8, 12.7], 42]], vig:.34,
     things:[{t:'sign', text:'TOP 100\nWORST INVASIVE', col:'#b3121b', hl:1, x:-.1, z:12.1, base:.15, s:.82, at:.5, bw:960, bh:380}, onDock(.42, 12.6, {s:.5, flip:true, brow:1, mouth:.1})],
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
     things:[{t:'turtle', kind:'slider', x:3.5, z:11.2, s:1.0, flip:false, clipY:430, clipTo:505, clipAt:.5, clipDur:1.0, brow:.1, lookx:12, neck:1.15}, {t:'sparkle', x:3.4, z:11.0, base:.5, s:1.0, noBlob:true, n:8, seed:9}], sfx:[[.5, 'pop', .6], [.6, 'ding', .6]]},
    // 22 — "Can't keep yours? Call a rescue. Never a pond." Mauricio carries the turtle to the rescue centre
    {tpl:'pond', dur:d('rescue'), in:'cut', cam:[[0, [.1, 1.0, 17.4], [0, 1.0, 12.4], 46], [2.8, [.1, 1.0, 16.4], [0, 1.0, 12.4], 43]],
     things:[mau(-.4, [[0, 'happy', 'carry', 'carry'], [1.2, 'determined', 'carry', 'carry']], {z:12.4, hold:'box', binos:'neck', fit:false}), {t:'sign', text:'TURTLE\nRESCUE', col:'#1f9d55', x:.72, z:12.0, base:.15, s:.5, at:.2, size:100, bw:800, bh:330}],
     sfx:[[.2, 'pop', .7], [1.6, 'ding', .6]]},
    // 23 — "So if she had asked me, I'd have said: keep the tank." the girl and the fish tank
    {tpl:'pond', dur:d('tank'), in:'cut', cam:[[0, [.1, 1.0, 17.8], [0, .95, 12.4], 46], [3.0, [.05, 1.0, 16.6], [0, .95, 12.4], 42]],
     things:[girl(-.35, [[0, 'happy', 'relax', 'hold'], [1.2, 'happy', 'up', 'hold']], {s:1, fit:false}), {t:'tank', x:.55, z:12.5, base:.15, s:.68, at:.2}],
     sfx:[[.2, 'pop', .7], [1.0, 'ding', .6]]},
    // 24 — "Now you know." LOOP: the same frame as the start — the girl with her arm back and the turtle in her hand, about to throw
    {tpl:'pond', dur:d('loop'), in:'cut', cam:[[0, [-.45, 1.45, 6.6], [-.4, 1.5, 11.6], 46], [1.2, [-.25, 1.5, 6.2], [-.4, 1.5, 11.8], 46]],
     things:[girl(-.35, [[0, 'happy', 'down', 'cock'], [.5, 'determined', 'down', 'cock']], {s:1.05, fit:false, hold:'turtle', holdWiggle:22, holdRot:-.25, holdS:.3})],
     sfx:[[.05, 'whoosh', .5]]},
  ],
});
