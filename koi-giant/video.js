// KOI GIANT — draft shot list built ONLY with Mauricio-New-Plantels templates (toon Mauricio, no circle, no blur).
// Durations are a first pass (~55 s); retime to the real voice with tools/voice.py + tools/caps.py.
// Preview: player.html?v=../koi-giant/video.js    Build: node tools/build.js ../koi-giant/video.js
VIDEO({
  title: 'He dumped a tiny koi into a lake',
  style: 'tall',
  noBlur: true, fade: false, cutSfx: false, vignette: .2, grain: .03,
  captionStyle: {size: 76, maxW: 860},
  shots: [
  // HOOK: small action (frame 1 already moving)
  {tpl:'hero', dur:1.6, bg:{type:'sky'}, capY:1250, hits:[.9], word:'TINY KOI', scale:1.0,
   beats:[[0,'smug','hips','fwd'],[.9,'happy','cheer','cheerL']], say:'He dumped his *TINY* pet koi into a lake.'},
  {tpl:'present', dur:1.3, in:'whip', bg:{type:'ocean'}, icon:'globe', text:'FREE!', side:'left', capY:1250,
   beats:[[0,'happy','point','relax']], say:'Set it free.'},
  {tpl:'react', dur:1.1, in:'cut', expr:'smug', word:'RIGHT?', capY:1250, say:'Happy ending, *right?*'},
  {tpl:'nope', dur:.9, in:'flash', claim:'HAPPY ENDING', stamp:'WRONG!', capY:1250, say:'*Wrong.*'},
  // TIME JUMP: Mauricio ACTS (phone, boat)
  {tpl:'title', dur:.9, in:'whip', bg:{type:'dark'}, lines:['YEARS','LATER'], capY:1250, say:'*Years* later,'},
  {tpl:'present', dur:1.3, in:'cut', bg:{type:'sky'}, icon:'radio', side:'right', capY:1250,
   beats:[[0,'talk','mouth','point'],[.8,'wow','hold','relax']], say:'the neighbors called me.'},
  {tpl:'walk', dur:1.5, in:'whip', dir:1, bg:{type:'ocean'}, deco:'none', capY:1250, say:'Something *HUGE*'},
  {tpl:'react', dur:1.1, in:'cut', expr:'shock', word:'THUMP!', hits:[.2], capY:1250, say:'thumped against my boat.'},
  // REVEAL
  {tpl:'versus', dur:1.8, in:'flash', a:{label:'THEN', icon:'question', color:'#4DABF7'}, b:{label:'NOW', icon:'trophy', color:'#E8590C'}, capY:1250, say:'Same little koi.'},
  {tpl:'year', dur:1.7, in:'flash', from:0, to:24, suffix:' LB', label:'NOW', icon:'trophy', capY:1250, say:'Now twenty-four *POUNDS.*'},
  {tpl:'react', dur:1.2, in:'zoom', expr:'wow', word:'BOWLING BALL', capY:1250, say:'Heavy as a *BOWLING BALL.*'},
  // HOW
  {tpl:'think', dur:.8, in:'cut', icon:'question', text:'HOW?', capY:1250, say:'How?'},
  {tpl:'nope', dur:1.3, in:'cut', claim:'COLD · ENEMIES', stamp:'NONE!', capY:1250, say:'No cold. No enemies.'},
  {tpl:'talk', dur:2.0, in:'whip', beats:[[0,'happy','present'],[1,'smug','thumbs']], capY:1250, say:'An all-you-can-eat buffet, they just keep *GROWING.*'},
  // BUT THERE IS A PROBLEM
  {tpl:'panic', dur:1.4, in:'flash', word:'PROBLEM', capY:1250, say:'But there is a *problem.*'},
  {tpl:'year', dur:2.2, in:'cut', from:0, to:400000, label:'EGGS PER FEMALE', icon:'skull', capY:1250, say:'One female can lay four hundred thousand *EGGS.*'},
  {tpl:'menacing', dur:1.6, in:'whip', word:'MUD', capY:1250, say:'They stir the *MUD*'},
  {tpl:'react', dur:1.6, in:'cut', expr:'disgust', word:'SOUP', capY:1250, say:'until the water turns to soup.'},
  {tpl:'talk', dur:1.5, in:'cut', beats:[[0,'angry','claws'],[.8,'rage','fists']], capY:1250, say:'They rip out every *plant.*'},
  // HUMAN RESPONSE
  {tpl:'map', dur:2.0, in:'slide', title:'MINNESOTA', pins:[[540,900,'ONE COUNTY','#E03131']], capY:1250, say:'One Minnesota county netted nearly *one hundred thousand* goldfish.'},
  {tpl:'react', dur:1.2, in:'flash', expr:'scream', word:'ONE FALL!', capY:1250, say:'In *ONE* fall.'},
  {tpl:'scene', dur:2.4, in:'whip', narrator:false, bg:{type:'sky'}, name:'MICHIGAN', stamp:'WAR!', capY:1250,
   cast:[{who:'mauricio', style:'tall', x:540, y:1500, s:1.3, expr:'determined', armR:'pointHi', armL:'fist'}],
   props:[{icon:'flag', x:820, y:700, s:1.6, at:.4}], say:'So Michigan declared *WAR.*'},
  {tpl:'talk', dur:1.9, in:'cut', beats:[[0,'determined','fists'],[1,'evil','scheme']], capY:1250, say:'Bowfishers. Drones. Years of hunting.'},
  // WEIRDEST TWIST
  {tpl:'title', dur:1.3, in:'flash', lines:['THE WEIRDEST','TWIST?'], capY:1250, say:'And the weirdest *twist?*'},
  {tpl:'chart', dur:2.4, in:'whip', title:'PER YEAR', bars:[{label:'KOI COUSINS', value:70, color:'#E03131', unit:'M $', icon:'money'}], capY:1250, say:'Koi\'s wild cousins cost America seventy *MILLION* a year.'},
  {tpl:'year', dur:2.2, in:'flash', from:0, to:18, prefix:'$', suffix:' BILLION', label:'KEEP THEM OUT', icon:'money', capY:1250, say:'Up to eighteen *BILLION.*'},
  // WEIRD FACT
  {tpl:'frame', dur:1.4, in:'cut', icon:'clock', label:'HANAKO', capY:1250, say:'One last thing: a koi named *Hanako*'},
  {tpl:'year', dur:2.0, in:'zoom', from:0, to:226, label:'YEARS (SAID TO)', icon:'clock', capY:1250, say:'was said to live two hundred twenty-six *YEARS.*'},
  {tpl:'react', dur:1.4, in:'cut', expr:'smug', word:'OUTLIVE YOU', capY:1250, say:'Your pet could outlive *YOU.*'},
  // CLOSE: comment question, last shot = first frame (loop)
  {tpl:'outro', dur:2.0, in:'cut', question:'Would YOU have set it free?', options:[['YES','#2FB344'],['NO','#E03131']], cta:'TELL ME BELOW', capY:1250, say:'Be honest: would *YOU* have set it free?'},
  {tpl:'hero', dur:.4, in:'cut', bg:{type:'sky'}, capY:1250, word:'TINY KOI', beats:[[0,'smug','hips','fwd']], say:' '},
  ],
});
