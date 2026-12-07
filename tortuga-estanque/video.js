// "What happens if you dump your turtle in a pond?" — Ricks Clips style short, 46.93 s (voice A).
// Pond coordinates: pond centre (0,0); the dock where Mauricio stands is z≈12.2-13.4 (top y .14); the camera looks toward -z.
// RULES (see ../investigacion/lecciones-aprendidas.md): the hero turtle is ALWAYS fully in frame and sharp (check: node tools/qa.js),
// never cropped by a macro zoom, cut or the screen edge; transitions only when the action has finished (cut on impacts, short fade on calm beats).
// Preview: ../Mauricio-New-Plantels/player.html?v=../tortuga-estanque/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../tortuga-estanque/video.js --workers 4
const MZ = 12.4;
const mau = (x, beats, o = {}) => ({t:'mau', x, z:o.z ?? MZ, s:o.s ?? 1, beats, base:.14, ...o});
const nat = (a, o = {}) => ({t:'turtle', kind:'painted', x:-2.2 + a*Math.cos(.35), z:-3.2 + a*Math.sin(.35), base:.36, s:.4, flip:a > 0, ...o});
const hero = (x, z, o = {}) => ({t:'turtle', kind:'slider', x, z, s:.8, swim:true, y:.05, ...o});
const onDock = (x, z, o = {}) => ({t:'turtle', kind:'slider', x, z, base:.15, s:.5, ...o});
VIDEO({
  title: 'What happens if you dump your turtle in a pond?',
  total: 46.93,
  noFade: true,
  voice: 'voice.mp3', env: 'voice_env.js',
  captionStyle: {mode:'ricks'},
  captions: [
    [0.07, 2.30, 'He thought he was setting his turtle free.'],
    [2.70, 4.30, 'It was the size of a coin.'],
    [4.67, 7.80, 'Now it was a dinner plate, so he dropped it in a pond.'],
    [8.13, 8.77, 'Happy ending.'],
    [9.10, 11.43, 'Except, it was a red-eared slider.'],
    [11.70, 13.77, 'One of the worst invaders on Earth.'],
    [14.20, 18.13, 'The pond locals had sunny logs, snacks, and quiet nesting spots.'],
    [18.40, 20.20, 'The newcomer took all three.'],
    [20.53, 21.03, 'Bigger.'],
    [21.33, 22.35, 'Hungrier.'],
    [22.40, 24.00, 'Dozens of eggs every year.'],
    [24.27, 26.55, 'It even eats fish eggs and baby frogs.'],
    [26.60, 30.07, 'And in winter, it just buries itself in the mud and waits.'],
    [30.40, 31.47, 'And it gets worse.'],
    [31.73, 35.50, 'In the nineties, a cartoon made millions of people buy baby turtles.'],
    [35.80, 37.03, 'Guess where many ended up.'],
    [37.33, 37.97, 'Ponds.'],
    [38.27, 40.73, 'Today, they live on almost every continent.'],
    [41.13, 42.00, 'What should he have done?'],
    [42.47, 43.17, 'Call a rescue.'],
    [43.43, 45.30, 'Or keep it for thirty years.'],
    [45.63, 46.93, "He didn't read that part."],
  ],
  shots: [
    // 1 — HOOK: the whole baby turtle, big and sharp, then a violent zoom-out to Mauricio towering behind it
    {tpl:'pond', dur:1.25, cam:[[0, [.15, .28, 14.1], [.15, .2, 13.1], 30], [.3, [.15, .3, 14.2], [.15, .22, 13.1], 30], [.65, [.1, .75, 15.6], [.05, .85, 12.6], 44], [1.25, [0, 1.25, 18.4], [0, 1.15, 12.3], 54]], punch:[0], shake:[0],
     things:[mau(0, [[0, 'smug', 'hips', 'relax'], [.8, 'happy', 'relax', 'wave']], {z:12.2}), {t:'turtle', kind:'baby', x:.15, z:13.1, base:.15, s:.2}],
     sfx:[[0, 'hit', .9], [.02, 'whoosh', .7]]},
    // 2 — he lets it go, proud; the baby turtle stays in frame at his feet
    {tpl:'pond', dur:1.4, in:'cut', cam:[[0, [-.8, .5, 16.2], [0, 1.0, 12.5], 46], [1.4, [-.3, .75, 15.0], [0, .95, 12.5], 40]],
     things:[mau(0, [[0, 'happy', 'relax', 'relax'], [.6, 'happy', 'up', 'up'], [1.1, 'happy', 'wave', 'wave']], {z:12.3}), {t:'turtle', kind:'baby', x:.55, z:13.3, base:.15, s:.3}], sfx:[[.05, 'whoosh', .5]]},
    // 3 — coin-sized: coin + baby turtle, both whole
    {tpl:'pond', dur:1.7, in:'cut', cam:[[0, [.05, .45, 13.95], [0, .22, 12.9], 40], [1.7, [0, .36, 13.9], [0, .22, 12.9], 38]],
     things:[{t:'coin', x:-.12, z:12.9, base:.15, s:.2}, {t:'turtle', kind:'baby', x:.12, z:12.9, base:.15, s:.18}], sfx:[[.1, 'ding', .8]]},
    // 4 — a dinner plate: grown turtle next to a plate, crane up
    {tpl:'pond', dur:1.85, in:'fade', cam:[[0, [0, .56, 15.9], [0, .46, 12.9], 40], [1.85, [.6, 1.4, 16.6], [0, .8, 12.5], 42]],
     things:[mau(0, [[0, 'nope', 'hips', 'hips']], {z:11.4}), {t:'plate', x:-.42, z:12.95, base:.15, s:.36}, {t:'turtle', kind:'slider', x:.26, z:12.85, base:.15, s:.55, mouth:.1, brow:.2}], sfx:[[.05, 'whoosh', .5], [.95, 'tick', .8]]},
    // 5 — he throws it: the arc, the splash and the turtle surfacing all happen BEFORE the cut (>1 s of calm)
    {tpl:'pond', dur:1.85, in:'cut', cam:[[0, [-2.4, 1.5, 17.2], [.2, 1.3, 11], 46], [.4, [-1.6, 1.7, 14.6], [.8, 1.0, 8], 44], [.8, [1.0, 1.2, 10.4], [1.3, .3, 6.0], 40], [1.85, [2.6, .8, 9.0], [1.6, .2, 5.2], 38]],
     things:[mau(-.2, [[0, 'determined', 'fwd', 'fwd'], [.25, 'determined', 'fwd', 'point'], [.7, 'smug', 'hips', 'hips']], {z:MZ}),
             {t:'turtle', kind:'slider', x:.35, z:12.2, base:1.2, baseTo:-.12, s:.7, to:[1.3, 6.2], at:.15, toDur:.6, lin:true, arc:1.8, spin:4.0, until:.75},
             hero(1.3, 6.2, {to:[2.0, 4.8], at:.75, toDur:1.1, s:.7, at0:.75})],
     splash:[[.75, 1.3, -.12, 6.2, 1.7]], rip:[[.75, 1.3, 6.2, 1.2]], shake:[.75], sfx:[[.12, 'whoosh', .8], [.75, 'splash', 1]]},
    // 6 — "Happy ending." deadpan thumbs-up, the turtle swims calmly behind him
    {tpl:'pond', dur:1.0, in:'cut', cam:[[0, [.2, 1.4, 16.4], [.5, 1.1, 10.5], 44], [1, [.3, 1.4, 15.4], [.6, 1.15, 10.5], 38]], punch:[.1],
     things:[mau(-1.0, [[0, 'trust', 'up', 'hips'], [.5, 'smug', 'up', 'hips']], {z:12.4}), hero(2.2, 8.4, {s:.9, to:[1.2, 8.9], toDur:1.0, flip:true})], sfx:[[.1, 'pop', .8]]},
    // 7 — "Except, it was a red-eared slider." the whole turtle fills the frame, red ear in view
    {tpl:'pond', dur:2.6, in:'cut', cam:[[0, [1.0, .5, 6.7], [1.3, .3, 3.2], 44], [2.6, [2.3, .65, 6.6], [1.3, .3, 3.2], 44]], punch:[0], shake:[0],
     things:[hero(1.3, 3.2, {s:1.0, y:.1, brow:.7})], rip:[[0, 1.3, 3.2, .6]], sfx:[[0, 'boom', .9], [0, 'riser', .5]]},
    // 8 — "One of the worst invaders on Earth." it swims straight at the lens, menacing and whole
    {tpl:'pond', dur:2.45, in:'fade', cam:[[0, [-.6, .45, 9.6], [.5, .3, 2], 44], [2.45, [.2, .5, 9.2], [.55, .25, 3.6], 42]], grade:'rgba(255,90,60,.16)', vig:.4,
     things:[hero(.5, -1.2, {s:.9, to:[.6, 4.6], toDur:2.4, brow:1, mouth:.15})], sfx:[[0, 'rumble', .55]]},
    // 9a — "The pond locals had sunny logs," natives sunbathe; the newcomer watches from the water, fully visible
    {tpl:'pond', dur:2.15, in:'fade', cam:[[0, [-.4, .8, .8], [-2.2, .62, -3.2], 44], [2.15, [-2.8, .75, .5], [-2.2, .62, -3.2], 40]], bloom:1.2,
     things:[nat(-.6, {s:.5, neck:1}), nat(.35, {s:.54}), {t:'frog', x:-1.3, z:-2.85, base:.36, s:.5, flip:true}, hero(-3.4, -8.0, {s:1.5, y:.2, flip:false, brow:.8})], sfx:[[.1, 'whoosh', .5]]},
    // 9b — "snacks, and quiet nesting spots." fish leaps, the newcomer walks to the nesting bank
    {tpl:'pond', dur:2.1, in:'cut', cam:[[0, [-8.6, 1.3, 17.4], [-4.3, .5, 11.0], 40], [2.1, [-7.2, 1.2, 16.4], [-4.3, .5, 11.0], 38]],
     things:[{t:'fish', x:-5.0, z:7.6, base:-.12, s:.5, to:[-5.0, 7.6], at:0, toDur:.85, lin:true, arc:1.2, flip:true}, {t:'eggs', x:-5.2, z:12.8, y:.12, s:1.2, n:10, at:1.2, dur:.7}, {t:'turtle', kind:'slider', x:-2.6, z:13.3, to:[-3.8, 12.9], toDur:1.4, s:.6, flip:true}],
     splash:[[.85, -5.0, -.12, 7.6, .8]], rip:[[.85, -5.0, 7.6, .8]], sfx:[[.85, 'splash', .8], [1.3, 'pop', .6], [1.5, 'pop', .6], [1.7, 'pop', .6]]},
    // 10 — "The newcomer took all three." the slider owns the log, natives splash off (all action ends before the cut)
    {tpl:'pond', dur:2.1, in:'cut', cam:[[0, [-1.2, 1.0, .5], [-2.2, .55, -3.2], 40], [2.1, [-2.5, .8, -.2], [-2.2, .55, -3.2], 38]], shake:[.75],
     things:[nat(-1.4, {to:[-5.2, -2.2], baseTo:-.12, at:.6, toDur:.55, arc:1.4, spin:5, lin:true}), nat(1.4, {to:[1.2, -1.2], baseTo:-.12, at:.7, toDur:.55, arc:1.4, spin:-5, lin:true}),
             {t:'turtle', kind:'slider', x:-2.2, z:-3.2, base:.36, s:.8, brow:1, mouth:.2}],
     splash:[[1.1, -5.2, -.12, -2.2, .8], [1.25, 1.2, -.12, -1.2, .8]], rip:[[1.1, -5.2, -2.2, .8], [1.25, 1.2, -1.2, .8]], sfx:[[.55, 'whoosh', .7], [.6, 'hit', .8], [1.1, 'splash', .8], [1.25, 'splash', .7]]},
    // 11 — "Bigger." grows, whole in frame
    {tpl:'pond', dur:.8, in:'cut', cam:[[0, [.2, .5, 7.8], [.5, .4, 3.2], 40], [.8, [.4, .45, 7.9], [.5, .4, 3.2], 40]], punch:[0],
     things:[hero(.5, 3.2, {s:.5, sTo:1.0, sDur:.7, y:.08, brow:.8, mouth:.2})], sfx:[[0, 'hit', .9]]},
    // 12 — "Hungrier." chomping, whole turtle
    {tpl:'pond', dur:1.15, in:'cut', cam:[[0, [2.2, .5, 6.9], [1.0, .35, 3.2], 40], [1.15, [1.7, .45, 6.7], [1.0, .35, 3.2], 38]], shake:[.2, .6],
     things:[hero(1.0, 3.2, {s:.95, y:.1, chomp:7, brow:.9})], sfx:[[.15, 'chomp', .9], [.55, 'chomp', .9]]},
    // 13 — "Dozens of eggs every year." nest fills up, mother turtle beside it
    {tpl:'pond', dur:1.8, in:'fade', cam:[[0, [-3.0, 1.2, 16.4], [-4.8, .45, 12.8], 40], [1.8, [-4.4, .8, 15.4], [-4.9, .4, 12.8], 38]],
     things:[{t:'eggs', x:-5.5, z:12.8, y:.12, s:1.5, n:18, at:.1, dur:1.4}, {t:'turtle', kind:'slider', x:-3.9, z:13.0, s:.7, flip:true, brow:.3}],
     sfx:[[.1, 'pop', .5], [.3, 'pop', .5], [.5, 'pop', .5], [.7, 'pop', .5], [.9, 'pop', .5], [1.1, 'pop', .5], [1.3, 'pop', .5]]},
    // 14a — "It even eats fish eggs" big clear jelly of eggs, the turtle bites them
    {tpl:'pond', dur:1.25, in:'cut', cam:[[0, [4.4, .55, 9.6], [3.5, .25, 6.4], 40], [1.25, [3.9, .45, 9.0], [3.5, .25, 6.4], 38]], shake:[.6],
     things:[{t:'jelly', x:2.8, z:6.4, y:.02, swim:true, s:.8, eatAt:.55, eatDur:.35}, hero(5.0, 5.2, {to:[3.9, 6.3], toDur:.6, s:.6, flip:true, chomp:9, brow:.9})],
     sfx:[[.2, 'whoosh', .5], [.6, 'chomp', 1], [.85, 'chomp', .9]]},
    // 14b — "and baby frogs." the froglet hops away as the turtle lunges
    {tpl:'pond', dur:1.2, in:'cut', cam:[[0, [2.5, .8, 9.4], [1.3, .42, 6.2], 40], [1.2, [2.0, .65, 8.8], [1.3, .42, 6.2], 38]], shake:[.62],
     things:[{t:'tadpole', x:2.5, z:7.4, y:.03, swim:true, s:.45, ph:1}, {t:'tadpole', x:.2, z:7.6, y:.03, swim:true, s:.4, flip:true, ph:3},
             {t:'frog', x:1.2, z:6.8, y:.0, base:-.095, s:.8, to:[-1.8, 8.6], at:.5, toDur:.55, lin:true, arc:1.0, spin:-2.5},
             hero(3.4, 4.6, {to:[2.0, 6.3], at:.2, toDur:.5, s:.7, flip:true, chomp:8, brow:1})],
     splash:[[.7, 1.4, -.1, 6.4, 1.2]], rip:[[.7, 1.4, 6.4, 1]], sfx:[[.15, 'whoosh', .5], [.62, 'chomp', 1], [.75, 'splash', .7]]},
    // 15 — winter: it digs into the mud at the shore
    {tpl:'pond', dur:1.75, in:'fade', winter:true, snow:1, cam:[[0, [6.2, 2.4, 15.2], [3.5, .4, 11.2], 44], [1.75, [4.8, 1.2, 14.4], [3.5, .35, 11.2], 38]],
     things:[{t:'turtle', kind:'slider', x:3.5, z:11.2, s:.9, base:0, baseTo:-.2, flip:true, brow:.5}], sfx:[[0, 'wind', .6], [.1, 'whoosh', .5]]},
    // 16 — buried in the mud and waiting: the whole turtle stays in view, half-sunk
    {tpl:'pond', dur:1.9, in:'cut', winter:true, snow:1, cam:[[0, [3.5, .7, 14.0], [3.5, .4, 11.2], 36], [1.9, [3.5, .6, 13.2], [3.5, .4, 11.2], 34]],
     things:[{t:'turtle', kind:'slider', x:3.5, z:11.2, s:.95, flip:false, clipY:505, brow:.8, lookx:10}], sfx:[[0, 'wind', .5]]},
    // 17 — "And it gets worse." dark push-in on Mauricio, the newcomer in the water behind
    {tpl:'pond', dur:1.35, in:'fade', cam:[[0, [-.5, .5, 15.6], [.3, 1.2, 10.2], 50], [1.35, [-.1, .9, 14.6], [.4, 1.3, 10.2], 42]], grade:'rgba(80,40,140,.38)', vig:.5, punch:[.05],
     things:[mau(-1.0, [[0, 'ohno', 'chin', 'hips'], [.7, 'uhoh', 'chin', 'hips']], {z:12.4}), hero(1.8, 8.0, {s:.9, flip:true, brow:1})], sfx:[[0, 'riser', .6], [.05, 'hit', .8]]},
    // 18 — "In the nineties, a cartoon..." TV
    {tpl:'pond', dur:2.05, in:'fade', scene:'room', room:'tv', cam:[[0, [0, 1.5, 3.6], [0, 1.45, -3], 46], [2.05, [.1, 1.45, .4], [0, 1.45, -3], 38]],
     things:[{t:'cast', who:'kid', x:-1.9, z:-1.8, s:1, beats:[[0, 'wow', 'up', 'up']]}, {t:'cast', who:'kid2', x:1.9, z:-1.8, s:1, beats:[[0, 'blown', 'up', 'up']]}], sfx:[[.05, 'whoosh', .5], [.9, 'ding', .6]]},
    // 19 — "...buy baby turtles." pet shop queue
    {tpl:'pond', dur:2.05, in:'cut', scene:'room', room:'shop', cam:[[0, [-4.2, 1.3, 3.4], [-1.6, 1.1, -1.2], 44], [2.05, [2.6, 1.3, 3.6], [.6, 1.1, -1.2], 42]],
     things:[{t:'cast', who:'kid', x:-2.4, z:-1.2, s:1, beats:[[0, 'happy', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:-2.0, z:-.8, y:.95, base:0, s:.4, mini:true},
             {t:'cast', who:'kid2', x:-.4, z:-1.2, s:1, beats:[[0, 'wow', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:0, z:-.8, y:.95, base:0, s:.4, mini:true},
             {t:'cast', who:'ranger', x:1.6, z:-1.2, s:1, beats:[[0, 'happy', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:2.0, z:-.8, y:.95, base:0, s:.4, mini:true}], sfx:[[.2, 'whoosh', .5], [.9, 'pop', .5], [1.3, 'pop', .5], [1.7, 'pop', .5]]},
    // 20 — "Guess where many ended up."
    {tpl:'pond', dur:1.4, in:'fade', cam:[[0, [-1.0, 1.3, 17.6], [-1.0, 1.3, 10.6], 46], [1.4, [-1.4, 1.5, 16.0], [-.8, 1.3, 10.6], 40]],
     things:[mau(-3, [[0, 'huh', 'point', 'hips'], [.7, 'smug', 'point', 'hips']], {z:12.5, base:0}), hero(1.4, 8.6, {s:.9, flip:true})], sfx:[[.05, 'whoosh', .5]]},
    // 21 — "Ponds." turtles everywhere
    {tpl:'pond', dur:1.1, in:'cut', cam:[[0, [0, 1.4, 13.0], [0, .2, 3], 50], [1.1, [0, .9, 10.0], [0, .2, 3], 40]], punch:[0], shake:[0],
     things:[...[[-4, 3], [-2, 5.5], [1.5, 4], [4.5, 2.5], [-.5, 2], [3.5, 6], [-5.5, 6], [0, 7], [2.5, 1], [-3, .5], [5.5, 5], [-1, 4]].map((p, i) => ({t:'turtle', kind:'slider', x:p[0], z:p[1], s:.8 + (i%3)*.12, swim:true, flip:i%2 === 0, mini:true, at0:i*.05, brow:.6}))],
     sfx:[[0, 'hit', .9], [.1, 'pop', .5], [.3, 'pop', .5], [.5, 'pop', .5]]},
    // 22 — "Today, they live on almost every continent." globe
    {tpl:'pond', dur:2.8, in:'fade', scene:'globe', cam:[[0, [-6.4, 1.8, 6.6], [0, 0, 0], 40], [2.8, [4.4, .9, 7.8], [0, 0, 0], 38]], globe:{r0:1.2, spin:.55, d0:.2, dStep:.1}, things:[],
     sfx:[[.2, 'pop', .5], [.5, 'pop', .5], [.8, 'pop', .5], [1.1, 'pop', .5], [1.4, 'pop', .5], [1.7, 'pop', .5], [.05, 'whoosh', .6]]},
    // 23 — "What should he have done?"
    {tpl:'pond', dur:1.35, in:'fade', cam:[[0, [-3.0, 1.2, 16.4], [.2, 1.1, 10.8], 46], [1.35, [2.0, 1.3, 15.8], [.2, 1.1, 10.8], 42]],
     things:[mau(-.6, [[0, 'think', 'chin', 'hips']], {z:12.4}), hero(1.9, 8.2, {s:.9, flip:true})], sfx:[[.05, 'whoosh', .4]]},
    // 24 — "Call a rescue."
    {tpl:'pond', dur:1.0, in:'cut', cam:[[0, [-.1, 1.3, 18.4], [-.1, 1.0, 12.4], 48], [1, [-.1, 1.35, 16.8], [-.1, 1.0, 12.4], 42]], punch:[.05],
     things:[{t:'cast', who:'rescuer', x:.9, z:12.6, s:1, base:.14, beats:[[0, 'determined', 'hips', 'point'], [.6, 'happy', 'hips', 'point']]}, mau(-1.3, [[0, 'huh', 'hips', 'chin']], {z:12.9, s:.95}), onDock(-.2, 13.4, {s:.5, flip:true})], sfx:[[.05, 'pop', .7]]},
    // 25 — "Or keep it for thirty years." calendar flips, the turtle sits next to him
    {tpl:'pond', dur:2.2, in:'fade', scene:'room', room:'tv', cam:[[0, [-1.2, 1.5, 6.6], [0, 1.1, -1.2], 44], [2.2, [1.2, 1.4, 5.8], [0, 1.1, -1.2], 40]],
     things:[{t:'calendar', x:-1.0, z:-1.6, y:.55, s:1.5, num:1, numTo:30, numDur:2.0}, mau(1.1, [[0, 'nope', 'hips', 'hips']], {z:-1.0, s:1, base:0}), {t:'turtle', kind:'slider', x:.1, z:-.3, s:.7}],
     sfx:[[.05, 'whoosh', .5], [.3, 'tick', .6], [.5, 'tick', .6], [.7, 'tick', .6], [.9, 'tick', .6], [1.1, 'tick', .6], [1.3, 'tick', .6], [1.5, 'tick', .6], [1.7, 'tick', .6], [1.9, 'ding', .8]]},
    // 26 — "He didn't read that part." deadpan stare, slow zoom, hard end
    {tpl:'pond', dur:1.33, in:'cut', cam:[[0, [0, 1.35, 15.2], [.2, 1.25, 12.4], 38], [1.33, [0, 1.38, 14.0], [.25, 1.28, 12.4], 32]],
     things:[mau(0, [[0, 'smug', 'hips', 'hips'], [.5, 'nope', 'hips', 'hips']], {z:12.4}), onDock(1.1, 13.1, {s:.5, brow:.3})], sfx:[[.3, 'tick', .8]]},
  ],
});
