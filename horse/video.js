// Horse short: "still" shots (AI pictures) + Mauricio reactions over the same pictures. Voice: Liam.
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: "The animal that can't throw up (horse)",
  shots: [
    {tpl:'still', capY:1450, img:'pics/s1.jpg', dur:2.59, motion:'in', word:"CAN'T THROW UP", hits:[0.1], tint:'rgba(0,0,0,.15)',
      say:"A horse *can't throw up*. Ever."},
    {tpl:'still', capY:1450, img:'pics/s2.jpg', dur:3.55, in:'zoom', motion:'out', mau:true, narr:'smug',
      say:'Sounds *lucky*... until it eats something *bad*.'},
    {tpl:'talk', bg:{type:'image', src:'pics/s2.jpg', blur:14, dim:.45}, dur:5.07, in:'whip', icon:'warning', iconAt:1.2,
      beats:[[0, 'talk', 'idle'], [1.4, 'wow', 'pointUp'], [3.4, 'shock', 'fists']],
      say:'Its stomach has a *one-way valve*, so whatever goes in can *never come back out*.'},
    {tpl:'still', capY:1450, img:'pics/s3.jpg', dur:4.75, in:'flash', motion:'right', word:'COLIC', wordColor:'#FF6B6B', hits:[0.2], stat:'DEADLY', statAt:2.2, statY:700, tint:'rgba(0,0,30,.2)',
      say:"That's why a simple *belly ache*, called colic, can turn *deadly fast*."},
    {tpl:'react', bg:{type:'image', src:'pics/s3.jpg', blur:14, dim:.5}, lines:'rgba(255,255,255,.12)', dur:2.69, in:'zoom', expr:'sad', word:'OH NO...',
      say:"It's one of the *biggest killers* of horses."},
    {tpl:'react', bg:{type:'image', src:'pics/s1.jpg', blur:14, dim:.5}, lines:'rgba(255,255,255,.12)', dur:3.16, in:'whip', expr:'smug', word:'BAD BURRITO',
      say:'Meanwhile, you *throw up* after one bad burrito.'},
    {tpl:'outro', bg:{type:'image', src:'pics/s4.jpg', blur:10, dim:.35}, dur:2.27, in:'zoom', question:'Lucky... or a curse?', options:[['LUCKY','#2FB344'],['CURSE','#E03131']], cta:'FOLLOW FOR DAILY ANIMALS',
      say:'*Lucky*... or a *curse*?'},
  ],
});
