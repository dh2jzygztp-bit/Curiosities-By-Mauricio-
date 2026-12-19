// gen_v3.js: builds the v3 video script from a words file (the times of each spoken word).
//   node gen_v3.js words_v3.json video_v3.js [total]
// v3 = the v2 scenes on a new voice, with new scenes for the four fixes (Mauricio-New-Plantels/dunk3d-v3.js). The v2 scenes are replayed
// through a time warp (pairs of the same word in both voices); their sound effects move with them. Facts and the script: guion.md.
const fs = require('fs'), path = require('path');
const [wfile, outfile, totArg] = process.argv.slice(2);
const words = JSON.parse(fs.readFileSync(wfile, 'utf8'));
const words2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8'));   // v2's voice
const norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');

// ---------------------------------------------------------------- named word times, found in order
function anchors(W, list){ let i = 0; const T = {};
  for (const [name, w] of list){ while (i < W.length && norm(W[i][2]) !== w) i++; if (i >= W.length) throw new Error('anchor not found: ' + name + ' (' + w + ')'); T[name] = W[i][0]; T[name + '_e'] = W[i][1]; i++; }
  return T; }
const L3 = [['if0', 'if'], ['goldfish0', 'goldfish'], ['turn', 'turn'], ['dunk0', 'dunkleosteus'], ['p1', 'problem'], ['ten', 'ten'], ['sharks', 'sharks'], ['two', 'two'], ['snack', 'snack'],
  ['so1', 'so'], ['stretches', 'stretches'], ['forty', 'forty'], ['times', 'times'], ['longer', 'longer'], ['four', 'four'], ['meters2', 'meters'], ['lab1', 'this'], ['growth', 'growth'],
  ['but1', 'but'], ['big', 'big'], ['bite1', 'bite'], ['pool', "it's"], ['float', 'float'], ['tank', 'tank'],
  ['so2', 'so'], ['bone', 'bone'], ['plates', 'plates'], ['cover', 'cover'], ['its2', 'its'], ['head2', 'head'], ['five', 'five'], ['thick', 'thick'], ['lab2', 'this'], ['shield', 'shield'],
  ['already', 'it'], ['half', 'half'], ['but2', 'but'], ['heavy', 'heavy'], ['chase', 'chase'], ['armorK', "it's"], ['sprinting', 'sprinting'], ['armor1', 'armor'],
  ['so3', 'so'], ['neck', 'neck'], ['hinge', 'hinge'], ['head3', 'head'], ['lifts', 'lifts'], ['jaw3', 'jaw'], ['drops', 'drops'], ['fiftieth', 'fiftieth'], ['prey3', 'prey'], ['sucked', 'sucked'],
  ['lab3', 'this'], ['vacuum', 'vacuum'], ['but3', 'but'], ['wears', 'wears'], ['teeth', 'teeth'], ['can0', "it's"], ['opening', 'opening'], ['lips', 'lips'],
  ['so4', 'so'], ['jaw4', 'jaw'], ['bones', 'bones'], ['become', 'become'], ['blades', 'blades'], ['sharpen', 'sharpen'], ['with4', 'with'], ['every', 'every'], ['bite4', 'bite'],
  ['lab4', 'these'], ['scissors', 'scissors'], ['what', 'what'], ['real', 'real'], ['in65', 'in'], ['cleveland', 'cleveland'], ['rock', 'rock'], ['save', 'save'], ['fossils', 'fossils'],
  ['road', 'road'], ['buried', 'buried'], ['now', 'now'], ['shark5', 'shark'], ['tries', 'tries'], ['bite5', 'bite'], ['gives', 'gives'], ['andso', 'and'], ['fix', 'fix'], ['turned', 'turned'], ['dunk1', 'dunkleosteus']];
const L2 = [['if0', 'if'], ['goldfish0', 'goldfish'], ['turn', 'turn'], ['dunk0', 'dunkleosteus'], ['p1', 'problem'], ['ten', 'ten'], ['sharks', 'sharks'], ['two', 'two'], ['snack', 'snack'], ['so1', 'so'],
  ['but1', 'but'], ['big', 'big'], ['bite1', 'bite'], ['pool', "it's"], ['float', 'float'], ['tank', 'tank'], ['so2', 'so'],
  ['but2', 'but'], ['heavy', 'heavy'], ['chase', 'chase'], ['armorK', "it's"], ['sprinting', 'sprinting'], ['armor1', 'armor'], ['so3', 'so'],
  ['but3', 'but'], ['wears', 'wear'], ['teeth', 'teeth'], ['can0', "it's"], ['opening', 'opening'], ['lips', 'lips'], ['so4', 'so'],
  ['what', 'what'], ['real', 'real'], ['in65', 'in'], ['cleveland', 'cleveland'], ['rock', 'rock'], ['save', 'save'], ['fossils', 'fossils'], ['road', 'road'], ['buried', 'covered'],
  ['now', 'now'], ['shark5', 'shark'], ['tries', 'tries'], ['bite5', 'bite'], ['gives', 'gives'], ['andso', 'and'], ['fix', 'fix'], ['turned', 'turned'], ['dunk1', 'dunkleosteus']];
const T3 = anchors(words, L3), T2 = anchors(words2, L2);
const TOTAL = +(totArg || (T3.dunk1_e + 1.1).toFixed(2)), TOTAL2 = 59.9;

// ---------------------------------------------------------------- the warp: [t3, t2] at the same word in both voices (only the replayed parts)
const WN = ['if0', 'goldfish0', 'turn', 'dunk0', 'p1', 'ten', 'sharks', 'two', 'snack', 'so1', 'but1', 'big', 'bite1', 'pool', 'float', 'tank', 'so2', 'but2', 'heavy', 'chase', 'armorK', 'sprinting', 'armor1', 'so3',
  'but3', 'wears', 'teeth', 'can0', 'opening', 'lips', 'so4', 'what', 'real', 'in65', 'cleveland', 'rock', 'save', 'fossils', 'road', 'buried', 'now', 'shark5', 'tries', 'bite5', 'gives', 'andso', 'fix', 'turned', 'dunk1'];
const warp = [[0, 0], ...WN.filter(n => T3[n] > 0).map(n => [+T3[n].toFixed(3), +T2[n].toFixed(3)]), [TOTAL, TOTAL2]];
for (let i = 1; i < warp.length; i++) if (!(warp[i][0] > warp[i - 1][0] && warp[i][1] > warp[i - 1][1])) throw new Error('warp not increasing at ' + i + ' ' + JSON.stringify(warp[i]));
const unwarp = t2 => { for (let i = 0; i < warp.length - 1; i++){ const [a0, b0] = warp[i], [a1, b1] = warp[i + 1]; if (t2 <= b1) return a0 + (a1 - a0)*(t2 - b0)/(b1 - b0); } return warp[warp.length - 1][0] + t2 - TOTAL2; };

// ---------------------------------------------------------------- shots: v2 replayed (v3Old) and the new fix scenes
const shots = [['v3Old', 0], ['v3Grow', T3.so1], ['v3GrowL', T3.lab1], ['v3Old', T3.but1], ['v3Plates', T3.so2], ['v3Shield', T3.lab2], ['v3Old', T3.but2],
  ['v3Hinge', T3.so3], ['v3VacL', T3.lab3], ['v3Old', T3.but3], ['v3Blades', T3.so4], ['v3Scis', T3.lab4], ['v3Old', T3.what]];
const NEW = [[T3.so1, T3.but1], [T3.so2, T3.but2], [T3.so3, T3.but3], [T3.so4, T3.what]];   // v3 time ranges drawn by the new scenes
const inNew = t => NEW.some(([a, b]) => t >= a - .02 && t < b - .02);

// ---------------------------------------------------------------- captions: 2–4 words, problem words in red, the nickname big after "This is"
const GREEN = '#7CFF6B';
const G = [
  'If your goldfish', 'had to survive', 'in a *prehistoric* *sea*', 'it would turn into', {big: 'Dunkleosteus', color: GREEN},
  '*Problem* *one*', 'your goldfish is', 'ten centimeters', 'and the sharks here', 'are *two* *meters*', "It's a *snack*",
  'So it stretches', 'forty times longer', 'up to four meters', 'This is', {big: 'its growth spurt'},
  'but *big* and *slow*', 'is *easy* to *bite*', "It's a pool float", 'in a shark tank',
  'So bone plates', 'cover its head', 'five centimeters thick', 'This is', {big: 'its shield'},
  'It already looks', 'half Dunkleosteus', 'but all that bone', 'is too *heavy*', 'to *chase* *anything*', "It's like sprinting", 'in armor',
  'So its neck', 'grows a hinge', 'the head lifts', 'the jaw drops', 'and in a fiftieth', 'of a second', 'prey gets sucked in', 'This is', {big: 'its vacuum'},
  'but its prey', 'wears *armor* *too*', 'and your goldfish', 'has *no* *teeth*', 'in its mouth', "It's like opening", 'a can', 'with your lips',
  'So its jaw bones', 'become blades', 'that sharpen', 'with every bite', 'These are', {big: 'its scissors'},
  'What if I told you', 'this was *real*', 'In 1965', 'a Cleveland', 'highway dig', 'hit its rock', {y22: true}, 'raced to save', 'the fossils', 'before the road', 'buried them',
  'Now that shark', 'tries a bite', 'and gives up', 'And so', 'fix by fix', 'your goldfish', 'turned into', {big: 'Dunkleosteus', color: GREEN},
];
let wi = 0; const caps = [];
const take = disp => { const w = words[wi++]; if (!w || norm(disp) !== norm(w[2])) throw new Error(`caption mismatch "${disp}" vs "${w && w[2]}" @${wi - 1}`); return [w[0], w[1], disp]; };
for (const g of G){
  if (typeof g === 'string'){ caps.push({w: g.split(' ').map(take)}); continue; }
  if (g.big){ caps.push({w: g.big.split(' ').map(take), big: true, ...(g.color ? {color: g.color} : {})}); continue; }
  if (g.y22){ const a = take('and'), b = take('a'); let s = words[wi][0], e; const n0 = norm(words[wi][2]);
    if (n0 === 'twentytwoyearold' || n0 === '22yearold'){ e = words[wi][1]; wi++; }
    else { const ws = words.slice(wi, wi + 4).map(w => norm(w[2])).join(' '); if (ws !== 'twenty two year old') throw new Error('22 merge: ' + ws); e = words[wi + 3][1]; wi += 4; }
    caps.push({w: [a, b, [s, e, '22-year-old']]}); }
}
if (wi !== words.length) throw new Error(`used ${wi} of ${words.length} words`);

// ---------------------------------------------------------------- sound effects: v2's (moved with the warp) outside the new scenes, new ones inside
const F2 = []; { const add = (t, k, g, l) => F2.push(l == null ? [t, k, g] : [t, k, g, l]);
add(0, 'drop', 1.0, .95); add(.5, 'whoosh', .4, .3); add(1.3, 'whoosh', .25, .3); add(1.6, 'whoosh', .25, .3);
add(1.88, 'pop', .45); add(1.95, 'pop', .5); add(2.15, 'pop', .5); add(2.3, 'pop', .35);
add(2.64, 'whoosh', .45, .5); add(2.9, 'creep', .35, .6); add(3.40, 'whoosh', .5, .3); add(3.62, 'creep', .3, .3); add(3.80, 'sting', 1.0); add(3.81, 'boom', .7);
add(5.04, 'whoosh', .3, .3); add(5.35, 'whoosh', .7, .6); add(5.4, 'rumble', .4, .8); add(5.9, 'pop', .3);
add(6.64, 'pop', .6); add(6.65, 'stamp', .4); for (let i = 0; i < 5; i++) add(+(6.97 + i*.08).toFixed(2), 'tick', .3);
add(7.85, 'whoosh', .55, .4); add(8.0, 'rumble', .5, .7); add(8.48, 'scrape', .3, .4); add(8.77, 'stamp', .65); add(9.80, 'creep', .3, .5); add(9.97, 'pop', .6); add(9.98, 'ding', .5);
add(10.95, 'squish', .4, .3); add(11.25, 'pop', .7); add(11.26, 'boom', .5); add(11.68, 'pop', .7); add(11.69, 'boom', .6); add(12.03, 'boom', .9); add(12.04, 'whoosh', .5, .4);
add(12.48, 'scrape', .35, .4); add(12.73, 'stamp', .6); add(13.81, 'whoosh', .4, .3); add(13.98, 'ding', .6);
add(14.88, 'whoosh', .3, .3); add(15.39, 'creep', .3, .6); add(15.95, 'whoosh', .5, .3); add(16.3, 'crunch', .8); add(16.31, 'hit', .5); add(16.6, 'crunch', 1.0); add(16.61, 'hit', .7);
add(17.16, 'pop', .6); add(17.17, 'whoosh', .35, .3); add(17.33, 'squish', .3, .3); add(18.05, 'creep', .4, .6);
add(18.98, 'whoosh', .4, .35); [19.51, 19.79, 20.18, 20.27, 20.55].forEach(t => { add(t, 'stamp', .6); add(+(t + .01).toFixed(2), 'hit', .35); });
add(20.82, 'pop', .6); add(21.01, 'stamp', .6); add(21.02, 'tick', .4); add(22.35, 'whoosh', .5, .3); add(22.66, 'hit', 1.0); add(22.67, 'ding', .55); add(22.68, 'crunch', .25);
add(23.27, 'whoosh', .3, .3); add(23.75, 'ding', .4); add(24.09, 'fall', .5, .45); add(24.5, 'boom', 1.0); add(24.51, 'kick', .7); add(24.79, 'whoosh', .6, .3); add(25.0, 'whoosh', .4, .3); add(25.45, 'creep', .25, .4);
add(26.01, 'pop', .6); add(26.4, 'hit', .3); add(26.85, 'hit', .3); add(27.31, 'stamp', .5); add(27.32, 'hit', .3);
add(27.87, 'whoosh', .35, .3); add(28.13, 'squish', .35, .3); add(28.5, 'whoosh', .6, .2); add(28.82, 'hit', .55); add(28.83, 'crunch', .3);
add(29.04, 'pop', .6); for (let i = 0; i < 10; i++) add(+(29.1 + i*.12).toFixed(2), 'tick', .28); add(29.19, 'hit', .4); add(29.9, 'hit', .4);
add(30.35, 'whoosh', .8, .9); add(30.36, 'drone', .3, 1.0); add(31.40, 'crunch', .7); add(31.41, 'squish', .5, .3); add(31.82, 'ding', .6); add(32.05, 'pop', .4);
add(32.83, 'whoosh', .3, .3); add(33.03, 'whoosh', .4, .4); [33.78, 33.86, 33.94].forEach(t => add(t, 'ding', .4)); add(34.79, 'whoosh', .5, .3); add(35.38, 'hit', 1.0); add(35.39, 'ding', .6);
add(35.56, 'pop', .6); add(35.88, 'stamp', .8); add(35.89, 'buzz', .4, .4); add(36.95, 'pop', .6); add(37.57, 'tick', .4); add(38.21, 'squish', .45, .4);
add(38.87, 'whoosh', .35, .3); add(39.15, 'ding', .4); add(39.44, 'ding', .45); add(40.13, 'sting', .8); add(40.14, 'scrape', .5, .5);
[40.87, 41.31, 41.98, 42.26].forEach(t => { add(t, 'hit', .5); add(+(t + .01).toFixed(2), 'scrape', .3, .2); }); add(42.55, 'whoosh', .4, .3); add(42.89, 'crunch', 1.0); add(42.9, 'hit', .6);
add(43.75, 'whoosh', .6, .4); add(43.76, 'boom', .5); add(44.62, 'rumble', .6, .8); add(44.63, 'stamp', .5);
add(45.22, 'whoosh', .4, .4); add(45.32, 'stamp', .7); add(46.67, 'rumble', .45, 1.0); add(47.44, 'pop', .6); add(47.91, 'crunch', .9); add(47.92, 'rumble', .6, .6); add(48.6, 'crunch', .4);
add(49.05, 'ding', .6); add(49.67, 'pop', .6); add(49.85, 'stamp', .6); add(50.81, 'whoosh', .4, .3); add(51.01, 'hit', .4); add(51.99, 'rumble', .7, 1.2); add(52.6, 'stamp', .4);
add(53.27, 'whoosh', .4, .3); add(53.55, 'creep', .3, .5); add(53.93, 'whoosh', .5, .25); add(54.22, 'hit', 1.0); add(54.23, 'ding', .6); add(54.24, 'crunch', .3); add(54.88, 'whoosh', .6, .5);
add(55.65, 'whoosh', .3, .3); add(56.26, 'pop', .6); add(56.67, 'pop', .6); add(56.84, 'pop', .6); add(56.85, 'whoosh', .3, .3); add(57.05, 'ding', .5);
add(57.47, 'whoosh', .5, .3); add(57.48, 'pop', .5); [57.9, 58.02, 58.2, 58.3].forEach(t => add(t, 'pop', .45)); add(58.59, 'sting', .9); add(58.6, 'boom', .8); add(59.6, 'whoosh', .3, .25);
[[11.45, .3], [11.88, .35], [12.3, .4], [16.0, .3], [25.46, .3], [29.75, .3], [39.79, .35], [40.75, .3], [46.61, .3]].forEach(([t, g]) => add(t, 'whoosh', g, .25));
}
const F = []; const add = (t, k, g, l) => F.push(l == null ? [+t.toFixed(2), k, g] : [+t.toFixed(2), k, g, l]);
for (const [t2, k, g, l] of F2){ const keep = (t2 < 10.73 - .02) || (t2 >= 14.88 - .02 && t2 < 18.98 - .02) || (t2 >= 23.27 - .02 && t2 < 27.87 - .02) || (t2 >= 32.83 - .02 && t2 < 38.87 - .02) || t2 >= 43.75 - .02;
  if (!keep) continue; const t3 = t2 < .96 ? t2 : unwarp(t2); if (inNew(t3)) continue; add(t3, k, g, l); }
const a = T3;
// fix 1: the body stretches in steps
add(a.so1, 'whoosh', .35, .3); add(a.stretches, 'squish', .45, .35); add(a.stretches + .01, 'pop', .5);
[['forty', .6], ['times', .7], ['longer', .8], ['four', .95]].forEach(([k, g]) => { add(a[k], 'pop', g); add(a[k] + .01, 'boom', g*.8); });
for (let i = 0; i < 8; i++) add(a.stretches + .2 + i*(a.four - a.stretches)/8, 'tick', .25);
add(a.meters2, 'stamp', .6); add(a.lab1, 'whoosh', .4, .3); add(a.growth, 'ding', .6);
// fix 2: plates pop one by one
add(a.so2, 'whoosh', .4, .35); ['bone', 'plates', 'cover', 'its2', 'head2'].forEach(k => { add(a[k], 'stamp', .6); add(a[k] + .01, 'hit', .35); });
add(a.five, 'pop', .6); add(a.five + .2, 'stamp', .6); add(a.five + .21, 'tick', .4);
add(a.lab2, 'whoosh', .5, .3); add(a.shield, 'hit', 1.0); add(a.shield + .01, 'ding', .55); add(a.shield + .02, 'crunch', .25);
add(a.already, 'whoosh', .35, .3); for (let i = 0; i < 5; i++) add(a.already + .15 + i*.09, 'tick', .3); add(a.half, 'ding', .6);
// fix 3: the neck hinge, the head lifts, the jaw drops, the snap
add(a.so3, 'whoosh', .35, .3); add(a.neck, 'creep', .35, .5); add(a.hinge, 'stamp', .7); add(a.hinge + .01, 'hit', .45);
add(a.lifts, 'scrape', .45, .45); add(a.drops, 'fall', .45, .35); add(a.drops + .2, 'squish', .35, .3);
add(a.fiftieth, 'whoosh', .6, .2); add(a.fiftieth + .02, 'hit', .55); add(a.fiftieth + .03, 'crunch', .3); for (let i = 0; i < 8; i++) add(a.fiftieth + .12 + i*.12, 'tick', .28);
add(a.prey3, 'whoosh', .8, .9); add(a.prey3 + .01, 'drone', .3, 1.0); add(a.sucked, 'crunch', .7); add(a.sucked + .01, 'squish', .5, .3); add(a.lab3, 'ding', .6); add(a.vacuum, 'pop', .4);
// fix 4: blades grow out of the jaw, then grind
add(a.so4, 'whoosh', .35, .3); add(a.jaw4, 'ding', .4); add(a.become, 'scrape', .45, .4); add(a.blades, 'sting', .8); add(a.blades + .01, 'scrape', .5, .5);
['sharpen', 'with4', 'every', 'bite4'].forEach(k => { add(a[k], 'hit', .5); add(a[k] + .01, 'scrape', .3, .2); });
add(a.lab4, 'whoosh', .4, .3); add(a.scissors, 'crunch', 1.0); add(a.scissors + .01, 'hit', .6);
// hard cuts inside the new scenes
[a.head3, a.jaw3, a.blades].forEach(t => add(t, 'whoosh', .3, .25));
F.sort((x, y) => x[0] - y[0]);

// ---------------------------------------------------------------- write
const DV3T = {...Object.fromEntries(Object.entries(T3).filter(([k]) => !k.endsWith('_e')).map(([k, v]) => [k, +v.toFixed(3)])), warp, total: TOTAL};
const out = [];
out.push(`// Goldfish → Dunkleosteus short, v3 (new voice with a pause and "This is its ___" after each fix; see guion.md, v3).
// Each fix shows the part that changes, close up and lime while it changes (dunk3d-v3.js); the rest replays the v2 scenes on this voice.
// Generated by gen_v3.js from ${path.basename(wfile)}.
window.DV3T = ${JSON.stringify(DV3T)};
VIDEO({
  voice:'voice_v3.mp3', env:'voice_v3_env.js',
  title: "What if your goldfish had to survive in a prehistoric sea?",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: true,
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
