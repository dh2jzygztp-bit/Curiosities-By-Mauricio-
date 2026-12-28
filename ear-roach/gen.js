// gen.js: builds video.js for "That's Not Water in Your Ear" from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/roach2d-scenes.js (drawings: roach2d-art.js, roach2d-sets.js, cathunt-art.js); they read the word times from window.ERX. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const LIST = `you:you wake:wake water:water ear:ear except:except water2:water doesnt:doesn't legs:legs
last:last night:night cockroach:cockroach climbed:climbed onto:onto pillow:pillow to4:to roach4:roach earwax:earwax smells:smells cheese:cheese
so5:so squeezed:squeezed in5:in dark:dark warm:warm tight:tight perfect:perfect bedroom:bedroom until:until got:got stuck:stuck
now:now its8:it's kicking8:kicking and9:and wall:wall kicking9:kicking is9:is eardrum:eardrum
so10:so grab:grab cotton:cotton swab:swab big:big mistake:mistake you12:you pushed:pushed deeper:deeper
your13:your doctor:doctor says:says its13:it's just13:just water13:water use:use hair:hair dryer:dryer and14:and all14:all weekend:weekend that14:that water14:water keeps:keeps wiggling:wiggling
then:then it15:it stops:stops because:because cooked:cooked cock16:cockroach inside:inside own:own head:head
and17:and isnt:isn't made:made up17:up it18:it happened:happened man:man new:new zealand:zealand he:he got18:got lucky:lucky
in19:in nineteen:nineteen eighty:eighty-five one:one patient:patient had:had roach19:roach in19b:in each:each ear19:ear so20:so doctors:doctors ran20:ran experiment:experiment
oil:oil one21:one it21:it died:died in21:in there:there numbing:numbing spray:spray other:other it22:it shot:shot out:out ran:ran across:across floor:floor and22:and intern:intern stepped:stepped on:on it22b:it
so23:so next:next ear23:ear feels:feels weird:weird relax:relax its24:it's probably:probably just24:just water24:water`.split(/\s+/).map(x => x.split(':'));
const a = {}; { let i = 0; for (const [n, w] of LIST){ while (i < words.length && norm(words[i][2]) !== norm(w)) i++; if (i >= words.length) throw new Error('anchor ' + n); a[n] = words[i][0]; a[n + '_e'] = words[i][1]; i++; } }
const TAIL = .62, LOOP = +(a.water24_e + TAIL).toFixed(2), TOTAL = +(LOOP + .34).toFixed(2);
// [scene, start, Mauricio's beats]
const shots = [['erOpen', 0], ['erShake', a.except], ['erNight', a.last], ['erCheese', a.to4], ['erSqueeze', a.so5], ['erCozy', a.dark], ['erStuck', a.until], ['erKick', a.now], ['erDrum', a.and9], ['erSwab', a.so10], ['erTrain', a.big], ['erPress', a.you12],
  ['erDoctor', a.your13], ['erWeekend', a.and14], ['erStop', a.then], ['erOven', a.because], ['erPliers', a.and17], ['erGlobe', a.it18], ['erBoth', a.in19], ['erMatch', a.so20], ['erOil', a.oil], ['erRocket', a.numbing], ['erBed', a.so23], ['erDrop', a.its24], ['erLoop', LOOP]].map(([n, t, b]) => [n, t - (t ? .02 : 0), b]);
// captions: one word at a time; short words join the next one; * = yellow
const HOT = new Set('water ear legs cockroach pillow earwax cheese squeezed dark warm tight bedroom stuck kicking eardrum cotton swab big mistake pushed deeper doctor hair dryer weekend wiggling stops cooked inside head made zealand lucky each experiment oil died numbing spray shot ran floor intern stepped weird relax'.split(' ')), JOIN = new Set(['a', 'to', 'the', 'its', 'as', 'of', 'on', 'an', 'in', 'is', 'it']);
const caps = []; for (let i = 0; i < words.length; i++){ let [s, e, w] = words[i], txt = w; const key = norm(w).replace(/'/g, ''), hard = /[.,:]$/.test(w); const mk = q => HOT.has(norm(q).replace(/'/g, '')) ? `*${q}*` : q; if (JOIN.has(key) && !hard && words[i + 1] && !JOIN.has(norm(words[i + 1][2]).replace(/'/g, ''))){ const n = words[i + 1]; txt = w + ' ' + mk(n[2]); e = n[1]; i++; } else txt = mk(w); caps.push([s, e, txt]); }
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : LOOP; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const run = (t0, t1, step, f) => { for (let t = t0, i = 0; t < t1 - .02; t += step, i++) f(t, i); };
// 1 the legs, awake, the drop is kicked away / 2 he shakes his head; the roach leans out
add(0, 'boom', 1.0); add(0, 'splash', .8); add(.01, 'squish', .6, .35); add(0, 'skitter', 1.5, Math.max(.6, a.except - .05)); add(.02, 'sting', .5); add(a.wake, 'pop', .8); add(a.wake + .01, 'hit', .6); add(a.water - .1, 'pop', .6); add(a.water + .01, 'plip', .9); add(a.water + .2, 'whoosh', .45, .3); add(a.ear, 'sting', .8); add(a.ear + .01, 'splash', .4);
[a.except + .16, a.except + .42, a.water2, a.water2 + .24, a.water2 + .48].filter(t => t < a.legs - .1).forEach(t => { add(t - .06, 'whoosh', .4, .18); add(t, 'splash', .35); }); add(a.legs - .02, 'pop', 1.0); add(a.legs, 'squish', .5, .25); add(a.legs + .01, 'ding', .6); add(a.legs + .12, 'skitter', 1.2, .5);
// 3 the climb / 4 cheese / 5 squeezed in / 6 the bedroom / 7 stuck / 8 kicks
add(a.last - .02, 'whoosh', .35, .3); add(a.last, 'night', .9, +(a.to4 - a.last).toFixed(2)); add(a.last + .1, 'snore', .7, 1.2); add(a.cockroach + .06, 'skitter', 1.1, .4); add(a.climbed + .16, 'skitter', 1.1, .34); add(a.onto + .04, 'scrape', .4, .24); add(a.pillow - .02, 'pop', .5); add(a.pillow + .02, 'snore', 1.0, Math.max(.7, +(a.to4 - a.pillow).toFixed(2)));
add(a.to4 - .02, 'skitter', .8, .4); add(a.earwax - .08, 'whoosh', .7, .4); add(a.earwax + .1, 'pop', .4); add(a.smells, 'buzz', .3, .3); add(a.cheese - .02, 'ding', 1.0); add(a.cheese, 'pop', .7); add(a.cheese + .02, 'boom', .35);
add(a.so5 - .02, 'whoosh', .45, .25); add(a.so5 + .02, 'pop', .4); add(a.squeezed - .02, 'squish', 1.2, Math.max(.3, +(a.in5 - a.squeezed + .04).toFixed(2))); add(a.in5 + .02, 'pop', 1.0); add(a.in5 + .03, 'hit', .6); add(a.in5 + .04, 'splash', .3);
add(a.dark + .16, 'tick', 1.2); add(a.dark + .18, 'drone', .4, .8); add(a.warm - .02, 'whoosh', .5, .24); add(a.warm + .08, 'stamp', .4); add(a.tight, 'squish', .9, .3); add(a.perfect - .02, 'pop', .6); add(a.perfect + .06, 'snore', .6, .8); add(a.bedroom, 'ding', .7);
add(a.until, 'scrape', .5, .3); add(a.got - .02, 'squish', .7, .3); add(a.stuck, 'stamp', .9); add(a.stuck, 'boom', .7); add(a.stuck + .01, 'squish', .9, .4); add(a.stuck + .08, 'skitter', 1.0, .3);
[a.now + .02, a.its8, a.kicking8, a.kicking8 + .2, a.kicking8 + .4].filter(h => h < a.and9 - .08).forEach((h, i) => { add(h, 'kick', .9); add(h, i % 2 ? 'stamp' : 'hit', .5); });
// 9 the wall, then the drum / 10 the cotton swab / 11 the train / 12 pushed
run(a.and9 + .12, a.is9 - .1, .19, t => { add(t, 'kick', .75); add(t + .01, 'boom', .28); }); add(a.is9 - .02, 'tick', 1.0); add(a.is9, 'creep', .5, +(a.eardrum - a.is9).toFixed(2)); add(a.eardrum, 'drums', .85); add(a.eardrum, 'boom', .8);
add(a.so10 - .02, 'whoosh', .4, .25); add(a.grab, 'pop', .7); add(a.grab + .04, 'crunch', .4); add(a.grab + .1, 'whoosh', .5, .24); add(a.cotton - .08, 'shing', 1.3); add(a.cotton + .04, 'stamp', .6); add(a.swab + .04, 'ding', .5);
add(a.big - .02, 'horn', 1.0, +(a.mistake - a.big + .3).toFixed(2)); add(a.big, 'rumble', 1.0, +(a.pushed - a.big + .1).toFixed(2)); add(a.big + .05, 'skitter', 1.2, +(a.pushed - a.big - .05).toFixed(2)); add(a.pushed + .03, 'hit', 1.0); add(a.pushed + .03, 'squish', 1.2, .4); add(a.pushed + .04, 'boom', .7); add(a.deeper + .05, 'squish', 1.1, .35); add(a.deeper + .05, 'stamp', .9); add(a.deeper + .2, 'scrape', .5, .3);
// 13 the doctor, the sign, the dryer / 14 the weekend
add(a.your13 - .02, 'whoosh', .4, .3); add(a.doctor, 'pop', .4); add(a.its13 - .06, 'whoosh', .5, .22); add(a.water13 - .06, 'pop', .9); add(a.water13, 'ding', .7); add(a.water13 + .3, 'tick', .8); add(a.use - .06, 'whoosh', .4, .22); add(a.hair - .06, 'pop', .7); add(a.hair, 'dryer', 1.0, +(a.and14 - a.hair).toFixed(2)); add(a.hair + .04, 'ding', .5);
add(a.and14 - .02, 'dryer', .8, +(a.then - a.and14).toFixed(2)); add(a.and14, 'stamp', .4); for (const t of [a.weekend - .06, a.that14 - .02]){ add(t - .02, 'whoosh', .5, .24); add(t + .02, 'stamp', .7); } add(a.and14 + .1, 'skitter', .9, +(a.keeps - a.and14).toFixed(2)); add(a.wiggling - .06, 'whoosh', .5, .25); add(a.wiggling, 'skitter', 1.6, +(a.then - a.wiggling).toFixed(2));
// 15 silence / 16 cooked / 17 the forceps
add(a.then, 'tick', 1.0); add(a.stops, 'heart', .9, .5); add(a.stops + .3, 'tick', .5); add(a.because - .02, 'whoosh', .4, .25); add(a.because, 'sizzle', 1.4, +(a.inside - a.because).toFixed(2)); add(a.cooked + .04, 'whoosh', .4, .14); add(a.cooked + .12, 'ding', 1.4); add(a.cooked + .13, 'pop', .6); add(a.inside - .06, 'whoosh', .5, .24); add(a.inside + .04, 'stamp', .5); add(a.inside + .06, 'sizzle', .8, +(a.and17 - a.inside).toFixed(2)); add(a.head, 'sting', 1.0); add(a.head + .01, 'boom', .9);
add(a.and17 - .02, 'whoosh', .4, .28); add(a.isnt + .04, 'crunch', .5); for (const h of [a.made, a.made + .19, a.up17, a.up17 + .17]){ add(h, 'squish', .9, .18); add(h, 'scrape', .5, .14); }
// 18 POP, New Zealand, only one / 19 1985
add(a.it18 - .02, 'pop', 1.4); add(a.it18 - .01, 'hit', .9); add(a.it18, 'splash', .4); add(a.it18 + .02, 'whoosh', .6, .35); add(a.man - .08, 'whoosh', .7, +(a.zealand - a.man + .1).toFixed(2)); add(a.zealand - .1, 'fall', .3, .16); add(a.zealand + .08, 'stamp', 1.0); add(a.zealand + .1, 'ding', .8); add(a.he - .08, 'whoosh', .4, .22); add(a.he + .02, 'pop', .8); add(a.he + .04, 'stamp', .4); add(a.lucky - .02, 'pop', .6); add(a.lucky, 'ding', 1.0);
add(a.in19 - .02, 'rewind', 1.0, +(a.eighty - a.in19).toFixed(2)); add(a.eighty, 'stamp', .9); add(a.eighty + .01, 'boom', .6); add(a.eighty + .02, 'ding', .5); add(a.roach19 - .06, 'pop', 1.2); add(a.roach19 - .04, 'squish', .7, .25); add(a.roach19 + .08, 'skitter', 1.0, .5); add(a.each - .06, 'pop', 1.2); add(a.each - .04, 'squish', .7, .25); add(a.each + .08, 'skitter', 1.0, .4); add(a.ear19, 'sting', .9); add(a.ear19 + .01, 'boom', .5);
// 20 the match / 21 oil / 22 spray, rocket, chase, shoe
add(a.so20 - .02, 'whoosh', .5, .25); add(a.doctors - .02, 'whoosh', .5, .25); add(a.doctors + .06, 'stamp', .5); add(a.experiment + .04, 'stamp', .9); for (const d of [.08, .24, .4]) add(a.experiment + d, 'ding', 1.0); add(a.experiment + .2, 'spray', .5, .4);
add(a.oil - .02, 'splash', .7); add(a.oil, 'glug', 1.2, +(a.died - a.oil + .1).toFixed(2)); add(a.died, 'pop', .6); add(a.died + .02, 'boom', .4); add(a.died + .14, 'ding', .7); add(a.died + .16, 'whoosh', .35, .5);
add(a.numbing - .02, 'whoosh', .45, .25); add(a.spray - .12, 'spray', 1.4, +(a.other - a.spray + .26).toFixed(2)); add(a.spray + .1, 'squish', .5, .3); add(a.other, 'plip', .6); add(a.other + .2, 'plip', .5); add(a.it22 - .22, 'creep', .5, .2); add(a.it22 - .01, 'boom', 1.2); add(a.it22 - .01, 'hit', 1.0); add(a.it22, 'splash', .6); add(a.it22 + .02, 'whoosh', 1.1, +(a.ran - a.it22).toFixed(2));
add(a.ran - .04, 'skitter', 1.9, +(a.and22 - a.ran).toFixed(2)); add(a.ran - .04, 'whoosh', .4, .3); run(a.ran, a.and22 - .1, .17, t => add(t, 'stamp', .16)); add(a.and22, 'pop', .4); add(a.intern, 'fall', .6, +(a.stepped - a.intern).toFixed(2)); add(a.stepped + .04, 'boom', 1.2); add(a.stepped + .04, 'stamp', 1.0); add(a.stepped + .04, 'crunch', 1.3); add(a.stepped + .05, 'squish', .9, .35); add(a.it22b - .06, 'pop', .8); add(a.it22b, 'ding', .4);
// 23, 24 relax... and the loop
add(a.so23 - .02, 'whoosh', .35, .3); add(a.so23, 'night', .8, +(LOOP - a.so23).toFixed(2)); for (const h of [a.ear23, a.ear23 + .22, a.weird, a.weird + .2]) add(h, 'squish', .5, .16); add(a.relax - .02, 'whoosh', .3, .3); add(a.water24 + .28, 'plip', 1.3); add(a.water24_e + .1, 'skitter', 1.4, .4); add(a.water24_e + .12, 'creep', .7, +(LOOP - a.water24_e + .12).toFixed(2)); add(LOOP, 'whoosh', .5, .3); add(LOOP + .06, 'skitter', 1.4, .27);
F.sort((x, y) => x[0] - y[0]);
// ---------------------------------------------------------------- write
const ERX = {...Object.fromEntries(Object.entries(a).map(([k, v]) => [k, +v.toFixed(3)])), loop: LOOP, total: TOTAL}, out = [];
out.push(`// "That's Not Water in Your Ear" (2D; see guion.md). Scenes: Mauricio-New-Plantels/roach2d-scenes.js. Generated by gen.js from words.json.
window.ERX = ${JSON.stringify(ERX)};
VIDEO({
  ${fs.existsSync(path.join(__dirname, 'voice.mp3')) ? "voice:'voice.mp3', env:'voice_env.js'," : '// voice: not recorded yet'}
  title: "That's Not Water in Your Ear",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: true,
  captionStyle: {one:true, y:1400, size:96, hot:'#FFC72C'},
  captions: [`);
for (let i = 0; i < caps.length; i += 6) out.push('    ' + caps.slice(i, i + 6).map(([s, e, w]) => `[${s.toFixed(2)}, ${e.toFixed(2)}, ${JSON.stringify(w)}]`).join(', ') + ',');
out.push('  ],\n  sfx: ['); for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: ['); shots.forEach(([n, s, b], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL; out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, ${b || ''}zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); }); out.push('  ],\n});\n');
fs.writeFileSync(path.join(__dirname, 'video.js'), out.join('\n')); console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
