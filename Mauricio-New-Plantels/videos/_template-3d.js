// Starter for a NEW video in the "3D Rick" style (pond template). Copy to ../my-video/video.js and edit.
// Read docs/ESTILO-3D-RICK.md first: the hero is ALWAYS fully in frame, no transition during an action, water with ripples, lush scenery.
// Review:  node tools/review.js ../my-video/video.js out/rev   ·   node tools/qa.js ../my-video/video.js 0.2   ·   node tools/build.js ../my-video/video.js --workers 4
const MZ = 12.4;                                                   // Mauricio stands on the dock (z≈12.4, floor y .14)
const mau  = (x, beats, o = {}) => ({t:'mau', x, z:o.z ?? MZ, s:1, beats, base:.14, ...o});
const hero = (x, z, o = {}) => ({t:'turtle', kind:'slider', x, z, s:1, swim:true, y:.05, ...o});   // in the water (keep z ≤ 7.6 when the camera is behind the dock)
const onDock = (x, z, o = {}) => ({t:'turtle', kind:'slider', x, z, base:.15, s:.7, ...o});
VIDEO({
  title: 'My 3D video',
  total: 6,                       // = voice length in seconds
  noFade: true,                   // no black first frame (the hook starts at full picture)
  // voice: 'voice.mp3', env: 'voice_env.js',
  captionStyle: {mode:'ricks'},
  captions: [[0.1, 2.0, 'Hook line, full sentence.'], [2.3, 4.0, 'Second line.'], [4.2, 5.9, 'Punchline.']],
  shots: [
    // 1 HOOK — whole hero, big, then a fast zoom-out that reveals Mauricio (no fade on the first shot)
    {tpl:'pond', dur:1.6, cam:[[0, [.15, .3, 14.0], [.15, .2, 13.1], 30], [.65, [.1, .8, 15.4], [.08, .8, 12.7], 44], [1.6, [.05, 1.0, 16.6], [.1, .85, 12.6], 48]], punch:[0], shake:[0],
     things:[mau(0, [[0, 'smug', 'hips', 'relax'], [1, 'happy', 'relax', 'wave']], {z:12.2, fit:false}), {t:'turtle', kind:'baby', x:.15, z:13.1, base:.15, s:.2}],
     sfx:[[0, 'hit', .9], [.02, 'whoosh', .7]]},
    // 2 ACTION — a splash: throw lands at 0.9 s and the shot keeps running ≥ 0.95 s with the hero swimming (never cut during the action)
    {tpl:'pond', dur:2.0, in:'cut', cam:[[0, [-2.2, 1.5, 16.8], [.3, 1.3, 11], 46], [.5, [-1.0, 1.5, 14.0], [.7, 1.0, 9], 44], [.9, [.9, 1.0, 10.8], [-.6, .2, 6.9], 40], [2.0, [1.3, .8, 9.6], [-.4, .15, 5.9], 38]],
     things:[mau(-.2, [[0, 'determined', 'fwd', 'fwd'], [.7, 'smug', 'hips', 'hips']], {fit:false}),
             {t:'turtle', kind:'slider', x:.35, z:12.2, base:1.2, baseTo:-.12, s:.7, to:[-.7, 6.5], at:.15, toDur:.75, lin:true, arc:1.8, spin:4, until:.9},
             hero(-.7, 6.5, {to:[-.1, 5.5], at:.9, toDur:1.1, s:.8, at0:.9})],
     splash:[[.9, -.7, -.12, 6.5, 2.2]], rip:[[.9, -.7, 6.5, 1.4]], shake:[.9], sfx:[[.12, 'whoosh', .8], [.9, 'splash', 1]]},
    // 3 PUNCHLINE — Mauricio deadpan, hero at his feet, slow push-in, hard cut at the end
    {tpl:'pond', dur:2.4, in:'cut', cam:[[0, [.1, 1.0, 16.0], [.15, .95, 12.5], 40], [2.4, [.1, 1.05, 14.8], [.15, 1.0, 12.5], 35]],
     things:[mau(-.45, [[0, 'smug', 'hips', 'hips'], [1, 'nope', 'hips', 'hips']], {z:12.3}), onDock(.7, 13.0, {s:1.0})], sfx:[[.3, 'tick', .8]]},
  ],
});
