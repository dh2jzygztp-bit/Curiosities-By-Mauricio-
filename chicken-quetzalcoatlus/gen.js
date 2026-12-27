// gen.js: builds video.js for "chicken → Quetzalcoatlus" (3D) from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/quetz3d-scenes.js (places: quetz3d-sets.js, animals: quetz3d-art.js, engine: toon3d.js); they read the word times from window.CHKT. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8'));
const norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const LIST = `if0:if chick0:chicken had0:had hunt0:hunt dino0:dinosaurs it0:it turn0:turn into0:into quetz0:quetzalcoatlus
p1:problem one1:one rex1:rex your1:your chick1:chicken nug1:nugget so1:so grows1:grows tall1:tall gir1:giraffe lab1:this growth1:growth spurt1:spurt but1:but heavy1:heavy fly1:fly
its1:it's flying1:flying two1:two nap1:napkins so2:so wings2:wings stretch2:stretch wide2:wide small2:small plane2:plane lab2:this hang2:hang glider2:glider thats:that's half2:half quetz2:quetzalcoatlus but2:but ground2:ground wings2b:wings drag2:drag
its2:it's jog2:jogging wed2:wedding dress2:dress so3:so folds3:folds them3:them walks3:walks fours3:fours lab3:this four3:fourwheel drive3:drive but3:but baby3:baby dino3:dinosaurs hide3:hide ferns3:ferns
its3:it's last3:last chip3:chip can3:can so4:so beak4:beak grows4:grows long4:long tooth4:toothless lab4:these chop4:chopsticks
what:what told5:told real5:real in5:in nine5:nineteen stud5:student texas5:texas found5:found giant5:giant hollow5:hollow bone5:bone from5:from big5:biggest flew5:flew
now:now rex6:rex back6:back one6:one jump6:jump gone6:gone and6:and crazy6:craziest quetz6:quetzalcoatlus wasnt6:wasn't dino6:dinosaur but6:but chick6:chicken is6:is`.split(/\s+/).map(x => x.split(':'));
const a = {}; { let i = 0; for (const [n, w] of LIST){ while (i < words.length && norm(words[i][2]) !== w) i++; if (i >= words.length) throw new Error('anchor ' + n); a[n] = words[i][0]; a[n + '_e'] = words[i][1]; i++; } }
const TOTAL = +(a.is6_e + .45).toFixed(2);
const shots = [['Open', 0], ['Nugget', a.p1], ['Grow', a.so1], ['Spurt', a.lab1], ['Heavy', a.but1], ['Napkin', a.its1], ['Wings', a.so2], ['Glider', a.lab2], ['Half', a.thats], ['Drag', a.but2], ['Dress', a.its2], ['Fold', a.so3], ['Drive', a.lab3],
  ['Hide', a.but3], ['Can', a.its3], ['Beak', a.so4], ['Chop', a.lab4], ['Real', a.what], ['Texas', a.in5], ['Bone', a.found5], ['Flew', a.from5], ['Back', a.now], ['Jump', a.one6], ['Land', a.and6], ['Hen', a.but6]].map(([n, t]) => ['q3' + n, Math.max(0, t - (n === 'Open' ? 0 : .04))]);
const Y = '#FFD23E';
const G = ['If your *chicken*', 'had to hunt', '*dinosaurs*', 'it would turn', 'into a', {big: 'Quetzalcoatlus', color: Y}, '*Problem* *one*', 'to a *T.* *rex*', 'your chicken', 'is a *nugget*', 'So it *grows*', 'as tall as', 'a *giraffe*', 'This is its', {big: 'GROWTH SPURT'}, 'but now it\'s', 'too *heavy*', 'to fly',
  "It's like flying", 'with two', '*napkins*', 'So its wings', '*stretch*', 'as wide as', 'a small *plane*', 'This is its', {big: 'HANG GLIDER'}, "That's half", 'your Quetzalcoatlus', 'but on the ground', 'those wings *drag*', "It's like jogging", 'in a', '*wedding* *dress*', 'So it *folds* them', 'and walks', 'on *all* *fours*', 'This is its', {big: 'FOUR-WHEEL DRIVE'},
  'but baby', 'dinosaurs *hide*', 'in the *ferns*', "It's like getting", 'the *last* *chip*', 'out of the can', 'So its beak', 'grows *long*', 'and *toothless*', 'These are its', {big: 'CHOPSTICKS'}, 'What if', 'I told you', 'it was *real*', 'In nineteen', 'seventy-one', 'a student', 'in *Texas*', 'found one *giant*', '*hollow* *bone*', 'from one of', 'the *biggest*', 'animals that', 'ever *flew*',
  'Now the *T.* *rex*', 'is *back*', 'One *jump*', 'and your chicken', 'is *gone*', 'And the', '*craziest* part', 'The Quetzalcoatlus', "*wasn't*", 'a dinosaur', 'but your chicken', '*is*'];
let wi = 0; const caps = [];
const take = d => { const w = words[wi++]; if (!w || norm(d) !== norm(w[2])) throw new Error(`caption "${d}" vs "${w && w[2]}" @${wi - 1}`); return [w[0], w[1], d]; };
for (const g of G) caps.push(typeof g === 'string' ? {w: g.split(' ').map(take)} : {w: g.big.split(' ').map(take), big: true, ...(g.color ? {color: g.color} : {})});
if (wi !== words.length) throw new Error(`used ${wi} of ${words.length}`);
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = []; const add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const pops = (ks, g0, dg) => ks.forEach((k, i) => { add(a[k], 'pop', g0 + i*dg); add(a[k] + .01, 'boom', (g0 + i*dg)*.8); }), ticks = (t0, t1, n, g = .26) => { for (let i = 0; i < n; i++) add(t0 + i*(t1 - t0)/n, 'tick', g); };
// opening: the Quetzalcoatlus, the rewind, the T. rex, the ghost
add(0, 'intro', 1.6); add(.02, 'boom', .8); add(.18, 'scrape', .8, .38); add(.20, 'whoosh', 1.0, .36); add(.56, 'pop', .7); add(a.hunt0, 'boom', .9); add(a.hunt0 + .02, 'hit', .5); add(a.dino0, 'boom', 1.2); add(a.dino0 + .02, 'rumble', .9, .7); add(a.turn0, 'whoosh', .5, .3); add(a.quetz0 - .25, 'whoosh', .8, .28); add(a.quetz0 - .02, 'sting', 1.0); add(a.quetz0, 'boom', 1.0);
// 1: nugget, growth spurt, too heavy
add(a.p1, 'whoosh', .35, .3); add(a.one1, 'boom', .6); add(a.rex1, 'boom', .7); add(a.your1, 'scrape', .3, .25); add(a.chick1 + .1, 'scrape', .3, .25); add(a.nug1 - .10, 'pop', .8); add(a.nug1 + .08, 'ding', .55); add(a.so1, 'whoosh', .35, .3); pops(['grows1', 'tall1', 'gir1'], .55, .14); add(a.gir1 + .05, 'ding', .6); add(a.lab1, 'whoosh', .4, .3); add(a.growth1 - .08, 'whoosh', .6, .25); add(a.growth1, 'boom', .8); add(a.growth1 + .02, 'sting', .6); add(a.spurt1, 'ding', .4);
add(a.but1, 'whoosh', .3, .3); for (let t = a.but1; t < a.heavy1 - .15; t += .2) add(t, 'kick', .3); for (let t = a.but1; t < a.fly1; t += .15) add(t, 'flap', .3); add(a.heavy1 - .12, 'whoosh', .6, .3); add(a.fly1 - .22, 'fall', .45, .25); add(a.fly1 + .05, 'hit', 1.0); add(a.fly1 + .06, 'boom', 1.0); add(a.its1, 'whoosh', .25, .25); add(a.its1 + .06, 'pop', .6); for (let t = a.flying1; t < a.so2 - .15; t += .33) add(t, 'flap', .32);
// 2: wings, hang glider, half, drag
add(a.so2, 'whoosh', .35, .3); pops(['wings2', 'stretch2', 'wide2'], .5, .15); add(a.wide2 + .1, 'whoosh', .6, .35); add(a.small2 - .04, 'pop', .6); add(a.plane2, 'rumble', .45, .6); add(a.plane2 + .05, 'ding', .55); add(a.lab2, 'whoosh', .8, .6); add(a.hang2, 'sting', .7); add(a.hang2 + .02, 'boom', .7); add(a.glider2, 'whoosh', .5, .6); add(a.thats, 'whoosh', .3, .3); ticks(a.half2, a.quetz2 + .35, 9, .25); add(a.quetz2 + .38, 'ding', .55);
add(a.but2, 'whoosh', .3, .3); add(a.ground2, 'scrape', .5, .5); add(a.wings2b, 'scrape', .5, .4); add(a.drag2 + .10, 'hit', 1.0); add(a.drag2 + .11, 'boom', .9); add(a.its2, 'whoosh', .25, .25); add(a.its2 + .06, 'pop', .6); for (let t = a.jog2; t < a.so3 - .15; t += .285) add(t, 'kick', .28);
// 3: on all fours, four-wheel drive, the ferns
add(a.so3, 'whoosh', .35, .3); add(a.folds3, 'creep', .5, .5); add(a.them3 + .15, 'stamp', .8); add(a.them3 + .16, 'boom', .6); for (let t = a.walks3; t < a.lab3 - .05; t += .185) add(t, 'kick', .35); add(a.fours3, 'ding', .5); add(a.lab3, 'whoosh', .5, .35); add(a.four3 - .05, 'rumble', .7, 1.1); add(a.four3, 'boom', .8); add(a.four3 + .02, 'sting', .5); for (let t = a.lab3 + .1; t < a.but3; t += .11) add(t, 'kick', .3);
add(a.but3, 'whoosh', .3, .3); add(a.baby3, 'pop', .5); add(a.hide3 - .02, 'whoosh', .5, .2); add(a.hide3 + .05, 'scrape', .4, .3); add(a.its3, 'whoosh', .25, .25); add(a.its3 + .06, 'pop', .6); for (let t = a.last3; t < a.so4 - .2; t += .45) add(t, 'scrape', .35, .2);
add(a.so4, 'whoosh', .35, .3); pops(['grows4', 'long4', 'tooth4'], .5, .14); add(a.tooth4 + .06, 'ding', .6); add(a.lab4, 'whoosh', .35, .3); add(a.chop4 - .10, 'whoosh', .5, .2); add(a.chop4 - .06, 'crunch', .5); add(a.chop4, 'pop', .8); add(a.chop4 + .04, 'sting', .7); add(a.chop4 + .25, 'boom', .5);
// real: Texas
add(a.what, 'whoosh', .35, .3); add(a.what + .1, 'rumble', .35, 1); add(a.real5, 'stamp', .9); add(a.real5 + .01, 'hit', .5); add(a.in5, 'whoosh', .4, .3); add(a.nine5 + .1, 'stamp', .7); add(a.nine5 + .12, 'ding', .4); for (let t = a.in5 + .15; t < a.texas5; t += .35) add(t, 'kick', .16); add(a.found5, 'crunch', .5); add(a.found5 + .02, 'boom', .5); add(a.giant5, 'pop', .5); add(a.hollow5 - .05, 'whoosh', .5, .3); add(a.hollow5 + .2, 'creep', .35, .5); add(a.from5, 'whoosh', .35, .3); add(a.big5 - .2, 'whoosh', .6, .25); add(a.big5 - .02, 'sting', .9); add(a.big5, 'boom', .9); add(a.flew5, 'whoosh', .5, .5);
// the jump and the end
add(a.now, 'whoosh', .5, .35); for (let t = a.now + .12; t < a.one6; t += .32) add(t, 'boom', .8); add(a.rex6, 'rumble', .8, .7); add(a.one6, 'creep', .4, .3); add(a.jump6 - .04, 'kick', .9); add(a.jump6 - .02, 'whoosh', 1.0, .5); add(a.jump6, 'boom', .8); add(a.jump6 + .23, 'crunch', 1.0); add(a.jump6 + .24, 'hit', 1.0); add(a.gone6 + .1, 'pop', .5); add(a.gone6 + .12, 'ding', .4);
add(a.and6, 'whoosh', .6, .5); add(a.and6 + .60, 'stamp', .8); add(a.and6 + .61, 'boom', .8); add(a.wasnt6, 'stamp', .9); add(a.wasnt6 + .01, 'hit', .5); add(a.but6, 'whoosh', .5, .25); add(a.chick6 - .04, 'pop', .8); add(a.chick6, 'boom', .6); add(a.is6 - .04, 'ding', .8); add(a.is6 - .03, 'stamp', .7);
shots.slice(1).forEach(([, t]) => { if (!F.some(e => Math.abs(e[0] - t) < .12 && e[1] === 'whoosh')) add(t, 'whoosh', .25, .25); }); F.sort((x, y) => x[0] - y[0]);
// ---------------------------------------------------------------- write
const D = {...Object.fromEntries(Object.entries(a).filter(([k]) => !k.endsWith('_e')).map(([k, v]) => [k, +v.toFixed(3)])), total: TOTAL}, out = [];
out.push(`// Chicken → Quetzalcoatlus short in 3D (see guion.md). Four problems, four fixes. Scenes: Mauricio-New-Plantels/quetz3d-scenes.js. Generated by gen.js from words.json.
window.CHKT = ${JSON.stringify(D)};
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: "What if your chicken had to hunt dinosaurs?",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: {h: 22, y: 1822},
  captionStyle: {capa:true, lower:true, font:'"Baloo 2"', weight:800, y:300, size:88, maxW:900, bigY:320, bigSize:150, bigColor:'#FFFFFF', hot:'#FF4A3D'},
  captions: [`);
for (const c of caps) out.push('    ' + JSON.stringify(c).replace(/"(\w+)":/g, '$1:') + ',');
out.push('  ],\n  sfx: ['); for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: ['); shots.forEach(([n, s], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL; out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); }); out.push('  ],\n});\n');
fs.writeFileSync(path.join(__dirname, 'video.js'), out.join('\n')); console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
