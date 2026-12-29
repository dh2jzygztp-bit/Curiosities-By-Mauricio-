# You Gave Your Chicken a Dinosaur Tail (Short)

**Por qué este tema:** es el que más sube ahora mismo en canales chicos (`../INVESTIGACION_SHORTS.md`, sección 5). El usuario lo eligió el 29 dic ("Guion gallina"). A las 12:30 UTC del 29 dic, 8 de los 8 canales chicos que salen en la búsqueda sacaron ×5 o más: 1,5 millones, 62.000, 31.000, 27.000, 24.000 y 18.000. De las siete copias de las últimas 24 horas, cinco van por 1.200–1.300 y dos no arrancaron: hay que subirlo pronto, mejor antes del 31.

**Estado:** terminado el 29 dic. Voz del usuario (ElevenLabs, Liam): la segunda de las dos tomas. 49,6 s, 2D, 31 planos y el cierre del bucle.

**El comienzo cambió con la voz ya grabada.** El usuario pidió: "el hook animado tiene que ser como el de la cucaracha o algo parecido que sea tan raro que no te deje salir". Ahora, en el fotograma 0, la gallina llena la pantalla con el pico abierto de par en par y **un T. rex vivo le sale de la garganta**; en "remembered" se gira y te mira, en "dinosaur" te ruge en la cara y ella se lo traga como si nada. Sigue las reglas: un personaje, una acción y fondo liso. El final es la misma imagen al revés: la gallina a oscuras dentro del congelador, dos ojos amarillos dentro del pico y el T. rex que vuelve a salir.

## Lo que cuentan los demás, y qué hacemos nosotros

Se vieron por dentro 29 Shorts, cuatro momentos de cada uno: 11 cuentan lo de la cola y los demás son de gallinas y dinosaurios, o de nuggets. **Las voces no se oyen** desde aquí. También se compararon 109 títulos y descripciones.

| Idea | Cuántos la enseñan | En el nuestro |
|---|---|---|
| "Unos científicos le pusieron una cola a una gallina", como noticia | casi todos | La cola se la pusiste tú, y la gallina está en tu cocina |
| El esqueleto, la rodilla o el muslo dibujados | 7 de 11 | Fuera: tú yendo a la nevera a las 3 de la mañana, y una supermodelo |
| Un desatascador como cola | 3 de 11 | Fuera. En el estudio era un palo con arcilla |
| El primer intento, que salió mal | 1 de 11 (27.000 vistas) | Fuera (estaba en nuestro primer borrador) |
| "Primero te ríes y luego piensas", el lema del premio | 1 de 11 | Fuera: contamos lo que ganaron de verdad |
| El T. rex que encuentra los nuggets de dinosaurio | 1, de otro tema (16.000 en un día) | No empieza así: el nugget sale al final y cierra el bucle |
| La nevera a las 3 a. m., el sastre, los diez billones, medio nugget | 0 | Lo nuestro |

**Comprobación:** ninguna frase de 4 palabras seguidas en común con esos 109 textos ni con nuestros guiones anteriores.

## Las reglas (`../RETENCION.md`, sección 8)

| Regla | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | Un T. rex vivo sale del pico de tu gallina. Un personaje, una acción y fondo liso |
| 2. La primera frase habla de ti | "Your chicken just remembered it's a dinosaur." |
| 3. Nada quieto, un plano por frase | 28 frases, 31 planos con su acción. Medido con `tools/pace.py`: ningún medio segundo quieto |
| 4. El tema | **A medias:** no es un error que comete todo el mundo. A cambio, es lo que más sube esta semana y pasa en tu casa |
| Sin pregunta final | Bucle: "…where your chicken will never look." empalma con "Your chicken just remembered it's a dinosaur." |

`python3 tools/script.py ../chicken-tail/narration.txt --story 28`: "Guion OK", 168 palabras, unos 48 s.

**La promesa del principio:** en el segundo 7 se dice que ganaron diez billones de dólares, y hasta el 40 no se sabe el truco. Es un motivo para quedarse.

## Los planos

Los segundos son los de la voz grabada (`words.json`).

| Segundo | Frase | Qué pasa en pantalla |
|---|---|---|
| 0,0 | Your chicken just remembered it's a dinosaur. | Un T. rex vivo sale del pico de la gallina, te mira y te ruge; ella se lo traga y el bulto le baja por el cuello |
| 2,3 | You gave it a dinosaur tail. | Mauricio le encaja la cola; ella salta y la cola le da a él una bofetada |
| 3,9 | And now... it walks like a T. rex. | ¡Bum!, ¡bum!: tiembla el agua del vaso; entra ella y ruge |
| 6,3 | That part is real. | Dice que sí con la cabeza y cae el sello: REAL, SCIENTIFIC STUDY, 2014 |
| 7,6 | And the scientists who did it won ten trillion dollars. | El científico la levanta como un trofeo y los tapa una montaña de billetes |
| 10,6 | Normal chickens walk like you at 3 a.m., sneaking to the fridge. | Mauricio en pijama y una gallina normal, de puntillas, con el mismo paso de ladrón |
| 13,8 | Crouched. | Se agachan los dos |
| 14,5 | Knees bent. | Les crujen las rodillas: pijama y pantuflas al lado de dos patas de gallina |
| 15,3 | Very suspicious. | Se enciende la nevera: él se está comiendo un muslo de pollo, ella lo ve y él lo esconde |
| 16,6 | Because millions of years ago... | El antepasado, verde y con dientes, enamorado de su cola gigante |
| 18,1 | they traded their giant tail for wings. | Casa de empeños "desde hace 150 millones de años": entrega la cola y le dan dos alitas en un cojín |
| 20,4 | Terrible deal. | Aletea, no vuela y se da de cara |
| 21,4 | So you give the tail back... to a two-day-old chick. | Mauricio levanta la cola como una corona; abajo, un huevo se rompe y sale un pollito |
| 23,9 | One stick. | ¡Toc!: la cola es un palito |
| 24,7 | One tiny jacket. | Chaquetita de velcro; el pollito posa |
| 26,0 | Every five days, it needs a new jacket... and a bigger tail. | Crece a saltos con el calendario, revienta las chaquetas y la cola de verdad la tumba hacia atrás |
| 29,0 | Congratulations. | Confeti sobre Mauricio, con ojeras y un matasuegras |
| 29,9 | You're a tailor. | Está enterrado en chaquetitas, con el metro al cuello (*tail*-or) |
| 30,7 | Then one morning... it stands up. | Se cepilla los dientes; en el espejo, ella se levanta detrás de él |
| 32,6 | And it looks at you like you're the nugget. | Lo que ve ella: Mauricio es un nugget que suda en un plato |
| 34,3 | It doesn't sneak anymore. | Arranca la puerta de una patada |
| 35,6 | It walks from the hips, like a supermodel... | Pasarela, gafas de sol y flashes |
| 37,7 | or a T. rex. | El T. rex rojo desfila igual que ella |
| 38,7 | Every time it turns around, you need a new kitchen. | La cola barre los platos, el microondas y a Mauricio |
| 40,9 | Your dog moves out. | El perro se va con su maleta |
| 42,1 | And the ten trillion dollars? | Mauricio nada en billetes |
| 43,3 | Zimbabwean. | El billete se desinfla |
| 44,2 | A few cents. | Tres monedas y una polilla salen de la cartera |
| 45,1 | That buys you half a dino nugget. | Un hachazo parte el nugget de T. rex |
| 46,7 | So you hide it... | Lo esconde en el congelador, al lado de los guisantes |
| 47,5 | where your chicken will never look. | A oscuras, dos ojos se abren detrás del nugget; el pico se abre y dentro hay otros dos ojos → fotograma 0 |

Un guiño para quien se fije: la chaquetita del pollito lleva cosido "MAURICIO".

## Datos

Las páginas no se pueden abrir desde la nube: los datos salen de los resúmenes del buscador (29 dic).

- **El experimento:** Grossi, Iriarte-Díaz, Larach, **Mauricio Canals** y Vásquez, 2014 ([PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0088458)). Palo de madera con base de arcilla, sujeto con una chaqueta de tela elástica y velcro. **Chaqueta y cola se cambiaban cada cinco días**; la cola fue de 9 a 28 cm. Otro grupo llevaba el mismo peso en plomo, sin cola.
- **La edad:** se la pusieron a los dos días de nacer ([Universidad de Illinois en Chicago](https://today.uic.edu/chicken-walk-study-will-make-you-laugh-then-think/)); *Science News* dice tres ([artículo](https://www.sciencenews.org/blog/scicurious/weighted-butt-gives-chickens-dinosaur-strut)).
- **Cómo caminaban:** muslo más vertical, y la pierna se mueve más desde la cadera y menos desde la rodilla, como se cree que hacían los dinosaurios parecidos al T. rex (el mismo estudio). En el guion "se levanta una mañana"; en la realidad fue poco a poco.
- **"Cambiaron la cola por alas":** un estudio de 2013 en *Nature* encontró que lo que más agachó a las aves fue que les crecieran los brazos y el pecho, más que perder la cola ([Allen y otros](https://www.nature.com/articles/nature12059)). Por eso el guion nombra las dos cosas. El primer borrador decía solo "perdieron la cola".
- **El premio:** Ig Nobel de Biología 2015 ([lista oficial](https://improbable.com/ig/winners/)). A los ganadores les daban un billete de diez billones de dólares de Zimbabue (*ten trillion*), que valía unos centavos ([AFP, en Phys.org](https://phys.org/news/2015-09-science-awards.html)). IFLScience dice que un par de dólares ([artículo](https://www.iflscience.com/winners-25th-ig-nobel-awards-announced-30785)); de cualquier forma, casi nada.

## Título

**You Gave Your Chicken a Dinosaur Tail** (37 caracteres). Lleva las palabras de la ola y le habla a quien lo lee.

## Comentario fijado (idea)

One of the real scientists who did this is named Mauricio. I swear it wasn't me 😭

Es verdad: Mauricio Canals, uno de los cinco autores. Va aquí y no en la voz porque quien no conoce el canal no pillaría el chiste, y costaría 2 segundos justo antes del final.

## Cómo rehacerlo

Los tiempos salen de `words.json`. `node gen.js` (dentro de esta carpeta) escribe `video.js`; las escenas están en `Mauricio-New-Plantels/chick2d-scenes.js` (dibujos: `chick2d-art.js` y `chick2d-sets.js`). Render:

```bash
cd Mauricio-New-Plantels && node tools/build.js ../chicken-tail/video.js --music ../parakeet-terror-bird/music_user.mp3 --music-vol 0.68 --music-gaps 15.24-16.50,43.06-44.16,47.22-49.29
```

La canción se calla cuando se enciende la nevera ("Very suspicious."), en "Zimbabwean." (tapaba la palabra, y el corte hace más gracia) y a oscuras en el congelador.

**Comprobado con el archivo final:** 49,63 s, −14 LUFS; el último cuadro empalma con el primero; ningún medio segundo quieto. `tools/hear.py` (un transcriptor que escucha el video con la canción) escribe bien todas las palabras del guion menos "Zimbabwean", que le sale a medias: dicha rápida, y en pantalla va escrita.
