# Segundo video largo: de "9 Warning Lights" a "The 5 Levels of Body Warning Signs" (29 dic 2026)

**Estado: guion en cinco niveles, escrito y comprobado: `guion.md`, que manda sobre esta página.** Aquí queda cómo nació la idea y cómo se fue cambiando. Lo de abajo, desde "La idea de las nueve luces", es la primera versión.

## Cómo pasó a cinco niveles (29 dic, por la noche)

| Lo que dijo el usuario | Lo que se hizo |
|---|---|
| "hay miniaturas con puntos blancos en las uñas?" | Sí, y con millones de vistas (`../MINIATURAS_LARGOS.md`). La uña es el nivel 1 y la miniatura de reserva |
| "siento que a la miniatura le falta algo para atrapar", "y si lo hacemos estilo como los niveles", "9 señales de tu cuerpo mas preocupantes en escala" | Una escala de color, de la que se ignora a la que mata |
| "tambien el video entero", "y si lo hacemos de 5 en vez de 9" | El guion entero en cinco niveles. Siguen las nueve señales, dos por nivel, para que dure ocho minutos |
| "se ve terrible la 5 no representa ningun gancho visual usa vid iq" | En el 5 solo había una cara sonriendo. Ahora la sonrisa es de papel, está rota y debajo hay una calavera |
| "la 2 y la 3 no se entienden" | Eran la misma cara y unos dedos, en pequeño. Ahora cada escalón es una cosa distinta y sola: una uña, un ojo, un inodoro, una cara |
| "usa vid iq" | La cara rota, hecha con vidIQ (12 créditos; quedan 5) y montada en nuestra miniatura |
| "el 5 no se ve tan amenazante todavia", "sigue sin verse amenazante" | La calavera de vidIQ sonreía, limpia y clara. Se quedó tu mitad y el papel roto, y la otra mitad se dibujó de nuevo a mano, sin gastar créditos: ceño que tapa el ojo, una brasa pequeña en vez de un sol, boca abierta con colmillos de largos distintos, sombra arriba y fuego solo en el borde. Las garras salen de la rotura y le agarran la cara. El 5 pasó del pelo a su frente, ardiendo |

**Cómo se pidió a vidIQ:** `vidiq_image_generate`, cuadrada, sin elegir modelo (el de siempre es el más barato), con dos imágenes nuestras de referencia: el boceto de la cara rota y el personaje entero. Salió a la primera. Original: <https://ai-thumbnails.s3.amazonaws.com/editor/2514523b-9d0e-4475-9f76-6ac536c55b85/0d984662-ef6e-4e99-919b-6be4bfeed91f.jpeg>. El encargo decía, en resumen: vuelve a dibujar el boceto como una ilustración acabada, misma composición; la mitad izquierda, él, tranquilo y sobre blanco; la rotura, de papel de verdad y de arriba abajo; la derecha, una calavera del mismo tamaño con una brasa en el ojo y los dientes siguiendo la línea de su sonrisa, sobre rojo; contornos gruesos, legible del tamaño de un sello, sin sangre ni texto.

**Lo que enseña:** pedir una sola pieza grande sale mejor y más barato (12 créditos) que pedir la miniatura entera (22), y no toca ni el personaje ni las letras.

## La idea de las nueve luces (la primera versión)

- **Título:** `9 Warning Lights Your Body Has (One Never Turns On)` (51 caracteres). Otra opción: `Every Warning Light Your Body Has (One Never Turns On)` (54).
- **La idea:** tu cuerpo es un carro y tiene luces de aviso. Son nueve señales que ves en ti cualquier día, de la que no es nada a la que es de ir al hospital hoy. Verde: ignórala. Amarilla: arréglalo esta noche. Roja: médico. La última es la más peligrosa y nunca se enciende.
- **El error de siempre (regla 4):** ves la luz y cierras la chaqueta. Además, cada luz trae su propio error ("te falta leche", "fueron las zanahorias", "me habré dado un golpe").
- **Primera miniatura:** `thumbnail-engine.jpg` (1280×720, `node make-thumbnail.js`): te abres la chaqueta y tienes encendida la luz del motor. Tres palabras: **YOURS IS ON**. Se entiende a 168 píxeles de ancho. El primer boceto está en `sketch.jpg`.

## Segunda miniatura, con una advertencia de verdad (29 dic)

- **Lo que dijo el usuario, por orden:** "usa una de esas advertencias en la miniatura no tiene más sentido?", "el personaje está perfecto, lo que no me termina de convencer es la cámara en el pecho" (con el original de vidIQ, el del pelo de punta) y "fondo blanco".
- **Cómo quedó:** `thumbnail-eyes.jpg` (`node make-thumbnail-eyes.js`, sin gastar créditos). El mismo personaje, más cerca, mirando a la cámara, con los ojos amarillos encendidos. Sin luz en el pecho. Las mismas tres palabras. En fondo azul: `node make-thumbnail-eyes.js '{"bg":"blue"}' otra.jpg`.
- **Lo que enseña:** leyó la luz del motor como una cámara. Un símbolo dibujado hay que descifrarlo; algo que le pasa a una cara se entiende solo. En modo oscuro, el blanco resalta mucho más que el azul; en modo claro se pierde el borde, pero la cara y las letras se leen igual.

## La primera miniatura con vidIQ (pedido del usuario, 29 dic: "usa vid iq para la miniatura porfa, que elija entre las miniaturas ya investigadas por nosotros")

- **Referencia elegida entre las 36 de `MINIATURAS_LARGOS.md`: la 14, "YOU WERE AWAKE"** ([QuietWhysofficial](https://www.youtube.com/watch?v=fJWjHT5V17U), 486.000 vistas contra 554 de lo normal). Es la única del cuerpo que ya usa lo de nuestro boceto: noche azul, brillo naranja y un muñeco de cara blanca. Se toman la luz, el acabado y las letras enormes; no su personaje, su cama ni sus palabras.
- **Resultado:** el usuario dijo "Gastar 22 créditos" y salió a la primera (quedaron 17). Original de vidIQ: <https://ai-thumbnails.s3.amazonaws.com/editor/2514523b-9d0e-4475-9f76-6ac536c55b85/22257d20-a42b-4a3b-82e7-4c0bc7b67688.png>. Acertó la luz, las letras y la chaqueta.
- **Lo que hubo que arreglar a mano, sin gastar más:** (1) le puso a Mauricio el pelo de punta del personaje de la referencia, aunque el encargo decía que no: la cabeza es la del kit; (2) la luz era pequeña: 20 % más grande; (3) estaba a la derecha y el reloj del video ("8:05") le tapaba media luz en la lista de sugeridos: ahora él va a la izquierda y las letras a la derecha; (4) traía una raya negra arriba y abajo.
- **Para la próxima:** lo importante, lejos de la esquina de abajo a la derecha, y contar con que la IA cambia la cara.
- **Cómo se pidió:** nuestro `sketch.jpg` como `currentThumbnail` (se sube gratis con `vidiq_upload_image`), la 14 en `referenceImages` (`https://i.ytimg.com/vi/fJWjHT5V17U/maxresdefault.jpg`), el título del video, `purpose: thumbnail`, `orientation: landscape` y este encargo:

> Redraw the CURRENT thumbnail (our own sketch) as a polished 2D cartoon YouTube thumbnail. Keep it the same picture: same man, same pose, same three words.
> CHARACTER, keep exactly: round pure-white head with a thick black outline, black side-swept hair with a pointed quiff on the right, big round white eyes looking DOWN at his own chest, worried raised eyebrows, clenched teeth, one blue sweat drop, round white hands, dark-green jacket. No nose, no beard, no realistic skin.
> ACTION: he pulls his jacket open with both fists, like a superhero, and in the middle of his chest a car CHECK-ENGINE warning light (the classic orange engine-block symbol) is switched ON and glowing. That glow is the only light: warm orange rim light on his chin, hands and jacket edges.
> BACKGROUND: plain dark navy night, nothing else. No dashboard, no car, no extra icons, arrows, circles, sparks or other people.
> TEXT: only "YOURS IS ON", huge heavy rounded capitals with a thick black outline, on the left. "YOURS IS" in white, "ON" in the same glowing yellow-orange as the light. Spell it exactly. No other text or numbers.
> From the reference image take ONLY the lighting and finish: deep navy night, warm orange glow around the figure, hand-painted shading, big bold letters. Do NOT copy its characters, bed, room or words.
> It must read at phone size: his face and the orange light are the two biggest things.

## Cómo empieza y cómo termina

- **Fotograma 0:** el mismo dibujo, sin palabras. "Your body just turned on a warning light. And you did what everybody does." Cierras la chaqueta.
- **La pregunta que queda abierta los ocho minutos:** cuál es la que nunca se enciende.
- **Final:** te abres la chaqueta otra vez y no hay ninguna luz. "That's exactly what it looks like." Es la presión alta: solo se ve midiéndola. Vas, te la mides, y el aparato enciende una luz: vuelve la primera escena.

## Las nueve luces

| Nº | Color | Lo que ves | Lo que cree todo el mundo | Lo que es | Fuente |
|---|---|---|---|---|---|
| 1 | Verde | Manchas blancas en las uñas | Te falta calcio | Casi siempre, un golpe de hace semanas; se va al crecer la uña. No está claro que la falta de minerales las cause | [Cleveland Clinic](https://my.clevelandclinic.org/health/diseases/25243-white-spots-on-nails) |
| 2 | Verde | Orina roja | Es sangre | ¿Comiste remolacha? Le pasa a un 10–14 % de la gente. Si no comiste nada rojo, médico | [Cleveland Clinic](https://health.clevelandclinic.org/beets-turn-poop-and-pee-red) |
| 3 | Verde | Mocos verdes | Necesitas antibiótico | El color lo ponen tus defensas; no dice si es virus o bacteria. Si dura más de 10 días o empeora, médico | [Harvard Health](https://www.health.harvard.edu/blog/dont-judge-your-mucus-by-its-color-201602081001) |
| 4 | Verde y roja | Manos naranjas / ojos amarillos | Las zanahorias pintan las dos cosas | Las zanahorias pintan la piel, nunca lo blanco del ojo. Ojos amarillos: médico | [DermNet](https://dermnetnz.org/topics/carotenaemia) |
| 5 | Amarilla | El párpado que salta | Alguien habla de ti, o es algo grave | Café, cansancio y estrés. Si dura semanas o se cierra el ojo, médico | [Mayo Clinic](https://www.mayoclinic.org/symptoms/eye-twitching/basics/causes/sym-20050838) |
| 6 | Amarilla o roja | La marca de la media | La media aprieta | Aprieta con el dedo: si el hueco se queda, hay líquido retenido. Nuevo o sin motivo: médico | [Cleveland Clinic](https://my.clevelandclinic.org/health/symptoms/pitting-edema) |
| 7 | Roja | Una raya o mancha oscura bajo la uña | Me di un golpe | Casi siempre es un golpe, y se va al crecer. La que no se mueve, no. Bob Marley creyó que era del fútbol: era un melanoma y murió a los 36 | [Skin Cancer Foundation](https://www.skincancer.org/blog/bob-marley-should-not-have-died-from-melanoma/), [Cleveland Clinic](https://my.clevelandclinic.org/health/diseases/subungual-melanoma) |
| 8 | Roja, hoy | Gusanitos que flotan en la vista | Tienes los ojos sucios | Unos pocos son normales. Muchos de golpe, con destellos o una sombra: urgencias ya | [National Eye Institute](https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/retinal-detachment) |
| 9 | Apagada | Nada | Me siento bien | Presión alta. Casi la mitad de los adultos de EE. UU. (47,7 %); de ellos, el 59,2 % lo sabe, o sea, 4 de cada 10 no. La mayoría no nota nada | [CDC](https://www.cdc.gov/high-blood-pressure/about/index.html), [NCHS](https://www.cdc.gov/nchs/products/databriefs/db511.htm) |

Los datos salen de resúmenes de búsqueda de esas páginas (29 dic). Antes de escribir el guion hay que leer cada página.

## Qué hay ya en YouTube (29 dic, búsquedas gratis)

- **Con la idea de las luces:** solo charlas sueltas de "your body's check engine light" (la mayor, 2.001 vistas). No apareció ninguna colección ni ningún dibujo, en unas diez búsquedas con distintas palabras.
- **El tema (señales del cuerpo) interesa:** "Weird Signs Your Body is Unhealthy", 1,26 millones en 5 meses; "Warning Signs From Your Body You Should Never Ignore", 392.000 en un año.
- **Pero el tema solo no basta:** lo más parecido es "Every WARNING Sign Your Body Gives and When It's Actually DANGEROUS" (Professor Stickman, 46 minutos): 7.046 vistas en un mes, lo normal en su canal.

## Límites

- El molde da mejores probabilidades (11 de cada 100 contra 4, `MINIATURAS_LARGOS.md`), no una garantía. El paréntesis no ayuda ni estorba en nuestros datos (13 de 133 con paréntesis, 125 de 1.088 sin él): se eligió porque es la pregunta abierta. Entre las colecciones del cuerpo, los títulos con número y los demás salen parecidos (3 de 36 contra 8 de 75): da igual "9" que "Every".
- Es un tema de salud: en las búsquedas, YouTube pone aparte un bloque con fuentes médicas acreditadas ([YouTube](https://support.google.com/youtube/answer/9795167?hl=en)). Habrá que ganarse la pantalla de inicio con el título y la miniatura.
- El guion no diagnostica: dice cuándo ignorar y cuándo ir al médico, con la fuente en la descripción.

## Otras ideas que se miraron

- **La segunda:** "9 Ways Your Body WILL Embarrass You Today" (el estómago que ruge, el hipo, ponerse rojo…, cada arreglo causa el siguiente ridículo). "Embarrassing" todavía no tiene éxitos en títulos así.
- "Every Smell Your Body Makes, Ranked From Normal to See a Doctor": con esta forma solo hay videos pequeños (el mayor, 2.903 vistas en 12 días).
- Descartadas: sobrevivir encerrado en cada cuarto de tu casa (existe con el mismo título, 4 vistas, y los títulos de "survive" explotan menos), los colores de la orina (ya hecha así varias veces: sería copiar), no salir nunca de la cama (muy repetida).
