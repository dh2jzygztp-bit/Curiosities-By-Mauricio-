// gen.js: builds video.js for "gecko → Allosaurus" from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/allo2d-scenes.js (drawings: allo2d-art.js); they read the word times from window.ALT. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8'));
const norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const LIST = `if0:if gecko0:gecko had0:had hunt:hunt stego0:stegosaurus it0:it turn:turn into:into this0:this
p1:problem one:one a1:a stego1:stegosaurus weighs:weighs as1:as much:much as2:as rhino:rhino
so1:so gecko1:gecko grows:grows thirty:thirty thousand:thousand times:times heavier:heavier lab1:this giant:giant mode:mode
but1:but belly:belly drags:drags ground:ground its1:it's truck:truck roller:roller skates:skates
so2:so stands:stands two:two legs:legs giant2:giant tail:tail balance:balance lab2:this seesaw:seesaw thats:that's half:half dinosaur:dinosaur
but2:but teeth:teeth tiny:tiny its2:it's cutting:cutting steak:steak toothpick:toothpick
so3:so grows3:grows jagged:jagged blades:blades and3:and broken:broken ones:ones grow3:grow back3:back lab3:these steakK:steak knives:knives
but3:but bite:bite weak:weak its3:it's axe:axe no:no swing:swing
so4:so jaws:jaws open:open wider:wider than:than tee:t rex:rex's and4:and whole:whole head4:head slams:slams down:down lab4:this guillotine:guillotine
but4:but stego4:stegosaurus hits:hits back4:back and5:and that5:that really:really happened:happened this5:this allo:allosaurus
sci:scientists found:found one6:one hole:hole tail6:tail bone6:bone and6:and stego6:stegosaurus spike:spike fits:fits
the7:the bone7:bone was:was healing:healing it8:it got:got away:away so9:so next:next time9:time gecko9:gecko stares:stares you9:you like:like that9:that remember:remember`.split(/\s+/).map(x => x.split(':'));
const a = {}; { let i = 0; for (const [n, w] of LIST){ while (i < words.length && norm(words[i][2]) !== w) i++; if (i >= words.length) throw new Error('anchor ' + n); a[n] = words[i][0]; a[n + '_e'] = words[i][1]; i++; } }
const TOTAL = +(a.remember_e + .27).toFixed(2);
const shots = [['Open', 0], ['P1', a.p1], ['Grow', a.so1], ['Giant', a.lab1], ['Belly', a.but1], ['Truck', a.its1], ['Stand', a.so2], ['Seesaw', a.lab2], ['Half', a.thats], ['Tiny', a.but2], ['Steak', a.its2], ['Blades', a.so3], ['Knives', a.lab3],
  ['Weak', a.but3], ['Axe', a.its3], ['Jaw', a.so4], ['Slam', a.and4], ['Guil', a.lab4], ['Hit', a.but4], ['Name', a.and5], ['Bone', a.sci], ['Heal', a.the7], ['Stare', a.so9]].map(([n, t]) => ['a2' + n, t]);
const Y = '#FFD23E';
const G = ['If your gecko', 'had to hunt', 'a *stegosaurus*', 'it would turn into', {big: 'this', color: '#FF9A2E'},
  '*Problem* *one*', 'a stegosaurus', 'weighs as much', 'as a *rhino*', 'So your gecko', 'grows', 'thirty thousand', 'times heavier', 'This is its', {big: 'GIANT MODE'},
  'but its *belly*', '*drags* on the ground', "It's like a truck", 'on roller skates', 'So it stands', 'on two legs', 'with a giant tail', 'for balance', 'This is its', {big: 'SEESAW'},
  "That's half", 'your dinosaur', 'but its *teeth*', 'are *tiny*', "It's like cutting", 'steak with', 'a toothpick', 'So it grows', 'jagged blades', 'and broken ones', 'grow back', 'These are its', {big: 'STEAK KNIVES'},
  'but its *bite*', 'is *weak*', "It's like an axe", 'with no swing', 'So its jaws', 'open wider', "than a T rex's", 'and its whole head', 'slams down', 'This is its', {big: 'GUILLOTINE'},
  'But a stegosaurus', '*hits* *back*', 'And that really', 'happened', 'This is', {big: 'Allosaurus', color: Y}, 'Scientists', 'found one', 'with a *hole*', 'in its tail bone', 'and a stegosaurus', 'spike fits it', 'The bone', 'was healing', 'It got away',
  'So next time', 'your gecko', '*stares* at you', 'like that', 'remember'];
let wi = 0; const caps = [];
const take = d => { const w = words[wi++]; if (!w || norm(d) !== norm(w[2])) throw new Error(`caption "${d}" vs "${w && w[2]}" @${wi - 1}`); return [w[0], w[1], d]; };
for (const g of G) caps.push(typeof g === 'string' ? {w: g.split(' ').map(take)} : {w: g.big.split(' ').map(take), big: true, ...(g.color ? {color: g.color} : {})});
if (wi !== words.length) throw new Error(`used ${wi} of ${words.length}`);
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = []; const add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const pops = (ks, g0, dg) => ks.forEach((k, i) => { add(a[k], 'pop', g0 + i*dg); add(a[k] + .01, 'boom', (g0 + i*dg)*.8); }), ticks = (t0, t1, n, g = .26) => { for (let i = 0; i < n; i++) add(t0 + i*(t1 - t0)/n, 'tick', g); };
{ const ram = a.it0 - .03, bite = a.stego0 + .2; add(0, 'drop', 1.0, .75); add(.78, 'crunch', .5); add(1.15, 'creep', .22, .2); add(a.stego0 - .04, 'whoosh', .5, .22); add(bite, 'crunch', .5); add(bite + .02, 'pop', .4); add(bite + .16, 'pop', .3); add(ram - .36, 'whoosh', .45, .28);
  add(ram - .12, 'whoosh', .8, .25); add(ram + .07, 'boom', 1.0); add(ram + .07, 'hit', 1.0); add(ram + .08, 'crunch', .8); add(ram + .2, 'whoosh', .4, .4); add(ram + .3, 'rumble', .35, .5); add(a.this0, 'sting', 1.0); add(a.this0 + .01, 'boom', .8); [.08, .17, .265, .36, .44].forEach((d, i) => add(a.this0 + d, i % 2 ? 'whoosh' : 'hit', .45, i % 2 ? .16 : undefined)); add(a.this0 + .56, 'rewind', .7, +(a.p1 - a.this0 - .58).toFixed(2)); }
add(a.p1, 'whoosh', .35, .3); add(a.p1 + .3, 'pop', .4); add(a.one + .05, 'boom', .8); add(a.one + .06, 'kick', .5); add(a.a1 - .05, 'whoosh', .35, .3); add(a.stego1 + .12, 'hit', .6); add(a.weighs, 'scrape', .4, .4); add(a.as1, 'pop', .4); add(a.as2 - .1, 'fall', .35, .25); add(a.rhino + .1, 'boom', .8); add(a.rhino + .11, 'hit', .5); add(a.rhino + .35, 'ding', .5);
add(a.so1, 'whoosh', .35, .3); pops(['grows', 'thirty', 'thousand', 'times', 'heavier'], .5, .11); ticks(a.grows + .1, a.heavier, 12); add(a.heavier + .03, 'kick', .6); add(a.lab1, 'whoosh', .4, .3); add(a.giant, 'ding', .6); add(a.giant + .01, 'boom', .6); add(a.giant + .02, 'rumble', .4, .8);
add(a.but1, 'whoosh', .3, .3); add(a.but1 + .02, 'pop', .42); add(a.belly + .05, 'scrape', .6, .6); add(a.drags, 'scrape', .5, .6); add(a.ground, 'hit', .4); add(a.its1, 'whoosh', .25, .25); add(a.truck - .1, 'pop', .55); add(a.roller, 'whoosh', .4, .4); add(a.skates, 'scrape', .3, .3);
add(a.so2, 'whoosh', .35, .3); add(a.stands, 'creep', .3, .5); add(a.two, 'stamp', .6); add(a.legs + .2, 'boom', .8); add(a.legs + .21, 'hit', .5); add(a.tail - .25, 'whoosh', .6, .4); add(a.tail + .05, 'pop', .5); add(a.balance, 'whoosh', .3, .4); add(a.balance + .4, 'whoosh', .22, .4); add(a.lab2, 'whoosh', .35, .3); add(a.seesaw, 'ding', .6); add(a.seesaw + .01, 'boom', .5);
add(a.thats, 'whoosh', .3, .3); ticks(a.half, a.dinosaur + .3, 9, .25); add(a.dinosaur + .32, 'ding', .55); add(a.but2, 'whoosh', .3, .3); add(a.but2 + .02, 'pop', .42); add(a.teeth, 'pop', .4); add(a.tiny, 'tick', .5); add(a.tiny + .12, 'tick', .5); add(a.its2, 'whoosh', .25, .25); add(a.steak - .1, 'pop', .5); add(a.steak + .1, 'scrape', .25, .4); add(a.toothpick + .18, 'crunch', .6);
add(a.so3, 'whoosh', .35, .3); pops(['grows3', 'jagged', 'blades'], .5, .13); add(a.blades + .05, 'scrape', .5, .3); add(a.and3, 'whoosh', .35, .3); add(a.broken, 'crunch', 1.0); add(a.broken + .01, 'hit', .6); add(a.grow3, 'squish', .4, .3); add(a.back3 + .1, 'ding', .55); add(a.lab3, 'whoosh', .4, .3); add(a.steakK, 'scrape', .6, .3); add(a.steakK + .01, 'sting', .7); add(a.steakK + .1, 'ding', .45); add(a.knives + .36, 'hit', .8);
add(a.but3, 'whoosh', .3, .3); add(a.but3 + .02, 'pop', .42); add(a.bite, 'hit', .4); add(a.bite + .26, 'tick', .5); add(a.bite + .52, 'tick', .5); add(a.weak, 'fall', .45, .35); add(a.its3, 'whoosh', .25, .25); add(a.axe - .1, 'pop', .5); add(a.swing, 'tick', .6);
add(a.so4, 'whoosh', .35, .3); add(a.open, 'creep', .4, .5); add(a.open, 'pop', .5); add(a.wider, 'pop', .6); add(a.wider + .1, 'boom', .8); add(a.than - .05, 'whoosh', .5, .3); add(a.rex, 'stamp', .65); add(a.and4, 'whoosh', .3, .4); add(a.slams, 'whoosh', .8, .4); add(a.down + .02, 'hit', 1.0); add(a.down + .03, 'crunch', 1.0); add(a.down + .04, 'boom', 1.0); add(a.lab4, 'whoosh', .4, .3); add(a.guillotine, 'sting', 1.0); add(a.guillotine + .01, 'scrape', .5, .3); add(a.guillotine + .1, 'ding', .45); add(a.guillotine + .56, 'hit', 1.0); add(a.guillotine + .57, 'kick', .6);
add(a.but4, 'whoosh', .35, .3); add(a.stego4, 'creep', .35, .6); add(a.hits, 'whoosh', .8, .35); add(a.back4 + .03, 'hit', 1.0); add(a.back4 + .04, 'boom', 1.0); add(a.back4 + .05, 'crunch', .7);
add(a.and5, 'whoosh', .4, .3); add(a.really, 'stamp', .9); add(a.really + .01, 'hit', .5); add(a.this5 - .04, 'whoosh', .35, .3); add(a.allo, 'sting', 1.0); add(a.allo + .01, 'boom', .8);
add(a.sci, 'whoosh', .4, .3); add(a.found - .15, 'whoosh', .35, .25); add(a.found, 'ding', .55); add(a.hole - .12, 'whoosh', .4, .3); add(a.hole, 'pop', .5); add(a.tail6, 'pop', .5); add(a.stego6, 'creep', .3, .8); add(a.fits - .1, 'whoosh', .5, .2); add(a.fits + .08, 'stamp', 1.0); add(a.fits + .09, 'hit', .6); add(a.fits + .2, 'ding', .7);
add(a.the7, 'whoosh', .3, .3); add(a.healing, 'ding', .5); [0, .15, .3].forEach((d, i) => add(a.healing + d, 'pop', .3 + i*.05)); add(a.it8 - .06, 'whoosh', .6, .5); for (let t = a.it8; t < a.so9 - .05; t += .21) add(t, 'hit', .32);
add(a.so9, 'whoosh', .35, .3); add(a.stares, 'whoosh', .4, .2); add(a.stares + .05, 'stamp', .5); add(a.like - .12, 'creep', .5, .8); add(a.like, 'rumble', .5, .9); add(a.that9, 'sting', .8); add(a.remember - .1, 'whoosh', .4, .3); 
shots.slice(1).forEach(([, t]) => { if (!F.some(e => Math.abs(e[0] - t) < .12 && e[1] === 'whoosh')) add(t, 'whoosh', .25, .25); }); F.sort((x, y) => x[0] - y[0]);
// ---------------------------------------------------------------- write
const ALT = {...Object.fromEntries(Object.entries(a).filter(([k]) => !k.endsWith('_e')).map(([k, v]) => [k, +v.toFixed(3)])), total: TOTAL}, out = [];
out.push(`// Gecko → Allosaurus short (2D; see guion.md). Four problems, four fixes. Scenes: Mauricio-New-Plantels/allo2d-scenes.js. Generated by gen.js from words.json.
window.ALT = ${JSON.stringify(ALT)};
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: "What if your gecko had to hunt a stegosaurus?",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: {h: 22, y: 1822},
  captionStyle: {capa:true, lower:true, font:'"Baloo 2"', weight:800, y:300, size:88, maxW:900, bigY:320, bigSize:150, bigColor:'#FFFFFF', hot:'#FF4A3D'},
  captions: [`);
for (const c of caps) out.push('    ' + JSON.stringify(c).replace(/"(\w+)":/g, '$1:') + ',');
out.push('  ],\n  sfx: ['); for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: ['); shots.forEach(([n, s], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL; out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); }); out.push('  ],\n});\n');
fs.writeFileSync(path.join(__dirname, 'video.js'), out.join('\n')); console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
