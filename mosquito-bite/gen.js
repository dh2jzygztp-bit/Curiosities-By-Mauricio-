// gen.js: builds video.js for "That's Not a Mosquito Bite" from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/bite2d-scenes.js (drawings: bite2d-art.js, bite2d-sets.js, roach2d-art.js, roach2d-sets.js, cathunt-art.js); they read the word times from window.MBX. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const LIST = `you:you scratch:scratch mosquito:mosquito bite:bite
and2:and it2:it scratches:scratches back:back
on3:on trip:trip belize:belize a3:a fly:fly kidnapped:kidnapped mosquito3:mosquito
she:she glued:glued eggs:eggs belly:belly
and5:and let:let go:go
then:then that6:that mosquito6:mosquito bit:bit you6:you
your7:your skin:skin warm:warm so7:so eggs7:eggs hatched:hatched
and8:and one:one baby:baby crawled:crawled right:right in8:in
now:now its9:it's eating:eating you9:you
and10:and breathes:breathes through:through butt:butt
so11:so squeeze:squeeze it11:it
bad:bad idea:idea
its13:it's covered:covered hooks:hooks and13:and now13:now holding:holding on13:on
your14:your doctor:doctor says:says its14:it's just14:just bug:bug bite14:bite use:use cream:cream
and15:and all15:all month:month that15:that bug15:bug bite15:bite keeps:keeps moving:moving
six:six weeks:weeks later:later its16:it's size:size peanut:peanut
so17:so how:how get:get out:out
bacon:bacon
in19:in nineteen:nineteen ninety:ninety-three doctors:doctors covered19:covered ten:ten them:them bacon19:bacon
so20:so nobody:nobody breathe:breathe
three:three hours:hours later21:later all21:all ten21:ten came:came up:up air:air
but:but one22:one scientist:scientist kept:kept his:his
he:he raised:raised two:two arm:arm two23:two months:months
called:called children:children
and25:and filmed:filmed birth:birth
so26:so next:next itch:itch relax:relax
its27:it's probably:probably just27:just mosquito27:mosquito bite27:bite`.split(/\s+/).map(x => x.split(':'));
const a = {}; { let i = 0; for (const [n, w] of LIST){ while (i < words.length && norm(words[i][2]) !== norm(w)) i++; if (i >= words.length) throw new Error('anchor ' + n); a[n] = words[i][0]; a[n + '_e'] = words[i][1]; i++; } }
const TAIL = .62, LOOP = +(a.bite27_e + TAIL).toFixed(2), TOTAL = +(LOOP + .34).toFixed(2);
// [scene, start]
const shots = [['mbOpen', 0], ['mbBack', a.and2], ['mbKidnap', a.on3], ['mbGlue', a.she], ['mbLetGo', a.and5], ['mbBite', a.then], ['mbHatch', a.your7], ['mbDive', a.and8], ['mbEat', a.now], ['mbButt', a.and10], ['mbPinch', a.so11], ['mbAlarm', a.bad], ['mbHooks', a.its13], ['mbDoctor', a.your14], ['mbMonth', a.and15], ['mbPeanut', a.six],
  ['mbHow', a.so17], ['mbBacon', a.bacon], ['mbDocs', a.in19], ['mbNoAir', a.so20], ['mbMoles', a.three], ['mbKept', a.but], ['mbRaise', a.he], ['mbFamily', a.called], ['mbBirth', a.and25], ['mbRelax', a.so26], ['mbLast', a.its27], ['mbLoop', LOOP]].map(([n, t]) => [n, t - (t ? .02 : 0)]);
// captions: one word at a time; short words join the next one; * = yellow
const HOT = new Set('scratch mosquito bite scratches back belize fly kidnapped glued eggs belly go bit warm hatched baby crawled in eating breathes butt squeeze bad idea hooks holding doctor bug cream month moving six peanut out bacon ninetythree ten nobody breathe three air kept two arm children filmed birth itch relax'.split(' ')), JOIN = new Set(['a', 'to', 'the', 'its', 'as', 'of', 'on', 'an', 'in', 'is', 'it']);
const caps = []; for (let i = 0; i < words.length; i++){ let [s, e, w] = words[i], txt = w; const key = norm(w).replace(/'/g, ''), hard = /[.,:?]$/.test(w); const mk = q => HOT.has(norm(q).replace(/'/g, '')) ? `*${q}*` : q; if (JOIN.has(key) && !hard && words[i + 1] && !JOIN.has(norm(words[i + 1][2]).replace(/'/g, ''))){ const n = words[i + 1]; txt = w + ' ' + mk(n[2]); e = n[1]; i++; } else txt = JOIN.has(key) && !hard ? w : mk(w); caps.push([s, e, txt]); }
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : LOOP; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const run = (t0, t1, step, f) => { for (let t = t0, i = 0; t < t1 - .02; t += step, i++) f(t, i); };
// 1 the mosquito's needle is in your arm: it drinks, it leaves, your finger scratches / 2 a hole, two eyes, and it scratches back
const off1 = a.mosquito - .08, burst2 = a.scratches - .07;
add(0, 'stamp', .9); add(0, 'sting', .6); add(0, 'squish', .8, .2); add(.17, 'glug', 1.0, +(off1 - .19).toFixed(2)); add(off1, 'pop', 1.0); add(off1 + .06, 'whine', .8, .4); add(off1 + .07, 'boing', .5); for (const h of [0, .19, .37]) add(a.bite + h, 'scrape', .75, .13);
add(a.and2, 'squish', .7, .16); add(a.and2 + .09, 'pop', .45); add(a.and2 + .17, 'tick', 1.0); add(a.and2 + .22, 'tick', .8); add(burst2, 'boing', .7); add(burst2, 'pop', .9); add(burst2 + .02, 'boom', .6);
for (const [i, h] of [a.scratches + .06, a.scratches + .19, a.scratches + .32].entries()){ add(h - .06, 'whoosh', .5, .14); add(h, i % 2 ? 'scrape' : 'shing', i % 2 ? .6 : .4, .2); } add(a.back - .04, 'whoosh', .5, .2); add(a.back + .01, 'boom', .9); add(a.back_e - .02, 'sting', .8); add(a.back + .28, 'hit', .6);
// 3 Belize, and the fly behind the leaf / 4 the glue / 5 it lets it go
add(a.on3 - .02, 'whine', .75, +(a.fly - a.on3 - .05).toFixed(2)); add(a.belize - .07, 'whoosh', .4, .2); add(a.belize, 'stamp', .5); add(a.belize_e + .04, 'tick', 1.0); add(a.fly - .14, 'whoosh', .7, .26); add(a.fly, 'sting', .45); add(a.fly - .04, 'buzz', .75, +(a.kidnapped - a.fly).toFixed(2)); add(a.kidnapped - .12, 'whoosh', .8, .2); add(a.kidnapped + .04, 'stamp', .9); add(a.kidnapped + .05, 'squish', .5, .2); add(a.kidnapped + .1, 'skitter', 1.0, +(a.mosquito3 - a.kidnapped - .12).toFixed(2)); add(a.mosquito3 - .06, 'boing', .3); add(a.mosquito3_e - .02, 'buzz', .8, .36); add(a.she - .3, 'whoosh', .5, .26);
for (const h of [a.glued - .02, a.glued + .17, a.eggs - .15, a.eggs + .03, a.eggs + .21, a.belly - .06]){ add(h - .02, 'squish', .7, .16); add(h + .03, 'pop', .45); } add(a.belly_e - .06, 'hit', .6); add(a.belly_e - .04, 'whine', .4, .26);
add(a.and5 - .06, 'plip', .6); add(a.let - .02, 'whoosh', .5, .24); add(a.let + .06, 'whine', .55, +(a.then - a.let - .06).toFixed(2)); add(a.go_e + .02, 'ding', .45);
// 6 the needle / 7 98.6 and they hatch / 8 into the bite
add(a.then - .02, 'whine', .75, +(a.mosquito6 - a.then + .1).toFixed(2)); add(a.mosquito6 + .02, 'tick', .8); add(a.bit - .1, 'whoosh', .4, .14); add(a.bit + .01, 'sting', 1.0); add(a.bit + .02, 'hit', .8); add(a.you6_e, 'glug', .8, +(a.your7 - a.you6_e).toFixed(2));
add(a.your7 - .02, 'heart', 1.0, +(a.so7 - a.your7).toFixed(2)); add(a.your7 + .06, 'pop', .4); add(a.warm_e - .02, 'ding', .8); add(a.warm - .1, 'sizzle', .25, .5); add(a.so7, 'scrape', .3, .3); for (let j = 0; j < 6; j++){ add(a.eggs7 + j*.05, 'crunch', .2); add(a.hatched + j*.085, 'pop', .5); } add(a.hatched, 'crunch', .5);
add(a.and8 + .2, 'boing', .5); add(a.and8 + .24, 'squish', .4, .16); add(a.one + .1, 'tick', 1.0); add(a.one_e, 'stamp', .35); add(a.crawled - .04, 'skitter', 1.0, +(a.right - a.crawled).toFixed(2)); add(a.right - .04, 'whoosh', .6, .24); add(a.right + .18, 'squish', 1.0, .24); add(a.in8_e + .04, 'pop', 1.2); add(a.in8_e + .01, 'boom', .6); add(a.in8_e + .03, 'splash', .3);
// 9 dinner / 10 the snorkel and what it is plugged into
add(a.now - .02, 'whoosh', .45, .3); add(a.eating, 'crunch', 1.1); add(a.eating + .02, 'squish', .4, .2); add(a.eating + .19, 'crunch', .5); add(a.you9_e, 'crunch', 1.1); add(a.you9 + .01, 'boom', .4); add(a.you9_e + .1, 'crunch', .55); add(a.you9_e + .19, 'crunch', .4);
add(a.breathes - .04, 'spray', .5, +(a.breathes_e - a.breathes).toFixed(2)); add(a.through - .1, 'whoosh', .8, .4); add(a.butt - .03, 'boing', .7); add(a.butt - .02, 'pop', .7); add(a.butt_e - .02, 'toot', 1.2, .32);
// 11 squeeze / 12 alarm / 13 the hooks
add(a.squeeze - .1, 'whoosh', .4, .16); add(a.squeeze, 'squish', 1.2, .5); add(a.squeeze, 'stamp', .5); add(a.squeeze + .1, 'creep', .5, +(a.bad - a.squeeze - .1).toFixed(2)); add(a.it11_e, 'squish', .9, .2);
add(a.bad - .02, 'alarm', 1.25, +(a.its13 - a.bad).toFixed(2)); add(a.bad, 'boom', .8); add(a.idea, 'hit', .6); add(a.idea_e, 'sting', .6);
for (let i = 0; i < 9; i++) add(a.covered + i*.05, 'tick', .8); add(a.covered - .02, 'scrape', .4, .5); add(a.hooks - .06, 'shing', 1.2); add(a.hooks + .02, 'stamp', .9); add(a.hooks + .02, 'boom', .7); add(a.and13 + .06, 'squish', .9, .24); add(a.holding, 'stamp', .9); add(a.holding + .02, 'crunch', .5); add(a.holding + .2, 'squish', .8, .24); add(a.on13, 'stamp', .8); add(a.on13 + .01, 'boom', .7);
// 14 the doctor, the cream / 15 all month / 16 a peanut
add(a.your14 - .02, 'whoosh', .35, .3); add(a.doctor - .06, 'pop', .4); add(a.says + .04, 'boing', .25); add(a.its14 - .06, 'whoosh', .4, .2); add(a.its14 - .02, 'pop', .8); add(a.bug_e, 'ding', .5); add(a.use - .06, 'whoosh', .4, .22); add(a.cream - .02, 'squish', 1.1, .34); add(a.cream_e, 'pop', .5); add(a.cream_e + .02, 'ding', .4);
for (const h of [a.and15 + .1, a.all15, a.all15 + .15, a.month, a.month + .14]){ add(h - .04, 'whoosh', .4, .18); add(h + .02, 'stamp', .35); } for (const h of [a.all15 + .08, a.month_e, a.month_e + .1]) add(h, 'crunch', .3); add(a.that15 - .02, 'night', 1.0, +(a.six - a.that15).toFixed(2)); add(a.bite15, 'squish', .5, .3); add(a.keeps, 'squish', .8, .35); add(a.moving - .14, 'whoosh', .4, .16); add(a.moving + .04, 'squish', .7, .3); add(a.moving_e - .06, 'sting', .6);
[a.six - .02, a.six + .2, a.weeks, a.weeks + .15, a.later, a.later + .16].forEach((h, i) => { add(h, 'pop', .35 + .05*i); add(h, 'plip', .3); }); add(a.size, 'ding', .35); add(a.peanut - .12, 'whoosh', .4, .2); add(a.peanut + .02, 'stamp', .9); add(a.peanut + .02, 'boom', .5); add(a.peanut_e, 'plip', .6);
// 17 three bad ideas / 18 bacon / 19 1993
add(a.so17 - .02, 'whoosh', .3, .16); add(a.so17 + .06, 'shing', .4); add(a.how_e, 'squish', .5, .16); add(a.get - .06, 'pop', .6); add(a.get - .05, 'glug', .9, .28); add(a.out - .1, 'whoosh', .4, .16); add(a.out - .04, 'dryer', 1.1, +(a.bacon - a.out - .24).toFixed(2)); add(a.bacon - .2, 'tick', .9);
add(a.bacon + .04, 'stamp', 1.0); add(a.bacon + .04, 'boom', .6); add(a.bacon, 'sizzle', 1.4, +(a.nineteen - a.bacon).toFixed(2)); add(a.bacon_e - .04, 'ding', .9);
add(a.in19 - .02, 'rewind', .7, .34); for (const h of [a.in19 + .02, a.nineteen - .02, a.nineteen + .12]) add(h, 'pop', .5); add(a.ninety - .02, 'stamp', .9); add(a.ninety, 'boom', .6); add(a.ninety_e, 'ding', .4); add(a.doctors - .08, 'whoosh', .45, .22); add(a.doctors, 'boing', .35); add(a.doctors + .04, 'sizzle', .7, .4);
for (let i = 0; i < 10; i++){ add(a.covered19 + .07 + i*.08, 'stamp', .42); add(a.covered19 + .07 + i*.08, 'squish', .35, .1); } add(a.them_e - .02, 'ding', .35); add(a.bacon19, 'sizzle', 1.3, +(a.so20 - a.bacon19 + .1).toFixed(2));
// 20 no air / 21 three hours, ten heads
add(a.so20 - .02, 'stamp', .7); add(a.so20, 'squish', .8, .3); add(a.nobody - .04, 'heart', 1.2, +(a.three - a.nobody).toFixed(2)); for (const h of [a.nobody, a.nobody + .2, a.breathe, a.breathe + .22]) add(h, 'kick', .45); add(a.nobody_e, 'creep', .7, +(a.three - a.nobody_e).toFixed(2)); add(a.breathe_e, 'glug', .6, .28);
for (const h of [a.three + .18, a.hours + .14, a.later21 + .14]){ add(h, 'tick', 1.2); add(h, 'stamp', .4); } add(a.later21 + .1, 'scrape', .5, +(a.all21 - a.later21 - .1).toFixed(2)); add(a.all21 - .05, 'whoosh', .35, .2); add(a.all21 + .08, 'sizzle', .5, .3); add(a.ten21 - .06, 'moles', .62, .5); add(a.up_e - .06, 'ding', .4); add(a.air_e - .08, 'gasp', 1.4, .3); add(a.air_e + .02, 'whoosh', .35, .24); add(a.air_e + .06, 'squish', .6, .2);
// 22 mine! / 23 the cradle / 24 the photo / 25 the birth
add(a.but - .02, 'whoosh', .3, .2); add(a.but + .24, 'tick', .8); add(a.scientist - .04, 'tick', .8); add(a.scientist + .3, 'tick', .8); add(a.kept - .12, 'whoosh', .7, .2); add(a.kept + .01, 'stamp', 1.0); add(a.kept + .01, 'hit', .5); add(a.his_e, 'pop', .5); add(a.his_e + .12, 'plip', .4);
add(a.he - .02, 'musicbox', .7, +(a.called - a.he + .06).toFixed(2)); add(a.two - .04, 'pop', .6); add(a.two + .12, 'pop', .6); add(a.two23 - .06, 'whoosh', .35, .2); add(a.two23, 'pop', .45); add(a.months - .06, 'whoosh', .5, .24); add(a.months + .02, 'stamp', .35);
add(a.called - .02, 'pop', .3); add(a.children - .02, 'shutter', 1.4); add(a.children - .02, 'whoosh', .4, .3); add(a.children_e - .02, 'ding', .6);
add(a.and25 - .04, 'tick', .5); add(a.and25_e + .02, 'tick', .7); add(a.filmed, 'squish', .4, +(a.birth - a.filmed).toFixed(2)); add(a.filmed + .04, 'heart', .7, .4); add(a.birth, 'pop', 1.1); add(a.birth + .04, 'boing', .6); add(a.birth, 'splash', .3); add(a.birth_e - .04, 'tada', .7, .3);
// 26 an itch... relax / 27 another mosquito lands, with a baby on board / the loop: its needle comes down (and goes in at 0)
add(a.so26 - .02, 'whoosh', .3, .2); add(a.so26 + .04, 'scrape', .4, +(a.itch - a.so26 - .06).toFixed(2)); add(a.itch_e - .04, 'heart', 1.1, +(a.relax - a.itch_e + .3).toFixed(2)); add(a.relax_e, 'ding', .35); add(a.its27 - .06, 'whoosh', .2, .2); add(a.its27_e, 'scrape', .3, .42);
add(a.just27 + .1, 'whine', .38, +(a.bite27_e - a.just27 - .1).toFixed(2)); for (const h of [-.03, .03, .09]) add(a.bite27_e + h, 'tick', .9); add(a.bite27_e + .1, 'stamp', .35); add(a.bite27_e + .38, 'shing', .5); add(LOOP - .02, 'whoosh', .5, .24); add(TOTAL - .13, 'whoosh', .6, .13);
F.sort((x, y) => x[0] - y[0]);
// ---------------------------------------------------------------- write
const MBX = {...Object.fromEntries(Object.entries(a).map(([k, v]) => [k, +v.toFixed(3)])), loop: LOOP, total: TOTAL}, out = [];
out.push(`// "That's Not a Mosquito Bite" (2D; see guion.md). Scenes: Mauricio-New-Plantels/bite2d-scenes.js. Generated by gen.js from words.json.
window.MBX = ${JSON.stringify(MBX)};
VIDEO({
  ${fs.existsSync(path.join(__dirname, 'voice.mp3')) ? "voice:'voice.mp3', env:'voice_env.js'," : '// voice: not recorded yet'}
  title: "That's Not a Mosquito Bite",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: true,
  captionStyle: {one:true, y:1400, size:96, hot:'#FFC72C'},
  captions: [`);
for (let i = 0; i < caps.length; i += 6) out.push('    ' + caps.slice(i, i + 6).map(([s, e, w]) => `[${s.toFixed(2)}, ${e.toFixed(2)}, ${JSON.stringify(w)}]`).join(', ') + ',');
out.push('  ],\n  sfx: ['); for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: ['); shots.forEach(([n, s], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL; out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); }); out.push('  ],\n});\n');
fs.writeFileSync(path.join(__dirname, 'video.js'), out.join('\n')); console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
