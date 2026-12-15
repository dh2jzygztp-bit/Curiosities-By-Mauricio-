// Horse short v2: every shot illustrates what the voice says (drawn scenes from animals.js), one-word captions.
// Voice lines start at 0 / 2.59 / 6.14 / 11.21 / 15.96 / 18.65 / 21.81 s (see narration.txt).
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: "The animal that can't throw up (horse) v2",
  captionStyle: {one:true, y:1400, size:92, hot:'#F5C542'},
  captions: [
    [0.05, 2.5,   "A horse *can't throw up*. Ever."],
    [2.64, 6.05,  "Sounds *lucky*... until it eats something *bad*."],
    [6.2,  11.1,  "Its stomach has a *one-way valve*, so whatever goes in can *never* come back out."],
    [11.26, 15.85, "That's why a simple *belly ache*, called *colic*, can turn *deadly* fast."],
    [16.0, 18.55, "It's one of the *biggest killers* of horses."],
    [18.7, 21.7,  "Meanwhile, you *throw up* after one bad burrito."],
    [21.86, 24.0, "*Lucky*... or a *curse*?"],
  ],
  shots: [
    {tpl:'still', art:'horseHead', dur:1.3,  motion:'in', zoom:.12},
    {tpl:'still', art:'noVomit',   dur:1.29, in:'blur', motion:'out', zoom:.12, hits:[0.5]},
    {tpl:'still', art:'grazing',   dur:1.7,  in:'blur', motion:'in', zoom:.1},
    {tpl:'still', art:'badFood',   dur:1.85, in:'blur', motion:'in', zoom:.12},
    {tpl:'still', art:'cutaway',   dur:2.2,  in:'blur', motion:'left', zoom:.1},
    {tpl:'still', art:'valve',     dur:2.87, in:'blur', motion:'in', zoom:.1},
    {tpl:'still', art:'colic',     dur:2.4,  in:'blur', motion:'right', zoom:.1},
    {tpl:'still', art:'clock',     dur:2.35, in:'flash', motion:'in', zoom:.08},
    {tpl:'still', art:'skull',     dur:2.69, in:'blur', motion:'out', zoom:.12},
    {tpl:'still', art:'burrito',   dur:1.5,  in:'blur', motion:'in', zoom:.1},
    {tpl:'react', bg:{type:'art', name:'burrito', dim:.35}, lines:'rgba(255,255,255,.1)', dur:1.66, in:'whip', expr:'disgust', word:'BAD BURRITO', wordY:260, capY:1500},
    {tpl:'outro', bg:{type:'art', name:'dawn', dim:.15}, dur:2.27, in:'zoom', question:'Lucky... or a curse?', options:[['LUCKY','#2FB344'],['CURSE','#E03131']], cta:'FOLLOW FOR DAILY ANIMALS'},
  ],
});
