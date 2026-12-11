// Starter script for a new Mauricio video. Copy this file to ../my-new-video/video.js and edit.
// Preview:  open player.html?v=../my-new-video/video.js in Chrome (click = play/pause, drag = scrub)
// Build:    node tools/build.js ../my-new-video/video.js   →  ../my-new-video/out/my-new-video.mp4
//
// Tips that make it feel like the fast cartoon-explainer style:
//   • a new shot every 2–4 s, and a new pose/expression ("beats") about every second
//   • one *red* keyword per caption line
//   • use `react` shots (1.5–2 s) right after a surprising fact
//   • the tall Mauricio (big head, long legs, boots): VIDEO({style:'tall'}) for the full-body shots, or the `hero`, `walk` and `present` shots (see the README)
VIDEO({
  title: 'My video',
  // voice: 'voice.mp3',       // the voiceover (ElevenLabs etc.) — paths are relative to this file
  // env:   'voice_env.js',    // made by: python3 tools/voice.py voice.mp3 voice_env.js
  // captions: [[0.00, 2.10, 'Did you know...'], ...],   // exact timings from tools/voice.py (else each shot's `say` is used)
  shots: [
    {tpl:'title', lines:['A BIG', 'TITLE', '1999'], say:'Hook sentence with a *keyword*.'},
    {tpl:'react', in:'flash', expr:'shock', word:'WHAT?!', say:'Surprise *line*.'},
    {tpl:'talk', in:'whip', beats:[[0, 'talk', 'idle'], [1.2, 'wow', 'pointUp']], say:'Explain the *main* idea here.'},
    {tpl:'think', icon:'bulb', text:'THE IDEA', say:'What did they think?'},
    {tpl:'nope', claim:'THE IDEA', stamp:'WRONG!', say:'*Nope.*'},
    {tpl:'outro', in:'zoom', question:'What would you do?', cta:'COMMENT BELOW!', say:'What would *you* do?'},
  ],
});
