# 8 Bugs That Crawl on You While You Sleep (video largo, guion del 28 dic 2026)

**Estado (28 dic): terminado.** 483 segundos (8:03), 181 planos, horizontal. El usuario aprobó la idea ("Escribir el guion"), pidió que "ese hook tiene que ser buenísimo" y mandó las dos tomas de la voz, que es su manera de decir "hazlo". Es el primer video largo del canal. Para subirlo: `upload.md`.

- **Formato:** horizontal, 1920 × 1080. 1.558 palabras, **8:03** con la voz ya montada.
- **Voz:** la primera de las dos tomas de Liam (`voice_raw.mp3`), a su velocidad, con las pausas largas recortadas y los susurros un poco más altos (`voice.mp3`, `words.json`; `take.py --stop .38 --comma .2 --level 5 --start .65`). Las pausas que se dejaron a propósito están en `pauses.json`. El texto que se grabó: `voice-part-1.txt`, `voice-part-2.txt`, `voice-part-3.txt`; `narration.txt` son las tres juntas.
- **Comprobar el guion:** `python3 tools/script.py ../eight-bugs-night/narration.txt --long` (desde el kit) → "Guion OK".
- **Título:** `8 Bugs That Crawl on You While You Sleep` (40 caracteres).
- **Miniatura:** el fotograma 0 con tres palabras, **CLOSE YOUR MOUTH** (`thumbnail.jpg`, con `node make-thumb.js`).

## El gancho

> **There's a spider on your lip. Your mouth is open. And you're about to breathe in.**
> But relax... that's not until four AM.

Cómo funciona:

1. **0:00.** La araña ya está en tu labio. No hay que esperar nada ni entender nada antes.
2. **0:02 y 0:03.** Cada frase lo empeora: la boca está abierta, y vas a respirar.
3. **0:05.** Se congela justo cuando el aire se la lleva. "But relax... that's not until four AM": es un chiste y, a la vez, una promesa con hora. Para saber si te la tragas hay que quedarse.
4. **0:07 a 0:21.** La promesa del título (ocho bichos, uno por hora) y un segundo gancho que es verdad: uno ya está en la cara del que mira (los ácaros, a las 2 AM).
5. **4:29.** Las tres frases vuelven palabra por palabra, y ahora sí se ve qué pasa.

### Las versiones que se compararon

| Versión | A favor | En contra |
|---|---|---|
| **"There's a spider on your lip. Your mouth is open. And you're about to breathe in." (elegida)** | Le pasa algo a tu cuerpo en 6 palabras. Va a más. Se corta a medias. Es la misma imagen de la miniatura | |
| "There's a spider on your lip. And your mouth is open." | La misma imagen, más corta | Se queda quieta: no hay cuenta atrás |
| "There's a bug in your ear. And it's only eleven PM." (la primera que se escribió) | Clara | Es casi el fotograma 0 de la cucaracha, y la araña no aparece hasta el segundo 14 |
| "You sleep with your mouth open. And tonight... a spider noticed." | Tiene gracia | El peligro llega en la segunda frase |
| "Close your mouth. There's a spider coming down." | Es una orden y da ganas de obedecer | Todavía no ha pasado nada. Se usa en la miniatura |
| "There's something with eight legs on your face right now." | Es verdad | No se entiende de un vistazo. Se usa de segundo gancho |
| "You just swallowed a spider. Relax. That one's a lie." | La más fuerte | Cuenta el final de las 4 AM |

**Con qué se comparó:** los arranques del canal (se quedaron para mirar). Tu cuerpo o tu mascota, y ya está pasando algo: cucaracha 82,3 %, gato 81,3 %, gecko 80,3 %. Un animal visto desde fuera: pulpo 71,1 %, pitón 62,6 %, avispa 55,3 %. Son Shorts; en un video largo la gente llega por la miniatura, así que lo primero que tiene que ver es lo que prometió la miniatura.

**El tono es [nervous], no [whispers].** Medido en los dos últimos videos: los susurros de Liam salen unos 6,5 dB más bajos que el resto (−21,5 y −21,8 LUFS contra −15,3 y −15,4). La cucaracha abrió con [nervous]. El susurro se guarda para las 4 AM, cuando la escena vuelve.

**Prueba de la imagen (`hook.png`, con `node make-hook.js`):** el dibujo es de `hook.js`. A 84 × 47 píxeles y en blanco y negro se sigue viendo un hombre dormido con la boca abierta y una araña en el labio. Luz 129 y contraste 88 (los mínimos de los Shorts: 110 y 50). Se probó antes de lado, con la araña colgando, y no se entendía.

| Regla (`../RETENCION.md`, sección 8) | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | Dos patas en el labio y la boca abierta |
| 2. La primera frase habla de ti y te pasa algo | "There's a spider on your lip." |
| 3. Nada quieto, un plano por frase, sin pregunta al final | 179 momentos dibujables, varios con más de un plano; termina en "Sleep tight." |
| 4. El tema | Tu cama, esta noche, y ocho errores que comete todo el mundo |
| Inicio simple | Un personaje, una acción y la almohada. El reloj, las líneas de aire y los demás bichos salen después del segundo 3 |

## Lo que aguanta los ocho minutos

- **La araña.** Aparece en el segundo 0, se despierta en el techo a las 11 PM, va por la mitad a la 1, llega a las 4 y a las 7 la matas.
- **Los paquetitos.** Cada bicho que se va acaba envuelto en seda, arriba, al fondo. Nadie lo menciona hasta las 7 AM: "Look at her web." Quien vuelva a ver el video los encontrará desde el principio.
- **"Big mistake."** Ocho veces, siempre con el mismo sello, y siempre lo cometes tú. El noveno es el final.
- **Eres un baño.** El mosquito, las chinches, los ácaros y el kissing bug: cuatro bichos distintos te usan de inodoro. El remate está en la tercera hora.
- **Una historia o un estudio real en cada hora.** El de la araña es una mentira real.
- **Reloj y contador (1/8)** siempre a la vista, y un medidor honesto de lo probable que es cada uno esta noche.

## Los planos

Los tiempos son los del video terminado. Las escenas están en el kit, con el nombre `h0…` (gancho), `a0…` (11 PM), `b0…` (medianoche), `c0…`, `d0…`, `e0…`, `f0…`, `g0…`, `i0…` y `j0…` (7 AM); la lista completa, con la frase de cada una, está en `gen.js`. Algunos planos cambiaron un poco al dibujarlos.

### 0:00 · El gancho

| Frase | Qué pasa en pantalla |
|---|---|
| There's a spider on your lip. | Tu cara desde arriba, dormido, boca abierta. La araña ya tiene dos patas en el labio; da un pasito y el labio se hunde |
| Your mouth is open. | La cámara baja a la boca. La araña se asoma: la garganta es un pozo |
| And you're about to breathe in. | Sube el pecho y el aire la arrastra: patina por la mejilla, se agarra al otro lado de la boca... y todo se **congela** |
| But relax... that's not until four AM. | Cae el reloj delante, 4:00 AM. Los números corren hacia atrás hasta las 11:00 PM y ella vuelve al techo como si rebobinaran |
| Tonight, eight bugs are going to crawl on you while you sleep. | La cama de lado. Debajo se encienden ocho pares de ojos y sale una fila con turnos del 1 al 8 |
| One every hour. | El reloj hace tic y la fila avanza un paso |
| And one of them couldn't wait. | El sitio del número 4 está vacío: su papelito cae al suelo |
| It's already on your face. Right now. | Zoom a la cara, a la piel, a un poro: un ácaro en pijama te saluda |
| Yes, you... the one watching this. | Mauricio y el ácaro señalan a la cámara a la vez |
| But the first one... just found your ear. | La cucaracha, con una linterna, alumbra dentro de tu oreja |

### 0:21 · 11 PM, la cucaracha

| Frase | Qué pasa en pantalla |
|---|---|
| Eleven PM. The cockroach. | Salta el reloj. La cucaracha saluda con una maletita. Medidor: RARE |
| Roaches love small, warm, dark places. | Busca casa: un zapato (frío), una caja de fósforos (no cabe), un tostador (sale volando) |
| And you have two of those... on the sides of your head. | Tu cabeza es un hotel: en cada oreja se enciende VACANCY |
| In twenty eighteen, a woman in Florida woke up... | Palmera y casa de noche; se enciende la luz de golpe y ella se sienta en la cama (dibujo inventado, no se parece a la real) |
| It felt like a chip of ice had slipped into her ear. | Un cubito de hielo baja por un tobogán hasta la oreja |
| But ice doesn't kick. | Al hielo le salen seis patas y da una patada |
| Her husband grabbed the tweezers... and pulled out two legs. | Tira con un pie apoyado en el cabecero y se cae de espaldas |
| Just the legs. | En las pinzas, las dos patas siguen pataleando y le dan en la nariz |
| A doctor pulled out the rest, and said: all done. | Tres trocitos a la bandeja, se sacude las manos, le da una paleta |
| Nine days later, her ear still felt weird. | Nueve hojas de calendario; ella se da golpecitos en la cabeza |
| So they looked again... and found the head. | Dentro del oído, con una luz: la cabeza sonríe y saluda con una antena |
| And you? You grab a cotton swab. | Desenvainas el hisopo como una espada |
| Big mistake. Your first one tonight. | Cae el sello MISTAKE #1 |
| You're not pulling it out. You're pushing it in. | Dentro: el hisopo entra como un ariete y la cucaracha se estampa contra el tímpano, que suena a tambor |
| Put the swab down, and go to a doctor. | Lo dejas en el suelo despacio, manos arriba |
| And ask to see the head. | La cabeza en un cojín rojo, como una corona |
| One down. Seven to go. | Contador 1/8. La cucaracha se escapa por la almohada y un hilo la pesca: ¡zip!, primer paquetito |
| And up on the ceiling... somebody just woke up. | Oscuridad. Se abren ocho ojos |

### 1:05 · Medianoche, el mosquito

| Frase | Qué pasa en pantalla |
|---|---|
| Midnight. The mosquito. | Entra por la ventana como una diva. Medidor: LIKELY (en verano) |
| She's not singing in your ear. | Está cantando con micrófono junto a tu oreja y se corta la música |
| She's following your breath. | Tu respiración es una cinta verde; ella la va siguiendo con la nariz |
| You've been leaving her a trail all night. | La cámara se aleja: la cinta cruza la casa y toda la calle |
| And she doesn't bring one needle. She brings six. | Abre un maletín de cirujana: clac, clac, seis agujas |
| Two to saw. / Two to hold the hole open. | Dos serruchos. Dos como puertas de ascensor |
| One to drink... and one to spit in you. | Un popote y una manguera |
| That's what itches, by the way. Her spit. | Una gota cae en la piel y crece el bulto |
| Oh, and while she drinks, she pees on you. | Se hincha y gotea por detrás; tú, dormido, abres un paraguas |
| So you scratch. Big mistake. | MISTAKE #2 |
| ...scientists put tiny cones of shame on itchy mice. | Tres ratones ofendidos con cono. Letra pequeña: "in mice" |
| The mice that couldn't scratch got a little bump. | Estira la pata, choca con el cono, se rinde: un bultito |
| The mice that scratched... got a balloon. | La oreja se infla y se lo lleva volando |
| So don't scratch. Swing at her. | La mano llega como un camión |
| Even if you miss, you win. | Rompes la lámpara. Ella, con el pelo de punta |
| Mosquitoes remember who tried to kill them... they'd rather bite your brother. | Tacha tu foto en una libreta y se va a la cama de al lado |
| This one flies away, full and happy. | Vuela gorda y en zigzag hacia la ventana |
| She never makes it to the window. Remember that. | Se queda parada en el aire: ¡boing!, un hilo. Sube. Segundo paquetito |

### 1:49 · 1 AM, las chinches

| Frase | Qué pasa en pantalla |
|---|---|
| One AM. The bed bugs. | La costura del colchón se abre como un telón: una familia entera. Medidor: DEPENDS |
| And no, it's not because you're dirty. | Tú, con una escoba, ofendidísimo |
| They stay in five-star hotels. | Recepción de lujo; bajan en bata y dejan la llave |
| They were already here when T-Rex was. | Un T. rex pasa por encima de una familia de picnic. **No lo pican** |
| T-Rex is gone. The bed bugs... are in your mattress. | El T. rex ya es un esqueleto de museo; la cámara baja a tu colchón |
| They numb your skin first, so you just keep snoring. | Una chinche anestesista te pone una mascarilla |
| And those little black dots on your sheets? | Los miras con lupa y un pimentero en la mano |
| That's not pepper. That's their poop. | Una chinche en un inodoro, con periódico, baja la mirada |
| You grab your pillow, and you move to the couch. | De puntillas, con la almohada y una vela |
| Big mistake. | MISTAKE #3 |
| A bed bug can walk a hundred feet in one night. | Una con cinta de correr en el pasillo; contador hasta 100 ft |
| You didn't escape. You gave them a tour of the house. | Van encima de tu almohada como en un bus turístico, con guía y banderita |
| But please... don't lose your mind. | Tú, con los ojos como platos, y una botella |
| ...a kid in Ohio fought ONE bed bug with rubbing alcohol and a match. | Duelo del oeste: el chico contra una chinche. Sin enseñar cómo se hace |
| The fire hit six apartments. | Seis ventanas se ponen naranjas, una tras otra; los vecinos, en pijama en la calle |
| Three hundred thousand dollars. One bed bug. | El contador se dispara; debajo, una chinche diminuta |
| Everybody got out okay. Probably the bed bug, too. | Todos con manta; detrás, ella se va con su maleta |
| So stay in your bed, and call a professional. | Llega el fumigador a cámara lenta |
| And the spider? Halfway down. Three more hours. | La cámara sube por el hilo: está a mitad de camino, mira su reloj |

### 2:40 · 2 AM, los ácaros de la cara

| Frase | Qué pasa en pantalla |
|---|---|
| Two AM. This is the one that couldn't wait. | El papelito del número 4. Medidor: ALMOST CERTAIN |
| It's been here since the video started. | El ácaro come palomitas y mira el video sentado en tu ceja |
| It lives in your face. | Zoom de la cara a un poro: tiene puerta y buzón |
| Face mites. Eight legs, and too small to see. | Al lado de un pelo, que parece una columna |
| All day, they sleep upside down in your pores. | Los poros como un hotel cápsula, todos con la colita fuera |
| And when you fall asleep, they climb out... to look for a girlfriend. | La frente es una plaza de noche; él lleva corbatín y una flor |
| And you're thinking: not on MY face. | Tú, con espejo y mascarilla de pepino |
| Big mistake. | MISTAKE #4 |
| ...every single one had them. | Fila de gente en el laboratorio; la lupa pasa: ding, ding, ding |
| You probably got yours as a baby. From your mom. Thanks, Mom. | Mejilla con mejilla; una familia de ácaros cruza con maletas. El bebé mira a cámara |
| For years, people said they had no butt. | Un profesor señala el dibujo: un signo de interrogación |
| ...and then blew up on your face. | Se hincha y ¡pum!, confeti |
| In twenty twenty-two, scientists finally checked. | Microscopio gigante y redoble |
| Good news: they have a butt. | Cinta inaugural y aplausos |
| Bad news... they've been using it. | Vuelta a tu cara. Tu expresión |
| And soap can't reach them. | Pasa una ola de espuma; él, dentro, lee con la puerta cerrada |
| They've lived on us for so long, they can't live without us. | Álbum: cavernícola, faraón, astronauta, siempre con el mismo ácaro |
| So relax. They're family. And they're mostly harmless. | Retrato de familia con marco |
| The next one isn't. | Se apaga la luz. Detrás de la cama asoman dos antenas |

### 3:28 · 3 AM, el kissing bug

| Frase | Qué pasa en pantalla |
|---|---|
| Three AM. The kissing bug. Cute name. | Se pinta los labios frente a un espejito. Medidor: RARE |
| It's because it bites you on the face, right next to your lips. | Camina por la almohada, se acerca... "mua" |
| And you don't feel a thing. | Sonríes dormido |
| In eighteen thirty-five, they attacked Charles Darwin... | Cabaña de noche. Tiene 26 años: **sin la barba blanca**. Le cae una lluvia de bichos |
| He wrote that it was "most disgusting"... | Escribe en el diario y uno le cruza la página |
| So of course... he kept one. | Lo mete en un frasco con un lacito |
| An officer let it drink from his finger. | Mesa del barco: todos miran el dedo |
| It started out flat as a wafer. | El bicho y una oblea, uno al lado del otro |
| Ten minutes later, it was a ball. | Se infla y sale rodando por la mesa |
| And that one dinner kept it fat... for four months. | Cuatro hojas de calendario; en una hamaca, con un palillo |
| Now, the gross part. | Un telón rojo que nadie quiere abrir |
| When it's done eating, it leaves you a tip. It poops on you. | Bandejita de camarero... plop |
| And that makes four. | Cuatro inodoros en fila: ding, ding, ding, ding |
| You're not a person tonight. You're a toilet. | Tú, con la tapa puesta. Suena la cadena |
| But THIS poop can carry a parasite. | Se corta la música. Zoom: algo nada dentro. Letra pequeña: "Chagas disease" |
| It can hide in your body for thirty years... and then go after your heart. | Treinta calendarios vuelan; una sombra se sienta junto al corazón |
| So your lip itches, and you rub it. Big mistake. | MISTAKE #5 |
| The bug didn't put that poop inside you. You did. | Tu dedo barre la caca hasta el agujero. El bicho, manos arriba |
| So don't rub it, and don't squash it. | La mano frena; la chancla también |
| Trap it in a jar, and wash your face. | Frasco, tapa, agua |
| ...from Argentina to half of the United States... look behind your bed. | El mapa se enciende hacia arriba; la cama vista por detrás |
| But not now. Right now... don't move. | Abres un ojo. Sobre tu cara cae una sombra con ocho patas |

### 4:29 · 4 AM, la araña

| Frase | Qué pasa en pantalla |
|---|---|
| Four AM. There's a spider on your lip. Your mouth is open. And you're about to breathe in. | Los tres planos del inicio, idénticos. Esta vez no se congela |
| You know the number. Everybody knows the number. | Un salón de clase entero levanta ocho dedos |
| You swallow eight spiders a year in your sleep. | Siete fantasmas de araña con su número |
| And this one... is about to be number eight. | Ella lleva el 8 en la espalda, como una corredora |
| She puts one leg in. Then another. And then... she stops. | Una pata en la lengua. Otra. Se le ponen los pelos de punta. Silencio |
| Because to her, your mouth isn't a cave. It's a storm. | Lo que ve ella: rayos, nubes y olas de saliva |
| Hot wind. Snoring. A heartbeat shaking the floor. | Tres golpes seguidos: el viento la despeina, un trueno, el suelo salta |
| You thought she was the monster. No. The monster... is you. | Tu cara desde abajo, con dientes como montañas, y ella diminuta |
| So she turns around, and runs all the way back up. | Trepa por el hilo con las patas como ruedas |
| Spiders you swallowed tonight: zero. | El contador baja de 8 a 0. Medidor: ZERO PROVEN CASES |
| Nobody has ever proved it happens. Not even once. | Vitrina de museo vacía, con su luz |
| So who made up the number? | Tablero de detective con hilo rojo |
| A writer named Lisa Birgit Holst, in nineteen ninety-three. | Revista de los noventa: columnista con mucho pelo (inventada) |
| She did it to prove that people will believe anything. | Aprieta "enviar" y los correos se multiplican |
| And you just believed that. Big mistake. | La foto de Lisa era de cartón y se cae. MISTAKE #6 |
| Take the letters of her name... and move them around. | Las letras se sueltan y bailan |
| They spell: this is a big troll. | Aterrizan: THIS IS A BIG TROLL. Detrás asoma un trol |
| Lisa never existed. A famous fact-checking website made her up. | La foto se borra; una computadora guiña un ojo. Sin el logo de nadie |
| But remember that spider. Because at seven AM... | Ella arregla su tela con cariño. Abajo, la luz cae sobre una chancla |

### 5:30 · 5 AM, la garrapata

| Frase | Qué pasa en pantalla |
|---|---|
| Five AM. The tick. | Asoma por debajo de la manta. Medidor: DEPENDS |
| She can't fly, and she can't jump. | Alas de papel: se cae. Salto de un milímetro |
| So she stood on a blade of grass with her arms open... | Atardecer, brazos abiertos, violín |
| And your cat walked by. | El gato del canal pasa y ella abraza la cola |
| Now she's walking up your leg. Behind the knee. Perfect. | Con casco y linterna; planta un cartel de SOLD |
| She cuts a hole, puts her face in it... and cements herself to you. | Serrucho, cara adentro, hormigonera |
| Real cement. She makes it herself. | De albañila, con paleta |
| She's staying for days. | Pone un buzón y una antena de tele |
| And some ticks leave you a present. | Una caja con lazo que tiembla |
| There was a doctor who studied people who suddenly became allergic to meat. | Sala de espera: los pacientes se abrazan al ver una chuleta |
| Then he went for a hike, and a bunch of baby ticks bit him. | Botas en el sendero, llenas de garrapatitas con babero |
| A couple of months later, he had a lovely lamb dinner, and went to bed. | Restaurante en Londres; cama de hotel |
| And at three in the morning... he was covered in hives. | 3:00. Las ronchas saltan una a una, como palomitas |
| The ticks had done it to him, too. | En el archivador de pacientes, la última foto es la suya |
| No more steak. No more burgers. | La chuleta y la hamburguesa se despiden desde un tren |
| Because of a bug smaller than a sesame seed. | En el pan de la hamburguesa, una de las semillas tiene patas |
| So you do what your uncle does. You burn it. Or you cover it in Vaseline. | El tío, con delantal de parrilla y encendedor. Luego, el bote |
| Big mistake. | MISTAKE #7 |
| If she panics, she can squirt her germs right into you. | Alarma roja; aprieta el botón |
| Tweezers. Close to the skin. Pull straight up. | Tres planos secos. Pop. Un hilo se la lleva |
| And then... check the cat. | El gato, con una en cada oreja y cara de culpable |

### 6:25 · 6 AM, la larva

| Frase | Qué pasa en pantalla |
|---|---|
| Six AM. Almost morning. | La ventana se pone azul. Medidor: RARE |
| And the last one isn't coming, either. It's been inside you for weeks. | El papelito número 8 está debajo de tu manga |
| That mosquito bite from your vacation. The one that never went away. | Foto de la playa; el bulto en el brazo |
| It just moved. | El bulto se pasea |
| That's not a bite. That's a baby. | Se ve por debajo de la piel: tiene chupete |
| A fly glued her eggs to a mosquito, the mosquito landed on you, and one baby crawled in. | Tres pasos rápidos, con los dibujos de `../mosquito-bite/` |
| ...with its butt sticking out, so it can breathe. | El esnórquel: puf, puf |
| ...a Harvard student named Jerry came home from Costa Rica with one in his head. | Aeropuerto, 1973: patillas y un bulto con sombrerito (dibujo inventado) |
| Twenty doctors came to look. Nobody knew what to do. | Veinte lupas encima de su cabeza; veinte encogimientos de hombros |
| So Jerry did something crazy. He kept it. | Se pone la gorra encima y la protege |
| It was eating him. So technically... it WAS him. And he liked that. | La larva tiene las patillas de Jerry. Se miran con cariño |
| The lump got as big as an egg. | Un huevo al lado; una gallina, orgullosa |
| ...in the middle of a Red Sox game... it started coming out. | Todo el estadio celebra y la gorra se levanta sola. Sin logos |
| He found it on his pillow. | Dormida, con su mantita |
| He tried to raise it, but it died. And Jerry... was heartbroken. | Un frasco y una flor. Entierro diminuto, con lluvia |
| But you're not Jerry. You squeeze it. Big mistake. | MISTAKE #8 |
| It's covered in hooks, and now it's holding on. | Dentro: se clava como un escalador |
| Cover the hole instead. | Tapas el esnórquel |
| It has to come up for air... and that's when the doctor grabs it. | Sale a respirar y las pinzas estaban esperando. Contador 8/8 |

### 7:24 · 7 AM, tú

| Frase | Qué pasa en pantalla |
|---|---|
| Seven AM. The alarm. You open your eyes. | Pantalla negra que se abre como dos párpados |
| And the first thing you see... is her. The spider. Right above your face. | Lo que ves tú: ocho ojos a un palmo |
| So you do what everybody does. You grab your slipper. | La chancla sube como una espada. Música épica |
| But wait. | Se congela a un centímetro |
| Look at her web. | La cámara sube por el hilo: la tela, llena de paquetitos |
| That's the mosquito, from midnight. That's the roach, from your ear. | El de las agujas. El de las antenas |
| She was up all night... eating the bugs that were eating you. | Repetición rápida de la noche: ella estaba al fondo de cada plano |
| Scientists searched fifty homes in North Carolina... | Cincuenta casitas; en cada ventana aparece una araña que saluda |
| You've never slept alone. | Tus fotos de niño: en la esquina, siempre una telaraña |
| You've always had a bodyguard. | Ella, con gafas negras y auricular, junto a tu cama |
| Eight bugs. Eight mistakes. | Los ocho retratos y los ocho sellos |
| And you... just made the ninth. | Se descongela. ¡PAF! Negro. MISTAKE #9 |
| So tonight, there's nobody up there. | Otra vez de noche. La tela, vacía, se mueve con el aire. 10:59... 11:00 PM |
| Good night. Sleep tight. | Tu oreja en primer plano. Por el borde de la almohada asoman dos antenas |

## Datos

Las páginas no se pueden abrir desde la nube (red limitada): los datos salen de los resúmenes del buscador, casi siempre vistos en dos fuentes (28 dic). El texto de Darwin sí se leyó entero, en el original de dominio público.

**11 PM.** Katie Holley, Melbourne (Florida), 14 de abril de 2018. "A chip of ice"; el marido sacó dos patas; urgencias la sacó en tres trozos; nueve días después, seis trozos más, con la cabeza ([CBS](https://www.cbsnews.com/news/katie-holley-cockroach-ear-palmetto-bug-self-magazine), [Live Science](https://livescience.com/62486-cockroach-crawled-into-womans-ear.html), [IFLScience](https://www.iflscience.com/something-horrifying-got-stuck-in-a-womans-ear-for-nine-days-47510)). El hisopo la empuja más ([Nationwide Children's](https://www.nationwidechildrens.org/conditions/health-library/insects-in-a-childs-ear), [Mayo Clinic](https://www.mayoclinic.org/first-aid/first-aid/basics/art-20056709)).

**Medianoche.** Sigue el CO₂ del aliento ([BIO5](https://bio5.org/node/17540), [KQED](https://www.kqed.org/science/1997098/why-mosquitoes-buzz-in-your-ear)). Seis agujas, la saliva pica, y suelta agua por detrás mientras bebe ([KQED](https://www.kqed.org/science/728086/how-mosquitoes-use-six-needles-to-suck-your-blood)). Ratones con cono, *Science*, enero de 2025 ([NIH](https://www.nih.gov/news-events/nih-research-matters/scratching-allergic-skin-inflammation), [Science News](https://www.sciencenews.org/article/scratching-itch-good-bad)); es en ratones, y rascarse también bajó las bacterias. Recuerda los manotazos más de 24 horas; es *Aedes aegypti* ([Universidad de Washington](https://www.washington.edu/news/2018/01/25/if-you-swat-mosquitoes-they-may-learn-to-avoid-your-scent/)).

**1 AM.** Hoteles de cinco estrellas, anestesia y más de 100 pies por noche ([CDC](https://www.cdc.gov/bed-bugs/about/index.html)). No cambiarse de cuarto ([Detroit](https://detroitmi.gov/node/14801), [NPIC](https://npic.orst.edu/pest/bedbug/index.html)). Más de 100 millones de años; **probablemente no picaban a los dinosaurios** ([Sheffield](https://sheffield.ac.uk/biosciences/news/bedbugs-evolved-more-100-million-years-ago-and-walked-earth-t-rex)). Puntos negros ([EPA](https://www.epa.gov/bedbugs/how-find-bed-bugs)). Incendio de Cincinnati, noviembre de 2017: un chico de 13 años, seis apartamentos, 300.000 dólares, nadie herido ([CBS](https://www.cbsnews.com/baltimore/news/bed-bug-fire), [Insurance Journal](https://insurancejournal.com/news/midwest/2017/11/30/472755.htm)).

**2 AM.** El 100 % de los mayores de 18 de la muestra ([PLOS ONE](https://pubmed.ncbi.nlm.nih.gov/25162399/)). Se aparean de noche, pasan de la madre al bebé, el ano se confirmó en 2022 y están perdiendo genes ([Reading](https://www.reading.ac.uk/news/2022/Research-News/Secret-lives-of-skin-mites-in-our-faces)). Cabeza abajo en los poros ([UCSF](https://ucsf.edu/news/2019/05/414586/meet-mites-live-your-face)). No se van lavándose ([NPR](https://www.npr.org/sections/health-shots/2019/05/21/725087824/meet-the-mites-that-live-on-your-face), [Cleveland Clinic](https://my.clevelandclinic.org/health/diseases/22775-demodex-face-mites)).

**3 AM.** *Voyage of the Beagle*, capítulo XV, marzo de 1835 ([Gutenberg](https://www.gutenberg.org/ebooks/944)): "most disgusting", plano como una oblea, menos de diez minutos, uno de los oficiales, cuatro meses. El bicho que alimentaron lo atrapó después, en Iquique; la voz solo dice que se quedó con uno. Cara y labios, sin dolor, el parásito va en la caca y entra al frotarse; no tocarlo con la mano, guardarlo en un frasco ([Texas A&M](https://kissingbug.tamu.edu/faq/), [CDC](https://www.cdc.gov/chagas/spreads), [NPS](https://nps.gov/articles/000/chagas.htm)). El corazón, de una a tres décadas después y hasta en un tercio de los casos ([OMS](https://www.who.int/news-room/fact-sheets/detail/chagas-disease-(american-trypanosomiasis))). En 32 estados ([CDC, 2025](https://wwwnc.cdc.gov/eid/article/31/9/pdfs/24-1700.pdf)); contagiarse dentro de EE. UU. es raro.

**4 AM.** El aliento, el corazón y las vibraciones las asustan, y no hay ningún caso comprobado ([Scientific American](https://www.scientificamerican.com/article/fact-or-fiction-people-swallow-8-spiders-a-year-while-sleeping/), [Museo Burke](https://www.burkemuseum.org/collections-and-research/biology/arachnology-and-entomology/spider-myths/myth-you-swallow-spiders)). Lisa Birgit Holst la inventó Snopes y es un anagrama, comprobado letra por letra ([Snopes](https://www.snopes.com/lisa-birgit-holst/)). El origen real del mito no se conoce.

**5 AM.** No vuelan ni saltan; esperan con las patas delanteras abiertas ([CDC](https://www.cdc.gov/ticks/about/index.html)). Entran con las mascotas ([Universidad de Rhode Island](https://web.uri.edu/tickencounter/tick-notes/ways-ticks-get-into-your-house/)). Cemento ([PubMed](https://pubmed.ncbi.nlm.nih.gov/29119723/)). El médico es Thomas Platts-Mills, no se nombra: cordero en Londres y síntomas a las 3 de la mañana ([The Scientist](https://www.the-scientist.com/the-alpha-gal-syndrome-story-how-researchers-traced-a-red-meat-allergy-to-ticks-73027), [Medscape](https://www.medscape.com/viewarticle/alpha-gal-syndrome-this-doctor-its-personal-2026a10008py)). Hasta 450.000 personas en EE. UU. ([CDC](https://cdc.gov/media/releases/2023/p0727-emerging-tick-bites.html)). Ni calor ni vaselina: pinzas y tirar recto ([CDC](https://cdc.gov/ticks/after-a-tick-bite)).

**6 AM.** La larva: fuentes en `../mosquito-bite/guion.md`. Jerry Coyne contó él mismo su historia ([Radiolab](https://radiolab.org/podcast/why-do-i-love-the-fly-thats-eating-my-brain/transcript), [su blog](https://whyevolutionistrue.com/2009/08/07/jerrys-maggot/)). Tapar el agujero y que la saque un médico ([caso médico](https://pmc.ncbi.nlm.nih.gov/articles/PMC6176541)).

**7 AM.** Arañas en las 50 casas ([Smithsonian](https://www.smithsonianmag.com/science-nature/dozens-insects-and-spiders-may-live-every-room-your-house-180957853/), [PeerJ](https://peerj.com/articles/1582/)). La araña de casa come mosquitos y cucarachas ([Missouri](https://mdc.mo.gov/discover-nature/field-guide/common-house-spider)). Sacarla afuera tampoco la ayuda: casi todas nacieron dentro ([Museo Burke](https://www.burkemuseum.org/collections-and-research/biology/arachnology-and-entomology/spider-myths/myth-house-spiders-belong)).

## Cuidado

- Es un tema de salud: la descripción tiene que mandar al médico y no a la pinza de casa (oído, larva, garrapata con fiebre o mancha).
- El incendio: que se vea la consecuencia, no la receta.
- Ninguna persona real se dibuja parecida. Solo se nombran Darwin y "Jerry".
- El medidor va con palabras, no con porcentajes: no hay un dato serio para cada uno.
- "Bugs" incluye arañas, garrapatas y ácaros, que no son insectos. Alguien lo va a comentar: adelantarse en el comentario fijado.

## Cómo rehacerlo

Desde `Mauricio-New-Plantels/`. Dibujarlo entero son 484 trozos de un segundo; con `--cache` solo se dibujan los que falten.

```bash
node ../eight-bugs-night/gen.js
```

```bash
python3 tools/music.py ../eight-bugs-night/music.json /tmp/night.wav
```

```bash
node tools/build.js ../eight-bugs-night/video.js --cache /tmp/night --music /tmp/night.wav --music-vol .3
```

- **Mirar solo un pedazo:** `node gen.js --until "Midnight"` escribe `part.js` (el video hasta esa palabra) y se renderiza igual.
- **Cambiar una escena:** se toca en `night2d-scenes-*.js` y se dibujan solo sus segundos con `--only 302-306`. Si además se añade `--patch` con el video terminado (con cualquiera de los dos archivos), solo se vuelven a empaquetar esos segundos y el resto se copia tal cual: tarda unos minutos, no media hora.
- **Los sonidos** van al lado de cada escena, atados a la palabra. Al mezclar, `build.js` dice qué palabras quedan tapadas.

## Lo que se puede sacar de aquí

- **Cada hora sirve de Short** que enlaza a este video con "Video relacionado": ácaros, garrapata, kissing bug, chinches y la araña. La cucaracha y la larva ya tienen el suyo. Ojo: estas escenas son horizontales; para un Short hay que volver a encuadrarlas.
- **La habitación, el reloj y los ocho bichos** quedan en el kit para otro video largo.
