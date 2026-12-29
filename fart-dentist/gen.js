// gen.js: builds video.js for "Why You Should Never Hold In a Fart" from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/fart2d-scenes.js (drawings: fart2d-art.js, fart2d-sets.js); they read the times from window.FDX. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
// the 28 sentences ("..." does not end one): s[n - 1] = [[start, end, word], …]
const s = [[]]; for (const [a, b, w] of words){ s[s.length - 1].push([a, b, norm(w)]); if (/[.?!]$/.test(w) && !/\.\.\.$/.test(w)) s.push([]); } s.pop();
if (s.length !== 28) throw new Error('28 sentences expected, not ' + s.length);
// A(sentence, 'word') = when it starts · E(…) = when it ends · T0(n) = when the sentence starts
const find = (n, w) => { const q = s[n - 1].find(x => x[2] === w); if (!q) throw new Error(`"${w}" is not in sentence ${n}`); return q; }, A = (n, w) => find(n, w)[0], E = (n, w) => find(n, w)[1], T0 = n => s[n - 1][0][0];
const AND = s[27].filter(x => x[2] === 'and')[1][0];   // the second one: "… and open wide"
const TAIL = .5, LOOP = +(E(28, 'wide') + TAIL).toFixed(2), TOTAL = +(LOOP + .34).toFixed(2);
// [scene, start]: one shot per sentence, one action per shot
const shots = [['fdHook', 0], ['fdFace', T0(2)], ['fdSniff', T0(3)], ['fdXray', T0(4)], ['fdWait', T0(5)], ['fdExit', T0(6)], ['fdRoute', A(6, 'your')], ['fdSecond', T0(7)], ['fdBag', T0(8)], ['fdGauge', A(8, 'and')], ['fdReal', T0(9)], ['fdStar', T0(10)], ['fdButton', T0(11)], ['fdThird', T0(12)], ['fdPlane', T0(13)], ['fdTitle', T0(14)],
  ['fdPilot', T0(16)], ['fdHold', T0(17)], ['fdLet', T0(18)], ['fdShake', T0(19)], ['fdFourth', T0(20)], ['fdPolite', T0(21)], ['fdLaw', T0(22)], ['fdLoud', T0(23)], ['fdToo', T0(24)], ['fdSqueeze', T0(25)], ['fdSmile', T0(26)], ['fdDoor', T0(27)], ['fdRelax', T0(28)], ['fdWide', AND], ['fdLoop', LOOP]].map(([n, t]) => [n, t - (t ? .02 : 0)]);
// captions: one word at a time; short words join the next one; yellow = the word that matters
const HOT = new Set("farted mouth face good bad smelly inside holding emergency exit blood lungs second bag fart gas real passed button third surgeon farting planes go pilot concentrate copilot shaking fourth roman emperor polite died law allowed loud squeeze smile relax wide".split(' ')), JOIN = new Set('a an the in to of so and on for is'.split(' '));
const W = words.map(([a, b, w]) => [a, b, w]), caps = [], hot = q => HOT.has(norm(q)); for (let i = 0; i < W.length; i++){ let [a, b, w] = W[i], txt; const n = W[i + 1], pair = n && !/[.,:?]$/.test(w) && JOIN.has(norm(w)) && !JOIN.has(norm(n[2])) && (w + n[2]).length < 15; if (pair){ txt = w + '~' + n[2]; b = n[1]; i++; if (hot(n[2])) txt = `*${txt}*`; } else txt = hot(w) ? `*${w}*` : w; caps.push([a, b, txt]); }   // ~ = two words shown together
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : LOOP; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0; caps.push([LOOP, TOTAL, '~']);   // '~' = nothing on screen: the loop shows no words
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]: few on purpose, one or two per shot, always the thing that is seen
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]), dur = (x, y) => +Math.max(.12, y - x).toFixed(2);
// 1. the disaster · 2. her face · 3. she sniffs, nothing · 4. the skunk · 5. you held it in
add(0, 'fart', 1.15, .34); add(.34, 'fart', .22, 1.3); add(1.7, 'fart', .75, .32);
add(T0(2) - .02, 'whoosh', .5, .5); add(E(2, 'face') + .06, 'tick', .5);
add(E(3, 'news') + .02, 'sniff', .8, .24); add(E(3, 'it') + .01, 'ding', .3);
add(T0(4), 'whoosh', .3, .3); add(A(4, 'smelly') - .06, 'beep', .45); add(E(4, 'inside') + .02, 'boing', .22);
add(E(5, 'it') - .02, 'creak', .4, .3);
// 6. the emergency exit · 7. blood, lungs, mouth
add(A(6, 'emergency') - .04, 'ding', .3); add(E(6, 'exit') + .02, 'whoosh', .35, .2); add(E(6, 'blood') + .02, 'whoosh', .4, .3); add(E(6, 'lungs') + .02, 'whoosh', .4, .3); add(E(6, 'mouth') + .02, 'pop', .6);
// 8. second opinion · 9. the bag · 10. the needle · 11. the test · 12. the star
add(A(7, 'second') - .16, 'whoosh', .3, .2);
for (const h of [A(8, 'blow'), A(8, 'into'), A(8, 'bag')]) add(h - .1, 'whoosh', .32, .22); add(E(8, 'bag') + .04, 'crunch', .3);
add(A(8, 'fart') - .1, 'fall', .22, .14); add(E(8, 'breath') + .02, 'ding', .35); add(E(9, 'test') + .02, 'stamp', .4); add(A(10, 'passed') - .04, 'pop', .4); add(E(10, 'passed') + .02, 'ding', .28);
// 13. the button · 14. third opinion · 15. on the plane · 16. the title
add(A(11, 'pop') - .03, 'pop', 1.0); add(E(11, 'button') + .03, 'plip', .6); add(A(12, 'surgeon') - .24, 'whoosh', .3, .2);
add(E(13, 'planes') + .02, 'toot', .35, .26); add(T0(14) - .1, 'whoosh', .3, .2); add(A(15, 'just') - .02, 'scrape', .22, dur(A(15, 'just'), E(15, 'go')));
// 17–19. the pilot
add(E(16, 'pilot') + .02, 'ding', .3); add(E(17, 'concentrate') + .01, 'creak', .3, .2); add(E(18, 'go') + .03, 'toot', .5, .34); add(E(18, "can't") + .04, 'squish', .35, .2);
// 20. the chair · 21. fourth opinion · 22. the polite man · 23. the law · 24. the loud one
add(T0(19) - .02, 'rumble', .5, dur(T0(19), T0(20))); add(A(20, 'roman') - .22, 'whoosh', .3, .2); add(E(21, 'in') + .01, 'creak', .35, .22); add(E(21, 'died') - .06, 'stamp', .7); add(E(21, 'died') + .06, 'ding', .3);
add(E(22, 'law') - .02, 'whoosh', .35, .16); add(E(22, 'allowed') + .02, 'stamp', .55); add(E(23, 'ones') - .02, 'fart', .7, .44);
// 25–28. you are polite too · open wide
add(A(24, 'polite') - .06, 'pop', .35); add(E(25, 'squeeze') - .02, 'creak', .6, .28); add(E(26, 'smile') + .02, 'ding', .2); add(E(27, 'it') + .01, 'creak', .45, .2);
add(E(28, 'relax') + .06, 'ding', .16); add(E(28, 'wide') + .04, 'creak', .3, .4); add(LOOP + .12, 'fart', .5, .22);
F.sort((p, q) => p[0] - q[0]);
const S2 = shots.map(([name, t], i) => ({tpl: 'still', art: name, dur: +((shots[i + 1] ? shots[i + 1][1] : TOTAL) - t).toFixed(3), zoom: 0, dust: false, vig: 0, noFade: true}));
fs.writeFileSync(path.join(__dirname, 'video.js'), `// Built by gen.js from words.json. Do not edit by hand.\nwindow.FDX = ${JSON.stringify({s, loop: LOOP, total: TOTAL})};\nVIDEO(${JSON.stringify({voice: '../fart-dentist/voice.mp3', env: '../fart-dentist/voice_env.js', title: 'Why You Should Never Hold In a Fart', total: TOTAL, fadeIn: false, fadeOut: false, noCutSfx: true, progressBar: true, captionStyle: {one: true, y: 1400, size: 96, hot: '#FFC72C'}, captions: caps.map(([a, b, t]) => [+a.toFixed(2), +b.toFixed(2), t]), sfx: F, shots: S2}, null, 1)});\n`);
console.log(`${shots.length} shots, ${caps.length} captions, ${F.length} sounds, ${TOTAL} s`);
