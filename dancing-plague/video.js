// The Dancing Plague (Strasbourg, 1518): made with the Mauricio New Plantels kit.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../dancing-plague/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../dancing-plague/video.js
VIDEO({
  title: 'The Dancing Plague (1518)',
  // voice: 'voice.mp3',      // add these two once the voiceover is recorded (see ../emu-war/README.md for the steps)
  // env:   'voice_env.js',
  // captions: [...],
  shots: [
    // RETENTION MAP: hook 0-2 s | open loop at 6 s | a new shot every 2-3.5 s | re-hook "it gets weirder" at ~30 s | question at the end
    {tpl:'react', dur:2.6, in:'flash', expr:'shock', word:'COULD NOT STOP', hits:[0.1], say:'One woman started dancing in *1518*... and could not *stop*.'},
    {tpl:'title', dur:3.0, lines:['STRASBOURG', 'JULY', '1518'], say:'No music. No party. Just a woman *dancing* in the street.'},
    {tpl:'talk',  dur:3.4, in:'whip', beats:[[0, 'talk', 'idle'], [1.0, 'wow', 'pointUp'], [2.2, 'nervous', 'idle']],
      say:'For *days*. And what the city did next made it a *disaster*.'},
    {tpl:'year',  dur:3.6, in:'blur', from:1, to:400, plain:true, icon:'warning', label:'PEOPLE DANCING',
      say:'In a week, *30* people joined. In a month, about *400*.'},
    {tpl:'talk',  dur:3.0, in:'zoom', icon:'skull', iconAt:1.0, iconPos:[220, 420], beats:[[0, 'sad', 'idle'], [1.6, 'nervous', 'idle']],
      say:'The city was starving, sick and *terrified*.'},
    {tpl:'think', dur:2.2, icon:'question', text:'THE CURE?', beats:[[0, 'think', 'chin'], [1.2, 'suspicious', 'chin']], say:'So what did the city do?'},
    {tpl:'board', dur:3.4, in:'slide', lines:['THE CURE:', 'MORE DANCING', 'MUSICIANS'], bigLine:0, underline:1,
      beats:[[0, 'talk'], [2.2, 'smug']],
      say:'They decided the cure was *more dancing*. They hired musicians.'},
    {tpl:'nope',  dur:1.8, claim:'MORE DANCING', icon:'clock', stamp:'WORSE!', say:'*Worse.*'},
    {tpl:'panic', dur:3.4, in:'whip', flyIcon:'skull', word:'AAAAH!', say:'People collapsed from exhaustion. Some *never got up*, say the records.'},
    {tpl:'react', dur:1.8, in:'flash', expr:'wow', word:'IT GETS WEIRDER', hits:[0.1], say:'But it gets *weirder*.'},
    {tpl:'board', dur:3.4, in:'slide', lines:['PLAN B:', 'BAN THE MUSIC', 'GO TO A SHRINE'], bigLine:0, underline:2,
      beats:[[0, 'talk'], [2.2, 'deadpan']],
      say:'They banned the music, and sent the dancers to a *shrine*.'},
    {tpl:'react', dur:2.0, in:'whip', expr:'confused', word:'RED SHOES?!', hits:[0.1], say:'In *red shoes*.'},
    {tpl:'think', dur:3.2, icon:'question', text:'WHY?', beats:[[0, 'think', 'chin'], [1.8, 'confused', 'chin']], say:'Moldy bread? Stress? Nobody *knows*.'},
    {tpl:'talk',  dur:2.4, in:'zoom', beats:[[0, 'talk', 'idle'], [1.2, 'smug', 'pointUp']], say:'Most experts say *mass hysteria*.'},
    {tpl:'frame', dur:3.0, icon:'calendar', iconOpt:{month:'JUL', day:1518}, label:'STILL A MYSTERY', say:'Five hundred years later, historians still *argue*.'},
    {tpl:'outro', dur:3.8, in:'zoom', question:'Would you have joined?', cta:'COMMENT BELOW!', say:'Would *you* have joined the dance? Comment below!'},
  ],
});
