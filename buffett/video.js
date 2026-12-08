// The life and death of Warren Buffett, told in the second person ("You are Warren Buffett").
// Facts: born 1930 in Omaha; first stock at 11; took over Berkshire Hathaway 1965; same house since 1958;
// stepped down as CEO end of 2025 (Greg Abel); died 1 Dec 2026 at 96, about $158B net worth (Bloomberg).
// Preview: open ../Mauricio-New-Plantels/player.html?v=../buffett/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../buffett/video.js
VIDEO({
  title: 'You Are Warren Buffett',
  // voice: 'voice.mp3',      // add these two once the voiceover is recorded (see README.md)
  // env:   'voice_env.js',
  // captions: [...],         // paste the phrase timings printed by tools/voice.py, then make the shot durations match
  shots: [
    {tpl:'title', dur:3.0, lines:['YOU ARE', 'WARREN', 'BUFFETT'], say:'You are *Warren Buffett*.'},
    {tpl:'year',  dur:3.2, in:'flash', from:1900, to:1930, plain:true, icon:'flag', label:'OMAHA, NEBRASKA', say:'It\'s *1930*|nineteenthirty. You are born in Omaha, Nebraska.'},
    {tpl:'talk',  dur:3.0, in:'whip', icon:'money', iconAt:.8, iconPos:[220, 420],
      beats:[[0, 'talk', 'idle'], [.9, 'wow', 'pointUp'], [2.0, 'smug', 'thumbs']],
      say:'At *eleven*, you buy your first stock.'},
    {tpl:'think', dur:3.4, icon:'money', text:'EVERY DOLLAR', beats:[[0, 'think', 'chin'], [2.0, 'smug', 'chin']], say:'You deliver newspapers and save every *dollar*.'},
    {tpl:'board', dur:4.4, in:'slide', lines:['1965:', 'BERKSHIRE', 'HATHAWAY', 'A DYING TEXTILE MILL'], bigLine:1, underline:3,
      beats:[[0, 'talk'], [3.0, 'smug']],
      say:'In *1965*|nineteensixtyfive you take over a dying textile mill: Berkshire Hathaway.'},
    {tpl:'react', dur:2.2, in:'flash', expr:'starstruck', word:'BILLIONS!', say:'And it makes you *billions*.'},
    {tpl:'title', dur:3.6, in:'zoom', lines:['YOUR WEALTH', 'AFTER AGE 50:', '99%'], say:'*99%* of your wealth comes after you turn *50*.'},
    {tpl:'think', dur:3.6, icon:'clock', text:'PATIENCE', beats:[[0, 'think', 'chin'], [1.4, 'smug', 'thumbs']], say:'Your secret? *Patience.* Buy great companies and hold *forever*.'},
    {tpl:'nope',  dur:3.2, in:'whip', claim:'GIANT MANSION', icon:'crown', stamp:'NOPE!', say:'A mansion? *Nope.* The same house since *1958*|nineteenfiftyeight.'},
    {tpl:'talk',  dur:2.8, in:'blur', beats:[[0, 'talk', 'idle'], [1.2, 'smug', 'present']], say:'Breakfast? A *$3*|threedollar McDonald\'s.'},
    {tpl:'talk',  dur:3.4, icon:'globe', iconAt:.8, iconPos:[220, 420],
      beats:[[0, 'talk', 'idle'], [1.0, 'calm', 'presentLeft'], [2.3, 'happy', 'thumbs']],
      say:'And you promise to give away *almost everything*.'},
    {tpl:'year',  dur:4.0, in:'iris', from:2000, to:2025, plain:true, icon:'check', label:'HANDS OVER BERKSHIRE', say:'At the end of *2025*|twentytwentyfive, you hand Berkshire to Greg Abel.'},
    {tpl:'talk',  dur:3.6, in:'blur', icon:'calendar', iconOpt:{month:'DEC', day:1}, iconAt:.5, iconPos:[220, 420],
      beats:[[0, 'sad', 'idle'], [2.0, 'calm', 'idle']],
      say:'On *December 1st*, 2026, you pass away at *96*.'},
    {tpl:'frame', dur:3.0, icon:'crown', label:'THE ORACLE OF OMAHA', say:'The *Oracle of Omaha*. Worth *158 billion* dollars.'},
    {tpl:'outro', dur:4.2, in:'zoom', question:'What will you be remembered for?', cta:'COMMENT BELOW!', say:'Rich is a number. What will *you* be remembered for?'},
  ],
});
