// gen.js: builds video.js for "How A Hug Left Your Dog Hanging From Your Lip" from words.json (the times of each spoken word) and shots.json (python3 scene.py --list).   node gen.js [FRAMES_DIR]
// The pictures come from Blender (scene.py, props.py) in frames/. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const {shots, total: TOTAL, fps} = JSON.parse(fs.readFileSync(path.join(__dirname, 'shots.json'), 'utf8')), PICS = process.argv[2] || '../dog-hug/frames/';
// the 31 sentences ("..." ends one only if the next word starts with a capital letter): s[n - 1] = [[start, end, word, index], …]
const s = [[]]; words.forEach(([a, b, w], i) => { s[s.length - 1].push([a, b, norm(w), i]); if (/[.?!]["”]?$/.test(w) && (!/\.\.\.$/.test(w) || /^[A-Z]/.test((words[i + 1] || [])[2] || ''))) s.push([]); }); if (!s[s.length - 1].length) s.pop();
if (s.length !== 31) throw new Error('31 sentences expected, not ' + s.length);
// A(sentence, 'word') = when it starts · E(…) = when it ends · T0(n) = when the sentence starts · C('shot') = when the shot starts
const find = (n, w) => { const q = s[n - 1].find(x => x[2] === w); if (!q) throw new Error(`"${w}" is not in sentence ${n}`); return q; }, A = (n, w) => find(n, w)[0], E = (n, w) => find(n, w)[1], T0 = n => s[n - 1][0][0], C = n => shots.find(q => q[0] === n)[1];
// captions: one word at a time; short words join the next one; yellow = the words that matter in each sentence
const HOT = {1: 'hanging lip', 2: 'growl', 3: 'rewind', 4: 'tight', 5: 'blinking', 6: 'excuse me', 7: 'flat', 8: 'please', 9: 'other way', 10: 'let go', 11: 'kiss nose', 12: 'stops', 13: 'loves', 14: 'last warning', 15: 'hug', 16: 'ape', 17: 'hug', 18: 'arm boss', 19: 'lip teeth', 20: 'growl', 21: 'did', 22: 'last week', 23: 'shut up', 24: 'did', 25: 'know', 26: 'scratch off', 27: 'bumps', 28: 'more please', 29: 'scratches', 30: 'scratches', 31: 'soft arms'};
const hot = new Set(); for (const n in HOT) HOT[n].split(' ').forEach(w => hot.add(find(+n, w)[3]));
const JOIN = new Set('a an the in to of so and on for is as your his'.split(' '));
const caps = []; for (let i = 0; i < words.length; i++){ let [a, b, w] = words[i], txt; const n = words[i + 1], pair = n && !/[.,:?!]$/.test(w) && JOIN.has(norm(w)) && !JOIN.has(norm(n[2])) && (w + n[2]).length < 15; if (pair){ txt = w + '~' + n[2]; b = n[1]; i++; if (hot.has(i)) txt = `*${txt}*`; } else txt = hot.has(i) ? `*${w}*` : w; caps.push([a, b, txt]); }   // ~ = two words shown together
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : TOTAL; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0; caps[caps.length - 1][1] = TOTAL;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]: few on purpose, always the thing that is seen
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]), dur = (x, y) => +Math.max(.12, y - x).toFixed(2);
// 1. nothing: only the voice and the song, which the user wants to hear from the first instant · 2. the lip, while he says no with his head · 3. the tape
add(A(2, "didn't"), 'creak', .20, .45); add(A(2, 'growl') + .16, 'tick', .30); add(T0(3) + .02, 'rewind', .40, .85); add(C('rewind') + .84, 'squish', .25, .2);
// 4. squeezed like a rubber toy · 5. he blinks four times · 6. the bow tie, and his paw · 7. the ears up, and flat · 8. he begs
add(A(4, 'squeeze') - .01, 'squish', .30, .25); add(A(4, 'tight') - .02, 'squeak', .62, .36); for (let i = 0; i < 4; i++) add(A(5, 'blinking') - .155 + i * .21, 'tick', .36);
add(A(6, 'language') - .12, 'skitter', .12, .3); add(A(6, 'excuse') - .06, 'ding', .22); add(A(7, 'ears') - .06, 'creak', .18, .2); add(A(7, 'flat') - .05, 'whoosh', .35, .2); add(A(7, 'flat') + .02, 'hit', .28); add(A(8, 'please') + .02, 'whine', .20, .7);
// 9. he looks away · 10. LET! GO! · 11. his face turned back, and the kiss lets go
add(A(9, 'looks') + .04, 'whoosh', .22, .5); add(A(10, 'let') - .02, 'hit', .55); add(A(10, 'go') - .03, 'hit', .85); add(A(11, 'turn') + .05, 'creak', .32, .55); add(A(11, 'nose') + .07, 'kiss', .75);
// 12. hard as a board: the song stops too · 13. hearts · 14. his eyes look at us
add(A(12, 'stops') - .02, 'stamp', .60); add(A(12, 'stops') + .02, 'boing', .18); add(A(13, 'loves') - .04, 'pop', .30); add(A(14, 'last') - .02, 'tick', .45); add(A(14, 'warning') - .04, 'heart', .34, .9);
// 15. you shrug · 16. an ape · 17. the hug, and two pats · 18. the arm falls on him; the boss
add(A(15, 'over') - .04, 'pop', .25); add(A(16, 'ape') - .03, 'pop', .55); add(A(16, 'ape') - .02, 'boing', .32); add(A(17, 'hug') + .01, 'hit', .40); add(A(17, 'friends') + .07, 'hit', .18); add(A(17, 'friends') + .36, 'hit', .18);
add(A(18, 'arm') - .04, 'whoosh', .25, .2); add(A(18, 'arm') + .09, 'hit', .55); add(C('boss') + .03, 'horn', .26, .5); add(A(18, 'boss') - .02, 'stamp', .50);
// 19. the teeth · 21. the growl that you heard last week · 22. the calendar goes back · 23. your finger on his nose · 24. the zip
add(A(19, 'lip') - .08, 'creak', .16, .3); add(A(19, 'teeth') + .02, 'shing', .38); add(A(21, 'did') - .17, 'growl', .85, .62); for (let i = 0; i < 7; i++) add(A(22, 'last') + .11 + i * .05, 'tick', .34); add(A(22, 'last') + .43, 'stamp', .42);
add(C('shut') + .02, 'growl', .34, dur(C('shut') + .02, A(23, 'shut') - .03)); add(A(23, 'shut') - .01, 'squeak', .30, .2); add(A(24, 'so') + .0, 'zip', .85, dur(A(24, 'so'), A(24, 'did') + .09)); add(A(24, 'did') + .10, 'shing', .22);
// 25. two taps on your head · 26. one scratch, and hands up · 27. his nose, twice · 28. the bowl
add(A(25, 'know') + .05, 'tick', .30); add(A(25, 'know') + .21, 'tick', .30); add(A(26, 'scratch') - .02, 'scratch', .95, .50); add(A(26, 'hands') - .06, 'whoosh', .30, .25); add(A(27, 'bumps') + .0, 'boing', .34); add(A(27, 'bumps') + .47, 'boing', .22); add(A(28, 'more') - .02, 'ding', .22);
// 29. his paw stops you · 30. tap, tap on his chest · 31. so soft · and your arms open again
add(A(29, 'scratches') - .05, 'whoosh', .28, .15); add(A(29, 'scratches'), 'hit', .70); add(A(30, 'scratches') + .06, 'hit', .22); add(A(30, 'scratches') + .33, 'hit', .22); add(A(31, 'soft') - .04, 'pop', .28); add(A(31, 'soft') + .16, 'tick', .30); add(A(31, 'open') - .10, 'whoosh', .32, .35);
F.sort((p, q) => p[0] - q[0]);
const S2 = shots.map(([name, t, n], i) => ({tpl: 'seq', pics: PICS + name + '_', n, fps, dur: +((shots[i + 1] ? shots[i + 1][1] : TOTAL) - t).toFixed(3)}));
fs.writeFileSync(path.join(__dirname, 'video.js'), `// Built by gen.js from words.json and shots.json. Do not edit by hand.\nVIDEO(${JSON.stringify({voice: '../dog-hug/voice.mp3', env: '../dog-hug/voice_env.js', title: 'How A Hug Left Your Dog Hanging From Your Lip', total: TOTAL, fps: Math.max(30, fps), fadeIn: false, fadeOut: false, noCutSfx: true, vignette: .1, grain: 0, progressBar: true, captionStyle: {one: true, y: 1400, size: 96, hot: '#FFC72C'}, captions: caps.map(([a, b, t]) => [+a.toFixed(2), +b.toFixed(2), t]), sfx: F, shots: S2}, null, 1)});\n`);
console.log(`${shots.length} shots, ${caps.length} captions, ${F.length} sounds, ${TOTAL} s`); if (process.argv.includes('--captions')) console.log(caps.map(c => `${c[0].toFixed(2)} ${c[2]}`).join(' | '));
