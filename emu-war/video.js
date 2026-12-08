// The Great Emu War (1932): a real video in the new Mauricio style.
// Same story as the kit's showreel, without the template labels.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../emu-war/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../emu-war/video.js
VIDEO({
  title: 'The Great Emu War',
  // voice: 'voice.mp3',      // add these two once the voiceover is recorded (see README.md)
  // env:   'voice_env.js',
  // captions: [...],         // paste the phrase timings printed by tools/voice.py, then make the shot durations match
  shots: [
    // HOOK first: the absurd result in the first 2 s, then the year (no title-card opener).
    {tpl:'react', dur:2.2, in:'flash', expr:'shock', word:'LOST TO BIRDS?!', hits:[0.1], say:'The army *lost* a war... to *birds*.'},
    {tpl:'title', dur:2.8, lines:['THE GREAT', 'EMU WAR', '1932'], say:'In *1932*, Australia sent machine guns against *20,000* emus.'},
    {tpl:'talk',  dur:3.4, in:'whip', icon:'emu', iconAt:1.1, iconPos:[220, 420],
      beats:[[0, 'talk', 'idle'], [1.1, 'wow', 'pointUp'], [2.3, 'smug', 'thumbs']],
      say:'Yes, really. *Giant* emus, eating everything.'},
    {tpl:'map',   dur:3.6, in:'zoom', title:'WESTERN AUSTRALIA', region:[600, 760, 230],
      pins:[[560, 700, 'FARMS'], [680, 860, 'WHEAT', '#FFB01F']], route:[[120, 260], [260, 420], [420, 560], [540, 650]], traveler:'emu',
      beats:[[0, 'talk', 'pointUp'], [2.2, 'angry', 'fists']],
      say:'They invaded the farms and ate *all the wheat*.'},
    {tpl:'board', dur:3.6, in:'slide', lines:['THE PLAN:', '3 SOLDIERS', '2 MACHINE GUNS', '10,000 BULLETS'], bigLine:0, underline:3,
      beats:[[0, 'talk'], [2.4, 'smug']],
      say:'So the army sent soldiers with *machine guns*.'},
    {tpl:'think', dur:2.6, icon:'trophy', text:'EASY WIN', beats:[[0, 'think', 'chin'], [1.6, 'smug', 'chin']], say:'Easy win, right?'},
    {tpl:'nope',  dur:2.2, claim:'EASY WIN', icon:'trophy', stamp:'WRONG!', say:'*Wrong.*'},
    {tpl:'panic', dur:3.4, in:'whip', flyIcon:'emu', word:'AAAAH!', say:'The emus split up, dodged the bullets and ran *circles* around them.'},
    {tpl:'chart', dur:3.8, title:'BULLETS VS EMUS HIT', bars:[{label:'BULLETS', value:9860, color:'#3A86FF'}, {label:'EMUS', value:986, color:'#E8590C'}], highlight:0,
      beats:[[0, 'talk', 'pointLeft'], [2.2, 'deadpan', 'facepalm']],
      say:'Almost *10,000* bullets. Ten bullets per emu.'},
    {tpl:'versus', dur:2.8, in:'iris', a:{label:'THE ARMY', icon:'soldier', color:'#5C6B3A'}, b:{label:'THE EMUS', icon:'emu', color:'#E8590C'}, say:'Army versus emus. Guess who won?'},
    {tpl:'menacing', dur:2.4, in:'swirl', word:'THE EMUS.', say:'The *emus*.'},
    {tpl:'year',  dur:3.0, in:'blur', from:1900, to:1932, plain:true, icon:'flag', iconOpt:{color:'#FFFFFF'}, label:'THE ARMY GAVE UP', say:'By *December 1932*, the army gave up.'},
    {tpl:'react', dur:2.0, expr:'cry', bg:{type:'sunburst', a:'#74C0FC', b:'#4DABF7', spin:.3}, mute:true, say:'The emus *won*.'},
    {tpl:'frame', dur:3.0, icon:'emu', label:'UNDEFEATED', say:'And they are still *undefeated*.'},
    {tpl:'outro', dur:3.6, in:'zoom', question:'Would you fight an emu?', cta:'COMMENT BELOW!', say:'Would *you* fight an emu? Comment below!'},
  ],
});
