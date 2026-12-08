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
    {tpl:'react', dur:2.6, in:'flash', expr:'shock', word:'COULD NOT STOP', hits:[0.1], say:'One woman started dancing in *1518*... and could not *stop*.'},
    {tpl:'title', dur:3.2, lines:['STRASBOURG', 'JULY', '1518'], say:'No music. No party. Just a woman *dancing* in the street.'},
    {tpl:'talk',  dur:3.0, in:'whip', beats:[[0, 'talk', 'idle'], [1.2, 'wow', 'pointUp'], [2.2, 'nervous', 'idle']],
      say:'For *days*. Without rest.'},
    {tpl:'year',  dur:4.0, in:'blur', from:1, to:400, plain:true, icon:'warning', label:'PEOPLE DANCING',
      say:'In a week, *30* people joined. In a month, about *400*.'},
    {tpl:'talk',  dur:4.4, in:'zoom', icon:'skull', iconAt:1.2, iconPos:[220, 420], beats:[[0, 'sad', 'idle'], [2.0, 'nervous', 'idle']],
      say:'The city was starving, sick and *terrified*. A very bad year.'},
    {tpl:'think', dur:2.8, icon:'question', text:'THE CURE?', beats:[[0, 'think', 'chin'], [1.8, 'suspicious', 'chin']], say:'So what did the city do?'},
    {tpl:'board', dur:4.6, in:'slide', lines:['THE CURE:', 'MORE DANCING', 'MUSICIANS', 'A WOODEN STAGE'], bigLine:0, underline:1,
      beats:[[0, 'talk'], [3.0, 'smug']],
      say:'They decided the cure was *more dancing*. They hired musicians and built a stage.'},
    {tpl:'nope',  dur:2.4, claim:'MORE DANCING', icon:'clock', stamp:'WORSE!', say:'*Worse.*'},
    {tpl:'panic', dur:4.4, in:'whip', flyIcon:'skull', word:'AAAAH!', say:'People collapsed from exhaustion. Some *never got up*, say the records.'},
    {tpl:'board', dur:4.6, in:'slide', lines:['PLAN B:', 'BAN THE MUSIC', 'GO TO A SHRINE', 'RED SHOES'], bigLine:0, underline:3,
      beats:[[0, 'talk'], [3.2, 'deadpan']],
      say:'So they banned the music, and sent the dancers to a shrine in *red shoes*.'},
    {tpl:'think', dur:4.4, icon:'question', text:'WHY?', beats:[[0, 'think', 'chin'], [2.4, 'confused', 'chin']], say:'Moldy bread? Stress? Nobody *knows*. Most experts say mass hysteria.'},
    {tpl:'frame', dur:3.4, icon:'calendar', iconOpt:{month:'JUL', day:1518}, label:'STILL A MYSTERY', say:'Five hundred years later, historians still *argue* about it.'},
    {tpl:'outro', dur:4.0, in:'zoom', question:'Would you have joined?', cta:'COMMENT BELOW!', say:'Would *you* have joined the dance? Comment below!'},
  ],
});
