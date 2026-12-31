// gen.js: builds video.js for "How Picking A Scab Glued You To Your Bed" from words.json (the times of each spoken word) and shots.json (python3 scene.py --list).   node gen.js [FRAMES_DIR]
// The pictures come from Blender (scene.py, props.py) in frames/. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const {shots, total: TOTAL, fps} = JSON.parse(fs.readFileSync(path.join(__dirname, 'shots.json'), 'utf8')), PICS = process.argv[2] || '../scab-glue/frames/';
// the 28 sentences ("..." ends one only if the next word starts with a capital letter): s[n - 1] = [[start, end, word], …]
const s = [[]]; words.forEach(([a, b, w], i) => { s[s.length - 1].push([a, b, norm(w)]); if (/[.?!]["”]?$/.test(w) && (!/\.\.\.$/.test(w) || /^[A-Z]/.test((words[i + 1] || [])[2] || ''))) s.push([]); }); if (!s[s.length - 1].length) s.pop();
if (s.length !== 28) throw new Error('28 sentences expected, not ' + s.length);
// A(sentence, 'word') = when it starts · E(…) = when it ends · T0(n) = when the sentence starts · C('shot') = when the shot starts
const find = (n, w) => { const q = s[n - 1].find(x => x[2] === w); if (!q) throw new Error(`"${w}" is not in sentence ${n}`); return q; }, A = (n, w) => find(n, w)[0], E = (n, w) => find(n, w)[1], T0 = n => s[n - 1][0][0], C = n => shots.find(q => q[0] === n)[1];
// captions: one word at a time; short words join the next one; yellow = the word that matters
const HOT = new Set("picked glued bed itched corner one off bled asleep didn't glue hole real surgeons facelifts sheet late pull stop something stuck skin tiptoeing rip over soak warm softens free jelly faster crust skip back itches healing".split(' ')), JOIN = new Set('a an the in to of so and on for is as'.split(' '));
const W = words.map(([a, b, w]) => [a, b, w]), caps = [], hot = q => HOT.has(norm(q)); for (let i = 0; i < W.length; i++){ let [a, b, w] = W[i], txt; const n = W[i + 1], pair = n && !/[.,:?]$/.test(w) && JOIN.has(norm(w)) && !JOIN.has(norm(n[2])) && (w + n[2]).length < 15; if (pair){ txt = w + '~' + n[2]; b = n[1]; i++; if (hot(n[2])) txt = `*${txt}*`; } else txt = hot(w) ? `*${w}*` : w; caps.push([a, b, txt]); }   // ~ = two words shown together
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : TOTAL; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0; caps[caps.length - 1][1] = TOTAL;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]: few on purpose, always the thing that is seen
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]), dur = (x, y) => +Math.max(.12, y - x).toFixed(2), slip = A(1, 'bed') - .02;
// 1. it slips, and the headboard. Nothing before that, only the voice and the song: the user wants to hear it from the first instant, as in the haircut (31 Dec)
add(slip, 'whoosh', .45, .25); add(slip + .12, 'hit', .55); add(slip + .16, 'boing', .3); add(slip + .30, 'squish', .28, .25);
// 2. he nods off, the scab wakes up and tickles · 3. the corner · 4. just one · 5. off it goes · 6. a drop looks out · 7. he sleeps
add(C('itch') + .44, 'pop', .25); add(C('itch') + .60, 'skitter', .22, dur(C('itch') + .60, A(2, 'itched') - .10)); add(A(2, 'itched') - .08, 'skitter', .45, .45); add(A(3, 'lifted') + .02, 'creak', .22, .3); add(A(3, 'corner') - .02, 'velcro', .40); add(T0(4) - .01, 'pop', .35); add(A(5, 'all') - .03, 'velcro', .75); add(A(5, 'all') + .04, 'whoosh', .45, .4); add(A(5, 'off') - .02, 'gasp', .3);
add(C('bled') + .05, 'plip', .6); add(A(6, 'little') - .02, 'pop', .3); add(A(7, 'asleep') + .06, 'snore', .45, .75);
// 8. click: the lamp · 9. the pot, and the hole fills up · 10. the bottle lands · 11. two dabs of glue, and up
add(A(8, "didn't") - .01, 'tick', .9); add(A(8, "didn't") + .03, 'shing', .22); add(C('stir') + .03, 'glug', .32, 1.15); add(A(9, 'glue') - .02, 'glug', .5, .7); add(A(9, 'hole') + .10, 'ding', .25);
add(C('real') + .12, 'stamp', .75); add(C('real') + .15, 'hit', .4); add(A(10, 'glue') + .02, 'shing', .25); add(A(11, 'use'), 'squish', .35, .2); add(A(11, 'stuff') - .22, 'squish', .35, .2); add(A(11, 'stuff') + .06, 'creak', .20, .28); add(A(11, 'facelifts') - .02, 'creak', .45, .3); add(A(11, 'facelifts') + .02, 'boing', .35);
// 12. it holds on · 13. the alarm clock · 14. he grabs it and pulls · 15. everything stops, and a little foot kicks · 16. eyes in the dark
add(A(12, 'holding') - .02, 'creak', .35, .4); add(C('late') + .03, 'alarm', .30, dur(C('late') + .03, C('pull') - .06)); add(A(14, 'grab') - .02, 'squish', .25, .2); add(A(14, 'pull') - .02, 'creak', .5, .38); add(C('stop'), 'hit', .8); add(C('stop') + .38, 'skitter', .3, .4);
add(C('eyes') + .08, 'plip', .4); add(A(16, 'else'), 'pop', .3); add(A(16, 'stuck') - .04, 'plip', .4); add(A(16, 'in') - .02, 'pop', .3); add(A(16, 'there') + .0, 'tick', .4);
// 17. he snores while they tiptoe · 18. glued too · 19. up they go, and the drop starts again
add(A(17, 'snored') - .02, 'snore', .4, .5); for (let i = 0; i < 8; i++) add(C('tiptoe') + (i + .5) * Math.PI / 11, 'tick', .28); add(A(18, 'glued') - .04, 'creak', .35, .4); add(A(18, 'too') - .02, 'gasp', .3); add(A(19, 'rip') + .08, 'velcro', .8); add(A(19, 'rip') + .14, 'whoosh', .5, .4); add(A(19, 'start') - .22, 'pop', .4); add(A(19, 'over') + .02, 'whine', .10, .4);
// 20–21. warm water, and the glue lets go · 22. the jelly · 23. they run on the spot on the jelly, slide in, and the crust flies
add(A(20, 'soak'), 'splash', .22); add(A(20, 'soak') + .10, 'spray', .16, dur(A(20, 'soak') + .10, C('free') - .02)); add(A(21, 'softens') + .1, 'squish', .3, .5); add(C('free') + .10, 'pop', .3); add(A(21, 'free') - .02, 'tada', .30, .6); add(A(22, 'it') - .03, 'squish', .45, .4); add(A(22, 'jelly') + .02, 'shing', .3);
add(C('race') + .08, 'skitter', .20, dur(C('race') + .08, A(23, 'heals'))); add(A(23, 'heals') - .05, 'whoosh', .35, .7); add(A(23, 'crust') - .06, 'hit', .65); add(A(23, 'crust') - .02, 'boing', .3);
// 24. the clock again · 25. he runs · 26. it comes back, and itches · 27. they meet · 28. one corner
add(C('late2') + .19, 'stamp', .6); add(C('late2') + .22, 'alarm', .28, dur(C('late2') + .22, C('skip') - .04)); add(C('skip') + .04, 'skitter', .45, .5); add(A(25, 'part') + .06, 'ding', .25); add(A(26, 'crust') - .05, 'pop', .32); add(A(26, 'back') + .10, 'squish', .35, .2); add(A(26, 'back') + .18, 'skitter', .16, .5); add(A(26, 'itches') - .06, 'skitter', .45, .5);
add(A(27, 'healing') - .03, 'pop', .35); add(A(27, 'healing') + .02, 'ding', .28); add(A(28, 'lift') + .32, 'creak', .22, .4); add(A(28, 'corner') - .04, 'velcro', .55);
F.sort((p, q) => p[0] - q[0]);
const S2 = shots.map(([name, t, n], i) => ({tpl: 'seq', pics: PICS + name + '_', n, fps, dur: +((shots[i + 1] ? shots[i + 1][1] : TOTAL) - t).toFixed(3)}));
fs.writeFileSync(path.join(__dirname, 'video.js'), `// Built by gen.js from words.json and shots.json. Do not edit by hand.\nVIDEO(${JSON.stringify({voice: '../scab-glue/voice.mp3', env: '../scab-glue/voice_env.js', title: 'How Picking A Scab Glued You To Your Bed', total: TOTAL, fps: Math.max(30, fps), fadeIn: false, fadeOut: false, noCutSfx: true, vignette: .1, grain: 0, progressBar: true, captionStyle: {one: true, y: 1400, size: 96, hot: '#FFC72C'}, captions: caps.map(([a, b, t]) => [+a.toFixed(2), +b.toFixed(2), t]), sfx: F, shots: S2}, null, 1)});\n`);
console.log(`${shots.length} shots, ${caps.length} captions, ${F.length} sounds, ${TOTAL} s`);
