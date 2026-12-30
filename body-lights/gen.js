// gen.js: builds video.js for "The 5 Levels of Body Warning Signs" (1920x1080) from words.json (the times of each spoken word).
//   node gen.js                         the whole video → video.js
//   node gen.js --until "Still level one" only up to those words → part.js (to look at a piece before the rest is drawn)
//   node gen.js --from "Level two" --until "Still level two"   only that piece (without voice: the times start at 0) → piece.js
// Scenes: Mauricio-New-Plantels/lights2d-scenes-*.js; each one finds its words by itself (k.w('kick')). Script, facts and the plan of the shots: guion.md.
// words.json comes from make-times.py (provisional times) until tools/take.py writes the ones of the real voice.
const fs = require('fs'), path = require('path');
const W = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8')), nrm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const VOICE = fs.existsSync(path.join(__dirname, 'voice.mp3'));
// [scene, the first words of its sentence]
const SHOTS = [
  // the hook
  ['p0Yellow', 'your eyes just turned'], ['p1Plan', 'but you know exactly'], ['p2Shades', 'you put on sunglasses'], ['p3Leak', 'except that was a'], ['p4Body', 'your body is full'], ['p5Steps', 'and they come in'], ['p6One', 'level one you can'], ['p7Four', 'level four you run'], ['p8Five', 'and level five the'], ['p9Peek', 'well get to your'], ['p10Count', 'first lets see how'], ['p11Nails', 'look at your fingernails'],
  // level 1: the white spot
  ['q0One', 'level one ignore it'], ['q1Gran', 'grandma knows what that'], ['q2Milk', 'not enough milk'], ['q3Cow', 'so you drink the'], ['q4Still', 'and the spot doesnt'], ['q5Memory', 'because its usually not'], ['q6Door', 'weeks ago you smashed'], ['q7Forgot', 'you forgot all about'], ['q8Bean', 'in nineteen fortyone a'], ['q9Watch', 'he wanted to see'], ['q10Again', 'then he did it'], ['q11Prize', 'in twenty twentyfive he'], ['q12Grave', 'hed been dead for'], ['q13Laugh', 'dont laugh at level'], ['q14Green', 'so the white spot'], ['q15Zero', 'and grandma is zero'], ['q16Tin', 'and then with whatever'],
  // level 1: the green tissue
  ['r0Blow', 'still level one you'], ['r1Look', 'and you look inside'], ['r2Green', 'its green'], ['r3Purse', 'grandma opens her purse'], ['r4Army', 'put those back the'], ['r5Weapon', 'your white blood cells'], ['r6Field', 'thats not a tissue'], ['r7Silence', 'a moment of silence'], ['r8Light', 'so green light the'], ['r9Climb', 'but these lights can'], ['r10Ten', 'if its still there'], ['r11Not', 'not grandmas purse'], ['r12Reach', 'and while shes looking'], ['r13Slap', 'she slaps your hand'],
  // level 2: the eyelid
  ['s0Two', 'level two slow down'], ['s1Jump', 'your eyelid starts jumping'], ['s2Show', 'so you run to'], ['s3Nobody', 'nobody will ever believe'], ['s4Talk', 'grandma says somebodys talking'], ['s5China', 'in china they say'], ['s6Hawaii', 'in hawaii it can'], ['s7Bed', 'what it really means'], ['s8Rows', 'doctors compared people whose'], ['s9Hours', 'the jumpers spent almost'], ['s10Phone', 'so put the phone'], ['s11Coffee', 'less coffee more sleep'], ['s12Slam', 'and if its still'], ['s13Go', 'go see somebody'], ['s14Shake', 'oh and when grandma'],
  // level 2: the ring of the sock
  ['t0Sock', 'still level two take'], ['t1Blame', 'grandma blames the sock'], ['t2Bags', 'so you buy bigger'], ['t3Water', 'its not the sock'], ['t4Press', 'put your thumb on'], ['t5Gravity', 'all day long gravity'], ['t6Shoes', 'thats why the shoes'], ['t7Keep', 'keep pressing okay let'], ['t8Pop', 'if your skin popped'], ['t9Dough', 'but if theres a'], ['t10Hold', 'your legs are holding'], ['t11Heart', 'it could be the'], ['t12Call', 'make an appointment'], ['t13Leg', 'and if its only'], ['t14Clot', 'that can be a'], ['t15Twin', 'so put your sock'],
  // level 3: red in the bathroom
  ['u0Three', 'level three look closer'], ['u1Red', 'youre in the bathroom'], ['u2Flush', 'so you flush fast'], ['u3Secret', 'and you take that'], ['u4Floor', 'through the door grandma'], ['u5Dinner', 'but wait what did'], ['u6Beets', 'was it beets'], ['u7Ten', 'for about one in'], ['u8Boy', 'in the seventies a'], ['u9Docs', 'the doctors couldnt find'], ['u10Cereal', 'then his mom mentioned'], ['u11Bowls', 'so the doctor did'], ['u12Pink', 'pink'], ['u13Good', 'so if it was'], ['u14Evil', 'but if you didnt'], ['u15Show', 'you show that to'], ['u16Look', 'so from now on'],
  // level 3: the spot under the toenail
  ['v0Toe', 'still level three theres'], ['v1Couch', 'grandma says you kicked'], ['v2Point', 'dont give her the'], ['v3Man', 'in nineteen seventyseven a'], ['v4Ball', 'he loved soccer so'], ['v5Cancer', 'it was cancer'], ['v6Scale', 'the doctors wanted the'], ['v7Gone', 'four years later he'], ['v8Name', 'you know his songs'], ['v9Which', 'so how do you'], ['v10Scratch', 'remember the doctor with'], ['v11Ride', 'a bruise does what'], ['v12Park', 'the evil twin doesnt'], ['v13Photo', 'so you take a'], ['v14Moved', 'if it moved it'], ['v15Skip', 'and if you dont'], ['v16Hands', 'if you have dark'], ['v17Polish', 'and please dont paint'],
  // level 4: the yellow eyes
  ['w0Four', 'speaking of sunglasses level'], ['w1Still', 'yep still yellow and'], ['w2Says', 'grandma says the hands'], ['w3Back', 'she got them exactly'], ['w4Ten', 'ten carrots a day'], ['w5Carrot', 'youre not dying youre'], ['w6Girl', 'in nineteen ninetynine a'], ['w7Snow', 'and right then the'], ['w8Honest', 'the most honest commercial'], ['w9Paint', 'but carrots cant paint'], ['w10Liver', 'when the white part'], ['w11Run', 'so level four run'], ['w12Give', 'and you give those'], ['w13Beep', 'and right then on'],
  // level 4: the little worms
  ['x0White', 'still level four look'], ['x1Worms', 'see those little worms'], ['x2Chase', 'try to look right'], ['x3Soap', 'grandma says go wash'], ['x4Jelly', 'they live inside your'], ['x5Shadow', 'youre looking at their'], ['x6Names', 'a few old ones'], ['x7Hundred', 'but one day there'], ['x8Flash', 'or flashes like a'], ['x9Peel', 'that can be the'], ['x10Today', 'you dont go tomorrow'], ['x11Boxer', 'in nineteen eightytwo a'], ['x12Drops', 'a doctor gave him'], ['x13Fixed', 'the screen was coming'], ['x14Champ', 'and five years later'], ['x15Legends', 'two legends two warning'],
  // level 5, and the end
  ['y0Five', 'and now level five'], ['y1Fine', 'nothing no light your'], ['y2Skull', 'and thats exactly what'], ['y3Pressure', 'its high blood pressure'], ['y4Half', 'almost half the adults'], ['y5Desk', 'in nineteen fortyfour they'], ['y6Yours', 'yours should be under'], ['y7Doctor', 'but his own doctor'], ['y8Easel', 'a year later an'], ['y9Unfin', 'he died that same'], ['y10Sky', 'and his doctor said'], ['y11Cable', 'thats the trick its'], ['y12Quiet', 'now look at grandma'], ['y13Tin', 'she just opens the'], ['y14Machine', 'its a machine to'], ['y15Grandpa', 'and the man in'], ['y16Cuff', 'she puts it on'], ['y17On', 'your body just turned'], ['y18Score', 'grandma finally scores'], ['y19Reach', 'and you know exactly'], ['y20End', 'but grandmas already wearing'],
];
const TAIL = 2.2, LEAD = .06, K = W.map(x => nrm(x[2]));
const find = (q, from) => { const txt = q.split(' ').join(''); for (let i = from; i < K.length; i++){ let s = '', j = i; while (j < K.length && s.length < txt.length) s += K[j++]; if (s.startsWith(txt)) return i; } throw new Error('phrase not found: ' + q); };
const shots = []; { let i = 0; for (const [n, q] of SHOTS){ i = find(q, i); shots.push({n, i, t: shots.length ? +Math.max(0, W[i][0] - LEAD).toFixed(3) : 0}); i++; } }
const S = n => shots.find(s => s.n === n), at = n => S(n).t, word = (n, w, m = 1) => { const s = shots.findIndex(q => q.n === n), a = shots[s].i, b = shots[s + 1] ? shots[s + 1].i : W.length; for (let j = a; j < b; j++) if (K[j] === w && --m === 0) return W[j]; throw new Error(n + ' ' + w); };
const args = process.argv.slice(2), opt = k => args.includes(k) ? find(args[args.indexOf(k) + 1].split(' ').map(nrm).join(' '), 0) : null, from = opt('--from'), until = opt('--until');
const END = +(W[W.length - 1][1] + TAIL).toFixed(2), T0 = from == null ? 0 : shots.find(s => s.i >= from).t, T1 = until == null ? END : shots.find(s => s.i >= until && s.t > T0).t;
// ---------------------------------------------------------------- the little staircase in the corner: which level we are on. The fifth step never lights up until Grandma's machine beeps
const LBX = {from: at('q0One'), levels: [[at('q0One'), 1], [at('s0Two'), 2], [at('u0Three'), 3], [at('w0Four'), 4], [at('y0Five'), 5]], on5: word('y17On', 'turned')[0], hide: [[at('x0White'), at('x3Soap')], [at('x6Names'), at('x9Peel')], [at('y0Five'), at('y3Pressure')], [at('y16Cuff'), at('y17On')]]};
// ---------------------------------------------------------------- the music (Mauricio-New-Plantels/tools/music.py)
const TUNES = [['p0Yellow', 'tense', 0, .8], ['p1Plan', 'sneak'], ['p3Leak', 'hush'], ['p5Steps', 'sneak'], ['p8Five', 'hush'], ['p9Peek', 'spy'],
  ['q0One', 'oompah'], ['q5Memory', 'lullaby'], ['q6Door', 'sneak', 2], ['q8Bean', 'tango'], ['q12Grave', 'lullaby'], ['q13Laugh', 'spy'], ['q14Green', 'oompah'], ['q16Tin', 'hush'],
  ['r0Blow', 'oompah', 2], ['r2Green', 'tense', 0, .8], ['r3Purse', 'oompah', 2], ['r4Army', 'spy', 1], ['r6Field', 'hush'], ['r8Light', 'oompah'], ['r9Climb', 'sneak'], ['r12Reach', 'spy'],
  ['s0Two', 'cowboy'], ['s4Talk', 'spy', 1], ['s7Bed', 'lullaby'], ['s8Rows', 'sneak', 2], ['s10Phone', 'cowboy'], ['s12Slam', 'tense', 0, .8], ['s14Shake', 'spy'],
  ['t0Sock', 'oompah', 1], ['t3Water', 'sneak'], ['t5Gravity', 'tango'], ['t7Keep', 'tense', 0, .8], ['t8Pop', 'sneak'], ['t10Hold', 'tender'], ['t13Leg', 'tense', 2], ['t15Twin', 'hush'],
  ['u0Three', 'vampire'], ['u5Dinner', 'tango'], ['u8Boy', 'lullaby'], ['u10Cereal', 'sneak'], ['u13Good', 'oompah'], ['u14Evil', 'vampire', 1], ['u16Look', 'spy'],
  ['v0Toe', 'sneak', 1], ['v3Man', 'tender'], ['v6Scale', 'hush'], ['v7Gone', 'tender', 0, .8], ['v9Which', 'spy'], ['v11Ride', 'sneak', 2], ['v16Hands', 'lullaby', 2], ['v17Polish', 'oompah'],
  ['w0Four', 'tense'], ['w2Says', 'oompah', 1], ['w4Ten', 'cowboy', 1], ['w6Girl', 'lullaby'], ['w7Snow', 'oompah', 2], ['w9Paint', 'spy'], ['w10Liver', 'tense', 1], ['w12Give', 'sneak'],
  ['x0White', 'hush'], ['x2Chase', 'sneak'], ['x4Jelly', 'lullaby', 1], ['x7Hundred', 'tense'], ['x11Boxer', 'cowboy'], ['x13Fixed', 'spy'], ['x14Champ', 'sunrise'], ['x15Legends', 'tender'],
  ['y0Five', 'hush'], ['y2Skull', 'tense', 0, .8], ['y3Pressure', 'vampire'], ['y5Desk', 'tender'], ['y8Easel', 'hush'], ['y11Cable', 'spy'], ['y12Quiet', 'hush'], ['y14Machine', 'tender'], ['y16Cuff', 'tense', 0, .8], ['y17On', 'sunrise'], ['y19Reach', 'sneak'], ['y20End', 'oompah']];
{ const stops = [[at('r7Silence') - .05, at('r8Light')], [word('s2Show', 'stops')[0] - .1, at('s3Nobody')], [at('v5Cancer') - .05, at('v6Scale')], [word('w13Beep', 'beeps')[0] - .1, at('x0White')], [at('y1Fine'), at('y1Fine') + 1], [word('y16Cuff', 'beeps')[0] - .1, at('y17On') + .1]];
  if (from == null && until == null) fs.writeFileSync(path.join(__dirname, 'music.json'), JSON.stringify({total: END, sections: TUNES.map(([n, tune, key = 0, lv = 1]) => [+at(n).toFixed(3), tune, key, lv]), stops: stops.map(q => q.map(v => +v.toFixed(3)))}).replace(/\],\[/g, '],\n[') + '\n'); }
// ---------------------------------------------------------------- captions: short phrases, each word on its exact time; * = yellow
const HOT = new Set(`eyes yellow sunglasses solved warning light full five ignore run hospital dangerous never count fingernails one white spot grandma milk cow memory smashed door bad nail thumbnail scratched again prize dead laugh save green driving zero tin
blow nose look purse antibiotics germs army weapon tissue battlefield silence climb ten worse doctor glasses cookie yet two slow eyelid jumping stops believe talking money trouble die bed seven screen phone coffee sleep shut somebody shook cookies
sock ring tight bigger sleeping bags water thumb shin hard gravity shoes kill pressing go popped relax hole dough three heat flight heart appointment leg swollen hurts clot twin evil closer red flush grave floor dinner beets hospital strawberry cream cereal monster bowls pink blood
toenail couch scary soccer cancer toe songs marley scratch rides parked picture moved skip dark harmless polish orange liver carrots backwards still carrot drink snowman honest paint beeps worms runs wash inside jelly shadows names hundreds flashes curtain peeling tomorrow today champion spots drops fixed leonard twice
mirror nothing great looks high pressure half idea roosevelt eighty fine head painting finished sky trick yourself opens machine grandpa felt arm squeezes harder scores wearing`.split(/\s+/));
const caps = []; { let cur = []; const flush = () => { if (cur.length) caps.push(cur); cur = []; }, starts = new Set(shots.map(s => s.i)); W.forEach(([s, e, w], i) => { if (starts.has(i)) flush(); if (s > T1 || s < T0 - .01) return; const len = cur.reduce((a, b) => a + b[2].replace(/\*/g, '').length + 1, 0) + w.length; if (cur.length >= 7 || (cur.length && len > 34)) flush(); cur.push([s, e, HOT.has(nrm(w)) ? '*' + w + '*' : w]); if (/[.!?:,]$/.test(w) && !/^\.\.\./.test(w) && (cur.length >= 3 || /[.!?]$/.test(w))) flush(); }); flush(); }
// ---------------------------------------------------------------- write
const f3 = v => +(+v).toFixed(3), out = [], pick = shots.filter(s => s.t >= T0 - .001 && s.t < T1 - .001), sh = v => f3(v - T0);
const HUD = {from: sh(LBX.from), levels: LBX.levels.map(([t, n]) => [sh(t), n]), on5: sh(LBX.on5), hide: LBX.hide.map(q => q.map(sh))};
out.push(`// "The 5 Levels of Body Warning Signs (Level 5 Is Invisible)" (long video, 2D; see guion.md). Scenes: Mauricio-New-Plantels/lights2d-scenes-*.js. Generated by gen.js from words.json.
window.LBX = ${JSON.stringify(HUD)};
VIDEO({
  size: [1920, 1080],${VOICE && from == null ? "\n  voice:'voice.mp3', env:'voice_env.js'," : ''}
  title: "The 5 Levels of Body Warning Signs",
  total: ${f3(T1 - T0)}, fadeIn: false, fadeOut: false,
  noCutSfx: true,
  overlay: 'lightHud',
  captionStyle: {y:986, size:62, maxW:1640, hot:'#FFD43B'},
  captions: [`);
for (const c of caps) out.push('    {w:' + JSON.stringify(c.map(([s, e, w]) => [sh(s), sh(e), w])) + '},');
out.push('  ],\n  shots: ['); pick.forEach((s, j) => { const e = pick[j + 1] ? pick[j + 1].t : T1, b = shots[shots.indexOf(s) + 1] ? shots[shots.indexOf(s) + 1].i : W.length, w = W.slice(s.i, b).map(([p, q, x]) => [f3(p - s.t), f3(q - s.t), x]); out.push(`    {tpl:'night', art:'${s.n}', dur:${f3(e - s.t)}, w:${JSON.stringify(w)}},   // ${sh(s.t).toFixed(2)}`); }); out.push('  ],\n});\n');
const file = from != null ? 'piece.js' : until == null ? 'video.js' : 'part.js'; fs.writeFileSync(path.join(__dirname, file), out.join('\n')); console.log(file, pick.length, 'shots', caps.length, 'captions,', `${Math.floor((T1 - T0)/60)}:${((T1 - T0) % 60).toFixed(1).padStart(4, '0')}`, VOICE ? 'with the real voice' : 'PROVISIONAL times');
if (args.includes('--list')) pick.forEach((s, j) => console.log(sh(s.t).toFixed(2).padStart(7), ((pick[j + 1] ? pick[j + 1].t : T1) - s.t).toFixed(2).padStart(5), s.n));
