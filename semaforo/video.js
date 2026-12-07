// Why are traffic lights red, yellow and green?  —  Curiosities By Mauricio
// Made with Mauricio-New-Plantels. Custom 2.5D scenes live next to this file:
//   world.js (camera, headline, labels, fx) · people.js (cast) · props.js · shots.js (the 27 scenes)
// Every time here is ABSOLUTE (seconds in voice.mp3); `at` is when the shot starts.
// Preview:  ../Mauricio-New-Plantels/player.html?v=../semaforo/video.js
// Build:    cd ../Mauricio-New-Plantels && node tools/build.js ../semaforo/video.js --music ../semaforo/music.mp3
(function(){
  const base = document.currentScript.src.replace(/[^/]*$/, '');
  const load = src => new Promise((r, j) => { const s = document.createElement('script'); s.src = base + src; s.onload = r; s.onerror = j; document.head.appendChild(s); });
  const font = new FontFace('Special Elite', 'url(fonts/SpecialElite.ttf)');
  window.VIDEO_ASSETS = [
    font.load().then(f => document.fonts.add(f)),
    load('world.js').then(() => load('people.js')).then(() => load('props.js')).then(() => load('shots.js')),
  ];
})();

(function(){
const Y = '[#FFC21A]', G = '[#2EE06A]';
const ticks = (a, b, step, g) => { const o = []; for (let t = a; t < b; t += step) o.push([t, 'tick', g]); return o; };
const SH = [
  {at:0, tpl:'sf_hook', cam:[[0, 640, 560, 3.2], [1.1, 560, 960, 1.1], [3.45, 580, 900, 1.25, 0, 'lin']], zooms:[1.35, 1.93, 2.53],
   head:[[0, 'WHY *RED*, ' + Y + 'YELLOW', '& ' + G + 'GREEN?']],
   sfx:[[0, 'whoosh', .8], [1.35, 'clank', .5], [1.93, 'clank', .5], [2.53, 'clank', .5], [3.0, 'buzz', .6]]},
  {at:3.45, tpl:'sf_first', cam:[[3.45, 540, 1050, 1.0], [5.25, 540, 640, 1.55], [5.3, 540, 640, 1.55], [6.4, 540, 800, 1.2]], bangs:[5.3],
   quake:T => 30*Math.max(0, 1 - (T - 5.3)/1.1)*(T > 5.3 ? 1 : 0),
   head:[[3.5, 'THE VERY', '*FIRST* ONE…'], [5.3, '*EXPLODED*']],
   labels:[{at:3.9, until:5.2, text:"WORLD'S FIRST TRAFFIC LIGHT", x:540, y:1560, w:[540, 420]}],
   sfx:[[3.45, 'hiss', .7], [3.45, 'riser', .6], [4.3, 'heartbeat', .8], [4.7, 'musicdip:0.6', .25], [5.28, 'explosion', 1], [5.3, 'hit', .8]]},
  {at:6.4, tpl:'sf_london', cam:[[6.4, 540, 500, 1.2], [8.75, 540, 1000, 1.0]], zooms:[7.42],
   head:[[6.45, 'LONDON,', '*1868*']],
   labels:[{at:7.0, text:'WESTMINSTER · 1868', x:330, y:1180, w:[760, 524], d:.3}],
   sfx:[[6.4, 'rewind', .9], [6.85, 'whoosh', .6], [7.42, 'ding', .45]]},
  {at:8.75, tpl:'sf_chaos', cam:[[8.75, 540, 1250, 1.05], [10.85, 600, 1350, 1.15], [10.9, 540, 960, 1.0], [12.05, 540, 900, 1.12]], zooms:[9.7, 11.47], bangs:[9.62],
   head:[[8.8, 'CARRIAGES RUN', 'PEOPLE *OVER*'], [11.0, 'ALMOST EVERY *DAY*']],
   sfx:[[8.75, 'gallop', .9], [9.4, 'whoosh', .8], [9.62, 'hit', .7], [10.9, 'gallop', .9], [10.9, 'whoosh', .6], [11.47, 'hit', .6]]},
  {at:12.05, tpl:'sf_knight', cam:[[12.05, 540, 1300, .95], [14.3, 560, 1200, 1.1], [14.45, 580, 1180, 1.55, 0, 'snap'], [15.9, 580, 1160, 1.6], [16.3, 800, 1150, 1.25, 0, 'snap'], [17.25, 820, 1150, 1.3]], zooms:[14.37],
   head:[[12.1, 'A RAILWAY', '*ENGINEER*'], [14.9, 'BORROWS FROM', '*TRAINS*']],
   labels:[{at:13.0, until:15.9, text:'JOHN PEAKE KNIGHT', x:540, y:1720, w:[640, 1500]}],
   sfx:[[12.05, 'whoosh', .7], [14.37, 'hit', .5], [16.3, 'whoosh', .7]]},
  {at:17.25, tpl:'sf_redstop', cam:[[17.25, 640, 1330, 1.45], [18.44, 600, 1300, 1.3], [18.45, 540, 960, 1.0], [18.94, 540, 900, 1.12, 0, 'lin'], [18.95, 600, 1300, 1.3], [19.68, 420, 1330, 1.45], [20.1, 400, 1330, 1.5]], zooms:[17.6, 18.51], bangs:[19.68],
   head:[[17.3, 'ON THE', '*RAILWAYS*…'], [18.5, '*RED* = *STOP*']],
   sfx:[[17.25, 'gallop', .35], [17.3, 'whoosh', .8], [18.45, 'whoosh', .6], [18.51, 'clank', .9], [18.51, 'hit', .6], [18.95, 'screech', 1], [19.68, 'hit', .9], [19.7, 'hiss', .8]]},
  {at:20.1, tpl:'sf_whyred', cam:[[20.1, 540, 1100, 1.0], [21.95, 540, 1150, 1.12]], zooms:[20.81, 21.26],
   head:[[20.15, 'BUT WHY', '*RED*?']],
   sfx:[[20.1, 'whoosh', .5], [21.26, 'pop', .8]]},
  {at:21.95, tpl:'sf_sunset', cam:[[21.95, 700, 1500, 1.6], [22.8, 640, 1200, 1.15], [23.05, 540, 960, 1.0, 0, 'snap'], [24.4, 540, 920, 1.15], [24.45, 540, 1180, 1.0], [25.4, 560, 1180, 1.08], [25.6, 760, 1350, 1.35, 0, 'snap'], [26.95, 740, 1330, 1.42]], zooms:[23.05, 24.5, 24.85, 25.15, 25.57],
   head:[[22.0, 'SAME REASON AS', 'A *SUNSET*'], [24.45, '*RED* TRAVELS', 'THE *FARTHEST*']],
   labels:[{at:25.75, text:'RED LIGHT · SCATTERS LEAST', x:540, y:1700, w:[700, 1400]}],
   sfx:[[21.95, 'whoosh', .7], [23.05, 'ding', .45], [23.5, 'rumble', .5], [24.45, 'whoosh', .8], [24.5, 'riser', .5], [24.85, 'pop', .9], [24.85, 'hit', .4], [25.15, 'pop', .9], [25.15, 'hit', .4], [25.57, 'hit', .9], [25.57, 'ding', .5]]},
  {at:26.95, tpl:'sf_pillar', cam:[[26.95, 540, 1500, 1.25], [28.7, 540, 1000, .95], [29.85, 540, 950, 1.0]], zooms:[28.3],
   head:[[27.0, 'A *20-FOOT*', 'IRON PILLAR']],
   labels:[{at:28.9, text:'DEC 10, 1868 · WESTMINSTER', x:540, y:1580, w:[540, 900]}],
   sfx:[[26.95, 'whoosh', .5], [27.1, 'rumble', .8], [27.4, 'clank', .6], [27.9, 'clank', .6], [28.4, 'clank', .6], [28.3, 'hit', .4]]},
  {at:29.85, tpl:'sf_light', cam:[[29.85, 600, 1200, 1.0], [31.6, 650, 1150, 1.15], [31.75, 560, 620, 1.7, 0, 'snap'], [32.5, 560, 620, 1.8]], zooms:[31.73],
   head:[[29.9, 'AND AT *NIGHT*…'], [31.5, 'LIT WITH *GAS*']],
   labels:[{at:30.4, until:31.6, text:'OPERATOR · ONE POLICEMAN', x:540, y:1560, w:[760, 1405]}],
   sfx:[[30.15, 'whoosh', .5], [31.0, 'clank', .6], [31.73, 'hit', .6], [31.73, 'hiss', .6]]},
  {at:32.5, tpl:'sf_gas', cam:[[32.5, 540, 1000, 1.0], [33.6, 540, 980, 1.25, 0, 'lin']],
   head:[[32.6, '*GAS*.']], headStyle:{size:170, y:300},
   sfx:[[32.5, 'hiss', .8], [32.5, 'musicdip:1.1', .2]]},
  {at:33.6, tpl:'sf_inside', cam:[[33.6, 540, 1600, 1.05], [36.45, 540, 1000, 1.0]], zooms:[35.53],
   head:[[33.65, 'BUT *INSIDE*…'], [35.4, "IT'S *LEAKING*"]],
   labels:[{at:35.6, text:'CRACKED GAS PIPE', x:300, y:1560, w:[560, 1285]}],
   sfx:[[33.6, 'hiss', .8], [34.3, 'heartbeat', .7], [35.2, 'heartbeat', .8], [35.53, 'hiss', .7]]},
  {at:36.45, tpl:'sf_tension', cam:[[36.45, 540, 1100, 1.0], [39.3, 540, 700, 1.4, 0, 'lin'], [39.42, 540, 480, 2.2, 0, 'snap'], [39.65, 540, 470, 2.3]],
   head:[[36.5, 'JANUARY 2,', '*1869*']],
   sfx:[[36.9, 'stamp', .7], [37.0, 'heartbeat', .8], [37.8, 'heartbeat', .85], [38.5, 'heartbeat', .9], [39.0, 'heartbeat', .95], [37.4, 'riser', .8], [38.9, 'musicdip:0.9', .08]]},
  {at:39.65, tpl:'sf_boom', cam:[[39.65, 540, 560, 2.0], [39.85, 540, 700, 1.4, 0, 'snap'], [41.05, 540, 1000, 1.0]], bangs:[39.8],
   quake:T => 46*Math.max(0, 1 - (T - 39.78)/1.25)*(T > 39.78 ? 1 : 0),
   head:[[39.8, '*BOOM!*']], headStyle:{size:230, y:330},
   sfx:[[39.76, 'explosion', 1], [39.8, 'hit', 1], [39.8, 'boom', .8]]},
  {at:41.05, tpl:'sf_after', cam:[[41.05, 500, 1400, 1.05], [42.35, 500, 1600, 1.15], [42.5, 400, 1800, 1.6, 0, 'snap'], [43.05, 400, 1800, 1.65]], zooms:[42.43],
   head:[[41.1, 'THE *POLICEMAN*…'], [42.4, '…*INJURED*']],
   labels:[{at:41.4, until:42.3, text:'JAN 2, 1869 · GAS LEAK', x:540, y:1150, w:[540, 1000]}],
   sfx:[[41.05, 'rumble', .7], [42.43, 'hit', .6]]},
  {at:43.05, tpl:'sf_years', cam:[[43.05, 540, 1000, 1.0], [46.55, 540, 980, 1.1, 0, 'lin']], zooms:[45.75],
   head:[[43.1, 'LONDON', '*GIVES UP*'], [45.3, 'FOR ALMOST', '*60 YEARS*']],
   sfx:[...ticks(43.4, 45.7, .085, .3), [45.75, 'ding', .5]]},
  {at:46.55, tpl:'sf_lanterns', cam:[[46.55, 540, 1250, 1.0], [47.7, 540, 1250, 1.0], [47.85, 540, 1350, 1.6, 0, 'snap'], [50.9, 560, 1350, 1.65], [51.05, 850, 1350, 1.6, 0, 'snap'], [52.4, 850, 1350, 1.7]], zooms:[47.78, 49.96, 51.76],
   head:[[46.6, 'ON THE *RAILWAYS*…'], [47.75, G + 'GREEN MEANT…'], [49.9, '*CAUTION*'], [50.9, 'AND *GO*…'], [51.7, '…WAS *WHITE*']],
   sfx:[[46.55, 'whoosh', .6], [47.78, 'pop', .8], [48.79, 'stamp', .6], [49.96, 'pop', .8], [50.95, 'whoosh', .6], [51.76, 'pop', .8]]},
  {at:52.4, tpl:'sf_confuse', cam:[[52.4, 540, 1100, 1.1], [55.6, 560, 1000, 1.0, 0, 'lin']], zooms:[52.74, 54.76],
   head:[[52.45, 'A *WHITE* LIGHT…'], [53.7, '…OR A', '*STREET LAMP*?']],
   sfx:[[52.4, 'whoosh', .5], ...[0, 1, 2, 3, 4, 5, 6].map(i => [53.9 + i*.12, 'pop', .5])]},
  {at:55.6, tpl:'sf_greengo', cam:[[55.6, 700, 1350, 1.3], [57.75, 680, 1350, 1.4]], zooms:[56.29, 57.05],
   head:[[55.65, 'SO ' + G + 'GREEN', 'TOOK ITS PLACE'], [57.0, G + 'GREEN = ' + G + 'GO']],
   sfx:[[55.85, 'whoosh', .7], [56.33, 'clank', .7], [57.05, 'ding', .5]]},
  {at:57.75, tpl:'sf_cleveland', in:'iris', cam:[[57.75, 540, 1100, 1.0], [60.9, 540, 900, 1.1], [61.0, 540, 760, 1.35, 0, 'snap'], [62.5, 540, 760, 1.45], [63.75, 560, 1000, 1.1]], zooms:[58.02, 59.14, 60.96, 62.55, 63.18],
   head:[[57.8, '*1914*'], [59.1, '*CLEVELAND*, OHIO'], [60.5, 'FIRST *ELECTRIC*', 'TRAFFIC LIGHTS'], [62.5, '*RED*…'], [63.15, '…& ' + G + 'GREEN']],
   labels:[{at:59.3, until:62.3, text:'CLEVELAND · AUG 5, 1914', x:540, y:1380, w:[540, 620]}],
   sfx:[[57.75, 'whoosh', .7], [60.96, 'buzz', .8], [62.55, 'buzz', .7], [63.18, 'buzz', .7]]},
  {at:63.75, tpl:'sf_whereyellow', cam:[[63.75, 540, 1300, 1.15], [65.45, 540, 1250, 1.3]], zooms:[64.77],
   head:[[63.8, "WHERE'S", Y + 'YELLOW?']],
   sfx:[[63.75, 'whoosh', .5], [64.6, 'pop', .8]]},
  {at:65.45, tpl:'sf_potts', cam:[[65.45, 540, 1300, 1.0], [67.9, 520, 1250, 1.05], [68.15, 520, 1350, 1.7, 0, 'snap'], [69.5, 560, 1400, 1.2, 0, 'snap'], [70.82, 600, 1500, 1.35], [70.9, 600, 1500, 1.55, 0, 'snap'], [71.5, 600, 1500, 1.6]], zooms:[65.68, 66.81, 68.11], bangs:[70.82],
   head:[[65.5, 'DETROIT, *1920*'], [67.0, 'A POLICE', '*OFFICER*'], [69.2, 'NOBODY HAS TIME', 'TO *STOP*']],
   labels:[{at:68.1, until:69.4, text:'WILLIAM POTTS', x:540, y:1700, w:[520, 1365]}],
   sfx:[[65.5, 'whoosh', .6], [68.11, 'pop', .6], [69.6, 'screech', 1], [70.82, 'hit', .9]]},
  {at:71.5, tpl:'sf_amber', cam:[[71.5, 600, 1150, 1.05], [72.9, 540, 1050, 1.2], [73.1, 540, 1000, 1.6, 0, 'snap'], [73.62, 540, 1000, 1.7]], zooms:[72.31, 73.1],
   head:[[71.55, 'SO HE ADDS…'], [72.9, 'A ' + Y + 'MIDDLE LIGHT']],
   sfx:[[72.4, 'clank', .7], [72.6, 'clank', .5], [73.1, 'ding', .6], [73.1, 'buzz', .5]]},
  {at:73.62, tpl:'sf_today', cam:[[73.62, 540, 1000, 1.0], [75.5, 600, 850, 1.25], [75.6, 640, 820, 1.45, 0, 'snap'], [77.6, 600, 1100, 1.0, 0, 'snap'], [78.5, 560, 1150, 1.05]], zooms:[74.65, 75.56, 76.01, 77.72],
   head:[[73.7, 'TODAY, ' + Y + 'YELLOW', 'LASTS…'], [75.5, '*3 TO 6*', 'SECONDS'], [77.1, 'SET BY THE', '*SPEED LIMIT*']],
   labels:[{at:74.7, until:75.4, text:'YELLOW CHANGE INTERVAL', x:540, y:1300, w:[540, 820]}],
   sfx:[[73.62, 'whoosh', .6], [74.65, 'ding', .4], [75.56, 'pop', .7], [76.01, 'pop', .7], [77.72, 'pop', .7], [77.95, 'pop', .7]]},
  {at:78.5, tpl:'sf_ryg', cam:[[78.5, 540, 940, 1.0], [78.65, 540, 684, 1.6, 0, 'snap'], [79.25, 540, 684, 1.6], [79.33, 540, 940, 1.6, 0, 'snap'], [80.0, 540, 940, 1.6], [80.06, 540, 1196, 1.6, 0, 'snap'], [80.85, 540, 1100, 1.3]], zooms:[78.7, 79.33, 80.06],
   head:[[78.55, '*RED*'], [79.3, Y + 'YELLOW'], [80.0, G + 'GREEN']], headStyle:{size:180, y:300},
   sfx:[[78.7, 'hit', .6], [79.33, 'hit', .6], [80.06, 'hit', .6]]},
  {at:80.85, tpl:'sf_recap', cam:[[80.85, 540, 940, 1.3], [82.15, 540, 1000, 1.0, 0, 'lin'], [82.2, 700, 1200, 1.2], [83.15, 600, 1250, 1.05], [83.2, 600, 1050, 1.15], [84.3, 600, 1000, 1.3], [84.35, 540, 900, 1.1], [84.9, 540, 700, 1.4], [85.95, 540, 900, 1.0]], zooms:[82.29, 83.26], bangs:[84.94],
   quake:T => 28*Math.max(0, 1 - (T - 84.92)/1.0)*(T > 84.92 ? 1 : 0),
   head:[[80.9, 'THREE COLORS', 'BORN FROM…'], [82.25, '*TRAINS*,'], [83.2, '*MISTAKES*…'], [84.4, 'AND ONE', '*EXPLOSION*']],
   sfx:[[82.2, 'whoosh', .8], [83.2, 'whoosh', .8], [84.35, 'whoosh', .7], [84.9, 'explosion', .9], [84.94, 'hit', .8]]},
  {at:85.95, tpl:'sf_outro', cam:[[85.95, 600, 1100, 1.15], [87.2, 560, 1200, 1.0], [89.55, 540, 1200, 1.05]], zooms:[87.25, 88.61],
   head:[[86.0, 'SO…'], [86.9, 'DO YOU *BRAKE*', 'OR ' + G + 'SPEED UP?']],
   sfx:[[86.0, 'whoosh', .6], [87.25, 'pop', .8], [87.5, 'clank', .3], [88.61, 'pop', .8]]},
];
const TOTAL = 89.55;
const shots = SH.map((s, i) => {
  const end = i + 1 < SH.length ? SH[i + 1].at : TOTAL;
  return Object.assign({}, s, {dur:end - s.at, noCutSfx:true, mute:false, sfx:(s.sfx || []).map(e => [e[0] - s.at, e[1], e[2]])});
});
VIDEO({
  title:'Why are traffic lights red, yellow and green?',
  voice:'voice.mp3', env:'voice_env.js',
  captions:false, grain:0, vignette:.28, fadeIn:0, fadeOut:.4,
  total:TOTAL,
  shots,
});
})();
