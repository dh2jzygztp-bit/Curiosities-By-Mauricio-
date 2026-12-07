// ONION TEARS — "Why does an onion make you cry?"  (Diorama Plantels, ~72.8 s)
// Voice: voice.mp3 (ElevenLabs, take A). Every shot is cut on the voice's own word timings.
// Music: "Investigations" by Kevin MacLeod (incompetech.com), CC BY 4.0 — mixed in by tools/build.js --music.
// Preview: ../Mauricio-New-Plantels/player.html?v=../onion-tears/video.js
// Render (from ../Mauricio-New-Plantels):
//   node tools/build.js ../onion-tears/video.js --music ../onion-tears/music.mp3 --music-vol 0.22
(function(){
const shots = [];
let last = 0;
// shot(end, L => ({...})) — L(t) turns an absolute voice time into this shot's local time
function shot(t1, f){
  const t0 = last, L = x => +(x - t0).toFixed(3), o = f(L);
  o.dur = +(t1 - t0).toFixed(3); last = t1; shots.push(o);
}

// ---------------------------------------------------------------- the kitchen world
const KITCHEN = {type:'kitchen'};
const board = {art:'board', x:640, y:1236, s:.9};
const onion = o => ({art:'onion', x:640, y:1160, s:.7, ...o});
const mau = o => ({art:'mauricio', x:260, y:1300, s:1.05, outfit:'chef', ...o});
const fridge = o => ({art:'fridge', x:880, y:1330, s:.85, ...o});
const fridgeOnion = o => ({art:'onion', x:0, y:-262, s:.27, shadow:false, ...o});
// ---------------------------------------------------------------- inside one onion cell
const FLOOR = 1450;
const CELL = {type:'cellroom', floor:FLOOR};
const pile = o => [[260, 1406], [345, 1406], [430, 1406], [302, 1330], [388, 1330], [345, 1254]].map(([x, y], k) => ({art:'sulfur', x, y, s:1, seed:k, ...o}));
const glassWall = o => ({art:'glass', x:640, y:FLOOR, ...o});
const scissors = o => ({art:'gremlin', kind:'scissors', x:860, y:FLOOR, s:1, snap:.7, ...o});
const twin = o => ({art:'gremlin', kind:'twin', x:220, y:FLOOR, s:1, ...o});
const cam = (keys, punch, o) => ({keys, punch:punch || [], sway:2, ...o});

// =====================================================================
//  HOOK — 0 … 6 s
// =====================================================================
// 1 · extreme close-up: the onion sleeps… one red eye snaps open
shot(1.10, L => ({tpl:'world', head:'*SHHH...*', headAt:-.3, set:KITCHEN,
  cam:cam([[0, 640, 925, 2.6], [1.10, 640, 925, 2.72]]),
  cast:[board, onion({beats:[[0, 'sleep'], [.3, 'peek']]})],
  sfx:[[.3, 'thud', .5]]}));
// 2 · Mauricio shushes us, the onion grins at him
shot(2.40, L => ({tpl:'world', heads:[[0, "DON'T *CUT IT*"], [L(1.73), "DON'T CUT IT *YET*"]], set:KITCHEN,
  cam:cam([[0, 470, 960, 1.4], [1.3, 480, 960, 1.55]], [L(1.40)]),
  cast:[board, onion({beats:[[0, 'peek'], [L(1.40), 'grin']], look:[-.7, 0]}), mau({act:'shh', look:[.4, 0]})]}));
// 3 · a huge knife comes down… the eyes open
shot(4.55, L => ({tpl:'world', heads:[[0, 'THE *KNIFE*...'], [L(3.45), 'GOES *IN*']], set:KITCHEN,
  cam:cam([[0, 640, 900, 1.25], [L(3.78), 640, 920, 1.75], [2.15, 640, 940, 1.9]], [L(3.78)]),
  cast:[board, onion({beats:[[0, 'sleep'], [L(3.78), 'awake']], look:[0, -1]}),
        {art:'knife', x:450, y:330, s:1.1, rot:-.1, to:[450, 792], moveAt:L(2.67), moveDur:1.11}],
  sfx:[[L(2.67), 'whoosh', .45], [L(3.78), 'thud', .6], [L(4.01), 'riser', .5]]}));
// 4 · "it's going to ATTACK"
shot(5.95, L => ({tpl:'world', head:'IT WILL *ATTACK*', set:KITCHEN, spot:[540, 1000, 560], spotDark:.5,
  cam:cam([[0, 640, 990, 1.9], [L(5.21), 640, 960, 2.4, 'snap'], [1.4, 640, 960, 2.55]], [L(5.21)]),
  cast:[board, onion({beats:[[0, 'grin'], [L(5.21), 'evil']]})],
  sfx:[[L(5.21), 'hit', .7], [L(5.21), 'boom', .35]]}));

// =====================================================================
//  QUESTION — why do you cry?
// =====================================================================
// 5 · Mauricio sobs… the onion pretends to sleep and peeks
shot(8.20, L => ({tpl:'world', heads:[[0, 'WHY DO YOU *CRY*?'], [L(7.55), 'OVER AN *ONION*?']], set:KITCHEN,
  cam:cam([[0, 320, 880, 1.6], [L(6.78), 320, 870, 1.95, 'snap'], [L(7.55), 470, 960, 1.35, 'snap'], [2.25, 480, 960, 1.42]], [L(6.78), L(7.55)]),
  cast:[board, onion({beats:[[0, 'sleep'], [L(7.55), 'peek']], look:[-.8, 0]}), mau({act:'cry'})],
  sfx:[[L(6.78), 'whoosh', .3]]}));
// 6 · the onion whistles, all innocent
shot(10.05, L => ({tpl:'world', head:'NEVER DID *ANYTHING*?', set:KITCHEN,
  cam:cam([[0, 640, 960, 1.7], [1.85, 640, 950, 2.0]]),
  cast:[board, onion({beats:[[0, 'innocent']]})]}));
// 7 · spoiler… it did (wink)
shot(12.10, L => ({tpl:'world', heads:[[0, '*SPOILER*...'], [L(11.29), 'IT *DID*.']], set:KITCHEN,
  cam:cam([[0, 640, 960, 1.5], [L(11.29), 640, 965, 2.7, 'snap'], [2.05, 640, 965, 2.85]], [L(11.43)]),
  cast:[board, onion({beats:[[0, 'innocent'], [L(11.29), 'wink'], [L(11.62), 'grin']]})],
  sfx:[[L(11.29), 'hit', .55]]}));
// 8 · open loop: the fridge (paid off at the end)
shot(15.85, L => ({tpl:'world', heads:[[0, 'AT THE *END*...'], [L(14.20), 'PUT IT IN | THE *FRIDGE*']], set:KITCHEN,
  cam:cam([[0, 620, 960, 1.0], [L(12.63), 650, 960, 1.06], [L(14.85), 880, 1060, 1.9], [3.75, 890, 1060, 2.0]], [L(15.01)]),
  cast:[fridge({openAt:L(12.63), closeAt:L(15.30), items:[fridgeOnion({beats:[[0, 'awake'], [L(14.5), 'grin']], look:[-.6, .2]})]}),
        mau({x:420, y:1330, acts:[[0, 'talk'], [L(13.6), 'point']]})],
  sfx:[[L(12.63), 'creak', .5], [L(15.30), 'thud', .35]]}));

// =====================================================================
//  WRONG ANSWER FIRST — is it the smell? No.
// =====================================================================
// 9 · Mauricio sniffs… NO
shot(17.90, L => ({tpl:'world', head:'THE *SMELL*?', set:KITCHEN, stamp:'NO', stampAt:L(17.32), stampX:700, stampY:760,
  cam:cam([[0, 380, 900, 1.5], [L(17.32), 370, 900, 1.78, 'snap'], [2.05, 370, 900, 1.84]], [L(17.32)]),
  cast:[board, onion({beats:[[0, 'grin']], look:[-.6, 0]}), mau({acts:[[0, 'sniff'], [L(17.32), 'idle']]})],
  sfx:[[L(16.29), 'sniff', .5]]}));
// 10 · it's a CHEMICAL WEAPON (the gas ghost shows up behind it for a moment)
shot(19.45, L => ({tpl:'world', head:'CHEMICAL *WEAPON*', set:KITCHEN, spot:[540, 960, 560], spotDark:.55,
  cam:cam([[0, 640, 1000, 1.35], [L(18.70), 640, 900, 1.8, 'snap'], [1.55, 640, 890, 1.9]], [L(18.70)]),
  cast:[{art:'ghost', x:640, y:620, s:.75, at:L(18.70), fade:.5, opacity:.7, z:-1}, board, onion({beats:[[0, 'grin'], [L(18.70), 'evil']]})],
  sfx:[[L(18.21), 'rumble', .45], [L(18.70), 'boom', .45]]}));

// =====================================================================
//  INSIDE THE ONION — two things kept apart
// =====================================================================
// 11 · Mauricio shrinks, the camera dives into the onion and comes out inside one cell
const DIVE = 1.1, bL = L => t => +(L(t) - (DIVE - .18)).toFixed(3);
shot(22.60, L => ({tpl:'dive', at:DIVE, x:640, y:1000, depth:9, heads:[[0, 'EVERY *CELL*'], [L(20.69), 'TWO THINGS *APART*']],
  a:{set:KITCHEN, cam:{from:[560, 980, 1.3]}, cast:[board, onion({beats:[[0, 'grin']], look:[-.5, 0]}), mau({x:400, outfit:'lab', act:'shrink', shrinkTo:.3, shrinkDur:.8})]},
  b:{set:CELL, cam:{from:[560, 1150, .95]},
     cast:[...pile(), glassWall(), scissors({snap:.4}), {art:'mauricio', outfit:'lab', x:520, y:FLOOR, s:.5, act:'idle', look:[-.3, 0], z:2}],
     rings:[{x:345, y:1335, r:160, at:bL(L)(20.97)}, {x:860, y:1250, rx:175, ry:225, at:bL(L)(21.30)}]}}));
// 12 · a substance full of sulfur
shot(24.60, L => ({tpl:'world', head:'FULL OF *SULFUR*', set:CELL,
  cam:cam([[0, 420, 1280, 1.5], [L(23.77), 345, 1310, 2.0, 'snap'], [2.0, 345, 1310, 2.1]], [L(23.77)]),
  cast:[...pile(), glassWall(), scissors({snap:.4})],
  tags:[{text:'SULFUR', x:345, y:1060, to:[345, 1215], at:L(23.77)}]}));
// 13 · and a pair of chemical scissors
shot(26.65, L => ({tpl:'world', head:'CHEMICAL *SCISSORS*', set:CELL,
  cam:cam([[0, 700, 1250, 1.35], [L(25.78), 860, 1200, 1.9, 'snap'], [2.05, 860, 1200, 2.0]], [L(25.78)]),
  cast:[...pile(), glassWall(), scissors({snap:.9})],
  tags:[{text:'ENZYME', x:860, y:860, to:[860, 1040], at:L(25.78)}],
  sfx:[[L(25.31), 'snip', .35], [L(25.78), 'snip', .65]]}));
// 14 · as long as they never touch, nothing happens
shot(29.65, L => ({tpl:'world', heads:[[0, 'NEVER *TOUCH*'], [L(28.53), '*NOTHING* HAPPENS']], set:CELL,
  cam:cam([[0, 560, 1150, 1.05], [3.0, 560, 1170, 1.15]]),
  cast:[...pile(), glassWall(), scissors({snap:.25}),
        {art:'mauricio', outfit:'lab', x:470, y:FLOOR, s:.5, z:2, acts:[[0, 'tiptoe'], [L(28.53), 'present']], to:[575, FLOOR], moveAt:.2, moveDur:1.6, walk:false}],
  rings:[{x:640, y:1130, rx:80, ry:350, at:L(27.67)}]}));
// 15 · but the knife breaks the wall
shot(31.80, L => ({tpl:'world', heads:[[0, 'BUT THE *KNIFE*...'], [L(30.53), 'BREAKS THE *WALL*']], set:CELL,
  cam:cam([[0, 600, 1150, 1.1], [L(30.53), 620, 1150, 1.15], [L(30.55), 640, 1180, 1.4, 'snap'], [2.15, 640, 1180, 1.46]], [L(30.53)]),
  cast:[...pile(), glassWall({breakAt:L(30.53)}), scissors({snap:.3}),
        {art:'mauricio', outfit:'lab', x:500, y:FLOOR, s:.5, z:2, acts:[[0, 'idle'], [L(30.53), 'startle']], look:[.4, -.3]},
        {art:'knife', x:640, y:-1100, s:2.2, rot:Math.PI/2, to:[640, 520], moveAt:L(30.20), moveDur:.33, ease:'in', z:3}],
  sfx:[[L(30.18), 'whoosh', .55], [L(30.53), 'crack', .85], [L(30.53), 'boom', .3]]}));
// 16 · and they meet
shot(32.80, L => ({tpl:'world', head:'THEY *MEET*', set:CELL,
  cam:cam([[0, 540, 1250, 1.4], [1.0, 500, 1260, 1.6]], [L(32.10)]),
  cast:[...pile(), scissors({x:860, to:[560, FLOOR], moveAt:0, moveDur:.45, walk:true, snap:.6})],
  sfx:[[L(32.10), 'hit', .45]]}));
// 17 · the scissors cut it
shot(34.30, L => ({tpl:'world', head:'SCISSORS *CUT IT*', set:CELL,
  cam:cam([[0, 480, 1300, 1.8], [1.5, 470, 1320, 2.0]], [L(33.44)]),
  cast:[{art:'sulfur', x:400, y:1380, s:1.6, cutAt:L(33.44)}, scissors({x:600, snap:1.4})],
  sfx:[[L(33.44), 'snip', .8]]}));
// 18 · a second enzyme turns it into gas
shot(36.80, L => ({tpl:'world', heads:[[0, 'A *SECOND* ENZYME'], [L(35.79), 'INTO *GAS*']], set:CELL,
  cam:cam([[0, 420, 1250, 1.35], [L(34.88), 260, 1200, 1.9, 'snap'], [L(35.97), 390, 1240, 1.5, 'snap'], [2.5, 395, 1230, 1.6]], [L(34.88), L(35.97)]),
  cast:[{art:'sulfur', x:400, y:1380, s:1.6, cutAt:-5, out:L(35.97)}, scissors({x:600, snap:.5}),
        twin({x:220, at:L(34.37), sfx:'sparkle', swirlAt:L(35.39)}),
        {art:'puff', x:400, y:1290, s:.95, at:L(35.97), sfx:'hiss', sfxGain:.55}],
  tags:[{text:'ENZYME #2', x:220, y:930, to:[220, 1065], at:L(34.88)}]}));

// =====================================================================
//  THE GAS — it rises and hunts your eyes
// =====================================================================
// 19 · an invisible gas that rises
shot(39.40, L => ({tpl:'world', heads:[[0, 'INVISIBLE *GAS*'], [L(38.36), 'IT *RISES*']], set:KITCHEN,
  cam:cam([[0, 640, 980, 1.6], [2.6, 660, 700, 1.45]]),
  cast:[board, {art:'knife', x:300, y:1150, s:.7, rot:-.04}, onion({slash:1, beats:[[0, 'grin']]}),
        {art:'ghost', x:750, y:830, s:.85, at:.1, fade:1.0, to:[700, 470], moveAt:.1, moveDur:2.2}],
  sfx:[[.1, 'hiss', .4], [L(38.50), 'whoosh', .35]]}));
// 20 · and looks for your eyes
shot(41.05, L => ({tpl:'world', heads:[[0, 'IT *HUNTS*...'], [L(40.08), 'YOUR *EYES*']], set:KITCHEN,
  cam:cam([[0, 460, 900, 1.3], [L(40.30), 470, 800, 2.1, 'snap'], [1.65, 480, 800, 2.2]], [L(40.30)]),
  cast:[board, onion({slash:1, beats:[[0, 'grin']], look:[-.8, -.3]}), mau({x:300, act:'idle', expr:'nervous', look:[.6, -.4]}),
        {art:'ghost', x:640, y:700, s:.9, to:[540, 750], moveAt:0, moveDur:1.6, huntAt:L(40.30), look:[-1, 0]}],
  sfx:[[L(40.30), 'hit', .5]]}));
// 21 · your eyes panic
const SKIN = {type:'solid', color:'#F4D2BC'};
shot(42.65, L => ({tpl:'world', head:'EYES *PANIC*', set:SKIN,
  cam:cam([[0, 540, 980, .95], [L(41.76), 540, 990, 1.25, 'snap'], [1.6, 540, 990, 1.3]], [L(41.76)]),
  cast:[{art:'eye', x:540, y:1000, s:1.35, look:[.35, -.1], redAt:L(41.76), wobble:.03},
        {art:'puff', x:980, y:560, s:.9, opacity:.8, to:[780, 700], moveAt:0, moveDur:1.5}],
  sfx:[[L(41.76), 'alarm', .3]]}));
// 22 · and turn on the faucet to wash it away
shot(44.95, L => ({tpl:'world', heads:[[0, 'TURN ON THE *FAUCET*'], [L(43.80), 'WASH IT *AWAY*']], set:SKIN,
  cam:cam([[0, 540, 960, .95], [L(43.19), 420, 780, 1.45, 'snap'], [L(43.80), 540, 1000, 1.05, 'snap'], [2.3, 540, 1010, 1.1]], [L(43.19)]),
  cast:[{art:'eye', x:540, y:1150, s:1.2, red:1, look:[.2, -.3], wetAt:L(43.50)},
        {art:'puff', x:780, y:780, s:.8, opacity:.8, out:L(44.0), outDur:.5},
        {art:'faucet', x:250, y:560, s:1.3, onAt:L(43.19)}],
  sfx:[[L(43.0), 'creak', .35], [L(43.30), 'splash', .55]]}));
// 23 · that is your tears
shot(46.80, L => ({tpl:'world', head:'YOUR *TEARS*', set:KITCHEN,
  cam:cam([[0, 280, 830, 2.1], [L(45.95), 300, 950, 1.5, 'snap'], [1.85, 300, 960, 1.55]], [L(45.95)]),
  cast:[board, onion({beats:[[0, 'grin']], look:[-.8, 0]}), mau({act:'cry'})]}));

// =====================================================================
//  WHY? — so nobody eats it
// =====================================================================
// 24 · but why?
shot(47.90, L => ({tpl:'world', head:'BUT *WHY*?', set:KITCHEN,
  cam:cam([[0, 430, 950, 1.35], [L(47.13), 330, 880, 1.8, 'snap'], [1.1, 330, 880, 1.85]], [L(47.13)]),
  cast:[board, onion({beats:[[0, 'innocent']]}), mau({act:'think'})],
  sfx:[[L(47.13), 'tick', .4]]}));
// 25 · so nobody eats it (a rabbit tries)
const FIELD = {type:'field', ground:1250};
shot(49.45, L => ({tpl:'world', head:'SO NOBODY *EATS IT*', set:FIELD,
  cam:cam([[0, 540, 1050, 1.15], [L(48.75), 560, 1080, 1.55, 'snap'], [1.55, 560, 1080, 1.6]], [L(48.75)]),
  cast:[{art:'onion', x:640, y:1195, s:.55, beats:[[0, 'sleep'], [L(48.75), 'evil']]}, {art:'dirt', x:640, y:1292, s:1, z:1},
        {art:'rabbit', x:-150, y:1290, s:.8, flip:true, to:[480, 1290], moveAt:0, moveDur:.75, beats:[[0, 'run'], [.75, 'curious'], [L(48.75), 'bite']], z:2}],
  sfx:[[0, 'whoosh', .3], [L(48.75), 'chop', .65]]}));
// 26 · it works on animals
shot(51.00, L => ({tpl:'world', head:'WORKS ON *ANIMALS*', set:FIELD,
  cam:cam([[0, 520, 1050, 1.45], [1.55, 560, 1060, 1.3]]),
  cast:[{art:'onion', x:640, y:1195, s:.55, beats:[[0, 'laugh']]}, {art:'dirt', x:640, y:1292, s:1, z:1},
        {art:'rabbit', x:480, y:1290, s:.8, beats:[[0, 'cry'], [L(50.40), 'run']], to:[-350, 1290], moveAt:L(50.40), moveDur:.6, z:2}],
  sfx:[[L(50.40), 'whoosh', .45]]}));
// 27 · and it works on you
shot(52.55, L => ({tpl:'world', heads:[[0, 'AND ON...'], [L(52.03), '*YOU*']], set:KITCHEN,
  cam:cam([[0, 470, 960, 1.35], [L(52.03), 290, 860, 2.0, 'snap'], [1.55, 290, 860, 2.05]], [L(52.03)]),
  cast:[board, onion({beats:[[0, 'laugh']]}), mau({act:'cry'})],
  sfx:[[L(52.03), 'hit', .5]]}));

// =====================================================================
//  PROOF — Japan 2002, Ig Nobel 2013
// =====================================================================
// 28 · that second enzyme was discovered in Japan in 2002
shot(56.60, L => ({tpl:'evidence', heads:[[0, 'THE *SECOND* ENZYME'], [L(54.02), 'FOUND IN *JAPAN*'], [L(55.39), 'IN *2002*']],
  doc:{title:'Nature', sub:'VOL. 419 · 2002', by:'IMAI ET AL.'},
  cam:cam([[0, 540, 1100, 1.0], [L(54.59), 540, 1150, 1.15, 'snap'], [L(55.39), 540, 850, 1.6, 'snap'], [4.05, 540, 850, 1.68]], [L(54.59), L(55.39)]),
  cast:[twin({x:190, y:1660, s:.85, look:[.6, 0]}), {art:'mauricio', outfit:'lab', x:890, y:1740, s:.75, act:'present'}],
  tags:[{text:'JAPAN · 2002', x:540, y:1640, to:[540, 1360], at:L(54.59)}],
  rings:[{x:545, y:828, rx:270, ry:52, at:L(55.45)}]}));
// 29 · and it won an Ig Nobel Prize
shot(58.90, L => ({tpl:'world', head:'IT WON A *PRIZE*', set:{type:'dark', a:'#4B3A6E', b:'#120E1C', y:1100},
  stamp:'IG NOBEL', stampAt:L(57.64), stampX:540, stampY:560,
  cam:cam([[0, 540, 1200, 1.1], [L(57.64), 540, 1160, 1.35, 'snap'], [2.3, 540, 1160, 1.4]], [L(57.64)]),
  cast:[twin({x:500, y:1500, s:1.4, medalAt:L(57.35), look:[0, 0]}), {art:'mauricio', outfit:'lab', x:860, y:1560, s:.75, act:'present'}],
  tags:[{text:'IG NOBEL · 2013', x:540, y:1680, to:[500, 1420], at:L(58.10)}],
  sfx:[[L(57.35), 'sparkle', .55]]}));

// =====================================================================
//  PAY-OFF — the fridge
// =====================================================================
// 30 · and the fridge?
shot(59.90, L => ({tpl:'world', head:'AND THE *FRIDGE*?', set:KITCHEN,
  cam:cam([[0, 640, 960, 1.0], [L(59.21), 860, 870, 1.55, 'snap'], [1.0, 870, 870, 1.62]], [L(59.21)]),
  cast:[fridge({frost:true}), mau({x:420, y:1330, outfit:'winter', act:'point'})],
  rings:[{x:880, y:880, rx:250, ry:470, at:L(59.30)}],
  sfx:[[L(59.21), 'whoosh', .4]]}));
// 31 · half an hour in the cold
shot(61.55, L => ({tpl:'world', heads:[[0, 'HALF AN *HOUR*'], [L(60.82), 'IN THE *COLD*']], set:KITCHEN,
  cam:cam([[0, 540, 1300, 1.1], [L(60.82), 540, 1540, 2.3, 'snap'], [1.65, 540, 1540, 2.4]], [L(60.82)]),
  cast:[{art:'fridge', x:540, y:1720, s:1.15, open:1, frost:true, items:[fridgeOnion({y:-30, s:.42, beats:[[0, 'awake'], [L(60.82), 'cold']], look:[0, -.3]})]}],
  tags:[{text:'30 MIN', x:540, y:1800, to:[540, 1712], at:L(60.39)}],
  sfx:[[L(60.82), 'sparkle', .3]]}));
// 32 · and the scissors slow down
shot(63.25, L => ({tpl:'world', heads:[[0, 'THE *SCISSORS*'], [L(62.28), '*SLOW DOWN*']], set:{...CELL, snow:true, a:'#E8F2FB', b:'#CFE3F3'},
  cam:cam([[0, 700, 1250, 1.45], [L(62.28), 760, 1230, 1.85, 'snap'], [1.7, 760, 1230, 1.9]], [L(62.28)]),
  cast:[...pile(), scissors({x:780, cold:true, snap:.8}), {art:'mauricio', outfit:'winter', x:500, y:FLOOR, s:.5, act:'shiver', snow:false, z:2}],
  sfx:[[L(62.28), 'creak', .3]]}));
// 33 · a sharp knife breaks fewer cells, so less gas escapes
const splitWorld = (sharp, L) => ({set:KITCHEN, cast:[
  {art:'board', x:540, y:1300, s:.8},
  {art:'onion', x:540, y:1240, s:.6, slash:1, beats:[[0, sharp ? 'angry' : 'laugh']]},
  {art:'knife', x:280, y:1010, s:.75, rot:.45, dull:!sharp, sharp},
  ...(sharp ? [{art:'puff', x:640, y:880, s:.35, at:L(65.93)}]
            : [[380, 800, .8, 64.0], [720, 760, .9, 64.3], [540, 650, 1.0, 64.7], [840, 950, .7, 65.1], [250, 960, .7, 65.5]].map(([x, y, s, t], k) => ({art:'puff', x, y, s, seed:k + 2, at:L(t)}))),
  ...(sharp ? [] : [{art:'ghost', x:780, y:690, s:.55, at:L(66.27), fade:.4, z:5}])]});
shot(67.50, L => ({tpl:'split', heads:[[0, 'A *SHARP* KNIFE'], [L(65.75), 'LESS *GAS*']], zoom:.85, markAt:L(64.59),
  a:{...splitWorld(false, L), label:'DULL KNIFE', mark:'cross'},
  b:{...splitWorld(true, L), label:'SHARP KNIFE', mark:'check'},
  sfx:[[L(64.0), 'hiss', .35]]}));
// 34 · so: fridge first
shot(69.25, L => ({tpl:'world', head:'*FRIDGE* FIRST', set:KITCHEN,
  cam:cam([[0, 620, 960, 1.05], [L(68.18), 820, 900, 1.45, 'snap'], [1.75, 830, 900, 1.5]], [L(68.53)]),
  cast:[fridge({frost:true, openAt:L(68.30), items:[fridgeOnion({beats:[[0, 'cold']]})]}), mau({x:420, y:1330, outfit:'winter', acts:[[0, 'present'], [L(68.18), 'point']]})],
  sfx:[[L(68.30), 'creak', .4], [L(68.53), 'ding', .45]]}));

// =====================================================================
//  LOOP — back to the very first picture
// =====================================================================
// 35 · and until then…
shot(70.50, L => ({tpl:'world', head:'UNTIL *THEN*...', set:KITCHEN,
  cam:cam([[0, 640, 960, 1.9], [1.25, 640, 955, 2.2]]),
  cast:[board, onion({beats:[[0, 'grin']], look:[0, .2]})]}));
// 36 · shhh
shot(71.55, L => ({tpl:'world', head:'*SHHH...*', set:KITCHEN,
  cam:cam([[0, 300, 860, 1.8], [1.05, 300, 860, 2.0]]),
  cast:[board, onion({beats:[[0, 'grin']]}), mau({act:'shh'})]}));
// 37 · don't cut it yet — the eye closes: same frame as shot 1, so the loop is seamless
shot(72.77, L => ({tpl:'world', heads:[[0, "DON'T *CUT IT*"], [L(72.19), "DON'T CUT IT *YET*"]], set:KITCHEN,
  cam:cam([[0, 640, 925, 2.45], [1.22, 640, 925, 2.6]]),
  cast:[board, onion({beats:[[0, 'peek'], [L(72.45), 'sleep']]})]}));

VIDEO({
  title: 'Why does an onion make you cry?',
  use: ['../Mauricio-Diorama-Plantels/diorama.js', 'characters.js'],
  headlines: true,
  quietCuts: true,
  voice: 'voice.mp3',
  env: 'voice_env.js',
  total: 72.77,
  grain: 0,
  vignette: .25,
  fadeIn: false,
  fadeOut: false,
  shots,
});
})();
