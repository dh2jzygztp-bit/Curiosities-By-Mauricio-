// gen.js: builds video.js for "Your Blanket Just Froze a Stray Cat" from words.json (the times of each spoken word).   node gen.js
// Scenes: Mauricio-New-Plantels/stray2d-scenes.js (drawings: stray2d-art.js, stray2d-sets.js); they read the word times from window.STX. Script, facts and sources: guion.md.
const fs = require('fs'), path = require('path');
const words = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
const LIST = `you:you just:just froze:froze stray:stray cat:cat
with:with blanket:blanket
you3:you left:left outside:outside and3:and drank:drank all3:all snow:snow off:off paws:paws
then:then sun:sun went:went down:down
and5:and fluffy:fluffy blanket5:blanket turned:turned frozen:frozen pizza:pizza
the6:the cat6:cat gives:gives one:one star:star
so7:so knit:knit sweater:sweater
thats:that's just8:just blanket8:blanket with8:with sleeves:sleeves
half:half star9:star
so10:so bring:bring warm:warm milk:milk
even:even worse:worse
most:most cats:cats cant:can't digest:digest milk12:milk
now:now freezing:freezing
and14:and has:has diarrhea:diarrhea
zero:zero stars:stars
and16:and cats16:cats really:really freeze:freeze
in17:in montana:montana one17:one got:got so17:so cold:cold thermometer:thermometer couldnt:couldn't read:read her17:her
vets:vets thawed:thawed out:out hair:hair dryers:dryers and18:and blankets:blankets
in19:in canada:canada three:three kittens:kittens got19:got stuck:stuck ice:ice by:by tails:tails
a20:a man:man melted:melted it20:it with20:with coffee:coffee
so21:so what:what gets:gets five:five stars21:stars
your22:your couch:couch
same:same cat23:cat same2:same blanket23:blanket but:but dry:dry
and24:and if:if wont:won't come:come in24:in
straw:straw
she26:she rolls:rolls up:up in26:in like:like burrito:burrito
and27:and sleeps:sleeps warm27:warm all27:all winter:winter
until:until nice:nice person:person comes:comes along:along and28:and leaves:leaves her28:her blanket28:blanket`.split(/\s+/).map(x => x.split(':'));
const a = {}; { let i = 0; for (const [n, w] of LIST){ while (i < words.length && norm(words[i][2]) !== norm(w)) i++; if (i >= words.length) throw new Error('anchor ' + n); a[n] = words[i][0]; a[n + '_e'] = words[i][1]; i++; } }
const TAIL = .62, LOOP = +(a.blanket28_e + TAIL).toFixed(2), TOTAL = +(LOOP + .34).toFixed(2);
// [scene, start]
const shots = [['stOpen', 0], ['stWho', a.with], ['stLeave', a.you3], ['stDrink', a.and3], ['stSun', a.then], ['stPizza', a.and5], ['stStar', a.the6], ['stKnit', a.so7], ['stSleeves', a.thats], ['stHalf', a.half], ['stMilk', a.so10], ['stGulp', a.even], ['stWash', a.most], ['stCold', a.now], ['stLoo', a.and14], ['stZero', a.zero],
  ['stReal', a.and16], ['stThermo', a.in17], ['stDryers', a.vets], ['stThree', a.in19], ['stCoffee', a.a20], ['stFive', a.so21], ['stCouch', a.your22], ['stSame', a.same], ['stDoor', a.and24], ['stStraw', a.straw], ['stBurrito', a.she26], ['stWinter', a.and27], ['stNice', a.until], ['stLoop', LOOP]].map(([n, t]) => [n, t - (t ? .02 : 0)]);
// captions: one word at a time; short words join the next one; * = yellow
const HOT = new Set('froze cat blanket outside drank snow paws sun down fluffy frozen pizza one star sweater sleeves half warm milk worse digest freezing diarrhea zero stars really freeze montana cold thermometer read vets hair dryers blankets canada three kittens stuck ice tails melted coffee five couch same dry in straw burrito sleeps winter nice leaves'.split(' ')), JOIN = new Set(['a', 'to', 'the', 'its', 'as', 'of', 'on', 'an', 'is', 'it', 'by']);
const caps = []; for (let i = 0; i < words.length; i++){ let [s, e, w] = words[i], txt = w; const key = norm(w).replace(/'/g, ''), hard = /[.,:?]$/.test(w); const mk = q => HOT.has(norm(q).replace(/'/g, '')) ? `*${q}*` : q; if (JOIN.has(key) && !hard && words[i + 1] && !JOIN.has(norm(words[i + 1][2]).replace(/'/g, ''))){ const n = words[i + 1]; txt = w + ' ' + mk(n[2]); e = n[1]; i++; } else txt = JOIN.has(key) && !hard ? w : mk(w); caps.push([s, e, txt]); }
for (let i = 0; i < caps.length; i++){ const nx = caps[i + 1] ? caps[i + 1][0] : LOOP; caps[i][1] = Math.min(nx, caps[i][1] + .3); if (nx - caps[i][1] < .12) caps[i][1] = nx; } caps[0][0] = 0;
// ---------------------------------------------------------------- sound effects [t, kind, gain, length]
const F = [], add = (t, k, g, l) => F.push(l == null ? [+Math.max(0, t).toFixed(2), k, g] : [+Math.max(0, t).toFixed(2), k, g, l]);
const n = (from, to, step, k, g) => { for (let t = from; t < to - .01; t += step) add(t, k, g); }, dur = (x, y) => +Math.max(.12, y - x).toFixed(2);
// frozen in the block (teeth), and the blanket opens its eyes
add(0, 'crunch', 1.1); add(0, 'boom', .8); add(.02, 'shing', .6); n(.26, a.with - .06, .085, 'tick', .5); add(.5, 'plip', .4);
add(a.with - .04, 'whoosh', .4, .2); add(a.blanket - .03, 'pop', .8); add(a.blanket + .02, 'creep', .8, dur(a.blanket, a.you3 - .06)); add(a.blanket + .04, 'sting', .5); n(a.with + .04, a.blanket - .1, .085, 'tick', .4);
// you leave it outside; it drinks the snow with a straw
add(a.left - .02, 'whoosh', .7, .34); add(a.outside - .02, 'stamp', .8); add(a.outside, 'crunch', .4); add(a.outside + .32, 'pop', .45); add(a.outside + .34, 'creep', .45, .3);
add(a.and3 + .02, 'whoosh', .4, .14); add(a.and3 + .12, 'stamp', .7); add(a.and3 + .12, 'crunch', .6); add(a.drank - .02, 'glug', .8, dur(a.drank, a.paws + .06)); add(a.snow, 'squish', .2, .3); add(a.paws + .06, 'pop', .9); add(a.paws + .24, 'boing', .55); add(a.paws + .24, 'plip', .6);
// the sun drops like a stone, and everything freezes
add(a.then - .02, 'whoosh', .3, .2); add(a.sun - .02, 'ding', .35); add(a.went - .06, 'fall', .9, dur(a.went - .06, a.down + .06)); add(a.down + .04, 'boom', 1.0); add(a.down + .05, 'stamp', .6); add(a.down + .16, 'shing', .5); add(a.down + .2, 'night', .8, dur(a.down + .2, a.turned));
for (const [h, g] of [[a.fluffy, .5], [a.fluffy + .14, .5], [a.fluffy + .3, .6], [a.fluffy + .42, .8], [a.turned - .28, .7], [a.turned - .14, 1.0]]) add(h, 'crunch', g); add(a.turned - .02, 'whoosh', .9, .4); add(a.frozen + .02, 'stamp', 1.1); add(a.frozen + .02, 'boom', .7); add(a.frozen + .03, 'shing', .4); add(a.pizza - .08, 'whoosh', .35, .14); add(a.pizza, 'pop', .55); add(a.pizza_e - .04, 'ding', .8);
// the reviews
for (const h of [a.the6 + .16, a.the6 + .32, a.gives + .02]) add(h, 'tick', 1.1); add(a.gives - .1, 'whoosh', .35, .2); add(a.one + .02, 'stamp', .7); add(a.star, 'ding', .9); add(a.star + .2, 'boing', .3);
add(a.so7 - .02, 'whoosh', .3, .16); n(a.so7 + .04, a.sweater - .06, .066, 'tick', .75); add(a.so7 + .04, 'scrape', .25, dur(a.so7, a.sweater - .04)); add(a.sweater - .04, 'pop', .9); add(a.sweater, 'tada', .55, .4);
add(a.thats - .02, 'pop', .5); add(a.blanket8 - .03, 'pop', .7); add(a.blanket8, 'creep', .55, dur(a.blanket8, a.sleeves)); add(a.sleeves - .02, 'boing', 1.0); add(a.sleeves + .16, 'crunch', 1.0); add(a.sleeves + .3, 'crunch', .7); add(a.half - .3, 'fall', .4, .26); add(a.half - .04, 'stamp', .8);
add(a.half, 'whoosh', .5, .2); add(a.half + .2, 'crunch', 1.4); add(a.half + .2, 'stamp', .5); add(a.star9 + .1, 'crunch', .7); add(a.star9 + .27, 'crunch', .5);
// the milk, the washing machine and the loo
add(a.so10 - .02, 'whoosh', .45, .26); add(a.bring, 'boing', .25); add(a.warm - .02, 'shing', .9); add(a.warm - .02, 'whoosh', .4, .2); add(a.milk - .04, 'pop', .9); add(a.milk + .04, 'boing', .35);
add(a.even - .02, 'glug', 1.1, dur(a.even, a.worse - .06)); add(a.worse, 'rumble', 1.0, .6); add(a.worse, 'sting', .5); add(a.worse + .3, 'squish', .5, .26);
add(a.most - .02, 'splash', .35); add(a.most, 'glug', .5, dur(a.most, a.cant)); add(a.cant, 'boom', .6); add(a.cant, 'alarm', .6, dur(a.cant, a.now - .04)); add(a.digest, 'squish', .7, .5); add(a.milk12_e - .04, 'spray', .5, .2); n(a.digest, a.now - .06, .1, 'stamp', .28);
add(a.now - .02, 'night', 1.1, dur(a.now, a.and14)); add(a.now, 'whoosh', .35, .4); add(a.freezing, 'shing', .5); add(a.freezing + .02, 'crunch', .6); n(a.freezing + .1, a.and14 - .06, .08, 'tick', .5);
add(a.and14, 'skitter', 1.1, dur(a.and14, a.has)); add(a.has + .1, 'stamp', 1.2); add(a.has + .1, 'boom', .6); add(a.diarrhea, 'toot', 1.3, .4); add(a.diarrhea + .04, 'rumble', .8, .6); add(a.diarrhea + .26, 'splash', .5); add(a.diarrhea + .44, 'toot', .7, .2);
add(a.zero - .02, 'whoosh', .4, .2); add(a.stars - .04, 'fall', .5, .24); add(a.stars + .2, 'crunch', 1.1); add(a.stars + .2, 'shing', .5); add(a.stars + .2, 'stamp', .5); add(a.stars + .6, 'stamp', .8);
// they really freeze: Montana
add(a.and16 - .02, 'night', 1.2, dur(a.and16, a.freeze)); add(a.really, 'whoosh', .4, .5); add(a.freeze, 'crunch', 1.1); add(a.freeze + .02, 'boom', .6); add(a.freeze + .04, 'shing', .6);
add(a.in17 + .02, 'scrape', .7, .26); add(a.in17 + .24, 'crunch', .7); add(a.montana, 'crunch', .5); add(a.montana + .2, 'scrape', .5, .2); add(a.one17 - .16, 'whoosh', .5, .16); add(a.one17, 'pop', 1.3); add(a.one17 + .02, 'crunch', .5); for (const h of [a.so17, a.cold + .04]){ add(h, 'tick', 1.4); add(h, 'shing', .55); add(h + .01, 'hit', .3); }
add(a.thermometer - .12, 'whoosh', .4, .2); add(a.thermometer + .1, 'pop', .45); n(a.thermometer + .16, a.couldnt - .04, .1, 'plip', .4); add(a.couldnt, 'boing', .5); n(a.couldnt + .06, a.her17 - .04, .066, 'tick', .35); add(a.read, 'pop', .3); add(a.her17, 'sting', .6); add(a.her17 + .08, 'fall', .5, .26); add(a.vets - .03, 'stamp', .5);
add(a.vets, 'dryer', 1.2, dur(a.vets, a.blankets - .1)); add(a.thawed, 'plip', .5); add(a.out + .06, 'plip', .5); add(a.dryers + .08, 'pop', 1.3); add(a.dryers + .1, 'boing', .5); add(a.dryers + .24, 'rumble', .6, dur(a.dryers + .24, a.blankets)); add(a.blankets - .14, 'whoosh', .6, .22); add(a.blankets + .1, 'stamp', .9); add(a.blankets + .1, 'squish', .4, .16); add(a.blankets + .3, 'ding', .4);
// Canada
add(a.in19, 'whoosh', .4, .4); add(a.canada + .12, 'ding', .3); for (const [i, h] of [a.three, a.kittens, a.got19 - .02].entries()){ add(h - .03, 'pop', .8); add(h + .02, 'boing', .22 + .05*i); }
add(a.stuck - .08, 'whine', .38, dur(a.stuck - .08, a.ice - .06)); add(a.stuck, 'scrape', .3, .3); add(a.ice + .04, 'boing', .9); add(a.ice + .04, 'stamp', 1.0); add(a.ice + .05, 'hit', .4); add(a.by - .02, 'whine', .45, dur(a.by - .02, a.tails + .1)); add(a.tails + .04, 'boing', .6); n(a.tails + .16, a.a20 - .06, .07, 'tick', .35);
add(a.a20 - .02, 'whoosh', .4, .24); add(a.melted - .08, 'glug', .5, dur(a.melted, a.coffee + .12)); add(a.melted, 'sizzle', .55, dur(a.melted, a.coffee_e)); add(a.coffee_e, 'sizzle', 1.0, dur(a.coffee_e, a.so21 - .06)); for (const [h, g] of [[a.with20 - .04, .6], [a.with20 + .16, .6], [a.coffee + .04, .9]]){ add(h, 'pop', g); add(h + .01, 'boing', g*.3); } add(a.coffee + .38, 'plip', .9);
// five stars
add(a.so21 - .02, 'whoosh', .3, .16); for (const h of [a.so21 + .3, a.five - .02, a.stars21 + .08]){ add(h - .06, 'whoosh', .8, .2); add(h, 'stamp', .8); add(h + .01, 'boing', .25); } add(a.stars21 + .2, 'whoosh', .35, .18); add(a.stars21 + .38, 'hit', .5);
add(a.your22 + .02, 'fall', .6, dur(a.your22 + .02, a.couch)); add(a.couch - .02, 'boom', 1.1); add(a.couch - .02, 'stamp', .8); add(a.couch, 'squish', .6, .2); add(a.couch + .02, 'whoosh', .8, .4); add(a.couch + .04, 'boing', .5); for (let i = 0; i < 5; i++) add(a.couch + .2 + i*.066, 'ding', .5 + .06*i);
add(a.cat23, 'tick', .8); add(a.same2 - .04, 'whoosh', .25, .26); add(a.blanket23 - .04, 'pop', .6); add(a.blanket23, 'creep', .42, dur(a.blanket23, a.dry - .08)); add(a.dry - .02, 'pop', 1.3); add(a.dry, 'tada', .6, .4); add(a.dry + .06, 'ding', .6); n(a.dry + .26, a.and24 - .04, .07, 'tick', .5);
// she won't come in: straw
add(a.and24 - .02, 'whoosh', .3, .2); add(a.wont - .04, 'whoosh', .35, .16); add(a.wont + .1, 'stamp', .5); add(a.in24 + .02, 'whine', .4, .3);
add(a.straw + .05, 'boom', 1.3); add(a.straw + .05, 'stamp', 1.1); add(a.straw + .06, 'crunch', .7); add(a.straw + .08, 'boing', .8); add(a.she26 - .08, 'squish', .4, .12);
add(a.she26, 'scrape', .32, dur(a.she26, a.like)); add(a.she26, 'skitter', .32, dur(a.she26, a.like)); n(a.she26 + .06, a.like, .14, 'crunch', .24); add(a.burrito, 'pop', .75); add(a.burrito_e - .1, 'shing', .5); add(a.burrito_e, 'ding', .8); add(a.burrito_e + .12, 'crunch', .5);
// all winter long
add(a.and27, 'musicbox', .46, dur(a.and27, a.until - .02)); add(a.and27, 'night', .5, dur(a.and27, a.until)); for (const h of [a.sleeps - .04, a.warm27, a.all27]){ add(h - .06, 'whoosh', .2, .12); add(h - .02, 'stamp', .26); } add(a.winter_e - .02, 'snore', .8, dur(a.winter_e, a.until - .04));
// the nice person is back
for (const h of [a.until + .3, a.nice + .02, a.person + .06]){ add(h, 'crunch', 1.1); add(h, 'stamp', .5); } add(a.until, 'night', .8, dur(a.until, a.comes)); add(a.nice + .06, 'pop', .45); add(a.comes - .03, 'whoosh', .4, .2); add(a.comes + .1, 'heart', .5, .3);
add(a.along + .02, 'sting', .9); add(a.along + .04, 'creep', .9, dur(a.along, a.leaves)); add(a.leaves - .02, 'whoosh', .5, .24); add(a.leaves, 'fall', .8, dur(a.leaves, a.blanket28 + .1)); add(a.blanket28 + .1, 'stamp', 1.1); add(a.blanket28 + .1, 'boom', .8);
for (const [i, h] of [.3, .4, .5, .58].entries()) add(a.blanket28 + h, 'crunch', .5 + .15*i); add(LOOP - .13, 'crunch', 1.1); add(LOOP - .13, 'stamp', .7); add(LOOP - .12, 'shing', .6); n(LOOP + .02, TOTAL - .05, .085, 'tick', .5);
F.sort((x, y) => x[0] - y[0]);
// ---------------------------------------------------------------- write
const STX = {...Object.fromEntries(Object.entries(a).map(([k, v]) => [k, +v.toFixed(3)])), loop: LOOP, total: TOTAL}, out = [];
out.push(`// "Your Blanket Just Froze a Stray Cat" (2D; see guion.md). Scenes: Mauricio-New-Plantels/stray2d-scenes.js. Generated by gen.js from words.json.
window.STX = ${JSON.stringify(STX)};
VIDEO({
  ${fs.existsSync(path.join(__dirname, 'voice.mp3')) ? "voice:'voice.mp3', env:'voice_env.js'," : '// voice: not recorded yet'}
  title: "Your Blanket Just Froze a Stray Cat",
  total: ${TOTAL}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  progressBar: true,
  captionStyle: {one:true, y:1400, size:96, hot:'#FFC72C'},
  captions: [`);
for (let i = 0; i < caps.length; i += 6) out.push('    ' + caps.slice(i, i + 6).map(([s, e, w]) => `[${s.toFixed(2)}, ${e.toFixed(2)}, ${JSON.stringify(w)}]`).join(', ') + ',');
out.push('  ],\n  sfx: ['); for (let i = 0; i < F.length; i += 6) out.push('    ' + F.slice(i, i + 6).map(e => JSON.stringify(e).replace(/"/g, "'").replace(/,/g, ', ')).join(', ') + ',');
out.push('  ],\n  shots: ['); shots.forEach(([n, s], i) => { const e = i < shots.length - 1 ? shots[i + 1][1] : TOTAL; out.push(`    {tpl:'still', art:'${n}', dur:${(e - s).toFixed(3)}, zoom:0, dust:false, vig:0, noFade:true},   // ${s.toFixed(2)}`); }); out.push('  ],\n});\n');
fs.writeFileSync(path.join(__dirname, 'video.js'), out.join('\n')); console.log('ok', caps.length, 'captions', F.length, 'sfx', shots.length, 'shots, total', TOTAL);
