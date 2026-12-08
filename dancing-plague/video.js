// The Dancing Plague (Strasbourg, 1518): made with the Mauricio New Plantels kit.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../dancing-plague/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../dancing-plague/video.js
VIDEO({
  title: 'The Dancing Plague (1518)',
  // voice: 'voice.mp3',      // add these two once the voiceover is recorded (see ../emu-war/README.md for the steps)
  // env:   'voice_env.js',
  // captions: [...],
  shots: [
    // HOOK: person + action + consequence in the first 2 s
    {tpl:'react', dur:2.4, in:'flash', expr:'shock', word:'COULD NOT STOP', hits:[0.1], say:'One woman started dancing in *1518*... and could not *stop*.'},
    {tpl:'title', dur:2.6, lines:['STRASBOURG', 'JULY', '1518'], say:'No music. No party. Just a woman *dancing* in the street.'},
    {tpl:'talk',  dur:3.0, in:'whip', beats:[[0, 'talk', 'idle'], [1.2, 'wow', 'pointUp'], [2.2, 'nervous', 'idle']],
      say:'For *days*. Without rest.'},
    {tpl:'year',  dur:3.6, in:'blur', from:1, to:400, plain:true, icon:'warning', label:'PEOPLE DANCING',
      say:'In a week, *30* people joined. In a month, about *400*.'},
    {tpl:'think', dur:2.6, icon:'question', text:'THE CURE?', beats:[[0, 'think', 'chin'], [1.6, 'suspicious', 'chin']], say:'So what did the city do?'},
    {tpl:'board', dur:3.6, in:'slide', lines:['THE CURE:', 'MORE DANCING', 'MUSICIANS', 'A WOODEN STAGE'], bigLine:0, underline:1,
      beats:[[0, 'talk'], [2.4, 'smug']],
      say:'They decided the cure was *more dancing*. They hired musicians.'},
    {tpl:'nope',  dur:2.2, claim:'MORE DANCING', icon:'clock', stamp:'WORSE!', say:'*Worse.*'},
    {tpl:'panic', dur:3.4, in:'whip', flyIcon:'skull', word:'AAAAH!', say:'People collapsed from exhaustion. Some *never got up*, say the records.'},
    {tpl:'think', dur:3.0, icon:'question', text:'WHY?', beats:[[0, 'think', 'chin'], [2.0, 'confused', 'chin']], say:'Poisoned bread? Stress? Mass hysteria? Nobody *knows*.'},
    {tpl:'frame', dur:3.0, icon:'calendar', iconOpt:{month:'JUL', day:1518}, label:'STILL A MYSTERY', say:'Historians still *argue* about it.'},
    {tpl:'outro', dur:3.6, in:'zoom', question:'Would you have joined?', cta:'COMMENT BELOW!', say:'Would *you* have joined the dance? Comment below!'},
  ],
});
