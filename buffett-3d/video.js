// "You Are Warren Buffett" — 3D Rick style (Ricks Clips look: flat 2D billboards in a real Three.js world, camera always moving).
// ONLY Buffett is on screen, at every age (BUF rig in ../Mauricio-New-Plantels/buffett.js, 6 → 96), inside the new TPL.life worlds (../Mauricio-New-Plantels/life.js).
// Second person from the first word ("You are Warren Buffett") to the last question.
// Retention rules (../Mauricio-New-Plantels/docs/ESTILO-3D-RICK.md):
//  - frame 0 = action already running: fast push-in on the stage, money raining, then time rewinds (screen 1930, Buffett de-ages to 8) — one shot for the first 3.2 s, no fade
//  - REVEAL "BILLIONS" in the vault (coin mountains taller than him) · "Nope." = hard cut to a DARK red shot + hit + giant word + still pause
//  - no cut during an action (≥ 0.85 s of aftermath) · captions at y 1520, 1–3 words, key words RED
//  - last shot ends on EXACTLY frame 0 (same stage, same pose, same camera) → the Short loops
// TIMES: estimated for a voice at ~2.4 words/s (no voice yet). When voice.mp3 exists: tools/align.py → tools/caps.py, then move the cut times in A.
// Facts: born 30 Aug 1930, Omaha · first stock at 11 (3 shares of Cities Service preferred, $38) · paper routes as a teen · took control of Berkshire Hathaway in 1965 ·
//        ~99 % of his wealth came after 50 · same Omaha house since 1958 · McDonald's breakfast under $3.17 · Giving Pledge · Greg Abel CEO from 1 Jan 2026 ·
//        died 1 Dec 2026 at 96, ~$158B (Bloomberg). Re-check before publishing.
// Preview: ../Mauricio-New-Plantels/player.html?v=../buffett-3d/video.js
// Review:  cd ../Mauricio-New-Plantels && node tools/review.js ../buffett-3d/video.js out/rev && node tools/qa.js ../buffett-3d/video.js 0.2
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../buffett-3d/video.js --workers 4
const A = {hook:0, born:3.2, stock:6.0, paper:8.9, mill:12.1, bill:16.6, bars:19.0, hill:22.6, mansion:27.0, nope:28.3, house:29.6,
           diner:32.3, give:35.0, abel:38.0, death:41.6, oracle:45.6, loop:49.0, end:52.8};
const KEYS = Object.keys(A);
const d = k => +(A[KEYS[KEYS.indexOf(k) + 1]] - A[k]).toFixed(3);
const B = (x, z, age, beats, o = {}) => ({t:'buf', x, z, s:1, age, beats, hi:true, talk:true, ...o});
const badge = (text, at = .12) => ({text, at, x:.5, y:.085, size:58, bg:'#111111', fg:'#FFD23C', rot:0});
const CAM0 = [[0, [0, 2.6, 9.5], [0, 2.4, -3], 44], [1.3, [0, 1.6, 5.2], [0, 1.5, -2], 42], [3.2, [0, 1.3, 4.3], [0, 1.25, -1], 40]];
const STAGE0 = {tpl:'life', scene:'stage', rain:.55, screen:{lines:['WARREN', 'BUFFETT'], size:300}, grade:'rgba(255,180,110,.2)'};
// paperboy: x along the sidewalk over the shot
const PX0 = -7, PX1 = 1.5, px = t => PX0 + (PX1 - PX0)*t/d('paper');
const coin = (at, o = {}) => ({t:'coin', x:px(at) + .2, z:.3, base:2.0, baseTo:2.7, to:[px(at) + .2, .3], at, toDur:.6, at0:at, until:at + .75, s:.32, noBlob:true, ph:at*3, ...o});
const fly = (kind, at, dx, o = {}) => ({t:kind, x:.25, z:.1, base:1.25, baseTo:3.2, to:[dx, -4.2], at, toDur:1.05, arc:.9, at0:at, until:at + 1.05, s:.55, noBlob:true, ph:at*5, ...o});

VIDEO({
  title: 'You Are Warren Buffett (3D)',
  total: A.end,
  noFade: true,
  // voice: 'voice.mp3', env: 'voice_env.js',
  captionStyle: {mode:'ricks', y:1520, size:88, red:['buffett', '1930', 'omaha', 'eleven', 'stock', 'dollar', 'hathaway', 'billions', '99', 'patience', 'forever',
                                                 'mansion', '1958', 'threedollar', 'everything', 'abel', '96', 'oracle', '158', 'remembered']},
  captions: [
    [0.10, 1.40, 'You are Warren Buffett.'],
    [1.55, 2.35, 'It\'s 1930.'],
    [3.30, 5.60, 'You are born in Omaha, Nebraska.'],
    [6.10, 8.50, 'At eleven, you buy your first stock.'],
    [9.00, 11.80, 'You deliver newspapers and save every dollar.'],
    [12.20, 16.20, 'In 1965 you take over a dying textile mill: Berkshire Hathaway.'],
    [16.70, 18.60, 'And it makes you billions.'],
    [19.10, 22.20, '99% of your wealth comes after you turn 50.'],
    [22.70, 26.60, 'Your secret? Patience. Buy great companies and hold forever.'],
    [27.10, 28.10, 'A mansion?'],
    [28.35, 29.10, '!Nope.'],
    [29.70, 32.00, 'The same house since 1958.'],
    [32.40, 34.70, 'Breakfast? A three-dollar McDonald\'s.'],
    [35.10, 37.70, 'And you promise to give away almost everything.'],
    [38.10, 41.30, 'At the end of 2025, you hand Berkshire to Greg Abel.'],
    [41.70, 45.00, 'On December 1st, 2026, you pass away at 96.'],
    [45.70, 48.70, 'The Oracle of Omaha. Worth 158 billion dollars.'],
    [49.10, 52.50, 'Rich is a number. What will you be remembered for?'],
  ],
  shots: [
    // 1 HOOK — frame 0: the camera is already rushing in on Buffett (66) under the spotlight, money raining. "It's 1930": the screen flips to 1930 and he de-ages to a kid of 8.
    {...STAGE0, dur:d('hook'), cam:CAM0, punch:[0, 1.5], shake:[1.5], flash:[[1.5, .22, '#ffffff']],
     screen:{seq:[[0, ['WARREN', 'BUFFETT']], [1.45, ['1930']]], size:300},
     things:[B(0, 0, 66, [[0, 'smug', 'hips', 'relax'], [1.5, 'wow', 'up', 'up'], [2.35, 'happy', 'relax', 'wave']], {ageTo:8, ageAt:1.5, ageDur:.75})],
     sfx:[[0, 'hit', .9], [.02, 'whoosh', .7], [1.1, 'riser', .5], [1.5, 'whoosh', .9], [2.3, 'ding', .6]]},
    // 2 "You are born in Omaha, Nebraska." — sepia 1930 street, crane down from the treetops to the kid (6) by the OMAHA sign
    {tpl:'life', scene:'street', time:'sepia', dur:d('born'), in:'cut', sign:['OMAHA', 'NEBRASKA'],
     cam:[[0, [6.5, 8.5, 13], [1.6, 2.4, -3], 44], [1.6, [3.6, 2.2, 7.0], [1.8, 1.9, -2], 40], [2.8, [3.3, 1.9, 6.2], [1.9, 1.8, -2], 40]],
     things:[B(1.5, .3, 6, [[0, 'happy', 'relax', 'wave'], [1.4, 'grin', 'wave', 'relax']])], tags:[badge('1930 · OMAHA')],
     sfx:[[0, 'whoosh', .6], [1.5, 'pop', .5]]},
    // 3 "At eleven, you buy your first stock." — stock room, ticker board scrolling, the kid (11) shows his certificate
    {tpl:'life', scene:'office', room:'ticker', dur:d('stock'), in:'cut',
     cam:[[0, [.2, 3.3, 5.2], [0, 3.3, -5.8], 44], [1.2, [-.2, 2.0, 3.9], [-.6, 1.7, -2], 40], [2.9, [-.3, 1.7, 3.3], [-.8, 1.5, -2], 38]],
     things:[B(-1.0, -1.6, 11, [[0, 'wow', 'pointHi', 'hold'], [1.4, 'proud', 'hips', 'hold']], {hold:'cert'})], tags:[badge('AGE 11')], punch:[1.4],
     sfx:[[0, 'whoosh', .5], [1.4, 'ding', .8]]},
    // 4 "You deliver newspapers and save every dollar." — dawn, the paperboy (14) rides along the sidewalk, coins pop over his head
    {tpl:'life', scene:'street', time:'dawn', dur:d('paper'), in:'cut', sign:['OMAHA', 'NEBRASKA'],
     cam:[[0, [-6.2, 1.4, 5.8], [-6.6, 1.1, .3], 40], [3.2, [1.9, 1.5, 5.4], [1.3, 1.1, .3], 40]],
     things:[B(PX0, .3, 14, [[0, 'happy', 'bikeL', 'bikeR'], [1.7, 'grin', 'bikeL', 'bikeR']], {to:[PX1, .3], toDur:d('paper'), lin:true, bike:true}),
             coin(1.7), coin(2.1), coin(2.5)], tags:[badge('AGE 14')],
     sfx:[[0, 'whoosh', .5], [1.7, 'pop', .6], [2.1, 'pop', .6], [2.5, 'pop', .7]]},
    // 5 "In 1965 you take over a dying textile mill: Berkshire Hathaway." — dusk, Buffett (35) walks in with the key, crane up to the neon sign
    {tpl:'life', scene:'mill', dur:d('mill'), in:'cut', exposure:1.25,
     cam:[[0, [-3.4, .9, 4.4], [-1.4, 3.4, -9], 46], [2.2, [-.4, 1.4, 6.0], [0, 2.6, -6], 44], [4.5, [0, 1.6, 11.0], [0, 6.0, -10], 48]],
     things:[B(-3.0, -2, 35, [[0, 'smug', 'relax', 'hold'], [1.9, 'proud', 'hips', 'hold']], {hold:'key', to:[0, -2], toDur:1.8, walk:7})], tags:[badge('1965 · AGE 35')],
     sfx:[[0, 'whoosh', .5], [2.9, 'riser', .5], [3.5, 'stamp', .9]]},
    // 6 REVEAL "And it makes you billions." — the vault: coin mountains taller than him, money raining, Buffett (55) arms up
    {tpl:'life', scene:'vault', dur:d('bill'), in:'cut', rain:1, bloom:1.5,
     cam:[[0, [0, 2.4, 9.2], [0, 2.0, -3], 46], [.5, [0, 1.6, 5.4], [0, 1.6, -2], 42], [2.4, [.4, 1.4, 4.7], [0, 1.6, -2], 40]],
     things:[B(0, -.5, 55, [[0, 'wow', 'up', 'up'], [.4, 'grin', 'up', 'up']])], tags:[badge('AGE 55')],
     flash:[[.25, .12, '#fff3c0']], punch:[.25], shake:[.25], big:[[.25, 1.25, 'BILLIONS', '#FFD23C']],
     sfx:[[0, 'whoosh', .6], [.25, 'boom', 1], [.25, 'hit', .8], [.6, 'ding', .6]]},
    // 7 "99% of your wealth comes after you turn 50." — the stage, 3D bars by age grow; the gold ones (after 50) explode
    {...STAGE0, dur:d('bars'), in:'cut', rain:0, screen:{lines:['YOUR', 'WEALTH'], size:300}, bars:{at:.6, step:.2},
     cam:[[0, [1.6, 1.4, 8.4], [.6, 2.2, -2.4], 44], [3.6, [.4, 1.7, 7.6], [.5, 2.4, -2.4], 42]],
     things:[B(-1.1, 1.6, 66, [[0, 'talk', 'relax', 'present'], [2.0, 'smug', 'hips', 'present']])],
     big:[[.05, 1.0, '99%', '#FFD23C']], tags:[{text:'AFTER AGE 50', at:2.2, x:.5, y:.16, size:80}],
     sfx:[[0, 'hit', .7], [.6, 'tick', .5], [1.4, 'riser', .5], [2.2, 'ding', .8]]},
    // 8 "Your secret? Patience. Buy great companies and hold forever." — the snowy hill: a $ snowball rolls down and grows; he ages 45 → 62 while it grows
    {tpl:'life', scene:'hill', dur:d('hill'), in:'cut', ball:{at:0, dur:d('hill'), r0:.3, r1:1.5, z0:-16, z1:.2, x:1.2},
     cam:[[0, [.4, .6, 11.6], [0, .8, -3], 42], [4.4, [.2, .4, 10.6], [0, .8, -1], 42]],
     things:[B(-1.2, 2, 45, [[0, 'think', 'chin', 'down'], [2.2, 'smug', 'hips', 'thumbs']], {ageTo:62, ageAt:.5, ageDur:3.6})],
     tags:[{text:'PATIENCE', at:1.0, x:.5, y:.12, size:96}],
     sfx:[[0, 'wind', .4], [1.0, 'ding', .6], [2.4, 'rumble', .6]]},
    // 9 "A mansion?" — the rich side of the street: columns, gold gate; Buffett (70) points at it
    {tpl:'life', scene:'street', time:'day', dur:d('mansion'), in:'cut',
     cam:[[0, [-29.6, 1.5, 6.4], [-34, 3.6, -6], 44], [1.3, [-31.0, 1.5, 5.6], [-34, 3.6, -6], 42]],
     things:[B(-30.8, .3, 70, [[0, 'wow', 'down', 'point']], {flip:true})], tags:[{text:'MANSION?', at:.15, x:.5, y:.12, size:96}],
     sfx:[[0, 'whoosh', .5], [.15, 'pop', .6]]},
    // 10 "Nope." — HARD CUT: same spot, dark and red, deadpan Buffett, hit + boom, giant word, the camera stops at .45 s
    {tpl:'life', scene:'street', time:'day', dur:d('nope'), in:'cut', tint:'rgba(16,0,2,.62)', grade:'rgba(190,24,24,.5)', vig:.92, punch:[0], shake:[0],
     cam:[[0, [-30.7, 1.45, 3.9], [-30.8, 1.2, .3], 40], [.45, [-30.7, 1.42, 3.6], [-30.8, 1.2, .3], 38], [1.3, [-30.7, 1.42, 3.6], [-30.8, 1.2, .3], 38]],
     things:[B(-30.8, .3, 70, [[0, 'deadpan', 'hips', 'hips']], {flip:true})],
     sfx:[[0, 'hit', 1], [0, 'boom', 1]]},
    // 11 "The same house since 1958." — his modest house, Buffett (80) waves from the front path
    {tpl:'life', scene:'street', time:'day', dur:d('house'), in:'cut',
     cam:[[0, [2.6, 1.5, 3.8], [0, 2.0, -5], 42], [2.7, [-2.0, 1.5, 3.6], [0, 2.0, -5], 42]],
     things:[B(0, -2.4, 80, [[0, 'happy', 'relax', 'wave'], [1.2, 'proud', 'hips', 'thumbs']])],
     tags:[badge('AGE 80'), {text:'SINCE 1958', at:1.0, x:.5, y:.16, size:90}],
     sfx:[[0, 'whoosh', .5], [1.0, 'ding', .7]]},
    // 12 "Breakfast? A three-dollar McDonald's." — the diner: the menu (generic, no logos) with the price circled, then Buffett (88) with his breakfast
    {tpl:'life', scene:'diner', dur:d('diner'), in:'cut',
     cam:[[0, [1.0, 3.5, 4.2], [1.0, 3.8, -5], 42], [1.1, [1.0, 1.9, 4.4], [1.0, 1.6, -2], 40], [2.7, [.9, 1.6, 3.9], [.9, 1.5, -2], 38]],
     things:[B(1.0, -.4, 88, [[0, 'happy', 'relax', 'hold'], [1.3, 'grin', 'thumbs', 'hold']], {hold:'burger'})],
     tags:[badge('AGE 88'), {text:'$3 BREAKFAST', at:1.3, x:.5, y:.16, size:90}],
     sfx:[[0, 'whoosh', .5], [1.3, 'ding', .8]]},
    // 13 "And you promise to give away almost everything." — space: Buffett (90) on a platform under the Earth, hearts and coins fly from his hands to the world
    {tpl:'life', scene:'globe', dur:d('give'), in:'cut',
     cam:[[0, [3.6, 1.8, 6.6], [0, 2.4, -2], 44], [3.0, [-3.3, 1.6, 6.4], [0, 2.4, -2], 44]],
     things:[B(0, 0, 90, [[0, 'calm', 'give', 'give'], [1.6, 'happy', 'give', 'up']]),
             fly('heart', .5, -1.2), fly('coin', .8, .9), fly('heart', 1.1, .3), fly('coin', 1.4, -.6), fly('heart', 1.7, 1.3), fly('heart', 2.0, -1.5), fly('coin', 2.2, .1)],
     tags:[badge('AGE 90'), {text:'GIVING PLEDGE', at:1.6, x:.5, y:.16, size:84}],
     sfx:[[0, 'whoosh', .5], [.5, 'pop', .5], [1.1, 'pop', .5], [1.7, 'pop', .5], [1.6, 'ding', .7]]},
    // 14 "At the end of 2025, you hand Berkshire to Greg Abel." — boardroom at sunset, Buffett (95) tosses the keys out of frame (to his successor, off screen)
    {tpl:'life', scene:'office', room:'board', dur:d('abel'), in:'cut', exposure:1.2,
     cam:[[0, [1.4, 1.8, 8.9], [0, 1.7, -2], 42], [3.6, [.6, 1.6, 7.8], [0, 1.7, -2], 40]],
     things:[B(-.1, 3.6, 95, [[0, 'calm', 'down', 'hold'], [1.9, 'happy', 'down', 'give'], [2.7, 'proud', 'hips', 'down']], {hold:'key', holdUntil:1.9}),
             {t:'key', x:.3, z:3.7, base:1.05, baseTo:1.5, to:[3.6, 5.2], at:1.9, toDur:.8, arc:.7, spin:6, at0:1.9, until:2.7, s:.35, noBlob:true}],
     tags:[badge('2025 · AGE 95'), {text:'NEW CEO: GREG ABEL', at:2.3, x:.5, y:.16, size:76}],
     sfx:[[0, 'whoosh', .5], [1.9, 'whoosh', .8], [2.3, 'ding', .7]]},
    // 15 "On December 1st, 2026, you pass away at 96." — sunset at the house: Buffett (96, cane) walks home, waves, and fades. 1 s of empty street before the cut.
    {tpl:'life', scene:'street', time:'sunset', dur:d('death'), in:'cut', sway:.5,
     cam:[[0, [.7, 1.4, 3.8], [.3, 1.3, -3], 40], [4.0, [.2, 1.9, 7.8], [0, 2.2, -4], 42]],
     things:[B(1.3, -2.4, 96, [[0, 'calm', 'down', 'cane'], [1.8, 'happy', 'wave', 'cane']], {cane:true, to:[.2, -2.6], toDur:1.7, walk:3, flip:true, op:1, opTo:0, opAt:2.3, opDur:.7}),
             {t:'cal', x:-.7, z:-2.2, base:2.3, s:.5, at0:.4, until:2.6, noBlob:true, month:'DECEMBER', day:1, year:2026}],
     tags:[badge('DEC 1, 2026 · AGE 96')],
     sfx:[[0, 'wind', .3], [.4, 'tick', .6], [2.3, 'ding', .4]]},
    // 16 "The Oracle of Omaha. Worth 158 billion dollars." — the museum of his life: portraits at every age; the kid (11) looks up at the big one
    {tpl:'life', scene:'gallery', dur:d('oracle'), in:'cut',
     cam:[[0, [5.6, 2.5, 3.8], [4.0, 2.8, -4], 42], [3.4, [.9, 2.0, 5.2], [0, 2.4, -3], 42]],
     things:[B(1.5, -.8, 11, [[0, 'wow', 'down', 'down'], [1.8, 'happy', 'down', 'thumbs']], {look:[-.5, -.8]})],
     count:{at:1.3, dur:1.2, from:0, to:158, prefix:'$', suffix:' BILLION', raw:true, size:120, y:.14},
     sfx:[[0, 'whoosh', .5], [1.3, 'riser', .5], [2.5, 'stamp', .9]]},
    // 17 LOOP — "Rich is a number. What will you be remembered for?" — back on the stage; the camera pulls back and lands EXACTLY on frame 0
    {...STAGE0, dur:d('loop'), in:'cut',
     cam:[[0, [0, 1.4, 3.8], [0, 1.3, -1], 38], [d('loop'), CAM0[0][1], CAM0[0][2], CAM0[0][3]]],
     things:[B(0, 0, 66, [[0, 'calm', 'down', 'down'], [1.7, 'smug', 'hips', 'relax']])],
     sfx:[[0, 'whoosh', .4], [1.7, 'tick', .5]]},
  ],
});
