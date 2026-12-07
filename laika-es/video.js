// Laika (1957): the dog Khrushchev sent to space with no way back.
// Voice: ElevenLabs "Orozco" (Spanish, Colombian), timings from its word timestamps.
// Preview: open ../Mauricio-New-Plantels/player.html?v=../laika/video.js
// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../laika/video.js
const NARR = {narrX:925, narrY:1730};   // Mauricio's corner badge, bottom-right (clear of the captions)
VIDEO({
  title: 'Laika: el perro que nunca volvió',
  voice: 'voice.mp3',
  env:   'voice_env.js',
  total: 48.8,
  captions: [
    [0.00, 2.24, 'Él mandó un *perro* al espacio...'],
    [2.28, 4.16, 'sabiendo que *nunca* iba a volver.'],
    [4.72, 8.00, 'Es Nikita *Jrushchov*, el líder de la Unión Soviética.'],
    [8.32, 11.68, 'En 1957|milnovecientoscincuentaysiete quería *presumirle* al mundo,'],
    [11.72, 15.36, 'y exigió otro lanzamiento para el aniversario de la *Revolución*...'],
    [15.44, 16.72, '...en menos de *un* *mes*.'],
    [17.04, 20.48, 'La elegida fue *Laika*, una perrita callejera de Moscú.'],
    [20.52, 22.72, 'La nave se armó a toda *prisa*...'],
    [22.76, 24.40, 'y no tenía forma de *regresar*.'],
    [24.80, 28.80, 'Los soviéticos dijeron que vivió *varios* *días* y que murió sin sufrir.'],
    [28.91, 29.68, '*Mentira.*'],
    [29.72, 31.76, 'En 2002|dosmildos se supo la *verdad*:'],
    [31.84, 34.08, 'Laika murió a las *pocas* *horas*...'],
    [34.12, 35.04, 'por el *calor*.'],
    [35.07, 38.48, 'Y la nave siguió dando vueltas a la Tierra *cinco* *meses*...'],
    [38.56, 39.68, 'con ella *adentro*.'],
    [39.72, 42.40, 'Años después, uno de sus *científicos* admitió:'],
    [42.48, 45.68, '“No aprendimos lo suficiente para justificar su *muerte”.*'],
    [45.73, 48.08, '¿Valió la *pena?* Déjamelo en los comentarios.'],
  ],
  shots: [
    // HOOK: Khrushchev points, the rocket with Laika takes off
    {tpl:'scene', dur:2.26, bg:{type:'night', moon:false}, narrator:false, capY:1560, hits:[0],
      cast:[{who:'khrushchev', x:330, y:1800, s:1.55, expr:'determined', armL:'hips', armR:'pointHi', label:'ÉL'}],
      props:[{icon:'rocket', x:790, y:1250, s:1.5, to:[790, 520], moveAt:.25, moveDur:1.8, ease:'in', wobble:.03},
             {icon:'dog', x:790, y:1196, s:.3, to:[790, 466], moveAt:.25, moveDur:1.8, ease:'in', opt:{helmet:true}}]},
    {tpl:'react', dur:2.24, in:'flash', expr:'shock', word:'¡SIN REGRESO!', icon:'dog', iconOpt:{helmet:true, sad:true}, iconScale:.62, iconPos:[830, 560]},
    // who he is
    {tpl:'scene', dur:3.7, in:'whip', bg:{type:'sunburst', a:'#E03131', b:'#B02525', spin:.2}, ...NARR, capY:560,
      name:'NIKITA JRUSHCHOV', nameY:300, nameSize:92,
      cast:[{who:'khrushchev', x:540, y:1880, s:1.95, expr:'determined', armL:'hips', armR:'hips', beats:[[0, 'determined', 'hips', 'hips'], [1.7, 'haha', 'hips', 'wave']]}],
      props:[{icon:'flag', x:880, y:820, s:.8, at:.4, opt:{color:'#E03131'}}]},
    {tpl:'year', dur:3.5, in:'zoom', from:1900, to:1957, plain:true, roll:1.4, icon:'globe', label:'QUERÍA PRESUMIR', beats:[[0, 'wow', 'pointUp'], [2.2, 'smug', 'thumbs']]},
    // the order: a launch for the anniversary, in under a month
    {tpl:'scene', dur:5.14, in:'slide', bg:{type:'dots', color:'#C92A2A', dot:'rgba(0,0,0,.14)'}, ...NARR, capY:1480,
      cast:[{who:'khrushchev', x:340, y:1880, s:1.6, expr:'angry', shout:true, armL:'fist', armR:'pointHi', beats:[[0, 'angry', 'fist', 'pointHi'], [2.6, 'determined', 'hips', 'point']]}],
      props:[{icon:'calendar', x:780, y:720, s:1.15, at:.3, wobble:.04, opt:{month:'NOV', day:7}},
             {icon:'rocket', x:780, y:1080, s:.55, at:1.9, bob:10}],
      stamp:'¡1 MES!', stampAt:3.72, stampX:740, stampY:640, stampSize:130},
    // Laika
    {tpl:'scene', dur:3.66, in:'iris', bg:{type:'sunburst', a:'#FFD8A8', b:'#FFC078', spin:.15}, ...NARR, capY:1430,
      name:'LAIKA', nameAt:1.0, nameY:290, nameSize:130,
      props:[{icon:'dog', x:540, y:860, s:2.4, at:.05, bob:8}]},
    // built in a rush, no way back
    {tpl:'scene', dur:4.1, in:'whip', bg:{type:'paper', color:'#1F4E8C', line:'rgba(255,255,255,.16)'}, ...NARR, capY:1430,
      word:'¡A TODA PRISA!', wordAt:.6, wordY:300,
      props:[{icon:'sputnik', x:560, y:830, s:1.5, at:.05, wobble:.04}, {icon:'clock', x:200, y:560, s:.6, at:.3}],
      stamp:'SIN REGRESO', stampAt:2.35, stampY:860, stampSize:120},
    // the official story...
    {tpl:'think', dur:4.0, icon:'dog', text:'VIVIÓ VARIOS DÍAS', beats:[[0, 'think', 'chin'], [2.4, 'suspicious', 'chin']]},
    {tpl:'nope', dur:1.1, claim:'VIVIÓ VARIOS DÍAS', icon:'dog', stamp:'¡MENTIRA!', stampAt:.32},
    {tpl:'year', dur:2.1, in:'blur', from:1957, to:2002, plain:true, roll:.9, icon:'book', label:'SE SUPO LA VERDAD', beats:[[0, 'wow', 'pointUp']]},
    // ...and the truth
    {tpl:'scene', dur:2.3, in:'flash', bg:{type:'night', moon:false}, ...NARR, capY:1430, tint:'rgba(120,0,0,.18)',
      word:'POCAS HORAS', wordAt:1.0, wordY:300,
      props:[{icon:'dog', x:540, y:860, s:1.7, bob:8, opt:{helmet:true, sad:true}}, {icon:'clock', x:870, y:560, s:.7, at:.3}]},
    {tpl:'react', dur:.97, expr:'cry', bg:{type:'sunburst', a:'#FF922B', b:'#E8590C', spin:.6}, word:'¡CALOR!', icon:'thermometer', iconOpt:{level:1}, iconScale:.7, iconPos:[850, 560]},
    {tpl:'scene', dur:3.45, in:'zoom', bg:{type:'night', moon:false}, ...NARR, capY:1450,
      word:'5 MESES', wordAt:2.35, wordY:300,
      props:[{icon:'globe', x:540, y:860, s:1.9}, {icon:'sputnik', s:.42, orbit:[540, 860, 380, 130, 2.2], phase:-1.2}]},
    {tpl:'react', dur:1.2, expr:'cry', bg:{type:'sunburst', a:'#74C0FC', b:'#4DABF7', spin:.3}, icon:'dog', iconOpt:{helmet:true, sad:true}, iconScale:.62, iconPos:[830, 560]},
    // the scientist's regret
    {tpl:'talk', dur:2.72, in:'slide', bg:{type:'dots', color:'#364FC7'}, icon:'book', iconAt:.8, iconPos:[220, 420],
      beats:[[0, 'talk', 'idle'], [1.3, 'calm', 'hold']]},
    {tpl:'board', dur:3.28, lines:['“NO APRENDIMOS', 'LO SUFICIENTE', 'PARA JUSTIFICAR', 'SU MUERTE”', '— OLEG GAZENKO, 1998'], lineAt:.05, stagger:.55, underline:3,
      beats:[[0, 'calm'], [2.2, 'sad']]},
    {tpl:'outro', dur:3.08, in:'zoom', question:'¿Valió la pena?', options:[['SÍ', '#2FB344'], ['NO', '#E03131']], cta:'DÉJAMELO EN LOS COMENTARIOS'},
  ],
});
