// Pilot: "still" style (one cinematic picture per shot) + Mauricio reactions.
// Put pictures in ../axolotl/pics/ and set `img:'pics/NAME.jpg'` on each still shot (vertical 9:16 works best).
// Without a picture, the shot draws a deep-water placeholder so it still renders.
VIDEO({
  voice:'voice.mp3', env:'voice_env.js',
  title: 'The animal that never grows up (axolotl)',
  shots: [
    {tpl:'still', capY:1450, img:'pics/s1.jpg', dur:5.07, motion:'in', word:'NEVER GROWS UP', wordColor:'#FFE14D', hits:[0.1], tint:'rgba(0,40,60,.2)',
      say:'This animal *never grows up*... and it can regrow its own *heart*.'},
    {tpl:'react', bg:{type:'image', src:'pics/s1.jpg', blur:14, dim:.45}, lines:'rgba(255,255,255,.18)', dur:1.49, in:'flash', expr:'shock', word:'WAIT, WHAT?', say:'Meet the *axolotl*.'},
    {tpl:'still', capY:1450, img:'pics/s2.jpg', dur:4.44, in:'zoom', motion:'out', stat:'BABY FOREVER', statSize:130, statY:560, mau:true, narr:'wow',
      say:'It stays a *baby* its whole life. Scientists call it *neoteny*.'},
    {tpl:'still', capY:1450, img:'pics/s3.jpg', dur:2.93, in:'whip', motion:'left', bg:{type:'deep'}, seed:3,
      say:'It keeps its *gills* and never leaves the water.'},
    {tpl:'still', capY:1450, img:'pics/s4.jpg', dur:4.52, in:'flash', motion:'right', word:'LOST A LEG?', wordColor:'#FF6B6B', hits:[1.6], stat:'GROWS BACK', statAt:1.8,
      say:'Lose a leg? It *grows back*. Bones, nerves, *everything*.'},
    {tpl:'talk', bg:{type:'image', src:'pics/s3.jpg', blur:14, dim:.45}, dur:2.35, in:'whip', beats:[[0, 'talk', 'idle'], [1.0, 'wow', 'pointUp'], [2.2, 'starstruck', 'cheeks']], icon:'bulb', iconAt:1,
      say:'Even parts of its *brain* and *heart*.'},
    {tpl:'still', capY:1450, img:'pics/s5.jpg', dur:4.99, in:'slide', motion:'down', stat:'1 LAKE', statSize:200, tint:'rgba(20,10,0,.3)', mau:true, narr:'think',
      say:'But in the wild, it lives in *just one place*: a lake in Mexico City.'},
    {tpl:'still', capY:1450, img:'pics/s6.jpg', dur:2.12, in:'blur', motion:'in', word:'ENDANGERED', wordColor:'#FF4D4D', tint:'rgba(60,0,0,.35)', hits:[0.3],
      say:'And it is *critically endangered*.'},
    {tpl:'react', bg:{type:'image', src:'pics/s6.jpg', blur:14, dim:.45}, lines:'rgba(255,255,255,.12)', dur:3.79, in:'zoom', expr:'sad', word:'IRONIC...', say:'The animal that can *fix anything*... can\'t fix *that*.'},
    {tpl:'outro', bg:{type:'image', src:'pics/s2.jpg', blur:14, dim:.45}, dur:2.2, in:'zoom', question:'Would you save it?', options:[['YES','#2FB344'],['NO','#E03131']], cta:'FOLLOW FOR DAILY ANIMALS', say:'Would you *save it*?'},

  ],
});
