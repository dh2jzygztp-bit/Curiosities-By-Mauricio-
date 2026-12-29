// gen.js: builds video.js for "You Gave Your Chicken a Dinosaur Tail" from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/chick2d-scenes.js (drawings: chick2d-art.js, chick2d-sets.js); they read the word times from window.CKX. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const LIST = `your:your chicken:chicken just:just remembered:remembered its:it's dinosaur:dinosaur
you:you gave:gave dinosaur2:dinosaur tail:tail
and3:and now3:now it3:it walks:walks like3:like t3:t rex3:rex
that:that part:part is4:is real:real
and5:and scientists:scientists who:who did:did won:won ten:ten trillion:trillion dollars:dollars
normal:normal chickens:chickens walk6:walk like6:like you6:you at6:at am:am sneaking:sneaking fridge:fridge
crouched:crouched knees:knees bent:bent very:very suspicious:suspicious
because:because millions:millions years:years ago:ago they:they traded:traded giant:giant tail10:tail for10:for wings:wings
terrible:terrible deal:deal
so12:so you12:you give:give tail12:tail back:back to12:to two:twodayold chick:chick
one13:one stick:stick one14:one tiny:tiny jacket:jacket
every:every five:five days:days it15:it needs:needs new15:new jacket15:jacket and15:and bigger:bigger tail15:tail
congrats:congratulations youre:you're tailor:tailor
then18:then one18:one morning:morning it18:it stands:stands up:up
and19:and it19:it looks:looks you19:you like19:like youre19:you're nugget:nugget
it20:it doesnt:doesn't sneak:sneak anymore:anymore
it21:it walks21:walks from:from hips:hips like21:like supermodel:supermodel or:or t21:t rex21:rex
every22:every time:time it22:it turns:turns around:around you22:you need:need new22:new kitchen:kitchen
your23:your dog:dog moves:moves out:out
and24:and ten24:ten trillion24:trillion dollars24:dollars zim:zimbabwean
a26:a few:few cents:cents
that27:that buys:buys you27:you half:half dino:dino nugget27:nugget
so28:so you28:you hide:hide it28:it where:where your28:your chicken28:chicken will:will never:never look:look`.split(/\s+/).map(x => x.split(':'));
const a = {}; { let i = 0; for (const [n, w] of LIST){ while (i < words.length && norm(words[i][2]) !== norm(w)) i++; if (i >= words.length) throw new Error('anchor ' + n); a[n] = words[i][0]; a[n + '_e'] = words[i][1]; i++; } }
const TAIL = .62, LOOP = +(a.look_e + TAIL).toFixed(2), TOTAL = +(LOOP + .34).toFixed(2);
// [scene, start]
const shots = [['ckOpen', 0], ['ckTail', a.you], ['ckWalk', a.and3], ['ckReal', a.that], ['ckPrize', a.and5], ['ckSneak', a.normal], ['ckCrouch', a.crouched], ['ckKnees', a.knees], ['ckLight', a.very], ['ckPast', a.because], ['ckPawn', a.they], ['ckFlop', a.terrible], ['ckEgg', a.so12], ['ckStick', a.one13], ['ckJacket', a.one14], ['ckGrow', a.every],
  ['ckCongrats', a.congrats], ['ckTailor', a.youre], ['ckMirror', a.then18], ['ckNugget', a.and19], ['ckDoor', a.it20], ['ckModel', a.it21], ['ckRex', a.or], ['ckKitchen', a.every22], ['ckDog', a.your23], ['ckRich', a.and24], ['ckZim', a.zim], ['ckCents', a.a26], ['ckHalf', a.that27], ['ckHide', a.so28], ['ckDark', a.where], ['ckLoop', LOOP]].map(([n, t]) => [n, t - (t ? .02 : 0)]);
// captions: one word at a time; short words join the next one; * = yellow. "3 a.m." and "T. rex" are put together by hand
const HOT = new Set('chicken remembered dinosaur tail walks rex real scientists won ten trillion dollars sneaking fridge crouched knees bent suspicious millions giant wings terrible deal back twodayold chick stick tiny jacket five new bigger congratulations tailor morning stands up looks nugget sneak hips supermodel turns kitchen dog moves out zimbabwean cents half dino hide never look'.split(' ')), JOIN = new Set(['a', 'to', 'the', 'its', 'as', 'of', 'on', 'an', 'is', 'it', 'by', 'at', 'or']);
const W = []; for (let i = 0; i < words.length; i++){ const [s, e, w] = words[i]; if (norm(w) === 'am'){ W.push([11.9, a.sneaking - .06, '3~a.m.', 1]); continue; } if (norm(w) === 't' && words[i + 1] && norm(words[i + 1][2]) === 'rex'){ W.push([s, words[i + 1][1], 'T.~rex' + (/[?!]$/.test(words[i + 1][2]) ? words[i + 1][2].slice(-1) : '.'), 1]); i++; continue; } W.push([s, e, w]); }
const caps = []; for (let i = 0; i < W.length; i++){ let [s, e, w, hot] = W[i], txt = w; const key = norm(w).replace(/'/g, ''), hard = /[.,:?]$/.test(w); const mk = (q, h) => h || HOT.has(norm(q).replace(/'/g, '')) ? `*${q}*` : q; if (JOIN.has(key) && !hard && W[i + 1] && !JOIN.has(norm(W[i + 1][2]).replace(/'/g, ''))){ const n = W[i + 1]; txt = w + ' ' + mk(n[2], n[3]); e = n[1]; i++; } else txt = JOIN.has(key) && !hard ? w : mk(w, hot); caps.push([s, e, txt]); }
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : LOOP; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const n = (from, to, step, k, g) => { for (let t = from; t < to - .01; t += step) add(t, k, g); }, dur = (x, y) => +Math.max(.12, y - x).toFixed(2);
// a T. rex comes out of your chicken, looks at you, roars; and she swallows it
add(0, 'roar', .7, .8); add(0, 'boom', .25); add(0, 'squish', .3, .4); add(a.remembered - .1, 'whoosh', .6, .2); add(a.remembered + .04, 'creep', .5, .5); add(a.dinosaur - .04, 'roar', 1.3, .44); add(a.dinosaur, 'boom', .7); add(a.dinosaur + .38, 'glug', .9, .22); add(a.dinosaur + .44, 'stamp', .7); add(a.dinosaur + .48, 'pop', .6); add(a.dinosaur + .56, 'growl', .7, .2);
// the tail goes on, and slaps you
add(a.you - .02, 'whoosh', .4, .2); add(a.dinosaur2, 'whine', .3, dur(a.dinosaur2, a.tail - .04)); add(a.tail + .02, 'stamp', .9); add(a.tail + .02, 'squish', .4, .2); add(a.tail + .2, 'bagawk', .9, .36); add(a.tail + .22, 'hit', .9); add(a.tail + .22, 'stamp', .4); add(a.tail + .34, 'boing', .5);
// the glass trembles; three steps; the roar
add(a.and3 + .04, 'stamp', 1.0); add(a.and3 + .04, 'rumble', .8, .36); add(a.and3 + .12, 'plip', .5); add(a.now3 + .14, 'stamp', 1.3); add(a.now3 + .14, 'boom', .6); add(a.now3 + .22, 'plip', .6); for (const [d, g] of [[.05, .8], [.29, .9], [.57, 1.0]]){ add(a.it3 + d, 'stamp', g); add(a.it3 + d, 'rumble', .35, .2); } add(a.t3, 'stamp', 1.0); add(a.t3 - .02, 'roar', 1.1, dur(a.t3, a.rex3_e + .1)); add(a.rex3_e + .3, 'cluck', .9);
// REAL
add(a.that, 'cluck', .5); add(a.part, 'cluck', .4); add(a.real - .1, 'whoosh', .5, .16); add(a.real + .05, 'stamp', 1.3); add(a.real + .05, 'boom', .8); add(a.real + .06, 'hit', .5); add(a.real + .2, 'boing', .35);
// ten trillion dollars
add(a.and5 - .02, 'whoosh', .4, .3); add(a.scientists, 'ding', .35); add(a.won - .02, 'tada', .7, .5); add(a.won, 'applause', .5, dur(a.won, a.normal - .1)); add(a.ten, 'kaching', .8); add(a.trillion - .06, 'whoosh', .6, .4); add(a.trillion + .06, 'rumble', .5, .5); add(a.dollars - .06, 'kaching', 1.1); add(a.dollars - .04, 'stamp', .7);
// 3 a.m.: on tiptoe to the fridge
add(a.normal, 'night', 1.0, dur(a.normal, a.very)); n(a.normal + .2, a.fridge - .1, .413, 'plip', .45); n(a.you6 + .2, a.fridge, .413, 'tick', .7); add(a.you6 - .1, 'boing', .22); add(a.fridge - .1, 'creep', .5, .34);
add(a.crouched + .08, 'boing', .6); add(a.crouched + .1, 'stamp', .45); add(a.crouched + .32, 'tick', .6); add(a.knees - .02, 'whoosh', .3, .2); add(a.bent, 'crunch', 1.3); add(a.bent + .05, 'crunch', .9); add(a.bent + .06, 'boing', .4);
// caught
add(a.very - .02, 'sting', 1.0); add(a.very, 'ding', .4); add(a.suspicious - .02, 'growl', .6, .26); add(a.suspicious + .24, 'whoosh', .9, .24); add(a.suspicious + .46, 'plip', .7); add(a.suspicious + .5, 'cluck', .5);
// the good old days
add(a.because - .02, 'whoosh', 1.0, .24); add(a.because, 'scrape', .5, .16); add(a.because + .16, 'stamp', .8); add(a.millions + .06, 'stamp', .8); add(a.years, 'musicbox', .6, dur(a.years, a.they)); add(a.years + .08, 'cluck', .7); add(a.ago, 'heart', .5, .3);
// the pawn shop
add(a.they - .02, 'ding', .7); add(a.traded, 'whoosh', .35, .3); add(a.giant + .04, 'fall', .5, dur(a.giant + .04, a.tail10)); add(a.tail10 + .02, 'stamp', 1.3); add(a.tail10 + .02, 'boom', .7); add(a.tail10 + .04, 'squish', .4, .2); add(a.for10 - .02, 'scrape', .6, .22); add(a.wings - .03, 'pop', .5); add(a.wings_e - .04, 'kaching', .95); add(a.wings_e + .06, 'growl', .45, .24);
// it does not fly
add(a.terrible - .04, 'skitter', 1.1, dur(a.terrible, a.deal)); add(a.terrible + .24, 'fall', .6, dur(a.terrible + .24, a.deal)); add(a.deal + .04, 'boom', .55); add(a.deal + .04, 'stamp', .45); add(a.deal + .05, 'squish', .25, .2); add(a.deal_e + .02, 'boing', .9);
// the chick, the stick, the jacket
add(a.so12 - .02, 'tada', .5, .4); add(a.back, 'whoosh', .3, .16); add(a.to12 - .1, 'whoosh', .7, .28); n(a.to12 + .1, a.two, .07, 'tick', .5); add(a.two, 'crunch', 1.0); add(a.two + .02, 'pop', .9); add(a.two + .3, 'peep', .8); add(a.chick, 'peep', 1.2);
add(a.one13 - .02, 'whoosh', .4, .14); add(a.stick + .02, 'stamp', 1.0); add(a.stick + .02, 'hit', .5); add(a.stick + .04, 'boing', .9); add(a.stick + .06, 'peep', 1.0);
add(a.tiny - .04, 'velcro', 1.2, .34); add(a.jacket + .02, 'shing', .6); add(a.jacket + .02, 'tada', .5, .4); add(a.jacket + .2, 'peep', .7);
// it grows, and grows
for (const [i, h] of [a.five + .02, a.days + .04, a.new15 + .02, a.jacket15 + .06].entries()){ add(h, 'pop', .6 + .06*i); add(h, 'crunch', .25); add(h + .1, 'velcro', .35, .16); add(h + .16, 'peep', .5); }
add(a.and15 - .02, 'pop', 1.2); add(a.and15 + .04, 'cluck', .9); add(a.bigger, 'fall', .7, dur(a.bigger, a.tail15 + .02)); add(a.tail15 + .04, 'stamp', 1.3); add(a.tail15 + .04, 'boom', .7); add(a.tail15 + .06, 'bagawk', .9, .4); add(a.tail15 + .16, 'boing', .5);
add(a.congrats, 'pop', 1.0); add(a.congrats + .06, 'toot', 1.2, .4); add(a.congrats + .02, 'applause', .3, .7); add(a.congrats + .54, 'whine', .3, .2);
add(a.youre - .02, 'whoosh', .5, .3); n(a.youre + .04, a.then18 - .06, .12, 'tick', .7); add(a.tailor + .16, 'squish', .9, .22); add(a.tailor + .16, 'stamp', .7);
// the mirror
for (const h of [0, .14, .28, .42, .56, .7, .84]) add(a.then18 + h, 'scrape', .34, .09); add(a.it18 - .02, 'creep', 1.0, dur(a.it18, a.up)); add(a.stands + .06, 'stamp', .5); add(a.up + .02, 'sting', 1.2); add(a.up + .04, 'gasp', .7); add(a.up + .28, 'plip', .8);
// you are the nugget
add(a.and19, 'heart', .7, dur(a.and19, a.you19)); add(a.looks, 'whoosh', .25, .14); add(a.you19 - .04, 'whoosh', .15, .12); add(a.like19 + .1, 'cluck', .45); add(a.youre19 - .06, 'ding', .5); add(a.youre19, 'sizzle', .4, dur(a.youre19, a.it20)); n(a.youre19 + .06, a.it20 - .06, .085, 'tick', .22); add(a.nugget_e, 'boing', .4);
// the door
add(a.doesnt + .05, 'boom', 1.4); add(a.doesnt + .05, 'crunch', 1.2); add(a.doesnt + .05, 'stamp', 1.0); add(a.doesnt + .08, 'whoosh', .9, .44); add(a.doesnt + .36, 'stamp', .9); add(a.doesnt + .58, 'stamp', .55); add(a.anymore_e + .03, 'growl', .5, .24);
// the catwalk
add(a.it21, 'drums', .55); for (const h of [a.it21 + .08, a.it21 + .4, a.hips - .1, a.hips + .16, a.supermodel - .04, a.supermodel + .16, a.supermodel + .34, a.supermodel + .52]) add(h, 'shutter', .7); n(a.it21 + .1, a.supermodel + .2, .334, 'tick', 1.0); add(a.supermodel + .3, 'shing', .6);
add(a.or, 'stamp', 1.1); add(a.or + .2, 'stamp', .8); add(a.or + .2, 'rumble', .25, .2); add(a.t21 + .02, 'roar', 1.0, dur(a.t21, a.every22 - .06)); for (const h of [0, .14, .3, .44]) add(a.t21 + h, 'shutter', .6);
// the kitchen
add(a.turns - .04, 'whoosh', 1.0, .24); add(a.turns + .07, 'crunch', 1.3); add(a.turns + .07, 'stamp', .7); add(a.turns + .1, 'shing', .5); add(a.around - .02, 'whoosh', 1.0, .24); add(a.around + .11, 'boom', 1.0); add(a.around + .11, 'crunch', 1.4); add(a.around + .12, 'hit', .6); add(a.around + .16, 'fall', .5, .34); add(a.around + .54, 'boing', .8);
for (const [d, g] of [[.66, .4], [.8, .3], [1.02, .4]]) add(a.turns + d, 'crunch', g); add(a.kitchen + .02, 'stamp', 1.0); add(a.kitchen + .03, 'crunch', .7); add(a.kitchen + .16, 'cluck', .8);
// the dog
for (const h of [a.your23 + .06, a.dog + .12, a.out - .08, a.out + .18]){ add(h, 'stamp', .6); add(h, 'crunch', .5); add(h, 'rumble', .3, .2); } n(a.your23 + .02, a.out - .04, .185, 'tick', 1.0); add(a.out + .06, 'whine', .6, .24);
// rich... in Zimbabwe
add(a.and24 - .02, 'tada', .8, .6); add(a.trillion24, 'kaching', 1.0); add(a.dollars24, 'applause', .4, .5); add(a.zim - .22, 'scrape', .6, .17); add(a.zim + .3, 'spray', .25, .34); add(a.zim + .62, 'spray', .95, dur(a.zim + .62, a.a26 + .02)); add(a.zim + .6, 'fall', .45, dur(a.zim + .6, a.a26 + .02));
for (const [h, g] of [[a.a26 + .14, 1.0], [a.few + .14, 1.0], [a.cents + .04, 1.2]]) add(h, 'coin', g); add(a.cents + .16, 'skitter', .4, dur(a.cents + .16, a.that27));
// half a dino nugget
add(a.that27 - .02, 'pop', .7); add(a.half - .12, 'whoosh', .6, .16); add(a.half + .04, 'stamp', 1.3); add(a.half + .04, 'crunch', 1.2); add(a.half + .05, 'shing', .8); add(a.dino - .1, 'whoosh', .4, .3); add(a.nugget27_e, 'boing', .6);
// the freezer
add(a.so28 - .02, 'whoosh', .4, .3); add(a.hide + .04, 'crunch', .5); add(a.hide + .02, 'squish', .4, .12); add(a.hide + .13, 'tick', .4); add(a.where - .11, 'boom', .45); add(a.where - .11, 'stamp', .7);
add(a.where + .08, 'heart', .45, dur(a.where + .08, a.will)); add(a.chicken28, 'pop', .4); add(a.chicken28 + .02, 'sting', .25); add(a.chicken28 + .3, 'tick', .25); add(a.never - .02, 'crunch', 1.4); add(a.never + .1, 'crunch', .8); add(a.never + .2, 'glug', .9, .2); add(a.look_e + .04, 'creep', .5, dur(a.look_e, LOOP)); add(LOOP - .34, 'growl', 1.0, .4);
add(LOOP + .06, 'squish', .6, .24); add(LOOP + .04, 'whoosh', .8, .28);
F.sort((x, y) => x[0] - y[0]);
// ---------------------------------------------------------------- write
const CKX = {...Object.fromEntries(Object.entries(a).map(([k, v]) => [k, +v.toFixed(3)])), loop: LOOP, total: TOTAL}, out = [];
out.push(`// "You Gave Your Chicken a Dinosaur Tail" (2D; see guion.md). Scenes: Mauricio-New-Plantels/chick2d-scenes.js. Generated by gen.js from words.json.
window.CKX = ${JSON.stringify(CKX)};
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: "You Gave Your Chicken a Dinosaur Tail",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: true,
  captionStyle: {one:true, y:1400, size:96, hot:'#FFC72C'},
  captions: [`);
for (let i = 0; i < caps.length; i += 6) out.push('    ' + caps.slice(i, i + 6).map(([s, e, w]) => `[${s.toFixed(2)}, ${e.toFixed(2)}, ${JSON.stringify(w)}]`).join(', ') + ',');
out.push('  ],\n  sfx: ['); for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: ['); shots.forEach(([n, s], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL; out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); }); out.push('  ],\n});\n');
fs.writeFileSync(path.join(__dirname, 'video.js'), out.join('\n')); console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
