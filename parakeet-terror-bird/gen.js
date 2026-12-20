// gen.js: builds video.js for "parakeet → terror bird" from words.json (the times of each spoken word).
//   node gen.js [words.json] [video.js]
// The scenes are in Mauricio-New-Plantels/terror3d-scenes.js (models: terror3d-art.js); they read the word times from window.TBT.
// The script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const V2 = process.argv.includes('--v2'), argv = process.argv.filter(x => x !== '--v2');   // --v2: the 2D version (terror2d-scenes.js), written to video_v2.js
const wfile = argv[2] || path.join(__dirname, 'words.json'), outfile = argv[3] || path.join(__dirname, V2 ? 'video_v2.js' : 'video.js');
const words = JSON.parse(fs.readFileSync(wfile, 'utf8'));
const norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');

// ---------------------------------------------------------------- named word times, found in order
function anchors(W, list){ let i = 0; const T = {};
  for (const [name, w] of list){ while (i < W.length && norm(W[i][2]) !== w) i++; if (i >= W.length) throw new Error('anchor not found: ' + name + ' (' + w + ')'); T[name] = W[i][0]; T[name + '_e'] = W[i][1]; i++; }
  return T; }
const LIST = [['if0', 'if'], ['parakeet0', 'parakeet'], ['prehistoric', 'prehistoric'], ['america', 'america'], ['turn', 'turn'], ['terror0', 'terror'], ['bird0', 'bird'],
  ['p1', 'problem'], ['fits', 'fits'], ['hand', 'hand'], ['hunters', 'hunters'], ['saber', 'saber'], ['snack0', "it's"], ['snack', 'snack'],
  ['so1', 'so'], ['grows', 'grows'], ['past', 'past'], ['two', 'two'], ['meters', 'meters'], ['taller', 'taller'], ['lab1', 'this'], ['growth', 'growth'],
  ['but1', 'but'], ['fly', 'fly'], ['its0', "it's"], ['grounded', 'grounded'], ['plane', 'plane'],
  ['so2', 'so'], ['wings', 'wings'], ['shrink', 'shrink'], ['legs', 'legs'], ['stretch', 'stretch'], ['run', 'run'], ['fifty', 'fifty'], ['hour', 'hour'], ['lab2', 'these'], ['stilts', 'stilts'],
  ['but2', 'but'], ['seeds', 'seeds'], ['its3', "it's"], ['feeding', 'feeding'], ['lion', 'lion'], ['birdseed', 'birdseed'],
  ['so3', 'so'], ['head3', 'head'], ['grows3', 'grows'], ['seventy', 'seventy'], ['centimeters', 'centimeters'], ['biggest', 'biggest'], ['skull3', 'skull'], ['with3', 'with'], ['hooked', 'hooked'], ['tip3', 'tip'],
  ['lab3', 'this'], ['meat', 'meat'], ['hook', 'hook'], ['you4', 'you'], ['sixty', 'sixty'], ['percent', 'percent'], ['bird4', 'bird'],
  ['but3', 'but'], ['swing', 'swing'], ['sideways', 'sideways'], ['cracks', 'cracks'], ['its5', "it's"], ['hammering', 'hammering'], ['glass', 'glass'],
  ['so4', 'so'], ['skull4', 'skull'], ['fuses', 'fuses'], ['solid', 'solid'], ['and4', 'and'], ['strikes', 'strikes'], ['down4', 'down'], ['again1', 'again'], ['again2', 'again'], ['lab4', 'this'], ['hatchet', 'hatchet'],
  ['but4', 'but'], ['fights', 'fights'], ['back4', 'back'], ['its6', "it's"], ['boxing', 'boxing'], ['horse', 'horse'],
  ['so5', 'so'], ['legs5', 'legs'], ['become', 'become'], ['weapons', 'weapons'], ['break5', 'break'], ['bones5', 'bones'], ['lab5', 'this'], ['bone6', 'bone'], ['breaker', 'breaker'],
  ['what', 'what'], ['after', 'after'], ['dinosaurs', 'dinosaurs'], ['birds', 'birds'], ['hunted', 'hunted'], ['florida', 'florida'],
  ['in7', 'in'], ['y1961', '1961'], ['two7', 'two'], ['divers', 'divers'], ['found', 'found'], ['bone7', 'bone'], ['river', 'river'], ['named', 'named'], ['one8', 'one'], ['them', 'them'],
  ['now', 'now'], ['saber9', 'saber'], ['comes', 'comes'], ['andR', 'and'], ['runs', 'runs'], ['andso', 'and'], ['fix9', 'fix'], ['parakeet9', 'parakeet'], ['turned9', 'turned'], ['terror9', 'terror'], ['bird9', 'bird']];
const a = anchors(words, LIST);
const TOTAL = +(a.bird9_e + 1.0).toFixed(2);

// ---------------------------------------------------------------- shots
const shots = [['tbOpen', 0], ['tbTurn', a.turn], ['tbP1', a.p1], ['tbGrow', a.so1], ['tbGrowL', a.lab1], ['tbFly', a.but1], ['tbPlane', a.its0],
  ['tbLegs', a.so2], ['tbStilts', a.lab2], ['tbSeeds', a.but2], ['tbLion', a.its3], ['tbHead', a.so3], ['tbHook', a.lab3], ['tbSixty', a.you4],
  ['tbCrack', a.but3], ['tbGlass', a.its5], ['tbSkull', a.so4], ['tbHatchet', a.lab4], ['tbFight', a.but4], ['tbBox', a.its6],
  ['tbKick', a.so5], ['tbBreaker', a.lab5], ['tbReal', a.what], ['tbBack', a.now], ['tbEnd', a.andso]]
  .filter(([n]) => !(V2 && n === 'tbTurn')).map(([n, t]) => [V2 ? n.replace(/^tb/, 't2') : n, t]);

// ---------------------------------------------------------------- captions: 2–4 words, problem words in red, each nickname big after "This is its"
const ORANGE = '#FF9A2E';
const G = [
  'If your parakeet', 'had to survive', 'in *prehistoric*', '*South* *America*', 'it would turn into a', {big: 'terror bird', color: ORANGE},
  '*Problem* *one*', 'your parakeet', 'fits in your hand', 'and the hunters here', 'have *saber* *teeth*', "It's a *snack*",
  'So it grows', 'past two meters', 'taller than you', 'This is its', {big: 'GROWTH SPURT'},
  'but now', "it *can't* *fly*", "It's like a", 'grounded plane',
  'So its wings shrink', 'and its legs stretch', 'to run fifty', 'kilometers an hour', 'These are its', {big: 'STILTS'},
  'but its beak', 'was made for *seeds*', "It's like feeding", 'a lion birdseed',
  'So its head grows', 'seventy centimeters', 'the biggest', 'bird skull ever', 'with a hooked tip', 'This is its', {big: 'MEAT HOOK'},
  'You already have', 'sixty percent', 'of your terror bird', 'but swing that head', '*sideways*', 'and it *cracks*', "It's like hammering", 'with glass',
  'So its skull', 'fuses solid', 'and it strikes', 'straight down', 'again and again', 'This is its', {big: 'HATCHET'},
  'but *big* *prey*', '*fights* *back*', "It's like boxing", 'a horse',
  'So its legs', 'become weapons', 'that could break bones', 'This is its', {big: 'BONE BREAKER'},
  'What if I told you', 'that after', 'the dinosaurs', 'birds like this', 'hunted in *Florida*', 'In 1961', 'two divers', 'found its bone', 'in a river there', 'and it was named', 'after one of them',
  'Now that saber tooth', 'comes back', "and it's the one", 'that *runs*', 'And so', 'fix by fix', 'your parakeet', 'turned into a', {big: 'terror bird', color: ORANGE},
];
let wi = 0; const caps = [];
const take = disp => { const w = words[wi++]; if (!w || norm(disp) !== norm(w[2])) throw new Error(`caption mismatch "${disp}" vs "${w && w[2]}" @${wi - 1}`); return [w[0], w[1], disp]; };
for (const g of G){
  if (typeof g === 'string'){ caps.push({w: g.split(' ').map(take)}); continue; }
  caps.push({w: g.big.split(' ').map(take), big: true, ...(g.color ? {color: g.color} : {})});
}
if (wi !== words.length) throw new Error(`used ${wi} of ${words.length} words`);

// ---------------------------------------------------------------- sound effects
const F = []; const add = (t, k, g, l) => F.push(l == null ? [+t.toFixed(2), k, g] : [+t.toFixed(2), k, g, l]);
const pops = (ks, g0, dg) => ks.forEach((k, i) => { add(a[k], 'pop', g0 + i*dg); add(a[k] + .01, 'boom', (g0 + i*dg)*.8); });
const ticks = (t0, t1, n, g = .26) => { for (let i = 0; i < n; i++) add(t0 + i*(t1 - t0)/n, 'tick', g); };
// opening: the rewound hero, the parakeet lands on its rock, the prehistoric world
add(0, 'drop', 1.0, .95); add(.5, 'whoosh', .4, .3); add(.95, 'pop', .5); add(.96, 'hit', .3); add(1.6, 'whoosh', .35, .5); add(a.prehistoric, 'rumble', .35, .9);
add(a.turn, 'creep', .3, .5); add(a.terror0, 'sting', 1.0); add(a.terror0 + .01, 'boom', .7);
// problem one
add(a.p1, 'whoosh', .3, .3); add(a.p1 + .02, 'stamp', .5);
// the 5 problem slots: each lights up with a pop on its problem, and gets a check (ding) on its fix's nickname
add(a.p1 + .3, 'pop', .4); ['but1', 'but2', 'but3', 'but4'].forEach(k => add(a[k] + .02, 'pop', .42)); add(a.meat + .1, 'ding', .45); add(a.hatchet + .1, 'ding', .45);
 add(a.fits, 'pop', .5); add(a.hand, 'ding', .45);
add(a.hunters - .25, 'whoosh', .5, .4); add(a.hunters, 'creep', .35, .6); add(a.saber, 'scrape', .45, .4); add(a.saber + .1, 'sting', .5);
add(a.snack0 - .1, 'whoosh', .4, .3); add(a.snack, 'stamp', .6); add(a.snack + .01, 'hit', .4);
// fix 1: growth in pops, a person for scale
add(a.so1, 'whoosh', .35, .3); add(a.so1 + .02, 'squish', .35, .3); pops(['grows', 'past', 'two', 'meters'], .55, .13); ticks(a.grows + .15, a.meters, 8);
add(a.taller, 'pop', .5); add(a.lab1, 'whoosh', .4, .3); add(a.growth, 'ding', .6); add(a.growth + .01, 'boom', .45);
add(a.but1, 'whoosh', .3, .3); [.2, .45, .7].forEach(d => add(a.but1 + d, 'whoosh', .18, .15)); add(a.but1 + .9, 'fall', .4, .3); add(a.but1 + 1.1, 'boom', .8); add(a.but1 + 1.11, 'kick', .5);
add(a.its0, 'pop', .5); add(a.grounded, 'scrape', .3, .4);
// fix 2: wings shrink, legs stretch, the run
add(a.so2, 'whoosh', .35, .3); add(a.wings, 'squish', .4, .3); add(a.shrink, 'pop', .55); add(a.legs, 'whoosh', .3, .25); add(a.legs + .02, 'creep', .3, .4); add(a.stretch, 'stamp', .65); add(a.stretch + .01, 'hit', .4);
add(a.run - .1, 'whoosh', .6, .5); ticks(a.fifty, a.hour + .1, 10, .24); add(a.hour + .15, 'ding', .55);
for (let t = a.run; t < a.but2 - .1; t += .42) add(t, 'hit', .18);
add(a.lab2, 'whoosh', .4, .3); add(a.stilts, 'ding', .6); add(a.stilts + .01, 'stamp', .5);
add(a.but2, 'whoosh', .3, .3); add(a.seeds, 'crunch', .45); add(a.its3, 'pop', .5); add(a.birdseed, 'pop', .35);
// fix 3: the head grows in pops, the record, the hook
add(a.so3, 'whoosh', .35, .3); pops(['head3', 'grows3', 'seventy', 'centimeters'], .55, .13); ticks(a.seventy, a.centimeters + .3, 8);
add(a.biggest, 'stamp', .7); add(a.biggest + .01, 'ding', .5); add(a.with3 - .05, 'whoosh', .4, .3); add(a.hooked, 'scrape', .45, .3); add(a.tip3, 'ding', .5);
add(a.lab3, 'whoosh', .4, .3); add(a.meat, 'sting', .9); add(a.meat + .01, 'boom', .6); add(a.hook, 'hit', .4);
add(a.you4, 'whoosh', .3, .3); ticks(a.sixty, a.percent + .3, 10, .25); add(a.percent + .32, 'ding', .6);
add(a.but3, 'whoosh', .3, .3); add(a.swing, 'whoosh', .6, .3); add(a.cracks, 'crunch', 1.0); add(a.cracks + .01, 'hit', .6);
add(a.its5, 'pop', .5); add(a.glass - .2 + .27, 'crunch', .5);
// fix 4: X-ray of the skull, the bones fuse, the strikes
add(a.so4, 'whoosh', .35, .3); add(a.so4 + .05, 'drone', .25, 1.0); add(a.fuses, 'scrape', .45, .5); add(a.solid, 'stamp', .8); add(a.solid + .01, 'hit', .5); add(a.solid + .25, 'ding', .45);
['strikes', 'down4', 'again1', 'again2'].forEach(k => { add(a[k] + .06, 'hit', .8); add(a[k] + .07, 'kick', .4); });
add(a.lab4, 'whoosh', .4, .3); add(a.hatchet + .05, 'hit', 1.0); add(a.hatchet + .06, 'crunch', .3);
add(a.but4, 'whoosh', .3, .3); add(a.fights - .2, 'rumble', .4, .6); add(a.back4, 'hit', .9); add(a.back4 + .01, 'boom', .5);
add(a.its6, 'pop', .5); add(a.horse, 'kick', .5);
// fix 5: X-ray of the leg, the kick
add(a.so5, 'whoosh', .35, .3); add(a.legs5 - .1, 'drone', .25, .9); add(a.become, 'squish', .4, .3); add(a.weapons, 'stamp', .7); add(a.weapons + .01, 'ding', .4);
add(a.break5 - .15, 'whoosh', .5, .25); add(a.break5 + .05, 'crunch', 1.0); add(a.break5 + .06, 'hit', .7); add(a.break5 + .07, 'kick', .6); add(a.bones5, 'crunch', .5);
add(a.lab5, 'whoosh', .4, .3); add(a.bone6, 'boom', .6); add(a.bone6 + .01, 'ding', .5);
// the real part
add(a.what, 'whoosh', .4, .3); add(a.what + .15, 'pop', .45); add(a.what + .33, 'pop', .45); add(a.after - .1, 'rumble', .7, 1.2); add(a.after, 'fall', .45, .6); add(a.dinosaurs, 'boom', .6);
add(a.birds - .1, 'whoosh', .4, .3); add(a.hunted - .1, 'whoosh', .35, .3); add(a.florida, 'ding', .6); add(a.florida + .01, 'stamp', .45);
add(a.in7, 'whoosh', .5, .5); add(a.in7 + .02, 'drone', .3, 1.6); add(a.y1961, 'stamp', .6); add(a.divers, 'whoosh', .3, .3); add(a.bone7, 'ding', .6); add(a.named - .1, 'stamp', .7); add(a.one8 - .1, 'ding', .5);
// the saber-tooth comes back; the end
add(a.now, 'creep', .4, .6); add(a.saber9, 'sting', .5); add(a.andR, 'sting', 1.0); add(a.andR + .01, 'boom', .9); add(a.runs - .3, 'whoosh', .6, .5);
add(a.andso, 'whoosh', .35, .3); for (let i = 0; i < 5; i++) add(a.fix9 + i*(a.turned9 - a.fix9)/5*.9, 'pop', .45 + i*.05);
add(a.parakeet9, 'pop', .5); add(a.terror9, 'sting', .9); add(a.terror9 + .01, 'boom', .8); add(TOTAL - .8, 'whoosh', .4, .4);
// hard cuts
shots.slice(1).forEach(([, t]) => { if (!F.some(e => Math.abs(e[0] - t) < .12 && e[1] === 'whoosh')) add(t, 'whoosh', .25, .25); });
F.sort((x, y) => x[0] - y[0]);

// ---------------------------------------------------------------- write
const TBT = {...Object.fromEntries(Object.entries(a).filter(([k]) => !k.endsWith('_e')).map(([k, v]) => [k, +v.toFixed(3)])), total: TOTAL};
const out = [];
out.push(`// Parakeet → terror bird short (toon 3D; see guion.md). Five problems, five fixes: the part that changes glows orange, then keeps the terror bird's colour.
// Scenes: Mauricio-New-Plantels/terror3d-scenes.js. Generated by gen.js from ${path.basename(wfile)}.
window.TBT = ${JSON.stringify(TBT)};
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: "What if your parakeet had to survive in prehistoric South America?",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: {h: 22, y: 1822},
  captionStyle: {capa:true, lower:true, font:'"Baloo 2"', weight:800, y:300, size:88, maxW:900, bigY:320, bigSize:150, bigColor:'#FFFFFF', hot:'#FF4A3D'},
  captions: [`);
for (const c of caps) out.push('    ' + JSON.stringify(c).replace(/"(\w+)":/g, '$1:') + ',');
out.push('  ],\n  sfx: [');
for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: [');
shots.forEach(([n, s], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL;
  out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); });
out.push('  ],\n});\n');
fs.writeFileSync(outfile, out.join('\n'));
console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
