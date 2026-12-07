// Test short (10 s): Mauricio fries an egg on the ground in Death Valley.
// Style learned from Ricks Clips (see ../investigacion/): 2D character in a 3D world, continuous camera,
// a shot every ~1.5-2.3 s joined by quick fades, one-three word captions, a second character who reacts.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../death-valley-egg/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../death-valley-egg/video.js
VIDEO({
  title: 'The Egg in Death Valley',
  total: 10,
  captionStyle: {mode:'ricks'},
  captions: [
    [0.15, 2.35, 'Death Valley once hit 134 degrees.'],
    [2.55, 4.6, 'So I cracked an egg on the ground.'],
    [4.85, 6.6, 'Ten seconds later...'],
    [7.65, 8.7, 'breakfast.'],
  ],
  shots: [
    // 1 — hook: he walks toward camera in the sun, low angle
    {tpl:'world', dur:2.2, cam:[[0, [2.0, .38, 6.6], [0, 1.0, -1], 46], [1.1, [1.2, .5, 4.6], [0, 1.1, 0], 42], [2.2, [.6, .75, 3.4], [0, 1.2, 0], 38]],
     mau:{x:-.6, z:-4.5, to:[0, 0], toDur:1.9, beats:[[0, 'nervous', 'hips', 'relax'], [1.0, 'suspicious', 'hips', 'chin'], [1.8, 'smug', 'hips', 'fwd']]}, dof:{focus:.55, band:.3, blur:6}, sfx:[[0, 'wind', .7]]},
    // 2 — crane down; the ranger watches, doubtful; he lets the egg go
    {tpl:'world', dur:2.3, in:'fade', cam:[[0, [-2.6, 3.3, 5.6], [0, 1.0, 0], 46], [1.1, [-1.5, 1.4, 3.8], [.1, .9, .2], 40], [2.3, [-.5, .5, 2.4], [.25, .3, .6], 36]],
     mau:{beats:[[0, 'smug', 'down', 'fwd'], [.7, 'talk', 'hips', 'fwd'], [1.5, 'smug', 'down', 'fwd'], [1.8, 'smug', 'down', 'relax']]},
     extras:[{who:'ranger', x:-1.9, z:-.8, s:1, beats:[[0, 'huh', 'hips', 'hips'], [1.4, 'no', 'fist', 'hips']]}], egg:{hold:true, at:1.7, fall:.45, fryAfter:.6},
     sfx:[[.1, 'whoosh', .6]]},
    // 3 — macro: the egg lands and spreads
    {tpl:'world', dur:1.9, in:'fade', cam:[[0, [.45, .26, 1.7], [.3, .05, .7], 36], [.95, [.3, .2, 1.3], [.33, .03, .74], 34], [1.9, [.15, .17, 1.05], [.34, .03, .75], 32]],
     mau:{x:-.5, z:-1.2, beats:[[0, 'deadpan', 'down', 'down'], [1.0, 'wow', 'down', 'chin']]}, egg:{at:-.45, fall:.45, fryAfter:.5, fryDur:2.6}, dof:{focus:.63, band:.12, blur:16}, shimmer:1.6,
     sfx:[[.0, 'crack', .9], [.12, 'sizzle', .55]]},
    // 4 — extreme macro: it fries
    {tpl:'world', dur:1.4, in:'fade', cam:[[0, [-.1, .15, .98], [.34, .03, .75], 30], [1.4, [.2, .12, 1.0], [.34, .035, .75], 28]],
     mau:{hide:true}, egg:{at:-2.2, fall:.45, fryAfter:.5, fryDur:2.6}, dof:{focus:.6, band:.1, blur:18}, shimmer:1.8, sfx:[[.0, 'sizzle', .7]], bloom:1.3},
    // 5 — cutaway: the ranger can't believe it (deadpan)
    {tpl:'world', dur:1.2, in:'fade', cam:[[0, [-.4, .75, 3.3], [-1.4, 1.2, -.4], 36], [1.2, [-.7, .85, 2.7], [-1.45, 1.25, -.4], 32]],
     mau:{hide:true}, extras:[{who:'ranger', x:-1.5, z:-.4, s:1, beats:[[0, 'nope', 'down', 'down'], [.7, 'nope', 'hips', 'chin']]}], thermo:false, sfx:[[.05, 'tick', .8]]},
    // 6 — breakfast, deadpan stare at the lens
    {tpl:'world', dur:1.3, in:'fade', cam:[[0, [.9, .5, 3.4], [0, 1.15, 0], 40], [1.3, [.35, .65, 2.6], [0, 1.25, 0], 36]],
     mau:{prop:'plate', beats:[[0, 'smug', 'present', 'fwd'], [.45, 'deadpan', 'present', 'fwd']]}, extras:[{who:'ranger', x:-1.6, z:-.5, s:.95, beats:[[0, 'nope', 'down', 'down']]}], thermo:false, sfx:[[.05, 'ding', .8]]},
  ],
});
