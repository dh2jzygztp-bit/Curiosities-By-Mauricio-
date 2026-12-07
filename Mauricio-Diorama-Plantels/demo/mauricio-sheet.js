// Mauricio's actions and outfits for the Diorama style.
// Preview: ../Mauricio-New-Plantels/player.html?v=../Mauricio-Diorama-Plantels/demo/mauricio-sheet.js
// Render (from ../Mauricio-New-Plantels): node tools/build.js ../Mauricio-Diorama-Plantels/demo/mauricio-sheet.js
const ACTS = ['idle', 'talk', 'walk', 'tiptoe', 'run', 'shh', 'point', 'present', 'think', 'sniff', 'nose', 'cry', 'shiver', 'startle', 'shrink', 'wave', 'sigh', 'chop'];
const OUTFITS = ['classic', 'lab', 'chef', 'pajamas', 'winter'];
const grid = ACTS.map((act, i) => {
  const col = i % 4, row = Math.floor(i / 4), x = 135 + col*270, y = 690 + row*285;
  return {art:'mauricio', act, x, y, s:.34, talk:false};
});
const gridTags = ACTS.map((act, i) => ({text:act, x:135 + (i % 4)*270, y:690 + Math.floor(i / 4)*285 + 34, at:0, size:26}));
// one big shot per action, with a matching world
const SETS = {walk:'kitchen', tiptoe:{type:'kitchen'}, run:{type:'field'}, shiver:{type:'kitchen', night:false}, cry:{type:'kitchen'}, sniff:{type:'kitchen'}, chop:{type:'kitchen'}, shrink:{type:'cells'}};
const one = act => ({tpl:'world', dur:2.4, head:`*${act}*`, set:SETS[act] || {type:'paper'}, cam:{from:[540, 1000, 1], to:[540, 990, 1.05]},
  cast:[...(act === 'chop' ? [{art:'board', x:700, y:1210, s:.6, z:-1}] : []),
        {art:'mauricio', act, x:act === 'run' ? 220 : 520, y:1250, s:1.15, talk:act === 'talk',
         ...(act === 'run' ? {to:[900, 1250], moveDur:2.4} : {}), ...(act === 'walk' ? {x:260, to:[780, 1250], moveDur:2.4} : {}), ...(act === 'tiptoe' ? {x:330, to:[720, 1250], moveDur:2.4} : {})}],
  tags:[{text:`act:'${act}'`, x:540, y:1450, at:.3, size:30}]});
VIDEO({
  title: 'Mauricio · Diorama actions and outfits',
  use: ['../diorama.js'],
  headlines: true, quietCuts: true,
  shots: [
    {tpl:'world', dur:4, head:'MAURICIO|*ACTIONS*', set:{type:'paper'}, cam:{from:[540, 960, 1], push:0, sway:0}, cast:grid, tags:gridTags},
    {tpl:'world', dur:4, head:'MAURICIO|*OUTFITS*', set:{type:'paper'}, cam:{from:[540, 960, 1], push:0, sway:0},
     cast:OUTFITS.map((outfit, i) => ({art:'mauricio', outfit, act:'idle', x:[200, 540, 880, 370, 710][i], y:i < 3 ? 1000 : 1640, s:.62, talk:false})),
     tags:OUTFITS.map((o, i) => ({text:`outfit:'${o}'`, x:[200, 540, 880, 370, 710][i], y:(i < 3 ? 1000 : 1640) + 44, at:0, size:26}))},
    ...ACTS.map(one),
    {tpl:'world', dur:3, head:'*OUTFITS*', set:{type:'kitchen'}, cam:{from:[540, 1000, 1], to:[540, 1000, 1.04]},
     cast:OUTFITS.map((outfit, i) => ({art:'mauricio', outfit, act:['talk', 'present', 'chop', 'sigh', 'shiver'][i], x:120 + i*210, y:1300, s:.62, talk:false}))},
  ],
});
