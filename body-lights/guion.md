# 9 Warning Lights Your Body Has (One Never Turns On) (segundo video largo, guion del 29 dic 2026)

**Estado: guion escrito y comprobado. Falta la voz.** El usuario aprobó la idea ("Escribir el guion") y pidió que la miniatura enseñara una de las advertencias de verdad, con el fondo blanco. Por eso el video empieza ahora por los ojos amarillos, no por la chaqueta. No dibujar hasta tener la voz o su sí.

- **Formato:** horizontal, 1920 × 1080. 1.649 palabras: 8:52 según el comprobador. El primer video largo hablaba un poco más rápido (1.558 palabras, 8:03), así que lo normal es que quede sobre 8:30.
- **Para ElevenLabs (Liam):** `voice-part-1.txt`, `voice-part-2.txt` y `voice-part-3.txt`. `narration.txt` son las tres juntas.
- **Comprobar el guion** (desde el kit): `python3 tools/script.py ../body-lights/narration.txt --long` → "Guion OK". La cadena de preguntas está en `questions.txt`.
- **Título:** `9 Warning Lights Your Body Has (One Never Turns On)` (51 caracteres).
- **Miniatura:** `thumbnail-eyes.jpg` (`node make-thumbnail-eyes.js`): el mismo personaje de la miniatura de vidIQ, más cerca, sin la luz del pecho, con los ojos amarillos encendidos y el fondo blanco. **YOURS IS ON.** La de la chaqueta sigue en `thumbnail.jpg`.

## El gancho

> **Your eyes just turned yellow. But you know exactly what to do. You put on sunglasses. Problem solved.**
> Except... that was a warning light.

Cómo funciona:

1. **0:00.** Es la misma imagen de la miniatura: tu cara, con los ojos amarillos, en el espejo del baño. Cinco palabras y ya te pasó.
2. **0:02.** "But you know exactly what to do" abre la pregunta que se cierra en la última frase.
3. **0:04.** La respuesta es la peor posible: te pones unos lentes de sol. Es el error de todo el mundo (tapar el aviso), hecho chiste, y desde ahí los llevas puestos seis luces.
4. **0:06 a 0:14.** La promesa: son nueve, unas no son nada, otras son de hospital hoy, y la más peligrosa nunca se enciende.
5. **0:15.** "We'll get to your eyes": tus ojos quedan pendientes hasta el minuto 4:50. Mientras tanto te pone a buscar otra luz en ti: "Look at your fingernails. Go ahead. I'll wait."
6. **8:42.** Todo vuelve: se te enciende una luz, sabes exactamente qué hacer, buscas los lentes... y los tiene puestos la abuela.

### Las versiones que se compararon

| Versión | A favor | En contra |
|---|---|---|
| **"Your eyes just turned yellow." + lentes de sol (elegida)** | Se ve en ti y se entiende sin explicación. Es la miniatura. Los lentes son el chiste, el error y el final | |
| "Your body just turned on a warning light." + cerrar la chaqueta (la primera que se escribió) | Dice el tema en la primera frase | Hay que entender antes lo del carro. En la miniatura, la luz del motor se leyó como "la cámara en el pecho" |
| "Your check engine light is on. Not the one in your car." | Tiene gracia | Otra vez el carro, y la primera imagen no enseña nada del cuerpo |
| "There's a light on in your chest." | Rara | No es verdad, y no se sabe qué hacer con ella |
| "There's a dark spot under your toenail." | Da miedo | El pie no se reconoce tan rápido como una cara |

| Regla (`../RETENCION.md`, sección 8) | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | Los ojos ya están amarillos |
| 2. La primera frase habla de ti y te pasa algo | "Your eyes just turned yellow." |
| 3. Nada quieto, un plano por frase, sin pregunta al final | Cada frase tiene su acción (abajo). Termina en "But Grandma's already wearing them." |
| 4. El tema | Señales que cualquiera ve en su cuerpo, y el error de siempre: taparlas o creerle a la abuela |
| 5. Siempre hay una pregunta abierta | 21 preguntas. Nunca hay un momento sin una abierta, y lo más que tarda en abrirse otra son 58 segundos |
| Inicio simple | Una cara, un espejo y una pared lisa. Los lentes salen en el segundo 4; las nueve luces, en el 7 |

## Las preguntas

Las cuatro que cruzan el video:

| Se abre | Pregunta | Se responde |
|---|---|---|
| 0:00 | ¿Por qué se te pusieron amarillos los ojos? | 5:25, el hígado |
| 0:02 | ¿Qué haces cuando se enciende una luz? | 8:51, la última frase |
| 0:12 | ¿Cuál es la que nunca se enciende? | 7:49, la presión alta |
| 1:11 | ¿Qué esconde la abuela en la lata de galletas? | 8:30, el aparato que la mide |

Las demás son de cada luz y se abren antes de que se cierre la anterior (`questions.txt`).

## Lo que aguanta los ocho minutos

- **Los lentes de sol.** Te los pones en el segundo 4 y tapan los ojos amarillos hasta la luz seis. Pasan a la abuela. En la siete vuelven como chiste (el esmalte son "sunglasses for your toe") y en la última frase ya no te puedes esconder: los tiene ella.
- **La abuela.** Una explicación equivocada en cada luz y un marcador: cero de una, cero de seis, una de nueve. En la siete casi acierta y el punto queda en el aire.
- **La lata de galletas.** Te pega en la mano (3), no suena a galletas (4), pita (7), y al final es el aparato de la presión.
- **El abuelo.** Su foto está detrás de la abuela desde el minuto 0:24. Nadie la menciona hasta el final: "He always felt great, too."
- **El doctor del rayón.** Es un chiste en la primera luz y la explicación que hace falta en la siete.
- **Cosas que haces tú:** mirarte las uñas, apretarte la pierna sin soltar durante 14 segundos, mirar una pared blanca, mirarte al espejo.
- **El color.** Empieza en verde, pasa a amarillo y termina en rojo. "Because the next ones... are red."

## Los planos

Tiempos del comprobador; los de verdad salen de la voz. **Lo que manda en pantalla es una sola cosa por frase**, grande y en el centro; los detalles van al fondo y quietos. El semáforo solo sale para dar el veredicto y el marcador solo cuando cambia.

### 0:00 · El gancho

| Frase | Qué pasa en pantalla |
|---|---|
| Your eyes just turned yellow. | Tu cara en el espejo del baño, muy cerca, con los ojos amarillos como dos lámparas. Parpadeas y la luz se apaga y se enciende con los párpados |
| But you know exactly what to do. | Levantas un dedo y sonríes: tienes un plan |
| You put on sunglasses. Problem solved. | Bajan los lentes. El amarillo desaparece. Pulgar arriba al espejo |
| Except... that was a warning light. | El baño se oscurece y la luz se escapa por los lados de los lentes: tic, tic, como un intermitente |
| And your body has nine of them. | Tu silueta entera en lo oscuro. Se encienden de la cabeza a los pies, una a una |
| Some mean nothing. Some mean hospital, today. | La de la uña se pone verde. La de los ojos, roja |
| And the most dangerous one... never turns on. | Se apagan todas. Queda un bombillo negro en el pecho; le das con el dedo y nada |
| We'll get to your eyes. | Te bajas los lentes un milímetro, ves amarillo y te los subes |
| First, let's see if there's another one on right now. | Te palpas los bolsillos y los brazos, como quien busca las llaves |
| Look at your fingernails. Go ahead. I'll wait. | Tu mano sube hacia la cámara. Mauricio espera con los brazos cruzados y golpea el suelo con el pie |

### 0:22 · 1, la manchita blanca

| Frase | Qué pasa en pantalla |
|---|---|
| Light number one. The little white spot. | Una uña gigante; la mancha se enciende como un bombillito |
| Grandma knows what that is. | Primera vez que sale la abuela: sillón, lata de galletas en las piernas, foto del abuelo detrás. Mira tu uña con lupa |
| Not enough milk. | Saca un vaso de leche de detrás del sillón |
| So you drink the milk. You drink the whole cow. | De un trago. El pitillo sale por la ventana hasta la vaca, que se desinfla ofendida |
| And the spot doesn't move. | Miras la uña. La vaca también. La mancha sigue |
| Because it's usually not the milk. It's a memory. | La mancha se vuelve una pantallita y empieza una película |
| Weeks ago, you smashed that finger in a door, and you said a very bad word. | En la película: puerta, dedo, y la palabra en garabatos que tumba un cuadro |
| You forgot all about it. Your nail didn't. | Te vas silbando. La uña lo apunta en una libreta |
| In nineteen forty-one, a doctor named William Bean scratched a line on his thumbnail. | Un pulgar y una lima. Calendario de 1941. Al doctor se le ve la bata, no la cara |
| He wanted to see how long it takes to fall off. | El pulgar en primer plano y un cronómetro al lado |
| Then he did it again. And again. For thirty-five years. | El mismo gesto; la mano se arruga y al cronómetro le sale telaraña |
| In twenty twenty-five, he finally won a prize for it. | Un trofeo con un pulgar enorme |
| He'd been dead for thirty-six years. | Dejan el trofeo en su tumba. De la tierra sale un pulgar: gracias |
| Don't laugh. At light number seven, that scratch could save your life. | El rayón brilla. Abajo, en el dedo del pie, la luz siete parpadea una vez |
| So, the white spot? Green light. Keep driving. | Semáforo en verde. Arrancas en pantuflas como si fueran un carro |
| And Grandma is zero for one. Get used to it. She's not going to score until number nine. | Baja el marcador: 0 de 1. Los números corren hasta 0 de 8. A ella no le hace gracia |
| And then, with whatever she's hiding in that cookie tin... she's going to save you. | La cámara se acerca despacio a la lata. Ella pone la mano encima |

### 1:16 · 2, rojo en el baño

| Frase | Qué pasa en pantalla |
|---|---|
| Number two. You're in the bathroom. You look down... and it's red. | Tu cara desde abajo, con luz roja en la barbilla. Nunca se ve lo que hay |
| So you flush. Fast. | La palanca, tres veces |
| And you take that secret to the grave. | Bajas en un ataúd abrazado al rollo de papel, con el dedo en los labios |
| Through the door, Grandma says it's because you sat on a cold floor. | Su sombra debajo de la puerta y un ojo en la cerradura |
| But wait. What did you have for dinner? | Todo se congela y rebobina hasta la mesa de anoche |
| Was it beets? | Una remolacha en el plato silba y mira para otro lado |
| For about one in ten people, beets go in red... and come out red. | Diez personas comen remolacha. Diez puertas. Se enciende una sola luz roja |
| In the seventies, a boy spent four days in a hospital, because his poop looked like strawberry ice cream. | Cama de hospital, cuatro rayas en la pared, y un helado de fresa dibujado en la ficha |
| The doctors couldn't find a thing. | Tres doctores con lupa que chocan entre ellos |
| Then his mom mentioned his new cereal. The pink one, with the monster on the box. | La mamá pone la caja rosada en la cama (un monstruo nuestro, sin marca). Todos giran la cabeza |
| So the doctor did some real science. He gave him four bowls... and waited. | Cuatro tazones en fila. El doctor, con cronómetro y libreta |
| Pink. Green light. | Se levanta la tapa: luz rosada en la cara del doctor. Semáforo en verde |
| But if you didn't eat anything red, or it's still red two days later... that can be blood. | La remolacha dice que no con la cabeza. La luz de tu cara pasa de rosada a roja |
| You show that to a doctor, even if it doesn't hurt, and even if it goes away. | La luz se apaga y tocas igual la puerta del doctor |
| So from now on... look before you flush. | Tu mano se queda a un centímetro de la palanca. Miras |

### 2:09 · 3, el pañuelo verde

| Frase | Qué pasa en pantalla |
|---|---|
| Number three. You blow your nose. | Un trompetazo; se mueven las cortinas |
| And you look inside the tissue. Everybody looks. | Lo abres como un tesoro. Detrás se asoman la abuela, la vaca y la foto del abuelo |
| It's green. | Luz verde en los lentes |
| Grandma opens her purse. She has antibiotics in there. From two thousand nine. | Un frasco con telaraña. Sale una polilla |
| Put those back. The green isn't the germs. It's your own army. | Entramos en el pañuelo: soldaditos blancos |
| Your white blood cells carry a green weapon, and when they die, they leave it behind. | Uno dispara verde a un germen y cae. El arma verde se queda en el suelo |
| That's not a tissue. That's a battlefield. | El pañuelo desde arriba: cientos de cascos y armas verdes |
| A moment of silence, please. | Te quitas el sombrero. Un segundo sin nada |
| Doctors followed more than three thousand people with a bad cough, in thirteen countries. | Un mapa con trece puntos que tosen |
| The ones who coughed up colors got antibiotics a lot more often. | Dos filas en la farmacia: la verde sale con pastillas |
| And the pills didn't make them better any faster. | Las dos filas llegan a la meta a la vez |
| So, green light. The greenest one you'll ever see. | El semáforo y el pañuelo, del mismo verde |
| Unless it's still there after ten days, or you get better, and then suddenly worse. | El calendario llega al 11. Te levantas, das un salto y te caes otra vez en la cama |
| Then you call a doctor. Not Grandma's purse. | Marcas el teléfono y suena la cartera |
| And while she's looking for her glasses, you reach for a cookie. | Los tiene en la cabeza. Tu mano camina hacia la lata |
| She slaps your hand. Not yet. | Sin mirar. Lo dice bajito |

### 2:58 · 4, el párpado que salta

| Frase | Qué pasa en pantalla |
|---|---|
| Number four. Your eyelid starts jumping. All by itself. | Te subes un lente: un párpado salta como una rana |
| So you run to show somebody. And it stops. | Corres por toda la casa. Llegas y se hace el muerto |
| Nobody will ever believe you. | El otro se va. Vuelve a saltar |
| Grandma says somebody's talking about you. | En la ventana, una vecina con el teléfono |
| In China, they say the left eye means money, and the right eye means trouble. | Ojo izquierdo: caen monedas. Ojo derecho: cae un yunque |
| In Hawaii, it can mean somebody's about to die. | Todos en la sala se miran entre ellos. El pez de la pecera traga saliva |
| What it really means... is go to bed. | El párpado, con gorro de dormir, bosteza |
| In twenty twenty-four, doctors compared people whose eyelids kept jumping with people whose eyelids didn't. | Dos filas de sillas. En una, los párpados saltan a la vez |
| The jumpers spent almost seven hours a day looking at a screen. The others, less than five. | Dos relojes que se llenan de luz azul, uno más que el otro |
| So put the phone down. After this video. | Lo sueltas. Lo vuelves a coger |
| Yellow light. Slow down. Less coffee, more sleep. | Semáforo en amarillo. Cambias la taza por la almohada |
| And if it's still jumping in a few weeks, or it slams your whole eye shut, go see somebody. | El calendario pasa hojas. El párpado baja como una puerta de garaje |
| Oh, and when Grandma wasn't looking, you shook the cookie tin. It doesn't sound like cookies. | Ella duerme. Agitas la lata al lado de la oreja: clanc. Te quedas tieso |

### 3:45 · 5, el anillo del calcetín

| Frase | Qué pasa en pantalla |
|---|---|
| Number five. Take off one sock. See that ring around your leg? | Sale el calcetín y queda el anillo marcado |
| Grandma blames the sock. Too tight. | Lo regaña y lo manda a la esquina |
| So you buy bigger socks. And bigger socks. Now you're wearing two sleeping bags. | Tres tamaños. Con el último, avanzas a saltos |
| It's not the sock. It's water. And you can test it. | La pierna por dentro, como una pecera |
| Put your thumb on your shin, right on the bone. Press hard. And don't let go until I tell you. | Un pulgar grande sobre la espinilla. Mauricio aprieta contigo y te vigila |
| All day long, gravity pulls the water in your body down to your feet. | Tu cuerpo es un vaso: de la mañana a la noche, el agua baja |
| That's why the shoes that fit you in the morning... want to kill you at night. | De día los zapatos te abrazan. De noche tienen dientes |
| Keep pressing. Okay. Let go. | El pulgar tiembla y se levanta |
| If your skin popped right back up, relax. That's just a long day. | La piel vuelve como un colchón |
| But if there's a hole, like a thumb in bread dough... your legs are holding on to water. And you need to know why. | El hueco se queda. Una gota se asoma desde abajo |
| It could be the heat, or a long flight. Or it could be your heart, falling behind on the job. | Sol, asiento de avión, y un corazón cansado que saca agua con un cubo |
| Yellow light. Make an appointment. | Semáforo en amarillo |
| And if it's only ONE leg, and it's swollen, and it hurts... that's not yellow anymore. | Una pierna se infla al lado de la otra. El amarillo se vuelve rojo |
| That can be a blood clot. You go right now. | Por dentro, un atasco. Tú ya vas por la puerta |
| So put your sock back on, and take a deep breath. Because the next ones... are red. | Te subes el calcetín. La sala se va poniendo roja |

### 4:50 · 6, los ojos amarillos

| Frase | Qué pasa en pantalla |
|---|---|
| Number six. Take off the sunglasses. | El espejo del principio. Las manos van a los lentes |
| Yep. Still yellow. And now your hands are orange. | Los ojos amarillos otra vez. Las manos entran en la luz: naranjas |
| Grandma says the hands are your liver, and the eyes are just carrots. | Señala las dos cosas |
| She got them exactly backwards. Zero for six. | Las flechas se cruzan. Marcador: 0 de 6 |
| Ten carrots a day can do that, in just a few weeks. | Una cinta de zanahorias; cada una te pinta un dedo |
| You're not dying. You're turning into a carrot. | Te sale el penacho verde. Un conejo te mira distinto |
| In nineteen ninety-nine, a little girl in Wales did it with a drink. A liter and a half of it, every day. | Una niña de espaldas, con las manos naranjas y una botella más grande que ella |
| And right then, the commercial for that drink was on TV. A snowman drinks it... and turns orange. | En la tele, un muñeco de nieve nuestro bebe y se pone naranja. La niña se mira las manos |
| The most honest commercial in history. | El muñeco levanta la mano: lo jura |
| But carrots can't paint your eyes. | Una zanahoria con brocha intenta pintar el ojo. La pintura resbala |
| When the white part turns yellow, it can mean your liver is in trouble. | Se enciende el ojo. Por dentro, el hígado saca una banderita de ayuda |
| That's a red light. You go today. | Semáforo en rojo. Ya estás vestido |
| And give those sunglasses to Grandma. | Se los pones. Se gusta |

### 5:34 · 7, la mancha en la uña del pie

| Frase | Qué pasa en pantalla |
|---|---|
| Number seven. There's a dark spot under your toenail. | El dedo gordo, gigante |
| Grandma says you kicked the couch. And here's the scary part. Most of the time... it really was the couch. | Con lentes, señala el sofá. El sofá tiene un hueco con forma de dedo |
| Don't give her the point yet. | El 1 está a punto de caer en el marcador. Una mano lo para |
| In nineteen seventy-seven, a man had a spot just like that, on his big toe. | Un pie descalzo al lado de una bota. No se ve la cara |
| He loved soccer, so he blamed soccer. | El balón pone cara de culpable |
| It was cancer. | El balón se va rodando. Queda la mancha. Silencio |
| The doctors wanted the whole toe. He only gave them the nail. | Una balanza: el dedo en un lado, la uña en el otro |
| Four years later, he was gone. He was thirty-six. | Una cancha vacía. Una guitarra apoyada en el arco |
| You know his songs. His name was Bob Marley. | Un escenario vacío y su nombre en luces. Sin su cara y sin su música |
| So how do you know? Remember the doctor with the scratch. | Vuelve el pulgar de la bata, con su rayón |
| A bruise does what his scratch did. It rides your nail, slowly, all the way out. | La mancha sube por la uña como por una escalera mecánica y se baja |
| The bad one doesn't ride. It stays parked. | Otra mancha, con el freno de mano puesto |
| So you take a picture today, and another one next month. | Foto, hoja del calendario, foto |
| If it moved, it was the couch. If it didn't, show it to a doctor. | Las dos fotos, una al lado de la otra, dos veces |
| And if you don't remember hitting anything... skip the pictures. Just go. | El sofá se encoge de hombros. Sueltas la cámara y sales |
| If you have dark skin, lines like that are common, and most of them are harmless. Show it anyway. | Varias manos de distintos tonos, con rayitas. Una se levanta para que la vea el doctor |
| And please, don't paint over it. Nail polish is just sunglasses... for your toe. | Se acerca el pincel y el dedo se pone unos lentes chiquitos |
| And then, on Grandma's lap... the cookie tin beeps. | Todo se para. Bip. Ella le pone un cojín encima |

### 6:40 · 8, los gusanitos

| Frase | Qué pasa en pantalla |
|---|---|
| Number eight. Look at something white. A wall. The ceiling. | La pantalla se queda casi blanca: se puede usar para mirar |
| See those little worms, floating around? | Cruzan hilos transparentes, muy suaves |
| Try to look right at one. It runs away. | Una pupila persigue a uno y se escapa |
| Grandma says: go wash your face. Soap won't help. | Lleno de espuma. Los gusanitos siguen ahí, con toalla |
| They live inside your eyeball. It's full of jelly, and those are the crumbs. | El ojo cortado por la mitad: gelatina con migas |
| You're looking at their shadows. | Al fondo del ojo hay una pantalla de cine y ahí cae su sombra |
| A few old ones are fine. You can give them names. | Tres, con etiqueta |
| But one day, there are hundreds of them, all at once. | El blanco se llena |
| Or flashes, like a camera. Or a curtain, coming down on one side. | Un destello suave, uno solo. Una cortina gris entra por un lado |
| That can be the screen inside your eye... peeling off like old wallpaper. | La pantalla de cine se despega por una esquina |
| Red light. You don't go tomorrow. You go today. | Semáforo en rojo. Tachas "mañana" |
| In nineteen eighty-two, a world champion was training for his next fight, and he started seeing spots. | Un boxeador de espaldas le pega al saco y espanta moscas que no están |
| A doctor gave him eye drops. But he had a bad feeling, so he asked another doctor. | Sale de una puerta con el gotero, lo mira y toca la de al lado |
| The screen was coming loose. They fixed it. | Pegan la esquina de la pantalla |
| And five years later... he was champion of the world again. His name was Sugar Ray Leonard. | Un guante en alto, un cinturón y su nombre en luces |
| Two legends. Two warning lights. One of them blamed soccer. The other one asked twice. | Un micrófono y un guante, cada uno con su luz. La del micrófono se apaga |

### 7:39 · 9, la que nunca se enciende

| Frase | Qué pasa en pantalla |
|---|---|
| And now... number nine. You look in the mirror. | El mismo plano del principio |
| Nothing. No light. Your nails are fine. Even your eyes are white again. You feel great. | Ojos blancos, uñas limpias, sonrisa. La silueta de las nueve luces: todas apagadas |
| And that's exactly what it looks like. | La sonrisa dura un segundo de más. El bombillo negro del pecho |
| It's high blood pressure. | Por dentro, una manguera a punto de reventar |
| Almost half the adults in the United States have it. And about four out of ten of them... have no idea. | Diez personas, se marcan casi la mitad. Luego diez de las que la tienen: cuatro silban |
| In nineteen forty-four, they checked President Franklin Roosevelt. One eighty-six over one-oh-eight. | Un escritorio, una manga subida y la aguja en 186/108. Sin su cara |
| Yours should be under one twenty over eighty. | La misma aguja baja a 120/80 |
| But his own doctor told everybody he was fine. | El doctor sonríe delante de los micrófonos y le pone unos lentes de sol al aparato |
| A year later, an artist was painting his portrait, when his head started to hurt. | Un caballete. El pincel se para |
| He died that same day. The painting was never finished. | El retrato a medias, solo líneas |
| And his doctor said it came out of a clear sky. | Cielo azul. Detrás de la espalda, el aparato con los lentes |
| That's the trick. It's the only light... that you have to turn on yourself. | El bombillo negro del pecho tiene una cadenita |
| Now look at Grandma. For the first time, she isn't saying anything. | Callada, con los lentes subidos a la frente |
| She just opens the tin. No cookies. There were never any cookies. | La tapa se levanta despacio |
| It's a machine to check your blood pressure. | Ahí está |
| And the man in the picture behind her? That's Grandpa. He always felt great, too. | La foto que lleva ahí desde el minuto 0:24, por primera vez en grande |
| She puts it on your arm. It squeezes. It squeezes harder. It beeps. | El brazalete aprieta y los números suben |
| Your body just turned on a warning light. | El bombillo del pecho se enciende, rojo, por primera vez |
| Grandma: one for nine. | El marcador. Cae un solo papelito de fiesta |
| And you know exactly what to do. You reach for your sunglasses. | El mismo dedo y la misma sonrisa del segundo 2. Te tocas la cara: no están |
| But Grandma's already wearing them. | Se los baja de la frente y te pasa el teléfono. El doctor ya está marcado |

## Datos

Las páginas no se pueden abrir desde la nube (red limitada): los datos salen de los resúmenes del buscador (29 dic), casi siempre vistos en dos fuentes.

**1, la uña.** Suelen salir después de un golpe y casi nunca son nada; tardan meses en crecer hacia fuera ([Cleveland Clinic](https://my.clevelandclinic.org/health/symptoms/25243-white-spots-on-nails), [revisión de 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8809498/)). Por eso la voz dice "usually". William Bean midió su uña 35 años y murió en marzo de 1989 ([Wikipedia](https://en.wikipedia.org/wiki/William_Bennett_Bean), [Discover](https://www.discovermagazine.com/flashback-friday-this-professor-measured-his-fingernail-growth-for-35-years-the-results-will-amaze-you-6352)); Ig Nobel de Literatura de 2025 ([ChemistryViews](https://www.chemistryviews.org/?p=100327)).

**2, el rojo.** Al 10–14 % la remolacha le tiñe la orina ([PubMed](https://www.pubmed.gov/30725697/), [Cleveland Clinic](https://health.clevelandclinic.org/beets-turn-poop-and-pee-red)) y se va en unas 48 horas ([Yahoo Life](https://www.yahoo.com/lifestyle/beeturia-beets-turn-urine-pink-200655515.html), [Live Science](https://www.livescience.com/health/food-diet/why-do-beets-turn-your-poop-and-pee-red)). La sangre en la orina siempre se consulta, aunque no duela y aunque se vaya ([NHS](https://www.nhs.uk/symptoms/blood-in-urine)). El niño del cereal, 12 años, cuatro días ingresado, cuatro tazones, artículo de 1972 ([Smithsonian](https://www.smithsonianmag.com/legacy_blog/franken-berry-the-beloved-halloween-cereal-was-once-medically-found-to-cause-pink-poop/), [Vanderbilt](https://news.vumc.org/2024/04/10/the-pediatrician-the-resident-the-strawberry-monster-and-zebras/)). Lo del suelo frío es un dicho popular de verdad.

**3, el verde.** El color lo pone una enzima de los glóbulos blancos ([The Conversation](https://theconversation.com/what-the-colour-of-your-snot-says-about-your-immune-health-245876), [Live Science](https://www.livescience.com/33733-snot-green.html)); el color solo no dice si hace falta antibiótico ([Harvard](https://www.health.harvard.edu/blog/dont-judge-your-mucus-by-its-color-201602081001)); más de diez días, médico ([Cleveland Clinic](https://health.clevelandclinic.org/what-the-color-of-your-snot-really-means)). El estudio: 3.402 adultos con tos, 13 países; los de flema de color recibieron antibiótico mucho más (razón de probabilidades de 3,2, por eso la voz dice "a lot more often" y no "three times") y no se curaron antes ([ERJ, 2011](https://publications.ersnet.org/content/erj/38/1/119)). Es flema, no moco de la nariz: la voz dice "coughed up".

**4, el párpado.** China ([USC](https://folklore.usc.edu/chinese-eyelid-twitching/)) y Hawái ([PrepScholar](https://blog.prepscholar.com/right-left-eye-twitching-superstition)) son creencias, y se cuentan como creencias. Cansancio, estrés y cafeína; médico si pasa de unas semanas o si cierra el ojo ([Mayo Clinic](https://www.mayoclinic.org/symptoms/eye-twitching/basics/when-to-see-doctor/sym-20050838)). 103 personas contra 103, 6,88 horas de pantalla contra 4,84: van juntas, no se demostró que una cause la otra ([Cureus, 2024](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11398718/)). La voz solo da las horas.

**5, el calcetín.** Apretar entre 5 y 15 segundos: si el hueco se queda hay líquido, y una de las causas es el corazón ([Cleveland Clinic](https://my.clevelandclinic.org/health/symptoms/pitting-edema)). Los pies se hinchan durante el día ([Well+Good](https://www.wellandgood.com/shop-for-shoes-end-of-day)). Una sola pierna hinchada puede ser un coágulo: urgente ([Healthline](https://www.healthline.com/health/sock-marks-on-legs)). En el guion pasan unos 14 segundos entre "Press hard" y "Let go", así que la prueba dura lo que tiene que durar.

**6, los ojos.** Unas diez zanahorias al día durante unas semanas ([Cleveland Clinic](https://health.clevelandclinic.org/can-eating-too-many-carrots-turn-your-skin-orange/)); lo blanco del ojo no se tiñe ([DermNet](https://dermnetnz.org/topics/carotenoderma), [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK534878/)). Ojos amarillos: ayuda médica urgente ([NHS](https://www.nhs.uk/conditions/jaundice/)). La niña de Gales, diciembre de 1999, litro y medio al día, y el anuncio del muñeco de nieve ([Wikipedia, que cita a la BBC](https://en.wikipedia.org/wiki/SunnyD), [IOL](https://www.iol.co.za/news/world/girl-turns-orange-after-too-much-juice-24252)). La marca no se dice.

**7, la mancha.** El moretón sale con la uña y la raya mala se queda; el esmalte puede taparla ([Cleveland Clinic](https://my.clevelandclinic.org/health/diseases/subungual-melanoma), [RACGP](https://www.racgp.org.au/afp/2016/november/pigmented-lesions-of-the-nail-bed-%E2%80%93-clinical-assessment-and-biopsy/)). Las rayas son comunes en la piel oscura ([Cutis](https://doi.org/10.12788/cutis.0972)). Bob Marley: 1977, le echó la culpa al fútbol, no quiso que le amputaran el dedo, le quitaron la uña, murió en mayo de 1981 con 36 años ([Skin Cancer Foundation](https://www.skincancer.org/blog/bob-marley-should-not-have-died-from-melanoma/)).

**8, los gusanitos.** Son sombras de grumos en el gel del ojo; muchos de golpe, destellos o una cortina son una urgencia ([National Eye Institute](https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/floaters)). Sugar Ray Leonard: el primer médico le dio gotas, preguntó a otro, lo operaron de la retina en mayo de 1982 y en 1987 volvió a ser campeón ([Sports Illustrated, 1982](https://vault.si.com/vault/1982/11/15/i-just-dont-want-to-fight-anymore), [AAO](https://www.aao.org/eye-health/drugs/worst-eye-injuries-modern-sports-history)).

**9, la presión.** La mayoría no nota nada y medirla es la única manera de saberlo ([CDC](https://www.cdc.gov/high-blood-pressure/about/index.html)). La tiene el 47,7 % de los adultos de EE. UU. y lo sabe el 59,2 % de ellos ([NCHS](https://www.cdc.gov/nchs/products/databriefs/db511.htm)). Roosevelt: 186/108 en marzo de 1944, su médico dijo en público que estaba bien, el retrato del 12 de abril de 1945 quedó sin terminar, y "came out of a clear sky" salió en los periódicos ([Hektoen](https://hekint.org/2017/01/31/franklin-delano-roosevelts-last-illness/), [National Park Service](https://www.nps.gov/vama/blogs/the-dying-president.htm), [el retrato](https://en.wikipedia.org/wiki/Unfinished_portrait_of_Franklin_D._Roosevelt)). La lata de galletas que nunca tiene galletas es un chiste muy conocido ([NPR](https://www.npr.org/sections/codeswitch/2015/10/16/448898412/fess-up-grannies-you-ate-the-butter-cookies)).

## Cuidado

- **Es un tema de salud.** El video no diagnostica: dice qué se puede ignorar y cuándo ir. La descripción lleva las fuentes, "esto no es consejo médico" y que una sola medida alta no es un diagnóstico: se repite y se habla con un médico.
- **La uña no se raya.** Se buscó tres veces si los médicos usan un rayón como prueba y no apareció. En la siete solo se recomiendan las fotos.
- **Personas reales:** a Bean, Marley, Leonard y Roosevelt no se les dibuja la cara. Tampoco suena música de Marley.
- **Sin marcas:** ni el cereal ni la bebida se nombran, y el monstruo y el muñeco de nieve son nuestros.
- **El destello de la luz ocho:** uno solo y suave, por la gente sensible a las luces.
- **El personaje.** En la miniatura tiene el pelo de punta que dibujó vidIQ, porque así le gusta al usuario. En el video sale el Mauricio del kit.

## En qué se diferencia de los demás videos (comprobado el 29 dic)

`tools/others.py` comparó el guion con los videos de cada tema: ninguna frase de cinco palabras repetida, tampoco con nuestros guiones anteriores ("So you do what everybody does" ya estaba dos veces en el de los bichos y se quitó). Lo que hacen los demás y aquí no está: "never ignore", "your body is trying to tell you", "silent killer", la retina explicada con nombres, y la historia de Marley contada como un dato suelto.
