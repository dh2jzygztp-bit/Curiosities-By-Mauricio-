// gen.js: builds video.js for "Never Clean Your Ears Before a Haircut" from words.json (the times of each spoken word) and shots.json (python3 scene.py --list).   node gen.js [FRAMES_DIR]
// The pictures come from Blender (scene.py, props.py) in frames/. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const {shots, total: TOTAL, fps} = JSON.parse(fs.readFileSync(path.join(__dirname, 'shots.json'), 'utf8')), PICS = process.argv[2] || '../haircut-ears/frames/';
// the 28 sentences ("..." does not end one): s[n - 1] = [[start, end, word], …]
const s = [[]]; for (const [a, b, w] of words){ s[s.length - 1].push([a, b, norm(w)]); if (/[.?!]["”]?$/.test(w) && !/\.\.\.$/.test(w)) s.push([]); } if (!s[s.length - 1].length) s.pop();
if (s.length !== 28) throw new Error('28 sentences expected, not ' + s.length);
// A(sentence, 'word') = when it starts · E(…) = when it ends · T0(n) = when the sentence starts · C('shot') = when the shot starts
const find = (n, w) => { const q = s[n - 1].find(x => x[2] === w); if (!q) throw new Error(`"${w}" is not in sentence ${n}`); return q; }, A = (n, w) => find(n, w)[0], E = (n, w) => find(n, w)[1], T0 = n => s[n - 1][0][0], C = n => shots.find(q => q[0] === n)[1];
// captions: one word at a time; short words join the next one; yellow = the word that matters
const HOT = new Set("ears bald barber swab yellow perfect crumbs rest dead end cannon hair swelled plugged question everybody nodded another don't eardrum paper leaving outward nails pushing doctor pop hear why head same mine morning".split(' ')), JOIN = new Set('a an the in to of so and on for is as'.split(' '));
const W = words.map(([a, b, w]) => [a, b, w]), caps = [], hot = q => HOT.has(norm(q)); for (let i = 0; i < W.length; i++){ let [a, b, w] = W[i], txt; const n = W[i + 1], pair = n && !/[.,:?]$/.test(w) && JOIN.has(norm(w)) && !JOIN.has(norm(n[2])) && (w + n[2]).length < 15; if (pair){ txt = w + '~' + n[2]; b = n[1]; i++; if (hot(n[2])) txt = `*${txt}*`; } else txt = hot(w) ? `*${w}*` : w; caps.push([a, b, txt]); }   // ~ = two words shown together
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : TOTAL; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0; caps[caps.length - 1][1] = TOTAL;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]: few on purpose, always the thing that is seen
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]), dur = (x, y) => +Math.max(.12, y - x).toFixed(2);
// 1. the clippers and the bald head · 2. the wax looks out · 3. the sword · 4. yellow · 5. perfect
add(0, 'clippers', .5, dur(0, A(1, 'now') + .42)); add(1.05, 'pop', .4); add(A(1, 'now') + .12, 'whoosh', .45, .4); add(A(1, 'bald') - .02, 'shing', .34);
add(A(2, 'in') - .02, 'pop', .55); add(A(3, 'grabbed') + .12, 'shing', .45); add(T0(4) + .04, 'squish', .35, .22); add(A(4, 'yellow') + .02, 'ding', .25); add(T0(5) + .20, 'ding', .35);
// 6. a crumb falls, and into the ear · 7. pushed in · 8. the dead end · 9. three blows, and the cannon
add(A(6, 'just'), 'plip', .5); add(A(6, 'crumbs') + .14, 'whoosh', .5, .42); add(A(7, 'went') - .1, 'fall', .28, .9); add(C('dead') + .48, 'hit', .6); add(C('dead') + .54, 'boing', .3); add(E(8, 'end') + .02, 'ding', .25);
for (const w of ['twist', 'packed', 'in']) add(A(9, w) + .02, 'kick', .55); for (const t of [A(9, 'loading') + .1, A(9, 'cannon') + .02, A(9, 'cannon') + .42]) add(t, 'stamp', .4);
// 10. the water · 11. it drinks, swells, plugs · 12. a question nobody can hear · 13. eyes left, eyes right · 14. a nod, and the clippers wake up
add(A(10, 'until') - .06, 'spray', .45, 1.0); add(A(11, 'drank'), 'glug', .5, .75); add(A(11, 'swelled') - .02, 'creak', .5, .4); add(A(11, 'plugged') - .02, 'stamp', .55); add(E(11, 'ear') + .02, 'whine', .12, .4);
add(A(12, 'he') - .1, 'mumble', 1.0, dur(A(12, 'he') - .1, C('huh') - .02)); add(A(13, 'what'), 'tick', .4); add(A(13, 'everybody'), 'tick', .4); add(E(13, 'does') + .02, 'boing', .22); add(A(14, 'smiled'), 'ding', .25); add(C('home') - .42, 'clippers', .36, .42);
// 15. bald at home · 16. don't · 17–18. the eardrum · 19–20. on its way out · 21. pushed back
add(A(15, 'bald'), 'shing', .35); add(A(15, 'plugged'), 'squish', .25, .22); add(A(15, 'swab') + .02, 'pop', .4); add(T0(16) - .04, 'hit', .9); add(A(17, 'eardrum') + .04, 'shing', .28); add(A(18, 'thin') + .1, 'skitter', .4, .3); add(A(18, 'paper') + .02, 'skitter', .5, .4);
for (let t = C('leaving') + .13; t < A(20, 'crawls') - .2; t += .5 / 1.9) add(t, 'tick', .3); add(A(20, 'crawls') - .1, 'scrape', .18, dur(A(20, 'crawls'), C('nails'))); add(A(20, 'nails') - .1, 'creak', .32, .5); add(A(21, 'pushing') - .1, 'hit', .65); add(A(21, 'pushing') - .02, 'boing', .25);
// 22. the tiny vacuum · 23. pop · 24. music again · 25. he marches in · 26–27. his own bald head · 28. you nod, and the clippers are back
add(A(22, 'vacuums') - .08, 'dryer', .4, dur(A(22, 'vacuums') - .08, C('pop') + .05)); add(T0(23), 'pop', 1.2); add(A(24, 'hear'), 'ding', .3); for (let t = C('march') + .12; t < A(25, 'and') + .05; t += .5 / 2.1) add(t, 'kick', .3);
add(A(26, 'points') - .05, 'whoosh', .3, .25); add(A(26, 'bald') + .02, 'shing', .5); for (const x of [.11, .57, 1.02]) add(C('same') + x, 'tick', .4); add(E(27, 'mine') + .04, 'boing', .25);
add(C('nod') + .13, 'whoosh', .25, .25); add(C('nod') + .66, 'whoosh', .25, .25); add(C('nod') + .95, 'clippers', .36, dur(C('nod') + .95, TOTAL));
F.sort((p, q) => p[0] - q[0]);
const S2 = shots.map(([name, t, n], i) => ({tpl: 'seq', pics: PICS + name + '_', n, fps, dur: +((shots[i + 1] ? shots[i + 1][1] : TOTAL) - t).toFixed(3)}));
fs.writeFileSync(path.join(__dirname, 'video.js'), `// Built by gen.js from words.json and shots.json. Do not edit by hand.\nVIDEO(${JSON.stringify({voice: '../haircut-ears/voice.mp3', env: '../haircut-ears/voice_env.js', title: 'Never Clean Your Ears Before a Haircut', total: TOTAL, fadeIn: false, fadeOut: false, noCutSfx: true, vignette: .1, grain: 0, progressBar: true, captionStyle: {one: true, y: 1400, size: 96, hot: '#FFC72C'}, captions: caps.map(([a, b, t]) => [+a.toFixed(2), +b.toFixed(2), t]), sfx: F, shots: S2}, null, 1)});\n`);
console.log(`${shots.length} shots, ${caps.length} captions, ${F.length} sounds, ${TOTAL} s`);
