// gen.js: builds video.js for "cat → T. rex" from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/trex2d-scenes.js (drawings: trex2d-art.js, cathunt-art.js); they read the word times from window.TRX. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const LIST = `cat0:cat had0:had hunt0:hunt tri0:triceratops it0:it turn:turn into:into this0:this
p1:problem one:one tri1:triceratops weighs:weighs as1:as two1:two thousand:thousand cats1:cats
so1:so cat1:cat grows:grows fifteen:fifteen hundred:hundred times:times heavier:heavier and0:and stands:stands up:up two2:two legs:legs
p2:problem two:two onew:one wrong:wrong step:step and2:and thats:that's horn:horn belly:belly
so2:so eyes:eyes turn2:turn forward:forward until2:until judges:judges distance:distance better:better than2:than hawk:hawk
p3:problem three:three neck:neck hides:hides behind:behind shield:shield solid:solid bone:bone
so3:so teeth:teeth grow:grow big:big bananas:bananas with3:with bite:bite crushes:crushes bone2:bone
p4:problem four:four with4:with head:head that4:that huge:huge bigarms:big arms:arms just:just get:get way:way
so4:so shrink1:shrink and4:and shrink2:shrink until4:until look:look ridic:ridiculous
and5:and isnt:isn't made:made this5:this trex:t-rex
in6:in montana:montana tri6:triceratops found:found buried:buried right:right next6:next to6:to looked:looked teen:teenage trex6:t-rex
weird:weirder still:still in7:in twenty:twenty twentyf:twenty-five sci:scientists counted:counted growth:growth rings:rings bones:bones
it8:it wasnt:wasn't teen8:teenager it9:it full:full-grown adult:adult from:from completely:completely diff:different species:species
so9:so next9:next cat9:cat stares:stares you9:you like9:like that9:that remember:remember`.split(/\s+/).map(x => x.split(':'));
const a = {}; { let i = 0; for (const [n, w] of LIST){ while (i < words.length && norm(words[i][2]) !== norm(w)) i++; if (i >= words.length) throw new Error('anchor ' + n); a[n] = words[i][0]; a[n + '_e'] = words[i][1]; i++; } }
const TOTAL = 50.37, LOOP = +(a.remember_e + .04).toFixed(2);
// [scene, start, Mauricio's beats]
const shots = [['tcOpen', 0], ['tcTurn', a.it0], ['tcScale', a.p1], ['tcGrow', a.so1], ['tcStand', a.and0], ['tcHorn', a.p2], ['tcEyes', a.so2], ['tcShield', a.p3], ['tcTeeth', a.so3], ['tcArms', a.p4], ['tcShrink', a.so4],
  ['tcReal', a.and5, "beats:[[0,'talk','hold'],[0.62,'smug','hold']], "], ['tcName', a.this5], ['tcMontana', a.in6], ['tcRings', a.weird], ['tcNano', a.it8], ['tcStare', a.so9, `beats:[[0,'talk','hold'],[${(a.stares - a.so9).toFixed(2)},'suspicious','hold'],[${(a.that9 - a.so9).toFixed(2)},'shock','hold']], `], ['tcLoop', LOOP]].map(([n, t, b]) => [n, t - (t ? .02 : 0), b]);
// captions: one word at a time; short words join the next one; * = yellow
const HOT = new Set('cat hunt triceratops this one two three four thousand cats grows fifteen hundred heavier stands legs wrong horn belly eyes forward distance hawk neck shield solid bone teeth big bananas bite crushes huge arms way shrink ridiculous real made trex montana buried teenage weirder twentyfive scientists rings bones wasnt teenager fullgrown adult different species stares remember'.split(' ')), JOIN = new Set(['a', 'to', 'the', 'its', 'as', 'of']);
const caps = []; for (let i = 0; i < words.length; i++){ let [s, e, w] = words[i], txt = w; const key = norm(w).replace(/'/g, ''); const mk = q => HOT.has(norm(q).replace(/'/g, '')) ? `*${q}*` : q; if (JOIN.has(key) && words[i + 1]){ const n = words[i + 1]; txt = w + ' ' + mk(n[2]); e = n[1]; i++; } else txt = mk(w); caps.push([s, e, txt]); }
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : LOOP; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]), ticks = (t0, t1, n, g = .26) => { for (let i = 0; i < n; i++) add(t0 + i*(t1 - t0)/n, 'tick', g); };
add(0, 'drop', 1.0, .75); add(.78, 'crunch', .7); add(.8, 'rumble', .5, .5); add(a.hunt0 + .08, 'scrape', .3, .3); add(a.tri0 + .04, 'whoosh', .6, .2); add(a.tri0 + .48, 'buzz', .4, .3); add(a.tri0 + .5, 'whoosh', .4, .3);
add(a.it0, 'whoosh', .3, .3); add(a.turn - .1, 'creep', .5, .6); add(a.this0 - .3, 'whoosh', .6, .3); add(a.this0, 'sting', 1.0); add(a.this0 + .01, 'boom', 1.0); add(a.this0 + .05, 'rumble', .6, .6);
add(a.p1, 'whoosh', .35, .3); [0, .07, .14, .21].forEach((d, i) => add(a.p1 + d, 'pop', .3 + i*.05)); add(a.one, 'ding', .5); add(a.tri1 - .1, 'fall', .35, .28); add(a.tri1 + .2, 'boom', 1.0); add(a.tri1 + .21, 'hit', .7); ticks(a.as1 + .1, a.cats1, 16, .24); [.1, .3, .5, .7, .9, 1.1].forEach((d, i) => add(a.as1 + d, 'pop', .3 + .03*i)); add(a.cats1 + .04, 'ding', .8); add(a.cats1 + .05, 'stamp', .5);
add(a.so1, 'whoosh', .3, .3); ['grows', 'fifteen', 'hundred', 'times'].forEach((k, i) => { add(a[k], 'pop', .5 + i*.08); add(a[k] + .01, 'boom', .45 + i*.12); }); add(a.times + .05, 'crunch', .35); add(a.heavier, 'boom', 1.0); add(a.heavier + .01, 'crunch', 1.0); add(a.heavier + .02, 'hit', .8); add(a.heavier + .05, 'rumble', .5, .5);
add(a.and0, 'whoosh', .35, .3); add(a.stands, 'creep', .3, .4); add(a.up, 'whoosh', .5, .25); add(a.up + .04, 'pop', .8); add(a.legs + .05, 'stamp', .7); add(a.legs + .06, 'boom', .5); add(a.legs + .16, 'ding', .75);
add(a.p2, 'whoosh', .35, .3); for (let t = a.p2 + .12; t < a.onew; t += .33) add(t, 'kick', .45); add(a.two, 'ding', .5); add(a.wrong - .1, 'whoosh', .5, .25); add(a.wrong + .1, 'crunch', .35); add(a.step + .05, 'buzz', .4, .3); for (let t = a.and2 + .06; t < a.horn - .06; t += .13) add(t, 'kick', .5); add(a.horn, 'hit', 1.0); add(a.horn + .01, 'boom', 1.0); add(a.horn + .03, 'pop', .8); add(a.horn + .05, 'fall', .5, .4); add(a.horn + .44, 'stamp', .7);
add(a.so2, 'whoosh', .35, .3); add(a.eyes, 'pop', .45); add(a.turn2, 'scrape', .5, .2); add(a.turn2 + .02, 'tick', .6); add(a.forward, 'scrape', .5, .2); add(a.forward + .06, 'stamp', .7); add(a.forward + .08, 'ding', .4); add(a.until2, 'whoosh', .4, .25); ticks(a.until2 + .08, a.distance, 8, .35); add(a.distance + .06, 'ding', .8); add(a.distance + .07, 'hit', .4); add(a.better - .04, 'whoosh', .4, .3); add(a.hawk - .02, 'pop', .6); add(a.hawk + .04, 'sting', .5); add(a.hawk + .22, 'ding', .7);
add(a.p3, 'whoosh', .35, .3); for (let t = a.p3 + .1; t < a.hides; t += .34) add(t, 'kick', .45); add(a.three, 'ding', .5); add(a.shield - .3, 'whoosh', .6, .25); add(a.shield - .05, 'hit', 1.0); add(a.shield - .04, 'stamp', 1.0); add(a.shield - .02, 'ding', 1.0); [.1, .2, .3].forEach((d, i) => add(a.shield + d, 'tick', .5 - i*.1)); add(a.solid - .02, 'whoosh', .4, .25); add(a.solid, 'ding', .4); add(a.bone - .04, 'stamp', .7);
add(a.so3, 'whoosh', .35, .3); add(a.grow, 'pop', .55); add(a.grow + .01, 'creep', .3, .3); add(a.big, 'pop', .65); add(a.big + .22, 'pop', .8); add(a.big + .23, 'boom', .7); add(a.bananas - .12, 'whoosh', .4, .2); add(a.bananas + .06, 'pop', .6); add(a.bananas + .12, 'ding', .7); add(a.with3, 'whoosh', .4, .3); add(a.bite, 'creep', .45, .5); add(a.crushes - .1, 'whoosh', .6, .2); add(a.crushes + .07, 'crunch', 1.0); add(a.crushes + .08, 'hit', 1.0); add(a.crushes + .09, 'boom', 1.0); add(a.crushes + .24, 'crunch', .6); add(a.bone2 + .12, 'ding', .75);
add(a.p4, 'whoosh', .35, .3); add(a.four, 'ding', .5); add(a.huge, 'pop', .7); add(a.huge + .01, 'boom', .6); add(a.bigarms, 'whoosh', .35, .25); [0, .12, .24].forEach(d => add(a.arms + d, 'pop', .35)); add(a.get, 'fall', .5, .35); add(a.way + .04, 'boom', 1.0); add(a.way + .05, 'hit', 1.0); add(a.way + .06, 'crunch', .4);
add(a.so4, 'whoosh', .3, .3); add(a.shrink1, 'squish', .6, .3); add(a.shrink1 + .04, 'pop', .7); add(a.shrink2, 'squish', .6, .3); add(a.shrink2 + .04, 'pop', .8); add(a.until4, 'whoosh', .3, .3); for (let t = a.until4 + .2; t < a.and5 - .1; t += .185) add(t, 'tick', .32); add(a.ridic + .12, 'ding', 1.0); add(a.ridic + .14, 'pop', .6); add(a.ridic + .16, 'boom', .35);
add(a.and5, 'whoosh', .4, .3); add(a.made, 'stamp', .7); add(a.this5, 'whoosh', .35, .3); add(a.trex - .3, 'creep', .4, .3); add(a.trex, 'sting', 1.0); add(a.trex + .01, 'boom', 1.0); add(a.trex + .02, 'rumble', 1.0, .75); add(a.trex + .03, 'buzz', .8, .6); add(a.trex + .2, 'boom', .6);
add(a.in6, 'whoosh', .4, .3); add(a.montana - .04, 'pop', .6); add(a.montana - .03, 'stamp', .4); add(a.tri6 - .22, 'whoosh', .5, .3); add(a.tri6 + .1, 'ding', .5); add(a.tri6 + .11, 'hit', .4); for (let t = a.found - .05; t < a.right; t += .12) add(t, 'scrape', .22, .1); add(a.next6 - .1, 'whoosh', .5, .3); add(a.to6 + .08, 'ding', .45); add(a.teen + .14, 'pop', .8); add(a.teen + .22, 'pop', .6); add(a.trex6, 'whoosh', .4, .3);
add(a.weird, 'whoosh', .3, .3); add(a.weird + .02, 'creep', .4, .7); add(a.still, 'pop', .6); add(a.still + .14, 'pop', .5); add(a.twenty - .04, 'stamp', 1.0); add(a.twenty - .03, 'boom', .8); add(a.twentyf, 'tick', .6); add(a.sci - .02, 'whoosh', .4, .3); add(a.sci + .16, 'pop', .5); ticks(a.counted, a.bones + .2, 20, .42); add(a.bones + .22, 'ding', 1.0); add(a.bones + .23, 'stamp', .5);
add(a.it8, 'whoosh', .35, .3); add(a.wasnt, 'buzz', .7, .35); add(a.wasnt + .01, 'stamp', .8); add(a.teen8 + .06, 'pop', .8); add(a.teen8 + .07, 'whoosh', .5, .4); add(a.full - .02, 'pop', .7); add(a.adult - .02, 'pop', .7); add(a.adult, 'ding', .7); add(a.from, 'whoosh', .5, .35); add(a.from + .3, 'boom', .6); add(a.diff, 'stamp', 1.0); add(a.diff + .01, 'hit', .7); add(a.species, 'pop', .6);
add(a.so9, 'whoosh', .35, .3); add(a.stares - .02, 'stamp', .5); add(a.stares, 'creep', .5, .9); add(a.like9, 'rumble', .5, .9); add(a.that9, 'sting', .8); add(a.remember - .06, 'whoosh', .4, .3); F.sort((x, y) => x[0] - y[0]);
// ---------------------------------------------------------------- write
const TRX = {...Object.fromEntries(Object.entries(a).filter(([k]) => !k.endsWith('_e')).map(([k, v]) => [k, +v.toFixed(3)])), total: TOTAL}, out = [];
out.push(`// Cat → T. rex Short (2D, the recipe of ../sabertooth-cat/; see guion.md). Scenes: Mauricio-New-Plantels/trex2d-scenes.js. Generated by gen.js from words.json.
window.TRX = ${JSON.stringify(TRX)};
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: "What if your cat had to hunt a triceratops?",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: true,
  captionStyle: {one:true, y:1400, size:96, hot:'#FFC72C'},
  captions: [`);
for (let i = 0; i < caps.length; i += 6) out.push('    ' + caps.slice(i, i + 6).map(([s, e, w]) => `[${s.toFixed(2)}, ${e.toFixed(2)}, ${JSON.stringify(w)}]`).join(', ') + ',');
out.push('  ],\n  sfx: ['); for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: ['); shots.forEach(([n, s, b], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL; out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, ${b || ''}zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); }); out.push('  ],\n});\n');
fs.writeFileSync(path.join(__dirname, 'video.js'), out.join('\n')); console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
