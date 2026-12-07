// "What happens if you dump your turtle in a pond?" — Ricks Clips style short, 46.93 s (voice A).
// Pond coordinates: pond centre (0,0); the shore where Mauricio stands is z≈12.6; camera looks toward -z.
// Preview: ../Mauricio-New-Plantels/player.html?v=../tortuga-estanque/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../tortuga-estanque/video.js --workers 4
const MZ = 12.6;
const mau = (x, beats, o = {}) => ({t:'mau', x, z:o.z ?? MZ, s:o.s ?? 1, beats, base:.14, ...o});
const nat = (a, o = {}) => ({t:'turtle', kind:'painted', x:-2.2 + a*Math.cos(.35), z:-3.2 + a*Math.sin(.35), base:.36, s:.3, flip:a > 0, ...o});
VIDEO({
  title: 'What happens if you dump your turtle in a pond?',
  total: 46.93,
  voice: 'voice.mp3', env: 'voice_env.js',
  noFade: true,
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
    // 1 — HOOK: extreme close on the baby turtle, violent zoom-out to Mauricio towering behind it
    {tpl:'pond', dur:1.25, cam:[[0, [.3, .27, 13.42], [.26, .26, 13.1], 24], [.3, [.26, .31, 13.75], [.2, .28, 13.1], 30], [.6, [.1, .66, 15.4], [.05, .86, 12.5], 42], [1.25, [0, 1.25, 18.4], [0, 1.15, 12.3], 54]], punch:[0], shake:[0],
     things:[mau(0, [[0, 'smug', 'hips', 'relax'], [.8, 'happy', 'relax', 'wave']], {z:12.2}), {t:'turtle', kind:'baby', x:.15, z:13.1, base:.15, s:.2, flip:false, mouth:0}],
     sfx:[[0, 'hit', .9], [.02, 'whoosh', .7]]},
    // 2 — he lets it go, proud, low angle push-in
    {tpl:'pond', dur:1.4, in:'fade', cam:[[0, [-1.2, .3, 15.4], [0, 1.4, 12.3], 52], [1.4, [-.3, .8, 13.7], [0, 1.55, 12.3], 32]],
     things:[mau(0, [[0, 'happy', 'relax', 'relax'], [.6, 'happy', 'up', 'up'], [1.1, 'happy', 'wave', 'wave']], {z:12.3}), {t:'turtle', kind:'baby', x:.7, z:13.0, base:.15, s:.2}], sfx:[[.05, 'whoosh', .5]]},
    // 3 — coin-sized: macro on coin + baby turtle
    {tpl:'pond', dur:1.7, in:'fade', cam:[[0, [.05, .45, 13.95], [0, .22, 12.9], 40], [1.7, [0, .36, 13.9], [0, .22, 12.9], 38]],
     things:[{t:'coin', x:-.12, z:12.9, base:.15, s:.2}, {t:'turtle', kind:'baby', x:.12, z:12.9, base:.15, s:.18}], sfx:[[.1, 'ding', .8]]},
    // 4 — a dinner plate: grown turtle next to a plate, crane up
    {tpl:'pond', dur:1.85, in:'fade', cam:[[0, [0, .56, 15.9], [0, .46, 12.9], 40], [1.85, [.6, 1.4, 16.6], [0, .8, 12.5], 42]],
     things:[mau(0, [[0, 'nope', 'hips', 'hips']], {z:11.4, s:1}), {t:'plate', x:-.42, z:12.95, base:.15, s:.36}, {t:'turtle', kind:'slider', x:.26, z:12.85, base:.15, s:.55, mouth:.1, brow:.2}], sfx:[[.05, 'whoosh', .5], [.95, 'tick', .8]]},
    // 5 — he throws it into the pond, camera follows the arc, splash
    {tpl:'pond', dur:1.85, in:'fade', cam:[[0, [-2.4, 1.6, 17.5], [0, 1.4, 10.5], 46], [.7, [-1.6, 1.9, 14.8], [.9, .9, 6.2], 44], [1.85, [1.5, 1.0, 8.6], [1.5, .1, 2.6], 38]],
     things:[mau(0, [[0, 'determined', 'fwd', 'fwd'], [.5, 'determined', 'fwd', 'point'], [.9, 'smug', 'hips', 'hips']], {z:MZ, x:-.2}),
             {t:'turtle', kind:'slider', x:.4, z:12.1, y:1.15, base:0, s:.75, flip:false, to:[1.5, 2.6], at:.5, toDur:.95, lin:true, arc:2.6, spin:6.0}],
     splash:[[1.45, 1.5, -.12, 2.6, 1.7]], rip:[[1.45, 1.5, 2.6, 1]], shake:[1.45], sfx:[[.2, 'whoosh', .8], [1.45, 'splash', 1]]},
    // 6 — "Happy ending." deadpan thumbs-up zoom at the lens
    {tpl:'pond', dur:1.0, in:'fade', cam:[[0, [0, 1.35, 15.6], [0, 1.3, 12.4], 42], [1, [0, 1.4, 14.0], [0, 1.32, 12.4], 30]], punch:[.1],
     things:[mau(0, [[0, 'trust', 'up', 'hips'], [.5, 'smug', 'up', 'hips']], {z:12.4})], sfx:[[.1, 'pop', .8]]},
    // 7 — "Except, it was a red-eared slider." snap zoom on the red ear patch
    {tpl:'pond', dur:2.6, in:'fade', cam:[[0, [1.3, .38, 4.6], [1.5, .3, 3.0], 26], [2.6, [3.0, .5, 5.4], [1.5, .28, 3.0], 38]], punch:[0, .02], shake:[0],
     things:[{t:'turtle', kind:'slider', x:1.5, z:3.0, s:.9, y:.1, swim:true, flip:false, z_:1.5, ax:760, ay:450, brow:.7, blinkNow:false}], dof:null, rip:[[0, 1.5, 3, .5]], sfx:[[0, 'boom', .9], [.0, 'riser', .5]]},
    // 8 — "One of the worst invaders on Earth." ominous swim toward the lens, low at the water
    {tpl:'pond', dur:2.45, in:'fade', cam:[[0, [-1.2, .3, 10.8], [1, .25, 1.5], 42], [2.45, [.2, .35, 8.4], [1.0, .22, 3], 34]], grade:'rgba(255,70,40,.22)', vig:.5,
     things:[{t:'turtle', kind:'slider', x:1.0, z:-2.0, to:[.9, 4.6], toDur:2.4, s:.8, swim:true, brow:1, mouth:.15}], sfx:[[0, 'rumble', .55]]},
    // 9a — "The pond locals had sunny logs," natives sunbathing on the log, orbit
    {tpl:'pond', dur:2.15, in:'fade', cam:[[0, [-.4, .8, .7], [-2.2, .62, -3.2], 44], [2.15, [-2.8, .72, .4], [-2.2, .62, -3.2], 40]], bloom:1.2,
     things:[nat(-.6, {s:.5, neck:1, brow:0}), nat(.35, {s:.54}), {t:'frog', x:-1.3, z:-2.85, base:.36, s:.5, flip:true}], sfx:[[.1, 'whoosh', .5]]},
    // 9b — "snacks," a fish leaps, then the pan finds the nesting mound
    {tpl:'pond', dur:2.1, in:'fade', cam:[[0, [-.5, .55, 6.2], [-1.4, .35, 2.2], 40], [.95, [-2.4, .7, 8.5], [-2.1, .4, 4.2], 40], [2.1, [-7.6, 1.0, 16.2], [-5.2, .3, 12.8], 36]],
     things:[{t:'fish', x:-1.5, z:2.2, base:-.12, s:.4, to:[-1.5, 2.2], at:0, toDur:.85, lin:true, arc:1.1, flip:true}, {t:'eggs', x:-5.2, z:12.8, s:.75, n:10, at:1.2, dur:.7}],
     splash:[[.85, -1.5, -.12, 2.2, .8]], rip:[[.85, -1.5, 2.2, .8]], sfx:[[.85, 'splash', .8], [1.3, 'pop', .6], [1.5, 'pop', .6], [1.7, 'pop', .6]]},
    // 10 — "The newcomer took all three." slider takes the log, natives fly off
    {tpl:'pond', dur:2.1, in:'fade', cam:[[0, [0, 1.3, 3.6], [-2.2, .5, -3.2], 44], [2.1, [-1.5, .75, .1], [-2.2, .5, -3.2], 34]], shake:[.75],
     things:[nat(-1.4, {to:[-5.2, -2.2], baseTo:-.12, at:.6, toDur:.55, arc:1.4, spin:5, lin:true}), nat(1.4, {to:[1.2, -1.2], baseTo:-.12, at:.7, toDur:.55, arc:1.4, spin:-5, lin:true}),
             {t:'turtle', kind:'slider', x:-2.2, z:-3.2, base:.36, s:.6, brow:1, mouth:.2}],
     splash:[[1.1, -5.2, -.12, -2.2, .8], [1.25, 1.2, -.12, -1.2, .8]], rip:[[1.1, -5.2, -2.2, .8], [1.25, 1.2, -1.2, .8]], sfx:[[.55, 'whoosh', .7], [.6, 'hit', .8], [1.1, 'splash', .8], [1.25, 'splash', .7]]},
    // 11 — "Bigger." grows
    {tpl:'pond', dur:.8, in:'fade', cam:[[0, [.2, .18, 6.4], [.5, .45, 4], 46], [.8, [.4, .2, 5.4], [.5, .55, 4], 40]], punch:[0],
     things:[{t:'turtle', kind:'slider', x:.5, z:4, s:.5, sTo:1.25, sDur:.7, swim:true, brow:.8, mouth:.2}], sfx:[[0, 'hit', .9]]},
    // 12 — "Hungrier." snapping jaws, macro
    {tpl:'pond', dur:1.15, in:'fade', cam:[[0, [2.2, .4, 6.4], [1.0, .38, 3.4], 32], [1.15, [1.6, .4, 5.6], [1.0, .38, 3.4], 30]], shake:[.2, .6],
     things:[{t:'turtle', kind:'slider', x:1.0, z:3.4, s:1.0, y:.12, swim:true, z_:1.7, ax:770, ay:450, chomp:7, brow:.9}], sfx:[[.15, 'chomp', .9], [.55, 'chomp', .9]]},
    // 13 — "Dozens of eggs every year." nest fills up
    {tpl:'pond', dur:1.8, in:'fade', cam:[[0, [-3.0, 1.2, 16.2], [-4.8, .45, 12.8], 40], [1.8, [-4.6, .8, 15.2], [-5.0, .4, 12.8], 36]],
     things:[{t:'eggs', x:-5.2, z:12.8, y:.12, s:1.5, n:18, at:.1, dur:1.4}, {t:'turtle', kind:'slider', x:-3.6, z:12.9, s:.8, flip:true, brow:.3}],
     sfx:[[.1, 'pop', .5], [.3, 'pop', .5], [.5, 'pop', .5], [.7, 'pop', .5], [.9, 'pop', .5], [1.1, 'pop', .5], [1.3, 'pop', .5]]},
    // 14a — "It even eats fish eggs" — big clear jelly of eggs, the turtle bites them
    {tpl:'pond', dur:1.25, in:'fade', cam:[[0, [4.4, .55, 9.4], [3.4, .25, 6.6], 38], [1.25, [3.8, .45, 8.8], [3.4, .25, 6.6], 34]], shake:[.6], dof:{focus:.55, band:.5, blur:5},
     things:[{t:'jelly', x:3.0, z:6.6, y:.02, swim:true, s:.95, eatAt:.55, eatDur:.35}, {t:'turtle', kind:'slider', x:5.6, z:5.2, to:[3.9, 6.5], toDur:.6, s:.8, swim:true, flip:true, chomp:9, brow:.9, y:.06}],
     sfx:[[.2, 'whoosh', .5], [.6, 'chomp', 1], [.85, 'chomp', .9]]},
    // 14b — "and baby frogs." the froglet on the lily pad hops away as the turtle lunges
    {tpl:'pond', dur:1.2, in:'fade', cam:[[0, [2.2, .8, 9.2], [1.2, .42, 6.8], 38], [1.2, [1.6, .65, 8.6], [1.2, .42, 6.8], 34]], shake:[.62],
     things:[{t:'tadpole', x:2.4, z:7.4, y:.03, swim:true, s:.45, ph:1}, {t:'tadpole', x:.2, z:7.6, y:.03, swim:true, s:.4, flip:true, ph:3},
             {t:'frog', x:1.2, z:6.8, y:.0, base:-.095, s:.8, to:[-1.8, 8.6], at:.5, toDur:.55, lin:true, arc:1.0, spin:-2.5},
             {t:'turtle', kind:'slider', x:2.7, z:4.4, to:[1.5, 6.3], at:.2, toDur:.5, s:.85, swim:true, flip:true, chomp:8, brow:1, y:.05}],
     splash:[[.7, 1.4, -.1, 6.4, 1.2]], rip:[[.7, 1.4, 6.4, 1]], sfx:[[.15, 'whoosh', .5], [.62, 'chomp', 1], [.75, 'splash', .7]]},
    // 15 — winter: it digs into the mud at the shore
    {tpl:'pond', dur:1.75, in:'fade', winter:true, snow:1, cam:[[0, [6.2, 2.6, 15.4], [3.5, .3, 11.2], 44], [1.75, [4.4, .8, 13.6], [3.5, .25, 11.2], 34]],
     things:[{t:'turtle', kind:'slider', x:3.5, z:11.2, s:.9, base:0, baseTo:-.34, flip:true, brow:.5}], sfx:[[0, 'wind', .6], [.1, 'whoosh', .5]]},
    // 16 — only the eyes peek out of the mud, waiting
    {tpl:'pond', dur:1.9, in:'fade', winter:true, snow:1, cam:[[0, [3.5, .5, 13.4], [3.5, .26, 11.2], 34], [1.9, [3.5, .38, 12.7], [3.5, .26, 11.2], 30]],
     things:[{t:'turtle', kind:'slider', x:3.5, z:11.2, s:.85, flip:false, clipY:468, ax:790, ay:430, z_:1.15, brow:.8, lookx:10}], sfx:[[0, 'wind', .5]]},
    // 17 — "And it gets worse." dark push-in on Mauricio
    {tpl:'pond', dur:1.35, in:'fade', cam:[[0, [-.9, .4, 15.2], [0, 1.2, 12.4], 50], [1.35, [-.2, .9, 14.0], [0, 1.35, 12.4], 32]], grade:'rgba(80,40,140,.38)', vig:.62, punch:[.05],
     things:[mau(0, [[0, 'ohno', 'chin', 'hips'], [.7, 'uhoh', 'chin', 'hips']], {z:12.4})], sfx:[[0, 'riser', .6], [.05, 'hit', .8]]},
    // 18 — "In the nineties, a cartoon..." TV
    {tpl:'pond', dur:2.05, in:'fade', scene:'room', room:'tv', cam:[[0, [0, 1.5, 3.6], [0, 1.45, -3], 46], [2.05, [.1, 1.45, .4], [0, 1.45, -3], 36]],
     things:[{t:'cast', who:'kid', x:-1.9, z:-1.8, s:1, beats:[[0, 'wow', 'up', 'up']]}, {t:'cast', who:'kid2', x:1.9, z:-1.8, s:1, beats:[[0, 'blown', 'up', 'up']]}], sfx:[[.05, 'whoosh', .5], [.9, 'ding', .6]]},
    // 19 — "...buy baby turtles." pet shop queue
    {tpl:'pond', dur:2.05, in:'fade', scene:'room', room:'shop', cam:[[0, [-4.2, 1.3, 3.4], [-1.6, 1.1, -1.2], 44], [2.05, [2.6, 1.3, 3.6], [.6, 1.1, -1.2], 42]],
     things:[{t:'cast', who:'kid', x:-2.4, z:-1.2, s:1, beats:[[0, 'happy', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:-2.0, z:-.9, y:.95, base:0, s:.16, mini:true},
             {t:'cast', who:'kid2', x:-.4, z:-1.2, s:1, beats:[[0, 'wow', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:0, z:-.9, y:.95, base:0, s:.16, mini:true},
             {t:'cast', who:'ranger', x:1.6, z:-1.2, s:1, beats:[[0, 'happy', 'hips', 'fwd']]}, {t:'turtle', kind:'baby', x:2.0, z:-.9, y:.95, base:0, s:.16, mini:true}], sfx:[[.2, 'whoosh', .5], [.9, 'pop', .5], [1.3, 'pop', .5], [1.7, 'pop', .5]]},
    // 20 — "Guess where many ended up."
    {tpl:'pond', dur:1.4, in:'fade', cam:[[0, [-1.2, 1.3, 17.2], [-3, 1.4, 12.5], 46], [1.4, [-2.2, 1.5, 15.2], [-3, 1.5, 12.5], 34]],
     things:[mau(-3, [[0, 'huh', 'point', 'hips'], [.7, 'smug', 'point', 'hips']], {z:12.5, base:0})], sfx:[[.05, 'whoosh', .5]]},
    // 21 — "Ponds." turtles everywhere
    {tpl:'pond', dur:1.1, in:'fade', cam:[[0, [0, 1.4, 13.0], [0, .2, 3], 50], [1.1, [0, .9, 10.0], [0, .2, 3], 40]], punch:[0], shake:[0],
     things:[...[[-4, 3], [-2, 5.5], [1.5, 4], [4.5, 2.5], [-.5, 2], [3.5, 6], [-5.5, 6], [0, 7], [2.5, 1], [-3, .5], [5.5, 5], [-1, 4]].map((p, i) => ({t:'turtle', kind:'slider', x:p[0], z:p[1], s:.8 + (i%3)*.12, swim:true, flip:i%2 === 0, mini:true, at0:.0 + i*.05, brow:.6}))],
     sfx:[[0, 'hit', .9], [.1, 'pop', .5], [.3, 'pop', .5], [.5, 'pop', .5]]},
    // 22 — "Today, they live on almost every continent." globe
    {tpl:'pond', dur:2.8, in:'fade', scene:'globe', cam:[[0, [-6.4, 1.8, 6.6], [0, 0, 0], 40], [2.8, [4.4, .9, 7.8], [0, 0, 0], 38]], globe:{r0:1.2, spin:.55, d0:.2, dStep:.1}, things:[],
     sfx:[[.2, 'pop', .5], [.5, 'pop', .5], [.8, 'pop', .5], [1.1, 'pop', .5], [1.4, 'pop', .5], [1.7, 'pop', .5], [.05, 'whoosh', .6]]},
    // 23 — "What should he have done?"
    {tpl:'pond', dur:1.35, in:'fade', cam:[[0, [-3.6, 1.2, 15.8], [0, 1.3, 12.4], 44], [1.35, [2.6, 1.3, 15.2], [0, 1.3, 12.4], 40]],
     things:[mau(0, [[0, 'think', 'chin', 'hips']], {z:12.4})], sfx:[[.05, 'whoosh', .4]]},
    // 24 — "Call a rescue."
    {tpl:'pond', dur:1.0, in:'fade', cam:[[0, [-.1, 1.3, 18.4], [-.1, 1.2, 12.4], 48], [1, [-.1, 1.35, 16.4], [-.1, 1.25, 12.4], 42]], punch:[.05],
     things:[{t:'cast', who:'rescuer', x:.7, z:12.6, s:1, base:.14, beats:[[0, 'determined', 'hips', 'point'], [.6, 'happy', 'hips', 'point']]}, mau(-1.1, [[0, 'huh', 'hips', 'chin']], {z:12.9, s:.95})], sfx:[[.05, 'pop', .7]]},
    // 25 — "Or keep it for thirty years." calendar flips
    {tpl:'pond', dur:2.2, in:'fade', scene:'room', room:'tv', cam:[[0, [-1.2, 1.5, 6.6], [0, 1.1, -1.2], 44], [2.2, [1.2, 1.4, 5.8], [0, 1.1, -1.2], 40]],
     things:[{t:'calendar', x:-1.0, z:-1.6, y:.55, s:1.5, num:1, numTo:30, numDur:2.0}, mau(1.1, [[0, 'nope', 'hips', 'hips']], {z:-1.0, s:1}), {t:'turtle', kind:'slider', x:.1, z:-.6, s:.45, flip:false, brow:.2}],
     sfx:[[.05, 'whoosh', .5], [.3, 'tick', .6], [.5, 'tick', .6], [.7, 'tick', .6], [.9, 'tick', .6], [1.1, 'tick', .6], [1.3, 'tick', .6], [1.5, 'tick', .6], [1.7, 'tick', .6], [1.9, 'ding', .8]]},
    // 26 — "He didn't read that part." deadpan stare, slow zoom, hard end
    {tpl:'pond', dur:1.33, in:'fade', cam:[[0, [0, 1.4, 14.8], [0, 1.4, 12.4], 36], [1.33, [0, 1.42, 13.5], [0, 1.4, 12.4], 28]],
     things:[mau(0, [[0, 'smug', 'hips', 'hips'], [.5, 'nope', 'hips', 'hips']], {z:12.4})], sfx:[[.3, 'tick', .8]]},
  ],
});
