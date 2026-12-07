// Starter script for a DIORAMA video (calm, one continuous world, Mauricio inside the story).
// Copy this file to ../../my-video/video.js and edit.
// Preview:  ../Mauricio-New-Plantels/player.html?v=../my-video/video.js
// Build (from ../Mauricio-New-Plantels):  node tools/build.js ../my-video/video.js
//
// Rhythm that works for this style:
//   • a new headline every 3–4 s (one phrase of the voice = one headline)
//   • the picture shows exactly what the phrase says
//   • the last shot repeats the first one, so the loop is seamless
VIDEO({
  title: 'My diorama video',
  use: ['../Mauricio-Diorama-Plantels/diorama.js' /*, 'characters.js' */],
  headlines: true,
  quietCuts: true,
  // voice: 'voice.mp3',
  // env:   'voice_env.js',   // made by: python3 tools/voice.py ../my-video/voice.mp3 ../my-video/voice_env.js
  shots: [
    // HOOK: a warning or a contradiction, never a plain fact
    {tpl:'world', dur:3.5, head:"DON'T *TOUCH IT*",
     set:{type:'kitchen'}, cam:{from:[540, 980, 1], to:[600, 1040, 1.12]},
     cast:[{art:'mauricio', x:300, y:1300, s:1.05, beats:[[0, 'suspicious', 'relax', 'fwd']]}]},
    // STAKES: a number / date / place with a tag
    {tpl:'world', dur:3.5, head:'*1100* TIMES',
     set:{type:'table'}, cast:[{art:'icon', icon:'globe', x:540, y:1000, s:1.4}],
     tags:[{text:'SATELLITES · 1984–2021', x:540, y:1500, to:[540, 1180], at:.6}]},
    // GO INSIDE: dive from the everyday world into the small one
    {tpl:'dive', dur:3.5, at:1.2, x:540, y:1100, head:'LOOK *INSIDE*',
     a:{set:{type:'kitchen'}}, b:{set:{type:'cells'}, cast:[{art:'mauricio', x:540, y:1260, s:.5, expr:'wow'}]}},
    // COMPARE
    {tpl:'split', dur:4, head:'*THIS* OR THAT?',
     a:{set:{type:'kitchen'}, label:'BEFORE', mark:'cross'}, b:{set:{type:'kitchen'}, label:'AFTER', mark:'check'}},
    // PROOF
    {tpl:'evidence', dur:3.5, head:'*1926*', doc:{title:'Journal', sub:'VOL. 1 · 1926', by:'SOMEONE'},
     tags:[{text:'BERLIN · 1926', x:300, y:1620, to:[420, 1380], at:.9}]},
    // LOOP: same picture as the first shot
    {tpl:'world', dur:3.5, head:"DON'T *TOUCH IT*",
     set:{type:'kitchen'}, cam:{from:[540, 980, 1], to:[600, 1040, 1.12]},
     cast:[{art:'mauricio', x:300, y:1300, s:1.05, beats:[[0, 'suspicious', 'relax', 'fwd']]}]},
  ],
});
