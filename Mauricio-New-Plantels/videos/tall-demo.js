// Demo of the TOON Mauricio (mauricio-tall.js, `style:'tall'`): hero, walk, present, plus `style:'tall'` inside scene, board and close-ups.
//   node tools/build.js videos/tall-demo.js     ->  out/tall-demo.mp4
VIDEO({
  title: 'Toon Mauricio demo',
  labels: true,            // show "TEMPLATE · name" chips (turn off for real videos)
  shots: [
    {tpl:'hero', dur:2.8, word:'HELLO!',
     beats:[[0, 'laugh', 'wide', 'wide'], [1.1, 'wink', 'hips', 'thumb'], [2.0, 'wow', 'vee', 'vee']],
     say:'This is the new *toon* Mauricio.'},
    {tpl:'walk', dur:3, in:'whip', beats:[[0, 'happy'], [1.5, 'smug']], name:'ON THE ROAD',
     say:'Long legs, chunky *boots*.'},
    {tpl:'present', dur:3, in:'slide', icon:'trophy', text:'WINNER', cardFill:'#FFF3BF', name:'PRESENTING',
     beats:[[0, 'talk', 'hips', 'aim'], [1.6, 'happy', 'hips', 'aim']],
     say:'He points at *things*.'},
    {tpl:'scene', dur:3, in:'zoom', narrator:false, bg:{type:'sub'}, name:'EVEN IN A SCENE',
     cast:[{who:'mauricio', style:'tall', x:300, y:1790, s:1.5, armR:'wave', armL:'hips', expr:'wink', talk:true, beats:[[0, 'wink', 'hips', 'wave'], [1.4, 'scream', 'cheer', 'cheer']]},
           {who:'captain', x:790, y:1790, s:1.5, expr:'angry', armR:'pointHi', armL:'fist', shout:true}],
     say:'Next to the *others*.'},
    {tpl:'board', dur:3, in:'flash', style:'tall', lines:['TOON LOOK', 'BIG EYES', 'CHUNKY BOOTS'], bigLine:0, underline:2, say:'Or at the *board*.'},
    {tpl:'talk', dur:2.8, in:'whip', style:'tall',
     beats:[[0, 'talk', 'idle'], [1.2, 'wow', 'pointUp'], [2.1, 'smug', 'thumbs']],
     say:'And in *close-ups*, too.'},
  ],
});
