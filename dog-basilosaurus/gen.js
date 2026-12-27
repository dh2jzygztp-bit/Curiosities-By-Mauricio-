// gen.js: builds video.js for "dog → Basilosaurus" (3D) from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/basilo3d-scenes.js (places: basilo3d-sets.js, animals: basilo3d-art.js, engine: toon3d.js); they read the word times from window.DOGT. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8'));
const norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const LIST = `if0:if dog0:dog had0:had hunt:hunt sharks:sharks it0:it turn1:turn into1:into basilo1:basilosaurus
p1:problem one:one a1:a big1:big shark1:shark weighs:weighs as1:as much:much as2:as thirty:thirty dogs:dogs
so1:so dog1:dog grows:grows as3:as long:long bowling:bowling lane:lane lab1:this limo:limo mode:mode but1:but doggy:doggy paddles:paddles
its1:it's rowing:rowing cruise:cruise ship:ship spoons:spoons so2:so paws:paws turn2:turn flippers:flippers and2:and tail:tail grows2:grows fin:fin lab2:this prop:propeller thats:that's half:half basilo2:basilosaurus
but2:but nose2:nose underwater:underwater its2:it's eating:eating soup:soup nose3:nose first:first so3:so nostrils:nostrils slide:slide up3:up snout:snout lab3:this snorkel:snorkel
but3:but shark3:shark bites:bites back3:back its3:it's boxing:boxing chainsaw:chainsaw so4:so gets:gets skull:skullcrushing bite:bite one4:one strongest:strongest mammal:mammal lab4:this bear:bear trap:trap
now:now shark4:shark runs:runs what:what told:told real:real its5:its name5:name means:means king:king lizard:lizard but4:but whale:whale
sci:scientists found:found one5:one sharks5:sharks belly:belly it6:it tiny:tiny back6:back legs:legs whales:whales came:came four:fourlegged animal:animal size:size dog5:dog
so5:so next:next time:time dog6:dog stares:stares you:you like:like that7:that remember:remember`.split(/\s+/).map(x => x.split(':'));
const a = {}; { let i = 0; for (const [n, w] of LIST){ while (i < words.length && norm(words[i][2]) !== w) i++; if (i >= words.length) throw new Error('anchor ' + n); a[n] = words[i][0]; a[n + '_e'] = words[i][1]; i++; } }
const TOTAL = +(a.remember_e + .27).toFixed(2);
const shots = [['Open', 0], ['Scale', a.p1], ['Grow', a.so1], ['Limo', a.lab1], ['Paddle', a.but1], ['Cruise', a.its1], ['Fins', a.so2], ['Prop', a.lab2], ['Half', a.thats], ['Nose', a.but2], ['Soup', a.its2], ['Snout', a.so3], ['Snorkel', a.lab3],
  ['Bites', a.but3], ['Saw', a.its3], ['Jaw', a.so4], ['Trap', a.lab4], ['Runs', a.now], ['Real', a.what], ['Name', a.its5], ['Dig', a.sci], ['Legs', a.it6], ['Walk', a.whales], ['Stare', a.so5]].map(([n, t]) => ['b3' + n, Math.max(0, t - (n === 'Open' ? 0 : .04))]);
const Y = '#FFD23E';
const G = ['If your dog', 'had to hunt', '*sharks*', 'it would turn', 'into a', {big: 'Basilosaurus', color: Y}, '*Problem* *one*', 'a big *shark*', 'weighs as much', 'as *thirty* *dogs*', 'So your dog', 'grows', 'as long as', 'a *bowling* *lane*', 'This is its', {big: 'LIMO MODE'},
  'but it', '*doggy* *paddles*', "It's like rowing", 'a cruise ship', 'with *spoons*', 'So its paws', 'turn into', '*flippers*', 'and its tail', 'grows a *fin*', 'This is its', {big: 'PROPELLER'}, "That's half", 'your Basilosaurus', 'but its *nose*', 'is *underwater*', "It's like", 'eating soup', '*nose* *first*',
  'So its nostrils', 'slide up', 'its snout', 'This is its', {big: 'SNORKEL'}, 'but a *shark*', '*bites* *back*', "It's like", 'boxing a', '*chainsaw*', 'So it gets', 'a *skull-crushing*', '*bite*', 'one of the', 'strongest of', 'any mammal', 'This is its', {big: 'BEAR TRAP'}, 'Now the shark', '*runs*',
  'What if', 'I told you', 'it was *real*', 'Its name means', {big: 'king lizard', color: Y}, 'but it was', {big: 'a whale'}, 'Scientists', 'found one with', '*sharks*', 'in its *belly*', 'It still had', '*tiny*', '*back* *legs*', 'Whales came from', 'a four-legged', 'animal', 'the size of', 'a *dog*', 'So next time', 'your dog', '*stares* at you', 'like that', 'remember'];
let wi = 0; const caps = [];
const take = d => { const w = words[wi++]; if (!w || norm(d) !== norm(w[2])) throw new Error(`caption "${d}" vs "${w && w[2]}" @${wi - 1}`); return [w[0], w[1], d]; };
for (const g of G) caps.push(typeof g === 'string' ? {w: g.split(' ').map(take)} : {w: g.big.split(' ').map(take), big: true, ...(g.color ? {color: g.color} : {})});
if (wi !== words.length) throw new Error(`used ${wi} of ${words.length}`);
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = []; const add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const pops = (ks, g0, dg) => ks.forEach((k, i) => { add(a[k], 'pop', g0 + i*dg); add(a[k] + .01, 'boom', (g0 + i*dg)*.8); }), ticks = (t0, t1, n, g = .26) => { for (let i = 0; i < n; i++) add(t0 + i*(t1 - t0)/n, 'tick', g); };
// the bite, the head shaking, the two zooms and the pull back
add(0, 'intro', 2.0); add(.16, 'crunch', 2.0); add(.17, 'hit', 1.1); add(.24, 'boom', .7); for (const [t, g] of [[.40, 1.1], [.62, 1.0], [1.10, 1.0], [1.26, 1.1]]) add(t, 'crunch', g); add(a.had0 - .10, 'whoosh', 1.3, .2); add(a.had0 + .03, 'hit', 1.3); add(a.sharks - .14, 'whoosh', 1.6, .28); add(a.sharks + .10, 'boom', 1.2); add(a.sharks + .24, 'pop', .6);
// the Basilosaurus appears
add(a.turn1, 'rumble', .4, .55); add(a.basilo1 - .25, 'whoosh', .7, .28); add(a.basilo1 - .02, 'sting', 1.0); add(a.basilo1, 'boom', 1.0); add(a.basilo1 + .02, 'splash', .7); add(a.basilo1 + .5, 'whoosh', .4, .5);
add(a.p1, 'whoosh', .35, .3); add(a.p1 + .25, 'pop', .4); add(a.one + .05, 'boom', .7); add(a.shark1 - .25, 'fall', .35, .25); add(a.shark1 + .1, 'hit', .8); add(a.shark1 + .11, 'boom', .8); add(a.shark1 + .16, 'whoosh', .6, .5); add(a.weighs, 'scrape', .35, .4); ticks(a.thirty - .25, a.dogs + .1, 12, .3); add(a.dogs + .15, 'boom', .8); add(a.dogs + .2, 'ding', .55);
add(a.so1, 'whoosh', .35, .3); pops(['grows', 'long', 'bowling'], .5, .13); add(a.lane, 'pop', .8); add(a.lane + .08, 'crunch', .9); add(a.lane + .09, 'hit', .9); add(a.lane + .1, 'boom', .8); add(a.lab1, 'whoosh', .4, .3); add(a.limo - .1, 'whoosh', .45, .3); add(a.limo, 'ding', .6); add(a.limo + .01, 'boom', .6); add(a.mode, 'ding', .4);
add(a.but1, 'whoosh', .3, .3); add(a.but1 + .02, 'splash', .7); add(a.doggy, 'splash', .45); add(a.paddles, 'splash', .5); add(a.paddles + .25, 'splash', .4); add(a.its1, 'whoosh', .25, .25); add(a.its1 + .08, 'pop', .6); for (let t = a.cruise; t < a.so2 - .2; t += .31) add(t, 'splash', .32);
add(a.so2, 'whoosh', .35, .3); pops(['paws', 'turn2'], .45, .1); add(a.flippers + .1, 'boom', .7); add(a.flippers + .1, 'ding', .5); add(a.and2, 'whoosh', .4, .35); pops(['grows2', 'fin'], .5, .2); add(a.fin + .06, 'ding', .5); add(a.lab2, 'whoosh', .35, .3); add(a.prop - .05, 'whoosh', .9, .5); add(a.prop, 'boom', .8); add(a.prop + .02, 'sting', .5);
add(a.thats, 'whoosh', .3, .3); ticks(a.half, a.basilo2 + .4, 9, .25); add(a.basilo2 + .45, 'ding', .55); add(a.but2, 'whoosh', .3, .3); add(a.nose2, 'pop', .4); add(a.underwater, 'splash', .45); add(a.its2, 'whoosh', .25, .25); add(a.its2 + .08, 'pop', .6); add(a.nose3 + .05, 'splash', .8); add(a.nose3 + .06, 'squish', .5, .3); add(a.first + .15, 'squish', .35, .3);
add(a.so3, 'whoosh', .35, .3); add(a.nostrils, 'pop', .4); add(a.slide, 'creep', .4, .55); add(a.snout + .1, 'pop', .7); add(a.snout + .12, 'ding', .55); add(a.lab3, 'whoosh', .35, .3); add(a.snorkel - .04, 'splash', .9); add(a.snorkel, 'whoosh', .7, .5); add(a.snorkel + .02, 'boom', .5);
add(a.but3, 'whoosh', .3, .3); add(a.shark3, 'creep', .3, .3); add(a.bites + .1, 'crunch', 1.0); add(a.bites + .11, 'hit', .9); add(a.bites + .12, 'boom', .8); add(a.its3, 'whoosh', .25, .25); add(a.its3 + .07, 'pop', .6); for (let t = a.boxing; t < a.so4 - .1; t += .48) { add(t, 'hit', .5); add(t + .02, 'scrape', .5, .22); } add(a.its3 + .1, 'rumble', .5, 1.2);
add(a.so4, 'whoosh', .35, .3); pops(['gets', 'skull'], .5, .15); add(a.bite + .1, 'crunch', 1.0); add(a.bite + .11, 'hit', 1.0); add(a.bite + .12, 'boom', 1.0); ticks(a.strongest, a.strongest + .48, 8, .28); add(a.strongest + .50, 'ding', .6); add(a.strongest + .52, 'hit', .4); add(a.lab4, 'whoosh', .4, .3); add(a.bear - .1, 'creep', .45, .3); add(a.bear, 'sting', 1.0); add(a.trap + .27, 'hit', 1.0); add(a.trap + .28, 'crunch', .8); add(a.trap + .29, 'kick', .6);
add(a.now, 'whoosh', .5, .35); add(a.runs, 'whoosh', .7, .4); add(a.runs + .02, 'splash', .4); add(a.what, 'whoosh', .35, .3); add(a.what + .1, 'rumble', .35, 1); add(a.real, 'stamp', .9); add(a.real + .01, 'hit', .5); add(a.its5, 'whoosh', .35, .3); add(a.king - .05, 'fall', .35, .2); add(a.king + .12, 'ding', .6); add(a.lizard, 'pop', .4); add(a.but4, 'stamp', .8); add(a.but4 + .2, 'whoosh', .5, .3); add(a.whale - .05, 'splash', .9); add(a.whale, 'sting', .9); add(a.whale + .01, 'boom', .7);
add(a.sci, 'whoosh', .4, .3); add(a.found, 'crunch', .5); add(a.found + .02, 'boom', .5); add(a.sharks5 - .12, 'whoosh', .4, .3); [0, .14, .28].forEach((d, i) => add(a.sharks5 + d, 'pop', .4 + i*.08)); add(a.belly + .1, 'ding', .5); add(a.it6, 'whoosh', .35, .3); add(a.tiny - .05, 'whoosh', .35, .3); add(a.tiny, 'pop', .5); add(a.back6, 'pop', .35); add(a.legs, 'pop', .4);
add(a.whales, 'whoosh', .35, .3); add(a.four - .1, 'splash', .4); for (let i = 0; i < 4; i++) add(a.four + i*.16, 'tick', .3); add(a.dog5 - .15, 'fall', .3, .18); add(a.dog5 + .02, 'stamp', .7); add(a.dog5 + .15, 'ding', .6);
add(a.so5, 'whoosh', .35, .3); add(a.stares - .05, 'whoosh', .4, .2); add(a.stares, 'stamp', .5); add(a.like - .12, 'creep', .5, .7); add(a.like, 'rumble', .5, .7); add(a.that7, 'sting', .8); add(a.remember - .1, 'fall', .4, .28); add(TOTAL - .7, 'pop', .8); add(a.remember + .18, 'boom', .7); add(a.remember + .19, 'hit', .4); add(a.remember + .24, 'whoosh', .5, .3);
shots.slice(1).forEach(([, t]) => { if (!F.some(e => Math.abs(e[0] - t) < .12 && e[1] === 'whoosh')) add(t, 'whoosh', .25, .25); }); F.sort((x, y) => x[0] - y[0]);
// ---------------------------------------------------------------- write
const D = {...Object.fromEntries(Object.entries(a).filter(([k]) => !k.endsWith('_e')).map(([k, v]) => [k, +v.toFixed(3)])), total: TOTAL}, out = [];
out.push(`// Dog → Basilosaurus short in 3D (see guion.md). Four problems, four fixes. Scenes: Mauricio-New-Plantels/basilo3d-scenes.js. Generated by gen.js from words.json.
window.DOGT = ${JSON.stringify(D)};
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: "What if your dog had to hunt sharks?",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressCircle: true,
  captionStyle: {capa:true, lower:true, font:'"Baloo 2"', weight:800, y:300, size:88, maxW:900, bigY:320, bigSize:150, bigColor:'#FFFFFF', hot:'#FF4A3D'},
  captions: [`);
for (const c of caps) out.push('    ' + JSON.stringify(c).replace(/"(\w+)":/g, '$1:') + ',');
out.push('  ],\n  sfx: ['); for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: ['); shots.forEach(([n, s], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL; out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); }); out.push('  ],\n});\n');
fs.writeFileSync(path.join(__dirname, 'video.js'), out.join('\n')); console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
