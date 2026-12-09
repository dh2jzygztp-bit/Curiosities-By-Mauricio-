// The Dancing Plague (Strasbourg, July 1518): made with the Mauricio New Plantels kit.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../dancing-plague/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../dancing-plague/video.js
//
// Every cut, punch hit and caption word sits on a word of voice.mp3 (forced alignment, seconds).
// Each shot is written with L(word time) = the time inside that shot, so the numbers you read are the voice's.
(function(){
const END = 45.7926;   // = voice.mp3
const CUT = [0, .72, 2.78, 5.07, 7.26, 9.59, 11.16, 12.84, 14.50, 16.32, 18.52, 19.99, 20.92, 22.09, 24.24, 26.23, 27.40, 29.55, 31.20, 32.91, 34.96, 36.51, 37.70, 38.75, 39.81, 42.32, 44.37, END];
const shots = [];
const shot = f => { const i = shots.length, t0 = CUT[i]; shots.push({dur:+(CUT[i + 1] - t0).toFixed(4), narrator:false, ...f(w => +(w - t0).toFixed(3))}); };
const stomps = (from, to, every, g = .55) => { const out = []; for (let t = from; t < to - .1; t += every) out.push([+t.toFixed(2), 'stomp', g]); return out; };

// THE LOOP: the first shot and the last one are the same packed square, the same crowd (same people, same dance clock)
// and the same camera move, already under way on frame 0. The last shot runs its clock at t - END (tShift), so its
// final frame is the moment just before frame 0 and the video flows straight back into the start.
const SQUARE = {type:'street', seed:9, onlookers:.8};
const CROWD_LOOP = {seed:31, sp:1.25, amp:1.15, rows:[{y:1235, s:.42, n:12, x:[-40, 1120]}, {y:1325, s:.5, n:11, x:[-50, 1130]}, {y:1450, s:.6, n:10, x:[-60, 1140]}, {y:1600, s:.72, n:8, x:[-80, 1160]}, {y:1780, s:.86, n:7, x:[-100, 1180]}, {y:1990, s:1.04, n:6, x:[-120, 1200]}], skip:[[790, 1760, 150]]};
const MAU_DANCE = {who:'mauricio', x:790, y:1760, s:.92, dance:'wild', expr:'laugh'};
const PUNCH = [[-.15, 540, 1250, 1.0, -.03], [.72, 540, 1130, 1.6, .04, 'out']];   // [t, fx, fy, zoom, rot]: punch-in that started 0.15 s "before" frame 0
const PUNCH_LINES = {y:900, inner:520, alpha:.7};

// 1 · HOOK — frame 0: the packed square of 400, the camera already punching in, motion lines, shake
shot(L => ({tpl:'scene', bg:SQUARE, crowd:CROWD_LOOP, cast:[MAU_DANCE], cam:PUNCH, shake:14, hits:[0], hitZoom:0, hitShake:18, speedLines:PUNCH_LINES,
  word:'400', wordAt:-.3, wordY:290, wordSize:290, wobble:.03, name:"COULDN'T STOP DANCING", nameAt:-.4, nameY:505, nameSize:86,
  capY:1640, sfx:[[0, 'crowd', .5], [.05, 'stomp', .45]]}));

// 2 · 0.72 "dancing" — zoom-cut to where it began: one woman, the camera still moving; slam closer on "eighteen"
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'street', seed:3, onlookers:.55, props:[['stall', 120, {goods:'bread'}], ['barrels', 990], ['banner', 700]]},
  crowd:{seed:2, dance:false, exprs:['shock', 'wow', 'scared', 'huh', 'shock'], rows:[{y:1330, s:.58, n:8, x:[-60, 1140]}, {y:1470, s:.7, n:6, x:[-80, 1160]}, {y:1960, s:1.08, n:4, x:[-160, 1240]}], skip:[[540, 1470, 330], [540, 1960, 470]]},
  cast:[{who:'troffea', x:540, y:1760, s:1.3, dance:'wild', sp:1.15, expr:'manic'}],
  cam:[[-.25, 540, 1320, 1.1, -.03], [L(1.8), 540, 1230, 1.42, .02, 'lin'], [L(1.95), 540, 1050, 1.9, .05, 'out'], [L(2.78), 540, 1040, 2.0, .04]],
  hits:[L(1.87)], name:'IT STARTED WITH ONE WOMAN', nameAt:.02, nameY:250, nameSize:66, capY:1640,
  sfx:stomps(.25, 2.06, .7, .45)}));

// 3 · 2.78 "and nobody could make her stop!" — two men try to grab her and get flung
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'street', seed:8, onlookers:.4, props:[['well', 900], ['crates', 160]]},
  cast:[{who:'troffea', x:540, y:1780, s:1.35, dance:'twirl', sp:1.2, expr:'manic'},
        {who:'townsman', x:120, y:1810, s:1.25, to:[250, 1810], moveDur:1.1, expr:'determined', armL:'fwd', armR:'fwd', lean:.12, fall:[L(4.06), .4], fallDir:1, stars:true, beats:[[0, 'determined'], [L(4.06), 'dizzy']]},
        {who:'baker', x:960, y:1820, s:1.25, to:[830, 1820], moveDur:1.1, flip:true, expr:'angry', armL:'fwd', armR:'fwd', lean:-.12, fall:[L(4.1), .4], fallDir:1, stars:true, beats:[[0, 'angry'], [L(4.1), 'dizzy']]}],
  cam:[[0, 540, 1360, 1.25], [L(3.16), 540, 1330, 1.36, -.03, 'out'], [L(4.06), 540, 1420, 1.2, .03, 'out'], [L(5.07), 540, 1400, 1.26, 0]],
  hits:[L(3.16), L(4.06)], capY:1700, sfx:stomps(.1, 2.29, .6)}));

// 4 · 5.07 "No music. No party." — the note and the party hat get crossed out
shot(L => ({tpl:'scene', bg:{type:'street', seed:4, onlookers:.45, props:[['barrels', 120]]},
  cast:[{who:'troffea', x:320, y:1900, s:1.5, dance:'jig', expr:'manic'}],
  props:[{icon:'note', circle:true, x:800, y:1060, s:.9, at:0, nope:true, nopeAt:L(5.29), sfx:'pop'},
         {icon:'party', circle:true, x:800, y:1440, s:.9, at:L(6.2), nope:true, nopeAt:L(6.41)}],
  cam:[[0, 540, 1300, 1.1], [L(6.2), 560, 1380, 1.16], [L(7.26), 560, 1390, 1.2]],
  hits:[L(5.29), L(6.41)], capY:1720, sfx:stomps(.2, 2.19, .7, .45)}));

// 5 · 7.26 "Just one woman, in the street." — fast pull back: she is alone, everyone stares
shot(L => ({tpl:'scene', bg:{type:'street', seed:6, onlookers:.7, props:[['stall', 880, {goods:'veg'}], ['well', 170]]},
  crowd:{seed:4, dance:false, exprs:['wow', 'shock', 'huh', 'scared'], rows:[{y:1400, s:.6, n:8, x:[-60, 1140]}, {y:1700, s:.8, n:5, x:[-120, 1200]}], skip:[[540, 1500, 330], [540, 1700, 380]]},
  cast:[{who:'troffea', x:540, y:1560, s:.85, dance:'wild', expr:'manic'}],
  counter:{from:1, to:1, in:L(7.49), at:L(7.49), dur:.01, label:'DANCERS', y:330, size:200, sfx:false},
  cam:[[0, 540, 1150, 2.1], [L(7.79), 540, 1250, 1.0, 0, 'out'], [L(9.59), 540, 1260, 1.06]],
  hits:[L(7.79)], capY:1740, sfx:[[.2, 'whoosh', .5], ...stomps(.3, 2.33, .8, .35)]}));

// 6 · 9.59 "I was right there." — Mauricio in the same street, pointing at her
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'street', seed:3, onlookers:.5, props:[['stall', 120, {goods:'bread'}], ['barrels', 990]]},
  crowd:{seed:6, dance:false, look:[1, .2], exprs:['shock', 'wow', 'huh'], rows:[{y:1420, s:.6, n:5, x:[520, 1160]}], skip:[[780, 1480, 200]]},
  cast:[{who:'troffea', x:790, y:1520, s:.88, dance:'wild', expr:'manic'},
        {who:'mauricio', x:330, y:1880, s:1.3, talk:true, beats:[[0, 'happy', 'wave', 'down'], [L(10.33), 'wow', 'down', 'point']]}],
  cam:[[0, 420, 1250, 1.35], [L(10.33), 520, 1250, 1.2, 0, 'out'], [L(11.16), 540, 1240, 1.15]],
  hits:[L(10.33)], capY:1720}));

// 7 · 11.16 "One dancer became thirty..." — people pop in around her, counter 1 → 30
shot(L => ({tpl:'scene', bg:{type:'street', seed:5, onlookers:.5, props:[['crates', 960]]},
  crowd:{seed:7, at:[.08, L(12.0)], rows:[{y:1290, s:.48, n:9, x:[-40, 1120]}, {y:1400, s:.56, n:8, x:[-60, 1140]}, {y:1560, s:.68, n:6, x:[-80, 1160]}, {y:1820, s:.86, n:5, x:[-100, 1180]}], skip:[[540, 1640, 230]]},
  cast:[{who:'troffea', x:540, y:1640, s:1.0, dance:'wild', expr:'manic'}],
  counter:{from:1, to:30, in:0, at:L(11.71), dur:L(12.07) - L(11.71), label:'DANCERS', y:330, size:210},
  cam:[[0, 540, 1420, 1.45], [L(12.07), 540, 1300, 1.05, 0, 'out'], [L(12.84), 540, 1290, 1.08]],
  hits:[L(12.07)], capY:1760, sfx:[[.15, 'pop', .4], [.35, 'pop', .4], [.55, 'pop', .4], [.75, 'pop', .4], [.9, 'crowd', .7], ...stomps(.3, 1.68, .55, .45)]}));

// 8 · 12.84 "then four hundred!" — the whole street is dancing, counter 30 → 400
shot(L => ({tpl:'scene', bg:{type:'street', seed:9, onlookers:.8},
  crowd:{seed:9, rows:[{y:1235, s:.42, n:12, x:[-40, 1120]}, {y:1325, s:.5, n:11, x:[-50, 1130]}, {y:1450, s:.6, n:10, x:[-60, 1140]}, {y:1600, s:.72, n:8, x:[-80, 1160]}, {y:1780, s:.86, n:7, x:[-100, 1180]}, {y:1990, s:1.04, n:6, x:[-120, 1200]}]},
  counter:{from:30, to:400, in:0, at:L(13.12), dur:L(13.48) - L(13.12), label:'DANCERS', y:330, size:220},
  cam:[[0, 540, 1300, 1.32], [L(13.48), 540, 1200, 1.02, .03, 'out'], [L(14.5), 540, 1190, 1.04, -.02]],
  hits:[L(13.12), L(13.48)], capY:620, sfx:[[0, 'crowd', 1], ...stomps(0, 1.66, .45, .6)]}));

// 9 · 14.50 "The city was starving." — grey light, empty stalls, empty bowls
shot(L => ({tpl:'scene', bg:{type:'street', seed:2, light:'grey', onlookers:.35, empty:true, garland:false, props:[['stall', 200, {goods:'empty'}], ['stall', 880, {goods:'empty'}]]},
  crowd:{seed:11, dance:false, expr:'sad', look:[0, .6], rows:[{y:1400, s:.58, n:6, x:[-60, 1140]}], skip:[[540, 1420, 200]]},
  cast:[{who:'baker', x:330, y:1800, s:1.2, expr:'sad', hold:'bowl'}, {who:'townswoman', x:760, y:1820, s:1.2, expr:'sad', hold:'bowl', flip:true}],
  cam:[[0, 540, 1300, 1.1], [L(15.19), 540, 1350, 1.25, 0, 'out'], [L(16.32), 540, 1360, 1.28]],
  hits:[L(15.19)], capY:1720, sfx:[[L(15.19) + .1, 'rumble', .5]]}));

// 10 · 16.32 "So the leaders had one plan..." — the council; the mayor gets an idea on "plan"
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'hall'},
  cast:[{who:'councilor', x:270, y:1700, s:1.3, expr:'think', armR:'chin'},
        {who:'mayor', x:540, y:1690, s:1.4, expr:'think', beats:[[0, 'think', 'down', 'down'], [L(17.78), 'scheme', 'down', 'up']], badge:{icon:'bulb', at:L(17.78)}},
        {who:'councilor2', x:810, y:1700, s:1.3, expr:'smug'}],
  name:'THE CITY COUNCIL', nameAt:L(16.8), nameY:300, nameSize:92,
  cam:[[0, 540, 1150, 1.0], [L(17.78), 540, 1100, 1.2, 0, 'out'], [L(18.52), 540, 1090, 1.24]],
  hits:[L(17.78)], capY:1620}));

// 11 · 18.52 "the worst idea ever." — close on the mayor, scheming in the dark
shot(L => ({tpl:'scene', bg:{type:'hall'}, tint:'rgba(30,10,60,.35)', vignette:.9, vignetteCol:'20,0,40',
  cast:[{who:'mayor', x:540, y:1690, s:1.4, expr:'scheme', armL:'fist', armR:'fist'}],
  cam:[[0, 540, 860, 2.15], [L(19.99), 540, 840, 2.4]], hits:[L(18.71)], capY:1620,
  sfx:[[0, 'rumble', .7]]}));

// 12 · 19.99 "...ever." — Mauricio, at the back of the hall, can't believe it
shot(L => ({tpl:'scene', bg:{type:'hall', front:false}, cast:[{who:'mauricio', x:540, y:2000, s:1.7, talk:true, expr:'shock', armL:'up', armR:'up'}],
  cam:[[0, 540, 1080, 1.45], [L(20.92), 540, 1060, 1.6]], hits:[0], shake:6, capY:1620}));

// 13 · 20.92 "More dancing!" — THE REVEAL: the cure for dancing… is more dancing
shot(L => ({tpl:'scene', flashAt:0, bg:{type:'hall'},
  cast:[{who:'councilor', x:230, y:1720, s:1.25, dance:'jig', expr:'joy'},
        {who:'mayor', x:540, y:1700, s:1.35, expr:'joy', armL:'up', armR:'up'},
        {who:'councilor2', x:850, y:1720, s:1.25, dance:'jig', expr:'joy', ph:2}],
  props:[{icon:'scroll', opt:{text:'MORE\nDANCING!'}, x:540, y:560, s:1.2, at:0, sfx:false, wobble:.04, sparkle:true}],
  cam:[[0, 540, 1000, 1.25], [L(21.14), 540, 980, 1.36, 0, 'out'], [L(22.09), 540, 1000, 1.28]], sway:.02,
  hits:[0, L(21.14)], capY:1660}));

// 14 · 22.09 "They hired musicians, built a stage" — the band pops in, the stage slams up under them
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'street', seed:7, onlookers:.5, stage:{x:540, y:1480, w:860, at:L(23.65)}, fg:[['barrel', 90], ['crates', 1000]]},
  crowd:{seed:13, dance:false, exprs:['wow', 'joy', 'huh'], rows:[{y:1760, s:.85, n:2, x:[-80, 200]}, {y:1760, s:.85, n:2, x:[880, 1160]}]},
  cast:[{who:'drummer', x:290, y:1720, s:1.0, at:L(22.53), to:[290, 1480], moveAt:L(23.65), moveDur:.3, ease:'back', play:true, expr:'joy'},
        {who:'fifer', x:540, y:1720, s:1.0, at:L(22.53) + .12, to:[540, 1480], moveAt:L(23.65), moveDur:.3, ease:'back', play:true, expr:'play'},
        {who:'trumpeter', x:790, y:1720, s:1.0, at:L(22.53) + .24, to:[790, 1480], moveAt:L(23.65), moveDur:.3, ease:'back', play:true, expr:'play'}],
  cam:[[0, 540, 1330, 1.2], [L(23.65), 540, 1260, 1.06, 0, 'out'], [L(24.24), 540, 1250, 1.09]],
  hits:[L(22.53), L(23.65)], capY:1700, sfx:[[L(23.65), 'thud', 1]]}));

// 15 · 24.24 "and kept everyone moving!" — the party: the band plays, the town dances (Mauricio too)
shot(L => ({tpl:'scene', bg:{type:'street', seed:7, onlookers:.7, stage:{x:540, y:1480, w:860}},
  crowd:{seed:14, rows:[{y:1600, s:.66, n:8, x:[-60, 1140]}, {y:1760, s:.8, n:6, x:[-80, 1160]}], skip:[[330, 1800, 190], [720, 1800, 200]]},
  cast:[{who:'drummer', x:290, y:1480, s:1.0, play:true, expr:'joy'}, {who:'fifer', x:540, y:1480, s:1.0, play:true, expr:'play'}, {who:'trumpeter', x:790, y:1480, s:1.0, play:true, expr:'play'},
        {who:'troffea', x:330, y:1860, s:1.15, dance:'twirl', expr:'manic'},
        {who:'mauricio', x:720, y:1890, s:1.15, dance:'wild', expr:'laugh', talk:true}],
  cam:[[0, 380, 1360, 1.35], [L(25.33), 700, 1380, 1.3, .03, 'out'], [L(26.23), 620, 1300, 1.15, -.02]], sway:.015,
  hits:[L(25.33)], capY:1700, sfx:[[0, 'crowd', .9], ...stomps(.1, 1.99, .45, .6)]}));

// 16 · 26.23 "It got worse." — dusk, everyone exhausted but still dancing
shot(L => ({tpl:'scene', bg:{type:'street', seed:7, light:'dusk', onlookers:.4, stage:{x:540, y:1480, w:860}},
  crowd:{seed:15, dance:'tired', sweat:true, expr:'tired', rows:[{y:1560, s:.64, n:8, x:[-60, 1140]}, {y:1740, s:.8, n:6, x:[-80, 1160]}, {y:1960, s:1.0, n:5, x:[-100, 1180]}]},
  cast:[{who:'drummer', x:290, y:1480, s:1.0, play:true, expr:'tired'}, {who:'fifer', x:540, y:1480, s:1.0, play:true, expr:'tired'}, {who:'trumpeter', x:790, y:1480, s:1.0, play:true, expr:'tired'}],
  stamp:'WORSE!', stampAt:L(26.58), stampY:400, stampSize:180,
  cam:[[0, 540, 1320, 1.12], [L(27.4), 540, 1330, 1.24]], hits:[L(26.58)], capY:1700}));

// 17 · 27.40 "People collapsed from exhaustion." — one, two, three… they drop
shot(L => ({tpl:'scene', bg:{type:'street', seed:11, light:'dusk', onlookers:.4, props:[['barrels', 1000]]},
  crowd:{seed:16, dance:'tired', sweat:true, expr:'tired', rows:[{y:1400, s:.58, n:8, x:[-60, 1140]}]},
  cast:[{who:'baker', x:620, y:1480, s:.7, dance:'tired', danceEnd:L(28.9), fall:[L(28.9), .45], fallDir:1, stars:true, beats:[[0, 'tired'], [L(28.9), 'dizzy']]},
        {who:'townswoman', x:220, y:1660, s:.9, dance:'tired', danceEnd:L(28.33), fall:[L(28.33), .45], fallDir:-1, stars:true, beats:[[0, 'tired'], [L(28.33), 'dizzy']]},
        {who:'townsman', x:900, y:1860, s:1.0, dance:'tired', danceEnd:L(27.7), fall:[L(27.7), .45], fallDir:1, stars:true, beats:[[0, 'tired'], [L(27.7), 'dizzy']]}],
  cam:[[0, 540, 1400, 1.1], [L(27.7), 540, 1480, 1.2, 0, 'out'], [L(29.55), 540, 1500, 1.25]],
  hits:[L(27.7)], capY:1760}));

// 18 · 29.55 "Some never got up." — night: torches, an empty pair of shoes, a candle
shot(L => ({tpl:'scene', bg:{type:'street', seed:5, light:'night', onlookers:.25, garland:false},
  cast:[{who:'townsman', x:250, y:1800, s:1.15, hold:'torch', expr:'sad'},
        {who:'townswoman', x:490, y:1790, s:1.1, expr:'sad', look:[.6, .6]},
        {who:'mauricio', x:850, y:1880, s:1.2, expr:'sad', flip:true}],
  props:[{icon:'shoe', opt:{color:'#6B4226'}, x:590, y:1830, s:.36, rot:.15}, {icon:'shoe', opt:{color:'#6B4226'}, x:660, y:1855, s:.34, rot:-.25, flip:true},
         {icon:'candle', x:720, y:1790, s:.42}],
  cam:[[0, 560, 1450, 1.3], [L(31.2), 570, 1520, 1.5]], capY:1700, sfx:[[0, 'rumble', .45]]}));

// 19 · 31.20 "So they banned the music..." — BANNED: the band freezes
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'street', seed:7, onlookers:.5, stage:{x:540, y:1480, w:860}},
  cast:[{who:'drummer', x:290, y:1480, s:1.0, play:true, playEnd:L(31.75), beats:[[0, 'play'], [L(31.75), 'scared']]},
        {who:'fifer', x:540, y:1480, s:1.0, play:true, playEnd:L(31.75), beats:[[0, 'play'], [L(31.75), 'scared']]},
        {who:'trumpeter', x:790, y:1480, s:1.0, play:true, playEnd:L(31.75), beats:[[0, 'play'], [L(31.75), 'scared']]},
        {who:'mayor', x:860, y:1920, s:1.25, flip:true, expr:'angry', armR:'point', shout:true}],
  stamp:'BANNED!', stampAt:L(31.75), stampY:760, stampSize:190,
  cam:[[0, 540, 1220, 1.06], [L(31.75), 520, 1180, 1.22, 0, 'out'], [L(32.91), 520, 1170, 1.25]],
  hits:[L(31.75)], capY:1700}));

// 20 · 32.91 "and sent everyone to a shrine..." — the procession up the hill to the chapel
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'road', glow:true},
  walkers:{n:11, seed:3, u0:.0, gap:.07, speed:.05, dancers:.5},
  props:[{sparkle:true, x:700, y:600, depth:.3, at:L(34.09)}],
  cam:[[0, 380, 1640, 1.22], [L(34.09), 680, 1010, 1.2, 0, 'io'], [L(34.96), 720, 980, 1.28]],
  hits:[L(34.09)], capY:1700, sfx:[[0, 'crowd', .5]]}));

// 21 · 34.96 "in red shoes!" — down to their feet: red shoes
shot(L => ({tpl:'scene', bg:{type:'road', glow:true, front:false},
  crowd:{seed:20, redShoes:true, styles:['stomp', 'jig', 'wild'], rows:[{y:1820, s:1.05, n:4, x:[-40, 1120]}]},
  props:[{sparkle:[[-260, 40], [-60, 10], [160, 40], [330, 20]], x:540, y:1800, at:L(35.14)}],
  cam:[[0, 540, 1700, 3.0], [L(35.14), 540, 1720, 3.3, 0, 'out'], [L(35.51), 540, 1700, 3.0, 0, 'out'], [L(36.51), 540, 1630, 2.5]],
  hits:[L(35.14), L(35.51)], capY:1600, sfx:stomps(0, 1.55, .5, .4)}));

// 22 · 36.51 "Moldy bread?"
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'street', seed:2, onlookers:.4, props:[['stall', 200, {goods:'bread'}]]},
  cast:[{who:'mauricio', x:740, y:1880, s:1.35, flip:true, talk:true, expr:'disgust', armR:'point'}],
  props:[{icon:'bread', opt:{mold:true}, circle:true, x:320, y:1080, s:1.05, at:0}],
  cam:[[0, 540, 1250, 1.15], [L(37.7), 520, 1230, 1.26]], hits:[L(36.86)], capY:1720}));

// 23 · 37.70 "Stress?"
shot(L => ({tpl:'scene', bg:{type:'street', seed:12, light:'grey', onlookers:.3, garland:false},
  cast:[{who:'mauricio', x:540, y:1880, s:1.4, talk:true, expr:'nervous', sweat:true, armL:'chin', armR:'down'}],
  props:[{icon:'storm', x:560, y:800, s:.95, at:0, bob:10}],
  cam:[[0, 540, 1220, 1.25], [L(38.75), 540, 1200, 1.4]], hits:[0], shake:5, capY:1720}));

// 24 · 38.75 "Nobody knows!" — even the experts shrug
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'street', seed:4, onlookers:.4},
  cast:[{who:'doctor', x:220, y:1790, s:1.1, expr:'huh', badge:{icon:'question', at:L(39.1)}},
        {who:'mauricio', x:540, y:1890, s:1.35, talk:true, expr:'confused', armL:'shrug', armR:'shrug'},
        {who:'mayor', x:870, y:1800, s:1.1, flip:true, expr:'huh', badge:{icon:'question', at:L(39.1) + .12}}],
  cam:[[0, 540, 1260, 1.28], [L(39.1), 540, 1240, 1.1, 0, 'out'], [L(39.81), 540, 1235, 1.12]],
  hits:[0, L(39.1)], capY:1720}));

// 25 · 39.81 "Most experts say mass hysteria." — the doctor and a crowd with spinning eyes
shot(L => ({tpl:'scene', bg:{type:'street', seed:3, onlookers:.5},
  crowd:{seed:24, styles:['flail', 'wild', 'twirl'], expr:'dizzy', rows:[{y:1420, s:.6, n:6, x:[420, 1160]}, {y:1640, s:.76, n:4, x:[480, 1180]}]},
  cast:[{who:'doctor', x:300, y:1830, s:1.2, hold:'book', talk:true, expr:'think', beats:[[0, 'think'], [L(41.3), 'wow']]}],
  name:'MASS HYSTERIA', nameAt:L(41.3) - .05, nameY:330,
  cam:[[0, 360, 1320, 1.32], [L(40.94), 420, 1320, 1.26], [L(41.3), 620, 1300, 1.12, 0, 'out'], [L(42.32), 640, 1290, 1.16]],
  hits:[L(41.3)], capY:1720, sfx:stomps(.2, 2.5, .7, .4)}));

// 26 · 42.32 "Five hundred years later..." — the same street, 1518 → 2018
shot(L => ({tpl:'scene', in:'zoomcut', bg:{type:'street', seed:3, onlookers:.15, props:[['banner', 700]]},
  cast:[{who:'mauricio', x:540, y:1880, s:1.3, talk:true, expr:'wow', armL:'down', armR:'pointHi'}],
  counter:{from:1518, to:2018, plain:true, in:0, at:0, dur:L(43.66), kicks:[L(42.77)], label:'STRASBOURG', y:420, size:240},
  cam:[[0, 540, 1250, 1.02], [L(44.37), 540, 1200, 1.16]], pan:[40, 0],
  hits:[L(42.77), L(43.66)], capY:1720}));

// 27 · 44.37 "would you have joined the dance?" — Mauricio in the crowd asks, small YES / NO, then the camera
//      pulls out to the packed square and starts the same punch-in as frame 0: the loop closes
const D_END = +(END - 44.37).toFixed(4);
shot(L => ({tpl:'scene', in:'zoomcut', tShift:-END, bg:SQUARE, crowd:CROWD_LOOP,
  cast:[{...MAU_DANCE, talk:true, danceAt:L(45.1), beats:[[0, 'happy', 'down', 'pointHi'], [L(45.1), 'laugh']]}],
  cam:[[0, 790, 1330, 2.3], [L(45.04), 760, 1320, 2.0, 0, 'io'], [D_END + PUNCH[0][0], ...PUNCH[0].slice(1), 'io'], [D_END + PUNCH[1][0], ...PUNCH[1].slice(1)]],
  shake:14, hits:[L(44.5)], speedLines:{...PUNCH_LINES, at:D_END - .3},
  choice:{at:.1, gap:.1, y:300, s:.55, dx:330, cta:'COMMENT BELOW!', ctaY:415, ctaSize:44, ctaAt:.35}, capY:1640,
  sfx:[[0, 'crowd', .5], ...stomps(.75, D_END, .5, .45)]}));

// captions: [start, end, text, word start times]; one red keyword per line; numbers as digits (display|spoken)
const captions = [
  [0.00, 2.59, 'She started *dancing* in 1518...|fifteeneighteen', [0.00, 0.29, 0.72, 1.20, 1.33]],
  [2.78, 3.75, 'and *nobody* could', [2.78, 3.16, 3.60]],
  [3.75, 4.61, 'make her *stop!*', [3.75, 3.94, 4.06]],
  [5.07, 5.94, 'No *music.*', [5.07, 5.29]],
  [6.20, 6.93, 'No *party.*', [6.20, 6.41]],
  [7.26, 9.14, 'Just one *woman,* in the street.', [7.26, 7.49, 7.79, 8.42, 8.56, 8.63]],
  [9.59, 10.81, 'I was *right* there.', [9.59, 9.59, 9.95, 10.33]],   // "I" and "was" pop together (a lone "I" looks lost)
  [11.16, 12.70, 'One dancer became *30*...|thirty', [11.16, 11.33, 11.71, 12.07]],
  [12.84, 14.08, 'then *400!*|fourhundred', [12.84, 13.12]],
  [14.50, 15.97, 'The city was *starving.*', [14.50, 14.57, 15.00, 15.19]],
  [16.32, 17.23, 'So the *leaders*', [16.32, 16.69, 16.80]],
  [17.23, 18.24, 'had one *plan*...', [17.23, 17.43, 17.78]],
  [18.52, 20.49, 'the *worst* idea ever.', [18.52, 18.71, 19.33, 19.99]],
  [20.92, 21.82, '*More* dancing!', [20.92, 21.14]],
  [22.09, 23.05, 'They hired *musicians,*', [22.09, 22.21, 22.53]],
  [23.25, 24.10, 'built a *stage,*', [23.25, 23.60, 23.65]],
  [24.24, 25.81, 'and kept everyone *moving!*', [24.24, 24.47, 24.81, 25.33]],
  [26.23, 27.25, 'It got *worse.*', [26.23, 26.34, 26.58]],
  [27.40, 28.33, 'People *collapsed*', [27.40, 27.70]],
  [28.33, 29.29, 'from *exhaustion.*', [28.33, 28.52]],
  [29.55, 30.84, 'Some *never* got up.', [29.55, 29.89, 30.26, 30.49]],
  [31.20, 32.74, 'So they *banned* the music...', [31.20, 31.54, 31.75, 32.12, 32.18]],
  [32.91, 33.88, 'and sent *everyone*', [32.91, 33.07, 33.43]],
  [33.88, 34.75, 'to a *shrine*...', [33.88, 34.06, 34.09]],
  [34.96, 36.21, 'in *red* shoes!', [34.96, 35.14, 35.51]],
  [36.51, 37.41, '*Moldy* bread?', [36.51, 36.86]],
  [37.70, 38.40, '*Stress?*', [37.70]],
  [38.75, 39.63, '*Nobody* knows!', [38.75, 39.10]],
  [39.81, 40.94, 'Most *experts* say', [39.81, 40.10, 40.52]],
  [40.94, 42.03, 'mass *hysteria.*', [40.94, 41.30]],
  [42.32, 44.13, '*500*|fivehundred years later...', [42.32, 43.32, 43.66]],
  [44.37, 45.04, 'would *you* have joined', [44.37, 44.50, 44.65, 44.78]],
  [45.04, 45.62, 'the *dance?*', [45.04, 45.10]],
];

VIDEO({
  title: 'The Dancing Plague (1518)',
  voice: 'voice.mp3',
  env: 'voice_env.js',
  total: END,
  crisp: true,          // no blur anywhere, transitions are pure motion
  fadeIn: 0,            // the hook starts on frame 1
  fadeOut: 0,           // no fade: the last frame flows back into frame 0 (loop)
  cutSfx: false,        // plain cuts are silent; zoom cuts whoosh, hits thump
  sfxVol: .4,
  sfxDuck: .6,
  captions,
  captionStyle: {size:80, numScale:1.45},   // years and counts in the captions are drawn bigger
  crf: 22.5, tune: 'animation',   // same look as crf 20, about 25% smaller (under 50 MB)
  shots,
});
})();
