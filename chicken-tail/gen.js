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
const W = []; for (let i = 0; i < words.length; i++){ const [s, e, w] = words[i]; if (norm(w) === 'am'){ W.push([11.9, a.sneaking - .06, '3 a.m.', 1]); continue; } if (norm(w) === 't' && words[i + 1] && norm(words[i + 1][2]) === 'rex'){ W.push([s, words[i + 1][1], 'T. rex' + (/[?!]$/.test(words[i + 1][2]) ? words[i + 1][2].slice(-1) : '.'), 1]); i++; continue; } W.push([s, e, w]); }
const caps = []; for (let i = 0; i < W.length; i++){ let [s, e, w, hot] = W[i], txt = w; const key = norm(w).replace(/'/g, ''), hard = /[.,:?]$/.test(w); const mk = (q, h) => h || HOT.has(norm(q).replace(/'/g, '')) ? `*${q}*` : q; if (JOIN.has(key) && !hard && W[i + 1] && !JOIN.has(norm(W[i + 1][2]).replace(/'/g, ''))){ const n = W[i + 1]; txt = w + ' ' + mk(n[2], n[3]); e = n[1]; i++; } else txt = JOIN.has(key) && !hard ? w : mk(w, hot); caps.push([s, e, txt]); }
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : LOOP; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const n = (from, to, step, k, g) => { for (let t = from; t < to - .01; t += step) add(t, k, g); }, dur = (x, y) => +Math.max(.12, y - x).toFixed(2);
// a T. rex comes out of your chicken, looks at you, roars; and she swallows it
add(0, 'roar', 1.15, .8); add(0, 'boom', .6); add(0, 'squish', .5, .4); add(a.remembered - .1, 'whoosh', .6, .2); add(a.remembered + .04, 'creep', .5, .5); add(a.dinosaur - .04, 'roar', 1.3, .44); add(a.dinosaur, 'boom', .7); add(a.dinosaur + .38, 'glug', .9, .22); add(a.dinosaur + .44, 'stamp', .7); add(a.dinosaur + .48, 'pop', .6); add(a.dinosaur + .56, 'growl', .7, .2);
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
