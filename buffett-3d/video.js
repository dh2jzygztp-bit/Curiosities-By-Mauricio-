// "You Are Warren Buffett" — 3D Rick style (flat 2D billboards in real Three.js worlds, camera always moving). v2: retention rebuild.
// ONLY Buffett is on screen, at every age (../Mauricio-New-Plantels/buffett.js, 6 → 96), inside TPL.life (../Mauricio-New-Plantels/life.js).
// v2 changes (from the review of v1):
//  - HOOK = the most surprising fact first ("99% of your wealth comes after you turn 50") with a hard zoom on him; "You are Warren Buffett" right after
//  - pace: 36 shots in ~46 s (a cut every ~1.3 s), medium shots and close-ups so he fills the frame; contact + cast shadows ground him in the 3D world
//  - sound never stops: synthesized clock bed (tick/tock + bass) under everything, a whoosh/tick on every cut, a "flip" on every date, "cash" on money
//  - stage title always fits the frame (screen.fit), bills fall at the sides, never over the letters · audio normalised to -14 LUFS
//  - last shot ends on frame 0's camera and pose → the Short loops
// TIMES: LINES holds an ESTIMATED length for each narration line (fast ElevenLabs pace, 0.22 s gaps). When voice.mp3 exists, put the real
//        [start, end] of each line in REAL (from tools/align.py) and every cut moves with it (cuts sit 0.08 s before a line's first word).
// Facts (re-check before publishing): born 30 Aug 1930, Omaha · first stock at 11 (3 shares of Cities Service preferred, $38) · paper routes as a teen ·
//   control of Berkshire Hathaway in 1965 · ~99% of his wealth came after 50 · same Omaha house since 1958 · McDonald's breakfast ≤ $3.17 ·
//   Giving Pledge · Greg Abel CEO from 1 Jan 2026 · Berkshire announced his death on 1 Dec 2026, at 96 · ~$158B (Bloomberg).
// Preview: ../Mauricio-New-Plantels/player.html?v=../buffett-3d/video.js
// Review:  cd ../Mauricio-New-Plantels && node tools/review.js ../buffett-3d/video.js out/rev && node tools/qa.js ../buffett-3d/video.js 0.2
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../buffett-3d/video.js --workers 4
const LINES = [
  ['99% of your wealth comes after you turn 50.', 3.0],
  ['You are Warren Buffett.', 1.3],
  ['It\'s 1930.', 1.1],
  ['You\'re born in Omaha, Nebraska.', 1.8],
  ['At eleven, you buy your first stock.', 2.0],
  ['You deliver newspapers and save every dollar.', 2.5],
  ['In 1965 you buy a dying textile mill: Berkshire Hathaway.', 3.8],
  ['And it makes you billions.', 1.4],
  ['Your secret? Patience.', 1.6],
  ['Buy great companies and hold forever.', 2.1],
  ['A mansion?', .8],
  ['!Nope.', .5, .3],
  ['The same house since 1958.', 2.1],
  ['Breakfast? A three-dollar McDonald\'s.', 2.2],
  ['And you promise to give away almost everything.', 2.4],
  ['At the end of 2025, you hand Berkshire to Greg Abel.', 3.3],
  ['In December 2026, you pass away at 96.', 2.9],
  ['The Oracle of Omaha.', 1.3],
  ['Worth 158 billion dollars.', 2.0],
  ['Rich is a number.', 1.2],
  ['What will you be remembered for?', 1.6],
];
const REAL = null;   // later: [[s, e], ...] per line from the recorded voice
const L = REAL ? LINES.map(([tx], i) => ({tx, s:REAL[i][0], e:REAL[i][1]}))
               : (() => { let t = .1; return LINES.map(([tx, d, gap = .22]) => { const o = {tx, s:+t.toFixed(3), e:+(t + d).toFixed(3)}; t += d + gap; return o; }); })();
const END = +(L[L.length - 1].e + .6).toFixed(3);
const at = (i, f = 0) => (i === 0 && f === 0) ? 0 : +(f === 0 ? L[i].s - .08 : L[i].s + f*(L[i].e - L[i].s)).toFixed(3);
const K = (D, p0, l0, f0, p1, l1, f1) => [[0, p0, l0, f0], [D, p1, l1, f1 ?? f0]];
const B = (x, z, age, beats, o = {}) => ({t:'buf', x, z, s:1, age, beats, hi:true, talk:true, ...o});
const badge = (text, at = .06) => ({text, at, x:.5, y:.085, size:58, bg:'#111111', fg:'#FFD23C', rot:0});
const tag = (text, at = .06, o = {}) => ({text, at, x:.5, y:.15, size:88, ...o});
const STAGE = (lines, o = {}) => ({scene:'stage', rain:.55, screen:{lines, size:300, fit:.3}, grade:'rgba(255,180,110,.2)', ...o});
const fly = (kind, at, dx) => ({t:kind, x:dx < 0 ? -.6 : .6, z:.1, base:1.25, baseTo:3.4, to:[dx < 0 ? dx - 1.0 : dx + 1.0, -4.2], at, toDur:1.0, arc:.9, at0:at, until:at + 1.0, s:.55, noBlob:true, ph:at*5});
const SH = []; const shot = (t0, fn) => SH.push([t0, fn]);
const CAM0 = [[0, 1.15, 3.9], [0, 1.0, 0], 42];   // frame 0 — the last shot ends exactly here (loop)

// ---------- 0  "99% of your wealth comes after you turn 50."
shot(at(0), D => ({...STAGE(['WARREN', 'BUFFETT']), cam:K(D, ...CAM0, [0, 1.48, 2.15], [0, 1.45, 0], 34),
  things:[B(0, 0, 66, [[0, 'smug', 'hips', 'relax'], [.45, 'grin', 'thumbs', 'relax']], {fit:false})],
  big:[[0, 1.35, '99%', '#FFD23C', .6]], shake:[.02], sfx:[[0, 'hit', .9], [0, 'boom', .5], [.02, 'whoosh', .8], [.35, 'cash', .7]]}));
shot(at(0, .5), D => ({...STAGE(['YOUR', 'WEALTH'], {rain:0}), screen:{lines:['YOUR', 'WEALTH'], size:300, fit:.22}, bars:{at:-.45, step:.1},
  cam:K(D, [-.1, 1.4, 6.4], [-.1, 2.0, -2.4], 42, [-.3, 1.5, 5.7], [-.1, 2.1, -2.4]),
  things:[B(-1.6, 1.6, 66, [[0, 'talk', 'relax', 'present'], [.6, 'smug', 'hips', 'present']])],
  tags:[tag('AFTER AGE 50', .12)], punch:[.12], punchK:.18, sfx:[[0, 'swish', .6], [.12, 'flip', .9]]}));
// ---------- 1  "You are Warren Buffett."
shot(at(1), D => ({...STAGE(['WARREN', 'BUFFETT']), cam:K(D, [.2, 2.0, 3.6], [0, 1.45, -2], 42, [-.15, 1.95, 3.2], [0, 1.45, -2]),
  things:[B(0, 0, 66, [[0, 'proud', 'hips', 'relax']])], punch:[0], sfx:[[0, 'swish', .6], [.1, 'hit', .5]]}));
// ---------- 2  "It's 1930."  — the screen flips to 1930 and he de-ages to 8 (done by 0.9 s, then > 1 s of aftermath)
shot(at(2), D => ({...STAGE(['WARREN', 'BUFFETT']), screen:{seq:[[0, ['WARREN', 'BUFFETT']], [.12, ['1930']]], size:300, fit:.3},
  cam:K(D, [0, 1.25, 3.6], [0, 1.15, 0], 42, [0, 1.0, 2.9], [0, .95, 0], 40),
  things:[B(0, 0, 66, [[0, 'wow', 'up', 'up'], [1.0, 'happy', 'relax', 'wave']], {ageTo:8, ageAt:.2, ageDur:.7})],
  flash:[[.18, .22, '#ffffff']], punch:[.18], shake:[.18], sfx:[[.12, 'flip', 1], [.18, 'whoosh', .8], [.95, 'ding', .5]]}));
// ---------- 3  "You're born in Omaha, Nebraska."  (sepia 1930)
shot(at(3, .35), D => ({scene:'street', time:'sepia', sign:['OMAHA', 'NEBRASKA'], cam:K(D, [3.4, 1.6, 4.6], [2.2, 1.9, -1], 42, [2.9, 1.3, 3.6], [1.9, 1.4, -1], 40),
  things:[B(1.5, .3, 6, [[0, 'happy', 'relax', 'wave'], [.5, 'grin', 'wave', 'relax']])], tags:[badge('1930 · OMAHA')], sfx:[[0, 'swish', .6], [.4, 'pop', .5]]}));
// ---------- 4  "At eleven, you buy your first stock."
shot(at(4), D => ({scene:'office', room:'ticker', cam:K(D, [.1, 3.3, 4.6], [0, 3.3, -5.8], 44, [0, 3.2, 3.4], [0, 3.2, -5.8], 42),
  tags:[badge('1941 · AGE 11', .04)], punch:[.04], sfx:[[.04, 'flip', 1]]}));
shot(at(4, .45), D => ({scene:'office', room:'ticker', cam:K(D, [-.4, 1.2, 1.4], [-1.0, 1.05, -1.6], 40, [-.6, 1.15, 1.0], [-1.0, 1.05, -1.6], 38),
  things:[B(-1.0, -1.6, 11, [[0, 'wow', 'pointHi', 'hold'], [.35, 'proud', 'hips', 'hold']], {hold:'cert'})], punch:[.35], sfx:[[0, 'swish', .6], [.35, 'cash', .9]]}));
// ---------- 5  "You deliver newspapers and save every dollar."  (dawn, the paperboy rides past)
shot(at(5), D => ({scene:'street', time:'dawn', cam:K(D, [-4.4, 1.2, 3.6], [-4.8, 1.0, .3], 40, [-1.3, 1.2, 3.4], [-1.9, 1.0, .3], 40),
  things:[B(-5, .3, 14, [[0, 'happy', 'bikeL', 'bikeR']], {to:[-1.5, .3], toDur:D, lin:true, bike:true})], tags:[badge('AGE 14')], sfx:[[0, 'swish', .6]]}));
shot(at(5, .55), D => { const bx = t => -1.5 + 2.5*t/D, coin = c0 => ({t:'coin', x:bx(c0) + .2, z:.3, base:2.0, baseTo:2.7, to:[bx(c0) + .2, .3], at:c0, toDur:.5, at0:c0, until:c0 + .6, s:.34, noBlob:true, ph:c0*3});
  return {scene:'street', time:'dawn', cam:K(D, [-1.0, 1.0, 2.9], [-1.3, 1.1, .3], 40, [1.0, 1.0, 2.8], [.8, 1.1, .3]),
    things:[B(-1.5, .3, 14, [[0, 'grin', 'bikeL', 'bikeR']], {to:[1.0, .3], toDur:D, lin:true, bike:true}), coin(.15), coin(.4), coin(.65)],
    sfx:[[0, 'swish', .5], [.15, 'pop', .6], [.4, 'pop', .6], [.65, 'cash', .9]]}; });
// ---------- 6  "In 1965 you buy a dying textile mill: Berkshire Hathaway."
shot(at(6), D => ({scene:'mill', exposure:1.25, cam:K(D, [-1.2, 1.3, 2.2], [-1.0, 1.25, -2], 42, [-.1, 1.3, 1.8], [-.2, 1.25, -2]),
  things:[B(-1.6, -2, 35, [[0, 'smug', 'relax', 'hold']], {hold:'key', to:[-.2, -2], toDur:D, walk:7})],
  count:{at:0, dur:.6, from:1941, to:1965, raw:true, size:140, y:.15}, tags:[badge('AGE 35')], sfx:[[0, 'flip', 1], [.05, 'swish', .5]]}));
shot(at(6, .35), D => ({scene:'mill', exposure:1.25, cam:K(D, [1.0, .45, 2.6], [.2, 3.0, -9], 46, [.7, .45, 2.2], [.2, 3.4, -9]),
  things:[B(0, -2, 35, [[0, 'proud', 'hips', 'hold']], {hold:'key'})], sfx:[[0, 'swish', .5], [.1, 'rumble', .6]]}));
shot(at(6, .72), D => ({scene:'mill', exposure:1.25, cam:K(D, [0, 1.9, 7.6], [0, 6.1, -9], 48, [0, 2.2, 10.4], [0, 6.5, -10], 48),
  things:[B(0, -2, 35, [[0, 'proud', 'hips', 'hold']], {hold:'key'})], punch:[.08], sfx:[[.08, 'stamp', 1]]}));
// ---------- 7  "And it makes you billions."  REVEAL
shot(at(7), D => ({scene:'vault', rain:1, bloom:1.5, cam:K(D, [0, 2.0, 6.5], [0, 1.7, -2], 46, [0, 1.6, 4.2], [0, 1.6, -2], 42),
  things:[B(0, -.5, 55, [[0, 'wow', 'up', 'up'], [.3, 'grin', 'up', 'up']])], tags:[badge('AGE 55')],
  big:[[.1, 1.1, 'BILLIONS', '#FFD23C']], flash:[[.1, .12, '#fff3c0']], punch:[.1], punchK:.2, shake:[.1], sfx:[[.1, 'boom', 1], [.1, 'hit', .8], [.2, 'cash', .9]]}));
shot(at(7, .55), D => ({scene:'vault', rain:1, rainBehind:true, bloom:1.5, cam:K(D, [.3, 1.75, 2.3], [0, 1.65, -.5], 40, [.15, 1.75, 1.9], [0, 1.7, -.5], 38),
  things:[B(0, -.5, 55, [[0, 'grin', 'up', 'up']], {fit:false})], sfx:[[0, 'swish', .5], [.3, 'ding', .5]]}));
// ---------- 8  "Your secret? Patience."  (the snowball starts small, far up the hill)
shot(at(8), D => ({scene:'hill', ball:{at:0, dur:D, r0:.3, r1:.33, z0:-16, z1:-15.4, x:1.2}, cam:K(D, [-.5, 1.0, 6.0], [-1.2, .6, 2], 42, [-.8, .9, 5.4], [-1.2, .6, 2], 40),
  things:[B(-1.2, 2, 45, [[0, 'think', 'chin', 'down']])], tags:[badge('AGE 45')], sfx:[[0, 'swish', .5], [0, 'wind', .5]]}));
shot(at(8, .5), D => ({scene:'hill', ball:{at:0, dur:D, r0:.35, r1:.55, z0:-14, z1:-10.5, x:1.2}, cam:K(D, [2.6, 2.9, -4.0], [1.2, 2.3, -12], 44, [2.4, 2.6, -5.0], [1.2, 2.0, -11], 42),
  tags:[tag('PATIENCE', .05, {size:110})], punch:[.05], sfx:[[.05, 'ding', .7]]}));
// ---------- 9  "Buy great companies and hold forever."  (it grows while he ages)
shot(at(9), D => ({scene:'hill', ball:{at:0, dur:D, r0:.6, r1:1.1, z0:-10.5, z1:-4, x:1.2}, cam:K(D, [.3, .7, 10.6], [0, .9, -2], 42, [.2, .5, 9.6], [0, .9, -1]),
  things:[B(-1.2, 2, 45, [[0, 'smug', 'relax', 'down']], {ageTo:55, ageAt:0, ageDur:D})], sfx:[[0, 'swish', .5], [.2, 'rumble', .5]]}));
shot(at(9, .55), D => ({scene:'hill', ball:{at:0, dur:D, r0:1.1, r1:1.6, z0:-4, z1:.2, x:1.2}, cam:K(D, [-.3, .6, 7.6], [0, .9, .5], 42, [-.4, .5, 7.0], [0, .9, .5]),
  things:[B(-1.2, 2, 55, [[0, 'smug', 'hips', 'thumbs']], {ageTo:62, ageAt:0, ageDur:D})], punch:[.3], sfx:[[0, 'rumble', .7], [.3, 'hit', .5]]}));
// ---------- 10  "A mansion?"   11  "Nope."  (hard cut: dark, red, still)
shot(at(10), D => ({scene:'street', time:'day', cam:K(D, [-29.9, 1.45, 5.0], [-33.6, 3.4, -6], 44, [-30.9, 1.45, 4.5], [-33.8, 3.4, -6], 42),
  things:[B(-30.8, .3, 70, [[0, 'wow', 'down', 'point']], {flip:true})], tags:[tag('MANSION?', .05)], punch:[.05], sfx:[[0, 'swish', .6], [.05, 'pop', .7]]}));
shot(at(11), D => ({scene:'street', time:'day', tint:'rgba(16,0,2,.62)', grade:'rgba(190,24,24,.5)', vig:.92, shake:[0],
  cam:[[0, [-30.75, 1.4, 3.3], [-30.8, 1.25, .3], 40], [.3, [-30.75, 1.4, 3.0], [-30.8, 1.25, .3], 38], [D, [-30.75, 1.4, 3.0], [-30.8, 1.25, .3], 38]],
  things:[B(-30.8, .3, 70, [[0, 'deadpan', 'hips', 'hips']], {flip:true, fit:false})], sfx:[[0, 'hit', 1], [0, 'boom', 1]]}));
// ---------- 12  "The same house since 1958."
shot(at(12), D => ({scene:'street', time:'day', cam:K(D, [2.2, 1.5, 3.6], [0, 1.8, -5], 42, [1.2, 1.5, 3.1], [0, 1.8, -5]),
  things:[B(0, -2.4, 80, [[0, 'happy', 'relax', 'wave']])], tags:[badge('AGE 80')], sfx:[[0, 'swish', .6]]}));
shot(at(12, .5), D => ({scene:'street', time:'day', cam:K(D, [-.8, 1.3, 1.4], [0, 1.15, -2.4], 40, [-.5, 1.3, 1.0], [0, 1.15, -2.4], 38),
  things:[B(0, -2.4, 80, [[0, 'proud', 'hips', 'thumbs']])], tags:[tag('SINCE 1958', .05)], punch:[.05], sfx:[[.05, 'flip', 1]]}));
// ---------- 13  "Breakfast? A three-dollar McDonald's."  (generic menu, no logos)
shot(at(13), D => ({scene:'diner', cam:K(D, [1.0, 3.75, 3.7], [1.0, 3.85, -5], 42, [1.0, 3.8, 3.1], [1.0, 3.85, -5]),
  things:[B(1.0, -.4, 88, [[0, 'happy', 'relax', 'hold']], {hold:'burger', fit:false})], sfx:[[0, 'swish', .6], [D*.75, 'cash', .9]]}));
shot(at(13, .55), D => ({scene:'diner', cam:K(D, [1.3, 1.5, 3.0], [1.0, 1.2, -.4], 40, [1.1, 1.5, 2.5], [1.0, 1.2, -.4], 38),
  things:[B(1.0, -.4, 88, [[0, 'grin', 'thumbs', 'hold']], {hold:'burger'})], tags:[badge('AGE 88'), tag('$3 BREAKFAST', .05)], punch:[.05], sfx:[[.05, 'ding', .6]]}));
// ---------- 14  "And you promise to give away almost everything."
shot(at(14), D => ({scene:'globe', cam:K(D, [2.4, 1.7, 4.8], [0, 2.0, -1.5], 44, [.6, 1.7, 4.6], [0, 2.0, -1.5]),
  things:[B(0, 0, 90, [[0, 'calm', 'give', 'give']]), fly('heart', .1, -1.2), fly('coin', .3, .9), fly('heart', .55, .3), fly('heart', .8, -.6)],
  tags:[badge('AGE 90')], sfx:[[0, 'swish', .6], [.1, 'pop', .5], [.55, 'pop', .5]]}));
shot(at(14, .5), D => ({scene:'globe', cam:K(D, [-1.0, 1.4, 3.0], [0, 1.35, 0], 40, [-.5, 1.4, 2.6], [0, 1.4, 0], 38),
  things:[B(0, 0, 90, [[0, 'happy', 'give', 'up']]), fly('heart', 0, 1.3), fly('coin', .25, -1.5), fly('heart', .5, .1)],
  tags:[tag('GIVING PLEDGE', .05)], punch:[.05], sfx:[[.05, 'ding', .7], [.25, 'pop', .5]]}));
// ---------- 15  "At the end of 2025, you hand Berkshire to Greg Abel."  (he tosses the keys out of frame, to his successor)
shot(at(15), D => ({scene:'office', room:'board', exposure:1.2, cam:K(D, [1.4, 1.9, 9.4], [0, 1.7, -2], 42, [.9, 1.8, 8.6], [0, 1.7, -2]),
  things:[B(-.1, 3.6, 95, [[0, 'calm', 'down', 'hold']], {hold:'key'})], count:{at:0, dur:.6, from:1965, to:2025, raw:true, size:140, y:.15},
  tags:[badge('AGE 95')], sfx:[[0, 'flip', 1], [.05, 'swish', .5]]}));
shot(at(15, .4), D => ({scene:'office', room:'board', exposure:1.2, cam:K(D, [.6, 1.45, 6.2], [-.1, 1.3, 3.6], 40, [.4, 1.45, 5.8], [-.1, 1.3, 3.6], 38),
  things:[B(-.1, 3.6, 95, [[0, 'calm', 'down', 'hold']], {hold:'key', fit:false})], sfx:[[0, 'swish', .5]]}));
shot(at(15, .66), D => ({scene:'office', room:'board', exposure:1.2, cam:K(D, [-.3, 1.5, 6.9], [-.1, 1.5, 3.6], 40, [-.1, 1.5, 6.5], [-.1, 1.5, 3.6]),
  things:[B(-.1, 3.6, 95, [[0, 'calm', 'down', 'hold'], [.1, 'happy', 'down', 'give'], [.6, 'proud', 'hips', 'down']], {hold:'key', holdUntil:.1}),
          {t:'key', x:.3, z:3.7, base:1.05, baseTo:1.5, to:[3.0, 5.2], at:.1, toDur:.45, arc:.5, spin:6, at0:.1, until:.55, s:.35, noBlob:true}],
  tags:[tag('NEW CEO: GREG ABEL', .2, {size:74})], sfx:[[.1, 'whoosh', .8], [.25, 'ding', .7]]}));
// ---------- 16  "In December 2026, you pass away at 96."  (sunset; he walks home, waves and fades; >1 s of empty street before the cut)
shot(at(16), D => ({scene:'street', time:'sunset', sway:.5, cam:K(D, [1.6, 1.35, 1.4], [1.2, 1.35, -2.4], 40, [1.3, 1.35, 1.0], [1.1, 1.35, -2.4]),
  things:[B(1.3, -2.4, 96, [[0, 'calm', 'down', 'cane']], {cane:true, to:[.8, -2.5], toDur:D, walk:3, flip:true}),
          {t:'cal', x:1.15, z:-2.6, base:2.0, s:.4, at0:.05, noBlob:true, month:'DECEMBER', day:null, year:2026}],
  tags:[badge('AGE 96')], sfx:[[.05, 'flip', .9], [0, 'wind', .4]]}));
shot(at(16, .3), D => ({scene:'street', time:'sunset', sway:.5, cam:K(D, [.9, 1.5, 1.0], [.6, 1.5, -3], 40, [.4, 1.9, 4.4], [.2, 2.0, -4], 42),
  things:[B(.8, -2.5, 96, [[0, 'calm', 'down', 'cane'], [.15, 'happy', 'wave', 'cane']], {cane:true, flip:true, op:1, opTo:0, opAt:.55, opDur:.6})],
  sfx:[[0, 'wind', .4], [.55, 'ding', .35]]}));
// ---------- 17  "The Oracle of Omaha."   18  "Worth 158 billion dollars."
shot(at(17), D => ({scene:'gallery', cam:K(D, [2.6, 2.75, 3.2], [.6, 2.3, -3.5], 46, [2.0, 2.7, 3.4], [.3, 2.2, -3], 41),
  things:[B(1.5, -.8, 11, [[0, 'wow', 'down', 'down']], {look:[-.5, -.8]})], sfx:[[0, 'swish', .6]]}));
shot(at(18), D => ({scene:'gallery', cam:K(D, [.2, 3.85, 1.6], [0, 3.95, -4], 42, [.1, 3.85, 1.2], [0, 3.9, -4]),
  count:{at:.05, dur:D*.8, from:0, to:158, prefix:'$', suffix:' BILLION', raw:true, size:120, y:.14}, sfx:[[.05, 'flip', 1], [D*.85, 'cash', 1]]}));
shot(at(18, .55), D => ({scene:'gallery', cam:K(D, [.3, 1.7, 4.8], [.3, 1.9, -3], 42, [.15, 1.6, 4.4], [.15, 1.9, -3]),
  things:[B(1.5, -.8, 11, [[0, 'happy', 'down', 'thumbs']], {look:[-.5, -.8]})], count:{at:0, dur:.01, from:158, to:158, prefix:'$', suffix:' BILLION', raw:true, size:120, y:.14},
  sfx:[[0, 'swish', .5]]}));
// ---------- 19  "Rich is a number."   20  "What will you be remembered for?"  → pulls back to frame 0 (loop)
shot(at(19), D => ({...STAGE(['$158B']), screen:{lines:['$158B'], size:190, fit:.26}, cam:K(D, [0, 1.35, 2.8], [0, 1.62, 0], 42, [0, 1.35, 2.5], [0, 1.62, 0], 40),
  things:[B(0, 0, 66, [[0, 'calm', 'down', 'down']], {fit:false})], sfx:[[0, 'swish', .5]]}));
shot(at(20), D => ({...STAGE(['WARREN', 'BUFFETT']), cam:[[0, [0, 1.3, 2.6], [0, 1.55, 0], 40], [D, ...CAM0]],
  things:[B(0, 0, 66, [[0, 'calm', 'down', 'down'], [Math.max(.2, D - .9), 'smug', 'hips', 'relax']], {fit:false})], sfx:[[0, 'whoosh', .4]]}));

VIDEO({
  title: 'You Are Warren Buffett (3D)',
  total: END,
  noFade: true,
  bed: 'clock', bedVol: .3,
  // voice: 'voice.mp3', env: 'voice_env.js',
  captionStyle: {mode:'ricks', y:1520, size:88, red:['99', 'buffett', '1930', 'omaha', 'eleven', 'stock', 'dollar', '1965', 'hathaway', 'billions', 'patience', 'forever',
                                                 'mansion', '1958', 'threedollar', 'everything', 'abel', '2026', '96', 'oracle', '158', 'remembered']},
  captions: L.map(l => [l.s, l.e, l.tx]),
  shots: SH.map(([t0, fn], i) => { const dur = +((i + 1 < SH.length ? SH[i + 1][0] : END) - t0).toFixed(3); return {tpl:'life', in:'cut', dur, ...fn(dur)}; }),
});
