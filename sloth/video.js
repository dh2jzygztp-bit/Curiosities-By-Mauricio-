// The sloth short: "most dangerous moment is going to the bathroom" (voice: take A, 48.67 s).
// Illustrated-documentary style (see ../Mauricio-New-Plantels/ESTILO_ILUSTRADO.md). Mauricio plays the explorer inside the scenes.
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: 'Sloths: the most dangerous moment',
  captionStyle: {one:true, y:1580, size:88, hot:'#F5C542'},
  captions: [
    [0.05, 5.1,  "Biologists followed sloths in *Costa Rica* and found their *most dangerous* moment is going"],
    [5.2,  6.6,  "to the *bathroom*."],
    [6.7,  11.4, "Once a *week*, a sloth leaves the safety of its tree and crawls down to the ground, just"],
    [11.45, 12.4, "to *poop*."],
    [12.5, 17.4, "I followed one for *seven days*, and today, it finally came *down*."],
    [17.5, 21.2, "On the ground, it can *barely move*, and the jungle knows it."],
    [21.3, 24.4, "*Jaguars*, harpy *eagles*, *anacondas*."],
    [24.5, 26.7, "So why would it *risk* that?"],
    [26.75, 30.3, "Biologists aren't sure, but the best *theory* is *insane*."],
    [30.45, 32.4, "*Moths* live in the sloth's fur."],
    [32.5, 36.3, "When it poops, they lay *eggs* in it, then fly right *back up*."],
    [36.4, 40.8, "Those moths help *algae* grow on the sloth, and the sloth *eats* the algae."],
    [40.9, 46.5, "It's *farming*, so every week, it risks its *life* for its moths and its *salad*."],
    [46.6, 48.6, "And next week, it'll do it *all again*."],
  ],
  shots: [
    // hook 0-6.66
    {tpl:'still', art:'slothFace',    dur:1.9,  motion:'in',   zoom:.2,  hits:[0.02]},
    {tpl:'still', art:'canopy',       dur:1.9,  in:'whip',  motion:'right', zoom:.16, beats:[[0,'talk','idle'],[.9,'happy','pointUp']]},
    {tpl:'still', art:'bathroomWarn', dur:2.86, in:'flash', motion:'out',  zoom:.2,  hits:[0.4, 1.3]},
    // once a week... to poop 6.66-12.44
    {tpl:'still', art:'descend',      dur:2.3,  in:'blur',  motion:'down', zoom:.14},
    {tpl:'still', art:'groundCrawl',  dur:2.2,  in:'whip',  motion:'in',   zoom:.2},
    {tpl:'still', art:'poop',         dur:1.28, in:'zoom',  motion:'in',   zoom:.18, hits:[0.3]},
    // I followed one for 7 days... came down 12.44-17.48
    {tpl:'still', art:'week',         dur:2.4,  in:'blur',  motion:'left', zoom:.12, beats:[[0,'talk','present'],[1.2,'happy','pointUp']]},
    {tpl:'still', art:'touchdown',    dur:2.64, in:'flash', motion:'out',  zoom:.2,  hits:[0.2]},
    // on the ground... 17.48-21.28
    {tpl:'still', art:'groundCrawl',  dur:1.9,  in:'whip',  motion:'out',  zoom:.18, seed:3},
    {tpl:'still', art:'eyes',         dur:1.9,  in:'blur',  motion:'in',   zoom:.22},
    // the three killers 21.28-24.48
    {tpl:'still', art:'jaguar',       dur:1.1,  in:'flash', motion:'in',   zoom:.18, hits:[0.05]},
    {tpl:'still', art:'harpy',        dur:1.05, in:'whip',  motion:'in',   zoom:.16, hits:[0.05]},
    {tpl:'still', art:'anaconda',     dur:1.05, in:'whip',  motion:'up',   zoom:.16, hits:[0.05]},
    // why would it risk that? 24.48-26.72
    {tpl:'still', art:'whyNot',       dur:2.24, in:'zoom',  motion:'in',   zoom:.16, beats:[[0,'think','chin'],[1.2,'think','chin']]},
    // best theory is insane 26.72-30.40
    {tpl:'still', art:'theory',       dur:3.68, in:'flash', motion:'in',   zoom:.2,  hits:[0.3], beats:[[0,'starstruck','pointUp'],[1.8,'happy','present']]},
    // moths live in the fur 30.40-32.44
    {tpl:'still', art:'fur',          dur:2.04, in:'blur',  motion:'right', zoom:.2},
    // lay eggs, fly back 32.44-36.36
    {tpl:'still', art:'mothsLay',     dur:2.0,  in:'whip',  motion:'down', zoom:.14, mode:'down'},
    {tpl:'still', art:'mothsLay',     dur:1.92, in:'blur',  motion:'up',   zoom:.14, mode:'up'},
    // algae 36.36-40.84
    {tpl:'still', art:'algae',        dur:2.2,  in:'zoom',  motion:'in',   zoom:.16},
    {tpl:'still', art:'eatAlgae',     dur:2.28, in:'blur',  motion:'out',  zoom:.18},
    // farming / life for moths and salad 40.84-46.6
    {tpl:'still', art:'farm',         dur:2.0,  in:'flash', motion:'in',   zoom:.14, hits:[0.1], beats:[[0,'happy','idle']]},
    {tpl:'still', art:'risk',         dur:2.1,  in:'whip',  motion:'out',  zoom:.14},
    {tpl:'still', art:'salad',        dur:1.66, in:'blur',  motion:'in',   zoom:.16},
    // next week it does it all again 46.6-48.67
    {tpl:'still', art:'dusk',         dur:2.07, in:'blur',  motion:'up',   zoom:.14, stat:'NEXT WEEK', statY:250, statAt:.5},
  ],
});
