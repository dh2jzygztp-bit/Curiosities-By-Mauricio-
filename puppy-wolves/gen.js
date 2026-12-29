// gen.js: builds video.js for "Your Puppy Just Called the Wolves" from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/pup2d-scenes.js (drawings: pup2d-art.js, pup2d-sets.js); they read the times from window.PWX. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
// the 32 sentences ("..." does not end one): s[n - 1] = [[start, end, word], …]
const s = [[]]; for (const [a, b, w] of words){ s[s.length - 1].push([a, b, norm(w)]); if (/[.?!]$/.test(w) && !/\.\.\.$/.test(w)) s.push([]); } s.pop();
if (s.length !== 32) throw new Error('32 sentences expected, not ' + s.length);
// A(sentence, 'word') = when it starts · E(…) = when it ends · T0(n) = when the sentence starts
const find = (n, w) => { const q = s[n - 1].find(x => x[2] === w); if (!q) throw new Error(`"${w}" is not in sentence ${n}`); return q; }, A = (n, w) => find(n, w)[0], E = (n, w) => find(n, w)[1], T0 = n => s[n - 1][0][0];
const TAIL = .5, LOOP = +(E(32, 'pee') + TAIL).toFixed(2), TOTAL = +(LOOP + .34).toFixed(2);
// [scene, start]
const shots = [['pwOpen', 0], ['pwIn', T0(2)], ['pwLick', T0(3)], ['pwCustody', T0(4)], ['pwCase', T0(5)], ['pwAlone', T0(6)], ['pwNight', T0(7)], ['pwHowl', T0(8)], ['pwMeans', T0(9)], ['pwIgnore', T0(10)], ['pwCame', T0(11)], ['pwSitter', T0(12)], ['pwNotDish', T0(13)], ['pwPhoto', T0(14)],
  ['pwSneak', T0(15)], ['pwDens', A(15, 'into')], ['pwRub', T0(16)], ['pwSmell', A(16, 'so')], ['pwMom', T0(17)], ['pwKeeps', A(17, 'and')], ['pwPug', T0(18)], ['pwHalf', T0(19)], ['pwTug', T0(20)], ['pwStairs', T0(21)], ['pwPillow', T0(22)], ['pwSock', T0(23)], ['pwFaint', T0(24)], ['pwNo', T0(25)], ['pwGrab', T0(26)], ['pwPee', A(26, 'and')],
  ['pwAgain', T0(27)], ['pwFamily', T0(28)], ['pwClosed', T0(29)], ['pwAsleep', T0(30)], ['pwMove', T0(31)], ['pwOh', T0(32)], ['pwLoop', LOOP]].map(([n, t]) => [n, t - (t ? .02 : 0)]);
// captions: one word at a time; short words join the next one; yellow = the words that matter
const HOT = new Set("puppy wolves kitchen eat custody case left alone dishwasher night howled wolf where everybody ignored came hunting babysitter adopted scientists sneak zoo wild dens rub pee family mom home keeps all alaska pug second half bedroom sniff pillow socks faints no grab grabs pees everywhere again smell smells closed asleep nobody move".split(' ')), JOIN = new Set('a an the in to of so and on for is'.split(' '));
const W = words.map(([a, b, w]) => [a, b, w]), caps = [], hot = q => HOT.has(norm(q)) || /^(YOUR|YOU)$/.test(q); for (let i = 0; i < W.length; i++){ let [a, b, w] = W[i], txt; const n = W[i + 1], pair = n && !/[.,:?]$/.test(w) && JOIN.has(norm(w)) && !JOIN.has(norm(n[2])) && (w + n[2]).length < 15; if (pair){ txt = w + '~' + n[2]; b = n[1]; i++; if (hot(n[2])) txt = `*${txt}*`; } else txt = hot(w) ? `*${w}*` : w; caps.push([a, b, txt]); }   // ~ = two words shown together
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : LOOP; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0; caps.push([LOOP, TOTAL, '~']);   // '~' = nothing on screen: the loop shows no words
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const n = (from, to, step, k, g) => { for (let t = from; t < to - .01; t += step) add(t, k, g); }, dur = (x, y) => +Math.max(.12, y - x).toFixed(2);
// 1. the window, the puppy · 2. a wolf in every cupboard
add(0, 'glass', 1.1); add(0, 'boom', .5); add(0, 'hit', .45); add(0, 'awoo', .3, .5); add(.3, 'stamp', .5); add(E(1, 'wolves') + .04, 'boing', .3);
for (const [i, h] of [T0(2) + .01, T0(2) + .13, T0(2) + .25, A(2, 'kitchen') - .04].entries()){ add(h, 'pop', .5 + .08*i); add(h, 'stamp', .3); } add(E(2, 'kitchen') + .02, 'gasp', .7, .26); add(E(2, 'kitchen') + .08, 'crunch', .5);
// 3. eat him?... a lick · 4. custody · 5. the photos
add(T0(3), 'whoosh', .5, .4); add(A(3, 'eat') - .02, 'squish', .4, .14); add(E(3, 'him') - .06, 'lick', 1.3, .34); add(E(3, 'him') + .1, 'boing', .4);
add(T0(4) + .06, 'shing', .3); add(A(4, 'want') - .04, 'whoosh', .35, .2); add(A(4, 'custody') + .05, 'stamp', 1.2); add(A(4, 'custody') + .05, 'boom', .9); add(E(4, 'custody') + .02, 'yap', .35);
add(T0(5) - .02, 'whoosh', .4, .16); add(T0(5) + .17, 'stamp', .7); add(A(5, 'have') + .08, 'stamp', .8); add(A(5, 'case') + .1, 'stamp', 1.2); add(A(5, 'case') + .1, 'boom', .6); add(E(5, 'case') + .02, 'shutter', .5); n(E(5, 'case') + .06, T0(6) - .02, .12, 'tick', .6);
// 6. alone with a dishwasher · 7. on night one · 8. he howled
add(T0(6), 'night', .5, dur(T0(6), T0(7))); add(A(6, 'alone') - .16, 'creak', .4, .2); add(A(6, 'alone') + .02, 'stamp', 1.0); add(A(6, 'alone') + .02, 'boom', .5); add(A(6, 'dishwasher') + .06, 'beep', .5); add(E(6, 'dishwasher') + .02, 'yap', .45);
add(T0(7), 'night', 1.0, dur(T0(7), A(8, 'howled'))); add(T0(7) + .04, 'musicbox', .5, 1.0); add(E(7, 'one') + .04, 'awoo', .14, .22);
add(T0(8), 'gasp', .7, .34); add(A(8, 'howled') - .02, 'awoo', 1.0, .62); add(A(8, 'howled'), 'boom', .8); add(E(8, 'howled') - .02, 'glass', .5); add(A(8, 'howled') + .02, 'rumble', .7, .55); add(E(8, 'howled') + .08, 'boing', .3);
// 9. where is everybody? · 10. you ignored it · 11. everybody else came
add(T0(9) - .02, 'whoosh', .7, .75); add(T0(9), 'awoo', .3, .5); add(E(9, 'means') - .02, 'pop', .5); for (let i = 0; i < 9; i++) add(A(9, 'everybody') + .03*i, 'pop', .22 + .02*i); add(E(9, 'everybody') - .04, 'howl', .55, .42);
for (const h of [.1, .22, .34]) add(T0(10) + h, 'scrape', .36, .1); add(T0(10), 'snore', .35, .5); add(E(10, 'it') - .08, 'whoosh', .3, .2);
add(T0(11) - .02, 'skitter', .9, 1.2); add(T0(11) - .02, 'rumble', .9, 1.2); add(T0(11), 'howl', .22, .5); add(E(11, 'else') + .01, 'yap', .5); add(A(11, 'came') + .04, 'moo', .9, .5); add(E(11, 'came') + .04, 'ding', .3);
// 12. the babysitter · 13. not a dishwasher · 14. adopted before
for (const h of [.06, .32, .6]) add(T0(12) + h, 'whoosh', .4, .2); add(T0(12), 'skitter', .5, .85); for (const [i, h] of [-.1, .02, .13, .24, .36].entries()){ add(A(12, 'babysitter') + h, 'yap', .3 + .04*i); add(A(12, 'babysitter') + h, 'pop', .25); } add(E(12, 'babysitter') + .06, 'squish', .4, .16);
add(E(13, 'not') + .02, 'tick', .5); add(A(13, 'dishwasher') + .16, 'beep', .5); add(E(13, 'dishwasher') + .04, 'boing', .45);
add(T0(14), 'whoosh', .3, .18); add(A(14, 'adopted') - .02, 'tick', .7); for (const h of [-.06, .01, .08]) add(A(14, 'before') + h, 'tick', .7); add(E(14, 'before') + .02, 'ding', .35);
// 15. the scientists in the bushes · in the den · 16. pee · like family
for (let i = 0; i < 6; i++) add(T0(15) + .06 + .07*i, 'pop', .2); n(T0(15) + .2, A(15, 'scientists') - .16, .242, 'tick', .8); add(A(15, 'scientists') - .08, 'whoosh', .5, .24); add(A(15, 'scientists') + .1, 'boing', .25); n(A(15, 'sneak'), A(15, 'pups') - .04, .143, 'tick', .8); add(E(15, 'pups') - .1, 'crunch', 1.0); add(E(15, 'pups') - .02, 'gasp', .5, .2);
add(A(15, 'into'), 'whoosh', .3, .3); add(A(15, 'wild'), 'fall', .3, dur(A(15, 'wild'), A(15, 'dens'))); add(E(15, 'dens') + .02, 'pop', .8); add(E(15, 'dens') + .04, 'peep', .3);
n(T0(16) + .2, A(16, 'pee') - .08, .165, 'squish', .34); add(E(16, 'pee') - .06, 'spray', .9, .3); add(E(16, 'pee') - .02, 'splash', .4, .24);
add(E(16, 'everyone') + .01, 'sniff', .8, .36); add(E(16, 'family') + .01, 'ding', .5); add(A(16, 'family') - .02, 'pop', .6); add(E(16, 'family') + .02, 'yap', .4);
// 17. the mom sniffs them · keeps them all
n(T0(17) + .02, A(17, 'home') - .04, .15, 'stamp', .3); add(A(17, 'home') + .02, 'pop', .4); n(E(17, 'home') - .1, A(17, 'sniffs') - .06, .06, 'tick', .5); add(A(17, 'sniffs') - .02, 'sniff', .9, .76);
add(A(17, 'and') + .04, 'boing', .22); add(A(17, 'keeps') + .06, 'squish', .9, .22); add(A(17, 'keeps') - .02, 'whoosh', .4, .16); add(E(17, 'them') + .06, 'pop', .8); add(E(17, 'all') + .02, 'ding', .4); add(E(17, 'all') + .04, 'yap', .35);
// 18. the pug · 19. a second and a half
n(E(18, 'one') - .1, A(18, 'alaska') + .2, .2, 'crunch', .3); add(E(18, 'alaska') - .16, 'sniff', .6, .26); add(A(18, 'even') + .04, 'fall', .3, .2); add(E(18, 'even') + .03, 'squish', .4, .12); add(A(18, 'adopted') + .02, 'whoosh', .4, .22); add(E(18, 'pug') + .02, 'boom', .7); add(E(18, 'pug') + .02, 'ding', .35); add(E(18, 'pug') + .14, 'plip', .6);
n(T0(19), A(19, 'half') - .02, .155, 'tick', 1.3); add(E(19, 'half') + .01, 'ding', .9); add(A(19, 'half'), 'stamp', .5); add(E(19, 'half') + .04, 'skitter', .5, .3);
// 20. YOUR puppy · 21. the stairs · 22. the pillow · 23. the socks
for (const h of [0, .2, .38]) add(T0(20) + h, 'scrape', .4, .16); add(A(20, 'your') + .02, 'whoosh', .7, .2); add(E(20, 'your') - .06, 'scrape', .7, .24); add(E(20, 'your') - .04, 'stamp', .6); add(E(20, 'puppy') + .02, 'yap', .6);
n(T0(21) + .02, T0(22) - .06, .18, 'stamp', .4); add(A(21, 'your') - .1, 'whoosh', .4, .22); n(A(21, 'your') + .1, T0(22) - .04, .09, 'tick', .55);
add(T0(22), 'whoosh', .4, .3); add(A(22, 'sniff') + .02, 'sniff', .8, .24); add(E(22, 'pillow') - .1, 'sniff', 1.3, .3); add(A(22, 'pillow') + .02, 'boing', .22);
add(T0(23), 'sizzle', .3, .55); add(A(23, 'sniff') + .02, 'sniff', .9, .4); add(E(23, 'socks') + .01, 'sting', .6); add(E(23, 'socks') - .1, 'squish', .6, .18);
// 24. one faints · 25. no
add(T0(24) + .03, 'crunch', .5); add(E(24, 'one') + .01, 'fall', .5, .26); add(A(24, 'faints') + .16, 'stamp', 1.2); add(A(24, 'faints') + .16, 'boom', .9); for (const h of [.06, .16, .26]) add(E(24, 'faints') + h, 'ding', .22);
add(A(25, 'answer'), 'whoosh', .25, .3); add(E(25, 'is') + .02, 'whoosh', .6, .16); add(E(25, 'no') - .02, 'stamp', 1.2); add(E(25, 'no') - .02, 'boom', .7);
// 26. they grab him, he grabs you · and pees everywhere
add(T0(26), 'growl', .5, .2); add(E(26, 'grab') - .04, 'crunch', .6); add(E(26, 'him') + .02, 'creak', .5, .2); add(E(26, 'he') + .02, 'yap', .7); add(E(26, 'grabs') - .02, 'squish', .7, .16); add(E(26, 'you') + .01, 'creak', .8, .24);
add(A(26, 'and'), 'boing', .9); add(A(26, 'pees') + .02, 'spray', .8, dur(A(26, 'pees'), T0(27) - .04)); n(A(26, 'pees') + .1, T0(27) - .1, .24, 'whoosh', .3); for (const z of [.02, .12, .22, .29, .38, .44]) add(A(26, 'everywhere') + z, 'plip', .9); add(E(26, 'everywhere') + .02, 'splash', .5, .3);
// 27. they sniff you again · 28. family · 29. case closed
for (const h of [0, .2]) add(T0(27) + h, 'plip', .8); add(A(27, 'sniff') + .02, 'sniff', .8, .24); add(E(27, 'again') - .06, 'sniff', 1.3, .32);
add(T0(28) - .02, 'whoosh', .5, .16); add(E(28, 'now') + .01, 'squish', .9, .2); add(A(28, 'family') - .02, 'pop', .6); add(E(28, 'family') + .01, 'ding', .5); add(E(28, 'family') + .02, 'yap', .4);
add(T0(29) + .04, 'whoosh', .35, .24); add(A(29, 'closed') + .06, 'stamp', 1.5); add(A(29, 'closed') + .06, 'boom', 1.0); add(E(29, 'closed') + .02, 'yap', .5); add(E(29, 'closed') + .06, 'scrape', .3, .22);
// 30. asleep · 31. nobody move · 32. you have to pee
add(T0(30), 'musicbox', .6, 1.3); add(T0(30) + .1, 'snore', .4, 1.2); add(T0(31), 'night', .8, dur(T0(31), T0(32))); n(T0(31), T0(32) - .1, .27, 'tick', .5); add(A(31, 'move') + .1, 'pop', .2); add(E(31, 'move') + .02, 'heart', .7, .46);
add(T0(32) - .02, 'gasp', .5, .2); add(E(32, 'no') + .01, 'sting', .5); add(T0(32), 'heart', .8, dur(T0(32), A(32, 'you'))); add(A(32, 'you'), 'night', .9, dur(A(32, 'you'), LOOP)); add(A(32, 'pee') - .02, 'creak', .9, .42); add(E(32, 'pee') + .06, 'pop', .5); add(E(32, 'pee') + .14, 'gasp', .8, .34);
add(LOOP, 'awoo', .7, .34); add(LOOP + .2, 'whoosh', .5, .14);
F.sort((p, q) => p[0] - q[0]);
const S2 = shots.map(([name, t], i) => ({tpl: 'still', art: name, dur: +((shots[i + 1] ? shots[i + 1][1] : TOTAL) - t).toFixed(3), zoom: 0, dust: false, vig: 0, noFade: true}));
fs.writeFileSync(path.join(__dirname, 'video.js'), `// Built by gen.js from words.json. Do not edit by hand.\nwindow.PWX = ${JSON.stringify({s, loop: LOOP, total: TOTAL})};\nVIDEO(${JSON.stringify({voice: '../puppy-wolves/voice.mp3', env: '../puppy-wolves/voice_env.js', title: 'Never Leave Your Puppy Alone on Night One', total: TOTAL, fadeIn: false, fadeOut: false, noCutSfx: true, progressBar: true, captionStyle: {one: true, y: 1400, size: 96, hot: '#FFC72C'}, captions: caps.map(([a, b, t]) => [+a.toFixed(2), +b.toFixed(2), t]), sfx: F, shots: S2}, null, 1)});\n`);
console.log(`${shots.length} shots, ${caps.length} captions, ${F.length} sounds, ${TOTAL} s`);
