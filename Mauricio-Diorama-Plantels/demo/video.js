// Demo of the Diorama templates (world · dive · split · evidence). No voice: Mauricio's mouth stays closed.
// Preview: ../Mauricio-New-Plantels/player.html?v=../Mauricio-Diorama-Plantels/demo/video.js
// Render (from ../Mauricio-New-Plantels):  node tools/build.js ../Mauricio-Diorama-Plantels/demo/video.js
VIDEO({
  title: 'Diorama demo',
  use: ['../diorama.js'],
  headlines: true,          // 2–3 word headline per shot instead of word-by-word captions
  quietCuts: true,          // no "tick" on plain cuts (calm style)
  shots: [
    // 1 · WORLD: night kitchen, Mauricio walks in, slow push towards the board
    {tpl:'world', dur:3.6, head:"DON'T *CUT IT*",
     set:{type:'kitchen'}, cam:{from:[540, 980, 1], to:[600, 1040, 1.12]},
     cast:[
       {art:'board', x:640, y:1228, s:.8},
       {art:'knife', x:520, y:1188, s:.7, rot:-.08},
       {art:'mauricio', x:-120, y:1300, s:1.05, to:[250, 1300], moveAt:.1, moveDur:1.6, beats:[[0, 'calm', 'relax', 'relax'], [2.0, 'suspicious', 'relax', 'fwd']], z:2},
     ]},
    // 2 · DIVE: from the board into the cells; Mauricio is tiny inside
    {tpl:'dive', dur:3.6, at:1.1, x:640, y:1200, head:'KEPT *APART*',
     a:{set:{type:'kitchen'}, cam:{from:[600, 1040, 1.12]}, cast:[{art:'board', x:640, y:1228, s:.8}, {art:'knife', x:520, y:1188, s:.7, rot:-.08}]},
     b:{set:{type:'cells'}, cam:{from:[540, 960, 1]},
        cast:[{art:'mauricio', x:540, y:1260, s:.55, beats:[[0, 'wow', 'relax', 'relax']]}],
        tags:[{text:'SULFUR', x:300, y:760, to:[380, 900], at:1.7}, {text:'ENZYME', x:800, y:1560, to:[720, 1400], at:2.1}]}},
    // 3 · WORLD: the gas reaches the eye
    {tpl:'world', dur:3.6, head:'FINDS YOUR *EYES*',
     set:{type:'dark', a:'#4A3B5F'}, cam:{from:[540, 980, 1], to:[540, 960, 1.08]},
     cast:[
       {art:'eye', x:540, y:1050, s:1.3, look:[-.4, .3], redAt:1.2, wetAt:1.8},
       {art:'puff', x:120, y:1600, s:.9, to:[420, 1180], moveAt:.2, moveDur:1.6, color:'#9B6BD3', bob:12},
     ],
     rings:[{x:540, y:1050, r:470, ry:300, at:1.4}]},
    // 4 · SPLIT: dull vs sharp
    {tpl:'split', dur:4, head:'*SHARP* KNIFE', zoom:.75,
     a:{set:{type:'kitchen'}, label:'DULL', mark:'cross', cam:{from:[540, 1100, 1]},
        cast:[{art:'board', x:540, y:1228, s:.9}, {art:'knife', x:430, y:1150, s:.8, dull:true, rot:.1, wobble:.06},
              {art:'puff', x:560, y:1000, s:.8, at:.6, fade:.8, bob:10}, {art:'puff', x:740, y:900, s:.6, at:1.0, fade:.8, seed:8, bob:10}]},
     b:{set:{type:'kitchen'}, label:'SHARP', mark:'check', cam:{from:[540, 1100, 1]},
        cast:[{art:'board', x:540, y:1228, s:.9}, {art:'knife', x:430, y:1150, s:.8, sharp:true, rot:.1},
              {art:'puff', x:620, y:1020, s:.3, at:.8, fade:.8, bob:6, opacity:.5}]}},
    // 5 · EVIDENCE: the 2002 paper
    {tpl:'evidence', dur:3.6, head:'*2002*',
     doc:{title:'Nature', sub:'VOL. 419 · 2002', by:'IMAI ET AL.'},
     tags:[{text:'JAPAN · 2002', x:300, y:1620, to:[420, 1380], at:.9}, {text:'IG NOBEL · 2013', x:760, y:560, to:[660, 760], at:1.4}]},
    // 6 · WORLD: fridge payoff, Mauricio points
    {tpl:'world', dur:3.8, head:'FRIDGE *FIRST*',
     set:{type:'kitchen'}, cam:{from:[560, 900, .95], to:[560, 920, 1.04]},
     cast:[
       {art:'fridge', x:760, y:1240, s:1, openAt:.5, frost:true},
       {art:'mauricio', x:300, y:1300, s:1.05, beats:[[0, 'calm', 'relax', 'relax'], [.9, 'happy', 'relax', 'point']], z:2},
     ],
     tags:[{text:'30 MIN', x:760, y:500, to:[760, 700], at:1.2}],
     arrows:[{pts:[[420, 780], [560, 690], [690, 760]], at:1.0}]},
  ],
});
