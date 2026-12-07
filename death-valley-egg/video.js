// Test short (10 s): Mauricio fries an egg on the ground in Death Valley.
// Style learned from Ricks Clips (see ../investigacion/): 2D character in a 3D world, continuous camera,
// a shot every ~2.3 s joined by quick fades, one-two word captions.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../death-valley-egg/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../death-valley-egg/video.js
VIDEO({
  title: 'The Egg in Death Valley',
  total: 10,
  captionStyle: {mode:'ricks'},
  captions: [
    [0.15, 2.45, 'Death Valley once hit 134 degrees.'],
    [2.65, 4.95, 'So I cracked an egg on the ground.'],
    [5.2, 7.0, 'Ten seconds later...'],
    [7.55, 8.55, 'breakfast.'],
  ],
  shots: [
    // 1 — low angle, sweating in the sun
    {tpl:'world', dur:2.5, cam:[[0, [1.7, .42, 5.6], [0, 1.0, 0], 44], [1.25, [1.0, .55, 4.2], [0, 1.15, 0], 40], [2.5, [.5, .7, 3.5], [0, 1.2, 0], 38]],
     mau:{beats:[[0, 'nervous', 'hips', 'down'], [1.3, 'suspicious', 'hips', 'chin']]}, sfx:[[0, 'wind', .7]]},
    // 2 — crane down, he lifts the egg and lets it go
    {tpl:'world', dur:2.5, in:'fade', cam:[[0, [-2.4, 3.4, 5.8], [0, 1.0, 0], 46], [1.2, [-1.4, 1.5, 3.9], [.15, .9, .2], 40], [2.5, [-.5, .55, 2.5], [.25, .35, .6], 38]],
     mau:{beats:[[0, 'smug', 'down', 'fwd'], [1.5, 'talk', 'down', 'fwd'], [1.95, 'smug', 'down', 'relax']]}, egg:{hold:true, at:1.95, fall:.45, fryAfter:.6},
     sfx:[[.1, 'whoosh', .6]]},
    // 3 — macro: the egg lands and spreads
    {tpl:'world', dur:2.2, in:'fade', cam:[[0, [.45, .26, 1.7], [.3, .05, .7], 36], [1.1, [.3, .2, 1.3], [.33, .03, .74], 34], [2.2, [.15, .17, 1.05], [.34, .03, .75], 32]],
     mau:{x:-.5, z:-1.2, beats:[[0, 'deadpan', 'down', 'down'], [1.2, 'wow', 'down', 'chin']]}, egg:{at:-.5 + .0, fall:.45, fryAfter:.5, fryDur:2.6}, sfx:[[.0, 'crack', .9], [.12, 'sizzle', .55]]},
    // 4 — extreme macro: it fries
    {tpl:'world', dur:1.6, in:'fade', cam:[[0, [-.1, .15, .98], [.34, .03, .75], 30], [1.6, [.2, .12, 1.0], [.34, .035, .75], 28]],
     mau:{hide:true}, egg:{at:-2.2, fall:.45, fryAfter:.5, fryDur:2.6}, sfx:[[.0, 'sizzle', .7]], bloom:1.3},
    // 5 — breakfast
    {tpl:'world', dur:1.7, in:'fade', cam:[[0, [.9, .5, 3.4], [0, 1.15, 0], 40], [1.7, [.35, .65, 2.7], [0, 1.25, 0], 36]],
     mau:{prop:'plate', beats:[[0, 'smug', 'present', 'fwd'], [.5, 'deadpan', 'present', 'fwd']]}, thermo:false, sfx:[[.05, 'ding', .8]]},
  ],
});
