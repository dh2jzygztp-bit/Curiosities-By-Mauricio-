// 24 Rabbits Became 200 Million in Australia: new Mauricio style, 55 s.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../rabbits-australia/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../rabbits-australia/video.js
// The voice is the ElevenLabs take sped up to 55.04 s; shot lengths follow its phrase timings.

// shot boundaries in seconds (27 shots)
const BND = [0, 2.5, 4.5, 5.4, 7.4, 9.45, 11.8, 13.7, 15.3, 18.1, 20.7, 22.2, 23.7, 25.9, 28.4, 30.4, 32.7, 34.8, 36.8, 38.8, 40.0, 41.7, 44.0, 46.3, 47.5, 50.8, 52.75, 55.04];
const R = '\u{1F407}', R2 = '\u{1F430}'; // rabbit emoji

const LIST = [
  // 1 hook
  {tpl:'scene', in:'cut', bg:{type:'sky'}, narrator:false, push:.08, capY:1300,
   cast:[], props:[
    {text:'\u{1F9D1}‍\u{1F33E}', size:380, x:330, y:1010, bob:10},
    {text:'\u{1F4E6}', size:260, x:720, y:1150, at:.2},
    {text:R, size:150, x:720, y:1060, at:.7, to:[900, 1160], moveAt:.7, moveDur:.5},
    {text:R, size:150, x:720, y:1060, at:.95, to:[560, 1230], moveAt:.95, moveDur:.5},
    {text:R, size:150, x:720, y:1060, at:1.2, to:[820, 1290], moveAt:1.2, moveDur:.5},
    {text:'24', size:200, font:'title', color:'#FFE14D', x:540, y:420, at:.9}]},
  // 2 trap: happy ending
  {tpl:'scene', in:'whip', bg:{type:'sky'}, narrator:false, capY:1300,
   props:[{text:'☀️', size:300, x:880, y:330, bob:8},
    {text:R, size:210, x:260, y:1000, bob:14}, {text:R2, size:190, x:560, y:1080, bob:18}, {text:R, size:210, x:830, y:980, bob:12, flip:true},
    {text:'❤️', size:130, x:430, y:760, at:.5, bob:10}],
   name:'THE END', nameY:430, nameAt:.4},
  // 3 wrong
  {tpl:'nope', in:'flash', dur:.9, claim:'HAPPY ENDING', icon:'check', stamp:'WRONG!', say:null},
  // 4 years later
  {tpl:'year', in:'swirl', from:1859, to:1900, plain:true, roll:.9, icon:'calendar', iconOpt:{month:'YEARS', day:'?'}, label:'YEARS LATER'},
  // 5 the hill moved
  {tpl:'scene', in:'cut', bg:{type:'sky'}, shake:6, hits:[.3, 1.0], narrator:false, capY:1330,
   cast:[{who:'mauricio', x:540, y:1350, s:1.5, expr:'shock', armL:'up', armR:'up', shake:true, look:[0, 1]}],
   props:[{text:R, size:130, x:160, y:1480, bob:20}, {text:R, size:130, x:930, y:1470, bob:16, flip:true}, {text:R2, size:130, x:80, y:1630, bob:22},
    {text:R, size:130, x:1000, y:1640, bob:18, flip:true}, {text:'\u{1F462}', size:130, x:450, y:1700, wobble:.1}],
   word:'THE HILL MOVED!', wordAt:.5, wordY:330},
  // 6 same little rabbits
  {tpl:'scene', in:'zoom', bg:{type:'dots', color:'#C92A2A'}, narrator:false, capY:1400,
   props:[{text:R, size:520, x:540, y:900, at:.1, circle:'#FFFFFF', bob:12, s:.9}],
   name:'HIS RABBITS', nameAt:.7, nameY:300},
  // 7 two hundred million
  {tpl:'year', in:'flash', from:24, to:200, suffix:' MILLION', plain:true, roll:1.2, icon:'globe', label:'WILD RABBITS', color:'#FF4B3E'},
  // 8 seven for every Australian
  {tpl:'scene', in:'slide', bg:{type:'dots', color:'#1971C2'}, narrator:false, capY:1500,
   props:[{text:'\u{1F9CD}', size:420, x:270, y:900, at:.1, bob:8},
    {text:R, size:150, x:560, y:760, at:.5, bob:12}, {text:R2, size:150, x:760, y:760, at:.65, bob:12}, {text:R, size:150, x:960, y:760, at:.8, bob:12},
    {text:R2, size:150, x:560, y:960, at:.95, bob:12}, {text:R, size:150, x:760, y:960, at:1.1, bob:12}, {text:R2, size:150, x:960, y:960, at:1.25, bob:12},
    {text:R, size:150, x:760, y:1160, at:1.4, bob:12}],
   name:'1 PERSON = 7 RABBITS', nameAt:.15, nameY:330, nameSize:84},
  // 9 how? no wolves, no winter, just grass
  {tpl:'scene', in:'whip', bg:{type:'sky'}, narrator:false, capY:1500,
   props:[{text:'HOW?', font:'title', size:230, color:'#FFE14D', x:540, y:330, at:0},
    {text:'\u{1F43A}', size:260, x:260, y:900, at:.85, circle:true}, {icon:'cross', x:260, y:900, s:1.1, at:1.0},
    {text:'❄️', size:260, x:820, y:900, at:1.5, circle:true}, {icon:'cross', x:820, y:900, s:1.1, at:1.65},
    {text:'\u{1F331}', size:300, x:540, y:1230, at:2.2, circle:'#B2F2BB'}]},
  // 10 buffet
  {tpl:'scene', in:'slide', bg:{type:'dots', color:'#2F9E44'}, narrator:false, capY:1500,
   props:[{text:'\u{1F96C}', size:280, x:240, y:800, at:.2}, {text:'\u{1F955}', size:280, x:540, y:760, at:.4}, {text:'\u{1F33D}', size:280, x:840, y:800, at:.6},
    {text:R, size:240, x:300, y:1150, bob:20, at:.8}, {text:R2, size:240, x:560, y:1190, bob:24, at:1.1}, {text:R, size:240, x:820, y:1150, bob:18, at:1.4, flip:true}],
   name:'ALL YOU CAN EAT!', nameAt:.15, nameY:340, nameSize:96},
  // 11 problem
  {tpl:'react', in:'flash', expr:'nervous', word:'BIG PROBLEM!', wordAt:.1},
  // 12 they eat everything
  {tpl:'menacing', in:'swirl', word:'THEY EAT EVERYTHING'},
  // 13 grass crops bark
  {tpl:'scene', in:'cut', bg:{type:'sky'}, narrator:false, capY:1450,
   props:[{text:'\u{1F33E}', size:320, x:220, y:900, at:.1}, {text:'\u{1F33D}', size:320, x:540, y:900, at:.6}, {text:'\u{1F333}', size:320, x:860, y:900, at:1.2},
    {text:R, size:200, x:220, y:1170, at:.35, bob:16}, {text:R, size:200, x:540, y:1170, at:.85, bob:16}, {text:R2, size:200, x:860, y:1170, at:1.5, bob:16}]},
  // 14 farmers lose $200 million every year
  {tpl:'title', in:'whip', lines:['FARMERS LOSE', 'EVERY YEAR:', '$200,000,000'], edge:'#C92A2A'},
  // 15 steal burrows
  {tpl:'scene', in:'cut', bg:{type:'sky'}, narrator:false, capY:1450,
   props:[{text:'\u{1F998}', size:360, x:240, y:1000, at:.1, bob:10}, {text:'\u{1F573}️', size:300, x:700, y:1100, at:.2},
    {text:R, size:260, x:700, y:1000, at:.9, to:[700, 1080], moveAt:.9, moveDur:.3}, {text:'\u{1F622}', size:140, x:250, y:700, at:1.2, bob:8}],
   name:'STOLEN HOMES', nameAt:.2, nameY:330},
  // 16 321 species
  {tpl:'year', in:'zoom', from:0, to:321, roll:1.0, icon:'warning', label:'SPECIES IN DANGER', color:'#FFC93C'},
  // 17 war
  {tpl:'menacing', in:'flash', word:'WAR!', expr:'angry'},
  // 18 the fence
  {tpl:'scene', in:'whip', bg:{type:'sky'}, narrator:false, capY:1500,
   props:[{text:'\u{1F6A7}', size:210, x:120, y:1000, at:.1}, {text:'\u{1F6A7}', size:210, x:330, y:1000, at:.25}, {text:'\u{1F6A7}', size:210, x:540, y:1000, at:.4},
    {text:'\u{1F6A7}', size:210, x:750, y:1000, at:.55}, {text:'\u{1F6A7}', size:210, x:960, y:1000, at:.7}],
   name:'2,000 MILES', nameAt:.2, nameY:380},
  // 19 rabbits already on the other side
  {tpl:'scene', in:'cut', bg:{type:'sky'}, narrator:false, capY:1500,
   cast:[{who:'mauricio', x:230, y:1520, s:1.3, expr:'shock', armL:'up', armR:'up', look:[1, 0]}],
   props:[{text:'\u{1F6A7}', size:210, x:560, y:1020}, {text:'\u{1F6A7}', size:210, x:560, y:1180},
    {text:R, size:230, x:820, y:1090, at:.6, bob:14}, {text:R2, size:200, x:950, y:1250, at:.9, bob:14}],
   stamp:'TOO LATE!', stampAt:1.0, stampY:560},
  // 20 weirdest twist
  {tpl:'react', in:'swirl', expr:'wow', word:'WEIRD TWIST', bg:{type:'sunburst', a:'#845EF7', b:'#5F3DC4', spin:.8}},
  // 21 six hundred million
  {tpl:'year', in:'flash', from:24, to:600, suffix:' MILLION', plain:true, roll:1.0, icon:'globe', label:'AT THE PEAK', color:'#FF4B3E'},
  // 22 the virus
  {tpl:'scene', in:'slide', bg:{type:'night'}, narrator:false, capY:1500,
   props:[{text:'\u{1F9A0}', size:420, x:540, y:800, bob:20, wobble:.08, glow:'rgba(120,255,120,.5)'},
    {text:R, size:200, x:220, y:1150, at:.3, bob:14}, {text:R2, size:200, x:540, y:1180, at:.5, bob:14}, {text:R, size:200, x:860, y:1150, at:.7, bob:14, flip:true}],
   name:'VIRUS · 1950', nameAt:.2, nameY:330},
  // 23 killed most, survivors had babies
  {tpl:'scene', in:'cut', bg:{type:'night'}, narrator:false, capY:1500,
   props:[{icon:'skull', x:300, y:800, s:1.8, at:.1, bob:10}, {text:R, size:260, x:780, y:880, at:1.3, circle:'#FFFFFF'},
    {text:R2, size:150, x:700, y:1180, at:1.6, bob:16}, {text:R2, size:150, x:860, y:1180, at:1.8, bob:16}],
   name:'THE SURVIVORS', nameAt:1.2, nameY:330, nameSize:92},
  // 24 they came back
  {tpl:'react', in:'zoom', expr:'shock', word:'THEY CAME BACK', wordAt:.05},
  // 25 one last thing: same day
  {tpl:'scene', in:'whip', bg:{type:'dots', color:'#F08C00'}, narrator:false, capY:1500,
   props:[{icon:'clock', x:540, y:520, s:1.6, at:.2}, {text:R, size:300, x:300, y:1000, at:.6, bob:12}, {text:R2, size:170, x:600, y:1090, at:1.4, bob:14},
    {text:'❤️', size:120, x:520, y:880, at:1.4, bob:8}, {text:R2, size:150, x:800, y:1090, at:2.2, bob:14}],
   word:'SAME DAY!', wordAt:1.9, wordY:300, wordColor:'#FFFFFF'},
  // 26 keep the box
  {tpl:'talk', in:'cut', bg:{type:'sunburst', a:'#FFD43B', b:'#FFB01F'}, beats:[[0, 'smug', 'idle'], [1.0, 'wink', 'thumbs']], headY:820, word:'KEEP THE BOX', wordAt:.8},
  // 27 comment question
  {tpl:'outro', in:'zoom', question:'Would YOU have opened that box?', options:[['YES', '#2FB344'], ['NO', '#E03131']], cta:'ANSWER IN THE COMMENTS'},
];

VIDEO({
  title: '24 Rabbits Became 200 Million in Australia',
  voice: 'voice.mp3',
  env: 'voice_env.js',
  shots: LIST.map((s, i) => ({...s, dur: +(BND[i + 1] - BND[i]).toFixed(2)})),
  captions: [
    [0.05, 2.30, 'He let *24|twentyfour* rabbits loose on his farm.'],
    [2.70, 4.27, 'Just for fun. Happy ending, right?'],
    [4.67, 5.05, '*Wrong.*'],
    [5.54, 7.20, 'Years later, his neighbors called me.'],
    [7.60, 9.26, 'The whole hill *MOVED* under my boots.'],
    [9.90, 10.60, 'Same little rabbits.'],
    [11.16, 11.50, 'His rabbits.'],
    [12.03, 13.30, 'Now *200*|twohundred *MILLION*.'],
    [13.93, 14.88, 'Seven for every *Australian*.'],
    [15.50, 15.90, 'How?'],
    [16.15, 16.60, 'No wolves.'],
    [16.80, 17.25, 'No winter.'],
    [17.50, 17.95, 'Just grass.'],
    [18.28, 19.10, "It's an all-you-can-eat buffet,"],
    [19.15, 20.50, 'and they just keep *BREEDING*.'],
    [20.90, 22.10, 'But there is a *problem*.'],
    [22.12, 23.40, 'They eat *EVERYTHING*.'],
    [23.80, 25.60, 'Grass. Crops. Even tree *BARK*.'],
    [25.96, 27.86, 'Farmers lose *200*|twohundred million dollars.'],
    [28.10, 28.70, 'Every *YEAR*.'],
    [28.85, 30.10, 'They steal native *burrows*.'],
    [30.50, 32.30, '*321*|threehundredtwentyone species in *DANGER*.'],
    [32.77, 34.35, 'So Australia declared *WAR*.'],
    [34.80, 36.50, 'A fence. *2,000*|twothousand miles long.'],
    [36.90, 38.50, 'Rabbits were already on the *OTHER* side.'],
    [39.00, 39.65, 'And the weirdest *twist*?'],
    [40.05, 41.40, '*600*|sixhundred *MILLION* rabbits.'],
    [41.87, 43.60, 'Then, in *1950*|nineteenfifty, a *VIRUS*.'],
    [44.00, 44.70, 'It killed most of them.'],
    [44.75, 46.15, 'But the survivors had *babies*.'],
    [46.60, 47.25, 'They came *BACK*.'],
    [47.65, 48.20, 'One last thing.'],
    [48.50, 50.50, 'She can get pregnant the *SAME DAY* she gives birth.'],
    [50.90, 52.55, "So if he'd asked me: keep the *BOX*."],
    [52.95, 54.70, 'Be honest: would *YOU* have opened that box?'],
  ],
});
